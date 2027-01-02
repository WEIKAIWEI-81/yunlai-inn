// 畫面第 8 包：art-07.js 超過 600 KB 以後，新的畫面段落從這一包開始放（2026-12-19 起）。
// 每一段開頭有「// ===== [段名] 用途 =====」，可以直接搜尋 [段名]，或用 node tools/where.js --section 段名。
// 這一包有：v156away、v156place、v157camel

;
// ===== [v156away] 客棧劇情演到客棧外面的兩個地方：鎮外的沈家老屋、亂葬崗的小墳，加上劈柴的動作 =====
// 用途：2026-12-19 使用者要求沈硯回老家、玄塵回亂葬崗上墳，要到那個地方演，不是走出店門以後對著空的大堂說話
// - Stage140（art-07）多兩個場景 sh_home（沈家老屋）、xuan_grave（亂葬崗）。跟桃溪村內一樣是一整張圖：
//   背景照劇情的時辰挑白天或夜裡（Village141.paint 登記畫法），人物從左右兩邊走進走出。
// - 站位寫在 Stage140.SPOT.sh_home、Stage140.SPOT.xuan_grave；演出表在 ui-06 的 PLAY140（找「沈家老屋」「亂葬崗」）。
// - Life32.ACTS.chop：劈柴。舉起斧頭劈下去，木墩上的柴裂成兩半，木屑往兩邊飛。演出表寫 ['practice', 誰, 'chop']。
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined') return;
  const R0 = Math.round;
  const P = () => (typeof window !== 'undefined' ? window.BG43 : null);
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const sh = (c, t) => P().shade(c, t);

  // ---------- 劈柴 ----------
  const ease = (u) => u * u * (3 - 2 * u);
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const kf = (keys, k) => {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= k) i++;
    const A = keys[i][1], nx = keys[i + 1];
    if (!nx) return Object.assign({}, A);
    const u = ease(Math.max(0, Math.min(1, (k - keys[i][0]) / Math.max(1e-5, nx[0] - keys[i][0])))), B = nx[1], o = {};
    for (const key in A) o[key] = typeof A[key] === 'number' && typeof B[key] === 'number' ? A[key] + (B[key] - A[key]) * u : A[key];
    return o;
  };
  if (typeof Life32 !== 'undefined' && Life32.ACTS && !Life32.ACTS.chop) {
    Life32.ACTS.chop = {
      P: 1.4,
      // 斧頭先垂在身前，舉過頭，0.56 一口氣劈到木墩上，停一下再收回來
      keys: [[0, { ang: 40, ha: 4, hb: -8 }], [0.46, { ang: -120, ha: 3, hb: -11 }], [0.56, { ang: 45, ha: 6, hb: -7 }], [0.8, { ang: 45, ha: 6, hb: -7 }], [1, { ang: 40, ha: 4, hb: -8 }]],
      body(k) { const o = kf(this.keys, k); o.hide = 'R'; o.ly = k > 0.54 && k < 0.72 ? 1 : 0; o.lx = o.ly; return o; },
      front(d) {
        const k = d.k, p = d.p, R = Math.round;
        // 木墩
        d.f('#5a3a1e', 6, -3, 8, 3); d.f('#8a6238', 6, -3, 8, 1); d.f('#3a2410', 6, -1, 8, 1); d.f('#6e4a28', 9, -2, 1, 1);
        // 木墩上的柴：劈下去以前是一整段，劈下去以後裂成兩半往兩邊倒
        if (k < 0.56) { d.f('#b88a50', 8, -7, 4, 4); d.f('#e0c08a', 8, -7, 4, 1); d.f('#8a6034', 9, -6, 1, 3); }
        else {
          const u = seg(k, 0.56, 0.66), s = R(u * 2);
          d.f('#b88a50', 7 - s, -6 + R(u), 2, 3); d.f('#e0c08a', 8 - s, -6 + R(u), 1, 3);
          d.f('#b88a50', 11 + s, -6 + R(u), 2, 3); d.f('#e0c08a', 11 + s, -6 + R(u), 1, 3);
        }
        // 斧柄和斧頭
        const [ha, hb] = d.arm('R', R(p.ha), R(p.hb));
        const r = p.ang * Math.PI / 180, L = 6, ea = R(ha + Math.cos(r) * L), eb = R(hb + Math.sin(r) * L);
        d.ln('#8a5a2a', ha, hb, ea, eb);
        const nx = R(Math.cos(r + Math.PI / 2) * 2), ny = R(Math.sin(r + Math.PI / 2) * 2);
        d.u('#5a5a62', ea - 1, eb - 1, 2, 2); d.u('#5a5a62', ea + nx - 1, eb + ny - 1, 2, 2); d.u('#c8ccd4', ea + nx, eb + ny);
        d.u(d.skin, ha, hb);
        // 木屑
        if (k > 0.56 && k < 0.86) {
          const u = seg(k, 0.56, 0.86);
          d.al(1 - u * 0.6);
          [[-3, -4], [3, -5], [5, -2], [-4, -2], [1, -6]].forEach(([vx, vy], i) => d.f(i % 2 ? '#e0c08a' : '#a87a48', R(10 + vx * u * 1.8), R(-6 + vy * u * 1.6 + 9 * u * u)));
          d.al(1);
        }
      },
    };
  }

  // ---------- 共用：天空、遠山 ----------
  const sky = (g, R, day, warm) => {
    const B = P();
    if (day) {
      B.ditherGrad(g, 0, 104, warm ? ['#7a9cc0', '#9ab6d0', '#c4d2d8', '#e2e0cc'] : ['#5c94cc', '#80b6e0', '#b8d8ea', '#e4e8d6']);
      B.ditherGlow(g, 270, 22, 22, '#fff4c8', 0.42);
      BGX.disc(g, 270, 22, 7, '#fff9de');
      B.cloud(g, 24, 18, 56, 11, '#ffffff', '#edf4fa', '#c8d8e6');
      B.cloud(g, 168, 30, 44, 9, '#fffdf4', '#f0ece0', '#d0d8e2');
    } else {
      B.ditherGrad(g, 0, 104, ['#090d24', '#121a38', '#1c2a4a', '#2a3c5a']);
      B.stars(g, R, 52, 70, '#d0d8ff', '#ffe4a8');
      B.moon(g, 262, 24, 8, '#f8f2dc', '#f0e4c0', '#1c2440');
    }
  };
  // 精細飛簷翹角瓦屋頂：帶層次瓦壟高光、上揚翼角、吻獸、簷口瓦當與簷下椽頭陰影
  const roof = (g, x0, x1, y0, y1, spread, C, R, worn, gold) => {
    const H = Math.max(1, y1 - y0);
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / H, curve = Math.pow(t, 1.35);
      const a = R0(x0 - spread * curve), b = R0(x1 + spread * curve);
      const rowCol = y < y0 + 2 ? C.hi : (y - y0) % 4 === 3 ? C.lo : C.tile;
      rr(g, a, y, b - a, 1, rowCol);
      for (let x = a + 2 + ((y - y0) >> 2) % 2 * 2; x < b - 1; x += 4) {
        rr(g, x, y, 1, 1, C.lo);
        if (x + 1 < b - 1 && (y - y0) % 4 === 1) rr(g, x + 1, y, 1, 1, C.hi);
      }
    }
    if (worn) for (let i = 0; i < worn; i++) { const t = 0.25 + R() * 0.6, y = R0(y0 + t * H), a = x0 - spread * Math.pow(t, 1.35), x = R0(a + 6 + R() * Math.max(4, x1 - x0 + spread * 2 * t - 16)); rr(g, x, y, 3, 2, C.gap); rr(g, x, y + 2, 3, 1, C.hi); }
    // 正脊與垂脊吻獸
    rr(g, x0 - 4, y0 - 3, x1 - x0 + 8, 3, C.ridge);
    rr(g, x0 - 4, y0 - 3, x1 - x0 + 8, 1, gold ? '#e8c058' : sh(C.ridge, 0.28));
    rr(g, x0 - 7, y0 - 6, 3, 4, C.ridge); rr(g, x0 - 7, y0 - 6, 2, 1, gold ? '#e8c058' : C.hi);
    rr(g, x1 + 4, y0 - 6, 3, 4, C.ridge); rr(g, x1 + 5, y0 - 6, 2, 1, gold ? '#e8c058' : C.hi);
    // 簷口飛翹翼角、滴水瓦當與簷下椽頭陰影
    const a = x0 - spread, b = x1 + spread;
    rr(g, a - 4, y1 - 3, 5, 3, C.tile); rr(g, a - 6, y1 - 5, 3, 2, gold ? '#e8c058' : C.hi);
    rr(g, b - 1, y1 - 3, 5, 3, C.tile); rr(g, b + 3, y1 - 5, 3, 2, gold ? '#e8c058' : C.hi);
    rr(g, a - 2, y1, b - a + 4, 2, C.lo);
    for (let x = a; x < b; x += 4) { rr(g, x, y1 + 2, 2, 1, C.lo); rr(g, x + 2, y1 + 2, 1, 1, 'rgba(0,0,0,0.35)'); }
  };
  // 精細古樹：彎曲樹皮樹幹＋外露樹根＋分枝＋多層點畫葉簇（徹底取代生硬圓球）
  const fineTree = (g, R, x, base, h, o) => {
    o = o || {};
    const B = P(), tr = o.trunk || '#4a3020', trLo = sh(tr, -0.32), lf = o.leaf || '#2e6a3a', lfHi = o.hi || sh(lf, 0.34), lfLo = o.lo || sh(lf, -0.36);
    const topY = base - Math.round(h * 0.56), rad = Math.round(h * 0.36), pal = [sh(lfLo, -0.12), lfLo, lf, lfHi, sh(lfHi, 0.3)];
    const q = (a) => a.map(([dx, dy, w, k]) => [x + dx * rad, topY + dy * rad, w * rad, k * rad]);
    B.foliage(g, q([[-0.5, -0.5, 0.7, 0.36], [0.5, -0.56, 0.72, 0.38], [0, -0.86, 0.74, 0.36]]), pal.map((c) => sh(c, -0.16)), R0(x));
    B.limb(g, [[x - 3, base + 1], [x + 1, base - h * 0.2], [x + 3, base - h * 0.42], [x - 1, topY - rad * 0.4]], Math.max(5, h * 0.12), 3, tr);
    B.limb(g, [[x + 4, base + 1], [x + 1, base - h * 0.14]], 4, 2, tr); for (const d of [-1, 1]) B.limb(g, [[x + 1, topY + 8], [x + d * rad * 0.4, topY - 4], [x + d * rad * 0.8, topY - rad * 0.4]], 4, 1, tr);
    B.foliage(g, q([[-0.84, -0.22, 0.56, 0.3], [0.86, -0.2, 0.56, 0.3], [-0.34, -0.5, 0.68, 0.34], [0.4, -0.46, 0.66, 0.34], [0.02, -0.16, 0.56, 0.26]]), pal, R0(x) + 3);
    if (o.roots) {
      for (let i = 0; i < 7; i++) { const rx = x - rad * 0.6 + R() * rad * 1.2; BGX.line(g, rx, topY + 4, rx + (R() - 0.5) * 3, base - 4 + R() * 4, trLo); }
    }
    if (o.blossom) {
      for (let i = 0; i < 28; i++) rr(g, x + (R() - 0.5) * rad * 1.9, topY - rad * 0.9 + R() * rad * 1.1, 2, 1, i % 2 ? '#fff0f6' : '#ffd0e2');
    }
  };
  // 精細蒼松：微彎紅褐松幹＋伸展枝椏＋分層松針葉簇（取代僵硬橫條三角形）
  const finePine = (g, R, x, base, h, day, tilt) => {
    const tr = day ? '#5a3a26' : '#1e1410', trHi = sh(tr, 0.25);
    const lo = day ? '#18382a' : '#081412', mid = day ? '#285840' : '#10241e', hi = day ? '#3e7a56' : '#1c3a30';
    const lean = tilt || 0;
    for (let k = 0; k < h * 0.72; k++) {
      const t = k / h, w = Math.max(2, R0(3.5 - t * 2));
      const cx = R0(x + Math.sin(t * 4 + x) * 1.5 + k * lean);
      rr(g, cx - (w >> 1), base - k, w, 1, tr);
      if (w >= 3) rr(g, cx - (w >> 1), base - k, 1, 1, trHi);
    }
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const u = i / (tiers - 1), ty = R0(base - h * (0.28 + u * 0.68));
      const cx = R0(x + (base - ty) * lean);
      const bw = R0(h * (0.34 - u * 0.16));
      for (let bx = -bw; bx <= bw; bx += 4) {
        const drop = R0(Math.abs(bx) * 0.22), pr = Math.max(3, R0(5 - u * 1.5 + (R() - 0.5) * 2));
        BGX.disc(g, cx + bx, ty + drop + 1, pr, lo);
        BGX.disc(g, cx + bx, ty + drop, Math.max(2, pr - 1), mid);
        if (bx <= 2 || u > 0.5) rr(g, cx + bx - 1, ty + drop - pr + 1, 3, 1, hi);
      }
    }
  };
  // 格子窗：白天是糊的紙，夜裡透出燈光，加窗台與木框陰影
  const lattice = (g, x, y, w, h, wood, paper) => {
    rr(g, x - 2, y - 2, w + 4, h + 4, sh(wood, -0.25));
    rr(g, x - 1, y - 1, w + 2, h + 2, wood); rr(g, x, y, w, h, paper);
    for (let i = x + 3; i < x + w - 1; i += 4) rr(g, i, y, 1, h, wood);
    for (let j = y + 3; j < y + h - 1; j += 4) rr(g, x, j, w, 1, wood);
    rr(g, x - 2, y + h + 1, w + 4, 2, sh(wood, 0.18));
  };

  // ============================================================
  //  一、鎮外的沈家老屋：正屋、茅草頂的灶間，門開著看得到桌上的三副碗筷（樹、田、菜園跟著季節，冬天積雪）
  // ============================================================
  // 遠山和梯田：一圈一圈的田埂，春天放了水、夏天綠、秋天黃、冬天蓋雪
  const terraces = (q, R, ss, sn) => {
    const B = P(); B.peaks(q, R, 104, 40, sn ? '#9aaabc' : '#7e9e92', { lit: sn ? '#ccd6e0' : '#a4c0aa', dark: sn ? '#8294a8' : '#5e8074', mist: '#e8eade', mistH: 18, mistA: 0.55, count: 4, snow: sn ? sn[4] : null });
    const F = sn ? [sn[2], sn[3], sn[4]] : [['#8ab4c4', '#a8ccd6', '#c8e0e4'], ['#4e8a44', '#64a050', '#82b862'], ['#b8943c', '#d0ac4c', '#e8c868']][ss] || ['#4e8a44', '#64a050', '#82b862'], bank = sn ? '#7e8ea4' : ss === 2 ? '#7a6436' : '#4a6e3a', bankHi = sn ? sn[4] : ss === 2 ? '#a88a48' : '#7aa050';
    for (let x = 0; x < 320; x++) { const top = 93 + Math.sin(x * 0.021 + 0.6) * 6 + (B.vnoise(x * 0.05, 1, 4) - 0.5) * 6, warp = B.vnoise(x * 0.024, 2, 9) * 11 + Math.sin(x * 0.05) * 1.6; for (let y = R0(top); y < 132; y++) { const v = (y - top) * 0.9 + warp, n = 3.4 + (y - 92) * 0.07, k = Math.floor(v / n), f = v - k * n; rr(q, x, y, 1, 1, f < 1 ? bankHi : f < 2 ? bank : ss === 0 && !sn && B.hash(x >> 1, k, 5) > 0.72 && f > 2.4 ? '#5e9a50' : B.pick(F, 0.5 + (B.vnoise(x * 0.06, k, 6) - 0.5) * 0.7 + (!sn && ss && x % 3 === 0 ? -0.2 : 0), x, y)); } }
    B.foliage(q, [[8, 100, 9, 6], [22, 98, 8, 6], [84, 97, 7, 5], [206, 95, 8, 6], [218, 97, 10, 7]], sn ? ['#64747c', '#8898a2', '#b0bec8', '#d4dfe8', '#f2f6fa'] : ss === 2 ? ['#54502e', '#786c38', '#9c8a42', '#beaa58', '#dcca80'] : ['#2e5240', '#3e6e48', '#568a56', '#78aa68', '#a2c886'], 8);
  };
  // 竹林：後面一片深的，前面一竿一竿看得到竹節，竹葉像水墨畫的「介」字往下垂
  const bambooGrove = (q, x0, x1, base, top, sn) => {
    const B = P(), D = sn ? ['#1e3a30', '#2a4a38', '#3a5c44', '#4e7252'] : ['#163c30', '#205040', '#2e664a', '#3e7c50'], G = sn ? ['#3e6a4a', '#6a9468', '#dce8f0'] : ['#3c8048', '#62a454', '#a2d27c'];
    for (let x = x0 - 6; x < x1; x++) { const t = top + 17 + (B.vnoise(x * 0.09, 1, 31) - 0.5) * 12 + (B.hash(x, 2, 31) - 0.5) * 3; for (let y = R0(t); y < base; y++) rr(q, x, y, 1, 1, B.pick(D, 0.52 + (B.vnoise(x * 0.5, y * 0.07, 32) - 0.5) * 0.8 - (y - top) / (base - top) * 0.24 + (y < t + 3 ? 0.24 : 0), x, y)); }
    const leaf = (x, y, k, s) => { for (const [vx, L] of [[-1.25, 5], [-0.45, 5], [0.4, 5], [1.2, 6]]) for (let m = 1; m <= L; m++) rr(q, x + vx * m, y + m * 0.72, m < L ? 2 : 1, 1, G[Math.min(2, k + (m > 3 ? 1 : 0) - (vx > 0 && s ? 1 : 0))] || G[0]); };
    const n = Math.round((x1 - x0) / 8), pts = [];
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.2 + B.hash(i, 3, 33) * 0.6) * (x1 - x0) / n, h = (base - top) * (0.82 + B.hash(i, 4, 33) * 0.24), lean = (B.hash(i, 5, 33) - 0.42) * 18, c = i % 3 ? '#86b45a' : '#5e9450'; for (let k = 0; k < h; k++) { const u = k / h, X = R0(x + lean * u * u * u), Y = base - k, e = (k + i * 3) % 9; rr(q, X, Y, 2, 1, e === 0 ? sh(c, 0.42) : e === 1 ? sh(c, -0.5) : c); if (e > 1) rr(q, X + 1, Y, 1, 1, sh(c, -0.3)); if (u > 0.3 && e === 0 && B.hash(i, k, 34) > 0.24 + (1 - u) * 0.3) pts.push([X + (k & 1 ? 2 : -1), Y, i + k]); } pts.push([x + lean, base - h, i], [x + lean - 3, base - h + 5, i + 1]); }
    for (const [X, Y, i] of pts) leaf(X, Y, i % 3 === 0 ? 0 : 1, i & 1);
    if (sn) B.snowOn(q, sn, { x0: x0 - 6, x1: 320, y1: base - 20, d: 4, seed: 9 });
  };
  // 正屋：灰泥剝落露出土磚的老瓦房，門開著，桌上擺三副碗筷
  const shenMain = (q, day, sn) => {
    const B = P(), wd = '#6a4a30', x0 = 92, x1 = 212, T = 140;
    B.townHouse(q, x0, x1, T, { low: 43, up: 0, rf: 28, wall: '#d6c4a0', beam: wd, tile: '#5c606c', stone: '#8c867a', snow: sn, seed: 7, bays: 3, foot: 6, brick: '#b08058', inset: 14, curl: 4, moss: sn ? null : '#6a7e48', lower: (g, e, y0) => {
      B.lattice(g, e[0] + 11, y0 + 13, 19, 13, { c: wd, paper: '#dccfa8' }); B.lattice(g, e[2] + 11, y0 + 13, 19, 13, { c: wd, paper: '#dccfa8' }); if (day) { rr(g, e[0] + 16, y0 + 18, 3, 3, '#9a8c6c'); rr(g, e[2] + 23, y0 + 21, 3, 2, '#9a8c6c'); }   // 窗紙破了洞，補過一塊
      B.doors(g, 139, 111, 26, 29, '#7c5636', { open: 1, seed: 6, ring: '#c89a48', inner: day ? ['#1e1410', '#2e1f16', '#40301f', '#54402a'] : ['#8a4a24', '#b8703a', '#e0a050', '#f8cc80'] });
      // 屋裡：牆上一幅字畫、八仙桌、三副碗筷（大小一樣，都擺得好好的）
      rr(g, 147, 113, 10, 9, day ? '#8a765a' : '#d8a868'); rr(g, 148, 114, 8, 7, day ? '#b0a084' : '#f4dca8'); for (const [dx, h] of [[2, 4], [4, 5], [6, 3]]) rr(g, 147 + dx, 115, 1, h, '#5a4636');
      rr(g, 144, 126, 16, 2, day ? '#8a5e3a' : '#a86a38'); rr(g, 144, 126, 16, 1, day ? '#b88a5c' : '#f0b870'); rr(g, 144, 128, 16, 1, '#2a1810'); for (const x of [145, 158]) rr(g, x, 129, 1, 9, day ? '#6a4628' : '#7a4a26');
      for (const x of [145, 150, 155]) { rr(g, x, 124, 4, 1, '#f4f0e4'); rr(g, x + 1, 125, 2, 1, '#b0b8c0'); rr(g, x, 123, 4, 1, '#c8885a'); }
      rr(g, 138, 138, 28, 2, '#4e3422'); rr(g, 138, 138, 28, 1, '#8a6240');   // 門檻
      for (const [x, cut] of [[e[1] - 2, 0], [e[2], 1]]) { rr(g, x, y0 + 12, 4, 22 - cut * 5, '#b86650'); rr(g, x, y0 + 12, 1, 22 - cut * 5, '#d08a72'); for (let y = y0 + 14; y < y0 + 30 - cut * 5; y += 4) rr(g, x + 1, y, 2, 2, '#6a342c'); } rr(g, 143, 105, 18, 4, '#b86650'); rr(g, 143, 105, 18, 1, '#d08a72'); for (let x = 145; x < 160; x += 4) rr(g, x, 106, 2, 2, '#6a342c');   // 褪了色的春聯
    } });
    for (const [x, y] of [[122, 80], [186, 77], [170, 90]]) { rr(q, x, y, 5, 2, '#241c20'); rr(q, x - 1, y + 2, 3, 2, '#7c828e'); }   // 瓦掉了幾片
    // 簷下掛的玉米、蒜頭，右邊三大串辣椒（沈家的人都愛吃辣）
    for (let i = 0; i < 6; i++) { const y = 104 + i * 3; rr(q, 96 + (i & 1) * 2, y, 3, 3, '#e8b438'); rr(q, 96 + (i & 1) * 2, y, 1, 2, '#ffe07c'); rr(q, 98 + (i & 1) * 2, y + 2, 1, 1, '#a87420'); } rr(q, 98, 100, 1, 4, '#8a7a4a'); for (let i = 0; i < 4; i++) { rr(q, 124 - (i & 1), 104 + i * 3, 3, 3, '#f0e8dc'); rr(q, 124 - (i & 1), 105 + i * 3, 1, 1, '#c8a8b8'); }
    [[176, 15], [204, 20], [208, 17]].forEach(([x, n], k) => { rr(q, x + 1, 99, 1, 3, '#8a7a4a'); for (let i = 0; i < n; i++) { const s = (i + k) % 3 - 1; rr(q, x + 1 + s, 102 + i, 2, 1, i % 3 ? '#d03424' : '#8e1c18'); if (i % 4 === 1) rr(q, x + 1 + s, 102 + i, 1, 1, '#ff8a68'); } });
  };
  // 灶間：茅草頂、三面通風，砌一座土灶，後半間堆柴
  const shenKitchen = (q, day, sn) => {
    const B = P(), wd = '#6e4e32', T = 140;
    B.plinth(q, 249, 82, 256, 112, '#8a6e5c', 3); rr(q, 247, 80, 11, 3, sn ? sn[4] : '#a4887a'); rr(q, 247, 82, 11, 1, '#5a463c');
    B.planks(q, 220, 110, 306, T, '#6a5038', { bw: 5, seed: 8, eave: 9, tone: (x) => (x < 266 ? -0.12 : -0.2) }); B.plinth(q, 220, T - 3, 306, T + 1, '#7e786c', 5);
    rr(q, 226, 118, 36, 1, '#a87e52'); rr(q, 226, 119, 36, 1, '#3a2818'); for (const [x, c, w, h] of [[228, '#e8e0d0', 4, 3], [233, '#e8e0d0', 4, 3], [239, '#7a4a34', 5, 5], [246, '#4a6a7a', 4, 4], [252, '#8a5a3a', 6, 5]]) { rr(q, x, 118 - h, w, h, c); rr(q, x, 118 - h, w, 1, sh(c, 0.26)); rr(q, x + w - 1, 118 - h, 1, h, sh(c, -0.3)); }
    // 柴堆：一根一根的圓木頭
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - (r > 4 ? 2 : 0); i++) { const x = 271 + i * 6 + (r & 1) * 3, y = 137 - r * 4.4; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (k * k + j * j < 7) { const d = k * k + j * j; rr(q, x + k, y + j, 1, 1, d > 3 ? (k + j < 0 ? '#9a7048' : '#4e3420') : d === 0 ? '#a87a48' : B.hash(i, r, 4) > 0.5 ? '#dcb47c' : '#c89c64'); } }
    // 土灶：灶面抹了灰泥，一口大鐵鍋蓋著木鍋蓋，灶口有火
    for (let y = 124; y < T; y++) for (let x = 226; x < 258; x++) rr(q, x, y, 1, 1, y < 127 ? B.pick(B.rampOf('#c8a884'), 0.86 - (x - 226) / 70 - (y - 124) * 0.06, x, y) : B.pick(B.rampOf('#ac7e58'), 0.62 - (x - 226) / 80 - (y > T - 3 ? 0.24 : 0) + (B.vnoise(x * 0.24, y * 0.3, 6) - 0.5) * 0.44, x, y)); rr(q, 226, 127, 32, 1, '#6a4a34');
    rr(q, 232, 130, 11, 10, '#5a3c2a'); rr(q, 233, 131, 9, 9, '#140c0a'); rr(q, 234, 135, 7, 4, '#a83c1c'); rr(q, 235, 134, 5, 4, '#f08030'); rr(q, 236, 133, 1, 4, '#ffc858'); rr(q, 238, 135, 2, 3, '#ffe08a'); rr(q, 231, 129, 13, 1, '#d8b890'); BGX.line(q, 240, 139, 247, 141, '#7a5434', 2);
    for (let i = -8; i <= 8; i++) { const e = Math.sqrt(1 - i * i / 72); rr(q, 238 + i, 124 - e * 1, 1, 2, '#2a2a32'); rr(q, 238 + i, 123 - e * 3, 1, Math.max(1, e * 3), i % 4 === 0 ? '#8a6238' : '#b8884e'); } rr(q, 230, 123, 17, 1, '#5a5a66'); rr(q, 236, 118, 5, 2, '#8a6238'); rr(q, 236, 118, 5, 1, '#d0a468'); B.jar(q, 252, 125, 3, '#5a4a44', { h: 6 });
    for (const x of [218, 263, 304]) { B.pile(q, x, 110, T + 1, 4, wd); rr(q, x - 1, T - 1, 6, 3, '#8a8478'); }
    B.thatch(q, 210, 316, 95, 111, '#bc9c5c', { seed: 6, inset: 13, snow: sn }); rr(q, 224, 94, 78, 1, '#8a6c3a'); rr(q, 224, 93, 78, 1, sn ? sn[4] : '#dcc080');
  };
  // 左邊的菜園：矮竹籬、豆架、幾排青菜
  const shenGarden = (q, ss, sn, grass) => {
    const B = P(), bm = '#b49a58';
    for (let i = 0; i < 6; i++) { const x = 44 + i * 8; BGX.line(q, x, 141, x + 3, 116, '#8a7440', 1); BGX.line(q, x + 7, 141, x + 3, 116, bm, 1); } rr(q, 44, 119, 46, 1, sn ? sn[4] : '#8a7440');
    if (!sn) { B.foliage(q, Array.from({ length: 9 }, (_, i) => [46 + i * 5, 123 + (i % 3) * 5, 4, 4]), ss === 2 ? ['#4a4a28', '#6e6a34', '#908646', '#b0a45c', '#d0c480'] : ['#24502c', '#357038', '#4e8e46', '#74ae5a', '#9ecc78'], 5); for (let i = 0; i < 10; i++) rr(q, 46 + i * 4.4, 120 + (i * 5) % 13, 1, 3, ss === 0 ? '#f0d8f4' : '#b8d470'); for (let i = 0; i < 6; i++) { B.ball(q, 46 + i * 8, 139, 3, ss === 2 ? '#8aa85a' : '#7ab84e', { ry: 2, rib: 2 }); } } else for (let i = 0; i < 6; i++) B.ball(q, 46 + i * 8, 140, 3, '#dfe8f2', { ry: 2 });
    for (let x = 38; x < 90; x += 3) { const h = 14 + (x * 7 % 3); rr(q, x, 147 - h, 2, h, bm); rr(q, x, 147 - h, 1, h, sh(bm, 0.24)); rr(q, x + 1, 147 - h, 1, h, sh(bm, -0.3)); if (sn) rr(q, x, 146 - h, 2, 1, sn[4]); } for (const y of [136, 142]) { rr(q, 37, y, 53, 1, sh(bm, 0.12)); rr(q, 37, y + 1, 53, 1, sh(bm, -0.42)); } rr(q, 37, 147, 54, 1, 'rgba(8,6,12,0.3)');
    for (const [x, h] of [[37, 5], [50, 4], [63, 5], [78, 4], [90, 5]]) B.tuft(q, x, 148, h, grass, x, sn);
  };
  const HEN = ['..r......', '.ww.....w', 'oww....ww', '.wwwwwwww', '.wwwwwww.', '.wwwwww..', '..wwww...', '...o.o...'];
  const shenHome = (g0, R, day, o = {}) => {
    const B = P(), g = B.sheet(), L = [], ss = o.season || 0, sn = o.snow ? B.snowPal(true) : null, grass = B.grassPal(ss, true);
    B.air(g, R, day, ss, sn, { h: 108, moon: [292, 26, 9], cl: day ? [[44, 22, 52, 8], [118, 10, 78, 11], [226, 28, 60, 9]] : [[180, 26, 56, 6]] });
    const far = B.sheet((q) => terraces(q, R, ss, sn));
    const mid = B.sheet((q) => {
      bambooGrove(q, 214, 322, 136, 58, sn);
      shenMain(q, day, sn); shenKitchen(q, day, sn);
    });
    const ground = B.sheet((q) => {
      const cx = (y) => 152 - Math.pow(Math.max(0, y - 144) / 36, 1.1) * 150, hw = (y) => 12 + Math.max(0, y - 144) * 0.5, yard = (x, y) => Math.max(0, 1.1 - Math.hypot((x - 190) / 104, (y - 152) / 17));
      B.earth(q, 129, '#a08862', { hz: 86, seed: 15, snow: sn, grass, stones: 16, tufts: 60, inside: (x, y) => y > (x < 92 || x > 307 ? 129 : 140), road: (x, y) => Math.max(1.1 - Math.abs(x - cx(y)) / hw(y) * 0.62, yard(x, y) * 0.95), lawn: (x, y) => 0.9 - Math.max(yard(x, y) * 1.3, 1 - Math.abs(x - cx(y)) / hw(y) * 0.7), tone: (x, y) => (y < 145 && x > 90 && x < 310 ? -0.16 : 0), drop: ss === 2 ? ['#c8a040', '#a8803a', '#b89048'] : null, dropN: 30 });
    });
    const near = B.sheet((q) => {
      B.bough(q, 24, 150, 100, '#604836', { seed: 9, leaf: sn ? null : ss === 2 ? ['#6a4a24', '#946a2e', '#bc8c3a', '#d8ae54', '#f0d07e'] : B.leafPal('green', ss, true), snow: sn, w: 9, spread: 1.15, depth: 4, size: 10, lean: -0.06 }); for (const s of [-1, 1]) B.limb(q, [[24 + s * 2, 140], [24 + s * 6, 148], [24 + s * 13, 151]], 5, 1, '#604836'); rr(q, 10, 151, 30, 1, 'rgba(8,6,12,0.28)');
      shenGarden(q, ss, sn, grass);
      // 門前石階、沈大娘挑菜的竹簍、窗下曬辣椒的竹匾、灶間外的水缸
      B.plinth(q, 134, 140, 170, 145, '#9c968a', 3); rr(q, 134, 140, 36, 1, sn ? sn[4] : '#ccc6b8'); rr(q, 134, 145, 36, 1, 'rgba(8,6,12,0.35)');
      B.basket(q, 178, 148, 6, '#b8904a', { h: 6 }); B.foliage(q, [[176, 140, 4, 3], [181, 140, 4, 3]], ['#24502c', '#38743a', '#549a48', '#7cbc5c', '#a8d880'], 3); rr(q, 178, 139, 3, 1, '#d83a28'); rr(q, 183, 140, 2, 1, '#d83a28');
      B.bench(q, 190, 143, 15, 5, '#8a6440', { d: 1, leg: 1 }); for (let j = -3; j <= 3; j++) for (let i = -9; i <= 9; i++) { const d = Math.hypot(i / 9.4, j / 3.3); if (d <= 1) rr(q, 197 + i, 141 + j, 1, 1, d > 0.8 ? (j < 0 ? '#e0c080' : '#8a6634') : sn ? sn[3 + ((i + j) & 1)] : B.hash(i, j, 6) > 0.7 ? '#ff7a50' : B.hash(i, j, 7) > 0.5 ? '#d83a28' : '#a82420'); }
      for (let j = 0; j < 14; j++) { const e = [6, 7, 7, 8, 8, 8, 8, 8, 7, 7, 7, 6, 6, 5][j]; for (let i = -e; i <= e; i++) rr(q, 215 + i, 136 + j, 1, 1, B.pick(B.rampOf('#64748a'), 0.66 - i / 17 - j * 0.02 + (j === 2 ? -0.24 : 0) + (B.vnoise(i * 0.3, j * 0.3, 5) - 0.5) * 0.24, 215 + i, j)); } for (let j = -2; j <= 2; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i / 7.3, j / 2.5); if (d <= 1) rr(q, 215 + i, 136 + j, 1, 1, d > 0.8 ? '#9aa8ba' : sn ? '#c8d8e4' : j < 0 ? '#2e4a5a' : '#5a8498'); } rr(q, 219, 129, 1, 7, '#c09a5c'); rr(q, 220, 135, 3, 2, '#a87e44'); rr(q, 208, 150, 15, 1, 'rgba(8,6,12,0.35)');
      for (const [x, y, c] of [[284, 152, 0], [291, 154, 1], [300, 150, 0], [306, 153, 1]]) { rr(q, x, y + 1, 7, 1, 'rgba(8,6,12,0.35)'); rr(q, x, y - 1, 6, 2, c ? '#dcb47c' : '#b88a54'); rr(q, x, y - 1, 6, 1, c ? '#f4d8a4' : '#d8ac74'); rr(q, x + 5, y - 1, 1, 2, '#7a5434'); }   // 劈好還沒收的柴
      if (day) for (const [x, y, f, c] of [[288, 168, 0, sn ? '#8a5a3c' : '#f4efe2'], [304, 163, 1, '#c87e44']]) { rr(q, x + 1, y + 8, 7, 1, 'rgba(8,6,12,0.3)'); B.rows(q, x, y, HEN, { r: '#e03a2c', w: c, o: '#e8a030' }, f); rr(q, x + (f ? 6 : 2), y + 1, 1, 1, '#1a1210'); rr(q, x + 3, y + 5, 3, 1, sh(c, -0.18)); } if (day) for (const [x, y] of [[280, 176], [297, 177], [301, 173]]) { rr(q, x, y, 3, 2, '#f8d858'); rr(q, x + 2, y - 1, 2, 2, '#ffe88a'); rr(q, x + 4, y, 1, 1, '#e88a30'); rr(q, x, y + 2, 3, 1, 'rgba(8,6,12,0.3)'); }
      for (const [x, y, h] of [[4, 150, 8], [14, 153, 6], [6, 178, 8], [18, 180, 7], [314, 150, 8], [318, 158, 7], [312, 179, 9], [94, 147, 4], [126, 146, 4], [208, 147, 3]]) B.tuft(q, x, y, h, grass, x, sn);
    });
    if (day) {
      B.paste(g, far, mid, ground, near); g.save(); for (let i = 0; i < 8; i++) { g.globalAlpha = 0.5 - i * 0.05; for (let k = -2 - (i >> 1); k <= 2 + (i >> 1); k++) if ((k + i) & 1 || i < 3) rr(g, 252 + Math.sin(i * 0.9) * 2 + i * 1.6 + k, 77 - i * 4, 2, 3, k < 0 ? '#ffffff' : '#dfe2e4'); } g.restore();   // 炊煙
      B.paste(g0, g); return { L, fx: [] };
    }
    const W = '#ffb868', M = '#a8b8f4', lit = (c, amb, lamps) => B.nightfall(c, { amb, lamps, sat: 0.84 });
    lit(far, '#4e5a8a', [[292, 60, 150, 0.3, M]]); lit(mid, '#5a6698', [[152, 122, 34, 1, W], [113, 117, 32, 0.7, W], [239, 134, 34, 0.95, '#ff9c50'], [280, 56, 90, 0.4, M], [160, 70, 90, 0.26, M]]);
    for (const x of [103]) B.lattice(mid, x, 112, 19, 13, { c: '#4a2e1c', lit: 1 });
    lit(ground, '#565f90', [[152, 150, 48, 1, W], [240, 148, 40, 0.8, '#ff9c50'], [270, 160, 110, 0.26, M]]); lit(near, '#5c6698', [[152, 136, 44, 0.9, W], [236, 140, 34, 0.7, '#ff9c50'], [300, 140, 70, 0.3, M]]);
    B.paste(g, far, mid, ground, near); rr(g, 151, 121, 2, 3, '#f8f0dc'); rr(g, 151, 119, 2, 2, '#ffd870'); B.ditherGlow(g, 152, 119, 14, '#ffc070', 0.36); B.ditherGlow(g, 238, 135, 14, '#ff9040', 0.36);
    L.push({ x: 152, y: 119, c: '#ffb868', r: 10 }, { x: 113, y: 118, c: '#ffb060', r: 8 }, { x: 238, y: 135, c: '#ff9a48', r: 8 }); B.paste(g0, g); return { L, fx: [] };
  };

  // ============================================================
  //  二、亂葬崗：長滿野草的荒坡，一座座土丘和歪斜的木牌，正中間是塌了半邊的小墳
  // ============================================================
  // 晴朗上午的一片荒坡：野草長到膝蓋，一座一座沒有人掃的墳一路排到坡頂；正中央的空地上是玄塵娘親那座塌了半邊的小墳
  // 土丘：左上受光，草從土裡一叢一叢長出來；o.bald(x, 高) 給 0～1，越大越是光禿禿的土
  const mound156 = (g, x, y, w, h, soil, gc, o = {}) => {
    const B = P(), N = B.vnoise, { seed = x, snow, bald, hang = 1 } = o, hw = w / 2; rr(g, x - hw + 2, y + 1, w, 2, 'rgba(10,10,18,0.26)');
    for (let dx = -Math.ceil(hw); dx <= hw; dx++) {
      const a = dx / hw, t0 = h * Math.pow(Math.max(0, 1 - a * a), 0.62) * (0.9 + N(dx * 0.16, 1, seed) * 0.2); if (t0 < 1) continue; const b0 = bald ? bald(dx, 0) : 0;
      for (let k = 0; k < t0; k++) { const v = k / h, b = bald ? bald(dx, v) : 0, n = N((x + dx) * 0.2, (y - k) * 0.32, seed + 2); let t = 0.3 + v * 0.4 - a * 0.26 + (n - 0.5) * 0.5; if (k > t0 - 2) t += 0.2; const green = N((x + dx) * 0.14, k * 0.2, seed + 3) + (H(x + dx, k, seed) - 0.5) * 0.3 > 0.42 + b * 0.8; let c = B.pick(green ? gc : soil, t, x + dx, y - k); if (snow && (k > t0 - 3 - N(dx * 0.2, 3, seed) * h * 0.42)) c = snow[k > t0 - 2 ? 4 : a < 0 ? 3 : 2]; rr(g, x + dx, y - k, 1, 1, c); }
      if (!snow && b0 < 0.5 && H(dx, 5, seed) > 0.42) { const L = 1 + R0(H(dx, 6, seed) * 3 * hang), s = H(dx, 7, seed) > 0.5 ? 1 : -1; for (let k = 0; k < L; k++) rr(g, x + dx + (k > 1 ? s : 0), y - t0 - k, 1, 1, gc[k === L - 1 ? 5 : 3]); }
    }
  };
  const H = (x, y, s) => P().hash(x, y, s);
  // 墳前的記號：k 是 0 就是歪掉的木牌，1 是缺了一角的小石碑
  const marker156 = (g, x, y, k, day, sn, seed, big = 1) => {
    const B = P(), N = B.vnoise, c = B.tone6(k ? '#a09c90' : '#7c6048', day, 0.62), h = R0((k ? 13 : 15) * big), w = R0((k ? 8 : 5) * big), lean = (H(seed, 1, 5) - 0.5) * 0.62;
    for (let j = 0; j < h; j++) { const ox = R0(lean * j), cut = k && H(seed, 2, 5) > 0.4 ? Math.max(0, j - h + 5) : 0, top = !k && j > h - 3 ? h - j < 2 ? 1 : 0 : 0; for (let i = top; i < w - cut - top; i++) { let t = (i === 0 ? 0.9 : i === w - 1 ? 0.22 : 0.58) + (N(i * 0.7, j * (k ? 0.4 : 0.14), seed) - 0.5) * 0.4 - (j < 2 ? 0.2 : 0); if (i > 1 && i < w - 1 && j > h * 0.3 && j < h - 3 && (j * 3 + i) % 5 < 2) t -= 0.28; rr(g, x - (w >> 1) + i + ox, y - j, 1, 1, B.pick(c, t, x + i, y - j)); } }
    if (sn) rr(g, x - (w >> 1) + R0(lean * h), y - h, w - (k ? 3 : 0), 2, sn[4]);
  };
  // 正中央那座墳的墓碑：風化得只剩兩行淺淺的刻痕（碑面 x 158～172、y 115～148，跟安魂符的金光對齊）
  const tomb156 = (g, day, sn) => {
    const B = P(), N = B.vnoise, st = B.tone6('#aca698', day, 0.56);
    for (let y = 114; y < 149; y++) { const e = y < 118 ? [6, 3, 2, 1][y - 114] : 0; for (let x = 156 + e; x < 174 - e; x++) { const a = (x - 156) / 17; let t = 0.66 - a * 0.16 + (N(x * 0.24, y * 0.2, 4) - 0.5) * 0.42; if (x === 156 + e || y === 114 || (e && x < 159)) t += 0.24; if (x >= 172 - e) t = 0.24 + (N(x, y * 0.3, 5) - 0.5) * 0.2; if (y > 143) t -= 0.14; let c = B.pick(st, t, x, y); if (!sn && N(x * 0.22, y * 0.16, 9) > 0.62 + (148 - y) * 0.008) c = day ? (H(x, y, 3) > 0.4 ? '#6e8a4c' : '#567240') : H(x, y, 3) > 0.4 ? '#2c4a4a' : '#22393e'; rr(g, x, y, 1, 1, c); } }
    for (const [x, y0, n, s] of [[161, 121, 7, 2], [166, 122, 9, 6]]) for (let k = 0; k < n; k++) for (const [dx, dy] of [[0, 0], [1, 0], [k % 2 ? 2 : 0, 1]]) if (H(k, dx + dy * 3, s) > 0.24) { rr(g, x + dx, y0 + k * 2.6 + dy, 1, 1, st[1]); rr(g, x + dx + 1, y0 + k * 2.6 + dy + 1, 1, 1, st[4]); }
    for (const [x, y] of [[170, 118], [170, 119], [169, 120], [169, 121], [169, 122], [168, 123], [168, 124], [169, 125], [169, 126], [168, 127], [167, 128], [167, 129]]) rr(g, x, y, 1, 1, st[0]);
    for (let k = 0; k < 4; k++) for (let x = 151; x < 179; x++) rr(g, x, 147 + k, 1, 1, B.pick(st, (k === 0 ? 0.9 : k === 3 ? 0.16 : 0.5) + (N(x * 0.3, k, 6) - 0.5) * 0.24, x, k)); if (sn) { rr(g, 159, 112, 12, 1, sn[2]); rr(g, 158, 113, 14, 2, sn[4]); rr(g, 151, 146, 8, 2, sn[4]); rr(g, 171, 146, 8, 2, sn[4]); }
  };
  const crow156 = (g, x, y, s) => { for (const [dx, dy, w, h] of [[0, 0, 5, 3], [4, -1, 3, 3], [-3, 1, 4, 1], [-4, 2, 2, 1], [1, 3, 1, 1], [3, 3, 1, 1]]) rr(g, s > 0 ? x + dx : x - dx - w, y + dy, w, h, '#1c1a26'); rr(g, s > 0 ? x + 7 : x - 8, y, 1, 1, '#a08848'); rr(g, s > 0 ? x + 1 : x - 4, y, 3, 1, '#3c3c54'); };
  const grave = (g, R, day, o = {}) => {
    const B = P(), N = B.vnoise, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, L = [];
    const gc = B.tone6(['#8a9450', '#6c8a48', '#b89c54', '#a08c5e'][ss], day, 0.72), so = B.tone6('#8c6e48', day, 0.66), mist = day ? '#e8e8dc' : '#46587e';
    if (day) { B.ditherGrad(g, 0, 118, sn ? ['#92a4b8', '#aebcc8', '#ccd4d8', '#e6e4dc'] : ['#7aa8cc', '#a4c8dc', '#d0e0dc', '#f4ecd2']); const c = sn ? ['#e0e6ec', '#c6d0da', '#aab6c4'] : ['#ffffff', '#eceff0', '#c6d2dc']; B.cloud(g, 176, 26, 96, 11, c[0], c[1], c[2]); B.cloud(g, 60, 14, 58, 6, c[0], c[1], c[2]); B.cloud(g, 268, 50, 56, 6, c[0], c[1], c[2]); }
    else { B.ditherGrad(g, 0, 118, ['#070a1e', '#101932', '#1c294a', '#304060']); B.stars(g, R, 60, 84, '#ccd6f6', '#ffe8c0'); B.moon(g, 246, 34, 10, '#f4eed6', '#d6dcf0'); for (const [x, y, w, h] of [[196, 44, 84, 7], [34, 26, 70, 6]]) B.cloud(g, x, y, w, h, '#46547a', '#30405f', '#202c48'); }
    // 山下的平野：遠山、田地、桃溪鎮的幾個屋頂（路從左邊通下去）
    B.ditherGrad(g, 108, 146, [mist, day ? (sn ? '#ccd6de' : '#c4ccb0') : '#2c3c58']);
    B.range(g, 116, 52, { seed: 52, n: 7, c: day ? (sn ? '#8b9cb0' : '#8098a4') : '#1f2c4c', lit: day ? (sn ? '#bcc8d4' : '#a8bab8') : '#30406a', dark: day ? (sn ? '#6e8298' : '#64808c') : '#141d38', mist, snow: sn ? sn[day ? 4 : 2] : null, haze: 0.46 });
    for (const [x, y, w, h] of [[8, 121, 8, 4], [20, 119, 7, 3], [30, 122, 9, 4], [43, 120, 7, 3], [53, 122, 8, 4], [66, 121, 7, 3]]) { B.foliage(g, [[x - 2, y, 3, 2.4], [x + w + 1, y, 3, 2.4]], sn ? sn : B.leaf5('green', ss, day) || so, x); B.hut(g, x, y, w, h, { day, snow: sn, lit: !day && x % 3 === 0, seed: x }); }
    B.mistBand(g, 110, 128, mist, 0.4, 'bell');
    // 荒坡：右邊高、左邊低，坡頂也站著幾塊墓碑
    const hill = (x) => 126 - 30 / (1 + Math.exp((150 - x) / 30)) + Math.sin(x * 0.07) * 1.8 + Math.sin(x * 0.023 + 2) * 2.4, near = (x) => 134 - 3 / (1 + Math.exp((120 - x) / 40)) + Math.sin(x * 0.05 + 1) * 1.2;
    for (const [x, k, s] of [[158, 0, 3], [186, 1, 8], [212, 0, 5], [240, 1, 11], [262, 0, 2], [298, 1, 9]]) marker156(g, x, R0(hill(x)) + 2, k, day, sn, s, 0.7);
    if (sn) B.snowfield(g, 88, 140, sn, { seed: 31, inside: (x, y) => y >= hill(x), hz: 60 }); else B.hillGrass(g, hill, 140, gc.map((c) => B.mix(c, mist, 0.12)), { seed: 32, len0: 2.4, len1: 5, tone: (x, y) => -0.06 });
    for (const [x, dy, w, h, k] of [[146, 9, 17, 5, 1], [176, 12, 20, 6, 0], [206, 9, 18, 5, 1], [234, 14, 22, 7, 0], [270, 11, 20, 6, 1], [302, 16, 22, 7, 0], [196, 25, 22, 7, 1], [256, 27, 24, 7, 0]]) { const y = R0(hill(x)) + dy; marker156(g, x - 1, y - h + 2, k, day, sn, x, 0.85); mound156(g, x, y, w, h, so, gc, { snow: sn, seed: x }); }
    // 近的坡地：中間一塊踩平的空地，一條小路從左邊上來
    const path = (x, y) => Math.max(1.15 - Math.pow((x - 160) / 74, 2) - Math.pow((y - 158) / 16, 2), x < 130 ? 1.05 - Math.pow((y - 163 - Math.sin(x * 0.04) * 2) / (5 + x * 0.03), 2) : 0) * 0.86;
    if (sn) B.snowfield(g, 128, 180, sn, { seed: 33, inside: (x, y) => y >= near(x), hz: 92, path: (x, y) => (x < 130 ? path(x, y) * 0.5 : 0) }); else B.hillGrass(g, near, 180, gc, { seed: 34, path, dirt: B.tone6('#a4875c', day, 0.62), len1: 9, tone: (x, y) => 0.04 });
    for (const [x, y, w, h, k] of [[104, 142, 26, 8, 0], [234, 144, 30, 9, 1], [48, 150, 32, 10, 1], [288, 156, 42, 12, 0]]) { marker156(g, x - 2, y - h + 3, k, day, sn, x + 7, 1.15); mound156(g, x, y, w, h, so, gc, { snow: sn, seed: x }); }
    // 枯樹和三隻烏鴉
    const tw = day ? '#5e4a3e' : '#282538'; B.oldTrunk(g, 22, 150, 13, 58, B.tone6('#6c5748', day, 0.62).map((c, i) => (i < 3 ? sh(c, -0.16) : c)), { seed: 6, lean: 0.1, snow: sn }); for (const [pts, a, b] of [[[[27, 96], [36, 78], [34, 62], [42, 50]], 5, 1], [[[26, 104], [44, 90], [60, 86], [70, 78]], 4, 1], [[[27, 100], [16, 82], [18, 68], [10, 56]], 4, 1], [[[24, 116], [10, 104], [2, 102]], 3, 1], [[[36, 78], [50, 68], [54, 58]], 2, 1], [[[44, 90], [52, 98], [62, 100]], 2, 1], [[[16, 82], [4, 78]], 2, 1]]) { B.limb(g, pts, a, b, tw); if (sn) for (let i = 0; i < pts.length - 1; i++) { const n = Math.abs(pts[i + 1][0] - pts[i][0]); for (let k = 0; k < n; k++) if (H(k, i, 7) > 0.24) rr(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / n, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / n - (a >> 1) - 1, 1, 1, sn[4]); } }
    crow156(g, 56, 83, 1); crow156(g, 12, 100, -1); crow156(g, 44, 47, -1);
    // 正中間：左半邊塌掉、露出黃土的小墳
    rr(g, 140, 149, 72, 3, 'rgba(12,12,20,0.3)'); mound156(g, 174, 150, 78, 27, B.tone6('#9a784c', day, 0.6), gc, { seed: 12, snow: sn, hang: 1.5, bald: (dx, v) => (dx < -8 ? 1.6 : 0.34 - v * 0.5) });
    const raw = B.tone6('#bc965c', day, 0.58); for (let k = 0; k < 21; k++) { const xa = 126 + k * 1.25 + (N(k * 0.6, 1, 8) - 0.5) * 6, xb = 162 - k * 0.2; for (let x = R0(xa); x < xb; x++) { const n = N(x * 0.26, k * 0.4, 13); if (sn && n > 0.4) { rr(g, x, 149 - k, 1, 1, sn[n > 0.6 ? 4 : 3]); continue; } rr(g, x, 149 - k, 1, 1, B.pick(raw, 0.44 + k * 0.024 + (n - 0.5) * 0.8 - (x - xa) / 70 - (Math.abs(N(x * 0.12, k * 0.2, 17) - 0.5) < 0.04 ? 0.24 : 0), x, k)); } } for (const [x, y, w, h] of [[124, 151, 7, 4], [133, 153, 5, 3], [117, 152, 4, 2], [142, 152, 6, 3], [128, 155, 3, 2]]) B.boulder(g, x, y, w, h, raw, { seed: x, snow: sn });
    tomb156(g, day, sn);
    // 墳前的野花、散在地上的舊紙錢，前面靠近的長草
    if (!sn) for (const [x, y, h] of [[148, 151, 7], [182, 152, 8], [188, 151, 6], [196, 152, 9], [177, 153, 5]]) { B.bladeTuft(g, x, y, h, gc, { n: 5, seed: x }); if (ss !== 3) for (let i = 0; i < 2; i++) { const fx = x - 3 + i * 5, fy = y - h - 1 + i * 3, c = [['#ffffff', '#f4c8dc'], ['#f8e070', '#ffffff'], ['#d0a0e0', '#f0c040'], []][ss][i & 1]; rr(g, fx, fy, 1, 4, gc[2]); const f = day ? c : B.mix(c, '#1c2850', 0.46); rr(g, fx - 1, fy, 3, 1, f); rr(g, fx, fy - 1, 1, 3, f); rr(g, fx, fy, 1, 1, day ? '#e8b83c' : '#8c7c5c'); } }
    for (let i = 0; i < 15; i++) { const x = R0(100 + H(i, 1, 52) * 130), y = R0(152 + H(i, 2, 52) * 22), c = day ? '#f0e8d0' : '#7c86a4'; if (sn && i % 3) continue; rr(g, x, y, 3, 1, c); rr(g, x + 1, y - 1, 2, 1, c); rr(g, x + 1, y, 1, 1, day ? '#b8a888' : '#4c5674'); }
    const pl = ss === 2 ? (day ? '#f4e8c8' : '#8c98b4') : null, tc = sn ? (day ? '#a89a74' : '#434860') : gc; for (let i = 0; i < 46; i++) { const x = R0(H(i, 1, 53) * 320), y = R0(140 + H(i, 2, 53) * 38); if (path(x, y) > 0.2 || (x > 92 && x < 236 && y > 148 && y < 176)) continue; B.bladeTuft(g, x, y, 9 + (y - 134) * 0.16, tc, { n: 6, seed: i, snow: sn, tip: pl }); }
    for (const [x, y, h] of [[6, 184, 26], [26, 185, 19], [44, 184, 13], [276, 185, 15], [296, 184, 24], [314, 185, 28]]) B.bladeTuft(g, x, y, h, sn ? tc : gc.map((c) => sh(c, -0.18)), { n: 10, seed: x, snow: sn, tip: pl });
    if (!day) { B.mistBand(g, 132, 158, '#6a7ca4', 0.24, 'bell'); B.ditherGlow(g, 164, 146, 56, '#a8bce8', 0.16); }
    return { L, fx: [] };
  };
  Village141.kit156 = { sky, roof, lattice, fineTree, finePine };   // v156place 也用這幾個精細畫法
  Village141.paint('sh_home', '鎮外沈家老屋', shenHome);
  Village141.paint('xuan_grave', '亂葬崗', grave);
  Stage140.MAP.sh_home = 1;
  Stage140.MAP.xuan_grave = 1;
  // 站位：地面從 y 140 左右開始；左邊是往鎮上的小路，從左右兩邊走進走出
  const BASE = {
    edgeL: { x: -16, y: 160 }, edgeR: { x: 336, y: 160 },
    mid: { x: 160, y: 158 }, midL: { x: 144, y: 160 }, midR: { x: 176, y: 160 }, near: { x: 160, y: 168 }, front: { x: 160, y: 168 },
    L1: { x: 118, y: 158 }, L2: { x: 100, y: 152 }, L3: { x: 102, y: 166 }, L4: { x: 84, y: 160 },
    R1: { x: 202, y: 158 }, R2: { x: 220, y: 152 }, R3: { x: 218, y: 166 }, R4: { x: 236, y: 160 },
  };
  Stage140.SPOT.sh_home = Object.assign({}, BASE, {
    door: { x: 152, y: 142 }, threshold: { x: 152, y: 147 }, inside: { x: 152, y: 140 },
    stove: { x: 240, y: 152 }, chop: { x: 262, y: 160 }, yard: { x: 196, y: 162 },
  });
  Stage140.SPOT.xuan_grave = Object.assign({}, BASE, {
    door: { x: -16, y: 160 }, grave: { x: 163, y: 152 }, kneel: { x: 163, y: 158 }, side: { x: 188, y: 156 }, side2: { x: 138, y: 156 },
  });
})();

;
// ===== [v212cam] 鎮脈釘的鏡頭：轉到同一層的另一頭，看石柱被壓回去 =====
// 用途：v195look 給「地火」寫的，v212nail 起六根共用。地火的圖在下面的 [v156place]，另外五根的圖在 art-09 的 [v212nail]
//   石柱不在頭目站的那張圖上，在同一層的「另一頭」。走進來、打王、平常的對話都是原本的背景；
//   播到 look 那一句時，鏡頭往右轉過去，隊伍從左邊走進新的畫面站好；對話結束再淡回原本的背景
// ・add(樓層, o)：boss 頭目、look 轉鏡頭的句子、sink 把石柱壓回去的句子、
//     far(g, t, s, o) 畫另一頭（s 是 0 歪著～1 插好；t 是 null 就畫不會動的）、near(g, t) 原本那張背景上會動的東西、seam() 兩張圖接縫擋在鏡頭前面的柱子、
//     push 大家走過去的句子、to 走到哪裡（最前面那個人的右邊 x）、pull 拉住鐵鍊往後退的句子、pullBy 退幾格、haul 用力時再往哪邊挪幾格、lamps() 另一頭的燈火、thud 插到底時震一下、still 靜態圖（Scene30）也畫另一頭、hold 對話結束淡回去的時候停在最後一格
// ・prog(名稱, 句子, 秒數, 時間)：唸到那一句以後走了多少（0～1）；還沒唸到是 0，這段對話沒有那一句是 -1
const Nail212 = (() => {
  const T = {}, since = {}, R0 = Math.round, LOOK = { wait: 0.25, pan: 1.5, inAt: 1.15, walk: 1.1, back: 0.6, off: 150 };
  const find = (L, re) => (Array.isArray(L) ? L.findIndex((l) => Array.isArray(l) && typeof l[1] === 'string' && re.test(l[1])) : -1);
  const prog = (key, re, dur, t) => {
    const d = UI.dlg, at = d ? find(d.lines, re) : -1;
    if (at < 0 || d.i < at) { delete since[key]; return at < 0 ? -1 : 0; }
    if (since[key] == null || t < since[key]) since[key] = t;
    return Math.min(1, (t - since[key]) / dur);
  };
  // 0：歪著、被頂出來；1：插好了
  const state = (id, t) => {
    const o = T[id], p = prog(id + ':sink', o.sink, o.dur || 1.8, t); if (p >= 0) return p;
    const pd = Saga52.pend;   // 頭目倒下以後、插釘那一段還沒開始播（先停一下看倒下的樣子）
    if (pd && find(pd.after, o.sink) >= 0) return 0;
    return G.dungeon.bosses[o.boss] ? 1 : 0;
  };
  let buf = null;
  const deco = (id) => {
    const o = T[id]; let lookT = null, lookEnd = null, lookRun = null, hit = false;
    return (g, t, force) => {
      if (force) return o.still ? o.far(g, t, 1, o) : o.near && o.near(g, t, force);
      const r = Explore.run, d = UI.dlg, b = r && r.battle, C = Explore.cam, at = d ? find(d.lines, o.look) : -1;
      const want = at >= 0 && d.i >= at && !(b && b.hp > 0) && !(r && r.encounter);
      if (r !== lookRun) { lookRun = r; lookT = lookEnd = null; }
      if (want) { if (lookT == null || lookEnd != null) { lookT = t; lookEnd = null; } }
      else if (lookT != null && lookEnd == null) lookEnd = t;
      if (lookEnd != null && t - lookEnd >= LOOK.back) lookT = lookEnd = null;
      if (lookT == null) { if (o.near) o.near(g, t); return; }
      if (!buf) buf = PX.canvas(320, 180).getContext('2d');
      // 走到石柱旁邊，跟著石柱一起用力。reach 走到了沒（0～1，走到之前石柱不會動）；hand 最前面那個人的手、held 正拉著鐵鍊（劍心那一根）
      const walkUp = !!o.push && !!d && find(d.lines, o.push) >= 0;   // 這段對話裡有沒有走過去的句子（姜鐵兒打隕鐵鐵心那一段沒有，石柱照原本插好的樣子）
      let q = 0, D = 0, hx = 0;
      if (walkUp && t - lookT >= LOOK.inAt + LOOK.walk) {
        hx = Explore.PX0 + ((r && r.party ? r.party.length : 1) - 1) * 30 + 24; D = Math.max(0, o.to - hx);
        q = Math.max(0, prog(id + ':push', o.push, 0.35 + D / 120, t));
      }
      o.reach = q;
      const s = walkUp && q < 1 ? 0 : state(id, t), back = q >= 1 && o.pull ? Math.max(0, prog(id + ':pull', o.pull, 0.7, t)) : 0;
      const near = q > 0 ? R0(D * q + (o.pullBy || 0) * back + (o.haul || 0) * s) + (s > 0 && s < 1 ? R0(Math.sin(t * 11)) : 0) : null;
      o.hand = hx + (near || 0); o.held = back > 0.15;
      if (!(o.hold && lookEnd != null)) o.far(buf, t, s, o);
      if (lookEnd != null) {   // 說完了：淡回原本的背景
        if (o.near) o.near(g, t);
        g.save(); try { g.globalAlpha = 1 - (t - lookEnd) / LOOK.back; g.drawImage(buf.canvas, 0, 0); } finally { g.restore(); }
        return;
      }
      const e = t - lookT, k0 = Math.max(0, Math.min(1, (e - LOOK.wait) / LOOK.pan)), off = R0(320 * k0 * k0 * (3 - 2 * k0));
      // 隊伍：先跟著原本的畫面退到左邊外面，再從左邊走進來
      const p = (e - LOOK.inAt) / LOOK.walk;
      C.dx = p >= 1 ? 0 : p > 0 ? -R0(LOOK.off * (1 - p)) : -Math.min(LOOK.off, off);
      C.walk = p > 0 && p < 1;
      if (near != null) { C.dx = near; if (q < 1 || (back > 0 && back < 1) || (o.pull && s > 0 && s < 1)) C.walk = true; }
      if (o.thud) { if (s >= 1 && !hit && prog(id + ':sink', o.sink, o.dur || 1.8, t) >= 1) Explore.shake = 0.3; hit = s >= 1; }
      if (off >= 320) { g.drawImage(buf.canvas, 0, 0); C.L = o.lamps ? o.lamps(id) : null; return; }
      if (off <= 0) { if (o.near) o.near(g, t); return; }
      C.pan = true;
      g.save();
      try { g.translate(-off, 0); g.drawImage(Explore.bgFor(id).c, 0, 0); if (o.near) o.near(g, t); } finally { g.restore(); }
      g.drawImage(buf.canvas, 320 - off, 0);
      g.drawImage(o.seam(), 320 - off - 28, 0);
    };
  };
  // near 沒寫的話，用這一層原本登記的（各層的動態背景）
  const add = (id, o) => { if (!o.near) o.near = Explore.deco[id] || null; T[id] = o; Explore.deco[id] = deco(id); };
  return { T, add, prog, state, find, LOOK };
})();
// ===== [v156place] 劇情演到客棧外面的其他地方：仙脈井、縣衙公堂、桃溪小船、三孔橋等十四張圖，加上借祕境背景的兩個地方 =====
// 用途：2026-12-19 使用者要求「所有劇情如果需要的背景，都請一並繪製」：原本走出店門、對著空大堂講完的劇情，改到那個地方演
// - Village141.paint 登記的新場景（有白天、夜裡兩張的照劇情時辰挑；地底和屋裡只有一張）：
//   xian_well 地窖石門後的仙脈井、yamen 縣衙公堂、ye_home 橋頭葉家的空院子、moyu_hut 山腳的舊屋、creek_boat 桃溪上的小船、
//   arch_bridge 鎮口的三孔橋、knoll 鎮外的小土坡、tianque 雲海天闕、qingya 山頂的青崖觀、shanmen 山門前的石階、
//   pawnshop 當鋪、stele 溪邊的界碑、cottage 收鏢人家的院門、rock_road 山路上的亂石堆、glade 後山的林間空地（夜裡滿地螢火）
// - 祕境已經有的地方直接用祕境的背景（Explore.bgFor）：lava 熔岩深淵（q5，加畫刻著「地火」的石柱）、sword_cliff 劍心崖（j3）
// - v173、v195look：打倒熔岩石魔以後，鏡頭轉到熔岩深淵的另一頭，才看得到這根「地火」石柱（Explore.deco.q5；戰鬥、平常走動和其他對話都是原本的背景）：還沒插回去時歪著、插釘那一段推正沉回去；石山上兩道熔岩會流動
// - v184：mech_gate／mech_gate2 偃師地宮的大門（撞壞的／換上虎牢關城門的），支線「地宮的大門」用
// - 站位寫在 Stage140.SPOT.<場景>；小船、三孔橋、土坡上的站位高度跟其他場景不一樣。演出表在 ui-06 的 PLAY140（找 v156）
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined') return;
  const R0 = Math.round;
  const P = () => window.BG43;
  const K = () => Village141.kit156;
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const sh = (c, t) => P().shade(c, t);
  const mix = (a, b, t) => P().mix(a, b, t);
  // 實心橢圓（一列一列畫）
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = R0(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry)))); rr(g, cx - w, cy + dy, w * 2, 1, c); } };
  // 天空：o.dusk 傍晚、o.h 天空畫到多低、o.pale 淡一點的白天、o.noMoon、o.noCloud、o.noSun
  const sky = (g, R, day, o) => {
    o = o || {};
    const B = P();
    if (day && o.dusk) {
      B.ditherGrad(g, 0, o.h || 110, ['#3e4a7a', '#8a6a8a', '#e09a78', '#f6d49a']);
      B.ditherGlow(g, o.sunX || 250, 96, 36, '#ffd890', 0.5); BGX.disc(g, o.sunX || 250, 96, 9, '#ffe6b0');
      B.cloud(g, 40, 30, 60, 8, '#f8c8a8', '#e8a088', '#b07888');
      return;
    }
    if (day) {
      B.ditherGrad(g, 0, o.h || 110, o.pale ? ['#8aa4c0', '#a8bcd0', '#ccd6de', '#e8e6dc'] : ['#5c94cc', '#80b6e0', '#b8d8ea', '#e4e8d6']);
      if (!o.noSun) { B.ditherGlow(g, o.sunX || 270, 22, 22, '#fff4c8', 0.42); BGX.disc(g, o.sunX || 270, 22, 7, '#fff9de'); }
      if (!o.noCloud) { B.cloud(g, 24, 18, 56, 11, '#ffffff', '#edf4fa', '#c8d8e6'); B.cloud(g, 168, 30, 44, 9, '#fffdf4', '#f0ece0', '#d0d8e2'); }
    } else {
      B.ditherGrad(g, 0, o.h || 110, ['#090d24', '#121a38', '#1c2a4a', '#2a3c5a']);
      B.stars(g, R, 60, 80, '#d0d8ff', '#ffe4a8');
      if (!o.noMoon) B.moon(g, o.moonX || 262, 24, 8, '#f8f2dc', '#f0e4c0', '#1c2440');
    }
  };
  const hills = (g, R, day, y, amp, n) => P().peaks(g, R, y, amp, day ? '#7a96a0' : '#1a2030', day
    ? { lit: '#96aeb4', dark: '#5a7480', mist: '#e4e8e0', mistH: 10, mistA: 0.4, count: n || 4 }
    : { lit: '#262e40', dark: '#10141e', mist: '#34445a', mistH: 8, mistA: 0.2, count: n || 4 });
  const TILE = (day) => (day
    ? { tile: '#5a5c66', lo: '#44464e', hi: '#6e707a', gap: '#2e2620', ridge: '#3a3c44' }
    : { tile: '#262a36', lo: '#1a1d26', hi: '#30343e', gap: '#100e0e', ridge: '#16181e' });
  const ROOF = (c) => ({ tile: c, lo: sh(c, -0.25), hi: sh(c, 0.2), gap: sh(c, -0.4), ridge: sh(c, -0.15) });
  // 精細石板、青磚地：近大遠小色差、頂邊受光高光、石縫暗影與零星青苔裂紋
  const floor = (g, y0, c, line, w, h, moss) => {
    P().ditherGrad(g, y0, 180, [sh(c, 0.08), c, sh(c, -0.08), sh(c, -0.16)]);
    P().paving(g, y0, c, { line, tileW: w * 1.5, rowH: h * 1.35, moss });   // 近的磚大、遠的磚小，直縫往中間的消失點收
  };
  const weeds = (g, R, n, y0, y1, c, c2) => { for (let i = 0; i < n; i++) { const x = R0(R() * 320), y = y0 + R0(R() * (y1 - y0)), h = 2 + R0(R() * 4); for (let k = 0; k < h; k++) rr(g, x + (k > h / 2 ? 1 : 0), y - k, 1, 1, k === h - 1 ? c2 : c); } };

  // ---------- 一、地窖石門後的仙脈井 ----------
  // 地窖的石牆：一塊一塊大小、深淺不同，左上邊亮、右下邊暗，縫裡長青苔，有幾道滲水的痕跡
  const cellarWall = (q, y1, seed) => {
    const B = P(), pal = B.rampOf('#6e5f4e', 0.9), wet = B.rampOf('#5a6458', 0.8);
    for (let y = 0, r = 0; y < y1; r++) {
      const h = 9 + Math.floor(B.hash(r, 1, seed) * 4);
      for (let x = -Math.floor(B.hash(r, 2, seed) * 20), i = 0; x < 320; i++) {
        const w = 16 + Math.floor(B.hash(i, r, seed + 1) * 16), t0 = 0.5 + (B.hash(i, r, seed + 2) - 0.5) * 0.36;
        for (let j = 0; j < h && y + j < y1; j++) for (let k = 0; k < w; k++) {
          const X = x + k, Y = y + j; if (X < 0 || X > 319) continue;
          const n = B.vnoise(X * 0.17, Y * 0.24, seed + 3), seep = B.vnoise(X * 0.11, 3, seed + 6) * 0.62 + B.vnoise(X * 0.5, Y * 0.04, seed + 7) * 0.24 + B.vnoise(X * 0.05, Y * 0.05, seed + 8) * 0.26, joint = !j || !k, corner = (j < 2 || j > h - 2) && (k < 2 || k > w - 2);
          let t = t0 + (n - 0.5) * 0.46, p = seep > 0.76 && Y > 26 ? wet : pal;
          if (joint) t = 0.04; else if (corner) t = 0.18; else if (j === 1 || k === 1) t += 0.18; else if (j === h - 1 || k === w - 1) t -= 0.2;
          if (joint && B.vnoise(X * 0.06, Y * 0.07, seed + 5) + Y / y1 * 0.34 > 0.82) { rr(q, X, Y, 1, 1, B.hash(X, Y, 4) > 0.4 ? '#4c6c48' : '#36523c'); if (B.hash(X, Y, 5) > 0.7) rr(q, X, Y + 1, 1, 1, '#5e8252'); continue; }
          rr(q, X, Y, 1, 1, B.pick(p, t, X, Y));
        }
        x += w;
      }
      y += h;
    }
  };
  // 左邊沿著牆往上的石階，盡頭是一個小門洞，地窖的燈光從那裡透下來
  // v214（作者 2026-12-26：樓梯跟人物的比例很奇怪）：原本一階 12 格高，人才 18 格；改成一階 4 格，門洞、繩欄、右邊的石門和酒罈、牆上的石龕也照人的高度畫
  const wellStairs = (g) => {
    const B = P(), side = B.rampOf('#6c5e4e', 0.9);
    B.ditherGlow(g, 12, 44, 40, '#f0b060', 0.34);
    for (let y = 26; y < 53; y++) { const w = y < 32 ? [9, 13, 15, 17, 18, 18][y - 26] : 18; rr(g, 11 - (w >> 1), y, w, 1, y < 34 ? '#c08a48' : y < 44 ? '#e0aa5c' : '#f0c880'); }
    for (const [x, y, w, h] of [[0, 30, 2, 23], [20, 30, 3, 23], [4, 23, 14, 3], [1, 26, 4, 4], [18, 26, 4, 4]]) { rr(g, x, y, w, h, '#7a6e5a'); rr(g, x, y, w, 1, '#a89a80'); if (h > 10) for (let k = y + 6; k < y + h; k += 7) rr(g, x, k, w, 1, '#4e4438'); }
    const ST = { x: 24, y: 53, n: 21, run: 3.2, base: 140 };   // 第一階的左邊、門洞前平台的高度、幾階、一階多深、樓梯外側貼地的高度
    const stairY = (x) => (x < ST.x ? ST.y : ST.y + 4 * (1 + Math.floor((x - ST.x) / ST.run))), end = R0(ST.x + ST.n * ST.run);
    rr(g, 0, ST.base, end + 3, 3, 'rgba(0,0,0,0.28)');
    for (let x = 0; x < end; x++) {
      const y = stairY(x), lit = Math.max(0, 1 - x / 74), back = x >= ST.x && stairY(x - 1) !== y, nose = stairY(x + 1) !== y;
      if (y >= ST.base) break;
      rr(g, x, y - 2, 1, 2, mix('#7c6f5b', '#d0a468', lit * 0.75));           // 踏面
      rr(g, x, y, 1, 1, mix('#a89a80', '#f0cc90', lit * 0.7));                // 踏面外緣
      for (let yy = y + 1; yy < ST.base; yy++) {                              // 側面的石牆，越往下越暗
        const row = Math.floor((yy - 2) / 7), u = (x + (row % 2) * 8) % 16, v = (yy - 2) % 7, blk = Math.floor((x + (row % 2) * 8) / 16);
        const t = v === 0 || u === 0 ? 0.06 : 0.66 - Math.min(1, (yy - y) / 74) * 0.36 + (B.hash(blk, row, 21) - 0.5) * 0.24 + (B.vnoise(x * 0.2, yy * 0.24, 22) - 0.5) * 0.4 + (v === 1 || u === 1 ? 0.14 : v === 6 || u === 15 ? -0.12 : 0);
        rr(g, x, yy, 1, 1, B.pick(side, t, x, yy));
      }
      if (back) rr(g, x, y - 2, 1, 2, '#5a4c3a');                             // 上一階的立面落在踏面上的影子
      if (nose) rr(g, x, y, 1, 4, mix('#c4b698', '#ffe0a8', lit * 0.7));      // 每一階的邊角，受光最亮
    }
    // 靠外側的木柱和繩子，扶手到人的腰
    let lx = null;
    for (let k = 0; k <= 5; k++) { const x = 6 + k * 15, y = stairY(x); rr(g, x, y - 10, 2, 11, '#3a2616'); rr(g, x, y - 10, 1, 11, '#7a5432'); rr(g, x, y - 11, 2, 1, '#a87848'); if (lx) for (let i = 2; i < 15; i++) { const t = i / 15; rr(g, lx[0] + i, lx[1] + (y - lx[1]) * t - 8 + Math.sin(t * Math.PI) * 2, 1, 1, i % 3 ? '#a08050' : '#6a5030'); } lx = [x, y]; }
  };
  // 右邊推開的石門，門洞裡看得到地窖的酒罈
  const wellDoor = (g) => {
    const B = P(), st = B.rampOf('#7a7262', 0.9);
    rr(g, 256, 94, 30, 40, '#120e0a'); B.ditherGlow(g, 271, 122, 15, '#c08040', 0.3);
    for (const [x, h] of [[257, 9], [265, 11], [273, 8], [280, 10]]) { for (let j = 0; j < h; j++) { const e = j < 2 ? 2 : j > h - 2 ? 2 : 3; for (let i = -e; i < e; i++) rr(g, x + 3 + i, 134 - h + j, 1, 1, i < -1 ? '#8a5c3c' : i > 1 ? '#3a2418' : j < 3 ? '#74503a' : '#5e3c28'); } rr(g, x + 1, 132 - h, 4, 2, '#9a4632'); rr(g, x + 1, 132 - h, 4, 1, '#c86a4c'); }
    for (const [x0, y0, x1, y1] of [[252, 90, 290, 94], [252, 94, 256, 134], [286, 94, 290, 134]]) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) rr(g, x, y, 1, 1, B.pick(st, 0.56 + (B.vnoise(x * 0.3, y * 0.2, 24) - 0.5) * 0.5 + (y === y0 || x === x0 ? 0.3 : 0) - (x === x1 - 1 ? 0.3 : 0), x, y));
    for (let i = 0; i < 11; i++) { const t0 = R0(93 - i * 0.55), b0 = R0(134 + i * 0.75); for (let y = t0; y < b0; y++) { const v = (y - t0) / (b0 - t0) * 4, f = v - Math.floor(v); rr(g, 290 + i, y, 1, 1, B.pick(st, i === 10 ? 0.86 : i === 0 ? 0.06 : f < 0.1 ? 0.14 : 0.46 + (B.vnoise(i * 0.4, y * 0.2, 25) - 0.5) * 0.5 + (f < 0.2 ? 0.16 : 0), 290 + i, y)); } rr(g, 290 + i, t0, 1, 1, '#b4aa94'); rr(g, 290 + i, b0, 1, 2, '#2a2620'); }   // 往外推開的石門，靠近看的人那邊比較高
  };
  // 青石井欄：一塊一塊弧形的石頭，水面離井口不到一尺，透出仙脈的光
  const spiritWell = (g, R) => {
    const B = P(), cx = 160, top = 138, rx = 34, ry = 9, side = 14, st = B.rampOf('#74827f', 0.95);
    // 井口往上冒的淡青仙氣：越往上越淡、越寬，用網點不用一整片半透明
    for (let y = 62; y < top; y++) { const v = (y - 62) / (top - 62), w = 15 + (top - y) * 0.24 + Math.sin(y * 0.15) * 3; for (let x = -R0(w); x <= w; x++) { const s = (B.vnoise(x * 0.16 + Math.sin(y * 0.09) * 1.4, y * 0.05, 28) - 0.42) * 1.1 + (1 - Math.abs(x) / w) * 0.52; if (B.pick([0, 1], cl01(s * Math.pow(v, 0.7) * 1.5), cx + x, y)) rr(g, cx + x, y, 1, 1, 'rgba(150,255,236,0.24)'); } }
    ell(g, cx, top + side + 2, rx + 4, ry + 1, 'rgba(0,0,0,0.34)');   // 井座落地陰影
    for (let x = -rx; x <= rx; x++) {
      const c = Math.sqrt(1 - (x / rx) * (x / rx)), b = R0(ry * c), a = Math.asin(x / (rx + 0.5)) / Math.PI + 0.5;
      for (let j = 0; j < side + b; j++) { const h = j - b + 2, row = Math.floor((h + 20) / 5), f = (h + 20) % 5, u = a * 11 + (row & 1) * 0.5, g0 = u - Math.floor(u), joint = f === 0 || g0 < 0.09; if (h < 0) continue; rr(g, cx + x, top + j, 1, 1, B.pick(st, joint ? 0.05 : 0.84 - a * 0.66 + (B.hash(Math.floor(u), row, 26) - 0.5) * 0.2 + (B.vnoise(x * 0.3, j * 0.3, 27) - 0.5) * 0.4 + (f === 1 ? 0.12 : f === 4 ? -0.1 : 0), cx + x, top + j)); }
    }
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {   // 井口一圈、井壁、水面
      const d = x * x / (rx * rx) + y * y / (ry * ry); if (d > 1.02) continue; const e = x * x / ((rx - 7) * (rx - 7)) + (y - 1) * (y - 1) / ((ry - 3) * (ry - 3)), wv = B.vnoise(x * 0.16, y * 0.9, 29);
      let c; if (e > 1) { const an = Math.atan2(y * 3.6, x), k = (an / Math.PI + 1) * 7; c = B.pick(st, k - Math.floor(k) < 0.07 ? 0.2 : 0.86 - (x / rx) * 0.14 + (y > 0 ? 0.06 : -0.06) + (B.vnoise(x * 0.3, y * 0.6, 30) - 0.5) * 0.3 - (d > 0.94 ? 0.16 : 0), cx + x, top + y); } else if (y < -ry + 5 || e > 0.86) c = y < 0 ? '#27504e' : '#4c9c96'; else c = wv > 0.72 ? '#d2fff6' : wv > 0.58 ? '#8cecdc' : wv > 0.4 ? '#5accc2' : '#3cacaa';
      rr(g, cx + x, top + y, 1, 1, c);
    }
    for (const [mx, my, w] of [[-31, 6, 6], [-15, 13, 7], [20, 9, 6], [6, 15, 8], [-8, 9, 4]]) for (let i = 0; i < w; i++) { rr(g, cx + mx + i, top + my + (i % 3 === 1 ? -1 : 0), 1, 2, i & 1 ? '#4a7a54' : '#345c44'); if (i % 3 === 0) rr(g, cx + mx + i, top + my + 2, 1, 1, '#68a068'); }   // 井沿濕潤青苔
    for (const x of [cx - 24, cx + 19]) { rr(g, x + 5, top + 4, 1, 13, 'rgba(8,12,16,0.4)'); rr(g, x, top + 3, 5, 13, '#e8dcb4'); rr(g, x, top + 3, 1, 13, '#fff4d0'); rr(g, x + 4, top + 5, 1, 11, '#c0b084'); rr(g, x + 1, top + 5, 3, 4, '#b03028'); rr(g, x + 2, top + 6, 1, 1, '#e8806c'); for (const k of [10, 12, 14]) rr(g, x + 1, top + k, 3, 1, '#8a4a38'); rr(g, x, top + 15, 1, 1, '#746a50'); }   // 舊封條
    for (let i = 0; i < 20; i++) rr(g, cx - 44 + R0(R() * 88), 52 + R0(R() * 80), 1, 1, R() < 0.5 ? '#a0fff0' : '#fff0b0');   // 飄起來的光點
  };
  const cl01 = (v) => Math.max(0, Math.min(1, v));
  const xianWell = (g0, R) => {
    const B = P(), g = B.sheet(), T = '#6cf0dc', W = '#ffc070';
    const wall = B.sheet((q) => cellarWall(q, 135, 14)), ground = B.sheet((q) => B.street(q, 134, '#6c6254', { hz: 90, rowH: 12, bw: 31, seed: 14, moss: '#4c7050', worn: (x, y) => Math.max(0, 1 - Math.abs(Math.hypot((x - 160) / 62, (y - 152) / 17) - 1) * 1.6), tone: (x, y) => (y < 139 ? -0.2 * (139 - y) / 5 : 0) }));
    B.nightfall(wall, { amb: '#6c6678', sat: 0.86, steps: 7, lamps: [[160, 122, 84, 1, T], [201, 78, 58, 1, W], [12, 46, 66, 1, W], [271, 122, 34, 0.5, W]] }); for (let y = 0; y < 34; y++) rr(wall, 0, y, 320, 1, `rgba(8,7,12,${(0.6 - y * 0.0176).toFixed(3)})`);
    B.nightfall(ground, { amb: '#706a7a', sat: 0.86, steps: 7, lamps: [[160, 146, 96, 1, T], [36, 146, 60, 0.4, W], [271, 140, 44, 0.6, W]] });
    B.paste(g, wall); wellDoor(g);
    // 牆上的石龕，裡面是油布包好的手札
    rr(g, 100, 103, 15, 14, '#1a1610'); rr(g, 98, 100, 19, 3, '#7a705e'); rr(g, 98, 100, 19, 1, '#a89c84'); for (const x of [98, 115]) { rr(g, x, 103, 2, 14, '#6a604e'); rr(g, x, 103, 1, 14, '#8e8268'); } rr(g, 97, 117, 21, 3, '#7a705e'); rr(g, 97, 117, 21, 1, '#b0a488'); rr(g, 97, 120, 21, 1, '#2a241c');
    rr(g, 102, 112, 11, 5, '#7a5a30'); rr(g, 102, 112, 11, 1, '#b8925a'); rr(g, 102, 116, 11, 1, '#4e3818'); rr(g, 106, 111, 2, 6, '#4a3418'); rr(g, 105, 110, 4, 1, '#c8a868');
    // 壁上的油燈：鐵架、銅盞、一點火
    rr(g, 197, 84, 8, 1, '#2a2420'); rr(g, 200, 84, 2, 6, '#2a2420'); rr(g, 197, 81, 8, 3, '#8a6a3a'); rr(g, 197, 81, 8, 1, '#d8b068'); rr(g, 198, 84, 6, 1, '#5a4224'); rr(g, 200, 77, 2, 4, '#ff9a3c'); rr(g, 200, 78, 2, 3, '#ffd070'); rr(g, 200, 80, 2, 1, '#fff4c8'); rr(g, 201, 76, 1, 1, '#ff9a3c'); B.ditherGlow(g, 201, 78, 22, '#ffb860', 0.34);
    B.paste(g, ground); const steps = B.sheet(wellStairs); B.nightfall(steps, { amb: '#8c8290', sat: 0.94, steps: 7, lamps: [[16, 46, 70, 1, '#ffd8a0'], [124, 134, 60, 0.7, T]] }); B.paste(g, steps); spiritWell(g, R); B.paste(g0, g);
  };

  // ---------- 二、縣衙公堂 ----------
  // 高台上一張公案，後面海水朝日的大屏風；兩旁是牌架、水火棍，左前角一面堂鼓
  const RAMP = (c, k) => P().rampOf(c, k);
  // 朱漆大柱：左邊受光、中間一道漆光，上下鎏金箍，底下鼓形石礎
  const redPillar = (g, x, w, y0, y1, c = '#a4322a') => {
    const B = P(), pal = RAMP(c);
    for (let i = 0; i < w; i++) { const u = i / (w - 1), hi = Math.abs(u - 0.26) < 0.1 ? 0.2 : 0; for (let y = y0; y < y1; y++) rr(g, x + i, y, 1, 1, B.pick(pal, 0.74 - u * 0.62 + hi + (B.vnoise(i * 0.5 + x, y * 0.06, 4) - 0.5) * 0.26 - Math.max(0, 1 - (y - y0) / 26) * 0.28, x + i, y)); }
    for (const [y, h] of [[y0 + 6, 3], [y1 - 9, 2]]) for (let i = -1; i < w + 1; i++) { const u = i / w; rr(g, x + i, y, 1, h, u < 0.2 ? '#ffe28a' : u < 0.62 ? '#d8a63c' : '#8a5e1e'); rr(g, x + i, y + h, 1, 1, '#3a120c'); }
    const st = RAMP('#8e8a84', 0.8); for (let j = 0; j < 7; j++) { const e = [1, 2, 3, 3, 3, 2, 2][j]; for (let i = -e; i < w + e; i++) rr(g, x + i, y1 - 1 + j, 1, 1, B.pick(st, 0.8 - (i + e) / (w + e * 2) * 0.62 - (j > 4 ? 0.2 : 0) + (j === 0 ? 0.1 : 0) + (B.hash(x + i, j, 2) - 0.5) * 0.12, x + i, j)); }
  };
  // 祥雲：白底藍影的一朵，f 左右翻
  const LUCKY = ['.......www..........', '.....wwwwww...ww....', '...wwwwbbwwwwwwwww..', '.wwwwwbwwbwwwbbbwww.', 'wwbbwwwbbwwwbwwwbwww', 'wbwwbwwwwwwwwbbwwwwb', '.bwwwwbbbwwwwwwwwbb.', '..bbbbb..bbbbbbbb...'];
  // 海水朝日屏風：外面一圈雕花木框，畫面分成三扇
  const seaScreen = (g, x0, y0, w, h) => {
    const B = P(), x1 = x0 + w, y1 = y0 + h, cx = x0 + (w >> 1), sky = ['#a8824a', '#c49c60', '#d8b67c', '#e8cc98', '#f2dcb0', '#fbeccb'], sea = y0 + R0(h * 0.56);
    B.planks(g, x0 - 5, y0 - 5, x1 + 5, y1 + 5, '#5c3220', { bw: 7, seed: 3, eave: 0 }); rr(g, x0 - 5, y0 - 5, w + 10, 1, '#a8683c'); rr(g, x0 - 5, y0 - 5, 1, h + 10, '#a8683c'); rr(g, x0 - 1, y0 - 1, w + 2, h + 2, '#d8a840'); rr(g, x0 - 1, y1, w + 2, 1, '#8a5e20');
    for (let x = x0 - 3; x < x1 + 3; x += 5) { rr(g, x, y0 - 4, 3, 1, '#c89038'); rr(g, x + 1, y0 - 3, 1, 1, '#c89038'); }
    for (let y = y0; y < sea + 4; y++) for (let x = x0; x < x1; x++) { const d = Math.hypot(x - cx, (y - y0 - 20) * 1.1); rr(g, x, y, 1, 1, B.pick(sky, 0.34 + (y - y0) / (sea - y0) * 0.26 + Math.max(0, 0.42 - d / 80) + (B.vnoise(x * 0.09, y * 0.16, 6) - 0.5) * 0.2, x, y)); }
    const R = 11, sy = y0 + 20; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > R + 0.3) continue; rr(g, cx + i, sy + j, 1, 1, d > R - 0.8 ? '#a82018' : B.pick(['#c02a1e', '#d83a28', '#ec5a38', '#f88858'], 0.62 - (i + j) / 30, i, j)); }
    const C = { w: '#fffaf0', b: '#8ab0cc' }; for (const [x, y, f] of [[x0 + 5, y0 + 9, 0], [x1 - 27, y0 + 5, 1], [x0 + 20, y0 + 25, 1], [x1 - 40, y0 + 24, 0]]) B.rows(g, x, y, LUCKY, C, f);
    // 一層一層的浪：每一片浪是同心的弧，後排先畫
    rr(g, x0, sea + 2, w, y1 - sea - 2, '#24547e');
    for (let r = 0; r < 5; r++) { const by = sea + 6 + r * 6, n = 14; for (let cxx = x0 - n + (r & 1 ? 7 : 0); cxx < x1 + n; cxx += n) for (let j = -8; j <= 1; j++) for (let i = -8; i <= 8; i++) { const X = cxx + i, Y = by + j, d = Math.hypot(i, j * 1.05); if (d > 8 || X < x0 || X >= x1 || Y >= y1) continue; rr(g, X, Y, 1, 1, d > 7 ? '#fbf8ec' : d > 5.6 ? '#7cb0c8' : d > 4.4 ? '#e4eee8' : d > 2.8 ? '#3e7ea6' : '#24547e'); } }
    for (const [x, f] of [[x0 + 14, 0], [x1 - 30, 1]]) B.rows(g, x, sea - 7, ['......ww.....', '....wwbbw....', '...wbb..bw...', '..wbb...ww...', '..wb..wbb....', '.wbbb........', '.wbdbb.......', 'wbbddbbb..ww.', 'wbdddddbbbbbw'], { w: '#fffaf0', b: '#6aa4c4', d: '#2e6490' }, f);   // 捲起來的浪頭
    for (const k of [0.27, 0.73]) { const x = x0 + R0(w * k); rr(g, x - 1, y0, 3, h, '#5c3220'); rr(g, x - 1, y0, 1, h, '#a8683c'); rr(g, x + 1, y0, 1, h, '#2e160c'); }   // 三扇中間的框
  };
  // 公案：紅緞桌圍繡金花、下緣金穗，桌上籤筒、筆架、印盒、驚堂木、卷宗
  const courtDesk = (g, cx, y, w, h) => {
    const B = P(), x0 = cx - (w >> 1), pal = RAMP('#b42c26');
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) rr(g, x0 + i, y + j, 1, 1, B.pick(pal, 0.6 + Math.sin(i * 0.62) * 0.13 - j / h * 0.2 - i / w * 0.12 - (i < 1 || i > w - 2 ? 0.2 : 0), x0 + i, y + j));
    for (let i = 0; i < w; i++) { rr(g, x0 + i, y + 3, 1, 1, i & 1 ? '#ffdc7a' : '#d09a34'); rr(g, x0 + i, y + h - 1 + (i & 1), 1, 1, '#d8a83c'); rr(g, x0 + i, y + h - 2, 1, 1, '#f0c860'); }
    B.rows(g, cx - 7, y + 6, ['.....ggggg.....', '...gg..g..gg...', '..g..ggggg..g..', '.g.gg.ggg.gg.g.', '.gggg.ggg.gggg.', '.g.gg.ggg.gg.g.', '..g..ggggg..g..', '...gg..g..gg...', '.....ggggg.....'].slice(0, h - 8), { g: '#f0c04c' });
    for (const s of [-1, 1]) B.rows(g, cx + s * (w / 2 - 9) - 4, y + 7, ['..ggg....', '.g...g.g.', '.g.g..g..', '..gg.g.g.', '....g....'], { g: '#e0a83c' }, s > 0);
    B.planks(g, x0 - 3, y - 4, x0 + w + 3, y, '#7a4428', { bw: 4, horiz: 1, seed: 6, eave: 0 }); rr(g, x0 - 3, y - 4, w + 6, 1, '#c88a58'); rr(g, x0 - 3, y, w + 6, 1, '#2e140c');
    const at = (dx) => cx + dx;
    for (const [dx, c] of [[-25, '#c23a2c'], [-18, '#3a6a4a']]) { for (let i = 0; i < 4; i++) { rr(g, at(dx) + i, y - 14 - (i * 5 + dx) % 3, 1, 7, i & 1 ? '#f0dcae' : '#d8bc84'); rr(g, at(dx) + i, y - 14 - (i * 5 + dx) % 3, 1, 1, c); } rr(g, at(dx) - 1, y - 9, 6, 6, '#8a5a34'); rr(g, at(dx) - 1, y - 9, 1, 6, '#c08a58'); rr(g, at(dx) + 4, y - 9, 1, 6, '#5a3420'); rr(g, at(dx) - 1, y - 7, 6, 1, '#e0b048'); }   // 籤筒
    rr(g, at(12), y - 6, 6, 3, '#f0e6cc'); rr(g, at(12), y - 6, 6, 1, '#ffffff'); rr(g, at(12), y - 4, 6, 1, '#b8a880');   // 卷宗
    rr(g, at(-11), y - 4, 5, 2, '#4a2416'); rr(g, at(-11), y - 4, 5, 1, '#9a5a38');   // 驚堂木
    rr(g, at(21), y - 9, 7, 6, '#e0b040'); rr(g, at(21), y - 9, 7, 1, '#ffe48a'); rr(g, at(21), y - 9, 1, 6, '#ffe48a'); rr(g, at(27), y - 9, 1, 6, '#9a6a20'); rr(g, at(23), y - 11, 3, 2, '#c83a2c');   // 黃綢包著的印
  };
  // 牌架：紅漆金邊的長牌，牌面一個虎頭（不寫字）
  const TIGER = ['.gg...gg.', 'gggg.gggg', '.ggggggg.', '.gkgggkg.', '.ggggggg.', 'g.gkkkg.g', '.g.ggg.g.', '...g.g...'];
  const courtBoard = (g, x, y, h) => {
    const B = P(); rr(g, x + 7, y - h + 24, 2, h - 26, '#6a3a24'); rr(g, x + 7, y - h + 24, 1, h - 26, '#a8683c'); rr(g, x + 1, y - 3, 14, 3, '#4a281a'); rr(g, x + 1, y - 3, 14, 1, '#8a5434'); rr(g, x, y, 16, 1, 'rgba(8,6,12,0.4)');
    for (let j = 0; j < 26; j++) for (let i = 0; i < 16; i++) { const e = j < 3 ? 3 - j : 0; if (i < e || i > 15 - e) continue; const edge = i === e || i === 15 - e || j === 25 || j === 0; rr(g, x + i, y - h + j, 1, 1, edge ? (i < 8 && j < 25 ? '#ffd870' : '#a87424') : B.pick(RAMP('#b03026'), 0.64 - i / 40 - j / 80 + (B.vnoise(i * 0.4 + x, j * 0.2, 5) - 0.5) * 0.24, x + i, j)); }
    B.rows(g, x + 3, y - h + 7, TIGER, { g: '#f0c458', k: '#2a0e0a' }); rr(g, x + 3, y - h + 19, 10, 1, '#d8a440'); rr(g, x + 5, y - h + 21, 6, 1, '#d8a440');
  };
  // 水火棍：上紅下黑，立在木架上
  const courtStaves = (g, x, y, n) => {
    for (let i = 0; i < n; i++) { const X = x + 3 + i * 6, top = y - 42 + (i & 1); rr(g, X, top, 3, 25, '#c23428'); rr(g, X, top, 1, 25, '#f07258'); rr(g, X + 2, top, 1, 25, '#7a1c18'); rr(g, X, top + 25, 3, y - top - 27, '#26222c'); rr(g, X, top + 25, 1, y - top - 27, '#5a5664'); rr(g, X, top + 24, 3, 1, '#e0b048'); rr(g, X, top, 3, 1, '#ffa888'); }
    for (const yy of [y - 30, y - 10]) { rr(g, x, yy, n * 6 + 3, 3, '#6e3e26'); rr(g, x, yy, n * 6 + 3, 1, '#b87a4c'); rr(g, x, yy + 3, n * 6 + 3, 1, '#26120a'); }
    for (const X of [x - 1, x + n * 6 + 1]) { rr(g, X, y - 33, 3, 33, '#6e3e26'); rr(g, X, y - 33, 1, 33, '#b87a4c'); rr(g, X - 2, y - 2, 7, 2, '#4a281a'); }
  };
  // 堂鼓：架在四腳木架上的大鼓
  const courtDrum = (g, x, y, r) => {
    const B = P(), cy = y - 13 - r;
    for (const [a, b] of [[-r + 1, -r - 2], [r - 1, r + 2]]) { BGX.line(g, x + a, cy + 4, x + b, y - 1, '#4a281a', 3); BGX.line(g, x + a - 1, cy + 4, x + b - 1, y - 1, '#9a5c38', 1); } rr(g, x - r - 1, y - 8, r * 2 + 3, 2, '#6e3e26'); rr(g, x - r - 1, y - 8, r * 2 + 3, 1, '#a8683c');
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.4) continue; rr(g, x + i, cy + j, 1, 1, d > r - 2.4 ? B.pick(RAMP('#b03026'), 0.6 - (i + j) / r * 0.26, i, j) : B.pick(RAMP('#dcc598'), 0.66 - (i + j) / r * 0.12 - (d < 4 ? 0.14 : 0) + (B.vnoise(i * 0.3, j * 0.3, 8) - 0.5) * 0.24, i + 60, j + 60)); }
    for (let a = 0; a < 12; a++) { const q = a / 12 * 6.283; rr(g, x + Math.cos(q) * (r - 0.6), cy + Math.sin(q) * (r - 0.6), 1, 1, '#ffd870'); }
    BGX.line(g, x + r - 1, cy - r - 3, x + r + 5, cy - r + 6, '#c89058', 1); BGX.disc(g, x + r - 1, cy - r - 3, 1, '#d8382c');
  };
  // 六角宮燈
  const palaceLamp = (g, x, y0, y, on) => {
    rr(g, x, y0, 1, y - y0, '#3a2014'); rr(g, x - 6, y, 13, 2, '#8a2a22'); rr(g, x - 6, y, 13, 1, '#d8a440'); for (const s of [-1, 1]) { rr(g, x + s * 7, y - 1, 1, 2, '#d8a440'); rr(g, x + s * 7, y + 2, 1, 7, '#c8342a'); }
    for (let j = 0; j < 11; j++) for (let i = -5; i <= 5; i++) { const f = i === -5 || i === 5 || i === -2 || i === 2; rr(g, x + i, y + 2 + j, 1, 1, f ? '#8a2a22' : on ? (Math.abs(i) < 2 ? '#fff4c8' : i < 0 ? '#ffdc94' : '#f4b862') : Math.abs(i) < 2 ? '#f4e6c4' : i < 0 ? '#e4d0a4' : '#c0a878'); }
    rr(g, x - 6, y + 13, 13, 2, '#8a2a22'); rr(g, x - 6, y + 13, 13, 1, '#d8a440'); rr(g, x, y + 15, 1, 6, '#c8342a'); rr(g, x - 1, y + 16, 3, 2, '#e0b048');
  };
  const candleStand = (g, x, y, on) => { rr(g, x, y - 26, 1, 25, '#c89a48'); rr(g, x + 1, y - 26, 1, 25, '#6a4418'); rr(g, x - 3, y - 2, 8, 2, '#8a6024'); rr(g, x - 3, y - 2, 8, 1, '#e0b860'); rr(g, x - 3, y - 27, 8, 1, '#e0b860'); rr(g, x - 1, y - 33, 3, 6, '#e8e0d0'); rr(g, x + 1, y - 33, 1, 6, '#b8a890'); if (on) { rr(g, x, y - 37, 1, 3, '#ffc850'); rr(g, x, y - 36, 1, 2, '#fff8d8'); } };
  const yamen = (g0, R, day) => {
    const B = P(), W = '#ffb868', q = B.sheet(), F = 126;
    // 牆板、天花、彩畫的橫樑
    B.planks(q, 0, 0, 320, F, '#5e2e22', { bw: 11, seed: 4, eave: 30 }); B.planks(q, 0, 100, 320, F, '#4a241c', { bw: 11, seed: 9, eave: 2 }); rr(q, 0, 98, 320, 2, '#9a5a38'); rr(q, 0, 100, 320, 1, '#20100c');
    for (let y = 0; y < 13; y++) for (let x = 0; x < 320; x++) { const k = (x + 6) % 40, z = Math.abs(k - 20), e = y === 0 || y === 11; rr(q, x, y, 1, 1, y === 12 ? '#180c0a' : e ? '#d8a440' : z + Math.abs(y - 6) * 1.6 < 8 ? (z < 3 && Math.abs(y - 6) < 2 ? '#f0c04c' : '#b03028') : z > 17 ? '#e0c078' : z + Math.abs(y - 6) * 1.6 < 11 ? '#e8dcb8' : B.pick(['#1c4a56', '#24606a', '#30787e'], 0.6 - y / 18, x, y)); }
    B.plinth(q, 0, F - 2, 320, 131, '#77747a', 8); rr(q, 0, F - 3, 320, 1, '#2a1410');
    // 後面的兩根柱子、屏風、匾額
    for (const x of [74, 236]) redPillar(q, x, 10, 13, 112);
    seaScreen(q, 100, 37, 120, 62);
    rr(q, 124, 15, 72, 1, '#20100c'); B.planks(q, 125, 14, 195, 33, '#7a4a20', { bw: 6, horiz: 1, seed: 2, eave: 0 }); for (let x = 126; x < 194; x += 4) { rr(q, x, 15, 2, 1, '#f0c860'); rr(q, x + 1, 31, 2, 1, '#b07c2c'); } rr(q, 125, 14, 70, 1, '#ffe08a'); rr(q, 125, 32, 70, 1, '#6a4418'); Glyph201.plaque(q, 160, 16, '明鏡高懸', { gap: 3, flat: 1 });
    // 高台：石砌的台座、木台面、中間兩級踏步
    B.planks(q, 70, 108, 250, 117, '#7a4a30', { bw: 9, horiz: 1, seed: 5, eave: 4 }); rr(q, 70, 117, 180, 2, '#c08a58'); rr(q, 70, 119, 180, 1, '#24120c'); B.plinth(q, 70, 119, 250, 130, '#8a8078', 6);
    for (let x = 74; x < 246; x += 13) if (x + 11 < 128 || x > 192) { rr(q, x, 121, 11, 1, '#5a544e'); rr(q, x, 121, 1, 6, '#5a544e'); rr(q, x + 1, 127, 11, 1, '#c0b8ac'); rr(q, x + 11, 121, 1, 7, '#c0b8ac'); rr(q, x + 4, 124, 4, 1, '#5a544e'); rr(q, x + 5, 125, 3, 1, '#c0b8ac'); }
    for (const [x0, x1, y] of [[132, 188, 122], [128, 192, 127]]) { B.plinth(q, x0, y, x1, y + 5, '#a09890', x0); rr(q, x0, y, x1 - x0, 1, '#d0c8bc'); }
    // 地上的方磚，中間被人跪亮了
    B.street(q, 130, '#74747a', { hz: 70, rowH: 15, bw: 32, seed: 3, worn: (x, y) => Math.max(0, 1 - Math.hypot((x - 160) / 70, (y - 162) / 18)), tone: (x, y) => (y < 136 ? -0.24 * (136 - y) / 6 : 0) });
    for (const x of [138, 184]) { for (let j = 0; j < 8; j++) for (let i = -13; i <= 13; i++) if (Math.abs(i) < 13 - (j < 1 || j > 6 ? 1 : 0)) rr(q, x + i, 158 + j, 1, 1, B.pick(RAMP('#8c8680'), 0.56 - j * 0.02 + (B.vnoise(i * 0.24 + x, j * 0.4, 3) - 0.5) * 0.44 + (j === 0 ? 0.2 : j === 7 ? -0.34 : 0) + (Math.abs(i) < 6 && j > 1 && j < 6 ? 0.14 : 0), x + i, j)); }   // 兩塊跪石
    // 太師椅、知縣、公案
    B.planks(q, 147, 72, 174, 104, '#6a3622', { bw: 6, seed: 7, eave: 0 }); for (let y = 75; y < 104; y++) for (let x = 150; x < 171; x++) rr(q, x, y, 1, 1, B.pick(RAMP('#c8904a'), 0.7 - (x - 150) / 60 + ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0 ? -0.16 : 0), x, y)); rr(q, 146, 71, 29, 2, '#b87848'); rr(q, 146, 71, 2, 33, '#b87848'); rr(q, 173, 73, 2, 31, '#30160e'); rr(q, 157, 69, 7, 2, '#b87848'); rr(q, 158, 69, 5, 1, '#e0b048'); for (const x of [144, 175]) { rr(q, x, 72, 2, 2, '#e0b048'); rr(q, x, 89, 3, 2, '#a86a40'); }
    B.folk(q, 160, 99, { style: ['wusha', 'mustache'], cloth: '#2f5c86', clothS: '#21425f', accent: '#f0c860', acc: '#1a1a2a', hair: '#2b2230', skin: '#f0c8a0', fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', trait: 'badge' } });
    courtDesk(q, 160, 101, 62, 17);
    // 兩旁：牌架、水火棍、堂鼓，右邊是師爺記口供的小案
    courtStaves(q, 50, 140, 3); courtStaves(q, 248, 140, 3); courtBoard(q, 27, 143, 60); courtBoard(q, 277, 143, 60);
    for (const x of [0, 308]) redPillar(q, x, 12, 0, 140); candleStand(q, 92, 117, 0); candleStand(q, 227, 117, 0);
    courtDrum(q, 20, 153, 10); B.bench(q, 288, 136, 30, 13, '#7a4a30', { d: 4 }); rr(q, 293, 133, 11, 4, '#f0e6cc'); rr(q, 293, 133, 11, 1, '#ffffff'); for (let i = 0; i < 4; i++) rr(q, 295 + i * 2, 134, 1, 2, '#8a7a68'); rr(q, 307, 131, 4, 5, '#4a7a8a'); rr(q, 307, 131, 1, 5, '#8ab8c0'); rr(q, 308, 126, 1, 5, '#8a5a34'); rr(q, 310, 127, 1, 4, '#c08a58');
    palaceLamp(q, 60, 13, 24); palaceLamp(q, 260, 13, 24);
    // 光：白天從大堂敞開的前面照進來，夜裡靠宮燈和台上兩支蠟燭
    const lamps = day ? [[160, 178, 180, 0.6, '#fff0d4'], [160, 80, 110, 0.42, '#ffe4b8'], [60, 32, 44, 0.4, W], [260, 32, 44, 0.4, W]] : [[60, 34, 62, 0.85, W], [260, 34, 62, 0.85, W], [93, 82, 58, 1, W], [228, 82, 58, 1, W], [160, 92, 60, 0.7, W], [160, 34, 60, 0.6, W], [160, 158, 104, 0.8, W]];
    B.nightfall(q, { amb: day ? '#b4a8aa' : '#58547a', lamps, sat: 0.92, steps: 7 });
    palaceLamp(q, 60, 13, 24, 1); palaceLamp(q, 260, 13, 24, 1); for (const x of [60, 260]) B.ditherGlow(q, x, 31, 18, '#ffc060', 0.36);
    if (!day) for (const x of [92, 227]) { candleStand(q, x, 117, 1); B.ditherGlow(q, x, 82, 14, '#ffc868', 0.5); }
    B.paste(g0, q);
  };

  // ---------- 三、橋頭葉家的空院子（十年沒人住：院牆塌了一截，看得到溪和石橋；樹和草照季節） ----------
  // 單孔石橋（側面）：x0～x1 橋的兩頭、yb 水邊、top 橋面最高的地方；拱圈一塊一塊的石頭，兩邊有望柱欄杆
  const stoneArch = (g, x0, x1, yb, top, c, sn) => {
    const B = P(), cx = (x0 + x1) / 2, W = (x1 - x0) / 2, pal = RAMP(c, 0.9), rx = W * 0.5, ry = (yb - top) * 0.7, deck = (x) => { const u = (x - cx) / W; return top + (yb - 6 - top) * Math.pow(Math.abs(u), 1.7); };
    for (let x = Math.max(0, R0(x0)); x < Math.min(320, x1); x++) for (let y = R0(deck(x)); y < yb + 1; y++) {
      const ax = (x - cx) / rx, ay = (yb + 1 - y) / ry, d = Math.sqrt(ax * ax + ay * ay); if (d < 1) { if (d > 0.8 && x < cx + rx * 0.7 && ax < 0) rr(g, x, y, 1, 1, sh(c, -0.46)); continue; }
      let t; if (d < 1.2) { const a = Math.atan2(ay, ax) * 6.2; t = 0.7 - ax * 0.16 + (B.hash(Math.floor(a), 2, 5) - 0.5) * 0.3 - (a - Math.floor(a) < 0.16 ? 0.4 : 0); } else { const row = Math.floor((y - top) / 4), bx = x + (row & 1) * 5, q = B.hash(Math.floor(bx / 10), row, 6); t = 0.5 + (q - 0.5) * 0.34 + (B.vnoise(x * 0.2, y * 0.24, 4) - 0.5) * 0.34 - ((y - top) % 4 < 1 ? 0.24 : 0) - (bx % 10 < 1 ? 0.2 : 0) - (x - cx) / W * 0.08; }
      rr(g, x, y, 1, 1, B.pick(pal, t, x, y));
    }
    for (let x = Math.max(0, R0(x0)); x < Math.min(320, x1); x++) { const y = R0(deck(x)); rr(g, x, y - 1, 1, 2, sn ? sn[4] : sh(c, 0.3)); rr(g, x, y - 6, 1, 1, sn ? sn[4] : sh(c, 0.22)); rr(g, x, y - 5, 1, 1, sh(c, -0.12)); if ((x - R0(x0)) % 9 === 4) { rr(g, x - 1, y - 8, 3, 8, c); rr(g, x - 1, y - 8, 1, 8, sh(c, 0.24)); rr(g, x + 1, y - 8, 1, 8, sh(c, -0.26)); rr(g, x - 1, y - 9, 3, 1, sn ? sn[4] : sh(c, 0.34)); } }
  };
  // 老院牆：灰泥剝落露出磚，頂上一排瓦；heap 是塌掉的那一截（高高低低的殘牆和碎磚）
  const oldWall = (g, x0, x1, y0, y1, sn, seed, ss) => { const B = P(); B.plaster(g, x0, y0, x1, y1, '#cdbb98', { seed, eave: 4, damp: 12, dampC: '#76805e', brick: '#a07458' }); B.plinth(g, x0, y1 - 4, x1, y1 + 1, '#8a8478', seed); B.tiles(g, x0 - 2, x1 + 2, y0 - 6, y0, '#565c68', { inset: 0, curl: 0, pitch: 3, seed, snow: sn, moss: sn ? null : ss === 2 ? '#8a7c40' : '#66803e' }); };
  const wallHeap = (g, x0, x1, y1, h, sn, seed) => {
    const B = P(), bp = RAMP('#a07458'), sp = RAMP('#bfae8c');
    for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), n = B.vnoise((x >> 2) * 0.9, 1, seed), top = y1 - Math.max(3, R0((h * (0.2 + 0.8 * Math.pow(u, 2.2)) + n * 7) / 3) * 3); for (let y = top; y < y1; y++) { const row = (y1 - y) / 3 | 0, bx = x + (row & 1) * 3, plas = B.vnoise(x * 0.14, y * 0.2, seed + 3) > 0.62; let col = plas ? B.pick(sp, 0.6 - (y - top) * 0.01, x, y) : (y1 - y) % 3 === 0 || bx % 6 === 0 ? '#5e4a3c' : B.pick(bp, 0.5 + (B.hash(bx / 6 | 0, row, seed) - 0.5) * 0.6, x, y); if (y === top) col = sn ? sn[4] : sh(col, 0.3); rr(g, x, y, 1, 1, col); } if (sn) rr(g, x, top + 1, 1, 1, sn[3]); }
    for (let i = 0; i < 16; i++) { const x = x0 - 6 + B.hash(i, 1, seed) * (x1 - x0 + 4), y = y1 + B.hash(i, 2, seed) * 7 - 1, w = 3 + (i % 3); rr(g, x, y + 1, w + 1, 1, 'rgba(20,14,10,0.35)'); rr(g, x, y - 1, w, 2, i % 3 ? '#9a6e54' : '#6a6e78'); rr(g, x, y - 1, w, 1, sn ? sn[4] : i % 3 ? '#c09070' : '#9096a0'); }
  };
  // 老桃樹：粗短扭曲的樹幹，有樹洞，一邊的枝幹枯了，用木叉撐著
  const oldPeach = (g, x, y, ss, sn) => {
    const B = P(), c = '#604434', lf = sn ? null : B.leafPal('peach', ss, true);
    rr(g, x - 15, y, 32, 2, 'rgba(14,10,18,0.26)'); rr(g, x - 9, y + 2, 22, 1, 'rgba(14,10,18,0.2)');
    B.bough(g, x - 4, y - 34, 47, c, { seed: 6, lean: -0.8, w: 6, spread: 1.1, depth: 3, size: 7.4, leaf: lf, snow: sn });
    B.bough(g, x + 5, y - 36, 50, c, { seed: 3, lean: 0.56, w: 6, spread: 1.15, depth: 3, size: 7.4, leaf: lf, snow: sn });
    for (const [p, a, b] of [[[[x - 21, y + 2], [x - 13, y - 1], [x - 5, y - 12]], 1, 5], [[[x + 21, y + 1], [x + 13, y - 1], [x + 5, y - 11]], 1, 5], [[[x - 11, y + 4], [x - 7, y - 3], [x - 3, y - 14]], 2, 6], [[[x + 11, y + 4], [x + 8, y - 3], [x + 4, y - 14]], 2, 6], [[[x - 1, y + 4], [x - 4, y - 8], [x - 2, y - 26], [x - 8, y - 40]], 4, 6], [[[x + 4, y + 2], [x + 5, y - 12], [x + 1, y - 26], [x + 9, y - 42]], 5, 6], [[[x, y - 3], [x + 1, y - 18], [x + 1, y - 34]], 8, 7]]) B.limb(g, p, a, b, c);
    for (let j = 0; j < 36; j++) for (let i = -9; i < 10; i++) { const n = B.vnoise((i + Math.sin(j * 0.16) * 3) * 0.6, j * 0.09, 8); if (Math.abs(i - Math.sin(j * 0.13) * 1.5) < 5 && j > 3 && n > 0.68) rr(g, x + i, y - j, 1, 1, sh(c, -0.42)); else if (i < 0 && i > -5 && j > 3 && n < 0.26) rr(g, x + i, y - j, 1, 1, sh(c, 0.3)); }
    for (let j = -4; j <= 4; j++) { const w = [1, 2, 3, 3, 3, 3, 2, 2, 1][j + 4]; rr(g, x + 1 - w, y - 20 + j, w * 2, 1, '#241410'); rr(g, x - w, y - 20 + j, 1, 1, sh(c, 0.26)); } B.ball(g, x - 6, y - 9, 2, '#6a7a44'); rr(g, x + 5, y - 6, 3, 2, '#7a8a4c');   // 樹洞、青苔
    B.bough(g, x, y - 44, 40, c, { seed: 11, lean: -0.06, w: 5, spread: 1.2, depth: 3, size: 7.4, leaf: lf, snow: sn });
    B.limb(g, [[x + 6, y - 28], [x + 18, y - 34], [x + 30, y - 32]], 3, 2, sh(c, 0.1)); B.limb(g, [[x + 20, y - 34], [x + 27, y - 42]], 2, 1, sh(c, 0.1)); B.limb(g, [[x + 25, y - 33], [x + 34, y - 27]], 1, 1, sh(c, 0.1)); if (sn) rr(g, x + 10, y - 34, 18, 1, sn[4]);   // 枯掉的一枝
    BGX.line(g, x - 31, y - 1, x - 25, y - 40, '#4a3622', 2); BGX.line(g, x - 32, y - 1, x - 26, y - 40, '#9a7848', 1); BGX.line(g, x - 26, y - 40, x - 30, y - 45, '#7a5c36', 1); BGX.line(g, x - 25, y - 40, x - 21, y - 45, '#7a5c36', 1);
    if (ss === 1) for (const [dx, dy] of [[-34, -56], [-20, -66], [-6, -74], [12, -70], [28, -62], [38, -52], [-26, -48]]) { B.ball(g, x + dx, y + dy, 1, '#f08a7a'); }
  };
  // 正屋：瓦掉了幾片、長了草，窗紙破了，門上釘著木條
  const yeHouse = (g, sn, ss) => {
    const B = P(), wd = '#5e4632', T = 126;
    B.townHouse(g, 194, 314, T, { low: 39, up: 0, rf: 25, wall: '#c9b894', beam: wd, tile: '#565c68', stone: '#8a8478', snow: sn, seed: 3, bays: 3, foot: 6, brick: '#9a6e54', inset: 14, curl: 4, moss: sn ? null : ss === 2 ? '#8a7c40' : '#5e7440', lower: (q, e, y0) => {
      for (const [x, w] of [[e[0] + 9, 24], [e[2] + 8, 24]]) {
        B.lattice(q, x, y0 + 10, w, 14, { c: wd, paper: '#a89c7c' }); for (const [dx, dy, a, b] of [[4, 4, 3, 3], [12, 8, 3, 3], [17, 1, 2, 2], [8, 8, 3, 2]]) { rr(q, x + dx, y0 + 10 + dy, a, b, '#1a1416'); rr(q, x + dx, y0 + 10 + dy + b, a - 1, 1, '#d8ceb0'); }
      }
      BGX.line(q, e[0] + 8, y0 + 22, e[0] + 35, y0 + 13, '#3a2a1c', 2); BGX.line(q, e[0] + 8, y0 + 21, e[0] + 35, y0 + 12, '#8a6a48', 1);   // 掉下來一半的窗板
      B.doors(q, e[1] + 7, y0 + 7, 26, T - y0 - 8, '#64462e', { step: 1, seed: 4, stone: '#8f8a80', ring: '#6a5a40' });
      for (const [a, b] of [[12, 8], [22, 26]]) { BGX.line(q, e[1] + 5, y0 + a + 1, e[1] + 35, y0 + b + 1, '#241810', 2); BGX.line(q, e[1] + 5, y0 + a, e[1] + 35, y0 + b, '#9a7a54', 1); BGX.line(q, e[1] + 5, y0 + a - 1, e[1] + 35, y0 + b - 1, '#b8946a', 1); }
      rr(q, e[1] + 17, y0 + 17, 6, 5, '#5a5a60'); rr(q, e[1] + 17, y0 + 17, 6, 1, '#8c8c94'); rr(q, e[1] + 18, y0 + 14, 4, 3, '#44444c'); rr(q, e[1] + 19, y0 + 15, 2, 2, '#241810'); rr(q, e[1] + 19, y0 + 19, 2, 2, '#1a1416');   // 生鏽的鎖
      for (const x of [e[1] + 2, e[2] - 4]) { rr(q, x, y0 + 9, 3, 11 + (x & 3), '#b87a68'); rr(q, x, y0 + 9, 1, 11, '#cc9684'); rr(q, x + 1, y0 + 16, 1, 2, '#c9b894'); rr(q, x, y0 + 22, 2, 2, '#b87a68'); }   // 褪色、撕剩一半的春聯
      for (const [x, s] of [[e[0] + 4, 1], [e[3] - 5, -1]]) for (let i = 0; i < 3; i++) { BGX.line(q, x, y0 + 3 + i * 3, x + s * (9 - i * 3), y0, 'rgba(236,236,240,0.42)', 1); BGX.line(q, x, y0, x + s * 7, y0 + 6, 'rgba(236,236,240,0.26)', 1); }   // 蜘蛛網
    } });
    for (const [x, y, w] of [[222, 74, 7], [264, 70, 6], [270, 73, 5], [290, 80, 7]]) { rr(g, x, y, w, 3, '#221c20'); rr(g, x, y + 1, w, 1, '#6e5238'); rr(g, x - 1, y + 3, 3, 2, '#7a808c'); }   // 掉了瓦，看得到底下的木條
    if (!sn) { const gp = B.grassPal(ss, true); for (const [x, y, h] of [[214, 62, 5], [230, 60, 6], [252, 60, 4], [281, 60, 6], [296, 63, 5], [238, 87, 4], [300, 87, 4]]) B.tuft(g, x, y, h, gp, x); }
  };
  const yeHome = (g0, R, day, o = {}) => {
    const B = P(), g = B.sheet(), ss = o.season || 0, sn = o.snow ? B.snowPal(true) : null, grass = B.grassPal(ss, true), MX = 34;
    B.air(g, R, day, ss, sn, { h: 104, moon: [MX, 24, 8], cl: day ? [[20, 12, 70, 9], [112, 26, 46, 7], [150, 8, 38, 6]] : [[96, 34, 50, 6]] });
    const far = B.sheet((q) => {
      B.peaks(q, R, 102, 34, sn ? '#9aaabc' : '#84a4b2', { lit: sn ? '#ccd6e0' : '#a8c6ce', dark: sn ? '#8294a8' : '#668a9a', mist: '#e8e6dc', mistH: 16, mistA: 0.5, count: 5, snow: sn ? sn[4] : null });
      B.lake(q, R, 103, 126, sn ? '#c4d2dc' : '#a4c8d2', sn ? '#7c9cb4' : '#5e96ae', { seed: 4, lit: day ? null : { x: MX, c: '#f4f0dc', w: 6 } });
      B.farShore(q, 104, { snow: sn, season: ss, seed: 6, x0: -6, x1: 210, houses: [[118, 16, 9]] });
      stoneArch(q, -14, 94, 115, 85, '#a39c8e', sn);
    });
    const mid = B.sheet((q) => {
      // 溪邊的土坡和塌掉的院牆
      for (let x = 0; x < 110; x++) { const y = 117 + R0((B.vnoise(x * 0.09, 1, 3) - 0.5) * 4); rr(q, x, y, 1, 12, sn ? sn[3] : grass[2]); rr(q, x, y, 1, 1, sn ? sn[4] : grass[4]); if (B.hash(x, 2, 3) > 0.6) rr(q, x, y + 1, 1, 3, grass[1]); }
      for (let i = 0; i < 15; i++) { const x = 3 + i * 6 + B.hash(i, 1, 4) * 4, h = 7 + B.hash(i, 2, 4) * 9; for (let k = 0; k < h; k++) rr(q, x + Math.sin(k * 0.12 + i) * 1.4, 119 - k, 1, 1, grass[1 + (k * 3 / h | 0)]); if (ss > 1) { rr(q, x + 1, 119 - h - 2, 2, 4, sn ? sn[4] : '#e8dcc0'); rr(q, x + 2, 119 - h - 3, 1, 2, sn ? sn[3] : '#fbf4e0'); } }   // 溪邊的蘆葦，秋天開花
      wallHeap(q, 36, 98, 127, 20, sn, 5); oldWall(q, 96, 110, 103, 127, sn, 3, ss); oldWall(q, 140, 196, 103, 127, sn, 6, ss); oldWall(q, 306, 324, 103, 127, sn, 8, ss);
      // 院門：門樓的瓦頂，一扇門還掛著，另一扇歪下來
      for (let y = 97; y < 127; y++) for (let x = 113; x < 137; x++) if (y > 111) rr(q, x, y, 1, 1, sn ? sn[y < 113 ? 4 : 3] : y < 113 ? grass[3] : B.pick(RAMP('#b8a47c'), 0.5 + (B.vnoise(x * 0.3, y * 0.5, 2) - 0.5) * 0.4, x, y));
      for (const x of [109, 137]) B.planks(q, x, 92, x + 4, 127, '#6a5240', { bw: 4, seed: x, eave: 4 }); B.planks(q, 108, 93, 142, 97, '#6a5240', { bw: 4, horiz: 1, seed: 2, eave: 1 });
      B.planks(q, 113, 97, 119, 127, '#74583e', { bw: 3, seed: 8, eave: 4 }); for (let j = 0; j < 28; j++) for (let i = 0; i < 9; i++) rr(q, 128 + i + R0(j * 0.2) - 1, 99 + j, 1, 1, B.pick(RAMP('#74583e'), 0.54 + (B.hash(i >> 1, 3, 7) - 0.5) * 0.4 - (i === 0 ? -0.2 : i === 8 ? 0.3 : 0) - (j % 11 < 2 ? 0.24 : 0) + (B.vnoise(i, j * 0.12, 5) - 0.5) * 0.3, i, j));
      B.tiles(q, 101, 149, 82, 92, '#565c68', { inset: 7, curl: 3, seed: 4, snow: sn, moss: sn ? null : '#66803e' }); if (!sn) { B.tuft(q, 118, 80, 5, grass, 4); B.tuft(q, 132, 80, 4, grass, 6); }
      for (let i = 0; i < 40 && !sn; i++) { const x = 144 + B.hash(i, 1, 12) * 40, y = 100 + Math.pow(B.hash(i, 2, 12), 1.4) * 22; if (B.vnoise(x * 0.12, 1, 6) > 0.4) { rr(q, x, y, 2, 1, grass[2 + i % 3]); rr(q, x + 1, y + 1, 1, 2, grass[1]); } }   // 爬在牆上的藤
      yeHouse(q, sn, ss);
      // 門邊一張塌掉的竹椅、簷下接雨水的破缸
      B.bench(q, 219, 121, 12, 6, '#a88a50', { d: 2, leg: 1 }); BGX.line(q, 219, 121, 215, 109, '#8a6c3c', 1); BGX.line(q, 222, 121, 218, 109, '#b89a5c', 1); rr(q, 214, 109, 6, 1, '#b89a5c'); rr(q, 215, 113, 6, 1, '#8a6c3c');
for (let j = 0; j < 13; j++) { const e = [6, 7, 7, 8, 8, 8, 8, 7, 7, 6, 6, 5, 5][j]; for (let i = -e; i <= e; i++) if (!(j < 4 && i > 2 && i < 7 - j)) rr(q, 306 + i, 120 + j, 1, 1, j < 2 && Math.abs(i) < e - 1 ? '#1c1614' : B.pick(RAMP('#7a5e4a'), 0.66 - i / 18 - j * 0.02 + (j === 0 ? 0.2 : 0) + (B.vnoise(i * 0.3, j * 0.3, 5) - 0.5) * 0.24, 306 + i, j)); } BGX.line(q, 308, 124, 306, 130, '#2a1a14', 1); if (sn) rr(q, 301, 119, 7, 2, sn[4]);
    });
    const ground = B.sheet((q) => {
      const path = (x) => { const u = (x - 126) / 124; return u < -0.1 || u > 1.06 ? 999 : 132 + Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 9; };
      B.earth(q, 126, '#9a8664', { hz: 80, seed: 9, snow: sn, grass, stones: 14, tufts: 120, road: (x, y) => 0.95 - Math.abs(y - path(x)) / 9, roadC: '#ab9872',
        lawn: (x, y) => 0.55 + (B.vnoise(x * 0.034, y * 0.08, 4) - 0.5) * 1.7 - Math.max(0, 1 - Math.hypot((x - 160) / 74, (y - 160) / 15)) * 0.4, tone: (x, y) => (y < 131 ? -0.18 : 0) - Math.max(0, 1 - Math.hypot((x - 178) / 58, (y - 156) / 15)) * 0.2,
        drop: ss === 0 ? ['#f8b8cc', '#ffdce6', '#f09cb8', '#fbc8d8'] : ss === 2 ? ['#d8a040', '#c87a34', '#a8903c', '#b8602c'] : null, dropN: 90 });
      for (let i = 0; i < 7; i++) { const x = 119 + i * 20, y = path(x + 8), w = 15 + (i & 1) * 2; for (let j = 0; j < 5; j++) for (let k = 0; k < w; k++) { if ((j === 0 || j === 4) && (k < 2 || k > w - 3)) continue; rr(q, x + k, y - 2 + j, 1, 1, j === 4 ? '#5a5650' : sn && B.vnoise(k * 0.3 + i, j * 0.6, 3) > 0.36 ? sn[j ? 3 : 4] : B.pick(RAMP('#aea89a', 0.9), 0.66 - k / w * 0.2 + (j === 0 ? 0.24 : 0) + (B.vnoise(k * 0.3 + i * 9, j * 0.5, 2) - 0.5) * 0.4, x + k, j)); } if (!sn && i % 2) B.tuft(q, x + w, y + 3, 4, grass, i); }   // 門口到正屋的石板
      if (ss === 0 || ss === 2) for (let i = 0; i < 70; i++) { const a = B.hash(i, 1, 14) * 6.28, r = Math.sqrt(B.hash(i, 2, 14)), x = 172 + Math.cos(a) * r * 52, y = 156 + Math.sin(a) * r * 15; if (y > 128) rr(q, x, y, 2, 1, (ss ? ['#d8a040', '#c8702c', '#e0b858'] : ['#f8b8cc', '#ffe0ea', '#f09cb8'])[i % 3]); }   // 樹下落得最多
    });
    const near = B.sheet((q) => {
      oldPeach(q, 172, 152, ss, sn);
      for (const [x, y, h] of [[100, 131, 8], [148, 130, 9], [186, 131, 8], [196, 129, 7], [232, 130, 6], [276, 130, 8], [290, 131, 7], [314, 132, 9], [40, 133, 8], [62, 132, 7], [6, 134, 9], [157, 154, 6], [186, 155, 6], [6, 178, 11], [16, 179, 9], [30, 180, 8], [296, 180, 9], [308, 178, 12], [317, 179, 10], [152, 131, 12], [104, 132, 10], [200, 131, 9], [312, 134, 12], [28, 134, 11], [50, 136, 10], [74, 134, 11], [2, 140, 12], [12, 143, 8], [268, 132, 8], [24, 150, 7], [58, 146, 6], [312, 150, 9], [318, 158, 8]]) B.tuft(q, x, y, h, grass, x, sn);
      if (!sn) for (let i = 0; i < 22; i++) { const x = i % 2 ? 2 + B.hash(i, 1, 18) * 92 : 262 + B.hash(i, 1, 18) * 56, y = 131 + B.hash(i, 2, 18) * 44, h = 7 + B.hash(i, 3, 18) * 7; if (y > 145 && y < 170 && x > 60 && x < 270) continue; for (let k = 0; k < h; k++) rr(q, x + (k > h * 0.6 ? 1 : 0), y - k, 1, 1, grass[1 + (k * 3 / h | 0)]); const c = [['#fff4e0', '#f0c860'], ['#c8a0e0', '#f4e8ff'], ['#d8c088', '#f0e0b0'], ['#d8c088', '#f0e0b0']][ss]; rr(q, x, y - h, 3, 1, c[0]); rr(q, x + 1, y - h - 1, 1, 3, c[0]); rr(q, x + 1, y - h, 1, 1, c[1]); }   // 開花、結籽的野草
      // 右邊一口廢井：石井欄裂了一角，轆轤只剩木架
      const wx = 290, wy = 154; for (const [dx, c] of [[-12, '#7a5c3c'], [12, '#5e462e']]) B.pile(q, wx + dx, wy - 37, wy - 8, 3, c); rr(q, wx - 15, wy - 35, 32, 3, '#6e5236'); rr(q, wx - 15, wy - 35, 32, 1, sn ? sn[4] : '#a8855a'); rr(q, wx - 4, wy - 36, 8, 5, '#8a6a44'); rr(q, wx - 4, wy - 36, 8, 1, sn ? sn[4] : '#c09a68'); BGX.line(q, wx + 2, wy - 31, wx + 3, wy - 20, '#b8a478', 1); rr(q, wx - 17, wy, 36, 2, 'rgba(8,6,12,0.3)');
      for (let j = -5; j <= 13; j++) for (let i = -14; i <= 14; i++) { const top = Math.hypot(i / 14.6, j / 5.5), bot = 9 + Math.sqrt(Math.max(0, 1 - (i / 14.4) * (i / 14.4))) * 4, X = wx + i, Y = wy - 13 + j; if (top <= 1) rr(q, X, Y, 1, 1, Math.hypot(i / 9.8, j / 3.5) <= 1 ? (j < 0 ? '#0e1016' : '#2a2c34') : B.pick(RAMP('#b4aea0'), 0.8 - i / 50 + (B.vnoise(i * 0.3, j * 0.5, 4) - 0.5) * 0.36, X, j)); else if (j >= 0 && j < bot) { const u = Math.asin(i / 14.6) * 5 + 20, row = j / 4 | 0, f = (u + row * 0.5) % 1; rr(q, X, Y, 1, 1, B.pick(RAMP('#8e887c'), 0.5 - i / 34 + (B.hash(u + row * 0.5 | 0, row, 5) - 0.5) * 0.34 - (f < 0.12 || j % 4 === 3 ? 0.3 : 0) + (B.vnoise(i * 0.4, j * 0.4, 6) - 0.5) * 0.24, X, j)); } }
      if (sn) B.snowOn(q, sn, { x0: 274, x1: 306, y0: 130, d: 2, seed: 2 }); rr(q, wx + 7, wy - 9, 5, 3, '#4a4640'); rr(q, wx + 8, wy - 10, 3, 1, '#2a2826'); B.tuft(q, wx - 14, wy + 2, 6, grass, 5, sn); B.tuft(q, wx + 13, wy + 2, 7, grass, 6, sn);
    });
    if (day) { B.paste(g, far, mid, ground, near); B.paste(g0, g); return { L: [], fx: [] }; }
    // 夜裡沒有人點燈，只有月光從左上照進院子
    const M = '#a8b8f4', lit = (c, amb, lamps) => B.nightfall(c, { amb, lamps, sat: 0.86 });
    lit(far, '#4c5888', [[MX, 60, 110, 0.4, M]]); lit(mid, '#566294', [[MX, 30, 230, 0.36, M], [250, 70, 60, 0.24, M]]); lit(ground, '#566294', [[96, 152, 130, 0.46, M]]); lit(near, '#5e6a9e', [[130, 60, 110, 0.44, M], [280, 120, 40, 0.3, M]]);
    B.paste(g, far, mid, ground, near); B.paste(g0, g); return { L: [], fx: ['fireflies'] };
  };

  // ---------- 四、山腳的舊屋 ----------
  // 墨羽跟他爹住過的木屋：原木牆、厚厚的茅草頂，屋前一條窄窄的簷廊。o.snow 是下過大雪（art-09 的 moyu_snow 固定用雪地這一張）
  // 遠近三層的松林：遠的小、淡，近的大、清楚；中間夾幾棵會換季的樹
  // 遠山跟著季節換顏色：near 是近一點、長著樹的那一層；o 是 { season, snow }
  const mounts = (g, day, o, y, amp, near, m) => {
    const B = P(), sn = o.snow ? B.snowPal(day) : null, ss = o.season || 0;
    const C = near ? (!day ? ['#17273e', '#223a54', '#0e192c'] : sn ? ['#74889a', '#a8b8c6', '#5e7286'] : [['#5c8a60', '#82aa78', '#426a50'], ['#4a7c54', '#6c9c68', '#335c46'], ['#8c8450', '#bc9c56', '#5f6246'], ['#7e7c62', '#a09a76', '#5c5e4e']][ss]) : !day ? ['#1f2e52', '#30426e', '#131d3a'] : sn ? ['#8b9cb0', '#bcc8d4', '#6e8298'] : ['#7698a8', '#9ab8bc', '#587c8e'];
    if (!near) B.ditherGrad(g, 118, 142, day ? (sn ? ['#dfe4e8', '#ccd6de'] : ['#e6e8de', '#cfdcd2']) : ['#3a4c74', '#2c3c5e']);   // 山腳下的霧，免得天色和地面中間露出一條空的
    B.range(g, y, amp, Object.assign({ c: C[0], lit: C[1], dark: C[2], mist: day ? (sn ? '#dfe4e8' : near ? '#dfe6dc' : '#e6e8de') : near ? '#364a6e' : '#44577e', snow: sn ? sn[day ? (near ? 3 : 4) : near ? 1 : 2] : null, trees: near, haze: near ? 0.2 : 0.34 }, m));
  };
  const pineC = (day, far) => { const B = P(), t = B.tone6('#3f6e50', day, 0.68); return far ? t.map((c) => mix(c, day ? '#a9c2c4' : '#2c3e62', far)) : t; };
  const pineWood = (g, day, o) => {
    const B = P(), H = B.hash, { y, n = 20, h0, h1, far = 0, seed = 1, skip, snow, x0 = -6, x1 = 326 } = o, c = pineC(day, far);
    const T = []; for (let i = 0; i < n; i++) T.push([x0 + (x1 - x0) * (i + 0.2 + H(i, 1, seed) * 0.6) / n, y + H(i, 2, seed) * 4 - 2, h0 + (h1 - h0) * H(i, 3, seed)]);
    T.sort((a, b) => a[1] - b[1]); T.forEach(([x, yy, h], i) => { if (skip && skip(x)) return; B.tierPine(g, R0(x), R0(yy), R0(h), { seed: seed * 40 + i, c, snow, trunk: day ? mix('#5a4230', '#a9c2c4', far) : '#1a1c2c' }); });
  };
  const hutPath = (x, y) => { const v = (y - 149) / 31; if (v < 0) return 0; const m = 222 - 34 * v - 58 * v * v, d = (x - m) / (9 + 12 * v); return Math.max(0, 1 - d * d); };
  const hutHouse = (g, day, sn) => {
    const B = P(), H = B.hash, lg = B.tone6('#8a6040', day, 0.6), wd = B.tone6('#7a5432', day, 0.62);
    // 石頭牆基、原木牆（簷下比較暗）
    rr(g, 172, 146, 100, 5, 'rgba(8,10,18,0.3)');
    B.logs(g, 182, 100, 264, 137, lg, { seed: 3, tone: (x, y) => -Math.max(0, 0.42 - (y - 104) * 0.018) - (x > 236 ? 0.06 : 0) });
    // 牆上：釘著的獸皮、斗笠、繞成圈的繩子
    const fur = B.tone6('#b8946a', day, 0.62); for (let y = 0; y < 24; y++) { const w = [2, 3, 3, 6, 7, 6, 5, 5, 5, 5, 5, 5, 6, 6, 6, 7, 7, 8, 7, 4, 3, 2, 1, 1][y]; for (let x = -w; x <= w; x++) rr(g, 194 + x, 109 + y, 1, 1, Math.abs(x) >= w ? fur[1] : B.pick(fur, 0.5 - x / w * 0.2 + (Math.abs(x) < 2 ? -0.16 : 0) + (B.vnoise(x * 0.4, y * 0.5, 6) - 0.5) * 0.5, x + 9, y)); } for (const [x, y] of [[188, 112], [200, 112], [187, 126], [201, 126]]) rr(g, x, y, 1, 1, day ? '#e8e0d0' : '#8a96b4');
    // 門：直的厚木板、兩道橫木、鐵門環
    rr(g, 210, 104, 24, 34, wd[0]); rr(g, 210, 104, 2, 34, wd[3]); rr(g, 232, 104, 2, 34, wd[1]); rr(g, 210, 104, 24, 2, wd[3]);
    B.planks(g, 213, 107, 231, 138, day ? '#7e5836' : mix('#7e5836', '#0e1838', 0.68), { bw: 5, seed: 7, eave: 5 }); for (const y of [112, 129]) { rr(g, 213, y, 18, 3, wd[3]); rr(g, 213, y, 18, 1, wd[5]); rr(g, 213, y + 3, 18, 1, wd[0]); for (const x of [215, 221, 227]) rr(g, x, y + 1, 1, 1, wd[0]); } rr(g, 227, 120, 2, 4, day ? '#3a3a40' : '#141828'); rr(g, 227, 120, 1, 1, day ? '#9a9aa0' : '#5a6888');
    // 窗：直櫺，窗紙破了一角
    B.lattice(g, 241, 112, 14, 11, { c: wd[2], paper: day ? '#cfc4a4' : '#34405e', k: 'bar' }); rr(g, 249, 118, 4, 4, day ? '#2c241e' : '#0a0e1c'); rr(g, 249, 118, 1, 1, day ? '#e8dcc0' : '#4a5878');
    // 簷廊：木板地、靠牆的小板凳
    for (let y = 137; y < 146; y++) for (let x = 176; x < 270; x++) { const u = 222 + (x - 222) / (1 + (y - 137) * 0.012), b = Math.floor(u / 11), f = u - b * 11; rr(g, x, y, 1, 1, B.pick(wd, 0.46 + (y - 137) * 0.045 + (H(b, 3, 6) - 0.5) * 0.2 + (B.vnoise(x * 0.5, y * 0.2 + b * 4, 7) - 0.5) * 0.2 - (f < 1 ? 0.34 : 0) - (y < 139 ? 0.2 : 0), x, y)); }
    rr(g, 176, 146, 94, 1, wd[4]); rr(g, 176, 147, 94, 2, wd[1]); rr(g, 176, 149, 94, 1, wd[0]); if (sn) for (let x = 176; x < 270; x++) { const n = B.vnoise(x * 0.12, 1, 4); if (n > 0.32) { rr(g, x, 146 - R0(n * 2), 1, 1 + R0(n * 2), sn[4]); rr(g, x, 147, 1, 1, sn[2]); } }
    rr(g, 182, 134, 17, 2, wd[5]); rr(g, 182, 136, 17, 1, wd[2]); for (const x of [183, 196]) rr(g, x, 137, 2, 6, wd[1]);
    // 柴堆：靠著右邊的牆，一根一根看得到年輪
    for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - (r >> 2); i++) { const x = 262 + i * 5 + (r & 1) * 2, y = 146 - r * 4, k = H(i, r, 8), c = B.tone6(['#9a7048', '#86603c', '#ac8054'][Math.floor(k * 3)], day, 0.66); BGX.disc(g, x + 2, y - 2, 2, c[1]); rr(g, x + 1, y - 3, 3, 3, c[4]); rr(g, x + 2, y - 2, 1, 1, c[2]); rr(g, x + 1, y - 4, 2, 1, c[5]); if (sn && r === 4) rr(g, x, y - 5, 5, 2, sn[4]); }
    // 茅草頂和撐著簷口的木柱（左邊第二根就是門框旁邊刻著身高的那一根）
    rr(g, 176, 105, 94, 3, 'rgba(8,8,18,0.45)'); rr(g, 176, 108, 94, 2, 'rgba(8,8,18,0.24)');
    B.thatchRoof(g, 164, 280, 60, 102, B.tone6(day ? '#bb9a5e' : '#a89470', day, 0.56), { inset: 30, seed: 4, snow: sn, courses: 5, ridge: B.tone6('#6a5434', day, 0.66) });
    for (const x of [178, 204, 238, 264]) { for (let y = 106; y < 150; y++) for (let i = 0; i < 4; i++) rr(g, x + i, y, 1, 1, B.pick(wd, [0.94, 0.66, 0.46, 0.14][i] + (B.vnoise(i, y * 0.3, x) - 0.5) * 0.3 - (y < 112 ? 0.24 : 0), x + i, y)); rr(g, x - 1, 149, 6, 2, day ? '#a8a294' : '#3c4664'); rr(g, x - 1, 149, 6, 1, sn ? sn[4] : day ? '#c8c2b2' : '#5a688c'); BGX.line(g, x + (x < 222 ? 4 : -1), 113, x + (x < 222 ? 8 : -5), 106, wd[2]); }
    // 掛在柱子上的斗笠、一捲繩子，簷下一串乾辣椒
    const hat = B.tone6('#d0ac68', day, 0.6); for (let k = 0; k < 6; k++) { const w = 1 + k * 1.7; for (let x = -w; x <= w; x++) rr(g, 180 + x, 114 + k, 1, 1, B.pick(hat, 0.78 - (x + w) / (w * 2 + 1) * 0.5 - (k === 5 ? 0.3 : 0) + ((R0(x) + k) % 2 ? 0.08 : 0), R0(x) + 20, k)); }
    for (const [dx, dy] of [[0, 0], [3, 0], [-1, 1], [4, 1], [-1, 2], [4, 2], [-1, 3], [4, 3], [0, 4], [1, 4], [2, 4], [3, 4], [1, 0], [2, 0]]) rr(g, 264 + dx, 118 + dy, 1, 1, day ? '#d8bc84' : '#5c6280');
    for (let k = 0; k < 7; k++) rr(g, 246 + (k & 1), 106 + k, 2, 1, day ? (k % 3 ? '#b8382a' : '#e06a48') : (k % 3 ? '#4a2c3c' : '#6a4450'));
  };
  // 屋前那塊平平的石頭，上面擺著一罈封好的酒、一包鹽、一雙棉鞋
  //  2026-12-29：石頭跟著背景畫，上面的東西另外畫（Village141.gifts：0 什麼都沒有、1 都在、2 鞋子拿走了），劇情裡把鞋拿起來，石頭上就不會還留著一雙
  const hutStone = (g, day, sn) => P().boulder(g, 146, 152, 50, 13, P().tone6('#938d80', day, 0.58), { seed: 12, flat: 3, top: 5, snow: sn, moss: sn ? null : day ? '#6a8448' : '#2c4448' });
  const hutGifts = (g, day, sn, n) => {
    const B = P(), jr = B.tone6('#7a4a2c', day, 0.6);
    B.jar(g, 134, 142, 5, day ? '#7a4a2c' : jr[3], { h: 11 }); if (!day) { rr(g, 130, 129, 9, 2, '#54303e'); rr(g, 131, 128, 7, 1, '#7a4a58'); }
    const sl = B.tone6('#dcc69c', day, 0.52); for (let k = 0; k < 6; k++) { const w = [2, 3, 5, 5, 5, 4][k]; for (let x = -w; x <= w; x++) rr(g, 147 + x, 137 + k, 1, 1, B.pick(sl, 0.8 - (x + w) / (w * 2 + 1) * 0.5 - k * 0.03, x + 9, k)); } rr(g, 142, 139, 11, 1, day ? '#8a5a34' : '#3a3c58'); rr(g, 147, 137, 1, 6, day ? '#8a5a34' : '#3a3c58'); rr(g, 146, 135, 3, 2, sl[4]);
    if (n < 2) for (const x of [156, 163]) { rr(g, x, 139, 5, 1, day ? '#44506e' : '#28345a'); rr(g, x, 140, 6, 2, day ? '#34405e' : '#1e2848'); rr(g, x, 140, 2, 1, day ? '#8a96b8' : '#6a7cac'); rr(g, x, 142, 7, 1, day ? '#f4f0e4' : '#8e9cc0'); rr(g, x + 1, 138, 3, 1, day ? '#f0e4d0' : '#7c88ac'); }   // 新納的棉鞋，鞋口露出一圈棉花
    if (sn) { rr(g, 131, 127, 7, 1, sn[4]); rr(g, 143, 143, 8, 1, sn[3]); }
  };
  const moyuHut = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, gc = B.tone6(B.grassC(ss), day, ss === 2 ? 0.78 : 0.72);
    if (day) { B.ditherGrad(g, 0, 118, sn ? ['#8c9db4', '#a9b8c8', '#c8d2da', '#e4e4de'] : ['#5a90c8', '#86b6dc', '#bcd8e4', '#ecead4']); const c = sn ? ['#dfe6ee', '#c6d0dc', '#a8b6c6'] : ['#ffffff', '#ecf2f6', '#c2d4e2']; B.cloud(g, 92, 20, 84, 8, c[0], c[1], c[2]); B.cloud(g, 206, 12, 54, 6, c[0], c[1], c[2]); B.cloud(g, 4, 42, 60, 7, c[0], c[1], c[2]); }
    else sky(g, R, false, { moonX: 70 });
    // 後面的荒山：遠的一層淡，近的一層長滿樹
    mounts(g, day, o, 120, 78, 0, { seed: 14, n: 4, wide: 1.1 }); mounts(g, day, o, 130, 38, 1, { seed: 6, n: 6 });
    pineWood(g, day, { y: 126, n: 30, h0: 18, h1: 32, far: day ? 0.42 : 0.3, seed: 2, snow: sn }); B.mistBand(g, 108, 130, day ? '#e2ebe2' : '#4a5e86', 0.34, 'bell');
    pineWood(g, day, { y: 131, n: 14, h0: 38, h1: 62, far: day ? 0.16 : 0.1, seed: 5, snow: sn, skip: (x) => x > 196 && x < 250 });
    const br = B.leaf5(ss === 2 ? 'maple' : 'green', ss, day); for (const [x, y, h, s] of [[104, 134, 52, 7], [66, 133, 44, 13]]) B.bough(g, x, y, h, day ? '#8a7258' : '#2e3044', { seed: s, leaf: sn ? null : br, snow: sn, size: 6.5, w: 3, depth: 3 });
    // 地面：草坡、從簷廊前面彎出去的小路
    const top = (x) => 129 + Math.sin(x * 0.05) * 1.6;
    if (sn) B.snowfield(g, 126, 180, sn, { seed: 9, inside: (x, y) => y >= top(x), hz: 90, path: (x, y) => hutPath(x, y) * 0.8 });
    else B.hillGrass(g, top, 180, gc, { seed: 8, path: hutPath, dirt: B.tone6('#a48a62', day, 0.6), tone: (x, y) => 0.06 - (x > 172 && x < 276 && y < 154 ? 0.2 : 0) - (y < 136 ? 0.1 : 0) });
    B.tierPine(g, 304, 142, 116, { seed: 21, c: pineC(day), snow: sn, trunk: day ? '#5a4230' : '#1c1a28', w: 27 }); B.tierPine(g, 12, 141, 98, { seed: 24, c: pineC(day), snow: sn, trunk: day ? '#5a4230' : '#1c1a28', w: 23 }); B.tierPine(g, 40, 137, 62, { seed: 27, c: pineC(day), snow: sn, trunk: day ? '#5a4230' : '#1c1a28', w: 15 });
    hutHouse(g, day, sn);
    // 劈柴的樹墩
    B.pile(g, 292, 130, 142, 11, day ? '#8a6444' : '#2c2a3c'); for (let k = 0; k < 3; k++) rr(g, 292 + (k === 1 ? -1 : 0), 128 + k, k === 1 ? 13 : 11, 1, sn ? sn[4] : day ? '#d0a878' : '#545a78'); BGX.line(g, 298, 129, 306, 116, day ? '#8a6038' : '#3c3a50', 2); rr(g, 294, 123, 6, 6, day ? '#8a9098' : '#56658a'); rr(g, 294, 123, 1, 6, day ? '#d8e0e4' : '#a4b8dc');
    hutStone(g, day, sn);
    if (sn) for (let i = 0; i < 22; i++) { const u = i / 21, x = R0(-2 + u * 136), y = R0(171 - u * 13 + Math.sin(u * 5) * 2 + (i & 1 ? 2 : -1)), deep = i & 1; rr(g, x, y, 4, 2, deep ? sn[0] : sn[1]); rr(g, x, y, 3, 1, deep ? sh(sn[0], -0.3) : sn[0]); rr(g, x, y + 2, 4, 1, sn[4]); }   // 從山下走來的腳印，一深一淺
    for (let i = 0; i < 20; i++) { const x = R0(H(i, 1, 31) * 320), y = R0(136 + H(i, 2, 31) * 42); if (hutPath(x, y) > 0 || (x > 118 && x < 286 && y < 166)) continue; B.bladeTuft(g, x, y, 6 + (y - 130) * 0.12 + H(i, 3, 31) * 3, sn ? (day ? '#a89a74' : '#434860') : gc, { n: 5, seed: i, snow: sn, tip: ss === 2 ? (day ? '#e8d8a8' : '#6a7490') : null }); }
    // 靠近的石頭和草，把兩個角壓住
    const dk = gc.map((c) => sh(c, -0.24)); B.boulder(g, 6, 181, 42, 19, B.tone6('#7c7a72', day, 0.72), { seed: 5, snow: sn, moss: sn ? null : day ? '#5c7a40' : '#24383c' }); B.boulder(g, 316, 181, 34, 15, B.tone6('#7c7a72', day, 0.72), { seed: 8, snow: sn, moss: sn ? null : day ? '#5c7a40' : '#24383c' });
    for (const [x, y, h] of [[30, 183, 17], [44, 184, 11], [290, 183, 13], [302, 184, 18]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a08e64' : '#3a4058') : dk, { n: 8, seed: x, snow: sn });
    if (!day) { B.ditherGlow(g, 150, 158, 66, '#a8c0f0', sn ? 0.12 : 0.16); B.ditherGlow(g, 196, 84, 40, '#a8c0f0', 0.14); }   // 月光落在屋頂和屋前
  };

  // ---------- 五、桃溪上的小船（船停在溪中央，人站在船上） ----------
  // 2026-12-28 重畫：溪水從遠處彎過來，兩岸有柳樹、桃樹、蘆葦；秋水的烏篷船橫在前面，甲板在 y 152
  // o.snow 下過雪（creek_snow）；o.lampOff 船頭右邊那盞舊燈還沒點（creek_lamp，在 art-09）
  const creekBank = (x) => R0(x < 146 ? 88 + 30 * Math.pow((146 - x) / 146, 1.7) : x > 188 ? 88 + 22 * Math.pow((x - 188) / 132, 1.6) : 88);   // 岸邊的水線
  const creekView = (g, R, day, o) => {
    const B = P(), ss = o.snow ? 3 : o.season || 0, sn = o.snow ? B.snowPal(day) : null, S = { day, snow: sn, season: ss };
    if (day) {
      B.ditherGrad(g, 0, 92, sn ? ['#93a5ba', '#b0bfce', '#d0d9e0', '#ebe8e2'] : ss === 2 ? ['#5486bc', '#86b2d6', '#c0d8e2', '#f2e4c4'] : ['#4c88c6', '#7ab2de', '#b4d8ea', '#eeead2']);
      if (!sn) { B.ditherGlow(g, 126, 20, 26, '#fff4c8', 0.42); BGX.disc(g, 126, 20, 7, '#fff9de'); }
      const c = sn ? ['#dfe6ee', '#c6d0dc', '#a8b6c6'] : ['#ffffff', '#eaf2f8', '#c0d2e2']; B.cloud(g, 158, 30, 88, 14, ...c); B.cloud(g, 66, 44, 46, 8, ...c); B.cloud(g, 232, 12, 40, 7, ...c);
    } else {
      B.ditherGrad(g, 0, 92, ['#070b22', '#0f1836', '#1a2a4e', '#2c4468']); B.stars(g, R, 64, 74, '#d0d8ff', '#ffe4a8'); B.milkyWay(g, R, 20, 0, 300, 70, 18, '#5a66b0', '#b8c0f0');
      B.moon(g, 214, 24, 8, '#f8f2dc', '#f0e4c0', '#1c2440'); B.cloud(g, 118, 38, 66, 6, '#5c6e98', '#384870', '#222e52'); B.cloud(g, 232, 46, 52, 6, '#54668e', '#344468', '#202c4e');
    }
    B.peaks(g, R, 82, 32, day ? (sn ? '#94a6b8' : '#8aaebe') : '#1c2d4c', day ? { lit: sn ? '#c4d0dc' : '#aecad4', dark: sn ? '#7c90a4' : '#6c94a6', mist: '#e8e8de', mistH: 14, mistA: 0.5, count: 4, snow: sn ? sn[4] : null } : { lit: '#2c4164', dark: '#13203a', mist: '#3e5a80', mistH: 10, mistA: 0.3, count: 4, snow: sn ? sn[2] : null });
    B.peaks(g, R, 87, 15, day ? (sn ? '#7c90a0' : ss === 2 ? '#84906e' : '#62907e') : '#142238', day ? { lit: sn ? '#aebcc8' : ss === 2 ? '#aab080' : '#86b290', dark: sn ? '#687c8e' : ss === 2 ? '#667458' : '#487068', mist: '#dfe6dc', mistH: 8, mistA: 0.4, count: 6, trees: !sn, snow: sn ? sn[3] : null } : { lit: '#1e3250', dark: '#0e182a', mist: '#34507a', mistH: 8, mistA: 0.3, count: 6, trees: !sn, snow: sn ? sn[1] : null });
    B.farShore(g, 88, { ...S, seed: 7, houses: [[146, 13, 7], [172, 15, 8]], x0: 104, x1: 232 });
    B.lake(g, R, 88, 180, day ? (sn ? '#9ab0c2' : '#92c6cc') : '#24446c', day ? (sn ? '#48647a' : '#2f6a7c') : '#0d1c36', { mid: day ? (sn ? '#6e8a9c' : '#549aa8') : '#172e50', lit: day ? (sn ? null : { x: 126, c: '#fdfbe4', w: 7 }) : { x: 214, c: '#f4ecc8', w: 7 }, seed: 8 });
    // 兩岸：緩緩的草坡，遠的樹小、近的樹大
    const up = (x) => 86 - Math.abs(x - 166) * 0.012 - B.vnoise(x * 0.07, 4, 2) * 2.4;
    B.bankGrass(g, up, creekBank, { ...S, seed: 4, hz: 78, x0: 0, x1: 146, n: 1.2 }); B.bankGrass(g, up, creekBank, { ...S, seed: 6, hz: 78, x0: 189, x1: 320, n: 1.2 });
    const shd = (x, y, w) => { g.save(); g.globalAlpha = day ? 0.26 : 0.4; for (let j = -2; j <= 2; j++) rr(g, x - w * Math.sqrt(1 - j * j / 6.5), y + j, w * 2 * Math.sqrt(1 - j * j / 6.5), 1, sn ? '#5a6c90' : '#16301e'); g.restore(); };
    for (const [x, y, w] of [[36, 104, 30], [290, 98, 26], [94, 95, 9], [238, 91, 8]]) shd(x, y, w);
    const pk = B.leafPal('peach', ss, day), bark = day ? '#5c4436' : '#241e26';
    for (const [x, y, h, s] of [[118, 90, 20, 3], [92, 96, 30, 5], [214, 89, 18, 6], [236, 91, 28, 9]]) B.bough(g, x, y, h, bark, { seed: s, leaf: sn ? null : pk, snow: sn, size: h * 0.15, depth: 3 });
    B.riverWillow(g, 34, 104, 84, { ...S, seed: 3, lean: 1, drop: 112 }); B.riverWillow(g, 288, 98, 74, { ...S, seed: 8, lean: 1, drop: 104 });
    B.flipAt(g, creekBank, (x) => 22 + Math.abs(x - 166) * 0.17, { a: 0.62, tint: day ? (sn ? '#6e8a9c' : '#4a8a98') : '#12233e', ta: 0.34, seed: 3, y1: 170 });
    if (!day) { B.mistBand(g, 80, 100, '#5a82a8', 0.24, 'bell'); for (let k = 0; k < 8; k++) { g.save(); g.globalAlpha = 0.5 - k * 0.05; rr(g, 149 + Math.sin(k * 1.4) * 1.5, 90 + k * 2, Math.max(1, 4 - k * 0.4), 1, '#f0ba60'); g.restore(); } }
    // 蘆葦：兩岸水邊各一片，船頭的燈照得到右邊那片
    const near = (x, y) => (day ? 0 : Math.max(0, (o.lampOff ? 0.34 : 0.95) - Math.hypot(x - 238, (y - 116) * 1.2) / (o.lampOff ? 74 : 96)));
    B.reedBed(g, 0, 62, creekBank, { ...S, h: 24, n: 34, seed: 5, glow: near }); B.reedBed(g, 98, 122, creekBank, { ...S, h: 9, n: 14, seed: 9, deep: 1, glow: near });
    B.reedBed(g, 244, 320, creekBank, { ...S, h: 25, n: 46, seed: 7, glow: near }); B.reedBed(g, 206, 226, creekBank, { ...S, h: 8, n: 11, seed: 4, deep: 1, glow: near });
    // 水上漂著的：春天桃花瓣、秋天柳葉、冬天靠岸的薄冰
    const fl = sn ? null : ss === 0 ? ['#ffc4d2', '#f49ab4'] : ss === 2 ? ['#e2c45c', '#b08a34'] : null;
    if (fl) for (let i = 0; i < 54; i++) { const x = B.hash(i, 1, 9) * 320, y = creekBank(x) + 5 + Math.pow(B.hash(i, 2, 9), 1.3) * (170 - creekBank(x)), c = fl[i & 1]; rr(g, x, y, y > 124 ? 2 : 1, 1, day ? c : B.nightTone(c, 0.5)); }
    if (sn) for (let i = 0; i < 26; i++) { const x = i < 13 ? B.hash(i, 3, 9) * 74 : 246 + B.hash(i, 3, 9) * 74, y = creekBank(x) + 2 + B.hash(i, 4, 9) * 7, w = 4 + B.hash(i, 5, 9) * 12; rr(g, x - w / 2, y, w, 1, sn[4]); rr(g, x - w / 2 + 1, y + 1, w - 1, 1, sn[1]); }
  };
  // 船頭掛的紙燈：圓的、一圈一圈竹篾。lit 點著的
  const boatLamp = (g, x, y, lit, day) => {
    const W = [2, 3, 4, 4, 4, 4, 4, 3, 2], C = lit ? ['#c87a34', '#f4b850', '#ffe090', '#fff6cc'] : day ? ['#9a8058', '#ccb488', '#e6d8b2', '#f6eed6'] : ['#2a2c3c', '#3e404e', '#525460', '#666a74'];
    rr(g, x, y - 3, 1, 3, day || lit ? '#5a3e28' : '#1c1a22'); rr(g, x - 1, y, 3, 1, day || lit ? '#6a4628' : '#262430');
    W.forEach((w, j) => { for (let i = -w; i <= w; i++) { const d = Math.hypot(i + (lit ? 0 : 1.4), (j - (lit ? 4.4 : 3.4)) * 0.95) / 4.9; let k = d < 0.4 ? 3 : d < 0.74 ? 2 : d < 1.04 ? 1 : 0; if (j % 3 === 2 && k > 0 && !(lit && d < 0.4)) k--; rr(g, x + i, y + 1 + j, 1, 1, C[k]); } });
    rr(g, x - 1, y + 10, 3, 1, day || lit ? '#6a4628' : '#262430'); rr(g, x, y + 11, 1, 3, lit ? '#e0603a' : day ? '#c04a34' : '#3a2630');
  };
  // 秋水的烏篷船（側面、近看）：左邊船尾有櫓和竹篷，中間到船頭是空的甲板，船頭立一根丁字燈桿
  const CB = {
    gun: (x) => 155 - (x < 98 ? 9 * Math.pow((98 - x) / 52, 2) : x > 202 ? 17 * Math.pow((x - 202) / 50, 1.8) : 0),   // 靠我們這邊的船舷
    far: (x) => CB.gun(x) - 9 * (1 - Math.pow(Math.abs((x - 149) / 103), 4)),   // 對面的船舷
    keel: (x) => 167 - (x < 80 ? 13 * Math.pow((80 - x) / 34, 2) : x > 212 ? 21 * Math.pow((x - 212) / 40, 1.7) : 0),
    lamps: [220, 233], lampY: 118,
  };
  const boatDeck = (q, day, sn) => {   // 船艙的裡面和船板
    const B = P(), wd = B.rampOf(day ? '#7c5638' : '#382a22'), dk = B.rampOf(day ? '#a8804e' : '#493828');
    for (let x = 48; x <= 250; x++) {
      const f = R0(CB.far(x)), a = R0(CB.gun(x));
      rr(q, x, f - 1, 1, 1, wd[5]); rr(q, x, f, 1, 1, wd[3]); rr(q, x, f + 1, 1, 2, wd[(x % 23) < 2 ? 2 : 0]);
      for (let y = f + 2; y < a; y++) { const u = x + (y - a) * 0.5 + 400, b = Math.floor(u / 9), fx = u - b * 9; let t = 0.56 + (B.hash(b, 1, 3) - 0.5) * 0.36 + (B.vnoise(x * 0.5, y * 0.35, 4) - 0.5) * 0.3 - (y === f + 2 ? 0.34 : 0) - (y >= a - 1 ? 0.2 : 0); if (fx < 1) t = 0.08; else if (fx < 2) t += 0.14; let c = B.pick(dk, t, x, y); if (sn && y > f + 2 && B.vnoise(x * 0.07, y * 0.3, 8) > 0.56) c = B.pick(sn, 0.5 + B.vnoise(x * 0.2, y, 3) * 0.5, x, y); rr(q, x, y, 1, 1, c); }
      if (sn && B.vnoise(x * 0.12, 1, 5) > 0.3) rr(q, x, f - 2, 1, 1, sn[4]);
    }
  };
  const boatHull = (q, day, sn) => {   // 船身外側：三道船板、接縫、釘子、吃水線的青苔
    const B = P(), pal = B.rampOf(day ? '#84593a' : '#3c2c24');
    for (let x = 46; x <= 252; x++) {
      const a = R0(CB.gun(x)), b = Math.max(a + 3, R0(CB.keel(x))), h = b - a;
      for (let y = a; y <= b; y++) {
        const v = (y - a) / h, k = v < 0.45 ? 0 : v < 0.74 ? 1 : 2; let t = 0.62 - v * 0.3 + (B.vnoise(x * 0.06, v * 5 + 3, 3) - 0.5) * 0.36 + (B.vnoise(x * 0.35, y * 1.1, 4) - 0.5) * 0.2 - (x - 149) / 1100;
        if (y === a) t = 0.97; else if (y === a + 1) t = 0.76; else if (y === a + 2) t = 0.14;
        else if (Math.abs(v - 0.45) * h < 0.5 || Math.abs(v - 0.74) * h < 0.5) t = 0.1; else if ((x + k * 37) % 61 === 0) t = 0.12; else if ((x + k * 7) % 11 === 0 && (Math.abs(v - 0.45 - 1.4 / h) * h < 0.6 || Math.abs(v - 0.2) * h < 0.5)) t -= 0.3;
        if (y >= 163) t -= 0.14; let c = B.pick(pal, t, x, y); if (y > 163 && y >= b - 3 && B.vnoise(x * 0.16, y * 0.5, 6) > 0.5) c = B.mix(c, day ? '#4c6e44' : '#1c3430', 0.55); rr(q, x, y, 1, 1, c);
      }
      if (sn && (x < 92 || x > 206) && B.vnoise(x * 0.14, 2, 7) > 0.26) { rr(q, x, a - 1, 1, 1, sn[4]); rr(q, x, a, 1, 1, sn[3]); }
    }
    for (const x of [130, 188]) { rr(q, x, 154, 5, 13, pal[1]); rr(q, x, 154, 1, 13, pal[4]); rr(q, x + 4, 154, 1, 13, pal[0]); rr(q, x, 154, 5, 1, pal[5]); }   // 船舷外面的兩根護木
    rr(q, 249, 135, 6, 12, pal[2]); rr(q, 249, 135, 6, 2, pal[5]); rr(q, 249, 137, 1, 10, pal[4]); rr(q, 254, 137, 1, 10, pal[0]); rr(q, 250, 141, 4, 1, pal[0]); rr(q, 45, 144, 4, 9, pal[2]); rr(q, 45, 144, 4, 1, pal[5]); rr(q, 48, 145, 1, 8, pal[0]); if (sn) { rr(q, 249, 134, 6, 1, sn[4]); rr(q, 45, 143, 4, 1, sn[4]); }
    ell(q, 240, 150, 2, 2, pal[0]); rr(q, 239, 149, 2, 2, day ? '#9a9aa2' : '#50505c');   // 繫纜的鐵環
  };
  const boatCover = (q, day, sn) => {   // 竹篾編的篷：三節套在一起，右邊開口看得到裡面
    const B = P(), xl = 57, xr = 100, D = 8, K = 14, HH = 28, mp = B.rampOf(day ? '#665538' : '#2c2820'), bm = B.rampOf(day ? '#b49a5c' : '#4c4434'), top = Math.PI / 2 + Math.atan(D / (2 * HH));
    const at = (s, a) => [s + K * (1 - Math.cos(a)) / 2, 153 - D * (1 - Math.cos(a)) / 2 - HH * Math.sin(a)];   // 篷頂是平的，靠船尾那一頭的下緣讓船身蓋住
    // 篷裡面：白天暗暗的，夜裡點著小油燈
    for (let i = 0; i <= 60; i++) { const a0 = i / 60 * top, [x0, y0] = at(xr, a0); let x1 = xr + K; for (let j = 0; j <= 40; j++) { const [x, y] = at(xr, top + (Math.PI - top) * j / 40); if (y >= y0) { x1 = x; break; } } if (y0 > 153 - D) x1 = xr + K * (153 - y0) / D; for (let x = R0(x0); x <= x1; x++) { const d = Math.hypot((x - xr - 5) / 9, (y0 - 143) / 15); rr(q, x, y0, 1, 1, day ? B.pick(['#4a3a2a', '#32271e', '#1e1814', '#15110f'], d + 0.1, x, R0(y0)) : B.pick(['#fff0b8', '#ffd27a', '#e09a48', '#9a5c2c', '#4e3220'], d, x, R0(y0))); } }
    if (!day) { rr(q, 105, 141, 2, 3, '#fff8d8'); rr(q, 105, 144, 2, 1, '#7a4a24'); }
    for (let i = 0; i <= 44; i++) { const a = i / 44 * top, y0 = 1 - i / 44; for (let s = xl; s <= xr; s++) {
      const [x, y] = at(s, a), arc = a * HH, sec = s < 72 ? 0 : s < 87 ? 1 : 2; let t = 0.24 + 0.46 * Math.pow(Math.sin(Math.min(a, 1.57)), 1.3) - (s - xl) / 420;
      const w = (s + (Math.floor(arc / 2) & 1) * 2) & 3; t += (w === 0 ? 0.16 : w === 2 ? -0.12 : 0) + (B.vnoise(s * 0.16, arc * 0.18, sec + 2) - 0.5) * 0.3; if (s === 72 || s === 87) t = 0.04; if (s === 73 || s === 88) t += 0.24;
      let c = B.pick(mp, t, R0(x), R0(y)); if (s > 61 && s < 70 && arc > 14 && arc < 22) c = B.pick(bm, 0.3 + (w === 0 ? 0.3 : 0) - y0 * 0.2, R0(x), R0(y));   // 一塊補過的篾片
      if (sn && a > 0.86 + B.vnoise(s * 0.16, 2, 5) * 0.34) c = B.pick(sn, 0.5 + (a - 0.9) * 0.6, R0(x), R0(y)); rr(q, x, y, 1, 2, c);
    } }
    for (const s of [xl, 80, xr]) for (let i = 0; i <= 60; i++) { const [x, y] = at(s, i / 60 * (s === xr ? Math.PI : top)); rr(q, x, y, s === xr ? 2 : 1, 1, bm[i < 8 ? 2 : i < 40 ? 4 : 3]); if (s === 80) rr(q, x + 1, y, 1, 1, mp[0]); }   // 撐篷的竹圈
    if (sn) for (let i = 30; i <= 50; i++) { const [x, y] = at(xr, i / 60 * Math.PI); rr(q, x, y - 1, 2, 1, sn[4]); }
    // 篷上開的小窗（夜裡透光）、掛著的斗笠
    rr(q, 88, 136, 10, 8, bm[1]); rr(q, 89, 137, 8, 6, day ? '#241c16' : '#ffce78'); if (!day) { rr(q, 91, 138, 4, 4, '#fff2c0'); } rr(q, 92, 137, 1, 6, bm[2]); rr(q, 86, 133, 13, 2, mp[4]); rr(q, 86, 133, 13, 1, sn ? sn[4] : mp[5]); rr(q, 87, 135, 12, 1, mp[0]);
    const hat = B.rampOf(day ? '#cfae6a' : '#544834'); for (let dy = 0; dy < 7; dy++) { const w = dy < 1 ? 1 : R0(dy * 1.15) + (dy > 5 ? 0 : 0); for (let dx = -w; dx <= w; dx++) rr(q, 70 + dx, 137 + dy, 1, 1, B.pick(hat, 0.74 - dx * 0.055 - (dy % 2 ? 0.14 : 0) - (dy === 6 ? 0.24 : 0), dx + 9, dy)); } rr(q, 63, 144, 15, 1, hat[0]); rr(q, 70, 135, 1, 2, bm[1]);
  };
  const boatGear = (q, day, sn, lampOff) => {   // 櫓、竹篙、水缸、繩圈、漁網、魚簍、燈桿
    const B = P(), wd = day ? '#8a6240' : '#3a2c22', bam = day ? '#b8a05c' : '#4a4430', rope = day ? '#d0b684' : '#5e503a';
    B.limb(q, [[63, 129], [50, 146], [34, 166]], 2, 2, sh(wd, 0.06)); for (let k = 0; k < 9; k++) rr(q, 33 - k * 0.62, 160 + k, 4, 1, sh(wd, k % 3 ? -0.05 : 0.18)); rr(q, 62, 128, 4, 2, sh(wd, 0.2)); BGX.line(q, 62, 131, 57, 149, rope);   // 船尾的櫓和拉繩
    B.limb(q, [[50, 131], [80, 124], [126, 114]], 1, 1, bam); for (const x of [60, 76, 92, 108]) rr(q, x, 131 - (x - 50) * 0.22, 1, 1, sh(bam, -0.4)); if (sn) for (let x = 52; x < 124; x += 1) if (B.hash(x, 5, 5) > 0.4) rr(q, x, 130 - (x - 50) * 0.22, 1, 1, sn[4]);   // 擱在篷上的竹篙
    // 船頭：木樁、繩圈、搭在船舷上的漁網、一簍魚
    const net = day ? '#5c7466' : '#2a3834'; for (let y = 139; y < 156; y++) for (let x = 236; x < 250; x++) { const u = (x - 243) / 7, tp = CB.gun(x) - 4 + u * u * 2, bt = 152 - Math.abs(u) * 5 - (x % 3); if (y < tp || y > bt) continue; rr(q, x, y, 1, 1, (x + y) % 3 === 0 || (x - y + 300) % 3 === 0 ? sh(net, y < tp + 2 ? 0.34 : 0.08) : sh(net, -0.4)); } for (const [x, y] of [[238, 149], [242, 151], [246, 146]]) rr(q, x, y, 2, 2, day ? '#dcae4c' : '#7a5e2c');
    B.basket(q, 214, 150, 5, day ? '#b8924e' : '#4c3e2a', { h: 7, fill: (g, x, y, r) => { for (let i = 0; i < 4; i++) { rr(g, x - r + 1 + i * 2, y - 1 - (i & 1), 4, 1, day ? '#c8d4da' : '#5c6a7a'); rr(g, x - r + 1 + i * 2, y - (i & 1), 3, 1, day ? '#8ea2ae' : '#445060'); } } });
    for (const [y, a, b] of [[150, 7, 1], [148, 6, 1], [146, 5, 1]]) for (let dx = -a; dx <= a; dx++) { const e = R0(1.6 * Math.sqrt(1 - dx * dx / (a * a + 1))); rr(q, 122 + dx, y - e, 1, e * 2 + 1, (dx + 20) % 3 ? rope : sh(rope, -0.3)); if (Math.abs(dx) < a - 2) rr(q, 122 + dx, y - e + 1, 1, Math.max(1, e), sh(rope, -0.55)); }
    // 丁字燈桿
    const p = day ? '#6e4c30' : '#30241c', y0 = CB.lampY - 5; rr(q, 226, y0 - 4, 2, 154 - y0, p); rr(q, 226, y0 - 4, 1, 154 - y0, sh(p, 0.3)); rr(q, 217, y0, 20, 2, p); rr(q, 217, y0, 20, 1, sh(p, 0.32)); BGX.line(q, 222, y0 + 1, 226, y0 + 6, p); BGX.line(q, 231, y0 + 1, 227, y0 + 6, p); rr(q, 225, y0 + 6, 4, 1, rope); rr(q, 225, 146, 4, 2, rope); rr(q, 225, 148, 4, 1, sh(rope, -0.3)); if (sn) { rr(q, 217, y0 - 1, 9, 1, sn[4]); rr(q, 228, y0 - 1, 9, 1, sn[4]); rr(q, 225, y0 - 5, 4, 1, sn[4]); }
    CB.lamps.forEach((x, i) => boatLamp(q, x, CB.lampY, !day && !(i && lampOff), day));
  };
  const creekBoat = (g, R, day, o = {}) => {
    const B = P(), sn = o.snow ? B.snowPal(day) : null;
    creekView(g, R, day, o);
    B.onWater(g, 167, (q) => { boatDeck(q, day, sn); boatCover(q, day, sn); boatHull(q, day, sn); boatGear(q, day, sn, o.lampOff); }, { h: 13, a: day ? 0.56 : 0.66, tint: day ? '#24505e' : '#0c162c', ta: 0.38, seed: 3 });
    for (let i = 60; i < 244; i += 5 + (i & 3)) { g.save(); g.globalAlpha = day ? 0.62 : 0.4; rr(g, i, 167 + (i & 1), 4, 1, day ? '#d4ecf2' : '#7ea8cc'); g.restore(); }   // 船邊的水紋
    for (const [w, y] of [[13, 170], [8, 172]]) rr(g, 32 - w / 2, y, w, 1, day ? '#a8d4dc' : '#42618a');
    if (!day) {   // 燈光：照在船板上、落在水面上
      B.lampLight(g, 112, 146, 34, { k: 0.95, sq: 1.5, c: '#ffa648' });
      CB.lamps.forEach((x, i) => { if (i && o.lampOff) return; B.ditherGlow(g, x, CB.lampY + 5, 15, '#ffc060', 0.5); B.lampLight(g, x - 2, CB.lampY + 14, 54, { k: 0.8, c: '#ffa648' }); g.save(); for (let k = 0; k < 12; k++) { g.globalAlpha = 0.6 - k * 0.03; rr(g, x - 3 + Math.sin(k * 1.5 + x) * 2, 168 + k, 6 - (k & 1) * 2, 1, k % 3 ? '#ffc060' : '#fff0b0'); } g.restore(); });
    }
  };
  Object.assign(Village141.art, { creekBoat, boatLamp, creekBank, creekLamps: CB });
  // 溪水的閃光、兩盞燈輕輕晃的光；只畫在水上，不蓋到船
  Village141.live.creek_boat = { back(g, t) {
    const night = Stage140.S.min >= 1110 || Stage140.S.min < 330;
    g.save(); try { for (let i = 0; i < 48; i++) { const a = Math.sin(t * 1.1 + i * 2.4); if (a < 0.1) continue; const x = (P().hash(i, 1, 41) * 330 - t * 2.4 + 660) % 330 - 5, y = 96 + P().hash(i, 2, 41) * 78; if (y < creekBank(x) + 3 || (y > 112 && x > 42 && x < 256)) continue; g.globalAlpha = a * 0.6; rr(g, x, y, 3 + (i % 3) * 2, 1, night ? '#a8c4ec' : '#f0fbff'); } } finally { g.restore(); }
  } };

  // ---------- 六、鎮口的三孔橋（傍晚、夜裡） ----------
  // 2026-12-28 重畫：石橋一塊一塊的拱石、欄板望柱，橋洞看得到後面的水；對岸是鎮上靠水的房子。人站在橋面上（y 124），水線在 y 154
  const AB = { wl: 154, deck: 124, arch: [[54, 34, 17], [160, 42, 22], [266, 34, 17]], vx: 160, vy: 94, k: 0.86 };   // arch：拱的中心、半寬、高；(vx, vy) 是消失點，k 是橋身背面那一圈拱縮多少
  const townSky = (g, R, day, sn) => {   // 傍晚的霞光，或夜裡的月亮（262,24）
    const B = P();
    if (day) {
      B.ditherGrad(g, 0, 100, sn ? ['#4c5c88', '#7a7ea6', '#b498ae', '#e6beb0', '#f8e2ca'] : ['#34437c', '#6c5a94', '#b8738c', '#eca07a', '#fbdaa0']);
      B.ditherGlow(g, 74, 78, 58, '#ffe0a0', 0.5); BGX.disc(g, 74, 78, 9, '#fff0c0');
      const c = sn ? ['#f4d8cc', '#d0a8b0', '#94809c'] : ['#fcd2a8', '#e2927e', '#96607e']; B.cloud(g, 96, 24, 104, 9, ...c); B.cloud(g, 8, 44, 74, 7, ...c); B.cloud(g, 214, 40, 90, 8, ...c); B.cloud(g, 236, 12, 46, 5, ...c);
    } else {
      B.ditherGrad(g, 0, 104, ['#070b22', '#101a3a', '#1c2c50', '#32486c']); B.milkyWay(g, R, 0, 74, 240, 0, 16, '#4a56a0', '#a8b4ec'); B.stars(g, R, 58, 70, '#d0d8ff', '#ffe4a8'); B.moon(g, 262, 24, 8, '#f8f2dc', '#f0e4c0', '#1c2440'); B.cloud(g, 170, 46, 70, 6, '#5c6e98', '#384870', '#222e52');
    }
    B.peaks(g, R, 96, 34, day ? (sn ? '#8a8aa6' : '#84688e') : '#1c2b4a', day ? { lit: sn ? '#d8c4cc' : '#c08c92', dark: sn ? '#6e7296' : '#5e4c7c', mist: '#f2c0a0', mistH: 14, mistA: 0.4, count: 4, snow: sn ? '#f0dce0' : null } : { lit: '#2c4066', dark: '#121e38', mist: '#40587e', mistH: 10, mistA: 0.3, count: 4, snow: sn ? sn[2] : null });
  };
  const townBank = (g, day, o, sn, ss) => {   // 對岸的鎮子：一排房子、石堤、柳樹；傍晚整片染一點紫
    const B = P(), S = { day, snow: sn, season: ss }, c = PX.canvas(320, 180), q = c.getContext('2d');
    B.foliage(q, [[2, 78, 16, 12], [58, 84, 14, 10], [104, 82, 16, 12], [184, 84, 14, 12], [214, 78, 13, 12], [258, 80, 14, 12], [292, 82, 15, 12]], sn ? (day ? ['#5c6c74', '#7e909a', '#a6b6c2', '#ccd8e2', '#f0f5fa'] : ['#1c2838', '#2a3a4e', '#40546c', '#5c7490', '#8098b4']) : B.leafPal('green', ss, day) || B.bankPal(ss, day), 6);
    [[-10, 36, 26, { two: 1, seed: 2 }], [26, 30, 18, { wall: 'planks', shop: 1, seed: 5 }], [60, 42, 28, { two: 1, gable: 1, seed: 7, lamp: 1 }], [106, 28, 17, { seed: 4 }], [138, 42, 29, { two: 1, shop: 1, seed: 11 }], [186, 26, 18, { wall: 'planks', seed: 8, lamp: 1 }], [216, 38, 25, { two: 1, gable: 1, seed: 13 }], [260, 30, 18, { shop: 1, seed: 15 }], [294, 36, 27, { two: 1, seed: 3 }]].forEach(([x, w, h, k]) => B.riverHouse(q, x, 101, w, h, { ...S, lit: true, ...k }));
    B.quayWall(q, 0, 320, 100, 110, day ? '#9a9088' : '#363c50', { day, snow: sn, seed: 6, rh: 4, bw: 11, cap: 2, steps: [[50, 9], [204, 9]] });
    B.riverWillow(q, 12, 103, 58, { ...S, seed: 5, lean: 1, drop: 104 }); B.riverWillow(q, 300, 103, 62, { ...S, seed: 9, lean: 1, drop: 105 });
    if (day) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.3; q.fillStyle = '#7a3e62'; q.fillRect(0, 0, 320, 180); q.globalAlpha = 0.1; q.fillStyle = '#ffb070'; q.fillRect(0, 0, 150, 180); }
    g.drawImage(c, 0, 0);
  };
  const archBack = (g, day, sn, stone) => {   // 橋欄（在人的後面）和橋面
    const B = P(), pal = B.rampOf(stone), dk = B.rampOf(sh(stone, day ? 0.1 : 0.06)), N = B.vnoise, H = B.hash, px = (x, y, t) => rr(g, x, y, 1, 1, B.pick(pal, t, x, y));
    for (let x = 0; x < 320; x++) {
      const m = (x + 9) % 20, b = Math.floor((x + 9) / 20), n = (N(x * 0.12, 3, 5) - 0.5) * 0.3;
      px(x, 105, 0.95); px(x, 106, 0.66 + n); px(x, 107, 0.28);   // 扶手
      if (m > 8 && m < 12) for (let y = 108; y < 111; y++) px(x, y, m === 9 ? 0.72 : m === 11 ? 0.2 : 0.5);   // 扶手底下的雲頭墊石
      for (let y = 111; y < 120; y++) { const f = m > 6 && m < 19 && y > 112 && y < 118, e = f && (m === 7 || y === 113), e2 = f && (m === 18 || y === 117); let t = 0.52 + n + (H(b, 2, 6) - 0.5) * 0.16 - (y - 111) * 0.012; if (e) t = 0.14; else if (e2) t = 0.86; else if (f) { t -= 0.14; const u = m - 12.5, v = y - 115; if ((Math.abs(u) < 4 && v === (Math.abs(u) < 2 ? -1 : 0)) || (Math.abs(u) < 2 && v === 1)) t += 0.3; } if (y === 111) t = 0.88; px(x, y, t); }   // 欄板，中間刻一朵雲
      if (sn) { rr(g, x, 104, 1, 1, sn[4]); if (N(x * 0.17, 2, 4) > 0.42) rr(g, x, 105, 1, 1, sn[3]); }
    }
    for (let k = 0; k < 17; k++) {   // 望柱：方柱、蓮花苞的柱頭
      const x = k * 20 - 9 + 1; for (let y = 101; y < 121; y++) for (let i = 0; i < 5; i++) px(x + i, y, (i === 0 ? 0.88 : i === 4 ? 0.12 : 0.56 - i * 0.05) + (N(i, y * 0.4, k) - 0.5) * 0.26 - (y === 104 || y === 118 ? 0.3 : 0));
      for (const [dy, w, t] of [[-1, 3, 0.2], [-2, 5, 0.6], [-3, 5, 0.8], [-4, 3, 0.86], [-5, 1, 0.95]]) for (let i = 0; i < w; i++) px(x + 2 - (w >> 1) + i, 101 + dy, t - i / w * 0.44); if (sn) { rr(g, x, 97, 5, 1, sn[4]); rr(g, x + 1, 96, 3, 1, sn[4]); rr(g, x + 2, 95, 1, 1, sn[4]); }
    }
    for (let y = 120; y < 127; y++) for (let x = 0; x < 320; x++) {   // 橋面石板
      const wx = (x - 160) * (1 + (126 - y) * 0.012) + 400, row = y < 123 ? 0 : 1, b = Math.floor((wx + row * 9) / 19), fx = wx + row * 9 - b * 19; let t = 0.6 + (H(b, row, 8) - 0.5) * 0.24 + (N(x * 0.2, y * 0.6, 4) - 0.5) * 0.26 - (y === 120 ? 0.42 : y === 121 ? 0.14 : 0); if (fx < 1 || y === 123) t -= 0.24; if (y === 126) t = 0.95;
      let c = B.pick(dk, t, x, y); if (sn && y > 120 && N(x * 0.06, y * 0.24, 9) > 0.5) c = B.pick(sn, 0.5 + N(x * 0.2, y * 0.5, 3) * 0.5, x, y); rr(g, x, y, 1, 1, c);
    }
  };
  const archFront = (g, day, sn, stone) => {   // 橋身靠我們這一面：出簷的石條、條石、拱石、橋洞裡面、分水尖
    const B = P(), pal = B.rampOf(stone), vp = B.rampOf(sh(stone, 0.1)), N = B.vnoise, H = B.hash, moss = day ? '#5c6e48' : '#1c3234';
    const e = (cx, a, b, x, y) => Math.hypot((x + 0.5 - cx) / a, (AB.wl - y - 0.5) / b);
    for (let x = 0; x < 320; x++) { for (const [y, t] of [[127, 0.72], [128, 0.5], [129, 0.2]]) rr(g, x, y, 1, 1, B.pick(pal, t + (N(x * 0.14, y, 3) - 0.5) * 0.24 - ((x + 7) % 26 === 0 ? 0.4 : 0), x, y)); if (sn && N(x * 0.11, 6, 3) > 0.36) rr(g, x, 126, 1, 1, sn[4]); }
    for (let y = 130; y < AB.wl; y++) for (let x = 0; x < 320; x++) {
      let ring = null, open = null; for (const A of AB.arch) { const q = e(A[0], A[1], A[2], x, y); if (q < 1) { open = A; break; } if (e(A[0], A[1] + 5, A[2] + 5, x, y) < 1) ring = A; }
      if (open) {   // 橋洞：背面那一圈拱裡面看得到遠處的水；兩圈中間是拱的內壁和橋影下的水
        const cx = AB.vx + (open[0] - AB.vx) * AB.k, wy = AB.vy + (AB.wl - AB.vy) * AB.k, q = Math.hypot((x + 0.5 - cx) / (open[1] * AB.k), Math.max(0, wy - y) / (open[2] * AB.k));
        if (q < 1 && y < wy) { if (q > 0.9) { g.globalAlpha = 0.3; rr(g, x, y, 1, 1, '#141a30'); g.globalAlpha = 1; } continue; }
        const side = Math.abs(x + 0.5 - (AB.vx + (open[0] - AB.vx) * (AB.k + (y - wy) / (AB.wl - wy) * (1 - AB.k)))) < open[1] * (AB.k + (y - wy) / (AB.wl - wy) * (1 - AB.k));
        if (y >= wy && side) { g.globalAlpha = 0.5; rr(g, x, y, 1, 1, day ? '#2a2648' : '#070c1c'); g.globalAlpha = 1; if (H(x >> 2, y, 7) > 0.86) rr(g, x, y, 1, 1, day ? '#8c7c9c' : '#2c446c'); continue; }
        rr(g, x, y, 1, 1, B.pick([pal[0], pal[0], pal[1], pal[2]], 0.34 + (H(x >> 2, y >> 2, 3) - 0.5) * 0.5 + ((y & 3) === 0 ? -0.3 : 0) + (x < open[0] ? -0.1 : 0.16), x, y)); continue;
      }
      if (ring) {   // 拱石：一塊一塊往圓心收
        const [cx, a, b] = ring, th = Math.atan2((AB.wl - y - 0.5) / b, (x + 0.5 - cx) / a), nv = R0(a * 0.42) | 1, f = th / Math.PI * nv, k = Math.floor(f), d = e(cx, a, b, x, y), edge = Math.min(f - k, k + 1 - f) * Math.PI / nv * a; let t = 0.6 + (H(k, ring[0], 5) - 0.5) * 0.34 + (N(x * 0.3, y * 0.3, 6) - 0.5) * 0.22 + (th - 1.57) * 0.14;
        if (edge < 0.62) t = 0.1; if (d < 1 + 1.1 / a) t += 0.22; if (e(cx, a + 4, b + 4, x, y) > 1) t = 0.12; let c = B.pick(vp, t, x, y); if (y > 147 && N(x * 0.2, y * 0.3, 9) > 0.5) c = mix(c, moss, 0.5); rr(g, x, y, 1, 1, c); continue;
      }
      const row = Math.floor((y - 130) / 5), fy = (y - 130) % 5, sft = H(row, 1, 2) * 17, bx = Math.floor((x + sft) / 17), jx = 5 + H(bx, row, 4) * 7, fx = x + sft - bx * 17, b2 = fx < jx ? bx * 2 : bx * 2 + 1;
      let t = 0.5 + (H(b2, row, 7) - 0.5) * 0.36 + (N(x * 0.16, y * 0.22, 8) - 0.5) * 0.34 - (x - 60) / 1700; if (fy === 0) t += 0.15; if (fy === 4 || fx < 1 || Math.abs(fx - jx) < 0.6) t = 0.09; if (y < 132) t -= 0.3;
      const wet = Math.max(0, (y - 146) / 8); t -= wet * 0.2; let c = B.pick(pal, t, x, y); if (t > 0.12 && N(x * 0.1, y * 0.16, 11) + wet * 0.24 > 0.72) c = mix(c, moss, 0.6); rr(g, x, y, 1, 1, c);
    }
    for (const cx of [107, 213]) for (let y = 138; y < AB.wl; y++) { const w = Math.min(9, 2 + (y - 138) * 0.9); for (let i = -R0(w); i <= w; i++) { const row = (y - 138) % 5 === 4; rr(g, cx + i, y, 1, 1, B.pick(vp, (i < 0 ? 0.76 : 0.26) + (H(i < 0 ? 1 : 2, (y / 5) | 0, cx) - 0.5) * 0.2 + (y - 138 < 2 ? 0.2 : 0) - (row ? 0.34 : 0) - Math.max(0, y - 148) * 0.03, cx + i, y)); } }   // 橋墩前面的分水尖
    if (sn) for (const cx of [107, 213]) rr(g, cx - 2, 137, 5, 1, sn[4]);
    // 正中間拱頂的吸水獸
    for (const [dx, dy, w, t] of [[-3, 129, 7, 0.7], [-4, 130, 9, 0.84], [-4, 131, 9, 0.5], [-3, 132, 7, 0.62], [-3, 133, 7, 0.3], [-2, 134, 5, 0.5], [-1, 135, 3, 0.24]]) for (let i = 0; i < w; i++) rr(g, 160 + dx + i, dy, 1, 1, B.pick(vp, t - i / w * 0.3, 160 + dx + i, dy)); for (const d of [-2, 2]) rr(g, 160 + d, 131, 1, 1, pal[0]); rr(g, 158, 133, 5, 1, pal[0]);
  };
  const archVines = (g, day, ss, sn) => {   // 從石縫裡長出來、垂在橋邊的藤
    const lf = sn ? null : (day ? [['#3c6a3c', '#5e9048', '#90ba60'], ['#2c5a38', '#467c44', '#74a658'], ['#8a3a24', '#c0582c', '#e88c44']] : [['#142a30', '#1e3e38', '#30584a'], ['#10242c', '#183430', '#284a40'], ['#2c2228', '#48302e', '#664238']])[ss === 3 ? 2 : ss], tw = day ? '#6a5444' : '#201e2a';
    for (const [x0, n, L] of [[80, 8, 11], [228, 9, 13], [2, 6, 17], [308, 6, 15]]) for (let i = 0; i < n; i++) { const x = x0 + i * 2.2, len = L * (0.35 + P().hash(i, x0, 3) * 0.75); for (let k = 0; k < len; k++) { const xx = R0(x + Math.sin(k * 0.5 + i) * 1.2), y = 128 + k; rr(g, xx, y, 1, 1, tw); if (!lf) { if (k % 5 === 1) rr(g, xx, y, 2, 1, sn ? sn[4] : tw); continue; } if (k % 2 === (i & 1)) rr(g, xx + (k & 2 ? 1 : -1), y, 2, 1, lf[P().hash(xx, y, 5) > 0.6 ? 2 : P().hash(xx, y, 6) > 0.4 ? 1 : 0]); } }
  };
  const archLamps = (g, day, sn) => {   // 橋上四盞紅燈籠（燈在 y 92）
    const B = P(), p = day ? '#3a2a30' : '#1a1720', h = day ? '#6a4c4c' : '#34303c';
    for (const x of [44, 124, 204, 284]) { rr(g, x, 86, 2, 19, p); rr(g, x, 86, 1, 19, h); rr(g, x - 1, 103, 4, 2, p); rr(g, x, 84, 2, 2, h); BGX.line(g, x + 1, 87, x + 6, 84, p); rr(g, x + 6, 83, 2, 1, h); rr(g, x + 7, 84, 1, 2, p); if (sn) { rr(g, x, 83, 2, 1, sn[4]); rr(g, x + 5, 82, 3, 1, sn[4]); } B.ditherGlow(g, x + 7, 92, 16, '#ff9848', 0.34); B.lantern(g, x + 7, 92, '#e0422e', true); }
  };
  const archBridge = (g, R, day, o = {}) => {
    const B = P(), ss = o.snow ? 3 : o.season || 0, sn = o.snow ? B.snowPal(day) : null, stone = day ? (sn ? '#a89ea4' : '#b0988c') : '#454c62';
    townSky(g, R, day, sn); townBank(g, day, o, sn, ss);
    B.lake(g, R, 110, 180, day ? '#c0909a' : '#263f68', day ? '#474a7c' : '#0c1732', { mid: day ? '#80709a' : '#162a4e', lit: { x: day ? 74 : 262, c: day ? '#ffdfa8' : '#f4ecc8', w: 8 }, seed: 12 });
    B.flip(g, 110, 40, { a: 0.6, tint: day ? '#5e4a7c' : '#101d3a', ta: 0.36, seed: 5 });
    archBack(g, day, sn, stone); archFront(g, day, sn, stone); archVines(g, day, ss, sn);
    B.flip(g, AB.wl, 44, { a: day ? 0.86 : 0.92, tint: day ? '#44467a' : '#0b1530', ta: 0.3, seed: 7, amp: 0.8 });
    rr(g, 0, AB.wl, 320, 1, day ? '#2e2c50' : '#070d1e'); for (let x = 2; x < 320; x += 6 + (x & 3)) { g.save(); g.globalAlpha = day ? 0.6 : 0.42; rr(g, x, AB.wl + 1 + (x & 1), 4, 1, day ? '#f0c8b8' : '#7ea0cc'); g.restore(); }   // 橋腳的水紋
    archLamps(g, day, sn);
    for (const x of [51, 131, 211, 291]) { B.lampLight(g, x, 98, day ? 26 : 42, { k: day ? 0.34 : 0.8, c: '#ff9a48' }); g.save(); for (let k = 0; k < 11; k++) { g.globalAlpha = (day ? 0.4 : 0.6) - k * 0.03; rr(g, x - 2 + Math.sin(k * 1.6 + x) * 2, 158 + k * 2, 5 - (k & 1), 1, k % 3 ? '#ff9a50' : '#ffd890'); } g.restore(); }
    // 水上漂著的花瓣、落葉、薄冰
    const fl = sn ? [sn[4], sn[2]] : ss === 0 ? ['#ffc4d2', '#f49ab4'] : ss === 2 ? ['#f0a040', '#c8602c'] : null;
    if (fl) for (let i = 0; i < 40; i++) { const x = B.hash(i, 1, 19) * 320, y = 157 + B.hash(i, 2, 19) * 22; rr(g, x, y, sn ? 3 + B.hash(i, 3, 19) * 8 : 2, 1, day || sn ? fl[i & 1] : B.nightTone(fl[i & 1], 0.5)); }
    if (ss === 1 && !sn) for (const [x, y, r] of [[14, 172, 8], [30, 177, 7], [2, 178, 7], [300, 174, 9], [317, 170, 7], [284, 178, 6]]) { const lp = B.rampOf(day ? '#4a7a56' : '#1c3a3c'); for (let j = -2; j <= 2; j++) { const w = r * Math.sqrt(1 - j * j / 6); for (let i = -R0(w); i <= w; i++) { if (Math.abs(i) < 1 && j > 0) continue; rr(g, x + i, y + j, 1, 1, B.pick(lp, 0.62 - i / r * 0.2 - j * 0.07 + ((i + 20) % 4 === 0 ? 0.14 : 0), x + i, y + j)); } } if (r > 7) { rr(g, x + 3, y - 6, 1, 5, lp[2]); rr(g, x + 1, y - 9, 5, 3, day ? '#f0a0b8' : '#8a6684'); rr(g, x + 2, y - 10, 3, 1, day ? '#ffd0dc' : '#a88aa4'); } }   // 夏天的荷葉
  };

  // ---------- 七、鎮外的小土坡（夜裡看銀河） ----------
  // 坡頂那條線（人站在 y 146 上下）；坡後面低下去的平地上是桃溪鎮和一條溪
  const knollTop = (x) => 138 + Math.pow((x - 186) / 150, 2) * 14 + Math.sin(x * 0.07) * 0.8;
  const knollSky = (g, R, day, sn) => {
    const B = P();
    if (day) {
      B.ditherGrad(g, 0, 112, sn ? ['#7e93b0', '#a0b1c6', '#c6d0da', '#e9e6de'] : ['#3c78bc', '#66a2da', '#a4ceea', '#f0f0da']);
      const c = sn ? ['#dfe6ee', '#c6d0dc', '#a8b6c6'] : ['#ffffff', '#e6f0f8', '#b4cce2'];
      B.cloud(g, 18, 52, 112, 26, c[0], c[1], c[2]); B.cloud(g, 150, 70, 60, 10, c[0], c[1], c[2]); B.cloud(g, 126, 20, 34, 6, c[0], c[1], c[2]);
    } else {
      B.ditherGrad(g, 0, 118, ['#050820', '#0a1130', '#15204c', '#26366a', '#46527e']);
      B.galaxy(g, [218, -16, 40, 124], 25, 114, { seed: 7 }); B.stars(g, R, 70, 100, '#c8d2fa', '#ffe8b8');
    }
  };
  // 從坡上往下看：一格一格的田、彎彎的溪、溪邊的桃溪鎮（夜裡一戶一戶的燈）
  const creekX = (y) => { const v = (y - 110) / 44; return 196 - 70 * v + 26 * Math.sin(v * 5.2); };
  const knollValley = (g, R, day, o, sn) => {
    const B = P(), H = B.hash, ss = o.season || 0, nt = (c, k = 0.72) => (day ? c : mix(c, '#121a38', k));
    mounts(g, day, o, 114, 42, 0, { seed: 11, n: 7, min: 0.36 });
    const F = (sn ? ['#dfe8f0', '#cdd9e6', '#e8eff6', '#c2d0df', '#d6e0ea'] : [['#8cba5a', '#74a852', '#e2c650', '#a2c468', '#9cc8d4'], ['#5c9c4e', '#74ae58', '#4c8a46', '#88b85e', '#68a058'], ['#dab65c', '#caa04c', '#b4904e', '#a2964e', '#e6ca7c'], ['#9c8c68', '#aa9a72', '#8c7e5e', '#968e6e', '#a29678']][ss]).map((c) => nt(c, 0.76));
    for (let y = 108; y < 164; y++) {
      const z = 40 / (y - 100), row = Math.floor(z * 3), e = Math.floor(40 / (y - 99) * 3) !== row;
      for (let x = 0; x < 320; x++) {
        const u = (x - 150) * z / 40 + row * 0.41 + (B.vnoise(x * 0.03, y * 0.08, 3) - 0.5) * 0.3 + 50, k = Math.floor(u), hw = 1 + Math.pow((y - 110) / 44, 2) * 10, d = Math.abs(x - creekX(y)) / Math.max(0.8, hw);
        let c = F[Math.floor(H(k, row, 5) * 5)]; const f = u - k;
        if (y > 110 && d < 1) c = B.pick(B.rampOf(day ? (sn ? '#8aa6bc' : '#7ab8d2') : '#2e4676'), 0.62 - d * 0.2 + (H(x >> 2, y, 6) - 0.5) * 0.4, x, y);
        else if (y > 110 && d < 1.5) c = nt(sn ? '#f4f8fb' : '#b8a878', 0.7);
        else if (e || f < 0.05 * z) c = sh(c, sn ? -0.12 : -0.26); else if (f < 0.1 * z) c = sh(c, 0.2); else c = sh(c, (B.vnoise(x * 0.4, y * 0.9, 8) - 0.5) * 0.3 + (H(x, y, 4) > 0.85 ? -0.1 : 0));
        rr(g, x, y, 1, 1, c);
      }
    }
    B.mistBand(g, 100, 116, day ? '#eceade' : '#5c6890', 0.34, 'bell');
    // 溪上的三孔小石橋
    const st = nt('#b4ac9c', 0.6); for (let i = 0; i < 24; i++) { const u = i / 23 * 2 - 1, y = R0(133 - (1 - u * u) * 4); rr(g, 146 + i, y, 1, 3 + R0((1 - u * u) * 2), sh(st, i < 12 ? 0.12 : -0.1)); rr(g, 146 + i, y - 1, 1, 1, sn ? sn[4] : sh(st, 0.4)); } for (const x of [150, 156, 163]) { rr(g, x, 133, 4, 3, nt('#4a6c80', 0.7)); rr(g, x + 1, 132, 2, 1, nt('#4a6c80', 0.7)); }
    // 桃溪鎮：一排一排的瓦房，房子中間夾著樹
    const pal = sn ? (day ? ['#5c6c74', '#7e909a', '#a6b6c2', '#ccd8e2', '#f0f5fa'] : ['#1c2838', '#2a3a4e', '#40546c', '#5c7490', '#8098b4']) : B.leaf5('green', ss === 3 ? 2 : ss, day), pk = sn ? pal : ss === 0 ? B.leaf5('peach', 0, day) : ss === 2 ? B.leaf5('maple', 2, day) : pal;
    const T = [[62, 118, 8, 3], [76, 117, 7, 3], [88, 118, 9, 4], [104, 118, 8, 3], [118, 119, 8, 3], [34, 124, 10, 4], [50, 123, 9, 4], [66, 125, 11, 5], [84, 124, 10, 4], [102, 125, 12, 5], [122, 125, 10, 4], [4, 132, 13, 5], [24, 133, 12, 5], [42, 132, 14, 6], [64, 134, 14, 6], [86, 133, 12, 5], [106, 134, 13, 5], [126, 133, 11, 5], [-5, 143, 17, 7], [18, 144, 15, 6], [40, 143, 17, 7], [64, 145, 15, 6], [2, 155, 19, 8], [28, 157, 17, 7]];
    T.forEach(([x, y, w, h], i) => {
      const n = H(i, 2, 9); B.foliage(g, [[x + w + 2, y - 3 - n * 2, 3 + w * 0.16, 3 + h * 0.4]], n > 0.55 ? pk : pal, i);
      if (i === 5) knollTower(g, 24, 122, day, sn);
      B.hut(g, x, y, w, h, { day, snow: sn, lit: !day && H(i, 1, 4) > 0.24, seed: i });
    });
    for (const [x, y, r] of [[142, 124, 4], [138, 132, 5], [120, 140, 5], [92, 142, 6], [204, 118, 4], [216, 121, 5], [232, 119, 4], [250, 124, 5], [292, 120, 5], [308, 124, 6], [186, 132, 4], [214, 134, 5], [244, 135, 5]]) B.foliage(g, [[x, y - r * 0.6, r, r * 0.8], [x + r * 0.9, y - r * 0.3, r * 0.8, r * 0.6]], H(x, 3, 1) > 0.55 ? pk : pal, x);
    B.hut(g, 282, 134, 14, 6, { day, snow: sn, lit: !day, seed: 3 }); B.hut(g, 300, 133, 10, 5, { day, snow: sn, seed: 4 });
    if (!day) {   // 街上的燈籠、鎮子上空暖暖的光、溪裡的倒影
      for (let i = 0; i < 26; i++) { const x = 8 + R0(H(i, 5, 2) * 122), y = [120, 127, 136, 147][i & 3] + R0(H(i, 6, 2) * 2); if (y > knollTop(x) - 2) continue; rr(g, x, y, 1, 1, i % 3 ? '#ffb050' : '#ff7440'); }
      B.ditherGlow(g, 74, 128, 46, '#ffa850', 0.2); for (let i = 0; i < 14; i++) { const y = 114 + i * 2, x = creekX(y); rr(g, x - 1 + (i & 1), y, 1 + (i > 7 ? 1 : 0), 1, i % 3 ? '#8ea4dc' : '#dce4ff'); }
    }
  };
  // 鎮上的小塔
  const knollTower = (g, x, y, day, sn) => {
    const c = day ? '#b08a74' : '#2a2a44', r = day ? '#4c5468' : '#141930';
    for (let k = 0; k < 5; k++) { const w = 10 - k * 1.6, yy = y - k * 5; rr(g, x - w / 2, yy - 4, w, 4, c); rr(g, x - w / 2, yy - 4, 1, 4, sh(c, 0.3)); rr(g, x - w / 2 - 1.5, yy - 5, w + 3, 1, r); rr(g, x - w / 2 - 0.5, yy - 6, w + 1, 1, sn ? sn[4] : sh(r, 0.26)); rr(g, x, yy - 3, 1, 2, day ? '#5a4034' : k % 2 ? '#ffc868' : '#14142a'); }
    rr(g, x, y - 31, 1, 6, r); rr(g, x, y - 32, 1, 1, '#e8c868');
  };
  // 攤開的織花毯子：兩頭有流蘇
  const rug = (g, x0, x1, y0, y1, day) => {
    const nt = (c) => (day ? c : mix(c, '#182044', 0.5)), h = y1 - y0;
    for (let y = y0; y < y1; y++) {
      const v = (y - y0) / (h - 1), e = (1 - v) * 7, a = R0(x0 + e), b = R0(x1 - e), m = (a + b) / 2;
      for (let x = a; x < b; x++) {
        const wx = (x - m) / (b - a) * (x1 - x0), bu = Math.min(x - a, b - 1 - x), dv = Math.abs(y - (y0 + y1 - 1) / 2), q = Math.abs(((wx + 200) % 12) - 6), d = q + dv * 1.7;
        let c = '#b0382c'; if (y === y0 || y === y1 - 1 || bu < 1) c = '#e0b04c'; else if (y === y0 + 1 || y === y1 - 2 || bu < 3) c = (x + y) % 3 === 0 ? '#f0dcae' : '#27406e'; else if (d < 1.6) c = '#f0dcae'; else if (d < 3.4) c = '#27406e'; else if (d < 4.6) c = '#e0b04c'; else if ((x * 3 + y * 5) % 7 === 0) c = '#8e2a24';
        rr(g, x, y, 1, 1, nt(c));
      }
      if (y & 1) { rr(g, a - 3, y, 3, 1, nt('#ecd6a4')); rr(g, b, y, 3, 1, nt('#ecd6a4')); }
    }
    rr(g, x0 + 1, y1, x1 - x0, 1, 'rgba(8,10,20,0.35)');
  };
  const knoll = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, gc = B.tone6(B.grassC(ss), day, ss === 2 ? 0.79 : 0.72), dk = gc.map((c) => sh(c, -0.22));
    knollSky(g, R, day, sn); knollValley(g, R, day, o, sn);
    // 坡頂的老樹：春天嫩綠、秋天轉紅、冬天剩枯枝
    const tr = day ? '#6e4e34' : '#2a2634';
    B.bough(g, 279, 149, 94, tr, { seed: 10, leaf: sn ? null : B.leaf5(ss === 2 ? 'maple' : 'green', ss, day), snow: sn, lean: -0.1, w: 8, spread: 1, size: 10.5 });
    // 草坡（冬天是雪坡，雪裡露出幾根枯草）
    if (sn) B.snowfield(g, 134, 180, sn, { seed: 6, inside: (x, y) => y >= knollTop(x), hz: 96 });
    else B.hillGrass(g, knollTop, 180, gc, { seed: 4, rim: day ? 0.16 : 0.3, tone: (x, y) => 0.12 - (y - 138) * 0.005 - (Math.hypot((x - 280) / 44, (y - 153) / 8) < 1 ? 0.18 : 0) });
    for (const [a, b] of [[277, 268], [279, 275], [282, 292]]) B.limb(g, [[a, 147], [(a + b) / 2, 149], [b, 152]], 3, 1, tr);   // 露出來的樹根
    for (let i = 0; i < 26; i++) { const x = R0(H(i, 1, 21) * 320), y = R0(knollTop(x) + 2 + H(i, 2, 21) * 34); if (x > 156 && x < 226 && y < 156) continue; B.bladeTuft(g, x, y, 5 + (y - 138) * 0.12 + H(i, 3, 21) * 3, sn ? (day ? '#a89a74' : '#4a4a5a') : gc, { n: 5, seed: i, snow: sn, tip: sn || ss === 3 ? null : ss === 2 ? (day ? '#e8d8a8' : '#7a7a8a') : null }); }
    if (!sn && ss < 3) {   // 坡上的野花：春天粉白、夏天黃、秋天野菊
      const FC = [['#f8d0dc', '#ffffff', '#f0a0b8'], ['#ffe070', '#ffffff', '#f0b8d8'], ['#f0c040', '#f8e8b0', '#e89048']][ss];
      for (let i = 0; i < 46; i++) { const k = i >> 2, x = R0(H(k, 4, 22) * 316 + H(i, 5, 22) * 12), y = R0(knollTop(x) + 3 + H(k, 6, 22) * 30 + H(i, 7, 22) * 4); if (x > 158 && x < 224 && y < 154) continue; const c = FC[k % 3]; rr(g, x, y, 1, 2, gc[1]); rr(g, x - (i & 1), y - 1, 2, 1, day ? c : mix(c, '#2a3462', 0.45)); if (y > 156) rr(g, x, y - 2, 1, 1, day ? sh(c, 0.3) : mix(c, '#2a3462', 0.3)); }
    }
    // 毯子、銅奶茶壺和兩個碗、裝點心的竹籃
    rug(g, 162, 212, 140, 150, day);
    const cu = B.rampOf(day ? '#c07a40' : '#5a4448'); for (let k = 0; k < 7; k++) { const w = [2, 3, 4, 4, 4, 4, 3][k]; for (let x = -w; x <= w; x++) rr(g, 153 + x, 143 + k, 1, 1, B.pick(cu, 0.72 - (x + w) / (w * 2) * 0.6 + (k === 1 ? 0.2 : 0), x + 8, k)); } rr(g, 152, 141, 3, 2, cu[4]); rr(g, 153, 140, 1, 1, cu[5]); rr(g, 158, 144, 2, 1, cu[4]); rr(g, 159, 143, 2, 1, cu[4]); for (const [x, y] of [[149, 141], [149, 140], [150, 139], [151, 138], [152, 138], [153, 138], [154, 138], [155, 139], [156, 140], [156, 141]]) rr(g, x, y, 1, 1, cu[2]); rr(g, 149, 150, 11, 1, 'rgba(8,10,20,0.35)');
    for (const x of [143, 137]) { rr(g, x, 148, 5, 1, day ? '#fff6e6' : '#8a92b4'); rr(g, x, 149, 5, 1, day ? '#4a78a8' : '#34487a'); rr(g, x + 1, 150, 3, 1, day ? '#d8d0c0' : '#5a6286'); rr(g, x + 1, 148, 3, 1, day ? '#e0b088' : '#6a5a68'); }
    B.basket(g, 221, 151, 6, day ? '#b8944e' : '#4c4246', { h: 7, fill: (q, x, y) => { rr(q, x - 4, y - 2, 8, 2, day ? '#e8dcc0' : '#6c7090'); rr(q, x - 3, y - 3, 5, 1, day ? '#f8f0dc' : '#8890b0'); rr(q, x + 1, y - 3, 3, 2, day ? '#d8a050' : '#5e5058'); } });
    // 靠近的草叢，把兩個角框起來
    for (const [x, y, h] of [[6, 182, 24], [22, 184, 17], [40, 184, 12], [300, 184, 15], [314, 182, 23]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a08e64' : '#3e4052') : dk, { n: 9, seed: x, snow: sn, tip: ss === 2 || ss === 3 ? (day ? '#eadcb0' : '#6e7490') : null });
    if (!day && !sn && ss < 3) for (let i = 0; i < 9; i++) { const x = 30 + R0(H(i, 8, 3) * 262), y = 126 + R0(H(i, 9, 3) * 40); B.ditherGlow(g, x, y, 4, '#d0ff80', 0.34); rr(g, x, y, 1, 1, '#f4ffb0'); }
  };

  // ---------- 八、雲海天闕 ----------
  // 仙人都搬走了的天上宮殿：底下一座座宮殿只從雲裡露出屋頂，沒有一扇窗是亮的；右邊是最高的望更樓，樓頂木架上掛著更夫的小鐘
  // 雲裡露出來的宮殿：cx 中心、y 最底下那層簷口、w 簷寬、n 幾層、far 越大越淡
  const skyHall = (g, cx, y, w, n, day, far, seed = 1) => {
    const B = P(), hz = (c) => mix(c, day ? '#cfdcec' : '#34457a', far), tl = hz(day ? '#3e6c80' : '#2c4064'), wl = hz(day ? '#e6e0d6' : '#46527a'), dk = hz(day ? '#54627a' : '#161e3a'), gd = hz(day ? '#d8b458' : '#7c7258');
    let e = y, ww = w; const th = Math.max(5, R0(w * 0.17)), bh = Math.max(4, R0(w * 0.1));
    for (let i = 0; i < n; i++) {
      const hw = ww / 2, bw = R0(hw * 0.74); for (let yy = 0; yy < bh + 5; yy++) for (let x = -bw; x <= bw; x++) { const q = ((x + bw) % 6 + 6) % 6; rr(g, cx + x, e + yy, 1, 1, yy === 0 ? sh(dk, -0.2) : q < 1 ? sh(wl, -0.24) : q > 1 && q < 5 && yy > 1 ? dk : wl); }
      B.tiles(g, R0(cx - hw), R0(cx + hw) + 1, e - th, e, tl, { inset: R0(ww * 0.17), curl: Math.max(2, R0(ww * 0.06)), pitch: 3, seed: seed + i, ridge: i === n - 1 ? gd : null }); rr(g, cx - hw + 2, e + 1, ww - 4, 1, gd);
      e -= th + bh; ww *= 0.76;
    }
    const t = e + bh; rr(g, cx - 1, t - 5, 3, 5, gd); rr(g, cx, t - 9, 1, 4, sh(gd, 0.3)); rr(g, cx - 2, t - 2, 5, 1, sh(gd, -0.2));
  };
  // 樓頂掛鐘的木架：兩根木柱、斜撐、兩頭翹起來的橫梁（中間的銅鉤要對到 live.tianque 畫的那口鐘）
  const bellFrame = (g, day) => {
    const B = P(), wd = B.tone6('#a8703e', day, 0.46), px = (x, y, w, h, t) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rr(g, x + i, y + j, 1, 1, B.pick(wd, t + (B.vnoise((x + i) * 0.4, (y + j) * 0.3, 3) - 0.5) * 0.26, x + i, y + j)); };
    for (const x of [257, 287]) { B.post(g, x, 24, 52, 5, wd, { seed: x, grain: 0.3 }); px(x - 2, 49, 9, 3, 0.3); px(x - 2, 48, 9, 1, 0.9); const s = x < 270 ? 1 : -1; for (let k = 0; k < 8; k++) px(s > 0 ? x + 5 + k : x - 2 - k, 36 - k, 2, 2, 0.5); }
    px(253, 30, 43, 1, 0.9); px(253, 31, 43, 2, 0.4);
    for (let x = 248; x <= 301; x++) { const e = Math.abs(x - 274.5) / 27, up = R0(Math.pow(e, 4) * 5); px(x, 21 - up, 1, 1, 0.96); px(x, 22 - up, 1, 2, 0.6); px(x, 24 - up, 1, 1, 0.16); } for (const x of [247, 300]) { rr(g, x, 15, 3, 2, day ? '#e0b048' : '#8a7450'); rr(g, x, 15, 1, 1, day ? '#fff0b8' : '#c8b078'); } px(266, 17, 18, 1, 0.8); px(264, 18, 22, 2, 0.44);
    rr(g, 272, 24, 6, 2, day ? '#8e6420' : '#5a4a34'); rr(g, 274, 26, 1, 8, day ? '#f0c860' : '#b89a58'); rr(g, 275, 26, 1, 8, day ? '#8e6420' : '#5a4a34'); for (const [x, y] of [[276, 33], [277, 34], [277, 35], [276, 36], [275, 37], [274, 37], [273, 36], [272, 35]]) rr(g, x, y, 1, 1, x > 275 ? (day ? '#e8c060' : '#b89a58') : day ? '#c8923a' : '#8a7450');   // 銅鉤
  };
  const watchTower = (g, day) => {
    const B = P(), N = B.vnoise, jd = B.tone6('#d4d6dc', day, 0.52), tl = day ? '#2f5f74' : '#2c4266', wd = B.tone6('#35626a', day, 0.56), gd = day ? '#dcb050' : '#8e7a50', pl = day ? '#e6e2da' : jd[2], pt = day ? '#2c5f68' : '#1c3a50', cl = B.tone6('#a8483a', day, 0.6);
    const lat = (x, y, w, h) => { rr(g, x - 1, y - 1, w + 2, h + 2, wd[1]); B.lattice(g, x, y, w, h, { c: wd[3], paper: day ? '#8c98a8' : '#141c36', k: 'ice' }); rr(g, x - 1, y - 1, w + 2, 1, gd); };
    const sill = (x0, x1, y, h) => { for (let k = 0; k < h; k++) for (let x = x0; x < x1; x++) rr(g, x, y + k, 1, 1, B.pick(jd, (k === 0 ? 0.98 : k === h - 1 ? 0.16 : k === 1 ? 0.76 : 0.52) - (x - x0) / (x1 - x0) * 0.14 + (N(x * 0.16, k * 0.5, 5) - 0.5) * 0.22, x, y + k)); };
    const beam = (x0, x1, y) => { rr(g, x0, y, x1 - x0, 4, pt); rr(g, x0, y, x1 - x0, 1, sh(pt, 0.34)); rr(g, x0, y + 3, x1 - x0, 1, sh(pt, -0.4)); for (let x = x0 + 3; x < x1 - 4; x += 8) { rr(g, x, y + 1, 4, 1, gd); rr(g, x + 1, y + 2, 2, 1, sh(gd, -0.24)); } };
    rr(g, 236, 146, 78, 3, 'rgba(10,14,34,0.3)');
    // 第一層：白牆、褪色的紅柱、兩扇沒有人開過的門
    B.plaster(g, 246, 100, 303, 137, pl, { seed: 6, eave: 8, damp: 7, dampC: day ? '#b4bcc4' : null }); lat(253, 110, 7, 15); lat(290, 110, 7, 15); beam(244, 305, 101);
    B.doors(g, 264, 107, 21, 30, day ? '#35626a' : wd[2], { seed: 3, ring: gd }); rr(g, 262, 105, 25, 2, gd); rr(g, 262, 107, 2, 30, wd[4]); rr(g, 285, 107, 2, 30, wd[1]);
    for (const x of [244, 300]) { B.post(g, x, 101, 137, 5, cl, { seed: x, grain: 0.3 }); rr(g, x - 1, 134, 7, 3, jd[3]); rr(g, x - 1, 134, 7, 1, jd[5]); rr(g, x, 112, 5, 1, gd); }
    // 白玉台基：束腰、三級台階
    sill(238, 312, 137, 3); for (let y = 140; y < 145; y++) for (let x = 241; x < 309; x++) rr(g, x, y, 1, 1, B.pick(jd, 0.44 - (x - 241) / 68 * 0.16 + ((x - 241) % 11 < 1 ? -0.24 : (x - 241) % 11 < 2 ? 0.2 : 0) + (y === 140 ? -0.2 : 0) + (Math.abs((x - 241) % 11 - 6) + Math.abs(y - 142) < 3 ? 0.18 : 0), x, y)); sill(238, 312, 145, 3);
    for (let k = 0; k < 3; k++) sill(264 - k * 3, 286 + k * 3, 138 + k * 4, 4);
    // 第一層的飛簷，上面一圈小欄杆，第二層的格窗
    B.dougong(g, 238, 311, 97, pt); B.tiles(g, 228, 322, 81, 97, tl, { inset: 18, curl: 6, seed: 3, pitch: 4 });
    B.plaster(g, 252, 64, 297, 84, pl, { seed: 8, eave: 6, damp: 0 }); for (let i = 0; i < 4; i++) lat(256 + i * 10, 68, 7, 9); beam(250, 299, 63); for (const x of [250, 295]) B.post(g, x, 63, 82, 4, cl, { seed: x, grain: 0.3 });
    B.balus(g, 246, 83, 303, 83, jd, { gap: 14, h: 8, w: 3, seed: 4 });
    B.dougong(g, 246, 303, 59, pt); B.tiles(g, 238, 312, 49, 60, tl, { inset: 11, curl: 6, seed: 5, pitch: 4 });
    // 樓頂的平台
    sill(249, 301, 46, 4); bellFrame(g, day); B.balus(g, 250, 49, 300, 49, jd, { gap: 12, h: 7, w: 2, seed: 9 });
    for (const [x, y] of [[227, 94], [321, 94], [237, 57], [311, 57]]) { rr(g, x, y, 1, 2, day ? '#8a6a30' : '#4c4a44'); rr(g, x - 1, y + 2, 3, 3, gd); rr(g, x, y + 5, 1, 1, gd); }   // 簷角的銅鈴
  };
  const tianque = (g, R, day) => {
    const B = P(), H = B.hash, jd = B.tone6('#d2d5dc', day, 0.54), c1 = day ? ['#ffffff', '#ecdfe4', '#b2bad8'] : ['#9aaad4', '#58699c', '#2c3a68'];
    if (day) { B.ditherGrad(g, 0, 126, ['#3c62ac', '#7098d4', '#b8cbec', '#f4dcd8', '#fdeed4']); B.ditherGlow(g, 60, 96, 84, '#fff0cc', 0.5); for (const [x, y, w, h] of [[20, 18, 90, 6], [128, 34, 76, 6], [-10, 52, 60, 5], [186, 14, 44, 4]]) B.cloud(g, x, y, w, h, '#fff6ee', '#f0d8d8', '#c4bcd8'); }
    else { B.ditherGrad(g, 0, 126, ['#050920', '#0e1838', '#1b2a56', '#33457a']); B.stars(g, R, 130, 100, '#e0e6ff', '#ffe8c0'); B.ditherGlow(g, 74, 30, 46, '#8ea2dc', 0.34); B.moon(g, 74, 30, 12, '#fbf6e2', '#f0e6c4', '#1c2440'); for (const [x, y, w, h] of [[86, 44, 84, 5], [16, 54, 60, 4], [168, 24, 62, 5]]) B.cloud(g, x, y, w, h, '#5a6c9e', '#3a4a7a', '#26345e'); }
    // 遠的宮殿、雲、近的宮殿、雲，一層一層往下沉
    for (const [x, y, w, n] of [[20, 96, 30, 2], [58, 92, 24, 3], [112, 94, 34, 2], [160, 90, 26, 3], [204, 95, 34, 2]]) skyHall(g, x, y, w, n, day, 0.56, x);
    B.cloudSea(g, R, 104, 15, c1[0], c1[1], c1[2]);
    for (const [x, y, w, n] of [[84, 108, 46, 2], [186, 110, 52, 2], [140, 104, 28, 4]]) skyHall(g, x, y, w, n, day, 0.28, x);
    B.cloudSea(g, R, 116, 14, c1[0], c1[1], c1[2]);
    skyHall(g, 30, 119, 74, 2, day, 0.08, 7); B.cloudSea(g, R, 130, 12, day ? '#ffffff' : '#a8b8e0', c1[1], c1[2]);
    // 雲階：從欄杆的缺口往下走，一塊一塊玉石板浮在雲上，越遠越小
    for (let i = 13; i >= 0; i--) { const u = i / 13, x = 124 - Math.pow(u, 0.8) * 62 + Math.sin(u * 3) * 10, y = R0(137 - Math.pow(u, 0.72) * 21), w = 40 * Math.pow(1 - u, 1.2) + 6, h = Math.max(1, R0(3 - u * 2.4)); for (let j = 0; j < h + 1; j++) for (let q = -w / 2; q < w / 2; q++) rr(g, x + q, y + j, 1, 1, B.pick(jd, (j === 0 ? 0.96 : j < h ? 0.62 : 0.16) - q / w * 0.2, R0(x + q), y + j)); }
    // 白玉平台和欄杆（中間缺口就是雲階的第一級）
    B.stoneFloor(g, 138, jd, { hz: 98, rowH: 13, tileW: 42, seed: 11, moss: day ? '#a4b4b0' : '#3a5068', tone: (x, y) => (Math.abs(B.vnoise(x * 0.03, y * 0.08, 5) - 0.5) < 0.03 ? 0.12 : 0) });
    B.balus(g, 0, 139, 100, 139, jd, { gap: 24, h: 15, seed: 6, off: 10 }); B.balus(g, 148, 139, 240, 139, jd, { gap: 23, h: 15, seed: 7 });
    for (const x of [99, 145]) { B.post(g, x, 116, 142, 7, jd, { flat: true, seed: x }); for (let k = 0; k < 6; k++) { const w = [3, 5, 7, 9, 9, 7][k]; for (let i = 0; i < w; i++) rr(g, x + 3 - (w >> 1) + i, 110 + k, 1, 1, B.pick(jd, 0.94 - i / w * 0.5 - k * 0.05, x + i, k)); } rr(g, x - 1, 141, 9, 2, jd[1]); }
    watchTower(g, day);
    // 從雲海漫上來、貼著地面的薄雲
    for (const [x, y, w] of [[-14, 144, 74], [96, 141, 60], [186, 143, 58], [282, 150, 60]]) for (let k = 0; k < 6; k++) for (let i = 0; i < w; i++) { const e = Math.min(1, i / 18, (w - i) / 18) * (1 - Math.abs(k - 2.5) / 3.4), xx = x + i + k * 2; if (((xx * 3 + (y + k) * 5) & 7) / 8 + H(xx >> 3, k, x + 40) * 0.3 < e) { g.save(); g.globalAlpha = day ? 0.6 : 0.3; rr(g, xx, y + k, 1, 1, day ? '#ffffff' : '#a8b8e0'); g.restore(); } }
    if (!day) { B.ditherGlow(g, 274, 40, 26, '#b4c4f0', 0.16); B.ditherGlow(g, 120, 160, 70, '#a8bcf0', 0.14); }
  };

  // ---------- 九、山頂的青崖觀（重陽登高） ----------
  // 雲海上面的小道觀：右邊是重簷的紅牆觀門，左邊石欄杆外就是懸崖，一棵老松斜斜探出去
  const qyHall = (g, day, sn) => {
    const B = P(), H = B.hash, N = B.vnoise, st = B.tone6('#b0a898', day, 0.58), rd = B.tone6('#a83c30', day, 0.58), tl = day ? '#4a5a60' : '#2e3c5e', pt = day ? '#2f6a62' : '#1c3a4a', wd = B.tone6('#7e2c22', day, 0.6);
    // 上層：一小截牆、一排格窗，屋脊中間立著葫蘆寶頂
    B.plaster(g, 220, 47, 293, 62, day ? '#b8483a' : rd[3], { seed: 4, eave: 4, damp: 0 }); for (let i = 0; i < 5; i++) { rr(g, 226 + i * 13, 50, 10, 9, wd[1]); B.lattice(g, 227 + i * 13, 51, 8, 7, { c: wd[3], paper: day ? '#e8d8b0' : '#8a6a48', k: 'grid' }); }
    B.dougong(g, 214, 299, 43, pt); B.tiles(g, 204, 309, 22, 43, tl, { inset: 14, curl: 5, seed: 8, pitch: 4, snow: sn, moss: sn ? null : day ? '#6a8448' : '#2c4848' });
    for (const [x, s] of [[219, 1], [292, -1]]) for (let k = 0; k < 7; k++) rr(g, x + (s > 0 ? 0 : 3 - (k >> 1)) + (s > 0 ? k >> 2 : 0), 21 - k, 4 - (k >> 1), 1, k ? st[3] : st[5]);   // 屋脊兩頭的鴟吻
    const gd = B.tone6('#d0a040', day, 0.52); for (const [yy, w] of [[21, 3], [20, 4], [19, 4], [18, 3], [17, 1], [16, 2], [15, 3], [14, 2], [13, 1], [12, 0], [11, 0]]) for (let i = -w; i <= w; i++) rr(g, 256 + i, yy, 1, 1, B.pick(gd, 0.8 - (i + w) / (w * 2 + 1) * 0.6, 256 + i, yy));
    // 下層：斑駁的紅牆、兩邊的圓窗
    B.plaster(g, 202, 78, 320, 131, day ? '#b0443a' : rd[3], { seed: 9, eave: 9, damp: 12, dampC: day ? '#8a5a48' : null });
    for (const cx of [219, 295]) for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = Math.sqrt(x * x + y * y); if (d > 10.4) continue; let c; if (d > 7.6) c = B.pick(st, 0.62 - (x + y) * 0.025 * (d > 9 ? 1 : -0.6) + (N(x * 0.4, y * 0.4, cx) - 0.5) * 0.2, cx + x, 107 + y); else { const q = (Math.abs(x) + Math.abs(y)) % 5 === 0 || x === 0 || y === 0; c = q ? wd[3] : day ? '#3a2a28' : '#c08a4c'; } rr(g, cx + x, 107 + y, 1, 1, c); }
    // 大門：敞著，裡面供桌上點著兩根蠟燭
    rr(g, 234, 92, 44, 41, wd[0]); for (let y = 94; y < 132; y++) for (let x = 236; x < 276; x++) rr(g, x, y, 1, 1, B.pick(day ? ['#1c1210', '#2c1c16', '#46301f', '#6e4c2a', '#9a6e38'] : ['#1a1012', '#3a2018', '#6e4224', '#a86c30', '#d89a48'], 0.5 - Math.hypot((x - 256) / 26, (y - 116) / 22) * 0.62, x, y));
    rr(g, 249, 98, 15, 17, day ? '#8a7448' : '#b89050'); rr(g, 250, 99, 13, 15, day ? '#d8c898' : '#f0d490'); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { if (x * x + y * y > 18) continue; const k = y < 0 ? x * x + (y + 2) * (y + 2) < 5 || (x < 0 && !(x * x + (y - 2) * (y - 2) < 5)) : !(x * x + (y - 2) * (y - 2) < 5) && x < 0; rr(g, 256 + x, 106 + y, 1, 1, k ? '#2a2020' : '#f8f0dc'); }   // 牆上掛的太極圖
    rr(g, 243, 119, 27, 2, wd[5]); rr(g, 243, 121, 27, 7, wd[3]); rr(g, 246, 121, 1, 7, wd[1]); rr(g, 266, 121, 1, 7, wd[1]); rr(g, 253, 115, 7, 4, gd[3]); rr(g, 253, 115, 7, 1, gd[5]); for (const x of [246, 266]) { rr(g, x, 114, 1, 5, '#e8dcc8'); rr(g, x, 112, 1, 2, '#ffd870'); } B.ditherGlow(g, 256, 114, 17, '#ffd080', day ? 0.24 : 0.4);
    for (const [x, s] of [[236, 1], [269, -1]]) { B.planks(g, x, 94, x + 7, 132, day ? '#8c3026' : wd[3], { bw: 7, seed: 2, eave: 3 }); for (let y = 98; y < 130; y += 6) for (const d of [1, 4]) rr(g, x + d, y, 1, 1, gd[4]); rr(g, s > 0 ? x + 5 : x + 1, 113, 1, 3, gd[5]); }
    // 紅漆柱子、彩畫的額枋、斗拱和下簷
    rr(g, 202, 76, 118, 7, pt); rr(g, 202, 76, 118, 1, sh(pt, 0.3)); rr(g, 202, 82, 118, 1, sh(pt, -0.4)); for (let x = 206; x < 318; x += 9) if (Math.abs(x - 254) > 20) { rr(g, x, 78, 5, 3, gd[2]); rr(g, x + 1, 78, 3, 1, gd[5]); rr(g, x + 2, 80, 1, 1, day ? '#d8503a' : '#6a3440'); }
    for (const x of [203, 229, 279, 305]) { B.post(g, x, 83, 131, 5, rd, { seed: x, grain: 0.16, tone: (xx, yy) => (yy < 90 ? -0.24 : 0) }); rr(g, x - 1, 128, 7, 3, st[3]); rr(g, x - 1, 128, 7, 1, st[5]); }
    B.dougong(g, 196, 320, 72, pt); B.tiles(g, 188, 330, 57, 72, tl, { inset: 16, curl: 5, seed: 6, pitch: 4, snow: sn, moss: sn ? null : day ? '#6a8448' : '#2c4848' });
    Glyph201.plaque(g, 256, 80, '青崖觀', day ? {} : { gold: ['#d0ac60', '#8e763e', '#54462c'], ink: ['#f4d890', '#b89850'] });
    // 石台基和三級台階
    B.bricks(g, 196, 131, 320, 141, day ? '#a39b8b' : st[2], { bw: 14, bh: 5, seed: 6, moss: sn ? null : day ? '#6c8a48' : '#2c4a4a' }); rr(g, 195, 130, 125, 2, sn ? sn[4] : st[5]); rr(g, 195, 132, 125, 1, st[1]);
    for (let k = 0; k < 3; k++) { const y = 132 + k * 4, w = 24 + k * 3; for (let x = 256 - w; x < 256 + w; x++) { rr(g, x, y, 1, 1, sn && N(x * 0.2, k, 3) > 0.4 ? sn[4] : st[5]); rr(g, x, y + 1, 1, 1, B.pick(st, 0.72 + (N(x * 0.2, k, 5) - 0.5) * 0.3, x, y)); rr(g, x, y + 2, 1, 1, B.pick(st, 0.42 + (N(x * 0.2, k, 6) - 0.5) * 0.3, x, y)); rr(g, x, y + 3, 1, 1, st[1]); } }
    for (const lx of [228, 284]) { B.lantern(g, lx, 90, '#d8402c', !day); if (!day) B.ditherGlow(g, lx, 94, 22, '#ffa850', 0.36); }
  };
  // 院子裡的銅香爐：三足、兩耳、爐身一圈獸面，香灰裡插著三炷香（煙在 live.qingya）
  const qyBurner = (g, x, y, day, sn) => {
    const B = P(), br = B.tone6('#7c6a3c', day, 0.54), prof = [15, 15, 13, 12, 12, 13, 13, 13, 12, 11, 9]; rr(g, x - 15, y, 31, 2, 'rgba(8,8,16,0.32)');
    for (const dx of [-10, 0, 9]) for (let k = 0; k < 8; k++) for (let i = -2 + (k > 4 ? 1 : 0); i <= 1; i++) rr(g, x + dx + i + (k > 5 ? Math.sign(dx) : 0), y - 7 + k, 1, 1, br[i < 0 ? 4 : 1]);
    prof.forEach((w, k) => { for (let i = -w; i <= w; i++) { let t = 0.84 - Math.abs(i / w + 0.34) * 0.62 - k * 0.012; if (k === 0) t += 0.16; else if (k === 2) t -= 0.3; else if (k > 3 && k < 8 && (i + 60) % 6 < 2) t += k % 2 ? 0.18 : -0.2; rr(g, x + i, y - 17 + k, 1, 1, B.pick(br, t, x + i, y + k)); } });
    for (const s of [-1, 1]) { rr(g, x + s * 13 - 1, y - 23, 3, 6, br[s < 0 ? 4 : 2]); rr(g, x + s * 13, y - 21, 1, 3, day ? '#3a3020' : '#101426'); } rr(g, x - 13, y - 18, 27, 1, sn ? sn[4] : day ? '#cfc6b4' : '#6a7088');
    for (const [dx, h] of [[-4, 9], [0, 12], [4, 8]]) { rr(g, x + dx, y - 18 - h, 1, h, day ? '#a83c2c' : '#5c2c3c'); rr(g, x + dx, y - 19 - h, 1, 1, '#ff9a4c'); if (!day) B.ditherGlow(g, x + dx, y - 19 - h, 5, '#ff9a4c', 0.4); }
  };
  // 一盆花：跟著季節開（春杜鵑、夏梔子、秋菊花、冬天剩下枝葉和紅果子）
  const qyPot = (g, x, y, ss, day, sn, k = 0) => {
    const B = P(), H = B.hash, p = B.tone6('#a8623c', day, 0.6), lf = B.leaf5('green', ss === 3 ? 2 : 1, day), fc = [['#f07aa0', '#ffc0d4'], ['#f4f4ec', '#ffffff'], [['#f0b828', '#ffe880'], ['#f4ecd8', '#ffffff'], ['#b468b8', '#e8b0e4']][k % 3], ['#c8302c', '#f07058']][ss].map((c) => (day ? c : mix(c, '#1c2850', 0.42)));
    rr(g, x - 6, y, 13, 2, 'rgba(8,8,16,0.28)'); for (let j = 0; j < 7; j++) { const w = j < 2 ? 5 : 4 - (j > 5 ? 1 : 0); for (let i = -w; i <= w; i++) rr(g, x + i, y - 7 + j, 1, 1, B.pick(p, (j === 0 ? 0.96 : j === 2 ? 0.2 : 0.74) - (i + w) / (w * 2 + 1) * 0.5, x + i, y + j)); }
    B.foliage(g, [[x, y - 10, 7, 4], [x - 1, y - 13, 5, 4]], lf, x); for (let i = 0; i < (ss === 1 ? 5 : ss === 3 ? 7 : 9); i++) { const fx = R0(x - 6 + H(i, 1, x) * 12), fy = R0(y - 17 + H(i, 2, x) * 8); if (ss === 3) { rr(g, fx, fy, 1, 2, fc[0]); continue; } rr(g, fx - 1, fy - 1, 3, 3, fc[0]); rr(g, fx - 1, fy - 1, 2, 1, fc[1]); rr(g, fx - 1, fy, 1, 1, fc[1]); rr(g, fx + 1, fy + 1, 1, 1, sh(fc[0], -0.3)); if (i % 3 === 0) rr(g, fx + 2, fy, 1, 1, lf[1]); } if (sn) { rr(g, x - 4, y - 17, 7, 2, sn[4]); rr(g, x + 2, y - 14, 4, 1, sn[3]); }
  };
  const qingya = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, st = B.tone6('#a8a08e', day, 0.6), ms = sn ? null : day ? '#6c8a48' : '#2c4a4a';
    // 很高的天，太陽在左邊的雲海上（夜裡是月亮）
    if (day) { B.ditherGrad(g, 0, 124, sn ? ['#7f96b6', '#a8b8cc', '#d0d8e0', '#efe9dc'] : ss === 2 ? ['#2e68b0', '#5e9ad4', '#a8cfe6', '#f8e8c4'] : ['#3a78bc', '#72aadc', '#b4d8ea', '#f8ecca']); B.ditherGlow(g, 116, 62, 60, '#fff0c0', 0.62); BGX.disc(g, 116, 62, 9, '#ffe9a0'); BGX.disc(g, 115, 61, 7, '#fffbe4'); for (const [x, y, w, h] of [[6, 26, 66, 6], [132, 30, 54, 5], [60, 80, 44, 4]]) B.cloud(g, x, y, w, h, '#fffdf4', '#f4ead8', '#d8d4d4'); }
    else { sky(g, R, false, { moonX: 118 }); }
    // 遠山一座座從雲海裡冒出來
    mounts(g, day, o, 128, 70, 0, { seed: 41, haze: 0.42, sharp: 0.98, list: [[14, 56, 44], [96, 50, 30], [150, 74, 40], [126, 42, 28], [200, 54, 44], [66, 38, 30]] });
    B.cloudSea(g, R, 114, 18, day ? '#ffffff' : '#93a4cc', day ? '#dce4ee' : '#56689a', day ? '#9db2cc' : '#2e3e66');
    B.cloudSea(g, R, 127, 17, day ? '#ffffff' : '#a4b4d8', day ? '#dfe6ee' : '#6476a6', day ? '#a4b8d0' : '#3a4a74');
    if (ss === 2 && day) for (let i = 0; i < 9; i++) { const s = i < 5 ? 1 : -1, k = i < 5 ? i : i - 4, x = 164 + k * 6, y = R0(48 + s * k * 2.4); rr(g, x, y, 2, 1, '#3e4a62'); rr(g, x + 2, y - 1, 2, 1, '#3e4a62'); rr(g, x - 2, y - 1, 2, 1, '#3e4a62'); }   // 往南飛的雁
    // 院子：石板地、懸崖邊的石欄杆
    B.stoneFloor(g, 134, st, { hz: 96, rowH: 12, tileW: 36, seed: 8, moss: ms, snow: sn, path: (x, y) => Math.max(0, 1.15 - Math.pow((x - 214 + (y - 140) * 1.4) / 74, 2)) });
    B.balus(g, 0, 135, 200, 137, st, { gap: 28, h: 15, seed: 6, snow: sn, moss: ms, off: 8 });
    // 銀杏：秋天整棵金黃，落得一地
    const gk = sn || ss === 3 ? null : ss === 2 ? (day ? ['#9a6c16', '#c4922a', '#e4b83c', '#f6d65e', '#fdf0a0'] : ['#3c3a44', '#5c5444', '#80724a', '#a4945c', '#c8b880']) : B.leaf5('green', ss, day);
    qyHall(g, day, sn); B.bough(g, 180, 143, 66, day ? '#7a6450' : '#2a283a', { seed: 5, leaf: gk, snow: sn, w: 5, size: 7, depth: 3 });
    if (ss === 2) for (let i = 0; i < 70; i++) { const x = R0(140 + H(i, 1, 71) * 110), y = R0(140 + Math.pow(H(i, 2, 71), 1.4) * 36); rr(g, x, y, 2, 1, day ? (i % 3 ? '#e8bc3c' : '#c4922a') : i % 3 ? '#8c8068' : '#544c50'); }
    // 探崖的老松，根抓著一塊大石頭
    B.boulder(g, 28, 150, 54, 20, B.tone6('#8c887c', day, 0.66), { seed: 14, snow: sn, moss: ms }); B.oldPine(g, 32, 142, 100, { seed: 9, dir: 1, lean: 0.36, c: pineC(day), trunk: day ? '#7a5438' : '#2a2432', snow: sn, w: 8, size: 1.1 });
    for (const [x, y, h] of [[8, 152, 9], [50, 153, 8]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a89a74' : '#434860') : B.tone6(B.grassC(ss), day, 0.74), { n: 6, seed: x, snow: sn });
    qyBurner(g, 132, 154, day, sn); [[204, 150], [300, 149], [314, 154], [217, 154]].forEach(([x, y], i) => qyPot(g, x, y, ss, day, sn, i));
    if (!day) { B.ditherGlow(g, 256, 140, 44, '#ffc070', 0.2); B.ditherGlow(g, 110, 156, 60, '#a8c0f0', 0.12); }
  };
  // 香爐上慢慢往上繞的煙
  Village141.live.qingya = { back(g, t) { for (let i = 0; i < 26; i++) { const u = (t * 0.07 + i / 26) % 1, x = 132 + Math.sin(u * 7 + t * 0.5) * (1 + u * 7) + u * 6, y = 122 - u * 58; g.save(); g.globalAlpha = 0.34 * (1 - u) * Math.min(1, u * 8); rr(g, x - 1 - u * 2, y, 2 + R0(u * 5), 2, '#eef0f4'); g.restore(); } } };

  // ---------- 十、山門前的石階 ----------
  // 青嵐劍派的山門：石階一路往上，盡頭是四柱三間的石牌坊，兩邊插著比人高的石劍；山嵐從松林中間流過去
  // 插在石座上的大石劍（x 中心、y 石座腳、h 全高）
  const stoneSword = (g, x, y, h, day, sn) => {
    const B = P(), N = B.vnoise, c = B.tone6('#a29d92', day, 0.58), top = y - h, bl = R0(h * 0.29), pt = (dx, yy, t) => rr(g, x + dx, yy, 1, 1, B.pick(c, t + (N((x + dx) * 0.4, yy * 0.2, x) - 0.5) * 0.24, x + dx, yy));
    for (let yy = top + bl; yy < y - 5; yy++) { const q = 5 - R0((yy - top - bl) / (h - bl) * 2.2); for (let i = -q; i <= q; i++) if (!(Math.abs(i) === q && N(yy * 0.4, i, x) > 0.72)) pt(i, yy, i === 0 ? 1 : i < 0 ? 0.64 + (i === -q ? 0.24 : 0) : 0.32 - (i === q ? 0.18 : 0)); }
    for (let k = 0; k < 4; k++) for (let i = -11 + (k === 3 ? 4 : 0); i <= 11 - (k === 3 ? 4 : 0); i++) pt(i, top + bl - 3 + k + (Math.abs(i) > 8 ? -2 : Math.abs(i) > 6 ? -1 : 0), 0.86 - k * 0.2 - i * 0.02);
    for (let yy = top + 4; yy < top + bl - 3; yy++) for (let i = -2; i <= 2; i++) pt(i, yy, (yy % 3 ? 0.66 : 0.24) - i * 0.12); for (let k = 0; k < 5; k++) { const w = [2, 3, 3, 3, 2][k]; for (let i = -w; i <= w; i++) pt(i, top + k, 0.84 - k * 0.08 - i * 0.08); }
    B.boulder(g, x, y, 30, 12, c, { seed: x, snow: sn, moss: sn ? null : day ? '#6a8848' : '#2c4848' });
    if (sn) { rr(g, x - 3, top - 1, 6, 2, sn[4]); rr(g, x - 8, top + bl - 4, 17, 1, sn[4]); } else for (let i = 0; i < 26; i++) { const yy = y - 8 - R0(B.hash(i, 1, x) * h * 0.4), dx = R0(B.hash(i, 2, x) * 6 - 3); rr(g, x + dx, yy, 2, 1, day ? (i % 3 ? '#6a8848' : '#8aa858') : i % 3 ? '#2c4848' : '#3c5c58'); }
  };
  // 四柱三間的石牌坊：中間高、兩邊低，三座瓦頂，柱腳是抱鼓石；cx 中心、y 地面
  const swordGate = (g, cx, y, day, sn) => {
    const B = P(), st = B.tone6('#b2aa9a', day, 0.56), tl = day ? '#46566a' : '#2e3c5e', pt = day ? '#2f6a66' : '#1c3a4a', gd = day ? '#d8a848' : '#8a7450';
    const beam = (x0, x1, yy, h) => { for (let k = 0; k < h; k++) for (let x = x0; x < x1; x++) rr(g, x, yy + k, 1, 1, B.pick(st, (k === 0 ? 0.92 : k === h - 1 ? 0.18 : 0.54) + (B.vnoise(x * 0.2, k, 7) - 0.5) * 0.24, x, yy + k)); };
    const band = (x0, x1, yy) => { rr(g, x0, yy, x1 - x0, 3, pt); rr(g, x0, yy, x1 - x0, 1, sh(pt, 0.3)); for (let x = x0 + 2; x < x1 - 2; x += 6) { rr(g, x, yy + 1, 3, 1, gd); rr(g, x + 1, yy + 2, 1, 1, day ? '#c8503a' : '#5a3440'); } };
    // 兩邊矮的間、中間高的間
    for (const s of [-1, 1]) { const a = Math.min(cx + s * 21, cx + s * 41), b = Math.max(cx + s * 21, cx + s * 41); beam(a, b, y - 34, 4); band(a + 2, b - 2, y - 30); beam(a, b, y - 27, 3); B.dougong(g, a - 3, b + 3, y - 38, pt); B.tiles(g, a - 8, b + 8, y - 50, y - 38, tl, { inset: 6, curl: 3, seed: 5, pitch: 3, snow: sn }); }
    beam(cx - 24, cx + 25, y - 50, 4); beam(cx - 21, cx + 22, y - 36, 4); band(cx - 18, cx + 19, y - 32); B.dougong(g, cx - 25, cx + 26, y - 54, pt); B.tiles(g, cx - 34, cx + 35, y - 71, y - 54, tl, { inset: 8, curl: 4, seed: 3, pitch: 3, snow: sn });
    for (const [dx, h, w] of [[-42, 34, 5], [38, 34, 5], [-23, 50, 6], [18, 50, 6]]) {   // 石柱和抱鼓石
      B.post(g, cx + dx, y - h, y, w, st, { flat: true, seed: dx + 60 }); const m = cx + dx + (w >> 1); for (let k = 0; k < 9; k++) { const q = k < 6 ? [2, 3, 4, 4, 4, 3][k] : 5; for (let i = -q; i <= q; i++) rr(g, m + i, y - 9 + k, 1, 1, B.pick(st, (k > 6 ? 0.3 : 0.66) - i * 0.06 + (k < 6 && i * i + (k - 3) * (k - 3) < 3 ? -0.3 : 0), m + i, k)); } if (sn) rr(g, m - 3, y - 11, 6, 2, sn[4]);
    }
    for (const dx of [-17, 14]) for (let k = 0; k < 4; k++) rr(g, cx + dx + (dx < 0 ? 0 : k), y - 29 + k, 4 - k, 1, k ? st[3] : gd);   // 雀替
    Glyph201.plaque(g, cx, y - 47, '青嵐', day ? { bg: '#1c3432' } : { bg: '#0c1a22', gold: ['#c0a25c', '#806c40', '#4c4030'], ink: ['#f0d48c', '#b89a58'] });
  };
  const shanmen = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, gc = B.tone6(B.grassC(ss), day, ss === 2 ? 0.8 : 0.74), st = B.tone6('#aaa392', day, 0.58), ms = sn ? null : day ? '#6c8a48' : '#2c4a4a';
    if (day) { B.ditherGrad(g, 0, 112, sn ? ['#8ea2b6', '#b0c0ca', '#d0dadc', '#e8e8e0'] : ['#6aa6c4', '#9ccad2', '#cde4dc', '#f2f0da']); const c = sn ? ['#e4eaf0', '#cad4de', '#aebac8'] : ['#fbfcf6', '#e2eeea', '#bcd6da']; if (!sn) B.ditherGlow(g, 262, 20, 56, '#fff6d0', 0.4); B.cloud(g, 214, 12, 70, 6, c[0], c[1], c[2]); B.cloud(g, 86, 22, 52, 5, c[0], c[1], c[2]); B.cloud(g, 268, 28, 60, 5, c[0], c[1], c[2]); } else sky(g, R, false, { moonX: 44 });
    // 一根一根像劍一樣的山峰，中間那座的山腰上是青嵐劍派的屋子，半藏在山嵐裡
    mounts(g, day, o, 112, 96, 0, { seed: 31, sharp: 0.86, haze: 0.42, list: [[34, 92, 30], [72, 66, 26], [8, 58, 30], [112, 54, 24], [286, 84, 30], [250, 62, 26], [316, 60, 26], [160, 40, 34], [206, 46, 26]] });
    const hv = sn ? B.tone6('#8c9a9c', day, 0.6).slice(1) : B.leaf5('green', ss === 3 ? 2 : 1, day).map((c) => mix(c, day ? '#c4d8cc' : '#2c4264', 0.34));
    for (const [x, y, w, h, lit] of [[204, 58, 18, 6, 1], [228, 66, 26, 8, 1], [84, 68, 24, 8, 0], [110, 76, 16, 6, 1], [262, 78, 18, 6, 0]]) { B.foliage(g, [[x - 5, y - 1, 7, 5], [x + w + 4, y, 8, 6]], hv, x); B.hut(g, x, y, w, h, { day, snow: sn, lit: day ? 0 : lit, seed: x, tile: day ? '#5e7082' : '#34466c', wall: day ? '#ded8c8' : '#3c4668', rh: R0(h * 0.8) }); B.foliage(g, [[x + w * 0.3, y + 4, 9, 4], [x + w * 0.8, y + 5, 8, 4]], hv, x + 3); }
    B.mistBand(g, 62, 106, day ? '#eef4ec' : '#42567e', 0.62, 'bell');
    mounts(g, day, o, 120, 40, 1, { seed: 18, n: 7, haze: 0.4, mist: day ? '#dcead8' : null || '#364a6e' });
    // 兩旁的山坡和一層一層的松林（中間留給石階）
    const top = (x) => 93 + Math.max(0, Math.abs(x - 160) - 44) * 0.05 + Math.sin(x * 0.11) * 1.2, open = (d) => (x) => Math.abs(x - 160) < d;
    pineWood(g, day, { y: 98, n: 22, h0: 30, h1: 46, far: day ? 0.36 : 0.24, seed: 12, snow: sn, skip: open(26) }); B.mistBand(g, 80, 104, day ? '#eef4ec' : '#42567e', 0.3, 'bell');
    if (sn) B.snowfield(g, 90, 156, sn, { seed: 5, inside: (x, y) => y >= top(x), hz: 60 }); else B.hillGrass(g, top, 156, gc, { seed: 22, tone: (x, y) => -0.22 + (y - 96) * 0.003 });
    pineWood(g, day, { y: 112, n: 18, h0: 44, h1: 62, far: day ? 0.16 : 0.1, seed: 14, snow: sn, skip: open(52) }); B.mistBand(g, 94, 116, day ? '#eef6ec' : '#4a608c', 0.26, 'bell');
    swordGate(g, 160, 95, day, sn);
    // 石階：越往下越寬，兩邊是垂帶石和望柱
    const side = (y, xa, xb, hs, u, r) => { const w = 4 + R0(u * 3); for (const [x, s] of [[xa - w, 0], [xb, 1]]) { for (let k = -1; k < hs; k++) for (let i = 0; i < w; i++) rr(g, x + i, y + k, 1, 1, B.pick(st, (i === 0 ? 0.9 : i === w - 1 ? 0.24 : 0.6) - s * 0.1 + (B.vnoise((x + i) * 0.4, (y + k) * 0.2, 3) - 0.5) * 0.24, x + i, y + k)); if (sn) rr(g, x, y - 1, w - 1, 1, sn[4]); if (r % 4 === 3) { const h = 7 + R0(u * 6); B.post(g, x, y - h, y + 1, w, st, { flat: true, seed: r + s }); rr(g, x, y - h - 2, w, 2, sn ? sn[4] : st[5]); rr(g, x + w - 1, y - h - 1, 1, 1, st[2]); } } };
    B.stairs(g, 160, 95, 153, 46, 92, st, { seed: 6, snow: sn, moss: ms, side });
    // 近處的樹：老松、一兩棵會換季的
    pineWood(g, day, { y: 134, n: 13, h0: 62, h1: 84, seed: 16, snow: sn, skip: (x) => Math.abs(x - 160) < 96 });
    const lf = sn ? null : B.leaf5('maple', ss, day); B.bough(g, 46, 146, 56, day ? '#74583c' : '#262434', { seed: 13, leaf: lf, snow: sn, w: 4, size: 7, depth: 3 }); B.bough(g, 280, 146, 52, day ? '#74583c' : '#262434', { seed: 7, leaf: lf, snow: sn, w: 4, size: 7, depth: 3 });
    for (const x of [78, 242]) stoneSword(g, x, 150, 68, day, sn);
    // 前面的平台：石板地，縫裡長苔，落了一層松針
    B.stoneFloor(g, 152, st, { hz: 110, rowH: 11, tileW: 40, seed: 7, moss: ms, snow: sn, path: (x, y) => Math.max(0, 1.1 - Math.pow((x - 160) / (54 + (y - 152)), 2)) }); rr(g, 0, 151, 320, 1, sn ? sn[4] : st[5]);
    if (!sn) for (let i = 0; i < 90; i++) { const x = R0(H(i, 1, 61) * 320), y = R0(100 + H(i, 2, 61) * 78); if (y < 152 && Math.abs(x - 160) > 22 + (y - 95) * 0.5) continue; rr(g, x, y, 2, 1, day ? ['#a87a44', '#8a6236', '#c49a58'][i % 3] : ['#4a4450', '#3a3848', '#5c5660'][i % 3]); if (i % 2) rr(g, x + 2, y - 1, 1, 1, day ? '#8a6236' : '#3a3848'); if (ss === 2 && i % 5 === 0) { rr(g, x, y - 1, 2, 2, day ? '#d0642c' : '#6a3c44'); } }
    for (const x of [100, 220]) { if (!day) B.ditherGlow(g, x, 136, 24, '#ffd080', 0.4); B.lampStone(g, x, 154, st, { lit: !day, snow: sn, moss: ms }); }
    for (const [x, y, w, h] of [[4, 160, 38, 17], [318, 159, 34, 15], [58, 155, 15, 7], [266, 155, 17, 8]]) B.boulder(g, x, y, w, h, B.tone6('#8c887c', day, 0.68), { seed: x, snow: sn, moss: ms });
    for (const [x, y, h] of [[66, 155, 9], [256, 155, 9], [24, 160, 11], [298, 159, 11], [6, 182, 16], [314, 182, 16]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a89a74' : '#434860') : gc, { n: 6, seed: x, snow: sn });
    if (!day) B.ditherGlow(g, 160, 128, 50, '#a8c0f0', 0.12);
  };

  // ---------- 十一、當鋪 ----------
  // 櫃台比人還高，上面一排鐵柵只留一個窗口；後面的架子一格一格都是別人當掉的東西，每一件繫一張紙籤
  const PAWN = {
    bundle(g, x, y, c) { for (let j = 0; j < 8; j++) { const e = [3, 5, 6, 6, 6, 6, 5, 4][j]; for (let i = -e; i <= e; i++) rr(g, x + i, y - 8 + j, 1, 1, P().pick(P().rampOf(c), 0.68 - i / 14 - j * 0.03 + (P().vnoise(i * 0.5 + x, j * 0.6, 3) - 0.5) * 0.3, x + i, y + j)); } rr(g, x - 1, y - 10, 3, 2, sh(c, 0.12)); rr(g, x - 3, y - 11, 2, 2, sh(c, 0.24)); rr(g, x + 2, y - 11, 2, 2, sh(c, -0.1)); },
    vase(g, x, y, c) { [2, 1, 1, 2, 4, 5, 5, 5, 4, 3, 2].forEach((e, j) => { for (let i = -e; i <= e; i++) rr(g, x + i, y - 11 + j, 1, 1, P().pick(P().rampOf(c), 0.7 - (i + 5) / 12 * 0.6 + (i === -e + 1 ? 0.2 : 0), x + i, j)); }); rr(g, x - 3, y - 6, 6, 1, sh(c, -0.35)); rr(g, x - 2, y - 5, 2, 2, '#f4ecd8'); rr(g, x - 2, y - 11, 5, 1, sh(c, 0.36)); },
    box(g, x, y, c) { P().crate(g, x - 6, y, 10, 6, c, { d: 3, seed: x }); rr(g, x - 2, y - 5, 2, 2, '#e0b048'); },
    boxes(g, x, y, c) { P().crate(g, x - 6, y, 11, 5, c, { d: 2, seed: x }); P().crate(g, x - 5, y - 7, 8, 3, sh(c, 0.14), { d: 2, seed: x + 3 }); },
    scroll(g, x, y) { for (const [dx, dy, c] of [[-5, 0, '#d8c8a0'], [-1, 0, '#c8a878'], [3, 0, '#e0d4b0'], [-3, -3, '#b8986a'], [1, -3, '#e0d4b0'], [-1, -6, '#d0b888']]) { rr(g, x + dx, y - 3 + dy, 4, 3, c); rr(g, x + dx, y - 3 + dy, 4, 1, sh(c, 0.2)); rr(g, x + dx + 1, y - 2 + dy, 2, 1, '#6a3a24'); } },
    pipa(g, x, y) { [1, 2, 3, 4, 4, 4, 3].forEach((e, j) => { rr(g, x - e, y - 7 + j, e * 2 + 1, 1, j < 1 ? '#e0b070' : '#b87a40'); rr(g, x + e, y - 7 + j, 1, 1, '#7a4a24'); }); rr(g, x, y - 13, 1, 7, '#5a3420'); rr(g, x - 1, y - 13, 3, 1, '#e8dcc0'); rr(g, x, y - 6, 1, 5, '#f0e4c0'); rr(g, x - 1, y - 2, 3, 1, '#5a3420'); },
    sword(g, x, y) { for (const [dx, c, h] of [[-4, '#4a5a7a', 12], [0, '#7a2e26', 13], [4, '#3a4a3e', 11]]) { rr(g, x + dx, y - h, 2, h, c); rr(g, x + dx, y - h, 1, h, sh(c, 0.28)); rr(g, x + dx - 1, y - h + 4, 4, 1, '#d8a848'); rr(g, x + dx, y - h, 2, 4, '#c8a878'); } },
    mirror(g, x, y, R = 4) {   // 磨亮的銅鏡，立在小木架上
      const cy = y - R - 3; for (const [dx, c] of [[-R - 1, '#b87a48'], [R + 1, '#5a3418']]) { rr(g, x + dx, cy, 1, R + 3, c); rr(g, x + dx, cy - 1, 1, 1, '#e0b060'); }
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > R + 0.4) continue; const k = i + j; rr(g, x + i, cy + j, 1, 1, d > R - 0.7 ? (k < 1 ? '#f0b840' : '#8a5416') : k === -2 && R > 4 ? '#ffffff' : k < -2 ? '#dcecf0' : k < 3 ? '#a4bcc8' : '#7890a0'); }
      rr(g, x - R - 2, y - 2, R * 2 + 5, 1, '#c88a54'); rr(g, x - R - 2, y - 1, R * 2 + 5, 1, '#5a3418');
    },
    lamp(g, x, y) { rr(g, x - 3, y - 1, 7, 1, '#8a6a34'); rr(g, x, y - 9, 1, 8, '#c8a050'); rr(g, x - 3, y - 11, 7, 2, '#c8a050'); rr(g, x - 3, y - 11, 7, 1, '#f0d890'); },
    hat(g, x, y, c) { rr(g, x - 5, y - 2, 11, 2, sh(c, -0.2)); rr(g, x - 3, y - 6, 7, 4, c); rr(g, x - 3, y - 6, 7, 1, sh(c, 0.25)); rr(g, x - 3, y - 3, 7, 1, '#c83a2c'); },
    shoes(g, x, y, c) { for (const dx of [-6, 1]) { rr(g, x + dx, y - 3, 6, 3, c); rr(g, x + dx, y - 5, 3, 2, c); rr(g, x + dx, y - 5, 1, 5, sh(c, 0.2)); rr(g, x + dx, y - 1, 6, 1, '#e8dcc0'); } },
    abacus(g, x, y) { rr(g, x - 6, y - 8, 13, 8, '#6a4228'); rr(g, x - 5, y - 7, 11, 6, '#2a1810'); for (let i = 0; i < 5; i++) { rr(g, x - 4 + i * 2, y - 7, 1, 6, '#8a6a4a'); rr(g, x - 4 + i * 2, y - 7 + (i * 3) % 4, 1, 2, '#e0a848'); } rr(g, x - 5, y - 5, 11, 1, '#6a4228'); },
  };
  // 架子：x0～x1、y0～y1，一格 18×17；PAWN 裡的東西輪流擺，繫著紙籤
  const pawnShelf = (g, x0, x1, y0, y1, skip = []) => {   // skip 是空著的格子（'第幾排,第幾格'）
    const B = P(), KS = ['bundle', 'vase', 'bundle', 'box', 'scroll', 'bundle', 'pipa', 'boxes', 'mirror', 'bundle', 'sword', 'hat', 'vase', 'lamp', 'bundle', 'shoes', 'abacus'], CS = { bundle: ['#a8543c', '#4a6a92', '#8a7a4a', '#5e7a54', '#8a4a6a', '#c09a5c'], vase: ['#5a88a8', '#c8d0c8', '#4a8a78', '#b85a48'], box: ['#8a4a2c', '#5a3a28'], boxes: ['#a06a3a', '#7a3a2c'], hat: ['#4a4a54', '#6a5a3a'], shoes: ['#a83a4a', '#3a4a6a'] };
    B.planks(g, x0, y0, x1, y1, '#4c3322', { bw: 6, seed: 12, eave: 6 });
    let n = 0; for (let y = y0; y + 17 <= y1 + 1; y += 17) {
      for (let x = x0; x < x1; x += 18, n++) {
        const k = KS[Math.floor(B.hash(n, 3, 8) * KS.length)], cs = CS[k], cx = x + 9 + (B.hash(n, 4, 8) > 0.5 ? 1 : 0), fy = y + 15;
        if (B.hash(n, 5, 8) > 0.1 && !skip.includes(`${(y - y0) / 17},${(x - x0) / 18}`)) { rr(g, cx - 6, fy, 13, 1, '#1e120c'); PAWN[k](g, cx, fy, cs && cs[Math.floor(B.hash(n, 6, 8) * cs.length)]); if (B.hash(n, 7, 8) > 0.35) { const tx = cx + (B.hash(n, 9, 8) > 0.5 ? 4 : -5); rr(g, tx, fy - 5, 1, 1, '#c83a2c'); rr(g, tx - 1, fy - 4, 3, 4, '#f0e6c8'); rr(g, tx, fy - 3, 1, 2, '#6a5a4a'); } }
      }
      rr(g, x0, y + 15, x1 - x0, 2, '#7a5434'); rr(g, x0, y + 15, x1 - x0, 1, '#a87a4c'); rr(g, x0, y + 17, x1 - x0, 1, '#241610');
    }
    for (let x = x0; x <= x1; x += 18) { rr(g, x - 1, y0, 2, y1 - y0, '#6e4a2e'); rr(g, x - 1, y0, 1, y1 - y0, '#966a42'); rr(g, x + 1, y0, 1, y1 - y0, '#2a1a12'); }
  };
  // 高櫃台：一塊一塊鑲框的木板、鐵釘，檯面磨得發亮
  const COIN = ['..ooooo..', '.o.....o.', 'o..ooo..o', 'o..o.o..o', 'o..ooo..o', '.o.....o.', '..ooooo..'];   // 刻在木板上的銅錢
  const pawnCounter = (g, x0, x1, y0, y1, end) => {   // end 是鑲板做到哪裡（右邊留給小門）
    const B = P(); B.planks(g, x0, y0 + 4, x1, y1, '#6e4228', { bw: 8, seed: 6, eave: 6 });
    for (let x = x0 + 6; x + 28 < end; x += 33) { rr(g, x, y0 + 10, 28, y1 - y0 - 17, '#3e2416'); rr(g, x + 1, y0 + 11, 27, y1 - y0 - 18, '#9a6440'); B.planks(g, x + 2, y0 + 12, x + 26, y1 - 9, '#7c4c2e', { bw: 6, seed: x, eave: 3 }); const cy = R0((y0 + y1) / 2) - 2; B.rows(g, x + 11, cy + 1, COIN, { o: '#351c10' }); B.rows(g, x + 10, cy, COIN, { o: '#d09866' }); }
    for (let x = x0 + 3; x < x1; x += 33) { rr(g, x, y0 + 8, 1, 1, '#d8b878'); rr(g, x, y1 - 6, 1, 1, '#d8b878'); }
    B.planks(g, x0 - 2, y0, x1, y0 + 5, '#a06a40', { bw: 5, horiz: 1, seed: 9, eave: 0 }); rr(g, x0 - 2, y0, x1 - x0 + 2, 1, '#e0b080'); rr(g, x0 - 2, y0 + 5, x1 - x0 + 2, 1, '#2a180e'); B.plinth(g, x0, y1 - 4, x1, y1 + 1, '#77726a', 4); rr(g, x0, y1 + 1, x1 - x0, 2, 'rgba(8,6,12,0.4)');
  };
  // 鐵柵：直的鐵條加兩道橫桿，中間 w0～w1 是開著的窗口
  const pawnGrille = (g, x0, x1, y0, y1, w0, w1) => {
    const B = P(); for (let x = x0 + 5; x < x1 - 2; x += 6) if (x < w0 - 3 || x > w1 + 2) { rr(g, x, y0, 2, y1 - y0, '#3a3a44'); rr(g, x, y0, 1, y1 - y0, '#7c7e8c'); rr(g, x - 1, y0 + 11, 4, 2, '#5a5c68'); }
    for (const y of [y0 + 5, y1 - 9]) { for (const [a, b] of [[x0, w0], [w1, x1]]) { rr(g, a, y, b - a, 2, '#44454f'); rr(g, a, y, b - a, 1, '#868896'); } }
    for (const x of [x0, w0 - 3, w1, 252, x1 - 4]) { B.planks(g, x, y0 - 4, x + 4, y1, '#7a4a2e', { bw: 4, seed: x, eave: 0 }); }
    B.planks(g, x0 - 2, y0 - 6, x1, y0, '#8a5634', { bw: 6, horiz: 1, seed: 3, eave: 0 }); rr(g, x0 - 2, y0 - 6, x1 - x0 + 2, 1, '#c08a5a'); rr(g, x0 - 2, y0, x1 - x0 + 2, 1, '#2a180e');
    for (const [x, f] of [[w0 + 1, 1], [w1 - 6, 0]]) for (let i = 0; i < 6; i++) { const h = f ? 6 - i : i + 1; rr(g, x + i, y0 + 1, 1, h, '#7a4a2e'); rr(g, x + i, y0 + h, 1, 1, '#c08a5a'); }   // 窗口上角的雀替
  };
  // 門口的招牌：蝙蝠啣著一枚銅錢（當鋪的老招牌，不用寫字）
  const batSign = (g, x, y) => {
    rr(g, x, y - 6, 1, 6, '#2a1a10'); P().rows(g, x - 12, y, ['.rr..................rr.'.slice(0, 24), 'rRRr.....r..r.....rRRr..'.slice(0, 24), 'rRRRrr...rrrr...rrRRRr..'.slice(0, 24)], { r: '#e0604a', R: '#b83a2c' });
    P().rows(g, x - 11, y, ['rr...................rr', 'rRRr.....r...r.....rRRr', 'rRRRRrr..rrrrr..rrRRRRr', '.rRRRRRrrRRRRRrrRRRRRr.', '..rRRRRRRRoRoRRRRRRRr..', '...rRRgRRRRRRRRRgRRr...', '...rRrrrRRRgRRRrrrRr...', '....r...rRRRRRr...r....', '.........rRRRr.........'], { r: '#e8705a', R: '#b83a2c', o: '#2a1410', g: '#f0c050' });
    for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j); if (d > 7.3) continue; const hole = Math.abs(i) < 3 && Math.abs(j) < 3; if (Math.abs(i) < 2 && Math.abs(j) < 2) continue; rr(g, x + i, y + 17 + j, 1, 1, hole ? '#8a5a1c' : d > 6 ? (i + j < 0 ? '#ffe488' : '#a8741e') : i + j < -2 ? '#f0c04c' : '#d8a038'); }
  };
  const pawnshop = (g0, R, day) => {
    const B = P(), W = '#ffb868';
    const q = B.sheet(), X = 88, Y = 111;
    // 牆、天花板的樑
    B.plaster(q, 0, 10, X + 4, 140, '#a08a6c', { seed: 3, eave: 14, damp: 10, dampC: '#6a6250' }); B.planks(q, 0, 116, X + 2, 140, '#5e4028', { bw: 7, seed: 5, eave: 3 }); rr(q, 0, 115, X + 2, 2, '#8a6040');
    B.planks(q, X + 2, 9, 320, 16, '#4c3322', { bw: 6, seed: 12, eave: 3 }); pawnShelf(q, X + 3, 320, 13, Y, ['1,1', '1,7']);
    rr(q, X + 2, 66, 320 - X, Y - 66, 'rgba(14,8,20,0.36)');   // 鐵柵後面比較暗
    B.planks(q, 0, 0, 320, 9, '#4e3422', { bw: 9, horiz: 1, seed: 2, eave: 0 }); rr(q, 0, 9, 320, 2, '#20130c'); for (let x = 12; x < 320; x += 52) { B.planks(q, x, 0, x + 9, 13, '#6a462c', { bw: 9, seed: x, eave: 0 }); rr(q, x, 13, 9, 1, '#20130c'); }
    // 地上的方磚
    B.street(q, 138, '#83796c', { hz: 78, rowH: 13, bw: 30, seed: 7, grid: 1, worn: (x, y) => Math.max(0, 1 - Math.hypot((x - 150) / 110, (y - 160) / 26)), tone: (x, y) => (y < 146 ? -0.22 * (146 - y) / 8 : 0) });
    // 左邊的門：外面的天光、藍布門簾
    rr(q, 8, 50, 36, 90, '#3a2418'); for (let y = 54; y < 138; y++) for (let x = 12; x < 40; x++) rr(q, x, y, 1, 1, B.pick(day ? ['#a8b0a4', '#c8d0c0', '#e4e8d8', '#fbfaea'] : ['#141a30', '#1c2440', '#283252', '#34406a'], 0.3 + (138 - y) / 150 + (B.vnoise(x * 0.2, y * 0.1, 2) - 0.5) * 0.3, x, y));
    for (const x of [8, 40]) B.planks(q, x, 50, x + 4, 140, '#7a5234', { bw: 4, seed: x, eave: 0 }); B.planks(q, 6, 48, 46, 53, '#7a5234', { bw: 5, horiz: 1, seed: 3, eave: 0 }); rr(q, 6, 48, 40, 1, '#b08458'); B.plinth(q, 6, 137, 47, 141, '#8a867c', 6);
    for (const [x0, x1] of [[12, 25], [27, 40]]) for (let x = x0; x < x1; x++) { const len = 44 + R0(Math.sin(x * 0.7) * 1.4); for (let j = 0; j < len; j++) rr(q, x, 54 + j, 1, 1, B.pick(B.rampOf('#35507c'), 0.5 + Math.sin(x * 0.9 + j * 0.03) * 0.22 - (x === x1 - 1 ? 0.24 : 0) - j * 0.002, x, 54 + j)); rr(q, x, 54 + len - 3, 1, 1, '#c8d0dc'); }
    for (const cx of [19, 33]) { for (let a = 0; a < 6.28; a += 0.2) rr(q, cx + Math.cos(a) * 4, 74 + Math.sin(a) * 4, 1, 1, '#d8dce4'); rr(q, cx - 1, 73, 3, 3, '#d8dce4'); rr(q, cx, 74, 1, 1, '#35507c'); }   // 簾子上印著銅錢
    batSign(q, 67, 34);
    // 牆邊的長凳、盆景
    B.bench(q, 52, 132, 32, 9, '#7e5434', { d: 3, leg: 3 });
    // 櫃台後面：窗口裡暗暗的帳房、老闆和他面前的銅鏡
    const w0 = 146, w1 = 190; B.planks(q, w0, 66, w1, Y, '#5a3c28', { bw: 7, seed: 8, eave: 6 }); rr(q, w0 + 2, 84, w1 - w0 - 4, 2, '#8a5e3c'); rr(q, w0 + 2, 86, w1 - w0 - 4, 1, '#2a180e'); for (const [x, c, h] of [[150, '#a8543c', 6], [156, '#e0d4b0', 5], [161, '#c8a878', 7], [172, '#7a8a5a', 5], [178, '#4a6a92', 7], [184, '#8a7a4a', 5]]) { rr(q, x, 84 - h, 5, h, c); rr(q, x, 84 - h, 5, 1, sh(c, 0.25)); rr(q, x + 4, 84 - h, 1, h, sh(c, -0.25)); }   // 帳冊、紙捲
    B.folk(q, 163, Y + 3, { cloth: '#5e86a4', clothS: '#42627e', accent: '#e0b858', style: ['cap', 'mustache'], acc: '#33405a', hair: '#3a3030', skin: '#eec09a' }, { cut: 21 });
    pawnCounter(q, X, 320, Y, 141, 268); pawnGrille(q, X, 320, 69, Y, w0, w1);
    PAWN.mirror(q, 180, Y + 2, 6); PAWN.abacus(q, 98, Y + 1); rr(q, 150, Y - 2, 8, 3, '#e8dcb8'); rr(q, 150, Y - 2, 8, 1, '#fbf4dc'); rr(q, 154, Y - 2, 1, 3, '#a89870'); rr(q, 172, Y - 4, 1, 5, '#6a4228'); rr(q, 171, Y - 1, 3, 2, '#3a4a5a');   // 帳本、筆
    // 櫃台右端的小門（夥計從這裡出來），前面一口包鐵的大箱子
    B.planks(q, 270, 118, 294, 141, '#8a5a38', { bw: 6, seed: 4, eave: 4 }); rr(q, 269, 117, 26, 1, '#c08a5a'); rr(q, 269, 117, 1, 24, '#c08a5a'); rr(q, 294, 117, 2, 24, '#2a180e'); rr(q, 273, 127, 3, 4, '#d8b048'); rr(q, 274, 129, 1, 2, '#4a3010'); for (const y of [121, 136]) { rr(q, 270, y, 24, 2, '#54555f'); rr(q, 270, y, 24, 1, '#8a8c98'); }
    B.crate(q, 298, 150, 20, 14, '#6e4a30', { d: 6, seed: 5 }); for (const x of [301, 313]) { rr(q, x, 136, 2, 14, '#5c5e6a'); rr(q, x, 136, 1, 14, '#9294a0'); } rr(q, 306, 141, 4, 5, '#d8b048'); rr(q, 307, 143, 2, 2, '#4a3010');
    // 屋樑上的吊燈（兩盞油紙燈）
    const lampAt = (x, y, on) => { rr(q, x, 10, 1, y - 18, '#2a1a10'); rr(q, x - 6, y - 8, 13, 1, '#6a4a2c'); rr(q, x - 5, y - 7, 11, 11, on ? '#ffd888' : '#e0cc9c'); rr(q, x - 5, y - 7, 2, 11, on ? '#e8a850' : '#c0a874'); rr(q, x + 4, y - 7, 2, 11, on ? '#e0983c' : '#a88e5c'); rr(q, x, y - 7, 1, 11, '#8a6034'); rr(q, x - 5, y - 2, 11, 1, '#8a6034'); rr(q, x - 6, y + 4, 13, 1, '#6a4a2c'); rr(q, x, y + 5, 1, 4, '#c83a2c'); if (on) { rr(q, x - 2, y - 5, 2, 7, '#fff6d0'); rr(q, x + 1, y - 5, 2, 7, '#fff0bc'); } };
    lampAt(118, 38, false); lampAt(226, 38, false);
    // 光：白天從門口斜斜照進來，夜裡只剩吊燈和窗口裡那盞
    const lamps = [[118, 40, 60, 0.6, W], [226, 40, 60, 0.6, W], [168, 92, 46, 0.85, W]];
    if (day) lamps.push([26, 120, 52, 0.34, '#e8f0e0'], [74, 166, 96, 0.46, '#f4ecd0'], [170, 160, 90, 0.34, W]); else lamps.push([168, 96, 34, 0.5, W], [168, 156, 70, 0.55, W], [118, 150, 50, 0.3, W], [226, 150, 50, 0.3, W]);
    B.nightfall(q, { amb: day ? '#a89ca0' : '#5a5678', lamps, sat: 0.9, steps: 7 });
    lampAt(118, 38, true); lampAt(226, 38, true); B.ditherGlow(q, 118, 36, 20, '#ffc060', 0.4); B.ditherGlow(q, 226, 36, 20, '#ffc060', 0.4); B.ditherGlow(q, 168, 88, 20, '#ffc878', 0.2);
    if (day) { q.save(); for (let y = 140; y < 180; y++) for (let x = 12; x < 140; x++) { const k = (y - 140) / 40, a = 12 + k * 26, b = 40 + k * 62; if (x > a && x < b && ((x + y) & 1 || B.hash(x, y, 2) > 0.6)) { q.globalAlpha = 0.2 * (1 - k * 0.5); rr(q, x, y, 1, 1, '#fff6d8'); } } q.restore(); }
    B.paste(g0, q);
  };

  // ---------- 十二、溪邊的界碑 ----------
  // 2026-12-28 重畫：溪水從右邊遠處彎過來，界碑立在蘆葦叢前面、路的旁邊；樹、草、蘆葦跟著季節換，o.snow 積雪（stele_snow 也用這個畫法）
  const stFar = (x) => 101 + (320 - x) / 320 * 9 + Math.sin(x / 34) * 1.6, stNear = (x) => 119 + Math.pow((320 - x) / 320, 1.5) * 21 + Math.sin(x / 41 + 0.8) * 2.2;   // 對岸、這一岸的水線
  const stele = (g, R, day, o = {}) => {
    const B = P(), ss = o.snow ? 3 : o.season || 0, sn = o.snow ? B.snowPal(day) : null, S = { day, snow: sn, season: ss };
    if (day) {
      B.ditherGrad(g, 0, 98, sn ? ['#8ea2ba', '#aebccc', '#d0d8de', '#efeae2'] : ss === 2 ? ['#5a8cbe', '#8ab4d2', '#c4d8de', '#f4e6c8'] : ['#4486c8', '#74b0e0', '#aed6ec', '#e4ecdc']);
      const c = sn ? ['#e2e8ee', '#c8d2dc', '#a8b4c4'] : ['#ffffff', '#e6f0f8', '#b8cce0']; B.cloud(g, 176, 46, 150, 26, ...c); B.cloud(g, 244, 26, 70, 14, ...c); B.cloud(g, 60, 26, 60, 8, ...c); B.cloud(g, 8, 48, 44, 7, ...c);
    } else {
      B.ditherGrad(g, 0, 98, ['#070b22', '#0f1836', '#1a2a4e', '#2e4668']); B.stars(g, R, 62, 72, '#d0d8ff', '#ffe4a8'); B.milkyWay(g, R, 330, 0, 120, 76, 20, '#5a66b0', '#b8c0f0');
      B.moon(g, 92, 28, 8, '#f8f2dc', '#f0e4c0', '#1c2440'); B.cloud(g, 176, 54, 96, 9, '#54668e', '#344468', '#202c4e'); B.cloud(g, 40, 42, 62, 6, '#5c6e98', '#384870', '#222e52');
    }
    B.peaks(g, R, 92, 42, day ? (sn ? '#94a6b8' : '#86a8ba') : '#1c2d4c', day ? { lit: sn ? '#c4d0dc' : '#aac6d2', dark: sn ? '#7c90a4' : '#688ca2', mist: '#e4ecea', mistH: 16, mistA: 0.5, count: 4, snow: sn ? sn[4] : null } : { lit: '#2c4164', dark: '#13203a', mist: '#3e5a80', mistH: 12, mistA: 0.3, count: 4, snow: sn ? sn[2] : null });
    B.peaks(g, R, 98, 24, day ? (sn ? '#7c90a0' : ss === 2 ? '#84906e' : '#5e907c') : '#142238', day ? { lit: sn ? '#aebcc8' : ss === 2 ? '#aab080' : '#84b28e', dark: sn ? '#687c8e' : ss === 2 ? '#667458' : '#467068', mist: '#dce6dc', mistH: 10, mistA: 0.45, count: 5, trees: !sn, snow: sn ? sn[3] : null } : { lit: '#1e3250', dark: '#0e182a', mist: '#34507a', mistH: 8, mistA: 0.3, count: 5, trees: !sn, snow: sn ? sn[1] : null });
    B.farShore(g, 96, { ...S, seed: 11, houses: [[206, 14, 8], [224, 12, 7]] });
    B.bankGrass(g, (x) => 95 + B.vnoise(x * 0.08, 3, 5) * 2, (x) => 150, { ...S, seed: 7, hz: 86, n: 1.3, soil: false });
    // 對岸的樹
    const pk = B.leafPal('peach', ss, day), gn = B.leafPal('green', ss, day), bark = day ? '#5c4436' : '#241e26';
    for (const [x, y, h, s, p] of [[186, 100, 26, 5, pk], [240, 99, 22, 8, pk], [262, 100, 32, 3, gn], [128, 102, 24, 9, pk], [306, 99, 30, 12, gn]]) B.bough(g, x, y, h, bark, { seed: s, leaf: sn ? null : p, snow: sn, size: h * 0.16, depth: 3 });
    B.riverWillow(g, 74, 106, 58, { ...S, seed: 6, lean: 1, drop: 108 });
    // 溪水
    const wc = PX.canvas(320, 180), q = wc.getContext('2d');
    B.lake(q, R, 98, 146, day ? (sn ? '#94aabc' : '#8cc4cc') : '#24446c', day ? (sn ? '#52708a' : '#357688') : '#10203c', { mid: day ? (sn ? '#6e8a9c' : '#549cac') : '#182f52', lit: day ? null : { x: 92, c: '#f4ecc8', w: 9 }, seed: 14, n: 1.2 });
    for (let x = 0; x < 320; x++) { const a = R0(stFar(x)), b = R0(stNear(x)); g.drawImage(wc, x, a, 1, b - a, x, a, 1, b - a); }
    B.flipAt(g, stFar, (x) => 14 + (320 - x) * 0.05, { a: 0.6, tint: day ? (sn ? '#6e8a9c' : '#4a8a98') : '#12233e', ta: 0.34, seed: 3, y1: 146 });
    const e = B.rampOf(day ? (sn ? '#9aa4ac' : '#8a7452') : '#28303e'); for (let x = 0; x < 320; x++) { const a = R0(stFar(x)); rr(g, x, a - 2, 1, 1, sn ? sn[4] : e[3]); rr(g, x, a - 1, 1, 1, B.hash(x >> 1, 3, 5) > 0.5 ? e[1] : e[2]); if (B.hash(x >> 2, 8, 3) > 0.45) { g.save(); g.globalAlpha = 0.6; rr(g, x, a, 1, 1, day ? '#e6f6f4' : '#6e90b8'); g.restore(); } }
    // 溪裡的石頭，水從旁邊繞過去
    const sp = B.rampOf(day ? '#8c9490' : '#3a4658');
    for (const [x, y, w, h] of [[236, 116, 13, 4], [252, 112, 10, 3], [224, 120, 9, 3], [40, 124, 12, 4], [22, 130, 16, 5], [118, 120, 10, 3], [286, 113, 9, 3]]) { if (y > stNear(x) - 2) continue; for (let j = 0; j < h; j++) { const ww = R0(w * Math.sqrt(1 - Math.pow(1 - (j + 1) / h, 2) * 0.82)); for (let i = 0; i < ww; i++) rr(g, x - (ww >> 1) + i, y - h + j, 1, 1, B.pick(sp, 0.92 - j / h * 0.5 - i / ww * 0.4 + (B.vnoise(i * 0.6, j, x) - 0.5) * 0.3, x + i, y + j)); } if (sn) rr(g, x - (w >> 1) + 2, y - h - 1, w - 5, 1, sn[4]); rr(g, x - (w >> 1) - 2, y, w + 5, 1, day ? '#e6f6f4' : '#6e90b8'); g.save(); g.globalAlpha = 0.5; rr(g, x - (w >> 1), y + 1, w + 6, 1, day ? '#2c5a68' : '#0a1428'); g.restore(); }
    // 這一岸：草地和一條走出來的土路
    B.bankGrass(g, stNear, () => 180, { ...S, seed: 12, hz: 92, soil: false, n: 1.1, skip: (x, y) => Math.abs(y - stRoad(x)) < 7 });
    const mud = B.rampOf(day ? (sn ? '#8c8478' : '#8a7250') : '#262a34'); for (let x = 0; x < 320; x++) { const b = R0(stNear(x)), h = 2 + R0(B.vnoise(x * 0.1, 2, 6) * 2.4); for (let j = 0; j < h; j++) rr(g, x, b + j, 1, 1, B.pick(mud, 0.3 + j / h * 0.4 + (B.vnoise(x * 0.3, j, 4) - 0.5) * 0.5, x, b + j)); if (sn) rr(g, x, b + h - 1, 1, 1, sn[4]); }
    B.trail(g, stRoad, (x) => 7 + B.vnoise(x * 0.05, 1, 3) * 3, { day, snow: sn, seed: 5 });
    // 左邊近處的大柳樹，蘆葦
    g.save(); g.globalAlpha = day ? 0.26 : 0.4; for (let j = -3; j <= 3; j++) rr(g, 26 - 34 * Math.sqrt(1 - j * j / 12), 150 + j, 68 * Math.sqrt(1 - j * j / 12), 1, sn ? '#5a6c90' : '#16301e'); g.restore();
    B.riverWillow(g, 18, 151, 118, { ...S, seed: 3, lean: 1, drop: 148, wide: 0.86 });
    const rd = (x0, x1, h, n, sd, up = 0) => B.reedBed(g, x0, x1, (x) => stNear(x) + 3 + up, { ...S, h, n, seed: sd, deep: 6 });
    rd(96, 152, 20, 34, 5); rd(148, 198, 27, 40, 8, 2); rd(190, 262, 21, 42, 6); rd(262, 320, 27, 40, 9, 2);
    // 界碑：青石的，三面都有字（畫法在 art-09 的 Scene201）
    Scene201.stele(g, 166, 152, day, !!sn, ss);
    B.reedBed(g, 188, 204, () => 149, { ...S, h: 17, n: 9, seed: 12, deep: 3 }); B.reedBed(g, 296, 322, () => 160, { ...S, h: 34, n: 20, seed: 15, deep: 8 });
    const fl = sn ? null : ss === 0 ? ['#ffc4d2', '#f49ab4'] : ss === 2 ? ['#e2c45c', '#c8702c'] : null;
    if (fl) for (let i = 0; i < 60; i++) { const x = B.hash(i, 1, 9) * 320, y = 106 + B.hash(i, 2, 9) * 72, c = fl[i & 1]; rr(g, x, y, y > 140 ? 2 : 1, 1, day ? c : B.nightTone(c, 0.5)); }
    if (!day) B.mistBand(g, 92, 112, '#5a82a8', 0.22, 'bell');
  };
  const stRoad = (x) => 168 + Math.sin(x / 64 + 1.2) * 4 - (x > 230 ? (x - 230) * 0.06 : 0);

  // ---------- 十三、收鏢人家的院門（中秋送餅去的「巷口的大戶人家」也用這張） ----------
  // 青磚門樓：一皮一皮的磚，簷下有磚雕
  const brickPier = (g, x0, x1, y0, y1, c = '#7e8492') => { const B = P(), pal = RAMP(c); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const row = Math.floor((y - y0) / 3), bx = x - x0 + (row & 1) * 3 + 60, joint = (y - y0) % 3 === 2 || bx % 6 === 5; rr(g, x, y, 1, 1, joint ? sh(c, -0.34) : B.pick(pal, 0.62 - (x - x0) / (x1 - x0) * 0.3 + (B.hash(bx / 6 | 0, row, 4) - 0.5) * 0.34 - (y < y0 + 4 ? 0.2 : 0), x, y)); } };
  // 抱鼓石：方座上一面石鼓，頂上蹲一隻小獅子
  const drumStone = (g, x, y, sn, flip) => {
    const B = P(), c = '#a49e94'; B.plinth(g, x - 7, y - 6, x + 8, y + 1, '#8f8a80', x); rr(g, x - 7, y - 6, 15, 1, '#cac4b8'); B.ball(g, x, y - 12, 6, c); for (let a = 0; a < 6.28; a += 0.4) rr(g, x + Math.cos(a) * 5, y - 12 + Math.sin(a) * 5, 1, 1, '#6e6a62'); rr(g, x - 1, y - 14, 3, 3, '#6e6a62'); rr(g, x, y - 13, 1, 1, '#cac4b8'); rr(g, x - 7, y + 1, 16, 1, 'rgba(8,6,12,0.35)');
    B.rows(g, x - 3, y - 24, ['.ll..ll', '.lccccl', '.cococ.', '.lcccl.', '..ccccd', '.lccccd'], { l: '#c8c2b6', c: '#9a948a', d: '#6e6a62', o: '#38343a' }, flip); if (sn) rr(g, x - 3, y - 25, 6, 1, sn[4]);
  };
  const bigLantern = (g, x, y, on) => {   // 大門上的大紅燈籠
    rr(g, x, y - 13, 1, 6, '#2a1a10'); rr(g, x - 3, y - 8, 7, 2, '#c89a40'); rr(g, x - 3, y + 6, 7, 2, '#c89a40');
    for (let j = -6; j <= 6; j++) { const e = [3, 5, 6, 7, 7, 7, 7, 7, 7, 7, 6, 5, 3][j + 6]; for (let i = -e; i <= e; i++) { const u = i / 7, rib = (i + 20) % 3 === 0; rr(g, x + i, y + j, 1, 1, on ? (Math.hypot(u, j / 8) < 0.42 ? '#ffe9a0' : Math.abs(u) < 0.62 ? (rib ? '#f08038' : '#ffac50') : '#e8502e') : P().pick(RAMP('#c8342a'), 0.62 - u * 0.36 - j * 0.02 - (rib ? 0.16 : 0), x + i, y + j)); } }
    for (const [i, c] of [[-1, '#c8342a'], [0, '#e8b848'], [1, '#a82a20']]) rr(g, x + i, y + 8, 1, 5, c);
  };
  // 牆上的漏窗：k 0 扇面、1 海棠花、2 方勝；看得到牆裡的綠
  const leakWindow = (g, x, y, k, back) => {
    const f = '#8a8c94', hi = '#c6c4c0', inside = [(i, j) => Math.hypot(i, (j - 9) * 0.92) < 13 && Math.hypot(i, (j - 9) * 0.92) > 5.6 && Math.abs(i) < 9 && j < 4, (i, j) => Math.min(Math.hypot(i - 3.4, j), Math.hypot(i + 3.4, j), Math.hypot(i, j - 3), Math.hypot(i, j + 3)) < 4.4, (i, j) => Math.abs(i) + Math.abs(j) < 7.5][k];
    for (let j = -8; j <= 8; j++) for (let i = -11; i <= 11; i++) { if (!inside(i, j)) { if (inside(i + 1, j) || inside(i - 1, j) || inside(i, j + 1) || inside(i, j - 1)) rr(g, x + i, y + j, 1, 1, inside(i + 1, j) || inside(i, j + 1) ? hi : f); continue; } rr(g, x + i, y + j, 1, 1, k === 0 ? (Math.abs((Math.atan2(i, 9 - j) * 7 + 40) % 2) < 0.6 || Math.abs(Math.hypot(i, (j - 9) * 0.92) - 9.4) < 0.5 ? f : back[(i + j + 30) % 2]) : (i + j + 60) % 5 === 0 || (i - j + 60) % 5 === 0 ? f : back[(i * 3 + j + 40) % 3 ? 0 : 1]); }
  };
  const pots = (g, x, y, k, ss, sn) => {   // 牆腳的盆花，照季節開
    const B = P(), c = k & 1 ? '#a85c3e' : '#5a7a86'; for (let j = 0; j < 7; j++) { const e = j < 2 ? 5 : 4 - (j >> 2); for (let i = -e; i <= e; i++) rr(g, x + i, y - 7 + j, 1, 1, B.pick(RAMP(c), 0.66 - i / 14 - (j === 1 ? 0.24 : 0), x + i, j)); } rr(g, x - 5, y, 11, 1, 'rgba(8,6,12,0.35)');
    if (sn) { for (const [dx, h] of [[-2, 6], [0, 9], [2, 7]]) BGX.line(g, x, y - 7, x + dx * 1.6, y - 7 - h, '#6a4e3a', 1); rr(g, x - 4, y - 8, 9, 1, sn[4]); for (const [dx, dy] of [[-3, -12], [0, -15], [3, -13], [1, -11]]) rr(g, x + dx, y + dy, 2, 2, '#e06a7a'); return; }   // 冬天是盆梅
    B.foliage(g, [[x - 2, y - 11, 4, 3], [x + 2, y - 12, 4, 4]], ['#24502e', '#357040', '#4e9048', '#74b05a', '#a0d078'], x); const f = [['#f4a8b8', '#ffe0e8'], ['#e8503c', '#ffa080'], ['#f0c040', '#fff0a0']][ss] || ['#f4a8b8', '#ffe0e8']; for (const [dx, dy] of [[-4, -12], [-1, -15], [3, -14], [1, -11], [5, -11]]) { rr(g, x + dx, y + dy, 2, 2, f[0]); rr(g, x + dx, y + dy, 1, 1, f[1]); }
  };
  // 院牆：白牆灰瓦，兩頭低中間高；裡面露出正屋的屋頂、一棵桃樹、一棵桂花
  const cotBack = (q, R, ss, sn) => {
    const B = P(), W = '#e4dccb', T = '#525a6a', leaf = B.leafPal('green', ss === 3 ? 1 : ss, true);
    B.peaks(q, R, 112, 30, sn ? '#9aaabc' : '#88a8b0', { lit: sn ? '#ccd6e0' : '#aac8cc', dark: sn ? '#8294a8' : '#6a8e98', mist: '#e8e6dc', mistH: 14, mistA: 0.5, count: 4, snow: sn ? sn[4] : null });
    B.foliage(q, Array.from({ length: 24 }, (_, i) => [i * 14, 104 - (i % 3) * 2, 11, 9]), sn ? ['#64747c', '#8898a2', '#b0bec8', '#d4dfe8', '#f2f6fa'] : ss === 2 ? ['#54502e', '#786c38', '#9c8a42', '#beaa58', '#dcca80'] : ['#2e5240', '#3e6e48', '#568a56', '#78aa68', '#a2c886'], 6);
    B.townHouse(q, 58, 128, 122, { low: 34, up: 0, rf: 25, wall: W, tile: T, snow: sn, seed: 6, bays: 3, foot: 0, inset: 11, curl: 4 }); B.townHouse(q, 200, 248, 124, { low: 32, up: 0, rf: 17, wall: W, tile: T, snow: sn, seed: 9, bays: 2, foot: 0, inset: 8, curl: 3 });
    B.planks(q, 112, 54, 119, 66, '#8a7a70', { bw: 4, horiz: 1, seed: 2, eave: 0 }); rr(q, 110, 53, 11, 2, sn ? sn[4] : '#a89a90');
    B.bough(q, 34, 116, 58, '#5e4434', { seed: 5, leaf: sn ? null : B.leafPal('peach', ss, true), snow: sn, w: 6, spread: 1.15, depth: 4, size: 7 });
    // 桂花：四季都綠，秋天滿樹小黃花
    const og = sn ? ['#24402e', '#32543a', '#4c7050', '#a8bccc', '#eaf2fa'] : B.leafPal('osmanthus', ss, true), bl = [[270, 78, 26, 16], [250, 88, 18, 12], [292, 88, 20, 13], [264, 62, 18, 12], [284, 66, 16, 11], [306, 98, 14, 9], [240, 98, 12, 8]];
    B.limb(q, [[272, 124], [271, 104], [266, 84]], 6, 4, '#5e4634'); B.limb(q, [[272, 108], [284, 92], [292, 82]], 4, 2, '#5e4634'); B.foliage(q, bl, og, 5);
    if (ss === 2) for (let i = 0; i < 190; i++) { const [cx, cy, rx, ry] = bl[i % bl.length], a = B.hash(i, 1, 21) * 6.28, r = Math.sqrt(B.hash(i, 2, 21)) * 0.9, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; rr(q, x, y, 1 + (i % 4 === 0 ? 1 : 0), 1, i % 3 ? '#f0b43c' : '#ffdc7c'); }
    if (sn) B.snowOn(q, sn, { x0: 226, x1: 320, y1: 110, d: 3, seed: 4 });
    const back = sn ? ['#a8b8c4', '#8a9cae'] : [leaf[1], leaf[3]];
    for (const [x0, x1, top, s] of [[-4, 90, 104, 2], [232, 326, 104, 5], [88, 134, 97, 3], [188, 234, 97, 7]]) {
      B.plaster(q, x0, top, x1, 132, W, { seed: s, eave: 5, damp: 8, brick: s === 2 ? '#8e8a8a' : null }); B.plinth(q, x0, 126, x1, 133, '#868a94', s); rr(q, x0, 125, x1 - x0, 1, sh(W, -0.3)); B.tiles(q, x0 - 2, x1 + 2, top - 7, top, T, { inset: 0, curl: 1, pitch: 3, seed: s, snow: sn, moss: sn ? null : '#5c6e4c' });
    }
    leakWindow(q, 28, 114, 1, back); leakWindow(q, 66, 114, 0, back); leakWindow(q, 111, 111, 2, back); leakWindow(q, 211, 111, 2, back); leakWindow(q, 254, 114, 0, back); leakWindow(q, 294, 114, 1, back);
  };
  // 門樓：磚柱、磚雕、翹簷，兩扇紅漆門開著，看得到裡面的影壁
  const cotGate = (q, ss, sn) => {
    const B = P(), T = '#525a6a';
    brickPier(q, 131, 146, 86, 132); brickPier(q, 174, 189, 86, 132); for (const x of [131, 174]) { rr(q, x - 1, 96, 17, 2, '#a4aab6'); rr(q, x - 1, 98, 17, 1, '#454a58'); B.plinth(q, x - 1, 123, x + 16, 133, '#9a968e', x); rr(q, x - 1, 123, 17, 1, '#ccc8be'); }
    // 門裡：對面的影壁、盆松、石板地
    for (let y = 92; y < 132; y++) for (let x = 146; x < 174; x++) rr(q, x, y, 1, 1, y < 97 ? '#3a3238' : y < 121 ? B.pick(RAMP('#d8cdb8'), 0.6 + (B.vnoise(x * 0.2, y * 0.2, 3) - 0.5) * 0.24 - Math.max(0, 101 - y) * 0.08, x, y) : sn && y > 122 ? B.pick(sn, 0.86 - (y - 122) * 0.03 + (B.vnoise(x * 0.3, y * 0.6, 4) - 0.5) * 0.4, x, y) : B.pick(RAMP('#a49a88'), 0.56 - (y === 125 || y === 128 ? 0.26 : 0) + (B.vnoise(x * 0.3, y, 4) - 0.5) * 0.3, x, y));
    B.tiles(q, 146, 174, 93, 98, T, { inset: 0, curl: 0, pitch: 3, seed: 3, snow: sn, ridge: false }); rr(q, 146, 119, 28, 2, '#8e8a84'); for (let a = 0; a < 6.28; a += 0.16) { rr(q, 160 + Math.cos(a) * 7, 109 + Math.sin(a) * 7, 1, 1, '#8a8088'); rr(q, 160 + Math.cos(a) * 4, 109 + Math.sin(a) * 4, 1, 1, '#a89c98'); } B.rows(q, 157, 106, ['..r..r.', '.rrrrr.', 'rrrrrrr', '.rryrr.', 'rrrrrrr', '.rrrrr.', '..r..r.'], { r: '#b8584a', y: '#e8b850' });
    B.ball(q, 151, 122, 2, '#4a7a86'); B.foliage(q, [[151, 117, 4, 3], [153, 114, 3, 2]], sn ? ['#24402e', '#32543a', '#4c7050', '#a8bccc', '#eaf2fa'] : ['#1c4430', '#2c6040', '#427c4a', '#64985a', '#90b878'], 3); B.ball(q, 169, 122, 2, '#a85c3e'); B.foliage(q, [[169, 117, 4, 3], [168, 114, 3, 2]], sn ? ['#24402e', '#32543a', '#4c7050', '#a8bccc', '#eaf2fa'] : ['#1c4430', '#2c6040', '#427c4a', '#64985a', '#90b878'], 5);
    for (const [x, s] of [[146, 0], [168, 1]]) { for (let j = 0; j < 39; j++) for (let i = 0; i < 6; i++) { const u = s ? 5 - i : i, yy = 92 + j + R0(u * 0.5); if (yy < 132) rr(q, x + i, yy, 1, 1, B.pick(RAMP('#a8352a'), 0.56 - (s ? 0.12 : 0) - u * 0.05 + (B.vnoise(i, j * 0.12, 5 + s) - 0.5) * 0.24 - (j < 3 ? 0.2 : 0), x + i, yy)); } for (let j = 5; j < 37; j += 6) rr(q, x + (s ? 3 : 2), 92 + j, 1, 1, '#f0c050'); rr(q, x + (s ? 0 : 5), 94, 1, 37, s ? '#d86a50' : '#5e1a16'); rr(q, x + (s ? 1 : 3), 112, 2, 3, '#e0b048'); }
    // 門楣、磚雕、斗栱、門簪
    B.planks(q, 144, 87, 176, 93, '#8a3226', { bw: 6, horiz: 1, seed: 4, eave: 2 }); rr(q, 144, 87, 32, 1, '#c86248'); for (const x of [150, 157, 164, 171]) { B.ball(q, x - 1, 90, 1, '#d8a440'); } brickPier(q, 129, 191, 79, 87, '#8a90a0'); for (let x = 133; x < 188; x += 9) B.rows(q, x, 80, ['.l.l.l.', 'l.lll.d', '.lldld.', '..d.d..'], { l: '#c4c8d2', d: '#4e5464' }); rr(q, 129, 79, 62, 1, '#b8bdc8'); rr(q, 129, 86, 62, 1, '#3e4352');
    B.tiles(q, 121, 200, 64, 78, T, { inset: 13, curl: 5, seed: 5, snow: sn }); rr(q, 128, 79, 64, 1, '#262a38'); B.ball(q, 160, 60, 1, '#8e96a6'); for (const s of [-1, 1]) B.rows(q, 160 + s * 5 - 3, 58, ['..l..', '.lll.', 'lldd.', '.dd..'], { l: '#8e96a6', d: '#525a6a' }, s > 0);
  };
  // 兩級石階、抱鼓石（地面畫完再放上去）
  const cotSteps = (q, sn) => {
    const B = P();
    for (const [x0, x1, y] of [[142, 178, 131], [137, 183, 135]]) { B.plinth(q, x0, y, x1, y + 5, '#a8a296', x0); rr(q, x0, y, x1 - x0, 1, sn ? sn[4] : '#d4cec2'); rr(q, x0, y + 1, x1 - x0, 1, sn ? sn[3] : '#beb8ac'); rr(q, x0, y + 4, x1 - x0, 1, '#5e5a54'); } rr(q, 137, 140, 47, 1, 'rgba(8,6,12,0.35)');
    drumStone(q, 134, 138, sn); drumStone(q, 186, 138, sn, 1);
  };
  const cottage = (g0, R, day, o = {}) => {
    const B = P(), g = B.sheet(), ss = o.season || 0, sn = o.snow ? B.snowPal(true) : null, grass = B.grassPal(ss, true), L = [];
    B.air(g, R, day, ss, sn, { h: 112, moon: [226, 24, 9], sun: [60, 30], cl: day ? [[92, 10, 56, 9], [206, 20, 74, 11], [150, 34, 34, 5]] : [[24, 36, 60, 7], [120, 14, 40, 5]] });
    const far = B.sheet((q) => cotBack(q, R, ss, sn)), mid = B.sheet((q) => cotGate(q, ss, sn));
    const ground = B.sheet((q) => {
      B.earth(q, 132, '#94825e', { hz: 88, seed: 12, snow: sn, grass, y1: 148, stones: 6, tufts: 40, lawn: (x, y) => (Math.abs(x - 160) < 36 ? 0 : 0.86 - (y - 134) / 34), tone: (x, y) => (y < 136 ? -0.2 : 0) });
      B.street(q, 138, '#a0978a', { hz: 88, rowH: 14, bw: 34, seed: 9, snow: sn, moss: ss < 2 ? '#74825a' : null, inside: (x, y) => y > 145 + (B.vnoise(x * 0.08, 1, 6) - 0.5) * 5 || Math.abs(x - 160) < 30 + (y - 138) * 1.6, worn: (x, y) => Math.max(0, 1.05 - Math.abs(y - 158) / 22), tone: (x, y) => (y < 142 && Math.abs(x - 160) < 40 ? -0.14 : 0) });
      const dr = ss === 0 ? ['#f8b8cc', '#ffdce6'] : ss === 2 ? ['#f0b43c', '#ffdc7c', '#d08a34'] : null; if (dr) for (let i = 0; i < 70; i++) { const w = i % 3 ? [ss === 2 ? 272 : 36, 48] : [160, 160], x = w[0] + (B.hash(i, 1, 24) + B.hash(i, 3, 24) - 1) * w[1], y = 136 + Math.pow(B.hash(i, 2, 24), 1.3) * 40; rr(q, x, y, 1 + (y > 156 ? 1 : 0), 1, dr[i % dr.length]); }
    });
    const near = B.sheet((q) => {
      cotSteps(q, sn);
      // 牆腳的花木、拴馬樁、上馬石
      for (const [x, k] of [[92, 0], [106, 1], [120, 0], [201, 1], [215, 0], [229, 1]]) pots(q, x, 138, k, ss, sn);
      for (const [x, y, h] of [[4, 137, 9], [18, 136, 7], [40, 137, 8], [52, 136, 6], [80, 137, 6], [246, 137, 8], [262, 136, 7], [286, 137, 9], [302, 136, 7], [317, 138, 9], [2, 146, 6], [312, 146, 7], [6, 179, 7], [314, 179, 8]]) B.tuft(q, x, y, h, grass, x, sn);
      B.crag(q, { x0: 57, x1: 66, y0: 119, y1: 147, inside: (x, y) => x >= 58 && x < 65 && y >= 120 && y < 147, pal: B.rampOf('#a29c90'), cw: 7, ch: 10, skew: 0.1, seed: 7, rim: 0.4 }); rr(q, 57, 126, 9, 2, '#c4beb2'); rr(q, 57, 128, 9, 1, '#6a665e'); B.rows(q, 57, 111, ['.ll..ll.', '.lccccd.', 'lcoccocd', '.lccccd.', '..cccc..', '.lcccccd', '.lcccccd', '.lcccccd', 'llccccdd'], { l: '#d0cabe', c: '#a29c90', d: '#6e6a62', o: '#38343a' }); rr(q, 56, 147, 11, 1, 'rgba(8,6,12,0.35)'); rr(q, 63, 131, 3, 1, '#5a5a62'); rr(q, 65, 132, 1, 3, '#7a7a84'); rr(q, 63, 135, 2, 1, '#5a5a62'); if (sn) rr(q, 58, 110, 6, 2, sn[4]);
      B.crag(q, { x0: 254, x1: 282, y0: 139, y1: 151, inside: (x, y) => (y >= 145 ? x >= 255 : x >= 265) && x < 281 && y >= 140 && y < 151, pal: B.rampOf('#a8a296'), cw: 13, ch: 7, skew: 0, seed: 4, rim: 0.4 }); rr(q, 265, 140, 16, 2, sn ? sn[4] : '#d4cec2'); rr(q, 255, 145, 10, 2, sn ? sn[4] : '#ccc6ba'); rr(q, 254, 151, 28, 1, 'rgba(8,6,12,0.35)');
    });
    if (day) { B.paste(g, far, mid, ground, near); bigLantern(g, 138, 104, false); bigLantern(g, 182, 104, false); B.paste(g0, g); return { L, fx: [] }; }
    const W = '#ffb868', M = '#a8b8f4', lit = (c, amb, lamps) => B.nightfall(c, { amb, lamps, sat: 0.84 });
    lit(far, '#4e5a8a', [[226, 60, 120, 0.3, M], [136, 104, 44, 0.8, W], [184, 104, 44, 0.8, W], [64, 90, 90, 0.2, M]]); for (const [x, y] of [[69, 91], [90, 91], [111, 91]]) { rr(far, x - 1, y - 1, 9, 7, '#2a1c1c'); rr(far, x, y, 7, 6, '#ffc868'); rr(far, x + 2, y + 1, 3, 4, '#ffe8a8'); rr(far, x + 3, y, 1, 6, '#6a3e24'); rr(far, x, y + 2, 7, 1, '#6a3e24'); }
    lit(mid, '#5a6698', [[138, 104, 46, 1, W], [182, 104, 46, 1, W], [160, 116, 26, 0.7, W], [180, 66, 50, 0.4, M]]); lit(ground, '#565f90', [[160, 146, 66, 0.9, W], [230, 160, 110, 0.24, M]]); lit(near, '#5c6698', [[138, 116, 60, 0.8, W], [182, 116, 60, 0.8, W], [270, 120, 60, 0.3, M]]);
    B.paste(g, far, mid, ground, near); for (const x of [138, 182]) { bigLantern(g, x, 104, true); B.ditherGlow(g, x, 104, 22, '#ffa850', 0.34); L.push({ x, y: 104, c: '#ffb060', r: 13 }); }
    B.paste(g0, g); return { L, fx: [] };
  };

  // ---------- 十四、山路上的亂石堆 ----------
  // 一層一層疊起來的山壁：每一層 [邊界函式, 顏色, 種子]，後面的淡、前面的清楚；o.cap 是壁頂長的草，o.sn 積雪
  const cliffs = (g, day, list, o = {}) => {
    const B = P();
    list.forEach(([inside, c, seed, haze = 0, box = {}]) => {
      const pal = B.tone6(c, day, 0.7).map((q) => (haze ? mix(q, day ? '#b8c4c8' : '#2c3a5c', haze) : q));
      B.bluff(g, Object.assign({ pal, seed, snow: o.sn, cap: o.cap, inside, tone: o.tone }, box));
    });
  };
  // 雨後的天：灰雲散開一道口子，光從那裡斜斜照下來（夜裡是雲縫裡的半個月亮）
  const rainSky = (g, R, day, sn) => {
    const B = P();
    if (day) {
      B.ditherGrad(g, 0, 118, sn ? ['#76869a', '#98a6b6', '#bcc6ce', '#dcdcd6'] : ['#66788e', '#8a9aaa', '#b6c0c4', '#e6dfc8']);
      B.ditherGlow(g, 214, 50, 58, '#fff0c4', 0.5);
      for (const [x, w, a] of [[236, 9, 0.8], [214, 15, 1], [190, 7, 0.7], [262, 12, 0.6]]) for (let y = 34; y < 126; y++) for (let k = 0; k < w; k++) { const e = Math.min(1, (k + 1) / 4, (w - k) / 4), f = a * e * (1 - (y - 34) / 104), xx = R0(x - (y - 34) * 0.52 + k); if (B.hash(xx >> 1, 3, x) * 0.3 + ((xx + y * 2) & 3) * 0.12 < f * 0.8) { g.save(); g.globalAlpha = 0.26; rr(g, xx, y, 1, 1, '#fff2cc'); g.restore(); } }   // 雲縫漏下來的幾道斜光
      for (const [x, y, w, h] of [[-26, 30, 128, 22], [84, 18, 96, 15], [236, 26, 116, 20], [150, 10, 70, 10], [262, 56, 74, 10]]) B.cloud(g, x, y, w, h, '#c8d0d6', '#9aa6b2', '#74828f');
    } else {
      B.ditherGrad(g, 0, 118, ['#0a0f22', '#131b34', '#1e2946', '#2c3a58']); B.stars(g, R, 34, 70, '#c8d2f4', '#ffe8b8'); B.moon(g, 216, 34, 9, '#f4eed8', '#d8dcf0');
      for (const [x, y, w, h] of [[-26, 30, 128, 20], [84, 20, 96, 13], [196, 44, 112, 13], [262, 62, 74, 9]]) B.cloud(g, x, y, w, h, '#4c5a7c', '#34415f', '#232d48');
    }
  };
  // 散落的石頭：[中心 x, 石頭腳 y, 寬, 高]，後面的先畫
  const rubble = (g, day, sn, list, c = '#8c8578') => { const B = P(), t = B.tone6(c, day, 0.68); list.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, w, h], i) => B.boulder(g, x, y, w, h, i % 3 === 1 ? t.map((q) => sh(q, -0.08)) : t, { seed: x + i, snow: sn, moss: sn || i % 3 ? null : day ? '#6c8244' : '#2a4044' })); };
  const rockRoad = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, N = B.vnoise, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, gc = B.tone6(B.grassC(ss), day, ss === 2 ? 0.78 : 0.72);
    rainSky(g, R, day, sn);
    mounts(g, day, o, 118, 70, 0, { seed: 9, n: 5, haze: 0.44 }); mounts(g, day, o, 134, 34, 1, { seed: 12, n: 6, haze: 0.3 });
    // 左邊塌過的山壁：後面一層高的，前面一層被雨沖垮、露出比較新的黃土色石頭
    const e1 = (y) => 60 + (y < 40 ? (40 - y) * -0.9 : 0) + (y - 20) * 0.34 + (N(y * 0.09, 2, 5) - 0.5) * 22, e2 = (y) => 16 + (y - 60) * 0.98 + (N(y * 0.13, 4, 6) - 0.5) * 18;
    cliffs(g, day, [[(x, y) => x < e1(y) && y > 6 + N(x * 0.12, 1, 3) * 12, '#8a8070', 6, 0.16, { x1: 130, y1: 140, bare: 0.56 }], [(x, y) => x < e2(y) && y > 58 + N(x * 0.14, 2, 4) * 9, '#9a8464', 11, 0, { x1: 124, y1: 144, bw: 24, lh: 24, cw: 11, ch: 13, bare: 0.52 }]], { sn, cap: day ? ['#7ea050', '#5f8c46', '#a8904c', '#8c8260'][ss] : '#24363e', tone: (x, y) => -0.05 - (y > 126 ? 0.12 : 0) });
    // 山壁上斜著長出來的松樹、垂下來的枯藤
    B.oldPine(g, 50, 60, 46, { seed: 3, dir: 1, lean: 0.5, c: pineC(day), trunk: day ? '#6e5238' : '#241f28', snow: sn, w: 4 });
    for (const [x, y, n] of [[14, 60, 26], [20, 58, 18], [70, 116, 12]]) for (let k = 0; k < n; k++) rr(g, x + Math.sin(k * 0.5) * 1.6, y + k, 1, 1, k % 4 === 3 && !sn ? (day ? '#7e9a4a' : '#2e4a44') : day ? '#5e5038' : '#262838');
    // 路：山邊的草、壓出兩道車轍的泥路、靠外面是陡坡
    const top = (x) => 130 + Math.max(0, (x - 236) / 84) * 5 + Math.sin(x * 0.06) * 1.2, road = (x, y) => { const v = (y - 132) / 48, m = 214 - 74 * v, d = (x - m) / (74 + 62 * v); return Math.max(0, 1.25 - d * d * 1.25) * (y > 136 ? 1 : (y - 131) / 5); };
    if (sn) B.snowfield(g, 126, 180, sn, { seed: 12, inside: (x, y) => y >= top(x), hz: 92, path: (x, y) => { const v = (y - 132) / 48; return [180, 236].some((c) => Math.abs(x - (c - (c < 200 ? 96 : 60) * v)) < 3 + v * 5) ? 0.9 : 0; } });
    else B.hillGrass(g, top, 180, gc, { seed: 14, path: road, dirt: B.tone6('#a08865', day, 0.66), tone: (x, y) => { const v = (y - 132) / 48; return (road(x, y) > 0.4 && [180, 236].some((c) => Math.abs(x - (c - (c < 200 ? 96 : 60) * v)) < 2.4 + v * 4) ? -0.3 : 0) + (x < 130 && y < 150 ? -0.1 : 0.03); } });
    for (let i = 0; i < (sn ? 14 : 40); i++) { const x = R0(120 + H(i, 1, 41) * 196), y = R0(136 + H(i, 2, 41) * 42), w = 1 + R0(H(i, 3, 41) * 2 + (y - 136) / 24), c = B.tone6('#8c8578', day, 0.66); rr(g, x, y, w + 1, 1, c[1]); rr(g, x, y - 1, w, 1, sn ? sn[4] : c[4]); }   // 路上的碎石
    // 靠外側的矮樹叢和一棵歪脖子樹
    const lf = sn ? null : B.leaf5(ss === 2 ? 'maple' : 'green', ss, day); B.bough(g, 300, 142, 66, day ? '#74583c' : '#262434', { seed: 16, leaf: lf, snow: sn, lean: -0.24, w: 4, size: 7.5, depth: 4 });
    if (!sn) for (const [x, r] of [[262, 5], [274, 7], [288, 5], [312, 8]]) B.foliage(g, [[x, 134 - r * 0.3, r * 1.4, r], [x + r, 135, r, r * 0.8]], B.leaf5('green', ss === 3 ? 2 : ss, day), x); else rubble(g, day, sn, [[266, 137, 14, 7], [284, 138, 11, 5]]);
    // 雨後的水窪：映著亮的那一塊天（下雪天結成冰）
    for (const [x, y, rx, ry] of [[214, 158, 19, 3], [262, 149, 13, 2], [196, 172, 15, 3]]) for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) { const d = dx * dx / (rx * rx) + dy * dy / (ry * ry + 0.6) + (N((x + dx) * 0.2, (y + dy) * 0.5, 7) - 0.5) * 0.5; if (d > 1) continue; const e = d > 0.74; rr(g, x + dx, y + dy, 1, 1, e ? (sn ? sn[dy < 0 ? 1 : 4] : dy < 0 ? (day ? '#6c5c48' : '#1a1e34') : day ? '#c4b498' : '#46587e') : B.pick(sn ? (day ? ['#8cacc6', '#acc8da', '#cce0ec', '#f0f8fc'] : ['#3a5078', '#54709c', '#7490bc', '#a4bcdc']) : day ? ['#7d909c', '#9fb0b8', '#c2ced0', '#eae6d2'] : ['#26345a', '#3a4c78', '#566a9a', '#a4b4dc'], 0.4 + (N((x + dx) * 0.12, y + dy, 9) - 0.5) * 0.7 + (Math.abs(dx - 3) < rx * 0.3 ? 0.24 : 0), x + dx, y + dy)); }
    // 亂石堆：後面幾塊大的、壓在中間的鏢箱、前面滾下來的小石頭
    rubble(g, day, sn, [[56, 148, 44, 27], [94, 140, 34, 24], [126, 139, 22, 13], [28, 156, 34, 20]]);
    // 鏢箱：漆成暗紅的木箱、包銅的角、泡糊了的封條
    const bx = B.tone6('#8a3428', day, 0.6), br = B.tone6('#c89a48', day, 0.56); rr(g, 97, 147, 31, 2, 'rgba(8,8,16,0.4)');
    for (let k = 0; k < 4; k++) for (let x = 0; x < 27; x++) rr(g, 99 + x + (k >> 1), 133 - k, 1, 1, B.pick(bx, 0.86 - k * 0.05 + (N(x * 0.3, k, 3) - 0.5) * 0.3, x, k));
    B.planks(g, 98, 134, 125, 147, day ? '#8a3428' : bx[3], { bw: 4, horiz: 1, seed: 4, eave: 2 }); rr(g, 98, 134, 27, 1, bx[5]); rr(g, 98, 139, 27, 1, bx[0]); for (const x of [98, 122]) { rr(g, x, 134, 3, 13, br[3]); rr(g, x, 134, 1, 13, br[5]); rr(g, x + 2, 134, 1, 13, br[1]); for (const y of [136, 141, 145]) rr(g, x + 1, y, 1, 1, br[5]); } rr(g, 109, 137, 5, 5, br[2]); rr(g, 109, 137, 5, 1, br[5]); rr(g, 111, 139, 1, 2, br[0]);
    for (let k = 0; k < 12; k++) rr(g, 103 + k * 1.4, 131 + k, 4, 1, B.pick(B.tone6('#ddd0ae', day, 0.5), 0.6 + (N(k * 0.6, 1, 2) - 0.5) * 0.9, k, k)); for (const [x, y] of [[105, 133], [108, 135], [112, 138], [116, 141]]) rr(g, x, y, 2, 1, day ? '#8a7a68' : '#3e4460');
    if (sn) { rr(g, 99, 129, 27, 2, sn[4]); rr(g, 98, 131, 28, 1, sn[2]); }
    rubble(g, day, sn, [[82, 153, 30, 15], [140, 152, 28, 14], [62, 160, 24, 11], [120, 151, 10, 5], [160, 156, 12, 6], [44, 170, 18, 9], [104, 153, 9, 4]]);
    // 十一年前留在這裡的車輪，半截埋在土裡
    const wh = B.tone6('#7e5a3a', day, 0.64); for (let a = Math.PI; a < Math.PI * 2; a += 0.05) for (let r = 11; r < 14; r++) rr(g, 20 + Math.cos(a) * r, 151 + Math.sin(a) * r, 1, 1, wh[r === 11 ? 1 : r === 12 ? 3 : 4]); for (const a of [3.5, 4.1, 4.71, 5.3, 5.9]) BGX.line(g, 20, 150, R0(20 + Math.cos(a) * 11), R0(151 + Math.sin(a) * 11), wh[2]); BGX.disc(g, 20, 149, 2, wh[4]); if (!sn) for (let i = 0; i < 5; i++) B.bladeTuft(g, 8 + i * 6, 153, 5, gc, { n: 4, seed: i });
    // 倒在地上的鏢旗
    const po = B.tone6('#7a5a3a', day, 0.6), fl = B.tone6('#e0b038', day, 0.52); for (let k = 0; k < 34; k++) { rr(g, 148 + k, 153 - R0(k * 0.3), 1, 1, po[4]); rr(g, 148 + k, 154 - R0(k * 0.3), 1, 1, po[1]); } for (let k = 0; k < 16; k++) { const h = R0(11 - k * 0.42 + Math.sin(k * 0.9)); if (h > 1) for (let j = 0; j < h; j++) if (!(k > 11 && H(k, j, 3) > 0.7)) rr(g, 178 + k, 143 + R0(k * 0.34 + Math.sin(k * 0.7)) + j, 1, 1, j === 0 || j === h - 1 ? (day ? '#b0302a' : '#5a2a40') : B.pick(fl, 0.62 + Math.sin(k * 0.9) * 0.3, k, j)); } rr(g, 183, 148, 3, 4, day ? '#a83028' : '#54283c');
    for (let i = 0; i < 18; i++) { const x = R0(H(i, 1, 43) * 320), y = R0(136 + H(i, 2, 43) * 42); if (road(x, y) > 0.2 || (x > 86 && x < 200 && y < 168)) continue; B.bladeTuft(g, x, y, 6 + (y - 130) * 0.12, sn ? (day ? '#a89a74' : '#434860') : gc, { n: 5, seed: i, snow: sn }); }
    const dk = gc.map((c) => sh(c, -0.24)); for (const [x, y, h] of [[4, 183, 18], [298, 184, 13], [314, 182, 20]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a08e64' : '#3a4058') : dk, { n: 9, seed: x, snow: sn });
  };

  // 後山的山腰（年底的最終劇情）：山壁在右邊，裂痕開在 x 262 那裡；山腳是下過雪的桃溪鎮。固定是臘月
  const riftSlope = (g, R, day) => {
    const B = P(), H = B.hash, N = B.vnoise, sn = B.snowPal(day);
    // 天快亮的天色（夜裡是初九深夜，月亮快要圓了）
    if (day) { B.ditherGrad(g, 0, 120, ['#5d74a4', '#8c98ba', '#c6b4bc', '#f2d0b0', '#f8e4c0']); B.ditherGlow(g, 92, 106, 74, '#ffe0a8', 0.5); for (const [x, y, w, h] of [[14, 46, 92, 7], [120, 28, 70, 6], [70, 66, 58, 5], [150, 78, 60, 5]]) B.cloud(g, x, y, w, h, '#fbe6d4', '#dcb8b4', '#a898b0'); }
    else { B.ditherGrad(g, 0, 120, ['#060a1e', '#0e1634', '#1a2650', '#2e3e6a']); B.stars(g, R, 96, 96, '#d0daff', '#ffe8b8'); B.moon(g, 128, 34, 9, '#f8f2dc', '#dfe4f4'); }
    B.range(g, 122, 58, day ? { seed: 7, n: 6, c: '#8794b2', lit: '#b6bcd0', dark: '#6c7a9e', mist: '#f0dccc', snow: '#f8f2f0' } : { seed: 7, n: 6, c: '#202e54', lit: '#34457a', dark: '#141e40', mist: '#4c5e8c', snow: sn[2] });
    B.range(g, 130, 24, day ? { seed: 15, n: 8, c: '#6d80a2', lit: '#9cabc4', dark: '#566a8e', mist: '#ead8d2', snow: '#e8ecf4', trees: 1, haze: 0.2 } : { seed: 15, n: 8, c: '#18243f', lit: '#26375c', dark: '#0f182e', mist: '#3c4e78', snow: sn[1], trees: 1, haze: 0.2 });
    // 山腳下的桃溪鎮：一片雪蓋著的屋頂，幾點燈
    for (let y = 120; y < 152; y++) for (let x = 0; x < 214; x++) rr(g, x, y, 1, 1, B.pick(sn, 0.34 + (N(x * 0.05, y * 0.2, 4) - 0.5) * 0.4 + (y - 120) * 0.012, x, y));
    const lf = day ? ['#5c6c82', '#7e8ea2', '#a6b2c2', '#ccd4de', '#f0f2f6'] : ['#1c2838', '#2a3a4e', '#40546c', '#5c7490', '#8098b4'];
    [[10, 128, 9, 4], [28, 127, 9, 4], [78, 128, 9, 4], [96, 127, 10, 4], [116, 128, 9, 4], [134, 129, 8, 4], [0, 137, 13, 5], [20, 138, 12, 5], [84, 138, 13, 5], [104, 137, 12, 5], [124, 137, 11, 5]].forEach(([x, y, w, h], i) => { B.foliage(g, [[x + w + 2, y - 2, 3, 2.6]], lf, i); B.hut(g, x, y, w, h, { day, snow: sn, lit: H(i, 1, 6) > (day ? 0.7 : 0.35), seed: i, wall: day ? '#a48c76' : null }); });
    B.mistBand(g, 114, 130, day ? '#f0dcd0' : '#4a5c88', 0.32, 'bell');
    // 山腰的雪坡：左邊往山下斜，一條踩出來的路從裂痕那裡彎下去
    const top = (x) => 146 - Math.min(16, Math.max(0, (x - 20) * 0.085)) + Math.sin(x * 0.05) * 1.4, trail = (x, y) => { const u = (x + 10) / 280, m = 166 - Math.sin(u * 2.7) * 8 - u * 2, d = Math.abs(y - m) / (3.2 + (1 - u) * 3.4); return x < 272 ? Math.max(0, 1 - d * d) : 0; };
    B.snowfield(g, 124, 180, sn, { seed: 17, inside: (x, y) => y >= top(x), hz: 88, path: trail });
    // 遠一點的松林，壓著雪
    for (const [x, y, h] of [[150, 136, 34], [166, 134, 44], [184, 135, 38], [201, 134, 52], [218, 136, 46]]) B.tierPine(g, x, y, h, { seed: x, c: pineC(day), snow: sn, trunk: day ? '#5a4230' : '#1a1c2c' });
    // 右邊的山壁：後面一座高的、前面被撐開的一塊，石頭的邊還是新的
    const w1 = (y) => 232 - (y < 60 ? (60 - y) * 0.2 : 0) + (N(y * 0.07, 3, 9) - 0.5) * 20 + (y < 34 ? (34 - y) * 1.5 : 0), w2 = (y) => 238 - (y - 70) * 0.12 + (N(y * 0.11, 5, 2) - 0.5) * 11;
    cliffs(g, day, [[(x, y) => x > w1(y) && y > 2 + N(x * 0.09, 2, 5) * 16, '#7e8494', 23, 0.12, { x0: 196, y1: 152, bw: 38, lh: 34, bare: 0.6 }], [(x, y) => x > w2(y) && y > 66 + N(x * 0.1, 6, 5) * 14 - (x - 238) * 0.16, '#86858f', 27, 0, { x0: 210, y1: 156, bw: 28, lh: 30, skew: 0.12, bare: 0.56 }]], { sn, tone: (x, y) => 0.04 - (y > 142 ? 0.12 : 0) - Math.max(0, 0.34 - Math.abs(x - 262) * 0.045) * (y > 104 ? 1 : 0.4) });
    // 縫的位置：一道細細的黑線和旁邊剝落的新石面（張開的光由劇情放上去的 g1crack 畫）
    for (let y = 98; y < 156; y++) { const x = 262 + R0(Math.sin(y * 0.34) * 1.6 + (N(y * 0.4, 1, 3) - 0.5) * 3); rr(g, x, y, 1, 1, day ? '#2c2c3e' : '#080c1c'); if (y % 3) rr(g, x + 1, y, 1, 1, day ? '#b8b2b0' : '#4a5678'); if (y > 120 && y % 4 === 0) rr(g, x - 1, y, 1, 1, day ? '#3c3a4a' : '#0c1224'); } for (const [x, y, dx, dy] of [[262, 112, -9, -6], [262, 126, 10, -7], [262, 138, -8, -3]]) BGX.line(g, x, y, x + dx, y + dy, day ? '#3a394a' : '#0c1224');
    for (const [x, y, n] of [[238, 78, 6], [246, 76, 9], [251, 77, 5], [276, 70, 8], [283, 69, 11], [290, 69, 6], [304, 68, 9]]) for (let k = 0; k < n; k++) rr(g, x, y + k + 4, k < n * 0.4 ? 2 : 1, 1, day ? (k % 3 ? '#cfe0f0' : '#ffffff') : k % 3 ? '#6c84b0' : '#a8c0e8');   // 冰柱
    B.oldPine(g, 286, 66, 48, { seed: 6, dir: -1, lean: 0.55, c: pineC(day), trunk: day ? '#6e5238' : '#241f28', snow: sn, w: 4 });
    rubble(g, day, sn, [[240, 156, 20, 10], [286, 157, 24, 12], [306, 164, 30, 17], [252, 158, 9, 4], [274, 158, 8, 4]], '#86858f');
    // 山路邊的桃樹：壞結局那天花一朵一朵回到枝頭，夜裡（真結局）只有積雪的枯枝
    B.bough(g, 58, 158, 62, day ? '#6e4a3c' : '#2a2430', { seed: 4, leaf: day ? B.leaf5('peach', 0, true) : null, snow: day ? null : sn, lean: 0.12, w: 5, size: 6, depth: 4 });
    if (day) { B.bough(g, 58, 158, 62, '#6e4a3c', { seed: 4, lean: 0.12, w: 4, depth: 2, snow: sn }); for (let i = 0; i < 30; i++) rr(g, R0(20 + H(i, 1, 5) * 84), R0(154 + H(i, 2, 5) * 16), 2, 1, i % 3 ? '#f4b4c8' : '#fadce6'); }
    for (let i = 0; i < 24; i++) { const u = i / 23, x = R0(6 + u * 238), y = R0(166 - Math.sin((x + 10) / 280 * 2.7) * 8 + (i & 1 ? 2 : -1)); rr(g, x, y, 4, 2, sn[0]); rr(g, x, y + 2, 4, 1, sn[4]); }   // 走進裂痕時留下的腳印
    for (let i = 0; i < 14; i++) { const x = R0(H(i, 1, 47) * 230), y = R0(152 + H(i, 2, 47) * 26); if (trail(x, y) > 0) continue; B.bladeTuft(g, x, y, 6 + H(i, 3, 47) * 4, day ? '#a89a74' : '#434860', { n: 5, seed: i, snow: sn }); }
    B.boulder(g, 8, 182, 46, 18, B.tone6('#7a7c88', day, 0.72), { seed: 6, snow: sn }); B.bladeTuft(g, 36, 184, 14, day ? '#a08e64' : '#3a4058', { n: 8, snow: sn }); B.bladeTuft(g, 306, 184, 16, day ? '#a08e64' : '#3a4058', { n: 9, snow: sn });
    if (!day) B.ditherGlow(g, 130, 160, 84, '#a8c0ec', 0.1);
  };

  // ---------- 十五、後山的林間空地（滿地螢火） ----------
  // 大樹圍著的一塊草地，中間橫著一段長了青苔的倒木；白天光從樹縫斜斜照下來，夜裡滿地螢火，林子深處站著一隻公鹿
  // 羊齒：一片一片往外彎的葉子
  const fern = (g, x, y, h, pal, seed) => { const H = P().hash; for (let i = 0; i < 7; i++) { const s = (i - 3) / 3, L = h * (0.8 + H(i, 1, seed) * 0.4); for (let k = 0; k < L; k++) { const u = k / L, px = R0(x + s * h * 0.9 * u), py = R0(y - Math.sin(u * 2.2) * h * (0.92 - Math.abs(s) * 0.3)), c = pal[u > 0.6 ? 4 : i % 2 ? 2 : 3], w = Math.sin(u * 3.1) * h * 0.17; rr(g, px, py, 1, 1, pal[1]); if (k % 2) { rr(g, px - R0(w), py + 1, R0(w), 1, c); rr(g, px + 1, py + 1, R0(w), 1, pal[2]); } } } };
  const STAG = ['#..#..#', '##.#.##', '.###.#', '...###', '..####', '######', '##.###', '...####', '...###########', '....###########', '....###########', '....##########', '....##....##.#', '....##....##', '....#.#...#.#', '....#.#...#.#', '....#.#...#.#'];
  const glade = (g, R, day, o = {}) => {
    const B = P(), H = B.hash, ss = o.season || 0, sn = o.snow ? B.snowPal(day) : null, gc = B.tone6(B.grassC(ss), day, ss === 2 ? 0.76 : 0.7), ms = sn ? null : day ? '#638440' : '#2e5048', bk = B.tone6('#6e5442', day, 0.64);
    if (day) { B.ditherGrad(g, 0, 118, sn ? ['#9aacbc', '#bccad2', '#dae2e2', '#eceae0'] : [['#8cc4d0', '#b8dcd4', '#dceccc', '#f4f4d4'], ['#7cc0c8', '#a8dcc8', '#d0ecbc', '#f0f6cc'], ['#9cc0c4', '#ccd8bc', '#ecdca8', '#f8ecc4'], ['#9aacbc', '#bccad2', '#dae2e2', '#eceae0']][ss]); if (!sn) B.ditherGlow(g, 96, 30, 70, '#fffbe0', 0.56); } else sky(g, R, false, { moonX: 90 });
    rr(g, 0, 112, 320, 26, day ? (sn ? '#c6d2d6' : '#a8c4a4') : '#1c2f48');
    // 越遠越淡的樹林，中間矮一點，露出一塊天
    pineWood(g, day, { y: 122, n: 34, h0: 34, h1: 58, far: day ? 0.56 : 0.4, seed: 31, snow: sn }); B.mistBand(g, 88, 126, day ? '#e6f0dc' : '#46628a', 0.4, 'bell');
    for (const [x0, x1, n, a, b] of [[-8, 74, 8, 76, 108], [70, 226, 12, 42, 62], [222, 328, 9, 74, 108]]) pineWood(g, day, { y: 131, n, h0: a, h1: b, far: day ? 0.3 : 0.2, seed: 33 + n, snow: sn, x0, x1 });
    if (!day && !sn) { STAG.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') rr(g, 204 + i, 113 + j, 1, 1, j < 3 ? '#7088a4' : i < 5 || j < 9 ? '#5c7490' : '#40566f'); }); rr(g, 206, 118, 1, 1, '#e8ffb0'); }   // 林子深處的公鹿
    B.mistBand(g, 108, 138, day ? (sn ? '#dfe6e8' : '#dcecd0') : '#46628a', 0.44, 'bell');
    const lk = ss === 2 ? 'maple' : 'green'; for (const [x, y, h, s] of [[58, 134, 74, 5], [262, 135, 80, 8], [232, 131, 46, 13]]) B.bough(g, x, y, h, day ? '#7c6650' : '#262a3e', { seed: s, leaf: sn ? null : B.leaf5(lk, ss, day), snow: sn, w: 4, size: 7.5, depth: 4 });
    // 草地：中間一塊曬得到光
    const top = (x) => 130 + Math.sin(x * 0.045 + 1) * 1.6, pool = (x, y) => Math.max(0, 1 - Math.pow((x - 156) / 104, 2) - Math.pow((y - 154) / 25, 2));
    if (sn) B.snowfield(g, 127, 180, sn, { seed: 19, inside: (x, y) => y >= top(x), hz: 88 }); else B.hillGrass(g, top, 180, gc, { seed: 26, len1: 8, tone: (x, y) => -0.24 + pool(x, y) * 0.36 });
    // 樹縫裡斜斜照下來的光
    if (day && !sn) for (const [x, w, a] of [[96, 14, 0.9], [122, 9, 0.7], [146, 20, 1], [182, 10, 0.7]]) for (let y = 34; y < 158; y++) for (let k = 0; k < w; k++) { const e = Math.min(1, (k + 1) / 4, (w - k) / 4), xx = R0(x + (y - 34) * 0.36 + k); if (((xx + y * 2) & 3) / 4 + H(xx >> 2, 5, x) * 0.2 < a * e * (0.9 - (y - 34) / 190)) { g.save(); g.globalAlpha = 0.22; rr(g, xx, y, 1, 1, '#fffbd0'); g.restore(); } }
    // 石頭、倒木（兩個人並肩坐著的地方後面）、羊齒
    const stn = B.tone6('#8a8a80', day, 0.66); B.boulder(g, 78, 148, 26, 13, stn, { seed: 4, snow: sn, moss: ms }); B.boulder(g, 238, 150, 30, 15, stn, { seed: 9, snow: sn, moss: ms }); B.boulder(g, 256, 152, 14, 7, stn, { seed: 6, snow: sn, moss: ms });
    B.fallen(g, 122, 196, 152, 5, bk, { seed: 7, moss: ms, snow: sn }); if (!sn) for (const [x, y] of [[132, 143], [136, 144], [178, 143], [183, 142], [187, 144]]) { rr(g, x, y - 2, 1, 3, day ? '#f0e4cc' : '#8c98b4'); rr(g, x - 1, y - 3, 3, 1, day ? (ss === 2 ? '#c8603c' : '#e0a868') : '#6c7494'); }   // 倒木上的小菇
    const fp = sn ? null : B.tone6(ss === 2 ? '#8c9048' : ss === 3 ? '#8a7e50' : '#5c8c40', day, 0.66); if (fp) for (const [x, y, h] of [[62, 146, 11], [92, 147, 9], [208, 150, 10], [224, 147, 12], [112, 150, 8], [270, 150, 10], [46, 158, 12], [286, 160, 13]]) fern(g, x, y, h, fp, x);
    for (let i = 0; i < 26; i++) { const x = R0(24 + H(i, 1, 81) * 272), y = R0(140 + H(i, 2, 81) * 38); if (x > 92 && x < 230 && y > 150 && y < 172 && i % 3) continue; B.bladeTuft(g, x, y, 6 + (y - 130) * 0.13, sn ? (day ? '#a89a74' : '#434860') : gc, { n: 5, seed: i, snow: sn, tip: ss === 2 ? (day ? '#ecdcae' : '#7884a0') : null }); }
    if (!sn) { const fc = day ? [['#f4b8cc', '#ffffff', '#f0dc70'], ['#ffffff', '#b8c8f4', '#f6e07a'], ['#d8783c', '#c85030', '#e8b048'], ['#a88858', '#8c7048', '#c0a070']][ss] : [['#a07c9c', '#a4b4d4', '#9c9c7c'], ['#a4b4d4', '#8094c8', '#a0a084'], ['#7c5048', '#6c4048', '#8c7450'], ['#5c5450', '#4c4a50', '#6c6058']][ss]; for (let i = 0; i < 60; i++) { const x = R0(16 + H(i, 3, 83) * 288), y = R0(135 + H(i, 4, 83) * 42), c = fc[i % 3]; if (ss > 1) { rr(g, x, y, 2, 1, c); continue; } rr(g, x, y, 1, 2, gc[1]); rr(g, x - 1, y - 1, 3, 1, c); rr(g, x, y - 2, 1, 1, c); } }
    // 兩旁的老樹和垂下來的枝葉，把空地框在中間（月亮在 90, 24，枝葉不要蓋到）
    const dl = sn ? null : B.leaf5(lk, ss, day).map((c) => sh(c, day ? -0.2 : -0.12)); B.oldTrunk(g, 10, 172, 28, 176, bk, { seed: 3, moss: ms, snow: sn, lean: 0.02 }); B.oldTrunk(g, 306, 174, 32, 178, bk, { seed: 8, moss: ms, snow: sn, lean: -0.05 });
    const br = day ? '#5c4636' : '#22253a'; B.limb(g, [[18, 52], [38, 34], [56, 28]], 6, 2, br); B.limb(g, [[290, 60], [262, 40], [236, 34], [214, 36]], 7, 2, br); B.limb(g, [[262, 40], [250, 24], [232, 14]], 4, 1, br);
    if (dl) { B.foliage(g, [[4, 6, 34, 16], [36, 10, 24, 12], [22, 28, 22, 10], [52, 26, 13, 7], [2, 46, 18, 10]], dl, 5); B.foliage(g, [[312, 6, 40, 18], [272, 8, 30, 13], [236, 10, 22, 9], [292, 30, 26, 11], [250, 30, 20, 8], [222, 36, 15, 6], [318, 52, 20, 12]], dl, 9); }
    else for (const L of [[[18, 52], [38, 34], [56, 28]], [[290, 60], [262, 40], [236, 34], [214, 36]], [[262, 40], [250, 24], [232, 14]]]) for (let i = 0; i < L.length - 1; i++) { const n = Math.abs(L[i + 1][0] - L[i][0]); for (let k = 0; k < n; k++) if (H(k, i, 7) > 0.2) rr(g, L[i][0] + (L[i + 1][0] - L[i][0]) * k / n, L[i][1] + (L[i + 1][1] - L[i][1]) * k / n - 3, 1, 2, sn[4]); }
    const dk = gc.map((c) => sh(c, -0.26)); for (const [x, y, h] of [[34, 183, 18], [50, 184, 12], [276, 184, 14], [288, 183, 19]]) B.bladeTuft(g, x, y, h, sn ? (day ? '#a08e64' : '#3a4058') : dk, { n: 8, seed: x, snow: sn });
    if (!day) { B.ditherGlow(g, 152, 154, 78, '#a8d0d8', sn ? 0.12 : 0.18); if (ss !== 3 && !B.wet) for (let i = 0; i < 56; i++) { const x = R0(24 + R() * 272), y = R0(i % 5 === 0 ? 84 + R() * 46 : 132 + R() * 44); B.ditherGlow(g, x, y, 5, '#d0ff78', 0.5); rr(g, x, y, 1, 1, i % 3 ? '#fbffc8' : '#d4f888'); if (i % 4 === 0) rr(g, x + 1, y, 1, 1, '#d4f888'); } }   // 螢火
  };
  // 夜裡另外有一些一明一暗、慢慢飄的螢火（冬天沒有）
  Village141.live.glade = { back(g, t) {
    const h = (typeof Sim !== 'undefined' && Number.isFinite(Sim.t) ? Sim.t : 720) / 60; if ((h < 18.5 && h >= 5.5) || Village141.season() === 3 || Village141.wx('glade') !== 'sunny') return;
    for (let i = 0; i < 30; i++) { const q = P().hash(i, 1, 91), b = Math.sin(t * (0.7 + q) + i * 2.4); if (b < 0) continue; const x = 26 + P().hash(i, 2, 91) * 268 + Math.sin(t * 0.3 + i) * 7, y = (i % 4 ? 134 : 98) + P().hash(i, 3, 91) * 36 + Math.sin(t * 0.5 + i * 1.7) * 4; g.save(); g.globalAlpha = b * 0.3; rr(g, x - 2, y - 1, 5, 3, '#c8f070'); rr(g, x - 1, y - 2, 3, 5, '#c8f070'); g.globalAlpha = b; rr(g, x, y, 1, 1, '#fbffd0'); g.restore(); }
  } };

  // ---------- 借祕境的背景 ----------
  const dungeon = (key, more) => (g, R) => { try { g.drawImage(Explore.bgFor(key, true).c, 0, 0); if (more) more(g, R); } catch (e) { Dbg.err(e, 'v156place'); } };
  // 熔岩深淵裡刻著「地火」的石柱（鎮脈釘）
  // v173b（2026-12-21 作者：「把文字寫得更仙俠風一點，設計更帥氣一點」）：重畫成一根黑曜石的釘子。
  // v196nail（2026-12-23 作者：「稍微更精緻一點，『地火』的字寫法更古風一點，光影重一點點」）：
  //   字改成小篆，刻進碑心再填金；光從左前方來，右邊和簷下、箍下壓暗，背後的熔岩河在兩邊描一道暖光，石座往前落一片影子。
  //   由上到下：火焰捧珠的釘尖、瓦頂飛簷、銅箍、鑲金邊的碑心、回紋銅箍、一道往下寫的符籙、銅箍、仰覆蓮座、地上一圈發光的陣紋；
  //   兩邊簷角垂著鎖鏈和符牌。
  //   柱身和石座各畫一張：柱身多畫一截平常埋在地裡的（y 150 以下），歪著被頂出來的時候才看得到（pillarDraw）
  const NAIL = { cx: 241, top: 38, foot: 150, deep: 20, face: [230, 64, 22, 42] };   // face：碑心裡面那一塊
  const NAIL_DI = [   // 小篆「地」
    '...##.........##....', '...##.........##....', '...##.....##..##..##', '...##.....##..##..##', '...##.....##..##..##', '.######...##..##..##',
    '.######...##..##..##', '...##.....###.##.###', '...##.....#########.', '...##.....##.#####..', '...##.....##..##....', '...##.....##..##....',
    '...##.....##..##....', '...##.....##......##', '...##.....##......##', '...##.....##......##', '########..###....###', '########..#########.'];
  const NAIL_HUO = [   // 小篆「火」
    '.........##.........', '.........##.........', '..##.....##.....##..', '..##.....##.....##..', '..##.....##.....##..', '...##....##....##...',
    '...##....##....##...', '...###...##...###...', '........####........', '.......######.......', '......###..###......', '.....###....###.....',
    '....###......###....', '...###........###...', '..###..........###..', '.###............###.', '.##..............##.', '.##..............##.'];
  const NAIL_FU = [   // 符籙
    '...#...#...#...', '...............', '.#############.', '#......#......#', '#.####.#.####.#', '..#..#.#.#..#..', '..#.##.#.##.#..', '..#....#....#..', '..###########..',
    '.......#.......', '.#####.#.#####.', '.#...#.#.#...#.', '.#.#.#.#.#.#.#.', '.#.###.#.###.#.', '.#.....#.....#.', '.#############.', '.......#.......', '...#########...',
    '...#...#...#...', '...#########...', '.......#.......', '..#....#....#..', '...##..#..##...', '.....#.#.#.....', '.#############.', '#......#......#', '.......####....'];
  const NAIL_TIP = ['.....Y.....', '.....Y.....', '....YG.....', '....YGB....', '...YGGB....', '.Y.YGGB..G.', '.YGYOOGB.G.', '.YGOPPOGGB.', '..GOPPOGB..', '..BGOOGBD..', '...BGGBD...', '....BBD....'];
  const NAIL_STONE = ['#0b0709', '#171016', '#251c24', '#382c36', '#50414c', '#6e5d67', '#94828a'], NAIL_GOLD = ['#38220c', '#6a451a', '#a37630', '#d6a548', '#f8da80', '#fff6cc'];
  const NAIL_BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  // 照亮度挑色階，兩階中間用網點過渡
  const nailTone = (pal, v, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v + 0.25 + (NAIL_BY[y & 3][x & 3] + 0.5) / 32)))];
  const nailFlat = (pal, v) => pal[Math.max(0, Math.min(pal.length - 1, Math.round(v)))];
  const nailShaft = (g) => {
    const B = P(), cx = NAIL.cx, R = exRand('nail'), [fx, fy, fw, fh] = NAIL.face;
    const dot = (x, y, c) => rr(g, x, y, 1, 1, c);
    const wAt = (y) => (y < 108 ? 32 : y < 143 ? 30 : 28);
    // 上面有東西擋著光的地方：簷下、三道箍下
    const under = (y) => [[63, 9], [113, 5], [147, 4]].reduce((s, [y0, n]) => (y >= y0 && y < y0 + n ? 1.5 * (1 - (y - y0) / n) : s), 0);
    // 柱身：左面受光、正面往右漸暗、右面在暗處，兩邊邊緣被後面的熔岩河照出一道暖光
    for (let y = 59; y < NAIL.foot + NAIL.deep; y++) {
      const w = wAt(y), x0 = cx - (w >> 1), buried = y >= NAIL.foot, wide = Math.sin(y * 0.7) * 0.22;
      for (let i = 0; i < w; i++) {
        const x = x0 + i, u = i / (w - 1);
        let v = i < 4 ? 4.5 : i < w - 6 ? 3.4 - u * 1.7 : 1.1;
        v += (R() - 0.5) * 0.5 + wide - under(y); if (buried) v = v * 0.75 + (R() - 0.5) * 0.9;
        dot(x, y, nailTone(NAIL_STONE, v, x, y));
      }
      if (!buried) dot(x0 + 4, y, NAIL_STONE[under(y) > 0.8 ? 3 : 6]);   // 左邊的稜線
      dot(x0 + w - 6, y, NAIL_STONE[0]);
      const hot = Math.exp(-Math.pow((y - 130) / 24, 2));   // 熔岩河在 y 120～140
      if (hot > 0.12) { dot(x0, y, mix('#6e5d67', '#ff9a48', hot * 0.8)); dot(x0 + w - 1, y, mix('#251c24', '#f0702a', hot)); if (hot > 0.6) dot(x0 + w - 2, y, mix('#251c24', '#a03c18', hot)); }
    }
    // 裂紋和缺角：暗縫的右下邊有一點受光
    for (const [x, y, s] of [[233, 115, 'dddrdd'], [250, 118, 'ddlddrdddd'], [231, 131, 'drddld'], [227, 72, 'ddrdd'], [253, 84, 'ddlddd'], [236, 152, 'ddrddrdd'], [247, 155, 'dldddld']]) {
      let a = x, b = y; for (const c of s) { if (c === 'r') a++; else if (c === 'l') a--; b++; dot(a, b, NAIL_STONE[0]); dot(a + 1, b, NAIL_STONE[4]); }
    }
    // 釘尖：火焰捧著一顆珠子
    const TC = { Y: '#ffeeb0', G: '#eebc54', B: '#a87428', D: '#54340f', O: '#ff9a38', P: '#fffbe0' };
    B.ditherGlow(g, cx, 46, 9, '#ff9a40', 0.5);
    NAIL_TIP.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (TC[r[i]]) dot(cx - 5 + i, 39 + j, TC[r[i]]); });
    // 瓦頂：一壟一壟的瓦往下散開，簷角翹起來
    [8, 12, 18, 26, 34, 42].forEach((w, k) => {
      for (let i = 0; i < w; i++) { const x = cx - (w >> 1) + i, u = (i + 0.5) / w * 2 - 1, rib = i % 3 !== (w >> 1) % 3; dot(x, 50 + k, nailFlat(NAIL_STONE, (rib ? 4.6 : 1.8) - u * (rib ? 1.7 : 0.8) - (k < 2 ? 0.6 : 0))); }
    });
    for (let i = 0; i < 44; i++) dot(cx - 22 + i, 56, i % 4 === 1 ? NAIL_GOLD[i < 26 ? 5 : 3] : NAIL_GOLD[i < 26 ? 3 : 1]);   // 簷口的瓦當
    for (const s of [-1, 1]) for (const [dx, dy, c] of [[21, 55, 4], [22, 55, 3], [22, 54, 4], [23, 54, 3], [23, 53, 4], [24, 52, 5]]) dot(s < 0 ? cx - dx - 1 : cx + dx, dy, NAIL_GOLD[s < 0 ? c : c - 1]);
    rr(g, cx - 19, 57, 38, 1, NAIL_STONE[0]);
    for (let i = 0; i < 36; i++) dot(cx - 18 + i, 58, i % 4 < 2 ? NAIL_STONE[i < 20 ? 4 : 2] : NAIL_STONE[0]);   // 簷下的斗拱
    // 銅箍：左邊亮、右邊暗；fret 是一圈回紋
    const FRET = ['####.', '#..#.', '#.##.', '#....'];
    const band = (y, h, w, fret) => {
      for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) {
        const u = i / (w - 1), x = cx - (w >> 1) + i;
        let v = 2.6 + 1.4 * Math.exp(-Math.pow((u - 0.24) / 0.17, 2)) - Math.max(0, u - 0.5) * 2.4;
        if (k === 0) v += 0.9; else if (k === h - 1) v -= 1.5;
        else if (fret) v -= FRET[k - 1][i % 5] !== '#' ? 1.7 : 0;
        else v += i % 5 !== 2 ? -0.4 : k === (h >> 1) ? 1.6 : k === (h >> 1) + 1 ? -1.6 : -0.4;   // 鉚釘
        dot(x, y + k, nailFlat(NAIL_GOLD, v));
      }
    };
    band(59, 4, 34); band(107, 6, 34, true); band(142, 5, 32);
    // 簷角垂下來的鎖鏈和符牌
    for (const [x, n, d] of [[220, 15, 0], [261, 20, 1]]) {
      for (let k = 0; k < n; k++) { const m = k % 5, y = 57 + k; if (m < 2) dot(x, y, NAIL_GOLD[2 - d]); else { dot(x - 1, y, NAIL_GOLD[4 - d]); dot(x + 1, y, NAIL_GOLD[2 - d]); if (m !== 3) dot(x, y, NAIL_GOLD[3 - d]); } }
      const y = 57 + n;
      rr(g, x - 2, y, 5, 9, NAIL_GOLD[3 - d]); rr(g, x - 2, y, 5, 1, NAIL_GOLD[5 - d]); rr(g, x - 2, y, 1, 9, NAIL_GOLD[4 - d]); rr(g, x + 2, y + 1, 1, 8, NAIL_GOLD[1]); rr(g, x - 1, y + 8, 4, 1, NAIL_GOLD[1]);
      rr(g, x - 1, y + 2, 3, 5, '#3c0c08'); rr(g, x, y + 2, 1, 5, d ? '#b03a18' : '#d8501e'); dot(x - 1, y + 3, '#8a2410'); dot(x + 1, y + 5, '#8a2410');
      rr(g, x - 1, y + 9, 3, 4, '#7a1a10'); rr(g, x - 1, y + 9, 1, 3, '#b83a22'); dot(x + 1, y + 12, '#4a0e08'); dot(x, y + 13, '#4a0e08');
    }
    // 碑心：外框左上亮、右下暗，裡面往下凹
    rr(g, fx - 1, fy - 1, fw + 2, fh + 2, NAIL_GOLD[1]); rr(g, fx - 1, fy - 1, fw + 1, 1, NAIL_GOLD[4]); rr(g, fx - 1, fy - 1, 1, fh + 1, NAIL_GOLD[3]);
    rr(g, fx, fy, fw, fh, '#160c0d'); rr(g, fx, fy, fw, 2, '#080405'); rr(g, fx, fy, 1, fh, '#080405'); rr(g, fx + fw - 1, fy + 2, 1, fh - 2, '#3c1c12'); rr(g, fx + 1, fy + fh - 1, fw - 1, 1, '#4a2214');
    // 「地火」：刻進石頭再貼金。刻痕是斜的兩面，靠左上那一面背光、靠右下那一面受光；金箔舊了，有幾點磨掉的；旁邊的石頭映著一點紅光
    const cut = (rows, x0, y0) => {
      const on = (i, j) => !!rows[j] && rows[j][i] === '#';
      for (let j = -3; j < rows.length + 3; j++) for (let i = -3; i < 23; i++) {
        const x = x0 + i, y = y0 + j; if (x < fx || y < fy || x >= fx + fw || y >= fy + fh) continue;
        if (on(i, j)) {
          const f = j / rows.length, lit = on(i - 1, j) && on(i, j - 1) || !on(i + 1, j) && on(i - 1, j) || !on(i, j + 1) && on(i, j - 1);
          dot(x, y, R() < 0.05 ? '#b8742a' : lit ? mix('#fff0b4', '#ffd070', f) : mix('#e8a040', '#cc6e22', f)); continue;
        }
        if (on(i + 1, j) || on(i, j + 1)) dot(x, y, '#050203');
        else if (on(i - 1, j) || on(i, j - 1)) dot(x, y, '#6e2610');
        else { let d = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (on(i + a, j + b)) d = Math.min(d, Math.hypot(a, b)); if (d < 4 && (4 - d) * 4 > NAIL_BY[y & 3][x & 3]) dot(x, y, d < 2.3 ? '#34100a' : '#260e0b'); }
      }
    };
    cut(NAIL_DI, fx + 1, fy + 2); cut(NAIL_HUO, fx + 1, fy + 22);
    for (const [x, y, sx, sy] of [[fx, fy, 1, 1], [fx + fw - 1, fy, -1, 1], [fx, fy + fh - 1, 1, -1], [fx + fw - 1, fy + fh - 1, -1, -1]]) { dot(x, y, NAIL_GOLD[3]); dot(x + sx, y, NAIL_GOLD[2]); dot(x, y + sy, NAIL_GOLD[2]); }   // 四個角的銅角
    // 符籙：硃砂刻的，比碑心的字暗
    NAIL_FU.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { const x = cx - 8 + i, y = 114 + j; dot(x, y, (r[i - 1] !== '#' && r[i + 1] !== '#') || j % 7 === 3 ? '#e2621c' : '#ff9238'); if (r[i + 1] !== '#') dot(x + 1, y, '#120a0d'); } });
  };
  const nailBase = (g) => {
    const cx = NAIL.cx, dot = (x, y, c) => rr(g, x, y, 1, 1, c);
    // 石座往前落在地上的影子（避開地上那道本來就在發光的熔岩縫）
    for (let y = 158; y < 176; y++) { const k = (y - 158) / 18, hw = 27 + k * 7; g.save(); g.globalAlpha = 0.62 * (1 - k * 0.75); for (let x = R0(cx - hw); x < cx + hw; x++) if (!(y > 166 && y < 171 && x > 236 && x < 258) && (1 - k) * 20 * Math.min(1, (hw - Math.abs(x - cx)) / 5) > NAIL_BY[y & 3][x & 3]) dot(x, y, '#060203'); g.restore(); }
    // 地上的陣紋：外圈一道連著的光，裡圈一段一段的；back 先畫後半圈
    const ring = (back) => {
      for (const [rx, ry, n, on] of [[30.4, 6, 240, () => true], [27, 4.6, 200, (a) => a % 10 < 6]]) for (let a = 0; a < n; a++) {
        const th = a / n * Math.PI * 2, s = Math.sin(th); if ((s < 0) !== back || !on(a)) continue;
        dot(cx - 0.5 + Math.cos(th) * rx, 158 + s * ry, back ? (rx > 29 ? '#c2521a' : '#7a2a10') : rx > 29 ? (a % 30 < 4 ? '#fff0a8' : '#ff9a3c') : '#c2521a');
      }
    };
    ring(true);
    // 蓮瓣：繞著石座一圈，越靠兩邊越窄；up 仰蓮（往上開）、否則覆蓮。每一瓣瓣尖受光、中間微微凹、兩瓣之間一道暗縫
    const petals = (y0, h, r0, r1, n, up) => {
      for (let k = 0; k < h; k++) {
        const f = k / (h - 1), r = r0 + (r1 - r0) * f, fromTip = up ? k : h - 1 - k, ph = (x) => (Math.asin(Math.max(-1, Math.min(1, x / r))) / Math.PI + 0.5) * n;
        for (let i = -Math.floor(r); i <= Math.floor(r); i++) {
          const a = ph(i), c = a - Math.floor(a), seam = Math.floor(a) !== Math.floor(ph(i + 1)) || (fromTip === 0 && Math.abs(c - 0.5) > 0.26);
          dot(cx - 0.5 + i, y0 + k, nailFlat(NAIL_STONE, seam ? 0 : 3.6 - i / r * 1.7 + (fromTip === 0 ? 1.5 : fromTip === 1 && Math.abs(c - 0.5) > 0.2 ? 0.9 : 0) - (fromTip > 1 ? 0.8 : 0) - (c > 0.6 ? 0.6 : 0)));
        }
      }
    };
    const slab = (y, w, v) => { for (let i = 0; i < w; i++) dot(cx - (w >> 1) + i, y, nailTone(NAIL_STONE, v - i / w * 2.4, cx + i, y)); };
    slab(150, 38, 5.8); slab(151, 38, 2.6);
    for (let y = 152; y < 156; y++) slab(y, 32, 0.4); petals(152, 4, 20, 17, 7, true);
    for (let i = 0; i < 34; i++) dot(cx - 17 + i, 156, NAIL_GOLD[i < 4 ? 3 : i < 13 ? 4 : i < 22 ? 2 : 1]);
    for (let y = 157; y < 162; y++) slab(y, 36 + (y - 157) * 2, 0.4); petals(157, 5, 19, 24, 9, false);
    rr(g, cx - 25, 162, 50, 1, NAIL_STONE[0]);
    for (let i = 0; i < 46; i++) if (Math.abs(i - 22.5) < 17 || i % 2) dot(cx - 23 + i, 162, Math.abs(i - 22.5) < 12 ? '#ff8a34' : '#a83c14');   // 座底透出來的火光
    // 柱腳插進石座的地方壓一道暗影
    g.save(); g.globalAlpha = 0.55; rr(g, cx - 14, 149, 28, 1, '#050203'); g.globalAlpha = 0.28; rr(g, cx - 14, 148, 28, 1, '#050203'); g.restore();
    ring(false);
  };
  let nailC = null;
  const nailSrc = () => {
    if (!nailC) { nailC = { shaft: PX.canvas(320, 180), base: PX.canvas(320, 180) }; nailShaft(nailC.shaft.getContext('2d')); nailBase(nailC.base.getContext('2d')); }
    return nailC;
  };
  const firePillar = (g) => { const s = nailSrc(); g.drawImage(s.shaft, 0, 0, 320, NAIL.foot, 0, 0, 320, NAIL.foot); g.drawImage(s.base, 0, 0); };

  // v173（2026-12-21 作者問「明明有一個地火相關的劇情背景，但演出沒有使用到」）：祕境裡的熔岩深淵（q5，熔岩石魔待的那一層）也畫這根石柱，
  //   站在石魔身後（打倒石魔、插鎮脈釘那一段是在祕境裡播的，客棧的演出在祕境裡不會開）
  //   ・石魔還沒倒下：石柱歪向左邊、半截被頂出地面，柱腳的縫冒淡青色的氣（nd-5-3「整天靠著一根石柱不動」、nd-5-4「歪向一邊，有半截已經被頂出了地面」）
  //   ・插釘那一段（nd-5-4、青苗那一版）播到「石柱一寸一寸地沉回地裡」：石柱慢慢推正、沉回去，青氣停掉
  //   ・之後一直是插好的樣子，跟客棧演出用的 lava 場景同一張；血手廚魔在熔岩深淵那段的圖（Scene30）也照這樣畫
  // v173c：石山上兩道熔岩的流動（路線是 art-04 q5 記下的 Explore.q5fall）：亮紋和暗紋一段一段往下走，流進河裡的地方一閃一閃、濺起火星
  const lavaFlow = (g, t, F = Explore.q5fall) => {
    if (!F) return;
    g.save();
    try {
      for (const lx of F.xs) {
        for (let y = F.y0[lx]; y < F.y1; y++) {
          const x = F.x(lx, y), w = F.w(lx, y), v = Math.sin(y * 0.55 - t * 5 + lx) + 0.5 * Math.sin(y * 0.23 - t * 3.1);
          if (v > 0.45) { g.globalAlpha = Math.min(0.85, (v - 0.45) * 1.1); rr(g, x + (w > 3 ? 1 : 0), y, Math.max(1, w - (w > 3 ? 2 : 0)), 1, '#fff2b0'); }
          else if (v < -0.7 && w >= 3) { g.globalAlpha = Math.min(0.5, (-v - 0.7) * 0.9); rr(g, x + 1, y, w - 2, 1, '#8a2206'); }
        }
        const bx = F.x(lx, F.y1 - 1);
        g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 9 + lx); rr(g, bx - 2, 121, 10, 2, '#fff6c0');
        for (let i = 0; i < 4; i++) {   // 濺起來的火星
          const ph = (t * 1.3 + i * 0.27 + lx * 0.1) % 1, dx = (i - 1.5) * 5 * ph;
          g.globalAlpha = 1 - ph; rr(g, bx + 3 + Math.round(dx), 120 - Math.round(Math.sin(ph * Math.PI) * 7), 1, 1, i % 2 ? '#ffd060' : '#fff0a0');
        }
      }
    } finally { g.restore(); }
  };
  // v195look（作者 2026-12-23「先不顯示地火那一張，打敗以後感覺人物往另一個地方看去，換成地火那一張」）：
  //   石柱在深淵的另一頭，跟石魔站的地方不是同一張圖。鏡頭怎麼轉寫在上面的 Nail212（六根鎮脈釘共用）。
  //   另一頭的圖用同一套畫法換亂數重畫再左右翻過來，接縫那裡有一根黑曜石柱擋在鏡頭前面。
  let far = null, edge = null;
  // 另一頭的背景（沒有石柱），記住它自己那兩道熔岩的路線
  const farSide = () => {
    if (far) return far;
    const F0 = (Explore.bgFor('q5'), Explore.q5fall), c = PX.canvas(320, 180), g = c.getContext('2d');
    try { FLOOR_ART.q5(g, exRand('q5far'), { far: true }); far = { c, F: Explore.q5fall }; } finally { Explore.q5fall = F0; }
    return far;
  };
  const drawFar = (g, t, s = 1) => {
    const f = farSide();
    g.save();
    try { g.translate(320, 0); g.scale(-1, 1); g.drawImage(f.c, 0, 0); if (t != null) lavaFlow(g, t, f.F); } finally { g.restore(); }
    if (t == null) firePillar(g); else pillarDraw(g, t, s);
  };
  // 接縫的黑曜石柱：中間暗，兩邊被熔岩照亮一條，越靠近河面越亮
  const seam = () => {
    if (edge) return edge;
    edge = PX.canvas(56, 180); const g = edge.getContext('2d'), n = (y, s) => Math.sin(y * 0.19 + s) * 2.6 + Math.sin(y * 0.47 + s * 2) * 1.6;
    for (let y = 0; y < 180; y++) {
      const wide = 18 + Math.pow(Math.abs(y - 84) / 96, 2) * 8, a = R0(28 - wide + n(y, 1)), b = R0(28 + wide + n(y, 4)), hot = Math.max(0, 1 - Math.abs(y - 128) / 46);
      rr(g, a, y, b - a, 1, '#140807');
      for (let x = a + 5; x < b - 4; x += 9) rr(g, x + R0(n(y, x) * 0.4), y, 1, 1, '#2a120d');   // 一根一根的稜線
      rr(g, a, y, 2, 1, hot > 0.5 ? '#c8501c' : hot > 0.15 ? '#7e2c14' : '#3c160e'); rr(g, b - 2, y, 2, 1, hot > 0.5 ? '#c8501c' : hot > 0.15 ? '#7e2c14' : '#3c160e');
      if (hot > 0.75) { rr(g, a, y, 1, 1, '#ffa040'); rr(g, b - 1, y, 1, 1, '#ffa040'); }
    }
    return edge;
  };
  Village141.live.lava = { back: (g, t) => drawFar(g, t) };   // v246：劇情演到這裡，熔岩照樣往下流
  Nail212.add('q5', { boss: 'lavagolem', look: /往深淵的另一頭看去|底下的地火慢慢靜了下來|地火燒得又穩又白/, sink: /石柱一寸一寸地沉回地裡/, push: /你一走近，手心就燙|倒下來就麻煩了/, to: 208, haul: 4, thud: true, far: drawFar, near: (g, t) => { lavaFlow(g, t); End249.heap(g, 'q5', t); }, seam, still: true });   // v249：石魔碎掉以後的那一大堆石頭，鏡頭轉過去的時候跟著背景走
  const pillarDraw = (g, t, s) => {
    const src = nailSrc();
    if (s >= 1) {   // 插好了：碑心的字一明一暗
      firePillar(g);
      g.save();
      try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.13 + 0.13 * Math.sin(t * 2.2); g.drawImage(src.shaft, ...NAIL.face, ...NAIL.face); } finally { g.restore(); }
      return;
    }
    // 歪著：越高的地方往左偏越多，柱腳不動；平常埋在地裡的那一截被頂了出來
    const lift = Math.round(18 * (1 - s)), tilt = -15 * (1 - s);
    for (let dy = NAIL.top - lift; dy < NAIL.foot; dy++) g.drawImage(src.shaft, 210, dy + lift, 62, 1, 210 + Math.round(tilt * (NAIL.foot - dy) / 100), dy, 62, 1);
    g.drawImage(src.base, 0, 0);
    // 柱腳的縫冒出來的淡青色的氣
    const a = 1 - s;
    g.save();
    try {
      g.globalAlpha = 0.7 * a; rr(g, 227, 150, 28, 1, '#8ff0e0');
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.55 + i / 7) % 1, x = 229 + ((i * 9) % 24) + Math.round(Math.sin(t * 2 + i) * 2), y = 150 - Math.round(ph * 34);
        g.globalAlpha = (1 - ph) * 0.65 * a; rr(g, x, y, 1, 2, '#a8fff0');
      }
    } finally { g.restore(); }
  };

  // ---------- 十八、偃師地宮的大門（v184）----------
  //   在後山礦坑最深處的岩洞裡，整面石牆中間一座方正的大門。
  //   壞的：左邊那扇銅門歪掛在門軸上，右邊那扇倒在地上、留著一個肩膀的印子，門洞裡黑漆漆的，水一直往裡面流
  //   修好的（mech_gate2）：換上虎牢關的城門（紅木板、鐵條、門釘、銅環），門縫透出燈光，舊銅門靠在牆邊
  const mechGate = (fixed) => (g, R) => {
    const B = P(), X0 = 108, X1 = 212, TOP = 40, BOT = 134, MID = 160, fat = true;
    const lamp = [41, 62, 62, 0.8], warm = B.pool(fixed ? [lamp, [160, 116, 74, 0.6]] : [lamp]), cool = B.pool(fixed ? [[88, 120, 40, 0.8], [232, 120, 40, 0.8]] : [[160, 100, 60, 0.3]]), dim = (x, y) => -0.13 - Math.pow(Math.abs(x - 160) / 130, 2) * 0.14 - (y < 34 ? (34 - y) * 0.006 : 0);
    // 切得很整齊的大石塊牆，兩邊收進岩洞裡；門楣是雷紋銅板，門柱是箍著靈紋的銅柱，上面三個齒輪嵌在圓槽裡
    B.hewnWall(g, 24, 0, 298, 136, { seed: 41, bw: 30, bh: 14, tone: dim, warm, cool, moss: 0.4 });
    B.gearWell(g, [[MID, 24, 20], [MID - 27, 27, 12], [MID + 27, 27, 12]], { seed: 3, tone: () => -0.06 });
    B.shadow(g, MID, TOP - 1, 74, 4, 0.5); B.bronzeBand(g, X0 - 18, X1 + 18, TOP - 11, { seed: 5, warm, cool });
    B.gear(g, MID, 24, 15, '#a67c3e', { teeth: 14, spokes: 5, fat }); B.gear(g, MID - 27, 27, 8, '#8a6632', { fat }); B.gear(g, MID + 27, 27, 8, '#8a6632', { fat });
    for (const x of [X0 - 15, X1]) B.mechPost(g, x, TOP, BOT + 2, 15, { seed: x, ring: 30, warm, cool });
    if (!fixed) {
      B.mechPassage(g, X0, TOP, X1, BOT, MID, 92);
      B.gear(g, X0 + 20, 78, 11, '#4e3c24', { shadow: false, fat }); B.gear(g, X1 - 22, 66, 8, '#443420', { shadow: false, fat });
      B.ditherGlow(g, MID, 92, 30, '#58d8e0', 0.36);
    } else {
      // 虎牢關的紅漆城門；門楣底下是剛鑿高的三寸，石頭還是新的；門縫、門底透出燈光
      const glow = B.pool([[MID, 104, 44, 0.62]]); B.redLeaf(g, X0, TOP, MID - 1, BOT, 0, { glow }); B.redLeaf(g, MID + 1, TOP, X1, BOT, 1, { glow });
      for (let x = X0; x < X1; x++) for (let y = TOP; y < TOP + 3; y++) rr(g, x, y, 1, 1, (x - X0) % 5 < 2 && y < TOP + 2 ? '#c4b8a0' : y === TOP + 2 ? '#4a4238' : '#8a806e');
      B.ditherGlow(g, MID, 96, 34, '#ffd080', 0.3); rr(g, MID - 1, TOP + 3, 2, BOT - TOP - 3, '#ffe2a0'); rr(g, MID - 1, TOP + 3, 1, BOT - TOP - 3, '#fff6d8'); rr(g, X0 + 2, BOT - 1, X1 - X0 - 4, 1, '#ffd890');
    }
    // 石板地，門口一道石檻
    B.sinkFloor(g, BOT, { hz: 52, tw: 44, th: 0.13, seed: 17, moss: 0.36, wet: fixed ? 0 : 0.34, warm: B.pool(fixed ? [[41, 150, 60, 0.4], [160, 138, 84, 0.72]] : [[41, 150, 60, 0.5]]), cool: B.pool(fixed ? [[88, 146, 34, 0.7], [232, 146, 34, 0.7]] : [[160, 138, 60, 0.4]]), tone: (x, y) => -0.02 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.14 });
    B.kerbStone(g, BOT - 1, 6, { seed: 4, bw: 26, moss: 0.3, inside: (x) => x > X0 - 24 && x < X1 + 24 });
    // 岩洞：前面一圈岩壁和鐘乳石；左邊礦坑的木架掛一盞燈
    B.cavern(g, { pal: ['#0e0a0a', '#1a1412', '#2a201a', '#3c2e24', '#523e2e', '#6e543c'], seed: 23, top: 11, side: 40, stal: 26, floor: 136, cw: 15, ch: 19 });
    B.mineFrame(g, 41, 42, 42, 143, { seed: 6, over: 12, warm: B.pool([[41, 62, 46, 0.9]]) }); B.chain(g, 41, 46, 54, '#6a5842'); B.lantern(g, 41, 52, '#e8a040', true); B.ditherGlow(g, 41, 62, 44, '#ffb458', 0.3);
    for (const [x, y, w, h] of [[4, 146, 22, 13], [306, 148, 26, 15], [20, 150, 10, 6]]) B.boulder(g, x, y, w, h, '#5a4636', { seed: x + 3 });
    for (const x of [88, 232]) B.palaceLamp(g, x, 144, fixed);   // 門兩邊的石燈：修好以後才亮
    if (!fixed) {
      // 左邊那扇銅門：上面的門軸還掛著，下面往外歪
      const lx = (y) => { const k = (y - TOP) / (BOT - TOP); return [X0 - 4 - k * 14, 36 + k * 4]; }; for (let y = TOP + 6; y < BOT + 9; y++) { const [a, w] = lx(y); g.save(); g.globalAlpha = 0.45; rr(g, R0(a + w), y, 5, 1, '#060404'); g.restore(); }
      B.bronzeLeaf(g, X0 - 22, TOP + 2, X0 + 40, BOT + 6, (x, y) => { const [a, w] = lx(y), u = (x + 0.5 - a) / w, v = (y - TOP - 2) / 98; return u >= 0 && u < 1 && v >= 0 && v < 1 ? [u, v] : null; }, { seed: 5, side: 1, W: 38, L: 96, warm: B.pool([lamp]), cool });
      rr(g, X0 - 7, TOP + 1, 10, 6, '#22262c'); rr(g, X0 - 7, TOP + 1, 10, 1, '#87909c'); rr(g, X0 - 5, TOP + 3, 2, 2, '#ccd6e0');
      // 倒在地上的那扇：斜躺著，中間凹下去一個肩膀的印子，旁邊兩道羽毛刮的細痕
      const fl = (y) => [222 + (y - 145) * 0.9, 76 + (y - 145) * 0.9]; B.shadow(g, 274, 171, 50, 4, 0.6); for (let y = 168; y < 172; y++) { const [a, w] = fl(167); for (let x = R0(a); x < Math.min(320, a + w); x++) rr(g, x, y, 1, 1, y === 171 ? '#120a06' : B.pick(B.BRZ, 0.32 - (y - 168) * 0.08 + ((x % 9) < 1 ? -0.1 : 0), x, y)); }
      B.bronzeLeaf(g, 220, 145, 320, 168, (x, y) => { const [a, w] = fl(y), v = (x + 0.5 - a) / w, u = (y - 145) / 23; return v >= 0 && v < 1 && u >= 0 && u < 1 ? [u, v] : null; }, { seed: 8, side: 1, W: 23, L: 80, dent: [0.5, 0.62, 0.42, 0.17, 7], verd: 0.44 });
      for (const [a, b, c, d] of [[286, 149, 300, 154], [287, 152, 302, 158]]) { BGX.line(g, a, b + 1, c, d + 1, '#2a1a0c', 1); BGX.line(g, a, b, c, d, '#ffe4a0', 1); }
      // 水：從右邊岩壁滲下來，沿著地面流進門裡
      for (let y = 84; y < 145; y++) { const x = 290 + R0(Math.sin(y * 0.4) + Math.sin(y * 0.13) * 1.6); rr(g, x, y, 2, 1, B.hash(1, y, 7) > 0.3 ? '#4c8a9c' : '#24505e'); if (B.hash(2, y, 7) > 0.6) rr(g, x, y, 1, 1, '#c8f0f4'); }
      for (let i = 0; i < 120; i++) { const k = i / 120, x = R0(288 - k * 120), y = R0(143 - Math.sin(k * 3.1) * 1.4 - k * 4), w = 2 + R0(Math.sin(k * 9) + 1); rr(g, x, y - 1, 1, w + 2, '#16303a'); rr(g, x, y, 1, w, '#2c5e70'); if (B.hash(i, 3, 5) > 0.5) rr(g, x, y, 2, 1, '#8cd4e0'); }
      ell(g, 172, 138, 28, 3, '#16303a'); ell(g, 172, 138, 26, 2, '#2c5e70'); for (let i = 0; i < 12; i++) rr(g, 150 + R0(R() * 42), 136 + R0(R() * 3), 3 + R0(R() * 6), 1, i % 3 ? '#5aa0b4' : '#b0ecf4');
      // 散在地上的銅片、碎石
      for (let i = 0; i < 22; i++) { const x = 92 + R0(R() * 126), y = 146 + R0(R() * 28), c = i % 2 ? B.BRZ : ['#1c1712', '#342c24', '#544a3e', '#786c5a', '#a09280', '#c8bca8']; rr(g, x, y + 2, 4, 1, 'rgba(0,0,0,0.4)'); rr(g, x, y, 3, 2, c[3]); rr(g, x, y, 2, 1, c[5]); rr(g, x + 2, y + 1, 1, 1, c[1]); }
      B.leanGear(g, 131, 158, 6, '#8a6632', { teeth: 9 });
    } else {
      // 舊的銅門擦乾淨了，靠在右邊的牆上
      const lx = (y) => 254 + (146 - y) * 0.12; B.shadow(g, 274, 147, 24, 4, 0.62); for (let y = 66; y < 147; y++) { g.save(); g.globalAlpha = 0.45; rr(g, R0(lx(y) + 33), y, 5, 1, '#060404'); g.restore(); rr(g, R0(lx(y) + 32), y, 2, 1, '#3a2814'); }
      B.bronzeLeaf(g, 252, 62, 300, 146, (x, y) => { const u = (x + 0.5 - lx(y)) / 33, v = (y - 62) / 84; return u >= 0 && u < 1 && v >= 0 && v < 1 ? [u, v] : null; }, { seed: 8, side: 0, W: 33, L: 84, dent: [0.56, 0.46, 0.3, 0.13, 7], verd: 0.12, warm: B.pool([[232, 110, 60, 0.3]]), tone: () => 0.06 });
      for (const [a, b, c, d] of [[270, 78, 273, 92], [274, 77, 277, 91]]) { BGX.line(g, a + 1, b, c + 1, d, '#2a1a0c', 1); BGX.line(g, a, b, c, d, '#ffe4a0', 1); }
    }
  };

  const ADD = [
    ['xian_well', '地窖的仙脈井', xianWell], ['yamen', '縣衙公堂', yamen], ['ye_home', '橋頭葉家', yeHome], ['moyu_hut', '山腳的舊屋', moyuHut],
    ['creek_boat', '桃溪上', creekBoat], ['arch_bridge', '三孔橋', archBridge], ['knoll', '鎮外的小土坡', knoll], ['tianque', '雲海天闕', tianque], ['leige', '九霄雷閣', dungeon('yq2')],
    ['qingya', '青崖觀', qingya], ['shanmen', '山門', shanmen], ['pawnshop', '當鋪', pawnshop], ['stele', '溪邊的界碑', stele],
    ['cottage', '收鏢的人家', cottage], ['rock_road', '山路', rockRoad], ['glade', '後山的林間空地', glade], ['lava', '熔岩深淵', (g) => drawFar(g)], ['sword_cliff', '劍心崖', dungeon('j3')],
    ['mech_gate', '偃師地宮的大門', mechGate(false)], ['mech_gate2', '偃師地宮的大門', mechGate(true)],
  ];
  for (const [id, name, fn] of ADD) { Village141.paint(id, name, fn); Stage140.MAP[id] = id === 'arch_bridge' ? { deck: true } : 1; }   // v236：站在橋面上的，走出去也沿著橋面
  // 山腳舊屋石頭上的東西（畫好留著，日夜、積雪、少了鞋子各一張）；flip＝整張背景左右反過來的 moyu_snow（art-09）
  const giftPic = {};
  Village141.gifts = 1;
  Village141.drawGifts = (g, snow, flip) => {
    const n = Village141.gifts, m = Stage140.S.min != null ? Stage140.S.min : typeof Sim !== 'undefined' && Number.isFinite(Sim.t) ? Sim.t : 720, day = m < 1110 && m >= 330, k = [n, day, !!snow].join(); if (!n) return;
    let c = giftPic[k]; if (!c) { c = giftPic[k] = document.createElement('canvas'); c.width = 320; c.height = 180; hutGifts(c.getContext('2d'), day, snow ? P().snowPal(day) : null, n); }
    g.save(); if (flip) { g.translate(320, 0); g.scale(-1, 1); } g.drawImage(c, 0, 0); g.restore();
  };
  Village141.live.moyu_hut = { back(g) { Village141.drawGifts(g, Village141.look(Village141.season()).snow); } };
  // v201：望更樓木架上的小鐘。鍾晚下來客棧的時候沒有帶走，陪她回去那一夜，她爬上去取下來（手上拿出小鐘）以後就不見了
  let took = null;
  Village141.live.tianque = { back(g, t) {
    const d = UI.dlg, L = (d && d.lines) || [], at = L.findIndex((q) => /掛在木架上的那口小鐘取下來/.test((q && q[1]) || ''));
    if (at >= 0 && (d.i > at || (d.i === at && Stage140.S.props.some((m) => m.k === 'zbell')))) took = d;
    if (d && took === d) return;
    rr(g, 274, 37, 1, 3, '#d8382e'); Stage140.prop(g, 'zbell', 274 + R0(Math.sin(t * 1.1) * 0.8), 40, t);   // 跟她手上拿的是同一口，一樣大
  } };
  // v198：臘月的樣子（主線結局用）：樹和草的頂端積雪，地面大半白了。y0 是地面開始的高度，石碑、水面不蓋雪
  const snowOver = (g, day, y0) => {
    const im = g.getImageData(0, 0, 320, 180), d = im.data, src = new Uint8ClampedArray(d), W = day ? [240, 246, 252] : [128, 144, 178];
    const green = (x, y) => { if (y < 0) return false; const i = (y * 320 + x) * 4; return src[i + 1] > src[i] + 3 && src[i + 1] > src[i + 2] + 3; };
    const mix = (i, k) => { for (let c = 0; c < 3; c++) d[i + c] = src[i + c] * (1 - k) + W[c] * k; };
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
      const i = (y * 320 + x) * 4, n = P().hash(x, y, 5);
      if (y >= y0) { if (src[i] > src[i + 2] + 4 || green(x, y)) mix(i, (y < y0 + 3 ? 0.5 : 0.74) + n * 0.16); } else if (green(x, y)) { const up = [1, 2, 3].findIndex((k) => !green(x, y - k)); mix(i, up >= 0 && n > up * 0.24 ? 0.92 : n > 0.62 ? 0.5 : 0.18); }
    }
    g.putImageData(im, 0, 0);
  };
  Village141.paint('stele_snow', '溪邊的界碑', (g, R, day) => stele(g, exRand('stele'), day, { season: 3, snow: 1 })); Stage140.MAP.stele_snow = 1;
  Village141.paint('creek_snow', '桃溪上', (g, R, day) => creekBoat(g, exRand('creek_boat'), day, { season: 3, snow: 1 })); Stage140.MAP.creek_snow = 1;
  Village141.paint('dock_snow', '桃溪碼頭', (g, R, day) => Village141.art.dock(g, R, day, { snow: 1 })); Stage140.MAP.dock_snow = 1;
  Village141.paint('rift_slope', '後山的山腰', riftSlope); Stage140.MAP.rift_slope = 1;   // 山壁在右邊：裂痕開在那裡

  // 站位：大多跟 v156away 一樣，地面在 y 150～170；小船、三孔橋、土坡另外寫
  const BASE = {
    edgeL: { x: -16, y: 160 }, edgeR: { x: 336, y: 160 },
    mid: { x: 160, y: 158 }, midL: { x: 144, y: 160 }, midR: { x: 176, y: 160 }, near: { x: 160, y: 168 }, front: { x: 160, y: 168 },
    L1: { x: 118, y: 158 }, L2: { x: 100, y: 152 }, L3: { x: 102, y: 166 }, L4: { x: 84, y: 160 },
    R1: { x: 202, y: 158 }, R2: { x: 220, y: 152 }, R3: { x: 218, y: 166 }, R4: { x: 236, y: 160 },
  };
  const at = (o) => Object.assign({}, BASE, { door: { x: -16, y: 160 } }, o);
  const row = (y, o) => Object.assign({}, BASE, {
    door: { x: -16, y }, edgeL: { x: -16, y }, edgeR: { x: 336, y }, mid: { x: 160, y }, midL: { x: 144, y }, midR: { x: 176, y }, near: { x: 160, y }, front: { x: 160, y },
    L1: { x: 128, y }, L2: { x: 112, y }, L3: { x: 96, y }, L4: { x: 80, y }, R1: { x: 192, y }, R2: { x: 208, y }, R3: { x: 224, y }, R4: { x: 240, y },
  }, o);
  const S = Stage140.SPOT;
  S.xian_well = at({ stairs: { x: 88, y: 143 }, well: { x: 160, y: 166 }, wellL: { x: 118, y: 156 }, wellR: { x: 202, y: 156 }, niche: { x: 108, y: 146 }, stone: { x: 270, y: 146 } });
  S.yamen = at({ kneelL: { x: 138, y: 162 }, kneelR: { x: 184, y: 162 }, sideL: { x: 96, y: 156 }, sideR: { x: 226, y: 156 } });
  S.ye_home = at({ gate: { x: 124, y: 138 }, tree: { x: 190, y: 156 }, house: { x: 251, y: 134 } });
  S.moyu_hut = at({ stone: { x: 146, y: 162 }, hut: { x: 222, y: 142 }, back: { x: 290, y: 150 } });
  S.creek_boat = row(152, { door: { x: 336, y: 152 }, stern: { x: 150, y: 152 }, bow: { x: 206, y: 151 }, mid: { x: 176, y: 152 }, midL: { x: 160, y: 152 }, midR: { x: 192, y: 152 } });
  S.arch_bridge = row(124);
  S.knoll = row(146, { door: { x: -16, y: 160 }, top: { x: 180, y: 142 }, rug: { x: 186, y: 145 }, rugL: { x: 178, y: 145 }, rugR: { x: 196, y: 145 } });
  S.tianque = at({ rail: { x: 160, y: 146 }, tower: { x: 250, y: 152 } });
  S.leige = at({ table: { x: 160, y: 152 } });
  S.qingya = at({ burner: { x: 132, y: 162 }, gate: { x: 256, y: 146 }, pine: { x: 60, y: 156 } });
  S.shanmen = at({ step: { x: 160, y: 152 }, steps: { x: 160, y: 146 } });
  S.pawnshop = at({ door: { x: -16, y: 162 }, window: { x: 168, y: 160 }, wait: { x: 120, y: 164 } });
  S.stele = at({ stele: { x: 164, y: 160 }, face: { x: 146, y: 158 } });
  S.cottage = at({ gate: { x: 160, y: 134 }, gateF: { x: 160, y: 146 } });
  S.stele_snow = S.stele; S.rift_slope = at({}); S.creek_snow = S.creek_boat; S.dock_snow = S.mk_dock;
  S.rock_road = at({ door: { x: 336, y: 160 }, box: { x: 112, y: 156 }, flag: { x: 178, y: 158 } });
  S.glade = at({ clearing: { x: 160, y: 160 } });
  S.lava = at({ pillar: { x: 222, y: 160 } });
  S.sword_cliff = at({});
  S.mech_gate = S.mech_gate2 = at({ door: { x: -16, y: 160 }, sill: { x: 160, y: 142 }, sillL: { x: 140, y: 146 }, sillR: { x: 182, y: 146 } });
})();

// ===== [v157camel] 劇情演出裡的駱駝（艾山的駝隊） =====
// 用途：2026-12-19 使用者要求「艾山劇情說駝隊來了，畫面上卻只有艾山一個人，希望加上駝隊的幾個人和一兩隻駱駝」
//  ・演出表的臨時人物外觀寫 { beast157: 'camel', rug, rug2 } 就畫成駱駝（art-07 的 v140stage 畫人那一層看到 beast157 就交給 Beast157.draw）
//  ・腳下的點就是人物的 (x, y)；朝右畫，face 是 -1（朝左）時左右翻過來；走路時四條腿輪流動，站著時偶爾低頭、甩尾巴
//  ・駝峰上搭一條毯子（rug 主色、rug2 條紋），脖子下掛一顆銅鈴
const Beast157 = {
  CAMEL: { body: '#c8a064', shade: '#a07c48', dark: '#6a4a28', hoof: '#4a3420', eye: '#1a1210', bell: '#e8c040' },
  draw(g, e) {
    if (!e || !e.look || !e.look.beast157) return false;
    if (e.look.beast157 !== 'camel') return Beast157.more(g, e);   // v198：赤兔、白鶴、白狼（這支檔案最後面的 v198bg）
    const C = Beast157.CAMEL, L = e.look, R = Math.round;
    const x = R(e.x), y = R(e.y), now = typeof ANIM !== 'undefined' ? ANIM.t : Date.now() / 1000;
    const walk = !!(e.path && e.path.length), ph = (e.phase || 0) + now;
    const p = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    g.save();
    try {
      if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 11, y - 1, 22, 2);
      if (e.face === -1) { g.translate(x * 2, 0); g.scale(-1, 1); }
      // 四條腿：走路時前後兩對輪流邁步
      const st = walk ? (Math.floor(ph * 6) % 2 ? 1 : -1) : 0;
      const leg = (lx, d) => { p(C.shade, lx + d, y - 8, 1, 4); p(C.body, lx + d * 2, y - 4, 1, 3); p(C.hoof, lx + d * 2 - 1, y - 1, 2, 1); };
      leg(x - 7, st); leg(x - 5, -st); leg(x + 5, -st); leg(x + 7, st);
      // 身體、肚子
      p(C.body, x - 9, y - 14, 18, 6); p(C.body, x - 8, y - 15, 16, 1);
      p(C.shade, x - 9, y - 9, 18, 1); p(C.shade, x - 9, y - 13, 1, 4);
      // 駝峰和毯子
      p(C.body, x - 5, y - 18, 8, 3); p(C.body, x - 4, y - 19, 6, 1);
      p(L.rug || '#b84030', x - 6, y - 16, 10, 4); p(L.rug2 || '#f0c040', x - 6, y - 14, 10, 1);
      p(L.rug2 || '#f0c040', x - 6, y - 12, 1, 1); p(L.rug2 || '#f0c040', x - 3, y - 12, 1, 1); p(L.rug2 || '#f0c040', x, y - 12, 1, 1); p(L.rug2 || '#f0c040', x + 3, y - 12, 1, 1);
      // 尾巴：站著時偶爾甩一下
      const sw = !walk && (ph % 5) < 0.5 ? -1 : 0;
      p(C.dark, x - 10 + sw, y - 13, 1, 3); p(C.dark, x - 11 + sw, y - 10, 1, 1);
      // 脖子和頭：站著時偶爾低頭
      const dn = !walk && (ph % 9) > 7.2 ? 3 : 0;
      p(C.body, x + 8, y - 15 + dn, 2, 4); p(C.body, x + 9, y - 18 + dn, 2, 4); p(C.body, x + 10, y - 21 + dn, 2, 4);
      p(C.shade, x + 8, y - 12 + dn, 1, 1);
      p(C.body, x + 10, y - 23 + dn, 5, 3); p(C.shade, x + 14, y - 21 + dn, 1, 1); p(C.dark, x + 15, y - 22 + dn, 1, 1);
      p(C.eye, x + 12, y - 22 + dn); p(C.dark, x + 10, y - 24 + dn);
      // 銅鈴
      p(C.dark, x + 9, y - 13 + dn); p(C.bell, x + 8, y - 12 + dn, 3, 2); p('#fff4b0', x + 8, y - 12 + dn);
    } finally { g.restore(); }
    return true;
  },
};
if (typeof window !== 'undefined') window.Beast157 = Beast157;

// ===== [v159actor] 夜探畫面上站出對話裡的人：救出來的夥伴、事件裡的路人；說要回客棧就真的往主角這邊跑出畫面 =====
// 用途：作者 2026-12-20「姜鐵兒、玄塵、墨羽這種打王後遇到的夥伴，打完後人物要出現在畫面內，跑回客棧時要真的往主角方向跑然後離開」
//  ・夜探畫面有對話、而且沒在打的時候：對話裡說話的人（不在隊伍裡的夥伴、有長相的劇情人物、Talk159 給了樣子的路人）站在右邊，面向隊伍
//  ・旁白寫到他跑走、走了、往哪裡去了：他轉身往左，從隊伍前面經過，跑出畫面。走的是不是他看 leavers：
//    「你們往夜市深處走去」「小狐狸跑出去十幾步」走的是別人，他不動
//  ・2026-12-27（作者：「NPC 人跑掉以後又回到原位講話」）：走之前先看這段對話後面他還有沒有話要說。還有話的人不離場；
//    旁白寫他去拿東西再回來（抱回、跑回來……）的，往右跑出去再自己跑回來（mode：away 出去、back 回來）
//  ・對話結束：剛加入客棧、還沒走的夥伴自己走回去（一樣往左出畫面）；路人淡掉
//  ・畫在 Explore.draw 的 v159actor 這一層（頭目殺招特效那一層的裡面，特效會蓋在人物上面）
//  ・v224（作者 2026-12-28「先畫上赤兔」）：跟著隊伍來的牲口（pet）。旁白寫到牠，就照 PET 那張表走動；對話結束往左走回隊伍後面、出畫面
//  ・v225（作者 2026-12-28「把天邊那道白線也畫上」）：烽火台那一趟，東邊荒原盡頭的天上有一道很細的白線（PET 的 sky；畫在背景那一層，見 LIVE.h2）。
//    走到牆垛前面就慢慢看得到，赤兔叫了以後亮一下、又暗下去，對話結束淡掉。就是後來「東邊的天上裂開一道細細的白光」（g4rift）還很細的時候
const Act159 = {
  list: [], wait: [], side: [], foe: null, dlg: null, at: -1, last: 0,
  // [旁白, 誰]：旁白寫到他們已經在別的地方，站在這裡的就淡掉
  GONE: [[/^街上的燈一盞一盞熄掉/, /^(老捕快|獵戶|糖伯)$/]],
  // [旁白, 首領]：還沒要打，先走出來露個面（畫在頭目的位置），這段對話結束就收起來
  FOE: [[/一隻長滿青苔的老熊從裡面走出來/, 'oldbear']],
  // 空中、地上的東西：[旁白, 種類, 設定]。寫了設定的，同一種還在場就併進去、從那一段重新算時間（out 是收掉）；畫法在 art-11 的 Act159.SHOW。mote 抽屜裡飛出來的光點；moon 吐出來的那片月光飛上天，把月亮補圓；fog 池子上起霧，clear 霧散開；snow 洞頂裂縫飄下來的雪；paper 鞭炮的紅紙屑。對話結束就停
  AIR: [
    [/光點(飛得滿屋子都是|從裡面飛出來)/, 'mote'],
    [/那片光飄上天，補在缺掉的地方/, 'moon'],
    [/^最後吐出來的那一片只有指甲大/, 'fog'],
    [/^船篙往水裡一撐[\s\S]*霧散開/, 'clear'],
    [/洞頂的裂縫飄下雪來/, 'snow'],
    [/^劈哩啪啦，紅色的紙屑/, 'paper'],
  ],
  SHOW: {},   // 種類 → 畫法 (g, 過了幾秒, 那一樣東西, 放粒子)，回傳 false 就是演完了
  air: [],   // 正在飄的：{ k, t 過了幾秒, al 濃淡, out 要停了, P 紙屑 }
  bite: false,   // 打贏吞月金蟾、到那片光補上去以前，月亮先缺著（art-11 的 biteOf 會看）
  seat: false,   // 打贏千面班主、到戲散了以前，台下的觀眾還坐著（art-10 的 HC3.crowd 會看）
  down: null,   // 打倒以後還在場的首領，見 DOWN
  pet: null,   // 現在畫面上的牲口，一次一隻：{ x, to, turn, dn, puff, cry, out, al, t }
  // [旁白, 做什麼]。by：走到隊伍最前面那個人往右幾點；to：走到畫面上哪裡；turn：站定以後朝哪邊（1 右＝東邊，-1 左）；dn：頭低幾點（20 是拱地）；puff：噴一口氣，沙子往前飛；sky：東邊天上的白線（1 看得到，2 叫完亮一下再暗下去）；rock：鼻子底下的碎石頭（1 一堆，2 拱開了）；cry：抬頭叫
  PET: [
    [/赤兔自己往前走，走到一片塌掉的馬廄前面/, { by: 92, turn: -1, dn: 20, rock: 1 }],
    [/赤兔拱開石頭，底下只有沙/, { turn: -1, dn: 20, puff: 0.7, rock: 2 }],
    [/赤兔先掉了頭，朝著東邊叫了起來/, { turn: 1, cry: 1.6 }],
    [/牠一路上了烽火台，繞過那堆火/, { to: 246, turn: 1, sky: 1 }],
    [/赤兔對著它叫了一聲/, { turn: 1, cry: 1.2, sky: 2 }],
    [/他走在赤兔的東邊/, { out: true }],
  ],
  // 打倒以後還在場的首領：[旁白, 首領, 怎麼畫]。sink 坐下去幾點（腳藏到地面底下）；bob 一下子沉、一下子冒出來；shut 閉著眼睛；flip 肚子朝天；dx 往旁邊挪幾點；foot 腳踩在哪裡；go 往右邊走出去；turn 背對著你們（寫 [幾秒, 幾秒] 是那一段時間才轉過去）；sinkTo、sec 幾秒裡慢慢沉到那裡；late 晚幾秒才出來；fade 幾秒裡散掉；up 站著的樣子（自己畫了倒下姿勢的首領才看這個）。首領寫 null 就是退下去
  DOWN: [
    [/^長秤斷成兩截，掌櫃坐倒在地上/, 'bonekeeper', { sink: 24 }],
    [/^街上的燈一盞一盞熄掉/, null],   // 掌櫃想起家在哪裡，也走了
    [/^金蟾翻倒在池子邊，肚子朝天/, 'moontoad', { flip: true, shut: true, sink: -12 }],
    [/^最後吐出來的那一片只有指甲大/, null],   // 沉回池子裡
    [/^(池子裡冒出兩隻眼睛|牠把臉埋進水裡，只露出兩隻眼睛)/, 'moontoad', { sink: 72, bob: 34, dx: -74, foot: 133, up: true }],
    [/^老熊坐倒在地上/, 'oldbear', { sink: 20 }],
    [/^老熊從第一張床走到最後一張/, 'oldbear', { sink: 20, shut: true }],
    [/^年獸往後退了一步/, 'nianbeast', {}],
    [/^(年獸往外面走|牠看了你們一眼，掉過頭，又繞著廣場走)/, 'nianbeast', { go: true, turn: true, up: true }],
  ],
  // 走掉的寫法。「走了幾步」「抱走了」「往那邊看去」「沒離開」「急著下山」都不算
  LEAVE: /(跑(?!堂)|奔|一溜煙|(?<![帶搶拿偷抱扛拖叫吹沖])走了(?![進回出過調一兩三四五幾半個趟圈段步])|(?<![沒不未])離開|(?<![伸看望照瞧])去了|往[^。，！？]{0,10}([^看望瞧照伸]去|走(?![到過]))|(?<!急著|想要?|打算|準備|不敢)下山|(?<!伸)出去了|先回|回去了|走遠|告辭)/g,
  RUN: /(跑|奔|一溜煙|衝)/,
  RETURN: /(抱|拿|帶|跑|走|搬|端|捧|提|趕|扛|叼)了?回|回來|折回|繞回/,   // 去了又回來
  OBJ: /[看見向對跟給替把陪到叫喊找扶朝讓被]$/,   // 前面是這些字的名字是受詞，走的不是他
  // 旁白不寫名字、只寫樣子的人（還沒報上名字的夥伴）；路人的稱呼另外看 NPC159
  MAN: /((?<!其)[他她](?!們)|對方|那人|青年|武將|大漢|船老大|守燈的人|和尚|女子|男子|女人|男人|那雙腳)/g,
  PARTY: /(你們?|妳|同伴|夥伴|大家)/g,
  keyOf(w) { return typeof w === 'object' ? (w && (w.look || w.stand) && !w.narr ? w.real || 'o:' + w.name : null) : w; },   // real：還沒報名字的夥伴（ui-07 的 Talk159.who）
  lookOf(w) {
    if (!w || w === 'narr' || w === 'player' || w === 'mate') return null;
    if (typeof w === 'object') return w.narr || w.noact ? null : w.look || (w.stand ? w : null);   // noact：人物由別的地方畫（v206 鏡淵的倒影）；stand：會說話的小妖，見 beast
    if (COMPANIONS[w]) return LOOKS[w] || null;
    if (NPCS[w] && NPCS[w].look) return NPCS[w].look;
    return null;
  },
  nameOf(w) { return typeof w === 'object' ? w.name : COMPANIONS[w] ? COMPANIONS[w].name : NPCS[w] ? NPCS[w].name : String(w); },
  live(r) { return !!(r && !r.arena && !r.battle && !r.encounter && !r.over && Explore.floorDef()); },
  add(w, r) {
    const key = Act159.keyOf(w), look = Act159.lookOf(w);
    if (!key || !look || (r && r.party.includes(key)) || Act159.list.some(a => a.key === key && a.mode !== 'fade')) return;
    if (look.mon && r && r.showFoe === look.mon) return;   // 已經站在妖物的位置上了
    const at = r && typeof w === 'object' && Number.isFinite(w.at) ? w.at : null, sd = r ? Act159.side.indexOf(key) : -1, front = r ? Explore.PX0 + (r.party.length - 1) * 30 + 24 : 0;   // at：有寫站在哪裡的人，離隊伍最前面那個人幾點；負的是站到隊伍後面
    const n = Act159.list.filter(a => !a.set && (a.mode === 'in' || a.mode === 'stand' || a.mode === 'away' || a.mode === 'back')).length;
    const hx = sd >= 0 ? front + 6 + sd * 28 : at == null ? 212 + (n < 4 ? n : 3 - n) * 26 : at < 0 ? Explore.PX0 + at : front + at + Act159.side.length * 28;   // 右邊只站得下四個，第五個站到最前面
    Act159.list.push({ key, look, name: Act159.nameOf(w), x: hx, hx, set: at != null || sd >= 0, right: at < 0, y: 130, mode: 'in', al: 0, ph: 0, mate: !!COMPANIONS[key] });
  },
  // 這句旁白裡是誰走了：[人, 是不是用跑的]。主詞是「走」前面最近的那個人（受詞不算）；是你們、或句子裡沒寫到場上的人，就沒有人走
  leavers(t, here) {
    const out = [];
    for (const m of t.matchAll(Act159.LEAVE)) {
      let st = 0;
      for (const c of '。！？') st = Math.max(st, t.lastIndexOf(c, m.index - 1) + 1);
      const seg = t.slice(st, m.index), H = [];   // H：[位置, 名字長度, 人（null 是別人）]
      const hit = (i, w, a) => { if (!Act159.OBJ.test(seg.slice(0, i))) H.push([i, w.length, a]); };
      for (const a of here) for (let i = seg.indexOf(a.name); i >= 0; i = seg.indexOf(a.name, i + 1)) hit(i, a.name, a);
      for (const id of (Explore.run && Explore.run.party) || []) { const w = State.name(id), i = seg.lastIndexOf(w); if (i >= 0) hit(i, w, null); }
      for (const p of seg.matchAll(Act159.PARTY)) hit(p.index, p[0], null);
      const one = here.length === 1 ? here[0] : null;
      for (const p of seg.matchAll(Act159.MAN)) hit(p.index, p[0], one);
      for (const [re] of NPC159) for (const p of seg.matchAll(new RegExp(re.source, 'g'))) hit(p.index, p[0], here.find(a => a.name.includes(p[0]) || p[0].includes(a.name)) || (one && !/^o:/.test(one.key) ? one : null));
      if (/^[」\s]*(說完|話沒說完|話音)/.test(seg) || /(^|，)人(已經|早就)/.test(seg)) hit(0, '', one);   // 「說完就往山下跑」
      if (!H.length) continue;
      const a = H.sort((p, q) => q[0] - p[0] || q[1] - p[1])[0][2];
      if (a && !out.some(o => o[0] === a)) out.push([a, Act159.RUN.test(seg.slice(-6) + t.slice(m.index, m.index + m[0].length + 2)), t.slice(m.index)]);
    }
    return out;
  },
  // 一段對話開始：裡面會說話的人都先站出來
  cast(d, r) {
    const seen = new Set(), K = d.lines.map(l => (Array.isArray(l) ? l[0] : null)); Act159.wait = [];
    Act159.side = K.some(w => w && w.at >= 0) ? [...new Set(K)].filter(w => typeof w === 'string' && COMPANIONS[w] && !r.party.includes(w)) : [];   // 有人要走到夥伴面前的那一場，不在隊伍裡的夥伴也站到隊伍這邊來
    for (const l of d.lines) {
      const k = Array.isArray(l) ? Act159.keyOf(l[0]) : null; if (!k || seen.has(k)) continue;
      seen.add(k); if (l[0].late) Act159.wait.push(l[0]); else Act159.add(l[0], r);   // late：晚一點才出現的人，旁白說到他（名字，或 late 寫的那幾個字）、或輪到他說話才站出來
    }
  },
  line(d, i, r) {
    const l = d.lines[i];
    if (!Array.isArray(l)) return;
    // 跑出去的人輪到他說話了，還在路上就回頭
    const me = Act159.list.find(a => a.key === Act159.keyOf(l[0]));
    if (me && (me.mode === 'away' || me.mode === 'run' || me.mode === 'walk')) me.mode = 'back';
    Act159.add(l[0], r);
    const w = l[0], t = String(l[1] || '');
    const narr = w === 'narr' || (w && typeof w === 'object' && w.narr);
    if (!narr) return;
    for (const q of Act159.wait) if (t.includes(typeof q.late === 'string' ? q.late : q.name)) Act159.add(q, r);
    const foe = Act159.FOE.find(([re]) => re.test(t)), dn = Act159.DOWN.find(([re]) => re.test(t));
    if (dn && !dn[1]) { if (Act159.down) Act159.down.out = true; }
    else if (dn) Act159.down = Object.assign({ id: dn[1], al: Act159.down && Act159.down.id === dn[1] && !dn[2].foot ? Act159.down.al : 0, x: 0 }, dn[2]);
    const gone = Act159.GONE.find(([re]) => re.test(t)); if (gone) for (const a of Act159.list) if (gone[1].test(a.name)) a.mode = 'fade';
    for (const [re, k, x] of Act159.AIR) {
      if (!re.test(t)) continue;
      if (k === 'clear') { Act159.air.forEach((o) => { o.out = true; }); continue; }
      const o = x && Act159.air.find((a) => a.k === k && !a.out);
      if (o) Object.assign(o, x, { t: 0 }); else if (!(x && x.out)) Act159.air.push(Object.assign({ k, t: 0, al: 0, P: [] }, x));
    }
    if (foe) { r.showFoe = Act159.foe = foe[1]; if (Explore.anim) Explore.anim.enemyIn = 1; }
    Act159.petLine(t, r);
    const here = Act159.list.filter(a => a.name && (a.mode === 'in' || a.mode === 'stand'));
    for (const [a, run, rest] of Act159.leavers(t, here)) {
      const again = d.lines.slice(i + 1).some(x => Array.isArray(x) && Act159.keyOf(x[0]) === a.key);   // 後面還有話要說
      if (!again) a.mode = run ? 'run' : 'walk';
      else if (Act159.RETURN.test(rest)) { a.mode = 'away'; a.wait = 0.4; a.fast = run; }
    }
  },
  // 會說話的小妖（{ name, mon: 妖物代號, stand: 畫多寬 }）：用戰鬥裡的樣子，腳跟人踩在同一條線上
  beast(g, a) {
    const w = a.look.stand, sp = Explore.enemySprite(a.look.mon, w / 2), x = Math.round(a.x + 12 - w / 2), y = 166 - w - (a.mode === 'in' || a.mode === 'stand' ? 0 : Math.round(Math.abs(Math.sin(a.ph)) * 3));
    if (!sp) return;
    const q = MonArt.padRect ? MonArt.padRect(sp, x, y, w, w) : [x, y, w, w];
    g.save();
    try {
      g.globalAlpha = Math.max(0, Math.min(1, a.al));
      if (!Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(Math.round(a.x + 12 - w * 0.3), 164, Math.round(w * 0.6), 3); }
      if (a.right) { g.translate((Math.round(a.x) + 12) * 2, 0); g.scale(-1, 1); }
      g.drawImage(sp, 0, 0, sp.width, sp.height, q[0], q[1], q[2], q[3]);
    } finally { g.restore(); }
  },
  // 對話結束：剛加入的夥伴走回客棧，其他人淡掉
  end() { if (Act159.pet) Act159.pet.out = true; if (Act159.down) Act159.down.out = true; Act159.air.forEach((o) => { o.out = true; }); Act159.round(); for (const a of Act159.list) if (a.mode === 'in' || a.mode === 'stand' || a.mode === 'away' || a.mode === 'back') a.mode = a.mate && G.companions[a.key] ? 'walk' : 'fade'; },
  petLine(t, r) {
    const row = Act159.PET.find(([re]) => re.test(t));
    if (!row) return;
    const o = row[1], front = Explore.px(r.party.length - 1) + 12;
    if (!Act159.pet || Act159.pet.out) { if (o.out) return; Act159.pet = { x: front + 36, al: 0, t: 0 }; }
    const a = Act159.pet;
    if (o.out) { a.out = true; return; }
    if (o.to != null || o.by) a.to = o.to != null ? o.to : Math.min(264, front + o.by);
    if (a.to == null) a.to = a.x;
    if (o.rock) a.rock = { n: o.rock, x: a.to + o.turn * 46 };
    if (o.sky) a.sky = Object.assign(a.sky || { al: 0, f: -1 }, { n: o.sky });
    a.turn = o.turn; a.dn = o.dn || 0; a.puff = o.puff || 0; a.cry = a.cry0 = o.cry || 0;
  },
  round() { Act159.seat = false; if (Act159.bite) { Act159.bite = false; Hide245.redraw('hf'); } },
  // 回傳 false 就是飄完了
  airDraw(g, dt, o) {
    const R = Math.random, pick = (a) => a[Math.floor(R() * a.length)], each = (rate, f) => { for (let n = rate * dt; n > 0; n--) if (R() < n) f(); };
    const put = (rate, f) => each(rate, () => Explore.parts.push(Object.assign({ t: 0, vx: 0, vy: 0 }, f())));
    o.t += dt;
    if (Act159.SHOW[o.k]) return Act159.SHOW[o.k](g, dt, o, put) !== false;
    if (o.k === 'mote') {
      if (o.out) return false;
      put(o.t < 2.5 ? 90 : 16, () => ({ k: R() < 0.5 ? 'spark' : 'fly', x: 70 + R() * 240, y: 20 + R() * 84, vx: -16 - R() * 40, vy: (R() - 0.4) * 14, life: 3.5, c: pick(['#ffe8a0', '#ffd870', '#fff8dc', '#b8ffe0']) }));
    } else if (o.k === 'snow') {
      if (o.out) return false;
      put(16, () => ({ k: 'petal', x: 128 + R() * 70, y: -2, vx: (R() - 0.5) * 6, vy: 16 + R() * 12, life: 9, c: pick(['#ffffff', '#ffffff', '#c8d8ec']) }));
    } else if (o.k === 'paper') {   // 落到地上的留著，對話結束才淡掉
      if (!o.out && o.P.length < 240) each(o.t < 1.6 ? 120 : o.t < 7 ? 30 : 6, () => o.P.push({ x: R() * 330 - 5, y: o.t < 1.6 ? 10 + R() * 100 : -4, vx: (R() - 0.5) * 18, vy: 16 + R() * 18, f: 148 + R() * 28, s: R() * 9, c: pick(['#e83c2c', '#c82418', '#a81810', '#f86848', '#ffd060']) }));
      if (!o.out && o.t < 2.4) put(18, () => ({ k: 'spark', x: 40 + R() * 240, y: 50 + R() * 80, life: 0.22, c: '#fff0b0' }));
      o.al = o.out ? o.al - dt : 1; if (o.al <= 0) return false;
      g.save();
      try {
        g.globalAlpha = o.al;
        for (const p of o.P) {
          const fly = p.y < p.f, w = fly ? 1 + Math.round(Math.abs(Math.sin(o.t * 6 + p.s)) * 2) : 3;
          if (fly) { p.x += (p.vx + Math.sin(o.t * 3 + p.s) * 14) * dt; p.y += p.vy * dt; }
          g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), w, w > 2 ? 1 : 2);
        }
      } finally { g.restore(); }
    } else if (o.k === 'fog') {
      o.al += ((o.out ? 0 : 1) - o.al) * Math.min(1, dt * 1.8); if (o.out && o.al < 0.03) return false;
      g.save();
      try {
        g.fillStyle = '#e4eef8';
        for (let i = 0; i < 30; i++) {
          const w = 50 + (i * 53) % 64, x = Math.round(160 + Math.sin(o.t * (0.1 + (i % 5) * 0.03) + i * 2.4) * 120 - w / 2), y = 108 + (i * 37) % 56;
          g.globalAlpha = o.al * (0.15 + (i % 3) * 0.06); g.fillRect(x, y, w, 4); g.fillRect(x + 7, y - 2, w - 14, 8);
        }
      } finally { g.restore(); }
    } else if (o.k === 'moon') {   // 從牠嘴邊彎著飛到月亮缺掉的那一角，補上去的時候月亮外面亮一圈
      const u = Math.min(1, o.t / 1.6), e = u * u * (3 - 2 * u), w = (o.t - 1.6) / 0.9;
      if (o.out || u >= 1) Act159.round();
      if (o.out || w >= 1) return false;
      g.save();
      try {
        if (u < 1) {
          const x = Math.round(232 - 32 * e + Math.sin(e * Math.PI) * 24), y = Math.round(108 - 78 * e), r = 5 + Math.round(13 * e);
          for (const [q, c, a] of [[r + 3, '#f0e4a8', 0.35], [r, '#f8ecb8', 0.9], [r - 3, '#fffbe4', 1]]) { g.globalAlpha = a; g.fillStyle = c; for (let j = -q; j <= q; j++) { const s = Math.round(Math.sqrt(q * q - j * j)); g.fillRect(x - s, y + j, s * 2 + 1, 1); } }
          put(40, () => ({ k: 'spark', x: x + (R() - 0.5) * r * 2, y: y + (R() - 0.5) * r * 2, vy: 10, life: 0.7, c: '#fff4c8' }));
        } else {
          g.fillStyle = '#fff4c8'; g.globalAlpha = 0.7 * (1 - w);
          for (let k = 0; k < 120; k++) { const a = k / 60 * Math.PI; g.fillRect(Math.round(160 + Math.cos(a) * (50 + w * 26)), Math.round(54 + Math.sin(a) * (50 + w * 26)), 1, 1); }
        }
      } finally { g.restore(); }
    }
    return true;
  },
  downSprite(id, s, pose, f) {   // 不要背後那一圈法輪，也不要挨打的火花（frame 寫 4、5，跟戰鬥裡用的那幾張分開存）
    if (Act159.posed(id)) return MonArt.poseSprite(id, s, pose, (f ? 330 : 300) + Math.floor((Explore.t || 0) / 3.2 * 24) % 24);   // 精緻的首領自己畫了坐著、躺著的樣子，還會呼吸
    const N = MonFx43.noHalo || (MonFx43.noHalo = {}), k = MonArt.formOf(id), had = N[k], ov = MonFx43.drawPoseOverlay;
    N[k] = 1; MonFx43.drawPoseOverlay = () => {};
    try { return MonArt.poseSprite(id, s, pose, 4 + f); } finally { MonFx43.drawPoseOverlay = ov; if (!had) delete N[k]; }
  },
  // 倒下以後的樣子是自己畫的那幾位首領（art-12 起的 Ink248.D 寫了 down）：不用再往下沉、翻過來、左右翻面
  posed(id) { const d = typeof Ink248 === 'undefined' ? null : Ink248.D[id]; return !!(d && d.down); },
  downDraw(g, dt) {
    const o = Act159.down, own = Act159.posed(o.id) && !o.up, L = BOSS57.get(o.id), t = Explore.t || 0, foot = o.foot || (L ? L.foot : 166);
    if (o.late > 0) { if (o.out) Act159.down = null; else o.late -= dt; return; }
    o.al = o.fade ? 1 - (o.t || 0) / o.fade : o.out ? o.al - dt * 3 : Math.min(1, o.al + dt * 3); if (o.go) o.x += 46 * dt;
    if (o.fade && o.al <= 0) { Act159.down = null; return; }
    if ((o.al <= 0 && o.out) || o.x > 200) { Act159.down = null; return; }
    const sp = L && (o.up && Act159.posed(o.id) ? MonArt.poseSprite(o.id, L.s, 'idle', 200 + Math.floor(t / (o.go ? 1.6 : 3.2) * 24) % 24) : Act159.downSprite(o.id, L.s, o.shut ? 'hurt' : 'idle', o.go ? Math.floor(t * 5) % 2 : (o.id === 'moontoad' ? !Act159.bite : Array.isArray(o.turn) ? o.t > o.turn[0] && o.t < o.turn[1] : o.turn) ? 1 : 0)); if (!sp) return;   // 1：金蟾吐出月亮以後肚子是空的；老猿轉過身的時候，地上那截樹枝留在原地
    o.t = (o.t || 0) + dt;
    const s0 = own ? 0 : o.sink || 0, sink = o.sinkTo == null ? s0 : Math.round(s0 + (o.sinkTo - s0) * Math.min(1, o.t / (o.sec || 2)));
    const back = own ? false : Array.isArray(o.turn) ? o.t > o.turn[0] && o.t < o.turn[1] : o.turn;
    const y = foot - L.w + sink + Math.round((o.bob || 0) * (0.5 + 0.5 * Math.cos(Math.min(o.t, 0.6) / 0.6 * Math.PI + Math.max(0, o.t - 2.2) * 1.3)) + Math.sin(t * 1.5) * 1.2) - (o.go ? Math.round(Math.abs(Math.sin(t * 7)) * 2) : 0), q = MonArt.padRect(sp, L.x - L.w / 2 + Math.round(o.x) + (o.dx || 0), y, L.w, L.w);
    g.save();
    try {
      g.globalAlpha = Math.max(0, Math.min(1, o.al)); if (!(s0 > 0) && !(L && L.noShadow) && !Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(Math.round(L.x + o.x - L.w * 0.32), 163, Math.round(L.w * 0.64), 3); }
      g.beginPath(); g.rect(0, 0, 320, foot + 1); g.clip();
      if (o.flip && !own) { g.translate(0, foot * 2 - L.w); g.scale(1, -1); }
      if (back) { g.translate((L.x + Math.round(o.x) + (o.dx || 0)) * 2, 0); g.scale(-1, 1); }
      g.drawImage(sp, 0, 0, sp.width, sp.height, q[0], q[1], q[2], q[3]);
    } finally { g.restore(); }
  },
  petDraw(g, dt) {
    const a = Act159.pet, F = 168;   // F：腳踩的高度，跟從隊伍前面經過的人一樣
    a.t += dt; a.al = Math.min(1, a.al + dt * 4);
    const go = a.out || Math.abs(a.to - a.x) > 0.5;
    if (a.out) { a.x -= 80 * dt; a.face = -1; if (a.x < -60) { Act159.pet = null; return; } }
    else if (go) { const s = Math.sign(a.to - a.x); a.face = s; a.x = s > 0 ? Math.min(a.to, a.x + 64 * dt) : Math.max(a.to, a.x - 64 * dt); }
    else a.face = a.turn;
    // 噴氣、叫：走到了才開始
    if (!go && a.puff > 0) { a.puff -= dt; if (Math.random() < dt * 45) (a.sand = a.sand || []).push({ x: a.x + a.face * 48, y: F - 5 - Math.random() * 4, vx: a.face * (45 + Math.random() * 45), vy: -8 - Math.random() * 14, t: 0, c: Math.random() < 0.5 ? '#d8bc88' : '#b89868' }); }
    let hop = 0, cry = false;
    const s = a.sky;
    if (s) {   // 白線：al 現在多亮，f 亮那一下過了幾秒（-1 還沒亮）
      if (s.n === 2 && s.f < 0 && !go && a.cry0 - a.cry > 0.5) s.f = 0;
      if (s.f >= 0) s.f += dt;
      const to = a.out ? 0 : s.f > 0.5 ? 0.45 : 0.7; s.al += Math.sign(to - s.al) * Math.min(Math.abs(to - s.al), dt * (a.out ? 0.5 : 0.6));
    }
    if (!go && a.cry > 0) { const u = a.cry0 - a.cry; a.cry -= dt; cry = true; hop = Math.round(Math.abs(Math.sin(u * 5)) * 2); }
    if (a.out) a.gone = (a.gone || 0) + dt;   // 碎石頭跟著淡掉
    if (a.rock) for (const [u, v, w, h] of a.rock.n === 1 ? [[-7, 0, 6, 4], [-1, 0, 7, 5], [-4, 4, 5, 3], [5, 0, 4, 3]] : [[-15, 0, 6, 4], [-10, 0, 4, 3], [9, 0, 7, 5], [15, 0, 4, 3]]) {
      const X = Math.round(a.rock.x) + u;
      g.globalAlpha = Math.max(0, 1 - (a.gone || 0));
      g.fillStyle = '#6a625c'; g.fillRect(X, F - v - h, w, h); g.fillStyle = '#948a80'; g.fillRect(X, F - v - h, w - 1, 1); g.globalAlpha = 1;
    }
    if (a.sand) {
      a.sand = a.sand.filter((s) => (s.t += dt) < 0.8);
      for (const s of a.sand) { s.x += s.vx * dt; s.vy += 46 * dt; s.y = Math.min(F - 1, s.y + s.vy * dt); g.fillStyle = s.c; g.fillRect(Math.round(s.x), Math.round(s.y), 2, 1); }
    }
    const x = Math.round(a.x), clock = typeof ANIM !== 'undefined' ? ANIM.t : 0;
    g.save();
    try {
      g.translate(x, F); g.scale(2, 2);   // 祕境的人物是兩倍大，馬也放大兩倍
      Village141.beast198.g4horse(g, { x: 0, y: -hop, alpha: a.al, face: a.face, path: go ? [1] : null, phase: a.t - clock, look: { dn: go ? 0 : cry ? -4 : a.dn } });
      if (cry && Math.floor(a.t * 6) % 2) { g.fillStyle = '#f4e6c0'; const m = a.face; for (const [u, v, w] of [[25, -31, 2], [26, -28, 3], [25, -25, 2]]) g.fillRect(m > 0 ? u : -u - w, v - hop, w, 1); }   // 叫的時候嘴邊三道短線
    } finally { g.restore(); }
  },
  // 烽火台：荒原盡頭那道白線，直直一條、一點寬，兩頭比較淡（LIVE.h2 每一格呼叫，山和長城在它前面）
  skyDraw(g) {
    const s = Act159.pet && Act159.pet.sky;
    if (!s || s.al <= 0) return;
    const X = 312, T = 46, H = 54, fl = s.f < 0 || s.f > 1.1 ? 0 : s.f < 0.18 ? s.f / 0.18 : Math.max(0, 1 - (s.f - 0.18) / 0.92);
    const al = Math.min(1, s.al + fl * 0.6);
    g.save();
    try {
      for (let i = 0; i < H; i++) {
        const e = Math.min(1, Math.min(i, H - 1 - i) / 9 + 0.12);   // 兩頭淡掉
        g.globalAlpha = al * e * 0.16; g.fillStyle = '#dfe8ff'; g.fillRect(X - 1, T + i, 3, 1);
        if (fl > 0) for (const [q, a] of [[7, 0.1], [4, 0.16], [2, 0.26]]) { const w = Math.round(fl * q * Math.sin(Math.PI * (i + 0.5) / H)); g.globalAlpha = fl * a; g.fillRect(X - w, T + i, w * 2 + 1, 1); }   // 亮那一下的光暈，中間寬、兩頭尖
        g.globalAlpha = al * e; g.fillStyle = '#f4f8ff'; g.fillRect(X, T + i, 1, 1);
      }
    } finally { g.restore(); }
  },
  sync() {
    const r = Explore.run, d = UI.dlg, ok = Act159.live(r);
    if (r !== Act159.run) { Act159.run = r; Act159.list = []; Act159.dlg = null; Act159.pet = Act159.down = null; Act159.air = []; Act159.round(); }   // 新的一趟：上一趟走到一半的人不要跟過來
    if (!ok) { if (!r || r.battle || r.encounter) { Act159.list = []; Act159.pet = Act159.down = null; Act159.air = []; } Act159.dlg = null; return; }
    if (d !== Act159.dlg) {
      Act159.dlg = d; Act159.at = -1;
      if (Act159.foe) { if (r.showFoe === Act159.foe) r.showFoe = null; Act159.foe = null; }
      if (d && Array.isArray(d.lines)) Act159.cast(d, r); else Act159.end();
    }
    if (d && d.i < Act159.at) Act159.at = d.i - 1;
    while (d && Act159.at < d.i) Act159.line(d, ++Act159.at, r);   // v225：畫面更新得慢、一格裡過了好幾句，每一句都要演到
  },
  draw(g) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = Math.min(0.05, Math.max(0, (now - (Act159.last || now)) / 1000)); Act159.last = now;
    try { Act159.sync(); } catch (e) { Dbg.err(e, 'Act159.sync'); }
    if (Act159.down) Act159.downDraw(g, dt);
    if (Act159.air.length) Act159.air = Act159.air.filter((o) => Act159.airDraw(g, dt, o));
    if (Explore.cam.who && !Act159.air.some((o) => o.k === 'elite')) Explore.cam.who = null;   // 走出去的人（art-11 的 v246eqdown）：那一場收掉了就回到隊伍裡
    if (Act159.pet) Act159.petDraw(g, dt);
    if (!Act159.list.length) return;
    for (const a of Act159.list) {
      if (a.mode === 'in') { a.al = Math.min(1, a.al + dt * 4); if (a.al >= 1) a.mode = 'stand'; }
      else if (a.mode === 'fade') a.al -= dt * 3;
      else if (a.mode === 'away' && a.x > 330) { a.wait -= dt; if (a.wait <= 0) a.mode = 'back'; }   // 在畫面外停一下再回來
      else if (a.mode === 'away' || a.mode === 'back') {
        const out = a.mode === 'away', dir = out ? 1 : Math.sign(a.hx - a.x), v = a.fast || !out ? 135 : 72;
        a.al = Math.min(1, a.al + dt * 4); a.x += dir * v * dt; a.ph += dt * (v > 100 ? 13 : 7); a.right = dir > 0;
        if (!out && (a.hx - a.x) * dir <= 0) { a.x = a.hx; a.y = 130; a.mode = 'stand'; a.right = false; }
      }
      else if (a.mode === 'run' || a.mode === 'walk') {
        const run = a.mode === 'run';
        a.al = Math.min(1, a.al + dt * 4); a.x -= (run ? 135 : 72) * dt; a.ph += dt * (run ? 13 : 7);
        a.y = 134;   // 從隊伍前面經過
        if (run && Math.random() < dt * 14 && Explore.parts) Explore.parts.push({ k: 'ember', x: a.x + 14 + Math.random() * 6, y: 164, vx: 18, vy: -6, t: 0, life: 0.35, c: '#b8a890' });
      }
    }
    Act159.list = Act159.list.filter(a => (a.al > 0 || a.mode === 'in') && a.x > -40);   // v244：開遊戲後第一次畫的那一格 dt 是 0，剛站出來的人不能算成已經淡掉
    const t = Explore.t || 0;
    for (const a of [...Act159.list].sort((p, q) => p.y - q.y)) {
      if (a.look.mon) { Act159.beast(g, a); continue; }
      const spr = getCharSprite(a.look); if (!spr) continue;
      const moving = a.mode === 'run' || a.mode === 'walk' || a.mode === 'away' || a.mode === 'back';
      const k = moving ? Math.floor(a.ph) % 4 : 0;
      const img = k === 1 ? spr.walk : k === 3 ? (spr.walk2 || spr.walk) : spr.idle;
      const x = Math.round(a.x), y = Math.round(a.y + (moving ? (k % 2 ? -1 : 0) : Math.sin(t * 3 + a.x) * 0.6));
      g.save();
      try {
        g.globalAlpha = Math.max(0, Math.min(1, a.al)) * (a.look.ghost ? 0.78 : 1);
        if (!a.look.ghost && !a.look.noshade && !Explore.shadeless()) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, a.y + 34, 18, 3); }   // v206：鬼魂沒有影子
        // 面向左邊（隊伍那一邊）；往右走的時候面向右邊
        if (!a.right) { g.translate(x * 2 + 24, 0); g.scale(-1, 1); }
        g.drawImage(img, 0, 0, 12, 18, x, y, 24, 36);
      } finally { g.restore(); }
    }
  },
};
if (typeof window !== 'undefined') window.Act159 = Act159;
(function () {
  const dr0 = Layers.below('Explore.draw', 'v159actor', Explore);
  Layers.add('Explore.draw', 'v159actor', function (g) {
    const out = dr0.apply(this, arguments);
    try { Act159.draw(g); } catch (e) { Dbg.err(e, 'Act159.draw'); }
    return out;
  }, Explore);
})();

// ===== [v159decor] 盆景三種樣子（照前後順序畫）、紅燈籠第三級的小燈串 =====
// 用途：作者 2026-12-20「盆栽看起來像綠色的桌子，大家還站在它上面」「燈籠、盆栽買了要看得到變化，可以升級」
//  ・Plant159.spots：一樓放在右上角桌子後面、櫃台旁邊（沒有人會停在那裡）；二樓照舊放兩盆（欄杆前兩端）
//  ・Plant159.draw(g, x, y, n)：x, y 是花盆底部中間。1 級陶盆小樹、2 級青花瓷盆的松樹盆景、3 級木几上的釉盆梅花
//  ・Sim.draw 把盆景放進桌子和人的排序裡，站在後面的人會被盆景擋住、走在前面的人會擋住盆景
//  ・drawLanternString159：紅燈籠第三級，在大燈籠之間拉一條垂下來的繩子，掛一串小燈籠
const Plant159 = {
  spots(v2) { return v2 ? [{ x: SCENE.F2 + 57, y: 164 }, { x: SCENE.F2 + 287, y: 164 }] : [{ x: 214, y: 62 }]; },
  draw(g, x, y, n) {
    x = Math.round(x); y = Math.round(y);
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    R('rgba(20,8,4,0.26)', -7, -1, 14, 2); R('rgba(20,8,4,0.14)', -8, 0, 16, 1);   // 影子
    if (n >= 3) {
      // 紅木雕花高几
      R('#2a160c', -9, -5, 18, 2); R('#6c3820', -8, -5, 16, 1); R('#4a2212', -8, -4, 16, 1);
      R('#2a160c', -7, -3, 2, 3); R('#2a160c', 5, -3, 2, 3); R('#4a2212', -6, -3, 1, 2); R('#4a2212', 5, -3, 1, 2);
      R('#3a1c10', -5, -2, 10, 1);   // 几下橫棖
      // 霽藍鎏金釉盆（收腹＋圈足＋金腰帶）
      R('#14243a', -6, -11, 12, 6); R('#1e3d66', -5, -11, 10, 5); R('#2e5c94', -4, -10, 6, 3); R('#4e82ba', -4, -10, 2, 2);
      R('#e0b850', -7, -12, 14, 1); R('#c89834', -6, -9, 12, 1); R('#f4d878', -3, -9, 3, 1); R('#14243a', -5, -6, 10, 1);
      R('#4a3220', -5, -11, 10, 1); R('#4e8e44', -4, -12, 3, 1); R('#6ab058', -3, -12, 1, 1); R('#4e8e44', 2, -12, 2, 1);   // 盆土青苔
      // 虯曲紅梅老枝（主幹＋左橫枝＋右昂枝，帶樹皮亮面）
      R('#2e1a10', -1, -18, 2, 7); R('#563422', -1, -17, 1, 5);
      R('#2e1a10', 0, -22, 2, 5); R('#563422', 0, -21, 1, 3);
      R('#2e1a10', -5, -21, 5, 1); R('#2e1a10', -6, -24, 2, 3); R('#563422', -5, -23, 1, 2);
      R('#2e1a10', 2, -25, 2, 3); R('#2e1a10', 3, -27, 4, 1); R('#563422', 3, -26, 2, 1);
      R('#2e1a10', -2, -26, 2, 4); R('#2e1a10', -4, -27, 2, 1);
      // 梅花（深紅花苞＋粉梅＋白梅高光＋暖金花蕊）
      for (const [a, b, c, hi] of [
        [-7, -26, '#e25c7c', '#ffc8d6'], [-4, -23, '#f290a8', '#ffe4ec'], [-7, -22, '#c83e62', '#f48ca6'],
        [-3, -28, '#f0829e', '#ffd4e0'], [1, -27, '#f49cb2', '#ffe8ee'], [5, -29, '#e46282', '#ffc8d6'],
        [7, -26, '#c83e62', '#f490a8'], [0, -20, '#f084a0', '#ffd8e4'], [3, -23, '#f6a8bc', '#fff0f4'],
        [6, -24, '#e25c7c', '#f8b4c4'], [-1, -24, '#d84e70', '#f6a0b4']
      ]) {
        R(c, a, b, 2, 2); R(hi, a, b, 1, 1); R('#ffe890', a + 1, b + 1, 1, 1);
      }
      // 兩點花苞與落英
      R('#b82c4e', -8, -24, 1, 1); R('#b82c4e', 8, -28, 1, 1); R('#f4a0b4', 3, -5, 1, 1); R('#f6b4c4', -4, -1, 1, 1);
      return;
    }
    if (n === 2) {
      // 青花瓷盆（帶暗邊、收腹圓身、圈足、青花雲水紋）
      R('#465064', -6, -9, 12, 8); R('#465064', -5, -1, 10, 1);   // 盆體暗邊與圈足
      R('#eef2f8', -6, -9, 12, 1); R('#cfd8e6', -5, -8, 10, 6); R('#e8eef6', -4, -8, 6, 5); R('#9aa8be', 3, -8, 2, 6);   // 瓷白與立體陰影
      R('#2f58a8', -4, -6, 2, 1); R('#2f58a8', -3, -5, 2, 1); R('#2f58a8', 0, -6, 3, 1); R('#2f58a8', 1, -5, 2, 1); R('#4a76c4', -1, -7, 2, 1);   // 青花纏枝紋
      R('#4a3424', -5, -10, 10, 1); R('#568e42', -4, -10, 2, 1);   // 盆土與苔
      // 迎客松：蒼勁曲折枝幹（含亮面樹皮）
      R('#382214', -1, -15, 2, 5); R('#6c462c', -1, -14, 1, 4);
      R('#382214', 0, -18, 2, 4); R('#6c462c', 0, -17, 1, 3);
      R('#382214', -3, -21, 3, 3); R('#6c462c', -2, -20, 1, 2);
      R('#382214', -5, -16, 4, 1); R('#382214', 2, -19, 3, 1);
      // 三層雲片松葉（墨松底＋翠松身＋陽面亮針）
      const pad = (ax, ay, w) => {
        R('#1a3d24', ax, ay + 2, w, 1);
        R('#286036', ax - 1, ay + 1, w + 2, 1);
        R('#347c44', ax, ay, w, 1);
        R('#52a456', ax + 1, ay - 1, w - 2, 1);
        R('#74c06c', ax + 2, ay - 1, Math.max(1, w - 5), 1);
      };
      pad(-8, -17, 7); pad(1, -21, 8); pad(-5, -25, 8);
      return;
    }
    // 1 級：素陶盆小樹（帶暗輪廓、盆口高光、層次樹冠）
    R('#4a2816', -6, -9, 12, 2); R('#c67c46', -5, -9, 10, 1); R('#9e582e', -5, -8, 10, 1);
    R('#4a2816', -5, -7, 10, 6); R('#a25c32', -4, -7, 8, 5); R('#b87040', -4, -7, 5, 4); R('#763e20', 2, -7, 2, 5);
    R('#442c1c', -4, -10, 8, 1);   // 盆土
    R('#3c2414', -1, -14, 2, 4); R('#6c4428', -1, -13, 1, 3); R('#3c2414', -2, -15, 1, 1); R('#3c2414', 1, -15, 1, 1);   // 小樹幹與分杈
    // 圓潤多層葉冠
    R('#1e4422', -5, -15, 10, 1); R('#2a622e', -6, -18, 12, 3); R('#3b843b', -5, -20, 10, 4);
    R('#52a44c', -4, -21, 8, 3); R('#6ec05e', -3, -21, 4, 2); R('#8ad472', -2, -21, 2, 1);
    R('#2a622e', -7, -17, 2, 2); R('#2a622e', 5, -17, 2, 2);
  },
};
function drawLanternString159(g, xs, top, glow, lv, sign) {
  // v201：四級起小燈串沿著二樓迴廊的樓板邊掛一整排（讓開柱子；掛了金字招牌就分在招牌兩邊），底下的說書台、書架、宮燈才不會被燈串蓋住
  const y0 = lv >= 4 ? 22 : 18;
  const sag = lv >= 4 ? 2 : 5;
  const segs = [];
  if (lv >= 4) {
    for (const [a, b] of sign ? [[46, 106], [169, 228]] : [[46, 124], [132, 228]]) { const n = Math.max(1, Math.round((b - a) / 28)); for (let i = 0; i < n; i++) segs.push([Math.round(a + (b - a) * i / n), Math.round(a + (b - a) * (i + 1) / n)]); }
  } else for (let i = 0; i + 1 < xs.length; i++) segs.push([xs[i] + 2, xs[i + 1] - 2]);
  for (const [a, b] of segs) {
    const w = b - a; if (w < 12) continue;
    // 紅褐垂繩
    g.fillStyle = '#4a2418';
    for (let k = 0; k <= w; k++) g.fillRect(a + k, y0 + Math.round(Math.sin(Math.PI * k / w) * sag), 1, 1);
    // 古風小紅花燈（每隔 9 格一盞，朱紅＋暖金燈心＋金頂細穗）
    const step = 9;
    const off = Math.floor((w % step) / 2);
    for (let k = Math.max(4, off + 3); k <= w - 4; k += step) {
      const x = a + k, y = y0 + Math.round(Math.sin(Math.PI * k / w) * sag) + 1;
      if (glow) Lamp201.add(x, y + 2, 'sm');
      g.fillStyle = '#e0b048'; g.fillRect(x - 1, y, 3, 1);       // 金蓋
      g.fillStyle = '#b4221e'; g.fillRect(x - 1, y + 1, 3, 3);   // 燈身外暗紅
      g.fillStyle = '#e84836'; g.fillRect(x - 1, y + 2, 3, 1);   // 燈身亮紅
      g.fillStyle = '#ffe284'; g.fillRect(x, y + 2, 1, 1);       // 暖金燈心
      g.fillStyle = '#d49a34'; g.fillRect(x - 1, y + 4, 3, 1);   // 底金托
      g.fillStyle = '#c83428'; g.fillRect(x, y + 5, 1, 1);       // 紅穗
    }
  }
}
if (typeof window !== 'undefined') { window.Plant159 = Plant159; window.drawLanternString159 = drawLanternString159; }

// ===== [v163sink] 洗碗台：廚房右下角靠右牆，沒買是圓木盆與水桶，三級各有仙俠客棧古風造型；待洗、洗好的碗盤各疊一疊 =====
// 用途：2026-12-20 作者「洗碗台新增 3 級的升級裝潢，可以加快洗碗速度」。Sim.draw 跟桌子、人一起排前後（y 162）
//  ・視角對齊客棧 3/4 俯視與右牆廚房布局（與上方灶台、大堂櫃檯同色系與深色輪廓線，入夜套用暖光層）
//  ・0 級（還沒買）：地上 3/4 俯視箍鐵圓木盆（看得見盆內清波與搭邊抹布），右後靠牆一個小木水桶
//  ・1 級：暖木洗碗台（同大堂櫃檯木紋與高光厚邊），檯面嵌深木水槽、旁放水杓與皂角
//  ・2 級：青石砌水槽（錯縫石磚與微苔），右牆木架接竹管引水，清泉一滴一滴落下激起水圈
//  ・3 級：朱紅漆木鎏金銅邊洗碗台，嵌霽藍青花瓷大洗盆，右牆雕架竹管長流清泉，檯面後右立著雙柱木質瀝水架
//  ・待洗的碗盤疊在左後方（最多畫 8 個），洗好的疊在右側（照剩下幾成畫）；有人在洗的時候盆裡冒細密泡沫、濺水花
//  ・dish 是 Sim.dish（不是營業中時傳 null，就畫一小疊洗好的）；min 是遊戲時間（算夜晚暖光）
function drawSink163(g, lv, dish, washing, min) {
  const F = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w || 1), Math.round(h || 1)); };
  const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
  // 3/4 俯視碗盤疊（底部微影、深淺弧邊交錯、青花點綴）
  const stack = (x, yb, n, dirty) => {
    if (n <= 0) return;
    F('rgba(20,8,4,0.22)', x, yb + 1, 6, 1);
    for (let i = 0; i < n; i++) {
      const y = yb - i;
      F('#3a281c', x, y, 6, 1);
      F(dirty ? (i % 2 ? '#b4a288' : '#cec0a8') : (i % 2 ? '#cfd4dc' : '#f4f2ec'), x + 1, y, 4, 1);
      if (dirty && (i % 3 === 1)) F('#8c5628', x + 2 + (i % 2), y);
    }
    const ty = yb - n + 1;
    if (!dirty) {
      F('#ffffff', x + 1, ty, 4, 1);
      F('#3a64ac', x + 2, ty, 2, 1);   // 青花碗心
    } else {
      F('#9e886c', x + 2, ty, 2, 1);
    }
  };
  const nd = dish ? Math.min(8, dish.dirty + dish.up) : 0;
  const nc = dish ? Math.min(8, Math.ceil(8 * dish.clean / Math.max(1, dish.cap))) : 5;
  // 盆內 3/4 俯視清水、水波高光與洗碗泡沫水花
  const water = (x, y, w, h, deepC, midC, hiC) => {
    F(deepC || '#3a6e88', x, y, w, h);
    if (h > 1) F(midC || '#5c9eb8', x, y + 1, w, h - 1);
    if (h > 3) F(hiC || '#7cc0d6', x + 1, y + 2, Math.max(1, w - 2), h - 3);
    // 慢速游動的水面反光線
    const sx = x + 1 + (Math.floor(t * 2.2) % Math.max(1, w - 3));
    F('rgba(255,255,255,0.5)', sx, y + Math.min(1, h - 1), 2, 1);
    if (h >= 4) F('rgba(255,255,255,0.32)', x + w - 3 - (Math.floor(t * 1.6) % Math.max(1, w - 4)), y + h - 2, 2, 1);
    if (washing) {
      // 翻湧的泡沫與飛濺水珠
      for (let k = 0; k < 5; k++) {
        const bx = x + ((k * 4 + Math.floor(t * 4.5)) % Math.max(1, w - 1));
        const by = y + ((k * 2 + Math.floor(t * 3.5)) % Math.max(1, h));
        F(k % 2 ? '#ffffff' : '#dff4fc', bx, by);
      }
      const sp = Math.floor(t * 7) % 4;
      if (sp < 2) {
        F('#dff4fc', x + 1 + sp, y - 2);
        F('#ffffff', x + 3 + (sp ? 2 : 0), y - 3);
      } else if (sp === 2) {
        F('#bfe6f6', x - 1, y - 1);
        F('#dff4fc', x + 4, y - 2);
      }
    }
  };
  // 右牆伸出的竹管引水（靠右側牆 x=319 固定，符合廚房視角）
  const drawBambooSpout = (flow, fancy) => {
    // 牆邊木托架（釘在右牆 x=317..319）
    F('#321c10', 316, 141, 4, 8);
    F(fancy ? '#8a2a1e' : '#6a4428', 317, 142, 3, 6);
    if (fancy) F('#e0b44c', 317, 142, 3, 1);
    // 竹管（從右牆往左伸到水槽正上方 x=304）
    F('#2a4218', 304, 142, 14, 3);
    F('#4c782c', 304, 142, 14, 2);
    F('#7aa846', 305, 142, 12, 1);
    F('#2a4218', 309, 142, 1, 3); F('#2a4218', 314, 142, 1, 3);   // 竹節
    if (fancy) { F('#e0b44c', 310, 142, 1, 2); F('#e0b44c', 315, 142, 1, 2); }   // 銅箍
    // 朝下的竹嘴
    F('#2a4218', 303, 143, 2, 3); F('#4c782c', 303, 143, 1, 2);
    // 水流或水滴＋水面漣漪
    if (flow) {
      for (let y = 146; y < 154; y++) F((y + Math.floor(t * 14)) % 2 ? '#8ed4e8' : '#e4f8ff', 303, y);
      const r = Math.floor(t * 6) % 2;
      F('rgba(255,255,255,0.65)', 302 - r, 154, 3 + r * 2, 1);
    } else {
      const dy = Math.floor(t * 7) % 8;
      if (dy < 7) F('#a8e0f0', 303, 146 + dy);
      else F('rgba(255,255,255,0.7)', 302, 154, 3, 1);
    }
  };
  const nightTint = (x, y, w, h) => {
    if (min != null && typeof innNight === 'function' && innNight(min) && typeof INN_NIGHT_TINT !== 'undefined') F(INN_NIGHT_TINT, x, y, w, h);
  };

  if (lv <= 0) {
    // —— 0 級：地上 3/4 俯視圓形箍鐵木盆＋右後方小木水桶 ——
    // 右後方小木桶（靠牆放著）
    F('rgba(20,8,4,0.22)', 309, 154, 9, 2);
    F('#321c10', 310, 147, 7, 8);
    F('#7c4e2c', 311, 148, 5, 6); F('#9c683e', 311, 148, 2, 6); F('#5e381e', 315, 148, 1, 6);
    F('#4a4e54', 310, 151, 7, 1); F('#7c828a', 311, 151, 2, 1);   // 鐵箍
    F('#5c9eb8', 311, 148, 5, 1); F('#ffffff', 312, 148, 1, 1);   // 桶口水面
    F('#3a2414', 309, 145, 1, 3); F('#3a2414', 317, 145, 1, 3); F('#4a301c', 310, 144, 7, 1);   // 提把
    // 左後方的小矮凳：待洗的碗盤疊在上面（v201：原本只有一塊木板懸在半空）
    F('rgba(20,8,4,0.22)', 290, 163, 7, 1);
    F('#321c10', 291, 153, 10, 4); F('#9c683e', 292, 154, 8, 1); F('#6a4428', 292, 155, 8, 1);
    F('#321c10', 291, 157, 3, 6); F('#7c4e2c', 292, 157, 1, 5);
    // 圓木盆接地投影
    F('rgba(20,8,4,0.26)', 295, 169, 19, 3); F('rgba(20,8,4,0.14)', 294, 170, 21, 2);
    // 圓木盆外側桶身（收底弧形＋木板縫＋雙道鐵箍）
    F('#321c10', 295, 157, 19, 12); F('#321c10', 296, 169, 17, 1);
    F('#7e502c', 296, 162, 17, 7); F('#98643a', 297, 162, 7, 7); F('#643c1e', 308, 162, 5, 7);
    for (let x = 299; x < 312; x += 3) F('#543018', x, 162, 1, 7);   // 桶板接縫
    F('#44484e', 295, 164, 19, 1); F('#44484e', 296, 167, 17, 1);   // 雙道鐵箍
    F('#787e88', 297, 164, 4, 1); F('#787e88', 298, 167, 3, 1);     // 鐵箍高光
    // 3/4 俯視盆口木緣與盆內水面
    F('#a87444', 296, 157, 17, 5); F('#c08c58', 297, 157, 15, 1);
    F('#4a2a14', 297, 158, 15, 4);
    water(298, 159, 13, 3);
    // 搭在盆前緣的小抹布
    F('#d8e2e8', 296, 161, 3, 3); F('#f4f8fa', 296, 161, 2, 2);
    // 待洗疊在左後的矮凳上、洗好疊在右前
    stack(293, 153, Math.min(nd, 6), true);
    F('#5a3820', 311, 167, 7, 2);
    stack(311, 167, Math.min(nc, 5), false);
    nightTint(295, 157, 19, 13); nightTint(310, 147, 7, 8); nightTint(291, 153, 10, 4);   // v201：只補在盆、桶、凳子上，連地板一起補會看到一塊方形
    return;
  }

  // —— 1～3 級共用外框尺寸：靠右牆 x=293..319, y=148..171，10px 深 3/4 俯視檯面＋10px 立面櫃身 ——
  F('rgba(20,8,4,0.28)', 293, 170, 26, 2);
  F('rgba(20,8,4,0.14)', 292, 171, 27, 1);

  if (lv === 1) {
    // —— 1 級：暖木洗碗台（對齊大堂木櫃檯質感與輪廓） ——
    F('#3a2418', 293, 148, 26, 22);                  // 暗色外框
    F('#8a5e3c', 294, 149, 24, 10);                  // 3/4 俯視檯面
    F('#a8764e', 294, 149, 24, 1);                   // 檯面後沿高光
    F('#a0704a', 294, 158, 24, 1);                   // 檯面前緣亮邊
    F('rgba(20,8,4,0.34)', 294, 159, 24, 1);         // 檯面下壓影
    F('#623e24', 294, 160, 24, 9);                   // 前立面木板
    F('#744b2c', 295, 161, 10, 7); F('#744b2c', 307, 161, 10, 7);   // 兩扇門板
    F('#4a2c18', 305, 160, 1, 9);                    // 中縫
    F('#3a2418', 294, 168, 24, 2);                   // 踢腳線
    F('#2a180e', 294, 169, 2, 2); F('#2a180e', 316, 169, 2, 2);   // 檯腳
    // 嵌入檯面偏左的深木水槽（洗碗人右手剛好伸進來）
    F('#3a2212', 296, 151, 13, 7);
    F('#54341c', 297, 151, 11, 1);                   // 槽內後壁厚度
    water(297, 152, 11, 5);
    // 右上小木水杓
    F('#c89a60', 311, 150, 5, 1); F('#a07240', 314, 149, 3, 3); F('#744e28', 315, 150, 1, 1);
    stack(294, 150, nd, true);
    stack(311, 158, nc, false);
    nightTint(293, 148, 26, 22);
    return;
  }

  if (lv === 2) {
    // —— 2 級：青石砌水槽＋右牆竹管引水 ——
    F('#363c40', 293, 148, 26, 22);                  // 青石暗邊
    F('#9ca2a0', 294, 149, 24, 10);                  // 青石檯面
    F('#bcc2be', 294, 149, 24, 1);                   // 石沿受光面
    F('#b2b8b4', 294, 158, 24, 1);                   // 前石緣高光
    F('rgba(20,24,28,0.34)', 294, 159, 24, 1);       // 檯沿陰影
    F('#788080', 294, 160, 24, 10);                  // 青石砌前壁
    // 錯縫青石磚塊與高光
    F('#545c5e', 294, 164, 24, 1); F('#545c5e', 294, 168, 24, 1);
    F('#545c5e', 301, 160, 1, 4); F('#545c5e', 311, 160, 1, 4);
    F('#545c5e', 297, 165, 1, 3); F('#545c5e', 306, 165, 1, 3); F('#545c5e', 314, 165, 1, 3);
    F('#909896', 295, 161, 5, 1); F('#909896', 303, 161, 6, 1); F('#909896', 299, 166, 6, 1);
    // 潮濕石腳的一點青苔
    F('#4c7a44', 294, 168, 2, 2); F('#669854', 295, 168, 1, 1); F('#4c7a44', 315, 169, 2, 1);
    // 深鑿石水槽
    F('#3e4648', 296, 151, 13, 7);
    F('#5e686a', 297, 151, 11, 1);
    water(297, 152, 11, 5, '#346880', '#5496b2', '#78bed6');
    drawBambooSpout(false, false);
    stack(294, 150, nd, true);
    stack(311, 158, nc, false);
    nightTint(293, 148, 26, 22);
    return;
  }

  if (lv >= 4) { drawSink166(F, water, stack, nightTint, nd, nc, t); return; }   // v166：客棧六級才有的第 4 級

  // —— 3 級：朱紅漆木鎏金銅邊檯＋青花瓷盆＋雕架竹泉＋檯面立式雙柱瀝水架 ——
  F('#2c100c', 293, 148, 26, 22);                    // 深漆外框
  F('#8e2c22', 294, 149, 24, 10);                    // 朱紅漆檯面
  F('#d8a842', 294, 149, 24, 1);                     // 後沿鎏金邊
  F('#e8be54', 294, 158, 24, 1);                     // 前沿鎏金邊
  F('rgba(20,6,4,0.38)', 294, 159, 24, 1);           // 檯沿投影
  F('#6a1e16', 294, 160, 24, 9);                     // 朱漆櫃身
  // 兩扇漆木雕格門＋鎏金銅拉環＋銅包角
  F('#52140e', 296, 161, 9, 7); F('#52140e', 307, 161, 9, 7);
  F('#7c241b', 297, 162, 7, 5); F('#7c241b', 308, 162, 7, 5);
  F('#e0b44c', 302, 164, 2, 1); F('#e0b44c', 308, 164, 2, 1);   // 銅環
  F('#f4d878', 294, 160, 2, 1); F('#f4d878', 316, 160, 2, 1);   // 鎏金包角
  F('#d8a842', 294, 167, 24, 1);                                // 下金線
  F('#2c100c', 294, 168, 24, 2);
  F('#2c100c', 294, 169, 2, 2); F('#2c100c', 316, 169, 2, 2);
  // 霽藍青花瓷大洗盆
  F('#24385c', 295, 150, 15, 8);
  F('#eef2f8', 296, 151, 13, 6);
  // 青花瓷口纏枝藍紋
  F('#2f58a8', 297, 151, 2, 1); F('#2f58a8', 301, 151, 3, 1); F('#2f58a8', 306, 151, 2, 1);
  F('#2f58a8', 296, 153, 1, 2); F('#2f58a8', 308, 153, 1, 2);
  F('#4a78c4', 298, 156, 9, 1);
  water(297, 152, 11, 4, '#3e84a4', '#66b2cc', '#94dcf0');
  // 檯面後右立式雙柱木瀝水架（雙柱牢牢立在檯面上 y=149，絕不懸空！）
  F('#3a2010', 309, 141, 1, 9); F('#3a2010', 317, 141, 1, 9);   // 左右立柱落地於檯面
  F('#6a3a20', 309, 142, 9, 1); F('#5a3018', 309, 147, 9, 1);   // 上下橫檔
  for (let k = 0; k < 3; k++) {                                  // 架上立著三只潔淨青花瓷盤
    F('#f6f4ee', 311 + k * 2, 143, 1, 4);
    F('#3a64ac', 311 + k * 2, 144, 1, 1);
  }
  drawBambooSpout(true, true);
  stack(294, 150, nd, true);
  stack(311, 158, nc, false);
  nightTint(293, 148, 26, 22);
}
if (typeof window !== 'undefined') window.drawSink163 = drawSink163;

// ===== [v166sink] 洗碗台第 4 級（客棧六級才買得到）：白玉檯面紫檀櫃、青玉蓮盆、銅龍頭吐泉 =====
// 用途：作者 2026-12-20「洗碗台第四級 +100%，設計跟角度照目前的設計畫」。外框、視角和 1～3 級一樣（靠右牆 x=293..319、y=148..171，
//   10px 深 3/4 俯視檯面＋10px 立面櫃身），待洗、洗好的碗盤疊在同樣的位置
//  ・檯面：白玉，前後沿鎏金；櫃身：紫檀，兩扇門板上有金色雲紋，銅包角
//  ・洗盆：青玉蓮花盆，盆裡浮一片小荷葉，水面偶爾冒一縷白氣
//  ・引水：右牆伸出銅管，管口是龍頭，一直吐清泉；檯面後右是紫檀金頂瀝水架，架上三只金邊白瓷盤
function drawSink166(F, water, stack, nightTint, nd, nc, t) {
  F('#2a1a1e', 293, 148, 26, 22);                    // 外框
  F('#e6e2d6', 294, 149, 24, 10);                    // 白玉檯面
  F('#f8f6ee', 294, 149, 24, 1);                     // 後沿受光
  F('#d8a842', 294, 149, 24, 1);                     // 後沿鎏金
  F('#cfcabc', 294, 156, 24, 2);                     // 檯面前段的玉色漸層
  F('#e8be54', 294, 158, 24, 1);                     // 前沿鎏金
  F('rgba(20,6,10,0.38)', 294, 159, 24, 1);          // 檯沿投影
  // 玉面上的淡青玉脈
  F('#c4d8cc', 312, 150, 3, 1); F('#c4d8cc', 314, 151, 2, 1); F('#c4d8cc', 296, 157, 4, 1);
  // 紫檀櫃身＋兩扇門板
  F('#3e1e28', 294, 160, 24, 9);
  F('#2c1218', 296, 161, 9, 7); F('#2c1218', 307, 161, 9, 7);
  F('#56283a', 297, 162, 7, 5); F('#56283a', 308, 162, 7, 5);
  // 門板上的金色雲紋（兩朵對稱的捲雲）
  const cloud = (x, y, flip) => {
    const d = flip ? -1 : 1;
    F('#e0b44c', x, y + 1, 1, 1); F('#e0b44c', x + d, y, 1, 1); F('#e0b44c', x + 2 * d, y, 1, 1);
    F('#e0b44c', x + 3 * d, y + 1, 1, 1); F('#e0b44c', x + 2 * d, y + 2, 1, 1); F('#f4d878', x + 1 * d, y + 2, 1, 1);
  };
  cloud(298, 163, false); cloud(313, 163, true);
  F('#e0b44c', 304, 164, 1, 1); F('#e0b44c', 307, 164, 1, 1);   // 銅拉環
  F('#f4d878', 294, 160, 2, 1); F('#f4d878', 316, 160, 2, 1);   // 鎏金包角
  F('#d8a842', 294, 167, 24, 1);                                // 下金線
  F('#2a1a1e', 294, 168, 24, 2);
  F('#2a1a1e', 294, 169, 2, 2); F('#2a1a1e', 316, 169, 2, 2);
  // 青玉蓮花盆：外緣八瓣，盆身青玉
  F('#1e4a44', 295, 150, 15, 8);
  F('#6fb4a2', 296, 151, 13, 6);
  F('#9cd4c4', 296, 151, 13, 1);                     // 盆口亮緣
  for (const x of [296, 299, 302, 305, 308]) F('#c8ece0', x, 150, 2, 1);   // 蓮瓣尖
  F('#3e8a7a', 296, 156, 13, 1);
  water(297, 152, 11, 4, '#2e7e98', '#5cb0cc', '#9ae4f4');
  // 浮在水上的小荷葉
  F('#3a7a34', 299, 154, 3, 1); F('#56a046', 300, 154, 2, 1); F('#3a7a34', 300, 155, 1, 1);
  // 水面冒的一縷白氣（慢慢往上飄、淡掉）
  const k = (t * 0.6) % 1;
  F(`rgba(236,250,246,${(0.55 * (1 - k)).toFixed(2)})`, 302 + Math.round(Math.sin(t * 2) * 1), 150 - Math.round(k * 6), 1, 2);
  F(`rgba(236,250,246,${(0.35 * (1 - k)).toFixed(2)})`, 305 + Math.round(Math.cos(t * 2) * 1), 149 - Math.round(k * 5), 1, 1);
  // 紫檀金頂瀝水架（雙柱立在檯面上 y=149）
  F('#2c1218', 309, 141, 1, 9); F('#2c1218', 317, 141, 1, 9);
  F('#e0b44c', 309, 140, 1, 1); F('#e0b44c', 317, 140, 1, 1);   // 金柱頂
  F('#56283a', 309, 142, 9, 1); F('#3e1e28', 309, 147, 9, 1);
  for (let i = 0; i < 3; i++) {
    F('#fbfaf6', 311 + i * 2, 143, 1, 4);
    F('#e0b44c', 311 + i * 2, 143, 1, 1);             // 金邊
    F('#3a64ac', 311 + i * 2, 145, 1, 1);
  }
  // 右牆的銅管和龍頭，一直吐清泉
  F('#3a2414', 316, 141, 4, 8);                      // 牆上的木托
  F('#7a4a20', 317, 142, 3, 6); F('#e0b44c', 317, 142, 3, 1);
  F('#5a3a14', 304, 142, 14, 3);                     // 銅管
  F('#b8862c', 304, 142, 14, 2);
  F('#e8c060', 305, 142, 12, 1);
  F('#5a3a14', 310, 142, 1, 3); F('#5a3a14', 314, 142, 1, 3);   // 管箍
  // 龍頭（朝左，張口往下吐水）
  F('#5a3a14', 301, 141, 4, 4);
  F('#c8962e', 302, 141, 3, 3);
  F('#f4d878', 302, 141, 2, 1);                      // 額頭高光
  F('#5a3a14', 300, 140, 2, 1); F('#c8962e', 299, 139, 2, 1);   // 龍角
  F('#d82a1a', 303, 142, 1, 1);                      // 龍眼
  F('#5a3a14', 301, 144, 3, 1);                      // 下顎
  for (let y = 145; y < 154; y++) F((y + Math.floor(t * 14)) % 2 ? '#8ed4e8' : '#e4f8ff', 302, y);
  const r = Math.floor(t * 6) % 2;
  F('rgba(255,255,255,0.7)', 301 - r, 154, 3 + r * 2, 1);
  stack(294, 150, nd, true);
  stack(311, 158, nc, false);
  nightTint(293, 148, 26, 22);
}
if (typeof window !== 'undefined') window.drawSink166 = drawSink166;

// ===== [v166icon] 客棧頁等級格子用的小圖示：桌子、灶台、人手、宮燈 =====
// 用途：作者 2026-12-20「客棧等級那一段用圖示＋文字整理」。放進 Icon51.ING，iconImg('table166') 這樣用（v246 從 8×8 重畫成 16×16，跟旁邊的灶台、床、鋤頭圖示一樣細）
Object.assign(Icon51.ING, {
  // 方桌，桌上一碗熱的，底下一張長凳
  table166: [(P) => P.dots(['.....wwwwww.....', '.....bwyywb.....', '......WWWW......', '.hhhhhhhhhhhhhn.', '.nnnnnnnnnnnnnN.', '.NNNNNNNNNNNNNN.', '..nN........nN..', '..nN........nN..', '..nN..hhhh..nN..', '..nN..nnnN..nN..', '..nN..n..N..nN..', '..NN..n..N..NN..'], 0, 2), { w: '#fffaf0', b: '#5c94d8', y: '#ffd860', W: '#c8d4e4', h: '#e8b878', n: '#c08448', N: '#784a24' }],
  // 磚砌的灶，鍋蓋蓋著，灶口看得到火
  stove166: [(P) => P.dots(['....nn..........', '...mmmmmmmmmm...', '..mhhMMMMMMMMM..', '...MMMMMMMMMM...', '.llllllllllllll.', '.bbbBbbbbBbbbbB.', '.bbkkkkkkkkkbbB.', '.Bbkkkkfkkkkbbb.', '.bbkkffyfkkkbBB.', '.bbkkfyyyffkbbB.', '.BbkfyyyyyfkbbB.', '.bbrffyyyffrbBB.', '.bbbbbbbbbbbbbB.', '.BBBBBBBBBBBBBB.'], 0, 1), { n: '#a87444', m: '#8c94a8', h: '#c8ccd8', M: '#4c5468', l: '#e89470', b: '#c86848', B: '#8c3c28', k: '#1c1018', f: '#f88c30', y: '#ffe060', r: '#d84424' }],
  // 戴頭巾的跑堂
  staff166: [(P) => P.dots(['.....bbbbbb.....', '....bbbbbbbb....', '....bBBBBBBb....', '....nssssssn....', '....nskssksn....', '....nssssssn....', '.....ssrrss.....', '......SssS......', '....bbwssWbb....', '...bbbwwwWbbB...', '..bbbbwwwWbbBB..', '..bbBbwwwWbBBB..', '..ssBbwwwWbBss..', '....bbwwwWbB....'], 0, 1), { b: '#5c94d8', B: '#34609c', n: '#4c3428', s: '#fbd4ac', k: '#2c1c18', r: '#e04c3c', S: '#dca47c', w: '#ffffff', W: '#d0d8e4' }],
  // 宮燈，跟裝潢的宮燈同一張圖
  lamp166:  [(P) => P.dots(['.......nn.......', '......nnnn......', '......YyyY......', '....hrrrrrrR....', '...hrrYeeYrrR...', '..hrrYeeeeYrrR..', '..hrrYeeeeYrrR..', '..hrrYeeeeYrrR..', '..rrrYeeeeYrRR..', '...rrrYeeYrRR...', '....RrrrrrRR....', '......YyyY......', '.......yy.......', '......y.Yy......'], 0, 1), { n: '#7c4c24', Y: '#c8861c', y: '#ffd858', h: '#ff8c6c', r: '#e8402c', R: '#a82018', e: '#fff8c8' }],
});

;
// ===== [v166flame] 紅綃情焰舞的特效：一紅一粉兩道火焰像兩條紅袖從身邊甩出去，打中時炸開 =====
// 用途：作者 2026-12-20「特效也改成兩道火焰，一道紅色一道粉色的感覺」。招式在 battle-11 [v166heart]，拆成兩段出手，各叫一次 Explore.cast：
//  ・qingyan166r：第一段（物理），紅色火焰，從上方繞一個彎飛過去，打中時一圈火環加火星
//  ・qingyan166p：第二段（術法），粉色火焰，從下方繞過去，跟紅色那道交錯；打中時多飄出幾顆小愛心
//  ・兩次出手的特效本來就會錯開 0.22 秒（Explore.cast 的 castSeq），所以看起來是紅的先到、粉的緊跟著
//  ・出招動作照旋袖原本的甩袖（POSE39.skill 的 ribbon）
(function () {
  const RED = ['#c81010', '#ff5a18', '#ffe070'], PINK = ['#ff4fa8', '#ffb0dc', '#ffffff'];
  // 一顆 5×4 的小愛心
  const HEART = [[-2, 0], [-1, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]];
  const heart = (g, x, y, c, a) => { g.globalAlpha = a; g.fillStyle = c; for (const [dx, dy] of HEART) g.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1); g.globalAlpha = 1; };
  // 火焰飛的路線：直直過去再加一個彎，side 是往上彎（-1）或往下彎（1）
  const path = (e, t, q, side) => {
    const x = FX.lerp(e.from.x + 6, t.x, q), y = FX.lerp(e.from.y - 8, t.y, q);
    return { x, y: y + side * Math.sin(q * Math.PI) * 16 };
  };
  const flame = (cols, side, hearts) => function (g, e, p) {
    for (const t of e.to) {
      const q = FX.seg(p, 0, 0.5);
      if (q > 0 && q < 1) {
        // 拖著一條越來越細的火尾巴，像甩出去的袖子
        for (let k = 9; k >= 0; k--) {
          const qq = q - k * 0.035;
          if (qq <= 0) continue;
          const pt = path(e, t, qq, side), f = 1 - k / 10;
          FX.glow(g, pt.x, pt.y, 2 + 6 * f, cols[0], 0.25 + 0.55 * f);
          if (k < 4) FX.glow(g, pt.x, pt.y, 1 + 3 * f, cols[1], 0.8 * f);
        }
        const hd = path(e, t, q, side);
        g.globalAlpha = 1; g.fillStyle = cols[2]; g.fillRect(Math.round(hd.x) - 1, Math.round(hd.y) - 1, 2, 2);
        if (Math.random() < 0.5) Explore.sparks.push({ x: hd.x, y: hd.y, vx: U.rand(-12, 6), vy: U.rand(-14, 4), g: 0, t: 0, life: 0.35, c: cols[Math.random() < 0.5 ? 0 : 1], s: 1 });
      }
      if (q >= 1) {
        const r = FX.seg(p, 0.5, 0.95);
        FX.ring(g, t.x, t.y, 4 + r * 18, 3 * (1 - r) + 0.5, cols[0], 1 - r);
        FX.glow(g, t.x, t.y, 13 * (1 - r) + 2, cols[1], 0.75 * (1 - r));
        FX.once(e, 'b' + t.x, () => Explore.burst(t.x, t.y, 14, cols, 70, 0.5));
        FX.once(e, 'snd', () => { if (!Explore.headless) Sfx.play('x_boomfire', 0, 0.6); });   // v209：火打中的那一下
        if (hearts) {
          for (let i = 0; i < 4; i++) {
            const a = (e.seed + i * 97) % 360 * Math.PI / 180, d = 6 + r * 12;
            heart(g, t.x + Math.cos(a) * d, t.y - 4 - r * 14 + Math.sin(a) * 4, i % 2 ? cols[0] : cols[1], 1 - r);
          }
        }
      }
    }
  };
  VFX.qingyan166r = flame(RED, -1, false);
  VFX.qingyan166p = flame(PINK, 1, true);
  VFX_LIFE.qingyan166r = 0.8;
  VFX_LIFE.qingyan166p = 0.85;
  Object.assign(Explore.fxHit, { qingyan166r: 0.5, qingyan166p: 0.5 });
  if (typeof POSE39 !== 'undefined' && POSE39.skill) Object.assign(POSE39.skill, { qingyan166r: 'ribbon', qingyan166p: 'ribbon' });
})();

;
// ===== [v174live] 各地圖的動態背景：飛劍、轉動的齒輪、瀑布、流星、仙鶴、魚群等，畫在背景之後、人物之前 =====
// 用途：2026-12-21 作者：「把各地圖像熔岩河這樣應該要有動態背景的地方，增加動態背景。例如劍冢，偶爾可以有幾隻飛劍在背後飛過」
// - 每一層登記在 Explore.deco[層的代號]（explore.js 的 Explore.draw 畫完背景就呼叫）；q5 熔岩深淵在上面的 v156place
// - 小工具：pass 每隔幾秒出現一次的東西（飛劍、流星、烏鴉、仙鶴）、glints 水面閃光、bubbles 氣泡、smoke 煙、gears 齒輪（用 BG43.gear 照原本的參數預先畫好每個角度）
// - 各層做了什麼寫在 LIVE 表每一列的註解；要調位置就改那一列的座標（背景是 320×180）
(function () {
  if (typeof document === 'undefined') return;
  const R0 = Math.round, TAU = Math.PI * 2;
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // 每隔 period 秒出現一次、每次 dur 秒：回傳 { k 第幾次, p 進度 0～1 }，沒輪到就是 null（一開始 0.5 秒後出現第一次）
  const pass = (t, period, dur, off) => { const u = t + period - 0.5 - (off || 0), k = Math.floor(u / period), p = (u - k * period) / dur; return p >= 0 && p < 1 ? { k, p } : null; };
  // 從畫面一邊飛到另一邊：draw(x, y, dir, k, p)
  const cross = (t, o, draw) => {
    const e = pass(t, o.period, o.dur, o.off); if (!e) return;
    const dir = o.dir || (hash(e.k + (o.seed || 0)) < 0.5 ? 1 : -1);
    const x = dir > 0 ? -24 + 368 * e.p : 344 - 368 * e.p;
    const y = o.y0 + (o.y1 - o.y0) * hash(e.k * 3.7 + (o.seed || 0)) + (o.rise || 0) * e.p;
    if (o.snd && e.p > 0.12) Amb180.hit(o.snd, e.k + ':' + (o.seed || 0), x);   // v180：飛進畫面時的聲音（audio-03 的 v180amb）
    draw(x, y, dir, e.k, e.p);
  };
  const alpha = (g, a, fn) => { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.max(0, Math.min(1, a)); try { fn(); } finally { g.globalAlpha = a0; } };

  // ---------- 會動的小東西 ----------
  // 飛劍：劍身、劍格、後面拖一道光
  const sword = (g, x, y, dir, c, tr) => {
    for (let i = 0; i < 16; i++) alpha(g, 0.6 * (1 - i / 16), () => rr(g, x - dir * (8 + i * 2) - 1, y, 3, 2, tr));
    rr(g, x - 6, y, 13, 2, c); rr(g, x - 6, y, 13, 1, '#ffffff'); rr(g, x + dir * 7 - (dir < 0 ? 1 : 0), y, 2, 1, '#ffffff');   // 劍身和劍尖
    rr(g, x - dir * 7, y - 2, 1, 6, '#e8c060'); rr(g, x - dir * 10 - (dir < 0 ? 0 : 1), y, 3, 2, '#8a6030');   // 劍格、劍柄
  };
  const swords = (g, t, o) => cross(t, Object.assign({ snd: 'sword' }, o), (x, y, dir, k) => {
    const n = hash(k * 1.3) < 0.35 ? 3 : 1;
    for (let i = 0; i < n; i++) sword(g, x - dir * i * 22, y + (i === 1 ? -9 : i === 2 ? 8 : 0), dir, o.c || '#dff4ff', o.tr || '#8fd0ff');
  });
  // 鳥：兩格拍翅
  const bird = (g, x, y, t, c, big) => {
    const up = Math.floor(t * 5) % 2;
    rr(g, x, y, big ? 3 : 2, 1, c);
    if (up) { rr(g, x - 2, y - 1, 2, 1, c); rr(g, x + (big ? 3 : 2), y - 1, 2, 1, c); if (big) { rr(g, x - 4, y - 2, 2, 1, c); rr(g, x + 5, y - 2, 2, 1, c); } }
    else { rr(g, x - 2, y + 1, 2, 1, c); rr(g, x + (big ? 3 : 2), y + 1, 2, 1, c); if (big) { rr(g, x - 3, y + 2, 1, 1, c); rr(g, x + 5, y + 2, 1, 1, c); } }
  };
  // 三隻烏鴉繞著月亮 (mx, my) 打轉
  const crowRing = (g, t, mx, my) => { for (let i = 0; i < 3; i++) { const a = t * (0.5 + i * 0.08) + i * 2; bird(g, mx + Math.cos(a) * (30 + i * 9), my - 4 + Math.sin(a) * (8 + i * 3), t + i * 0.2, '#100404', i === 0); } };
  const near = (g, id, t) => Explore.near(g, id, t);   // 前面畫的那些（鳥、雲、流星、飛劍）從屋簷、樹、山崖後面過
  const wet = () => (Stage140.S.on ? Village141.wx(Stage140.S.scene) !== 'sunny' : !!(Explore.bg[Amb180.at] || {}).wet);   // v235：正在下雨下雪的樓層（鳥不飛、天燈不升）
  const birds = (g, t, o) => !wet() && cross(t, Object.assign({ snd: /^(q|mk_)/.test(Amb180.at) ? 'bat' : 'crow' }, o), (x, y, dir, k) => {
    const n = o.n || 1 + Math.floor(hash(k * 2.1) * 3);
    for (let i = 0; i < n; i++) bird(g, x - dir * i * 9, y + ((i * 5) % 7) - 3 + Math.sin(t * 2 + i) * 1.5, t + i * 0.13, o.c || '#0c0a10', o.big);
  });
  // 仙鶴：白身、長頸、黑翅尖、紅頂
  const crane = (g, x, y, dir, t) => {
    const up = Math.floor(t * 3) % 2;
    rr(g, x - 3, y, 7, 2, '#f8f4ec'); rr(g, x + dir * 4, y - 1, 3, 1, '#f8f4ec'); rr(g, x + dir * 7, y - 1, 1, 1, '#e04030'); rr(g, x + dir * 8, y - 1, 2, 1, '#3a3430');
    rr(g, x - dir * 6, y + 1, 3, 1, '#3a3430');
    if (up) { rr(g, x - 2, y - 3, 5, 2, '#ffffff'); rr(g, x - 3, y - 5, 4, 2, '#f0ece4'); rr(g, x - 4, y - 6, 2, 1, '#2a2620'); }
    else { rr(g, x - 2, y + 2, 5, 2, '#ece8e0'); rr(g, x - 3, y + 4, 4, 1, '#2a2620'); }
  };
  const cranes = (g, t, o) => cross(t, Object.assign({ snd: 'crane' }, o), (x, y, dir, k) => { const n = 1 + Math.floor(hash(k * 5.3) * 3); for (let i = 0; i < n; i++) crane(g, x - dir * i * 18, y + (i % 2 ? 8 : 0) - i * 3, dir, t + i * 0.2); });
  // 流星（下雨下雪的晚上天上都是雲，沒有流星）
  const meteor = (g, t, o) => {
    const e = !wet() && pass(t, o.period, o.dur || 0.9, o.off); if (!e) return;
    Amb180.hit('meteor', e.k + ':' + (o.seed || 0), 40 + hash(e.k * 9.1 + (o.seed || 0)) * 260);
    const x0 = 40 + hash(e.k * 9.1 + (o.seed || 0)) * 260, y0 = (o.y0 || 4) + hash(e.k * 4.3) * ((o.y1 || 50) - (o.y0 || 4));
    const x = x0 - e.p * 70, y = y0 + e.p * 34, a = Math.sin(e.p * Math.PI);
    for (let i = 0; i < 14; i++) alpha(g, a * (1 - i / 14), () => rr(g, x + i * 2, y - i, i < 2 ? 2 : 1, 1, i < 3 ? '#ffffff' : (o.c || '#c8dcff')));
  };
  // 水面的閃光：一小段一小段橫的亮線，各自一明一暗
  const glints = (g, t, x0, y0, w, h, n, c, seed) => {
    for (let i = 0; i < n; i++) {
      const s = (seed || 0) + i * 7.31, slot = Math.floor(t * 0.5 + hash(s) * 9), ph = (t * 0.5 + hash(s) * 9) % 1;
      const x = x0 + hash(s + slot * 1.7) * w, y = y0 + hash(s * 2.3 + slot) * h;
      alpha(g, Math.sin(ph * Math.PI) * 0.8, () => rr(g, x, y, 2 + R0(hash(s) * 3), 1, c));
    }
  };
  // 往一個方向流的水：亮短線順著流
  const flow = (g, t, x0, y0, w, h, n, c, vx, seed) => {
    for (let i = 0; i < n; i++) {
      const s = (seed || 0) + i * 3.17, x = x0 + ((hash(s) * w + t * vx * (0.6 + hash(s * 5) * 0.8)) % w + w) % w, y = y0 + hash(s * 2.9) * h;
      alpha(g, 0.35 + 0.4 * hash(s * 7), () => rr(g, x, y, 3 + R0(hash(s * 4) * 4), 1, c));
    }
  };
  // 氣泡：dirY -1 往上
  const bubbles = (g, t, x0, x1, y0, y1, n, c, sp, seed) => {
    for (let i = 0; i < n; i++) {
      const s = (seed || 0) + i * 5.77, ph = (t * (sp || 0.2) * (0.6 + hash(s) * 0.8) + hash(s * 3)) % 1;
      const x = x0 + hash(s * 1.9) * (x1 - x0) + Math.sin(t * 2 + i) * 1.5, y = y1 - (y1 - y0) * ph;
      alpha(g, Math.sin(ph * Math.PI) * 0.75, () => { rr(g, x, y, 2, 2, c); rr(g, x, y, 1, 1, '#ffffff'); });
    }
  };
  // 往上飄的煙
  const smoke = (g, t, x, y, n, c, hgt, drift, sp) => {
    for (let i = 0; i < n; i++) {
      const ph = (t * (sp || 0.25) + i / n) % 1, w = 2 + R0(ph * 5);
      alpha(g, (1 - ph) * 0.5, () => rr(g, x + Math.sin(t * 1.3 + i * 2) * 2 + (drift || 0) * ph - w / 2, y - ph * (hgt || 30), w, Math.max(1, w - 1), c));
    }
  };
  // 飄過的薄雲：中間厚、兩頭拖成一絲一絲的，邊緣用網點散開（每一種先畫好一張存起來，每格只貼上去）
  const WISP = new Map();
  const wisp = (c, w, seed) => {
    const key = c + '|' + w + '|' + seed; let k = WISP.get(key); if (k) return k;
    const W = Math.max(8, R0(w)), H = 13, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    k = PX.canvas(W, H); const q = k.getContext('2d'); q.fillStyle = c;
    const n1 = (u) => { const i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return hash(i * 1.7 + seed * 3.1) * (1 - s) + hash((i + 1) * 1.7 + seed * 3.1) * s; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W, thick = Math.pow(Math.sin(Math.PI * u), 0.55) * (0.2 + 0.95 * n1(x / 11)), v = y - 8;
      const body = v < 0 ? 1.5 * (1 + v / (7.5 * thick + 0.5)) : 1.5 * (1 - v / (2.8 * thick + 0.6));                 // 上面一團一團的，下面平
      const streak = Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.06 - 0.03))) * (0.7 - Math.abs(v + 1 - 3 * n1(x / 31 + 9)) * 0.55);   // 旁邊拖出去的一絲
      if (Math.max(body, streak) > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) q.fillRect(x, y, 1, 1);
    }
    WISP.set(key, k); return k;
  };
  const cloud = (g, t, y, sp, c, a, w, seed) => {
    const W = 320 + w * 2, x = ((t * sp + hash(seed || 1) * W) % W) - w;
    alpha(g, a, () => g.drawImage(wisp(c, w, seed || 1), R0(x), R0(y) - 7));
  };
  // 往下掉的東西（竹葉、灰塵）
  const fall = (g, t, n, c, o) => {
    for (let i = 0; i < n; i++) {
      const s = i * 4.21 + (o.seed || 0), ph = (t * (o.sp || 0.12) * (0.7 + hash(s) * 0.6) + hash(s * 2)) % 1;
      const x = hash(s * 3.3) * 320 + (o.drift || 0) * ph + Math.sin(t * 2 + i) * 3, y = (o.y0 || 0) + ph * ((o.y1 || 150) - (o.y0 || 0));
      alpha(g, Math.sin(ph * Math.PI) * (o.a || 0.8), () => rr(g, x, y, o.w || 2, o.h || 1, c));
    }
  };
  // 虎牢古關的冬天：風把雪粉貼著地捲過去，crest 裡 [x, y] 是牆頭、屋脊，雪也從那裡一陣一陣吹散；dir 1 往右、-1 往左
  const snowDrift = (g, t, dir, y0, y1, crest, seed) => {
    fall(g, t, 12, '#c8a2ac', { y0, y1, sp: 0.42, drift: 170 * dir, w: 6, a: 0.34, seed }); fall(g, t, 12, '#f0d2cc', { y0, y1, sp: 0.55, drift: 190 * dir, w: 2, a: 0.6, seed: seed + 40 });
    crest.forEach(([x, y], k) => { const gust = Math.sin(t * 0.7 + k * 1.9); if (gust <= 0) return; for (let i = 0; i < 9; i++) { const ph = (t * 0.5 + i / 9 + hash(k * 3.1 + i)) % 1; alpha(g, gust * (1 - ph) * 0.62, () => rr(g, x + dir * (ph * 34 + hash(i * 2.3 + k) * 8), y - Math.sin(ph * 4 + i) * 2.4 + ph * ph * 7, ph < 0.4 ? 2 : 1, 1, i % 3 ? '#d8b8bc' : '#f4dcd4')); } });
  };
  // 一圈一圈往外擴的光環
  const rings = (g, t, cx, cy, r0, r1, c, sp, squash) => {
    for (let k = 0; k < 2; k++) {
      const ph = (t * (sp || 0.25) + k * 0.5) % 1, r = r0 + (r1 - r0) * ph, n = Math.max(16, R0(r * 1.6));
      alpha(g, (1 - ph) * 0.6, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU; rr(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * (squash || 1), 1, 1, c); } });
    }
  };
  // 一明一暗的十字閃光
  const flare = (g, x, y, a, c) => alpha(g, a, () => { rr(g, x - 2, y, 5, 1, c); rr(g, x, y - 2, 1, 5, c); rr(g, x, y, 1, 1, '#ffffff'); });

  // ---------- 齒輪：照背景原本的參數，把每個角度預先畫好 ----------
  const GEARS = {
    y1: [[98, 36, 11, '#3a2c1e', { teeth: 10, spokes: 4, shadow: false, rot: 0.35, fat: true }], [222, 30, 10, '#3a2c1e', { teeth: 10, spokes: 4, shadow: false, rot: 0.1, fat: true }], [88, 72, 20, '#4c3a28', { teeth: 14, spokes: 5, shadow: false, rot: 0.2, fat: true }], [232, 66, 22, '#483828', { teeth: 16, spokes: 6, shadow: false, rot: 0.4, fat: true }], [162, 24, 17, '#5a442a', { teeth: 12, spokes: 4, rot: 0.15, fat: true }],
      [36, 52, 21, '#9e763c', { teeth: 14, spokes: 6, verdigris: true, rot: 0.1, fat: true }], [67, 79, 13, '#b88c48', { teeth: 10, spokes: 4, rot: 0.45, core: '#4ce8f8', fat: true }], [18, 92, 12, '#785a34', { teeth: 10, holes: 'holes', rot: 0.22, fat: true }],
      [272, 48, 24, '#a67c40', { teeth: 16, spokes: 6, verdigris: true, rot: 0.25, fat: true }], [298, 86, 14, '#c0944c', { teeth: 11, spokes: 5, rot: 0.08, fat: true }], [242, 84, 11, '#7c5c34', { teeth: 9, spokes: 4, core: '#4ce8f8', rot: 0.3, fat: true }], [162, 50, 10, '#b48844', { teeth: 9, spokes: 4, rot: 0.5, fat: true }],
      [134, 92, 8, '#96703a', { teeth: 9, spokes: 4, holes: 'spokes', rot: 0.2, fat: true }], [188, 46, 7, '#a87e42', { teeth: 8, spokes: 4, holes: 'spokes', rot: 0.6, fat: true }]],
    y2: [[114, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.3, fat: true }], [206, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.1, fat: true }],
      [160, 26, 46, '#9c7238', { teeth: 24, toothLen: 5, spokes: 8, core: '#4ef0ff', verdigris: true, rot: 0.12, fat: true }], [82, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.38, fat: true }], [238, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.2, fat: true }],
      [52, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.15, fat: true }], [268, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.5, fat: true }]],
    y2b: [[58, 92, 16, '#8e6a38', { teeth: 12, spokes: 5, verdigris: true, rot: 0.2, fat: true }], [28, 106, 10, '#725630', { teeth: 9, spokes: 4, rot: 0.5, fat: true }], [276, 44, 21, '#a47c40', { teeth: 15, spokes: 6, verdigris: true, rot: 0.14, fat: true }],
      [299, 80, 13, '#bc924c', { teeth: 10, spokes: 4, rot: 0.42, fat: true }], [262, 88, 11, '#7a5c32', { teeth: 9, spokes: 4, rot: 0.1, fat: true }]],
    y3: [[160, 44, 14, '#7a5a30', { teeth: 12, spokes: 4, rot: 0.2, fat: true }], [180, 56, 8, '#9a723a', { teeth: 8, spokes: 4, rot: 0.5, fat: true }]],
  };
  // 每個角度一張小圖，一整層最多二十幾 MB：只留最近兩層的（走進王房的那段過場同時要畫兩層），逛完整座地宮才不會一直占著
  const gearCache = {}, gearIds = [];
  const gearKeep = (id) => {
    if (gearIds[0] === id) return;
    const i = gearIds.indexOf(id); if (i >= 0) gearIds.splice(i, 1);
    gearIds.unshift(id);
    for (const old of gearIds.splice(2)) for (const k in gearCache) if (k.startsWith(old + ':')) delete gearCache[k];
  };
  // 作者 12-21：「原本地圖齒輪就用動態齒輪代替，避免旋轉時還可以看到背後靜態背景」
  //   bare(id) 是同一張背景、但不畫會轉的那幾個齒輪和水車；有齒輪的層先鋪這一張，再畫會轉的
  //   （Explore.bgFor 的快取不動，縮圖、劇情場景這些只拿靜態圖的地方照舊看得到齒輪）
  const bareCache = {};
  const bare = (id) => {
    const k = After201.key(id, id); if (bareCache[k]) return bareCache[k];   // 打倒頭目以後背景會變的，前後各存一張
    const B = window.BG43, L = GEARS[id] || [], og = B.gear, ow = B.waterwheel, keep = Explore.bg[id];
    const off = PX.canvas(320, 180).getContext('2d');   // 要拿掉的照樣畫，只是畫到別張去，後面用到的亂數才會跟原本一樣
    B.gear = function (g, x, y, r) { const a = Array.prototype.slice.call(arguments); if (L.some((q) => q[0] === x && q[1] === y && q[2] === r)) a[0] = off; return og.apply(this, a); };
    if (id === 'y2b') B.waterwheel = function () { const a = Array.prototype.slice.call(arguments); a[0] = off; return ow.apply(this, a); };
    let c;
    // 走 Explore.bgFor 重畫一次（後面幾層的調色才會一樣），畫完把原本的快取放回去
    try { delete Explore.bg[id]; c = Explore.bgFor(id).c; } finally { B.gear = og; B.waterwheel = ow; if (keep) Explore.bg[id] = keep; else delete Explore.bg[id]; }
    return (bareCache[k] = c);
  };
  const gears = (g, t, id, from = 0, to = 99) => {   // from～to：只畫這幾個（中間要夾一層東西的時候用）
    const L = GEARS[id], B = window.BG43; if (!L || !B || !B.gear) return;
    gearKeep(id);
    if (!from) g.drawImage(bare(id), 0, 0);
    L.forEach((q, i) => {
      if (i < from || i >= to) return;
      const [x, y, r, col, o] = q, step = 0.07, sp = (i % 2 ? -1 : 1) * 9 / r;   // 小的轉得快，相鄰的反著轉
      const n = R0(TAU / step), fi = ((Math.floor(t * sp / step) % n) + n) % n, key = id + ':' + i + ':' + fi, pad = r + 12;
      let c = gearCache[key];
      if (!c) { c = gearCache[key] = PX.canvas(pad * 2, pad * 2); B.gear(c.getContext('2d'), pad, pad, r, col, Object.assign({}, o, { rot: (o.rot || 0) + fi * step, fresh: true })); }
      g.drawImage(c, x - pad, y - pad);
    });
  };
  // 站在齒輪前面的東西（art-09 的 P.gearFront 記下形狀）：顏色從調過色的 bare 拿，蓋在會轉的齒輪上面
  const frontCache = {};
  const front = (g, id, part = id) => {   // part：同一張圖不只一層的時候，是哪一層
    const k = After201.key(id, id) + ':' + part, b = bare(id), m = Explore.gearFront && Explore.gearFront[part]; if (!m) return;
    let c = frontCache[k]; if (!c) { c = frontCache[k] = PX.canvas(320, 180); const q = c.getContext('2d'); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(b, 0, 0); }
    g.drawImage(c, 0, 0);
  };
  // 水車：每十二分之一圈長得一樣，分成十張小圖輪流換，光一直從左上來
  const wheelC = [];
  const wheel = (g, t, cx, cy, r) => {
    const B = window.BG43; if (!B || !B.waterwheel) return;
    const n = 10, a = TAU / 12 / n, fi = Math.floor(t * 0.35 / a) % n, pad = r + 20; let c = wheelC[fi];
    if (!c) { c = wheelC[fi] = PX.canvas(pad * 2, pad * 2); B.waterwheel(c.getContext('2d'), pad, pad, r, fi * a); }
    g.drawImage(c, cx - pad, cy - pad);
  };

  // 跑過去的白狐：兩格，dir 1 往右；給了 c 就整隻塗成那個顏色（冬天在雪地上，先用深色描一圈邊）
  const FOX = [['............#.#.', '...........####.', '##.........#####', '####..########..', '.############...', '...#########....', '..##.....#.##...', '.#........#..#..'], ['............#.#.', '...........####.', '.###.......#####', '####..########..', '..###########...', '...#########....', '....##..##......', '.....#..#.......']];
  const foxRun = (g, x, y, dir, f, c) => FOX[f].forEach((r, j) => { for (let i = 0; i < 16; i++) if (r[i] === '#') rr(g, dir > 0 ? x - 8 + i : x + 8 - i, y + j, 1, 1, c || (j === 0 ? '#e8c8c0' : i < 3 ? '#ffffff' : j > 4 ? '#ccc4bc' : '#f2ece2')); });

  // ---------- 各層 ----------
  const SKY = '#0c0a10';
  const inWinter = () => Village141.season() === 3;
  // 冬天：枝上、簷上積太多的雪偶爾滑下來一團，落地散開。L 每一項是 [x, 從哪裡掉, 掉到哪裡]
  const snowSlip = (g, t, L, c) => { const e = pass(t, 6.5, 1.5); if (!e) return; const [x, y0, y1] = L[Math.floor(hash(e.k * 5.3) * L.length)], f = Math.min(1, e.p / 0.62), y = y0 + (y1 - y0) * f * f; if (f < 1) { rr(g, x, y, 3, 2, c); alpha(g, 0.6, () => { rr(g, x + 1, y - 3, 1, 2, c); rr(g, x - 1, y - 6, 1, 1, c); rr(g, x + 2, y - 8, 1, 1, c); }); } else { const q = (e.p - 0.62) / 0.38; alpha(g, 1 - q, () => { rr(g, x - 1, y1, 5, 1, c); for (const d of [-1, 1]) { rr(g, x + 1 + d * (2 + q * 6), y1 - Math.sin(q * Math.PI) * 4, 1, 1, c); rr(g, x + 1 + d * (1 + q * 3), y1 - Math.sin(q * Math.PI) * 6, 1, 1, c); } }); } };
  // 坑口吹出來的暖氣，碰到外面的冷空氣變成一團一團白霧，往左邊飄上去
  const warmBreath = (g, t, x, y, c) => { for (let i = 0; i < 6; i++) { const ph = (t * 0.11 + i / 6) % 1, w = 8 + ph * 16, h = 2 + ph * 4, a = x - ph * 34 - w / 2 + Math.sin(t * 0.7 + i * 2.1) * 2, b = y - ph * ph * 26 - i % 2 * 3; alpha(g, Math.sin(Math.PI * Math.min(1, ph * 1.3)) * 0.2, () => { rr(g, a, b, w, h, c); rr(g, a + 2, b - 1, w - 5, 1, c); rr(g, a + 3, b + h, w - 5, 1, c); rr(g, a + w * 0.4, b - 2, w * 0.3, 1, c); }); } };
  const LIVE = {
    // 桃溪村內
    mk_gate(g, t) { cloud(g, t, 22, 5, '#3a4468', 0.5, 46, 1); birds(g, t, { period: 13, dur: 6, y0: 14, y1: 50, c: '#1a1626', n: 1 }); },   // 月亮前飄過薄雲、偶爾一隻蝙蝠
    market(g, t) {   // 攤子冒熱氣、天燈一盞一盞升上去
      for (const [x, y] of [[32, 106], [44, 113], [68, 113]]) smoke(g, t + x, x, y, 4, '#e8e0d8', 24, 4, 0.3);
      for (let i = 0; i < (wet() ? 0 : 3); i++) { const ph = (t * 0.045 + i / 3) % 1, x = 40 + hash(i * 3.1 + Math.floor(t * 0.045 + i / 3)) * 240 + Math.sin(t * 0.6 + i) * 4, y = 52 - ph * 64; alpha(g, Math.min(1, ph * 5) * (1 - ph * 0.5), () => { rr(g, x - 1, y, 4, 5, '#ffb050'); rr(g, x, y + 1, 2, 3, '#fff0a0'); rr(g, x, y + 5, 2, 1, '#a04818'); }); }
    },
    mk_dock(g, t) { glints(g, t, 46, 97, 270, 28, 14, '#bcd8ff', 2); glints(g, t, 256, 96, 16, 26, 5, '#fff4c8', 3); },   // 河面閃光、月亮的倒影晃動
    river(g, t) {   // 溪水閃光、偶爾有魚跳出水面
      glints(g, t, 40, 102, 150, 36, 14, '#c8e0ff', 4);
      const e = pass(t, 9, 1.1); if (e) { if (e.p > 0.8) Amb180.hit('fish', e.k, 120); const x = 70 + hash(e.k * 2.9) * 90, y = 124 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 124, 8, 1, '#ffffff'); }
    },
    // 後山礦坑
    q1(g, t) { cloud(g, t, 18, 4, '#4a4468', 0.45, 50, 5); birds(g, t, { period: 11, dur: 5, y0: 12, y1: 46, c: '#181420' }); near(g, 'q1', t); if (inWinter()) { warmBreath(g, t, 284, 126, '#c8c8e4'); snowSlip(g, t, [[62, 81, 134], [213, 68, 138], [240, 92, 132]], '#c0c5df'); } },   // 飄過的雲、夜裡的蝙蝠；冬天坑口冒出暖氣、架子上的雪滑下來
    q2(g, t) { birds(g, t, { period: 8, dur: 3.2, y0: 22, y1: 70, c: '#0a0808' }); birds(g, t, { period: 13, dur: 2.6, off: 5, y0: 30, y1: 60, c: '#0a0808', n: 2, seed: 4 }); fall(g, t, 6, '#b8a078', { y0: 12, y1: 150, sp: 0.2, a: 0.6, w: 1, seed: 2 }); },   // 坑道裡蝙蝠竄過、木樑掉灰
    q3(g, t) { flow(g, t, 0, 128, 320, 13, 16, '#8fe8e0', 14, 6); glints(g, t, 0, 128, 320, 13, 6, '#e0fff8', 7); },   // 暗河往一邊流
    q4(g, t) { [[26, 112], [62, 104], [110, 110], [182, 100], [232, 106], [286, 110]].forEach(([x, y], i) => { const ph = (t * 0.4 + i * 0.37) % 2.2; if (ph < 1) flare(g, x, y, Math.sin(ph * Math.PI) * 0.9, i % 2 ? '#c8f8ff' : '#f0c8ff'); }); },   // 水晶輪流閃光
    // 荒山古墓
    g1(g, t) { cloud(g, t, 24, 4, '#2a3040', 0.6, 54, 8); birds(g, t, { period: 10, dur: 5, y0: 12, y1: 46, c: SKY }); near(g, 'g1', t); if (inWinter()) snowSlip(g, t, [[40, 60, 150], [206, 58, 138], [76, 88, 134], [276, 80, 126]], '#bed0e4'); },   // 雲遮月、烏鴉飛過；冬天枝上、簷上的雪滑下來
    g2(g, t) { const w = inWinter(); if (w) snowSlip(g, t, [[74, 40, 152], [130, 46, 148], [214, 52, 146], [252, 46, 150], [186, 48, 130]], '#b4d6c6'); [[62, 104], [118, 96], [w ? 172 : 186, w ? 100 : 118], [264, 98], [146, w ? 104 : 122], [310, 110]].forEach(([x, y], i) => { const ph = (t * 0.22 + i * 0.41) % 1; if (ph < 0.45 && !(ph > 0.2 && ph < 0.23)) alpha(g, Math.min(1, ph * 12, (0.45 - ph) * 12), () => { rr(g, x, y, 1, 1, i % 2 ? '#ffd040' : '#ff5030'); rr(g, x + 3, y, 1, 1, i % 2 ? '#ffd040' : '#ff5030'); }); }); },   // 暗處一雙一雙眼睛睜開、眨一下、又閉上
    g3(g, t) { cloud(g, t, 22, 4, '#2a3044', 0.55, 50, 9); birds(g, t, { period: 12, dur: 5.5, y0: 14, y1: 42, c: SKY }); near(g, 'g3', t); if (inWinter()) snowSlip(g, t, [[258, 72, 96], [290, 94, 128], [34, 104, 146]], '#c0cde0'); },
    g4(g, t) { for (let i = 0; i < 4; i++) { const a = t * (0.5 + i * 0.07) + i * 1.7; bird(g, 235 + Math.cos(a) * (34 + i * 9), 26 + Math.sin(a) * (9 + i * 3), t + i * 0.2, '#100404', i === 0); } near(g, 'g4', t); if (inWinter()) snowSlip(g, t, [[60, 80, 150], [120, 73, 146], [268, 92, 136], [46, 42, 152]], '#eec4b0'); },   // 烏鴉繞著血月打轉；冬天枝上的雪滑下來
    g5(g, t) { fall(g, t, 7, '#9a9488', { y0: 30, y1: 150, sp: 0.18, a: 0.5, w: 1, seed: 3 }); if (!Far180.FAR.g5) LIVE.g5walk(g, t); },   // 石頂掉灰
    g5walk(g, t) {   // 石門前偶爾走過一個陰兵的影子（從一邊的石像後面走到另一邊）。石門是遠景那一層畫的，所以由 FAR.g5 畫完門再叫這一段
      const e = pass(t, 12, 9); if (e) { const dir = e.k % 2 ? -1 : 1, x = 158 + dir * (e.p * 128 - 64), y = 118; alpha(g, 0.3 * Math.sin(e.p * Math.PI), () => { const b = Math.floor(t * 3) % 2; rr(g, x, y - 1, 4, 1, '#c8f4ec'); rr(g, x, y, 4, 4, '#9ad0c8'); rr(g, x - 1, y + 4, 6, 9, '#9ad0c8'); rr(g, x - 1, y + 4, 6, 1, '#c8f4ec'); rr(g, x, y + 13, 2, 5 - b, '#9ad0c8'); rr(g, x + 3, y + 13, 2, 4 + b, '#9ad0c8'); rr(g, x + dir * 5, y - 8, 1, 24, '#b8e8e0'); rr(g, x + dir * 5, y - 10, 1, 3, '#e8fffa'); }); }
    },
    g6(g, t) { smoke(g, t, 97, 138, 5, '#58e890', 34, 3, 0.2); smoke(g, t + 3, 222, 138, 5, '#58e890', 34, -3, 0.2); g.save(); try { g.beginPath(); g.rect(0, 142, 320, 38); g.clip(); rings(g, t, 160, 139, 54, 104, '#48c878', 0.12, 0.17); } finally { g.restore(); } },   // 火盆冒綠煙、棺槨前面的地上一圈圈陰氣
    // 狐仙古林
    f1(g, t) {   // 石燈籠從路口往林子深處一盞一盞亮起來（位置是 art-04 f1 記下的 Explore.f1lamps，由近到遠）、一隻白狐從牌坊前面竄過去
      const p = (t % 9) / 0.36;
      (Explore.f1lamps || []).forEach(([x, y, s], i) => { const d = p - (i >> 1); if (d < 0 || d > 9) return; const r = R0(6 + 9 * s); alpha(g, Math.min(1, d * 1.6) * (1 - d / 9), () => { Lamp201.draw(g, x, y, r, r, '255,206,112', 0.62); rr(g, x - R0(2 * s), y - R0(2 * s), Math.max(1, R0(4 * s) + 1), Math.max(1, R0(4 * s)), '#fff8dc'); }); });
      cross(t, { period: 11, dur: 2.4, y0: 145, y1: 145 }, (x, y, dir) => {
        g.save();
        try { g.beginPath(); g.rect(0, 0, 320, 180); for (const [a, b, s] of (Explore.f1lamps || []).slice(0, 4)) g.rect(a - R0(4 * s), b - 10, R0(8 * s) + 1, 40); g.clip('evenodd'); const f = Math.floor(t * 9) % 2; if (Village141.season() === 3) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) foxRun(g, x + a, y + b, dir, f, '#3a5878'); foxRun(g, x, y, dir, f); } finally { g.restore(); }   // 從最近兩對燈籠後面過去
      });
    },
    f2(g, t) { if (Village141.season() === 3) fall(g, t, 9, '#f2faf7', { y0: 8, y1: 166, sp: 0.17, drift: 4, w: 2, h: 2, a: 0.9, seed: 5 }); else fall(g, t, 12, '#8fc878', { y0: 0, y1: 170, sp: 0.1, drift: 30, w: 2, a: 0.85, seed: 5 }); cloud(g, t, 96, 7, '#d8e8d8', 0.14, 120, 11); cloud(g, t, 120, -5, '#d8e8d8', 0.12, 150, 12); },   // 竹葉飄落（冬天是竹梢上的雪一小團一小團滑下來）、霧一層一層移動
    f3(g, t) { for (let i = 0; i < 12; i++) { const s = (t * 0.25 + i / 12) % 1, x = 174 - 46 * s + Math.sin(s * 9 + i) * 4, y = 122 + 44 * s; alpha(g, Math.sin(s * Math.PI) * 0.9, () => rr(g, x, y, 2 + R0(s * 3), 1, i % 3 ? '#a8d8ff' : '#ffffff')); } },   // 溪水往下游流，水面一閃一閃
    f4(g, t) { cloud(g, t, 38, 5, '#3a4470', 0.55, 70, 13); cloud(g, t, 58, 3, '#2e3660', 0.5, 56, 14); near(g, 'f4', t); },   // 薄雲從大月亮前面飄過
    f5(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 50 }); meteor(g, t, { period: 10, off: 3.5, seed: 5, c: '#f0d8ff' }); near(g, 'f5', t); incense(g, t, [[155, 108], [160, 105], [164, 107]], ['#c8b8e4', '#8470a8']); },   // 流星、鼎裡三炷香的煙
    // 偃師地宮
    y1(g, t) { gears(g, t, 'y1'); front(g, 'y1'); },   // 齒輪轉動，兩邊的銅柱和前面那條銅管蓋在齒輪上
    y2(g, t) { gears(g, t, 'y2'); front(g, 'y2'); Explore.flames(g, 'y2', t); },   // 天花板的大齒輪轉動，柱子和銅人俑站在前面、火盆的火
    y2b(g, t) {   // 水車和齒輪轉動、瀑布往下沖、暗渠的水往前流
      gears(g, t, 'y2b'); wheel(g, t, 200, 92, 44);
      for (let i = 0; i < 14; i++) { const ph = (t * 1.6 * (0.7 + hash(i) * 0.6) + hash(i * 3)) % 1; alpha(g, 0.75, () => rr(g, 143 + (i * 5) % 9, 44 + ph * 92, 1, 5, i % 3 ? '#e8fcff' : '#ffffff')); }
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i / 5) % 1; alpha(g, 1 - ph, () => rr(g, 147 + (i - 2) * 6 * ph, 136 - Math.sin(ph * Math.PI) * 7, 1, 1, '#ffffff')); }
      flow(g, t, 0, 141, 320, 9, 12, '#a8f0ff', 20, 8);
    },
    y3(g, t) {   // 牆上的齒輪鐘、靈核外面一顆光點繞著轉（爐火在 P.flames）
      gears(g, t, 'y3'); Explore.flames(g, 'y3', t);
      for (let k = 0; k < 2; k++) { const a = t * (k ? -1.7 : 1.3) + k * 2, x = 160 + Math.cos(a) * (k ? 9 : 14), y = 96 + Math.sin(a) * (k ? 12 : 5); rr(g, x, y, 2, 2, k ? '#fff0a0' : '#a8f8ff'); alpha(g, 0.5, () => rr(g, x - Math.cos(a + 0.4) * 2, y - Math.sin(a + 0.4) * 2, 1, 1, '#ffffff')); }
    },
    // 孤峰劍冢
    j1(g, t) {   // 飛劍從天上飛過；插在山道兩旁的古劍，劍穗跟著一陣一陣的風晃（位置是 art-04 j1 記下的 Explore.j1tas）
      swords(g, t, { period: 7, dur: 2.2, y0: 10, y1: 44 }); swords(g, t, { period: 17, dur: 3, off: 9, y0: 14, y1: 40, seed: 3, c: '#fff0c0', tr: '#ffc860' }); near(g, 'j1', t);
      for (const [x, y, n, c] of Explore.j1tas || []) {
        const w = 0.4 + 0.6 * Math.max(0, Math.sin(t * 0.8 - x * 0.012)), W = n > 9 ? 3 : 2;
        for (let k = 0; k < n; k++) { const f = k / n, dx = (w * 0.75 + Math.sin(t * 4.2 + x - k * 0.55) * 0.16 * (0.4 + w)) * f * n * 0.8; rr(g, x + dx, y + k * (1 - w * 0.16), k ? W : 1, 1, k === n - 1 ? '#e8c878' : k % 3 === 2 ? window.BG43.shade(c, -0.22) : c); }
      }
    },
    j2(g, t) {   // 飛劍飛過、坑裡偶爾有一把劍衝上天
      swords(g, t, { period: 6, dur: 2, y0: 12, y1: 60 }); near(g, 'j2', t);
      const e = pass(t, 9, 1.6, 3); if (e) { const x = 60 + hash(e.k * 6.1) * 200, y = 120 - e.p * 130; for (let i = 0; i < 10; i++) alpha(g, 0.5 * (1 - i / 10), () => rr(g, x, y + 8 + i * 3, 1, 3, '#8fd0ff')); rr(g, x, y, 1, 8, '#e8f8ff'); rr(g, x - 1, y + 8, 3, 1, '#d8b050'); }
    },
    j2b(g, t) { swords(g, t, { period: 9, dur: 2.4, y0: 14, y1: 56 }); glints(g, t, 50, 134, 230, 24, 10, '#d8f0ff', 9); },   // 飛劍、寒潭的水光
    j3(g, t) {   // 遠處的飛劍、崖外的雲海慢慢移動、巨劍劍身上一道寒光往下走
      swords(g, t, { period: 8, dur: 2.6, y0: 10, y1: 50 }); cloud(g, t, 126, 3, '#e8f0ff', 0.3, 80, 15); cloud(g, t, 142, -2, '#dce8fa', 0.3, 110, 16); near(g, 'j3', t);
      const brk = After201.on('j3'), e = pass(t, 5, 1.3, 1); if (e) { const y = brk ? 86 + e.p * 44 : 30 + e.p * 82; alpha(g, Math.sin(e.p * Math.PI) * 0.9, () => { rr(g, 123, y, 7, 2, '#ffffff'); rr(g, 122, y - 2, 9, 1, '#c8e8ff'); rr(g, 122, y + 3, 9, 1, '#c8e8ff'); }); }
      if (brk) Lair201.j3live(g, t);   // 上半截倒下來
    },
    // 摘星台
    x1(g, t) { meteor(g, t, { period: 4, y0: 4, y1: 60 }); meteor(g, t, { period: 9, off: 2.5, seed: 7, c: '#ffe8b0' }); near(g, 'x1', t); },
    x2(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); glints(g, t, 0, 104, 320, 60, 18, '#e8f0ff', 10); },   // 流星、湖面的星光
    x2b(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 40 }); for (let i = 0; i < 40; i++) { const s = (t * 0.05 * (0.7 + hash(i) * 0.6) + hash(i * 3.3)) % 1, d = (hash(i * 5) + hash(i * 7) - 1) * 15, x = -10 + s * 340 + d * 0.44, y = 174 - s * 168 + d * 0.9; alpha(g, Math.sin(s * Math.PI) * (0.4 + 0.5 * Math.abs(Math.sin(t * 3 + i))), () => rr(g, x, y, i % 9 ? 1 : 2, 1, i % 4 ? '#e0e8ff' : '#ffffff')); } near(g, 'x2b', t); },   // 星點順著銀河（art-04 的 milkyWay，左下到右上）慢慢往上流
    x3(g, t) {   // 渾天儀的環轉動、流星；台面上的星一明一暗，北斗七星依序亮起來
      BG43.armilTurn(g, 'x3', t * 0.14, () => meteor(g, t, { period: 5, y0: 4, y1: 40 }));
      alpha(g, 0.6 + 0.4 * Math.sin(t * 3), () => flare(g, 160, 88, 1, '#fff8d0'));
      const st = Explore.x3stars || [], on = pass(t, 7, 3.4, 0.4); st.forEach(([x, y, k], i) => { const b = k === 2 ? 0 : Math.sin(t * 1.3 + i * 2.1) - 0.62; if (b > 0) alpha(g, b * 2, () => rr(g, x - (k ? 1 : 0), y, k ? 3 : 1, 1, '#ffffff')); });
      if (on) st.filter((s) => s[2] === 2).forEach(([x, y], i) => { const p = (on.p * 1.5 - i * 0.1) / 0.6; if (p > 0 && p < 1) alpha(g, Math.sin(p * Math.PI), () => { rr(g, x - 4, y, 9, 1, '#fff4c0'); rr(g, x, y - 3, 1, 7, '#fff4c0'); rr(g, x - 1, y - 1, 3, 3, '#ffffff'); }); });
    },
    // 虎牢古關
    h1(g, t) { birds(g, t, { period: 9, dur: 5, y0: 14, y1: 50, c: '#140606' }); near(g, 'h1', t); if (Village141.season() === 3) return snowDrift(g, t, 1, 112, 168, [[20, 80], [66, 92], [140, 34], [232, 92], [262, 80]], 6); fall(g, t, 10, '#c89878', { y0: 100, y1: 160, sp: 0.5, drift: 160, w: 4, a: 0.35, seed: 6 }); },   // 烏鴉、貼地的風沙（冬天是雪粉）
    h2(g, t) {   // 烽火的濃煙往右上飄（火舌在 P.flames）；呂布的赤兔對著叫的那道白線（v225）
      Act159.skyDraw(g);
      smoke(g, t, 152, 10, 7, '#40282a', 30, 46, 0.18);
      if (Village141.season() === 3) {   // 冬天：雪粉，還有烤化的雪水從臺子邊上的冰柱往下滴
        snowDrift(g, t, 1, 134, 172, [[60, 112], [232, 112], [282, 106]], 21);
        for (const [x, s] of [[133, 0.1], [147, 0.52], [171, 0.8], [188, 0.33]]) { const p = (t * 0.42 + s) % 1; if (p < 0.24) rr(g, x, 47 + (p / 0.24) ** 2 * 17, 1, 2, '#ffd8a0'); else if (p < 0.32) { rr(g, x - 1, 64, 1, 1, '#f4b880'); rr(g, x + 1, 63, 1, 1, '#ffe8c0'); } }
      }
    },
    h2b(g, t) { birds(g, t, { period: 12, dur: 5, y0: 8, y1: 30, c: '#140606', n: 2 }); near(g, 'h2b', t); if (Village141.season() === 3) snowDrift(g, t, -1, 134, 168, [[92, 40], [228, 40], [146, 20]], 8); else fall(g, t, 9, '#c89878', { y0: 110, y1: 165, sp: 0.45, drift: -140, w: 4, a: 0.3, seed: 8 }); },
    h3(g, t) { cloud(g, t, 20, 4, '#3a2030', 0.6, 52, 17); birds(g, t, { period: 11, dur: 5, y0: 10, y1: 34, c: '#140606' }); near(g, 'h3', t); if (Village141.season() === 3) snowDrift(g, t, 1, 146, 172, [[100, 12], [190, 9], [216, 38], [286, 94]], 13); },
    // 流霞仙島
    w1(g, t) {   // 仙鶴飛過、海面的霞光、浪一進一退
      cranes(g, t, { period: 9, dur: 6, y0: 20, y1: 60 }); glints(g, t, 0, 92, 320, 26, 16, '#ffe0d0', 11);
      const sh = Math.sin(t * 0.8) * 3; for (let x = 0; x < 320; x += 4) alpha(g, 0.75, () => rr(g, x, 123 + sh + Math.sin(x * 0.06 + t) * 1.5, 3, 1, '#fff4f0'));
    },
    w2(g, t) { cranes(g, t, { period: 10, dur: 6.5, y0: 12, y1: 40 }); cloud(g, t, 20, 4, '#ffd8e0', 0.4, 60, 18); near(g, 'w2', t); },
    w2b(g, t) {   // 潭水：水從崖底往外盪開，一圈一圈順著潭子的形狀，幾片桃花漂在上面（往下流的水在 v180far 的 FAR.w2b，跟封印一起畫）
      const ok = water('w2b', W.w2b[0]);
      for (let k = 0; k < 4; k++) { const ph = (t * 0.16 + k / 4) % 1, r = 26 + ph * 54; for (let a = 0; a < 150; a++) { const q = a / 150 * TAU, x = 160 + Math.cos(q) * r, y = 148.5 + Math.sin(q) * r * 0.106; if (hash(a * 0.7 + k) > 0.3 && ok(x, y)) alpha(g, Math.min(1, ph * 6) * (1 - ph) * 0.85, () => rr(g, x, y, 2, 1, '#ffeeec')); } }
      for (let i = 0; i < 7; i++) { const u = t * 0.045 * (0.8 + hash(i) * 0.5) + hash(i * 2.3), ph = u % 1, n = Math.floor(u), s = hash(i * 3.1 + n) < 0.5 ? -1 : 1, x = 160 + s * (30 + ph * 46), y = 149 + (hash(i * 4.7 + n) - 0.5) * 11 * Math.sqrt(1 - ph * 0.8) + Math.sin(t * 1.3 + i) * 0.6; if (ok(x, y) && ok(x + 1, y)) alpha(g, Math.min(1, ph * 7, (1 - ph) * 7), () => { rr(g, x, y, 2, 1, '#ffc4d8'); rr(g, x + (i & 1), y, 1, 1, '#fff2f6'); }); }
    },
    w3(g, t) { cranes(g, t, { period: 11, dur: 6.5, y0: 14, y1: 56 }); glints(g, t, 90, 137, 210, 26, 14, '#e8f4ff', 12); cloud(g, t, 112, 3, '#f0e8ff', 0.3, 90, 19); },   // 仙鶴、瑤池的水光、雲海
    // 歸墟海眼
    gx1(g, t) {   // 一群魚游過、沉船冒氣泡
      cross(t, { period: 8, dur: 6, y0: 24, y1: 80 }, (x, y, dir, k) => { for (let i = 0; i < 7; i++) { const fx = x - dir * ((i * 11) % 30), fy = y + ((i * 7) % 16) + Math.sin(t * 3 + i) * 1.5; rr(g, fx, fy, 4, 2, i % 2 ? '#8fd8d0' : '#b8f0e8'); rr(g, fx - dir * 2, fy - 1 + (Math.floor(t * 6 + i) % 2) * 2, 2, 2, '#6ab8b0'); } });
      bubbles(g, t, 40, 120, 30, 110, 5, '#a8e8e0', 0.14, 1); bubbles(g, t, 200, 280, 30, 110, 5, '#a8e8e0', 0.14, 2);
    },
    gx2(g, t) {   // 氣泡一路往上衝、水珠祭光一圈圈擴散；兩道水從地上的水窪（y 152）往上流到屋簷（y 33），在那裡散成水花
      bubbles(g, t, 0, 320, 0, 150, 22, '#b8f4ff', 0.3, 3); rings(g, t, 160, 80, 10, 34, '#a8f8ff', 0.3);
      for (const cx of [58, 262]) {
        for (let i = 0; i < 16; i++) { const ph = (t * (0.42 + hash(i) * 0.24) + i / 16) % 1, y = 150 - ph * 114, w = 5.4 * (0.62 + 0.38 * Math.pow(Math.abs(ph * 2 - 1), 2.4)); alpha(g, 0.75, () => rr(g, cx + (hash(i * 3.1 + cx) - 0.5) * 2 * w, y, 1, 3 + R0(hash(i * 7) * 5), i % 3 ? '#a8f0f4' : '#ffffff')); }
        for (let i = 0; i < 8; i++) { const ph = (t * 0.9 + i / 8) % 1, s = i % 2 ? 1 : -1; alpha(g, 1 - ph, () => rr(g, cx + s * (4 + ph * (8 + hash(i) * 7)), 36 - Math.sin(ph * 2.4) * 5 + ph * 8, 1, 1, '#d4fcff')); }
        const q = (t * 0.6 + cx) % 1; alpha(g, 0.6 * (1 - q), () => { for (let a = 0; a < 18; a++) { const k = a / 18 * TAU; rr(g, cx + Math.cos(k) * (4 + q * 11), 152 + Math.sin(k) * (1 + q * 2.4), 2, 1, '#7ce4ea'); } });
      }
    },
    gx2b(g, t) {   // 幾隻發光的水母一收一放地漂、氣泡
      for (let i = 0; i < 4; i++) { const x = 50 + i * 72 + Math.sin(t * 0.3 + i * 2) * 14, y = 60 + i * 12 + Math.sin(t * 0.5 + i) * 10, w = 6 + R0(Math.sin(t * 2 + i) * 1.5); alpha(g, 0.7, () => { rr(g, x - w / 2, y, w, 3, '#a8f8f0'); rr(g, x - w / 2 + 1, y - 1, w - 2, 1, '#e0fffc'); for (let k = 0; k < 3; k++) rr(g, x - 2 + k * 2, y + 3, 1, 3 + ((Math.floor(t * 3) + k) % 2), '#70d8d0'); }); }
      bubbles(g, t, 20, 300, 20, 150, 8, '#a8e8e0', 0.12, 4);
    },
    gx3(g, t) {   // 燈塔的光束來回掃、漩渦繞著塔轉
      const c = Math.cos(t * 0.5), L = c * 230;
      g.save();
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; Env201.sweep(g, 98, 38, L, 16 * Math.abs(c) + 4, 22 * Math.abs(c) + 4); } finally { g.restore(); }
      for (let k = 0; k < 4; k++) { const r = 22 + k * 13; for (let i = 0; i < 9; i++) { const a = t * (0.7 - k * 0.1) + i / 9 * TAU + k; if (Math.sin(a) < -0.2) continue; alpha(g, 0.6, () => rr(g, 100 + Math.cos(a) * r, 130 + Math.sin(a) * r * 0.2, 3, 1, '#c8f0ff')); } }
    },
    // 鏡淵
    jy1(g, t) {   // 一道鏡光從這一頭掃到那一頭，只照在鏡面上，七面鏡子一面接一面亮過去
      const e = pass(t, 5, 2.6); if (!e) return;
      const x0 = -10 + e.p * 400; g.save();
      try {
        g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.42 * Math.min(1, Math.sin(e.p * Math.PI) * 2); g.fillStyle = '#c8ccff';
        for (const [mx, my, w, h, , round] of BG43.JY1) for (let y = my; y < my + h; y++) {
          const c = mx + w / 2, half = round ? (w / 2 + 3) * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.5 - my - h / 2) / (h / 2 + 3), 2))) - 3 : w / 2, X = x0 - (y - 30) * 0.5;
          for (const [d, n] of [[0, 9], [12, 2]]) { const a = R0(Math.max(X + d, c - half)), b = R0(Math.min(X + d + n, c + half)); if (b > a) g.fillRect(a, y, b - a, 1); }
        }
      } finally { g.restore(); }
    },
    jy2(g, t) { flow(g, t, 0, 87, 320, 3, 14, '#f0e8ff', 18, 13); glints(g, t, 0, 86, 320, 4, 8, '#ffffff', 14); },   // 中間那條水線流動
    jy2b(g, t) { rings(g, t, 160, 68, 24, 44, '#e8e0ff', 0.18); },   // 台上的裂鏡一圈一圈發光
    jy3(g, t) { rings(g, t, 160, 83, 58, 92, '#e0d8ff', 0.15); [[34, 46], [70, 102], [92, 26], [18, 88], [230, 30], [272, 88], [292, 40], [246, 62], [214, 122], [169, 73], [138, 96], [184, 104]].forEach(([x, y], i) => { const ph = (t * 0.35 + hash(i) * 3) % 1.6; if (ph < 1) flare(g, x - 2, y - 3, Math.sin(ph * Math.PI) * 0.7, '#e8e0ff'); }); },   // 巨鏡（鏡心 160, 83）一圈圈往外擴的光、飄著的碎片閃爍
  };
  // ---------- v174b（作者 12-21：「有一些水波粼粼的特效沒有對到水面以及河的位置」「三周目後的地圖都沒有做?」） ----------
  // 水面的範圍改成照背景的顏色認：refs 是幾個確定在水上的點，顏色跟這些點差不多的地方才算水面，
  //   船、棧橋、荷花、岸邊都不會被閃光蓋到（Live174.mask(id) 可以看認出來的範圍）
  const maskCache = {};
  const water = (id, refs, tol) => waterOn(Explore.bgFor(id).c, id, refs, tol);
  const waterOn = (src, id, refs, tol) => {   // src 是要認的那一張圖
    let m = maskCache[id];
    if (!m || m.src !== src) {   // v235：換季、下雨重畫過就重新認一次（冬天結冰的地方不會再閃水光）
      const d = src.getContext('2d').getImageData(0, 0, 320, 180).data, C = [];
      for (const [x, y] of refs) for (const dx of [0, 1]) { const i = (y * 320 + x + dx) * 4; C.push([d[i], d[i + 1], d[i + 2]]); }
      m = maskCache[id] = new Uint8Array(320 * 180); m.src = src;
      for (let p = 0; p < 57600; p++) { const i = p * 4; for (const c of C) if (Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < (tol || 54)) { m[p] = 1; break; } }
    }
    return (x, y) => { x = R0(x); y = R0(y); return x >= 0 && x < 318 && y >= 0 && y < 180 && m[y * 320 + x] === 1 && m[y * 320 + x + 2] === 1; };
  };
  // 只落在水面上的閃光和水流
  const wGlints = (g, t, ok, x0, y0, w, h, n, c, seed) => {
    for (let i = 0; i < n; i++) {
      const s = (seed || 0) + i * 7.31, u = t * 0.5 + hash(s) * 9, slot = Math.floor(u), ph = u % 1;
      const x = x0 + hash(s + slot * 1.7) * w, y = y0 + hash(s * 2.3 + slot) * h;
      if (!ok(x, y)) continue;
      alpha(g, Math.sin(ph * Math.PI) * 0.8, () => rr(g, x, y, 2 + R0(hash(s) * 3), 1, c));
    }
  };
  const wFlow = (g, t, ok, x0, y0, w, h, n, c, vx, seed) => {
    for (let i = 0; i < n; i++) {
      const s = (seed || 0) + i * 3.17, x = x0 + ((hash(s) * w + t * vx * (0.6 + hash(s * 5) * 0.8)) % w + w) % w, y = y0 + hash(s * 2.9) * h;
      if (!ok(x, y)) continue;
      alpha(g, 0.35 + 0.4 * hash(s * 7), () => rr(g, x, y, 3 + R0(hash(s * 4) * 4), 1, c));
    }
  };
  const W = {   // 各層的水面：[確定在水上的點, 找閃光的範圍 x, y, 寬, 高]
    mk_dock: [[[120, 100], [200, 112], [280, 104], [60, 110], [160, 122]], 46, 93, 274, 35],
    river: [[[120, 120], [150, 135], [100, 142], [290, 125], [180, 116]], 60, 112, 260, 35],
    q3: [[[100, 135], [200, 140], [50, 146], [280, 131]], 0, 128, 320, 22],
    j2b: [[[100, 142], [200, 145], [160, 150], [60, 142], [250, 142]], 35, 130, 250, 24],
    x2: [[[60, 110], [200, 130], [120, 144], [280, 120], [160, 104]], 0, 100, 320, 48],
    w1: [[[60, 105], [200, 112], [280, 122], [120, 118], [160, 125]], 0, 101, 320, 26],
    w2b: [[[100, 149], [120, 152], [200, 148], [220, 150], [160, 153], [140, 154], [184, 155], [108, 146]], 80, 141, 160, 16],
    y2b: [[[60, 145], [200, 146], [280, 148], [120, 144]], 0, 141, 320, 9],
    gx3: [[[200, 120], [280, 140], [180, 150], [300, 152], [240, 130]], 140, 114, 180, 40],
    g7: [[[70, 132], [200, 152], [286, 150], [40, 128], [232, 146]], 0, 118, 320, 38],
    g7b: [[[126, 121], [150, 130], [222, 126], [122, 142], [50, 136]], 0, 116, 320, 30],
    x4b: [[[150, 116], [156, 122], [250, 128], [140, 136]], 0, 114, 320, 34],
    g8: [[[70, 140], [110, 150], [280, 146], [230, 140]], 0, 118, 320, 38],
    jy4: [[[60, 135], [200, 150], [280, 138], [120, 140]], 0, 130, 320, 22],
    f6b: [[[100, 112], [200, 125], [280, 118], [210, 121], [100, 131]], 0, 108, 320, 30],
  };
  const wg = (g, t, id, n, c, seed) => { const q = W[id]; wGlints(g, t, water(id, q[0]), q[1], q[2], q[3], q[4], n, c, seed); };
  const wf = (g, t, id, n, c, vx, seed) => { const q = W[id]; wFlow(g, t, water(id, q[0]), q[1], q[2], q[3], q[4], n, c, vx, seed); };
  // 海上的湧浪：一道道從遠處往岸邊走，越近越長、越快、起伏越大，浪尖亮、浪谷斷開（只畫在水面上）
  const swell = (g, t, ok, y0, h, n, c, hi, seed) => {
    for (let i = 0; i < n; i++) {
      const u = t * 0.055 + i / n, k = Math.floor(u), z = u - k, y = y0 + h * Math.pow(z, 1.7), s = (seed || 0) + i * 17 + k * 5.3, fr = 2.6 - 1.7 * z, w = z > 0.5 ? 2 : 1;
      for (let x = 0; x < 320; x += w) {
        const v = FX.sea(x * fr + s * 40, t * 0.7 + s); if (v < 0.12) continue;
        const yy = y - v * (0.6 + z * 1.8); if (!ok(x, yy)) continue;
        alpha(g, Math.min(1, z * 5, (1 - z) * 5) * (0.35 + v * 0.45), () => rr(g, x, yy, w, 1, v > 0.62 ? hi : c));
      }
    }
  };
  // 背景裡擋在前面的東西：會動的浪畫完以後，照背景原本的樣子把那幾塊疊回來（front 是畫背景時另外留的一張，只用它的輪廓）
  const FRONT = {};
  const inFront = (g, id, front) => { if (!front || !Explore.bg[id]) return; let q = FRONT[id]; if (!q || q.front !== front) { const c = PX.canvas(320, 180), k = c.getContext('2d'); k.drawImage(front, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(Explore.bg[id].c, 0, 0); q = FRONT[id] = { front, c }; } g.drawImage(q.c, 0, 0); };
  // 沖上沙灘的浪：很快地漫上來，慢慢退回去，留下一條泡沫印；兩道輪流，邊緣每次都不一樣
  const swash = (g, t, yb, reach, water, foam) => {
    for (let k = 0; k < 2; k++) {
      const u = t / 6.5 + k * 0.5, n = Math.floor(u), z = u - n, up = z < 0.34 ? Math.sin(z / 0.34 * Math.PI / 2) : Math.pow(1 - (z - 0.34) / 0.66, 1.5), back = z > 0.34 ? (z - 0.34) / 0.66 : 0;
      const edge = (x) => 0.72 + 0.28 * Math.sin(x * 0.031 + n * 2.7 + k * 4) + 0.16 * Math.sin(x * 0.083 + n * 5.1);
      for (let x = 0; x < 320; x += 2) {
        const e = edge(x), y = yb + reach * up * e, top = yb + reach * e, r = hash(x * 0.7 + n * 3 + k);
        alpha(g, 0.34 * Math.min(1, up * 3), () => rr(g, x, yb - 1, 2, y - yb + 1, water));                       // 薄薄一層水
        alpha(g, 0.95 - back * 0.5, () => { if (r > back * 0.75) rr(g, x, y, 2, up > 0.3 && back < 0.25 && r > 0.45 ? 2 : 1, foam); });   // 前緣的泡沫，退的時候越來越碎
        if (back > 0 && r > 0.3 + back * 0.7) alpha(g, 0.6 * (1 - back), () => rr(g, x, top, 2, 1, foam));     // 沖到最高的地方留下的印子
      }
    }
  };
  const snow = (g, t, n, seed) => fall(g, t, n || 26, '#ffffff', { y0: 0, y1: 176, sp: 0.09, drift: -18, w: 1, h: 1, a: 0.9, seed: seed || 1 });
  // 一圈一圈繞著中心轉的漩渦
  let eyeC = null, eyeK = -1;
  const vortex = (g, t, c) => {   // gx4 的海眼：先鋪沒有旋渦的底，再畫轉了一點的水臂（BG43.seaEye，跟背景同一個畫法），泡沫騎在水臂上往中間去
    if (Explore.gx4sea) { const k = Math.floor(t * 12); if (!eyeC || k !== eyeK) { if (!eyeC) eyeC = PX.canvas(180, 110); BG43.seaEye(k / 12 * 0.42, eyeC); eyeK = k; } g.drawImage(Explore.gx4sea, 70, 26); g.drawImage(eyeC, 70, 26); }
    for (let i = 0; i < 30; i++) { const p = (t * (0.07 + hash(i) * 0.05) + hash(i * 3.7)) % 1, r = 52 - 44 * Math.pow(p, 0.75), a = (Math.PI / 2 + (i % 4) * TAU + Math.log(r + 3) * 7.5) / 4 - t * 0.42 - Math.pow(p, 3) * 2.4 + (hash(i * 9.1) - 0.5) * 0.3; alpha(g, Math.min(1, p * 6) * (0.35 + 0.5 * p), () => rr(g, 160 + Math.cos(a) * r * 1.55, 80 + Math.sin(a) * r, p < 0.7 ? 2 : 1, 1, i % 3 ? c : '#ffffff')); }
  };
  // 幾炷香的煙：細細一縷往上，越高越散、左右晃得越開
  const incense = (g, t, L, [c0, c1], h = 34) => L.forEach(([x, y], k) => { for (let j = 0; j < h; j++) { const q = j / h, X = R0(x + Math.sin(j * 0.19 + k * 2.1 - t * 1.5) * (0.6 + j * 0.13)), n = hash(Math.floor(j / 3 - t * 7) + k * 31); if (hash((X * 7 + (y - j) * 3) % 97) < 0.95 - q * 0.75 && n > q * 0.5) rr(g, X, y - j, 1, 1, j < 12 ? c0 : c1); } });

  GEARS.y4 = [[28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1, fat: true }], [292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35, fat: true }],
    [100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2, fat: true }], [224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45, fat: true }],
    [52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18, fat: true }], [84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4, fat: true }], [34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1, fat: true }],
    [268, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.32, fat: true }], [236, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.08, fat: true }], [286, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.42, fat: true }],
    [160, 74, 42, '#7c5c2e', { teeth: 24, toothLen: 5, spokes: 8, rot: 0.06, verdigris: true, fat: true }], [160, 74, 24, '#cca04e', { teeth: 16, toothLen: 3, spokes: 6, core: '#5cf4ff', rot: 0.25, shadow: false, fat: true }]];
  GEARS.y5 = GEARS.y4.slice(4, 7);   // 天樞中樞：核不見以後右邊那一組停了，只剩左邊三個還在轉
  GEARS.y4b = [[8, 24, 36, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1, fat: true }], [314, 18, 38, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35, fat: true }],
    [40, 70, 16, '#8c6632', { teeth: 12, spokes: 6, verdigris: true, rot: 0.1, fat: true }], [66, 92, 10, '#b88e46', { teeth: 8, spokes: 4, core: '#4cf0ff', rot: 0.3, fat: true }],
    [282, 62, 18, '#8c6632', { teeth: 14, spokes: 6, verdigris: true, rot: 0.2, fat: true }], [252, 90, 9, '#b88e46', { teeth: 8, spokes: 4, core: '#4cf0ff', rot: 0.1, fat: true }]];

  GEARS.yq2b = [[276, 86, 22, '#9a7440', { teeth: 18, spokes: 6, rot: 0.1, verdigris: true }], [252, 61, 10, '#b88c48', { teeth: 9, spokes: 4, rot: 0.3 }]];   // 漏刻長廊右邊的齒輪架

  Object.assign(LIVE, {
    // 水面重新對過位置的幾層
    mk_dock(g, t) { wg(g, t, 'mk_dock', 30, '#bcd8ff', 2); },
    river(g, t) {
      wg(g, t, 'river', 30, '#c8e0ff', 4);
      const e = pass(t, 9, 1.1); if (e) { if (e.p > 0.8) Amb180.hit('fish', e.k, 130); const x = 90 + hash(e.k * 2.9) * 80, y = 132 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 132, 8, 1, '#ffffff'); }
    },
    q3(g, t) { BG43.seep(g, 66, 128, Math.floor(t * 42)); near(g, 'q3', t); wf(g, t, 'q3', 26, '#8fe8e0', 14, 6); wg(g, t, 'q3', 10, '#e0fff8', 7); },   // 岩縫裡的細水從石橋後面落進河裡、河面的水光
    f3(g, t) { const ice = Village141.season() === 3 && Explore.f3open; if (Village141.season() !== 3) BG43.fallsLive(g, t, ...BG43.F3, { sp: 40, fade: (y) => (y < 104 ? 1 : Math.max(0.24, 1 - (y - 104) / 22)) }); Explore.flames(g, 'f3', t); if (ice) for (let i = 0; i < 12; i++) { const p = (t * 0.16 + i / 12) % 1, q = Math.sin(t * 0.9 + p * 7 + (i % 3) * 2) * (1 + p * 2); alpha(g, Math.min(1, p * 6) * (1 - p) * 0.75, () => rr(g, 268 + (i % 3) * 3 + q + p * 4, 151 - p * 26, 2 + R0(p * 3), 1 + (i & 1), '#eaf3fc')); } for (let i = 0; i < 14; i++) { const s = (t * 0.25 + i / 14) % 1, w = (3 + s * 12) * (ice ? 0.6 : 1), x = 188 - 50 * s + (hash(i * 3.3) - 0.5) * w + Math.sin(s * 7) * 3, y = 129 + 46 * s; if (ice && !(ice(R0(x), R0(y)) && ice(R0(x) + 2, R0(y)))) continue; alpha(g, Math.sin(s * Math.PI) * 0.9, () => rr(g, x, y, 2 + R0(s * 3), 1, i % 3 ? '#a8d8ff' : '#ffffff')); } },   // 遠處的瀑布往下流（下半截在霧的後面，淡一點）、溪水的亮點；冬天瀑布凍住、兩岸結冰，只有中間沒結冰的水面會閃，右邊石縫的小溫泉冒著白霧
    j2b(g, t) { swords(g, t, { period: 9, dur: 2.4, y0: 14, y1: 56 }); near(g, 'j2b', t); wg(g, t, 'j2b', 24, '#d8f0ff', 9); },
    x2(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); wg(g, t, 'x2', 30, '#e8f0ff', 10); },
    w1(g, t) {
      cranes(g, t, { period: 9, dur: 6, y0: 20, y1: 60 }); wg(g, t, 'w1', 14, '#ffe0d0', 11);
      swell(g, t, water('w1', W.w1[0]), 102, 25, 5, '#f8d0c8', '#fffaf4', 3); swash(g, t, 126, 8, '#c8b8d8', '#fff8f4'); inFront(g, 'w1', Explore.w1front);
    },
    w3(g, t) {   // 仙鶴、薄雲；天上和水裡的六顆星一閃一閃（水面不動，跟 yao_pool 一樣）；仙芝飄出小光點
      cranes(g, t, { period: 11, dur: 6.5, y0: 14, y1: 56 }); cloud(g, t, 106, 3, '#cfc3ea', 0.3, 90, 19); near(g, 'w3', t);
      const star = Village141.art.yao.star; (Explore.w3stars || []).forEach(([x, y, w], i) => { const a = 0.45 + 0.45 * Math.sin(t * 1.4 + i * 1.9); star(g, x, y, a, 1); star(g, x, w, a * 0.9); });
      for (let i = 0; i < 20; i++) { const [x, y, w] = [[302, 168, 26], [95, 125, 14], [302, 166, 22], [226, 125, 14], [285, 126, 10]][i % 5], u = t * (0.09 + hash(i * 5 + 2) * 0.06) + hash(i * 5 + 1), k = u % 1, n = Math.floor(u); alpha(g, Math.sin(k * Math.PI) * 0.85, () => rr(g, x + (hash(i * 3 + n * 7) - 0.5) * w + Math.sin(t * 0.9 + i) * 2, y - k * (i % 5 === 0 || i % 5 === 2 ? 30 : 16), 1, 1, i % 3 ? '#a8ffdc' : '#f0fff8')); }
    },
    y2b(g, t) {
      gears(g, t, 'y2b'); wheel(g, t, 200, 92, 44); front(g, 'y2b');   // 暗渠、瀑布在水車前面
      flow(g, t, 0, 36, 128, 4, 5, '#d8f8ff', 22, 11);   // 石渠裡的水往銅嘴流
      BG43.fallsLive(g, t, ...BG43.Y2B, { sp: 86, drops: 7 });   // 整條水往下沖，跟背景那一條同一個形狀
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i / 5) % 1; alpha(g, 1 - ph, () => rr(g, 147 + (i - 2) * 6 * ph, 143 - Math.sin(ph * Math.PI) * 7, 1, 1, '#ffffff')); }
      wf(g, t, 'y2b', 20, '#a8f0ff', 20, 8);
    },
    jy2(g, t) { flow(g, t, 0, 89, 320, 2, 14, '#ffffff', 18, 13); },
    gx3(g, t) {
      const c = Math.cos(t * 0.5), L = c * 230;
      g.save();
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; Env201.sweep(g, 98, 38, L, 16 * Math.abs(c) + 4, 22 * Math.abs(c) + 4); } finally { g.restore(); }
      for (let k = 0; k < 4; k++) { const r = 22 + k * 13; for (let i = 0; i < 9; i++) { const a = t * (0.7 - k * 0.1) + i / 9 * TAU + k; if (Math.sin(a) < -0.2) continue; alpha(g, 0.6, () => rr(g, 95 + Math.cos(a) * r, 134 + Math.sin(a) * r * 0.2, 3, 1, '#c8f0ff')); } }
      wg(g, t, 'gx3', 22, '#d8ecff', 15); swell(g, t, water('gx3', W.gx3[0]), 114, 38, 5, '#88b8d8', '#e8f8ff', 8);
    },
    // 深層（各地圖通關以後開的那幾層）
    q6(g, t) { for (const lx of [113, 202]) BG43.fallsLive(g, t, lx, 10, 0, 130, BG43.LAVA, lx, { sp: 26, drops: 2 }); flow(g, t, 0, 131, 320, 16, 14, '#fff0a0', 10, 21); },   // 兩根熔岩柱往下流、熔岩河流動
    q7(g, t) { Lair235.live.q7(g, t); },
    q6b(g, t) { [[22, 92], [50, 100], [76, 104], [246, 100], [270, 98], [294, 88]].forEach(([x, y], i) => { const ph = (t * 0.4 + i * 0.37) % 2.2; if (ph < 1) flare(g, x, y, Math.sin(ph * Math.PI) * 0.9, '#ffd0b0'); }); fall(g, t, 8, '#ffb060', { y0: 150, y1: 20, sp: 0.12, w: 1, a: 0.8, seed: 22 }); },   // 紅晶輪流閃光、火星往上飄
    g7(g, t) { wg(g, t, 'g7', 30, '#a8f0e0', 23); bubbles(g, t, 0, 320, 60, 150, 8, '#8fe8d8', 0.07, 24); cloud(g, t, 104, 5, '#b8d8d0', 0.12, 130, 27); },   // 冥河的水光、魂火慢慢往上飄、水面上的霧
    g8(g, t) { Lair235.turn(g, 'g8', t); wg(g, t, 'g8', 9, '#a8f0e0', 41); bubbles(g, t, 0, 320, 50, 150, 10, '#8fe8d8', 0.05, 24); cloud(g, t, 108, 2, '#b8d8d0', 0.12, 130, 27); },   // 水不流了，只偶爾閃一下；魂火往上飄
    g7b(g, t) { wg(g, t, 'g7b', 26, '#c8f8e8', 26); cloud(g, t, 100, 5, '#b8d8d0', 0.12, 130, 27); cloud(g, t, 60, -4, '#b8d8d0', 0.1, 110, 28); },   // 忘川的水光、霧
    f6(g, t) { snow(g, t, 26, 2); cloud(g, t, 22, 4, '#3a4a78', 0.45, 50, 29); },   // 下雪
    f7(g, t) { Lair235.turn(g, 'f7', t); LIVE.f6(g, t); },
    f6b(g, t) { snow(g, t, 22, 3); const ok = water('f6b', W.f6b[0]); for (let i = 0; i < 10; i++) { const ph = (t * 0.4 + hash(i) * 4) % 2; const x = 10 + hash(i * 3.1 + Math.floor(t * 0.2 + hash(i) * 2)) * 300, y = 110 + hash(i * 5.7) * 26; if (ph < 1 && ok(x, y)) flare(g, x, y, Math.sin(ph * Math.PI) * 0.8, '#e8f8ff'); } },   // 下雪、冰面的反光
    y4(g, t) { gears(g, t, 'y4', 0, 4); front(g, 'y4', 'y4mid'); gears(g, t, 'y4', 4); front(g, 'y4'); rings(g, t, 160, 74, 8, 26, '#8ff8ff', 0.35); },   // 齒輪轉動、巨核一圈圈發光
    y4b(g, t) {   // 齒輪轉動；裝了蜜的格子一明一暗、巢底的蜜往下滴；銅蜂在花圃和巢之間來回
      gears(g, t, 'y4b', 0, 2); front(g, 'y4b', 'y4bmid'); gears(g, t, 'y4b', 2);
      [[96, 4], [176, 4], [240, 4], [120, 18], [200, 18], [80, 32], [96, 32], [224, 32], [88, 46], [96, 59], [224, 59], [104, 73]].forEach(([x, y], i) => { const ph = (t * 0.3 + hash(i) * 5) % 1.8; if (ph < 1) alpha(g, Math.sin(ph * Math.PI) * 0.42, () => { rr(g, x - 5, y - 3, 11, 8, '#ffe890'); rr(g, x - 3, y - 5, 7, 12, '#ffe890'); }); });
      for (let i = 0; i < 5; i++) {
        const u = (t * (0.07 + hash(i) * 0.03) + hash(i * 3.7)) % 1, k = u < 0.5 ? u * 2 : 2 - u * 2, e = k * k * (3 - 2 * k), x0 = [34, 78, 246, 290, 270][i], x1 = [86, 100, 236, 232, 226][i], y1 = [40, 66, 26, 54, 12][i];
        const x = R0(x0 + (x1 - x0) * e + Math.sin(t * 2.3 + i * 2) * 4), y = R0(126 + (y1 - 126) * e + Math.sin(t * 3.1 + i) * 3), d = (u < 0.5) === (x1 > x0) ? 1 : -1, q = (c, a, b, w, h) => rr(g, d > 0 ? x + a : x - a - w + 1, y + b, w, h, c);
        q(Math.floor(t * 18 + i) % 2 ? '#e8fcff' : '#90c0c8', -2, Math.floor(t * 18 + i) % 2 ? -3 : -2, 4, 2); q('#7c4c14', -4, 0, 5, 3); q('#e0a840', -4, 0, 5, 2); q('#3c2410', -3, 0, 1, 3); q('#3c2410', -1, 0, 1, 3); q('#b87c2c', 1, 0, 3, 3); q('#50f0ff', 3, 1, 1, 1);
      }
    },
    y5(g, t) { gears(g, After201.slow('y5', t), 'y5'); },   // 萬機天樞倒下以後齒輪停住
    j4(g, t) { swords(g, t, { period: 6, dur: 2, y0: 10, y1: 50 }); near(g, 'j4', t); fall(g, t, 14, '#d8f0ff', { y0: 170, y1: 60, sp: 0.1, w: 1, h: 2, a: 0.7, seed: 30 }); },   // 飛劍、深淵底下的寒氣往上飄
    j5(g, t) {   // 斷劍浮在半空、一陣風過來劍刃依序閃一下；天劍遺鋒倒下以後劍都落回地上，不再響
      Lair201.j5live(g, t, () => { const e = pass(t, 4.2, 1.6, 0.6); if (e) [[54, 142, 42], [92, 141, 46], [112, 143, 33], [128, 141, 54], [160, 144, 112], [190, 141, 50], [208, 143, 36], [230, 141, 56], [262, 142, 38]].forEach(([x, y, h], i) => { const p = (e.p * 1.7 - i * 0.09) / 0.5; if (p > 0 && p < 1) alpha(g, Math.sin(p * Math.PI) * 0.9, () => { const yy = y - 4 - p * (h - 8); rr(g, x - 2, yy, 3, 1, '#ffffff'); rr(g, x - 1, yy - 3, 1, 7, '#e0f6ff'); }); }); });
      fall(g, t, 14, '#d8f0ff', { y0: 170, y1: 60, sp: 0.1, w: 1, h: 2, a: 0.7, seed: 30 });
    },
    j4b(g, t) { swords(g, t, { period: 10, dur: 2.4, y0: 10, y1: 36 }); near(g, 'j4b', t); fall(g, t, 12, '#9fd0a8', { y0: 0, y1: 170, sp: 0.1, drift: 26, w: 2, a: 0.8, seed: 31 }); },   // 竹葉飄落、偶爾一把飛劍
    x4(g, t) { BG43.armilTurn(g, 'x4', t * 0.18, () => { meteor(g, t, { period: 4, y0: 4, y1: 50 }); near(g, 'x4', t); }); },   // 流星、渾天儀的環轉動
    x5(g, t) { BG43.armilTurn(g, 'x5', t * 0.18, () => meteor(g, t, { period: 5, y0: 4, y1: 44 })); Lair201.x5live(g, t); },   // 流星、河水流到斷口散成星光往下掉、渾天儀的環轉動；天狗倒下以後睡在岸邊，河又流過去
    x4b(g, t) {   // 流星、水光；鱗片的銀光沿著魚群一條一條閃過去，另外有一小群魚從腳邊游過
      const ok = water('x4b', W.x4b[0]), wet = (x, y) => ok(x, y) && ![[36, 143, 14], [184, 128, 11], [238, 145, 15], [301, 134, 13]].some(([a, b, w]) => Math.abs(x - a) < w && y > b - 12 && y < b + 6);   // 礁石的顏色跟深水很像，另外避開
      meteor(g, t, { period: 5, y0: 4, y1: 60 }); near(g, 'x4b', t); wGlints(g, t, wet, 0, 114, 320, 34, 34, '#e8f0ff', 32);
      [[48, 121, 9.1, 11], [219, 139, -9.4, 7], [227, 121, 9.4, 7]].forEach(([x, y, dx, n], k) => { const p = ((t * 0.34 + k * 0.4) % 1.5) * n; for (let i = 0; i < n; i++) { const d = p - i; if (d > 0 && d < 1.6) alpha(g, 1 - d / 1.6, () => rr(g, x + dx * i, y + (i % 3 - 1) * 4.4 + (k === 0 ? i * 0.6 : 0), 4, 1, '#ffffff')); } });
      const u = (t * 0.05) % 1, a = Math.min(1, u * 8, (1 - u) * 8); alpha(g, a * 0.95, () => { for (let i = 0; i < 7; i++) { const x = R0(24 + u * 236 - i * 8 + (i % 3) * 3), y = R0(146 - Math.sin(u * Math.PI) * 5 + (i % 3 - 1) * 4 + Math.sin(t * 3 + i * 1.7) * 0.8), w = Math.floor(t * 7 + i) % 2; if (x < 14 || x > 290) continue; rr(g, x - 3, y + 3, 7, 1, '#22308a'); rr(g, x - 2, y - 1, 5, 1, '#b0c2ff'); rr(g, x - 5, y, 2, 1, '#d4e0ff'); rr(g, x - 3, y, 7, 1, '#ffffff'); rr(g, x + 4, y, 1, 1, '#141c50'); rr(g, x - 2, y + 1, 5, 1, '#6c84dc'); rr(g, x - 6, y - 1 + w, 1, 1, '#d4e0ff'); rr(g, x - 6, y + 1, 1, 1, '#d4e0ff'); } });
    },
    h4(g, t) { crowRing(g, t, 252, 30); near(g, 'h4', t); if (Village141.season() === 3) snowDrift(g, t, 1, 116, 170, [[22, 98], [88, 72], [232, 72], [290, 98]], 33); else fall(g, t, 10, '#c88868', { y0: 110, y1: 165, sp: 0.45, drift: 150, w: 4, a: 0.3, seed: 33 }); },   // 烏鴉繞著血月、風沙（冬天是雪粉）
    h5(g, t) { crowRing(g, t, 276, 28); if (Village141.season() === 3) snowDrift(g, t, 1, 122, 172, [[30, 100], [170, 56], [240, 62], [300, 100]], 35); else fall(g, t, 10, '#c88868', { y0: 110, y1: 165, sp: 0.45, drift: 150, w: 4, a: 0.3, seed: 33 }); Lair201.h5live(g, t, () => rings(g, t, 72, 91, 22, 40, '#ff9058', 0.3)); },   // 加上帳外的亡魂、鼓聲一圈圈傳出去
    h4b(g, t) { birds(g, t, { period: 10, dur: 5, y0: 10, y1: 40, c: '#201008' }); near(g, 'h4b', t); smoke(g, t, 40, 40, 6, '#3a2a28', 34, 30, 0.16); if (Village141.season() === 3) snowDrift(g, t, 1, 128, 172, [[41, 40], [108, 78], [244, 92], [284, 78]], 34); else fall(g, t, 9, '#d8a070', { y0: 120, y1: 168, sp: 0.4, drift: 140, w: 4, a: 0.3, seed: 34 }); },   // 烽燧的煙、風沙、飛鳥
    w4(g, t) { const d = After201.on('w4'); cranes(g, t, { period: 9, dur: 6, y0: 8, y1: 40 }); cloud(g, t, 108, 3, d ? '#c0ccf0' : '#fff0f4', 0.4, 100, 35); cloud(g, t, 122, -2, d ? '#a8b8e4' : '#ffe8f0', 0.35, 130, 36); near(g, 'w4', t); },   // 仙鶴、殿後面的雲海
    w5(g, t) { Lair235.live.w5(g, t); },
    w4b(g, t) { cranes(g, t, { period: 10, dur: 6.5, y0: 8, y1: 36 }); near(g, 'w4b', t); fall(g, t, 16, '#ffffff', { y0: 20, y1: 150, sp: 0.09, drift: 24, w: 2, a: 0.85, seed: 37 }); },   // 仙鶴、瓊花飄落
    gx4(g, t) { vortex(g, t, '#8fe8ff'); bubbles(g, t, 0, 320, 20, 150, 10, '#a8e8f0', 0.1, 38); },   // 海眼的漩渦轉動、氣泡
    gx5(g, t) { Lair235.live.gx5(g, t); },
    gx4b(g, t) { bubbles(g, t, 20, 300, 10, 150, 12, '#a8e8f0', 0.12, 39); cross(t, { period: 8, dur: 6, y0: 30, y1: 90 }, (x, y, dir) => { for (let i = 0; i < 6; i++) { const fx = x - dir * ((i * 11) % 30), fy = y + ((i * 7) % 16) + Math.sin(t * 3 + i) * 1.5; rr(g, fx, fy, 4, 2, '#5a90a8'); rr(g, fx - dir * 2, fy - 1 + (Math.floor(t * 6 + i) % 2) * 2, 2, 2, '#3a6a80'); } }); },   // 氣泡、一群魚游過
    jy4(g, t) { rings(g, t, 160, 78, 20, 54, '#ffffff', 0.16); wg(g, t, 'jy4', 22, '#ffffff', 40); },   // 白日一圈圈的光、鏡湖的水光
    jy5(g, t) { Lair235.live.jy5(g, t); },
    jy4b(g, t) { fall(g, t, 16, '#ffffff', { y0: 20, y1: 150, sp: 0.07, drift: 20, w: 2, a: 0.9, seed: 41 }); },   // 白葉飄落
    // 雲海天闕
    yq1(g, t) { cranes(g, t, { period: 8, dur: 6, y0: 14, y1: 60 }); cloud(g, t, 112, 4, '#ffffff', 0.5, 110, 42); cloud(g, t, 126, -3, '#f4f8ff', 0.45, 140, 43); near(g, 'yq1', t); },   // 仙鶴、天梯後面的雲海移動
    yq2(g, t) {   // 柱子上的閃電一直在；打雷的時候一道閃電劈下來，整片天亮一下，桌上的棋子跟著亮。雷閣舊主倒下以後不再打雷
      const q = After201.k('yq2', t); [[90, 12, 74, 142], [218, 12, 74, 142], [122, 8, 82, 132], [190, 8, 82, 132]].forEach(([x, w, y0, y1], i) => After201.arc(g, t, x, w, y0, y1, i));
      const e = q > 0 ? null : pass(t, 4.5, 0.5); if (e) { alpha(g, 1 - e.p, () => { rr(g, 153, 123, 16, 1, '#ffffff'); rr(g, 152, 124, 18, 5, 'rgba(232,240,255,0.55)'); }); const x0 = 40 + hash(e.k * 7.7) * 240; Amb180.hit('bolt', e.k, x0); if (e.p < 0.5 || (e.p > 0.6 && e.p < 0.8)) { let x = x0; for (let y = 0; y < 70 + hash(e.k) * 30; y += 4) { const nx = x + R0((hash(e.k * 3 + y) - 0.5) * 9); rr(g, Math.min(x, nx), y, Math.abs(nx - x) + 1, 1, '#f0e8ff'); rr(g, nx, y, 1, 4, '#ffffff'); x = nx; } alpha(g, 0.14, () => rr(g, 0, 0, 320, 180, '#d8d0ff')); } }
      cloud(g, t, 30, 6, '#3a3458', 0.5 - q * 0.34, 120, 44); cloud(g, t, 44, -4, '#2e2a4a', 0.5 - q * 0.38, 150, 45);
    },
    yq2b(g, t) {   // 齒輪跟著刻箭轉；三把壺一滴一滴往下接，乾掉的那幾只偶爾滴一滴；遠處打雷，整條長廊亮一下（雷閣舊主倒下以後就不打雷了）
      gears(g, t, 'yq2b');
      [[56, 67, 72], [89, 89, 96], [118, 110, 113]].forEach(([x, y0, y1], i) => { const u = (t * 1.6 + i * 0.37) % 1; if (u < 0.6) rr(g, x, y0 + (y1 - y0) * (u / 0.6) ** 2, 1, 2, '#e8f8ff'); else alpha(g, 1 - (u - 0.6) / 0.4, () => rr(g, x - 1 - R0((u - 0.6) * 5), y1, 3 + R0((u - 0.6) * 10), 1, '#cfeaff')); });
      [[72, 56], [154, 47], [235, 46]].forEach(([x, y], i) => { const u = (t + i * 1.9) % 5.6; if (u < 1.1) { const q = y + u * u * 78; if (q < 150) rr(g, x, q, 1, 2, '#bfe0ff'); } });
      const e = After201.on('yq2b') ? null : pass(t, 6.5, 0.5); if (e && (e.p < 0.4 || (e.p > 0.55 && e.p < 0.75))) alpha(g, 0.15, () => rr(g, 0, 0, 320, 180, '#d8d0ff'));
      cloud(g, t, 158, 3, '#c8c0f0', 0.16, 120, 46);
    },
    yq3(g, t) { meteor(g, t, { period: 7, y0: 4, y1: 40 }); cloud(g, t, 124, 3, '#8a74b4', 0.34, 130, 48); cloud(g, t, 138, -2, '#7a66a6', 0.34, 150, 49); near(g, 'yq3', t); },   // 流星、樓後面的雲波
    // 終局迴廊
    jl1(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 40 }); near(g, 'jl1', t); [[10, 78], [54, 78], [62, 70], [106, 70], [114, 78], [262, 78], [270, 70]].forEach(([x, y], i) => alpha(g, 0.35 + 0.3 * Math.sin(t * 5 + i * 1.7), () => rr(g, x - 1, y - 2, 3, 4, '#fff0a0'))); },   // 流星、門上的燈火搖晃
    jl2(g, t) {   // 桌上的菜冒著熱氣（近的高、遠的矮；右邊最近的是空碗，不冒）、兩排燈籠一明一暗、盡頭的光慢慢呼吸
      [[134, 134, 1], [172, 131, 1], [160, 124, 1], [139, 118, 0.8], [181, 118, 0.8], [160, 99, 0.6], [147, 96, 0.5], [173, 96, 0.5], [160, 84, 0.36]].forEach(([x, y, k], i) => smoke(g, t + i * 1.3, x, y, k > 0.7 ? 3 : 2, '#f0e8e0', 18 * k, 2, 0.3 * k + 0.06));
      [[109, 23, 5], [211, 23, 5], [124, 34, 3], [196, 34, 3]].forEach(([x, y, w], i) => alpha(g, 0.16 + 0.16 * Math.sin(t * 4 + i * 1.7), () => rr(g, x - (w >> 1), y - (w >> 1), w, w, '#fff6c8')));
      alpha(g, 0.1 + 0.08 * Math.sin(t * 0.9), () => { rr(g, 146, 47, 28, 26, '#fff4dc'); rr(g, 150, 43, 20, 4, '#fff4dc'); });
    },
    jl3(g, t) { fall(g, t, 12, '#e8d8a8', { y0: 10, y1: 150, sp: 0.06, drift: 8, w: 1, a: 0.6, seed: 50 }); alpha(g, 0.12 + 0.08 * Math.sin(t * 4), () => flare(g, 160, 59, 1, '#ffe8a0')); },   // 灰塵在燈下慢慢飄、油燈一明一暗
    jl4(g, t) {   // 兩道窗光裡的灰塵、樑縫漏下來的一線流砂
      fall(g, t, 14, '#e8dcc8', { y0: 50, y1: 150, sp: 0.05, drift: -10, w: 1, a: 0.6, seed: 51 });
      for (let i = 0; i < 14; i++) { const u = (t * 0.9 + i / 14) % 1; rr(g, 169 + (i % 5 === 0 ? 1 : 0), 14 + u * 124, 1, 3, i % 3 ? '#ffe8a0' : '#fffbe0'); }
      for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1, s = i % 2 ? 1 : -1; rr(g, 169 + s * (2 + u * 9), 141 + u * 5, 1, 1, '#ffe8a0'); }
    },
    jl5(g, t) {   // 流星、沙漏的沙往下漏、反光滑過玻璃、破洞旁浮著碎片、星砂往上飄
      const H = HG58; meteor(g, t, { period: 7, y0: 4, y1: 50 }); near(g, 'jl5', t);
      for (let i = 0; i < 10; i++) { const ph = (t * 1.3 + i / 10) % 1; rr(g, H.X - (i % 3 === 0 ? 1 : 0), 95 + ph * 12, 1, 2, i % 3 ? '#e69c2c' : '#fff0a0'); }
      for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, s = i % 2 ? 1 : -1; rr(g, H.X + s * (1 + ph * 15), 110 + ph * 8, 1, 1, i % 3 ? '#fff0a0' : '#c07420'); }   // 砂從丘頂滑下來
      const q = (t % 5) / 1.6; if (q < 1) for (let y = 30; y < 143; y++) { if (Math.abs(y - 86) < 11) continue; const w = H.hw(y), x = R0(H.X - w + 2 + (w * 2 - 5) * q - (y - 86) * 0.05); if (H.kind(H.at(x, y)) === 'glass') rr(g, x, y, 2, 1, 'rgba(255,255,255,0.7)'); }   // 一道反光
      for (const sd of [-1, 1]) {   // 上蓋兩角掛著金鈴和紅穗，輕輕擺
        const x = H.X + sd * 33, sw = Math.sin(t * 1.5 + sd) * 1.4; for (let i = 0; i < 16; i++) { const X = R0(x + sw * i / 16); if (i < 4) rr(g, X, 22 + i, 1, 1, '#8e5e22'); else if (i < 8) rr(g, X - 1, 22 + i, 3, 1, i === 4 ? '#fff4bc' : i === 7 ? '#8e5e22' : '#f0c860'); else rr(g, X - (i > 9 ? 1 : 0), 22 + i, i > 9 ? 3 : 1, 1, i % 2 ? '#e04848' : '#a82838'); }
      }
      [[254, 44, 0], [263, 38, 1], [267, 47, 2], [260, 53, 3]].forEach(([x, y, i]) => { const yy = y + R0(Math.sin(t * 1.3 + i * 1.9) * 2), l = Math.sin(t * 2 + i * 2) > 0.3; rr(g, x, yy, 1, 3, '#4c5a8c'); rr(g, x + 1, yy - 1, 1, 3, l ? '#ffffff' : '#b4c8e8'); rr(g, x + 2, yy, 1, 1, '#d2e2f4'); });
      End249.heap(g, 'jl5', t);   // v249：司歲倒下以後留在地上的東西
      fall(g, t, 16, '#ffe8a0', { y0: 160, y1: 40, sp: 0.07, w: 1, a: 0.8, seed: 52 });
    },
  });
  globalThis.Live174bare = bare;
  globalThis.Live174mask = (id) => { const q = W[id]; if (!q) return null; water(id, q[0]); return { m: maskCache[id], box: q.slice(1) }; };

  for (const id of Object.keys(LIVE)) {
    const fn = LIVE[id], prev = Explore.deco[id];
    Explore.deco[id] = (g, t, force) => { if (prev) prev(g, t, force); Amb180.at = force ? null : id; g.save(); try { fn(g, t); } finally { g.restore(); } };
  }
  Village141.live.leige = { back: (g, t) => LIVE.yq2(g, t) };   // 陪鍾晚回天闕的那一段在九霄雷閣裡演，柱子上的閃電照樣在
  globalThis.Live174 = { LIVE, GEARS, inFront, kit: { rr, hash, alpha, pass, birds, meteor, smoke, fall, flare, waterOn, wGlints, wFlow } };   // kit：劇情地點的動態背景（v246placelive）也用這些
})();
;
// ===== [v178bossfx] 頭目身邊的動態特效：仙珠、落羽、狐火、火星、飛劍、鏡片、雪花、流砂等，畫在身後和身前兩層 =====
// 用途：每隻頭目各有一段，畫在 BOSS57.fx 裡（原本就有的那幾隻，天狼的星辰、蛟王的仙霧、天狗的裂縫、雷獸的電、龜和鯨的水波、擺渡人的河霧，照樣先畫）。
// ・身體本身的動作在各造型裡（art-06.js、art-04.js 的 MonArt.wv）
// ・規則：全部用 2×2 的格子、固定的幾個顏色，不用漸層；位置用造型的 24 格座標；頭目倒下時一起淡掉
(function () {
  if (typeof BOSS57 === 'undefined' || typeof document === 'undefined') return;
  const TAU = Math.PI * 2;
  const hash = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let g, X, Y, k, t, base;   // 每次呼叫先設好：畫布、座標換算、一格多大、時間、整體透明度
  const step = (a) => (a > 0.75 ? 1 : a > 0.45 ? 0.7 : a > 0.2 ? 0.4 : 0);   // 淡出分三階，不用平滑的
  const dot = (x, y, c, a = 1, s = 1) => { a = step(a); if (!a) return; g.globalAlpha = base * a; g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2 * s, 2 * s); };
  // 用字元排的小圖：每個字一格（2×2），'.' 空白；flip 左右翻
  const glyph = (x, y, rows, pal, a = 1, flip = false) => { const h = rows.length, w = rows[0].length, x0 = x - w, y0 = y - h; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][flip ? w - 1 - i : i]; if (c !== '.') dot(x0 + i * 2, y0 + j * 2, pal[c], a); } };
  // 同一種小圖，轉到 ang 的方向（圖裡朝下的那一頭對著 ang）；角度分 32 格，轉的時候才不會抖
  const glyphR = (x, y, rows, pal, ang, sq = 1) => {
    const h = rows.length, w = rows[0].length, q = TAU / 32, an = Math.round(ang / q) * q - Math.PI / 2, c = Math.cos(an), s = Math.sin(an), R = Math.ceil(Math.hypot(w, h) / 2);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const u = Math.floor(i * c + j * s + w / 2), v = Math.floor((-i * s + j * c) / sq + h / 2);
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      const k0 = rows[v][u]; if (k0 !== '.') dot(x + i * 2, y + j * 2, pal[k0]);
    }
  };
  // 往上飄的火星、光點（vy 負的就往下）
  const motes = (n, x0, x1, y0, y1, sp, cols, o = {}) => { for (let i = 0; i < n; i++) { const s = (o.seed || 0) + i, q = t * sp * (0.7 + hash(s * 3.1) * 0.6) + hash(s), c = Math.floor(q), u = q - c, r = hash(s * 7.7 + c * 1.9); dot(X(x0 + (x1 - x0) * r + Math.sin(u * 5 + s) * (o.sway == null ? 0.7 : o.sway) + (o.drift || 0) * u), Y(y0 + (y1 - y0) * u), cols[i % cols.length], Math.min(1, u * 6) * (1 - u * 0.85), o.big && i % o.big === 0 ? 2 : 1); } };
  // 一團鬼火、狐火：火苗高低晃，尾巴往上飄兩點
  const WISP = [['..1..', '..2..', '.121.', '.232.', '12321', '12321', '.121.'], ['.1...', '.12..', '.121.', '12321', '12321', '12221', '.111.'], ['...1.', '..21.', '.121.', '12321', '12321', '12221', '.111.']];
  const wisp = (x, y, cols, seed = 0, a = 1) => { const f = Math.floor(t * 7 + seed * 3) % 3; glyph(x, y, WISP[f], { 1: cols[0], 2: cols[1], 3: cols[2] }, a); const u = (t * 1.3 + seed) % 1; dot(x + Math.sin(seed * 5 + u * 4) * 3, y - 8 - u * 9, cols[0], a * (1 - u)); };
  // 繞著身體轉的東西：back 層畫後半圈，front 層畫前半圈
  const orbit = (layer, n, cx, cy, rx, ry, sp, fn, tilt = 0) => { for (let i = 0; i < n; i++) { const a = t * sp + i / n * TAU, z = Math.sin(a); if ((z > 0) !== (layer === 'front')) continue; const dx = Math.cos(a) * rx, dy = z * ry; fn(X(cx + dx - dy * tilt), Y(cy + dy + dx * tilt), i, a, z); } };
  // 往下飄的羽毛、雪、花瓣、紙
  const fall = (n, x0, x1, y0, y1, sp, sway, fn, seed = 0) => { for (let i = 0; i < n; i++) { const s = seed + i, q = t * sp * (0.75 + hash(s * 2.3) * 0.5) + hash(s * 5.1), c = Math.floor(q), u = q - c, w = Math.sin(u * TAU * 1.5 + s * 2); fn(X(x0 + (x1 - x0) * hash(s * 7.7 + c * 1.9) + w * sway), Y(y0 + (y1 - y0) * u), i, w, Math.min(1, u * 8) * Math.min(1, (1 - u) * 5)); } };
  // 一陣一陣噴出來的煙：每一團慢慢變大、變淡（格子拼的圓）
  const puff = (x, y, r, c, a) => { r = Math.round(r); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.6) dot(x + i * 2, y + j * 2, c, a); };
  const bob = (i, sp = 1.6) => Math.sin(t * sp + i * 2.1);

  const PEARL = ['..111..', '.12221.', '1233221', '1233221', '1222241', '.12441.', '..111..'], SWORD = ['..3..', '..3..', '33333', '.121.', '.121.', '.121.', '.121.', '.121.', '.121.', '..1..'], SHARD = ['...1..', '..121.', '.1223.', '122233', '122331', '.1231.', '.131..', '..1...'], SHARD2 = ['.1..', '1231', '1233', '.131', '..1.'];
  const FEATHER = ['...12', '..123', '.123.', '123..', '12...', '1....'], FEATHER2 = ['12233', '.1223'];
  const FLAKE = ['..1..', '1.1.1', '.121.', '1.1.1', '..1..'], PETAL = ['..12', '.122', '1221', '11..'], PAPER = ['11111', '12221', '11211', '12121', '11211', '12221', '11111', '1.1.1'], PAPER2 = ['.11', '.12', '.11', '.12', '.11', '.12', '.11'];
  const ROCK = ['..111..', '.112221', '1122233', '1222333', '.22333.', '..33...'], ROCK2 = ['.111.', '11223', '12233', '.333.'];
  const SHEATH = ['3333', '.12.', '.12.', '.33.', '.12.', '.12.', '.12.', '.33.', '.12.', '.12.', '3333'], LEAF = ['..11', '.121', '1211', '11..'], SHEET = ['11111', '12321', '12321', '12321', '12221', '12441', '11441'], SHEET2 = ['.12', '.12', '.12', '12.', '12.', '12.'];
  const COIN = ['.111.', '12221', '12.21', '12221', '.111.'], COIN2 = ['12', '12', '12', '12', '12'], BUBBLE = ['.111.', '12..1', '1...1', '1..31', '.111.'], BUBBLE2 = ['.1.', '121', '.1.'];
  const TOWER = ['.....1.....', '....121....', '...12221...', '..1111111..', '...12321...', '...12321...', '.111111111.', '..1222221..', '..1232321..', '11111111111', '.122222221.', '.123232321.', '.122222221.', '.122212221.', '.122212221.', '..2..2..2..'];

  const F = {
    // 九霄鸞鳥：五顆仙珠繞著身體漂浮，拖一小段光；偶爾落下羽毛
    luanbird(L) {
      const pal = [{ 1: '#1e6a6a', 2: '#58d8c8', 3: '#f4fff8', 4: '#2f9c94' }, { 1: '#a8641c', 2: '#ffd060', 3: '#fffbe0', 4: '#e09a30' }];
      orbit(L, 5, 10.0, 11.6, 11.0, 5.4, 0.5, (x, y, i, a, z) => {
        y += bob(i) * 4; const p = pal[i % 2];
        for (let j = 3; j <= 9; j++) dot(X(10.0 + Math.cos(a - j * 0.08) * 11.0 - Math.sin(a - j * 0.08) * 0.65), Y(11.6 + Math.sin(a - j * 0.08) * 5.4 + Math.cos(a - j * 0.08) * 1.32) + bob(i) * 4, j < 6 ? p[3] : p[2], 1.1 - j * 0.09);
        glyph(x, y, PEARL, p);
        if ((t * 1.1 + i * 0.37) % 1 < 0.16) { dot(x + 6, y - 9, '#ffffff'); dot(x + 6, y - 11, '#ffffff', 0.7); dot(x + 6, y - 7, '#ffffff', 0.7); dot(x + 4, y - 9, '#ffffff', 0.7); dot(x + 8, y - 9, '#ffffff', 0.7); }
      }, 0.12);
      if (L === 'front') { fall(4, 1, 20, 0, 21, 0.16, 1.8, (x, y, i, w, a) => glyph(x, y, Math.abs(w) < 0.45 ? FEATHER2 : FEATHER, i % 2 ? { 1: '#a02a18', 2: '#f07038', 3: '#ffd070' } : { 1: '#1e6a6a', 2: '#58d8c8', 3: '#e8fff0' }, a, w > 0)); }
      else motes(18, -2, 22, 22, 0, 0.22, ['#ffd060', '#fff4c0', '#58d8c8']);
    },
    // 玄尾妖狐：六團狐火前後繞行，紫光點往上升
    blackfox(L) {
      orbit(L, 7, 10.0, 13.0, 11.4, 6.0, 0.55, (x, y, i) => wisp(x, y + bob(i) * 4, i % 3 ? ['#6a30c0', '#a868ff', '#f0e0ff'] : ['#a02878', '#f060b8', '#ffe4f6'], i), -0.08);
      if (L === 'back') motes(22, -1, 24, 22, -2, 0.26, ['#a868ff', '#6a30c0', '#e0c8ff']);
    },
    // 熔岩石魔：火星往上竄，身上落下碎石，腳邊的岩漿冒泡
    lavagolem(L) {
      if (L === 'back') { motes(26, 0, 25, 20, -5, 0.34, ['#ff7a20', '#ffc040', '#ff4a10'], { sway: 1.2, big: 5 }); return; }
      motes(12, -1, 22, 20, 0, 0.42, ['#ffe890', '#ff9a30'], { seed: 40, sway: 1.0 });
      for (let i = 0; i < 4; i++) { const q = t * 0.6 + i * 0.27, u = q % 1, x = X([3, 8, 21.6, 14][i] + hash(i + Math.floor(q)) * 1.6), y = Y(20.6); if (u < 0.6) { dot(x, y - 2, '#ffb030'); dot(x + 2, y - 2, '#ffe890'); if (u > 0.3) { dot(x, y - 4, '#ff7a20'); dot(x + 2, y - 4, '#ffb030'); } } else { const v = (u - 0.6) / 0.4; for (const s of [-1, 1]) dot(x + s * (3 + v * 6), y - 5 - Math.sin(v * Math.PI) * 5, '#ffc040', 1 - v * 0.7); } }
    },
    // 殭屍王：鬼火跟在身邊，鎮屍符一張張飄著轉
    zombieking(L) {
      const p = { 1: '#a8842c', 2: '#c03020' }, y = { 1: '#f4d458', 2: '#c03020' };
      orbit(L, 6, 12.6, 11.0, 12.0, 5.2, 0.42, (x, yy, i, a, z) => { yy += bob(i, 1.3) * 5; if (i % 2) wisp(x, yy, ['#1e7a4c', '#58c88c', '#e0ffe8'], i); else glyph(x, yy, Math.abs(Math.cos(t * 1.4 + i)) < 0.4 ? PAPER2 : PAPER, z > 0 ? y : p); });
      if (L === 'back') motes(18, 1, 24, 23, 2, 0.2, ['#58c88c', '#1e7a4c', '#a0f0c0'], { sway: 1.4 });
    },
    // 偃甲巨像：背後兩根管子一陣一陣冒白煙，核心閃出青色火花
    colossus(L) {
      if (L === 'back') { for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const u = (t * 0.4 + i / 5 + j * 0.4) % 1; puff(X([16.2, 17.9][j] + u * u * 4.5 + Math.sin(u * 5 + j) * 0.4), Y([1.0, 2.0][j] - u * 8.5), 1 + u * 3.4, u < 0.3 ? '#efe6d2' : '#b4a68c', 0.85 - u * 0.8); } return; }
      const q = Math.floor(t * 1.4), u = t * 1.4 - q; if (u < 0.6) for (let i = 0; i < 5; i++) { const a = hash(q * 3 + i) * TAU; dot(X(12.2) + Math.cos(a) * u * 34, Y(10.7) + Math.sin(a) * u * 26 + u * u * 26, i % 2 ? '#d8ffff' : '#40d8e8', 1 - u); }
      motes(9, 2, 22, 23, 18, 0.3, ['#d0c0a0', '#8a7a60'], { sway: 1.6 });
    },
    // 無名劍魄：八把小飛劍排成一圈繞著轉，劍尖朝著飛的方向，尾巴拖在劍柄後面
    swordsoul(L) {
      orbit(L, 8, 12.4, 13.6, 12.4, 4.4, 0.6, (x, y, i, a, z) => { y += bob(i, 1.8) * 3; for (let j = 1; j < 5; j++) dot(X(12.4 + Math.cos(a - j * 0.07) * 12.4), Y(13.6 + Math.sin(a - j * 0.07) * 4.4) + bob(i, 1.8) * 3, '#8ab8f0', 0.9 - j * 0.16); const kx = X(1) - X(0), vx = -Math.sin(a) * 12.4 * 0.6 * kx, vy = Math.cos(a) * 4.4 * 0.6 * kx + Math.cos(t * 1.8 + i * 2.1) * 5.4; glyphR(x, y, SWORD, { 1: z > 0 ? '#9cc0ec' : '#5878a8', 2: '#ffffff', 3: '#d8b048' }, Math.atan2(vy, vx), 0.72 + 0.28 * Math.min(1, Math.hypot(vx, vy) / (7.4 * kx))); });
      if (L === 'back') motes(16, 1, 23, 22, -1, 0.3, ['#d8ecff', '#8ab8f0']);
    },
    // 天狼星獸：星辰照原本的
    // 劍心魔：腳下的黑煙往上捲，紅色的心魔火點
    yandemon(L) {
      if (L === 'back') for (let i = 0; i < 14; i++) { const u = (t * 0.2 + i / 14) % 1, s = i % 2 ? 1 : -1; puff(X(13.4 + s * (6.6 + hash(i) * 2.4 - u * 3) + Math.sin(u * 6 + i) * 1.2), Y(22.4 - u * 22), 3.2 - u * 2.2, i % 3 ? '#4a2458' : '#7a2c50', 0.95 - u * 0.75); }
      motes(L === 'back' ? 14 : 8, 2, 25, 22, -1, 0.28, ['#ff4858', '#a01c38', '#ffb0a0'], { seed: L === 'back' ? 0 : 20, sway: 1.2 });
      if (L === 'front') for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; dot(X(8.0 + i * 0.5), Y(19 + u * 4), '#e03048', 1 - u); }
    },
    // 畫戟戰魂：戰火的火星和灰燼，兩團戰魂火
    halberdsoul(L) {
      if (L === 'back') { motes(26, 1, 24, 23, -3, 0.36, ['#ff7024', '#ffc050', '#e03424'], { sway: 1.3, big: 6 }); return; }
      motes(10, 2, 22, 23, 6, 0.4, ['#fff2b8', '#ff7024'], { seed: 30 });
      for (let i = 0; i < 4; i++) wisp(X([2.0, 20.6, 0.8, 22.6][i]) + bob(i, 1.1) * 4, Y([18.0, 7.4, 8.6, 17.0][i]) + bob(i + 1, 1.5) * 5, ['#c02c18', '#ff8030', '#fff2b8'], i + 0.4);
    },
    // 玄溟巨鰲：島上飛的水靈，氣泡從水面冒上來
    guiao(L) {
      if (L === 'front') { motes(14, -2, 21, 20, 11, 0.3, ['#dcfaff', '#7ce0f5'], { sway: 0.4 }); return; }
      for (let i = 0; i < 11; i++) { const x = X(13 + Math.sin(t * 0.4 + i * 1.3) * 11 + i * 0.3), y = Y(5.4 + Math.sin(t * 0.8 + i * 2.2) * 4), c = i % 2 ? '#ffe08a' : '#7cf0d0'; dot(x, y, '#ffffff'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(x + a, y + b, c, 0.5 + 0.5 * Math.sin(t * 3 + i)); }
    },
    // 千悔魘：碎鏡片繞著飄，會反光；紫霧往上升
    qianhui(L) {
      orbit(L, 9, 12.6, 12.0, 12.8, 5.6, -0.45, (x, y, i, a, z) => glyph(x, y + bob(i) * 5, i % 2 ? SHARD : SHARD2, { 1: '#7a5a98', 2: '#c8b8e8', 3: Math.sin(a * 3 + i) > 0.5 ? '#ffffff' : '#e8a0c8' }), 0.1);
      if (L === 'back') motes(24, 1, 24, 23, -2, 0.22, ['#7a3aa8', '#c060d0', '#f0b0e0'], { sway: 1.6 });
    },
    // 萬機天樞：一圈星點連成的星圖慢慢轉，青光沿著中樞往上送
    tianshu(L) {
      const p = [];
      const n = 10; for (let i = 0; i < n; i++) { const a = t * 0.3 + i / n * TAU; p.push([X(12.4 + Math.cos(a) * 13), Y(10 + Math.sin(a) * 4.6 - Math.cos(a) * 1.4), Math.sin(a) > 0]); }
      for (let i = 0; i < n; i++) { const [x, y, fr] = p[i], [x2, y2] = p[(i + 1) % n]; if (fr !== (L === 'front')) continue; if (i % 5 !== 4) for (let j = 1; j < 7; j += 2) dot(x + (x2 - x) * j / 7, y + (y2 - y) * j / 7, '#3ab0c0', 1); const b = Math.sin(t * 3 + i * 1.7) > 0.3; dot(x, y, '#d0ffff', 1, i % 3 ? 1 : 2); if (b) for (const [u, v] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(x + u, y + v, '#58d8e8', 0.7); }
      if (L === 'front') motes(5, 11.4, 13.4, 20, 14, 0.7, ['#d0ffff', '#58d8e8'], { sway: 0.2 });
      else motes(18, 1, 24, 22, -2, 0.2, ['#f0d070', '#58d8e8']);
    },
    // 燼心地龍：火星，嘴裡一口一口吐出來的熱煙
    emberwyrm(L) {
      if (L === 'back') { motes(26, 0, 25, 20, -5, 0.36, ['#ff7418', '#ffcc3c', '#c83010'], { sway: 1.4, big: 6 }); return; }
      motes(12, -1, 20, 20, 2, 0.44, ['#ffe24a', '#ff9a30'], { seed: 50, sway: 1.1 });
      const u = (t * 0.4) % 1; if (u < 0.75) for (let i = 0; i < 4; i++) { const v = u * 1.5 - i * 0.12; if (v > 0 && v < 1) puff(X(3 - v * 4.4), Y(8.2 - v * 2.8 + Math.sin(v * 6 + i) * 0.3), 1.2 + v * 2.2, v < 0.35 ? '#ff9a30' : '#7a4030', 0.9 - v * 0.8); }
    },
    // 天劍遺鋒：劍氣貼著劍身往上竄，光點繞著劍轉
    skyblade(L) {
      if (L === 'back') { for (let i = 0; i < 12; i++) { const u = (t * 0.55 + hash(i)) % 1, x = X(4 + i * 1.75), n = 4 + i % 4; for (let j = 0; j < n; j++) dot(x, Y(22 - u * 21) + j * 4, j ? '#9ac8ff' : '#e8faff', (1 - u) * (1 - j / n * 0.6)); } return; }
      motes(12, 3, 24, 22, 2, 0.4, ['#e8faff', '#9ac8ff'], { sway: 0.3 });
      for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i * 0.5) % 1, y = Y(21 - u * 18); for (let j = -5; j <= 5; j++) { const z = 1 - Math.abs(j) / 5; dot(X(14.6) + j * 4, y + z * 5, '#9ac8ff', (1 - u) * (0.4 + z * 0.6)); } }
    },
    // 沉淵古鯨：背上的水柱一陣一陣噴，身邊有發光的小魚游過
    deepwhale(L) {
      if (L === 'back') {
        const q = (t % 5) / 5; if (q < 0.5) { const p = Math.min(1, q * 8) * Math.min(1, (0.5 - q) * 6), hh = 6.5 * p; for (let i = 0; i < 26; i++) { const u = (t * 1.5 + hash(i)) % 1, s = hash(i * 3.7) - 0.5, up = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62); dot(X(17.4 + s * (0.6 + u * u * 7)), Y(4.6 - up * hh + u * u * u * 3), i % 3 ? '#a8f0ff' : '#ffffff', p * (1.1 - u * 0.8)); } }
      }
      for (let i = 0; i < 4; i++) { if ((i % 2 === 0) !== (L === 'back')) continue; const u = (t * 0.1 + i * 0.27) % 1, x = X(25 - u * 27), y = Y([5, 17.4, 9, 15.6][i] + Math.sin(u * 14 + i) * 1.1), w = Math.floor(t * 6 + i) % 2 ? 2 : -2, a = Math.min(1, u * 8) * Math.min(1, (1 - u) * 6); dot(x, y, '#ecffff', a); dot(x + 2, y, '#68eeff', a); dot(x + 4, y, '#68eeff', a); dot(x + 2, y - 2, '#3aa8d0', a); dot(x + 6, y + w, '#3aa8d0', a); }
      if (L === 'front' && t % 5 > 0.7 && t % 5 < 3.2) for (let i = 0; i < 22; i++) { const u = (t * 0.9 + hash(i * 1.7)) % 1, x = X(3 + hash(i * 5.3) * 19 - u * 1.4), y = Y(-2 + u * 22.4), a = Math.min(1, (t % 5 - 0.7) * 2) * Math.min(1, (3.2 - t % 5) * 2); dot(x, y, '#ffffff', a); dot(x, y - 2, '#a8f0ff', a); if (i % 2) dot(x, y - 4, '#68c8e8', a * 0.7); }   // 噴上去的水灑下來
      if (L === 'front') motes(12, -1, 22, 20, 10, 0.26, ['#68eeff', '#ecffff'], { sway: 0.5 });
    },
    // 玄霜木后：雪花慢慢飄，夾著淡紫的梅花瓣
    frostfox(L) {
      const b = L === 'back';
      fall(b ? 18 : 10, -2, 25, -1, 22, 0.13, 1.6, (x, y, i, w, a) => { if (i % 3 === 0) glyph(x, y, FLAKE, { 1: b ? '#7ab0d8' : '#c8ecff', 2: '#ffffff' }, a); else dot(x, y, b ? '#a8d4f0' : '#ffffff', a); }, b ? 0 : 30);
      fall(b ? 5 : 5, -1, 24, 3, 22, 0.17, 2.2, (x, y, i, w, a) => glyph(x, y, PETAL, { 1: '#a878d0', 2: '#f0d0ff' }, a, w > 0), b ? 60 : 80);
    },
    // 隕星天狗：裂縫前後浮著的隕石碎塊，拖著紫火
    meteorhound(L) {
      orbit(L, 7, 10.0, 12.6, 12.4, 8.0, 0.35, (x, y, i) => { y += bob(i, 1.2) * 5; for (let j = 0; j < 3; j++) { const u = (t * 1.6 + j / 3 + i * 0.2) % 1; dot(x + Math.sin(j * 4 + i) * 3, y - 4 - u * 9, u < 0.4 ? '#f0b0ff' : '#a040e0', 1 - u); } glyph(x, y, i % 2 ? ROCK : ROCK2, { 1: '#c8b0e8', 2: '#6a5494', 3: '#e070ff' }); }, 0.2);
      if (L === 'front') motes(12, -2, 20, 22, 0, 0.3, ['#e070ff', '#ffd070', '#8040d0'], { sway: 1.1 });
    },
    // 冥河擺渡人：河面上漂的水燈，幾縷魂火跟著船
    ferrylord(L) {
      for (let i = 0; i < 5; i++) { if ((i % 2 === 0) !== (L === 'back')) continue; const u = (t * 0.05 + i * 0.21) % 1, x = X(26 - u * 30), y = Y((L === 'back' ? 19.4 : 22.6) + bob(i, 1.4) * 0.25), a = Math.min(1, u * 9) * Math.min(1, (1 - u) * 7); dot(x, y - 4, '#e8fff4', a); dot(x, y - 6, '#5ce8b0', a * (0.7 + 0.3 * Math.sin(t * 6 + i))); for (const d of [-4, -2, 0, 2, 4]) dot(x + d, y - (Math.abs(d) === 4 ? 2 : 0), '#d8a868', a); dot(x - 2, y - 2, '#f0c890', a); dot(x + 2, y - 2, '#f0c890', a); }
      if (L === 'back') { for (let i = 0; i < 4; i++) wisp(X([20.6, 4.6, 22.8, 1.2][i] + Math.sin(t * 0.6 + i * 2) * 1.2), Y([5.4, 7.0, 12.0, 11.4][i]) + bob(i, 1.1) * 6, ['#1a7a5c', '#58e0b0', '#e8fff4'], i); motes(14, 0, 24, 20, 1, 0.18, ['#58e0b0', '#c8ffe8'], { sway: 1.4 }); }
    },
    // 破陣鬼將：斷頸竄出的火星、飄下來的旗布碎片和灰
    wargeneral(L) {
      if (L === 'front') { motes(14, 9.4, 14.6, 5, -5, 0.6, ['#fff0a0', '#ff9030', '#ffd050'], { sway: 1.2 }); fall(6, 0, 22, 0, 23, 0.16, 1.6, (x, y, i, w, a) => glyph(x, y, PETAL, { 1: '#701820', 2: '#c83828' }, a, w > 0), 12); return; }
      motes(24, 1, 25, 23, -3, 0.3, ['#c83828', '#ff9030', '#6a5a58'], { sway: 1.4, big: 6 });
    },
    // 無相鏡主：鏡框一圈圈的光往外散，小鏡片慢慢繞
    wuxiang(L) {
      if (L === 'back') { for (let r = 0; r < 2; r++) { const u = (t * 0.32 + r * 0.5) % 1, R = 7.4 + u * 5.4, n = 44; for (let i = 0; i < n; i++) { if ((i + r) % 4 === 3) continue; const a = i / n * TAU; dot(X(12.8 + Math.cos(a) * R), Y(7.4 + Math.sin(a) * R), i % 2 ? '#c8d8ff' : '#e8c878', 1.1 - u); } } motes(16, 1, 24, 22, -2, 0.2, ['#ffffff', '#c8d8ff']); return; }
      for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; if (u < 0.3) { const x = X([4.2, 20.4, 12.6][i]), y = Y([13, 10, 3.4][i]); dot(x, y, '#ffffff'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(x + a, y + b, '#ffffff', 0.7); if (u > 0.1 && u < 0.2) for (const [a, b] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) dot(x + a, y + b, '#c8d8ff', 0.7); } }
    },
    // 追不回的昨日：金砂往回流、往上飄，褪色的舊頁飄走
    shazuo(L) {
      if (L === 'back') { motes(30, 0, 24, 23, -3, 0.28, ['#e8c868', '#fff0b0', '#a88848'], { sway: 1.8, drift: 2.5 }); return; }
      for (let i = 0; i < 4; i++) { const u = (t * 0.12 + i / 4) % 1; glyph(X([1.4, 4.6, 19.4, 22.4][i] + Math.sin(u * 6 + i) * 1.4), Y(21 - u * 22), Math.sin(t * 2 + i) > 0.2 ? PAPER : PAPER2, { 1: '#d8c8a0', 2: '#907848' }, Math.min(1, u * 7) * (1 - u)); }
    },
    // 守不住的現在：雨絲停在半空輕輕顫，每隔一陣才一起往下落一段
    shaci(L) {
      const q = t / 2.6, c = Math.floor(q), u = q - c, d = c + Math.max(0, (u - 0.72) / 0.28);   // 停住、落一段、再停住
      for (let i = 0; i < 28; i++) { if ((i % 3 === 0) !== (L === 'front')) continue; const v = (hash(i * 3.1) + d * 0.23) % 1, x = X(hash(i * 7.3) * 25 - 0.5), y = Y(-1 + v * 24), sh = u < 0.72 && Math.sin(t * 16 + i * 2) > 0.7 ? 2 : 0, n = u < 0.72 ? 2 : 4; for (let j = 0; j < n; j++) dot(x + sh, y - j * 2, j ? '#8ab0d8' : '#f0f8ff', Math.min(1, v * 8) * Math.min(1, (1 - v) * 6)); }
      if (L === 'front') motes(6, 6.2, 11.0, 18, 24, 0.5, ['#f0c850', '#fff0b0'], { sway: 0.2 });
    },
    // 不會到來的明日：砂往頂上那顆星聚過去，快碰到就散掉
    shalai(L) {
      if (L === 'back') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.2, n = 3 + (Math.sin(t * 2 + i * 1.6) > 0 ? 2 : 0); for (let j = 0; j < n; j++) dot(X(12 + Math.cos(a) * (3.4 + j * 0.8)), Y(-0.4 + Math.sin(a) * (3.4 + j * 0.8)), j ? '#e8d080' : '#ffffff', 0.9 - j * 0.15); } }
      for (let i = 0; i < 26; i++) { if ((i % 2 === 0) !== (L === 'back')) continue; const u = (t * 0.2 + hash(i)) % 1, s = i % 4 < 2 ? -1 : 1, w = 1 - u; dot(X(12 + s * (w * w * 9 + 2.2 + Math.sin(u * 3.1) * 4.4) + Math.sin(u * 8 + i) * 0.6), Y(22 - u * 20.6), i % 3 ? '#f0d878' : '#ffffff', Math.min(1, u * 6) * Math.min(1, w * 5)); }
    },
    // 蝕歲龍：砂順著身子盤旋往上，日曆紙一頁頁被捲走
    shisuilong(L) {
      for (let i = 0; i < 60; i++) { const u = (t * 0.13 + i / 60) % 1, a = u * TAU * 2.2 + i * 0.05, z = Math.sin(a); if ((z > 0) !== (L === 'front')) continue; const R = 10.4 - u * 3; dot(X(12.6 + Math.cos(a) * R + hash(i) * 0.9), Y(22 - u * 21 + z * 1.6 + hash(i * 3) * 0.9), z > 0 ? (i % 3 ? '#f0c050' : '#fff4b8') : '#a87828', Math.min(1, u * 8) * Math.min(1, (1 - u) * 6), i % 9 === 0 ? 2 : 1); }
      if (L === 'front') for (let i = 0; i < 4; i++) { const u = (t * 0.14 + i / 4) % 1; glyph(X(21.6 - u * 8 + Math.sin(u * 7 + i) * 1.6), Y(17 - u * 18 + i * 0.6), Math.sin(t * 3 + i * 2) > 0 ? PAPER : PAPER2, { 1: '#fff0d0', 2: '#a03828' }, Math.min(1, u * 7) * Math.min(1, (1 - u) * 5)); }
    },
    // ---- v246：八張隱藏祕境的首領 ----
    // 白眉老猿：空的劍鞘慢慢繞著牠轉，茶葉和白茶花一直往下飄
    whiteape(L) {
      const S = [{ 1: '#3c1418', 2: '#7c3034', 3: '#e0b048' }, { 1: '#142c30', 2: '#2c5c5c', 3: '#e0b048' }, { 1: '#2c1c10', 2: '#6c4828', 3: '#e0b048' }];
      orbit(L, 5, 12.0, 11.4, 13.0, 4.2, 0.32, (x, y, i, a, z) => glyph(x, y + bob(i, 1.1) * 5, SHEATH, S[i % 3], z > 0 ? 1 : 0.9, z < 0));
      if (L === 'front') fall(7, -4, 24, -2, 23, 0.15, 2.0, (x, y, i, w, a) => (i % 3 === 2 ? glyph(x, y, ['.1.', '121', '.1.'], { 1: '#fffdf0', 2: '#f0c850' }, a) : glyph(x, y, LEAF, i % 2 ? { 1: '#3c6c38', 2: '#78a850' } : { 1: '#5c8c40', 2: '#b8d478' }, a, w > 0)), 3);
      else motes(12, -2, 25, 22, -2, 0.16, ['#f0d890', '#b8d478', '#fff8d8'], { sway: 1.5 });
    },
    // 萬言紙鳶：沒有人收的狀子跟著風繞，墨點被吹散
    gloomkite(L) {
      orbit(L, 8, 11.6, 12.0, 14.6, 6.4, 0.62, (x, y, i, a, z) => glyph(x, y + bob(i, 1.7) * 6, Math.abs(Math.cos(t * 2.1 + i * 1.3)) < 0.42 ? SHEET2 : SHEET, z > 0 ? { 1: '#a8a8c0', 2: '#f4f4fc', 3: '#565478', 4: '#b83848' } : { 1: '#565478', 2: '#a8a8c0', 3: '#3c3c5c', 4: '#8c2c3c' }, 1, i % 2), -0.1);
      if (L === 'back') for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i * 0.21) % 1, y = Y(1 + i * 4.6), x = X(30 - u * 40); for (let j = 0; j < 9; j++) dot(x + j * 4, y + Math.sin(j * 0.5 + i + t) * 2, '#c8c8e8', (j < 2 ? 0.5 : 0.8 - j * 0.07) * Math.min(1, u * 5) * Math.min(1, (1 - u) * 5)); }
      else motes(10, -2, 25, 22, 2, 0.3, ['#565478', '#9c98e0', '#3c3c5c'], { drift: -5, sway: 1.2 });
    },
    // 千面班主：台上灑的彩紙，腳邊一圈一圈的水光
    facemaster(L) {
      const c = [{ 1: '#e0a8ff', 2: '#8c50b0' }, { 1: '#ffe880', 2: '#c08828' }, { 1: '#70d8f0', 2: '#2c7ca8' }, { 1: '#ff8890', 2: '#a83048' }];
      if (L === 'back') { for (let q = 0; q < 2; q++) { const u = (t * 0.4 + q / 2) % 1, rx = 4 + u * 10; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; if (i % 5 === 4) continue; dot(X(12 + Math.cos(a) * rx), Y(23 + Math.sin(a) * rx * 0.16), i % 3 ? '#58b0d8' : '#d8f4ff', 0.9 - u * 0.8); } } motes(12, 0, 25, 22, -3, 0.2, ['#e0a8ff', '#70d8f0', '#fff0ff'], { sway: 1.6 }); return; }
      fall(9, -4, 25, -4, 23, 0.2, 1.6, (x, y, i, w, a) => glyph(x, y, Math.abs(w) < 0.35 ? ['12'] : ['11', '12'], c[i % 4], a));
      for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i * 0.2) % 1, s = i % 2 ? 1 : -1; dot(X(12 + s * (6 + i * 1.2 + u * 1.6)), Y(22.6 - Math.sin(u * Math.PI) * 3.2), u < 0.5 ? '#d8f4ff' : '#58b0d8', 1 - u * 0.6); }
    },
    // 望海老蜃：呼出來的霧裡站著一座看得見、走不到的樓，泡泡一顆一顆往上浮
    oldclam(L) {
      if (L === 'back') {
        for (const [u, v, s, a] of [[2.6, 3.4, 0, 0.9], [22.4, 2.2, 1.7, 0.7]]) { const q = a * (0.55 + 0.45 * Math.sin(t * 0.5 + s)); if (q > 0.2) TOWER.forEach((r, j) => glyph(X(u) + Math.round(Math.sin(t * 1.6 + j * 0.55 + s) * 1.3) * 2, Y(v) + j * 2, [r], { 1: '#8c78b8', 2: '#d0b8f0', 3: '#fff0c0' }, j > 13 ? q * 0.5 : q)); }
        motes(12, -2, 25, 20, -3, 0.16, ['#d0b8f0', '#f0d8ff', '#8c78b8'], { sway: 1.8 }); return;
      }
      for (let i = 0; i < 7; i++) { const q = t * (0.26 + hash(i) * 0.1) + hash(i * 3), c = Math.floor(q), u = q - c, x = X(1.0 + (i % 2 ? 10 * hash(i + c) + 6 : hash(i + c) * 1.6) + Math.sin(u * 7 + i) * 0.8), y = Y(12.0 - u * 15); glyph(x, y, i % 3 ? BUBBLE2 : BUBBLE, { 1: '#a8c8f0', 2: '#ffffff', 3: '#d0b8f0' }, Math.min(1, u * 8) * Math.min(1, (1 - u) * 5)); }
      if ((t * 0.7) % 1 < 0.22) { const x = X(12.6), y = Y(13.2); for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) dot(x + a, y + b, '#ffffff', a || b ? 0.8 : 1); }
    },
    // 稱骨掌櫃：青色的鬼火繞著秤，紙錢一張一張落下來
    bonekeeper(L) {
      orbit(L, 6, 11.0, 13.0, 12.6, 5.0, 0.46, (x, y, i) => wisp(x, y + bob(i) * 4, ['#1c6c68', '#48c8a8', '#e0fff4'], i));
      if (L === 'front') fall(6, -5, 24, -3, 23, 0.17, 1.9, (x, y, i, w, a) => glyph(x, y, Math.abs(w) < 0.4 ? COIN2 : COIN, { 1: '#8c8464', 2: '#e8e4d0' }, a), 5);
      else motes(16, 0, 25, 23, 0, 0.2, ['#48c8a8', '#1c6c68', '#a0ffe0'], { sway: 1.4 });
    },
    // 吞月金蟾：銅錢繞著身體轉，桂花和月光的碎屑
    moontoad(L) {
      orbit(L, 7, 12.4, 13.2, 13.6, 5.2, 0.5, (x, y, i, a, z) => { const f = Math.abs(Math.cos(t * 2.4 + i)); glyph(x, y + bob(i, 1.4) * 4, f < 0.35 ? COIN2 : COIN, z > 0 ? { 1: '#a8701c', 2: f > 0.9 ? '#fff8c8' : '#f8d058' } : { 1: '#7c4c14', 2: '#c89030' }); }, 0.08);
      if (L === 'front') fall(8, -4, 25, -3, 23, 0.14, 1.4, (x, y, i, w, a) => glyph(x, y, ['.1.', '121', '.1.'], i % 2 ? { 1: '#ffd060', 2: '#fff8d8' } : { 1: '#f0a838', 2: '#ffe890' }, a), 9);
      else motes(20, -1, 25, 22, -3, 0.2, ['#fff0a0', '#ffffff', '#f0c850'], { sway: 1.3 });
    },
    // 眠山老熊：螢火蟲一明一暗，背上的青苔往外飄孢子，偶爾落下一片葉子
    oldbear(L) {
      for (let i = 0; i < 9; i++) { if ((i % 2 === 0) !== (L === 'front')) continue; const x = X(12 + Math.sin(t * (0.21 + hash(i) * 0.16) + i * 2.3) * (9 + hash(i * 5) * 5)), y = Y(9 + Math.sin(t * (0.3 + hash(i * 3) * 0.2) + i) * 8), b = Math.sin(t * 1.9 + i * 1.7); dot(x, y, b > 0.1 ? '#f8ffa0' : '#8ca840', b > -0.5 ? 1 : 0.3, b > 0.6 ? 2 : 1); if (b > 0.6) { dot(x - 2, y, '#c8e060', 0.6); dot(x + 4, y + 2, '#c8e060', 0.6); dot(x, y - 2, '#c8e060', 0.6); dot(x + 2, y + 4, '#c8e060', 0.6); } }
      if (L === 'back') motes(16, 8, 25, 10, -5, 0.14, ['#78a04c', '#b8d478', '#ffd888'], { sway: 1.8 });
      else fall(4, 2, 24, -2, 23, 0.12, 2.4, (x, y, i, w, a) => glyph(x, y, LEAF, i % 2 ? { 1: '#a8642c', 2: '#e0a848' } : { 1: '#8c3c20', 2: '#d07038' }, a, w > 0), 2);
    },
    // 年獸：鬃毛上的火星往上竄，鞭炮的紅紙屑滿天飛，不時炸開一朵
    nianbeast(L) {
      if (L === 'back') { motes(26, 2, 25, 16, -7, 0.36, ['#ff8a30', '#ffd050', '#e04820'], { sway: 1.3, big: 6 }); return; }
      motes(10, 3, 23, 12, -5, 0.44, ['#fff0a0', '#ffb040'], { seed: 50, sway: 1.0 });
      fall(8, -5, 25, -4, 23, 0.24, 1.7, (x, y, i, w, a) => glyph(x, y, Math.abs(w) < 0.4 ? ['1', '2'] : ['112', '122'], i % 3 ? { 1: '#e04038', 2: '#8c1c28' } : { 1: '#f8d058', 2: '#b87820' }, a), 4);
      const q = t * 0.9, c = Math.floor(q), u = q - c; if (u < 0.4) { const x = X(-3 + hash(c) * 9), y = Y(4 + hash(c * 3) * 15), r = 3 + u * 26; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + hash(c * 7); dot(x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? '#ffd050' : '#ff7030', 1.1 - u * 1.6, u < 0.2 ? 2 : 1); } if (u < 0.15) dot(x, y, '#ffffff', 1, 2); }
    },
  };

  BOSS57.fx = BOSS57.fx || {};
  for (const id of Object.keys(F)) {
    const old = BOSS57.fx[id], fn = F[id];
    BOSS57.fx[id] = function (g0, x, y, w, t0, layer) {
      if (old) old.apply(this, arguments);
      const r = Explore.run, A = Explore.anim;
      base = r && !r.battle && !r.encounter && A && A.enemyDie != null ? Math.max(0, Math.min(1, A.enemyDie / EX_DIE_FADE)) : 1;
      if (base <= 0) return;
      g = g0; k = w / 24; t = t0; X = (u) => x + u * k; Y = (v) => y + v * k;
      const shore = BOSS57.shore(id);
      g.save();
      try {
        if (shore) { g.beginPath(); g.rect(0, 0, 320, shore); g.clip(); }   // 水裡、岩漿裡的頭目，特效不蓋到前面的岸上
        fn(layer);
      } finally { g.restore(); g = null; }
    };
  }
})();
;
// ===== [v180far] 王房的上一張圖看得到王房：沒鑰匙時被石門、結界、雲霧擋住，拿到鑰匙後散開，走進去時鏡頭推過去 =====
// 用途：作者 2026-12-22 要求。二十一個王房（十個深層、十個底層、雲海天闕）的上一層各一段，圖和說明在 docs/王房遠景範例-2026-12-22
// ・FAR[樓層] = { name, to 王房的樓層, f 鏡頭推過去的那一點, draw(g, t, u) }：u 是打開的程度，0 鎖著、1 全開；接在 Explore.deco 後面畫
// ・開或關看 KEY101.has；拿到鑰匙先記在 G.far180（{ 樓層: 1 }），「得到鑰匙」的通知按掉、畫面空下來才開始散開（ready），播完拿掉記號
//   在別的樓層拿到鑰匙，第一次走到那一層才播；播到一半離開或存檔，下次再播一次。舊存檔已經有鑰匙的直接是開的
// ・往下走進王房：先播鏡頭推過去、換成王房的畫面（Explore.descend 的 v180far 層，約一秒半，點一下跳過），才真的走進去；數值不動
// ・不在播動畫時一秒最多重畫 12 次（畫得慢的更少），其餘重貼上一次的結果
const Far180 = (() => {
  const FAR = (() => {
    const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
    const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => u * u * (3 - 2 * u), seg = (u, a, b) => cl((u - a) / (b - a));
    const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const paint = (g, x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) { let a = x0, p = null; for (let x = x0; x <= x1; x++) { const c = x < x1 ? f(x, y) || null : null; if (c !== p) { if (p) { g.fillStyle = p; g.fillRect(a, y, x - a, 1); } a = x; p = c; } } } };   // 同一列連著的同色一次畫完
    const ramp = (a, v, x, y) => a[Math.round(cl(v + (bay(x, y) - 0.5) / a.length) * (a.length - 1))];
    const line = (g, x0, y0, x1, y1, c, w = 1) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= m; i++) R(g, x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, w, w, c); };
    const ell = (g, cx, cy, rx, ry, c) => paint(g, Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx) + 1, Math.ceil(cy + ry) + 1, (x, y) => (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1 ? c : null));
    const layer = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c.getContext('2d'); };
    let tmp = null; const buf = () => { if (!tmp) { const c = document.createElement('canvas'); c.width = 320; c.height = 180; tmp = c.getContext('2d', { willReadFrequently: true }); } tmp.clearRect(0, 0, 320, 180); return tmp; };   // 每一格重用的暫存畫布
    const stat = {}, px = (id, x, y) => { const d = stat[id] || (stat[id] = Explore.bgFor(id).c.getContext('2d').getImageData(0, 0, 320, 180).data), i = (y * 320 + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    const vista = {}, once = (k, f) => { if (!vista[k]) { const g = layer(); f(g); vista[k] = g.canvas; } return vista[k]; };
    // 把一張畫好的圖只貼在 inside(x, y) 的範圍裡
    const clipTo = (g, src, inside, x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) { let a = -1; for (let x = x0; x <= x1; x++) { const k = x < x1 && inside(x, y); if (k && a < 0) a = x; if (!k && a >= 0) { g.drawImage(src, a, y, x - a, 1, a, y, x - a, 1); a = -1; } } } };
    // 小屋頂：中間厚、兩端翹
    const roof = (g, cx, y, hw, h, c, hi, gold) => { for (let i = -hw; i <= hw; i++) { const u = Math.abs(i) / hw, top = y + Math.round(h * Math.pow(u, 0.7) * 0.7), bot = y + h - Math.round(Math.pow(u, 6) * 2); R(g, cx + i, top, 1, Math.max(1, bot - top), (i & 1) ? c : hi); if (u > 0.9) R(g, cx + i, top - 1, 1, 1, gold); } R(g, cx - hw * 0.3, y - 1, Math.round(hw * 0.6) + 1, 1, gold); };
    const flame = (g, x, y, t, c) => { const k = Math.floor(t * 8 + x) % 3; R(g, x - 1, y - 2, 3, 3, c[0]); R(g, x + (k === 0 ? 1 : k === 1 ? -1 : 0), y - 4, 1, 2, c[0]); R(g, x, y - 2, 1, 2, c[1]); };
    const FIRE = ['#f08028', '#ffe080'], GF = ['#30c878', '#c8ffd0'], BF = ['#6a9cf8', '#e8f4ff'];

    // ———————————— 後山礦坑：水晶石窟 → 熔岩深淵 ————————————
    const q4 = { name: '後山礦坑・水晶石窟', to: 'q5', f: [148, 108],
      hw(y) { const v = (y - 50) / 52; return v < 0 ? -40 : 44 * Math.sqrt(1 - Math.pow(1 - cl(v), 2)) + (hash(Math.floor(y / 5), 3) - 0.5) * 4; },
      in(x, y, m = 0) { const M = q4.memo[m] || (q4.memo[m] = new Map()), k = y * 320 + x; let v = M.get(k); if (v === undefined) M.set(k, v = q4.in0(x, y, m)); return v; }, memo: {},
      in0(x, y, m) { const s = x < 148 ? 0 : 1, w = q4.hw(y) + (hash(Math.floor((y + s * 2) / 4), 7 + s) - 0.5) * 3; return Math.abs(x + 0.5 - 148) < w + m && y >= 52 + m * -1 + Math.max(0, 9 - Math.abs(((x + 4) % 17) - 8) * 2.4) * hash(Math.floor((x + 4) / 17), 5); },
      wall(x, y) { const M = q4.memoW, k = y * 320 + x; let v = M.get(k); if (v === undefined) M.set(k, v = q4.wall0(x, y)); return v; }, memoW: new Map(),
      wall0(x, y) { return y < 142 && !q4.near(x, y); },
      near(x, y) { const d = q4.nd || (px('q4', 0, 0), q4.nd = Explore.q4front.getContext('2d').getImageData(0, 0, 320, 180).data); return d[(y * 320 + x) * 4 + 3] > 200; },   // 擋在洞口前面的岩壁和水晶（art-04 畫 q4 的時候記下來的）
      draw(g, t, u) {
        const S = once('q4', (v) => {
          paint(v, 96, 40, 202, 142, (x, y) => ramp(['#4a120e', '#8a2412', '#cc4c18', '#f48a30', '#ffc860'], (y - 50) / 46, x, y));
          // 遠處一座大火山，兩旁是低矮的碎石稜線
          paint(v, 96, 50, 202, 100, (x, y) => { const d = x + 0.5 - 155, h = 99 - 33 + Math.pow(Math.max(0, Math.abs(d) - 8), 0.86) * 1.35 + (hash(x >> 1, 6) - 0.5) * 1.6; return y >= h ? (y < h + 1.5 && d < 0 ? '#f08040' : d < -3 + Math.sin(y * 0.4) * 2 ? ramp(['#7c2a1a', '#5c1e16'], (y - 66) / 34, x, y) : ramp(['#4c1814', '#340e10'], (y - 66) / 34, x, y)) : null; });
          ell(v, 155, 66.5, 8, 1.8, '#fff0a0');
          for (let y = 67; y < 98; y++) { const a = 155 + Math.sin(y * 0.3) * 2.2; R(v, a, y, y > 80 ? 3 : 2, 1, y % 4 ? '#ffa838' : '#fff0a0'); if (y > 76) R(v, a + (y - 76) * 0.7, y, 1, 1, '#f07828'); }
          for (let i = 0; i < 16; i++) ell(v, 158 + i * 2.2, 61 - i * 0.9 + Math.sin(i) * 1.4, 3 + i * 0.22, 2 + i * 0.1, i % 3 ? '#6a2018' : '#8a3020');
          paint(v, 96, 84, 202, 100, (x, y) => { const h = 93 - Math.abs(Math.sin(x * 0.19) * 4 + Math.sin(x * 0.43) * 2.5) * Math.min(1, Math.abs(x - 150) / 26); return y >= h ? (y < h + 1 ? '#a0401c' : '#240a0e') : null; });
          paint(v, 96, 98, 202, 142, (x, y) => { const e = (y - 98) / 44, w = 3 + e * 34 + (hash(1, Math.floor(y / 2)) - 0.5) * 3, d = Math.abs(x + 0.5 - 148); if (d < w) return d > w - 1.6 ? '#7a2c18' : ramp(['#1c0c12', '#2e161a', '#442420'], 0.75 - e * 0.5 + hash(x >> 2, y >> 1) * 0.3, x, y); return ramp(['#fff0a0', '#ffc850', '#fc8c28', '#d85018'], 0.1 + e * 0.8 + Math.sin(x * 0.22 + y * 1.3) * 0.16, x, y); });
        });
        const o = ease(seg(u, 0.25, 1)), W = (x, y) => q4.wall(x, y);
        const v = buf(); v.drawImage(S, 0, 0);
        for (let i = 0; i < 14; i++) { const ph = (t * (0.18 + hash(i, 1) * 0.2) + hash(i, 2)) % 1; R(v, 112 + hash(i, 3) * 72 + Math.sin(t + i) * 2, 118 - ph * 56, 1, 1, i % 3 ? '#ff9a30' : '#ffe080'); }
        for (let i = 0; i < 9; i++) { const x = 104 + hash(i, 5) * 88, y = 100 + hash(i, 6) * 20; if (Math.abs(x - 148) > 5 + (y - 98) * 0.8 && Math.sin(t * 2 + i * 2) > 0) R(v, x, y, 4, 1, '#fff0a8'); }
        // 擋在洞口的石塊和水晶：打開時往下沉
        const dy = Math.round(o * 96), sh = u > 0 && u < 0.3 ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
        // 石塊：一顆一顆大小不一的圓石，縫裡透出下面的火光
        const RK = q4.rk || (q4.rk = (() => { const a = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) a.push([100 + i * 19 + (j & 1) * 9 + (hash(i, j) - 0.5) * 9, 56 + j * 15 + (hash(j, i + 9) - 0.5) * 7, 0.85 + hash(i + 3, j) * 0.4]); const m = {}; for (let y = 44; y < 144; y++) for (let x = 94; x < 204; x++) { let d1 = 99, d2 = 99, k = null; for (const p of a) { const d = Math.hypot((x - p[0]) / 1.15, y - p[1]) / p[2]; if (d < d1) { d2 = d1; d1 = d; k = p; } else if (d < d2) d2 = d; } m[x + ',' + y] = d2 - d1 < 1.5 ? 0 : ramp(['#86669c', '#64487c', '#4a325e', '#322044', '#20132e'], 0.45 + ((x - k[0]) * 0.45 + (y - k[1])) / 22 + (hash(x >> 1, y >> 1) - 0.5) * 0.12, x, y); } return m; })());
        paint(v, 100, 48, 198, 142, (x, y) => { const Y = y - dy, X = x - sh; if (Y < 47 + hash(X >> 3, 9) * 6) return null; const c = RK[X + ',' + Y]; return c === undefined ? null : c || (u > 0.02 ? '#ffb040' : Math.sin(t * 1.6 + X * 0.1 + Y * 0.13) > 0.1 ? '#d8602c' : '#8a3420'); });
        const cr = (bx, by, ang, len, w, pal) => { const cs = Math.cos(ang), sn = Math.sin(ang), X0 = bx + sh, Y0 = by + dy, ex = X0 + cs * len, ey = Y0 + sn * len, m = w + 2; paint(v, Math.max(96, Math.floor(Math.min(X0, ex) - m)), Math.max(44, Math.floor(Math.min(Y0, ey) - m)), Math.min(204, Math.ceil(Math.max(X0, ex) + m)), Math.min(142, Math.ceil(Math.max(Y0, ey) + m)), (x, y) => { const X = x + 0.5 - sh - bx, Y = y + 0.5 - dy - by, a = X * cs + Y * sn, b = -X * sn + Y * cs; if (a < 0 || a > len) return null; const ww = a > len - w * 1.6 ? (len - a) / 1.6 : w; if (Math.abs(b) > ww) return null; return Math.abs(b) > ww - 1 ? pal[0] : b < -ww * 0.3 ? pal[3] : b < ww * 0.25 ? pal[2] : pal[1]; }); };
        const CY = ['#124a68', '#2a90b0', '#5cd8e8', '#c8fcff'], PU = ['#3c1870', '#7a3cc8', '#b478f4', '#f0d8ff'];
        cr(116, 140, -1.05, 78, 7, PU); cr(182, 140, -2.15, 82, 8, CY); cr(130, 140, -1.45, 62, 6, CY); cr(168, 140, -1.72, 70, 6, PU); cr(150, 142, -1.6, 48, 7, PU); cr(110, 84, 0.62, 40, 5, CY); cr(186, 86, 2.5, 44, 5, PU);
        // 洞口的石頭邊
        const glow = 0.25 + o * 0.75;
        paint(g, 92, 40, 206, 142, (x, y) => { if (!W(x, y) || q4.in(x, y) || !q4.in(x, y, 9) && !(y < 54 && Math.hypot((x - 148) / 24, (y - 54) / 10) < 1)) return null; const k = q4.in(x, y, 2.2); return k ? (bay(x, y) < glow ? '#e08038' : '#5a3a68') : q4.in(x, y, 5) ? (bay(x, y) < glow * 0.6 ? '#8a4030' : '#4a3060') : hash(x >> 2, y >> 2) > 0.5 ? '#3c2656' : '#2e1c46'; });
        clipTo(g, v.canvas, (x, y) => q4.in(x, y) && W(x, y), 96, 48, 202, 142);
        if (u > 0) paint(g, 60, 142, 240, 176, (x, y) => { const e = (y - 142) / 34, d = Math.abs(x + 0.5 - 148) / (38 + e * 46); return d < 1 && bay(x, y) < (1 - e) * (1 - d) * o * 1.1 ? (e < 0.35 ? '#d0602c' : '#8a3430') : null; });
        if (u > 0.05 && u < 1) for (let i = 0; i < 26; i++) { const k = seg(u, 0.1 + hash(i, 8) * 0.4, 0.6 + hash(i, 8) * 0.4); if (k > 0 && k < 1) R(g, 148 + (hash(i, 1) - 0.5) * (60 + k * 70), 80 + hash(i, 2) * 40 - Math.sin(k * 3) * 26 + k * 40, 1 + (i & 1), 2, i % 2 ? '#c8fcff' : '#d8a8ff'); }
      } };

    // ———————————— 荒山古墓：將軍陵墓 → 將軍墳堂 ————————————
    const g5 = { name: '荒山古墓・將軍陵墓', to: 'g6', f: [160, 104],
      draw(g, t, u) {
        const S = once('g5', (v) => {
          R(v, 124, 66, 72, 70, '#2a0e10');
          paint(v, 124, 66, 196, 118, (x, y) => { const f = ((y - 66) % 6 === 0) || ((x + (Math.floor((y - 66) / 6) & 1) * 6) % 12 === 0); return f ? '#260c10' : ramp(['#3a1416', '#4e1c1c', '#642624'], 1 - Math.abs(x - 160) / 34 - Math.abs(y - 96) / 60, x, y); });
          paint(v, 124, 118, 196, 136, (x, y) => { const e = (y - 118) / 18, d = (x + 0.5 - 160) / (0.55 + e * 0.6); return Math.abs(d) < 15 ? (Math.abs(d) > 12.6 ? '#d8a040' : ramp(['#b02c28', '#8c1e20', '#6a1418'], e, x, y)) : ((Math.floor(d / 12) + Math.floor(e * 3.4)) & 1 ? '#241418' : '#2e1a1c'); });
          for (const [x, w, y1] of [[137, 4, 118], [179, 4, 118], [127, 6, 126], [187, 6, 126]]) { R(v, x, 66, w, y1 - 66, '#a83028'); R(v, x, 66, 1, y1 - 66, '#e06848'); R(v, x + w - 1, 66, 1, y1 - 66, '#5c1418'); for (let y = 68; y < y1 - 2; y += 9) line(v, x, y + 3, x + w - 1, y, '#e8b848'); R(v, x - 1, y1 - 2, w + 2, 2, '#c08838'); }
          R(v, 146, 73, 28, 16, '#c89038'); R(v, 147, 74, 26, 14, '#5c4a34'); R(v, 147, 84, 26, 4, '#3e3024'); for (const x of [150, 158, 167]) { R(v, x, 80, 4, 3, '#1c1412'); R(v, x + 1, 77, 2, 3, x === 158 ? '#e8d8b0' : '#a82c24'); R(v, x, 83, 1, 2, '#1c1412'); R(v, x + 3, 83, 1, 2, '#1c1412'); }
          R(v, 143, 114, 34, 4, '#6a6270'); R(v, 143, 114, 34, 1, '#a49cac'); R(v, 146, 111, 28, 3, '#837a88'); R(v, 146, 111, 28, 1, '#b8b0c0');
          R(v, 147, 99, 26, 12, '#1c5c50'); R(v, 145, 97, 30, 3, '#2c8870'); R(v, 145, 97, 30, 1, '#6cd0a8'); for (const x of [150, 167]) R(v, x, 100, 2, 11, '#d8a040'); R(v, 157, 100, 6, 8, '#e8c050'); R(v, 159, 101, 2, 6, '#a82c24');
        });
        const v = buf(); v.drawImage(S, 0, 0);
        for (const x of [140, 180]) { R(v, x - 2, 112, 5, 2, '#4a3828'); R(v, x, 114, 1, 4, '#4a3828'); flame(v, x, 111, t, GF); }
        paint(v, 124, 90, 196, 118, (x, y) => { const d = Math.min(Math.hypot(x - 140, y - 109), Math.hypot(x - 180, y - 109)); return d > 4 && d < 13 && bay(x, y) < 0.3 - d * 0.018 ? '#2c7a58' : null; });
        const o = ease(seg(u, 0.35, 1)), x0 = 126, x1 = 194, y0 = 70, y1 = 134;
        // 兩扇石門：往裡面推開，門板越來越窄
        const LW = Math.round(34 - o * 27);
        for (const s of [0, 1]) paint(v, x0, y0 - 2, x1, y1 + 1, (x, y) => { const i = s ? x1 - 1 - x : x - x0; if (i >= LW) return null; const q = i / LW, sl = o * 7 * q; if (y < y0 - 2 + sl || y > y1 - sl) return i > LW - 3 && o > 0.3 ? null : '#120c10'; const a = Math.floor(q * 34), b = Math.floor((y - y0 - sl) / (y1 - y0 - 2 * sl) * 64), dim = o * 0.45;
          if (i === LW - 1) return o > 0.2 ? '#c87848' : '#1c1a20';
          const edge = a < 3 || a > 30 || b < 3 || b > 60, in1 = a === 4 || a === 29 || b === 4 || b === 59; if (in1) return '#2c2a34'; if (edge) return (a === 0 || b === 0) ? '#a09cac' : '#6e6a7a';
          const rg = Math.hypot(a - 17, b - 33); if (rg < 7) { if (rg > 5.6) return '#5a3c14'; const ear = b < 30 && Math.abs(a - 17) > 3; return ear ? '#8a5e20' : (b === 31 || b === 32) && (a === 14 || a === 15 || a === 19 || a === 20) ? '#d83828' : b > 34 && Math.abs(a - 17) < 3 ? '#3c280e' : '#c89038'; } if (Math.abs(Math.hypot(a - 17, b - 40) - 5) < 0.9 && b > 38) return '#e8c050';
          const c1 = Math.abs(((a + b) % 14) - 7) === 7 && (b < 20 || b > 48), c2 = Math.abs(((a - b + 140) % 14) - 7) === 7 && (b < 20 || b > 48); if (c1 || c2) return '#38343f';
          return ramp(['#7c7888', '#666272', '#4e4a58', '#3a3642'], 0.25 + b / 130 + dim + (hash(a >> 1, b >> 1) - 0.5) * 0.35, x, y); });
        // 門框
        R(g, 116, 62, 88, 9, '#4a4654'); R(g, 116, 62, 88, 1, '#a49cb0'); R(g, 116, 69, 88, 2, '#1c1a20'); for (let x = 120; x < 200; x += 8) { R(g, x, 64, 5, 3, '#6e687a'); R(g, x + 1, 65, 3, 1, '#2c2a34'); }
        for (const x of [118, 194]) { R(g, x, 70, 8, 65, '#565262'); R(g, x, 70, 1, 65, '#938ca0'); R(g, x + 7, 70, 1, 65, '#24222a'); for (let y = 78; y < 134; y += 11) R(g, x, y, 8, 1, '#2c2a34'); R(g, x - 2, 131, 12, 4, '#7a7486'); R(g, x - 2, 131, 12, 1, '#b4acc0'); }
        g.drawImage(v.canvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
        if (u < 0.02) { R(g, 159, 72, 2, 62, Math.sin(t * 2) > 0 ? '#2c7a58' : '#1c4a3c'); }   // 門縫透出來的綠光
        // 鐵鍊和封條：先斷、掉下去
        const k = seg(u, 0.12, 0.42);
        if (k < 1) { const dn = k * k * 70; for (const s of [-1, 1]) for (let i = 0; i < 38; i++) { const x = 160 + s * (i - 2) * (1 + k * 0.1), y = 100 + (i - 2) * s * 0 + (s < 0 ? -(i) * 0.62 : -(i) * 0.62) + dn, y2 = 100 + i * 0.62 + dn; if (Math.abs(x - 160) > 36) continue; for (const yy of [y, y2]) if (yy < 140) { R(g, x, yy, 2, 2, i % 3 === 0 ? '#1a181e' : i % 3 === 1 ? '#b8b4c4' : '#74707f'); } } }
        const b = seg(u, 0.02, 0.3); if (b < 1) { const h = Math.round(30 * (1 - b)); paint(g, 153, 86, 167, 86 + h, (x, y) => { if (x === 153 || x === 166 || y === 86 || y === 115) return '#b88828'; const a = x - 153, d = y - 86; if ((a === 6 || a === 7) && d > 3 && d < 26 || (d === 6 || d === 11 || d === 21) && a > 2 && a < 11 || (d > 13 && d < 19 && (a === 3 || a === 10)) || d === 16 && a > 3 && a < 10) return '#b82420'; return bay(x, y) > 0.8 ? '#e8c860' : '#f4dc88'; }); if (b > 0) for (let x = 153; x < 167; x++) R(g, x, 86 + h - 1 - (hash(x, Math.floor(t * 12)) > 0.5 ? 1 : 0), 1, 3, x % 2 ? '#f08028' : '#ffe080'); }
        if (o > 0) paint(g, 90, 135, 230, 174, (x, y) => { const e = (y - 135) / 39, d = Math.abs(x + 0.5 - 160) / (28 + e * 40); return d < 1 && bay(x, y) < (1 - e) * (1.1 - d) * o * 0.9 ? (d < 0.4 ? '#7a2c24' : '#4a2220') : null; });
        Live174.LIVE.g5walk(g, t);   // 陰兵的影子從石門前面走過
      } };

    // ———————————— 狐仙古林：月下狐冢 → 青丘祭壇 ————————————
    const f4 = { name: '狐仙古林・月下狐冢', to: 'f5', f: [234, 88],
      snow: false,   // 冬天：山坡、石階、石柱、老樹都積著雪；遮住遠景的東西改看 art-04 的 f4 記下的 Explore.f4sky
      sky(x, y) { if (y > 127 || x < 206) return false; if (f4.snow) return !!Explore.f4sky[y * 320 + x]; const [r, gg, b] = px('f4', x, y); return y < 98 ? x > 212 || (b > r + 14 && gg < 90) : gg < 62 && b >= r + 4 && !(x > 254 && gg > 48 && y > 100 && r > 60); },
      top(x) { const d = Math.abs(x + 0.5 - 234); return d < 18 ? 88 : 88 + Math.pow(d - 18, 1.22) * 1.05 + (hash(x >> 1, 4) - 0.5) * 3; },
      draw(g, t, u) {
        const o = ease(u), W = f4.snow = Village141.season() === 3 && !!Explore.f4sky, S = once(W ? 'f4w' : 'f4', (v) => {
          paint(v, 196, 80, 282, 128, (x, y) => { const h = f4.top(x); if (y < h) return null; if (y < h + 1.5) return W ? '#e6e0fa' : Math.abs(x - 234) < 21 ? '#a89cd0' : '#7868a8'; const n = hash(x >> 2, y >> 1); if (W) { const q = window.BG43.vnoise(x * 0.16 + y * 0.07, y * 0.2, 7) * 0.7 + window.BG43.vnoise(x * 0.4, y * 0.42, 8) * 0.3 + (x > 238 ? 0.1 : 0) - Math.max(0, 9 - (y - h)) * 0.03; if (q < 0.56) return ramp(['#d0c8ea', '#a79cd0', '#8176b0', '#5d5290'], (y - h) / 70 + q * 0.8 + (x > 238 ? 0.2 : 0) - 0.14, x, y); } return ramp(['#54488a', '#443a78', '#363064', '#2a2852'], (y - h) / 46 + (x > 238 ? 0.25 : 0) + (n - 0.5) * 0.3, x, y); });
          // 往上走的石階：越遠越窄，順著山坡彎上去
          for (let j = 0; j < 40; j++) { const q = j / 40, y = 127 - j, w = 11 * Math.pow(1 - q, 1.3) + 2.5, x = 230 + Math.sin(q * 5.2 + 0.4) * 6 * (1 - q * 0.75); R(v, x - w / 2 - 1, y, Math.round(w) + 2, 1, '#2c2858'); R(v, x - w / 2, y, Math.round(w), 1, j % 3 === 0 ? '#e4daf8' : j % 3 === 1 ? '#a89cd0' : '#7468a4'); if (W) { const k = Math.max(1, Math.round(w * 0.24)); R(v, x - w / 2 - 1, y, k + 1, 1, '#ece8fc'); R(v, x + w / 2 - k + 1, y, k, 1, '#c4bae4'); } }
          for (const [x, y] of [[213, 118], [251, 120], [218, 104], [248, 106]]) { R(v, x, y - 5, 2, 5, '#6c6498'); R(v, x - 1, y - 6, 4, 1, '#c8c0e4'); R(v, x, y - 4, 1, 1, '#ffe8a0'); if (W) { R(v, x - 1, y - 7, 4, 1, '#f4f0ff'); R(v, x, y - 8, 2, 1, '#f4f0ff'); } }
          // 祭壇和鼎
          R(v, 218, 86, 24, 3, '#8c84b0'); R(v, 218, 86, 24, 1, '#dcd4f4'); R(v, 221, 83, 18, 3, '#a49cc4'); R(v, 221, 83, 18, 1, '#ece4ff'); R(v, 226, 77, 9, 5, '#a07838'); R(v, 225, 76, 11, 1, '#f0cc70'); R(v, 226, 78, 2, 2, '#e8b850'); R(v, 227, 82, 1, 1, '#6a4c24'); R(v, 233, 82, 1, 1, '#6a4c24'); R(v, 225, 74, 1, 2, '#d8a848'); R(v, 235, 74, 1, 2, '#d8a848');
          for (const x of [219, 241]) { R(v, x, 79, 2, 7, '#7c74a4'); R(v, x - 1, 78, 4, 1, '#c8c0e4'); }
          if (W) for (const [x, w, y] of [[217, 7, 85], [236, 7, 85], [220, 5, 82], [235, 5, 82]]) { R(v, x, y, w, 1, '#ffffff'); R(v, x + 1, y + 1, w - 2, 1, '#e4def8'); }   // 祭壇兩邊的雪，中間讓鼎烤化了
          // 老樹
          for (let y = 62; y < 88; y++) { const w = 2 + (y > 82 ? y - 82 : 0) * 0.7; R(v, 249 - w / 2 + Math.sin(y * 0.22) * 1.6, y, Math.ceil(w) + 1, 1, '#5c3838'); R(v, 249 - w / 2 + Math.sin(y * 0.22) * 1.6, y, 1, 1, '#a0685c'); }
          for (const [cx, cy, rx, ry] of [[250, 56, 18, 7], [240, 62, 11, 5], [260, 62, 11, 5], [250, 50, 11, 5]]) paint(v, 222, 42, 276, 72, (x, y) => { const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (q > 1 - hash(x, y) * 0.2) return null; const k = (y - cy) / ry * 0.5 + 0.5 + (x - cx) / rx * 0.15; return ramp(['#6ab890', '#3e8c74', '#2a665c', '#1e4848'], k, x, y); });
          if (W) for (const [cx, cy, rx, ry] of [[238, 58, 9, 3], [260, 58, 9, 3], [250, 53, 14, 4], [250, 47, 10, 3]]) paint(v, 222, 40, 276, 72, (x, y) => { const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (q > 1 - hash(x, y) * 0.34) return null; return ramp(['#f0ecff', '#d0c8ea', '#a79cd0', '#7a6ca6'], (y - cy) / ry * 0.4 + 0.42 + (x - cx) / rx * 0.16, x, y); });
        });
        const v = buf(); v.drawImage(S, 0, 0);
        for (const [x, y] of [[236, 68], [243, 70], [256, 70], [264, 67]]) { const s = Math.round(Math.sin(t * 1.4 + x)); R(v, x, y - 3, 1, 3, '#4a3040'); R(v, x - 1 + (s > 0 ? 1 : 0), y, 3, 3, '#e8583c'); R(v, x + (s > 0 ? 1 : 0), y + 1, 1, 1, '#ffe8a0'); }
        flame(v, 220, 78, t, BF); flame(v, 242, 78, t + 1, BF); R(v, 230, 74 - (Math.floor(t * 5) % 3), 1, 3, '#e8e0ff');
        // 沒打開以前只剩一層淡淡的影子
        const inHill = (x, y) => f4.sky(x, y);
        if (u < 1) { const d = v.getImageData(196, 40, 90, 90), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 90, y = Math.floor(i / 360); if (bay(x, y) > cl((y - 20) / 26) + o) { q[i + 3] = 0; continue; } if (bay(x, y) > o) { const c = q[i] + q[i + 1] + q[i + 2] > 330 ? [92, 88, 146] : [66, 66, 122]; q[i] = c[0]; q[i + 1] = c[1]; q[i + 2] = c[2]; } } v.putImageData(d, 196, 40); }
        paint(g, 204, 50, 276, 126, (x, y) => { const d = Math.hypot((x - 236) / 36, (y - 78) / 34); return d < 1 && f4.sky(x, y) && bay(x, y) < (1 - d) * 0.5 * o ? '#6a5ca4' : null; });
        clipTo(g, v.canvas, inHill, 196, 40, 282, 128);
        // 霧和狐火結界
        const f = 1 - seg(u, 0.25, 0.95), sp = seg(u, 0.2, 1) * 60;
        if (f > 0) { const fog = ['#e4e4fc', '#b8b8e8', '#8c8cc8'];
          paint(g, 188, 44, 290, 128, (x, y) => { if (!f4.sky(x, y)) return null; const X = x + (x < 236 ? sp : -sp) * 0.6, n = Math.sin(X * 0.09 + t * 0.5 + y * 0.13) + Math.sin(X * 0.17 - t * 0.7 + y * 0.31) * 0.6 + Math.sin(y * 0.4 + X * 0.05 + t * 0.3) * 0.5, e = Math.hypot((x - 236) / 48, (y - 100) / 46); const d = (0.72 + n * 0.22 - Math.max(0, e - 0.35) * 1.5) * f; return bay(x, y) < d ? (n > 0.9 ? fog[0] : n > -0.1 ? fog[1] : fog[2]) : null; }); }
        const b = 1 - seg(u, 0.05, 0.4), grow = 1 + (1 - b) * 0.7;
        if (b > 0) { for (const [rr, c, n] of [[30, '#ffb8e8', 72], [25, '#c87ce8', 60]]) for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, X = Math.round(236 + Math.cos(a) * rr * grow), Y = Math.round(84 + Math.sin(a) * rr * grow); if (hash(i, rr) < b && f4.sky(X, Y)) R(g, X, Y, 1, 1, c); }
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.35, X = 236 + Math.cos(a) * 27.5 * grow, Y = 84 + Math.sin(a) * 27.5 * grow; if (hash(i, 2) < b * 1.4) { R(g, X - 1, Y - 1, 3, 3, '#fff0fc'); R(g, X, Y, 1, 1, '#c84ca8'); } }
          // 中間一圈八卦的爻，慢慢轉
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - t * 0.2; for (let j = 0; j < 3; j++) { const rr = (13 + j * 3) * grow, br = (i >> j) & 1; for (let k = -3; k <= 3; k++) { if (br && k === 0) continue; const X = Math.round(236 + Math.cos(a) * rr - Math.sin(a) * k), Y = Math.round(84 + Math.sin(a) * rr + Math.cos(a) * k); if (b > 0.4 && f4.sky(X, Y)) R(g, X, Y, 1, 1, '#ffd0f4'); } } }
          if (b > 0.3) ell(g, 236, 84, 3, 3, Math.sin(t * 3) > 0 ? '#ffffff' : '#ffc8f0'); }
        // 打開以後：狐火排成一條路，指到山腳
        for (let i = 0; i < 5; i++) if (u > 0.4 + i * 0.12) flame(g, [190, 203, 213, 221, 226][i], [158, 149, 141, 134, 129][i] + Math.round(Math.sin(t * 2 + i) * 1), t + i, BF);
      } };

    // ———————————— 虎牢古關：甕城 → 白門樓 ————————————
    // 冬天從門洞看出去的白門樓：兩層瓦頂、城垛、門前的廣場都蓋著雪，中間踩出一條路
    const h2bSnowView = (v) => {
      const C = ['#3a2f58', '#584a6e', '#7e6882', '#aa8a96', '#e2bcb4'], cap = (cx, y, hw, h, k) => { for (let i = -hw + 1; i < hw; i++) { const u = Math.abs(i) / hw, top = y + Math.round(h * Math.pow(u, 0.7) * 0.7), n = Math.max(1, Math.round((h - 1) * k * (1 - u * 0.5) + hash(i, y) * 1.4 - 0.4)); for (let j = 0; j < n; j++) R(v, cx + i, top + j, 1, 1, C[j === 0 ? 4 : (i & 1) ? 2 : 3]); } R(v, cx - hw * 0.3 + 1, y - 2, Math.round(hw * 0.6) - 1, 1, C[4]); };
      cap(161, 92, 20, 6, 0.6); cap(161, 82, 15, 6, 0.6); for (let x = 141; x < 181; x += 4) { R(v, x, 105, 2, 1, C[4]); R(v, x + 2, 108, 2, 1, C[3]); } R(v, 146, 105, 30, 1, C[3]);
      for (let x = 143; x < 180; x += 3) if (hash(x, 5) > 0.35) { R(v, x, 98, 1, 1 + Math.round(hash(x, 6) * 2), '#f0d2c4'); }   // 簷下的冰柱
      paint(v, 136, 118, 186, 130, (x, y) => { const e = (y - 122) / 7, d = Math.abs(x + 0.5 - 161), a = 4.5 + Math.max(0, e) * 9 + (hash(x >> 1, y) - 0.5) * 2, up = 122 - (Math.max(0, d - 7) * 0.12 + hash(x >> 2, 3) * 1.4); if (y < up || d < a) return null; return d < a + 1.4 ? (x < 161 ? C[4] : C[1]) : ramp([C[1], C[2], C[3]], (y < up + 1 ? 1 : 0.42) + Math.sin(x * 0.4 + y * 1.3) * 0.3, x, y); });
    };
    const h2b = { name: '虎牢古關・甕城', to: 'h3', f: [160, 106],
      in(x, y) { const d = Math.abs(x + 0.5 - 160.5); return y < 129 && d < 21.5 && (y >= 97 || Math.hypot(d, y - 97) < 21.5); },
      draw(g, t, u) {
        const sn = Village141.season() === 3, S = once(sn ? 'h2b_snow' : 'h2b', (v) => {   // 冬天另外存一張
          paint(v, 136, 74, 186, 130, (x, y) => ramp(['#240c18', '#421420', '#6a2024', '#963828'], (y - 74) / 42, x, y));
          ell(v, 147, 88, 4, 4, '#ffe8c0'); ell(v, 148.5, 89, 1.2, 1.2, '#e0b890');
          // 白門樓：城牆、樓、兩層屋簷，窗子亮著
          paint(v, 141, 108, 181, 122, (x, y) => ((y - 108) % 4 === 0 || (x + (((y - 108) >> 2) & 1) * 4) % 8 === 0 ? '#3c2c34' : ramp(['#7a5c5c', '#604848', '#4a383e'], (x - 141) / 40, x, y))); for (let x = 141; x < 181; x += 4) R(v, x, 106, 2, 2, '#7a5c5c');
          R(v, 146, 98, 30, 9, '#481818'); for (let x = 148; x < 175; x += 5) { R(v, x, 100, 3, 5, '#ffc860'); R(v, x + 1, 100, 1, 5, '#a85828'); } R(v, 146, 106, 30, 1, '#c04830'); roof(v, 161, 92, 20, 6, '#34384e', '#4c5470', '#e0b050'); R(v, 151, 88, 20, 4, '#5c2020'); for (let x = 153; x < 170; x += 4) R(v, x, 89, 2, 2, '#ffc860'); roof(v, 161, 82, 15, 6, '#3c425c', '#586080', '#f0c868');
          ell(v, 161, 116, 4.5, 5, '#140a0e'); R(v, 157, 116, 9, 6, '#140a0e'); R(v, 157, 109, 9, 2, '#d0a040'); for (const x of [146, 173]) { R(v, x, 109, 4, 9, '#b42c24'); R(v, x + 1, 111, 2, 4, '#f0c050'); }
          paint(v, 136, 122, 186, 130, (x, y) => { const e = (y - 122) / 7, d = Math.abs(x + 0.5 - 161); return d < 5 + e * 14 ? (d > 4 + e * 13 ? '#a88868' : ramp(['#927054', '#785a46', '#604838'], e * 0.6 + hash(x >> 1, y) * 0.3, x, y)) : ((x + y) & 1 ? '#3c2420' : '#46302a'); });
          if (sn) h2bSnowView(v);
        });
        const o = ease(seg(u, 0.35, 1)), v = buf(); v.drawImage(S, 0, 0);
        flame(v, 153, 121, t, FIRE); flame(v, 169, 121, t + 1, FIRE);
        // 門洞的厚度
        paint(v, 136, 74, 186, 130, (x, y) => { const d = Math.abs(x + 0.5 - 160.5), dd = y >= 97 ? d : Math.hypot(d, y - 97); return dd > 17.5 ? (dd > 20.4 ? '#120a0c' : (y % 6 === 0 ? '#1c1214' : x > 160 ? '#4a3430' : '#302022')) : null; });
        if (o < 1) { const f = 1 - seg(u, 0.3, 0.8); if (f > 0) paint(v, 136, 74, 186, 130, (x, y) => (bay(x, y) < f * (0.94 + Math.sin(x * 0.2 + t + y * 0.17) * 0.12) ? (Math.sin(x * 0.23 + y * 0.3 - t * 0.8) > 0.55 ? '#2a1018' : '#12080c') : null));   // 門後一團黑霧
          const dy = -Math.round(o * 52); for (let x = 141; x < 183; x += 6) { R(v, x, 72 + dy, 2, 54, '#6c6c7a'); R(v, x, 72 + dy, 1, 54, '#a8a8b8'); R(v, x, 126 + dy, 1, 2, '#e0e0ec'); } for (const y of [88, 99, 110, 121]) { R(v, 138, y + dy, 46, 2, '#54545f'); R(v, 138, y + dy, 46, 1, '#8c8c9c'); for (let x = 141; x < 183; x += 6) R(v, x, y + dy, 2, 1, '#d8d8e4'); if (sn) for (let x = 138; x < 184; x++) if (hash(x >> 1, y) > 0.3 + o) R(v, x, y + dy - 1, 1, 1, x & 1 ? '#e2bcb4' : '#aa8a96'); } }   // 冬天橫條上積著雪，閘門往上升就抖掉
        else for (let x = 141; x < 183; x += 6) R(v, x, 72, 1, 8, '#a8a8b8');
        if (sn) for (const [x, n] of [[144, 5], [149, 8], [154, 4], [165, 6], [171, 9], [176, 4]]) { const y = Math.ceil(97 - Math.sqrt(17.5 * 17.5 - (x + 0.5 - 160.5) ** 2)); R(v, x, y, 1, n, '#dcb6b4'); R(v, x, y + n - 1, 1, 1, '#ffe8dc'); }   // 券頂掛著的冰柱
        clipTo(g, v.canvas, h2b.in, 136, 74, 186, 130);
        // 封門的鐵鍊、銅鎖和軍令封印
        const k = seg(u, 0.1, 0.4), pulse = 0.5 + Math.sin(t * 2.4) * 0.5;
        if (k < 1) { const dn = k * k * 46; for (let i = -21; i < 22; i++) for (const s of [-1, 1]) { const x = 160 + i, y = 104 + s * i * 0.62 + dn * (0.7 + Math.abs(i) / 40); if (y < 132) R(g, x, y, 1, 2, ((i + 60) % 3) ? '#c8a058' : '#4c3414'); }
          const ly = 97 + dn; if (ly < 132) { R(g, 156, ly - 5, 9, 1, '#e8c878'); R(g, 155, ly - 4, 2, 5, '#c89848'); R(g, 164, ly - 4, 2, 5, '#c89848'); R(g, 153, ly, 15, 12, '#5c3c10'); R(g, 154, ly + 1, 13, 10, '#c89038'); R(g, 154, ly + 1, 13, 1, '#ffe8a0'); R(g, 154, ly + 9, 13, 2, '#8a5c1c'); R(g, 159, ly + 3, 3, 3, '#2a1806'); R(g, 160, ly + 6, 1, 3, '#2a1806'); } }
        if (u < 0.3) { const q = 1 - u / 0.3; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; if (hash(i, Math.floor(t * 6)) < (0.45 + pulse * 0.4) * q) R(g, 160.5 + Math.cos(a) * 18, 103 + Math.sin(a) * 18, 1, 1, i % 4 ? '#ff5030' : '#ffd080'); } }
        if (o > 0) paint(g, 100, 130, 220, 168, (x, y) => { const e = (y - 130) / 38, d = Math.abs(x + 0.5 - 160) / (20 + e * 36); return d < 1 && bay(x, y) < (1 - e) * (1.05 - d) * o * 0.85 ? (sn ? (e < 0.4 ? '#cc8a6c' : '#905a62') : e < 0.4 ? '#a05c34' : '#6a4028') : null; });
      } };

    // ———————————— 孤峰劍冢：洗劍池 → 劍心崖 ————————————
    const j2b = { name: '孤峰劍冢・洗劍池', to: 'j3', f: [112, 66],
      sky(x, y) { if (y > 96) return false; const [r, gg, b] = px('j2b', x, y); return y < 62 && (x < 143 || y < 56) ? true : b > r + 24 && r < 58 && gg < 92; },
      draw(g, t, u) {
        const brk = After201.on('j3'), S = once(After201.key('j3', 'j2b'), (v) => {   // 巨劍斷掉以後只剩下半截插在崖上
          // 劍心崖：遠處一截平頂的雪崖
          paint(v, 84, 70, 144, 98, (x, y) => { const d = Math.abs(x + 0.5 - 112), h = d < 14 ? 77 + hash(x >> 1, 1) : 77 + Math.pow(d - 14, 1.1) * 2.1 + hash(x >> 1, 2) * 3; if (y < h) return null; return y < h + 2 ? '#dcecfc' : ramp(['#7c9cc8', '#56749e', '#3c5680'], (x - 98) / 34 + (hash(x >> 1, y >> 2) - 0.5) * 0.5, x, y); });
          // 巨劍：劍身、血槽、護手、劍柄、紅穗
          for (let y = brk ? 55 : 33; y < 79; y++) { const a = brk ? [108, 108, 110, 109][y - 55] || 108 : 108, w = brk ? [2, 4, 5, 7][y - 55] || 8 : 8; R(v, a, y, w, 1, '#1c3050'); if (w < 7) { R(v, a, y, w - 1, 1, '#ffffff'); continue; } R(v, 109, y, 2, 1, '#f4fcff'); R(v, 111, y, 2, 1, y % 5 < 3 ? '#58d0f8' : '#a8e8ff'); R(v, 113, y, 2, 1, '#7c98c4'); }
          if (brk) { R(v, 121, 73, 2, 5, '#b07c28'); R(v, 121, 73, 2, 1, '#fff0b0'); R(v, 123, 76, 5, 2, '#c07838'); for (let i = 0; i < 6; i++) R(v, 128 + (i >> 1), 77 + i, 2, 1, i % 3 === 2 ? '#8c1c24' : '#d83840'); return; }   // 上半截倒在雪地上，只看得到劍格的一角和垂下來的紅穗
          R(v, 101, 30, 22, 4, '#5c3c10'); R(v, 102, 30, 20, 2, '#f0c050'); R(v, 102, 32, 20, 1, '#b07c28'); R(v, 100, 28, 2, 3, '#f0c050'); R(v, 122, 28, 2, 3, '#f0c050'); R(v, 110, 30, 4, 3, '#58d0f8');
          R(v, 109, 17, 6, 13, '#3c2010'); for (let y = 18; y < 30; y += 2) R(v, 110, y, 4, 1, '#c07838'); R(v, 108, 13, 8, 4, '#5c3c10'); R(v, 109, 13, 6, 3, '#f0c050'); R(v, 109, 13, 6, 1, '#fff0b0');
        });
        const o = ease(seg(u, 0.1, 1)), v = buf(), pulse = 0.5 + 0.5 * Math.sin(t * 1.8);
        paint(v, 78, 4, 146, 92, (x, y) => { const d = brk ? Math.hypot((x - 112) / 24, (y - 68) / 24) : Math.hypot((x - 112) / 32, (y - 48) / 46); return d < 1 && bay(x, y) < (1 - d) * (0.42 + pulse * 0.12) ? (d < 0.4 ? '#4c7cb4' : '#2c5288') : null; });
        v.drawImage(S, 0, 0);
        if (!brk) for (let i = 0; i < 9; i++) R(v, 116 + i, 14 + Math.round(Math.sin(i * 0.7 - t * 3) * 1.6 + i * 0.5), 1, 2, i % 3 === 2 ? '#8c1c24' : '#d83840');
        const gl = (t * 0.5) % 1.6; if (gl < 1) R(v, 109, brk ? 59 + gl * 15 : 34 + gl * 40, 6, 4, '#ffffff');
        const sea = (x, y) => { const n = Math.sin(x * 0.2 + t * 0.4) * 2 + Math.sin(x * 0.47 - t * 0.3) * 1.2; return y > 86 + n ? (y < 87.5 + n ? '#f0f8ff' : bay(x, y) < 0.7 ? '#b0c8e8' : '#90acd4') : null; }; paint(v, 80, 80, 146, 98, sea);
        if (o > 0.02) clipTo(g, v.canvas, (x, y) => j2b.sky(x, y), 78, 4, 146, 98);
        // 劍氣和風雪捲成的雲牆：從中間往兩邊散
        if (u < 1) { const sp = o * 62, C = ['#f4faff', '#c4d8f0', '#8ca8d0', '#587aa8', '#3c5a88'], puffs = [];
          for (let i = 0; i < 30; i++) { const a = i * 2.4 + t * (0.25 + (i % 3) * 0.06), q = Math.sqrt((i + 0.5) / 30), s = i % 2 ? 1 : -1; puffs.push([112 + Math.cos(a) * 40 * q + s * sp * (0.6 + hash(i, 4) * 0.6), 50 + Math.sin(a) * 38 * q, (9 + hash(i, 5) * 7) * (1 - o * 0.75)]); }
          // 一層層繞著轉的雲氣：外圈是網點、裡面有一條條白色的風線
          paint(g, 30, 0, 200, 96, (x, y) => { if (!j2b.sky(x, y)) return null; let m = 1.5625; for (const p of puffs) { const ax = (x - p[0]) / 1.5, ay = y - p[1], d = (ax * ax + ay * ay) / (p[2] * p[2]); if (d < m) m = d; } m = 1.25 - Math.sqrt(m); if (m <= 0 || bay(x, y) > m * 2.4) return null; const dx = (x - 112) / 1.25, dy = y - 50, r0 = Math.hypot(dx, dy), a = Math.atan2(dy, dx), sw = Math.sin(a * 2 + r0 * 0.34 - t * 2), s2 = Math.sin(a * 5 + r0 * 0.6 - t * 3.1); if (sw > 0.86) return '#ffffff'; return ramp(C, 0.55 - sw * 0.34 - s2 * 0.12 - (1 - Math.min(1, r0 / 40)) * 0.1 + dy / 260, x, y); });
          for (let i = 0; i < 46; i++) { const q = (t * (0.5 + hash(i, 1) * 0.5) + hash(i, 2)) % 1, a = i * 1.7 + q * 2.6, rr = 34 + hash(i, 3) * 26, X = 112 + Math.cos(a) * rr * 1.3 * (1 + o), Y = 50 + Math.sin(a) * rr * 0.9; if (hash(i, 7) > o && Y > 1 && Y < 95 && j2b.sky(Math.round(X), Math.round(Y))) R(g, X, Y, 2, 1, i % 3 ? '#c4d8f0' : '#ffffff'); }
          const n = 10, rr = 1 + o * 1.4; if (u < 0.7) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 0.7, X = 112 + Math.cos(a) * 36 * rr, Y = 50 + Math.sin(a) * 38 * rr, dx = -Math.sin(a), dy = Math.cos(a); if (Y > 84 || Y < 3) continue; line(g, X - dx * 5, Y - dy * 5, X + dx * 5, Y + dy * 5, '#d8f4ff'); line(g, X - dx * 5 + 1, Y - dy * 5, X + dx * 3 + 1, Y + dy * 3, '#4cb8e8'); R(g, X - dx * 6 - 1, Y - dy * 6 - 1, 3, 2, '#e8b848'); } }
        if (o > 0.6) for (let y = 128; y < 152; y++) if ((y + Math.floor(t * 3)) % 3) { const w = 3 + Math.round(Math.sin(y * 1.3 + t * 2) * 2); R(g, 112 - w / 2, y, w, 1, bay(112, y) < 0.6 ? '#7cc8f0' : '#b8ecff'); }   // 池面上的倒影
      } };

    // ———————————— 歸墟海眼：鯨骨迴廊 → 海眼燈塔 ————————————
    const gx2b = { name: '歸墟海眼・鯨骨迴廊', to: 'gx3', f: [160, 122],
      d(x, y) { return Math.hypot((x + 0.5 - 160) / 67, (y - 150) / 55); },
      draw(g, t, u) {
        const S = once('gx2b', (v) => {
          paint(v, 90, 92, 230, 151, (x, y) => (y < 136 ? ramp(['#0c1a3c', '#122850', '#1c3c6c', '#285484'], (y - 94) / 44, x, y) : null));
          for (let i = 0; i < 26; i++) R(v, 95 + hash(i, 1) * 130, 97 + hash(i, 2) * 28, 1, 1, i % 4 ? '#8cb0d8' : '#ffffff');
          ell(v, 201, 114, 7, 7, '#fff4d0'); ell(v, 203, 116, 1.6, 1.6, '#e0d0a4'); ell(v, 199, 111, 1.2, 1.2, '#e8dab0');
          for (const [cx, h, w] of [[112, 10, 24], [208, 8, 26], [184, 6, 16]]) paint(v, 90, 120, 230, 136, (x, y) => (y >= 136 - h + Math.abs(x + 0.5 - cx) * h / w ? '#16305a' : null));
          paint(v, 90, 136, 230, 151, (x, y) => { const e = (y - 136) / 14, w = Math.sin(x * 0.18 + y * 1.7); return ramp(['#1c4a74', '#143a62', '#0e2a4c'], e + w * 0.18, x, y); });
          // 燈塔：石礁、塔身、一層層綠瓦
          paint(v, 134, 134, 184, 145, (x, y) => { const h = 134 + Math.abs(x + 0.5 - 159) * 0.42 + hash(x >> 1, 8) * 2; return y >= h && y < 144 ? (y < h + 1 ? '#8ca4b4' : x < 158 ? '#4c6070' : '#2c3c4c') : null; });
          const T = [[126, 9, 8], [118, 7.5, 7], [111, 6, 6], [105, 5, 5]]; for (const [y, w, h] of T) { R(v, 159 - w, y, w * 2, h, '#e8dcc0'); R(v, 159 + w * 0.35, y, Math.ceil(w * 0.65), h, '#a89c94'); R(v, 157, y + h - 5, 4, 4, '#ffc050'); R(v, 158, y + h - 4, 2, 3, '#fff4b0'); R(v, 159 - w, y + h - 1, w * 2, 1, '#a83c2c'); }
          for (const [y, w] of T) { for (let i = -w - 4; i <= w + 4; i++) { const q = Math.abs(i) / (w + 4); R(v, 159 + i, y - 2 - (q > 0.85 ? 1 : 0), 1, 2, (i & 1) ? '#1c7468' : '#38a890'); } R(v, 159 - w - 5, y - 3, 1, 1, '#f0c860'); R(v, 159 + w + 5, y - 3, 1, 1, '#f0c860'); }
          R(v, 158, 97, 2, 6, '#f0c860');
        });
        const v = buf(); v.drawImage(S, 0, 0); const on = 0.5 + 0.5 * Math.sin(t * 1.2);
        paint(v, 90, 94, 230, 136, (x, y) => { const dx = x - 159, dy = y - 101, d = Math.hypot(dx, dy); if (d < 3) return '#fff8d0'; const a = Math.atan2(dy, dx), b0 = Math.sin(t * 0.6) * 0.5, k = Math.min(Math.abs(a - b0), Math.abs(Math.abs(a) - Math.PI + b0 * Math.sign(a || 1))); return (k < 0.11 && bay(x, y) < 0.62 - d * 0.007) || (d < 9 && bay(x, y) < 0.5 + on * 0.2 - d * 0.05) ? '#ffe08c' : null; });
        for (let i = 0; i < 12; i++) { const y = 137 + i * 1.1, w = 2 + (i % 3) * 2; R(v, 159 - w / 2 + Math.sin(t * 2 + i) * 2, y > 143 ? y : y + 6, w, 1, i % 2 ? '#ffd070' : '#ffe8a8'); R(v, 201 - w / 2 + Math.sin(t * 1.6 + i * 1.4) * 2, y, w, 1, '#c8dcec'); }
        for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i / 3) % 1; for (let a = 0; a < 60; a++) { const X = 159 + Math.cos(a / 30 * Math.PI) * (26 + q * 26), Y = 142 + Math.sin(a / 30 * Math.PI) * (3 + q * 5); if (Y > 138 && hash(a, i) > q * 0.8) R(v, X, Y, 2, 1, '#4c9cc0'); } }
        // 海眼的水牆：一個慢慢轉的漩渦，打開時從中間裂開
        const o = ease(u) * 1.12, C = ['#d8fff4', '#7ce0d4', '#3ca8ac', '#1c7484', '#104e62', '#0a3448'];
        if (o < 1.1) paint(v, 90, 92, 230, 151, (x, y) => { const X = (x + 0.5 - 160) / 67, Y = (y - 126) / 34, r = Math.hypot(X, Y), a = Math.atan2(Y, X), edge = o * 1.25 + Math.sin(a * 5 + t * 3) * 0.05 * (o > 0 ? 1 : 0); if (o > 0 && r < edge) return r > edge - 0.07 ? '#f0fffc' : r > edge - 0.12 ? '#a0f0e4' : null; const s = Math.sin(a * 3 + Math.log(r + 0.08) * 6.2 + t * 1.6), s2 = Math.sin(a * 5 + r * 12 + t * 2.3); return r < 0.13 ? '#04141e' : ramp(C, 0.68 - s * 0.34 - s2 * 0.1 - r * 0.08, x, y); });
        if (u <= 0) for (let i = 0; i < 16; i++) { const a = i * 1.9 - t * 1.1, q = 1 - ((t * 0.12 + i / 16) % 1), X = 160 + Math.cos(a) * 62 * q, Y = 126 + Math.sin(a) * 30 * q; if (gx2b.d(X, Y) < 0.95 && Y < 149) { R(v, X, Y, 2, 1, '#f0fffc'); } }
        clipTo(g, v.canvas, (x, y) => gx2b.d(x, y) < 1 && y < 150, 90, 92, 230, 151);
        paint(g, 88, 90, 232, 150, (x, y) => { const d = gx2b.d(x, y); return d >= 1 && d < 1.022 ? '#0c2c36' : null; });   // 口子外面那一圈骨頭由背景（art-04 的 gx2b）自己畫，這裡只留一條暗邊
        if (u > 0.4) paint(g, 90, 151, 230, 178, (x, y) => { const e = (y - 151) / 27, d = Math.abs(x + 0.5 - 160) / (26 + e * 30); return d < 1 && bay(x, y) < (1 - e) * (1 - d) * seg(u, 0.4, 1) * 0.8 ? '#4c8c84' : null; });
      } };
    const out = { q4, g5, f4, h2b, j2b, gx2b };
    Object.defineProperty(out, '_', { value: { bay, hash, cl, ease, seg, R, paint, ramp, line, ell, layer, buf, px, once, clipTo, roof, flame, FIRE, GF, BF } });   // 遠景2.js 共用的小工具
    return out;
  })();
  (() => {
    const { bay, hash, cl, ease, seg, R, paint, ramp, line, ell, layer, buf, px, once, clipTo, roof, flame, FIRE, GF, BF } = FAR._;
    // 把王房那張圖的一塊縮小（每一格取那一塊裡最接近平均的顏色，不會糊掉）；ox, oy 是貼上去的左上角
    const mini = (id, sx, sy, sw, sh, k, ox, oy) => once(After201.key(id, 'mini_' + id), (v) => {
      const b = layer(); b.drawImage(Explore.bgFor(id).c, 0, 0); if (Explore.deco[id]) Explore.deco[id](b, 1, false);
      const d = b.getImageData(0, 0, 320, 180).data, W = Math.round(sw * k), H = Math.round(sh * k);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const x0 = Math.max(0, Math.floor(sx + x / k)), x1 = Math.min(320, Math.ceil(sx + (x + 1) / k)), y0 = Math.max(0, Math.floor(sy + y / k)), y1 = Math.min(180, Math.ceil(sy + (y + 1) / k)), L = []; let r = 0, g = 0, bb = 0;
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = (j * 320 + i) * 4; L.push([d[q], d[q + 1], d[q + 2]]); r += d[q]; g += d[q + 1]; bb += d[q + 2]; }
        if (!L.length) continue; const n = L.length; let best = L[0], bd = 1e9; for (const c of L) { const e = Math.abs(c[0] - r / n) + Math.abs(c[1] - g / n) + Math.abs(c[2] - bb / n); if (e < bd) { bd = e; best = c; } }
        R(v, ox + x, oy + y, 1, 1, `rgb(${best})`);
      }
    });
    // 往兩邊散開的雲霧：inside 決定畫在哪，C 由亮到暗
    const mist = (g, x0, y0, x1, y1, cx, cy, rx, ry, C, t, o, inside, dens = 1) => { const f = 1 - seg(o, 0.35, 1), sp = o * rx * 0.9; if (f <= 0) return; paint(g, x0, y0, x1, y1, (x, y) => { if (inside && !inside(x, y)) return null; const X = x + (x < cx ? sp : -sp), n = Math.sin(X * 0.1 + t * 0.6 + y * 0.12) + Math.sin(X * 0.19 - t * 0.8 + y * 0.3) * 0.6 + Math.sin(y * 0.36 + X * 0.05 + t * 0.4) * 0.5, e = Math.hypot((x - cx) / rx, (y - cy) / ry); const hole = o > 0 ? cl((sp * 1.05 + Math.sin(y * 0.21 + t) * 5 + 10 - Math.abs(x - cx)) / 22) * 1.8 : 0; return bay(x, y) < (1.15 * dens + n * 0.2 - Math.max(0, e - 0.45) * 2 - hole) * f ? ramp(C, 0.5 - n * 0.26, x, y) : null; }); };
    const ring = (g, cx, cy, r, c, b = 1, sq = 1, inside) => { const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, X = Math.round(cx + Math.cos(a) * r), Y = Math.round(cy + Math.sin(a) * r * sq); if (hash(i, 7) < b && (!inside || inside(X, Y))) R(g, X, Y, 1, 1, c); } };
    // 八卦結界：兩圈、八個卦，中間一點光
    const ward = (g, cx, cy, r, C, t, b, inside) => { if (b <= 0) return; const k = 1 + (1 - b) * 0.6; ring(g, cx, cy, r * k, C[1], b, 1, inside); ring(g, cx, cy, (r - 4) * k, C[2], b, 1, inside); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.25; for (let j = 0; j < 3; j++) { const rr = (r * 0.42 + j * 3) * k, br = (i >> j) & 1; for (let q = -3; q <= 3; q++) { if (br && q === 0) continue; const X = Math.round(cx + Math.cos(a) * rr - Math.sin(a) * q), Y = Math.round(cy + Math.sin(a) * rr + Math.cos(a) * q); if (hash(X, Y) < b * 1.3 && (!inside || inside(X, Y))) R(g, X, Y, 1, 1, C[0]); } } } };
    const spill = (g, cx, y0, y1, w0, w1, C, o) => { if (o > 0) paint(g, cx - w1, y0, cx + w1, y1, (x, y) => { const e = (y - y0) / (y1 - y0), d = Math.abs(x + 0.5 - cx) / (w0 + e * (w1 - w0)); return d < 1 && bay(x, y) < (1 - e) * (1.1 - d) * o * 0.85 ? C[e < 0.4 ? 0 : 1] : null; }); };
    // 渾天儀：跟摘星台上那一座同一種畫法（BG43.armil），r 半徑，裡面幾圈環慢慢轉
    const orrery = (g, cx, cy, r, t) => BG43.armil(g, cx, cy, r, Math.round((0.6 + t * 0.3) * 40) / 40);
    const arch = (cx, y0, y1, hw) => (x, y) => { const d = Math.abs(x + 0.5 - cx); return y < y1 && d < hw && (y >= y0 + hw ? true : Math.hypot(d, y - y0 - hw) < hw); };

    // —— 後山礦坑底層：岩漿瀑布擋住岩廊盡頭，往兩邊分開後看到大熔爐 ——
    //   整片熔岩從洞頂的岩壁後面流下來，落進岩地邊上那條火溝；打開時從中間往兩邊撥開，後面就是熔岩巨偶的丹爐
    FAR.q6b = { name: '後山礦坑底層', to: 'q7', f: [160, 104],
      draw(g, t, u) { const B = window.BG43, o = ease(seg(u, 0.1, 1)), r = 29 * o, top = 100 - 44 * o;
        const half = (y) => { const q = y - top; return o <= 0 || q <= 0 ? 0 : Math.max(0, (q < r ? Math.sqrt(r * r - (r - q) * (r - q)) : r) + Math.sin(y * 0.17 + t * 2) * Math.min(1.4, r / 8)); };
        g.save();
        try {
          g.beginPath(); g.rect(112, 14, 96, 130); g.clip();
          if (o > 0) { const v = buf(); v.drawImage(mini('q7', 80, 28, 160, 116, 0.72, 102, 58), 0, 0); paint(v, 100, 138, 220, 144, () => '#ffb840'); clipTo(g, v.canvas, (X, Y) => Math.abs(X + 0.5 - 160) < half(Y) + 0.5, 120, 54, 200, 144); }
          B.fallsLive(g, t, 124, 72, 18, 144, B.LAVA, 9, { sp: 22, drops: 9, cx: 160, part: o > 0 ? half : null });
          Explore.near(g, 'q6b', t);
        } finally { g.restore(); }
        for (let i = 0; i < 22; i++) { const q = (t * 0.7 + hash(i, 3)) % 1, s = hash(i, 1) * 2 - 1, X = 160 + s * (36 + q * 9); if (Math.abs(X - 160) > r - 2) R(g, X, 142 - Math.sin(q * 3) * (3 + 6 * hash(i, 5)), q < 0.5 ? 2 : 1, 1, i % 3 ? '#ffb838' : '#ffec98'); }   // 落進火溝濺起來的火星
        spill(g, 160, 142, 172, 46, 78, ['#f08a34', '#a04020'], 0.5 + o * 0.5); } };

    // —— 荒山古墓底層：河面的陰霧和一排青燈，散開後對岸有牌坊、渡船 ——
    FAR.g7b = { name: '荒山古墓底層', to: 'g8', f: [170, 92],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('g7b', (s) => {
        { const B = window.BG43, up = (x) => 115 - Math.pow(Math.cos(Math.max(-1, Math.min(1, (x - 171) / 60)) * Math.PI / 2), 0.6) * 17 + (B.vnoise(x * 0.16, 2, 5) - 0.5) * 3;
          B.crag(s, { x0: 112, x1: 231, y0: 92, y1: 114, seed: 5, cw: 8, ch: 7, rim: 0.55, pal: ['#0a1c1e', '#10282a', '#183a3a', '#24504e', '#3a716a', '#5c9c90'], inside: (x, y) => y >= up(x) });
          for (let i = 0; i < 26; i++) { const x = 122 + hash(i, 6) * 98, y = up(x), n = 2 + Math.floor(hash(i, 7) * 3); if (Math.abs(x - 171) < 16) continue; for (let k = 0; k < n; k++) R(s, x + (hash(i, 8) - 0.5) * k, y - k, 1, 1, k === n - 1 ? '#6cb09c' : '#2c5c50'); }
          for (let y = 108; y < 112; y++) for (let x = 156; x < 188; x++) if (y >= up(x) + 1 && bay(x, y) < 0.72) R(s, x, y, 1, 1, y & 1 ? '#48706a' : '#305450');   // 牌坊下面一段石階
          B.haze(s, 104, 119, '#8cd0c0', 0.62, { seed: 7, x0: 98, x1: 246, thin: (x) => Math.min(1, (74 - Math.abs(x - 172)) / 20) }); }
        window.BG43.archway(s, 171, 108, 42, 32, '#2e4c52', '#16303a', '');
        R(s, 158, 77, 26, 9, '#2e4c52'); R(s, 158, 83, 26, 1, '#e8be58'); R(s, 164, 77, 14, 10, '#081418'); R(s, 164, 77, 14, 1, '#5c9c94'); R(s, 164, 86, 14, 1, '#1c3c3e'); R(s, 164, 77, 1, 10, '#5c9c94'); R(s, 177, 77, 1, 10, '#2e5a58'); for (const x of [167, 172]) { R(s, x, 79, 3, 1, '#b4ffe8'); R(s, x + 1, 79, 1, 5, '#58b8a4'); R(s, x, 82, 3, 1, '#58b8a4'); }
        }), 0, 0);
        for (const x of [146, 196]) { const s = Math.round(Math.sin(t * 1.4 + x)); R(v, x, 76, 1, 5, '#4c5450'); R(v, x - 2 + s, 81, 5, 5, '#2c9c7c'); R(v, x - 1 + s, 82, 3, 3, '#c8ffe4'); }
        { const x = Math.round(112 + Math.sin(t * 0.4) * 2), y = 114 + Math.round(Math.sin(t * 1.3));   // 遠處的空渡船：跟泊處那條一樣，兩頭翹、中間有篷、船頭一盞青燈
          for (let i = 0; i < 32; i++) { const q = Math.abs(i - 15.5) / 15.5, a = y - Math.round(Math.pow(q, 3) * 5), b = y + 4 - Math.round(q * q * 3); for (let k = a; k <= b; k++) R(v, x + i, k, 1, 1, k === a ? '#a87850' : k === b ? '#38281e' : (k - a) % 2 ? '#664430' : '#7c5238'); }
          for (let i = 0; i < 15; i++) { const h = Math.round(Math.sqrt(1 - Math.pow((i - 7) / 7.6, 2)) * 6); for (let k = 1; k <= h; k++) R(v, x + 8 + i, y - k, 1, 1, k === h ? '#7c9080' : i % 3 === 2 ? '#36443c' : i < 5 ? '#5c6e60' : '#4a5a4e'); }
          R(v, x + 31, y - 11, 1, 7, '#664430'); R(v, x + 30, y - 10, 3, 1, '#d8b860'); R(v, x + 30, y - 9, 3, 3, '#a0ffe0'); R(v, x + 31, y - 8, 1, 1, '#ffffff'); }
        if (o < 1) { const d = v.getImageData(110, 55, 120, 66), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 120, y = Math.floor(i / 480); if (bay(x, y) > o) { q[i] = 18; q[i + 1] = 60; q[i + 2] = 62; } } v.putImageData(d, 110, 55); }
        g.drawImage(v.canvas, 0, 0); mist(g, 88, 50, 256, 124, 171, 92, 80, 34, ['#d4f4e4', '#8ccab8', '#4c8c84', '#2a5c5c'], t, o, null, 1);
        for (let i = 0; i < 7; i++) { const k = i / 6, X = 171 + (i - 3) * 19, Y = 108 - Math.sin(k * Math.PI) * 5, ex = [92, 214, 108, 200, 124, 188, 140][i], ey = [150, 150, 140, 139, 131, 130, 123][i], x = X + (ex - X) * o, y = Y + (ey - Y) * o + Math.round(Math.sin(t * 1.5 + i) * 1); if (o < 0.5 && i < 6) line(g, X, Y, X + 19, 108 - Math.sin((k + 1 / 6) * Math.PI) * 5, '#2c6c60'); R(g, x - 2, y - 7, 5, 6, '#1c7c68'); R(g, x - 1, y - 6, 3, 4, i % 2 ? '#a0ffe0' : '#8cd0ff'); R(g, x - 3, y - 1, 7, 1, '#a07838'); R(g, x - 1, y - 8, 3, 1, '#d8b050'); if (o > 0.8) R(g, x - 2, y + 1, 5, 1, '#4cb8a0'); } } };

    // —— 狐仙古林底層：湖對岸一整排冰牆，碎掉後看到雪庭裡的狐祠 ——
    FAR.f6b = { name: '狐仙古林底層', to: 'f7', f: [156, 84],
      draw(g, t, u) { const o = ease(seg(u, 0.2, 1)), v = buf(); v.drawImage(once('f6b', (s) => {
        const B = window.BG43, stone = '#7088ac'; for (const [w, y] of [[72, 102], [64, 99], [56, 96]]) { B.bricks(s, 157 - w / 2, y, 157 + w / 2, y + 4, stone, { bw: 9, bh: 4, seed: w }); for (let i = 0; i < w; i++) R(s, 157 - w / 2 + i, y, 1, hash(i >> 1, w) > 0.7 ? 2 : 1, '#f0f7ff'); }
        R(s, 137, 76, 40, 20, '#16223e'); B.ditherGlow(s, 157, 91, 14, '#6cc4ff', 0.6); for (const x of [136, 147, 167, 178]) B.column(s, x, 75, 96, 3, '#a84034', { stone, gold: '#d8c490' }); B.dougong(s, 134, 180, 74, '#33607c'); B.roof(s, 157, 75, 56, 12, { c: '#51759e', gold: '#d8e8f8', ridge: 26, lift: 3, pearl: false });
        for (let dx = -27; dx <= 27; dx++) { const q = Math.abs(dx) / 28, k = Math.max(0, (Math.abs(dx) - 13) / 15), y = Math.round(74 - 11 * Math.pow(1 - k, 1.75) - 3 * Math.pow(q, 5)), n = 3 + Math.round(B.vnoise(dx * 0.34, 1, 4) * 4 - q * 3); R(s, 157 + dx, y - 1, 1, Math.max(2, n), '#f4faff'); R(s, 157 + dx, y - 1 + Math.max(2, n), 1, 1, '#a8c4e4'); if (dx % 4 === 0) R(s, 157 + dx, Math.round(76 - 3 * Math.pow(q, 5)), 1, 1 + (Math.abs(dx * 7) % 3), '#d8f0ff'); }
        for (const x of [116, 198]) B.stoneLantern(s, x, 105, '#8296b6'); }), 0, 0);
        flame(v, 157, 97, t, ['#58a8ff', '#f0ffff']); flame(v, 155, 96, t + 0.3, ['#3c7cf0', '#a8e8ff']); flame(v, 159, 96, t + 0.7, ['#3c7cf0', '#a8e8ff']); paint(v, 149, 84, 165, 97, (x, y) => (bay(x, y) < 0.3 && Math.hypot(x - 157, y - 95) < 9 && Math.hypot(x - 157, y - 95) > 4 ? '#3c6cc0' : null));
        g.drawImage(v.canvas, 0, 0);
        // 冰牆：一根一根的冰柱，裂開之後往下沉
        const C = ['#ffffff', '#c8f0ff', '#88c8f0', '#5090d0', '#305c9c'], sh = u > 0 && u < 0.25 ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
        if (o < 1) for (let i = 0; i < 17; i++) { const cx = 108 + i * 6.2 + sh, w = 5 + hash(i, 3) * 3, h = 34 + hash(i, 1) * 20 - Math.abs(i - 8) * 2.2, dy = cl(o * 1.5 - hash(i, 9) * 0.5) * 62, lean = (i - 8) * 0.09; paint(g, Math.floor(cx - 14), 40, Math.ceil(cx + 14), 107, (x, y) => { const k = 107 - y + dy; if (k > h + 0) return null; const c = x + 0.5 - cx - lean * k, ww = k > h - 9 ? w * (h - k) / 9 : w; if (Math.abs(c) > ww) return null; return Math.abs(c) > ww - 1 ? (c < 0 ? C[1] : C[4]) : c < -ww * 0.35 ? C[(y + i * 5) % 17 < 2 ? 0 : 1] : c < ww * 0.3 ? C[2] : C[3]; }); }
        if (u < 0.3) ward(g, 156, 82, 19, ['#ffffff', '#e8fcff', '#a8e0ff'], t, 1 - u / 0.3);
        if (o > 0 && o < 1) for (let i = 0; i < 30; i++) { const k = (o * 1.3 + hash(i, 1) * 0.5) % 1; R(g, 156 + (hash(i, 2) - 0.5) * (80 + k * 40), 96 - Math.sin(k * 3) * 30 + k * 16, 2, 2, i % 2 ? '#ffffff' : '#a8e0ff'); }
        if (o > 0.6) for (let i = 0; i < 6; i++) flame(g, 156 + (i % 2 ? 1 : -1) * (9 + i * 4.5), 112 + i * 5.5, t + i, BF); } };

    // —— 偃師地宮深層：渠道下面一道青銅水閘門，轉開後看到工坊 ——
    // 門板：兩片鉚釘銅板，中間一排咬在一起的齒，正中一個齒輪鎖（fi 是轉到第幾格，一格 0.13）
    const mechDoor = (fi) => once('y2b_door' + fi, (s) => {
      const B = window.BG43; B.bronzeWall(s, 86, 62, 132, 138, { bw: 23, bh: 19, seed: 5, verd: 0.3, tone: (x, y) => 0.06 - (x - 86) / 46 * 0.12 });
      paint(s, 86, 62, 132, 138, (x, y) => { const e = Math.min(x - 86, 131 - x); return e < 3 ? (e === 0 ? '#2c1a0c' : e === 1 ? (x < 109 ? '#d8a650' : '#8a6230') : y % 6 < 3 ? '#a87c3c' : '#5c401e') : null; });
      paint(s, 89, 96, 129, 104, (x, y) => { const z = (x % 8) < 4 ? 98 : 102; return y === z ? '#0c0806' : y === z - 1 ? '#6a4a24' : y === z + 1 ? '#f0cc78' : y < z ? '#94692f' : '#a87a3a'; });
      B.gear(s, 109, 100, 15, '#c09048', { teeth: 12, spokes: 4, core: '#58e8f8', rot: fi * 0.13, fat: true }); });
    // 門框：左右兩根箍著靈紋的銅柱、上面一條雷紋銅板，門裡靠下是工坊的石板地
    const mechFrame = () => once('y2b_frame', (s) => { const B = window.BG43; for (const x of [79, 132]) B.mechPost(s, x, 60, 141, 7, { seed: x, ring: 30, base: 5 }); B.bronzeBand(s, 77, 141, 51, { seed: 3 }); paint(s, 86, 62, 132, 64, () => '#0c0806'); });
    FAR.y2b = { name: '偃師地宮・千機水閘', to: 'y3', f: [109, 100],
      draw(g, t, u) { const v = buf(), x0 = 86, y0 = 62, y1 = 138, mid = 100, o = ease(seg(u, 0.3, 1)), d = Math.round(o * 38);
        if (d > 0) { v.drawImage(mini('y3', 194, 24, 112, 126, 0.42, 86, 62), 0, 0); paint(v, 86, 114, 132, 138, (x, y) => { const k = (y - 114) / 24, w = 7 + k * 5, a = (x - 109) / w + 40.5, q = Math.floor(k * k * 3.4 + 0.3); return (a % 1 + (q & 1) * 0.5) % 1 < 0.1 || Math.abs(k * k * 3.4 + 0.3 - q) < 0.1 ? '#1c120c' : ramp(['#8a6038', '#6a4a30', '#4a3424', '#2c1e16'], k * 0.7 + Math.abs(x - 109) / 40 + hash(x >> 1, y) * 0.2, x, y); }); flame(v, 110, 90, t, FIRE); flame(v, 114, 89, t + 0.5, FIRE); flame(v, 108, 107, t + 0.2, FIRE); flame(v, 112, 107, t + 0.7, FIRE); }
        if (d < 38) { const c = mechDoor(Math.round(seg(u, 0, 0.4) * 12)); v.drawImage(c, x0, y0 + d, 46, mid - y0 - d, x0, y0, 46, mid - y0 - d); v.drawImage(c, x0, mid, 46, y1 - mid - d, x0, mid + d, 46, y1 - mid - d); }
        g.drawImage(mechFrame(), 0, 0); g.drawImage(v.canvas, x0, y0, 46, y1 - y0, x0, y0, 46, y1 - y0);
        if (u < 0.3) { const k = 0.5 + Math.sin(t * 2.4) * 0.5; paint(g, 105, 96, 114, 105, (x, y) => { const q = Math.hypot(x + 0.5 - 109.5, y + 0.5 - 100.5); return q < 4.4 && q > 1.6 && bay(x, y) < k * 0.6 ? '#a8f8ff' : null; }); }
        for (const x of [82, 135]) { const on = u > 0.4 ? '#80ffe0' : Math.sin(t * 3 + x) > 0 ? '#ff7048' : '#a83c24'; R(g, x - 2, 46, 5, 5, '#3c2814'); R(g, x - 2, 46, 5, 1, '#d8a650'); R(g, x - 1, 47, 3, 3, on); R(g, x - 1, 47, 1, 1, '#fff0e0'); } spill(g, 109, 141, 174, 22, 44, ['#c07838', '#6a4428'], o); } };

    // —— 偃師地宮底層：蜂蠟封住的六角門，一格一格退開後看到天樞中樞 ——
    FAR.y4b = { name: '偃師地宮底層', to: 'y5', f: [160, 84],
      in(x, y, r = 40) { const dx = Math.abs(x + 0.5 - 160), dy = Math.abs(y + 0.5 - 82); return dx < r * 0.94 && dx * 0.5 + dy * 0.866 < r * 0.94; },
      draw(g, t, u) { const I = FAR.y4b.in, v = buf(); v.drawImage(mini('y5', 62, 12, 142, 140, 0.62, 116, 40), 0, 0);
        ring(v, 160, 76, 21, '#5a4a38'); paint(v, 134, 50, 186, 102, (x, y) => { const d = Math.hypot(x + 0.5 - 160, y + 0.5 - 76); return d < 4 ? '#e8ffff' : d < 6 ? '#70f0ff' : d < 25 && bay(x, y) < (1 - d / 25) * (0.6 + Math.sin(t * 2) * 0.12) ? '#2c8c9c' : null; }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 0.6; line(v, 160 + Math.cos(a) * 9, 76 + Math.sin(a) * 9, 160 + Math.cos(a) * 15, 76 + Math.sin(a) * 15, i % 2 ? '#50e0f0' : '#d8a850'); } R(v, 140, 108, 40, 3, '#c89848'); R(v, 140, 108, 40, 1, '#ffe09a'); R(v, 144, 111, 32, 4, '#6a4a28');
        for (let i = 0; i < 9; i++) { const q = (t * 0.5 + i / 9) % 1; R(v, 122 + q * 76, 109 + (i % 3) * 4, 5, 1, '#50e0f0'); }
        { const r0 = 7, H = r0 * 1.732; for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) { const cx = 160 + (col + (row & 1) / 2) * r0 * 2, cy = 82 + row * H, ds = Math.hypot(cx - 160, cy - 82) / 44, k = seg(u, 0.1 + ds * 0.45, 0.5 + ds * 0.45), r = r0 * (1 - k), h = hash(col + 9, row + 9); if (k >= 1 || ds > 1.15) continue; const gl = Math.sin(t * 1.3 + h * 7) > 0.5;
          paint(v, Math.floor(cx - r - 1), Math.floor(cy - r * 1.2 - 1), Math.ceil(cx + r + 1), Math.ceil(cy + r * 1.2 + 1), (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, m = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.866); if (m > r) return null; if (m > r - 1.1) return '#7a4412'; if (m > r - 2.2) return dx + dy < 0 ? '#ffe490' : '#b06c18'; return dy < -r * 0.2 ? (gl ? '#ffd870' : '#f4b840') : h > 0.55 ? '#e89c28' : '#d88820'; }); } }
        paint(g, 112, 34, 208, 130, (x, y) => (I(x, y, 47) && !I(x, y, 41) ? (I(x, y, 42.4) ? '#3c2410' : I(x, y, 45.4) ? (x + y < 242 ? '#e8b850' : '#a87430') : '#5c3a14') : null)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, X = 160 + Math.cos(a) * 41 * Math.cos(0) * 0.98, Y = 82 + Math.sin(a) * 43; void a; if (i % 3) { R(g, X - 2, Y - 1, 4, 4, '#ffe09a'); R(g, X - 1, Y, 2, 2, u > 0.5 ? '#50f0ff' : '#c04020'); } }
        clipTo(g, v.canvas, (x, y) => I(x, y, 41), 118, 40, 202, 126); if (u < 0.35) ward(g, 160, 82, 24, ['#7a3c10', '#fff4c0', '#ffe080'], t, 1 - u / 0.35); spill(g, 160, 134, 174, 21, 35, ['#4cc0c8', '#2c6c74'], ease(seg(u, 0.4, 1))); } };

    // —— 孤峰劍冢底層：竹子密得走不過去，往兩邊彎開後看到斷劍天淵 ——
    FAR.j4b = { name: '孤峰劍冢底層', to: 'j5', f: [220, 90],
      in(x, y) { return y > 34 && y < 136 && Math.abs(x + 0.5 - 220) < 34 * Math.sqrt(cl(1 - Math.pow((y - 92) / 60, 2))) + (hash(Math.floor(y / 3), x < 220 ? 1 : 2) - 0.5) * 3; },
      draw(g, t, u) { const o = ease(u), I = FAR.j4b.in, v = buf(); v.drawImage(mini('j5', 92, 4, 136, 156, 0.66, 175, 34), 0, 0); const gl = Math.sin(t * 2) > 0; ring(v, 220, 117, 14, gl ? '#a8f0ff' : '#58b8f0', 1, 0.3);
        const K = ['#0c2a22', '#1c5038', '#348458', '#74c888']; if (o > 0) clipTo(g, v.canvas, (x, y) => I(x, y) && Math.abs(x - 220) < o * 38, 184, 34, 256, 137);
        for (let i = 0; i < 17; i++) { const bx = 188 + i * 4 + (hash(i, 1) - 0.5) * 2, s = i < 8 ? -1 : 1, w = 2 + (i % 3 === 0 ? 1 : 0), top = 22 + hash(i, 2) * 14, base = bx + s * o * (17 - Math.abs(i - 8) * 1.4) * 1.5; for (let y = top; y < 137; y++) { const k = (137 - y) / 115, x = base + s * o * Math.sin(k * 1.9) * (20 - Math.abs(i - 8)) + Math.sin(t * 0.9 + i + k * 2) * k * 1.4; const nd = Math.floor(y + i * 5) % 13 === 0; R(g, x, y, w, 1, nd ? K[3] : K[i % 3 === 0 ? 2 : 1]); R(g, x, y, 1, 1, nd ? '#c8f0c0' : i % 3 === 0 ? K[3] : K[2]); if (nd && y < 110) for (let q = 1; q < 7; q++) R(g, x + (i % 2 ? q : -q), y - 2 + q * 0.7, 2, 1, q < 4 ? K[2] : K[3]); } }
        if (u < 0.35) { const b = 1 - u / 0.35; ward(g, 220, 84, 21, ['#e8ffe8', '#c0ffd8', '#60e0a0'], t, b); }
        if (o > 0.7 && !After201.on('j5')) for (let i = 0; i < 4; i++) { const y = 60 + i * 13 + Math.sin(t * 1.6 + i) * 2, x = 201 + (i * 17) % 38; R(g, x, y, 1, 6, '#e8f8ff'); R(g, x - 1, y - 1, 3, 1, '#e8b848'); } spill(g, 220, 137, 172, 26, 50, ['#5c8cc0', '#2c5074'], o * 0.9); } };

    // —— 摘星台深層：石階最上面被星雲蓋住，散開後看到渾天儀 ——
    FAR.x2b = { name: '摘星台・天河棧道', to: 'x3', f: [286, 28],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('x2b', (s) => { paint(s, 252, 41, 320, 62, (x, y) => { const h = 43 + Math.max(0, 262 - x) * 0.9; return y >= h + 4 ? (y < 60 - (x - 252) * 0.16 ? ramp(['#6a5c98', '#483c74', '#2e2654'], (y - 44) / 16 + hash(x >> 1, y >> 1) * 0.3, x, y) : null) : y >= h ? (y < h + 1 ? '#ffffff' : (x % 7) ? '#c8bcec' : '#9488c0') : null; }); for (let x = 264; x < 320; x += 6) { R(s, x, 38, 2, 5, '#ece4ff'); } R(s, 264, 38, 56, 1, '#ffffff'); R(s, 278, 36, 20, 4, '#8a6428'); R(s, 278, 36, 20, 1, '#f0cc70'); R(s, 281, 34, 3, 2, '#c89040'); R(s, 292, 34, 3, 2, '#c89040'); }), 0, 0);
        paint(v, 262, 0, 314, 42, (x, y) => { const d = Math.hypot(x - 288, y - 19); return d < 26 && bay(x, y) < (1 - d / 26) * 0.55 ? '#5c4c9c' : null; }); orrery(v, 288, 19, 16, t); g.drawImage(v.canvas, 0, 0);
        if (o > 0.5) for (let x = 200; x < 262; x += 3) if (Math.sin(x * 0.3 - t * 4) > 0.3) R(g, x, 90 - (x - 200) * 0.45 - 13, 1, 1, '#ffe8a0');
        mist(g, 208, 0, 320, 88, 282, 32, 62, 46, ['#e8dcff', '#a894e8', '#6c58b8', '#40348a'], t, o, null, 1.05);
        const S = [[238, 40], [252, 24], [268, 34], [280, 16], [296, 26], [308, 12], [300, 46], [276, 52]], b = 1 - seg(u, 0, 0.45); if (b > 0) { for (let i = 0; i < S.length; i++) { const A = S[i], B = S[(i + 1) % S.length], m = 24; for (let j = 0; j < m; j++) if (hash(i, j) < b) R(g, A[0] + (B[0] - A[0]) * j / m, A[1] + (B[1] - A[1]) * j / m, 1, 1, '#fff0c0'); const p = Math.sin(t * 3 + i) > 0 ? 2 : 1; R(g, A[0] - p, A[1], p * 2 + 1, 1, '#ffffff'); R(g, A[0], A[1] - p, 1, p * 2 + 1, '#ffffff'); } } } };

    // —— 摘星台底層：天上落下來的星瀑，分開後遠處浮著斷岸和渾天儀 ——
    FAR.x4b = { name: '摘星台底層', to: 'x5', f: [150, 72],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('x4b', (s) => { const isl = (cx, y, w, h) => paint(s, cx - w, y, cx + w, y + h + 3, (x, yy) => { const d = Math.abs(x + 0.5 - cx) / w; if (yy < y + 2) return yy === y ? '#ffffff' : '#c0b4e4'; return yy < y + 2 + h * (1 - Math.pow(d, 1.5)) - hash(x >> 1, 4) * 3 ? ramp(['#6c60a4', '#4a4080', '#2e285c'], (yy - y) / h + (x > cx ? 0.2 : 0), x, yy) : null; }); isl(150, 88, 34, 20); Lair201.x5far(s, FAR._); isl(198, 66, 11, 11); isl(208, 90, 7, 7); for (let x = 118; x < 182; x += 6) R(s, x, 84, 2, 4, '#e8e0ff'); R(s, 118, 84, 65, 1, '#ffffff'); for (const x of [122, 176]) { R(s, x, 80, 4, 4, '#d8d0f4'); R(s, x + 1, 81, 2, 2, '#ffe8a0'); } }), 0, 0);
        paint(v, 116, 32, 184, 88, (x, y) => { const d = Math.hypot(x - 150, y - 62); return d < 32 && bay(x, y) < (1 - d / 32) * 0.55 ? '#40409c' : null; }); orrery(v, 150, 62, 19, t);
        Lair201.x5farLive(v, t, o, FAR._); for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; if (q < 0.5) for (let j = 0; j < 7; j++) R(v, 205 - q * 60 - i * 34 + j * 2, 34 + q * 44 - j * 2, 2, 1, j < 2 ? '#ffffff' : j < 4 ? '#ffe8a0' : '#6c78c8'); }
        if (o > 0) g.drawImage(v.canvas, 0, 0); const gw = o * 72;
        if (o < 1) paint(g, 84, 0, 216, 118, (x, y) => { const c = x + 0.5 - 150, d = Math.abs(c), w = 58 + Math.sin(y * 0.09) * 3 + y * 0.05; if (d > w || d < gw + Math.sin(y * 0.14 - t * 3) * 2 * (o > 0 ? 1 : 0)) return null; const e = (w - d) / 14, n = Math.sin(x * 0.5) + Math.sin(x * 0.23 + 1) + Math.sin(x * 0.9 + y * 0.07 - t * 4) * 0.7; if (bay(x, y) > e * 1.1 * (1 - o * 0.6)) return null; if (hash(x, Math.floor(y / 3 - t * 9)) > 0.965) return '#ffffff'; return ramp(['#dcecff', '#9cbcf8', '#6080dc', '#3c50a8', '#263478'], 0.6 - n * 0.2, x, y); });
        // 星光落進水裡：腳下一團散開的光霧、水面上的碎光和往外推的水紋，打開以後跟著往兩邊退
        if (o < 1) {
          const k0 = 1 - o * 0.7, wet = (x, y) => { const [r, , b] = px('x4b', x, y); return b > 92 && b - r > 46; };
          paint(g, 80, 102, 220, 121, (x, y) => { const d = Math.abs(x + 0.5 - 150), q = (y - 102) / 19, w = 58 + q * 8 + Math.sin(x * 0.5 + Math.floor(t * 5)) * 2; if (d > w || d < gw - 2) return null; const m = Math.pow(q, 1.3) * Math.min(1, (w - d) / 9) * k0; return bay(x, y) < m * 1.05 ? (bay(x + 1, y + 2) < m * 0.7 ? '#eaf2ff' : '#9cbcf8') : null; });
          for (let y = 119; y < 150; y++) { const k = (y - 119) / 31; for (let i = 0; i < 12; i++) { const s = hash(i, y) * 2 - 1, X = Math.round(150 + s * (62 + k * 16)), L = 2 + Math.floor(hash(y, i) * 8 * (1 - k * 0.4)); if (Math.abs(X - 150) < gw || hash(y * 3 + i, Math.floor(t * 4 + hash(i, 9) * 4)) > (0.72 - k * 0.6) * k0 || !wet(X, y) || !wet(X + L - 1, y)) continue; R(g, X, y, L, 1, k < 0.3 && i % 3 === 0 ? '#ffffff' : k < 0.65 ? '#9cbcf8' : '#6080dc'); } }
          for (let j = 0; j < 3; j++) { const q = (t * 0.32 + j / 3) % 1, a = 60 + q * 46, h = 4 + q * 14; for (let i = 0; i < 70; i++) { const n = i / 70 * Math.PI, X = Math.round(150 + Math.cos(n) * a), Y = Math.round(119 + Math.sin(n) * h); if (Math.abs(X - 150) > gw && hash(i, j) > q && wet(X, Y)) R(g, X, Y, 2, 1, q < 0.5 ? '#cfe0ff' : '#6080dc'); } }
        }
        for (let i = 0; i < 26; i++) { const q = (t * 0.8 + hash(i, 4)) % 1, X = 150 + (hash(i, 1) - 0.5) * 130; if (o < 0.9 && Math.abs(X - 150) > gw - 2) R(g, X, 118 - Math.sin(q * 3) * 8, q < 0.5 ? 2 : 1, 1, i % 2 ? '#ffffff' : '#9cbcf8'); }
        if (o > 0.4) for (let y = 118; y < 149; y++) { const w = 4 + (y - 118) * 0.5 + Math.sin(y * 1.1 + t * 2) * 3; if ((y + Math.floor(t * 3)) % 3) R(g, 150 - w / 2, y, w, 1, '#7484cc'); if (hash(y, Math.floor(t * 4)) > 0.45) R(g, 148 + Math.sin(y * 2 + t * 3) * 2, y, 4, 1, '#e8cc80'); } } };

    // —— 虎牢古關底層：血色陣旗和戰霧，散掉後看到中軍帳和大鼓 ——
    FAR.h4b = { name: '虎牢古關底層', to: 'h5', f: [201, 98],
      sky(x, y) { if (y > 128 || x < 166 || x > 230) return false; if (!Explore.h4bSilo) px('h4b', 0, 0); const M = Explore.h4bSilo; return !(M && M[y * 320 + x]); },   // v246：糧倉的形狀由 art-07 畫的時候記下來（原本看顏色猜，積了雪會猜錯）
      draw(g, t, u) { const o = ease(u), v = buf(), A = FAR.h4b.sky; v.drawImage(once('h4b', (s) => Lair201.h5far(s, FAR._)), 0, 0); Lair201.h5farLive(v, t, FAR._);
        if (o < 1) { const d = v.getImageData(160, 60, 80, 70), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 80, y = Math.floor(i / 320); if (bay(x, y) > cl((x - 6) / 20) + o * 1.2) { q[i + 3] = 0; continue; } if (bay(x, y) > o) { q[i] = 92; q[i + 1] = 24; q[i + 2] = 20; } } v.putImageData(d, 160, 60); }
        clipTo(g, v.canvas, A, 164, 60, 238, 128); mist(g, 156, 50, 246, 128, 203, 94, 38, 40, ['#ffb070', '#d84c30', '#8c2020', '#4c1018'], t, o, (x, y) => A(x, y) || y < 86, 0.95);
        const k = seg(u, 0.05, 0.6); if (k < 1) for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, x = 201 + s * (i % 2 ? 7 : 20), dy = k * k * 60, X1 = x + s * -13 * (1 - k * 1.6); for (let j = 0; j < 62; j++) { const q = j / 62, X = x + (X1 - x) * q, Y = 128 - j + dy; if (Y < 128) R(g, X, Y, j > 58 ? 1 : 2, 1, j > 55 ? '#f0f4ff' : j > 52 ? '#d83028' : j % 9 === 0 ? '#f0c860' : '#7a4a28'); } }
        if (u < 0.3) ward(g, 201, 92, 20, ['#fff0c0', '#ff7040', '#ffb060'], t, 1 - u / 0.3); } };

    // —— 流霞仙島深層：瀑布像簾子往兩邊分開，裡面是瑤池 ——
    //   整道瀑布從崖口到潭邊都在這裡一次畫完（BG43.fallsLive，跟背景同一組參數）；鎖著的時候是完整的一道水，封印浮在水前面
    //   打開：水從封印的地方裂開一道縫，往上、往兩邊撥開，原本的水擠到兩旁繼續往下流
    FAR.w2b = { name: '流霞仙島・飛霞瀑', to: 'w3', f: [160, 92],
      draw(g, t, u) { const B = window.BG43, [x, w, y0, y1, pal, seed, lip] = B.W2B, o = ease(seg(u, 0.1, 1)), r = 23 * o, top = 88 - 44 * o;
        const half = (y) => { const q = y - top; return o <= 0 || q <= 0 ? 0 : Math.max(0, (q < r ? Math.sqrt(r * r - (r - q) * (r - q)) : r) + Math.sin(y * 0.2 - t * 4) * Math.min(1, r / 8)); };
        if (o > 0) { const v = buf(); v.drawImage(mini('w3', 108, 12, 104, 142, 0.66, 125, 44), 0, 0); ell(v, 173, 62, 5, 5, '#fff4d8'); ell(v, 175, 63, 1.2, 1.2, '#e0d0b0');
          for (let i = 0; i < 6; i++) R(v, 138 + (i * 13) % 44, 124 + (i % 4) * 3, i % 2 ? 1 : 2, 1, Math.sin(t * 2 + i) > 0 ? '#c4c8ff' : '#6c68b8');
          clipTo(g, v.canvas, (X, Y) => Math.abs(X + 0.5 - 160) < half(Y) + 0.5, 134, 44, 186, 139); }
        B.fallsLive(g, t, x, w, y0, y1, pal, seed, { lip, sp: 66, drops: 16, cx: 160, part: o > 0 ? half : null });
        if (u < 0.4) { const b = 1 - u / 0.4, a0 = g.globalAlpha; try { g.globalAlpha = a0 * 0.5 * b; ell(g, 160.5, 90.5, 22.5, 22.5, '#5a1c4c'); g.globalAlpha = a0 * 0.34 * b; ell(g, 160.5, 90.5, 17.5, 17.5, '#3c1038'); } finally { g.globalAlpha = a0; } ward(g, 160, 90, 22, ['#ffe08c', '#fff6dc', '#ffc850'], t, b); }   // 封印底下的水看得到，只是暗一點
        Live174.inFront(g, 'w2b', Explore.w2bfront);
        // 水打在石頭上、沖進潭裡濺起來的水花
        for (const [X, Y] of [[133, 67], [131, 112], [187, 52], [187, 94]]) for (let i = 0; i < 5; i++) { const q = (t * 1.5 + hash(i, X)) % 1, s = (hash(i, Y) - 0.5) * 2; if (q < 0.85) R(g, X + s * (2 + q * 6), Y - Math.sin(q * 3) * 5, 1, 1, i % 2 ? '#ffffff' : '#ffdcd0'); }
        for (let i = 0; i < 26; i++) { const q = (t * 0.9 + hash(i, 3)) % 1, s = hash(i, 1) * 2 - 1; R(g, 160 + s * (30 + q * 9), 138 - Math.sin(q * 3) * (5 + 5 * hash(i, 5)), q < 0.5 ? 2 : 1, 1, i % 2 ? '#ffffff' : '#ffdcd0'); } spill(g, 160, 150, 176, 30, 54, ['#b088d8', '#6c4c88'], o); } };

    // —— 流霞仙島底層：雲海和金光蓋住天頂，散開後看到天宮 ——
    FAR.w4b = { name: '流霞仙島底層', to: 'w5', f: [160, 39],
      sky(x, y) { if (y < 44) return true; if (y > 65 || FAR.w4b.near(x, y)) return false; const [r, gg, b] = px('w4b', x, y); return b > 150 && r > 110 && gg > 125; },
      near(x, y) { const d = FAR.w4b.nd || (px('w4b', 0, 0), FAR.w4b.nd = Explore.w4bfront.getContext('2d').getImageData(0, 0, 320, 180).data); return d[(y * 320 + x) * 4 + 3] > 200; },   // 擋在天宮前面的瓊花樹（art-07 畫 w4b 的時候記下來的）
      draw(g, t, u) { const o = ease(u), v = buf(), A = FAR.w4b.sky; v.drawImage(once('w4b', (s) => { const col = (x, y, h) => { R(s, x, y, 2, h, '#c84838'); R(s, x, y, 1, h, '#f08870'); };
        for (const cx of [122, 198]) { R(s, cx - 10, 36, 20, 12, '#a83c34'); for (let i = 0; i < 4; i++) R(s, cx - 8 + i * 4, 39, 3, 6, '#ffe8a0'); roof(s, cx, 29, 14, 7, '#c08828', '#e8b848', '#fff0a8'); }
        R(s, 138, 28, 44, 22, '#a83c34'); for (const x of [138, 146, 172, 180]) col(x, 27, 23); R(s, 151, 31, 18, 19, '#fff4c8'); R(s, 153, 33, 14, 17, '#ffffff'); for (const x of [141, 175]) for (let j = 0; j < 3; j++) R(s, x, 32 + j * 4, 4, 3, '#ffe8a0'); roof(s, 160, 18, 31, 10, '#c08828', '#e8b848', '#fff0a8'); R(s, 147, 12, 26, 6, '#8c2c2c'); R(s, 154, 13, 12, 4, '#203464'); R(s, 156, 14, 8, 2, '#ffe08c'); roof(s, 160, 3, 21, 9, '#d09830', '#f4c858', '#fff8c0');
        }), 0, 9);
        paint(v, 96, 50, 226, 70, (x, y) => { const h = 55 + Math.sin(x * 0.17 + t * 0.4) * 2 + Math.sin(x * 0.41) * 1.5; return y >= h && y < h + 12 - Math.pow(Math.abs(x - 160) / 64, 2) * 12 ? (y < h + 1.5 ? '#ffffff' : bay(x, y) < 0.6 ? '#ffe8dc' : '#f0ccd4') : null; });
        if (o < 1) { const d = v.getImageData(90, 0, 140, 66), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 140, y = Math.floor(i / 560); if (bay(x, y) > o) { q[i] = 214; q[i + 1] = 200; q[i + 2] = 226; } } v.putImageData(d, 90, 0); }
        clipTo(g, v.canvas, A, 90, 0, 230, 66); mist(g, 74, 0, 246, 66, 160, 28, 82, 42, ['#ffffff', '#fff0dc', '#e8d8ec', '#c0c4ec'], t, o, A, 1.15);
        if (o > 0) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.34; for (let j = 12; j < 60; j++) { const X = Math.round(160 + Math.sin(a) * j * 1.6), Y = Math.round(50 + Math.cos(a) * j * 0.3); void Y; if (A(X, 50 + (j >> 2)) && bay(X, j) < 0.3 * o) R(g, X, 50 + (j >> 2), 1, 1, '#ffe8a0'); } }
        if (u < 0.4) ward(g, 160, 32, 23, ['#c08828', '#e8a828', '#ffd870'], t, 1 - u / 0.4); } };

    // —— 歸墟海眼底層：一隻閉著的巨大海眼，睜開後是眼底深淵 ——
    FAR.gx4b = { name: '歸墟海眼底層', to: 'gx5', f: [126, 78],
      draw(g, t, u) { const o = ease(u), v = buf(), cx = 126, cy = 78, W = 50; v.drawImage(mini('gx5', 38, 4, 140, 94, 0.74, 74, 44), 0, 0);
        for (let i = 0; i < 40; i++) { const q = 1 - ((t * 0.14 + hash(i, 1)) % 1), a = hash(i, 2) * 6.28 + (1 - q) * 5 + t * 0.4; R(v, cx + 1 + Math.cos(a) * 44 * q, cy + Math.sin(a) * 25 * q, 1, 1, i % 3 ? '#80d8f8' : '#ffffff'); }
        const arcY = (x, k) => { const d = Math.abs(x + 0.5 - cx) / W; return d < 1 ? Math.pow(1 - d * d, 0.8) * k : 0; }, lo = (x) => cy + arcY(x, 17), up = (x) => lo(x) + (cy - arcY(x, 27) - lo(x)) * o;   // lo：下眼線，不動；up：上眼皮的邊，往上掀
        clipTo(g, v.canvas, (x, y) => y + 0.5 > up(x) && y + 0.5 < lo(x) && Math.abs(x + 0.5 - cx) < W, 74, 46, 178, 100);
        paint(g, 66, 38, 188, 104, (x, y) => { const d = Math.abs(x + 0.5 - cx) / W, Y = y + 0.5; if (d >= 1.12) return null; const top = cy - arcY(x, 33) - 3 * cl(1 - d) - 1, L = lo(x), U = up(x); if (Y > U && Y < L && d < 1) return null;
          if (Y >= L && Y < L + 5 * Math.sqrt(cl(1 - d))) return Y < L + 1.3 ? '#4c9cb4' : ramp(['#24566a', '#143a4c'], (Y - L) / 5, x, y);
          if (Y < top || Y > U || d >= 1) return null; if (U - Y < 1.6) return o > 0.03 ? '#a0f0ff' : Math.sin(t * 1.4) > 0 ? '#58b8d4' : '#3888a4';
          const f = (Y - top) / Math.max(1, U - top), crease = Math.abs(f - 0.2 - d * d * 0.1) < 0.035 || Math.abs(f - 0.34 - d * d * 0.08) < 0.02, crack = Math.abs(((x * 0.9 + Math.sin(y * 0.5) * 3) % 17) - 8) < 0.6 && hash(x >> 2, y >> 3) > 0.45; if (Y < top + 1.3) return '#5c9cb0'; if (crease) return '#0a2230'; if (crack) return '#123444'; return ramp(['#3c7488', '#2a5a6c', '#1c4454', '#12303e'], 0.12 + f * 0.75 + (hash(x >> 1, y >> 1) - 0.5) * 0.3, x, y); });
        for (let i = 0; i < 15; i++) { const x = cx + (i - 7) * 6.3, l = 8 - Math.abs(i - 7) * 0.45, y = up(x), dn = o < 0.5 ? 1 : -1; for (let j = 0; j < l; j++) R(g, x + (i - 7) * j * 0.13 + Math.sin(t * 1.5 + i + j * 0.4) * 0.6, y + dn * j, 1, 1, j < 3 ? '#8cd8ec' : '#3c88a0'); }
        if (o < 0.05) for (let i = 0; i < 5; i++) { const q = (t * 0.22 + i / 5) % 1; R(g, cx - 40 + i * 20 + Math.sin(q * 9) * 2, 92 - q * 50, 2, 2, q > 0.8 ? '#2c6478' : '#80c8dc'); }
        if (o > 0.5) paint(g, 66, 38, 188, 120, (x, y) => { const d = Math.hypot((x - cx) / 60, (y - cy) / 40); return d > 0.86 && d < 1.05 && bay(x, y) < (1.05 - d) * 2 * o * 0.6 ? '#2c7ca0' : null; }); } };

    // —— 鏡淵深層：戲台的紅幕遮住大鏡子，拉開後鏡子裡是千悔之間 ——
    FAR.jy2b = { name: '鏡淵・回影戲台', to: 'jy3', f: [160, 68],
      in(x, y) { if (Math.hypot(x + 0.5 - 159.5, y + 0.5 - 68) > 32.5) return false; const [r, gg, b] = px('jy2b', x, y); return b > 74 || r + gg > 150 || y < 60 && Math.abs(x - 160) > 18; },
      draw(g, t, u) { const o = ease(seg(u, 0.1, 1)), I = FAR.jy2b.in, v = buf(); v.drawImage(mini('jy3', 92, 16, 136, 136, 0.49, 126, 34), 0, 0); for (let i = 0; i < 5; i++) { const a = t * 0.4 + i * 1.26, X = 159 + Math.cos(a) * 28, Y = 68 + Math.sin(a) * 27; R(v, X - 1, Y - 2, 3, 4, '#a8a0e8'); R(v, X, Y - 1, 1, 2, '#ffffff'); }
        clipTo(g, v.canvas, I, 126, 34, 194, 102); const gw = o * 36;
        paint(g, 124, 32, 196, 102, (x, y) => { if (!I(x, y)) return null; const c = x + 0.5 - 159.5, d = Math.abs(c), swag = (1 - (y - 34) / 70) * 6 * o, e = gw - swag; if (d < e) return null; const k = o > 0 ? (d - e) / Math.max(6, 34 - e) * 34 : d, n = Math.sin(k * 0.95 + Math.sin(y * 0.05 + t) * 0.5); if (y > 40 && y < 43) return '#e8b848'; if (d < e + 1 && o > 0) return '#f0c860'; return n > 0.55 ? '#d84058' : n > -0.3 ? '#a82440' : n > -0.8 ? '#741830' : '#48101f'; });
        const b = 1 - seg(u, 0, 0.3); if (b > 0) { const h = Math.round(24 * b); paint(g, 154, 44, 166, 44 + h, (x, y) => (x === 154 || x === 165 || y === 44 || y === 67 ? '#7c5cc0' : ((x === 159 || x === 160) && y > 47 && y < 64) || ((y === 50 || y === 56 || y === 62) && x > 156 && x < 163) ? '#5020a0' : '#e0d4f8')); if (b < 1) for (let x = 154; x < 166; x++) R(g, x, 43 + h, 1, 2, x % 2 ? '#c090ff' : '#ffffff'); ring(g, 159.5, 68, 30, Math.sin(t * 2.4) > 0 ? '#c090ff' : '#8c5ce0', b, 1, I); }
        if (o > 0) paint(g, 100, 28, 220, 118, (x, y) => { const d = Math.hypot(x - 159.5, y - 68); return d > 36 && d < 52 && bay(x, y) < (1 - (d - 36) / 16) * 0.35 * o ? '#8c78d8' : null; }); } };

    // —— 鏡淵底層：林子盡頭像一張還沒畫的白紙，墨暈開才看到一圈墨和幾筆遠山 ——
    FAR.jy4b = { name: '鏡淵底層', to: 'jy5', f: [160, 84],
      in(x, y) { const d = Math.hypot((x + 0.5 - 160) / 48, (y - 86) / 36); if (y > 114 || d > 1) return false; if (d + (bay(x, y) - 0.5) * 0.34 > 0.9) return false; return !FAR.jy4b.near(x, y); },
      near(x, y) { const n = FAR.jy4b.nd || (px('jy4b', 0, 0), FAR.jy4b.nd = Explore.jy4bfront.getContext('2d').getImageData(0, 0, 320, 180).data); return n[(y * 320 + x) * 4 + 3] > 200; },   // 站在前面的那四棵樹（art-07 畫 jy4b 的時候記下來的）
      draw(g, t, u) { const o = ease(u) * 1.25, I = FAR.jy4b.in, v = buf(); v.drawImage(mini('jy5', 40, 10, 168, 114, 0.6, 110, 48), 0, 0);
        const bl = (x, y) => Math.hypot((x - 160) / 50, (y - 86) / 38) + Math.sin(Math.atan2(y - 86, x - 160) * 5 + 1) * 0.07 + Math.sin(Math.atan2(y - 86, x - 160) * 11 + t * 0.6) * 0.035 + (hash(x >> 1, y >> 1) - 0.5) * 0.05;
        paint(g, 110, 48, 210, 115, (x, y) => (I(x, y) ? (bay(x, y) < 0.12 ? '#dde2f0' : '#f4f6fc') : null)); if (o > 0) clipTo(g, v.canvas, (x, y) => I(x, y) && bl(x, y) < o, 110, 48, 210, 115);
        paint(g, 108, 46, 212, 116, (x, y) => { if (!I(x, y)) return null; const d = bl(x, y) - o; if (o > 0 && o < 1.2 && d > -0.05 && d < 0.11) return d < 0.02 ? '#2c3040' : bay(x, y) < 0.7 - d * 5 ? '#70788c' : '#c0c4d0'; return null; });
        if (u < 0.35) { const b = 1 - u / 0.35; ward(g, 160, 84, 24, ['#7c8498', '#a0a8b8', '#c4c8d4'], t, b); const a = t * 0.8; for (let i = 0; i < 26; i++) R(g, 160 + Math.cos(a - i * 0.09) * 29, 84 + Math.sin(a - i * 0.09) * 27, i < 8 ? 2 : 1, i < 8 ? 2 : 1, i < 14 ? '#3c4254' : '#8c94a8'); } } };

    // —— 雲海天闕：廊外雷雲翻滾，散開後看到望更樓：沒有點燈的空樓，樓頂是空的木架 ——
    FAR.yq2b = { name: '雲海天闕・漏刻長廊', to: 'yq3', f: [195, 70],
      in(x, y) { return x > 165 && x < 224 && y > 24 && y < 134; },
      // 雷雲散開以後，那一格柱子中間換成安靜的夜空
      gap: () => once('yq2b_gap', (s) => { const B = window.BG43, r = exRand('far_yq2b'); B.ditherGrad(s, 20, 134, ['#0a0a24', '#1a1844', '#36306c', '#5c5096']); B.stars(s, r, 90, 96, '#e4dcff', '#fff0c8'); B.cloudSea(s, r, 126, 18, '#8c84c4', '#5a5290', '#322c5c'); s.clearRect(0, 0, 166, 180); s.clearRect(224, 0, 96, 180); s.clearRect(0, 0, 320, 25); s.clearRect(0, 134, 320, 46); }),
      draw(g, t, u) { const o = ease(u), I = FAR.yq2b.in, v = buf(); if (!After201.on('yq2b')) g.drawImage(FAR.yq2b.gap(), 0, 0); /* 雷閣舊主倒下以後背景自己就是夜空，不用再換 */ v.drawImage(once('yq2b', (s) => {
        paint(s, 166, 88, 224, 133, (x, y) => (y >= 94 + Math.pow(Math.abs(x - 194.5) / 26, 2) * 12 + hash(x >> 1, 1) * 2 ? ramp(['#6c5ca4', '#4c3f80', '#342c60'], (y - 92) / 34, x, y) : null));
        for (let y = 96; y < 133; y++) { const q = (y - 96) / 37, w = 5 + q * 15; R(s, 194.5 - w, y, Math.round(w * 2), 1, y % 4 === 0 ? '#8c80bc' : y % 4 === 1 ? '#f4eeff' : '#c4b8e4'); R(s, 194.5 - w, y - 2, 1, 3, '#ffffff'); R(s, 194.5 + w, y - 2, 1, 3, '#ffffff'); }
        R(s, 169, 92, 52, 4, '#c4b8e4'); R(s, 169, 92, 52, 1, '#ffffff');
        const post = (x, y0, y1, w) => { R(s, x, y0, w, y1 - y0, '#8c3834'); R(s, x, y0, 1, y1 - y0, '#d87060'); };
        R(s, 177, 74, 36, 18, '#1a1226'); R(s, 190, 77, 10, 15, '#0c0918'); R(s, 192, 79, 6, 5, '#8a7cbc'); R(s, 194, 79, 1, 5, '#241a3a'); R(s, 192, 89, 6, 3, '#5a4c80'); for (const x of [180, 184, 203, 207]) { R(s, x, 77, 3, 10, '#453a68'); R(s, x + 1, 77, 1, 10, '#241a34'); }
        for (const x of [176, 187, 201, 211]) post(x, 74, 92, 3); R(s, 176, 74, 38, 2, '#2c1420'); R(s, 176, 75, 38, 1, '#c09a4c'); roof(s, 194.5, 65, 25, 9, '#38487c', '#5c74ac', '#d0a850');
        R(s, 184, 54, 22, 1, '#1a1226'); for (const x of [183, 191, 197, 204]) post(x, 54, 65, 2); R(s, 181, 61, 28, 1, '#c08898'); R(s, 181, 64, 28, 1, '#7c4c5c'); for (let x = 181; x < 209; x += 3) R(s, x, 61, 1, 4, '#c08898'); roof(s, 194.5, 45, 19, 9, '#38487c', '#5c74ac', '#d0a850');
        R(s, 184, 43, 22, 1, '#d8b088'); R(s, 184, 44, 22, 2, '#74584c'); for (const x of [188, 200]) { R(s, x, 31, 2, 12, '#b08058'); R(s, x, 31, 1, 12, '#e8bc90'); } R(s, 186, 36, 18, 1, '#a87850');
        R(s, 183, 30, 24, 2, '#b08058'); R(s, 183, 29, 24, 1, '#f0c898'); R(s, 182, 28, 2, 2, '#f0c898'); R(s, 206, 28, 2, 2, '#f0c898'); R(s, 194, 31, 1, 5, '#ffe48c'); R(s, 195, 36, 2, 1, '#fff8d8'); R(s, 196, 37, 1, 2, '#fff8d8'); R(s, 194, 39, 2, 1, '#ffe48c'); R(s, 193, 38, 1, 1, '#ffe48c');
        }), 0, 0);
        if (o < 1) { const d = v.getImageData(160, 20, 70, 114), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 70, y = Math.floor(i / 280); if (bay(x, y) > o) { q[i] = 44; q[i + 1] = 36; q[i + 2] = 84; } } v.putImageData(d, 160, 20); }
        clipTo(g, v.canvas, I, 165, 25, 225, 134); mist(g, 98, 25, 292, 134, 195, 68, 78, 54, ['#b8b0e8', '#7468b8', '#443c80', '#241f50'], t, o, (x, y) => { if (I(x, y)) return true; if (x < 150 || Math.hypot(x - 276, y - 86) < 28 || Math.hypot(x - 252, y - 61) < 14) return false; const [r, gg, b] = px('yq2b', x, y); return b > r + 10 && b > gg + 20 && !(r > 150 && gg > 150); }, 1.15);
        if (u < 0.5) { const k = Math.floor(t * 2.2), on = hash(k, 1) > 0.35 && (t * 2.2) % 1 < 0.45; if (on) { let x = 176 + hash(k, 2) * 38; for (let y = 27; y < 124; y += 5) { const nx = x + (hash(k, y) - 0.5) * 13; for (let j = 0; j < 5; j++) { const X = Math.round(x + (nx - x) * j / 5); if (I(X, y + j)) { R(g, X, y + j, 2, 1, '#ffffff'); R(g, X + 2, y + j, 1, 1, '#a8b0ff'); } } x = nx; } } } if (u < 0.35) ward(g, 194.5, 66, 21, ['#fff0a8', '#ffe070', '#c8c0ff'], t, 1 - u / 0.35, I); } };
  })();
  const OPEN = 2.8, WALK = 1.5, WAIT = 0.35;   // 散開、走進去的秒數；通知按掉後停一下才開始
  const cache = {}, play = {}, walk = { cur: null };
  const now = () => performance.now() / 1000;
  const cv = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; };
  const st = () => (G.far180 && typeof G.far180 === 'object' ? G.far180 : (G.far180 = {}));
  // 這一層屬於哪一座祕境、下面那道鎖
  const areaOf = {};
  const lock = (id) => {
    const F = FAR[id], has = (a) => DUNGEONS[a] && (DUNGEONS[a].floors || []).some((f) => f && f.id === id);
    let a = areaOf[id]; if (!a || !has(a)) a = areaOf[id] = Object.keys(DUNGEONS).find(has);
    const L = a && KEY101.locks(a).find((x) => DUNGEONS[a].floors[x.fi].id === F.to);
    return L ? { area: a, layer: L.layer } : null;
  };
  const opened = (id) => { if (typeof G === 'undefined' || !G) return true; const L = lock(id); return !L || KEY101.has(L.area, L.layer); };
  // 「得到鑰匙」的通知按掉了、沒有別的東西蓋著，人就在這一層
  const ready = (id) => {
    const r = Explore.run, f = r && Explore.floorDef();
    if (!f || f.id !== id || !Path109.idleRun(r) || walk.cur) return false;
    return !Path109.busy && !Path109.q.some((x) => x.kind === 'key' || x.r === r) && !Fanfare.q.length && Path109.calm();   // v192：找到路的對話和通知也先說完
  };
  // 播到一半的那一次：換了一趟、或離開這一層兩秒以上，就當作沒播過（下次重播），不然回來時時間早就過了，直接變成打開
  const playing = (id) => { const P = play[id]; if (P && (P.r !== Explore.run || now() - P.at > 2)) delete play[id]; return play[id]; };
  // 打開的程度（still：劇情裡的背景，不推進動畫）
  const level = (id, still) => {
    if (!opened(id)) { delete play[id]; return 0; }
    if (!st()[id]) return 1;
    if (still) return 0;
    let P = playing(id);
    if (!P) { if (!ready(id)) return 0; P = play[id] = { t0: now() + WAIT, snd: 0, r: Explore.run }; }
    P.at = now();
    const k = (now() - P.t0) / OPEN;
    if (k > 0 && !P.snd) { P.snd = 1; Synth.sfx(HARD[id] || 'x_cloud'); }
    if (k < 1) return Math.max(0, k);
    delete st()[id]; delete play[id];
    Synth.sfx('ex_good');
    return 1;
  };
  const HARD = { q4: 'ex_door', g5: 'ex_door', f6b: 'ex_ice', y2b: 'ex_mech', y4b: 'ex_mech' };   // v209：石頭磨開、冰裂、機關轉動各用自己的聲音（原本都是碗盤摔破），其他是雲霧散開
  const draw = (g, id, t, still) => {
    const F = FAR[id]; if (!F) return;
    const u = level(id, still), C = cache[id] || (cache[id] = { g: null, u: -1, at: 0, ms: 0 });
    if (!C.g) C.g = cv();
    // 隔多久重畫一次：散開時盡量每一格都畫，平常一秒 12 次；畫得慢的（手機）照花掉的時間拉長
    const moving = u > 0 && u < 1, n0 = now(), gap = moving ? C.ms : Math.max(1 / 12, C.ms * 8);
    if (n0 - C.at >= gap || n0 < C.at || (!moving && C.u !== u)) { C.g.clearRect(0, 0, 320, 180); C.g.save(); try { F.draw(C.g, t, u); } finally { C.g.restore(); } C.ms = C.u < 0 ? 0 : C.ms * 0.7 + (now() - n0) * 0.3; C.at = n0; C.u = u; }
    g.drawImage(C.g.canvas, 0, 0);
  };
  // ———————————— 走進王房 ————————————
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], masks = [];
  const mask = (n) => { if (!masks[n]) { const g = cv(); g.fillStyle = '#000'; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] < n) g.fillRect(x, y, 1, 1); masks[n] = g.canvas; } return masks[n]; };
  let A = null, B = null;
  const put = (g, src, z, fx, fy) => { const w = 320 / z, h = 180 / z; g.drawImage(src, Math.max(0, Math.min(320 - w, fx - w / 2)), Math.max(0, Math.min(180 - h, fy - h / 2)), w, h, 0, 0, 320, 180); };
  const scene = (c, id, t) => { c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 320, 180); c.drawImage(Explore.bgFor(id).c, 0, 0); const d = Explore.deco[id]; if (d) d(c, t); };
  const drawWalk = (g, t) => {
    const W = walk.cur, F = FAR[W.id], q = Math.max(0, Math.min(1, (now() - W.t0) / W.dur));
    A = A || cv(); B = B || cv();
    W.inner = true; try { scene(A, W.id, t); } finally { W.inner = false; }
    const z = 1 + Math.min(1, q / 0.7) ** 2 * 2.6, k = Math.max(0, Math.min(1, (q - 0.32) / 0.4));
    g.imageSmoothingEnabled = false;
    put(g, A.canvas, z, F.f[0], F.f[1]);
    if (k > 0) {
      scene(B, F.to, t);
      if (k < 1) { B.globalCompositeOperation = 'destination-in'; B.drawImage(mask(Math.round(k * 16)), 0, 0); B.globalCompositeOperation = 'source-over'; }
      put(g, B.canvas, 1 + 0.2 * (1 - Math.max(0, (q - 0.32) / 0.68)) ** 2, 160, 100);
    }
  };
  const walking = () => !!(walk.cur && !walk.cur.inner && walk.cur.r === Explore.run);
  // go：鏡頭推完以後真的走進去
  const start = (r, id, go) => {
    const P = playing(id), wait = st()[id] ? OPEN + WAIT - (P ? now() - P.t0 : 0) : 0;   // 還在散開：等它散完
    if (st()[id] && !P) play[id] = { t0: now(), snd: 0, r, at: now() };
    const W = walk.cur = { r, id, t0: now() + Math.max(0, wait), dur: WALK * Entry87.rate() ** -1, inner: false };
    let el = null;
    const end = () => {
      if (walk.cur !== W) return;
      clearTimeout(W.timer); walk.cur = null; delete st()[id]; delete play[id];
      if (el) el.remove();
      window.removeEventListener('keydown', key, true);
      if (Explore.run !== r || r.over) return;
      const fi = r.fi; go();
      if (r.fi !== fi) Explore.fade = 0;   // 已經看到王房了，不再從黑畫面亮起來
    };
    const key = (e) => { e.preventDefault(); e.stopPropagation(); if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') end(); };
    el = document.createElement('div'); el.id = 'far180'; el.addEventListener('click', (e) => { e.stopPropagation(); end(); }); document.body.appendChild(el);
    window.addEventListener('keydown', key, true);
    Synth.sfx('floor');
    W.timer = setTimeout(end, (Math.max(0, wait) + W.dur) * 1000);
    W.end = end;
  };
  return { FAR, draw, drawWalk, walking, busy: () => !!walk.cur, start, opened, level, play,
    // 拿到鑰匙（battle-11 的 KEY101.give）：先記下來，等通知按掉再散開
    got(area, L) { const f = DUNGEONS[area].floors[L.fi - 1]; if (f && FAR[f.id]) st()[f.id] = 1; } };
})();
(function () {
  if (typeof Explore === 'undefined' || typeof KEY101 === 'undefined' || typeof document === 'undefined') return;
  for (const id of Object.keys(Far180.FAR)) {
    const prev = Explore.deco[id];
    Explore.deco[id] = (g, t, force) => {
      if (!force && Far180.walking()) return Far180.drawWalk(g, t);
      if (prev) prev(g, t, force);
      Far180.draw(g, id, t, !!force);
    };
  }
  const ds0 = Layers.below('Explore.descend', 'v180far', Explore);
  Layers.add('Explore.descend', 'v180far', function () {
    const r = Explore.run, self = this, args = arguments;
    if (Far180.busy()) return;
    const f = r && !r.battle && !r.encounter && !r.over ? Explore.floorDef() : null, F = f && Far180.FAR[f.id], to = F && r.area.floors[r.fi + 1];
    if (!F || !to || to.id !== F.to || r.wait52 || Game.phase !== 'explore' || !Entry87.live(r) || !Far180.opened(f.id) || !Explore.deeperState().ok) return ds0.apply(this, arguments);
    Far180.start(r, f.id, () => ds0.apply(self, args));
  }, Explore);
})();

;
// ===== [v191motion] 妖物、頭目、人物的細動作：關節變形補出中間的每一格 =====
// 用途：作者 2026-12-23「所有怪物、人物的動作再更加細緻，攻擊動作、待機動作、施展招式動作、日常動作等等，將其動畫化讓所有腳色都是栩栩如生的」。只動畫面，不改任何數值
// ============================================================
//  妖物（Move191）
//  ・原本一般妖物待機兩格，蓄力、出手、受傷各一格。現在照每種身形的關節（頭、尾、腳、翅膀、手、衣襬）
//    把格子圖彎過去，再上色描邊，所以描邊、明暗每一格都是重算的，不是把圖拉歪。
//    待機 24 格、蓄力 6 格、出手 9 格、受傷 6 格、倒下 6 格；頭目待機照舊用自己的循環，其他一樣
//  ・RIG：每種造型的關節。座標是 24×24 的設計格子（面向左）：
//      b: [軸 x, 軸 y, 尾端 x, 尾端 y, 粗細]；hd 頭、tl 尾、am 手、wl／wr 左右翅膀、lf 前腳、lb 後腳、cl 衣襬飄帶（波浪）
//      k：動法（beast 走獸、human 人形、float 飄浮……，見 idle／wind／atk）；ft 腳底高度
//  ・新造型沒寫 RIG 會用 _any（只有呼吸、蓄力、前衝），要更活就加一列
//  ・畫圖的地方在 art-04 的 MonArt.poseSprite（格號 200 起是這裡的動作格），挑哪一格在 Explore.enemySprite
//  ・正在畫哪一隻由 explore.js 的 draw／drawAdds 寫進 Move191.who，同一種妖物才不會全部一起動
// ============================================================
const Move191 = {
  N: { idle: 24, wind: 6, atk: 9, hurt: 6, die: 6 },
  D: { atk: 0.46, hurt: 0.36 },   // 出手、受傷各演幾秒
  CAST: { moontoad: 1.3 },   // v246：招式的畫面裡已經有舌頭、氣囊、月亮的首領。放招式的前幾秒都擺喉嚨鼓起來、張著嘴的樣子，伸舌頭留給普通攻擊
  who: null, st: new WeakMap(), sheets: {},
  RIG: {
    _any: { k: 'still', ft: 23 },
    angler: { k: 'fish', ft: 19, hd: [[13, 12, 3, 13, 5]], tl: [[17, 13, 25, 13, 4]], am: [[11, 9, 4, 6, 2.6]] },
    armill: { k: 'still', ft: 20, root: 1, am: [[12, 15, 12, 0, 9]] },
    goat245: { k: 'beast', ft: 23.5, hd: [[13, 15, 5, 7, 7.6]], tl: [[21, 12, 24, 10.6, 2]], lf: [[12, 17.4, 11, 24, 2.2]], lb: [[19, 17.4, 19, 24, 2.4]] },   // v245
    lampdoll245: { k: 'human', ft: 23.5, hd: [[13, 11.8, 13, 3, 5]], cl: [[13.6, 16, 13.6, 23, 4.8]] },
    bat: { k: 'bird', ft: 20, wl: [[10, 10, -2, 7, 6]], wr: [[14, 10, 26, 7, 6]] },
    bird: { k: 'bird', ft: 21, wl: [[9, 10, -3, 4, 5]], wr: [[15, 10, 27, 4, 5]], hd: [[12, 10, 12, 3, 4]] },
    crane: { k: 'bird', ft: 20, wr: [[14, 14, 21, -1, 5]], hd: [[9, 13, 0, 7, 2.6]], tl: [[19, 15, 27, 17, 3]] },
    crow: { k: 'bird', ft: 21, wr: [[13, 11, 21, -2, 5]], hd: [[9, 11, 1, 8, 3.4]], tl: [[18, 13, 26, 14, 3]] },
    moth: { k: 'bird', ft: 23, wl: [[10, 9, -1, 6, 5]], wr: [[14, 9, 25, 6, 5]], cl: [[12, 16, 12, 24, 5]] },
    bug: { k: 'crawl', ft: 23, hd: [[9, 16, 0, 14, 4]], lf: [[6, 19, 5, 23, 1.8], [12, 19, 12, 23, 1.8]], lb: [[9, 19, 9, 23, 1.6], [18, 19, 18, 23, 1.8]] },
    crab: { k: 'crawl', ft: 23, am: [[7, 13, 0, 7, 3.4]], tl: [[18, 12, 25, 10, 2.8]], hd: [[12, 13, 12, 8, 3]], lf: [[5, 17, 2, 23, 1.6], [9, 18, 8, 23, 1.4]], lb: [[17, 18, 18, 23, 1.4], [21, 17, 23, 23, 1.6]] },
    spider: { k: 'crawl', ft: 23, hd: [[10, 14, 5, 14, 3]], tl: [[13, 13, 22, 11, 5]], lf: [[7, 12, 1, 22, 1.8], [9, 14, 7, 22, 1.4]], lb: [[17, 14, 18, 22, 1.4], [21, 12, 26, 22, 1.8]] },
    scorpion: { k: 'crawl', ft: 23, tl: [[20, 17, 9, 4, 4.6]], am: [[7, 14, -1, 11, 2.8], [7, 18, -1, 17, 2.4]], lf: [[9, 19, 8, 23, 1.4]], lb: [[17, 19, 18, 23, 1.6]] },
    carp: { k: 'fish', ft: 23, hd: [[12, 13, 2, 14, 4]], tl: [[16, 13, 25, 11, 4.4]] },
    eel: { k: 'snake', ft: 22, root: 1, hd: [[18, 19, 2, 9, 5]] },
    clam: { k: 'still', ft: 22, root: 1, hd: [[20, 17, 5, 9, 6]] },
    clockturtle: { k: 'beast', ft: 23, slow: 1, hd: [[9, 17.4, 0, 15.4, 5.4]], cl: [[13, 12, 12, 2, 3.4]], lf: [[7, 20, 6, 23.5, 2]], lb: [[17, 20, 18, 23.5, 2]] },
    cloud: { k: 'float', ft: 23, cl: [[12, 16, 12, 24, 5]], tl: [[17, 9, 22, 7, 3]] },
    dog: { k: 'beast', ft: 23.5, hd: [[9, 12, 0, 11, 4.4]], tl: [[18, 12, 24, 7, 2.2]], lf: [[7, 16, 6, 24, 1.8]], lb: [[19, 16, 20, 24, 2]] },
    fox: { k: 'beast', ft: 23.5, hd: [[9, 12, 0, 11, 4.4]], tl: [[17, 13, 23, 0, 3.8]], lf: [[8, 17, 7, 24, 1.8]], lb: [[18, 17, 18, 24, 2]] },
    horse: { k: 'beast', ft: 23.5, hd: [[10, 12, 2, 3, 4.6]], tl: [[20, 11, 25, 17, 2.6]], lf: [[7, 15, 6, 24, 1.7]], lb: [[20, 15, 21, 24, 1.9]] },
    lizard: { k: 'beast', ft: 23, hd: [[8, 15, 0, 15, 3]], tl: [[17, 15, 24, 8, 2.8]], lf: [[7, 18, 6, 23, 1.7]], lb: [[17, 18, 18, 23, 1.8]] },
    cograt: { k: 'beast', ft: 23.5, quick: 1, hd: [[11.6, 15.6, 2, 15.6, 6.6]], tl: [[19.6, 17, 24, 6, 3]] },   // v246：輪子不轉腳
    mechbird: { k: 'bird', ft: 21, wr: [[13, 11.6, 18, -2, 5.6]], tl: [[17, 14, 24.6, 15.4, 3.4]] },
    rat: { k: 'beast', ft: 23.5, quick: 1, hd: [[10, 16, 1, 17, 3.6]], tl: [[18, 18, 23, 9, 2.4]], lf: [[9, 20, 9, 23.5, 1.6]], lb: [[18, 20, 18, 23.5, 1.7]] },
    rabbit: { k: 'beast', ft: 23.5, quick: 1, cl: [[13, 7, 13, -1, 3]], am: [[10, 9, 7, 16, 2]], hd: [[13, 11, 8, 9, 4]] },
    tanuki: { k: 'human', ft: 23.5, hd: [[12, 10, 12, 4, 4]], tl: [[16, 18, 24, 15, 3.6]], am: [[9, 11, 7, 15, 2]] },
    drum: { k: 'still', ft: 22, root: 1, am: [[8, 9, 1, 8, 3]], cl: [[8, 5, 8, 0, 3]] },
    ghost: { k: 'float', ft: 23, hd: [[12, 9, 11, 4, 3.4]], am: [[11, 11, 3, 12, 2.4]], cl: [[12, 15, 12, 25, 4.6], [15, 12, 23, 9, 2.6]], tl: [[14, 5, 17, 14, 2.6]] },
    mask: { k: 'float', ft: 23, hd: [[12, 9, 12, 4, 3.4]], am: [[9, 11, 3, 13, 2]], cl: [[12, 15, 15, 24, 3.6], [15, 5, 17, 12, 2]], tl: [[15, 10, 23, 17, 2.2]] },
    jelly: { k: 'jelly', ft: 23, cl: [[12, 10, 12, 25, 6]] },
    shard: { k: 'float', ft: 23, cl: [[12, 15, 13, 25, 3]], am: [[9, 8, 1, 3, 3]], tl: [[15, 8, 23, 2, 3]] },
    swordwisp: { k: 'float', ft: 23, hd: [[15, 7.4, 20, -1, 3.6]] },   // v246：只有魂火會飄，劍身是硬的
    wisp: { k: 'flame', ft: 22, cl: [[12, 20, 12, -1, 8]] },
    golem: { k: 'heavy', ft: 23, hd: [[10, 9, 8, 4, 3]], am: [[7, 10, 3, 21, 3.6]], tl: [[18, 10, 21, 18, 3]] },
    wood_golem: { k: 'heavy', ft: 23.5, hd: [[12, 8, 12, 2, 3.4]], am: [[8, 10, 3, 17, 2.8]], tl: [[17, 9, 23, 4, 3]] },
    plant: { k: 'tree', ft: 22, root: 1, hd: [[12, 16, 12, -1, 12]], am: [[8, 14, 1, 16, 3]] },
    skeleton: { k: 'human', ft: 23.5, hd: [[13, 9, 12, 3, 3.6]], am: [[9, 11, 5, 13, 2.2]], cl: [[16, 11, 20, 21, 3]] },
    soldier: { k: 'human', ft: 23.5, hd: [[13, 9, 13, 3, 3.6]], am: [[9, 11, 6, 13, 2.2]], cl: [[17, 13, 19, 22, 2.6]] },
    wood_soldier: { k: 'human', ft: 23.5, hd: [[12, 9, 12, 3, 3.6]], am: [[8, 11, 6, 13, 2.2]], tl: [[16, 10, 21, 11, 2.6]] },
    swordsman: { k: 'human', ft: 23.5, hd: [[12, 8, 11, 3, 3]], am: [[9, 10, 3, 5, 2.4]], cl: [[14, 9, 22, 8, 2.4], [14, 14, 17, 22, 2]] },
    zombie: { k: 'zombie', ft: 23.5, hd: [[13, 9, 12, 3, 4]], am: [[10, 12, 2, 12, 2.4]], cl: [[14, 14, 16, 23, 5]] },
    // 頭目（座標可以超出 24 格）
    lava57: { k: 'heavy', ft: 21, root: 1, am: [[7, 9, 1, 20, 3.8]], hd: [[11, 8, 7, 6, 3.4]] },
    king58: { k: 'human', ft: 23, hd: [[12, 10, 12, 3, 4]], am: [[9, 12, 1, 12, 2.6], [8, 13, 0, 24, 2.4]], cl: [[17, 12, 20, 23, 4]] },
    black57: { k: 'beast', ft: 21, root: 1, hd: [[12, 11, 1, 9, 5]], cl: [[17, 11, 11, -4, 3], [18, 10, 20, -8, 3.4], [20, 11, 28, -4, 3.4]] },
    colossus57: { k: 'heavy', ft: 23.5, hd: [[12, 8, 11, 2, 3.6]], am: [[5, 8, 3, 17, 3]], tl: [[19, 8, 20, 17, 3]] },
    soul58: { k: 'float', ft: 23, am: [[8, 13, 1, 23, 2.6]], cl: [[13, 15, 13, 24, 3.4]], hd: [[13, 10, 13, -1, 9]] },
    wolf57: { k: 'beast', ft: 21, root: 1, hd: [[12, 10, 0, 8, 5]], tl: [[26, 14, 25, -2, 4.4]] },
    heart58: { k: 'float', ft: 23, root: 1, hd: [[15, 9, 15, 1, 5]], am: [[10, 10, 2, 10, 3]] },
    halb58: { k: 'human', ft: 22, root: 1, hd: [[12, 8, 12, 3, 3.4]], am: [[9, 11, 5, 11, 3]], cl: [[14, 2, 25, 4, 2.6], [17, 12, 22, 18, 3]] },
    snake57: { k: 'snake', ft: 21, root: 1, hd: [[12, 17, 0, 6, 5]] },
    turtle57: { k: 'snake', ft: 20, root: 1, hd: [[9, 18, -2, 11, 5]] },
    whale57: { k: 'still', ft: 20, root: 1, hd: [[18, 14, 1, 11, 9]] },
    regret58: { k: 'float', ft: 23, hd: [[13, 9, 12, 3, 3.4]], am: [[9, 13, 3, 14, 2.6]], cl: [[14, 15, 18, 24, 4.4]] },
    orrery57: { k: 'still', ft: 23, root: 1, hd: [[12, 17, 13, 1, 11]] },
    wyrm57: { k: 'snake', ft: 21, root: 1, hd: [[17, 15, -1, 9, 6]], am: [[9, 18, 3, 18, 2.8]] },
    blade57: { k: 'still', ft: 22, root: 1 },
    frost57: { k: 'tree', ft: 23, root: 1, hd: [[12, 10, 12, 3, 3.6]], cl: [[8, 11, 0, 1, 5], [16, 10, 25, 2, 5]] },
    luan57: { k: 'beast', ft: 19.5, root: 1, hd: [[10, 16, 0, 9, 4]], cl: [[15, 14, 21, -12, 8], [18, 17, 32, 17, 4]] },
    hound57: { k: 'beast', ft: 23, air: 1, hd: [[12, 8, 0, 6, 5]], am: [[9, 14, -1, 14, 2.8], [9, 17, 3, 23, 2.8]] },
    ferry57: { k: 'human', ft: 17, root: 1, hd: [[12, 9, 12, 1, 4]], am: [[10, 10, 6, 17, 2.6]], cl: [[17, 11, 23, 16, 3.4]] },
    headless58: { k: 'human', ft: 23.5, hd: [[12, 8, 12, 0, 3.4]], am: [[7, 10, 2, 28, 3.4]], cl: [[15, 4, 25, 6, 3], [17, 15, 20, 23, 2.6]] },
    void58: { k: 'float', ft: 23, hd: [[12, 8, 12, 2, 3.4]], am: [[8, 10, 3, 17, 3]], cl: [[13, 14, 13, 24, 7]] },
    thunder58: { k: 'beast', ft: 23.5, hd: [[9, 12, -1, 10, 4.6]], lf: [[8, 16, 5, 24, 2.4]], lb: [[21, 16, 19, 24, 2.4]] },
    // v246：八張隱藏祕境的首領
    ape245: { k: 'human', ft: 23, root: 1, big: 1, hd: [[12, 10, 9, 3, 4.6]] },
    gloomkite245: { k: 'bird', ft: 22, big: 1, wr: [[14, 8.5, 24, 4, 5]], cl: [[13, 16, 16, 25, 4]] },
    facemaster245: { k: 'human', ft: 23.3, big: 1, hd: [[11.4, 9, 11.4, 2, 4]], cl: [[13, 16, 13, 23, 4.6]] },
    oldclam245: { k: 'still', ft: 23, root: 1, big: 1 },
    bonekeeper245: { k: 'human', ft: 23, big: 1, hd: [[12, 9.6, 12, 2, 4]], cl: [[14, 16, 14, 23, 4.4]] },
    moontoad245: { k: 'heavy', ft: 23.3, big: 1, hd: [[14, 11, 4, 9, 5.5]] },
    oldbear245: { k: 'heavy', ft: 23.5, big: 1, hd: [[10, 13, 2, 12, 4.6]] },
    nian245: { k: 'beast', ft: 23.3, big: 1, hd: [[12, 11, 2, 8, 5.6]], tl: [[21, 14, 23, 5, 4]], lb: [[20, 18, 20, 23.5, 2.2]] },
    // v246：砂衛三位
    fin_past: { k: 'float', ft: 23, big: 1, hd: [[12, 10, 10.6, 3, 4.2]], cl: [[12, 17.5, 12, 25, 6]] },
    fin_now: { k: 'float', ft: 23, big: 1, cl: [[12, 17.5, 12, 25, 6]] },
    fin_next: { k: 'tree', ft: 23, root: 1, big: 1, hd: [[12, 18, 12, 0, 8]] },
    // v246：八張隱藏祕境的妖物
    teamonkey245: { k: 'human', ft: 23.5, hd: [[11, 11.4, 10.8, 3, 4.6]], am: [[10, 13, 6, 16.4, 2]], tl: [[17.5, 18.6, 22, 14, 2.4]] },
    sheathling245: { k: 'human', ft: 23.3, am: [[8.8, 12, 5, 15, 1.8]], cl: [[17.4, 8.6, 18.8, 18, 2.2]] },
    papswallow245: { k: 'bird', ft: 23, wl: [[9.6, 10.6, -1, 14, 4.4]], wr: [[13.6, 8, 23, 2.8, 4.4]], tl: [[13.6, 14, 17.4, 21, 3]], cl: [[13, 15, 14.4, 24, 1.8]] },
    centikite245: { k: 'float', ft: 21, hd: [[9.6, 11, 2, 11, 4.6]], cl: [[9, 11, 29, 12, 8]] },
    shadowwu245: { k: 'human', ft: 23.4, hd: [[11.4, 11, 11.2, 3, 3.6]], cl: [[13, 11.6, 22, 7, 3.2], [13, 3.2, 20.4, 1.6, 2]] },
    sleeverobe245: { k: 'float', ft: 23.4, hd: [[12, 9, 12, 2, 4.4]], cl: [[5.6, 11, 1.6, 22, 2.6], [18.8, 11, 22.4, 22, 2.6], [12.4, 16, 12.4, 24, 4.6]] },
    sandfennec245: { k: 'beast', ft: 23.5, hd: [[11, 14.6, 6.5, 5, 6.6]], tl: [[18.6, 17, 21.6, 6, 3.6]], lf: [[11, 18, 10.4, 23.4, 1.8]], lb: [[17.8, 18, 18.4, 23.4, 1.8]] },
    glassscorp245: { k: 'crawl', ft: 23, tl: [[20.4, 17, 12.4, 4.4, 4.6]], am: [[7.4, 13.6, 0, 10.6, 2.6], [6.6, 19.4, -1, 18.8, 2.4]], lf: [[10, 20, 9.4, 23.4, 1.4]], lb: [[18, 20, 18.6, 23.4, 1.6]] },
    paperlad245: { k: 'human', ft: 23.4, hd: [[12.4, 11.6, 12.2, 3, 4.8]], cl: [[12.8, 15, 12.8, 21, 4]] },
    hungryghost245: { k: 'human', ft: 23.3, hd: [[12.6, 13, 11, 3, 4.6]] },
    herbrabbit245: { k: 'human', ft: 23.4, hd: [[11.6, 12.4, 11.4, 2, 4.8]], tl: [[16, 18, 19.4, 18, 1.8]] },
    osmansprite245: { k: 'human', ft: 23.3, hd: [[12.4, 13.8, 12.8, 0, 6.2]] },
    sleepbadger245: { k: 'zombie', ft: 23.3, hd: [[12, 13, 10, 4, 5]], cl: [[14.6, 2.4, 19, 6.4, 2.2]] },
    dozeshroom245: { k: 'zombie', ft: 23.2, hd: [[12.3, 15, 12.3, 4, 8.6]] },
    crackerling245: { k: 'human', ft: 23.4, am: [[8.4, 12.8, 5, 16, 1.9]], cl: [[12.4, 4, 19, 2, 2.6]] },
    doorgod245: { k: 'heavy', ft: 23.4, hd: [[12.4, 12, 12.3, 2, 4.4]], cl: [[18, 12, 21.4, 7, 2.2]] },
  },
  rig(form) { const R = Move191.RIG[form]; if (R && !R.big && /5[78]w?$/.test(form)) R.big = 1; return Move191.RIG[form] || Move191.RIG[form === 'frost57w' ? 'frost57' : '_any']; },

  // ---------- 關鍵格（跟 P39.kf 一樣平滑） ----------
  kf(k, keys) { return P39.kf(k, keys); },
  bump(u, a, b) { return u <= a || u >= b ? 0 : Math.sin((u - a) / (b - a) * Math.PI); },

  // ---------- 每種身形的動法：回傳各關節轉多少（弧度，正的是順時針）、整個身體怎麼移 ----------
  //   mx／my 移動、sx／sy 伸縮、ln 往後仰（正）往前壓（負）、hd 頭抬（正）低（負）、am 手往前抬（正）、tl 尾、wg 翅膀往上（正）、lf／lb 前後腳、cw 衣襬波浪大小、cp 波浪跑到哪
  idle(R, u) {
    const S = (n, o = 0) => Math.sin(Math.PI * 2 * (n * u + o)), B = Move191.bump, br = S(2);
    const c = { cw: 0.9, cp: u * 2 };
    switch (R.k) {
      case 'beast': {
        const look = B(u, 0.5, 0.8), n = R.quick ? 3 : 2;
        return Object.assign(c, { sy: 1 + 0.024 * S(n), hd: 0.09 * S(n, -0.15) + (R.slow ? 0.2 : 0.3) * look, tl: 0.26 * S(R.quick ? 3 : 2, 0.1), lf: 0.42 * B(u, 0.2, 0.36), lb: -0.18 * B(u, 0.82, 0.96), am: 0.35 * Math.abs(S(3)), cw: 0.7 });
      }
      case 'bird': return Object.assign(c, { wg: 0.42 * S(3), my: -1.1 * S(3, -0.2), hd: 0.1 * S(3, 0.4), tl: 0.14 * S(3, 0.3), cp: u * 3 });
      case 'fish': return Object.assign(c, { my: 0.8 * S(1), tl: 0.34 * S(3), hd: 0.07 * S(3, 0.35), am: 0.16 * S(2, 0.1), ln: 0.05 * S(1, 0.25) });
      case 'float': return Object.assign(c, { my: 1.1 * S(1), ln: 0.05 * S(1, 0.25), hd: 0.07 * S(2, 0.2), am: 0.15 * S(1, 0.1), tl: 0.16 * S(2, 0.3), cw: 1.3 });
      case 'jelly': { const p = Math.max(0, S(2)); return Object.assign(c, { sx: 1.03 - 0.09 * p, sy: 0.98 + 0.08 * p, my: -1.6 * p + 0.6, cw: 1.7 }); }
      case 'flame': return Object.assign(c, { sy: 1 + 0.05 * S(4), sx: 1 - 0.03 * S(4), my: 0.8 * S(1), cw: 1.9, cp: u * 4 });
      case 'crawl': return Object.assign(c, { my: 0.35 * S(3), hd: 0.09 * S(2), am: 0.2 * S(2, 0.2), tl: 0.13 * S(2, 0.4), lf: 0.2 * S(3), lb: -0.2 * S(3, 0.3), leg: 1 });
      case 'snake': return Object.assign(c, { hd: 0.1 * S(1) + 0.035 * S(2, 0.2), sy: 1 + 0.018 * br });
      case 'human': return Object.assign(c, { sy: 1 + 0.02 * br, hd: 0.05 * S(2, -0.15) - 0.13 * B(u, 0.62, 0.8), am: 0.09 * S(2, -0.1) + 0.16 * B(u, 0.6, 0.86), tl: 0.2 * S(2, 0.2), ln: 0.03 * S(1), cw: 1.1 });
      case 'zombie': return Object.assign(c, { ln: 0.07 * S(1), hd: 0.16 * S(1, -0.12), am: 0.13 * S(2, 0.1), cw: 0.6 });
      case 'heavy': return Object.assign(c, { sy: 1 + 0.022 * br, am: 0.08 * S(1), tl: -0.08 * S(1, 0.1), hd: 0.1 * S(1, 0.2), ln: 0.02 * S(1) });
      case 'tree': return Object.assign(c, { hd: 0.055 * S(1), am: 0.16 * S(2), sy: 1 + 0.014 * br });
      default: return Object.assign(c, { sy: 1 + 0.02 * br, am: 0.05 * S(1), hd: 0.05 * S(1, 0.1) });
    }
  },
  // 蓄力：q 是蓄了多少（0～1，會超過一點再回來）
  coil(R, q) {
    const c = { mx: 1.5 * q, sy: 1 - 0.09 * q, sx: 1 + 0.04 * q, ln: 0.07 * q, hd: 0.24 * q, am: 0.5 * q, tl: -0.35 * q, wg: 0.6 * q, lf: -0.16 * q, lb: 0.1 * q, cw: 0.9 + q, cp: q * 0.6 };
    switch (R.k) {
      case 'bird': case 'fish': c.my = -1.8 * q; c.sy = 1; c.ln = 0.16 * q; break;
      case 'float': case 'flame': case 'jelly': c.my = -1.2 * q; c.sy = 1 + 0.06 * q; c.sx = 1 - 0.05 * q; break;
      case 'zombie': c.am = 0.35 * q; c.sy = 1 - 0.13 * q; c.ln = 0; break;
      case 'heavy': c.am = 0.7 * q; c.mx = 0.8 * q; c.tl = 0.3 * q; break;
      case 'crawl': c.tl = -0.22 * q; c.am = 0.35 * q; break;
      case 'snake': c.hd = 0.2 * q; c.mx = 0; break;
      case 'tree': c.hd = 0.12 * q; c.mx = 0; break;
      case 'still': c.mx = 0.8 * q; c.hd = 0.1 * q; break;
    }
    return c;
  },
  // 出手：q 是往前打出去的力道（1 最用力，負的是收回來時往後晃）
  hitOut(R, q) {
    const c = { mx: -1.8 * q, sx: 1 + 0.09 * q, sy: 1 - 0.05 * q, ln: -0.09 * q, hd: -0.26 * q, am: 0.3 * q, tl: 0.32 * q, wg: -0.55 * q, lf: 0.3 * q, lb: -0.28 * q, cw: 1.2 + Math.abs(q), cp: -q * 0.5 };
    switch (R.k) {
      case 'zombie': c.my = -2.4 * Math.max(0, q); c.ln = -0.05 * q; break;
      case 'heavy': c.mx = -0.9 * q; c.sy = 1 - 0.1 * q; c.am = -0.25 * q; c.tl = 0.2 * q; break;
      case 'crawl': c.tl = -0.3 * q; c.am = -0.25 * q; break;
      case 'snake': c.mx = 0; c.hd = -0.16 * q; break;
      case 'tree': c.mx = 0; c.hd = -0.15 * q; c.am = -0.4 * q; break;
      case 'still': c.mx = -1.0 * q; c.hd = -0.1 * q; c.am = -0.12 * q; break;
    }
    return c;
  },
  // 受傷：q 是被打退多少
  recoil(R, q) {
    if (R.big) q *= 0.6;   // 頭目塊頭大，挨打只晃一下
    return { mx: 1.7 * q, ln: 0.12 * q, sx: 1 - 0.07 * q, sy: 1 + 0.03 * q, hd: 0.3 * q, am: -0.3 * q, tl: 0.3 * q, wg: 0.4 * q, lf: 0.25 * q, lb: 0.12 * q, my: R.k === 'float' || R.k === 'bird' || R.k === 'fish' ? -0.8 * q : 0, cw: 1 + Math.abs(q) * 1.2, cp: -q * 0.4 };
  },
  // 這一格怎麼畫：pose／f 用哪一張原圖、c 關節、ov 招式光弧露出多少（0 不畫）、gone 碎掉多少、shut 閉眼
  plan(form, pose, i) {
    const R = Move191.rig(form), n = Move191.N[pose], kf = Move191.kf;
    if (pose === 'idle') {
      const u = (i % n) / n;
      return { R, pose, f: R.k === 'flame' ? (i >> 1) & 1 : Math.floor(u * 4) & 1, c: Move191.idle(R, u), ov: 0, shut: (i === 9 || (R.quick && i === 11)) && (R.k === 'beast' || R.k === 'human' || R.k === 'bird') };
    }
    const k = i / (n - 1);
    if (pose === 'wind') {
      if (i < 2) return { R, pose: 'idle', f: 0, c: Move191.coil(R, [0.4, 0.85][i]), ov: 0 };
      return { R, pose, f: i & 1, c: Move191.coil(R, [0, 0, -0.35, 0.3, 0.12, 0][i]), ov: 0.4 + k * 0.6 };
    }
    if (pose === 'atk') {
      if (i === 0) return { R, pose: 'wind', f: 0, c: Move191.hitOut(R, 0.55), ov: 0 };
      if (i < 6) return { R, pose, f: i & 1, c: Move191.hitOut(R, [0, 0.8, 1, 0.45, -0.1, -0.3][i]), ov: [0, 0.45, 1, 1, 0.5, 0][i], ovf: i };
      return { R, pose: 'idle', f: 0, c: i === 6 ? Move191.hitOut(R, 0.5) : Move191.coil(R, i === 7 ? 0.35 : -0.12), ov: 0 };
    }
    if (pose === 'hurt') {
      if (i < 4) return { R, pose, f: 0, c: Move191.recoil(R, [0.7, 1, 0.35, -0.2][i]), ov: i < 2 ? 1 : 0 };
      return { R, pose: 'idle', f: 0, c: Move191.recoil(R, i === 4 ? 0.3 : -0.1), ov: 0 };
    }
    // 倒下：身子一軟往後倒，飄著的往上散，從外面開始碎成一格一格
    const c = Move191.recoil(R, 0.8 * (1 - k)), up = R.k === 'float' || R.k === 'flame' || R.k === 'jelly';
    c.sy = up ? 1 + 0.12 * k : kf(k, [[0, 1], [0.3, 0.95], [1, R.root ? 0.8 : 0.55]]); c.sx = up ? 1 - 0.15 * k : 1 + 0.12 * k; c.ln = up ? 0 : 0.16 * k; c.hd = up ? 0.1 : -0.4 * k; c.my = up ? -2.5 * k : 0;
    return { R, pose: 'hurt', f: 0, c, ov: 0, gone: Math.max(0, k - 0.12) };
  },

  // ---------- 把畫好的格子彎過去：新的每一格去找它原本在哪裡 ----------
  //   P.g 是還沒上色的格子，m 是留白幾格
  //   P.pins 是長在某一塊身體上的細節（DEEP88.pen 的 on，v246）：先拿開，身體彎完再整塊放到那一塊現在的位置，才不會被拉散
  warp(P, m, pl) {
    const { R, c } = pl, S = P.S, k = P.k, g0 = P.g, out = new Array(S * S).fill(null), pins = P.pins || [];
    for (let n = pins.length - 1; n >= 0; n--) for (const a of pins[n].L) if (a.o !== a.c) { if (g0[a.i] === a.c) g0[a.i] = a.o; else a.c = null; }   // o 跟 c 一樣的是本來就被身體擋住的
    const sx = c.sx || 1, sy = c.sy || 1, mx = c.mx || 0, my = R.root ? 0 : c.my || 0, ln = c.ln || 0, cs = Math.cos(-ln), sn = Math.sin(-ln), ft = R.ft, cx = 12;
    const J = [];
    const add = (list, ang, alt) => { if (list && ang) list.forEach((b, i) => J.push({ px: b[0], py: b[1], vx: b[2] - b[0], vy: b[3] - b[1], r: b[4], a: alt && i % 2 ? -ang : ang })); };
    add(R.hd, c.hd); add(R.am, c.am); add(R.tl, c.tl); add(R.wl, c.wg); add(R.wr, -(c.wg || 0)); add(R.lf, c.lf, c.leg); add(R.lb, c.lb, c.leg);
    if (R.cl && c.cw) R.cl.forEach((b, i) => J.push({ px: b[0], py: b[1], vx: b[2] - b[0], vy: b[3] - b[1], r: b[4], w: c.cw * (b[4] < 2.8 ? 0.8 : 1), ph: (c.cp || 0) + i * 0.37 }));
    for (const j of J) { j.l2 = j.vx * j.vx + j.vy * j.vy || 1; j.l = Math.sqrt(j.l2); j.ca = Math.cos(j.a || 0); j.sa = Math.sin(j.a || 0); }
    const D = [0, 0];
    const disp = (x, y) => {
      let dx = 0, dy = 0;
      for (const j of J) {
        const qx = x - j.px, qy = y - j.py, t = (qx * j.vx + qy * j.vy) / j.l2;
        if (t <= 0) continue;
        const u = t > 1 ? 1 : t, ex = qx - j.vx * u, ey = qy - j.vy * u, d = Math.sqrt(ex * ex + ey * ey);
        let w = 1 - (d - j.r) / (j.r * 0.55 + 0.6);
        if (w <= 0) continue;
        w = Math.min(1, w) * Math.min(1, t / 0.35); w = w * w * (3 - 2 * w);
        if (j.w != null) { const a = j.w * u * Math.sin(Math.PI * 2 * (j.ph - t * 0.75)) * w; dx += -j.vy / j.l * a; dy += j.vx / j.l * a; }
        else { dx += (qx * j.ca - qy * j.sa - qx) * w; dy += (qx * j.sa + qy * j.ca - qy) * w; }
      }
      D[0] = dx; D[1] = dy;
    };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let X = (x + 0.5 - m) / k, Y = (y + 0.5 - m) / k;
      // 底部固定的頭目：越高移越多，腳邊（岩漿、水面、石台）不動
      const rt = R.root ? Math.max(0, Math.min(1, (ft - Y) / 9)) : 1;
      if (R.root && Y >= ft) { out[y * S + x] = g0[y * S + x]; continue; }
      let ax = X - mx * rt - cx, ay = Y - my - ft;
      const bx = ax * cs - ay * sn, by = ax * sn + ay * cs;
      ax = cx + bx / (R.root ? 1 : sx); ay = ft + by / sy;
      let px = ax, py = ay;
      if (J.length) for (let n = 0; n < 3; n++) { disp(px, py); px = ax - D[0]; py = ay - D[1]; }
      const ix = Math.floor(px * k + m), iy = Math.floor(py * k + m);
      if (ix < 0 || iy < 0 || ix >= S || iy >= S) continue;
      out[y * S + x] = g0[iy * S + ix];
    }
    for (const q of pins) {
      disp(q.x, q.y);
      const bx = (q.x + D[0] - cx) * (R.root ? 1 : sx), by = (q.y + D[1] - ft) * sy, Y = by * cs - bx * sn + my + ft;
      const X = bx * cs + by * sn + mx * (R.root ? Math.max(0, Math.min(1, (ft - Y) / 9)) : 1) + cx, dx = Math.round((X - q.x) * k), dy = Math.round((Y - q.y) * k);
      for (const a of q.L) { const x = a.i % S + dx, y = Math.floor(a.i / S) + dy; if (a.c && x >= 0 && y >= 0 && x < S && y < S && !(a.c.u && out[y * S + x])) out[y * S + x] = a.c; }
    }
    if (pl.shut) Move191.shut(out, S);
    if (pl.gone) Move191.crumble(out, S, pl.gone);
    P.g = out;
  },
  // 眨眼：小小一塊的眼睛（代號 e）換成旁邊的顏色；眼睛以外大塊用 e 的（胸口的光、火焰）不動
  shut(g, S) {
    const eye = []; for (let i = 0; i < g.length; i++) if (g[i] && g[i].L === 'e') eye.push(i);
    if (!eye.length || eye.length > 14) return;
    const rows = eye.map(i => Math.floor(i / S)), y1 = Math.max(...rows);
    if (y1 - Math.min(...rows) > 5) return;
    for (const i of eye) { const s = [i - S * 2, i - S, i + 1, i - 1, i + S].map(n => g[n]).find(q => q && q.L !== 'e' && !q.ns); if (s) g[i] = Math.floor(i / S) === y1 ? { L: 'o', ns: true } : { L: s.L, ns: false }; }
  },
  // 碎掉：每 2×2 格一塊，從上面、外面先不見
  crumble(g, S, k) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!g[y * S + x]) continue;
      const a = x >> 1, b = y >> 1, n = Math.imul(a * 73 + 11, 40503) ^ Math.imul(b * 151 + 7, 30029), h = ((Math.imul(n ^ (n >>> 7), 2654435) >>> 9) % 1009) / 1009;
      if (h < k * 1.15 - y / S * 0.3) g[y * S + x] = null;
    }
  },

  // ---------- 現在這一隻演到哪一格 ----------
  now() { return Explore.t || 0; },
  // 回傳 { pose, i }；x 是戰鬥裡的那一隻（主將 b 或小兵 a），main 是不是主將
  frame(x, main) {
    const t = Move191.now(), A = Explore.anim || {}, D = Move191.D, N = Move191.N;
    let s = Move191.st.get(x); if (!s) Move191.st.set(x, s = { lu: 0, hi: 0, sk: 0, pose: null, t0: -9 });
    if (t < s.t0) s.t0 = -9;
    const lu = (main ? A.enemyLunge : x.lunge) || 0, hi = (main ? A.enemyHit : x.hit) || 0;
    const live = typeof Mfx39 !== 'undefined', rt = live ? Mfx39.now() : 0, sk = live && Mfx39.strk.get(x), wd = live && Mfx39.wind.get(x);
    if (hi > s.hi + 0.01) { s.pose = 'hurt'; s.t0 = t - Math.max(0, 0.25 - hi); }
    if (lu > s.lu + 0.01) { if (s.pose !== 'atk' || t - s.t0 > 0.25) { s.pose = 'atk'; s.t0 = t - Math.max(0, 0.3 - lu); } }
    else if (sk && sk.t0 !== s.sk && rt >= sk.t0) { s.sk = sk.t0; if (s.pose !== 'atk' || t - s.t0 > 0.25) { s.pose = 'atk'; s.t0 = t; } }
    s.lu = lu; s.hi = hi;
    const cast = main && Move191.CAST[x.id] && (Explore.sfx || []).some((e) => e.k === 'bossult148' && (e.t || 0) < Move191.CAST[x.id]);
    if (s.pose) { const k = (t - s.t0) / D[s.pose], q = s.pose === 'atk' && cast ? 'wind' : s.pose; if (k < 1) return { pose: q, i: Math.min(N[q] - 1, Math.floor(k * N[q])) }; s.pose = null; }
    if (wd && rt >= wd.t0 && rt <= wd.t0 + wd.d + 120) return { pose: 'wind', i: Math.min(N.wind - 1, Math.floor((rt - wd.t0) / wd.d * N.wind)) };
    if (main && x.charging || cast) return { pose: 'wind', i: 4 + (Math.floor(t * 6) & 1) };
    return null;
  },
  dying(x, main) {
    const r = Explore.run, A = Explore.anim || {};
    const left = main ? (r && !r.battle && !r.encounter ? A.enemyDie : 0) : x.hp <= 0 ? x.dieT : 0;
    return left > 0 ? { pose: 'die', i: Math.min(5, Math.floor((1 - left / EX_DIE_FADE) * 6)) } : null;
  },

  // 拿一格圖。第一次用到才畫；慢的裝置兩張之間留空檔，還沒畫到的先用最接近的一格
  get(id, size, pose, i, fall) {
    const form = MonArt.formOf(id), el = typeof Elite86 !== 'undefined' && Elite86.drawEl === id ? 1 : 0, boss = !!ENEMIES[id].boss;
    const key = id + ':' + form + ':' + size + ':' + el, sh = Move191.sheets[key] || (Move191.sheets[key] = { next: 0 }), L = sh[pose] || (sh[pose] = []);
    if (L[i]) return L[i];
    const t0 = performance.now(), n = Move191.N[pose];
    if (t0 >= sh.next) {
      L[i] = MonArt.poseSprite(id, size, pose, 200 + i);
      const t1 = performance.now(); sh.next = t1 + (t1 - t0) * (boss ? 3 : 2);
      return L[i];
    }
    if (fall) return null;
    for (let d = 1; d < n; d++) { if (L[i - d]) return L[i - d]; if (L[i + d]) return L[i + d]; }
    return MonArt.poseSprite(id, size, pose === 'die' ? 'hurt' : pose, 0);
  },
  // 待機的空檔先把出手、受傷、倒下的格子畫好，第一次出手才不會頓；有自己倒下動作的首領，最後再準備那一段（End249）
  warm(id, size) {
    for (const pose of ['wind', 'atk', 'hurt', 'die']) if (pose !== 'die' || !End249.T[id]) for (let i = 0; i < Move191.N[pose]; i++) {
      const el = typeof Elite86 !== 'undefined' && Elite86.drawEl === id ? 1 : 0, sh = Move191.sheets[id + ':' + MonArt.formOf(id) + ':' + size + ':' + el];
      if (sh && sh[pose] && sh[pose][i]) continue;
      Move191.get(id, size, pose, i, true); return;
    }
    if (End249.T[id]) End249.warm(id);
  },
  // 戰場上的妖物：這一刻的圖（回傳 null 就照原本的畫法）
  sprite(id, size) {
    const r = Explore.run, b = r && (r.battle || Explore.lastFoes), W = Move191.who, d = ENEMIES[id];
    if (!d || !MON_DRAW[MonArt.formOf(id)]) return null;
    const ink = Ink248.D[id]; if (ink) Ink248.seen(id);
    const x = W && W.id === id ? W : b && b.id === id ? b : null, main = !x || x === b, boss = !!(d.boss && typeof BOSS57 !== 'undefined' && BOSS57.T[id]);
    let q = null;
    if (x && x === W && x.enc) q = null; else if (x) q = Move191.dying(x, main) || Move191.frame(x, main);
    if (q && !(boss && q.pose === 'wind' && x.charging)) return Move191.get(id, size, q.pose, q.i);
    if (boss) { Move191.warm(id, size); return MonArt.loopSprite(id, size, q ? 'wind' : 'idle'); }
    const n = Move191.N.idle, R = (ink && ink.rig) || Move191.rig(MonArt.formOf(id)), P = R.k === 'bird' || R.k === 'flame' ? 2.2 : R.quick ? 2.6 : 3.2;
    const off = W && W.slot != null && !main ? (W.slot + 1) * 0.37 : 0, i = Math.floor(((Move191.now() / P + off) % 1) * n);
    const L = Move191.get(id, size, 'idle', i);
    if (r && r.battle) Move191.warm(id, size);
    return L;
  },
};
if (typeof window !== 'undefined') window.Move191 = Move191;

// ---------- 人物（v191）：身體、頭髮、衣襬跟著動作一段一段動 ----------
//  人物圖是 12×18 格，直接一橫排一橫排挪：頭那邊挪得多、腳踩在原地，頭髮和衣襬比身體慢半拍。
//  p 的單位是半格：sh 上身往前傾（負的往後仰）、ux 腰以上整塊平移、y 離地（負的往上）、cr 往下蹲、hy 低頭、
//  lx／rx 左右腳挪開、ly／ry 左右腳抬起、hr 頭髮往後飄、hm 衣襬往後飄、hw／mw 頭髮、衣襬來回擺多少、ph 擺到哪裡
//  頭髮、衣襬的飄動（2026-12-26 作者說人物邊緣的線和點一直飄來飄去，像雜點）：
//  ・原本把每一排最外面三格硬拉長、縮短，描邊忽粗忽細，臉頰、劍柄、藥箱也被拉到，而且每一排各跳各的
//  ・現在看圖的字母格（PX.fromRows 記的 _rows）：只挪頭髮和衣襬最外面那一道描邊，空出來的用旁邊的顏色補，
//    描邊永遠一格寬；整束頭髮、整片衣襬一起擺，越靠近尾端挪得越多。拼好的圖留著重複用（swing）
//  ・新的人物圖一定要用 PX.fromRows／fromWide 做，才看得到字母格；看不到的就不飄，照原圖畫
Object.assign(Move191, {
  // 字母格，左右各多 2 欄
  grid(img) { return img._g16 || (img._g16 = img._wide ? img._wide._rows : (img._rows || []).map((r) => `..${r}..`)); },
  // 會飄的是哪幾排：[左, 右]，每一邊是 { 第幾排: { i 描邊離邊上幾欄, n 描邊幾格寬, room 往裡最多縮幾格, k 飄多少, hem 是衣襬, out 只往外飄, free 裡面是空的（馬尾的尖端） } }；
  // low：蹲低的姿勢，衣襬落在第 16 排。外面擋著手、兵器、配件的那一排不列，才不會一起跳
  locks(img) {
    if (img._locks) return img._locks;
    const G = Move191.grid(img), out = img._locks = [{}, {}];
    if (G.length !== 18 || G[0].length !== 16) return out;
    const face = G.findIndex((r) => /[sS]/.test(r));   // 臉從哪一排開始
    let hb = 16; while (hb > 12 && /[pPfF]/.test(G[hb])) hb--;   // 衣襬最下面那一排
    out.low = hb === 16;
    out.forEach((L, S) => {
      const at = (r, i) => (G[r] && G[r][S ? 15 - i : i]) || '.', edge = (r) => { let i = 0; while (i < 16 && at(r, i) === '.') i++; return i; };
      const hair = (r) => { const i = edge(r); return at(r, i) === 'q' && 'hHZ'.includes(at(r, i + 1)) && (r < face || /[^.qhHZ]/.test(G[r])); };   // 鬍子那一排整排都是毛，不算
      // 頭髮：從頭頂往下找到臉旁邊的最後一排
      let e = -1; for (let r = 2; r < 15; r++) { if (hair(r)) e = r; else if (e >= 0 && 'dsS'.includes(at(r, edge(r)))) break; }
      if (e >= 0) {
        const i0 = edge(e), i1 = edge(e + 1), tie = i1 === i0 && at(e + 1, i0) === 'k' && 'bBaADg'.includes(at(e + 1, i0 + 1)) && at(e + 1, i0 + 2) === 'k';   // tie：髮尾綁著帶子
        const tip = at(e + 1, i1) === 'q' && i1 - i0 <= 1, last = tip || tie ? e + 1 : e;
        if (last - face >= 3) {   // 長髮、馬尾：尾端下面空著才會擺
          let t0 = e; while (hair(t0 - 1)) t0--;
          const root = Math.max(face, t0 - 1);
          if (tie || at(last + 1, edge(last)) === '.') for (let r = root + 1; r <= last; r++) L[r] = { i: edge(r), n: 1, room: r > e ? 0 : 1, k: (r - root) / (last - root), free: at(r, edge(r) + 1) === '.' };
        } else if (e <= face && 'dsS'.includes(at(e + 1, i1))) for (let r = e; r > e - 2 && hair(r) && edge(r) === i0; r--) L[r] = { i: i0, n: 1, room: 0, k: 0.24, out: 1 };   // 短髮
      }
      // 衣襬：腰帶以下兩排
      for (let j = 0; j < 2; j++) {
        const r = hb - j, i = edge(r); let n = 0, room = 0;
        while ('ko'.includes(at(r, i + n))) n++;
        if (!n || n > 2 || (j && /^[^ko]*[ko]+[^bB]?[bB]/.test(G[r]))) break;
        while (room < 2 && 'cCLKwWDbB'.includes(at(r, i + n + room))) room++;
        if (!room) break;
        L[r] = { i, n, room, k: j ? 0.6 : 1, hem: 1 };
      }
    });
    return out;
  },
  // 頭髮飄 a 點、衣襬飄 b 點（正的往左）的人物圖，一格 s 點、16 欄寬；沒有東西要動就回傳 null
  SWING: new Map(), sid: 0,
  swing(img, s, a, b) {
    if (!a && !b) return null;
    const T = Move191.SWING, key = `${img._sid || (img._sid = ++Move191.sid)},${s},${a},${b}`;
    if (T.has(key)) return T.get(key);
    const G = Move191.grid(img), E = Move191.locks(img), D = [{}, {}], W = 16 * s;
    let any = false, c = null;
    E.forEach((L, S) => {
      for (const r in L) {
        const q = L[r], v = (q.hem ? b : a) * q.k, o = (v < 0 ? -Math.round(-v) : Math.round(v)) * (S ? -1 : 1);   // 正的往外
        D[S][r] = o > 0 ? Math.min(o, q.i * s) : q.out ? 0 : -Math.min(-o, q.room * s);
        if (D[S][r]) any = true;
      }
    });
    if (any) {
      // 每一排挪好以後佔到哪些點
      const cov = G.map((row, r) => {
        const m = new Uint8Array(W); for (let i = 0; i < 16; i++) if (row[i] !== '.') m.fill(1, i * s, i * s + s);
        const l = D[0][r] || 0, q = D[1][r] || 0;
        if (l) { const x = E[0][r].i * s; if (l > 0) { m.fill(1, x - l, x); if (E[0][r].free) m.fill(0, x + s - l, x + s); } else m.fill(0, x, x - l); }
        if (q) { const x = W - E[1][r].i * s; if (q > 0) { m.fill(1, x, x + q); if (E[1][r].free) m.fill(0, x - s, x - s + q); } else m.fill(0, x + q, x); }
        return m;
      });
      const src = img._wide || PX.canvas(16, 18); if (!img._wide) src.getContext('2d').drawImage(img, 2, 0);
      c = PX.canvas(W, 18 * s); const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      for (let r = 0; r < 18; r++) {
        const l = D[0][r] || 0, q = D[1][r] || 0, A = E[0][r], B = E[1][r], y = r * s, c0 = l ? A.i + A.n : 0, c1 = q ? 16 - B.i - B.n : 16;
        g.drawImage(src, c0, r, c1 - c0, 1, c0 * s, y, (c1 - c0) * s, s);
        // 空出來的那一段用裡面的顏色；上面或下面露在外面有一整格寬，就畫成描邊
        const fill = (x0, x1, line, inner) => {
          const open = (x) => !(cov[r - 1] && cov[r - 1][x]) || !(cov[r + 1] && cov[r + 1][x]), ok = 'hHZcCLKwWDbB'.includes(G[r][inner]);
          for (let x = x0, z; x < x1; x = z) { const o = open(x); z = x + 1; while (z < x1 && open(z) === o) z++; g.drawImage(src, !ok || (o && z - x >= s) ? line : inner, r, 1, 1, x, y, z - x, s); }
        };
        if (l) { if (l > 0 && !A.free) fill(c0 * s - l, c0 * s, c0 - 1, c0); g.drawImage(src, A.i, r, A.n, 1, A.i * s - l, y, A.n * s, s); }
        if (q) { if (q > 0 && !B.free) fill(c1 * s, c1 * s + q, c1, c1 - 1); g.drawImage(src, c1, r, B.n, 1, c1 * s + q, y, B.n * s, s); }
      }
    }
    if (T.size > 800) T.clear();   // 客人的長相有幾千種，全部留著會吃掉太多記憶體
    T.set(key, c); return c;
  },
  strips(draw, img, x, y, s, p) {
    const R = Math.round, u = s / 2, v = (n) => R((n || 0) * u) || 0, Y = y + v(p.y), cr = v(p.cr), hy = v(p.hy), ph = p.ph || 0;
    // 頭髮、衣襬現在飄幾點：先取整再分給每一排，整束才會一起動
    const far = (n) => Math.max(-2 * s, Math.min(2 * s, n < 0 ? -R(-n * u) : R(n * u)));
    const sw = Move191.swing(img, s, far((p.hr || 0) + (p.hw || 0) * Math.sin(ph)), far((p.hm || 0) + (p.mw || 0) * Math.sin(ph * 0.9 + 1)));
    const big = sw || img._wide, e = sw ? s : 1, low = Move191.locks(img).low ? 1 : 0;
    // r 排起的 n 排，左上角放在 (X, Y1)，畫成 H 高
    const put = (r, n, X, Y1, H) => { if (big) draw(big, 0, r * e, 16 * e, n * e, X - 2 * s, Y1, 16 * s, H); else draw(img, 0, r, 12, n, X, Y1, 12 * s, H); };
    // 腳（蹲低的姿勢第 16 排是衣襬，不跟著腳走）
    const f = 16 + low;
    draw(img, 0, f, 6, 18 - f, x + v(p.lx), Y + f * s - v(p.ly), 6 * s, (18 - f) * s);
    draw(img, 6, f, 6, 18 - f, x + 6 * s + v(p.rx), Y + f * s - v(p.ry), 6 * s, (18 - f) * s);
    if (low) put(16, 1, x, Y + 16 * s, s);
    // 身體（10～15 排）和頭（0～9 排），由下往上，挪位置跟下面一排不同時也不會露出縫
    // 位移相同的幾排併成一塊畫（v201：畫面一樣，畫的次數剩三分之一）：X1、y1 是這一塊的位置，H 是高度，n 是幾排
    let X1 = 0, y1 = 0, H = 0, n = 0;
    for (let r = 15; r >= 0; r--) {
      const head = r < 10, X = x + v((r < 13 ? p.ux || 0 : 0) + (p.sh || 0) * Math.min(1, (16 - r) / 13)), yy = Y + r * s + cr + (head ? hy : 0);
      const h = s + (r === 15 && cr < 0 ? -cr : 0) + (r === 9 && hy < 0 ? -hy : 0);
      if (n && X === X1 && h === s && H === n * s && yy === y1 - s) { y1 = yy; H += s; n++; continue; }
      if (n) put(r + 1, n, X1, y1, H);
      X1 = X; y1 = yy; H = h; n = 1;
    }
    put(0, n, X1, y1, H);
  },
  // 只畫腰以上（1 倍大小，腳另外畫）：客棧的待命和日常動作用
  upper(g, img, x, y, hx, hy, f) {
    const sw = Move191.swing(img, 1, Math.round((f.hr || 0) / 2), Math.round((f.hm || 0) / 2)), q = sw || img, m = sw ? 2 : 0, w = 12 + 2 * m;
    const n = Seat214.cur ? 4 : 6;                                // v214：坐著的人保留胸口、手臂、長髮到腰帶（第 10～13 列），腰以下另外畫
    g.drawImage(q, 0, 10, w, n, x - m, y + 10, w, n);             // 身體
    g.drawImage(q, 0, 0, w, 10, x - m + hx, y + hy, w, 10);       // 頭
  },
  // 肩膀那一排挪了多少（手臂和兵器要跟著走）
  armOff(p, s) { const u = s / 2, R = Math.round; return [R(((p.ux || 0) + (p.sh || 0) * 5 / 13) * u) || 0, (R((p.y || 0) * u) + R((p.cr || 0) * u)) || 0]; },

  // 招式動作屬於哪一類（沒列到的當揮砍）
  KIND: (() => {
    const K = {}, T = {
      thrust: 'halberd fork swordfinger swordpoint ruler needle', smash: 'hammer bigHammer groundPalm bigPunch gavel splash grabThrow',
      cast: 'fanCast talisman talismanUp orb orbUp mirror bell bellRing qin palm redPalm steamPush brush waveArms', shoot: 'bow bowRapid dart throwMany',
      dance: 'swordDance dance ribbon scimitarSpin halberdSweep', punch: 'fist', rapid: 'punchRapid chop', guard: 'brace braceShoulder',
      bless: 'needleHeal rally prayer offer bowl bowlSweet cup', eat: 'drink eat',
    };
    for (const k in T) for (const m of T[k].split(' ')) K[m] = k;
    return K;
  })(),
  // 出招時身體怎麼動；q 0～1
  ACT: {
    slash: {
      wind: { sh: [[0, 0], [1, -2]], cr: [[0, 0], [1, 1]], hr: [[0, 0], [0.5, -1], [1, 0]], hm: [[0, 0], [1, -1]] },
      act: { sh: [[0, -2], [0.22, 4], [0.5, 3], [1, 0]], cr: [[0, 1], [0.3, 1.6], [1, 0]], y: [[0, 0], [0.1, -1.4], [0.24, 0], [1, 0]], rx: [[0, 0], [0.2, 2], [0.7, 2], [1, 0]], hr: [[0, 0], [0.2, 3], [0.55, 1], [0.75, -1], [1, 0]], hm: [[0, 1], [0.25, 3], [0.6, 1], [0.8, -1], [1, 0]] },
    },
    thrust: {
      wind: { sh: [[0, 0], [1, -2.4]], cr: [[0, 0], [1, 1.4]], lx: [[0, 0], [1, -1]], hm: [[0, 0], [1, -1]] },
      act: { sh: [[0, -2], [0.18, 5], [0.55, 4.6], [1, 0]], cr: [[0, 1.4], [0.2, 2], [0.6, 1.6], [1, 0]], rx: [[0, 0], [0.18, 3], [0.6, 3], [1, 0]], lx: [[0, -1], [0.2, -2], [0.6, -2], [1, 0]], hr: [[0, 0], [0.2, 4], [0.5, 1], [0.72, -1], [1, 0]], hm: [[0, 0], [0.2, 3.4], [0.6, 1], [1, 0]] },
    },
    smash: {   // 踮起來舉高，跳起來砸下去，落地整個人一沉
      wind: { sh: [[0, 0], [1, -3]], cr: [[0, 0], [0.4, 2], [1, -1]], hr: [[0, 0], [1, 1]] },
      act: { sh: [[0, -3], [0.24, -2], [0.44, 5], [0.7, 4], [1, 0]], y: [[0, 0], [0.22, -8], [0.42, 0], [1, 0]], cr: [[0, -1], [0.38, -1], [0.48, 2], [0.75, 2], [1, 0]], rx: [[0, 0], [0.4, 2], [0.75, 2], [1, 0]], lx: [[0, 0], [0.4, -2], [0.75, -2], [1, 0]], ly: [[0, 0], [0.22, 2], [0.42, 0], [1, 0]], hr: [[0, 0], [0.22, -1], [0.38, 3], [0.55, -1], [1, 0]], hm: [[0, 0], [0.24, -1], [0.4, 3], [0.6, -1], [1, 0]] },
    },
    cast: {   // 腳離地一點，氣往外推，衣服和頭髮鼓起來
      wind: { sh: [[0, 0], [1, -1.6]], y: [[0, 0], [1, -2.4]], ly: [[0, 0], [1, -1]], hw: [[0, 0], [1, 1.4]], mw: [[0, 0], [1, 1.4]] },
      act: { sh: [[0, -1.6], [0.18, 3], [0.6, 2], [1, 0]], y: [[0, -2.4], [0.2, -4], [0.72, -3], [0.94, 0], [1, 0]], ly: [[0, -1], [0.75, -1], [1, 0]], hr: [[0, 0], [0.18, 2.4], [0.7, 1.6], [1, 0]], hm: [[0, 0], [0.18, 2.4], [0.7, 1.6], [1, 0]], hw: [[0, 1.4], [0.7, 1.4], [1, 0]], mw: [[0, 1.4], [0.7, 1.4], [1, 0]] },
    },
    shoot: {
      wind: { sh: [[0, 0], [1, -2]], cr: [[0, 0], [1, 1]], lx: [[0, 0], [1, -2]], rx: [[0, 0], [1, 1]] },
      act: { sh: [[0, -2], [0.12, 1.5], [0.28, -3], [0.6, -1], [1, 0]], cr: [[0, 1], [0.7, 1], [1, 0]], lx: [[0, -2], [0.7, -2], [1, 0]], rx: [[0, 1], [0.7, 1], [1, 0]], hr: [[0, 0], [0.14, 3], [0.4, -1], [1, 0]], hm: [[0, 0], [0.16, 2], [0.45, -1], [1, 0]] },
    },
    dance: {
      wind: { sh: [[0, 0], [1, -2]], y: [[0, 0], [1, -1]], hw: [[0, 0], [1, 1]], mw: [[0, 0], [1, 1]] },
      act: { sh: [[0, -2], [0.16, 4], [0.36, -4], [0.56, 4], [0.76, -2], [1, 0]], y: [[0, 0], [0.12, -4], [0.26, 0], [0.4, -4], [0.54, 0], [0.68, -3], [0.82, 0], [1, 0]], lx: [[0, 0], [0.26, -2], [0.54, 1], [0.8, -1], [1, 0]], rx: [[0, 0], [0.26, 1], [0.54, 2], [0.8, 0], [1, 0]], ry: [[0, 0], [0.12, 2], [0.26, 0], [0.4, 0], [1, 0]], ly: [[0, 0], [0.26, 0], [0.4, 2], [0.54, 0], [1, 0]], hr: [[0, 0], [0.18, 4], [0.38, -4], [0.58, 4], [0.8, -2], [1, 0]], hm: [[0, 0], [0.2, 4], [0.42, -4], [0.62, 4], [0.84, -2], [1, 0]] },
    },
    punch: {
      wind: { sh: [[0, 0], [1, -2.4]], cr: [[0, 0], [1, 1.4]] },
      act: { sh: [[0, -2], [0.16, 5], [0.38, 1], [0.56, 4], [1, 0]], cr: [[0, 1.4], [0.2, 1], [0.7, 1], [1, 0]], rx: [[0, 0], [0.16, 2], [0.7, 2], [1, 0]], hr: [[0, 0], [0.16, 3], [0.4, -1], [0.58, 2], [1, 0]], hm: [[0, 0], [0.2, 2], [0.7, 0], [1, 0]] },
    },
    rapid: {
      wind: { sh: [[0, 0], [1, -2]], cr: [[0, 0], [1, 1.4]] },
      act: { sh: [[0, -2], [0.12, 4], [0.22, 1], [0.34, 4], [0.44, 1], [0.56, 4], [0.66, 1], [0.78, 5], [1, 0]], cr: [[0, 1.4], [0.8, 1.4], [1, 0]], rx: [[0, 0], [0.12, 2], [0.8, 2], [1, 0]], hr: [[0, 0], [0.14, 2], [0.26, 0], [0.38, 2], [0.5, 0], [0.6, 2], [1, 0]], hm: [[0, 0], [0.3, 2], [0.8, 1], [1, 0]] },
    },
    guard: {
      wind: { sh: [[0, 0], [1, -1]], cr: [[0, 0], [1, 1]] },
      act: { sh: [[0, -1], [0.2, 2], [0.8, 1], [1, 0]], cr: [[0, 1], [0.2, 2], [0.8, 2], [1, 0]], lx: [[0, 0], [0.2, -2], [0.85, -2], [1, 0]], rx: [[0, 0], [0.2, 2], [0.85, 2], [1, 0]], hr: [[0, 0], [0.24, 1.6], [0.5, 0], [1, 0]], hm: [[0, 0], [0.24, 2], [0.5, 0], [1, 0]] },
    },
    bless: {
      wind: { sh: [[0, 0], [1, 1]], cr: [[0, 0], [1, 1]] },
      act: { sh: [[0, 1], [0.24, -1.6], [0.6, -1], [0.85, 1], [1, 0]], y: [[0, 0], [0.24, -2], [0.6, -1.4], [0.8, 0], [1, 0]], cr: [[0, 1], [0.2, 0], [0.8, 1], [1, 0]], hw: [[0, 0], [0.3, 1.2], [0.8, 1.2], [1, 0]], mw: [[0, 0], [0.3, 1.2], [0.8, 1.2], [1, 0]] },
    },
    eat: {
      wind: { sh: [[0, 0], [1, 1]] },
      act: { sh: [[0, 1], [0.3, -2.4], [0.7, -2], [1, 0]], hy: [[0, 0], [0.3, -1], [0.7, -1], [0.85, 1], [1, 0]] },
    },
  },
  add(p, T, k, w = 1) { if (T) for (const f in T) p[f] = (p[f] || 0) + Move191.kf(k, T[f]) * w; return p; },
  // 換成蓄力、出手的身體圖時，圖本身已經挪了一格；頭尾把那一格補回來，才不會突然跳過去
  pose(p, st) {
    const A = Move191.ACT[Move191.KIND[st.m] || 'slash'], k = st.k;
    if (st.ph === 'wind') { const e = Move191.kf(k, [[0, 1], [0.35, 0], [1, 0]]); p.ux = (p.ux || 0) + 2 * e; p.cr = (p.cr || 0) - 2 * e; Move191.add(p, A.wind, k); }
    else {
      const e = Move191.kf(k, [[0, 1], [0.14, 0], [1, 0]]), z = Move191.kf(k, [[0, 0], [0.72, 0], [1, 1]]);
      p.ux = (p.ux || 0) - 4 * e - 2 * z; p.cr = (p.cr || 0) + 2 * e; p.rx = (p.rx || 0) - 2 * e - 2 * z; Move191.add(p, A.act, k);
    }
    p.cr = Math.min(2, p.cr);
    return p;
  },
  HURT: { sh: [[0, 0], [0.18, -5], [0.5, -3], [1, 0]], cr: [[0, 0], [0.3, 2], [1, 0]], lx: [[0, 0], [0.25, -2], [1, 0]], hr: [[0, 0], [0.2, -4], [0.6, 1], [1, 0]], hm: [[0, 0], [0.25, -3], [0.65, 1], [1, 0]] },
  DODGE: { sh: [[0, 0], [0.35, -4], [0.7, -2], [1, 0]], cr: [[0, 0], [0.3, 1], [0.75, 2], [1, 0]], lx: [[0, 0], [0.4, -2], [1, 0]], ry: [[0, 0], [0.35, 3], [0.7, 0], [1, 0]], hr: [[0, 0], [0.3, -4], [0.75, 2], [1, 0]], hm: [[0, 0], [0.35, -4], [0.8, 2], [1, 0]] },
  // 站著：呼吸、衣服輕輕晃
  breathe(t, n) { return { cr: Math.sin(t * 2 + n) > 0.25 ? 1 : 0, hw: 0.8, mw: 0.8, ph: t * 2.2 + n * 2 }; },

  // 隊員這一刻的身體。walk 是走路的拍子（0～4），不在走就是 -1
  man(id, n, walk) {
    const r = Explore.run; if (r && r.hp && typeof HP42 !== 'undefined' && HP42.down(r, id)) return null;   // 倒下的人照原本躺著畫
    const t = Move191.now(), A = Explore.anim || {}, p = Move191.breathe(t, n * 1.7);
    if (walk >= 0) {   // 一步拆成四拍：踩下去、抬腳、換腳
      const w = Math.floor(walk) % 4, q = walk % 1;
      p.cr = w % 2 ? (q < 0.5 ? 1 : 0) : 0; p.sh = 1.4; p.hw = p.mw = 0; p.hr = 1.5 + 0.7 * Math.sin(walk * Math.PI); p.hm = 1.5 + 0.8 * Math.sin(walk * Math.PI / 2);   // 頭髮、衣襬跟著踏步的拍子甩，不另外晃
      if (w === 0) { p.ry = Math.sin(q * Math.PI) * 2; p.rx = q * 2 - 1; } else if (w === 2) { p.ly = Math.sin(q * Math.PI) * 2; p.lx = q * 2 - 1; }
      return p;
    }
    let st = null; try { st = Pose39.state(id); } catch (e) { Dbg.err(e, 'v191motion'); }
    if (st && !st.s85) { p.cr = 0; Move191.pose(p, st); }
    if (A.hurt && A.hurt.id === id) Move191.add(p, Move191.HURT, 1 - A.hurt.t / 0.3);
    if (A.dodge && A.dodge.id === id) Move191.add(p, Move191.DODGE, 1 - A.dodge.t / A.dodge.d);
    p.cr = Math.max(-2, Math.min(2, p.cr || 0));
    return p;
  },
  // 現在要畫的隊員（explore.js 畫之前設好；真正畫下去在 Explore.draw 的 v191man 層）
  cur: null,

  // ---------- 人形對手（比武）：手臂、兵器跟夥伴用同一套 ----------
  FOEM: { slash: 'sword', sweep: 'halberdSweep', slam: 'hammer', claw: 'fist', bite: 'fist', rush: 'bigPunch', spell: 'palm', beam: 'orb', wave: 'waveArms', sword: 'swordfinger', breath: 'steamPush', vine: 'groundPalm', spit: 'palm', sting: 'needle', peck: 'dart', thunder: 'talismanUp', tail: 'staff' },
  foeMotion(x, d) {
    if (d._m191) return d._m191;
    let m = (MFX39.arms || {})[String(d.name || '').split('・')[0]] || null;   // v246：擂台上的人拿自己的兵器（art-11 的 v246arms）
    if (m) return (d._m191 = m);
    const own = Object.keys(LOOKS).find(k => LOOKS[k] === d.look) || (typeof Char43 !== 'undefined' && Char43.charIdOf ? Char43.charIdOf(d.look) : null);
    if (own && POSE39.bare[own]) m = POSE39.bare[own];
    else { try { m = Move191.FOEM[Mfx39.style(x)]; } catch (e) { Dbg.err(e, 'v191motion'); } }
    return (d._m191 = m || 'sword');
  },
  // 畫一個人形對手。g 已經左右翻好，左上角在 (0,0)，s 是一格幾點
  foe(g, x, d, s, main, enc) {
    const t = Move191.now(), n = (x && x.slot != null ? x.slot + 1 : 0) * 1.9 + 0.6, p = Move191.breathe(t, n);
    const q = x && !enc ? Move191.dying(x, main) || Move191.frame(x, main) : null, m = Move191.foeMotion(x, d);
    // 站著：手臂和兵器用蓄力最開頭的樣子，跟著呼吸一次動一下（2026-12-26：原本慢慢來回，手臂、護手、尖端各跳各的）。
    // rest：只是站著，不要畫蓄力時身邊的聚氣點和腳下的光（以前一直都在，像有點和線在旁邊飄）
    let st = { m, ph: 'wind', k: p.cr ? 0.09 : 0.01, rest: true }, ph = 'idle';
    if (q && (q.pose === 'wind' || q.pose === 'atk')) {
      const s0 = Move191.st.get(x); st = { m, ph: q.pose === 'wind' ? 'wind' : 'act', k: q.pose === 'atk' && s0 && s0.pose ? Math.min(1, (t - s0.t0) / Move191.D.atk) : q.i / (Move191.N[q.pose] - 1) };
      ph = st.ph; p.cr = 0; Move191.pose(p, st);
    } else if (q) Move191.add(p, Move191.HURT, q.pose === 'hurt' ? q.i / 5 : 0.18 + q.i * 0.06);
    p.cr = Math.max(-2, Math.min(2, p.cr || 0));
    const img = Pose39.body(d.look, ph), ops = Pose39.ops(null, d.look, st), [ax, ay] = Move191.armOff(p, s);
    Pose39.paint(g, ops, 'b', ax, ay, s);
    Move191.strips((...a) => g.drawImage(...a), img, 0, 0, s, p);
    Pose39.paint(g, ops, 'f', ax, ay, s);
  },

  // ---------- 客棧裡 ----------
  // 走路：抬起來的那隻腳高一格，頭髮、衣襬往走過來的方向飄
  innWalk(g, e, img, x, y, beat) {
    const t = ANIM.t, L = e._w191 || (e._w191 = { x: e.x, y: e.y, d: 0, t }), w = Math.floor(beat) % 4, q = beat % 1;
    if (Math.abs(e.x - L.x) > 0.6) { L.d = e.x > L.x ? 1 : -1; L.x = e.x; L.y = e.y; } else if (Math.abs(e.y - L.y) > 1.5) { L.d = 0; L.x = e.x; L.y = e.y; }
    const f = w % 2 ? 2 : 0, p = { hr: L.d * f, hm: L.d ? L.d * f : w === 1 ? 2 : w === 3 ? -2 : 0 };   // 跨步那一拍往後甩一格，直著走就左右輪流擺
    if (w === 0 && q > 0.4) p.ry = 2; else if (w === 2 && q > 0.4) p.ly = 2;
    Move191.strips((...a) => g.drawImage(...a), img, x, y, 1, p);
  },
  // 站著：隔一陣子衣襬、髮尾動一下
  gust(t, s) { const k = (t + s * 23) % (4.4 + s * 2); return k < 0.9 ? { hr: k > 0.2 && k < 0.7 ? 2 : 0, hm: k < 0.55 ? 2 : 0 } : k > 2.6 && k < 3 ? { hm: -2 } : {}; },
  // 客人站著、坐著等的時候也會呼吸、眨眼、東張西望
  GUEST: ['still', 'sway', 'fidget', 'nod', 'bob'],
  guest(g, e) {
    if (e.alpha != null && e.alpha < 1) return false;
    const t = ANIM.t + (e.phase0 || 0);
    if (e.party && e.party.state === 'eating') {
      const k = e._e191 || (e._e191 = ['e_rice191', 'e_pick191', 'e_cup191'][Math.floor((e.phase0 || 0) * 7.7) % 3]);
      const L = ['e_rice191', 'e_pick191', 'e_cup191'], turn = Math.floor(t / 7.2);
      return Life32.drawAct(g, { x: e.x, y: e.y, look: e.look, id: e.id, phase: e.phase0 || 0, act: L[(L.indexOf(k) + turn) % 3], flipA: e.face ? e.face < 0 : !!(e.party.table && e.x > e.party.table.x + 6) }, t);
    }
    const st = e._i191 || (e._i191 = Move191.GUEST[Math.floor((e.phase0 || 0) * 13.3) % 5]);
    return Idle55.draw(g, e, st, t);
  },
});

(function () {
  if (typeof window === 'undefined' || typeof Explore === 'undefined') return;
  // 隊員畫下去的那一刻，把整張圖換成一排一排挪好的
  const d0 = Layers.below('Explore.draw', 'v191man', Explore);
  Layers.add('Explore.draw', 'v191man', function (g) {
    if (!g || Explore.headless || !Explore.run) return d0.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage, put = (...a) => di0.apply(g, a);
    g.drawImage = function (img) {
      const m = Move191.cur;
      if (m && m.p && img === m.img && arguments.length === 9 && arguments[7] === 24 && arguments[8] === 36) return Move191.strips(put, img, arguments[5], arguments[6], 2, m.p);
      return di0.apply(this, arguments);
    };
    try { return d0.apply(this, arguments); }
    finally { if (own) g.drawImage = di0; else delete g.drawImage; Move191.cur = null; }
  }, Explore);

  // 吃飯的動作：扒飯、夾菜、喝一口（座標以腳底為原點，跟其他日常動作一樣）
  const kf = (k, a) => Move191.kf(k, a);
  Object.assign(Life32.ACTS, {
    e_rice191: {   // 捧著碗扒飯，嚼兩下
      P: 2.6,
      body(k) { return { hide: 'LR', hy: k < 0.42 && Math.floor(k * 14) % 2 ? 1 : k > 0.5 && k < 0.86 && Math.floor(k * 16) % 2 ? 1 : 0 }; },
      front(d) {
        const u = kf(d.k, [[0, 1], [0.42, 1], [0.54, 0], [0.88, 0], [1, 1]]), j = d.k < 0.42 ? Math.floor(d.k * 14) % 2 : 0;
        const [lx, ly] = d.arm('L', -2, -5 - 2 * u);
        d.u('#f4ecd8', lx, ly - 1, 3, 1); d.u('#b8a890', lx, ly, 2, 1); d.u('#ffffff', lx + 1, ly - 2);
        const [hx, hy] = d.arm('R', 2, -5 - 2 * u + j); d.ln('#8a5a30', hx, hy, hx - 1, hy - 2);
      },
    },
    e_pick191: {   // 伸筷子夾菜，送到嘴邊
      P: 3,
      body(k) { return { hide: 'R', lx: k > 0.14 && k < 0.4 ? 1 : 0, hy: k > 0.62 && k < 0.95 && Math.floor(k * 15) % 2 ? 1 : 0 }; },
      front(d) {
        const x = kf(d.k, [[0, 4], [0.25, 6], [0.36, 6], [0.56, 2], [0.72, 2], [1, 4]]), y = kf(d.k, [[0, -5], [0.25, -5], [0.36, -5], [0.56, -8], [0.72, -8], [1, -5]]);
        const [hx, hy] = d.arm('R', x, y), up = d.k > 0.46 && d.k < 0.86;
        d.ln('#8a5a30', hx, hy, hx + (up ? -1 : 2), hy + (up ? -1 : 1));
        if (d.k > 0.32 && d.k < 0.6) d.u('#e08a3a', hx + (up ? -1 : 2), hy + (up ? -2 : 1));
      },
    },
    e_cup191: {   // 端起杯子，仰頭喝一口，放下
      P: 4.2,
      body(k) { return { hide: 'R', hx: k > 0.34 && k < 0.58 ? -1 : 0, shut: k > 0.36 && k < 0.6 }; },
      front(d) {
        const u = kf(d.k, [[0, 0], [0.12, 0], [0.32, 1], [0.6, 1], [0.78, 0], [1, 0]]), [hx, hy] = d.arm('R', 4 - 2 * u, -5 - 3 * u);
        d.u('#e8f0e0', hx - 1, hy - 1, 2, 1); d.u('#a8b8a0', hx - 1, hy, 1, 1);
        if (d.k < 0.12 || d.k > 0.8) { d.al(0.5); d.u('#ffffff', hx - 1 + (Math.floor(d.t * 3) % 2), hy - 3); d.al(1); }
      },
    },
  });
})();

// ===== [v196festbg] 節日場景：上巳的桃花溪畔、端午的龍舟賽、龍舟上、七夕的乞巧棚、老餅鋪、中秋夜的溪邊、重陽的山頂、臘八的粥棚 =====
// 用途：2026-12-23 使用者要求「特殊節日要跟元宵節一樣有特殊事件劇情，地點缺少背景請繪製」。台詞在 story-11 的 v196fest，走位在 ui-06 的 PLAY140（找 v196）
// - Village141.paint 登記八張圖（只有演劇情的那個時辰，不分白天夜裡）：peach_bank、dragon_race、race_boat、qiqiao、cake_shop、moon_bank、autumn_peak、laba_shed
// - 會動的東西寫在 Village141.live[場景] = { back(g, 秒) 畫在人物後面, front(g, 秒) 畫在人物前面 }，art-07 的 Stage140.drawMap 每一格呼叫：
//   風箏、花瓣、順水漂的酒杯；來回划的龍舟、旗子；划槳的人和往後退的河岸；飄動的布；烤爐的火；水燈；雁群、落葉；飄雪、熱氣
// - 龍舟划得多快看 Fest196.pace（story-11；鼓打穩＝1，越打越急＝2），還沒選之前是 1
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined') return;
  const R0 = Math.round, sin = Math.sin;
  const P = () => window.BG43, K = () => Village141.kit156;
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const sh = (c, t) => P().shade(c, t);
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = R0(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry)))); rr(g, cx - w, cy + dy, w * 2, 1, c); } };
  const hs = (i, k) => P().hash(i, k, 196);
  const mod = (a, n) => ((a % n) + n) % n;
  // 遠遠的小人（7 點高）
  const CLO = ['#b8483c', '#4a6a9a', '#5a8a5a', '#c89a48', '#8a5a8a', '#d8d0c0', '#3e7a80'];
  const man = (g, x, y, c, k) => {
    rr(g, x, y - 7, 3, 2, k % 3 === 0 ? '#5a4a3a' : '#2a1c18'); rr(g, x, y - 5, 3, 2, '#e8c4a0');
    rr(g, x - 1, y - 3, 5, 3, c); rr(g, x - 1, y - 3, 1, 3, sh(c, 0.22)); rr(g, x + 3, y - 3, 1, 3, sh(c, -0.25));
  };
  // 長桌：桌面、前緣、桌腳、地上的影子
  const table = (g, x, y, w, h, c, cloth) => {
    rr(g, x - 1, y + h, w + 4, 2, 'rgba(0,0,0,0.22)');
    for (const px of [x + 2, x + w - 5]) { rr(g, px, y + 4, 3, h - 4, sh(c, -0.25)); rr(g, px, y + 4, 1, h - 4, c); }
    rr(g, x, y, w, 3, sh(c, 0.16)); rr(g, x, y, w, 1, sh(c, 0.34)); rr(g, x, y + 3, w, 2, sh(c, -0.2));
    if (cloth) { rr(g, x + 1, y + 3, w - 2, h - 8, cloth); for (let k = x + 4; k < x + w - 3; k += 6) rr(g, k, y + 4, 1, h - 10, sh(cloth, -0.16)); rr(g, x + 1, y + h - 6, w - 2, 1, sh(cloth, 0.3)); }
  };
  const plate = (g, x, y, w) => { rr(g, x, y - 1, w, 1, '#f4f0e6'); rr(g, x + 1, y, w - 2, 1, '#b8b4aa'); };
  // 布袋：上面束起來、下面鼓鼓的
  const sack = (g, x, y, w, h, c) => {
    const cx = x + w / 2;
    for (let k = 0; k < h; k++) {
      const u = k / (h - 1), q = u < 0.16 ? 0.34 + u : u < 0.3 ? 0.3 + (u - 0.16) * 3.4 : u > 0.9 ? 0.94 : 0.8 + 0.2 * Math.sin((u - 0.3) / 0.6 * Math.PI), hw = w / 2 * q, yy = y - h + k;
      rr(g, cx - hw, yy, hw * 2, 1, c); rr(g, cx - hw, yy, 2, 1, sh(c, 0.2)); rr(g, cx + hw - 3, yy, 3, 1, sh(c, -0.2));
    }
    rr(g, cx - w * 0.2, y - h * 0.84, w * 0.4, 1, '#8a5a34'); for (const [dx, a] of [[-0.2, 0.3], [0.1, 0.36], [0.26, 0.24]]) rr(g, cx + dx * w, y - h * 0.62, 1, h * a, sh(c, -0.13));
    rr(g, x + 1, y, w - 1, 1, 'rgba(0,0,0,0.25)');
  };
  // 近處的東西（攤子、蘆葦、樹……）另外畫一張，會動的東西畫完再蓋上去，船和水燈才不會跑到前面來
  const NEAR = {}, NC = {};
  const layer = () => { const c = PX.canvas(320, 180), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const near = (g, id) => { if (!NC[id]) { const [c, q] = layer(); NEAR[id](q, typeof exRand === 'function' ? exRand(id + '_near') : Math.random); NC[id] = c; } g.drawImage(NC[id], 0, 0); };
  // 照字串畫一小張圖（pal：字母 → 顏色）
  const stamp = (rows, pal) => { const c = PX.canvas(Math.max(...rows.map((r) => r.length)), rows.length), g = c.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) rr(g, x, y, 1, 1, pal[r[x]]); }); return c; };
  const basket = (g, x, y, w, h, c) => { rr(g, x, y - h, w, h, c); rr(g, x - 1, y - h, w + 2, 1, sh(c, 0.3)); for (let k = 1; k < w; k += 2) rr(g, x + k, y - h + 1, 1, h - 1, sh(c, -0.22)); for (let k = 2; k < h; k += 3) rr(g, x, y - h + k, w, 1, sh(c, -0.12)); };

  // ---------- 會動的小東西 ----------
  const smoke = (g, x, y, t, o) => {   // 往上飄的熱氣
    o = o || {};
    const n = o.n || 8, H = o.h || 26, c = o.c || '#ffffff', a = o.a == null ? 0.34 : o.a;
    g.fillStyle = c;
    for (let i = 0; i < n; i++) {
      const u = mod(t * (o.v || 0.3) + i / n, 1), w = 2 + u * (o.w || 6);
      g.globalAlpha = a * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u);
      g.fillRect(R0(x + sin(t * 1.1 + i * 2.1) * (1 + u * 4) + (o.dx || 0) * u - w / 2), R0(y - u * H), R0(w), 2);
    }
    g.globalAlpha = 1;
  };
  const flame = (g, x, y, w, h, t, s) => {
    for (let i = 0; i < w; i++) {
      const u = 1 - Math.abs(i / (w - 1) * 2 - 1), k = Math.max(1, R0(h * (0.35 + 0.65 * u) * (0.7 + 0.3 * sin(t * 9 + i * 1.9 + (s || 0)))));
      rr(g, x + i, y - k, 1, k, '#e8501a'); if (k > 2) rr(g, x + i, y - R0(k * 0.66), 1, R0(k * 0.66), '#ff9a30'); if (k > 4) rr(g, x + i, y - R0(k * 0.34), 1, R0(k * 0.34), '#ffe488');
    }
  };
  const glow = (g, x, y, r, c, a) => { const ga = g.globalAlpha; g.globalAlpha = 1; Entry201.soft(g, x, y, r, c, a); g.globalAlpha = ga; };   // v201：用點陣散開，跟其他燈一樣
  // 飄下來的東西（花瓣、落葉、雪）
  const fall = (g, t, n, cs, o) => {
    for (let i = 0; i < n; i++) {
      const v = (o.v || 10) * (0.6 + hs(i, 3) * 0.8), y = mod(hs(i, 1) * 200 + t * v, 200) - 10;
      const x = mod(hs(i, 2) * 340 + t * (o.dx || 0) * (0.6 + hs(i, 4) * 0.8) + sin(t * (0.8 + hs(i, 5)) + i) * (o.sway || 5), 340) - 10;
      if (o.top != null && y < o.top) continue;
      const big = hs(i, 6) < (o.big || 0.3), f = o.turn && sin(t * 3 + i * 2) > 0;
      g.fillStyle = cs[i % cs.length]; g.fillRect(R0(x), R0(y), big ? (f ? 1 : 2) : 1, big ? (f ? 2 : o.turn ? 1 : 2) : 1);
    }
  };
  // 飄動的布：左上角 (x, y)、寬 w、高 h，越往下擺得越大
  const cloth = (g, x, y, w, h, c, t, s, o) => {
    o = o || {};
    const hi = sh(c, 0.24), lo = sh(c, -0.24);
    for (let k = 0; k < h; k++) {
      const u = k / h, dx = sin(t * (o.v || 1.4) + s + u * 2.4) * (o.a || 3) * u * u;
      rr(g, x + dx, y + k, w, 1, c);
      for (let q = 0; q < w; q += 5) { rr(g, x + dx + q, y + k, 1, 1, hi); if (q + 3 < w) rr(g, x + dx + q + 3, y + k, 1, 1, lo); }
    }
    if (o.hem) rr(g, x + sin(t * (o.v || 1.4) + s + 2.4) * (o.a || 3), y + h - 2, w, 1, o.hem);
  };
  // 旗子：旗桿頂 (x, y)，往右飄
  const pennant = (g, x, y, w, h, c, t, s) => {
    for (let i = 0; i < w; i++) {
      const u = i / w, dy = sin(t * 3.4 + s - i * 0.5) * 1.6 * u, hh = Math.max(1, R0(h * (1 - u * 0.75)));
      rr(g, x + i, y + dy + (h - hh) / 2, 1, hh, i < 2 ? sh(c, 0.3) : sin(t * 3.4 + s - i * 0.5) > 0.3 ? sh(c, 0.16) : c);
    }
  };

  // ---------- 一、上巳：桃花溪畔 ----------
  // 2026-12-28 重畫：對岸一整片開花的桃樹和踏青的人，溪水從中間彎過去，近岸的草地上鋪著草蓆、長著艾草
  const cy = (x) => 122 + sin(x / 44 + 0.6) * 6, ch = (x) => 8.5 + sin(x / 61) * 2;   // 小溪的中線、半寬
  const PEACH_WATER = ['#2f6c88', '#4488a6', '#62a6c0', '#86c0d4', '#b0dae6', '#eefafc'], MUD_WATER = ['#6a4a28', '#8a6638', '#aa844e', '#c6a26a', '#dec08c', '#f4e2b8'];
  const peachStream = (g, pal, bed) => P().brook(g, (x) => cy(x) - ch(x), (x) => cy(x) + ch(x) + 1, pal, { seed: 7, bed, amp: 0.6, n: 0.7 });
  const peachSteps = (g, dk) => {   // 三塊踏腳石
    const B = P(), p = B.rampOf('#a8a69c');
    for (const [x, d] of [[226, -7], [220, -1], [213, 6]]) { const y = R0(cy(x) + d); rr(g, x - 6, y + 2, 13, 2, dk); for (let j = -3; j < 3; j++) { const w = R0(6.6 * Math.sqrt(1 - Math.pow((j + 0.5) / 3.6, 2))); for (let i = -w; i <= w; i++) rr(g, x + i, y + j, 1, 1, B.pick(p, 0.76 - i / 24 - j * 0.06 - (j > 1 ? 0.34 : 0) + (B.vnoise((x + i) * 0.3, y + j, 4) - 0.5) * 0.3, x + i, y + j)); } }
  };
  const peachBank = (g, R) => {
    const B = P(), S = { day: true, season: 0 }, leaf = B.leafPal('peach', 0, true), far = leaf.map((c) => B.mix(c, '#d8d4e4', 0.34));
    B.ditherGrad(g, 0, 92, ['#5a9ad6', '#86bce4', '#bcdcee', '#f4eee2']);
    B.cloud(g, -14, 16, 96, 15, '#ffffff', '#ecf2fa', '#c0d2e6'); B.cloud(g, 262, 52, 70, 12, '#ffffff', '#f0f2f6', '#cad6e4'); B.cloud(g, 118, 60, 76, 9, '#ffffff', '#f4f2f2', '#d6dce8');
    B.peaks(g, R, 86, 36, '#84a8b8', { lit: '#a8c6cc', dark: '#6088a0', mist: '#f0ece6', mistH: 16, mistA: 0.55, count: 4 });
    B.peaks(g, R, 92, 15, '#7aa07c', { lit: '#a0c090', dark: '#587e62', mist: '#ecf0dc', mistH: 6, mistA: 0.35, count: 6 });
    // 對岸的草坡和桃花林：遠的小、近的大
    B.bankGrass(g, (x) => 90 + sin(x / 50) * 1.6, (x) => cy(x) - ch(x), { ...S, seed: 21, hz: 74, bloom: 1.6 });
    for (const [x, y, h, s] of [[-4, 94, 30, 4], [52, 92, 26, 7], [104, 94, 28, 3], [146, 92, 24, 9], [186, 93, 28, 5], [240, 92, 26, 8], [284, 94, 30, 2], [322, 93, 28, 6]]) B.bough(g, x, y, h, '#7a5a54', { seed: s, leaf: far, depth: 3, size: h * 0.2, w: 2.4 });
    for (const [x, y, h, s, d] of [[34, 105, 47, 11, 0.1], [92, 103, 40, 14, -0.08], [203, 103, 42, 12, 0.1], [262, 106, 50, 17, -0.12], [306, 105, 44, 13, 0.06]]) { g.save(); g.globalAlpha = 0.28; for (let k = 0; k < 4; k++) rr(g, x - h * 0.4 + k * 3, y - 1 + k, h * 0.84 - k * 4, 1, '#24482c'); g.restore(); B.bough(g, x, y, h, '#5e3e36', { seed: s, leaf, lean: d, depth: 3, size: h * 0.21, w: 3.6 }); }
    for (let i = 0; i < 130; i++) { const x = R() * 320, y = 97 + R() * 16; if (y < cy(x) - ch(x) - 1) rr(g, x, y, 1 + (R() < 0.3 ? 1 : 0), 1, R() < 0.5 ? '#f6bcd0' : '#ffe6ee'); }   // 樹下落的花瓣
    // 對岸踏青的人（放風箏的三個，手的位置跟風箏線對得上）
    for (const [x, y, k] of [[119, 103, 2], [127, 104, 10], [157, 103, 3], [169, 102, 5], [178, 103, 4], [69, 103, 9], [235, 105, 6], [146, 106, 8]]) { g.save(); g.globalAlpha = 0.3; rr(g, x - 1, y, 8, 1, '#24482c'); g.restore(); fan(g, x, y, k); }
    peachStream(g, PEACH_WATER, '#a8a48e'); B.flipAt(g, (x) => cy(x) - ch(x), (x) => ch(x) * 1.8, { a: 0.62, tint: '#5aa0bc', ta: 0.26, seed: 6, sq: 2.8 });
    peachSteps(g, PEACH_WATER[0]); peachRocks(g);
    // 近岸：草、野花、一叢一叢的艾草
    B.bankGrass(g, (x) => cy(x) + ch(x) + 1, () => 180, { ...S, seed: 9, hz: 96, soil: false, n: 1.15, bloom: 1.7 }); for (let x = 0; x < 320; x++) { const y = R0(cy(x) + ch(x)) + 1; rr(g, x, y, 1, 1, '#6e5c40'); if (B.vnoise(x * 0.2, 3, 5) > 0.4) rr(g, x, y + 1, 1, 1, '#8a7450'); }
    peachRocks(g, true); for (const [x, y, h] of [[98, 154, 12], [70, 157, 14], [292, 159, 14], [84, 167, 16], [58, 171, 17], [276, 173, 17]]) B.mugwort(g, x, y, h, { seed: x });
    for (let i = 0; i < 60; i++) rr(g, R() * 320, 142 + R() * 36, 2, 1, i & 1 ? '#f8c4d6' : '#ffeaf0');
    peachMat(g); peachWillow(g);
  };
  const peachWillow = (g) => P().riverWillow(g, 9, 149, 112, { day: true, season: 0, seed: 5, lean: 1, drop: 140, wide: 0.86 });   // 左邊的老柳樹
  // 兩岸的石頭
  const peachRocks = (g, near, wet = '#2e6680') => { const B = P(), H = B.hash; for (let i = 0; i < 26; i++) { const x = 6 + H(i, 1, 4) * 308; if ((i % 5 > 1) !== !!near || (near && x > 208 && x < 236)) continue; const w = 5 + H(i, 2, 4) * 8, h = w * 0.62, y = near ? cy(x) + ch(x) + 2 + H(i, 3, 4) * 2 : cy(x) - ch(x) + 2; B.reliefShape(g, [[x - w * 0.6, y], [x - w * 0.46, y - h * 0.7], [x - w * 0.06, y - h], [x + w * 0.4, y - h * 0.72], [x + w * 0.62, y]], B.rampOf(i % 3 ? '#9c9a90' : '#8a8c8e'), { r: 4, tex: (a, b, t) => t + (B.vnoise(a * 0.3, b * 0.4, i) - 0.5) * 0.5 }); rr(g, x - w * 0.5, y - 1, w * 0.9, 1, near ? '#5e8a48' : wet); } };
  // 右邊的草蓆：酒壺、竹籃、一疊杯子、一碟青團
  const peachMat = (g) => {
    const B = P(), m = B.rampOf('#d0b678'); g.save(); g.globalAlpha = 0.26; rr(g, 230, 166, 66, 2, '#16301c'); g.restore();
    for (let k = 0; k < 11; k++) for (let i = 0; i < 64; i++) { const x = 220 + k + i, y = 155 + k; rr(g, x, y, 1, 1, B.pick(m, k === 0 || k === 10 || i === 0 || i === 63 ? 0.94 : (k === 2 || k === 8) ? 0.3 : 0.6 + (((i >> 1) + (k >> 1)) & 1 ? 0.12 : -0.1) + (B.vnoise(i * 0.2, k * 0.4, 3) - 0.5) * 0.3, x, y)); }
    B.basket(g, 275, 161, 7, '#a8804a', { h: 9 }); B.foliage(g, [[272, 151, 4, 2], [278, 150, 4, 3]], ['#3a6238', '#568450', '#7caa6a', '#a8cc90', '#d4e8bc'], 3); BGX.line(g, 268, 152, 275, 142, '#7a5a30', 1); BGX.line(g, 275, 142, 282, 152, '#7a5a30', 1);
    const jr = B.rampOf('#dcd8cc'); for (let j = 0; j < 9; j++) { const w = j < 2 ? 1.6 : 2.4 + sin((j - 1) / 8 * Math.PI) * 1.6; for (let i = -R0(w); i <= R0(w); i++) rr(g, 248 + i, 152 + j, 1, 1, B.pick(jr, 0.8 - i * 0.12 - (j === 8 ? 0.3 : 0), i, j)); } rr(g, 246, 155, 5, 1, '#4a6e9c'); rr(g, 247, 150, 3, 2, '#c84a34'); rr(g, 252, 155, 2, 1, '#dcd8cc'); rr(g, 253, 154, 1, 1, '#f4f0e6');
    for (const x of [256, 260, 264]) { rr(g, x, 158, 3, 2, '#b8482e'); rr(g, x, 157, 3, 1, '#f0a478'); } rr(g, 238, 162, 9, 1, '#e8e4d8'); rr(g, 239, 163, 7, 1, '#a8a498'); for (const [x, y] of [[238, 160], [241, 160], [244, 160], [240, 158], [243, 158]]) { rr(g, x, y, 3, 2, '#5e9a4a'); rr(g, x, y, 2, 1, '#a0d07c'); }
  };
  const kite = (g, t, x, y, bx, by, kind) => {
    const dx = sin(t * 0.7 + x) * 9, dy = sin(t * 0.9 + x * 2) * 5, px = x + dx, py = y + dy;
    g.globalAlpha = 0.5; const n = 30; for (let i = 0; i <= n; i++) { const u = i / n; rr(g, px + (bx - px) * u, py + (by - py) * u + sin(u * Math.PI) * 9, 1, 1, '#5a5a62'); } g.globalAlpha = 1;
    if (kind === 0) {   // 燕子
      rr(g, px - 9, py - 2, 18, 2, '#2e3440'); rr(g, px - 11, py - 3, 4, 2, '#2e3440'); rr(g, px + 7, py - 3, 4, 2, '#2e3440'); rr(g, px - 2, py - 4, 4, 9, '#f4f0e4'); rr(g, px - 2, py - 5, 4, 2, '#2e3440');
      rr(g, px - 1, py - 1, 2, 2, '#d8402e'); rr(g, px - 4, py + 5, 2, 5, '#2e3440'); rr(g, px + 2, py + 5, 2, 5, '#2e3440'); rr(g, px - 7, py - 1, 3, 1, '#d8402e'); rr(g, px + 4, py - 1, 3, 1, '#d8402e');
    } else if (kind === 1) {   // 蜈蚣
      for (let i = 9; i >= 0; i--) { const qx = px + i * 4.5, qy = py + sin(t * 2.4 - i * 0.7) * 2.4 + i * 1.6; ell(g, qx, qy, i ? 2 : 3, i ? 2 : 3, i === 0 ? '#e8402e' : i % 2 ? '#f0c040' : '#4a9a5a'); }
      rr(g, px - 2, py - 1, 1, 1, '#ffffff'); rr(g, px + 1, py - 1, 1, 1, '#ffffff');
    } else {   // 菱形
      for (let k = -5; k <= 5; k++) { const w = 5 - Math.abs(k); rr(g, px - w, py + k, w * 2 + 1, 1, k < 0 ? '#e86a4a' : '#f0b848'); } rr(g, px, py - 5, 1, 11, '#8a3a2a');
      for (let k = 0; k < 9; k++) rr(g, px + sin(t * 3 - k * 0.6) * 2, py + 6 + k, 1, 1, k % 3 ? '#d8d0c0' : '#e8402e');
    }
  };

  // 龍舟的木雕龍頭（側面、朝右）：(ox, oy) 是脖子跟船接起來的地方，s 是大小（1 是船棚裡那一顆，約 100×84）。C 給紅（或藍）、金、綠三種漆的顏色，o.eye：'wood' 還沒點、'lit' 點好了
  const LAC = {
    red: ['#47100f', '#7a1d19', '#ae2c22', '#d2402c', '#ec6a46', '#ffb994'], blue: ['#12224a', '#1e3a72', '#2e5a9c', '#4680c2', '#74abde', '#c0e0f8'],
    gold: ['#5c3412', '#93601e', '#c68e2e', '#e8b944', '#fbe07c', '#fff7cc'], green: ['#12331f', '#1c5231', '#2c7843', '#4a9d57', '#82c674', '#caedae'],
    bone: ['#6a4c36', '#a88a66', '#d8c096', '#f0e2c0', '#fdf6e2', '#ffffff'], mouth: ['#24060a', '#3e0c10', '#5e1416', '#80201e', '#a4362c', '#c85a44'], wood: ['#6e4c2c', '#9a7044', '#c09a68', '#dcbc8a', '#f0dab0', '#fff2d4'],
  };
  // 魚鱗：回傳這一點的亮度要加多少（邊緣暗、中間亮）；gold 傳回 1 就描金
  const scaleAt = (x, y, w, h) => { const row = Math.floor(y / h), fx = mod(x + (row & 1) * w / 2, w) - w / 2, fy = y - row * h, d = Math.hypot(fx / (w / 2), (fy - h * 0.1) / h); return d > 0.98 ? -0.34 : d > 0.74 ? 0.9 : 0.1 - d * 0.16; };
  const dragonHead = (g, ox, oy, s, C, o = {}) => {
    const B = P(), T = (L) => L.map((q) => [ox + q[0] * s, oy + q[1] * s, q[2]]), rel = (L, pal, op) => B.reliefShape(g, T(L), pal, Object.assign({ r: 6 * s }, op)), big = s > 0.8, N = B.vnoise;
    const lock = (x, y, a, len, w, pal, op) => {   // 一撮鬃毛、鬍子：根粗尾尖，尾巴往一邊勾（op.cu 正的往左手邊勾）
      const dx = Math.cos(a), dy = Math.sin(a), nx = dy, ny = -dx, cu = len * ((op && op.cu) == null ? 0.34 : op.cu), at = (u, v) => [x + dx * len * u + nx * v, y + dy * len * u + ny * v];
      rel([at(0, w), at(0.45, w * 0.9 + cu * 0.12), at(0.8, w * 0.4 + cu * 0.5), [...at(1, cu), 1], at(0.72, -w * 0.3 + cu * 0.16), at(0.4, -w * 0.9), at(0, -w)], pal, Object.assign({ r: 3 * s, k: 0.5, base: 0.46 }, op));
    };
    // 後面：鬃毛、鹿角
    for (const [x, y, a, l, w] of [[4, 0, 2.9, 15, 4.2], [5, -9, 3.0, 17, 4.6], [6, -18, 3.12, 19, 4.8], [7, -27, 3.24, 21, 5], [8, -36, 3.36, 22, 5], [10, -45, 3.5, 22, 5], [14, -52, 3.7, 19, 4.4]]) lock(x, y, a, l, w, C.green);
    for (const [x, y, a, l, w] of [[6, -5, 3.0, 9, 2.6], [8, -22, 3.2, 11, 3], [10, -40, 3.4, 12, 3]]) lock(x, y, a, l, w, C.gold);
    const horn = (dx, dy, pal) => { rel([[18 + dx, -55 + dy], [13 + dx, -64 + dy], [3 + dx, -71 + dy], [-9 + dx, -73 + dy, 1], [0 + dx, -76 + dy], [6 + dx, -75 + dy], [5 + dx, -83 + dy, 1], [11 + dx, -73 + dy], [19 + dx, -66 + dy], [24 + dx, -56 + dy]], pal, { r: 3 * s, k: 0.5, base: 0.5, tex: (x, y, t) => t + (big && (x + y * 2) % 7 === 0 ? -0.2 : 0) }); };
    horn(7, 2, C.gold.map((c) => sh(c, -0.24))); 
    // 脖子：魚鱗，前面一節一節的腹甲
    const inBelly = (x, y) => { const u = (y - oy) / s, f = 31 + Math.cos((u + 8) / 9) * -1.5 + (u > -8 ? (u + 8) * 0.5 : 0); return (x - ox) / s > f - 9; };
    rel([[-8, 7, 1], [1, -4], [6, -16], [7, -30], [8, -46], [24, -50], [38, -38], [36, -24], [32, -15], [32, -6], [36, 0, 1], [28, 7, 1]], C.red, { r: 8 * s, tex: (x, y, t, D) => {
      if (inBelly(x, y)) { const v = mod(y - oy + (x - ox) * 0.42, 5 * s < 3 ? 3 : 5 * s); return v < 1 ? C.gold[0] : B.pick(C.gold, t + 0.1 + (v < 2 ? 0.22 : 0) - v * 0.05, x, y); }
      const q = scaleAt(x - ox, y - oy + (x - ox) * 0.16, big ? 8 : 5, big ? 5 : 3.4); return q > 0.5 ? B.pick(C.gold, t + 0.02, x, y) : t + q;
    } });
    // 耳朵旁邊的扇鰭
    rel([[20, -30], [12, -24], [2, -20, 1], [6, -29], [-4, -31, 1], [5, -36], [-3, -43, 1], [9, -43], [18, -44]], C.green, { r: 4 * s, base: 0.5, tex: (x, y, t) => { const a = Math.atan2(y - oy + 36 * s, x - ox - 22 * s); return Math.abs(mod(a * 5, 1) - 0.5) < 0.12 ? t - 0.28 : t + 0.04; } });
    // 嘴裡面、舌頭
    rel([[28, -36], [50, -41], [74, -43], [73, -33], [60, -24], [40, -23]], C.mouth, { r: 9 * s, k: 0.2, base: 0.3 });
    rel([[36, -27], [48, -31], [58, -31], [66, -36], [71, -36], [66, -30], [56, -26], [44, -24]], C.red, { r: 3 * s, base: 0.62 });
    // 下巴和下面的牙
    const tooth = (x, y, w, h) => { for (let j = 0; j < Math.abs(h) * s; j++) { const u = j / (Math.abs(h) * s), ww = Math.max(1, R0(w * s * (1 - u))), yy = R0(oy + y * s + (h > 0 ? j : -j)), xx = R0(ox + x * s - ww / 2); for (let i = 0; i < ww; i++) rr(g, xx + i, yy, 1, 1, C.bone[i === 0 ? 5 : i > ww * 0.6 ? 2 : 4]); } };
    for (const [x, h] of [[44, 4], [49, 4.4], [54, 4.6], [59, 5], [64, 7]]) tooth(x, -25 - (x - 44) * 0.26, 4, -h);
    rel([[22, -32], [32, -27], [46, -25], [58, -27], [68, -34], [74, -35], [74, -28], [67, -20], [55, -15], [40, -14], [27, -18], [20, -25]], C.red, { r: 6 * s, tex: (x, y, t, D) => (D > 1.4 * s && D < 2.6 * s && (y - oy) / s < -21 && (x - ox) / s > 34 ? B.pick(C.gold, t + 0.1, x, y) : t) });
    // 下巴的鬍子
    for (const [x, y, a, l, w, c] of [[62, -20, 1.72, 15, 2.6, 0], [56, -18, 1.86, 19, 3, 1], [49, -17, 1.98, 22, 3.2, 0], [42, -17, 2.1, 20, 3, 1], [36, -19, 2.2, 15, 2.8, 0]]) lock(x, y, a, l, w, c ? C.gold : C.green, { k: 0.5, cu: -0.3 });
    // 頭：額頭、鼻梁、捲起來的鼻頭
    rel([[9, -34], [10, -46], [16, -55], [26, -60], [38, -60], [47, -56], [56, -53], [64, -55], [71, -60], [79, -59], [84, -53], [83, -46], [77, -42], [66, -41], [52, -39], [42, -36], [33, -29], [22, -26], [13, -28]], C.red, { r: 8 * s, base: 0.54, tex: (x, y, t, D) => {
      const u = (x - ox) / s, v = (y - oy) / s; if (u < 26 && v > -52 && D > 2) { const q = scaleAt(x - ox, y - oy, big ? 7 : 5, big ? 4.4 : 3.4); if (q > 0.5) return B.pick(C.gold, t, x, y); return t + q; }
      const lip = u > 42 && v > -45 + Math.max(0, (52 - u) * 0.3) && D < 3.4 * s; if (lip) return B.pick(C.gold, t + 0.18, x, y); return t; } });
    // 上面的牙
    for (const [x, w, h] of [[46, 4, 4], [51, 4, 5], [56, 4, 5], [61, 4.4, 6], [67, 5, 10], [73, 4, 6], [78, 3.6, 5]]) tooth(x, -40.5 - (x > 70 ? 0.6 : 0) + (52 - Math.min(52, x)) * 0.4, w, h);
    // 鼻梁上的金色雲紋、鼻孔
    const curl = (cx, cy, r, pal) => { for (let a = 0; a < 7.6; a += 0.5 / Math.max(1, r * s)) { const q = r * (1 - a / 9.4); const x = ox + (cx + Math.cos(a - 1.2) * q) * s, y = oy + (cy + Math.sin(a - 1.2) * q) * s; rr(g, x, y, big ? 2 : 1, big ? 2 : 1, pal[2]); rr(g, x, y, 1, 1, pal[4]); } };
    curl(75, -51, 5.4, C.gold); ell(g, ox + 76 * s, oy - 50 * s, Math.max(1, R0(1.6 * s)), Math.max(1, R0(1.2 * s)), C.red[0]); curl(24, -38, 5.4, C.gold);
    for (const [x, y] of [[52, -50], [57, -49], [62, -50]]) { rel([[x - 3, y + 2], [x, y - 2], [x + 3, y + 1], [x, y + 3]], C.gold, { r: 2 * s, base: 0.66, line: 0 }); }
    // 眼眶、眉毛、耳朵、前面那一支角
    rel([[28, -48], [32, -56], [41, -57], [48, -51], [44, -44], [34, -42]], C.gold, { r: 3 * s, base: 0.5 });
    rel([[31, -49], [34, -54], [40, -54.5], [45, -50.5], [41, -45.6], [35, -45]], o.eye === 'wood' ? C.wood : C.bone, { r: 6 * s, k: 0.3, base: 0.72, line: 0, tex: (x, y, t) => (o.eye === 'wood' ? t + (N(x * 0.24, y * 1.3, 5) - 0.5) * 0.4 - 0.06 : t) });
    if (o.eye === 'lit') { const ex = R0(ox + 38 * s), ey = R0(oy - 50 * s), q = s < 0.4 ? 1 : 2; rr(g, ex - q, ey - q, q * 2 + 1, q * 2, '#fffdf4'); rr(g, ex - q, ey - q - 1, q * 2 + 2, 1, '#1a0c0c'); rr(g, ex, ey - q + 1 - (q < 2 ? 1 : 0), q, q, '#140c0c'); }
    for (const [x, y, a, l, w] of [[33, -57, 3.7, 12, 2.6], [40, -59, 4.0, 11, 2.6], [47, -56, 4.4, 9, 2.4]]) lock(x, y, a, l, w, C.green, { base: 0.58 });
    rel([[27, -56], [36, -61], [46, -59], [53, -53, 1], [44, -55], [35, -55]], C.gold, { r: 2.4 * s, base: 0.6 });
    rel([[20, -52], [12, -58], [2, -60, 1], [6, -52], [14, -46], [21, -46]], C.red, { r: 4 * s, base: 0.56, tex: (x, y, t, D) => (D > 2.4 * s ? '#f0a08c' : t) });
    horn(0, 0, C.gold);
  };
  const LACQ = (k) => ({ red: LAC[k], gold: LAC.gold, green: LAC.green, bone: LAC.bone, mouth: LAC.mouth, wood: LAC.wood });
  // ---------- 二、端午：龍舟賽的河岸 ----------
  // 2026-12-28 重畫：對岸是一排靠水的房子、柳樹、擠在石堤上看熱鬧的人；龍舟用船棚裡那顆木雕龍頭（縮小）
  // 看熱鬧的人：兩頭身的小人，8 格高，cheer 舉手
  const fan = (g, x, y, k, dim) => {
    const cl = CLO[k % 7], c = dim ? P().mix(cl, '#4a5a78', 0.34) : cl, hr = ['#2a1c18', '#3a2a22', '#1e1a20', '#5a4a40'][(k >> 2) % 4], sk = dim ? '#c09c86' : ['#f0ccaa', '#e4b890', '#f6d6b8'][k % 3], hat = k % 11 === 3, bun = k % 7 === 2;
    rr(g, x, y - 4, 5, 4, c); rr(g, x, y - 4, 1, 4, sh(c, 0.26)); rr(g, x + 4, y - 4, 1, 4, sh(c, -0.28)); rr(g, x + 2, y - 4, 1, 2, sh(c, 0.4));
    rr(g, x, y - 8, 5, 2, hr); rr(g, x + 1, y - 9, 3, 1, hr); rr(g, x, y - 6, 1, 1, hr); rr(g, x + 4, y - 6, 1, 1, hr); rr(g, x + 1, y - 7, 3, 1, sk); rr(g, x + 1, y - 6, 3, 2, sk); rr(g, x + 1, y - 6, 1, 1, '#2a1c1c'); rr(g, x + 3, y - 6, 1, 1, '#2a1c1c');
    if (bun) rr(g, x + 1, y - 10, 2, 1, hr); if (hat) { rr(g, x - 1, y - 8, 7, 1, '#d8b870'); rr(g, x + 1, y - 10, 3, 2, '#e8cc8a'); rr(g, x - 1, y - 7, 7, 1, '#a88448'); }
    if (k % 3 === 0) { rr(g, x - 1, y - 7, 1, 4, c); rr(g, x - 1, y - 8, 1, 1, sk); } if (k % 4 === 1) { rr(g, x + 5, y - 7, 1, 4, c); rr(g, x + 5, y - 8, 1, 1, sk); if (k % 8 === 1) { rr(g, x + 5, y - 13, 1, 5, '#6a4a30'); rr(g, x + 6, y - 13, 4, 3, ['#d8402e', '#e8b840', '#4a9a5a'][k % 3]); } }
  };
  // 對岸（整條 640 寬，頭尾接得起來）：q 是 320×180 的紙，X0 是紙的左邊在整條岸上的位置；石堤頂 y 92、水線 y 101
  const RY = 92;
  const raceBank = (q, X0, o = {}) => {
    const B = P(), at = (x, w, f) => { for (const v of [x - X0, x - X0 + 640, x - X0 - 640]) if (v > -w - 30 && v < 350) f(v); }, skip = (x, w) => o.gap && x + w > o.gap[0] && x < o.gap[1], S = { day: true, season: 1 };
    for (let i = 0; i < 26; i++) at(i * 25 + hs(i, 71) * 12, 20, (x) => B.foliage(q, [[x, RY - 10 - hs(i, 72) * 5, 14 + hs(i, 73) * 5, 9 + hs(i, 74) * 4]], ['#2c5a48', '#3c7450', '#549058', '#76ac66', '#a0c880'], i));
    [[4, 38, 26, { two: 1, gable: 1, seed: 7 }], [52, 30, 17, { wall: 'planks', shop: 1, lit: 1, seed: 5 }], [120, 40, 27, { two: 1, seed: 11 }], [170, 28, 17, { seed: 4 }], [206, 34, 25, { two: 1, gable: 1, seed: 13 }], [290, 42, 28, { two: 1, shop: 1, lit: 1, seed: 2 }], [342, 26, 17, { wall: 'planks', seed: 8 }], [398, 38, 26, { two: 1, gable: 1, seed: 9 }], [444, 30, 18, { shop: 1, lit: 1, seed: 15 }], [510, 40, 27, { two: 1, seed: 3 }], [560, 28, 17, { seed: 6 }], [598, 30, 24, { two: 1, gable: 1, seed: 21 }]]
      .forEach(([x, w, h, k]) => at(x, w, (v) => { if (!skip(v, w)) B.riverHouse(q, R0(v), RY + 1, w, h, { ...S, lit: false, ...k }); }));
    [[98, 46, 5], [262, 50, 9], [374, 44, 4], [488, 48, 12], [634, 44, 7]].forEach(([x, h, sd]) => at(x, 40, (v) => { if (!skip(v - 20, 40)) B.riverWillow(q, R0(v), RY + 2, h, { ...S, seed: sd, lean: sd & 1 ? 1 : -1, drop: RY - 8 }); }));
    B.quayWall(q, 0, 320, RY, RY + 10, '#a89c8c', { seed: 6, rh: 4, bw: 12, cap: 2, moss: '#6a8450' });
    for (let i = 0; i < 118; i++) at(i * 5.42 + hs(i, 5) * 3, 10, (x) => { if (!skip(x, 6)) fan(q, R0(x), RY - 3 - (i & 1), Math.floor(hs(i, 6) * 60), true); });
    for (let i = 0; i < 112; i++) at(i * 5.71 + hs(i, 8) * 3, 10, (x) => { if (!skip(x, 6)) fan(q, R0(x), RY + 1, Math.floor(hs(i, 9) * 60)); });
    // 一根一根的竹旗桿，桿子中間拉一串三角小旗
    for (let i = 0; i < 8; i++) at(i * 80 + 20, 90, (x) => { if (skip(x, 4)) return; const c = ['#d8402e', '#e8b840', '#3f9a5a', '#4a72b8'][i % 4], px = R0(x); for (let y = RY - 48; y < RY; y++) { rr(q, px, y, 1, 1, y % 9 === 0 ? '#8a7434' : '#d0b468'); rr(q, px + 1, y, 1, 1, '#8a7434'); }
      for (let j = 0; j < 26; j++) { const w = 9 - (j > 20 ? (j - 20) : 0) + R0(sin(j * 0.36 + i) * 0.8); rr(q, px + 2, RY - 46 + j, w, 1, j % 25 < 2 ? sh(c, 0.4) : c); rr(q, px + 2, RY - 46 + j, 1, 1, sh(c, 0.4)); rr(q, px + 1 + w, RY - 46 + j, 1, 1, sh(c, -0.3)); if (j > 5 && j < 17 && (j - 5) % 4 < 2) rr(q, px + 4, RY - 46 + j, 4, 1, '#ffeeb0'); }
      if (!o.gap) for (let k = 4; k < 78; k++) { const y = RY - 47 + sin(k / 80 * Math.PI) * 9; rr(q, px + k, y, 1, 1, '#c8b48a'); if (k % 7 < 4) rr(q, px + k, y + 1, 1, [4, 3, 2, 1][k % 7], ['#e85a40', '#f0c850', '#58a868', '#5a8ad0'][(k / 7 | 0) % 4]); } });
  };
  // 對岸那一排的倒影：y0 是水線，一列一列往下抄，越遠越淡、左右晃一點
  const bankFlip = (q, src, w, h, y0, tint) => { for (let k = 0; k < h; k++) { q.globalAlpha = 0.62 * Math.pow(1 - k / h, 0.9) * (k % 3 === 2 ? 0.7 : 1); q.drawImage(src, 0, y0 - 1 - k * 2, w, 1, R0(sin(k * 1.3) * 1.2), k, w, 1); } q.globalAlpha = 0.34; q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; };
  const raceSky = (g, R, o) => {
    const B = P(); B.ditherGrad(g, 0, 92, ['#3f86ce', '#6cb0e4', '#aed8ee', '#ecf0dc']); o.cl.forEach((c) => B.cloud(g, ...c, '#ffffff', '#e8f2fa', '#b8d0e4'));
    B.peaks(g, R, 88, 40, '#7ea6b8', { lit: '#a2c4cc', dark: '#5e889e', mist: '#e4eee8', mistH: 14, mistA: 0.5, count: 4 });
  };
  const dragonRace = (g, R) => {
    const B = P(); raceSky(g, R, { cl: [[104, 14, 74, 14], [204, 34, 60, 10], [270, 8, 54, 8]] });
    const [c, q] = layer(); raceBank(q, 92, { gap: [-40, 100] });
    // 左邊對岸的戲台（順水班唱戲的地方）：木頭台基、紅柱子、布幕、翹起來的屋頂
    B.foliage(q, [[2, 80, 12, 16], [96, 80, 12, 12]], ['#2c5a48', '#3c7450', '#549058', '#76ac66', '#a0c880'], 4);
    B.planks(q, 6, 80, 92, 93, '#8c5236', { bw: 6, seed: 3, eave: 3 }); rr(q, 4, 79, 90, 1, '#f0cc80'); rr(q, 4, 80, 90, 1, '#a8663c'); for (let x = 6; x < 92; x++) { const l = 5 + R0(Math.abs(sin((x - 6) / 86 * Math.PI * 7)) * 3); for (let j = 0; j < l; j++) rr(q, x, 81 + j, 1, 1, j === l - 1 ? '#f0c850' : (x % 5 === 0 ? '#92221e' : j < 1 ? '#7a1a1a' : '#c8382c')); }
    B.plaster(q, 16, 50, 82, 80, '#ead6a4', { seed: 6, eave: 5, damp: 0 }); for (let y = 52; y < 80; y++) for (let x = 25; x < 74; x++) { const d = Math.hypot(x - 49.5, y - 65), w = 71 + sin(x * 0.7) * 1.2, w2 = 75 + sin(x * 0.55 + 2) * 1.4; if (y >= w2) rr(q, x, y, 1, 1, y < w2 + 1 ? '#f4fbf4' : '#2f6e94'); else if (y >= w) rr(q, x, y, 1, 1, y < w + 1 ? '#f4fbf4' : '#5aa0b8'); else if (d < 8) rr(q, x, y, 1, 1, d > 7 ? '#a8281e' : x + y < 112 ? '#e86848' : '#d0402e'); }   // 布幕上畫的紅日和海浪
    for (const [a, b] of [[14, 24], [74, 84]]) for (let x = a; x < b; x++) for (let y = 50; y < 80; y++) rr(q, x, y, 1, 1, ['#7a1c1a', '#a42c26', '#c83c30', '#e25a44'][Math.max(0, Math.min(3, Math.floor(1.8 + sin((x - a) * 1.3) * 1.5)))]); for (let x = 14; x < 84; x++) { const l = 5 + R0(Math.abs(sin((x - 14) / 70 * Math.PI * 6)) * 3); for (let j = 0; j < l; j++) rr(q, x, 50 + j, 1, 1, j === l - 1 ? '#f4cc58' : x % 4 === 0 ? '#a42c26' : '#d8483a'); }
    for (const x of [11, 84]) { for (let y = 48; y < 80; y++) for (let i = 0; i < 4; i++) rr(q, x + i, y, 1, 1, ['#f07a5c', '#cc3c30', '#a42a26', '#6e1a1a'][i]); rr(q, x - 1, 77, 6, 3, '#a89c8c'); rr(q, x - 1, 77, 6, 1, '#d4c8b4'); }
    const act = (x, y, a, b, f) => { rr(q, x, y - 5, 5, 5, a); rr(q, x, y - 5, 1, 5, sh(a, 0.3)); rr(q, x + 4, y - 5, 1, 5, sh(a, -0.3)); rr(q, x + 1, y - 4, 3, 1, b); rr(q, x + 1, y - 8, 3, 3, '#f8e0cc'); rr(q, x + 1, y - 7, 1, 1, '#2a1c1c'); rr(q, x + 3, y - 7, 1, 1, '#2a1c1c'); rr(q, x, y - 11, 5, 3, b); rr(q, x + 2, y - 12, 1, 1, '#fff0b0'); if (f > 0) { rr(q, x + 5, y - 6, 4, 1, a); rr(q, x + 8, y - 6, 2, 4, '#fff4e4'); } else { rr(q, x - 4, y - 6, 4, 1, a); rr(q, x - 5, y - 6, 2, 4, '#fff4e4'); } };
    act(34, 79, '#4a7ac8', '#f0c850', 1); act(58, 79, '#e88aa8', '#7ad0c0', -1); rr(q, 27, 74, 4, 5, '#8a201c'); rr(q, 27, 73, 4, 1, '#f4e8cc');
    B.tiles(q, 0, 98, 34, 47, '#4c5a70', { inset: 16, curl: 4, pitch: 4, seed: 5 }); rr(q, 8, 47, 82, 2, '#a83a2c'); rr(q, 8, 47, 82, 1, '#e88a5a'); for (let x = 12; x < 90; x += 7) { rr(q, x, 48, 3, 2, '#f0c850'); rr(q, x, 49, 3, 1, '#a87a28'); } rr(q, 46, 28, 6, 3, '#4c5a70'); rr(q, 48, 25, 2, 3, '#f0c850'); for (const x of [18, 80]) B.lantern(q, x, 57, '#e0422e', true);
    g.drawImage(c, 0, 0);
    B.lake(g, R, 101, 180, '#94c8d8', '#2a6688', { mid: '#569cba', seed: 7 }); B.flip(g, 101, 40, { a: 0.62, tint: '#4a88a4', ta: 0.34, seed: 3 });
    for (let x = 0; x < 320; x++) if (hs(x >> 2, 14) > 0.4) { g.globalAlpha = 0.6; rr(g, x, 102, 1, 1, '#eefafa'); g.globalAlpha = 1; }
  };
  NEAR.dragon_race = (g, R) => {
    const B = P();
    // 近處的碼頭：石板地、靠水一排條石、繫船的木樁和粗繩
    B.flagstones(g, 149, '#b4a690', { seed: 6, moss: '#7a8a52', hz: 92, tw: 34 });
    for (let y = 143; y < 149; y++) for (let x = 0; x < 320; x++) { const b = Math.floor((x + 9) / 27), f = (x + 9) % 27; rr(g, x, y, 1, 1, B.pick(B.rampOf('#b0a28c'), y === 143 ? 0.96 : y < 146 ? 0.72 + (B.hash(b, 2, 5) - 0.5) * 0.24 + (B.vnoise(x * 0.2, y, 4) - 0.5) * 0.3 - (f < 1 ? 0.6 : 0) : 0.26 - (f < 1 ? 0.2 : 0), x, y)); }
    const post = (x) => { g.save(); g.globalAlpha = 0.3; rr(g, x - 2, 152, 15, 2, '#1a140e'); g.restore(); for (let y = 136; y < 153; y++) for (let i = 0; i < 7; i++) rr(g, x + i, y, 1, 1, B.pick(B.rampOf('#7c5a3a'), 0.9 - i * 0.13 + (B.vnoise(i, y * 0.2, x) - 0.5) * 0.3 - (y === 136 ? -0.1 : 0), x + i, y)); ell(g, x + 3, 136, 3, 1, '#c8a274'); for (const y of [141, 143, 145]) { rr(g, x - 1, y, 9, 1, '#e0cc98'); rr(g, x - 1, y + 1, 9, 1, '#9a8250'); } };
    const rope = (a, b) => { for (let x = a; x <= b; x++) { const u = (x - a) / (b - a), y = 142 + sin(u * Math.PI) * 9; rr(g, x, y, 1, 1, x % 3 ? '#e0cc98' : '#b89c64'); rr(g, x, y + 1, 1, 1, '#7a6438'); } }; rope(125, 201); rope(208, 243); for (const x of [118, 201]) post(x);
    // 左邊賣粽葉的攤子：成捆的粽葉、掛著的粽子、棉繩
    B.stall(g, 62, 162, 74, { roof: '#4a8a58', roof2: '#ece4c8', cloth: '#c8b07a', h: 54, seed: 3, goods: (q, a, b, y) => { for (let i = 0; i < 5; i++) { const x = a + i * 9, p = B.rampOf(i & 1 ? '#5a9048' : '#4a7e3e'); for (let j = 0; j < 9; j++) for (let k = 0; k < 8; k++) if (!(j === 0 && (k < 1 || k > 6))) rr(q, x + k, y - 9 + j, 1, 1, B.pick(p, 0.9 - k * 0.07 - (k % 2 ? 0.24 : 0) - j * 0.02, x + k, y - 9 + j)); rr(q, x, y - 6, 8, 1, '#f0e0b0'); rr(q, x, y - 3, 8, 1, '#c8b078'); } for (let i = 0; i < 3; i++) { ell(q, a + 50 + i * 5, y - 3, 2, 2, '#ece6d4'); rr(q, a + 48 + i * 5, y - 3, 5, 1, '#c8bfa4'); } } });
    for (let i = 0; i < 9; i++) { const x = 32 + i * 7.4, l = 4 + (i % 2) * 3, y = 124 + l; rr(g, x + 2, 122, 1, l + 2, '#e8dcb0'); for (let j = 0; j < 7; j++) { const w = 1 + j * 0.8; for (let k = 0; k < w * 2; k++) rr(g, x + 2.5 - w + k, y + j, 1, 1, j === 4 ? '#f0e0b0' : k < w ? '#7cae5a' : '#3f7038'); } }
    basket(g, 24, 170, 15, 9, '#b08a50'); for (let i = 0; i < 9; i++) { const x = 24 + (i % 5) * 3, y = 161 - (i > 4 ? 3 : 0); rr(g, x, y - 3, 4, 3, '#4a7e3e'); rr(g, x + 1, y - 4, 2, 1, '#86b868'); rr(g, x, y - 2, 4, 1, '#e8dcb0'); }
    // 右邊的大鼓（岸上開賽用的）
    g.save(); g.globalAlpha = 0.3; rr(g, 258, 160, 42, 3, '#1a140e'); g.restore(); const tm = B.rampOf('#8a5230');
    for (const [a, b] of [[263, 271], [292, 284]]) for (let y = 138; y < 161; y++) { const x = b + (a - b) * (y - 138) / 23; for (let i = 0; i < 4; i++) rr(g, x + i, y, 1, 1, B.pick(tm, 0.9 - i * 0.22, R0(x) + i, y)); } for (let y = 152; y < 155; y++) for (let x = 264; x < 295; x++) rr(g, x, y, 1, 1, B.pick(tm, 0.86 - (y - 152) * 0.24, x, y));
    const dr = ['#46100f', '#7a1c18', '#b0302a', '#d2483a', '#ee7a58', '#ffc0a0'], sk = ['#a88a5c', '#cdb484', '#e6d4a8', '#f4e8c8', '#fdf8e6', '#ffffff'];
    B.reliefShape(g, [[263, 134], [266, 124], [273, 119], [284, 119], [292, 124], [295, 134], [292, 144], [284, 149], [273, 149], [266, 144]], dr, { r: 5, base: 0.5 }); B.reliefShape(g, [[266, 134], [269, 125], [277, 121.4], [286, 125], [289, 134], [286, 143], [277, 146.6], [269, 143]], sk, { r: 4, k: -0.2, base: 0.62, line: 0 });
    for (let a = 0; a < 6.28; a += 0.32) { rr(g, 278 + Math.cos(a) * 13.6, 133.6 + sin(a) * 13.4, 2, 2, '#8a5a1c'); rr(g, 278 + Math.cos(a) * 13.6, 133.6 + sin(a) * 13.4, 1, 1, '#fbe07c'); } for (let a = 0; a < 6.28; a += 0.09) { rr(g, 277.5 + Math.cos(a) * 5, 134 + sin(a) * 5, 1, 1, '#d8a060'); } rr(g, 276, 133, 3, 3, '#c86a4a');
    BGX.line(g, 296, 160, 303, 142, '#c89a60', 2); rr(g, 302, 139, 4, 4, '#d84a38'); rr(g, 302, 139, 2, 2, '#ff9a80');
    // 旗桿（旗子在會動的那一層）
    for (const x of [6, 246, 312]) { for (let y = 72; y < 154; y++) for (let i = 0; i < 3; i++) rr(g, x - 1 + i, y, 1, 1, (y + x) % 13 === 0 ? '#7a6430' : ['#ecd890', '#c4a656', '#8e7434'][i]); rr(g, x - 1, 69, 3, 3, '#f0c850'); rr(g, x, 67, 1, 2, '#fff0b0'); for (let j = 0; j < 5; j++) rr(g, x - 4 + (j < 2 ? 1 : 0), 151 + j, 9 - (j < 2 ? 2 : 0), 1, B.pick(B.rampOf('#9a9184'), 0.9 - j * 0.16, x, 151 + j)); } rr(g, 298, 76, 15, 1, '#ecd890'); rr(g, 298, 77, 15, 1, '#8e7434');
  };
  // 河面上的龍舟（小的，往右划）：船身和龍頭畫一次存起來，划槳的人每一格畫
  const SMALL = {};
  const smallBoat = (c) => {
    if (SMALL[c]) return SMALL[c];
    const B = P(), L = LACQ(c === '#3a6ab0' ? 'blue' : 'red'), M = L.red, [cv, q] = layer(), gun = (x) => 40 - (x > 72 ? Math.pow((x - 72) / 24, 2) * 5 : x < 26 ? Math.pow((26 - x) / 18, 2) * 5 : 0), keel = (x) => 49 - (x > 64 ? Math.pow((x - 64) / 34, 2.4) * 9 : x < 30 ? Math.pow((30 - x) / 22, 2) * 7 : 0);
    dragonHead(q, 90, 38, 0.3, L, { eye: 'lit' });
    for (const [a, l, w] of [[3.6, 15, 2.4], [4.0, 17, 2.4], [4.4, 14, 2.2]]) { const dx = Math.cos(a), dy = sin(a); B.reliefShape(q, [[12 - dy * w, 37 + dx * w], [12 + dx * l * 0.6 - dy * w * 0.8, 37 + dy * l * 0.6 + dx * w * 0.8], [12 + dx * l, 37 + dy * l, 1], [12 + dx * l * 0.5 + dy * w, 37 + dy * l * 0.5 - dx * w], [12 + dy * w, 37 - dx * w]], a === 4.0 ? L.gold : L.green, { r: 2 }); }
    for (let x = 8; x < 97; x++) { const a = R0(gun(x)), b = keel(x); for (let y = a - 2; y < a; y++) rr(q, x, y, 1, 1, y === a - 2 ? L.gold[3] : '#5a3a24'); for (let y = a; y < b; y++) { const k = y - a, s = scaleAt(x, y - gun(x) - 1, 6, 3.4); rr(q, x, y, 1, 1, k === 0 ? L.gold[4] : y > b - 2 ? L.green[1] : y > b - 3 ? '#a8d0d4' : s > 0.5 ? B.pick(L.gold, 0.5, x, y) : B.pick(M, 0.7 - k * 0.07 + s, x, y)); } }
    return (SMALL[c] = cv);
  };
  const dboat = (g, x, y, t, c, s, empty) => {   // empty：停在岸邊，船上沒有人（v197）
    y = R0(y + R0(sin(t * 2.2 + s) * 0.8)); x = R0(x); const cv = smallBoat(c), oy = y - 40, ph = sin(t * 5.2 + s), blueB = c === '#3a6ab0', band = blueB ? '#4a8ae0' : '#e0402e';
    g.globalAlpha = 0.3; for (let k = 0; k < 4; k++) rr(g, x + 12 + k * 3, y + 9 + k, 76 - k * 6, 1, '#0e2c42'); g.globalAlpha = 0.3; for (let k = 0; k < 7; k++) g.drawImage(cv, 0, 48 - k, 120, 1, x + R0(sin(t * 3 + k) * 1.2), y + 10 + k, 120, 1); g.globalAlpha = 1;
    if (empty) { g.drawImage(cv, 0, 0, 130, 60, x, oy, 130, 60); for (let i = 0; i < 7; i++) { rr(g, x + 22 + i * 8, y - 3, 5, 1, '#e8c890'); rr(g, x + 22 + i * 8, y - 2, 5, 1, '#8a5e38'); } rr(g, x + 77, y - 6, 6, 5, '#a82822'); rr(g, x + 77, y - 6, 2, 5, '#d85040'); rr(g, x + 76, y - 7, 8, 1, '#f8ecd0'); return; }
    const man8 = (px, py, cl, hr) => { rr(g, px, py - 4, 4, 5, cl); rr(g, px, py - 4, 1, 5, sh(cl, 0.24)); rr(g, px + 3, py - 4, 1, 5, sh(cl, -0.26)); rr(g, px, py - 9, 4, 2, hr); rr(g, px + 1, py - 10, 2, 1, hr); rr(g, px, py - 8, 4, 1, band); rr(g, px, py - 7, 1, 2, hr); rr(g, px + 1, py - 7, 3, 3, '#e8bc94'); rr(g, px + 3, py - 7, 1, 1, '#2a1c1c'); };
    for (let i = 0; i < 7; i++) man8(x + 18 + i * 8 + R0(ph * 1.4) + 3, y - 3, '#b0a894', '#241a18');
    man8(x + 72, y - 3, '#d8483a', '#1e1618'); rr(g, x + 78, y - 6, 6, 5, '#a82822'); rr(g, x + 78, y - 6, 2, 5, '#d85040'); rr(g, x + 77, y - 7, 8, 1, '#f8ecd0'); BGX.line(g, x + 76, y - 6, x + 80, y - (ph > 0 ? 11 : 8), '#e8c898');
    for (let i = 0; i < 7; i++) man8(x + 16 + i * 8 + R0(ph * 1.4), y - 1, i & 1 ? '#e4d2ac' : '#f4eee0', i % 3 ? '#2a1c18' : '#3e2e28');
    g.drawImage(cv, 0, 0, 130, 60, x, oy, 130, 60);
    for (let i = 0; i < 7; i++) { const px = x + 16 + i * 8 + R0(ph * 1.4), ex = px + 4 + ph * 4; BGX.line(g, px + 3, y - 3, ex, y + 8, '#f0d49a', 1); rr(g, ex - 1, y + 6, 2, 4, blueB ? '#e8b840' : '#f0d49a'); if (ph < -0.2) { rr(g, ex - 2, y + 10, 5, 1, '#ffffff'); rr(g, ex - 3 - (i & 1), y + 8, 1, 1, '#e8f8fc'); } }
    for (let k = 0; k < 8; k++) rr(g, x + 82 + k * 2, y + 8 - (k >> 1) + (sin(t * 9 + k) > 0 ? 1 : 0), 4 - (k >> 1), 1, k & 1 ? '#ffffff' : '#d8f0f6'); for (let k = 0; k < 9; k++) rr(g, x + 12 - k * 5 - mod(t * 20, 5), y + 9 + (k & 1), 4, 1, '#d8f0f6');
  };

  // ---------- 三、龍舟上：少掌櫃在船頭打鼓 ----------
  const raceBoat = (g, R) => {
    const B = P(); raceSky(g, R, { cl: [[24, 18, 86, 15], [186, 28, 76, 12], [270, 10, 40, 7]] });
    B.lake(g, R, 92, 180, '#94c8d8', '#1f587c', { mid: '#4c94b4', seed: 11 });
  };
  let STRIP = null, REF = null;   // 往後退的對岸（640 寬，接得起來）和它在水裡的倒影
  const strip = () => {
    if (STRIP) return STRIP;
    const c = PX.canvas(640, 104), g = c.getContext('2d'); g.imageSmoothingEnabled = false; for (const k of [0, 1]) { const [p, q] = layer(); raceBank(q, k * 320); g.drawImage(p, 0, 0, 320, 104, k * 320, 0, 320, 104); }
    REF = PX.canvas(640, 34); const r = REF.getContext('2d'); r.imageSmoothingEnabled = false; bankFlip(r, c, 640, 34, 102, '#4a88a4');
    return (STRIP = c);
  };
  const pace = () => (typeof Fest196 !== 'undefined' && Fest196.pace) || 1;
  const RB = { t: 0, d: 0, ph: 0, gap: 0 };   // 走過的距離、槳的節奏、跟對手差多少
  const DECK = 146;
  // 村口那條布龍的頭（v197festbg 還在用）
  const HEAD = ['......gg............................', '.......gg....gg.....................', '........gg....gg....................', '...l.....ggg...gg...................', '..ll..l...ggg...ggg.................', '..lGl.ll...ggg...gg.................',
    '.l.GGllGl..hhhhhhhhhh...............', '.ll.GGGGGlhhRRRRRRRRhhh.............', '..lGlGGGGhRRRggggRRRRRRhh......gg...', '...GGGGGhRRRgwwwwgRRRRRRRhhhhhhghg..', '.l..GGGGRRRRgwwkkgRRRRRRRRRRRRRRggg.', '.llGGGGGRRRRRgwkkgRRRRRRRRRRRRRkRRg.',
    '..lGGlGGRRRRRRgggRRRRRRRRRRRRRRRRRR.', '...GGGGGRRRRRRRRRRRRRRRRRRRRRRRRRRr.', '.l.lGGGGrRRRRRRRRRwpwpwpwpwpwpwRRr..', '.ll.GGGGrRRRRRRRRppppppppppppppprr..', '..lGGlGGrrRRRRRRRppppppppppppp......', '...GGGGGrrRRRRRRRppwpwpwpwpw........',
    '.l..GGGGGrrRRRRRRrRRRRRRRRRRR.......', '.llGGGGG.rrRRRRRRRrrRRRRRRRr........', '..lGGGGG.rgggRRRRR.rrrrrrrr.........', '...GGGG..rrRRRRRRR..................', '..lGGGG.rrgggggRRR..................', '...GGG..rrRRRRRRR...................',
    '..lGGG.rrgggggRRR...................', '...GG..rrRRRRRRR....................', '...GG.rrgggggRRR....................', '....G.rrRRRRRRR.....................', '.....rrgggggRRR.....................', '.....rrRRRRRRRR.....................', '....rrgggggRRRR.....................', '....rrRRRRRRRRR.....................'];
  const BOAT = [];   // 船身、龍頭、龍尾、划槳的人：畫一次存起來（0 紅船、1 藍船）
  const blue = () => (typeof Fest197 !== 'undefined' && Fest197.on('blue') ? 1 : 0);   // v197：這一次坐的是藍船
  const boat = () => {
    const bl = blue(), L = LACQ(bl ? 'blue' : 'red'); if (BOAT[bl]) return BOAT[bl];
    const B = P(), N = B.vnoise, H = B.hash, wd = B.rampOf('#a8784a'), gun = (x) => 60 - (x > 210 ? Math.pow((x - 210) / 82, 2) * 9 : x < 84 ? Math.pow((84 - x) / 62, 2.2) * 10 : 0), keel = (x) => 78 - (x > 222 ? Math.pow((x - 222) / 72, 2.4) * 22 : x < 78 ? Math.pow((78 - x) / 54, 2.3) * 25 : 0);
    const [hull, g] = layer(), [back, b] = layer();   // hull 靠我們這一面的船身（船舷在 y 60），back 龍頭、龍尾、船艙裡面
    // 龍尾：往上捲，尾巴上一撮一撮的毛
    const lk = (x, y, a, l, w, p) => { const dx = Math.cos(a), dy = sin(a), cu = l * 0.3; B.reliefShape(b, [[x - dy * w, y + dx * w], [x + dx * l * 0.5 - dy * w, y + dy * l * 0.5 + dx * w], [x + dx * l + dy * cu, y + dy * l - dx * cu, 1], [x + dx * l * 0.5 + dy * w, y + dy * l * 0.5 - dx * w], [x + dy * w, y - dx * w]], p, { r: 3, k: 0.5, base: 0.46 }); };
    for (const [x, y, a, l, w, p] of [[36, 48, 3.5, 13, 3, 1], [29, 42, 3.6, 14, 3, 1], [23, 34, 3.7, 14, 3, 1], [19, 27, 3.4, 15, 3, 1], [17, 22, 4.0, 17, 3.2, 0], [19, 21, 4.6, 18, 3.4, 1], [22, 22, 5.1, 14, 3, 0]]) lk(x, y, a, l, w, p ? L.green : L.gold);
    B.reliefShape(b, [[58, 58, 1], [46, 53], [36, 46], [28, 37], [22, 27], [19, 19], [25, 21], [30, 29], [38, 38], [48, 46], [60, 51], [66, 58, 1]], L.red, { r: 5, tex: (x, y, t, D) => { const s = scaleAt(x + y * 0.4, y - x * 0.3, 6, 3.8); return s > 0.5 ? B.pick(L.gold, t, x, y) : t + s; } });
    dragonHead(b, 272, 56, 0.52, L, { eye: 'lit' });
    // 船艙裡面：對面的船舷、一格一格的坐板
    for (let x = 34; x < 284; x++) { const a = R0(gun(x)), f = a - 6; rr(b, x, f - 1, 1, 1, B.pick(L.gold, 0.76, x, f)); rr(b, x, f, 1, 1, L.red[2]); for (let y = f + 1; y < a + 2; y++) rr(b, x, y, 1, 1, B.pick(wd, 0.16 + (y - f) * 0.06 + (N(x * 0.1, y, 3) - 0.5) * 0.2, x, y)); if ((x + 6) % 26 < 9 && x > 50 && x < 236) for (let y = f + 1; y < a; y++) rr(b, x, y, 1, 1, B.pick(wd, 0.96 - (y - f) * 0.09 - ((x + 6) % 26 === 8 ? 0.4 : 0), x, y)); }
    // 船身：描金的船舷、一片一片的鱗、浪花紋
    for (let x = 24; x < 292; x++) {
      const a = R0(gun(x)), e = keel(x), h = e - a; if (h < 2) continue;
      for (let y = a; y < e; y++) {
        const k = y - a, u = k / h, n = (N(x * 0.08, y * 0.3, 7) - 0.5) * 0.2; let c;
        if (k === 0) c = L.gold[5]; else if (k < 3) c = B.pick(L.gold, 0.66 - k * 0.12 + ((x + 3) % 9 < 2 ? -0.4 : 0), x, y); else if (k === 3) c = L.red[0];
        else if (u < 0.7) { const q = scaleAt(x + (y - a) * 0.2, y - gun(x) - 4, 8, 4.6); c = q > 0.5 ? B.pick(L.gold, 0.62 - u * 0.4 + n, x, y) : B.pick(L.red, 0.72 - u * 0.6 + q + n + (k > 3 && k < 6 ? 0.16 : 0), x, y); }
        else { const w = Math.sin(x * 0.46) * 1.3 + a + h * 0.84; c = y < w ? B.pick(['#5a9aa8', '#a8d0d4', '#e4f4f2'], 0.7 + n, x, y) : B.pick(L.green, 0.36 - (u - 0.8) * 1.1 + n, x, y); }
        rr(g, x, y, 1, 1, c);
      }
    }
    // 划槳的人：跟客棧裡的人同一種畫法，頭上綁紅布條；後面那一排暗一點
    const men = ['#f2ead8', '#dcc89c', '#c8d4dc', '#f2ead8', '#d8b890', '#dcdccc'].map((cl, i) => getCharSprite({ skin: ['#e8bc94', '#d8a478', '#e0b088'][i % 3], hair: i === 4 ? '#5a5048' : '#241c1a', style: i % 2 ? ['topknot', 'headband'] : ['short', 'headband'], acc: bl ? '#3a78d0' : '#d8402e', cloth: cl, clothS: sh(cl, -0.2), accent: bl ? '#2a5aa0' : '#c0322a', pants: '#4a4038' }, (bl ? 'rowerb' : 'rower') + i).idle);
    const dim = men.map((m) => { const c = PX.canvas(m.width, m.height), q = c.getContext('2d'); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,50,80,0.28)'; q.fillRect(0, 0, m.width, m.height); return c; });
    // 倒影：船身翻過來
    const [flip, f] = layer(); for (let k = 0; k < 22; k++) f.drawImage(hull, 0, 77 - k, 320, 1, 0, k, 320, 1); f.globalCompositeOperation = 'source-atop'; f.globalAlpha = 0.44; f.fillStyle = '#1c4a68'; f.fillRect(0, 0, 320, 40);
    return (BOAT[bl] = { hull, back, flip, men, dim, band: bl ? '#e8b840' : '#d8402e' });
  };
  // 一支槳：木柄、上了漆的槳葉（靠近水的那一頭寬）
  const paddle = (g, x0, y0, x1, y1, c, band) => {
    BGX.line(g, x0 + 1, y0, x1 + 1, y1, sh(c, -0.34), 1); BGX.line(g, x0, y0, x1, y1, c, 1); const dx = x1 - x0 > 0 ? 1 : -1;
    for (let k = 0; k < 8; k++) { const w = k === 0 ? 2 : k > 6 ? 3 : 4, x = R0(x1 - 1 + dx * k * 0.3), q = k === 1 ? '#fff0b8' : k > 1 && band ? band : c; rr(g, x, y1 + k, w, 1, q); rr(g, x, y1 + k, 1, 1, sh(q, 0.3)); rr(g, x + w - 1, y1 + k, 1, 1, sh(q, -0.3)); }
  };
  const raceBack = (g, t) => {
    const dt = Math.max(0, Math.min(0.1, t - RB.t)), p = pace(), w = typeof Fest196 !== 'undefined' ? Fest196.lead || 0 : 0, Q = boat();
    RB.t = t; RB.d += dt * (26 + 16 * p); RB.ph += dt * (3 + 2.4 * p); RB.gap += (w * 46 - RB.gap) * Math.min(1, dt * 0.5);
    const off = -R0(mod(RB.d, 640)), S = strip(); for (const x of off < -320 ? [off, off + 640] : [off]) { g.drawImage(S, x, 0); g.drawImage(REF, x, 102); }
    // 水紋往後退
    for (let i = 0; i < 54; i++) { const y = 104 + hs(i, 2) * 74, k = 0.6 + (y - 100) / 60, x = mod(hs(i, 1) * 360 - RB.d * k * 1.6, 360) - 20, l = 4 + k * 9 * hs(i, 3); rr(g, x, y, l, 1, i % 3 ? '#a4d4e2' : '#245a80'); if (i % 3 === 1) rr(g, x + l * 0.3, y, l * 0.4, 1, '#e4f6fa'); }
    dboat(g, 96 - RB.gap, 114, t * (0.8 + p * 0.2), blue() ? '#c0382e' : '#3a6ab0', 2);
    // 自己這條船
    const b = R0(sin(t * 2.4)), y = DECK + 2 + b, ph = sin(RB.ph);
    g.globalAlpha = 0.3; for (let k = 0; k < 7; k++) rr(g, 44 + k * 5, y + 16 + k, 226 - k * 10, 1, '#0c2a40'); g.globalAlpha = 0.5; for (let k = 0; k < 18; k++) { if (k % 4 === 3) continue; g.drawImage(Q.flip, 0, k, 320, 1, R0(sin(t * 2.6 + k * 0.9) * (1 + k * 0.1)), y + 18 + k, 320, 1); } g.globalAlpha = 1;
    g.drawImage(Q.back, 0, y - 60);
    for (const s of [0, 1]) for (let k = 0; k < 14; k++) { const a = k / 14; rr(g, 311 + s * 2 + a * 5 - s * a * 7, y - 30 + s * 2 + a * a * 14 + sin(t * 4 + k * 0.4 + s) * a * 2, 1, 1, k % 4 ? '#fff0b8' : '#c8963a'); }   // 龍鬚
    for (let i = 0; i < 6; i++) { const px = 68 + i * 26, ln = R0(ph * 2); g.drawImage(Q.dim[(i + 3) % 6], 0, 0, 12, 14, px + ln, y - 19, 12, 14); paddle(g, px + 10 + ln, y - 9, px + 13 + ph * 7, y - 1, '#b89662'); }
    // 船頭的大鼓：紅鼓身、一圈銅釘、鼓架
    for (let j = 0; j < 10; j++) { const e = R0(sin(j / 9 * Math.PI) * 1.4); for (let i = -e; i < 13 + e; i++) rr(g, 253 + i, y - 10 + j, 1, 1, P().pick(LAC.red, 0.86 - (i + e) / (13 + e * 2) * 0.7 - (j > 7 ? 0.14 : 0), 253 + i, y + j)); } for (let i = 0; i < 13; i += 2) { rr(g, 253 + i, y - 9, 1, 1, '#fbe07c'); rr(g, 253 + i, y - 1, 1, 1, '#c68e2e'); }
    rr(g, 252, y - 13, 15, 3, '#d8c08c'); rr(g, 253, y - 14, 13, 3, '#fbf2da'); rr(g, 254, y - 14, 8, 1, '#ffffff'); rr(g, 251, y, 17, 2, '#6a3a20'); rr(g, 251, y, 17, 1, '#a8683c');
    // v197：坐在藍船上的時候，少掌櫃是第三個划槳的人，跟著大家一起往前、往後
    if (blue()) { const e = Stage140.S.ents.find((q) => q.id === 'player' && !q.gone); if (e) { e.x = 116 + R0(ph * 2.4); e.y = y + 3; e.face = 1; } }
  };
  const raceFront = (g, t) => {
    const b = R0(sin(t * 2.4)), y = DECK + 2 + b, ph = sin(RB.ph), Q = boat(), hit = Math.pow(Math.max(0, sin(RB.ph)), 3);
    // 鼓棒：跟著划槳的節奏起落
    for (const [dx, k] of [[0, hit], [3, Math.pow(Math.max(0, -sin(RB.ph)), 3)]]) { const ty = y - 15 - R0((1 - k) * 6); BGX.line(g, 247, y - 11, 255 + dx, ty, '#e0b87c', 1); rr(g, 255 + dx, ty - 1, 3, 3, '#c8402e'); rr(g, 255 + dx, ty - 1, 1, 1, '#ffb090'); if (k > 0.9) { rr(g, 252 + dx, y - 17, 1, 2, '#fff4c8'); rr(g, 262 + dx, y - 17, 1, 2, '#fff4c8'); } }
    for (let i = 0; i < 6; i++) { if (i === 2 && blue()) continue; const px = 58 + i * 26, ln = R0(ph * 2.4); g.drawImage(Q.men[i], 0, 0, 12, 15, px + ln, y - 15, 12, 15); }
    g.drawImage(Q.hull, 0, y - 60);
    for (let i = 0; i < 6; i++) {
      const px = 58 + i * 26, ln = R0(ph * 2.4), ex = px + 13 + ph * 9, ey = y + 11, dip = Math.cos(RB.ph) < 0.5;
      paddle(g, px + 8 + ln, y - 6, ex, ey, '#e8c890', Q.band); rr(g, px + 7 + ln, y - 7, 3, 2, '#f0c8a0'); rr(g, px + 10 + ln, y - 2, 2, 2, '#dca880');
      if (dip) { for (let k = -5; k <= 5; k++) if (hs(i * 13 + k, R0(t * 12) % 9) > 0.3) rr(g, ex + k, ey + 6 + (Math.abs(k) > 3 ? 1 : 0), 1, 1 + (Math.abs(k) < 3 ? 1 : 0), '#f4fcff'); for (let k = 0; k < 5; k++) { const u = mod(RB.ph * 0.6 + k * 0.23, 1); rr(g, ex - 2 - u * 7 - k, ey + 5 - sin(u * Math.PI) * (4 + k), 1, 1, k & 1 ? '#ffffff' : '#c8e8f2'); } }
    }
    for (let i = 0; i < 27; i++) { const x = 46 + i * 9 - mod(RB.d * 2, 9); rr(g, x, y + 17 + (i % 2), 5 + (i % 3), 1, i % 3 ? '#e4f6fa' : '#a4d4e2'); }
    for (let k = 0; k < 13; k++) { const q = sin(t * 9 + k * 1.3); rr(g, 254 + k * 2.6, y + 17 - k * 0.8 + q * 1.2, 7 - (k >> 1), 1, '#ffffff'); rr(g, 252 + k * 2.6, y + 18 - k * 0.8 + q, 8 - (k >> 1), 1, '#cfe8f0'); if (k % 3 === 0) rr(g, 262 + k * 2.4, y + 12 - k + q * 3, 1, 1, '#ffffff'); }   // 船頭破開的水花
  };

  // ---------- 四、七夕：曬穀場上的乞巧棚 ----------
  // 竹竿：一節一節，節上有一道亮、一道暗
  const bamPole = (q, x, y0, y1, w, c = '#b8984e') => { const B = P(), pal = B.rampOf(c); for (let y = y0; y < y1; y++) { const f = (y - y0 + x * 3) % 13; for (let i = 0; i < w; i++) rr(q, x + i, y, 1, 1, f === 0 ? pal[0] : B.pick(pal, 0.86 - i / w * 0.72 + (f === 1 ? 0.2 : f === 12 ? -0.12 : 0) + (B.vnoise(i, y * 0.12, x) - 0.5) * 0.2, x + i, y)); } };
  // 供桌：看得到一點桌面，紅桌圍垂下來打褶，上下兩道金邊、底下一排流蘇
  const altarTable = (q, x0, x1, y0, y1, c) => {
    const B = P(), pal = B.rampOf(c), wd = B.rampOf('#9a6238'); rr(q, x0 - 1, y1, x1 - x0 + 5, 2, 'rgba(60,36,16,0.34)');
    for (const x of [x0 + 3, x1 - 7]) for (let y = y1 - 7; y < y1; y++) for (let i = 0; i < 4; i++) rr(q, x + i, y, 1, 1, wd[i === 0 ? 4 : i === 3 ? 1 : 2]);
    for (let y = y0; y < y0 + 4; y++) for (let x = x0 - 2; x < x1 + 2; x++) rr(q, x, y, 1, 1, y === y0 ? wd[5] : B.pick(wd, 0.76 - (x - x0) / (x1 - x0) * 0.2 + (B.vnoise(x * 0.12, y * 0.9, 5) - 0.5) * 0.4, x, y)); rr(q, x0 - 2, y0 + 4, x1 - x0 + 4, 1, wd[0]);
    for (let x = x0; x < x1; x++) { const w = Math.sin(x * 0.62 + B.vnoise(x * 0.09, 1, 6) * 5), end = y1 - 5 + (w > 0.3 ? 1 : 0); for (let y = y0 + 5; y < end; y++) { const gold = y === y0 + 7 || y === end - 3; rr(q, x, y, 1, 1, gold ? (w > 0 ? '#f8d070' : '#b8862e') : B.pick(pal, 0.58 + w * 0.24 - (y < y0 + 7 ? 0.22 : 0) - (x - x0) / (x1 - x0) * 0.12, x, y)); } if (x % 3 === 0) { rr(q, x, end, 1, 3, '#e0a83c'); rr(q, x, end + 2, 1, 1, '#a8742a'); } }
  };
  // 葡萄架：四根木柱、兩道橫樑，藤沿著柱子爬上去，葉子垂下來，一串一串的葡萄
  const grapeArbor = (q) => {
    const B = P(), wd = '#8a643e', G = ['#20482a', '#2e6636', '#448442', '#68a652', '#9acc72'];
    for (const x of [266, 298]) B.pile(q, x, 78, 128, 2, '#6a4c34'); for (const [y, c] of [[74, '#6a4c34'], [79, wd]]) { rr(q, 240, y, 80, 3, c); rr(q, 240, y, 80, 1, sh(c, 0.3)); rr(q, 240, y + 2, 80, 1, sh(c, -0.4)); } for (let x = 244; x < 320; x += 11) rr(q, x, 72, 2, 9, sh(wd, -0.1));
    for (const x of [251, 283, 313]) { B.pile(q, x, 80, 145, 4, wd); rr(q, x - 3, 144, 9, 2, 'rgba(60,36,16,0.3)'); }
    B.limb(q, [[287, 145], [282, 126], [286, 106], [281, 84]], 3, 2, '#5e4632'); B.limb(q, [[254, 144], [250, 122], [254, 100], [250, 82]], 3, 1, '#5e4632');
    B.foliage(q, [[242, 76, 7, 4], [256, 75, 9, 6], [272, 75, 10, 6], [290, 75, 10, 6], [307, 75, 10, 6], [248, 73, 10, 6], [264, 71, 11, 7], [281, 72, 11, 7], [298, 71, 11, 7], [315, 73, 9, 7], [256, 80, 9, 5], [274, 82, 9, 5], [292, 81, 9, 5], [310, 82, 9, 5], [249, 88, 5, 5], [285, 90, 5, 5], [317, 91, 5, 6]], G, 4);
    for (const [x, y, n] of [[260, 85, 5], [271, 88, 6], [280, 97, 4], [296, 87, 6], [305, 88, 5], [314, 98, 4]]) { rr(q, x + 3, y - 2, 1, 2, '#5e4632'); for (let r = 0; r < n; r++) for (let i = 0; i < Math.min(3, n - r); i++) { const X = x + i * 2 + (r & 1) + (n - r < 3 ? 3 - (n - r) : 0), Y = y + r * 2; rr(q, X, Y, 2, 2, (i + r) & 1 ? '#7a4a98' : '#5c3478'); rr(q, X, Y, 1, 1, i === 0 ? '#d8b0ec' : '#a87cc4'); } }
  };
  // 棚子：竹架、稻草頂，紅綢一段一段繫著金結
  const qiaoShed = (q) => {
    const B = P(); rr(q, 92, 145, 138, 2, 'rgba(60,36,16,0.3)'); for (const x of [112, 209]) bamPole(q, x, 58, 116, 2, '#8e7440'); for (const x of [98, 222]) bamPole(q, x, 54, 147, 4);
    rr(q, 88, 62, 148, 2, '#8a7038'); rr(q, 88, 62, 148, 1, '#d8bc78'); for (const [x, s] of [[102, 1], [222, -1]]) BGX.line(q, x, 76, x + s * 14, 63, '#a4864a', 2);
    B.thatch(q, 82, 242, 42, 58, '#c8a862', { seed: 9, inset: 9 }); for (const y of [46, 53]) { rr(q, 86, y, 152, 1, '#8e7038'); for (let x = 90; x < 238; x += 12) rr(q, x, y - 1, 1, 3, '#7a5c2c'); } rr(q, 90, 41, 144, 2, '#a4864a'); rr(q, 90, 41, 144, 1, '#e8cc88');
    for (let x = 88; x < 230; x += 18) for (let k = 0; k < 18; k++) { const y = R0(61 + sin(k / 18 * Math.PI) * 7); rr(q, x + k, y, 1, 3, k < 9 ? '#d83a2c' : '#b82c24'); rr(q, x + k, y, 1, 1, '#f47a60'); }
    for (let x = 88; x < 240; x += 18) { rr(q, x - 3, 59, 3, 3, '#e04a38'); rr(q, x + 1, 59, 3, 3, '#c03428'); rr(q, x - 1, 59, 2, 4, '#f4cc58'); rr(q, x - 1, 63, 1, 4, '#e0a83c'); }
  };
  // 桌上擺的：巧果、西瓜、香爐、兩碗水、針插
  const qiaoGifts = (q) => {
    const B = P(); plate(q, 114, 120, 22); [[116, 0], [121, 0], [126, 0], [131, 0], [118, 1], [123, 1], [128, 1], [121, 2], [125, 2]].forEach(([x, r], i) => { const y = 115 - r * 4, c = ['#e0a050', '#e8b868', '#d08a3c'][i % 3]; rr(q, x, y, 4, 4, c); rr(q, x, y, 3, 1, '#ffe8b0'); rr(q, x + 3, y + 1, 1, 3, sh(c, -0.3)); rr(q, x + 1, y + 2, 1, 1, '#a0602a'); rr(q, x, y + 3, 4, 1, sh(c, -0.34)); });
    for (let j = -6; j <= 5; j++) for (let i = -9; i <= 9; i++) { const d = i * i / 84 + j * j / 32; if (d > 1) continue; const st = Math.abs(((i / Math.sqrt(1 - j * j / 40) + 40) % 4) - 1.5) < 1; rr(q, 147 + i, 114 + j, 1, 1, B.pick(B.rampOf(st ? '#2c6a30' : '#5c9c46'), 0.74 - i / 22 - j / 14, i, j)); } rr(q, 146, 107, 2, 2, '#7a6a3a');
    for (let j = 0; j < 7; j++) { const w = [5, 6, 6, 5, 5, 4, 4][j]; for (let i = -w; i <= w; i++) rr(q, 163 + i, 113 + j, 1, 1, B.pick(B.rampOf('#b08a40'), 0.8 - (i + w) / (w * 2) * 0.6 - (j === 1 ? 0.3 : 0), i + 40, j)); } rr(q, 156, 112, 2, 3, '#c8a050'); rr(q, 169, 112, 2, 3, '#7a5a28'); for (const x of [160, 163, 166]) { rr(q, x, 103, 1, 10, '#a8402e'); rr(q, x, 102, 1, 1, '#ffc060'); }
    for (const x of [175, 191]) { for (let j = 0; j < 5; j++) { const w = 6 - (j >> 1); for (let i = -w; i <= w; i++) rr(q, x + 6 + i, 115 + j, 1, 1, i < -w / 2 ? '#ffffff' : i > w / 2 ? '#b0b8c4' : '#e4e8ea'); } rr(q, x, 114, 13, 1, '#ffffff'); rr(q, x + 1, 115, 11, 1, '#78b4d0'); rr(q, x + 3, 115, 3, 1, '#d8f4ff'); rr(q, x + 7, 114, 3, 1, '#3a4a5a'); for (const k of [2, 6, 10]) rr(q, x + k, 117, 1, 1, '#4a78b8'); }   // 水面上浮著一根針
    B.ball(q, 209, 117, 3, '#d8402e', { ry: 2 }); for (let k = 0; k < 4; k++) { rr(q, 207 + k * 1.4, 111 + (k & 1), 1, 4, '#d8dce4'); rr(q, 207 + k * 1.4, 111 + (k & 1), 1, 1, '#ffffff'); }
  };
  // 地上的：蒲團、針線籃、曬著的紅棗
  const qiaoFloor = (q, R) => {
    const B = P();
    for (const [x, y] of [[126, 158], [160, 162], [194, 158]]) { ell(q, x + 1, y + 3, 10, 3, 'rgba(60,36,16,0.28)'); for (let j = -3; j <= 4; j++) for (let i = -9; i <= 9; i++) { const top = i * i / 90 + j * j / 11, low = i * i / 90 + (j - 1) * (j - 1) / 11; if (top <= 1) rr(q, x + i, y + j, 1, 1, B.pick(B.rampOf('#c8a45c'), 0.66 + (Math.floor(Math.sqrt(top) * 4.4) & 1 ? -0.2 : 0.14) - i / 50, x + i, y + j)); else if (low <= 1) rr(q, x + i, y + j, 1, 1, '#8a6634'); } }
    B.basket(q, 220, 158, 7, '#b08850', { h: 7 }); for (const [x, c] of [[214, '#d84a68'], [219, '#4a78b8'], [223, '#e8b840']]) { rr(q, x, 148, 4, 4, c); rr(q, x, 148, 4, 1, sh(c, 0.36)); rr(q, x + 3, 149, 1, 3, sh(c, -0.3)); }
    ell(q, 41, 170, 23, 5, 'rgba(60,36,16,0.28)'); for (let j = -5; j <= 5; j++) for (let i = -22; i <= 22; i++) { const d = i * i / 490 + j * j / 27; if (d <= 1) rr(q, 40 + i, 167 + j, 1, 1, d > 0.82 ? (j < 0 ? '#e0c080' : '#8a6634') : B.pick(['#a8844a', '#c8a464', '#dcbc80'], 0.6 + ((i + j) & 3 ? 0.1 : -0.3), i + 60, j + 60)); }
    for (let i = 0; i < 64; i++) { const a = R() * 6.28, d = Math.sqrt(R()), x = 40 + Math.cos(a) * 17 * d, y = 166.5 + sin(a) * 3.2 * d; rr(q, x, y, 2, 1, i % 3 ? '#a82a22' : '#7a1c1a'); rr(q, x, y, 1, 1, i % 2 ? '#e0604a' : '#c84a3a'); }
  };
  const qiqiao = (g0, R) => {
    const B = P(), g = B.sheet(), grass = B.grassPal(1, true);
    B.ditherGrad(g, 0, 100, ['#6a9ad4', '#98bee0', '#d0dce0', '#f4e4c8']); B.ditherGlow(g, 40, 60, 40, '#ffe8b0', 0.4);
    B.cloud(g, 176, 16, 54, 9, '#ffffff', '#f4f0ec', '#d4d8e0'); B.cloud(g, 32, 28, 40, 8, '#fffaf0', '#f6ecdc', '#dcd4d0');
    B.peaks(g, R, 96, 26, '#84a2a6', { lit: '#a2bab6', dark: '#668288', mist: '#f0e8d8', mistH: 12, mistA: 0.45, count: 5 });
    // 村裡的房子和樹，隔著曬穀場看過去顏色淡一點
    const far = B.sheet((q) => {
      B.foliage(q, [[6, 90, 12, 9], [56, 92, 10, 9], [112, 90, 11, 9], [170, 92, 10, 8], [232, 90, 12, 10]], ['#4c7a5a', '#62946a', '#80ae7c', '#a2c892', '#c4deaa'], 6);
      for (const [x0, x1, low, rf, s, w] of [[-14, 46, 22, 13, 3, '#d8c8ac'], [62, 106, 25, 14, 5, '#cdb89c'], [118, 166, 23, 13, 7, '#dccdb2'], [178, 228, 26, 14, 9, '#d0bda0'], [240, 296, 22, 13, 11, '#d8c8ac']]) B.townHouse(q, x0, x1, 113, { low, up: 0, rf, wall: w, beam: '#8e6e52', tile: '#6e7486', stone: '#a09a8e', seed: s, bays: 3, foot: 4, inset: 7, curl: 2, over: 4, lower: (gg, e, y0) => { rr(gg, e[0] + 5, y0 + 7, 6, 5, '#5a4636'); rr(gg, e[0] + 7, y0 + 7, 1, 5, '#a08a6c'); rr(gg, e[2] + 5, y0 + 7, 6, 5, '#5a4636'); rr(gg, e[2] + 7, y0 + 7, 1, 5, '#a08a6c'); rr(gg, e[1] + 4, y0 + 6, 7, low - 6, '#6e5038'); rr(gg, e[1] + 7, y0 + 6, 1, low - 6, '#4a3424'); rr(gg, e[1] + 2, y0 + 7, 1, 7, '#cc4a38'); rr(gg, e[1] + 12, y0 + 7, 1, 7, '#cc4a38'); } });
    });
    const ground = B.sheet((q) => B.earth(q, 112, '#b89a6c', { hz: 74, seed: 6, grass, road: (x, y) => (y > 119 ? 1 : 0.2), roadC: '#ceb287', lawn: (x, y) => 1.15 - (y - 112) / 7 + (x > 236 ? 0.12 : 0), stones: 12, tufts: 26, tone: (x, y) => (Math.hypot((x - 160) / 74, (y - 139) / 8) < 1 ? -0.12 : 0) }));
    const near = B.sheet((q) => {
      for (let x = 0; x < 320; x += 4) { const h = 11 + (x * 7 % 3); rr(q, x, 117 - h, 2, h, '#b8a064'); rr(q, x, 117 - h, 1, h, '#e0cc90'); rr(q, x + 1, 117 - h, 1, h, '#8a7444'); } for (const y of [109, 114]) { rr(q, 0, y, 320, 1, '#c4ac70'); rr(q, 0, y + 1, 320, 1, '#7a6438'); } for (let x = 3; x < 320; x += 9) B.tuft(q, x, 118, 3 + (x % 4), grass, x);
      grapeArbor(q); qiaoShed(q); altarTable(q, 112, 212, 119, 145, '#c83e36'); qiaoGifts(q);
      for (const x of [10, 78]) bamPole(q, x, 68, 150, 3, '#a4823e'); for (let x = 5; x < 87; x++) { rr(q, x, 69, 1, 2, x % 14 === 0 ? '#5e4a26' : '#a4864a'); rr(q, x, 69, 1, 1, '#d8bc78'); } for (const x of [10, 78]) { rr(q, x - 1, 68, 5, 4, '#7a5c30'); rr(q, x - 3, 149, 9, 2, 'rgba(60,36,16,0.3)'); }   // 左邊晾布的竹竿
      qiaoFloor(q, R);
    });
    B.paste(g, far, ground, near); B.paste(g0, g);
  };

  // ---------- 五、老餅鋪裡面 ----------
  // 烤爐的磚：一塊一塊深淺不同，越靠近爐口燻得越黑
  const ovenBrick = (q, x0, y0, x1, y1, inside) => {
    const B = P(), pal = B.rampOf('#a4604a', 0.95);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (inside && !inside(x, y)) continue; const row = Math.floor((y - y0) / 6), v = (y - y0) % 6, a = x + (row & 1) * 6 + 240, u = a % 12, b = Math.floor(a / 12), soot = Math.max(0, 1 - Math.hypot((x - 270) / 40, (y - 84) / 26)) * 0.4 + Math.max(0, 1 - y / 26) * 0.4; rr(q, x, y, 1, 1, B.pick(pal, (v === 0 || u === 0 ? 0.08 : 0.56 + (B.hash(b, row, 31) - 0.5) * 0.36 + (B.vnoise(x * 0.3, y * 0.3, 32) - 0.5) * 0.3 + (v === 1 || u === 1 ? 0.12 : v === 5 ? -0.1 : 0)) - (x - x0) / (x1 - x0) * 0.2 - soot, x, y)); }
  };
  // 麵粉袋：鼓鼓的，口上用繩子紮著
  const flourSack = (q, cx, y, w, h, c) => {
    const B = P(), pal = B.rampOf(c, 0.8); ell(q, cx + 1, y, w * 0.6, 2, 'rgba(20,10,8,0.4)');
    for (let j = 0; j < h; j++) { const v = j / h, e = v < 0.16 ? w * (0.2 + (0.16 - v) * 1.1) : w * (0.22 + 0.3 * Math.sqrt(Math.min(1, (v - 0.16) * 2.6))); for (let i = -R0(e); i <= e; i++) rr(q, cx + i, y - h + j, 1, 1, B.pick(pal, 0.76 - (i + e) / (e * 2) * 0.52 - (v > 0.82 ? 0.14 : 0) + (B.vnoise(i * 0.3 + cx, j * 0.14, 5) - 0.5) * 0.5 - (v > 0.14 && v < 0.2 ? 0.3 : 0), cx + i, y - h + j)); }
    const n = R0(y - h * 0.84); rr(q, cx - w * 0.2, n, w * 0.42, 1, '#8a5c30'); rr(q, cx + w * 0.16, n + 1, 1, 3, '#a87440');
  };
  // 架子：一盤一盤烤好的月餅
  const cakeRack = (q) => {
    const B = P(); B.planks(q, 14, 36, 92, 136, '#4a3020', { bw: 9, seed: 6, eave: 6, tone: () => -0.14 });
    for (const [x0, x1] of [[13, 18], [88, 93]]) B.planks(q, x0, 34, x1, 138, '#7a5232', { bw: 5, seed: x0, eave: 2 }); rr(q, 11, 33, 84, 3, '#8a6040'); rr(q, 11, 33, 84, 1, '#c89864'); rr(q, 11, 36, 84, 1, '#2a1810');
    for (let r = 0; r < 5; r++) {
      const y = 54 + r * 18; for (let x = 18; x < 88; x++) for (let j = 0; j < 3; j++) rr(q, x, y + j, 1, 1, j === 0 ? '#c0905c' : j === 2 ? '#4e3420' : B.hash(x >> 2, r, 7) > 0.5 ? '#8a5e3a' : '#7a5232'); for (let j = 0; j < 4; j++) rr(q, 18, y + 3 + j, 70, 1, `rgba(16,8,6,${0.5 - j * 0.12})`);
      const full = r !== 1 && r !== 4; if (!full && r === 1) { rr(q, 22, y - 2, 30, 2, '#8a6a46'); rr(q, 22, y - 2, 30, 1, '#b8946a'); rr(q, 62, y - 7, 18, 7, '#c0322a'); rr(q, 62, y - 7, 18, 1, '#e86a54'); rr(q, 70, y - 7, 2, 7, '#f0c850'); rr(q, 62, y - 4, 18, 1, '#f0c850'); continue; }
      rr(q, 19, y - 2, 68, 2, '#8a6844'); rr(q, 19, y - 2, 68, 1, '#b48c5e');
      for (let x = 21; x < 82; x += 11) { if (r === 4 && x > 50) break; rr(q, x, y - 6, 9, 3, '#b06a2c'); rr(q, x + 1, y - 3, 7, 1, '#7a4218'); rr(q, x + 1, y - 8, 7, 1, '#f8d490'); rr(q, x, y - 7, 9, 2, '#dc9a4c'); rr(q, x + 2, y - 7, 5, 1, '#c07c34'); rr(q, x + 4, y - 7, 1, 1, '#fff0c0'); rr(q, x + 8, y - 6, 1, 3, '#8a4e20'); for (let k = x + 1; k < x + 8; k += 2) rr(q, k, y - 5, 1, 2, '#8e501c'); }
    }
    rr(q, 14, 138, 84, 2, 'rgba(16,8,6,0.45)');
  };
  // 牆上：釘滿的訂單、一排木頭餅模
  const cakeWall = (q) => {
    const B = P(); for (const [cx, cy, rr0] of [[222, 34, 8], [236, 26, 6]]) for (let j = -rr0; j <= rr0; j++) for (let i = -rr0; i <= rr0; i++) { const d = Math.hypot(i, j) / rr0; if (d <= 1.04) rr(q, cx + i, cy + j, 1, 1, d > 0.8 ? (i + j < 0 ? '#e0b878' : '#8a6236') : (i + j + 40) % 3 === 0 || (i - j + 40) % 3 === 0 ? '#a87e48' : B.pick(['#c09458', '#d8b074'], 0.6 - (i + j) / 24, i + 30, j + 30)); }   // 掛著的竹篩
    for (let i = 0; i < 15; i++) { const x = 172 + (i % 5) * 7 + (i % 2), y = 24 + (i / 5 | 0) * 11 + (i % 3), c = i % 4 ? '#ece0c0' : '#e8b0a0'; rr(q, x + 1, y + 1, 6, 9, 'rgba(30,16,10,0.4)'); rr(q, x, y, 6, 9, c); rr(q, x, y, 1, 9, sh(c, 0.3)); rr(q, x + 5, y + 1, 1, 8, sh(c, -0.18)); rr(q, x + 2, y, 2, 1, '#a83a2c'); for (let k = 2; k < 8; k += 2) rr(q, x + 1, y + k, 3 + ((i + k) % 2), 1, '#8a7a60'); }
    rr(q, 112, 74, 94, 2, '#4a2e1c'); rr(q, 112, 74, 94, 1, '#8a6040'); for (let i = 0; i < 6; i++) { const x = 116 + i * 15, L = i % 2; rr(q, x + 3, 76, 1, 3, '#d8c090'); rr(q, x + 1, 80, 8, 10, 'rgba(30,16,10,0.4)'); rr(q, x, 79, 8, 10, '#b07e4c'); rr(q, x, 79, 8, 1, '#e0b47c'); rr(q, x, 79, 1, 10, '#d0a068'); rr(q, x + 7, 80, 1, 9, '#7a5230'); rr(q, x + 3, 89, 3, 7, '#a87848'); rr(q, x + 3, 89, 1, 7, '#d0a068'); rr(q, x + 1, 81, 6, 6, '#5a3a20'); for (const [a, b] of L ? [[3, 81], [1, 83], [5, 83], [3, 85]] : [[1, 81], [5, 81], [1, 85], [5, 85]]) rr(q, x + a, b, 2, 2, '#c08a50'); rr(q, x + 3, 83, 2, 2, '#f4d49c'); }
  };
  // 揉麵桌：麵粉、麵糰、五仁餡、模子、壓好的一排
  const doughTable = (q, R) => {
    const B = P(); B.bench(q, 104, 116, 104, 22, '#b08656', { d: 5, leg: 4 }); B.planks(q, 107, 122, 205, 126, '#8a6040', { bw: 4, horiz: 1, seed: 5, eave: 1 }); rr(q, 112, 134, 88, 2, '#6a4830'); rr(q, 112, 134, 88, 1, '#a07850'); B.jar(q, 126, 134, 5, '#5e4a3c', { h: 7 }); B.jar(q, 186, 134, 4, '#6a7a84', { h: 6 });
    g70(q, () => { for (let i = 0; i < 44; i++) rr(q, 107 + R() * 94, 117 + R() * 3, 2 + R() * 5, 1, '#fff8e8'); });
    for (let j = -4; j <= 4; j++) for (let i = -9; i <= 9; i++) if (i * i / 84 + j * j / 19 <= 1) rr(q, 118 + i, 114 + j, 1, 1, B.pick(B.rampOf('#f0dcb4', 0.6), 0.76 - i / 30 - j / 12 + (B.vnoise(i * 0.4, j * 0.4, 8) - 0.5) * 0.3, i + 30, j + 30));
    for (let j = 0; j < 7; j++) { const e = 8 - (j >> 1); for (let i = -e; i <= e; i++) rr(q, 138 + i, 111 + j, 1, 1, j < 1 ? '#ffffff' : i < -e / 2 ? '#f4f2ea' : i > e / 2 ? '#a8a8a8' : '#dcdad2'); } for (let i = 0; i < 18; i++) rr(q, 132 + (i % 6) * 2, 107 + (i / 6 | 0) + (i % 2), 2, 2, ['#a86a3a', '#e8c890', '#6a8a4a', '#d8a050', '#8a4a2a'][i % 5]);
    rr(q, 150, 114, 9, 5, '#a87848'); rr(q, 150, 114, 9, 1, '#e0b47c'); rr(q, 152, 115, 5, 2, '#6a4424'); rr(q, 159, 116, 8, 2, '#8a5a30'); rr(q, 159, 116, 8, 1, '#b88450');
    for (let i = 0; i < 4; i++) { const x = 170 + i * 9; rr(q, x, 114, 7, 5, '#ecd8a8'); rr(q, x, 114, 7, 1, '#fff8dc'); rr(q, x + 6, 115, 1, 4, '#b89c68'); rr(q, x, 118, 7, 1, '#c8b080'); rr(q, x + 2, 115, 3, 2, '#c8a870'); rr(q, x + 3, 115, 1, 1, '#fff4d0'); }
  };
  const g70 = (q, fn) => { q.save(); try { q.globalAlpha = 0.7; fn(); } finally { q.restore(); } };
  // 右邊的烤爐：磚砌的，爐口燒得正旺（火在會動的那一層）
  const cakeOven = (q) => {
    const B = P(), W = (y) => (y < 62 ? 34 + (y - 46) * 0.8 : 50);
    ovenBrick(q, 257, 9, 283, 49); rr(q, 254, 45, 32, 3, '#b07c60'); rr(q, 254, 45, 32, 1, '#e0b090'); rr(q, 254, 48, 32, 1, '#5a3024');
    ovenBrick(q, 218, 46, 320, 137, (x, y) => Math.abs(x - 270 + 0.5) < W(y)); for (let y = 48; y < 62; y++) rr(q, 270 - W(y), y, 2, 1, '#d08a6c'); rr(q, 220, 62, 2, 75, '#c8846a'); rr(q, 216, 60, 104, 4, '#b07c60'); rr(q, 216, 60, 104, 1, '#ecc0a0'); rr(q, 216, 64, 104, 1, '#4a261c'); rr(q, 218, 65, 102, 2, 'rgba(30,12,8,0.35)');
    for (let y = 80; y < 114; y++) { const u = (y - 80) / 14, w = y < 94 ? 22 * Math.sqrt(1 - (1 - u) * (1 - u)) : 22; for (let x = -R0(w); x < w; x++) { const h = Math.max(0, 1 - Math.hypot(x / 24, (y - 114) / 26)); rr(q, 270 + x, y, 1, 1, B.pick(['#160a08', '#2a120c', '#4e1c10', '#8a3414', '#c85a1c'], h * 0.92 + ((y + 200) % 5 === 0 || (x + ((y / 5) & 1) * 4 + 80) % 9 === 0 ? -0.12 : 0), 270 + x, y)); } }
    for (let a = 0; a <= Math.PI; a += 0.05) { const k = Math.floor(a / 0.26), c = B.hash(k, 1, 33) > 0.5 ? '#c88c70' : '#b0745c'; for (let r = 0; r < 5; r++) rr(q, 270 + Math.cos(a) * (22 + r), 95 - sin(a) * (15 + r), 1, 1, a - k * 0.26 < 0.05 ? '#6a3626' : r === 4 ? sh(c, 0.3) : c); } for (const x of [243, 292]) rr(q, x, 95, 5, 19, '#b0745c'); rr(q, 243, 95, 1, 19, '#dca084');
    rr(q, 240, 113, 60, 5, '#b8806a'); rr(q, 240, 113, 60, 1, '#f0c4a4'); rr(q, 240, 117, 60, 1, '#5a3024'); BGX.line(q, 306, 84, 312, 134, '#7a5434', 2); rr(q, 301, 76, 9, 10, '#a87c4e'); rr(q, 301, 76, 9, 1, '#e0b47c'); rr(q, 301, 76, 1, 10, '#d0a068');   // 靠在旁邊的長柄木鏟
  };
  const cakeShop = (g0, R) => {
    const B = P(), wd = '#5e3e28', q = B.sheet();
    B.plaster(q, 0, 8, 320, 124, '#c4a47a', { seed: 9, eave: 10, damp: 14, dampC: '#8a7256' }); B.planks(q, 0, 120, 320, 135, '#6a4830', { bw: 7, seed: 4, eave: 1 }); rr(q, 0, 119, 320, 2, '#8a6242'); rr(q, 0, 119, 320, 1, '#b48860');
    for (const x of [104, 210]) B.planks(q, x, 6, x + 7, 135, wd, { bw: 7, seed: x, eave: 8 }); B.planks(q, 0, 0, 320, 8, wd, { bw: 4, horiz: 1, seed: 3, eave: 0 }); rr(q, 0, 8, 320, 1, '#22140c'); for (let y = 0; y < 5; y++) rr(q, 0, 9 + y, 320, 1, `rgba(20,10,8,${0.4 - y * 0.07})`);
    B.lattice(q, 120, 28, 40, 30, { c: '#5a3a22', paper: '#fbecc0' }); rr(q, 116, 24, 48, 3, '#4a2e1c'); rr(q, 116, 24, 48, 1, '#8a6040');
    cakeWall(q); cakeRack(q); cakeOven(q);
    B.street(q, 135, '#8c6a54', { hz: 88, rowH: 13, bw: 34, seed: 11, worn: (x, y) => Math.max(0, 1 - Math.hypot((x - 150) / 110, (y - 158) / 20)), tone: (x, y) => (y < 140 ? -0.24 * (140 - y) / 5 : 0) });
    rr(q, 218, 135, 102, 2, 'rgba(16,8,6,0.4)'); doughTable(q, R);
    flourSack(q, 14, 153, 20, 18, '#d8ccb0'); flourSack(q, 29, 156, 20, 17, '#cabd9e'); flourSack(q, 19, 171, 22, 18, '#e0d4b8');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r >> 1); i++) { const x = 288 + i * 10 + r * 2, y = 164 - r * 7; if (!r) rr(q, x, y, 11, 1, 'rgba(16,8,6,0.4)'); rr(q, x, y - 7, 10, 7, '#c0322a'); rr(q, x, y - 7, 10, 1, '#f08068'); rr(q, x, y - 6, 1, 6, '#dc5040'); rr(q, x + 4, y - 7, 1, 7, '#f0c850'); rr(q, x, y - 4, 10, 1, '#f0c850'); rr(q, x + 3, y - 5, 3, 3, '#f8dc80'); rr(q, x + 9, y - 7, 1, 7, '#8a201c'); rr(q, x, y - 1, 10, 1, '#8a201c'); }
    for (let i = 0; i < 5; i++) { const x = 226 + i * 5, y = 143 - (i % 2) * 4; rr(q, x, y, 12, 3, '#7a5030'); rr(q, x, y, 12, 1, '#a87a4c'); rr(q, x, y, 2, 3, '#e0c08c'); rr(q, x + 1, y + 1, 1, 1, '#a87a48'); rr(q, x, y + 3, 12, 1, 'rgba(16,8,6,0.4)'); }
    B.nightfall(q, { amb: '#b6a6a4', sat: 0.96, steps: 7, lamps: [[140, 54, 110, 1, '#ffe6b0'], [270, 108, 84, 1, '#ff9a50'], [176, 154, 100, 0.7, '#ffe0b0'], [26, 160, 60, 0.5, '#ffe6c0']] });
    // 天剛亮的光從窗子斜斜照進來
    for (let y = 60; y < 134; y++) { const x0 = R0(121 + (y - 58) * 0.7), v = 0.62 - (y - 60) / 150; for (let x = x0; x < x0 + 38; x++) if (B.pick([0, 1], v * 0.8 - ((x - x0) % 13 === 0 ? 0.4 : 0), x, y)) rr(q, x, y, 1, 1, 'rgba(255,238,180,0.24)'); }
    B.ditherGlow(q, 270, 106, 34, '#ff9040', 0.24); B.paste(g0, q);
  };

  // ---------- 六、中秋夜的溪邊 ----------
  // 2026-12-28 重畫：對岸的房子點著燈，月亮和燈映在水裡；近處是秋草、蘆葦、石階、桂花樹和賞月的草蓆
  const MOON = { x: 206, y: 42, r: 23 };
  const moonBank = (g, R) => {
    const B = P(), N = B.vnoise, S = { day: false, season: 2 };
    B.ditherGrad(g, 0, 106, ['#0a1030', '#14204a', '#243668', '#465a88']); B.stars(g, R, 60, 70, '#d0d8ff', '#ffe4a8');
    B.ditherGlow(g, MOON.x, MOON.y, 78, '#ffe8b0', 0.32);
    for (let dy = -MOON.r; dy <= MOON.r; dy++) for (let dx = -MOON.r; dx <= MOON.r; dx++) { const d = Math.hypot(dx, dy) / MOON.r; if (d > 1.01) continue; const n = N(dx * 0.11 + 20, dy * 0.13 + 9, 5) * 0.7 + N(dx * 0.3 + 7, dy * 0.3, 8) * 0.3; let t = 0.98 - Math.max(0, d - 0.62) * 0.7 - (dx + dy) / MOON.r * 0.06; if (n > 0.54 && d < 0.93) t -= 0.36 + (n - 0.54) * 0.6; rr(g, MOON.x + dx, MOON.y + dy, 1, 1, B.pick(['#b8a272', '#d8c594', '#ecdeb2', '#f9f0cc', '#fffae4', '#fffdf2'], t, dx + 40, dy + 40)); }
    B.cloud(g, 214, 62, 96, 11, '#dcd4d8', '#8e94b6', '#4c5988'); B.cloud(g, 84, 28, 66, 9, '#b0b4d0', '#6a74a0', '#3c4878'); B.cloud(g, 0, 58, 52, 6, '#8a92b8', '#4e5a88', '#2e3a66');
    B.peaks(g, R, 98, 34, '#25345a', { lit: '#41527e', dark: '#172242', mist: '#6474a0', mistH: 14, mistA: 0.4, count: 5 });
    B.townRow(g, 99, { ...S, wh: 7, seed: 4, houses: [[-8, 34, 22, { two: 1, seed: 3 }], [98, 30, 18, { seed: 5, lamp: 1 }], [146, 36, 22, { shop: 1, seed: 11 }], [188, 32, 18, { wall: 'planks', shop: 1, seed: 6 }], [230, 38, 27, { two: 1, shop: 1, seed: 12 }], [284, 40, 24, { seed: 14, lamp: 1 }]], willows: [[132, 52, 5], [282, 48, 8]] });
    for (const [x, k] of [[112, 3], [120, 8], [186, 12], [194, 5], [222, 17], [276, 21]]) { fan(g, x, 99, k, true); B.ditherGlow(g, x + 6, 96, 7, '#ffb060', 0.5); rr(g, x + 6, 95, 2, 2, '#ffcf80'); }   // 對岸放燈的人
    // 溪水：月亮、燈火的倒影
    B.lake(g, R, 106, 154, '#34508a', '#101d40', { mid: '#1c3262', lit: { x: MOON.x, c: '#ffeab8', w: 15 }, seed: 9, n: 1.1 });
    B.humpBridge(g, 6, 98, 108, 21, '#56627e', { day: false, seed: 4 }); for (const x of [30, 74]) { B.lantern(g, x, 84, '#e8602e', true); }
    B.flip(g, 107, 38, { a: 0.62, tint: '#1a2c58', ta: 0.3, seed: 5 });
  };
  NEAR.moon_bank = (g, R) => {
    const B = P(), S = { day: false, season: 2 }, top = (x) => 148 + sin(x / 40) * 2.4 + sin(x / 13) * 0.8;
    B.bankGrass(g, top, () => 180, { ...S, seed: 8, hz: 100, soil: false, n: 1.2, bloom: 0.6, pal: ['#1a2a34', '#28403f', '#3f594c', '#66785c', '#959c78'] }); const e = B.rampOf('#3a4252'); for (let x = 0; x < 320; x++) { const y = R0(top(x)); rr(g, x, y - 1, 1, 1, '#9aa2b0'); rr(g, x, y, 1, 1, e[3]); rr(g, x, y + 1, 1, 1, e[1]); }   // 月光照亮的岸邊
    B.waterSteps(g, 160, 145, 3, 40, 9, 5, '#5a6680', { day: false });
    const rd = (x0, x1, h, n, sd) => B.reedBed(g, x0, x1, (x) => top(x) + 3, { day: false, season: 2, h, n, seed: sd, deep: 4, plume: 1.35, stalk: ['#40604e', '#5e8060', '#88a474', '#bccc94'] }); rd(2, 66, 30, 22, 5); rd(60, 96, 20, 10, 8); rd(228, 300, 27, 22, 6);
    // 草蓆：月餅、柚子、茶壺、一盞小燈
    const m = B.rampOf('#a08e5e'); g.save(); g.globalAlpha = 0.4; for (let k = 0; k < 14; k++) rr(g, 72 - k + 2, 160 + k, 62, 1, '#0a1218'); g.restore(); for (let k = 0; k < 13; k++) for (let i = 0; i < 62; i++) { const x = 74 - k + i; rr(g, x, 159 + k, 1, 1, B.pick(m, k === 0 || k === 12 || i === 0 || i === 61 ? 0.86 : 0.5 + (((i >> 1) + (k >> 1)) & 1 ? 0.14 : -0.1) + (B.vnoise(i * 0.2, k * 0.4, 3) - 0.5) * 0.3, x, 159 + k)); }
    const w = B.rampOf('#7a5438'); for (const [x, y] of [[87, 160], [112, 160], [84, 164], [110, 164]]) rr(g, x, y, 2, 5, w[1]); for (let j = 0; j < 6; j++) for (let i = 0; i < 31; i++) { const x = 86 - (j >> 1) + i; rr(g, x, 156 + j, 1, 1, B.pick(w, j < 5 ? 0.8 - j * 0.06 + (B.vnoise(i * 0.12, j, 5) - 0.5) * 0.3 : 0.2, x, 156 + j)); }
    plate(g, 87, 157, 12); for (const [x, y] of [[88, 154], [93, 154], [90, 151]]) { rr(g, x, y, 5, 3, '#c8883e'); rr(g, x, y, 5, 1, '#f0c880'); rr(g, x + 4, y + 1, 1, 2, '#8a5424'); rr(g, x + 1, y + 1, 1, 1, '#8a5424'); rr(g, x + 3, y + 1, 1, 1, '#8a5424'); } B.reliefShape(g, [[102, 157], [101, 152], [105, 149], [109, 152], [108, 157]], ['#4a5a24', '#6e8434', '#94a848', '#b8c868', '#dce690', '#f6fac8'], { r: 4 }); rr(g, 105, 147, 1, 2, '#5a4a30');
    rr(g, 111, 151, 5, 6, '#8e9ab0'); rr(g, 111, 151, 1, 6, '#c8d2e0'); rr(g, 115, 152, 1, 5, '#5a667e'); rr(g, 112, 149, 3, 2, '#a8b4c8'); rr(g, 116, 153, 2, 1, '#8e9ab0');
    { const x = 76, y = 160; rr(g, x - 3, y - 1, 7, 1, '#3a2418'); rr(g, x - 3, y - 9, 7, 1, '#6a4428'); for (let j = 0; j < 7; j++) for (let i = -2; i < 3; i++) rr(g, x + i, y - 8 + j, 1, 1, Math.abs(i) < 1 && j > 1 ? '#fff4c8' : '#ffc468'); rr(g, x - 3, y - 8, 1, 7, '#6a4428'); rr(g, x + 3, y - 8, 1, 7, '#4a2c1a'); rr(g, x, y - 11, 1, 2, '#6a4428'); B.lampLight(g, x, y - 2, 46, { k: 1.1, c: '#ffa648', sq: 1.3 }); }
    // 右邊的桂花樹：一簇一簇的小黃花，枝上掛一盞燈
    const lf = ['#0e2026', '#17302e', '#22443a', '#345c48', '#547a5a'];
    B.bough(g, 300, 164, 100, '#3a2c2a', { seed: 6, leaf: lf, lean: -0.08, w: 9, size: 13, depth: 4 }); const im = g.getImageData(0, 0, 320, 180).data;
    for (let i = 0; i < 420; i++) { const x = R0(236 + B.hash(i, 1, 5) * 84), y = R0(58 + B.hash(i, 2, 5) * 66), q = (y * 320 + x) * 4; if (im[q + 3] < 200 || im[q + 1] < im[q] + 6) continue; rr(g, x, y, 1, 1, ['#d8a23c', '#f0c858', '#ffe89a'][i % 3]); if (i % 3 === 0) rr(g, x + 1, y, 1, 1, '#c88a2c'); }
    for (let i = 0; i < 46; i++) rr(g, 262 + B.hash(i, 3, 5) * 56, 158 + B.hash(i, 4, 5) * 14, 1, 1, i & 1 ? '#d8a23c' : '#f0c858');
    rr(g, 276, 112, 1, 8, '#2a1c18'); B.lantern(g, 276, 126, '#e8602e', true); B.lampLight(g, 276, 128, 44, { k: 0.9, c: '#ff9a48' });
  };
  // 一盞水燈：紅紙折的蓮花燈（s 大小 1～3），水裡有倒影
  const waterLamp = (g, x, y, s, t, i, c) => {
    const f = 0.75 + 0.25 * sin(t * 5 + i * 1.7), p = c || [['#8a2418', '#e8502e', '#ff9a50', '#fff0b0'], ['#8a4a18', '#f0962e', '#ffc860', '#fff6cc'], ['#8a2a48', '#e86a8a', '#ffb0b8', '#fff4d8']][i % 3]; x = R0(x); y = R0(y + sin(t * 1.3 + i) * 0.7);
    glow(g, x, y - 1, 6 + s * 4, p[1], 0.42 * f);
    if (s < 2) { rr(g, x - 1, y, 3, 1, p[0]); rr(g, x - 1, y - 1, 3, 1, p[1]); rr(g, x, y - 2, 1, 2, p[3]); } else if (s < 3) { rr(g, x - 2, y, 5, 1, p[0]); rr(g, x - 3, y - 1, 7, 1, p[1]); rr(g, x - 2, y - 2, 5, 1, p[2]); rr(g, x - 1, y - 3, 3, 2, p[3]); rr(g, x, y - 4, 1, 1, p[2]); rr(g, x - 3, y - 2, 1, 1, p[2]); }
    else { rr(g, x - 3, y, 7, 1, p[0]); rr(g, x - 5, y - 1, 11, 1, p[1]); rr(g, x - 4, y - 2, 9, 1, p[1]); rr(g, x - 5, y - 2, 1, 1, p[2]); rr(g, x + 5, y - 2, 1, 1, p[2]); rr(g, x - 3, y - 3, 7, 1, p[2]); rr(g, x - 2, y - 4, 5, 2, p[3]); rr(g, x - 1, y - 6, 3, 2, p[3]); rr(g, x - 3, y - 4, 1, 1, p[2]); rr(g, x + 3, y - 4, 1, 1, p[2]); rr(g, x, y - 7, 1, 1, '#ffffff'); }
    g.globalAlpha = 0.5 * f; for (let k = 0; k < 3 + s; k++) rr(g, x - 1 + sin(t * 3 + k + i), y + 2 + k * 2, 2 + (k % 2), 1, p[2]); g.globalAlpha = 1;
  };
  const wlamp = waterLamp;

  // ---------- 七、重陽：登高的山頂 ----------
  // 山谷裡看得到的桃溪：一塊一塊收割前後的稻田，一條亮亮的溪繞過鎮子的屋頂
  const peakCreek = (y) => { const v = (y - 112) / 34; return 176 + 60 * Math.sin(v * 3.6 + 0.4) - 74 * v; };
  const peakValley = (g) => {
    const B = P(), H = B.hash, F = ['#dcb85e', '#caa24e', '#aaa055', '#e8cc80', '#8f9c58', '#b8904c'], wt = B.rampOf('#86bcd4');
    for (let y = 110; y < 152; y++) {
      const z = 34 / (y - 103), row = Math.floor(z * 4), e = Math.floor(34 / (y - 102) * 4) !== row, m = peakCreek(y), hw = 0.8 + Math.pow((y - 112) / 34, 1.6) * 6;
      for (let x = 0; x < 320; x++) { const u = (x - 170) * z / 30 + row * 0.43 + (B.vnoise(x * 0.03, y * 0.08, 3) - 0.5) * 0.4 + 50, k = Math.floor(u), f = u - k, d = Math.abs(x - m) / hw; let c = F[Math.floor(H(k, row, 7) * 6)]; if (y > 111 && d < 1) c = B.pick(wt, 0.66 - d * 0.2 + (H(x >> 2, y, 6) - 0.5) * 0.4, x, y); else if (y > 111 && d < 1.6) c = '#c0ae7c'; else if (e || f < 0.05 * z) c = sh(c, -0.24); else if (f < 0.1 * z) c = sh(c, 0.18); else c = sh(c, (B.vnoise(x * 0.4, y * 0.9, 8) - 0.5) * 0.3); rr(g, x, y, 1, 1, c); }
    }
    B.mistBand(g, 102, 116, '#f0ecdc', 0.4, 'bell');
    // 鎮子：小小的瓦房一排一排，中間夾著樹，一座小塔，兩三道炊煙
    const LF = ['#4a5a34', '#66743c', '#8a8a48', '#aea25a', '#d0c078'], MP = ['#8a3a20', '#b4542a', '#d8803c', '#f0a850', '#fccf84'];
    [[104, 118, 6, 3], [114, 117, 7, 3], [125, 118, 6, 3], [136, 118, 7, 3], [98, 122, 8, 3], [110, 122, 8, 4], [122, 123, 9, 4], [135, 122, 8, 3], [147, 121, 7, 3], [92, 127, 9, 4], [105, 128, 10, 4], [119, 128, 9, 4], [132, 128, 9, 4], [204, 119, 6, 3], [214, 120, 7, 3], [226, 119, 6, 3]].forEach(([x, y, w, h], i) => { B.foliage(g, [[x + w + 1, y - 2, 3, 2.4]], i % 4 === 1 ? MP : LF, i); B.hut(g, x, y, w, h, { day: true, seed: i }); });
    for (let k = 0; k < 4; k++) { const w = 7 - k * 2, y = 114 - k * 4; rr(g, 146 - (w >> 1), y - 3, w, 4, '#c8a890'); rr(g, 146 - (w >> 1), y - 3, 1, 4, '#ece0cc'); rr(g, 146 - (w >> 1) - 1, y - 4, w + 2, 1, '#565864'); } rr(g, 146, 95, 1, 4, '#565864');
    for (const [x, y, s] of [[112, 114, 1], [128, 118, 2], [212, 116, 3]]) for (let k = 0; k < 13; k++) rr(g, x + sin(k * 0.5 + s) * (0.6 + k * 0.14) + k * 0.24, y - k, 1 + (k >> 3), 1, `rgba(255,252,240,${(0.62 * (1 - k / 14)).toFixed(2)})`);
  };
  const autumnPeak = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 116, ['#2e6ab4', '#5e9ad4', '#a8cfe8', '#f6e8c8']); B.ditherGlow(g, 72, 24, 40, '#fff4c8', 0.55); BGX.disc(g, 72, 24, 8, '#ffeeb0'); BGX.disc(g, 71, 23, 6, '#fffdf0');
    B.cloud(g, 168, 18, 84, 7, '#ffffff', '#f0f2f4', '#ccd6e4'); B.cloud(g, 12, 44, 50, 5, '#fffdf6', '#f4eee2', '#d8dade'); B.cloud(g, 252, 46, 60, 5, '#fffdf6', '#f4eee2', '#d8dade');
    B.range(g, 116, 72, { seed: 26, c: '#7698ac', lit: '#9cbac4', dark: '#567a90', mist: '#eeeadc', haze: 0.36, list: [[22, 44, 52], [92, 66, 54], [164, 46, 46], [226, 72, 56], [300, 52, 50]] });
    B.range(g, 118, 34, { seed: 35, n: 6, c: '#8a8c58', lit: '#c0a45c', dark: '#5e6e54', mist: '#eeeadc', haze: 0.22, trees: true });
    peakValley(g);
    for (const [x, y, w, h] of [[-24, 136, 84, 11], [74, 140, 76, 9], [196, 137, 96, 11], [284, 132, 60, 8]]) B.cloud(g, x, y, w, h, '#ffffff', '#eef2f6', '#bccbdc');   // 山腰飄著幾團雲，雲中間看得到山谷
  };
  // 歇腳的茅草亭：原木柱子、厚茅草頂、兩根柱子中間一條長凳
  const peakHut = (g) => {
    const B = P(), wd = B.rampOf('#86603c'), st = B.rampOf('#9a9284'); rr(g, 10, 149, 78, 3, 'rgba(50,40,30,0.3)');
    for (const x of [28, 66]) B.post(g, x, 104, 142, 3, wd.map((c) => B.mix(c, '#4a5060', 0.36)), { seed: x }); rr(g, 24, 109, 48, 2, wd[1]);
    for (const x of [16, 76]) { B.post(g, x, 104, 148, 5, wd, { seed: x, grain: 0.36 }); rr(g, x - 2, 146, 9, 4, st[3]); rr(g, x - 2, 146, 9, 1, st[5]); rr(g, x + 4, 147, 3, 3, st[1]); } rr(g, 14, 106, 70, 3, wd[2]); rr(g, 14, 106, 70, 1, wd[4]); for (const [x, s] of [[21, 1], [75, -1]]) for (let k = 0; k < 7; k++) rr(g, x + s * k, 115 - k, 2, 2, wd[3]);
    for (let x = 21; x < 76; x++) for (let k = 0; k < 4; k++) rr(g, x, 134 + k, 1, 1, wd[k === 0 ? 5 : k === 1 ? 4 : k === 2 ? 2 : 0]); for (const x of [26, 68]) { rr(g, x, 138, 3, 10, wd[2]); rr(g, x, 138, 1, 10, wd[4]); } for (let y = 124; y < 126; y++) rr(g, 21, y, 55, 1, wd[y === 124 ? 4 : 1]);
    B.thatchRoof(g, 2, 94, 78, 104, '#c4a058', { inset: 34, seed: 6, courses: 5 }); for (let k = 0; k < 6; k++) { const w = 1 + k * 0.9; rr(g, 48 - w, 71 + k, w * 2, 1, B.rampOf('#a8843e')[5 - (k >> 1)]); } rr(g, 46, 76, 5, 2, '#6a4a28');
  };
  // 石桌、五張石鼓凳（五個老朋友以前坐的）：左邊曬得到太陽，桌面磨得發亮
  const peakTable = (g, x, y) => {
    const B = P(), N = B.vnoise, st = B.rampOf('#c2beb6'), row = (w, yy, t, k = 0.42) => { for (let i = -w; i <= w; i++) rr(g, x + i, yy, 1, 1, B.pick(st, t - i / (w + 1) * k + (N((x + i) * 0.3, yy * 0.4, 5) - 0.5) * 0.3, x + i, yy)); };
    ell(g, x + 3, y + 13, 25, 4, 'rgba(44,30,20,0.42)'); for (let k = 0; k < 11; k++) row([7, 6, 5, 5, 5, 6, 6, 7, 8, 9, 10][k], y + 3 + k, k < 3 ? 0.14 : k > 7 ? 0.62 : 0.4); for (let k = 0; k < 4; k++) row(20 - k, y + 1 + k, 0.44 - k * 0.14);
    for (let b = -4; b <= 4; b++) { const w = R0(20 * Math.sqrt(1 - b * b / 20)); for (let i = -w; i <= w; i++) { const e = Math.hypot(i / 20, b / 4.4); rr(g, x + i, y - 1 + b, 1, 1, B.pick(st, (e > 0.88 ? 0.92 : e > 0.74 ? 0.5 : 0.74) - i / 20 * 0.12 + (N((x + i) * 0.2, (y + b) * 0.6, 8) - 0.5) * 0.34, x + i, y + b)); } }
  };
  const peakStool = (g, x, y) => {
    const B = P(), N = B.vnoise, st = B.rampOf('#b6b2aa'); ell(g, x + 2, y + 5, 9, 2, 'rgba(44,30,20,0.42)');
    for (let k = 0; k < 7; k++) { const w = [5, 6, 6, 7, 6, 6, 5][k]; for (let i = -w; i <= w; i++) rr(g, x + i, y - 1 + k, 1, 1, B.pick(st, 0.56 - i / w * 0.34 - (k === 1 || k === 5 ? 0.16 : 0) + (N((x + i) * 0.4, k, 3) - 0.5) * 0.24, x + i, y + k)); } ell(g, x, y - 2, 5, 1, st[5]); rr(g, x - 4, y - 3, 8, 1, st[5]); rr(g, x - 3, y - 2, 6, 1, st[4]);
  };
  NEAR.autumn_peak = (g, R) => {
    const B = P(), H = B.hash, RD = ['#6e2418', '#a83c22', '#d8622c', '#f29444', '#fcc878'], OR = ['#7c4214', '#b8691c', '#e0922c', '#f6bc4c', '#fde08c'];
    // 山頂：黃草坡，中間踩出一塊平地；邊上幾塊石頭
    B.boulder(g, 118, 146, 26, 11, '#948a7a', { seed: 4, moss: '#8a8a4c' }); B.boulder(g, 214, 145, 18, 8, '#948a7a', { seed: 8, moss: '#8a8a4c' });
    B.hillGrass(g, (x) => 142 + sin(x / 23) * 1.6 + sin(x / 7) * 0.7, 180, '#c4a452', { seed: 9, dirt: '#a48a60', rough: 0.36, len0: 2.4, len1: 7, path: (x, y) => 1.45 - Math.hypot((x - 164) / (60 + (y - 160) * 0.5), (y - 163) / 15) + (x < 110 ? Math.max(0, 0.5 - Math.abs(y - 164 - (110 - x) * 0.03) / 9) : 0) });
    for (let i = 0; i < 26; i++) { const x = 112 + H(i, 1, 6) * 104, y = 150 + H(i, 2, 6) * 26; rr(g, x, y, 2 + H(i, 3, 6) * 2, 1, '#8c8068'); rr(g, x, y - 1, 1 + H(i, 3, 6) * 2, 1, '#dcd2b8'); }   // 小石子
    peakHut(g);
    // 右邊兩棵紅葉，根抓著石頭
    B.boulder(g, 302, 154, 40, 14, '#948a7a', { seed: 12, moss: '#8a8a4c' }); B.bough(g, 244, 148, 62, '#5a3c30', { seed: 5, leaf: OR, w: 5, size: 8, depth: 3 }); B.bough(g, 288, 151, 104, '#5a3c30', { seed: 11, leaf: RD, w: 8, size: 12, depth: 4 });
    for (let i = 0; i < 90; i++) { const x = 214 + H(i, 1, 8) * 106, y = 147 + H(i, 2, 8) * 32; rr(g, x, y, 2, 1, (x > 262 ? ['#d85a2c', '#a83a24', '#f0a048'] : ['#e8a030', '#f8cc60', '#b8691c'])[i % 3]); }
    peakTable(g, 165, 152); for (const [x, y] of [[134, 157], [142, 168], [165, 172], [188, 168], [196, 157]]) peakStool(g, x, y);
    // 一叢一叢的菊花
    for (const [x, y] of [[104, 156], [112, 170], [92, 172], [218, 172], [228, 162], [40, 164]]) { rr(g, x - 8, y + 1, 17, 2, 'rgba(60,50,20,0.3)'); B.foliage(g, [[x - 4, y - 2, 5, 4], [x + 4, y - 2, 5, 4], [x, y - 4, 6, 4]], B.leafPal('green', 1, true), x); for (let i = 0; i < 9; i++) { const dx = R0((i - 4) * 2.1), dy = R0(-3 - hs(i, y) * 7), c = ['#f0bc30', '#f0ead8', '#ec8c34'][x % 3]; Scene201.mum(g, x + dx, y + dy, c, sh(c, 0.45), sh(c, -0.28)); } }
  };

  // ---------- 八、臘八：村口雪地裡的粥棚 ----------
  // 粥棚：柱子撐著厚茅草頂、上面壓著雪，後面掛蘆葦簾子擋風；兩口鍋在 204 和 252（火、熱氣、粥的顏色在會動的那一層，鍋面 y 117、灶口 y 133～143）
  const porridgeShed = (g, sn) => {
    const B = P(), H = B.hash, N = B.vnoise, wd = B.rampOf('#7e5836'), rd = B.rampOf('#b0905c'), ir = B.rampOf('#42424e');
    rr(g, 160, 143, 142, 3, 'rgba(70,90,130,0.34)');
    for (let y = 86; y < 139; y++) for (let x = 168; x < 293; x++) { const k = (y - 92) % 14, dy = R0(Math.sin((x - 168) * 0.16) * 1.2); let t = 0.5 + (x & 1 ? 0.14 : -0.12) + (N(x * 0.6, y * 0.05, 3) - 0.5) * 0.5 + (H(x, y >> 3, 4) > 0.93 ? -0.3 : 0) - Math.max(0, 100 - y) * 0.03; if ((k + 28 + dy) % 14 === 0) t = 0.92; else if ((k + 27 + dy) % 14 === 0) t = 0.08; if (y > 136 && H(x, y, 5) < 0.4) continue; rr(g, x, y, 1, 1, B.pick(rd, t, x, y)); }
    B.ditherGlow(g, 228, 126, 50, '#ffa850', 0.32);
    for (const x of [163, 292]) { B.post(g, x, 84, 143, 5, wd, { seed: x, grain: 0.34 }); rr(g, x - 1, 100, 7, 1, '#c8b088'); rr(g, x - 1, 102, 7, 1, '#a89068'); B.boulder(g, x + 2, 145, 13, 4, sn, { seed: x, snow: sn }); }
    rr(g, 158, 86, 144, 4, wd[1]); rr(g, 158, 89, 144, 1, wd[0]); for (let x = 166; x < 298; x += 13) { rr(g, x, 87, 3, 3, wd[4]); rr(g, x + 2, 87, 1, 3, wd[0]); }
    B.thatchRoof(g, 146, 314, 60, 86, '#a88850', { inset: 26, seed: 4, snow: sn, courses: 4 }); for (let x = 152; x < 308; x += 7) { const n = H(x, 1, 6); if (n > 0.4) { const L = 2 + R0(n * 5); rr(g, x, 89, 1, L, '#d4e8f8'); rr(g, x, 89, 1, 1, '#ffffff'); } }   // 簷口的冰柱
    B.lantern(g, 180, 96, '#e0422e', true); B.lantern(g, 282, 96, '#e0422e', true);
    for (const x of [204, 252]) {
      B.bricks(g, x - 19, 126, x + 20, 144, '#a8765a', { bw: 9, bh: 4, seed: x }); rr(g, x - 21, 124, 43, 3, '#8a7260'); rr(g, x - 21, 124, 43, 1, '#d0b494'); rr(g, x - 19, 143, 39, 1, '#5a3a2c'); rr(g, x + 17, 127, 3, 17, 'rgba(40,20,30,0.28)');
      for (const [c, d] of [['#6a4436', 0], ['#1c0f0c', 1]]) for (let k = d; k < 11; k++) { const w = (k < 3 + d ? 5 + (k - d) * 0.7 : 7) - d; rr(g, x - w, 133 + k, w * 2 + 1, 1, d && k > 7 ? '#3a1a10' : c); }   // 灶口
      for (let k = 0; k < 8; k++) { const w = 21 - Math.pow(k / 7, 2.2) * 5; for (let i = -R0(w); i <= R0(w); i++) rr(g, x + i, 117 + k, 1, 1, B.pick(ir, 0.64 - i / w * 0.4 - k * 0.03 + (N(i * 0.3, k * 0.5, x) - 0.5) * 0.24, x + i, 117 + k)); }
      ell(g, x, 117, 21, 3, ir[4]); ell(g, x, 117, 19, 2, '#8a4a3a'); for (let i = 0; i < 16; i++) rr(g, x - 15 + H(i, 1, x) * 29, 116 + H(i, 2, x) * 2.6, 2, 1, ['#c86a50', '#f0dcb8', '#6a2a24', '#d8a060'][i % 4]);
      for (const s of [-1, 1]) { rr(g, x + s * 21 - 1, 115, 3, 3, ir[3]); rr(g, x + s * 21, 116, 1, 1, ir[0]); } BGX.line(g, x + 8, 116, x + 17, 100, wd[2], 2); BGX.line(g, x + 8, 116, x + 17, 100, wd[5], 1);
    }
    // 兩口鍋中間的小桌：一疊一疊的碗
    rr(g, 221, 129, 15, 2, wd[5]); rr(g, 221, 131, 15, 1, wd[2]); for (const x of [222, 233]) rr(g, x, 132, 2, 12, wd[x < 230 ? 4 : 1]); for (let i = 0; i < 6; i++) for (const x of [222, 229]) { if (i > 4 && x > 225) continue; rr(g, x, 127 - i * 2, 6, 1, '#fbf8f0'); rr(g, x + 1, 128 - i * 2, 4, 1, '#8aa0b8'); }
  };
  // 柴堆：一根一根圓的，看得到年輪，上面蓋著雪
  const snowLogs = (g, x, y, sn) => {
    const B = P(), pal = B.rampOf('#a8784a'); for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const cx = x + i * 7 + r * 3.5, cy = y - 3 - r * 6; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = Math.hypot(a, b); if (d > 3.5) continue; rr(g, cx + a, cy + b, 1, 1, d > 2.6 ? pal[a + b < 0 ? 2 : 0] : d < 0.8 ? pal[1] : (R0(d) & 1) ? pal[5] : pal[3]); } if (r === 3 - (i ? 1 : 0) || i === 4 - r || i === 0) { rr(g, cx - 2, cy - 4, 5, 1, sn[4]); rr(g, cx - 3, cy - 3, 6, 1, sn[4]); rr(g, cx + 1, cy - 2, 2, 1, sn[2]); } }
  };
  // 孩子堆的雪人：頭上扣一只舊竹簍，圍一條紅布
  const snowKid = (g, x, y, sn) => {
    const B = P(), ball = (cy, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.hypot(a, b) <= r + 0.3) rr(g, x + a, cy + b, 1, 1, B.pick(sn, 0.86 - a / r * 0.22 - b / r * 0.34, x + a, cy + b)); };
    rr(g, x - 7, y, 17, 2, 'rgba(70,90,130,0.3)'); ball(y - 6, 7); ball(y - 16, 5); rr(g, x - 5, y - 12, 10, 2, '#c8382c'); rr(g, x - 5, y - 12, 10, 1, '#ec6a50'); rr(g, x + 3, y - 10, 2, 5, '#b02c24'); rr(g, x - 2, y - 17, 1, 2, '#2a2430'); rr(g, x + 2, y - 17, 1, 2, '#2a2430'); rr(g, x, y - 15, 3, 1, '#e8803a'); B.basket(g, x, y - 19, 5, '#a8884e', { h: 5 }); for (const s of [-1, 1]) { BGX.line(g, x + s * 6, y - 8, x + s * 11, y - 13, '#5a4438', 1); rr(g, x + s * 11 - (s < 0 ? 1 : 0), y - 15, 1, 2, '#5a4438'); }
  };
  const labaShed = (g, R) => {
    const B = P(), H = B.hash, sn = B.snowPal(true), wd = B.rampOf('#7e5836');
    B.ditherGrad(g, 0, 106, ['#7c90b0', '#a2b2c8', '#c8d0da', '#ece6dc']); B.ditherGlow(g, 122, 34, 40, '#fff4d8', 0.5); BGX.disc(g, 122, 34, 7, '#fff8e4'); B.cloud(g, 6, 24, 104, 13, '#e6ebf2', '#bcc6d6', '#94a2b8'); B.cloud(g, 168, 10, 118, 14, '#e0e6ee', '#b6c2d2', '#8e9cb4'); B.cloud(g, 110, 44, 70, 7, '#eef0f2', '#ccd4de', '#a8b4c6');
    B.range(g, 110, 56, { seed: 15, n: 5, c: '#8b9cb4', lit: '#bcc8d6', dark: '#6e8298', mist: '#e2e4e8', haze: 0.4, snow: sn[4], sharp: 1.02 }); B.range(g, 111, 24, { seed: 21, n: 6, c: '#74889a', lit: '#a8b8c6', dark: '#5e7286', mist: '#dfe4ea', haze: 0.2, snow: sn[3], trees: true });
    B.farShore(g, 110, { day: true, snow: sn, season: 3, seed: 6, houses: [[4, 24, 10], [40, 22, 11], [74, 19, 9], [108, 27, 12], [142, 20, 9], [300, 24, 11]], tower: 98 });
    // 雪地：從牌坊到粥棚踩出一條路
    const way = (x, y) => { const v = (y - 110) / 24, a = v < 1 ? 1 - Math.abs(x - 62) / (6 + v * 22) : 0, m = 151 + Math.max(0, 74 - x) * 0.05 - Math.sin((x - 60) / 60) * 3, b = x > 30 && x < 316 ? 1 - Math.abs(y - m) / (6 + (x > 180 ? 5 : 0)) : 0; return Math.max(0, a, b) * 0.9; };
    B.snowfield(g, 110, 180, sn, { path: way, seed: 12, hz: 46 });
    for (let i = 0; i < 46; i++) { const x = 44 + i * 5.6 + H(i, 1, 5) * 3, y = 149 + (i & 1) * 4 + H(i, 2, 5) * 4 - Math.sin((x - 60) / 60) * 3; rr(g, x, y, 3, 1, sn[0]); rr(g, x, y + 1, 2, 1, sn[1]); rr(g, x + 3, y, 1, 1, sn[4]); }   // 腳印
    for (const [x, y, h] of [[118, 130, 7], [146, 134, 6], [20, 170, 9], [70, 176, 8], [196, 176, 7], [250, 178, 8], [312, 172, 9], [4, 136, 6]]) B.bladeTuft(g, x, y, h, '#a89a74', { n: 5, seed: x, snow: sn });
    // 村口的牌坊，屋脊上積著雪
    B.archway(g, 62, 134, 78, 52, '#b83228', '#3a4052', '桃溪村'); for (let x = 10; x < 114; x++) { const k = Math.abs(x - 62), y = 81 - 12 + (k > 34 ? (k - 34) * 0.12 : 0) - (k > 26 ? 0 : 2), n = B.vnoise(x * 0.14, 2, 6); rr(g, x, y, 1, 2 + R0(n * 2), sn[4]); rr(g, x, y + 2 + R0(n * 2), 1, 1, sn[1]); }
    for (const x of [27, 97]) B.boulder(g, x, 136, 17, 5, sn, { seed: x, snow: sn });
    B.bough(g, 136, 124, 58, '#5a4a44', { seed: 4, snow: sn, w: 4, depth: 4 }); B.bough(g, 314, 130, 66, '#5a4a44', { seed: 9, snow: sn, w: 5, depth: 4, lean: -0.06 });
    porridgeShed(g, sn); snowLogs(g, 297, 162, sn); sack(g, 274, 160, 15, 15, '#c8b890'); rr(g, 275, 144, 13, 2, sn[4]); rr(g, 274, 146, 6, 1, sn[3]);
    // 路邊積了雪的長凳、孩子堆的雪人
    rr(g, 106, 147, 32, 1, 'rgba(70,90,130,0.3)'); for (const x of [109, 131]) { rr(g, x, 140, 2, 7, wd[3]); rr(g, x + 2, 140, 1, 7, wd[1]); } rr(g, 106, 138, 31, 2, wd[3]); rr(g, 106, 140, 31, 1, wd[0]); for (let x = 106; x < 137; x++) { const n = R0(B.vnoise(x * 0.24, 1, 4) * 2); rr(g, x, 136 - n, 1, 2 + n, sn[4]); rr(g, x, 137, 1, 1, sn[3]); }
    snowKid(g, 11, 152, sn);
  };

  // ---------- 登記 ----------
  for (const [id, name, fn] of [['peach_bank', '桃花溪畔', peachBank], ['dragon_race', '龍舟賽的河岸', dragonRace], ['race_boat', '龍舟上', raceBoat], ['qiqiao', '乞巧棚', qiqiao],
    ['cake_shop', '老餅鋪', cakeShop], ['moon_bank', '中秋夜的溪邊', moonBank], ['autumn_peak', '登高的山頂', autumnPeak], ['laba_shed', '村口的粥棚', labaShed]]) { Village141.paint(id, name, (g, R, day) => { fn(g, R, day); if (NEAR[id]) near(g, id); }); Stage140.MAP[id] = 1; }

  // ---------- 會動的那一層 ----------
  let MUDW = null;   // 桃花溪變黃的那一張水
  Object.assign(Village141.live, {
    peach_bank: {
      back(g, t) {
        if (typeof Fest197 !== 'undefined' && Fest197.on('mud')) { MUDW = MUDW || (() => { const [c, q] = layer(); peachStream(q, MUD_WATER, null); peachSteps(q, MUD_WATER[0]); peachRocks(q, false, MUD_WATER[1]); peachRocks(q, true); peachWillow(q); return c; })(); g.drawImage(MUDW, 0, 0); }   // 上游倒了樹的那一年，溪水是黃的
        kite(g, t, 176, 34, 160, 99, 0); kite(g, t + 3, 96, 48, 72, 99, 2); kite(g, t + 7, 236, 22, 238, 101, 1);
        for (let i = 0; i < 6; i++) { const x = mod(i * 58 + t * 7, 340) - 10, y = cy(x) + sin(i * 2) * 3; rr(g, x - 3, y + 1, 7, 1, '#4e8a54'); rr(g, x - 4, y, 9, 1, '#7ab868'); rr(g, x - 1, y - 2, 3, 2, '#b8482e'); rr(g, x - 1, y - 2, 3, 1, '#e8a070'); }   // 荷葉托著的酒杯
        for (let i = 0; i < 20; i++) { const x = mod(hs(i, 7) * 330 + t * 9, 330) - 5; g.globalAlpha = 0.4 + 0.4 * sin(t * 2 + i); rr(g, x, cy(x) + (hs(i, 8) - 0.5) * 12, 4, 1, '#eefafe'); } g.globalAlpha = 1;
      },
      front(g, t) { fall(g, t, 34, ['#ffd6e2', '#f6a8c2', '#fff0f4'], { v: 11, dx: 10, sway: 8, big: 0.6, turn: true }); },
    },
    dragon_race: {
      back(g, t) {
        if (typeof Fest197 !== 'undefined' && Fest197.on('moor')) { dboat(g, 132, 124, t * 0.5, '#3a6ab0', 1, true); dboat(g, 230, 126, t * 0.5, '#c0382e', 3, true); }   // v197：還沒開賽，靠在岸邊
        else dboat(g, mod(t * 26 + 40, 460) - 110, 112, t, '#3a6ab0', 1), dboat(g, mod(t * 29 + 260, 460) - 110, 127, t * 1.05, '#c0382e', 3);
        for (let i = 0; i < 18; i++) { const x = mod(hs(i, 7) * 330 + t * 5, 330) - 5; g.globalAlpha = 0.35 + 0.35 * sin(t * 2 + i); rr(g, x, 104 + hs(i, 8) * 38, 6, 1, '#e4f4fa'); } g.globalAlpha = 1;
        near(g, 'dragon_race');
        [[8, 76, '#d8402e'], [248, 76, '#e8b840'], [8, 90, '#4a6ab0'], [248, 90, '#4a9a5a']].forEach(([x, y, c], i) => pennant(g, x, y, 26, 11, c, t, i * 1.3));
        cloth(g, 300, 78, 11, 42, '#d8402e', t, 1, { a: 4, hem: '#f0c850' });
      },
    },
    race_boat: { back: raceBack, front: raceFront },
    qiqiao: {
      back(g, t) {
        ['#3a5a9a', '#e8e0d0', '#b8384a', '#5a8ab0'].forEach((c, i) => cloth(g, 14 + i * 16, 72, 14, 58 - (i % 2) * 8, c, t, i * 0.9, { a: 4, v: 1.1 }));
        ['#d8402e', '#e8b840', '#4a9a5a', '#4a78b8', '#a85aa0', '#e88aa0'].forEach((c, i) => cloth(g, 105 + i * 20, 62, 4, 34, c, t, i * 1.1, { a: 6, v: 1.5 }));
        for (let i = 0; i < 3; i++) { const x = mod(t * 14 + i * 26, 420) - 40, y = 30 + i * 7 + sin(t * 1.3 + i) * 4, f = sin(t * 11 + i) > 0; rr(g, x, y, 5, 2, '#1e2230'); rr(g, x + 4, y - 1, 3, 2, '#1e2230'); rr(g, x + 7, y, 1, 1, '#6a6a72'); rr(g, x + 1, y + 2, 3, 1, '#f0f0f0'); rr(g, x - 5, y, 5, 1, '#1e2230'); rr(g, x - 7, y + 1, 3, 1, '#1e2230'); for (let q = 0; q < 4; q++) rr(g, x + 1 - q, y + (f ? -1 - q : 2 + q), 4 - q, 1, q === 1 ? '#f0f0f0' : '#2a3a68'); }   // 喜鵲
        smoke(g, 162, 102, t, { n: 6, h: 24, a: 0.3, c: '#e8e4e0', w: 3 });
      },
    },
    cake_shop: {
      back(g, t) {
        const f = 0.8 + 0.2 * sin(t * 7); flame(g, 252, 113, 36, 18, t, 0); flame(g, 258, 113, 24, 12, t * 1.2, 4); glow(g, 270, 108, 64, '#ff8a3a', 0.4 * f);
        for (let i = 0; i < 10; i++) { const u = mod(t * 0.4 + i / 10, 1); g.globalAlpha = 1 - u; rr(g, 256 + hs(i, 3) * 28 + sin(t + i) * 3, 108 - u * 26, 1, 1, '#ffd070'); } g.globalAlpha = 1;
        smoke(g, 52, 62, t, { n: 7, h: 24, a: 0.26, w: 8 });
        for (let i = 0; i < 16; i++) { const u = mod(hs(i, 5) + t * 0.03, 1), x = 126 + hs(i, 6) * 60 + u * 20; g.globalAlpha = 0.35 * sin(u * Math.PI); rr(g, x, 60 + u * 66, 1, 1, '#fff4cc'); } g.globalAlpha = 1;   // 光裡飄的麵粉
      },
    },
    moon_bank: {
      back(g, t) {
        for (let y = 108; y < 146; y += 2) { const u = (y - 106) / 44, w = 5 + u * 15 + sin(t * 2.2 + y) * 4, x = MOON.x + sin(t * 1.6 + y * 0.7) * (2 + u * 5); g.globalAlpha = 0.5 - u * 0.2; rr(g, x - w / 2, y, w, 1, '#fff0c0'); } g.globalAlpha = 1;   // 晃動的月影
        for (let i = 0; i < 16; i++) { const u = hs(i, 1), y = 110 + Math.pow(hs(i, 2), 1.3) * 32, k = (y - 106) / 40, x = mod(u * 360 - t * (2 + k * 3), 360) - 20; wlamp(g, x, y, k > 0.6 ? 2 : 1, t, i); }
        for (const x of Fest196Lamp()) wlamp(g, x.x, x.y, 2, t, 40);
        near(g, 'moon_bank');
        for (let i = 0; i < 12; i++) { g.globalAlpha = 0.3 + 0.5 * Math.abs(sin(t * 0.9 + i * 1.7)); rr(g, hs(i, 3) * 316, hs(i, 4) * 60, 1, 1, '#ffffff'); } g.globalAlpha = 1;
      },
      front(g, t) { fall(g, t, 12, ['#e8c058', '#fff0a8'], { v: 8, dx: -8, sway: 6, big: 0, top: 90 }); },
    },
    autumn_peak: {
      back(g, t) {
        const X = mod(t * 9, 460) - 60; for (let i = 0; i < 9; i++) { const s = i === 0 ? 0 : (i % 2 ? 1 : -1), k = Math.ceil(i / 2), x = X - k * 9, y = 40 + s * k * 4 + sin(t * 0.8 + i) * 1.5, f = sin(t * 6 + i * 0.7) > 0; rr(g, x, y, 5, 1, '#3a3a44'); rr(g, x + 1, y + (f ? -2 : 1), 2, 2, '#3a3a44'); }   // 南飛的雁
        g.globalAlpha = 0.5; for (let i = 0; i < 5; i++) { const x = mod(i * 84 + t * 3, 420) - 70, y = 126 + (i % 2) * 6; rr(g, x - 20, y, 40, 1, '#ffffff'); rr(g, x - 28, y + 1, 52, 1, '#ffffff'); rr(g, x - 14, y + 2, 34, 1, '#ffffff'); } g.globalAlpha = 1;
        near(g, 'autumn_peak');
      },
      front(g, t) { fall(g, t, 24, ['#d85a2c', '#f0a048', '#a83a24', '#f4c848'], { v: 13, dx: -13, sway: 10, big: 0.7, turn: true, top: 40 }); },
    },
    laba_shed: {
      back(g, t) {
        for (const x of [204, 252]) { flame(g, x - 5, 142, 11, 8, t, x); glow(g, x, 138, 26, '#ff8a3a', 0.4 + 0.1 * sin(t * 7 + x)); g.save(); g.beginPath(); g.rect(169, 88, 123, 60); g.clip(); for (let k = 0; k < 3; k++) smoke(g, x - 10 + k * 8, 115, t + x + k * 1.7, { n: 9, h: 34, a: 0.42, w: 9, v: 0.24, dx: -4 }); g.restore(); }
      },
      front(g, t) { fall(g, t, 70, ['#ffffff', '#f0f6fc', '#dce8f4'], { v: 18, dx: -9, sway: 5, big: 0.35 }); },
    },
  });
  // 少掌櫃自己放的那盞燈：從石階邊漂出去（story-11 的 Fest196.lamp 記放下去的時間）
  const Fest196Lamp = () => {
    const F = typeof Fest196 !== 'undefined' ? Fest196 : null; if (!F || !F.lamp) return [];
    const s = Math.max(0, performance.now() / 1000 - F.lamp), u = Math.min(1, s / 14);
    return [{ x: 160 - s * 3.2, y: 143 - u * 22 }];
  };

  // ---------- 站位 ----------
  const S = Stage140.SPOT;
  const at = (o) => Object.assign({}, S.glade, { door: { x: -16, y: 160 } }, o);
  S.peach_bank = at({ herb: { x: 92, y: 162 }, mat: { x: 236, y: 166 }, bank: { x: 160, y: 148 } });
  S.dragon_race = at({ stall: { x: 78, y: 168 }, seller: { x: 48, y: 168 }, drum: { x: 256, y: 162 }, quay: { x: 190, y: 156 } });
  S.race_boat = at({ drum: { x: 242, y: 147 }, stern: { x: 48, y: 147 }, mid: { x: 242, y: 147 }, door: { x: -16, y: 147 } });
  S.qiqiao = at({ table: { x: 160, y: 156 }, bowlL: { x: 178, y: 154 }, bowlR: { x: 200, y: 154 }, plate: { x: 126, y: 154 } });
  S.cake_shop = at({ bench: { x: 150, y: 154 }, oven: { x: 236, y: 154 }, shelf: { x: 60, y: 156 } });
  S.moon_bank = at({ steps: { x: 160, y: 160 }, mat: { x: 100, y: 170 }, tree: { x: 270, y: 166 } });
  S.autumn_peak = at({ hut: { x: 50, y: 158 }, st1: { x: 134, y: 160 }, st2: { x: 142, y: 171 }, st3: { x: 165, y: 175 }, st4: { x: 188, y: 171 }, st5: { x: 196, y: 160 } });
  S.laba_shed = at({ potL: { x: 200, y: 156 }, potR: { x: 250, y: 156 }, bowls: { x: 226, y: 156 }, gate: { x: 62, y: 150 } });
  for (const id of ['peach_bank', 'dragon_race', 'qiqiao']) S[id].crowdY = [172, 176, 174];   // 路人走在大家前面，不踩到攤子和長桌
  Village141.kit196 = { rr, sh, ell, hs, mod, man, table, plate, sack, basket, layer, stamp, smoke, glow, fall, cloth, kite, CLO, HEAD, dragonHead, LACQ, LAC, scaleAt, fan, waterLamp };   // 後面的 v197festbg 也用這些畫法
})();

// ===== [v197festbg] 節日第二輪以後的四張新場景，和現有場景裡多出來的東西 =====
// 用途：節日劇情（story-11 的 Fest197）用的圖
// - 新背景：alley_end 巷尾的小屋、osm_yard 桂花老院子、bell_fog 青崖觀的鐘亭（大霧）、muddy_creek 桃花溪上游、dragon_shed 造龍舟的船棚
// - 現有場景裡多出來的東西：村口的布龍、溪邊的風箏和紙條、曬書和下雨、碼頭上的紙喜鵲／貨船／漂走的柚子／對岸的燈、松林裡的扁擔、粥棚打翻的料
//   由 Fest197.fx 打開（演出表用 Fest197.add、Fest197.mark 設），過了那一天就不畫
// - 放在地上的東西（一碗粥、棋盤、擺滿菜的桌子、花糕籮筐）當成人一樣放上場：['put', 'p:bowl', 位置]，樣子畫在 Village141.prop197
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined' || !Village141.kit196) return;
  const { rr, sh, ell, hs, mod, man, table, plate, sack, basket, layer, stamp, smoke, glow, fall, cloth, kite, CLO, HEAD } = Village141.kit196;
  const R0 = Math.round, sin = Math.sin, cos = Math.cos, P = () => window.BG43, K = () => Village141.kit156, L = Village141.live;
  const TILE = { tile: '#5a626c', lo: '#3e454e', hi: '#7c858f', gap: '#2a2420', ridge: '#39404a' };
  const F = (k) => (typeof Fest197 !== 'undefined' ? Fest197.on(k) : undefined);
  const since = (k, t) => { const v = F(k); return Number.isFinite(v) ? Math.max(0, t - v) : -1; };   // 某件事開始幾秒了（還沒開始是 -1）
  const ent = (id) => Stage140.S.ents.find((e) => e.id === id && !e.gone);
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const more = (id, o) => {   // 接在原本會動的那一層後面
    const a = L[id] || (L[id] = {});
    for (const k of ['back', 'front']) { const f0 = a[k], f1 = o[k]; if (f1) a[k] = f0 ? (g, t) => { f0(g, t); f1(g, t); } : f1; }
  };
  // 一張只畫一次的小圖
  const CC = {};
  const once = (id, fn) => { if (!CC[id]) { const [c, q] = layer(); fn(q, typeof exRand === 'function' ? exRand('v197_' + id) : Math.random); CC[id] = c; } return CC[id]; };

  // ============ 一、桂花老院子 ============
  // 老屋的簷下：一串一串的玉米、辣椒、大蒜；k 是哪一種
  const osmString = (g, x, y, n, k) => {
    const H = P().hash, C = { corn: ['#a86c1c', '#e0a030', '#ffd868'], chili: ['#7a1c18', '#c4342a', '#f07a5a'], garlic: ['#a89c88', '#e4dcc8', '#ffffff'] }[k]; rr(g, x + 1, y, 1, n * 3 + 1, '#8a6a44');
    for (let i = 0; i < n; i++) for (const s of [0, 1]) { const q = H(i, s, x), xx = x + (s ? 2 : -1) - (k === 'chili' && q > 0.6 ? 1 : 0), yy = y + 2 + i * 3 + s; rr(g, xx, yy, 2, k === 'garlic' ? 2 : 3, C[s ? 0 : 1]); rr(g, xx, yy, 1, 1, C[2]); if (k === 'corn') rr(g, xx, yy - 1, 1, 1, '#d8c890'); }
  };
  // 左邊的老屋：門開著，屋簷下掛著收成
  const osmHouse = (g) => {
    const B = P(), wood = '#7a5232';
    B.plaster(g, 0, 88, 112, 131, '#dccdb0', { seed: 12, eave: 7, damp: 7, brick: '#a87a5c' }); B.plinth(g, 0, 130, 116, 137, '#928a7a', 4);
    rr(g, 0, 87, 114, 3, sh(wood, -0.3)); rr(g, 0, 90, 114, 1, sh(wood, 0.18)); for (const x of [2, 50, 107]) { B.post(g, x, 90, 132, 5, wood, { seed: x + 2, tone: (a, b) => (b < 95 ? -0.3 : 0) }); rr(g, x - 1, 131, 7, 3, '#7c7466'); rr(g, x - 1, 131, 7, 1, '#b4ac9c'); }
    // 門：上面一排格子窗，裡面看得到一張桌子；門邊兩條褪了色的紅紙
    B.doors(g, 63, 101, 26, 33, '#8a5c36', { open: 0.78, seed: 3 }); B.lattice(g, 64, 92, 24, 5, { c: '#6a4428', paper: '#e8dab4', k: 'grid' });
    rr(g, 70, 120, 13, 2, '#7a5434'); rr(g, 70, 120, 13, 1, '#b48858'); rr(g, 71, 122, 1, 11, '#4a3222'); rr(g, 81, 122, 1, 11, '#4a3222'); rr(g, 75, 116, 3, 4, '#5a7a8a'); rr(g, 75, 116, 1, 4, '#98b8c0'); rr(g, 74, 112, 5, 3, '#c89028'); rr(g, 75, 111, 2, 1, '#ffd870');
    for (const x of [57, 92]) { rr(g, x, 102, 4, 22, '#b04a3a'); rr(g, x, 102, 1, 22, '#d07a62'); rr(g, x, 123, 4, 1, '#84342a'); }
    for (let k = 0; k < 2; k++) { rr(g, 58 - k * 4, 134 + k * 3, 36 + k * 8, 3, k ? '#a49c8c' : '#b4ac9c'); rr(g, 58 - k * 4, 134 + k * 3, 36 + k * 8, 1, '#d8d0c0'); rr(g, 58 - k * 4, 136 + k * 3, 36 + k * 8, 1, '#6e6658'); }
    // 窗：冰裂紋的窗格，窗台上一盆菊花
    B.lattice(g, 14, 101, 28, 17, { c: '#6a4428', paper: '#f2e6c6', k: 'grid' }); rr(g, 27, 100, 2, 19, '#6a4428');
    rr(g, 31, 113, 7, 6, '#a85a38'); rr(g, 31, 113, 2, 6, '#cc8058'); rr(g, 30, 112, 9, 1, '#d89068'); for (const [x, y, c] of [[31, 109, '#4a7a3a'], [36, 108, '#5c8c46'], [33, 111, '#3e6a34']]) rr(g, x, y, 3, 3, c); for (const [x, y] of [[31, 107], [35, 106], [37, 109]]) { rr(g, x, y, 3, 2, '#f0b830'); rr(g, x, y, 2, 1, '#ffe690'); }
    B.tiles(g, -16, 122, 56, 86, '#565e6e', { inset: 22, curl: 3, seed: 5, moss: '#64704c' });
    for (const [x, n, k] of [[45, 5, 'corn'], [97, 5, 'corn'], [102, 6, 'chili'], [8, 6, 'chili'], [40, 4, 'garlic']]) osmString(g, x, 91, n, k);
    // 牆邊一張長板凳、一支竹掃把、打桂花的長竹竿
    rr(g, 14, 128, 24, 2, '#9a6e44'); rr(g, 14, 128, 24, 1, '#c89c68'); rr(g, 16, 130, 2, 8, '#6a4a2c'); rr(g, 34, 130, 2, 8, '#6a4a2c'); rr(g, 12, 138, 30, 1, 'rgba(50,36,20,0.3)');
    rr(g, 124, 140, 7, 1, 'rgba(50,36,20,0.3)'); BGX.line(g, 127, 140, 114, 90, '#8a7a3c', 2); BGX.line(g, 127, 140, 114, 90, '#d8c07a', 1); for (let k = 1; k < 6; k++) rr(g, 127 - k * 2.3, 140 - k * 9, 3, 1, '#6a5a2a');
  };
  // 院牆：瓦頂、斑駁的灰牆、一扇雕花漏窗，牆外是鄰居的屋頂和樹
  const osmWall = (g) => {
    const B = P(), G = ['#3a5a40', '#4e7450', '#6a9058', '#8eae68', '#b4cc84'], M = ['#8a3a22', '#b4562a', '#d8803a', '#f0a850', '#fcd080'];
    B.range(g, 104, 26, { seed: 4, n: 5, c: '#86a6b4', lit: '#a8c2c6', dark: '#6a8a9a', mist: '#eae8d4', haze: 0.36 }); B.range(g, 106, 14, { seed: 9, n: 6, c: '#7e9c84', lit: '#a0b894', dark: '#5e8070', mist: '#eae8d4', trees: true, haze: 0.24 });
    B.foliage(g, [[132, 96, 11, 8], [146, 94, 9, 7], [252, 94, 10, 8], [240, 97, 9, 6]], G, 6); B.foliage(g, [[316, 86, 12, 11], [304, 92, 9, 8]], M, 7);
    B.hut(g, 154, 110, 40, 12, { seed: 1 }); B.hut(g, 262, 110, 42, 13, { seed: 3 }); B.foliage(g, [[202, 98, 9, 6], [214, 99, 8, 5]], G, 8);
    B.plaster(g, 112, 104, 320, 130, '#e2d6c0', { seed: 21, eave: 4, damp: 9, brick: '#a87a5c' }); B.plinth(g, 112, 129, 320, 137, '#948c7c', 7); B.tiles(g, 110, 330, 97, 103, '#565e6e', { inset: 0, curl: 0, seed: 8, moss: '#64704c' });
    B.lattice(g, 252, 109, 20, 13, { c: '#8a8274', paper: '#7ea070', k: 'ice' }); rr(g, 249, 106, 26, 2, '#b0a898'); rr(g, 249, 124, 26, 1, '#6e6658');
    // 從牆外爬進來的藤
    for (let i = 0; i < 5; i++) { const x = 306 + i * 3, n = 9 + B.hash(i, 2, 5) * 16; for (let k = 0; k < n; k++) rr(g, x + sin(k * 0.4 + i) * 1.4, 100 + k, 1, 1, '#5a5a34'); } B.foliage(g, [[318, 101, 12, 6], [307, 104, 7, 5], [316, 111, 7, 5], [320, 118, 5, 4]], G, 11);
  };
  // 踏腳石：從門口往院子裡
  const osmStep = (g, x, y, rx, ry, k) => {
    const B = P(), pal = B.rampOf('#aca494'); for (let dy = -ry; dy <= ry + 1; dy++) for (let dx = -rx - 1; dx <= rx + 1; dx++) { const a = Math.atan2(dy / ry, dx / rx), e = Math.hypot(dx / rx, dy / ry), lim = 0.9 + (B.vnoise(cos(a) * 1.4 + 5, sin(a) * 1.4 + k, 3) - 0.5) * 0.5; if (e > lim) continue; const t = 0.62 - dy / ry * 0.12 - dx / rx * 0.08 + (B.vnoise((x + dx) * 0.2, (y + dy) * 0.5, k) - 0.5) * 0.5 + (e > lim - 0.24 ? (dy < 0 ? 0.24 : -0.44) : 0); rr(g, x + dx, y + dy, 1, 1, B.pick(pal, t, x + dx, y + dy)); }
  };
  // 院子的地：踩硬的泥土，牆腳和角落長草，樹蔭底下一層落花
  const osmGround = (g) => {
    const B = P(), H = B.hash, N = B.vnoise, shade = (x, y) => { const d = Math.hypot((x - 226) / 86, (y - 156) / 15); return d > 1.1 ? 0 : -Math.min(0.26, (1.1 - d) * 0.9) * (N(x * 0.15, y * 0.36, 5) > 0.6 ? 0.1 : 1); };
    B.hillGrass(g, () => 136, 180, ['#5a5a30', '#74703c', '#8e8648', '#aa9e58', '#c4b86e', '#dcd08c'], { seed: 8, dirt: '#bb9d72', rough: 0.24, tone: shade, len0: 1.6, len1: 4, path: (x, y) => { const v = (y - 136) / 44, side = Math.min(x, 319 - x) / 60; return Math.min(1, 0.36 + v * 3.2) - Math.max(0, 0.5 - side) * v * 1.5; } });
    [[78, 143, 11, 2], [89, 148, 12, 3], [103, 153, 13, 3], [118, 159, 14, 3], [135, 166, 16, 4], [156, 174, 18, 4]].forEach(([x, y, a, b], i) => osmStep(g, x, y, a, b, i + 2));
    for (let i = 0; i < 620; i++) { const a = H(i, 1, 7) * 6.283, q = Math.pow(H(i, 2, 7), 0.72), x = 216 + cos(a) * 78 * q, y = 155 + sin(a) * 17 * q; if (y < 139) continue; rr(g, x, y, H(i, 3, 7) < 0.3 ? 2 : 1, 1, ['#f4c040', '#ffe08a', '#d8981c', '#f0b030'][i % 4]); }
  };
  // 水缸：上了釉的大陶缸，水面映著天，漂著幾朵桂花，缸口擱一支水瓢
  const osmVat = (g, x, y) => {
    const B = P(), pal = B.rampOf('#7c5240'), h = 21; rr(g, x - 12, y, 28, 3, 'rgba(50,36,20,0.34)');
    for (let k = 0; k < h; k++) { const t = k / h, w = Math.round(9 + 5.4 * Math.sin(Math.min(1, t * 1.5 + 0.12) * Math.PI * 0.62) - Math.pow(t, 3) * 4); for (let i = -w; i <= w; i++) { let q = 0.62 - i / w * 0.36 + (B.vnoise((x + i) * 0.3, k * 0.3, 3) - 0.5) * 0.24 - (t > 0.84 ? 0.18 : 0); if (k === 7 || k === 13) q -= 0.2; else if (k === 8 || k === 14) q += 0.14; if (i === -Math.round(w * 0.55) && t > 0.14 && t < 0.6) q = 0.96; rr(g, x + i, y - h + k, 1, 1, B.pick(pal, q, x + i, y + k)); } }
    ell(g, x, y - h, 12, 3, pal[4]); ell(g, x, y - h, 10, 2, '#2e4a5c'); ell(g, x - 2, y - h, 6, 1, '#86b4cc'); for (const [a, b] of [[-6, 0], [2, 1], [5, -1], [-1, -1]]) rr(g, x + a, y - h + b, 1, 1, '#ffd45c'); BGX.line(g, x + 4, y - h - 1, x + 15, y - h - 5, '#a87c48', 2); BGX.line(g, x + 4, y - h - 2, x + 15, y - h - 6, '#dcb47c', 1);
  };
  // 曬芝麻的竹匾：架在矮凳上
  const osmTray = (g, x, y) => {
    const B = P(), H = B.hash; ell(g, x + 1, y + 5, 21, 4, 'rgba(56,38,18,0.3)'); for (const d of [-11, 9]) rr(g, x + d, y, 3, 6, '#6a4a2c');
    for (let dy = -5; dy <= 6; dy++) for (let dx = -21; dx <= 21; dx++) { const e = Math.hypot(dx / 21, (dy < 0 ? dy : dy * 0.86) / 5); if (e > 1) continue; const edge = e > 0.86; rr(g, x + dx, y - 2 + dy, 1, 1, edge ? (dy < 0 ? '#e0bc7c' : ((dx + 40) >> 1) & 1 ? '#a87e42' : '#c89c5c') : ((dx + dy * 2 + 80) >> 1) & 1 ? '#cda868' : '#dcbc80'); }
    for (let i = 0; i < 150; i++) { const a = H(i, 1, 4) * 6.28, q = Math.sqrt(H(i, 2, 4)) * (0.8 + 0.2 * H(i, 4, 4)); rr(g, x + cos(a) * 15 * q, y - 2 + sin(a) * 3.2 * q, 1, 1, ['#fff8e4', '#f4e8c8', '#dccca0'][i % 3]); }
  };
  // 老桂花樹：比屋頂還高，粗樹幹在半空分成幾根大枝，葉子一團一團，密密的小黃花藏在葉子邊上
  const osmTree = (g) => {
    const B = P(), H = B.hash, N = B.vnoise, bark = '#6e5240', LF = ['#1c4230', '#2c5c3c', '#437a48', '#649650', '#92b864'], BK = LF.map((c) => B.mix(c, '#1c3c44', 0.3));
    B.foliage(g, [[160, 50, 22, 13], [186, 30, 24, 14], [222, 20, 28, 13], [254, 34, 24, 14], [274, 54, 20, 12], [214, 50, 36, 15], [184, 62, 18, 9], [246, 58, 18, 9]], BK, 3);
    B.oldTrunk(g, 212, 148, 15, 74, bark, { seed: 6, moss: '#5c6a3c', flare: 1.1 });
    for (const [pts, a, b] of [[[[208, 82], [194, 66], [172, 54]], 8, 2], [[[213, 80], [210, 56], [204, 30]], 8, 2], [[[215, 86], [232, 70], [258, 58]], 8, 3], [[[232, 71], [240, 52], [252, 38]], 4, 1], [[[194, 66], [184, 48], [178, 34]], 4, 1]]) B.limb(g, pts, a, b, bark);
    B.foliage(g, [[148, 60, 16, 10], [166, 44, 20, 12], [188, 58, 15, 7], [180, 24, 20, 11], [206, 38, 20, 11], [204, 14, 22, 10], [234, 10, 20, 9], [234, 32, 20, 11], [262, 26, 18, 11], [280, 44, 17, 11], [262, 47, 17, 8], [288, 60, 12, 8], [222, 54, 13, 6]], LF, 5);
    // 花：一小簇一小簇長在葉腋，暗的地方深、亮的地方淺
    const d = g.getImageData(130, 0, 175, 90).data; for (let y = 0; y < 84; y++) for (let x = 0; x < 174; x++) { const i = (y * 175 + x) * 4; if (!(d[i + 1] > d[i] + 8 && d[i + 1] > d[i + 2] + 6)) continue; const m = N(x * 0.3, y * 0.42, 9); if (m > 0.6 && H(x, y, 3) > 0.42) rr(g, 130 + x, y, 1, 1, d[i + 1] < 100 ? '#c88a20' : m > 0.74 ? '#ffe48a' : '#f2b632'); }
  };
  const osmYard = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 104, ['#4f8dcc', '#86b8e0', '#c2dce8', '#f2e8cf']); B.ditherGlow(g, 34, 26, 34, '#fff4c8', 0.5); BGX.disc(g, 34, 26, 8, '#fffbe0');
    B.cloud(g, 66, 20, 58, 11, '#ffffff', '#f4f2ee', '#ccd8e4'); B.cloud(g, 286, 16, 50, 9, '#ffffff', '#f4f2ee', '#d4dce4'); B.cloud(g, 118, 66, 40, 6, '#ffffff', '#f6f2e8', '#dce2e4');
    osmWall(g); osmGround(g); osmHouse(g); osmVat(g, 297, 141); osmTray(g, 34, 157); osmTree(g);
  };
  more('osm_yard', {
    back(g, t) {
      // 樹下鋪的大布：花落得越多越黃
      if (F('sheet')) {
        const c = once('sheet', (q) => { for (let k = 0; k < 20; k++) { const w = 58 + k * 0.9; rr(q, 214 - w, 152 + k, w * 2, 1, k === 0 ? '#f4eee0' : k > 17 ? '#c4b89c' : (k % 5 === 4) ? '#ded4be' : '#ebe3d0'); } for (let x = 160; x < 270; x += 13) rr(q, x, 153, 1, 17, '#d8ceb6'); });
        g.drawImage(c, 0, 0);
        const s = since('shake', t); if (s > 0) { const n = Math.min(300, s * 46); for (let i = 0; i < n; i++) rr(g, 160 + hs(i, 21) * 108, 153 + hs(i, 22) * 16, hs(i, 23) < 0.4 ? 2 : 1, 1, i % 3 ? '#f4c040' : '#ffe490'); }
      }
      // 樹根下的酒罈
      const j = F('jar');
      if (j) {
        ell(g, 188, 151, 13, 4, '#6a5238'); ell(g, 188, 151, 10, 3, '#3e2c1e'); for (const [dx, dy] of [[-15, 1], [-11, 4], [12, 3], [15, 0]]) { ell(g, 188 + dx, 151 + dy, 4, 2, '#8a6c4c'); rr(g, 186 + dx, 149 + dy, 4, 1, '#b08e68'); }
        for (let k = 0; k < 12; k++) { const w = 4 + sin(k / 11 * Math.PI) * 4; rr(g, 188 - w, 140 + k, w * 2, 1, '#7a4630'); rr(g, 188 - w, 140 + k, 2, 1, '#a86a48'); rr(g, 188 + w - 2, 140 + k, 2, 1, '#542c1e'); }
        if (j === 'open') { rr(g, 184, 139, 8, 2, '#2a1610'); rr(g, 185, 139, 6, 1, '#f0c860'); smoke(g, 188, 138, t, { n: 9, h: 30, a: 0.36, c: '#ffe8a8', w: 8 }); glow(g, 188, 140, 24, '#ffd070', 0.3); }
        else { rr(g, 183, 136, 10, 5, '#c04838'); rr(g, 183, 136, 10, 1, '#e88070'); rr(g, 184, 141, 8, 1, '#d8c090'); rr(g, 186, 143, 4, 5, '#c04838'); rr(g, 187, 144, 2, 1, '#2a1210'); rr(g, 187, 146, 2, 1, '#2a1210'); }
      }
    },
    front(g, t) {
      const s = since('shake', t), hard = s >= 0 && s < 7;
      fall(g, t, hard ? 150 : 16, ['#f4bc34', '#ffe07a', '#e8a828'], { v: hard ? 34 : 13, dx: hard ? 3 : -5, sway: 5, big: 0.3, top: 26 });
    },
  });

  // ============ 巷尾的小屋：兩邊是鄰居的高牆，一排盆花、牆頭的貓；樹、藤、花照季節，夜裡門窗透出燈光（七夕夜更夫家） ============
  // 盆花：春天月季、夏天茉莉、秋天菊花、冬天剩積雪的枝子；k 換花的顏色和盆子
  const alleyPot = (g, x, y, k, ss, sn) => {
    const B = P(), c = ['#b0623e', '#4e7684', '#a8904e'][k % 3], C = [['#f0c030', '#fff0a0'], ['#f4f0e4', '#ffffff'], ['#c86aa8', '#f0b0d8'], ['#e8803a', '#ffc890']][k % 4];
    rr(g, x - 7, y, 15, 1, 'rgba(8,6,12,0.35)'); for (let j = 0; j < 8; j++) { const e = j < 2 ? 6 : 5 - (j >> 2); for (let i = -e; i <= e; i++) rr(g, x + i, y - 8 + j, 1, 1, B.pick(B.rampOf(c), 0.68 - i / 15 - (j === 2 ? 0.26 : 0) + (B.vnoise(i * 0.4 + x, j * 0.4, 3) - 0.5) * 0.2, x + i, j)); }
    if (sn) { for (const [dx, h] of [[-4, 6], [-1, 9], [2, 8], [5, 5]]) BGX.line(g, x + dx * 0.4, y - 8, x + dx, y - 8 - h, '#6a4e3a', 1); rr(g, x - 5, y - 9, 11, 2, sn[4]); rr(g, x - 4, y - 7, 9, 1, sn[2]); for (const [dx, dy] of [[-4, -15], [-1, -18], [2, -17], [5, -14]]) rr(g, x + dx, y + dy, 2, 1, sn[4]); return; }
    B.foliage(g, [[x - 3, y - 12, 5, 4], [x + 3, y - 12, 5, 4], [x, y - 14, 5, 4]], ss === 2 ? ['#2a4a2c', '#3e6a38', '#5a8444', '#7ea258', '#a4c078'] : ['#24502e', '#357040', '#4e9048', '#74b05a', '#a0d078'], x);
    for (const [a, b] of [[-5, -15], [3, -18], [-1, -14], [6, -13], [-3, -19]]) { if (ss === 2) Scene201.mum(g, x + a, y + b, C[0], C[1], sh(C[0], -0.28)); else { const f = ss === 0 ? ['#e86a8a', '#ffc0d0', '#b03a5e'] : ['#f0f0e8', '#ffffff', '#b8c4b8']; rr(g, x + a - 1, y + b, 3, 2, f[0]); rr(g, x + a, y + b - 1, 2, 1, f[1]); rr(g, x + a - 1, y + b + 1, 2, 1, f[2]); } }
  };
  // 鄰居的高牆：灰泥牆、瓦頂、石頭牆腳
  const alleyWall = (g, x0, x1, seed, sn) => { const B = P(); B.plaster(g, x0, 72, x1, 137, '#ddd0b8', { seed, eave: 7, damp: 14, brick: '#8e8686' }); B.plinth(g, x0, 126, x1, 138, '#8a8680', seed); rr(g, x0, 125, x1 - x0, 1, '#a89c88'); B.tiles(g, x0 - 2, x1 + 2, 66, 73, '#555b6a', { inset: 0, curl: 1, pitch: 3, seed, snow: sn, moss: sn ? null : '#66784a' }); };
  // 爬牆虎：從牆頭翻過來一大片，底下垂幾條；夏天綠、秋天紅，冬天只剩藤
  const alleyIvy = (q, ss, sn) => {
    const B = P(), C = ss === 2 ? ['#5a201c', '#8a3022', '#b84a2c', '#dc7440', '#f4a868'] : ['#1e4a30', '#2e6638', '#468644', '#6aa856', '#9acc78'];
    for (let i = 0; i < 8; i++) { let x = 47 + i * 4, y = 74; const n = [16, 26, 22, 38, 30, 46, 40, 34][i]; for (let k = 0; k < n; k++) { x += (B.hash(i, k, 44) - 0.5) * 1.5; y += 1; if (x > 76) x = 76; rr(q, x, y, 1, 1, k & 1 ? '#6a543c' : '#4e3c2e'); if (sn) { if (k % 7 === 3) BGX.line(q, x, y, x + (i & 1 ? 4 : -4), y + 4, '#6a543c', 1); } else if (k % 3 !== 0) { const s = k % 2 ? 1 : -2, c = C[1 + Math.floor(B.hash(i, k, 46) * 3)]; rr(q, x + s, y, 2, 2, c); rr(q, x + s, y, 1, 1, sh(c, 0.28)); } } }
    if (!sn) B.foliage(q, [[68, 69, 10, 4], [58, 77, 9, 5], [70, 80, 8, 7], [46, 76, 7, 3], [64, 88, 7, 5], [73, 92, 5, 8], [70, 104, 4, 5]], C, 12);
  };
  // 小屋：門開著，桌上一壺茶、兩個杯子；秋天簷下掛柿餅
  const alleyHouse = (q, day, ss, sn) => {
    const B = P(), wd = '#74502f';
    B.townHouse(q, 86, 230, 137, { low: 45, up: 0, rf: 29, wall: '#e0d0ae', beam: wd, tile: '#5a606e', stone: '#938d82', snow: sn, seed: 5, bays: 3, foot: 7, brick: '#a87e60', inset: 16, curl: 4, moss: sn ? null : '#6a7e4a', lower: (g, e, y0) => {
      for (const x of [e[0] + 12, e[2] + 13]) { B.lattice(g, x, y0 + 13, 23, 15, { c: wd, paper: '#f0e2ba' }); if (day) B.rows(g, x + 9, y0 + 18, ['.r.r.', 'rrrrr', '.rrr.', 'rrrrr', '.r.r.'], { r: '#c8442e' }); }
      B.doors(g, 145, 106, 26, 30, '#85592f', { open: 1, seed: 3, inner: day ? ['#241812', '#38261a', '#503826', '#6a4e34'] : ['#a85e2c', '#d08a40', '#f0b45c', '#ffdc94'] });
      rr(g, 151, 121, 14, 2, day ? '#9a6e44' : '#b87840'); rr(g, 151, 121, 14, 1, day ? '#c89a64' : '#ffd08a'); for (const x of [152, 163]) rr(g, x, 123, 1, 10, day ? '#6a4a2e' : '#7a4a26'); rr(g, 156, 117, 4, 4, '#b0644a'); rr(g, 156, 117, 1, 3, '#e09a78'); rr(g, 160, 118, 1, 1, '#b0644a'); rr(g, 157, 116, 2, 1, '#7a3c2c'); for (const x of [152, 162]) { rr(g, x, 119, 2, 2, '#f6f2e6'); rr(g, x + 1, 120, 1, 1, '#b8c0c8'); }
      rr(g, 144, 135, 28, 2, '#5a3c26'); rr(g, 144, 135, 28, 1, '#a87c50');
      for (const x of [e[1] + 1, e[2] - 3]) { rr(g, x, y0 + 13, 4, 23, '#c43a2c'); rr(g, x, y0 + 13, 1, 23, '#ea6a54'); rr(g, x + 3, y0 + 13, 1, 23, '#8a221a'); for (let y = y0 + 16; y < y0 + 34; y += 4) rr(g, x + 1, y, 2, 2, '#3a1410'); } rr(g, 148, 98, 20, 4, '#c43a2c'); rr(g, 148, 98, 20, 1, '#ea6a54'); for (let x = 150; x < 167; x += 4) rr(g, x, 99, 2, 2, '#3a1410');
      if (ss === 2) for (let k = 0; k < 7; k++) { const x = e[2] + 8 + k * 5; rr(g, x, y0 + 1, 1, 9, '#c8b48a'); for (let i = 0; i < 3; i++) { rr(g, x - 1, y0 + 2 + i * 3, 3, 2, i & 1 ? '#c8622a' : '#e0803a'); rr(g, x - 1, y0 + 2 + i * 3, 1, 1, '#ffc08a'); } }   // 一串一串的柿餅
      else for (let i = 0; i < 6; i++) { rr(g, e[0] + 6 + (i & 1) * 2, y0 + 3 + i * 3, 3, 3, '#e4b03a'); rr(g, e[0] + 6 + (i & 1) * 2, y0 + 3 + i * 3, 1, 2, '#ffe080'); }
    } });
    for (const [x, y] of [[118, 78], [196, 74]]) { rr(q, x, y, 4, 2, '#2a2226'); rr(q, x, y + 2, 3, 1, '#7c828e'); }
  };
  // 柿子樹：秋天葉子稀了，滿樹的柿子；冬天枝頭還留著幾顆
  const persimmon = (ss, sn) => {
    const B = P(), q = B.sheet(), at = (x, y) => q.getImageData(x, y, 1, 1).data[3] > 0;
    B.limb(q, [[270, 128], [269, 96], [266, 70]], 7, 5, '#5e4634'); B.bough(q, 266, 88, 70, '#5e4634', { seed: 14, lean: -0.08, w: 6, spread: 1.3, depth: 4, size: ss === 2 ? 6 : 8, leaf: sn ? null : ss === 2 ? ['#3a3a22', '#5c5a2e', '#80783a', '#a4964c', '#c8b868'] : B.leafPal('green', ss, true), snow: sn });
    if (ss === 2 || sn) for (let i = 0, n = 0; i < 400 && n < (sn ? 8 : 26); i++) { const x = R0(222 + B.hash(i, 1, 41) * 90), y = R0(22 + B.hash(i, 2, 41) * 44); if (!at(x, y - 3) || (!sn && !at(x, y))) continue; n++; B.ball(q, x, y, 2, '#f07a20'); rr(q, x - 1, y - 1, 1, 1, '#ffc88a'); rr(q, x, y - 2, 1, 1, '#3e5a26'); if (sn) rr(q, x - 1, y - 3, 3, 1, sn[4]); }
    return q;
  };
  // 現在是不是夜裡（跟舞台換夜景用同一個算法）
  const darkNow = () => { const m = Stage140.S.min != null ? Stage140.S.min : typeof Sim !== 'undefined' && Number.isFinite(Sim.t) ? Sim.t : 720; return m >= 1110 || m < 330; };
  const alleyEnd = (g0, R, day = true, o = {}) => {
    const B = P(), g = B.sheet(), ss = o.season == null ? 2 : o.season, sn = o.snow ? B.snowPal(true) : null, grass = B.grassPal(ss, true);
    B.air(g, R, day, ss, sn, { h: 100, sun: [66, 26], cl: day ? [[112, 14, 72, 11], [196, 30, 44, 7], [262, 12, 50, 8]] : [[150, 26, 60, 6]] });
    if (!day) { const x = 62, y = 26; B.ditherGlow(g, x, y, 24, '#ffeebc', 0.34); for (let dy = -9; dy <= 9; dy++) { const w = R0(Math.sqrt(84 - dy * dy)); rr(g, x - w, y + dy, w, 1, '#1e2852'); rr(g, x, y + dy, w, 1, '#fdf2d0'); if (dy > 1) rr(g, x + R0(w * 0.5), y + dy, 2, 1, '#e2d4ac'); } rr(g, x + 3, y - 4, 2, 2, '#e2d4ac'); }   // 七夕的上弦月
    // 遠處的屋頂、塔；右邊牆後的柿子樹
    const far = B.sheet((q) => {
      B.peaks(q, R, 72, 26, sn ? '#a4b2c4' : '#8eaaba', { lit: sn ? '#d2dae4' : '#aac2ca', dark: sn ? '#8c9cb2' : '#7494a8', mist: '#e6ecec', mistH: 14, mistA: 0.5, count: 5, snow: sn ? sn[4] : null });
      for (const [x0, x1, y, r, s] of [[-14, 30, 65, 13, 2], [290, 336, 64, 12, 4], [82, 108, 68, 9, 6]]) B.townHouse(q, x0, x1, y + 30, { low: 30, up: 0, rf: r, wall: '#d4ccc2', beam: '#a08a76', tile: '#78829a', snow: sn, seed: s, bays: 2, foot: 0, inset: 6, curl: 2 });
      B.paste(q, persimmon(ss, sn));
    });
    const mid = B.sheet((q) => {
      rr(q, 76, 74, 170, 64, '#6a6470'); for (let y = 74; y < 138; y++) for (const x0 of [76, 228]) for (let x = x0; x < x0 + 18; x++) rr(q, x, y, 1, 1, B.pick(['#4a4654', '#5c5664', '#706876'], 0.5 + (B.vnoise(x * 0.2, y * 0.2, 5) - 0.5) * 0.7, x, y));   // 牆跟牆中間的窄縫
      alleyWall(q, -4, 78, 3, sn); alleyWall(q, 240, 324, 8, sn);
      // 左牆的小門、右牆的漏窗
      B.doors(q, 14, 108, 18, 29, '#6e5a48', { seed: 9, step: 0, ring: '#a89060' }); rr(q, 9, 101, 28, 4, '#8a867e'); rr(q, 9, 101, 28, 1, sn ? sn[4] : '#bab4a8'); B.lattice(q, 288, 92, 18, 14, { c: '#7a7268', paper: '#5e6a5c', k: 'ice' });
      alleyIvy(q, ss, sn);
      alleyHouse(q, day, ss, sn);
    });
    const ground = B.sheet((q) => {
      B.street(q, 137, '#a69c8c', { hz: 88, rowH: 13, bw: 33, seed: 21, snow: sn, moss: ss < 3 ? '#74825a' : null, worn: (x, y) => Math.max(0, 1 - Math.hypot((x - 160) / 130, (y - 158) / 22)), tone: (x, y) => (y < 142 ? -0.22 * (142 - y) / 5 : 0) });
      const dr = ss === 2 ? ['#d87a34', '#c0562a', '#e8a850'] : null; if (dr) for (let i = 0; i < 46; i++) { const x = i % 3 ? 236 + B.hash(i, 1, 47) * 82 : 20 + B.hash(i, 1, 47) * 280, y = 140 + B.hash(i, 2, 47) * 38; rr(q, x, y, 2, 1, dr[i % dr.length]); if (y > 158) rr(q, x + 1, y - 1, 1, 1, sh(dr[i % dr.length], 0.2)); }
    });
    const near = B.sheet((q) => {
      B.plinth(q, 138, 137, 178, 142, '#a8a294', 7); rr(q, 138, 137, 40, 1, sn ? sn[4] : '#d6d0c2'); rr(q, 138, 142, 40, 1, 'rgba(8,6,12,0.35)');
      [92, 108, 124].forEach((x, i) => alleyPot(q, x, 143, i, ss, sn)); [196, 212, 228].forEach((x, i) => alleyPot(q, x, 143, i + 2, ss, sn));
      // 左邊的長凳、右邊的小方桌和竹凳、靠牆的掃帚和水桶
      B.bench(q, 20, 150, 38, 8, '#94683e', { d: 3, leg: 4 }); if (sn) rr(q, 21, 149, 36, 1, sn[4]);
      B.bench(q, 262, 140, 24, 9, '#8a6240', { d: 4, leg: 2 }); if (sn) rr(q, 263, 140, 22, 2, sn[4]); else { rr(q, 270, 136, 5, 4, '#4e7684'); rr(q, 270, 136, 1, 4, '#8ab4bc'); rr(q, 275, 137, 1, 1, '#4e7684'); rr(q, 271, 135, 3, 1, '#2e4e5a'); rr(q, 265, 139, 3, 2, '#f4f0e4'); rr(q, 279, 139, 3, 2, '#f4f0e4'); }
      B.bench(q, 250, 148, 10, 5, '#a88650', { d: 2, leg: 1 }); B.bench(q, 289, 148, 10, 5, '#a88650', { d: 2, leg: 1 });
      BGX.line(q, 312, 98, 306, 128, '#8a6840', 1); BGX.line(q, 313, 98, 307, 128, '#c09a64', 1); for (let i = 0; i < 9; i++) BGX.line(q, 306, 127, 300 + i * 1.4, 141, i & 1 ? '#a88a4a' : '#d0b068', 1); rr(q, 303, 129, 6, 1, '#b83a2c');
      for (const [x, y, h] of [[2, 139, 6], [42, 139, 5], [60, 139, 6], [76, 139, 5], [82, 140, 4], [236, 140, 5], [246, 139, 6], [318, 139, 7]]) B.tuft(q, x, y, h, grass, x, sn);
    });
    if (day) { B.paste(g, far, mid, ground, near); B.paste(g0, g); return { L: [], fx: [] }; }
    const W = '#ffbc68', M = '#a8b8f4', lit = (c, amb, lamps) => B.nightfall(c, { amb, lamps, sat: 0.84 });
    lit(far, '#4c5888', [[62, 50, 120, 0.3, M], [262, 56, 60, 0.34, M]]); lit(mid, '#566294', [[110, 112, 40, 0.6, W], [206, 112, 40, 0.6, W], [158, 120, 40, 1, W], [44, 84, 60, 0.36, M], [158, 74, 80, 0.26, M]]); for (const x of [98, 195]) B.lattice(mid, x, 107, 23, 15, { c: '#4a2e1c', lit: 1 });
    lit(ground, '#565f90', [[158, 150, 60, 1, W], [104, 150, 34, 0.4, W], [212, 150, 34, 0.4, W], [60, 164, 90, 0.26, M]]); lit(near, '#5c6698', [[158, 136, 60, 0.9, W], [108, 134, 30, 0.6, W], [212, 134, 30, 0.6, W], [40, 140, 50, 0.3, M]]);
    B.paste(g, far, mid, ground, near); B.ditherGlow(g, 158, 118, 20, '#ffc878', 0.34); B.paste(g0, g);
    return { L: [{ x: 158, y: 118, c: '#ffb868', r: 12 }, { x: 109, y: 114, c: '#ffb060', r: 9 }, { x: 206, y: 114, c: '#ffb060', r: 9 }], fx: [] };
  };
  const CAT = ['...............a..a..', '.....aaaaaaa...aaaa..', '...aahaahaahaa.aeaea.', '..ahaahaahaahaaaaaaa.', '.aahaahaahaaahaaanaa.', '.ahaahaahaaahaaawwww.', 'aaaaaaaaaaaaaaawwww..', '.awwaaaaaaawwaaa.....'];
  more('alley_end', {
    back(g, t) {
      // 牆頭睡覺的貓：肚子慢慢起伏，尾巴偶爾甩一下（夜裡顏色暗一點）
      const y = 66, b = sin(t * 1.6) > 0 ? 1 : 0, w = mod(t, 7) < 1 ? R0(sin(t * 12) * 2) : 0;
      const C = darkNow() ? { a: '#77607a', h: '#54425e', w: '#a898b0', e: '#1c1628', n: '#6a4a62' } : { a: '#e09a4a', h: '#b4682a', w: '#fbe8c8', e: '#3a2418', n: '#d8706a' };
      P().rows(g, 36, y - 8 - b, CAT.slice(0, 5), C); P().rows(g, 36, y - 3, CAT.slice(5), C); if (b) rr(g, 37, y - 4, 19, 1, C.a);
      for (let k = 0; k < 10; k++) rr(g, 37 - (k > 5 ? 1 : 0) + (k > 4 ? w * (k - 4) * 0.3 : 0), y - 1 + k, 2, 1, k > 7 ? C.w : k % 3 === 1 ? C.h : C.a);
    },
    front(g, t) { fall(g, t, 7, ['#d8a040', '#a8b050'], { v: 9, dx: -6, sway: 7, big: 0.6, turn: true, top: 50 }); },
  });

  // ============ 二、青崖觀的鐘亭（崖邊，霧來了什麼都看不見） ============
  // 鐘亭：石臺基、四根紅柱、彩畫的橫梁，瓦頂四角翹起來；鐘和木槌在會動的那一層（鐘頂 221,71，木槌的繩子吊在 172 和 194）
  const bellPavilion = (g, st) => {
    const B = P(), N = B.vnoise, rd = B.rampOf('#a83c30'), gd = B.rampOf('#d0a040'), pt = '#2f6a62', dk = rd.map((c) => B.mix(c, '#2a2438', 0.4));
    // 臺基：上面一層地磚、前面一層石條、中間兩級臺階
    for (let y = 127; y < 134; y++) { const e = (133 - y) * 1.5; for (let x = 160 + e; x < 283 - e; x++) rr(g, x, y, 1, 1, B.pick(st, 0.6 + (N(x * 0.12, y * 0.5, 3) - 0.5) * 0.4 - ((R0(x) + (y & 1) * 9) % 18 === 0 ? 0.3 : 0) - (Math.abs(x - 221) < 22 ? 0.14 : 0), R0(x), y)); }
    B.bricks(g, 158, 134, 285, 143, '#a39b8b', { bw: 15, bh: 5, seed: 6, moss: '#6c8a48' }); rr(g, 157, 133, 129, 2, st[5]); rr(g, 157, 135, 129, 1, st[1]); rr(g, 158, 143, 128, 2, 'rgba(20,22,30,0.3)');
    for (let k = 0; k < 2; k++) for (let x = 200 - k * 3; x < 243 + k * 3; x++) { rr(g, x, 136 + k * 4, 1, 1, st[5]); rr(g, x, 137 + k * 4, 1, 1, B.pick(st, 0.72 + (N(x * 0.2, k, 5) - 0.5) * 0.3, x, k)); rr(g, x, 138 + k * 4, 1, 2, B.pick(st, 0.36 + (N(x * 0.2, k, 6) - 0.5) * 0.3, x, k)); rr(g, x, 139 + k * 4, 1, 1, st[1]); }
    // 後面兩根柱子和橫梁在陰影裡，前面兩根亮
    rr(g, 184, 66, 74, 6, dk[1]); rr(g, 184, 66, 74, 1, dk[3]); for (const x of [185, 253]) { B.post(g, x, 66, 128, 4, dk, { seed: x, grain: 0.16 }); rr(g, x - 1, 126, 6, 3, st[2]); }
    for (const x of [170, 266]) { B.post(g, x, 68, 131, 6, rd, { seed: x, grain: 0.16, tone: (a, b) => (b < 78 ? -0.22 : 0) }); rr(g, x - 2, 128, 10, 4, st[3]); rr(g, x - 2, 128, 10, 1, st[5]); rr(g, x + 5, 129, 3, 3, st[1]); }
    rr(g, 164, 62, 114, 8, pt); rr(g, 164, 62, 114, 1, sh(pt, 0.34)); rr(g, 164, 69, 114, 1, sh(pt, -0.45)); for (let x = 168; x < 272; x += 11) { rr(g, x, 64, 7, 4, gd[2]); rr(g, x + 1, 64, 5, 1, gd[5]); rr(g, x + 2, 65, 3, 2, (x / 11 | 0) & 1 ? '#d8503a' : '#e8e0c8'); }
    for (const [x, s] of [[176, 1], [265, -1]]) for (let k = 0; k < 7; k++) rr(g, s > 0 ? x : x - 7 + k, 70 + k, s > 0 ? 8 - k : 8 - k, 1, k ? pt : sh(pt, 0.2));   // 雀替
    B.dougong(g, 158, 284, 57, pt); B.tiles(g, 148, 294, 28, 57, '#4a5a60', { inset: 40, curl: 7, seed: 15, pitch: 4, moss: '#5e7448' });
    for (const [x, s] of [[188, 1], [251, -1]]) for (let k = 0; k < 7; k++) rr(g, x + (s > 0 ? k >> 2 : 3 - (k >> 1)), 27 - k, 4 - (k >> 1), 1, k ? st[3] : st[5]);   // 屋脊兩頭的鴟吻
    for (const [y, w] of [[26, 4], [25, 5], [24, 4], [23, 2], [22, 1], [21, 3], [20, 4], [19, 4], [18, 3], [17, 1], [16, 1], [15, 0], [14, 0]]) for (let i = -w; i <= w; i++) rr(g, 221 + i, y, 1, 1, B.pick(gd, 0.8 - (i + w) / (w * 2 + 1) * 0.6, 221 + i, y));
  };
  // 右邊：道觀偏殿的一角，跟青崖觀同一種紅牆、圓窗、青瓦
  const bellHall = (g, st) => {
    const B = P(), pt = '#2f6a62', gd = B.rampOf('#d0a040'), rd = B.rampOf('#a83c30'); B.plaster(g, 288, 84, 320, 136, '#b0443a', { seed: 9, eave: 9, damp: 12, dampC: '#8a5a48' }); B.post(g, 288, 84, 134, 5, rd, { seed: 4, grain: 0.16 });
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y); if (d > 9.4) continue; rr(g, 309 + x, 108 + y, 1, 1, d > 6.8 ? B.pick(st, 0.62 - (x + y) * 0.03 * (d > 8.2 ? 1 : -0.6), 309 + x, 108 + y) : (Math.abs(x) + Math.abs(y)) % 5 === 0 || x === 0 || y === 0 ? rd[2] : '#3a2a28'); }
    rr(g, 286, 77, 34, 7, pt); rr(g, 286, 77, 34, 1, sh(pt, 0.3)); rr(g, 286, 83, 34, 1, sh(pt, -0.4)); for (let x = 290; x < 318; x += 9) { rr(g, x, 79, 5, 3, gd[2]); rr(g, x + 1, 79, 3, 1, gd[5]); rr(g, x + 2, 81, 1, 1, '#d8503a'); }
    B.dougong(g, 280, 320, 73, pt); B.tiles(g, 274, 346, 52, 73, '#4a5a60', { inset: 18, curl: 5, seed: 6, pitch: 4, moss: '#6a8448' }); B.bricks(g, 284, 135, 320, 144, '#a39b8b', { bw: 14, bh: 5, seed: 8, moss: '#6c8a48' }); rr(g, 283, 134, 37, 2, st[5]); rr(g, 283, 136, 37, 1, st[1]);
  };
  const bellFog = (g, R) => {
    const B = P(), H = B.hash, st = B.rampOf('#a8a08e'), ms = '#6c8a48', RD = ['#6e2418', '#a83c22', '#d8622c', '#f29444', '#fcc878'], OR = ['#7c4214', '#b8691c', '#e0922c', '#f6bc4c', '#fde08c'], edge = (y) => 94 - (y - 140) * 1.2;
    B.ditherGrad(g, 0, 124, ['#7492bc', '#a2bdd2', '#d6dcd2', '#f8e6c2']); B.ditherGlow(g, 70, 34, 52, '#fff0c0', 0.6); BGX.disc(g, 70, 34, 9, '#ffe9a0'); BGX.disc(g, 69, 33, 7, '#fffbe4');
    B.cloud(g, 110, 20, 60, 6, '#fffdf4', '#f4ead8', '#d8d4d4'); B.cloud(g, 6, 62, 46, 5, '#fffdf4', '#f4ead8', '#d8d4d4');
    B.range(g, 128, 74, { seed: 23, c: '#7698a8', lit: '#9ab8bc', dark: '#587c8e', mist: '#eceade', haze: 0.42, sharp: 1, list: [[12, 50, 44], [64, 40, 34], [140, 72, 42], [206, 56, 40], [240, 74, 44], [286, 48, 40]] });
    B.range(g, 130, 30, { seed: 31, c: '#7a8a68', lit: '#b09a5c', dark: '#5a6e5c', mist: '#eceade', haze: 0.2, trees: true, list: [[34, 26, 40], [112, 20, 34], [196, 18, 40], [268, 24, 44]] });
    B.cloudSea(g, R, 116, 16, '#ffffff', '#dfe6ee', '#a4b8d0'); B.foliage(g, [[8, 128, 14, 8], [24, 124, 11, 8], [120, 131, 12, 6]], RD, 3); B.foliage(g, [[44, 131, 13, 7], [138, 134, 11, 5]], OR, 4); B.cloudSea(g, R, 130, 14, '#ffffff', '#e2e8ee', '#aabcd0');
    bellHall(g, st);
    // 平台：石板地、崖邊的石欄杆，左邊往山下的石階
    B.hillGrass(g, (x) => 141 + sin(x / 9) * 1.2, 180, B.rampOf('#9a9a54'), { x1: 96, seed: 5 }); B.stoneFloor(g, 139, st, { hz: 98, rowH: 12, tileW: 36, seed: 8, moss: ms, inside: (x, y) => x > edge(y) });
    B.stairs(g, (y) => edge(y) - 18 - (y - 141) * 0.32, 141, 180, 34, 60, st, { seed: 4, moss: ms, h0: 3.4, h1: 6 });
    for (let y = 139; y < 180; y++) { const x = edge(y); rr(g, x, y, 3, 1, st[y % 9 === 0 ? 1 : 4]); rr(g, x + 3, y, 1, 1, st[1]); }
    B.balus(g, 104, 140, 160, 140, st, { gap: 26, h: 15, seed: 6, moss: ms }); B.balus(g, 284, 140, 292, 140, st, { gap: 26, h: 15, seed: 7, moss: ms });
    bellPavilion(g, st);
    // 崖邊的老松、階梯旁的紅葉
    B.boulder(g, 112, 145, 30, 12, B.rampOf('#8c887c'), { seed: 14, moss: ms }); B.oldPine(g, 114, 138, 78, { seed: 9, dir: -1, lean: 0.24, c: '#3f6e50', trunk: '#7a5438', w: 6, size: 1.05 });
    B.bough(g, 22, 150, 52, '#5e4034', { seed: 7, leaf: RD, w: 5, size: 8, depth: 3, lean: -0.1 }); for (const [x, y, h] of [[6, 158, 9], [40, 148, 7], [12, 150, 7]]) B.bladeTuft(g, x, y, h, B.rampOf('#b0984c'), { n: 6, seed: x });
    for (let i = 0; i < 90; i++) { const x = H(i, 1, 71) * 320, y = 142 + H(i, 2, 71) * 36; if (y < 146 && x > 156) continue; rr(g, x, y, 2, 1, ['#d8622c', '#a83c22', '#f2a444'][i % 3]); if (i % 4 === 0) rr(g, x + 1, y - 1, 1, 1, '#f8c070'); }
  };
  const BL = { k: -1, hit: -9 };   // 鐘槌：上一次撞鐘的時間
  let BELL = null;
  const bell = () => {
    if (BELL) return BELL;
    const c = PX.canvas(38, 46), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    rr(g, 16, 0, 6, 5, '#5a4424'); rr(g, 17, 1, 4, 3, '#3a2a16');
    for (let k = 0; k < 38; k++) {
      const u = k / 37, w = R0(k < 5 ? 5 + k * 1.3 : 11 + u * 3.4 + Math.pow(Math.max(0, u - 0.72), 1.3) * 16);
      for (let x = -w; x < w; x++) { const q = (x + w) / (w * 2), band = k === 12 || k === 13 || k === 26 || k === 27; rr(g, 19 + x, 5 + k, 1, 1, q < 0.1 ? '#7a5e30' : q < 0.3 ? (band ? '#f4dc90' : '#d0a854') : q < 0.62 ? (band ? '#c89c48' : '#a47c38') : q < 0.86 ? (band ? '#9a7430' : '#7c5a28') : '#54391a'); }
    }
    for (const dx of [-8, -1, 6]) for (const dy of [19, 23]) { rr(g, 19 + dx, dy, 3, 2, '#e0bc68'); rr(g, 19 + dx, dy + 2, 3, 1, '#5a4020'); }
    rr(g, 15, 36, 8, 4, '#e8c878'); rr(g, 16, 37, 6, 2, '#8a6630');   // 撞鐘的地方
    rr(g, 3, 43, 33, 2, '#3a2814');
    return (BELL = c);
  };
  more('bell_fog', {
    back(g, t) {
      const s = since('ring', t); if (s >= 0 && F('ring') !== BL.k) { BL.k = F('ring'); BL.hit = t + 0.42; }
      const h = t - BL.hit, sw = h > 0 && h < 6 ? sin(h * 7) * Math.exp(-h * 0.9) * 2.4 : 0;
      g.save(); g.translate(R0(221 + sw), 71); g.drawImage(bell(), -19, 0); g.restore();
      // 吊著的木槌：往後拉、撞過去、彈回來
      if (F('log')) {
        const d = h < -0.42 || h > 1.4 ? sin(t * 1.4) * 0.8 : h < 0 ? -9 * sin((h + 0.42) / 0.42 * Math.PI) + (h + 0.42) / 0.42 * 6 : 6 * Math.exp(-h * 3) * cos(h * 9), x = 166 + d;
        for (const q of [172, 194]) BGX.line(g, q, 71, x + (q - 166), 104, '#c8b080', 1);
        rr(g, x, 104, 34, 7, '#7a5434'); rr(g, x, 104, 34, 2, '#a87a50'); rr(g, x, 110, 34, 1, '#4e3420'); rr(g, x + 32, 103, 3, 9, '#c89a68'); for (const q of [6, 28]) rr(g, x + q, 103, 2, 9, '#c8b080');
      }
      // 鐘聲：一圈一圈往外
      if (h > 0 && h < 2.6) for (let i = 0; i < 3; i++) { const r = (h - i * 0.32) * 90; if (r < 8 || r > 190) continue; g.globalAlpha = 0.5 * (1 - r / 190); for (let a = 0; a < 6.28; a += 2 / r) { const y = 98 + sin(a) * r * 0.5; if (y < 140) rr(g, 221 + cos(a) * r, y, 2, 1, '#fff4cc'); } g.globalAlpha = 1; }
      // 一個牽著一個走上來的人
      const w = since('line', t);
      if (w >= 0) {
        const N = 11;
        for (let i = 0; i < N; i++) {
          const u = Math.min(1, (w - i * 0.9) / 9); if (u <= 0) continue;
          const stop = 1 - i * 0.052, v = Math.min(u, stop), x = 24 + v * 118, y = 186 - ease(Math.min(1, v * 1.5)) * 40 + (i % 2) * 2, bob = u < stop ? R0(Math.abs(sin(t * 7 + i))) : 0;
          const spr = getCharSprite(walker(i)); rr(g, x - 5, y - 1, 10, 2, 'rgba(0,0,0,0.22)'); g.drawImage(bob ? spr.walk : spr.idle, R0(x - 6), R0(y - 18 - bob));
          if (i && u < 1) rr(g, x + 5, y - 7, 6, 1, '#e8c4a0');
        }
      }
    },
    front(g, t) {
      const c = since('clear', t), a = c < 0 ? (F('thin') ? 0.62 : 0.9) : 0.9 * (1 - ease(c / 5)) * (F('thin') ? 0.7 : 1);
      const f = once('fogband', (q) => { for (let x = 0; x < 320; x++) for (let y = 0; y < 60; y++) { const n = P().vnoise(x / 320 * 9 + (x > 280 ? (x - 280) / 40 * 0 : 0), y * 0.09, 3) * 0.6 + P().vnoise(x * 0.11, y * 0.2, 8) * 0.4, e = Math.min(1, Math.min(y, 60 - y) / 22) * Math.min(1, Math.min(x, 320 - x) / 40); const v = (n - 0.3) * 1.5 * e; if (v > 0.06) { q.globalAlpha = Math.min(0.85, v); rr(q, x, y, 1, 1, '#eef2f2'); } } q.globalAlpha = 1; });
      if (a > 0.02) {
        g.globalAlpha = a * 0.5; rr(g, 0, 0, 320, 150, '#dfe6e6'); g.globalAlpha = a * 0.22; rr(g, 0, 150, 320, 30, '#dfe6e6');
        for (let i = 0; i < 9; i++) { const x = mod(i * 97 + t * (5 + (i % 3) * 4) * (i % 2 ? 1 : -1), 640) - 320, y = -10 + i * 19; g.globalAlpha = a * (i > 6 ? 0.5 : 0.85); g.drawImage(f, R0(x), y); }
        g.globalAlpha = 1;
      }
      if (c > 1) { g.save(); try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 * ease((c - 1) / 4); g.fillStyle = '#ffe8a8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(70, 34); g.lineTo(60 + i * 74, 180); g.lineTo(96 + i * 74, 180); g.fill(); } } finally { g.restore(); } }
      fall(g, t, 10, ['#d85a2c', '#f0a048'], { v: 10, dx: -8, sway: 8, big: 0.7, turn: true, top: 40 });
    },
  });
  const WK = [];
  const walker = (i) => WK[i] || (WK[i] = { skin: ['#e8c098', '#d8a880', '#f0cca8'][i % 3], hair: i % 4 === 1 ? '#d8d4cc' : '#2a2020', style: [['topknot'], ['bun'], ['short', 'headband'], ['hat'], ['ponytail']][i % 5], acc: '#8a6a4a', cloth: CLO[i % 7], clothS: sh(CLO[i % 7], -0.25), accent: '#e8d8b0', pants: '#4a4038' });

  // ============ 三、桃花溪上游：倒在水裡的老柳樹 ============
  // 2026-12-28 重畫：大水剛退，對岸的土坡被沖垮了一大塊；溪水和老柳樹在會動的那一層
  const ct = (x) => 116 + sin(x / 50 + 1) * 3, cb = (x) => 142 + sin(x / 38) * 2.4;   // 溪的上緣、下緣
  // 沖垮的土坡：一層一層的黃泥、直直的沖溝、垂下來的草皮和樹根、坡腳的石頭
  const cl5 = (v) => Math.max(0, Math.min(4, R0(v)));
  const washed = (g) => {
    const B = P(), N = B.vnoise, H = B.hash, mp = B.rampOf('#ac7c48'), gp = B.bankPal(0, true);
    for (let x = 84; x < 240; x++) {
      const u = (x - 84) / 156, h = Math.pow(sin(u * Math.PI), 0.7) * 23 + (N(x * 0.13, 2, 3) - 0.5) * 9 * Math.min(1, sin(u * Math.PI) * 3), y1 = R0(ct(x)) + 1, y0 = R0(y1 - h); if (h < 2) continue;
      for (let y = y0; y < y1; y++) {
        const k = (y - y0) / h, l = Math.floor((y - 90 + N(x * 0.05, 1, 4) * 7) / 3.6), rill = N(x * 0.3, y * 0.07, 5); let t = 0.7 - k * 0.24 + (H(l, 3, 6) - 0.5) * 0.36 + (rill - 0.5) * 0.8 + (N(x * 0.4, y * 0.5, 9) - 0.5) * 0.16; if (rill < 0.3) t -= 0.2; if (k < 0.16) t -= 0.36; if (y > y1 - 3) t -= 0.24; rr(g, x, y, 1, 1, B.pick(mp, t, x, y));
      }
      const l = 1 + R0(Math.pow(N(x * 0.3, 7, 2), 1.6) * 8 + H(x, 5, 2) * 2), z = R0(H(x, 6, 2) * 2.4); for (let j = -2 - z; j < l; j++) rr(g, x, y0 + j, 1, 1, gp[cl5(3.1 - (j + 2) * 0.5 + (N(x * 0.24, j * 0.5, 3) - 0.5) * 3 - (j > l - 2 ? 1.4 : 0))]);   // 懸在外面的草皮
      if (H(x, 9, 4) > 0.86) for (let j = 0, xx = x; j < 5 + H(x, 8, 4) * 8; j++) { xx += (H(x, j, 6) - 0.5) * 1.4; rr(g, xx, y0 + l + j, 1, 1, j & 1 ? '#5a3a22' : '#7a5232'); }   // 露出來的樹根
    }
    for (let i = 0; i < 24; i++) { const x = 90 + H(i, 1, 3) * 144, w = 3 + H(i, 2, 3) * 6, y = ct(x) + 2 + H(i, 3, 3) * 2; B.reliefShape(g, [[x - w * 0.6, y], [x - w * 0.4, y - w * 0.5], [x + w * 0.1, y - w * 0.64], [x + w * 0.6, y]], B.rampOf(i % 3 ? '#9c7a50' : '#8c8478'), { r: 3 }); }   // 滾到坡腳的土塊
  };
  const muddy = (g, R) => {
    const B = P(), S = { day: true, season: 0 }, H = B.hash;
    B.ditherGrad(g, 0, 94, ['#6c8cb0', '#96b2c8', '#c4d4da', '#f0ead8']);
    B.cloud(g, -30, 10, 168, 24, '#f2f2f0', '#c0c8d4', '#8896ac'); B.cloud(g, 176, 6, 156, 19, '#f4f4f0', '#c8ced8', '#92a0b4'); B.cloud(g, 96, 44, 104, 11, '#ffffff', '#dce2e8', '#aebac8'); B.cloud(g, 262, 46, 74, 8, '#ffffff', '#e0e4e8', '#b4c0cc');   // 雨剛停，雲還沒散
    B.peaks(g, R, 88, 42, '#7894a0', { lit: '#9cb4b8', dark: '#56767e', mist: '#ece8dc', mistH: 20, mistA: 0.6, count: 4 });
    B.peaks(g, R, 94, 16, '#6c9070', { lit: '#94b284', dark: '#4c6e54', mist: '#e4e8d4', mistH: 7, mistA: 0.4, count: 6 });
    B.bankGrass(g, (x) => 92 + sin(x / 46) * 1.8, (x) => ct(x), { ...S, seed: 17, hz: 76, bloom: 0.8 });
    const gr = B.leafPal('green', 0, true), pk = B.leafPal('peach', 0, true), fr = (q) => q.map((c) => B.mix(c, '#c4d2d0', 0.34));
    for (const [x, y, h, s, q] of [[62, 94, 28, 4, gr], [104, 93, 24, 6, pk], [142, 94, 26, 3, gr], [176, 93, 24, 8, gr], [222, 94, 28, 5, pk], [288, 94, 28, 7, gr]]) B.bough(g, x, y, h, '#7a665e', { seed: s, leaf: fr(q), depth: 3, size: h * 0.2, w: 2.4 });
    for (const [x, y, h, s, q, d] of [[16, 105, 56, 11, gr, 0.1], [60, 102, 40, 13, pk, -0.06], [258, 102, 44, 12, gr, 0.08], [300, 105, 58, 15, gr, -0.1]]) { g.save(); g.globalAlpha = 0.28; for (let k = 0; k < 4; k++) rr(g, x - h * 0.4 + k * 3, y - 1 + k, h * 0.8 - k * 4, 1, '#20402a'); g.restore(); B.bough(g, x, y, h, '#54423a', { seed: s, leaf: q, lean: d, depth: 3, size: h * 0.21, w: 4 }); }
    washed(g); { const x = 214; B.bough(g, x, 99, 44, '#54423a', { seed: 21, leaf: pk, lean: 0.34, depth: 3, size: 9, w: 3.6 }); for (const [a, b] of [[-9, 106], [-3, 110], [4, 108], [10, 105]]) B.limb(g, [[x, 98], [x + a * 0.5, 101], [x + a, b]], 2, 1, '#6a4a34'); }   // 站在缺口邊上的桃樹，根都露出來了
    // 溪底（水在會動的那一層）
    for (let x = 0; x < 320; x++) { const a = R0(ct(x)), b = R0(cb(x)); rr(g, x, a, 1, b - a, '#7a6a4a'); }
    // 近岸：大水漫過的泥邊、草、一整片艾草
    B.bankGrass(g, (x) => cb(x) + 1, () => 180, { ...S, seed: 29, hz: 100, soil: false, n: 1.2, bloom: 0.8 }); const mp = B.rampOf('#8e6e46'); for (let x = 0; x < 320; x++) { const y = R0(cb(x)), h = 2 + R0(B.vnoise(x * 0.09, 5, 6) * 4); for (let j = 0; j < h; j++) rr(g, x, y + j, 1, 1, B.pick(mp, 0.8 - j * 0.12 + (B.vnoise(x * 0.3, j, 7) - 0.5) * 0.5, x, y + j)); }
    for (let i = 0; i < 16; i++) { const x = 6 + H(i, 1, 8) * 308, w = 5 + H(i, 2, 8) * 8, h = w * 0.6, y = cb(x) + 5 + H(i, 3, 8) * 3; if (x > 96 && x < 226) continue; B.reliefShape(g, [[x - w * 0.6, y], [x - w * 0.46, y - h * 0.7], [x - w * 0.06, y - h], [x + w * 0.4, y - h * 0.72], [x + w * 0.62, y]], B.rampOf(i % 2 ? '#948e80' : '#807e78'), { r: 4, tex: (a, b, t) => t + (B.vnoise(a * 0.3, b * 0.4, i) - 0.5) * 0.5 }); }
    for (const [x, y, h] of [[56, 160, 14], [24, 158, 13], [292, 160, 14], [262, 163, 15], [38, 168, 16], [306, 170, 16], [14, 173, 17], [66, 174, 17], [276, 173, 17], [248, 176, 17]]) B.mugwort(g, x, y, h, { seed: x });
  };
  const creek = (muddyWater) => once(muddyWater ? 'mudw' : 'clrw', (q) => P().brook(q, ct, cb, muddyWater ? ['#64441e', '#86602e', '#a87e46', '#c49c62', '#dcbc86', '#f6e6bc'] : ['#2a5e78', '#3e7e9a', '#60a0b8', '#8cc2d2', '#c2e4ea', '#f4fcfc'], { seed: 8, bed: muddyWater ? null : '#a49c84', n: 1.2 }));
  let WIL = null, ROOT = null;   // 老柳樹、它的根：畫一次，照角度轉
  const willow = () => { if (WIL) return WIL; const c = PX.canvas(170, 130), g = c.getContext('2d'); g.imageSmoothingEnabled = false; P().riverWillow(g, 74, 122, 104, { day: true, season: 0, seed: 7, lean: 1, drop: 118, wide: 0.92 }); return (WIL = c); };
  const rootBall = () => { if (ROOT) return ROOT; const B = P(), c = PX.canvas(60, 40), g = c.getContext('2d'); g.imageSmoothingEnabled = false; for (const [a, b, m, n, w] of [[-20, 9, -12, 4, 3], [-13, 17, -8, 8, 3], [-5, 20, -4, 10, 3.4], [4, 19, 3, 9, 3.4], [12, 16, 8, 8, 3], [20, 8, 12, 4, 3]]) B.limb(g, [[30, 4], [30 + m, 4 + n], [30 + a, 4 + b]], w, 1, '#5e4430'); B.reliefShape(g, [[17, 6], [20, 1], [30, 0], [40, 1], [43, 6], [38, 13], [30, 15], [22, 13]], B.rampOf('#7a5a38'), { r: 6, tex: (x, y, t) => t + (B.vnoise(x * 0.4, y * 0.4, 3) - 0.5) * 0.6 }); return (ROOT = c); };
  // 鋸成一段一段的樹幹
  const log = (g, x, y) => { const B = P(), bk = B.rampOf('#6e5240'), wd = B.rampOf('#d0a878'); g.save(); g.globalAlpha = 0.28; rr(g, x, y + 8, 42, 2, '#14240f'); g.restore(); for (let j = 0; j < 9; j++) for (let i = 0; i < 41; i++) rr(g, x + i, y + j, 1, 1, B.pick(bk, 0.9 - j * 0.1 + (B.vnoise(i * 0.12, j * 0.9, x) - 0.5) * 0.6, x + i, y + j)); for (let j = -4; j <= 4; j++) { const w = R0(3.4 * Math.sqrt(1 - j * j / 20)); for (let i = -w; i <= w; i++) { const d = Math.hypot(i * 1.3, j); rr(g, x + i, y + 4 + j, 1, 1, B.pick(wd, d > 3.7 ? 0.2 : Math.floor(d) & 1 ? 0.5 : 0.8, x + i, y + j)); } } };
  more('muddy_creek', {
    back(g, t) {
      const c = since('clear', t), u = c < 0 ? 0 : ease(c / 7);
      g.drawImage(creek(true), 0, 0); if (u > 0) { g.globalAlpha = u; g.drawImage(creek(false), 0, 0); g.globalAlpha = 1; }
      for (let i = 0; i < 34; i++) { const x = mod(hs(i, 31) * 340 - t * (12 + hs(i, 33) * 8), 340) - 10, y = ct(x) + 3 + hs(i, 32) * (cb(x) - ct(x) - 5); g.globalAlpha = 0.5; rr(g, x, y, 5 + hs(i, 34) * 5, 1, u > 0.5 ? '#e8f8fc' : '#e4cc9c'); } g.globalAlpha = 1;
      const st = F('tree') || 'down', p = since('pull', t), W = willow();
      if (st === 'cut') {   // 鋸成三段抬上岸、柳枝插滿土坡
        for (let i = 0; i < 3; i++) log(g, 232 - i * 4, 158 - (i === 2 ? 7 : 0) + (i === 1 ? 6 : 0));
        const n = Math.min(17, Math.floor(since('twig', t) * 4)); for (let i = 0; i < n; i++) { const x = 104 + i * 7, y = ct(x) - 3 - (i % 3) * 3, s = sin(t * 2 + i) > 0.4 ? 1 : 0; rr(g, x, y - 9, 1, 10, '#6a5234'); for (let k = 0; k < 4; k++) { rr(g, x - 1 - (k % 2) + s, y - 9 + k * 2, 2, 1, '#8ac060'); rr(g, x + 1 + s, y - 8 + k * 2, 2, 1, '#6aa04a'); } }
      } else {
        const a = st === 'up' ? 0 : p >= 0 ? 1.32 * (1 - ease(p / 6)) : 1.32, k = 1 - a / 1.32;
        const bx = 118 - 0 * k, by = 143 + 3 * k;
        g.save(); g.beginPath(); for (let x = 0; x < 320; x += 2) g.rect(x, 0, 2, R0(cb(x) + 5 + hs(x, 3) * 7 + k * 70)); g.clip();   // 垂到岸上的柳條只到水邊，不蓋住站人的草地
        g.save(); g.imageSmoothingEnabled = false; g.translate(bx, by); g.rotate(a + (p >= 0 && p < 6 ? sin(t * 5) * 0.012 : 0)); if (a > 0.05) { g.save(); g.scale(0.4 + a * 0.45, a / 1.32); g.drawImage(rootBall(), -30, -6); g.restore(); }  g.scale(1 - a * 0.34, 1); g.drawImage(W, -74, -123); g.restore(); g.restore();   // 倒著的時候樹冠壓扁一點，根露在外面
        if (a > 0.6) for (let i = 0; i < 16; i++) { const x = 136 + i * 5; rr(g, x, 131 + sin(t * 4 + i) * 2 + (i % 3) * 3, 4, 1, '#f0e0c0'); }   // 水撞在樹幹上
        if (st === 'up') { for (const d of [-1, 1]) { BGX.line(g, bx + d * 20, by + 4, bx + d * 4, by - 26, '#a8824e', 2); rr(g, bx + d * 20 - 1, by + 3, 4, 2, '#5a4228'); } ell(g, bx, by + 2, 15, 3, '#8a6238'); ell(g, bx, by + 1, 12, 2, '#a87c4a'); }
      }
    },
    front(g, t) {
      const p = since('pull', t);
      if (p >= 0 && F('tree') === 'down') {   // 大家拉的繩子：一頭綁在樹幹上，一頭在最前面的人手上
        const a = 1.32 * (1 - ease(p / 6)), tx = 118 + sin(a) * 58, ty = 143 - cos(a) * 58;
        for (const [id, d] of [['player', 0], ['o:陳會首', 3]]) { const e = ent(id); if (!e) continue; const x1 = e.x + 4, y1 = e.y - 7; for (let k = 0; k <= 60; k++) { const u = k / 60; rr(g, tx + (x1 - tx) * u, ty + d + (y1 - ty - d) * u + sin(u * Math.PI) * 3, 1, 1, k % 3 ? '#e8d4a0' : '#b8985c'); } }
      }
    },
  });

  // ============ 四、造龍舟的船棚 ============
  // 2026-12-28 重畫：木板牆、椽子和粗樑、開著的窗、牆上的工具和船肋樣板、滿地刨花。船、龍頭、大門在會動的那一層（下面的 more('dragon_shed')）
  const shed = (g, R, day) => {
    const B = P(), N = B.vnoise, H = B.hash, nt = (c, k = 0.62) => (day ? c : B.nightTone(c, k)), wd = B.rampOf(nt('#7c5a3a')), tm = B.rampOf(nt('#6a4a30')), lt = B.rampOf(nt('#b88c5a')), ir = B.rampOf(nt('#8a94a0'));
    const px = (x, y, p, t) => rr(g, x, y, 1, 1, B.pick(p, t, x, y));
    const beam = (x0, y0, x1, y1, p, base = 0.5) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = (y - y0) / (y1 - y0); px(x, y, p, base + 0.36 - v * 0.62 + (N(x * 0.07, y * 0.9, x0 + y0) - 0.5) * 0.4 + (y === y0 ? 0.14 : 0) - (y === y1 - 1 ? 0.3 : 0)); } };
    const post = (x0, y0, w, y1, p) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) px(x0 + i, y, p, 0.82 - i / w * 0.66 + (N(i * 0.8, y * 0.06, x0) - 0.5) * 0.4 + (H(i, y >> 3, x0) > 0.95 ? -0.2 : 0)); };
    // 屋頂：椽子從牆頭往我們這邊散開，中間鋪竹蓆
    const mat = B.rampOf(nt('#8a6c42'));
    for (let y = 0; y < 48; y++) { const k = 1 + (48 - y) / 48 * 0.3; for (let x = 0; x < 320; x++) { const u = (x + 0.5 - 160) / k + 400, f = mod(u, 16), wv = (Math.floor(u / 2) + Math.floor(y / 2)) & 1; let t = 0.24 + (wv ? 0.12 : 0) + (N(u * 0.06, y * 0.1, 3) - 0.5) * 0.34 - (48 - y) * 0.002; if (y > 43) t -= 0.14; if (f < 5) px(x, y, wd, 0.66 - f * 0.12 + (N(Math.floor(u / 16), y * 0.1, 5) - 0.5) * 0.3); else px(x, y, mat, f < 7 ? t - 0.2 : t); } }
    beam(0, 16, 320, 22, tm, 0.42); for (let x = 0; x < 320; x++) { g.save(); g.globalAlpha = 0.34; rr(g, x, 22, 1, 2, '#120a06'); g.restore(); }
    // 木板牆：板縫透進光來
    B.planks(g, 0, 48, 320, 139, nt('#84603e'), { bw: 11, seed: 5, eave: 7, tone: (x, y) => -0.2 + (y - 48) / 91 * 0.16 - Math.abs(x - 150) / 900 });
    if (day) for (let i = 0; i < 26; i++) { const x = i * 11 + 11, y = 56 + H(i, 1, 7) * 50, h = 6 + H(i, 2, 7) * 24; if (H(i, 3, 7) > 0.42 && (x < 90 || x > 164)) for (let k = 0; k < h; k++) rr(g, x, y + k, 1, 1, k < 2 || k > h - 3 ? '#d8a860' : '#fff0c0'); }
    beam(0, 134, 320, 140, tm, 0.36);
    // 開著的窗：竹片撐起來的木板，外面是河邊的柳樹
    const wx = 42, wy = 60, ww = 40, wh = 26; const win = (q) => { const c = day ? ['#8cc4e8', '#c0e2ee', '#f6f4dc'] : ['#0e1836', '#1a2a4e', '#2c4468']; B.ditherGrad(q, wy, wy + 17, c); B.lake(q, R, wy + 17, wy + wh, day ? '#a4d8de' : '#24446c', day ? '#58a4b8' : '#12203e', { seed: 4 }); B.foliage(q, [[wx + 6, wy + 15, 8, 4], [wx + 18, wy + 15, 9, 3], [wx + 32, wy + 14, 10, 5]], B.leafPal('green', 1, day), 4); B.riverWillow(q, wx + 34, wy + 24, 40, { season: 1, day, seed: 4, lean: -1, drop: wy + 24 }); };
    { const [c, q] = layer(); win(q); rr(g, wx - 3, wy - 3, ww + 6, wh + 6, tm[1]); g.drawImage(c, wx, wy, ww, wh, wx, wy, ww, wh); }
    beam(wx - 4, wy - 4, wx + ww + 4, wy, tm, 0.56); beam(wx - 4, wy + wh, wx + ww + 4, wy + wh + 4, lt, 0.46); post(wx - 4, wy, 4, wy + wh, tm); post(wx + ww, wy, 4, wy + wh, tm); for (const x of [wx + 13, wx + 27]) post(x, wy, 2, wy + wh, tm);
    for (let j = 0; j < 9; j++) for (let x = wx - 5 + (j >> 2); x < wx + ww + 5 - (j >> 2); x++) px(x, wy - 13 + j, lt, 0.7 - j * 0.05 - ((x + 2) % 7 === 0 ? 0.4 : 0)); BGX.line(g, wx + 6, wy + wh - 1, wx + 2, wy - 5, lt[4]);   // 撐開的窗板
    // 牆上的架子：框鋸、錛子、斧頭、刨子、曲尺；底下掛著一個套一個的船肋樣板（先畫在另一張紙上，描一圈暗邊再貼上去）
    { const [c, q] = layer(), L = B.rampOf(nt('#c89a64')), I = B.rampOf(nt('#a4b0bc')), p = (x, y, r, t) => rr(q, x, y, 1, 1, B.pick(r, t, x, y)), bar = (x, y, w, h, r) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, r, w > h ? 0.92 - j / h * 0.6 : 0.92 - i / w * 0.6); };
      bar(93, 64, 2, 24, L); bar(108, 64, 2, 24, L); bar(95, 75, 13, 2, L); for (let x = 95; x < 108; x++) { p(x, 65, L, x & 1 ? 0.9 : 0.4); p(x, 86, I, 0.9); p(x, 87, I, 0.6); if (x & 1) p(x, 88, I, 0.4); }
      bar(117, 63, 2, 27, L); for (let j = 0; j < 10; j++) for (let i = 0; i < 8 - Math.abs(j - 4.5) * 0.7; i++) p(119 + i, 64 + j, I, i > 5 - Math.abs(j - 4.5) * 0.7 ? 0.98 : 0.6 - j * 0.03); bar(114, 66, 3, 6, I);
      for (let y = 63; y < 88; y++) { p(133 + ((y - 63) >> 4), y, L, 0.9); p(134 + ((y - 63) >> 4), y, L, 0.4); } for (let i = 0; i < 9; i++) for (let j = 0; j < 4 - (i >> 2); j++) p(126 + i, 62 + (i < 3 ? 2 - i : 0) + j, I, 0.95 - j * 0.2);
      bar(143, 64, 2, 22, I); bar(143, 84, 9, 2, I); for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) if (!(j === 0 && (i < 3 || i > 11))) p(147 + i, 64 + j, L, 0.9 - j * 0.12);
      for (const [r, k] of [[25, 0], [18, 1], [11, 2]]) for (let a = 0.08; a < Math.PI - 0.08; a += 0.02) for (let j = 0; j < 3; j++) p(R0(120 + Math.cos(a) * (r - j * 0.4)), R0(88 + Math.sin(a) * r * 0.72) + j, L, 0.96 - j * 0.28 - k * 0.04);
      const im = q.getImageData(0, 0, 320, 180).data, on = (x, y) => im[(y * 320 + x) * 4 + 3] > 0, dk = nt('#22140c'); for (let y = 58; y < 116; y++) for (let x = 88; x < 166; x++) if (!on(x, y) && (on(x - 1, y) || on(x, y - 1) || on(x + 1, y) || on(x - 1, y - 1) || on(x - 2, y - 1))) rr(g, x, y, 1, 1, dk);
      beam(90, 58, 164, 61, lt, 0.6); rr(g, 90, 61, 74, 1, nt('#22140c')); g.drawImage(c, 0, 0); }
    // 左右兩根柱子、大樑、斜撐
    beam(0, 34, 320, 43, tm, 0.52); g.save(); g.globalAlpha = 0.4; rr(g, 0, 43, 320, 3, '#120a06'); g.restore();
    for (const [a, b, c, d] of [[36, 64, 54, 43], [300, 64, 282, 43]]) for (let k = 0; k < 6; k++) BGX.line(g, a, b + k, c, d + k, tm[k < 1 ? 4 : k > 4 ? 0 : 2]);
    for (const x of [26, 292]) { post(x, 0, 10, 146, tm); for (let k = 0; k < 4; k++) { rr(g, x - 1, 34 + k * 2, 12, 1, nt('#d8bc84')); rr(g, x - 1, 35 + k * 2, 12, 1, nt('#8e7444')); } for (let j = 0; j < 6; j++) for (let i = -2; i < 12; i++) px(x + i, 143 + j, B.rampOf(nt('#8c8880')), 0.82 - j * 0.1 - i * 0.03); }
    // 靠在左邊的新槳：槳葉朝上，紅漆、金漆
    for (let i = 0; i < 4; i++) { const x = 3 + i * 6, top = 56 + (i * 5) % 9, q = B.rampOf(nt(['#c8382a', '#d8a83c', '#c8382a', '#3c8a50'][i])); for (let y = top + 26; y < 140; y++) { px(x + 1, y, lt, 0.84); px(x + 2, y, lt, 0.4); } for (let j = 0; j < 28; j++) { const w = j < 3 ? 3 + j : j > 23 ? 5 - (j - 23) : 5; for (let k = 0; k < w; k++) px(x + 2 - (w >> 1) + k, top + j, j > 8 && j < 12 ? B.rampOf(nt('#ecd88a')) : q, 0.86 - k / w * 0.6 + (j < 2 ? 0.1 : 0)); } }
    // 右邊牆角：一綑竹篙
    for (let i = 0; i < 5; i++) { const x = 304 + i * 3, p = B.rampOf(nt(i % 2 ? '#a89a52' : '#8e8c4a')); for (let y = 50 + (i * 5) % 9; y < 146; y++) { px(x, y, p, (y + i * 7) % 15 === 0 ? 0.2 : 0.9); px(x + 1, y, p, (y + i * 7) % 15 === 0 ? 0.1 : 0.45); } } for (const y of [84, 122]) { rr(g, 303, y, 17, 2, nt('#c8aa70')); rr(g, 303, y + 1, 17, 1, nt('#8e7444')); }
    // 地：踩實的泥土，一層木屑和刨花
    const fl = B.rampOf(nt('#866a4a')), saw = B.rampOf(nt('#dcb880')), dk = nt('#22140c');
    for (let y = 139; y < 180; y++) for (let x = 0; x < 320; x++) { const k = (y - 118) / 62, u = (x - 160) / k, d = N(u * 0.03 + 9, 30 / k * 0.4, 6) * 0.7 + N(x * 0.12, y * 0.4, 8) * 0.3 + (y < 156 ? 0.1 : 0) - Math.abs(x - 120) / 1400; let t = 0.42 + (N(u * 0.05, 50 / k * 0.3, 4) - 0.5) * 0.5 + (N(x * 0.4, y * 0.8, 9) - 0.5) * 0.24 - (y < 142 ? 0.24 : 0); if (d > 0.56 + BAY4[(y & 3) * 4 + (x & 3)] * 0.12) px(x, y, saw, t + 0.04); else px(x, y, fl, t); }
    const curl = (x, y, r, k) => { const n = 5 + R0(r * 2); for (let i = 0; i < n; i++) { const a = -2.6 + i / n * (4.4 + k), q = r * (1 - i / n * 0.4); px(R0(x + Math.cos(a) * q), R0(y + Math.sin(a) * q * 0.7), saw, i < n * 0.5 ? 0.95 : 0.4); } rr(g, x - r + 1, y + r * 0.7 + 0.6, r * 2, 1, fl[1]); };   // 捲起來的刨花
    for (let i = 0; i < 90; i++) { const y = 143 + Math.pow(H(i, 1, 12), 0.8) * 35, x = H(i, 2, 12) * 320, k = (y - 118) / 62; if (H(i, 3, 12) > 0.5) curl(R0(x), R0(y), 1.4 + k * 1.8 * H(i, 4, 12) + 0.6, H(i, 5, 12) * 2); else { rr(g, x, y, 2 + k * 2.4, 1, saw[4]); rr(g, x + 1, y + 1, 2 + k * 2, 1, fl[1]); } }
    // 架船的兩個木架：粗木腳、橫檔、墊木和楔子（船下水以後還留在這裡）
    { const tr = B.rampOf(nt('#a4794c')); for (const x of [84, 146]) {
      g.save(); g.globalAlpha = 0.42; for (const [a, w, y] of [[x - 10, 54, 147], [x - 6, 48, 148], [x - 8, 50, 149]]) rr(g, a, y, w, 1, '#140c08'); g.restore();
      for (let y = 138; y < 142; y++) for (let i = 1; i < 31; i++) px(x + i, y, tr, 0.6 - (y - 138) * 0.16); rr(g, x + 1, 142, 30, 1, dk);
      for (const [a, b, s] of [[x - 4, x + 5, -1], [x + 32, x + 23, 1]]) for (let y = 126; y < 149; y++) { const q = R0(b + (a - b) * (y - 126) / 22); for (let i = 0; i < 5; i++) px(q + i, y, tr, 0.96 - i * 0.18 + (N(i, y * 0.2, x) - 0.5) * 0.3); rr(g, q + 5, y, 1, 1, dk); if (s < 0) rr(g, q - 1, y, 1, 1, dk); }
      for (let y = 124; y < 132; y++) for (let i = -5; i < 40; i++) px(x + i, y, tr, 0.92 - (y - 124) * 0.1 + (N(i * 0.1, y, x) - 0.5) * 0.3 - (i > 35 ? 0.2 : 0)); rr(g, x - 5, 132, 45, 1, dk); } }
    // 左邊：疊起來的木料，上面一把刨子，刨到一半
    const nw = B.rampOf(nt('#cca06c')); for (let k = 0; k < 3; k++) { const x0 = 4 + k * 4, x1 = 66 - k * 6, y0 = 157 - k * 5; for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x1; x++) { const end = x > x1 - 6; px(x, y, nw, end ? 0.98 - Math.hypot(x - x1 + 3, (y - y0 - 2)) * 0.14 : 0.8 - (y - y0) * 0.14 + (N(x * 0.06, y * 1.2, k) - 0.5) * 0.4 + (y === y0 ? 0.2 : 0)); } rr(g, x1 - 6, y0, 1, 5, nw[1]); rr(g, x1, y0, 1, 5, dk); rr(g, x0 - 1, y0, 1, 5, dk); if (!k) rr(g, x0, y0 + 5, x1 - x0, 1, dk); }
    g.save(); g.globalAlpha = 0.34; rr(g, 3, 162, 66, 2, '#140c08'); g.restore();
    for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) if (!(j === 0 && (i < 2 || i > 11))) px(24 + i, 142 + j, wd, 0.98 - j * 0.14); rr(g, 23, 143, 1, 5, dk); rr(g, 39, 143, 1, 5, dk); rr(g, 26, 141, 10, 1, dk); rr(g, 30, 139, 3, 4, ir[4]); rr(g, 33, 138, 2, 4, wd[1]); curl(42, 144, 4, 1.4); curl(48, 145, 2.6, 0.6);
    // 漆桶：紅漆、金漆，漆滴在桶邊
    for (const [x, c] of [[272, '#c8342a'], [286, '#e8b83c'], [299, '#3a8a4c']]) { const p = B.rampOf(nt('#a87e52')), q = B.rampOf(nt(c, 0.4)); g.save(); g.globalAlpha = 0.34; rr(g, x - 2, 155, 17, 2, '#140c08'); g.restore(); rr(g, x - 1, 143, 14, 13, dk); for (let y = 145; y < 156; y++) for (let i = 0; i < 12; i++) px(x + i, y, y === 148 || y === 153 ? ir : p, 1 - i / 12 * 0.66 - (i % 4 === 3 ? 0.2 : 0)); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if (Math.hypot((i - 5.5) / 6, (j - 1) / 1.6) < 1) px(x + i, 143 + j, q, 0.74 - i * 0.03 - j * 0.1); for (const [i, h] of [[2, 5], [6, 3], [8, 6]]) for (let k = 0; k < h; k++) px(x + i, 146 + k, q, 0.7 - k * 0.05); BGX.line(g, x + 4, 144, x + 9, 134, lt[4]); }
    if (!day) { for (const [x, y] of [[96, 50], [252, 50]]) { rr(g, x, y - 7, 1, 7, '#1a1218'); B.lantern(g, x, y + 4, '#e08a3a', true); B.lampLight(g, x, y + 30, 96, { k: 1, c: '#ffa648' }); } }
  };
  const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((q) => q / 16);
  // 架子上的新龍舟：甲板那一排在 y 112，船底 y 133；龍頭從 (160,112) 長出來
  const shedBoat = () => once('shedboat', (g) => {
    const B = P(), D = Village141.kit196, C = D.LACQ('red'), N = B.vnoise, H = B.hash, wd = B.rampOf('#a87a4c'), px = (x, y, p, t) => rr(g, x, y, 1, 1, B.pick(p, t, x, y));
    const gun = (x) => 112 - (x > 110 ? Math.pow((x - 110) / 100, 2) * 9 : 0), keel = (x) => 134 - (x > 104 ? Math.pow((x - 104) / 107, 3) * 29 : 0);
    // 船艙裡面：對面的船舷、一格一格的坐板
    for (let x = 0; x < 192; x++) { const a = R0(gun(x)), f = a - 6; px(x, f - 1, C.gold, 0.7); px(x, f, C.red, 0.6); for (let y = f + 1; y < a; y++) px(x, y, wd, 0.2 + (y - f) * 0.05 + (N(x * 0.1, y, 3) - 0.5) * 0.2); if (x % 22 < 8 && x < 170) for (let y = f + 1; y < a - 1; y++) px(x, y, wd, 0.92 - (y - f) * 0.08 - (x % 22 === 7 ? 0.4 : 0)); }
    D.dragonHead(g, 160, 112, 1, C, { eye: 'wood' });
    // 船身：描金的船舷、一片一片的鱗、浪花紋、上了桐油的船底
    for (let x = 0; x < 211; x++) {
      const a = R0(gun(x)), b = keel(x), h = b - a; if (h < 2) continue;
      for (let y = a; y < b; y++) {
        const k = y - a, u = k / h, n = (N(x * 0.08, y * 0.3, 7) - 0.5) * 0.2; let c;
        if (k === 0) c = C.gold[5]; else if (k < 3) c = B.pick(C.gold, 0.66 - k * 0.12 + ((x + 3) % 9 < 2 ? -0.4 : 0), x, y); else if (k === 3) c = C.red[0];
        else if (u < 0.66) { const q = D.scaleAt(x + (y - a) * 0.2, y - gun(x) - 4, 9, 5); c = q > 0.5 ? B.pick(C.gold, 0.62 - u * 0.4 + n, x, y) : B.pick(C.red, 0.7 - u * 0.6 + q + n + (k > 4 && k < 7 ? 0.16 : 0), x, y); }
        else if (u < 0.72) c = B.pick(C.gold, 0.4 + n, x, y); else { const w = Math.sin(x * 0.42) * 1.4 + a + h * 0.8; c = y < w ? B.pick(['#d8ecec', '#a8d0d4', '#5a9aa8'], 0.7 + n, x, y) : B.pick(C.green, 0.44 - (u - 0.72) * 1.1 + n, x, y); }
        if (y >= b - 1.4) c = wd[1]; rr(g, x, y, 1, 1, c);
      }
    }
    for (let x = 0; x < 202; x++) { const b = R0(keel(x)); px(x, b, wd, 0.6); px(x, b + 1, wd, 0.24); }   // 龍骨
    // 脖子上的紅綢
    const sp = ['#5e0e14', '#94181c', '#c82a28', '#ea4a38', '#ff8060', '#ffc0a0']; for (const q of [[[157, 92], [170, 95], [184, 94], [197, 88], [197, 93], [184, 99], [170, 100], [157, 97]], [[180, 97], [177, 106], [180, 116], [184, 124, 1], [186, 112], [185, 98]], [[185, 97], [190, 104], [191, 114], [196, 120, 1], [196, 108], [190, 96]]]) B.reliefShape(g, q, sp, { r: 3, base: 0.56 }); for (const [x, y] of [[178, 93], [188, 92]]) B.reliefShape(g, [[x - 5, y + 2], [x - 3, y - 4], [x + 3, y - 4], [x + 5, y + 2], [x, y + 5]], sp, { r: 3, base: 0.6 });
  });
  const shedDoor = () => once('sheddoor', (g) => {   // 兩扇大門並排畫好：直的厚木板、橫檔、鐵片
    const B = P(), wd = '#9a6c42', tm = B.rampOf('#6e4a2e'), ir = B.rampOf('#5e6472'); B.planks(g, 170, 58, 229, 138, wd, { bw: 8, seed: 11, eave: 2 }); B.planks(g, 229, 58, 288, 138, wd, { bw: 8, seed: 14, eave: 2 });
    for (const x0 of [170, 229]) { for (const y of [66, 122]) for (let j = 0; j < 6; j++) for (let x = x0; x < x0 + 59; x++) rr(g, x, y + j, 1, 1, B.pick(tm, 0.86 - j * 0.13 + (B.vnoise(x * 0.09, j, y) - 0.5) * 0.34, x, y + j)); for (let k = 0; k < 50; k++) for (let j = 0; j < 5; j++) { const x = x0 + (x0 < 200 ? k * 1.18 : 58 - k * 1.18), y = 72 + k; rr(g, x, y + j, 2, 1, tm[j === 0 ? 4 : j === 4 ? 0 : 2]); } for (const y of [68, 124]) { const h = x0 < 200 ? x0 : x0 + 45; rr(g, h, y, 14, 3, ir[2]); rr(g, h, y, 14, 1, ir[4]); for (const q of [3, 9]) rr(g, h + q, y + 1, 1, 1, ir[5]); } }
    for (const x of [222, 232]) { for (let a = 0; a < 6.3; a += 0.2) rr(g, x + 2 + Math.cos(a) * 2.6, 99 + Math.sin(a) * 3, 1, 1, ir[a > 3 ? 4 : 1]); rr(g, x + 1, 95, 3, 2, ir[3]); } rr(g, 228, 58, 1, 80, tm[0]); rr(g, 229, 58, 1, 80, tm[4]);
  });
  const shedRiver = () => once('shedriver', (g, R) => {   // 門外：亮得晃眼的河，滑道一直伸到水裡
    const B = P(); B.ditherGrad(g, 56, 100, ['#9cd2f0', '#d2ecf4', '#fffce8']); B.cloud(g, 196, 74, 70, 10, '#ffffff', '#f4f8f8', '#d4e6ee'); B.peaks(g, R, 98, 16, '#9cc0c0', { lit: '#c0d8d0', dark: '#7ea6a8', mist: '#f8f8e8', mistH: 9, mistA: 0.5, count: 5 });
    B.farShore(g, 99, { day: true, season: 1, seed: 5, houses: [[186, 13, 7], [262, 14, 8]], x0: 160, x1: 300 }); B.lake(g, R, 99, 139, '#d4f0ee', '#5cb0c4', { mid: '#98d6dc', lit: { x: 232, c: '#ffffff', w: 26 }, seed: 9, n: 1.6 });
    const w = B.rampOf('#a08058'); for (const [a, b] of [[208, 224], [252, 236]]) for (let y = 114; y < 139; y++) { const u = (y - 114) / 25, x = R0(b + (a - b) * u), k = 1 + R0(u * 3); for (let i = 0; i < k; i++) rr(g, x + i, y, 1, 1, B.pick(w, 0.86 - i / k * 0.5, x + i, y)); } for (const y of [118, 122, 127, 133]) { const u = (y - 114) / 25; rr(g, 224 - 16 * u, y, 13 + 32 * u, 1 + (y > 125 ? 1 : 0), w[3]); rr(g, 224 - 16 * u, y + 1 + (y > 125 ? 1 : 0), 13 + 32 * u, 1, w[1]); }
  });
  const shedBeams = () => once('shedbeams', (g) => {   // 窗和板縫照進來的光
    const lay = (x0, x1, y0, dx, L, a, c) => { for (let y = y0; y < y0 + L; y++) { const u = (y - y0) / L, s = x0 + dx * u, e = x1 + dx * u * 1.24; for (let x = Math.ceil(s); x < e; x++) { const ed = Math.min(1, (x - s) / 5, (e - x) / 5), k = a * (1 - u * 0.62) * Math.max(0.2, ed); const f = Math.floor(k * 8 + BAY4[(y & 3) * 4 + (x & 3)]) / 8; if (f > 0) { g.globalAlpha = f; rr(g, x, y, 1, 1, c); } } } g.globalAlpha = 1; };
    lay(44, 82, 62, 74, 110, 0.32, '#ffe0a0'); lay(118, 121, 58, 60, 104, 0.3, '#ffe8b8'); lay(8, 11, 66, 50, 96, 0.26, '#ffe8b8');
  });
  const shedFlood = () => once('shedflood', (g) => { for (let y = 138; y < 180; y++) { const u = (y - 138) / 42, a = 170 - u * 46, b = 288 + u * 14; for (let x = Math.ceil(a); x < b; x++) { const f = Math.floor((0.62 - u * 0.36) * Math.min(1, (x - a) / 8, (b - x) / 8) * 7 + BAY4[(y & 3) * 4 + (x & 3)]) / 7; if (f > 0) { g.globalAlpha = f; rr(g, x, y, 1, 1, '#fff0bc'); } } } g.globalAlpha = 1; });
  more('dragon_shed', {
    back(g, t) {
      const B = P(), d = since('door', t), u = d < 0 ? 0 : ease(d / 1.8), x0 = 170, w = 118, half = w / 2, tm = ['#3a2416', '#5e3e26', '#8a6040'];
      // 大門：拉開以後看得到發亮的河
      if (u > 0) { g.drawImage(shedRiver(), x0, 58, w, 80, x0, 58, w, 80); for (let i = 0; i < 26; i++) { const a = 0.5 + 0.5 * sin(t * 3 + i * 2); if (a < 0.3) continue; const y = 102 + hs(i, 42) * 34; rr(g, x0 + mod(hs(i, 41) * w + t * 5, w - 8), y, 3 + (y - 100) * 0.16, 1, a > 0.7 ? '#ffffff' : '#f0fbf4'); } }
      g.imageSmoothingEnabled = false; const D = shedDoor(), ww = Math.max(4, R0(half - half * u * 0.9)); g.drawImage(D, x0, 58, half, 80, x0, 58, ww, 80); g.drawImage(D, x0 + half, 58, half, 80, x0 + w - ww, 58, ww, 80);
      if (u > 0) { g.globalAlpha = 0.4 * u; rr(g, x0, 58, ww, 80, '#1a0e08'); rr(g, x0 + w - ww, 58, ww, 80, '#1a0e08'); g.globalAlpha = 1; rr(g, x0 + ww - 1, 58, 1, 80, '#ffe8b0'); rr(g, x0 + w - ww, 58, 1, 80, '#ffe8b0'); }
      for (const [x, y, a, b] of [[x0 - 6, 52, w + 12, 6], [x0 - 6, 52, 6, 87], [x0 + w, 52, 6, 87]]) { rr(g, x, y, a, b, tm[1]); rr(g, x, y, a, 1, tm[2]); rr(g, x, y, 1, b, tm[2]); rr(g, x + a - 1, y, 1, b, tm[0]); rr(g, x, y + b - 1, a, 1, tm[0]); }
      if (!F('gone')) {
        g.drawImage(shedBoat(), 0, 0);
        // 眼睛：還沒點的時候是兩塊白木頭（畫在船上）；點上去以後才有眼白、眼珠（溫和：眼角往下；凶：眼角往上挑）
        const ey = since('eye', t), ex = 198, eyy = 62;
        if (ey >= 0) {
          const n = Math.min(1, ey / 1.2), W = [3, 5, 6, 6, 6, 6, 5, 4, 2]; W.forEach((q, j) => { const a = ex - q + (j < 2 ? 1 : 0), L = R0(q * 2 * n); rr(g, a, eyy - 4 + j, L, 1, j < 6 ? '#fffdf4' : '#dcd4c4'); });
          if (n > 0.5) { const m = F('mild'), cx = ex + 2, cy = eyy + (m ? 1 : 0); ell(g, cx, cy, 3, 3, '#e8a828'); ell(g, cx, cy, 2, m ? 3 : 2, '#140c0c'); rr(g, cx - 2, cy - 2, 2, 2, '#ffffff'); }
          if (F('mild')) { for (let k = 0; k < 15; k++) rr(g, ex - 8 + k, eyy - 6 + R0(Math.pow(Math.abs(k - 9) / 7, 2) * 3), 1, 2, '#140c0c'); } else for (let k = 0; k < 16; k++) rr(g, ex - 8 + k, eyy - 9 + R0(k * 0.4), 2, 2, '#140c0c');
          if (ey < 3) glow(g, ex, eyy, 26, '#ffe8a0', 0.8 * (1 - ey / 3));
        }
        for (const s of [0, 1]) for (let k = 0; k < 26; k++) { const a = k / 26, x = 236 + s * 3 + a * 15 - s * a * 8, y = 64 + s * 4 + a * a * 22 + sin(t * 2 + k * 0.24 + s) * a * 2.4; rr(g, x, y + 1, 1, 1, '#8a5a1e'); rr(g, x, y, k < 14 ? 2 : 1, 1, k % 5 === 0 ? '#d8a848' : '#fbe9b0'); }   // 龍鬚
      }
      // 光
      if (!(Stage140.S.min >= 1110 || (Stage140.S.min != null && Stage140.S.min < 330))) { g.save(); try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.12 * sin(t * 0.7); g.drawImage(shedBeams(), 0, 0); if (u > 0) { g.globalAlpha = 0.7 * u; g.drawImage(shedFlood(), 0, 0); } } finally { g.restore(); } }
      for (let i = 0; i < 26; i++) { const q = mod(hs(i, 45) + t * 0.022, 1), x = 52 + hs(i, 46) * 60 + q * 60 + sin(t * 0.6 + i) * 4, y = 64 + q * 96 + sin(t * 0.4 + i * 2) * 3; g.globalAlpha = 0.75 * sin(q * Math.PI); rr(g, x, y, 1, 1, i % 3 ? '#ffe8b8' : '#fff8dc'); } g.globalAlpha = 1;   // 光裡的木屑
    },
  });

  // ============ 五、村口的布龍 ============
  // Fest197.fx.dragon：lie 躺在地上、run 舞起來、tree 圍著大樹停下。第九節（龍尾）跟著少掌櫃
  const DGP = { R: '#e8a828', h: '#fbd868', r: '#a4641a', g: '#d8382a', G: '#d8382a', l: '#ff8a50', w: '#fffaf0', k: '#1a1010', p: '#8a1c16' };
  const DG = { st: '', t0: 0, from: null, cur: null }, TREE = [[74, 150], [50, 147], [30, 151], [20, 160], [32, 169], [54, 174], [78, 175], [100, 171], [116, 163]];
  const dpos = {
    lie: (i) => ({ x: 248 - i * 16, y: 171 + sin(i * 1.7) * 2.4, h: 0 }),
    run: (i, t) => { const a = t * 0.62 - i * 0.2; return { x: 178 + 84 * sin(a), y: 161 + 9 * sin(a * 2), h: 25 + 5 * sin(t * 4.4 - i * 0.95) }; },
    tree: (i, t) => ({ x: TREE[i][0], y: TREE[i][1], h: (i === 8 ? 12 : i === 0 ? 14 : 20) + 1.4 * sin(t * 2 - i) }),
  };
  let DHD = null; const BEAR = [];
  const bearer = (i) => BEAR[i] || (BEAR[i] = getCharSprite({ skin: ['#e8bc94', '#d8a478', '#e0b088'][i % 3], hair: '#241c1a', style: i % 2 ? ['topknot', 'headband'] : ['short', 'headband'], acc: '#d8382a', cloth: i % 2 ? '#e8b030' : '#f0ead8', clothS: i % 2 ? '#b88420' : '#c8c0ac', accent: '#d8382a', pants: '#a82a20' }));
  const dragonStep = (t) => {
    const st = F('dragon'); if (!st) { DG.st = ''; DG.cur = null; return null; }
    if (st !== DG.st) { DG.from = DG.cur; DG.st = st; DG.t0 = t; }
    const u = DG.from ? ease((t - DG.t0) / 1.8) : 1;
    DG.cur = Array.from({ length: 9 }, (_, i) => { const p = dpos[st](i, t), q = DG.from ? DG.from[i] : p; return { x: q.x + (p.x - q.x) * u, y: q.y + (p.y - q.y) * u, h: q.h + (p.h - q.h) * u, dx: DG.last && DG.last[i] ? 0 : 0 }; });
    // 少掌櫃拿著龍尾：站到第九節下面
    const e = ent('player'), c = DG.cur[8];
    if (e && st !== 'lie' && !(e.path && e.path.length)) { const dx = c.x - e.x; e.x = c.x; e.y = c.y; if (st === 'run' && Math.abs(dx) > 0.05) e.face = dx > 0 ? 1 : -1; e.dy = st === 'run' ? -R0(Math.abs(sin(t * 8)) * 1.4) : 0; }
    return DG.cur;
  };
  const dragonPart = (g, t, front) => {
    const C = DG.cur; if (!C) return;
    const st = DG.st, in1 = (y) => (y >= 158) === front, run = st === 'run';
    // 舉龍的人（躺在地上的時候站在旁邊乾著急）
    const ord = [0, 1, 2, 3, 4, 5, 6, 7].sort((a, b) => C[a].y - C[b].y);
    for (const i of ord) {
      const p = C[i], low = p.h < 6, y = p.y - (low ? 9 : 0); if (!(low ? !front : in1(p.y))) continue;
      const nx = C[Math.max(0, i - 1)], face = run ? (sin(t * 0.62 - i * 0.2 + 1.57) > 0 ? 1 : -1) : i < 4 ? -1 : 1, step = run && sin(t * 9 + i) > 0;
      rr(g, p.x - 5, y - 1, 10, 2, 'rgba(0,0,0,0.25)');
      const s = bearer(i), im = step ? s.walk : s.idle; g.save(); if (face < 0) { g.translate(R0(p.x) * 2, 0); g.scale(-1, 1); } g.drawImage(im, R0(p.x) - 6, R0(y) - 18 - (step ? 1 : 0)); g.restore();
      if (!low) { rr(g, p.x + face * 4, y - p.h + 2, 1, p.h - 8, '#a87840'); }
    }
    { const p = C[8], e = ent('player'); if (p.h >= 6 && in1(p.y) && e) rr(g, p.x + (e.face || 1) * 4, p.y - p.h + 2, 1, p.h - 8, '#a87840'); }
    // 龍身：從尾到頭一節一節的布
    for (let i = 7; i >= 0; i--) {
      const a = C[i + 1], b = C[i], y = (a.y + b.y) / 2; if (!in1(y)) continue;
      const D = Math.max(6, R0(Math.hypot(b.x - a.x, b.y - a.y - b.h + a.h)));
      for (let k = 0; k <= D; k++) {
        const u = k / D, x = a.x + (b.x - a.x) * u, yy = a.y - a.h + (b.y - b.h - a.y + a.h) * u + sin(u * Math.PI) * (a.h > 6 ? 3 : 0), w = i === 7 ? 3 + u * 2 : 5;
        rr(g, x, yy - w, 2, w * 2, k % 4 === 0 ? '#a4641a' : (k + i) % 4 === 2 ? '#fbd868' : '#e8a828'); rr(g, x, yy - w - 2, 2, 2, k % 3 ? '#d8382a' : '#ff8a50'); rr(g, x, yy + w - 2, 2, 2, '#fff0c8');
      }
    }
    { const p = C[8], q = C[7]; if (in1(p.y)) { const s = p.x < q.x ? -1 : 1; for (let k = 0; k < 11; k++) { const w = 3 - Math.abs(k - 4) * 0.45; if (w > 0) rr(g, p.x + s * k, p.y - p.h - w - 1 + sin(t * 6 + k * 0.5) * 1.2, 1, w * 2 + 2, k % 2 ? '#d8382a' : '#ff8a50'); } } }
    // 龍頭
    { const p = C[0], q = C[1]; if (in1(p.y) || st === 'tree' && front) { DHD = DHD || stamp(HEAD, DGP); const r = st === 'tree' ? 1 : p.x >= q.x ? 1 : -1; g.save(); g.translate(R0(p.x), R0(p.y - p.h)); if (r < 0) g.scale(-1, 1); if (st === 'tree') g.rotate(0.16 + 0.05 * sin(t * 2)); g.drawImage(DHD, -11, -24); g.restore(); } }
  };
  more('mk_gate', { back(g, t) { if (dragonStep(t)) dragonPart(g, t, false); }, front(g, t) { dragonPart(g, t, true); } });

  // ============ 六、桃花溪邊：風箏、爬上去的紙條、漂在水上的芍藥 ============
  const strip = (g, x, y, t, i) => { const w = 2 + Math.abs(sin(t * 6 + i)) * 2; rr(g, x - w / 2, y - 2, w, 5, '#fffdf4'); rr(g, x - w / 2, y, w, 1, '#c8c0b0'); };
  const kxy = (t, x, y) => [x + sin(t * 0.7 + x) * 9, y + sin(t * 0.9 + x * 2) * 5];   // 跟 kite() 裡算的一樣
  more('peach_bank', {
    back(g, t) {
      const c = since('cut', t);   // 剪斷線的風箏越飛越小
      if (c >= 0 && c < 26) for (let i = 0; i < 6; i++) { const u = (c - i * 1.5) / 9; if (u <= 0 || u >= 1) continue; const x = 60 + i * 34 + u * 150, y = 100 - u * 92 + sin(t * 3 + i) * 4, s = Math.max(1, R0(5 * (1 - u))); for (let k = -s; k <= s; k++) rr(g, x - (s - Math.abs(k)), y + k, (s - Math.abs(k)) * 2 + 1, 1, ['#e8503a', '#f0b838', '#4a9ac0'][i % 3]); for (let k = 0; k < s + 2; k++) rr(g, x + sin(t * 4 - k) * 1.4, y + s + k, 1, 1, '#d8d0c0'); }
      if (F('strips')) { const S = [[176, 34, 160, 99, t], [96, 48, 72, 99, t + 3], [236, 22, 238, 101, t + 7]]; S.forEach(([x, y, bx, by, q], i) => { const [px, py] = kxy(q, x, y); for (let k = 0; k < 2; k++) { const u = mod(t * 0.13 + k * 0.5 + i * 0.3, 1); strip(g, bx + (px - bx) * u, by + (py - by) * u + sin(u * Math.PI) * 9, t, i * 3 + k); } }); }
      const f = since('peony', t); if (f >= 0) { const x = Math.min(214, 150 + f * 9), y = 126 + sin(t * 2) * 1; rr(g, x - 2, y, 5, 3, '#e85a88'); rr(g, x - 1, y - 1, 3, 1, '#ffb0c8'); rr(g, x + 3, y + 1, 4, 1, '#4a8a4a'); }
    },
    front(g, t) {
      const e = ent('o:抱著風箏的小女孩'); if (!e || !F('nk')) return;
      const f = since('fly', t), hx = e.x + (e.face || 1) * 5, hy = e.y - 9;
      if (f < 0) {   // 抱在懷裡的燕子風箏
        rr(g, hx - 7, hy - 1, 14, 2, '#2e3440'); rr(g, hx - 8, hy - 2, 3, 2, '#2e3440'); rr(g, hx + 5, hy - 2, 3, 2, '#2e3440'); rr(g, hx - 1, hy - 3, 3, 8, '#f4f0e4'); rr(g, hx - 3, hy + 4, 2, 4, '#2e3440'); rr(g, hx + 2, hy + 4, 2, 4, '#2e3440'); rr(g, hx - 1, hy, 2, 2, '#d8402e');
        return;
      }
      const u = ease(f / 2.6), X = 214, Y = 40, x = hx + (X - hx) * u, y = hy + (Y - hy) * u;
      kite(g, t, x, y, hx, hy, 0);
      const s = since('strip', t); if (s < 0) return;
      const [px, py] = kxy(t, x, y), q = Math.min(1, s / 5.2);
      if (q < 1) strip(g, hx + (px - hx) * q, hy + (py - hy) * q + sin(q * Math.PI) * 9, t, 1);
      else { const w = s - 5.2; if (w < 5) strip(g, px + w * 34, py - w * 6 + sin(w * 5) * 6, t * 1.6, 1); }
    },
  });

  // ============ 七、乞巧棚：曬書、忽然下的雨 ============
  const BK = ['#3a5a8a', '#8a4a3a', '#4a7a5a', '#c8b078', '#6a4a7a'];
  const books = (q) => {   // 一本一本攤開、排在草蓆上
    for (const [x0, n] of [[4, 5], [238, 5]]) { for (let k = 0; k < 28; k++) rr(q, x0 - 2 - k * 0.2, 148 + k, 78 + k * 0.4, 1, k % 3 ? '#d0b67c' : '#c0a468'); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const x = x0 + 2 + i * 15 + (r % 2) * 3, y = 151 + r * 9; rr(q, x, y + 5, 11, 1, 'rgba(60,40,20,0.35)'); if ((i + r) % 3 === 0) { rr(q, x, y, 9, 5, BK[(i + r * 2) % 5]); rr(q, x, y, 9, 1, sh(BK[(i + r * 2) % 5], 0.35)); rr(q, x + 2, y + 1, 2, 3, '#f4ecd8'); } else { rr(q, x, y, 11, 5, '#f4ecd4'); rr(q, x + 5, y, 1, 5, '#b8a888'); for (let l = 0; l < 4; l++) { rr(q, x + 1 + l, y + 1, 1, 3, l % 2 ? '#f4ecd4' : '#6a6458'); rr(q, x + 7 + l - (l > 3 ? 1 : 0), y + 1, 1, 3, l % 2 ? '#f4ecd4' : '#6a6458'); } } } }
  };
  more('qiqiao', {
    back(g, t) {
      const b = F('books');
      if (b === 'out') g.drawImage(once('books', books), 0, 0);
      if (b === 'in') for (const [x, n] of [[104, 9], [212, 11], [220, 7], [97, 6]]) for (let k = 0; k < n; k++) { rr(g, x + (k % 2), 143 - k * 3, 9, 3, BK[(k + x) % 5]); rr(g, x + (k % 2), 143 - k * 3, 9, 1, sh(BK[(k + x) % 5], 0.3)); rr(g, x + 8 + (k % 2), 144 - k * 3, 1, 1, '#f4ecd8'); }
    },
    front(g, t) {
      const s = since('rain', t), e = since('dry', t), a = s < 0 ? 0 : ease(s / 1.6) * (e < 0 ? 1 : 1 - ease(e / 3)); if (a <= 0) return;
      g.globalAlpha = 0.34 * a; rr(g, 0, 0, 320, 180, '#2a3a52'); g.globalAlpha = a;
      const dry = (x, y) => x > 88 && x < 236 && y > 46;
      for (let i = 0; i < 130; i++) { const v = 230 + hs(i, 51) * 90, y = mod(hs(i, 52) * 200 + t * v, 200) - 12, x = mod(hs(i, 53) * 340 - t * 40 - y * 0.2, 340) - 10; if (dry(x, y)) continue; rr(g, x, y, 1, 7, i % 3 ? '#b8d0e4' : '#e0ecf4'); }
      for (let i = 0; i < 30; i++) { const u = mod(t * 2.4 + hs(i, 54), 1), x = hs(i + Math.floor(t * 2.4 + hs(i, 54)) * 31, 55) * 320, y = 142 + hs(i, 56) * 36; if (dry(x, 100)) continue; rr(g, x - u * 3, y, 1, 1, '#e8f4fa'); rr(g, x + u * 3, y, 1, 1, '#e8f4fa'); if (u < 0.4) rr(g, x, y - 2, 1, 2, '#e8f4fa'); }
      for (let x = 86; x < 240; x += 7) { const u = mod(t * 1.6 + hs(x, 57), 1); rr(g, x, 60 + u * 84, 1, 3, '#d0e4f0'); }   // 屋簷滴下來的水
      g.globalAlpha = 1;
    },
  });

  // ============ 八、碼頭：紙喜鵲、貨船、漂走的柚子、對岸的燈 ============
  const ROPE = [[140, 132], [214, 92]];
  const bird = (g, x, y, f, k) => { x = R0(x); y = R0(y); rr(g, x - 2, y, 5, 2, k % 5 === 0 ? '#c8402e' : '#22283a'); rr(g, x - 1, y + 1, 3, 1, '#ffffff'); rr(g, x + 3, y - 1, 1, 1, '#22283a'); rr(g, x + 4, y - 1, 1, 1, '#e8b040'); rr(g, x - 1, y - (f ? 2 : -2), 3, 2, k % 5 === 0 ? '#e8705a' : '#4a78b8'); rr(g, x - 4, y + 1, 2, 1, '#22283a'); };
  const rope = (g, t) => {
    const s = since('rope', t); if (s < 0) return;
    const n = Math.min(17, Math.floor(s * 3) + 1), low = since('low', t), sag = 7 + (low < 0 ? 0 : 9 * ease(low / 1.5)), end = Math.min(1, s / 3);
    const at = (u) => [ROPE[0][0] + (ROPE[1][0] - ROPE[0][0]) * u, ROPE[0][1] + (ROPE[1][1] - ROPE[0][1]) * u + sin(u * Math.PI) * sag + sin(t * 2 + u * 9) * 0.8];
    for (let k = 0; k <= 90 * end; k++) { const [x, y] = at(k / 90); rr(g, x, y, 1, 1, '#e8d8a8'); }
    for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.6) / 17.4); bird(g, x, y + 2, sin(t * 7 + i * 1.3) > 0, i); }
  };
  const ship = (q) => {   // 往左開的大貨船：船艙、貨、桅杆和收了一半的帆
    const W = '#7a5232', y0 = 60;
    for (let x = 4; x < 116; x++) { const u = (x - 4) / 112, top = y0 - Math.pow(Math.max(0, 0.22 - u) / 0.22, 2) * 9 - Math.pow(Math.max(0, u - 0.8) / 0.2, 2) * 10, bot = y0 + 15 - Math.pow(Math.max(0, 0.14 - u) / 0.14, 2) * 11 - Math.pow(Math.max(0, u - 0.9) / 0.1, 2) * 6; for (let y = R0(top); y < bot; y++) { const v = (y - top) / (bot - top); rr(q, x, y, 1, 1, y === R0(top) ? '#c89a68' : v < 0.2 ? '#9a6c44' : v > 0.8 ? '#3e2616' : (y - R0(top)) % 4 === 0 ? '#5e3c22' : W); } }
    rr(q, 76, 42, 30, 14, '#a87c50'); for (let x = 78; x < 106; x += 5) rr(q, x, 43, 1, 13, '#7a5636'); rr(q, 82, 46, 6, 6, '#2e1c10'); rr(q, 94, 46, 6, 6, '#f0d890'); for (let k = 0; k < 5; k++) rr(q, 73 - k * 0.4 + k * 0.8, 37 + k, 36 - k * 0, 1, k % 2 ? '#8a7040' : '#b89858');
    rr(q, 52, 2, 3, 56, '#5a3c24'); rr(q, 52, 2, 1, 56, '#8a6240'); rr(q, 34, 8, 40, 2, '#7a5636'); for (let y = 10; y < 34; y++) { const b = sin((y - 10) / 24 * Math.PI) * 2; rr(q, 36 - b, y, 36 + b, 1, (y - 10) % 6 === 5 ? '#8a5a30' : '#c8a064'); rr(q, 36 - b, y, 3, 1, '#e0c088'); } rr(q, 34, 34, 40, 2, '#7a5636');
    for (const [x, w, c] of [[24, 9, '#c8b48a'], [32, 9, '#b89c70'], [60, 9, '#c8b48a'], [66, 8, '#a88a60']]) { rr(q, x, 53, w, 7, c); rr(q, x, 53, w, 1, sh(c, 0.3)); rr(q, x + w / 2, 53, 1, 7, sh(c, -0.25)); } rr(q, 28, 47, 9, 6, '#d0bc94'); rr(q, 28, 47, 9, 1, '#ece0c0');
    rr(q, 55, 0, 9, 4, '#d8402e');
  };
  const POM = (g, x, y, s) => { x = R0(x); y = R0(y); rr(g, x - 2, y - 2, 5, 4, '#c8c040'); rr(g, x - 1, y - 3, 3, 6, '#c8c040'); rr(g, x - 1, y - 2, 2, 1, '#f0ec90'); rr(g, x + 1, y + 1, 2, 1, '#8a8a2a'); if (s) rr(g, x, y - 4, 1, 1, '#4a7a3a'); };
  more('mk_dock', {
    back(g, t) {
      // 對岸的燈：一盞一盞亮起來，慢慢地晃
      const f = since('far', t);
      if (f >= 0) {
        const n = Math.min(19, f < 5 ? 1 : 1 + Math.floor((f - 5) * 0.9));
        for (let i = 0; i < n; i++) { const x = i === 0 ? 168 : 58 + mod(i * 97, 250), y = 88 + (i % 3) * 1.4 - Math.max(0, sin(t * 1.5 + (i ? hs(i, 61) * 2 : 0))) * 5, k = i === 0 ? 1.4 : 1; glow(g, x, y, 9 * k, '#ffb050', 0.6); rr(g, x - 1, y - 1, 2, 3, '#ffdc80'); rr(g, x - 1, y - 1, 2, 1, '#fff8d8'); for (let q = 0; q < 6; q++) { g.globalAlpha = 0.45 - q * 0.06; rr(g, x - 1 + sin(t * 3 + q + i) * 1.6, 95 + q * 3, 3, 1, '#ffb860'); } g.globalAlpha = 1; }
      }
      if (since('sail', t) >= 0) rope(g, t);   // 繩子放低了：船從上面過去
      // 大貨船：從右邊（上游）開過來，停在繩子前面；吃完飯往左邊開走
      const s = since('ship', t), o = since('sail', t);
      if (s >= 0) {
        const x = o < 0 ? 330 - ease(s / 5) * 122 : 208 - Math.pow(Math.min(o, 30), 1.35) * 7, c = once('ship', ship), b = R0(sin(t * 1.3));
        if (x > -130) { g.save(); g.beginPath(); g.rect(0, 0, 222, 134); g.rect(222, 0, 100, 114); g.clip(); g.globalAlpha = 0.3; rr(g, x + 6, 118, 104, 3, '#12304a'); g.globalAlpha = 1; g.drawImage(c, R0(x), 42 + b); for (let i = 0; i < 12; i++) rr(g, x + 4 + i * 9, 116 + (i % 2), 5, 1, '#d8ecf4');
          for (let i = 0; i < 4; i++) man(g, R0(x) + [16, 42, 64, 112][i], 102 + b - (i === 3 ? 9 : 0), CLO[(i * 2 + 1) % 7], i);
          if (o >= 0) { const px = x + 106, py = 90 + b; man(g, R0(px), py + 4, '#6a5a48', 1); rr(g, px + 3, py - 8, 1, 6, '#e8c4a0'); bird(g, px + 5, py - 11, sin(t * 7) > 0, 1); }
          g.restore(); }
      }
      if (since('sail', t) < 0) rope(g, t);
      // 柚子：翻掉的船、漂走的、攔回來的、堆在岸上的
      const p = since('pom', t);
      if (p >= 0) {
        for (let k = 0; k < 9; k++) { const w = 26 - Math.pow(k - 1, 2) * 0.12; const y = 116 + k; rr(g, 196 - w + (k > 6 ? 4 : 0), y, w * 2 - (k > 6 ? 8 : 0), 1, k === 0 ? '#c09468' : k < 3 ? '#8a6040' : '#5a3a24'); } rr(g, 172, 125, 48, 1, '#d8ecf4');
        const net = since('net', t), pick = since('pick', t), left = pick < 0 ? 1 : Math.max(0.06, 1 - pick / 14);
        for (let i = 0; i < 46; i++) {
          if (hs(i, 63) > left) continue;
          const far = i % 2, bob = sin(t * 2 + i) * 0.8, u = net < 0 ? 0 : ease(net / 4), q = mod(hs(i, 62) * 58 - (net < 0 ? p * 1.2 : 0), 58);   // 一半在停著的兩條船後面，一半在船跟船中間
          let x = far ? 66 + q : 128 + q * 0.7, y = far ? 93 + hs(i, 64) * 12 : 112 + hs(i, 64) * 15;
          x += (74 + hs(i, 66) * 40 - x) * u; y += (93 + hs(i, 64) * 13 - y) * u;
          POM(g, x, y + bob, i % 3 === 0); rr(g, x - 3, y + bob + 2, 7, 1, '#bcdcea');
        }
        if (net >= 0) for (let i = 0; i < 26; i++) { const a = i / 25 * Math.PI, x = 70 - sin(a) * 9 - (1 - ease(net / 2)) * 20, y = 91 + i * 0.7; rr(g, x, y, 2, 1, i % 4 ? '#c8b888' : '#e07040'); }
        const sell = since('sell', t), full = pick < 0 ? 0 : Math.min(1, pick / 14) * (sell < 0 ? 1 : Math.max(0.28, 1 - sell / 9)), N = Math.floor(full * 45);
        for (let i = 0, r = 0, c = 0; i < N; i++) { const wid = 13 - r * 2; POM(g, 172 + r * 5 + c * 5.2, 150 - r * 4.4, false); if (++c >= wid) { c = 0; r++; if (r > 4) break; } }
      }
    },
  });

  // ============ 提著燈籠的人（中秋夜的石橋、碼頭） ============
  // Fest197.fx.lamp：hold 提著、up 一起慢慢舉高三次（從 lampT 開始）、wave 左右晃、one 只有 who 這個人在晃
  const lamps = (g, t) => {
    const m = F('lamp'); if (!m) return;
    const who = F('who'), up = since('lampT', t);
    for (const e of Stage140.S.ents) {
      if (e.gone || !e.id || e.crowd || e.litter != null || (e.look && e.look.prop197)) continue;
      const me = m !== 'one' || e.id === who; if (m === 'one' && !me && who === 'player') continue;
      const f = e.face || 1, k = e.x * 0.05, w = me && (m === 'wave' || (m === 'one' && who !== 'player')), lift = m === 'up' ? 6 + (up < 4.5 ? 12 * Math.abs(sin(up * Math.PI / 1.5)) : 0) : w ? 16 : me ? 6 : 1;
      const hx = R0(e.x) + f * 4, hy = R0(e.y) - 8, x = R0(hx + f * 3 + (w ? sin(t * 2.1 + k) * 6 : 0)), y = R0(hy - lift + sin(t * 1.7 + k) * 0.7);
      BGX.line(g, hx, hy, x, y, '#9a7448', 1); glow(g, x, y + 5, 15, '#ffb050', 0.42);
      rr(g, x - 1, y, 3, 1, '#5a3a20'); rr(g, x - 3, y + 1, 7, 7, '#d8402e'); rr(g, x - 2, y + 2, 5, 5, '#ff9a4a'); rr(g, x - 1, y + 3, 3, 3, '#fff0a8'); rr(g, x - 1, y + 8, 3, 1, '#f0c850'); rr(g, x, y + 9, 1, 2, '#d8402e');
    }
  };
  more('mk_dock', { front: lamps }); more('arch_bridge', { front: lamps });

  // ============ 九、粥棚：打翻的料、粥的顏色、滿地的豆子 ============
  more('laba_shed', {
    back(g, t) {
      if (F('spill')) {
        const c = once('spill', (q, R) => { for (let k = 0; k < 11; k++) rr(q, 186 + k * 0.5, 160 + k, 16 - k * 0.3, 1, k < 2 ? '#a8785a' : k > 8 ? '#5a3826' : '#84563c'); ell(q, 186, 165, 3, 5, '#2e1a10'); for (let i = 0; i < 110; i++) { const a = R(), x = 182 - a * 44, y = 162 + (R() - 0.5) * (6 + a * 16); rr(q, x, y, 2, 1, ['#b02820', '#e0b878', '#7a2418', '#c88a4a', '#5a7a3a'][i % 5]); } });
        g.drawImage(c, 0, 0);
      }
      const p = since('pot', t);
      if (p >= 0 || F('white')) for (const x of [204, 252]) { const u = p < 0 ? 0 : ease(p / 9), mix = (a, b, k) => R0(a + (b - a) * k), r = mix(244, 134, u), gg = mix(238, 50, u), b = mix(222, 40, u); ell(g, x, 117, 18, 2, `rgb(${r},${gg},${b})`); for (let i = 0; i < 7 + u * 9; i++) rr(g, x - 14 + hs(i, x) * 28, 116 + hs(i, 71) * 3, 2, 1, u < 0.15 ? '#ffffff' : ['#e8c088', '#5a1410', '#f4e8d0', '#c84a30'][i % 4]); }
    },
  });

  // ============ 放在地上的東西 ============
  const PROP = {
    bowl(g, x, y, t) { rr(g, x - 5, y, 10, 1, 'rgba(0,0,0,0.25)'); rr(g, x - 5, y - 5, 10, 1, '#fffaf0'); rr(g, x - 5, y - 4, 10, 2, '#e8e4da'); rr(g, x - 4, y - 2, 8, 1, '#c8c4b8'); rr(g, x - 3, y - 1, 6, 1, '#a8a498'); rr(g, x - 4, y - 5, 8, 1, '#a03a2c'); smoke(g, x, y - 6, t, { n: 7, h: 20, a: 0.42, w: 5 }); },
    bowls(g, x, y, t) { for (let i = 0; i < 7; i++) PROP.bowl(g, x + (i % 4) * 11 - 16 + (i > 3 ? 5 : 0), y + (i > 3 ? 6 : 0), t + i); },
    chess(g, x, y) {
      table(g, x - 15, y - 14, 30, 14, '#8a5a38'); rr(g, x - 11, y - 16, 22, 3, '#e4c48c'); rr(g, x - 11, y - 16, 22, 1, '#fff0c8'); rr(g, x - 11, y - 14, 22, 1, '#b08c54');
      for (const [dx, c] of [[-9, '#c03028'], [-6, '#2a2a30'], [-2, '#c03028'], [3, '#2a2a30'], [6, '#c03028'], [8, '#2a2a30']]) { rr(g, x + dx, y - 17, 2, 2, '#f4e0b0'); rr(g, x + dx, y - 17, 1, 1, c); }
    },
    feast(g, x, y, t) {
      rr(g, x - 42, y, 86, 3, 'rgba(0,0,0,0.3)'); table(g, x - 40, y - 15, 82, 16, '#7a5032');
      const D = [['#e0a050', 4], ['#6aa84a', 3], ['#f4ecd8', 3], ['#c85a3a', 4], ['#e8c868', 3], ['#a86a3a', 4], ['#d8d0f0', 3], ['#8a4a2a', 5]];
      D.forEach(([c, h], i) => { const px = x - 36 + i * 9.6; plate(g, px, y - 15, 8); rr(g, px + 1, y - 15 - h, 6, h, c); rr(g, px + 2, y - 15 - h, 3, 1, sh(c, 0.35)); }); smoke(g, x - 18, y - 20, t, { n: 6, h: 16, a: 0.24 }); smoke(g, x + 16, y - 20, t + 2, { n: 6, h: 16, a: 0.24 });
    },
    load(g, x, y) { for (const d of [-15, 15]) { rr(g, x + d - 8, y, 17, 2, 'rgba(0,0,0,0.28)'); basket(g, x + d - 7, y, 15, 12, '#b08848'); for (let k = 0; k < 4; k++) { rr(g, x + d - 6 + k * 3.4, y - 14, 3, 3, k % 2 ? '#f4ead0' : '#e8c878'); } BGX.line(g, x + d - 6, y - 12, x + d, y - 22, '#8a7048', 1); BGX.line(g, x + d + 7, y - 12, x + d, y - 22, '#8a7048', 1); } rr(g, x - 20, y - 3, 42, 2, '#a87c48'); rr(g, x - 20, y - 3, 42, 1, '#d0a468'); },
    empty(g, x, y) { for (const d of [-13, 13]) { rr(g, x + d - 8, y, 17, 2, 'rgba(0,0,0,0.28)'); basket(g, x + d - 7, y, 15, 12, '#b08848'); rr(g, x + d - 6, y - 12, 13, 1, '#4a3418'); } },
    vat(g, x, y) { rr(g, x - 10, y, 21, 2, 'rgba(60,80,110,0.35)'); for (let k = 0; k < 16; k++) { const w = 7 + sin(k / 15 * Math.PI) * 3; rr(g, x - w, y - 16 + k, w * 2, 1, '#8a5a40'); rr(g, x - w, y - 16 + k, 2, 1, '#b8826a'); rr(g, x + w - 2, y - 16 + k, 2, 1, '#5a3424'); } ell(g, x, y - 16, 7, 1, '#2e1a10'); rr(g, x - 5, y - 12, 10, 7, '#c03828'); rr(g, x - 5, y - 12, 10, 1, '#e87060'); for (const dx of [-3, 0, 3]) rr(g, x + dx - 1, y - 10, 2, 3, '#f4d890'); },
    umb(g, x, y) { for (let k = 0; k < 9; k++) { const w = R0(Math.sqrt(1 - Math.pow(1 - k / 9, 2)) * 17); rr(g, x - w, y - 40 + k, w * 2, 1, k < 2 ? '#f0b060' : k % 3 === 2 ? '#a84a20' : '#d8743a'); } for (let i = -12; i <= 12; i += 6) rr(g, x + i, y - 34, 1, 3, '#8a3a18'); rr(g, x, y - 42, 1, 3, '#5a3a20'); BGX.line(g, x, y - 31, x + 3, y - 3, '#7a5636', 1); for (let i = 0; i < 9; i++) rr(g, x - 12 + i * 3, y - 40 + Math.abs(i - 4) * 0.8, 3, 1, '#ffffff'); },
  };
  Village141.kit197 = { F, since, ent, ease, more, once, PROP };   // 後面的 v198qixibg 也用
  for (const k in PROP) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  Village141.PROP197 = PROP;   // 後面的 v198bg 加新東西用
  Village141.PROP = PROP;   // 後面的 v198bg 往裡面加
  Village141.prop197 = (g, e) => { const f = PROP[e.look.prop197] || (Village141.props198 || {})[e.look.prop197]; if (f) { if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha); f(g, R0(e.x), R0(e.y), performance.now() / 1000, e); } return true; };
  // 挑在肩上的兩筐花糕（跟著少掌櫃走）
  more('glade', {
    front(g, t) {
      const e = ent('player'); if (!e || !F('carry')) return;
      const n = F('carry'), b = e.moving ? R0(sin(t * 9)) : 0, x = R0(e.x), y = R0(e.y) - 12;
      for (let i = -20; i <= 20; i++) rr(g, x + i, y + (Math.abs(i) > 12 ? 1 : 0) + (Math.abs(i) > 18 ? 1 : 0) - 1, 1, 2, '#c89a5c');
      for (const d of [-18, 18]) { BGX.line(g, x + d, y + 1, x + d - 6, y + 6 + b, '#8a7048', 1); BGX.line(g, x + d, y + 1, x + d + 6, y + 6 + b, '#8a7048', 1); basket(g, x + d - 7, y + 14 + b, 15, 9, '#b08848'); if (n !== 'empty') for (let k = 0; k < 4; k++) rr(g, x + d - 6 + k * 3.4, y + 3 + b, 3, 3, k % 2 ? '#f4ead0' : '#e8c878'); }
    },
  });

  // ---------- 登記 ----------
  for (const [id, name, fn] of [['alley_end', '巷尾的小屋', alleyEnd], ['osm_yard', '桂花老院子', osmYard], ['bell_fog', '青崖觀的鐘亭', bellFog], ['muddy_creek', '桃花溪上游', muddy], ['dragon_shed', '造龍舟的船棚', shed]]) { Village141.paint(id, name, fn); Stage140.MAP[id] = 1; }
  const S = Stage140.SPOT, at = (o) => Object.assign({}, S.glade, { door: { x: -16, y: 160 } }, o);
  S.alley_end = at({ door: { x: 158, y: 146 } });
  S.osm_yard = at({ tree: { x: 206, y: 150 }, house: { x: 84, y: 140 } });
  S.bell_fog = at({ bell: { x: 160, y: 146 }, steps: { x: 70, y: 168 } });
  S.muddy_creek = at({ bank: { x: 150, y: 154 } });
  S.dragon_shed = at({ head: { x: 256, y: 154 }, door: { x: -16, y: 160 } });
})();

// ===== [v198bg] 全劇情精查以後補的場景 =====
// 用途：劇情演到、原本沒有畫面的地方。畫法跟上面 v196festbg、v197festbg 一樣（Village141.kit196 的工具、Village141.paint 登記、Stage140.SPOT 站位）
// ---------- 主線、最終劇情、年底結局 ----------
// 主線（雲來舊事、仙魔之約、天門、最終主線）用到的東西：天上的金色裂痕、發亮的匾額、梯子、帖子、更漏、除夕的長桌
//   一樣用 ['put'／'show'／'fade', 'p:g1rift', 位置] 放上場、收走。天上和匾額上的畫在固定的地方（跟著客棧等級），位置只用來排前後：y 寫小一點就在人後面
(function () {
  const { rr, sh, ell, hs, mod, plate, smoke, glow } = Village141.kit196, sin = Math.sin, R0 = Math.round;
  const ease = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
  const age = (e, t) => t - (e.g1t ?? (e.g1t = t));   // 放上場以後過了幾秒
  const lv = () => Math.max(1, Math.min(6, (G && G.innLevel) || 1));
  const plaqueY = () => 134 - [0, 24, 26, 28, 28, 30, 30][lv()] - (lv() >= 4 ? 13 : 12) - 2 + 6;   // 門前匾額的中間（跟 art-05 門面規格的門高對齊）
  // 天上的裂痕：len 多長、w 中間多寬（0 是一條細線）、day 白天看的樣子
  const JAG = [0, 2, 1, 4, 2, -1, 1, -2, 0, -3, -1, -4, -2, 0, -3, 1];
  const jag = (u) => { const q = u * (JAG.length - 1), i = Math.floor(q), f = q - i; return JAG[i] + ((JAG[i + 1] ?? JAG[i]) - JAG[i]) * f; };
  const rift = (g, x, y, t, len, w, day) => {
    const a0 = g.globalAlpha, n = R0(len), seg = 6;
    g.save(); try {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i <= seg; i++) { const u = i / seg, r = (w > 1 ? 15 + w * 2 : 9) * (0.45 + 0.55 * sin(u * Math.PI)); g.globalAlpha = a0; glow(g, x + (u - 0.5) * len, y + jag(u), r, '#ffc850', (day ? 0.16 : w > 1 ? 0.34 : 0.22) * a0 * (0.85 + 0.15 * sin(t * 2 + i))); }
    } finally { g.restore(); }
    for (let i = 0; i <= n; i++) {
      const u = i / Math.max(1, n), cy = y + jag(u), h = w * Math.pow(sin(u * Math.PI), 0.7) * (0.82 + 0.18 * sin(i * 1.7)), px = x - len / 2 + i;
      g.globalAlpha = a0 * (w > 0 ? 1 : 0.72 + 0.28 * sin(t * 2.4 + i * 0.5));
      if (h < 1) { rr(g, px, cy, 1, 1, i % 5 === 2 ? '#fff8dc' : '#ffdc7c'); continue; }
      rr(g, px, cy - h / 2 - 1, 1, h + 2, '#d89a30'); rr(g, px, cy - h / 2, 1, h, '#ffdf80');
      if (h > 2.4) rr(g, px, cy - h / 2 + 1, 1, h - 2, '#fffbe6');
    }
    g.globalAlpha = a0;
    // 往旁邊裂開的小口子
    if (len > 50) for (const [u, dx, dy] of [[0.22, -1, 1], [0.38, 1, -1], [0.63, -1, -1], [0.8, 1, 1]]) { const m = 5 + w * 0.3; for (let k = 0; k < m; k++) rr(g, x + (u - 0.5) * len + dx * k, y + jag(u) + dy * (k * 0.9 + w / 2), 1, 1, k < m / 2 ? '#ffe49a' : '#d8a448'); }
    // 口子裡飄出來的光點
    if (w > 1) for (let i = 0; i < 16; i++) { const q = mod(hs(i, 91) + t * (0.12 + hs(i, 92) * 0.1), 1); g.globalAlpha = a0 * sin(q * Math.PI) * 0.9; rr(g, x + (hs(i, 93) - 0.5) * len * 0.9 + sin(t + i) * 2, y + 3 + q * 26, 1, 1, i % 3 ? '#ffe49a' : '#ffffff'); }
    g.globalAlpha = a0;
  };
  const skyY = () => (lv() === 6 ? 8 : 12);
  const P = {
    // 五月：一條細線；五月後半句：又變長了一點；臘月初八：整個打開；合起來
    g1rift(g, x, y, t, e) { rift(g, 160, skyY(), t, 40, 0); },
    g1rift2(g, x, y, t, e) { rift(g, 160, skyY(), t, 40 + 24 * ease(age(e, t) / 2.2), 0); },
    g1gate(g, x, y, t, e) { const u = ease(age(e, t) / 1.8); rift(g, 160, skyY(), t, 60 + 72 * u, 1 + 7 * u); },
    g1open(g, x, y, t) { rift(g, 160, skyY(), t, 132, 8); },   // 已經打開了（換過場景以後放回來）
    g1shut(g, x, y, t, e) { const u = 1 - ease(age(e, t) / 2.6); if (u > 0.01) rift(g, 160, skyY(), t, 132 * (0.3 + 0.7 * u), 8 * u); },
    // 大堂窗外看到的那一道（九月，白天）
    g1winrift(g, x, y, t) { for (let i = 0; i < 20; i++) { const u = i / 19, w = sin(u * Math.PI) * 1.5; rr(g, 98 + i, 4 + u * u * 5 - w / 2, 1, 1 + w, i % 4 === 1 ? '#fffbe6' : '#ffd86a'); } glow(g, 108, 6, 10, '#ffd060', 0.25); },
    // 門楣上的匾額：字自己發光（從第一個字亮到最後一個字）
    g1lit(g, x, y, t, e) { e.g1t = t - 99; P.g1ward(g, x, y, t, e); },   // 已經亮著的
    g1ward(g, x, y, t, e) {
      const a0 = g.globalAlpha, Y = plaqueY(), u = ease(age(e, t) / 2.6), p = 0.86 + 0.14 * sin(t * 1.8), w = R0(46 * u);
      glow(g, 160, Y, 46, '#ffb44c', 0.5 * a0 * u * p); glow(g, 160, Y + 26, 34, '#ff9c3c', 0.2 * a0 * u * p);
      g.save(); try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * 0.42 * p; rr(g, 137, Y - 5, w, 10, '#ffa030'); g.globalAlpha = a0 * 0.3; if (u < 1) rr(g, 137 + w - 4, Y - 6, 5, 12, '#fff0b0'); } finally { g.restore(); }
      for (let i = 0; i < 9; i++) { const q = mod(hs(i, 95) + t * 0.16, 1); g.globalAlpha = a0 * u * sin(q * Math.PI) * 0.9; rr(g, 138 + hs(i, 96) * 44, Y + 6 - q * 18, 1, 1, i % 2 ? '#ffd080' : '#fff4d0'); } g.globalAlpha = a0;
    },
    // 匾額的光漫過門檻，鋪在門前的地上
    g1spill(g, x, y, t, e) { const a0 = g.globalAlpha, u = ease(age(e, t) / 3.4); for (let k = 5; k > 0; k--) { g.globalAlpha = a0 * 0.085; ell(g, 160, 150, R0((40 + k * 22) * u) + 1, R0((5 + k * 4) * u) + 1, k % 2 ? '#ffb850' : '#ffd890'); } g.globalAlpha = a0; for (let i = 0; i < 22; i++) { const q = mod(hs(i, 97) + t * 0.22, 1); g.globalAlpha = a0 * u * sin(q * Math.PI) * 0.8; rr(g, 160 + (hs(i, 98) - 0.5) * 240 * u, 158 - q * 14 + hs(i, 99) * 10, 1, 1, '#ffe8a8'); } g.globalAlpha = a0; },
    // 靠在門楣上的梯子
    g1ladder(g) { const T = plaqueY() + 5; for (let y = T; y < 146; y++) { const k = (y - T) / (146 - T), L = 170 + k * 5; rr(g, L, y, 2, 1, '#a87a48'); rr(g, L + 1, y, 1, 1, '#7a5430'); rr(g, L + 9, y, 2, 1, '#a87a48'); rr(g, L + 10, y, 1, 1, '#7a5430'); if ((y - T) % 6 === 3) { rr(g, L + 2, y, 7, 1, '#c89a60'); rr(g, L + 2, y + 1, 7, 1, '#6a4626'); } } rr(g, 173, 146, 15, 2, 'rgba(0,0,0,0.28)'); },
    // 掀開匾額掉下來的灰
    g1dust(g, x, y, t, e) { const s = age(e, t), Y = plaqueY() + 4; for (let i = 0; i < 40; i++) { const v = s * (0.5 + hs(i, 81) * 0.6) - hs(i, 82) * 0.5; if (v <= 0 || v > 2) continue; g.globalAlpha = 0.75 * (1 - v / 2); rr(g, 154 + hs(i, 83) * 34 + sin(t * 3 + i) * 2, Y + v * 18, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#c8bca4' : '#9a8e78'); } g.globalAlpha = 1; },
    // 櫃檯上的東西（位置寫櫃檯面）：兩張帖子、奇物、更漏、輿圖、青銅鑰匙
    g1cards(g, x, y, t) { for (const [dx, c, c2, b] of [[-9, '#fffdf6', '#c8c4b8', '#8a98b8'], [3, '#d8382a', '#8a1c16', '#f0c850']]) { rr(g, x + dx, y - 5, 8, 6, c2); rr(g, x + dx, y - 6, 8, 6, c); rr(g, x + dx + 3, y - 5, 2, 4, b); } },
    g1relic(g, x, y, t) { glow(g, x, y - 4, 20, '#8ad8ff', 0.42 + 0.14 * sin(t * 2)); ell(g, x, y - 4, 3, 3, '#4a7a9a'); rr(g, x - 1, y - 7, 2, 3, '#d8f4ff'); rr(g, x - 3, y - 1, 6, 1, '#2a4a6a'); for (let i = 0; i < 6; i++) { const q = mod(hs(i, 71) + t * 0.3, 1); g.globalAlpha = sin(q * Math.PI) * 0.8; rr(g, x - 8 + hs(i, 72) * 16, y - 4 - q * 14, 1, 1, '#c8f0ff'); } g.globalAlpha = 1; },
    g1clep(g, x, y, t) { rr(g, x - 5, y - 13, 11, 8, '#a8743a'); rr(g, x - 5, y - 13, 11, 1, '#f0c878'); rr(g, x - 5, y - 12, 2, 6, '#d09a54'); rr(g, x + 4, y - 12, 2, 6, '#704820'); rr(g, x - 6, y - 14, 13, 1, '#c88c48'); rr(g, x, y - 20, 1, 6, '#e8d8a8'); rr(g, x - 1, y - 21, 3, 1, '#f0c878'); rr(g, x - 4, y - 5, 2, 3, '#704820'); rr(g, x + 3, y - 5, 2, 3, '#704820'); rr(g, x - 4, y - 2, 9, 3, '#8a5a2c'); rr(g, x - 3, y - 2, 7, 1, '#9ad8f0'); const q = mod(t, 1.6); if (q < 0.4) rr(g, x, y - 5 + q * 8, 1, 2, '#c8f0ff'); else if (q < 0.7) rr(g, x - 1, y - 3, 3, 1, '#ffffff'); },
    g1map(g, x, y) { rr(g, x - 12, y - 6, 25, 9, '#8a6a40'); rr(g, x - 11, y - 7, 23, 9, '#f0e2bc'); rr(g, x - 12, y - 8, 2, 11, '#c8a060'); rr(g, x + 11, y - 8, 2, 11, '#c8a060'); for (let i = 0; i < 18; i++) rr(g, x - 9 + i, y - 3 + R0(sin(i * 0.7) * 2), 1, 1, '#a04a30'); rr(g, x - 7, y - 6, 4, 2, '#7a9a6a'); rr(g, x + 3, y - 5, 5, 2, '#6a8ab0'); rr(g, x + 5, y - 1, 1, 1, '#d8382a'); },
    // 門檻上的茶葉罐和布老虎
    g1gifts(g, x, y) { rr(g, x - 13, y, 27, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 11, y - 8, 8, 8, '#e8e4d8'); rr(g, x - 11, y - 8, 2, 8, '#ffffff'); rr(g, x - 5, y - 8, 2, 8, '#b8b0a0'); rr(g, x - 10, y - 10, 6, 2, '#6a8a5a'); rr(g, x - 9, y - 6, 4, 3, '#6a8a5a'); rr(g, x + 2, y - 6, 9, 5, '#f0a030'); rr(g, x + 9, y - 9, 6, 6, '#ffb848'); rr(g, x + 9, y - 10, 2, 1, '#d8382a'); rr(g, x + 13, y - 10, 2, 1, '#d8382a'); rr(g, x + 10, y - 7, 1, 1, '#1a1010'); rr(g, x + 13, y - 7, 1, 1, '#1a1010'); rr(g, x + 11, y - 5, 2, 1, '#fffaf0'); for (const k of [3, 5, 7]) rr(g, x + k, y - 6, 1, 3, '#7a4010'); rr(g, x + 3, y - 1, 2, 1, '#c87820'); rr(g, x + 8, y - 1, 2, 1, '#c87820'); rr(g, x, y - 8, 2, 3, '#f0a030'); },
    // 殷照夜弟弟的布老虎（放在櫃檯上）
    g1tiger(g, x, y) { rr(g, x - 7, y, 16, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 6, y - 6, 9, 5, '#e09838'); rr(g, x - 6, y - 6, 9, 1, '#f8c060'); rr(g, x + 1, y - 9, 6, 6, '#f0ac44'); rr(g, x + 1, y - 10, 2, 1, '#c83028'); rr(g, x + 5, y - 10, 2, 1, '#c83028'); rr(g, x + 2, y - 7, 1, 1, '#1a1010'); rr(g, x + 5, y - 7, 1, 1, '#1a1010'); rr(g, x + 3, y - 5, 2, 1, '#fff4e0'); for (const k of [-4, -2, 0]) rr(g, x + k, y - 6, 1, 3, '#7a4010'); rr(g, x - 5, y - 1, 2, 1, '#b87020'); rr(g, x, y - 1, 2, 1, '#b87020'); rr(g, x - 8, y - 8, 2, 3, '#e09838'); },
    // 窗台上的白鴿
    g1dove(g, x, y, t) { const b = mod(t, 2.6) < 0.3 ? 1 : 0; rr(g, x - 3, y - 4, 7, 4, '#ffffff'); rr(g, x - 6, y - 3, 3, 2, '#dce4f0'); rr(g, x + 2, y - 7 + b, 4, 4, '#ffffff'); rr(g, x + 6, y - 5 + b, 1, 1, '#f0a040'); rr(g, x + 4, y - 6 + b, 1, 1, '#1a1010'); rr(g, x - 2, y - 3, 5, 2, '#dce4f0'); rr(g, x - 1, y, 1, 1, '#e07040'); rr(g, x + 1, y, 1, 1, '#e07040'); rr(g, x + 1, y - 1, 3, 2, '#f4e0b0'); },
    // 桌上、門邊的一盞燈（海若的）
    g1lamp(g, x, y, t) { const f = 0.9 + 0.1 * sin(t * 6); glow(g, x, y - 5, 26, '#ffb45c', 0.5 * f); rr(g, x - 3, y - 9, 7, 8, '#7a5a30'); rr(g, x - 2, y - 8, 5, 6, '#ffdc8a'); rr(g, x - 1, y - 7, 3, 4, '#fff8d8'); rr(g, x - 4, y - 10, 9, 1, '#4a3418'); rr(g, x - 4, y - 1, 9, 1, '#4a3418'); rr(g, x, y - 13, 1, 3, '#4a3418'); },
    // 桌上的兩碗麵：一碗平常的、一碗缺了口的舊碗
    g1noodle(g, x, y, t) { const one = (X, o) => { rr(g, X - 5, y - 5, 10, 1, o ? '#d8ccb0' : '#fffaf0'); rr(g, X - 5, y - 4, 10, 2, o ? '#b8a888' : '#e8e4da'); rr(g, X - 4, y - 2, 8, 1, o ? '#8a7a5c' : '#b8b4a8'); rr(g, X - 4, y - 5, 8, 1, '#f4dc98'); rr(g, X - 2, y - 6, 3, 1, '#ffeeb8'); if (o) rr(g, X + 3, y - 5, 2, 2, '#4a2a20'); smoke(g, X, y - 7, t + X, { n: 7, h: 20, a: 0.42, w: 5 }); }; one(x - 8, false); one(x + 8, true); },
    // v220：桌上只有一碗麵；一只酒壺、兩只酒杯（九娘的兩場，ui-06）
    g1noodle1(g, x, y, t) { rr(g, x - 5, y - 5, 10, 1, '#fffaf0'); rr(g, x - 5, y - 4, 10, 2, '#e8e4da'); rr(g, x - 4, y - 2, 8, 1, '#b8b4a8'); rr(g, x - 4, y - 5, 8, 1, '#f4dc98'); rr(g, x - 2, y - 6, 3, 1, '#ffeeb8'); smoke(g, x, y - 7, t, { n: 7, h: 20, a: 0.42, w: 5 }); },
    g1wine2(g, x, y) { rr(g, x - 3, y - 6, 6, 5, '#7a4a30'); rr(g, x - 3, y - 6, 1, 4, '#a87048'); rr(g, x - 2, y - 1, 4, 1, '#4a2a1a'); rr(g, x - 2, y - 8, 4, 2, '#5a3424'); rr(g, x - 1, y - 10, 2, 2, '#c03028'); rr(g, x + 3, y - 5, 2, 1, '#5a3424'); for (const q of [-9, 7]) { rr(g, x + q, y - 4, 4, 3, '#e8e4da'); rr(g, x + q, y - 4, 4, 1, '#f0d890'); rr(g, x + q + 1, y - 1, 2, 1, '#b8b4a8'); } },
    // 除夕：幾張桌子併成的長桌
    g1long(g, x, y, t) {
      rr(g, x - 66, y, 134, 4, 'rgba(0,0,0,0.32)'); rr(g, x - 64, y - 14, 128, 9, '#8a5a38'); rr(g, x - 64, y - 14, 128, 1, '#b8845a'); rr(g, x - 64, y - 5, 128, 4, '#5e3a22'); for (const d of [-62, -22, 18, 58]) rr(g, x + d, y - 1, 4, 4, '#4a2c18');
      rr(g, x - 58, y - 13, 116, 6, '#c8382a'); rr(g, x - 58, y - 13, 116, 1, '#f0705a'); rr(g, x - 58, y - 8, 116, 1, '#8a1c16');
      const D = [['#e0a050', 4], ['#6aa84a', 3], ['#f4ecd8', 3], ['#c85a3a', 5], ['#e8c868', 3], ['#a86a3a', 4], ['#d8d0f0', 3], ['#8a4a2a', 5], ['#7ab860', 3], ['#f0b850', 4], ['#d87050', 3]];
      D.forEach(([c, h], i) => { const px = x - 56 + i * 10.3; plate(g, px, y - 10, 8); rr(g, px + 1, y - 10 - h, 6, h, c); rr(g, px + 2, y - 10 - h, 3, 1, sh(c, 0.35)); });
      for (const d of [-40, 0, 38]) smoke(g, x + d, y - 16, t + d, { n: 6, h: 18, a: 0.26 });
    },
    // 吃完以後疊起來的碗盤
    g1stack(g, x, y) { for (const [d, n] of [[-6, 6], [6, 9]]) { for (let k = 0; k < n; k++) { rr(g, x + d - 5, y - 2 - k * 2, 10, 1, '#fffaf0'); rr(g, x + d - 4, y - 1 - k * 2, 8, 1, '#a8a498'); } } },
    // 灶上滾著的鍋
    g1pot(g, x, y, t) { rr(g, x - 6, y - 4, 13, 4, '#3a3a42'); rr(g, x - 7, y - 5, 15, 1, '#6a6a76'); rr(g, x - 5, y - 5, 11, 1, '#f0e8d0'); for (let i = 0; i < 3; i++) rr(g, x - 4 + hs(i, R0(t * 5)) * 9, y - 6, 2, 1, '#ffffff'); smoke(g, x, y - 7, t, { n: 10, h: 26, a: 0.5, w: 7 }); },
    g1stackT(g, x, y) { P.g1stack(g, x, y - 13); },   // 疊在長桌上
    // 食仙的湯勺，放在一只空碗裡（桌上）
    g1spoon(g, x, y, t) { rr(g, x - 6, y - 5, 12, 1, '#fffaf0'); rr(g, x - 6, y - 4, 12, 2, '#e4e0d4'); rr(g, x - 5, y - 2, 10, 1, '#b8b4a8'); for (let k = 0; k < 9; k++) rr(g, x + 1 + k * 0.8, y - 6 - k, 2, 1, k < 2 ? '#c89a40' : '#ffe08a'); glow(g, x + 4, y - 8, 12, '#ffe49a', 0.3 + 0.12 * sin(t * 2.4)); },
    // 山腰上的那道縫：放上場以後慢慢合起來
    g1crack(g, x, y, t, e) {
      const u = 1 - ease((age(e, t) - 1.2) / 7); if (u < 0.03) return; const H = 46;
      glow(g, x, y - 24, 30, '#ffd890', 0.4 * u);
      for (let k = 0; k < H; k++) { const v = k / H, w = sin(v * Math.PI) * 7 * u, c = x + jag(v) * 1.2; if (w < 0.4) { rr(g, c, y - k, 1, 1, '#3a2c20'); continue; } rr(g, c - w - 1, y - k, w * 2 + 2, 1, '#2a1e18'); rr(g, c - w, y - k, w * 2, 1, '#f0c870'); if (w > 2) rr(g, c - w + 2, y - k, w * 2 - 4, 1, '#fff2c8'); }
    },
    // 時間倒著走：雪從地上往天上飄，桃花一朵一朵飄回枝頭
    g1upsnow(g, x, y, t) { const a0 = g.globalAlpha; for (let i = 0; i < 90; i++) { const q = mod(hs(i, 71) - t * (0.06 + hs(i, 72) * 0.05) * -1, 1), px = mod(hs(i, 73) * 330 + sin(t * 0.7 + i) * 7, 320), py = 180 - q * 190; g.globalAlpha = a0 * (0.5 + hs(i, 74) * 0.5) * Math.min(1, q * 8, (1 - q) * 6); rr(g, px, py, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? '#ffb8cc' : '#ffffff'); } g.globalAlpha = a0; },
    // 後院的菜長到膝蓋（兩塊田各兩排）
    g1veg(g, x, y, t) { for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const px = (i < 7 ? 109 : 175) + (i % 7) * 8, py = y - 21 + r * 18, w = R0(sin(t * 1.3 + i * 0.7 + r) * 0.8), c = ['#3f8a4a', '#56a456', '#7cc468'][R0(hs(i, r + 31) * 2)]; rr(g, px - 3, py, 7, 1, 'rgba(0,0,0,0.3)'); rr(g, px, py - 9, 2, 9, '#cfe4b4'); for (const [dx, h] of [[-4, 8], [-2, 12], [1, 13], [3, 9]]) { rr(g, px + dx + w, py - h, 3, h - 3, c); rr(g, px + dx + w, py - h, 1, h - 4, sh(c, 0.3)); } } },
    // 叔父帶回來的那只缺了口的舊碗、桌子右邊的燈、灶上的一縷煙、拍在櫃檯上的告示
    g1bowl(g, x, y) { rr(g, x - 9, y + 1, 18, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 10, y - 1, 20, 2, '#7a5a3a'); rr(g, x - 6, y - 6, 12, 1, '#d8ccb0'); rr(g, x + 2, y - 6, 2, 1, '#6a5a40'); rr(g, x - 6, y - 5, 12, 2, '#b8a888'); rr(g, x - 5, y - 3, 10, 2, '#8a7a5c'); },
    // v235：老伯擺的五雙筷子；分三次蒸的花糕（一層米粉一層棗泥）
    g1five(g, x, y) { for (let i = 0; i < 5; i++) { const X = x - 11 + i * 5; rr(g, X, y - 5, 1, 6, '#b8783c'); rr(g, X + 2, y - 5, 1, 6, '#9a6030'); rr(g, X, y - 5, 1, 1, '#e8b878'); rr(g, X + 2, y - 5, 1, 1, '#d09858'); } },
    g1cake(g, x, y, t) { rr(g, x - 11, y + 1, 23, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 11, y - 1, 23, 1, '#fffaf0'); rr(g, x - 9, y, 19, 1, '#b8b0a0'); for (const d of [-9, -2, 5]) { rr(g, x + d, y - 8, 6, 2, '#fff6e2'); rr(g, x + d, y - 6, 6, 1, '#8a3a24'); rr(g, x + d, y - 5, 6, 2, '#f6e6c4'); rr(g, x + d, y - 3, 6, 1, '#8a3a24'); rr(g, x + d, y - 2, 6, 1, '#e8d2a4'); rr(g, x + d + 2, y - 9, 2, 1, '#c8302a'); } smoke(g, x, y - 9, t, { n: 7, h: 18, a: 0.36, w: 7 }); },
    g1lampR(g, x, y, t) { P.g1lamp(g, x + 7, y, t); },
    g1smoke(g, x, y, t) { smoke(g, x, y - 6, t, { n: 12, h: 46, a: 0.4 }); glow(g, x, y - 2, 14, '#ff9a3c', 0.35 + 0.1 * sin(t * 7)); },
    g1notice(g, x, y) { rr(g, x - 7, y - 6, 15, 8, '#8a7a5c'); rr(g, x - 7, y - 7, 15, 8, '#f0e6cc'); for (let i = 0; i < 3; i++) rr(g, x - 5, y - 5 + i * 2, 8 - i, 1, '#3a3028'); rr(g, x + 4, y - 3, 3, 3, '#c83028'); },
    // 一圈一圈散開的聲音（銅鈴、匾額、更漏）
    // 年底接著播的成就、夥伴結局：鏡中客的古鏡、御賜的匾額（蓋著紅綢／揭開）、北斗（第七顆空著）、一疊錢箱、祕境帶回來的東西、茶樹、小桃樹、掛在門上的畫戟
    g1mirror(g, x, y, t) { const k = 0.5 + 0.5 * sin(t * 1.6); glow(g, x, y - 18, 20, '#bcd8f8', 0.22 + 0.12 * k); rr(g, x - 8, y, 17, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 6, y - 3, 13, 3, '#5a3a20'); rr(g, x - 1, y - 6, 3, 4, '#7a5230'); ell(g, x, y - 18, 10, 13, '#5e4220'); ell(g, x, y - 18, 9, 12, '#a07838'); ell(g, x, y - 18, 7, 10, '#5a6e86'); ell(g, x, y - 18, 6, 9, '#a8c4dc'); for (let i = 0; i < 8; i++) rr(g, x - 4 + i * 0.8, y - 15 - i * 1.2, 2, 1, '#e8f4ff'); rr(g, x - 1, y - 32, 3, 2, '#e0b860'); },
    g1gold0(g, x, y) { rr(g, x - 17, y + 1, 35, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 17, y - 15, 35, 14, '#8a1c16'); rr(g, x - 17, y - 15, 35, 11, '#c8302a'); rr(g, x - 17, y - 15, 35, 1, '#f0705a'); for (const d of [-12, -4, 5, 12]) rr(g, x + d, y - 13, 1, 11, '#a0241e'); rr(g, x - 3, y - 13, 7, 6, '#e8403a'); rr(g, x - 1, y - 11, 3, 2, '#8a1c16'); },
    g1gold1(g, x, y, t) {
      glow(g, x, y - 8, 28, '#ffd870', 0.34 + 0.1 * sin(t * 2.4)); rr(g, x - 17, y + 1, 35, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 18, y - 16, 37, 15, '#7a5414'); rr(g, x - 17, y - 15, 35, 13, '#e0b040'); rr(g, x - 17, y - 15, 35, 1, '#fff0b0'); rr(g, x - 15, y - 13, 31, 9, '#5a1a18');
      const W = ['11111/00100/11111/00100/01010/10001', '11111/00100/00110/00101/00100/00100', '00000/00000/11111/00000/00000/00000', '01011/11001/01111/01001/01011/01111'];   // 天下一味
      W.forEach((m, i) => m.split('/').forEach((row, r) => { for (let c = 0; c < 5; c++) if (row[c] === '1') rr(g, x - 14 + i * 7.5 + c, y - 12 + r, 1, 1, '#ffe08a'); }));
    },
    g1dipper(g, x, y, t) {   // 斗柄末端的第七顆是空的
      const st = [[-26, 6], [-24, 16], [-9, 18], [-6, 8], [7, 4], [17, 0]];
      for (let i = 0; i < 5; i++) for (let k = 1; k < 7; k++) { const u = k / 7; g.globalAlpha = 0.16; rr(g, x + st[i][0] + (st[i + 1][0] - st[i][0]) * u, y + st[i][1] + (st[i + 1][1] - st[i][1]) * u, 1, 1, '#cfe0ff'); }
      st.forEach(([dx, dy], i) => { const k = 0.6 + 0.4 * sin(t * 2.6 + i * 1.3); g.globalAlpha = 1; glow(g, x + dx, y + dy, 7, '#cfe0ff', 0.35 * k); g.globalAlpha = 0.6 + 0.4 * k; rr(g, x + dx, y + dy, 2, 2, '#ffffff'); if (k > 0.8) { rr(g, x + dx - 1, y + dy, 4, 1, '#dce8ff'); rr(g, x + dx, y + dy - 1, 1, 4, '#dce8ff'); } }); g.globalAlpha = 1;
    },
    g1chest(g, x, y) { const box = (X, Y, o) => { rr(g, X - 8, Y - 9, 17, 9, '#3a2214'); rr(g, X - 7, Y - 8, 15, 7, '#8a5230'); rr(g, X - 7, Y - 8, 15, 2, '#a86a40'); rr(g, X - 5, Y - 8, 1, 7, '#c8983a'); rr(g, X + 5, Y - 8, 1, 7, '#c8983a'); rr(g, X - 1, Y - 6, 3, 3, '#f0c850'); if (o) { rr(g, X - 6, Y - 11, 13, 3, '#f0c040'); for (let i = 0; i < 6; i++) rr(g, X - 5 + i * 2, Y - 12 + (i % 2), 2, 1, i % 2 ? '#fff0a0' : '#ffd860'); } };
      rr(g, x - 20, y, 42, 1, 'rgba(0,0,0,0.3)'); box(x - 10, y); box(x + 9, y); box(x - 10, y - 9); box(x + 9, y - 9); box(x, y - 18); box(x - 1, y - 27, true); },
    g1loot(g, x, y, t) {   // 巨鰲的殼、碎掉的鏡子、地龍的鱗、鸞鳥的羽毛、撞鐘的木杵
      rr(g, x - 34, y, 70, 1, 'rgba(0,0,0,0.3)'); ell(g, x - 16, y - 7, 17, 11, '#24382e'); ell(g, x - 16, y - 8, 15, 9, '#4a6a52'); for (const [dx, dy] of [[-24, -9], [-16, -12], [-8, -9], [-20, -4], [-12, -4]]) { ell(g, x + dx, y + dy, 3, 2, '#7a9a70'); rr(g, x + dx - 1, y + dy - 1, 2, 1, '#a8c490'); } rr(g, x - 34, y - 2, 36, 3, '#24382e');
      for (const [dx, h] of [[4, 9], [8, 13], [12, 8]]) { for (let k = 0; k < h; k++) rr(g, x + dx + k * 0.2, y - k, Math.max(1, 4 - k * 0.3), 1, k % 4 === 0 ? '#ffffff' : '#a8c4dc'); }
      for (const [dx, c] of [[18, '#c8783a'], [23, '#d88a48'], [28, '#b0642c']]) { ell(g, x + dx, y - 3, 4, 3, '#5a3014'); ell(g, x + dx, y - 3, 3, 2, c); rr(g, x + dx - 1, y - 5, 2, 1, '#ffd0a0'); }
      for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) rr(g, x + 15 + i * 4 + sin(k * 0.3 + i) * 2, y - 8 - k, k > 9 ? 3 : 2, 1, k > 10 ? '#ffe080' : ['#58b0c8', '#e06a6a', '#8a7ad8'][i]);
      for (let k = 0; k < 30; k++) rr(g, x - 32 + k, y - 13 - k * 0.42, 1, 4, k > 25 ? '#c8983a' : '#7a5230'); },
    g1tea(g, x, y, t) { const w = R0(sin(t * 1.2)); rr(g, x - 9, y, 19, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 6, y - 2, 13, 2, '#5a4028'); rr(g, x, y - 8, 1, 7, '#6a4a2a'); rr(g, x - 3, y - 10, 1, 5, '#6a4a2a'); rr(g, x + 3, y - 11, 1, 5, '#6a4a2a'); for (const [dx, dy, r] of [[-5, -13, 4], [4, -14, 4], [0, -18, 5], [0, -11, 4]]) { ell(g, x + dx, y + dy + 1, r, r - 1, '#1e4a2c'); ell(g, x + dx + w * 0.4, y + dy, r - 1, r - 2, '#3a7a44'); rr(g, x + dx - 1, y + dy - 1, 2, 1, '#7ab868'); } rr(g, x - 1, y - 23, 1, 2, '#b8e090'); rr(g, x + 1, y - 23, 1, 2, '#b8e090'); },
    g1sap(g, x, y, t) { const w = sin(t * 1.1) * 0.8; rr(g, x - 9, y, 19, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 7, y - 2, 15, 2, '#5a4028'); for (let k = 0; k < 22; k++) rr(g, x + sin(k * 0.22) * 1.6 + w * k / 22, y - 2 - k, k < 8 ? 2 : 1, 1, '#6a4630'); for (const [dx, dy, L, d] of [[1, -12, 9, 1], [0, -15, 8, -1], [1, -19, 7, 1], [0, -21, 6, -1]]) for (let k = 0; k < L; k++) { rr(g, x + dx + d * k + w, y + dy - k * 0.8, 1, 1, '#7a5238'); if (k % 3 === 2) rr(g, x + dx + d * k + w, y + dy - k * 0.8 - 1, 2, 1, '#f0a8b8'); } rr(g, x - 4, y - 3, 1, 1, '#d8d0c0'); },
    g1grill(g, x, y, t) { const f = 0.8 + 0.2 * sin(t * 7); rr(g, x - 13, y, 28, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 11, y - 3, 2, 4, '#3a3a42'); rr(g, x + 10, y - 3, 2, 4, '#3a3a42'); rr(g, x - 13, y - 9, 27, 6, '#4a4a54'); rr(g, x - 13, y - 9, 27, 1, '#7a7a88'); for (let i = 0; i < 8; i++) rr(g, x - 11 + i * 3, y - 8, 2, 1, (i + R0(t * 3)) % 3 ? '#ff8a30' : '#ffd070'); glow(g, x, y - 9, 24, '#ff9a3c', 0.4 * f); rr(g, x - 15, y - 14, 1, 6, '#6a5a48'); rr(g, x + 15, y - 14, 1, 6, '#6a5a48'); rr(g, x - 17, y - 14, 35, 1, '#8a8a98'); ell(g, x - 2, y - 14, 8, 4, '#6a3414'); ell(g, x - 2, y - 15, 7, 3, '#c87430'); rr(g, x - 6, y - 17, 6, 1, '#f0b060'); rr(g, x + 5, y - 14, 7, 2, '#f0e4cc'); smoke(g, x, y - 17, t, { n: 9, h: 34, a: 0.3 }); },
    // 起霧的早上：天空、屋頂和對街的房子都埋在霧裡，門口那一塊最淡（人站在前面，看得清楚）
    fogday(g, x, y, t) {
      if (!Village141.fogPic) {
        const c = Village141.fogPic = document.createElement('canvas'); c.width = 320; c.height = 180; const q = c.getContext('2d'), I = q.createImageData(320, 180), B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
        for (let j = 0; j < 180; j++) for (let i = 0; i < 320; i++) {
          const side = Math.min(1, Math.max(0, (Math.abs(i - 160) - 44) / 96)), up = Math.min(1, Math.max(0, (92 - j) / 70)), low = Math.min(1, Math.max(0, (j - 146) / 34)), n = sin(i * 0.05 + j * 0.11) * 0.05 + sin(i * 0.021 - j * 0.07 + 2) * 0.06;
          const a = Math.min(0.94, Math.max(0.2, 0.26 + up * 0.62 + side * 0.44 + low * 0.1 + n)), k = Math.floor(a * 9 + B[j & 3][i & 3] / 16) / 9, m = (j * 320 + i) * 4, u = Math.min(1, j / 150); I.data[m] = 206 - u * 10; I.data[m + 1] = 214 - u * 8; I.data[m + 2] = 220 - u * 6; I.data[m + 3] = 255 * Math.min(1, k); }
        q.putImageData(I, 0, 0);
      }
      const a0 = g.globalAlpha; g.drawImage(Village141.fogPic, 0, 0);
      for (let i = 0; i < 18; i++) { const w = 80 + hs(i, 61) * 100, px = mod(hs(i, 62) * 440 + t * (5 + hs(i, 63) * 7), 460) - 120, py = 40 + hs(i, 64) * 110; for (let k = 0; k < 4; k++) { g.globalAlpha = a0 * 0.1; rr(g, px + k * w * 0.09, py - 4 + k, w * (1 - k * 0.18), 10 - k * 2, '#e6ecee'); } } g.globalAlpha = a0;
    },
    g1fog(g, x, y, t) { const a0 = g.globalAlpha; for (let i = 0; i < 26; i++) { const w = 70 + hs(i, 51) * 90, px = mod(hs(i, 52) * 420 + t * (4 + hs(i, 53) * 6), 440) - 110, py = 84 + hs(i, 54) * 92; for (let k = 0; k < 5; k++) { g.globalAlpha = a0 * 0.07; rr(g, px + k * w * 0.08, py - 5 + k, w * (1 - k * 0.16), 12 - k * 2, '#d4deee'); } } g.globalAlpha = a0; },
    g1halberd(g, x, y) { for (let k = 0; k < 34; k++) rr(g, x, y - k, 2, 1, k % 9 === 0 ? '#c8983a' : '#6a2a20'); rr(g, x, y - 42, 2, 9, '#e8f0f8'); rr(g, x + 1, y - 42, 1, 9, '#8a9aac'); rr(g, x - 5, y - 38, 2, 7, '#dce6f0'); rr(g, x - 4, y - 39, 1, 9, '#aab8c8'); rr(g, x - 3, y - 35, 3, 1, '#c8983a'); rr(g, x - 1, y - 32, 4, 3, '#c8302a'); rr(g, x, y - 29, 2, 3, '#e8503a'); },
    g1ring(g, x, y, t, e) { const s = age(e, t); for (let k = 0; k < 3; k++) { const v = (s - k * 0.45) / 1.6; if (v <= 0 || v >= 1) continue; g.globalAlpha = 0.6 * (1 - v); for (let a = 0; a < 40; a++) { const q = a / 40 * Math.PI * 2; rr(g, x + Math.cos(q) * v * 34, y + sin(q) * v * 20, 1, 1, '#ffe8a8'); } } g.globalAlpha = 1; },
  };
  // 沙漏之心：主線結局有兩段在那裡演，直接用祕境那一層的背景
  Village141.paint('hourglass_heart', '沙漏之心', (g) => { try { g.drawImage(Explore.bgFor('jl5').c, 0, 0); } catch (e) { Dbg.err(e, 'v198place'); } });
  Stage140.MAP.hourglass_heart = 1; Stage140.SPOT.hourglass_heart = Object.assign({}, Stage140.SPOT.sword_cliff);
  const old = Village141.prop197;
  Village141.prop197 = (g, e) => {
    const f = P[e.look.prop197]; if (!f) return old(g, e);
    if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
    // 位置寫在櫃檯前緣（y 171～176，排在櫃檯前面）的小東西，往上畫到櫃檯面上
    const up = Stage140.S.scene === 'f1' && e.x < 100 && e.y > 170 ? 10 : 0;
    f(g, R0(e.x), R0(e.y) - up, performance.now() / 1000, e); return true;
  };
  for (const k in P) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();
// ---------- 支線、夥伴加入、二選一、兩人合演 ----------
// 赤兔、白鶴、白狼：演出表的臨時人物 'b:horse'、'b:crane'、'b:wolf'，跟駱駝（v157camel）一樣朝右畫，face 是 -1 時翻過來
//   白鶴的 look.lift 是停在櫃檯上時往上抬幾點；起飛（['fly', …]）的時候會拍翅膀
// 放在地上的東西：'p:ginseng' 千年老參、'p:basket' 蓋著布的竹籃、'p:grill' 烤肉的炭火
(function () {
  const CRANE = { w: '#fbfbf6', s: '#cfd4da', k: '#23242c', r: '#d8302a', leg: '#4a4a52' };
  const WOLF = { w: '#eef1f6', s: '#b9c2d0', d: '#7c879a', eye: '#e8b030' };
  Object.assign(Beast157, {
    MORE: {
      // 白鶴：站著時偶爾低頭理毛；飛的時候拍翅膀、腿往後伸
      crane(p, x, y, walk, ph, e) {
        const fly = e.fly != null;
        if (!fly) { const st = walk ? 1 + Math.floor(ph * 6) % 2 : 0; for (const [lx, k] of [[x - 2, 1], [x + 1, 2]]) { const up = st === k; p(CRANE.leg, lx, y - 7, 1, up ? 4 : 7); if (up) p(CRANE.leg, lx + 1, y - 4, 1, 2); p(CRANE.leg, lx + (up ? 1 : 0), y - (up ? 2 : 1), 2, 1); } }   // v201：走的時候兩隻腳輪流抬
        else { p(CRANE.leg, x - 12, y - 9, 6, 1); }
        p(CRANE.w, x - 6, y - 12, 11, 5); p(CRANE.w, x - 5, y - 13, 9, 1); p(CRANE.s, x - 5, y - 8, 9, 1); p(CRANE.k, x - 8, y - 11, 3, 3);
        if (fly) {
          const up = Math.floor(ph * 7) % 2;
          for (let i = 0; i < 7; i++) p(i > 4 ? CRANE.k : CRANE.w, x - 3 - i, up ? y - 14 - i * 2 : y - 9 + i, 6, 2);
        }
        const dn = !fly && (ph % 6) > 4.8 ? 3 : 0;
        p(CRANE.w, x + 4, y - 16 + dn, 2, 5); p(CRANE.k, x + 5, y - 20 + dn, 2, 5); p(CRANE.w, x + 5, y - 23 + dn, 3, 3); p(CRANE.r, x + 5, y - 24 + dn, 3, 1);
        p(CRANE.k, x + 7, y - 22 + dn); p('#c8b060', x + 8, y - 22 + dn, 4, 1);
        if (e.look.letter) { p('#5a4a3a', x + 10, y - 21 + dn, 6, 5); p('#fbf4e0', x + 11, y - 20 + dn, 4, 3); p('#c8302a', x + 12, y - 19 + dn, 2, 1); }
      },
      // 濕透的羊：毛塌著往下滴水，偶爾甩一下頭
      sheep(p, x, y, walk, ph) {
        const st = walk ? (Math.floor(ph * 8) % 2 ? 1 : -1) : 0, sk = !walk && (ph % 2.6) < 0.4 ? (Math.floor(ph * 14) % 2 ? 1 : 0) : 0;
        for (const [lx, d] of [[x - 5, st], [x - 3, -st], [x + 2, -st], [x + 4, st]]) p('#4a4038', lx + d, y - 4, 1, 4);
        p('#c4bca8', x - 7, y - 10, 12, 7); p('#dcd6c4', x - 6, y - 11, 10, 4); p('#a89e8a', x - 7, y - 4, 12, 1); for (let i = 0; i < 4; i++) p('#a89e8a', x - 5 + i * 3, y - 8, 1, 3);
        p('#5a4c42', x + 4 + sk, y - 12, 5, 5); p('#3a302a', x + 3 + sk, y - 11, 1, 2); p('#f0ece0', x + 7 + sk, y - 11, 1, 1); p('#dcd6c4', x + 4 + sk, y - 13, 3, 1);
        const u = (ph * 1.4) % 1; p('#b8d4e8', x - 4, y - 3 + Math.round(u * 3), 1, 1); p('#b8d4e8', x + 1, y - 3 + Math.round(((u + 0.5) % 1) * 3), 1, 1);
      },
      // 白狼：站在遠處，偶爾動一下耳朵
      wolf(p, x, y, walk, ph) {
        const st = walk ? (Math.floor(ph * 8) % 2 ? 1 : -1) : 0;
        for (const [lx, d] of [[x - 7, st], [x - 5, -st], [x + 3, -st], [x + 5, st]]) { p(WOLF.s, lx + d, y - 5, 1, 5); }
        p(WOLF.w, x - 8, y - 11, 14, 6); p(WOLF.s, x - 8, y - 6, 14, 1); p(WOLF.w, x - 12, y - 10, 5, 3); p(WOLF.s, x - 13, y - 8, 3, 2);
        p(WOLF.w, x + 4, y - 14, 6, 6); p(WOLF.w, x + 9, y - 11, 4, 2); p(WOLF.d, x + 12, y - 11, 1, 1);
        const ear = (ph % 3) < 0.2 ? 1 : 0;
        p(WOLF.w, x + 4, y - 16 + ear, 1, 2); p(WOLF.w, x + 7, y - 16 + ear, 1, 2); p(WOLF.eye, x + 8, y - 12);
      },
    },
    more(g, e) {
      if (e.look.beast157 === 'wolfold') return Beast157.wolfold(g, e);
      const f = Beast157.MORE[e.look.beast157]; if (!f) return false;
      const x = Math.round(e.x), y = Math.round(e.y) + (e.dy || 0) - (e.fly != null ? 0 : (e.look.lift || 0)), now = typeof ANIM !== 'undefined' ? ANIM.t : Date.now() / 1000;
      const walk = !!(e.path && e.path.length);
      const p = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
      g.save();
      try {
        if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
        if (e.fly == null) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 9, y - 1, 18, 2); }
        if (e.face === -1) { g.translate(x * 2, 0); g.scale(-1, 1); }
        f(p, x, y, walk, (e.phase || 0) + now, e);
      } finally { g.restore(); }
      return true;
    },
  });
  Stage140.look('b:horse', { beast157: 'g4horse' });   // v201：赤兔只有一種畫法（下面的 beast198.g4horse）
  Stage140.look('b:crane', { beast157: 'crane', lift: 19, letter: true });
  Stage140.look('b:crane2', { beast157: 'crane', lift: 19 });   // 信拿走以後
  Stage140.look('b:wolf', { beast157: 'wolf' });
  Stage140.look('b:sheep', { beast157: 'sheep' });
  const q = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  Object.assign(Village141.PROP197, {
    ginseng(g, x, y) {
      q(g, 'rgba(0,0,0,0.25)', x - 7, y, 14, 1);
      q(g, '#b8843c', x - 4, y - 5, 8, 4); q(g, '#e8c078', x - 4, y - 5, 7, 2); q(g, '#d8a858', x + 4, y - 4, 4, 1); q(g, '#d8a858', x + 3, y - 2, 5, 1); q(g, '#b8843c', x - 1, y - 1, 5, 1);
      q(g, '#4a8a3a', x - 7, y - 6, 3, 2); q(g, '#6ab04a', x - 8, y - 9, 3, 3); q(g, '#5a9a40', x - 5, y - 10, 2, 4); q(g, '#e05040', x - 6, y - 11, 2, 2);
    },
    basket(g, x, y) {
      q(g, 'rgba(0,0,0,0.25)', x - 8, y, 16, 1);
      q(g, '#6a4a24', x - 7, y - 7, 14, 7); q(g, '#a87c40', x - 6, y - 6, 12, 5); for (let i = 0; i < 4; i++) q(g, '#8a6230', x - 5 + i * 3, y - 6, 1, 5);
      q(g, '#c8d4e8', x - 7, y - 9, 14, 3); q(g, '#e8eef8', x - 6, y - 10, 12, 2); q(g, '#8aa0c8', x - 2, y - 9, 1, 2); q(g, '#8aa0c8', x + 3, y - 9, 1, 2);
      q(g, '#6a4a24', x - 6, y - 14, 1, 5); q(g, '#6a4a24', x + 5, y - 14, 1, 5); q(g, '#6a4a24', x - 5, y - 15, 10, 1);
    },
    grill(g, x, y, t) {
      const f = Math.sin(t * 9) * 0.5 + 0.5;
      g.save(); g.globalAlpha *= 0.75 + f * 0.25; Lamp201.draw(g, x, y - 6, 20, 13, '255,170,80', 0.34); g.restore();
      q(g, 'rgba(0,0,0,0.3)', x - 10, y, 20, 1); q(g, '#3a3030', x - 9, y - 4, 18, 4); q(g, '#5a4a44', x - 9, y - 4, 18, 1);
      q(g, '#ff7a30', x - 7, y - 6 - (f > 0.5 ? 1 : 0), 4, 2); q(g, '#ffd060', x - 1, y - 6 - (f < 0.5 ? 1 : 0), 3, 2); q(g, '#ff7a30', x + 4, y - 6, 3, 2);
      q(g, '#8a8a92', x - 10, y - 8, 20, 1); q(g, '#8a4a2a', x - 7, y - 10, 5, 2); q(g, '#a85a32', x + 1, y - 10, 6, 2);
      const s = (t * 0.6) % 1; g.save(); g.globalAlpha *= 0.4 * (1 - s); q(g, '#f0f0f0', x - 2, y - 12 - Math.round(s * 12), 2, 2); q(g, '#f0f0f0', x + 4, y - 14 - Math.round(s * 10), 1, 2); g.restore();
    },
  });
  // 虎牢關的城門：'p:leaf' 是扛著、靠在牆邊的那一扇，'p:leafLie' 是赤兔拖在地上的那一扇
  Object.assign(Village141.PROP197, {
    leaf(g, x, y) {
      q(g, 'rgba(0,0,0,0.3)', x - 16, y, 34, 2);
      for (let i = 0; i < 62; i++) { const d = Math.round(i * 0.1); q(g, '#5a1c16', x - 16 + d, y - 1 - i, 32, 1); q(g, i % 16 < 2 || i > 59 ? '#4a4a56' : i % 8 === 0 ? '#8a2c22' : '#a83a2c', x - 15 + d, y - 1 - i, 30, 1); }
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) q(g, '#e8c060', x - 11 + c * 6 + 1 + r * 2, y - 11 - r * 16, 2, 2);
    },
    leafLie(g, x, y) {
      q(g, 'rgba(0,0,0,0.3)', x - 28, y, 58, 2);
      for (let i = 0; i < 9; i++) { q(g, '#5a1c16', x - 28 + i, y - 1 - i, 56, 1); q(g, i === 4 ? '#8a2c22' : '#a83a2c', x - 27 + i, y - 1 - i, 54, 1); }
      for (let c = 0; c < 8; c++) { q(g, '#e8c060', x - 22 + c * 7, y - 4, 2, 1); q(g, '#e8c060', x - 19 + c * 7, y - 8, 2, 1); }
      q(g, '#4a4a56', x - 12, y - 9, 2, 9); q(g, '#4a4a56', x + 14, y - 9, 2, 9); q(g, '#c8a878', x + 30, y - 7, 8, 1);
    },
  });
  // 整個畫面的天氣：站位放在 { x: 160, y: 179 }，最後才畫，蓋在大家前面；['hide', 'p:rain'] 就停
  const hs = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, md = (a, n) => ((a % n) + n) % n;
  Object.assign(Village141.PROP197, {
    rain(g, x0, y0, t) {
      g.save(); g.globalAlpha *= 0.22; q(g, '#22304a', 0, 0, 320, 180); g.restore();
      g.save(); g.globalAlpha *= 0.7;
      for (let i = 0; i < 90; i++) { const y = md(hs(i, 2) * 200 + t * (230 + hs(i, 1) * 90), 200) - 12, x = md(hs(i, 3) * 340 - t * 40 - y * 0.2, 340) - 10; q(g, i % 3 ? '#9ab4cc' : '#c8dcea', Math.round(x), Math.round(y), 1, 6); }
      for (let i = 0; i < 22; i++) { const u = md(t * 2.4 + hs(i, 4), 1), n = Math.floor(t * 2.4 + hs(i, 4)), x = Math.round(hs(i + n * 31, 5) * 320), y = Math.round(96 + hs(i + n * 17, 6) * 80), d = Math.round(u * 3); q(g, '#c8dcea', x - d, y, 1, 1); q(g, '#c8dcea', x + d, y, 1, 1); }
      g.restore();
    },
    snow(g, x0, y0, t) {
      g.save(); g.globalAlpha *= 0.9;
      for (let i = 0; i < 60; i++) { const y = md(hs(i, 7) * 190 + t * (12 + hs(i, 8) * 14), 190) - 6, x = md(hs(i, 9) * 330 + Math.sin(t * 0.8 + i) * 5 - t * 3, 330) - 5; q(g, i % 4 ? '#e8eef6' : '#ffffff', Math.round(x), Math.round(y), i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
      g.restore();
    },
  });
  for (const k of ['ginseng', 'basket', 'grill', 'leaf', 'leafLie', 'rain', 'snow']) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();
// ---------- 羈絆、心意、教招式 ----------
// 羈絆、心意、學招式用的地上道具和特效（'p:g3_…'，跟 v197festbg 的 PROP 一樣放：['put', 'p:g3_forge', 位置]）
//   名字後面括號是用在哪裡；跟著人走的（扁擔、頭上的碗、繞著人的光）位置寫 { x: 0, y: 179 }（畫在最前面），自己去找那個人在哪裡
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined' || !Village141.PROP) return;
  const { rr, sh, ell, hs, mod, table, basket, layer, smoke, glow, fall } = Village141.kit196, R0 = Math.round, sin = Math.sin, cos = Math.cos;
  const ent = (id) => Stage140.S.ents.find((e) => e.id === id && !e.gone);
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const shade = (g, x, y, w, h) => rr(g, x - w / 2, y - 1, w, h || 3, 'rgba(0,0,0,0.26)');
  const al = (g, a, fn) => { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.max(0, Math.min(1, a)); try { fn(); } finally { g.globalAlpha = a0; } };
  // 從放上去那一刻算起幾秒（隔半秒沒畫就當成重新放一次）
  const ST = {}, since = (k, t) => { const s = ST[k]; if (!s || t - s.l > 0.5 || t < s.l) ST[k] = { s: t, l: t }; else s.l = t; return t - ST[k].s; };
  const CC = {}, once = (id, fn) => { if (!CC[id]) { const [c, q] = layer(); fn(q); CC[id] = c; } return CC[id]; };
  const flame = (g, x, y, w, h, t, s, C) => {
    C = C || ['#e8501a', '#ff9a30', '#ffe488'];
    for (let i = 0; i < w; i++) {
      const u = 1 - Math.abs(i / (w - 1) * 2 - 1), k = Math.max(1, R0(h * (0.35 + 0.65 * u) * (0.7 + 0.3 * sin(t * 9 + i * 1.9 + (s || 0)))));
      rr(g, x + i, y - k, 1, k, C[0]); if (k > 2) rr(g, x + i, y - R0(k * 0.66), 1, R0(k * 0.66), C[1]); if (k > 4) rr(g, x + i, y - R0(k * 0.34), 1, R0(k * 0.34), C[2]);
    }
  };
  const FOX = ['#1f9a86', '#5fe0c0', '#e8fff4'];
  // 圓木頭堆成的火堆
  const logs = (g, x, y, t, h) => {
    shade(g, x, y + 1, 30, 4); ell(g, x, y - 1, 13, 3, '#3a2c26');
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; rr(g, x + cos(a) * 13 - 2, y - 1 + sin(a) * 3.4 - 1, 4, 3, i % 2 ? '#8a8682' : '#6e6a68'); rr(g, x + cos(a) * 13 - 2, y - 1 + sin(a) * 3.4 - 1, 4, 1, '#aca8a2'); }
    for (const [x0, y0, x1, y1] of [[-9, 0, 7, -5], [9, 0, -7, -5], [-3, 1, 3, -6]]) { BGX.line(g, x + x0, y + y0, x + x1, y + y1, '#5a3a22', 3); BGX.line(g, x + x0, y + y0 - 1, x + x1, y + y1 - 1, '#8a5c36', 1); }
    glow(g, x, y - 8, 42, '#ff8a3a', 0.4 + 0.07 * sin(t * 7)); flame(g, x - 7, y - 3, 15, h || 15, t);
    for (let i = 0; i < 5; i++) { const u = mod(t * 0.7 + i / 5, 1); al(g, 1 - u, () => rr(g, x + sin(i * 9 + u * 5) * 7, y - 12 - u * 24, 1, 1, '#ffd070')); }
  };
  const spit = (g, x, y, fish) => {   // 兩根叉子架著一根橫桿，串著肉（或魚）
    for (const d of [-17, 17]) { rr(g, x + d, y - 19, 2, 20, '#6a4a2c'); rr(g, x + d, y - 19, 1, 20, '#9a7044'); rr(g, x + d - 2, y - 21, 2, 3, '#7a5636'); rr(g, x + d + 2, y - 21, 2, 3, '#7a5636'); }
    rr(g, x - 20, y - 19, 41, 1, '#c8a878');
    for (let i = 0; i < 4; i++) { const px = x - 12 + i * 7; if (fish) { ell(g, px + 1, y - 18, 3, 2, i % 2 ? '#b07038' : '#c88848'); rr(g, px + 3, y - 20, 2, 1, '#8a5228'); rr(g, px + 3, y - 17, 2, 1, '#8a5228'); rr(g, px - 1, y - 19, 1, 1, '#2a1810'); } else { rr(g, px, y - 21, 5, 5, '#a8542c'); rr(g, px, y - 21, 5, 1, '#e09050'); rr(g, px + 1, y - 18, 3, 1, '#7a3418'); rr(g, px + 3, y - 20, 1, 1, '#f0c050'); } }
  };
  const sapling = (g, x, y, t, st) => {   // 小桃樹綁著竹竿（st：0 只有葉子、1 開了第一朵、2 滿樹花苞）
    shade(g, x, y, 26, 4); ell(g, x, y - 1, 11, 3, '#5a4030'); ell(g, x, y - 2, 8, 2, '#76563e');
    rr(g, x + 5, y - 38, 2, 37, '#a8b060'); rr(g, x + 5, y - 38, 1, 37, '#d0d488'); for (const k of [-30, -21, -11]) rr(g, x + 5, y + k, 2, 1, '#7a8040');
    const w = sin(t * 1.3) * 0.8;
    BGX.line(g, x, y - 2, x + 1, y - 18, '#6a4630', 2); BGX.line(g, x + 1, y - 16, x + 2 + w, y - 32, '#7a5438', 1); BGX.line(g, x + 1, y - 18, x - 8 + w, y - 27, '#7a5438', 1); BGX.line(g, x + 1, y - 21, x + 11 + w, y - 29, '#7a5438', 1);
    rr(g, x, y - 16, 7, 2, '#e8dcb8'); rr(g, x, y - 26, 7, 2, '#e8dcb8');
    const L = [[-9, -28], [-6, -31], [-11, -25], [2, -34], [5, -31], [-1, -30], [11, -30], [8, -33], [13, -27], [-4, -26], [8, -26], [1, -37], [4, -24], [-7, -23]];
    L.forEach(([dx, dy], i) => { const lx = x + dx + w * (1 + i % 2), ly = y + dy; rr(g, lx - 1, ly, 4, 2, i % 3 ? '#5c9a46' : '#76b858'); rr(g, lx, ly - 1, 2, 1, '#94d070'); rr(g, lx, ly + 2, 2, 1, '#3e7236'); });
    if (st === 1) { const fx = x - 9 + w, fy = y - 31; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) rr(g, fx + dx - 1, fy + dy - 1, 3, 3, '#ffb0c8'); rr(g, fx - 1, fy - 1, 3, 3, '#ffe0ea'); rr(g, fx, fy, 1, 1, '#f0b030'); if (sin(t * 3) > 0.4) { rr(g, fx, fy - 5, 1, 2, '#ffffff'); rr(g, fx + 4, fy - 3, 2, 1, '#ffffff'); } }
    if (st === 2) L.forEach(([dx, dy], i) => { const lx = x + dx + w + (i % 2 ? 2 : -1), ly = y + dy - 1; rr(g, lx, ly, 2, 3, i % 4 ? '#ff9ab8' : '#ffd0de'); rr(g, lx, ly + 2, 2, 1, '#6aa04a'); });
  };
  const bloom = (g, ripe) => {   // 後院的老桃樹（SPOT rest 的 tree，樹冠中心大約 284,48）開滿了花
    const B = [[284, 34, 19, 11], [266, 46, 16, 11], [302, 46, 16, 11], [284, 48, 24, 13], [258, 58, 11, 7], [310, 58, 10, 7], [284, 60, 18, 7]];
    for (const [x, y, a, b] of B) ell(g, x, y + 2, a, b, '#b8567c'); for (const [x, y, a, b] of B) ell(g, x, y, a, b, '#e88aac'); for (const [x, y, a, b] of B) ell(g, x - 2, y - 3, a * 0.78, b * 0.66, '#f8b4cc'); for (const [x, y, a, b] of B) ell(g, x - 4, y - 5, a * 0.5, b * 0.38, '#ffd8e6');
    for (let i = 0; i < 460; i++) { const q = B[i % B.length], a = hs(i, 1) * 6.283, r = Math.sqrt(hs(i, 2)) * 1.06, x = q[0] + cos(a) * q[2] * r, y = q[1] + sin(a) * q[3] * r; const c = ['#ffe8f0', '#f8a8c4', '#d8708f', '#ffc4d8', '#c8608a'][i % 5]; rr(g, x, y, i % 7 ? 1 : 2, 1, c); if (i % 11 === 0) { rr(g, x - 1, y, 3, 1, '#fff4f8'); rr(g, x, y - 1, 1, 3, '#fff4f8'); rr(g, x, y, 1, 1, '#f0b840'); } }
    for (let i = 0; i < 70; i++) rr(g, 248 + hs(i, 5) * 74, 94 + hs(i, 6) * 12, hs(i, 7) > 0.6 ? 2 : 1, 1, i % 3 ? '#f4a8c0' : '#ffd8e4');
    if (ripe) for (const [x, y] of [[262, 50], [272, 60], [280, 44], [290, 56], [301, 48], [309, 58], [296, 38], [276, 36], [256, 60], [287, 66], [304, 64], [267, 41]]) { ell(g, x, y, 3, 3, '#e8546a'); ell(g, x, y - 1, 2, 2, '#ffb088'); rr(g, x - 1, y - 2, 1, 1, '#fff0d0'); rr(g, x, y - 4, 1, 1, '#5a3a24'); rr(g, x + 1, y - 4, 3, 1, '#6ab04a'); }
  };
  const bucket = (g, x, y) => { rr(g, x - 5, y, 11, 9, '#a87844'); rr(g, x - 5, y, 2, 9, '#c89a62'); rr(g, x + 4, y, 2, 9, '#7a5430'); rr(g, x - 5, y + 2, 11, 1, '#5a4a3a'); rr(g, x - 5, y + 6, 11, 1, '#5a4a3a'); rr(g, x - 4, y, 9, 1, '#7ab8e0'); };
  const star = (g, x, y, c, r) => { rr(g, x, y, 1, 1, '#ffffff'); for (let k = 1; k <= r; k++) al(g, 1 - k / (r + 1), () => { rr(g, x - k, y, 1, 1, c); rr(g, x + k, y, 1, 1, c); rr(g, x, y - k, 1, 1, c); rr(g, x, y + k, 1, 1, c); }); };
  const post = (g, x, y) => { shade(g, x, y, 18); for (let k = 0; k < 24; k++) { rr(g, x - 6, y - 24 + k, 12, 1, '#8a6038'); rr(g, x - 6, y - 24 + k, 3, 1, '#b0824e'); rr(g, x + 3, y - 24 + k, 3, 1, '#5e3f24'); } ell(g, x, y - 24, 6, 2, '#c89c64'); ell(g, x, y - 24, 3, 1, '#a07844'); for (const k of [-19, -9]) rr(g, x - 6, y + k, 12, 2, '#d8c8a0'); for (let i = 0; i < 7; i++) rr(g, x - 4 + hs(i, 2) * 8, y - 16 + hs(i, 3) * 13, 1, 3, '#6e4a2a'); };
  const cup = (g, x, y, t) => { rr(g, x - 2, y - 3, 5, 3, '#e8f0e4'); rr(g, x - 2, y - 3, 5, 1, '#7aa060'); rr(g, x - 1, y, 3, 1, '#a8b0a4'); smoke(g, x, y - 4, t, { n: 4, h: 11, a: 0.34, w: 2 }); };
  const PR = {
    // 小火爐和風箱（姜鐵兒在後院打鐵；鐵砧由打鐵的動作自己畫）
    g3_forge(g, x, y, t) {
      shade(g, x + 4, y, 40, 4); for (let k = 0; k < 16; k++) { const w = 9 + (k > 12 ? 2 : k < 2 ? 1 : 0); rr(g, x - w, y - 16 + k, w * 2, 1, '#7c4c3a'); rr(g, x - w, y - 16 + k, 2, 1, '#b07658'); rr(g, x + w - 3, y - 16 + k, 3, 1, '#50301f'); }
      for (const k of [-12, -7]) for (let i = 0; i < 4; i++) rr(g, x - 8 + i * 5 + (k === -7 ? 2 : 0), y + k, 1, 4, '#5c3626'); rr(g, x - 10, y - 17, 20, 2, '#946048'); rr(g, x - 10, y - 17, 20, 1, '#cc9474'); rr(g, x - 7, y - 17, 14, 1, '#2a1410');
      rr(g, x - 4, y - 8, 9, 7, '#1e0e0a'); rr(g, x - 3, y - 6, 7, 5, '#d0441a'); rr(g, x - 2 + sin(t * 6), y - 4, 4, 3, '#ffb040'); rr(g, x, y - 2, 2, 1, '#fff0a0');
      glow(g, x, y - 16, 40, '#ff8030', 0.42 + 0.08 * sin(t * 7)); flame(g, x - 5, y - 16, 11, 11, t);
      const p = R0(sin(t * 2.6) * 2); rr(g, x + 13, y - 10, 13, 10, '#8a6238'); rr(g, x + 13, y - 10, 13, 1, '#c09058'); rr(g, x + 13, y - 1, 13, 1, '#5a3e22'); rr(g, x + 10, y - 5, 3, 2, '#5a5048'); rr(g, x + 26, y - 6, 4 + p, 1, '#d8b078'); rr(g, x + 29 + p, y - 8, 2, 5, '#a87c48');
      for (let i = 0; i < 6; i++) { const u = mod(t * 0.9 + i / 6, 1); al(g, 1 - u, () => rr(g, x + sin(i * 7 + u * 4) * 8, y - 22 - u * 24, 1, 1, i % 2 ? '#ffd070' : '#ff8a40')); } smoke(g, x, y - 28, t, { n: 5, h: 24, a: 0.14, c: '#b8b0a8' });
    },
    g3_fire(g, x, y, t) { logs(g, x, y, t); spit(g, x, y); smoke(g, x, y - 22, t, { n: 7, h: 30, a: 0.24 }); },   // 烤肉的火堆
    g3_fishfire(g, x, y, t) { logs(g, x, y, t); spit(g, x, y, true); smoke(g, x, y - 22, t, { n: 7, h: 30, a: 0.24 }); },   // 烤魚的火堆
    g3_coal(g, x, y, t) {   // 埋在炭火裡的泥殼
      shade(g, x, y + 1, 30, 4); ell(g, x, y - 2, 14, 4, '#2e2422'); for (let i = 0; i < 26; i++) rr(g, x - 12 + hs(i, 1) * 24, y - 5 + hs(i, 2) * 6, 2, 1, hs(i, 3) + 0.3 * sin(t * 2 + i) > 0.55 ? '#ff7a30' : hs(i, 4) > 0.5 ? '#8a2a18' : '#4a3a36');
      ell(g, x, y - 6, 9, 5, '#9a7248'); ell(g, x - 1, y - 8, 7, 3, '#b88c5c'); for (const [a, b] of [[-5, -6], [2, -9], [4, -5], [-1, -4]]) rr(g, x + a, y + b, 3, 1, '#7a5636'); glow(g, x, y - 4, 26, '#ff6a2a', 0.34 + 0.06 * sin(t * 4)); smoke(g, x, y - 12, t, { n: 5, h: 20, a: 0.2 });
    },
    g3_chick(g, x, y, t) {   // 泥殼裂開，露出荷葉和雞肉
      const u = since('chick', t), o = R0(ease(u / 0.4) * 6);
      shade(g, x, y + 1, 32, 4); ell(g, x, y - 2, 14, 4, '#2e2422'); for (let i = 0; i < 18; i++) rr(g, x - 12 + hs(i, 1) * 24, y - 4 + hs(i, 2) * 5, 2, 1, i % 3 ? '#4a3a36' : '#c84a20');
      ell(g, x, y - 5, 8, 4, '#4e7a3c'); ell(g, x, y - 6, 6, 3, '#d8923c'); ell(g, x - 1, y - 7, 4, 1, '#ffd078'); rr(g, x + 4, y - 8, 4, 2, '#e8b060'); rr(g, x + 7, y - 9, 2, 2, '#fff0d8');
      for (const s of [-1, 1]) { const px = x + s * (6 + o); ell(g, px, y - 3, 5, 4, '#9a7248'); ell(g, px - s, y - 4, 3, 2, '#5c4028'); } smoke(g, x, y - 9, t, { n: 14, h: 40, a: 0.5, w: 11 }); glow(g, x, y - 6, 24, '#ffb060', 0.24);
    },
    g3_rock(g, x, y) { shade(g, x, y, 34, 4); for (let k = 0; k < 20; k++) { const w = 15 * Math.sqrt(1 - Math.pow(1 - (k + 2) / 22, 2)); rr(g, x - w, y - 20 + k, w * 2, 1, '#7c7a7e'); rr(g, x - w, y - 20 + k, w * 0.7, 1, '#9c9aa0'); rr(g, x + w * 0.45, y - 20 + k, w * 0.55, 1, '#58565c'); } for (let i = 0; i < 12; i++) rr(g, x - 9 + hs(i, 1) * 18, y - 15 + hs(i, 2) * 13, 3, 1, i % 2 ? '#6a686c' : '#b0aeb4'); rr(g, x - 12, y - 2, 6, 2, '#6a8a4a'); },
    g3_rock2(g, x, y, t) {   // 被一拳打裂的大石頭
      const u = since('rock', t), o = R0(ease(u / 0.3) * 5); shade(g, x, y, 44, 4);
      for (const s of [-1, 1]) for (let k = 0; k < 20; k++) { const w = 15 * Math.sqrt(1 - Math.pow(1 - (k + 2) / 22, 2)), j = R0(hs(k, 9) * 3), x0 = s < 0 ? x - w - o : x + o + j, x1 = s < 0 ? x - o - j : x + w + o; if (x1 <= x0) continue; rr(g, x0, y - 20 + k, x1 - x0, 1, s < 0 ? '#8a888e' : '#66646a'); rr(g, s < 0 ? x1 - 2 : x0, y - 20 + k, 2, 1, '#c8c4c0'); }
      for (let i = 0; i < 12; i++) { const v = Math.min(1, u / 0.5), a = hs(i, 1) * 6.283, d = (8 + hs(i, 2) * 18) * v; rr(g, x + cos(a) * d, y - 2 + sin(a) * 4 - sin(v * Math.PI) * (6 + hs(i, 3) * 14), 2, 2, i % 2 ? '#9c9aa0' : '#6a686c'); }
      if (u < 1.6) smoke(g, x, y - 4, t, { n: 12, h: 22, a: 0.4 * (1 - u / 1.6), w: 20, c: '#c8c0b4' });
    },
    g3_sap(g, x, y, t) { sapling(g, x, y, t, 0); }, g3_sap1(g, x, y, t) { sapling(g, x, y, t, 1); }, g3_sapb(g, x, y, t) { sapling(g, x, y, t, 2); },
    g3_hive(g, x, y, t) {   // 蜂箱和蜜蜂
      shade(g, x, y, 24); for (const d of [-7, 5]) rr(g, x + d, y - 4, 2, 4, '#6a4a2c'); rr(g, x - 10, y - 19, 20, 15, '#c89a58'); rr(g, x - 10, y - 19, 2, 15, '#e4bc7c'); rr(g, x + 7, y - 19, 3, 15, '#986e3a'); rr(g, x - 10, y - 12, 20, 1, '#8a6234'); rr(g, x - 12, y - 22, 24, 3, '#8a5a34'); rr(g, x - 12, y - 22, 24, 1, '#b8804e'); rr(g, x - 4, y - 8, 8, 2, '#3a2414'); rr(g, x - 6, y - 5, 12, 1, '#e4bc7c');
      for (let i = 0; i < 6; i++) { const a = t * (1.2 + i * 0.23) + i * 2.1, r = 10 + i * 3, bx = x + cos(a) * r, by = y - 18 + sin(a * 1.7) * 9; rr(g, bx, by, 2, 1, '#f0b020'); rr(g, bx + 1, by, 1, 1, '#2a1a10'); if (sin(t * 40 + i) > 0) rr(g, bx, by - 1, 1, 1, '#ffffff'); }
    },
    g3_bloom(g) { g.drawImage(once('bloom', (q) => bloom(q, 0)), 0, 0); }, g3_ripe(g) { g.drawImage(once('ripe', (q) => bloom(q, 1)), 0, 0); },
    g3_petal(g, x, y, t) { fall(g, t, 46, ['#ffc4d8', '#f8a0bc', '#ffe4ee'], { v: 13, dx: -9, sway: 9, big: 0.5, turn: true, top: 20 }); },   // 整個畫面飄花瓣
    g3_osm(g, x, y, t) { fall(g, t, 30, ['#ffd860', '#f0b030', '#fff0a8'], { v: 9, dx: 6, sway: 8, big: 0.2, top: 40 }); },   // 月桂花
    g3_mill(g, x, y, t) {   // 藥碾子：船形的鐵槽，碾輪前後滾
      const u = sin(t * 2.4), wx = x + u * 8; shade(g, x, y, 36); for (let k = 0; k < 6; k++) { const w = 17 - k * 1.6; rr(g, x - w, y - 7 + k, w * 2, 1, k < 1 ? '#8a8e96' : k < 3 ? '#5c6068' : '#42464e'); } rr(g, x - 15, y - 7, 30, 1, '#a8acb4'); rr(g, x - 13, y - 6, 26, 2, '#6a7a3a'); for (let i = 0; i < 9; i++) rr(g, x - 12 + i * 2.8, y - 6 - (i % 2), 2, 1, i % 3 ? '#8aa04a' : '#b8c870');
      rr(g, x - 12, y - 1, 3, 2, '#3a2a1e'); rr(g, x + 9, y - 1, 3, 2, '#3a2a1e'); ell(g, wx, y - 9, 6, 6, '#4a4e56'); ell(g, wx - 1, y - 10, 4, 4, '#7a7e88'); rr(g, wx - 9, y - 10, 19, 2, '#8a5a34'); rr(g, wx - 9, y - 10, 19, 1, '#b88450'); rr(g, wx - 1, y - 10, 3, 3, '#2e3036'); if (Math.abs(u) > 0.85) rr(g, x + (u > 0 ? 14 : -15), y - 9, 1, 1, '#b8c870');
    },
    g3_bag(g, x, y, t) {   // 沙包：剛放上來那一下晃得最大
      const u = since('bag', t), a = sin(u * 5) * 9 * Math.exp(-u * 0.7); shade(g, x, y, 26); rr(g, x - 13, y - 44, 3, 44, '#6a4a2c'); rr(g, x - 13, y - 44, 1, 44, '#9a7044'); rr(g, x - 13, y - 45, 20, 3, '#7a5636'); rr(g, x - 13, y - 45, 20, 1, '#b08250'); rr(g, x - 17, y - 2, 11, 2, '#5a3e24');
      const bx = x + 4 + a; BGX.line(g, x + 4, y - 42, bx, y - 32, '#d8c090', 1); for (let k = 0; k < 20; k++) { const w = k < 2 || k > 17 ? 5 : 7; rr(g, bx - w + a * k * 0.02, y - 32 + k, w * 2, 1, '#a8804e'); rr(g, bx - w + a * k * 0.02, y - 32 + k, 3, 1, '#c8a068'); rr(g, bx + w - 3 + a * k * 0.02, y - 32 + k, 3, 1, '#7a5a34'); } for (const k of [-27, -18]) rr(g, bx - 7, y + k, 14, 1, '#5a3e24');
    },
    g3_post(g, x, y) { post(g, x, y); },   // 木樁
    g3_palm(g, x, y, t) {   // 木樁上焦紅的掌印
      const u = since('palm', t); post(g, x, y); const c = u < 0.8 ? '#ff8a50' : '#8a1e14'; rr(g, x - 3, y - 14, 6, 5, c); for (let i = 0; i < 4; i++) rr(g, x - 3 + i * 1.6, y - 18 + (i === 0 || i === 3 ? 1 : 0), 1, 5, c); rr(g, x - 5, y - 13, 3, 2, c); rr(g, x - 2, y - 13, 4, 3, u < 0.8 ? '#ffe0a0' : '#5a100c');
      if (u < 3) glow(g, x, y - 13, 20, '#ff5030', 0.6 * (1 - u / 3)); smoke(g, x, y - 18, t, { n: 7, h: 24, a: 0.34, c: '#e8b0a0', w: 5 });
    },
    g3_stall(g, x, y, t) {   // 甜姑的糖水攤
      shade(g, x, y, 42, 4); table(g, x - 20, y - 15, 40, 15, '#a8683c', '#e88aa0'); ell(g, x - 8, y - 16, 8, 2, '#7a4a1c'); for (let k = 0; k < 7; k++) { const w = 8 - k * 0.4; rr(g, x - 8 - w, y - 24 + k, w * 2, 1, '#c87a34'); rr(g, x - 8 - w, y - 24 + k, 3, 1, '#f0b060'); } ell(g, x - 8, y - 24, 7, 1, '#f4e0c0'); smoke(g, x - 8, y - 26, t, { n: 8, h: 22, a: 0.42 }); for (const d of [6, 12]) { rr(g, x + d - 3, y - 19, 7, 2, '#ffffff'); rr(g, x + d - 2, y - 17, 5, 2, '#c8d0d8'); rr(g, x + d - 2, y - 20, 5, 1, '#e8a8b8'); }
      rr(g, x - 19, y - 44, 2, 30, '#7a5636'); rr(g, x + 17, y - 44, 2, 30, '#7a5636'); rr(g, x - 21, y - 47, 42, 9, '#f8e4b0'); rr(g, x - 21, y - 47, 42, 1, '#ffffff'); rr(g, x - 21, y - 39, 42, 1, '#b8904a');
      for (const [i, o] of [[0, 0], [1, 1], [2, 0], [3, 1]]) { const px = x - 17 + i * 9, py = y - 45 + o; rr(g, px, py, 6, 1, '#c03048'); rr(g, px + 2, py, 1, 5, '#c03048'); rr(g, px, py + 2 + (i % 2), 6, 1, '#c03048'); rr(g, px, py + 5, 6, 1, '#c03048'); if (i % 2) { rr(g, px, py + 1, 1, 4, '#c03048'); rr(g, px + 5, py + 1, 1, 4, '#c03048'); } }
    },
    g3_tab(g, x, y) { shade(g, x, y, 28, 4); table(g, x - 13, y - 13, 26, 13, '#8a5a38'); },   // 小方桌
    g3_tab2(g, x, y, t) { const u = Math.min(1, since('tab', t) / 0.3); shade(g, x, y, 30, 4); for (let k = 0; k < 26; k++) { const d = R0(k / 26 * 8 * u); rr(g, x - 13 + k, y - 13 + d, 1, 3, '#a06c46'); rr(g, x - 13 + k, y - 13 + d, 1, 1, '#c89468'); rr(g, x - 13 + k, y - 10 + d, 1, 1, '#6a4228'); } rr(g, x - 11, y - 10, 3, 10, '#7a4e30'); rr(g, x + 5, y - 2, 10, 3, '#7a4e30'); rr(g, x + 5, y - 2, 10, 1, '#a06c46'); },   // 桌腳斷了
    g3_pit(g, x, y, t) {   // 米袋摔出來的坑
      const u = since('pit', t); ell(g, x, y - 1, 17, 5, '#6a4e38'); ell(g, x, y, 14, 4, '#3e2c20'); ell(g, x, y + 1, 10, 2, '#2c1e16'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; rr(g, x + cos(a) * 18, y - 1 + sin(a) * 6, 3, 2, i % 2 ? '#8a6a4c' : '#a8845e'); } Village141.kit196.sack(g, x - 11, y + 1, 22, 15, '#d8c090'); rr(g, x - 4, y - 8, 8, 5, '#c04a38'); if (u < 1.5) smoke(g, x, y - 2, t, { n: 14, h: 20, a: 0.45 * (1 - u / 1.5), w: 26, c: '#c8b094' });
    },
    g3_shard(g, x, y) { for (let i = 0; i < 26; i++) { const px = x - 32 + hs(i, 11) * 64, py = y - 6 + hs(i, 12) * 14; rr(g, px, py + 1, 4, 1, 'rgba(0,0,0,0.2)'); rr(g, px, py, 2 + i % 3, 1, i % 4 ? '#f4f0e8' : '#7aa0c8'); if (i % 3 === 0) rr(g, px + 1, py - 1, 2, 1, '#ffffff'); } },   // 滿地的碎碗
    g3_bell(g, x, y, t) {   // 掛在門邊的小銅鈴
      const u = since('bell', t), a = sin(t * 2.2) * 0.8 + sin(u * 11) * 3 * Math.exp(-u * 1.1); rr(g, x - 4, y - 12, 9, 2, '#5a3a22'); rr(g, x, y - 10, 1, 3, '#c03028'); const bx = x + a; rr(g, bx - 1, y - 7, 3, 1, '#ffe8a0'); rr(g, bx - 2, y - 6, 5, 3, '#e0a838'); rr(g, bx - 3, y - 3, 7, 1, '#f8d070'); rr(g, bx - 2, y - 6, 1, 3, '#fff0b8'); rr(g, bx + 2, y - 6, 1, 3, '#a87420'); rr(g, bx + a * 0.3, y - 2, 1, 2, '#8a5a18'); rr(g, bx, y, 1, 4, '#c03028'); glow(g, x, y - 5, 14, '#ffd060', 0.2);
      if (u < 1.8) for (let i = 0; i < 2; i++) { const v = u / 1.4 - i * 0.25; if (v > 0 && v < 1) for (let k = 0; k < 26; k++) { const q = k / 26 * 6.283; al(g, (1 - v) * 0.7, () => rr(g, x + cos(q) * (5 + v * 22), y - 5 + sin(q) * (5 + v * 17), 1, 1, '#ffe8a8')); } }
    },
    g3_sign(g, x, y) {   // 雲來醫館的小木牌
      rr(g, x - 1, y - 32, 2, 3, '#5a4a3a'); rr(g, x - 7, y - 29, 14, 27, '#b8864e'); rr(g, x - 7, y - 29, 14, 1, '#e4b87c'); rr(g, x - 7, y - 29, 1, 27, '#d8a868'); rr(g, x + 6, y - 29, 1, 27, '#7e5830'); rr(g, x - 7, y - 3, 14, 1, '#6e4a28'); rr(g, x - 5, y - 27, 10, 23, '#f0dcb0');
      for (let i = 0; i < 4; i++) { const py = y - 26 + i * 5.6; rr(g, x - 3, py, 6, 1, '#2a2018'); rr(g, x - 3, py + 2, 6, 1, '#2a2018'); rr(g, x + (i % 2 ? -2 : 1), py, 1, 4, '#2a2018'); if (i % 2) rr(g, x - 3, py + 3, 6, 1, '#2a2018'); } rr(g, x + 2, y - 7, 2, 2, '#c03028');
    },
    g3_arrow(g, x, y) { rr(g, x - 13, y - 1, 26, 1, '#e8d8b0'); rr(g, x - 13, y, 26, 1, '#8a6a44'); rr(g, x + 13, y - 2, 2, 3, '#c8d0d8'); rr(g, x + 15, y - 1, 2, 1, '#f4f8fc'); for (let i = 0; i < 4; i++) { rr(g, x - 15 + i * 2, y - 3, 2, 2, '#ffffff'); rr(g, x - 15 + i * 2, y + 1, 2, 2, '#dce4ec'); } rr(g, x - 6, y - 2, 1, 4, '#c03028'); rr(g, x + 6, y - 2, 1, 4, '#c03028'); },   // 門楣上的白羽箭
    g3_lamp(g, x, y, t) { rr(g, x - 3, y - 1, 7, 2, 'rgba(0,0,0,0.3)'); glow(g, x, y - 7, 34, '#ffc060', 0.5 + 0.06 * sin(t * 5)); rr(g, x - 1, y - 14, 3, 2, '#5a4030'); rr(g, x - 4, y - 12, 9, 11, '#6a4a2c'); rr(g, x - 3, y - 11, 7, 9, '#ffd070'); rr(g, x - 1, y - 9, 3, 6, '#fff8d0'); rr(g, x - 4, y - 7, 9, 1, '#8a6238'); rr(g, x, y - 11, 1, 9, '#8a6238'); rr(g, x - 5, y - 1, 11, 1, '#4a3220'); },   // 門口的小燈
    g3_lamp2(g, x, y, t) { PR.g3_lamp(g, x, y, t); },   // 旁邊多掛的那一盞
    g3_bowl3(g, x, y) { for (const d of [-10, 0, 10]) { rr(g, x + d - 4, y - 1, 9, 1, 'rgba(0,0,0,0.3)'); rr(g, x + d - 4, y - 4, 9, 2, '#e8e0d0'); rr(g, x + d - 3, y - 2, 7, 1, '#b8ac98'); rr(g, x + d - 3, y - 4, 7, 1, '#c89048'); rr(g, x + d - 4, y - 3, 9, 1, '#5a78a8'); } },   // 桌上的三碗酒
    g3_coinrow7(g, x, y, t) { PR.g3_coinrow(g, x - 3, y, t, null, 7); },
    g3_coinrow(g, x, y, t, e, n = 6) { for (let i = 0; i < n; i++) { const px = x - 15 + i * 6; ell(g, px, y - 2, 2, 2, '#8a5a18'); ell(g, px, y - 3, 2, 2, '#e8b848'); rr(g, px, y - 3, 1, 1, '#6a4010'); if ((i + Math.floor(t * 1.5)) % n === 0) rr(g, px - 1, y - 5, 1, 1, '#fff8d0'); } },   // 排成一排的六枚（七枚）銅板
    g3_couplet(g, x, y) { for (const d of [-21, 17]) { rr(g, x + d, y, 5, 26, '#b02430'); rr(g, x + d, y, 5, 1, '#e8b848'); rr(g, x + d, y + 25, 5, 1, '#e8b848'); for (let k = 0; k < 5; k++) { rr(g, x + d + 1, y + 3 + k * 4 + (k > 2 ? 1 : 0), 3, 1, '#2a1410'); rr(g, x + d + 2, y + 2 + k * 4 + (k > 2 ? 1 : 0), 1, 3, '#2a1410'); } } },   // 門邊的對聯
    g3_flag(g, x, y, t) {   // 鎮遠鏢局的舊鏢旗
      rr(g, x - 4, y - 1, 9, 2, 'rgba(0,0,0,0.3)'); rr(g, x, y - 48, 2, 48, '#3e4248'); rr(g, x, y - 48, 1, 48, '#7a8088'); rr(g, x - 1, y - 52, 4, 5, '#c8ccd4'); rr(g, x, y - 53, 2, 1, '#ffffff');
      for (let i = 0; i < 26; i++) { const o = R0(sin(t * 3 - i * 0.35) * (i / 26) * 3), c = i % 9 < 4 ? '#a84a3a' : '#96402f'; rr(g, x + 2 + i, y - 46 + o, 1, i > 22 && i % 2 ? 15 : 18, c); rr(g, x + 2 + i, y - 46 + o, 1, 1, '#d8a060'); rr(g, x + 2 + i, y - 29 + o, 1, 1, '#d8a060'); if (i > 5 && i < 12) { rr(g, x + 2 + i, y - 42 + o, 1, 1, '#f0d8a0'); if (i % 3 === 0) rr(g, x + 2 + i, y - 42 + o, 1, 10, '#f0d8a0'); rr(g, x + 2 + i, y - 37 + o, 1, 1, '#f0d8a0'); } if (i > 13 && i < 21) { rr(g, x + 2 + i, y - 42 + o, 1, 1, '#f0d8a0'); rr(g, x + 2 + i, y - 33 + o, 1, 1, '#f0d8a0'); if (i % 3 === 1) rr(g, x + 2 + i, y - 41 + o, 1, 8, '#f0d8a0'); } } rr(g, x + 17, y - 38, 3, 2, '#5c241c');
    },
    g3_pot(g, x, y, t) { rr(g, x - 7, y, 14, 1, 'rgba(0,0,0,0.3)'); ell(g, x, y - 5, 6, 5, '#8a4a34'); ell(g, x - 1, y - 6, 4, 3, '#b06a4c'); rr(g, x - 3, y - 10, 7, 2, '#6a3424'); rr(g, x, y - 12, 1, 2, '#c88868'); rr(g, x + 6, y - 7, 3, 1, '#8a4a34'); rr(g, x + 8, y - 9, 2, 2, '#8a4a34'); rr(g, x - 9, y - 8, 1, 5, '#6a3424'); rr(g, x - 8, y - 9, 2, 1, '#6a3424'); rr(g, x - 8, y - 3, 2, 1, '#6a3424'); rr(g, x + 2, y - 10, 2, 1, '#e8c8a8'); smoke(g, x + 9, y - 10, t, { n: 5, h: 16, a: 0.32, w: 3 }); },   // 一壺春（壺口缺了一角）
    g3_yoke(g, x, y, t) {   // 挑著兩桶水（跟著少掌櫃走）
      const e = ent('player'); if (!e) return; const b = e.moving ? R0(sin(t * 9)) : 0, px = R0(e.x), py = R0(e.y) - 13; for (let i = -21; i <= 21; i++) rr(g, px + i, py + (Math.abs(i) > 12 ? 1 : 0) + (Math.abs(i) > 18 ? 1 + b * 0.5 : 0), 1, 2, i % 9 ? '#c89a5c' : '#9a7040');
      for (const d of [-19, 19]) { BGX.line(g, px + d, py + 2, px + d - 5, py + 8 + b, '#8a7048', 1); BGX.line(g, px + d, py + 2, px + d + 5, py + 8 + b, '#8a7048', 1); bucket(g, px + d, py + 7 + b); if (e.moving && sin(t * 9 + d) > 0.6) rr(g, px + d + 3, py + 5 + b, 1, 2, '#a8dcf4'); }
    },
    g3_redfog(g, x, y, t) { const e = ent('xueshou') || { x, y }; for (let i = 0; i < 3; i++) smoke(g, e.x - 10 + i * 10, e.y - 1, t + i * 1.7, { n: 11, h: 34, a: 0.38, w: 18, c: i % 2 ? '#d83040' : '#a81c34', v: 0.22 }); glow(g, e.x, e.y - 10, 30, '#ff3040', 0.22 + 0.05 * sin(t * 3)); },   // 血手的紅霧
    g3_steam(g, x, y, t) { const u = since('steam', t); if (u > 2.6) return; const k = 1 - u / 2.6; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, v = mod(u * 1.6 + hs(i, 1), 1), r = 3 + v * 26; al(g, 0.7 * k * (1 - v), () => ell(g, x + s * r, y - 14 - hs(i, 2) * 6 - v * 14 * hs(i, 3), 2 + v * 4, 1 + v * 3, i % 3 ? '#ffffff' : '#d8e4ec')); } },   // 謝夫噴出來的蒸汽
    g3_vine(g, x, y, t, e) {   // 地板縫裡鑽出來的藤蔓，接住掉下來的碗；收掉的時候縮回地板縫裡
      const u = Math.min(ease(since('vine', t) / 0.5), e && e.alpha != null ? e.alpha : 1), h = R0(17 * u); rr(g, x - 5, y, 11, 1, '#3a2418'); for (let k = 0; k <= h; k++) { const w = sin(k * 0.5 + t * 1.5) * 2; rr(g, x + w, y - k, 2, 1, '#4e9a3e'); rr(g, x + w, y - k, 1, 1, '#84cc60'); if (k % 5 === 3) { rr(g, x + w + (k % 2 ? 2 : -3), y - k, 3, 2, '#6abc4e'); rr(g, x + w + (k % 2 ? 2 : -3), y - k, 3, 1, '#a8e480'); } }
      if (u > 0.3) { const bx = x + sin(h * 0.5 + t * 1.5) * 2, by = y - h - 1; rr(g, bx - 5, by - 4, 11, 1, '#fffaf0'); rr(g, bx - 4, by - 3, 9, 2, '#dcd8cc'); rr(g, bx - 3, by - 1, 7, 1, '#a8a498'); rr(g, bx - 6, by - 2, 2, 3, '#6abc4e'); rr(g, bx + 6, by - 2, 2, 3, '#6abc4e'); }
    },
    g3_orbit(g, x, y, t) {   // 七點星光繞著少掌櫃轉
      const e = ent('player'); if (!e) return; const cx = R0(e.x), cy = R0(e.y) - 11; glow(g, cx, cy, 30, '#a8c8ff', 0.3); for (let i = 0; i < 7; i++) { const a = t * 1.5 + i / 7 * 6.283, px = cx + cos(a) * 18, py = cy + sin(a) * 7; for (let k = 1; k < 5; k++) al(g, 0.5 - k * 0.1, () => rr(g, cx + cos(a - k * 0.1) * 18, cy + sin(a - k * 0.1) * 7, 1, 1, '#b8d0ff')); star(g, R0(px), R0(py), '#ffe8a0', 2); }
    },
    g3_starfall(g, x, y, t) {   // 星光像水一樣流下來
      const u = since('starfall', t), k = Math.min(1, u / 1.2); g.save(); try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * k; const q = g.createLinearGradient(0, 0, 0, 180); q.addColorStop(0, '#6a8aff'); q.addColorStop(0.5, '#7090e0'); q.addColorStop(1, '#a8c0f0'); g.fillStyle = q; g.fillRect(0, 0, 320, 180); } finally { g.restore(); }
      for (let i = 0; i < 64; i++) { const px = hs(i, 1) * 320, v = 60 + hs(i, 2) * 70, L = 10 + hs(i, 3) * 22, py = mod(hs(i, 4) * 220 + t * v, 220) - 30; for (let j = 0; j < L; j += 2) al(g, k * (j / L) * 0.75, () => rr(g, px + sin((py + j) * 0.03 + i) * 3, py + j, 1, 2, i % 3 ? '#cfe0ff' : '#fff4c0')); if (i % 4 === 0) al(g, k, () => star(g, R0(px + sin((py + L) * 0.03 + i) * 3), R0(py + L), '#e0ecff', 2)); }
    },
    g3_leafPal: () => [['#8cc850', '#6aa83c', '#b0dc74', '#4c8a30'], ['#5c9c3a', '#437e2c', '#7cb850', '#2f6424'], ['#e08a2c', '#c85a20', '#f0b040', '#a84a1c'], ['#7c5c3c', '#5c422a', '#967250', '#4a3422']][State.season()],   // v235：心意那一晚一年四季都演得到，葉子照季節（冬天是枯葉，片數減半）
    g3_sweep(g, x, y, t) {   // 劍氣橫掃，落葉全被掃到牆邊
      const u = since('sweep', t), v = ease((u - 0.15) / 1.1); if (u < 0.75) { const k = u / 0.75; for (let i = -70; i <= 70; i++) { const a = i / 70, px = 60 + k * 230 - Math.abs(a) * 34, py = 116 + a * 46; al(g, (1 - k) * (1 - Math.abs(a)), () => { rr(g, px, py, 5, 1, '#ffffff'); rr(g, px - 9, py, 9, 1, '#a8d8ff'); }); } }
      const P = PR.g3_leafPal(), N = State.season() === 3 ? 32 : 64; for (let i = 0; i < N; i++) { const x0 = 60 + hs(i, 1) * 180, y0 = 84 + hs(i, 2) * 78, x1 = 150 + hs(i, 3) * 100, y1 = 54 + hs(i, 4) * 5, q = ease((v - hs(i, 5) * 0.25) / 0.75), px = x0 + (x1 - x0) * q, py = y0 + (y1 - y0) * q - sin(q * Math.PI) * 14; rr(g, px, py, i % 3 ? 2 : 3, q > 0 && q < 1 && sin(t * 14 + i) > 0 ? 2 : 1, P[i % 4]); }
    },
    g3_leaves(g) { const P = PR.g3_leafPal(), N = State.season() === 3 ? 32 : 64; for (let i = 0; i < N; i++) rr(g, 60 + hs(i, 1) * 180, 84 + hs(i, 2) * 78, i % 3 ? 2 : 3, 1, P[i % 4]); },   // 掃之前散了一地的落葉
    g3_leaf(g, x, y, t) { const P = PR.g3_leafPal(), e = ent('yan') || { x, y }, u = Math.min(1, since('leaf', t) / 2.6), px = e.x - 50 + u * 46, py = e.y - 34 + u * 30 + sin(u * 11) * 5; rr(g, px, py, 4, 2, P[0]); rr(g, px + 1, py - 1, 2, 1, P[2]); rr(g, px + 4, py + 1, 1, 1, P[3]); },   // 飄過他袖子旁邊的一片葉子
    g3_handfire(g, x, y, t) { const e = ent('player'); if (!e) return; const px = R0(e.x) + (e.face || 1) * 6, py = R0(e.y) - 9; glow(g, px, py - 3, 18, '#50e8c8', 0.55); flame(g, px - 2, py, 5, 8, t, 0, FOX); },   // 手心上的青色狐火
    g3_foxring(g, x, y, t) { const e = ent('jiu') || { x, y }, k = Math.min(1, since('foxring', t) / 0.7); glow(g, e.x, e.y - 6, 60, '#38d8b8', 0.4 * k); for (let i = 0; i < 9; i++) { const d = (i - 4) * 13 * k; flame(g, R0(e.x + d) - 3, R0(e.y) + 2, 6, 9 + (i % 3) * 3, t, i, FOX); } },   // 貼著瓦片燒過去的一排狐火
    g3_mirror(g, x, y, t) {   // 櫃檯後面那面古鏡（架在木架上）
      rr(g, x - 9, y - 1, 18, 2, 'rgba(0,0,0,0.3)'); rr(g, x - 9, y - 4, 18, 3, '#5a3820'); rr(g, x - 9, y - 4, 18, 1, '#8a5c38'); for (const d of [-9, 7]) { rr(g, x + d, y - 24, 2, 20, '#5a3820'); rr(g, x + d, y - 24, 1, 20, '#8a5c38'); } ell(g, x, y - 17, 8, 10, '#8a6a2c'); ell(g, x, y - 17, 7, 9, '#d8b058'); ell(g, x, y - 17, 6, 8, '#8ea8b4'); ell(g, x - 1, y - 19, 4, 5, '#b8d0d8'); BGX.line(g, x - 3, y - 13, x + 2, y - 22, '#e8f8ff', 1); if (sin(t * 1.3) > 0.7) rr(g, x + 3, y - 14, 2, 1, '#ffffff'); rr(g, x - 1, y - 28, 3, 2, '#d8b058');
    },
    g3_ghost(g, x, y, t) { PR.g3_mirror(g, x, y, t); const u = since('ghost', t); if (u > 3.4) return; const k = sin(Math.min(1, u / 3.4) * Math.PI), px = x - 3 + u * 1.6; al(g, k * 0.75, () => { rr(g, px - 1, y - 23, 3, 3, '#30303c'); rr(g, px - 2, y - 20, 5, 8, '#3c3c4a'); rr(g, px + 2, y - 22, 1, 1, '#c8d8e8'); }); glow(g, x, y - 17, 18, '#b8d0ff', 0.4 * k); },   // 鏡子裡很淡的影子
    g3_twin(g, x, y, t) { PR.g3_mirror(g, x, y, t); al(g, 0.85, () => { rr(g, x - 4, y - 19, 3, 3, '#e8c4a0'); rr(g, x - 4, y - 21, 3, 2, '#26202a'); rr(g, x - 4, y - 16, 3, 5, '#3a5a9a'); rr(g, x + 1, y - 20, 3, 3, '#f0d8c0'); rr(g, x + 1, y - 22, 3, 2, '#1a1a22'); rr(g, x + 1, y - 17, 3, 6, '#4a4a58'); }); glow(g, x, y - 17, 16, '#ffe0b0', 0.22); },   // 鏡子裡映著兩個人
    g3_shoes(g, x, y) { for (const d of [0, 8]) { rr(g, x - 7 + d, y - 1, 7, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 7 + d, y - 4, 3, 3, '#a8323c'); rr(g, x - 5 + d, y - 3, 5, 2, '#d04a50'); rr(g, x - 5 + d, y - 3, 5, 1, '#f08a88'); rr(g, x - 2 + d, y - 2, 1, 1, '#5a1a20'); rr(g, x - 7 + d, y - 5, 2, 1, '#e8c060'); } },   // 磨破的舞鞋
    g3_wok(g, x, y) { shade(g, x, y, 22); for (let k = 0; k < 8; k++) { const w = 10 * Math.sqrt(1 - Math.pow(1 - (k + 1) / 9, 2)); rr(g, x - w, y - 8 + k, w * 2, 1, '#3a3c42'); rr(g, x - w * 0.6, y - 8 + k, w * 0.6, 1, '#62666e'); } rr(g, x + 9, y - 2, 7, 2, '#6a4a2c'); for (let i = 0; i < 7; i++) rr(g, x - 14 + hs(i, 1) * 34, y + hs(i, 2) * 5, 2, 1, i % 2 ? '#7ab050' : '#e8a040'); },   // 掀翻在地上的鐵鍋
    g3_fish(g, x, y, t) { shade(g, x, y, 24); basket(g, x - 11, y, 22, 11, '#a8824a'); for (let i = 0; i < 5; i++) { const j = Math.max(0, sin(t * 4.2 + i * 1.7)) * (i % 2 ? 7 : 3), px = x - 9 + i * 4, py = y - 13 - j; ell(g, px + 1, py, 3, 1, '#c8d8e4'); rr(g, px - 1, py - 1, 4, 1, '#7a98ac'); rr(g, px + 4, py - 1, 1, 3, '#7a98ac'); rr(g, px - 1, py, 1, 1, '#1a2028'); } },   // 一簍還在跳的魚
    g3_pennant(g, x, y) { rr(g, x - 10, y - 1, 20, 2, 'rgba(0,0,0,0.25)'); rr(g, x - 1, y - 40, 2, 40, '#8a6238'); rr(g, x - 10, y - 38, 21, 2, '#c89a5c'); for (let k = 0; k < 26; k++) { const w = k < 19 ? 9 : 9 - (k - 18); rr(g, x - w, y - 36 + k, w * 2 + 1, 1, '#c02c30'); rr(g, x - w, y - 36 + k, 1, 1, '#f0c050'); rr(g, x + w, y - 36 + k, 1, 1, '#f0c050'); } for (let i = 0; i < 4; i++) { const py = y - 34 + i * 5; rr(g, x - 3, py, 7, 1, '#ffe8a0'); rr(g, x - 3, py + 2, 7, 1, '#ffe8a0'); rr(g, x + (i % 2 ? -2 : 1), py, 1, 4, '#ffe8a0'); } },   // 錦旗「雲來渡口」
    g3_rain(g, x, y, t) { rr(g, 0, 0, 320, 180, 'rgba(30,46,64,0.28)'); for (let i = 0; i < 150; i++) { const px = mod(hs(i, 1) * 360 - t * 70 * (0.8 + hs(i, 3) * 0.4), 360) - 20, py = mod(hs(i, 2) * 200 + t * 260 * (0.8 + hs(i, 3) * 0.4), 200) - 10; al(g, 0.5, () => { rr(g, px, py, 1, 4, '#c8dcec'); rr(g, px - 1, py + 4, 1, 3, '#c8dcec'); }); } for (let i = 0; i < 26; i++) { const u = mod(t * 1.8 + hs(i, 5), 1); al(g, 0.6 * (1 - u), () => rr(g, hs(i, 6 + R0(t * 1.8 + hs(i, 5) - u)) * 320 - u * 3, 130 + hs(i, 7) * 46, 2 + u * 6, 1, '#e0f0fc')); } },   // 大雨
    g3_coins(g, x, y, t) { const n = Math.min(12, 4 + Math.floor(since('coins', t) * 0.6)); rr(g, x - 5, y, 10, 1, 'rgba(0,0,0,0.3)'); for (let i = 0; i < n; i++) { const o = R0(sin(i * 2.3) * 0.8 + (i > 8 ? sin(t * 5) * 0.6 : 0)); rr(g, x - 3 + o, y - 2 - i * 2, 7, 2, '#c8902c'); rr(g, x - 3 + o, y - 2 - i * 2, 7, 1, '#f8d870'); rr(g, x + 2 + o, y - 1 - i * 2, 2, 1, '#8a5a18'); } },   // 銅板疊成的塔
    g3_bowls(g, x, y, t) { const e = ent('xiaoqi'); if (!e) return; for (let i = 0; i < 5; i++) { const px = R0(e.x) - 5 + sin(t * 2.4 + i * 0.4) * i * 0.7, py = R0(e.y) - 25 - i * 4; rr(g, px, py, 11, 1, '#fffaf0'); rr(g, px + 1, py + 1, 9, 2, i % 2 ? '#d8e4f0' : '#f0dcd0'); rr(g, px + 2, py + 3, 7, 1, '#a8a498'); rr(g, px + 1, py + 1, 1, 1, '#ffffff'); } },   // 頂在頭上的五個碗
    g3_tea(g, x, y, t) { cup(g, x - 6, y, t); cup(g, x + 6, y, t + 1); },   // 兩杯茶
    g3_sword(g, x, y) { rr(g, x - 13, y - 1, 5, 2, '#5a3a24'); rr(g, x - 8, y - 2, 2, 4, '#c8a050'); rr(g, x - 6, y - 1, 15, 2, '#b8c4d0'); rr(g, x - 6, y - 1, 15, 1, '#f0f8ff'); rr(g, x + 9, y - 1, 1, 1, '#b8c4d0'); rr(g, x + 9, y, 2, 1, '#8a96a4'); rr(g, x - 14, y - 1, 1, 3, '#a83028'); },   // 橫放在石桌上的斷劍
    g3_disc(g, x, y, t) { const e = ent('yaoguang') || { x, y }, px = R0(e.x) + (e.face || 1) * 9, py = R0(e.y) - 8; glow(g, px, py, 22, '#a0b8ff', 0.4); ell(g, px, py, 7, 5, '#8a5a24'); ell(g, px, py, 6, 4, '#d09a48'); ell(g, px, py, 4, 3, '#2c3460'); for (let i = 0; i < 7; i++) { const a = t * 0.5 + i / 7 * 6.283; rr(g, px + cos(a) * 3.4, py + sin(a) * 2.2, 1, 1, i % 2 ? '#fff0b0' : '#ffffff'); } },   // 璇璣星盤
    g3_charm(g, x, y, t) { const w = sin(t * 1.8) * 0.8; for (let k = 0; k < 17; k++) rr(g, x - 4 + (k > 9 ? w * (k - 9) / 7 : 0), y - 17 + k, 8, 1, k < 2 ? '#fff0a8' : '#f0cc58'); for (const [a, b, c, d] of [[-2, -15, 5, 1], [0, -14, 1, 4], [-3, -11, 5, 1], [1, -10, 1, 3], [-2, -7, 4, 1], [-1, -6, 1, 3], [-2, -3, 5, 1]]) rr(g, x + a, y + b, c, d, '#c02828'); glow(g, x, y - 9, 13, '#ffd860', 0.18 + 0.07 * sin(t * 2)); },   // 歪歪扭扭的鎮宅符
    g3_print(g, x, y) { for (let i = 0; i < 6; i++) { const px = x - 24 + i * 9, py = y + (i % 2 ? 3 : 0) - i; rr(g, px, py, 3, 2, '#4a3a2e'); rr(g, px - 1, py - 1, 1, 1, '#4a3a2e'); rr(g, px + 1, py - 2, 1, 1, '#4a3a2e'); rr(g, px + 3, py - 1, 1, 1, '#4a3a2e'); } },   // 泥地上的小腳印
    g3_fog(g, x, y, t) { for (let i = 0; i < 9; i++) { const w = 90 + hs(i, 1) * 90, px = mod(hs(i, 2) * 440 + t * (5 + hs(i, 3) * 6), 440) - 110, py = 92 + hs(i, 4) * 74; for (let k = 0; k < 5; k++) al(g, 0.1, () => rr(g, px + k * 7, py - 6 + k * 3, w - k * 14 + (k < 2 ? 0 : 20), 3, '#dce4ec')); } },   // 夜裡的霧
    g3_burst(g, x, y, t) {   // 鍋子往前一送，竄出去的火舌
      const u = since('burst', t); if (u > 2) return; const L = 74 * ease(u / 0.35), k = u > 1.3 ? 1 - (u - 1.3) / 0.7 : 1; glow(g, x + L * 0.6, y - 4, 74, '#ff9038', 0.6 * k);
      al(g, k, () => { for (let i = 0; i < L; i++) { const q = i / 74, e = L - i, h = (2 + q * 13) * (0.75 + 0.25 * sin(t * 22 - i * 0.4)) * (e < 16 ? Math.sqrt(e / 16) * (0.8 + 0.2 * sin(t * 30 + i * 1.7)) : 1), o = -q * 7 + sin(t * 14 - i * 0.25) * 2 * q; rr(g, x + i, y + o - h / 2, 1, h, '#e8501a'); rr(g, x + i, y + o - h * 0.34, 1, h * 0.68, '#ff9a30'); if (i < L * 0.8) rr(g, x + i, y + o - h * 0.17, 1, h * 0.34, '#fff0a0'); } for (let i = 0; i < 12; i++) { const v = mod(u * 1.7 + hs(i, 1), 1); rr(g, x + v * L * 1.2, y - 6 - v * 26 * hs(i, 2), 1, 1, '#ffd070'); } });
    },
    g3_owl(g, x, y, t) {   // 後院老樹枝上的貓頭鷹，偶爾眨一下眼睛（位置寫 { x: 0, y: 179 }，才不會被樹擋住）
      x = 270; y = 60;
      rr(g, x - 12, y, 25, 2, '#3a261c'); rr(g, x - 12, y, 25, 1, '#6a4a34'); ell(g, x, y - 6, 5, 6, '#4a3a2c'); ell(g, x, y - 6, 4, 5, '#9a8468'); ell(g, x, y - 4, 3, 3, '#d8c8a4'); for (const [a, c] of [[-1, -4], [1, -4], [0, -2]]) rr(g, x + a, y + c, 1, 1, '#8a7050');
      rr(g, x - 5, y - 14, 2, 3, '#4a3a2c'); rr(g, x + 4, y - 14, 2, 3, '#4a3a2c'); ell(g, x, y - 10, 5, 3, '#9a8468'); ell(g, x, y - 9, 4, 2, '#e8dcc0');
      const b = mod(t, 2.6) < 0.22; for (const d of [-4, 2]) { rr(g, x + d, y - 11, 3, 3, b ? '#8a7050' : '#ffd84a'); rr(g, x + d + (b ? 0 : 1), y - 10, b ? 3 : 1, 1, '#1a1410'); } rr(g, x, y - 9, 1, 2, '#c87828'); rr(g, x - 2, y - 1, 1, 2, '#c8a040'); rr(g, x + 2, y - 1, 1, 2, '#c8a040');
    },
    g3_map(g, x, y) { rr(g, x - 34, y - 12, 68, 24, 'rgba(226,212,184,0.16)'); for (let k = 0; k < 4; k++) for (let i = 0; i < 62; i++) rr(g, x - 31 + i, y - 9 + k * 6 + sin(i * 0.17 + k) * 2.4, 1, 1, i % 9 ? '#2a221e' : '#4a3e36'); BGX.line(g, x + 5, y - 11, x + 14, y + 10, '#2a221e', 1); ell(g, x + 14, y + 4, 4, 3, '#2a221e'); ell(g, x + 14, y + 4, 2, 1, '#8a7a68'); for (const [a, b] of [[-20, -4], [-8, 7], [-26, 5]]) { rr(g, x + a - 2, y + b, 5, 1, '#c84a38'); rr(g, x + a, y + b - 2, 1, 5, '#c84a38'); } },   // 炭筆畫在地上的岩層
    g3_sprout(g, x, y, t) { for (let i = 0; i < 26; i++) { const u = ease((since('sprout', t) - hs(i, 9) * 1.8) / 0.7), px = 110 + (i % 9) * 7 + (i > 13 ? 66 : 0) - (i % 9 > 6 ? 6 : 0), py = 106 + Math.floor(i / 9) * 10 + (i % 2) * 2, h = R0(6 * u); if (h < 1) continue; rr(g, px, py - h, 1, h, '#4e8a3a'); rr(g, px - 2, py - h, 2, 1, '#8ad060'); rr(g, px + 1, py - h - 1, 2, 1, '#a8e078'); if (u > 0.9 && sin(t * 3 + i) > 0.8) rr(g, px, py - h - 3, 1, 1, '#e8ffd8'); } },   // 田裡自己冒出來的芽
    g3_shop(g, x, y) { shade(g, x, y, 26); rr(g, x - 9, y - 22, 2, 22, '#6a4a2c'); rr(g, x + 8, y - 22, 2, 22, '#6a4a2c'); rr(g, x - 15, y - 31, 31, 16, '#8a5030'); rr(g, x - 14, y - 30, 29, 14, '#f4dcb0'); rr(g, x - 15, y - 31, 31, 1, '#c07a4c'); for (let i = 0; i < 4; i++) { const px = x - 12 + i * 7; rr(g, px, y - 28, 5, 1, '#c03048'); rr(g, px + 2, y - 28, 1, 6, '#c03048'); rr(g, px, y - 25, 5, 1, '#c03048'); if (i % 2) { rr(g, px, y - 28, 1, 6, '#c03048'); rr(g, px + 4, y - 28, 1, 6, '#c03048'); } rr(g, px, y - 22, 5, 1, '#c03048'); } for (let i = 0; i < 6; i++) rr(g, x - 9 + i * 3, y - 19, 2, 1, '#8a6a4a'); },   // 甜姑糖水．雲來分號
    g3_wind(g, x, y, t) { for (let i = 0; i < 16; i++) { const v = 150 + hs(i, 1) * 110, px = mod(hs(i, 2) * 420 + t * v, 420) - 60, py = 70 + hs(i, 3) * 96, L = 18 + hs(i, 4) * 26; al(g, 0.36, () => { for (let k = 0; k < L; k += 2) rr(g, px + k, py + sin(k * 0.12 + i) * 2, 2, 1, '#eef4fa'); }); } fall(g, t, 16, ['#c8884a', '#a8682c', '#e0a858'], { v: 26, dx: 150, sway: 8, big: 0.6, turn: true, top: 40 }); },   // 刮大風
    g3_iron(g, x, y, t) { rr(g, x - 1, y - 24, 2, 24, '#6a4a2c'); rr(g, x - 5, y - 24, 10, 1, '#8a6238'); rr(g, x + 3, y - 23, 1, 5, '#c8b080'); const a = R0(sin(t * 1.6)); rr(g, x + a, y - 18, 6, 9, '#5c6068'); rr(g, x + a, y - 18, 2, 9, '#9098a4'); rr(g, x + 5 + a, y - 16, 2, 5, '#5c6068'); rr(g, x + a + 1, y - 9, 3, 2, '#3e4248'); rr(g, x + a + 2, y - 15, 1, 5, '#3e4248'); },   // 爐子旁邊掛著的歪鐵片
  };
  Object.assign(Village141.PROP, PR);
  for (const k in PR) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });

  // ---------- 桃溪的河灘（海老大半夜拉你去抓魚）：有月亮的夜裡、對岸的樹林、鵝卵石灘（2026-12-26 從天剛亮改成夜裡；2026-12-28 重畫，樹和草跟著季節換） ----------
  const ct = (x) => 112 + sin(x * 0.021) * 4, cb = (x) => 140 + sin(x * 0.026 + 1) * 4, P = () => window.BG43;
  const shoal = (g, R, day, o = {}) => {
    const B = P(), ss = o.snow ? 3 : o.season || 0, S = { day: false, season: ss, snow: o.snow }, sn = o.snow ? B.snowPal(false) : null, H = B.hash;
    B.ditherGrad(g, 0, 94, ['#080e2a', '#121d44', '#20305c', '#3c4e7a']); B.stars(g, R, 64, 70, '#d0d8ff', '#ffe4a8'); B.ditherGlow(g, 232, 36, 58, '#ffe8b0', 0.3); B.moon(g, 232, 36, 12, '#fff6d8', '#f0dca8', '#18223e');
    B.cloud(g, 22, 24, 104, 11, '#8a94b8', '#4e5a88', '#2a3660'); B.cloud(g, 170, 54, 120, 9, '#98a0c0', '#525e8c', '#2c3862'); B.cloud(g, 268, 14, 60, 7, '#7e88ae', '#46527e', '#28345c');
    B.peaks(g, R, 90, 40, '#22305a', { lit: '#3a4a76', dark: '#152042', mist: '#6474a2', mistH: 16, mistA: 0.42, count: 4, snow: sn ? sn[2] : null });
    // 對岸的草坡和樹林：月光從右邊上頭照下來
    B.bankGrass(g, (x) => 90 + sin(x / 40) * 2, (x) => ct(x), { ...S, seed: 14, hz: 72 });
    const lf = B.leafPal('green', ss, false), pf = ss === 0 ? B.leafPal('peach', 0, false) : ss === 2 ? B.leafPal('maple', 2, false) : lf, fr = (q) => q && q.map((c) => B.mix(c, '#2a3a62', 0.4));
    for (const [x, y, h, s] of [[30, 94, 34, 4], [66, 93, 30, 6], [102, 95, 34, 3], [136, 93, 28, 8], [170, 94, 34, 5], [214, 93, 30, 7], [252, 95, 36, 9], [286, 93, 30, 2]]) B.bough(g, x, y, h, '#221e2e', { seed: s, leaf: fr(s % 3 ? lf : pf), snow: sn, depth: 3, size: h * 0.22, w: 2.6 });
    for (const [x, y, h, s, d] of [[8, 104, 62, 11, 0.12], [84, 101, 46, 14, -0.06], [156, 101, 44, 12, 0.08], [272, 102, 50, 17, 0.06], [312, 105, 64, 13, -0.12]]) { g.save(); g.globalAlpha = 0.36; for (let k = 0; k < 4; k++) rr(g, x - h * 0.4 + k * 3, y - 1 + k, h * 0.8 - k * 4, 1, '#050a16'); g.restore(); B.bough(g, x, y, h, '#2a2230', { seed: s, leaf: s === 14 || s === 17 ? pf : lf, snow: sn, lean: d, depth: 3, size: h * 0.21, w: 4 }); }
    // 溪水：月光、兩岸的倒影
    B.brook(g, ct, cb, ['#0e1a3a', '#182a52', '#263e6c', '#385484', '#5e80ac', '#b4c6de'], { seed: 6, bed: '#56607c', n: 1.1 }); B.flipAt(g, ct, 24, { a: 0.62, tint: '#16264e', ta: 0.34, seed: 5, sq: 1.9 }); moonPath(g);
    // 石灘：濕的石頭會反光，兩邊有大石頭、蘆葦、沖上來的枯木
    B.shingle(g, (x) => cb(x), { day: false, snow: o.snow, seed: 7, hz: 98 }); for (let x = 0; x < 320; x++) rr(g, x, R0(cb(x)) - 1, 1, 1, B.vnoise(x * 0.14, 3, 4) > 0.4 ? '#c0cce0' : '#6a82ac');
    for (const [x, y, w, h, c] of [[12, 150, 24, 13, 0], [34, 154, 15, 8, 1], [60, 148, 11, 6, 0], [228, 148, 12, 6, 1], [286, 151, 18, 10, 1], [308, 158, 28, 15, 0]]) { g.save(); g.globalAlpha = 0.4; rr(g, x - w * 0.5, y, w * 1.1, 2, '#050a14'); g.restore(); B.reliefShape(g, [[x - w * 0.56, y + 1], [x - w * 0.5, y - h * 0.6], [x - w * 0.16, y - h], [x + w * 0.24, y - h * 0.92], [x + w * 0.52, y - h * 0.4], [x + w * 0.58, y + 1]], B.rampOf(c ? '#59617a' : '#4c546e'), { r: 6, tex: (a, b, t) => t + (B.vnoise(a * 0.22, b * 0.3, x) - 0.5) * 0.5 }); if (sn) for (let i = -0.42; i < 0.4; i += 1 / w) rr(g, x + i * w, y - h * (1 - Math.pow(Math.abs(i + 0.04) * 2, 2.4) * 0.8) - 1 + H(R0(i * w), x, 3), 1, 2, sn[4]); }
    B.limb(g, [[242, 176], [262, 171], [284, 172], [300, 167]], 5, 2, '#5c5668'); B.limb(g, [[270, 171], [276, 164], [284, 161]], 2, 1, '#5c5668'); B.limb(g, [[252, 174], [248, 167]], 2, 1, '#5c5668');   // 沖上岸的枯木
    B.reedBed(g, 0, 26, () => 176, { ...S, h: 34, n: 15, seed: 4, deep: 5 }); B.reedBed(g, 298, 322, () => 177, { ...S, h: 36, n: 15, seed: 8, deep: 5 });
  };
  // 月亮照在溪上的一道光
  const moonPath = (g) => { const B = P(); for (let x = 200; x < 264; x++) for (let y = R0(ct(x)); y < R0(cb(x)); y++) { const u = (y - ct(x)) / (cb(x) - ct(x)), d = Math.abs(x - 232 + sin(y * 1.7) * 2) / (11 + u * 10); if (d < 1 && B.hash((x + (y & 1) * 2) >> 2, y, 9) > 0.42 + d * 0.56) rr(g, x, y, 1, 1, d < 0.4 ? '#fff0c8' : d < 0.7 ? '#d0c8b4' : '#8c9cbc'); } };
  Village141.paint('g3_creek', '桃溪的河灘', shoal); Stage140.MAP.g3_creek = 1;
  Village141.live.g3_creek = { back(g, t) { for (let i = 0; i < 30; i++) { const x = mod(hs(i, 31) * 340 - t * (8 + hs(i, 33) * 7), 340) - 10, y = ct(x) + 3 + hs(i, 32) * (cb(x) - ct(x) - 5); al(g, 0.45, () => rr(g, x, y, 5 + hs(i, 34) * 6, 1, i % 3 ? '#7c94bc' : '#d8c8a0')); } for (let x = 0; x < 320; x += 2) if (sin(x * 0.2 + t * 1.6) > 0.2) rr(g, x, cb(x) + 1 + sin(t * 1.2 + x * 0.05), 2, 1, '#8c9cbc'); } };
  Stage140.SPOT.g3_creek = Object.assign({}, Stage140.SPOT.glade, { door: { x: -16, y: 160 } });
  // 孫婆婆的房間（心意那一場在她房裡說）：左邊一架茶罐、中間格子窗、右邊架子床，床前一只打開的木箱
  const dz = (x, y) => ((x + y) % 2 ? 0.05 : -0.05) + (hs(x, y) - 0.5) * 0.16;   // 燈光邊緣用點點過渡
  const room = (g, R) => {
    const B = P();
    for (let y = 0; y < 108; y++) for (let x = 0; x < 320; x++) { const n = B.vnoise(x * 0.05, y * 0.09, 5), d = Math.hypot((x - 168) / 190, (y - 96) / 120) + dz(x, y); rr(g, x, y, 1, 1, d < 0.42 ? (n > 0.55 ? '#c8a478' : '#bc986c') : d < 0.72 ? (n > 0.55 ? '#a88660' : '#9c7a56') : (n > 0.55 ? '#846648' : '#785c42')); }
    for (let x = 0; x < 320; x += 13) { rr(g, x, 76, 13, 32, (x / 13) % 2 ? '#6a4630' : '#724c34'); rr(g, x, 76, 1, 32, '#4a2e20'); rr(g, x + 1, 76, 1, 32, '#8a6042'); } rr(g, 0, 74, 320, 3, '#8e6444'); rr(g, 0, 77, 320, 1, '#4a2e20');
    rr(g, 0, 0, 320, 9, '#4e3022'); rr(g, 0, 7, 320, 2, '#6e4630'); rr(g, 0, 9, 320, 1, '#2e1c14'); for (const x of [0, 98, 196, 312]) { rr(g, x, 9, 8, 99, '#5e3a28'); rr(g, x, 9, 2, 99, '#7e5438'); rr(g, x + 7, 9, 1, 99, '#38221a'); }
    for (let y = 108; y < 180; y++) { const u = (y - 108) / 72; for (let x = 0; x < 320; x++) { const px = (x - 160) / (0.75 + u * 0.55), k = Math.floor((px + 400) / 17), e = mod(px + 400, 17), n = B.vnoise(px * 0.22 + k * 9, y * 0.05, 11); const d = Math.hypot((x - 166) / 170, (y - 134) / 62) + dz(x, y); rr(g, x, y, 1, 1, e < 1 ? '#4a3022' : d < 0.55 ? (n > 0.55 ? '#a87850' : '#9c6e48') : d < 0.95 ? (n > 0.55 ? '#8a6040' : '#7e563a') : (n > 0.55 ? '#6c4a34' : '#62422e')); } }
    rr(g, 0, 106, 320, 3, '#4a2e20'); rr(g, 0, 109, 320, 2, 'rgba(0,0,0,0.25)');
    // 格子窗：外面是夜空
    rr(g, 118, 24, 66, 46, '#4a2e20'); rr(g, 120, 26, 62, 42, '#7e5438'); B.ditherGrad(g, 30, 64, ['#141c40', '#24305c', '#3a4676']); rr(g, 120, 26, 62, 4, '#7e5438'); rr(g, 120, 64, 62, 4, '#7e5438');
    for (const [x0, x1] of [[0, 120], [182, 320]]) for (let y = 30; y < 64; y++) for (let x = x0; x < x1; x++) { const n = B.vnoise(x * 0.05, y * 0.09, 5), d = Math.hypot((x - 168) / 190, (y - 96) / 120) + dz(x, y); rr(g, x, y, 1, 1, d < 0.42 ? (n > 0.55 ? '#c8a478' : '#bc986c') : d < 0.72 ? (n > 0.55 ? '#a88660' : '#9c7a56') : (n > 0.55 ? '#846648' : '#785c42')); }
    for (const x of [0, 98, 196, 312]) { rr(g, x, 28, 8, 40, '#5e3a28'); rr(g, x, 28, 2, 40, '#7e5438'); rr(g, x + 7, 28, 1, 40, '#38221a'); }
    rr(g, 118, 24, 2, 46, '#4a2e20'); rr(g, 182, 24, 2, 46, '#4a2e20'); ell(g, 166, 40, 5, 5, '#f8f0d0'); ell(g, 165, 39, 3, 3, '#fffbe8'); for (let i = 0; i < 12; i++) rr(g, 122 + hs(i, 3) * 56, 32 + hs(i, 4) * 24, 1, 1, '#c8d4f8');
    for (const x of [135, 150, 165]) rr(g, x, 30, 2, 34, '#6a4430'); rr(g, 122, 46, 58, 2, '#6a4430'); rr(g, 114, 69, 74, 4, '#8e6444'); rr(g, 114, 72, 74, 1, '#4a2e20');
    // 茶罐架
    rr(g, 18, 34, 66, 82, '#3a2218'); rr(g, 20, 36, 62, 78, '#5a3826'); for (let k = 0; k < 4; k++) { const y = 54 + k * 19; rr(g, 20, y, 62, 3, '#8a5e40'); rr(g, 20, y + 3, 62, 1, '#38221a'); if (k > 2) continue; for (let i = 0; i < 5; i++) { const x = 24 + i * 12, c = ['#7c9474', '#b8784c', '#d8ccb0', '#6c86a0', '#a85848'][(i + k * 2) % 5]; rr(g, x, y - 11, 8, 11, c); rr(g, x, y - 11, 2, 11, sh(c, 0.25)); rr(g, x + 7, y - 11, 1, 11, sh(c, -0.3)); rr(g, x + 1, y - 13, 6, 2, sh(c, -0.25)); rr(g, x + 2, y - 7, 4, 4, '#f0e4c8'); rr(g, x + 3, y - 6, 2, 1, '#4a2e20'); } } rr(g, 26, 100, 22, 11, '#a88454'); rr(g, 26, 100, 22, 2, '#c8a470'); rr(g, 54, 97, 22, 14, '#8a6a44'); rr(g, 54, 97, 22, 2, '#b08c5c'); rr(g, 16, 116, 70, 2, 'rgba(0,0,0,0.3)');
    // 架子床：兩邊紮起來的帳子、疊好的棉被
    rr(g, 212, 22, 96, 106, 'rgba(0,0,0,0.22)'); rr(g, 210, 20, 98, 8, '#6e3e28'); rr(g, 210, 20, 98, 2, '#9a6040'); rr(g, 210, 27, 98, 1, '#3a2016'); for (let i = 0; i < 9; i++) { rr(g, 215 + i * 10, 28, 6, 3, '#8a5236'); rr(g, 217 + i * 10, 31, 2, 1, '#c89058'); }
    rr(g, 216, 32, 86, 64, '#5c4438'); for (let x = 216; x < 302; x += 3) rr(g, x, 32, 1, 64, '#6a5042'); rr(g, 214, 96, 90, 10, '#e4d8c4'); rr(g, 214, 96, 90, 2, '#f8f0e0'); rr(g, 272, 88, 26, 9, '#e8e0d0'); rr(g, 272, 88, 26, 3, '#fff8ea'); rr(g, 274, 94, 22, 1, '#a85848'); rr(g, 218, 84, 44, 13, '#a84848'); rr(g, 218, 84, 44, 3, '#cc6c60'); rr(g, 218, 90, 44, 1, '#7c3034'); for (let i = 0; i < 6; i++) { rr(g, 222 + i * 7, 86 + (i % 2) * 6, 2, 2, '#f0c878'); rr(g, 223 + i * 7, 87 + (i % 2) * 6, 1, 1, '#fff0c0'); }
    rr(g, 210, 106, 98, 20, '#7a4a30'); rr(g, 210, 106, 98, 2, '#a86c48'); for (let i = 0; i < 4; i++) { rr(g, 215 + i * 23, 111, 19, 11, '#5e3624'); rr(g, 216 + i * 23, 112, 17, 9, '#8a5838'); rr(g, 222 + i * 23, 115, 5, 3, '#c08850'); } rr(g, 210, 125, 98, 1, '#38201a');
    for (const [x, d] of [[210, 1], [294, -1]]) { rr(g, d > 0 ? 210 : 304, 28, 4, 98, '#7e4a30'); rr(g, d > 0 ? 210 : 304, 28, 1, 98, '#a86c48'); for (let y = 31; y < 104; y++) { const w = y < 74 ? 14 - Math.abs(y - 40) * 0.12 - Math.max(0, y - 52) * 0.36 : 5 + (y - 74) * 0.2, X = d > 0 ? 214 : 304 - w; for (let i = 0; i < w; i++) rr(g, X + i, y, 1, 1, i % 4 === 0 ? '#8094a0' : i % 4 === 1 ? '#c0ccd0' : '#a4b4bc'); } rr(g, d > 0 ? 213 : 297, 73, 8, 2, '#c84c48'); rr(g, d > 0 ? 215 : 301, 75, 2, 6, '#e8b848'); }
    // 地毯、箱子、小几（上面一盞油燈、一把茶壺）
    ell(g, 164, 158, 76, 15, '#4c3428'); ell(g, 164, 157, 75, 14, '#7c4840'); ell(g, 164, 157, 69, 12, '#c09868'); ell(g, 164, 157, 66, 11, '#8c5048'); ell(g, 164, 157, 40, 6, '#9c6050');
    rr(g, 104, 129, 46, 3, 'rgba(0,0,0,0.3)'); rr(g, 106, 114, 42, 16, '#7a3c2c'); rr(g, 106, 114, 42, 2, '#a85c40'); rr(g, 106, 121, 42, 1, '#54281e'); for (const x of [106, 144]) { rr(g, x, 114, 4, 16, '#c89048'); rr(g, x, 114, 1, 16, '#f0c878'); } rr(g, 124, 118, 6, 6, '#e0b050'); rr(g, 126, 120, 2, 3, '#4a2e20'); rr(g, 108, 111, 38, 4, '#2e1a14'); rr(g, 110, 110, 13, 4, '#c8bca8'); rr(g, 125, 109, 10, 5, '#5a7894'); rr(g, 136, 110, 8, 4, '#c03c3c'); rr(g, 106, 96, 42, 14, '#8a4634'); rr(g, 106, 96, 42, 2, '#b86c4c'); rr(g, 108, 99, 38, 10, '#642e22'); for (const x of [106, 144]) rr(g, x, 96, 4, 14, '#c89048');
    rr(g, 168, 128, 34, 2, 'rgba(0,0,0,0.3)'); rr(g, 168, 108, 34, 3, '#9a6444'); rr(g, 168, 108, 34, 1, '#c89066'); for (const x of [170, 197]) { rr(g, x, 111, 3, 18, '#70442e'); rr(g, x, 111, 1, 18, '#9a6444'); } rr(g, 172, 119, 26, 2, '#70442e'); ell(g, 178, 104, 5, 4, '#8a5a40'); ell(g, 177, 103, 3, 2, '#b88060'); rr(g, 183, 102, 3, 1, '#8a5a40'); rr(g, 176, 99, 4, 1, '#5a3626'); rr(g, 191, 106, 7, 2, '#c89048'); rr(g, 194, 101, 2, 5, '#a87038'); rr(g, 192, 100, 6, 1, '#e0b050');
  };
  Village141.paint('g3_room', '孫婆婆的房間', room); Stage140.MAP.g3_room = 1;
  Village141.live.g3_room = { back(g, t) { const k = sin(t * 7) * 0.5 + sin(t * 11.3) * 0.5; glow(g, 195, 97, 70, '#ffc060', 0.3 + k * 0.03); glow(g, 195, 97, 18, '#ffe0a0', 0.5 + k * 0.06); rr(g, 194, 96 - (k > 0.3 ? 1 : 0), 2, 4 + (k > 0.3 ? 1 : 0), '#ffd060'); rr(g, 194, 98, 1, 2, '#fff8d8'); smoke(g, 184, 100, t, 3); } };
  Stage140.SPOT.g3_room = Object.assign({}, Stage140.SPOT.glade, { door: { x: -16, y: 160 }, mid: { x: 146, y: 154 }, midR: { x: 186, y: 154 } });
})();
// ---------- 夥伴專屬支線 ----------
// 夥伴支線要用的東西：放在地上的道具（走位表寫 ['put', 'p:g4…', 位置]，跟 v197festbg 的 p:bowl 一樣當成人放上場），和呂布的赤兔（外觀寫 { beast157: 'g4horse' }，會走會跑）
(function () {
  const { rr, sh, ell, table, plate, smoke } = Village141.kit196, R0 = Math.round, sin = Math.sin;
  const line = (g, a, b, c, d, col, w) => BGX.line(g, a, b, c, d, col, w || 1);
  const shade = (g, x, y, w) => rr(g, x - w / 2, y, w, 2, 'rgba(0,0,0,0.28)');
  const cup = (g, x, y) => { rr(g, x - 2, y - 3, 5, 1, '#fffaf0'); rr(g, x - 2, y - 2, 5, 1, '#d8d2c4'); rr(g, x - 1, y - 1, 3, 1, '#a8a498'); };
  const jar = (g, x, y, c) => { for (let k = 0; k < 9; k++) { const w = 3 + sin((k + 1) / 10 * Math.PI) * 2.4; rr(g, x - w, y - 9 + k, w * 2, 1, c); rr(g, x - w, y - 9 + k, 1, 1, sh(c, 0.35)); rr(g, x + w - 1, y - 9 + k, 1, 1, sh(c, -0.35)); } rr(g, x - 3, y - 12, 6, 3, '#c83a30'); rr(g, x - 3, y - 12, 6, 1, '#e86a58'); rr(g, x - 2, y - 7, 4, 4, '#e8d8a8'); rr(g, x - 1, y - 6, 2, 2, '#a03a2c'); };
  const stool = (g, x, y) => { shade(g, x, y, 14); rr(g, x - 6, y - 7, 12, 2, '#a8744a'); rr(g, x - 6, y - 7, 12, 1, '#c8946a'); rr(g, x - 5, y - 5, 2, 5, '#7a5032'); rr(g, x + 3, y - 5, 2, 5, '#7a5032'); };
  const mist = (i, t) => 0.16 + 0.05 * sin(t * 0.7 + i * 1.7);
  Village141.props198 = Object.assign(Village141.props198 || {}, {
    // 磚砌的爐子（打鐵的人站在右邊，鐵砧是打鐵的動作自己畫的）
    g4forge(g, x, y, t) {
      shade(g, x - 14, y, 28);
      for (let k = 0; k < 18; k++) { const w = 10 + (k > 13 ? 1 : 0) - (k < 3 ? 2 : 0); rr(g, x - 14 - w, y - 18 + k, w * 2, 1, k % 4 === 3 ? '#4a3a34' : '#7a5a4c'); rr(g, x - 14 - w, y - 18 + k, 1, 1, '#a07a66'); }
      rr(g, x - 20, y - 12, 12, 9, '#2a1410'); const f = sin(t * 9) * 1.4; rr(g, x - 19, y - 8 - f * 0.5, 10, 5 + f * 0.5, '#e85a20'); rr(g, x - 17, y - 9 - f, 6, 5, '#ffb040'); rr(g, x - 15, y - 8, 2, 3, '#fff0b0');
      g.globalAlpha = 0.14 + 0.05 * sin(t * 7); ell(g, x - 14, y - 7, 17, 10, '#ff9040'); g.globalAlpha = 1;
      smoke(g, x - 14, y - 19, t, { n: 6, h: 22, a: 0.26, w: 6 });
    },
    // 三罈酒
    g4jars(g, x, y) { shade(g, x, y, 26); jar(g, x - 8, y - 1, '#9a5a38'); jar(g, x + 8, y - 1, '#9a5a38'); jar(g, x, y + 1, '#a86840'); },
    g4jar(g, x, y) { shade(g, x, y, 12); jar(g, x, y, '#9a5a38'); },
    // 冒著熱氣的砂鍋
    g4pot(g, x, y, t) { shade(g, x, y, 16); for (let k = 0; k < 7; k++) { const w = 7 - (k > 4 ? k - 4 : 0); rr(g, x - w, y - 7 + k, w * 2, 1, '#8a5a40'); rr(g, x - w, y - 7 + k, 1, 1, '#b8826a'); } rr(g, x - 8, y - 8, 16, 1, '#c89a7a'); rr(g, x - 6, y - 10, 12, 2, '#7a4a34'); rr(g, x - 1, y - 12, 3, 2, '#5a3424'); smoke(g, x, y - 12, t, { n: 7, h: 20, a: 0.4, w: 5 }); },
    // 大鍋粥（施粥用，擺在矮架上）
    g4vat(g, x, y, t) { shade(g, x, y, 30); table(g, x - 15, y - 9, 30, 10, '#7a5032'); for (let k = 0; k < 9; k++) { const w = 12 - (k > 5 ? (k - 5) * 1.5 : 0); rr(g, x - w, y - 18 + k, w * 2, 1, '#3a3a40'); rr(g, x - w, y - 18 + k, 1, 1, '#6a6a74'); } rr(g, x - 13, y - 19, 26, 1, '#5a5a64'); rr(g, x - 11, y - 20, 22, 2, '#fbf6ea'); line(g, x + 5, y - 20, x + 12, y - 29, '#a87848'); smoke(g, x, y - 21, t, { n: 9, h: 24, a: 0.42, w: 9 }); },
    // 小桌上兩只酒杯
    g4cups(g, x, y) { shade(g, x, y, 26); table(g, x - 12, y - 11, 24, 12, '#8a5a38'); cup(g, x - 6, y - 11); cup(g, x + 6, y - 11); },
    // 小桌上一排茶杯
    g4tea(g, x, y, t) { shade(g, x, y, 40); table(g, x - 19, y - 11, 38, 12, '#8a5a38'); for (let i = 0; i < 5; i++) cup(g, x - 14 + i * 6, y - 11); rr(g, x + 13, y - 16, 5, 5, '#8a5a40'); rr(g, x + 18, y - 15, 1, 2, '#8a5a40'); smoke(g, x + 15, y - 17, t, { n: 5, h: 14, a: 0.3 }); },
    // 桌上的兩只酒杯（擺在後院石桌、屋頂上）、一只酒杯
    g4cup2(g, x, y) { cup(g, x - 6, y); cup(g, x + 6, y); },
    g4cup1(g, x, y) { cup(g, x, y); },
    // 後院石桌上的東西：站位在桌腳前面一點，畫在桌面上
    g4cupT(g, x, y) { for (const q of [-6, 5]) { rr(g, x + q - 1, y - 19, 4, 3, '#6a3420'); rr(g, x + q - 1, y - 19, 4, 1, '#f0d890'); rr(g, x + q - 2, y - 19, 1, 2, '#3e1c10'); rr(g, x + q, y - 16, 2, 1, '#3e1c10'); } },
    g4bowlT(g, x, y) { rr(g, x - 3, y - 19, 7, 1, '#fff6d8'); rr(g, x - 4, y - 19, 1, 2, '#3e1c10'); rr(g, x + 4, y - 19, 1, 2, '#3e1c10'); rr(g, x - 3, y - 18, 7, 2, '#7a3c24'); rr(g, x - 2, y - 16, 5, 1, '#4a2214'); },
    g4bowlT2(g, x, y) { Village141.props198.g4bowlT(g, x, y); },
    // 剛挖開的土坑和一只陶罐；繫在樹枝上的小銅鈴；掛著的小鐮刀；門上一新一舊兩張符
    g4clay(g, x, y) { ell(g, x, y - 1, 10, 3, '#5a3e24'); ell(g, x, y - 1, 7, 2, '#3a2614'); rr(g, x - 13, y - 3, 6, 3, '#7a5a38'); rr(g, x - 12, y - 4, 4, 1, '#9a7850'); rr(g, x + 8, y - 2, 5, 2, '#7a5a38'); for (let k = 0; k < 7; k++) { const w = 3 + (k > 1 && k < 6 ? 1 : 0); rr(g, x - w, y - 8 + k, w * 2, 1, '#a86a44'); rr(g, x - w, y - 8 + k, 1, 1, '#d09a70'); } rr(g, x - 3, y - 9, 6, 1, '#6a3c22'); },
    g4bell(g, x, y, t) { y -= 36; const d = R0(sin(t * 3) * 1.4); line(g, x, y - 8, x + d, y - 3, '#e84030'); line(g, x + 1, y - 8, x + d + 1, y - 3, '#a82018'); rr(g, x + d - 3, y - 3, 7, 5, '#5a3a14'); rr(g, x + d - 2, y - 4, 5, 5, '#e8b840'); rr(g, x + d - 1, y - 4, 2, 3, '#fff0a0'); rr(g, x + d + 2, y - 2, 1, 3, '#a87820'); rr(g, x + d, y + 1, 1, 1, '#5a3a14'); },
    g4sickle(g, x, y) { rr(g, x, y - 10, 1, 2, '#3a2a1a'); line(g, x, y - 8, x + 1, y, '#5a3a24', 2); rr(g, x, y - 5, 2, 2, '#2a2420'); line(g, x, y - 9, x - 5, y - 8, '#c8d0d8'); line(g, x - 5, y - 8, x - 7, y - 4, '#e8eef4'); },
    g4fu(g, x, y) { rr(g, x - 7, y - 10, 5, 10, '#e8c860'); line(g, x - 6, y - 8, x - 3, y - 3, '#b03a2c'); rr(g, x - 5, y - 3, 2, 1, '#b03a2c'); rr(g, x + 2, y - 11, 5, 11, '#ffe080'); rr(g, x + 4, y - 10, 1, 8, '#c02a20'); rr(g, x + 3, y - 8, 3, 1, '#c02a20'); rr(g, x + 3, y - 5, 3, 1, '#c02a20'); g.globalAlpha = 0.16; ell(g, x + 4, y - 6, 8, 8, '#ffe8a0'); g.globalAlpha = 1; },
    g4bowl(g, x, y) { rr(g, x - 5, y - 5, 11, 1, '#2a3a58'); rr(g, x - 4, y - 5, 9, 1, '#fffaf0'); rr(g, x - 4, y - 4, 9, 2, '#5a7eb0'); rr(g, x - 4, y - 3, 9, 1, '#e8eef6'); rr(g, x - 3, y - 2, 7, 1, '#3a5480'); rr(g, x - 2, y - 1, 5, 1, '#22304a'); rr(g, x - 3, y - 5, 7, 1, '#e0c088'); },
    // 烤肉的炭火架
    g4grill(g, x, y, t) { shade(g, x, y, 26); for (const d of [-10, 9]) { line(g, x + d, y, x + d, y - 13, '#5a3a24'); } line(g, x - 12, y - 13, x + 12, y - 13, '#8a8a92'); rr(g, x - 8, y - 16, 16, 6, '#a8582c'); rr(g, x - 8, y - 16, 16, 1, '#d88a48'); rr(g, x - 8, y - 11, 16, 1, '#6a3418'); rr(g, x - 10, y - 4, 20, 4, '#3a2a24'); for (let k = 0; k < 6; k++) rr(g, x - 8 + k * 3, y - 5 - (Math.floor(t * 6 + k * 1.7) % 3), 2, 3, k % 2 ? '#ffb040' : '#e85a20'); g.globalAlpha = 0.13 + 0.04 * sin(t * 7); ell(g, x, y - 6, 20, 12, '#ff9040'); g.globalAlpha = 1; smoke(g, x, y - 17, t, { n: 7, h: 22, a: 0.3, w: 8 }); },
    // 小桌上的藥箱和藥包；錢袋；六枚刻字的銅板；疊成一座小塔的七枚；竹篩和茶葉；櫃檯上的茶餅；兩只飯碗；一盤泥烤雞
    g4med(g, x, y) { shade(g, x, y, 30); table(g, x - 14, y - 10, 28, 11, '#8a5a38'); rr(g, x - 6, y - 20, 12, 10, '#7a4a2c'); rr(g, x - 6, y - 20, 12, 1, '#a87048'); rr(g, x - 5, y - 17, 10, 1, '#4a2a18'); rr(g, x - 5, y - 14, 10, 1, '#4a2a18'); for (const d of [-3, 2]) { rr(g, x + d, y - 19, 1, 1, '#e8c040'); rr(g, x + d, y - 16, 1, 1, '#e8c040'); } rr(g, x - 6, y - 12, 12, 1, '#d8c89a'); rr(g, x - 12, y - 12, 4, 2, '#f0e4c8'); rr(g, x + 8, y - 12, 4, 2, '#f0e4c8'); rr(g, x + 9, y - 14, 3, 2, '#e8d8b0'); },
    g4purse(g, x, y) { shade(g, x, y, 24); table(g, x - 11, y - 9, 22, 10, '#8a5a38'); rr(g, x - 5, y - 15, 10, 6, '#a86a3a'); rr(g, x - 5, y - 15, 10, 1, '#d0945a'); rr(g, x - 3, y - 17, 6, 2, '#a86a3a'); rr(g, x - 3, y - 15, 6, 1, '#c83a30'); for (const [a, b] of [[-9, -10], [6, -10], [8, -11], [-7, -11]]) rr(g, x + a, y + b, 2, 1, '#f0c850'); },
    g4coins(g, x, y) { shade(g, x, y, 34); table(g, x - 16, y - 10, 32, 11, '#8a5a38'); for (let i = 0; i < 6; i++) { rr(g, x - 13 + i * 4.6, y - 12, 3, 2, '#f0c850'); rr(g, x - 13 + i * 4.6, y - 12, 1, 1, '#fff4b0'); rr(g, x - 12 + i * 4.6, y - 11, 1, 1, '#7a5010'); } },
    g4seven(g, x, y) { shade(g, x, y, 12); table(g, x - 6, y - 7, 12, 8, '#8a5a38'); for (let i = 0; i < 7; i++) { rr(g, x - 2 + (i % 3 === 1 ? 1 : 0), y - 9 - i * 2, 4, 2, '#d8a838'); rr(g, x - 2 + (i % 3 === 1 ? 1 : 0), y - 9 - i * 2, 4, 1, '#ffe080'); } },
    g4sieve(g, x, y) { shade(g, x, y, 30); table(g, x - 14, y - 9, 28, 10, '#9a6a40'); ell(g, x, y - 11, 12, 3, '#c8a058'); ell(g, x, y - 11, 10, 2, '#e4c888'); for (let i = 0; i < 12; i++) rr(g, x - 8 + (i * 7) % 16, y - 12 + (i % 3), 2, 1, i % 2 ? '#4a6a34' : '#2e4a26'); },
    g4cake(g, x, y) { rr(g, x - 4, y - 14, 8, 3, '#c83a30'); rr(g, x - 4, y - 14, 8, 1, '#e87060'); rr(g, x + 1, y - 15, 4, 2, '#4a3020'); rr(g, x + 1, y - 15, 4, 1, '#6a4a30'); },
    g4bowl2(g, x, y) { for (const d of [-8, 1]) { rr(g, x + d + 1, y - 5, 5, 1, '#ffffff'); rr(g, x + d, y - 4, 7, 1, '#2a3a58'); rr(g, x + d, y - 3, 7, 1, '#5a7eb0'); rr(g, x + d + 1, y - 2, 5, 1, '#3a5480'); rr(g, x + d + 2, y - 1, 3, 1, '#22304a'); } },
    g4chick(g, x, y, t) { plate(g, x - 9, y - 3, 18); rr(g, x - 6, y - 8, 12, 5, '#b8682c'); rr(g, x - 5, y - 9, 9, 1, '#e8a050'); rr(g, x + 5, y - 7, 4, 2, '#d88a40'); rr(g, x - 6, y - 4, 12, 1, '#7a3c18'); smoke(g, x, y - 9, t, { n: 6, h: 16, a: 0.36 }); },
    // 船上另一盞燈（沒點亮、點亮）；下游人家的木棧橋
    g4lampoff(g, x, y) { line(g, x, y, x, y - 22, '#4a3420'); line(g, x, y - 22, x + 5, y - 22, '#4a3420'); rr(g, x + 3, y - 20, 5, 7, '#6a5a4a'); rr(g, x + 4, y - 20, 1, 7, '#8a7a66'); rr(g, x + 3, y - 21, 5, 1, '#3a2a1c'); rr(g, x + 3, y - 13, 5, 1, '#3a2a1c'); },
    g4lampon(g, x, y, t) { line(g, x, y, x, y - 22, '#4a3420'); line(g, x, y - 22, x + 5, y - 22, '#4a3420'); rr(g, x + 3, y - 20, 5, 7, '#ffb84a'); rr(g, x + 4, y - 19, 3, 5, '#fff0b0'); rr(g, x + 3, y - 21, 5, 1, '#8a4a20'); rr(g, x + 3, y - 13, 5, 1, '#8a4a20'); g.globalAlpha = 0.17 + 0.03 * sin(t * 4); ell(g, x + 5, y - 17, 18, 14, '#ffd080'); g.globalAlpha = 0.3; for (let k = 0; k < 6; k++) rr(g, x + 3 + sin(t * 2 + k) * 2, y - 8 + k * 3, 5, 1, '#ffcf70'); g.globalAlpha = 1; },
    g4pier(g, x, y) { for (const d of [-32, -8, 18]) { rr(g, x + d, y - 1, 3, 14, '#4a3422'); rr(g, x + d, y - 1, 1, 14, '#6a4e34'); g.globalAlpha = 0.3; rr(g, x + d - 2, y + 12, 7, 1, '#d8ecf4'); g.globalAlpha = 1; } rr(g, x - 38, y - 3, 76, 4, '#7a5a3a'); rr(g, x - 38, y - 3, 76, 1, '#a88258'); rr(g, x - 38, y + 1, 76, 1, '#3e2c1c'); for (let k = 0; k < 9; k++) rr(g, x - 32 + k * 9, y - 3, 1, 4, '#5a4028'); },
    // 收人風：滿畫面的風和落葉；東邊天上裂開的一道白光；牆上一排排的「正」字；掛在灶邊牆上的銅勺
    g4gale(g, x, y, t) { for (let i = 0; i < 26; i++) { const sp = 190 + (i * 37) % 90, w = 14 + (i * 11) % 22, a = ((i * 73 + t * sp) % 400) - 40, b = (i * 47) % 176; g.globalAlpha = 0.26 + (i % 4) * 0.07; rr(g, a, b, w, 1, '#eaf2ff'); } g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const a = ((i * 61 + t * (130 + (i * 29) % 80)) % 380) - 30, b = (i * 41 + sin(t * 3 + i) * 9 + 180) % 176; rr(g, a, b, 2, 1, i % 3 ? '#c87830' : '#8aa04a'); if (Math.floor(t * 9 + i) % 2) rr(g, a + 1, b - 1, 1, 1, '#e8a850'); } },
    g4rift(g, x, y, t) { const w = 1 + 0.5 * sin(t * 5); for (const [q, a] of [[17, 0.07], [10, 0.12], [5, 0.24]]) { g.globalAlpha = a; ell(g, x, y - 28, q + w, 30 + q * 0.5, '#e8f0ff'); } g.globalAlpha = 1; for (let k = 0; k < 52; k++) { const u = sin(k / 51 * Math.PI), h = u * 2.4 + w * 0.4 * u; rr(g, x - h + sin(k * 0.6) * 0.8, y - 54 + k, Math.max(1, h * 2), 1, '#ffffff'); } },
    g4tally(g, x, y) { for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = x - 17 + i * 6, b = y - 16 + j * 8; rr(g, a, b, 5, 1, '#f4ead0'); rr(g, a + 2, b, 1, 5, '#f4ead0'); rr(g, a + 2, b + 2, 3, 1, '#f4ead0'); rr(g, a, b + 2, 1, 3, '#f4ead0'); rr(g, a, b + 5, 5, 1, '#f4ead0'); } },
    g4ladle(g, x, y) { rr(g, x, y - 14, 1, 10, '#d89040'); rr(g, x + 1, y - 14, 1, 10, '#8a5020'); rr(g, x - 1, y - 15, 3, 1, '#3a2a1c'); rr(g, x - 3, y - 5, 7, 4, '#e0a050'); rr(g, x - 3, y - 5, 7, 1, '#ffd890'); rr(g, x - 2, y - 1, 5, 1, '#8a5020'); },
    // 攤開的長名冊；一張空椅子；立在地上的舊舵輪；銅鏡；三層食盒；小桃樹（葉子捲著、結了一顆桃）；灶台下墊的石塊；馬槽
    g4scroll(g, x, y) { rr(g, x - 38, y, 78, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 38, y - 7, 76, 7, '#e8dcb8'); rr(g, x - 38, y - 7, 76, 1, '#fff8e0'); rr(g, x - 38, y - 1, 76, 1, '#b8a878'); for (let k = 0; k < 17; k++) { g.globalAlpha = 0.35 + 0.6 * (k / 16); rr(g, x - 34 + k * 4, y - 5, 1, 3, '#4a4038'); if (k % 3) rr(g, x - 33 + k * 4, y - 4, 1, 2, '#4a4038'); } g.globalAlpha = 1; for (const d of [-41, 37]) { rr(g, x + d, y - 9, 4, 10, '#a88a58'); rr(g, x + d, y - 9, 1, 10, '#d8c08a'); rr(g, x + d, y - 10, 4, 1, '#5a3820'); rr(g, x + d, y + 1, 4, 1, '#5a3820'); } },
    g4chair(g, x, y, t, e) { const R = e && e.face === -1; if (R) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); }   // 面向左邊的椅子，椅背在右邊
      shade(g, x, y, 14); rr(g, x - 6, y - 19, 2, 19, '#6a4228'); rr(g, x - 6, y - 19, 1, 19, '#9a6a40'); rr(g, x - 4, y - 18, 1, 9, '#8a5a34'); rr(g, x - 6, y - 9, 12, 2, '#a87448'); rr(g, x - 6, y - 9, 12, 1, '#c89868'); rr(g, x + 4, y - 7, 2, 7, '#6a4228'); rr(g, x - 3, y - 7, 1, 6, '#4a2c18'); if (R) g.restore(); },
    g4helm(g, x, y) { shade(g, x, y, 26); rr(g, x - 2, y - 13, 5, 13, '#5a3a22'); rr(g, x - 2, y - 13, 1, 13, '#8a6038'); rr(g, x - 7, y - 2, 15, 2, '#5a3a22'); const cy = y - 22; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; line(g, x, cy, x + Math.cos(a) * 14, cy + sin(a) * 14, '#a87448'); rr(g, x + Math.cos(a) * 14 - 1, cy + sin(a) * 14 - 1, 2, 2, '#d8b080'); } for (let k = 0; k < 40; k++) { const a = k * Math.PI / 20; rr(g, x + Math.cos(a) * 9.5, cy + sin(a) * 9.5, 2, 2, sin(a) < -0.2 ? '#c89058' : '#7a5030'); } rr(g, x - 2, cy - 2, 5, 5, '#e0b050'); rr(g, x - 1, cy - 1, 2, 2, '#fff0b0'); },
    g4mirror(g, x, y, t) { shade(g, x, y, 16); rr(g, x - 6, y - 2, 13, 2, '#5a3820'); rr(g, x, y - 8, 1, 7, '#7a5030'); for (const d of [-8, 8]) rr(g, x + d, y - 22, 1, 20, '#7a5030'); ell(g, x, y - 16, 8, 9, '#a87830'); ell(g, x, y - 16, 6, 7, '#c8dce4'); ell(g, x - 1, y - 18, 4, 4, '#e8f4f8'); rr(g, x - 3 + R0(sin(t) * 1.2), y - 20, 1, 5, '#ffffff'); },
    g4tier(g, x, y) { shade(g, x, y, 18); for (let k = 0; k < 3; k++) { rr(g, x - 8, y - 6 - k * 6, 16, 6, '#a83a2a'); rr(g, x - 8, y - 6 - k * 6, 16, 1, '#e08060'); rr(g, x - 8, y - 1 - k * 6, 16, 1, '#5a1a14'); } rr(g, x - 9, y - 19, 18, 1, '#5a1a14'); rr(g, x - 5, y - 24, 1, 5, '#8a5a34'); rr(g, x + 4, y - 24, 1, 5, '#8a5a34'); rr(g, x - 5, y - 24, 10, 1, '#c89058'); },
    g4sapling(g, x, y) { shade(g, x, y, 14); ell(g, x, y - 1, 7, 2, '#6a4a2c'); line(g, x, y - 1, x, y - 20, '#7a5030'); line(g, x, y - 11, x - 5, y - 17, '#7a5030'); line(g, x, y - 13, x + 5, y - 19, '#7a5030'); for (const [a, b] of [[-6, -17], [-4, -15], [0, -21], [5, -19], [4, -16], [-1, -17]]) { rr(g, x + a, y + b, 1, 4, '#a0903c'); rr(g, x + a + 1, y + b + 2, 1, 2, '#6a6028'); } },
    g4peach(g, x, y) { shade(g, x, y, 18); ell(g, x, y - 1, 7, 2, '#6a4a2c'); line(g, x, y - 1, x, y - 18, '#7a5030'); line(g, x, y - 11, x - 5, y - 17, '#7a5030'); line(g, x, y - 13, x + 5, y - 19, '#7a5030'); for (const [a, b, r] of [[-5, -19, 5], [5, -20, 5], [0, -24, 6]]) { ell(g, x + a, y + b, r, r - 1, '#3f7a34'); ell(g, x + a - 1, y + b - 1, r - 2, r - 3, '#68a84c'); } rr(g, x + 6, y - 16, 4, 4, '#f08a78'); rr(g, x + 6, y - 16, 2, 2, '#ffc8b0'); rr(g, x + 8, y - 17, 1, 1, '#3f7a34'); },
    g4blocks(g, x, y) { shade(g, x, y, 26); for (const [a, b, w] of [[-12, -5, 9], [-2, -5, 8], [7, -5, 6], [-8, -10, 9], [2, -10, 8]]) { rr(g, x + a, y + b, w, 5, '#8e8a80'); rr(g, x + a, y + b, w, 1, '#b8b4a8'); rr(g, x + a, y + b + 4, w, 1, '#5a564e'); } },
    g4trough(g, x, y) { shade(g, x, y, 34); rr(g, x - 16, y - 8, 32, 8, '#7a5030'); rr(g, x - 16, y - 8, 32, 1, '#a87848'); rr(g, x - 16, y - 1, 32, 1, '#4a2e1a'); for (let k = 0; k < 15; k++) { rr(g, x - 14 + k * 2, y - 11 + (k * 5) % 3, 1, 4, k % 3 ? '#d8b860' : '#a88838'); } },
    g4lampb(g, x, y, t) { Village141.props198.g4lamp(g, x, y, t + 1); }, g4lampc(g, x, y, t) { Village141.props198.g4lamp(g, x, y, t + 2); }, g4lampd(g, x, y, t) { Village141.props198.g4lamp(g, x, y, t + 3); },
    // 一棵被啃的白菜；一道沒人見過的菜；甜姑的銅鍋；客人跑掉時掉的一隻鞋
    g4cab(g, x, y) { shade(g, x, y, 22); for (const d of [-7, 4]) { ell(g, x + d, y - 4, 5, 4, '#5a9a40'); ell(g, x + d, y - 5, 4, 3, '#98cc68'); ell(g, x + d, y - 5, 2, 2, '#e8f4c8'); } },
    g4dish(g, x, y, t) { shade(g, x, y, 26); table(g, x - 12, y - 10, 24, 11, '#8a5a38'); plate(g, x - 9, y - 12, 18); for (const [a, c] of [[-6, '#e87848'], [-3, '#f0c850'], [0, '#78b050'], [3, '#f4ead0'], [5, '#c85a78']]) { rr(g, x + a, y - 15, 3, 3, c); rr(g, x + a, y - 15, 2, 1, '#fff4d8'); } smoke(g, x, y - 16, t, { n: 6, h: 16, a: 0.4 }); },
    g4copper(g, x, y) { shade(g, x, y, 24); for (let k = 0; k < 10; k++) { const w = 11 - (k > 5 ? (k - 5) * 1.4 : 0); rr(g, x - w, y - 11 + k, w * 2, 1, '#c87838'); rr(g, x - w, y - 11 + k, 2, 1, '#f4b870'); rr(g, x + w - 3, y - 11 + k, 3, 1, '#8a4a1c'); } ell(g, x, y - 11, 11, 3, '#7a4018'); ell(g, x, y - 11, 9, 2, '#e8a058'); for (const d of [-14, 12]) rr(g, x + d, y - 10, 3, 2, '#8a4a1c'); rr(g, x - 6, y - 8, 1, 5, '#ffe0b0'); },
    g4shoe(g, x, y) { rr(g, x - 5, y, 12, 1, 'rgba(0,0,0,0.35)'); rr(g, x - 5, y - 6, 5, 5, '#2e4a78'); rr(g, x - 4, y - 6, 3, 1, '#121c30'); rr(g, x, y - 4, 6, 3, '#2e4a78'); rr(g, x, y - 4, 5, 1, '#5a80b8'); rr(g, x - 5, y - 1, 12, 1, '#f4ead0'); },
    // 大鐵鍋裡滾著紅湯，架在矮架子上
    g4wok(g, x, y, t) { shade(g, x, y, 34); for (const q of [-13, 11]) rr(g, x + q, y - 8, 2, 8, '#5a3820'); for (let k = 0; k < 9; k++) { const w = 16 - (k > 3 ? (k - 3) * 1.8 : 0); rr(g, x - w, y - 15 + k, w * 2, 1, '#34343c'); rr(g, x - w, y - 15 + k, 2, 1, '#6a6a78'); } ell(g, x, y - 15, 16, 4, '#1e1e24'); ell(g, x, y - 15, 14, 3, '#c02a18'); for (let k = 0; k < 6; k++) rr(g, x - 10 + (k * 7 + Math.floor(t * 3)) % 20, y - 16 + k % 3, 2, 1, k % 2 ? '#ff7a40' : '#ffc080'); g.globalAlpha = 0.5 + 0.2 * sin(t * 9); rr(g, x - 6, y - 4, 12, 3, '#ff8a30'); rr(g, x - 3, y - 5, 5, 3, '#ffd060'); g.globalAlpha = 1; smoke(g, x, y - 18, t, { n: 9, h: 22, a: 0.4 }); },
    // 桌上三副碗筷、兩壺酒；一案板小糖人；早上官道的霧
    g4three(g, x, y) { for (const d of [-9, 0, 9]) { rr(g, x + d - 2, y - 3, 5, 1, '#fffaf0'); rr(g, x + d - 2, y - 2, 5, 1, '#4a6ea0'); rr(g, x + d - 1, y - 1, 3, 1, '#22304a'); rr(g, x + d + 4, y - 4, 1, 4, '#5a3216'); } for (const d of [-4, 5]) { rr(g, x + d - 1, y - 9, 3, 4, '#7a4a2a'); rr(g, x + d - 1, y - 10, 3, 1, '#c8302a'); } },
    g4sugar(g, x, y) { shade(g, x, y, 26); table(g, x - 12, y - 10, 24, 11, '#9a6a40'); for (let i = 0; i < 8; i++) { const a = x - 10 + (i % 4) * 5 + (i > 3 ? 2 : 0), b = y - 10 - (i > 3 ? 0 : 4); rr(g, a, b - 3, 3, 3, i % 2 ? '#ffd070' : '#f8b050'); rr(g, a + 1, b - 5, 1, 2, '#ffe8a0'); } },
    g4mist(g, x, y, t) { for (let i = 0; i < 7; i++) { const w = 60 + (i * 29) % 50, a = mist(i, t); g.globalAlpha = a; ell(g, ((i * 61 + t * 5) % 400) - 40, y - 22 - (i * 17) % 40, w, 6 + i % 3, '#eef2f4'); } g.globalAlpha = 1; },
    // v231：漫過門檻、往屋裡慢慢飄的薄霧（劍無歸上門，站位寫在大門口）。淡掉的時候跟著人物的透明度一起淡
    g4door(g, x, y, t) { const A = g.globalAlpha; for (let i = 0; i < 13; i++) { const u = (t * 0.045 + i / 13) % 1; const X = x - 34 + u * 74, Y = y - 6 - (i * 13) % 44, w = 17 + (i * 7) % 13; g.globalAlpha = A * 0.17 * sin(u * Math.PI); ell(g, X, Y, w, 5 + i % 3, '#eef4f8'); ell(g, X + 3, Y + 1, R0(w * 0.65), 3, '#ffffff'); } g.globalAlpha = 1; },
    // 香和傳音符燒出來的青煙；安魂符的金光
    g4smoke(g, x, y, t) { shade(g, x, y, 12); rr(g, x - 5, y - 4, 10, 4, '#8a6a34'); rr(g, x - 5, y - 4, 10, 1, '#c8a458'); line(g, x, y - 5, x, y - 11, '#a03a2c'); rr(g, x, y - 12, 1, 1, '#ff9040'); smoke(g, x, y - 13, t, { n: 12, h: 46, a: 0.42, w: 10, c: '#a8d8d0' }); },
    g4calm(g, x, y, t) { for (const [w, a] of [[34, 0.1], [22, 0.14], [11, 0.2]]) { g.globalAlpha = a + 0.03 * sin(t * 2 + w); ell(g, x, y - 5, w, R0(w * 0.55), '#ffd870'); } g.globalAlpha = 1; for (let k = 0; k < 10; k++) { const u = (t * 0.22 + k / 10) % 1; g.globalAlpha = 0.9 * (1 - u); rr(g, x - 18 + ((k * 37) % 36) + sin(t + k) * 2, y - 2 - u * 40, 1, 2, k % 3 ? '#ffe8a0' : '#ffffff'); } g.globalAlpha = 1; },
    // 沒有人坐的椅子、小凳子
    g4stool: stool,
    // 舊木箱：蓋子開著，裡面露出一角紅布
    g4chest(g, x, y) { shade(g, x, y, 24); rr(g, x - 11, y - 10, 22, 11, '#8a5a34'); rr(g, x - 11, y - 10, 22, 1, '#b88458'); rr(g, x - 11, y - 5, 22, 1, '#5a3820'); rr(g, x - 11, y - 18, 22, 7, '#6a4426'); rr(g, x - 10, y - 17, 20, 5, '#3a2414'); rr(g, x - 8, y - 12, 10, 3, '#c83a30'); rr(g, x + 3, y - 12, 5, 2, '#f0e4c8'); rr(g, x - 1, y - 7, 3, 3, '#e8c040'); },
    // 靠牆的木梯
    g4ladder(g, x, y) { shade(g, x, y, 14); line(g, x - 5, y, x - 3, y - 40, '#a87848', 2); line(g, x + 6, y, x + 4, y - 40, '#8a5a34', 2); for (let k = 5; k < 40; k += 6) rr(g, x - 4, y - k, 9, 1, '#c8986a'); },
    // 臨時搭的攤子：一張長桌、碗筷和一鍋湯
    g4stall(g, x, y, t) { shade(g, x, y, 46); table(g, x - 22, y - 13, 44, 14, '#7a5032'); rr(g, x - 17, y - 20, 13, 7, '#4a4a52'); rr(g, x - 18, y - 21, 15, 1, '#7a7a84'); for (let i = 0; i < 3; i++) { plate(g, x + 1 + i * 6, y - 13 - i, 6); } smoke(g, x - 11, y - 21, t, { n: 8, h: 20, a: 0.4, w: 6 }); },
    // 一只碎掉的碗
    g4shard(g, x, y) { for (const [a, b, w] of [[-6, -1, 4], [-1, 1, 3], [4, -2, 4], [1, -4, 2]]) { rr(g, x + a, y + b, w, 1, '#fffaf0'); rr(g, x + a + 1, y + b + 1, w - 1, 1, '#b8b0a0'); } g.globalAlpha = 0.4; ell(g, x, y + 1, 9, 1, '#c8a878'); g.globalAlpha = 1; },
    // 掛起來的劍（一行一把，掛在牆上：站位的 y 就是劍的中間）
    g4sword(g, x, y) { rr(g, x - 17, y - 1, 34, 3, '#6a4a2e'); rr(g, x - 17, y - 1, 34, 1, '#9a7450'); line(g, x - 12, y - 6, x + 15, y - 6, '#c8d0d8', 2); rr(g, x - 12, y - 7, 27, 1, '#f0f4f8'); rr(g, x - 14, y - 9, 2, 7, '#c89a40'); rr(g, x - 20, y - 7, 6, 3, '#5a3420'); rr(g, x - 9, y - 4, 1, 4, '#6a4a2e'); rr(g, x + 10, y - 4, 1, 4, '#6a4a2e'); },
    // 掉在地上的半截木劍、舊帳冊、裝信的小木匣
    g4wood(g, x, y) { rr(g, x - 7, y, 15, 1, 'rgba(0,0,0,0.3)'); line(g, x - 1, y - 2, x + 6, y - 1, '#c89a60', 2); rr(g, x - 1, y - 3, 1, 4, '#8a5a34'); line(g, x - 6, y - 2, x - 2, y - 2, '#6a4426', 2); rr(g, x + 6, y - 2, 1, 1, '#f0d8a8'); },
    g4book(g, x, y) { rr(g, x - 6, y, 13, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 6, y - 4, 12, 4, '#a88a58'); rr(g, x - 6, y - 4, 12, 1, '#d8c08a'); rr(g, x - 5, y - 1, 11, 1, '#f4ead0'); rr(g, x - 6, y - 4, 2, 4, '#7a5a34'); rr(g, x - 1, y - 3, 4, 1, '#f4ead0'); },
    g4box(g, x, y) { shade(g, x, y, 14); rr(g, x - 6, y - 6, 12, 6, '#8a5a34'); rr(g, x - 6, y - 6, 12, 1, '#b88458'); rr(g, x - 6, y - 3, 12, 1, '#5a3820'); rr(g, x - 1, y - 4, 2, 2, '#e8c040'); },
    // 一盞點亮的船燈、桌上的小燈
    g4lamp(g, x, y, t) { shade(g, x, y, 8); rr(g, x - 3, y - 9, 7, 8, '#ffcf70'); rr(g, x - 3, y - 9, 1, 8, '#a86a30'); rr(g, x + 3, y - 9, 1, 8, '#a86a30'); rr(g, x - 4, y - 10, 9, 1, '#7a4a24'); rr(g, x - 4, y - 1, 9, 1, '#7a4a24'); rr(g, x, y - 7 - R0(sin(t * 8) * 0.6), 1, 4, '#fff6c8'); g.globalAlpha = 0.17 + 0.03 * sin(t * 5); ell(g, x, y - 5, 18, 13, '#ffd080'); g.globalAlpha = 1; },
  });
  for (const k in Village141.props198) if (/^g4/.test(k)) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });

  // 赤兔：紅馬、黑鬃、金馬鐙。腳下的點就是 (x, y)，朝右畫；走的時候四條腿輪流動，站著時偶爾低頭、甩尾巴
  Village141.beast198 = Village141.beast198 || {};   // 駱駝以外的牲口：外觀的 beast157 名字 → 畫法(g, e)，art-07 畫人那一層會先查這裡
  Village141.beast198.g4horse = function (g, e) {
    const x = R0(e.x), y = R0(e.y), now = typeof ANIM !== 'undefined' ? ANIM.t : Date.now() / 1000;
    const walk = !!(e.path && e.path.length), ph = (e.phase || 0) + now, cart = !!e.look.cart, B = cart ? '#8a5a38' : '#b83224', H = cart ? '#b08058' : '#dc5a40', D = cart ? '#5a3822' : '#7a1a14', K = '#1e1414';   // 一般拉車的馬：外觀多寫 cart: true（棕色，後面拖一輛板車）
    const p = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(a, b, w || 1, h || 1); };
    g.save();
    try {
      if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
      p('rgba(0,0,0,0.25)', x - 13, y - 1, 27, 2);
      if (e.face === -1) { g.translate(x * 2, 0); g.scale(-1, 1); }
      if (cart) { p('rgba(0,0,0,0.25)', x - 48, y - 1, 34, 2); p('#7a5032', x - 48, y - 12, 32, 3); p('#a8784c', x - 48, y - 12, 32, 1); p('#5a3820', x - 48, y - 9, 32, 1); p('#8a6038', x - 16, y - 12, 14, 1); p('#c8a468', x - 44, y - 19, 11, 7); p('#e0c48c', x - 44, y - 19, 11, 1); p('#b89058', x - 32, y - 17, 12, 5); p('#d8b880', x - 32, y - 17, 12, 1); p('#7a5a30', x - 39, y - 19, 1, 7); const w = Math.floor(ph * 8) % 2 && walk; for (const cx of [x - 34]) { for (let a = 0; a < 16; a++) { const q = a / 16 * Math.PI * 2; p('#3a2414', R0(cx + Math.cos(q) * 6), R0(y - 6 + Math.sin(q) * 6)); } for (let k = -5; k < 6; k++) { p('#6a4426', cx + (w ? k : 0), y - 6 + (w ? 0 : k)); p('#6a4426', cx + (w ? 0 : k), y - 6 + (w ? k : 0)); } } }
      const st = walk ? (Math.floor(ph * 9) % 2 ? 2 : -2) : 0, up = walk && Math.floor(ph * 9) % 2 ? 1 : 0;
      const leg = (lx, d, far) => { p(far ? D : B, lx, y - 10, 2, 4); p(far ? D : B, lx + (d > 0 ? 1 : d < 0 ? -1 : 0), y - 6, 2, 4); p(K, lx + d, y - 2, 2, 2); };
      leg(x - 7, st, true); leg(x + 5, -st, true); leg(x - 9, -st); leg(x + 7, st);
      // 尾巴
      const sw = !walk && (ph % 4) < 0.6 ? -1 : 0;
      p(K, x - 12 + sw - (walk ? 2 : 0), y - 18 - up, walk ? 4 : 2, 3); p(K, x - 13 + sw - (walk ? 2 : 0), y - 15 - up, 2, 8);   // v201：走路時尾根跟尾巴接起來
      // 身體
      p(B, x - 10, y - 18 - up, 21, 8); p(H, x - 9, y - 19 - up, 19, 1); p(H, x - 9, y - 18 - up, 8, 1); p(D, x - 9, y - 11 - up, 19, 1); p(D, x - 10, y - 17 - up, 1, 5);
      // 鞍
      if (!cart) { p('#7a2030', x - 4, y - 20 - up, 9, 5); p('#f0c040', x - 4, y - 16 - up, 9, 1); p('#4a2a1a', x - 3, y - 21 - up, 7, 2); p('#f0c040', x, y - 14 - up, 1, 3); p('#f0c040', x - 1, y - 11 - up, 3, 1); } else p('#5a3a24', x - 2, y - 19 - up, 3, 8);
      // 脖子、頭：站著時偶爾低頭；e.eat 是低著頭吃菜
      const dn = e.look.dn || (e.look.eat ? 12 : !walk && (ph % 8) > 6.6 ? 4 : 0), hx = dn > 8 ? 2 : 0;
      for (let k = 0; k < 9; k++) { const u = k / 8; p(B, x + 8 + R0(u * 5) + (dn > 8 ? R0(u * 3) : 0), y - 18 - up - R0(u * 8) + R0(u * dn), 4, 2); p(K, x + 7 + R0(u * 5) + (dn > 8 ? R0(u * 3) : 0), y - 19 - up - R0(u * 8) + R0(u * dn), 1, 3); }
      const a = x + 13 + hx, b = y - 28 - up + dn;
      p(B, a, b, 5, 5); p(B, a + 4, b + 1, 5, 4); p(H, a + 1, b, 5, 1); p(D, a + 5, b + 5, 4, 1); p('#4a1410', a + 8, b + 3, 1, 1); p('#fff', a + 3, b + 1, 1, 1); p('#120c0c', a + 4, b + 1, 1, 1);
      p(K, a, b - 2, 1, 2); p(B, a + 1, b - 2, 1, 2); p(K, a - 1, b - 1, 2, 4); p('#f0c040', a + 5, b + 1, 1, 4); p('#5a2a1a', a + 1, b + 4, 5, 1);
      // 騎在馬上的呂布：照他平常的樣子畫上半身
      if (e.look.rider && typeof getCharSprite === 'function' && LOOKS[e.look.rider]) { const q = getCharSprite(LOOKS[e.look.rider], e.look.rider), im = q && q.idle; if (im) { const h = R0(im.height * 0.72); g.drawImage(im, 0, 0, im.width, h, x - R0(im.width / 2), y - 17 - up - h, im.width, h); p('#4a2a1a', x + 1, y - 17 - up, 3, 6); p('#1e1414', x + 1, y - 11 - up, 4, 2); } }
    } finally { g.restore(); }
    return true;
  };
  Stage140.look('o:呂布騎馬', { beast157: 'g4horse', rider: 'lubu', skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  Stage140.look('o:赤兔', { beast157: 'g4horse', skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  Stage140.look('o:拉車的馬', { beast157: 'g4horse', cart: true, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  Stage140.look('o:赤兔吃菜', { beast157: 'g4horse', eat: true, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();
// 支線要演的手上動作：切菜（切豆腐、學煮麵、備料）、磨刀、替人下針。走位表寫 ['loop', 誰, 'g4cut']，寫 null 停下來
(function () {
  const R = Math.round;
  Object.assign(Life32.ACTS, {
    g4cut: {   // 小砧板擺在身前，刀一下一下往下切，白色的豆腐絲慢慢變多
      P: 0.62,
      body(k) { return { hide: 'R', hy: k > 0.3 && k < 0.62 ? 1 : 0 }; },
      front(d) {
        const up = d.k < 0.42 ? R(3 * d.k / 0.42) : d.k < 0.56 ? R(3 * (1 - (d.k - 0.42) / 0.14)) : 0, s = Math.floor(d.t / 0.62) % 5;
        d.f('#7a5030', 4, -3, 2, 3); d.f('#7a5030', 12, -3, 2, 3); d.f('#c89a60', 3, -5, 12, 1); d.f('#8a6034', 3, -4, 12, 1);
        d.f('#fffaf0', 10, -7, 4, 2); d.f('#d8d2c4', 10, -6, 4, 1); for (let i = 0; i <= s; i++) d.f(i % 2 ? '#e8e2d4' : '#fffaf0', 4 + i, -6, 1, 1);
        d.f('#e8eef4', 9, -8 - up, 1, 3); d.f('#9aa4b0', 8, -8 - up, 1, 3); d.f('#5a3820', 7, -9 - up, 2, 1);
        d.arm('R', 6, -8 - up);
      },
    },
    g4grind: {   // 蹲著磨刀：刀在石頭上一來一回，偶爾閃一下
      P: 1.1,
      body(k) { return { hide: 'R', lx: k < 0.5 ? 1 : 0, hy: 1 }; },
      front(d) {
        const x = R(2.4 * Math.sin(d.k * Math.PI * 2));
        d.f('#6a727c', 4, -2, 10, 2); d.f('#8a949e', 4, -2, 10, 1); d.f('#5a626c', 8, -2, 3, 1);
        d.f('#e8eef4', 7 + x, -4, 6, 1); d.f('#9aa4b0', 7 + x, -3, 6, 1); d.f('#5a3820', 5 + x, -4, 2, 1);
        if (d.k > 0.2 && d.k < 0.32) d.f('#ffffff', 12 + x, -5, 1, 1);
        d.arm('R', 5 + x, -5);
      },
    },
    g4polish: {   // 抱著一把沒有弦的黑色舊弓，拿布慢慢擦
      P: 2.2,
      body(k) { return { hide: 'R', hy: 1 }; },
      front(d) {
        const u = R(3 * Math.sin(d.k * Math.PI * 2));
        for (let i = -8; i <= 8; i++) { const x = 6 - R(i * i / 18); d.f(i % 5 ? '#2a2024' : '#5a4650', x, -8 + i, 1, 1); d.f('#120c10', x + 1, -8 + i, 1, 1); }
        d.f('#7a5a3a', 5, -9, 2, 3); d.arm('R', 5, -7 + u); d.f('#e8dcc0', 5, -7 + u, 3, 2);
      },
    },
    g4needle: {   // 捏著銀針慢慢往下扎，停住，再收手
      P: 2.6,
      body(k) { return { hide: 'R', hy: 1, lx: k > 0.3 && k < 0.8 ? 1 : 0 }; },
      front(d) {
        const u = d.k < 0.3 ? d.k / 0.3 : d.k < 0.8 ? 1 : 1 - (d.k - 0.8) / 0.2, x = 6 + R(u * 3), y = -9 + R(u * 3);
        d.arm('R', x, y); d.f('#f4f8ff', x + 1, y + 1, 1, 3); if (u === 1 && d.k < 0.45) d.f('#ffffff', x + 2, y + 3, 1, 1);
      },
    },
  });
})();
// ---------- 後話（前半） ----------
// 後話前半（阿蓮～墨羽）用的東西：粥鍋、壽宴的圓桌、貨擔、菜籃、米袋、雙刀的桌子、喝茶的小桌、茶帳板、驢車、鈴、梯子、清水盆、竹簡、乾草、雪地上的腳印，還有白狼
//   跟 v197festbg 的 PROP 一樣放上場：['put', 'p:g5pot', 位置]；桌上擺了什麼由 Fest197.add({ g5table: 1 }) 這種開關決定
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined' || !Village141.kit196 || !Village141.PROP197) return;
  const { rr, sh, ell, hs, table, plate, sack, basket, smoke, glow } = Village141.kit196;
  const R0 = Math.round, sin = Math.sin, F = (k) => (typeof Fest197 !== 'undefined' ? Fest197.on(k) : undefined);
  const since = (k, t) => { const v = F(k); return Number.isFinite(v) ? Math.max(0, t - v) : -1; };
  const line = (g, x0, y0, x1, y1, c, w) => BGX.line(g, x0, y0, x1, y1, c, w || 1);
  // 單刀，橫著放：刀尖朝右
  const saber = (g, x, y, nick) => { rr(g, x, y, 5, 2, '#5a3020'); rr(g, x, y, 5, 1, '#8a5236'); rr(g, x + 5, y - 1, 1, 4, '#d8b050'); rr(g, x + 6, y, 13, 2, '#8c9cac'); rr(g, x + 6, y, 13, 1, '#eef4fa'); rr(g, x + 18, y + 1, 1, 1, '#c0ccd8'); if (nick) rr(g, x + 13, y + 1, 1, 1, '#2a2e36'); };
  const P5 = {
    // 門口的大粥鍋：磚砌的灶、灶口的火、鍋裡的白粥、長柄勺
    g5pot(g, x, y, t) {
      rr(g, x - 18, y, 38, 2, 'rgba(0,0,0,0.28)');
      for (let k = 0; k < 4; k++) for (let i = -1; i < 5; i++) { const bx = x - 16 + i * 8 + (k % 2) * 4, a = Math.max(x - 16, bx), b = Math.min(x + 16, bx + 7); if (b > a) { rr(g, a, y - 12 + k * 3, b - a, 2, k % 2 ? '#8a5a48' : '#9a6a54'); rr(g, a, y - 12 + k * 3, b - a, 1, '#b88470'); } }
      rr(g, x - 6, y - 8, 12, 8, '#1c0e0a'); rr(g, x - 5, y - 9, 10, 1, '#1c0e0a');
      for (let i = 0; i < 8; i++) { const h = 3 + Math.abs(sin(t * 8 + i * 1.7)) * 4; rr(g, x - 4 + i, y - h, 1, h, '#e8501a'); rr(g, x - 4 + i, y - h * 0.6, 1, h * 0.6, '#ffb040'); }
      glow(g, x, y - 4, 16, '#ff8030', 0.35);
      for (let k = 0; k < 8; k++) { const w = 17 - k * 0.9; rr(g, x - w, y - 20 + k, w * 2, 1, '#3a3e48'); rr(g, x - w, y - 20 + k, 3, 1, '#6a7280'); rr(g, x + w - 4, y - 20 + k, 4, 1, '#23262e'); }
      ell(g, x, y - 20, 17, 3, '#565c68'); ell(g, x, y - 20, 15, 2, '#f4eedc'); rr(g, x - 9, y - 21, 7, 1, '#ffffff'); rr(g, x + 4, y - 20, 5, 1, '#fffdf4');
      for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; if (u < 0.6) rr(g, x - 7 + i * 6, y - 20 - (u < 0.3 ? 1 : 0), 2, 1, '#ffffff'); }
      line(g, x + 7, y - 21, x + 15, y - 33, '#a87c48'); line(g, x + 8, y - 21, x + 16, y - 33, '#6a4a28');
      smoke(g, x, y - 23, t, { n: 12, h: 34, a: 0.42, w: 12 });
    },
    // 壽宴的圓桌：先是幾道菜，F('g5feast') 以後多一碗豆腐羹和一盤壽桃
    g5round(g, x, y, t) {
      ell(g, x, y, 25, 4, 'rgba(0,0,0,0.3)'); rr(g, x - 4, y - 12, 8, 11, '#5a3424'); rr(g, x - 4, y - 12, 2, 11, '#7a4a34'); rr(g, x - 9, y - 2, 18, 2, '#4a2a1c');
      ell(g, x, y - 12, 31, 8, '#4a2418'); ell(g, x, y - 14, 31, 8, '#a83428'); ell(g, x, y - 15, 30, 7, '#c4483a'); ell(g, x, y - 16, 27, 5, '#cc5646');
      for (const [dx, dy, c, h] of [[-20, -15, '#6aa84a', 3], [-9, -19, '#e0a050', 4], [10, -19, '#c87838', 4], [20, -15, '#f0d8a0', 3], [-12, -11, '#a8583a', 3], [13, -11, '#8ab060', 3]]) { ell(g, x + dx, y + dy, 6, 2, '#f8f4ea'); ell(g, x + dx, y + dy + 1, 5, 1, '#c8c0b0'); rr(g, x + dx - 3, y + dy - h + 1, 6, h, c); rr(g, x + dx - 2, y + dy - h + 1, 3, 1, sh(c, 0.35)); }
      if (F('g5feast')) {
        rr(g, x - 5, y - 13, 10, 3, '#f4f0e6'); rr(g, x - 4, y - 10, 8, 1, '#b8b0a0'); rr(g, x - 4, y - 13, 8, 1, '#dceaf0'); for (let i = 0; i < 4; i++) rr(g, x - 3 + i * 2, y - 13, 1, 1, '#ffffff'); smoke(g, x, y - 14, t, { n: 7, h: 18, a: 0.36, w: 5 });
        rr(g, x - 7, y - 18, 14, 1, '#f8f4ea');
        for (const [dx, dy] of [[-5, 0], [0, 0], [5, 0], [-2.5, -4], [2.5, -4]]) { const px = R0(x + dx), py = y - 19 + dy; rr(g, px - 2, py - 3, 5, 4, '#f8d0c8'); rr(g, px - 1, py - 4, 3, 1, '#f08a90'); rr(g, px, py - 5, 1, 1, '#e8606c'); rr(g, px - 2, py - 3, 1, 2, '#fff0ea'); rr(g, px - 2, py + 1, 2, 1, '#6aa04a'); }
      }
      smoke(g, x - 9, y - 22, t + 1, { n: 5, h: 14, a: 0.22 }); smoke(g, x + 12, y - 22, t + 3, { n: 5, h: 14, a: 0.22 });
    },
    // 貨郎的擔子：兩個木箱蓋著油布，扁擔擱在上面
    g5pack(g, x, y) { for (const d of [-13, 13]) { rr(g, x + d - 8, y, 18, 2, 'rgba(0,0,0,0.28)'); rr(g, x + d - 7, y - 11, 15, 11, '#7a5636'); rr(g, x + d - 7, y - 11, 1, 11, '#a07a50'); rr(g, x + d - 7, y - 4, 15, 1, '#5a3c24'); rr(g, x + d - 8, y - 14, 17, 6, '#6a7258'); rr(g, x + d - 8, y - 14, 17, 1, '#98a080'); rr(g, x + d - 8, y - 9, 17, 1, '#4a5240'); rr(g, x + d, y - 14, 1, 9, '#c8b078'); } rr(g, x - 25, y - 16, 52, 2, '#a87c48'); rr(g, x - 25, y - 16, 52, 1, '#d8a868'); },
    // 兩筐青菜
    g5veg(g, x, y) {
      for (const d of [-12, 12]) {
        rr(g, x + d - 8, y, 18, 2, 'rgba(0,0,0,0.28)'); basket(g, x + d - 7, y, 15, 9, '#b08848');
        for (let i = 0; i < 6; i++) { const px = x + d - 7 + i * 2.6, h = 4 + (i * 7 + d) % 3; rr(g, px, y - 9 - h, 3, h, i % 2 ? '#4a8a3a' : '#5ea046'); rr(g, px, y - 9 - h, 2, 1, '#90c868'); rr(g, px + 1, y - 10, 1, 2, '#e4ecd0'); }
      }
      rr(g, x - 22, y + 1, 46, 2, '#a87c48'); rr(g, x - 22, y + 1, 46, 1, '#d8a868');
    },
    g5sacks(g, x, y) { sack(g, x - 13, y, 14, 15, '#d8c8a0'); sack(g, x, y + 1, 14, 14, '#cdbb90'); },
    // 吃醉雞的桌子：g5table 1 醉雞上桌、2 多一把單刀、3 兩把刀並排
    g5knives(g, x, y, t) {
      const n = F('g5table') || 0;
      table(g, x - 21, y - 17, 42, 17, '#8a5a38');
      if (n >= 1) { ell(g, x + 11, y - 17, 8, 2, '#f4f0e6'); rr(g, x + 5, y - 16, 12, 1, '#b8b0a0'); rr(g, x + 6, y - 21, 10, 4, '#d89848'); rr(g, x + 7, y - 22, 8, 1, '#f0c070'); rr(g, x + 7, y - 21, 3, 1, '#ffe0a0'); rr(g, x + 15, y - 20, 3, 2, '#f0c070'); smoke(g, x + 11, y - 23, t, { n: 7, h: 20, a: 0.34, w: 5 }); rr(g, x + 1, y - 20, 3, 3, '#7a4a2a'); rr(g, x + 1, y - 21, 3, 1, '#c8302a'); }
      if (n >= 2) saber(g, x - 20, y - 17, true);
      if (n >= 3) saber(g, x - 20, y - 20, false);
    },
    // 喝茶的小桌：g5tea 以後冒熱氣、茶是紅的（2 是白飯）
    g5tea(g, x, y, t) {
      table(g, x - 9, y - 12, 19, 12, '#94643e'); const on = F('g5tea');
      for (const dx of [-5, 3]) { rr(g, x + dx, y - 14, 5, 2, '#f0ece0'); rr(g, x + dx + 1, y - 12, 3, 1, '#a8a494'); if (on) rr(g, x + dx + 1, y - 14, 3, 1, on === 2 ? '#ffffff' : '#b8402a'); }
      if (on) smoke(g, x, y - 15, t + x, { n: 6, h: 18, a: 0.34, w: 5 });
    },
    // 擺著一壺酒的小桌
    g5wine(g, x, y) { table(g, x - 9, y - 12, 19, 12, '#94643e'); rr(g, x - 4, y - 20, 7, 7, '#8a4a2c'); rr(g, x - 4, y - 20, 2, 6, '#b87048'); rr(g, x - 3, y - 22, 5, 2, '#c8302a'); rr(g, x - 1, y - 23, 1, 1, '#f0d060'); rr(g, x + 5, y - 14, 3, 2, '#f0ece0'); },
    // 一壺春的茶帳板：發黑的木板、一行一行的名字和槓，邊上還包著晶殼（掛在牆上）
    g5board(g, x, y) {
      rr(g, x - 17, y - 20, 35, 21, 'rgba(0,0,0,0.35)'); rr(g, x - 18, y - 22, 36, 21, '#2e2018'); rr(g, x - 17, y - 21, 34, 19, '#4c382a'); for (let k = 0; k < 4; k++) rr(g, x - 17, y - 17 + k * 5, 34, 1, '#3e2d22');
      for (let c = 0; c < 5; c++) { const px = x - 15 + c * 6.4; for (let k = 0; k < 3; k++) { rr(g, px, y - 20 + k * 3, 3, 1, '#e8dcc0'); rr(g, px + 1, y - 19 + k * 3, 1, 1, '#c8b898'); } for (let k = 0; k < 3; k++) rr(g, px, y - 10 + k * 2, 2 + (c * 3 + k) % 3, 1, '#c8a878'); }
      for (const [dx, dy, h] of [[-19, -2, 5], [-16, 0, 7], [-12, 0, 4], [9, 0, 5], [13, 0, 8], [16, -1, 6], [17, -13, 4]]) { rr(g, x + dx, y + dy - h, 3, h, '#8a70d0'); rr(g, x + dx, y + dy - h, 1, h, '#d8c8ff'); rr(g, x + dx + 1, y + dy - h - 1, 1, 1, '#ffffff'); }
      line(g, x - 12, y - 22, x, y - 28, '#a08858'); line(g, x + 12, y - 22, x, y - 28, '#a08858');
    },
    // 驢車：驢子朝右，車斗裡有包袱和稻草
    g5cart(g, x, y, t) {
      rr(g, x - 34, y, 68, 2, 'rgba(0,0,0,0.26)');
      // 車
      rr(g, x - 30, y - 15, 32, 6, '#8a6038'); rr(g, x - 30, y - 15, 32, 1, '#c09060'); rr(g, x - 30, y - 10, 32, 1, '#5e3e22'); for (let k = 0; k < 5; k++) rr(g, x - 28 + k * 7, y - 21, 1, 6, '#7a5230'); rr(g, x - 31, y - 22, 34, 2, '#a87848');
      for (let i = 0; i < 14; i++) rr(g, x - 28 + i * 2, y - 18 - (i * 5) % 3, 3, 2, i % 2 ? '#e0c070' : '#c8a450'); rr(g, x - 24, y - 24, 11, 7, '#5a6a8a'); rr(g, x - 24, y - 24, 11, 1, '#8a9aba'); rr(g, x - 20, y - 26, 3, 2, '#5a6a8a'); rr(g, x - 9, y - 23, 8, 6, '#a85848'); rr(g, x - 9, y - 23, 8, 1, '#d08878');
      line(g, x + 1, y - 12, x + 22, y - 9, '#7a5230', 2);
      for (let a = 0; a < 24; a++) { const q = a / 24 * 6.283; rr(g, x - 15 + Math.cos(q) * 7, y - 7 + sin(q) * 7, 2, 2, '#4a3018'); } for (let a = 0; a < 4; a++) { const q = a / 4 * 3.1416 + 0.3; line(g, x - 15 - Math.cos(q) * 6, y - 7 - sin(q) * 6, x - 15 + Math.cos(q) * 6, y - 7 + sin(q) * 6, '#8a6038'); } rr(g, x - 16, y - 8, 3, 3, '#d0a060');
      // 驢子
      const B = '#8c8078', D = '#6a5f58', W = '#d8cec4', nod = sin(t * 0.9) > 0.7 ? 1 : 0;
      for (const lx of [10, 13, 23, 26]) { rr(g, x + lx, y - 7, 2, 6, lx % 2 ? B : D); rr(g, x + lx, y - 1, 2, 1, '#2e2622'); }
      rr(g, x + 9, y - 14, 19, 8, B); rr(g, x + 10, y - 15, 17, 1, B); rr(g, x + 9, y - 14, 18, 1, sh(B, 0.18)); rr(g, x + 11, y - 7, 15, 1, W); rr(g, x + 17, y - 16, 5, 6, '#a84838'); rr(g, x + 17, y - 16, 5, 1, '#d87868'); line(g, x + 8, y - 13, x + 7, y - 6, D); rr(g, x + 6, y - 6, 2, 2, '#3a302c');
      rr(g, x + 26, y - 19 + nod, 5, 8, B); rr(g, x + 26, y - 20 + nod, 1, 7, '#4a403a'); rr(g, x + 28, y - 23 + nod, 7, 5, B); rr(g, x + 33, y - 21 + nod, 3, 4, W); rr(g, x + 35, y - 20 + nod, 1, 1, '#2e2622'); rr(g, x + 31, y - 22 + nod, 1, 1, '#1a1412'); rr(g, x + 28, y - 28 + nod, 2, 5, B); rr(g, x + 31, y - 28 + nod, 2, 5, B); rr(g, x + 29, y - 27 + nod, 1, 3, '#c8a098'); rr(g, x + 28, y - 18 + nod, 6, 1, '#a84838');
    },
    // 桃樹枝上的小銅鈴；g5chime 以後旁邊多一串劍鈴，mark('g5ring') 以後風吹過來會響
    g5bell(g, x, y, t) {
      const r = since('g5ring', t), sw = (r >= 0 ? 2.6 * Math.max(0.35, 1 - r / 7) : 0.3) * sin(t * 6.5), b = R0(sw * 0.6);
      rr(g, x, y - 5, 1, 4, '#c03a30'); rr(g, x - 1 + b, y - 1, 3, 1, '#c8a048'); rr(g, x - 2 + b, y, 5, 3, '#a8863c'); rr(g, x - 2 + b, y, 1, 3, '#d8b860'); rr(g, x - 1 + b, y + 1, 1, 1, '#5a9a78'); rr(g, x + 2 + b, y + 2, 1, 1, '#5a9a78'); rr(g, x - 3 + b, y + 3, 7, 1, '#7a5e28'); rr(g, x + b, y + 4, 1, 1, '#e8d080');
      if (F('g5chime')) {
        const cx = x + 10; rr(g, cx - 1, y - 6, 10, 1, '#8a6a40'); rr(g, cx + 4, y - 9, 1, 3, '#b89a68');
        for (let i = 0; i < 5; i++) { const q = R0(sw * (0.6 + i * 0.12) + (r >= 0 ? sin(t * 8 + i * 1.8) * 0.8 : 0)), h = 7 + (i * 3) % 4, px = cx - 1 + i * 2; rr(g, px, y - 5, 1, 2, '#b89a68'); rr(g, px + q, y - 3, 1, h, i % 2 ? '#dce8f4' : '#a8bccc'); rr(g, px + q, y - 3 + h, 1, 1, '#ffffff'); }
        if (r >= 0 && r < 6) for (let k = 0; k < 3; k++) { const u = (r * 0.55 + k / 3) % 1; g.globalAlpha = (1 - u) * 0.55; for (let a = -4; a <= 4; a++) { const q = a * 0.16; rr(g, cx - 8 - Math.cos(q) * u * 60, y + 2 + sin(q) * u * 60, 1, 2, '#e8f4ff'); } } g.globalAlpha = 1;
      }
    },
    g5ladder(g, x, y) { line(g, x - 5, y, x - 3, y - 44, '#8a6236', 2); line(g, x + 5, y, x + 3, y - 44, '#a87c48', 2); for (let k = 0; k < 8; k++) { const w = 4.6 - k * 0.24; rr(g, x - w, y - 4 - k * 5, w * 2, 1, '#c89a5c'); rr(g, x - w, y - 3 - k * 5, w * 2, 1, '#6a4a28'); } rr(g, x - 7, y, 15, 1, 'rgba(0,0,0,0.25)'); },
    g5ladder2(g, x, y) { P5.g5ladder(g, x, y + 24); },   // 腳在下面 24 點的地方，爬上去的人才會畫在梯子前面
    g5basin(g, x, y, t) { ell(g, x, y - 1, 13, 4, '#6a4a2c'); for (let k = 0; k < 5; k++) rr(g, x - 13 + k * 0.4, y - 6 + k, 26 - k * 0.8, 1, k === 1 ? '#c8a060' : '#94683c'); ell(g, x, y - 7, 13, 3, '#b88850'); ell(g, x, y - 7, 11, 2, '#7ab0c8'); rr(g, x - 6 + sin(t) * 2, y - 8, 6, 1, '#d8f0f8'); rr(g, x + 2 - sin(t) * 2, y - 6, 5, 1, '#a8d4e4'); },
    // 攤在櫃檯上的竹簡和一盞小油燈（放在櫃檯前面，往上畫 37 點才會在檯面上）
    g5slips(g, x, y0, t) { const y = y0 - 37; rr(g, x - 8, y - 2, 17, 3, '#6a5030'); for (let i = 0; i < 6; i++) { rr(g, x - 8 + i * 3, y - 4, 2, 5, i % 2 ? '#d8bc80' : '#e8d098'); rr(g, x - 8 + i * 3, y - 2 + (i % 2), 1, 2, '#4a3420'); } rr(g, x - 8, y - 3, 17, 1, '#8a4a34'); rr(g, x - 24, y - 4, 4, 4, '#a87840'); rr(g, x - 23, y - 6 - (sin(t * 7) > 0 ? 1 : 0), 2, 3, '#ffd070'); glow(g, x - 22, y - 5, 20, '#ffb050', 0.42); },
    g5straw(g, x, y) { ell(g, x, y, 19, 3, 'rgba(0,0,0,0.22)'); for (let k = 0; k < 7; k++) { const w = 10 + k * 1.3; rr(g, x - w, y - 7 + k, w * 2, 1, k < 2 ? '#f0d890' : k > 5 ? '#a8863c' : '#d8b860'); } for (let i = 0; i < 34; i++) rr(g, x - 18 + hs(i, 81) * 36, y - 8 + hs(i, 82) * 10, 2 + hs(i, 83) * 4, 1, ['#fff0b0', '#b89040', '#e8c870'][i % 3]); },
    // 雪地上的腳印：從後門外一路往右下出院子，左後腳那一串是拖著的
    g5tracks(g) {
      const at = (u) => [62 + u * 250, 96 + u * 58 + sin(u * 7) * 7];
      for (let i = 0; i < 34; i++) { const [x, y] = at(i / 33), s = i % 2 ? 2 : -2; rr(g, x, y + s, 3, 2, 'rgba(66,82,112,0.62)'); rr(g, x + 3, y + s, 1, 1, 'rgba(66,82,112,0.5)'); if (i % 2 === 0) { rr(g, x - 6, y + s + 1, 6, 1, 'rgba(66,82,112,0.34)'); } rr(g, x, y + s + 2, 3, 1, 'rgba(255,255,255,0.5)'); }
    },
  };
  Object.assign(Village141.PROP197, P5);
  const reg = (id, k) => Stage140.look('p:' + id, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  for (const k in P5) reg(k, k);
  for (const n of [1, 2, 3, 4]) reg('g5tea' + n, 'g5tea');
  // 白狼：瘦、左後腿拖著走、耳朵上有一道缺口。沒在走路的時候都趴著，下巴擱在前腳上
  Beast157.wolfold = (g, e) => {
    const x = R0(e.x), y = R0(e.y), now = typeof ANIM !== 'undefined' ? ANIM.t : Date.now() / 1000, walk = !!(e.path && e.path.length), lie = !walk;
    const B = '#eef2f8', S = '#c2ccda', D = '#8c98ac', K = '#4c5668', p = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    g.save();
    try {
      if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
      g.fillStyle = 'rgba(30,40,60,0.28)'; g.fillRect(x - 13, y - 1, 27, 2);
      if (e.face === -1) { g.translate(x * 2, 0); g.scale(-1, 1); }
      const head = (hx, hy) => {   // hx, hy：頭的左上角
        p(K, hx - 1, hy - 1, 10, 7); p(B, hx, hy, 7, 5); p(B, hx + 6, hy + 2, 4, 3); p(S, hx, hy + 4, 9, 1); p('#22262e', hx + 9, hy + 2, 2, 1); p(K, hx + 7, hy + 5, 3, 1); p('#d8a030', hx + 5, hy + 1, 1, 1); p('#22262e', hx + 6, hy + 1, 1, 1);
        p(K, hx - 1, hy - 4, 4, 4); p(B, hx, hy - 3, 2, 3); p('#e0b0b0', hx + 1, hy - 2, 1, 2); p(K, hx + 3, hy - 4, 4, 4); p(B, hx + 4, hy - 3, 2, 3); p(K, hx + 5, hy - 3, 1, 1);   // 右耳缺了一角
      };
      if (lie) {
        const br = sin(now * 1.6) > 0.3 ? 1 : 0;
        p(K, x - 14, y - 8 - br, 23, 8 + br); p(B, x - 13, y - 7 - br, 21, 6 + br); p(S, x - 13, y - 3, 21, 2); for (let k = 0; k < 4; k++) p(S, x - 4 + k * 3, y - 6, 1, 3); p(D, x - 12, y - 2, 6, 1);
        p(K, x - 19, y - 4, 7, 4); p(B, x - 18, y - 3, 7, 2); p(S, x - 18, y - 2, 6, 1);
        p(K, x + 6, y - 3, 13, 3); p(B, x + 7, y - 2, 11, 1);
        head(x + 7, y - (F('g5wolfup') ? 11 : 8));
      } else {
        const st = walk ? (Math.floor(now * 6) % 2 ? 1 : -1) : 0, leg = (lx, d, c) => { p(K, lx - 1 + d, y - 7, 4, 7); p(c, lx + d, y - 7, 2, 6); p(D, lx + d, y - 1, 3, 1); };
        p(K, x - 17, y - 13, 6, 4); p(B, x - 16, y - 12, 6, 2); p(K, x - 18, y - 11, 3, 6); p(B, x - 17, y - 10, 2, 4);
        leg(x - 9, walk ? -2 : -1, S); leg(x + 5, -st, S);
        p(K, x - 13, y - 15, 24, 10); p(B, x - 12, y - 14, 22, 5); p(S, x - 10, y - 9, 19, 2); p(B, x - 12, y - 9, 6, 2); p('#ffffff', x - 11, y - 14, 19, 1); for (let k = 0; k < 4; k++) p(S, x - 3 + k * 3, y - 12, 1, 4);
        leg(x - 6, st, B); leg(x + 7, st, B);
        p(K, x + 8, y - 18, 5, 10); p(B, x + 8, y - 17, 5, 8); p(S, x + 8, y - 10, 4, 1);
        head(x + 11, y - 21);
      }
    } finally { g.restore(); }
    return true;
  };
  Stage140.look('o:g5wolf', { beast157: 'wolfold' });   // 後話裡變老的那一頭（支線裡遠遠看到的是 G2 的 wolf）
})();
// ---------- 後話（後半） ----------
// 後話（後半）用的東西：都是放在地上或小桌上的道具，走位表寫 ['put', 'p:g6…', 位置]，跟上面 v197festbg 的 p:bowl 一樣當成人放上場（ui-06 的 v198stage G6）
(function () {
  const { rr, sh, ell, table, plate, smoke } = Village141.kit196, R0 = Math.round, sin = Math.sin;
  const tb = (g, x, y, c) => table(g, x - 17, y - 14, 34, 14, c || '#8a5a38');   // 小方桌，桌面在腳下往上 14 點
  const ln = (g, a, b, c, d, col) => BGX.line(g, a, b, c, d, col, 1);
  const halo = (g, x, y, w, h, c, a) => { for (let i = 1; i <= 7; i++) { g.globalAlpha = a / 3.2; ell(g, x, y, w * i / 7, h * i / 7, c); } g.globalAlpha = 1; };   // 疊七層，邊緣才不會硬
  const paper = (g, x, y, w) => { rr(g, x, y, w, 2, '#fbf4e0'); rr(g, x, y + 1, w, 1, '#d8ccac'); rr(g, x + 1, y, w - 3, 1, '#8a7a6a'); };
  const book = (g, x, y) => { rr(g, x - 7, y - 1, 15, 2, '#6a4a30'); rr(g, x - 6, y - 3, 6, 3, '#fbf4e0'); rr(g, x + 1, y - 3, 6, 3, '#f4ead0'); rr(g, x, y - 3, 1, 3, '#b8a888'); for (let k = 0; k < 2; k++) { rr(g, x - 5, y - 3 + k * 2, 4, 1, '#8a7a6a'); rr(g, x + 2, y - 3 + k * 2, 4, 1, '#8a7a6a'); } };
  const lamp = (g, x, y, t) => { rr(g, x - 1, y - 2, 4, 2, '#6a4a2a'); rr(g, x, y - 5, 2, 3, '#a87848'); const f = R0(sin(t * 7) * 0.5); rr(g, x, y - 8 - f, 2, 3 + f, '#ffb040'); rr(g, x, y - 7, 1, 2, '#fff0b0'); halo(g, x + 1, y - 6, 13, 10, '#ffd080', 0.13); };
  const bowl = (g, x, y) => { rr(g, x - 4, y - 4, 9, 1, '#fffaf0'); rr(g, x - 3, y - 3, 7, 2, '#e8e2d4'); rr(g, x - 3, y - 3, 7, 1, '#4a6aa8'); rr(g, x - 2, y - 1, 5, 1, '#b8b0a0'); rr(g, x - 3, y - 4, 7, 1, '#d8a050'); };
  const shard = (g, x, y, w, h, t, i) => {   // 一片碎鏡：不規則的邊、裡面站著一個小七，每一片都跟他有一點不一樣
    for (let k = 0; k < h; k++) { const a = k < 2 ? 2 - k : 0, b = k > h - 3 ? k - h + 3 : (k * 7 + i * 5) % 4 === 0 ? 1 : 0; rr(g, x + a - 1, y + k, w - a - b + 2, 1, '#3a4a68'); rr(g, x + a, y + k, w - a - b, 1, k < h / 2 ? '#cfe4f4' : '#a8c6e0'); }
    const cx = x + (w >> 1), H = [0, 1, -1, 0, 1, 0][i], c = ['#7a2a2a', '#8a4a7a', '#3a6a5a', '#8a6a2a', '#4a5a8a', '#6a4a3a'][i];
    rr(g, cx - 1, y + 3 - H, 3, 2, '#2a1c18'); rr(g, cx - 1, y + 5 - H, 3, 2, '#f0c8a0'); rr(g, cx - 2, y + 7 - H, 5, 3 + H, c); rr(g, cx - 1, y + 10, 1, h - 12, '#2a2220'); rr(g, cx + 1, y + 10, 1, h - 12, '#2a2220');
    if (i % 2) rr(g, cx - 3, y + 6 - H, 1, 3, c); else rr(g, cx + 3, y + 6 - H, 1, 3, c);
    const u = (t * 0.5 + i * 0.37) % 1; if (u < 0.3) { g.globalAlpha = 0.8; ln(g, x + 1 + R0(u * w * 2), y + 2, x + R0(u * w * 2) - 1, y + 5, '#ffffff'); g.globalAlpha = 1; }
  };
  const horse = (g, x, y, t, e, flag) => {   // 赤兔：朝右畫，朝左時翻過來；走路時四條腿輪流動
    const walk = !!(e && e.moving), k = walk ? Math.floor(t * 9) % 4 : 0, st = [2, 0, -2, 0][k], bob = walk && k % 2 ? 1 : 0, B = '#b03a26', L = '#d8603c', D = '#7a2216', M = '#2a1210';
    rr(g, x - 14, y - 1, 28, 2, 'rgba(0,0,0,0.25)');
    g.save();
    try {
      if (e && e.face === -1) { g.translate(x * 2, 0); g.scale(-1, 1); }
      const leg = (lx, d, c) => { rr(g, lx + (d > 0 ? 1 : d < 0 ? -1 : 0), y - 9, 2, 5, c); rr(g, lx + d, y - 5, 2, 4, c); rr(g, lx + d, y - 1, 2, 1, '#1a0e0c'); };
      leg(x - 9, -st, D); leg(x + 7, st, D); leg(x - 7, st, B); leg(x + 5, -st, B);
      const Y = y - bob;
      rr(g, x - 11, Y - 17, 21, 9, B); rr(g, x - 10, Y - 18, 19, 1, L); rr(g, x - 11, Y - 10, 21, 2, D); rr(g, x - 12, Y - 16, 1, 5, B);
      const tl = walk ? R0(sin(t * 9) * 1.5) : (t % 5 < 0.6 ? 1 : 0); rr(g, x - 14, Y - 17, 2, 3, M); rr(g, x - 15 - tl, Y - 15, 2, 7, M); rr(g, x - 16 - tl, Y - 10, 2, 3, M);
      const dn = !walk && t % 8 > 6.4 ? 3 : 0;
      rr(g, x + 8, Y - 21 + dn, 5, 7, B); rr(g, x + 10, Y - 25 + dn, 5, 6, B); rr(g, x + 8, Y - 25 + dn, 3, 10, M); rr(g, x + 12, Y - 27 + dn, 7, 5, B); rr(g, x + 12, Y - 27 + dn, 6, 1, L); rr(g, x + 17, Y - 24 + dn, 3, 2, D); rr(g, x + 12, Y - 29 + dn, 1, 2, B); rr(g, x + 14, Y - 29 + dn, 1, 2, D);
      rr(g, x + 15, Y - 26 + dn, 1, 1, '#120808'); rr(g, x + 13, Y - 24 + dn, 6, 1, '#e8b848');
      rr(g, x - 4, Y - 19, 9, 2, '#6a2a18'); rr(g, x - 4, Y - 17, 9, 5, '#2a4a7a'); rr(g, x - 4, Y - 13, 9, 1, '#e8b848'); rr(g, x - 5, Y - 20, 2, 2, '#8a3a20'); rr(g, x + 5, Y - 20, 1, 2, '#8a3a20');
      if (flag) { rr(g, x - 7, Y - 46, 1, 32, '#1c1614'); rr(g, x - 8, Y - 46, 1, 30, '#3a302c'); for (let i = 0; i < 12; i++) { const w = R0(sin(t * (walk ? 13 : 4) - i * 0.7) * (walk ? 1.6 : 0.8)); rr(g, x - 9 - i, Y - 45 + w + (walk ? 0 : R0(i * 0.4)), 1, 8, i % 4 === 3 ? '#a02418' : '#c8342a'); } }
    } finally { g.restore(); }
  };
  const Q = {
    g6tb(g, x, y) { tb(g, x, y); },   // 空的小桌
    g6sack(g, x, y) { rr(g, x - 6, y, 13, 1, 'rgba(0,0,0,0.25)'); rr(g, x - 6, y - 8, 12, 8, '#8a6a44'); rr(g, x - 5, y - 9, 10, 1, '#8a6a44'); rr(g, x - 6, y - 8, 2, 8, '#b08a5c'); rr(g, x + 4, y - 7, 2, 7, '#5e4428'); rr(g, x - 2, y - 12, 4, 3, '#a87c50'); rr(g, x - 3, y - 10, 6, 1, '#4a3420'); },   // 放在腳邊的包袱、竹簍
    // —— 柳如煙：書台（帽子、醒木）、後面的班旗、寫信的桌子 ——
    g6banner(g, x, y, t) {
      for (const d of [-25, 24]) { rr(g, x + d, y - 48, 2, 48, '#5a3a24'); rr(g, x + d, y - 48, 1, 48, '#8a6040'); rr(g, x + d - 1, y - 50, 4, 2, '#d8a848'); }
      rr(g, x - 24, y - 47, 48, 1, '#8a6040');
      for (let i = 0; i < 46; i++) { const w = R0(sin(t * 1.3 + i * 0.16) * 0.9); rr(g, x - 23 + i, y - 46 + w, 1, 20, i % 9 === 8 ? '#b8a684' : '#cdbb98'); rr(g, x - 23 + i, y - 27 + w, 1, 1, '#8a7452'); if ((i * 5) % 13 === 0) rr(g, x - 23 + i, y - 26 + w, 1, 1, '#a89470'); }
      const Z = { qing: ['...#...', '#######', '#.#.#..', '#######', '#.#.#..', '#.####.', '##.##.#'], yun: ['#######', '...#...', '#######', '#.#.#.#', '.#####.', '..#....', '.####.#'], ban: ['##.#.##', '.#.#..#', '##.#.##', '.#.#..#', '.#.#..#', '##.#.##', '..#....'] };
      ['qing', 'yun', 'ban'].forEach((k, n) => { const ox = x - 18 + n * 13, w = R0(sin(t * 1.3 + (n * 13 + 8) * 0.16) * 0.9); Z[k].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { rr(g, ox + i * 1.4, y - 41 + w + j * 1.45, 2, 1, '#b02820'); } }); });
    },
    g6desk(g, x, y) { table(g, x - 15, y - 13, 30, 13, '#7a4a2c', '#a02c24'); rr(g, x - 11, y - 17, 8, 4, '#3a6a8a'); rr(g, x - 12, y - 15, 10, 2, '#e0c050'); rr(g, x - 9, y - 19, 4, 2, '#3a6a8a'); rr(g, x - 8, y - 20, 2, 1, '#d84a3a'); rr(g, x + 5, y - 15, 6, 2, '#2a1610'); rr(g, x + 5, y - 15, 6, 1, '#6a3a24'); },
    g6stand(g, x, y) { table(g, x - 15, y - 13, 30, 13, '#7a4a2c', '#a02c24'); rr(g, x + 5, y - 15, 6, 2, '#2a1610'); rr(g, x + 5, y - 15, 6, 1, '#6a3a24'); rr(g, x - 9, y - 14, 9, 1, '#f4ead0'); rr(g, x - 9, y - 15, 9, 1, '#c8a468'); },   // 只有醒木和扇子
    g6write(g, x, y, t) { tb(g, x, y); paper(g, x - 14, y - 16, 9); rr(g, x - 3, y - 16, 8, 3, '#c8b088'); rr(g, x - 3, y - 16, 2, 1, '#3a2418'); rr(g, x + 3, y - 14, 2, 1, '#3a2418'); lamp(g, x + 11, y - 14, t); },
    // —— 艾山：桃木墓牌，嵌了星砂以後會亮 ——
    g6plaque(g, x, y) { tb(g, x, y); rr(g, x - 5, y - 32, 11, 18, '#6a4028'); rr(g, x - 4, y - 32, 9, 18, '#a8683c'); rr(g, x - 4, y - 32, 1, 18, '#c88a58'); rr(g, x - 3, y - 33, 7, 1, '#a8683c'); for (const [a, b, w, h] of [[-2, -29, 5, 1], [0, -30, 1, 5], [-1, -26, 3, 1], [-2, -22, 5, 1], [0, -23, 1, 6], [-1, -19, 3, 1]]) rr(g, x + a, y + b, w, h, '#4a2414'); },
    g6plaqueG(g, x, y, t) {
      Q.g6plaque(g, x, y); const a = 0.8 + sin(t * 2.2) * 0.2;
      halo(g, x, y - 23, 40, 30, '#a8d8ff', 0.16 * a); g.globalAlpha = a;
      for (const [q, b, w, h] of [[-2, -29, 5, 1], [0, -30, 1, 5], [-1, -26, 3, 1], [-2, -22, 5, 1], [0, -23, 1, 6], [-1, -19, 3, 1]]) rr(g, x + q, y + b, w, h, '#eaf8ff');
      for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1; g.globalAlpha = (1 - u) * 0.9; rr(g, x - 9 + (i * 13) % 19 + sin(t + i) * 2, y - 16 - u * 26, 1, 1, i % 2 ? '#fff4c0' : '#c8ecff'); } g.globalAlpha = 1;
    },
    g6log(g, x, y) { rr(g, x - 11, y, 23, 1, 'rgba(0,0,0,0.25)'); rr(g, x - 11, y - 6, 21, 6, '#7a4a30'); rr(g, x - 11, y - 6, 21, 1, '#a8704a'); rr(g, x - 11, y - 1, 21, 1, '#4a2a1a'); for (const d of [-7, -1, 5]) rr(g, x + d, y - 4, 3, 1, '#5a3422'); rr(g, x + 9, y - 6, 3, 6, '#d8a878'); rr(g, x + 10, y - 4, 1, 2, '#8a5a3a'); },
    g6char(g, x, y) { for (const [a, b, w, h] of [[-6, -9, 13, 1], [-3, -11, 1, 4], [3, -11, 1, 4], [-5, -6, 11, 1], [-2, -7, 1, 4], [2, -7, 1, 4], [-2, -4, 5, 1], [-6, -2, 13, 1], [0, -4, 1, 7], [-3, 0, 2, 1], [2, 0, 2, 1], [-5, 1, 2, 1], [4, 1, 2, 1]]) rr(g, x + a, y + b, w, h, '#2a2420'); },   // 炭條寫的「葉」
    g6char2(g, x, y) { for (const [a, b, w, h] of [[-5, -8, 9, 1], [4, -9, 3, 1], [-3, -11, 1, 5], [2, -10, 1, 3], [-6, -5, 8, 1], [3, -4, 4, 1], [-1, -6, 1, 4], [3, -7, 1, 4], [-2, -2, 6, 1], [-7, 0, 9, 1], [2, 1, 5, 1], [1, -3, 1, 6], [-4, 2, 2, 1], [4, 3, 3, 1]]) rr(g, x + a, y + b, w, h, '#3a322c'); },   // 他描的，歪七扭八
    // —— 白芷：抽屜、攤開的《灶邊方》、陶罐 ——
    g6drawer(g, x, y, t) { tb(g, x, y); rr(g, x - 13, y - 21, 15, 7, '#5a3820'); rr(g, x - 12, y - 20, 13, 5, '#8a5c34'); rr(g, x - 12, y - 20, 13, 1, '#b07c4c'); rr(g, x - 9, y - 18, 7, 3, '#e8d8b0'); rr(g, x - 7, y - 18, 1, 3, '#3a2a20'); rr(g, x - 4, y - 18, 1, 3, '#3a2a20'); lamp(g, x + 11, y - 14, t); },
    g6book(g, x, y, t) { tb(g, x, y); book(g, x - 5, y - 14); lamp(g, x + 11, y - 14, t); },
    g6jar(g, x, y, t) { tb(g, x, y); rr(g, x - 11, y - 23, 9, 9, '#a85c34'); rr(g, x - 12, y - 21, 11, 5, '#a85c34'); rr(g, x - 11, y - 22, 2, 7, '#d0865a'); rr(g, x - 11, y - 25, 9, 3, '#e8dcc0'); rr(g, x - 11, y - 23, 9, 1, '#c0402c'); smoke(g, x - 7, y - 26, t, { n: 5, h: 13, a: 0.25, w: 4 }); },
    g6jarB(g, x, y, t) { Q.g6jar(g, x, y, t); rr(g, x + 2, y - 17, 11, 3, '#6a4a30'); rr(g, x + 2, y - 18, 11, 2, '#5a7a9a'); rr(g, x + 4, y - 18, 4, 1, '#f4ead0'); },
    // —— 謝夫：蒸籠、多擺的一副碗筷 ——
    g6steam(g, x, y, t) { tb(g, x, y); rr(g, x - 9, y - 21, 18, 7, '#c89a58'); rr(g, x - 9, y - 21, 18, 1, '#e8c890'); rr(g, x - 9, y - 18, 18, 1, '#8a6030'); rr(g, x - 10, y - 15, 20, 1, '#8a6030'); for (let i = 0; i < 4; i++) rr(g, x - 7 + i * 4, y - 23, 3, 2, '#f4d478'); smoke(g, x, y - 23, t, { n: 8, h: 22, a: 0.38, w: 6 }); },
    g6steamB(g, x, y, t) { table(g, x - 19, y - 14, 41, 14, '#8a5a38'); smoke(g, x + 5, y - 23, t, { n: 8, h: 22, a: 0.38, w: 6 }); rr(g, x - 4, y - 21, 18, 7, '#c89a58'); rr(g, x - 4, y - 21, 18, 1, '#e8c890'); rr(g, x - 4, y - 18, 18, 1, '#8a6030'); rr(g, x - 5, y - 15, 20, 1, '#8a6030'); for (let i = 0; i < 3; i++) rr(g, x + 2 + i * 4, y - 23, 3, 2, '#f4d478'); bowl(g, x - 11, y - 14); rr(g, x - 13, y - 20, 4, 2, '#f4d478'); rr(g, x - 17, y - 16, 1, 3, '#5a3020'); },
    g6porridge(g, x, y, t) { tb(g, x, y); bowl(g, x, y - 14); rr(g, x + 7, y - 15, 5, 1, '#c89a60'); smoke(g, x, y - 19, t, { n: 4, h: 11, a: 0.24, w: 3 }); },
    g6clocks(g, x, y, t) { rr(g, x - 7, y, 15, 1, 'rgba(0,0,0,0.25)'); rr(g, x - 7, y - 11, 15, 11, '#7a5a38'); rr(g, x - 7, y - 11, 2, 11, '#a07c50'); rr(g, x - 7, y - 6, 15, 1, '#4a3420'); for (const [d, h] of [[-5, 15], [0, 18], [5, 14]]) { rr(g, x + d - 2, y - h, 5, 5, '#c8a050'); rr(g, x + d - 1, y - h + 1, 3, 3, '#fbf4e0'); rr(g, x + d, y - h + 1 + (Math.floor(t * 2 + d) % 2), 1, 1, '#2a1a10'); } },   // 修鐘師傅揹的那簍鐘
    // —— 呂布：赤兔、橫在桌上的黑旗桿、縫好的小旗 ——
    g6chitu(g, x, y, t, e) { horse(g, x, y, t, e, false); },
    g6chituF(g, x, y, t, e) { horse(g, x, y, t, e, true); },
    g6rod(g, x, y) { tb(g, x, y); rr(g, x - 27, y - 17, 54, 2, '#1c1614'); rr(g, x - 27, y - 17, 54, 1, '#4a3e38'); rr(g, x + 27, y - 18, 2, 4, '#3a302c'); },
    g6sew(g, x, y) { Q.g6rod(g, x, y); rr(g, x - 9, y - 16, 12, 5, '#c8342a'); rr(g, x - 9, y - 16, 12, 1, '#e8604a'); rr(g, x - 7, y - 11, 9, 1, '#8a1c14'); rr(g, x + 7, y - 19, 8, 4, '#b08848'); rr(g, x + 7, y - 20, 8, 1, '#d8b878'); rr(g, x + 9, y - 21, 2, 1, '#e8e4da'); rr(g, x + 12, y - 21, 2, 1, '#c8342a'); },
    g6pole(g, x, y, t) { rr(g, x - 4, y - 2, 9, 3, '#5a3a24'); rr(g, x, y - 50, 2, 49, '#1c1614'); rr(g, x, y - 50, 1, 49, '#4a3e38'); for (let i = 0; i < 9; i++) { const w = R0(sin(t * 1.6 - i * 0.6) * 0.7); rr(g, x + 2 + i, y - 49 + w + R0(i * 0.5), 1, 9, i % 4 === 3 ? '#a02418' : '#c8342a'); if (i % 2 === 0) { rr(g, x + 2 + i, y - 49 + w + R0(i * 0.5), 1, 1, '#f8d8b8'); rr(g, x + 2 + i, y - 41 + w + R0(i * 0.5), 1, 1, '#f8d8b8'); } if (i === 8) rr(g, x + 10, y - 48 + w + 4, 1, 7, '#e88a6a'); } },
    // —— 甜姑：銅鍋 ——
    g6pot(g, x, y) { rr(g, x - 8, y, 17, 1, 'rgba(0,0,0,0.25)'); for (let k = 0; k < 8; k++) { const w = 8 - (k > 5 ? k - 4 : k > 3 ? 1 : 0); rr(g, x - w, y - 8 + k, w * 2, 1, '#c07a34'); rr(g, x - w, y - 8 + k, 2, 1, '#e8a860'); rr(g, x + w - 2, y - 8 + k, 2, 1, '#8a4e1e'); } rr(g, x - 9, y - 9, 18, 1, '#f0c080'); rr(g, x - 7, y - 8, 14, 1, '#5a3214'); rr(g, x - 11, y - 7, 3, 2, '#8a4e1e'); rr(g, x + 8, y - 7, 3, 2, '#8a4e1e'); },
    g6potD(g, x, y) { rr(g, x - 9, y, 18, 1, 'rgba(0,0,0,0.25)'); for (let k = 0; k < 8; k++) { const w = 5 + Math.min(4, k); rr(g, x - w, y - 8 + k, w * 2, 1, '#c07a34'); rr(g, x - w, y - 8 + k, 2, 1, '#e8a860'); rr(g, x + w - 2, y - 8 + k, 2, 1, '#8a4e1e'); } rr(g, x - 4, y - 8, 8, 1, '#e8b070'); for (const d of [-3, -1, 1, 3]) rr(g, x + d, y - 6, 1, 2, '#6a3814'); },
    // —— 海老大：舵輪、桌上那片會亮的魚鱗 ——
    g6wheel(g, x, y, t) {
      rr(g, x - 10, y - 1, 21, 3, 'rgba(0,0,0,0.25)'); rr(g, x - 9, y - 3, 19, 3, '#5a3a22'); rr(g, x - 2, y - 14, 5, 12, '#6a4428'); rr(g, x - 2, y - 14, 1, 12, '#9a6a40');
      const cx = x, cy = y - 20, a0 = sin(t * 0.5) * 0.25;
      for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; ln(g, cx, cy, cx + R0(Math.cos(a) * 14), cy + R0(sin(a) * 14), '#8a5a34'); rr(g, cx + Math.cos(a) * 14 - 1, cy + sin(a) * 14 - 1, 2, 2, '#b88450'); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; rr(g, cx + Math.cos(a) * 10 - 1, cy + sin(a) * 10 - 1, 2, 2, i > 22 ? '#a87444' : '#6a4024'); }
      rr(g, cx - 2, cy - 2, 5, 5, '#c89a48'); rr(g, cx - 1, cy - 2, 2, 1, '#f0d080');
    },
    g6seven(g, x, y, t) { table(g, x - 26, y - 13, 52, 13, '#8a5a38'); for (let i = 0; i < 7; i++) { bowl(g, x - 21 + i * 7, y - 12 - (i % 2)); smoke(g, x - 21 + i * 7, y - 18, t + i, { n: 3, h: 10, a: 0.22, w: 3 }); } },   // 擺成一排的七碗湯
    g6scale(g, x, y, t) { tb(g, x, y); halo(g, x, y - 18, 50, 30, '#a8f0e8', 0.2 + sin(t * 2) * 0.03); rr(g, x - 4, y - 20, 9, 6, '#5ab8b0'); rr(g, x - 3, y - 21, 7, 7, '#a8f0e0'); rr(g, x - 2, y - 20, 4, 4, '#f0fffa'); rr(g, x - 8, y - 15, 17, 1, '#6a5a7a'); },
    // —— 小七：銅板塔、竹竿上的六片碎鏡（最上面站的是他本人）——
    g6coins(g, x, y) { rr(g, x - 3, y, 8, 1, 'rgba(0,0,0,0.3)'); for (let i = 0; i < 7; i++) { const d = i % 2; rr(g, x - 3 + d, y - 1 - i * 1.4, 6, 1, i % 2 ? '#c89030' : '#f0c850'); } },
    g6tower(g, x, y, t) {
      rr(g, x - 20, y, 42, 2, 'rgba(0,0,0,0.28)'); table(g, x - 17, y - 14, 34, 14, '#8a5a38'); table(g, x - 12, y - 27, 24, 13, '#7a4e30'); rr(g, x - 7, y - 36, 14, 2, '#a87444'); rr(g, x - 6, y - 34, 2, 7, '#6a4428'); rr(g, x + 4, y - 34, 2, 7, '#6a4428');
      rr(g, x + 21, y - 62, 2, 62, '#6a8a3a'); rr(g, x + 21, y - 62, 1, 62, '#a0c060'); for (let k = 8; k < 60; k += 10) rr(g, x + 21, y - 62 + k, 2, 1, '#4a6a28');
      const P = [[23, -20], [8, -21], [24, -38], [7, -41], [24, -57], [9, -61]]; P.forEach(([a, b], i) => shard(g, x + a, y + b, 12, 16, t, i));
    },
    g6lamps(g, x, y, t) { for (const [d, k] of [[-9, 1], [8, 0]]) { const X = x + d; halo(g, X, y - 7, k ? 17 : 12, k ? 13 : 9, '#ffc870', 0.16 + sin(t * 3 + d) * 0.02); rr(g, X - 4 - k, y, 9 + k * 2, 1, 'rgba(0,0,0,0.25)'); rr(g, X - 3 - k, y - 10 - k * 2, 7 + k * 2, 10 + k * 2, '#5a3a22'); rr(g, X - 2 - k, y - 9 - k * 2, 5 + k * 2, 8 + k * 2, '#ffd890'); rr(g, X, y - 6 - R0(sin(t * 7 + d) * 0.5), 1 + k, 3, '#fff6d0'); rr(g, X - 4 - k, y - 11 - k * 2, 9 + k * 2, 1, '#8a5a34'); rr(g, X - 1, y - 14 - k * 2, 3, 1, '#8a5a34'); } },   // 船頭那兩盞，一大一小
    // —— 秋水：削好的長竹竿，靠在門邊 ——
    g6bamboo(g, x, y) { for (let k = 0; k < 92; k++) { const u = k / 92; rr(g, x + u * 13, y - k, 2, 1, k % 15 === 14 ? '#5a6a30' : '#b8c078'); rr(g, x + u * 13, y - k, 1, 1, k % 15 === 14 ? '#4a5a28' : '#dce4a4'); } },
    // —— 莫回：門邊的碎鏡、兩碗麵 ——
    g6glass(g, x, y, t) { tb(g, x, y); rr(g, x - 6, y - 17, 13, 3, '#4a5a78'); rr(g, x - 5, y - 18, 11, 3, '#c8dcf0'); rr(g, x - 3, y - 18, 3, 2, '#f8fcff'); rr(g, x + 2, y - 17, 2, 1, '#6a4a3a'); halo(g, x, y - 20, 22, 14, '#d8ecff', 0.14 + sin(t * 1.8) * 0.03); for (let i = 0; i < 5; i++) { const u = (t * 0.18 + i / 5) % 1; g.globalAlpha = 0.8 * sin(u * Math.PI); rr(g, x - 7 + i * 3.4 + sin(t + i) * 1.5, y - 34 + u * 16, 1, 1, '#ffffff'); } g.globalAlpha = 1; },
    g6noodle(g, x, y, t) { tb(g, x, y); rr(g, x - 3, y - 16, 7, 2, '#c8dcf0'); rr(g, x - 1, y - 16, 2, 1, '#ffffff'); for (const d of [-11, 11]) { bowl(g, x + d, y - 14); smoke(g, x + d, y - 19, t + d, { n: 5, h: 15, a: 0.34, w: 4 }); } },
    // —— 鍾晚：夾菜不用；慧明：佔了半個盤子的菇王傘心；血手：砧板上的魚、蒸好的魚片 ——
    g6mush(g, x, y, t) { tb(g, x, y); rr(g, x - 14, y - 16, 28, 2, '#f4f0e6'); rr(g, x - 12, y - 14, 24, 1, '#b8b4aa'); for (const d of [-12, 8]) for (let i = 0; i < 2; i++) { rr(g, x + d + i * 3 - 1, y - 18 + i, 3, 2, '#e8c070'); rr(g, x + d + i * 3 - 1, y - 18 + i, 3, 1, '#f8e0a0'); } for (let k = 0; k < 7; k++) { const w = R0(4 + sin(k / 6 * Math.PI * 0.6) * 4); rr(g, x - w, y - 24 + k, w * 2, 1, k < 2 ? '#a8683c' : '#8a4e2a'); } rr(g, x - 3, y - 23, 4, 1, '#d8a070'); rr(g, x - 6, y - 17, 13, 1, '#5a3018'); smoke(g, x, y - 25, t, { n: 6, h: 16, a: 0.3, w: 5 }); },
    g6cut(g, x, y) { tb(g, x, y); rr(g, x - 13, y - 16, 26, 2, '#d8b078'); rr(g, x - 13, y - 16, 26, 1, '#f0d0a0'); rr(g, x - 9, y - 19, 14, 3, '#9ab0c0'); rr(g, x - 8, y - 20, 11, 1, '#d8e8f0'); rr(g, x + 5, y - 20, 3, 5, '#7a90a4'); rr(g, x - 8, y - 18, 1, 1, '#1a1a20'); },
    g6fish(g, x, y, t) { tb(g, x, y); rr(g, x - 11, y - 16, 22, 2, '#f4f0e6'); rr(g, x - 9, y - 14, 18, 1, '#b8b4aa'); for (let i = 0; i < 6; i++) { rr(g, x - 9 + i * 3, y - 18 + (i % 2), 4, 2, '#fdfaf2'); rr(g, x - 9 + i * 3, y - 17 + (i % 2), 4, 1, '#dce4e0'); } rr(g, x - 2, y - 19, 3, 1, '#7ab060'); smoke(g, x, y - 20, t, { n: 7, h: 18, a: 0.34, w: 5 }); },
  };
  Object.assign(Village141.props198 = Village141.props198 || {}, Q);
  for (const k in Q) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();

// ===== [v198qixibg] 七夕夜的四張夜景、攤子和道具 =====
// 用途：七夕夜新版本（story-11 的 QIXI198）用的圖
// - 新背景：lamp_bank 放水燈的溪邊、melon_shed 瓜棚、stubble 收割後的田、fisher_yard 河邊的漁家
// - 現有場景裡多出來的東西：打鐵花的火星、天燈、下雨時丟下來的銅錢、初七的月亮只亮右邊一半（由 Fest197.fx 打開，演出表用 E 的第四個參數和 mark 設）
// - 攤子和道具（套圈攤、銅鑼柱、皮影的白布、鳥籠、曇花……）當成人一樣放上場：['put', 'p:ring', 位置]，加在 v197festbg 的 PROP 裡
(function () {
  if (typeof Stage140 === 'undefined' || typeof Village141 === 'undefined' || !Village141.kit197) return;
  const kit = Village141.kit196, { rr, sh, ell, hs, mod, man, table, plate, basket, layer, smoke, glow, CLO } = kit;
  const { F, since, ent, ease, more, once, PROP } = Village141.kit197;
  const R0 = Math.round, sin = Math.sin, cos = Math.cos, P = () => window.BG43, K = () => Village141.kit156, line = (g, a, b, c, d, col, w) => BGX.line(g, a, b, c, d, col, w || 1);

  // ---------- 初七的夜空：銀河、兩岸的牛郎織女、右邊亮一半的月亮 ----------
  const halfMoon = (g, x, y, r) => { for (let dy = -r; dy <= r; dy++) { const w = Math.sqrt(r * r + 2 - dy * dy); for (let dx = -R0(w); dx <= R0(w); dx++) rr(g, x + dx, y + dy, 1, 1, dx < -1 ? '#1c2648' : dx < 1 ? '#c8bc94' : dx > w - 2 ? '#ece0b0' : '#fff6d6'); } };
  const bigStar = (g, x, y, c) => { rr(g, x - 1, y - 1, 3, 3, c); rr(g, x - 4, y, 9, 1, c); rr(g, x, y - 4, 1, 9, c); rr(g, x - 1, y, 3, 1, '#ffffff'); rr(g, x, y - 1, 1, 3, '#ffffff'); };
  const night = (g, R, h, o) => {
    const B = P(); B.ditherGrad(g, 0, h, ['#050920', '#0c1434', '#18244c', '#2a3a64']);
    B.milkyWay(g, R, o.way[0], o.way[1], o.way[2], o.way[3], 34); B.milkyWay(g, R, o.way[0], o.way[1], o.way[2], o.way[3], 16, '#a8b4f0', '#ffffff');
    B.stars(g, R, 130, h - 26, '#d8e0ff', '#ffe8b8'); for (const [x, y, c] of o.star) bigStar(g, x, y, c);
    B.ditherGlow(g, o.moon[0] + 2, o.moon[1], 26, '#ffeebc', 0.3); halfMoon(g, o.moon[0], o.moon[1], 9);
  };
  // 現有的夜景畫的是滿月：七夕把左半邊蓋暗（位置、半徑和每一列的寬度都跟 BG43.moon 一樣，才不會露出邊或蓋到旁邊）
  const MOON = { arch_bridge: [262, 24, 8], moyu_hut: [70, 24, 8], creek_boat: [214, 24, 8], glade: [90, 24, 8], market: [278, 22, 9], mk_dock: [250, 24, 9], mk_gate: [268, 22, 9] };
  for (const k in MOON) more(k, { back(g) { if (!F('half') || (k === 'arch_bridge' && Stage140.S.min < 1110)) return; const [x, y, r] = MOON[k]; for (let dy = -r; dy <= r; dy++) { const w = R0(Math.sqrt(r * r - dy * dy)); for (let dx = -w; dx < 0; dx++) rr(g, x + dx, y + dy, 1, 1, dx > -2 ? '#8a8878' : k === 'market' || k === 'mk_gate' ? '#241c40' : '#18203e'); } } });

  // ============ 一、放水燈的溪邊 ============
  // 2026-12-28 重畫：對岸房子和放燈的人、銀河映在水裡；近岸是草坡、蘆葦、下到水邊的石階。2026-12-29：七月是秋天，柳樹和草跟同一晚的溪邊、三孔橋一樣換成秋天的顏色
  const lampBank = (g, R) => {   // 只有七夕夜用
    const B = P(), S = { day: false, season: 2 };
    night(g, R, 104, { way: [36, 0, 300, 90], star: [[116, 22, '#d8e8ff'], [226, 66, '#ffe8c0']], moon: [38, 34] });
    B.peaks(g, R, 96, 32, '#1e2c50', { lit: '#36466e', dark: '#141d3a', mist: '#4c5e90', mistH: 14, mistA: 0.4, count: 5 });
    B.townRow(g, 98, { ...S, wh: 7, seed: 7, houses: [[2, 36, 24, { two: 1, gable: 1, seed: 7 }], [44, 28, 17, { seed: 4, lamp: 1 }], [104, 38, 27, { two: 1, shop: 1, seed: 9 }], [148, 26, 17, { wall: 'planks', seed: 8, lamp: 1 }], [180, 34, 24, { two: 1, seed: 13 }], [246, 30, 18, { shop: 1, seed: 5 }], [282, 40, 27, { two: 1, gable: 1, seed: 2 }]], willows: [[88, 48, 5], [232, 52, 9]], steps: [[134, 12], [218, 10]] });
    for (let i = 0; i < 13; i++) { const x = 84 + i * 17 + R0(hs(i, 31) * 8); kit.fan(g, x, 98 + (i % 4 === 1 ? 3 : 0), i * 5 + 2, true); if (i % 2 === 0) { B.ditherGlow(g, x + 6, 97, 8, '#ffb060', 0.5); rr(g, x + 5, 95, 2, 2, '#ffd890'); } }   // 對岸放燈的人
    B.lake(g, R, 105, 156, '#2e4a86', '#0e1a3c', { mid: '#1a2e60', lit: { x: 42, c: '#ffeec0', w: 8 }, seed: 9, n: 1.1 }); B.flip(g, 105, 40, { a: 0.62, tint: '#182a58', ta: 0.3, seed: 5 });
    for (let i = 0; i < 190; i++) { const u = R(), x = 60 + u * 230 + (R() - 0.5) * 60, y = 111 + u * 36 + (R() - 0.5) * 9; rr(g, x, y, R() < 0.4 ? 2 : 1, 1, R() < 0.3 ? '#e8ecff' : '#6e80ba'); }   // 銀河的倒影
    // 近岸：草坡、下到水邊的石階、一塊可以坐的大石頭
    const top = (x) => 151 + sin(x / 38) * 2.2 + sin(x / 11) * 0.8;
    B.bankGrass(g, top, () => 180, { ...S, seed: 13, hz: 102, soil: false, n: 1.2 }); const e = B.rampOf('#364050'); for (let x = 0; x < 320; x++) { const y = R0(top(x)); rr(g, x, y - 1, 1, 1, '#8a96aa'); rr(g, x, y, 1, 1, e[3]); rr(g, x, y + 1, 1, 1, e[1]); }
    B.waterSteps(g, 160, 145, 4, 64, 8, 5, '#566280', { day: false });
    const rd = (x0, x1, h, n, sd) => B.reedBed(g, x0, x1, (x) => top(x) + 3, { ...S, h, n, seed: sd, deep: 4 }); rd(0, 54, 26, 26, 5); rd(86, 122, 17, 13, 8); rd(222, 292, 24, 28, 6);
    B.riverWillow(g, 304, 174, 126, { ...S, seed: 3, lean: -1, drop: 150, wide: 0.8 });
    B.reliefShape(g, [[41, 170], [44, 161], [52, 157], [62, 157], [71, 161], [75, 169], [66, 172], [50, 172]], B.rampOf('#66728c'), { r: 7, tex: (x, y, t) => t + (B.vnoise(x * 0.2, y * 0.3, 4) - 0.5) * 0.4 }); g.save(); g.globalAlpha = 0.34; rr(g, 42, 172, 36, 2, '#060c14'); g.restore();
  };
  // 一盞水燈（s 大小；kind：紙燈、西瓜龍燈、挖兩個洞的西瓜燈）
  const wlamp = (g, x, y, s, t, i, kind) => {
    if (!kind) return kit.waterLamp(g, x, y, s, t, i);
    const f = 0.75 + 0.25 * sin(t * 5 + i * 1.7); x = R0(x); y = R0(y + sin(t * 1.3 + i) * 0.7);
    glow(g, x, y - 1, 6 + s * 4, '#b8e060', 0.42 * f);
    for (let k = 0; k < 6; k++) { const w = Math.round(Math.sqrt(1 - Math.pow((k - 0.5) / 6, 2)) * 7); rr(g, x - w, y - 1 + k * 0.8, w * 2 + 1, 1, k % 2 ? '#2e6a38' : '#4a9a4a'); } rr(g, x - 6, y - 2, 13, 1, '#f0f4c8');
    if (kind === 'dragon') { for (let q = 0; q < 5; q++) rr(g, x - 6 + q * 3, y - 5 - (q % 2) * 2, 3, 3, '#7ac858'); rr(g, x + 6, y - 10, 4, 4, '#a8e070'); rr(g, x + 9, y - 8, 3, 2, '#d8f8a0'); rr(g, x + 7, y - 9, 1, 1, '#1a2a10'); rr(g, x + 5, y - 12, 1, 2, '#e8f8b0'); rr(g, x + 8, y - 12, 1, 2, '#e8f8b0'); for (let q = 0; q < 4; q++) rr(g, x - 4 + q * 4, y + 1, 2, 1, '#e8ffb0'); }
    else { rr(g, x - 5, y - 6, 11, 4, '#4a9a4a'); rr(g, x - 4, y - 7, 9, 1, '#6aba5a'); rr(g, x - 3, y - 5, 2, 2, '#fff0a0'); rr(g, x + 2, y - 5, 2, 2, '#fff0a0'); smoke(g, x + 1, y - 8, t, { n: 4, h: 9, a: 0.3, w: 2 }); }
    g.globalAlpha = 0.4 * f; for (let k = 0; k < 3 + s; k++) rr(g, x - 1 + sin(t * 3 + k + i), y + 2 + k * 2, 2 + (k % 2), 1, '#c8f070'); g.globalAlpha = 1;
  };
  const drift = (g, t, n) => { for (let i = 0; i < n; i++) { const far = i % 3, y = [110, 119, 130][far] + hs(i, 5) * 6, x = mod(hs(i, 6) * 340 - t * [2, 3.2, 4.6][far], 344) - 12; wlamp(g, x, y, [1, 2, 3][far], t, i); } };
  Village141.live.lamp_bank = {
    back(g, t) {
      drift(g, t, 21);
      const a = since('mine', t); if (a >= 0) wlamp(g, 154 - a * 4.4, 147 - ease(a / 7) * 10, 3, t, 4);
      const sb = since('shanlamp', t), sw = since('shanblow', t);   // 鐵山的燈：漂出去一點又漂回來，一口氣被吹到溪中間；旁邊幾盞跟著東倒西歪
      if (sb >= 0) { const u = Math.min(1, sb / 3.6), w = ease(sw / 1.3), x = 166 - sin(u * Math.PI) * 13 - (sw < 0 ? 0 : w * 58 + sw * 2.2), y = 145 - sin(u * Math.PI) * 4 - (sw < 0 ? 0 : w * 19); wlamp(g, x, y, sw < 0 ? 3 : w > 0.7 ? 2 : 3, t, 4); }
      if (sw >= 0) for (let i = 0; i < 5; i++) { const k = Math.max(0, 1 - sw / 3.4), px = 78 + i * 23 - ease(sw / 1.6) * (16 + i * 4), py = 121 + (i % 3) * 7; g.save(); g.translate(px, py); g.rotate(sin(sw * 9 + i * 1.7) * 0.5 * k); wlamp(g, 0, 0, 2, t, i); g.restore(); if (sw < 1) { g.globalAlpha = 1 - sw; rr(g, 150 - sw * 90 - i * 9, 128 + i * 3, 9, 1, '#e8f0ff'); g.globalAlpha = 1; } }
      const d = since('melons', t); if (d >= 0) {
        const s = since('sink', t), dn = s < 0 ? 0 : ease(s / 3);
        if (dn < 1) { g.save(); g.beginPath(); g.rect(0, 0, 320, 139); g.clip(); g.translate(146 - Math.min(d, 5) * 3, 137 + dn * 15); g.rotate(-dn * 0.9); wlamp(g, 0, 0, 3, t, 1, 'dragon'); g.restore(); }
        if (s >= 0 && s < 5) for (let i = 0; i < 9; i++) { const u = mod(s * 0.9 + i / 9, 1); rr(g, 126 + hs(i, 4) * 10, 139 - u * 5, 2, 2, '#b8d0f0'); }
        wlamp(g, 168 - Math.min(d, 5) * 2 - (s < 0 ? 0 : s * 5.4), 141 - (s < 0 ? 0 : Math.min(9, s * 0.7)), 3, t, 2, 'two');
      }
      for (let i = 0; i < 16; i++) { const x = mod(hs(i, 7) * 330 - t * 4, 330) - 5; g.globalAlpha = 0.3 + 0.3 * sin(t * 2 + i); rr(g, x, 108 + hs(i, 8) * 40, 5, 1, '#a8bce8'); } g.globalAlpha = 1;
    },
  };

  // ============ 二、瓜棚 ============
  // 瓜葉：五角的大葉子，葉脈看得到，左右兩半一邊亮一邊暗；pal 五個顏色
  const vineLeaf = (g, x, y, s, pal, q, turn) => {
    const B = P(); for (let dy = -s; dy <= s; dy++) for (let dx = -s - 1; dx <= s + 1; dx++) {
      const a = Math.atan2(dy, dx) + turn, d = Math.hypot(dx * 0.92, dy * 1.06), lim = s * (0.8 + 0.24 * cos(a * 5)); if (d > lim) continue;
      let t = q + 0.16 - dy / s * 0.22 + (dx * 0.6 + dy < 0 ? 0.1 : -0.1); if (d > lim - 1) t += dy < 0 ? 0.16 : -0.2; if (s > 2 && (dx === 0 || Math.abs(dx) === Math.abs(dy)) && d < lim - 1) t += 0.16; rr(g, x + dx, y + dy, 1, 1, pal[Math.max(0, Math.min(4, Math.floor(t * 5)))]);
    }
  };
  // 絲瓜：一條一條的稜，底下還留著一朵乾掉的花
  const loofah = (g, x, y, l) => {
    const B = P(), pal = B.tone6('#7cae58', false, 0.36); rr(g, x, y - 6, 1, 7, pal[3]); for (let k = 0; k < l; k++) { const w = k < 2 ? 1 : k > l - 3 ? 2 : 2 + (k > l * 0.35 ? 1 : 0), dx = R0(sin(k / l * 2.6) * 1.2); for (let i = -w; i <= w; i++) rr(g, x + dx + i, y + k, 1, 1, B.pick(pal, 0.62 - i / w * 0.34 + ((i + 8) & 1 ? 0.1 : -0.12) + (B.vnoise(i + 9, k * 0.4, x) - 0.5) * 0.2, x + i, y + k)); } rr(g, x, y + l, 2, 2, '#c8a848'); rr(g, x + 1, y + l + 2, 1, 1, '#e8d070');
  };
  // 瓠瓜：上小下大
  const gourd = (g, x, y) => {
    const B = P(), pal = B.tone6('#a8be70', false, 0.34); rr(g, x, y - 7, 1, 8, pal[2]); for (let k = 0; k < 19; k++) { const w = k < 8 ? 1 + 2.6 * Math.sin((k + 1) / 8 * 2.5) : 2.2 + 4.4 * Math.sin(Math.min(1, (k - 7) / 11.4) * 2.94); for (let i = -R0(w); i <= R0(w); i++) { let t = 0.64 - i / w * 0.34 - Math.max(0, k - 13) * 0.05 + (B.vnoise(i * 0.6 + 9, k * 0.5, x) - 0.5) * 0.26; if (k > 8 && k < 13 && i === -R0(w * 0.5)) t = 0.98; rr(g, x + i, y + k, 1, 1, B.pick(pal, t, x + i, y + k)); } }
  };
  // 西瓜：深一條淺一條的花紋，旁邊連著一截藤
  const fieldMelon = (g, x, y, r) => {
    const B = P(), pal = B.tone6('#5c9a50', false, 0.36); ell(g, x + 1, y + r - 1, r + 2, 2, 'rgba(4,8,16,0.5)');
    for (let dy = -r; dy < r; dy++) { const w = Math.sqrt(1 - Math.pow((dy + 0.5) / r, 2)) * r * 1.12; for (let i = -R0(w); i <= R0(w); i++) { const u = i / (w + 0.01), st = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 5.2 + (B.vnoise(dy * 0.6 + 7, 1, x) - 0.5) * 1.6 + x); rr(g, x + i, y + dy, 1, 1, B.pick(pal, 0.58 - u * 0.24 - dy / r * 0.3 + (st > 0.25 ? -0.34 : 0.06), x + i, y + dy)); } }
    rr(g, x - R0(r * 0.5), y - R0(r * 0.6), 3, 1, '#cfe8c0'); rr(g, x - R0(r * 0.6), y - R0(r * 0.45), 2, 1, '#a8d0a0'); line(g, x + 1, y - r, x + 5, y - r - 3, '#4e6a3c', 1);
  };
  const melonShed = (g, R) => {
    const B = P(), H = B.hash, LV = ['#122a28', '#1c4034', '#2c5a40', '#46794e', '#74a668'], FAR = ['#0e2026', '#15302e', '#204436', '#2f5a42', '#4c7c56'], bam = B.tone6('#b09a5c', false, 0.36);
    fieldNight(g, { y: 112, way: [-10, 64, 330, -6], w: 20, star: [[96, 36, '#d8e8ff'], [232, 12, '#ffe8c0']], moon: [289, 87], seed: 8, houses: [[92, 21, 9], [120, 26, 11], [156, 18, 9], [184, 24, 11], [20, 20, 9]], tower: 222 });
    // 棚子外面一畦一畦的菜，再過來是瓜田的泥土
    for (let r = 0, y = 116; y < 138; r++) { const hh = 3 + r * 0.8; for (let x = 0; x < 320; x++) { const k = B.vnoise((x - 160) / (0.5 + r * 0.12) * 0.09, r * 5, 3); for (let q = 0; q < hh; q++) rr(g, x, y + q, 1, 1, q > hh - 2 ? '#17202e' : B.pick(['#142a34', '#1c3c3e', '#2a5248', '#3e6c54', '#5e8e66', '#86b080'], 0.68 - q / hh * 0.5 + (k - 0.5) * 0.7 + (H(x >> 1, r, 5) - 0.5) * 0.24, x, y + q)); } y += hh; }
    const soil = B.tone6('#6e5a44', false, 0.46); B.hillGrass(g, (x) => 136 + sin(x / 24) * 0.8, 180, B.tone6('#6a8a4c', false, 0.56), { seed: 12, dirt: soil, rough: 0.34, len0: 1.6, len1: 4, path: (x, y) => 1.25 - Math.abs(x - 158) / 190 - Math.max(0, 140 - y) * 0.2 });
    for (let y = 140; y < 178; y++) for (let x = 30; x < 290; x++) { const v = B.vnoise(x * 0.27, y * 0.62, 6) + (B.vnoise(x * 0.035, y * 0.11, 7) - 0.5) * 0.8; if (v > 0.78) rr(g, x, y, 1, 1, v > 0.88 ? 'rgba(176,206,240,0.24)' : 'rgba(150,186,226,0.11)'); }   // 月光從葉縫漏下來，一小塊一小塊
    // 竹棚：後面兩根柱子小一點、暗一點，前面兩根清楚；頂上橫的直的竹竿用繩子綁著
    const pole = (x, y0, y1, w, far) => { const pal = far ? bam.map((c) => B.mix(c, '#141a30', 0.45)) : bam; B.post(g, x, y0, y1, w, pal, { seed: x }); for (let y = y0 + 6 + (x % 5); y < y1; y += far ? 10 : 14) { rr(g, x - (far ? 0 : 1), y, w + (far ? 0 : 2), 1, pal[5]); rr(g, x, y + 1, w, 1, pal[0]); } rr(g, x - 2, y1 - 1, w + 5, 2, 'rgba(4,8,16,0.44)'); };
    pole(112, 62, 132, 3, true); pole(214, 62, 131, 3, true);
    for (let k = 0; k < 6; k++) { const y = 20 + k * 8, x0 = 16 - (5 - k) * 5, x1 = 304 + (5 - k) * 5; for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) { rr(g, x, y, 1, 1, bam[H(x >> 4, k, 2) > 0.5 ? 4 : 3]); rr(g, x, y + 1, 1, 1, bam[1]); if ((x + k * 7) % 23 === 0) rr(g, x, y, 1, 2, bam[0]); } }
    for (let i = 0; i < 17; i++) { const x = 6 + i * 19.4; line(g, x + (x - 160) * 0.14, 18, 160 + (x - 160) * 0.84, 62, bam[2], 1); }
    pole(76, 52, 137, 4); pole(246, 52, 137, 4); for (const x of [75, 245]) for (let k = 0; k < 4; k++) rr(g, x, 58 + k, 6, 1, k & 1 ? '#8a7a5c' : '#c0ac84');
    // 棚頂的葉子：後面一層暗、中間留幾個洞看得到銀河，前面一層一片一片亮起來
    const hole = (x, y) => Math.max(0, 1 - Math.hypot((x - 206) / 52, (y - 26) / 15)) + Math.max(0, 1 - Math.hypot((x - 96) / 34, (y - 38) / 13));
    for (let i = 0; i < 330; i++) { const x = H(i, 1, 21) * 336 - 8, y = 4 + Math.pow(H(i, 2, 21), 0.86) * 56; if (hole(x, y) > 0.12) continue; vineLeaf(g, R0(x), R0(y), 4, FAR, 0.2 + H(i, 3, 21) * 0.36, H(i, 4, 21) * 6); }
    for (let i = 0; i < 38; i++) { const x = R0(i * 8.7 + H(i, 1, 22) * 6), n = 3 + R0(H(i, 2, 22) * 6), side = x > 274 && x < 304 ? 0.34 : 1; for (let k = 0; k < n * side; k++) { rr(g, x + sin(k * 0.9 + i) * 1.6, 58 + k * 4, 1, 4, LV[2]); vineLeaf(g, R0(x + (k & 1 ? 3 : -3)), 61 + k * 4, 2 + (k < 3 ? 1 : 0), LV, 0.26 + H(i, k, 23) * 0.3, i + k); } if (n > 5 && side === 1) for (let k = 0; k < 6; k++) rr(g, x + sin(k * 1.5) * 1.6, 60 + n * 4 + k, 1, 1, LV[3]); }
    for (let i = 0; i < 230; i++) { const x = H(i, 1, 24) * 336 - 8, y = 2 + Math.pow(H(i, 2, 24), 0.9) * 60; if (hole(x, y) > 0.02) continue; vineLeaf(g, R0(x), R0(y), 3 + (H(i, 3, 24) > 0.5 ? 1 : 0), LV, 0.24 + H(i, 5, 24) * 0.42 - Math.max(0, y - 40) * 0.005, H(i, 4, 24) * 6); }
    for (let i = 0; i < 26; i++) { const x = R0(H(i, 1, 25) * 318), y = R0(10 + H(i, 2, 25) * 54); if (hole(x, y) > 0) continue; rr(g, x - 1, y, 3, 1, '#e8c84c'); rr(g, x, y - 1, 1, 3, '#e8c84c'); rr(g, x, y, 1, 1, '#fff4b0'); }   // 瓜花
    for (const [x, y, l] of [[104, 66, 24], [148, 62, 19], [196, 64, 27], [224, 64, 18], [52, 64, 22], [268, 62, 20]]) loofah(g, x, y, l); for (const [x, y] of [[128, 68], [172, 71], [28, 68], [310, 70]]) gourd(g, x, y);
    // 右邊柱子底下一大叢瓜藤，小孩子就躲在這裡面
    for (let i = 0; i < 120; i++) { const u = H(i, 1, 26), v = Math.pow(H(i, 2, 26), 0.7), x = 238 + (u - 0.5) * (22 + v * 52), y = 92 + v * 47; vineLeaf(g, R0(x), R0(y), 3 + (i & 1), i < 60 ? FAR : LV, 0.2 + H(i, 3, 26) * 0.34 + (u < 0.4 ? 0.08 : 0), i); } for (const [x, y] of [[226, 118], [252, 108], [240, 128], [262, 130]]) { rr(g, x - 1, y, 3, 1, '#e8c84c'); rr(g, x, y - 1, 1, 3, '#e8c84c'); rr(g, x, y, 1, 1, '#fff4b0'); }
    // 地上：爬藤、西瓜、竹籃、矮凳
    for (const [x0, y0, x1] of [[4, 172, 72], [320, 174, 254], [10, 146, 66], [318, 150, 268]]) { let y = y0; for (let k = 0, d = Math.sign(x1 - x0); k < Math.abs(x1 - x0); k++) { y = y0 + sin(k * 0.16 + x0) * 2.4; rr(g, x0 + k * d, y, 1, 1, LV[2]); if (k % 7 === 3) vineLeaf(g, R0(x0 + k * d), R0(y - 2), 2 + (k % 2), LV, 0.24 + H(k, x0, 3) * 0.34, k); if (k % 25 === 12) { rr(g, x0 + k * d - 1, y - 5, 3, 1, '#e8c84c'); rr(g, x0 + k * d, y - 6, 1, 3, '#fff0a0'); } } }
    for (const [x, y, r] of [[62, 160, 6], [40, 162, 9], [278, 160, 8], [299, 164, 9], [262, 168, 6]]) fieldMelon(g, x, y, r);
    B.basket(g, 78, 178, 10, '#a8884e', { h: 11 }); vineLeaf(g, 74, 165, 3, LV, 0.4, 1); loofah(g, 82, 160, 8);
  };
  Village141.live.melon_shed = {
    back(g, t) {
      for (let i = 0; i < 16; i++) { const x = 20 + hs(i, 3) * 280 + sin(t * 0.5 + i * 2) * 12, y = 84 + hs(i, 4) * 62 + cos(t * 0.7 + i) * 6, a = Math.max(0, sin(t * 1.4 + i * 1.9)); if (a < 0.05) continue; glow(g, x, y, 6, '#d0f080', 0.5 * a); g.globalAlpha = a; rr(g, x, y, 1, 1, '#f8ffc0'); g.globalAlpha = 1; }
      const k = since('kids', t); if (k >= 0 && k < 1.6) for (let i = 0; i < 26; i++) { const u = k / 1.6; g.globalAlpha = 1 - u; rr(g, 236 + (hs(i, 5) - 0.5) * 60 * (0.3 + u), 128 + hs(i, 6) * 12 - 16 * u + 34 * u * u, 2, 2, i % 2 ? '#3a7048' : '#5a925c'); } g.globalAlpha = 1;   // 孩子鑽出來時抖落的葉子
    },
  };

  // ============ 三、收割後的田 ============
  // 田野的夜：銀河、初七的月亮、兩層山，樹叢裡幾戶還點著燈的人家（瓜棚和收割後的田共用）；o.y 是田跟村子交界的那條線
  const fieldNight = (g, o) => {
    const B = P(), y = o.y;
    B.ditherGrad(g, 0, y, ['#080d28', '#101b3e', '#1d2c58', '#34467a', '#52649a']); B.galaxy(g, o.way, o.w || 17, y - 14, { seed: o.seed || 5 });
    for (let i = 0; i < 60; i++) { const q = B.hash(i, 1, 41); rr(g, B.hash(i, 2, 41) * 320, B.hash(i, 3, 41) * (y - 30), 1, 1, q > 0.8 ? '#ffffff' : q > 0.5 ? '#a8b8e8' : '#6478b0'); }
    for (const [x, yy, c] of o.star) bigStar(g, x, yy, c); B.ditherGlow(g, o.moon[0] + 2, o.moon[1], 30, '#ffeebc', 0.32); halfMoon(g, o.moon[0], o.moon[1], 9);
    B.range(g, y + 2, 34, { seed: o.seed || 5, n: 4, c: '#2a3e6c', lit: '#40578c', dark: '#1a2a52', mist: '#5a6ca4', haze: 0.4 }); B.range(g, y + 3, 17, { seed: (o.seed || 5) + 4, n: 5, c: '#1e3156', lit: '#2f466e', dark: '#142240', mist: '#4c5e94', trees: true, haze: 0.2 });
    B.farShore(g, y + 3, { day: false, season: 1, seed: (o.seed || 5) + 2, houses: o.houses, tower: o.tower });
    o.houses.forEach(([x, w, h], i) => { if (i % 4 === 3) return; const yy = y + 4 - h + 2; for (const xx of i % 2 ? [x + 4] : [x + 3, x + w - 7]) { rr(g, xx, yy, 3, 3, '#ffc866'); rr(g, xx, yy, 1, 1, '#fff0b0'); rr(g, xx + 1, yy + 2, 1, 1, '#c87a34'); } B.ditherGlow(g, x + 5, yy + 1, 9, '#ffb860', 0.3); });
    for (let k = 0; k < 12; k++) for (let x = 0; x < 320; x++) if (B.vnoise(x * 0.03, k * 0.24, 8) * sin((k + 1) / 13 * 3.14) > 0.36) rr(g, x, y - 6 + k, 1, 1, 'rgba(110,134,190,0.2)');   // 貼著田面的薄霧
  };
  // 收割過的稻田：一叢一叢剪短的稻稈照遠近排，越近越大；bare(x, y) 越大越像踩平的空地，y0 田的上緣、hz 地平線
  const paddyRows = (g, y0, hz, bare) => {
    const B = P(), H = B.hash, N = B.vnoise, soil = B.tone6('#80684a', false, 0.42), st = B.tone6('#d8b870', false, 0.34), D = 180 - hz;
    for (let y = y0; y < 180; y++) { const k = (y - hz) / D; for (let x = 0; x < 320; x++) { const wx = (x - 160) / k, b = bare(x, y), t = 0.36 + (N(wx * 0.035, y * 0.34, 4) - 0.5) * 0.42 * (1 - b * 0.5) + (N(x * 0.34, y * 0.6, 5) - 0.5) * 0.2 + b * 0.16; rr(g, x, y, 1, 1, H(x >> 1, y, 6) > 0.985 ? soil[4] : B.pick(soil, t, x, y)); } }
    for (let j = 26; j >= 0; j--) {
      const k = 1 / (1 + j * 0.15), y = hz + D * 1.04 * k, gap = 14 * k, h = 0.6 + 6 * Math.pow(k, 1.3), n = k > 0.55 ? 5 : k > 0.32 ? 3 : 1; if (y < y0 + 1) continue;
      for (let i = -Math.ceil(170 / gap); i <= 170 / gap; i++) {
        const x = 160 + (i + (H(i, j, 1) - 0.5) * 0.24) * gap, yy = R0(y + (H(i, j, 2) - 0.5) * 2 * k); if (bare(x, yy) > H(i, j, 3) || H(i, j, 8) > 0.95) continue;
        rr(g, x - h * 0.3, yy, Math.max(1, h * 1.1), 1, soil[0]);
        for (let b = 0; b < n; b++) { const a = n > 1 ? (b / (n - 1) - 0.5) * 2 : 0, L = Math.max(1, h * (0.6 + H(i * 7 + b, j, 4) * 0.56) * (1 - Math.abs(a) * 0.24)); for (let q = 0; q < L; q++) { const f = q / L; rr(g, x + a * (0.5 + f * 1.3) * h * 0.4, yy - q, 1, 1, f > 0.8 && k > 0.4 ? st[5] : B.pick(st, 0.06 + f * 0.62 - (b & 1 ? 0.22 : 0) - a * 0.08, R0(x) + b, yy - q)); } }
      }
    }
    for (let i = 0; i < 230; i++) { const u = H(i, 1, 13), y = y0 + 8 + (172 - y0) * Math.pow(u, 0.7), k = (y - hz) / D, x = H(i, 2, 13) * 320, L = 1 + R0(5 * k * H(i, 3, 13)); rr(g, x, y, L, 1, st[1 + ((H(i, 4, 13) * 3) | 0)]); if (L > 3 && i % 3 === 0) rr(g, x + L, y - 1, 2, 1, st[3]); }   // 掉在地上的稻草
  };
  // 田埂：往遠處去、越遠越窄，左邊月光照得到，邊上長草
  const fieldDike = (g, x0, y0, x1, y1, w0, w1) => {
    const B = P(), gp = B.tone6('#7c9850', false, 0.52), H = B.hash;
    for (let y = y0; y <= y1; y++) { const u = (y - y0) / (y1 - y0), m = x0 + (x1 - x0) * u + sin(y * 0.3) * u, w = w0 + (w1 - w0) * u; for (let i = -w; i <= w; i++) rr(g, m + i, y, 1, 1, B.pick(gp, 0.52 - i / w * 0.3 + (B.vnoise((m + i) * 0.5, y * 0.6, 3) - 0.5) * 0.6, R0(m + i), y)); rr(g, m + w, y, 1 + u, 1, 'rgba(8,10,22,0.5)'); if (H(y, 1, x0) > 0.45) for (const s of [-1, 1]) { const L = 1 + R0(u * 3 * H(y, 2 + s, 7)); rr(g, m + s * w, y - L, 1, L, gp[s < 0 ? 4 : 2]); } }
  };
  // 稻草堆：中間插一根木桿，一圈一圈往上堆，稻草順著往下披，腰上綁一圈草繩；月亮在右上方，頂上那一邊亮
  const strawStack = (g, x, y, s) => {
    const B = P(), H = B.hash, N = B.vnoise, pal = B.tone6('#c89e54', false, 0.36), h = R0(s * 1.46), half = (v) => s * Math.min(1, 0.05 + 1.02 * Math.pow(Math.max(0, v), 0.74)) * (1 - 0.13 * Math.pow(Math.max(0, v - 0.62) / 0.38, 1.6)) + (N(v * 9, 1, x) - 0.5) * 1.6;
    ell(g, x + 3, y, s * 0.98, 3, 'rgba(6,8,20,0.42)'); B.post(g, x - 1, y - h - 6, y - h + 5, 3, B.tone6('#7a5a3a', false, 0.5), { seed: 3 });
    for (let k = 0; k <= h + 1; k++) {
      const v = Math.min(1, k / h), w = half(v);
      for (let q = -Math.ceil(w); q <= w; q++) {
        const u = q / w; if (Math.abs(u) > 1 || (k > h - 2 && H(x + q, 1, 5) < 0.4)) continue;
        const sd = u * s, row = v * 5.4 + (H(R0(sd * 0.8), 3, x) - 0.5) * 0.9 - (1 - u * u) * 0.3, f = row - Math.floor(row), n = N(sd * 0.6 + 40, Math.floor(row) * 7 + f * 1.2, x); let t = 0.5 - Math.abs(u - 0.16) * 0.34 + (n - 0.5) * 0.9 - v * 0.14 + 0.1; if (f > 0.86) t -= 0.3; else if (f < 0.2) t += 0.1;
        if (Math.abs(v - 0.66 + u * u * 0.02) < 0.02) t = 0.12; else if (Math.abs(v - 0.62 + u * u * 0.02) < 0.02) t = 0.86; if (u > 0.84 && v < 0.6) t += 0.34; if (v < 0.12) t += 0.12;
        rr(g, x + q, y - h + k, 1, 1, B.pick(pal, t, x + q, y - h + k));
      }
    }
    for (let i = 0; i < s * 1.5; i++) { const v = 0.12 + H(i, 2, x) * 0.84, d = H(i, 1, x) > 0.5 ? 1 : -1, L = 1 + H(i, 3, x) * 3; for (let k = 0; k < L; k++) rr(g, x + d * (half(v) + k * 0.7), y - h + v * h + k, 1, 1, pal[d > 0 ? 4 : 2]); }   // 邊上翹出來的草
    for (let i = 0; i < 12; i++) rr(g, x + (H(i, 5, x) * 2 - 1) * s * 1.1, y + H(i, 6, x) * 3, 2 + H(i, 7, x) * 4, 1, pal[2 + (i % 3)]);   // 散在地上的草
  };
  // 稻草人：竹竿架子、舊衣服、破草帽
  const scarecrow = (g, x, y) => {
    const B = P(), wd = B.tone6('#9a7a4a', false, 0.42), cl = B.tone6('#7486a8', false, 0.42), hy = B.tone6('#d8b468', false, 0.3); rr(g, x - 4, y, 10, 1, 'rgba(6,8,20,0.4)');
    rr(g, x, y - 28, 2, 28, wd[2]); rr(g, x, y - 28, 1, 28, wd[4]); rr(g, x - 12, y - 19, 25, 2, wd[2]); rr(g, x - 12, y - 19, 25, 1, wd[4]);
    for (let k = 0; k < 13; k++) { const w = k < 4 ? 4 : 4 + (k - 4) * 0.36; for (let i = -R0(w); i <= w; i++) if (k < 11 || B.hash(i, k, 3) > 0.4) rr(g, x + i, y - 20 + k, 1, 1, B.pick(cl, 0.62 - i / w * 0.26 + (B.vnoise(i * 0.7 + 9, k * 0.4, 3) - 0.5) * 0.5, x + i, y + k)); }
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const L = 4 - (k >> 1); rr(g, x + (s < 0 ? -5 - k : 5 + k), y - 20, 1, L, cl[s < 0 ? 4 : 2]); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rr(g, x + (s < 0 ? -13 : 12) + s * (i & 1), y - 19 + i, 2, 1, hy[4 - (i & 1)]);
    ell(g, x + 0.5, y - 24, 3, 3, hy[3]); rr(g, x - 2, y - 26, 2, 3, hy[5]); rr(g, x - 1, y - 24, 1, 1, wd[0]); rr(g, x + 2, y - 24, 1, 1, wd[0]); rr(g, x - 3, y - 21, 7, 1, '#8a4a44'); for (let k = 0; k < 5; k++) rr(g, x - 1 - k * 1.5, y - 31 + k, 4 + k * 3, 1, hy[k === 4 ? 2 : 5 - (k >> 1)]); for (let i = 0; i < 4; i++) rr(g, x - 6 + i * 4, y - 26, 1, 1 + (i & 1), hy[3]);
  };
  // 放過水的一格田：映著天色和村子的燈
  const paddyWater = (g, pts, lamps) => {
    const B = P(), H = B.hash, [ya, yb] = [pts[0][2], pts[1][2]]; for (let y = ya; y <= yb; y++) { const u = (y - ya) / (yb - ya), xa = pts[0][0] + (pts[1][0] - pts[0][0]) * u, xb = pts[0][1] + (pts[1][1] - pts[0][1]) * u; for (let x = R0(xa); x < xb; x++) { const n = B.vnoise(x * 0.12, y * 0.7, 6); rr(g, x, y, 1, 1, y === ya ? '#141c36' : n > 0.66 ? '#7e90c4' : n > 0.4 ? '#4c5e94' : '#36477c'); } }
    for (const lx of lamps) for (let k = 0; k < yb - ya; k++) if (H(lx, k, 3) > 0.28) rr(g, lx - 1 + (H(lx, k, 4) * 2 - 1), ya + 1 + k, 2 + (k & 1), 1, k < 4 ? '#ffd488' : '#c8925a');
  };
  const stubble = (g, R) => {
    const B = P(), gp = B.tone6('#7c9850', false, 0.52);
    fieldNight(g, { y: 106, way: [330, -8, 10, 88], w: 18, star: [[214, 20, '#d8e8ff'], [108, 66, '#ffe8c0']], moon: [282, 40], seed: 5, houses: [[34, 22, 9], [62, 17, 11], [94, 24, 9], [146, 19, 10], [172, 26, 12], [216, 20, 9]], tower: 130 });
    // 空地：鐵匠要打鐵花的那一塊，和站人的地方，稻稈早就踩平了
    paddyRows(g, 109, 90, (x, y) => (y < 149 ? 0 : Math.max(0, Math.min(1, 1.5 - Math.hypot((x - 166) / 92, (y - 162) / 12)) * 1.3)));
    paddyWater(g, [[58, 124, 113], [36, 118, 123]], [72, 104]); fieldDike(g, 126, 110, 120, 140, 1, 3); fieldDike(g, 56, 110, 22, 140, 1, 3.4); fieldDike(g, 206, 110, 236, 140, 1, 3);
    // 橫的這一道田埂比較高，人可以趴在後面
    B.hillGrass(g, (x) => 139 + sin(x / 30) * 1.4, 147, gp, { seed: 6, len0: 3, len1: 4, step0: 2, step1: 3, cover: 0.25 }); for (let x = 0; x < 320; x++) { const y = 147 + (B.hash(x >> 1, 1, 3) > 0.6 ? 1 : 0); rr(g, x, y, 1, 2, 'rgba(8,10,22,0.5)'); }
    for (let i = 0; i < 20; i++) B.bladeTuft(g, R0(i * 16.6 + B.hash(i, 1, 9) * 9), 142 + R0(B.hash(i, 2, 9) * 4), 5 + B.hash(i, 3, 9) * 5, gp, { n: 5, tip: i % 4 === 0 ? '#c8b878' : 0 });
    scarecrow(g, 100, 139); strawStack(g, 24, 138, 17); strawStack(g, 252, 139, 22); strawStack(g, 293, 147, 30);
    // 左下角的水溝
    for (let y = 165; y < 180; y++) { const e = 76 - (y - 165) * 1.3 + (B.vnoise(y * 0.5, 1, 4) - 0.5) * 4; for (let x = 0; x < e; x++) { const n = B.vnoise(x * 0.1, y * 0.6, 8); rr(g, x, y, 1, 1, y < 167 ? '#0e1428' : x > e - 3 ? '#1a2440' : n > 0.68 ? '#8496cc' : n > 0.44 ? '#43558c' : '#2c3d70'); } }
    for (let i = 0; i < 15; i++) B.bladeTuft(g, R0(2 + i * 5.2), 165 + R0(B.hash(i, 1, 4) * 2), 4 + B.hash(i, 2, 4) * 5, gp, { n: 5 }); for (const [x, y, h] of [[8, 178, 17], [15, 180, 13], [62, 176, 10]]) B.bladeTuft(g, x, y, h, gp, { n: 6, tip: '#a8906c' });
  };
  Village141.live.stubble = {
    back(g, t) { for (let i = 0; i < 9; i++) { const x = 20 + hs(i, 3) * 290 + sin(t * 0.4 + i * 2) * 14, y = 112 + hs(i, 4) * 44, a = Math.max(0, sin(t * 1.3 + i * 1.7)); if (a > 0.05) { glow(g, x, y, 5, '#d0f080', 0.4 * a); rr(g, x, y, 1, 1, '#f4ffb8'); } } },
    front(g, t) {
      for (const [k, x0] of [['iron1', 206], ['iron2', 150]]) {   // 打鐵花：炸開、像下雨一樣落下來
        const s = since(k, t); if (s < 0 || s > 4.6) continue;
        glow(g, x0, 70, 90, '#ffb040', 0.5 * Math.max(0, 1 - s / 2.6)); glow(g, x0, 158, 120, '#ff9030', 0.2 * Math.max(0, 1 - s / 3.4));
        for (let i = 0; i < 300; i++) {
          const a = hs(i, 11) * 6.283, v = 34 + hs(i, 12) * 104, d = hs(i, 13) * 0.25, u = s - d, life = 2 + hs(i, 14) * 2.2; if (u < 0 || u > life) continue;
          const dr = (1 - Math.exp(-u * 1.7)) / 1.7, x = x0 + cos(a) * v * dr, y = 64 + sin(a) * v * 0.8 * dr + 26 * u * u * 0.8, q = u / life; if (y > 172) continue;
          g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; const c = q < 0.25 ? '#fffbe0' : q < 0.5 ? '#ffe078' : q < 0.75 ? '#ffa838' : '#e0581c';
          rr(g, x, y, i % 4 ? 1 : 2, 1, c); if (i % 3 === 0) { g.globalAlpha *= 0.5; rr(g, x - cos(a) * 2, y - 2, 1, 2, c); }
        }
        g.globalAlpha = 1;
      }
      const w = since('wet', t), e = ent('tie');
      if (e && F('hat') && w < 0) { const x = R0(e.x), y = R0(e.y + (e.dy || 0)) - 21; rr(g, x - 7, y + 3, 15, 2, '#c8a860'); rr(g, x - 4, y, 9, 3, '#dcc078'); rr(g, x - 4, y, 9, 1, '#f0dca0'); const h = since('burn', t); if (h >= 0) { glow(g, x, y - 2, 14, '#ff8020', 0.6); for (let i = 0; i < 9; i++) { const u = mod(t * 2.2 + i / 9, 1); rr(g, x - 4 + hs(i, 2) * 8, y - u * 9, 2, 2, u < 0.4 ? '#ffe070' : '#ff7820'); } } }   // 破草帽，和著火的破草帽
      if (e && w >= 0 && w < 1.6) for (let i = 0; i < 44; i++) { const u = w / 1.6; g.globalAlpha = 1 - u; rr(g, e.x + (hs(i, 5) - 0.5) * 34 * (0.4 + u), e.y - 26 + hs(i, 6) * 8 - 10 * u + 40 * u * u, 1, 2, i % 3 ? '#a8d0f0' : '#e8f6ff'); } g.globalAlpha = 1;
      if (e && w >= 0) for (let i = 0; i < 4; i++) { const u = mod(t * 0.9 + i / 4, 1); rr(g, e.x - 5 + i * 3.4, e.y - 15 + u * 15, 1, 2, '#a8d0f0'); }
    },
  };

  // ============ 四、河邊的漁家 ============
  // 2026-12-28 重畫：木板屋、厚厚的茅草頂，門窗透出燈光；木架上晾著漁網，岸邊綁著小船
  const fisher = (g, R) => {
    const B = P(), N = B.vnoise, H = B.hash, S = { day: false, season: 1 }, px = (x, y, p, t) => rr(g, x, y, 1, 1, B.pick(p, t, x, y));
    night(g, R, 108, { way: [150, 0, 330, 60], star: [[204, 14, '#d8e8ff'], [286, 58, '#ffe8c0']], moon: [262, 26] });
    B.peaks(g, R, 98, 32, '#1e2c50', { lit: '#36466e', dark: '#141d3a', mist: '#4c5e90', mistH: 14, mistA: 0.4, count: 4 });
    B.farShore(g, 101, { day: false, season: 1, seed: 8, houses: [[232, 13, 7], [286, 15, 8]], x0: 110 });
    B.lake(g, R, 101, 148, '#2e4a86', '#101e42', { mid: '#1a3064', lit: { x: 264, c: '#ffeec0', w: 8 }, seed: 6, n: 1.1 }); B.flip(g, 101, 24, { a: 0.6, tint: '#182a58', ta: 0.3, seed: 4 });
    // 岸：踩平的沙土，水邊長草
    const top = (x) => 138 + sin(x / 17) * 0.8 + sin(x / 46) * 1.6, gp = B.rampOf('#54524e'), gd = B.rampOf('#3c4a48');
    for (let x = 0; x < 320; x++) for (let y = R0(top(x)); y < 180; y++) { const k = (y - 104) / 76, u = (x - 160) / k; let t = 0.46 + (N(u * 0.05, 40 / k * 0.3, 4) - 0.5) * 0.5 + (N(x * 0.3, y * 0.7, 9) - 0.5) * 0.24; const d = y - R0(top(x)); if (d === 0) t = 0.98; else if (d === 1) t = 0.24; px(x, y, N(u * 0.03, y * 0.1, 7) > 0.6 ? gd : gp, t); }
    for (let i = 0; i < 70; i++) { const y = 142 + H(i, 1, 5) * 36, x = H(i, 2, 5) * 320, w = 1 + H(i, 3, 5) * 3; rr(g, x, y, w, 1, '#7c8090'); rr(g, x, y + 1, w, 1, '#22262e'); }
    B.reedBed(g, 118, 142, (x) => top(x) + 2, { ...S, h: 18, n: 12, seed: 5 }); B.reedBed(g, 280, 322, (x) => top(x) + 4, { ...S, h: 26, n: 26, seed: 9, deep: 6 });
    // 停在岸邊的小船
    B.sampan(g, 234, 137, 74, { c: '#7a5a40', mat: '#5c5640', dir: 1, seed: 4, cover: 1 }); line(g, 271, 130, 292, 146, '#a89a74'); for (let y = 138; y < 150; y++) for (let i = 0; i < 4; i++) px(291 + i, y, B.rampOf('#5e4a3a'), 0.9 - i * 0.24);
    // 屋子：木板牆、茅草頂，窗子和門透出燈光
    B.planks(g, 0, 78, 118, 145, '#5e483a', { horiz: 1, bw: 6, seed: 4, eave: 7 }); const po = B.rampOf('#6e5442'); for (const x of [64, 114]) for (let y = 78; y < 146; y++) for (let i = 0; i < 4; i++) px(x + i, y, po, 0.9 - i * 0.22 + (N(i, y * 0.1, x) - 0.5) * 0.3); for (let y = 142; y < 146; y++) for (let x = 0; x < 119; x++) px(x, y, B.rampOf('#4c5060'), 0.8 - (y - 142) * 0.2 - ((x + (y > 143 ? 5 : 0)) % 11 === 0 ? 0.4 : 0));
    const th = B.rampOf('#7c6e50'); for (let k = 0; k < 36; k++) { const w = 72 + k * 2.1 + (N(k * 0.6, 3, 4) - 0.5) * 4; for (let x = 0; x < w; x++) { const course = Math.floor((k + N(x * 0.1, 2, 5) * 3) / 8), f = (k + N(x * 0.1, 2, 5) * 3) % 8; let t = 0.62 + (H(x, course, 5) - 0.5) * 0.4 + (N(x * 0.5, k * 0.16, 6) - 0.5) * 0.4 - f * 0.045 - (f > 6.6 ? 0.3 : 0) - x / 900; if (k < 2) t = 0.95; if (x > w - 3) t -= 0.24; px(x, 47 + k, th, t); } } for (let x = 0; x < 146; x++) { const l = 2 + H(x, 3, 5) * 3; for (let j = 0; j < l; j++) px(x, 83 + j, th, 0.36 - j * 0.07); } g.save(); g.globalAlpha = 0.4; rr(g, 0, 87, 114, 3, '#0a0c14'); g.restore();
    for (let i = 0; i < 6; i++) { const x = 6 + i * 13; line(g, x, 48, x + 3, 81, th[1]); line(g, x + 1, 48, x + 4, 81, th[4]); } for (let x = 0; x < 78; x++) { px(x, 45, th, 0.9); px(x, 46, th, 0.6 - (x % 9 < 2 ? 0.4 : 0)); }   // 壓茅草的竹條、屋脊
    B.doors(g, 75, 99, 24, 46, '#8a5a38', { open: 1, lit: 1, seed: 3 }); for (let y = 99; y < 145; y++) for (let x = 76; x < 98; x++) px(x, y, ['#8a4e24', '#c47e38', '#eab058', '#ffd68c', '#fff0be', '#fff8dc'], 0.86 - Math.hypot((x - 87) / 16, (y - 118) / 30) * 0.7 + (N(x * 0.2, y * 0.2, 4) - 0.5) * 0.16); for (let y = 128; y < 145; y++) for (let i = 0; i < 9; i++) if (y > 132 || i < 7) px(77 + i, y, B.rampOf('#7a4a2a'), 0.7 - i * 0.05 - (y === 128 || y === 133 ? -0.2 : 0)); rr(g, 90, 107, 6, 1, '#7a4a2a'); rr(g, 91, 103, 2, 4, '#a8582c'); rr(g, 94, 104, 1, 3, '#d8a860');   // 屋裡：櫃子、架子上的碗
    for (const [x, w] of [[72, 3], [99, 3]]) for (let y = 96; y < 145; y++) for (let i = 0; i < w; i++) px(x + i, y, po, 0.8 - i * 0.24); for (let x = 71; x < 103; x++) { px(x, 95, po, 0.95); px(x, 96, po, 0.6); px(x, 97, po, 0.2); }
    B.lattice(g, 19, 100, 30, 20, { c: '#6a4630', lit: 1, k: 'grid' }); rr(g, 16, 121, 36, 2, '#7e5e46'); rr(g, 16, 121, 36, 1, '#a88464');
    // 晾著的漁網：木架、網子垂下來、一顆一顆的浮木
    const fr = B.rampOf('#6a5444'); for (const x of [142, 206]) { for (let y = 80; y < 146; y++) for (let i = 0; i < 3; i++) px(x + i, y, fr, 0.92 - i * 0.3 + (N(i, y * 0.12, x) - 0.5) * 0.3); g.save(); g.globalAlpha = 0.36; rr(g, x - 3, 146, 11, 2, '#080a10'); g.restore(); } for (let x = 134; x < 217; x++) { px(x, 83, fr, 0.95); px(x, 84, fr, 0.6); px(x, 85, fr, 0.2); } for (const x of [142, 206]) for (let k = 0; k < 4; k++) rr(g, x - 1, 82 + k, 5, 1, k & 1 ? '#8a7a56' : '#c8b88a');
    const nb = (x) => 129 - Math.pow(Math.abs(x - 175) / 30, 1.6) * 15 + sin(x * 0.5) * 1.2; for (let x = 146; x < 206; x++) for (let y = 86; y < nb(x); y++) { const sag = sin((x - 146) / 60 * Math.PI) * 3, a = Math.abs(mod(x + y - sag, 6) - 0), b = Math.abs(mod(x - y + sag + 600, 6)), fold = sin(x * 0.42 + sin(y * 0.06) * 2); if (a < 1 || b < 1) rr(g, x, y, 1, 1, fold > 0.3 ? '#c4ccd4' : fold > -0.4 ? '#8e98a8' : '#5e687c'); else if (fold < -0.6 && ((x + y) & 1)) { g.save(); g.globalAlpha = 0.3; rr(g, x, y, 1, 1, '#aab4c4'); g.restore(); } } for (let x = 147; x < 205; x += 6) { const y = R0(nb(x)); rr(g, x - 1, y, 4, 2, '#c87848'); rr(g, x - 1, y, 4, 1, '#eaa070'); }
    // 竹簍、魚乾、浮標
    B.basket(g, 14, 162, 9, '#8a7046', { h: 14 }); B.basket(g, 31, 168, 7, '#7c683e', { h: 10 }); for (let i = 0; i < 4; i++) { rr(g, 9 + i * 3, 146 + (i & 1), 4, 2, '#a8b4c4'); rr(g, 9 + i * 3, 146 + (i & 1), 2, 1, '#e0e8f0'); }
    line(g, 53, 90, 71, 90, '#a89a74'); for (let i = 0; i < 4; i++) { const x = 54 + i * 4; rr(g, x, 91, 2, 8, '#a89878'); rr(g, x, 91, 1, 8, '#dccca4'); rr(g, x - 1, 99, 4, 1, '#887858'); rr(g, x, 93, 1, 1, '#3a3028'); }
    B.lantern(g, 108, 92, '#e0a03a', true); B.lampLight(g, 88, 150, 84, { k: 1, c: '#ffa648', sq: 1.7 }); B.lampLight(g, 108, 96, 40, { k: 0.7, c: '#ffa648' });
    for (let y = 146; y < 166; y++) { const u = (y - 146) / 20, a = 75 - u * 16, b = 99 + u * 10; for (let x = R0(a); x < b; x++) if (H(x, y, 3) > u * 0.8 + 0.1) { g.save(); g.globalAlpha = 0.4 * (1 - u * 0.7); rr(g, x, y, 1, 1, '#ffc878'); g.restore(); } }   // 門口地上的燈光
  };
  Village141.live.fisher_yard = { back(g, t) { for (let i = 0; i < 12; i++) { const x = 122 + mod(hs(i, 7) * 200 + t * 4, 204); g.globalAlpha = 0.3 + 0.3 * sin(t * 2 + i); rr(g, x, 108 + hs(i, 8) * 26, 5, 1, '#a8bce8'); } g.globalAlpha = 1; smoke(g, 40, 47, t, { n: 7, h: 28, a: 0.24, w: 5 }); } };

  // ---------- 天燈（小土坡）：F('wish') 開始以後一盞一盞飄上去 ----------
  more('knoll', {
    back(g, t) {
      const s = since('wish', t); if (s < 0) return;
      for (let i = 0; i < 24; i++) { const u = s + 14 - i * 1.5; if (u < 0) continue; const y = 132 - u * (5 + hs(i, 2) * 2), x = 26 + hs(i, 3) * 270 + sin(u * 0.5 + i) * 7 + u * 0.7, k = Math.max(0.35, 1 - (132 - y) / 150); if (y < -8) continue; const f = 0.8 + 0.2 * sin(t * 6 + i), w = R0(5 * k), h = R0(8 * k); glow(g, x, y, 14 * k, '#ffa840', 0.4 * f); for (let q = 0; q < h; q++) rr(g, x - w / 2 - (q < h * 0.5 ? 0.6 : 0), y - h / 2 + q, w + (q < h * 0.5 ? 1 : 0), 1, q < h * 0.3 ? '#e88038' : q < h * 0.7 ? '#ffb850' : '#ffe8a0'); }
      const m = since('mywish', t); if (m >= 0) { const y = 126 - m * 7, x = 170 + sin(m * 0.7) * 5; if (y > -14) { glow(g, x, y, 24, '#ffb040', 0.55); for (let q = 0; q < 14; q++) { const w = q < 3 ? 4 + q : q < 9 ? 7 : 6; rr(g, x - w, y - 7 + q, w * 2, 1, q < 4 ? '#e88038' : q < 9 ? '#ffb850' : '#ffe8a0'); } for (let q = 0; q < 3; q++) rr(g, x - 1, y - 4 + q * 3, 3, 2, '#8a3a18'); } }
      const b = since('blink', t); if (b >= 0) { const a = Math.abs(sin(Math.min(b, 2) * Math.PI)); bigStarA(g, 60, 26, a); } else bigStarA(g, 60, 26, 0.25); for (const [x, y] of [[36, 34], [46, 29], [74, 30], [84, 40], [102, 38], [104, 26]]) rr(g, x, y, 1, 1, '#fff4c8');
    },
  });
  const bigStarA = (g, x, y, a) => { g.globalAlpha = 1; rr(g, x, y, 2, 2, '#ffffff'); g.globalAlpha = a; rr(g, x - 5, y, 12, 1, '#fff8d8'); rr(g, x, y - 5, 1, 12, '#fff8d8'); glow(g, x, y, 12, '#fff4c0', 0.7 * a); g.globalAlpha = 1; };

  // ============ 攤子和道具 ============
  const bird = (g, x, y, f, up) => { rr(g, x - 3, y - 3, 6, 4, '#1c2030'); rr(g, x - 1, y - 1, 3, 2, '#f0f0e8'); rr(g, x + f * 3, y - 5, 3, 3, '#1c2030'); rr(g, x + f * 3 + (f > 0 ? 3 : -1), y - 4, 1, 1, '#c8a040'); rr(g, x - f * 7, y - (up ? 5 : 2), 5, 1, '#2a4a6a'); rr(g, x - 1, y + 1, 1, 2, '#8a6a40'); rr(g, x + 1, y + 1, 1, 2, '#8a6a40'); };
  const cloth = (g, x, y, w, h, c) => { for (let k = 0; k < w; k++) rr(g, x + k, y, 1, h - (k % 6 < 3 ? 0 : 1), k % 8 < 4 ? c : sh(c, -0.12)); rr(g, x, y, w, 1, sh(c, 0.25)); };
  Object.assign(PROP, {
    // 小書桌：代寫情書
    letter(g, x, y, t, e, bare) { rr(g, x - 18, y, 38, 2, 'rgba(0,0,0,0.3)'); table(g, x - 17, y - 13, 35, 13, '#7a5436'); rr(g, x - 9, y - 15, 13, 3, '#f8f4e6'); rr(g, x - 7, y - 14, 8, 1, '#8a8478'); rr(g, x + 7, y - 16, 6, 3, '#2a2a34'); rr(g, x + 8, y - 17, 4, 1, '#4a4a58'); rr(g, x + 14, y - 20, 1, 6, '#a87840'); rr(g, x - 15, y - 15, 5, 2, '#e8dcc0'); if (bare) return; rr(g, x + 41, y - 34, 2, 33, '#6a4a30'); rr(g, x + 34, y - 35, 16, 21, '#e8d8b0'); rr(g, x + 34, y - 35, 16, 1, '#fff4d8'); for (let i = 0; i < 4; i++) { rr(g, x + 38, y - 32 + i * 4, 3, 3, '#5a3a28'); rr(g, x + 43, y - 32 + i * 4, 3, 3, '#a83a28'); } },
    // 套圈攤：一排一排的東西；vase 還在、碎了
    ring(g, x, y, t) { rr(g, x - 38, y - 2, 78, 4, 'rgba(0,0,0,0.28)'); for (let k = 0; k < 22; k++) rr(g, x - 32 - k * 0.3, y - 22 + k, 64 + k * 0.6, 1, k % 5 === 4 ? '#7a3a4a' : '#94485a'); [['#c8a860', 0], ['#5a8ab0', 1], ['#d86a4a', 0], ['#8a9a50', 1], ['#d8c0e0', 0]].forEach(([c, k], i) => { const px = x - 28 + i * 13; rr(g, px, y - 7 - k * 2, 6, 5 + k * 2, c); rr(g, px, y - 7 - k * 2, 2, 5 + k * 2, sh(c, 0.3)); }); rr(g, x - 26, y - 17, 5, 4, '#e8d8a0'); rr(g, x - 12, y - 18, 4, 5, '#c85a6a'); if (since('smash', t) < 0) { for (let k = 0; k < 11; k++) { const w = k < 3 ? 2 : 2 + sin((k - 2) / 9 * Math.PI) * 3; rr(g, x + 6 - w, y - 24 + k, w * 2, 1, '#7ab0c8'); rr(g, x + 6 - w, y - 24 + k, 1, 1, '#d0ecf4'); } } else for (let i = 0; i < 6; i++) rr(g, x - 1 + i * 3, y - 14 + (i % 3) * 2, 3, 2, i % 2 ? '#7ab0c8' : '#a8d0e0'); rr(g, x + 21, y - 21, 2, 8, '#8a5a30'); rr(g, x + 20, y - 22, 4, 2, '#b07a40'); const w = since('win', t); if (w >= 0) { ell(g, x + 22, y - 13, 6, 2, '#d8b868'); ell(g, x + 22, y - 13, 4, 1, '#94485a'); } },
    // 敲銅鑼的木柱：gone 以後鑼不見了
    gong(g, x, y, t) { rr(g, x - 8, y - 1, 17, 3, 'rgba(0,0,0,0.3)'); rr(g, x - 2, y - 74, 5, 74, '#7a5232'); rr(g, x - 2, y - 74, 1, 74, '#b08458'); rr(g, x + 2, y - 74, 1, 74, '#4a3220'); for (let i = 0; i < 6; i++) rr(g, x - 3, y - 14 - i * 9, 7, 1, '#d8b058'); rr(g, x - 9, y - 76, 19, 3, '#a83828'); rr(g, x - 7, y - 8, 15, 8, '#6a4630'); rr(g, x - 7, y - 8, 15, 2, '#a07850'); const s = since('gonghit', t); if (s < 0) { rr(g, x + 8, y - 73, 1, 5, '#c8b888'); ell(g, x + 8, y - 62, 7, 7, '#a87828'); ell(g, x + 7, y - 63, 6, 6, '#e0b048'); ell(g, x + 7, y - 63, 2, 2, '#fff0b0'); } else if (s < 1.6) { const u = s / 1.6, gx = x + 8 - u * 128, gy = y - 62 - sin(u * Math.PI) * 26 + u * 46; ell(g, gx, gy, 7, 2 + Math.abs(sin(s * 14)) * 5, '#e0b048'); glow(g, gx, gy, 12, '#ffe080', 0.4); } },
    // 餛飩攤：鍋裡插著銅鑼
    wonton(g, x, y, t) { rr(g, x - 22, y, 46, 2, 'rgba(0,0,0,0.3)'); table(g, x - 21, y - 14, 43, 14, '#7a5436'); ell(g, x - 8, y - 15, 11, 3, '#3a3a42'); ell(g, x - 8, y - 16, 10, 2, '#e8dcc0'); if (since('gonghit', t) > 1.5) { ell(g, x - 7, y - 20, 6, 6, '#a87828'); ell(g, x - 8, y - 20, 5, 5, '#e0b048'); ell(g, x - 8, y - 16, 10, 1, '#e8dcc0'); } for (let i = 0; i < 3; i++) rr(g, x + 8, y - 17 - i * 2, 8, 2, i % 2 ? '#f0ece0' : '#c8c0b0'); smoke(g, x - 8, y - 20, t, { n: 7, h: 22, a: 0.3, w: 7 }); },
    // 皮影戲的白布（人站在後面）：shadow 決定布上的影子
    screen(g, x, y, t) {
      const u = since('down', t), m = F('shadow'); for (const d of [-50, 48]) { rr(g, x + d, y - 58, 3, 58, '#7a5232'); rr(g, x + d, y - 58, 1, 58, '#b08458'); rr(g, x + d - 2, y - 1, 7, 2, 'rgba(0,0,0,0.3)'); } rr(g, x - 52, y - 59, 106, 3, '#a83828');
      if (u >= 0) { for (let k = 0; k < 7; k++) rr(g, x - 44 + k * 2, y - 7 + k, 88 - k * 4, 1, k < 2 ? '#fff4d8' : '#d8c8a0'); return; }
      rr(g, x - 47, y - 56, 95, 46, '#f4dca0'); glow(g, x, y - 32, 46, '#fff4c0', 0.7); for (let k = 0; k < 5; k++) rr(g, x - 47, y - 56 + k * 11, 95, 1, 'rgba(160,110,50,0.14)'); rr(g, x - 47, y - 11, 95, 1, '#b08a50');
      const C = '#4a2a20', hop = Math.abs(sin(t * 3)) * 3, wv = [0, 1, 2, 3, 4, 5].map((i) => [x - 44 + i * 16, y - 17 + sin(t * 2 + i) * 1.4]);
      if (m) { for (const [a, b] of wv) rr(g, a, b, 10, 1, '#8a6a90'); }   // 銀河
      const girl = (a, b, l) => { rr(g, a - 3, b - 22 + l, 6, 6, C); rr(g, a - 2, b - 25 + l, 5, 3, C); rr(g, a + 2, b - 26 + l, 3, 2, C); for (let k = 0; k < 15; k++) { const w = 2 + k * 0.42; rr(g, a - w, b - 16 + k, w * 2, 1, C); } line(g, a - 3, b - 13, a - 11, b - 17 + sin(t * 2) * 2, C, 1); rr(g, a - 1, b - 10, 1, 5, '#c84a3a'); };
      const bun = (a, b) => { rr(g, a - 3, b - 9, 8, 8, C); rr(g, a - 3, b - 19, 2, 11, C); rr(g, a + 2, b - 19, 2, 11, C); ell(g, a - 7, b - 3, 7, 5, C); rr(g, a + 1, b - 6, 1, 1, '#f4dca0'); };
      if (m === 'wait') girl(x + 24, y - 14, 0); else if (m === 'bunny') { girl(x + 24, y - 14, 0); bun(x - 26 + mod(t * 5, 34), y - 14 - hop); } else if (m === 'fall') { girl(x + 24, y - 14, 0); ell(g, x - 2, y - 16, 10, 4, C); rr(g, x + 7, y - 20, 9, 2, C); rr(g, x + 7, y - 16, 9, 2, C); } else if (m === 'kiss') { girl(x + 13, y - 14, 1); bun(x + 1, y - 14); }
    },
    // 舊書攤、銅鏡攤、茶攤、籤攤、糖畫攤
    books(g, x, y) { rr(g, x - 26, y, 54, 2, 'rgba(0,0,0,0.3)'); table(g, x - 25, y - 12, 51, 12, '#6a4a32'); const C = ['#5a6a8a', '#8a4a3a', '#6a7a4a', '#a88a4a', '#5a4a6a']; for (let i = 0; i < 9; i++) { const h = 2 + (i % 3) * 2; for (let k = 0; k < h; k++) { rr(g, x - 23 + i * 5.4, y - 14 - k * 2, 5, 2, C[(i + k) % 5]); rr(g, x - 23 + i * 5.4 + 4, y - 14 - k * 2, 1, 1, '#f0e8d0'); } } },
    mirrors(g, x, y, t) { rr(g, x - 28, y, 58, 2, 'rgba(0,0,0,0.3)'); cloth(g, x - 27, y - 12, 55, 12, '#5a3a5a'); rr(g, x - 27, y - 13, 55, 2, '#7a5a78'); for (let i = 0; i < 6; i++) { const px = x - 23 + i * 9.4, r = 3 + (i % 2); rr(g, px, y - 14, 1, 2, '#8a6a30'); ell(g, px, y - 17 - r, r, r, '#a87c30'); ell(g, px, y - 17 - r, r - 1, r - 1, '#d8e4d8'); const a = Math.max(0, sin(t * 1.2 + i)); g.globalAlpha = a; rr(g, px - 1, y - 18 - r, 1, 2, '#ffffff'); g.globalAlpha = 1; } },
    teat(g, x, y, t) { rr(g, x - 16, y, 34, 2, 'rgba(0,0,0,0.3)'); table(g, x - 15, y - 11, 31, 11, '#8a6040'); for (const d of [-9, 7]) { rr(g, x + d, y - 14, 5, 3, '#e8e0d0'); smoke(g, x + d + 2, y - 15, t + d, { n: 4, h: 10, a: 0.28, w: 3 }); } rr(g, x - 2, y - 17, 7, 6, '#7a4a38'); rr(g, x - 1, y - 18, 5, 1, '#a86a50'); rr(g, x + 5, y - 16, 2, 1, '#7a4a38'); },
    lots(g, x, y) { rr(g, x - 16, y, 34, 2, 'rgba(0,0,0,0.3)'); cloth(g, x - 15, y - 12, 31, 12, '#b83a30'); rr(g, x - 15, y - 13, 31, 1, '#e87060'); rr(g, x - 4, y - 21, 9, 9, '#8a5a30'); rr(g, x - 4, y - 21, 2, 9, '#b88048'); for (let i = 0; i < 5; i++) { rr(g, x - 3 + i * 1.6, y - 27 + (i % 3), 1, 7, '#e8d8a8'); rr(g, x - 3 + i * 1.6, y - 27 + (i % 3), 1, 2, '#c83a30'); } },
    // 籤一支接一支掉出來（算命先生的桌上）
    // 黃狗：會走會跑；嘴裡叼的東西看 fx 的 mouth（shoe 繡花鞋、bun 巧果）
    dog(g, x, y, t, e) {
      const s = e && e.face === -1 ? -1 : 1, run = e && e.moving, k = run ? R0(sin(t * 16) * 2) : 0, b = run && Math.abs(k) > 1 ? 1 : 0, Y = y - b + R0((e && e.dy) || 0), C = '#d8a860', D = '#b4803c', W = '#f4e2b8';
      const p = (dx, dy, w, h, c) => rr(g, s > 0 ? x + dx : x - dx - w, Y + dy, w, h, c);
      rr(g, x - 8, y, 16, 1, 'rgba(0,0,0,0.3)');
      p(-6 - k, -3, 1, 3, D); p(4 + k, -3, 1, 3, D); p(-5 + k, -3, 2, 3, C); p(2 - k, -3, 2, 3, C); p(-5 + k, -1, 2, 1, W); p(2 - k, -1, 2, 1, W);
      p(-7, -7, 12, 4, C); p(-6, -8, 10, 1, sh(C, 0.22)); p(-5, -4, 9, 1, W);
      const w = sin(t * (run ? 14 : 9)) > 0 ? 1 : 0; p(-8, -10, 2, 4, C); p(-9 + w, -11, 2, 2, W);
      p(4, -10, 3, 4, C); p(5, -13, 6, 5, C); p(5, -13, 5, 1, sh(C, 0.22)); p(9, -11, 4, 3, W); p(12, -11, 1, 1, '#2a1a14'); p(8, -12, 1, 1, '#1a1210'); p(4, -13, 2, 4, D); p(5, -8, 2, 1, '#c03828');
      const m = F('mouth'); if (m === 'shoe') { p(10, -8, 7, 2, '#d84a5a'); p(15, -9, 2, 1, '#ffd0c0'); p(12, -8, 1, 1, '#ffd84a'); } else if (m === 'bun') { p(11, -8, 4, 2, '#e8b050'); p(11, -9, 3, 1, '#ffe0a0'); }
    },
    // 寄居蟹：背著小海螺，走走停停
    crab(g, x, y, t, e) {
      const k = e && e.moving && sin(t * 20) > 0 ? 1 : 0; rr(g, x - 4, y, 8, 1, 'rgba(0,0,0,0.3)');
      rr(g, x - 3 + k, y - 1, 1, 1, '#c85a3a'); rr(g, x - k, y - 1, 1, 1, '#c85a3a'); rr(g, x + 3 - k, y - 1, 1, 1, '#c85a3a'); rr(g, x - 2, y - 2, 6, 1, '#e87a50'); rr(g, x + 3, y - 4, 1, 2, '#e87a50'); rr(g, x + 5, y - 3, 1, 2, '#f09a70'); rr(g, x + 3, y - 5, 1, 1, '#1a1210');
      if (F('home')) { rr(g, x - 4, y - 6, 5, 4, '#f0e0c8'); rr(g, x - 3, y - 7, 3, 1, '#fff4e0'); rr(g, x - 3, y - 5, 2, 1, '#d8a888'); }
    },
    // 九娘坐著的時候露出來的九條尾巴（放在她後面一格）
    tails(g, x, y, t) {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i + 0.5) / 9 * Math.PI, sw = sin(t * 1.4 + i * 0.7) * 0.12, L = 15 + (i % 2) * 2;
        for (let k = 3; k <= L; k++) { const q = a + sw * (k / L) + (a < -Math.PI / 2 ? -1 : 1) * 0.02 * k, w = k < 5 ? 2 : k < L - 5 ? 3 : k < L - 1 ? 2 : 1, px = x + Math.cos(q) * k * 1.15, py = y - 4 + sin(q) * k * 0.9; rr(g, R0(px - w / 2), R0(py - w / 2), w, w, k > L - 4 ? '#f07898' : (i + k) % 5 === 0 ? '#e0d0dc' : '#fff4f8'); }
      }
    },
    // 白墨拜魁星的小桌：兩支蠟燭、一碟巧果、魁星像（fx flip 翻到背面）
    altar(g, x, y, t) {
      rr(g, x - 18, y, 38, 2, 'rgba(0,0,0,0.3)'); table(g, x - 17, y - 13, 35, 13, '#7a5436');
      for (const d of [-13, 13]) { rr(g, x + d - 1, y - 20, 3, 7, F('lit') ? '#f0e0d0' : '#c85040'); rr(g, x + d - 2, y - 14, 5, 1, '#c8a050'); if (F('lit')) { const f = sin(t * 9 + d) > 0 ? 1 : 0; rr(g, x + d, y - 23 - f, 1, 3 + f, '#ffd060'); rr(g, x + d, y - 22, 1, 1, '#fffbe0'); P().ditherGlow(g, x + d, y - 21, 9, '#ffc860', 0.3); } }
      rr(g, x - 4, y - 24, 9, 11, '#e8d8b0'); rr(g, x - 4, y - 24, 9, 1, '#a83a28'); if (F('flip')) for (let i = 0; i < 3; i++) rr(g, x - 2 + i * 2, y - 21, 1, 6, '#2a2430'); else { rr(g, x - 1, y - 22, 3, 3, '#3a6ab0'); rr(g, x - 2, y - 19, 5, 4, '#a83a28'); rr(g, x + 3, y - 22, 1, 4, '#2a2430'); }
      rr(g, x - 10, y - 14, 5, 1, '#e8e4da'); rr(g, x - 9, y - 16, 3, 2, '#e0a050');
    },
    // 寫字用的小桌（沒有招牌的）
    desk(g, x, y) { PROP.letter(g, x, y, 0, null, true); },
    seer(g, x, y, t) { PROP.lots(g, x, y); const s = since('luck', t); if (s >= 0) for (let i = 0; i < Math.min(9, Math.floor(s * 2.4) + 1); i++) { rr(g, x - 14 + i * 3.2, y - 14 - (i % 2), 1, 5, '#f4e8c0'); rr(g, x - 14 + i * 3.2, y - 14 - (i % 2), 1, 1, '#e0382a'); } },
    sugar(g, x, y, t) { rr(g, x - 20, y, 42, 2, 'rgba(0,0,0,0.3)'); table(g, x - 19, y - 13, 39, 13, '#8a6040'); rr(g, x - 14, y - 14, 18, 2, '#e8e4dc'); ell(g, x + 11, y - 14, 5, 2, '#7a4a20'); ell(g, x + 11, y - 15, 4, 1, '#e8a040'); smoke(g, x + 11, y - 17, t, { n: 4, h: 10, a: 0.24, w: 3 }); rr(g, x - 22, y - 30, 2, 31, '#6a4a30'); rr(g, x - 26, y - 34, 11, 7, '#c8a868'); for (let i = 0; i < 4; i++) { rr(g, x - 27 + i * 4, y - 41, 1, 9, '#d8c090'); rr(g, x - 29 + i * 4, y - 45 + (i % 2) * 2, 4, 5, '#e89830'); rr(g, x - 28 + i * 4, y - 44 + (i % 2) * 2, 1, 1, '#ffe0a0'); } const f = since('phoenix', t); if (f >= 0) { g.globalAlpha = Math.min(1, f); for (const [a, b] of [[-10, -18], [-7, -20], [-4, -19], [-1, -21], [2, -19], [-12, -21], [-6, -23], [0, -24]]) rr(g, x + a, y + b, 3, 2, '#f0a030'); rr(g, x - 3, y - 25, 2, 2, '#ffd880'); g.globalAlpha = 1; } },
    // 烤架、曇花、鳥籠、小燈、五個酒杯、水罈、冰酪的木桶、切開的西瓜、打針線的布包
    grillq(g, x, y, t) { rr(g, x - 17, y, 36, 2, 'rgba(0,0,0,0.3)'); rr(g, x - 16, y - 12, 33, 6, '#3a3a42'); rr(g, x - 16, y - 12, 33, 1, '#6a6a74'); for (const d of [-13, 11]) rr(g, x + d, y - 6, 2, 6, '#2a2a30'); glow(g, x, y - 12, 26, '#ff8030', 0.45 + 0.1 * sin(t * 7)); for (let i = 0; i < 12; i++) rr(g, x - 14 + i * 2.5, y - 11, 2, 1, sin(t * 5 + i) > 0 ? '#ffb040' : '#e04a18'); for (let i = 0; i < 6; i++) { rr(g, x - 14 + i * 5, y - 18, 1, 7, '#c8a870'); rr(g, x - 15 + i * 5, y - 17, 3, 2, '#9a4a28'); rr(g, x - 15 + i * 5, y - 14, 3, 2, '#b86038'); } smoke(g, x, y - 18, t, { n: 9, h: 30, a: 0.3, w: 14 }); },
    epi(g, x, y, t) { const s = since('bloom', t), c = since('close', t), u = c >= 0 ? 1 - ease(c / 4) * 0.8 : s < 0 ? 0.12 : 0.12 + ease(s / 6) * 0.88; rr(g, x - 7, y, 15, 2, 'rgba(0,0,0,0.3)'); for (let k = 0; k < 9; k++) rr(g, x - 6 + k * 0.3, y - 9 + k, 12 - k * 0.6, 1, k < 2 ? '#c07a58' : '#94543a'); for (const [a, b] of [[-9, -24], [-5, -31], [6, -28], [10, -20], [2, -34]]) { line(g, x, y - 9, x + a, y + b, '#2e6a40', 2); line(g, x + 1, y - 9, x + a + 1, y + b, '#5a9a5a', 1); } line(g, x + 2, y - 22, x + 8, y - 27, '#7a9a5a', 1); const fx = x + 9, fy = y - 28; if (u > 0.2) glow(g, fx, fy, 8 + u * 22, '#f4f8ff', 0.45 * u); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = 2 + u * 6; line(g, fx, fy, fx + cos(a) * r, fy + sin(a) * r * 0.85, i % 2 ? '#ffffff' : '#e4ecf4', u > 0.5 ? 2 : 1); } if (u < 0.35) { ell(g, fx, fy, 2, 4, '#f0f4f0'); rr(g, fx - 2, fy - 3, 1, 5, '#d8b0a8'); } else rr(g, fx - 1, fy - 1, 3, 2, '#f8e890'); if (u > 0.8) for (let i = 0; i < 8; i++) { const v = mod(t * 0.2 + i / 8, 1); g.globalAlpha = 0.6 * (1 - v); rr(g, fx + sin(t + i * 2) * 14 * v, fy - v * 26, 1, 1, '#ffffff'); } g.globalAlpha = 1; },
    cage(g, x, y) { rr(g, x - 9, y, 19, 2, 'rgba(0,0,0,0.3)'); rr(g, x - 9, y - 2, 19, 2, '#a07a48'); for (let i = 0; i < 7; i++) rr(g, x - 9 + i * 3, y - 16, 1, 15, '#c8a468'); for (let k = 0; k < 5; k++) rr(g, x - 9 + k * 2, y - 16 - k, 19 - k * 4, 1, '#b08a50'); rr(g, x, y - 23, 1, 2, '#8a6a38'); if (F('caged')) bird(g, x, y - 5, 1, false); },
    cups(g, x, y) { for (let i = 0; i < 5; i++) { const px = x - 14 + i * 7; rr(g, px, y - 3, 5, 3, '#e8e4da'); rr(g, px, y - 3, 5, 1, '#c86a4a'); rr(g, px + 1, y, 3, 1, '#a8a498'); } rr(g, x + 22, y - 8, 7, 8, '#7a4a38'); rr(g, x + 23, y - 10, 5, 2, '#a86a50'); },
    bowls5(g, x, y, t) { const n = since('drink', t); for (let i = 0; i < 6; i++) { const px = x - 24 + i * 8.6; rr(g, px, y - 4, 7, 1, '#f8f4ea'); rr(g, px, y - 3, 7, 2, '#dcd8cc'); rr(g, px + 1, y - 1, 5, 1, '#a8a498'); if (!(i === 4 && n > 6)) rr(g, px + 1, y - 4, 5, 1, '#7ab0d0'); const r = since('ding', t); if (r >= 0) { const v = mod(r * 1.6 - i * 0.18, 1.6); if (v < 0.6 && n < 0) { g.globalAlpha = 1 - v / 0.6; rr(g, px + 3 - v * 8, y - 6 - v * 8, 1, 1, '#ffffff'); rr(g, px + 3 + v * 8, y - 6 - v * 8, 1, 1, '#ffffff'); rr(g, px + 3, y - 7 - v * 12, 1, 2, '#ffe890'); g.globalAlpha = 1; } } } },
    jars(g, x, y) { for (const d of [-8, 8]) { rr(g, x + d - 6, y, 13, 2, 'rgba(0,0,0,0.3)'); for (let k = 0; k < 12; k++) { const w = 3 + sin(k / 11 * Math.PI) * 3; rr(g, x + d - w, y - 12 + k, w * 2, 1, '#6a5a50'); rr(g, x + d - w, y - 12 + k, 1, 1, '#a89484'); } rr(g, x + d - 3, y - 13, 6, 1, '#2a2420'); } },
    ice(g, x, y, t) { rr(g, x - 11, y, 23, 2, 'rgba(0,0,0,0.3)'); if (F('quilt')) { for (let k = 0; k < 15; k++) { const w = 10 + sin(k / 14 * Math.PI) * 3; rr(g, x - w, y - 15 + k, w * 2, 1, k % 5 < 2 ? '#c86a7a' : '#a84a5c'); rr(g, x - w, y - 15 + k, 2, 1, '#e89aa4'); } } else { for (let k = 0; k < 12; k++) rr(g, x - 9, y - 12 + k, 19, 1, k === 2 || k === 9 ? '#8a8a94' : '#a87848'); for (let i = 0; i < 5; i++) rr(g, x - 9 + i * 4, y - 12, 1, 12, '#7a5230'); ell(g, x, y - 13, 8, 3, '#f8fcff'); ell(g, x - 2, y - 15, 4, 2, '#ffffff'); for (let i = 0; i < 6; i++) { const u = mod(t * 0.35 + i / 6, 1); g.globalAlpha = 0.4 * (1 - u); rr(g, x - 9 + hs(i, 4) * 18 + sin(t + i) * 2, y - 14 + u * 8, 4, 1, '#dcf0ff'); } g.globalAlpha = 1; } },
    wmelon(g, x, y) { for (const [d, k] of [[-7, 0], [8, 2]]) { for (let q = 0; q < 6; q++) { const w = Math.sqrt(1 - Math.pow(q / 6.4, 2)) * 8; rr(g, x + d - w, y - 6 + q + k, w * 2, 1, q === 5 ? '#245a30' : '#3a8a44'); } ell(g, x + d, y - 6 + k, 8, 3, '#e8f0d0'); ell(g, x + d, y - 6 + k, 7, 2, '#e04848'); for (let i = 0; i < 4; i++) rr(g, x + d - 5 + i * 3, y - 7 + k + (i % 2), 1, 1, '#2a1a18'); } },
    // 乾草堆、椅子、小桌的飯菜、木箱、喜鵲（在地上、在屋脊上）、門框上的刻痕
    hay(g, x, y) { rr(g, x - 24, y, 50, 2, 'rgba(0,0,0,0.3)'); for (let k = 0; k < 16; k++) { const w = 10 + k * 0.95; for (let q = -w; q < w; q += 2) rr(g, x + q, y - 16 + k, 2, 1, P().hash(R0(q), k, 4) > 0.5 ? '#d8bc70' : k > 11 ? '#8a6e38' : '#b89850'); } for (let i = 0; i < 12; i++) line(g, x - 22 + i * 4, y - 2 - (i % 3) * 4, x - 25 + i * 4.6, y - 6 - (i % 3) * 4, '#ecd890'); },
    chair(g, x, y) { rr(g, x - 9, y + 1, 19, 2, 'rgba(0,0,0,0.3)'); rr(g, x - 9, y - 23, 19, 18, '#b89858'); for (let i = 0; i < 6; i++) rr(g, x - 8 + i * 3, y - 22, 1, 16, '#8a6e38'); rr(g, x - 10, y - 24, 21, 2, '#d8bc78'); rr(g, x - 10, y - 7, 21, 3, '#d0b068'); for (const d of [-9, 8]) rr(g, x + d, y - 4, 2, 6, '#8a6e38'); },
    supper(g, x, y, t) { rr(g, x - 19, y, 40, 2, 'rgba(0,0,0,0.3)'); table(g, x - 18, y - 11, 37, 12, '#7a5436'); plate(g, x - 6, y - 12, 13); rr(g, x - 4, y - 14, 9, 2, '#c88a50'); rr(g, x + 4, y - 15, 3, 2, '#b07840'); for (const d of [-15, 11]) { rr(g, x + d, y - 14, 5, 3, '#e8e4da'); rr(g, x + d, y - 14, 5, 1, '#f8f0d8'); } smoke(g, x, y - 16, t, { n: 6, h: 18, a: 0.3, w: 8 }); },
    box(g, x, y) { rr(g, x - 11, y, 23, 2, 'rgba(0,0,0,0.3)'); rr(g, x - 10, y - 9, 21, 9, '#8a6240'); rr(g, x - 10, y - 9, 21, 1, '#c09060'); for (const d of [-10, 9]) rr(g, x + d, y - 9, 2, 9, '#6a4830'); rr(g, x - 10, y - 5, 21, 1, '#6a4830'); },
    // 屋脊上啄草籽的喜鵲
    magpie(g, x, y, t) { const k = F('fly') ? since('fly', t) : -1; if (k >= 0) { const X = x + k * 34, Y = y - 6 - k * 26 + sin(t * 12) * 2; if (Y < -10) return; bird(g, X, Y, 1, true); rr(g, X - 4, Y - (sin(t * 16) > 0 ? 9 : 1), 7, 2, '#2a4a6a'); return; } const peck = sin(t * 3) > 0.55; bird(g, x, y - 2 + (peck ? 1 : 0), F('birdL') ? -1 : 1, !peck); if (F('crumbs')) for (let i = 0; i < 5; i++) rr(g, x + 5 + i * 2, y + 1 - (i % 2), 1, 1, '#f0d890'); },
    marks(g, x, y) { rr(g, x - 2, y - 34, 5, 35, '#7a5838'); rr(g, x - 2, y - 34, 1, 35, '#b08a60'); for (let i = 0; i < 5; i++) rr(g, x - 1, y - 6 - i * 2.4, 3, 1, '#e8d0a0'); if (F('cut1')) rr(g, x - 2, y - 22, 5, 1, '#fff0c8'); if (F('cut2')) rr(g, x - 2, y - 24, 5, 1, '#fff0c8'); },
    // 紙罩的小油燈：先鋪光再畫燈，燈才不會糊成一塊白的。大堂裡的燈放在小桌上（台詞都說是桌上），桌上的東西看是誰的那一場
    lampp(g, x, y, t) {
      const a = 0.5 + 0.06 * sin(t * 6), in1 = Stage140.S.scene === 'f1', it = in1 ? ['lian', 'hongxiao', 'yan', 'mohui'].find(ent) : '';
      if (in1) { table(g, x - 13, y - 8, 27, 11, it === 'lian' ? '#a8825a' : '#7a4a30'); y -= 8; } else { if (Stage140.S.scene === 'rest') x = Math.min(x, 289); rr(g, x - 3, y, 7, 1, 'rgba(0,0,0,0.3)'); }   // 後院的石桌右邊到 293，燈不要懸在外面
      glow(g, x, y - 5, 26, '#ffc060', a);
      if (it === 'lian') { for (const d of [-11, 5]) { rr(g, x + d, y - 1, 7, 2, '#f0e6cc'); rr(g, x + d + 1, y - 1, 5, 1, '#fffaf0'); } rr(g, x - 3, y + 1, 1, 1, '#fffaf0'); rr(g, x + 4, y + 2, 1, 1, '#fffaf0'); }   // 案板：兩張擀好的麵皮、灑出來的麵粉
      if (it === 'hongxiao') for (const [d, c] of [[-12, '#d83a4a'], [-8, '#e87890'], [5, '#e0a040'], [9, '#b02848']]) { rr(g, x + d, y - 2, 3, 3, sh(c, -0.35)); rr(g, x + d, y - 2, 3, 1, sh(c, 0.3)); rr(g, x + d + 1, y - 1, 1, 1, c); }   // 一排胭脂盒
      if (it === 'yan') { rr(g, x + 6, y - 3, 3, 4, '#4a9a5a'); rr(g, x + 5, y - 3, 5, 1, '#d8b078'); rr(g, x + 5, y, 5, 1, '#d8b078'); rr(g, x - 11, y, 6, 1, '#c8ccd8'); rr(g, x - 12, y - 1, 2, 2, '#8a4a30'); }   // 綠線、剪刀
      if (it === 'mohui') { rr(g, x + 6, y - 2, 4, 3, '#e8e4da'); rr(g, x + 6, y - 2, 4, 1, '#8ab0a0'); rr(g, x + 10, y - 1, 1, 1, '#e8e4da'); }   // 一杯茶
      rr(g, x - 2, y - 1, 5, 1, '#4a2e1c'); rr(g, x - 3, y - 9, 7, 8, '#6a4228'); rr(g, x - 2, y - 8, 5, 6, '#ffdc88'); rr(g, x - 1, y - 7, 3, 5, '#fffbe4'); rr(g, x - 2, y - 4, 5, 1, '#f0b050'); if (in1 || Stage140.S.scene === 'rest') glow(g, x, y - 5, 7, '#ffb84a', 0.34); rr(g, x, y - 6 - (sin(t * 7) > 0.3 ? 1 : 0), 1, 3, '#ffffff');
      rr(g, x - 4, y - 10, 9, 1, '#8a5c38'); rr(g, x - 2, y - 11, 5, 1, '#6a4228'); rr(g, x, y - 12, 1, 1, '#a87a4c');
    },
    // 對面樓上丟下來的銅錢
    coins(g, x, y, t) { const s = since('coins', t); if (s < 0) return; for (let i = 0; i < 40; i++) { const d = hs(i, 3) * 2.2, u = s - d; if (u < 0) continue; const X = x - 70 + hs(i, 4) * 140, y1 = y - 14 + hs(i, 5) * 22, y0 = y - 110, Y = Math.min(y1, y0 + 190 * u * u + 30 * u); rr(g, X, Y, 2, 2, '#f0c848'); rr(g, X, Y, 1, 1, '#fff4b0'); if (Y >= y1 && u < 1.6) { g.globalAlpha = Math.max(0, 1 - (u - 0.8)); rr(g, X - 3, y1 + 1, 8, 1, '#c8e0f4'); g.globalAlpha = 1; } } },
    pot(g, x, y, t) { rr(g, x - 9, y, 19, 2, 'rgba(0,0,0,0.3)'); for (const d of [-6, 5]) rr(g, x + d, y - 6, 2, 6, '#2a2a30'); for (let k = 0; k < 8; k++) { const w = 9 - k * 0.6; rr(g, x - w, y - 13 + k, w * 2, 1, k < 1 ? '#5a5a64' : '#33333c'); } ell(g, x, y - 13, 8, 2, '#ff8a28'); ell(g, x, y - 13, 6, 1, '#ffe890'); glow(g, x, y - 13, 22, '#ff9030', 0.55 + 0.1 * sin(t * 6)); for (let i = 0; i < 6; i++) { const u = mod(t * 0.8 + i / 6, 1); g.globalAlpha = 1 - u; rr(g, x - 6 + hs(i, 3) * 12, y - 14 - u * 16, 1, 1, '#ffd070'); } g.globalAlpha = 1; for (let i = 0; i < 7; i++) rr(g, x - 7 + i * 2, y - 3 - Math.abs(sin(t * 9 + i)) * 3, 2, 3, '#ff7a20'); },
    tray(g, x, y) { rr(g, x - 12, y - 3, 25, 3, '#6a4a30'); rr(g, x - 12, y - 3, 25, 1, '#a07850'); for (let i = 0; i < 6; i++) { rr(g, x - 10 + i * 4, y - 6 - (i % 2), 3, 3, F('red') ? '#d83a2e' : '#e0a858'); rr(g, x - 10 + i * 4, y - 6 - (i % 2), 2, 1, F('red') ? '#ff8a70' : '#ffe0a0'); } },
    stool(g, x, y) { rr(g, x - 6, y, 13, 1, 'rgba(0,0,0,0.3)'); rr(g, x - 6, y - 6, 13, 2, '#a07848'); rr(g, x - 5, y - 4, 2, 4, '#7a5832'); rr(g, x + 4, y - 4, 2, 4, '#7a5832'); },
  });
  for (const k in PROP) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });

  // 溪中央的船：放水燈的人回去以後，剩下的燈擱在水上，撈起來一盞少一盞
  more('creek_boat', { back(g, t) { const n = F('left'); if (!n) return; const k = since('scoop', t), gone = k < 0 ? 0 : Math.min(n, Math.floor(k / 1.1) + 1); for (let i = gone; i < n; i++) { const x = 28 + mod(i * 61, 270); wlamp(g, x, Math.max(104 + (i % 4) * 7, Village141.art.creekBank(x) + 5 + (i % 3) * 3), 1 + (i % 3), t, i); } const b = since('back', t); if (b >= 0) wlamp(g, 262 + b * 4, 160 - Math.min(26, b * 2), 3, t, 0); } });

  // ---------- 登記 ----------
  for (const [id, name, fn] of [['lamp_bank', '放水燈的溪邊', lampBank], ['melon_shed', '瓜棚', melonShed], ['stubble', '收割後的田', stubble], ['fisher_yard', '河邊的漁家', fisher]]) { Village141.paint(id, name, fn); Stage140.MAP[id] = 1; }
  const S = Stage140.SPOT, at = (o) => Object.assign({}, S.glade, { door: { x: -16, y: 160 } }, o);
  S.lamp_bank = at({ steps: { x: 160, y: 160 }, stone: { x: 58, y: 168 } });
  S.melon_shed = at({}); S.stubble = at({}); S.fisher_yard = at({ door: { x: 88, y: 146 } });
  Object.assign(Amb180.STAGE, { lamp_bank: 'river', melon_shed: 'out_farm', stubble: 'out_farm', fisher_yard: 'river' });
})();
