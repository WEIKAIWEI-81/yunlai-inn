// 雲來客棧｜畫面 11（合併檔；由 art-10.js 滿了以後開的）

// ===== [v246bossfx] 隱藏祕境八隻首領的招式：每一招有自己的畫面 =====
// 用途：這八隻原本只用共用的白光柱、圈圈和火球，招名叫「吐月」卻掉下一顆咖啡色的隕石。這裡一招一招補上對得起招名的畫面
//  ・白眉老猿（樹枝、劍鞘）、萬言紙鳶（狀紙、斷線）、千面班主（臉譜、鑼）、望海老蜃（蚌殼、海市）、稱骨掌櫃（秤、冥錢）、吞月金蟾（舌頭、月亮）、眠山老熊（熊掌、落石）、年獸（大門、爆竹）
//  ・畫面登記在 PXFX148（art-07）：add(招名, [畫法, 主色, 暗色, 亮色], 函式, 打中的時候)，召喚用 sum()。扣血的數字跟著「打中的時候」跳出來
//  ・東西都是先畫好存著的小圖（Pic201），顏色從亮到暗三階、外面一圈深色邊，轉角度的用 turn 一格一格取樣，不會糊
(function () {
  if (typeof PXFX148 === 'undefined' || !PXFX148.add || typeof Pic201 === 'undefined') return;
  const { P, LIT, SND, SHAKE, H, CL, OUT, IN, fr, pxCracks, partyTarget, GY } = PXFX148.kit, seg = FX.seg, lerp = FX.lerp, PI = Math.PI, E = Explore, K0 = '#1a1014';

  // ---------- 小圖 ----------
  const pic = (key, w, h, fn) => Pic201('h246-' + key, w, h, fn);
  // 字串畫的圖：half 只寫左半邊（最後一格是中線），右半邊照著翻過去
  const rows = (key, R, pal, half) => { const L = half ? R.map((r) => r + [...r].slice(0, -1).reverse().join('')) : R; return pic(key, L[0].length, L.length, (q) => L.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = pal[r[x]]; if (c) { let n = 1; while (r[x + n] === r[x]) n++; q(c, x, y, n, 1); x += n - 1; } } })); };
  // 轉了角度的圖：n 個方向，一格一格取樣。整張一次寫進去（一點一點塗的話，第一次放招會頓一下）；原圖的點讀一次就記著
  const dots = new WeakMap();
  const turn = (key, base, an, n = 24) => {
    const k = ((Math.round(an / (2 * PI) * n) % n) + n) % n; if (!k) return base;
    const D = Math.ceil(Math.hypot(base.width, base.height)) + 1, W = base.width, Hh = base.height;
    return pic(`${key}~${k}-${n}`, D, D, (q, o) => {
      let s = dots.get(base); if (!s) dots.set(base, s = new Uint32Array(base.getContext('2d').getImageData(0, 0, W, Hh).data.buffer));
      const I = o.createImageData(D, D), t = new Uint32Array(I.data.buffer), a = k * 2 * PI / n, c = Math.cos(a), z = Math.sin(a);
      for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const u = x + 0.5 - D / 2, v = y + 0.5 - D / 2, X = Math.floor(u * c + v * z + W / 2), Y = Math.floor(-u * z + v * c + Hh / 2); if (X < 0 || Y < 0 || X >= W || Y >= Hh) continue; const i = s[Y * W + X]; if (i >>> 24 > 100) t[y * D + x] = i | 0xff000000; }
      o.putImageData(I, 0, 0);
    });
  };
  // 翻面：把寬度壓到 w 格（像銅錢、面具、紙在半空中翻）
  const flip = (key, base) => pic(key + '<', base.width, base.height, (q, o) => { o.translate(base.width, 0); o.scale(-1, 1); o.drawImage(base, 0, 0); });
  const thin = (key, base, w) => { w = Math.max(1, Math.round(w)); const W = base.width; if (w >= W) return base; return pic(`${key}|${w}`, w, base.height, (q, o) => { for (let x = 0; x < w; x++) o.drawImage(base, Math.min(W - 1, Math.floor((x + 0.5) * W / w)), 0, 1, base.height, x, 0, 1, base.height); }); };
  // 中心對準 (x, y) 貼上去
  const put = (g, c, x, y, a = 1) => { if (a <= 0.004) return; g.globalAlpha = CL(a); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); };
  const seam = (q, c, x0, y0, x1, y1, w = 1) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) q(c, Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2), w, w); };
  // 一塊有外框的圓角方塊，由上往下三階明暗
  const box = (q, x, y, w, h, T, o = K0) => { q(o, x + 1, y, w - 2, h); q(o, x, y + 1, w, h - 2); q(T[1], x + 1, y + 1, w - 2, h - 2); q(T[0], x + 1, y + 1, w - 2, 1); q(T[0], x + 1, y + 1, 1, h - 3); q(T[2], x + 1, y + h - 2, w - 2, 1); q(T[2], x + w - 2, y + 2, 1, h - 3); };
  const GOLD = ['#fff0a8', '#e8bc50', '#94641c'], RED = ['#f06a50', '#c43830', '#7c1c24'], WOOD = ['#b8845a', '#80543a', '#4c3024'], IRON = ['#a8b4bc', '#68747c', '#343c44'];

  // 白眉老猿：掛在老茶樹上的劍鞘（鞘口朝下）、拿來當劍的枯枝、茶葉
  const LAC = [['#e06450', '#a8342c', '#64181c'], ['#6c8cd4', '#34509c', '#1a2858'], ['#64ac78', '#2f6c4a', '#163828'], ['#8c7868', '#4c3c34', '#281e1c'], ['#e4b860', '#b07c2c', '#644014'], ['#b484d4', '#74489c', '#3e2058'], ['#ece8dc', '#b4aca0', '#706860']];
  const scab = (i) => pic('scab' + i % 7, 9, 36, (q) => {
    const T = LAC[i % 7]; q(K0, 1, 1, 7, 33); q(K0, 2, 0, 5, 35); q(T[1], 2, 1, 5, 33); q(T[0], 2, 1, 2, 33); q(T[2], 6, 1, 1, 33);
    for (const y of [7, 10, 17, 20, 26]) { q(T[0], 4, y, 1, 1); q(T[2], 5, y + 1, 1, 1); }
    for (const [y, h] of [[1, 4], [13, 2], [23, 2]]) { q(K0, 2, y + h, 5, 1); q(GOLD[1], 2, y, 5, h); q(GOLD[0], 2, y, 2, h); q(GOLD[2], 6, y, 1, h); }
    q(K0, 0, 29, 9, 6); q(GOLD[1], 1, 30, 7, 4); q(GOLD[0], 1, 30, 3, 2); q(GOLD[2], 7, 30, 1, 4); q(GOLD[2], 1, 33, 7, 1); q('#1c0c08', 2, 34, 5, 1);
  });
  const twig = () => pic('twig', 117, 25, (q) => {   // 樹枝從正中間往右長，轉的時候就是繞著握的地方轉
    const A = [[58, 12, 74, 13, 5], [74, 13, 92, 11, 4], [92, 11, 106, 12, 3], [106, 12, 114, 10, 2]], B = [[78, 12, 86, 5, 2], [86, 5, 90, 4, 1], [93, 12, 100, 19, 2], [100, 19, 103, 20, 1], [68, 13, 72, 19, 1]];
    for (const [x0, y0, x1, y1, w] of A.concat(B)) seam(q, K0, x0, y0, x1, y1, w + 2);
    for (const [x0, y0, x1, y1, w] of A.concat(B)) seam(q, '#7c5434', x0, y0, x1, y1, w);
    for (const [x0, y0, x1, y1, w] of A) { seam(q, '#b88458', x0, y0 - (w >> 1), x1, y1 - (w >> 1), 1); seam(q, '#4c3020', x0, y0 + (w >> 1), x1, y1 + (w >> 1), 1); }
    for (const [x, y] of [[66, 12], [80, 12], [97, 11]]) { q('#4c3020', x, y, 2, 1); q('#b88458', x, y - 1, 1, 1); }
    for (const [x, y, d] of [[88, 2, 0], [112, 7, 1], [102, 20, 0], [113, 12, 1]]) { q(K0, x - 1, y - 1, 6, 4); q('#6ca044', x, y, 4, 2); q('#a8d070', x + d, y, 2, 1); q('#3c6428', x + 2, y + 1, 2, 1); }
  });
  const leaf = (g, x, y, k, a, cut) => { const C = ['#8cc058', '#5c8c38', '#a8d878', '#486c2c']; const c = C[(k | 0) & 3]; if (k % 2 < 1) { P(g, x - 1, y, cut ? 2 : 4, 2, c, a); P(g, x, y, 1, 1, '#d4f0a0', a); } else { P(g, x, y - 1, 2, cut ? 2 : 3, c, a); P(g, x, y - 1, 1, 1, '#d4f0a0', a); } };
  // 掛東西的藤：從畫面上緣垂下來，兩邊有小葉子
  const vine = (g, x, y1, a, sw = 0) => { const n = Math.max(0, Math.round(y1)); g.fillStyle = '#2c4020'; for (let y = 0; y < n; y += 3) { const dx = Math.round(sw * y / Math.max(1, n)); P(g, x + dx, y, 2, 3, '#2c4020', a); P(g, x + dx, y, 1, 3, '#5c7c3c', a); if (y % 12 === 6) { const s = y % 24 === 6 ? -3 : 2; P(g, x + dx + s, y, 3, 2, '#5c8c38', a); P(g, x + dx + s, y, 2, 1, '#8cc058', a); } } };

  // 萬言紙鳶：一張狀紙（f 0 正面、1 側一點、2 剩一條邊、3 背面）、斷了線的小鳶、收線的木軸
  const sheet = (f, v) => pic(`sheet${f}${v % 3}`, 13, 18, (q) => {
    const w = [13, 9, 3, 9][f], x0 = (13 - w) >> 1, hi = f === 3 ? '#d4c49c' : '#f6ecd2', lo = f === 3 ? '#b09c74' : '#d8c698';
    for (let i = 0; i < w; i++) { const dy = f === 1 ? Math.floor(i * 2.4 / w) : f === 3 ? 2 - Math.floor(i * 2.4 / w) : 1, ed = i === 0 || i === w - 1; q('#3c2c20', x0 + i, dy, 1, 16); if (!ed) { q(i > w * 0.72 ? lo : hi, x0 + i, dy + 1, 1, 14); if (f < 2 && i % 2 === 0 && i < w - 1) for (let y = 0; y < 11; y++) if (H(i * 13 + y, v + 2) > 0.3) q('#54443c', x0 + i, dy + 2 + y, 1, 1); } }
    if (f < 2) { q('#c83c34', x0 + 2, 12, 3, 3); q('#f49080', x0 + 3, 13, 1, 1); }
  });
  const kite = () => rows('kite', [   // 頭朝上；要往哪裡飛就轉到那個方向
    '..........ooo', '.........oabb', '.........oaeb', '.........oabr', '..oooooo.oabb', '.oappaaboobbb', 'oappppabbbabp', 'oapkkpabbbabp', 'oappppabbbabp', '.oappaabbbabp',
    '..ooooabbbbbb', '......ooobbab', '.........obab', '.........obbb', '........obpob', '.......obpo.o', '......obpo...', '.....obpo....', '.....oopo....', '......oo.....'],
    { o: '#0c0c18', a: '#6c6c98', b: '#3c3c5c', p: '#ece2c8', k: '#54443c', r: '#c83c48', e: '#ff7050' }, true);
  const swallow = () => rows('swallow', ['.....ooo', '.oo..oab', 'oppoooab', 'oapppabb', '.ooaabbr', '...ooobb', '.....obb', '....obob', '...obo.o', '...oo...'],
    { o: '#0c0c18', a: '#8c8cb8', b: '#44446c', p: '#ece2c8', r: '#e05058' }, true);
  const spool = (k) => pic('spool' + (k & 1), 21, 23, (q) => {   // 放風箏的線軸：兩片圓板夾著一捲白線
    for (const x of [0, 15]) box(q, x, 3, 6, 17, WOOD); q(K0, 4, 5, 13, 13); q('#f0ecdc', 5, 6, 11, 11); for (let i = 0; i < 5; i++) q('#b8b0a0', 5, 7 + i * 2 + (k & 1), 11, 1); q('#ffffff', 5, 6, 11, 1);
    q(K0, 8, 0, 5, 5); q(WOOD[1], 9, 0, 3, 5); q(WOOD[0], 9, 0, 1, 5); q(K0, 8, 18, 5, 5); q(WOOD[1], 9, 18, 3, 5); q(WOOD[0], 9, 18, 1, 5);
  });


  // 千面班主：五張臉譜（k 0 紅臉、1 白臉、2 黑臉、3 藍臉、4 金臉，5 是最後那張大花臉），都是左右對稱
  const FACES = [
    { f: '#d83c30', s: '#982428', l: '#f47860', k: '#1c1014', p: '#f8f0e0', m: '#5c1418' }, { f: '#f4f0e4', s: '#c0b8ac', l: '#ffffff', k: '#2c2430', p: '#c83838', m: '#c83838' },
    { f: '#3c3440', s: '#201a24', l: '#6c6074', k: '#f4f0e4', p: '#e8bc50', m: '#c83838' }, { f: '#3c68b8', s: '#24407c', l: '#78a4e8', k: '#101828', p: '#f8d860', m: '#d84038' },
    { f: '#e8b43c', s: '#a87420', l: '#fff0a0', k: '#4c1c14', p: '#c83838', m: '#a82820' }, { f: '#3c9c70', s: '#206048', l: '#84d4a8', k: '#14201c', p: '#f8f0e0', m: '#d84038' },
  ];
  const mask = (k) => pic('mask' + k, 27, 33, (q) => {
    const T = FACES[k % 6], W = [4, 7, 9, 10, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 11, 11, 10, 10, 9, 9, 8, 7, 6, 5, 3], two = (c, x, y, w, h = 1) => { q(c, 13 - x - w + 1, y, w, h); q(c, 13 + x, y, w, h); };   // x：離中線幾格
    W.forEach((w, y) => { q(K0, 13 - w - 1, y + 2, w * 2 + 3, 1); q(K0, 13 - w, y + 1, w * 2 + 1, 3); });
    W.forEach((w, y) => { q(T.f, 13 - w, y + 2, w * 2 + 1, 1); q(T.l, 13 - w, y + 2, y < 20 ? 2 : 1, 1); q(T.s, 13 + w - (y > 18 ? 2 : 1), y + 2, y > 18 ? 3 : 2, 1); });
    q(GOLD[2], 5, 3, 17, 3); q(GOLD[1], 5, 3, 17, 2); q(GOLD[0], 6, 3, 14, 1); for (const x of [0, 4, 7]) two(T.p === '#e8bc50' ? '#c83838' : T.p, x, 4, 1); q('#70e0d0', 12, 2, 3, 3); q('#ffffff', 12, 2, 1, 1);
    if (k % 3 === 2) { q(T.p, 11, 7, 5, 1); q(T.p, 10, 8, 3, 1); q(T.p, 10, 9, 2, 2); q(T.p, 11, 11, 4, 1); q(T.p, 14, 7, 3, 1); } else { q(T.p, 12, 7, 3, 7); q(T.k, 13, 7, 1, 6); two(T.p, 2, 8, 1, 3); }   // 額頭的紋
    for (let i = 0; i < 9; i++) { const y = 15 - Math.round(Math.pow(i / 8, 1.6) * 6); two(T.k, 2 + i, y, 1, i < 2 ? 2 : i > 6 ? 2 : 3); }   // 往上挑的眉
    two(k === 2 ? '#e8e0d0' : '#fffaf0', 2, 17, 8, 4); two(k === 2 ? '#e8e0d0' : '#fffaf0', 9, 16, 2, 2); two('#141018', 3, 18, 6, 2); two('#141018', 9, 17, 1); two('#ffffff', 5, 18, 1);   // 眼窩、眼睛
    q(T.l, 12, 15, 2, 7); q(T.s, 14, 15, 1, 7); q(T.k, 11, 22, 1, 1); q(T.k, 15, 22, 1, 1); q(T.s, 12, 22, 3, 1);
    for (let i = 0; i < 6; i++) two(T.k, 4 + i, 22 + Math.round(Math.sin(i / 5 * PI) * 3), 1, 1); two(T.p, 7, 23, 2, 2);   // 法令紋、臉頰
    q(K0, 9, 26, 9, 3); q(T.m, 10, 26, 7, 2); q('#fffaf0', 11, 27, 5, 1); two(T.k, 5, 25, 1, 2);
  });
  const gong = () => pic('gong', 31, 31, (q, o) => {
    FX.disc(o, 15, 15, 15, 15, K0, 1); FX.disc(o, 15, 15, 14, 14, GOLD[2], 1); FX.disc(o, 14, 14, 12, 12, GOLD[1], 1); FX.disc(o, 15, 15, 8, 8, '#c8943c', 1); FX.disc(o, 14, 14, 5, 5, GOLD[1], 1); FX.disc(o, 13, 13, 3, 3, GOLD[0], 1); o.globalAlpha = 1; q('#ffffff', 11, 11, 2, 2);
    for (const [x, y, w] of [[5, 6, 2], [7, 4, 3], [4, 9, 1]]) q(GOLD[0], x, y, w, 1); for (const [x, y] of [[15, 4], [25, 12], [22, 23], [9, 24], [4, 15]]) q(GOLD[2], x, y, 2, 1);
  });
  const flower = (k) => rows('flow' + k % 3, ['..ooo..', '.oaobo.', 'oaaobbo', 'ooocooo', 'obbodao', '.obodo.', '..ooo..'], k % 3 === 0 ? { o: '#5c1420', a: '#ff8878', b: '#e04848', c: '#fff0a0', d: '#b82c38' } : k % 3 === 1 ? { o: '#6c4410', a: '#fff0a0', b: '#f0c040', c: '#ff7050', d: '#c08c20' } : { o: '#4c2460', a: '#f0c8ff', b: '#c880e0', c: '#fff8d0', d: '#9050b0' });
  // 戲台的布門「出將」：一塊匾、底下兩片紅布（u 打開多少）
  const plaque = () => pic('chujiang', 31, 15, (q, o) => { box(q, 0, 0, 31, 15, ['#a8342c', '#742028', '#48121c'], K0); q(GOLD[1], 1, 1, 29, 1); q(GOLD[2], 1, 13, 29, 1); q(GOLD[1], 1, 1, 1, 13); q(GOLD[2], 29, 1, 1, 13); Glyph201.text(o, '出將', 4, 2, ['#fff0a8', '#e8bc50']); });
  const cloth = (w, Hh) => pic('cloth' + w, w, Hh, (q) => { const S = w > 14 ? 5 : w > 8 ? 4 : 3; for (let x = 0; x < w; x++) { const ed = x === 0 || x === w - 1, v = x % S, h = Hh - 2 + (v === 1 ? 1 : 0); q(ed ? K0 : v === 0 ? RED[2] : v === 1 ? RED[0] : RED[1], x, 0, 1, h); q(ed ? K0 : v === 0 ? GOLD[2] : GOLD[1], x, h - 6, 1, 2); q(ed ? K0 : x % 2 ? GOLD[1] : GOLD[2], x, h - 2, 1, 3); } });

  // 望海老蜃：蚌殼的上半片（下半片倒過來用）、三層的塔、城門樓的每一層、走來走去的影子
  const SHELL = ['#f4e4f8', '#c8b0d8', '#9880b4', '#5c4c78'];
  const valve = (up) => pic('valve' + up, 57, 28, (q) => {   // 一道一道的殼紋從中間的殼頂往外散開
    const cx = 28, R = 27; for (let y = 0; y < 27; y++) { const yy = up ? y : 26 - y, w = Math.round(R * Math.sqrt(Math.max(0, 1 - Math.pow((26 - yy) / 27, 2)))), oy = up ? y + 1 : y; if (w < 1) continue; q('#2c2440', cx - w - 1, oy, w * 2 + 3, 1); }
    for (let y = 0; y < 27; y++) { const yy = up ? y : 26 - y, w = Math.round(R * Math.sqrt(Math.max(0, 1 - Math.pow((26 - yy) / 27, 2)))) - 1, oy = up ? y + 1 : y; for (let x = -w; x <= w; x++) { const an = Math.atan2(x, yy + 7), r = Math.hypot(x, yy + 7), k = fr((an + PI) * 4.6), b = r % 9 < 1.4 ? 1 : 0; let c = k < 0.16 ? 3 : k < 0.52 ? 0 : k < 0.8 ? 1 : 2; c = Math.min(3, c + b + (x > w * 0.55 ? 1 : 0)); q(SHELL[c], cx + x, oy, 1, 1); } }
    const ry = up ? 27 : 0; for (let x = -27; x <= 27; x++) q(Math.abs(x) % 6 < 3 ? '#fffaf0' : '#e0c8e8', cx + x, ry, 1, 1);   // 殼邊
  });
  const MIR = { o: '#54487c', r: '#a890cc', R: '#8068a8', w: '#f0e4f8', W: '#ccb8dc', l: '#fff0b8', d: '#6c5c94' };   // 海市的顏色：淡淡的紫，窗子是暖的
  const roof = (q, cx, y, w, h) => { for (let j = 0; j < h; j++) { const k = Math.round(w * (0.42 + 0.58 * Math.pow(j / (h - 1), 1.5))); q(MIR.o, cx - k - 1, y + j, k * 2 + 3, 1); q(j < h - 2 ? MIR.r : MIR.R, cx - k, y + j, k * 2 + 1, 1); for (let x = -k + 2; x < k; x += 4) q(MIR.R, cx + x, y + j, 1, 1); } q(MIR.o, cx - w - 2, y + h - 3, 2, 2); q(MIR.o, cx + w + 1, y + h - 3, 2, 2); q(MIR.r, cx - w - 1, y + h - 3, 1, 1); q(MIR.r, cx + w + 1, y + h - 3, 1, 1); q(MIR.w, cx - Math.round(w * 0.42), y, Math.round(w * 0.84), 1); };
  const pagoda = () => pic('pagoda', 35, 52, (q) => {
    q(MIR.o, 16, 0, 3, 7); q('#fff0b8', 17, 1, 1, 6); q('#fff0b8', 16, 3, 3, 1);
    [[11, 6, 9], [13, 20, 11], [15, 35, 13]].forEach(([rw, y, ww]) => { const h = y > 30 ? 10 : 8; q(MIR.o, 17 - ww, y + 5, ww * 2 + 1, h + 1); q(MIR.w, 18 - ww, y + 6, ww * 2 - 1, h); q(MIR.W, 17 + Math.round(ww * 0.4), y + 6, Math.round(ww * 0.6), h); for (let i = -1; i <= 1; i++) { q(MIR.d, 16 + i * 6, y + 7, 4, h - 2); q(MIR.l, 17 + i * 6, y + 8, 2, h - 4); } roof(q, 17, y, rw, 6); });
    q(MIR.o, 0, 51, 35, 1); q(MIR.d, 2, 50, 31, 1);
  });
  const CITY = [[104, 24], [86, 20], [66, 19], [46, 18]];
  const city = (i, lit) => pic(`city${i}${lit ? 'L' : ''}`, CITY[i][0], CITY[i][1], (q) => {
    const [w, h] = CITY[i], c = w >> 1, l = lit ? MIR.l : MIR.d;
    if (!i) {   // 城牆：牆垛、一塊塊的磚、中間一個城門洞
      q(MIR.o, 0, 4, w, h - 4); q(MIR.W, 1, 5, w - 2, h - 6); for (let x = 0; x < w; x += 8) { q(MIR.o, x, 0, 6, 5); q(MIR.w, x + 1, 1, 4, 4); } for (let y = 6; y < h - 2; y += 4) { q('#b4a0cc', 1, y + 3, w - 2, 1); for (let x = 3 + (y % 8 ? 0 : 5); x < w - 3; x += 10) q('#b4a0cc', x, y, 1, 3); } q(MIR.w, 1, 5, w - 2, 1);
      q(MIR.o, c - 9, 8, 19, h - 8); q(MIR.o, c - 7, 6, 15, 3); q(lit ? '#fff0b8' : '#3c3460', c - 7, 10, 15, h - 11); q(lit ? '#fff0b8' : '#3c3460', c - 5, 8, 11, 2); q(MIR.R, c, 9, 1, h - 10); q(MIR.R, c - 7, 15, 15, 1); return;
    }
    const ww = (w >> 1) - 6; q(MIR.o, c - ww, 7, ww * 2 + 1, h - 7); q(MIR.w, c - ww + 1, 8, ww * 2 - 1, h - 9); q(MIR.W, c + Math.round(ww * 0.5), 8, Math.round(ww * 0.5), h - 9); const n = i === 1 ? 7 : i === 2 ? 5 : 3;
    for (let k = 0; k < n; k++) { const x = c + Math.round((k - (n - 1) / 2) * (ww * 2 - 4) / n); q(MIR.d, x - 3, 9, 6, h - 11); q(l, x - 2, 10, 4, h - 13); q(MIR.d, x, 10, 1, h - 13); } roof(q, c, 0, (w >> 1) - 3, 8);
  });
  const lantern = (on) => rows('lant' + (on ? 1 : 0), ['...ok', '..ogg', '.orrl', 'orrll', 'orrll', 'orrll', '.orrl', '..ogg', '...oy', '....y'], on ? { o: '#4c2c50', k: '#4c2c50', g: '#e8bc50', r: '#f0907c', l: '#fff4c0', y: '#f0c860' } : { o: '#4c2c50', k: '#4c2c50', g: '#a888a0', r: '#8c6c94', l: '#a888b0', y: '#a888a0' }, true);
  const SOUL = { o: '#1c6c5c', a: '#90ffd8', b: '#f0fff8' };
  const folk = (k) => rows('folk' + k % 3, [['...ooo...', '..oaaao..', '..oaaao..', '...oao...', '..oaaao..', '.oaaaaao.', '.oaaaaaoo', '.oaaaaobo', '.oaaaaobo', '..oaaaooo', '..oaaao..', '..oaaao..', '..oaoao..', '..oo.oo..'], ['.ooooooo.', 'oaaaaaaao', '.ooaaaoo.', '..oaaao..', '...oao...', '..oaaao..', '.oaaaaao.', '.oaaaaao.', '.oaaaaao.', '.oaaaaao.', '..oaaao..', '..oaaao..', '..oaoao..', '..oo.oo..'], ['...oo....', '..oaao...', '..oaaao..', '...oaao..', '..oaaaao.', '.oaaaaaao', '.oaaaaaao', '..oaaaao.', '..oaaaao.', '..oaaaao.', '.oaaaaao.', '.oaaaaao.', '.oaaaaao.', '..ooooo..']][k % 3], SOUL);
  // 影子市集：霧裡走動的人影，跟客棧的人一樣頭大身小；只有朝著燈的那一邊有一點亮
  const stroll = (k) => pic('stroll' + k % 4, 33, 32, (q, o) => {
    const A = '#54427c', B = '#3a2c5c', L = '#a08cc8', D = (x, y, rx, ry, c) => { FX.disc(o, x, y, rx, ry, c, 1); o.globalAlpha = 1; }, kid = k % 4 === 3 ? 5 : 0;
    q(B, 13, 27, 3, 4); q(B, 18, 27, 3, 4); q(A, 11, 17 + kid, 12, 11 - kid); q(A, 10, 21 + kid, 14, 7 - kid); q(B, 21, 18 + kid, 2, 9 - kid); D(16, 11 + kid, 7, 7 - (kid ? 1 : 0), A); q(L, 11, 7 + kid, 2, 4); q(L, 13, 5 + kid, 3, 1); q(L, 11, 19 + kid, 1, 6 - kid);
    if (k % 4 === 0) { q(B, 1, 16, 31, 2); for (const x of [0, 26]) { q(B, x + 3, 18, 1, 4); q(B, x, 22, 7, 6); q(A, x + 1, 23, 5, 2); } D(16, 3, 3, 3, A); }   // 挑擔的
    if (k % 4 === 1) { for (let i = 0; i < 6; i++) q(i ? A : L, 15 - i * 2, 2 + i, 3 + i * 4, 1); q(B, 5, 8, 23, 2); }   // 戴斗笠的
    if (k % 4 === 2) { D(12, 4, 4, 3, A); D(21, 5, 3, 3, B); q(B, 23, 20, 5, 1); q(B, 24, 21, 7, 6); q(A, 25, 22, 5, 2); }   // 提籃子的
    if (kid) { D(12, 9, 2, 2, A); D(20, 9, 2, 2, A); q(B, 23, 19, 5, 1); q('#e8bc50', 26, 20, 4, 5); q('#fff4c0', 27, 21, 2, 3); }   // 提燈籠的小孩
  });


  // 稱骨掌櫃：秤桿、秤砣、秤盤、中間有方孔的冥錢、算盤、當票
  const beam = (w) => pic('beam' + w, w, 11, (q) => {   // 左邊細右邊粗，上面一排星點（秤星），兩頭包銅
    for (let x = 1; x < w - 1; x++) { const k = x < w * 0.35 ? 1 : x < w * 0.7 ? 2 : 3; q(K0, x, 5 - k, 1, k * 2 + 1); q('#8c5c38', x, 6 - k, 1, k * 2 - 1); q('#c89060', x, 6 - k, 1, 1); if (k > 1) q('#5c3820', x, 4 + k, 1, 1); }
    for (let x = 12; x < w - 14; x += 5) q(x % 15 === 12 ? '#ffffff' : '#ffe08c', x, 5, x % 15 === 12 ? 2 : 1, 1);
    q(K0, 0, 3, 6, 5); q(GOLD[1], 1, 4, 4, 3); q(GOLD[0], 1, 4, 4, 1); q(K0, w - 9, 1, 9, 9); q(GOLD[1], w - 8, 2, 7, 7); q(GOLD[0], w - 8, 2, 7, 2); q(GOLD[2], w - 8, 7, 7, 2);
  });
  const weight = () => rows('weight', ['....oo', '...oyy', '...oyo', '...oyy', '..oggg', '.oalll', 'oallll', 'oalllm', 'oalllm', 'oaallm', 'oaaamm', 'osaaam', 'ossaaa', '.ossss', '..oooo'], { o: K0, y: '#e8bc50', g: '#94641c', a: '#68747c', l: '#a8b4bc', m: '#8894a0', s: '#3c444c' }, true);
  const coin = (w) => thin('coin', pic('coin', 9, 9, (q) => { q(K0, 2, 0, 5, 9); q(K0, 0, 2, 9, 5); q(K0, 1, 1, 7, 7); q('#b88830', 2, 1, 5, 7); q('#b88830', 1, 2, 7, 5); q('#f8dc80', 2, 1, 4, 1); q('#f8dc80', 1, 2, 1, 4); q('#e0b048', 2, 2, 5, 5); q('#7c5418', 3, 7, 4, 1); q('#7c5418', 7, 4, 1, 3); q(K0, 3, 3, 3, 3); q('#70ffd0', 4, 4, 1, 1); }), w);
  const ghostpaper = (w) => thin('gpaper', rows('gpaper0', ['..ooooo..', '.owwwwwo.', 'owwwowwwo', 'owwooowwo', 'owoo.oowo', 'owwooowso', 'owwwowsso', '.owwssso.', '..ooooo..'], { o: '#5c6c64', w: '#f0f4e4', s: '#c8d4c4' }), w);
  const pan = () => pic('pan', 47, 12, (q) => { q(K0, 0, 0, 47, 3); q(GOLD[1], 1, 1, 45, 1); q(GOLD[0], 1, 1, 18, 1); for (let y = 0; y < 8; y++) { const w = Math.round(21 * Math.sqrt(1 - Math.pow(y / 8.4, 2))); q(K0, 23 - w - 1, y + 3, w * 2 + 3, 1); q(y < 3 ? GOLD[1] : '#b88830', 23 - w, y + 3, w * 2 + 1, 1); q(GOLD[0], 23 - w, y + 3, 3, 1); q(GOLD[2], 23 + w - 4, y + 3, 5, 1); } q(K0, 14, 11, 19, 1); });
  const abacus = (k) => pic('abacus' + k % 4, 49, 27, (q) => {
    box(q, 0, 0, 49, 27, WOOD); q('#241c1c', 3, 3, 43, 21); q(K0, 3, 9, 43, 3); q(WOOD[0], 3, 10, 43, 1);
    for (let i = 0; i < 7; i++) { const x = 6 + i * 6; q('#94744c', x, 3, 1, 21); const up = (i * 3 + k) % 4 < 2 ? 1 : 0, n = (i * 2 + k * 3) % 6; const bead = (y) => { q(K0, x - 2, y - 1, 5, 4); q('#2c8c74', x - 2, y, 5, 2); q('#90f4d0', x - 1, y, 2, 1); }; bead(up ? 6 : 4); for (let j = 0; j < 4; j++) bead(j < 4 - n % 5 ? 13 + j * 3 : 14 + j * 3); }
    for (const x of [0, 45]) for (const y of [0, 23]) { q(GOLD[1], x + 1, y + 1, 2, 2); q(GOLD[0], x + 1, y + 1, 1, 1); }
  });
  const seal = () => pic('sealming', 27, 27, (q, o) => {   // 一個「命」字的圓印
    FX.disc(o, 13, 13, 13, 13, '#0c2420', 1); FX.disc(o, 13, 13, 12, 12, '#70ffd0', 1); FX.disc(o, 13, 13, 10, 10, '#103830', 1); o.globalAlpha = 1; Glyph201.text(o, '命', 8, 8, ['#e8fff4', '#90ffd8']); for (let i = 0; i < 8; i++) { const a = i * PI / 4; q('#103830', Math.round(13 + Math.cos(a) * 11.4), Math.round(13 + Math.sin(a) * 11.4), 1, 1); }
  });

  // 吞月金蟾：月亮裡跳出來的兔子影子、桂花
  const rabbit = (k) => rows('rabbit' + k, k ? ['....oo.oo...', '...owoowo...', '...owowo....', '..oowowo....', '.owwwwwo....', 'owkwwwwwoo..', 'owwwwwwwwwo.', '.oowwwwwwwwo', '...owwwwwwww', '..owwoowwoo.', '.owwo..owwo.', '.ooo....ooo.'] : ['............', '....oo.oo...', '...owoowo...', '...owowo....', '..oowowo....', '.owwwwwooo..', 'owkwwwwwwwo.', 'owwwwwwwwwwo', '.oowwwwwwwww', '...owwwwwwo.', '...owoowwwo.', '...ooooooo..'], { o: '#4c5c94', w: '#eef4ff', k: '#c84860' });
  const osman = (g, x, y, k, a) => { P(g, x - 1, y, 3, 1, k % 2 ? '#ffc840' : '#ffe488', a); P(g, x, y - 1, 1, 3, k % 2 ? '#ffc840' : '#ffe488', a); P(g, x, y, 1, 1, '#ffffff', a); };

  // 眠山老熊：從上面拍下來的熊掌（爪子朝下）、灰褐色的落石、泡泡裡的夢
  const paw = () => pic('paw', 47, 57, (q, o) => {
    const D = (x, y, rx, ry, c) => { FX.disc(o, x, y, rx, ry, c, 1); o.globalAlpha = 1; }, toe = [[8, 31, 7, 8], [18, 35, 7, 8], [29, 35, 7, 8], [39, 31, 7, 8]], F = ['#a07858', '#6c5040', '#4c382c', '#33241c'];
    for (const [x, y, rx, ry] of [[24, 12, 20, 13], [24, 21, 21, 13], ...toe]) D(x, y, rx, ry, K0);
    toe.forEach(([x, y]) => { const dx = (x - 24) * 0.05; for (let j = 0; j < 17; j++) { const w = j < 9 ? 3 : j < 13 ? 2 : j < 16 ? 1 : 0, X = Math.round(x + dx * j * 0.3); q(K0, X - w, y + 4 + j, w * 2 + 1, 1); if (w > 0) { q('#fbf6e4', X - w + 1, y + 4 + j, w * 2 - 1, 1); q('#c4b494', X + w - 1, y + 4 + j, 1, 1); } } });
    for (const [x, y, rx, ry] of [[24, 12, 19, 12], [24, 21, 20, 12]]) D(x, y, rx, ry, F[1]); for (const [x, y, rx, ry] of toe) { D(x, y, rx, ry, K0); D(x, y, rx - 1, ry - 1, F[1]); D(x - 1, y - 2, rx - 3, ry - 4, F[0]); }
    D(18, 9, 11, 6, F[0]); D(15, 6, 5, 3, '#b89070'); for (let i = 0; i < 34; i++) { const x = 6 + Math.floor(H(i, 21) * 36), y = 5 + Math.floor(H(i, 22) * 22); q(i % 3 ? F[2] : F[0], x, y, 1, 3); } D(38, 20, 4, 7, F[2]);
    for (const [x, y, w] of [[21, 1, 9], [18, 3, 14], [27, 5, 8], [33, 7, 5]]) { q('#3c6c38', x, y, w, 2); q('#70a04c', x, y, w - 3, 1); q('#3c6c38', x + 2, y + 2, 2, 1); }   // 手背上的青苔
  });
  const STONE = ['#c8b8a0', '#94846c', '#685c4c', '#443a30'];
  const stone = (R, sd, moss, T = STONE, hot) => pic(`stone${R}-${sd % 6}${moss ? 'm' : ''}${T === STONE ? '' : T[1]}${hot || ''}`, R * 2 + 5, R * 2 + 5, (q) => {
    const c = R + 2, n = R > 6 ? 9 : 7, V = []; for (let i = 0; i < n; i++) { const t = (i + H(sd * 7 + i, 41) * 0.5) * 2 * PI / n, d = R * (0.82 + 0.22 * H(sd * 7 + i, 42)); V.push([c + 0.5 + Math.cos(t) * d, c + 0.5 + Math.sin(t) * d * 0.92]); }
    const S = []; for (let y = 0; y < R * 2 + 5; y++) { let a = 1e9, b = -1; for (let i = 0; i < n; i++) { const [x1, y1] = V[i], [x2, y2] = V[(i + 1) % n], m = y + 0.5; if ((y1 <= m) === (y2 <= m)) continue; const X = x1 + (x2 - x1) * (m - y1) / (y2 - y1); a = Math.min(a, X); b = Math.max(b, X); } S.push(b < 0 ? null : [Math.round(a), Math.round(b)]); }
    S.forEach((s, y) => { if (s) { q(K0, s[0] - 1, y, s[1] - s[0] + 2, 1); q(K0, s[0], y - 1, s[1] - s[0], 3); } });
    S.forEach((s, y) => { if (s) for (let x = s[0]; x < s[1]; x++) { const v = ((x - c) * 0.55 + (y - c) * 0.85) / R + (H(Math.floor(x / 3) + sd * 3, Math.floor(y / 3) + 5) - 0.5) * 0.34; q(T[v < -0.55 ? 0 : v < 0.05 ? 1 : v < 0.55 ? 2 : 3], x, y, 1, 1); } });
    if (R > 4) { seam(q, hot || T[3], c - R * 0.5, c - R * 0.1, c + R * 0.05, c + R * 0.15); seam(q, hot || T[3], c + R * 0.05, c + R * 0.15, c + R * 0.25, c + R * 0.6); if (hot) seam(q, hot, c + R * 0.05, c + R * 0.15, c + R * 0.55, c - R * 0.35); }
    if (moss) S.forEach((s, y) => { if (s && y < c - R * 0.45) { q('#4c7c3c', s[0], y, s[1] - s[0], 1); if (!S[y - 1]) q('#88b45c', s[0] + 1, y, s[1] - s[0] - 2, 1); } });
  });
  const zed = (n) => pic('zed' + n, n + 2, n + 2, (q) => { const c = '#fff4d0', d = '#6c5030'; q(d, 0, 0, n + 2, 3); q(d, 0, n - 1, n + 2, 3); for (let i = 0; i < n; i++) q(d, n - i - 1, i, 3, 3); q(c, 1, 1, n, 1); q(c, 1, n, n, 1); for (let i = 0; i < n; i++) q(c, n - i, 1 + i, 1, 1); });

  // 年獸：村口的大門（左右兩扇）、飛出去的門板、門上的獸頭環、一串鞭炮
  const door = (L, w = 25, h = 58) => pic('door' + (L ? 1 : 0) + w, w, h, (q) => {   // 門環那一側在中間
    const n = w > 30 ? 4 : 3, my = Math.round(h * 0.42); q(K0, 0, 0, w, h); q(RED[1], 1, 1, w - 2, h - 2); for (let x = 1; x < w - 1; x += 6) { q(RED[2], x + 5, 1, 1, h - 2); q('#d85040', x, 1, 1, h - 2); } q(RED[0], 1, 1, w - 2, 1); q(RED[2], 1, h - 3, w - 2, 2);
    for (const y of [5, 14, h - 18, h - 9]) for (let i = 0; i < n; i++) { const x = 4 + i * 7 + (w > 30 ? 1 : 0); q('#5c1018', x - 1, y - 1, 5, 5); q(GOLD[1], x, y, 3, 3); q(GOLD[0], x, y, 2, 1); q(GOLD[2], x + 2, y + 2, 1, 1); }
    const k = L ? w - 10 : 3; q('#5c1018', k - 1, my, 9, 9); q(GOLD[1], k, my + 1, 7, 6); q(GOLD[0], k, my + 1, 4, 2); q('#3c1408', k + 1, my + 3, 1, 2); q('#3c1408', k + 5, my + 3, 1, 2); q(GOLD[2], k + 2, my + 6, 3, 1); q(GOLD[1], k, my + 8, 1, 4); q(GOLD[1], k + 6, my + 8, 1, 4); q(GOLD[0], k + 1, my + 12, 5, 1);
    q(GOLD[2], L ? w - 2 : 1, 1, 1, h - 2);
  });
  const plank = (k) => pic('plank' + k % 3, 7, [26, 20, 15][k % 3], (q) => { const h = [26, 20, 15][k % 3]; q(K0, 0, 1, 7, h - 2); q(K0, 1, 0, 4, h); q(RED[1], 1, 2, 5, h - 4); q(RED[0], 1, 2, 1, h - 4); q(RED[2], 5, 2, 1, h - 4); q('#e0b080', 2, 0, 2, 2); q('#e0b080', 3, h - 2, 2, 2); if (k % 3 < 2) { q(GOLD[1], 2, 7, 3, 3); q(GOLD[0], 2, 7, 2, 1); } });
  const knocker = () => rows('knocker', ['.....ooooo', '...oodyydy', '..oyyydyyy', '.oydyyyyll', '.oyyykkyyl', 'oydyywkyyl', 'oyyyyyyyll', 'oydyyyddll', '.oyyydkkyy', '.oydyydddk', '.ooyyyykkk', '.oyodyyyyy', '.oyoodyyyy', '.oyo.ooood', '.oyo....oo', '.oyo......', '.oyyo.....', '..oyyo....', '...oyyoooo', '....oyyyyy', '.....ooooo'], { o: K0, y: '#e8bc50', l: '#fff0a8', d: '#94641c', k: '#3c1408', w: '#ffffff' }, true);
  const firecr = (k) => pic('firecr' + k % 2, 7, 10, (q) => { q(K0, 1, 1, 5, 9); q(RED[1], 2, 2, 3, 7); q(RED[0], 2, 2, 1, 7); q(GOLD[1], 2, 3, 3, 1); q(GOLD[1], 2, 7, 3, 1); q('#fff0a8', 3, 0, 1, 2); });


  // ---------- 共用的小東西 ----------
  const add = PXFX148.add, sum = PXFX148.sum;
  const who = (e) => e.tg || (e.party && (e.party[1] || e.party[0])) || { x: 68, y: 148 };
  const shade = (g, c, a, p, x0 = 0.12, x1 = 0.84) => { const k = a * seg(p, 0, x0) * (1 - seg(p, x1, 1)); if (k > 0.01) P(g, 0, 0, 320, 180, c, k); };
  const bez = (A, B, C, u) => { const v = 1 - u; return [v * v * A[0] + 2 * u * v * B[0] + u * u * C[0], v * v * A[1] + 2 * u * v * B[1] + u * u * C[1]]; };
  const puff = (g, x, y, r, c, hi, a) => { FX.disc(g, x, y, r, r * 0.8, c, a); if (r > 2) FX.disc(g, x - r * 0.25, y - r * 0.28, r * 0.55, r * 0.42, hi, a); };
  // 打到地上揚起來的灰：往兩邊滾開
  const dust = (g, x, q, n, c, hi, w = 30) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, k = OUT(q) * w * (0.4 + H(i, 51) * 0.7); puff(g, x + d * k, GY - 1 - H(i, 52) * 6 * q - q * 3, (2 + H(i, 53) * 4) * (1 - q * 0.5), c, hi, (1 - q) * 0.8); } };
  const hitAt = (p, imp, w, v) => (p >= imp && p < imp + w ? v : 0);
  const sizeOf = (e) => (e.at && e.at[0] && e.at[0].w) || 62;   // 叫出來的幫手有多大

  // ---------- 白眉老猿 ----------
  const APE = ['#f0d890', '#5c7c3c', '#ffffff'];
  const lightSword = (g, x, tip, len, c, a) => { if (a <= 0.01 || len < 4) return; x = Math.round(x); tip = Math.round(tip); len = Math.round(len); P(g, x - 2, tip - len, 5, len - 4, c, 0.55 * a); P(g, x - 1, tip - len, 3, len - 2, c, a); P(g, x, tip - len, 1, len, '#ffffff', a); P(g, x - 4, tip - len, 9, 2, c, a); P(g, x - 1, tip - len - 6, 3, 6, c, 0.8 * a); };
  // 枯枝代劍：樹枝從右上掄下來，走的是劍的路子。弧線很細，最後那一下很直
  add('枯枝代劍', ['h_twig', ...APE], (g, e, p, c1, c2, c3) => {
    const imp = 0.3, t = who(e), tx = t.x, ty = t.y - 4, u = IN(seg(p, 0.05, imp)), q = seg(p, imp, 0.95), px = tx + 47, py = ty - 17, a0 = -0.28 * PI, an = lerp(a0, -1.1 * PI, u), fade = 1 - seg(p, 0.5, 0.66);
    shade(g, '#0c1008', 0.36, p); SND(e, 'up', 'x_rustle');
    if (u > 0.04) LIT(g, () => Fx201.arc(g, px, py, 54, 54, lerp(a0, an, p < imp ? 0.3 : 0.3 + 0.7 * seg(p, imp, imp + 0.16)), an, 7, c1, 0.6 * fade, c3, true));
    for (const d of [0.1, 0.05]) if (u > d && u < 1) put(g, turn('twig', twig(), lerp(a0, -1.1 * PI, u - d), 48), px, py, 0.28);
    put(g, turn('twig', twig(), an, 48), px, py, seg(p, 0, 0.05) * fade);
    if (q > 0) {
      SND(e, 'hit', ['x_slash', 'st_leaves']); FX.once(e, 'h', () => { SHAKE(0.5); E.burst(tx, ty, 10, ['#ffffff', c1, '#8cc058'], 85, 0.5); });
      const a = 1 - seg(q, 0.18, 0.62), k = OUT(Math.min(1, q * 7)); if (a > 0.01) Fx201.cut(g, tx + 44, ty - 42, lerp(tx + 44, tx - 40, k), lerp(ty - 42, ty + 20, k), 6 * a + 1, c1, a);
      for (let i = 0; i < 16; i++) { const w = H(i, 3) * 2 * PI, r = OUT(q) * (12 + H(i, 4) * 36); leaf(g, tx + Math.cos(w) * r + Math.sin(q * 9 + i) * 4, Math.min(GY + 2, ty - 8 + Math.sin(w) * r * 0.7 + q * q * 30), i + q * 12, 1 - seg(q, 0.72, 1)); }
    }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.3);
  // 千鞘齊鳴：樹上的劍鞘一把一把垂下來，一起響，每一把都落下一道劍光
  add('千鞘齊鳴', ['h_chime', ...APE], (g, e, p, c1, c2, c3) => {
    const imp = 0.34, { T } = partyTarget(e), xs = T.map((m) => m.x), x0 = Math.min(...xs) - 22, x1 = Math.max(...xs) + 24, n = 7, dn = OUT(seg(p, 0, 0.2)), up = IN(seg(p, 0.74, 0.96));
    shade(g, '#0c1008', 0.34, p); SND(e, 'down', 'x_rustle'); if (p > 0.13) SND(e, 'ring', ['st_bell3', 'x_formation']); if (p >= imp) { SND(e, 'hit', 'x_slash'); FX.once(e, 'h', () => SHAKE(0.55)); }
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, i / (n - 1)), L = 24 + H(i, 3) * 26, y = (L + 20) * dn - 20 - (L + 24) * up, sh = p > 0.13 && p < 0.72 ? Math.round(Math.sin(p * 170 + i * 2)) : 0;
      const st = imp - 0.06 + ((i * 3) % n) * 0.022, v = seg(p, st, st + 0.06), f = 1 - seg(p, st + 0.16, st + 0.36);
      if (v > 0 && f > 0) { LIT(g, () => { lightSword(g, x, lerp(y + 30, GY, IN(v)), 30, c1, f); if (v >= 1) FX.ring(g, x, GY, 4 + (1 - f) * 16, 1, c3, f, 0.28); }); if (v >= 1) FX.once(e, 'g' + i, () => E.burst(x, GY - 2, 6, ['#ffffff', c1], 60, 0.35, 140)); }
      vine(g, x + sh, y - 17, 1); put(g, scab(i), x + sh, y);
      for (let k = 0; k < 3; k++) { const w = fr(p * 3.2 + k / 3 + i * 0.13), al = (1 - w) * seg(p, 0.13, 0.18) * (1 - seg(p, 0.62, 0.72)); if (al > 0.02) for (const d of [0, PI]) Fx201.arc(g, x, y + 8, 7 + w * 10, 7 + w * 10, d - 0.6, d + 0.6, 1, c1, al, null); }
    }
    for (let i = 0; i < 14; i++) { const u = fr(p * 0.9 + H(i, 7)); leaf(g, lerp(x0, x1, H(i, 8)) + Math.sin(p * 9 + i) * 6, 20 + u * 146, i + p * 20, Math.sin(u * PI) * seg(p, 0.05, 0.2) * (1 - seg(p, 0.8, 1))); }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.34);
  // 千鞘歸一：十二把鞘飛過來圍成一圈，全部收進一點，然後只有一條線
  add('千鞘歸一', ['h_oneblade', ...APE], (g, e, p, c1, c2, c3) => {
    const imp = 0.46, b = e.from, { T } = partyTarget(e), t = T[0], hx = b.x - 62, hy = t.y - 7, n = 12, gather = IN(seg(p, 0.28, 0.41)), q = seg(p, imp, 0.94);
    shade(g, '#060a06', 0.64, p, 0.2, 0.86); SND(e, 'call', 'x_rustle'); if (p > 0.12) SND(e, 'ring', 'st_bell3'); if (p > 0.3) SND(e, 'chg', 'enemy_charge');
    if (p < 0.42) for (let i = 0; i < n; i++) {
      const an = i * 2 * PI / n + p * 4.5, R = lerp(44, 4, gather), k = OUT(seg(p, 0.01 + i * 0.01, 0.15 + i * 0.01)), s = i % 3, sx = s === 0 ? 340 : 60 + H(i, 5) * 240, sy = s === 0 ? 20 + H(i, 6) * 120 : -40;
      put(g, turn('scab' + i % 7, scab(i), an + PI / 2), lerp(sx, hx + Math.cos(an) * R, k), lerp(sy, hy - 12 * (1 - gather) + Math.sin(an) * R * 0.86, k), 1 - seg(p, 0.38, 0.42));
    }
    const hold = seg(p, 0.34, 0.44) * (1 - seg(p, imp, imp + 0.02)); if (hold > 0) LIT(g, () => { P(g, 0, hy, hx, 1, c1, 0.5 * hold); FX.star(g, hx, hy, 4 + 9 * hold, c3, hold); });
    // 飄在線上的葉子，劍過去以後每一片都成了兩半
    for (let i = 0; i < 9; i++) { const x = 12 + i * (hx - 24) / 9 + H(i, 9) * 8, y = hy + Math.sin(i * 2 + p * 5) * 1.5, a = seg(p, 0.1, 0.24) * (1 - seg(p, 0.84, 1)), d = OUT(seg(p, imp + 0.06, 0.9)) * (5 + H(i, 10) * 7); if (d <= 0) leaf(g, x, y, i, a); else { leaf(g, x - d * 0.3, y - d * 0.6 + d * d * 0.05, i, a, true); leaf(g, x + d * 0.4, y + d, i + 1, a, true); } }
    if (q > 0) {
      SND(e, 'hit', ['spell_onesword', 'x_slash']); FX.once(e, 'h', () => { SHAKE(0.95); E.burst(t.x, hy, 26, ['#ffffff', c1, '#8cc058'], 130, 0.7); });
      const k = OUT(Math.min(1, q * 9)), a = 1 - seg(q, 0.3, 0.78), x1 = lerp(hx, -6, k); LIT(g, () => { if (a > 0.01) Fx201.cut(g, hx + 26, hy, x1, hy, 2 + 9 * (1 - seg(q, 0, 0.3)), c1, a); if (q < 0.55) { const s = 1 - q / 0.55; FX.line(g, t.x + 9, hy - 22, t.x - 9, hy + 20, 1 + 2 * s, c3, s); } });
      for (let i = 0; i < 6; i++) { const u = seg(p, imp + 0.08 + i * 0.03, imp + 0.24 + i * 0.03), x = 24 + i * 24 + H(i, 11) * 12, y = u < 1 ? lerp(-20, GY - 4, IN(u)) : GY - 4 - Math.abs(Math.sin(seg(p, imp + 0.24 + i * 0.03, imp + 0.36 + i * 0.03) * PI)) * 6; if (u > 0) put(g, turn('scab' + i % 7, scab(i), u < 1 ? i + u * 4 : PI / 2 + (i % 2 ? 0.26 : -0.26)), x, y, 1 - seg(p, 0.9, 1)); if (u >= 1) SND(e, 'f' + (i % 2), 'prop_wood'); }
    }
    return { flash: hitAt(p, imp, 0.07, 0.72) };
  }, 0.46);
  // 敲鞘喚猴：老猿拿樹枝在掛著的鞘上敲三下，旁邊的藤蔓跟著垂下來，幫手順著藤下來
  add('敲鞘喚猴', ['summon', ...APE, 'h_ape']);
  sum('h_ape', (g, e, p, sx, sy, env, c1) => {
    const K = [0.1, 0.22, 0.34], near = K.reduce((m, k) => Math.abs(p - k) < Math.abs(p - m) ? k : m, K[0]), d = p - near, hit = CL(1 - Math.abs(d) / 0.06), sw = K.reduce((s, k) => s + (p > k ? Math.sin((p - k) * 34) * 5 * Math.exp(-(p - k) * 7) : 0), 0), hx = sx + sizeOf(e) / 2 + 2, y = sy - 54;
    K.forEach((k, i) => { if (p >= k) SND(e, 'kn' + i, 'ex_woodblock'); });
    [-15, 9].forEach((dx, i) => vine(g, sx + dx, (sy - 30 - i * 12) * OUT(seg(p, 0.04 + i * 0.08, 0.3 + i * 0.08)), env, Math.sin(p * 9 + i) * 3));
    vine(g, hx, y - 17, env, -sw); put(g, turn('scab4', scab(4), sw * 0.03, 48), hx - sw, y, env);
    put(g, turn('twig', twig(), PI + 0.5 - hit * 0.42, 48), hx + 50, y + 10, env);
    if (d > 0 && d < 0.13) { const u = d / 0.13; for (const s of [PI, PI * 0.75, PI * 1.25]) FX.line(g, hx + Math.cos(s) * (8 + u * 8), y + Math.sin(s) * (8 + u * 8), hx + Math.cos(s) * (12 + u * 12), y + Math.sin(s) * (12 + u * 12), 1, c1, (1 - u) * env); }
    for (let i = 0; i < 10; i++) { const u = fr(p * 1.1 + H(i, 12)); leaf(g, sx - 34 + H(i, 13) * 76, u * (sy + 2), i + p * 18, Math.sin(u * PI) * env); }
  });

  // ---------- 萬言紙鳶 ----------
  const KITE = ['#9c98e0', '#2c2848', '#f0f0ff'];
  const paper = (g, i, x, y, k, a, an) => { const f = [0, 1, 2, 3, 2, 1][((k | 0) % 6 + 6) % 6], s = sheet(f, i); put(g, an == null ? s : turn(`sheet${f}${i % 3}`, s, an, 16), x, y, a); };
  const blot = (g, x, y, r, sd, a) => { FX.disc(g, x, y, r, r * 0.42, '#1c1834', a); for (let i = 0; i < 7; i++) { const w = H(i + sd, 15) * 2 * PI, d = r * (1.1 + H(i + sd, 16) * 0.9); P(g, x + Math.cos(w) * d, y + Math.sin(w) * d * 0.42, i % 3 ? 2 : 3, 1, '#1c1834', a); } };
  // 斷線倒栽：線斷了，頭朝下打著轉栽下來，撞成一地的紙
  add('斷線倒栽', ['h_dive', ...KITE], (g, e, p, c1, c2, c3) => {
    const imp = 0.3, t = who(e), tx = t.x, ty = t.y - 2, b = e.from, A = [b.x - 18, b.y - 30], B = [tx + 66, -34], C = [tx, ty], u = IN(seg(p, 0.01, imp)) * 0.55 + seg(p, 0.01, imp) * 0.45, q = seg(p, imp, 0.96);
    shade(g, '#0a0818', 0.36, p); SND(e, 'fall', 'st_bowstring');
    if (p < imp) {
      const [x, y] = bez(A, B, C, u), [x2, y2] = bez(A, B, C, Math.min(1, u + 0.03)), an = Math.atan2(y2 - y, x2 - x) + PI / 2 + Math.sin(p * 70) * 0.5 * (1 - u);
      Fx201.run(g, 60, (k) => { const [X, Y] = bez(A, B, C, Math.max(0, u - k * 0.45)); return [X + Math.sin(k * 15 - p * 50) * 5 * k, Y + Math.cos(k * 12 - p * 40) * 4 * k]; }, () => 1, c3, 0.9);
      if (u > 0.5) for (let i = 0; i < 5; i++) { const [X, Y] = bez(A, B, C, Math.max(0, u - 0.06 - i * 0.05)); P(g, X - 6 + i * 3, Y - 8, 1, 10, c1, 0.5); }
      put(g, turn('kite', kite(), an), x, y); return {};
    }
    SND(e, 'hit', ['prop_paper', 'ex_grit']); FX.once(e, 'h', () => { SHAKE(0.6); E.burst(tx, ty, 14, ['#f6ecd2', c1, '#2c2848'], 95, 0.5); });
    const a = 1 - seg(q, 0.72, 1); blot(g, tx, GY + 1, 15 * OUT(Math.min(1, q * 4)), 3, 0.85 * a); blot(g, tx - 15, GY - 1, 6 * OUT(Math.min(1, q * 3)), 9, 0.8 * a);
    if (q < 0.35) LIT(g, () => { const s = 1 - q / 0.35; FX.ring(g, tx, ty, 8 + q * 80, 2 * s + 0.5, c3, s); FX.star(g, tx, ty, 18 * s + 3, c3, s, 6); });
    for (let i = 0; i < 15; i++) { const w = -PI * (0.08 + H(i, 17) * 0.84), r = OUT(q) * (22 + H(i, 18) * 42); paper(g, i, tx + Math.cos(w) * r, Math.min(GY - 2, ty + Math.sin(w) * r * 0.9 + q * q * 62 + Math.sin(q * 12 + i) * 2), q * 16 + i, a, (i % 16) * 0.4 + q * 3); }
    return { flash: hitAt(p, imp, 0.05, 0.28) };
  }, 0.3);
  // 萬言掃雲：大風從右邊颳過來，幾十張狀紙一路翻著打過去
  add('萬言掃雲', ['h_sweep', ...KITE], (g, e, p, c1, c2, c3) => {
    const imp = 0.24, { T } = partyTarget(e), out = 1 - seg(p, 0.8, 1);
    shade(g, '#0a0818', 0.34, p); SND(e, 'wind', ['ex_warp', 'prop_paper']); if (p >= imp) { SND(e, 'hit', 'prop_paper'); FX.once(e, 'h', () => SHAKE(0.5)); }
    for (let i = 0; i < 11; i++) {   // 風：長長的一條，前頭捲起來
      const v = seg(p, i * 0.05, 0.36 + i * 0.05), y = 70 + ((i * 37) % 88), x = lerp(350, -90, v), L = 70 + H(i, 19) * 50; if (v <= 0 || v >= 1) continue;
      Fx201.run(g, 60, (k) => [x + k * L, y + Math.sin(k * 5 + i + p * 6) * 3], (k) => 0.6 + 1.8 * Math.sin(k * PI), i % 3 ? c1 : c3, 0.55); Fx201.arc(g, x, y - 5, 5, 5, 0.5 * PI, 1.9 * PI, 1, i % 3 ? c1 : c3, 0.55, null);
    }
    for (let i = 0; i < 34; i++) { const st = H(i, 20) * 0.5, v = seg(p, st, st + 0.3), y = 84 + H(i, 21) * 78; if (v <= 0 || v >= 1) continue; paper(g, i, lerp(334, -16, v), y + Math.sin(v * 9 + i) * 8 - v * 6, v * 15 + i, out, Math.sin(v * 7 + i) * 0.8); }
    T.forEach((m, j) => { for (let k = 0; k < 3; k++) { const s = seg(p, imp + j * 0.04 + k * 0.09, imp + j * 0.04 + k * 0.09 + 0.1); if (s > 0 && s < 1) { const y = m.y - 16 + k * 9; Fx201.cut(g, m.x + 15, y - 4, m.x + 15 - 32 * OUT(s), y + 3, 3 * (1 - s) + 1, c3, 1 - s * 0.7); } } });
    return { flash: hitAt(p, imp, 0.04, 0.2) };
  }, 0.24);
  // 萬言壓身：狀紙一張一張貼到每個人身上，字亮起來，整疊往下壓
  add('萬言壓身', ['h_press', ...KITE], (g, e, p, c1, c2, c3) => {
    const imp = 0.5, b = e.from, { T } = partyTarget(e), dn = IN(seg(p, imp - 0.06, imp)), q = seg(p, imp, 0.98), glow = seg(p, 0.26, 0.46) * (1 - seg(p, imp + 0.06, imp + 0.24));
    shade(g, '#080614', 0.6, p, 0.18, 0.86); SND(e, 'fly', 'prop_paper'); if (p > 0.26) SND(e, 'chant', 'bs_miasma'); if (p >= imp) { SND(e, 'hit', 'x_boomdeep'); FX.once(e, 'h', () => { SHAKE(0.9); T.forEach((m) => E.burst(m.x, GY - 6, 16, ['#f6ecd2', c1, '#ffffff'], 95, 0.6, 120)); }); }
    const heap = (m, w, k, i) => [m.x + ((k % 3) - 1) * 9 + (H(k + i * 9, 23) - 0.5) * 4, m.y - 21 + Math.floor(k / 3) * 11 + (H(k + i * 9, 24) - 0.5) * 3];
    T.forEach((m, j) => {
      for (let k = 0; k < 9; k++) {   // 貼上來的九張
        const st = 0.03 + k * 0.026 + j * 0.018, v = OUT(seg(p, st, st + 0.13)); if (v <= 0) continue; const [hx, hy] = heap(m, 0, k, j), sx = b.x - 20 + H(k + j * 7, 25) * 40, sy = b.y - 30 + H(k + j * 7, 26) * 40, off = seg(p, imp + 0.14 + k * 0.016, 0.99);
        const x = lerp(sx, hx, v) + off * (H(k + j, 27) - 0.5) * 60, y = lerp(sy, hy, v) - Math.sin(v * PI) * 26 + (off > 0 ? 0 : dn * (12 - Math.floor(k / 3) * 5)) + off * off * 20; paper(g, k + j, x, Math.min(GY, y), v < 1 ? v * 13 + k : off > 0 ? off * 11 : 0, 1 - seg(off, 0.6, 1), v < 1 ? v * 5 : off * 4);
      }
      if (glow > 0.01) LIT(g, () => { for (let k = 0; k < 9; k++) { const [hx, hy] = heap(m, 0, k, j), f = glow * (0.5 + 0.5 * Math.sin(p * 60 + k * 2)); for (let i = 0; i < 4; i++) P(g, hx - 4 + i * 2, hy - 5 + (i * 5) % 4, 1, 4 + (i * 3) % 4, c1, f); } FX.ring(g, m.x, m.y - 8, 24 - glow * 6, 1, c1, 0.7 * glow); });
      const big = seg(p, imp - 0.1, imp); if (big > 0 && q < 0.3) { const y = lerp(-46, m.y - 26, IN(big)), a = q > 0 ? 1 - q / 0.3 : 1; for (let k = 0; k < 9; k++) { P(g, m.x - 15 + (k % 2), y + k * 4 - 18, 30, 4, '#3c2c20', a); P(g, m.x - 14 + (k % 2), y + k * 4 - 18, 28, 3, k % 2 ? '#f6ecd2' : '#d8c698', a); } LIT(g, () => { for (let k = 0; k < 4; k++) P(g, m.x - 14 + k * 2, y - 32 - k * 14, 28 - k * 4, 14, c1, (0.34 - k * 0.08) * a); }); }   // 上面還有一大疊壓下來
      if (q > 0) { dust(g, m.x, Math.min(0.999, q * 1.5), 8, '#4c4878', '#8c88c0', 22); if (q < 0.5) FX.ring(g, m.x, GY, 6 + q * 60, 2, c3, 1 - q * 2, 0.26); }
    });
    return { flash: hitAt(p, imp, 0.06, 0.55) };
  }, 0.5);
  // 收線：線軸轉起來，把飛在遠處的幫手收回來
  add('收線', ['summon', ...KITE, 'h_reel']);
  sum('h_reel', (g, e, p, sx, sy, env, c1, c2, c3) => {
    const rx = sx + sizeOf(e) / 2 + 12, top = sy - sizeOf(e) * 0.5; SND(e, 'reel', 'x_spin');
    [[-1, 0], [0.55, 0.06]].forEach(([d, w], i) => {
      const u = OUT(seg(p, 0.02 + w, 0.4 + w)), a = env * (1 - seg(p, 0.4 + w, 0.48 + w)); if (a <= 0) return;
      const [x, y] = bez([sx + d * 150, -24], [sx + d * 96, sy - 118], [sx + d * 12, top - i * 8], u), y1 = y + Math.sin(p * 22 + i) * 2;
      Fx201.run(g, 70, (k) => [lerp(x, rx, k), lerp(y1, sy - 14, k) + Math.sin(k * PI) * 12 * (1 - u * 0.7)], () => 1, c3, 0.85 * a); put(g, turn('swallow', swallow(), d * (1.1 - u)), x, y1, a);
    });
    put(g, spool(p < 0.46 ? p * 40 : 0), rx, sy - 9, env);
    for (let i = 0; i < 8; i++) { const u = fr(p * 1.3 + H(i, 28)); paper(g, i, sx - 30 + H(i, 29) * 66 - u * 14, sy - 66 + u * 64, u * 9 + i, Math.sin(u * PI) * env, u * 3); }
  });


  // ---------- 千面班主 ----------
  const FACE = ['#e0a8ff', '#4c3470', '#fff4c0'];
  const confetti = (g, i, x, y, a) => P(g, x, y, i % 3 ? 2 : 1, 2, ['#f06a50', '#ffe488', '#e0a8ff', '#90e0d0', '#ffffff'][i % 5], a);
  const spotlight = (g, x, w, c, a) => { if (a > 0.01) for (let i = 0; i < 9; i++) P(g, x - w * (0.35 + i * 0.075), i * 19, w * 2 * (0.35 + i * 0.075), 19, c, a); };
  const shard = (g, k, x, y, R, a, L) => { const m = mask(k), w = 14; g.globalAlpha = CL(a); g.drawImage(m, L ? 0 : 13, 0, w, 33, Math.round(x - 7 + (L ? -R : R)), Math.round(y - 16), w, 33); };
  // 變臉：一張臉譜飛過去，翻一次換一張臉，貼到眼前裂成兩半
  add('變臉', ['h_face', ...FACE], (g, e, p, c1, c2, c3) => {
    const imp = 0.34, t = who(e), tx = t.x, ty = t.y - 12, b = e.from, u = IN(seg(p, 0.03, imp)), q = seg(p, imp, 0.94), flips = 4, v = seg(p, 0.03, imp - 0.03) * flips, k = Math.min(flips, Math.round(v)), w = Math.abs(Math.cos(v * PI));
    shade(g, '#100818', 0.42, p); for (let i = 1; i <= flips; i++) if (v >= i - 0.5) SND(e, 'f' + i, i % 2 ? 'show_sleeve' : 'x_dance');
    if (p < imp) { const x = lerp(b.x - 26, tx, u), y = lerp(b.y - 14, ty, u) - Math.sin(u * PI) * 34, i = [0, 3, 1, 4, 2][k]; for (let j = 1; j < 4; j++) put(g, thin('mask' + i, mask(i), 27 * w), x + j * 9, y - j * 2, 0.22 - j * 0.05); put(g, thin('mask' + i, mask(i), 27 * w), x, y); if (w < 0.35) LIT(g, () => FX.star(g, x, y, 14, c3, 0.8)); return {}; }
    SND(e, 'hit', ['in_slam', 'ex_platebreak']); FX.once(e, 'h', () => { SHAKE(0.6); E.burst(tx, ty, 14, ['#ffffff', c1, '#ffe488'], 100, 0.5); });
    const big = seg(q, 0, 0.1), off = OUT(seg(q, 0.12, 0.7)), a = 1 - seg(q, 0.55, 0.85);
    if (q < 0.4) LIT(g, () => { const s = 1 - q / 0.4; for (let i = 0; i < 10; i++) { const w2 = i * PI / 5 + 0.3; FX.line(g, tx + Math.cos(w2) * (18 + q * 30), ty + Math.sin(w2) * (18 + q * 30), tx + Math.cos(w2) * (26 + q * 64), ty + Math.sin(w2) * (26 + q * 64), i % 2 ? 1 : 2, i % 2 ? c1 : c3, s); } });
    if (a > 0) { if (off <= 0) { put(g, mask(2), tx, ty); P(g, tx, ty - 16 + (1 - big) * 20, 1, 32 * big, K0, 1); } else { const dy = -Math.sin(off * PI) * 10 + off * off * 30; shard(g, 2, tx - 1, ty + dy, off * 20 + 7, a, true); shard(g, 2, tx + 1, ty + dy * 1.15, off * 22 + 6, a, false); } }
    for (let i = 0; i < 14; i++) { const w2 = H(i, 31) * 2 * PI, r = OUT(q) * (14 + H(i, 32) * 34); confetti(g, i, tx + Math.cos(w2) * r, Math.min(GY, ty + Math.sin(w2) * r * 0.8 + q * q * 40), 1 - seg(q, 0.7, 1)); }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.34);
  // 滿堂彩：大鑼一敲，花、賞錢、彩帶全往台上丟
  add('滿堂彩', ['h_cheer', ...FACE], (g, e, p, c1, c2, c3) => {
    const imp = 0.26, b = e.from, { T, tx } = partyTarget(e), gx = b.x - 46, gy = b.y - 26, sw = Math.sin(p * 60) * 2 * (1 - seg(p, 0.06, 0.5)), a0 = seg(p, 0, 0.05) * (1 - seg(p, 0.7, 0.85));
    shade(g, '#100818', 0.34, p); if (p > 0.03) SND(e, 'gong', 'in_gong'); if (p > 0.16) SND(e, 'clap', 'in_applause'); if (p >= imp) { SND(e, 'hit', 'prop_coin'); FX.once(e, 'h', () => SHAKE(0.45)); }
    LIT(g, () => spotlight(g, tx, 74, c3, 0.055 * seg(p, 0.05, 0.2) * (1 - seg(p, 0.8, 1))));
    P(g, gx - 1, gy - 38, 2, 24, '#7c1c24', a0); put(g, gong(), gx + sw, gy, a0); for (let i = 0; i < 3; i++) { const w = seg(p, 0.03 + i * 0.08, 0.3 + i * 0.08); if (w > 0 && w < 1) FX.ring(g, gx, gy, 16 + w * 46, 1, c3, (1 - w) * 0.9); }
    for (let i = 0; i < 5; i++) {   // 彩帶
      const st = 0.06 + i * 0.05, u = OUT(seg(p, st, st + 0.3)), a = 1 - seg(p, st + 0.42, st + 0.56), x1 = lerp(330, T[i % T.length].x - 16 + H(i, 33) * 30, u), y1 = 30 + i * 12 + u * u * (70 - i * 12), col = ['#f06a50', '#ffe488', '#e0a8ff', '#90e0d0', '#ff9ccc'][i];
      if (u > 0 && a > 0) { Fx201.run(g, 70, (k) => [x1 + k * 76, y1 + Math.sin(k * 13 + p * 24 + i) * 6 * (0.35 + k) - k * 24 * u], () => 2, i % 2 ? '#7c1c24' : '#4c3470', a * 0.9); Fx201.run(g, 70, (k) => [x1 + k * 76, y1 - 1 + Math.sin(k * 13 + p * 24 + i) * 6 * (0.35 + k) - k * 24 * u], () => 2, col, a); }
    }
    for (let i = 0; i < 26; i++) {   // 花和賞錢，弧線拋過來，落地彈一下
      const m = T[i % T.length], st = 0.08 + (i % 13) * 0.032, u = seg(p, st, st + 0.2), x1 = m.x - 15 + H(i, 34) * 30, [x, y] = bez([318, 60 + H(i, 35) * 50], [200, -10 + H(i, 36) * 40], [x1, m.y + 8 + H(i, 37) * 8], u), bn = seg(p, st + 0.2, st + 0.36), a = 1 - seg(p, st + 0.38, st + 0.5); if (u <= 0 || a <= 0) continue;
      const Y = y - Math.sin(bn * PI) * 9, X = x - bn * 6; if (i % 2) put(g, coin(Math.max(2, Math.abs(Math.cos(p * 30 + i)) * 9)), X, Y, a); else put(g, flower(i >> 1), X, Y, a); if (u >= 1 && bn < 0.4) LIT(g, () => FX.star(g, x1, m.y + 6, 5, c3, 1 - bn * 2.4));
    }
    for (let i = 0; i < 26; i++) { const v = fr(p * 1.1 + H(i, 38)); confetti(g, i, 10 + H(i, 39) * 150 + Math.sin(v * 8 + i) * 5, v * 168, 0.9 * seg(p, 0.1, 0.24) * (1 - seg(p, 0.8, 0.98))); }
    return { flash: hitAt(p, imp, 0.04, 0.18) };
  }, 0.26);
  // 大軸：六張臉一張接一張從台上衝過去，最後一張是金臉
  add('大軸', ['h_finale', ...FACE], (g, e, p, c1, c2, c3) => {
    const b = e.from, { T, tx, ty } = partyTarget(e), N = 6, F = (i) => 0.22 + i * 0.105, RC = ['#f06a50', '#f4f0e4', '#9c8cb4', '#78a4e8', '#84d4a8', '#ffe488']; let flash = 0;
    shade(g, '#0c0614', 0.55, p, 0.1, 0.92); SND(e, 'drum', 'bs_bigdrum'); for (const d of [0, 1]) LIT(g, () => spotlight(g, tx + Math.sin(p * 14 + d * PI) * 42, 30, d ? c1 : c3, 0.06 * seg(p, 0.05, 0.15) * (1 - seg(p, 0.84, 1))));
    for (let i = 0; i < N; i++) {
      const f = F(i), last = i === N - 1, m = T[i % T.length], mx = last ? tx : m.x, my = last ? ty - 8 : m.y - 10, k = [0, 1, 2, 3, 5, 4][i], w0 = seg(p, 0.01 + i * 0.018, 0.1 + i * 0.018), fly = IN(seg(p, f - 0.085, f)), dn = seg(p, f, f + 0.12), ax = b.x - 22 + Math.cos(i * PI / 3 - 1.4) * 42, ay = b.y - 30 + Math.sin(i * PI / 3 - 1.4) * 32 + Math.sin(p * 20 + i) * 2;
      if (w0 <= 0 || dn >= 1) continue; const x = lerp(ax, mx, fly), y = lerp(ay, my, fly) - Math.sin(fly * PI) * (i % 2 ? 30 : -8), a = w0 * (1 - dn);
      if (fly > 0 && dn < 1) { Fx201.run(g, 50, (q) => [lerp(x, ax, q * 0.7 * (1 - dn)), lerp(y, ay, q * 0.7 * (1 - dn)) + Math.sin(q * 11 - p * 50) * 5 * q], (q) => 1 + 5 * (1 - q), RC[i], 0.85 * a); }
      if (dn <= 0) put(g, last && fly > 0 ? thin('mask4', mask(4), 27 * Math.max(0.3, Math.abs(Math.cos(fly * 6)))) : mask(k), x, y, w0);
      if (dn > 0) { if (dn < 0.25) flash = last ? 0.5 : 0.12; FX.once(e, 'm' + i, () => { SND(e, 'h' + i, last ? ['in_gong', 'in_slam'] : i % 2 ? 'x_dance' : 'show_dart'); SHAKE(last ? 0.95 : 0.35); E.burst(mx, my, last ? 30 : 9, ['#ffffff', RC[i], '#ffe488'], last ? 140 : 85, last ? 0.8 : 0.4); }); LIT(g, () => { FX.star(g, mx, my, (last ? 46 : 22) * (1 - dn) + 4, RC[i], 1 - dn, last ? 8 : 4); FX.ring(g, mx, my, (last ? 20 : 8) + dn * (last ? 90 : 26), last ? 3 : 1, '#ffffff', 1 - dn); }); }
    }
    for (let i = 0; i < 24; i++) { const v = seg(p, 0.76 + H(i, 41) * 0.05, 1), x = tx - 90 + H(i, 42) * 180; if (v > 0) confetti(g, i, x + Math.sin(v * 8 + i) * 6, -6 + v * (120 + H(i, 43) * 50), 1 - seg(v, 0.75, 1)); }
    return { flash };
  }, 0.22);
  // 催場：地上立起一道「出將」的布門，鼓聲一催，簾子往兩邊拉開，幫手就站在門裡
  add('催場', ['summon', ...FACE, 'h_call']);
  sum('h_call', (g, e, p, sx, sy, env, c1, c2, c3) => {
    [0.04, 0.12, 0.19, 0.25, 0.3].forEach((k, i) => { if (p >= k) SND(e, 'd' + i, i > 3 ? 'in_gong' : 'drum'); });
    const Hh = sizeOf(e) + 4, hw = Math.round(sizeOf(e) / 2) + 4, up = OUT(seg(p, 0, 0.12)), op = OUT(seg(p, 0.36, 0.58)), y0 = sy + 3 + (Hh + 16) * (1 - up), sh = p < 0.36 ? Math.sin(p * 120) * 0.7 : 0;
    g.save(); g.beginPath(); g.rect(sx - hw - 20, 0, hw * 2 + 40, sy + 6); g.clip();
    try {
      if (op > 0) LIT(g, () => { for (let i = 0; i < 5; i++) P(g, sx - (hw - 6) * op + i * 3, y0 - Hh + 6, ((hw - 6) * 2 - i * 6) * op, Hh - 6, i % 2 ? c1 : c3, 0.08 * env * (1 - seg(p, 0.5, 0.64))); });   // 門全開了光就收掉，才看得清楚幫手
      const w = Math.max(7, Math.round(hw - (hw - 9) * op)); put(g, cloth(w, Hh), sx - hw + w / 2 + sh, y0 - Hh / 2, env); put(g, cloth(w, Hh), sx + hw - w / 2 + sh, y0 - Hh / 2, env);
      for (const d of [-1, 1]) { const x = sx + d * (hw + 2); P(g, x - 2, y0 - Hh - 10, 5, Hh + 13, K0, env); P(g, x - 1, y0 - Hh - 10, 3, Hh + 13, RED[1], env); P(g, x - 1, y0 - Hh - 10, 1, Hh + 13, RED[0], env); P(g, x - 2, y0 - Hh - 11, 5, 3, GOLD[1], env); }
      P(g, sx - hw - 6, y0 - Hh - 5, hw * 2 + 13, 6, K0, env); P(g, sx - hw - 5, y0 - Hh - 4, hw * 2 + 11, 4, RED[1], env); P(g, sx - hw - 5, y0 - Hh - 4, hw * 2 + 11, 1, RED[0], env); for (let x = -hw; x <= hw; x += 8) P(g, sx + x, y0 - Hh - 2, 3, 1, GOLD[1], env); put(g, plaque(), sx, y0 - Hh - 11, env);
    } finally { g.restore(); }
    for (let i = 0; i < 14; i++) { const v = seg(p, 0.38 + i * 0.01, 0.86), w = -PI * (0.1 + H(i, 44) * 0.8); if (v > 0) confetti(g, i, sx + Math.cos(w) * v * 52, sy - 34 + Math.sin(w) * v * 36 + v * v * 50, (1 - v) * env); }
  });

  // ---------- 望海老蜃 ----------
  const CLAM = ['#e8c8f0', '#665a80', '#fff4d0'];
  const bubble = (g, x, y, r, a) => { FX.ring(g, x, y, r, 1, '#e8c8f0', a); P(g, x - r * 0.45, y - r * 0.5, 2, 1, '#ffffff', a); };
  const mist = (g, x, y, r, a, k = 0) => { FX.disc(g, x, y, r, r * 0.55, k % 2 ? '#c8b0d8' : '#a890c0', a * 0.45); FX.disc(g, x - r * 0.2, y - r * 0.16, r * 0.62, r * 0.32, '#f0e4f8', a * 0.5); };
  // 合殼：兩片大蚌殼從上下夾過來，夾住了噴出一圈水和珠光
  add('合殼', ['h_shell', ...CLAM], (g, e, p, c1, c2, c3) => {
    const imp = 0.28, t = who(e), tx = t.x, ty = t.y + 1, u = seg(p, 0.02, 0.15), s = IN(seg(p, 0.17, imp)), q = seg(p, imp, 0.94), gap = lerp(46, 13, s), a = seg(p, 0.02, 0.1) * (1 - seg(p, 0.66, 0.84)), sh = q > 0 && q < 0.3 ? Math.round(Math.sin(p * 200)) : 0, op = OUT(seg(p, 0.56, 0.84)) * 18;
    shade(g, '#100c1c', 0.4, p); SND(e, 'open', 'x_bubble');
    LIT(g, () => { FX.glow(g, tx, ty, 26, c3, 0.5 * u * (1 - s)); if (p < imp) FX.star(g, tx, ty, 6 + u * 8, c3, 0.8 * u * (1 - s)); });
    put(g, valve(true), tx + sh, ty - gap - op, a); put(g, valve(false), tx + sh, ty + gap + op, a);
    if (q > 0) { SND(e, 'hit', ['ex_shell', 'x_splash']); FX.once(e, 'h', () => { SHAKE(0.6); E.burst(tx, ty, 16, ['#ffffff', c1, c3], 110, 0.5); }); if (q < 0.4) LIT(g, () => { const k = 1 - q / 0.4; P(g, tx - 32 - q * 60, ty, 64 + q * 120, 1, c3, k); P(g, tx - 30, ty - 1, 60, 3, '#ffffff', k * k); FX.ring(g, tx, ty, 28 + q * 60, 2, c1, k, 0.35); }); }
    for (let i = 0; i < 14; i++) { const v = seg(p, imp + H(i, 45) * 0.1, imp + 0.34 + H(i, 46) * 0.3), d = i % 2 ? 1 : -1; if (v > 0 && v < 1) bubble(g, tx + d * (28 + v * 16 * H(i, 47)) + Math.sin(v * 9 + i) * 3, ty + 4 - v * (30 + H(i, 48) * 30), 1 + H(i, 49) * 2.4, 1 - v); }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.28);
  // 吐樓：嘴裡吐出來的霧在每個人頭上堆成一座塔，塔掉下來又碎成霧
  add('吐樓', ['h_tower', ...CLAM], (g, e, p, c1, c2, c3) => {
    const imp = 0.36, b = e.from, { T } = partyTarget(e), mx = b.x - 46, my = b.y + 18, q = seg(p, imp, 0.96);
    shade(g, '#100c1c', 0.38, p); SND(e, 'mist', 'ex_lure'); if (p >= imp) { SND(e, 'hit', ['st_collapse', 'x_steamblast']); FX.once(e, 'h', () => { SHAKE(0.7); T.forEach((m) => E.burst(m.x, GY - 10, 12, ['#ffffff', c1, c3], 90, 0.5)); }); }
    T.forEach((m, j) => {
      for (let i = 0; i < 9; i++) { const st = i * 0.02 + j * 0.01, v = seg(p, st, st + 0.16), a = (1 - seg(p, 0.2, 0.34)) * seg(p, st, st + 0.04); if (v <= 0 || a <= 0) continue; const [x, y] = bez([mx, my], [(mx + m.x) / 2, 20], [m.x, 62], OUT(v)); mist(g, x + (H(i, 50) - 0.5) * 16 * v, y + (H(i, 55) - 0.5) * 20 * v, 5 + v * 12, a, i); }
      const gw = seg(p, 0.1, 0.24), dn = IN(seg(p, 0.27, imp)), by = lerp(72, GY + 2, dn), h = Math.round(52 * gw), fa = 1 - seg(q, 0.06, 0.34);
      if (h > 0 && fa > 0) { const k = pagoda(); g.globalAlpha = fa; for (let y = 52 - h; y < 52; y++) { const s = (H(y, j) > seg(p, 0.1, 0.22) ? Math.round((H(y, j + 3) - 0.5) * 8) : 0) + (q > 0 ? Math.round(Math.sin(y * 0.9 + q * 30) * q * 26) : 0); g.drawImage(k, 0, y, 35, 1, Math.round(m.x - 17 + s), Math.round(by - 52 + y), 35, 1); } }
      if (q > 0) { for (let i = 0; i < 7; i++) { const v = OUT(q), d = (i - 3) * 9 * (0.5 + v); mist(g, m.x + d, GY - 4 - H(i, 56) * 24 * v, 8 + v * 9, (1 - q) * 1.1, i); } if (q < 0.35) { const k = 1 - q / 0.35; FX.ring(g, m.x, GY, 8 + q * 70, 2, c3, k, 0.26); } }
    });
    return { flash: hitAt(p, imp, 0.05, 0.25) };
  }, 0.36);
  // 海市重樓：一座城一層一層長出來，窗子亮了，整座城往這邊倒，倒到身上才散成霧
  add('海市重樓', ['h_mirage', ...CLAM], (g, e, p, c1, c2, c3) => {
    const imp = 0.56, { T, tx } = partyTarget(e), cx = 178, q = seg(p, imp, 0.98), lean = IN(seg(p, 0.44, imp)), lit = p > 0.38;
    shade(g, '#0c0818', 0.58, p, 0.16, 0.9); SND(e, 'rise', 'x_cloud'); if (p > 0.38) SND(e, 'lit', 'x_lotus'); if (p >= imp) { SND(e, 'hit', ['st_collapse', 'x_tide']); FX.once(e, 'h', () => { SHAKE(1); T.forEach((m) => E.burst(m.x, GY - 8, 18, ['#ffffff', c1, c3], 120, 0.7)); }); }
    LIT(g, () => { FX.glow(g, cx, 104, 74, c1, 0.22 * seg(p, 0.1, 0.4) * (1 - q)); if (lit) FX.glow(g, cx, 130, 60, '#ffe0a0', 0.3 * seg(p, 0.38, 0.46) * (1 - q)); });
    const Y = [], U = []; let y = GY + 2; for (let i = 0; i < 4; i++) { U[i] = OUT(seg(p, 0.06 + i * 0.075, 0.17 + i * 0.075)); y -= (CITY[i][1] - (i ? 1 : 0)); Y[i] = y; }
    if (q < 0.5) for (let i = 3; i >= 0; i--) {   // 上面的樓先畫，下面的壓在前面
      if (U[i] <= 0) continue; const k = city(i, lit && fr(p * 9 + i * 0.3) > 0.08), [w, h] = CITY[i], vis = Math.round(h * U[i]), fade = 1 - seg(q, 0.04 + (3 - i) * 0.05, 0.3 + (3 - i) * 0.05); if (fade <= 0) continue; g.globalAlpha = fade;
      for (let r = 0; r < vis; r++) { const ab = GY + 2 - (Y[i] + h - vis + r), s = Math.round(-lean * ab * 1.05 - q * 130 + Math.sin(r * 0.5 + p * 40 + i) * (U[i] < 1 ? (1 - U[i]) * 6 : q * 14)), dn = Math.round(lean * ab * 0.36 + q * 18); g.drawImage(k, 0, r, w, 1, Math.round(cx - w / 2 + s), Math.min(GY + 2, Y[i] + h - vis + r + dn), w, 1); }
    }
    for (let i = 0; i < 16; i++) { const a = seg(p, 0.03, 0.14) * (1 - seg(p, 0.5, 0.62)), d = (i - 7.5) * 8 + Math.sin(p * 7 + i) * 4; mist(g, cx + d, GY - 1 - (i % 3) * 3, 10 + (i % 4) * 2, a, i); }
    if (q > 0) for (let i = 0; i < 20; i++) { const v = OUT(q), x = lerp(cx - 30, tx - 76 + i * 8, v), yy = GY - 6 - H(i, 57) * 58 * (1 - q * 0.4) + q * 14; mist(g, x + Math.sin(q * 8 + i) * 4, yy, 13 + H(i, 58) * 9, (1 - q) * 1.25, i); }
    if (q > 0 && q < 0.4) { const k = 1 - q / 0.4; P(g, tx - 90 - q * 60, GY - 1, 180 + q * 120, 2, c3, k); for (let i = 0; i < 12; i++) bubble(g, tx - 70 + i * 13, GY - 6 - q * (40 + H(i, 59) * 60), 1.5 + H(i, 60) * 2, k); }
    return { flash: hitAt(p, imp, 0.06, 0.5) };
  }, 0.56);
  // 影子市集：霧裡亮起一串燈籠，燈底下有人影走來走去，其中一個走出來就是幫手
  add('影子市集', ['summon', ...CLAM, 'h_bazaar']);
  sum('h_bazaar', (g, e, p, sx, sy, env, c1, c2, c3) => {
    SND(e, 'mk', 'x_cloud'); const N = 5, X = (i) => sx + (i - 2) * 20, top = sy - sizeOf(e) - 14, Y = (i) => top + Math.round(Math.sin(i / 4 * PI) * 9);
    for (let i = 0; i < 11; i++) mist(g, sx - 46 + i * 9, sy - 3 - (i % 3) * 8, 12 + (i % 3) * 3, 0.85 * env * (1 - 0.45 * seg(p, 0.36, 0.6)), i);
    for (let i = 0; i < 4; i++) { const v = seg(p, 0.05 + i * 0.03, 0.46 + i * 0.05); if (v > 0 && v < 1) put(g, flip('stroll' + i, stroll(i)), sx + [-36, -6, 22, 46][i] - v * 14, sy - 13 - (Math.floor(v * 10 + i * 0.5) % 2), Math.min(1, v * 6, (1 - v) * 5) * 0.9 * env); }   // 一個挨一個往左走，不要疊在一起
    Fx201.run(g, 100, (k) => [lerp(sx - 54, sx + 54, k), top - 4 + Math.sin(k * PI) * 10], () => 1, c2, env);
    for (let i = 0; i < N; i++) { const on = p > 0.1 + i * 0.05; if (on) SND(e, 'l' + i, i % 2 ? 'show_bowl' : 'prop_cup'); if (on) LIT(g, () => FX.glow(g, X(i), Y(i) + 9, 15 + Math.sin(p * 30 + i) * 1.5, '#ffb860', 0.3 * env)); put(g, lantern(on), X(i), Y(i) + 9, env); }   // 先畫光再畫燈籠，燈籠的樣子才看得見
  });


  // ---------- 稱骨掌櫃 ----------
  const BONE = ['#70ffd0', '#1c363e', '#f0d880'];
  const wisp = (g, x, y, a, k = 0) => { FX.disc(g, x, y, 2.4, 2.4, '#2c9c7c', a * 0.5); P(g, x - 1, y - 1, 2, 3, '#70ffd0', a); P(g, x, y - 3 - (k % 2), 1, 2, '#b8ffe8', a); P(g, x - 1, y, 1, 1, '#ffffff', a); };
  // 秤桿點命：長長的秤桿伸過來，在胸口點一下，蓋下一個「命」
  add('秤桿點命', ['h_poke', ...BONE], (g, e, p, c1, c2, c3) => {
    const imp = 0.3, b = e.from, t = who(e), tx = t.x + 5, ty = t.y - 1, in0 = OUT(seg(p, 0.02, 0.14)), push = IN(seg(p, 0.19, imp)), back = IN(seg(p, 0.62, 0.8)), q = seg(p, imp, 0.96);
    const hx = b.x - 27, hy = b.y + 6, len = Math.round(Math.hypot(hx - tx, hy - ty)) + 8, an = Math.atan2(hy - ty, hx - tx), ca = Math.cos(an), sa = Math.sin(an), s = lerp(len, 34, in0) - 32 * push + back * len * 0.9, X = (k) => tx + (s + k) * ca, Y = (k) => ty + (s + k) * sa + Math.sin(p * 40) * (p < 0.19 ? 1 : 0);   // v246：從手上（hx, hy）沿著同一條斜線推出去，X、Y 是離秤桿尖端 k 格的地方
    shade(g, '#06100e', 0.42, p); SND(e, 'up', 'x_lockon'); put(g, turn('beam' + len, beam(len), an, 180), X(len / 2), Y(len / 2), seg(p, 0.02, 0.06) * (1 - seg(p, 0.74, 0.8)));
    const wx = X(len * 0.7), wy = Y(len * 0.7), sw = Math.sin(p * 26) * 3 * (1 - seg(p, 0.5, 0.7)) + push * 4; if (p > 0.06 && p < 0.78) { Fx201.run(g, 14, (k) => [wx - sw * k, wy + 4 + k * 12], () => 1, c3, 1); put(g, weight(), wx - sw, wy + 22, 1); }
    if (q > 0) {
      SND(e, 'hit', ['show_gavel', 'x_metal']); FX.once(e, 'h', () => { SHAKE(0.5); E.burst(tx, ty, 12, ['#ffffff', c1, c3], 90, 0.45); });
      const s = OUT(seg(q, 0, 0.12)), a = 1 - seg(q, 0.62, 0.92); if (a > 0) put(g, seal(), tx - 4, ty - 2, a * s); LIT(g, () => { if (q < 0.3) { const k = 1 - q / 0.3; FX.ring(g, tx - 4, ty - 2, 13 + q * 70, 2, c1, k); FX.star(g, tx, ty, 12 * k + 3, c3, k, 6); } });
      for (let i = 0; i < 9; i++) { const v = fr(q * 1.3 + H(i, 61)); wisp(g, tx - 4 + Math.sin(v * 7 + i) * 12, ty + 12 - v * 46, Math.sin(v * PI) * (1 - seg(q, 0.75, 1)), i); }
    }
    return { flash: hitAt(p, imp, 0.05, 0.25) };
  }, 0.3);
  // 鬼錢如雨：帶著綠尾巴的冥錢斜斜打下來，落地彈一下；紙錢慢慢飄
  add('鬼錢如雨', ['h_coins', ...BONE], (g, e, p, c1, c2, c3) => {
    const imp = 0.24, { T } = partyTarget(e), xs = T.map((m) => m.x), x0 = Math.min(...xs) - 24, x1 = Math.max(...xs) + 26;
    shade(g, '#06100e', 0.4, p); SND(e, 'up', 'x_ghost93'); if (p >= imp - 0.04) { SND(e, 'hit', 'prop_coin'); if (p > imp + 0.16) SND(e, 'hit2', 'prop_coin'); FX.once(e, 'h', () => SHAKE(0.45)); }
    for (let i = 0; i < 34; i++) {
      const st = (i % 17) * 0.03 + H(i, 62) * 0.04, v = seg(p, st, st + 0.19), X = lerp(x0, x1, H(i, 63)), y1 = GY - 3 - H(i, 64) * 10, bn = seg(p, st + 0.19, st + 0.36); if (v <= 0 || bn >= 1) continue;
      const x = X + (1 - v) * 54 - bn * 9, y = lerp(-12, y1, v * v * 0.5 + v * 0.5) - Math.sin(bn * PI) * 13; if (v < 1) LIT(g, () => { P(g, x + 2, y - 12, 2, 10, c1, 0.5); P(g, x + 5, y - 22, 1, 11, c1, 0.3); }); put(g, coin(Math.max(2, Math.abs(Math.cos(p * 34 + i * 2)) * 9)), x, y, 1 - seg(bn, 0.7, 1)); if (bn > 0 && bn < 0.35) LIT(g, () => FX.star(g, X, y1, 5, c3, 1 - bn * 2.8));
    }
    for (let i = 0; i < 9; i++) { const v = seg(p, 0.08 + H(i, 65) * 0.3, 0.62 + H(i, 66) * 0.38); if (v > 0 && v < 1) put(g, ghostpaper(Math.max(2, Math.abs(Math.cos(v * 11 + i)) * 9)), lerp(x0, x1, H(i, 67)) + Math.sin(v * 9 + i) * 9, 10 + v * 148, Math.sin(v * PI)); }
    return { flash: hitAt(p, imp, 0.04, 0.18) };
  }, 0.24);
  // 骨重三錢：半空掛出一桿大秤，每個人的影子被吸進秤盤，秤一沉，命就流到他那邊
  add('骨重三錢', ['h_scale', ...BONE], (g, e, p, c1, c2, c3) => {
    const imp = 0.42, b = e.from, { T, tx } = partyTarget(e), up = OUT(seg(p, 0.02, 0.16)), out = 1 - seg(p, 0.84, 0.97), px = 150, py = lerp(-50, 40, up), load = seg(p, 0.3, imp), q = seg(p, imp, 0.96), til = -0.14 + load * load * 0.3 + (q > 0 ? Math.sin(q * 20) * 0.05 * (1 - q) : 0), an = -til;
    shade(g, '#040c0a', 0.6, p, 0.16, 0.88); SND(e, 'hang', 'bs_miasma'); if (p > 0.18) SND(e, 'pull', 'x_ghost93');
    const at = (d, h = 0) => [px + Math.cos(an) * d - Math.sin(an) * h, py + Math.sin(an) * d + Math.cos(an) * h], lx = at(-46), rx = at(52), panY = lx[1] + 58;
    P(g, px, 0, 1, py - 6, c3, 0.9 * out); put(g, turn('beam132', beam(132), an, 90), px + 8 * Math.cos(an), py + 8 * Math.sin(an), up * out); P(g, px - 2, py - 8, 5, 6, K0, out); P(g, px - 1, py - 7, 3, 4, GOLD[1], out);
    for (const d of [-21, 21]) Fx201.run(g, 44, (k) => [lerp(lx[0], lx[0] + d, k), lerp(lx[1] + 2, panY - 5, k)], () => 1, c3, out); put(g, pan(), lx[0], panY, up * out); Fx201.run(g, 20, (k) => [rx[0], rx[1] + 3 + k * 16], () => 1, c3, out); put(g, weight(), rx[0], rx[1] + 26, up * out);
    T.forEach((m, j) => { const v = seg(p, 0.17 + j * 0.035, 0.36 + j * 0.02), f = folk(j), ex = lx[0] + (j - (T.length - 1) / 2) * 11, a = v > 0 ? (1 - q * 1.4) * 0.95 : 0; if (a > 0) { const x = lerp(m.x, ex, IN(v)), y = lerp(m.y, panY - 11, IN(v)) - Math.sin(v * PI) * 18; for (let k = 1; k < 4 && v < 1; k++) put(g, f, lerp(m.x, ex, IN(Math.max(0, v - k * 0.07))), lerp(m.y, panY - 11, IN(Math.max(0, v - k * 0.07))) - Math.sin(Math.max(0, v - k * 0.07) * PI) * 18, 0.28 - k * 0.06); put(g, f, x, y, a); } });
    if (q > 0) {
      SND(e, 'hit', ['x_bigbell', 'x_boomdeep']); FX.once(e, 'h', () => { SHAKE(0.85); T.forEach((m) => E.burst(m.x, m.y, 14, ['#ffffff', c1, '#b8ffe8'], 100, 0.55)); });
      T.forEach((m, j) => { for (let i = 0; i < 9; i++) { const v = seg(q, i * 0.05, 0.42 + i * 0.05); if (v <= 0 || v >= 1) continue; const [x, y] = bez([m.x, m.y - 6], [lx[0] + 10, panY - 26 - j * 10], [b.x - 10, b.y], v); wisp(g, x, y + Math.sin(v * 12 + i) * 3, Math.min(1, (1 - v) * 3), i); } if (q < 0.3) LIT(g, () => FX.ring(g, m.x, m.y, 20 - q * 40, 2, c1, 1 - q / 0.3)); });
      LIT(g, () => FX.glow(g, b.x, b.y, 30 + Math.sin(q * 26) * 3, c1, 0.45 * seg(q, 0.35, 0.55) * (1 - seg(q, 0.85, 1))));
    }
    return { flash: hitAt(p, imp, 0.06, 0.45) };
  }, 0.42);
  // 催債：算盤打得劈啪響，一張張當票往外飛，欠債的就被叫出來了
  add('催債', ['summon', ...BONE, 'h_debt']);
  sum('h_debt', (g, e, p, sx, sy, env, c1, c2, c3) => {
    const N = seg(p, 0.06, 0.5) * 9, n = Math.floor(N), sh = p < 0.5 && fr(N) < 0.4 ? -1 : 0, y = sy - sizeOf(e) - 18; for (let i = 0; i <= n; i++) SND(e, 'a' + i, 'swing_abacus');
    LIT(g, () => FX.glow(g, sx, y, 36, c1, 0.4 * env));
    for (let i = 0; i < 11; i++) { const v = seg(p, 0.1 + i * 0.035, 0.6 + i * 0.035), w = PI * (0.06 + 0.5 * H(i, 68)), d = i % 2 ? 1 : -1; if (v > 0 && v < 1) paper(g, i, sx + d * (16 + Math.cos(w) * OUT(v) * 52) + Math.sin(v * 10 + i) * 4, y - Math.sin(w) * OUT(v) * 24 + v * v * 92, v * 12 + i, (1 - seg(v, 0.78, 1)) * env, d * v * 2); }
    put(g, abacus(n), sx, y + sh, env);
    for (let i = 0; i < 9; i++) { const v = fr(p * 1.5 + H(i, 69)); wisp(g, sx - 36 + H(i, 70) * 72, sy - v * 48, Math.sin(v * PI) * env, i); }
  });

  // ---------- 吞月金蟾 ----------
  const TOAD = ['#fff0a0', '#a06c1c', '#ffffff'];
  const drops = (g, x, y, n, a, k = 0) => { for (let i = 0; i < n; i++) { const w = H(i + k, 71) * 2 * PI; P(g, x + Math.cos(w) * 6, y + Math.sin(w) * 5, 1, 2, '#b8d8ff', a); } };
  // 月亮：先畫一塊冷白色的圓盤，坑洞和邊影用現成的 Ult201.moon
  const moonAt = (g, x, y, R, a) => { LIT(g, () => { FX.glow(g, x, y, R * 1.9, '#9cb8ff', 0.5 * a); FX.glow(g, x, y, R * 1.35, '#e8f0ff', 0.5 * a); }); FX.disc(g, x, y, R + 1, R + 1, '#5c6ca8', a); FX.disc(g, x, y, R, R, '#eef4ff', a); Ult201.moon(g, x, y, R, a); };
  // 長舌捲月：舌頭甩出去捲住人，收回來的時候連那一塊月光也捲走
  add('長舌捲月', ['h_tongue', ...TOAD], (g, e, p, c1, c2, c3) => {
    const imp = 0.26, b = e.from, t = who(e), mx = b.x - 45, my = b.y, tx = t.x + 2, ty = t.y - 2, out = IN(seg(p, 0.08, imp)), back = IN(seg(p, 0.58, 0.78)), L = out * (1 - back), q = seg(p, imp, 0.9), jig = q > 0 && p < 0.58 ? Math.sin(p * 110) * 2 : 0;
    shade(g, '#0c0a04', 0.36, p); SND(e, 'out', 'ex_slurp'); LIT(g, () => { FX.disc(g, tx, GY, 22, 6, '#c8d8ff', 0.35 * seg(p, 0, 0.1) * (1 - seg(p, 0.5, 0.64))); });
    if (L > 0.01 && p < 0.79) {
      const at = (k) => { const u = k * L, [x, y] = bez([mx, my], [(mx + tx) / 2 - 6, my - 30 + Math.sin(p * 30) * 4], [tx + 8, ty - 2], u); return [x, y + Math.sin(u * PI * 2.4 - p * 24) * (1 - out) * 9 + jig * u]; }, w = (k) => 8 - 3.4 * k;
      Fx201.run(g, 130, at, (k) => w(k) + 2.6, '#4c1018', 1); Fx201.run(g, 130, at, w, '#d85868', 1); Fx201.run(g, 130, (k) => { const [x, y] = at(k); return [x, y + w(k) * 0.26]; }, (k) => w(k) * 0.42, '#a83c50', 1); Fx201.run(g, 130, (k) => { const [x, y] = at(k); return [x, y - w(k) * 0.28]; }, (k) => Math.max(1, w(k) * 0.24), '#f8a8b0', 1);
      if (out >= 1 && back < 0.12) for (let i = 0; i < 3; i++) { Fx201.arc(g, tx, ty - 7 + i * 8 + jig, 13, 4, 0, 2 * PI, 6, '#4c1018', 1, null); } if (out >= 1 && back < 0.12) for (let i = 0; i < 3; i++) Fx201.arc(g, tx, ty - 7 + i * 8 + jig, 13, 4, 0.1, PI - 0.1, 4, '#d85868', 1, '#f8a8b0');
      const [ex, ey] = at(1); if (out < 1 || back >= 0.12) { FX.disc(g, ex, ey, 6, 5, '#4c1018', 1); FX.disc(g, ex, ey, 5, 4, '#e87080', 1); P(g, ex - 2, ey - 3, 3, 1, '#f8c0c4', 1); if (back > 0.05) { LIT(g, () => FX.glow(g, ex, ey, 18, '#c8d8ff', 0.7)); for (let y = -7; y <= 7; y++) { const k = Math.round(Math.sqrt(49 - y * y)), k2 = Math.round(Math.sqrt(Math.max(0, 40 - (y - 1) * (y - 1)))); P(g, ex - 4 - k, ey + y, Math.max(1, k - k2 + 5), 1, y < 0 ? '#ffffff' : '#d8e4ff', 1); } } }
    }
    if (q > 0) { SND(e, 'hit', ['x_grab', 'bs_gulp']); FX.once(e, 'h', () => { SHAKE(0.45); E.burst(tx, ty, 12, ['#ffffff', '#c8d8ff', '#f8a8b0'], 85, 0.45); }); if (q < 0.25) LIT(g, () => FX.star(g, tx, ty, 20 * (1 - q * 4) + 3, c1, 1 - q * 4, 6)); drops(g, tx, ty, 6, (1 - q) * 0.9); if (p > 0.62) SND(e, 'back', 'ex_slurp'); }
    return { flash: hitAt(p, imp, 0.04, 0.22) };
  }, 0.26);
  // 撐天蛙鳴：喉嚨鼓成一個大氣囊，一聲吼出來，聲浪貼著地面推過去
  add('撐天蛙鳴', ['h_croak', ...TOAD], (g, e, p, c1, c2, c3) => {
    const imp = 0.28, b = e.from, { T } = partyTarget(e), x0 = b.x - 44, y0 = b.y + 17, K = [0.2, 0.34, 0.48], near = K.reduce((m, k) => m + CL(1 - Math.abs(p - k + 0.02) / 0.07), 0), R = (6 + 13 * OUT(seg(p, 0.01, 0.17)) + near * 5) * (1 - seg(p, 0.66, 0.78));
    shade(g, '#0c0a04', 0.32, p); K.forEach((k, i) => { if (p >= k) { SND(e, 'c' + i, i ? 'bs_croak' : ['bs_croak', 'x_boomdeep']); FX.once(e, 'k' + i, () => SHAKE(i ? 0.35 : 0.7)); } });
    if (R > 2) { FX.disc(g, x0, y0, R + 1, R * 0.86 + 1, '#5c3c10', 1); FX.disc(g, x0, y0, R, R * 0.86, '#e8c860', 1); FX.disc(g, x0 + R * 0.16, y0 + R * 0.18, R * 0.78, R * 0.62, '#c89a38', 1); FX.disc(g, x0 - R * 0.12, y0 - R * 0.1, R * 0.74, R * 0.58, '#f8e088', 1); FX.disc(g, x0 - R * 0.36, y0 - R * 0.36, R * 0.24, R * 0.18, '#ffffff', 0.9); for (const d of [-0.5, 0, 0.5]) Fx201.arc(g, x0, y0, R * 0.9, R * 0.78, PI * 0.5 + d, PI * 0.5 + d + 0.22, 1, '#a8782c', 0.8, null); }
    for (let i = 0; i < 9; i++) { const st = K[Math.floor(i / 3)] + (i % 3) * 0.028, v = seg(p, st, st + 0.34); if (v <= 0 || v >= 1) continue; const r = 18 + OUT(v) * 205, h = Math.max(1, (i % 3 === 0 ? 6 : 3) * (1 - v)); Fx201.arc(g, x0, y0, r, r * 0.62, PI * 0.8, PI * 1.2, h, i % 3 === 0 ? c1 : '#d8a840', (1 - v) * 0.95, i % 3 === 0 ? c3 : null, true); }
    for (let i = 0; i < 26; i++) { const x = 8 + i * 8, d = (x0 - x) / 205, k = K.find((s) => p > s + d * 0.3 && p < s + d * 0.3 + 0.16); if (k != null && d > 0) { const v = (p - k - d * 0.3) / 0.16; P(g, x, GY - 2 - Math.sin(v * PI) * (4 + H(i, 72) * 7), 2, 3, i % 3 ? '#c89a50' : '#8c6830', 1 - v * 0.5); } }
    T.forEach((m) => K.forEach((k) => { const v = seg(p, k + 0.08, k + 0.2); if (v > 0 && v < 1) for (const d of [-1, 1]) Fx201.arc(g, m.x, m.y - 6, 12 + v * 8, 14 + v * 8, d > 0 ? -0.5 : PI - 0.5, d > 0 ? 0.5 : PI + 0.5, 1.6, c1, 1 - v, null); }));
    return { flash: hitAt(p, imp, 0.04, 0.2) };
  }, 0.28);
  // 吐月：肚子裡那顆月亮吐出來，慢慢升到頭上，落下去炸成一片冷光
  add('吐月', ['h_moon', ...TOAD], (g, e, p, c1, c2, c3) => {
    const imp = 0.42, b = e.from, { T, tx, ty } = partyTarget(e), mx = b.x - 64, my = b.y + 4, gr = OUT(seg(p, 0.03, 0.18)), u = seg(p, 0.16, imp), q = seg(p, imp, 0.98), U = u * u * (1.6 - 0.6 * u), [x, y] = bez([mx, my], [lerp(mx, tx, 0.45), -58], [tx, ty + 2], U), R = lerp(3, 22, gr);
    shade(g, '#02040e', 0.66, p, 0.18, 0.92); SND(e, 'up', 'bs_gulp'); if (p > 0.16) SND(e, 'fly', 'x_shimmer');
    if (p < imp) { LIT(g, () => { for (let i = 0; i < 9; i++) P(g, tx - 60 + i * 15, 0, 3 + (i % 3) * 2, 168, '#9cb8ff', 0.1 * seg(p, 0.22, 0.4)); for (let i = 1; i < 7; i++) { const [X, Y] = bez([mx, my], [lerp(mx, tx, 0.45), -58], [tx, ty + 2], Math.max(0, U - i * 0.05)); FX.disc(g, X, Y, R * (1 - i * 0.1), R * (1 - i * 0.1), '#7c98e8', 0.13 * u); } }); if (gr < 1 || u < 0.1) for (let i = 0; i < 7; i++) { const w = PI + (i - 3) * 0.26, r = 24 + fr(p * 7 + i * 0.3) * 16; P(g, mx + Math.cos(w) * r, my + Math.sin(w) * r, 2, 1, c1, 0.8); } moonAt(g, x, y, R, 1); return {}; }
    SND(e, 'hit', ['ex_ice', 'x_boomdeep']); FX.once(e, 'h', () => { SHAKE(1); T.forEach((m) => E.burst(m.x, m.y, 20, ['#ffffff', '#c8d8ff', '#7c98e8'], 130, 0.75)); });
    const k = OUT(q), a = 1 - seg(q, 0.2, 0.72); LIT(g, () => { FX.disc(g, tx, ty + 2, 30 + k * 70, 24 + k * 46, '#4c6cd8', 0.42 * a); FX.disc(g, tx, ty + 2, 20 + k * 46, 16 + k * 32, '#a8c4ff', 0.5 * a); FX.disc(g, tx, ty + 2, 14 + k * 18, 12 + k * 14, '#ffffff', 0.8 * (1 - seg(q, 0.05, 0.32))); FX.ring(g, tx, GY - 4, 20 + k * 150, 4 * (1 - q) + 1, '#e8f0ff', 1 - q, 0.28); FX.ring(g, tx, GY - 4, 10 + k * 100, 2, '#9cb8ff', (1 - q) * 0.8, 0.28); });
    for (let i = 0; i < 12; i++) { const w = H(i, 73) * 2 * PI, r = k * (26 + H(i, 74) * 62), X = tx + Math.cos(w) * r, Y = Math.min(GY, ty + Math.sin(w) * r * 0.62 + q * q * 36), s = 2 + Math.floor(H(i, 75) * 3); P(g, X - s, Y - s, s * 2, s * 2, '#5c6ca8', 1 - seg(q, 0.55, 0.9)); P(g, X - s, Y - s, s * 2 - 1, s * 2 - 1, i % 2 ? '#eef4ff' : '#c4d4f8', 1 - seg(q, 0.55, 0.9)); }
    for (let i = 0; i < 22; i++) { const v = fr(q * 0.9 + H(i, 76)), X = tx - 84 + H(i, 77) * 168; P(g, X + Math.sin(v * 6 + i) * 4, 60 + v * 104, 1, 1, '#ffffff', seg(q, 0.2, 0.4) * (1 - seg(q, 0.8, 1))); if (i % 4 === 0) { P(g, X - 1 + Math.sin(v * 6 + i) * 4, 60 + v * 104, 3, 1, '#b8ccff', seg(q, 0.2, 0.4) * (1 - seg(q, 0.8, 1))); } }
    return { flash: hitAt(p, imp, 0.07, 0.7) };
  }, 0.42);
  // 招月影：地上映出一輪月亮，兔子的影子從裡面跳出來
  add('招月影', ['summon', ...TOAD, 'h_moonlit']);
  sum('h_moonlit', (g, e, p, sx, sy, env, c1) => {
    SND(e, 'mn', 'x_lotus'); const k = OUT(seg(p, 0.02, 0.26)), rip = (i) => fr(p * 2.2 + i / 3), out = 1 - 0.85 * seg(p, 0.4, 0.56);   // 幫手現身以後光收掉，才看得清楚
    LIT(g, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) P(g, sx - (30 - i * 5) * k, sy - 128 + j * 16, (60 - i * 10) * k, 16, '#9cb8ff', 0.012 * (j + 1) * env * out * (i < 5 ? 1 : 0)); });
    FX.disc(g, sx, sy, 35 * k, 9 * k, '#3c4c84', 0.9 * env); FX.disc(g, sx, sy, 32 * k, 8 * k, '#dce8ff', env); FX.disc(g, sx - 7 * k, sy - 1, 9 * k, 2 * k, '#b0c4ec', env); FX.disc(g, sx + 13 * k, sy + 2, 6 * k, 1.6 * k, '#b0c4ec', env); FX.disc(g, sx + 6 * k, sy - 4, 4 * k, 1, '#c0d0f4', env);
    for (let i = 0; i < 3; i++) FX.ring(g, sx, sy, 34 + rip(i) * 20, 1, '#c8d8ff', (1 - rip(i)) * env, 0.3);
    [0, 1, 2].forEach((i) => { const v = seg(p, 0.1 + i * 0.1, 0.5 + i * 0.1), d = [-1, 1, -0.5][i]; if (v <= 0 || v >= 1) return; if (v > 0.04) SND(e, 'j' + i, 'st_steps'); put(g, d > 0 ? flip('rabbit' + (v < 0.7 ? 1 : 0), rabbit(v < 0.7 ? 1 : 0)) : rabbit(v < 0.7 ? 1 : 0), sx + d * v * 48, sy - 6 - Math.sin(Math.min(1, v * 1.35) * PI) * 44, (1 - seg(v, 0.8, 1)) * env); });
    for (let i = 0; i < 14; i++) { const v = fr(p * 0.9 + H(i, 78)); osman(g, sx - 38 + H(i, 79) * 76 + Math.sin(v * 7 + i) * 5, 40 + v * (sy - 40), i, Math.sin(v * PI) * env); }
  });


  // ---------- 眠山老熊 ----------
  const BEAR = ['#ffd888', '#6c4020', '#c8f0a0'];
  const needle = (g, i, x, y, k, a) => { const d = (k | 0) % 3; if (i % 3 === 2) { P(g, x - 1, y - 1, 3, 3, '#6c4c34', a); P(g, x - 1, y - 1, 2, 1, '#a07c58', a); } else if (d === 0) P(g, x - 2, y, 5, 1, i % 2 ? '#7ca450' : '#4c7438', a); else if (d === 1) { P(g, x - 2, y - 1, 2, 1, '#7ca450', a); P(g, x, y, 2, 1, '#4c7438', a); } else P(g, x, y - 2, 1, 5, i % 2 ? '#7ca450' : '#4c7438', a); };
  // 一掌裂石：一隻長了青苔的大熊掌從上面拍下來，地面裂開、石塊彈起來
  add('一掌裂石', ['h_paw', ...BEAR], (g, e, p, c1, c2, c3) => {
    const imp = 0.28, t = who(e), tx = t.x, ty = t.y, u = seg(p, 0.02, 0.17), dn = IN(seg(p, 0.18, imp)), q = seg(p, imp, 0.96), up = IN(seg(p, 0.56, 0.72)), y = lerp(lerp(-40, 54, OUT(u)), ty - 7, dn) - up * 150 + (q > 0 && q < 0.2 ? Math.sin(p * 220) : 0), x = tx + (1 - dn) * 16;
    shade(g, '#120c06', 0.4, p); SND(e, 'up', 'ex_growl'); FX.disc(g, tx, GY, 26 * seg(p, 0.05, imp) * (1 - up), 6 * seg(p, 0.05, imp) * (1 - up), '#000000', 0.45);
    if (q > 0) pxCracks(g, tx, GY, 15 + OUT(Math.min(1, q * 5)) * 24, 7, 1 - seg(q, 0.7, 1), '#20140c');
    if (dn > 0 && dn < 1) for (let i = -2; i <= 2; i++) P(g, x + i * 9, y - 76, 2, 44 - Math.abs(i) * 6, c1, 0.4);
    if (q > 0) for (let i = 0; i < 11; i++) { const d = i % 2 ? 1 : -1, v = OUT(seg(q, 0, 0.5)), X = tx + d * (14 + v * (12 + H(i, 81) * 34)), Y = GY - 4 - Math.sin(seg(q, 0, 0.46 + H(i, 82) * 0.2) * PI) * (16 + H(i, 83) * 30), a = 1 - seg(q, 0.78, 1); put(g, stone(2 + (i % 3) * 2, i), X, Y, a); }
    if (up < 1) put(g, paw(), x, y, seg(p, 0.01, 0.06));
    if (q > 0) { SND(e, 'hit', ['x_rockform93', 'x_boomdeep']); FX.once(e, 'h', () => { SHAKE(0.8); E.burst(tx, GY - 4, 16, ['#ffffff', c1, '#94846c'], 105, 0.5); }); dust(g, tx, Math.min(0.999, q * 1.3), 12, '#8c7458', '#c8b090', 40); if (q < 0.22) LIT(g, () => FX.ring(g, tx, GY, 16 + q * 150, 2, c1, 1 - q / 0.22, 0.26)); }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.28);
  // 搖山一吼：一聲吼把松針、松果和小石頭全往這邊吹過來
  add('搖山一吼', ['h_roar', ...BEAR], (g, e, p, c1, c2, c3) => {
    const imp = 0.24, b = e.from, { T } = partyTarget(e), x0 = b.x - 52, y0 = b.y + 19, go = seg(p, 0.05, 0.14) * (1 - seg(p, 0.66, 0.86));
    shade(g, '#120c06', 0.34, p); SND(e, 'roar', ['ex_growl', 'bs_bite']); if (p >= imp) { SND(e, 'hit', 'x_gust93'); FX.once(e, 'h', () => SHAKE(0.75)); }
    for (let i = 0; i < 11; i++) { const st = 0.05 + i * 0.042, v = seg(p, st, st + 0.3); if (v <= 0 || v >= 1) continue; const r = 8 + OUT(v) * 190, jag = (i % 2 ? 1 : -1) * 2; Fx201.arc(g, x0, y0 + jag, r, r * 0.66, PI * 0.83, PI * 1.17, Math.max(1, (i % 2 ? 2.4 : 5) * (1 - v)), i % 2 ? '#a87c48' : c1, (1 - v) * 0.9, i % 2 ? null : '#fff4d0', true); }
    for (let i = 0; i < 10; i++) { const v = fr(p * 2.6 + H(i, 84)), y = 78 + H(i, 85) * 82; P(g, lerp(x0, -40, v), y, 24 + H(i, 86) * 26, 1, '#e8d8b0', 0.5 * go * Math.sin(v * PI)); }
    for (let i = 0; i < 34; i++) { const st = 0.04 + H(i, 87) * 0.42, v = seg(p, st, st + 0.34), y = 66 + H(i, 88) * 92; if (v <= 0 || v >= 1) continue; const x = lerp(x0 + 30, -14, OUT(v) * 0.5 + v * 0.5); if (i % 5 === 4) put(g, stone(2, i), x, y + Math.sin(v * 10 + i) * 4); else needle(g, i, x, y + Math.sin(v * 9 + i) * 7, v * 14 + i, 1); }
    T.forEach((m, j) => { for (let i = 0; i < 3; i++) { const st = imp + j * 0.05 + i * 0.1, v = seg(p, st, st + 0.16); if (v > 0 && v < 1) put(g, stone(3, i + j, i === 1), m.x + (i - 1) * 9 + H(i + j, 89) * 4, v < 0.6 ? lerp(-8, GY - 5, IN(v / 0.6)) : GY - 5 - Math.sin((v - 0.6) / 0.4 * PI) * 7, 1 - seg(v, 0.9, 1)); } });
    return { flash: hitAt(p, imp, 0.04, 0.16) };
  }, 0.24);
  // 搖山：牠站起來往地上一拍，地面像水一樣推過去，整座山的石頭跟著滾下來
  add('搖山', ['h_mount', ...BEAR], (g, e, p, c1, c2, c3) => {
    const imp = 0.36, b = e.from, { T, tx } = partyTarget(e), x0 = b.x - 20, run = seg(p, 0.14, imp + 0.02), wx = lerp(x0, -40, run), q = seg(p, imp, 0.98), N = 9;
    shade(g, '#120c06', 0.5, p, 0.12, 0.9); SND(e, 'lift', 'ex_growl'); if (p > 0.13) { SND(e, 'slam', ['x_quake', 'x_rumble']); FX.once(e, 's', () => SHAKE(0.9)); } if (p >= imp) { SND(e, 'hit', ['x_rubble93', 'x_boomdeep']); FX.once(e, 'h', () => { SHAKE(1); T.forEach((m) => E.burst(m.x, GY - 6, 16, ['#ffffff', c1, '#94846c'], 120, 0.6)); }); } if (p > 0.56) { SND(e, 'hit2', 'x_rockclack93'); FX.once(e, 'h2', () => SHAKE(0.7)); }
    if (p > 0.13) pxCracks(g, x0 - 10, GY, 30 * OUT(seg(p, 0.13, 0.2)), 3, 1 - seg(p, 0.8, 1), '#20140c');
    if (run > 0 && run < 1) for (let i = 0; i < 30; i++) { const d = i * 7, h = Math.round(Math.exp(-Math.pow((d - 20) / 24, 2)) * 21 + Math.exp(-Math.pow((d - 74) / 30, 2)) * 11), x = wx + d; if (h < 2 || x > x0 + 10) continue; P(g, x, GY + 2 - h, 7, h, '#4c3424', 1); P(g, x, GY + 2 - h, 7, 2, '#a07c54', 1); P(g, x, GY + 1 - h, 7, 1, i % 3 ? '#6c9448' : '#d8b070', 1); P(g, x + (i % 2) * 4, GY + 6 - h, 2, 2, '#2c1c14', 1); if (i < 7) put(g, stone(2 + i % 2, i), x + 3, GY - h - 5 - H(i, 90) * 10 * Math.abs(Math.sin(p * 40 + i))); }   // 推過去的土浪，草皮跟著翻起來
    for (let i = 0; i < N; i++) {   // 石頭一塊接一塊掉下來，落地彈一下才停
      const m = T[i % T.length], big = i < T.length, st = big ? imp - 0.1 : 0.4 + i * 0.045, v = IN(seg(p, st, st + 0.1)), R = big ? 11 : 5 + (i % 3) * 2, X = m.x + (big ? 0 : (H(i, 91) - 0.5) * 50), fl = GY - R + 1, bn = seg(p, st + 0.1, st + 0.24), a = 1 - seg(p, 0.86, 0.98); if (v <= 0) continue; const s = stone(R, i, i % 2 === 0), y = v < 1 ? lerp(-26, fl, v) : fl - Math.sin(bn * PI) * (big ? 12 : 8), x = X - 10 * (1 - v) + bn * (i % 2 ? 9 : -9);
      if (v < 1) for (const d of [-0.5, 0.5]) P(g, x + d * R, y - R * 2.6, 2, R * 1.8, '#d8b070', 0.5); put(g, turn(`stone${R}-${i % 6}${i % 2 === 0 ? 'm' : ''}`, s, (v < 1 ? v * 1.2 : 1.2 + bn * (i % 2 ? 1 : -1)) * (i % 2 ? 1 : -1), 16), x, y, a); if (v >= 1) { FX.once(e, 'r' + i, () => E.burst(X, GY - 2, big ? 8 : 4, ['#c8b090', '#94846c'], 70, 0.4, 120)); dust(g, X, seg(p, st + 0.1, st + 0.34), big ? 8 : 4, '#8c7458', '#c8b090', big ? 24 : 14); }
    }
    if (q > 0) for (let i = 0; i < 12; i++) { const v = fr(q * 1.1 + H(i, 92)); needle(g, i, tx - 90 + H(i, 93) * 180 + Math.sin(v * 8 + i) * 5, 20 + v * 140, v * 9 + i, Math.sin(v * PI) * (1 - seg(q, 0.8, 1))); }
    return { flash: hitAt(p, imp, 0.05, 0.3) };
  }, 0.36);
  // 叫來夢遊的：鼻子吹出一個大泡泡，飄過去破掉，還在睡的就從裡面走出來
  add('叫來夢遊的', ['summon', ...BEAR, 'h_dream']);
  sum('h_dream', (g, e, p, sx, sy, env, c1, c2, c3) => {
    const b = e.from, nx = b.x - 63, ny = b.y + 7, R = sizeOf(e) * 0.56; SND(e, 'z', 'st_snore'); if (p > 0.64) SND(e, 'pop', 'x_bubble');
    for (let i = 0; i < 5; i++) { const v = seg(p, 0.02 + i * 0.13, 0.42 + i * 0.13); if (v > 0 && v < 1) put(g, zed([5, 7, 9][Math.min(2, Math.floor(v * 3))]), nx + 2 - v * 18 + Math.sin(v * 9 + i) * 5, ny - 14 - v * 74, Math.min(1, v * 6, (1 - v) * 4) * env); }
    const go = OUT(seg(p, 0.05, 0.4)), pop = seg(p, 0.64, 0.74), r = lerp(2, R, go) + Math.sin(p * 20) * 0.8, x = lerp(nx - 3, sx, go), y = lerp(ny, sy + 4 - R, go), a = env * (1 - pop); if (pop >= 1) return;
    LIT(g, () => { FX.disc(g, x, y, r + pop * 6, r + pop * 6, '#90b8d8', 0.2 * a); FX.disc(g, x - r * 0.3, y - r * 0.34, r * 0.5, r * 0.42, '#c8e4ff', 0.16 * a); }); FX.ring(g, x, y, r + pop * 9, 1, '#e8f4ff', a);
    Fx201.arc(g, x, y, r * 0.8, r * 0.8, PI * 1.08, PI * 1.4, 2, '#ffffff', 0.9 * a, null); P(g, x + r * 0.5, y + r * 0.55, 3, 2, '#ffffff', 0.7 * a); if (go < 0.55) FX.line(g, nx, ny, x + r * 0.7, y - r * 0.5, 1, '#e8f4ff', a);
    if (pop > 0) for (let i = 0; i < 12; i++) { const w = i * PI / 6, k = r + 4 + pop * 16; P(g, x + Math.cos(w) * k, y + Math.sin(w) * k, 2, 2, '#e8f4ff', 1 - pop); }
  });

  // ---------- 年獸 ----------
  const NIAN = ['#ffb060', '#b83430', '#fff0d0'];
  const scrap = (g, i, x, y, k, a) => P(g, x, y, (k | 0) % 2 ? 3 : 1, (k | 0) % 2 ? 1 : 2, ['#f06a50', '#c43830', '#ff8c6c', '#e8bc50'][i % 4], a);
  const flameFoot = (g, x, p2, a) => { if (a > 0.02) { Ult201.flame(g, x - 2, GY + 1, 5, 9, p2, '#c83820', '#ff9c40', '#fff0b0', a); Ult201.flame(g, x + 3, GY + 1, 4, 6, p2 + 3, '#c83820', '#ff9c40', '#fff0b0', a); } };
  // 撞門：面前關上一扇朱漆大門，牠一路衝過來，連門帶人一起撞開
  add('撞門', ['h_gate', ...NIAN], (g, e, p, c1, c2, c3) => {
    const imp = 0.3, b = e.from, t = who(e), tx = t.x, dx = tx + 13, close = OUT(seg(p, 0.02, 0.13)), fly = IN(seg(p, 0.16, imp)), q = seg(p, imp, 0.96);
    shade(g, '#140806', 0.4, p); SND(e, 'shut', 'ex_door');
    if (p < imp) {
      const w = Math.max(3, Math.round(25 * close)), sh = fly > 0.8 ? 1 : 0; put(g, thin('door1', door(true), w), dx - w / 2 - (1 - close) * 14, GY - 28, close); put(g, thin('door0', door(false), w), dx + w / 2 + (1 - close) * 14, GY - 28, close); P(g, dx - 30, GY - 60, 60, 4, K0, close); P(g, dx - 29, GY - 59, 58, 2, GOLD[1], close);
      if (fly > 0) { const hx = lerp(b.x - 30, dx + 24, fly); for (let i = 0; i < 9; i++) { const L = (30 + H(i, 94) * 60) * fly; P(g, hx + 4 + H(i, 95) * 16, GY - 52 + i * 6, L, 2, i % 2 ? c1 : '#ffe0b0', 0.75); } for (let i = 0; i < 7; i++) { const x = lerp(b.x - 30, hx, i / 7); flameFoot(g, x, p * 40 + i, 0.9 * seg(fly, i / 9, i / 9 + 0.1)); } LIT(g, () => { FX.disc(g, hx, GY - 28, 9, 25, c2, 0.8); Fx201.arc(g, hx + 9, GY - 28, 20, 29, PI * 0.58, PI * 1.42, 7, c1, 1, c3); }); }
      return {};
    }
    SND(e, 'hit', ['in_doorbang', 'st_woodcrack']); FX.once(e, 'h', () => { SHAKE(0.85); E.burst(tx, GY - 24, 20, ['#ffffff', c1, '#f06a50'], 130, 0.55); });
    if (q < 0.34) LIT(g, () => { const s = 1 - q / 0.34; FX.star(g, tx + 6, GY - 26, 34 * s + 4, c3, s, 8); FX.ring(g, tx + 6, GY - 26, 14 + q * 110, 3 * s + 1, c1, s); });
    for (const d of [0, 1]) { const u = OUT(seg(q, 0, 0.7)), a = 1 - seg(q, 0.66, 0.9); put(g, turn('door' + d, door(!!d), (d ? -1.5 : -1.2) * u), dx - 10 - u * (d ? 62 : 26), GY - 28 + (d ? 12 : 4) * u - Math.sin(u * PI) * (d ? 14 : 30), a); }   // 兩扇門板往後倒
    for (let i = 0; i < 12; i++) { const w = PI * (0.7 + H(i, 96) * 0.9), v = OUT(q), r = v * (26 + H(i, 97) * 66), X = dx + Math.cos(w) * r, Y = Math.min(GY - 4, GY - 30 + Math.sin(w) * r * 0.8 + q * q * 74); put(g, turn('plank' + i % 3, plank(i), q * 7 * (i % 2 ? 1 : -1) + i), X, Y, 1 - seg(q, 0.72, 0.96)); }
    dust(g, tx, Math.min(0.999, q * 1.2), 10, '#8c4838', '#d8a078', 36);
    return { flash: hitAt(p, imp, 0.05, 0.35) };
  }, 0.3);
  // 歲歲年年：鐘一聲一聲敲，花、綠葉、楓葉、雪，四陣風一陣接一陣颳過去
  add('歲歲年年', ['h_years', ...NIAN], (g, e, p, c1, c2, c3) => {
    const imp = 0.22, { T, tx } = partyTarget(e), a0 = seg(p, 0, 0.06) * (1 - seg(p, 0.82, 0.96)), K = [0.1, 0.28, 0.46, 0.64], bx = 134, by = 20, S = ['#ffb8d0', '#90d070', '#f08c40', '#e8f4ff'];
    shade(g, '#140a08', 0.36, p); K.forEach((k, i) => { if (p >= k - 0.04) SND(e, 'b' + i, 'x_bell'); }); if (p >= imp) { SND(e, 'hit', 'x_gust93'); FX.once(e, 'h', () => SHAKE(0.45)); }
    const last = K.filter((k) => p >= k - 0.04).pop(), dt = last == null ? 9 : p - last + 0.04, sw = Math.sin(dt * 60) * 3 * Math.exp(-dt * 12); P(g, bx - 1, 0, 2, by, '#7c1c24', a0); g.globalAlpha = 1; Fx201.bell(g, bx + sw, by + 30, 30, 30, '#b08038', '#f0d080', '#6c4818', a0); if (dt < 0.16) for (let i = 0; i < 2; i++) FX.ring(g, bx, by + 16, 18 + (dt / 0.16 + i * 0.3) * 34, 1, c3, (1 - dt / 0.16) * a0);
    K.forEach((k, s) => {   // 四季：每一陣都是斜斜的一大片
      const v = seg(p, k, k + 0.3); if (v <= 0 || v >= 1) return; const X = lerp(360, -120, v);
      for (let i = 0; i < 4; i++) Fx201.run(g, 50, (q) => [X + q * 92 + i * 9, 76 + i * 23 + Math.sin(q * 5 + p * 18 + i) * 4], (q) => 0.6 + 2.4 * Math.sin(q * PI), S[s], 0.55);
      for (let i = 0; i < 20; i++) { const x = X + H(i + s * 31, 98) * 118, y = 66 + H(i + s * 31, 99) * 96 + Math.sin(p * 30 + i) * 4, f = (p * 40 + i | 0) % 2; if (x < -6 || x > 326) continue; if (s === 0) { P(g, x - 1, y, 3, 2, '#ffb8d0', 1); P(g, x, y, 1, 1, '#ffffff', 1); } else if (s === 1) leaf(g, x, y, i + p * 30, 1); else if (s === 2) { P(g, x - 2, y, 5, 1, f ? '#f08c40' : '#d85830', 1); P(g, x - 1, y - 1, 3, 3, f ? '#e86c30' : '#f0a048', 1); P(g, x, y + 2, 1, 1, '#8c3c1c', 1); } else { P(g, x - 1, y, 3, 1, '#ffffff', 1); P(g, x, y - 1, 1, 3, '#ffffff', 1); if (f) P(g, x - 2, y, 1, 1, '#c8e4ff', 1); } }
    });
    T.forEach((m, j) => K.forEach((k, s) => { const v = seg(p, k + 0.14 + j * 0.02, k + 0.24 + j * 0.02); if (v > 0 && v < 1) Fx201.cut(g, m.x + 16, m.y - 14 + s * 5, m.x + 16 - 34 * OUT(v), m.y - 6 + s * 5, 3 * (1 - v) + 1, S[s], 1 - v * 0.6); }));
    return { flash: hitAt(p, imp, 0.04, 0.14) };
  }, 0.22);
  // 爆竹除舊：幾串鞭炮從上面掛下來，一節一節炸過去，最後一聲最大
  add('爆竹除舊', ['h_cracker', ...NIAN], (g, e, p, c1, c2, c3) => {
    const b = e.from, { T, tx, ty } = partyTarget(e), N = 6, F = (i) => 0.16 + i * 0.115, xs = T.map((m) => m.x), x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 24, M = 5, dn = OUT(seg(p, 0, 0.11)); let flash = 0;
    shade(g, '#140604', 0.5, p, 0.08, 0.92); SND(e, 'fuse', 'st_spark');
    for (let s = 0; s < M; s++) {   // 五串，每串十節，從底下往上炸
      const x = lerp(x0, x1, s / (M - 1)), n = 10, top = -4 - 120 * (1 - dn), st = 0.12 + ((s * 2) % M) * 0.05; P(g, x, top, 1, 22, '#e8bc50', 1);
      for (let i = 0; i < n; i++) { const k = n - 1 - i, t0 = st + k * 0.05, y = top + 20 + i * 11, sw = Math.sin(p * 24 + s + i * 0.3) * 1.5; if (p < t0) { P(g, x + sw, y - 2, 1, 12, '#8c5c20', 1); put(g, firecr(i), x + sw + (i % 2 ? 4 : -4), y + 4); } else { const v = (p - t0) / 0.05; if (v < 1) LIT(g, () => { FX.star(g, x + sw, y + 4, 9 * (1 - v) + 3, i % 2 ? '#ffe0a0' : '#ffffff', 1 - v * 0.6); FX.disc(g, x + sw, y + 4, 5 * (1 - v) + 1, 5 * (1 - v) + 1, c1, 1 - v); }); } }
    }
    for (let i = 0; i < N; i++) {   // 每炸一響就傷一次
      const f = F(i), last = i === N - 1, v = seg(p, f, f + (last ? 0.24 : 0.12)), m = T[i % T.length], x = last ? tx : m.x + (i % 2 ? 6 : -6), y = last ? ty : m.y - 4 - (i % 3) * 8; if (v <= 0) continue; if (v < 0.25) flash = Math.max(flash, last ? 0.5 : 0.13); FX.once(e, 'n' + i, () => { SND(e, 'h' + i, last ? ['x_boomfire', 'st_ironflower'] : 'st_spark'); SHAKE(last ? 1 : 0.4); E.burst(x, y, last ? 30 : 9, ['#ffffff', c1, '#f06a50', '#e8bc50'], last ? 150 : 90, last ? 0.8 : 0.45); });
      if (v < 1) LIT(g, () => { const s = 1 - v; FX.disc(g, x, y, (last ? 40 : 15) * OUT(v) + 3, (last ? 32 : 13) * OUT(v) + 3, '#d84820', 0.6 * s); FX.disc(g, x, y, (last ? 24 : 9) * s + 1, (last ? 20 : 8) * s + 1, '#fff0b0', s); FX.star(g, x, y, (last ? 52 : 20) * s + 3, '#ffffff', s, last ? 8 : 6); FX.ring(g, x, y, (last ? 18 : 6) + v * (last ? 96 : 24), last ? 3 : 1, c1, s); }); if (v < 1) puff(g, x + v * 7, y - v * 18, 5 + v * (last ? 15 : 7), '#8c7874', '#c8b4ac', (1 - v) * 0.6);
    }
    for (let i = 0; i < 46; i++) { const st = 0.16 + H(i, 101) * 0.62, v = seg(p, st, st + 0.3), X = lerp(x0 - 20, x1 + 30, H(i, 102)), y = Math.min(GY + 3 - (i % 4), 20 + H(i, 103) * 40 + v * v * 150); if (v > 0) scrap(g, i, X + Math.sin(v * 9 + i) * 5, y, v * 12 + i, 1 - seg(p, 0.9, 1)); }   // 一地的紅紙屑
    for (let i = 0; i < 5; i++) flameFoot(g, lerp(b.x - 34, x1 + 14, i / 4), p * 40 + i, seg(p, 0.08 + i * 0.03, 0.12 + i * 0.03) * (1 - seg(p, 0.5 + i * 0.06, 0.66 + i * 0.06)));
    return { flash };
  }, 0.16);
  // 叫門：地上立起一扇大門，碰、碰、碰敲三下，門往兩邊打開，幫手就在門後
  add('叫門', ['summon', ...NIAN, 'h_knock']);
  sum('h_knock', (g, e, p, sx, sy, env, c1, c2, c3) => {
    const K = [0.08, 0.2, 0.32], lst = K.filter((k) => p >= k).pop(), d = lst == null ? 1 : Math.min(1, (p - lst) / 0.1), jx = lst != null ? Math.round(Math.sin(d * PI * 4) * 2 * (1 - d)) : 0;
    const W = Math.round(sizeOf(e) / 2) + 3, Hh = sizeOf(e) + 6, op = OUT(seg(p, 0.42, 0.56)), w = Math.max(5, Math.round(W - (W - 6) * op)), y0 = sy + 4 - Hh / 2, y = y0 - 4;
    K.forEach((k, i) => { if (p >= k) { SND(e, 'k' + i, i === 2 ? 'in_doorbang' : 'knock'); FX.once(e, 'q' + i, () => SHAKE(i === 2 ? 0.5 : 0.25)); } }); if (op > 0) SND(e, 'open', 'ex_door');
    if (op > 0) LIT(g, () => FX.glow(g, sx, y0, W * 1.3, c1, 0.3 * env * (1 - op)));
    put(g, thin('door1' + W, door(true, W, Hh), w), sx - W + w / 2 + jx, y0, env); put(g, thin('door0' + W, door(false, W, Hh), w), sx + W - w / 2 + jx, y0, env);
    P(g, sx - W - 5, y0 - Hh / 2 - 5, W * 2 + 10, 6, K0, env); P(g, sx - W - 4, y0 - Hh / 2 - 4, W * 2 + 8, 4, RED[2], env); P(g, sx - W - 4, y0 - Hh / 2 - 4, W * 2 + 8, 1, GOLD[1], env); for (const s of [-1, 1]) { const x = sx + s * (W + 2); P(g, x - 2, y0 - Hh / 2, 5, Hh + 2, K0, env); P(g, x - 1, y0 - Hh / 2, 3, Hh + 1, RED[2], env); P(g, x - 1, y0 - Hh / 2, 1, Hh + 1, RED[1], env); }
    const a = env * (1 - seg(p, 0.38, 0.44)); if (a > 0) { put(g, knocker(), sx + jx, y, a); if (d < 1) { for (const s of [0, 0.3]) { const v = CL(d - s); if (v > 0) FX.ring(g, sx, y + 4, 14 + v * 34, 2 - v, c3, (1 - v) * a); } for (let i = 0; i < 8; i++) { const t = i * PI / 4 + 0.4; FX.line(g, sx + Math.cos(t) * (18 + d * 12), y + Math.sin(t) * (18 + d * 12), sx + Math.cos(t) * (22 + d * 20), y + Math.sin(t) * (22 + d * 20), 1, c1, (1 - d) * a); } } }
    for (let i = 0; i < 14; i++) { const v = seg(p, 0.1 + H(i, 104) * 0.36, 0.6 + H(i, 105) * 0.3); if (v > 0 && v < 1) scrap(g, i, sx - 38 + H(i, 106) * 76 + Math.sin(v * 9 + i) * 4, sy - 76 + v * 78, v * 14 + i, env); }
  });

  // 小圖和轉角度、貼圖的工具，下一段（小怪和異種的招式）也用
  PXFX148.kit.pic = { pic, rows, turn, flip, thin, put, seam, box, stone, scab, sheet, lantern, zed, firecr, door, puff, bez, K0, GOLD, RED, WOOD, IRON };
})();

// ===== [v246mobfx] 小怪和異種的招式：看得出是哪一招 =====
// 用途：原本火是一塊塊白色長方形、落石是方格、竹葉和羽毛是粗白線、網子是幾條交叉的線；隱藏祕境的妖物更是只有爪痕。這裡換成看得出東西的像素小圖
//  ・招名對到哪一種畫法寫在 art-04 的 MFX39.named：招名 → [種類, 細分, [亮, 主, 暗]]，種類就是 MD39 的函式名字
//  ・上半是舊有的種類重畫（火、落石、飛刃、冰、隕石、毒、網、聲音、砂、長槍、撕咬），下半是隱藏祕境十六種妖物和牠們的異種，一招一個畫面
//  ・東西都是先畫好存著的小圖（Pic201），顏色從招式的三個顏色來；轉角度用 turn 一格一格取樣，不會糊
(function () {
  const K = typeof PXFX148 !== 'undefined' && PXFX148.kit, Q = K && K.pic;
  if (!Q || typeof MD39 === 'undefined' || typeof Ult201 === 'undefined') return;
  const { LIT, H, CL, OUT, IN, fr } = K, { pic, rows, turn, flip, thin, put, seam, box, stone, scab, sheet, lantern, zed, firecr, door, puff, bez, K0, GOLD, RED, WOOD, IRON } = Q;
  const seg = FX.seg, lerp = FX.lerp, PI = Math.PI, E = Explore, GY = 167, dim = Mfx39.dim, cos = Math.cos, sin = Math.sin;
  // 長寬一律取整數，邊才會是一格一格的
  const P = (g, x, y, w, h, c, a) => K.P(g, x, y, Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c, a);

  // ---------- 小圖 ----------
  const ink = (C) => dim(C[2], 0.45), key = (n, C) => 'm46-' + n + C.join('');
  const of = (n, R, C, half, more) => rows(key(n, C), R, Object.assign({ a: C[0], b: C[1], c: C[2], o: ink(C), w: '#ffffff' }, more), half);
  // 先畫裡面，再自動描一圈深色邊
  const rim = (n, w, h, col, fn) => { const k = 'm46-' + n; return pic(k, w + 2, h + 2, (q, o) => { const s = pic(k + '·', w, h, fn), d = s.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100; for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) q(col, x + 1, y + 1, 1, 1); o.drawImage(s, 1, 1); }); };
  const flipV = (n, base) => pic('m46v-' + n, base.width, base.height, (q, o) => { o.translate(0, base.height); o.scale(1, -1); o.drawImage(base, 0, 0); });
  // 轉角度；名字帶進去才不會跟別張撞在一起
  const rot = (n, base, an, k = 24) => turn('m46-' + n, base, an, k);

  // 飛來飛去的小東西（都朝左）
  const leaf = (C) => of('leaf', ['.....oooo.', '..ooabbbco', 'ooaaabbcco', '.oobbbcoo.', '...oooo...'], C);
  const petal = (C) => of('petal', ['..oooo.', '.oaabbo', 'oaaabbo', 'oabbbco', '.obbcco', '..oooo.'], C);
  const feather = (C) => of('feather', ['......ooooo.....', '..oooabababoo...', 'ooaaaaaaaaaaaboo', '..oobcbcbcbbcoo.', '....oooooooooo..'], C);
  const SHARD = [[[1, 3], [12, 0], [15, 5], [5, 16]], [[0, 8], [16, 1], [9, 11], [3, 13]], [[6, 0], [11, 6], [8, 17], [2, 9]]];
  const shard = (C, k) => rim('shard' + k % 3 + C.join(''), 17, 18, ink(C), (q) => { const V = SHARD[k % 3], M = mid(C); for (let y = 0; y < 18; y++) { const X = []; V.forEach(([x0, y0], i) => { const [x1, y1] = V[(i + 1) % V.length]; if ((y0 <= y + 0.5) !== (y1 <= y + 0.5)) X.push(x0 + (y + 0.5 - y0) / (y1 - y0) * (x1 - x0)); }); X.sort((a, b) => a - b); if (X.length < 2) continue; const a = Math.round(X[0]), b = Math.max(a + 1, Math.round(X[1])); for (let x = a; x < b; x++) { const z = (x * 0.9 + y * 0.7 + k * 3) % 11; q(x === b - 1 && b - a > 2 ? C[2] : z < 1.6 || (x === a && y < 9) ? '#ffffff' : z < 4 ? C[0] : z < 8 ? C[1] : M, x, y, 1, 1); } } });
  const mid = (C) => { const v = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map((i) => Math.round(v(C[1], i) * 0.55 + v(C[2], i) * 0.45).toString(16).padStart(2, '0')).join(''); };
  const bat = (C, k) => of('bat' + (k & 1), k & 1 ? ['.....oo', '..ooobb', '.obbbab', 'obbbbbb', 'obooobb', 'oo..obo', '.....o.'] : ['oo.....', 'obo..oo', 'obbooob', '.obbbab', '..obbbb', '...oobb', '....obo', '.....o.'], C, true);
  // 小劍：尖端朝左；cut 是斷掉的劍
  const sword = (C) => of('sword0', ['...............oo........', '...oooooooooooooyo.......', '.oowwwwwwwwwwwwwyyooooo..', 'oaaaaaaaaaaaaaaayyrnrnoo.', '.oobbbbbbbbbbbbbyyooooooo', '...oooooooooooooyo.......', '...............oo........'], C, false, { y: '#d8a848', r: '#b04438', n: '#702830' });
  const broken = (C, k) => of('broken' + (k & 1), k & 1 ? ['........ooooooooo..', '....oooowwwwwwwwwo.', '.ooowwwwwwwwwwwwo..', 'oaaaaaaaaaaaaaaao..', '.oooaaaaaaaaaaaaao.', '....ooobbbbbbbbo...', '.......ooobbbbbbo..', '..........oooooo...'] : ['...............oo.........', '.oo...oooooooooyyo........', 'owwooowwwwwwwwwwyyooooooo.', '.oaaaaaaaaaaaaaayyrnrnrnoo', '..oaaaaaaaaaaaaayyrnrnrnoo', '.oobbbobbbbbbbbbyyooooooo.', '..ooo.oooooooooyyo........', '...............oo.........'], C, false, { y: '#d8a848', r: '#b04438', n: '#702830' });
  // 斷劍直刺用的大斷劍：斷口參差，刃上有裂痕
  const snapS = (C) => pic('m46-snap' + C.join(''), 47, 15, (q) => { const J = [5, 2, 0, 3, 1, 4, 7]; for (let i = 0; i < 7; i++) q(K0, J[i], 4 + i, 31 - J[i], 1); q(K0, 4, 3, 26, 1); q(K0, 8, 11, 22, 1); for (let i = 0; i < 7; i++) q(i < 2 ? C[0] : i < 5 ? C[1] : C[2], J[i] + 1, 4 + i, 29 - J[i], 1); q('#ffffff', 7, 4, 20, 1); for (const [x, y] of [[13, 5], [14, 6], [13, 7], [22, 8], [21, 9], [22, 10]]) q(K0, x, y, 1, 1); box(q, 29, 1, 5, 13, GOLD); box(q, 33, 5, 11, 5, ['#c86050', '#8c3438', '#501c24']); for (const x of [36, 39, 42]) q('#501c24', x, 6, 1, 3); box(q, 43, 4, 4, 7, GOLD); });
  // 小面具
  const MASKC = [['#fff8f0', '#e8485c'], ['#f8d070', '#a04820'], ['#a8d8f8', '#2c4c9c'], ['#c8f0b0', '#2c6c40']];
  const face = (k) => { const [a, r] = MASKC[k % 4]; return rows('m46-face' + k % 4, ['..oooo', '.oaaaa', 'oaaaar', 'oarraa', 'oakkra', 'oaaaaa', 'oarrab', 'oraaab', '.oaarr', '.obaaa', '..obbb', '...ooo'], { o: '#241428', a, r, k: '#180c18', b: dim(a, 0.72) }, true); };
  // 雪花、冰柱、水晶
  const flake = (C, k) => rim('flake' + (k & 1) + C.join(''), 9, 9, dim(C[2], 0.8), (q) => { const a = '#ffffff', b = C[0], c = C[1]; (k & 1 ? ['....b....', '.b..c..b.', '..b.c.b..', '...cac...', 'bccaaaccb', '...cac...', '..b.c.b..', '.b..c..b.', '....b....'] : ['...b.b...', '....a....', 'b...c...b', '.a.cac.a.', '..caaac..', '.a.cac.a.', 'b...c...b', '....a....', '...b.b...']).forEach((r, y) => [...r].forEach((z, x) => z !== '.' && q(z === 'a' ? a : z === 'b' ? b : c, x, y, 1, 1))); });
  const spike = (C, h, w) => rim(`spike${h}-${w}${C.join('')}`, w, h, ink(C), (q) => { for (let y = 0; y < h; y++) { const r = Math.max(0.5, (w / 2) * Math.pow((y + 1) / h, 0.7)), x0 = Math.round(w / 2 - r), n = Math.max(1, Math.round(r * 2)), l = Math.max(1, Math.round(n * 0.36)), d = n > 3 ? Math.round(n * 0.3) : 0; q(C[1], x0, y, n, 1); q(C[0], x0, y, l, 1); if (d) q(C[2], x0 + n - d, y, d, 1); } for (let i = 0; i < 3; i++) q('#ffffff', Math.round(w / 2) - 1 - i % 2, Math.round(h * (0.25 + i * 0.22)), 1, Math.max(2, Math.round(h * 0.12))); });
  const crystal = (C, h) => { const w = Math.max(5, Math.round(h * 0.5) | 1); return rim(`crys${h}${C.join('')}`, w, h, ink(C), (q) => { const t = Math.round(h * 0.34), b = Math.round(h * 0.84); for (let y = 0; y < h; y++) { const r = y < t ? (w / 2) * (y + 1) / t : y > b ? (w / 2) * (1 - 0.6 * (y - b) / (h - b)) : w / 2, x0 = Math.round(w / 2 - r), n = Math.max(1, Math.round(r * 2)), l = Math.round(n * 0.38), d = Math.round(n * 0.28); q(C[1], x0, y, n, 1); q(C[0], x0, y, l, 1); if (n > 3) q(C[2], x0 + n - d, y, d, 1); } q('#ffffff', 1 + (w >> 2), Math.round(h * 0.3), 1, Math.round(h * 0.34)); }); };
  // 拳頭：往左打
  const fist = (n, T) => pic('m46-fist' + n + T.join(''), 31, 23, (q) => { box(q, 19, 4, 12, 15, T); box(q, 8, 1, 15, 20, T); for (let i = 0; i < 4; i++) box(q, i === 0 || i === 3 ? 1 : 0, 1 + i * 5, 12, 6, T); box(q, 7, 12, 13, 7, T); q(T[2], 12, 3, 1, 8); q(T[0], 14, 3, 6, 1); });
  // 船錨、馬蹄、蟹鉗（上半邊）
  const anchor = (C) => rim('anchor' + C.join(''), 25, 29, ink(C), (q, o) => { const L = (x0, y0, x1, y1, w) => { seam(q, C[2], x0 + 1, y0, x1 + 1, y1, w); seam(q, C[1], x0, y0, x1, y1, w); seam(q, C[0], x0 - 1, y0, x1 - 1, y1, 1); }; L(12, 7, 12, 25, 3); L(5, 10, 19, 10, 3); L(12, 26, 4, 21, 3); L(12, 26, 20, 21, 3); L(3, 21, 2, 15, 3); L(21, 21, 22, 15, 3); for (const x of [0, 20]) { q(C[1], x, 13, 5, 4); q(C[0], x, 13, 4, 1); } q(C[1], 9, 0, 7, 7); q(C[0], 9, 0, 6, 1); q(C[2], 15, 1, 1, 6); o.clearRect(11, 2, 3, 3); for (const [x, y] of [[11, 15], [13, 21], [6, 22], [18, 23], [8, 10]]) q('#a8603c', x, y, 2, 1); });
  const hoof = (T) => rim('hoof' + T.join(''), 26, 39, dim(T[2], 0.5), (q) => {
    seam(q, T[2], 22, 0, 16, 19, 8); seam(q, T[1], 20, 0, 14, 19, 7); seam(q, T[0], 18, 0, 12, 19, 2);
    q(T[1], 8, 17, 12, 8); q(T[2], 16, 18, 4, 7); q(T[0], 8, 17, 4, 5); for (const [x, h] of [[6, 7], [9, 10], [12, 8], [15, 10], [18, 8]]) { q(T[2], x, 22, 3, h); q(x < 13 ? T[0] : T[1], x, 22, 2, h - 1); }
    for (let y = 0; y < 9; y++) { const x0 = Math.round(5 - y * 0.45), w = Math.round(15 + y * 0.9); if (y > 2) { q('#5c4a44', x0, 26 + y, w, 1); q('#8c786c', x0, 26 + y, 4, 1); q('#342824', x0 + w - 4, 26 + y, 4, 1); } } for (const [x, h] of [[6, 7], [9, 10], [12, 8], [15, 10], [18, 8]]) { q(T[2], x, 22, 3, h); q(x < 13 ? T[0] : T[1], x, 22, 2, h - 1); }
    q('#dce4ec', 0, 35, 24, 1); q('#98a4b4', 0, 36, 24, 2); q('#606c7c', 20, 36, 4, 2); });
  const claw1 = (C) => rim('claw1' + C.join(''), 32, 16, ink(C), (q) => { for (let x = 0; x < 32; x++) { const u = x / 31, cy = 3.6 + 9 * (1 - u) * (1 - u), t = 1.2 + 8.6 * Math.pow(sin(Math.min(1, u * 1.12 + 0.04) * PI * 0.56), 0.9), a = Math.round(cy - t / 2), h = Math.max(1, Math.round(t)); q(C[1], x, a, 1, h); q(C[0], x, a, 1, Math.max(1, Math.round(h * 0.3))); if (h > 3) q(C[2], x, a + h - Math.max(1, Math.round(h * 0.26)), 1, Math.max(1, Math.round(h * 0.26))); if (x > 3 && x < 24 && x % 5 < 3) q(x % 5 === 1 ? '#fff8e8' : '#d8c8a8', x, a + h, 1, x % 5 === 1 ? 3 : 2); } for (const [x, y] of [[17, 3], [22, 2], [26, 5]]) q('#ffffff', x, y, 2, 1); });
  const palm = (C) => rim('palm' + C.join(''), 21, 21, ink(C), (q, o) => { FX.disc(o, 10, 10, 10, 10, C[2], 1); FX.disc(o, 9, 9, 9, 9, C[1], 1); FX.disc(o, 7, 6, 5, 4, C[0], 1); o.globalAlpha = 1; for (const [x, y] of [[13, 5], [15, 10], [12, 14], [6, 14]]) { q(C[2], x, y, 3, 2); q(C[0], x, y, 2, 1); } });
  const arm1 = (C) => rim('arm1' + C.join(''), 15, 11, ink(C), (q, o) => { FX.disc(o, 7, 5, 7, 5, C[2], 1); FX.disc(o, 6, 4, 6, 4, C[1], 1); FX.disc(o, 5, 3, 3, 1, C[0], 1); o.globalAlpha = 1; });
  // 一排牙：T 牙的三個顏色、G 牙齦，n 顆
  const jaw = (n, T, G, k = 6) => pic('m46-jaw' + n + k + T.join('') + G.join(''), k * 6 + 3, 15, (q) => {
    const W = k * 6 + 3; for (let x = 0; x < W; x++) { const v = Math.abs(x - W / 2 + 0.5) / (W / 2), y0 = Math.round(v * v * 3.4); q(K0, x, y0, 1, 8 - y0); if (x > 0 && x < W - 1) { q(G[1], x, y0 + 1, 1, 6 - y0); q(G[0], x, y0 + 1, 1, 1); q(G[2], x, 6, 1, 1); } }
    for (let i = 0; i < k; i++) { const big = i === 0 || i === k - 1 || (k > 7 && i % 3 === 1), h = big ? 8 : 6, x = 2 + i * 6; for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(5 * (1 - j / h))), X = x + ((5 - w) >> 1); q(K0, X - 1, 6 + j, w + 2, 1); q(T[1], X, 6 + j, w, 1); q(T[0], X, 6 + j, Math.max(1, w >> 1), 1); if (w > 3) q(T[2], X + w - 1, 6 + j, 1, 1); } q(K0, x + 2, 6 + h, 1, 1); }
  });
  // 一節一節的鎖鏈、蛛網、絲
  const link = (C, k) => (k & 1 ? of('linkB', ['.ooooo.', 'oaabbco', '.ooooo.'], C) : of('linkA', ['..oooooo..', '.oaabbbco.', 'oaao..obco', 'oaao..obco', 'obbo..occo', '.obbbccco.', '..oooooo..'], C));
  const web = (C, R) => pic(key('web' + R, C), R * 2 + 1, R * 2 + 1, (q) => { const at = (i, d) => { const a = i * PI / 4 + 0.2, k = i % 2 ? 0.86 : 1; return [R + Math.cos(a) * d * k, R + Math.sin(a) * d * k]; }; for (let i = 0; i < 8; i++) { const [x, y] = at(i, R); seam(q, C[1], R, R, x, y, 1); } for (const d of [0.3, 0.55, 0.8]) for (let i = 0; i < 8; i++) { const [x0, y0] = at(i, R * d), [x1, y1] = at(i + 1, R * d), mx = (x0 + x1) / 2 * 0.9 + R * 0.1, my = (y0 + y1) / 2 * 0.9 + R * 0.1; seam(q, C[0], x0, y0, mx, my, 1); seam(q, C[0], mx, my, x1, y1, 1); } q('#ffffff', R - 1, R - 1, 3, 3); });
  // 長兵器：尖端朝左。k 有 spear 長槍（紅纓）、ji 戟、flag 掛旗的槍、leg 銅腳、long 長劍
  const pole = (k, C, L = 66) => pic(key('pole' + k + L, C), L, 21, (q) => {
    const y = 10, T = k === 'leg' ? [C[0], C[1], C[2]] : WOOD;
    if (k === 'long') { q(K0, 2, y - 2, L - 18, 5); q(K0, 0, y, 3, 1); q(C[1], 2, y - 1, L - 19, 3); q('#ffffff', 3, y - 1, L - 20, 1); q(C[2], 4, y + 1, L - 21, 1); box(q, L - 18, y - 4, 4, 9, GOLD); box(q, L - 14, y - 2, 12, 5, ['#c86050', '#8c3438', '#501c24']); box(q, L - 3, y - 2, 3, 5, GOLD); return; }
    q(K0, 10, y - 2, L - 10, 5); q(T[1], 10, y - 1, L - 11, 3); q(T[0], 10, y - 1, L - 11, 1); q(T[2], 10, y + 1, L - 11, 1);
    if (k === 'leg') for (let x = 20; x < L; x += 14) box(q, x, y - 3, 5, 7, T);
    for (let x = 0; x < 13; x++) { const h = x < 9 ? Math.ceil(x * 0.42) : Math.max(1, 4 - (x - 9)); q(K0, x, y - h - 1, 1, h * 2 + 3); } for (let x = 1; x < 12; x++) { const h = x < 9 ? Math.ceil(x * 0.42) : Math.max(1, 4 - (x - 9)); q(C[1], x, y - h, 1, h * 2 + 1); q('#ffffff', x, y - h, 1, 1); q(C[2], x, y + h, 1, 1); }
    if (k === 'spear') { for (let i = 0; i < 5; i++) { const h = 5 + (i % 2) * 2; q(K0, 12 + i, y - 1, 1, h + 3); q(i % 2 ? RED[0] : RED[1], 12 + i, y, 1, h); } q(GOLD[1], 11, y - 2, 2, 5); }
    if (k === 'ji') { for (const s of [-1, 1]) for (let j = 0; j < 8; j++) { const x = 11 + Math.round(Math.abs(j - 5) * 1.1), w = j < 2 ? 2 : 4; q(K0, x - 1, y + s * (2 + j) - 1, w + 2, 3); } for (const s of [-1, 1]) for (let j = 0; j < 8; j++) { const x = 11 + Math.round(Math.abs(j - 5) * 1.1), w = j < 2 ? 2 : 4; q(C[1], x, y + s * (2 + j), w, 1); q('#ffffff', x, y + s * (2 + j), 1, 1); } q(GOLD[1], 20, y - 2, 3, 5); q(GOLD[0], 20, y - 2, 3, 1); }
    if (k === 'flag') { for (let x = 0; x < 20; x++) { const h = Math.round(9 - x * 0.3 + Math.sin(x * 0.7) * 1.2); q(K0, 16 + x, y + 2, 1, h + 1); q(x % 5 ? C[1] : C[2], 16 + x, y + 2, 1, h); } q(C[0], 17, y + 3, 17, 1); q(GOLD[1], 22, y + 5, 4, 3); }
  });
  // 從地上冒出來的珊瑚
  const coral = (C, k) => rim(`coral${k & 1}${C.join('')}`, 17, 31, ink(C), (q) => { const B = k & 1 ? [[8, 30, 7, 17, 4], [7, 18, 10, 5, 3], [7, 20, 2, 11, 3], [9, 14, 14, 8, 2], [2, 11, 1, 6, 2], [10, 6, 10, 0, 1]] : [[8, 30, 9, 16, 4], [9, 17, 6, 4, 3], [9, 19, 14, 10, 3], [8, 22, 2, 16, 2], [14, 10, 15, 4, 2], [6, 5, 7, 0, 1]]; for (const [a, b, c, d, w] of B) seam(q, C[1], a, b, c, d, w); for (const [a, b, c, d, w] of B) { seam(q, C[0], a - (w >> 1), b, c - (w >> 1), d, 1); if (w > 2) seam(q, C[2], a + (w >> 1), b, c + (w >> 1), d, 1); } });
  // 鬼臉、音符、五角星、桂花、茶籽
  const ghost = (C) => of('ghost', ['...oooo...........', '..oaaaaoo.........', '.oaaaaaabo........', 'oaaaaaaabbo.......', 'okkakkaabbbo......', 'okkakkaaabbboo....', 'oaaaaaaabbbbbboo..', 'oakkkaaabbbbbbbcoo', '.okkkaabbbbbcccco.', '.oakaabbbbbcooco..', '..oaabbbbco..oo...', '...oobbcoco.......', '.....ooo.oo.......'], C, false, { k: ink(C) });
  const note = (C, k) => of('note' + (k & 1), k & 1 ? ['..ooooooo', '..oaaaaao', '..oaoooao', '..oao.oao', '.ooao.oao', 'oaaaoooao', 'obbooaaao', '.oo.obboo', '.....oo..'] : ['....ooo.', '....oao.', '....oaao', '....oaoo', '.oooao..', 'oaaaao..', 'oabbbo..', '.oooo...'], C);
  const star5 = (C) => of('star5', ['......o', '.....oa', '.....oa', 'oooooaa', 'oaaaaaa', '.oaaaab', '..oaabb', '.oaabbb', '.oabboo', 'oabbo..', 'ooo....'], C, true);
  const osm = (C, k) => of('osm' + (k & 1), k & 1 ? ['..ooo..', '..oao..', 'oooaooo', 'oaacbbo', 'ooobooo', '..obo..', '..ooo..'] : ['.oo.oo.', 'oaooabo', 'oaacabo', '.ooboo.', 'oaacbbo', 'oaoobbo', '.oo.oo.'], C);
  const tea = () => rows('m46-tea', ['.ooo.', 'oabbo', 'obbco', 'obcco', '.ooo.'], { o: '#2c1810', a: '#c88c58', b: '#8c5430', c: '#5c3420' });
  // 一團煙：三階明暗的雲
  const cloud = (C, R, k = 0) => rim(`cloud${R}-${k % 3}${C.join('')}`, R * 2 + 4, Math.round(R * 1.5) + 3, C[3] || dim(C[2], 0.75), (q, o) => { const B = [[0, 0, 1], [-0.52, 0.16, 0.66], [0.55, 0.2, 0.6], [k % 3 === 1 ? 0.2 : -0.16, -0.24, 0.7]], cx = R + 2, cy = Math.round(R * 0.78) + 1; for (const [c, dx, dy, z] of [[C[2], 0, 0.1, 1], [C[1], -0.05, -0.02, 0.92], [C[0], -0.22, -0.2, 0.56]]) for (const [x, y, r] of B) FX.disc(o, cx + (x + dx) * R, cy + (y + dy) * R * 0.86, R * r * 0.72 * z, R * r * 0.56 * z, c, 1); o.globalAlpha = 1; });
  // 同一團煙不描邊，畫淡淡的霧用
  const haze = (C, R, k = 0) => pic(key(`haze${R}-${k % 3}`, C), R * 3 + 2, Math.round(R * 1.5) + 2, (q, o) => { const B = [[0, 0, 1], [-0.8, 0.2, 0.62], [0.82, 0.24, 0.56], [k % 3 === 1 ? 0.3 : -0.2, -0.24, 0.7]], cx = Math.round(R * 1.5) + 1, cy = Math.round(R * 0.8) + 1; for (const [c, dx, dy, z] of [[C[2], 0, 0.1, 1], [C[1], -0.04, 0, 0.9], [C[0], -0.2, -0.18, 0.5]]) for (const [x, y, r] of B) FX.disc(o, cx + (x + dx) * R, cy + (y + dy) * R * 0.8, R * r * 0.74 * z, R * r * 0.5 * z, c, 1); o.globalAlpha = 1; });
  // 石頭：T 四階顏色，hot 裂縫裡的光
  const rock = (T, R, sd, hot) => stone(R, sd, 0, T, hot);
  // 蓮花的一瓣（尖端朝上）、帶鉤的毒針（尖端朝左）
  const lotusP = (C) => of('lotusP', ['....o', '...oa', '...oa', '..oaa', '.oaab', '.oabb', 'oaabb', 'oabbb', 'oabbb', 'oabbb', 'obbbc', '.obbc', '.obcc', '..occ', '...oo'], C, true);
  const hook = (C) => of('hook', ['......ooo............', '....ooaao............', '...oaaboooooooooooo..', 'oooaabbbaaaaaaaaaaaoo', 'owaabbbbbbbbbbbbbbbbo', 'oooabbcccccccccccccoo', '...oobcoooooooooooo..', '.....oo..............'], C);

  // 俯衝的鳥頭（尖嘴朝左）、鯉魚（頭朝左）
  const birdh = (C) => rim('birdh' + C.join(''), 31, 20, ink(C), (q, o) => { FX.disc(o, 19, 10, 9, 9, C[2], 1); FX.disc(o, 18, 9, 8, 8, C[1], 1); FX.disc(o, 16, 6, 5, 4, C[0], 1); o.globalAlpha = 1; for (const [x, y, w] of [[25, 2, 5], [26, 6, 5], [27, 10, 4], [26, 14, 5], [24, 17, 5]]) { q(C[2], x - 1, y, w + 1, 3); q(C[1], x - 1, y, w, 2); } for (let i = 0; i < 12; i++) { const h = 1 + Math.round(i * 0.62); q('#e8a038', i, 9 - Math.round(i * 0.36) + (i < 3 ? 2 : 0), 1, h); q('#ffe08a', i, 9 - Math.round(i * 0.36) + (i < 3 ? 2 : 0), 1, Math.max(1, h >> 1)); if (i > 2) q('#9c5c1c', i, 9 - Math.round(i * 0.36) + h, 1, 2); } q('#241418', 13, 6, 4, 4); q('#ffffff', 13, 6, 2, 2); q(ink(C), 11, 4, 7, 2); });
  const carp = (C, k) => rim('carp' + (k & 1) + C.join(''), 34, 19, ink(C), (q, o) => { const B = ['#fff4d8', C[0], C[1], C[2]], w = k & 1 ? 2 : -2; for (const [x0, y0, x1, y1, z] of [[25, 9, 32, 4 + w, 5], [25, 9, 32, 14 + w, 5]]) { seam(q, B[3], x0, y0 + 1, x1, y1 + 1, z); seam(q, B[2], x0, y0, x1, y1, z - 1); } FX.disc(o, 14, 9, 13, 7, B[3], 1); FX.disc(o, 14, 8, 13, 6, B[2], 1); FX.disc(o, 11, 11, 9, 3, B[0], 1); o.globalAlpha = 1; for (let y = 3; y < 10; y += 2) for (let x = 11 + (y & 2); x < 25; x += 4) { q(B[1], x, y, 2, 1); q(B[3], x + 2, y + 1, 1, 1); } q(B[2], 12, 0, 9, 3); q(B[1], 12, 0, 7, 1); q(B[3], 13, 15, 6, 3); q('#1c1018', 5, 6, 3, 3); q('#ffffff', 5, 6, 1, 1); q(B[3], 9, 5, 1, 8); q('#e85040', 1, 10, 3, 1); q(B[1], 0, 12, 3, 1); q(B[1], 1, 14, 3, 1); });
  // 石斧：木柄橫著，斧頭綁在左端、刃口朝下（轉到左邊的時候剛好往下劈）
  const axeS = (T) => pic('m46-axeS' + T.join(''), 48, 33, (q) => {
    q(K0, 2, 5, 46, 6); q(WOOD[1], 3, 6, 44, 4); q(WOOD[0], 3, 6, 44, 1); q(WOOD[2], 3, 9, 44, 1); q(K0, 6, 0, 12, 7); q(T[1], 7, 1, 10, 5); q(T[0], 7, 1, 9, 2);
    for (let y = 0; y < 23; y++) { const v = y / 22, r = 5.5 + Math.pow(v, 1.5) * 7.5, x0 = Math.round(12 - r), w = Math.round(r * 2); q(K0, x0 - 1, 9 + y, w + 2, 1); }
    for (let y = 0; y < 22; y++) { const v = y / 22, r = 5.5 + Math.pow(v, 1.5) * 7.5, x0 = Math.round(12 - r), w = Math.round(r * 2), e = y > 16; q(e ? T[0] : T[1], x0, 9 + y, w, 1); q(T[0], x0, 9 + y, Math.max(2, Math.round(w * 0.28)), 1); q(T[2], x0 + w - 3, 9 + y, 3, 1); if (y === 21) q('#ffffff', x0 + 1, 9 + y, w - 4, 1); } q(K0, 2, 32, 20, 1);
    for (const [x, y, w, h] of [[9, 15, 1, 4], [10, 18, 3, 1], [14, 20, 1, 3], [8, 24, 3, 1], [15, 26, 3, 1], [17, 13, 1, 3]]) q(T[2], x, y, w, h);
    for (const x of [6, 10, 14]) { q(K0, x, 3, 4, 10); q('#e8d098', x, 4, 3, 8); q('#a88850', x + 2, 4, 1, 8); q('#fff0c8', x, 4, 1, 4); } });
  // 背殼：圓的那一面朝左，平的那一面在右
  const shellL = (C) => rim('shellL' + C.join(''), 22, 31, ink(C), (q, o) => { FX.disc(o, 21, 15, 21, 15, C[2], 1); FX.disc(o, 21, 14, 19, 13, C[1], 1); FX.disc(o, 15, 9, 9, 6, C[0], 0.55); o.globalAlpha = 1; for (const [x0, y0, x1, y1] of [[8, 9, 8, 21], [8, 9, 16, 5], [8, 21, 16, 25], [16, 5, 21, 9], [16, 25, 21, 21], [8, 9, 3, 6], [8, 21, 3, 24], [16, 5, 14, 1], [16, 25, 14, 29], [13, 12, 13, 18], [13, 12, 21, 12], [13, 18, 21, 18]]) seam(q, C[2], x0, y0, x1, y1, 1); q(C[0], 10, 10, 1, 9); q('#ffffff', 5, 10, 2, 5); q(C[2], 18, 0, 4, 31); for (let y = 1; y < 30; y += 5) { q(C[1], 18, y, 3, 4); q(C[0], 18, y, 2, 1); } });
  // 蓬蓬的狐尾：根部在右、尾尖朝左，毛一撮一撮，尾尖換成霞光的顏色
  const ftail = (F, C) => rim('ftail' + F.join('') + C[1], 58, 31, dim(F[2], 0.45), (q) => {
    const cy = (x) => 16 - sin(x / 57 * PI * 1.15 - 0.3) * 4, hw = (x) => x < 21 ? 0.6 + 9.6 * Math.pow(x / 21, 0.7) : 1.8 + 8.4 * Math.pow(Math.max(0, 1 - (x - 21) / 36), 1.15), tip = (y) => 14 + Math.abs((y * 3) % 8 - 4);
    for (let x = 0; x < 58; x++) { const c = cy(x), r = hw(x), k = Math.min(1, r / 5), a = Math.round(c - r - (1 - (x + 4) % 10 / 10) * 2.6 * k), b = Math.round(c + r + (1 - x % 9 / 9) * 3 * k), n = b - a + 1; for (let y = a; y <= b; y++) { const v = (y - a) / n, T = x < tip(y) ? ['#ffffff', C[0], C[1]] : F; q(v < 0.3 - (x % 5 === 2 ? 0.08 : 0) ? T[0] : v < 0.74 + (x % 4 === 1 ? 0.07 : 0) ? T[1] : T[2], x, y, 1, 1); } }
    for (let i = 0; i < 16; i++) { const x = 17 + Math.round(H(i, 85) * 33), y = Math.round(cy(x) + (H(i, 86) - 0.4) * hw(x) * 1.1), L = 3 + i % 3; for (let j = 0; j < L; j++) q(i % 2 ? F[0] : F[2], x + j, y + (j >> 1), 1, 1); } });


  // ---------- 共用的動作 ----------
  const pop = (e, t, n) => Mfx39.pop(e, t, n);
  const fire = (g, x, y, w, h, T, C, a) => Ult201.flame(g, x, y, w, h, T, C[1], C[2], C[0], a);
  // 打中的那一下：短短的光往外放
  const smack = (g, x, y, q, C, S = 1) => { if (q <= 0 || q >= 1) return; const a = 1 - q; LIT(g, () => { for (let i = 0; i < 8; i++) { const t = i * PI / 4 + 0.39, r0 = (4 + q * 9) * S, r1 = r0 + (7 - q * 5) * S; FX.line(g, x + cos(t) * r0, y + sin(t) * r0, x + cos(t) * r1, y + sin(t) * r1, i % 2 ? 1 : 2, i % 2 ? C[1] : C[0], a); } if (q < 0.35) FX.star(g, x, y, (6 + q * 14) * S, '#ffffff', 1 - q / 0.35, 4); }); };
  const floor = (g, x, q, c, r = 24) => { if (q > 0 && q < 1) FX.ring(g, x, GY, 5 + OUT(q) * r, 2.2 * (1 - q) + 0.5, c, 1 - q, 0.24); };
  // 碎片往上彈，再掉到地上
  const chips = (g, x, y, q, n, cols, sd, w = 20, up = 22) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const s = i % 3 ? 2 : 3; P(g, x + (H(i + sd, 11) - 0.5) * 2 * w * OUT(q), Math.min(GY - s + 1, y - sin(Math.min(1, q * 1.2) * PI) * up * (0.45 + H(i + sd, 12) * 0.7) + q * q * (GY - y)), s, s, cols[i % cols.length], 1 - IN(q)); } };
  const nick = (g, x, y, q, an, L, c) => { if (q <= 0 || q >= 1) return; const a = 1 - q, k = OUT(Math.min(1, q * 3)), dx = cos(an) * L, dy = sin(an) * L; LIT(g, () => { FX.line(g, x - dx, y - dy, lerp(x - dx, x + dx, k), lerp(y - dy, y + dy, k), 2, c, 0.8 * a); FX.line(g, x - dx * 0.7, y - dy * 0.7, lerp(x - dx * 0.7, x + dx * 0.7, k), lerp(y - dy * 0.7, y + dy * 0.7, k), 1, '#ffffff', a); }); };
  const dustUp = (g, x, q, C, n = 5, w = 22, R = 5) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, r = R - (i % 3); put(g, cloud(C, r, i), x + d * OUT(q) * w * (0.35 + H(i, 41) * 0.65), GY - 3 - H(i, 42) * 5 - q * 6, (1 - q) * 0.9); } };
  const DUST = ['#e8d8b8', '#b8a080', '#7c6850'];
  // 腳邊燒起來的火：中間高、兩邊矮
  const BURN = [[-15, 5, 17], [14, 5, 19], [-8, 6, 27], [8, 6, 25], [0, 7, 36]];
  const burn = (g, x, q, T, C, S = 1, n = 5) => {
    if (q <= 0 || q >= 1) return; const env = sin(Math.pow(q, 0.62) * PI); LIT(g, () => FX.glow(g, x, GY - 12, 24 * S, C[1], 0.45 * env));
    for (let i = 5 - n; i < 5; i++) { const [dx, w, h] = BURN[i]; fire(g, x + dx * S * (0.7 + q * 0.4), GY + 1, w, h * S * env * (0.86 + 0.14 * sin(T * 1.7 + i * 2)), T + i * 1.7, C, 0.92); }
    for (let i = 0; i < 8; i++) { const v = fr(q * 1.5 + H(i, 21)); P(g, x + (H(i, 22) - 0.5) * 34 * S + sin(v * 8 + i) * 3, GY - 6 - v * 44 * S, i % 3 ? 1 : 2, 2, i % 2 ? C[0] : C[1], (1 - v) * env); }
  };
  // 三層顏色的火球
  const ball = (g, x, y, r, C, a = 1) => { FX.disc(g, x, y, r + 1, r + 1, C[2], a); FX.disc(g, x, y, r, r, C[1], a); FX.disc(g, x - r * 0.2, y - r * 0.2, r * 0.55, r * 0.55, C[0], a); };
  // 一條粗細會變的帶子（火尾巴、毒液、觸鬚、樹枝）：點和點中間補滿才連得起來；先畫全部的外圈，再畫中間和芯
  const fill = (L) => { const O = []; L.forEach(([x, y, r], i) => { if (!i) { O.push([x, y, r]); return; } const [a, b, c] = L[i - 1], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / Math.max(1, Math.min(r, c) * 0.8))); for (let k = 1; k <= n; k++) O.push([lerp(a, x, k / n), lerp(b, y, k / n), lerp(c, r, k / n)]); }); return O; };
  const trail = (g, L0, C, a = 1) => { const L = fill(L0); for (const [x, y, r] of L) FX.disc(g, x, y, r + 1, r + 1, C[2], a); for (const [x, y, r] of L) FX.disc(g, x, y, r, r, C[1], a); for (const [x, y, r] of L) if (r > 1.7) FX.disc(g, x - r * 0.15, y - r * 0.15, r * 0.5, r * 0.5, C[0], a); };
  // 一格一格往前捲的亂數：火舌、光束的邊用
  const nz = (v, k = 0) => { const i = Math.floor(v), u = v - i, s = u * u * (3 - 2 * u); return lerp(H(i, 70 + k), H(i + 1, 70 + k), s); };
  // 從嘴裡噴出去的火：越遠越寬，上下兩邊是往前捲的火舌，芯在前半段最亮
  const jet = (g, x0, y0, x1, y1, len, off, T, C, w) => {
    const D = Math.abs(x1 - x0), N = Math.max(2, Math.round(D / 2)), at = (s) => [lerp(x0, x1, s), lerp(y0, y1, s) - sin(s * PI) * 5 + sin(s * 7 - T * 0.5) * s * 2.5];
    for (let i = 0; i < 9; i++) { const s = fr(i / 9 + T * 0.03); if (s > len - 0.04 || s < off || s < 0.16) continue; const [x, y] = at(s), k = Math.min(1, (len - s) * 6); fire(g, x + 3, y + w * 0.35 * s, Math.round(3 + s * 4), (7 + w * 1.5 * s * (0.8 + H(i, 73) * 0.5)) * k, T + i * 2, C, 1); }
    for (const [k, c] of [[0, C[2]], [1, C[1]], [2, C[0]]]) for (let i = 0; i <= N; i++) {
      const s = i / N; if (s > len || s < off) continue; const [x, y] = at(s), b = 0.86 * w * (0.22 + 0.78 * Math.pow(s, 0.8)) * Math.min(1, (len - s) * 7 + 0.35) * Math.min(1, (s - off) * 9 + (off ? 0.2 : 1)), u = nz(s * 17 - T * 0.7, 1), d = nz(s * 13 - T * 0.6, 2);
      const up = b * (0.55 + u * 0.95), dn = b * (0.5 + d * 0.5), z = k === 0 ? 1 : k === 1 ? 0.74 : 0.36 * (1 - seg(s, 0.45, 0.95)); if (z < 0.05) continue; P(g, x - 1, Math.min(172, y - up * z - (k ? 0 : 1)), 2, (up + dn) * z + (k ? 0 : 2), c, 1);
    }
    for (let i = 0; i < 9; i++) { const s = fr(i / 9 + T * 0.09); if (s > len || s < off || s < 0.2) continue; const [x, y] = at(s); P(g, x, y - w * (0.9 + H(i, 74) * 0.9), i % 3 ? 2 : 1, i % 3 ? 2 : 3, i % 2 ? C[0] : C[1], 1); }
  };
  // 從 (x0,y0) 朝 (x,y) 飛的時候要轉幾度（小圖原本朝左）
  const dir = (x0, y0, x, y) => Math.atan2(y0 - y, x0 - x);
  // 長兵器刺出去：(x,y) 是尖端；an 是方向
  const thrust = (g, k, C, x, y, an, a, L = 66) => { const s = rot('pole' + k + L + C.join(''), pole(k, C, L), an, 48), r = L / 2 - 1; put(g, s, x + cos(an) * r, y + sin(an) * r, a); };

  // 藤、菌絲：從地上鑽出來，一圈一圈往上纏。繞到背後的半圈暗、中間被身體擋住；前面的半圈亮
  const vines = (g, e, p, my) => {
    const t = e.tp, C = e.C, f = e.from, up = OUT(seg(p, 0, 0.3)) * (1 - seg(p, 0.76, 0.95)), N = 54, W = my ? 1 : 3, k0 = ink(C), sd = e.seed % 6; if (up <= 0) return;
    const at = (v) => { const an = v * PI * 6.4 + sd; return [t.x + sin(an) * (14 - v * 3), GY + 1 - v * 40 + cos(an) * 3, cos(an)]; }, n = Math.round(N * up);
    for (const front of [false, true]) for (const k of front && !my ? [0, 1, 2] : [0, 1]) for (let i = 1; i <= n; i++) { const A = at((i - 1) / N), B = at(i / N); if (B[2] > 0 !== front || (!front && Math.abs(B[0] - t.x) < 9)) continue; FX.line(g, A[0], A[1] - (k === 2 ? 1 : 0), B[0], B[1] - (k === 2 ? 1 : 0), k === 0 ? W + 2 : k === 1 ? W : 1, k === 0 ? k0 : k === 2 ? C[0] : front ? C[1] : C[2], 1); }
    for (let i = 4; i <= n; i += 5) { const z = at(i / N), d = z[0] > t.x ? 1 : -1; if (z[2] < 0) continue; if (my) { FX.disc(g, z[0], z[1], 2, 2, k0, 1); P(g, z[0] - 1, z[1] - 1, 2, 2, C[0], 1); } else if (i % 2) { P(g, z[0] + d * 2, z[1] - 4, 3, 3, k0, 1); P(g, z[0] + d * 2, z[1] - 4, 1, 2, C[0], 1); } else put(g, rot('leaf' + C.join(''), leaf(C), d > 0 ? 2.6 : 0.5), z[0] + d * 5, z[1] - 3, 1); }
    if (e.sub === 'drain') { e.own = 1; suck(g, e, p, [f.x, f.y], C, 0.34); }
    dustUp(g, t.x, seg(p, 0.02, 0.5), DUST, 4, 16, 4); smack(g, t.x, t.y, seg(p, 0.3, 0.52), C, 0.9); if (p > 0.28) pop(e, t, 6);
  };

  // ---------- 舊有的種類重畫 ----------
  Object.assign(MD39, {
    // 火：飛過去的火球、從嘴裡噴的火、飄過去的鬼火、狐狸尾巴一樣的火、紅蓮
    flame(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, S = Math.min(1.3, 0.85 + e.S * 0.2), T = p * 22 + e.seed, x = t.x, sub = e.sub;
      if (sub === 'stream') {
        const off = seg(p, 0.54, 0.74), len = Math.min(1, p * 5.5); if (off < 1) { LIT(g, () => { FX.glow(g, f.x, f.y, 9, C[1], 0.6 * (1 - off)); FX.glow(g, lerp(f.x, x, 0.7), lerp(f.y, t.y, 0.7), 20, C[1], 0.3 * (1 - off)); }); jet(g, f.x, f.y, x - 2, t.y + 3, len, off, T, C, 9 * S); }
        burn(g, x, seg(p, 0.18, 0.95), T, C, S * 0.85); if (p > 0.18) pop(e, t, 8); return;
      }
      if (sub === 'wisp') {
        for (let i = 0; i < 5; i++) { const u = OUT(seg(p, i * 0.02, 0.2 + i * 0.03)), an = i * 2 * PI / 5 + p * 9, r = lerp(21, 3, IN(seg(p, 0.26, 0.46))), [X, Y] = bez([f.x, f.y], [(f.x + x) / 2, f.y - 30 + i * 13], [x + cos(an) * r, t.y - 2 + sin(an) * r * 0.62], u); if (p < 0.46) { LIT(g, () => FX.glow(g, X, Y, 6, C[1], 0.35)); fire(g, X, Y + 6, 3, 12, T + i, C, 1); } }
        burn(g, x, seg(p, 0.4, 1), T, C, S * 0.9); if (p > 0.24) pop(e, t, 7); return;
      }
      if (sub === 'fox') {   // 三條尾巴一樣的火從地上甩起來，往中間包
        const q = seg(p, 0.06, 1), env = sin(Math.pow(q, 0.6) * PI); if (env <= 0) return; LIT(g, () => FX.glow(g, x, t.y, 22 * S, C[1], 0.4 * env));
        for (const d of [-1, 1, 0]) for (let k = 0; k < 7; k++) { const v = k / 6, b = sin(v * PI * 0.9) * 17 * d * (1.1 - q * 0.45), X = x + d * 4 + b + sin(T * 0.6 + v * 4 + d) * v * 3, Y = GY + 1 - v * (d ? 32 : 40) * S * env; fire(g, X, Y, Math.round(6 - v * 3.6), (15 - v * 7) * env, T + k + d * 3, C, 0.95); }
        for (let i = 0; i < 7; i++) { const v = fr(q * 1.3 + H(i, 24)); P(g, x + (H(i, 25) - 0.5) * 40, GY - v * 50, 2, 2, i % 2 ? C[0] : C[1], (1 - v) * env); } if (p > 0.16) pop(e, t, 7); return;
      }
      if (sub === 'lotus') {   // 腳下開出一朵火做的蓮花
        const q = seg(p, 0.04, 1), up = OUT(seg(q, 0, 0.3)), a = 1 - seg(q, 0.72, 1), L = [-1.35, 1.35, -0.95, 0.95, -0.5, 0.5, 0]; burn(g, x, seg(p, 0.16, 0.92), T, C, S * 0.95, 3);
        if (a > 0) for (const [i, d] of L.entries()) { const r = (11 + (i > 3 ? 3 : 0)) * up; if (up > 0.15) put(g, rot('lotus' + C.join(''), lotusP(C), d, 24), x + sin(d) * r * 1.25, GY - 3 - cos(d) * r, a * Math.min(1, up * 1.6)); }
        floor(g, x, seg(p, 0.1, 0.7), C[1], 30); if (p > 0.18) pop(e, t, 8); return;
      }
      const q = seg(p, 0, 0.2); if (q < 1) { const L = []; for (let i = 7; i >= 0; i--) { const u = q - i * 0.045; if (u > -0.02) L.push([lerp(f.x, x, Math.max(0, u)), lerp(f.y, t.y + 4, Math.max(0, u)) - sin(Math.max(0, u) * PI) * 10 + (i ? sin(T * 3 + i * 2) * 1.2 : 0), (5 - i * 0.58) * S]); } trail(g, L, C); }
      burn(g, x, seg(p, 0.18, 0.95), T, C, S); smack(g, x, t.y + 6, seg(p, 0.18, 0.42), C, S); floor(g, x, seg(p, 0.18, 0.62), C[1], 28); if (p > 0.18) pop(e, t, 9);
    },
    // 落石：水晶、熔岩、礦石從頭上砸下來；拳頭、船錨、馬蹄各走各的
    rock(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, S = Math.min(1.3, 0.85 + e.S * 0.2), sub = e.sub, sd = e.seed | 0, T4 = sub === 'magma' ? ['#a07058', '#68443a', '#442a28', '#2a1a1c'] : [C[0], C[1], dim(C[1], 0.68), C[2]];
      if (sub === 'jade' || sub === 'fist' || sub === 'ice') {   // 一記大拳頭從右邊打過來
        const T = [C[0], C[1], C[2]], q = seg(p, 0, 0.2), b = seg(p, 0.2, 0.3), out = seg(p, 0.5, 0.72), x = q < 1 ? lerp(Math.min(f.x + 6, t.x + 110), t.x + 17, q * q) : t.x + 17 - sin(b * PI) * 3 + out * 16, y = lerp(f.y - 2, t.y - 1, OUT(q));
        if (q < 1) for (let i = 0; i < 4; i++) P(g, x + 16 + i * 2, y - 7 + i * 4, 12 + H(i, 3) * 16, 1, C[0], 0.7 * q); if (out < 1) put(g, fist(sub, T), x, y, 1 - out);
        smack(g, t.x + 2, y, seg(p, 0.2, 0.52), C, 1.25 * S); chips(g, t.x, t.y, seg(p, 0.2, 0.9), 9, [C[0], C[1], C[2]], sd, 24, 20); floor(g, t.x, seg(p, 0.2, 0.7), C[1], 28);
        if (sub === 'ice') for (const [i, dx, h, w] of [[0, -11, 20, 9], [1, 11, 24, 9], [2, 0, 33, 13]]) { const k = OUT(seg(p, 0.24 + i * 0.03, 0.4 + i * 0.03)), a = 1 - seg(p, 0.78, 0.96); if (k > 0 && a > 0) { const c = spike(C, h, w), n = Math.round(c.height * k); g.globalAlpha = a; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x + dx - c.width / 2), GY + 1 - n, c.width, n); } }
        if (p >= 0.2) pop(e, t, 10); return;
      }
      if (sub === 'anchor') {   // 生鏽的錨甩一個大弧砸在地上
        const q = seg(p, 0, 0.24), u = q * q, [x, y] = bez([f.x, f.y - 20], [t.x + 46, t.y - 78], [t.x + 1, GY - 14], u), a = 1 - seg(p, 0.72, 0.94), an = lerp(-1.5, 0.12, u);
        const cx0 = x + sin(an) * 15, cy0 = y - cos(an) * 15, N = Math.max(3, Math.round(Math.hypot(f.x + 4 - cx0, f.y - 8 - cy0) / 6)), lk = dir(f.x + 4, f.y - 8, cx0, cy0); for (const k of [1, 0]) for (let i = 0; i < N; i++) { if ((i & 1) !== k) continue; const v = i / N; put(g, rot('link' + k + C.join(''), link(C, i), lk, 16), lerp(cx0, f.x + 4, v), lerp(cy0, f.y - 8, v) + sin(v * PI) * 9 * seg(p, 0.24, 0.4), a); }
        put(g, rot('anchor' + C.join(''), anchor(C), an, 32), x, y, a); smack(g, t.x, t.y + 8, seg(p, 0.24, 0.5), C, S * 1.2); dustUp(g, t.x, seg(p, 0.24, 0.8), DUST, 6, 28); chips(g, t.x, GY - 4, seg(p, 0.24, 0.86), 8, ['#a8603c', C[1], C[2]], sd, 26, 24); if (p >= 0.24) pop(e, t, 9); return;
      }
      if (sub === 'hoof' || sub === 'firehoof') {   // 兩隻鐵蹄一前一後踩下來，火馬的蹄子踩過的地方燒起來
        for (const [i, dx] of [[0, -7], [1, 8]]) { const at = 0.16 + i * 0.16, q = seg(p, at - 0.15, at), up = seg(p, at + 0.06, at + 0.2); if (q > 0 && up < 1) put(g, hoof(sub === 'hoof' ? ['#d0805c', '#983c2c', '#4c1a18'] : ['#6878ac', '#343c64', '#181c34']), t.x + dx + 3 + (1 - q) * 26, lerp(t.y - 86, t.y - 20, q * q) - up * 24, 1 - up); smack(g, t.x + dx, t.y - 8, seg(p, at, at + 0.22), C, S * 0.9); if (sub === 'hoof') dustUp(g, t.x + dx, seg(p, at, at + 0.5), DUST, 4, 20); else burn(g, t.x + dx, seg(p, at, at + 0.62), p * 22 + i * 4, C, 0.62, 3); }
        floor(g, t.x, seg(p, 0.16, 0.6), C[1], 28); if (p >= 0.16) pop(e, t, 8); return;
      }
      const N = e.elite ? 4 : 3, DX = [1, -12, 11, -4];
      for (let i = 0; i < N; i++) {
        const at = 0.2 + i * 0.07, q = seg(p, at - 0.19, at), x = t.x + DX[i] * S, y1 = i ? GY - 8 : t.y - 16;
        if (q > 0 && q < 1) { const y = lerp(t.y - 92, y1, q * q), an = (1 - q) * 3 + i * 2, hh = [21, 15, 17, 13][i], R = [7, 5, 6, 5][i]; put(g, sub === 'crystal' ? rot('crys' + hh + C.join(''), crystal(C, hh), an * 0.4 - 0.3) : rot('rock' + R + (i + sd) % 6 + C[1] + sub, rock(T4, R, i + sd, sub === 'magma' ? C[1] : 0), an), x + (1 - q) * (8 - i * 4), y); for (let k = 1; k < 4; k++) P(g, x + (1 - q) * (8 - i * 4) + k * 2 - 4, y - 12 - k * 5, 1, 7, sub === 'magma' ? C[1] : C[0], 0.5 * q); }
        const v = seg(p, at, at + 0.5); chips(g, x, y1 + 2, v, 6, sub === 'crystal' ? ['#ffffff', C[0], C[1]] : [C[0], C[1], C[2]], sd + i * 9, 20, 20); if (sub === 'magma') burn(g, x, v, p * 22 + i * 3, C, 0.5, 3); smack(g, x, y1 + 2, seg(p, at, at + 0.2), C, S * 0.8);
      }
      dustUp(g, t.x, seg(p, 0.24, 0.85), sub === 'crystal' ? [C[0], C[1], C[2]] : DUST, 5, 26); floor(g, t.x, seg(p, 0.2, 0.7), C[1], 30); if (p >= 0.2) pop(e, t, 9);
    },
    // 飛刃：竹葉、花瓣、羽毛、碎鏡、血蝠、小劍、面具，一片一片各飛各的
    flurry(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, N = e.elite ? 9 : 7, soft = sub === 'petal' || sub === 'leaf', ck = C.join('');
      for (let i = 0; i < N; i++) {
        const st = i * 0.04, q = seg(p, st, st + 0.26); if (q <= 0) continue;
        const A = [f.x + (H(i, 31) - 0.5) * 14, f.y + (H(i, 32) - 0.5) * 18], Z = [t.x + (H(i, 33) - 0.5) * 20, t.y - 13 + H(i, 34) * 26], M = [(A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2 + (i % 2 ? 1 : -1) * (8 + H(i, 35) * (soft || sub === 'wing' ? 24 : 12))];
        const at = (u) => { const b = bez(A, M, Z, u); if (soft) b[1] += sin(u * 8 + i * 2) * 3; return b; }, pic1 = (u, an) => sub === 'petal' ? rot('petal' + ck, petal(C), u * 9 + i, 12) : sub === 'leaf' ? rot('leaf' + ck, leaf(C), an + sin(u * 9 + i) * 0.5) : sub === 'feather' ? rot('feather' + ck, feather(C), an) : sub === 'wing' ? bat(C, Math.floor(u * 9 + i)) : sub === 'mask' ? thin('m46-face' + i % 4, face(i), Math.abs(cos(u * 7 + i)) * 11 + 1) : sub === 'mirror' ? rot('shard' + i % 3 + ck, shard(C, i), u * 11 + i, 12) : rot((sub === 'broken' ? 'broken' + (i & 1) : 'sword0') + ck, sub === 'broken' ? broken(C, i) : sword(C), an, 48);
        if (q < 1) {
          const [x, y] = at(q), [x0, y0] = at(Math.max(0, q - 0.06)), an = dir(x0, y0, x, y); if (sub === 'blade' || sub === 'broken' || sub === 'feather') LIT(g, () => { const [x2, y2] = at(Math.max(0, q - 0.2)); FX.line(g, x2, y2, x, y, 1, C[1], 0.7); });
          for (const [d, a] of [[0.12, 0.2], [0.06, 0.4], [0, 1]]) if (q - d > 0) { const [X, Y] = at(q - d); put(g, pic1(q - d, an), X, Y, a); }
        } else { const v = seg(p, st + 0.26, st + 0.66); if (!e.miss) nick(g, Z[0], Z[1], seg(p, st + 0.26, st + 0.48), 2.2 + H(i, 36) * 1.2 - 0.6, 6, C[1]); if (v < 1) put(g, pic1(1 + v * 0.5, sub === 'feather' ? 1.3 : 0), Z[0] - v * (4 + i % 3 * 4), Math.min(GY - 2, Z[1] + v * v * 26 - sin(v * PI) * 5), (1 - v) * (sub === 'blade' || sub === 'broken' ? 0.5 : 0.95)); }
      }
      if (p > 0.26) pop(e, t, 6);
    },
    // 冰：霜粉、冰瓣、冰柱
    frost(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, S = Math.min(1.3, 0.85 + e.S * 0.2), ck = C.join(''), sub = e.sub, FR = ['#ffffff', C[0], C[1]];
      if (sub === 'petal') {   // 冰做的蓮瓣繞著人轉兩圈，再往外散
        const a = 1 - seg(p, 0.7, 0.95), sp = OUT(seg(p, 0, 0.24)), r = lerp(17, 30, seg(p, 0.62, 0.95)) * S, N = 9;
        for (let i = 0; i < N; i++) { const an = i * 2 * PI / N + p * 9, X = lerp(f.x, t.x + cos(an) * r, sp), Y = lerp(f.y, t.y + 2 + sin(an) * r * 0.5 - (i % 3) * 7 + 5, sp), back = sin(an) < -0.2; put(g, rot('ipetal' + ck, lotusP([C[0], C[1], C[2]]), an + PI / 2, 16), X, Y, a * (back ? 0.55 : 1)); }
        for (let i = 0; i < 8; i++) { const v = fr(p * 1.4 + H(i, 44)); P(g, t.x + (H(i, 45) - 0.5) * 44, t.y - 24 + v * 44, 2, 2, i % 2 ? '#ffffff' : C[0], sin(v * PI) * a); } floor(g, t.x, seg(p, 0.22, 0.75), C[1], 28); if (p > 0.24) pop(e, t, 8); return;
      }
      if (sub === 'spike') {   // 一排冰柱從地上竄出來
        for (const [i, dx, h, w] of [[0, 14, 22, 9], [1, -14, 24, 9], [2, 7, 30, 11], [3, -6, 37, 13]]) { const k = OUT(seg(p, 0.04 + i * 0.04, 0.17 + i * 0.04)), b = seg(p, 0.66, 0.86); if (k > 0 && b < 1) { const c = spike(C, h, w), n = Math.round(c.height * k * (1 - b)); if (n > 0) { g.globalAlpha = 1; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x + dx - c.width / 2), GY + 2 - n, c.width, n); } } }
        for (let i = 0; i < 6; i++) { const v = seg(p, 0.12 + i * 0.05, 0.72 + i * 0.05); if (v > 0 && v < 1) put(g, flake(C, i), t.x + (H(i, 49) - 0.5) * 48 * OUT(v), t.y + 8 - sin(v * PI) * 26, 1 - v); } chips(g, t.x, GY - 6, seg(p, 0.1, 0.7), 9, ['#ffffff', C[0], C[1]], e.seed | 0, 26, 24); smack(g, t.x, t.y, seg(p, 0.18, 0.42), C, S); floor(g, t.x, seg(p, 0.1, 0.7), C[1], 28); if (p > 0.18) pop(e, t, 8); return;
      }
      const u = OUT(seg(p, 0, 0.26)), a = 1 - seg(p, 0.66, 0.95);
      for (let i = 0; i < 6; i++) { const k = CL(u * 1.3 - i * 0.05), X = lerp(f.x, t.x + (i - 2.5) * 8, k), Y = lerp(f.y, t.y + 9 - H(i, 47) * 20, k); put(g, haze(FR, 6 + i % 3 * 2, i), X, Y - p * 6, a * 0.42 * Math.min(1, p * 8)); }
      for (let i = 0; i < 7; i++) { const k = CL(u * 1.3 - H(i, 48) * 0.25), X = lerp(f.x, t.x + (H(i, 49) - 0.5) * 40, k) + sin(p * 9 + i) * 3, Y = lerp(f.y, t.y - 18 + H(i, 50) * 30, k) + p * 10; put(g, flake(C, i), X, Y, a); }
      for (const [i, dx, h, w] of [[0, -13, 11, 5], [1, 12, 13, 7], [2, -5, 9, 5], [3, 5, 8, 5]]) { const k = OUT(seg(p, 0.28 + i * 0.03, 0.5 + i * 0.03)), b = 1 - seg(p, 0.84, 1); if (k > 0 && b > 0) { const c = spike(C, h, w), n = Math.max(1, Math.round(c.height * k)); g.globalAlpha = b; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x + dx - c.width / 2), GY + 1 - n, c.width, n); } } if (p > 0.24) pop(e, t, 8);
    },
    // 天上掉下來的：燒著的隕石、一顆一顆的星星
    meteor(g, e, p) {
      const t = e.tp, C = e.C, S = Math.min(1.3, 0.85 + e.S * 0.2), ck = C.join(''), sd = e.seed | 0, T = p * 22;
      if (e.sub === 'star') {
        for (const [i, dx, at] of [[0, 0, 0.24], [1, -13, 0.33], [2, 12, 0.4]]) { const q = seg(p, at - 0.24, at), x1 = t.x + dx, y1 = i ? GY - 7 : t.y - 8, x0 = x1 + 52, y0 = y1 - 112; if (q > 0 && q < 1) { const k = q * q * 0.5 + q * 0.5, X = lerp(x0, x1, k), Y = lerp(y0, y1, k); LIT(g, () => { for (let j = 1; j < 9; j++) P(g, X + j * 3.4 + (H(j, 3) - 0.5) * 3, Y - j * 7.3 + (H(j, 4) - 0.5) * 3, j < 4 ? 3 : 2, j < 4 ? 3 : 2, j % 2 ? C[1] : C[0], 1 - j / 9); FX.glow(g, X, Y, 11, C[1], 0.6); }); put(g, star5(C), X, Y); } const v = seg(p, at, at + 0.46); smack(g, x1, y1, seg(p, at, at + 0.26), C, S); if (v > 0 && v < 1) for (let j = 0; j < 7; j++) { const w = j * 2 * PI / 7 + i, r = OUT(v) * 20; FX.star(g, x1 + cos(w) * r, y1 + sin(w) * r * 0.7 + v * v * 8, j % 2 ? 2.4 : 1.4, j % 2 ? C[0] : C[1], 1 - v, 4); } }
        floor(g, t.x, seg(p, 0.24, 0.8), C[1], 30); if (p > 0.24) pop(e, t, 8); return;
      }
      const at = 0.28, q = seg(p, 0, at); if (q < 1) { const k = q * q, X = lerp(t.x + 62, t.x, k), Y = lerp(t.y - 128, t.y - 4, k), L = []; for (let j = 12; j > 0; j--) L.push([X + j * 2.6 + (H(j + Math.floor(T), 5) - 0.5) * 4, Y - j * 5.2, Math.max(0.8, 8 - j * 0.62)]); trail(g, L, C); put(g, rot('mete' + C[2], rock(['#a07860', '#6c4838', '#442c28', '#281a1c'], 8, 3, C[1]), -q * 5), X, Y); }
      const v = seg(p, at, 0.96); burn(g, t.x, v, T, C, S * 0.9); chips(g, t.x, t.y, v, 10, ['#a07860', '#6c4838', C[1]], sd, 30, 28); smack(g, t.x, t.y, seg(p, at, at + 0.3), C, S * 1.5); dustUp(g, t.x, seg(p, at + 0.04, 0.95), ['#c8a890', '#8c6c5c', '#50403c'], 6, 32, 7); floor(g, t.x, seg(p, at, 0.8), C[0], 36); if (p > at) pop(e, t, 10);
    },
    // 毒：孢子、霧、毒鉤、屍手
    poison(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, a = 1 - seg(p, 0.68, 0.96), u = OUT(seg(p, 0, 0.26));
      if (sub === 'undead') { const q = seg(p, 0.02, 1); Ult201.hands(g, [t], q, 4, C[1], ink(C), C[0]); dustUp(g, t.x, seg(p, 0.04, 0.6), ['#a89878', '#6c5c48', '#40342c'], 4, 20); for (let i = 0; i < 4; i++) { const v = fr(p * 1.2 + i * 0.25); put(g, haze(C, 5, i), t.x + (i - 1.5) * 11, GY - 8 - v * 26, sin(v * PI) * 0.5 * a); } if (p > 0.2) pop(e, t, 7); return; }
      if (sub === 'venom') { e.body = e.body || ['#d098f0', '#8848b8', '#401c60']; MD39.sting(g, e, p); for (let i = 0; i < 4; i++) put(g, haze(C, 6 + i % 2 * 2, i), t.x + cos(i * 1.6 + p * 3) * 11, t.y + 4 + sin(i * 1.6 + p * 3) * 8 - p * 8, seg(p, 0.18, 0.34) * a * 0.5); return; }
      const prism = [[C[0], '#ff88c8', '#a03078'], [C[0], '#70e890', '#208848'], [C[0], '#78c0ff', '#2858a8'], ['#fffce0', '#ffd860', '#a07820']];
      for (let i = 0; i < 9; i++) { const k = CL(u * 1.35 - i * 0.04), an = i * 2 * PI / 9 + p * 2.2, r = 9 + i % 3 * 5, X = lerp(f.x, t.x + cos(an) * r, k), Y = lerp(f.y, t.y + 2 + sin(an) * r * 0.62, k) - p * 7; put(g, haze(sub === 'prism' ? prism[i % 4] : C, 7 + i % 3 * 2, i), X, Y, Math.min(1, p * 9) * a * (sub === 'prism' ? 0.52 : 0.46)); }
      for (let i = 0; i < 9; i++) { const v = fr(p * 1.2 + H(i, 62)), X = t.x + (H(i, 63) - 0.5) * 42 + sin(v * 7 + i) * 3, Y = GY - 4 - v * 46, k = sin(v * PI) * a * seg(p, 0.14, 0.3); if (sub === 'spore' || sub === 'prism') { FX.disc(g, X, Y, 2, 2, ink(C), k); P(g, X - 1, Y - 1, 3, 3, sub === 'prism' ? prism[i % 4][1] : C[1], k); P(g, X - 1, Y - 1, 1, 1, '#ffffff', k); } else P(g, X, Y, 2, 1, C[0], k * 0.8); } if (p > 0.24) pop(e, t, 6);
    },
    // 絲網、鎖鏈、帶刺的藤、菌絲
    web(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, a = 1 - seg(p, 0.76, 0.96), q = seg(p, 0, 0.24); if (a <= 0) return;
      if (sub === 'silk') { const u = OUT(q), x = lerp(f.x, t.x, u), y = lerp(f.y, t.y, u) - sin(u * PI) * 10, R = [6, 10, 14, 19][Math.min(3, Math.floor(u * 4))]; LIT(g, () => { for (const d of [-4, 0, 4]) FX.line(g, f.x, f.y, x, y + d * u, 1, C[1], 0.5 * (1 - seg(p, 0.3, 0.46))); }); put(g, web(C, R), x, y, a); if (q >= 1) { for (const [i, dx, dy] of [[0, -14, -15], [1, 15, -12], [2, -15, 13], [3, 14, 15]]) FX.line(g, t.x + dx * 0.8, t.y + dy * 0.8, t.x + dx * 1.5, t.y + dy * 1.4, 1, i % 2 ? C[0] : C[1], a); smack(g, t.x, t.y, seg(p, 0.24, 0.42), C, 0.9); pop(e, t, 6); } return; }
      if (sub === 'chain') {   // 一條鎖鏈甩過來，在身上繞兩圈拉緊
        const u = OUT(q), n = Math.max(4, Math.round((f.x - t.x - 10) / 7)), pull = seg(p, 0.3, 0.46), loose = seg(p, 0.66, 0.8); for (const k of [1, 0]) for (let i = 0; i < n; i++) { const v = i / n; if ((i & 1) !== k || 1 - v > u || v > 1 - loose) continue; put(g, rot('link' + k + C.join(''), link(C, i), dir(f.x, f.y, t.x, t.y), 16), lerp(t.x + 12, f.x, v), lerp(t.y + 2, f.y, v) + sin(v * PI) * 14 * (1 - pull), a); }
        if (q >= 1) { const r = 17 - pull * 3; for (const y0 of [-6, 6]) for (const k of [1, 0]) for (let i = 0; i < 7; i++) { if ((i & 1) !== k) continue; const an = PI * (0.03 + i * 0.157); put(g, link(C, i), t.x + cos(an) * r, t.y + y0 + sin(an) * 4, a); } smack(g, t.x, t.y, seg(p, 0.3, 0.52), C); pop(e, t, 6); } return;
      }
      if (sub === 'coil') {   // 粗粗的一段身子繞三圈絞緊，鱗片一明一暗
        const on = OUT(seg(p, 0, 0.24)) * (1 - seg(p, 0.66, 0.9)), sq = seg(p, 0.28, 0.42) * (1 - seg(p, 0.6, 0.7)), N = 110, n = Math.round(N * on), at = (v) => { const an = v * PI * 6 + 0.6; return [t.x + sin(an) * (19 - sq * 4), GY - 2 - v * 33 + cos(an) * 3.4, cos(an)]; };
        for (const front of [false, true]) for (const k of [0, 1, 2, 3, 4]) for (let i = 0; i <= n; i++) {   // 深色邊、身子、肚子、背上的亮線、鱗片
          const B = at(i / N); if (B[2] > 0 !== front || (!front && Math.abs(B[0] - t.x) < 10)) continue; const w = Math.round(9 * (0.3 + 0.7 * Math.min(1, (n - i) / 12)) * (0.5 + 0.5 * Math.min(1, i / 10))), x = B[0] - 1, y = B[1] - w / 2;
          if (k === 0) P(g, x - 1, y - 1, 4, w + 2, ink(C), 1); else if (k === 1) P(g, x, y, 2, w, front ? C[1] : C[2], 1); else if (w < 5 || !front) continue; else if (k === 2) P(g, x, y + w - 2, 2, 2, C[2], 1); else if (k === 3) P(g, x, y, 2, 2, C[0], 1); else if (i % 4 === 0) { P(g, x, y + 3, 1, 2, C[2], 1); P(g, x + 1, y + 3, 1, 1, C[0], 1); P(g, x, y + w - 1, 1, 1, C[0], 0.8); } }
        smack(g, t.x, t.y, seg(p, 0.26, 0.5), C, 1.1); for (let i = 0; i < 6; i++) { const v = seg(p, 0.3 + i * 0.03, 0.8 + i * 0.03); if (v > 0 && v < 1) FX.ring(g, t.x + (H(i, 54) - 0.5) * 42, t.y + 4 - v * 30, 1.5 + i % 2, 1, C[0], 1 - v); } if (p > 0.26) pop(e, t, 7); return;
      }
      vines(g, e, p, sub === 'myce');
    },
    // 聲音：一道一道彎弧推過去，鼓震起灰、鐘聲金黃、唱歌帶音符、哭聲帶鬼臉
    sound(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, an0 = Math.atan2(t.y - f.y, t.x - f.x), N = sub === 'drum' ? 3 : 4;
      for (let k = 0; k < N; k++) {   // 一道一道的細弧，越遠越大，粗細從頭到尾一樣，只有兩端收尖
        const q = seg(p, k * 0.09, k * 0.09 + 0.42); if (q <= 0 || q >= 1) continue; const R = 6 + q * 17, x = lerp(f.x, t.x + 2, q) - cos(an0) * R * 0.8, y = lerp(f.y, t.y, q) - sin(an0) * R * 0.8, a = Math.min(1, (1 - q) * 3), n = Math.ceil(R * 1.1), W = 0.86;
        for (const o of [1, 0]) for (const d of sub === 'drum' ? [0, -5] : sub === 'roar' || sub === 'cry' ? [0, -4] : [0]) for (let j = -n; j <= n; j++) { const v = j / n, u = an0 + v * W, r = R + d, th = (Math.abs(v) > 0.86 || d ? 1 : 2) + o * 2; if (r > 2) P(g, x + cos(u) * r - th / 2, y + sin(u) * r - th / 2, th, th, o ? C[2] : d ? C[1] : C[0], a * (o ? 0.85 : 1)); }
      }
      if (sub === 'song' || sub === 'wail') for (let i = 0; i < 4; i++) { const q = seg(p, 0.03 + i * 0.1, 0.5 + i * 0.1); if (q <= 0 || q >= 1) continue; const X = lerp(f.x, t.x + (i - 1.5) * 8, q), Y = lerp(f.y - 6, t.y - 10, q) + sin(q * 9 + i * 2) * 6; put(g, sub === 'song' ? note(C, i) : ghost(C), X, Y, Math.min(1, q * 6, (1 - q) * 5)); }
      for (let i = 0; i < 2; i++) { const v = seg(p, 0.3 + i * 0.14, 0.66 + i * 0.14); if (v > 0 && v < 1) { FX.ring(g, t.x, t.y - 2, 6 + v * 16, 2 * (1 - v) + 0.5, C[i], (1 - v) * 0.9); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) P(g, t.x + s * (13 + j * 3), t.y - 18 + j * 7 + sin(v * 24 + j) * 1.5, 1, 4, C[0], 1 - v); } }
      if (sub === 'cry') for (let i = 0; i < 4; i++) { const v = seg(p, 0.2 + i * 0.06, 0.9 + i * 0.03); if (v > 0 && v < 1) put(g, rot('feather' + C.join(''), feather(C), sin(v * 8 + i * 2) * 0.7 + (i % 2 ? 0.3 : 2.8)), t.x + (i - 1.5) * 12 + sin(v * 8 + i) * 4, t.y - 26 + v * 40, 1 - IN(v)); }
      if (sub === 'drum' || sub === 'bell' || sub === 'roar') dustUp(g, t.x, seg(p, 0.32, 0.86), DUST, 5, 26); if (p > 0.3) pop(e, t, 6);
    },
  });


  // ---------- 水和光 ----------
  // 一道往左捲的浪，先畫好存著：k 0 剛隆起、1～3 越捲越深、4～5 碎掉。浪頂是白沫，浪身的亮線順著浪管彎
  const wv = (C, h, k) => { const W = Math.round(h * 2.5), B = h + 3; return rim(`wv${h}-${k}${C.join('')}`, W, B + 1, ink(C), (q) => {
    const top = h * [0.66, 0.9, 1, 1, 0.84, 0.58][k], cl = [0.1, 0.5, 0.85, 1, 0.8, 0.3][k], cx = h * 0.98, open = cl > 0.25, R = open ? top * 0.31 * Math.min(1, cl + 0.15) : 0, cy = top * 0.5, end = PI * (0.1 + cl * 0.45), th = top * 0.2, L = W - cx - 2, low = Math.min(1, cl * 1.3);
    for (let y = 0; y <= B; y++) for (let x = 0; x < W; x++) {
      const Y = B - y, dx = x - cx, d = Math.hypot(dx, Y - cy), an = Math.atan2(-dx, Y - cy), lip = open && an > -0.5 && an < end && d >= R && d <= R + th * Math.pow(Math.max(0, 1 - Math.max(0, an) / end), 0.55) + 2.5;
      const hb = dx >= 0 ? top * Math.pow(Math.max(0, 1 - dx / L), 1.3) + 1 : Math.max(top * 0.86 * Math.pow(Math.max(0, 1 + dx / (top * 0.96)), 2.1) * (1 - low) + top * 0.22 * Math.pow(Math.max(0, 1 + dx / (top * 0.92)), 1.4) * low, dx > -cx + 2 ? 2.4 + sin(x * 0.9) * 0.8 : 0); if (!lip && (Y > hb || (d < R))) continue;
      const s = lip && Y > hb ? Math.min(R + th * Math.pow(Math.max(0, 1 - Math.max(0, an) / end), 0.55) + 2.5 - d, 9) : hb - Y, fl = (d - R + dx * 0.16 + 40) % 7, foam = s < 1.9 + (H(x >> 1, 76) * 1.6) + (k > 3 ? 2.6 : 0) || (lip && an > end - 0.42 && H(x * 3 + y, 77) > 0.25);
      q(foam ? '#ffffff' : s < 4.2 && dx < L * 0.6 ? C[0] : fl < 1.3 && Y > 4 ? C[0] : fl < 4.4 ? C[1] : mid(C), x, y, 1, 1); if (Y < 3 && !foam) q(C[2], x, y, 1, 1);
    }
    if (k > 0 && k < 5) for (let i = 0; i < 5; i++) { const a = end - 0.1 + i * 0.13, r = R + 1 + (i % 2) * 3; q('#ffffff', Math.round(cx - sin(a) * r) - 1, Math.round(B - cy - cos(a) * r) - 1, 3, 2); q(C[0], Math.round(cx - sin(a) * (r - 2)), Math.round(B - cy - cos(a) * (r - 2)) + 1, 2, 2); }
    if (k > 3) for (let i = 0; i < 12; i++) q(i % 3 ? '#ffffff' : C[0], Math.round(H(i, 78) * W * 0.66), Math.round(B - 2 - H(i, 79) * top * 0.9), 2 + i % 2, 2);
  }); };
  // 水花：水珠往上噴再落下，腳邊一圈白沫
  const splash = (g, x, q, C, S = 1, n = 14) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const d = (H(i, 91) - 0.5) * 2, u = 0.6 + H(i, 92) * 0.6, X = x + d * 30 * S * OUT(q), Y = GY - 2 - sin(Math.min(1, q * 1.15) * PI) * 40 * S * u * (1 - Math.abs(d) * 0.4), z = i % 3 ? 2 : 3; if (Y < GY - 1) { P(g, X - 1, Y - 1, z + 2, z + 3, ink(C), (1 - q) * 0.8); P(g, X, Y, z, z + 1, i % 2 ? '#ffffff' : C[0], 1 - IN(q)); } } for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1; put(g, cloud(['#ffffff', C[0], C[1], C[2]], 6 - i % 3, i), x + d * OUT(q) * 24 * S * (0.3 + H(i, 93) * 0.7), GY - 3 - H(i, 94) * 3, (1 - IN(q)) * 0.95); } floor(g, x, q, C[0], 30 * S); };
  // 浪從 x0 捲到 x1，到了就碎開
  const surge = (g, e, p, x0, x1, h, C, hit = 0.3) => { const u = seg(p, 0, hit), v = seg(p, hit, hit + 0.34); if (v < 1) { const k = u < 1 ? Math.min(3, Math.floor(u * 4.4)) : v < 0.34 ? 4 : 5, c = wv(C, h, k), x = (u < 1 ? lerp(x0, x1, u * (2 - u)) : x1 - v * 20) + h * 0.16; g.globalAlpha = 1 - IN(seg(v, 0.5, 1)); g.drawImage(c, Math.round(x - h * 0.55), GY + 2 - c.height); g.globalAlpha = 1; for (let i = 0; i < 5; i++) { const z = fr(p * 5 + i * 0.2); P(g, x + h * (0.5 + i * 0.25) + z * 6, GY - h * 0.5 * (1 - i / 6) - sin(z * PI) * 9, 2, 2, '#ffffff', (1 - v) * 0.9); } } splash(g, x1 + 2, seg(p, hit - 0.02, hit + 0.58), C, h / 34); return u >= 1; };

  // 光束：一直欄一直欄疊起來，外圈、主色、亮芯，邊緣順著光走的方向一閃一閃；收掉的時候越來越細
  const ray = (g, x0, y0, x1, y1, w, T, C, bend = 0, ph = 0) => { const N = Math.max(2, Math.round(Math.abs(x1 - x0) / 2)); if (w < 0.7) return; for (const [k, c, z] of [[0, C[2], 1], [1, C[1], 0.78], [2, C[0], 0.46], [3, '#ffffff', 0.2]]) { if (k === 3 && w < 4) break; for (let i = 0; i <= N; i++) { const s = i / N, y = lerp(y0, y1, s) + (bend ? sin(s * 7 - T * 0.35 + ph) * bend * sin(s * PI) : 0), pl = Math.pow(Math.max(0, sin(s * 13 - T * 0.8)), 8) * 0.35, r = w * (0.84 + nz(i * 0.45 - T * 1.1, 3) * 0.3 + pl) * z * Math.min(1, 0.4 + i * 0.12) + (k ? 0 : 1); P(g, lerp(x0, x1, s) - 1, y - r, 2, r * 2, c, 1); } } };
  Object.assign(MD39, {
    beam(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, S = Math.min(1.6, e.S), big = !!(e.heavy && e.boss), T = p * 60 + e.seed, aim = seg(p, 0, 0.13), on = seg(p, 0.12, 0.18), th = 1 - IN(seg(p, 0.46, 0.76));
      if (aim < 1) { LIT(g, () => { FX.glow(g, f.x, f.y, (6 + 9 * aim) * S, C[1], 0.7 * aim); for (let i = 0; i < 8; i++) { const an = i * PI / 4 + p * 9, r = (1 - aim) * 20 + 3; P(g, f.x + cos(an) * r, f.y + sin(an) * r, 2, 2, i % 2 ? C[0] : C[1], aim); } }); ball(g, f.x, f.y, 1 + aim * 3 * S, C); }
      if (on > 0 && th > 0) {
        const k = big && t.x < f.x - 10 ? Math.min(1.6, (f.x - 4) / (f.x - t.x)) : on, ex = lerp(f.x, t.x, k), ey = Math.max(10, Math.min(168, lerp(f.y, t.y, k))), w = (big ? 9 : 4.2) * S * th; LIT(g, () => { FX.glow(g, f.x, f.y, (big ? 17 : 10) * S * th, C[1], 0.8); FX.glow(g, ex, ey, (big ? 24 : 15) * S * th, C[1], 0.5); });
        if (sub === 'soul') for (const d of [-7, 0, 7]) ray(g, f.x, f.y + d, ex, ey + d * 0.2, w * 0.5, T + d, C);   // 三隻眼睛三道光，在人身上合起來
        else if (sub === 'xia') { ray(g, f.x, f.y, ex, ey, w * 1.35, T, ['#ffb060', '#ff7898', '#8848b0']); ray(g, f.x, f.y, ex, ey, w * 0.5, T, ['#ffffff', '#fff0b8', '#ffc870']); for (let i = 0; i < 8; i++) { const u = fr(p * 2.6 + i / 8) * on; P(g, lerp(f.x, ex, u), lerp(f.y, ey, u) + sin(u * 9 + i * 2) * (w * 1.4 + 4), 2, 2, ['#ffe0a0', '#ff90b8', '#c890f8'][i % 3], th); } }   // 晚霞的顏色，從外到裡紫、紅、橙、金
        else ray(g, f.x, f.y, ex, ey, w, T, C);
        if (sub === 'pearl') for (let i = 0; i < 6; i++) { const u = fr(p * 2.2 + i / 6) * on, X = lerp(f.x, ex, u), Y = lerp(f.y, ey, u) + sin(u * 14 + i) * (w + 4); FX.disc(g, X, Y, 3, 3, C[2], 1); FX.disc(g, X, Y, 2, 2, i % 2 ? C[1] : '#ffffff', 1); P(g, X - 1, Y - 1, 1, 1, '#ffffff', 1); }
        if (sub === 'cold') for (let i = 0; i < 6; i++) { const u = fr(p * 2 + i / 6) * on; put(g, flake(C, i), lerp(f.x, ex, u), lerp(f.y, ey, u) + sin(u * 11 + i * 2) * (w + 5), th); }
        if (big) for (let j = 0; j < 5; j++) { const u = fr(p * 3.5 + j * 0.2); FX.ring(g, lerp(f.x, ex, u), lerp(f.y, ey, u), 5 + (1 - u) * 12 * S, 2, C[0], 0.85 * th, 1.8); }
        ball(g, f.x, f.y, (big ? 7 : 4) * S * th, C);
      }
      if (on < 1) return; const s = seg(p, 0.18, 0.8); for (const z of [0.18, 0.3, 0.42]) smack(g, t.x, t.y, seg(p, z, z + 0.18), C, (big ? 1.5 : 1) * S); if (s < 1) FX.ring(g, t.x, t.y, 4 + OUT(s) * 18 * S, 2 * (1 - s) + 0.5, C[1], 1 - s); chips(g, t.x, t.y, s, 8, [C[0], C[1], C[2]], e.seed | 0, 24, 20);
      if (sub === 'cold') for (const [i, dx, h, w] of [[0, -11, 15, 7], [1, 11, 18, 7], [2, 1, 24, 9]]) { const k = OUT(seg(p, 0.26 + i * 0.04, 0.44 + i * 0.04)), a = 1 - seg(p, 0.84, 1); if (k > 0 && a > 0) { const c = spike(C, h, w), n = Math.max(1, Math.round(c.height * k)); g.globalAlpha = a; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x + dx - c.width / 2), GY + 1 - n, c.width, n); } }
      if (sub === 'soul' && !e.miss) { const v = seg(p, 0.4, 0.94), u = v * v, [x, y] = bez([t.x, t.y - 6], [(t.x + f.x) / 2, t.y - 40], [f.x, f.y], u); if (v > 0 && v < 1) { for (const [d, a] of [[0.1, 0.35], [0, 1]]) { const [X, Y] = bez([t.x, t.y - 6], [(t.x + f.x) / 2, t.y - 40], [f.x, f.y], Math.max(0, u - d)); put(g, ghost(C), X, Y, a * Math.min(1, v * 6, (1 - v) * 6)); } LIT(g, () => FX.glow(g, x, y, 12, C[1], 0.5)); } } pop(e, t, e.heavy ? 12 : 7);
    },
    // 水：浪頭捲過來拍下、天上的星河倒下來、鯉魚跟著浪跳、吐納是一團一團的玉色霧氣
    water(g, e, p) {
      const f = e.from, t = e.tp, S = Math.min(1.5, e.S), C = e.C, sub = e.sub, sd = e.seed | 0;
      if (sub === 'star') {
        const q = seg(p, 0, 0.24), out = seg(p, 0.56, 0.84), A = [t.x + 92, -14], M = [t.x + 26, t.y - 86], Z = [t.x, GY - 4], N = 92, k0 = dim(C[2], 0.5), at = (v) => bez(A, M, Z, v);
        for (const z of [0, 1, 2]) for (let i = 0; i <= N; i++) { const v = i / N; if (v > q || v < out) continue; const [x, y] = at(v), w = (9 + v * 4 + sin(v * 20 - p * 40) * 1.2 + (nz(i * 0.5 - p * 30, 6) - 0.5) * 3) * S * (1 - out * 0.4); if (z === 0) P(g, x - w / 2 - 1.5, y - 1, w + 3, 3, k0, 1); else if (z === 1) { P(g, x - w / 2, y, w, 2, C[2], 1); P(g, x - w / 2, y, w * 0.3, 2, mid(C), 1); } else if (i % 7 === Math.floor(p * 70) % 7) P(g, x - w / 2 + H(i, 97) * w, y, H(i, 98) > 0.7 ? 2 : 1, 2, '#ffffff', 1); else for (let j = 0; j < 4; j++) { const s = nz(i * 0.22 - p * 26, j + 4), X = x + (j - 1.5) * w * 0.26; if (s > 0.52) P(g, X - 1, y, 2, 2, s > 0.8 ? '#ffffff' : s > 0.66 ? C[0] : C[1], 1); } }
        for (let i = 0; i < 9; i++) { const v = fr(p * 1.9 + i / 9); if (v > q || v < out) continue; const [x, y] = at(v); put(g, star5(['#fffce0', '#ffe080', C[2]]), x + sin(i * 2.4) * 11 * S, y, 1); } if (p > 0.22) { splash(g, t.x, seg(p, 0.22, 0.92), C, S, 16); cats(['#ffffff', '#ffe890', C[1]], t.x, t.y, seg(p, 0.24, 1), g, 10, sd); smack(g, t.x, t.y, seg(p, 0.22, 0.46), C, 1.2 * S); pop(e, t, 9); } return;
      }
      if (sub === 'heal') {   // 吐出去，繞著人轉一圈，再帶著精氣吸回來
        const go = (i) => { const a = seg(p, i * 0.016, 0.3 + i * 0.016), b = seg(p, 0.46 + i * 0.016, 0.82 + i * 0.016); return [a, b]; }; for (let i = 0; i < 11; i++) { const [a, b] = go(i); if (a <= 0 || b >= 1) continue; const an = i * 0.7 + p * 9, Z = [t.x + cos(an) * 17, t.y + 2 + sin(an) * 11], [x, y] = b > 0 ? bez(Z, [(f.x + t.x) / 2, t.y + 26 - i * 3], [f.x, f.y], b * b) : bez([f.x, f.y], [(f.x + t.x) / 2, f.y - 30 + i * 4], Z, OUT(a)); put(g, haze(C, 6 + i % 3 * 2 - Math.round(b * 2), i), x, y, 0.62 * Math.min(1, a * 5) * (b > 0.85 ? (1 - b) / 0.15 : 1)); for (let j = 0; j < 3; j++) { const k = j * 2.1 + i; P(g, x + cos(k + p * 14) * 9, y + sin(k + p * 14) * 6, 3, 1, j % 2 ? '#ffffff' : C[0], 0.9 * Math.min(1, a * 5) * (1 - b)); } if (b > 0 && !e.miss) { P(g, x + 7, y - 2, 3, 3, ink(C), 1); P(g, x + 8, y - 1, 1, 1, '#ffffff', 1); } }
        smack(g, t.x, t.y, seg(p, 0.28, 0.5), C, S); if (p > 0.28) pop(e, t, 7); return;
      }
      const fish = ['#fff0b0', '#f0a838', '#98481c'], BL = sub === 'gold' ? ['#e0f8ff', '#58b0f0', '#1c4c98'] : C, h = Math.round(17 * S) * 2, hit = 0.28, u = seg(p, 0, hit); surge(g, e, p, Math.min(f.x, t.x + 128), t.x + 6, h, BL, hit);
      if (sub === 'gold' || sub === 'wave') {   // 鯉魚踩著浪頭躍出來，從人頭上翻過去（龍門）或一頭撞上去（躍瀑）
        const v = seg(p, 0.04, sub === 'gold' ? 0.62 : hit), b = seg(p, hit, 0.72), at = sub === 'gold' ? (w) => bez([t.x + 96, GY - 8], [t.x + 4, t.y - 104], [t.x - 46, GY - 2], w) : (w) => bez([Math.min(f.x, t.x + 110), t.y - 2], [t.x + 62, t.y - 46], [t.x + 15, t.y - 3], w * w); let [x, y] = at(v), an = 0; const [x0, y0] = at(Math.max(0, v - 0.06)); an = v > 0.06 ? dir(x0, y0, x, y) : 0.6; if (sub === 'wave' && b > 0) { x += OUT(b) * 24; y += -sin(b * PI) * 20 + b * b * 22; an = -b * 2.4; }
        if (v > 0 && (sub === 'gold' ? v < 1 : b < 1)) { for (let i = 1; i < 7; i++) { const [X, Y] = at(Math.max(0, v - i * 0.045)); P(g, X + 8 + (H(i, 95) - 0.5) * 12, Y + (H(i, 96) - 0.5) * 12, 2, 3, i % 2 ? '#ffffff' : sub === 'gold' ? '#ffe080' : BL[0], 1 - i / 7); } put(g, rot('carp' + (Math.floor(p * 30) & 1) + fish.join(''), carp(fish, Math.floor(p * 30)), an, 32), x, y, sub === 'gold' ? Math.min(1, (1 - v) * 7) : 1 - seg(b, 0.7, 1)); }
        if (sub === 'gold') cats(['#ffffff', '#ffe080', '#c87820'], t.x, t.y - 10, seg(p, 0.24, 0.96), g, 11, sd);
      }
      smack(g, t.x, t.y, seg(p, hit, hit + 0.24), BL, 1.2 * S); if (p > hit) pop(e, t, 9);
    },
    // 普通攻擊的波：水裡的妖物捲一道浪，鐘、鼓這些是聲波
    wave(g, e, p) {
      if (!e.wet) { MD39.sound(g, e, p); return; } const t = e.tp, S = Math.min(1.8, e.S), C = e.C, hit = 0.3, done = surge(g, e, p, Math.min(e.from.x + 10, t.x + 140), t.x + 6, Math.round(12 * S) * 2, C, hit); smack(g, t.x, t.y, seg(p, hit, hit + 0.24), C, 0.95 * Math.min(1.5, S)); if (done) pop(e, t, 6);
    },
  });


  // ---------- 近身的幾種：普通攻擊和有名字的招式都用 ----------
  // 彎彎的一道痕：中間粗、兩頭尖，深色邊、主色、亮面。n 劃到哪裡；收掉的時候越來越細，不是變淡
  const cut = (g, x0, y0, x1, y1, bend, w, n, C) => { if (n <= 0 || w < 0.6) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, N = Math.ceil(L / 1.2), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (const [d, c, o] of [[2, ink(C), 0], [0, C[1], 0], [-1.6, C[0], -0.6]]) for (let i = 0; i <= N * n; i++) { const v = i / N, b = sin(v * PI) * bend, r0 = w * Math.pow(Math.max(0.02, sin(CL(v * 0.92 + 0.04) * PI)), 0.7), r = r0 + (d > 0 ? Math.min(d, r0 * 0.9) : d); if (r0 >= 0.9 && r >= 0.8) P(g, lerp(x0, x1, v) + nx * b - r / 2 + o, lerp(y0, y1, v) + ny * b - r / 2 + o, r, r, c, 1); } };
  // 甩出去的一道弧：頭粗尾細。從角度 a0 到 a1，b0～b1 是畫哪一段
  const swing = (g, cx, cy, rx, ry, a0, a1, b0, b1, w, C) => { if (b1 - b0 < 0.02 || w < 0.6) return; const N = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.2); for (const [d, c, o] of [[2, ink(C), 0], [0, C[1], 0], [-1.8, C[0], -0.5]]) for (let i = Math.floor(N * b0); i <= N * b1; i++) { const v = (i / N - b0) / (b1 - b0), an = lerp(a0, a1, i / N), r0 = w * Math.pow(CL(v), 0.8) * Math.min(1, (1 - v) * 7 + 0.35), r = r0 + (d > 0 ? Math.min(d, r0 * 0.9) : d); if (r0 >= 0.9 && r >= 0.8) P(g, cx + cos(an) * rx - r / 2 + o, cy + sin(an) * ry - r / 2 + o, r, r, c, 1); } };
  const beak = () => rows('m46-beak', ['.....ooooo..', '...ooyyyybo.', '.ooyyyyybbbo', 'oyyyybbbbbbo', '.ooooooooooo', '..obbbbbbbo.', '...oooooooo.'], { o: '#4c2c14', y: '#ffe08a', b: '#e0a038' });
  const ramhorn = (C) => pic('m46-ramhorn' + C.join(''), 25, 25, (q) => { for (const [w, c, o] of [[7, ink(C), 0], [5, C[1], 0], [2, C[0], -1]]) for (let i = 0; i < 40; i++) { const an = -0.5 + i * 0.145, r = 10 - i * 0.15, z = w * (1 - i * 0.012); q(c, Math.round(13 + Math.cos(an) * r - z / 2 + o), Math.round(12 + Math.sin(an) * r - z / 2 + o), Math.max(1, Math.round(z)), Math.max(1, Math.round(z))); } for (let i = 2; i < 38; i += 5) { const an = -0.5 + i * 0.145, r = 10 - i * 0.15; seam(q, C[2], 13 + Math.cos(an) * (r - 2.6), 12 + Math.sin(an) * (r - 2.6), 13 + Math.cos(an) * (r + 1.6), 12 + Math.sin(an) * (r + 1.6), 1); } });
  const pestle = (C, W = WOOD) => pic('m46-pest' + C.join(''), 15, 43, (q) => { box(q, 5, 0, 5, 26, W); for (let y = 4; y < 24; y += 6) q(W[2], 6, y, 3, 1); box(q, 2, 23, 11, 5, GOLD); box(q, 1, 27, 13, 14, C); q(K0, 3, 41, 9, 1); q(C[2], 3, 39, 9, 2); q('#ffffff', 3, 29, 2, 6); });
  const hour = () => rows('m46-hour', ['ooooooooooo', 'oyyyyyyyrro', 'ooooooooooo', '.owwwwwwwo.', '.owssssswo.', '..osssswo..', '...osswo...', '....oso....', '....oso....', '...owswo...', '..owwswwo..', '.owwsssswo.', '.owsssssso.', 'ooooooooooo', 'oyyyyyyyrro', 'ooooooooooo'], { o: '#4c3018', y: '#e8b850', r: '#a06c28', w: '#e8f8ff', s: '#f0c860' });
  // 妖物自己的影子：拿牠戰場上的那張圖，染成招式的顏色（幻影分身用）
  const shade = (e) => { const id = e.who, h = Math.round((e.P && e.P.h) || 40); if (!id || typeof MonArt === 'undefined') return ghost(e.C); return pic('m46-shade' + id + h + (e.elite ? 'e' : '') + e.C.join(''), h, h, (q, o) => { const s = MonArt.poseSprite(id, h / 2, 'attack', 0); o.imageSmoothingEnabled = false; o.drawImage(s, ...MonArt.padRect(s, 0, 0, h, h)); const D = o.getImageData(0, 0, h, h), z = D.data, [cr, cg, cb] = [1, 3, 5].map((i) => parseInt(e.C[1].slice(i, i + 2), 16)); for (let i = 0; i < z.length; i += 4) { if (z[i + 3] < 150) { z[i + 3] = 0; continue; } z[i] = z[i] * 0.78 + cr * 0.22; z[i + 1] = z[i + 1] * 0.78 + cg * 0.22; z[i + 2] = z[i + 2] * 0.78 + cb * 0.22; z[i + 3] = 255; } o.putImageData(D, 0, 0); }); };
  const cats = (C, x, y, q, g, n, sd) => { for (let i = 0; i < n; i++) { const v = seg(q, i * 0.07, 0.6 + i * 0.06); if (v <= 0 || v >= 1) continue; const an = H(i + sd, 51) * 6.28, r = OUT(v) * (12 + H(i + sd, 52) * 14); FX.star(g, x + cos(an) * r, y + sin(an) * r * 0.8 - v * 6, i % 2 ? 2.6 : 1.5, i % 3 ? C[0] : C[1], 1 - v, 4); } };
  // 從妖物手上往左伸出來：f.x 右邊的部分不畫，看起來才是握著的
  const from = (g, f, fn) => { g.save(); try { g.beginPath(); g.rect(0, 0, Math.round(f.x), 180); g.clip(); fn(); } finally { g.restore(); } };
  const stab = (g, e, p, k, C, at, dy, L, back = 0.22) => { const f = e.from, t = e.tp, q = seg(p, at - 0.15, at), o = seg(p, at + 0.06, at + 0.06 + back); if (q <= 0 || o >= 1) return; const u = q * q * (1 - IN(o)), x = lerp(f.x, t.x + 1, u), y = lerp(f.y, t.y + dy, u), an = dir(f.x, f.y, t.x, t.y + dy); from(g, f, () => { LIT(g, () => { if (q < 1) for (const d of [-3, 0, 3]) FX.line(g, x + 4, y + d, x + 26, y + d - sin(an) * -22, 1, C[0], 0.5 * q); }); thrust(g, k, C, x, y, an, 1 - o * 0.6, L); }); smack(g, t.x, t.y + dy, seg(p, at, at + 0.2), C, 0.95); };

  Object.assign(MD39, {
    claw(g, e, p) {
      const t = e.tp, S = Math.min(1.7, e.S), C = e.C, L = 15 * S, sub = e.sub, sd = e.seed | 0;
      if (sub === 'morph') {   // 一團煙、一片葉子，煙裡伸出爪子
        const v = seg(p, 0, 0.46); for (let i = 0; i < 6; i++) put(g, cloud(['#f4f0e8', '#d8ccb8', '#a09078'], 4 + i % 3 * 2, i), t.x + 12 + cos(i * 1.05) * (4 + v * 15), t.y - 10 + sin(i * 1.05) * (3 + v * 11), 1 - IN(v)); put(g, rot('leaf#', leaf(['#d8f098', '#78b848', '#2c5c20']), p * 9), t.x + 8 - p * 10, t.y - 30 + p * 34 + sin(p * 14) * 3, 1 - seg(p, 0.7, 1)); p = Math.max(0, (p - 0.14) / 0.86);
      }
      const thinK = 1 - seg(p, 0.32, 0.62); for (let k = 0; k < 3; k++) { const q = seg(p, k * 0.04, k * 0.04 + 0.18), o = (k - 1) * 6.4 * S; cut(g, t.x + o + L * 0.6, t.y - L, t.x + o - L * 0.55, t.y + L * 0.9, 4 * S, 4.2 * S * thinK, q, C); }
      if (sub === 'star') cats(C, t.x, t.y, seg(p, 0.1, 1), g, 8, sd); if (sub === 'ghost') for (let i = 0; i < 4; i++) put(g, haze(C, 5, i), t.x + (i - 1.5) * 9, t.y + 8 - p * 24, 0.45 * sin(p * PI)); if (p > 0.12) pop(e, t, 6);
    },
    bite(g, e, p) {
      const t = e.tp, C = e.C, sub = e.sub, S = e.S, at = 0.2, sd = e.seed | 0, cl = seg(p, 0.06, at), op = seg(p, 0.44, 0.62); if (op >= 1) return;
      if (sub === 'pinc' || sub === 'reef') {   // 一對大鉗夾兩下；礁背的那隻連石頭一起夾碎
        const hold = p < at ? 1 - cl * cl : p < 0.28 ? 0 : p < 0.36 ? seg(p, 0.28, 0.33) * 0.7 : 0.7 * (1 - seg(p, 0.36, 0.42)), th = 0.1 + hold * 0.62, x = t.x + 21 + (1 - OUT(seg(p, 0, 0.12))) * 34 + op * 26, y = t.y + 1, a = 1 - op, ck = C.join(''), F = claw1(C);
        for (const [dx, dy] of [[38, 11], [26, 7]]) put(g, arm1(C), x + dx, y + dy, a); for (const s of [1, -1]) { const an = th * s, px = -16, py = s * 1; put(g, rot('claw1' + (s > 0 ? 'u' : 'd') + ck, s > 0 ? F : flipV('claw1' + ck, F), an, 48), x + px * cos(an) - py * sin(an), y - s * 5 + px * sin(an) + py * cos(an), a); } put(g, palm(C), x + 8, y, a);
        for (const z of [at, 0.42]) { smack(g, t.x - 1, t.y, seg(p, z, z + 0.2), C, S * 0.9); chips(g, t.x, t.y, seg(p, z, z + 0.45), 5, sub === 'reef' ? ['#a8c0c0', '#6c8c90', '#385058'] : [C[0], C[1]], sd + z * 10, 18, 16); } if (p >= at) pop(e, t, 7); return;
      }
      const k = sub === 'sea' ? 7 : S > 1.3 ? 6 : S > 0.9 ? 5 : 4, T = sub === 'gear' ? ['#ffe8a8', '#d8a848', '#7c5420'] : sub === 'shadow' ? ['#f0e8ff', '#b098e8', '#503488'] : ['#ffffff', '#f4ecdc', '#b8a48c'], G = sub === 'sea' ? [C[1], dim(C[1], 0.62), C[2]] : sub === 'gear' ? ['#a8b0b8', '#68707c', '#34383f'] : sub === 'shadow' ? ['#5c3c98', '#341c60', '#180c30'] : ['#e07078', '#a83848', '#601c2c'];
      const gap = (1 - cl * cl) * (sub === 'sea' ? 24 : 17) + op * 12 + 1, j = p > at && p < 0.4 ? sin(p * 90) * 1.2 : 0, up = jaw(sub || 'n', T, G, k), a = 1 - op;
      if (sub === 'sea' || sub === 'shadow') { const r = (k * 3) * (1 - op); FX.disc(g, t.x, t.y, r, Math.max(2, gap + 5), K0, 0.55 * a * seg(p, 0, 0.1)); }
      put(g, up, t.x + j, t.y - gap - 5, a); put(g, flipV('jaw' + (sub || 'n') + k + G[1], up), t.x - j, t.y + gap + 5, a); smack(g, t.x, t.y, seg(p, at, at + 0.2), C, S);
      if (sub === 'stone') chips(g, t.x, t.y, seg(p, at, at + 0.6), 9, ['#d8ccb8', '#a08c70', '#685844'], sd, 22, 22); if (sub === 'gear') for (let i = 0; i < 7; i++) { const v = seg(p, at, at + 0.35), an = H(i, 53) * 6.28; if (v > 0 && v < 1) P(g, t.x + cos(an) * v * 22, t.y + sin(an) * v * 16 + v * v * 8, 2, 1, i % 2 ? '#fff4b0' : '#ffa030', 1 - v); }
      if (sub === 'sea') for (let i = 0; i < 7; i++) { const v = seg(p, at + i * 0.03, at + 0.5 + i * 0.03); if (v > 0 && v < 1) { const x = t.x + (H(i, 54) - 0.5) * 38, y = t.y + 8 - v * 34; FX.ring(g, x, y, 1.6 + i % 3, 1, C[0], 1 - v); } } if (p >= at) pop(e, t, 7);
    },
    // 尾針：一節一節的尾巴從右上方彎過來；水母是觸鬚，機蛛是腳
    sting(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, B = e.body || [C[1], dim(C[1], 0.62), dim(C[1], 0.32)], sub = e.sub, S = Math.min(1.4, e.S), q = OUT(seg(p, 0, 0.17)), o = seg(p, 0.36, 0.58), u = q * (1 - IN(o)); if (sub === 'leg') { for (const [i, at, dy] of [[0, 0.15, -5], [1, 0.34, 5]]) { const v = seg(p, at - 0.13, at), b = seg(p, at + 0.05, at + 0.18); if (v > 0 && b < 1) { const k = v * v * (1 - b), x = lerp(t.x + 34, t.x + 1, k), y = lerp(t.y - 44, t.y + dy, k); thrust(g, 'leg', C, x, y, -0.95, 1 - b * 0.7, 44); } smack(g, t.x, t.y + dy, seg(p, at, at + 0.2), C, 0.8 * S); } if (p > 0.15) pop(e, t, 5); return; }
      if (u > 0.02) {
        const ten = sub === 'tent'; for (const d of ten ? [-7, 6] : [0]) {
          const A = ten ? [f.x, f.y + d * 0.6] : [t.x + 56, t.y - 30], M = ten ? [(f.x + t.x) / 2, t.y + d * 5] : [t.x + 34, t.y - 62], Z = [t.x + 3, t.y + d], L = []; for (let i = 0; i <= (ten ? 26 : 9); i++) { const v = i / (ten ? 26 : 9); if (v <= u) { const z = bez(A, M, Z, v); L.push([z[0], z[1] + (ten ? sin(v * 12 + p * 20 + d) * 3 * (1 - v) : 0), ten ? 2.5 - v * 1.2 : 3.6 * S * (0.75 + v * 0.25)]); } }
          if (ten) { trail(g, L, ['#b0a0ff', '#6c5cd8', '#1c1850']); for (let i = 2; i < L.length; i += 4) P(g, L[i][0] - 1, L[i][1] + 1, 2, 2, '#3c3098', 1); const k = Math.floor(p * 36) % 4; for (let i = 3; i < L.length; i += 3) if ((i / 3 + k) % 4 === 0) { K.pxBolt(g, L[i - 3][0], L[i - 3][1], L[i][0], L[i][1], 1.6, '#ffffff', C[1], 1, k * 7 + i); P(g, L[i][0] - 2, L[i][1] - 5, 1, 3, C[1], 1); P(g, L[i][0] + 2, L[i][1] + 3, 1, 3, C[1], 1); } } else { for (const [x, y, r] of L) { FX.disc(g, x, y, r + 1, r + 1, ink(B), 1); FX.disc(g, x, y, r, r, B[1], 1); FX.disc(g, x - 1, y - 1, r * 0.45, r * 0.45, B[0], 1); } const z = L[L.length - 1], y = L[Math.max(0, L.length - 2)], an = dir(y[0], y[1], z[0], z[1]); if (z) put(g, rot('hook' + C.join(''), hook(C), an), z[0] - cos(an) * 5, z[1] - sin(an) * 5, 1); }
        }
      }
      smack(g, t.x, t.y, seg(p, 0.17, 0.4), C, S); if (sub === 'tent') { const a = seg(p, 0.16, 0.2) * (1 - seg(p, 0.46, 0.6)); for (let i = 0; i < 3; i++) K.pxBolt(g, t.x + (i - 1) * 13, t.y - 15 + i * 5, t.x + (1 - i) * 11, t.y + 14 - i * 3, 1.5, C[1], C[2], a, Math.floor(p * 24) + i * 7); }
      else for (let i = 0; i < 4; i++) { const v = seg(p, 0.22 + i * 0.07, 0.7 + i * 0.05); if (v > 0 && v < 1) { P(g, t.x - 7 + i * 4, t.y + v * 16 - 1, 3, 4, ink(C), 1 - IN(v)); P(g, t.x - 6 + i * 4, t.y + v * 16, 1, 2, C[1], 1 - IN(v)); } } if (p > 0.17) pop(e, t, 5);
    },
    peck(g, e, p) {
      const t = e.tp, C = e.C, S = Math.min(1.5, e.S), dive = e.sub === 'dive';
      for (const [i, at] of dive ? [[0, 0.2]] : [[0, 0.14], [1, 0.33]]) { const q = seg(p, at - (dive ? 0.2 : 0.13), at), b = seg(p, at + 0.04, at + 0.16); if (q > 0 && b < 1) { const k = q * q * (1 - b), x = lerp(t.x + (dive ? 54 : 26), t.x + 6, k), y = lerp(t.y - (dive ? 92 : 30), t.y - 4 + i * 5, k), an = dive ? -1.02 : -0.72; LIT(g, () => { for (const d of [-4, 0, 4]) FX.line(g, x + 6 + d, y - 7, x + 6 + d + cos(an) * 22 * q, y - 7 + sin(an) * 22 * q, d ? 1 : 2, d ? C[1] : C[0], 0.7 * q * (1 - b)); }); put(g, dive ? rot('birdh' + C.join(''), birdh(C), an, 32) : rot('beak', beak(), an), x + (dive ? 7 : 0), y - (dive ? 9 : 0), 1 - b * 0.7); } smack(g, t.x + 1, t.y + i * 5, seg(p, at, at + 0.18), C, (dive ? 1.25 : 0.85) * S); }
      const FE = [C[0], C[1], C[2]]; for (let i = 0; i < (dive ? 6 : 4); i++) { const v = seg(p, 0.16 + i * 0.05, 0.86 + i * 0.03); if (v > 0 && v < 1) put(g, rot('feather' + FE.join(''), feather(FE), sin(v * 9 + i * 2) * 0.7 + (i % 2 ? 0.3 : 2.8), 24), t.x + (i % 2 ? 1 : -1) * (5 + i * 4) * OUT(v) + sin(v * 9 + i) * 4, t.y - 14 + v * v * 30 - sin(v * PI) * 10, 1 - IN(v)); } if (dive) dustUp(g, t.x, seg(p, 0.2, 0.7), DUST, 5, 24); if (p > 0.14) pop(e, t, 5);
    },
    // 衝撞：人影拖出來的線、撞到的那一下；烏龜和甲蟲是滾過來的殼，羊是一對角
    rush(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, S = Math.min(1.4, e.S), sub = e.sub, at = 0.2, q = seg(p, 0, at), b = seg(p, at, 0.62), x = lerp(Math.min(f.x, t.x + 104), t.x + 9, q * q) + sin(Math.min(1, b * 1.2) * PI * 0.5) * (sub ? 22 : 0), y = t.y + 3 - (sub === 'shell' ? sin(b * PI) * 14 : 0);
      if (q < 1) { LIT(g, () => { for (let j = 0; j < 7; j++) { const Y = t.y - 15 + j * 5; FX.line(g, x + 8 + H(j, 55) * 8, Y, Math.min(f.x + 12, x + 24 + H(j, 56) * 36), Y, j % 3 === 1 ? 2 : 1, j % 2 ? C[1] : C[0], 0.8 * q); } }); }
      if (sub === 'shell' && b < 1) { const wob = q < 1 ? sin(p * 46) * 0.16 : b * 1.1; for (const [d, a] of q < 1 ? [[20, 0.25], [10, 0.5], [0, 1]] : [[0, 1]]) put(g, rot('shellL' + C.join(''), shellL(C), wob, 32), x + 4 + d, y - 5, a * (1 - seg(b, 0.7, 1))); } if (sub === 'horn' && b < 0.9) for (const d of [5, -4]) put(g, ramhorn(C), x + d + 4, y - 6 + (d > 0 ? -3 : 0), 1 - seg(b, 0.5, 0.9));
      if (!sub && q < 1) for (let i = 0; i < 4; i++) put(g, cloud(DUST, 3 + i % 2, i), x + 14 + i * 9, GY - 3 - i % 2 * 2, 0.8 * (1 - i * 0.18)); smack(g, t.x, t.y, seg(p, at, at + 0.26), C, (sub ? 1.3 : 1.05) * S); dustUp(g, t.x, seg(p, at, at + 0.6), DUST, 5, 26, 5); if (sub === 'horn') chips(g, t.x, t.y, seg(p, at, at + 0.6), 7, ['#d8ccb8', '#a08c70', '#685844'], e.seed | 0, 22, 18); floor(g, t.x, seg(p, at, 0.7), C[1], 24); if (p >= at) pop(e, t, 6);
    },
    tail(g, e, p) { const t = e.tp, C = e.C, S = Math.min(1.6, e.S), q = OUT(seg(p, 0, 0.26)), o = seg(p, 0.26, 0.7); swing(g, t.x + 9 * S, t.y - 4, 24 * S, 20 * S, -2.3, 2.5, Math.max(0, q - 0.75) + o * (q - Math.max(0, q - 0.75)), q, 9 * S * (1 - o * 0.6), [C[1], C[2], dim(C[2], 0.6)]); smack(g, t.x - 4, t.y + 2, seg(p, 0.16, 0.38), C, S); dustUp(g, t.x, seg(p, 0.18, 0.75), DUST, 6, 28, 5); if (p > 0.16) pop(e, t, 6); },
    slash(g, e, p) {
      const t = e.tp, C = e.C, S = Math.min(1.6, e.S), sub = e.sub, one = (at, a0, a1, r, cx, cy, w) => { const q = OUT(seg(p, at, at + 0.15)), o = seg(p, at + 0.15, at + 0.4); if (q > 0 && o < 1) swing(g, t.x + cx, t.y + cy, r, r * 0.9, a0, a1, lerp(Math.max(0, q - 0.8), q, o * 0.9), q, w * S * (1 - o * 0.55), C); if (!e.miss) nick(g, t.x, t.y, seg(p, at + 0.1, at + 0.32), a1 - PI * 0.5, 9 * S, C[1]); };
      if (sub === 'bone') { one(0, -2.5, 0.9, 17 * S, 5, 0, 4.4); one(0.16, 2.6, -0.8, 17 * S, 5, 0, 4.4); one(0.32, -2.9, 1.3, 20 * S, 2, 2, 5.4); for (let i = 0; i < 5; i++) { const v = seg(p, 0.14 + i * 0.08, 0.66 + i * 0.07); if (v > 0 && v < 1) put(g, rot('broken' + (i & 1) + C.join(''), broken(C, i), v * 9 + i, 16), t.x + (i - 2) * 9 * OUT(v), t.y - 6 - sin(v * PI) * 15 + v * v * 20, (1 - v) * 0.9); } if (p > 0.1) pop(e, t, 7); return; }
      if (sub === 'shadow') { for (let i = 0; i < 4; i++) { const at = i * 0.07, an = -0.75 + i * 1.1, q = OUT(seg(p, at, at + 0.12)), th = 1 - seg(p, 0.34 + i * 0.03, 0.66); cut(g, t.x + cos(an) * 23, t.y + sin(an) * 21, t.x - cos(an) * 23, t.y - sin(an) * 21, 3, 4 * S * th, q, C); } for (let i = 0; i < 5; i++) put(g, haze([C[1], C[2], dim(C[2], 0.5)], 6, i), t.x + cos(i * 1.3 + p * 4) * 15, t.y + sin(i * 1.3 + p * 4) * 11, 0.5 * sin(Math.min(1, p * 1.3) * PI)); if (p > 0.1) pop(e, t, 7); return; }
      if (sub === 'chop') {   // 銅鋸刀從頭上直劈
        const q = seg(p, 0, 0.18), o = seg(p, 0.42, 0.6), y = lerp(t.y - 52, t.y - 7, q * q); if (o < 1) put(g, rot('saw' + C.join(''), pole('leg', C, 44), -1.35, 32), t.x + 8, y - 14 - o * 12, 1 - o); cut(g, t.x + 3, t.y - 40, t.x - 3, t.y + 17, 3, 5 * S * (1 - seg(p, 0.34, 0.6)), seg(p, 0.1, 0.22), C); smack(g, t.x, t.y, seg(p, 0.18, 0.42), C, S); chips(g, t.x, t.y, seg(p, 0.18, 0.7), 7, ['#fff4b0', '#ffb040', C[1]], e.seed | 0, 18, 16); if (p > 0.18) pop(e, t, 7); return; }
      one(0, -2.6, 1.25, 19 * S, 3, 0, 7); if (sub === 'ghost') for (let i = 0; i < 4; i++) fire(g, t.x + (i - 1.5) * 9, GY, 4, 16 * sin(seg(p, 0.1, 0.9) * PI), p * 22 + i, C, 0.9); if (p > 0.1) pop(e, t, 6);
    },
    // 橫掃：一道大弧從右邊掃過去，弧的前頭是那件兵器
    sweep(g, e, p) {
      const t = e.tp, f = e.from, C = e.C, S = Math.min(1.5, e.S), sub = e.sub, q = OUT(seg(p, 0, 0.27)), o = seg(p, 0.27, 0.66), rx = 27 * S, ry = 11 * S, cy = t.y + 5, an = lerp(-0.35, PI + 0.5, q), x = t.x + cos(an) * rx, y = cy + sin(an) * ry;
      if (sub === 'ring') {   // 一個扁扁的大銅環平平掃過去，刻度一格一格；後半圈被人擋住
        const u = seg(p, 0, 0.36), out = seg(p, 0.5, 0.72), cx = lerp(f.x, t.x - 6, OUT(u)) - out * 26, yy = lerp(f.y, t.y + 7, OUT(u)), T = [C[0], C[1], dim(C[1], 0.55)], k0 = dim(C[1], 0.26), ring = (ox, a, full) => { for (const z of full ? [0, 1, 2] : [1]) for (let i = 0; i < 96; i++) { const w = i * PI / 48, X = cx + ox + cos(w) * 30 * S, Y = yy + sin(w) * 9 * S, back = sin(w) < -0.1; if (back && Math.abs(X - t.x) < 9) continue; if (z === 0) P(g, X - 2.5, Y - 2.5, 5, 6, k0, a); else if (z === 1) P(g, X - 1.5, Y - 1.5, 3, 3, back ? T[2] : T[1], a); else if (i % 8 === Math.floor(p * 60) % 8) P(g, X - 1, Y - 1, 2, 3, i % 16 < 8 ? '#ffffff' : T[2], a); else if (!back) P(g, X - 1, Y - 1.5, 1, 1, T[0], a); } };
        if (out < 1) { if (u < 1) for (const [d, a] of [[34, 0.22], [17, 0.42]]) ring(d * (1 - u), a, false); ring(0, 1 - out, true); } cats(C, t.x, t.y, seg(p, 0.14, 1), g, 8, e.seed | 0); smack(g, t.x, t.y + 3, seg(p, 0.16, 0.38), C, 0.9 * S); if (p > 0.16) pop(e, t, 7); return;
      }
      if (sub === 'axe') {   // 石斧繞著手腕掄半圈，從上面劈到左邊
        const hx = t.x + 35, hy = t.y - 1, u = seg(p, 0, 0.2), fi = lerp(-1.1, -PI - 0.1, u * u * (1.6 - u * 0.6)), T = ['#e8e0d0', '#a89c88', '#5c5448'], out = seg(p, 0.42, 0.62), put1 = (w, a) => put(g, rot('axeS' + T.join(''), axeS(T), w + PI, 48), hx + cos(w) * 22 + sin(w) * 6, hy + sin(w) * 22 - cos(w) * 6, a);
        if (u > 0.1) swing(g, hx, hy, 42, 42, -1.1, fi, lerp(0.25, 1, seg(p, 0.16, 0.34)), 1, 4 * (1 - seg(p, 0.2, 0.4)), ['#fff8e8', '#c8bca4', '#6c6050']); if (out < 1) { if (u < 1) put1(Math.min(-1.1, fi + 0.34), 0.35); put1(fi, 1 - out); }
        smack(g, t.x - 4, t.y + 2, seg(p, 0.2, 0.44), C, 1.15 * S); chips(g, t.x, t.y + 4, seg(p, 0.2, 0.8), 8, T, e.seed | 0, 24, 20); dustUp(g, t.x, seg(p, 0.2, 0.74), DUST, 6, 28, 5); if (p > 0.2) pop(e, t, 7); return;
      }
      if (sub === 'tail') {   // 蓬蓬的大狐尾：根部細、中間蓬、尾尖淡色，毛一撮一撮往後翹
        const u = seg(p, 0, 0.26), out = seg(p, 0.42, 0.66), hx = t.x + 34, hy = t.y + 5, F = ['#ffdca8', '#e89858', '#8c4828'], fi = (k) => lerp(-0.95, 0.6, k * k * (3 - 2 * k)), one = (w, a) => put(g, rot('ftail' + C[1], ftail(F, C), w, 48), hx - cos(w) * 27, hy - sin(w) * 27, a); if (out < 1) { if (u > 0 && u < 1) for (const [d, a] of [[0.3, 0.2], [0.15, 0.42]]) if (u > d) one(fi(u - d), a); one(fi(u) + sin(out * 3) * 0.12, 1 - out); }
        for (let i = 0; i < 6; i++) { const v = seg(p, 0.1 + i * 0.05, 0.8 + i * 0.03); if (v > 0 && v < 1) put(g, rot('petal' + C.join(''), petal(C), v * 8 + i, 12), t.x + (i - 2.5) * 10 * OUT(v), t.y + 8 - sin(v * PI) * 24, 1 - v); } smack(g, t.x, t.y, seg(p, 0.15, 0.36), C, 0.9 * S); if (p > 0.15) pop(e, t, 7); return;
      }
      if (o < 1) swing(g, t.x, cy, rx, ry, -0.35, PI + 0.5, lerp(Math.max(0, q - 0.75), q, o), q, 7 * S * (1 - o * 0.5), C);
      const a = 1 - seg(p, 0.34, 0.56); if (sub === 'flag' && a > 0 && p > 0.01) put(g, rot('fl' + C.join(''), pole('flag', C, 46), an * 0.5 - 1.2, 32), x, y - 12, a);
      if (sub === 'flag') dustUp(g, t.x, seg(p, 0.14, 0.7), DUST, 5, 28, 5); smack(g, t.x, t.y, seg(p, 0.15, 0.36), C, 0.9 * S); if (p > 0.15) pop(e, t, 7);
    },
    slam(g, e, p) {
      const t = e.tp, C = e.C, S = Math.min(1.7, e.S), sub = e.sub, at = sub === 'pestle' ? 0.2 : 0.06;
      if (sub === 'pestle') { for (const [i, z] of [[0, 0.2], [1, 0.44]]) { const q = seg(p, z - 0.18, z), b = seg(p, z + 0.06, z + 0.2); if (q > 0 && b < 1) put(g, pestle(C), t.x + 1, lerp(t.y - 88, t.y - 21, q * q) - b * 18 * (i ? 0.4 : 1), i ? 1 - b : 1); smack(g, t.x, t.y - 4, seg(p, z, z + 0.2), C, S); chips(g, t.x, t.y, seg(p, z, z + 0.45), 6, [C[0], C[1], C[2]], i * 9, 20, 18); } }
      const q = seg(p, at, at + 0.62); if (q > 0 && q < 1) { K.pxCracks(g, t.x, GY, 22 * S, e.seed | 0, 1 - IN(q), C[1]); floor(g, t.x, q, C[1], 26 * S); floor(g, t.x, seg(p, at + 0.06, at + 0.5), C[0], 16 * S); } chips(g, t.x, GY - 5, seg(p, at, at + 0.7), Math.round(7 * S), ['#d8ccb8', C[1], C[2]], e.seed | 0, 24 * S, 24); dustUp(g, t.x, seg(p, at, at + 0.74), DUST, 6, 28 * S, 5); if (sub !== 'pestle') smack(g, t.x, t.y, seg(p, at, at + 0.26), C, 1.15 * S); if (p > at) pop(e, t, 4);
    },
    spit(g, e, p) { const t = e.tp, C = e.C, S = Math.min(1.5, e.S), q = seg(p, 0, 0.24); if (q < 1) { const L = []; for (let j = 5; j >= 0; j--) { const u = Math.max(0, q - j * 0.05), o = FX.fly(e, t, u); L.push([o.x, o.y, (3.6 - j * 0.5) * S]); } trail(g, L, C); return; } smack(g, t.x, t.y, seg(p, 0.24, 0.46), C, S); chips(g, t.x, t.y, seg(p, 0.24, 0.85), 9, [C[0], C[1], C[2]], e.seed | 0, 20, 18); pop(e, t, 6); },
    // 法術：一顆光球，打中散開一圈光；換臉是面具撲上來，分身是三道影子穿過去
    spell(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, S = Math.min(1.5, e.S), sub = e.sub, q = seg(p, 0, 0.22), s = seg(p, 0.22, 0.84);
      if (sub === 'mask') { const k = Math.floor(p * 26) % 4, x = lerp(f.x, t.x, OUT(q)), y = lerp(f.y, t.y - 7, OUT(q)) - sin(q * PI) * 12; if (q < 1) { put(g, thin('m46-face' + k, face(k), Math.abs(cos(p * 40)) * 10 + 1), x, y); return; } const sp = seg(p, 0.5, 0.86); if (p < 0.5) { put(g, face(Math.min(3, Math.floor(seg(p, 0.22, 0.46) * 4))), t.x, t.y - 7); LIT(g, () => FX.glow(g, t.x, t.y - 7, 14, C[1], 0.4)); } else for (let i = 0; i < 7; i++) put(g, rot('shard' + i % 3 + C.join(''), shard(C, i), sp * 8 + i, 12), t.x + cos(i * 0.9) * sp * 24, t.y - 7 + sin(i * 0.9) * sp * 16 + sp * sp * 18, 1 - sp); smack(g, t.x, t.y - 7, seg(p, 0.5, 0.72), C, S); pop(e, t, 6); return; }
      if (sub === 'phantom') { for (const [i, sx, sy] of [[0, 74, -14], [1, 66, 4], [2, 56, -40]]) { const u = seg(p, i * 0.08, 0.3 + i * 0.08), x = lerp(t.x + sx, t.x - sx * 0.5, u), y = lerp(t.y + sy, t.y - sy * 0.3, u); if (u > 0 && u < 1) for (const [d, a] of [[0.22, 0.28], [0, 0.95]]) if (u > d) put(g, shade(e), lerp(t.x + sx, t.x - sx * 0.5, Math.max(0, u - d)), lerp(t.y + sy, t.y - sy * 0.3, Math.max(0, u - d)), a * Math.min(1, (1 - u) * 4)); cut(g, t.x + 14, t.y - 12 + i * 9, t.x - 14, t.y - 4 + i * 9, i % 2 ? 4 : -4, 3.2 * (1 - seg(p, 0.3 + i * 0.08, 0.56 + i * 0.08)), seg(p, 0.15 + i * 0.08, 0.27 + i * 0.08), C); } if (p > 0.18) pop(e, t, 6); return; }
      if (q < 1) { const x = lerp(f.x, t.x, q), y = lerp(f.y, t.y, q), r = 3.6 * S; for (let j = 1; j < 7; j++) { const u = Math.max(0, q - j * 0.04), z = 1 - j / 7; P(g, lerp(f.x, t.x, u) + sin(j * 3 + p * 40) * 2, lerp(f.y, t.y, u) + cos(j * 3 + p * 40) * 2, 1 + z * 2, 1 + z * 2, j % 2 ? C[1] : C[0], z); } LIT(g, () => FX.glow(g, x, y, 10 * S, C[1], 0.5)); ball(g, x, y, r, C); return; }
      if (s < 1) { LIT(g, () => FX.glow(g, t.x, t.y, 15 * S, C[1], 0.45 * (1 - s))); FX.ring(g, t.x, t.y, 4 + OUT(s) * 15 * S, 2 * (1 - s) + 0.5, C[1], 1 - s); for (let j = 0; j < 6; j++) { const an = j * PI / 3 + e.seed + s * 1.4, r = 6 + OUT(s) * 15 * S; FX.star(g, t.x + cos(an) * r, t.y + sin(an) * r, (3 - s * 2) * S, j % 2 ? C[0] : C[1], 1 - s, 4); } smack(g, t.x, t.y, seg(p, 0.22, 0.44), C, S); } pop(e, t, 6);
    },
    vine(g, e, p) {
      if (e.sub !== 'whip') { vines(g, e, p, false); return; }
      const t = e.tp, B = ['#c89070', '#8c5438', '#4c2c20'], C = e.C;   // 桃枝抽兩下，花瓣飛散
      for (const [i, at, d] of [[0, 0.17, 1], [1, 0.4, -1]]) { const q = seg(p, at - 0.15, at), o = seg(p, at + 0.03, at + 0.17); if (q <= 0 || o >= 1) continue; const A = [t.x + 48, t.y - 18 * d - 6], an = lerp(-0.9 * d, 0.5 * d, q * q) + o * 0.5 * d, Z = [A[0] - cos(an) * 58, A[1] + sin(an) * 50 + 8 * d], M = [A[0] - 26, A[1] - (1 - q) * 24 * d], L = []; for (let j = 0; j <= 24; j++) { const v = j / 24, z = bez(A, M, Z, v); L.push([z[0], z[1], 2.4 - v * 1.5]); } trail(g, L, B, 1 - o); for (const v of [7, 12, 17, 22]) put(g, rot('petal' + C.join(''), petal(C), v, 12), L[v][0], L[v][1] - 3, 1 - o); }
      for (const [i, at] of [[0, 0.17], [1, 0.4]]) { smack(g, t.x, t.y, seg(p, at, at + 0.2), C, 0.95); cut(g, t.x + 12, t.y - 9 + i * 4, t.x - 12, t.y + 7 - i * 12, i ? -3 : 3, 3.4 * (1 - seg(p, at + 0.1, at + 0.34)), seg(p, at - 0.02, at + 0.07), C); } for (let i = 0; i < 9; i++) { const v = seg(p, 0.17 + i * 0.04, 0.8 + i * 0.022); if (v > 0 && v < 1) put(g, rot('petal' + C.join(''), petal(C), v * 9 + i, 12), t.x + (H(i, 57) - 0.5) * 50 * OUT(v), t.y - sin(v * PI) * 20 + v * v * 20, 1 - IN(v)); } if (p > 0.17) pop(e, t, 7);
    },
    // 飛劍：三把小劍排著隊射過去；劍氣穿心只有一把長的，穿過去才停
    sword(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, ck = C.join('');
      if (e.sub === 'pierce') { const q = seg(p, 0.06, 0.26), an = dir(f.x, f.y, t.x, t.y), at = (u) => [lerp(f.x, t.x - cos(an) * 34, u), lerp(f.y, t.y - sin(an) * 34, u)]; if (p < 0.3) LIT(g, () => FX.glow(g, f.x, f.y, 13, C[1], 0.7 * sin(seg(p, 0, 0.3) * PI))); if (q > 0 && q < 1) { LIT(g, () => { const [x, y] = at(Math.max(0, q * q - 0.3)), [X, Y] = at(q * q); FX.line(g, x, y, X, Y, 1, C[0], 0.7); }); for (const [d, a] of [[0.24, 0.25], [0.12, 0.5], [0, 1]]) { const k = Math.max(0, q - d), [x, y] = at(k * k); put(g, rot('qi' + ck, qi(C), an, 48), x, y, a); } } smack(g, t.x, t.y, seg(p, 0.2, 0.46), C, 1.3); const v = seg(p, 0.22, 0.72); if (v > 0 && v < 1) { LIT(g, () => { FX.line(g, t.x + cos(an) * 30, t.y + sin(an) * 30, t.x - cos(an) * 30, t.y - sin(an) * 30, v < 0.3 ? 2 : 1, C[0], 1 - v); }); FX.ring(g, t.x, t.y, 4 + OUT(v) * 15, 1.6 * (1 - v) + 0.4, C[1], 1 - v, 1.6); } if (q >= 0.8) pop(e, t, 7); return; }
      for (let j = 0; j < 3; j++) { const q = seg(p, j * 0.07, j * 0.07 + 0.22), sx = CL((f.x + (j - 1) * 13) / 308) * 308, sy = Math.max(16, f.y - j * 5), tx = t.x + (j - 1) * 5, ty = t.y + (j - 1) * 5, an = dir(sx, sy, tx, ty); if (q <= 0) continue; if (q < 1) { const k = q * q, x = lerp(sx, tx, k), y = lerp(sy, ty, k); LIT(g, () => FX.line(g, x + cos(an) * 12, y + sin(an) * 12, x + cos(an) * (16 + q * 26), y + sin(an) * (16 + q * 26), 2, C[1], 0.6)); put(g, rot('sword0' + ck, sword(C, 0), an, 48), x + cos(an) * 8, y + sin(an) * 8); } else { smack(g, tx, ty, seg(p, j * 0.07 + 0.22, j * 0.07 + 0.42), C, 0.8); FX.once(e, 'w' + j, () => { if (!e.miss) E.burst(tx, ty, 4, ['#ffffff', C[1]], 42, 0.35); }); } }
    },
    // 雷：一折一折的閃電。雷雲先聚在頭上，雷爪是三道，觸鬚從水母那邊伸過來
    thunder(g, e, p) {
      const t = e.tp, f = e.from, C = e.C, S = Math.min(1.6, e.S), sub = e.sub, T = Math.floor(p * 26) + (e.seed | 0), B = K.pxBolt;
      if (sub === 'tent') { MD39.sting(g, e, p); return; }
      if (sub === 'claw') { const a = 1 - seg(p, 0.4, 0.62); for (let k = 0; k < 3; k++) { const q = seg(p, k * 0.04, k * 0.04 + 0.13), o = (k - 1) * 11; if (q > 0 && a > 0) B(g, t.x + o + 13, t.y - 27, lerp(t.x + o + 13, t.x + o - 11, q), lerp(t.y - 27, t.y + 19, q), 2.4, C[1], C[2], a, T + k * 5); } LIT(g, () => FX.glow(g, t.x, t.y, 17, C[1], 0.45 * a)); smack(g, t.x, t.y, seg(p, 0.14, 0.38), C, S); if (p > 0.1) pop(e, t, 8); return; }
      const cy = sub === 'cloud' ? t.y - 60 : 0, up = seg(p, 0, 0.12), fade = 1 - seg(p, 0.7, 0.95);
      for (const [i, at, dx] of [[0, sub === 'cloud' ? 0.15 : 0.04, 0], [1, sub === 'cloud' ? 0.36 : 0.24, 5]]) { const a = seg(p, at, at + 0.02) * (1 - seg(p, at + 0.1, at + 0.24)); if (a > 0) { B(g, t.x + dx + 5, cy, t.x + dx * 0.4, GY, 3.2 * S, C[1], C[2], a, T + i * 9, 2); LIT(g, () => FX.glow(g, t.x, t.y, 20 * S, C[1], 0.5 * a)); FX.disc(g, t.x + dx * 0.4, GY, 7, 2, C[0], a); } floor(g, t.x, seg(p, at, at + 0.4), C[1], 26); smack(g, t.x, t.y, seg(p, at + 0.02, at + 0.22), C, S); }
      if (sub === 'cloud') for (let i = 0; i < 4; i++) put(g, cloud(p > 0.15 && p < 0.2 ? ['#f4f4ff', '#a8a8d8', '#585888'] : ['#9894b8', '#605c84', '#343054'], 7 + i % 2 * 3, i), t.x + (i - 1.5) * 11 * up, cy - 2 + (i % 2) * 4, up * fade); if (p > 0.08) pop(e, t, 8);
    },
    // 長兵器：槍、戟、旗槍、機蛛的腳、長劍、斷劍；珊瑚和血枝是從地上長出來的
    spear(g, e, p) {
      const t = e.tp, f = e.from, C = e.C, S = Math.min(1.5, e.S), sub = e.sub;
      if (sub === 'coral' || sub === 'blood') { for (const [i, dx, d] of [[0, 1, 0], [1, -13, 0.06], [2, 13, 0.1]]) { const k = OUT(seg(p, 0.03 + d, 0.19 + d)) * (1 - seg(p, 0.62, 0.84)), c = coral(C, i), n = Math.round(c.height * k); if (n > 0) { g.globalAlpha = 1; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x + dx - c.width / 2), GY + 2 - n, c.width, n); } } chips(g, t.x, GY - 4, seg(p, 0.06, 0.66), 8, ['#d8ccb8', C[1], C[2]], e.seed | 0, 24, 22); smack(g, t.x, t.y + 2, seg(p, 0.17, 0.4), C, S); if (sub === 'blood') { e.own = 1; suck(g, e, p, [f.x, f.y], C); } if (p > 0.17) pop(e, t, 7); return; }
      if (sub === 'mech') { for (const [i, at, dy] of [[0, 0.15, -9], [1, 0.25, 5], [2, 0.35, -3], [3, 0.45, 9]]) stab(g, e, p, 'leg', C, at, dy, 78, 0.12); if (p > 0.15) pop(e, t, 7); return; }
      if (sub === 'sword' || sub === 'snap') { const q = seg(p, 0.02, 0.19), o = seg(p, 0.42, 0.62), an = dir(f.x, f.y, t.x, t.y), x = lerp(f.x, t.x - (sub === 'snap' ? 0 : 7), q * q), y = lerp(f.y, t.y, q * q); from(g, f, () => { if (sub === 'snap') put(g, rot('snap' + C.join(''), snapS(C), an, 48), x + cos(an) * 20 + o * 8, y + sin(an) * 20, 1 - o); else thrust(g, 'long', C, x, y, an, 1 - o, 66); }); if (sub !== 'snap') { LIT(g, () => FX.line(g, t.x - 44, t.y + sin(an) * -44, lerp(f.x, t.x, 0.55), lerp(f.y, t.y, 0.55), 2, C[1], 0.8 * seg(p, 0.17, 0.2) * (1 - seg(p, 0.24, 0.5)))); cut(g, t.x + 19, t.y - 17, t.x - 19, t.y + 17, 3, 4.4 * (1 - seg(p, 0.42, 0.66)), seg(p, 0.24, 0.32), C); } smack(g, t.x, t.y, seg(p, 0.19, 0.44), C, 1.25 * S); if (sub === 'snap') chips(g, t.x, t.y, seg(p, 0.19, 0.7), 5, ['#ffffff', C[1], C[2]], 3, 16, 16); if (p > 0.19) pop(e, t, 7); return; }
      stab(g, e, p, sub === 'gold' ? 'ji' : sub === 'flag' ? 'flag' : 'spear', C, 0.18, -1, 84, 0.34); if (sub === 'ghost') for (let i = 0; i < 4; i++) put(g, haze(C, 6, i), lerp(t.x + 12, t.x + 80, i / 3), t.y - 4 + sin(p * 8 + i) * 4, 0.4 * sin(Math.min(1, p * 1.5) * PI)); if (sub === 'gold') cats(C, t.x, t.y, seg(p, 0.18, 0.9), g, 7, 3); floor(g, t.x, seg(p, 0.18, 0.66), C[1], 24); if (p > 0.18) pop(e, t, 7);
    },
    // 砂：一條砂帶捲過來，在身邊轉；漏壺的砂往上倒流
    sand(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, sub = e.sub, a = 1 - seg(p, 0.7, 0.95), N = 46, S3 = ['#ffffff', C[0], C[1], C[1], C[2]];
      if (sub === 'time') { const up = seg(p, 0.04, 0.2) * a; put(g, rot('hour', hour(), p < 0.2 ? p * 15.7 : PI, 16), t.x, t.y - 36, up); for (let i = 0; i < N; i++) { const v = fr(p * 1.5 + H(i, 64)), an = i * 2.4 + v * 8, r = 17 * (1 - v * 0.72); P(g, t.x + cos(an) * r, GY - v * 46 + sin(an) * 3, i % 4 ? 2 : 3, 2, S3[i % 5], up * Math.min(1, (1 - v) * 4)); } floor(g, t.x, seg(p, 0.1, 0.8), C[1], 24); if (p > 0.2) pop(e, t, 6); return; }
      for (let i = 0; i < N; i++) { const u = CL(p * 4.4 - H(i, 65) * 0.5), an = i * 2.4 + p * 11, r = (8 + H(i, 66) * 15) * (1 + seg(p, 0.6, 0.95) * 0.7), X = lerp(f.x, t.x + cos(an) * r, u), Y = lerp(f.y, t.y + sin(an) * r * 0.62 - 2, u) - sin(u * PI) * (16 - H(i, 67) * 24); if (u > 0) P(g, X, Y, i % 5 ? 2 : 3, i % 5 ? 2 : 3, S3[i % 5], a * (sin(an) < -0.3 ? 0.55 : 1)); }
      for (let i = 0; i < 4; i++) put(g, haze([C[0], C[1], C[2]], 7, i), t.x + cos(i * 1.6 + p * 5) * 12, t.y + 3 + sin(i * 1.6 + p * 5) * 8, 0.32 * a * seg(p, 0.16, 0.3)); if (sub === 'star') cats(['#ffffff', C[1], C[2]], t.x, t.y, seg(p, 0.16, 1), g, 9, e.seed | 0); if (p > 0.22) pop(e, t, 6);
    },
    breath(g, e, p) {   // 頭目和龍的吐息：跟小怪噴火同一套，重擊的時候往每個人噴
      const f = e.from, C = e.C, S = Math.min(1.7, e.S), T = e.heavy ? e.party.map((m) => ({ x: m.x, y: m.y - 2 })) : [e.tp], off = seg(p, 0.52, 0.74), len = Math.min(1, p * 5); if (off < 1) LIT(g, () => FX.glow(g, f.x, f.y, 11 * S * (1 - off), C[1], 0.5));
      if (off < 1) T.forEach((t, j) => jet(g, f.x, f.y, t.x - 2, t.y + 3, len, off, p * 30 + j * 5, C, 9 * Math.sqrt(S))); if (p > 0.2) T.forEach((t, j) => { burn(g, t.x, seg(p, 0.2, 0.96), p * 22 + j * 3, C, 0.8, 4); FX.once(e, 'b' + j, () => { if (!e.miss) E.burst(t.x, t.y, Math.round(7 * S), [C[0], C[1], C[2]], 45 * S, 0.45); }); });
    },
    // 一圈燈光照過來：掌燈的星偶
    lamp(g, e, p) {
      const f = e.from, t = e.tp, C = e.C, on = seg(p, 0.02, 0.18) * (1 - seg(p, 0.64, 0.9)), fl = 0.9 + 0.1 * sin(p * 70); if (on <= 0) return;
      LIT(g, () => { for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(f.x, t.x, u), y = lerp(f.y, t.y + 4, u), h = 3 + u * 23; P(g, x - 2.5, y - h, 5, h * 2, i % 2 ? C[1] : C[0], 0.13 * on * fl); } FX.glow(g, t.x, t.y, 22, C[1], 0.45 * on); FX.disc(g, t.x, GY, 21, 4, C[1], 0.35 * on); }); ball(g, f.x, f.y, 3.4 * on * fl, C); for (let i = 0; i < 8; i++) FX.line(g, f.x + cos(i * PI / 4) * 6, f.y + sin(i * PI / 4) * 6, f.x + cos(i * PI / 4) * (8 + on * 4), f.y + sin(i * PI / 4) * (8 + on * 4), 1, C[0], on);
      for (let i = 0; i < 6; i++) { const v = fr(p * 1.1 + H(i, 68)), an = i * 1.05 + p * 2; put(g, star5(C), t.x + cos(an) * (10 + v * 12), t.y - 2 + sin(an) * (8 + v * 9) - v * 8, sin(v * PI) * on); } if (e.sub === 'hall') for (let i = 0; i < 5; i++) { const k = seg(p, i * 0.05, i * 0.05 + 0.1) * (1 - seg(p, 0.7, 0.92)); put(g, lantern(true), 30 + i * 66, 34 + (i % 2) * 9, e.eFirst ? k : 0); } smack(g, t.x, t.y, seg(p, 0.2, 0.44), C); if (p > 0.2) pop(e, t, 6);
    },
  });


  // ============================================================
  //  隱藏祕境十六種妖物和牠們的異種：一招一個畫面
  // ============================================================
  const scrap = (i) => pic('m46-scrap' + i % 4, 4, 3, (q) => { const c = [['#ff8070', '#d83038'], ['#ffd070', '#d88830'], ['#f05050', '#a82030'], ['#fff0d0', '#e8b070']][i % 4]; q(c[1], 0, 0, 4, 3); q(c[0], 0, 0, 3, 1); q(c[0], 0, 0, 1, 2); });
  const basket = () => rows('m46-basket', ['...oooooo...', '..oh....ho..', '.oh......ho.', 'oooooooooooo', 'oaabaabaabbo', 'obcobcobcobo', 'oaabaabaabbo', '.obcobcobco.', '.oaabaabaco.', '..obcobcco..', '..oooooooo..'], { o: '#3c2414', h: '#a06c38', a: '#f0c880', b: '#c08c48', c: '#84582c' });
  const swal = (k) => rows('m46-swal' + (k & 1), k & 1 ? ['........oo.....', '......oobbo....', '.oo.oobbbo.....', 'oywwbbbbbbooo..', '.oowwwrbbbbbboo', '...oowwbo.oobo.', '.....obbo...oo.', '......obbo.....', '.......oo......'] : ['.......ooo.....', '......obbo.....', '.oo...obbo.....', 'oywwoobbbbooo..', '.oowwwrbbbbbboo', '...oowwbbboobo.', '.....oowbbo.oo.', '.......oobo....', '.........oo....'], { o: '#1c2440', b: '#4868b0', w: '#ffffff', y: '#f0b040', r: '#e85040' });
  const wind = ['#ffffff', '#c8e8f8', '#6898c0'];
  // 一節一節的圓片（蜈蚣鳶的身子）；頭在最前面
  const segp = (i) => pic('m46-seg' + i % 3, 15, 15, (q, o) => { const c = [['#ffe090', '#e8a030', '#8c5018'], ['#ff9080', '#d83c38', '#781820'], ['#b0f0b0', '#48a860', '#1c5834']][i % 3]; FX.disc(o, 7, 7, 7, 7, K0, 1); FX.disc(o, 7, 7, 6, 6, c[1], 1); FX.disc(o, 6, 6, 3.4, 3.4, c[0], 1); q(c[2], 3, 11, 8, 1); q(K0, 5, 6, 5, 3); q('#ffffff', 6, 6, 3, 2); q(c[2], 7, 7, 1, 1); });
  const segh = () => rows('m46-segh', ['....oooooo...', '..oorrrrrroo.', '.orryyrrrrrro', 'oorwwyrrrrrro', 'owowkwrrrbrro', 'oowwwwrrrbrro', '.oorrrrrrrrro', 'oyyorrrrrrro.', '.ooyyorrroo..', '...ooooooo...'], { o: '#341014', r: '#d83c38', y: '#f8d060', w: '#ffffff', k: '#180c10', b: '#8c2028' });
  const slip = () => pic('m46-slip', 13, 24, (q) => { q(K0, 0, 0, 13, 24); q('#f4e8c8', 1, 1, 11, 22); q('#d8c498', 10, 1, 2, 22); q('#ffffff', 1, 1, 9, 1); for (const [x, y, w] of [[3, 4, 6], [5, 3, 1], [3, 7, 6], [5, 6, 1], [3, 10, 5], [4, 12, 3], [3, 15, 6], [5, 14, 1], [3, 18, 5]]) q('#382c30', x, y, w, 1); q('#382c30', 6, 4, 1, 15); });
  const sprout = (k) => rows('m46-sprout' + k % 3, [['..oo.oo..', '.oabobao.', 'oabbobbao', '.oooboo..', '...obo...', '...obo...'], ['...ooo...', '..oprpo..', '.oprypro.', '..oprpo..', '.oooboo..', 'oabobao..', '.ooobo...'], ['...ooo...', '..owwwo..', '.owywwwo.', '..owwwo..', '...obooo.', '...obabao', '...obooo.']][k % 3], { o: '#1c3c24', a: '#a8e880', b: '#58b048', p: '#f0a0e0', r: '#d868c0', y: '#ffe070', w: '#e8f0ff' });
  const clod = (i) => stone(2 + i % 3, i, 0, ['#b08050', '#7c5430', '#543820', '#342414']);
  const bubble = (w, h) => pic(`m46-bub${w}`, w, h, (q, o) => { const r = [[0.5, 0.5, 0.36], [0.24, 0.56, 0.26], [0.76, 0.56, 0.26], [0.36, 0.34, 0.27], [0.64, 0.34, 0.27]]; for (const [d, c] of [[1.5, '#4c5c90'], [0, '#f4f8ff']]) for (const [x, y, z] of r) FX.disc(o, x * (w - 1), y * (h - 1), z * w * 0.62 + d, z * h * 0.9 + d, c, 1); for (const [x, y, z] of r.slice(3)) FX.disc(o, x * (w - 1) - 1, y * (h - 1) - 1, z * w * 0.3, z * h * 0.4, '#ffffff', 1); });
  // 袖子：一條寬寬的綢布沿著曲線，邊緣一波一波，末端散開
  const silk = (g, L, C, w) => { const k0 = ink(C), n = Math.max(1, L.length - 1), h = (i) => (w + sin(i * 0.3) * 1.2) * (0.72 + i / n * 0.42); for (let k = 0; k < 4; k++) L.forEach(([x, y], i) => { const z = h(i), m = sin(i * 0.22 + 1) * z * 0.18; if (k === 0) P(g, x - 1.5, y - z / 2 - 1, 4, z + 2, k0, 1); else if (k === 1) P(g, x - 1, y - z / 2, 3, z, C[1], 1); else if (k === 2) P(g, x - 1, y - z / 2 + m, 3, Math.max(1, z * 0.34), C[0], 1); else if (z > 4) P(g, x - 1, y + z / 2 - 1.6, 3, 1, C[2], 0.55); }); };
  const path = (A, M, Z, u, n) => { const L = [], N = n || Math.ceil((Math.hypot(M[0] - A[0], M[1] - A[1]) + Math.hypot(Z[0] - M[0], Z[1] - M[1])) / 1.8); for (let i = 0; i <= N * u; i++) L.push(bez(A, M, Z, i / N)); return L; };
  // 一縷一縷的風：細線，一段一段，尾巴淡掉；at(u) 給走到哪裡，rows 是幾縷、各偏幾格
  const windy = (g, at, u, C, rows, len = 0.2, a = 1) => { const k0 = dim(C[2], 0.62), N = 26; for (const z of [0, 1]) rows.forEach((o, k) => { const lag = k * 0.018, L = []; for (let i = 0; i <= N; i++) { const v = u - lag - i / N * len * (k % 2 ? 0.7 : 1); if (v <= 0 || v >= 1) { L.push(null); continue; } const [x, y] = at(v); L.push([x, y + o + sin(v * 30 + k) * 1.2, 1 - i / N]); } for (let i = 1; i <= N; i++) { const A = L[i - 1], B = L[i]; if (!A || !B || (k && (i + k * 5) % 13 === 12)) continue; const f = B[2], w = f > 0.55 && k < 2 ? 2 : 1, b = a * Math.min(1, f * 2.4); FX.line(g, A[0], A[1], B[0], B[1], z ? w : w + 2, z ? (f > 0.5 ? C[0] : C[1]) : k0, z ? b : b * 0.7); } }); };
  // 沒有劍的劍氣：一片光，後面散掉
  const qi = (C) => pic('m46-qi' + C.join(''), 41, 9, (q) => { for (let i = 0; i < 40; i++) { const h = i < 9 ? i * 0.42 : i < 22 ? 3.8 : 3.8 * (1 - (i - 22) / 18), k = i > 24 && i % 3 === 0; if (h < 0.4 || k) { if (!k) q(C[0], i, 4, 1, 1); continue; } const y = 4 - Math.round(h), z = Math.round(h) * 2 + 1; q(ink(C), i, y - (i < 30 ? 1 : 0), 1, z + (i < 30 ? 2 : 0)); q(C[1], i, y, 1, z); q(C[0], i, 4 - (h > 2 ? 1 : 0), 1, h > 2 ? 2 : 1); } });
  const bigpest = (C) => pic('m46-pestB' + C.join(''), 25, 66, (q) => { box(q, 9, 0, 7, 40, WOOD); for (let y = 5; y < 38; y += 7) { q(WOOD[2], 10, y, 5, 1); q(WOOD[0], 10, y + 1, 1, 3); } box(q, 4, 36, 17, 7, GOLD); q(GOLD[0], 6, 38, 12, 1); box(q, 1, 42, 23, 21, C); q(K0, 4, 63, 17, 1); q(C[2], 3, 59, 19, 3); q('#ffffff', 4, 45, 3, 10); q(C[2], 19, 45, 2, 14); for (const [x, y] of [[10, 48], [14, 53], [9, 56]]) q(C[2], x, y, 3, 1); });
  // 一朵花火：長短兩圈花瓣往外抽，頭上一點亮，最後往下掉
  const firework = (g, x, y, v, c, R) => { if (v <= 0 || v >= 1) return; const r = OUT(v) * R * 1.15, a = 1 - IN(seg(v, 0.55, 1)), dr = v * v * 9, M = 14; for (const o of [0, 1, 2]) for (let j = 0; j < M; j++) { const an = j * 2 * PI / M + 0.2, r1 = r * (j % 2 ? 0.62 : 1), r0 = r1 * (0.1 + v * 0.55), Q = (s) => [x + cos(an) * s, y + sin(an) * s * 0.94 + dr * (s / R) ** 2], A = Q(r0), B = Q(r1), M1 = Q(lerp(r0, r1, 0.55)); if (o === 0) { FX.line(g, A[0], A[1], B[0], B[1], 3, c[2], a * 0.85); P(g, B[0] - 2, B[1] - 2, 5, 5, c[2], a); } else if (o === 1) { FX.line(g, M1[0], M1[1], B[0], B[1], 2, c[1], a); P(g, B[0] - 1, B[1] - 1, 3, 3, c[1], a); } else { P(g, B[0] - 1, B[1] - 1, 2, 2, c[0], a); if (v < 0.5) P(g, B[0] - 1, B[1] - 1, 1, 1, '#ffffff', a); } } if (v < 0.26) { const k = 1 - v / 0.26; FX.disc(g, x, y, 7 * k + 1, 7 * k + 1, c[1], 0.9); FX.disc(g, x, y, 5 * k, 5 * k, '#ffffff', 1); } if (v > 0.4) for (let j = 0; j < 10; j++) { const an = j * 0.66 + 0.4, d = r * (0.4 + H(j, 75) * 0.75); if ((j + Math.floor(v * 34)) % 3) { P(g, x + cos(an) * d - 1, y + sin(an) * d * 0.9 + dr - 1, 3, 3, c[2], a * 0.6); P(g, x + cos(an) * d, y + sin(an) * d * 0.9 + dr, 1, 1, c[0], a); } } };
  const tick = () => rows('m46-tick', ['.........rr', '........rrk', '.......rrk.', 'rr....rrk..', 'rrr..rrk...', '.rrrrrk....', '..rrrk.....', '...rk......'], { r: '#e03028', k: '#8c1820' });
  const dizzy = () => rows('m46-dizzy', ['...o...', '..oyo..', 'oooyooo', 'oywyyyo', '.oyyyo.', 'oyoooyo', '.o...o.'], { o: '#6c4410', y: '#ffd850', w: '#ffffff' });
  const bird = (k) => rows('m46-bird' + (k & 1), k & 1 ? ['..........ooo........', '.........obbo........', '........obbbo........', '.ooo...obbbo.........', 'orwwooobbbboooo......', 'oywwwwbbbbbbbbbooo...', '.ooowwwwbbbbbbbbbbooo', '....oowwwwbbbbooobbbo', '......oowwooo....oobo', '........oo.........o.'] : ['.ooo.................', 'orwwoooooooo.........', 'oywwwwbbbbbbooooo....', '.ooowwwwbbbbbbbbbooo.', '....oowwwbbbbbbbbbbbo', '......oobbbooooobbboo', '.......obbbo....ooobo', '........obbbo......o.', '.........obbo........', '..........ooo........'], { o: '#18203c', b: '#4468b0', w: '#ffffff', y: '#f0b040', r: '#e85040' });
  // 從天上斜斜落下來的雨：劍、羽毛、碎玻璃、桂花
  const RAIN = { blade: (C, i, an) => rot('sword0' + C.join(''), sword(C, 0), an, 48), feather: (C, i, an) => rot('feather' + C.join(''), feather(C), an), glass: (C, i, an, v) => { const c = [['#ffffff', '#70d8ff', '#2060a8'], ['#fff0f8', '#ff88b8', '#a03068'], ['#fffce0', '#ffd050', '#a06818'], ['#f0ffe8', '#78e090', '#287840']][i % 4]; return rot('shard' + i % 3 + c.join(''), shard(c, i), v * 7 + i, 12); }, osm: (C, i, an, v) => rot('osm' + (i & 1) + C.join(''), osm(C, i), v * 5 + i, 8) };
  MD39.rain = (g, e, p) => {
    const t = e.tp, C = e.C, sub = e.sub, soft = sub === 'osm', N = soft ? 13 : 9, D = soft ? 22 : 42;
    for (let i = 0; i < N; i++) { const at = 0.17 + i * (soft ? 0.032 : 0.045), q = seg(p, at - 0.17, at), zx = t.x + (H(i, 81) - 0.5) * 34, zy = soft ? t.y - 16 + H(i, 82) * 34 : i % 3 ? GY - 2 - H(i, 83) * 4 : t.y - 8 + H(i, 82) * 14; if (q <= 0) continue; const an = dir(zx + D, zy - 110, zx, zy);
      if (q < 1) { const k = soft ? q : q * q, x = lerp(zx + D, zx, k) + (soft ? sin(q * 9 + i) * 4 : 0), y = lerp(zy - 110, zy, k); if (!soft) LIT(g, () => FX.line(g, x + D * 0.06, y - 7, x + D * 0.2, y - 24, 1, C[1], 0.6)); put(g, RAIN[sub](C, i, an, q), x, y - (sub === 'blade' ? 8 : 0)); }
      else { const v = seg(p, at, at + 0.4), st = sub === 'blade' && i % 3; if (!soft) smack(g, zx, zy, seg(p, at, at + 0.16), C, 0.6); if (v < 1) put(g, RAIN[sub](C, i, an, 1 + v * 0.3), zx + (st ? 0 : (i % 2 ? 1 : -1) * v * 8), zy - (sub === 'blade' ? 8 : 0) + (st ? 0 : v * v * 14), 1 - IN(v)); if (sub === 'glass') chips(g, zx, zy, v, 3, ['#ffffff', '#c8f0ff', '#ffd0e8'], i * 7, 12, 14); } }
    if (soft) LIT(g, () => FX.glow(g, t.x, t.y, 20, C[1], 0.3 * sin(p * PI))); if (p > 0.18) pop(e, t, 7);
  };

  const seed = (i) => rows('m46-seed' + i % 2, i % 2 ? ['..ooo..', '.owabo.', 'owaabbo', 'oaabbco', 'obbbcco', '.obcco.', '..ooo..'] : ['.ooooo.', 'owaabbo', 'oaaabco', 'oabbcco', '.occco.', '..ooo..'], { o: '#341c10', w: '#fff0d0', a: '#d89858', b: '#a86838', c: '#70401c' });
  const TEA = ['#d8f098', '#78b848', '#2c5c20'], CY = ['#f4ffff', '#88e8f0', '#286c88'], GL = ['#d0f8f0', '#58b0b8', '#1c5060'];
  const T = {
    // 採茶猴：一把茶籽撒過來，彈得到處都是；異種連背上的竹簍一起丟
    tea(g, e, p) { const f = e.from, t = e.tp, big = e.elite; if (big && e.eFirst) { const q = seg(p, 0, 0.3), v = seg(p, 0.3, 0.66), L = e.party, x1 = L[L.length >> 1].x, [x, y] = bez([f.x, f.y - 8], [(f.x + x1) / 2, t.y - 92], [x1, t.y - 30], q); put(g, rot('basket', basket(), -p * 15, 16), x - v * 20, y - sin(v * PI) * 12 + v * v * 40, 1 - IN(v)); }
      for (let i = 0; i < (big ? 9 : 6); i++) { const at = (big ? 0.24 : 0.2) + i * 0.035, q = seg(p, at - 0.2, at), Z = [t.x + (H(i, 71) - 0.5) * 18, t.y - 13 + H(i, 72) * 22]; if (q <= 0) continue; if (q < 1) { const A = big ? [e.party[e.party.length >> 1].x + 4, t.y - 48] : [f.x, f.y - 4], M = [(A[0] + Z[0]) / 2, Math.min(A[1], Z[1]) - 30 - i * 4], [x, y] = bez(A, M, Z, q); for (let j = 1; j < 9; j++) { const z = bez(A, M, Z, Math.max(0, q - j * 0.018)); P(g, z[0], z[1], 2, 1, '#fff0c8', 0.5 * (1 - j / 9)); } put(g, seed(i), x, y); } else { smack(g, Z[0], Z[1], seg(p, at, at + 0.13), ['#ffffff', '#f0d8a8', '#a07840'], 0.5); const v = seg(p, at, at + 0.44); if (v < 1) put(g, seed(i), Z[0] + (i % 2 ? 1 : -1) * (7 + i * 2) * v, Math.min(GY - 2, Z[1] - sin(v * PI) * 13 + v * v * (GY - Z[1])), 1 - IN(v)); } }
      for (let i = 0; i < 4; i++) { const v = seg(p, 0.1 + i * 0.06, 0.8 + i * 0.05); if (v > 0 && v < 1) put(g, rot('leaf' + TEA.join(''), leaf(TEA), sin(v * 8 + i) * 0.9 + i), t.x + (i - 1.5) * 13 + sin(v * 7 + i) * 5, t.y - 30 + v * 42, 1 - IN(v)); } if (p > 0.2) pop(e, t, 5); },
    // 鞘精：鞘口放出一道沒有劍的劍氣
    sheath(g, e, p) { const f = e.from, t = e.tp, C = e.C, q = seg(p, 0.08, 0.24), o = seg(p, 0.5, 0.72); LIT(g, () => FX.glow(g, f.x, f.y, 14, C[1], 0.8 * sin(seg(p, 0, 0.3) * PI))); for (let i = 0; i < 6; i++) { const an = -PI / 2 + (i - 2.5) * 0.28, r = 5 + seg(p, 0, 0.18) * 15; FX.line(g, f.x + cos(an) * 4, f.y + sin(an) * 4, f.x + cos(an) * r, f.y + sin(an) * r, 1, i % 2 ? C[1] : '#ffffff', 1 - seg(p, 0.1, 0.3)); }
      if (q > 0 && q < 1) { const an = dir(f.x, f.y, t.x, t.y); for (const [d, a] of [[0.2, 0.25], [0.1, 0.5], [0, 1]]) { const k = Math.max(0, q - d); put(g, rot('qi' + C.join(''), qi(C), an, 48), lerp(f.x, t.x + 6, k), lerp(f.y, t.y, k), a); } }
      cut(g, t.x + 23, t.y - 20, t.x - 23, t.y + 18, 2, 5 * (1 - seg(p, 0.5, 0.74)), seg(p, 0.22, 0.3), C); const sp = seg(p, 0.4, 0.66); if (sp > 0 && sp < 1) LIT(g, () => { for (const d of [-1, 1]) FX.line(g, t.x + 20 + d * sp * 5, t.y - 18 + d * sp * 4, t.x - 20 + d * sp * 5, t.y + 16 + d * sp * 4, 1, C[0], 1 - sp); }); smack(g, t.x, t.y, seg(p, 0.24, 0.5), C, 1.25); for (let i = 0; i < 6; i++) { const v = seg(p, 0.26 + i * 0.03, 0.8); if (v > 0 && v < 1) P(g, t.x + (H(i, 84) - 0.5) * 40, t.y + 12 - v * 30, 1, 3, i % 2 ? C[0] : C[1], 1 - v); } if (o < 1 && p > 0.24) pop(e, t, 7); },
    // 異種：兩片劍鞘左右夾住，封條貼下來
    clamp(g, e, p) { const t = e.tp, C = e.C, q = seg(p, 0, 0.2), o = seg(p, 0.66, 0.88), d = lerp(46, 11, q * q) + o * 16, a = (1 - o) * Math.min(1, p * 9); for (const s of [-1, 1]) put(g, rot('scabU', scab(1), 0, 8), t.x + s * d, t.y + 1 - (q < 1 ? (1 - q) * 14 : 0), a); smack(g, t.x, t.y, seg(p, 0.2, 0.44), C, 1.2); const b = seg(p, 0.24, 0.36) * a; if (b > 0) { for (const s of [-1, 1]) { FX.line(g, t.x - 15 * b, t.y - s * 12 * b, t.x + 15 * b, t.y + s * 12 * b, 4, '#54201c', a); FX.line(g, t.x - 15 * b, t.y - s * 12 * b, t.x + 15 * b, t.y + s * 12 * b, 2, '#d84c40', a); } put(g, sheet(0, 1), t.x, t.y - 1 - (1 - b) * 16, a); LIT(g, () => FX.ring(g, t.x, t.y, 14 + seg(p, 0.3, 0.7) * 10, 1.4, C[1], a * (1 - seg(p, 0.3, 0.7)))); } if (p > 0.2) pop(e, t, 7); },
    // 紙燕：一陣風繞著人轉一圈再飛走，捲起紙屑
    gust(g, e, p) { const f = e.from, t = e.tp, w = e.C, at = (u) => u < 0.3 ? [lerp(f.x, t.x + 24, u / 0.3), lerp(f.y, t.y + 4, u / 0.3)] : u < 0.72 ? [t.x + cos((u - 0.3) / 0.42 * -6.28) * 24, t.y + 4 + sin((u - 0.3) / 0.42 * -6.28) * 11] : [lerp(t.x + 24, 330, (u - 0.72) / 0.28), lerp(t.y + 4, t.y - 66, (u - 0.72) / 0.28)];
      const u = seg(p, 0, 0.84); if (u < 1) windy(g, at, u, w, [0, -6, 5, -10, 9], 0.26); if (u > 0.3 && u < 0.72) for (let i = 0; i < 16; i++) { const an = -((u - 0.3) / 0.42 * 6.28) + i * 0.16, r = 27; P(g, t.x + cos(an) * r, t.y + 4 + sin(an) * 12, 2, 1, w[1], 0.5 * (1 - i / 16)); }
      for (let i = 0; i < 7; i++) { const v = seg(p, 0.2 + i * 0.03, 0.9), an = i * 0.9 + v * 9, r = 10 + v * 18; if (v > 0 && v < 1) put(g, rot('scrap' + i % 4, scrap(i % 2 ? 3 : 0), v * 11 + i, 8), t.x + cos(an) * r, t.y + 2 + sin(an) * r * 0.5 - v * 14, 1 - IN(v)); } for (const z of [0.25, 0.42]) { cut(g, t.x + 13, t.y - 8 + z * 20, t.x - 13, t.y - 2 + z * 10, 5, 3.4 * (1 - seg(p, z + 0.08, z + 0.3)), seg(p, z - 0.02, z + 0.06), w); } smack(g, t.x, t.y, seg(p, 0.25, 0.45), w); if (p > 0.25) pop(e, t, 6); },
    // 異種：三隻小燕子排成一列掠過去，每個人身上交叉兩道風
    flock(g, e, p) { const t = e.tp, w = e.C; if (e.eFirst) for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const u = seg(p, s * 0.3 + i * 0.05, s * 0.3 + i * 0.05 + 0.34), x = s ? lerp(-16, 336, u) : lerp(e.from.x, -16, u), y = (s ? lerp(t.y - 2, t.y - 64, u) : lerp(e.from.y, t.y - 10, Math.min(1, u * 1.5))) - i * 9 + sin(u * 9 + i) * 3; if (u > 0 && u < 1) { const k = Math.floor(p * 26 + i) & 1; for (let j = 0; j < 22; j++) for (const d of [-3, 2]) P(g, x + (s ? -1 : 1) * (12 + j * 1.8), y + d + (s ? j * 0.5 : -j * 0.3), 2, 1, j < 9 ? w[0] : w[1], 0.55 * (1 - j / 22)); put(g, s ? flip('m46-bird' + k, bird(k)) : bird(k), x, y); } }
      for (const [z, s] of [[0.16, 1], [0.42, -1]]) { cut(g, t.x + 19, t.y - 13 * s, t.x - 19, t.y + 11 * s, 5 * s, 4.6 * (1 - seg(p, z + 0.12, z + 0.36)), seg(p, z - 0.03, z + 0.06), w); smack(g, t.x, t.y, seg(p, z, z + 0.2), w); } if (p > 0.16) pop(e, t, 7); },
    // 蜈蚣鳶：長長的身子從左邊落地，一節一節翻過去。一個畫面演完全隊，其他人只演被掃到的那一下
    crawl(g, e, p) { const f = e.from, t = e.tp, C = e.C, X = e.party.map((m) => m.x).sort((a, b) => a - b), xa = Math.min(t.x, X[0]), xb = X[X.length - 1], dt = e.elite ? 0.1 : 0.14, s = p * e.life, hit = 0.2; if (e.eFirst) { const at = (z) => z < 0 ? null : z < hit ? [lerp(f.x, xa - 8, z / hit), lerp(f.y, GY - 14, IN(z / hit)) - sin(z / hit * PI) * 44] : z < hit + dt * 2 + 0.06 ? [lerp(xa - 8, xb + 16, (z - hit) / (dt * 2 + 0.06)), GY - 14 - Math.abs(sin((z - hit) * 20)) * 17] : [lerp(xb + 16, f.x + 20, (z - hit - dt * 2 - 0.06) / 0.24), lerp(GY - 14, f.y - 20, (z - hit - dt * 2 - 0.06) / 0.24)], n = e.elite ? 16 : 12, done = hit + dt * 2 + 0.3; for (let i = n; i >= 0; i--) { const z = s - i * 0.017, o = at(z); if (!o || z > done) continue; if (i) { put(g, segp(e.elite ? 0 : i), o[0], o[1], 1); if (i % 2) { P(g, o[0] - 1, o[1] + 7, 2, 4, K0, 1); P(g, o[0], o[1] + 7, 1, 3, C[1], 1); } } else put(g, segh(), o[0], o[1], 1); } }
      const q = seg(p, 0.18, 0.44); smack(g, t.x, t.y + 4, q, C, 1.1); dustUp(g, t.x, seg(p, 0.16, 0.7), DUST, 5, 24); if (p > 0.18) pop(e, t, 7); },
    // 皮影武生：紅纓槍連刺三下；異種四面旗槍一起扎進來
    three(g, e, p) { for (const [at, dy] of [[0.14, -9], [0.3, 7], [0.47, -1]]) stab(g, e, p, 'spear', e.C, at, dy, 84, at > 0.4 ? 0.26 : 0.11); for (let i = 0; i < 6; i++) { const v = seg(p, 0.16 + i * 0.07, 0.7 + i * 0.05); if (v > 0 && v < 1) { const an = i * 1.05; P(g, e.tp.x + cos(an) * v * 22, e.tp.y + sin(an) * v * 16, 3, 1, i % 2 ? RED[0] : GOLD[0], 1 - v); } } if (p > 0.14) pop(e, e.tp, 7); },
    gates(g, e, p) { const t = e.tp, C = e.C, q = seg(p, 0.06, 0.2), o = seg(p, 0.34, 0.6), D = lerp(44, 9, q * q) + o * 26; for (const [i, an] of [[0, -0.62], [1, 0.62], [2, PI + 0.62], [3, PI - 0.62]]) { const x = t.x + cos(an) * D, y = t.y + sin(an) * D * 0.9, a = Math.min(1, p * 9) * (1 - o), L = i > 1 ? flip('fl46' + C.join(''), pole('flag', C, 40)) : pole('flag', C, 40); put(g, rot('gate' + i + C.join(''), L, i > 1 ? an - PI : an, 48), x + cos(an) * 18, y + sin(an) * 18, a); } for (const z of [0.2, 0.3]) smack(g, t.x, t.y, seg(p, z, z + 0.24), C, 1.3); LIT(g, () => { const k = seg(p, 0.2, 0.4); if (k > 0 && k < 1) for (const an of [-0.62, 0.62]) FX.line(g, t.x - cos(an) * 30, t.y - sin(an) * 26, t.x + cos(an) * 30, t.y + sin(an) * 26, 2, C[1], 1 - k); }); if (p > 0.2) pop(e, t, 8); },
    // 水袖：兩條白綢飛過來纏住；異種把整幅袖子甩開，花瓣跟著落
    sleeve(g, e, p) { const f = e.from, t = e.tp, C = e.C, q = OUT(seg(p, 0, 0.22)), o = seg(p, 0.6, 0.86), pull = seg(p, 0.26, 0.42); for (const [d, k] of [[-1, 0], [1, 1]]) { const Z = [t.x + d * 6, t.y + (k ? 7 : -7)], M = [(f.x + t.x) / 2, t.y + (k ? 32 : -42) * (1 - pull * 0.75)], L = path([f.x, f.y + (k ? 7 : -7)], M, Z, q).map(([x, y], i) => [x, y + sin(i * 0.5 + p * 16) * 2 * (1 - pull)]); if (o > 0) L.splice(L.length - Math.floor(L.length * o)); silk(g, L, C, 7); }
      if (q >= 0.98 && o < 1) for (const [y, r] of [[-9, 13], [0, 15], [9, 14]]) { const L = []; for (let i = 0; i <= 30; i++) { const an = PI * (i / 30); L.push([t.x + cos(an) * (r - pull * 2), t.y + y + sin(an) * 4]); } L.splice(Math.ceil(L.length * (1 - o))); silk(g, L, C, 6); } smack(g, t.x, t.y, seg(p, 0.26, 0.5), C, 1.05); if (p > 0.26) pop(e, t, 6); },
    wake(g, e, p) { const f = e.from, t = e.tp, C = e.C, s = p * e.life, P2 = ['#fff4fa', '#ff98c8', '#b04880']; if (e.eFirst) { const q = OUT(seg(s, 0, 0.3)), o = IN(seg(s, 0.5, 0.86)); for (const [d, lag] of [[-1, 0], [1, 0.1]]) { const u = CL(q * 1.1 - lag), N = 150, L = []; for (let i = Math.round(N * o); i <= N * u; i++) { const v = i / N; L.push([lerp(f.x, 16, v), lerp(f.y, t.y - 4, v) + d * sin(v * 9 - s * 9) * (5 + v * 15) * (1 - v * 0.25)]); } silk(g, L, C, 8); } }
      for (let i = 0; i < 8; i++) { const v = seg(p, 0.1 + i * 0.045, 0.76 + i * 0.03); if (v > 0 && v < 1) put(g, rot('petal' + P2.join(''), petal(P2), v * 8 + i, 12), t.x + (H(i, 85) - 0.5) * 46 + sin(v * 6 + i) * 4, t.y - 32 + v * 52, 1 - IN(v)); } smack(g, t.x, t.y, seg(p, 0.2, 0.44), C, 1.1); if (p > 0.2) pop(e, t, 7); },
    // 流沙狐：後腳刨起一片沙，往眼睛撲；異種腳下變成流沙
    kick(g, e, p) { const f = e.from, t = e.tp, C = e.C, a = 1 - seg(p, 0.66, 0.92); for (let i = 0; i < 6; i++) { const u = CL(OUT(seg(p, i * 0.016, 0.23 + i * 0.02))), X = lerp(f.x, t.x + (i - 2.5) * 7, u), Y = lerp(GY - 6, t.y - 7 + (i % 3 - 1) * 9, u) - sin(u * PI) * 24; put(g, haze([C[0], C[1], C[1]], 6 + i % 3 * 2, i), X + sin(p * 9 + i) * 3 * u, Y, 0.4 * a * Math.min(1, p * 12)); }
      for (let i = 0; i < 54; i++) { const u = CL(seg(p, H(i, 88) * 0.12, 0.2 + H(i, 88) * 0.16)), v = seg(p, 0.3, 0.95), X = lerp(f.x, t.x + (H(i, 89) - 0.5) * 44, u) + (u < 1 ? sin(i) * 3 : 0), Y = lerp(GY - 4, t.y - 18 + H(i, 90) * 30, u) - sin(u * PI) * (10 + H(i, 91) * 30) + v * v * 26; if (u > 0) P(g, X, Math.min(GY, Y), i % 3 ? 1 : 2, i % 3 ? 1 : 2, [C[0], C[1], C[1], dim(C[2], 1.25)][i % 4], a * (i % 3 ? 1 : 0.57)); }
      const s = seg(p, 0.26, 0.8); if (s > 0 && s < 1) for (const d of [-5, 5]) for (let i = 0; i < 12; i++) { const an = i * 0.62 + s * 9, r = i * 0.42; P(g, t.x + d + cos(an) * r - 0.5, t.y - 8 + sin(an) * r, 1, 1, ink(C), (1 - s)); } if (p > 0.22) pop(e, t, 5); },
    sink(g, e, p) { const t = e.tp, C = e.C, on = OUT(seg(p, 0, 0.24)) * (1 - seg(p, 0.76, 0.96)), T0 = p * 9; if (on <= 0) return; for (const [r, c] of [[30, C[2]], [27, C[1]]]) FX.disc(g, t.x, GY, r * on, r * 0.27 * on, c, 1); for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const v = i / 26, an = v * 5.4 + k * 2.09 + T0, r = (1 - v) * 27 * on; P(g, t.x + cos(an) * r - 1, GY + sin(an) * r * 0.27 - 0.5, 2 + (1 - v) * 1.5, 1, i % 3 ? C[0] : ink(C), 1 - v * 0.3); } { const h = 11 * seg(p, 0.14, 0.4) * on; for (const [d, c] of [[1, ink(C)], [0, C[1]]]) for (let x = -15; x <= 15; x++) { const z = h * Math.sqrt(Math.max(0, 1 - (x / 15.5) ** 2)) + sin(x * 0.8 + T0) * 0.8 + d; if (z > 0.6) P(g, t.x + x, GY + 1 - z, 1, z, c, 1); } for (let k = 0; k < 3; k++) for (let x = -13 + k * 2; x <= 13 - k * 2; x += 1) if ((x + k * 3 + Math.floor(T0 * 2)) % 7 < 4) P(g, t.x + x, GY - 1 - k * 3.4 * Math.min(1, h / 9) + Math.abs(x) * 0.16, 1, 1, k % 2 ? C[2] : C[0], on); } for (let i = 0; i < 14; i++) { const v = fr(p * 1.7 + H(i, 92)), an = i * 1.2 + T0; P(g, t.x + cos(an) * 27 * (1 - v) * on, GY - 4 - sin(v * PI) * 18, 2, 2, C[i % 2], on * (1 - v)); } smack(g, t.x, GY - 12, seg(p, 0.22, 0.44), C); if (p > 0.22) pop(e, t, 7); },
    // 琉璃蠍：尾針燒得通紅，扎到的地方冒煙
    hot(g, e, p) { const t = e.tp, k = e.C; MD39.sting(g, Object.assign({}, e, { sub: '', body: GL }), p); const v = seg(p, 0.17, 0.9); if (v <= 0 || v >= 1) return; LIT(g, () => FX.glow(g, t.x, t.y, 14 * (1 - v), '#ff7030', 0.7 * (1 - v))); FX.disc(g, t.x, t.y, 3.4, 3.4, '#601008', 1 - v); FX.disc(g, t.x, t.y, 2.4, 2.4, v < 0.5 ? '#ffe070' : '#ff7030', 1 - v); for (let i = 0; i < 4; i++) { const u = seg(p, 0.24 + i * 0.1, 0.72 + i * 0.07); if (u > 0 && u < 1) put(g, haze(['#ffffff', '#d8d0d0', '#908890'], 3 + u * 3 | 0, i), t.x + sin(u * 7 + i * 2) * 4, t.y - 6 - u * 24, 0.6 * (1 - u)); } cats([k[0], k[1], k[1]], t.x, t.y, seg(p, 0.17, 0.8), g, 6, 5); },
    // 提燈紙人：一盞綠燈飄過來，地上的小火一朵一朵亮；異種拿名簿點名
    guide(g, e, p) { const f = e.from, t = e.tp, C = e.C, a = 1 - seg(p, 0.72, 0.95); if (e.eFirst) for (let i = 0; i < 9; i++) { const k = seg(p, i * 0.022, i * 0.022 + 0.08) * (1 - seg(p, 0.5 + i * 0.03, 0.66 + i * 0.03)), x = lerp(f.x - 6, 24, i / 8); if (k > 0) { LIT(g, () => FX.glow(g, x, GY - 2, 9, C[1], 0.35 * k)); fire(g, x, GY + 2 + (i % 2) * 3, 3, 9 * k, p * 20 + i, C, 1); } } const u = OUT(seg(p, 0, 0.24)), x = lerp(f.x, t.x, u), y = lerp(f.y, t.y - 20, u) + sin(p * 14) * 2; LIT(g, () => FX.glow(g, x, y, 15, C[1], 0.5 * a)); put(g, lampG(C), x, y, a); burn(g, t.x, seg(p, 0.24, 0.98), p * 20 + e.seed, C, 0.72, 4); smack(g, t.x, t.y, seg(p, 0.24, 0.46), C); if (p > 0.24) pop(e, t, 6); },
    roll(g, e, p) { const t = e.tp, C = e.C, d = OUT(seg(p, 0, 0.18)), b = seg(p, 0.56, 0.86), y = lerp(t.y - 62, t.y - 3, d), a = Math.min(1, p * 9) * (1 - b); put(g, slip(), t.x, y - b * 8, a); const k = seg(p, 0.18, 0.32); if (k > 0) { const c = tick(), n = Math.round(c.width * k); g.globalAlpha = a; g.drawImage(c, 0, 0, n, c.height, Math.round(t.x - 4), Math.round(y - b * 8 - 3), n, c.height); g.globalAlpha = 1; } smack(g, t.x, t.y, seg(p, 0.3, 0.54), C, 1.1); burn(g, t.x, seg(p, 0.46, 1), p * 20 + e.seed, C, 0.8, 5); if (p > 0.3) pop(e, t, 7); },
    // 餓鬼食客：一張大嘴把人吞進去，又吐出來；異種把五種味道吸走
    gulp(g, e, p) { const t = e.tp, C = e.C, cl = seg(p, 0.08, 0.24), op = seg(p, 0.5, 0.68), gap = (1 - cl * cl) * 29 + OUT(op) * 30, a = Math.min(1, p * 12) * (1 - seg(p, 0.6, 0.76)), k = 9, G = ['#a8586c', '#6c2c44', '#3c1428'], up = jaw('gulp', ['#fff8e8', '#e8dcc0', '#a08c68'], G, k); if (a <= 0) return; FX.disc(g, t.x, t.y, 27, Math.max(3, gap + 7), '#180810', 0.78 * a * seg(p, 0, 0.1)); if (gap > 9) { FX.disc(g, t.x + 2, t.y + gap * 0.62, 15, 5, '#7c2840', a); FX.disc(g, t.x + 1, t.y + gap * 0.62 - 1, 12, 3, '#d86078', a); } const j = cl >= 1 && p < 0.5 ? sin(p * 66) * 2 : 0; put(g, up, t.x, t.y - gap - 5 + j, a); put(g, flipV('jawgulp', up), t.x, t.y + gap + 5 - j, a); smack(g, t.x, t.y, seg(p, 0.24, 0.46), C, 1.3); for (let i = 0; i < 5; i++) { const v = seg(p, 0.26 + i * 0.05, 0.66 + i * 0.05); if (v > 0 && v < 1) P(g, t.x + (H(i, 93) - 0.5) * 44, t.y + 6 + v * v * 24, 2, 4, '#c8f0e8', 1 - v); } if (p > 0.24) pop(e, t, 8); },
    five(g, e, p) { const f = e.from, t = e.tp, F = [['#ffffff', '#f0ece0', '#a8a090'], ['#e8ffb0', '#90d048', '#3c6c1c'], ['#ffc0a8', '#f05038', '#801c18'], ['#fff4a8', '#f8c838', '#98680c'], ['#c8b0e0', '#6c4890', '#281838']], M = [f.x + 3, f.y]; F.forEach((c, k) => { const L = []; for (let i = 0; i < 30; i++) { const u = seg(p, k * 0.03 + i * 0.008, 0.52 + k * 0.03 + i * 0.008); if (u <= 0 || u >= 1) continue; const [x, y] = bez([t.x + (k - 2) * 6, t.y + 6 - k * 4], [(t.x + M[0]) / 2, t.y - 44 + k * 21], M, IN(u) * 0.5 + u * 0.5); L.push([x, y + sin(u * 14 + k) * 2, (2.7 - i * 0.07) * (1 - u * 0.35)]); } trail(g, L, c); }); for (let i = 0; i < 6; i++) { const v = fr(p * 2 + i / 6), an = i * 1.05 + p * 9; P(g, t.x + cos(an) * (18 - v * 12), t.y + sin(an) * (18 - v * 12), 2, 2, F[i % 5][1], (1 - v) * (1 - seg(p, 0.6, 0.8))); } LIT(g, () => FX.glow(g, M[0], M[1], 12, '#ffd8a0', 0.5 * sin(seg(p, 0.3, 1) * PI))); smack(g, t.x, t.y, seg(p, 0.14, 0.38), e.C); if (p > 0.16) pop(e, t, 6); },
    // 搗藥兔：大藥杵砸一下；異種邊搗邊灑綠色的藥粉
    heavy(g, e, p) { const t = e.tp, C = e.C, q = seg(p, 0.02, 0.22), b = seg(p, 0.5, 0.7), c = bigpest(C), y = lerp(t.y - 122, t.y - 47, q * q) - b * 26; if (q > 0 && b < 1) { g.globalAlpha = 1 - b; g.drawImage(c, Math.round(t.x - c.width / 2), Math.round(y)); if (q < 1) LIT(g, () => { for (const d of [-9, -4, 4, 9]) FX.line(g, t.x + d, y - 4, t.x + d, y - 26, 1, C[0], 0.7 * q); }); } K.pxCracks(g, t.x, GY, 30, 3, 1 - IN(seg(p, 0.22, 0.86)) - (p < 0.22 ? 1 : 0), C[1]); smack(g, t.x, t.y, seg(p, 0.22, 0.5), C, 1.6); floor(g, t.x, seg(p, 0.22, 0.7), C[0], 36); dustUp(g, t.x, seg(p, 0.22, 0.86), DUST, 7, 34, 6); chips(g, t.x, GY - 6, seg(p, 0.22, 0.86), 9, [C[0], '#98c868', '#5c8c40'], 4, 30, 28); if (p > 0.22) { pop(e, t, 9); FX.once(e, 'sh', () => { E.shake = Math.max(E.shake || 0, 0.3); }); } },
    herb(g, e, p) { const f = e.from, t = e.tp, C = e.C; for (const [i, z] of [[0, 0.17], [1, 0.45]]) { const q = seg(p, z - 0.15, z), b = seg(p, z + 0.05, z + 0.17); if (q > 0 && b < 1) put(g, pestle(C), t.x + 1, lerp(t.y - 62, t.y - 22, q * q) - b * 20, i ? 1 - b : 1); smack(g, t.x, t.y - 2, seg(p, z, z + 0.18), C, 0.9); } for (let i = 0; i < 7; i++) { const v = seg(p, 0.16 + i * 0.05, 0.8 + i * 0.03); if (v > 0 && v < 1) put(g, haze(['#f4ffe0', '#98e070', '#488838'], 5 + i % 3 * 2, i), t.x + cos(i * 0.9) * OUT(v) * 23, t.y + 8 + sin(i * 0.9) * 6 - v * 16, 0.55 * (1 - v)); } for (let i = 0; i < 5; i++) { const v = seg(p, 0.16 + i * 0.07, 0.74 + i * 0.06); if (v > 0 && v < 1) put(g, rot('leaf' + TEA.join(''), leaf(TEA), v * 8 + i), t.x + (i - 2) * 11 * OUT(v), t.y - 2 - sin(v * PI) * 24 + v * v * 20, 1 - v); } if (e.eFirst) for (let i = 0; i < 10; i++) { const v = seg(p, 0.3 + i * 0.04, 0.66 + i * 0.04); if (v > 0 && v < 1) { const [x, y] = bez([t.x + 20, t.y - 8], [(t.x + f.x) / 2, t.y - 52], [f.x + 8, f.y + 4], v); P(g, x - 1, y - 1, 3, 3, i % 2 ? '#d8ffb0' : '#80e068', sin(v * PI)); } } if (p > 0.16) pop(e, t, 6); },
    // 異種的桂花：花香裡有酒，人站不穩
    drunk(g, e, p) { const t = e.tp, C = e.C, a = sin(Math.min(1, p * 1.12) * PI); for (let i = 0; i < 6; i++) put(g, haze(['#fff0c8', '#f8b860', '#c87838'], 8 + i % 2 * 3, i), t.x + cos(i * 1.05 + p * 4) * 17, t.y + 3 + sin(i * 1.05 + p * 4) * 11, 0.42 * a); for (let i = 0; i < 9; i++) { const v = seg(p, H(i, 81) * 0.3, 0.58 + H(i, 82) * 0.4); if (v > 0 && v < 1) put(g, rot('osm' + (i & 1) + C.join(''), osm(C, i), v * 6 + i, 8), t.x + (i - 4) * 6.4 + (H(i, 83) - 0.5) * 5 + sin(v * 7 + i * 2) * 5, t.y - 30 + v * 50, Math.min(1, v * 7, (1 - v) * 4)); } const s = seg(p, 0.26, 0.9); if (s > 0 && s < 1) for (let i = 0; i < 4; i++) { const an = i * PI / 2 + p * 13; if (sin(an) > -0.9) put(g, dizzy(), t.x + cos(an) * 12, t.y - 21 + sin(an) * 3, Math.min(1, s * 5, (1 - s) * 4)); } smack(g, t.x, t.y, seg(p, 0.22, 0.46), C); if (p > 0.22) pop(e, t, 6); },
    // 夢遊獾：頭上一個夢的泡泡，拳頭從夢裡伸出來；異種在夢裡翻過一座山
    dream(g, e, p) { const t = e.tp, C = e.C, on = OUT(seg(p, 0, 0.16)) * (1 - seg(p, 0.66, 0.86)), q = seg(p, 0.14, 0.27), b = seg(p, 0.36, 0.52), bx = t.x + 27, by = t.y - 45; if (on > 0.25) { put(g, bubble(39, 25), bx, by, on); FX.disc(g, bx - 15, by + 17, 3, 3, '#4c5c90', on); FX.disc(g, bx - 15, by + 17, 2, 2, '#f4f8ff', on); } if (q > 0 && b < 1) { const k = q * q * (1 - b), x = lerp(bx - 4, t.x + 11, k), y = lerp(by + 4, t.y - 9, k); put(g, rot('paw' + C.join(''), fist('bear', C), -0.85, 24), x, y, 1); } smack(g, t.x, t.y, seg(p, 0.27, 0.52), ['#ffffff', '#ffe8a0', '#c08838'], 1.35); floor(g, t.x, seg(p, 0.27, 0.7), C[1], 26); for (let i = 0; i < 3; i++) { const v = fr(p * 1.1 + i / 3); put(g, zed(5 + i % 2 * 2), bx + 10 + v * 14, by - 6 - v * 20, sin(v * PI) * on); } if (p > 0.27) pop(e, t, 8); },
    earth(g, e, p) { const t = e.tp, k = OUT(seg(p, 0.02, 0.2)) * (1 - seg(p, 0.62, 0.84)); if (k > 0) { for (const [d, c] of [[2, '#2c1c10'], [0, '#7c5430'], [-3, '#b08050']]) for (let x = -24; x <= 24; x++) { const h = (15 * (1 - (x / 24) ** 2) + sin(x * 0.9) * 1.6) * k + d; if (h > 0.5) P(g, t.x + x, GY + 2 - h, 1, d < 0 ? 2 : h, c, 1); } for (let i = 0; i < 6; i++) P(g, t.x - 15 + i * 6, GY - 3 * k - (i % 2) * 4 * k, 2, 2, '#e0b078', 1); } chips(g, t.x, GY - 10, seg(p, 0.14, 0.84), 8, ['#b08050', '#7c5430', '#543820'], 3, 32, 34); for (let i = 0; i < 3; i++) { const v = seg(p, 0.14 + i * 0.03, 0.62 + i * 0.09); if (v > 0 && v < 1) put(g, rot('clod' + i, clod(i), v * 6, 12), t.x + (i - 1) * 21 * OUT(v) + i * 3, GY - 12 - sin(v * PI) * (22 + H(i + e.seed, 97) * 24) + v * 10, 1 - IN(v)); } smack(g, t.x, t.y + 4, seg(p, 0.16, 0.42), ['#ffffff', '#f0c890', '#8c5c34'], 1.25); dustUp(g, t.x, seg(p, 0.14, 0.86), ['#e0c090', '#a88458', '#6c5030'], 6, 30, 6); if (p > 0.16) pop(e, t, 7); },
    // 瞌睡菇：紫色的孢子一開一合，冒著 z；異種灑過的地方長出花
    doze(g, e, p) { const f = e.from, t = e.tp, C = e.C, u = OUT(seg(p, 0, 0.25)), a = 1 - seg(p, 0.7, 0.96), sp = e.elite; for (let i = 0; i < 5; i++) { const k = CL(u * 1.3 - i * 0.055), an = i * 1.26 + p * 2; put(g, haze(C, 8 + i % 3 * 2, i), lerp(f.x, t.x + cos(an) * 14, k), lerp(f.y, t.y + 3 + sin(an) * 11, k) - sin(k * PI) * 12, 0.36 * a * Math.min(1, p * 9)); } for (let i = 0; i < 10; i++) { const k = CL(u * 1.2 - H(i, 94) * 0.2), v = fr(p * 0.9 + H(i, 95)), X = lerp(f.x, t.x + (H(i, 96) - 0.5) * 44 + sin(v * 7 + i) * 3, k), Y = lerp(f.y, t.y - 24 + v * 44, k); FX.disc(g, X, Y, 2, 2, ink(C), a * sin(v * PI)); P(g, X - 1, Y - 1, 2, 2, C[0], a * sin(v * PI)); } for (let i = 0; i < 3; i++) { const v = seg(p, 0.2 + i * 0.14, 0.62 + i * 0.16); if (v > 0 && v < 1) put(g, zed(5 + i * 2), t.x + 9 + v * 12 + sin(v * 7) * 3, t.y - 15 - v * 24, sin(v * PI)); }
      if (sp) for (let i = 0; i < 5; i++) { const k = OUT(seg(p, 0.3 + i * 0.05, 0.46 + i * 0.05)) * (1 - seg(p, 0.86, 1)), c = sprout(i), n = Math.round(c.height * k); if (n > 0) { g.globalAlpha = 1; g.drawImage(c, 0, 0, c.width, n, Math.round(t.x - 20 + i * 9), GY + 2 - n, c.width, n); } } if (p > 0.24) pop(e, t, 6); },
    // 爆竹童子：一串鞭炮掛下來，從尾巴一顆一顆炸上去；異種滿地開花
    string(g, e, p) { const t = e.tp, C = e.C, d = OUT(seg(p, 0, 0.14)), N = 9, top = lerp(t.y - 92, t.y - 34, d), on = seg(p, 0.14, 0.74) * N; FX.line(g, t.x + 2, top - 10, t.x + 2, top + Math.max(0, N - on) * 6, 1, '#f0d090', 1 - seg(p, 0.7, 0.8)); for (let i = 0; i < N; i++) { const j = N - 1 - i, x = t.x + 2 + (j % 2 ? 4 : -4) + sin(p * 30 + j) * (on > 0 ? 1.4 : 0.4), y = top + j * 6; if (i >= on) { put(g, firecr(j), x, y); continue; } const v = (on - i) / 2.4; if (v < 1) { smack(g, x, y, Math.max(0.02, v), C, 0.72); } } for (let i = 0; i < 16; i++) { const v = seg(p, 0.16 + i * 0.036, 0.52 + i * 0.03); if (v > 0 && v < 1) put(g, rot('scrap' + i % 4, scrap(i), v * 12 + i, 8), t.x + (H(i, 97) - 0.5) * 54 * OUT(v), top + 46 - i * 2.6 - sin(v * PI) * 12 + v * v * 26, 1 - IN(v)); } for (let i = 0; i < 4; i++) { const v = seg(p, 0.24 + i * 0.13, 0.66 + i * 0.1); if (v > 0 && v < 1) put(g, haze(['#ffffff', '#d8d0c8', '#948c88'], 7, i), t.x + (i % 2 ? 9 : -9) * (1 + v), top + 40 - i * 10 - v * 12, 0.5 * (1 - v)); } if (p > 0.16) pop(e, t, 5); },
    bloom(g, e, p) { const t = e.tp, B = [['#fff8c0', '#ff6048', '#a81828'], ['#ffffff', '#ffd048', '#b06810'], ['#fff0f8', '#ff78b0', '#a02860']]; for (const [i, dx, at, y0] of [[0, 0, 0.16, -4], [1, -15, 0.3, 12], [2, 14, 0.42, 8], [3, 2, 0.55, -18]]) { const v = seg(p, at, at + 0.42), c = B[i % 3], x = t.x + dx, y = t.y + y0; if (p < at && p > at - 0.14) { const u = seg(p, at - 0.14, at); put(g, firecr(i), x + 10 * (1 - u), lerp(GY - 3, y, u)); P(g, x + 10 * (1 - u), lerp(GY + 3, y + 7, u), 1, 4, '#ffe080', 1); } if (v <= 0 || v >= 1) continue; firework(g, x, y, v, c, i === 3 ? 24 : 20); } for (let i = 0; i < 12; i++) { const v = seg(p, 0.2 + i * 0.04, 0.66 + i * 0.03); if (v > 0 && v < 1) put(g, rot('scrap' + i % 4, scrap(i), v * 12 + i, 8), t.x + (H(i, 98) - 0.5) * 60, t.y - 24 + v * 46, 1 - IN(v)); } dustUp(g, t.x, seg(p, 0.2, 0.9), ['#ffffff', '#d8d0c8', '#948c88'], 5, 26, 5); if (p > 0.16) pop(e, t, 8); },
    // 紙門神：大戟橫過來攔住；異種兩扇門板從兩邊合上
    bar(g, e, p) { const f = e.from, t = e.tp, C = e.C, q = seg(p, 0, 0.19), o = seg(p, 0.56, 0.76), y = t.y + 1, x = lerp(f.x, t.x - 19, q * q); from(g, f, () => { LIT(g, () => { if (q < 1) for (const d of [-5, 0, 5]) FX.line(g, x + 8, y + d, x + 48, y + d, 1, C[0], 0.6 * q); }); thrust(g, 'ji', C, x + o * 20, y, 0, 1 - o, 96); }); smack(g, t.x + 2, y, seg(p, 0.19, 0.46), C, 1.35); swing(g, t.x + 8, y, 22, 24, -1.5, 1.5, 0, seg(p, 0.19, 0.32), 5 * (1 - seg(p, 0.34, 0.56)), C); const k = seg(p, 0.24, 0.34) * (1 - o); LIT(g, () => { for (let i = 0; i < 5; i++) P(g, t.x + 17 + i, y - 24, 1, 46, i === 2 ? C[0] : C[1], 0.4 * k); }); chips(g, t.x, t.y, seg(p, 0.19, 0.7), 7, ['#fff4c0', C[1], C[2]], 6, 22, 20); if (p > 0.19) pop(e, t, 7); },
    doors(g, e, p) { const t = e.tp, C = e.C, q = seg(p, 0, 0.22), o = seg(p, 0.52, 0.78), W = 15, d = lerp(58, W / 2, q * q) + OUT(o) * 24, a = Math.min(1, p * 10) * (1 - o); if (a > 0) for (const s of [1, 0]) put(g, door(s, W, 46), t.x + (s ? -d : d), GY - 22, a * (q < 1 ? 1 : 0.92)); const k = seg(p, 0.22, 0.5); LIT(g, () => { if (k > 0 && k < 1) { P(g, t.x - 1, GY - 48, 3, 48, C[0], 1 - k); FX.glow(g, t.x, t.y, 25, C[1], 0.6 * (1 - k)); } }); smack(g, t.x, t.y, seg(p, 0.22, 0.48), C, 1.5); dustUp(g, t.x, seg(p, 0.22, 0.84), DUST, 6, 30, 5); if (p > 0.22) { pop(e, t, 8); } },
    // 鐵角岩羊的異種：鐵索橋被踏斷，鐵環亂飛
    chainbreak(g, e, p) { const t = e.tp, I = ['#e0e8f0', '#98a8b8', '#485868']; MD39.slam(g, e, p); const on = 1 - seg(p, 0.1, 0.16); for (let i = 0; i < 9; i++) { const v = seg(p, 0.08, 0.78), x0 = t.x - 24 + i * 6; if (on > 0) { put(g, link(I, i), x0, GY - 15 + sin(i / 8 * PI) * 5, on); continue; } const s = i - 4, x = x0 + s * 6 * OUT(v), y = GY - 12 - sin(v * PI) * (20 + H(i, 99) * 26) + v * v * 12; if (v < 1) put(g, rot('link' + (i & 1) + I.join(''), link(I, i), v * 11 * (s < 0 ? -1 : 1), 16), x, Math.min(GY, y), 1 - IN(v)); } },
  };
  const lampG = (C) => rows('m46-lampg' + C.join(''), ['...ok', '..okk', '.oaaa', 'oaaww', 'oaaww', 'oaaww', '.oaaa', '..okk', '...ob', '....b'], { o: ink(C), k: '#3c5048', a: C[1], w: C[0], b: C[2] }, true);
  const OWN = { five: 1, herb: 1, drunk: 1, sink: 1, clamp: 1, wake: 1, doze: 1 };   // 已經畫出吸、補、封的樣子，異種那一層不再疊
  MD39.trick = (g, e, p) => { const f = T[e.sub]; if (OWN[e.sub]) e.own = 1; if (f) f(g, e, p); };


  // ---------- 異種：出手時腳邊竄起妖火，再演出牠多做的那一件事 ----------
  // 原本是畫在身上的圓圈、六角框、直條和叉叉，把妖物和人都蓋住了
  const VIO = ['#f4dcff', '#b868f0', '#4c1c78'], IRE = ['#ffe8a8', '#ff5030', '#801818'];
  const plate = () => pic('m46-plate', 21, 19, (q) => { const hex = (r, c, ox = 0, oy = 0) => { const n = Math.round(r * 0.88); for (let y = -n; y <= n; y++) { const w = Math.round(r - Math.abs(y) * 0.56); q(c, 10 - w + ox, 9 + y + oy, w * 2 + 1, 1); } }; hex(10, '#16304c'); hex(9, '#3c84ac'); hex(8, '#dcf8ff', -1, -1); hex(8, '#8cd4ec'); hex(6, '#2c6890'); hex(5, '#dcf8ff', 0, 0); hex(4, '#a4e0f4', 1, 1); q('#ffffff', 6, 4, 4, 1); q('#ffffff', 7, 7, 3, 2); });
  const plus = () => rows('m46-plus', ['..ooo..', '..oao..', 'oooaooo', 'oaaabbo', 'ooobooo', '..obo..', '..ooo..'], { o: '#1c5428', a: '#e8ffd0', b: '#70e070' });
  const vein = () => rows('m46-vein', ['..oo...oo..', '.oaro.oaro.', 'oarro.oarro', 'orro...orro', '.oo.....oo.', '...........', '.oo.....oo.', 'orro...orro', 'oarro.oarro', '.oaro.oaro.', '..oo...oo..'], { o: '#58101c', a: '#ff9880', r: '#e83030' });
  const talis = () => pic('m46-talis', 11, 19, (q) => { q('#6c4414', 0, 0, 11, 19); q('#f8d868', 1, 1, 9, 17); q('#fff0a8', 1, 1, 8, 1); q('#fff0a8', 1, 1, 1, 15); q('#d8a838', 9, 2, 1, 16); for (const [x, y, w, h] of [[3, 3, 5, 1], [5, 2, 1, 6], [3, 6, 5, 1], [3, 9, 1, 3], [7, 9, 1, 3], [3, 9, 5, 1], [5, 11, 1, 5], [3, 14, 2, 1], [6, 13, 2, 1]]) q('#c02c20', x, y, w, h); });
  const down = () => rows('m46-down', ['.ooooo.', '.oaabo.', '.oaabo.', 'ooaaboo', 'oaabbbo', '.oabbo.', '..obo..', '...o...'], { o: '#58101c', a: '#ffa890', b: '#e04838' });
  // 從人身上被吸走的東西，一顆一顆飛回妖物那邊
  const suck = (g, e, p, Z, C, at = 0.3) => { const t = e.tp; for (let i = 0; i < 7; i++) { const v = seg(p, at + i * 0.045, at + 0.36 + i * 0.045); if (v <= 0 || v >= 1) continue; const [x, y] = bez([t.x, t.y], [(t.x + Z[0]) / 2, t.y - 34 + i * 9], Z, v); FX.disc(g, x, y, 2.6, 2.6, ink(C), 1); FX.disc(g, x, y, 1.7, 1.7, C[1], 1); P(g, x - 1, y - 1, 1, 1, '#ffffff', 1); } };
  MD39._eliteX = (g, e, p) => {
    const t = e.tp, B = e.P || { x: e.from.x + 12, y: e.from.y + 4, h: 48, feet: 166, top: 110 }, h = B.h || 48, k = e.own ? '' : e.ekind, feet = Math.min(168, B.feet || 166);
    if (e.eFirst) { const C = k === 'rage' ? IRE : VIO, end = k === 'rage' ? 0.9 : 0.5; for (let i = 0; i < 8; i++) { const d = i - 3.5, u = seg(p, (i % 3) * 0.03, end + (i % 3) * 0.04); if (u > 0 && u < 1) fire(g, B.x + d * h * 0.13, feet + 2 - Math.abs(d) * 0.5, 3 + (i % 2), (8 + H(i, 61) * 12) * Math.min(1, sin(u * PI) * 1.6), p * 24 + i * 1.7, C, 1); } }
    FX.once(e, 'elPop', () => { if (!e.miss) E.burst(t.x, t.y, 9, ['#ffffff', e.C[1], '#b868f0'], 62, 0.45); });
    if (k === 'drain' && !e.miss) suck(g, e, p, [B.x - h * 0.1, B.y], ['#ffd8f0', '#e04878', '#681838']);
    else if (k === 'shell' && e.eFirst) for (let i = 0; i < 6; i++) { const q = OUT(seg(p, 0.12 + i * 0.05, 0.26 + i * 0.05)), o = seg(p, 0.78 + i * 0.02, 0.94 + i * 0.01), an = -PI / 2 + i * PI / 3, r = Math.max(20, h * (0.74 - q * 0.26)); if (q > 0 && o < 1) put(g, plate(), B.x + cos(an) * r, B.y + sin(an) * r * 0.94, Math.min(1, q * 2) * (1 - o)); }
    else if (k === 'mend' && e.eFirst) for (let i = 0; i < 7; i++) { const v = seg(p, 0.16 + i * 0.07, 0.58 + i * 0.06); if (v > 0 && v < 1) put(g, plus(), B.x + (H(i, 62) - 0.5) * h * 0.95, feet - 6 - v * h * 0.85, Math.min(1, v * 6, (1 - v) * 3)); }
    else if (k === 'rage' && e.eFirst) { const a = seg(p, 0.1, 0.16) * (1 - seg(p, 0.8, 0.95)); if (a > 0) put(g, vein(), B.x + h * 0.3, (B.top || B.y - h / 2) + 6 + (Math.floor(p * 14) & 1), a); }
    else if (k === 'call' && e.eFirst) for (const at of [0.06, 0.2, 0.34]) { const v = seg(p, at, at + 0.42); if (v > 0 && v < 1) for (const s of [-1, 1]) for (let j = -6; j <= 6; j++) { const r = h * 0.3 + v * h * 0.55, an = j * 0.13; P(g, B.x + s * cos(an) * r - 1, B.y - h * 0.16 + sin(an) * r, 2, 2, Math.abs(j) > 4 ? '#c08030' : '#ffe090', (1 - v) * 0.95); } }
    else if (k === 'seal' && !e.miss) { const q = seg(p, 0.2, 0.32), a = Math.min(1, q * 3) * (1 - seg(p, 0.8, 0.96)); if (a > 0) put(g, talis(), t.x, lerp(t.y - 20, t.y + 2, q * q), a); }
    else if (k === 'weak' && !e.miss) for (const d of [-12, 12]) for (let i = 0; i < 2; i++) { const v = seg(p, 0.2 + i * 0.22, 0.62 + i * 0.24); if (v > 0 && v < 1) put(g, down(), t.x + d, t.y - 14 + v * 22, Math.min(1, v * 6, (1 - v) * 4)); }
    return e.eFirst ? { flash: p < 0.09 ? 0.2 * (1 - p / 0.09) : 0, dark: p < 0.35 ? 0.14 * (1 - p / 0.35) : 0 } : {};
  };

  // ============================================================
  //  擂台上的人：拿什麼兵器，就看得到什麼兵器
  // ============================================================
  // 原本二十四個人不管用什麼，出手全是同一道淡藍色的刀光。man 是打一個人的，mansw 是從右邊掃過全隊的
  const lookOf = (e) => (ENEMIES[e.who] || {}).look || {};
  const skinT = (e) => { const c = lookOf(e).skin || '#e8b48c'; return [dim(c, 1.14), c, dim(c, 0.64)]; };
  const clothT = (e) => { const L = lookOf(e), c = L.cloth || '#8a7a60'; return [c, L.clothS || dim(c, 0.7)]; };
  const COPPER = ['#ffd8a0', '#d88848', '#7c3c1c'], STEEL = ['#ffffff', '#c4d0dc', '#5c6878'], WINE = ['#fff4d0', '#f0b860', '#9c5c1c'], OIL = ['#ffb070', '#f04020', '#8c1410'], SEA = ['#f0fcff', '#70c8f0', '#2868a8'];
  const W4 = {
    fist: (T, S) => rows('m46h-fist' + T[1] + S[0], ['...oooooooo.......', '.ooabbbbbbooooooo.', 'oaaobbbbbbbosssSSo', 'oaaaoaabbbbosssSSo', '.oooaaabbbbosssSSo', 'oaaaoaabbbbosssSSo', 'oaaaoaabbbbosssSSo', '.oooaaabbbcosssSSo', 'oaaaoabbbccosssSSo', 'oabbobbbcccosssSSo', '.oooocccccooosSSo.', '.....oooooo..ooo..'], { o: dim(T[2], 0.42), a: T[0], b: T[1], c: T[2], s: S[0], S: S[1] }),
    gourd: () => rim('h-gourd', 24, 33, '#34180c', (q, o) => { const C = ['#ffdca0', '#dc9040', '#94501c']; FX.disc(o, 12, 9, 6, 6, C[2], 1); FX.disc(o, 11.4, 8.4, 5, 5, C[1], 1); FX.disc(o, 9.6, 6.8, 2, 2, C[0], 1); FX.disc(o, 12, 22, 11, 10, C[2], 1); FX.disc(o, 11, 21, 9.6, 8.6, C[1], 1); FX.disc(o, 7.6, 17.6, 3.2, 3, C[0], 1); o.globalAlpha = 1; q('#7c2018', 10, 0, 4, 4); q('#e05040', 10, 0, 3, 3); q('#a82820', 7, 13, 11, 3); q('#f06048', 7, 13, 11, 1); q('#c83028', 17, 15, 2, 6); q('#f06048', 17, 15, 1, 6); q('#c83028', 16, 21, 4, 3); }),
    ladle: () => rim('h-ladle', 48, 19, '#341408', (q, o) => { q(COPPER[2], 14, 5, 20, 3); q(COPPER[1], 14, 4, 20, 3); q(COPPER[0], 14, 4, 20, 1); q(WOOD[1], 33, 3, 15, 5); q(WOOD[0], 33, 3, 15, 1); q(WOOD[2], 33, 7, 15, 1); q(GOLD[1], 32, 3, 2, 5); FX.disc(o, 9, 9, 9, 9, COPPER[2], 1); FX.disc(o, 8, 8, 8, 8, COPPER[1], 1); FX.disc(o, 5, 10, 2, 4, COPPER[0], 1); o.globalAlpha = 1; o.clearRect(0, 0, 19, 4); q(COPPER[0], 0, 4, 18, 2); q('#c02818', 2, 5, 14, 2); q('#ff7048', 4, 5, 5, 1); }),
    // 大蒲扇
    pfan: () => rim('h-pfan', 40, 29, '#3c2408', (q, o) => { const C = ['#fff0b8', '#e0b458', '#9c6c24']; FX.disc(o, 14, 14, 14, 14, '#a83020', 1); FX.disc(o, 14, 14, 12.6, 12.6, C[1], 1); FX.disc(o, 11, 10, 6, 5, C[0], 0.7); o.globalAlpha = 1; for (let i = -4; i <= 4; i++) { const a = PI + i * 0.3; seam(q, C[2], 26, 14, 26 + cos(a) * 23, 14 + sin(a) * 13 * (1 - Math.abs(i) * 0.02), 1); } q(WOOD[1], 26, 12, 14, 4); q(WOOD[0], 26, 12, 14, 1); q(WOOD[2], 26, 15, 14, 1); q(C[2], 24, 11, 4, 6); q(C[0], 24, 11, 3, 1); }),
    hammer: () => pic('m46h-hammer', 46, 25, (q) => { box(q, 14, 9, 32, 7, WOOD); for (let x = 32; x < 44; x += 4) q('#c8a070', x, 10, 2, 5); box(q, 2, 1, 15, 23, IRON); box(q, 0, 3, 5, 19, ['#e8f0f4', '#98a8b0', '#4c585f']); box(q, 7, 0, 5, 25, GOLD); q('#ffffff', 1, 5, 1, 8); }),
    bellows: () => pic('m46h-bellows', 43, 27, (q) => { box(q, 0, 12, 8, 7, IRON); q(K0, 0, 14, 2, 3); box(q, 6, 2, 29, 24, WOOD); for (const y of [9, 17]) { q(K0, 7, y, 27, 1); q(WOOD[0], 7, y + 1, 27, 1); } for (const x of [7, 30]) { box(q, x - 1, 1, 5, 26, GOLD); } q('#c83028', 15, 11, 10, 5); q('#ffd870', 17, 12, 6, 3); box(q, 34, 12, 7, 4, WOOD); box(q, 38, 7, 5, 14, WOOD); }),
    poker: () => rim('h-poker', 54, 5, '#140c0c', (q) => { q('#6c4c38', 16, 1, 38, 3); q('#94705a', 16, 1, 38, 1); q('#3c2820', 16, 3, 38, 1); for (const x of [24, 33, 41]) q('#3c2820', x, 1, 2, 2); q('#3c2018', 9, 1, 8, 3); q('#c03018', 4, 0, 6, 5); q('#ff8030', 1, 0, 5, 5); q('#ffe890', 0, 1, 3, 3); q('#ff8030', 11, 2, 2, 1); q('#ff8030', 14, 1, 1, 1); }),
    oar: () => rim('h-oar', 64, 13, '#2c1810', (q) => { q(WOOD[1], 20, 5, 44, 3); q(WOOD[0], 20, 5, 44, 1); q(WOOD[2], 20, 7, 44, 1); for (let x = 0; x < 24; x++) { const h = Math.round(x < 3 ? 3 + x : x < 16 ? 6 : 6 - (x - 16) * 0.55); q(WOOD[1], x, 6 - h, 1, h * 2 + 1); q('#d8a878', x, 6 - h, 1, Math.max(1, Math.round(h * 0.4))); q(WOOD[2], x, 6 + h - 1, 1, 2); } q('#e8f4f8', 0, 4, 5, 5); q(WOOD[2], 6, 6, 17, 1); q('#e8d8b0', 54, 4, 8, 5); q('#a88858', 54, 7, 8, 2); }),
    // 踢出去的一條腿，鞋底朝左
    leg: (P2, B) => rim('h-leg' + P2 + B, 38, 15, '#10141c', (q) => { const A = [dim(P2, 1.5), dim(P2, 1.15), dim(P2, 0.72)], D = [dim(B, 1.3), B, dim(B, 0.66)]; for (let x = 15; x < 38; x++) { const h = Math.round(7 + (x - 15) * 0.22), y = 8 - (h >> 1); q(A[1], x, y, 1, h); q(A[0], x, y, 1, 2); q(A[2], x, y + h - 2, 1, 2); } q('#f0ece0', 13, 3, 4, 10); q('#b8b0a0', 13, 10, 4, 3); q(D[1], 3, 2, 11, 11); q(D[0], 3, 2, 11, 2); q(D[2], 3, 11, 11, 2); q(D[1], 1, 0, 6, 14); q(D[0], 2, 0, 5, 2); q('#f4ecd8', 0, 1, 2, 13); q('#a89c88', 0, 9, 2, 5); }),
    // 張開的手掌（掌氣）
    hand: (C) => rim('h-hand' + C.join(''), 23, 26, ink(C), (q) => { for (const [x, y, h] of [[3, 4, 11], [7, 1, 14], [11, 0, 15], [15, 3, 12]]) { q(C[1], x, y + 1, 3, h); q(C[0], x, y, 2, h); q(C[2], x + 2, y + 2, 1, h); } q(C[1], 2, 13, 17, 9); q(C[0], 3, 13, 9, 5); q(C[2], 4, 21, 13, 2); q(C[1], 5, 22, 11, 3); seam(q, C[1], 18, 18, 21, 11, 3); q(C[0], 20, 10, 2, 3); q('#ffffff', 6, 15, 4, 2); q(C[2], 5, 18, 10, 1); q(C[2], 12, 14, 1, 4); }),
    bfly: (C, k) => of('hfly2' + (k & 1), k & 1 ? ['.....ooo.......', '...ooaaao......', '..oaaaabo......', '.oaawabbok.....', '.oaaabbbok.....', '..oobbbbokk....', '...obbabokk....', '..oaabbbokk....', '..oabwbookk....', '...oabo.okk....', '....oo...k.....'] : ['.ooo.......ooo.', 'oaaaoo...ooaaao', 'oaawabo.obawaao', 'oaaabbbkbbbaaao', '.oaabbbkbbbaao.', '..oobbbkbbboo..', '..oabbokobbao..', '.oaawbokobwaao.', '.oaabo.k.obaao.', '..oao..k..oao..', '...o...k...o...'], C, false, { k: '#201428' }),
    // 西域彎刀：刀尖朝左往上翹
    saber: () => rim('h-saber', 46, 19, '#1c2430', (q) => { for (let x = 0; x < 33; x++) { const u = x / 32, cy = 2 + 12 * Math.sin(u * PI * 0.62) * (1 - u * 0.24), w = 1 + 6 * Math.pow(Math.sin(Math.min(1, u * 1.5 + 0.02) * PI * 0.5), 1.2) * (1 - Math.max(0, u - 0.5) * 0.5), a = Math.round(cy - w / 2), h = Math.max(1, Math.round(w)); q('#c8d4e0', x, a, 1, h); q('#7c8a9c', x, a, 1, Math.max(1, Math.round(h * 0.3))); q('#ffffff', x, a + h - Math.max(1, Math.round(h * 0.34)), 1, Math.max(1, Math.round(h * 0.34))); } q(GOLD[2], 32, 4, 3, 12); q(GOLD[1], 31, 4, 3, 11); q(GOLD[0], 31, 4, 3, 2); q('#8c2030', 35, 7, 8, 5); q('#d84850', 35, 7, 8, 1); for (const x of [36, 39, 42]) q('#541018', x, 8, 1, 4); q(GOLD[1], 43, 6, 3, 7); q('#40c8b0', 44, 8, 1, 2); }),
    // 長槍的另一頭：鐵箍
    butt: () => rim('h-butt', 72, 7, '#181410', (q) => { q(WOOD[1], 10, 2, 62, 3); q(WOOD[0], 10, 2, 62, 1); q(WOOD[2], 10, 4, 62, 1); q(IRON[1], 0, 0, 12, 7); q(IRON[0], 0, 0, 12, 2); q(IRON[2], 0, 5, 12, 2); q('#ffffff', 1, 1, 5, 1); for (const x of [26, 44]) { q(GOLD[1], x, 1, 3, 5); q(GOLD[0], x, 1, 3, 1); } }),
    mallet: (C) => rim('h-mallet' + C.join(''), 41, 15, ink(C), (q, o) => { q(WOOD[1], 13, 6, 28, 4); q(WOOD[0], 13, 6, 28, 1); q(WOOD[2], 13, 9, 28, 1); FX.disc(o, 7, 7, 7.5, 7.5, C[2], 1); FX.disc(o, 6.4, 6.4, 6.4, 6.4, C[1], 1); FX.disc(o, 4.6, 4.4, 2.4, 2.2, C[0], 1); o.globalAlpha = 1; q(GOLD[1], 12, 3, 3, 9); q(GOLD[0], 12, 3, 3, 2); for (const y of [4, 8, 11]) q(C[2], 8, y, 4, 1); }),
    needle: () => pic('m46h-needle', 25, 5, (q) => { q('#1c2430', 1, 1, 20, 3); q('#ffffff', 0, 2, 20, 1); q('#a8bccc', 6, 3, 13, 1); q('#1c2430', 19, 0, 5, 5); q(GOLD[1], 20, 1, 3, 3); q(GOLD[0], 20, 1, 2, 1); }),
    // 一把抓過來的大手：五根彎彎的指頭朝左
    grab: (C, k) => rim('h-grab' + k + C.join(''), 38, 32, ink(C), (q, o) => { q(C[2], 26, 10, 12, 13); q(C[1], 26, 10, 12, 10); q(C[0], 26, 10, 12, 2); FX.disc(o, 22, 16, 10, 11, C[2], 1); FX.disc(o, 21, 15, 9, 9.6, C[1], 1); FX.disc(o, 19, 11, 4, 3.4, C[0], 1); o.globalAlpha = 1; for (let i = 0; i < 4; i++) { const y0 = 7 + i * 5, x1 = [5, 1, 1, 4][i], y1 = k ? 12 + i * 2.4 : [2, 9, 19, 27][i], mx = (17 + x1) / 2 - 1, my = (y0 + y1) / 2 - (i < 2 ? 3 : -2); for (const [c, w, d] of [[C[2], 5, 1], [C[1], 4, 0], [C[0], 1, -1]]) { seam(q, c, 17, y0 + d, mx, my + d, w); seam(q, c, mx, my + d, x1 + 2, y1 + d, w); } q('#fff0d8', x1 - 1, y1 - 1, 4, 2); q('#e8c8a0', x1 - 1, y1 + 1, 3, 1); } for (const [c, w, d] of [[C[2], 5, 1], [C[1], 4, 0]]) { seam(q, c, 20, 24 + d, 12, 29 + d, w); } q('#fff0d8', 8, 28, 4, 2); }),
    bknife: () => rim('h-bknife', 42, 11, '#1c1c28', (q) => { for (let x = 0; x < 27; x++) { const h = Math.max(1, Math.round(Math.min(8, 1 + x * 0.62))); q('#c8d0dc', x, 1, 1, h); q('#7c8494', x, 1, 1, 1); q('#ffffff', x, h, 1, 1); } for (const [x, y] of [[9, 4], [13, 6], [18, 5], [22, 7]]) q('#c82838', x, y, 2, 2); q(IRON[1], 26, 1, 3, 8); q(WOOD[1], 28, 2, 14, 6); q(WOOD[0], 28, 2, 14, 1); q(WOOD[2], 28, 7, 14, 1); for (const x of [31, 36]) q(GOLD[1], x, 4, 2, 2); }),
    // 伸出來的一根指頭
    finger: (T, S) => rows('m46h-finger' + T[1] + S[0], ['..........oooooooooo....', '..........obbbbbbbbooooo', 'oooooooooooaabbbbbbossSo', 'oaaaaaaaaaaaaabbbbbossSo', 'obbbbbbbbbbaaabbbbbossSo', 'oooooooooooobbbbbbbossSo', '.........oaaaobbbbcossSo', '.........obbbobbbccossSo', '..........oooocccccossSo', '..............oooooooooo'], { o: dim(T[2], 0.42), a: T[0], b: T[1], c: T[2], s: S[0], S: S[1] }),
    chili: () => rows('m46h-chili', ['......gg', '....oogo', '..oorrro', 'oorRrro.', 'orrroo..', '.ooo....'], { o: '#4c0c0c', r: '#e83020', R: '#ffa080', g: '#48a040' }),
    rodA: () => rows('m46h-rod', ['.oooooooo.', 'owwwwwwwwo', 'obbbbbbbbo', '.oooooooo.'], { o: '#1c2430', w: '#f4fcff', b: '#8c9cb0' }),
  };
  // 握在手上揮：(hx,hy) 是手，w 是兵器指的方向（PI 是朝左）
  const hold = (g, n, base, hx, hy, w, a = 1) => { const r = base.width / 2 - 3; put(g, rot('h-' + n, base, w + PI, 48), hx + cos(w) * r, hy + sin(w) * r, a); };
  // 從上面掄下來，打在 (t.x, y)：at 是打到的時候
  const chopd = (g, e, p, n, base, o = {}) => {
    const t = e.tp, at = o.at || 0.24, y = o.y === undefined ? t.y - 4 : o.y, r = base.width - 9, hx = t.x + r, hy = y + 2, a0 = o.a0 === undefined ? -0.85 : o.a0, a1 = -PI - (o.a1 || 0), u = seg(p, at - 0.2, at), fi = lerp(a0, a1, u * u * (1.7 - 0.7 * u)), out = seg(p, at + 0.24, at + 0.44), bk = sin(seg(p, at, at + 0.2) * PI) * (o.up || 0.16), Cw = o.C || e.C;
    if (u > 0.1) swing(g, hx, hy, r - 4, r - 4, a0, fi, lerp(0.3, 1, seg(p, at - 0.03, at + 0.13)), 1, (o.w || 4.4) * (1 - seg(p, at, at + 0.18)), Cw);
    if (out < 1 && p > at - 0.2) { if (u < 1 && u > 0.05) hold(g, n, base, hx, hy, Math.min(a0, fi + 0.34), 0.36); hold(g, n, base, hx, hy, fi + bk, Math.min(1, u * 5) * (1 - out)); }
    return [seg(p, at, at + 0.24), seg(p, at, at + 0.6)];
  };
  // 一直線刺過來：尖端到 (t.x, t.y+dy)
  const poke = (g, e, p, n, base, at, dy = 0, back = 0.24, C = e.C) => {
    const f = e.from, t = e.tp, q = seg(p, at - 0.14, at), o = seg(p, at + 0.08, at + 0.08 + back); if (q <= 0 || o >= 1) return;
    const u = q * q * (1 - IN(o) * 0.9), an = dir(f.x, f.y, t.x, t.y + dy), x = lerp(f.x, t.x + 3, u), y = lerp(f.y, t.y + dy, u), r = base.width / 2 - 1;
    from(g, f, () => { if (q < 1) LIT(g, () => { for (const d of [-4, 0, 4]) FX.line(g, x + 6, y + d, x + 30, y + d + sin(an) * 24, 1, C[0], 0.55 * q); }); put(g, rot('h-' + n, base, an, 48), x + cos(an) * r, y + sin(an) * r, 1 - o * 0.7); });
  };
  // 從右掃到左：經過每個人的時候打到他。回傳 [這一刻幾秒, 掃到哪裡, 我被打到以後過了多久]
  const LV = 430, lane = (e, p) => { const X = e.party.map((m) => m.x), R = Math.max(...X), a = 0.14 * (X.length - 1) + 0.05, s = e.d + p * e.life, h = a + (R - e.tp.x) / LV; return { s, x: R - (s - a) * LV, L: Math.min(...X), R, hit: (d = 0.26) => CL((s - h) / d), past: s >= h, fx: Math.min(1, (e.from.x - (R - (s - a) * LV)) / 30), k: seg(s, a - (e.from.x - R) / LV, a + 0.1) }; };
  const drops = (g, x, y, q, n, C, sd, w = 20, up = 20) => { if (q <= 0 || q >= 1) return; for (let i = 0; i < n; i++) { const a = H(i + sd, 91), X = x + (a - 0.5) * 2 * w * OUT(q), Y = Math.min(GY - 1, y - sin(Math.min(1, q * 1.25) * PI) * up * (0.5 + H(i + sd, 92) * 0.7) + q * q * (GY - y)), s = i % 3 ? 2 : 3; P(g, X - 1, Y - 1, s + 2, s + 2, ink(C), (1 - IN(q)) * 0.8); P(g, X, Y, s, s, C[1], 1 - IN(q)); P(g, X, Y, 1, 1, C[0], 1 - IN(q)); } };
  const MAN = {
    // 醉拳：東倒西歪的四拳，酒滴跟著甩出來
    drunk(g, e, p) { const t = e.tp, T = skinT(e), S = clothT(e), L = [[0.14, 34, -26, -9], [0.27, 38, 20, 6], [0.4, 30, -6, -3], [0.56, 44, -40, 1]];
      L.forEach(([at, dx, dy, ty], i) => { const q = seg(p, at - 0.12, at), o = seg(p, at + 0.05, at + 0.16), big = i === 3; if (q > 0 && o < 1) { const k = q * q, x = lerp(t.x + dx, t.x + 9, k) + o * 10, y = lerp(t.y + dy, t.y + ty, k) + sin(k * PI) * (i % 2 ? 7 : -7), b = W4.fist(T, S), an = Math.atan2(dy - ty, dx - 9) * 0.55; for (const [d, a] of [[9, 0.28], [0, 1]]) put(g, rot('h-dfist' + T[1] + S[0], b, an, 32), x + d, y + d * (dy - ty) / dx, a * (1 - o)); } smack(g, t.x + (i % 2 ? 2 : -1), t.y + ty, seg(p, at, at + (big ? 0.3 : 0.18)), WINE, big ? 1.35 : 0.85); drops(g, t.x + 12, t.y + ty, seg(p, at - 0.02, at + 0.4), 4, WINE, i * 11 + (e.seed | 0), 20, 16); });
      if (p > 0.56) cats(['#fff8c0', '#ffd850', '#a87018'], t.x, t.y - 20, seg(p, 0.56, 1), g, 6, 3); if (p > 0.14) pop(e, t, 6); },
    // 一刀斷雪：雪花還在落，刀光一閃，每一片都斷成兩半
    snow(g, e, p) { const t = e.tp, C = e.C, at = 0.26, q = seg(p, at, at + 0.06), a = 1 - seg(p, at + 0.05, at + 0.42), cy = (x) => t.y - 5 + (x - t.x) * -0.07, N = 9;
      for (let i = 0; i < N; i++) { const x = t.x - 32 + H(i, 93) * 72, y0 = cy(x) + (H(i, 94) - 0.5) * 12, b = flake(C, i), v = seg(p, at, 0.96), y = y0 - 15 * (1 - seg(p, 0, at)), A = Math.min(1, p * 9) * (1 - IN(v)); if (A <= 0) continue; if (p < at + 0.02) { put(g, b, x, y, A); continue; } const h = b.height >> 1, w = b.width; g.globalAlpha = CL(A); g.drawImage(b, 0, 0, w, h, Math.round(x - w / 2 - v * 6), Math.round(y0 - h - v * 5 + v * v * 12), w, h); g.drawImage(b, 0, h, w, b.height - h, Math.round(x - w / 2 + v * 7), Math.round(y0 + v * 3 + v * v * 20), w, b.height - h); g.globalAlpha = 1; }
      if (q > 0 && a > 0) { cut(g, t.x + 58, cy(t.x + 58), t.x - 46, cy(t.x - 46), -2, 5 * a, q, C); LIT(g, () => { FX.line(g, t.x + 62, cy(t.x + 62), lerp(t.x + 62, t.x - 54, q), cy(lerp(t.x + 62, t.x - 54, q)), 1, '#ffffff', a); if (p < at + 0.1) FX.star(g, lerp(t.x + 58, t.x - 46, q), cy(lerp(t.x + 58, t.x - 46, q)), 9, '#ffffff', 1, 4); }); }
      smack(g, t.x, t.y - 4, seg(p, at + 0.05, at + 0.28), C, 1.2); if (p > at) pop(e, t, 8); },
    // 小酒童的葫蘆：抱起來往腳上一砸，彈一下、滾一下
    gourdft(g, e, p) { const t = e.tp, b = W4.gourd(), at = 0.24, q = seg(p, 0, at), v = seg(p, at, 0.56), w = seg(p, 0.56, 0.9), x = q < 1 ? lerp(t.x + 46, t.x + 7, q) : t.x + 7 + v * 13 + w * 12, y = q < 1 ? lerp(t.y - 8, GY - 15, q * q) - sin(q * PI) * 26 : GY - 15 - sin(v * PI) * 17, an = q < 1 ? -0.5 + q * 0.9 : 0.4 + v * 2 + w * 1.3; put(g, rot('h-gourd', b, an, 32), x, y, 1 - seg(p, 0.78, 0.95)); smack(g, t.x + 4, GY - 7, seg(p, at, at + 0.24), WINE, 1); drops(g, t.x + 6, GY - 10, seg(p, at, at + 0.5), 6, WINE, 5, 20, 18); cats(['#fff8c0', '#ffd850', '#a87018'], t.x, t.y - 16, seg(p, at, 0.9), g, 5, 4); dustUp(g, t.x + 4, seg(p, at, at + 0.5), DUST, 4, 18, 4); if (p > at) pop(e, t, 5); },
    // 火鍋杓：當頭敲下來，紅油濺一圈
    ladle(g, e, p) { const t = e.tp, [a, b] = chopd(g, e, p, 'ladle', W4.ladle(), { y: t.y - 15, C: COPPER, up: 0.3 }); smack(g, t.x, t.y - 13, a, ['#fff4d0', '#ffc070', '#a85820'], 1.1); drops(g, t.x, t.y - 14, b, 11, OIL, e.seed | 0, 26, 22); for (let i = 0; i < 3; i++) { const v = seg(p, 0.3 + i * 0.06, 0.85 + i * 0.05); put(g, haze(['#ffffff', '#f0dcd0', '#c8a8a0'], 4, i), t.x + (i - 1) * 9, t.y - 18 - v * 16, 0.5 * sin(v * PI)); } if (p > 0.24) pop(e, t, 7); },
    // 大蒲扇：一拍兩拍，花椒跟著風打過來
    pfan(g, e, p) { const t = e.tp, b = W4.pfan(), hx = t.x + 55, hy = t.y + 6; for (const [i, at] of [[0, 0.2], [1, 0.48]]) { const q = seg(p, at - 0.16, at), o = seg(p, at + 0.06, at + 0.2); if (q > 0 && o < 1) { const fi = lerp(-PI + 1.25, -PI - 0.55, q * q) + o * 0.3, a = (i ? 1 - o : 1) * Math.min(1, q * 4); hold(g, 'pfan', b, hx, hy, fi, a); } const u = seg(p, at - 0.03, at + 0.34); if (u > 0 && u < 1) windy(g, (v) => [lerp(hx - 26, t.x - 34, v), t.y - 2 + sin(v * 5 + i) * 4], u, ['#ffffff', '#f4e8c8', '#b0986c'], [-9, -2, 5, 12], 0.34, 0.9); for (let k = 0; k < 8; k++) { const v = seg(p, at + k * 0.01, at + 0.3 + k * 0.02); if (v > 0 && v < 1) { const x = lerp(hx - 24, t.x - 22 - H(k, 95) * 18, OUT(v)), y = t.y - 14 + H(k + i * 9, 96) * 30 + v * v * 8; P(g, x - 1, y - 1, 4, 4, '#3c1008', 1 - IN(v)); P(g, x, y, 2, 2, k % 2 ? '#d84830' : '#983020', 1 - IN(v)); } } smack(g, t.x, t.y, seg(p, at + 0.03, at + 0.22), ['#ffffff', '#f4e0b0', '#a88848'], 0.95); } if (p > 0.22) pop(e, t, 6); },
    // 大錘：像敲在鐵砧上，火星往兩邊噴
    hammer(g, e, p) { const t = e.tp, at = 0.28, [a, b] = chopd(g, e, p, 'hammer', W4.hammer(), { at, y: t.y - 7, C: IRON, w: 6, up: 0.1 }); smack(g, t.x, t.y - 4, a, ['#ffffff', '#ffc858', '#c05818'], 1.45); sparks(g, t.x, t.y - 2, seg(p, at, at + 0.5), 16, e.seed | 0); const q = seg(p, at, at + 0.62); if (q > 0 && q < 1) { K.pxCracks(g, t.x, GY, 20, e.seed | 0, 1 - IN(q), '#a08868'); floor(g, t.x, q, '#ffc858', 24); } dustUp(g, t.x, b, DUST, 6, 26, 5); if (p > at) pop(e, t, 8); },
    // 風箱：整個推著撞過來，撞到的時候噴一口熱氣
    bellows(g, e, p) { const f = e.from, t = e.tp, b = W4.bellows(), at = 0.26, q = seg(p, 0, at), v = seg(p, at, 0.74), x = lerp(Math.min(f.x, t.x + 96), t.x + 27, q * q) + OUT(v) * 11, a = 1 - seg(p, 0.66, 0.84); if (q < 1) for (let i = 0; i < 4; i++) put(g, cloud(DUST, 3 + i % 2, i), x + 22 + i * 9, GY - 3, 0.8 * (1 - i * 0.2)); put(g, b, x, GY - 14 + (q < 1 ? Math.round(sin(p * 60)) : 0), a); smack(g, t.x + 3, t.y + 5, seg(p, at, at + 0.24), ['#ffffff', '#ffd898', '#b06828'], 1.15); for (let i = 0; i < 6; i++) { const u = seg(p, at + i * 0.025, at + 0.4 + i * 0.04); if (u > 0 && u < 1) put(g, cloud(['#ffffff', '#f0dcc8', '#b89880'], 4 + i % 3, i), x - 24 - OUT(u) * (12 + i * 5), GY - 13 - u * (4 + i * 4), (1 - u) * 0.95); } sparks(g, x - 24, GY - 14, seg(p, at, at + 0.45), 7, 3, -1); if (p > at) pop(e, t, 6); },
    // 九節鞭：一節一節抖直了刺過來
    whip9(g, e, p) { const f = e.from, t = e.tp, at = 0.24, q = seg(p, 0.02, at), o = seg(p, 0.46, 0.66), u = OUT(q) * (1 - IN(o) * 0.85), x1 = lerp(f.x, t.x + 2, u), y1 = lerp(f.y, t.y - 1, u), D = Math.hypot(x1 - f.x, y1 - f.y), n = Math.max(1, Math.round(D / 10.5)), am = 11 * (1 - q) + o * 13, pt = (k) => { const v = k / n; return [lerp(f.x, x1, v), lerp(f.y, y1, v) + sin(v * PI * 3 + p * 30) * am * sin(v * PI)]; }; if (o >= 1) return; const al = 1 - seg(o, 0.5, 1);
      for (let k = 0; k < n; k++) { const A = pt(k), B = pt(k + 1); if (k === n - 1) { const h = pole('spear', ['#ffffff', '#d0dce8', '#5c6878'], 24); put(g, rot('h-dart', h, dir(A[0], A[1], B[0], B[1]), 32), B[0] + 10, (A[1] + B[1]) / 2, al); } else put(g, rot('h-rod', W4.rodA(), dir(A[0], A[1], B[0], B[1]), 32), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, al); } for (let k = 1; k < n; k++) { const B = pt(k); P(g, B[0] - 2, B[1] - 2, 4, 4, '#3c2008', al); P(g, B[0] - 1, B[1] - 1, 2, 2, '#ffd060', al); }
      if (q < 1) LIT(g, () => { for (const d of [-4, 4]) FX.line(g, x1 + 4, y1 + d, x1 + 30, y1 + d, 1, '#ffffff', 0.6); }); smack(g, t.x, t.y - 1, seg(p, at, at + 0.24), ['#ffffff', '#ffd890', '#a85820'], 1.1); if (p > at) pop(e, t, 7); },
    // 燒火棍：頭還是紅的，戳到的地方冒煙
    poker(g, e, p) { const t = e.tp; for (const [at, dy] of [[0.18, -6], [0.42, 5]]) { poke(g, e, p, 'poker', W4.poker(), at, dy, 0.16); const v = seg(p, at, at + 0.55); if (v > 0 && v < 1) { LIT(g, () => FX.glow(g, t.x + 2, t.y + dy, 9, '#ff8030', 0.7 * (1 - v))); P(g, t.x, t.y + dy - 1, 4, 3, '#802010', 1 - v); P(g, t.x + 1, t.y + dy - 1, 2, 2, v < 0.4 ? '#ffe890' : '#ff8030', 1 - v); for (let i = 0; i < 3; i++) { const k = CL(v * 1.3 - i * 0.14); put(g, haze(['#d8d0d0', '#a09898', '#686068'], 3 + i, i), t.x + 2 + sin(k * 7 + i) * 4, t.y + dy - 4 - k * 24, 0.62 * sin(k * PI)); } } smack(g, t.x, t.y + dy, seg(p, at, at + 0.2), ['#fff0b0', '#ff9040', '#a83010'], 0.95); sparks(g, t.x + 3, t.y + dy, seg(p, at, at + 0.35), 6, at * 50 | 0); } if (p > 0.18) pop(e, t, 6); },
    // 船槳直劈：濺起一圈海水
    oar(g, e, p) { const t = e.tp, at = 0.26, [a, b] = chopd(g, e, p, 'oar', W4.oar(), { at, y: t.y - 8, C: SEA, w: 6 }); smack(g, t.x, t.y - 5, a, SEA, 1.3); drops(g, t.x, t.y, b, 14, SEA, e.seed | 0, 30, 30); wetring(g, t.x, seg(p, at, at + 0.5), 1); if (p > at) pop(e, t, 7); },
    // 凌空一踢：從上面斜斜踹下來
    kick(g, e, p) { const t = e.tp, L = lookOf(e), b = W4.leg(L.pants || '#2a3a4a', '#6c4430'), at = 0.24, q = seg(p, 0.02, at), o = seg(p, 0.4, 0.6), k = q * q, x = lerp(t.x + 66, t.x + 17, k) + OUT(o) * 24, y = lerp(t.y - 62, t.y - 9, k) - OUT(o) * 20, an = 0.75; LIT(g, () => { if (q < 1) for (let i = 0; i < 5; i++) { const d = (i - 2) * 5; FX.line(g, x + 14 + d * 0.5, y + 14 - d + d * 0.2 - 8, x + 40 + d * 0.5, y - 14 - d * 0.6, i === 2 ? 2 : 1, i % 2 ? '#c8f0ff' : '#ffffff', 0.75 * q); } }); for (const [d, a] of q < 1 ? [[14, 0.28], [0, 1]] : [[0, 1]]) put(g, rot('h-leg' + (L.pants || ''), b, -an + PI * 2, 32), x + d, y - d * 0.9, a * (1 - o)); smack(g, t.x, t.y - 4, seg(p, at, at + 0.26), ['#ffffff', '#b8ecff', '#3888b0'], 1.25); dustUp(g, t.x - 6, seg(p, at, at + 0.5), DUST, 4, 20, 4); if (p > at) pop(e, t, 7); },
    // 月下一掌：背後浮出月亮，掌影慢慢印過來；月影的三隻手裡面只有一隻是真的
    palm(g, e, p) { const f = e.from, t = e.tp, C = e.C, many = /月影/.test(e.nm || ''), at = 0.3, q = seg(p, 0.02, at), a0 = Math.min(1, p * 5) * (1 - seg(p, 0.66, 0.92)); if (a0 > 0) { const R = 19, my = t.y - 9; LIT(g, () => FX.glow(g, t.x, my, 32, '#ffe8a0', 0.34 * a0)); FX.disc(g, t.x, my, R, R, '#f4e4a0', 0.3 * a0); FX.ring(g, t.x, my, R, 1.4, '#fff8d8', 0.75 * a0); } const b = W4.hand(C), L = many ? [[0, 0, 1], [30, -36, 0.5], [34, 26, 0.5]] : [[0, 0, 1]];
      for (const [dx, dy, al] of L) { const k = q * q * (3 - 2 * q), x = lerp((many ? t.x + 52 : f.x) + dx, t.x + (al < 1 ? 8 : 4), k), y = lerp(f.y + dy, t.y - 1, k) + (many ? 0 : sin(q * PI) * -12), o = al < 1 ? seg(p, at - 0.03, at + 0.1) : seg(p, 0.52, 0.76); if (o < 1) { if (q < 1) put(g, b, x + 11, y - 1, 0.3 * al); put(g, b, x, y, (al < 1 ? 0.6 : 1) * (1 - o)); } }
      for (let i = 0; i < 3; i++) { const v = seg(p, at + i * 0.07, at + 0.34 + i * 0.08); if (v > 0 && v < 1) FX.ring(g, t.x, t.y - 1, 8 + OUT(v) * (18 + i * 5), 2.4 * (1 - v) + 0.5, i ? C[1] : C[0], 1 - v, 1); } smack(g, t.x, t.y - 1, seg(p, at, at + 0.26), C, 1.05); for (let i = 0; i < 6; i++) { const v = seg(p, at + i * 0.03, 0.9 + i * 0.015); if (v > 0 && v < 1) put(g, rot('petal' + C.join(''), petal(C), v * 7 + i, 12), t.x + (i - 2.5) * 9 * OUT(v), t.y + 2 - sin(v * PI) * 20 + v * 14, 1 - v); } if (p > at) pop(e, t, 7); },
    // 蝶翅急刺：五隻蝴蝶先後直直穿過去，撒一路鱗粉
    bfly(g, e, p) { const f = e.from, t = e.tp, C = e.C, dark = /蝶影/.test(e.nm || ''); for (let i = 0; i < 5; i++) { const at = 0.16 + i * 0.09, q = seg(p, at - 0.15, at), o = seg(p, at, at + 0.2), dy = [-12, 7, -3, 12, -7][i], x = q < 1 ? lerp(f.x, t.x + 4, q * q * (1.5 - 0.5 * q)) : t.x + 4 - OUT(o) * 24, y = lerp(f.y - 10 + i * 6, t.y + dy, q) - sin(q * PI) * (i % 2 ? 9 : -7) - o * 7; if (q > 0 && o < 1) { put(g, W4.bfly(C, Math.floor(p * 34 + i)), x, y, (dark ? 0.78 : 1) * (1 - o)); for (let k = 1; k < 5; k++) { const u = CL(q - k * 0.09); if (u > 0 && q < 1) P(g, lerp(f.x, t.x + 4, u * u * (1.5 - 0.5 * u)), lerp(f.y - 10 + i * 6, t.y + dy, u) - sin(u * PI) * (i % 2 ? 9 : -7) + k, k % 2 ? 2 : 1, k % 2 ? 2 : 1, k % 2 ? C[0] : C[1], 1 - k * 0.2); } } if (!e.miss) nick(g, t.x, t.y + dy, seg(p, at, at + 0.2), i % 2 ? 0.25 : -0.25, 9, C[1]); } cats(C, t.x, t.y, seg(p, 0.2, 1), g, 7, e.seed | 0); if (p > 0.16) pop(e, t, 6); },
    // 彎刀：右上左下、左上右下連兩刀
    saber(g, e, p) { const t = e.tp, C = e.C, b = W4.saber(); for (const [at, a0, a1, s] of [[0.16, -0.95, -PI - 0.75, 1], [0.38, 0.95, PI + 0.6, -1]]) { const u = seg(p, at - 0.14, at), o = seg(p, at + 0.05, at + 0.22), hx = t.x + 30, hy = t.y + s * 3, fi = lerp(a0, a1, u * u * (1.7 - 0.7 * u)); if (u > 0.08) swing(g, hx, hy, 34, 31, a0, fi, lerp(0.2, 1, seg(p, at - 0.02, at + 0.14)), 1, 5.5 * (1 - seg(p, at, at + 0.2)), C); if (u > 0 && o < 1) { const B = s > 0 ? b : flipV('saber', b); hold(g, 'saber' + s, B, hx, hy, fi, Math.min(1, u * 5) * (1 - o)); } cut(g, t.x + 17, t.y - s * 15, t.x - 15, t.y + s * 13, 4 * s, 4.5 * (1 - seg(p, at + 0.06, at + 0.3)), seg(p, at - 0.02, at + 0.05), C); smack(g, t.x, t.y, seg(p, at, at + 0.2), C, 0.9); } if (p > 0.16) pop(e, t, 7); },
    // 幻身：三把刀一起砍下來，兩把是假的
    phantom(g, e, p) { const t = e.tp, C = e.C, b = W4.saber(), at = 0.26; for (const [dx, dy, a0, a1, al] of [[-36, -6, -2.3, 0.35, 0.5], [30, 20, 0.9, PI + 0.5, 0.5], [31, 2, -0.95, -PI - 0.7, 1]]) { const u = seg(p, at - 0.2, at), o = al < 1 ? seg(p, at - 0.01, at + 0.12) : seg(p, at + 0.1, at + 0.3), fi = lerp(a0, a1, u * u * (1.7 - 0.7 * u)); if (u > 0 && o < 1) { if (al === 1 && u > 0.08) swing(g, t.x + dx, t.y + dy, 34, 31, a0, fi, lerp(0.2, 1, seg(p, at, at + 0.14)), 1, 6 * (1 - seg(p, at, at + 0.22)), C); hold(g, 'saberP' + (a1 > 0 ? 'v' : ''), a1 > 0 ? flipV('saber', b) : b, t.x + dx, t.y + dy, fi, al * Math.min(1, u * 5) * (1 - o)); } if (al < 1) { const v = seg(p, at, at + 0.3); if (v > 0 && v < 1) for (let i = 0; i < 6; i++) P(g, t.x + dx * 0.3 + (H(i, 97) - 0.5) * 34, t.y + dy * 0.4 + (H(i, 98) - 0.5) * 26 - v * 10, 2, 2, i % 2 ? C[0] : C[1], 1 - v); } } cut(g, t.x + 18, t.y - 16, t.x - 16, t.y + 14, 4, 5.5 * (1 - seg(p, at + 0.08, at + 0.4)), seg(p, at - 0.02, at + 0.05), C); smack(g, t.x, t.y, seg(p, at, at + 0.24), C, 1.1); if (p > at) pop(e, t, 7); },
    // 槍桿直搗：用鐵箍那一頭頂過來，悶悶的一下
    butt(g, e, p) { const t = e.tp, at = 0.2; poke(g, e, p, 'butt', W4.butt(), at, 1, 0.28); smack(g, t.x, t.y + 1, seg(p, at, at + 0.26), ['#ffffff', '#e8d8b8', '#8c7450'], 1.25); for (let i = 0; i < 2; i++) { const v = seg(p, at + i * 0.07, at + 0.36 + i * 0.07); if (v > 0 && v < 1) FX.ring(g, t.x - OUT(v) * 9, t.y + 1, 6 + OUT(v) * (13 + i * 6), 2.4 * (1 - v) + 0.5, i ? '#e8d8b8' : '#ffffff', 1 - v, 1.5); } dustUp(g, t.x - 5, seg(p, at, at + 0.55), DUST, 5, 24, 5); if (p > at) pop(e, t, 6); },
    // 鼓槌：咚的一聲敲在頭上，一圈一圈的聲波
    mallet(g, e, p) { const t = e.tp, C = e.C; for (const [i, at] of [[0, 0.24], [1, 0.52]]) { const [a] = chopd(g, e, p, 'mallet' + C[1], W4.mallet(C), { at, y: t.y - 14, a0: i ? -PI + 0.9 : -0.85, C, up: 0.34 }); smack(g, t.x, t.y - 12, a, C, i ? 1.2 : 0.95); for (let k = 0; k < 2; k++) { const v = seg(p, at + k * 0.06, at + 0.34 + k * 0.06); if (v > 0 && v < 1) FX.ring(g, t.x, t.y - 11, 6 + OUT(v) * (20 + k * 7), 2.6 * (1 - v) + 0.5, k ? C[1] : C[0], 1 - v, 0.5); } } if (p > 0.24) pop(e, t, 6); },
    // 三根銀針：額頭、肩膀、丹田，一根一根釘住，真氣從針孔漏出來
    needle(g, e, p) { const f = e.from, t = e.tp, b = W4.needle(), L = [[0.14, 2, -11], [0.28, 5, -1], [0.42, 1, 9]], a = 1 - seg(p, 0.84, 0.98); for (const [at, dx, dy] of L) { const q = seg(p, at - 0.11, at), an = dir(f.x, f.y, t.x + dx, t.y + dy), x = lerp(f.x, t.x + dx, q), y = lerp(f.y, t.y + dy, q); if (q <= 0) continue; if (q < 1) LIT(g, () => FX.line(g, x + 14, y + sin(an) * 14, x + 44, y + sin(an) * 44, 1, '#ffffff', 0.8)); put(g, rot('h-needle', b, an, 48), x + cos(an) * 9, y + sin(an) * 9 + (q >= 1 ? sin(p * 70) * (1 - seg(p, at, at + 0.14)) * 1.4 : 0), a); const v = seg(p, at, at + 0.22); if (v > 0 && v < 1) LIT(g, () => FX.star(g, t.x + dx, t.y + dy, 4 + OUT(v) * 9, '#ffffff', 1 - v, 4)); for (let i = 0; i < 4; i++) { const k = seg(p, at + 0.06 + i * 0.07, at + 0.4 + i * 0.07); if (k > 0 && k < 1) P(g, t.x + dx - 2 - k * 8 + sin(k * 8 + i) * 2, t.y + dy - k * 11, 2, 2, i % 2 ? '#b8f0ff' : '#58b0f0', (1 - k) * 0.95); } } if (p > 0.14) pop(e, t, 5); },
    // 血手：大手抓住、收緊、再甩開
    grab(g, e, p) { const f = e.from, t = e.tp, C = e.C, at = 0.24, q = seg(p, 0, at), cl = seg(p, at, at + 0.07), o = seg(p, 0.56, 0.78), k = q * q, x = lerp(f.x - 8, t.x + 12, k) + OUT(o) * 26 + (cl > 0 && o <= 0 ? sin(p * 80) : 0), y = lerp(f.y, t.y, k) - sin(q * PI) * 9, b = W4.grab(C, cl >= 1 ? 1 : 0); LIT(g, () => FX.glow(g, x - 4, y, 26, C[1], 0.45 * (1 - o))); if (q < 1) { put(g, b, x + 16, y - 1, 0.22); put(g, b, x + 8, y, 0.45); } put(g, b, x, y, 1 - o); smack(g, t.x, t.y, seg(p, at, at + 0.22), C, 1.05); smack(g, t.x, t.y, seg(p, 0.52, 0.74), C, 1.25); drops(g, t.x, t.y, seg(p, at + 0.06, 0.66), 6, C, 7, 18, 14); drops(g, t.x, t.y, seg(p, 0.54, 1), 8, C, 31, 26, 20); if (p > at) pop(e, t, 7); },
    // 噬氣一指：指尖點過來，把真氣一顆一顆吸走
    finger(g, e, p) { const f = e.from, t = e.tp, C = e.C, T = skinT(e), at = 0.22, q = seg(p, 0.04, at), o = seg(p, 0.74, 0.92), b = W4.finger(T, clothT(e)), x = lerp(f.x + 2, t.x + 17, q * q) + OUT(o) * 16, y = lerp(f.y, t.y - 2, q); LIT(g, () => { FX.glow(g, x - 13, y - 1, 8 + sin(p * 40) * 1.5, C[1], 0.85 * (1 - o)); if (q < 1) for (const d of [-3, 3]) FX.line(g, x + 12, y + d, x + 36, y + d, 1, C[0], 0.6); }); put(g, b, x, y, 1 - o); const r = seg(p, at, 0.78); if (r > 0 && r < 1) for (let i = 0; i < 3; i++) { const v = fr(r * 2 + i / 3); FX.ring(g, t.x + 3, t.y - 2, 20 * (1 - v) + 2, 1.6, i % 2 ? C[1] : C[0], sin(v * PI) * 0.9, 1); } smack(g, t.x + 3, t.y - 2, seg(p, at, at + 0.2), C, 0.9); if (!e.miss) suck(g, e, p, [f.x + 4, f.y + 2], ['#e8fcff', '#58b8ff', '#1c4c90'], at + 0.05); if (p > at) pop(e, t, 5); },
    // 沒有寫招名的人：快快的兩拳
    jab(g, e, p) { const t = e.tp, T = skinT(e), S = clothT(e); for (const [at, dy] of [[0.16, -7], [0.36, 3]]) { const q = seg(p, at - 0.13, at), o = seg(p, at + 0.06, at + 0.22); if (q > 0 && o < 1) for (const [d, a] of q < 1 ? [[10, 0.3], [0, 1]] : [[0, 1]]) put(g, W4.fist(T, S), lerp(t.x + 46, t.x + 9, q * q) + o * 14 + d, t.y + dy, a * (1 - o)); smack(g, t.x, t.y + dy, seg(p, at, at + 0.22), ['#ffffff', '#ffe0a8', '#a87838'], 1); } if (p > 0.16) pop(e, t, 6); },
  };
  // 火星：亮的一點拖一條短短的尾巴，掉到地上彈一下；s 是往哪邊噴（-1 只往左）
  function sparks(g, x, y, q, n, sd, s = 0) { if (q <= 0 || q >= 1) return; LIT(g, () => { for (let i = 0; i < n; i++) { const an = s ? PI + (H(i + sd, 99) - 0.5) * 1.1 : -PI * (0.06 + H(i + sd, 99) * 0.88), v = 26 + H(i + sd, 100) * 40, at = (k) => { const X = x + cos(an) * v * k * 1.1, Y = y + sin(an) * v * k * 0.9 + k * k * 46; return [X, Y > GY ? GY - (Y - GY) * 0.35 : Y]; }, A = at(q), B = at(Math.max(0, q - 0.1)); FX.line(g, B[0], B[1], A[0], A[1], 1, i % 2 ? '#ff8830' : '#ffc050', 1 - q); P(g, A[0], A[1], i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#fff4b8', 1 - q * q); } }); }
  // 水花：腳邊一圈往上開的水
  function wetring(g, x, q, S = 1) { if (q <= 0 || q >= 1) return; const a = 1 - IN(q); for (let i = -4; i <= 4; i++) { const h = (15 - Math.abs(i) * 2.2) * sin(Math.min(1, q * 1.2) * PI) * S, X = x + i * (4 + OUT(q) * 3) * S; if (h < 2) continue; P(g, X - 2, GY - h - 1, 5, h + 2, SEA[2], a); P(g, X - 1, GY - h, 3, h, SEA[1], a); P(g, X - 1, GY - h, 1, h * 0.7, SEA[0], a); P(g, X - 1, GY - h - 2, 3, 2, '#ffffff', a); } FX.ring(g, x, GY, 8 + OUT(q) * 26 * S, 2, SEA[0], a, 0.22); }
  // ---------- 掃過全隊的 ----------
  const SWEEP = {
    // 酒葫蘆：繩子一甩，從每個人身上掃過去，酒灑一路
    gourd(g, e, p) { const f = e.from, t = e.tp, W = lane(e, p), y = t.y + 2; if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), u = CL((f.x - x) / Math.max(1, f.x - W.L)), gy = lerp(f.y - 22, y, Math.min(1, u * 2.2)) + sin(u * PI) * 7, fade = 1 - CL((W.L - 14 - x) / 34); if (fade > 0) { const M = [(f.x + x) / 2 + 10, gy + 16]; for (let i = 0; i < 26; i++) { const A = bez([f.x, f.y], M, [x + 8, gy - 10], i / 26); P(g, A[0] - 1, A[1] - 1, 3, 3, '#3c100c', fade); P(g, A[0], A[1], 1, 2, i % 3 ? '#e05040' : '#ff9078', fade); } for (const [d, k] of [[22, 0.22], [11, 0.45], [0, 1]]) put(g, rot('h-gourd', W4.gourd(), -1.1 - u * 1.2 + d * 0.02, 32), Math.min(f.x, x + d), gy - d * 0.12, k * fade); } for (let i = 0; i < 12; i++) { const X = W.R + 30 - i * 11, v = CL((W.x - X) / -90); if (X > W.x && v < 1) { P(g, X - 1, y - 14 + H(i, 101) * 20 + v * v * 20, 4, 4, ink(WINE), 1 - v); P(g, X, y - 13 + H(i, 101) * 20 + v * v * 20, 2, 2, i % 2 ? WINE[1] : WINE[0], 1 - v); } } } smack(g, t.x, t.y, W.hit(), WINE, 1.1); drops(g, t.x, t.y, W.hit(0.42), 7, WINE, (e.seed | 0) + t.x, 22, 18); if (W.past) pop(e, t, 6); },
    // 紅油：杓子一甩，一勺紅油飛起來，落在每個人身上，滋滋冒煙
    oil(g, e, p) { const f = e.from, t = e.tp; if (e.eFirst) { const q = seg(p, 0, 0.2), o = seg(p, 0.34, 0.5); if (o < 1) hold(g, 'ladle', W4.ladle(), f.x + 20, f.y + 6, lerp(-PI + 0.7, -PI - 0.6, q) - o * 0.2, Math.min(1, q * 5) * (1 - o)); } for (let i = 0; i < 13; i++) { const at = 0.26 + i * 0.017, q = seg(p, at - 0.22, at), zx = t.x + (H(i + t.x, 102) - 0.5) * 30, zy = i % 3 ? t.y - 12 + H(i, 103) * 22 : GY - 1; if (q > 0 && q < 1) { const pt = (u) => bez([f.x - 14, f.y - 8], [(f.x + zx) / 2, Math.min(f.y, t.y) - 50 - H(i, 104) * 26], [zx, zy], CL(u)), A = pt(q), B = pt(q - 0.07), D = pt(q - 0.13); FX.disc(g, D[0], D[1], 1.6, 1.6, OIL[2], 1); FX.disc(g, B[0], B[1], 2.4, 2.4, OIL[2], 1); FX.disc(g, A[0], A[1], 3.2, 3.2, OIL[2], 1); FX.disc(g, B[0], B[1], 1.4, 1.4, OIL[1], 1); FX.disc(g, A[0], A[1], 2.2, 2.2, OIL[1], 1); P(g, A[0] - 1, A[1] - 1, 1, 1, '#ffe0b0', 1); } else if (q >= 1) { const v = seg(p, at, at + 0.26); if (v < 1) chips(g, zx, zy, v, 3, [OIL[1], OIL[0], OIL[2]], i * 5, 9, 9); if (!(i % 3)) { const w = seg(p, at, 0.97); P(g, zx - 5, GY, 11, 2, OIL[2], 1 - IN(w)); P(g, zx - 4, GY, 8, 1, OIL[1], 1 - IN(w)); } } } for (let i = 0; i < 2; i++) { const q = seg(p, 0.05 + i * 0.06, 0.32 + i * 0.06); if (q > 0 && q < 1) { const A = bez([f.x - 14, f.y - 8], [(f.x + t.x) / 2, t.y - 62], [t.x + (i ? 9 : -8), t.y + 4], q); put(g, rot('h-chili', W4.chili(), q * 9 + i, 16), A[0], A[1]); } } for (let i = 0; i < 4; i++) { const v = seg(p, 0.34 + i * 0.07, 0.8 + i * 0.05); put(g, haze(['#ffffff', '#f0dcd4', '#c0a098'], 4 + i % 2, i), t.x + (i - 1.5) * 9, t.y + 4 - v * 30, 0.6 * sin(v * PI)); } smack(g, t.x, t.y, seg(p, 0.28, 0.48), ['#ffe8c0', '#ff6038', '#8c1410'], 1); if (p > 0.28) pop(e, t, 6); },
    // 火星：大錘往地上一敲，火星成片往左噴
    spark(g, e, p) { const f = e.from, t = e.tp, at = 0.16; if (e.eFirst) { const x = f.x - 30, E2 = Object.assign({}, e, { tp: { x, y: GY - 12 } }); chopd(g, E2, p, 'hammer', W4.hammer(), { at, y: GY - 14, C: IRON, w: 6, up: 0.1 }); const q = seg(p, at, at + 0.45); if (q > 0 && q < 1) { K.pxCracks(g, x, GY, 18, e.seed | 0, 1 - IN(q), '#a08868'); floor(g, x, q, '#ffc858', 24); } LIT(g, () => FX.glow(g, x, GY - 6, 22, '#ffb040', 0.8 * (1 - seg(p, at, at + 0.3)) * (p > at ? 1 : 0))); } const sx = f.x - 32; LIT(g, () => { for (let i = 0; i < 17; i++) { const a0 = at + H(i + t.x, 105) * 0.16, q = seg(p, a0, a0 + 0.3), zx = t.x + (H(i + t.x, 106) - 0.5) * 32, zy = t.y - 16 + H(i, 107) * 32; if (q > 0 && q < 1) { const pt = (u) => bez([sx, GY - 6], [(sx + zx) / 2, GY - 44 - H(i, 108) * 44], [zx, zy], CL(u)), A = pt(q), B = pt(q - 0.05), D = pt(q - 0.11); FX.line(g, D[0], D[1], B[0], B[1], 1, '#d05018', 0.9); FX.line(g, B[0], B[1], A[0], A[1], i % 3 ? 1 : 2, i % 2 ? '#ff9838' : '#ffd060', 1); P(g, A[0] - 1, A[1] - 1, 2, 2, '#fffce0', 1); } } }); sparks(g, t.x, t.y, seg(p, 0.42, 0.95), 9, t.x | 0); smack(g, t.x, t.y, seg(p, 0.4, 0.6), ['#fff8d0', '#ffb040', '#b04010'], 1); if (p > 0.4) pop(e, t, 6); },
    // 火鞭：整條鞭子燒起來，從右甩到左
    fwhip(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p), T = p * 26; if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 16 - x) / 34), u = CL((f.x - x) / Math.max(1, f.x - W.L)); if (fade > 0) { const Z = [x, lerp(f.y - 30, t.y + 6, Math.min(1, u * 1.8))], M = [lerp(f.x, x, 0.42), Math.max(f.y, Z[1]) + 24 * sin(u * PI) - 6], n = Math.max(4, Math.round(Math.hypot(Z[0] - f.x, Z[1] - f.y) / 9)), L = []; for (let i = 0; i <= n; i++) L.push(bez([f.x, f.y], M, Z, i / n)); LIT(g, () => { for (let i = 2; i <= n; i += 2) FX.glow(g, L[i][0], L[i][1], 11, C[1], 0.3 * fade); }); for (let i = 1; i <= n; i++) fire(g, L[i][0] + 2, L[i][1] + 3, 3 + (i / n) * 3, (7 + H(i, 109) * 8) * (0.5 + i / n * 0.8) * fade, T + i * 1.9, C, 1); for (let i = 1; i <= n; i++) put(g, rot('h-rod', W4.rodA(), dir(L[i - 1][0], L[i - 1][1], L[i][0], L[i][1]), 32), (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2, fade); for (let i = 1; i < n; i++) P(g, L[i][0] - 1, L[i][1] - 1, 2, 2, '#ffe080', fade); } } const q = W.hit(0.5); if (q > 0) burn(g, t.x, q, T, C, 0.72, 4); smack(g, t.x, t.y, W.hit(), C, 1.1); if (W.past) pop(e, t, 7); },
    // 船槳：貼著地面掃過去，推起一道浪
    oar(g, e, p) { const f = e.from, t = e.tp, W = lane(e, p); if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 18 - x) / 34); if (fade > 0) { const wv = []; for (let i = 0; i < 40; i++) { const X = Math.round(x) + i * 2; if (X > f.x) break; const h = Math.round((25 * Math.pow(1 - i / 44, 0.8)) * (0.84 + 0.16 * sin(i * 0.42 - p * 30)) * Math.min(1, i * 0.26 + 0.4)); if (h > 1) wv.push([X, h, i]); } for (const [X, h] of wv) P(g, X - 1, GY - h, 4, h + 2, SEA[2], fade); for (const [X, h] of wv) { P(g, X, GY + 1 - h, 2, h, SEA[1], fade); P(g, X, GY + 1 - h, 2, h * 0.36, '#a8e4fc', fade); P(g, X, GY + 1 - h, 2, 2 + (X % 3), '#ffffff', fade); } for (const [X, h, i] of wv) if (i % 7 === 3) { P(g, X, GY - h * 0.5, 7, 1, '#d8f6ff', fade); P(g, X + 4, GY - h * 0.28, 5, 1, SEA[2], fade); } for (let i = 0; i < 9; i++) P(g, x - 3 + H(i, 110) * 30, GY - 24 - H(i, 111) * 16 + sin(p * 40 + i) * 2, 2, 2, i % 2 ? '#ffffff' : SEA[1], fade); put(g, rot('h-oar', W4.oar(), -0.32, 48), x + 26, t.y - 1, fade); } } smack(g, t.x, t.y + 2, W.hit(), SEA, 1.1); drops(g, t.x, t.y + 4, W.hit(0.45), 9, SEA, (e.seed | 0) + t.x, 24, 26); wetring(g, t.x, W.hit(0.4), 0.75); if (W.past) pop(e, t, 6); },
    // 狐尾：一條蓬蓬的大尾巴刷過去
    tail(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p), F = ['#fff4ff', '#c8a0f0', '#6c48a0']; if (e.eFirst && W.k > 0) { const x = Math.min(f.x + 6, W.x), fade = 1 - CL((W.L - 16 - x) / 34), u = CL((f.x - x) / Math.max(1, f.x - W.L)), b = ftail(F, C), an = lerp(-0.5, 0.42, u); if (fade > 0) for (const [d, a] of [[26, 0.2], [13, 0.42], [0, 1]]) put(g, rot('h-ftail' + C[1], b, an, 48), Math.min(f.x + 10, x + 25 + d), t.y - 3 + sin(u * PI) * 7 - d * 0.1, a * fade); } for (let i = 0; i < 6; i++) { const v = CL(W.hit(0.55) * 1.3 - i * 0.05); if (v > 0 && v < 1) put(g, rot('petal' + C.join(''), petal(C), v * 8 + i, 12), t.x + (i - 2.5) * 9 * OUT(v) - v * 8, t.y + 6 - sin(v * PI) * 24, 1 - v); } smack(g, t.x, t.y, W.hit(), C, 1.05); if (W.past) pop(e, t, 6); },
    // 鱗粉：蝴蝶飛過每個人頭上，亮晶晶的粉慢慢飄下來
    scale(g, e, p) { const f = e.from, t = e.tp, C = e.C; if (e.eFirst) for (let i = 0; i < 6; i++) { const u = seg(p, i * 0.04, 0.72 + i * 0.05); if (u > 0 && u < 1) put(g, W4.bfly(C, Math.floor(p * 30 + i * 1.7)), lerp(f.x, -14, u), t.y - 42 + sin(u * 9 + i * 1.9) * 9 + (i % 3) * 7, Math.min(1, u * 8)); } const B = ['#ffffff', C[0], C[1]]; LIT(g, () => FX.glow(g, t.x, t.y - 4, 22, C[1], 0.3 * sin(seg(p, 0.2, 1) * PI))); for (let i = 0; i < 20; i++) { const at = 0.14 + H(i, 112) * 0.3, v = seg(p, at, at + 0.52); if (v <= 0 || v >= 1) continue; const x = t.x + (H(i + t.x, 113) - 0.5) * 34 + sin(v * 7 + i) * 3, y = t.y - 38 + v * 50; if (i % 3) P(g, x, y, i % 2 ? 2 : 1, i % 2 ? 2 : 1, B[i % 3], Math.min(1, (1 - v) * 3)); else FX.star(g, x, y, 2 + (Math.floor(p * 30 + i) % 3), B[i % 2], Math.min(1, (1 - v) * 2.4), 4); } smack(g, t.x, t.y, seg(p, 0.38, 0.58), C, 0.85); if (p > 0.4) { const v = seg(p, 0.42, 0.95); if (v < 1) for (let i = 0; i < 3; i++) { const a = v * 7 + i * 2.1; put(g, dizzy(), t.x + cos(a) * 12, t.y - 20 + sin(a) * 4, Math.min(1, v * 6, (1 - v) * 4)); } pop(e, t, 5); } },
    // 流沙：一道沙浪貼著地捲過去，淹到膝蓋
    sand(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p); if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 26 - x) / 40); if (fade > 0) { const wv = []; for (let i = 0; i < 46; i++) { const X = Math.round(x) - 8 + i * 2; if (X > f.x + 10) break; const v = i / 45, h = Math.round((30 * Math.pow(sin(Math.min(1, v * 1.5 + 0.06) * PI * 0.62), 1.4) * (1 - Math.max(0, v - 0.3) * 1.05) + 3) * (0.93 + 0.07 * sin(i * 0.55 - p * 36))); if (h > 1) wv.push([X, h, i]); } for (const [X, h] of wv) P(g, X - 1, GY + 1 - h, 4, h + 2, dim(C[2], 0.62), fade); for (const [X, h, i] of wv) { P(g, X, GY + 2 - h, 2, h, C[1], fade); P(g, X, GY + 2 - h, 2, h * 0.26, C[0], fade); P(g, X, GY + 2 - h * 0.2, 2, h * 0.2, C[2], fade); } for (const [X, h, i] of wv) { if (i % 5 === 2 && h > 9) { P(g, X, GY + 2 - h * 0.56, 8, 1, C[2], fade); P(g, X + 3, GY + 1 - h * 0.56, 5, 1, C[0], fade); } if (H(i, 114) > 0.6) P(g, X, GY + 2 - h * (0.3 + H(i, 119) * 0.5), 1, 1, C[2], fade); } const cx = x - 8, cy = GY - 24; swing(g, cx + 12, cy + 3, 11, 9, -0.4, -PI - 1.6, 0, 1, 5 * fade, C); for (let i = 0; i < 16; i++) P(g, x - 12 + H(i, 115) * 62, GY - 26 - H(i, 116) * 15 + sin(p * 36 + i) * 2, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? C[0] : C[1], fade); } } smack(g, t.x, t.y + 4, W.hit(), C, 0.95); dustUp(g, t.x, W.hit(0.6), C, 6, 24, 6); const v = W.hit(0.62); if (v > 0 && v < 1) for (const [d, c] of [[1, dim(C[2], 0.7)], [0, C[1]]]) for (let i = -8; i <= 8; i++) { const h = (9 - Math.abs(i) * 0.9) * (1 - IN(v)); if (h > 1) P(g, t.x + i * 2, GY + 2 - h - d, 2, h + d, c, 1); } if (W.past) pop(e, t, 6); },
    // 長槍橫掃：槍尖劃出一道長弧
    spear(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p); if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 18 - x) / 34), u = CL((f.x - x) / Math.max(1, f.x - W.L + 20)), Y = (X) => { const k = CL((f.x - X) / Math.max(1, f.x - W.L + 20)); return lerp(t.y - 26, t.y + 9, k * k * (3 - 2 * k)); }; if (fade > 0) { const b = pole('spear', STEEL, 84), an = lerp(-0.62, -0.1, u), N = 30; for (const [w, c] of [[7, ink(C)], [5, C[1]], [2, C[0]]]) for (let i = 0; i < N; i++) { const X = x + 2 + i * 2.6, k = 1 - i / N; if (X > f.x - 10) break; P(g, X, Y(X) - w * k / 2, 3, Math.max(1, w * k), c, fade); } put(g, rot('h-spearsw', b, an, 48), x + cos(an) * 41, Y(x) + sin(an) * 41, fade); } } smack(g, t.x, t.y, W.hit(), C, 1.1); if (!e.miss) nick(g, t.x, t.y, W.hit(0.3), PI + 0.2, 13, C[1]); dustUp(g, t.x, W.hit(0.55), DUST, 4, 20, 4); if (W.past) pop(e, t, 6); },
    // 剔骨刀：一道細細長長的紅線，刀在最前頭
    knife(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p), y = t.y - 2; if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 18 - x) / 36), e1 = Math.min(f.x - 6, x + 150); if (fade > 0) { for (const [w, c] of [[5, ink(C)], [3, C[1]], [1, '#ffffff']]) for (let X = x + 24; X < e1; X += 2) { const k = 1 - (X - x) / 156, h = Math.max(1, w * k); P(g, X, y - h / 2 + 2, 2, h, c, fade); } for (const [d, a] of [[16, 0.3], [0, 1]]) put(g, W4.bknife(), x + 16 + d, y, a * fade); } } smack(g, t.x, t.y, W.hit(), C, 1); if (!e.miss) nick(g, t.x, y, W.hit(0.32), PI, 15, C[1]); drops(g, t.x, t.y, W.hit(0.5), 6, C, (e.seed | 0) + t.x, 20, 18); if (W.past) pop(e, t, 7); },
    // 沒有寫招名的人：一道大弧
    plain(g, e, p) { const f = e.from, t = e.tp, C = e.C, W = lane(e, p); if (e.eFirst && W.k > 0) { const x = Math.min(f.x, W.x), fade = 1 - CL((W.L - 18 - x) / 34); if (fade > 0) for (const [w, c] of [[9, ink(C)], [7, C[1]], [3, C[0]]]) for (let i = 0; i < 34; i++) { const X = x + i * 2.4, k = 1 - i / 34; if (X > f.x) break; P(g, X, t.y + 4 - sin(i / 34 * PI * 0.5) * 12 - w * k / 2, 3, Math.max(1, w * k), c, fade); } } smack(g, t.x, t.y, W.hit(), C, 1.1); dustUp(g, t.x, W.hit(0.55), DUST, 5, 22, 5); if (W.past) pop(e, t, 6); },
  };
  MD39.man = (g, e, p) => (MAN[e.sub] || MAN.jab)(g, e, p);
  MD39.mansw = (g, e, p) => (SWEEP[e.sub] || SWEEP.plain)(g, e, p);

})();

// ===== [v246hideart] 秋冬四座隱藏祕境的背景：中元鬼市、桂月蟾宮、冬眠谷、歲除鹽村 =====
// 用途：跟 art-10.js 的 [v245hideart] 是同一組，放在這裡是因為 art-10.js 滿了。靜的用 FLOOR_ART 畫一次，會動的用 Kit245.live 每格畫
//  ・首領打倒以後畫面會跟著變：桂月蟾宮的月亮圓回來、冬眠谷的老熊睡在空床旁邊、歲除鹽村開門點燈
(function () {
  if (!Kit245 || typeof FLOOR_ART === 'undefined') return;
  const { P, H, N, cl, R0, TAU, pick, rr, paint, alpha, live, sh, mix } = Kit245;
  // ---------- 秋、冬四座共用的小畫筆（名字都用 b_ 開頭） ----------
  const b_six = P.rampOf, b_bay = Kit245.bay, b_dot = (g, x, y, c) => rr(g, x, y, 1, 1, c);
  // 近處的東西要壓在會動的東西前面：畫圖時把那一張的形狀記下來（b_front），會動的畫完再照形狀把背景貼回去一次（b_over），暗角、燈光都跟背景一模一樣
  const B_FRONT = {};
  const b_front = (id, ...L) => { const q = new L[0].constructor(); for (const s of L) q.drawImage(s, 0, 0); B_FRONT[id] = { m: q.canvas() }; };
  const b_over = (g, id) => {
    const F = B_FRONT[id], B = Explore.bg[id]; if (!F || !B) return;
    if (F.src !== B.c) { const c = PX.canvas(320, 180), q = c.getContext('2d'); q.drawImage(F.m, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(B.c, 0, 0); F.src = B.c; F.c = c; }
    g.drawImage(F.c, 0, 0);
  };
  // 會動的小東西先畫好存著，每格只要貼上去
  const B_PIC = {}, B_SHEET = P.sheet().constructor;
  const b_pic = (key, w, h, fn) => { if (!B_PIC[key]) { const q = new B_SHEET(w, h); fn(q); B_PIC[key] = q.canvas(); } return B_PIC[key]; };
  const b_rows = (key, rows, pal) => b_pic(key, rows[0].length, rows.length, (q) => P.rows(q, 0, 0, rows, pal));
  // 一縷往上飄的煙或熱氣：從 (x, y) 冒出來，左右扭著往上，越高越寬、越淡，一團濃一團淡；h 飄多高、w 剛冒出來多寬、grow 飄上去散開多少、v 一秒飄幾格
  const b_smoke = (g, x, y, t, o = {}) => {
    const { h = 44, w = 2, grow = 6, c = '#cfe8e0', a = 0.5, sway = 5, v = 12, seed = 1, lean = 0 } = o;
    g.fillStyle = c; const a0 = g.globalAlpha;
    try { for (let j = 0; j < h; j++) {
      const k = j / h, q = j - t * v, d = Math.min(1, (j + 1) / 3) * Math.pow(1 - k, 1.1) * cl(0.28 + (N(q * 0.13, seed * 3.7, 5) - 0.2) * 1.3), lv = Math.round(d * a * 12) / 12; if (lv <= 0) continue;
      const X = x + ((N(q * 0.055, seed * 1.9, 9) - 0.5) * 1.5 + Math.sin(q * 0.2 + seed) * 0.34) * sway * Math.min(1, k * 2.4 + 0.1) + lean * k * h, W = w / 2 + k * grow * (0.5 + N(q * 0.08, seed * 2.3, 13) * 0.7), y1 = R0(y - j), xa = R0(X - W), n = Math.max(1, R0(W * 2)), e = n > 4 ? 2 : n > 2 ? 1 : 0;
      g.globalAlpha = a0 * lv; g.fillRect(xa + e, y1, n - e * 2, 1); if (e) { g.globalAlpha = a0 * lv * 0.5; if ((xa + y1) & 1) { g.fillRect(xa, y1, 1, 1); g.fillRect(xa + n - 1, y1, 1, 1); } if (e > 1) { g.fillRect(xa + 1, y1, 1, 1); g.fillRect(xa + n - 2, y1, 1, 1); } }
    } } finally { g.globalAlpha = a0; }
  };
  // 會跳動的火舌：(x, y) 火的底、w 半寬、h 最高，顏色由外到內
  const b_flame = (g, x, y, w, h, t, pal) => { pal.forEach((c, k) => { const W = w * (1 - k * 0.2), L = h * (1 - k * 0.24); for (let i = -Math.floor(W); i <= W; i++) { const u = i / (W + 0.6), n = R0(L * (1 - u * u) * (0.5 + N(i * 0.5 + k, t * 5, 7) * 0.72)); if (n > 0) rr(g, x + i, y - n, 1, n, c); } }); };
  const b_leaf = (g, ...a) => P.leafClumps(g.createImageData ? g : { createImageData: (w, h) => new ImageData(w, h), drawImage: (...q) => g.drawImage(...q) }, ...a);   // 一團一團的葉子，畫紙上也能畫
  // 這隻頭目現在是不是已經站在畫面前面（打起來、還站在那裡說話、正在倒下）；是的話，背景裡的那一隻就先不要畫
  const b_shown = (id) => { const r = Explore.run, d = Explore.anim && Explore.anim.dying; return !!r && !!((r.battle && r.battle.id === id) || (r.encounter && r.encounter.spec && r.encounter.spec.id === id) || r.showFoe === id || (d && d.id === id && Explore.anim.enemyDie > 0)); };
  // 很小很小的字：一個 3×4 格，看得出來是國字、看不出來是哪一個字；k 0～1 挑哪一個，c 墨色，l 右下角刻痕的亮邊（不給就沒有）
  const B_HAN = ['.x.xxx.x.xxx', 'xxx.x.xxxx.x', '.x.xxxxxx.x.', '.x.xxx.x.x.x', 'x.xxxx.x.xxx', 'xxx.x.xxx.x.', '.x.xxxx.xxxx', 'x.x.x.xxxx.x'];
  const b_han = (q, x, y, k, c, l) => { const p = B_HAN[Math.floor(k * B_HAN.length) % B_HAN.length]; for (let i = 0; i < 12; i++) if (p[i] === 'x') { if (l) b_dot(q, x + (i % 3) + 1, y + ((i / 3) | 0) + 1, l); } for (let i = 0; i < 12; i++) if (p[i] === 'x') b_dot(q, x + (i % 3), y + ((i / 3) | 0), c); };
  // ====================== 秋：中元鬼市（荒山古墓） ======================
  // 鬼市裡的鬼：穿著洗到發白的舊衣服，衣襬往下一條一條散掉，沒有腳
  const B_GP = { o: '#1a4450', h: '#235866', H: '#3f8490', s: '#d4fae8', S: '#96d6ca', e: '#16404c', m: '#7cb8b4', a: '#64b0a8', A: '#98dccc', b: '#3c8084', w: '#eafff6', r: '#b0707c', R: '#d89aa0', k: '#7c4c5c', p: '#b4a478', q: '#746e58', t: '#b0a878', T: '#d8d0a0', z: '#6c7460', u: '#a8687c', U: '#cc94a0', v: '#704a64', y: '#f8ffd8', Y: '#d0f0a8', l: '#88a0c8', L: '#b4c8e4', d: '#56709c', c: '#8c84b8', C: '#b8b0d8', D: '#5c5888', g: '#8ca088', G: '#b8c8a8', j: '#5c7464' };
  const B_GHOST = {
    // 撐傘的
    umb: ['..........v..........', '.......vuuUuuv.......', '.....vuuUUuUUuuv.....', '....vuUUUuuuUUUuuv...', '...vuUUUuuUuuUUUuuv..', '..vuUUUUuUUUuUUUUuuv.', '..v.vuu.vuuuv.uuv.vv.', '.......hh...q........', '.....ohHHho.q........', '....ohHHhhhoq........', '....ohHhssso.q.......', '....hhseSses.q.......', '....hhssssss.q.......', '....oh.mssm..q.......', '.....owCwsw.sq.......', '....oCcCwcccSq.......', '...oCCccwcc.oq.......', '...oCcocwcco.........', '....ocbrrrro.........', '....oCcwcco..........', '....oCCcwcco.........', '...oCCccwccoo........', '...oCcccwcccco.......', '..oCcccDcwcccco......', '...c.ccD.cwc.cc......', '...c..c..c.c..c......', '......c......c.......'],
    // 挑擔的：兩頭各掛一個籮筐
    pole: ['...............t...............', '.............tTTTt.............', '...........ttTTtTTtt...........', '..........zzzzzzzzzzz..........', '............ohsssso............', '............osesSes............', '............osssss.............', '.............mssm..............', '..qppp......owLLwo......pppq...', '.q....ppppppppppppppppppp...q..', '.qq........oLlwllsSo.......qq..', 'q..q......oLldlwlloo......q..q.', 'q..q......osoddddo........q..q.', '.yYy.......oLlwlo........wRwR..', 'yYyYy......oLlwllo.......RwRwR.', 'tTtTtTt....oLllwlo......tTtTtTt', 'ztztztz...oLlldwllo.....ztztztz', 'tztztzt...oLlld.wllo....tztztzt', '.ztztz.....l.ld.w.l......ztztz.', '............l...l..............'],
    // 牽著小孩的：小孩手裡提一盞小紙燈
    kid: ['.....oooo...............', '....ohHHho..............', '...ohHHhhho.............', '..ohHHhhhhho............', '..ohHhssssho............', '..ohhseSseso............', '...ohssssso.............', '....o.mssmo....oo..oo...', '....owAAwo....ohhoohho..', '...oAawaaao....ohHHho...', '..oAaawaabo...ohHhhhho..', '..oAaawaab.o..ohssssho..', '..osobrrbo.oso.seSseso..', '...oAawaao...Ss.sssso...', '...oAawaaao...oRwRRo....', '..oAaawaaao...oRrwrrSq..', '..oAaabwaaao..orrwrro...', '..oAaabwaaao..oRrwrro.y.', '.oAaaabwaaaao.oRr.wrr.yY', '..a.ab.w.aa.a..r..r.r.y.', '..a..b...a......r.......', '.....a..................'],
    // 拄拐杖的老人
    old: ['....ssss......', '..osssSSso....', '.hsssssssSo...', '.hhsseSses....', '..hSssssss....', '...wwmssww....', '..ogwwwwww....', '.oGggwwwwo....', 'oGggojwwgo.pp.', 'oGggojgwggop..', 'oGgggojggSsp..', 'ogggggoggo.p..', '.oGggggggo.p..', '.oGggjgggo.p..', '.oGggjgggg.p..', 'oGgggjgggo.p..', 'oGg.gjg.ggo...', '.g..g.g..g....', '....g....g....'],
    // 背著木架賣東西的：架子上插滿紙風車
    rack: ['..R...y...R.....', '.RwR.ywy.RwR....', '..R.R.y.R.R.....', '...qRwRqwq......', '..q.qRq.q.oooo..', '.qqqqqqqqohhhho.', '.pTTpTTpohHHhhho', '.pttpttpohsssso.', '.pqqpqqpoeSses..', '.pTTpTTpossssso.', '.pttpttpo.mssm..', '.pqqpqqoldLLwo..', '.pTTpToLllwllSo.', '..qpqpoLldwllo..', '...q.qolddddlo..', '......oLllwllo..', '......oLllwllo..', '.....oLlldwlllo.', '.....oLll.w.llo.', '......l.l.w..l..', '........l....l..'],
    // 排隊、看熱鬧的：背對著我們
    back: ['....oooo....', '...ohHHho...', '..ohHHhhho..', '.ohHHhhhhho.', '.ohHhhhhhho.', '.ohhhhhhhho.', '..ohhhhhho..', '...owwwwo...', '..oCcccccD..', '.oCcccccccD.', '.oCccccccDo.', '.oCcDrrrDDo.', '..oCccDccD..', '..oCccDccDo.', '.oCcccDccDo.', '.oCcccDcccDo', '.oCccc.DccDo', '..c.cc.D.c..', '..c..c...c..'],
  };
  const b_ghost = (k) => b_rows('ghost|' + k, B_GHOST[k], k === 'back' ? { ...B_GP, h: '#2f7080', H: '#5ca8ac' } : B_GP);
  const b_ghostAt = (g, k, x, y, a = 0.8, flip) => { const c = b_ghost(k), w = c.width; g.save(); try { g.globalAlpha *= a; if (flip) { g.translate(R0(x) * 2, 0); g.scale(-1, 1); } g.drawImage(c, R0(x - w / 2), R0(y - c.height)); } finally { g.restore(); } };
  // 紙紮的牆：竹篾子綁的架子、上面糊色紙。紙有摺痕、皺紋，破掉的地方看得到裡面交叉的竹篾；o.bays 幾格、o.eave 簷下的影子、o.torn [[x, y, 半寬, 半高]…]
  const B_BAM = ['#2e2c22', '#54503a', '#7c7452', '#a89c6c', '#ccc08c', '#ece4b8'];
  const b_paperWall = (g, x0, y0, x1, y1, c, o = {}) => {
    const { seed = 1, bays = 3, eave = 6, torn = [], rails = [] } = o, pal = b_six(c, 0.95), W = x1 - x0, bw = W / bays;
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      const b = Math.floor((x - x0) / bw), fx = (x - x0) - b * bw, v = (y - y0) / (y1 - y0), s = seed + b * 7;
      const fold = (N(fx * 0.09 + y * 0.055, 3, s) - 0.5), cr = Math.abs(((fx + y * (b & 1 ? 0.7 : -0.7)) % 23 + 23) % 23 - 11);
      let t = 0.6 - v * 0.1 + fold * 0.44 + (N(x * 0.32, y * 0.1, s + 1) - 0.5) * 0.22 + (N(x * 0.05, y * 0.05, seed + 3) - 0.5) * 0.24;
      if (cr < 0.5) t -= 0.2; else if (cr < 1.5) t += 0.13;                       // 摺過的痕跡：一道暗、一道亮
      if (y < y0 + eave) t -= 0.34 * (1 - (y - y0) / eave) + 0.06; if (fx < 1.6) t += 0.1; else if (fx > bw - 2) t -= 0.14;
      b_dot(g, x, y, pick(pal, cl(t, 0, 0.99), x, y));
    }
    for (const [tx, ty, rx, ry] of torn) for (let j = -ry - 2; j <= ry + 2; j++) for (let i = -rx - 2; i <= rx + 2; i++) {
      const q = Math.hypot(i / rx, j / ry) + (N((tx + i) * 0.55, (ty + j) * 0.55, seed + 9) - 0.5) * 0.9, x = tx + i, y = ty + j; if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
      if (q < 0.86) { const k = ((i + j + 90) % 6 === 0) || ((i - j + 90) % 6 === 0); b_dot(g, x, y, k ? B_BAM[(i + j) & 1 ? 2 : 3] : pick(['#0a1620', '#10242e', '#1a3a42'], 0.5 - j / ry * 0.3, x, y)); } else if (q < 1.12) b_dot(g, x, y, i + j > 0 ? pal[5] : pal[1]);
    }
    const rail = (y) => { for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) { const n = (x - x0 + y * 3) % 13 === 0; b_dot(g, x, y, n ? B_BAM[1] : B_BAM[4 - ((x + y) % 7 === 0 ? 1 : 0)]); b_dot(g, x, y + 1, B_BAM[n ? 0 : 2]); b_dot(g, x, y + 2, pal[1]); } };
    for (const y of rails) rail(R0(y));
    for (let i = 0; i <= bays; i++) { const x = R0(Math.min(x1 - 2, x0 + i * bw)); for (let y = Math.max(0, y0); y < y1; y++) { const n = (y + i * 5) % 11 === 0, d = y < y0 + eave ? 1 : 0; b_dot(g, x, y, B_BAM[n ? 1 : 4 - d]); b_dot(g, x + 1, y, B_BAM[n ? 0 : 2 - d]); if (x + 2 < x1) b_dot(g, x + 2, y, pal[1]); } for (const y of rails) { rr(g, x - 1, y, 4, 2, '#8a5a4c'); b_dot(g, x - 1, y, '#c08a70'); b_dot(g, x + 1, y + 1, '#5c3630'); } }   // 竹子交叉的地方用麻繩綁著
  };
  // 簷下掛著的白紙穗、剪紙花邊
  const b_fringe = (g, x0, x1, y, seed, o = {}) => { const { h = 5, c = ['#7c98a0', '#b4d0cc', '#eefaf0'], step = 3 } = o; for (let x = x0; x < x1; x++) b_dot(g, x, y, c[1]); for (let x = x0, i = 0; x < x1; x += step, i++) { const l = h * (0.6 + H(i, 1, seed) * 0.7), s = (H(i, 2, seed) - 0.5) * 0.24; for (let k = 1; k < l; k++) { b_dot(g, x + s * k, y + k, c[k > l - 2 ? 0 : 2]); if (step > 2) b_dot(g, x + 1 + s * k, y + k, c[k > l * 0.6 ? 0 : 1]); } } };
  const b_papercut = (g, x0, x1, y, c, bg) => { const K = ['wwwwwwwwww', 'w..ww..w.w', 'ww.w.ww..w', 'w.ww.w.w.w', 'wwwwwwwwww', '.w..ww..w.', '..w.ww.w..']; for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) for (let j = 0; j < 7; j++) { const q = K[j][(x - x0) % 10]; if (q === 'w') b_dot(g, x, y + j, j === 0 ? sh(c, 0.3) : c); else if (j < 4) b_dot(g, x, y + j, bg); } };
  // 紙窗：後面點著青白色的燈，紙上映著裡面的人影；pal 由暗到亮五色，who 影子的字串（一格一點）
  const B_WIN = ['#2c7a80', '#4fb0a4', '#88dcc0', '#c4f6dc', '#f6fff0'];
  const b_win = (g, x, y, w, h, o = {}) => {
    const { pal = B_WIN, c = '#3a4458', k = 'grid', who, wx = 0, seed = 1, cx = 0.5, cy = 0.6 } = o, hi = sh(c, 0.34), lo = sh(c, -0.5);
    rr(g, x - 2, y - 2, w + 4, h + 4, c); rr(g, x - 2, y - 2, w + 4, 1, hi); rr(g, x - 2, y - 2, 1, h + 4, hi); rr(g, x - 1, y - 1, w + 2, h + 2, lo);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.hypot((i - w * cx) / w, (j - h * cy) / h * 0.8); b_dot(g, x + i, y + j, pick(pal, cl(1.02 - d * 1.3 + (N((x + i) * 0.3, (y + j) * 0.3, seed) - 0.5) * 0.3 - (j === 0 ? 0.3 : 0), 0, 0.99), x + i, y + j)); }
    if (who) who.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const X = x + wx + i, Y = y + h - who.length + j; if (X >= x && X < x + w && Y >= y) b_dot(g, X, Y, r[i] === 'o' ? '#1c5660' : '#2c7a80'); } });
    g.fillStyle = c;
    if (k === 'ice') { for (let i = -h; i < w; i += 6) for (let j = 0; j < h; j++) { const X = i + j, Z = w - 1 - i - j; if (X >= 0 && X < w && ((j / 5) | 0) % 2 === 0) g.fillRect(x + X, y + j, 1, 1); if (Z >= 0 && Z < w && ((j / 5) | 0) % 2 === 1) g.fillRect(x + Z, y + j, 1, 1); } for (let j = 5; j < h; j += 5) g.fillRect(x, y + j, w, 1); }
    else if (k === 'bar') { for (let i = 2; i < w; i += 3) g.fillRect(x + i, y, 1, h); g.fillRect(x, y + (h >> 1), w, 1); }
    else if (k === 'step') { for (let j = 3; j < h; j += 4) g.fillRect(x, y + j, w, 1); for (let j = 0; j < h; j += 4) for (let i = (j >> 2) & 1 ? 2 : 5; i < w; i += 6) g.fillRect(x + i, y + j, 1, 4); }
    else { for (let i = 4; i < w; i += 5) g.fillRect(x + i, y, 1, h); for (let j = 4; j < h; j += 5) g.fillRect(x, y + j, w, 1); }
    rr(g, x - 3, y + h + 2, w + 6, 1, hi); rr(g, x - 3, y + h + 3, w + 6, 1, lo);
  };
  // 裡面的人影：對坐喝茶的、低著頭數錢的
  const B_SHADE = { tea: ['..xx......', '.xxxx.....', '.xxxx..oo.', '..xx..oooo', '.xxxx.oooo', 'xxxxx..oo.', 'xxxxxxooo.', 'xxxxx.oooo', 'xxxxxxoooo'], bow: ['....xxx..', '...xxxxx.', '...xxxxx.', '....xxx..', '..xxxxx..', '.xxxxxxx.', '.xxxxxxx.', 'xxxxxxxx.'], lady: ['..xx...', '.xxxx..', '..xx...', '.xxxx..', '.xxxx..', '..xx...', '.xxxx..', 'xxxxxx.', 'xxxxxx.'] };
  // 紙燈籠：竹圈撐起來的白紙，一條一條骨架，裡面一點青光；s 大小、c 紙色、word 貼一張白紙（奠字的影子）
  const b_lamp = (g, x, y, o = {}) => {
    const { c = '#a8f0d8', r = 5, h = 11, string: n = 5, tassel = '#c05058', glow = 15, k = 0.34 } = o, pal = [sh(c, -0.62), sh(c, -0.42), sh(c, -0.2), c, mix(c, '#ffffff', 0.5), '#fbfff4'];
    if (glow) P.ditherGlow(g, x, y + (h >> 1), glow, c, k); for (let i = 1; i <= n; i++) b_dot(g, x, y - 1 - i, '#16303a');
    for (let j = 0; j < h; j++) { const v = (j + 0.5 - h / 2) / (h / 2), e = R0(r * Math.sqrt(1 - Math.pow(Math.abs(v), 2.6) * 0.66)); for (let i = -e; i <= e; i++) { const u = i / (r + 0.5), rib = Math.abs(i) === R0(e * 0.55) || Math.abs(i) === e; let t = 0.98 - Math.hypot(u * 0.9, (v - 0.1) * 0.66) * 0.78; if (rib) t -= 0.24; if (j % 3 === 2) t -= 0.1; b_dot(g, x + i, y + j, pick(pal, cl(t, 0, 0.99), x + i, y + j)); } }
    const e = Math.max(1, R0(r * 0.5)); rr(g, x - e, y - 1, e * 2 + 1, 1, '#2a4850'); rr(g, x - e, y, e * 2 + 1, 1, '#5c8484'); rr(g, x - e, y + h, e * 2 + 1, 1, '#1c343c'); if (tassel) { rr(g, x, y + h + 1, 1, r, tassel); b_dot(g, x - 1, y + h + 2, sh(tassel, -0.3)); b_dot(g, x + 1, y + h + 3, sh(tassel, -0.3)); b_dot(g, x, y + h + 1, '#e8c890'); }
  };
  // 直的紙招牌：竹竿挑出來的一長條，字寫在上面
  const b_banner = (g, x, y, word, c, o = {}) => { P.clothSign(g, x, y, 15, 12 * [...word].length + 9, c, { seed: x, band: o.band || '#e8dcb0', tail: 4 }); [...word].forEach((w, i) => Glyph201.text(g, w, x - 5, y + 5 + i * 12, o.ink || '#f4f8e4')); };
  // 一棟紙紮的樓：屋頂的紙瓦、屋脊上的紙花、竹架子、糊色紙的牆、簷下的剪紙和白穗子。門窗由 o.open(g, 邊界, 二樓上緣, 二樓下緣, 一樓上緣, 牆腳) 自己畫
  const b_paperHouse = (g, x0, x1, y1, o) => {
    const { low = 34, up = 30, rf = 22, c, c2 = c, tile, seed = 1, bays = 3, over = 8, inset = 12, curl = 4, torn = [], skirt = 9, trim = '#dcece0' } = o, yS = y1 - low, yU = yS - up;
    if (up) { b_paperWall(g, x0 + 2, yU, x1 - 2, yS + 1, c2, { seed, bays, torn: torn.filter((q) => q[1] < yS), rails: [yS - skirt - 2] }); b_papercut(g, x0 + 2, x1 - 2, yU + 3, trim, sh(c2, -0.5)); }
    b_paperWall(g, x0, yS, x1, y1, c, { seed: seed + 5, bays, torn: torn.filter((q) => q[1] >= yS), rails: [y1 - 5], eave: 8 }); b_papercut(g, x0, x1, yS + 4, trim, sh(c, -0.5));
    if (o.open) o.open(g, [x0, x1], yU + 3, yS - skirt, yS + 4, y1);
    if (up) { P.tiles(g, x0 - over + 3, x1 + over - 3, yS - skirt, yS + 1, tile, { inset: 6, curl: 2, seed: seed + 3 }); b_fringe(g, x0 - over + 4, x1 + over - 4, yS + 3, seed, { h: 4 }); }
    const top = up ? yU : yS; P.tiles(g, x0 - over, x1 + over, top - rf, top + 2, tile, { inset, curl, seed: seed + 6 }); b_fringe(g, x0 - over + 1, x1 + over - 1, top + 4, seed + 2, { h: 5 });
    // 屋脊：中間一朵紙蓮花，兩邊一排紙做的小雲頭
    const m = R0((x0 + x1) / 2), yr = top - rf - 3; for (let x = R0(x0 - over + inset) + 3; x < x1 + over - inset - 3; x += 6) { if (Math.abs(x - m) < 7) continue; P.rows(g, x - 1, yr - 1, ['.a.', 'aba'], { a: trim, b: sh(trim, -0.3) }); }
    P.rows(g, m - 5, yr - 5, ['.....w.....', '...wwrww...', '.w.wrrrw.w.', 'wrwwrRrwwrw', '.wrrwRwrrw.', '..wwwwwww..'], { w: '#f0f8ec', r: '#c87c90', R: '#f0b8c0' });
  };
  // 青白色的天：一彎薄雲壓著月亮，遠遠的墳頭
  const b_ghostSky = (g, R, o = {}) => {
    P.ditherGrad(g, 0, 130, ['#07101e', '#0c2233', '#133a48', '#1d5458', '#2c6c66']); P.stars(g, R, 16, 54, '#6ca0a4', '#a8d8cc');
    P.ditherGlow(g, 262, 26, 34, '#8ce0c0', 0.3); P.moon(g, 262, 26, 12, '#dcf6dc', '#8ce0c0'); P.cloud(g, 236, 36, 52, 8, '#3c7078', '#285660', '#1a404c'); P.cloud(g, 92, 18, 74, 9, '#24505c', '#1a404c', '#12303e');
    if (o.hill !== false) P.range(g, 112, 40, { seed: 14, n: 5, c: '#1c4650', lit: '#2c6068', dark: '#133640', mist: '#2c6c66', haze: 0.3, foot: 0.7, min: 0.5 });
  };
  // 長街的盡頭：一棟比一棟小的紙樓，只剩影子和一格一格的燈窗
  const b_farStreet = (g) => { for (const [x, y, w, h, k] of [[122, 110, 18, 20, 0.2], [134, 107, 13, 14, 0.44], [143, 105, 9, 10, 0.62], [168, 105, 9, 9, 0.62], [176, 107, 12, 14, 0.44], [187, 110, 16, 19, 0.2]]) { const c = mix('#1c3c4c', '#2c6c66', k), r = mix('#152c3c', '#2c6c66', k); for (let j = 0; j < h; j++) rr(g, x, y - j - 1, w, 1, j > h - 3 ? sh(c, -0.1) : c); for (let j = 0, n = R0(h * 0.44); j < n; j++) { const e = R0(j * 0.7 - n * 0.3); rr(g, x - e, y - h - n + j, w + e * 2, 1, j ? r : sh(r, 0.3)); } for (let i = 2; i < w - 2; i += 4) for (let j = 3; j < h - 2; j += 6) if (H(i + x, j, 5) > 0.3) rr(g, x + i, y - h + j, 2, 2, mix('#a8f0d8', '#2c6c66', k * 0.8)); } };
  // 燈篙：中元節豎起來的長竹竿，頂上留著竹葉，掛一條招魂的長紙幡，底下用石頭壓著
  const b_lampPole = (g, x, y0, y1) => {
    for (let y = y0; y < y1; y++) { const n = (y - y0) % 13 === 0, e = R0(Math.sin((y - y0) * 0.03) * 1.2); rr(g, x + e - 1, y, 1, 1, B_BAM[n ? 2 : 5]); rr(g, x + e, y, 1, 1, B_BAM[n ? 1 : 3]); rr(g, x + e + 1, y, 1, 1, B_BAM[n ? 0 : 1]); }
    for (const [a, b, l] of [[-1, 2, 9], [1, 0, 10], [-1, 9, 11], [1, 13, 9], [0, -4, 7]]) for (let i = 0; i < 5; i++) { const s = a || (i & 1 ? 1 : -1), L = l * (0.6 + H(i, b + 5, 7) * 0.6); for (let k = 1; k < L; k++) b_dot(g, x + s * k * 0.9, y0 + b + i * 1.4 - k * 0.45 + k * k * 0.07, ['#1c4a3c', '#2e6c50', '#58987a'][k > L * 0.6 ? 2 : i & 1]); }
    P.shadow(g, x + 2, y1, 12, 3, 0.5); for (const [a, b, w, h] of [[-7, 1, 9, 6], [6, 2, 10, 7], [0, 4, 9, 5]]) P.boulder(g, x + a, y1 + b, w, h, '#4c6a74', { seed: a + 20, moss: '#3c7a64' });
  };
  // 老捕快貼的尋人告示：發黃的紙，畫著一個穿藍布衫的小孩，一張貼過一張
  const b_notice = (g, x, y, tilt, old) => { const c = old ? '#a8a888' : '#e8e4c0'; for (let j = 0; j < 13; j++) { const s = R0(tilt * j); rr(g, x + s, y + j, 10, 1, j === 12 ? sh(c, -0.2) : c); b_dot(g, x + s + 9, y + j, sh(c, -0.24)); b_dot(g, x + s, y + j, sh(c, 0.3)); } rr(g, x + 1, y + 13, 10, 1, 'rgba(8,16,28,0.4)'); const q = R0(tilt * 4); P.rows(g, x + q + 2, y + 2, ['.hhh.', 'hhsh.', '.sss.', 'llll.', 'lllll', '.l.l.'], { h: '#2a3444', s: '#d8b898', l: old ? '#788ca0' : '#4c78b8' }); for (const [a, b, l] of [[1, 9, 7], [1, 11, 5]]) rr(g, x + R0(tilt * b) + a, y + b, l, 1, '#5c5a50'); b_dot(g, x + 1, y, '#c05058'); b_dot(g, x + 8, y, '#c05058'); };
  // 撒在地上的紙錢：圓的、中間一個方洞；也有燒到一半的
  const B_PAPER = [['.aa.', 'aoab', 'aaab', '.bb.'], ['.aab', 'aobb', '.bb.'], ['aab', 'aob', '.bk'], ['.aa', 'aok', 'bk.']];
  const b_money = (g, L, seed) => L.forEach(([x, y, n, w, h], z) => { for (let i = 0; i < n; i++) { const X = x + (H(i, z, seed) - 0.5) * w, Y = y + (H(i, z, seed + 1) - 0.5) * h, k = Math.floor(H(i, z, seed + 2) * 4), c = ['#e8dca8', '#d8c890', '#f4ecc8'][i % 3]; g.save(); g.globalAlpha = 0.34; rr(g, X + 1, Y + B_PAPER[k].length - 1, 4, 1, '#061018'); g.restore(); P.rows(g, X, Y, B_PAPER[k], { a: c, b: sh(c, -0.24), o: '#40606a', k: '#3a3030' }); } });
  // 燒紙錢的鐵盆、插著香的瓦缽、一籃紙元寶
  const b_ashPot = (g, x, y) => { P.shadow(g, x + 2, y, 17, 3, 0.6); const p = ['#0e1820', '#1c2c38', '#2e4450', '#466270', '#6c8c96', '#a4c4c4']; for (let j = 0; j < 9; j++) { const e = R0(14 - j * j * 0.08); for (let i = -e; i <= e; i++) b_dot(g, x + i, y - 9 + j, pick(p, 0.56 - i / e * 0.34 - j * 0.03 + (N((x + i) * 0.3, j * 0.6, 4) - 0.5) * 0.3, x + i, y + j)); } for (let j = -2; j <= 2; j++) { const e = R0(14 * Math.sqrt(1 - j * j / 7)); rr(g, x - e, y - 9 + j, e * 2 + 1, 1, j === 2 ? p[5] : j < -1 ? p[3] : '#141c24'); } for (let i = 0; i < 22; i++) { const a = (H(i, 1, 3) - 0.5) * 22, b = (H(i, 2, 3) - 0.5) * 3; rr(g, x + a, y - 10 + b, 2, 1, ['#4c5458', '#7c8484', '#2c3438', '#e8a050'][i % 4]); } for (const d of [-9, 8]) rr(g, x + d, y - 1, 3, 3, p[0]); };
  const b_incense = (g, x, y, n = 5) => { P.jar(g, x, y, 8, '#6c7c80', { h: 9, red: false }); for (let j = 0; j < 2; j++) rr(g, x - 5, y - 11 + j, 11, 1, j ? '#9a9484' : '#c8c0a8'); const T = []; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 1.7, h = 13 + H(i, x, 2) * 6; for (let k = 0; k < h; k++) b_dot(g, x + a + a * 0.05 * k, y - 11 - k, k > h - 3 ? '#8c8c88' : k > h * 0.7 ? '#8c4c44' : '#b87858'); const X = R0(x + a + a * 0.05 * h), Y = R0(y - 11 - h); b_dot(g, X, Y, '#ffb060'); T.push([X, Y]); } return T; };
  const b_ingots = (g, x, y) => P.basket(g, x, y, 12, '#9c8c60', { h: 9, fill: (q, X, Y) => { for (const [a, b] of [[-7, 1], [0, 1], [7, 1], [-4, -3], [3, -3], [0, -7]]) P.rows(q, X + a - 4, Y + b - 3, ['w.....w.', 'aw.ww.wb', '.awwwwb.', '..abbb..'], { w: '#fbf4cc', a: '#d8c480', b: '#a08c50' }); } });
  const b_heTable = (g, x, y) => {   // 秀才的代筆攤：一張小桌子，紙、硯台、筆架，旁邊一支布招牌
    rr(g, x + 29, y - 40, 2, 41, '#3c4440'); rr(g, x + 29, y - 40, 1, 41, '#9ca48c'); rr(g, x + 10, y - 38, 21, 1, '#9ca48c'); rr(g, x + 10, y - 37, 21, 1, '#3c4440'); b_banner(g, x + 19, y - 34, '書', '#3c5c84'); for (const d of [12, 25]) rr(g, x + d, y - 36, 1, 2, '#c8c0a0');
    b_ghostAt(g, 'back', x - 60, y + 3, 0.74); b_ghostAt(g, 'old', x - 44, y + 1, 0.8);
    P.bench(g, x - 15, y - 11, 31, 10, '#6a5a58', { d: 3, leg: 2 }); rr(g, x - 10, y - 12, 11, 2, '#f4f8e8'); rr(g, x - 9, y - 12, 7, 1, '#6c8490'); rr(g, x + 3, y - 12, 5, 2, '#1c2830'); rr(g, x + 4, y - 12, 3, 1, '#486070'); rr(g, x + 10, y - 16, 1, 5, '#b08c60'); rr(g, x + 12, y - 15, 1, 4, '#b08c60'); for (let i = 0; i < 4; i++) rr(g, x - 14, y - 12 - i, 4, 1, i % 2 ? '#c8d0c0' : '#eef4e0'); };
  const B_SCH = ['...oooooo...', '..oaaaaaao..', '..obbbbbbo..', '.ohhhhhhhho.', '.ohssssssho.', '.ohsessesho.', '..ossssssm..', '...osmmso...', '..owCwwCwo..', '.oCCcwwcCCo.', 'oCCccwwccCCo', 'oCccoccoccCo'];
  // 紙門：兩扇糊著白紙的格子門，留著一道縫，裡面黑黑的；w 兩扇合起來多寬
  const b_paperDoor = (g, x, y, w, h, c, o = {}) => {
    const p = b_six(c), { gap = 4, lit } = o, hw = (w - gap) >> 1; rr(g, x - 3, y - 4, w + 6, 4, p[1]); rr(g, x - 3, y - 4, w + 6, 1, p[4]); for (const d of [-3, w]) { rr(g, x + d, y, 3, h, p[2]); rr(g, x + d, y, 1, h, p[4]); rr(g, x + d + 2, y, 1, h, p[0]); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b_dot(g, x + i, y + j, pick(lit ? ['#0c2028', '#1c4c54', '#3c8c88', '#84dcc4'] : ['#060c14', '#0c1a24', '#16303a'], lit ? 0.2 + j / h * 0.5 : 0.7 - j / h * 0.5 + (N(i, j * 0.2, 3) - 0.5) * 0.3, x + i, y + j));
    for (const s of [0, 1]) { const X = s ? x + w - hw : x; for (let j = 0; j < h; j++) for (let i = 0; i < hw; i++) { const fr = i === 0 || i === hw - 1 || j < 2 || j > h - 3, pan = j > h * 0.62, bar = !pan && ((i - 1) % 3 === 2 || (j - 2) % 5 === 4); let col = fr ? p[i === 0 ? 4 : j > h - 3 ? 1 : 3] : pan ? pick(p, 0.5 + (N(i * 0.8, j * 0.1, x + s) - 0.5) * 0.4 - (j === R0(h * 0.62) + 1 ? 0.3 : 0), X + i, y + j) : bar ? p[2] : pick(['#7c94a0', '#a8c0c0', '#d0e4d8', '#ecf8e8'], 0.72 - j / h * 0.4 + (N((X + i) * 0.3, (y + j) * 0.3, 7) - 0.5) * 0.5, X + i, y + j); b_dot(g, X + i, y + j, col); } rr(g, s ? X + 1 : X + hw - 2, y + R0(h * 0.66), 1, 3, '#d8c070'); }
    for (const d of [-9, w + 4]) { rr(g, x + d, y + 1, 5, h - 8, '#e4ecdc'); rr(g, x + d, y + 1, 1, h - 8, '#ffffff'); rr(g, x + d + 4, y + 1, 1, h - 8, '#a8b8b4'); for (let j = 0; j < h - 12; j += 5) { rr(g, x + d + 1, y + 3 + j, 3, 1, '#34444c'); rr(g, x + d + 2, y + 2 + j, 1, 3, '#34444c'); } }   // 白底黑字的對子
  };
  // 白布門簾：底下磨破了，被裡面的風往外推
  const b_curtain = (g, x, y, w, h, c, seed = 1) => { const p = b_six(c); rr(g, x - 2, y - 2, w + 4, 2, '#3c3a3c'); rr(g, x - 2, y - 2, w + 4, 1, '#8c8878'); for (let i = 0; i < w; i++) { const slit = i % R0(w / 3) === 0 && i > 0, l = h - R0(H(i >> 1, 2, seed) * 3) - (slit ? 5 : 0); for (let j = 0; j < l; j++) { let t = 0.6 + Math.sin(i * 0.8 + j * 0.06 + seed) * 0.22 - j / h * 0.14 + (N(i * 0.4, j * 0.14, seed) - 0.5) * 0.24; if (slit && j > 4) t = 0.1; b_dot(g, x + i, y + j, pick(p, cl(t, 0, 0.99), x + i, y + j)); } } };
  // 架子上賣的紙東西：紙馬、紙人、紙衣、疊起來的紙燈籠
  const B_GOODS = { horse: ['.a.......', 'aaa......', 'aoaa...a.', '..aaaaaab', '..arrraab', '..aaaaab.', '..a.a.a.b', '..a.b.b..', '..o.o.o..'], doll: ['..kkk..', '.ksssk.', '.sosos.', '..srs..', '.rrrrr.', 'rrwwwrr', 's.rrr.s', '..rrr..', '.rrrrr.'], coat: ['b.....b', 'bbbwbbb', 'bbbwbbb', 'b.bwb.b', '..bwb..', '..bwb..', '.bbwbb.', '.bbwbb.'], cart: ['..yyyyy..', '.yRRRRRy.', 'yyyyyyyyy', '.w.w.w.w.', '.www.www.', 'yyyyyyyyy', '.oo...oo.', 'o..o.o..o', '.oo...oo.'] };
  const b_shelf = (g, x, y, w, L) => { rr(g, x - 1, y, w + 2, 1, '#c8b480'); rr(g, x - 1, y + 1, w + 2, 2, '#5c5238'); let X = x; for (const k of L) { const r = B_GOODS[k]; P.rows(g, X, y - r.length, r, { a: '#ecf4e4', b: '#8cb0c8', o: '#26343c', r: '#c86878', R: '#a84c60', k: '#2c3a4c', s: '#f4f0dc', w: '#ffffff', y: '#e0cc88' }); X += r[0].length + 2; } };
  // 大燈籠串：兩條繩子都綁在燈篙上
  const B_ROPE = (x) => (x < 160 ? 44 + x / 26 + Math.sin(x / 160 * Math.PI) * 16 : 50 - (x - 160) / 20 + Math.sin((x - 160) / 160 * Math.PI) * 16);
  const b_heLamps = (g) => { for (let x = 0; x < 320; x++) b_dot(g, x, B_ROPE(x), '#102630'); for (let i = 0; i < 8; i++) { const x = R0((i + 0.5) / 8 * 320), y = R0(B_ROPE(x)); b_lamp(g, x, y + 5, { c: i % 3 === 1 ? '#f0ecd4' : i % 3 ? '#a8f0d4' : '#98d4f0', string: 4, r: i % 7 === 0 ? 6 : 5, h: i % 7 === 0 ? 13 : 11, glow: i % 7 === 0 ? 20 : 15 }); } };
  FLOOR_ART.he1 = (g, R) => {
    const amb = '#5a7c98', lp = '#9cf4dc';
    const sky = P.sheet((q) => { b_ghostSky(q, R); b_farStreet(q); P.haze(q, 84, 122, '#34786e', 0.62, { seed: 9 }); });
    // 街：舊石板，中間被踩得發亮，兩旁長青苔
    const road = P.sheet((q) => P.street(q, 114, '#7c98a0', { hz: 88, rowH: 15, bw: 40, seed: 5, moss: '#4c8c74', worn: (x, y) => cl(1.1 - Math.abs(x - 160) / (34 + (y - 114) * 1.9)) }));
    const back = P.sheet((q) => {
      b_paperHouse(q, 84, 128, 120, { low: 32, up: 0, rf: 15, c: '#7ca4bc', tile: '#3c5470', seed: 11, bays: 3, over: 6, inset: 9, curl: 2, torn: [[121, 104, 4, 6]], open: (h) => { rr(h, 109, 99, 9, 21, '#16242e'); b_curtain(h, 109, 100, 9, 13, '#c8dcd4', 4); } });
      b_paperHouse(q, 200, 240, 120, { low: 34, up: 0, rf: 16, c: '#8cb49c', tile: '#3c5c54', seed: 13, bays: 3, over: 6, inset: 9, curl: 2, torn: [[236, 112, 3, 4]], open: (h) => { rr(h, 204, 98, 9, 22, '#14262a'); b_curtain(h, 204, 99, 9, 14, '#d0c8dc', 7); } });
      b_paperHouse(q, 146, 186, 117, { low: 27, up: 0, rf: 14, c: '#9c8cc8', tile: '#4c4474', seed: 12, bays: 2, over: 6, inset: 9, curl: 2, open: (h) => { rr(h, 168, 98, 10, 19, '#1c1c34'); } });
    });
    P.nightfall(back, { amb, lamps: [[106, 84, 40, 0.5, lp], [222, 82, 42, 0.5, lp], [164, 86, 36, 0.4, lp], [99, 107, 22, 0.5, lp], [224, 106, 22, 0.5, lp]] });
    b_win(back, 92, 101, 14, 11, { k: 'step', seed: 3, c: '#34506a', who: B_SHADE.bow, wx: 2 }); b_win(back, 217, 99, 15, 12, { k: 'grid', seed: 5, c: '#33564e', who: B_SHADE.tea, wx: 2 }); b_win(back, 151, 100, 11, 10, { k: 'grid', seed: 4, c: '#484070' });
    const big = P.sheet((q) => {
      b_paperHouse(q, -12, 74, 140, { low: 39, up: 34, rf: 27, c: '#9890cc', c2: '#a89cd4', tile: '#4c4c84', seed: 21, bays: 4, torn: [[6, 88, 4, 7]], open: (h) => { b_paperDoor(h, 12, 112, 24, 27, '#6c5c88', { gap: 6 }); b_shelf(h, 50, 121, 20, ['horse', 'doll']); b_shelf(h, 50, 133, 20, ['coat', 'cart']); } });
      b_paperHouse(q, 250, 334, 140, { low: 40, up: 34, rf: 25, c: '#7cbcac', c2: '#8cc8b4', tile: '#33605c', seed: 22, bays: 4, torn: [[316, 128, 4, 7]], open: (h) => { rr(h, 273, 110, 28, 30, '#10222a'); b_curtain(h, 273, 111, 28, 19, '#d4e4dc', 9); Glyph201.text(h, '茶', 281, 113, '#2c5c5c'); } });
      b_notice(q, 39, 109, 0, 1); b_notice(q, 42, 118, 0.1); b_notice(q, 254, 112, -0.06); b_notice(q, 260, 121, 0.08, 1);
    });
    const lit = [[18, 64, 46, 0.7, lp], [60, 74, 40, 0.6, '#f4f0dc'], [300, 62, 46, 0.7, lp], [262, 74, 40, 0.6, '#a8e0f4'], [30, 92, 34, 0.5, lp], [292, 90, 34, 0.5, lp], [56, 116, 30, 0.42, '#f4f0dc'], [264, 118, 30, 0.42, '#f4f0dc'], [286, 128, 26, 0.5, lp], [24, 124, 30, 0.34, lp]];
    P.nightfall(big, { amb, lamps: lit });
    b_win(big, 14, 79, 26, 12, { k: 'step', c: '#54508c', seed: 6, who: B_SHADE.lady, wx: 15 }); b_win(big, 48, 79, 17, 12, { k: 'grid', c: '#54508c', seed: 7 }); b_win(big, 268, 79, 30, 12, { k: 'ice', c: '#3a6c66', seed: 8, who: B_SHADE.tea, wx: 9 }); b_win(big, 306, 79, 14, 12, { k: 'grid', c: '#3a6c66', seed: 9 });
    P.nightfall(road, { amb: '#4c6c88', y0: 112, lamps: [[160, 128, 120, 0.5, lp], [30, 146, 60, 0.5, lp], [290, 146, 60, 0.5, lp], [100, 150, 60, 0.24, lp], [224, 150, 60, 0.24, lp]] });
    P.paste(g, sky, road);
    for (let i = 0; i < 8; i++) { const x = (i + 0.5) * 40, c = i % 3 === 1 ? '#f0ecd4' : i % 3 ? '#a8f0d4' : '#98d4f0'; P.lampLight(g, x, 156, 34, { c, k: 0.26, sq: 2.4, inside: (X, Y) => Y > 140 }); for (let j = 0; j < 26; j++) if (H(i, j, 41) > 0.34) { const w = 2 + R0(H(i, j, 42) * 5 * (1 - j / 34)); alpha(g, (1 - j / 26) * 0.26, () => rr(g, x - w / 2 + (H(i, j, 43) - 0.5) * 4, 143 + j, w, 1, c)); } }   // 石板是濕的，燈籠拖著一條一條的倒影
    P.haze(g, 104, 126, '#2c6c66', 0.4, { seed: 19 }); P.paste(g, back); P.haze(g, 96, 128, '#2c6c66', 0.46, { seed: 29, thin: (x, y) => (Math.abs(x - 160) > 96 ? 0.3 : 1) });
    for (const [x, c] of [[30, 1], [288, 1]]) P.shadow(g, x, 141, 60, 4, 0.5, '#0a1c28');
    P.paste(g, big);
    const pole = P.sheet((q) => b_lampPole(q, 160, 26, 131)); P.nightfall(pole, { amb: '#7c9cac', lamps: [[160, 56, 50, 0.5, lp]] }); P.paste(g, pole);
    b_heLamps(g);
    b_banner(g, 79, 92, '貨', '#5c4c8c');
    const near = P.sheet((q) => { b_heTable(q, 228, 139); P.rows(q, 222, 117, B_SCH, { o: '#1a4450', a: '#3c5c84', b: '#28405c', h: '#235866', s: '#d4fae8', e: '#16404c', m: '#96d6ca', w: '#eafff6', C: '#a8c0d8', c: '#7890b4' }); });
    P.paste(g, near);
    b_money(g, [[60, 148, 9, 50, 12], [34, 164, 7, 40, 12], [276, 160, 9, 46, 14], [170, 150, 6, 70, 14], [214, 172, 6, 50, 8]], 31);
    const fore = P.sheet((q) => { b_incense(q, 10, 182, 5); b_ashPot(q, 50, 186); b_ingots(q, 307, 182); });
    P.nightfall(fore, { amb: '#6c8c9c', lamps: [[50, 174, 26, 0.5, '#f4a860'], [10, 156, 20, 0.5, '#f4a860'], [300, 150, 60, 0.4, lp]] }); P.paste(g, fore);
    b_front('he1', big, pole, near, fore);
    return { L: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: (i + 0.5) * 40, y: R0(B_ROPE((i + 0.5) * 40)) + 11, c: i % 3 === 1 ? '#c8c4a0' : i % 3 ? '#70c0a4' : '#70a4c0', r: 13 })), fx: ['fogHeavy', 'wisps'] };
  };
  // 飄在半空的紙錢：一面飄一面翻，翻到側面只剩一條線
  const B_FLY = [['.aa.', 'a..b', 'a..b', '.bb.'], ['aab', 'a.b', 'aab'], ['aa', 'ab', 'ab', 'bb'], ['aaab']];
  const b_flyMoney = (g, t, n, o = {}) => { const { y0 = 40, y1 = 160, seed = 3 } = o; for (let i = 0; i < n; i++) { const v = 0.05 + H(i, 1, seed) * 0.04, p = (t * v + H(i, 2, seed)) % 1, x = ((H(i, 3, seed) * 340 + p * 70 + Math.sin(t * 0.9 + i * 2.3) * 11) % 340 + 340) % 340 - 10, y = y0 + p * (y1 - y0) + Math.sin(t * 1.7 + i) * 3, k = Math.floor((t * 1.6 + i * 1.3) % 4); alpha(g, Math.sin(p * Math.PI) ** 0.5 * 0.9, () => P.rows(g, x, y, B_FLY[k], { a: '#f4ecc4', b: '#bcb088' })); } };
  // 來來往往的鬼：撐傘的、挑擔的、牽小孩的、背貨架的；一會兒清楚一會兒淡，腳離地一寸。[誰, 腳的高度, 一秒走幾格, 起點, 多濃]，x0～x1 是從哪裡冒出來、走到哪裡不見
  const b_walkers = (g, t, L, x0, x1) => { for (const [k, y, v, s, a] of L) { const W = x1 - x0, x = x0 + ((s + t * v) % W + W) % W; b_ghostAt(g, k, x, y + Math.round(Math.sin(t * 2.1 + s) * 0.8), a * (0.82 + 0.18 * Math.sin(t * 0.7 + s)) * cl((x - x0) / 16) * cl((x1 - x) / 16), v < 0); } };
  live('he1', (g, t) => { b_walkers(g, t, [['rack', 128, -5, 150, 0.6], ['umb', 131, 6.5, 30, 0.74], ['kid', 135, 5.5, 128, 0.8]], 58, 264); b_over(g, 'he1'); b_walkers(g, t, [['pole', 146, -8, 210, 0.8]], -24, 344); for (const [x, y, s] of [[6, 152, 1], [11, 151, 4], [15, 154, 7]]) b_smoke(g, x, y, t, { h: 50, a: 0.5, w: 1, grow: 3, sway: 5, v: 9, seed: s }); b_flyMoney(g, t, 9); });
  // 山坡上的攤子：遠遠的一塊布篷、一盞燈、一口熱氣，沿著山路一攤接一攤
  const b_hillMarket = (g, top) => {
    const p = ['#0e2834', '#14343e', '#1a4248', '#225450', '#2c6660'];
    for (let x = 0; x < 320; x++) { const y0 = R0(top(x)); for (let y = y0; y < 118; y++) { const d = y - y0, n = N(x * 0.09, y * 0.16, 31) - 0.5, tuft = N(x * 0.5, y * 0.5, 7) - 0.5; b_dot(g, x, y, pick(p, cl(0.3 + n * 0.5 + tuft * 0.3 + (d < 1 ? 0.34 : 0) + (y - 70) * 0.006, 0, 0.99), x, y)); } }
    const S = []; for (let i = 0; i < 46; i++) { const x = R0(H(i, 1, 51) * 320), y0 = top(x), y = R0(y0 + 7 + H(i, 2, 51) * (108 - y0)); if (y < 108) S.push([x, y, i]); } S.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of S) {
      const w = 6 + R0((y - 66) * 0.14), h = R0(w * 0.9), c = ['#4c78ac', '#8458a4', '#4c9484', '#a4605c'][i & 3]; P.ditherGlow(g, x + (w >> 1), y - 2, 7 + (w >> 1), '#7cd8c0', 0.3);
      rr(g, x, y - h + 2, w, h - 2, '#12303a'); rr(g, x + 1, y - h + 3, w - 2, Math.max(1, R0(h * 0.4)), i % 3 ? '#a8f0d8' : '#f4f0c8'); rr(g, x - 1, y - h, w + 2, 3, sh(c, -0.1)); for (let k = -1; k < w + 1; k += 4) rr(g, x + k, y - h, 2, 3, '#c0dcd8'); rr(g, x - 1, y - h, w + 2, 1, sh(c, 0.3)); rr(g, x, y - 2, w, 2, '#4c7478'); rr(g, x, y - 2, w, 1, '#90b0a8');
      b_dot(g, x - 2, y - h + 2, '#f8fff0'); b_dot(g, x - 2, y - h + 3, '#8ce0c8'); for (let k = 0; k < 9; k++) alpha(g, 0.34 * (1 - k / 9), () => rr(g, x + (w >> 1) + Math.sin(k * 0.8 + i) * 1.4, y - h - 2 - k, 1 + (k >> 2), 1, '#c8e8dc')); }
  };
  // 疊得歪歪的空碗，一疊比一疊高
  const b_bowls = (g, x, y, n, seed = 1, o = {}) => {
    const { r = 5, c = '#dcecea' } = o, p = [sh(c, -0.62), sh(c, -0.4), sh(c, -0.18), c, '#ffffff'], blue = '#4c78a8', h = r > 6 ? 5 : 3; let X = x;
    for (let i = 0; i < n; i++) {
      const Y = y - i * h; X += i && H(i, 1, seed) > 0.62 ? (H(i, 2, seed) > 0.5 ? 1 : -1) : 0;
      for (let j = 0; j < h; j++) { const e = h === 3 ? r - j : [r, r, r - 1, r - 3, r - 4][j]; for (let k = -e; k <= e; k++) { const t = 0.74 - k / r * 0.34 - j / h * 0.44 + (j === 0 ? 0.24 : 0), pt = h === 3 ? j === 1 && i % 3 === 0 && (k + 9) % 3 === 0 : (j === 1 && (k + 20) % 4 < 2) || (j === 2 && (k + 20) % 4 === 1); b_dot(g, X + k, Y - h + j, pt ? (k > r * 0.4 ? sh(blue, -0.3) : blue) : j === h - 1 && h > 3 ? p[0] : pick(p, cl(t, 0, 0.99), X + k, Y + j)); } }
      if (i === n - 1) { rr(g, X - r + 1, Y - h - 1, r * 2 - 1, 1, p[3]); rr(g, X - r + 2, Y - h, r * 2 - 3, 1, p[1]); if (h > 3) { rr(g, X - r + 2, Y - h - 2, r * 2 - 3, 1, p[4]); rr(g, X - r + 2, Y - h - 1, r * 2 - 3, 1, p[2]); rr(g, X - r + 1, Y - h, r * 2 - 1, 1, p[1]); rr(g, X - 2, Y - h, 5, 1, '#8c4c40'); } }
    }
  };
  // 竹蒸籠：一層一層疊，最上面掀開，白白的包子
  const b_steamer = (g, x, y, r, n) => { const p = b_six('#b09c68'); for (let i = 0; i < n; i++) { const Y = y - i * 5; for (let j = 0; j < 5; j++) for (let k = -r; k <= r; k++) b_dot(g, x + k, Y - 5 + j, j === 0 ? p[5] : j === 4 ? p[0] : pick(p, 0.7 - k / r * 0.3 - (((k + 40) % 4 === 0) ? 0.24 : 0) - (j === 3 ? 0.14 : 0), x + k, Y + j)); } const Y = y - n * 5; for (let j = -2; j <= 1; j++) { const e = R0(r * Math.sqrt(1 - j * j / 6)); rr(g, x - e, Y + j, e * 2 + 1, 1, j === -2 ? p[4] : '#4c5448'); } for (let k = -r + 3; k <= r - 2; k += 5) P.rows(g, x + k - 2, Y - 3, ['.ww..', 'wwwa.', 'wwaab', '.bbb.'], { w: '#ffffff', a: '#dce8e0', b: '#9cb4b0' }); };
  // 掛著的燒鵝、香腸、糰子串
  const B_HANG = { goose: ['....k..', '...kr..', '..rr...', '..r....', '..rr...', '.rRRr..', 'rRYRRr.', 'rRYRRRr', 'rRRRRrr', '.rRRrr.', '..rrr..', '..r.r..'], sausage: ['.k..k.', 'rR..rR', 'rR..rR', 'rR.kkk', 'kk.rR.', 'rR.rR.', 'rR.rR.', '.k..k.'], balls: ['..k..', '.rRr.', '.rrr.', '..k..', '.wWw.', '.www.', '..k..', '.gGg.', '.ggg.', '..k..'] };
  const b_hang = (g, k, x, y, n = 4) => { rr(g, x + 2, y - n, 1, n + 1, '#2c3c44'); P.rows(g, x, y, B_HANG[k], { k: '#3c3430', r: '#8c4034', R: '#d07848', Y: '#f4c080', w: '#c8dcd4', W: '#ffffff', g: '#4c8c68', G: '#90d09c' }); };
  // 湯攤的大鐵鍋：鍋架在泥灶上，灶門裡燒的是紙錢，火是青的
  const b_cauldron = (g, x, y, r) => {
    const ir = ['#0a1018', '#18222c', '#2a3844', '#445664', '#6c8490', '#a4bcc4'], cl5 = b_six('#8c7c74'), yr = y - 31;
    P.shadow(g, x + 4, y, r + 12, 4, 0.55, '#061018');
    for (let j = 0; j < 20; j++) { const e = R0(r - 3 + j * 0.28); for (let i = -e; i <= e; i++) { const row = Math.floor(j / 5), br = ((i + 60 + (row & 1) * 5) % 10 === 0) || j % 5 === 4; let t = 0.66 - i / e * 0.34 + (N((x + i) * 0.16, j * 0.2, 6) - 0.5) * 0.4 - (br ? 0.3 : 0) - (j < 3 ? 0.24 : 0); b_dot(g, x + i, y - 20 + j, pick(cl5, cl(t, 0, 0.99), x + i, y + j)); } }
    for (let j = 0; j < 14; j++) { const e = R0(11 * Math.sqrt(1 - Math.pow((13 - j) / 14, 2.4) * 0.9)); for (let i = -e; i <= e; i++) b_dot(g, x + i, y - 14 + j, '#08141c'); b_dot(g, x - e - 1, y - 14 + j, cl5[5]); b_dot(g, x + e + 1, y - 14 + j, cl5[1]); }
    for (let j = 0; j < 17; j++) { const u = j / 16, e = R0(r * Math.sqrt(1 - Math.pow(u, 2.2) * 0.62)); for (let i = -e; i <= e; i++) { let t = 0.5 - i / e * 0.36 - u * 0.2 + (N((x + i) * 0.3, j * 0.5, 4) - 0.5) * 0.3; if (u > 0.72 && Math.abs(i) < r * 0.5) t += 0.26; if (j === 6 || j === 7) t += j === 6 ? 0.14 : -0.12; b_dot(g, x + i, yr + 3 + j, pick(ir, cl(t, 0, 0.99), x + i, yr + j)); } }
    for (const d of [-1, 1]) P.rows(g, x + d * (r + 1) - 2, yr + 6, ['.aa..', 'a..b.', 'a...b', 'a...b', '.b.b.', '..b..'], { a: ir[d < 0 ? 5 : 4], b: ir[2] }, d > 0);   // 兩邊的鐵環
    for (let j = -6; j <= 6; j++) { const e = R0((r + 2) * Math.sqrt(1 - j * j / 42)); rr(g, x - e, yr + j, e * 2 + 1, 1, j < 0 ? ir[3] : ir[4]); if (j > 2) rr(g, x - e, yr + j, e, 1, ir[5]); }
  };
  // 鍋裡的湯：灰灰的、冒著熱氣，只有幾根麵條和一圈一圈的油花
  const b_broth = (g, x, yr, r) => {
    for (let j = -4; j <= 4; j++) { const q = R0((r - 2) * Math.sqrt(1 - j * j / 22)); for (let i = -q; i <= q; i++) { const d = Math.hypot(i / (r - 2), j / 4.7), w = Math.sin(d * 13 + N(i * 0.2, j, 3) * 3); b_dot(g, x + i, yr + j, j === -4 || (j === -3 && Math.abs(i) > q - 5) ? '#1c4850' : pick(['#3c7c80', '#5c9c94', '#84bcac', '#b0d8c4', '#dcf2dc'], 0.54 + w * 0.2 - i / r * 0.16 + (N(i * 0.3, j * 0.7, 8) - 0.5) * 0.36 + (j === -3 ? -0.3 : 0), x + i, yr + j)); } }
    for (const [a, b, l] of [[-14, 0, 9], [-9, 2, 10], [3, -1, 11], [6, 2, 8], [-3, 1, 6]]) for (let i = 0; i < l; i++) b_dot(g, x + a + i, yr + b + R0(Math.sin(i * 0.9 + a) * 0.8), i % 4 ? '#f4f8dc' : '#c8d8b0');
  };
  // 大木盆：一片一片的木板、兩道箍，盆裡有水
  const b_tub = (g, x, y, r, h, c, o = {}) => { const p = b_six(c), { water = ['#1c444c', '#2c6468', '#4c9490', '#98d4c0'], hoop = '#5c6c70' } = o, hp = b_six(hoop); P.shadow(g, x + 3, y, r + 4, 3, 0.5, '#061018'); for (let j = 0; j < h; j++) { const e = R0(r - j * 0.2); for (let i = -e; i <= e; i++) { const u = Math.asin(cl(i / (e + 0.5), -1, 1)) / 1.5708, st = Math.floor((u + 1) * r * 0.36), ed = ((u + 1) * r * 0.36) % 1, hb = j === R0(h * 0.28) || j === R0(h * 0.28) + 1 || j === R0(h * 0.74) || j === R0(h * 0.74) + 1; const t = 0.64 - u * 0.4 + (H(st, 3, x) - 0.5) * 0.2 + (N(st * 7 + i * 0.5, j * 0.12, 4) - 0.5) * 0.3 - (ed < 0.16 ? 0.3 : 0); b_dot(g, x + i, y - h + j, hb ? pick(hp, 0.7 - u * 0.5, x + i, y + j) : pick(p, cl(t, 0, 0.99), x + i, y + j)); } } const ry = Math.max(2, R0(r * 0.26)); for (let j = -ry; j <= ry; j++) { const e = R0(r * Math.sqrt(1 - j * j / (ry * ry + 1))), q = R0((r - 2) * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry - 0.4)))); rr(g, x - e, y - h + j, e * 2 + 1, 1, p[j < 0 ? 3 : 5]); if (Math.abs(j) < ry) for (let i = -q; i <= q; i++) b_dot(g, x + i, y - h + j, j < -ry + 2 ? p[0] : pick(water, 0.4 + (N((x + i) * 0.16, j * 0.9, 9) - 0.5) * 0.9 - i / r * 0.14, x + i, y + j)); } };
  // 坐著吃麵的鬼：一手端碗、湊在嘴邊；另一格是把碗放下來
  const B_EAT = [
    ['.....oooo.......', '....ohHHhoo.....', '...ohHHhhhho....', '...ohHhhsssho...', '...ohhhssSesww..', '...ohhhsssswwww.', '....ohhsssmwWw..', '.....oossoSSw...', '....oLLwwSSS....', '...oLllwlllo....', '...oLlllwllo....', '...oLllldrrro...', '..oLlllllddddo..', '..oLLllllllllo..', '.oLlllllllllldo.', '.oLlllllddllldo.', '..l.ll.l.d.lld..', '.....l...d..l...'],
    ['................', '.....oooo.......', '....ohHHhoo.....', '...ohHHhhhho....', '...ohHhhsssho...', '...ohhhssSeso...', '...ohhhsssmso...', '....ohhssssow...', '.....oossowwww..', '....oLLwwSwWw...', '...oLllwlSSo....', '...oLlllwllo....', '...oLllldrrro...', '..oLlllllddddo..', '.oLlllllllllldo.', '.oLlllllddllldo.', '..l.ll.l.d.lld..', '.....l...d..l...'],
  ];
  const B_COAT = [{}, { L: '#c8a8c8', l: '#9c7ca4', d: '#6c5478' }, { L: '#b8d0a8', l: '#88a884', d: '#5c7c64' }, { L: '#d8b8a0', l: '#ac8878', d: '#7c6058' }];
  const b_eat = (g, x, y, f, coat, flip, a = 0.9) => { const c = b_rows('eat|' + f + '|' + coat, B_EAT[f], { ...B_GP, h: '#2f7080', H: '#64b0b0', ...B_COAT[coat] }); g.save(); try { g.globalAlpha *= a; if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); } g.drawImage(c, x - 8, y - 18); } finally { g.restore(); } };
  const b_table = (g, x, y, w, c = '#7c6a68') => { P.shadow(g, x + (w >> 1), y, (w >> 1) + 3, 2, 0.5, '#061018'); P.bench(g, x, y - 11, w, 10, c, { d: 3, leg: 2 }); };
  const b_stool = (g, x, y, c = '#6c5a5c') => P.bench(g, x, y - 6, 11, 5, c, { d: 2, leg: 1 });
  const HE2_EAT = [[109, 146, 0, 0, 0], [178, 169, 1, 1, 0], [214, 168, 2, 2, 1]];   // 坐著吃的客人：x、y、先後、衣服、朝哪邊
  FLOOR_ART.he2 = (g, R) => {
    const amb = '#5a7c98', lp = '#9cf4dc', tl = '#58e8d4';
    const sky = P.sheet((q) => {
      b_ghostSky(q, R, { hill: false }); P.haze(q, 62, 96, '#34786e', 0.34, { seed: 9 });
      b_hillMarket(q, (x) => 84 - Math.exp(-(((x - 42) / 50) ** 2)) * 22 - Math.exp(-(((x - 286) / 44) ** 2)) * 17 + Math.sin(x * 0.07) * 1.6 + N(x * 0.2, 1, 5) * 2); P.haze(q, 88, 120, '#2c6c66', 0.6, { seed: 15 });
    });
    const road = P.sheet((q) => P.street(q, 112, '#7c98a0', { hz: 84, rowH: 15, bw: 40, seed: 8, moss: '#4c8c74', worn: (x, y) => cl(1 - Math.abs(x - 160) / (40 + (y - 112) * 2)) }));
    P.nightfall(road, { amb: '#4c6c88', y0: 110, lamps: [[160, 148, 86, 0.9, tl], [56, 146, 60, 0.5, lp], [262, 146, 60, 0.5, lp]] });
    const house = P.sheet((q) => b_paperHouse(q, 118, 202, 120, { low: 37, up: 0, rf: 27, c: '#9890cc', tile: '#4c4c84', seed: 31, bays: 5, over: 11, inset: 17, curl: 4, torn: [[128, 112, 3, 5]], open: (h) => { rr(h, 150, 97, 20, 23, '#16202c'); b_curtain(h, 150, 97, 20, 14, '#d4e4dc', 5); } }));
    P.nightfall(house, { amb, lamps: [[160, 104, 66, 0.72, tl], [128, 100, 26, 0.4, lp], [192, 100, 26, 0.4, lp]] }); b_win(house, 126, 97, 18, 12, { k: 'step', c: '#54508c', seed: 6, who: B_SHADE.bow, wx: 5 }); b_win(house, 176, 97, 18, 12, { k: 'step', c: '#54508c', seed: 7, who: B_SHADE.tea, wx: 4 });
    const stalls = P.sheet((q) => {
      for (const [x, c] of [[56, '#4c6c84'], [262, '#5c5078']]) { const p = b_six(c, 0.9); for (let i = -41; i < 41; i++) for (let j = 0; j < 34; j++) b_dot(q, x + i, 94 + j, pick(p, cl(0.42 + Math.sin(i * 0.5 + (i * 0.11) ** 2) * 0.2 - j * 0.004 + (N(i * 0.3, j * 0.1, x) - 0.5) * 0.2, 0, 0.99), x + i, 94 + j)); }   // 攤子後面擋風的布
      P.stall(q, 56, 143, 92, { roof: '#4478b0', roof2: '#e4f0e8', cloth: '#dcecea', wood: '#8c7c78', h: 61, depth: 13, stripe: 8, seed: 3, sag: 2, goods: (h, x0, x1, y) => { b_steamer(h, x0 + 9, y, 9, 3); b_steamer(h, x0 + 30, y, 8, 2); b_bowls(h, x0 + 46, y, 5, 3); b_bowls(h, x0 + 58, y, 8, 5); P.jar(h, x0 + 73, y, 7, '#6c7c9c', { h: 13 }); for (let i = 0; i < 8; i++) b_hang(h, 'balls', x0 + 2 + i * 10, 104 - (i % 2)); } });
      P.stall(q, 262, 143, 92, { roof: '#7c50a0', roof2: '#e8e8ec', cloth: '#dcdcec', wood: '#8c7c78', h: 61, depth: 13, stripe: 8, seed: 5, sag: 2, goods: (h, x0, x1, y) => { P.jar(h, x0 + 8, y, 8, '#6c8ca0', { h: 15 }); P.jar(h, x0 + 72, y, 8, '#7c9468', { h: 15 }); rr(h, x0 + 22, y - 2, 27, 2, '#c8a878'); rr(h, x0 + 22, y - 2, 27, 1, '#ecd4a8'); P.rows(h, x0 + 26, y - 7, ['.rRRRr...', 'rRRRRRrr.', 'rrRRRRrrr', '.rrrrrr..'], { r: '#9c4c3c', R: '#e09060' }); P.rows(h, x0 + 38, y - 7, ['kkkkaaaaa', '....aAAAA', '....aAAAa', '....bbbb.'], { k: '#5c4438', a: '#a8bcc4', A: '#e8f4f4', b: '#6c8490' }); b_bowls(h, x0 + 57, y, 6, 9); [['goose', 4], ['goose', 17], ['sausage', 31], ['goose', 43], ['sausage', 57], ['goose', 69]].forEach(([k, d], i) => b_hang(h, k, x0 + d, 104 - (i % 2))); } });
    });
    P.nightfall(stalls, { amb: '#64849c', lamps: [[10, 92, 34, 0.7, lp], [102, 90, 34, 0.7, '#f4f0dc'], [216, 90, 34, 0.7, '#f4f0dc'], [308, 92, 34, 0.7, '#98d4f0'], [56, 114, 56, 0.8, '#f8f0d8'], [262, 114, 56, 0.8, '#f8f0d8'], [160, 138, 70, 0.5, tl]] });
    P.paste(g, sky, road); P.haze(g, 100, 124, '#2c6c66', 0.44, { seed: 19 }); P.shadow(g, 160, 120, 52, 3, 0.45, '#0a1c28'); P.paste(g, house); P.haze(g, 104, 126, '#2c6c66', 0.3, { seed: 22 });
    // 最裡面那一桌：兩碗麵，紅紅的辣油，筷子擺著沒有動
    const desk = P.sheet((q) => { b_stool(q, 188, 136); b_stool(q, 212, 136); b_table(q, 195, 136, 20); });
    P.nightfall(desk, { amb: '#6c8c9c', lamps: [[160, 132, 60, 0.6, tl]] }); for (const x of [196, 207]) { P.rows(desk, x, 121, ['rRrrRr', 'wwwwww', '.wbbw.', '..bb..'], { r: '#c84838', R: '#f08858', w: '#e8f4ec', b: '#8cb0b4' }); rr(desk, x + 1, 120, 7, 1, '#b08c60'); }
    P.paste(g, desk);
    for (const x of [56, 262]) P.shadow(g, x + 2, 144, 52, 3, 0.5, '#081824'); P.paste(g, stalls);
    const pot = P.sheet((q) => { b_cauldron(q, 160, 147, 27); for (let i = 0; i < 22; i++) { const k = i / 22; rr(q, 176 + k * 13, 117 - k * 21, 2, 1, i % 5 ? '#a88458' : '#7c5c3c'); } });
    P.nightfall(pot, { amb: '#6c8894', lamps: [[160, 148, 44, 0.9, tl], [110, 96, 60, 0.4, lp], [212, 96, 60, 0.3, lp]] });
    b_broth(pot, 160, 116, 27); for (let i = 0; i < 10; i++) { const k = i / 22; rr(pot, 176 + k * 13, 117 - k * 21, 2, 1, i % 5 ? '#9c8c64' : '#6c6450'); }
    P.paste(g, pot); b_flame(g, 160, 147, 8, 11, 0.3, ['#0c5c68', '#20a8a0', '#6cf0d8', '#f0fff4']); b_money(g, [[146, 150, 7, 16, 4], [176, 150, 5, 14, 4]], 12);
    // 客人：吃完的碗疊得比人還高
    const near = P.sheet((q) => { b_table(q, 118, 147, 22); b_table(q, 186, 171, 20); }); P.nightfall(near, { amb: '#6c8c9c', lamps: [[160, 148, 60, 0.7, tl]] });
    const bc = { c: '#a4c4cc' }; b_bowls(near, 123, 136, 9, 2, bc); b_bowls(near, 134, 136, 6, 7, bc); b_bowls(near, 191, 160, 4, 4, bc); b_bowls(near, 201, 160, 7, 8, bc); P.paste(g, near);
    for (const [x, y, , , f] of HE2_EAT) { P.shadow(g, x, y + 1, 9, 2, 0.4, '#061018'); b_stool(g, x - 6 + (f ? 2 : 0), y + 1, '#4c5c68'); }
    for (const [x, y, c] of [[10, 86, '#a8f0d4'], [102, 84, '#f0ecd4'], [216, 84, '#f0ecd4'], [308, 86, '#98d4f0']]) b_lamp(g, x, y, { c, string: 5, glow: 18 });
    b_money(g, [[60, 156, 5, 70, 10], [262, 160, 6, 70, 14], [120, 174, 4, 40, 6]], 37);
    const fore = P.sheet((q) => { b_bowls(q, 8, 184, 8, 12, { r: 8 }); b_bowls(q, 27, 185, 5, 14, { r: 8 }); b_bowls(q, 46, 186, 2, 17, { r: 8 }); b_tub(q, 299, 185, 21, 15, '#9c7c60'); b_bowls(q, 291, 173, 2, 5); b_bowls(q, 303, 172, 1, 6); b_bowls(q, 309, 175, 1, 8); });
    P.nightfall(fore, { amb: '#6c8c9c', lamps: [[160, 148, 120, 0.4, tl], [20, 140, 50, 0.3, lp]] }); P.paste(g, fore);
    return { L: [{ x: 160, y: 140, c: '#58e0d0', r: 34 }, { x: 10, y: 92, c: '#70c0a4', r: 15 }, { x: 102, y: 90, c: '#c8c4a0', r: 15 }, { x: 216, y: 90, c: '#c8c4a0', r: 15 }, { x: 308, y: 92, c: '#70a4c0', r: 15 }], fx: ['wisps', 'fog'] };
  };
  live('he2', (g, t) => {
    b_flame(g, 160, 147, 8, 11, t, ['#0c5c68', '#20a8a0', '#6cf0d8', '#f0fff4']);
    for (const [x, y, s] of [[142, 115, 1], [152, 113, 5], [163, 114, 9], [172, 115, 12]]) b_smoke(g, x, y, t, { h: 62, a: 0.86, w: 2, grow: 5, sway: 8, v: 13, seed: s, c: '#dcf4e8' });
    for (const [x, y, s] of [[24, 111, 2], [45, 116, 4], [199, 120, 6], [210, 120, 3]]) b_smoke(g, x, y, t, { h: 26, a: 0.8, w: 1, grow: 3, sway: 4, v: 9, seed: s, c: '#dcf4e8' });
    HE2_EAT.forEach(([x, y, k, c, f]) => b_eat(g, x, y, Math.sin(t * 1.3 + k * 2.1) > -0.1 ? 0 : 1, c, f));
  });
  // ---------- 秤命當鋪 ----------
  // 一整面牆的小抽屜：木頭有紋路，框邊受光，每一格貼一張寫著名字的紙條、一個銅環。o.open [[第幾欄, 第幾列, 裡面放什麼]] 拉開的幾格
  const B_TAG = ['#8c8468', '#b8ac88', '#dcd4ac', '#f0ecd0'];
  const b_drawers = (g, x0, y0, x1, y1, w, h, c, o = {}) => {
    const { seed = 1, ox = 0, oy = 0, dim = 0 } = o, pal = b_six(c, 0.95), brass = ['#5c4020', '#a87c38', '#e8c468', '#fff0b0'];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const C = Math.floor((x - ox) / w), Q = Math.floor((y - oy) / h), u = x - ox - C * w, v = y - oy - Q * h, s = H(C, Q, seed); let t;
      if (u < 1 || v < 1) { b_dot(g, x, y, pal[0]); continue; }
      if (u < 2 || v < 2) t = 0.8 + (s - 0.5) * 0.14; else if (u > w - 2 || v > h - 2) t = 0.16; else t = 0.52 + (s - 0.5) * 0.24 - v / h * 0.12 + (N((x + Q * 31) * 0.1, y * 0.85, C + seed) - 0.5) * 0.42 + (N(x * 0.4, y * 0.4, 3) - 0.5) * 0.14;
      b_dot(g, x, y, pick(pal, cl(t - dim, 0, 0.99), x, y));
    }
    const big = w > 15;
    for (let Q = Math.floor((y0 - oy) / h); oy + Q * h < y1; Q++) for (let C = Math.floor((x0 - ox) / w); ox + C * w < x1; C++) {
      const X = ox + C * w, Y = oy + Q * h, m = X + (w >> 1); if (X < x0 - 1 || X + w > x1 + 1 || Y < y0 - 2 || Y + h > y1 + 2) continue; const s = H(C, Q, seed + 3), lw = big ? 10 : 6, lh = big ? 6 : 3, lx = m - (lw >> 1), ly = Y + (big ? 3 : 2);
      if (s > 0.06) { const old = s > 0.72; for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { if (old && i + j > lw + lh - 5) continue; b_dot(g, lx + i, ly + j, pick(B_TAG, cl((old ? 0.42 : 0.74) - j * 0.05 + (N((X + i) * 0.5, (Y + j) * 0.5, 5) - 0.5) * 0.4 - dim * 0.6, 0, 0.99), X + i, Y + j)); } if (big) { const ink = old ? '#7c7460' : '#3c3430'; for (const i of [0, 1]) b_han(g, lx + 1 + i * 4, ly + 1, H(C * 3 + i, Q, seed + 7), ink); if (s < 0.2) rr(g, lx + lw - 2, ly + 3, 2, 2, '#b84c48'); } else { rr(g, lx + 1, ly + 1, 2, 1, '#4c443c'); rr(g, lx + 4, ly + 1, 1, 1, '#4c443c'); } }
      if (big) P.rows(g, m - 3, Y + 10, ['.bccb..', 'b....a.', '.b..a..', '..aa...'], { a: brass[1], b: brass[2], c: brass[3] }); else { rr(g, m - 1, Y + h - 3, 3, 1, brass[2]); b_dot(g, m, Y + h - 2, brass[1]); }
    }
  };
  // 拉開的抽屜：往前推出來，裡面有光
  const b_openDrawer = (g, x, y, w, h, c, thing) => {
    const p = b_six(c, 0.95); for (let j = 0; j < 9; j++) for (let i = 0; i < w; i++) b_dot(g, x + i, y + j, pick(['#0c1c20', '#1c4c4c', '#3c9484', '#a0f0d0', '#f0fff0'], 0.1 + j / 9 * 0.7 - Math.abs(i - w / 2) / w * 0.5, x + i, y + j));
    P.rows(g, x + (w >> 1) - 5, y + 9 - thing.length, thing, { r: '#d86050', R: '#f4a080', y: '#f0d070', w: '#ffffff', a: '#dce8d8', b: '#4c7cb0', l: '#88b8e0', g: '#5cb078', k: '#3c3438', o: '#a87848' });
    P.shadow(g, x + (w >> 1) + 2, y + 23, (w >> 1) + 2, 2, 0.5, '#040c10'); rr(g, x - 1, y + 8, w + 2, 2, p[5]); for (let j = 0; j < h - 2; j++) for (let i = -1; i <= w; i++) b_dot(g, x + i, y + 10 + j, pick(p, 0.72 - j / h * 0.3 + (N((x + i) * 0.1, (y + j) * 0.9, 4) - 0.5) * 0.4, x + i, y + j)); rr(g, x - 1, y + 10, 1, h - 2, p[5]); rr(g, x + w, y + 10, 1, h - 2, p[1]); rr(g, x - 1, y + h + 7, w + 2, 1, p[0]);
    rr(g, x + (w >> 1) - 5, y + 11, 10, 6, '#e4dcb4'); for (const i of [0, 1]) b_han(g, x + (w >> 1) - 4 + i * 4, y + 12, H(x, y + i, 7), '#3c3430'); P.rows(g, x + (w >> 1) - 3, y + 18, ['.bccb..', 'b....a.', '..aa...'], { a: '#a87c38', b: '#e8c468', c: '#fff0b0' });
  };
  const B_KEPT = { shoe: ['.rr.....', 'rRyr....', 'rRRrrrr.', 'rywyRRrr', '.rrrrrr.'], braid: ['.kk.....', 'kokk.kk.', '.kokkokk', '..kkkkrr'], wheel: ['..r.b...', '.rRbl...', '..yy....', '.glRr...', '..g.r...', '..o.....'], lamp: ['..y..', '.yyy.', '.ywy.', '..o..', '.ooo.'] };
  // 竹梯子
  const b_ladder = (g, xa, ya, xb, yb, w) => { const n = Math.abs(yb - ya), p = b_six('#9c8058'); for (let i = 0; i <= n; i++) { const u = i / n, x = R0(xa + (xb - xa) * u), y = R0(ya + (yb - ya) * u); for (const d of [0, w]) { b_dot(g, x + d, y, p[5]); b_dot(g, x + d + 1, y, p[3]); b_dot(g, x + d + 2, y, p[1]); } if (i % 11 === 5) { rr(g, x + 2, y, w, 1, p[5]); rr(g, x + 2, y + 1, w, 1, p[2]); rr(g, x + 3, y + 2, w - 1, 1, p[0]); } } };
  // 漆柱子：漆掉了幾塊、露出木頭，上下包銅
  const b_pillar = (g, x, y0, y1, w, c, seed = 1) => {
    const p = b_six(c, 0.95), wd = b_six('#8c7464'); for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const u = (i + 0.5) / w, chip = N((x + i) * 0.22, y * 0.07, seed) > 0.72, t = (u < 0.34 ? 0.56 + u * 1.1 : 0.94 - (u - 0.34) * 1.24) + (N(i * 0.9, y * 0.06, seed + 1) - 0.5) * 0.3; b_dot(g, x + i, y, pick(chip ? wd : p, cl(t - (chip ? 0.1 : 0), 0, 0.99), x + i, y)); }
    for (const y of [y0 + 4, y0 + 34, y1 - 14]) for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) b_dot(g, x + i, y + j, pick(['#5c3c1c', '#98702c', '#d8a848', '#fce08c'], (i / w < 0.34 ? 0.9 : 0.94 - i / w * 0.9) - (j === 3 ? 0.3 : 0), x + i, y + j));
    P.plinth(g, x - 3, y1 + 3, w + 6, 6, '#7c8c90');
  };
  // 簷下一串一串的當票：發黃的長紙條，寫著字、蓋著印
  const b_tickets = (g, x, y, n, seed) => { for (let i = 0; i < n; i++) { const X = x + i * 7, h = 14 + R0(H(i, 1, seed) * 17), tilt = (H(i, 2, seed) - 0.5) * 0.1; rr(g, X + 3, y - 3, 1, 3, '#a89870'); for (let j = 0; j < h; j++) { const q = X + R0(j * tilt); for (let k = 0; k < 6; k++) b_dot(g, q + k, y + j, pick(['#7c8c78', '#a8b090', '#d0d0a8', '#ece8c4'], 0.9 - k * 0.09 - j / h * 0.16 - (j === 0 ? 0.3 : 0), q + k, y + j)); if (j === h - 4 || j === h - 3) rr(g, q + 2, y + j, 2, 1, '#b85048'); } for (let j = 2, m = 0; j < h - 8; j += 5, m++) b_han(g, X + R0(j * tilt) + 1, y + j, H(i * 7 + m, 5, seed), '#3c443c'); } };
  // 地上一堆一堆的銅錢、碎銀
  const b_coins = (g, x, y, n, w, seed) => { P.shadow(g, x, y + 1, w * 0.7, 2, 0.5, '#040c10'); for (let i = 0; i < n; i++) { const u = H(i, 1, seed) + H(i, 2, seed) - 1, X = x + u * w, Y = y - Math.abs(H(i, 3, seed) * (1 - Math.abs(u)) * w * 0.36), s = i % 7 === 0; P.rows(g, X, Y, s ? ['.ww.', 'wwab', '.ab.'] : H(i, 4, seed) > 0.5 ? ['.yy.', 'yooa', '.aa.'] : ['yyya', '.aa.'], { y: '#fce490', a: '#a87028', o: '#3c2c18', w: '#f0f4f0', b: '#7c9098' }); } };
  // 一張高高的木櫃檯：上緣磨得發亮，前面一片一片嵌著銅錢紋的板子
  const b_counter = (g, x0, y0, x1, y1, c) => {
    const p = b_six(c, 0.95), W = x1 - x0, n = 8, bw = W / n, br = ['#4c3018', '#8c6430', '#c89848', '#f4d484'];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = Math.floor((x - x0) / bw), u = (x - x0) - k * bw, v = y - y0; let t = 0.5 + (N((x + k * 17) * 0.2, y * 0.1, k + 2) - 0.5) * 0.4 - v / (y1 - y0) * 0.16; const ix = Math.min(u, bw - 1 - u), iy = Math.min(v - 5, y1 - y0 - 6 - v), e = Math.min(ix, iy); if (v < 3) t = 0.24; else if (e < 2) t += 0.12; else if (e < 3) t = u < bw / 2 && v < (y1 - y0) / 2 ? 0.1 : 0.84; else if (e > 5 && e < 6.2) t += 0.2; if (v > y1 - y0 - 5) t = v > y1 - y0 - 2 ? 0.06 : 0.72; b_dot(g, x, y, pick(p, cl(t, 0, 0.99), x, y)); }
    for (let k = 0; k < n; k++) { const m = R0(x0 + (k + 0.5) * bw), y = (y0 + y1) >> 1; P.rows(g, m - 4, y - 4, ['..abbb..', '.ab..bc.', 'ab.aa.cc', 'b.ab.c.c', 'b.a..c.c', 'bb.cc.cc', '.bb..cc.', '..cccc..'], { a: br[3], b: br[2], c: br[1] }); }
    for (let j = 0; j < 5; j++) for (let x = x0 - 5; x < x1 + 5; x++) b_dot(g, x, y0 - 5 + j, j === 4 ? p[0] : pick(b_six('#b08064'), (j === 0 ? 0.98 : 0.7 - j * 0.1) + (N(x * 0.13, j * 0.8, 9) - 0.5) * 0.3, x, j));
  };
  const B_SKULL = ['...wwwwww....', '..wWWwwwwwb..', '.wWWwwwwwwbb.', '.wwwwwwwwwbb.', '.wooowwooobb.', '.wooowwooobb.', '.wwowwwwobbb.', '..wwwoowwbb..', '...wwwwwbb...', '...wowowob...', '...wowowob...'];
  // 大秤：桿子會慢慢上下晃，兩頭用三條鍊子各掛一個銅盤；左邊秤的是骨頭，右邊壓的是錢
  const b_pan = (s) => b_pic('pan' + s, 47, 46, (q) => {
    const br = ['#3c2814', '#6c4a20', '#a87830', '#e0b050', '#fce08c', '#fffbe0'], m = 23;
    for (const d of [-20, -3, 20]) for (let j = 0; j < 31; j++) { const x = m + d * (j / 31); b_dot(q, x, j, j % 3 === 0 ? br[5] : j % 3 === 1 ? br[3] : br[1]); }
    rr(q, m - 2, 0, 5, 2, br[4]); rr(q, m - 2, 2, 5, 1, br[1]);
    for (let j = -3; j <= 3; j++) { const e = R0(21 * Math.sqrt(1 - j * j / 12)); rr(q, m - e, 31 + j, e * 2 + 1, 1, j < 0 ? br[1] : br[2]); }
    if (s < 0) { P.rows(q, m - 15, 24, ['ww.....ww', 'wwwwwwwwb', '.bwwwwwbb', 'wb.....wb'], { w: '#e8f0dc', b: '#98b0a4' }); P.rows(q, m - 6, 20, B_SKULL, { w: '#dce8d8', W: '#ffffff', b: '#8ca89c', o: '#12282c' }); P.rows(q, m + 7, 26, ['w....w', 'wwwwwb', 'w....b'], { w: '#dce8d8', b: '#98b0a4' }); } else for (let i = 0; i < 30; i++) { const u = H(i, 1, 9) + H(i, 2, 9) - 1, X = m + u * 17, Y = 31 - H(i, 3, 9) * (1 - Math.abs(u)) * 12; P.rows(q, X - 2, Y, i % 9 === 4 ? ['w...w', 'wwwwb', '.wab.'] : ['.yy.', 'yooa', '.aa.'], { y: '#fce490', a: '#b47c2c', o: '#4c3418', w: '#f4f8f0', b: '#8ca0a8' }); }
    for (let j = 0; j < 12; j++) { const u = j / 11, e = R0(21 * Math.sqrt(1 - Math.pow(u, 1.8))); for (let i = -e; i <= e; i++) { const t = j === 0 ? 0.98 : 0.66 - i / 21 * 0.44 - u * 0.2 + (j === 4 ? 0.16 : j === 5 ? -0.16 : 0); if (j < 2 || i * i / 441 + 0 <= 1) b_dot(q, m + i, 32 + j, pick(br, cl(t, 0, 0.99), m + i, j)); } }
    rr(q, m - 4, 43, 9, 1, br[1]); rr(q, m - 5, 44, 11, 1, br[2]);
  });
  const b_scale = (g, a) => {
    const cx = 160, cy = 44, L = 74, C = Math.cos(a), S = Math.sin(a), br = ['#5c3c18', '#a87830', '#e0b050', '#fce08c', '#fffbe0'];
    for (const s of [-1, 1]) g.drawImage(b_pan(s), R0(cx + C * L * s) - 23, R0(cy + S * L * s) + 4);
    for (let i = -L - 3; i <= L + 3; i++) { const k = Math.abs(i) / L, w = Math.max(2, R0(5 - k * 3)), X = R0(cx + C * i), Y = R0(cy + S * i - w / 2); for (let j = 0; j < w; j++) b_dot(g, X, Y + j, j === 0 ? br[3] : j === w - 1 ? br[0] : br[i % 8 === 0 ? 4 : 1 + (j < w / 2 ? 1 : 0)]); }
    for (const s of [-1, 1]) P.rows(g, R0(cx + C * (L + 2) * s) - 4, R0(cy + S * (L + 2) * s) - 5, ['..ab.....', '.abba....', 'abboba...', 'abbbbba..', '.aabbb...', '...aa....', '...ac....', '...cc....'], { a: br[3], b: br[1], o: '#2c1810', c: br[2] }, s > 0);   // 兩頭是龍首
    P.rows(g, cx - 6, cy - 11, ['.....a.......', '....aba......', '...abbba.....', '..abbbbbc....', '.abbrrrbbc...', 'abbrRRrrbbc..', 'abbrRrrrbbc..', 'abbrrrrrbbc..', '.abbrrrbbc...', '..abbbbbc....', '...accccc....'], { a: br[3], b: br[2], c: br[0], r: '#a83c40', R: '#f49080' });
  };
  FLOOR_ART.he3 = (g, R) => {
    const tl = '#8cecd0', lamps = [[110, 66, 74, 0.72, tl], [210, 66, 74, 0.72, tl], [160, 92, 60, 0.5, tl], [26, 50, 44, 0.5, tl], [26, 108, 40, 0.45, tl], [292, 50, 44, 0.5, tl], [272, 96, 44, 0.5, tl]];
    const wall = P.sheet((q) => {
      b_drawers(q, 97, 0, 224, 104, 13, 10, '#4c7078', { seed: 9, ox: 4, oy: -2, dim: 0.1 });
      b_drawers(q, 0, 0, 97, 140, 20, 15, '#6c9088', { seed: 3, ox: -4, oy: 4 }); b_drawers(q, 224, 0, 320, 140, 20, 15, '#6c9088', { seed: 5, ox: 4, oy: 4 });
    });
    P.nightfall(wall, { amb: '#4c7080', lamps, sat: 0.85 });
    for (const [x, y, k] of [[17, 34, 'shoe'], [265, 79, 'wheel'], [285, 34, 'lamp'], [17, 94, 'braid']]) { P.ditherGlow(wall, x + 9, y + 6, 20, '#8cecd0', 0.3); b_openDrawer(wall, x, y, 18, 15, '#5c8c88', B_KEPT[k]); }
    P.paste(g, wall); P.haze(g, 0, 34, '#081420', 0.72, { seed: 3, peak: 0 }); P.ditherGlow(g, 160, 70, 66, '#6cd0b8', 0.34);
    const wood = P.sheet((q) => {
      b_ladder(q, 41, 141, 58, 6, 13);
      b_pillar(q, 87, 0, 138, 11, '#8c4458', 3); b_pillar(q, 223, 0, 138, 11, '#8c4458', 6);
      const bm = b_six('#7c4858', 0.95); for (let j = 0; j < 11; j++) for (let x = 78; x < 243; x++) { const w = Math.sin(x * 0.36) * 2.4, band = Math.abs(j - 5 - w) < 1, rim = j === 0 || j === 10; b_dot(q, x, 6 + j, rim ? (j ? bm[0] : '#e0b060') : band ? pick(['#8c6030', '#c89848', '#f0cc78'], 0.7 - j * 0.03, x, j) : pick(bm, 0.5 - j * 0.03 + (N(x * 0.1, j * 0.8, 3) - 0.5) * 0.4, x, j)); }   // 橫樑刻著捲草
      for (const s of [-1, 1]) P.rows(q, s < 0 ? 98 : 209, 17, ['abbbbbbbbbbbbb', 'abccccccccccb.', 'abcddcdcdccb..', 'abcdccdccdb...', 'abccdccdb.....', 'abcdccb.......', 'abccb.........', 'abb...........'], { a: '#2c1820', b: '#e0b060', c: '#6c3c4c', d: '#a86c70' }, s > 0);
      b_tickets(q, 115, 17, 3, 3); b_tickets(q, 184, 17, 3, 8);
      // 櫃檯、鐵欄杆、中間一個小窗口；窗口上面立著撐大秤的銅柱子
      b_counter(q, 74, 105, 246, 140, '#7c5068');
      for (let x = 77; x < 244; x += 6) { if (x > 136 && x < 184) continue; rr(q, x, 83, 2, 17, '#4c6470'); rr(q, x, 83, 1, 17, '#b4d0cc'); rr(q, x - 1, 91, 4, 2, '#7c98a0'); P.rows(q, x - 1, 78, ['.a..', 'aab.', '.ab.'], { a: '#e8f4ec', b: '#5c7880' }); } for (const y of [81, 96]) { rr(q, 75, y, 171, 2, '#5c7880'); rr(q, 75, y, 171, 1, '#c0dcd4'); }
    });
    P.nightfall(wood, { amb: '#6c8490', lamps: [...lamps, [160, 122, 90, 0.5, tl]], sat: 1 }); P.paste(g, wood);
    const win = P.sheet((q) => {
      for (let y = 82; y < 100; y++) for (let x = 140; x < 181; x++) b_dot(q, x, y, pick(['#0c1c24', '#184048', '#2c7470', '#5cb8a0', '#a8ecd0'], cl(0.72 - Math.hypot((x - 160) / 26, (y - 98) / 20) * 0.7, 0, 0.99), x, y));
      P.rows(q, 146, 93, ['aaaaaaaaaa..', 'wwwwwwwwwwa.', 'bwwwwwwwwwwa', '.aaaaaaaaaaa'], { a: '#3c5c64', w: '#dcf0dc', b: '#98b8ac' }); rr(q, 149, 94, 5, 1, '#4c6468'); rr(q, 168, 88, 1, 10, '#8c7048'); rr(q, 168, 86, 1, 3, '#e8f0e0'); P.rows(q, 164, 95, ['kkkkkkk', 'kaaaaak', '.kkkkk.'], { k: '#1c3038', a: '#4c8080' });
      for (const x of [138, 181]) { rr(q, x, 80, 3, 21, '#a87838'); rr(q, x, 80, 1, 21, '#fce08c'); rr(q, x + 2, 80, 1, 21, '#5c3c18'); } for (let j = 0; j < 5; j++) rr(q, 136 + (j < 1 ? 1 : 0), 77 + j, 50 - (j < 1 ? 2 : 0), 1, ['#fff4c0', '#e8bc60', '#b88438', '#8c6028', '#4c3014'][j]);
      for (let y = 46; y < 77; y++) { const w = y < 52 ? 2 : y > 71 ? 4 + (y - 71) : (y - 52) % 9 === 0 ? 4 : 3; for (let i = -w; i <= w; i++) b_dot(q, 160 + i, y, pick(['#4c3014', '#98702c', '#d8a848', '#fce08c', '#fffbe0'], cl(0.84 - (i + w) / (w * 2 + 1) * 0.8 - ((y - 52) % 9 === 1 ? 0.24 : 0), 0, 0.99), 160 + i, y)); }
    });
    P.paste(g, win);
    // 櫃檯上擺的：算盤、帳本、印泥；右邊是當作砝碼的骨頭
    const top = P.sheet((q) => {
      P.rows(q, 84, 92, ['ffffffffffffffffffff', 'f.bab.bab.bab.bab..f', 'ffffffffffffffffffff', 'f.bab.bab.bab.bab..f', 'f.aba.aba.aba.aba..f', 'f.bab.bab.bab.bab..f', 'ffffffffffffffffffff'], { f: '#b88458', b: '#4c2c20', a: '#e0a868' });
      P.rows(q, 110, 91, ['.wwwwwwwwwww...', 'bbbbbbbbbbbbb..', '.wwwwwwwwwwwww.', 'ccccccccccccccc', '.wwwwwwwwwwwww.', 'bbbbbbbbbbbbbb.', '.wwwwwwwwwwww..', 'cccccccccccccc.'], { w: '#e8ecd0', b: '#4c6c8c', c: '#7c4c5c' });
      P.rows(q, 190, 93, ['.rrrrrr.', 'rRRRRRRr', 'wwwwwwww', 'bwwwwwwb', '.bbbbbb.'], { r: '#8c2c30', R: '#d85850', w: '#dcece8', b: '#88a4a8' });
      for (const [x, n] of [[203, 2], [214, 3], [227, 4]]) { for (let i = 0; i < n; i++) P.rows(q, x + (i & 1), 97 - i * 3, ['ww....ww', '.wwwwwwb', 'wb....wb'], { w: '#ecf4e0', b: '#a0b4a4' }); }
    });
    P.nightfall(top, { amb: '#7c9ca4', lamps: [[160, 92, 70, 0.6, tl], [110, 66, 40, 0.5, tl], [210, 66, 40, 0.5, tl]] }); P.paste(g, top);
    for (const x of [110, 210]) { for (let y = 17; y < 58; y++) b_dot(g, x + (y % 4 === 1 ? 1 : 0), y, y % 4 < 2 ? '#7c98a0' : '#2c444c'); b_lamp(g, x, 58, { c: '#a8f0d0', r: 6, h: 13, string: 2, glow: 22, k: 0.44 }); }
    Glyph201.plaque(g, 160, 13, '秤命', { gap: 3, bg: '#182c38' });
    const floor = P.sheet((q) => P.stoneFloor(q, 138, '#7c98a0', { hz: 96, rowH: 13, tileW: 34, seed: 25, tone: (x, y) => (Math.abs(x - 160) < 24 + (y - 138) * 0.5 ? 0.1 : 0) }));
    P.nightfall(floor, { amb: '#3c5864', y0: 136, lamps: [[160, 144, 110, 0.72, tl], [110, 150, 40, 0.3, tl], [210, 150, 40, 0.3, tl]] });
    P.paste(g, floor); for (const [x, w] of [[160, 92], [50, 50], [272, 50]]) P.shadow(g, x, 141, w, 3, 0.55, '#040c10');
    const step = P.sheet((q) => { for (const [x, y, w, h] of [[143, 139, 35, 6], [139, 145, 43, 6]]) P.crate(q, x, y, w, h, '#9c8474', { d: 3, seed: x }); for (const d of [0, 20]) { P.rows(q, 149 + d, 140, ['.aaaa', 'aaaaa', '.aaa.'], { a: '#6c5850' }); } });   // 墊腳的木階：櫃檯比人還高，踩得凹下去
    P.nightfall(step, { amb: '#64808c', lamps: [[160, 130, 50, 0.6, tl]] }); P.paste(g, step);
    b_money(g, [[106, 152, 5, 50, 12], [218, 150, 5, 40, 10]], 77);
    const pile = P.sheet((q) => { b_coins(q, 30, 158, 16, 13, 3); b_coins(q, 288, 158, 22, 15, 8); b_coins(q, 262, 172, 10, 9, 5); });
    P.nightfall(pile, { amb: '#7c94a0', lamps: [[160, 130, 190, 0.5, '#e8f4c8']] }); P.paste(g, pile);
    // 近處：別人當在這裡的箱子、衣服、刀，還有一個大秤砣
    const fore = P.sheet((q) => {
      P.crate(q, -8, 186, 44, 20, '#8c5c54', { d: 6, seed: 4 }); P.crate(q, -6, 162, 30, 13, '#5c7c8c', { d: 5, seed: 9 }); for (const [x, y, c] of [[0, 147, '#7c98c8'], [1, 143, '#c87c88'], [-1, 139, '#c8c0a0']]) { const p = b_six(c); for (let j = 0; j < 4; j++) for (let i = 0; i < 23; i++) b_dot(q, x + i, y - j + 1, pick(p, 0.5 + j * 0.13 + (N(i * 0.3, j, x + y) - 0.5) * 0.3 - (i > 20 ? 0.2 : 0), x + i, y + j)); rr(q, x + 1, y + 1, 21, 1, p[0]); } rr(q, 24, 150, 5, 9, '#e4dcb4'); rr(q, 25, 152, 3, 1, '#4c4440'); rr(q, 25, 155, 3, 1, '#4c4440'); rr(q, 26, 147, 1, 3, '#b85048');
      const ir = ['#0c141c', '#1c2c38', '#344854', '#54707c', '#88a8ac', '#d0e8e0']; for (let j = 0; j < 25; j++) { const e = R0(9 + 11 * Math.pow(j / 24, 0.7)); for (let i = -e; i <= e; i++) b_dot(q, 300 + i, 160 + j, pick(ir, cl(0.72 - (i + e) / (e * 2) * 0.66 + (N(i * 0.2, j * 0.2, 3) - 0.5) * 0.3 + (j < 2 ? 0.2 : 0), 0, 0.99), 300 + i, j)); } P.rows(q, 292, 146, ['.....aaaaaaa.....', '...aabbbbbbbcc...', '..abbc.....bbcc..', '.abbc.......bbcc.', '.abc.........bcc.', '.abc.........bcc.', '.abbc.......bbcc.', '..abbc.....bbcc..', '...aabbbbbbbcc...', '.....bbbbbbb.....', '.....bbbbbbb.....', '....bbbbbbbbb....', '....bbbbbbbbb....', '...bbbbbbbbbbb...'], { a: ir[5], b: ir[3], c: ir[1] });
    });
    P.nightfall(fore, { amb: '#648090', lamps: [[160, 130, 200, 0.6, tl]] }); P.paste(g, fore);
    b_front('he3', fore);
    return { L: [{ x: 110, y: 64, c: '#70c8ac', r: 17 }, { x: 210, y: 64, c: '#70c8ac', r: 17 }, { x: 160, y: 94, c: '#3c8478', r: 24 }], fx: ['wisps', 'fog'] };
  };
  live('he3', (g, t) => { b_scale(g, Math.sin(t * 0.7) * 0.08); b_flyMoney(g, t, 5, { y0: 20, y1: 150, seed: 21 }); b_over(g, 'he3'); });
  // ====================== 秋：桂月蟾宮（狐仙古林的月下狐冢） ======================
  const biteOf = (x, y, r) => (typeof G !== 'undefined' && G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses.moontoad && !(typeof Act159 !== 'undefined' && Act159.bite) ? null : [x + r * 0.84, y - r * 0.5, r * 0.52]);   // 今年的月亮缺了一角；打倒吞月金蟾以後就圓了
  const B_JADE = ['#3c5878', '#5c7f9c', '#88a8b8', '#b2ccd2', '#d8eaea', '#ffffff'], B_GOLD = ['#6c4014', '#a86c1c', '#d8982c', '#f4c444', '#fce488', '#fffad0'], B_BARK = ['#241c1e', '#40302c', '#604a3a', '#866a4e', '#b29470', '#dec69a'];
  // 離咬痕還有多遠（負的就是被咬掉的地方）：邊上一個一個的牙印
  const b_biteAt = (b, X, Y) => { const a = Math.atan2(Y - b[1], X - b[0]); return Math.hypot(X - b[0], Y - b[1]) - b[2] * (1 + 0.1 * Math.abs(Math.sin(a * 5 + 0.6)) - 0.05); };
  // 又大又近的月亮：有灰灰的月海、一圈一圈的坑；缺掉的那一口看得到牙印，還淡淡留著原本是圓的影子
  const b_moon = (g, x, y, r, bite = biteOf(x, y, r)) => {
    const pal = ['#bc9c66', '#d8ba78', '#ead492', '#f6e6ae', '#fdf5cf', '#fffdee'], CR = []; for (let i = 0; i < 15; i++) { const a = H(i, 1, 88) * TAU, d = Math.sqrt(H(i, 2, 88)) * r * 0.9; CR.push([x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.04 + H(i, 3, 88) ** 2 * 0.1)]); }
    P.ditherGlow(g, x, y, r * 2.1, '#c8c4b0', 0.24); P.ditherGlow(g, x, y, r * 1.5, '#f0e4a8', 0.36);
    paint(g, x - r - 1, y - r - 1, x + r + 2, y + r + 2, (X, Y) => {
      const dx = X - x + 0.5, dy = Y - y + 0.5, d = Math.hypot(dx, dy); if (d > r) return null; const e = bite ? b_biteAt(bite, X, Y) : 9;
      if (e < 0) return d > r - 1.2 ? ['#a8b0cc', 0.34] : ['#8c9cd0', 0.13]; if (e < 1) return '#a88458'; if (e < 2.2) return '#fffdee';
      const n = N(X * 1.9 / r + 3, Y * 1.9 / r, 8) * 0.64 + N(X * 5 / r, Y * 5 / r, 9) * 0.36; let t = 1 - Math.max(0, n - 0.4) * 1.5 - (dx + dy) / r * 0.1 - Math.pow(d / r, 5) * 0.14 + (N(X * 0.5, Y * 0.5, 4) - 0.5) * 0.1;
      for (const [cx, cy, cr] of CR) { const q = Math.hypot(X - cx, Y - cy) / cr; if (q < 1.4) { const s = ((X - cx) + (Y - cy)) / (cr * 1.5); t += q < 1 ? -0.07 + s * 0.16 : s > 0 ? -0.06 : 0.1; } }
      if (d > r - 1.3) t = dx + dy > r * 0.5 ? 0.5 : 0.99; return pick(pal, cl(t, 0, 0.99), X, Y); });
  };
  const b_moonSky = (g, R, x, y, r, o = {}) => {
    P.ditherGrad(g, 0, 140, ['#101638', '#1e2a5c', '#3a4c84', '#6c80aa', '#b4bcc8']); P.galaxy(g, o.river || [-20, 92, 250, -30], 20, 100, { seed: 6, a: 0.5, star: 0.9 }); P.stars(g, R, 46, 100, '#a8b8ec', '#ffe8b8');
    b_moon(g, x, y, r, o.bite);
  };
  // 桂花樹：(x, y) 樹腳、h 多高；樹幹有裂紋和露在外面的根，葉子一團一團，花開在向著月亮的那一面，一串一串垂下來
  const b_osm = (g, x, y, h, seed, s = 1, o = {}) => {
    const { bloom = 1, lx = 0.3 } = o, k = h / 92, leaf = ['#16302c', '#22483a', '#3a6a48', '#6a9250', '#b4bc5c'];
    for (const [a, b, c] of [[-13, 2, 0.05], [12, 3, 0.05], [-6, 4, 0.04], [7, 1, 0.045]]) P.barkLimb(g, [[x + a * 0.16 * k, y - 9 * k], [x + a * 0.5 * k, y - 2.5 * k], [x + a * k, y + b * k]], h * c, 0.8, B_BARK, seed + a);
    const T = [[0, -0.84, 0.34, 0.15], [-0.32, -0.75, 0.22, 0.12], [0.32, -0.77, 0.23, 0.12]], F = [[-0.15, -0.94, 0.2, 0.1], [0.14, -0.96, 0.19, 0.09], [-0.33, -0.65, 0.17, 0.09], [0.33, -0.65, 0.17, 0.09], [-0.15, -0.7, 0.21, 0.105], [0.16, -0.69, 0.21, 0.1], [0, -0.58, 0.17, 0.07]], M = (L) => L.map(([a, b, c, d]) => [x + a * h * s, y + b * h, c * h, d * h]);
    b_leaf(g, M(T), ['#10241f', '#183429', '#264e38', '#3a6a48', '#5c8450'], seed + 5, 1.4);
    P.barkLimb(g, [[x, y], [x + 3 * s * k, y - h * 0.24], [x - 2 * s * k, y - h * 0.5], [x + s * k, y - h * 0.8]], h * 0.085, h * 0.026, B_BARK, seed);
    for (const [a, b, c, d, e, w] of [[0.01, -0.4, 0.16, -0.56, 0.3, 0.045], [-0.01, -0.44, -0.18, -0.58, -0.32, 0.043], [0, -0.54, 0.1, -0.7, 0.16, 0.03], [0, -0.56, -0.1, -0.7, -0.18, 0.03]]) P.barkLimb(g, [[x + a * h * s, y + b * h], [x + c * h * s, y + d * h], [x + e * h * s, y + (d - 0.13) * h]], w * h, 1.2, B_BARK, seed + e * 9);
    const C = M(F); b_leaf(g, C, leaf, seed, 1.5);
    // 花：四瓣的小花一簇一簇；受光的地方亮，底下還垂著幾串
    for (let i = 0; i < h * 2.6 * bloom; i++) { const q = C[Math.floor(H(i, 4, seed) * C.length)], a = H(i, seed, 1) * TAU, r = Math.sqrt(H(i, seed, 2)) * 0.95, u = Math.cos(a) * r, v = Math.sin(a) * r, X = R0(q[0] + u * q[2]), Y = R0(q[1] + v * q[3]), t = 0.62 - v * 0.34 + u * lx * s * 0.6 + (H(i, 5, seed) - 0.5) * 0.3, c = B_GOLD[cl(Math.floor(t * 6), 1, 5)], d = B_GOLD[cl(Math.floor(t * 6) - 2, 0, 3)]; if (H(i, 6, seed) > 0.45) { b_dot(g, X, Y, c); b_dot(g, X + 1, Y, c); b_dot(g, X, Y + 1, d); b_dot(g, X + 1, Y + 1, c); } else { b_dot(g, X, Y, c); b_dot(g, X + 1, Y + 1, d); } }
    for (let i = 0; i < h * 0.13 * bloom; i++) { const q = C[2 + Math.floor(H(i, 7, seed) * 5)], u = (H(i, 8, seed) - 0.5) * 1.7, X = R0(q[0] + u * q[2]), Y = R0(q[1] + Math.sqrt(Math.max(0, 1 - u * u)) * q[3]), n = 2 + R0(H(i, 9, seed) * 3.4 * k); for (let j = 0; j < n; j++) { b_dot(g, X, Y + j, '#3a6a48'); if (j) { b_dot(g, X - 1, Y + j, B_GOLD[j % 2 ? 4 : 2]); b_dot(g, X + 1, Y + j + 1, B_GOLD[j % 2 ? 3 : 1]); } } }
  };
  // 樹底下一圈落花：中間厚、外面散，夾著幾片葉子
  const b_fallen = (g, x, y, w, h, n, seed) => { for (let i = 0; i < n; i++) { const a = H(i, 1, seed) * TAU, r = Math.pow(H(i, 2, seed), 0.72), X = R0(x + Math.cos(a) * r * w), Y = R0(y + Math.sin(a) * r * h); if (Y > 179 || Y < 0) continue; const leaf = i % 17 === 0; b_dot(g, X, Y, leaf ? '#5c8450' : B_GOLD[2 + Math.floor(H(i, 3, seed) * 4)]); b_dot(g, X + 1, Y, leaf ? '#3a6a48' : B_GOLD[1 + Math.floor(H(i, 4, seed) * 4)]); if (r < 0.5 && H(i, 5, seed) > 0.5) b_dot(g, X, Y + 1, B_GOLD[1]); } };
  // 樹腳的小木牌：上面寫著名字，大多褪色了；fresh 是新寫的那一塊
  const b_nameTag = (g, x, y, fresh) => P.rows(g, x - 4, y - 14, ['.kkkkkkk.', 'kaaaaaabk', 'kaoaooabk', 'kaaoaaabk', 'kaoooaabk', 'kaaaoaabk', 'kaooaaabk', 'kbbbbbbbk', '.kkksskk.', '...kst...', '...kst...', '...kst...', '...kst...', '....k....'], fresh ? { k: '#3c2a20', a: '#f0d8a0', b: '#c09458', o: '#3c2c28', s: '#b88c58', t: '#6c4c30' } : { k: '#34302e', a: '#a8a090', b: '#787064', o: '#8c8474', s: '#84786a', t: '#4c443c' });
  // 石階兩邊往上收的白玉欄杆：K 一根一根柱子的位置（0 在上、1 在下），柱頭是金色的花苞
  const b_stairRail = (g, s, at, K, c, seed) => {
    const p = b_six(c, 0.95), S = (k) => at(k), ht = (k) => 5 + k * 13;
    for (let i = 0; i + 1 < K.length; i++) { const [xa, ya] = S(K[i]), [xb, yb] = S(K[i + 1]), lo = Math.min(xa, xb), hi = Math.max(xa, xb); for (let x = R0(lo); x <= R0(hi); x++) { const u = (x - xa) / (xb - xa || 1), k = K[i] + (K[i + 1] - K[i]) * u, b = ya + (yb - ya) * u, h = ht(k), e = Math.min(u, 1 - u) * (hi - lo); for (let y = Math.floor(b - h); y <= b; y++) { const q = (b - y) / h; let t = q > 0.9 ? 0.96 : q > 0.78 ? 0.6 : q > 0.72 ? 0.16 : q > 0.56 ? (Math.abs(u - 0.5) < 0.12 ? 0.56 : -1) : q > 0.5 ? 0.86 : q > 0.12 ? (e < 1.5 ? 0.2 : Math.abs(Math.sin(u * 9.4 + q * 5)) < 0.3 ? 0.78 : 0.44) : 0.6; if (t < 0) continue; if (s > 0) t -= 0.14; b_dot(g, x, y, pick(p, cl(t + (N(x * 0.3, y * 0.3, seed) - 0.5) * 0.2, 0, 0.99), x, y)); } } }
    for (const k of K) { const [x, b] = S(k), h = ht(k), w = Math.max(2, R0(1.6 + k * 4)); P.post(g, x - w / 2, b - h - 2, b + 2, w, p, { seed: k * 31, flat: true }); const r = Math.max(1, R0(0.8 + k * 2.4)), Y = b - h - 3 - r; for (let j = -r - 1; j <= r; j++) { const e = j < 0 ? R0(r * (1 - Math.pow(-j / (r + 1), 1.6))) : R0(Math.sqrt(r * r - j * j)); for (let i = -e; i <= e; i++) b_dot(g, x + i, Y + j, pick(B_GOLD, cl(0.74 - i / (r + 0.5) * 0.3 - j / (r + 1) * 0.24, 0, 0.99), R0(x + i), R0(Y + j))); } }
  };
  // 竹掃帚
  const b_broom = (g, x, y, a) => { const L = 44; for (let i = 0; i < L; i++) { const X = x + Math.sin(a) * i, Y = y - Math.cos(a) * i; rr(g, X, Y, 2, 1, i % 9 === 0 ? '#6c5430' : '#b89860'); rr(g, X, Y, 1, 1, i % 9 === 0 ? '#8c7040' : '#e0c890'); } for (let k = -6; k <= 6; k++) for (let i = 0; i < 15 - Math.abs(k) * 0.4; i++) { const X = x + k * (0.2 + i * 0.07) - Math.sin(a) * i, Y = y + i * 0.9; rr(g, X, Y, 1, 1, ['#5c4426', '#8c6c3c', '#c09c5c', '#7c5c34'][(k + 12 + (i >> 3)) % 4]); } rr(g, x - 3, y + 2, 8, 1, '#a83c34'); rr(g, x - 3, y + 5, 8, 1, '#a83c34'); };
  // 從畫面上緣伸進來的桂花枝
  const b_osmBough = (g, x, s, seed) => { P.barkLimb(g, [[x, -4], [x + 22 * s, 7], [x + 46 * s, 9], [x + 66 * s, 17]], 3.6, 1, B_BARK, seed); P.barkLimb(g, [[x + 26 * s, 7], [x + 40 * s, 18], [x + 47 * s, 27]], 1.8, 0.8, B_BARK, seed + 1); const C = [[x + 8 * s, 3, 15, 8], [x + 27 * s, 2, 14, 7], [x + 48 * s, 5, 12, 6], [x + 66 * s, 16, 9, 5], [x + 46 * s, 26, 9, 5], [x + 20 * s, 12, 9, 5]]; b_leaf(g, C, ['#0e1e24', '#16303a', '#244c46', '#3c6c50', '#6c9058'], seed, 1.3); for (let i = 0; i < 110; i++) { const q = C[i % 6], a = H(i, seed, 1) * TAU, r = Math.sqrt(H(i, seed, 2)); const X = q[0] + Math.cos(a) * r * q[2], Y = q[1] + Math.sin(a) * r * q[3]; rr(g, X, Y, 2, 1, B_GOLD[2 + (i % 3)]); b_dot(g, X + 1, Y + 1, B_GOLD[1 + (i % 2)]); } };
  const B_MOONLIT = { amb: '#8494c8', lamp: '#f4e4b4' };
  // 飄在半空中的一小朵雲：幾團疊在一起，上面鼓、底下平，兩頭拖著細細的尾巴，底邊用網點淡掉；(x, y) 左下角，w 多寬、h 多高
  const B_DRIFT = ['#7c90bc', '#98aacc', '#b4c4dc', '#ced9e8', '#e8eef4', '#f8fbfd'];
  const b_drift = (g, x, y, w, h, seed) => {
    const B = []; for (let i = 0; i < 11; i++) { const u = (i * 7 % 11 + 0.5) / 11, r = (0.34 + 0.66 * Math.pow(Math.sin(u * Math.PI), 0.9)) * h * (0.6 + H(i, 1, seed) * 0.55); B.push([x + u * w, y - r * (0.35 + H(i, 2, seed) * 0.55), r * 1.25, r]); } B.sort((a, b) => a[1] - b[1]);
    paint(g, x - 20, y - h * 2, x + w + 20, y + 3, (X, Y) => {
      let v = -1; for (const [cx, cy, rx, ry] of B) { const a = (X - cx) / rx, c = (Y - cy) / ry, k = a * a + c * c; if (k < 1) v = 0.6 - c * 0.42 - a * 0.16 - Math.max(0, (Y - y + h) / h) * 0.3; }   // 前面的一團蓋住後面的，每一團自己上亮下暗
      const low = (Y - y + 3) / 5;   // 底邊越下面越稀
      if (v >= 0) return b_bay(X, Y) < low ? null : pick(B_DRIFT, cl(v, 0, 0.99), X, Y);
      const out = X < x + 4 ? x + 4 - X : X > x + w - 4 ? X - x - w + 4 : 0, k = 1 - out / 22, th = Math.abs(Y - y + 1.5 + Math.sin(X * 0.11 + seed) * 1.1); return th < 1 && b_bay(X, Y) < k ? B_DRIFT[3] : null;
    });
  };
  FLOOR_ART.hf1 = (g, R) => {
    const sky = P.sheet((q) => {
      b_moonSky(q, R, 160, 50, 40); P.cloud(q, 20, 36, 74, 9, '#7c8cb8', '#54669c', '#3c4c84'); P.cloud(q, 226, 24, 62, 8, '#6c7cac', '#4a5c94', '#36467c');
      P.range(q, 118, 26, { seed: 23, n: 7, c: '#6478a8', lit: '#90a4c8', dark: '#465a90', mist: '#a4b4d0', haze: 0.55 }); P.cloudSea(q, R, 118, 22, '#e8eef4', '#b4c4dc', '#7c90bc');
    });
    P.paste(g, sky);
    const at = (s) => (k) => [160 + s * (24 + k * 71), 62 + k * 80];
    const far = P.sheet((q) => { b_osm(q, 100, 117, 46, 11, 1, { lx: 0.9 }); b_osm(q, 222, 115, 44, 14, -1, { lx: 0.9 }); });
    P.nightfall(far, { amb: '#a4b4e0', lamps: [[160, 50, 150, 0.6, B_MOONLIT.lamp]], sat: 0.7 }); P.paste(g, far); P.haze(g, 100, 128, '#b4c4dc', 0.5, { seed: 4, thin: (x) => (Math.abs(x - 160) < 110 ? 1 : 0.5) });
    const st = P.sheet((q) => {
      const ramp = ['#4c6490', '#7088ac', '#98b0c8', '#c4d6e0', '#e8f2f6', '#ffffff'];
      for (let y = 61; y < 143; y++) { const u = (y - 62) / 80, hw = 21 + 68 * u, w = 4 + u * 7; for (const d of [-1, 1]) for (let i = -1; i < w; i++) { const X = R0(160 + d * (hw + i)); b_dot(q, X, y, pick(ramp, cl((d < 0 ? 0.84 : 0.58) - Math.abs(i / w - 0.4) * 0.3 + (N(X * 0.16, y * 0.16, 3) - 0.5) * 0.3 - (i >= w - 1 ? 0.3 : 0), 0, 0.99), X, y)); } }
      P.stairs(q, 160, 62, 142, 42, 178, ramp, { seed: 6, h0: 2.4, h1: 7, worn: 0.2 });
      for (const s of [-1, 1]) b_stairRail(q, s, at(s), [0, 0.14, 0.3, 0.5, 0.74, 1], '#c0d4da', 5 + s);
    });
    P.nightfall(st, { amb: '#a8b8dc', lamps: [[160, 40, 150, 0.6, B_MOONLIT.lamp], [160, 130, 110, 0.3, '#e0e8f4']], sat: 1 }); P.paste(g, st);
    b_drift(g, 92, 92, 42, 6, 3); b_drift(g, 196, 106, 46, 7, 8);   // 雲飄在石階中間，一邊一朵
    const ground = P.sheet((q) => { P.slabs(q, 140, '#a4bcc8', { seed: 6, hz: 96, tone: (x, y) => 0.1 - Math.abs(x - 160) / 900 }); });
    P.nightfall(ground, { amb: '#a0b0d4', y0: 138, lamps: [[160, 146, 150, 0.42, B_MOONLIT.lamp]], sat: 0.95 }); P.paste(g, ground); P.shadow(g, 160, 143, 104, 3, 0.4, '#1c2c54');
    const rail = P.sheet((q) => { P.balus(q, -6, 141, 62, 141, '#b4ccd4', { gap: 23, h: 15, w: 5, seed: 7 }); P.balus(q, 258, 141, 326, 141, '#b4ccd4', { gap: 23, h: 15, w: 5, seed: 9 }); });
    P.nightfall(rail, { amb: '#98a8d0', lamps: [[160, 120, 170, 0.4, B_MOONLIT.lamp]], sat: 0.95 }); P.paste(g, rail);
    for (const [x, y, w] of [[38, 149, 56], [284, 151, 58]]) { P.shadow(g, x, y, w * 0.72, 7, 0.42, '#14224c'); b_fallen(g, x, y + 7, w, 15, 330, x); }
    const trees = P.sheet((q) => { b_osm(q, 36, 148, 96, 3, 1, { lx: 0.8 }); b_osm(q, 286, 150, 102, 7, -1, { lx: 0.8 }); });
    P.nightfall(trees, { amb: '#8090c4', lamps: [[160, 50, 220, 0.9, B_MOONLIT.lamp]], sat: 0.9 }); P.paste(g, trees);
    const tags = P.sheet((q) => { b_nameTag(q, 58, 156); b_nameTag(q, 264, 157, 1); }); P.nightfall(tags, { amb: '#a4b0d4', lamps: [[160, 120, 150, 0.6, '#fcecc4']], sat: 0.95 }); for (const x of [58, 264]) P.shadow(g, x + 3, 157, 7, 2, 0.4, '#14224c'); P.paste(g, tags);
    b_fallen(g, 160, 158, 90, 16, 60, 9);
    const fore = P.sheet((q) => { b_osmBough(q, -6, 1, 31); b_osmBough(q, 326, -1, 37); b_broom(q, 306, 163, -0.24); });
    P.nightfall(fore, { amb: '#8090c0', lamps: [[160, 50, 190, 0.5, B_MOONLIT.lamp], [300, 168, 40, 0.5, '#f4e4b4']], sat: 0.9 }); b_fallen(fore, 286, 178, 20, 5, 150, 77); P.paste(g, fore);
    b_front('hf1', fore);
    return { L: [], fx: ['sparkles', 'fog'] };
  };
  // 桂花一朵一朵往下飄：L 是 [樹冠中間 x、y, 左右多寬, 落到多低]
  const b_petals = (g, t, n, L, seed, v = 0.07) => { for (let i = 0; i < n; i++) { const [x0, y0, w, y1] = L[i % L.length], p = (t * v * (0.8 + H(i, 3, seed) * 0.5) + H(i, 1, seed)) % 1, x = x0 + (H(i, 2, seed) - 0.5) * w * 2 + Math.sin(t * 1.1 + i * 1.7) * 6 + p * 10, y = y0 + p * (y1 - y0), f = Math.floor(t * 2.4 + i) % 3; alpha(g, Math.min(1, Math.sin(p * Math.PI) * 2.2), () => { rr(g, x, y, f ? 2 : 1, 1, i % 3 ? '#f8cc40' : '#fff4b0'); if (f !== 1) rr(g, x + (f ? 1 : 0), y + 1, 1, 1, '#d89828'); }); } };
  live('hf1', (g, t) => {
    b_petals(g, t, 30, [[38, 92, 40, 158], [284, 92, 42, 160], [100, 92, 14, 128], [222, 90, 14, 128]], 2);
    if (biteOf(160, 50, 40)) for (let i = 0; i < 9; i++) { const p = (t * 0.1 + i / 9) % 1, a = 2.2 + H(i, 1, 6) * 1.6; alpha(g, Math.sin(p * Math.PI) * 0.9, () => rr(g, 190 + Math.cos(a) * 20 + Math.sin(t + i) * 1.5 + p * 7, 31 + Math.sin(a) * 19 + p * p * 34, 1 + (i & 1), 1, i % 3 ? '#fdf5cf' : '#f0d890')); }   // 咬剩的月光一點一點往下掉
    b_over(g, 'hf1');
  });
  // 玉臼：翻出來的臼口、金箍、刻著雲紋的身子、圈足；裡面的藥是灰的。(x, y) 腳的中間，w 口多寬、h 多高
  const B_JADEPOT = ['#3c7470', '#5c9c90', '#88c4b0', '#b4e4cc', '#dcfcec', '#ffffff'], B_ASH = ['#4c5260', '#6c7280', '#8c929c', '#b0b4b8', '#d0d2d0'];
  const b_mortar = (g, x, y, w, h, o = {}) => {
    const r = w / 2, ry = Math.max(1, R0(r * 0.24)), yr = y - h + ry, { ash = 1, seed = 1 } = o, band = Math.max(1, R0(h * 0.07)), big = w > 17;
    P.shadow(g, x + r * 0.24, y, r * 0.94, Math.max(1, r * 0.16), 0.42, '#1c2c54');
    for (let Y = yr; Y < y; Y++) { const v = (Y - yr) / (y - yr), e = R0(v < 0.1 ? r : v < 0.72 ? r * (0.92 - v * 0.42) : v < 0.84 ? r * 0.56 : r * (0.6 + (v - 0.84) * 1.1)); for (let i = -e; i <= e; i++) { const u = i / (e + 0.5), gold = v > 0.3 && v <= 0.3 + band / (y - yr) + 0.02; let t = 0.78 - Math.pow(Math.abs(u + 0.34), 1.3) * 0.5 + (N((x + i) * 0.3, Y * 0.3, seed) - 0.5) * 0.24 - (v < 0.14 && v > 0.06 ? 0.3 : 0) - (v > 0.72 && v < 0.84 ? 0.2 : 0); if (big && v > 0.42 && v < 0.7) { const c = Math.sin(u * 8 + seed) * 0.05 + 0.56; if (Math.abs(v - c) < 0.035) t -= 0.24; else if (Math.abs(v - c - 0.06) < 0.03) t += 0.14; } if (u > 0.82) t += 0.1; b_dot(g, x + i, Y, gold ? pick(B_GOLD, cl(0.84 - Math.abs(u + 0.3) * 0.6, 0, 0.99), x + i, Y) : pick(B_JADEPOT, cl(t, 0, 0.99), x + i, Y)); } }
    for (let j = -ry; j <= ry; j++) { const e = R0(r * Math.sqrt(1 - j * j / (ry * ry + 0.8))), q = R0((r - Math.max(1, w * 0.07)) * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry + 0.1)))); for (let i = -e; i <= e; i++) b_dot(g, x + i, yr + j, B_JADEPOT[i < 0 ? 5 : 4]); if (Math.abs(j) < ry) for (let i = -q; i <= q; i++) b_dot(g, x + i, yr + j, j < -ry * 0.3 || !ash ? (ash ? '#2c4c54' : ['#1c3c48', '#2c5458', '#46787a'][j > 0 ? 2 : j < -ry * 0.4 ? 0 : 1]) : pick(B_ASH, cl(0.6 - i / r * 0.24 + (N((x + i) * 0.5, j, seed) - 0.5) * 0.7, 0, 0.99), x + i, yr + j)); }
  };
  // 搗藥的兔子：站在臼的左邊，兩手抱著杵；up 是杵舉多高（0～1）
  const B_HARE = { w: '#f4f6fa', b: '#b4bcd4', c: '#ffffff', p: '#f0a8b8', e: '#8c3048', q: '#f4c4cc', n: '#e08898', v: '#4c9c88', V: '#88d0b0' };
  const B_HARE_L = ['...ww..ww...', '...wp..wp...', '...wpw.wpw..', '....ww..ww..', '....wwwwww..', '...wwwwwwww.', '...wwewwweb.', '...wqwwwwqb.', '....wwwnwb..', '.....vvvvv..', '....vVVVVv..', '...wvVVVVvb.', '...wvVVVVvb.', '..wwwwwwwbb.', '..wwwwwwwwb.', '.cwwwwwwwbb.', 'ccwwwwwwbbb.', '.cwwbwwwbb..', '..wwwbwwwb..', '..bbbb.bbb..'];
  const B_HARE_S = ['..w.w...', '..w.w...', '..wpwp..', '..wwww..', '..wewe..', '..wwwwb.', '...vvv..', '..vVVv..', '..wwwwb.', '.cwwwwb.', '..wwwwb.', '..bb.bb.'];
  const b_pestle = (g, x, y, L, big) => { const c = ['#fff0c0', '#d8b070', '#8c6434']; if (big) { rr(g, x - 1, y - L, 3, L, c[1]); rr(g, x - 1, y - L, 1, L, c[0]); rr(g, x + 1, y - L, 1, L, c[2]); for (const Y of [y - L - 2, y - 6]) { rr(g, x - 2, Y, 5, 6, c[1]); rr(g, x - 2, Y, 1, 6, c[0]); rr(g, x + 2, Y, 1, 6, c[2]); } rr(g, x - 1, y, 3, 1, '#8c929c'); } else { rr(g, x, y - L, 1, L, c[1]); rr(g, x - 1, y - 3, 2, 3, c[1]); rr(g, x - 1, y - L, 2, 2, c[0]); } };
  const b_hare = (g, x, y, up, big) => {   // (x, y) 臼的中間和兔子的腳底
    if (big) { const lean = up < 0.4 ? 1 : 0, hx = x - 22 + lean, hy = y - 20 - (up > 0.7 ? 1 : 0), py = y - 12 - up * 9; b_pestle(g, x - 1, py, 25, 1); g.drawImage(b_rows('hareL', B_HARE_L, B_HARE), R0(hx), R0(hy)); const ay = R0(py - 15 + (1 - up) * 2); for (let i = 0; i < 12; i++) { const k = i / 11, X = hx + 8 + i, Y = hy + 11 + (ay - hy - 11) * k; rr(g, X, Y, 1, 2, '#f4f6fa'); rr(g, X, Y + 2, 1, 1, '#b4bcd4'); } rr(g, x - 2, ay - 1, 4, 3, '#ffffff'); rr(g, x - 2, ay + 2, 4, 1, '#b4bcd4'); } else { const hy = y - 12 - (up > 0.7 ? 1 : 0), py = y - 7 - up * 5; b_pestle(g, x, py, 12); g.drawImage(b_rows('hareS', B_HARE_S, B_HARE), x - 12, hy); rr(g, x - 6, hy + 7, 6, 1, '#f4f6fa'); rr(g, x - 1, R0(py - 7), 2, 2, '#ffffff'); }
  };
  // 花窗：磚框裡面四種花樣，窗後是夜裡的桂花園
  const b_flowerWin = (g, x, y, r, k) => {
    for (let Y = y - r - 2; Y <= y + r + 2; Y++) for (let X = x - r - 2; X <= x + r + 2; X++) {
      const u = (X - x) / r, v = (Y - y) / r, au = Math.abs(u), av = Math.abs(v), an = Math.atan2(v, u), d = k === 0 ? Math.hypot(u, v) : k === 1 ? Math.max(au, av) : k === 2 ? Math.hypot(u, v) / (0.84 + 0.16 * Math.abs(Math.cos(an * 2.5 + 0.8))) : Math.max(au, av * 1.12 + u * u * 0.22);
      if (d > 1.16) continue; if (d > 0.86) { b_dot(g, X, Y, pick(['#5c7490', '#7c98ac', '#a4bcc8', '#d0e0e4'], cl(0.62 - (u + v) * 0.34 - (d < 0.94 ? 0.34 : 0) + (N(X * 0.5, Y * 0.5, k) - 0.5) * 0.2, 0, 0.99), X, Y)); continue; }
      const bar = k === 0 ? Math.abs(Math.hypot(u, v) - 0.44) < 0.07 || (Math.hypot(u, v) > 0.44 && Math.abs(((an / TAU * 8) % 1 + 1) % 1 - 0.5) < 0.09) : k === 1 ? Math.abs(Math.abs(u) - Math.abs(v)) < 0.08 || Math.abs(au + av - 0.62) < 0.08 : k === 2 ? Math.abs(Math.hypot(u, v) - 0.3) < 0.08 || (Math.hypot(u, v) > 0.3 && Math.abs(((an / TAU * 5 + 0.13) % 1 + 1) % 1 - 0.5) < 0.07) : Math.abs(((u * 2.2 + 10) % 1) - 0.5) < 0.1 || Math.abs(((v * 2.2 + u * u * 0.4 + 10) % 1) - 0.5) < 0.1;
      const n = N(X * 0.24, Y * 0.24, k + 4); b_dot(g, X, Y, bar ? (u + v < 0 ? '#c8dce0' : '#94acbc') : n > 0.6 ? (H(X, Y, 3) > 0.84 ? '#e0a838' : H(X, Y, 4) > 0.5 ? '#3c6c5c' : '#244c50') : pick(['#1c2c60', '#2c4078', '#44588c'], 0.3 + (v + 1) * 0.3, X, Y));
    }
  };
  // 曬藥的竹匾：靠在牆邊，鋪著桂花或草藥
  const b_sieve = (g, x, y, r, c) => { const p = b_six('#b89860'); P.shadow(g, x + 2, y + r + 1, r, 2, 0.4, '#1c2c54'); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j * 1.06) / r; if (d > 1) continue; b_dot(g, x + i, y + j, d > 0.8 ? pick(p, cl(0.66 - (i + j) / r * 0.3, 0, 0.99), x + i, y + j) : d > 0.72 ? p[0] : pick(c, cl(0.56 - (i + j) / r * 0.12 + (N((x + i) * 0.6, (y + j) * 0.6, 6) - 0.5) * 0.9, 0, 0.99), x + i, y + j)); } };
  // 圍牆外面的月宮樓閣：兩層翹角的屋頂，窗子亮著
  const b_palace = (g, x, y) => {
    const body = (w, ya, yb) => { for (let Y = ya; Y < yb; Y++) for (let i = -w; i < w; i++) { const c = ((i + w) % 9) < 2; b_dot(g, x + i, Y, c ? (((i + w) % 9) ? '#8c4854' : '#c87878') : Y < ya + 3 ? '#3c4470' : ((i + w) % 9 === 5) || (Y - ya) % 4 === 3 ? '#a87c48' : pick(['#e0b058', '#f8dc90', '#fff4c8'], 0.7 - Math.abs(i) / w * 0.4, x + i, Y)); } };
    body(30, y - 18, y); P.tiles(g, x - 44, x + 44, y - 30, y - 16, '#5470a4', { inset: 14, curl: 5, seed: 4 }); body(20, y - 43, y - 30); P.tiles(g, x - 32, x + 32, y - 59, y - 41, '#5470a4', { inset: 14, curl: 5, seed: 7 });
    for (const [a, b, yy] of [[-30, 30, y - 31], [-18, 18, y - 60]]) { rr(g, x + a, yy - 1, b - a, 2, '#c89448'); rr(g, x + a, yy - 1, b - a, 1, '#f8dc90'); } for (const d of [-18, 16]) P.rows(g, x + d, y - 65, ['a..', 'ab.', 'aab', 'bab'], { a: '#f8dc90', b: '#b87c38' }, d > 0); P.rows(g, x - 2, y - 68, ['..a..', '.aab.', '.aab.', '..b..', '.aab.', 'aaabb'], { a: '#fff0b0', b: '#c89448' });
  };
  // 白玉牆：一塊一塊深淺不一，牆腳潮了；牆上有桂花樹的影子
  const b_jadeWall = (g, y0, y1, inside, shade) => {
    const p = ['#6c8ca0', '#90acb8', '#b4ccd0', '#d4e6e2', '#eef8f2', '#ffffff'];
    for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) { if (!inside(x, y)) continue; const v = (y - y0) / (y1 - y0); let t = 0.74 + (N(x * 0.04, y * 0.05, 4) - 0.5) * 0.36 + (N(x * 0.3, y * 0.3, 9) - 0.5) * 0.12 - v * 0.1; if (y < y0 + 5) t -= 0.34 * (1 - (y - y0) / 5); if (v > 0.84) t -= (v - 0.84) * 1.6 * (0.4 + N(x * 0.1, 1, 3)); const sd = shade(x, y); if (sd > 0) t -= sd * 0.34;
      b_dot(g, x, y, pick(p, cl(t, 0, 0.99), x, y)); }
  };
  const B_POUND = [[54, 139, 0.9, 0], [102, 139, 1.1, 0.4], [150, 139, 0.8, 0.7], [196, 139, 1, 0.2]];   // 牆邊那一排在搗藥的兔子：臼的位置、多快、先後
  FLOOR_ART.hf2 = (g, R) => {
    const gate = (x, y) => Math.hypot(x - 232, y - 112), ln = B_MOONLIT.lamp;
    P.paste(g, P.sheet((q) => { b_moonSky(q, R, 78, 34, 22, { river: [330, -20, 120, 110] }); P.cloud(q, 84, 46, 50, 7, '#8c9cc4', '#64749f', '#485a90'); P.range(q, 98, 22, { seed: 8, n: 7, c: '#5a74a4', lit: '#8ca8c8', dark: '#3c5080', mist: '#a8b8cc', haze: 0.5 }); }));
    const pal = P.sheet((q) => b_palace(q, 158, 92)); P.nightfall(pal, { amb: '#8c9ccc', lamps: [[158, 72, 46, 0.5, '#f8d890'], [78, 34, 130, 0.4, ln]], sat: 0.9 }); P.paste(g, pal); P.haze(g, 58, 92, '#8c9cc4', 0.5, { seed: 6, thin: (x) => Math.exp(-(((x - 158) / 70) ** 2)) });
    const over = P.sheet((q) => { b_osm(q, 290, 138, 84, 27, -1, { lx: 0.9 }); b_osm(q, 12, 130, 66, 24, 1, { lx: 0.9 }); }); P.nightfall(over, { amb: '#7484b8', lamps: [[78, 34, 230, 0.62, ln]], sat: 0.85 }); P.paste(g, over);
    // 月洞門裡面：小路、桂花樹、遠遠的雲
    const yard = P.sheet((q) => { for (let y = 84; y < 142; y++) for (let x = 204; x < 261; x++) if (gate(x, y) < 27) b_dot(q, x, y, y > 130 ? pick(['#7c98b0', '#9cb8c8', '#c0d4dc'], 0.5 + (N(x * 0.2, y * 0.6, 2) - 0.5) * 0.9, x, y) : pick(['#22346c', '#3a4f88', '#6078a8', '#9cb0cc', '#d4e0ec'], 0.16 + (y - 86) / 56 + (N(x * 0.1, y * 0.16, 5) - 0.5) * 0.34, x, y)); });
    P.paste(g, yard); const tree = P.sheet((q) => b_osm(q, 234, 138, 50, 5, 1, { lx: -0.6 })); P.nightfall(tree, { amb: '#98a8d4', lamps: [[200, 90, 60, 0.6, ln]], sat: 0.9 }); for (let y = 0; y < 180; y++) for (let x = 200; x < 264; x++) if (gate(x, y) >= 26) tree.u[y * 320 + x] = 0; P.paste(g, tree);
    const wall = P.sheet((q) => {
      b_jadeWall(q, 84, 140, (x, y) => gate(x, y) >= 25, (x, y) => { const n = N(x * 0.3 + y * 0.1, y * 0.28, 15) * 0.7 + N(x * 0.12, y * 0.12, 16) * 0.3, m = Math.exp(-(((x - 184) / 30) ** 2) - ((y - 104) / 20) ** 2) + Math.exp(-(((x - 306) / 26) ** 2) - ((y - 100) / 20) ** 2) + Math.exp(-(((x - 6) / 26) ** 2) - ((y - 104) / 20) ** 2); return m > 0.14 && n > 0.66 - m * 0.3 ? 0.9 : 0; });
      for (let y = 80; y < 142; y++) for (let x = 200; x < 266; x++) { const d = gate(x, y); if (d < 24.5 || d >= 31) continue; const a = Math.atan2(y - 112, x - 232), sg = Math.floor(a / TAU * 22 + 40), jt = Math.abs((a / TAU * 22 + 40) - sg) < 0.07, inr = d < 26.5; b_dot(q, x, y, pick(['#4c6488', '#7490a8', '#a0bac6', '#ccdee2', '#f4fbf8'], cl((inr ? (x > 232 ? 0.66 : 0.2) : 0.7 - (x - 232 + y - 112) / 120) + (H(sg, 3, 5) - 0.5) * 0.18 - (jt ? 0.34 : 0) - (d > 30 ? 0.3 : 0) + (Math.abs(d - 28.4) < 0.5 ? -0.16 : 0), 0, 0.99), x, y)); }
      for (let x = 0; x < 320; x++) for (let y = 133; y < 140; y++) if (gate(x, y) >= 25) b_dot(q, x, y, pick(['#5c7494', '#7c94ac', '#9cb4c4', '#c0d4da'], cl(0.72 - (y - 133) * 0.08 - ((x + (y > 136 ? 9 : 0)) % 18 === 0 || y === 136 ? 0.4 : 0) + (y === 133 ? 0.3 : 0) + (N(x * 0.2, y, 6) - 0.5) * 0.24, 0, 0.99), x, y));
      P.tiles(q, -6, 326, 73, 85, '#4c7090', { inset: 0, curl: 0, seed: 12 });
      [[40, 0], [100, 1], [150, 2], [292, 3]].forEach(([x, k]) => b_flowerWin(q, x, 107, 12, k));
    });
    P.nightfall(wall, { amb: '#bcc8e4', lamps: [[78, 40, 200, 0.4, ln], [232, 112, 60, 0.24, '#f8e8b8']], sat: 1 }); P.paste(g, wall);
    const floor = P.sheet((q) => P.slabs(q, 139, '#b0c8d0', { seed: 9, hz: 94, tone: (x, y) => (gate(x, 112) < 24 ? 0.14 : 0) })); P.nightfall(floor, { amb: '#b0bcdc', y0: 137, lamps: [[120, 146, 190, 0.36, ln]], sat: 1 }); P.paste(g, floor); P.shadow(g, 104, 141, 104, 3, 0.4, '#24345c'); P.shadow(g, 300, 141, 40, 3, 0.4, '#24345c');
    b_fallen(g, 232, 150, 50, 12, 260, 4);
    const thing = P.sheet((q) => {
      b_sieve(q, 275, 131, 9, ['#a86c1c', '#d8982c', '#f4c444', '#fce488']); b_sieve(q, 311, 130, 9, ['#3c6c48', '#5c8c50', '#8cb060', '#c04c48']);
      for (const x of [54, 78, 102, 126, 150, 174, 196]) b_mortar(q, x, 140, 13, 11, { seed: x });
      for (const [x, c] of [[8, '#e0b85c'], [20, '#a8dcc4'], [32, '#e0a0a8']]) P.jar(q, x, 151, 6, c, { h: 14 });
      b_mortar(q, 108, 154, 27, 24, { seed: 3, ash: 0 }); b_mortar(q, 166, 154, 27, 24, { seed: 5 }); P.basket(q, 193, 152, 9, '#c8a050', { fill: (h, a, b) => { for (let i = 0; i < 70; i++) { const t = H(i, 1, 3) * TAU, r = Math.sqrt(H(i, 2, 3)); rr(h, a + Math.cos(t) * r * 7, b - 1 + Math.sin(t) * r * 3 - (1 - r) * 3, 2, 1, B_GOLD[2 + (i % 4)]); } } });
      for (let i = 0; i < 30; i++) { const X = 92 + i, Y = 157 - R0(i * 0.1); rr(q, X, Y, 1, 3, i < 5 || i > 24 ? '#d8b070' : '#b88c50'); rr(q, X, Y, 1, 1, '#fff0c0'); }   // 沒人搗的那一個，杵丟在地上
    });
    P.nightfall(thing, { amb: '#b0bcdc', lamps: [[78, 60, 210, 0.55, ln]], sat: 1 }); P.paste(g, thing);
    const fore = P.sheet((q) => { b_mortar(q, 12, 208, 50, 46, { seed: 9 }); for (let i = 0; i < 46; i++) { const X = 14 - i * 0.3, Y = 168 - i * 0.95; rr(q, X - 2, Y, i < 8 || i > 36 ? 7 : 5, 1, '#b88c50'); rr(q, X - 2, Y, 1, 1, '#fff0c0'); rr(q, X + 2, Y, 1, 1, '#8c6434'); } b_mortar(q, 306, 208, 50, 46, { seed: 14, ash: 0 }); b_osmBough(q, 328, -1, 41); });
    P.nightfall(fore, { amb: '#8c9ccc', lamps: [[78, 60, 260, 0.44, ln]], sat: 0.95 }); P.paste(g, fore);
    b_front('hf2', fore);
    return { L: [], fx: ['sparkles', 'fog'] };
  };
  live('hf2', (g, t) => {
    const up = (p) => { p = ((p % 1) + 1) % 1; return p < 0.62 ? Math.sin(p / 0.62 * Math.PI / 2) : p < 0.78 ? 1 - ((p - 0.62) / 0.16) ** 2 : 0; };   // 慢慢舉起來，一下子搗下去，停一下
    for (const [x, y, v, k] of B_POUND) { const u = up(t * v * 0.7 + k); b_hare(g, x, y, u); if (u < 0.05) for (const d of [-3, 3]) rr(g, x + d, y - 12, 1, 1, '#d0d2d0'); }
    const u = up(t * 0.62); b_hare(g, 166, 153, u, 1); const q = ((t * 0.62) % 1 + 1) % 1; if (q > 0.78) for (let i = 0; i < 7; i++) { const k = (q - 0.78) / 0.22; alpha(g, (1 - k) * 0.8, () => rr(g, 166 + (i - 3) * (1 + k * 3.4), 131 - Math.sin(k * 2.4) * (5 + (i % 3) * 3), 2, 1, i % 2 ? '#d0d2d0' : '#8c929c')); }   // 濺起來的藥灰
    for (const [x, y, s] of [[166, 130, 3], [108, 131, 6], [78, 129, 9], [126, 129, 12]]) b_smoke(g, x, y, t, { h: 30, a: 0.4, w: 1, grow: 3, sway: 5, v: 7, seed: s, c: '#c4c0d8' });
    b_petals(g, t, 16, [[236, 92, 20, 150], [286, 76, 26, 156], [18, 74, 20, 150]], 9);
    b_over(g, 'hf2');
  });
  // 荷葉：缺一個口，一條一條葉脈從中間散出去，邊上捲起來；上面停著水珠
  const b_pad = (g, x, y, r, rot, seed) => { const p = ['#143c40', '#1e5a4c', '#2f8058', '#58a868', '#9cd084'], sq = 0.4; for (let j = -Math.ceil(r * sq) - 1; j <= r * sq + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const d = Math.hypot(i / r, j / (r * sq)); if (d > 1) continue; const a = Math.atan2(j / sq, i), q = Math.abs(((a - rot + Math.PI * 3) % TAU) - Math.PI); if (q < 0.26 && d > 0.16) continue; const vein = Math.abs(((a * 11 / TAU + 20) % 1) - 0.5) < 0.1 && d > 0.15; b_dot(g, x + i, y + j, pick(p, cl(d > 0.88 ? (j < 0 ? 0.5 : 0.95) : 0.56 - i / r * 0.16 + (vein ? 0.24 : 0) + (N((x + i) * 0.3, (y + j) * 0.5, seed) - 0.5) * 0.3, 0, 0.99), x + i, y + j)); } for (let i = -r + 1; i < r; i++) { const Y = y + Math.ceil(Math.sqrt(Math.max(0, 1 - (i / r) ** 2)) * r * sq); alpha(g, 0.5, () => rr(g, x + i, Y + 1, 1, 1, '#060c28')); } b_dot(g, x - (r >> 2), y - 1, '#ffffff'); b_dot(g, x - (r >> 2) + 1, y, '#b8e8d8'); };
  const b_lotus = (g, x, y, open) => P.rows(g, x - 6, y - (open ? 9 : 10), open ? ['......w......', '.....wpw.....', '..w..wpw..w..', '..pw.wpw.wp..', '.wppwwpwwppw.', 'wwppwpppwppww', '.pwpppyppppp.', '..ppppyyppp..', '...pppppp....'] : ['......w......', '.....wp......', '.....wpp.....', '....wwpp.....', '....wppp.....', '....wpppq....', '.....ppq.....', '......s......', '......s......', '......s......'], { w: '#fff4f8', p: '#f0b4cc', q: '#c87ca0', y: '#f8d868', s: '#2f8058' });
  // 池邊的石蟾蜍：蹲著，兩顆眼睛鑲金
  const B_TOAD = ['....kkk......kkk....', '...kwyyk....kyyak...', '...kyoyakkkkayoybk..', '...kayyaaaaaaayybk..', '..kwaaaaaaaaaaaabbk.', '.kwaaaaaaaaaaaaaabbk', '.kaaaaaaaaaaaaaaabbk', '.kkkaaaaaaaaaaakkbbk', '.kwakkkkkkkkkkkabbbk', '..kwaaaaaaaaaabbabbk', '.kwakaaaaaaaabkaaabk', 'kwaakwaaaaaabbkaabbk', 'kaabkwaaaaabbbkabbbk', 'kwabkkaaaabbbkkwabbk', '.kkkk.kkkkkkk..kkkk.'];
  const b_stoneToad = (g, x, y, f) => { P.shadow(g, x, y, 10, 2, 0.45, '#101c48'); P.rows(g, x - 10, y - 15, B_TOAD, { a: '#a8bccc', b: '#7088a8', w: '#e8f4f8', o: '#1c2c54', k: '#2c406c', y: '#f4c444' }, f); };
  // 涼亭的一角：翹起來的簷、椽子頭、刻花的玉樑，簷角掛一個風鈴。s 是 1 從左邊伸進來、-1 從右邊
  const b_eaveCorner = (g, s) => {
    const X = (x) => (s > 0 ? x : 319 - x), px = (x, y, c) => b_dot(g, X(x), y, c), tl = b_six('#5078a0', 0.95), jd = B_JADE;
    for (let x = 0; x < 72; x++) { const lift = Math.pow(Math.max(0, x - 34) / 38, 2.2) * 12, ye = R0(33 - lift), yt = R0(6 - x * 0.02 + Math.max(0, x - 46) * 0.42 - lift * 0.3); for (let y = Math.max(0, yt); y < ye; y++) { const u = x - (y - yt) * 0.24 * (x / 60), q = ((u % 5) + 5) % 5, v = (y - yt) / (ye - yt + 0.01); px(x, y, pick(tl, cl((q < 1 ? 0.16 : q < 2.2 ? 0.9 : q < 3.6 ? 0.62 : 0.36) - v * 0.16 + ((y - yt) % 5 === 4 ? -0.16 : 0) + (N(x * 0.3, y * 0.3, 3) - 0.5) * 0.14, 0, 0.99), x, y)); } if (yt > 0) { px(x, yt - 1, '#f8dc90'); px(x, yt, '#c89448'); } for (let k = 0; k < 3; k++) px(x, ye + k, x % 5 < 3 ? ['#dceaf0', '#8cacc0', '#4c6c94'][k] : ['#6c8cac', '#3c5884', '#24385c'][k]); for (let k = 3; k < 6; k++) px(x, ye + k, x % 6 < 3 ? ['#f0d488', '#b8843c', '#7c5424'][k - 3] : '#1c2c54'); }
    P.rows(g, s > 0 ? 69 : 319 - 76, 10, ['.....a..', '...aab..', '..ab....', '.ab.....', 'ab......'], { a: '#fce488', b: '#b87c38' }, s < 0);
    const bx = 70; for (let y = 24; y < 31; y++) px(bx, y, y % 2 ? '#c8a858' : '#7c5c30'); P.rows(g, s > 0 ? bx - 4 : 319 - bx - 4, 31, ['...aaa...', '..aabbb..', '..aabbb..', '.aaabbbb.', 'aaabbbbbb', 'ccccccccc', '....k....', '...rrr...', '...rrr...', '....r....'], { a: '#fce488', b: '#c89448', c: '#7c5424', k: '#5c4020', r: '#c85060' }, s < 0);
    for (let y = 40; y < 50; y++) for (let x = 0; x < 52; x++) { const c = Math.sin(x * 0.44) * 2.2 + 45, ed = y === 40 || y === 49; px(x, y, pick(jd, cl(ed ? (y === 40 ? 0.96 : 0.1) : Math.abs(y - c) < 1 ? 0.3 : Math.abs(y - c - 1.4) < 0.8 ? 0.92 : 0.66 - (y - 40) * 0.02 + (N(x * 0.2, y * 0.4, 8) - 0.5) * 0.2, 0, 0.99), x, y)); }
  };
  const B_POOL = [160, 142, 116, 22];
  // 池子中間鼓起來的一大塊水：底下有東西在呼吸。左上角映著月光，右邊是暗的，水紋順著弧面彎過去；h 鼓多高
  const b_hump = (h) => b_pic('hump' + h, 84, 26, (q) => {
    const pal = ['#0a1238', '#11205a', '#1c3676', '#2e5896', '#5c8cbc', '#c4a468', '#f4dc98', '#fffdee'], w = 32 + h * 0.5;
    for (let x = 0; x < 84; x++) { const u = (x - 42) / w; if (Math.abs(u) >= 1) continue; const c = Math.sqrt(1 - u * u), top = R0(17 - h * Math.pow(c, 1.15)), bot = R0(17 + c * 5); for (let y = top; y <= bot; y++) { const k = (y - top) / (h + 5), wave = Math.sin((y - top) * 1.5 - u * u * 5 + 0.6) * 0.07; let t = 0.95 - Math.pow(Math.abs(u + 0.34), 1.3) * 0.78 - k * 0.6 + (u > 0.62 ? (u - 0.62) * 0.8 : 0) + wave + (N(x * 0.1, y * 0.7, 4) - 0.5) * 0.16; if (y === top) t = u < 0.24 ? 0.99 : 0.58; if (y === bot) t = 0.03; b_dot(q, x, y, pick(pal, cl(t, 0, 0.99), x, y)); } }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI, X = 42 + Math.cos(a) * (w + 3), Y = 18 + Math.sin(a) * 6.4; if (H(i, 2, 6) > 0.34) rr(q, X, Y, 2, 1, Math.cos(a) < 0.1 ? '#fffdee' : '#8cb4dc'); }   // 水推開的一圈白邊
  });
  FLOOR_ART.hf3 = (g, R) => {
    const bit = biteOf(160, 54, 48), ln = B_MOONLIT.lamp, [cx, cy, rx, ry] = B_POOL, D = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry);
    P.paste(g, P.sheet((q) => { b_moonSky(q, R, 160, 54, 48, { bite: bit, river: [-30, 70, 330, -10] }); P.cloud(q, 64, 70, 78, 8, '#a8b4d4', '#7484b0', '#54669c'); P.cloud(q, 190, 88, 70, 7, '#b0bcd8', '#7c8cb8', '#5c6ca0'); P.range(q, 116, 22, { seed: 31, n: 8, c: '#6c80ac', lit: '#98acd0', dark: '#4c6094', mist: '#a8b8d4', haze: 0.5 }); P.cloudSea(q, R, 110, 20, '#dce4f0', '#a0b0d0', '#6878a8'); }));
    const floor = P.sheet((q) => P.slabs(q, 122, '#9cb4c8', { seed: 12, hz: 84, tone: (x, y) => 0.06 - Math.abs(x - 160) / 1000 })); P.nightfall(floor, { amb: '#a0b0d8', y0: 120, lamps: [[160, 126, 170, 0.44, ln]], sat: 1 }); P.paste(g, floor);
    b_fallen(g, 26, 160, 44, 10, 190, 8); b_fallen(g, 298, 162, 42, 10, 190, 12);
    // 池子：刻著蓮瓣的玉邊、深深的水，倒影也缺了一角
    const water = ['#0a1238', '#11205a', '#1c3676', '#2e5896', '#5c8cbc', '#a4c8e0'], gold = ['#8c7c6c', '#c4a468', '#e8cc88', '#f8eab4', '#fffbe0'];
    P.shadow(g, cx + 2, cy + 8, rx + 8, ry + 2, 0.4, '#14224c');
    paint(g, cx - rx - 2, cy - ry - 2, cx + rx + 3, cy + ry + 8, (x, y) => {
      const d = D(x, y); if (d > 1) { let k = 0; for (k = 1; k < 7; k++) if (D(x, y - k) <= 1) break; if (k > 6) return null; const a = Math.atan2((y - k - cy) / ry, (x - cx) / rx), u = ((a / TAU * 44) % 1 + 1) % 1; return pick(B_JADE, cl(k === 1 ? 0.2 : k === 6 ? 0.08 : 0.62 - Math.abs(u - 0.5) * 0.9 + (k < 4 ? 0.14 : -0.06) - (x - cx) / 900, 0, 0.99), x, y); }
      if (d > 0.9) { const a = Math.atan2((y - cy) / ry, (x - cx) / rx), jt = Math.abs(((a / TAU * 26) % 1 + 1) % 1 - 0.5) > 0.47; return pick(B_JADE, cl((d > 0.985 ? 0.98 : d < 0.915 ? 0.3 : 0.8 - (x - cx) / 700) - (jt ? 0.34 : 0) + (N(x * 0.24, y * 0.6, 5) - 0.5) * 0.24, 0, 0.99), x, y); }
      const top = d > 0.82 && y < cy; if (top) return pick(['#1c2c5c', '#3c5484', '#6484a8'], 0.2 + (0.9 - d) * 6, x, y);   // 池壁
      const wob = Math.sin(y * 1.25) * 1.8 + (N(y * 0.8, 3, 6) - 0.5) * 5, mx = (x - cx + wob) / 50, my = (y - cy) / 14.5, m = Math.hypot(mx, my), ok = !bit || Math.hypot(mx - 0.84, my - 0.5) > 0.55;
      if (m < 1 && ok) { const n = N(mx * 2.2 + 3, my * 2 + 1, 8); return pick(gold, cl(0.98 - Math.max(0, n - 0.42) * 1.5 - (m > 0.9 ? 0.3 : 0) - (Math.sin(y * 2.4 + x * 0.05) > 0.5 ? 0.16 : 0), 0, 0.99), x, y); }
      if (m < 1.24 && N(x * 0.16, y * 1.6, 11) > 0.6 + (m - 1)) return pick(gold, 0.3, x, y);
      const pier = Math.exp(-(((Math.abs(x - cx) - 96) / 8) ** 2)) * 0.16; return pick(water, cl(0.24 + (N(x * 0.035, y * 0.5, 3) - 0.5) * 0.5 + (N(x * 0.14, y * 1.1, 4) - 0.5) * 0.3 + pier + (cy - y) / ry * 0.1, 0, 0.99), x, y); });
    for (let i = 0; i < 26; i++) { const a = H(i, 1, 4) * TAU, r = Math.sqrt(H(i, 2, 4)) * 0.84, x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry; if (Math.hypot((x - cx) / 54, (y - cy) / 16) > 1) rr(g, x, y, 1 + (i % 3), 1, i % 4 ? '#7ca4cc' : '#fff4d0'); }   // 水裡的星星
    const pads = P.sheet((q) => { for (const [x, y, r, a, k] of [[74, 140, 9, 0.6, 1], [72, 149, 12, 2.4, 2], [95, 155, 10, 5, 3], [242, 135, 8, 3, 4], [248, 146, 13, 1.2, 5], [226, 155, 9, 4, 6], [113, 159, 6, 1, 7]]) b_pad(q, x, y, r, a, k); b_lotus(q, 84, 146, 1); b_lotus(q, 60, 145); b_lotus(q, 236, 142, 1); b_lotus(q, 260, 141); }); P.nightfall(pads, { amb: '#a0b0d8', lamps: [[160, 120, 130, 0.6, ln]], sat: 0.95 }); P.paste(g, pads); b_fallen(g, 118, 150, 24, 7, 26, 15); b_fallen(g, 206, 148, 20, 7, 22, 16);
    // 兩邊的涼亭、柱子、石蟾蜍、桂花樹
    const pav = P.sheet((q) => { for (const s of [-1, 1]) { for (const [d, y0, w, c] of [[150, 50, 9, '#a8bccc'], [122, 50, 12, '#c4d4de']]) P.column(q, 160 + s * d - (w >> 1), y0, 139 + (d < 130 ? 4 : 0), w, c, { stone: '#b0c4d0', gold: '#d8a848', dragon: d < 130 ? '#d8b868' : null }); b_eaveCorner(q, -s); } });
    P.nightfall(pav, { amb: '#8c9ccc', lamps: [[160, 54, 170, 0.72, ln]], sat: 0.95 }); P.haze(g, 104, 126, '#b8c4dc', 0.4, { seed: 8 }); for (const s of [-1, 1]) P.shadow(g, 160 + s * 124, 143, 13, 3, 0.4, '#14224c'); P.paste(g, pav);
    const near = P.sheet((q) => { b_osm(q, 14, 160, 66, 21, 1, { lx: 0.9 }); b_osm(q, 306, 162, 68, 23, -1, { lx: 0.9 }); });
    P.nightfall(near, { amb: '#8494c8', lamps: [[160, 60, 200, 0.84, ln]], sat: 0.92 }); P.paste(g, near);
    const toads = P.sheet((q) => { b_stoneToad(q, 50, 168, 1); b_stoneToad(q, 271, 168); }); P.nightfall(toads, { amb: '#b4c0e0', lamps: [[160, 90, 180, 0.7, ln]], sat: 1 }); P.paste(g, toads);
    const q2 = P.sheet((q) => { b_osm(q, 14, 160, 66, 21, 1); b_osm(q, 306, 162, 68, 23, -1); }); b_front('hf3', pav, q2, pads);
    return { L: [], fx: ['sparkles', 'fog'] };
  };
  live('hf3', (g, t) => {
    const [cx, cy, rx, ry] = B_POOL, bite = biteOf(160, 54, 48), alone = bite && !b_shown('moontoad');
    for (let i = 0; i < 18; i++) { const a = H(i, 1, 3) * TAU, r = Math.sqrt(H(i, 2, 3)) * 0.8, k = Math.sin(t * 1.6 + i * 1.3); if (k > 0.2) alpha(g, k, () => rr(g, cx + Math.cos(a) * r * rx + Math.sin(t + i) * 1.4, cy + Math.sin(a) * r * ry, 2 + R0(k * 4), 1, Math.hypot(Math.cos(a) * r * rx / 54, Math.sin(a) * r * ry / 16) < 1 ? '#fffbe0' : '#9cc8f0')); }
    // 池子中間鼓起來一塊，一上一下地呼吸；水波一圈一圈推出去
    if (alone) { const h = R0(5 + (Math.sin(t * 1.1) + 1) * 4); g.drawImage(b_hump(h), cx - 42, cy - 16); }
    for (const k of [0, 0.5]) { const p = (t * 0.17 + k) % 1; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, r = 0.28 + p * 0.56; if (H(i, 5, 2) > 0.26) alpha(g, (1 - p) * 0.55, () => rr(g, cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, 3, 1, Math.sin(a) < 0 ? '#e0f0ff' : '#7cb0dc')); } }
    if (bite) for (let i = 0; i < 10; i++) { const p = (t * 0.09 + i / 10) % 1, a = 2.2 + H(i, 1, 6) * 1.6; alpha(g, Math.sin(p * Math.PI), () => rr(g, 198 + Math.cos(a) * 24 + Math.sin(t + i) * 2 + p * 6, 31 + Math.sin(a) * 23 + p * p * 92, 1 + (i & 1), 1, i % 3 ? '#fdf5cf' : '#f0d890')); }
    b_over(g, 'hf3'); b_petals(g, t, 14, [[20, 118, 26, 164], [300, 120, 26, 166]], 5);
  });
  // ====================== 冬：冬眠谷（後山礦坑的地底暗河） ======================
  // ---------- 睡著的靈獸 ----------
  // 毛茸茸的動物：一塊一塊圓的疊起來（先寫的在後面），每一塊自己一組六色；左上受光、右下壓暗一圈分得出前後，毛一撮一撮順著長，最外面描一圈深的
  //   一塊 [顏色, 中心 x, 中心 y, 橫半徑, 直半徑, 斜多少, 加亮多少]；(ox, oy) 是畫布上的腳底
  const b_fur = (q, ox, oy, parts, o = {}) => {
    const { seed = 1, line = '#2c1a14' } = o, w = q.width, h = q.height, on = new Uint8Array(w * h);
    parts.forEach(([pal, cx, cy, rx, ry, rot = 0, add = 0], k) => {
      const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 2, m = Math.min(rx, ry);
      for (let y = Math.max(0, Math.floor(oy + cy - R)); y < Math.min(h, oy + cy + R); y++) for (let x = Math.max(0, Math.floor(ox + cx - R)); x < Math.min(w, ox + cx + R); x++) {
        const dx = x + 0.5 - ox - cx, dy = y + 0.5 - oy - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = Math.hypot(u, v); if (d > 1 + (N(x * 0.8, y * 0.8, seed + k) - 0.5) * 1.5 / m) continue;
        let nx = u * c / rx - v * s / ry, ny = u * s / rx + v * c / ry; const L = Math.hypot(nx, ny) || 1; nx *= d / L; ny *= d / L; const e = (1 - d) * m, z = Math.sqrt(Math.max(0, 1 - d * d));
        let t = 0.3 + 0.52 * (-nx * 0.5 - ny * 0.72 + z * 0.42) + (N((dx * c + dy * s) * 0.34 + k * 7, (dy * c - dx * s) * 0.95, seed + 3) - 0.5) * 0.36; if (e < 1.2) t += nx * 0.5 + ny * 0.8 > 0.1 ? -0.22 : 0.1;
        b_dot(q, x, y, pick(pal, cl(t + add, 0, 0.99), x, y)); on[y * w + x] = 1;
      }
    });
    if (line) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on[y * w + x] && ((x && on[y * w + x - 1]) || (x < w - 1 && on[y * w + x + 1]) || (y && on[y * w + x - w]) || (y < h - 1 && on[y * w + x + w]))) b_dot(q, x, y, line);
  };
  const B_FOXC = ['#54200f', '#8c3c1c', '#c0602a', '#e08840', '#f4b470', '#fce0ac'], B_CREAM = ['#6c5650', '#a08c80', '#cebcaa', '#ece0cc', '#fcf6e6', '#ffffff'], B_DEER = ['#3c2014', '#6c3e22', '#986234', '#bc8a4c', '#dcb27c', '#f4d8a8'], B_BEAR = ['#1e1410', '#3a271c', '#5a3e2a', '#7c5a3c', '#a07c54', '#c8a478'], B_TAN = ['#4c3426', '#7c5a40', '#a8845c', '#ccac7c', '#e8d0a0', '#fcecc8'], B_BADG = ['#1c1c20', '#343438', '#54545a', '#7c7c80', '#a8a8a8', '#d4d0c8'], B_SNAKE = ['#14281e', '#244630', '#3e6c44', '#68985a', '#9cc078', '#d4e4a4'];
  // 香菇：圓圓的傘、白點、底下的菌褶、一圈菌環，旁邊擠著小的；c 傘的顏色
  const b_shroom = (q, x, y, r, c, seed = 1, lean = 0) => {
    const C = b_six(c, 1.1), S = ['#6c5844', '#a89074', '#d4c0a0', '#f0e4c8', '#fffaec'], h = R0(r * 1.25), cy = y - h;
    alpha(q, 0.4, () => rr(q, x - r * 0.5, y, r * 1.3, 1, '#0c1810'));
    for (let j = 0; j <= h; j++) { const v = j / h, w = r * (0.24 + v * v * 0.12), X = x + lean * (1 - v) * r * 0.4; for (let i = -Math.ceil(w); i <= w; i++) b_dot(q, X + i, y - h + j, pick(S, cl(0.72 - i / w * 0.3 - (v < 0.2 ? 0.34 : 0) + (N(i * 0.9, j * 0.3, seed) - 0.5) * 0.2, 0, 0.99), x + i, j)); if (Math.abs(v - 0.42) < 0.5 / h + 0.02) rr(q, X - w - 1, y - h + j, w * 2 + 2, 1, '#fffaec'); }
    const X0 = x + lean * r * 0.4; for (let j = -Math.ceil(r * 0.86); j <= r * 0.24; j++) for (let i = -Math.ceil(r); i <= r; i++) { const u = i / r, v = j < 0 ? j / (r * 0.86) : j / (r * 0.24), d = u * u + v * v; if (d > 1) continue; if (j > r * 0.06) { b_dot(q, X0 + i, cy + j, i % 2 ? '#8c6c50' : pick(S, 0.5 - u * 0.2, x + i, j)); continue; } const sp = N((u + 2) * 3.1, (v + 2) * 3.1, seed + 3) > 0.7 && d < 0.84; b_dot(q, X0 + i, cy + j, sp ? (v + u < -0.3 ? '#fffdf0' : '#f0dcc0') : pick(C, cl(0.6 - u * 0.3 - v * 0.36 - (d > 0.84 && v > -0.3 ? 0.2 : 0) - (v > -0.14 ? 0.14 : 0), 0, 0.99), x + i, cy + j)); }
  };
  const B_OLDB = ['#2c1a16', '#4a3028', '#6a4a3c', '#866450', '#a58268', '#c8a688'];
  // 披在背上的青苔：一墊一墊沿著背脊鋪，底下垂著長短不一的鬚；top(x) 是背脊、d 多厚
  const b_mossCoat = (q, x0, x1, top, d, seed, dep) => { const pal = ['#16301c', '#244c26', '#3c702e', '#609c3c', '#94c450', '#d0e880']; for (let x = R0(x0); x < x1; x++) { const e = Math.min(1, (x - x0) / 6, (x1 - x) / 6), D = (dep ? dep(x) : d), n = R0((D * 0.5 + N(x * 0.22, 1, seed) * D + (H(x, 2, seed) > 0.8 ? 4 : 0)) * e), y0 = R0(top(x) - N(x * 0.3, 7, seed) * 3); for (let k = 0; k < n; k++) b_dot(q, x, y0 + k, pick(pal, cl(0.92 - k / n * 0.72 + (N(x * 0.4, k * 0.5, seed + 1) - 0.5) * 0.5, 0, 0.99), x, y0 + k)); } };
  // 閉著的眼睛：往下彎的一道，睫毛一格
  const b_shut = (q, x, y, c = '#24140e', f = 1) => { rr(q, x, y, 1, 1, c); rr(q, x + 1, y + 1, 2, 1, c); rr(q, x + 3, y, 1, 1, c); };
  // 被子：樟樹葉、枯葉和羽毛一片壓一片，蓋在背上；inside(x, y) 蓋到哪裡，lit(x, y) 這一帶亮不亮（-1～1）
  const B_LEAFC = [['#3c2012', '#5c3419', '#8a5426', '#b47a38', '#dca85c'], ['#3c1c14', '#6a3020', '#98492a', '#c06c3c', '#e09c64'], ['#2a2c18', '#444a22', '#66702e', '#8c9444', '#b8bc70'], ['#402e12', '#6a4c1c', '#98742c', '#c49c44', '#e8cc7c'], ['#34241a', '#543a28', '#7a583c', '#a07c54', '#c8a87c'], ['#6c645c', '#98908a', '#c8c0b4', '#ece6d8', '#ffffff']];
  const b_quilt = (q, x0, y0, x1, y1, inside, n, seed, lit) => {
    const L = []; for (let i = 0, k = 0; i < n * 8 && k < n; i++) { const x = x0 + H(i, 1, seed) * (x1 - x0), y = y0 + H(i, 2, seed) * (y1 - y0); if (inside(x, y)) { L.push([x, y, i]); k++; } } L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of L) {
      const r = H(i, 3, seed), kind = r > 0.92 ? 5 : Math.floor(H(i, 4, seed) * 5), p = B_LEAFC[kind], a = 0.5 + (H(i, 5, seed) - 0.5) * 1.9 + (H(i, 6, seed) > 0.5 ? 0 : 1.9), c = Math.cos(a), s = Math.sin(a), l = kind === 5 ? 5 : 3.6 + H(i, 7, seed) * 1.5, w = kind === 5 ? 1.2 : 2.2, d = lit ? lit(x, y) : 0;
      for (let j = -6; j <= 6; j++) for (let k = -6; k <= 6; k++) { const u = (k * c + j * s) / l, v = (j * c - k * s) / (w * (1 - u * u * 0.55)); if (Math.abs(u) > 1 || Math.abs(v) > 1) continue; const X = R0(x + k), Y = R0(y + j), e = v * c + u * s * 0.5; b_dot(q, X, Y, pick(p, cl(0.5 - e * 0.3 + d * 0.3 + (Math.abs(v) < 0.24 ? 0.2 : 0) + (Math.abs(v) > 0.72 && e > 0 ? -0.3 : 0), 0, 0.99), X, Y)); }
    }
  };
  // 每一種 b 都是吸氣吸到哪裡（0、1、2），臉朝左；回傳畫布寬、高、腳底的位置
  const B_BEAST = {
    // 鹿：腳收在底下，頭放在前面，角往後長
    deer: [72, 46, 36, 44, (q, x, y, b) => {
      const A = (P0, C) => { for (const [x0, y0, x1, y1] of P0) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const X = x + x0 + (x1 - x0) * i / n, Y = y + y0 + (y1 - y0) * i / n; rr(q, X - 1, Y, 1, 1, C[1]); rr(q, X, Y, 1, 1, C[2]); rr(q, X + 1, Y, 1, 1, C[0]); } } };
      A([[-12, -14, -8, -23], [-8, -23, -2, -28], [-8, -23, -9, -31]], ['#3a2618', '#7c5c3c', '#5c4029']); const B0 = ['#4c3420', '#f4dcac', '#a8845a']; A([[-17, -12, -16, -21], [-16, -21, -20, -28], [-16, -21, -12, -29], [-12, -29, -14, -37], [-13, -27, -7, -34]], B0);
      b_fur(q, x, y, [[B_DEER, 6, -11 - b * 0.5, 21, 10.5 + b * 0.5], [B_DEER, 17, -9 - b * 0.3, 11, 9], [B_CREAM, 26, -7, 3.5, 4.5, 0.2, -0.1], [B_DEER, -7, -13 - b * 0.3, 11, 6.5, 0.7, 0.05], [B_TAN, 6, -2.4, 12, 2.6, 0, -0.16], [B_DEER, -6, -2.4, 9, 2.6, 0, -0.04], [B_DEER, -12, -14, 5.4, 2.4, -0.7, -0.05], [B_DEER, -18, -8.5, 7.6, 5.4, 0.35, 0.04], [B_TAN, -24.5, -5, 4.6, 3, 0.3, 0.02]], { seed: 4 });
      for (let i = 0; i < 24; i++) { const u = H(i, 1, 9) * 34 - 9, v = -19 + H(i, 2, 9) * 10 - b * 0.4, d = Math.hypot((u - 7) / 19, (v + 11) / 8.6); if (d < 1) { rr(q, x + u, y + v, 2, 1, '#fff0d4'); rr(q, x + u, y + v + 1, 1, 1, '#ecd0a4'); } }
      b_shut(q, x - 20, y - 9); rr(q, x - 29, y - 6, 2, 2, '#24140e'); rr(q, x - 29, y - 6, 1, 1, '#8c7468'); rr(q, x - 27, y - 3, 3, 1, '#7c5a40');
      for (let i = 0; i < 5; i++) b_dot(q, x - 13 + i, y - 15 - i * 0.6, '#f0c0a0');
    }],
    // 狐狸：捲成一圈，大尾巴繞到前面，白白的尾巴尖蓋住鼻子
    fox: [54, 30, 28, 28, (q, x, y, b) => {
      const ear = (X, Y, f) => { for (let j = 0; j < 7; j++) { const w = 1 + j * 0.8; for (let i = 0; i < w; i++) b_dot(q, x + X + (f ? -i : i) + (f ? 1 : -1) * j * 0.2, y + Y + j, j < 2 ? '#3a1c14' : i < 1 ? '#8c3c1c' : i > w - 1.4 ? '#f4b470' : j > 3 ? '#f0c8b0' : '#e08840'); } };
      b_fur(q, x, y, [[B_FOXC, 3, -11 - b * 0.5, 19, 10 + b * 0.5], [B_FOXC, 13, -9 - b * 0.3, 10.5, 8.5], [B_FOXC, -12, -10, 8.6, 6.8, 0.2, 0.02], [B_CREAM, -14.5, -6.5, 6.4, 3.6, 0.1, -0.06], [B_CREAM, -20, -6, 4.2, 2.3, 0.15, 0.02], [B_FOXC, 20, -5, 6, 4.6, -0.6], [B_FOXC, 11, -3.6, 11, 4.2, -0.06, -0.02], [B_FOXC, -1, -3.2, 9, 3.6, 0.03, 0.03], [B_CREAM, -11, -2.8, 6.6, 3, 0.08, 0.06]], { seed: 7 });
      ear(-16, -21, 1); ear(-8, -22, 0); b_shut(q, x - 16, y - 10); rr(q, x - 24, y - 7, 2, 2, '#1c100c'); b_dot(q, x - 24, y - 7, '#8c7468');
    }],
    // 小熊：下巴枕著手掌
    bear: [66, 36, 32, 34, (q, x, y, b) => {
      b_fur(q, x, y, [[B_BEAR, 7, -13 - b * 0.5, 21, 13 + b * 0.5], [B_BEAR, 18, -9 - b * 0.3, 11, 9.5], [B_BEAR, 20, -2.6, 7, 3], [B_BEAR, -19, -19, 3.4, 3.4], [B_BEAR, -7, -21, 3.4, 3.4], [B_BEAR, -13, -11.5, 11, 9, 0, 0.03], [B_TAN, -19, -7.4, 6, 4.4, 0.1, -0.04], [B_BEAR, -8, -2.6, 9, 3, 0, 0.05], [B_TAN, -17, -2, 3, 2, 0, -0.12]], { seed: 11, line: '#160d0a' });
      for (const [X, Y] of [[-20, -20], [-7, -22]]) { rr(q, x + X, y + Y, 2, 2, '#a07c54'); } b_shut(q, x - 20, y - 13, '#120a08'); b_shut(q, x - 11, y - 13, '#120a08'); rr(q, x - 23, y - 10, 4, 2, '#120a08'); rr(q, x - 23, y - 10, 2, 1, '#6c5448'); for (const i of [-20, -17, -15]) b_dot(q, x + i, y - 1, '#1e1410');
    }],
    // 獾：臉上兩道黑
    badger: [48, 26, 25, 24, (q, x, y, b) => {
      b_fur(q, x, y, [[B_BADG, 5, -9 - b * 0.5, 15, 9 + b * 0.5], [B_BADG, 13, -6, 7.5, 6], [B_BADG, 18, -3.6, 4, 2, 0.3, 0.1], [B_BADG, -2, -2, 8, 2.2, 0, -0.16], [B_CREAM, -10.5, -7.6, 9.4, 5.8, 0.24, -0.1]], { seed: 13, line: '#121216' });
      const S = (L) => L.forEach(([X, Y, n]) => rr(q, x + X, y + Y, n, 1, '#26262c')); S([[-8, -13, 4], [-11, -12, 5], [-14, -11, 6], [-16, -10, 6], [-18, -9, 5], [-8, -8, 7], [-12, -7, 9], [-16, -6, 9], [-18, -5, 6]]); rr(q, x - 3, y - 15, 4, 3, '#1c1c20'); rr(q, x - 2, y - 15, 2, 1, '#f0e8dc'); b_shut(q, x - 14, y - 10, '#b8ac98'); rr(q, x - 21, y - 6, 3, 2, '#121216'); b_dot(q, x - 21, y - 6, '#6c6464');
    }],
    // 蛇：盤成三圈，頭擱在最上面
    snake: [40, 28, 20, 26, (q, x, y, b) => {
      const pts = []; for (let i = 0; i <= 66; i++) { const a = -2.5 + i / 66 * TAU * 2.9, k = i / 66, r = 15 - k * 9; pts.push([x + Math.cos(a) * r, y - 4.4 - k * (9.6 + b * 0.8) + Math.sin(a) * r * 0.3]); }
      P.tube(q, pts, (u) => 2.9 - Math.max(0, 0.06 - u) * 30, (t, u, v, i, j, l) => { const m = ((l % 9) + 9) % 9 / 9 - 0.5, dia = Math.abs(m) * 2 + Math.abs(v + 0.1) * 1.1; return Math.abs(v) > 0.88 ? '#101c14' : dia < 0.62 ? pick(['#4c2c18', '#8c5c30', '#c89848'], t, i, j) : dia < 0.86 ? '#1c3424' : pick(B_SNAKE, cl(t * 0.9 + 0.1, 0, 0.99), i, j); });
      b_fur(q, x, y, [[B_SNAKE, -3, -18 - b * 0.8, 6.4, 3.2, 0.12, 0.1]], { seed: 3, line: '#101c14' }); const Y = R0(y - 19 - b * 0.8); rr(q, x - 6, Y, 3, 1, '#101c14'); rr(q, x - 9, Y + 3, 6, 1, '#2c5034'); b_dot(q, x - 9, Y + 1, '#101c14');
    }],
    // 眠山老熊睡著了：背上披著青苔，長著小松樹和紅香菇
    oldbear: [88, 66, 42, 64, (q, x, y, b) => {
      b_fur(q, x, y, [[B_OLDB, 11, -17 - b * 0.5, 29, 17 + b * 0.5], [B_OLDB, 28, -11, 14, 11.5], [B_OLDB, 30, -3.2, 9, 3.6], [B_OLDB, -25, -25, 4.4, 4.4], [B_OLDB, -9, -27, 4.4, 4.4], [B_OLDB, -17, -15, 14, 11.5, 0, 0.03], [B_TAN, -25, -9.6, 7.6, 5.4, 0.1, -0.1], [B_OLDB, -10, -3.4, 12, 3.8, 0, 0.05]], { seed: 21, line: '#1c100e' });
      for (const [X, Y] of [[-26, -26], [-9, -28]]) rr(q, x + X, y + Y, 3, 3, '#b49274'); b_shut(q, x - 25, y - 17, '#140a08'); rr(q, x - 23, y - 16, 2, 1, '#140a08'); b_shut(q, x - 14, y - 17, '#140a08'); rr(q, x - 12, y - 16, 2, 1, '#140a08'); rr(q, x - 31, y - 13, 5, 3, '#140a08'); rr(q, x - 31, y - 13, 3, 1, '#7c6458'); for (const i of [-22, -19, -16]) rr(q, x + i, y - 2, 1, 2, '#f0e4cc');
      b_mossCoat(q, x - 4, x + 39, (X) => y - 17 - b - 17.6 * Math.sqrt(Math.max(0, 1 - ((X - x - 11) / 29.6) ** 2)), 9, 5); P.tierPine(q, x + 20, y - 32 - b, 26, { c: '#4c8a48', seed: 4, w: 9 }); b_shroom(q, x + 4, y - 33 - b, 4, '#c8402c', 3); b_shroom(q, x + 11, y - 34 - b, 2.6, '#c8402c', 5); b_shroom(q, x + 34, y - 26 - b, 4.4, '#c8402c', 7);
    }],
    // 還沒睡的時候：乾草堆後面的一座小山，正面，只看得見上半身
    hill: [124, 106, 62, 104, (q, x, y, b) => {
      b_fur(q, x, y, [[B_OLDB, 0, -36 - b * 0.5, 52, 37 + b * 0.5]], { seed: 27, line: '#1c100e' });
      P.tierPine(q, x + 12, y - 70 - b, 31, { c: '#4c8a48', seed: 4, w: 11 }); b_shroom(q, x - 20, y - 67 - b, 5, '#c8402c', 3); b_shroom(q, x - 10, y - 69 - b, 3, '#c8402c', 5);
      b_mossCoat(q, x - 50, x + 51, (X) => y - 36 - b - 37.4 * Math.sqrt(Math.max(0, 1 - ((X - x) / 52.6) ** 2)), 19, 9); b_shroom(q, x + 37, y - 56 - b, 5, '#c8402c', 7); b_shroom(q, x - 42, y - 50 - b, 3.6, '#c8402c', 9);
      b_fur(q, x, y, [[B_OLDB, -21, -53, 7.4, 7.4], [B_OLDB, 21, -53, 7.4, 7.4], [B_OLDB, 0, -36, 30, 21.5, 0, 0.05], [B_OLDB, 0, -49, 15, 7, 0, 0.02], [B_TAN, 0, -24, 14, 9.6, 0, -0.06]], { seed: 29, line: '#24140f' });
      for (const d of [-1, 1]) paint(q, x + d * 21 - 5, y - 58, x + d * 21 + 6, y - 48, (X, Y) => Math.hypot((X - x - d * 21) / 4, (Y - y + 53) / 4) < 1 ? pick(['#5c3c30', '#8a6450', '#b49274'], 0.6 - (Y - y + 53) / 9, X, Y) : null);
      P.rows(q, x - 6, y - 32, ['.aaaaaaaaaaa.', 'aawwwaaaaaaaa', 'aaaaaaaaaaaaa', '.aaaaaaaaaaa.', '...aaaaaaa...', '......a......', '......a......', '...aaa.aaa...'], { a: '#180c0a', w: '#8c7468' });
    }],
  };
  // 小隻的直接一格一格畫
  const B_SMALL = {
    rabbit: ['.......oo...........', '......oaao..........', '......owaaoo........', '.......owwaaooooo...', '....oooooooaawwwwoo.', '...owwwwwoowwwwwwwwo', '..owwwwwwwwwwwwwwwao', '.owwekwwwaawwwwwwaao', '.pwwwkkwwawwwwwaaabo', '.owwwwwwaawwwaaaabbo', '..oawwwaaaawwaaabbo.', '...oowwwwoooaaabbo..'],
    hedge: ['......d.d.d.d.......', '....dtdtdtdtdtd.....', '...dtstdtstdtstdt...', '..dtdtstdtdtstdtdtd.', '.dtstdtdtstdtdtstdt.', '.tdtdtstdtdtstdtdtsd', 'dtccdtdtstdtdtstdtdt', 'ccccctdtdtstdtdtsdtd', 'kcekcctdtdtdtstdtdt.', '.cckccctdtdtdtdtdt..', '..ccccccctcctcctc...', '...ff...ff...ff.....'],
    mouse: ['.....................', '...oo.....oooo.......', '..oaao..ooaaaaoo.....', '..oapaooaaaaaaaaoo...', '..oaaaaaaaaaaaaaaao..', '.oaekaaaaawaaaaabbbo.', 'poaakkaaawwaaaabbbbo.', '.owwaaaawwaaaabbttbo.', '..oowwwwwwwtttttttto.', '....oooooooooooooo...'],
    squirrel: ['............oooo......', '..........oottttoo....', '.........ottTTttttoo..', '..oo....otTTTttttttto.', '.oaaooooottTtttttbtto.', '.oaaaaaaaottttttbbbto.', 'oaekaaaaaaaottttbbtto.', 'kaakkaaaaaaaootttttto.', 'owwaaaawwaaabbootttto.', '.owwwwwwaaaabbbbotto..', '..oooowwoooaaaooooo...'],
  };
  const B_SPAL = { white: { o: '#5c5060', w: '#fffaf0', a: '#dcd0c8', b: '#a89ca4', k: '#3c2c34', e: '#3c2c34', p: '#f0a0a0' }, grey: { o: '#3c3840', w: '#c8c0b8', a: '#9c948f', b: '#6c6468', k: '#1c181c', e: '#1c181c', p: '#d89090' }, tan: { o: '#4c3020', w: '#e8c898', a: '#c49c68', b: '#8c6840', k: '#2c1810', e: '#2c1810', p: '#e09890' }, hedge: { d: '#3c2a20', t: '#7c5c40', s: '#e0c498', c: '#e8c8a0', k: '#1c100c', e: '#1c100c', f: '#a87c5c' }, mouse: { o: '#4c2c18', a: '#d89c58', b: '#a86c38', w: '#fff0d8', p: '#f0a89c', e: '#2c1810', k: '#2c1810', t: '#c08850' }, squirrel: { o: '#4c2014', a: '#b8643c', b: '#8c4428', w: '#f8e4c8', t: '#a04e2c', T: '#d48450', k: '#24100a', e: '#24100a' } };
  // 二十年沒有闔過的眼睛：血絲紅紅的，眼皮很重；lid 0 睜著、1 往下掉、2 快要閉上
  const B_LIDS = [['...ddddddd...', '..dlllllLLd..', '.dlLLLLLLLLd.', 'dLLLLLLLLLLLd', 'dkkkkkkkkkkkd', 'dwvrHRRRrwvwd', 'dwwrRRRRrwwwd', '.dwwrRRrwwvd.', '..dkkkkkkkd..', '..dBbbbbbbd..', '...ddddddd...'],
    ['...ddddddd...', '..dlllllLLd..', '.dlLLLLLLLLd.', 'dlLLLLLLLLLLd', 'dLLLLLLLLLLLd', 'dLLLLLLLLLLLd', 'dkkkkkkkkkkkd', '.dwvrRRRrwwd.', '..dkkkkkkkd..', '..dBbbbbbbd..', '...ddddddd...'],
    ['...ddddddd...', '..dlllllLLd..', '.dlLLLLLLLLd.', 'dlLLLLLLLLLLd', 'dLLLLLLLLLLLd', 'dLLLLLLLLLLLd', 'dLLLLLLLLLLLd', '.dkLLLLLLLkd.', '..dkkkkkkkd..', '..dBbbbbbbd..', '...ddddddd...']];
  const b_oldEyes = (g, x, y, lid) => { for (const d of [-1, 1]) { const X = x + d * 13; P.rows(g, X - 6, y - 5, B_LIDS[lid], { d: '#3a2019', l: '#9a7460', L: '#744f40', k: '#180c0c', w: '#e4bcaa', v: '#cc6450', r: '#d0402c', R: '#5c100c', H: '#fff0e0', B: '#6c4638', b: '#54332a' }, d > 0); for (let i = 0; i < 13; i++) rr(g, X - 6 + i, y - 6 - (d < 0 ? i : 12 - i) * 0.17, 1, 2, '#3a2019'); } };
  // 一隻睡著的靈獸。quilt 蓋在背上的葉子被：[左, 右, 上, 下]（相對腳底）；b 是呼吸 0～2
  const b_beast = (kind, b, quilt) => { const [w, h, ox, oy, fn] = B_BEAST[kind]; return b_pic('beast|' + kind + b + (quilt ? quilt.join() : ''), w, h, (q) => { fn(q, ox, oy, b); if (quilt) { const [x0, x1, y0, y1, n, sd] = quilt, mx = (x0 + x1) / 2, rx = (x1 - x0) / 2; b_quilt(q, ox + x0, oy + y0 - b * 0.6, ox + x1, oy + y1, (X, Y) => { const u = (X - ox - mx) / rx, t = oy + y1 - (y1 - y0 + b * 0.6) * Math.sqrt(Math.max(0, 1 - u * u)); return Y > t && Y < oy + y1; }, n, sd, (X, Y) => cl(0.5 - (X - ox - mx) / rx * 0.7 - (Y - oy - (y0 + y1) / 2) / (y1 - y0) * 1.4, -1, 1)); } }); };
  const b_small = (kind, c, b) => { const r = B_SMALL[kind], w = r[0].length, k = kind === 'mouse' ? 3 : 5; return b_pic('small|' + kind + c + b, w, r.length + 1, (q) => { P.rows(q, 0, 1, r, B_SPAL[c]); if (b) P.rows(q, 0, 0, r.slice(0, k + b), B_SPAL[c]); }); };
  const b_put = (g, c, x, y, flip) => { if (!flip) { g.drawImage(c, R0(x), R0(y)); return; } g.save(); try { g.translate(R0(x) + c.width, R0(y)); g.scale(-1, 1); g.drawImage(c, 0, 0); } finally { g.restore(); } };
  const B_ROCKW = ['#1c1a18', '#332c26', '#524638', '#77664e', '#a08c6a', '#ccb890'], B_MOSS = ['#14281c', '#1f4226', '#35642c', '#578e38', '#8cba4c', '#cce27c'], B_STRAW = ['#3c2814', '#6a4a24', '#9a7038', '#c89c54', '#e8c880', '#fcecb4'], B_SOIL = ['#1e1612', '#34261c', '#50392a', '#70523a', '#94704e', '#bc966c'];
  // 石頭朝上的那些面長出青苔：掃過一張畫紙，亮的稜線往下鋪幾格，厚薄不一；cover 有多少地方整片蓋住（還看得出底下石頭的起伏）、skip(x, y) 不長的地方
  const b_mossOn = (q, pal, o = {}) => {
    const { seed = 3, dens = 0.5, deep = 5, tone, skip, cover = 0 } = o, W = 320, d = q.d, L = new Float32Array(W * 180); for (let i = 0; i < W * 180; i++) L[i] = d[i * 4 + 3] ? d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15 : -1;
    if (cover) for (let i = 0; i < W * 180; i++) { const x = i % W, y = (i / W) | 0; if (L[i] < 0 || (skip && skip(x, y)) || N(x * 0.028, y * 0.036, seed + 5) + (N(x * 0.3, y * 0.3, seed + 6) - 0.5) * 0.2 < 1 - cover) continue; b_dot(q, x, y, pick(pal, cl(L[i] / 190 + (N(x * 0.45, y * 0.7, seed + 2) - 0.5) * 0.36 + (tone ? tone(x, y) : 0), 0, 0.99), x, y)); }
    for (let x = 0; x < W; x++) for (let y = 178; y > 1; y--) {
      const i = y * W + x; if (L[i] < 0 || (skip && skip(x, y))) continue; const up = L[i - W * 2], e = up < 0 ? 1 : (L[i] - up) / 80, m = N(x * 0.06, y * 0.07, seed); if (e < 0.3 || m < 1 - dens + (e < 0.6 ? 0.1 : 0)) continue;
      const n = 1 + R0((m - 1 + dens) / dens * deep * (0.5 + N(x * 0.35, y * 0.1, seed + 1))); for (let k = 0; k < n; k++) { if (L[i + k * W] === undefined || L[i + k * W] < 0) break; b_dot(q, x, y + k, pick(pal, cl(0.9 - k / n * 0.66 + (N(x * 0.5, (y + k) * 0.6, seed + 2) - 0.5) * 0.4 + (tone ? tone(x, y + k) : 0), 0, 0.99), x, y + k)); }
    }
  };
  // 一墊一墊鼓起來的青苔：一排一排從遠畫到近，大小不一，絨絨的；top(x) 是地面的上緣，tone 明暗，bare(x, y) 0～1 是踩禿了露出泥土的地方
  const b_mossBed = (q, top, o = {}) => {
    const { pal = B_MOSS, soil = B_SOIL, seed = 5, hz = 92, tone, bare } = o;
    paint(q, 0, 100, 320, 180, (x, y) => y < top(x) ? null : pick(pal, cl(0.3 + (N(x * 0.05, y * 0.12, seed) - 0.5) * 0.4 + (tone ? tone(x, y) : 0), 0, 0.99), x, y));
    for (let r = 0, y = 124; y < 192; r++) {
      const s = (y - hz) / (180 - hz); for (let i = 0, x = -12 * H(r, 1, seed); x < 332; i++) {
        const rw = (7 + H(i, r, seed) * 11) * s, hh = rw * (0.42 + H(i, r, seed + 1) * 0.24), cy = y + (H(i, r, seed + 2) - 0.5) * 5 * s, sd = seed + i * 3 + r * 17, bb = bare ? bare(x, cy) : 0, lump = bb > 0.5;
        if (cy >= top(cl(R0(x), 0, 319)) + 1) for (let dx = -Math.ceil(rw); dx <= rw; dx++) { const X = R0(x + dx), u = dx / rw; if (X < 0 || X > 319 || Math.abs(u) >= 1) continue; const c = Math.sqrt(1 - u * u), t0 = Math.max(R0(cy - hh * c * (0.86 + N(X * 0.5, sd, 7) * 0.3)), top(X)), t1 = R0(cy + hh * 0.5 * c); for (let Y = t0; Y <= t1; Y++) { const v = (Y - t0) / (t1 - t0 + 1); let t = 0.8 - v * 0.62 - u * 0.16 + (N(X * 0.45, Y * 0.7, seed + 4) - 0.5) * 0.44 + (H(X, Y, seed) - 0.5) * 0.12 + (tone ? tone(X, Y) : 0); if (lump) t = 0.5 - v * 0.2 - u * 0.1 + (N(X * 0.2, Y * 0.5, seed + 4) - 0.5) * 0.5 + (tone ? tone(X, Y) : 0); b_dot(q, X, Y, pick(lump ? soil : pal, cl(t, 0, 0.99), X, Y)); } }
        x += rw * (1 + H(i, r, seed + 3) * 0.6);
      }
      y += 3 + s * 5.4;
    }
  };
  // 青苔上冒出來的小東西：細細的梗頂著一顆小穗、三片小葉子、白色的小花
  const b_sprout = (q, x, y, n, seed, k = 1) => { for (let i = 0; i < n; i++) { const X = R0(x + (H(i, 1, seed) - 0.5) * n * 2.2), Y = R0(y + (H(i, 2, seed) - 0.5) * 4), h = R0((3 + H(i, 3, seed) * 4) * k), e = H(i, 4, seed) > 0.5 ? 1 : -1; for (let j = 0; j < h; j++) b_dot(q, X + (j > h * 0.6 ? e : 0), Y - j, j < 2 ? '#2c5228' : '#8cba4c'); b_dot(q, X + e, Y - h, '#e0a050'); b_dot(q, X + e * 2, Y - h, '#a8602c'); } };
  const b_shrooms = (q, x, y, r, c, seed, n = 3) => { const L = [[0, 0, r]]; for (let i = 1; i < n; i++) L.push([(H(i, 1, seed) - 0.5) * r * 4.4, 1 + H(i, 2, seed) * 3, r * (0.36 + H(i, 3, seed) * 0.3)]); L.sort((a, b) => a[1] - b[1]); L.forEach(([a, b, s], i) => b_shroom(q, x + a, y + b, s, c, seed + i, (H(i, 4, seed) - 0.5) * 0.9)); };
  // 熊掌印：一大塊掌心、前面四個趾頭、再前面一道一道的爪尖；s 大小、d 1 往右走、-1 往左走
  const b_paw = (g, x, y, s, d, dark, lit) => { const e = (X, Y, a, b, c, k) => alpha(g, k, () => { for (let j = -Math.ceil(b); j <= b; j++) { const w = Math.sqrt(Math.max(0, 1 - (j / (b + 0.01)) ** 2)) * a; rr(g, X - w, Y + j, w * 2 + 1, 1, c); } }); e(x, y + 1, 4.4 * s, 2.1 * s, lit, 0.4); e(x, y, 4.2 * s, 2 * s, dark, 0.62); for (const [u, v] of [[3.6, -2.2], [5.4, -1.1], [6, 0.5], [5, 2]]) { e(x + u * s * d, y + v * s, 1.1 * s, 0.7 * s, dark, 0.66); alpha(g, 0.6, () => rr(g, x + (u + 1.9) * s * d, y + v * s * 1.1, 2, 1, dark)); } };
  // 草和細枝編的窩，動物睡在中間：front 是前面那一圈（壓在動物前面），不給就是裡面和後面那一圈
  const b_nest = (q, x, y, w, front, seed = 1, pal = B_STRAW) => {
    const rx = w / 2, ry = Math.max(4, w * 0.15), th = Math.max(4, R0(w * 0.11));
    for (let i = -R0(rx) - 1; i <= rx + 1; i++) {
      const c = Math.sqrt(Math.max(0, 1 - (i / (rx + 1.5)) ** 2)), yb = R0(y - ry * c), yf = R0(y + ry * c);
      if (!front) { for (let Y = yb; Y <= yf; Y++) b_dot(q, x + i, Y, pick(pal, cl(0.14 + (Y - yb) / (ry * 2) * 0.34 + (N((x + i) * 0.3, Y * 0.9, seed) - 0.5) * 0.4, 0, 0.99), x + i, Y)); }
      const a = front ? yf - th + 2 : yb - th + 2, n = front ? th + 1 : th; for (let k = 0; k < n; k++) { const Y = a + k, tw = (((i + k * 1.7 * (front ? 1 : -1)) % 6) + 6) % 6, t = 0.82 - k / n * 0.6 - i / rx * 0.14 + (tw < 1.1 ? -0.34 : tw < 2.6 ? 0.14 : 0) + (H(x + i, Y, seed) - 0.5) * 0.24; b_dot(q, x + i, Y, pick(pal, cl(t, 0, 0.99), x + i, Y)); }
    }
    for (let i = 0; i < w * 0.5; i++) { const u = (H(i, 1, seed + (front ? 9 : 0)) - 0.5) * 2.1, c = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), X = x + u * rx, Y = front ? y + ry * c + 1 - H(i, 2, seed) * th : y - ry * c - H(i, 2, seed) * th + 2, l = 3 + H(i, 3, seed) * 5, a = (H(i, 4, seed) - 0.5) * 1.1, C = pal[2 + Math.floor(H(i, 5, seed) * 4)]; for (let k = 0; k < l; k++) b_dot(q, X + Math.cos(a) * (k - l / 2), Y + Math.sin(a) * (k - l / 2), C); }   // 翹出來的草梗
    if (front) { alpha(q, 0.34, () => { for (let i = -R0(rx); i <= rx; i++) { const c = Math.sqrt(Math.max(0, 1 - (i / (rx + 1.5)) ** 2)); rr(q, x + i, y + ry * c + 3, 1, 2, '#140c08'); } }); }
  };
  // 寺裡的木缽：口沿磨亮、肚子一圈木紋，側面還留著半個褪色的紅印；over 倒過來蓋著
  const B_BOWLC = ['#2c1a10', '#54341e', '#86562f', '#b47c44', '#dca868', '#f8d8a0'];
  const b_bowl = (q, x, y, over) => {
    alpha(q, 0.4, () => rr(q, x - 5, y + 1, 12, 1, '#140c08'));
    if (over) { for (let j = 0; j < 6; j++) { const w = [2, 4, 5, 6, 6, 6][j]; for (let i = -w; i <= w; i++) b_dot(q, x + i, y - 6 + j, pick(B_BOWLC, cl(0.86 - j * 0.1 - i / w * 0.24 + (N(i * 0.3, j * 1.4, x) - 0.5) * 0.3, 0, 0.99), x + i, y + j)); } rr(q, x - 6, y, 13, 1, '#f8d8a0'); rr(q, x - 2, y - 7, 5, 1, '#86562f'); return; }
    rr(q, x - 5, y - 6, 11, 1, '#f8d8a0'); rr(q, x - 6, y - 5, 13, 1, '#dca868'); rr(q, x - 4, y - 5, 9, 1, '#2c1a10'); for (let j = 0; j < 5; j++) { const w = [6, 6, 5, 4, 3][j]; for (let i = -w; i <= w; i++) b_dot(q, x + i, y - 4 + j, pick(B_BOWLC, cl(0.74 - j * 0.1 - i / w * 0.26 + (N(i * 0.3, j * 1.4, x) - 0.5) * 0.3, 0, 0.99), x + i, y + j)); } rr(q, x - 2, y - 3, 2, 2, '#b8503c'); b_dot(q, x - 1, y - 2, '#d88868');
  };
  // 滾到旁邊的大圓石：跟岩壁同一種石頭，一面一面的稜，(x, y) 底下中間
  const b_rock = (q, x, y, w, h, pal, seed, tone) => { const top = (X) => { const u = (X - x) / (w / 2); return Math.abs(u) > 1 ? 999 : y - h * Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.5) * (0.9 + (N(X * 0.11, 1, seed) - 0.5) * 0.24); }; alpha(q, 0.42, () => { rr(q, x - w / 2 - 1, y, w + 5, 2, '#0c140e'); rr(q, x - w / 2 + 3, y + 2, w, 1, '#0c140e'); }); P.crag(q, { x0: x - w / 2 - 1, x1: x + w / 2 + 2, y0: y - h - 4, y1: y + 1, pal, seed, cw: Math.max(7, w * 0.2), ch: Math.max(6, h * 0.24), skew: 0.16, rim: 0.34, inside: (X, Y) => Y >= top(X) && Y <= y, tone: (X, Y) => 0.14 - (X - x) / w * 0.34 - (Y - y + h) / h * 0.24 + (tone ? tone(X, Y) : 0) }); };
  // 仙盟貼的黃紙封條：只剩上半張，寫著「開春啟封」，蓋一個紅印；年代久了邊緣捲起來
  const B_SEALW = [['.kkk.', '.k.k.', 'kkkkk', '.k.k.', 'k..k.'], ['.kkk.', 'kkkkk', '.k.k.', '.kkk.', '.kkk.'], ['k.kkk', 'kkk.k', 'k.kkk', 'k..k.', 'kk.kk'], ['kk.k.', 'kkkkk', 'kk.k.', 'kkkk.', 'kk.k.']];
  const b_seal = (q, x, y, w, h, n) => {
    const pal = ['#6c4c18', '#a87c2c', '#d8ac44', '#f0d070', '#fceca8'];
    for (let j = 0; j < h; j++) { const e = j > h - 6 ? R0(N(1, j, 3) * 3 + (j - h + 6) * 1.6) : 0, bite = j % 7 === 3 ? 1 : 0; for (let i = bite; i < w - e; i++) b_dot(q, x + i, y + j, pick(pal, cl(0.7 - i / w * 0.2 + (i === 0 ? 0.2 : 0) - (i >= w - e - 1 ? 0.4 : 0) + (N((x + i) * 0.3, (y + j) * 0.3, 7) - 0.5) * 0.4, 0, 0.99), x + i, y + j)); }
    for (let k = 0; k < n; k++) P.rows(q, x + (w >> 1) - 3, y + 3 + k * 7, B_SEALW[k], { k: '#a82c20' }); rr(q, x + w - 6, y + h - 12, 5, 5, '#c84030'); rr(q, x + w - 5, y + h - 11, 1, 3, '#f0d070'); rr(q, x + w - 3, y + h - 11, 1, 3, '#f0d070');
  };
  // 落在地上的樟樹葉：一片一片，有的紅、有的黃，底下有影子
  const b_leaves = (q, L, seed = 1) => { for (const [x, y, w, h, n] of L) for (let i = 0; i < n; i++) { const X = R0(x + (H(i, 1, seed) + H(i, 2, seed) - 1) * w), Y = R0(y + (H(i, 3, seed) + H(i, 4, seed) - 1) * h), p = B_LEAFC[Math.floor(H(i, 5, seed) * 5)], k = H(i, 6, seed); alpha(q, 0.4, () => rr(q, X, Y + 1, 4, 1, '#100c08')); if (k > 0.5) { rr(q, X, Y, 4, 1, p[3]); rr(q, X + 1, Y - 1, 2, 1, p[4]); b_dot(q, X + 4, Y, p[1]); } else { rr(q, X, Y - 1, 2, 2, p[2]); rr(q, X + 2, Y, 2, 1, p[3]); b_dot(q, X, Y - 1, p[4]); } } };
  const b_hgOpen = (x, y) => { const u = (x - 160) / (66 + (N(y * 0.055, 3, 5) - 0.5) * 30), v = (y - 142) / (88 + (N(x * 0.06, 8, 5) - 0.5) * 34); return Math.hypot(u, v); };
  // 三隻兔子擠在一個窩裡
  const b_hares = (g, x, y, t) => { [['grey', 8, -12, 0, 0.9], ['white', -17, -12, 0, 0], ['tan', -4, -9, 1, 1.9]].forEach(([c, dx, dy, f, p]) => b_put(g, b_small('rabbit', c, Math.sin(t * 1.3 + p) > 0.2 ? 1 : 0), x + dx, y + dy, f)); };
  FLOOR_ART.hg1 = (g, R) => {
    // 洞的那一頭：光從山縫裡照下來的小山谷，霧濛濛的，長著幾棵小松樹
    const far = P.sheet((q) => {
      paint(q, 70, 30, 250, 150, (x, y) => pick(['#7c9c54', '#9cb460', '#c0cc78', '#e0dc98', '#f6efb8', '#fffbdc'], cl(0.96 - Math.hypot((x - 132) / 110, (y - 62) / 84) * 0.86 + (N(x * 0.04, y * 0.07, 3) - 0.5) * 0.34, 0, 0.99), x, y));
      P.range(q, 118, 44, { seed: 9, n: 7, c: '#a8bc6c', lit: '#d8dc98', dark: '#88a45c', mist: '#e8e0a0', haze: 0.4 });
      P.crag(q, { x0: 186, x1: 250, y0: 60, y1: 146, pal: ['#6c8c4c', '#84a058', '#a0b468', '#c0c87c', '#dcdc94', '#f4f0b4'], seed: 51, cw: 11, ch: 10, skew: 0.3, rim: 0.3, inside: (x, y) => x > 206 - (y - 60) * 0.16 + (N(y * 0.08, 2, 6) - 0.5) * 22 }); P.crag(q, { x0: 70, x1: 130, y0: 70, y1: 146, pal: ['#6c8c4c', '#84a058', '#a0b468', '#c0c87c', '#dcdc94', '#f4f0b4'], seed: 57, cw: 11, ch: 10, skew: 0.3, rim: 0.3, inside: (x, y) => x < 104 + (y - 70) * 0.16 + (N(y * 0.08, 5, 6) - 0.5) * 20 });
      P.range(q, 137, 22, { seed: 23, n: 9, c: '#84a45c', lit: '#b4cc7c', dark: '#64904c', mist: '#d0d08c', haze: 0.34 });
      for (const [x, y, h, c] of [[112, 130, 17, '#8cac64'], [172, 127, 15, '#98b46c'], [208, 131, 18, '#8cac64'], [150, 129, 14, '#98b46c'], [120, 140, 27, '#5c8c48'], [200, 140, 25, '#60904c'], [138, 143, 38, '#3c743c'], [183, 143, 34, '#40783e'], [103, 143, 21, '#6c9c54'], [216, 143, 22, '#6c9c54']]) P.tierPine(q, x, y, h, { c, seed: x, w: h * 0.34 });
    });
    P.haze(far, 110, 132, '#f0e8b0', 0.5, { seed: 7 }); P.haze(far, 130, 147, '#f4ecb8', 0.46, { seed: 4, peak: 0.8 }); P.paste(g, far);
    for (const [x0, x1, w, a] of [[138, 104, 11, 0.5], [154, 134, 7, 0.36], [166, 176, 13, 0.44], [182, 212, 8, 0.3]]) for (let y = 40; y < 146; y++) { const k = (y - 40) / 106, X = x0 + (x1 - x0) * k, W = w * (0.6 + k * 1.1); for (let i = -W; i < W; i++) if (b_bay(R0(X + i), y) < a * (1 - Math.abs(i / W)) * (1 - k * 0.55)) alpha(g, 0.55, () => rr(g, X + i, y, 1, 1, '#fffef0')); }   // 一道一道斜下來的光
    // 中間那一圈岩壁，越靠近洞口越亮，青苔一條一條垂下來
    const mid = P.sheet((q) => {
      P.crag(q, { x0: 20, x1: 300, y0: 0, y1: 146, pal: ['#2a2620', '#463c2c', '#665638', '#8c7446', '#b89a5c', '#e8cc84'], seed: 44, cw: 15, ch: 12, skew: 0.3, rim: 0.46, inside: (x, y) => b_hgOpen(x, y) > 1, tone: (x, y) => { const d = b_hgOpen(x, y) - 1; return 0.34 * Math.exp(-d * 3.4) - 0.2 + (y < 60 ? (y - 60) * 0.004 : 0); } });
      b_mossOn(q, ['#24401c', '#3c6428', '#5f8c38', '#90b44c', '#c8d870', '#f0f0a0'], { seed: 6, dens: 0.6, deep: 8, cover: 0.44, tone: (x, y) => 0.2 * Math.exp(-(b_hgOpen(x, y) - 1) * 3) - 0.12 });
      for (let i = 0; i < 46; i++) { const a = Math.PI * (1.04 + H(i, 1, 8) * 0.92); let r = 0.8; while (r < 1.5 && b_hgOpen(160 + Math.cos(a) * 66 * r, 142 + Math.sin(a) * 88 * r) < 1) r += 0.02; const x = R0(160 + Math.cos(a) * 66 * r), y0 = R0(142 + Math.sin(a) * 88 * r) - 1, l = 4 + H(i, 2, 8) * 17 * (0.3 + Math.sin(-a)); for (let k = 0; k < l; k++) { const X = x + R0(Math.sin(k * 0.3 + i) * 1.1); rr(q, X, y0 + k, k < l * 0.5 ? 2 : 1, 1, k % 3 === 2 ? '#a0c058' : k > l - 3 ? '#d4e080' : '#4c7830'); } }   // 洞口上緣垂下來的細藤
    });
    P.paste(g, mid);
    // 地面：一墊一墊的青苔，中間一條老熊走出來的路
    const G0 = new Float32Array(320); for (let x = 0; x < 320; x++) G0[x] = R0(135 + (N(x * 0.045, 1, 7) - 0.5) * 8 + Math.abs(x - 160) * 0.012); const tp = (x) => G0[cl(R0(x), 0, 319)], lit = (x, y) => 0.24 * Math.exp(-(((x - 160) / 84) ** 2) - ((y - 134) / 34) ** 2) - Math.max(0, (Math.abs(x - 160) - 70) / 360) - Math.max(0, y - 166) * 0.012, trail = (x, y) => { const k = (y - 134) / 46, c = 158 - Math.sin(k * 3.1) * 16 - k * 22; return Math.exp(-(((x - c) / (8 + k * 30)) ** 2)) * (0.36 + N(x * 0.09, y * 0.24, 3) * 0.5); };
    const gr = P.sheet((q) => { b_mossBed(q, tp, { seed: 5, tone: lit, bare: trail }); });
    for (const [x, y, s, d] of [[154, 138, 0.5, 1], [146, 142, 0.6, 1], [140, 149, 0.8, 1], [126, 156, 1, 1], [134, 165, 1.2, 1], [108, 172, 1.4, 1]]) b_paw(gr, x, y, s, d, '#1e1612', '#a88458');
    b_leaves(gr, [[150, 158, 46, 10, 20], [196, 146, 24, 6, 9], [110, 166, 60, 8, 18], [250, 168, 50, 6, 12]], 4);
    for (const [x, y, n, s] of [[70, 142, 7, 1], [128, 145, 5, 2], [222, 141, 6, 3], [212, 166, 8, 4], [104, 172, 8, 5], [268, 166, 7, 6], [300, 172, 6, 7]]) b_sprout(gr, x, y, n, s, (y - 92) / 62); P.paste(g, gr);
    // 最近的岩石、樹根、角落的蕨葉
    const near = P.sheet((q) => { P.cavern(q, { pal: B_ROCKW, seed: 31, top: 20, side: 38, stal: 26, floor: 142, tone: (x, y) => -0.1 + (y > 40 ? 0.05 : 0) }); b_mossOn(q, B_MOSS, { seed: 15, dens: 0.56, deep: 6, cover: 0.34, tone: () => -0.12 }); P.hangRoots(q, [[30, 12, 46, 4], [66, 10, 30, 3], [246, 9, 36, 3], [286, 14, 52, 4], [108, 8, 18, 2], [210, 8, 20, 2]], ['#2c2018', '#4e3a28', '#7a5e40', '#a88a60', '#c8ac80'], 5); });
    P.paste(g, near);
    // 爛成泥土的舊草窩，上面又長出新的草
    const ob = P.sheet((q) => {
      for (const [x, y, w, s] of [[92, 148, 42, 3], [238, 146, 36, 8]]) { b_nest(q, x, y - 1, w, 0, s, B_SOIL); b_leaves(q, [[x, y, w * 0.36, 3, 12]], s); for (let i = 0; i < 9; i++) P.bladeTuft(q, x - w * 0.34 + i * w * 0.085, y + 1 + (i % 3), 5 + H(i, s, 1) * 6, '#8cc850', { n: 5, seed: i + s }); b_nest(q, x, y - 1, w, 1, s, ['#1e1612', '#3a2a1c', '#5a4228', '#7c6038', '#8c8c48', '#b0c060']); b_dot(q, x - 6, y - 8, '#fff4f8'); b_dot(q, x + 9, y - 6, '#fff4f8'); }
      const RK = ['#24221e', '#40382e', '#605240', '#867254', '#b09a70', '#dcc898']; b_rock(q, 306, 150, 58, 42, RK, 5); b_rock(q, 281, 152, 26, 15, RK, 9); b_rock(q, 9, 152, 66, 64, RK, 14); b_rock(q, 47, 154, 22, 12, RK, 3);
      b_mossOn(q, B_MOSS, { seed: 12, dens: 0.66, deep: 6, cover: 0.42, tone: (x, y) => 0.06 - Math.max(0, y - 130) * 0.008, skip: (x, y) => x > 11 && x < 31 && y > 92 && y < 126 }); b_seal(q, 14, 97, 13, 27, 3);
      for (const [x, y, r, c, s] of [[49, 152, 7, '#e0783c', 3], [84, 138, 4, '#e0ac58', 7], [272, 152, 8, '#c8749c', 5], [239, 138, 4, '#e0783c', 9], [297, 158, 6, '#e49cb4', 11]]) b_shrooms(q, x, y, r, c, s, r > 5 ? 4 : 3);
    }); P.paste(g, ob);
    P.paste(g, P.sheet((q) => b_nest(q, 180, 151, 46, 0, 21))); b_hares(g, 180, 153, 0);
    const rim = P.sheet((q) => b_nest(q, 180, 151, 46, 1, 21)); P.paste(g, rim);
    const pot = P.sheet((q) => b_bowl(q, 209, 157)); P.paste(g, pot); b_front('hg1', near, ob, rim, pot);
    return { L: [], fx: ['fireflies', 'fog'] };
  };
  live('hg1', (g, t) => {
    const br = Math.sin(t * 0.8);   // 整座山洞一鼓一縮
    alpha(g, 0.2 + br * 0.2, () => g.drawImage(b_pic('hgglow', 320, 150, (q) => paint(q, 84, 50, 236, 140, (x, y) => (b_hgOpen(x, y) < 0.94 && b_bay(x, y) < 1.1 - Math.hypot((x - 140) / 84, (y - 84) / 64) ? '#fffbd0' : null))), 0, 0));
    for (const [x, y, s, h, w] of [[68, 142, 1, 70, 4], [100, 139, 2, 56, 3], [150, 138, 7, 60, 3], [222, 140, 4, 62, 4], [256, 143, 6, 74, 5]]) b_smoke(g, x, y, t, { h, w, grow: 7 + w, c: '#fffff4', a: 1.1, sway: 9, v: 9, seed: s, lean: br * 0.16 });   // 石縫裡冒出來的熱氣，跟著山洞的呼吸一下往外、一下往裡
    for (let i = 0; i < 16; i++) { const a = H(i, 1, 2) * TAU, r = 20 + H(i, 2, 2) * 60 + br * 9; alpha(g, 0.4 + Math.sin(t * 1.7 + i) * 0.35, () => rr(g, 160 + Math.cos(a) * r * 1.3 + Math.sin(t * 0.5 + i) * 3, 100 + Math.sin(a) * r * 0.5, 1, 1, '#ffffff')); }
    b_hares(g, 180, 153, t); b_over(g, 'hg1');
  });
  // ---------- 百獸眠床 ----------
  // 散在地上的乾草：一根一根長短不一，疊在一起，底下有影子；L [[x, y, 左右散多開, 上下散多開, 幾根]…]
  const b_hay = (q, L, seed = 1, pal = B_STRAW) => { L.forEach(([x, y, w, h, n], z) => { const S = []; for (let i = 0; i < n; i++) S.push([x + (H(i, 1, seed + z) + H(i, 2, seed + z) - 1) * w, y + (H(i, 3, seed + z) + H(i, 4, seed + z) - 1) * h, i]); S.sort((a, b) => a[1] - b[1]); for (const [X, Y, i] of S) { const l = 4 + H(i, 5, seed + z) * 6, a = (H(i, 6, seed + z) - 0.5) * 1, k = 1 + Math.floor(H(i, 7, seed + z) * 5); for (let j = 0; j < l; j++) { const xx = X + Math.cos(a) * (j - l / 2), yy = Y + Math.sin(a) * (j - l / 2); alpha(q, 0.4, () => rr(q, xx, yy + 1, 1, 1, '#1c100a')); b_dot(q, xx, yy, pal[j < 1 && k > 1 ? k - 1 : k]); } } }); };
  // 岩壁上挖出來的小窩：上緣壓著影子、下緣磨亮，裡面越上面越暗；(x, y) 中間、r 橫的一半
  const b_hole = (q, x, y, r, pal, seed) => { const e = (X, Y) => Math.hypot((X - x) / r, (Y - y) / (r * 0.74)) + (N(X * 0.2, Y * 0.24, seed) - 0.5) * 0.22; paint(q, x - r - 4, y - r, x + r + 5, y + r, (X, Y) => { const d = e(X, Y); if (d > 1.14) return null; const v = (Y - y) / (r * 0.74); if (d > 0.94) return v > 0.1 ? pick(pal, cl(0.84 - Math.abs(X - x) / r * 0.2 + (N(X * 0.4, Y * 0.4, seed + 2) - 0.5) * 0.3, 0, 0.99), X, Y) : d > 1.04 ? null : pick(pal, 0.1, X, Y); return pick(['#120c0c', '#1e1412', '#30201a', '#4a3020', '#6a462c'], cl(0.16 + (v + 1) * 0.3 - (X - x) / r * 0.06 + (N(X * 0.16, Y * 0.2, seed + 3) - 0.5) * 0.3, 0, 0.99), X, Y); }); b_hay(q, [[x, y + r * 0.56, r * 0.8, 2, R0(r * 1.5)]], seed); };
  // 誰睡在哪裡：[種類, x, 窩的中間 y, 窩多寬, 朝右, 被子, 呼吸錯開多少, 木缽放哪裡]
  const B_BEDS = [['bear', 58, 125, 58, 0, [-1, 30, -27, -1, 46, 8], 0, 88, 133], ['fox', 114, 131, 48, 1, [3, 23, -21, -7, 17, 5], 1.7, 143, 137], ['badger', 270, 130, 46, 1, [1, 22, -19, -1, 26, 4], 4.4, 246, 127], ['deer', 218, 139, 66, 0, [-2, 30, -25, -1, 44, 3], 3.1, 258, 146]];
  const B_NOOK = [[76, 70, 20, 5], [120, 52, 15, 6], [206, 58, 22, 7], [254, 76, 16, 8]];
  const b_lie = (g, [k, x, y, w, f, qt, ph], b) => { const [W, , ox, oy] = B_BEAST[k]; b_put(g, b_beast(k, b, qt), f ? x - (W - ox) : x - ox, y + 3 - oy, f); };
  const b_inNook = (g, t) => {
    const b = (p) => (Math.sin(t * 1.4 + p) > 0.2 ? 1 : 0), sq = (x, y, f, p) => b_put(g, b_small('squirrel', 'squirrel', b(p)), x, y, f);
    sq(57, 69, 0, 0); sq(74, 69, 1, 1.6); sq(65, 60, 0, 2.9); b_put(g, b_small('mouse', 'mouse', b(4)), 109, 49, 1); b_put(g, b_beast('snake', R0(1 + Math.sin(t * 0.8 + 2)), null), 186, 43, 0); b_put(g, b_small('hedge', 'hedge', b(5.2)), 244, 70, 0); };
  const b_hareBed = (g, t) => b_hares(g, 162, 154, t);
  // 後來的事：老熊倒下以後，就睡在那張空床旁邊
  const b_bearDone = () => !!(G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses.oldbear);
  const b_oldSleep = (g, b) => b_put(g, b_beast('oldbear', b, null), 178, 52);
  FLOOR_ART.hg2 = (g, R) => {
    const WP = ['#20181a', '#392822', '#57402c', '#7c5e3a', '#a6824c', '#d4b070'], lit = (x, y) => 0.3 * Math.exp(-(((x - 160) / 62) ** 2) - ((y - 96) / 52) ** 2) - 0.14 - Math.abs(x - 160) / 1100;
    const wall = P.sheet((q) => {
      P.crag(q, { x0: 0, x1: 320, y0: 0, y1: 140, pal: WP, seed: 91, cw: 21, ch: 17, skew: 0.26, rim: 0.3, inside: () => true, tone: lit });
      b_mossOn(q, ['#1c2a1c', '#2c4424', '#46642c', '#6c8a3a', '#98b04c', '#ccd47c'], { seed: 31, dens: 0.34, deep: 5, tone: (x, y) => lit(x, y) - 0.1 });
      // 一年刻一道，五道一束，刻了二十道
      for (let k = 0; k < 4; k++) { const X = 138 + k * 12, Y = 78 + (k & 1) * 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const x = X + i * 2 + R0(j * 0.14); b_dot(q, x, Y + j, '#2a1c18'); if (i === 3) b_dot(q, x + 1, Y + j, '#c8a468'); } for (let j = -1; j < 9; j++) { b_dot(q, X + j, Y + 7 - R0(j * 0.7), '#1c1214'); b_dot(q, X + j, Y + 8 - R0(j * 0.7), '#d4b070'); } }
      for (const [x, y, r, sd] of B_NOOK) b_hole(q, x, y, r, WP, sd); });
    P.paste(g, wall); b_inNook(g, 0);
    const lip = P.sheet((q) => { for (const [x, y, r, sd] of B_NOOK) { b_hay(q, [[x, y + r * 0.72, r * 0.78, 1.6, R0(r * 1.3)]], sd + 20); } b_bowl(q, 99, 82); b_bowl(q, 139, 61); b_bowl(q, 232, 74); b_bowl(q, 273, 87); }); P.paste(g, lip);
    // 最裡面墊高的一塊平石頭，上面一張小小的空床
    const dais = P.sheet((q) => {
      const top = (x) => 101 + Math.pow(Math.abs(x - 164) / 46, 6) * 6 + (N(x * 0.1, 4, 6) - 0.5) * 3;
      P.crag(q, { x0: 104, x1: 226, y0: 94, y1: 134, pal: ['#2a201e', '#48362c', '#6c523a', '#94744a', '#c09c60', '#f0d494'], seed: 71, cw: 15, ch: 12, skew: 0.1, rim: 0.2, inside: (x, y) => Math.abs(x - 164) < 46 + (y - 101) * 0.24 + (N(y * 0.3, 2, 3) - 0.5) * 6 && y >= top(x), tone: (x, y) => (y < top(x) + 11 ? 0.3 : 0) + 0.2 - (y - 101) * 0.014 - Math.abs(x - 164) / 260 });
      b_hay(q, [[162, 109, 34, 3, 26]], 41); b_nest(q, 158, 104, 38, 0, 33); paint(q, 142, 98, 175, 111, (x, y) => { const d = Math.hypot((x - 158) / 13, (y - 104.5) / 3.6); return d < 1 ? pick(['#2a1a10', '#4c3019', '#744e28'], d * 0.8 + (N(x * 0.4, y * 0.8, 4) - 0.5) * 0.4, x, y) : null; }); b_leaves(q, [[158, 105, 8, 1, 4]], 9); b_nest(q, 158, 104, 38, 1, 33); b_bowl(q, 190, 110, 1); b_rock(q, 190, 104, 10, 7, ['#34302e', '#56504a', '#7c746a', '#a49a8a', '#ccc2ac', '#f0e8d0'], 5); });
    P.paste(g, dais);
    // 地面：踩實的泥土，窩旁邊都是乾草；老熊一張床一張床走過去的腳印
    const floor = P.sheet((q) => { P.caveFloor(q, 126, ['#2a1c16', '#43301f', '#60462c', '#82623c', '#a88250', '#d0aa6c'], { hz: 82, sx: 26, sy: 5, seed: 13, tone: (x, y) => 0.1 + 0.16 * Math.exp(-(((x - 160) / 90) ** 2)) - Math.max(0, y - 164) * 0.012 - Math.max(0, Math.abs(x - 160) - 110) * 0.003 }); for (let x = 0; x < 320; x++) { const n = R0(N(x * 0.08, 3, 5) * 6); q.fillStyle = '#000000'; for (let y = 126; y < 126 + n; y++) q.u[y * 320 + x] = 0; } });
    b_hay(floor, [[64, 132, 50, 7, 90], [114, 138, 42, 6, 70], [276, 137, 44, 6, 70], [218, 147, 50, 7, 90], [162, 160, 44, 6, 80], [60, 172, 90, 8, 60], [260, 172, 80, 8, 60]], 17);
    for (const [x, y, s, d] of [[172, 130, 0.6, -1], [156, 134, 0.7, -1], [168, 141, 0.8, -1], [146, 146, 0.9, -1], [122, 150, 1, -1], [132, 158, 1.1, -1], [106, 163, 1.2, -1], [92, 172, 1.3, -1], [196, 158, 1.1, 1], [212, 168, 1.2, 1], [238, 164, 1.2, 1], [256, 173, 1.3, 1]]) b_paw(floor, x, y, s, d, '#22140e', '#d8b47c');
    b_leaves(floor, [[90, 158, 60, 12, 22], [210, 166, 70, 8, 20], [160, 140, 30, 5, 8]], 23); P.paste(g, floor);
    if (b_bearDone()) b_oldSleep(g, 0);
    const back = P.sheet((q) => { for (const [, x, y, w] of B_BEDS) b_nest(q, x, y, w, 0, x); b_nest(q, 162, 152, 48, 0, 77); }); P.paste(g, back);
    for (const B of B_BEDS) b_lie(g, B, 0); b_hareBed(g, 0);
    const rim = P.sheet((q) => { for (const [, x, y, w, , , , bx, by] of B_BEDS) { b_nest(q, x, y, w, 1, x); b_bowl(q, bx, by); } b_nest(q, 162, 152, 48, 1, 77); b_bowl(q, 194, 158); b_leaves(q, [[64, 134, 24, 1, 6], [122, 138, 20, 1, 6], [218, 150, 26, 1, 8], [162, 161, 18, 1, 5]], 31); }); P.paste(g, rim);
    const near = P.sheet((q) => { P.cavern(q, { pal: B_ROCKW, seed: 47, top: 20, side: 34, stal: 26, floor: 146, tone: () => -0.1 }); b_mossOn(q, ['#16241a', '#24381f', '#3a5428', '#587434', '#809a48', '#b4c070'], { seed: 19, dens: 0.4, deep: 5, tone: () => -0.1 }); P.hangRoots(q, [[44, 14, 34, 3], [102, 10, 22, 2], [228, 12, 26, 3], [280, 12, 44, 3]], ['#241a14', '#443222', '#6c5036', '#9a7850', '#c8a070'], 8); });
    P.paste(g, near);
    // 洞頂那道裂縫：外面是下雪的天，光從那裡斜斜照在空床上
    const gap = (x, y) => { const c = 164 + y * 0.18 + (N(y * 0.2, 1, 9) - 0.5) * 7, w = (8.6 + (N(y * 0.3, 5, 9) - 0.5) * 6) * Math.pow(Math.max(0, 1 - y / 37), 0.55); return Math.abs(x - c) - w; };
    paint(g, 140, 0, 196, 36, (x, y) => { const d = gap(x, y); return d > 3 || y > 35 ? null : d > 0 ? (gap(x - 1, y) > d ? pick(B_ROCKW, 0.8 - d * 0.1, x, y) : pick(B_ROCKW, 0.3, x, y)) : d > -1.6 ? '#ffffff' : pick(['#b8cce4', '#d4e0f0', '#ecf4fc', '#ffffff'], 0.3 + y / 50 + (N(x * 0.2, y * 0.2, 3) - 0.5) * 0.6, x, y); });
    for (const [x, y, l] of [[161, 24, 6], [165, 29, 8], [174, 27, 9], [177, 21, 5]]) for (let k = 0; k < l; k++) b_dot(g, x, y + k, k < l - 2 ? '#dceaf8' : '#ffffff');
    for (let y = 30; y < 116; y++) { const k = (y - 30) / 86, c = 170 - k * 11, w = 6 + k * 21; for (let x = R0(c - w); x < c + w; x++) { const u = Math.abs(x - c) / w; if (b_bay(x, y) + 0.05 < (0.84 - k * 0.3) * (1 - u * u)) alpha(g, 0.34, () => rr(g, x, y, 1, 1, '#fff0c8')); } }
    b_front('hg2', lip, rim, near);
    return { L: [], fx: ['fireflies'] };
  };
  // 呼出來的一小口白氣，和飄上去的 Z
  const b_doze = (g, x, y, t, ph, dir, z) => { const p = (t * 0.17 + ph) % 1; if (p < 0.34) { const k = p / 0.34; for (let i = 0; i < 4; i++) alpha(g, (1 - k) * 0.5, () => rr(g, x + dir * (2 + k * 7 + i * 1.5) - k, y - k * 3 - (i & 1), 2 + k * 2, 1, '#fff8ec')); } if (!z) return; const q = (t * 0.17 + ph + 0.2) % 1, s = 2 + Math.floor(q * 3), X = R0(x + dir * (4 + Math.sin(q * 6) * 2)), Y = R0(y - 9 - q * 15); alpha(g, Math.sin(q * Math.PI) * 0.9, () => { rr(g, X, Y, s + 1, 1, '#fff4d0'); for (let j = 1; j < s; j++) b_dot(g, X + s - j, Y + j, '#fff4d0'); rr(g, X, Y + s, s + 1, 1, '#fff4d0'); }); };
  live('hg2', (g, t) => {
    b_inNook(g, t); if (b_bearDone()) b_oldSleep(g, R0(1 + Math.sin(t * 0.8))); for (const B of B_BEDS) b_lie(g, B, R0(1 + Math.sin(t * 1.15 + B[6]))); b_hareBed(g, t); b_over(g, 'hg2');
    for (const [x, y, ph, d, z] of [[40, 115, 0, -1, 1], [136, 126, 0.3, 1, 1], [190, 132, 0.55, -1, 1], [296, 125, 0.8, 1, 0], [140, 148, 0.42, -1, 0], [59, 74, 0.15, -1, 0], [196, 46, 0.7, -1, 0]]) b_doze(g, x, y, t, ph, d, z);
    // 裂縫裡飄進來的雪，還沒落到床上就化了
    for (let i = 0; i < 12; i++) { const p = (t * (0.07 + H(i, 1, 4) * 0.04) + H(i, 2, 4)) % 1, x = 167 - p * 9 + (H(i, 3, 4) - 0.5) * (8 + p * 30) + Math.sin(t * 1.1 + i * 2) * 3, y = 12 + p * 92; alpha(g, Math.min(1, p * 6) * (1 - p * p), () => rr(g, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff')); }
  });
  // ---------- 熊王暖窩 ----------
  const B_HEAP = [146, 76, 142, 58];   // 乾草堆：中間 x、一半多寬、底、多高
  const b_heapTop = (x) => { const [cx, w, y, h] = B_HEAP, u = Math.abs(x - cx) / w; return u >= 1 ? 999 : y - h * (1 - Math.pow(u, 2.1)) - (N(x * 0.14, 2, 5) - 0.5) * 5 * (1 - u); };
  const b_heap = (q) => {
    const [cx, w, y0] = B_HEAP, pal = ['#3c2612', '#68441e', '#98682c', '#c8943f', '#ecc25e', '#fdeaa0'], lit = (x, y) => 0.2 - Math.hypot((x - 126) / 96, (y - 84) / 58) * 0.5;
    paint(q, cx - w, 60, cx + w, y0 + 3, (x, y) => { const t = b_heapTop(x); return y < t ? null : pick(pal, cl(0.52 + lit(x, y) + (N(x * 0.3, y * 0.6, 4) - 0.5) * 0.5 - (y - t < 1 ? -0.2 : 0), 0, 0.99), x, y); });
    for (let r = 0; r < 30; r++) { const v = r / 29; for (let i = 0; i < 44; i++) { const u = (H(i, r, 11) - 0.5) * 2, x = cx + u * w * 0.98, t = b_heapTop(cl(x, cx - w + 1, cx + w - 1)), y = t + (y0 + 2 - t) * v + H(i, r, 12) * 3; if (t > 200 || y > y0 + 3) continue; const l = 4 + H(i, r, 13) * 6, a = u * 0.9 + (H(i, r, 14) - 0.5) * 1.1, k = cl(R0(2.6 + lit(x, y) * 5 + (H(i, r, 15) - 0.5) * 3.4), 0, 5), d = u < 0 ? -1 : 1; for (let j = 0; j < l; j++) { const X = x + d * Math.cos(a) * j, Y = y + Math.abs(Math.sin(a)) * j * 0.8; if (Y > y0 + 4) break; b_dot(q, X, Y + 1, pal[Math.max(0, k - 2)]); b_dot(q, X, Y, pal[k]); } } }   // 一層一層往兩邊披下來的草梗
    for (let i = 0; i < 26; i++) { const x = cx + (H(i, 1, 16) - 0.5) * w * 1.7, t = b_heapTop(x); if (t > 200) continue; const l = 3 + H(i, 2, 16) * 5, e = H(i, 3, 16) - 0.5; for (let j = 0; j < l; j++) b_dot(q, x + e * j * 1.6, t - j * 0.8, j > l - 2 ? '#fdeaa0' : '#d8a84c'); }   // 頂上翹出來的幾根
  };
  // 果子：殼上有亮點，底下有影子；k 0 栗子、1 柿子、2 紅棗、3 松果
  const B_NUT = [[['.hh..', 'haaab', 'aaabb', '.ccc.'], { h: '#d89860', a: '#8c4a24', b: '#5c2c18', c: '#dcb888' }], [['..gg...', '.gGGg..', 'aahhaab', 'ahhaaab', 'aaaaabb', '.aabbb.'], { g: '#4c6428', G: '#7c9440', h: '#ffc878', a: '#e88434', b: '#b0501c' }], [['.hh.', 'haab', 'aabb', '.bb.'], { h: '#e88c6c', a: '#a83424', b: '#6c1c18' }], [['..ab..', '.hacb.', 'hacacb', 'acacbb', '.acbb.', '..bb..'], { h: '#dcb078', a: '#a8783c', c: '#6c4420', b: '#4c2c18' }]];
  const b_nuts = (q, x, y, L) => { for (const [dx, dy, k] of L) { const [r, p] = B_NUT[k]; alpha(q, 0.4, () => rr(q, x + dx, y + dy + r.length, r[0].length + 1, 1, '#180c08')); P.rows(q, R0(x + dx), R0(y + dy), r, p); } };
  const b_watch = () => !b_bearDone() && !b_shown('oldbear');   // 老熊還醒著、也還沒走到前面來
  FLOOR_ART.hg3 = (g, R) => {
    const WP = ['#1e1618', '#3a2620', '#5c3e2a', '#865e38', '#b4844a', '#e0b46c'], lit = (x, y) => 0.34 * Math.exp(-(((x - 146) / 76) ** 2) - ((y - 84) / 62) ** 2) - 0.13 - Math.abs(x - 160) / 1000;
    P.paste(g, P.sheet((q) => { P.crag(q, { x0: 0, x1: 320, y0: 0, y1: 146, pal: WP, seed: 63, cw: 24, ch: 19, skew: 0.3, rim: 0.3, inside: () => true, tone: lit }); b_mossOn(q, ['#1e2a1a', '#304624', '#4c662c', '#748c38', '#a4b44c', '#d8d880'], { seed: 35, dens: 0.3, deep: 5, tone: (x, y) => lit(x, y) - 0.1 }); }));
    // 後面那幾張床：牠一直擋在前面護著的
    const beds = P.sheet((q) => { for (const [x, y, w, k, c, f] of [[88, 124, 30, 'rabbit', 'grey', 1], [236, 122, 32, 'squirrel', 'squirrel', 0], [264, 130, 34, 'rabbit', 'tan', 0], [62, 131, 32, 'hedge', 'hedge', 1]]) { b_nest(q, x, y, w, 0, x); const C = b_small(k, c, 0); b_put(q, C, x - C.width / 2, y - 9, f); b_leaves(q, [[x + (f ? -5 : 5), y - 3, 5, 2, 5]], x); b_nest(q, x, y, w, 1, x); b_bowl(q, x + (f ? 19 : -19), y + 5); } }); P.nightfall(beds, { amb: '#c8b0a0', lamps: [[146, 90, 150, 0.5, '#ffd898']], sat: 0.9 }); P.paste(g, beds);
    // 踩了二十年的地：一圈一圈的腳印，繞著乾草堆走
    const ring = (x, y) => { const d = Math.hypot((x - 156) / 132, (y - 147) / 19); return Math.exp(-(((d - 0.92) / 0.24) ** 2)); };
    const floor = P.sheet((q) => { P.caveFloor(q, 136, ['#26180f', '#422b1a', '#634427', '#886238', '#b08a50', '#d8b874'], { hz: 88, sx: 30, sy: 5, seed: 29, tone: (x, y) => 0.1 + 0.2 * Math.exp(-(((x - 150) / 90) ** 2)) + ring(x, y) * 0.14 - Math.max(0, y - 166) * 0.012 }); for (let x = 0; x < 320; x++) { const n = R0(N(x * 0.08, 3, 8) * 6); for (let y = 136; y < 136 + n; y++) q.u[y * 320 + x] = 0; } });
    b_hay(floor, [[150, 150, 76, 5, 130], [60, 146, 70, 5, 50], [262, 146, 70, 5, 50], [160, 176, 180, 4, 90]], 27);
    for (let i = 0; i < 30; i++) { const a = 0.06 + i / 30 * Math.PI, r = i & 1 ? 0.82 : 1.02, x = 156 + Math.cos(a) * 132 * r, y = 147 + Math.sin(a) * 19 * r; b_paw(floor, x, y, 0.62 + (y - 146) * 0.024, -1, '#140a06', '#e0bc7c'); }
    // 打翻的木缽，湯早就乾成一大片黑印子
    paint(floor, 138, 146, 196, 168, (x, y) => { const d = Math.hypot((x - 166) / 25, (y - 157) / 6.4) + (N(x * 0.13, y * 0.34, 4) - 0.5) * 0.66; if (d > 1) return null; return d > 0.84 ? ['#3a2214', 0.7] : [pick(['#120a08', '#1e120c', '#2c1a11'], 0.4 + (N(x * 0.2, y * 0.4, 6) - 0.5) * 0.9, x, y), 0.86]; }); P.paste(g, floor);
    const hp = P.sheet((q) => { alpha(q, 0.4, () => rr(q, 74, 143, 150, 3, '#1c100a')); b_heap(q); }); P.paste(g, hp);
    const st = P.sheet((q) => {
      for (const [x, y, r, sd] of [[112, 146, 8, 2], [180, 147, 8, 3], [146, 144, 9, 4]]) P.honeyPot(q, x, y, { c: ['#b87840', '#a06838', '#c8884c'][sd - 2], r, h: r * 2 });
      b_nuts(q, 94, 141, [[0, 0, 1], [7, 2, 1], [3, 4, 0], [-4, 4, 2], [-8, 2, 0]]); b_nuts(q, 158, 142, [[0, 0, 3], [6, 2, 3], [-3, 4, 0], [3, 5, 2], [9, 5, 2]]); b_nuts(q, 194, 143, [[0, 0, 1], [8, 2, 0], [13, 3, 0], [4, 4, 2], [18, 4, 3]]); b_nuts(q, 126, 144, [[0, 0, 0], [5, 2, 0], [-4, 2, 2]]);
      b_hay(q, [[146, 148, 70, 2, 40]], 51); P.rows(q, 170, 149, ['....aaa....', '..aabbbaa..', '.abbccdbba.', 'abbcddddcba', 'abcddddddba', 'abbcddddcba', '.abbccccba.', '..aabbbaa..'], { a: '#f8d8a0', b: '#b47c44', c: '#54341e', d: '#1e120c' }); alpha(q, 0.5, () => rr(q, 171, 157, 11, 1, '#0c0605')); rr(q, 181, 151, 2, 5, '#86562f'); });
    P.paste(g, st);
    // 從洞頂長下來的大樹根圍成一圈
    const RT = ['#1e1410', '#3a281c', '#5e4430', '#8a6a4a', '#b89468', '#e0c498'], root = P.sheet((q) => {
      for (const [k, L] of [[[52, -4], [66, 40], [50, 84], [34, 142]], [[268, -4], [252, 44], [272, 90], [290, 142]], [[104, -4], [98, 30], [78, 66], [76, 139]], [[216, -4], [226, 34], [244, 70], [246, 139]], [[150, -4], [140, 20], [118, 34], [104, 30]], [[190, -4], [200, 20], [212, 30], [222, 26]]].entries()) P.barkLimb(q, L, k < 2 ? 13 : k < 4 ? 9 : 6, k < 4 ? 8 : 2, RT, 40 + k);
      for (const [x, y, d] of [[30, 142, -1], [40, 143, 1], [286, 143, -1], [296, 142, 1], [74, 139, -1], [80, 140, 1], [244, 139, -1], [250, 140, 1]]) P.barkLimb(q, [[x - d * 2, y - 14], [x + d * 5, y - 5], [x + d * 16, y + 2]], 5, 1.5, RT, x);
      b_mossOn(q, ['#1c2c1a', '#2e4a24', '#4a6c2e', '#72983a', '#a4c04c', '#dce484'], { seed: 23, dens: 0.42, deep: 6, cover: 0.26 });
      for (const [x, y, r] of [[56, 74, 6], [52, 84, 4.4], [258, 62, 5], [262, 72, 6.4]]) paint(q, x - r, y - 3, x + r + 1, y + 3, (X, Y) => { const u = (X - x) / r, v = (Y - y) / 2.6; return u * u + v * v > 1 ? null : pick(['#5c3820', '#9c6434', '#dc9c54', '#fce0a8'], v < 0 ? 0.8 - u * 0.1 : 0.2, X, Y); });   // 長在樹根上的木耳
      for (let k = 0; k < 4; k++) for (let j = 0; j < 20; j++) { const x = R0(71 + k * 3 + j * 0.3), y = 88 + j + k * 2; if (j > 1 && j < 18) b_dot(q, x + 1, y, '#c8a478'); rr(q, x, y, 1, 1, j < 3 || j > 16 ? '#5e4430' : '#2a1a12'); }   // 爪痕
    }); P.paste(g, root);
    const near = P.sheet((q) => { P.cavern(q, { pal: B_ROCKW, seed: 63, top: 18, side: 30, stal: 24, floor: 146, tone: (x, y) => -0.03 + (y > 60 ? -0.06 : 0) }); b_mossOn(q, ['#16241a', '#24381f', '#3a5428', '#587434', '#809a48', '#b4c070'], { seed: 29, dens: 0.4, deep: 5, tone: () => -0.1 }); P.hangRoots(q, [[20, 14, 30, 3], [126, 10, 20, 2], [172, 10, 18, 2], [300, 12, 40, 3]], ['#241a14', '#443222', '#6c5036', '#9a7850', '#c8a070'], 8); }); P.paste(g, near);
    // 洞頂的裂縫漏下來一道光，正好照在乾草堆上
    paint(g, 112, 0, 152, 24, (x, y) => { const c = 130 + y * 0.3 + (N(y * 0.24, 1, 4) - 0.5) * 7, w = 7 * Math.pow(Math.max(0, 1 - y / 23), 0.6), d = Math.abs(x - c) - w; return d > 2 || y > 21 ? null : d > 0 ? pick(B_ROCKW, x < c ? 0.86 : 0.3, x, y) : '#fffdf0'; });
    for (let y = 14; y < 130; y++) { const k = (y - 14) / 116, c = 135 + k * 8, w = 5 + k * 34; for (let x = R0(c - w); x < c + w; x++) { const u = Math.abs(x - c) / w; if (b_bay(x, y) + 0.05 < (0.8 - k * 0.36) * (1 - u * u)) alpha(g, 0.3, () => rr(g, x, y, 1, 1, '#ffdf98')); } }
    b_front('hg3', hp, st, root, near);
    return { L: [], fx: ['fireflies'] };
  };
  live('hg3', (g, t) => {
    if (b_watch()) {   // 眼皮一直往下掉，又馬上睜開
      const b = R0(1 + Math.sin(t * 0.9)), [, , ox, oy] = B_BEAST.hill, p = (t % 9) / 9, lid = p > 0.78 && p < 0.86 ? 2 : p > 0.62 && p < 0.9 ? 1 : 0;
      b_put(g, b_beast('hill', b, null), 186 - ox, 118 - oy); b_oldEyes(g, 186, 118 - 38, lid);
    }
    b_over(g, 'hg3');
    for (const [x, y, k] of [[115, 134, 0], [183, 135, 1.3], [150, 131, 2.4]]) { const p = (t * 0.24 + k) % 1.6; if (p < 1) { const h = p * p * 10; rr(g, x, y + h, 1, 2, '#f8c040'); b_dot(g, x, y + h + 2, '#fff0a0'); } }   // 蜜沿著罐子往下滴
    for (let i = 0; i < 20; i++) { const p = (t * (0.03 + H(i, 1, 8) * 0.03) + H(i, 2, 8)) % 1, x = 136 + (H(i, 3, 8) - 0.5) * (12 + p * 62) + p * 8 + Math.sin(t * 0.6 + i) * 3, y = 20 + p * 104; alpha(g, Math.sin(p * Math.PI) * (0.5 + Math.sin(t * 1.8 + i * 2) * 0.4), () => rr(g, x, y, 1, 1, '#fff8d0')); }   // 光裡的灰塵
  });
  // ====================== 冬：歲除鹽村（歸墟海眼的另一頭，海乾掉以後的鹽地） ======================
  //  作者 2027-01-01 改成血手廚魔的老家：白的是鹽不是雪，天是黃的，風裡有沙
  const B_SALT = ['#66566e', '#8e7888', '#bca294', '#dec8a8', '#f4e6c8', '#fffcf0'], B_SNO = ['#98848a', '#c8b09a', '#e6d4b4', '#f6ecd4', '#fffdf4'], B_DUST = ['#4a2e20', '#6e4626', '#966230', '#ba803e', '#d8a456', '#edc884', '#fae4b4'];
  // 黃色的天：沙塵一層一層捲過去，太陽只剩一個白白的圓，下緣被沙塵遮掉一點；(sx, sy) 太陽
  const b_dustSky = (q, y1, sx, sy) => paint(q, 0, 0, 320, y1, (x, y) => {
    const d = Math.hypot(x - sx, y - sy), a = N(x * 0.01 + y * 0.01, y * 0.055 - x * 0.008, 3), b = N(x * 0.035 - y * 0.02, y * 0.13 - x * 0.02, 5);
    if (d < 10.4) return pick(['#e8bc74', '#f4d898', '#fdeec4', '#fffbec', '#fffef8'], cl(1.02 - (y - sy + 10) / 20 * 0.42 - cl((b - 0.52) * 3) * 0.5 - (d > 9 ? 0.2 : 0), 0, 0.99), x, y);
    return pick(B_DUST, cl(0.1 + y / y1 * 0.66 + (a - 0.5) * 0.52 + (b - 0.5) * 0.24 + 0.4 * Math.exp(-(d - 10) / 22), 0, 0.99), x, y); });
  // 乾掉的海底：鹽結成一塊一塊的殼，邊上翹起來一道白稜，稜的這一面是影子；遠的小、近的大，有些地方蓋著鬆鬆的鹽粉就看不到
  const b_saltFloor = (q, top, o = {}) => {
    const { hz = 84, sx = 30, sy = 5.2, seed = 7, tone, y0 = 100 } = o;
    for (let y = y0; y < 180; y++) {
      const s = (y - hz) / (180 - hz), v = sy / s, b0 = Math.floor(v);
      for (let x = 0; x < 320; x++) {
        if (y < top(x)) continue; const u = (x - 160) / (sx * s) + 60 + (N(x * 0.05, y * 0.1, seed + 4) - 0.5) * 0.7, a0 = Math.floor(u); let f1 = 9, f2 = 9, id = 0, pv = 0, qv = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = a0 + a + 0.1 + 0.8 * H(a0 + a, b0 + b, seed), r = b0 + b + 0.1 + 0.8 * H(a0 + a, b0 + b, seed + 1), d = Math.hypot(u - p, (v - r) * 0.9); if (d < f1) { f2 = f1; qv = pv; f1 = d; pv = r; id = H(a0 + a, b0 + b, seed + 2); } else if (d < f2) { f2 = d; qv = r; } }
        const e = (f2 - f1) * s, soft = N(x * 0.02 / s, y * 0.08 / s, seed + 3), k = cl((0.68 - soft) * 7); let t = 0.6 + (id - 0.5) * 0.12 * k + (N(x * 0.05 / s, y * 0.24 / s, seed + 5) - 0.5) * 0.3 + (N(x * 0.3, y * 0.5, seed + 7) - 0.5) * 0.12;
        if (e < 0.045) t += 0.34 * k; else if (e < 0.12 && pv > qv) t -= 0.24 * k * (1 - (e - 0.045) / 0.09); if (tone) t += tone(x, y); b_dot(q, x, y, pick(B_SALT, cl(t, 0, 0.99), x, y));
      }
    }
  };
  // 被風吹成堆的鹽：頂上一道亮亮的稜線，表面是順著風的細紋；挖開的那一面看得到一層一層壓緊的鹽，和鏟子一鏟一鏟的印子。sun 是太陽在右邊（1）還是左邊（-1），top(x)、bot(x) 是上下緣
  const b_bank = (q, x0, x1, top, bot, o = {}) => {
    const { seed = 3, sun = 1, tone, lip = 5, cuts = 1 } = o;
    for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      const a = top(x), b = bot(x); if (!(a < b - 1)) continue; const sl = cl((top(x + 3) - top(x - 3)) / 6, -1.4, 1.4) * sun, hl = lip * (0.5 + N(x * 0.09, 5, seed) * 1.1);
      for (let y = R0(a); y < b; y++) {
        const k = y - a, v = k / (b - a); let t;
        if (k < 1.6) t = 0.95 + sl * 0.1; else if (k < hl) t = 0.74 + sl * 0.2 + Math.sin(k * 1.5 - x * 0.3 + N(x * 0.08, y * 0.1, seed) * 7) * 0.08;
        else t = 0.45 + sl * 0.17 - v * 0.14 + (N(x * 0.02 + 3, (y - a * 0.3) * 0.46, seed + 2) - 0.5) * 0.46 + (N(x * 0.16, y * 0.2, seed + 3) - 0.5) * 0.22 - (k < hl + 2 ? 0.16 : 0) - (y > b - 3 ? 0.12 : 0);
        if (tone) t += tone(x, y); b_dot(q, x, y, pick(B_SALT, cl(t, 0, 0.99), x, y));
      }
    }
    alpha(q, 0.34, () => { for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) if (top(x) < bot(x) - 4) rr(q, x, Math.ceil(bot(x)), 1, 2, '#54445c'); });   // 底下的影子
    for (let i = 0; i < (x1 - x0) * 0.3 * cuts; i++) { const x = x0 + 2 + H(i, 5, seed) * (x1 - x0 - 6), a = top(x), b = bot(x), y = a + lip + 2 + H(i, 6, seed) * (b - a - lip - 5), w = 3 + R0(H(i, 7, seed) * 3); if (!(a < b - lip - 6) || y > b - 3) continue; rr(q, x + 1, y, w, 1, B_SALT[1]); rr(q, x, y + 1, 1, 1, B_SALT[1]); rr(q, x + 1, y + 1, w, 1, B_SALT[2]); rr(q, x + 1, y + 2, w, 1, B_SALT[4]); }
    for (let i = 0; i < (x1 - x0) * 0.3; i++) { const x = x0 + H(i, 1, seed) * (x1 - x0), a = top(x), b = bot(x); if (!(a < b - 1)) continue; const r = 1 + R0(H(i, 2, seed) * 3), y = b + H(i, 3, seed) * 4 - 1; alpha(q, 0.5, () => rr(q, x - 1, y, r + 3, 1, B_SALT[1])); rr(q, x, y - r * 0.5, r + 1, Math.max(1, r * 0.5), B_SALT[3]); rr(q, x, y - r * 0.5 - 1, r, 1, B_SALT[5]); }
  };
  // 掃過來堆著的鹽：一座一座尖尖的小山，左邊照到光、右邊是紫灰色的影子；L [[x, y 底, 一半多寬, 多高]…]
  const b_saltCone = (q, L, seed = 1, pal = B_SALT) => { for (const [x, y, w, h] of L) { alpha(q, 0.3, () => { rr(q, x - w * 0.6, y, w * 2, 1, '#54445c'); rr(q, x - w * 0.1, y + 1, w * 1.4, 1, '#54445c'); }); for (let j = 0; j <= h; j++) { const v = j / h, hw = w * (v < 0.3 ? 0.14 + v * 0.9 : 0.41 + (v - 0.3) * 0.843) + (N(j * 0.7, x, seed) - 0.3) * 1.6; for (let i = -Math.ceil(hw); i <= hw; i++) { const edge = (N(j * 0.5, x + 3, seed) - 0.5) * w * 0.34, u = (i - edge) / (hw + 1), t = 0.84 - cl(u * 1.1 + 0.34) * 0.56 - v * 0.06 + (N((x + i) * 0.34, (y + j) * 0.4, seed + 1) - 0.5) * 0.4; b_dot(q, x + i, y - h + j, pick(pal, cl(t, 0, 0.99), x + i, y - h + j)); } } for (let k = 0; k < w * 0.9; k++) { const X = x + (H(k, x, seed) - 0.5) * w * 2.7, Y = y + H(k, x + 1, seed) * 2 - 0.5; b_dot(q, X, Y, pal[H(k, 3, seed) > 0.5 ? 4 : 2]); } } };
  // 簷口、桌邊結的鹽：一小條一小條往下垂，長短不一
  const b_crust = (q, x0, x1, y, seed, n = 5) => { for (let x = R0(x0); x < x1; x++) { const a = N(x * 0.3, 1, seed), l = H(x, 2, seed) > 0.5 ? R0(Math.max(0, a - 0.35) * n * 2) : R0(a * 1.4); for (let k = 0; k <= l; k++) b_dot(q, x, y + k, k === l && l > 1 ? B_SALT[2] : (x & 1) ? B_SALT[4] : B_SALT[5]); } };
  // 灑在東西上面的鹽：找每一直排最上面那一格，斷斷續續蓋一層
  const b_dusted = (q, x0, y0, x1, y1, o = {}) => P.snowOn(q, B_SNO, { x0, x1, y0, y1, d: o.d ?? 2, seed: o.seed ?? 1, keep: o.keep ?? 0.3 });
  // 春聯：紅紙曬得發白，一行字，下面的角翹起來、缺了一塊；flat 是橫批
  const B_REDP = ['#5c1c1c', '#8a2a28', '#b23c34', '#ce5a46', '#e68a6c'];
  const b_couplet = (q, x, y, w, h, seed, flat) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!flat && j > h - 5 && N(i * 0.7, seed, 3) * 7 > h - j + 2) continue; b_dot(q, x + i, y + j, pick(B_REDP, cl(0.62 - (flat ? j / h : i / w) * 0.18 + (i === 0 ? 0.24 : 0) + (j === 0 ? 0.2 : 0) + (N((x + i) * 0.4, (y + j) * 0.16, seed) - 0.5) * 0.5, 0, 0.99), x + i, y + j)); }
    if (w < 5 && !flat) { for (let k = 0; k < (h - 3) / 4; k++) { b_dot(q, x + 1, y + 2 + k * 4, '#2c1014'); b_dot(q, x + (k & 1), y + 3 + k * 4, '#2c1014'); } return; } if (flat && h < 6) { for (let i = 2; i < w - 2; i += 3) b_dot(q, x + i, y + 1, '#2c1014'); return; }
    const n = Math.floor((flat ? w - 2 : h - 4) / (flat ? 5 : 6)), a = flat ? (w - n * 5 + 2) >> 1 : 0; for (let k = 0; k < n; k++) b_han(q, flat ? x + a + k * 5 : x + ((w - 3) >> 1), flat ? y + 1 : y + 2 + k * 6, H(k, seed, 9), '#2c1014');
  };
  // 門神：一邊一張，曬得褪色了
  const B_GODS = ['rrrrrrr', 'rykkkyr', 'rkyyykr', 'rkfffkr', 'rfkfkfr', 'rfbbbfr', 'rgbbbgr', 'ggygygg', 'rgyyygr', 'rgygygr', 'rrg.grr', 'rkk.kkr', 'rrrrrrr'], B_GODC = { r: '#a83a2c', y: '#d8a44c', k: '#34181c', f: '#dcb088', b: '#4c3028', g: '#54705c', '.': '#8c2c24' };
  // 一格窗：窗紙曬黃了，破了幾個洞；eye 在窗簾旁邊留一條縫給人偷看
  const b_saltWin = (q, x, y, w, h, o = {}) => {
    P.lattice(q, x, y, w, h, { c: '#54382a', paper: o.warm ? '#e0ac64' : '#b89c74', k: 'grid' }); for (let i = 0; i < 3; i++) if (H(i, x, 4) > 0.5) rr(q, x + 1 + H(i, x, 5) * (w - 3), y + 1 + H(i, x, 6) * (h - 3), 2, 1, '#2c1c18');
    if (o.eye) { rr(q, x, y, w, h, '#1c1214'); const P5 = ['#3c4458', '#566480', '#7488a0', '#a0b0b8']; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const e = w * 0.42 + Math.sin(j * 0.6) * 0.8; if (i > e && i < w) b_dot(q, x + i, y + j, (i + j * 2) % 7 === 0 ? '#e8d8b8' : pick(P5, 0.5 + Math.sin(i * 1.4) * 0.3, x + i, y + j)); } rr(q, x, y, w, 1, '#7488a0'); }
  };
  // 一間封起來過年的房子：土磚牆、兩扇門貼著門神和春聯，門縫上橫貼著紅紙條，要等年過完才撕；屋頂上全是鹽
  const b_saltHouse = (q, x0, x1, y1, o = {}) => {
    const { h = 52, rf = 24, seed = 1, wall = '#b48a62', bays = 3, door = 1, eye = -1, warm = -1, sm, open, dh = sm ? 19 : 34 } = o;
    P.townHouse(q, x0, x1, y1, { low: h, up: 0, rf, wall, beam: '#5c3e2e', tile: '#6c5a58', stone: '#94826c', snow: B_SNO, seed, bays, brick: '#a87650', foot: 0, over: sm ? 4 : 7, inset: 9, lower: (g, e, ya, yb) => { for (let i = 0; i < bays; i++) {
      const a = e[i] + 3, b = e[i + 1] - 2, m = (a + b) >> 1; if (i === door) {
        const w = sm ? 10 : 18, x = m - (w >> 1), y = yb - dh; P.doors(g, x, y, w, dh, '#7c4a32', { seed: seed + i, ring: '#c89c50', open: open ? 0.9 : 0, lit: open });
        if (open) { /* 年過完了，門開著 */ } else if (!sm) { P.rows(g, x + 1, y + 7, B_GODS, B_GODC); P.rows(g, x + w - 8, y + 7, B_GODS, B_GODC, 1); } else for (const s of [1, 6]) { rr(g, x + s, y + 5, 3, 6, '#a83a2c'); rr(g, x + s + 1, y + 6, 1, 4, '#d8a44c'); }
        const k = sm ? 3 : 5; b_couplet(g, x - k - 4, y - 1, k, dh - (sm ? 5 : 8), seed + 1); b_couplet(g, x + w + 4, y - 1, k, dh - (sm ? 5 : 8), seed + 2); b_couplet(g, x - 3, y - (sm ? 7 : 10), w + 6, sm ? 3 : 6, seed, 1);
        if (!open) for (const t of sm ? [0.68] : [0.1, 0.68, 0.84]) { const Y = R0(y + dh * t), L = sm ? 3 : 5; rr(g, m - L, Y, L * 2 + 1, sm ? 1 : 2, '#b83c30'); rr(g, m - L, Y, L * 2 + 1, 1, '#ec8468'); }   // 封門的紅紙條
      } else { const w = Math.min(14, b - a - 2), wh = sm ? 8 : 13; b_saltWin(g, m - (w >> 1), ya + (sm ? 5 : 10), w, wh, { eye: i === eye, warm: i === warm }); } } } });
    b_crust(q, x0 - (sm ? 3 : 6), x1 + (sm ? 3 : 6), y1 - h + 3, seed + 3, sm ? 2 : 4);
  };
  // 籬笆：削尖的木樁東倒西歪，用繩子綁著兩根橫桿，少了幾根；yf 是樁腳的高低，埋在鹽裡的話後面再把鹽堆蓋上去
  const b_fence = (q, x0, x1, yf, h, seed) => {
    const y = (x) => (typeof yf === 'function' ? yf(x) : yf), pal = b_six('#8c6848'); for (const k of [0.4, 0.74]) for (let x = x0; x < x1; x++) { if (H(Math.floor(x / 19), R0(k * 10), seed) > 0.86) continue; const Y = y(x) - h * k + Math.sin(x * 0.16 + seed) * 1; for (let j = 0; j < 2; j++) b_dot(q, x, Y + j, pal[j ? 1 : 3 + (H(x >> 2, j, seed) > 0.5 ? 1 : 0)]); b_dot(q, x, Y - 1, H(x >> 1, 3, seed) > 0.4 ? B_SALT[5] : pal[4]); }
    for (let i = 0, x = x0 + 2; x < x1; i++) { const ln = (H(i, 1, seed) - 0.5) * 5, hh = h * (0.84 + H(i, 2, seed) * 0.34), Y = y(x); if (H(i, 3, seed) > 0.1) { for (let k = 0; k < hh; k++) { const v = k / hh, X = x + ln * v, w = k > hh - 2 ? 1 : k > hh - 4 ? 2 : 3; for (let j = 0; j < w; j++) b_dot(q, X + j + (w < 2 ? 1 : 0), Y - k, pal[cl(R0((j === 0 ? 4 : j === w - 1 ? 1 : 2.6) + (N(X * 0.8, k * 0.3, seed) - 0.5) * 2), 0, 5)]); if (Math.abs(v - 0.42) < 0.05 || Math.abs(v - 0.76) < 0.05) rr(q, X - 1, Y - k, 5, 1, '#d8bc88'); } rr(q, x + ln, Y - hh, 3, 2, B_SALT[5]); } x += 7 + H(i, 4, seed) * 5; }
  };
  // 壓出來的印子：裡面暗、靠近我們的那一邊照得到光，外面擠起來一圈白邊
  const b_dent = (q, x, y, rx, ry, rim = 1) => { for (let j = -Math.ceil(ry * 1.5); j <= ry * 1.6; j++) for (let i = -Math.ceil(rx * 1.3); i <= rx * 1.3; i++) { const u = i / rx, v = j / ry, d = Math.hypot(u, v); if (d < 1) b_dot(q, x + i, y + j, B_SALT[v < -0.3 ? 0 : v < 0.5 ? 1 : 2]); else if (rim && v > 0.3 && d < 1 + 0.8 / ry) b_dot(q, x + i, y + j, B_SALT[4]); } };
  // 年獸的腳印：一大塊掌印，前面四根腳趾，最前面是爪子刮出來的痕；s 大小，(dx, dy) 往哪裡走
  const b_nianPaw = (q, x, y, s, dx, dy) => { const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; for (const a of s > 0.8 ? [-1.15, -0.4, 0.4, 1.15] : [-1, 0, 1]) { const c = Math.cos(a), n = Math.sin(a), px = (ux * c - uy * n) * 7.6 * s, py = (ux * n + uy * c) * 4 * s; b_dent(q, x + px, y + py, 1.7 * s, 1.05 * s, 0); rr(q, x + px * 1.42, y + py * 1.42, Math.max(1, 1.2 * s), 1, B_SALT[0]); } b_dent(q, x - ux * s, y - uy * s, 4.4 * s, 2.3 * s); };
  // 一陣一陣的風，把鹽粉吹成一縷一縷的：先畫好幾縷濃淡不一的，飛過去的時候一縷接一縷，高低、快慢、濃淡都不一樣
  const b_gustPic = (k) => b_pic('gust' + k, 150, 22, (q) => { for (let x = 0; x < 150; x++) { const u = x / 149, en = Math.pow(Math.sin(Math.min(1, u * 1.08) * Math.PI), 1.2) * (0.4 + N(x * 0.05, k, 3)); for (let y = 0; y < 22; y++) { const c = 11 + Math.sin(x * 0.045 + k * 2) * 4 + Math.sin(x * 0.11 + k) * 1.6, w = 2.4 + N(x * 0.06, k + 9, 5) * 5, d = Math.abs(y - c) / w; if (d > 1.5) continue; const a = en * Math.exp(-d * d * 1.6) * (0.34 + N(x * 0.1, y * 0.9 + k * 30, 7) * 1.1), lv = Math.floor(a * 5 + b_bay(x, y) * 0.9) / 5; if (lv > 0.1) alpha(q, Math.min(0.92, lv), () => rr(q, x, y, 1, 1, y < c ? '#fffdf2' : '#f2dcb4')); } } });
  const b_gusts = (g, t, L) => { for (const [y, v, k, a, ph] of L) { const P0 = 470, n = Math.floor((t * v + ph) / P0), x = ((t * v + ph) % P0) - 150, h = H(n, k, 5); if (h < 0.22) continue; alpha(g, a * (0.5 + h * 0.6), () => g.drawImage(b_gustPic((k + n) % 4), R0(x), R0(y + (h - 0.5) * 18 + Math.sin(t * 0.9 + ph) * 2))); } };
  // 貼著地面跑的細鹽：一小段一小段，忽快忽慢
  const b_skim = (g, t, n, y0, y1) => { const w = 0.5 + N(t * 0.5, 3, 9); for (let i = 0; i < n; i++) { const y = y0 + H(i, 1, 21) * (y1 - y0), k = (y - y0) / (y1 - y0), p = (t * (0.16 + H(i, 2, 21) * 0.2) + H(i, 3, 21)) % 1, x = p * 380 - 30, l = 4 + H(i, 4, 21) * 12 * (0.6 + k); alpha(g, Math.sin(p * Math.PI) * w * (0.3 + H(i, 5, 21) * 0.5), () => { rr(g, x, y + Math.sin(p * 9 + i) * 2, l, 1, '#fffaf0'); rr(g, x + l * 0.4, y + Math.sin(p * 9 + i) * 2 + 1, l * 0.4, 1, '#ecd6b0'); }); } };
  // 從屋脊、鹽堆頂上被風颳起來的鹽：L [[x, y, 多長]…]，一陣一陣的
  const b_spray = (g, t, L) => { L.forEach(([x, y, l], k) => { const w = cl((N(t * 0.6 - x * 0.006, k, 31) - 0.38) * 3); if (w > 0.02) for (let i = 0; i < 9; i++) { const p = (t * (0.7 + H(i, k, 3) * 0.5) + H(i, k, 1)) % 1; alpha(g, (1 - p) * w * 0.85, () => rr(g, x + p * l, y - Math.sin(p * 2.2) * l * 0.16 + (H(i, k, 2) - 0.5) * (2 + p * 5), p > 0.6 ? 1 : 2, 1, i % 3 ? '#fffaf0' : '#f0dcb4')); } }); };
  // 大一點的年節字：春、福、喜、財、安、門，寫在長長的春聯和甕上的紅紙
  const B_NEWYEAR = ['..xxx..xxxxxxx.xxxxx.x..x..x.xxxxx..x...x..xxxxx.', '.x..xxxxxx....xxx.xxxxx.x.x.xxxxxxx.x.x.x.x.x.xxx', 'xxxxxxx..xxx...xxxxx..x...x.xxxxxxx.x...x..xxxxx.', 'xxx..x.x.xxxxxxxx..x.x.x.xx.xxxx.x.x.x..x.x..x.x.', '...x...xxxxxxxx..x..xxxxxxxx..x.x...xxx..xxx..xxx', 'xxx.xxxx.x.x.xxxx.xxxx.x.x.xx.....xx.....xx....xx'];
  const b_yearWord = (q, x, y, k, c, l) => { const p = B_NEWYEAR[k % B_NEWYEAR.length]; for (const [d, col] of [[1, l], [0, c]]) if (col) for (let i = 0; i < 49; i++) if (p[i] === 'x') b_dot(q, x + (i % 7) + d, y + ((i / 7) | 0) + d, col); };
  const b_bigCouplet = (q, x, y, words, seed) => { const h = words.length * 9 + 5; for (let j = 0; j < h; j++) for (let i = 0; i < 11; i++) { if (j > h - 5 && N(i * 0.5, seed, 3) * 7 > h - j + 2) continue; b_dot(q, x + i, y + j, i === 0 || i === 10 ? (j % 3 ? '#b8843c' : '#e0b868') : pick(['#6c1c1e', '#942a28', '#b83a30', '#d05844'], cl(0.6 - i * 0.03 + (N((x + i) * 0.3, (y + j) * 0.1, seed) - 0.5) * 0.6, 0, 0.99), x + i, y + j)); } words.forEach((w, k) => b_yearWord(q, x + 2, y + 3 + k * 9, w, '#241014')); };
  // 牌位：黑漆描金，頂上刻著雲頭，肩膀上落了一層鹽
  const B_TAB = ['...www...', '..gGGGg..', '.gRRRRRg.', 'gGRRRRRGg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'gRkkkkkRg', 'GggggggGg', '.ddddddd.', 'ddddddddd'];
  const b_tablet = (q, x, y, s) => { P.rows(q, x - 4, y - 16, B_TAB, { w: B_SALT[5], g: '#9c6c34', G: '#e0b460', R: '#7c2c2c', k: '#34181c', y: '#34181c', Y: '#34181c', d: '#3c1c20', '.': null }); for (const m of [0, 1]) b_han(q, x - 1, y - 12 + m * 4 + m, H(s, m, 17), m ? '#d8a850' : '#f0cc7c'); };
  // 一副包好的碗筷：紅布把碗兜起來，四個角在上面打一個結，筷子插在結底下；每一副的結都打得一樣
  const B_WRAP = [
    ['....rr....rr...', '...rLLr..rLLr..', '...rLlLrrlLlr..', 'cc..rllddllr...', 'CCcc.rldkdr....', '..CCcrLddlLr...', '....rLrlldrlrcc', '...rLlrLlldrlCC', '..rLLlrLllddldd', '.rLLllrLlllddldd', '.rLllldLlllddldd', '.rllllddlldddkd.', '..rllddddddddk..', '...kddddddddk...', '....kkkkkkkk....'],
    ['...rr....rr....', '..rLLr..rLLr...', '..rLlLrrLlLr.cc', '...rllddllr.cCC', '....rldkdrccC..', '...rLlddlLCC...', 'ccrLrlldlrlr...', 'CCLlrLllddrlr..', '.rLlrLlllddrld.', 'rLLlrLllllddldd', 'rLllldLllllddld', 'rllllddlllddddk', '.rllddddddddkd.', '..kddddddddkk..', '...kkkkkkkkk...']];
  const B_WRAPC = { L: '#f08c70', l: '#cc4438', r: '#9c2c2c', d: '#8c2428', k: '#541820', c: '#fce4ac', C: '#c89c60' };
  const b_wrapBowl = (q, x, y, v = 0) => { alpha(q, 0.4, () => rr(q, x - 6, y, 15, 1, '#1c0c12')); P.rows(q, x - 7, y - 15, B_WRAP[v & 1], B_WRAPC); for (const [a, b] of v & 1 ? [[-4, -14], [3, -14], [-6, -7]] : [[-3, -14], [4, -14], [-5, -6]]) rr(q, x + a, y + b, 2, 1, B_SALT[5]); };
  // 掛在樑上的臘味：k 0 五花肉、1 臘腸、2 火腿、3 鹹魚、4 壓扁的臘雞；每一塊都用紅紙寫著名字，old 是紙褪了色的那一塊
  const B_HAM = ['#3c1418', '#6c241c', '#a03c24', '#d06838', '#f0a468', '#ffe0b0'];
  const b_meatShape = (k, seed) => {
    if (k === 0) return [8, 19, (i, j) => { const a = i + Math.sin(j * 0.35 + seed) * 0.6; if (j > 17 && (i < 1 || i > 6)) return -1; return a < 1 ? 0.36 : a < 2.6 ? 0.9 : a < 4 ? 0.42 : a < 5 ? 0.82 : a < 6.4 ? 0.34 : 0.14; }];
    if (k === 1) return [8, 20, (i, j) => { const b = i > 3 ? i - 4.5 : i - 0.5, w = 1.6, y = j % 10; if (i === 3 || i === 7) return -1; if (y > 8) return Math.abs(b - 0.5) < 0.9 ? 0.2 : -1; const u = (b - 0.5) / w; return Math.abs(u) > 1 ? -1 : 0.62 - u * 0.34 - (y > 6 ? 0.16 : 0) + (H(i, j, seed) > 0.8 ? 0.2 : 0); }];
    if (k === 2) return [12, 22, (i, j) => { const v = j / 21, c = 6 - v * 1.4, w = v < 0.24 ? 1.3 : 1.4 + Math.sin(Math.min(1, (v - 0.24) / 0.68) * 2.5) * 4.6, u = (i - c) / w; if (Math.abs(u) > 1) return -1; return v < 0.24 ? 0.74 - u * 0.2 : 0.56 - u * 0.36 - (v > 0.84 ? 0.12 : 0) + (Math.hypot((i - c + 1) / 2.6, (j - 12) / 4) < 1 ? 0.2 : 0); }];
    if (k === 3) return [9, 22, (i, j) => { const v = j / 21, w = v < 0.16 ? 3.6 - v * 16 : 0.9 + Math.sin(Math.min(1, (v - 0.14) / 0.84) * 2.9) * 3.4, u = (i - 4) / w; if (Math.abs(u) > 1) return -1; if (v > 0.8 && Math.hypot(i - 5, j - 19) < 1) return 0; return 0.66 - u * 0.3 - (j % 3 === 0 && v < 0.78 && v > 0.16 ? 0.2 : 0) - (Math.abs(v - 0.79) < 0.03 ? 0.3 : 0); }];
    return [14, 21, (i, j) => { const v = j / 20, c = 6.5, body = v < 0.2 ? 1.2 : v < 0.72 ? 3 + Math.sin((v - 0.2) * 6) * 2 : 2.4, wing = v > 0.3 && v < 0.56 ? 6.6 - Math.abs(v - 0.42) * 14 : 0, leg = v > 0.7 ? Math.abs(Math.abs(i - c) - 2.6 - (v - 0.7) * 3) < 1.3 : false, w = Math.max(body, wing); if (v > 0.72 ? !leg : Math.abs(i - c) > w) return -1; return 0.64 - (i - c) / 12 - Math.abs(i - c) * 0.03 + (Math.abs(i - c) < 0.8 && v < 0.72 ? -0.18 : 0) - (v > 0.7 ? 0.1 : 0); }];
  };
  const b_tag = (q, x, y, old) => { const p = old ? ['#8c5444', '#b87c64', '#d8a88c'] : ['#8c2420', '#c43c30', '#ec7458']; rr(q, x, y, 5, 8, p[1]); rr(q, x, y, 1, 8, p[2]); rr(q, x, y, 5, 1, p[2]); rr(q, x + 4, y + 1, 1, 7, p[0]); rr(q, x + 1, y + 7, 4, 1, p[0]); for (const [a, b] of [[1, 2], [2, 2], [3, 3], [2, 4], [1, 5], [3, 5]]) b_dot(q, x + a, y + b, old ? '#6c4438' : '#2c1014'); };
  const b_meat = (q, x, y, k, seed, o = {}) => {
    const { str = 8, old, noTag } = o, [w, h, f] = b_meatShape(k, seed), pal = k === 3 ? ['#3c2c2c', '#64504a', '#907a68', '#b8a48a', '#dccca8', '#f8f0d8'] : B_HAM; rr(q, x, y - str, 1, str + 1, '#b89868');
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = f(i, j); if (t < 0) continue; b_dot(q, x - (w >> 1) + i, y + j, pick(pal, cl(t + (N((x + i) * 0.5, (y + j) * 0.4, seed) - 0.5) * 0.24 + 0.04, 0, 0.99), x + i, y + j)); }
    for (let i = 0; i < w; i++) { let j = 0; while (j < 6 && f(i, j) < 0) j++; if (j < 6 && N(i * 0.6, seed, 5) > 0.3) b_dot(q, x - (w >> 1) + i, y + j, B_SALT[5]); } for (let n = 0; n < 5; n++) { const i = (H(n, 1, seed) * w) | 0, j = (H(n, 2, seed) * h) | 0; if (f(i, j) >= 0) b_dot(q, x - (w >> 1) + i, y + j, B_SALT[4]); }
    if (!noTag) b_tag(q, x + 1, y - 9, old);
  };
  // 一捲一捲還沒有拆開的紅紙，疊成一堆，中間用麻繩綁著
  const b_paperRolls = (q, x, y, n, seed) => { for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) { const X = R0(x + (i - (n - r - 1) / 2) * 9), Y = y - 5 - r * 8; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const d = Math.hypot(a, b); if (d > 4.5) continue; const l = (-a - b) / 9, ring = d + Math.atan2(b, a) / TAU; b_dot(q, X + a, Y + b, d < 0.9 ? '#2c0c12' : d > 3.7 ? (l > 0.1 ? '#e06c50' : '#7c2022') : (ring * 1.0) % 2 < 1 ? (l > 0 ? '#f4a080' : '#cc6850') : (l > 0 ? '#b43a30' : '#8c2828')); } if (r === n - 1 - i && N(X, r, seed) > 0.3) rr(q, X - 2, Y - 5, 5, 1, B_SALT[5]); } const w = n * 9; for (let k = 0; k < w; k++) { const u = k / w, top = y - 9 - (1 - Math.abs(u - 0.5) * 2) * (n - 1) * 8; if (Math.abs(u - 0.5) < 0.02) for (let m = top; m < y; m += 1) b_dot(q, x, m, (m & 1) ? '#e0c088' : '#a88450'); } };
  // 貼著紅紙的甕和布袋：口用紅布封起來，也是打一樣的結
  const b_yearJar = (q, x, y, r, c, word) => { const h = R0(r * 2.1); P.jar(q, x, y, r, c, { h, red: false }); for (let i = -r + 3; i <= r - 3; i++) for (let j = 0; j < 4; j++) b_dot(q, x + i, y - h - 2 + j, pick(['#7c2024', '#a83230', '#cc4c3c', '#ec8468'], cl(0.72 - (i + r) / (r * 2) * 0.5 - j * 0.04 + ((i + 40) % 3 === 0 ? -0.16 : 0), 0, 0.99), x + i, y + j)); rr(q, x - r + 3, y - h + 1, r * 2 - 5, 1, '#d8b47c'); rr(q, x - 1, y - h - 4, 3, 2, '#cc4c3c'); for (let i = -r + 3; i < r - 3; i++) if (H(i, r, 3) > 0.3) b_dot(q, x + i, y - h - 2, B_SALT[5]); if (word != null) { const d = 7; for (let j = -d; j <= d; j++) { const w = d - Math.abs(j); rr(q, x - w, y - h * 0.46 + j, w * 2 + 1, 1, j < 0 ? '#cc4438' : '#b03430'); } b_yearWord(q, x - 3, R0(y - h * 0.46) - 3, word, '#241014'); } };
  const b_ricebag = (q, x, y, w, h, seed) => { const pal = ['#4c3428', '#785840', '#a07c58', '#c4a478', '#e0c8a0']; for (let j = 0; j < h; j++) { const v = j / h, hw = w / 2 * (v < 0.2 ? 0.44 + v * 2.2 : 0.9 + Math.sin(v * 3) * 0.1); for (let i = -Math.floor(hw); i <= hw; i++) { const u = i / hw; b_dot(q, x + i, y - h + j, pick(pal, cl(0.68 - u * 0.34 - v * 0.2 + (N((x + i) * 0.24, (y + j) * 0.16, seed) - 0.5) * 0.6, 0, 0.99), x + i, y - h + j)); } } rr(q, x - w * 0.24, y - h + 3, w * 0.5, 2, '#b03430'); rr(q, x + 1, y - h + 5, 1, 4, '#cc4c3c'); rr(q, x - 2, y - h + 5, 1, 3, '#8c2428'); rr(q, x - w * 0.2, y - h - 1, w * 0.42, 1, B_SALT[5]); };
  // 供桌上的年菜：年糕、全魚、燒雞、橘子、酒杯，都結了一層薄薄的鹽
  const b_plate = (q, x, y, w) => { rr(q, x - (w >> 1), y - 2, w, 1, '#f4f0e4'); rr(q, x - (w >> 1) + 1, y - 1, w - 2, 1, '#8c9cac'); rr(q, x - (w >> 2), y, w >> 1, 1, '#54606c'); };
  const B_FISHD = ['r.......grRRRRrr.......', 'RR....rRRYYYgYYRRrr....', '.RRr.rRRYoYoYgYoRrRRr..', '.rRRRRRYoYoYoYoYRrRkRr.', '..RRRRRRYoYoYoYoRrRRRm.', '.RRr.rRRRYRYRYRYRRRrr..', 'RR....rrRRRRRRRRRrr....', 'r......gg.rrrr.gg......'], B_HEN = ['..........rr....', '.........rRRk...', '.........rRRYy..', '..www...rRR.....', '.rRRRRr.RRr.....', 'rRYYRRRRRRr.....', 'rRYRRRrRRRRr....', 'rRRRrrRYRRRr....', 'rrRRrRYRRRRr....', '.rrRRrRRRrr.....', '..rrrrrrrr......'];
  const B_BRAISE = { r: '#7c3420', R: '#b8602c', Y: '#eca454', o: '#8c4424', k: '#1c1014', w: B_SALT[5], m: '#8c3c2c', g: '#5c8448', y: '#e8b04c' };
  const b_fishDish = (q, x, y) => { b_plate(q, x, y, 24); P.rows(q, x - 11, y - 9, B_FISHD, B_BRAISE); };
  const b_hen = (q, x, y) => { b_plate(q, x, y, 20); P.rows(q, x - 8, y - 12, B_HEN, B_BRAISE); };
  const b_ricecake = (q, x, y) => { const pal = ['#8c7464', '#b8a088', '#dcc8a8', '#f4e6cc', '#fffaf0']; for (const [w, h, b] of [[18, 6, 0], [14, 5, 6], [10, 4, 11]]) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((j === 0 || j === h - 1) && (i === 0 || i === w - 1)) continue; b_dot(q, x - (w >> 1) + i, y - b - h + j, pick(pal, cl(0.8 - i / w * 0.4 - j / h * 0.24 + (j === 0 ? 0.2 : 0) + (N((x + i) * 0.5, y - b + j, 5) - 0.5) * 0.2, 0, 0.99), x + i, y + j)); } } rr(q, x - 2, y - 17, 5, 2, '#cc4438'); b_dot(q, x, y - 18, '#5c8448'); rr(q, x - 6, y - 4, 2, 2, '#cc4438'); rr(q, x, y - 4, 2, 2, '#cc4438'); rr(q, x + 5, y - 4, 2, 2, '#b03430'); for (const [a, b] of [[-4, -8], [2, -9]]) { b_dot(q, x + a, y + b, '#8c5040'); b_dot(q, x + a + 2, y + b + 1, '#b89c84'); } };
  const b_lampStand = (q, x, y) => { rr(q, x - 4, y - 1, 9, 1, '#5c3c20'); rr(q, x - 3, y - 2, 7, 1, '#b8863c'); rr(q, x - 1, y - 11, 3, 9, '#8c6028'); rr(q, x - 1, y - 11, 1, 9, '#e0b460'); rr(q, x - 2, y - 7, 5, 1, '#d8a850'); rr(q, x - 4, y - 13, 9, 2, '#a87834'); rr(q, x - 4, y - 13, 9, 1, '#f4d080'); rr(q, x - 2, y - 14, 5, 1, '#3c2018'); };
  // 往紙上的某一塊打光：f(x, y) 回傳 0～1 照到多少，分階加網點；c 光的顏色、k 多亮
  const b_shaft = (q, f, c, k = 1, y0 = 0, y1 = 180) => { const [cr, cg, cb] = P.hex(c).map((v) => v / 255), d = q.d; for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) { const p = (y * 320 + x) * 4; if (!d[p + 3]) continue; const a = f(x, y); if (a <= 0) continue; const m = Math.floor(a * 5 + b_bay(x, y) * 0.96) / 5 * k; if (m <= 0) continue; d[p] = Math.min(255, d[p] * (1 + m * cr) + 26 * m * cr); d[p + 1] = Math.min(255, d[p + 1] * (1 + m * cg) + 26 * m * cg); d[p + 2] = Math.min(255, d[p + 2] * (1 + m * cb) + 26 * m * cb); } };
  // 祠堂的格子窗：外面是黃黃的天，鹽已經積到半扇窗那麼高
  const b_hallWin = (q, x, y, w, h, seed) => {
    paint(q, x, y, x + w, y + h, (X, Y) => { const hh = h * 0.44 + N(X * 0.12, 1, seed) * 9 + (seed & 1 ? X - x : x + w - X) * 0.16, v = h - (Y - y); return v < hh ? pick(['#a87450', '#c89464', '#e4b880', '#f8e0b0', '#fff4d8'], cl(0.98 - (hh - v) * 0.05 + (N(X * 0.2, Y * 0.3, seed) - 0.5) * 0.3, 0, 0.99), X, Y) : pick(['#d08c3c', '#e4a850', '#f4c870', '#ffe4a4'], cl(0.3 + (Y - y) / h * 0.9 + (N(X * 0.06, Y * 0.2, seed + 2) - 0.5) * 0.4, 0, 0.99), X, Y); });
    const c = ['#2c1a18', '#4c3024', '#74503a']; for (let i = 5; i < w; i += 6) { rr(q, x + i, y, 1, h, c[1]); } for (let j = 5; j < h; j += 6) rr(q, x, y + j, w, 1, c[1]); rr(q, x + (w >> 1) - 1, y, 3, h, c[0]); rr(q, x + (w >> 1) - 1, y, 1, h, c[2]); rr(q, x - 2, y - 2, w + 4, 2, c[0]); rr(q, x - 2, y, 2, h, c[0]); rr(q, x + w, y, 2, h, c[0]); rr(q, x - 2, y - 2, w + 4, 1, c[2]); rr(q, x - 3, y + h, w + 6, 2, '#a87850'); rr(q, x - 3, y + h, w + 6, 1, '#e0b080'); for (let i = -2; i < w + 2; i++) if (N(i * 0.3, x, 3) > 0.34) { b_dot(q, x + i, y + h - 1, B_SALT[5]); if (N(i * 0.3, x, 3) > 0.6) b_dot(q, x + i, y + h - 2, B_SALT[4]); }
  };
  // 一捆一捆的爆竹：紅紙筒用金紙帶紮起來，一根引線翹在上面，從來沒有點過；n 幾根
  const b_crackers = (q, x, y, n, h, seed) => {
    const p = ['#f49878', '#d84c3a', '#ac2e2c', '#6c1a20'], w = n * 4; alpha(q, 0.44, () => { rr(q, x - 2, y, w + 4, 2, '#4c3c54'); rr(q, x - 5, y + 2, w, 1, '#4c3c54'); });
    for (const [row, oy] of [[1, -3], [0, 0]]) for (let i = 0; i < n - row; i++) { const X = x + i * 4 + row * 2, hh = h - R0(H(i, row, seed) * 2), T = y + oy - hh; for (let k = 0; k < 4; k++) rr(q, X + k, T, 1, hh, p[k]); rr(q, X + 1, T - 1, 2, 1, '#f8dcb0'); rr(q, X, T, 4, 1, '#e0a878'); b_dot(q, X + 1, T, '#3c1418'); if (!row) { const m = T + R0(hh * 0.42); rr(q, X, m, 4, 3, '#d8a040'); rr(q, X, m, 2, 3, '#fce098'); rr(q, X + 3, m, 1, 3, '#94642c'); } rr(q, X + 2, T - 3, 1, 2, '#c8b494'); b_dot(q, X + 3, T - 4, '#f0e0c0'); }
    for (let i = 0; i < w; i++) { const z = R0(N((x + i) * 0.3, 1, seed) * 4 - 1.6); for (let k = 0; k < z; k++) b_dot(q, x + i, y - h - 3 - k + 2, B_SALT[k === z - 1 ? 5 : 4]); }
  };
  // 一長串的爆竹：一條繩子兩邊紮滿小小的紅筒，底下一朵紅紙花
  const b_crackerRope = () => b_pic('crackerRope', 13, 92, (q) => { for (let j = 0; j < 84; j++) b_dot(q, 6, j, j % 2 ? '#e0b860' : '#a87434'); for (let k = 0; k < 20; k++) { const y = 2 + k * 4; for (const s of [-1, 1]) { const Y = y + (s > 0 ? 2 : 0), g5 = k % 5 === 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b_dot(q, 6 + s * (i + 1 + (j > 1 ? 0 : 0)), Y + j + (i >> 1), g5 ? ['#ffe49c', '#e0b050', '#94642c'][j] : ['#f0846c', '#c83c30', '#7c1f24'][j]); b_dot(q, 6 + s * 5, Y + 1 + 2, '#54181c'); if (H(k, s + 2, 5) > 0.6) b_dot(q, 6 + s * 2, Y, B_SALT[5]); } } P.rows(q, 2, 84, ['..rr.rr..', '.rRRrRRr.', 'rRRrYrRRr', '.rrYyYrr.', '..r.y.r..', '.r..y..r.', '....y....'], { r: '#8c2428', R: '#dc5844', Y: '#f4d080', y: '#b8843c' }); });
  // 蓋著紅布的長桌：桌上的碗盤、蒸籠、酒壺全埋在鹽底下，只剩下一個一個的形狀；前面一條長凳
  const b_feast = (q, x0, x1, y, seed) => {
    const w = x1 - x0, L = P.sheet((s) => {
      for (let i = 0, x = x0 + 6; x < x1 - 5; i++) { const k = (i + seed) % 4; if (k === 0) { for (const n of [0, 1, 2]) { rr(s, x - 5 + n, y - 3 - n * 4, 11 - n * 2, 4, n & 1 ? '#a87c4c' : '#c89c64'); rr(s, x - 5 + n, y - 3 - n * 4, 11 - n * 2, 1, '#e8c890'); rr(s, x + 4 - n, y - 3 - n * 4, 2, 4, '#7c5434'); } x += 16; } else if (k === 1) { b_plate(s, x, y + 1, 12); P.ball(s, x - 2, y - 2, 2, '#e8dcc4'); P.ball(s, x + 3, y - 2, 2, '#e8dcc4'); P.ball(s, x, y - 5, 2, '#f4ecd8'); x += 13; } else if (k === 2) { rr(s, x - 2, y - 9, 5, 9, '#5c7c8c'); rr(s, x - 2, y - 9, 1, 9, '#a0c0c8'); rr(s, x + 2, y - 8, 1, 8, '#34505c'); rr(s, x - 1, y - 11, 3, 2, '#b83c30'); x += 10; } else { rr(s, x - 1, y - 8, 3, 8, '#b83430'); rr(s, x - 1, y - 8, 1, 8, '#ec7c60'); rr(s, x, y - 10, 1, 2, '#3c1c18'); rr(s, x - 2, y - 1, 5, 1, '#b8863c'); x += 9; } }
      P.snowOn(s, B_SALT.slice(1), { x0, x1, y0: y - 18, y1: y + 2, d: 3, seed, keep: 0.1 });
    });
    for (let i = 0; i < w; i++) { const d = 11 + Math.sin(i * 0.42 + seed) * 1.2; for (let j = 0; j < d; j++) b_dot(q, x0 + i, y + 2 + j, j > d - 2 ? ((i & 1) ? '#e0b050' : '#94642c') : pick(['#5c141c', '#8c2428', '#b83a30', '#d8604a'], cl(0.5 + Math.sin(i * 0.42 + seed) * 0.28 - j * 0.015, 0, 0.99), x0 + i, y + 2 + j)); }
    for (const x of [x0 + 3, x1 - 6]) { rr(q, x, y + 13, 3, 4, '#5c3c30'); rr(q, x, y + 13, 1, 4, '#8c6048'); } for (let i = 0; i < w; i++) for (let j = 0; j < 4; j++) b_dot(q, x0 + i, y - 1 + j, pick(B_SALT, cl(0.94 - j * 0.16 - i / w * 0.1 + (N((x0 + i) * 0.16, j, seed) - 0.5) * 0.3, 0, 0.99), x0 + i, y + j)); b_crust(q, x0, x1, y + 2, seed + 2, 5); P.paste(q, L);
    for (let i = 2; i < w - 2; i++) if (N((x0 + i) * 0.1, 9, seed) > 0.5) for (let k = 0; k < (N((x0 + i) * 0.1, 9, seed) - 0.5) * 12; k++) b_dot(q, x0 + i, y - k, B_SALT[k > 1 ? 5 : 4]);
  };
  // 大鑼：銅的鑼面打得一圈一圈的，掛在木架子上，槌子還插在旁邊；架子和鑼的上緣都積著鹽
  const b_gong = (q, cx, cy, r) => {
    const a = r + 4, yb = cy + r + 4; for (const s of [-1, 1]) { P.post(q, cx + s * a - 2, cy - r - 6, yb, 4, '#8c3c34', { seed: cx + s }); rr(q, cx + s * a - 5, yb - 2, 10, 3, '#6c2c2c'); rr(q, cx + s * a - 5, yb - 2, 10, 1, '#c06850'); } P.planks(q, cx - a - 5, cy - r - 8, cx + a + 6, cy - r - 4, '#9c4438', { bw: 14, horiz: 1, seed: 3, eave: 0 }); for (const s of [-1, 1]) { rr(q, cx + s * (a + 5) - 1, cy - r - 10, 3, 3, '#e0b050'); for (let k = 0; k < 6; k++) b_dot(q, cx + s * (4 + k * 0.5), cy - r - 4 + k, '#d8b880'); }
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; const l = (-i - j) / (d + 1) / 1.5; let t; if (d > r - 2.4) t = 0.42 + l * 0.46; else if (d < r * 0.26) t = 0.72 + l * (d / (r * 0.26)) * 0.3; else t = 0.5 - l * 0.1 + Math.sin(d * 1.9) * 0.14 + (N(Math.atan2(j, i) * 9, d * 0.6, 5) - 0.5) * 0.24 + (i + j < -r * 0.5 && i + j > -r * 0.9 ? 0.16 : 0); if (N((cx + i) * 0.16, (cy + j) * 0.16, 9) > 0.72) t -= 0.16; b_dot(q, cx + i, cy + j, pick(['#4c2c1c', '#7c5024', '#a87830', '#d0a040', '#f0cc74', '#fff0b4'], cl(t, 0, 0.99), cx + i, cy + j)); }
    for (let k = 0; k < 20; k++) { b_dot(q, cx + a + 3 + k * 0.16, yb - 24 + k, '#a87c50'); } P.ball(q, cx + a + 3, yb - 26, 3, '#b83c34'); b_dusted(q, cx - a - 7, cy - r - 12, cx + a + 8, cy - r + 3, { d: 3, keep: 0.16, seed: 5 });
  };
  // 村口：兩根柱子一道橫樑，掛著一塊小匾；年獸每次走到這條線就回頭
  const b_villageGate = (q, x0, x1, y) => { for (const x of [x0, x1 - 5]) { P.post(q, x, y - 36, y, 5, '#7c5444', { seed: x }); rr(q, x - 2, y - 3, 9, 4, '#9c8a84'); rr(q, x - 2, y - 3, 9, 1, '#e0ccb0'); rr(q, x, y - 22, 5, 10, '#b03c34'); rr(q, x, y - 22, 1, 10, '#dc6c54'); for (const k of [0, 5]) b_han(q, x + 1, y - 21 + k, H(k, x, 3), '#2c1014'); } P.planks(q, x0 - 5, y - 32, x1 + 5, y - 29, '#8c5c48', { bw: 15, horiz: 1, seed: 4, eave: 0 }); P.planks(q, x0 - 7, y - 38, x1 + 7, y - 34, '#8c5c48', { bw: 15, horiz: 1, seed: 5, eave: 0 }); const m = (x0 + x1) >> 1; rr(q, m - 9, y - 36, 19, 8, '#b8863c'); rr(q, m - 8, y - 35, 17, 6, '#2c1620'); [0.55, 0.15, 0.65].forEach((n, k) => b_han(q, m - 6 + k * 5, y - 34, n, '#e8bc64')); P.tiles(q, x0 - 9, x1 + 9, y - 47, y - 38, '#6c5a58', { snow: B_SNO, inset: 7, curl: 2, seed: 5 }); };
  // 年獸走路的影子：獅子一樣的大頭、一圈炸開的鬃毛、一根往前彎的角、火一樣的尾巴，脖子底下掛著銅鈴；太陽在後面，只有邊邊是亮的。s 大小、f 第幾步（0～7），(27, 35) 是腳底中間
  const b_nianShade = (s, f) => b_pic('nianShade' + s + '_' + f, Math.ceil(57 * s), Math.ceil(37 * s), (q) => {
    const a = f / 8 * TAU, MX = 10, MY = -17, E = [[-1, -12.6, 11, 5.6], [8, -13, 7, 6.6], [-9, -13.2, 6, 6], [17, -17, 6.2, 5.6], [22.4, -14.4, 4, 3.2], [20.6, -12, 3.2, 1.9]], C = [[17, -22, 1.9, 20.6, -26.4, 1.4], [20.6, -26.4, 1.4, 25.4, -32, 0.5]], T = [[-13, -11, -12, -18, -24, -27], [-14, -10, -13, -16, -27, -19], [-11, -16, -8, -18.6, -17.4, -31], [12, -21, 15, -22, 11.6, -27]];
    for (let k = 0; k < 13; k++) { const u = 0.9 + k * 0.33, r0 = 7, l = 12.4 + (k & 1) * 2.6 + H(k, 1, 7) * 1.6; T.push([MX + Math.cos(u - 0.26) * r0, MY - Math.sin(u - 0.26) * r0, MX + Math.cos(u + 0.26) * r0, MY - Math.sin(u + 0.26) * r0, MX + Math.cos(u) * l, MY - Math.sin(u) * l]); } E.push([MX, MY, 8.6, 8.4]);
    for (const [hx, ph] of [[-10, 0], [6, Math.PI * 0.5], [-7.4, Math.PI], [9, Math.PI * 1.5]]) { const sw = Math.sin(a + ph) * 5, up = Math.max(0, Math.cos(a + ph)) * 2.6; C.push([hx, -10, 2.8, hx + sw * 0.4 + 0.8, -5.4, 2], [hx + sw * 0.4 + 0.8, -5.4, 2, hx + sw, -1.7 - up, 1.7], [hx + sw, -1.4 - up, 1.5, hx + sw + 2, -1.1 - up, 1.2]); }
    const hit = (x, y) => { for (const [cx, cy, rx, ry] of E) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) return true; for (const [x0, y0, r0, x1, y1, r1] of C) { const dx = x1 - x0, dy = y1 - y0, u = cl(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)); if (Math.hypot(x - x0 - dx * u, y - y0 - dy * u) < r0 + (r1 - r0) * u) return true; } for (const [ax, ay, bx, by, cx, cy] of T) { const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by), d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy), d3 = (x - ax) * (cy - ay) - (cx - ax) * (y - ay); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true; } return false; };
    for (let j = 0; j < 37 * s; j++) for (let i = 0; i < 57 * s; i++) { const x = (i + 0.5) / s - 27, y = (j + 0.5) / s - 36; if (!hit(x, y)) continue; const top = !hit(x + 0.4, y - 1.2 / s), d = Math.hypot(x - MX, y - MY), u = Math.atan2(y - MY, x - MX), face = Math.hypot((x - 18) / 7, (y + 16) / 6) < 1; let t; if (top) t = 0.9; else if (d < 15 && !face && y < -6) t = 0.5 + Math.sin(u * 13 + d * 0.5) * 0.16 - d * 0.008; else if (y > -8) t = 0.1; else t = face ? 0.34 : 0.26 + (N(x * 0.4, y * 0.3, 5) - 0.5) * 0.16; b_dot(q, i, j, pick(['#341e2e', '#4a2632', '#662e32', '#8c4434', '#c07c50'], cl(t, 0, 0.99), i, j)); }
    for (const [x, y] of [[13, -7.6], [10.4, -7], [15.4, -8.8]]) { const X = (x + 27) * s, Y = (y + 36) * s; b_dot(q, X, Y, '#f0c868'); b_dot(q, X, Y + 1, '#94642c'); } b_dot(q, (20 + 27) * s, (-18 + 36) * s, '#f8e0a0');
  });
  // 紅燈籠：沒有點的時候紙曬得發白、破了一個洞看得到竹骨，頂上積著一點鹽；lit 是過完年點起來了。(x, y) 上緣中間
  const b_festRed = (q, x, y, r, h, seed, hole = 1, lit) => {
    const pal = lit ? ['#a82c1c', '#d84c20', '#f47c30', '#ffb050', '#ffdc90', '#fff8d8'] : ['#40141c', '#6c2024', '#983028', '#bc4c38', '#d87858', '#f0ac88'];
    for (let j = 0; j < h; j++) { const v = (j + 0.5 - h / 2) / (h / 2), e = R0(r * Math.sqrt(1 - Math.pow(Math.abs(v), 2.6) * 0.66)); for (let i = -e; i <= e; i++) { const u = i / (r + 0.5), rib = Math.abs(i) === R0(e * 0.55) || Math.abs(i) === e; let t = lit ? 1 - Math.hypot(u, v - 0.1) * 0.7 : 0.68 - u * 0.34 - v * 0.24 + (N((x + i) * 0.5, j * 0.3, seed) - 0.5) * 0.3; if (rib) t -= 0.2; if (j % 3 === 2) t -= 0.08; if (hole && !lit && Math.hypot((i - r * 0.36) / 2.2, (j - h * 0.62) / 1.8) < 1) { b_dot(q, x + i, y + j, rib || j % 3 === 2 ? '#a88454' : '#2c1014'); continue; } b_dot(q, x + i, y + j, pick(pal, cl(t, 0, 0.99), x + i, y + j)); } }
    const e = Math.max(1, R0(r * 0.5)); rr(q, x - e, y + h, e * 2 + 1, 1, '#8c6430'); rr(q, x - e, y - 1, e * 2 + 1, 1, '#c89848'); rr(q, x - e, y - 2, e * 2, 1, lit ? '#f4d080' : B_SALT[5]); if (!lit) for (let i = -r + 1; i < r; i++) if (Math.abs(i) > e && N(i * 0.5, seed, 7) > 0.34) b_dot(q, x + i, y + 1, B_SALT[5]);
  };
  // 刻滿名字的牆：土牆上一直排一直排的字，名字下面是哪一年；舊的磨淡了，越靠右邊越新，最邊上那一個旁邊還有用指甲補的一行小字
  const B_MUD = ['#3c2a28', '#5c4236', '#7e5e46', '#a07c58', '#c09c70', '#dcc090'];
  const b_nameWall = (q, x0, y0, x1, y1, seed) => {
    paint(q, x0, y0, x1, y1, (x, y) => { const v = (y - y0) / (y1 - y0); return pick(B_MUD, cl(0.68 - v * 0.14 - (x > x1 - 3 ? 0.2 : 0) + (x === x0 ? 0.16 : 0) - (y < y0 + 3 ? 0.26 : 0) + (N(x * 0.06, y * 0.1, seed) - 0.5) * 0.3 + (N(x * 0.5, y * 0.5, seed + 1) - 0.5) * 0.14, 0, 0.99), x, y); });
    for (let k = 0, x = x0 + 3; x < x1 - 6; k++, x += 5) { const u = (x - x0) / (x1 - x0), old = u < 0.4 && H(k, 1, seed) > 0.3, c = u > 0.86 ? '#26141a' : old ? '#705240' : u > 0.6 ? '#3c2824' : '#503830', l = old ? null : '#d8bc8c', n = H(k, 2, seed) > 0.24 ? 3 : 2; let y = y0 + 5 + R0(H(k, 3, seed) * 2); for (let m = 0; m < n; m++, y += 5) b_han(q, x, y, H(k, m + 5, seed), c, l); y += 1; for (let m = 0; m < 2 && y < y1 - 2; m++, y += 2) { b_dot(q, x + (m & 1), y, c); b_dot(q, x + 2, y, c); } }
    for (let y = y0 + 6; y < y0 + 21; y += 2) b_dot(q, x1 - 4 + ((y >> 1) & 1), y, '#e8d0a0');
    for (const [a, b] of [[0.3, 7], [0.62, 10]]) { let x = x0 + (x1 - x0) * a, y = y1; for (let k = 0; k < b; k++) { b_dot(q, x, y - k, '#3c2a28'); if (H(k, a * 10, 3) > 0.5) x += H(k, 1, 5) > 0.5 ? 1 : -1; } }
    rr(q, x0 - 2, y0 - 1, x1 - x0 + 4, 2, '#4a342c'); rr(q, x0 - 3, y0 - 3, x1 - x0 + 6, 2, '#8c6a50'); rr(q, x0 - 3, y0 - 3, x1 - x0 + 6, 1, '#b8926a'); for (let x = x0 - 4; x < x1 + 4; x++) { const h = 1 + N(x * 0.13, 3, seed) * 4; for (let k = 0; k < h; k++) b_dot(q, x, y0 - 3 - k, pick(B_SALT, 0.96 - (h - k < 1.2 ? 0 : 0.14) - (x - x0) / 700, x, k)); } b_crust(q, x0 - 3, x1 + 3, y0 - 1, seed, 2);
  };
  // 乾海底上的舊漁船：歪著擱在鹽地上，桅杆斜斜的，帆剩下幾條破布
  const b_deadBoat = (q, x, y, pal, sail) => {
    for (let i = -17; i <= 15; i++) { const u = i / 17, top = y - 7 - Math.pow(Math.abs(u), 2.4) * 5 + i * 0.12, bot = y - Math.pow(Math.abs(u), 3) * 6; for (let Y = R0(top); Y < bot; Y++) { const row = Y - R0(top); b_dot(q, x + i, Y, row === 0 ? pal[4] : pick(pal, 0.6 - row * 0.05 - u * 0.1 - ((row % 3) === 2 ? 0.2 : 0) + (H(x + i >> 1, Y, 3) - 0.5) * 0.2, x + i, Y)); } }
    P.tube(q, [[x - 1, y - 6], [x + 6, y - 32]], () => 0.9, (t) => pal[t > 0.5 ? 1 : 3]); P.tube(q, [[x - 5, y - 21], [x + 14, y - 27]], () => 0.6, () => pal[2]); for (let k = 0; k < 4; k++) { const a = x - 3 + k * 4.6, l = 5 + H(k, 1, 8) * 9; for (let j = 0; j < l; j++) rr(q, a + Math.sin(j * 0.4 + k) * 0.8 + j * 0.1, y - 21 - k * 1.4 + j, 3 - (j > l - 3 ? 1 : 0), 1, sail[(j + k) % 3]); }
  };
  // 鏟鹽的木鏟：插在鹽堆上
  const b_shovel = (q, x, y, h, lean) => { for (let k = 0; k < h; k++) { const X = x + lean * k / h; b_dot(q, X, y - k, '#a87c50'); b_dot(q, X + 1, y - k, '#5c3c28'); } rr(q, x + lean - 2, y - h - 1, 6, 1, '#c89c68'); rr(q, x + lean - 2, y - h, 6, 1, '#5c3c28'); rr(q, x - 2, y - 2, 6, 5, '#7c5636'); rr(q, x - 2, y - 2, 1, 5, '#b08458'); rr(q, x - 2, y + 1, 6, 2, B_SALT[4]); };
  // 只堆了一半的鹽人：一大一小兩團，兩顆豆子當眼睛，沒有手也沒有鼻子；旁邊是一排小小的鞋印
  const b_saltMan = (q, x, y) => {
    P.shadow(q, x + 3, y, 12, 2.6, 0.5, '#4c3c54'); const ball = (X, Y, r, ry, sd) => { for (let j = -ry; j <= ry; j++) for (let i = -r; i <= r; i++) { const d = i * i / (r * r + r * 0.5) + j * j / (ry * ry + ry * 0.5); if (d > 1) continue; const t = 0.72 - (i / r) * 0.34 - (j / ry) * 0.26 - (d > 0.78 && i + j > 0 ? 0.24 : 0) + (N((X + i) * 0.4, (Y + j) * 0.4, sd) - 0.5) * 0.3; b_dot(q, X + i, Y + j, pick(B_SALT, cl(t, 0, 0.99), X + i, Y + j)); } };
    ball(x, y - 7, 9, 7, 3); for (const [a, b] of [[-6, -4], [3, -6], [-2, -3]]) { rr(q, x + a, y + b, 3, 1, B_SALT[2]); rr(q, x + a, y + b + 1, 3, 1, B_SALT[5]); } rr(q, x - 5, y - 13, 9, 1, B_SALT[1]); rr(q, x - 4, y - 12, 8, 1, B_SALT[2]); ball(x - 1, y - 18, 6, 5, 5); b_dot(q, x - 4, y - 19, '#1c1014'); b_dot(q, x, y - 19, '#1c1014'); b_dot(q, x - 4, y - 18, '#54343c'); b_dot(q, x, y - 18, '#54343c'); for (const [a, b, r] of [[14, 0, 2], [17, 2, 1], [-13, 1, 1]]) { rr(q, x + a, y + b - r, r * 2, r, B_SALT[4]); rr(q, x + a, y + b, r * 2, 1, B_SALT[1]); }
  };
  // 魚骨頭和貝殼：海還在的時候留下來的
  const b_fishbone = (q, x, y, f) => P.rows(q, x, y, ['...........w..', 'w..w.w.w..www.', 'ww.wwwwwwwwkww', 'w..w.w.w..www.', '...a.a.a...a..'], { w: '#fff8e4', a: B_SALT[1], k: '#54404c' }, f);
  const b_shell = (q, x, y, c) => P.rows(q, x, y, ['.aba.', 'abcba', 'bcbcb', '.bbb.'], { a: sh(c, 0.4), b: c, c: sh(c, -0.3) });
  const b_yearDone = () => !!(G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses.nianbeast);   // 年獸走過那條線、年過完了沒有
  FLOOR_ART.hh1 = (g, R) => {
    const SX = 204, SY = 38, done = b_yearDone(); b_dustSky(g, 142, SX, SY); P.range(g, 105, 24, { seed: 19, n: 7, c: '#a8805a', lit: '#dcb482', dark: '#7c5a48', mist: '#eecb90', snow: '#f8ecd0', haze: 0.56, foot: 0.7 });
    // 太陽在後面，房子、牆、柱子的影子都往前面倒
    const shade = (x, y) => { const d = y - 141; if (d < 0) return 0; const e = (N(x * 0.12, y * 0.2, 3) - 0.5) * 3; let k = 0; if (d < 15 + e && (x < 90 - d * 0.9 || x > 236 + d * 0.4)) k = 1; if (d < 9 + e && x > 124 - d * 0.5 && x < 202 - d * 0.1) k = 1; for (const [px, dx] of [[105, -0.95], [217, 0.12]]) { const q = y - 148; if (q >= 0 && q < 22 && Math.abs(x - px - dx * q) < 1.6 + q * 0.03) k = 1; } return -0.24 * k; };
    const flat = P.sheet((q) => b_saltFloor(q, (x) => 103 + N(x * 0.05, 1, 4) * 2, { hz: 84, seed: 7, tone: (x, y) => 0.06 - 0.1 * cl((y - 128) / 16) + shade(x, y) })); P.paste(g, flat);
    b_deadBoat(g, 160, 107, ['#4c3430', '#6c4c3e', '#8c6a50', '#ac8a66', '#d0b084'], ['#c8a880', '#e0c8a0', '#a88864']); P.haze(g, 86, 112, '#f0d098', 0.4, { seed: 2 });
    const back = P.sheet((q) => { b_saltHouse(q, 97, 139, 120, { h: 29, rf: 15, seed: 3, sm: 1, wall: '#a88464', open: done }); b_saltHouse(q, 181, 225, 120, { h: 30, rf: 15, seed: 4, sm: 1, wall: '#a07c60', open: done }); b_bank(q, 88, 112, (x) => 108 + (x - 88) * 0.3 + N(x * 0.2, 1, 3) * 3, () => 123, { seed: 5, lip: 3 }); b_bank(q, 124, 146, (x) => 110 + Math.abs(x - 130) * 0.4, () => 122, { seed: 6, lip: 3 }); b_bank(q, 172, 196, (x) => 112 - (x - 172) * 0.16 + N(x * 0.2, 1, 5) * 3, () => 122, { seed: 7, lip: 3 }); b_bank(q, 210, 240, (x) => 106 + N(x * 0.2, 1, 6) * 4, () => 124, { seed: 8, lip: 3, sun: -1 }); }); P.paste(g, back); P.haze(g, 84, 124, '#eecb90', 0.36, { seed: 12 });
    // 兩邊的房子：鹽積得比窗戶還高，只挖得出門口和中間這一條路
    const front = P.sheet((q) => {
      b_saltHouse(q, 6, 84, 141, { h: 54, rf: 26, seed: 5, warm: 2, open: done }); b_saltHouse(q, 238, 318, 141, { h: 56, rf: 28, seed: 6, wall: '#a8805e', eye: 0, open: done });
      b_bank(q, 0, 27, (x) => 97 + x * 0.3 + (x > 19 ? (x - 19) * 2.6 : 0) + N(x * 0.16, 2, 3) * 4, (x) => 152 - x * 0.28, { seed: 11 });
      b_bank(q, 64, 102, (x) => 118 - Math.sin(cl((x - 64) / 26) * 2.2) * 9 + (x < 68 ? (68 - x) * 4 : 0) + (x > 88 ? (x - 88) * 1.5 : 0) + N(x * 0.16, 2, 4) * 4, (x) => 144 + cl((x - 64) / 20) * 6, { seed: 12 });
      b_bank(q, 218, 266, (x) => 121 - Math.sin(cl((x - 216) / 24) * 2.4) * 9 + (x > 240 ? 5 : 0) + N(x * 0.16, 2, 5) * 4 + (x > 260 ? (x - 260) * 5 : 0), (x) => 150 - cl((x - 240) / 24) * 6, { seed: 13, sun: -1 });
      b_bank(q, 296, 320, (x) => 95 + (x < 303 ? (303 - x) * 4 : 0) + N(x * 0.16, 2, 6) * 4, (x) => 143 + (x - 296) * 0.36, { seed: 14, sun: -1 });
    }); P.paste(g, front);
    // 村口的矮牆：刻滿出門的人的名字，一個都沒有劃掉
    const wall = P.sheet((q) => { b_nameWall(q, 126, 112, 199, 142, 31); b_saltCone(q, [[121, 144, 9, 6], [203, 144, 8, 5], [146, 144, 6, 3], [182, 144, 7, 3]], 4); }); P.paste(g, wall);
    // 掛燈籠的柱子：燈籠一直沒有點（燈籠在 live 裡，會被風吹得晃來晃去）
    const post = P.sheet((q) => { for (const [x, y] of [[104, 148], [216, 146]]) { P.post(q, x - 1, y - 48, y, 4, '#7c5640', { seed: x }); for (const k of [20, 18]) rr(q, x - 2, y - k, 6, 1, '#d8bc88'); P.planks(q, x - 8, y - 46, x + 13, y - 43, '#7c5640', { bw: 9, horiz: 1, seed: x, eave: 0 }); for (let k = 0; k < 6; k++) { b_dot(q, x + 3 + k, y - 38 - k, '#94684a'); b_dot(q, x + 3 + k, y - 37 - k, '#4c3228'); } b_dusted(q, x - 9, y - 50, x + 14, y - 40, { d: 2, keep: 0.24, seed: x }); b_saltCone(q, [[x + 1, y + 2, 9, 7]], x); } }); P.paste(g, post);
    const prints = P.sheet((q) => { for (const [x, y, s, dx, dy] of [[148, 175, 1.5, 3, -2], [172, 171, 1.4, 3, -2], [164, 161, 1.2, 3, -2], [188, 157, 1.1, 3, -2], [184, 149, 0.9, 3, -2], [204, 148, 0.85, 3, -1]]) b_nianPaw(q, x, y, s, dx, dy); }); P.paste(g, prints);   // 比臉盆還大的腳印，往廣場去
    b_fishbone(g, 118, 168); b_shell(g, 62, 172, '#c8887c'); b_shell(g, 206, 171, '#c0a890'); b_shell(g, 282, 158, '#b88c8c');
    const near = P.sheet((q) => { b_saltMan(q, 235, 156); b_shovel(q, 92, 136, 26, 4); for (let i = 0; i < 5; i++) b_dent(q, 250 + i * 4, 153 - i * 2.4 + (i & 1) * 2, 1.4, 0.8); }); P.paste(g, near);
    return { L: [], fx: ['dust'] };
  };
  live('hh1', (g, t) => {
    for (const [x, y, s] of [[112, 105, 1], [224, 103, 2]]) { const a = Math.sin(t * 1.3 + s * 2) * 1.4 + Math.sin(t * 3.1 + s) * 0.5, lit = b_yearDone(), c = b_pic('hhLamp' + s + lit, 13, 20, (q) => { b_festRed(q, 6, 4, 5, 11, s * 7, s === 2, lit); rr(q, 6, 16, 1, 1, '#c89848'); }); rr(g, x, y - 3, 1, 3, '#3c2420'); g.drawImage(c, R0(x - 6 + a), y - 2); for (let k = 0; k < 5; k++) rr(g, x + a + k * 0.3 * (1 + Math.sin(t * 2.3 + s)), y + 15 + k, 1, 1, k % 2 ? '#8c2c28' : '#c84c3c'); }
    // 窗簾後面偷看的眼睛：看一看，眨一眨，躲起來
    const p = (t + 2) % 11; if (p < 8) { const k = p < 0.4 ? 1 - p / 0.4 : p > 7.6 ? (p - 7.6) / 0.4 : 0, x = R0(246 + k * 5), bl = (p % 2.7) > 2.55, d = p > 3 && p < 5 ? 1 : 0; for (const e of [0, 3]) if (x + e < 251) { if (bl) rr(g, x + e, 104, 2, 1, '#6c4c40'); else { rr(g, x + e, 103, 2, 2, '#f8f0dc'); b_dot(g, x + e + d, 104, '#1c1014'); } } }
    b_skim(g, t, 26, 126, 166); b_spray(g, t, [[84, 62, 40], [318, 58, 30], [139, 78, 26], [225, 75, 24], [92, 112, 30], [246, 114, 26], [199, 108, 22]]); b_gusts(g, t, [[6, 40, 0, 0.5, 20], [44, 58, 1, 0.55, 260], [78, 66, 2, 0.62, 130], [102, 84, 3, 0.7, 400], [136, 92, 0, 0.55, 300]]);
  });
  // 樑上的臘味：[x, y, 哪一種, 花紋]；最低的那一塊在 live 裡，會慢慢地晃
  const B_MEATS = [[5, 36, 2, 4], [17, 35, 0, 5], [28, 36, 1, 9], [50, 36, 3, 7], [62, 35, 0, 8], [74, 36, 4, 11], [86, 35, 1, 5], [237, 35, 1, 3], [249, 36, 2, 6], [262, 35, 0, 10], [274, 36, 3, 4], [307, 35, 0, 7], [317, 36, 1, 2]], B_BEAMLIT = { amb: '#a4949c', sat: 0.96, lamps: [[109, 86, 52, 0.6, '#ffc070'], [213, 86, 52, 0.6, '#ffc070'], [64, 60, 60, 0.5, '#ffe09c'], [256, 60, 60, 0.5, '#ffe09c'], [160, 20, 50, 0.3, '#ffc070']] };
  FLOOR_ART.hh2 = (g, R) => {
    // 祠堂裡面：供桌上的年菜擺得好好的，樑上掛滿了臘肉；沒有回來的人的碗筷，一副一副用紅布包著
    const lp = '#ffc070', day = '#ffe09c';
    const wall = P.sheet((q) => {
      P.planks(q, 0, 0, 320, 142, '#6c4e3a', { bw: 12, seed: 5, eave: 0 }); for (const y of [64, 108]) { P.planks(q, 0, y, 102, y + 4, '#5c4030', { bw: 30, horiz: 1, seed: y, eave: 0 }); P.planks(q, 220, y, 320, y + 4, '#5c4030', { bw: 30, horiz: 1, seed: y + 1, eave: 0 }); }
      for (const x of [47, 235]) { rr(q, x - 3, 69, 44, 38, '#3c2820'); rr(q, x - 3, 69, 44, 1, '#94684a'); rr(q, x - 3, 69, 1, 38, '#94684a'); }
      // 神龕：黑漆的格子，一階一階往上，掛著收起來的幔子
      rr(q, 101, 17, 120, 92, '#2c1418'); paint(q, 101, 17, 220, 108, (x, y) => pick(['#1c0c14', '#34161c', '#4c2024', '#643028'], 0.24 + (y - 17) / 91 * 0.36 + (N(x * 0.1, y * 0.2, 4) - 0.5) * 0.3, x, y));
      for (let r = 2; r >= 0; r--) { const a = 160 - 64 + r * 13, w = 128 - r * 26, y = 91 - r * 19; rr(q, a, y, w, 4, '#6c2c28'); rr(q, a, y, w, 1, '#e0b460'); rr(q, a, y + 3, w, 1, '#341418'); for (let x = a + 2; x < a + w - 3; x += 6) { rr(q, x, y + 1, 4, 2, '#8c3c30'); b_dot(q, x + 1, y + 1, '#d8a850'); } const n = 9 - r * 2; for (let i = 0; i < n; i++) b_tablet(q, R0(160 + (i - (n - 1) / 2) * 13), y, i + r * 9); }
      for (const s of [-1, 1]) for (let j = 0; j < 78; j++) { const v = j / 78, w = v < 0.64 ? 17 - Math.sin(v / 0.64 * 1.5) * 9 : 8 + (v - 0.64) * 16; for (let i = 0; i < w; i++) { const X = s < 0 ? 101 + i : 219 - i, tie = Math.abs(v - 0.64) < 0.025; b_dot(q, X, 27 + j, tie ? '#e0b460' : pick(['#4c1420', '#74222a', '#9c3430', '#bc5040'], cl(0.5 + Math.sin(i * 1.3 + v * 2 + (v > 0.64 ? i * 0.3 : 0)) * 0.32 - v * 0.1, 0, 0.99), X, j)); } }
      rr(q, 101, 17, 120, 11, '#54201f'); rr(q, 101, 17, 120, 1, '#b8863c'); rr(q, 101, 27, 120, 1, '#e0b460'); for (let x = 103; x < 219; x += 9) { P.rows(q, x, 19, ['.gGg.g..', 'g..gGg.g', 'gG.g..gG', '.gGg.gG.', '..g.gg..', 'g.Gg.g.g'], { g: '#9c6c34', G: '#e0b460' }); } for (let x = 102; x < 219; x += 2) { rr(q, x, 28, 1, 3 + ((x >> 1) % 3), x % 4 ? '#b8863c' : '#7c5028'); }
    });
    P.nightfall(wall, { amb: '#8c7c84', sat: 0.86, lamps: [[109, 86, 46, 0.62, lp], [213, 86, 46, 0.62, lp], [160, 70, 62, 0.34, lp], [66, 88, 40, 0.3, day], [254, 88, 40, 0.3, day]] }); P.paste(g, wall);
    // 兩邊的格子窗：外面是黃黃的天，鹽積在窗台上
    const win = P.sheet((q) => { b_hallWin(q, 47, 72, 37, 32, 4); b_hallWin(q, 236, 72, 37, 32, 7); }); P.paste(g, win);
    // 柱子、大樑、掛滿樑的臘味
    const beam = P.sheet((q) => {
      for (const x of [34, 92, 220, 278]) { P.column(q, x, 0, 143, 9, '#8c3434'); rr(q, x - 2, 139, 13, 4, '#8c7c6c'); rr(q, x - 2, 139, 13, 1, '#c8b494'); } b_bigCouplet(q, 91, 36, [0, 3, 2, 4, 1, 5], 3); b_bigCouplet(q, 219, 36, [4, 1, 0, 5, 2, 3], 4);
      P.planks(q, 0, 7, 320, 17, '#6c3c34', { bw: 64, horiz: 1, seed: 9, eave: 0 }); rr(q, 0, 7, 320, 1, '#a8705c'); rr(q, 0, 16, 320, 1, '#2c141c'); b_dusted(q, 0, 0, 320, 10, { d: 2, keep: 0.42, seed: 6 }); rr(q, 128, 19, 65, 16, '#8c5c28'); rr(q, 129, 20, 63, 14, '#2c1620'); rr(q, 128, 19, 65, 1, '#f0cc7c'); rr(q, 128, 34, 65, 1, '#54301c'); for (const [k, x] of [[2, 134], [0, 149], [4, 164], [1, 179]]) b_yearWord(q, x, 23, k, '#e8bc64', '#6c3c24'); for (let i = 0; i < 65; i++) if (N(i * 0.14, 2, 8) > 0.4) b_dot(q, 128 + i, 18, B_SALT[5]);
      for (const [a, b] of [[0, 90], [230, 320]]) { rr(q, a, 22, b - a, 2, '#a87c50'); rr(q, a, 22, b - a, 1, '#d8b080'); for (let x = a + 6; x < b; x += 26) { rr(q, x, 16, 1, 7, '#b89868'); } }
      for (const [x, y, k, s] of B_MEATS) b_meat(q, x, y, k, s, { str: y - 23 });
    }); P.nightfall(beam, B_BEAMLIT); P.paste(g, beam);
    // 石板地：門縫照進來一道光，跟著光吹進來一道鹽
    const ray = (x, y) => { const c = 161 + (y - 142) * 0.3, w = 5 + (y - 142) * 0.24, d = Math.abs(x - c) / w; return d > 1 ? 0 : cl((1 - d) * 2.4) * (0.7 + (y - 142) / 38 * 0.3); };
    const floor = P.sheet((q) => { P.slabs(q, 140, '#8c7868', { seed: 12, hz: 92, crack: 0.3 }); paint(q, 120, 142, 236, 180, (x, y) => { const c = 161 + (y - 142) * 0.3, w = 7 + (y - 142) * 0.56, d = Math.abs(x - c) / w, n = N((x - y * 0.3) * 0.3, y * 0.07, 8) * 0.7 + N(x * 0.1, y * 0.24, 9) * 0.5; return d < 0.24 + n * 0.9 + (b_bay(x, y) - 0.5) * 0.3 ? pick(B_SALT, cl(0.74 - d * 0.24 + (n - 0.6) * 0.6, 0, 0.99), x, y) : null; }); alpha(q, 0.5, () => { rr(q, 74, 141, 174, 3, '#2c1a24'); rr(q, 84, 144, 154, 1, '#2c1a24'); }); });
    P.nightfall(floor, { amb: '#8c8088', sat: 0.86, y0: 136, lamps: [[160, 150, 110, 0.34, lp]] }); b_shaft(floor, ray, day, 0.62, 140); P.paste(g, floor);
    // 供桌
    const altar = P.sheet((q) => {
      P.planks(q, 80, 112, 242, 142, '#7c3830', { bw: 27, seed: 8 }); for (let i = 0; i < 6; i++) { const x = 83 + i * 27; rr(q, x, 117, 21, 19, '#4c1c20'); rr(q, x, 117, 21, 1, '#9c6c34'); rr(q, x, 135, 21, 1, '#d8a850'); rr(q, x, 117, 1, 19, '#9c6c34'); rr(q, x + 20, 117, 1, 19, '#6c4424'); P.rows(q, x + 6, 122, ['..gGg..', '.g...g.', 'gG.g.Gg', '.g...g.', '..gGg..', '.g.g.g.'], { g: '#9c6c34', G: '#e0b460' }); }
      paint(q, 120, 112, 202, 139, (x, y) => { const u = x - 120, v = y - 112, hem = 24 + Math.sin(u * 0.38) * 1.4; if (v > hem) return null; if (v > hem - 2) return (x & 1) ? '#f0cc7c' : '#a87434'; if (v === 3 || Math.abs(v - hem + 5) < 0.6) return '#d8a850'; return pick(['#5c141c', '#8c2428', '#b43830', '#d8604a'], cl(0.5 + Math.sin(u * 0.38 + v * 0.03) * 0.3 - v * 0.006, 0, 0.99), x, y); }); for (const [x, k] of [[133, 0], [157, 1], [182, 2]]) { for (let a = 0; a < 24; a++) b_dot(q, x + 3 + Math.cos(a / 24 * TAU) * 7, 124 + Math.sin(a / 24 * TAU) * 7, '#e0b460'); b_yearWord(q, x, 121, k, '#f4d484'); }
      rr(q, 72, 107, 178, 5, '#9c5040'); rr(q, 72, 107, 178, 1, '#f0b890'); rr(q, 72, 111, 178, 1, '#4c1c20'); for (const x of [74, 246]) { rr(q, x - 2, 104, 5, 3, '#9c5040'); rr(q, x - 2, 104, 5, 1, '#f0b890'); } b_crust(q, 72, 250, 109, 14, 7); for (let i = 0; i < 176; i++) if (N(i * 0.14, 3, 9) > 0.46) b_dot(q, 73 + i, 107, B_SALT[5]);
      b_wrapBowl(q, 82, 107, 0); b_wrapBowl(q, 97, 107, 1); b_wrapBowl(q, 226, 107, 0); b_wrapBowl(q, 241, 107, 1); b_ricecake(q, 124, 107); b_fishDish(q, 142, 107); b_hen(q, 181, 107); P.pyramid(q, 199, 107, 3, 2, ['#e08c38', '#d87830'], {}); b_lampStand(q, 109, 107); b_lampStand(q, 213, 107);
      P.ding(q, 162, 107, 15, 12, '#a88848', {}); for (const [a, h] of [[-3, 11], [0, 13], [3, 11]]) { rr(q, 162 + a, 95 - h, 1, h, '#8c4c34'); b_dot(q, 162 + a, 95 - h, '#ffb060'); }
      for (const [a, b] of [[88, 138], [188, 238]]) { P.bench(q, a, 150, b - a, 7, '#7c4a34', { d: 4, leg: 7 }); for (let i = 0; i < 4; i++) b_wrapBowl(q, a + 7 + i * 12, 150, i); }
    }); P.nightfall(altar, { amb: '#a4949c', sat: 0.94, lamps: [[109, 92, 44, 0.66, lp], [213, 92, 44, 0.66, lp], [161, 100, 50, 0.4, lp], [162, 150, 60, 0.3, day]] }); b_shaft(altar, (x, y) => (y > 111 && y < 142 && Math.abs(x - 161) < 5 ? 1 - Math.abs(x - 161) / 9 : 0), day, 0.56, 110, 146); P.paste(g, altar);
    // 兩邊堆著的年貨，和掃成一畦一畦的鹽
    const goods = P.sheet((q) => {
      b_ricebag(q, 48, 144, 20, 24, 3); b_ricebag(q, 64, 146, 20, 22, 4); b_yearJar(q, 12, 148, 12, '#8c5c3c', 1); b_yearJar(q, 306, 150, 13, '#94643c', 0); P.crate(q, 256, 146, 24, 16, '#8c6444', { d: 4, seed: 5, rope: 1 }); b_paperRolls(q, 268, 128, 3, 4); b_ricebag(q, 290, 147, 18, 20, 7);
      for (const [a, n, y] of [[24, 5, 172], [208, 5, 172], [12, 6, 179], [200, 6, 179]]) b_saltCone(q, Array.from({ length: n }, (_, i) => [a + i * 22 + (H(i, a, 3) - 0.5) * 3, y, 9, 8 + R0(H(i, a, 5) * 2)]), a);
    }); P.nightfall(goods, { amb: '#a49498', sat: 0.96, lamps: [[66, 120, 50, 0.4, day], [254, 120, 50, 0.4, day], [170, 184, 130, 0.9, day]] }); P.paste(g, goods);
    return { L: [], fx: ['dust'] };
  };
  live('hh2', (g, t) => {
    // 掛得最低的那一塊臘肉，繩子很長，慢慢地晃；紅紙最舊
    const c = b_pic('hhOldMeat', 26, 32, (q) => { const s = P.sheet((u) => b_meat(u, 295, 50, 4, 8, { str: 9, old: 1 })); P.nightfall(s, B_BEAMLIT); q.drawImage(s.canvas(), -283, -40); }), a = Math.sin(t * 0.8) * 1.6; for (let k = 0; k < 18; k++) rr(g, 295 + a * k / 18, 23 + k, 1, 1, '#94744c'); g.drawImage(c, R0(283 + a), 40);
    const glow = b_pic('hhGlow', 35, 35, (q) => paint(q, 0, 0, 35, 35, (x, y) => { const d = Math.hypot(x - 17, y - 17) / 17; return b_bay(x, y) < (1 - d) * 1.3 ? '#ffb054' : null; }));
    for (const [x, s] of [[109, 0], [213, 3]]) { alpha(g, 0.3 + Math.sin(t * 7 + s) * 0.04 + Math.sin(t * 2.3 + s * 2) * 0.04, () => g.drawImage(glow, x - 17, 73)); b_flame(g, x, 93, 2, 7, t + s, ['#e8742c', '#ffc048', '#fff4c0']); }
    for (const [a2, h, s] of [[-3, 11, 1], [0, 13, 2], [3, 11, 3]]) b_smoke(g, 162 + a2, 94 - h, t, { h: 50, w: 1, grow: 5, c: '#f0dcc0', a: 0.46, sway: 7, v: 9, seed: s });
    // 門縫照進來的光裡，鹽粉慢慢地飄；風一吹，就順著地上往裡面跑
    for (let i = 0; i < 22; i++) { const p = (t * (0.03 + H(i, 1, 41) * 0.04) + H(i, 2, 41)) % 1, y = 178 - p * 74, c2 = 161 + (y - 142) * 0.3, x = c2 + (H(i, 3, 41) - 0.5) * (12 + (y - 104) * 0.24) + Math.sin(t * 0.7 + i * 2) * 3; alpha(g, Math.sin(p * Math.PI) * (0.45 + 0.4 * Math.sin(t * 2.6 + i * 1.7)), () => b_dot(g, x, y, i % 3 ? '#fff0c4' : '#ffffff')); }
    const w = cl((N(t * 0.45, 4, 9) - 0.46) * 4); if (w > 0.02) for (let i = 0; i < 14; i++) { const p = (t * (0.5 + H(i, 1, 43) * 0.4) + H(i, 2, 43)) % 1, y = 179 - p * 36, x = 161 + (y - 142) * 0.3 + (H(i, 3, 43) - 0.5) * (8 + (y - 142) * 0.7); alpha(g, Math.sin(p * Math.PI) * w * 0.8, () => { b_dot(g, x, y, '#fffaf0'); b_dot(g, x + 0.3, y + 1, '#f8e4bc'); b_dot(g, x + 0.6, y + 2, '#e8c890'); }); }
  });
  // 過年掛的紅燈籠：還沒有過年就是冷的，過完年全部點起來
  const b_festLamp = (g, x, y, s, lit) => { const c = b_pic('festLamp' + (s & 1) + !!lit, 11, 17, (q) => { b_festRed(q, 5, 4, 4, 8, s & 1 ? 9 : 4, s & 1, lit); rr(q, 5, 0, 1, 2, '#3c2420'); rr(q, 5, 13, 1, 3, lit ? '#d84434' : '#a83430'); }); g.drawImage(c, R0(x - 5), R0(y)); };
  // 年獸走過的那一圈：三十年踩下來，鹽都壓實了；(x, y) 離那一圈多遠（1 是剛好踩在上面）
  const b_ring = (x, y) => cl(1 - Math.abs(Math.hypot((x - 160) / 146, (y - 150) / 21) - 1) * 6.5);
  FLOOR_ART.hh3 = (g, R) => {
    const SX = 236, SY = 40, done = b_yearDone(); b_dustSky(g, 136, SX, SY); P.range(g, 106, 26, { seed: 23, n: 7, c: '#a8805a', lit: '#dcb482', dark: '#7c5a48', mist: '#eecb90', snow: '#f8ecd0', haze: 0.56, foot: 0.7 });
    // 太陽在後面，影子往左前面倒；那一圈踩實了，顏色深一點
    const cast = (x, y) => { const at = (bx, by, w) => { const d = y - by; return d >= 0 && d < 40 && Math.abs(x - bx - (bx - SX) / (by - SY) * d * 0.9) < w ? 1 : 0; }; let k = at(160, 140, 2.2); for (const [a, b, yb, L] of [[-10, 54, 124, 9], [64, 106, 124, 7], [214, 260, 124, 7], [270, 332, 124, 9], [42, 82, 145, 8], [234, 276, 143, 7], [80, 138, 155, 6], [184, 238, 155, 6], [112, 117, 124, 10], [142, 147, 124, 10]]) { const d = y - yb; if (d >= 0 && d < L + N(x * 0.14, y * 0.2, 3) * 3) { const m = ((a + b) / 2 - SX) / (yb - SY) * d * 0.9; if (x > a + m && x < b + m) k = 1; } } return -0.24 * k; };
    const ground = P.sheet((q) => b_saltFloor(q, (x) => 104 + N(x * 0.05, 1, 4) * 2, { hz: 84, seed: 18, tone: (x, y) => 0.06 - 0.1 * cl((y - 126) / 14) - b_ring(x, y) * 0.13 + cast(x, y) })); P.paste(g, ground);
    if (done) b_wellCrack(g);
    b_deadBoat(g, 130, 108, ['#4c3430', '#6c4c3e', '#8c6a50', '#ac8a66', '#d0b084'], ['#c8a880', '#e0c8a0', '#a88864']); P.haze(g, 88, 114, '#f0d098', 0.5, { seed: 2 });
    const houses = P.sheet((q) => { b_saltHouse(q, 64, 106, 124, { h: 32, rf: 17, seed: 8, sm: 1, wall: '#a88464', open: done }); b_saltHouse(q, 214, 258, 124, { h: 32, rf: 17, seed: 9, sm: 1, wall: '#a07c60', open: done }); for (const [a, b, s] of [[54, 76, 5], [96, 112, 6], [206, 226, 7], [250, 272, 8]]) b_bank(q, a, b, (x) => 112 - Math.sin((x - a) / (b - a) * Math.PI) * 5 + N(x * 0.2, 1, s) * 3, () => 127, { seed: s, lip: 3, sun: a < 200 ? 1 : -1 }); }); P.paste(g, houses); P.haze(g, 88, 126, '#eecb90', 0.3, { seed: 12 });
    const gate = P.sheet((q) => b_villageGate(q, 112, 147, 125)); P.paste(g, gate);
    const front = P.sheet((q) => {
      b_saltHouse(q, -12, 52, 125, { h: 42, rf: 22, seed: 7, dh: 30, warm: 2, open: done }); b_saltHouse(q, 270, 334, 125, { h: 42, rf: 22, seed: 10, dh: 30, wall: '#a8805e', warm: 0, open: done });
      b_bank(q, 36, 60, (x) => 108 + Math.abs(x - 46) * 0.5 + (x < 42 ? (42 - x) * 3 : 0) + N(x * 0.16, 2, 4) * 4, (x) => 130, { seed: 12 }); b_bank(q, 0, 8, (x) => 104 + x * 2 + N(x * 0.3, 2, 4) * 3, () => 130, { seed: 13 }); b_bank(q, 262, 290, (x) => 107 + Math.abs(x - 274) * 0.4 + (x > 284 ? (x - 284) * 4 : 0) + N(x * 0.16, 2, 5) * 4, () => 130, { seed: 14, sun: -1 }); b_bank(q, 312, 320, (x) => 108 + (320 - x) * 1.6, () => 130, { seed: 15, sun: -1 });
      b_fence(q, 150, 212, 128, 20, 6);
    }); P.paste(g, front);
    // 腳印：一圈一圈，走到村口的那條線前面就掉頭
    const prints = P.sheet((q) => {
      for (let x = 104; x < 156; x++) { const y = 131 + Math.sin(x * 0.3) * 0.7; rr(q, x, y, 1, 2, '#54445c'); b_dot(q, x, y + 2, B_SALT[5]); b_dot(q, x, y - 1, H(x, 1, 3) > 0.4 ? B_SALT[5] : B_SALT[4]); }
      for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, k = i & 1 ? 1.05 : 0.95, x = 160 + Math.cos(a) * 146 * k, y = 150 + Math.sin(a) * 21 * k, s = 0.5 + (y - 126) / 46 * 0.8; if (y < 133 && x > 96 && x < 170) continue; b_nianPaw(q, x, y, s, Math.sin(a) * 146, -Math.cos(a) * 21); }
      for (const [x, y, dx, dy] of [[166, 134, -3, 0.2], [154, 136, -3, 0], [143, 135, -3, -0.4], [133, 137, -2, -1], [124, 136, -2, -1], [118, 140, 1, 2], [128, 142, 3, 1], [140, 141, 3, 0.6]]) b_nianPaw(q, x, y, 0.66, dx, dy);
    }); P.paste(g, prints);
    const things = P.sheet((q) => {
      P.warDrum(q, 62, 126, 17, {}); b_dusted(q, 34, 96, 92, 118, { d: 3, keep: 0.1, seed: 4 }); b_gong(q, 255, 122, 16); b_saltCone(q, [[40, 147, 9, 7], [86, 147, 7, 5], [235, 145, 8, 6], [277, 145, 9, 7]], 5);
      b_feast(q, 80, 138, 141, 1); b_feast(q, 184, 238, 141, 2);
      // 廣場中央的大旗杆：石座、金頂、兩邊的橫擔
      P.plinth(q, 149, 136, 172, 143, '#9c8c84'); P.plinth(q, 152, 131, 169, 137, '#a89890'); P.post(q, 158, 14, 132, 5, '#a83c34', { seed: 3 }); for (const y of [30, 62, 94, 124]) { rr(q, 157, y, 7, 2, '#e0b050'); rr(q, 157, y, 7, 1, '#fce49c'); } P.ball(q, 160, 9, 4, '#e0b050'); rr(q, 157, 13, 7, 2, '#a87434'); P.planks(q, 144, 20, 177, 23, '#8c3c34', { bw: 11, horiz: 1, seed: 4, eave: 0 }); for (const x of [143, 176]) rr(q, x, 19, 2, 5, '#e0b050'); b_dusted(q, 142, 4, 179, 24, { d: 2, keep: 0.1, seed: 6 }); b_saltCone(q, [[146, 144, 8, 7], [175, 144, 9, 8]], 7);
      if (!done) { b_crackers(q, 126, 158, 4, 10, 3); b_crackers(q, 144, 161, 3, 9, 4); b_crackers(q, 166, 161, 4, 10, 5); b_crackers(q, 185, 158, 3, 9, 6); }
    }); P.paste(g, things);
    if (done) b_redScraps(g);
    b_front('hh3', things);
    return { L: [], fx: ['dust'] };
  };
  // 年過完了：爆竹全放完了，紅紙屑落滿一地；年獸往外面走，鹽地踩裂了一道縫，從村口外面一直裂到旗杆旁邊，裡面冒出一點水來
  const b_redScraps = (g) => { for (let i = 0; i < 620; i++) { const u = H(i, 1, 61) + H(i, 2, 61) - 1, y = 128 + H(i, 3, 61) * 50, x = 160 + u * (150 + (y - 128) * 0.8), k = (y - 120) / 60; if (x < 0 || x > 319) continue; rr(g, x, y, k > 0.6 && i % 3 ? 2 : 1, 1, ['#c83a30', '#e86450', '#9c2428', '#f0c060'][i % 11 === 0 ? 3 : i % 3]); } };
  const B_CRACK = [[127, 108], [130, 114], [128, 119], [135, 125], [140, 131], [137, 137], [144, 145], [142, 152], [149, 160], [146, 166], [151, 172]];
  const b_wellCrack = (g) => { for (let k = 0; k < B_CRACK.length - 1; k++) { const [x0, y0] = B_CRACK[k], [x1, y1] = B_CRACK[k + 1]; for (let y = y0; y < y1; y++) { const u = (y - y0) / (y1 - y0), x = x0 + (x1 - x0) * u, s = (y - 92) / 88, w = (1.1 + Math.sin((y - 108) / 64 * Math.PI) * 3.4) * s + H(y, 1, 5) * 0.8; rr(g, x - w - 1, y, w * 2 + 3, 1, '#54445c'); rr(g, x - w, y, w * 2 + 1, 1, pick(['#1c4450', '#2c6878', '#58a0a8', '#a4dcd8'], cl(0.3 + (N(x * 0.3, y * 0.5, 3) - 0.3) * 0.9, 0, 0.99), x, y)); b_dot(g, x + w + 2, y, B_SALT[5]); if (H(y, 2, 5) > 0.7) rr(g, x + (H(y, 3, 5) - 0.5) * 12 * s, y, 3 * s, 1, '#8e7888'); } } };
  live('hh3', (g, t) => {
    const done = b_yearDone();
    // 很大的影子：從廣場那一頭走過來，走到村口的線就停住，看了一會兒，掉頭又走回去
    if (!done && !b_shown('nianbeast')) {
      const p = (t + 9) % 38, go = 13, y = 134, far = 352, stop = 131; let x = -99, dir = 1, f = 0; if (p < go) { x = far + (stop - far) * p / go; dir = -1; f = Math.floor(p * 5.2) % 8; } else if (p < go + 3.4) { x = stop; dir = -1; f = 2; } else if (p < go * 2 + 3.4) { const q = p - go - 3.4; x = stop + (far - stop) * q / go; f = Math.floor(q * 5.2) % 8; }
      if (x > -60 && x < 350) { const c = b_nianShade(0.86, f), X = R0(x - 23), bob = p > go && p < go + 3.4 ? Math.sin(t * 1.6) * 0.6 : (f % 4 < 2 ? 0 : -1); alpha(g, 0.3, () => { rr(g, x - 17, y, 32, 2, '#54304c'); rr(g, x - 22, y + 2, 30, 1, '#54304c'); }); g.save(); try { if (dir < 0) { g.translate(R0(x) * 2, 0); g.scale(-1, 1); } alpha(g, Explore.run && Explore.run.battle ? 0.5 : 0.92, () => g.drawImage(c, X, R0(y - 30 + bob))); } finally { g.restore(); } for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1; alpha(g, (1 - k) * 0.5, () => rr(g, x - dir * (6 + k * 16) + (H(i, 1, 7) - 0.5) * 16, y - k * 5 + 1, 3, 1, '#fff4dc')); } }
      b_over(g, 'hh3');
    }
    // 兩長串沒有點過的爆竹，從橫擔上垂下來，底下被風吹得晃來晃去
    if (!done) for (const [x, s] of [[146, 0], [174, 2]]) { const c = b_crackerRope(); for (let k = 0; k < 23; k++) { const a = Math.sin(t * 1.1 + s - k * 0.09) * Math.pow(k / 23, 1.4) * 3.4; g.drawImage(c, 0, k * 4, 13, 4, R0(x - 6 + a), 23 + k * 4, 13, 4); } }
    // 掛到兩邊屋脊的燈籠；頂上是一條長長的紅旗子
    for (const [x1, y1, s] of [[46, 62, 0], [277, 62, 3]]) { const sag = 19 + Math.sin(t * 0.9 + s) * 1.2, at = (u) => [160 + (x1 - 160) * u, 18 + (y1 - 18) * u + Math.sin(u * Math.PI) * sag]; for (let i = 0; i <= 120; i++) { const [x, y] = at(i / 120); rr(g, x, y, 1, 1, i & 1 ? '#6c4430' : '#94644a'); } for (let i = 1; i < 6; i++) { const [x, y] = at(i / 6), a = Math.sin(t * 1.6 + i * 1.3 + s) * 1.3 + Math.sin(t * 3.7 + i) * 0.4; b_festLamp(g, x + a, y + 1, i + s, done); } }
    for (let i = 0; i < 30; i++) { const k = i / 30, y = 11 + i * 0.16 + Math.sin(t * 5.2 - i * 0.42) * (0.6 + k * 2.6), h = 7 - k * 2.4, sl = Math.cos(t * 5.2 - i * 0.42), cut = i > 24 ? (i - 24) * 0.6 : 0; for (let j = 0; j < h; j++) { if (cut && Math.abs(j - h / 2 + 0.5) < cut * 0.7) continue; rr(g, 164 + i, y + j, 1, 1, j === 0 ? '#f08c6c' : sl > 0.35 ? '#dc4c3c' : sl < -0.4 ? '#8c2428' : '#b83630'); } }
    if (done) { for (let i = 0; i < 46; i++) { const v = 9 + H(i, 1, 71) * 9, y = (t * v + H(i, 2, 71) * 190) % 190 - 8, x = (H(i, 3, 71) * 340 + t * (6 + H(i, 4, 71) * 10) + Math.sin(t * 2 + i) * 6) % 340 - 10; rr(g, x, y, Math.sin(t * 5 + i * 2) > 0 ? 2 : 1, 1, ['#d84434', '#f07858', '#a82c2c', '#f0c868'][i % 9 === 0 ? 3 : i % 3]); } for (let i = 0; i < 6; i++) { const k = (t * 0.45 + i / 6) % 1, [x, y] = B_CRACK[5 + (i * 3) % 5]; alpha(g, Math.sin(k * Math.PI), () => rr(g, x - 1 + H(i, Math.floor(t * 0.45 + i / 6), 5) * 3, y + 2 - k * 2, 2, 1, '#f4ffff')); } }
    b_skim(g, t, 30, 126, 172); b_spray(g, t, [[54, 62, 40], [106, 76, 26], [258, 76, 24], [90, 99, 26], [286, 100, 26], [146, 78, 20]]); b_gusts(g, t, [[10, 44, 1, 0.5, 120], [46, 60, 2, 0.5, 330], [84, 72, 3, 0.62, 30], [108, 90, 0, 0.66, 210], [142, 98, 2, 0.5, 420]]);
  });
})();

// ===== [v246icon] 妖物招式的新圖案：三十四招召喚、原本沒有登記圖案的三十四招 =====
// 用途：作者 2027-01-01「道具、菜餚、武器等像素圖風格要一致」。原本頭目的召喚招全部用同一雙從地裡伸出來的手，隱藏祕境的妖物只有爪痕和漩渦兩種圖
//  ・召喚招：腳下一圈光，叫出來的東西從光裡冒出來。召舊部是屍王叫死人起來，照舊用那雙手（m_horde）
//  ・圖形登記成 ICON_T['m_招式名']，配色照 MSKI49.C 的名字，或直接給 [主色, 副色, 亮色]
//  ・點陣是 16×16，一列一列用 / 分開：a 主色、A 主色的暗面、w 主色的亮面、b 副色、e 亮色，其他字母是固定的顏色（I38.BASE）
(function () {
  const put = (name, pal, rows, y0) => { ICON_T['m_' + name] = (P) => P.dots(rows, 0, y0); MSKI49.GLYPH[name] = ['m_' + name, 0, pal]; };
  const RING = ['.bb.eebbbbee.bb.', '...bbbbeebbbb...'];
  const CALL = {
    岩漿化生: ['ember', '.......a......../......aa..a...../...a..aaa.aa..../...aa.aeaaaa..../..aaaaaeeaaaa.../..aaeeeeeeeaaa../..aeekeeekeeaa../..aeekeeekeeaa../..aaeeeeeeeaaa../...aaeekeeaaa.../....AaaaaaAA..../.....AAAAAA.....'],
    狐火喚靈: ['fox', '..a..........a../..aa........aa../..aba......aba../..abaaaaaaaaba../..aaaaaaaaaaaa../..aakkaaaakkaa../..aakeaaaaekaa../..aaaaaaaaaaaa../...aaaazzaaaa.../....aazzzzaa..../.....aakkaa...../......AAAA......'],
    劍冢迴響: ['steel', '.......yy......./.......nn......./.......nn......./....yyyyyyyy..../......waaA....../..uu..waaA..uu../.u..u.waaA.u..u./...uu.waaA.uu.../..u...waaA...u../...u..waaA..u.../......waaA....../......waaA......'],
    星嚎喚群: ['star', '..bb........a.../..bbb......aea../...bbb......a.../...bbbb..b....../...kbbbbbbb...../....bbbbbbbb..../......bkbbbb..../......bbbbbbb.../......ebbbbbb.../......eebbbbbb../.....eeebbbbbb../.....eebbbbbbb..'],
    霞浪捲鱗: ['xia', '..........aa..../.......aaaaaaa../.....aaaaawkaaa./....aaaaaawaaa../.a.aaeaeaawaa.../.aaaaaeaeaa...../.aaa.aaaaa....../.aa...aa......../......a...bbb.../..bbb....bwwbb../.bwwbbbbbbbbwbb./.bbbwwbbbwwbbbb.'],
    機匣吐偶: ['brass', '......nnnn....../.....nnnnnn...../.....nkssknn..../.....nssssn...../......srrs....../.....uuuuuu...../..e..uuwwuu..e../.aaa.uuwwuu.aaa./.abbbbbbbbbbbba./.aaaaaaeeaaaaaa./.aAaaaaeeaaaaAa./.aAaaaaaaaaaaAa.'],
    揮旗聚兵: ['blood', '...yy.........../...nn.........../...nnaaaaaaaa.../...nnaaaaaaaaa../...nnaayyyaaaa../...nnaayayaaa.../...nnaayyyaaaa../...nnAAAAAAAAA../...nn..r...r..../...nn.mmm.mmm.../...nn.mkm.mkm.../...nn.mmm.mmm...'],
    心魔分影: ['heart', '....bbb........./...bbbbb......../..bbbbbbb..aaa../..bbebebb.aaaaa./..bbbbbb.aaaaaa./...bbbb..aaeaea./..bbbbbb.aaaaaa./.bbbbbbb..aaaa../.bbbbbb.aaaaaaa./.bbbbbb.aaaaaaa./.bbbbbb.aaaaaaa./.bbbbbb.AAAAAAA.'],
    海眼漩渦: ['deep', '.....aaaaaa...../...aaaaaaaaaa.../..aaeeaaaaaaaa../..aeeaaaaaaaaa../..aaaaaaaaaaaa../..bbabbabbabbb../...e.a.e.a.e..../...a.e.a.e.a..../..e..a.e..a.e.../...a.e..a.e...../..e...a..e.a..../......e.........'],
    悔念成形: ['shade', '........a......./.......aa......./......aaa......./.....aaaaa....../....aawaaaa...../...aawaaaaaa..../...aaaaaaaaaa.../..aakkaaaakkaa../..aaakaaaakaaa../..aaaeaaaaeaaa../...aaaakkaaaa.../....AAAAAAAA....'],
    熔爐孵火: ['ember', '.......e......../......eea......./.....aeeaa....../....aaeeeaa...../....aeeeeea...../...z.zezzez.z.../..zzzzzzzzzzzz../..zzzzbzzzbzzz../..zzzbzbzzbzzm../..zzbzzzbbzzzm../...zzzzzzzzmm.../....mmmmmmmm....'],
    渡魂上岸: ['ghost', '......www......./.....wwwww....n./.....wkwkw...n../.....wwwww..n.../.....aaaaa.n..../....aaaaaan...../....aaaaaaa...../.n..aaaaaaa..nn./.nnnnnnnnnnnnn../..nnnnnnnnnnn.../..aa.aaa.aaa.a../.a..a...a...a...'],
    冰樹叢生: ['ice', '.......ww......./......wwaa....../......waab....../.....wwaaab...../...w..waab..w.../..waa.waab.waa../..wab.waaabwab../.wwaabwaaabwaab./..wab.waaab.ab../.wwaabwwaabwaab./...nn...nn..n.../...nn...nn..n...'],
    萬機開匣: ['brass', '...a........a.../..a..aaaaaa..a../..a.aaaeeaaa.a../...aaaekkeaaa.../....aaekkeaa..../.aaaaaaeeaaaaaa./.a..aaaaaaaa..a./...aaabbbbaaa.../..a..bbbbbb..a../.a..a......a..a./.a..a......a..a./....a......a....'],
    劍林豎起: ['steel', '.......yy......./..yy...nn...yy../..nn..yyyy..nn../.yyyy..wa..yyyy./..wa...wa...wa../..wa...wa...wa../..wa...wa...wa../..wa...wa...wa../..wa...wa...wa../..wa...wa...wa../..wa...wa...wa../..wa...wa...wa..'],
    流星化獸: [['#ff8a40', '#8c7468', '#ffe890'], '............ee../..........eeaa../.......e.eaaaa../....bbbbeaaaa.../...bbbbbbaaaa.../..bbbbbbbbaa..../..bbbbbbbbba..../..beebbeebba..../..beebbeebb...../..bbbbbbbbb...../...bbkkkbb....../....bbbbb.......'],
    擂鼓點兵: ['blood', '.......yy......./......aaaa....../.....aaaaa....../....mmmmmmmm..../...mmmmwwmmmm.../...mmmmmmmmmm.../..yyyyyyyyyyyy../..mmkkkkkkkkmm../..mmkeekkeekmm../..mmkkkkkkkkmm../...mmmkkkkmmm.../....mm....mm....'],
    百鳥來朝: ['xia', '....a......a..../....aa.ee.aa..../....aaaaaaaa..../.....aawwaa...../......aaaa....../.b....b..b....b./.bb..bb..bb..bb./.bbbbbb..bbbbbb./..bbbb....bbbb../...bb......bb.../...ee......ee.../................'],
    鯨歌引魚: ['water', '.........eeee.../.........e..e.../.........e....../.......eee....../......eeee....../.......ee......./..a..aaaaaa...../..aaaaaaakaa..../...aaawaaaaaa.../..aaaaaaaaaaa.../..a..AAAAAA...../................'],
    鏡中走出: ['moon', '....yyyyyyyy..../...yyuuuuuuyy.../...yuuwwuuuuy.../...yuwkkkkuuy.../...yuukkkkuuy.../...yuuekkeuuy.../...yuukkkkuuy.../...yukkkkkkuy.../...yukkkkkkuy.../...yukkkkkkuy.../...yyukkkkuyy.../....yykkkkyy....'],
    鼓聲喚守: ['thunder', '....bbbbbbbb..../...bazzzzzzab.../..bazzzznnzzab../..azzzznnzzzza../..azzznnzzzzza../..azznnnnnzzza../..azzzzznnzzza../..azzzznnzzzza../..bazzznzzzzab../...bazzzzzzab.../....bbbbbbbb..../.....n....n.....'],
    流砂聚形: ['sand', '.......aaaa...../......aaaaaa..../.....ee...aaa.../.....e.....aa.../...........aa.../.aa.......aaa.../.aaaa..aaaaaa.../....aaaaaaaab.../.aaaa.aaaaabb.../.aa..b.b.bb...../....b..b..b...../....b..b...b....'],
    凝砂成兵: ['sand', '.....aaaa.....m./....aaaaaa...mw./....akaaka..mw../....aaaaaa.mw.../.....aaaa.mw..../...aaaaaaann..../..aaaaaaaan...../..aa.aaaa......./..aa.aaaab....../....bbbbbbb...../...bbbabbbbbb.../..bbabbbbbabbb..'],
    砂中來客: ['sand', '.......ee......./.....eeeeee...../...eeeeeeeeee.../.bbbbbbbbbbbbbb./.....kkkkkk...../.....kekkek...../.....kkkkkk...../....nnnnnnnn..../...nnnnnnnnnn.../...nnnnnnnnnn.../..aaaaaaaaaaaa../.aabaaaabaaaaba.'],
    光陰回流: ['gold', '......aaaaaa..../....aaeeeeeeaa../....aeeekeeeea../...aaeeekeeeeaa./...aaeeekkkeeaa./.gg.aeeeeeeeea../.gkgaaeeeeeeaa../.gggaaaaaaaaaa../..ggbbbbbbbbbg../....gg.....gg.../....gg.....gg.../................'],
    吐出舊日: ['sand', '...rrrrrrrrrr.../...rrrrrrrrrr.../...zzzzzzzzzz.../...zzkkkkkkzz.../...zzkzzzzkzz.../...zzkkkkkkzz.../...zzkzzzzkzz.../...zzkkkkkkzz.../...zzzzzzzzza.../...zzzzzzzzaa.../...zzzzzzzab..../................'],
    敲鞘喚猴: ['wood', '....aaaaaaaa..../...aaaaaaaaaa.../..aaeeeaaeeeaa../.eaeeeeeeeeeeae./.eaeekeeeekeeae./.eaeekeeeekeeae./..aeeeeeeeeeea../..aaeeekkeeeaa../...aeeeeeeeea.../...aaerrrreaa.../....aaaaaaaa..../.....AAAAAA.....'],
    收線: [['#a8a4e8', '#6c68b0', '#ffffff'], '..........eee.../.........eaaae../.........eabae../.........eaaae../..........eae.../...........e..../.nnnnnn...w...../.nzzzzzn.w....../.nbzbzbnw......./.nzzzzzn......../.nbzbzbn......../.nnnnnnn........'],
    催場: ['blood', '.yyyyyyyyyyyyyy./.aaaaaaaaaaaaaa./.aabaaabbaaabaa./.abaayykkyyaaba./.abayykkkkyyaba./.abyyykkkkyyyba./.abyyyykkyyyyba./.abyykkkkkkyyba./.abyyykkkkyyyba./.abyyykkkkyyyba./.abyyykyykyyyba./.yyyyyyyyyyyyyy.'],
    影子市集: [['#d0b8f0', '#7c68a8', '#fff0a8'], '...bbbbbbbbbb.../..aawwaawwaaww../.aawwaawwaawwaa./.aa.ww.aa.ww.aa./..b.ee.....e.b../..b.ee.ee..e.b../..b....ee....b../.bbbbbbbbbbbbbb./.babbabbabbabbb./.bbbbbbbbbbbbbb./..b..........b../..b..........b..'],
    催債: ['ghost', '...bbbbbbbbb..../..bzzzzzzzzzb.../..bzkkkzkkkzb.../..bzzzzzzzzzb.../..bzkkkkkkzzb.../..bzzzzzzzzzb.../..bzkkkkrrrzb.../..bzzzzzrzrzb.../..bzkkkzrrrzb.../..bzzzzzzzzzba../..bbbbbbbbbbba../...aaaaaaaaaa...'],
    招月影: [['#f8e8a0', '#8c7cc0', '#ffffff'], '.....aaaaaa...../...aaaaaaaaaa.../..aaaabaabaaaa../..aaaabaabaaaa../.aaaaabaabaaaaa./.aaaaabbbbaaaaa./.aaaabbbbbbaaaa./.aaaabkbbkbaaaa./..aaabbbbbbaaa../..aaaabbbbaaaa../...aaabbbbaaa.../.....aaaaaa.....'],
    叫來夢遊的: [['#a89880', '#5c4c44', '#ffffff'], '..........uuu.../...........u..../.bb....bb.uuu.../.bbzzzzbb......./.zbbzzbbz..uu.../.zbbzzbbz...u.../.zkkzzkkz..uu.../.zbbzzbbz......./..zbzzbz......../..zzzzzz......../...zkkz........./....zz..........'],
    叫門: ['blood', '..nnnnnnnnnnnn../.nnaaaaaaaaaann./..naaaabbaaaan../..naeaabbaaean../..naaaabbaaaan../..nayyabbayyan../..nyaaybbyaayn../..nyaaybbyaayn../..nayyabbayyan../..naaaabbaaaan../..naeaabbaaean../..naaaabbaaaan..'],
  };
  for (const k in CALL) put(k, CALL[k][0], CALL[k][1].split('/').concat(RING), 1);
  const SKILL = {
    鐵角衝撞: ['steel', 1, '..aaa......aaa../.aawwa....awwaa./.aa.aa....aa.aa./.aa..annnna..aa./.aaa.nnnnnn.aaa./..aa.nnnnnn.aa../...a.nknnkn.a.../..a..nnnnnn..a../.....nnnnnn...../......nzzn....../......nkkn....../.......zz......./.......zz.......'],
    一把茶籽: [['#b07c4c', '#6c4428', '#f0d0a0'], 1, '........aa....../.......awaa...../..aa...aaaA...../.awaa...aA..b.../.aaaA.......aa../..aA..aa...awaa./.....awaa..aaaA./.....aaaA...aA../..aa..aA......../.awaa.....aa..../.aaaA....awaa.../..aA.....aaaA.../..........aA....'],
    空鞘出鋒: [['#b0585c', '#6c3038', '#f0fcff'], 1, '............ee../...........eee../..........eee.../........yyee..../.......yaay...../......aaaay...../.....aaabay...../....aaabaa....../...aaabaa......./..yaabaa......../..yyaaa........./.yyyya........../..yy............'],
    迴風掠: [['#f4f0e4', '#b0acd0', '#8cd0f0'], 1, '....aa........../....aaa........./.....aaa..aa..../.....baaaaaka.../......aaaaaaayy./.....aaaaaaa..../....aaaaabaa..../...bbaab.aaaa.../..bb..b....aaa../.bb..bb.....aa../.....b........../..eee.........../.e...eeeeeeee.../..ee........ee..'],
    百節翻身: [['#f07868', '#ffc060', '#fff0c0'], 1, '...........b..b./............bb../..........baaaa./........b.akaka./.........baaaA../......b.aaeA..../.......baaaA.b../....b.aaeA....../.....baaaA.b..../..b.aaeA......../...baaaA.b....../..aaeA........../.aaaA.b........./.aA.............'],
    連環花槍: ['steel', 1, '.w............w./.ww..........ww./..ww........ww../...rr......rr.../...rrr....rrr.../....rnn..nnr..../......nnnn....../.......nn......./......nnnn....../.....nn..nn...../....nn....nn..../...nn......nn.../..nn........nn../.nn..........nn.'],
    水袖纏身: [['#f8a8c4', '#c86090', '#fff0f6'], 1, '...........aaa../..aaaa....awwaa./.aawwaaa.aawa.../.aaw..aaaaaA..../.aa....AAA....../.aaa............/..Aaaaa........./...AAaaaaaa...../.......Aaaaaa.../..........Aaaa../..aaa.......awa./.aawaaa...aawaa./.aA..aaaaaaaaA../......AAAAAA....'],
    滿身花雨: ['gold', 1, '..a............./.aba......a...../..a......aba..../......a...a...../.....aba......../......a......a../............aba./..a......a...a../.aba....aba...../..a......a....../.....a........../....aba.....a.../.....a.....aba../............a...'],
    夢裡一拳: [['#d0ae8c', '#8c6a54', '#ffffff'], 1, '.........uuuu.../...........u..../..........u...../.........uuuu.../..aa.aa.aa....../.awakawakawaaa../.aaakaaakaaaaaa./.aaakaaakaaaaaa./.aaakaaakaaaaaa./.AAAkAAAkAAaaaA./..aaaaaaaaaaaaA./..abbbbbbbaaaA../...aaaaaaaaaA.../....AAAAAAAA....'],
    睡眠孢子: ['shade', 1, '..e......e....../......e.....e.../...e......e...e./......aaaa....../....aawaaeaa..../...awaaaaaaaa.../..aaaaeaaaaeaa../..aaaaaaaaaaaa../..AAAAAAAAAAAA../.....zzzzzz...../.....zkzzkz...../.....zzzzzm...../......mmmm......'],
    噼啪連響: [['#f05840', '#a02c24', '#ffe080'], 1, '............nn../..........nnn.../......aa.naaa.../.....aaay.aaaa../.....baa.n.yaa../......b.n...b.../...aa..naaa...../..aaay.naaaa..../..baa.n..yaa..../...b.n....b...../.e..ne..e......./..e.ee.e......../...eewe........./.eeewwwee.......'],
    橫戟攔門: [['#c8d4e0', '#a84038', '#ffffff'], 1, '.bbbbbbbbbbbbbb./.bbb........bbb./.bb.......w..bb./.bb......wa..bb./.bb.....waa..bb./.rnnnnnnaaawwww./.rnnnnnnaaaaaaa./.bb.....waa..bb./.bb......wa..bb./.bb.......w..bb./.bb..........bb./.bb..........bb./.bb..........bb.'],
    枯枝代劍: [['#b88450', '#6c4424', '#fff0c0'], 1, '.........eee.aa./.......ee...aa../......e..a.aa.../.....e...aaa..../....e....aa...../...e....aaa.aa../...e...aa.aa..../..e...aa......../..e.aaa........./..e..aa........./....aab........./...aab........../..aab.........../.aab............'],
    千鞘齊鳴: [['#b0585c', '#6c3038', '#f0fcff'], 2, '.......yy......./..yy...ab...yy../..ab...ab...ab../..ab.e.ab.e.ab../.eab.e.ab.e.abe./.eab.e.yy.e.abe./.eyy.e.ab.e.yye./.eab.e.ab.e.abe./..ab.e.ab.e.ab../..ab...ab...ab../..yy...ab...yy../.......yy.......'],
    斷線倒栽: [['#a8a4e8', '#6c68b0', '#ffffff'], 1, '..e............./...e............/..e............./...e............/....aaaaaaa...../....azaaaaaa..../....aazaaakaa.../....aaazakkaa.../....aaaazkaaa.../....aaakkzaaa.../.....akkaazaa.../......aaaaaza.../.......aaaaab.../...........b.b..'],
    萬言掃雲: [['#c8c0f0', '#8c84c8', '#ffffff'], 1, '..zzzzz........./..zkzkz...zzzzz./..zkzkz...zkzkz./..zkzkz...zkzkz./..zzzzz...zzzzz./.aa...zzzzz..aa./...aa.zkzkz.a.../.....azkzkza..../.aa...zzzzz..aa./..zzzzz...zzzzz./..zkzkz...zkzkz./..zkzkz...zkzkz./..zzzzz...zzzzz.'],
    變臉: ['blood', 1, '....rrrrzzzz..../...rrrrrzzzzz.../..rrrrrrzzzzzz../..rkkrrrzzzkkz../..rrkkrrzzkkzz../..rzkkrrzzkkrz../..rrrrrrzzzzzz../..rrrrwrzrzzzz../..rrrrrrzzzzzz../...rrkkkkkkzz.../...rrrwwzzzzz.../....rrrrzzzz..../.....rrrzzz.....'],
    合殼: [['#c0acec', '#7c6ca8', '#fff0f8'], 1, '......aaaa....../...aaaawwaaaa.../..awaawaawaawa../.aaawaawwaawaaa./.aaaawawwawaaaa./.zAzAzAzzAzAzAz./..z.z.keek.z.z../.AzAzAzAAzAzAzA./.bbbbabaababbbb./.bbbabbaabbabbb./..babbabbabbab../...bbbbaabbbb.../......bbbb......'],
    吐樓: [['#c0a4f0', '#9080c0', '#ffe8a0'], 1, '.......e......../......aaa......./....aaaaaaa...../.....zezez....../...aaaaaaaaa..../....zezezez...../..aaaaaaaaaaa.../...zezekezez..../...zzzkkkzzz..../.wwwwwkkkwww.ww./.wbwwwwwwwwwwww./..wwwbbwwwbbww../....wwwwwwww....'],
    秤桿點命: [['#c4d0dc', '#58d0a4', '#fff0b0'], 2, '.......y......../.......y......../.nnnnnnnnnnnnnn./....n..e.e.n.e../...n.n.....n..../...n.n....aaa.../..n...n..aawaa../..n.b.n..aaaaa../.n.bbb.n.aaaaa../.mmmmmmm..AAA.../..mmmmm........./................'],
    鬼錢如雨: ['ghost', 1, '...aaa........../..aaaaa....aaa../..aakaa...aaaaa./..aaaaA...aakaa./...aAA....aaaaA./.......aaa.aAA../......aaaaa...../......aakaa...../..aaa.aaaaA...../.aaaaa.aAA.aaa../.aakaa....aaaaa./.aaaaA....aakaa./..aAA.....aaaaA./...........aAA..'],
    長舌捲月: [['#d8b048', '#8c6c28', '#fff0a0'], 1, '........eeee..../.......eeeeee.../......ppeeeeee../......peppppee../......peeeeppe../......ppeeeepp../.......pppppp.../..aa.....pp...../.akwa...pp....../.aaaaa.pp......./.aaaaapp......../.kkkkppk......../.aaaaaaa......../..AAAAA.........'],
    撐天蛙鳴: [['#d8b048', '#8c6c28', '#fff0a0'], 2, '....aa....aa..../...akwa..akwa.../.e.aaaaaaaaaa.e./.e.aaaaaaaaaa.e./.e.akkkkkkkka.e./.e.aaaaaaaaaa.e./.e..zzzzzzzz..e./.e.zzwzzzzzzz.e./...zzzzzzzzzz.../...zzzzzzzzzz.../..a.zzzzzzzz.a../..aaaazzzzaaaa..'],
    一掌裂石: [['#a07858', '#e8b8a4', '#ffffff'], 1, '..w...w..w...w../..ww.ww..ww.ww../..aa.aa..aa.aa../.aaaaaaaaaaaaaa./.abbabbaabbabba./.abbabbaabbabba./.aaaaaaaaaaaaaa./.aaaabbbbbbaaaa./.aaabbbbbbbbaaA./.aaabbbbbbbbaaA./.aaaabbbbbbaaAA./..aaaaaaaaaaAA../...AAAAAAAAAA...'],
    搖山一吼: [['#a07858', '#e8c8a8', '#ffffff'], 1, '..aaa......aaa../.aabba....abbaa./.aaaaaaaaaaaaaa./..aaaaaaaaaaaa../..akkaaaaaakka../..aakkaaaakkaa../..aaabbbbbbaaa../..aabbbkkbbbaa../..aabbkkkkbbaa../..aakwkrrkwkaa../..aakkrrrrkkaa../...akwkrrkwka.../....akkkkkka..../.....AAAAAA.....'],
    撞門: [['#c84838', '#8c2c24', '#ffe080'], 1, '.nnnnnnnnnnnnnn./.naaaaabbaaaaan./.naaaakbbaaaaan./.naaakkbkaaaaan./.naaaakkkkaaaan./.nyyakkeekkayyn./.naakkeeeekkaan./.nyyakkeekkayyn./.naaaakkkkaaaan./.naaakkbkkkaaan./.naaaabbaakaaan./.naaaabbaaaaaan./.nnnnnnnnnnnnnn.'],
    歲歲年年: [['#e04834', '#8c2018', '#ffe080'], 1, '.y............y./.yy...aaaa...yy./..yy.aaaaaa.yy../.a.yaaaaaaaay.a./.aaaaaaaaaaaaaa./..aeeaaaaaaeea../.aaakeaaaaekaaa./..aaaaazzaaaaa../.aaaazzzzzzaaaa./..aaakkkkkkaaa../.aaakwkwwkwkaaa./..a.akkkkkka.a../.a...aaaaaa...a.'],
  };
  for (const k in SKILL) put(k, SKILL[k][0], SKILL[k][2].split('/'), SKILL[k][1]);
  // 現成的圖形換個顏色就合用的
  Object.assign(MSKI49.GLYPH, { 星燈一照: ['starglow', 0, 'star'], 揚沙迷眼: ['m_mist', 0, 'sand'], 燙手的尾針: ['m_sting', 0, 'ember'], 引路燈: ['lantern', 0, 'ember'], 張口一吞: ['m_abyssmaw', 0, 'ghost'], 一杵千鈞: ['m_moonpestle', 0, 'jade'], 滿堂彩: ['confetti', 0, 'gold'] });
})();   // [v246icon] 到這裡

// ===== [v246afterwin] 春夏四位首領打倒以後的那一場：人留在台上，旁白說到什麼，畫面上就有什麼 =====
// 用途：art-08.js 的 Act159 演祕境裡的對話，這裡把藏鋒茶谷、紙鳶雲原、水榭戲園、蜃樓綠洲補上（秋冬四座本來就寫在 Act159 的表裡）
//  ・DOWN 是首領自己怎麼擺；AIR 是旁白寫到的東西，畫法在 Act159.SHOW：pages 滿地的狀子、ban 班主拿下面具到戲散了、clam 手掌大的老蛤和水袋、camels 沙丘上的駝隊、steps 一排腳印、leaves 落在頭上的茶葉、pack 油紙包、boil 重新燒水
//  ・每一格用過了幾秒 o.t 算位置；同一種再對到下一句，會把設定併進去、o.t 從零開始（例如狀子先落地，後來被風捲走）
(function () {
  if (typeof Act159 === 'undefined' || !Kit245) return;
  const { P, H, cl, R0, rr, alpha } = Kit245, S = Act159.SHOW, PI = Math.PI;
  const IMG = {}, pic = (k, rows, pal) => { if (!IMG[k]) { const c = PX.canvas(Math.max(...rows.map((r) => r.length)), rows.length); P.rows(c.getContext('2d'), 0, 0, rows, pal); IMG[k] = c; } return IMG[k]; };
  const put = (g, c, cx, cy, a = 1, w = c.width, h = c.height) => { const a0 = g.globalAlpha; g.globalAlpha = a0 * cl(a); try { g.drawImage(c, R0(cx - w / 2), R0(cy - h / 2), Math.max(1, R0(w)), Math.max(1, R0(h))); } finally { g.globalAlpha = a0; } };
  const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (v, a, b) => cl((v - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
  const bez = (a, b, c, d, u) => { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };
  // 站在台上的人：跟 Act159 一樣畫兩倍大。step 是走路的第幾步，bow 是彎腰彎到幾成
  const man = (g, look, cx, fy, o = {}) => {
    const s = getCharSprite(look), k = o.step == null ? 0 : Math.floor(o.step) % 4, img = k === 1 ? s.walk : k === 3 ? s.walk2 || s.walk : s.idle, x = R0(cx) - 12, y = R0(fy) - 36 - (k & 1), b = R0((o.bow || 0) * 5);
    g.save();
    try {
      g.globalAlpha *= cl(o.a == null ? 1 : o.a); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, R0(fy) - 2, 18, 3);
      if (o.left) { g.translate(x * 2 + 24, 0); g.scale(-1, 1); }
      if (b) { g.drawImage(img, 0, 9, 12, 9, x, y + 18, 24, 18); g.drawImage(img, 0, 0, 12, 10, x, y + b, 24, 20); } else g.drawImage(img, 0, 0, 12, 18, x, y, 24, 36);
    } finally { g.restore(); }
  };

  // ---------- 藏鋒茶谷：老猿坐回樹根上 ----------
  Act159.DOWN.push(
    [/^樹枝斷了。老猿往後一坐/, 'whiteape', { sink: 16 }],
    [/^牠鑽進樹洞，捧出一個油紙包/, 'whiteape', { sink: 16, turn: [0, 1.1] }],
    [/^樹枝斷成了兩截。老猿看看手上/, 'whiteape', { sink: 16 }],
    [/^牠背對著你們，把涼掉的茶倒了/, 'whiteape', { sink: 16, turn: true }],
  );
  Act159.AIR.push(
    [/^樹枝斷了。老猿往後一坐/, 'leaves', {}],
    [/^牠鑽進樹洞，捧出一個油紙包/, 'pack', {}], [/^(孫婆婆接過去，沒有打開|老猿把那碗涼掉的茶倒在土包前面)/, 'pack', { out: true }],
    [/^(老猿把那碗涼掉的茶倒在土包前面|牠背對著你們，把涼掉的茶倒了)/, 'boil', {}],
  );
  Act159.kit = { H, cl, R0, rr, alpha, pic, put, man, ease, seg, lerp, bez };   // 下面的 v246eqdown 也用這些
  const LEAFC = ['#4f8a3c', '#78b050', '#a8cc68', '#3a6c34'];
  // 茶葉一片一片飄下來，有三片停在牠頭上，牠也不撥
  S.leaves = (g, dt, o, add) => {
    if (o.out) return false;
    add(o.t < 4 ? 12 : 3, () => ({ k: 'petal', x: 190 + Math.random() * 110, y: 44 + Math.random() * 14, vx: -3 + Math.random() * 6, vy: 15 + Math.random() * 10, life: 5.2, c: LEAFC[Math.floor(Math.random() * 4)] }));
    const d = Act159.down; if (!d || d.id !== 'whiteape' || d.al < 0.9) return;
    const bk = Array.isArray(d.turn) ? d.t > d.turn[0] && d.t < d.turn[1] : d.turn, L = BOSS57.get('whiteape'), y = L.foot - L.w * 0.86 + (d.sink || 0) + Math.round(Math.sin((Explore.t || 0) * 1.5) * 1.2);
    for (let i = 0; i < 3; i++) { const u = seg(o.t, 0.5 + i * 0.7, 1.6 + i * 0.7); if (u <= 0) continue; const x0 = L.x + [-27, -7, 4][i], x = (bk ? L.x * 2 - x0 - 5 : x0) + Math.sin(u * 9 + i) * 5 * (1 - u), Y = lerp(y - 30, y + [0, -5, 0][i], u); rr(g, x, Y, 5, 2, '#2c5a2c'); rr(g, x + 1, Y - 1, 4, 2, LEAFC[i % 2]); rr(g, x + 2, Y - 1, 2, 1, '#c8e07c'); }
  };
  // 油紙包：轉過身去翻出來，吹掉上面的灰，捧在胸口
  S.pack = (g, dt, o) => {
    if (o.out) { o.al -= dt * 4; if (o.al <= 0) return false; } else o.al = Math.min(1, Math.max(0, o.t - 1.1) * 5);
    const c = pic('pack', ['...oooooooo..', '..oHhhkhhhho.', '.oHhhhkhhhhdo', 'oHhhhhkhhhddo', 'okkkkkKkkkkko', 'ohhhhhkhhhddo', 'ohhhhhkhhdddo', '.ooooooooooo.'], { o: '#3c2818', H: '#f4e2b4', h: '#dcc08c', d: '#b0905c', k: '#6c4a2c', K: '#a47848' }), x = 224, y = 149 + Math.round(Math.sin((Explore.t || 0) * 1.5) * 1.2);
    put(g, c, x, y, o.al);
    for (let i = 0; i < 12; i++) { const u = seg(o.t, 1.5 + H(i, 1, 3) * 0.2, 2.5 + H(i, 1, 3) * 0.3); if (u > 0 && u < 1) alpha(g, (1 - u) * 0.8, () => rr(g, x - 6 - u * (16 + H(i, 2, 3) * 20), y - 5 - H(i, 3, 3) * 8 * u + (H(i, 4, 3) - 0.5) * 5, 2, u < 0.5 ? 2 : 1, i & 1 ? '#d8d0c0' : '#a89c8c')); }
  };
  // 樹根旁邊的小爐子重新燒起來：先冒煙，再冒熱氣
  S.boil = (g, dt, o) => {
    if (o.out) { o.al -= dt * 2; if (o.al <= 0) return false; } else o.al = Math.min(1, o.t);
    for (let i = 0; i < 9; i++) { const u = (o.t * 0.42 + i / 9) % 1; if (o.t < u * 2.2) continue; const w = 2 + Math.round(u * 5); alpha(g, o.al * 0.5 * (1 - u), () => { rr(g, 131 + Math.sin(u * 6 + i * 2.1) * (2 + u * 4) - w / 2, 148 - u * 34, w, w, '#f4f4ec'); rr(g, 132 + Math.sin(u * 6 + i * 2.1) * (2 + u * 4) - w / 2, 147 - u * 34, Math.max(1, w - 2), 1, '#ffffff'); }); }
  };

  // ---------- 紙鳶雲原：大風箏散成幾百張狀子 ----------
  Act159.DOWN.push(
    [/^大風箏一層一層散開[\s\S]*捲回線輪上/, 'gloomkite', { late: 3.4 }],
    [/^大風箏一層一層散開/, 'gloomkite', { shut: true, fade: 1.3 }],
  );
  Act159.AIR.push(
    [/^大風箏一層一層散開[\s\S]*它們自己翻了過來/, 'pages', {}],
    [/^大風箏一層一層散開[\s\S]*捲回線輪上/, 'pages', { reel: 1 }],
    [/^風從四面八方吹了回來，把地上的紙全捲了起來/, 'pages', { gust: 1 }],
  );
  const PG = { w: '#fff6dc', e: '#e0c890', d: '#e0cc9c', D: '#f4e2b8', t: '#54506c', T: '#8a84a0', r: '#c8443c', s: '#7484b4', R: '#d8584a', B: '#4a74c0', k: '#6a4a30', y: '#f0c860' };
  const back = () => pic('pgB', ['..DDDDDDDD', '.DDDdDDDDd', 'DDDDDDdDDD', 'DdDDDDDDd.', 'dddddddd..', '.ssssssss.'], PG), face = (i) => pic('pg' + i % 4, [['..wwwwwwww', '.wtwtwtwte', 'wwtwtwwtwe', 'wtwtwtrrw.', 'eeeeeeee..', '.ssssssss.'], ['..wwwwwwww', '.wTwtwTwte', 'wwtwtwtwwe', 'wtwTwwrrw.', 'eeeeeeee..', '.ssssssss.'], ['....RR....', '..RRkRRR..', 'RRRRkRRRRR', '..RRkRRR..', '....kR....', '..ssssss..'], ['..wwwwwwww', '.wtwtwtwwe', 'wwtwtwwwwe', 'wtwtwBBww.', 'eeeeeeee..', '.ssssssss.']][i % 4], PG);
  const fly = (g, p, x, y, k, a = 1) => { const f = Math.abs(Math.cos(p.s + k * 9)), c = Math.cos(p.s + k * 9) > 0 ? face(p.i) : back(); g.globalAlpha = cl(a); const w = Math.max(1, R0(10 * f * p.z)); g.drawImage(c, 0, 0, 10, 5, R0(x - w / 2), R0(y - 2.5 * p.z), w, Math.max(1, R0(5 * p.z))); };
  const spot = (i) => { const k = ((i * 37) % 64 + H(i, 3, 24)) / 64; return i % 9 === 4 ? { x: 8 + k * 104, y: 172 + H(i, 4, 24) * 6 } : { x: 124 + k * 192, y: 142 + H(i, 4, 24) * 34 }; };   // 隊伍站的那一塊留空，只有幾張落在腳前面
  S.pages = (g, dt, o) => {
    if (!o.P.length) for (let i = 0; i < 64; i++) { const a = H(i, 1, 24) * PI * 2, r = Math.sqrt(H(i, 2, 24)); o.P.push({ i, x0: 250 + Math.cos(a) * r * 52, y0: 92 + Math.sin(a) * r * 34, ...spot(i), d: H(i, 5, 24) * 1.2, v: 1 + H(i, 6, 24) * 0.9, s: H(i, 7, 24) * 6.28, sw: 10 + H(i, 8, 24) * 16, z: 1 }); }
    if (o.out) { o.al -= dt * 2; if (o.al <= 0) return false; } else o.al = 1;
    const T = o.t, one = (p) => {
      const go = o.gust ? T - p.d * 1.1 : o.reel ? T - 2.1 - p.d * 0.7 : -1;
      if (go > 0) {   // 被風捲起來：往上繞一圈，再往山下有燈的地方落；或者一張一張捲回線輪上
        const u = ease(go / (o.reel ? 1.1 : 2.6)); if (u >= 1) return; p.z = o.reel ? 1 - u * 0.4 : 1 - u * 0.62;
        fly(g, p, bez(p.x, p.x - 46, o.reel ? 200 : 210, o.reel ? p.x0 : 250 + H(p.i, 9, 24) * 64, u), bez(p.y, 70, o.reel ? 60 : 6, o.reel ? p.y0 : 128, u), p.s + u * 1.6, o.al * (o.reel ? 1 : Math.min(1, (1 - u) * 5)));
        return;
      }
      if (o.gust) return lay(p, 9);
      const u = (T - p.d) / p.v; if (u < 0) return;
      if (u < 1) { const e = 1 - Math.pow(1 - u, 1.6); fly(g, p, lerp(p.x0, p.x, e) + Math.sin(u * 7 + p.s) * p.sw * (1 - u), lerp(p.y0, p.y, u * u * 0.6 + u * 0.4), u, o.al); return; }
      lay(p, T - p.d - p.v);
    };
    // 躺在地上的：過一會兒自己翻過來，有字的那一面朝上
    const lay = (p, t) => { const f = seg(t, 0.5 + H(p.i, 3, 24) * 1.1, 0.8 + H(p.i, 3, 24) * 1.1), h = Math.sin(f * PI) * 5, w = Math.max(1, R0(10 * Math.abs(Math.cos(f * PI)))); g.globalAlpha = o.al; g.drawImage(f < 0.5 ? back() : face(p.i), R0(p.x - w / 2), R0(p.y - 3 - h), w, 6); };
    g.save(); try { for (const p of [...o.P].sort((a, b) => a.y - b.y)) one(p); } finally { g.restore(); }
  };

  // ---------- 水榭戲園：班主坐下來，一張一張拿下面具；全班謝幕，燈一排一排熄掉 ----------
  Act159.DOWN.push(
    [/^班主倒在台上，手還記得打板/, 'facemaster', { sink: 40, shut: true }],
    [/^他坐在台邊，把臉上的面具一張一張拿下來/, null],
    [/^班主倒在台上，倒得很有架式/, 'facemaster', { sink: 40, shut: true }],
    [/^他爬起來，拍拍身上的灰，把竹篙放回架子上/, 'facemaster', { sink: 0, up: true }],
  );
  Act159.AIR.push(
    [/^他坐在台邊，把臉上的面具一張一張拿下來/, 'ban', {}],
    [/^他把鬍子從惡霸那張臉上拆下來/, 'ban', { box: 1 }],
    [/^後台走出來一排人/, 'ban', { row: 1 }],
    [/^長凳上的影子一排一排站起來，往橋上走/, 'ban', { end: 1 }],
    [/^他爬起來，拍拍身上的灰，把竹篙放回架子上/, 'lamps', {}],
    [/^(板停了。你撐著竹篙，回過頭|班主倒在台上，倒得很有架式)/, 'clap', {}], [/^(他坐在台邊，把臉上的面具|他爬起來，拍拍身上的灰)/, 'clap', { out: true }],
  );
  const OLD = TALE245.NPC.ban2.look;   // 拿下面具以後的樣子
  const CAST = [
    { x: 152, look: { skin: '#f0c8a8', hair: '#2c2028', style: ['bun'], acc: '#e86a90', cloth: '#e890a8', clothS: '#c06c88', accent: '#fff0d8', pants: '#8a4860' } },
    { x: 178, look: { skin: '#d8a078', hair: '#3a2c28', style: ['short', 'beard'], acc: '#4a3a30', cloth: '#4a7a98', clothS: '#345a74', accent: '#e8d8a8', pants: '#2c3440' }, prop: 'huqin' },
    { x: 204, look: { skin: '#e0ac84', hair: '#2a2024', style: ['short'], acc: '#4a3a30', cloth: '#c8a050', clothS: '#9c7834', accent: '#7c3a2c', pants: '#4a3828' }, prop: 'bowl' },
    { x: 276, look: { skin: '#e8b890', hair: '#2c2430', style: ['topknot'], acc: '#e04838', cloth: '#b83438', clothS: '#8a2428', accent: '#f0c850', pants: '#3a2430' } },
    { x: 302, look: { skin: '#d8a884', hair: '#c8c4bc', style: ['bun', 'kerchief'], acc: '#3c7c6c', cloth: '#3c8474', clothS: '#2a6054', accent: '#e8d8b0', pants: '#2c3c3a' } },
  ];
  const MASK = ['...oooooo...', '..oaaaaaao..', '.oabbaabbao.', '.obaabbaabo.', 'oabkkbbkkbao', 'oabwkbbwkbao', 'oaabbaabbaao', 'oaaaabbaaaao', '.oabaaaabao.', '.oaabkkbaao.', '..oaabbaao..', '...oooooo...'];
  const mask = (i) => pic('mask' + i, MASK, [{ a: '#ecbc3c', b: '#4a2c18', w: '#fff8d8' }, { a: '#f8f4ec', b: '#c83838', w: '#ffe880' }, { a: '#2c8c6c', b: '#f0c050', w: '#fff8d8' }, { a: '#3a3040', b: '#d8a840', w: '#ffe880' }].map((q) => Object.assign({ o: '#1a1014', k: '#1a1014' }, q))[i]);
  const PROP = {
    huqin: () => pic('huqin', ['.k...', 'kkk..', '.k...', 'kkk..', '.k...', '.k..h', '.k.h.', '.kh..', '.hk..', 'h.k..', '.kkk.', '.krk.', '.kkk.'], { k: '#6a3a20', h: '#f0e4c8', r: '#d89858' }),
    bowl: () => pic('bowlr', ['..www..', '.wwwww.', 'obbbbbo', '.obbbo.', '..ooo..'], { w: '#fffaf0', b: '#5a8cc0', o: '#2c4468' }),
  };
  const BX = 248, BY = 166;
  // 台上只剩一盞一盞熄掉的燈：上面的木框和時間不要蓋到
  const dim = (g, k) => { if (k <= 0) return; for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(14,8,30,${(k * (i + 0.5) / 12).toFixed(3)})`; g.fillRect(0, 20 + i * 2, 320, 2); } g.fillStyle = `rgba(14,8,30,${k.toFixed(3)})`; g.fillRect(0, 44, 320, 136); };
  S.ban = (g, dt, o) => {
    if (o.out) { o.al -= dt * 1.4; if (o.al <= 0) return false; } else o.al = Math.min(1, o.al + dt * 4);
    const t = o.t, T = Explore.t || 0, stand = o.row || o.end;
    if (o.end) { dim(g, o.al * 0.6 * (Math.floor(Math.min(3, t / 1.3)) / 3)); }
    const off = o.end ? cl((t - 3.6) / 1.2) : 0;   // 燈都熄了，台上的人也跟著不見
    g.save();
    try {
      g.globalAlpha = o.al;
      if (o.row || o.end) for (const [i, c] of CAST.entries()) {
        const s = o.end ? 99 : t - i * 0.28, x0 = 262, d = c.x - x0, u = cl(s / (0.5 + Math.abs(d) / 62)), w = u < 1 && u > 0; if (u <= 0) continue;
        const b = o.end ? 0 : seg(t, 2.9, 3.2) - seg(t, 4.1, 4.5), x = x0 + d * u, y = lerp(154, BY, Math.min(1, u * 2));
        man(g, c.look, x, y, { a: Math.min(1, s * 4) * (1 - off), step: w ? s * 7 : null, left: d < 0 && u < 1, bow: b }); if (c.prop) put(g, PROP[c.prop](), x + (c.prop === 'bowl' ? -7 : 7), y - 12 + R0(b * 4), Math.min(1, s * 4) * (1 - off));
      }
      if (stand) { const b = o.end ? 0 : seg(t, 2.9, 3.2) - seg(t, 4.1, 4.5); man(g, OLD, BX, BY, { left: true, bow: b, a: 1 - off }); }
      else { g.save(); try { g.translate(BX, BY); g.scale(2, 2); Seat214.draw(g, { look: OLD, x: 0, y: 0, face: -1 }, { x: 0, y: 0, k: 'floor', f: -1 }, 1, null); } finally { g.restore(); } }
      // 臉上的面具一張一張拿下來，疊在旁邊；後面的事都是拿完以後
      const n = o.box || stand ? 9 : t, at = (i) => 0.7 + i * 0.75, px = 226, py = 158;
      for (let i = 3; i >= 0; i--) if (n < at(i)) put(g, mask(i), BX - 1 + (n > at(i) - 0.12 ? -1 : 0), BY - 21);   // 還戴在臉上的
      for (let i = 0; i < 4; i++) { const u = seg(n, at(i), at(i) + 0.4); if (u > 0) put(g, mask(i), lerp(BX - 1, px + (i & 1 ? 1 : -1), u), lerp(BY - 21, py - i * 3, u) - Math.sin(u * PI) * 9, 1 - off); }
      // 從惡霸那張臉上拆下來的鬍子，放回木盒子
      if (o.box || stand) {
        const u = stand ? 1 : seg(t, 0.5, 1.5), q = stand ? cl(1 - t * 3) * (o.end ? 0 : 1) : 1, c = pic('box', ['.oooooooooooo.', 'oHHHHHHHHHHHHo', 'ohhhhhyyhhhhdo', 'ohhhhhyyhhhhdo', 'oddddddddddddo', '.oooooooooooo.'], { o: '#2c1810', H: '#d89858', h: '#a8683c', d: '#7c4828', y: '#f0c850' });
        put(g, c, 204, 163, q); if (u < 1) put(g, pic('beard', ['ooo....ooo', '.ooooooooo', '..oooooo..', '...oooo...', '....oo....', '....o.....'], { o: '#2a2028' }), lerp(px, 204, u), lerp(148, 158, u) - Math.sin(u * PI) * 12);
      }
      if (o.end) { const a = cl((t - 3.9) / 0.9); put(g, pic('fan', ['....wwwwwww....', '..wwrwwwwwrww..', '.wwwwrrrrrwwww.', 'wwwrwwwwwwwrwww', '.ww..wwkww..ww.', '...k..kkk..k...', '.....k.k.k.....', '.......k.......'], { w: '#fff4dc', r: '#d8483c', k: '#7c4828' }), BX, BY - 4, a); if (a > 0) for (let i = 0; i < 3; i++) { const k = (T * 0.5 + i / 3) % 1; alpha(g, a * (1 - k) * 0.7, () => rr(g, BX - 8 + i * 8, BY - 10 - k * 9, 1, 1, '#fff0b8')); } }
    } finally { g.restore(); }
  };
  S.clap = (g, dt, o) => !o.out;   // 台下的影子站起來拍手（人影在 art-10 的 HC3.crowd）
  // ---------- 中元鬼市：斷掉的那半截秤，盤子翻在地上，骷髏頭滾出來停在旁邊（畫在最前面，後來跑進來的人站在它後面） ----------
  Act159.AIR.push([/^長秤斷成兩截，掌櫃坐倒在地上/, 'scale', {}]);
  const SCALE = ['.............................oooo.........', '............................obbbbo........', '....oooooooooo.............obbbbbho.......', '...owwwwwwwwwwo...........obbbbbbhho......', '..owwwwDDDDDwwwy..........obooboohho......', '.owwYDDDDDDDDDYYyy........obooboohho......', 'owwwdddddddddddYYoy.......obbbbbbhho......', 'oYYYddddddddddYYYo.yyo.....obbobbho....o..', '.oYYYdddYYYYYYYYyyy.owoooooohbhbhboooooko.', '..oddddddddddddo...ywwwkYkkYkkYkkYkkYkkYho', '...oddddddddddo..yyyywKKKKKKKKKKKKKKKKKKo.', '....ooooooooyyyyy....ooooooooooooooooooo..', '..........................................'];
  S.scale = (g, dt, o) => {
    if (o.out) { o.al -= dt * 2; if (o.al <= 0) return false; } else o.al = Math.min(1, o.al + dt * 3);
    const c = pic('scale', SCALE, { o: '#1c1420', w: '#fff0b0', Y: '#e8b848', d: '#b07c2c', D: '#7c5420', y: '#c89838', k: '#8a5c38', K: '#64402c', h: '#c8bca8', b: '#f4ecd8' }); alpha(g, o.al * 0.35, () => rr(g, 166, 177, 40, 2, '#000')); put(g, c, 186, 172, o.al);
  };
  // 單純的戲園：他鞠完躬，燈一盞一盞熄掉
  S.lamps = (g, dt, o) => { if (o.out) { o.al -= dt; if (o.al <= 0) return false; } else o.al = Math.min(1, o.t); dim(g, o.al * 0.5 * (Math.floor(Math.min(3, o.t / 1.2)) / 3)); };

  // ---------- 蜃樓綠洲：手掌大的老蛤、裝進水袋、走遠的駝隊、一排腳印 ----------
  Act159.DOWN.push([/^大殼合了起來，往沙子底下沉/, 'oldclam', { shut: true, sink: 8, sinkTo: 66, sec: 4 }]);
  Act159.AIR.push(
    [/^那個比屋子還大的殼，裡面是空的/, 'clam', {}],
    [/^你把剩下的井水倒在一起，把牠放進水袋裡/, 'clam', { bag: 1 }],
    [/^叮，叮，咚。領頭的商人牽起駱駝/, 'camels', {}],
    [/^沙子上留下了一排腳印，直直的/, 'steps', {}], [/^沙子上留下了一排腳印，直直的/, 'clam', { out: true }],   // 水袋已經揹在身上了
    [/^大殼合了起來，往沙子底下沉/, 'seafog', {}],
  );
  S.clam = (g, dt, o) => {
    if (o.out) { o.al -= dt * 2; if (o.al <= 0) return false; } else o.al = Math.min(1, o.al + dt * 3);
    const d = UI.dlg, l = d && d.lines[d.i], say = l && l[0] && l[0].name === '老蜃', T = Explore.t || 0, open = say && Math.floor(T * 5) % 3 > 0;
    const C = { o: '#2c2438', h: '#e0d0dc', a: '#b0a0b8', b: '#806e90', k: '#4c3c58', p: '#e0909c', w: '#fff8fc' };
    const c = open ? pic('clamO', ['....oooooo....', '..oohahahaoo..', '.ohakahahkaho.', 'oahakhahakahao', 'okkkkkkkkkkkko', 'okppppwwppppko', 'obakabahabkabo', '.obabkabababo.', '..oobababboo..', '....oooooo....'], C) : pic('clamC', ['..............', '....oooooo....', '..oohahahaoo..', '.ohakahahkaho.', 'oahakhahakahao', 'okppkpppkppkpo', 'obakabahabkabo', '.obabkabababo.', '..oobababboo..', '....oooooo....'], C);
    const bag = pic('bag', ['...oooooooooo...', '..oBBwBBBBwBBo..', '.odoBBBBBBBBodo.', '.odloooooooolDo.', 'oddllddddddddDDo', 'odllddddddddddDo', 'odllddddddddddDo', 'oddlddddddddddDo', 'oddddddddddddDDo', '.oDddddddddddDo.', '..oDDDDDDDDDDo..', '...oooooooooo...'], { o: '#2c1810', B: '#58b0c8', w: '#d8f8ff', l: '#d89860', d: '#a86c3c', D: '#74441f' });
    g.save();
    try {
      g.globalAlpha = o.al; const x0 = 176, y0 = 166, bx = 154, by = 164;
      if (!o.bag) { g.fillStyle = 'rgba(40,20,50,0.35)'; g.fillRect(x0 - 6, y0 + 4, 13, 2); put(g, c, x0, y0); return; }
      const u = seg(o.t, 0.5, 1.15), a = Math.min(1, o.t * 4); g.fillStyle = 'rgba(40,20,50,0.35)'; g.fillRect(bx - 7, by + 5, 15, 2);
      if (u < 1) put(g, c, lerp(x0, bx, u), lerp(y0, by - 5, u) - Math.sin(u * PI) * 20);
      put(g, bag, bx, by, a);
      for (let i = 0; i < 8; i++) { const k = seg(o.t, 1.12, 1.6); if (k > 0 && k < 1) { const s = (i - 3.5) / 3.5; rr(g, bx + s * k * 13, by - 6 - Math.sin(k * PI) * (11 - Math.abs(s) * 5), 2, 2, i & 1 ? '#d8f8ff' : '#58b0c8'); } }
      // 牠吐的泡泡：冒出水面，往上飄一小段就破掉；牠說話的時候多冒幾個
      for (let i = 0; i < 3; i++) { const q = (o.t - 1.9) / (say ? 1 : 2.4) - i * 0.34, k = q % 1; if (q < 0 || (!say && i)) continue; const X = bx - 1 + (i - 1) * 3 + Math.sin(k * 7 + i) * 2, Y = by - 7 - k * 17, r = k < 0.2 ? 2 : 4; if (k < 0.88) { rr(g, X + 1, Y, r - 2 || 1, 1, '#f4ffff'); rr(g, X, Y + 1, 1, r - 2 || 1, '#d8f8ff'); rr(g, X + r - 1, Y + 1, 1, r - 2 || 1, '#8cc8d8'); rr(g, X + 1, Y + r - 1, r - 2 || 1, 1, '#8cc8d8'); } else for (const [a2, b2] of [[-1, -1], [4, -1], [-1, 4], [4, 4]]) rr(g, X + a2, Y + b2, 1, 1, '#f4ffff'); }
    } finally { g.restore(); }
  };
  // 駝隊沿著沙丘走遠：被破船和大殼擋住的地方不畫；廚子最後一個跟上去
  S.camels = (g, dt, o) => {
    if (!Kit245.caravan) return false; if (o.out) { o.al -= dt; if (o.al <= 0) return false; } else o.al = Math.min(1, o.t * 1.5);
    const x = 196 - o.t * 7.5, y = (X) => (X > 118 ? 133 + Math.sin(X * 0.07) * 1.2 : 125 + Math.pow((X - 44) / 26, 2) * 1.4);
    if (x < -90) return false;
    g.save(); try { g.beginPath(); g.rect(0, 90, 26, 60); g.rect(39, 90, 19, 60); g.rect(123, 90, 92, 60); g.clip(); Kit245.caravan(g, x, y, Math.floor(o.t * 4), o.al * 0.92); } finally { g.restore(); }
  };
  S.steps = (g, dt, o) => {
    if (o.out) { o.al -= dt * 0.8; if (o.al <= 0) return false; } else o.al = 1;
    for (let i = 0; i < 15; i++) { const a = cl(o.t * 9 - i) * o.al; if (a <= 0) break; const k = i / 14, q = 1 - Math.pow(1 - k, 1.7), x = lerp(168, 146, q) + (i & 1 ? 2.4 : -2.4) * (1 - q * 0.75), y = lerp(177, 137, q), w = q < 0.45 ? 3 : q < 0.8 ? 2 : 1; alpha(g, a * 0.85, () => { rr(g, x, y, w, w > 2 ? 2 : 1, '#a86c58'); if (w > 1) rr(g, x, y + (w > 2 ? 2 : 1), w, 1, '#fff0d0'); }); }
  };
  // 沉到一半，殼縫裡又飄出來的那一點霧
  S.seafog = (g, dt, o) => {
    if (o.out) { o.al -= dt; if (o.al <= 0) return false; } else o.al = Math.min(1, Math.max(0, o.t - 1.6));
    for (let i = 0; i < 14; i++) { const u = (o.t * 0.16 + i / 14) % 1, w = 10 + u * 34, x = 250 - u * 70 + Math.sin(u * 5 + i) * 9 + (H(i, 1, 9) - 0.5) * 50, y = 132 - u * 46; alpha(g, o.al * Math.sin(u * PI) * 0.4, () => { rr(g, x - w / 2, y, w, 3, '#f4e4f0'); rr(g, x - w / 2 + 3, y - 1, w - 6, 1, '#ffffff'); rr(g, x - w / 2 + 2, y + 3, w - 5, 1, '#c8b0d8'); }); }
  };
})();


// ===== [v246arms] 擂台對手手裡拿的東西：葫蘆、火鍋杓、蒲扇、大錘、風箱、九節鞭、燒火棍、船槳、鐵錨、鼓槌 =====
// 用途：原本二十四個人站著都拿同一把劍。MFX39.arms 是誰拿什麼（名字有「・甲」的照前面那段找），art-08 的 Move191.foeMotion 來查；
//       動作跟夥伴一樣是 Pose39 的動作表，一格就是人物圖的一格，站著垂在腳邊、蓄力舉起來、出手往前揮。
(() => {
  const M = POSE39_MOTIONS, IR = '#5c626c', IL = '#a8b0bc', ID = '#343840', WD = '#8a5a30', WL = '#b88450', DK = '#4c2c18', GO = '#e8c050', RE = '#d83830';
  // 沿著兵器的方向畫一格：l 是離手多遠，s 是往旁邊偏幾格
  const dot = (d, c, h, a, l, s = 0) => { const p = d.at(h.x, h.y, a, l), q = s ? d.at(p.x, p.y, a + 90, s) : p; d.px(c, q.x, q.y); };
  const hold = (len, draw, o) => (d, k, ph) => M._swing(d, k, ph, Object.assign({ len, draw: (h, a) => draw(d, h, a, k, ph) }, o));
  // 站著的時候手握在比較前面，兵器的頭剛好頓在地上；舉起來才整支伸出去
  const slide = (ph, k, a, b) => (ph === 'wind' ? P39.lerp(a, b, P39.ease(Math.max(0, (k - 0.1) / 0.9))) : b);
  const UP = { wa: [[0, -90], [1, -96]] }, FRONT = { wa: [[0, -38], [1, -85]] }, LOW = { wa: [[0, 62], [1, -85]] };
  const BIG = { keys: [[0, 10, 7], [0.35, 10, 7], [0.6, 12, 12], [1, 12, 12]], ang: [[0, -80], [0.35, -92], [0.6, 40], [1, 36]] };
  const ball = (d, x, y, r, C) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) d.px(i + j > r * 0.55 ? (j > 0 ? C[2] : C[1]) : j < 0 && i >= 0 ? C[0] : C[1], x + i, y + j); };
  Object.assign(M, {
    gourd46: hold(7, (d, h, a, k, ph) => { const L = slide(ph, k, 4.4, 6); dot(d, RE, h, a, 1); const n = d.at(h.x, h.y, a, L - 3), b = d.at(h.x, h.y, a, L); ball(d, Math.round(b.x), Math.round(b.y), 2, ['#ffdca0', '#dc9040', '#94501c']); ball(d, Math.round(n.x), Math.round(n.y), 1, ['#ffdca0', '#dc9040', '#b06c28']); dot(d, RE, h, a, L - 1.6); }),
    ladle46: hold(7, (d, h, a, k, ph) => { const L = slide(ph, k, 5.4, 7); d.ray(DK, h.x, h.y, a + 180, 1, 1); d.ray(WD, h.x, h.y, a, 0, 2); d.ray('#d88848', h.x, h.y, a, 3, L - 2); const b = d.at(h.x, h.y, a, L), x = Math.round(b.x), y = Math.round(b.y); ball(d, x, y, 1, ['#ffd8a0', '#d88848', '#9c5024']); d.px('#d83820', x, y); }),
    pfan46: hold(6, (d, h, a) => { d.ray(WD, h.x, h.y, a, 0, 2); const b = d.at(h.x, h.y, a, 5), x = Math.round(b.x), y = Math.round(b.y); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = i * i + j * j; if (q <= 10) d.px(q > 6 ? '#b07828' : (i - j) % 2 ? '#e0b458' : '#f4d88c', x + i, y + j); } }, FRONT),
    sledge46: hold(8, (d, h, a, k, ph) => { const L = slide(ph, k, 4, 6); d.ray(WD, h.x, h.y, a, L - 7, L); for (let s = -2; s <= 2; s++) for (let l = 0; l <= 2; l++) dot(d, s === 0 ? GO : l === 0 ? IL : l === 2 ? ID : IR, h, a, L + l, s); if (ph === 'act' && k > 0.5 && k < 0.85) d.glow(() => { for (let i = 0; i < 4; i++) d.px('#ffd070', 13 + i * 2, 17 - (i % 2) * 2); }, 0.9); }, BIG),
    bellows46(d, k, ph) {
      const q = ph === 'wind' ? -Math.round(P39.ease(k) * 2) : Math.round(P39.kf(k, [[0, -2], [0.25, 3], [0.7, 2], [1, 0]])), x = 7 + q; d.armTo('L', 5 + q * 0.6, 12);
      d.px(DK, x - 1, 9, 8, 7); d.px(WD, x, 10, 6, 5); d.px(WL, x, 10, 6, 1); d.px(DK, x, 12, 6, 1); d.px(GO, x, 10, 1, 5); d.px(GO, x + 5, 10, 1, 5); d.px(RE, x + 2, 11, 2, 1); d.px(IR, x + 7, 12, 2, 2); d.px(IL, x + 7, 12, 2, 1); d.armTo('R', x + 1, 13);
      if (ph === 'act' && k > 0.15 && k < 0.7) d.glow(() => { const s = P39.seg(k, 0.15, 0.7); for (let i = 0; i < 3; i++) d.px('#fff0d8', x + 10 + s * (4 + i * 3), 12 - i * s * 2, 2, 2); }, 0.8 * (1 - P39.seg(k, 0.3, 0.7)));
    },
    chain46(d, k, ph) {
      d.armTo('L', 1, 12); const C = ['#dfe6ee', '#9aa6b4', GO], link = (i, x, y) => d.px(C[i % 3], x, y), tip = (x, y) => { d.px('#ffffff', x, y); d.px(RE, x, y + 1); };
      if (ph === 'wind') { const e = P39.ease(k), h = d.armTo('R', P39.lerp(9, 10, e), P39.lerp(12, 7, e)); let x = h.x, y = h.y; for (let i = 1; i <= 8; i++) { const a = (P39.lerp(88, 200, e) + (i > 5 ? (i - 5) * P39.lerp(-52, 16, e) : 0)) * Math.PI / 180; x += Math.cos(a); y += Math.sin(a); link(i, x, y); } tip(x, y); return; }
      const h = d.armTo('R', P39.kf(k, [[0, 10], [0.25, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.25, 10], [1, 11]])), n = Math.round(P39.kf(k, [[0, 4], [0.3, 15], [0.6, 14], [1, 7]])), am = P39.kf(k, [[0, 3], [0.3, 0.6], [1, 2.2]]); let y = h.y;
      for (let i = 1; i <= n; i++) { y = h.y + Math.round(Math.sin(k * 12 - i * 0.7) * am * (1 - i / (n + 4))); link(i, h.x + i, y); } tip(h.x + n + 1, y);
    },
    poker46: hold(9, (d, h, a, k, ph) => { const L = slide(ph, k, 5.6, 9); d.ray(DK, h.x, h.y, a, L - 11, L - 3); d.ray('#8c2c18', h.x, h.y, a, L - 2, L - 2); d.ray('#ff7030', h.x, h.y, a, L - 1, L - 1); d.ray('#ffe890', h.x, h.y, a, L, L); d.glow(() => { const p = d.at(h.x, h.y, a, L - 0.5); d.px('#ff8030', p.x - 1, p.y - 1, 3, 3); }, 0.35); }),
    oar46: hold(10, (d, h, a) => { d.ray(WD, h.x, h.y, a, -5, 5); dot(d, '#e8d8b0', h, a, -5); for (let l = 5; l <= 10; l++) for (let s = -1; s <= 1; s++) { if (s && (l === 5 || l === 10)) continue; dot(d, l >= 9 ? '#e8f4f8' : s < 0 ? WL : s > 0 ? DK : WD, h, a, l, s); } }, Object.assign({}, BIG, UP)),
    anchor46: hold(8, (d, h, a, k, ph) => { const L = slide(ph, k, 5.4, 8); d.ray(IR, h.x, h.y, a, L - 8, L - 1); d.ray(IL, h.x, h.y, a, L - 6, L - 4); for (const s of [-2, -1, 1, 2]) { dot(d, IL, h, a, L - 7, s); dot(d, IR, h, a, Math.abs(s) > 1 ? L - 1 : L, s); } for (const s of [-3, 3]) { dot(d, IR, h, a, L - 2, s); dot(d, '#dfe6ee', h, a, L - 3, s); } dot(d, ID, h, a, L); }, BIG),
    // 空手的船家姑娘：拳頭擺在前面，出手是一腳
    kick46(d, k, ph) {
      const q = ph === 'wind' ? P39.ease(k) : 1; d.armTo('L', P39.lerp(4, 1, q), P39.lerp(11, 10, q)); d.armTo('R', P39.lerp(10, 7, q), P39.lerp(10, 11, q)); if (ph !== 'act') return;
      const s = P39.kf(k, [[0, 0], [0.25, 1], [0.6, 1], [1, 0]]), c = d.look.pants || '#2a3a4a', e = d.at(8, 14, P39.lerp(70, -14, s), P39.lerp(2, 6, s)); for (const o of [0, 1]) d.line(o ? PX.shade(c, -0.3) : c, 7, 14 + o, e.x, e.y + o); d.px('#6c4430', e.x, e.y - 1, 2, 3); d.px('#f4ecd8', e.x + 2, e.y - 1, 1, 3); if (k > 0.1 && k < 0.5) d.glow(() => d.line('#ffffff', e.x - 4, e.y - 2, e.x + 1, e.y - 3), 0.6);
    },
    // 蝴蝶停在手上，出手的時候一隻一隻飛出去
    wing46(d, k, ph) {
      const e = ph === 'wind' ? P39.ease(k) : 1, h = ph === 'wind' ? d.armTo('R', P39.lerp(10, 9, e), P39.lerp(11, 8, e)) : d.armTo('R', P39.kf(k, [[0, 9], [0.25, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.25, 9], [1, 10]])); d.armTo('L', P39.lerp(2, 0, e), P39.lerp(12, 10, e));
      const t = Move191.now(), C = d.look.ghost || /影/.test(d.look.nm || '') ? ['#c8b8f0', '#7858b8'] : ['#ffd8ec', '#e070b0'], fly = (x, y, n) => { const u = Math.floor(t * 7 + n) & 1; d.px('#3c2040', x, y); d.px(C[0], x - 1, y - 1); d.px(u ? C[1] : C[0], x + 1, y - 1); if (u) { d.px(C[0], x - 2, y - 2); d.px(C[1], x + 2, y - 2); } };
      if (ph === 'wind') { fly(h.x + 1, h.y - 1, 0); if (k > 0.3) { fly(h.x - 2, h.y - 4, 1); fly(h.x + 4, h.y - 4, 2); } return; }
      for (let i = 0; i < 3; i++) { const s = P39.seg(k, 0.12 + i * 0.1, 0.75 + i * 0.1); if (s < 1) fly(h.x + 1 + s * 14, h.y - 1 - i * 2 + Math.sin(s * 5 + i) * 1.6, i); }
    },
    saber46: hold(7, (d, h, a) => { d.ray(DK, h.x, h.y, a + 180, 1, 1); dot(d, GO, h, a, 1, -1); dot(d, GO, h, a, 1); dot(d, GO, h, a, 1, 1); for (let l = 2; l <= 8; l++) { const s = Math.sin((l - 1) / 7 * Math.PI) * 1.7; dot(d, '#8c9cb0', h, a, l, s - 1); dot(d, l === 8 ? '#ffffff' : '#e8f0f8', h, a, l, s); } }, LOW),
    mallet46: hold(7, (d, h, a, k, ph) => { const L = slide(ph, k, 4.2, 6.4); d.ray(WD, h.x, h.y, a, L - 8, L - 2); dot(d, GO, h, a, L - 2); const b = d.at(h.x, h.y, a, L); ball(d, Math.round(b.x), Math.round(b.y), 2, ['#ffe0b0', '#c86830', '#7c3818']); }),
    bmallet46: hold(7, (d, h, a, k, ph) => { const L = slide(ph, k, 4.2, 6.4); d.ray(DK, h.x, h.y, a, L - 8, L - 2); dot(d, GO, h, a, L - 2); const b = d.at(h.x, h.y, a, L); ball(d, Math.round(b.x), Math.round(b.y), 2, ['#ffa090', '#d83030', '#74141c']); }),
    // 三根銀針夾在指縫裡
    needle46(d, k, ph) { M.needle(d, k, ph); if (ph !== 'wind') return; const e = k, x = P39.lerp(9, 10, e), y = P39.lerp(12, 8, e); for (const [i, o] of [[0, -0.4], [1, 0.5], [2, 1.4]]) { d.px('#ffffff', x + 1 + o, y - 2 + Math.abs(i - 1)); d.px('#c0d0e0', x + 0.6 + o * 0.5, y - 1); } },
    // 指尖一點紫光
    sip46(d, k, ph) {
      const e = ph === 'wind' ? P39.ease(k) : 1; d.armTo('L', P39.lerp(2, 5, e), 12); const h = ph === 'wind' ? d.armTo('R', P39.lerp(10, 9, e), P39.lerp(12, 9, e)) : d.armTo('R', P39.kf(k, [[0, 9], [0.25, 12], [1, 11.5]]), P39.kf(k, [[0, 9], [0.25, 10], [1, 10]]));
      d.px(d.skin, h.x + 1, h.y); d.glow(() => { d.px('#a848e0', h.x + 1, h.y - 1, 3, 3); d.px('#ecc8ff', h.x + 2, h.y); }, ph === 'wind' ? 0.45 + 0.5 * k : 0.9); if (ph === 'act') for (let i = 0; i < 4; i++) { const s = ((k * 2 + i / 4) % 1); d.px(i % 2 ? '#58b8ff' : '#b8f0ff', h.x + 14 - s * 11, h.y + Math.round(Math.sin(s * 6 + i) * 1.6)); }
    },
  });
  MFX39.arms = { '醉武公': 'gourd46', '厲寒衣': 'blade', '小葫蘆': 'gourd46', '辣妹子': 'ladle46', '麻三椒': 'pfan46', '石燧': 'sledge46', '石星兒': 'bellows46', '祝離': 'chain46', '岑竹': 'poker46', '海老大': 'oar46', '鐵錨': 'anchor46', '海燕': 'kick46', '月下狐娘': 'palm', '月影': 'palm', '翩翩': 'wing46', '蝶影': 'wing46', '康伏延': 'saber46', '幻身': 'saber46', '程鐵衣': 'spear', '卜叔': 'mallet46', '宋三針': 'needle46', '血手廚魔': 'cleaver', '血鼓使': 'bmallet46', '噬氣使': 'sip46' };
})();

// ===== [v246eqdown] 後話「打倒異種以後」的三十場：妖物倒在地上、掉出來的東西看得到，夥伴自己走過去拿 =====
// 用途：這些對話原本只有旁白在講，畫面上是空的。E 是每一場：who 誰走出隊伍；at 旁白，唸到第幾句就換第幾段；
//       go 走路 [第幾段, 晚幾秒, 走到哪裡, { sit 蹲下、left 面向左、up 踮高幾點、v 走多快 }]；draw(g, q) 畫東西
//  ・q.s(k) 第 k 段開始以後過了幾秒（還沒到是 -1）；q.r(k) 第 k 段、而且夥伴已經走到定位以後過了幾秒——手要做的事用這個，點得再快也不會東西先飛過去；q.hx、q.hy 夥伴的手；q.a 濃淡；q.add 放粒子；q.foe 畫倒下的妖物（大小、位置跟戰鬥裡一樣）
//  ・對話結束：東西淡掉，夥伴走回隊伍裡。走出去的人記在 Explore.cam.who，畫隊伍的地方（explore.js）會看
(function () {
  if (typeof Act159 === 'undefined' || !Act159.kit || typeof Elite86 === 'undefined') return;
  const { H, cl, R0, rr, alpha, pic, put, man, ease, seg, lerp, bez } = Act159.kit, PI = Math.PI, sin = Math.sin, cos = Math.cos, GY = 166;
  const E = Act159.ELITE = {};
  // ---------- 倒下的妖物 ----------
  const LOOK = new WeakMap();
  // 染一層顏色（光熄掉、鐵皮剝掉）：留白照抄，位置才對得上
  const tint = (c, col, k) => { let m = LOOK.get(c); if (!m) LOOK.set(c, m = {}); const key = col + k; if (!m[key]) { const n = PX.canvas(c.width, c.height), g = n.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); n.pad43 = c.pad43; m[key] = n; } return m[key]; };
  const spr = (id, pose, f) => { const w = Explore.foeW(id, true); Elite86.drawEl = id; try { return pose === 'die' ? MonArt.poseSprite(id, w / 2, 'die', 200 + f) : Act159.downSprite(id, w / 2, pose, f || 0); } finally { Elite86.drawEl = null; } };
  // pose 姿勢（die 是散掉的第 f 格）；rot 'L'／'R' 頭朝左／右躺平、flip 肚子朝天、mirror 面向右；sink 往下沉幾點（腳藏到地面下）；dy 往下挪；tint [顏色, 幾成]；only／not 只畫、不畫 [左, 上, 右, 下]（身體的幾成）
  const foe = (g, id, o = {}) => {
    const w = Explore.foeW(id, true), x = o.x == null ? 240 : o.x, F = o.foot || GY, dy = o.dy || 0; let c = spr(id, o.pose || 'hurt', o.f); if (!c) return w;
    if (o.tint) c = tint(c, o.tint[0], o.tint[1]);
    const q = MonArt.padRect(c, 0, 0, w, w), a0 = g.globalAlpha;
    g.save();
    try {
      g.globalAlpha = a0 * cl(o.a == null ? 1 : o.a);
      if (o.sh !== 0 && !Explore.shadeless()) { const sw = w * (o.sh || 0.74); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(R0(x - sw / 2), F - 2, R0(sw), 3); }
      if (!o.free) { g.beginPath(); g.rect(0, 0, 320, F + 1); g.clip(); }
      if (o.rot === 'L') { g.translate(R0(x - w / 2), F + dy); g.rotate(-PI / 2); } else if (o.rot === 'R') { g.translate(R0(x + w / 2), F - w + dy); g.rotate(PI / 2); }
      else { g.translate(R0(o.mirror ? x + w / 2 : x - w / 2), R0(o.flip ? F + dy : F - w + (o.sink || 0) + dy)); g.scale(o.mirror ? -1 : 1, o.flip ? -1 : 1); }
      if (o.only) { const [l, t, r, b] = o.only; g.beginPath(); g.rect(l * w, t * w, (r - l) * w, (b - t) * w); g.clip(); }
      if (o.not) for (const [l, t, r, b] of Array.isArray(o.not[0]) ? o.not : [o.not]) { g.beginPath(); g.rect(-w, -w, w * 3, w * 3); g.rect(l * w, t * w, (r - l) * w, (b - t) * w); g.clip('evenodd'); }
      g.drawImage(c, 0, 0, c.width, c.height, q[0], q[1], q[2], q[3]);
    } finally { g.restore(); }
    return w;
  };
  // ---------- 小東西 ----------
  const halo = (g, x, y, r, c, a) => { const a0 = g.globalAlpha; g.save(); try { g.globalCompositeOperation = 'lighter'; Env201.halo(g, x, y, r, 5, c, a * a0); } finally { g.restore(); } };
  const glint = (g, x, y, k, c = '#ffffff') => { const n = R0(k * 3); if (n <= 0) return; rr(g, x - n, y, n * 2 + 1, 1, c); rr(g, x, y - n, 1, n * 2 + 1, c); };
  const wink = (T, p, d = 0.16) => { const u = ((T / p) % 1 + 1) % 1; return u < d ? sin(u / d * PI) : 0; };   // 每 p 秒閃一下
  const toss = (u, x0, y0, x1, y1, h) => [lerp(x0, x1, u), lerp(y0, y1, u) - sin(cl(u) * PI) * h];
  const dot = (g, x, y, r, c) => { for (let j = -r; j <= r; j++) { const s = R0(Math.sqrt(r * r + r * 0.6 - j * j)); rr(g, R0(x) - s, R0(y) + j, s * 2 + 1, 1, c); } };
  const line = (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) rr(g, lerp(x0, x1, i / n), lerp(y0, y1, i / n), w, w, c); };
  const spin = (g, c, x, y, a, k = 1) => { g.save(); try { g.translate(R0(x), R0(y)); g.rotate(R0(a / (PI / 2)) * PI / 2); g.scale(k, k); g.drawImage(c, -(c.width >> 1), -(c.height >> 1)); } finally { g.restore(); } };
  const pictures = {}, make = (key, w, h, fn) => { if (!pictures[key]) { const c = PX.canvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); pictures[key] = c; } return pictures[key]; };   // 每一場自己畫的小圖，畫一次就留著
  // 布包：把東西包起來抱著。c 布的亮、中、暗
  const wrap = (key, c) => pic('wrap' + key, ['....o....o....', '...oao..oao...', '....oaooao....', '.....obbo.....', '...ooabbooo...', '..oaaabbbbco..', '.oaaabbbbbbco.', '.oaabbbbbbcco.', '.oabbbbbbbcco.', '.obbbbbbccco..', '..obbbcccco...', '...oooooooo...'], { o: c[3] || '#2c2028', a: c[0], b: c[1], c: c[2] });
  // 一灘散開的亮點往上飄（鬼魂、妖氣散掉）
  const fade = (g, t, x, y, w, h, n, C, dur = 2.4) => { for (let i = 0; i < n; i++) { const d = H(i, 1, 61) * 0.9, u = (t - d) / dur; if (u <= 0 || u >= 1) continue; const X = x + (H(i, 2, 61) - 0.5) * w + sin(u * 5 + i) * 5, Y = y - H(i, 3, 61) * h - u * 34; alpha(g, (1 - u) * 0.9, () => rr(g, X, Y, u < 0.4 ? 2 : 1, u < 0.4 ? 2 : 1, C[i % C.length])); } };
  // 一灘水：後面那道岸、水面、走動的亮紋
  const pool = (g, x, y, rx, ry, T) => {
    const W = ['#1c3a68', '#2c5c94', '#4488ba', '#78bcd8'];
    for (let j = -ry - 1; j <= ry + 1; j++) { const s = R0((rx + 2) * Math.sqrt(Math.max(0, 1 - (j / (ry + 1.5)) ** 2))); rr(g, x - s, y + j, s * 2, 1, j < 0 ? '#3a4a30' : '#64784a'); }
    for (let j = -ry; j <= ry; j++) { const s = R0(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2))); rr(g, x - s, y + j, s * 2, 1, j < -ry * 0.55 ? W[0] : j < ry * 0.2 ? W[1] : W[2]); }
    for (let i = 0; i < 13; i++) { const j = R0((H(i, 1, 33) * 2 - 1) * (ry - 1)), s = rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.5)) ** 2)) - 6, u = (H(i, 2, 33) + T * (0.03 + H(i, 3, 33) * 0.03)) % 1, w = 3 + R0(H(i, 4, 33) * 7), X = x - s + u * (s * 2 - w); alpha(g, Math.min(1, sin(u * PI) * 2) * 0.8, () => rr(g, X, y + j, w, 1, i % 4 ? W[3] : '#e0f6ff')); }
  };
  const ring = (g, x, y, r, c, a) => { const n = Math.max(8, R0(r * 3)); alpha(g, a, () => { for (let i = 0; i < n; i++) { const q = i / n * PI * 2; rr(g, x + cos(q) * r, y + sin(q) * r * 0.3, 2, 1, c); } }); };

  const jolt = (q, k, v) => { if (!q.o['j' + k]) { q.o['j' + k] = 1; Explore.shake = Math.max(Explore.shake || 0, v); } };   // 大東西砸到地上，畫面震一下（每一下只震一次）

  // ---------- 演 ----------
  Act159.SHOW.elite = (g, dt, o, add) => {
    const e = E[o.key], r = Explore.run, i = r && e ? r.party.indexOf(e.who) : -1; if (i < 0) return false;
    o.T = (o.T || 0) + dt; if (!o.at) o.at = []; if (o.at[o.n] == null) o.at[o.n] = o.T;
    for (let k = o.n - 1; k >= 0; k--) if (o.at[k] == null) o.at[k] = o.T - 9;   // 點得太快、跳過去的那幾段算已經演完
    o.al = o.out ? o.al - dt * 2 : Math.min(1, o.al + dt * 3);
    const s = (k) => (o.at[k] == null ? -1 : o.T - o.at[k]), A = o.ar || (o.ar = []), rr0 = (k) => (k < o.n && A[k] == null ? 9 : A[k] == null ? -1 : o.T - A[k]), W = Explore.cam.who || (Explore.cam.who = {}), me = W[e.who] || (W[e.who] = { dx: 0, step: null, sit: 0, low: 0, left: false, up: 0 }), home = Explore.px(i) + 12 - Explore.cam.dx;
    const go = o.out ? null : e.go.filter(([k, d], i) => (i && e.go[i - 1][0] === k ? rr0(k) : s(k)) >= d).pop(), x = (go && go[3]) || {}, d = (go ? go[2] - home : 0) - me.dx;
    if (Math.abs(d) > 0.5) {
      me.up = 0;
      if (me.low > 0) me.low = Math.max(0, me.low - dt * 26); else { const v = (x.v || (o.out ? 92 : 78)) * dt; me.dx += Math.sign(d) * Math.min(Math.abs(d), v); me.step = (me.step || 0) + dt * (x.v ? 5 : 8); me.left = d < 0; }
    } else { me.step = null; me.left = !!x.left; me.up = x.up || 0; me.low = cl(me.low + Math.sign((x.sit ? 6 : 0) - me.low) * dt * 26, 0, 6); if (!x.sit && me.low < 0.5) me.low = 0; }
    me.sit = R0(me.low); if (me.step == null && A[o.n] == null) A[o.n] = o.T;
    if (e.snd && !o.out) { const S = o.snd || (o.snd = {}); e.snd.forEach((w, n) => { const late = (w[0] === 'r' ? rr0(w[1]) : s(w[1])) - w[2]; if (late < 0 || S[n]) return; S[n] = 1; if (late < 0.4 && !Snd180.quiet()) Act180.say(w[3], w[4] || 1); }); }   // 動作做到那一下才響；跳過去的不補
    if (o.al <= 0) return Math.abs(me.dx) > 0.5;
    const cx = home + me.dx, q = { o, s, r: rr0, T: o.T, a: o.al, add, me, cx, hx: R0(cx + (me.left ? -8 : 8)), hy: 153 + me.sit - me.up, near: me.step == null, foe: (id, p) => foe(g, id, p) };
    g.save(); try { g.globalAlpha = o.al; e.draw(g, q); } finally { g.restore(); }
  };
  const scene = (key, who, at, go, draw) => { E[key] = { who, at, go, draw }; at.forEach((re, n) => Act159.AIR.push([re, 'elite', { key, n }])); };

  // ---------- 阿蓮：蟠桃樹王倒了，最高的枝頭還掛著一顆桃子 ----------
  const PEACH = () => pic('peach', ['.....gg......', '....gGGg.....', '..oooGooo....', '.oPPopPPpoo..', 'oPWPPoPPPppo.', 'oPWPPoPPPpro.', 'oPPPPoPPPrro.', '.oPPPoPPprro.', '..oPPoPprro..', '...oopproo...', '.....ooo.....'], { o: '#5c1830', P: '#ff9aa8', p: '#f0607c', r: '#c83858', W: '#fff0f0', g: '#2c5c30', G: '#78b850' });
  scene('peach', 'lian', [/^蟠桃樹王一倒，滿樹的花/, /^阿蓮踮起腳摘下那顆桃子/], [[0, 1.6, 200, {}], [1, 0, 200, { up: 3 }], [1, 1.1, 200, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), sh = t < 0.5 ? R0(sin(t * 40) * 2 * (1 - t * 2)) : 0;
    q.foe('peachspirit', { rot: 'L', x: 254, dy: 22 + sh, sh: 0.9 });
    for (let i = 0; i < 13; i++) { const X = 264 + H(i, 1, 7) * 20, Y = 139 + H(i, 2, 7) * 15; rr(g, X, Y, 1, 2, '#b88458'); if (i % 3) rr(g, X + 1, Y + (i & 1), 1, 1, '#b88458'); }   // 樹皮上刻的名字
    q.add(t < 1.3 ? 46 : 5, () => ({ k: 'petal', x: 200 + Math.random() * 90, y: 84 + Math.random() * 40, vx: -10 + Math.random() * 14, vy: 16 + Math.random() * 22, life: 3.6, c: ['#ffc0d8', '#ff90b8', '#fff0f6'][Math.floor(Math.random() * 3)] }));
    const k = seg(u, 0.8, 1.15), px = lerp(210, q.hx, k), py = lerp(119, q.hy, k); line(g, 224, 128, 217, 117, '#4a2c20', 2); line(g, 217, 117, 211, 113, '#4a2c20', 2); rr(g, 214, 111, 5, 3, '#68a848'); rr(g, 220, 116, 4, 3, '#4c8840'); if (u > 0.3 && u < 1.1) { rr(g, q.cx + 6, 124, 3, 20, '#e8dcc8'); rr(g, q.cx + 6, 122, 3, 3, '#f0c8a8'); } if (u < 1.5) { halo(g, px, py, 14, '#ff90a0', 0.09); put(g, PEACH(), px, py); glint(g, px - 3, py - 3, wink(q.T, 1.7, 0.3)); }
    else put(g, wrap('w', ['#ffffff', '#ece6da', '#c8bca8']), q.hx - 2, q.hy + 1);
  });

  // ---------- 蘇嵐：鬃毛上的火暗下來，割一把包起來 ----------
  scene('mane', 'qing', [/^火鬃戰駒倒下了，鬃毛上的火/, /^蘇嵐割下一把鬃毛/], [[0, 2, 180, { sit: 1 }], [1, 1.5, 180, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), k = cl(1 - (t - 0.6) / 3.2), sink = 31;
    const HD = [-0.2, -0.2, 0.37, 0.46], horse = (p) => { q.foe('warhorse', Object.assign({ sink, not: HD }, p)); q.foe('warhorse', Object.assign({ sink: sink + 15, x: 237, only: HD }, p, { sh: 0 })); }; horse({ tint: ['#140810', 0.5] }); if (k > 0) { const a0 = g.globalAlpha; g.globalAlpha = a0 * k; horse({ sh: 0 }); g.globalAlpha = a0; }
    const M = [[205, 125], [208, 130], [212, 135], [215, 141], [219, 147], [281, 140], [284, 146]];   // 鬃毛和尾巴
    M.forEach(([x, y], i) => { const f = 0.5 + 0.5 * sin(q.T * 7 + i * 1.9), h = R0((2 + f * 4) * k); for (let j = 0; j < h; j++) rr(g, x + sin(q.T * 9 + j + i) * 0.8, y - j, 2, 1, j < h * 0.4 ? '#fff0a0' : j < h * 0.75 ? '#ffb040' : '#f05820'); alpha(g, 0.5 + f * 0.5, () => rr(g, x, y, 2, 1, '#d83818')); });
    halo(g, 212, 136, 26, '#ff6020', 0.02 + 0.1 * k); q.add(9 * k, () => ({ k: 'ember', x: 204 + Math.random() * 20, y: 134, vx: (Math.random() - 0.5) * 8, vy: -16, life: 1, c: '#ffb050' }));
    if (u > 0.5) { if (u < 1.3) { for (let i = 0; i < 4; i++) line(g, q.hx - 3 + i * 2, q.hy - 3 - (i & 1), q.hx - 4 + i * 2 + R0(sin(q.T * 6 + i)), q.hy + 5, i & 1 ? '#ff8a30' : '#d83818'); } else put(g, wrap('g', ['#c8d4c0', '#94a890', '#6c8068']), q.hx - 2, q.hy); halo(g, q.hx - 1, q.hy + 1, 11, '#ff7a30', 0.08 + 0.02 * sin(q.T * 4)); }
  });

  // ---------- 鐵兒：鐵羽捲上去再叮叮噹噹落一地；斷劍堆上的巢 ----------
  const FEA = (n) => pic('fea' + n, n ? ['..oooooooooooo..', '.oWWbbbbbbbbddo.', 'oWbbdbbdbbdbbddo', '.obbbbbbbbbbdoo.', '..ooooooooooo...'] : ['..ooooo.', '.oWbbddo', 'oWbdbbdo', '.ooooooo'], { o: '#141c30', W: '#e8f4ff', b: '#7088b0', d: '#40547c' });
  const NEST = () => pic('nest', ['......k..........k......', '..k...k....K.....kk...k.', '..kk..kk...K....kk...kk.', '...kk..ROOoBBRoG..k.kk..', '....kRoOoBRRooBBoRoGk...', '...RooBBRoooGoRRoBBoRo..', '..oRBoORRoBBooGGoRoOBoR.', '..RooGGoBoRRoOOBoooRRoB.', '...oRRooBBooRoGGoRRBoo..', '.kkk.ooRRoBBoooRoBo..kkk', 'KKKkkkkkkKKKkkkkkkKKkkkK', '..kkkKKkkkkkkKKKkkkkkk..'], { k: '#6c7890', K: '#a8b8d0', R: '#c83840', O: '#e8a848', B: '#4868b0', G: '#5c9070', o: '#3c2430' });
  scene('nest', 'tie', [/^寒鐵鴉王倒下的時候，一陣冷風/, /^旁邊的斷劍堆上有一個巢/, /^鐵兒撿起一根最長的寒鐵翎/], [[1, 0.3, 154, {}], [2, 0, 158, { sit: 1 }], [2, 1.9, 158, {}]], (g, q) => {
    const t = q.s(0), u = q.r(2), n = q.s(1);
    q.foe('swordcrow', { sink: 20, x: 218 }); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(264, 164, 48, 3); put(g, NEST(), 288, 155, 1, 48, 24); if (n > 0) glint(g, 276 + H(R0(q.T), 1, 3) * 24, 146 + H(R0(q.T), 2, 3) * 8, wink(q.T, 1.3, 0.3));
    for (let i = 0; i < 15; i++) {   // 捲上去、繞一圈、落下來彈一下
      const d = 0.15 + H(i, 1, 9) * 0.5, v = t - d, gx = 176 + ((i * 41) % 104), gy = 163 + H(i, 3, 9) * 12, a = v * 5 + i; if (v < 0) continue;
      if (v < 1.5) spin(g, FEA(0), 218 + cos(a) * (14 + v * 26), 140 - v * 42 + sin(a) * 8, a); else { const w = cl((v - 1.5) / 0.55), b = v - 2.05, y = w < 1 ? lerp(77 + sin(a) * 8, gy, w * w) : gy - Math.abs(sin(cl(b / 0.35) * PI)) * 4; spin(g, FEA(0), lerp(218 + cos(7.5 + i) * 53, gx, w), y, w < 1 ? a : i); if (b > 0 && b < 0.2) glint(g, gx, gy - 2, 1 - b * 5, '#d8f0ff'); }
    }
    if (u > 0.5) { const j = u > 1 && u < 1.6 ? R0(sin(q.T * 50)) : 0, k = u < 1 ? seg(u, 0.5, 1) : 1; put(g, FEA(1), lerp(170, q.hx + 2, k) + j, lerp(165, q.hy, k)); if (u > 0.9) for (let i = 0; i < 4; i++) { const w = (q.T * 0.6 + i / 4) % 1; alpha(g, (1 - w) * 0.6, () => rr(g, q.hx - 3 + i * 3, q.hy - 3 - w * 10, 2, 1, '#e0f4ff')); } } else put(g, FEA(1), 170, 165);
  });

  // ---------- 白墨：星光照在月宮兔將的白毛上 ----------
  const TUFT = () => pic('tuft', ['.o.o.oo..', 'oWoWoWWo.', 'oWWWWWWWo', 'oWWwWWwWo', '.oWwWwWo.', '.oWwwwwo.', '..oRRRo..', '...ooo...'], { o: '#6c6478', W: '#ffffff', w: '#dcd8e8', R: '#c84048' });
  scene('hare', 'mo', [/^月宮兔將倒下以後，星光照在/, /^白墨把兔毫一根一根理齊/], [[0, 1.5, 200, { sit: 1 }], [1, 2, 200, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), k = ease(t / 1.4);
    for (let j = 0; j < 5; j++) alpha(g, k * 0.045, () => { for (let y = 20; y < 166; y += 2) rr(g, 236 + (y - 20) * 0.06 - 5 - j * 4 - (y - 20) * 0.05 * j, y, 10 + j * 8 + (y - 20) * 0.1 * j, 2, '#dce4ff'); });
    q.foe('jaderabbit', { rot: 'L', x: 242, dy: 10, sh: 0.8 }); if (k > 0) { const a0 = g.globalAlpha; g.globalAlpha = a0 * k * (0.3 + 0.08 * sin(q.T * 2)); q.foe('jaderabbit', { rot: 'L', x: 242, dy: 10, sh: 0, tint: ['#ffffff', 1], only: [0.3, 0.3, 1, 1] }); g.globalAlpha = a0; }
    for (let i = 0; i < 9; i++) glint(g, 222 + H(i, 1, 5) * 44, 134 + H(i, 2, 5) * 30, k * wink(q.T + i * 0.7, 2.3, 0.2));
    q.add(7, () => ({ k: 'spark', x: 218 + Math.random() * 50, y: 40 + Math.random() * 90, vy: 14, life: 1.2, c: '#eef2ff' }));
    if (t > 3.4 || u > 0) { if (u < 1.9) { put(g, TUFT(), q.hx, q.hy); if (u > 0 && u < 1.5) { const x = q.hx - 4 + ((u * 9) % 8); rr(g, x, q.hy - 5, 1, 5, '#ffffff'); } } else put(g, TUFT(), q.cx + 2, q.hy + 3, cl(2.4 - u)); }
  });

  // ---------- 青苗：劍痴的劍斷了，人散開 ----------
  const SWP = (i) => pic('swp' + i, [['.oWbo....', 'oWWbbo...', '.oWWbbo..', '..oWWbbo.', '...ooooo.'], ['ooooooo', 'WWWWWbo', 'bbbbbbo', 'ooooooo'], ['ooooooo.', 'WWWWWWbo', '.bbbbbo.', '..oooo..'], ['....yo...', 'ooooyyo..', 'kKkKyWWWo', 'KkKkybbbo', 'ooooyyo..', '....yo...']][i], { o: '#2a3450', W: '#f4faff', b: '#9cb0d0', y: '#e0b050', k: '#8c3040', K: '#5c1c2c' });
  scene('blade', 'miao', [/^劍痴亡魂忽然停住了/, /^他手裡的劍斷成了幾截/, /^亡魂低頭看了看自己空著的手/], [[2, 1, 206, { sit: 1 }]], (g, q) => {
    const t = q.s(1), u = q.s(2), z = u > 1 && q.near ? (q.o.pk = q.o.pk || q.T, q.T - q.o.pk) : q.o.pk ? q.T - q.o.pk : -1, w = Explore.foeW('swordghost', true), bob = R0(sin(q.T * 1.6) * 2), NO = [-0.2, 0.02, 0.215, 0.56];
    if (u < 0) q.foe('swordghost', { pose: 'idle', dy: -4 + bob, sh: 0, not: t > 0.15 ? NO : null });
    else { const f = Math.min(4, Math.floor(u / 0.75)), a = cl(1 - (u - 0.6) / 2.8); q.foe('swordghost', { pose: f ? 'die' : 'idle', f, dy: -4 + bob, a: a * 0.85, sh: 0, not: NO }); fade(g, u - 0.4, 240, 156, 46, 44, 46, ['#c8d8ff', '#f4f8ff', '#8ca0e0']); }
    const P = [[212, 122], [214, 130], [218, 137], [222, 143]], L = [[210, 163], [226, 171], [242, 164], [258, 171]];
    for (let i = 0; i < 4; i++) {
      const v = t - 0.15 - i * 0.09; if (v < 0) continue; const got = z > 0.1 + i * 0.5, k = cl(v / 0.5), b = v - 0.5; if (got && z > 0.5 + i * 0.5) continue;
      const g1 = got ? seg(z, 0.1 + i * 0.5, 0.5 + i * 0.5) : 0, y = lerp(P[i][1], L[i][1], k * k) - (b > 0 ? Math.abs(sin(cl(b / 0.3) * PI)) * 5 : 0), x = lerp(P[i][0], L[i][0], k); spin(g, SWP(i), lerp(x, q.hx, g1), lerp(y, q.hy + 3, g1) - sin(g1 * PI) * 5, k < 1 ? v * 12 + i : 0, 2 - g1); if (b > 0 && b < 0.25) glint(g, L[i][0], L[i][1] - 3, 1 - b * 4);
    }
    if (z > 0.5) { const n = Math.min(4, Math.floor((z - 0.5) / 0.5) + 1); for (let i = 0; i < n; i++) rr(g, q.hx - 5 + i * 3, q.hy + 1 - (i & 1) * 2, 2, 5, i & 1 ? '#9cb0d0' : '#f4faff'); rr(g, q.hx - 7, q.hy + 5, 14, 3, '#78b860'); rr(g, q.hx - 6, q.hy + 8, 12, 1, '#4c8440'); }
  });

  // ---------- 槐伯：水面上漂起一根金色的長鬚 ----------
  const hair = (g, x, y, T, n = 30, s = 1) => { for (let i = 0; i < n; i++) rr(g, x + i, y + sin(i * 0.3 + T * 2) * 2.2 * s - 1, 1, 4, '#5c3810'); for (let i = 0; i < n; i++) rr(g, x + i, y + sin(i * 0.3 + T * 2) * 2.2 * s, 1, 2, i % 5 === 1 ? '#fff6c0' : i < n * 0.3 ? '#f0c040' : '#d89820'); };
  scene('carp', 'laohuai', [/^龍門金鯉最後翻了一次身/, /^槐伯捲起褲管走進水裡/], [[1, 0, 214, { sit: 1 }], [1, 2.2, 214, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), PX0 = 250, PY = 166; pool(g, PX0, PY, 62, 9, q.T);
    g.save(); try { g.beginPath(); g.rect(0, 0, 320, PY + 2); g.clip(); if (t < 3) q.foe('xiacarp', { x: 252, flip: t > 0.8, mirror: t > 0.4 && t <= 0.8, pose: t < 0.8 ? 'idle' : 'hurt', dy: (t > 0.8 ? 14 : -10 - sin(cl(t / 0.8) * PI) * 16) + seg(t, 1.1, 2.7) * 60, sh: 0.01, free: 1, not: [-0.2, 0.74, 1.2, 1.3] }); } finally { g.restore(); }
    for (const a of [0.8, 1.3, 2]) { const v = (t - a) / 1.4; if (v > 0 && v < 1) { ring(g, 252, PY, 8 + v * 42, '#d8f4ff', 1 - v); if (v < 0.35) for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; rr(g, 252 + k * (10 + v * 50), PY - sin(v / 0.35 * PI) * (16 - Math.abs(k) * 9), 2, 2, '#c8ecff'); } } }
    const k = seg(u, 1.5, 2); if (t > 2.2 || u > 0) { if (k < 1) { hair(g, lerp(226, q.hx - 4, k), lerp(PY - 1, q.hy, k), q.T, 30 - R0(k * 14)); if (!k) ring(g, 241, PY, 20 + sin(q.T) * 3, '#a8dcf0', 0.5); } else { const tug = R0(Math.abs(sin(q.T * 4)) * 3 * cl(4.5 - u)); for (let i = 0; i < 3; i++) rr(g, q.hx - 5, q.hy - 1 + i * 2, 8, 1, i & 1 ? '#fff0a8' : '#e8b030'); hair(g, q.hx + 3, q.hy, q.T, 12 + tug, 0.5); } }
    if (q.near && u > 0.8) { ring(g, q.cx, 165, 11 + (q.T * 7) % 7, '#c8ecff', 0.6 - ((q.T * 7) % 7) * 0.07); pool2(g, q.cx, q.T); }
  });
  // 站在水裡的人：腳泡在水裡
  const pool2 = (g, x, T) => { for (let j = 0; j < 5; j++) rr(g, x - 13 + (j & 1), 163 + j, 26, 1, ['#78bcd8', '#4488ba', '#2c5c94', '#4488ba', '#4488ba'][j]); rr(g, x - 8 + sin(T * 2) * 3, 164, 7, 1, '#e0f6ff'); };

  // ---------- 鐵山：刀還插在三目犬王的肩上，第三隻眼最後才閉上 ----------
  const KNIFE = (out) => pic('knife' + (out ? 1 : 0), out ? ['.cCcCoo..............', 'cCcCcKyoooooooooooo..', 'CcCcCKyWWWWWWWWWWWWo.', 'cCcCcKybbbbbbbbbbbbbo', '.ooooKyooooooooooooo.'] : ['.cCo', 'cCcC', 'CcCo', 'cCcC', 'CcCo', 'KKKK', 'yyyy', 'oWbo', 'oWbo', 'oWbo'], { o: '#1c1828', c: '#8c5840', C: '#5c3428', K: '#3c2c28', y: '#d0a048', W: '#f0f6ff', b: '#98a8c0' });
  const EYE3 = [215, 140];
  const eye3 = (g, k, T) => { const [x, y] = EYE3; if (k >= 1) { rr(g, x + 1, y, 6, 8, '#3a3644'); rr(g, x + 1, y + 4, 6, 2, '#16141c'); return; } halo(g, x + 4, y + 4, 9, '#40ffa8', 0.07 + 0.03 * sin(T * 3)); if (k > 0) rr(g, x + 1, y, 6, R0(k * 6), '#3a3644'); };
  scene('dogknife', 'shan', [/^三目犬王倒下了。那把單刀還插在/, /^牠額頭上的第三隻眼一直睜著/, /^過了好一陣子，那隻眼睛才閉上/, /^鐵山握住刀柄，一把拔了出來/], [[2, 1, 184, {}], [3, 0, 216, {}], [3, 0.9, 192, {}]], (g, q) => {
    const c = q.s(2), u = q.r(3); q.foe('wilddog', { sink: 24, x: 236 }); eye3(g, c < 0 ? 0 : cl((c - 0.3) / 0.9), q.T);
    if (u < 0.5) { put(g, KNIFE(), 240, 137 + (u > 0 ? R0(sin(u * 50)) : 0)); return; }
    const k = seg(u, 0.5, 0.8), w = u > 1.3 && u < 3.4 ? R0(sin(u * 9) * 4) : 0; put(g, KNIFE(1), lerp(240, q.hx + 6, k), lerp(132, q.hy - 1, k) - sin(k * PI) * 8); if (u < 0.95) glint(g, 242, 128, sin(k * PI)); if (w || u > 1.3) rr(g, q.hx + 7 + w, q.hy - 3, 5, 5, '#8c5c40'); if (u > 3) { rr(g, q.hx + 3, q.hy - 1, 2, 1, '#6c7c94'); rr(g, q.hx + 6, q.hy - 1, 2, 1, '#6c7c94'); glint(g, q.hx + 13, q.hy - 2, wink(q.T, 1.6, 0.3)); }
  });

  // ---------- 阿牛：機蛛母的肚子蓋板鬆開，齒輪滾了一地 ----------
  // 齒輪：r 半徑、a 轉到哪裡、k 立著 1～躺平 0.4；C 亮、中、暗、外框
  const BRASS = ['#f4dc90', '#c89844', '#8a6028', '#3a2410'], IRON = ['#c0c8d4', '#808a9a', '#525c6c', '#20242e'], COPP = ['#f0b080', '#c07040', '#844424', '#38180c'];
  const gear = (g, x, y, r, a, C, k = 1) => {
    const st = PI / 4, qa = R0(((a % st) + st) % st / st * 6) % 6, qk = Math.max(0.375, R0(k * 8) / 8), R = r + 3, h = Math.ceil(R * qk) + 2;
    const c = make('gear' + [r, qa, qk, C[1]], R * 2 + 1, h * 2 + 1, (t) => {
      const at = (i, j) => { const v = j / qk, d = Math.hypot(i, v); return d > r * 0.28 && d <= ((Math.atan2(v, i) / st + 99 + qa / 6) % 1 < 0.5 ? r + 1.6 : r - 0.5); }, side = (i, j) => qk < 0.7 && (at(i, j - 1) || at(i, j - 2)), any = (i, j) => at(i, j) || side(i, j);
      for (let j = -h; j <= h; j++) for (let i = -R; i <= R; i++) {
        const v = j / qk, d = Math.hypot(i, v), l = i + v; let col = null;
        if (at(i, j)) col = r > 5 && d > r * 0.5 && d < r * 0.7 ? C[2] : l < -r * 0.4 ? C[0] : l > r * 0.65 ? C[2] : C[1]; else if (side(i, j)) col = C[2]; else if (any(i - 1, j) || any(i + 1, j) || any(i, j - 1) || any(i, j + 1)) col = C[3];
        if (col) { t.fillStyle = col; t.fillRect(i + R, j + h, 1, 1); }
      }
    });
    g.drawImage(c, R0(x) - R, R0(y) - h);
  };
  const GEAR = Array.from({ length: 11 }, (_, i) => ({ x: [200, 212, 222, 233, 246, 259, 270, 283, 296, 207, 252][i], y: [164, 172, 166, 173, 168, 174, 167, 172, 165, 176, 177][i], r: [5, 7, 4, 6, 8, 5, 4, 6, 5, 4, 5][i], C: [BRASS, IRON, COPP, BRASS, BRASS, IRON, COPP, BRASS, IRON, BRASS, COPP][i], d: 1.9 + i * 0.13 }));
  scene('gears', 'aniu', [/^機蛛母的八隻腳一隻接著一隻停了下來/, /^阿牛撿起一個，用指甲刮了刮/, /^阿牛脫下外衣，把齒輪包成一大包/], [[0, 3.2, 184, {}], [1, 0, 190, { sit: 1 }], [2, 1.6, 184, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), sink = R0(18 * ease((t - 0.3) / 1.5)) + (t > 1.9 && t < 2.1 ? 1 : 0), x0 = 242;
    q.foe('gearspider', { x: x0, sink, pose: t < 1.4 ? 'idle' : 'hurt' });
    if (t < 1.5) for (let i = 0; i < 3; i++) if (wink(t * 3 + i * 0.4, 1, 0.3) > 0.4) rr(g, x0 - 30 + i * 28, 120 + sink + i * 3, 2, 2, '#fff0a0');   // 關節冒出火星
    const P = t - 1.7; if (P > 0) { rr(g, x0 - 6, 150, 14, 9, '#14100c'); rr(g, x0 - 5, 151, 12, 3, '#3c2a18'); const k = cl(P / 0.35), b = P - 0.35, y = lerp(154, 167, k * k) - (b > 0 ? Math.abs(sin(cl(b / 0.25) * PI)) * 4 : 0); rr(g, x0 - 20 * k - 8, y - 1, 17, 7, '#20302c'); rr(g, x0 - 20 * k - 7, y, 15, 2, '#70a890'); rr(g, x0 - 20 * k - 7, y + 2, 15, 3, '#3c7060'); for (const d of [-5, 5]) rr(g, x0 - 20 * k + d, y + 2, 1, 1, '#f0d080'); }
    for (const [i, e] of GEAR.entries()) {
      const a = t - e.d; if (a < 0) continue; const got = v >= 0 ? seg(v, 0.1 + i * 0.09, 0.4 + i * 0.09) : 0; if (got >= 1 || (u > 0.5 && i === 0)) continue;
      const fall = cl(a / 0.3), roll = ease((a - 0.25) / 0.9), lie = seg(a, 1.15, 1.45), x = lerp(x0 + 1, e.x, roll), y = lerp(154, e.y - e.r, fall * fall) + (e.r - 2) * lie;
      gear(g, lerp(x, q.hx, got), lerp(y, q.hy, got) - sin(got * PI) * 14, e.r, (x - x0) / e.r, e.C, 1 - 0.58 * lie); if (a > 0.28 && a < 0.4) glint(g, x, e.y, 0.9, '#fff4c0');
    }
    if (u > 0.5 && v < 0.1) { const nose = seg(u, 1.5, 1.8) - seg(u, 2.6, 2.9); gear(g, lerp(q.hx, q.cx + 5, nose), q.hy - 2 - nose * 11, 5, 0.3, BRASS); if (u > 0.7 && u < 1.4) { rr(g, q.hx + 3 + ((u * 20) % 4), q.hy - 6, 2, 2, '#e8b890'); glint(g, q.hx + 2, q.hy - 5, wink(u, 0.25, 0.5) * 0.7, '#fff4c0'); } }
    if (v > 0.4) { const k = seg(v, 1.3, 1.6), bx = lerp(q.hx + 2, q.cx - 8, k), by = lerp(q.hy + 2, 139, k); for (const [dx, dy, r] of [[-8, -2, 4], [2, -8, 4], [9, 0, 3]]) gear(g, bx + dx, by + dy, r, dx, dx > 5 ? IRON : BRASS); dot(g, bx, by + 1, 10, '#2c1c14'); dot(g, bx, by + 1, 9, '#9a7048'); dot(g, bx - 2, by - 1, 6, '#b88c5c'); rr(g, bx + 2, by + 6, 6, 2, '#6c4c30'); rr(g, bx - 1, by - 9, 4, 3, '#6c4c30'); rr(g, bx - 4, by + 1, 1, 6, '#7c5838'); rr(g, bx + 3, by - 3, 1, 8, '#7c5838'); }
  });

  // ---------- 孫婆婆：晶簇裂開一道縫，裡面卡著茶帳板 ----------
  const shard = (g, x, y, w, h, lean, C) => {
    const t = R0(w * 0.95), W = (j) => Math.max(1, R0(j < t ? 1 + (w - 1) * j / t : w - (j - t) / (h - t) * w * 0.12)), X = (j) => R0(x + lean * (1 - j / h) - W(j) / 2);
    for (let j = -1; j <= h; j++) { const jj = Math.max(0, j); rr(g, X(jj) - 1, y - h + j, W(jj) + 2, 1, C[4]); }
    for (let j = 0; j < h; j++) { const ww = W(j), l = Math.max(1, R0(ww * 0.3)), r = Math.max(0, R0(ww * 0.34)), low = j > h * 0.84 ? 1 : 0, tip = j < t; rr(g, X(j), y - h + j, ww, 1, C[(tip ? 0 : 1) + low]); rr(g, X(j), y - h + j, l, 1, tip ? '#ffffff' : C[low]); rr(g, X(j) + ww - r, y - h + j, r, 1, C[(tip ? 1 : 2) + low]); }
    rr(g, X(t) + R0(w * 0.3), y - h + t, Math.ceil(w * 0.4), 1, C[0]); for (let i = 0; i < w * 0.45; i++) rr(g, x + lean * 0.4 - w * 0.12 + i * 0.7, y - h * 0.34 - i, 1, 2, C[0]);
  };
  const CRY = ['#b8f4e4', '#58ccb4', '#2c9088', '#185458', '#0a2830'], CRV = ['#ecd0ff', '#b47cdc', '#7c48a8', '#4c2c70', '#201034'];
  const PLANK = () => make('plank', 15, 32, (g) => { rr(g, 0, 0, 15, 32, '#14100e'); rr(g, 1, 1, 13, 30, '#4a3a2c'); rr(g, 1, 1, 3, 30, '#5c4a38'); rr(g, 12, 1, 2, 30, '#34281e'); for (let c = 0; c < 3; c++) for (let j = 0; j < 9; j++) { const Y = 3 + j * 3; if ((c * 7 + j * 5) % 6 === 0) continue; rr(g, 10 - c * 4, Y, 2, 1, '#0c0a0c'); rr(g, (j & 1 ? 10 : 11) - c * 4, Y + 1, 1, 1, '#0c0a0c'); } for (let k = 0; k < 5; k++) rr(g, 2, 17 + k * 2, 2, 1, '#0c0a0c'); });
  scene('ledger', 'sunpo', [/^晶毒蠍后倒下以後，牠身後那一窩晶簇/, /^木板早就發黑了/, /^婆婆用袖子擦了擦晶殼/], [[1, 0, 186, {}], [2, 0, 196, {}]], (g, q) => {
    const t = q.s(0), u = q.r(2), sp = ease((t - 0.9) / 0.7), X = 229, Y = 163, jit = t > 0.5 && t < 0.95 ? R0(sin(t * 60)) : 0;
    shard(g, X + 24, Y - 2, 9, 31, 5, CRY); shard(g, X + 34, Y - 1, 8, 21, 7, CRV); shard(g, X - 9, Y - 4, 7, 28, -5, CRV); shard(g, X + 13, Y - 4, 8, 40, 3, CRY);
    rr(g, X - 9, Y - 38, 19, 38, '#0c2c30'); put(g, PLANK(), X, Y - 18, sp);
    alpha(g, 0.25 * sp, () => { rr(g, X - 8, Y - 36, 17, 35, '#58ccb4'); for (let i = 0; i < 15; i++) rr(g, X - 7 + i, Y - 14 - i, 2, 3, '#e8fffa'); });   // 板子外面還有一層透明的殼
    for (const d of [-1, 1]) { g.save(); try { g.translate(d * R0(sp * 9) + jit, R0(sp)); g.beginPath(); if (d < 0) g.rect(0, 0, X, 180); else g.rect(X, 0, 160, 180); g.clip(); shard(g, X, Y, 20, 47, 0, CRY); } finally { g.restore(); } }
    for (const [x, y, w] of [[X - 16, Y, 9], [X - 8, Y + 1, 12], [X + 6, Y + 1, 14], [X + 22, Y, 20]]) { rr(g, x, y - 3, w, 5, '#101c20'); rr(g, x + 1, y - 3, w - 2, 1, '#3c5c5c'); rr(g, x + 1, y - 2, w - 2, 2, '#22383c'); }   // 長在石頭上
    if (t > 0.55 && sp < 1) { let y = Y - 44, x = X; for (let i = 0; i < 10; i++) { const nx = X + (i & 1 ? 3 : -3); line(g, x, y, nx, y + 4, '#ffffff'); x = nx; y += 4; } }
    for (let i = 0; i < 9; i++) { const k = cl((t - 0.9 - H(i, 1, 4) * 0.2) / 0.8); if (k > 0 && k < 1) rr(g, X + (H(i, 2, 4) - 0.5) * 16 + (H(i, 3, 4) - 0.5) * 50 * k, Y - 30 - sin(k * 2.2) * 16 + k * 34, 2, 3, CRY[i % 3]); }
    if (q.s(1) > 0) glint(g, X - 5 + H(R0(q.T * 1.2), 1, 6) * 10, Y - 30 + H(R0(q.T * 1.2), 2, 6) * 22, wink(q.T * 1.2, 1, 0.3) * 0.7, '#fff0c0');
    q.foe('scorpion', { x: 283, foot: 171, sink: 24 });
    if (u > 0.3 && q.near) { const w = u < 2.6 ? sin(u * 6) * 8 : 2, ex = X - 5, ey = Y - 20 + w; line(g, q.cx + 7, q.hy - 5, ex - 4, ey + 1, '#4c3448', 5); line(g, q.cx + 7, q.hy - 4, ex - 4, ey + 2, '#a884a0', 3); rr(g, ex - 2, ey, 4, 5, '#8c6a84'); rr(g, ex + 1, ey + 1, 3, 3, '#e8c0a0'); if (u > 3.2) { const k = ((u - 3.2) / 1.5) % 1; alpha(g, cl((1 - k) * 2), () => rr(g, q.cx + 5, 148 + k * 9, 2, 3, '#a8e0ff')); } }
  });

  // ---------- 胡九娘：白狐衛長刀脫了手，解開最底下那條紅繩 ----------
  const GLOOK = AFTER171_NPC.g2_foxguard.look, SABRE = () => pic('sabre', ['.oooo..............', 'oWWWWoooooooooo....', '.obbWWWWWWWWWWWoy..', '..oobbbbbbbbbbboyoo', '....oooooooooooyykR', '...............yooo'], { o: '#2a2c3c', W: '#f4f8ff', b: '#a0acc4', y: '#d8b050', k: '#8c3040', R: '#c84048' });
  const low = (g, look, cx, left, k, a = 1) => { const s = getCharSprite(look), x = R0(cx) - 12; g.save(); try { g.globalAlpha *= a; if (left) { g.translate(x * 2 + 24, 0); g.scale(-1, 1); } Camp206.low(g, s.idle, x, 130, R0(k)); } finally { g.restore(); } };
  const cord = (g, x0, y0, x1, y1, sag, T) => { const n = 18; for (let i = 0; i <= n; i++) { const k = i / n; rr(g, lerp(x0, x1, k), lerp(y0, y1, k) + sin(k * PI) * sag + sin(T * 3 + i * 0.7) * 0.6, 2, 2, i % 3 ? '#d88c88' : '#f0c0b8'); } };
  scene('redcord', 'jiu', [/^白狐衛長的刀脫了手/, /^她伸手到神木最底下，解開一條/, /^胡九娘把紅繩往手指上繞/], [[1, 1.4, 190, {}]], (g, q) => {
    const t = q.s(0), u = q.s(1), v = q.s(2) < 0 ? -1 : Math.min(q.s(2), u - 3.8), TX = 284, GX = 214, br = R0(Math.abs(sin(q.T * 4)));
    const k = cl(t / 0.45), b = t - 0.45, sx = lerp(228, 196, k), sy = lerp(136, 172, k * k) - (b > 0 ? Math.abs(sin(cl(b / 0.28) * PI)) * 6 : 0); if (k < 1) spin(g, SABRE(), sx, sy, t * 22, 1); else put(g, SABRE(), sx, sy); if (b > 0 && b < 0.3) { glint(g, sx - 4, sy - 2, 1 - b * 3); ring(g, sx, sy, 6 + b * 50, '#e0e8ff', 0.7 - b * 2); }
    let x = 238, left = true, sit = 6, step = null;
    if (u >= 0) {
      if (u < 1) { x = lerp(238, TX, seg(u, 0.2, 1)); left = false; sit = u < 0.2 ? 6 - u * 30 : 0; step = u * 8; } else if (u < 2) { x = TX; left = false; sit = 6 * Math.min(1, (u - 1) * 6) * Math.min(1, (2 - u) * 6); } else { const w = seg(u, 2, 3.2); x = lerp(TX, GX, w); sit = 0; step = w < 1 ? u * 8 : null; }
    }
    if (v >= 0) { x = GX; left = false; sit = 6 * cl((v - 0.4) * 5); step = null; }
    if (sit > 0.5 || step == null) { if (sit > 0.5) low(g, GLOOK, x, left, sit - (u < 0 ? br : 0)); else man(g, GLOOK, x, GY, { left }); } else man(g, GLOOK, x, GY, { left, step });
    if (u < 0 || v > 1) for (let i = 0; i < 3; i++) { const w = (q.T * 0.9 + i / 3) % 1; alpha(g, 0.5 * sin(w * PI), () => rr(g, x + (left ? -9 - w * 9 : 7 + w * 9), 150 - w * 5, 2 + R0(w * 2), 2, '#f0f4ff')); }   // 喘氣
    if (u > 1.2 && u < 2) cord(g, TX + 8, 158, TX + 14, 152, 3, q.T * 3); else if (u >= 2 && u < 3.4 && v < 0) cord(g, x - 9, 152, x + 1, 158, 4, q.T); else if (u >= 3.4 && v < 0) { const w = seg(u, 3.4, 3.8); cord(g, lerp(x - 9, q.hx, w), q.hy - 1, lerp(x + 1, q.hx + 9, w), q.hy + 4, 4, q.T); }
    if (v >= 0) { const n = Math.min(4, 1 + Math.floor(v / 0.5)); for (let i = 0; i < n; i++) rr(g, q.hx - 2, q.hy - 3 + i * 2, 6, 1, i & 1 ? '#d88c88' : '#f0c0b8'); cord(g, q.hx + 3, q.hy + 3, q.hx + 7 + R0(sin(v * 8) * 2), q.hy + 13 - n * 2, 1, q.T); }
  });

  // ---------- 玄塵：把金齒鼠王那顆金牙又掰又搖弄下來 ----------
  const TOOTH = () => pic('tooth', ['.oooo.', 'oYYyyo', 'oYWyyo', 'oYyydo', 'oYyydo', '.oydo.', '.oydo.', '..oo..'], { o: '#4a2c0c', Y: '#fff0a0', W: '#ffffff', y: '#f0bc38', d: '#b87c18' });
  scene('tooth', 'xuan', [/^金齒鼠王倒下去以後，嘴巴還張著/, /^玄塵用袖子包住手，又掰又搖/], [[0, 1.2, 190, {}], [1, 0, 198, { sit: 1 }], [1, 2.6, 192, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), pull = u > 0.5 && u < 1.9 ? R0(sin(u * 26) * 1.4) : 0, X = 244 + pull; q.foe('rat', { pose: 'atk', x: X, sink: 10 });
    rr(g, X - 24, 151, 6, 6, '#4c3020'); rr(g, X - 24, 154, 6, 1, '#1c100a');   // 眼睛閉著
    const k = seg(u, 1.9, 2.15), tx = lerp(X - 28, q.hx, k), ty = lerp(161, q.hy, k) - sin(k * PI) * 12, w = u > 3 && u < 5 ? R0(sin(u * 12) * 3) : 0;
    put(g, TOOTH(), tx + (k >= 1 ? 1 : 0), ty + (u > 2.3 && u < 2.9 ? 3 : 0) + w); glint(g, tx - 1, ty - 3, Math.max(t < 1.2 ? wink(t, 1.2, 0.5) : 0, wink(q.T, 1.5, 0.25))); halo(g, tx, ty, 11, '#ffd860', 0.05); if (k > 0 && k < 1) glint(g, X - 28, 160, sin(k * PI) * 1.6, '#fff4b0');
  });

  // ---------- 金鈴：把昏過去的金鯉撈進木桶 ----------
  const PAIL = () => make('pail', 38, 28, (g) => { const W = ['#c89060', '#a87040', '#8a5830', '#6c4224']; for (let j = 0; j < 28; j++) { const s = 18 - R0(j * 0.13); rr(g, 19 - s, j, s * 2, 1, '#2c180c'); if (j > 0 && j < 27) for (let i = -s + 1; i < s - 1; i++) rr(g, 19 + i, j, 1, 1, (i + 40) % 7 === 0 ? '#54301a' : W[Math.min(3, Math.floor((i + s) / (s * 2) * 4))]); } for (const y of [5, 20]) { rr(g, 2, y, 34, 3, '#3c4048'); rr(g, 2, y, 34, 1, '#9aa4b0'); } });
  scene('pail', 'jinling', [/^龍門金鯉翻了個身，肚皮朝上/, /^金鈴蹲在岸邊，伸手把那兩根鬚/, /^她捲起袖子，把魚撈進木桶/], [[1, 0, 182, { sit: 1 }], [2, 1.9, 178, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), by = sin(q.T * 1.7) * 1.5, PY = 166, NO = [-0.2, 0.74, 1.2, 1.3]; pool(g, 254, PY, 58, 9, q.T);
    const k = seg(v, 0.5, 1.2);
    if (v < 0.5) { g.save(); try { g.beginPath(); g.rect(0, 0, 320, PY + 3); g.clip(); q.foe('xiacarp', { x: 256, flip: t > 0.5, pose: t < 0.5 ? 'idle' : 'hurt', dy: (t < 0.5 ? 12 : 30) + by, sh: 0, free: 1, not: NO }); } finally { g.restore(); } for (let i = 0; i < 2; i++) ring(g, 254, PY + 2, 30 + ((q.T * 8 + i * 9) % 18), '#c8ecff', 0.5 - ((q.T * 8 + i * 9) % 18) / 40);
      const e = u > 0.9 ? ease((u - 0.9) / 0.5) : 0, mx = 225, my = t < 0.5 ? 159 : 155 + by; for (const [i, tx, ty, hh] of [[0, 196, PY, 1], [1, 203, PY + 5, 5]]) { const bx = lerp(tx, q.hx + 1, e), y1 = lerp(ty, q.hy + hh, e); for (const [o2, w, c] of [[-1, 3, '#5c3810'], [0, 1, 0]]) for (let k = 0; k <= 30; k++) { const z = k / 30, x = lerp(bx, mx, z), y = bez(y1, y1 + 3 + sin(q.T * 2 + i) * 2, my + 9, my + i * 2, z) + sin(k * 0.45 + q.T * 2.4 + i * 2) * 1.4 * (1 - z); rr(g, x, y + o2, 2, w || 1, c || (k % 6 === 1 ? '#fff6c0' : '#f0b430')); } } }
    if (v > 0) { const a = Math.min(1, v * 4), bx = 212, fl = k >= 1 && wink(q.T, 2.6, 0.12) > 0.3 ? 1 : 0; g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(bx - 19, 170, 38, 3);
      if (v >= 0.5) { g.save(); try { g.beginPath(); g.rect(0, 0, 320, k < 1 ? 180 : 148); g.clip(); q.foe('xiacarp', { rot: 'L', x: R0(lerp(256, bx, k)) + fl * 2, foot: 166, dy: R0(lerp(0, 44, k) - sin(k * PI) * 52), sh: 0, free: 1, not: NO }); } finally { g.restore(); } }
      put(g, PAIL(), bx + fl, 158, a); if (k > 0.85) { const z = seg(v, 1.15, 1.5); for (let i = 0; i < 12; i++) { const d = (i - 5.5) / 5.5, y = (v - 1.1) / 0.5; if (y > 0 && y < 1) rr(g, bx + d * (12 + y * 20), 144 - sin(y * PI) * (20 - Math.abs(d) * 8), 2, 2, '#c8ecff'); }
        if (z > 0) { const Y = lerp(118, 142, z); rr(g, bx - 18, Y, 37, 7, '#1c3040'); rr(g, bx - 17, Y + 1, 35, 3, '#8cb8c8'); rr(g, bx - 17, Y + 3, 35, 3, '#5c8ca0'); for (const d of [-16, -6, 5, 14]) { rr(g, bx + d, Y + 6, 4, 4 + (Math.abs(d) % 3), '#5c8ca0'); rr(g, bx + d + 3, Y + 5, 1, 5, '#3c6478'); } } } }
  });

  // ---------- 沈硯：劍將倒下來，盔甲散了一地，滾出一卷竹簡 ----------
  // 把妖物的圖剪一塊下來擺：only 剪哪裡、(x, y) 放在哪裡、turn 轉幾個直角
  const part = (g, id, only, x, y, turn, pose = 'hurt', a = 1) => { const w = Explore.foeW(id, true), c = spr(id, pose, 0), q = MonArt.padRect(c, 0, 0, w, w), mx = (only[0] + only[2]) / 2 * w, my = (only[1] + only[3]) / 2 * w; g.save(); try { g.globalAlpha *= a; g.translate(R0(x), R0(y)); g.rotate(turn * PI / 2); g.translate(-R0(mx), -R0(my)); g.beginPath(); g.rect(R0(only[0] * w), R0(only[1] * w), R0((only[2] - only[0]) * w), R0((only[3] - only[1]) * w)); g.clip(); g.drawImage(c, 0, 0, c.width, c.height, q[0], q[1], q[2], q[3]); } finally { g.restore(); } };
  const SLIPS = () => pic('slips', ['.oooooooooooo.', 'oyYyoyYyoyYyoo', 'oyYyoyYyoyYyod', 'RRRRRRRRRRRRRd', 'oyYyoyYyoyYyod', 'oykyoykyoykyod', 'oyYyoyYyoyYyod', 'RRRRRRRRRRRRRd', 'oyYyoyYyoyYyoo', '.oooooooooooo.'], { o: '#3c2814', y: '#c8a860', Y: '#e8d090', d: '#8c6c34', R: '#a84038', k: '#5c4020' });
  // [姿勢, 剪哪一塊, 原來在哪裡, 掉到哪裡, 轉幾個直角]
  const BITS = [['idle', [0.63, 0.475, 0.915, 0.91], 264, 140, 280, 152, 1], ['idle', [0.37, 0.585, 0.65, 0.835], 241, 142, 296, 160, 0], ['idle', [0.29, 0.345, 0.735, 0.585], 241, 120, 261, 160, 0], ['idle', [0.28, -0.06, 0.68, 0.28], 238, 90, 226, 152, 0], ['idle', [0.285, 0.815, 0.46, 0.985], 229, 157, 246, 171, 1], ['idle', [0.49, 0.815, 0.675, 0.985], 247, 157, 304, 171, 3], ['atk', [-0.42, 0.43, 0.095, 0.6], 190, 124, 277, 173, 0]];
  scene('slips', 'shenyan', [/^玄骨劍將的劍尖一直指著沈硯的腰/, /^劍將倒了下去，盔甲嘩啦一聲散了一地/, /^沈硯撿起竹簡，沒有解開皮繩/], [[0, 0, 172, {}], [1, 0.8, 172, {}], [2, 0, 186, { sit: 1 }], [2, 2.6, 186, {}]], (g, q) => {
    const t = q.s(1), u = q.r(2); if (t < 0) { q.foe('boneknight', { pose: 'atk', x: 244 }); return; }
    if (t > 0.42) jolt(q, 0, 0.16);
    for (const [i, [pose, only, x0, y0, x1, y1, turn]] of BITS.entries()) { const d = t - i * 0.05, k = cl(d / 0.42), b = d - 0.42; part(g, 'boneknight', only, lerp(x0 + 4, x1, k), lerp(y0, y1, k * k) - (b > 0 ? Math.abs(sin(cl(b / 0.24) * PI)) * (i === 3 ? 7 : 3) : 0), k > 0.5 ? turn : 0, pose); }
    for (let i = 0; i < 14; i++) { const k = cl((t - 0.35) / (0.6 + H(i, 1, 8) * 0.5)); if (k > 0 && k < 1) alpha(g, 1 - k, () => rr(g, 244 + (H(i, 2, 8) - 0.5) * (40 + k * 60), 168 - sin(k * PI) * H(i, 3, 8) * 14, 3, 2, '#b8a8a0')); }
    const r = ease((t - 0.7) / 1), sx = lerp(252, 198, r), got = seg(u, 0.7, 1); if (t > 0.7) { const c = SLIPS(); if (r < 1) spin(g, c, sx, 170, -r * 9); else { const Y = lerp(171, q.hy, got), X = lerp(sx, q.hx + 1, got), w = u > 1.2 && u < 2.5 ? sin(u * 9) * 5 : null; put(g, c, X, Y); if (w != null) { rr(g, X + w - 2, Y - 7, 5, 3, '#e8b890'); for (let i = 0; i < 4; i++) { const k = (u * 2 + i / 4) % 1; alpha(g, 1 - k, () => rr(g, X + w + k * 8, Y + 2 + k * 9, 1, 1, '#a89080')); } } } }
  });

  // ---------- 墨羽：牙縫裡的白毛，遠處坡上的白狼 ----------
  const pup = (g, x, y, size, mirror, a = 1) => { const c = Explore.enemySprite('wilddog', size / 2), q = MonArt.padRect(c, 0, 0, size, size); g.save(); try { g.globalAlpha *= a; g.translate(R0(mirror ? x + size / 2 : x - size / 2), R0(y - size)); if (mirror) g.scale(-1, 1); g.drawImage(c, 0, 0, c.width, c.height, q[0], q[1], q[2], q[3]); } finally { g.restore(); } };
  scene('wolfhair', 'moyu', [/^三目犬王倒在雪地上，額頭上那隻眼睛最後才闔上/, /^墨羽蹲下去，掰開牠的嘴看了看/, /^他把那撮白毛抽出來，握在手裡/, /^墨羽沒有出聲，也沒有走過去/], [[1, 0, 190, { sit: 1 }], [3, 0.3, 190, {}]], (g, q) => {
    const t = q.s(0), m = q.r(1), u = q.r(2), v = q.r(3);
    if (u > 0.8) { const o = v > 2.4 ? (v - 2.4) * 26 : 0, x = 268 + o; if (x < 330) { g.save(); try { g.beginPath(); g.rect(0, 0, 320, 133); g.clip(); Beast157.more(g, { look: { beast157: 'wolf' }, x, y: 131, face: o ? 1 : -1, path: o ? [1] : [], alpha: g.globalAlpha * cl((u - 0.8) * 1.5), phase: 0 }); } finally { g.restore(); } } }
    for (const [x, y, d, z] of [[292, 158, 0.5, 46], [206, 174, 0.7, 50], [262, 176, 0.9, 48]]) { const r = Math.max(0, t - d) * 120, X = x + r; if (X < 350) pup(g, X, y - (r ? R0(Math.abs(sin(t * 16 + x)) * 4) : 0), z, r > 0, cl(t * 3)); }
    q.foe('wilddog', { sink: 24, x: 236 }); eye3(g, cl((t - 1.5) / 0.8), q.T);
    if (m > 0.7 && u < 0.6) { rr(g, 205, 157, 11, 4, '#5c1c28'); rr(g, 206, 156, 2, 2, '#f4f0e4'); rr(g, 211, 156, 2, 2, '#f4f0e4'); rr(g, 208, 158, 5, 2, '#ffffff'); }
    if (u >= 0) { const k = seg(u, 0.1, 0.5), x = lerp(210, q.hx, k), y = lerp(158, q.hy, k); for (let i = 0; i < 6; i++) line(g, x - 1 + (i % 3), y + 2, x - 5 + i * 2 + R0(sin(q.T * 2 + i) * 0.8), y - 6 - (i & 1) * 2, i & 1 ? '#ffffff' : '#c8d4e8'); rr(g, x - 2, y + 2, 5, 3, '#e0a880'); }
  });

  // ---------- 柳如煙：接住帥旗 ----------
  scene('banner', 'ruyan', [/^帥旗亡魂跪了下去/, /^那隻手慢慢鬆開了旗桿/], [[0, 1.6, 186, {}], [1, 0, 200, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), NO = [[0.755, -0.2, 1.4, 0.5], [0.715, 0.5, 1.4, 1.3]], sink = R0(20 * ease(t / 0.7)), X = 244;
    if (u < 0) { q.foe('banneret', { pose: t < 0.9 ? 'idle' : 'hurt', sink, x: X }); return; }
    const a = cl(1 - (u - 1) / 1.8); if (a > 0) q.foe('banneret', { sink: 20, x: X, not: NO, a }); fade(g, u - 0.9, X, 160, 44, 40, 40, ['#ffe0a0', '#ff9a60', '#c8d8ff'], 2.2);
    const k = ease((u - 0.5) / 0.6), w = Explore.foeW('banneret', true); for (const c of [[0.645, -0.08, 0.76, 0.05], [0.669, 0.05, 1.06, 0.985]]) { const ox = (c[0] + c[2]) / 2 * w, oy = (c[1] + c[3]) / 2 * w; part(g, 'banneret', c, R0(lerp(X - w / 2 + 3, q.hx + 1 - 0.69 * w, k)) + ox, R0(lerp(GY - w + 20, 96, k) - sin(k * PI) * 10) + oy, 0, 'idle'); } if (k >= 1) { rr(g, q.hx - 2, q.hy - 3, 5, 4, '#f0c8a8'); rr(g, q.hx - 6, q.hy - 2, 5, 5, '#c84868'); }
  });

  // ---------- 艾山：星砂蛾后栽下來，翅膀上的星圖散成亮砂 ----------
  const SACK = (open) => pic('sack' + open, open ? ['ooo....ooo', 'oRoooooRoo', 'obkkkkkbo.', '.obbbbbco.', '.oabbbbco.', 'oabyybbbco', 'oabbyybbco', 'obbbbbbcco', '.obbbbcco.', '..oooooo..'] : ['..o....o..', '..oRooRo..', '...oYYo...', '..obbbco..', '.oabbbbco.', 'oabyybbbco', 'oabbyybbco', 'obbbbbbcco', '.obbbbcco.', '..oooooo..'], { o: '#2c160c', a: '#d89058', b: '#b06838', c: '#7c4020', R: '#d04838', Y: '#f0c860', y: '#f0d890', k: '#241208' });
  scene('stardust', 'aishan', [/^星砂蛾后一頭栽了下來/, /^艾山撐開一只空的香料袋/], [[0, 1.8, 186, {}], [1, 0, 198, { sit: 1 }], [1, 3.4, 198, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), k = cl(t / 0.5), b = t - 0.5, X = 246, dy = k < 1 ? -96 * (1 - k * k) : -Math.abs(sin(cl(b / 0.3) * PI)) * 7, dim = ease((t - 0.7) / 2.4);
    if (k >= 1) jolt(q, 0, 0.18); const star = cl((t - 2) / 0.8); if (star > 0) { const z = 0.75 + 0.25 * sin(q.T * 3); alpha(g, star, () => { halo(g, 200, 36, 15, '#ffe8a0', 0.16); rr(g, 199, 35, 3, 3, '#ffffff'); glint(g, 200, 36, 2.2 * z, '#fff4c8'); }); }   // 最亮的那一顆
    q.foe('starmoth', { x: X, pose: k < 1 ? 'hurt' : 'idle', sink: k < 1 ? 0 : 20, dy, tint: dim > 0 ? ['#120c26', R0(dim * 5) / 10] : null, sh: 0.8 * k });
    if (b > 0 && b < 0.5) for (let i = 0; i < 14; i++) alpha(g, 1 - b * 2, () => rr(g, X + (i - 6.5) * (4 + b * 9), 166 - H(i, 1, 9) * b * 26, 3, 2, '#d8c8f0'));
    for (let i = 0; i < 90; i++) {
      const d = 0.5 + H(i, 1, 23) * 2.6, a = t - d; if (a < 0) continue; const x0 = X + (H(i, 2, 23) - 0.5) * 74, y0 = 128 + H(i, 3, 23) * 24, g0 = 167 + H(i, 4, 23) * 9, f = cl(a / 1.5), x1 = x0 + (H(i, 5, 23) - 0.5) * 34;
      let x = lerp(x0, x1, ease(f)) + sin(a * 3 + i) * 2 * (1 - f), y = y0 - sin(Math.min(1, f * 1.6) * PI) * 9 + (g0 - y0) * f * f;
      if (u > 0.5 && i % 3 === 0) { const z = ease((u - 0.5 - H(i, 6, 23) * 2) / 0.7); if (z >= 1) continue; const p = toss(z, x, y, q.hx + 3, q.hy - 3, 16); x = p[0]; y = p[1]; }   // 接進袋子裡
      const tw = sin(q.T * 5 + i * 1.7); rr(g, x, y, f >= 1 && tw < 0.2 ? 1 : 2, 1, tw > 0.75 ? '#ffffff' : i % 4 ? '#ffe070' : '#c8b0ff'); if (i % 9 === 0) glint(g, x, y, tw > 0.9 ? 0.7 : 0, '#fff8d0');
    }
    if (u > 0.2) { const shut = u > 2.9, glow = cl((u - 0.8) / 2), x = q.hx + 3, y = q.hy + 1; halo(g, x, y, 14, '#ffe080', 0.13 * glow); put(g, SACK(shut ? 0 : 1), x, y); if (!shut && glow > 0) rr(g, x - 2, y - 3, 5, 1, '#fff0a0'); for (let i = 0; i < 4; i++) if (glow > 0.3 && sin(q.T * 2.4 + i * 1.9) > 0) rr(g, x - 3 + i * 2, y + 1 + (i % 2) * 2, 1, 1, '#fff0a0'); }
  });

  // ---------- 顧曲：火蠑王斷尾逃了，尾巴裡抽出一條筋 ----------
  const DUSKC = ['#ff8c3c', '#f05c54', '#d84488', '#9c50b8'];
  const gut = (g, x0, y0, x1, y1, amp, T) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) rr(g, lerp(x0, x1, i / n), lerp(y0, y1, i / n) + 1, 1, 1, 'rgba(70,24,48,0.55)'); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k); if (amp > 0.3) { const d = sin(k * PI) * amp; alpha(g, 0.4, () => { rr(g, x, y - d, 1, 1, DUSKC[0]); rr(g, x, y + d, 1, 1, DUSKC[2]); }); rr(g, x, y + sin(k * PI) * amp * sin(T * 70), 1, 2, '#ff7c50'); } else rr(g, x, y, 1, 1, DUSKC[Math.floor(k * 3.99)]); } };
  scene('tailgut', 'guqu', [/^丹霞火蠑王把尾巴一甩/, /^顧曲蹲下來，從斷尾裡抽出一條筋/, /^他用兩根手指把筋繃直/], [[0, 1.6, 184, {}], [1, 0, 194, { sit: 1 }], [2, 0, 194, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), TAIL = [0.9, 0.34, 1.0, 0.89], NO = [0.9, 0.3, 1.5, 0.88], run = cl((t - 0.75) / 0.95);
    if (t < 0.55) q.foe('hazenewt', { pose: 'idle', x: 240 + R0(sin(t * 26) * 1.4) }); else if (run < 1) { const x = lerp(240, 352, run * run), hop = Math.abs(sin(t * 15)) * 5; q.foe('hazenewt', { pose: t < 0.75 ? 'hurt' : 'idle', mirror: t >= 0.75, x, dy: t < 0.75 ? 0 : -hop, not: NO }); if (run > 0.1) for (let i = 0; i < 4; i++) alpha(g, 0.6 * (1 - run), () => rr(g, x - 46 - i * 6, 163 - H(R0(t * 9), i, 3) * 5, 4, 3, '#f0c0b0')); }
    for (let i = 0; i < 16; i++) { const a = t - 1.35 - H(i, 1, 41) * 0.35, z = a / 1.7; if (z > 0 && z < 1) alpha(g, 1 - z * z, () => rr(g, 296 + (H(i, 2, 41) - 0.5) * 26 - z * H(i, 3, 41) * 30, 138 - sin(z * 2.4) * 22 + z * 34 + sin(a * 6 + i) * 2, 2, 2, i % 3 ? '#fff4f0' : '#ffd0dc')); }   // 花叢晃了一下，掉了幾片花瓣
    if (t > 0.55) {   // 斷掉的尾巴：還燙手，偶爾抽一下
      const a = t - 0.55, z = cl(a / 0.5), rest = a > 0.5 ? 1 : 0, tw = rest && t < 9 ? wink(t, 1.3, 0.2) : 0, [x, y] = toss(z, 284, 133, 226, 164, 30), turn = z < 1 ? R0(a * 9) : 1; halo(g, x, y, 17, '#ff8040', 0.13 + 0.03 * sin(q.T * 4)); g.fillStyle = 'rgba(0,0,0,0.25)'; if (rest) g.fillRect(202, 169, 50, 2);
      part(g, 'hazenewt', TAIL, x, y - R0(tw * 3), turn, 'idle'); if (rest) for (let i = 0; i < 3; i++) { const w = (q.T * 0.5 + i / 3) % 1; alpha(g, 0.35 * sin(w * PI), () => rr(g, 210 + i * 14 + sin(w * 9 + i) * 2, 158 - w * 20, 1, 4, '#ffe0c8')); }
    }
    if (u > 0.5 && v < 0) { const k = ease((u - 0.6) / 1.8), x1 = 203; gut(g, x1, 164, lerp(x1, q.hx - 2, Math.min(1, k * 2)), lerp(164, q.hy - 6, k), 0, q.T); if (k >= 1) gut(g, q.hx - 2, q.hy - 6, q.cx - 7, q.hy - 1, 0, q.T); rr(g, lerp(x1, q.hx - 3, Math.min(1, k * 2)), lerp(162, q.hy - 7, k), 3, 3, '#f0c8a8'); }
    if (v >= 0) { const x0 = q.cx - 12, x1 = q.cx + 15, y = 149, p = v - 1.1, amp = p > 0 ? 3 * Math.exp(-p * 1.6) : 0; gut(g, x0, y, x1, y, amp, q.T); rr(g, x0 - 2, y - 1, 3, 4, '#f0c8a8'); rr(g, x1, y - 1, 3, 4, '#f0c8a8'); for (let i = 0; i < 3; i++) { const z = (p - i * 0.22) / 1.3; if (z > 0 && z < 1) ring(g, q.cx + 2, y, 8 + z * 46, '#f0786c', 0.8 * (1 - z)); const e = (p - 1.5 - i * 0.25) / 1.3; if (e > 0 && e < 1) ring(g, 292, 118, 4 + (1 - e) * 26, '#e888b0', 0.6 * sin(e * PI)); } }
  });

  // ---------- 紅綃：鮫綃在水裡轉了一圈，落在手上 ----------
  const veil = (g, x, y, a, L, T, w = 9) => { const C = cos(a), S = sin(a); let px = x, py = y; for (let i = 0; i < L; i++) { const k = i / L, X = x + C * i, Y = y + S * i + sin(T * 2.6 - i * 0.2) * (1 + k * 4), h = R0(w * (0.35 + 0.65 * Math.min(1, k * 3)) + sin(T * 1.7 + i * 0.3) * 2), f = sin(i * 0.55 + T * 2); rr(g, X, Y - h / 2, 1, h, f > 0.5 ? 'rgba(240,250,255,0.62)' : f < -0.5 ? 'rgba(150,190,220,0.34)' : 'rgba(204,230,248,0.44)'); rr(g, X, Y - h / 2, 1, 1, 'rgba(255,255,255,0.95)'); rr(g, X, Y + h / 2 - 1, 1, 1, 'rgba(226,242,255,0.8)'); px = X; py = Y; } return [px, py]; };
  const bubbles = (g, T, x, y, w, n, h = 50) => { for (let i = 0; i < n; i++) { const k = (T * (0.28 + H(i, 1, 14) * 0.2) + H(i, 2, 14)) % 1, X = x + (H(i, 3, 14) - 0.5) * w + sin(k * 9 + i) * 2, Y = y - k * h, s = i % 3 ? 2 : 3; alpha(g, sin(k * PI) * 0.8, () => { rr(g, X, Y, s, s, '#a8e0f4'); rr(g, X, Y, 1, 1, '#ffffff'); }); } };
  scene('veil', 'hongxiao', [/^黑珠鮫后沉了下去。她身上那層薄紗/, /^紅綃捏住一角，把它甩了出去/], [[0, 0.7, 180, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), k = cl(t / 1.9); if (k < 1) { q.foe('jiaoghost', { pose: k < 0.15 ? 'idle' : 'hurt', sink: R0(74 * k * k), a: 1 - k * 0.5, sh: 0 }); bubbles(g, t, 240, 166, 50, 12, 70); } else if (t < 4) alpha(g, 1 - (t - 1.9) / 2.1, () => bubbles(g, t, 240, 166, 40, 6, 60));
    if (u < 0) { const z = ease((t - 0.5) / 2.2), a = -1.2 + z * PI * 2, R = 24 * (1 - z), cx = lerp(238, q.hx, z), cy = lerp(128, q.hy - 4, z); if (t > 0.25) { if (z < 1) veil(g, cx + cos(a) * R, cy + sin(a) * R * 0.6, a + 1.7, 30, q.T, 10); else { rr(g, q.hx - 3, q.hy - 2, 5, 3, '#f0c8a8'); for (let i = 0; i < 15; i++) { const h = 8 + R0(sin(i * 0.7 + q.T * 2) * 2) + (i > 11 ? -3 : 0); rr(g, q.hx - 4 + i, q.hy, 1, h, i % 4 === 1 ? 'rgba(244,252,255,0.75)' : 'rgba(190,220,242,0.5)'); rr(g, q.hx - 4 + i, q.hy + h, 1, 1, 'rgba(255,255,255,0.9)'); } } } }
    else { const z = ease(u / 0.8), a = lerp(0.9, -0.55, z) + sin(q.T * 0.9) * 0.14, L = R0(lerp(16, 66, z)); rr(g, q.cx + 6, q.hy - 7, 3, 6, '#c03848'); rr(g, q.hx, q.hy - 10, 3, 3, '#f0c8a8'); const [x, y] = veil(g, q.hx + 2, q.hy - 9, a, L, q.T, 15); if (wink(q.T, 1.4, 0.2)) glint(g, x - 10, y, wink(q.T, 1.4, 0.2)); }
  });

  // ---------- 白芷、慧明：紫霧菇王倒在林子裡，紫霧散了 ----------
  const mist = (g, t, C = ['#a070d0', '#c8a0e8']) => { const a = cl(1 - (t - 0.5) / 2); if (a > 0) for (let i = 0; i < 16; i++) { const X = 190 + H(i, 1, 51) * 124 + t * (H(i, 2, 51) - 0.5) * 40, Y = 118 + H(i, 3, 51) * 46 - t * 5, w = 26 + H(i, 4, 51) * 30; alpha(g, a * 0.3, () => { rr(g, X - w / 2, Y, w, 3, C[i & 1]); rr(g, X - w / 2 + 6, Y - 2, w - 14, 2, C[1]); rr(g, X - w / 2 + 4, Y + 3, w - 9, 2, C[0]); }); } };
  const fallen = (q, rot, x, t) => { const k = cl(t / 0.4), b = t - 0.4; if (k < 0.55) q.foe('wildfox', { x }); else { jolt(q, 0, 0.22); q.foe('wildfox', { rot, x, dy: (rot === 'L' ? 20 : 5) - Math.abs(sin(cl(b / 0.3) * PI)) * 5 }); } };
  // 白芷：葉子垂下來的一叢；root 連著土和根
  const HERB = (n) => pic('herb' + n, [['.....GgG.....', '...GGgggGG...', '..GggsgsggG..', '.Ggg.s.s.ggG.', 'Ggd..s.s..dgG', 'Gd...s.s...dG', 'gd...s.s...dg', 'd....s.s....d', '.....sss.....'], ['....GgG.gG...', '..GGggsGggG..', '.GggsgsgsggG.', 'Ggg..ss.s.gG.', 'Gd...ss.s..gG', 'gd....ss...dg', 'd.....ss....d', '......ss.....']][n], { G: '#98c870', g: '#5c9848', d: '#3a6c38', s: '#7c9c58' });
  const ROOT = () => pic('herbroot', ['..ooooooo..', '.oTttttdto.', 'oTttwtttddo', 'otwwwwttddo', 'ottwtwwtddo', '.ottttwddo.', '..ooddooo..', '...ow.wo...', '....w..w...'], { o: '#2c1c10', T: '#a07848', t: '#7c5832', d: '#543a20', w: '#f4ecd0' });
  const HP = [[201, 166], [212, 172], [221, 165], [232, 173], [206, 176], [243, 168]];
  scene('herb', 'baizhi', [/^紫霧菇王倒了下去，傘下的紫霧散了/, /^白芷蹲下去，撥開土看了看根/, /^她沒有拿藥鋤，用兩隻手連土挖了一叢/], [[1, 0, 186, { sit: 1 }], [2, 2.5, 184, {}]], (g, q) => {
    const t = q.s(0), m = q.r(1), u = q.r(2), got = seg(u, 1.5, 1.9);
    for (const [i, [x, y]] of HP.entries()) { if (i === 0 && u > 1.5) { rr(g, x - 7, y - 2, 14, 4, '#22160c'); rr(g, x - 9, y - 1, 3, 2, '#7c5832'); rr(g, x + 7, y, 3, 2, '#7c5832'); continue; } const w = i === 0 && u > 0.4 ? R0(sin(u * 22)) : 0; g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 7, y, 14, 2); put(g, HERB(i % 2), x + w, y - 4); if (i === 0 && m > 0.9) { rr(g, x - 6, y - 1, 12, 4, '#4c3420'); rr(g, x - 3, y - 1, 2, 3, '#f4ecd0'); rr(g, x + 1, y, 2, 3, '#e0d4b0'); rr(g, x - 1, y - 1, 2, 2, '#f4ecd0'); rr(g, x - 10, y + 1, 4, 2, '#7c5832'); rr(g, x + 7, y + 1, 4, 2, '#7c5832'); } }
    fallen(q, 'R', 272, t); mist(g, t);
    if ((m > 0.6 && m < 1.5) || (u > 0.3 && u < 1.5)) { const z = (u > 0 ? u : m) * 14, a = R0(sin(z) * 3); rr(g, 194 + a, 163, 4, 3, '#f0c8a8'); rr(g, 205 - a, 164, 4, 3, '#f0c8a8'); for (let i = 0; i < 3; i++) { const k = (q.T * 2.2 + i / 3) % 1; rr(g, 200 + (i - 1) * 9 * k, 165 - sin(k * PI) * 9, 2, 2, i ? '#7c5832' : '#a07848'); } }
    if (u > 1.5) { const x = lerp(201, q.hx - 1, got), y = lerp(163, q.hy + 2, got) - sin(got * PI) * 6; put(g, HERB(0), x, y - 8); put(g, ROOT(), x, y); if (u > 2.6) { rr(g, x - 8, y + 2, 16, 4, '#e8f0e0'); rr(g, x - 8, y + 5, 16, 1, '#a8bca0'); rr(g, x - 9, y, 2, 4, '#e8f0e0'); rr(g, x + 7, y, 2, 4, '#c8d8c0'); } }
  });
  const SLICE = () => make('slice', 27, 21, (g) => { for (let j = 0; j < 21; j++) { const s = R0(13 * Math.sqrt(Math.max(0, 1 - ((j - 11) / 11.5) ** 2))); rr(g, 13 - s, j, s * 2 + 1, 1, '#241034'); if (s > 1 && j > 0 && j < 20) { rr(g, 14 - s, j, s * 2 - 1, 1, j < 6 ? '#b070dc' : j < 13 ? '#8a48b8' : '#f4e4d0'); if (j < 13) rr(g, 13 + s * 0.45, j, s * 0.5, 1, '#64309a'); else if (j > 16) rr(g, 14 - s, j, s * 2 - 1, 1, '#d8bca8'); } } for (const [x, y, w, h] of [[6, 4, 4, 3], [15, 2, 3, 2], [18, 7, 4, 3], [9, 9, 3, 2], [3, 9, 2, 2]]) rr(g, x, y, w, h, '#f4e0ff'); rr(g, 2, 13, 23, 1, '#5c2c80'); for (let i = 4; i < 24; i += 3) rr(g, i, 15, 1, 3, '#dcc4b0'); });
  scene('capslice', 'huiming', [/^紫霧菇王倒下以後，林子裡的紫霧散了/, /^禪師念了一小段經/], [[0, 1.8, 190, {}], [1, 1.5, 205, {}], [1, 3.6, 192, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), cut = seg(u, 3.1, 3.5); fallen(q, 'L', 256, t); mist(g, t);
    if (u > 0 && u < 1.7) { alpha(g, sin(cl(u / 1.7) * PI), () => { halo(g, q.cx, 146, 17, '#ffe090', 0.12); rr(g, q.cx - 1, 149, 3, 6, '#f0c8a8'); for (let i = 0; i < 5; i++) { const k = (u * 0.7 + i / 5) % 1; alpha(g, sin(k * PI), () => rr(g, q.cx + 10 + k * 30, 146 - k * 18 + sin(k * 8 + i) * 3, 2, 3, '#ffe8a0')); } }); }
    if (u > 1.9) {   // 傘的正中間切下一大塊
      const n = cl((u - 2) / 1), L = 227, R = 246, T = 128, B = 153;
      if (u > 3.1) { rr(g, L, T, R - L, B - T, '#3c1c58'); rr(g, L + 1, T + 1, R - L - 2, B - T - 2, '#f4e4d4'); rr(g, R - 4, T + 1, 3, B - T - 2, '#cca898'); rr(g, L + 1, T + 1, R - L - 2, 2, '#b890a8'); for (let j = 0; j < 6; j++) rr(g, L + 4, T + 5 + j * 3, 9, 1, '#dcc0ac'); }
      else {
        const P = [[L, T], [R, T], [R, B], [L, B], [L, T]], z = n * 4; for (let i = 0; i < 4; i++) { const k = cl(z - i); if (k > 0) line(g, P[i][0], P[i][1], lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), '#ffe8d8'); }
        const i = Math.min(3, Math.floor(z)), k = z - i, x = lerp(P[i][0], P[i + 1][0], k), y = lerp(P[i][1], P[i + 1][1], k) + R0(sin(u * 30)); line(g, x, y, x - 8, y + 6, '#20242c', 4); line(g, x, y, x - 7, y + 5, '#f4f8ff', 2); line(g, x - 9, y + 7, x - 13, y + 10, '#7c5030', 3); rr(g, x - 13, y + 8, 4, 4, '#f0c8a8'); glint(g, x, y, wink(u, 0.3, 0.3) * 0.8);
      }
    }
    if (cut > 0) { const x = lerp(236, q.cx + 3, cut), y = lerp(141, 150, cut) - sin(cut * PI) * 8; put(g, SLICE(), x, y); if (cut >= 1) { rr(g, x - 14, y + 1, 4, 4, '#f0c8a8'); rr(g, x + 11, y + 2, 4, 4, '#f0c8a8'); } }
  });

  // ---------- 謝夫：鐵藤一截一截鬆開，底下的銅蜂巢，封著的老蜜 ----------
  const HIVE = () => make('hive', 46, 40, (g) => {
    const A = ['#f0b078', '#cc7838', '#985024', '#602e14', '#240e06'], S = (j) => R0(22 * Math.sqrt(Math.max(0, 1 - ((j - 25) / 25.4) ** 2)) - (j > 34 ? (j - 34) * 1.2 : 0));
    for (let j = 0; j < 40; j++) { const s = S(j); rr(g, 23 - s, j, s * 2, 1, A[4]); if (s < 3 || j < 1 || j > 38) continue; const b = (j + 1) % 8; for (let i = -s + 1; i < s - 1; i++) { const l = i + (j - 22) * 0.8; rr(g, 23 + i, j, 1, 1, b === 0 ? A[4] : b === 1 ? (l < 8 ? A[0] : A[1]) : l < -13 ? A[0] : l < 3 ? A[1] : l < 14 ? A[2] : A[3]); if (b === 7 && (i * 7 + j) % 11 === 0) rr(g, 23 + i, j, 2, 1, '#5cb098'); } }
    for (let j = 4; j < 38; j += 8) for (let i = -1; i < 2; i++) { const s = S(j), x = 23 + i * R0(s * 0.72); rr(g, x - 1, j - 1, 2, 2, A[4]); rr(g, x - 1, j - 1, 1, 1, A[0]); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - (r === 1 ? 1 : 0); c++) { const x = 11 + c * 7 + (r === 1 ? 3 : 0), y = 17 + r * 6, full = (c * 2 + r) % 3; rr(g, x + 1, y - 1, 4, 7, A[4]); rr(g, x, y, 6, 5, A[4]); rr(g, x + 1, y, 4, 5, full ? '#f4ac28' : '#5c2c0c'); rr(g, x + 1, y, 2, 2, full ? '#ffe890' : '#7c4014'); if (full) rr(g, x + 3, y + 4, 2, 1, '#b87010'); }
    rr(g, 20, 0, 6, 3, A[4]); rr(g, 21, 0, 4, 2, A[0]);
  });
  const SLAB = () => pic('honeyslab', ['.ooooooooooo.', 'oRrrRrrRrrRro', 'oWWWWWWWWWWdo', 'oYyyYkkYyyYdo', 'oyYyykykyYydo', 'oYyyYkkYyyYdo', 'oyYyyYyyYyydo', 'oddddddddddeo', '.ooooooooooo.'], { o: '#4c2408', R: '#e0503c', r: '#b83430', W: '#fff4c8', Y: '#ffd860', y: '#f0ac28', d: '#c07814', e: '#8c5010', k: '#9c3020' });
  scene('hive', 'xiefu', [/^鐵心藤王倒下以後，纏滿花園的鐵藤/, /^幾隻銅蜂從巢裡飛出來/, /^謝夫用兩隻手把那一格蜜捧了出來/], [[0, 2.2, 190, {}], [1, 0, 190, {}], [2, 0, 220, { sit: 1 }], [2, 2, 150, { v: 24 }]], (g, q) => {
    const t = q.s(0), m = q.r(1), u = q.r(2), BX = 250, BY = 150, f = Math.floor(t / 0.16); put(g, HIVE(), BX, 148); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(BX - 20, 167, 41, 2);
    if (f < 6) q.foe('gearvine', { pose: f < 2 ? 'hurt' : 'die', f: Math.min(5, f), x: 244, a: f > 3 ? 1 - (f - 3) * 0.28 : 1 });
    for (let v = 0; v < 7; v++) for (let i = 0; i < 9; i++) {   // 纏在蜂巢外面的鐵藤，一截一截掉下來
      const z = i / 8, a0 = [[226, 167, 262, 122], [274, 167, 238, 124], [228, 150, 274, 146], [230, 134, 272, 160], [214, 166, 240, 138], [286, 166, 262, 140], [244, 166, 254, 120]][v], x = lerp(a0[0], a0[2], z) + sin(z * 7 + v) * 4, y = lerp(a0[1], a0[3], z) + cos(z * 6 + v * 2) * 3, d = 0.9 + v * 0.16 + (8 - i) * 0.09, a = t - d, fl = 168 + H(v, i, 5) * 8; let X = x, Y = y, al = 1; if (a > 0) { const k = cl(a / (0.28 + H(v, i, 7) * 0.2)); X = x + (H(v, i, 6) - 0.5) * 20 * k; Y = y + Math.max(0, fl - y) * k * k; al = cl(1.6 - (a - 1) * (H(v, i, 8) < 0.45 ? 0.5 : 0)); } if (al <= 0) continue;
      alpha(g, al, () => { rr(g, X - 3, Y - 2, 7, 5, '#0e1c18'); rr(g, X - 2, Y - 1, 5, 3, '#2c5c48'); rr(g, X - 2, Y - 1, 5, 1, '#6ca080'); if (i % 3 === 1) rr(g, X + 1, Y - 3, 2, 2, '#8c6c40'); }); if (a > 0 && a < 0.1) glint(g, x, y, 0.8, '#ffe8a0');
    }
    for (let i = 0; i < 5; i++) {   // 銅蜂：飛出來，繞著手肘轉一圈
      const a = m - i * 0.16; if (a < 0) continue; const k = ease(a / 0.9), back = ease((a - 4.2) / 1), an = a * 2.6 + i * 1.26, ox = q.cx + 9 + cos(an) * 11, oy = 155 + sin(an) * 5, hx = BX - 4 + sin(q.T * 1.4 + i * 2) * 20, hy = 126 + cos(q.T * 1.9 + i) * 6, x = lerp(lerp(BX - 6, ox, k), hx, back), y = lerp(lerp(152, oy, k) - sin(k * PI) * 14, hy, back); rr(g, x - 2, y - 1, 5, 3, '#3c1c0c'); rr(g, x - 1, y - 1, 3, 2, '#f0a850'); rr(g, x, y - 1, 1, 2, '#7c4018'); alpha(g, 0.75, () => rr(g, x - 2 + (R0(q.T * 30 + i) & 1) * 2, y - 3, 3, 2, '#f4f8ff'));
    }
    if (u > 1) { const k = seg(u, 1, 1.5), x = lerp(BX - 12, q.hx + 1, k), y = lerp(160, q.hy, k); rr(g, BX - 18, 157, 13, 8, '#281208'); halo(g, x, y, 15, '#ffd060', 0.12); put(g, SLAB(), x, y); if (k >= 1) { rr(g, x - 7, y + 3, 3, 3, '#9aa4b4'); rr(g, x + 5, y + 3, 3, 3, '#9aa4b4'); } glint(g, x - 2, y - 2, wink(q.T, 1.8, 0.2) * 0.8, '#fff8d8'); }
  });

  // ---------- 呂布：烽火台頂上燒黑的旗桿 ----------
  const TOWER = () => make('tower', 58, 27, (g) => { const B = ['#d8a070', '#b07c50', '#8a5c3a', '#5c3c26', '#26160e']; rr(g, 0, 6, 58, 21, B[4]); for (let r = 0; r < 4; r++) for (let c = -1; c < 8; c++) { const x = c * 8 + (r & 1 ? 4 : 0) + 1, y = 7 + r * 5; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const X = x + i; if (X < 1 || X > 56) continue; rr(g, X, y + j, 1, 1, j === 0 ? (X < 36 ? B[0] : B[1]) : X > 46 || j === 3 ? B[2] : (c * 5 + r * 3) % 7 === 0 ? B[2] : B[1]); } } for (const x of [0, 13, 26, 39, 50]) { const w = x === 50 ? 8 : 8; rr(g, x, 0, w, 7, B[4]); rr(g, x + 1, 1, w - 2, 5, x > 30 ? B[2] : B[1]); rr(g, x + 1, 1, w - 2, 1, B[0]); } });
  const charred = (g, x0, y0, x1, y1, T) => { line(g, x0 - 1, y0, x1 - 1, y1, '#0a0808', 5); line(g, x0, y0, x1, y1, '#2c2426', 3); line(g, x0, y0, x1, y1, '#5c5054', 1); const n = 9; for (let i = 1; i < n; i++) { const k = i / n; rr(g, lerp(x0, x1, k), lerp(y0, y1, k), 2, 1, i % 3 ? '#0a0808' : sin(T * 3 + i) > 0.4 ? '#c04818' : '#5c2410'); } };
  scene('pole', 'lubu', [/^狼煙火魁倒下了。烽火台頂上的火矮了下去/, /^煙散了以後，烽火台頂上露出一根/, /^呂布兩手握住旗桿，一把拔了起來/], [[0, 2.6, 186, {}], [2, 0, 213, {}], [2, 1.9, 198, {}]], (g, q) => {
    const t = q.s(0), m = q.s(1), u = q.r(2), X = 250, TY = 145, h = Math.max(0, 1 - cl((t - 0.2) / 1.5)), wind = seg(t, 2.2, 2.9), w = Explore.foeW('beaconfire', true), c = spr('beaconfire', 'hurt', 0), smoke = t > 1.2 ? cl(1 - m / 1.2) : 0, pull = seg(u, 0.9, 1.15), lay = ease((u - 1.15) / 0.5);
    if (m > 0.2 && u < 1.15) alpha(g, cl((m - 0.2) / 1), () => { const s = u > 0.45 && u < 0.9 ? R0(sin(u * 50)) : 0, y = -pull * 20; charred(g, X + s, 78 + y, X, TY + 2 + y, q.T); });
    if (h > 0.03) { const H2 = 58 * h; g.save(); try { g.beginPath(); g.rect(0, 0, 320, TY + 1); g.clip(); const r = MonArt.padRect(c, 0, 0, w, w); g.translate(R0(X - w / 2), TY + 2 - R0(0.8 * w * h)); g.scale(1, h); g.beginPath(); g.rect(-20, -20, w + 40, 20 + w * 0.79); g.clip(); g.drawImage(c, 0, 0, c.width, c.height, r[0], r[1], r[2], r[3]); } finally { g.restore(); } halo(g, X, TY - H2 * 0.4, 34, '#ff8030', 0.14 * h); }
    if (t > 1.2) for (let i = 0; i < 9; i++) { const on = cl((t - 1.2) * 3) * (1 - wind), x = X - 18 + i * 4 + (i % 2), y = TY - 1 - (i * 7 % 3); rr(g, x, y, 4, 3, '#1c1412'); if (on > 0) alpha(g, on, () => rr(g, x + 1, y, 2, 2, sin(q.T * 5 + i * 2) > 0 ? '#ff7830' : '#c83c18')); }
    put(g, TOWER(), X, TY + 9); rr(g, X - 30, 166, 60, 3, 'rgba(0,0,0,0.28)');
    if (t > 2 && t < 3.3) for (let i = 0; i < 9; i++) { const k = (t - 2 - H(i, 1, 6) * 0.3) / 0.9; if (k > 0 && k < 1) alpha(g, sin(k * PI) * 0.55, () => rr(g, 150 + k * 190, 112 + i * 5 + sin(k * 6 + i) * 3, 20, 1, '#f0e8e0')); }
    if (smoke > 0) for (let i = 0; i < 12; i++) { const k = (q.T * 0.32 + i / 12) % 1, s = 4 + k * 9, x = X + sin(i * 2.1) * 9 + (t > 2.2 ? k * 34 : sin(k * 5 + i) * 4); alpha(g, smoke * 0.34 * sin(k * PI), () => { dot(g, x, TY - 6 - k * 62, R0(s / 2), i & 1 ? '#7c7478' : '#a09aa0'); }); }
    if (u > 0.3) { const y = 148 - pull * 14; if (u < 1.15) { line(g, q.cx + 7, 150, X - 2, y, '#c8a078', 3); rr(g, X - 2, y - 1, 5, 4, '#f0c8a8'); rr(g, X - 2, y + 7, 5, 4, '#f0c8a8'); } if (pull > 0 && u < 1.9) for (let i = 0; i < 10; i++) { const k = (u - 0.95 - H(i, 1, 12) * 0.1) / 0.7; if (k > 0 && k < 1) rr(g, X + (H(i, 2, 12) - 0.5) * 44 * k, TY - sin(k * PI) * 20 + k * 20, 2, 2, i & 1 ? '#5c4a40' : '#2c2020'); }
      if (u >= 1.15) { const a = lerp(-PI / 2, -2.72, lay), bx = lerp(X, q.cx + 13, lay), by = lerp(TY - 18, 150, lay), L = 68; charred(g, bx + cos(a) * L, by + sin(a) * L, bx, by, q.T); rr(g, q.cx + 7, by - 4, 5, 4, '#f0c8a8'); } }
  });

  // ---------- 甜姑：鼠王的窩裡堆滿了銅 ----------
  const CU = [['#f8c090', '#cc7c48', '#8c4828', '#341408'], ['#e0ac5c', '#a87030', '#6c4418', '#2c1808'], ['#d09878', '#9c6440', '#643820', '#281408'], ['#ff9c70', '#d85838', '#983020', '#380c08']];
  const lump = (g, x, y, r, n) => { const C = CU[n % 4]; for (let j = -r; j <= r; j++) { const s = R0(Math.sqrt(Math.max(0, r * r + r - j * j * 1.5)) + H(j + r, n, 71) * 1.6); rr(g, x - s - 1, y + j, s * 2 + 3, 1, C[3]); } for (let j = -r + 1; j < r; j++) { const s = R0(Math.sqrt(Math.max(0, r * r + r - j * j * 1.5)) + H(j + r, n, 71) * 1.6) - 1; if (s < 0) continue; rr(g, x - s, y + j, s * 2 + 1, 1, j < -r * 0.2 ? C[0] : j < r * 0.5 ? C[1] : C[2]); rr(g, x + R0(s * 0.4), y + j, Math.ceil(s * 0.6), 1, j < 0 ? C[1] : C[2]); } };
  const COIN = () => pic('cashcoin', ['.ooo.', 'oYyYo', 'oykyo', 'oYydo', '.ooo.'], { o: '#4c3008', Y: '#ffe484', y: '#d8a438', d: '#9c6c18', k: '#3c2408' });
  const LOOT = () => make('coppernest', 72, 34, (g) => {
    for (let i = 0; i < 46; i++) { const x = H(i, 1, 81) * 66 + 2, y = 30 + H(i, 2, 81) * 3; line(g, x, y, x + (H(i, 3, 81) - 0.5) * 14, y - 2 - H(i, 4, 81) * 3, ['#b89858', '#8c6c38', '#d8bc78'][i % 3]); }   // 墊在底下的乾草
    for (let j = 0; j < 12; j++) { const k = j / 12, l = R0(k * k * 8), r = 25 - R0(k * 3) + [0, 1, -1, 2, 0][j % 5]; rr(g, l, 18 + j, r - l + 1, 1, '#341408'); if (j < 11) { rr(g, l + 1, 18 + j, r - l - 1, 1, j > 8 ? '#a05830' : '#c87440'); rr(g, l + 1, 18 + j, 4, 1, '#f4b07c'); rr(g, r - 7, 18 + j, 6, 1, '#8c4828'); } } rr(g, 0, 13, 25, 7, '#341408'); rr(g, 1, 13, 23, 1, '#ffd8ac'); rr(g, 2, 14, 21, 4, '#5c2c18'); rr(g, 3, 15, 12, 2, '#94502c'); rr(g, 4, 15, 5, 1, '#c87440'); rr(g, 1, 18, 23, 1, '#f8c090'); rr(g, 22, 12, 4, 3, '#341408'); rr(g, 23, 13, 2, 1, '#f8c090');   // 半個銅臉盆
    for (const [x, y, r, n] of [[24, 24, 5, 1], [36, 22, 6, 0], [49, 23, 6, 2], [60, 26, 5, 1], [30, 15, 4, 2], [42, 13, 5, 1], [53, 15, 4, 0], [36, 7, 4, 2], [18, 29, 4, 0], [32, 29, 4, 1], [45, 29, 5, 0], [57, 31, 3, 2], [66, 30, 3, 0]]) lump(g, x, y, r, n);
    for (const [x, y] of [[26, 18], [46, 19], [57, 20], [39, 17], [22, 31], [39, 30], [51, 31], [63, 32], [12, 31], [34, 2]]) put(g, COIN(), x, y);
  });
  scene('copper', 'tiangu', [/^金齒鼠王倒下以後，牠身後的窩露了出來/, /^甜姑蹲下去，一塊一塊拿起來用指甲掐/, /^她用圍裙把那塊老赤銅包起來/], [[1, 0, 196, { sit: 1 }], [2, 1, 194, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2); rr(g, 206, 167, 70, 2, 'rgba(0,0,0,0.3)'); put(g, LOOT(), 242, 152); q.foe('rat', { x: 288, foot: 171, sink: 12 }); const w = wink(q.T * 1.1, 1, 0.3), n = R0(q.T * 1.1 - 0.5); glint(g, 222 + H(n, 1, 15) * 44, 138 + H(n, 2, 15) * 24, w, '#fff0c0');
    if (u > 0 && v < 0) for (let i = 0; i < 3; i++) { const a = u - 0.5 - i * 1.15; if (a < 0 || (a > 1.15 && i < 2)) continue; const x0 = 224 + i * 8, y0 = 156 - i * 4, back = i < 2 ? cl((a - 0.8) / 0.32) : 0, k = ease(a / 0.25); let x = lerp(x0, q.hx, k), y = lerp(y0, q.hy - 1, k) - sin(k * PI) * 6; if (back > 0) [x, y] = toss(back, q.hx, q.hy - 1, x0 + 6, y0, 20); const pinch = a > 0.3 && a < 0.75; lump(g, x, y, 4, i < 2 ? i + 1 : 3); if (pinch) { rr(g, x - 2 + R0(sin(a * 40)), y - 6, 3, 3, '#f0c8a8'); rr(g, x + 3, y + 1, 3, 3, '#f0c8a8'); } if (back >= 0.95) glint(g, x, y, 0.8, '#fff0c0'); }
    if (v >= 0) { const k = seg(v, 0.5, 0.8), x = q.hx - 2, y = q.hy - 1; if (v < 0.65) { lump(g, x, y, 4, 3); rr(g, x - 9, y + 4, 19, 3, '#f4ecdc'); rr(g, x - 9, y + 6, 19, 1, '#b8a890'); } else { put(g, wrap('apron', ['#fffaf0', '#e8dcc4', '#b8a488', '#4c3c30']), x, y - 1); if (k >= 1) { rr(g, x - 7, y + 1, 3, 3, '#f0c8a8'); rr(g, x + 5, y + 1, 3, 3, '#f0c8a8'); } if (v < 1.8) glint(g, x + 1, y - 5, wink(v - 0.65, 0.55, 0.5)); } }
  });

  // ---------- 海老大、秋水：翻了肚子的冥燈魚王，頭上的燈還亮著 ----------
  // 翻過來以後的位置：X 身體中間、dy 往下挪幾點；回傳那盞燈在哪裡
  const lampfish = (g, q, X, dy, k, on = 1) => { const b = sin(q.T * 1.3) * 1.6, turn = k > 0.5, D = R0(lerp(-6, dy, ease(k)) + b), lx = X - 20 + 1, ly = turn ? GY + D - 17 : GY + D - 57; if (on > 0.02) halo(g, lx, ly, 24, '#60ffd0', (0.13 + 0.03 * sin(q.T * 2.6)) * on); q.foe('lanternfish', { x: X, pose: k < 0.3 ? 'idle' : 'hurt', flip: turn, dy: D, sh: 0, free: 1 }); if (on > 0.02) { halo(g, lx, ly, 11, '#c0ffec', 0.2 * on); alpha(g, on, () => { rr(g, lx - 2, ly - 2, 5, 5, '#d8fff4'); rr(g, lx - 1, ly - 1, 2, 2, '#ffffff'); }); } else { rr(g, lx - 3, ly - 3, 7, 6, '#284840'); rr(g, lx - 2, ly - 2, 4, 2, '#4c7468'); } return [lx, ly, D]; };
  const SCALE = () => pic('lampscale', ['..ooooo..', '.oWWggno.', 'oWWgggnno', 'oWggggnno', 'oggWggnno', '.ogggnno.', '..ognno..', '...ooo...'], { o: '#1c5c58', W: '#f4fffc', g: '#8cf8dc', n: '#48c4b0' });
  const SPOT = [[-14, -3], [-6, 3], [2, -6], [8, 4], [14, -2], [-10, 7], [-1, 9], [6, -11], [17, 5], [-4, -10], [11, 10], [-18, 3], [20, -7], [3, 1]];
  scene('scales', 'hailao', [/^冥燈魚王翻了肚子，頭上那盞燈還亮著。身上/, /^海老大蹲下去，挑了兩片最亮的鱗/], [[0, 3, 188, {}], [1, 0, 206, { sit: 1 }], [1, 1.9, 202, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), X = 250, lit = cl((t - 1.2) / 2.4); if (lit > 0) { halo(g, X, 128, 62, '#40d8b8', 0.05 * lit); halo(g, X, 128, 110, '#38b8a8', 0.035 * lit); halo(g, 120, 96, 110, '#38b8a8', 0.03 * lit); }
    const [, , D] = lampfish(g, q, X, 20, cl((t - 0.2) / 0.5)), cy = GY + D - 43;
    if (t > 1.2) for (const [i, [dx, dy]] of SPOT.entries()) { const a = cl((t - 1.2 - i * 0.17) / 0.3); if (a <= 0) continue; if (u > 0.9 && i < 2) { rr(g, X + 5 + dx, cy + dy, 4, 3, '#3c1420'); continue; } const x = X + 5 + dx, y = cy + dy, p = 0.75 + 0.25 * sin(q.T * 3 + i * 1.7); alpha(g, a, () => { halo(g, x + 1, y + 1, 6, '#70ffe0', 0.11 * p); rr(g, x, y, 4, 3, '#58dcc4'); rr(g, x, y, 3, 2, '#c8fff0'); }); if (t < 1.5 + i * 0.17) glint(g, x + 1, y + 1, 1); }
    if (u > 0.9) { const up = u > 2 ? 1 : 0; for (let i = 0; i < 2; i++) { const k = seg(u, 0.9 + i * 0.35, 1.25 + i * 0.35), hx = i ? q.cx - 11 : q.cx + 11, hy = q.hy - 2 - (up && i === 0 ? 7 : 0), x = lerp(X - 7 + i * 8, hx, k), y = lerp(cy - 2 + i * 6, hy, k) - sin(k * PI) * 10; if (k <= 0) continue; halo(g, x, y, 13, '#70ffe0', 0.15); put(g, SCALE(), x, y); if (k >= 1) rr(g, x - 1, y + 4, 4, 3, '#d8a078'); } }
  });
  const TUBE = () => pic('bambootube', ['.ooooo.', 'oYkkkYo', 'oGggddo', 'oGggddo', 'oooOooo', 'oGggddo', 'oGggddo', 'oGggddo', 'oooOooo', 'oGggddo', 'oGggddo', '.ooooo.'], { o: '#20340c', O: '#4c6c20', Y: '#e0e8a0', k: '#141c08', G: '#b8d868', g: '#88b040', d: '#5c8028' });
  scene('lampoil', 'qiushui', [/^冥燈魚王翻了肚子。牠頭上那盞燈還亮著/, /^秋水割開燈囊，拿竹筒湊上去接/, /^她把竹筒塞緊，掛在腰上/], [[1, 0, 216, {}], [2, 0.9, 158, { v: 40 }]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), X = 248, fill = u < 0 ? 0 : cl((u - 1) / 3.5), [lx, ly] = lampfish(g, q, X, -2, cl((t - 0.2) / 0.5), v > 0 ? 0.25 : 1 - fill * 0.35);
    if (u > 0.6 && v < 0) { const ty = ly + 15, cut = seg(u, 0.6, 0.9); if (cut < 1) { line(g, lx - 6, ly + 6, lx + 1, ly + 1, '#f4f8ff', 1); glint(g, lx, ly + 2, sin(cut * PI) * 1.4); } if (q.near) { line(g, q.cx + 7, q.hy - 3, lx - 5, ty + 2, '#3c5c7c', 3); rr(g, lx - 6, ty, 3, 4, '#f0c8a8'); } put(g, TUBE(), lx, ty + 3); halo(g, lx, ty, 15, '#80ffe0', 0.05 + 0.12 * fill); for (let i = 0; i < 2; i++) { const k = (u * 1.5 + i * 0.5) % 1; if (u > 1) { const y = lerp(ly + 3, ty - 3, k * k); rr(g, lx, y, 2, 3, '#a0ffe4'); rr(g, lx, y, 1, 1, '#ffffff'); } } if (fill > 0.2) { rr(g, lx - 2, ty - 2, 4, 1, '#d8fff4'); rr(g, lx - 2, ty + 1, 5, 1, '#9cf4d8'); } if (fill > 0.6) rr(g, lx - 2, ty + 5, 5, 1, '#9cf4d8'); }
    if (v >= 0) { const k = seg(v, 0.1, 0.6), side = q.me.left ? -7 : 7, x = lerp(lx, q.cx + side, k), y = lerp(ly + 18, 157, k), p = 0.85 + 0.15 * sin(q.T * 2.2); halo(g, x, y + 2, 16, '#70ffdc', 0.15 * p); alpha(g, 0.28 * p * k, () => { rr(g, q.cx - 20, 168, 40, 1, '#a0ffe8'); rr(g, q.cx - 25, 169, 50, 2, '#a0ffe8'); rr(g, q.cx - 18, 171, 36, 1, '#a0ffe8'); }); put(g, TUBE(), x, y); rr(g, x - 2, y - 6, 4, 3, '#a87848'); for (const d of [-2, 2]) rr(g, x - 2, y + d, 5, 1, '#e8fff8'); }
  });

  // ---------- 陸小七：每片碎鏡裡都有一個小七 ----------
  const SHP = [[[1, 4], [12, 0], [21, 7], [17, 18], [5, 19]], [[0, 7], [9, 0], [20, 3], [21, 14], [8, 19]], [[3, 1], [17, 0], [21, 11], [12, 19], [0, 13]], [[2, 2], [15, 1], [21, 8], [14, 19], [3, 15]]];
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
  // v 第幾片：高一點的、眉毛粗的、很兇的、打呼的……
  const shardOf = (v) => make('minishard' + v, 24, 22, (g) => {
    const P = SHP[v % 4], at = (x, y) => inPoly(P, x + 0.5, y + 0.5), im = getCharSprite(LOOKS.xiaoqi).idle; for (let y = 0; y < 22; y++) for (let x = 0; x < 24; x++) if (at(x, y)) rr(g, x, y, 1, 1, x + y < 15 ? '#e4ecff' : x + y < 26 ? '#bcc8f4' : '#98a4dc');
    g.globalCompositeOperation = 'source-atop'; const oy = [-8, -4, -5, -4, -6, -3, -5, -6][v]; if (v % 2) { g.save(); g.translate(22, 0); g.scale(-1, 1); g.drawImage(im, 0, 0, 12, 18, -1, oy, 24, 36); g.restore(); } else g.drawImage(im, 0, 0, 12, 18, -1, oy, 24, 36);
    const ey = oy + 14; if (v === 1 || v === 5) { rr(g, 5, ey - 3, 6, 2, '#1a1410'); rr(g, 12, ey - 3, 6, 2, '#1a1410'); } if (v === 2) { rr(g, 5, ey - 4, 3, 2, '#1a1410'); rr(g, 8, ey - 2, 2, 2, '#1a1410'); rr(g, 15, ey - 4, 3, 2, '#1a1410'); rr(g, 13, ey - 2, 2, 2, '#1a1410'); } if (v === 3) { rr(g, 6, ey, 4, 4, '#e8b890'); rr(g, 12, ey, 5, 4, '#e8b890'); rr(g, 6, ey + 2, 4, 1, '#4c3020'); rr(g, 12, ey + 2, 4, 1, '#4c3020'); rr(g, 10, ey + 5, 3, 2, '#7c3028'); } if (v === 0 || v === 6) rr(g, 9, ey + 5, 4, 1, '#8c4c38');
    g.globalAlpha = 0.18; rr(g, 0, 0, 24, 22, '#a8c0ff'); g.globalAlpha = 0.55; for (let i = 0; i < 9; i++) rr(g, 4 + i, 13 - i, 2, 1, '#ffffff'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let y = -1; y < 22; y++) for (let x = -1; x < 24; x++) { const i = at(x, y), e = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1); if (i && e < 4) rr(g, x, y, 1, 1, !at(x - 1, y) || !at(x, y - 1) ? '#ffffff' : '#e048c0'); else if (!i && e) rr(g, x, y, 1, 1, '#2c1840'); }
  });
  const LAY = [[214, 168], [238, 160], [262, 168], [286, 161], [226, 174], [250, 175], [274, 175], [299, 170]], MINI = ['#e8ecff', '#b8c4f0', '#f0a0e0'];
  scene('mirrors', 'xiaoqi', [/^千鏡妖碎了一地，每一片碎鏡都還亮著/, /^他蹲在地上，把碎鏡一片一片拿起來比/, /^他用衣服把六片碎鏡包好/], [[0, 1.6, 184, {}], [1, 0, 192, { sit: 1 }], [2, 1.9, 184, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2); if (t < 0.32) { q.foe('mirrorimp', { x: 240 + R0(sin(t * 70) * 2), sh: 0 }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; line(g, 240, 128, 240 + cos(a) * 24 * t * 3, 128 + sin(a) * 24 * t * 3, '#ffffff'); } } else jolt(q, 0, 0.12);
    const k = cl((t - 0.3) / 0.55); if (t > 0.3 && t < 0.5) alpha(g, 1 - (t - 0.3) * 5, () => halo(g, 240, 130, 40, '#f0d0ff', 0.4));
    for (let i = 0; i < 20; i++) { const x1 = 200 + H(i, 1, 91) * 112, y1 = 160 + H(i, 2, 91) * 17, [x, y] = toss(k, 240 + (H(i, 3, 91) - 0.5) * 30, 128 + (H(i, 4, 91) - 0.5) * 30, x1, y1, 26 + H(i, 5, 91) * 30); if (t > 0.3) { rr(g, x - 1, y - 1, 5, 4, '#2c1840'); rr(g, x, y, 3, 2, MINI[i % 3]); if (k >= 1) glint(g, x + 1, y, wink(q.T + i * 0.37, 2.4, 0.1)); } }
    for (const [i, [x1, y1]] of LAY.entries()) {
      if (t < 0.3) break; let [x, y] = toss(k, 240, 128, x1, y1, 30 + i * 3);
      if (u > 0 && v < 0 && i < 6) { const a = u - 0.5 - [0, 1, 2, 5, 3, 4][i] * 0.95; if (a > 0 && a < 1) { const z = ease(Math.min(a, 1 - a) * 4); x = lerp(x1, q.cx + 15, z); y = lerp(y1, 146, z) - sin(z * PI) * 6; } }   // 拿起來比一比，再放回去
      if (v >= 0 && i < 6) { const z = ease((v - 0.1 - i * 0.16) / 0.35); if (z >= 1) continue; x = lerp(x1, q.hx, z); y = lerp(y1, q.hy, z) - sin(z * PI) * 12; }
      if (k < 1) spin(g, shardOf(i), x, y, t * 12 + i); else { alpha(g, 0.9, () => halo(g, x, y, 12, '#d8d0ff', 0.05)); put(g, shardOf(i), x, y); glint(g, x - 6, y - 5, wink(q.T + i * 0.6, 3, 0.1)); } if (i === 3 && k >= 1 && v < 0) { const z = (q.T * 0.6) % 1; alpha(g, sin(z * PI), () => { const X = x + 10 + z * 5, Y = y - 9 - z * 8; rr(g, X, Y, 4, 1, '#ffffff'); rr(g, X + 2, Y + 1, 1, 1, '#ffffff'); rr(g, X + 1, Y + 2, 1, 1, '#ffffff'); rr(g, X, Y + 3, 4, 1, '#ffffff'); }); }
    }
    if (v > 0.5) { const y = q.hy - 1; rr(g, q.hx - 5, y - 8, 4, 5, '#2c1840'); rr(g, q.hx - 4, y - 7, 2, 4, '#dce4ff'); rr(g, q.hx + 2, y - 9, 4, 6, '#2c1840'); rr(g, q.hx + 3, y - 8, 2, 4, '#c0ccf8'); put(g, wrap('jacket', ['#ffd070', '#e0a030', '#a86c18', '#3c2408']), q.hx, y); if (v > 2) { rr(g, q.hx - 6, y + 2, 3, 3, '#e8b890'); rr(g, q.hx + 4, y + 2, 3, 3, '#e8b890'); } glint(g, q.hx + 3, y - 7, wink(q.T, 1.4, 0.25)); }
  });

  // ---------- 海若：鮫后散成水霧，礁石上留下一顆黑珍珠 ----------
  const REEF = () => make('reef', 50, 21, (g) => { for (let x = 0; x < 50; x++) { const h = R0(6 + sin(x / 50 * PI) * 9 + H(x >> 2, 1, 27) * 4); rr(g, x, 21 - h, 1, h - (x % 5 > 2 ? 1 : 0), '#0c1820'); if (x > 0 && x < 49) { rr(g, x, 22 - h, 1, h - 1 - (x % 5 > 2 ? 1 : 0), x < 20 ? '#4c6c78' : x < 36 ? '#36525e' : '#243a46'); rr(g, x, 22 - h, 1, 2, x < 38 ? '#84a8b0' : '#4c6c78'); } } for (let i = 0; i < 16; i++) rr(g, 4 + H(i, 2, 27) * 40, 10 + H(i, 3, 27) * 8, 2 + (i % 3), 1, i & 1 ? '#1c303a' : '#6c8c94'); for (const [x, y] of [[9, 12], [13, 15], [37, 14]]) { rr(g, x, y, 3, 3, '#c8d4c8'); rr(g, x + 1, y + 1, 1, 1, '#3c4c4c'); } });
  const PEARL = () => pic('blackpearl', ['..ooo..', '.obbbo.', 'obWbbco', 'obbbbco', 'obbbcpo', '.occpo.', '..ooo..'], { o: '#08060e', b: '#383052', W: '#f4f0ff', c: '#241e3a', p: '#8c70c0' });
  scene('pearl', 'haire', [/^黑珠鮫后散成了一片水霧/, /^海若用手帕把珠子包好/], [[0, 2.6, 190, {}], [1, 0, 203, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), k = cl(t / 1.8), RX = 236, PX0 = 234, PY = 149; put(g, REEF(), RX, 158); rr(g, RX - 25, 168, 50, 2, 'rgba(0,0,0,0.3)');
    if (k < 1) q.foe('jiaoghost', { a: 1 - k, sh: 0, dy: -R0(k * 8), pose: k < 0.1 ? 'idle' : 'hurt' });
    for (let i = 0; i < 26; i++) { const d = H(i, 1, 37) * 1.1, z = (t - d) / 3.2; if (z <= 0 || z >= 1) continue; const x = 240 + (H(i, 2, 37) - 0.5) * 50 + (H(i, 3, 37) - 0.5) * 90 * z, y = 162 - H(i, 4, 37) * 66 - z * 16, w = 10 + z * 26; alpha(g, sin(z * PI) * 0.26, () => { rr(g, x - w / 2, y, w, 3, '#b0dcec'); rr(g, x - w / 2 + 4, y - 2, w - 8, 2, '#dcf4fc'); rr(g, x - w / 2 + 3, y + 3, w - 7, 1, '#7cb4cc'); }); }
    fade(g, t - 0.3, 240, 160, 46, 60, 34, ['#c8f0ff', '#88c8e0', '#ffffff'], 2.6);
    for (let i = 0; i < 3; i++) { const z = (t - 2.4 - i * 0.45) / 1.5; if (z > 0 && z < 1) ring(g, 302, 92, 3 + z * 20, '#a8dcec', 0.4 * (1 - z)); }   // 哭聲從很遠的地方傳回來
    const show = cl((t - 1.2) / 0.5); if (u < 0.6) { if (show > 0) { halo(g, PX0, PY, 10, '#a890e0', 0.13 * show); put(g, PEARL(), PX0, PY, show); glint(g, PX0 - 1, PY - 1, Math.max(t < 2.2 ? wink(t - 1.4, 0.8, 0.6) : 0, wink(q.T, 2, 0.16)) * 0.9); } }
    else { const z = seg(u, 0.6, 0.95), x = lerp(PX0, q.hx + 1, z), y = lerp(PY, q.hy - 2, z) - sin(z * PI) * 9, w = cl((u - 1.1) / 0.4), slv = ease((u - 2.1) / 0.5); if (slv < 1) { const X = lerp(x, q.cx + 4, slv), Y = lerp(y, 155, slv); alpha(g, 1 - slv * 0.9, () => { if (w < 1) { if (u > 0.9) { rr(g, X - 7, Y + 2, 15, 3, '#f8fcff'); rr(g, X - 8, Y + 4, 17, 2, '#b8c8dc'); } put(g, PEARL(), X, Y); } else put(g, wrap('hanky', ['#ffffff', '#dce8f4', '#a0b4cc', '#34405c']), X, Y); }); } else if (u < 3.4) glint(g, q.cx + 5, 154, wink(u - 2.6, 0.8, 0.9) * 0.8, '#d8c8ff'); }
  });

  // ---------- 莫回：碎鏡裡有一扇門，門外在下雪 ----------
  const GRAN = { skin: '#e4bc98', hair: '#e4e0dc', style: ['bun'], acc: '#8c6c4c', cloth: '#7c5c6c', clothS: '#5c4050', accent: '#d8c8b0', pants: '#3c3440' }, PANE = [[6, 9], [30, 0], [61, 5], [73, 25], [60, 50], [28, 54], [2, 37]];
  const pane = (T) => {   // 鏡子裡那一天：門簾、老人家、雪、越走越遠的背影
    const W = 76, Hh = 56, M = make('panemask', W, Hh, (g) => { for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (inPoly(PANE, x + 0.5, y + 0.5)) rr(g, x, y, 1, 1, '#fff'); }), E0 = make('paneedge', W, Hh, (g) => { const at = (x, y) => inPoly(PANE, x + 0.5, y + 0.5); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (at(x, y) && !(at(x - 2, y) && at(x + 2, y) && at(x, y - 2) && at(x, y + 2))) rr(g, x, y, 1, 1, !(at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)) ? '#1c1c3c' : x + y < 60 ? '#f4f8ff' : '#98a4dc'); });
    const c = make('paneout', W, Hh, () => 0), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, Hh);
    for (let y = 0; y < 42; y++) rr(g, 0, y, W, 1, y < 14 ? '#5c6c98' : y < 28 ? '#7484ac' : '#98a8c8'); rr(g, 0, 40, W, 16, '#d8e0f0'); rr(g, 0, 40, W, 1, '#f8fcff'); for (let i = 0; i < 9; i++) rr(g, 2 + i * 8, 44 + (i * 5 % 9), 5, 1, '#b4c0dc');
    rr(g, 36, 4, 40, 40, '#5c4230'); for (let i = 0; i < 6; i++) rr(g, 36 + i * 7, 8, 1, 36, '#44301f'); rr(g, 32, 2, 44, 5, '#3c3a4c'); rr(g, 32, 1, 44, 3, '#eef4ff'); rr(g, 42, 11, 24, 33, '#2c1c12'); rr(g, 43, 12, 22, 32, '#f0b860'); rr(g, 43, 12, 22, 9, '#d89038'); for (const x of [40, 66]) rr(g, x, 9, 3, 35, '#7c5c40');
    const sw = R0(sin(T * 1.1)); rr(g, 43, 12, 22, 4, '#2c3c68'); for (let j = 0; j < 20; j++) rr(g, 57 + (j > 12 ? sw : 0), 16 + j, 9, 1, j % 6 === 5 ? '#4c64a0' : '#34487c'); g.drawImage(getCharSprite(GRAN).idle, 0, 0, 12, 18, 38, 9, 24, 36);
    const far = Math.min(1, T / 9), fx = 22 - far * 8, fy = 45 - far * 3, st2 = R0(T * 3) & 1; rr(g, fx - 4, fy - 15, 9, 9, '#1c1620'); rr(g, fx - 3, fy - 15, 7, 2, '#3c3040'); rr(g, fx - 3, fy - 7, 7, 7, '#1c1620'); rr(g, fx - 2, fy - 7, 5, 6, '#8a9ab8'); rr(g, fx + 1, fy - 7, 2, 6, '#66748e'); rr(g, fx - 2 + st2 * 2, fy, 2, 2, '#2c3048'); for (let i = 0; i < 5; i++) rr(g, fx + 6 + i * 3, fy + 2 + (i & 1) * 2, 2, 1, '#94a4c8');
    for (let i = 0; i < 34; i++) { const y = (H(i, 1, 57) * 60 + T * (9 + H(i, 2, 57) * 9)) % 60 - 2, x = (H(i, 3, 57) * 80 + sin(T + i) * 3 + 80) % 80 - 2; rr(g, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#ffffff'); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(M, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(E0, 0, 0); return c;
  };
  const SLIVER = () => make('sliver', 15, 12, (g) => { const P = [[1, 3], [7, 0], [13, 3], [14, 8], [8, 11], [2, 9]], at = (x, y) => inPoly(P, x + 0.5, y + 0.5); for (let y = 0; y < 12; y++) for (let x = 0; x < 15; x++) if (at(x, y)) rr(g, x, y, 1, 1, !(at(x - 1, y) && at(x, y - 1)) ? '#ffffff' : !(at(x + 1, y) && at(x, y + 1)) ? '#5c68a8' : x + y < 11 ? '#dce8ff' : '#a0b0e4'); rr(g, 4, 6, 1, 1, '#ffffff'); rr(g, 5, 5, 1, 1, '#ffffff'); rr(g, 6, 4, 1, 1, '#ffffff'); });
  scene('snowday', 'mohui', [/^執念散開了，沒有聲響/, /^莫回蹲下去，沒有馬上撿/, /脫下外衣把碎鏡包了起來/], [[0, 0.4, 196, {}], [1, 0, 196, { sit: 1 }], [2, 2, 196, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), k = cl((t - 0.1) / 1.7), MX = 213, MY = 167; if (k < 1) q.foe('regretwisp', { a: 1 - k, sh: 0, dy: -R0(k * 6), pose: k < 0.1 ? 'idle' : 'hurt' }); fade(g, t - 0.3, 240, 156, 44, 56, 46, ['#ffb0c8', '#c86c88', '#f4e0ec', '#8c5870'], 2.8);
    const d = cl((t - 1.1) / 1.1), x = lerp(240, MX, ease(d)) + sin(d * 9) * 6 * (1 - d), y = lerp(126, MY, d * d); if (t > 1.1 && v < 0.5) { halo(g, x, y, 11, '#c0d0ff', 0.13); if (d < 1) spin(g, SLIVER(), x, y, d * 9); else put(g, SLIVER(), x, y); glint(g, x - 3, y - 2, wink(q.T, 1.6, 0.2)); if (t > 2.2 && t < 2.5) glint(g, x, y, 1.6); }
    const s = u > 0.6 ? ease((u - 0.6) / 0.6) * (v >= 0 ? 1 - cl(v / 0.4) : 1) : 0;
    if (s > 0) { const X = 250, Y = 104; for (let i = 0; i < 24; i++) { const z = i / 24; alpha(g, 0.1 * s, () => rr(g, lerp(MX - 4, X - 34, z), lerp(MY - 4, Y + 24, z), 8 + z * 58, 3, '#d0e0ff')); } const c = pane(Math.max(0, u - 0.6)); alpha(g, s, () => put(g, c, X, Y + R0((1 - s) * 14), 1, 76 * (0.5 + s * 0.5), 56 * (0.5 + s * 0.5))); }
    if (v > 0.4) { const z = ease((v - 0.5) / 0.5), Y = lerp(MY - 2, q.hy - 1, ease((v - 1.2) / 0.4)), X = lerp(MX, q.hx + 1, ease((v - 1.2) / 0.4)); if (z < 1) { put(g, SLIVER(), X, Y + 2); rr(g, X - 11, lerp(Y - 18, Y - 3, z), 22, 6, '#1c1838'); rr(g, X - 10, lerp(Y - 17, Y - 2, z), 20, 4, '#5c5498'); rr(g, X - 10, lerp(Y - 17, Y - 2, z), 20, 1, '#8c84c8'); } else put(g, wrap('robe', ['#8880c4', '#544c8c', '#342e60', '#14102c']), X, Y); }
  });

  // ---------- 鍾晚：雷鵬胸口的火，自己飄進燈罩 ----------
  const bolt = (g, x, y, s, T, a = 1) => { const f = R0(T * 12); alpha(g, a, () => { for (let j = 0; j < 12 * s; j++) { const z = j / (12 * s), w = R0((z < 0.35 ? z / 0.35 : 1 - ((z - 0.35) / 0.65) ** 1.6) * 4.6 * s + (H(f, j, 77) - 0.5)), X = x + sin(T * 6 + z * 4) * (1 - z) * 2; if (w < 0) continue; const Y = y - 7 * s + j; rr(g, X - w, Y, w * 2 + 1, 1, '#3c78f0'); if (w > 1) rr(g, X - w + 1, Y, w * 2 - 1, 1, '#90d0ff'); if (w > 2 && z > 0.4) rr(g, X - w + 2, Y, w * 2 - 3, 1, '#ffffff'); } }); };
  const SHADE = (on) => pic('lampshade' + on, ['....ooo....', '..ooaaaoo..', '.oWWaaabbo.', 'oWWwwwwwbbo', 'oWwwwwwwwbo', 'oWwwwwwwwbo', 'oWWwwwwwbbo', '.oWWwwwbbo.', '..oaaaaao..', '...ooooo...'], on ? { o: '#2c4c8c', a: '#d8b050', W: '#ffffff', w: '#c8ecff', b: '#7cc0ff' } : { o: '#3c3020', a: '#c89840', W: '#fffaf0', w: '#e8dcc8', b: '#b8a890' });
  scene('thunder', 'zhongwan', [/^九天雷鵬摔在白玉階上/, /^鍾晚解下隨身的小燈，拿掉燈罩/, /^她兩隻手捧著燈罩，腳步放得/], [[0, 1.6, 190, {}], [1, 0, 207, { sit: 1 }], [2, 0.3, 207, {}], [2, 0.7, 146, { v: 22 }]], (g, q) => {
    const t = q.s(0), u = q.r(1), v = q.r(2), k = cl(t / 0.4), b = t - 0.4, X = 248, dim = ease((t - 0.6) / 1.4), dy = k < 1 ? -110 * (1 - k * k) : 24 - Math.abs(sin(cl(b / 0.35) * PI)) * 6; if (k >= 1) jolt(q, 0, 0.35);
    q.foe('thunderroc', { x: X, pose: 'hurt', dy, free: k < 1, tint: dim > 0 ? ['#0a0a1c', R0(dim * 5) / 10] : null, sh: 0.8 * k }); if (b > 0 && b < 0.6) for (let i = 0; i < 18; i++) alpha(g, 1 - b * 1.6, () => rr(g, X + (i - 8.5) * (5 + b * 12), 166 - H(i, 1, 47) * b * 34, 4, 3, i & 1 ? '#e8ecf8' : '#b8c0d8'));
    if (t > 0.4 && t < 2.2) for (let i = 0; i < 4; i++) if (H(R0(t * 14), i, 48) > 0.35 + (t - 0.4) * 0.4) { let x = X - 30 + H(i, R0(t * 14), 49) * 66, y = 128 + H(i, 2, 49) * 16; for (let j = 0; j < 4; j++) { const nx = x + (j & 1 ? -5 : 6), ny = y + 5; line(g, x, y, nx, ny, j & 1 ? '#a0c8ff' : '#ffffff'); x = nx; y = ny; } }
    const FX = X - 7, FY = 156, go = ease((u - 1.7) / 0.9), wob = u > 0.7 && u < 1.7 ? sin((u - 0.7) * PI * 4) * 4 : 0, lx = q.hx + 2, ly = q.hy - 2;
    if (u > 0.15) { const on = u > 2.5 ? 1 : 0; if (v < 0) { rr(g, q.cx - 16, 163, 9, 4, '#3c3020'); rr(g, q.cx - 15, 163, 7, 2, '#c89840'); rr(g, q.cx - 13, 160, 3, 3, '#e8dcc8'); } if (on) { const p = 0.9 + 0.1 * sin(q.T * 4); halo(g, lx, ly, 22, '#80c0ff', 0.16 * p); halo(g, lx, ly, 10, '#e0f4ff', 0.2 * p); } put(g, SHADE(on), lx, ly); if (on) bolt(g, lx, ly + 1, 0.5, q.T); if (v >= 0) { rr(g, lx - 6, ly + 4, 3, 3, '#f6e0d0'); rr(g, lx + 4, ly + 4, 3, 3, '#f6e0d0'); alpha(g, 0.2, () => { rr(g, q.cx - 20, 168, 40, 1, '#a8d8ff'); rr(g, q.cx - 26, 169, 52, 2, '#a8d8ff'); rr(g, q.cx - 18, 171, 36, 1, '#a8d8ff'); }); } }
    if (t > 0.6 && go < 1) { const x = lerp(FX, lx, go) + wob, y = lerp(FY, ly, go) - sin(go * PI) * 20; halo(g, x, y, 20, '#70b0ff', 0.18 * cl((t - 0.6) * 2)); bolt(g, x, y, lerp(1.1, 0.6, go), q.T, cl((t - 0.6) * 2)); }
  });

  // ---------- 血手廚魔：把玄鐵傀儡的鐵皮一片一片剝下來 ----------
  const CLEAVER = () => pic('cleaver2', ['.oooooooooo.', 'oWWWWWWbbkdo', 'oWbbbbbbbbdo', 'oWbbbbbbbddo', 'oWbbbbbbbddo', 'oWbbbbbbbddo', 'oWbbbbbbbddo', 'oWWbbbbbbddo', '.oooooooddo.', '.......oyyo.', '.......oKKo.', '.......oKKo.'], { o: '#10121a', W: '#f4f8ff', b: '#a8b4c8', d: '#6c7890', k: '#10121a', y: '#d0a048', K: '#6c4424' });
  const PLATE = () => pic('ironplate', ['.oooooooo.', 'oWwwbbbbdo', 'owkbbbbkdo', 'obbbbbbddo', 'obbbbbdddo', 'obkbbbdkdo', '.oooooooo.'], { o: '#0c0e14', W: '#aab4c8', w: '#7c869c', b: '#4c5468', d: '#30364a', k: '#161a24' });
  const PEEL = [[0.3, 0.2, 0.72, 0.36, 236, 118], [0.28, 0.36, 0.82, 0.55, 238, 132], [0.28, 0.55, 0.78, 0.7, 238, 146], [0.14, 0.1, 0.3, 1, 214, 140], [0.28, 0.7, 0.74, 1, 238, 158]];
  scene('ironskin', 'xueshou', [/^玄鐵傀儡跪倒在地上，關節裡的齒輪還在空轉/, /^他掂了掂那塊玄鐵/], [[0, 1.1, 204, { sit: 1 }], [1, 0, 196, {}]], (g, q) => {
    const t = q.s(0), u = q.r(1), sink = R0(22 * ease((t - 0.1) / 0.6)) + (t > 0.7 && t < 0.85 ? 1 : 0), X = 242; if (t > 0.65) jolt(q, 0, 0.16); q.foe('puppet', { x: X, sink, pose: t < 0.4 ? 'idle' : 'hurt' });
    for (const [i, c] of PEEL.entries()) { const a = t - 3.1 - i * 0.55; if (a < 0) continue; q.foe('puppet', { x: X, sink, only: c, tint: ['#b07840', 0.62], sh: 0 }); const z = cl(a / 0.4), [x, y] = toss(z, c[4] + 4, c[5] + 12, 222 + (i % 2) * 7, 169 - i * 2, 14); if (!(u > 0.1 && i === 4)) { if (z < 1) spin(g, PLATE(), x, y, a * 12); else put(g, PLATE(), x, y); } if (a < 0.12) glint(g, c[4], c[5] + 10, 1.3, '#fff0c0'); }
    for (const [x, y, d] of [[X + 21, 126 + sink, 1], [X - 15, 140 + sink, -1], [X + 8, 143 + sink, -1]]) { const sp = Math.max(0, 1 - t / 14); gear(g, x, y, 3, q.T * 5 * d * sp, ['#e0b860', '#a07830', '#64481c', '#1c1008']); }   // 關節裡的齒輪還在空轉
    if (t > 2.8 && u < 0 && t < 5.9) { const a = ((t - 2.8) / 0.55) % 1, x = q.cx + 14 + a * 5, y = 146 - a * 4; line(g, q.hx, q.hy, x, y, '#0c0e14', 4); line(g, q.hx, q.hy, x, y, '#c8d0e0', 2); rr(g, q.hx - 2, q.hy - 1, 4, 4, '#b23428'); }
    if (u >= 0) { const hit = u - 1.5, up = u < 1.3 ? -Math.abs(sin(u * 5)) * 5 : 0, near = ease((u - 1.3) / 0.18) * (hit > 0.1 ? 1 - ease((hit - 0.1) / 0.4) * 0.7 : 1), px = lerp(q.cx + 13, q.cx + 5, near), py = q.hy - 3 + up; line(g, q.cx - 9, q.hy + 3, q.cx - 9, q.hy - 2, '#5c3820', 3); put(g, CLEAVER(), q.cx - 9, q.hy - 8); rr(g, q.cx - 11, q.hy + 1, 4, 4, '#b23428'); put(g, PLATE(), px, py); rr(g, px + 1, py + 2, 4, 4, '#b23428'); if (hit > 0 && hit < 0.16) { glint(g, q.cx - 1, q.hy - 8, 2, '#ffffff'); for (let i = 0; i < 6; i++) rr(g, q.cx - 1 + cos(i) * 9 * hit * 8, q.hy - 8 + sin(i) * 7 * hit * 8, 2, 1, '#ffe080'); } for (let i = 0; i < 3; i++) { const z = (hit - i * 0.25) / 1.2; if (z > 0 && z < 1) ring(g, q.cx - 1, q.hy - 9, 5 + z * 30, '#dce8ff', 0.55 * (1 - z)); } }
  });

  // ---------- 聲音 ----------
  // [s 從那一段的句子出來算起／r 從夥伴走到定位算起, 第幾段, 過幾秒, 聲音, 大小]；聲音做在 audio-03 的 [v246saysnd]
  const SND = {
    peach: [['s', 0, 0, 'st_treedown'], ['r', 1, 0.85, 'st_snap'], ['r', 1, 1.5, 'st_knot', 0.7]],
    mane: [['s', 0, 0.05, 'st_bodydown', 0.8], ['s', 0, 0.7, 'st_fireout'], ['r', 1, 0.45, 'st_slice'], ['r', 1, 1.35, 'st_knot']],
    nest: [['s', 0, 2.15, 'st_featherfall'], ['r', 2, 0.5, 'st_icewince']],
    hare: [['s', 0, 0, 'st_collapse', 0.8], ['s', 0, 0.5, 'st_starlight'], ['r', 1, 0.2, 'st_rub', 0.6], ['r', 1, 1.9, 'prop_cloth', 0.7]],
    blade: [['s', 2, 0.6, 'vanish', 0.5], ['r', 2, 0.1, 'st_picks']],
    carp: [['s', 0, 0.75, 'st_fishturn'], ['s', 1, 0.2, 'st_wade'], ['r', 1, 1.5, 'st_wade', 0.5], ['r', 1, 2.2, 'st_tug']],
    dogknife: [['s', 0, 0, 'st_bodydown'], ['r', 3, 0.5, 'st_knifeout'], ['r', 3, 1.5, 'st_rub', 0.7]],
    gears: [['s', 0, 0.1, 'st_gearidle'], ['s', 0, 2, 'st_lump'], ['r', 1, 0.7, 'st_scratch', 0.5], ['r', 2, 0.1, 'st_gearsack', 0.7], ['r', 2, 1.3, 'st_gearsack']],
    ledger: [['s', 0, 0, 'st_bodydown', 0.6], ['s', 0, 0.45, 'st_crystalsplit'], ['r', 2, 0.4, 'st_rub', 0.7]],
    redcord: [['s', 1, 1.2, 'prop_cloth', 0.9]],
    tooth: [['s', 0, 0, 'st_bodydown', 0.8], ['r', 1, 0.5, 'st_toothpull'], ['r', 1, 3, 'st_rub', 0.6]],
    pail: [['s', 0, 0.1, 'st_fishturn', 0.7], ['r', 1, 0.9, 'st_wade', 0.4], ['r', 2, 0.5, 'st_fishpail'], ['r', 2, 2, 'prop_cloth', 0.8]],
    slips: [['s', 1, 1.1, 'prop_wood', 0.6], ['r', 2, 1.2, 'st_rub', 0.6]],
    wolfhair: [['s', 0, 0, 'st_bodydown', 0.8], ['s', 0, 0.6, 'st_yelp'], ['r', 2, 0.1, 'prop_cloth', 0.5]],
    banner: [['s', 0, 0.35, 'kneel_down', 1.2], ['r', 1, 0.5, 'st_flagfall']],
    stardust: [['s', 0, 0.48, 'st_bodydown', 0.6], ['s', 0, 0.9, 'st_sandpour', 0.7], ['r', 1, 0.6, 'st_sandpour'], ['r', 1, 2.9, 'prop_cloth', 0.8]],
    tailgut: [['s', 0, 0.5, 'st_tailsnap'], ['r', 1, 0.6, 'st_tug', 0.7]],
    veil: [['s', 0, 0.4, 'st_veil'], ['r', 1, 0, 'st_veil', 1.2]],
    herb: [['s', 0, 0.3, 'st_bodydown', 0.8], ['r', 1, 0.6, 'st_handdig', 0.7], ['r', 2, 0.3, 'st_handdig'], ['r', 2, 1.5, 'st_snap', 0.7]],
    capslice: [['s', 0, 0.3, 'st_bodydown'], ['r', 1, 0.05, 'st_sutra'], ['r', 1, 2, 'st_capcut']],
    hive: [['s', 0, 1.1, 'st_featherfall', 0.9], ['r', 2, 1, 'st_slab']],
    pole: [['s', 0, 0.2, 'st_fireout'], ['s', 0, 2, 'st_gust'], ['r', 2, 0.45, 'st_poleout']],
    copper: [['s', 0, 0, 'st_bodydown', 0.7], ['s', 0, 0.35, 'st_nest'], ['r', 1, 1.6, 'st_lump'], ['r', 1, 2.75, 'st_lump'], ['r', 2, 0.4, 'st_knot']],
    scales: [['s', 0, 0.35, 'st_fishturn', 0.6], ['s', 0, 1.2, 'st_scales'], ['r', 1, 0.95, 'st_plucks']],
    lampoil: [['s', 0, 0.35, 'st_fishturn', 0.6], ['r', 1, 0.6, 'st_oildrip'], ['r', 2, 0.1, 'st_cork']],
    mirrors: [['r', 1, 0.5, 'st_shard'], ['r', 1, 1.45, 'st_shard'], ['r', 1, 2.4, 'st_shard'], ['r', 1, 3.35, 'st_shard'], ['r', 2, 0.1, 'st_shardwrap']],
    pearl: [['s', 0, 0.1, 'st_ghostfar'], ['s', 0, 1.35, 'st_ting', 0.4], ['r', 1, 1.1, 'prop_cloth', 0.8]],
    snowday: [['s', 0, 2.2, 'st_sliver'], ['r', 1, 0.6, 'st_gust', 0.4], ['r', 2, 0.5, 'st_knot', 0.8]],
    thunder: [['s', 0, 0.4, 'st_rocdown'], ['r', 1, 0.15, 'prop_wood', 0.4], ['r', 1, 1.7, 'st_flamein']],
    ironskin: [['s', 0, 0.6, 'st_armordown', 0.7], ['s', 0, 1, 'st_gearidle'], ...[0, 1, 2, 3, 4].map((i) => ['s', 0, 3.05 + i * 0.55, 'st_pry']), ['r', 1, 1.5, 'st_ting']],
  };
  Object.keys(SND).forEach((k) => { E[k].snd = SND[k]; });
})();
