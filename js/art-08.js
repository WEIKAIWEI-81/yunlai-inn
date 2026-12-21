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
    const tr = o.trunk || '#4a3020', trHi = sh(tr, 0.26), trLo = sh(tr, -0.32);
    const lf = o.leaf || '#2e6a3a', lfHi = o.hi || sh(lf, 0.34), lfLo = o.lo || sh(lf, -0.36);
    const th = Math.round(h * 0.56), baseW = Math.max(5, Math.round(h * 0.1));
    // 彎曲主幹與外露盤根
    for (let k = 0; k < th; k++) {
      const t = k / th, w = Math.max(3, Math.round(baseW * (1 - t * 0.45) + (k < 8 ? (8 - k) * 0.55 : 0)));
      const cx = R0(x + Math.sin(t * 2.8 + x * 0.1) * 2.5);
      rr(g, cx - (w >> 1), base - k, w, 1, tr);
      rr(g, cx - (w >> 1), base - k, Math.max(1, w >> 2), 1, trHi);
      rr(g, cx + (w >> 1) - 1, base - k, 1, 1, trLo);
    }
    const topY = base - th;
    // 分枝
    for (const [dx, dy] of [[-18, -14], [18, -12], [-8, -22], [10, -20]]) {
      BGX.line(g, x, topY + 6, x + dx, topY + dy, tr, 2);
    }
    // 三層有機點畫葉簇（暗底 → 中層 → 受光高光＋外緣碎葉）
    const rad = Math.round(h * 0.36);
    const clusters = [[-0.55, -0.15, 0.58], [0.55, -0.12, 0.56], [-0.28, -0.52, 0.62], [0.28, -0.48, 0.6], [0, -0.72, 0.58], [0, -0.25, 0.68]];
    for (const [ox, oy, sc] of clusters) {
      const cx = R0(x + ox * rad), cy = R0(topY + oy * rad), r = Math.max(5, R0(rad * sc * 0.62));
      BGX.disc(g, cx, cy + 2, r, lfLo);
    }
    for (const [ox, oy, sc] of clusters) {
      const cx = R0(x + ox * rad), cy = R0(topY + oy * rad), r = Math.max(4, R0(rad * sc * 0.56));
      BGX.disc(g, cx - 1, cy, r, lf);
    }
    for (const [ox, oy, sc] of clusters) {
      const cx = R0(x + ox * rad), cy = R0(topY + oy * rad), r = Math.max(3, R0(rad * sc * 0.34));
      BGX.disc(g, cx - 2, cy - 2, r, lfHi);
      for (let i = 0; i < 8; i++) {
        const a = R() * 6.28, d = r + R() * (r * 0.9);
        rr(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2, 1, i % 3 === 0 ? lfHi : i % 2 ? lf : lfLo);
      }
    }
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
  //  一、鎮外的沈家老屋：兩間舊瓦房（正屋、灶間），門開著看得到桌上的三副碗筷
  // ============================================================
  const shenHome = (g, R, day) => {
    const B = P(), L = [];
    sky(g, R, day, false);
    B.peaks(g, R, 100, 26, day ? '#6e8e74' : '#18202e', day
      ? { lit: '#8aaa8c', dark: '#50705a', mist: '#e4e8d6', mistH: 10, mistA: 0.35, count: 4 }
      : { lit: '#242e40', dark: '#0e121c', mist: '#34445a', mistH: 8, mistA: 0.22, count: 4 });
    // 近一點的山坡和梯田
    const hill = day ? '#7c9a5a' : '#1e2a26', hillHi = day ? '#96b26a' : '#26342c';
    for (let y = 98; y < 126; y++) { const t = (y - 98) / 28; rr(g, 0, y, 320, 1, (y % 5 === 0) ? sh(hill, -0.12) : t < 0.5 ? hill : hillHi); }
    for (let i = 0; i < 5; i++) { const y = 101 + i * 5; for (let x = R0(R() * 20); x < 320; x += 34 + R0(R() * 20)) rr(g, x, y, 12 + R0(R() * 10), 1, sh(hill, 0.14)); }
    // 屋後的竹林和左邊的精細老榕樹
    for (let i = 0; i < 9; i++) B.bamboo(g, R, 214 + i * 12 + R0(R() * 6), 126, 52 + R0(R() * 16), day ? '#3e7a48' : '#16302a', 3);
    fineTree(g, R, 30, 150, 96, { trunk: day ? '#4a3020' : '#221810', leaf: day ? '#2e6a3a' : '#122a20', hi: day ? '#4e944e' : '#1e3e2c', lo: day ? '#1c4428' : '#0a1814', roots: true });
    // 地面：夯土院子
    B.ground(g, 126, day ? '#9a8462' : '#36302c', day ? '#ac9672' : '#433b34', R, 150, 'earth');
    // 從左邊（鎮上那頭）走進院子的小路
    const path = day ? '#b8a27e' : '#4a423a';
    for (let y = 146; y < 180; y++) { const t = (y - 146) / 34, cx = 150 - t * 150; rr(g, cx - 10 - t * 14, y, 20 + t * 28, 1, y % 3 ? path : sh(path, 0.05)); }
    // 竹籬笆（左邊）
    const bam = day ? '#a8945a' : '#3e3a28';
    for (let x = 52; x < 88; x += 3) { rr(g, x, 124 + (x % 2), 2, 16, bam); rr(g, x, 124 + (x % 2), 2, 1, sh(bam, 0.25)); }
    rr(g, 50, 129, 40, 1, sh(bam, -0.25)); rr(g, 50, 135, 40, 1, sh(bam, -0.25));

    // ---- 正屋 ----
    const C = day
      ? { tile: '#5a5c66', lo: '#44464e', hi: '#6e707a', gap: '#2e2620', ridge: '#3a3c44', wall: '#d6c8a8', wallLo: '#b49c78', wood: '#5a3e26', woodLo: '#3e2a18', brick: '#9a6448', inside: '#2a1e16', paper: '#e6dcc0' }
      : { tile: '#262a36', lo: '#1a1d26', hi: '#30343e', gap: '#100e0e', ridge: '#16181e', wall: '#4a4650', wallLo: '#38343c', wood: '#2e2016', woodLo: '#1e140c', brick: '#3e2a26', inside: '#5a3418', paper: '#f2b85a' };
    // 牆腳地面陰影
    rr(g, 86, 139, 118, 3, day ? 'rgba(40,30,18,0.22)' : 'rgba(0,0,0,0.35)');
    roof(g, 98, 192, 62, 86, 18, C, R, 5);
    rr(g, 88, 88, 114, 52, C.wall);
    rr(g, 88, 128, 114, 12, C.wallLo);   // 牆腳濺上的泥
    for (let i = 0; i < 26; i++) rr(g, 90 + R0(R() * 108), 90 + R0(R() * 36), 1 + R0(R() * 2), 1, sh(C.wall, -0.08));
    // 掉了灰泥、露出土磚的地方
    for (const [bx, by, bw, bh] of [[94, 112, 9, 7], [182, 94, 8, 6], [118, 124, 7, 5]]) {
      rr(g, bx, by, bw, bh, C.brick);
      for (let y = by + 2; y < by + bh; y += 3) rr(g, bx, y, bw, 1, sh(C.brick, -0.25));
      rr(g, bx + 3, by, 1, 2, sh(C.brick, -0.25)); rr(g, bx + 6, by + 3, 1, 2, sh(C.brick, -0.25));
    }
    rr(g, 196, 100, 1, 6, sh(C.wall, -0.3)); rr(g, 197, 106, 1, 5, sh(C.wall, -0.3));   // 牆上的裂縫
    rr(g, 88, 88, 114, 2, C.woodLo);   // 簷下的橫樑
    for (const px of [88, 199]) { rr(g, px, 88, 3, 52, C.wood); rr(g, px, 88, 1, 52, sh(C.wood, 0.2)); }
    // 門：兩扇門板往裡開，看得到屋裡的八仙桌
    rr(g, 138, 100, 28, 40, C.wood); rr(g, 140, 102, 24, 38, C.inside);
    rr(g, 140, 102, 4, 38, sh(C.wood, 0.1)); rr(g, 160, 102, 4, 38, sh(C.wood, 0.1));
    rr(g, 145, 104, 14, 12, sh(C.inside, 0.12));   // 後牆上褪色的畫
    rr(g, 147, 106, 10, 8, day ? '#6a5a44' : '#8a5a30');
    const tb = day ? '#6a4628' : '#8a5a2c';
    rr(g, 144, 125, 16, 2, tb); rr(g, 144, 127, 16, 1, sh(tb, -0.3)); rr(g, 145, 128, 1, 10, tb); rr(g, 158, 128, 1, 10, tb);   // 八仙桌
    for (const bx of [145, 150, 155]) { rr(g, bx, 123, 4, 2, '#e8e2d2'); rr(g, bx, 124, 4, 1, '#b8b0a0'); rr(g, bx + 1, 122, 3, 1, '#a07848'); }   // 三副碗筷
    if (!day) { B.ditherGlow(g, 152, 118, 16, '#ffb060', 0.35); rr(g, 151, 119, 2, 4, '#f0e0c0'); rr(g, 151, 117, 2, 2, '#ffd070'); L.push({ x: 152, y: 118, c: '#ffb868', r: 10 }); }
    // 褪了色的春聯
    const red = day ? '#b86452' : '#5a2a26';
    rr(g, 132, 102, 4, 26, red); rr(g, 168, 102, 4, 26, red); rr(g, 143, 95, 18, 4, red);
    for (let y = 105; y < 126; y += 4) { rr(g, 133, y, 2, 2, sh(red, -0.35)); rr(g, 169, y, 2, 2, sh(red, -0.35)); }
    rr(g, 132, 118, 4, 3, C.wall);   // 撕掉一角
    // 門檻和石階
    rr(g, 138, 138, 28, 2, C.woodLo);
    const st = day ? '#8e8a80' : '#3a3836';
    rr(g, 134, 140, 36, 5, st); rr(g, 134, 140, 36, 1, sh(st, 0.22)); rr(g, 134, 144, 36, 1, sh(st, -0.3));
    // 兩扇格子窗
    lattice(g, 104, 104, 20, 14, C.wood, C.paper); lattice(g, 178, 104, 16, 14, C.wood, C.paper);
    if (!day) { B.ditherGlow(g, 114, 111, 14, '#ffa850', 0.22); B.ditherGlow(g, 186, 111, 12, '#ffa850', 0.18); L.push({ x: 114, y: 111, c: '#ffb060', r: 8 }); }
    else rr(g, 110, 108, 3, 3, '#a89a80');   // 窗紙破了一個洞
    // 屋簷下掛的辣椒串（沈家的人都愛吃辣）、玉米
    for (let i = 0; i < 8; i++) { rr(g, 194 + (i % 2), 92 + i * 3, 3, 3, i % 2 ? '#a02418' : '#c83224'); if (day) rr(g, 195 + (i % 2), 92 + i * 3, 1, 1, '#f06048'); }
    rr(g, 195, 90, 1, 2, '#6a8a3a');
    for (let i = 0; i < 4; i++) rr(g, 94 + (i % 2) * 2, 92 + i * 3, 3, 3, day ? '#e0b030' : '#6a5420');
    // 門口的菜簍（沈大娘挑的菜）
    const bk = day ? '#a07a40' : '#3e3020';
    rr(g, 170, 140, 12, 6, bk); for (let x = 171; x < 182; x += 2) rr(g, x, 141, 1, 5, sh(bk, -0.25));
    rr(g, 171, 138, 4, 3, day ? '#5a9a3a' : '#1e3a20'); rr(g, 175, 137, 4, 3, day ? '#7ab84a' : '#24442a'); rr(g, 178, 138, 3, 2, day ? '#4a8a30' : '#1a3418');

    // ---- 灶間：前半是棚子，底下砌著土灶；後半堆柴 ----
    const K = day
      ? { tile: '#62646c', lo: '#4a4c54', hi: '#767880', gap: '#2e2620', ridge: '#42444c', wall: '#b89a72', wood: '#5e4228', clay: '#a0704c', clayLo: '#7a5236' }
      : { tile: '#282c38', lo: '#1c1f28', hi: '#323640', gap: '#100e0e', ridge: '#181a20', wall: '#3e3632', wood: '#2c1e14', clay: '#4a3226', clayLo: '#36241a' };
    // 煙囪從屋頂後方伸出（不再貼在瓦片前面）
    const chm = day ? '#6a5c52' : '#2a2420';
    rr(g, 248, 82, 6, 20, chm); rr(g, 248, 82, 1, 20, sh(chm, 0.22)); rr(g, 247, 81, 8, 2, sh(chm, -0.2));
    if (day) { g.save(); try { g.globalAlpha = 0.45; for (let i = 0; i < 6; i++) rr(g, 249 + (i % 2) * 2 - i, 76 - i * 4, 4 + (i >> 1), 3, '#f4f4f0'); } finally { g.restore(); } }
    rr(g, 218, 139, 86, 3, day ? 'rgba(40,30,18,0.22)' : 'rgba(0,0,0,0.35)');
    roof(g, 232, 292, 98, 110, 12, K, R, 2);
    rr(g, 266, 112, 36, 28, K.wall); for (let i = 0; i < 10; i++) rr(g, 268 + R0(R() * 32), 114 + R0(R() * 22), 2, 1, sh(K.wall, -0.12));
    rr(g, 220, 112, 46, 28, sh(K.wall, -0.35));   // 棚子底下暗一點
    for (const px of [220, 264]) rr(g, px, 112, 3, 28, K.wood);
    // 土灶、鐵鍋與屋內煙道
    rr(g, 248, 112, 5, 16, sh(chm, -0.15));
    rr(g, 228, 126, 26, 14, K.clay); rr(g, 228, 126, 26, 2, sh(K.clay, 0.2)); rr(g, 228, 138, 26, 2, K.clayLo);
    rr(g, 234, 131, 7, 6, '#1a1210'); rr(g, 235, 134, 5, 3, day ? '#c8642a' : '#ff8a30');
    if (!day) { B.ditherGlow(g, 238, 134, 12, '#ff8a3a', 0.35); L.push({ x: 238, y: 134, c: '#ff9a48', r: 8 }); }
    rr(g, 233, 123, 14, 3, '#24242a'); rr(g, 235, 122, 10, 1, '#3a3a44');
    // 柴堆
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row >> 1); i++) {
      const x = 276 + i * 6 + (row % 2) * 3, y = 134 - row * 5;
      rr(g, x, y, 5, 5, day ? '#8a6038' : '#33241a'); rr(g, x + 1, y + 1, 3, 3, day ? '#d8b07a' : '#4e3a26'); rr(g, x + 2, y + 2, 1, 1, day ? '#a07848' : '#3a2a1c');
    }
    // 院子裡啄米的雞
    if (day) for (const [cx, cy, f] of [[204, 156, 1], [214, 160, -1]]) {
      rr(g, cx - 2, cy - 4, 5, 3, '#f0ece0'); rr(g, cx + (f > 0 ? 2 : -3), cy - 6, 2, 2, '#f0ece0'); rr(g, cx + (f > 0 ? 3 : -3), cy - 7, 1, 1, '#d83a2a');
      rr(g, cx + (f > 0 ? 4 : -4), cy - 5, 1, 1, '#e8a030'); rr(g, cx - 1, cy - 1, 1, 2, '#e8a030'); rr(g, cx + 1, cy - 1, 1, 2, '#e8a030');
    }
    return { L, fx: [] };
  };

  // ============================================================
  //  二、亂葬崗：長滿野草的荒坡，一座座土丘和歪斜的木牌，正中間是塌了半邊的小墳
  // ============================================================
  const grave = (g, R, day) => {
    const B = P(), L = [];
    sky(g, R, day, true);
    B.peaks(g, R, 98, 30, day ? '#8a8a7a' : '#1a1c2a', day
      ? { lit: '#a4a290', dark: '#6a6a5c', mist: '#e0dccc', mistH: 12, mistA: 0.45, count: 5 }
      : { lit: '#262838', dark: '#0e0f18', mist: '#3a4050', mistH: 10, mistA: 0.3, count: 5 });
    // 起伏的荒坡
    const sl = day ? '#7e7a4a' : '#22261e', slHi = day ? '#9a965e' : '#2c3226', slLo = sh(sl, -0.16);
    const top = (x) => 104 + Math.sin(x / 47) * 4 + Math.sin(x / 19 + 1) * 2;
    for (let x = 0; x < 320; x++) { const t0 = R0(top(x)); rr(g, x, t0, 1, 2, slHi); rr(g, x, t0 + 2, 1, 134 - t0, sl); }
    for (let i = 0; i < 170; i++) { const x = R0(R() * 320), y = R0(top(x) + 3 + R() * (128 - top(x))); rr(g, x, y, 1 + (R() < 0.3 ? 1 : 0), 1, R() < 0.5 ? slHi : slLo); }
    B.ground(g, 132, day ? '#7a7048' : '#262620', day ? '#8a8052' : '#30302a', R, 170, 'earth');
    // 柔化荒坡與近景地面的水平交界線
    for (let x = 0; x < 320; x += 2) { const h = 1 + R0((Math.sin(x / 17) + 1) * 2); rr(g, x, 132 - h, 2, h + 1, day ? '#7e764a' : '#24261f'); }
    const mound = day ? '#6a5434' : '#1e1c18', mHi = day ? '#8e7450' : '#2e2c26', mLo = day ? '#4a3a22' : '#121010', grass = day ? '#5e7232' : '#1c2418', grassHi = day ? '#7c9040' : '#26301e';
    const wood = day ? '#6a5038' : '#2a221c', stone = day ? '#a29e92' : '#44444a', paper = day ? '#ece6d4' : '#4a4a4a';
    // 土丘：上緣亮、右邊和底下暗，頂上長草
    const hump = (x, y, w, h) => {
      for (let i = 0; i < h; i++) {
        const hw = R0(w / 2 * Math.sqrt(1 - Math.pow(1 - (i + 1) / h, 2))), yy = y - h + i + 1;
        rr(g, x - hw, yy, hw * 2, 1, i === 0 ? mHi : i < 3 ? sh(mound, 0.1) : mound);
        if (hw > 2) rr(g, x + hw - 2, yy, 2, 1, mLo);
      }
      rr(g, x - R0(w / 2) + 1, y + 1, w - 2, 1, mLo);
      for (let k = 0; k < w / 5; k++) { const gx = R0(x - w / 2 + 3 + k * 5 + R() * 2); rr(g, gx, y - h - 1 + R0(Math.abs(gx - x) / (w / 2) * h * 0.8), 1, 2, k % 2 ? grass : grassHi); }
    };
    const marker = (x, y, kind) => {
      if (kind === 0) { const lean = R() < 0.5 ? 1 : -1; for (let k = 0; k < 11; k++) rr(g, x + (k < 4 ? lean : 0), y - 13 + k, 2, 1, wood); rr(g, x - 2 + (lean > 0 ? 1 : -1), y - 13, 6, 4, wood); rr(g, x - 1 + (lean > 0 ? 1 : -1), y - 12, 4, 1, sh(wood, 0.25)); }   // 歪掉的木牌
      else { rr(g, x - 3, y - 12, 7, 11, stone); rr(g, x - 3, y - 12, 7, 1, sh(stone, 0.22)); rr(g, x + 3, y - 11, 1, 10, sh(stone, -0.3)); rr(g, x + 1, y - 13, 3, 3, slHi); rr(g, x - 1, y - 8, 2, 1, sh(stone, -0.35)); }   // 缺了一角的石碑
    };
    // 遠一點的一排土丘
    for (let i = 0; i < 8; i++) {
      const x = 16 + i * 40 + R0(R() * 12), y = R0(top(x)) + 12 + R0(R() * 8), w = 18 + R0(R() * 8);
      if (x > 124 && x < 204) continue;
      hump(x, y, w, 6);
      marker(x + R0((R() - 0.5) * 6), y - 4, R() < 0.6 ? 0 : 1);
    }
    // 近一點的土丘
    for (const [x, y, w, h, k] of [[36, 152, 38, 9, 0], [290, 156, 44, 10, 1], [98, 140, 28, 8, 1], [236, 142, 30, 8, 0]]) { hump(x, y, w, h); marker(x - 4, y - h + 3, k); }
    // 左邊的枯樹和烏鴉
    const tr = day ? '#4a3a2e' : '#16120e';
    for (let k = 0; k < 50; k++) rr(g, 22 + R0(Math.sin(k / 9) * 2), 146 - k, 4 - (k > 32 ? 1 : 0), 1, tr);
    for (const [x0, y0, dx, dy, n] of [[24, 110, 1, -1, 18], [24, 118, -1, -1, 14], [26, 100, 1, -1.4, 10], [20, 126, -1, -0.6, 12], [30, 122, 1, -0.4, 14]]) for (let k = 0; k < n; k++) rr(g, R0(x0 + dx * k), R0(y0 + dy * k * 0.8), 1 + (k < 4 ? 1 : 0), 1, tr);
    for (const [cx, cy] of [[40, 92], [8, 108], [42, 113]]) { rr(g, cx, cy, 4, 2, '#141214'); rr(g, cx + 3, cy - 1, 2, 2, '#141214'); rr(g, cx + 5, cy, 1, 1, '#6a5a3a'); rr(g, cx - 1, cy + 1, 2, 1, '#141214'); }
    // 正中間：塌了半邊的小墳、模糊的墓碑
    hump(166, 148, 60, 17);
    const raw = day ? '#a88a54' : '#383024';
    // 左側自然崩落的鬆軟黃土與滾落土塊（取代原本像木柵欄的直條）
    for (let dy = 0; dy < 11; dy++) {
      const x0 = 136 + R0(dy * 0.6), w = 18 - R0(dy * 0.9);
      rr(g, x0, 148 - dy, w, 1, dy % 3 === 0 ? sh(raw, 0.14) : dy % 2 ? raw : sh(raw, -0.14));
    }
    for (const [x, y, w] of [[132, 148, 4], [138, 149, 3], [129, 150, 3], [144, 149, 3]]) rr(g, x, y, w, 2, sh(raw, -0.12));
    rr(g, 158, 118, 15, 30, stone); rr(g, 158, 118, 15, 2, sh(stone, 0.25)); rr(g, 158, 118, 1, 30, sh(stone, 0.18)); rr(g, 172, 119, 1, 29, sh(stone, -0.3));
    rr(g, 159, 116, 13, 2, sh(stone, 0.12)); rr(g, 161, 115, 9, 1, sh(stone, 0.12));
    for (let y = 123; y < 144; y += 3) rr(g, 161 + (y % 2), y, 2 + (y % 3), 1, sh(stone, -0.32));   // 認不清的字
    for (let y = 125; y < 141; y += 3) rr(g, 167, y, 2, 1, sh(stone, -0.32));
    rr(g, 168, 121, 1, 11, sh(stone, -0.45)); rr(g, 169, 132, 1, 5, sh(stone, -0.45));   // 裂紋
    rr(g, 155, 147, 21, 2, sh(stone, -0.35));
    // 墳前的野花、地上的紙錢
    for (const [fx, fy, c] of [[150, 152, '#f4f0e0'], [180, 153, '#f0d040'], [186, 150, '#f4f0e0'], [146, 150, '#e8c8e8'], [192, 154, '#f0d040']]) { rr(g, fx, fy, 1, 3, grass); rr(g, fx - 1, fy - 1, 3, 1, day ? c : sh(c, -0.55)); }
    for (let i = 0; i < 16; i++) { const x = R0(R() * 320), y = 134 + R0(R() * 40); rr(g, x, y, 2, 1, paper); if (R() < 0.4) rr(g, x + 1, y - 1, 1, 1, paper); }
    // 前景的野草
    for (let i = 0; i < 90; i++) {
      const x = R0(R() * 320), y = 152 + R0(R() * 28), h = 3 + R0(R() * 7), lean = R() < 0.5 ? -1 : 1;
      if (x > 112 && x < 214 && y < 174) continue;
      for (let k = 0; k < h; k++) rr(g, x + (k > h / 2 ? lean : 0), y - k, 1, 1, k === h - 1 ? grassHi : grass);
    }
    if (!day) P().mistBand(g, 128, 160, '#5a6478', 0.22, false);
    else P().mistBand(g, 100, 126, '#e8e4d4', 0.25, false);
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
// ===== [v156place] 劇情演到客棧外面的其他地方：仙脈井、縣衙公堂、桃溪小船、三孔橋等十四張圖，加上借祕境背景的兩個地方 =====
// 用途：2026-12-19 使用者要求「所有劇情如果需要的背景，都請一並繪製」：原本走出店門、對著空大堂講完的劇情，改到那個地方演
// - Village141.paint 登記的新場景（有白天、夜裡兩張的照劇情時辰挑；地底和屋裡只有一張）：
//   xian_well 地窖石門後的仙脈井、yamen 縣衙公堂、ye_home 橋頭葉家的空院子、moyu_hut 山腳的舊屋、creek_boat 桃溪上的小船、
//   arch_bridge 鎮口的三孔橋、knoll 鎮外的小土坡、tianque 雲海天闕、qingya 山頂的青崖觀、shanmen 山門前的石階、
//   pawnshop 當舖、stele 溪邊的界碑、cottage 收鏢人家的院門、rock_road 山路上的亂石堆、glade 後山的林間空地（夜裡滿地螢火）
// - 祕境已經有的地方直接用祕境的背景（Explore.bgFor）：lava 熔岩深淵（q5，加畫刻著「地火」的石柱）、sword_cliff 劍心崖（j3）
// - v173：祕境裡的熔岩深淵（q5）播劇情對話時淡入這根「地火」石柱（Explore.deco.q5；戰鬥和平常走動是原本的背景）：還沒插回去時歪著、插釘那一段推正沉回去；石山上兩道熔岩會流動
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
    for (let y = y0, row = 0; y < 180; y += h, row++) {
      const off = (row % 2) * (w >> 1);
      for (let x = -off; x < 320; x += w) {
        const hash = ((x * 37 + y * 17) & 7);
        if (hash === 0 || hash === 5) rr(g, x + 1, y + 1, w - 2, h - 2, sh(c, hash === 0 ? 0.07 : -0.07));
        rr(g, x + 1, y + 1, w - 2, 1, sh(c, 0.14));   // 磚頂受光邊
        rr(g, x, y, 1, h, line);
        if (moss && hash === 2) rr(g, x + 1, y + h - 1, 3, 1, moss);
      }
      rr(g, 0, y, 320, 1, line);
    }
  };
  const weeds = (g, R, n, y0, y1, c, c2) => { for (let i = 0; i < n; i++) { const x = R0(R() * 320), y = y0 + R0(R() * (y1 - y0)), h = 2 + R0(R() * 4); for (let k = 0; k < h; k++) rr(g, x + (k > h / 2 ? 1 : 0), y - k, 1, 1, k === h - 1 ? c2 : c); } };

  // ---------- 一、地窖石門後的仙脈井 ----------
  const xianWell = (g, R) => {
    const B = P();
    B.masonryWall(g, R, 0, 134, '#4c4236', { bh: 10, bw: 24 });
    for (let y = 0; y < 30; y++) rr(g, 0, y, 320, 1, `rgba(8,6,4,${(0.72 - y * 0.023).toFixed(3)})`);
    // 左邊往上的石階，地窖的燈光從上面透下來
    B.ditherGlow(g, 16, 26, 44, '#f0b060', 0.32);
    for (let i = 0; i < 9; i++) { const y = 30 + i * 12, w = 18 + i * 8; rr(g, 0, y, w, 3, '#8a7c66'); rr(g, 0, y + 3, w, 9, '#5a4e40'); rr(g, w - 1, y, 1, 12, '#3a3228'); }
    // 右邊推開的石門，門洞裡看得到地窖的酒罈
    rr(g, 246, 58, 50, 76, '#120e0a');
    B.ditherGlow(g, 271, 112, 24, '#c08040', 0.28);
    for (const [x, h] of [[252, 16], [264, 20], [278, 14], [288, 18]]) { rr(g, x, 134 - h, 9, h, '#4a3020'); rr(g, x + 1, 134 - h, 7, 2, '#6a4830'); rr(g, x + 2, 132 - h, 5, 2, '#2a1a10'); }
    rr(g, 242, 54, 58, 4, '#6e6658'); rr(g, 242, 54, 4, 80, '#6e6658'); rr(g, 296, 54, 4, 80, '#6e6658');
    for (let y = 60; y < 134; y++) rr(g, 300 + R0((y - 60) * 0.12), y, 12, 1, y % 9 ? '#7a7264' : '#5e574c');   // 推到旁邊的門板
    // 牆上的石龕，裡面是油布包好的手札
    rr(g, 92, 78, 22, 20, '#1a1610'); rr(g, 92, 76, 22, 2, '#7a705e'); rr(g, 90, 98, 26, 3, '#7a705e');
    rr(g, 96, 90, 14, 6, '#7a5a30'); rr(g, 96, 90, 14, 1, '#9a7a44'); rr(g, 102, 89, 2, 8, '#4a3418');
    // 壁上的油燈
    rr(g, 198, 82, 6, 2, '#2a2420'); rr(g, 199, 78, 4, 4, '#8a6a3a'); rr(g, 200, 75, 2, 3, '#ffd070');
    B.ditherGlow(g, 201, 76, 30, '#ffb860', 0.38);
    floor(g, 134, '#4e463a', '#2a2620', 28, 9);
    // 青石井欄：水面離井口不到一尺，透出仙脈的光
    const cx = 160, top = 138, rx = 34, ry = 9, side = 14;
    B.ditherGlow(g, cx, top, 68, '#70e0d0', 0.26);
    // 井口上方緩緩上升的淡青仙氣薄霧
    g.save();
    try {
      g.globalAlpha = 0.12; g.fillStyle = '#a4fff0';
      for (let y = 76; y < top; y++) {
        const w = 18 + (top - y) * 0.25 + Math.sin(y * 0.15) * 3;
        rr(g, cx - w / 2, y, w, 1, '#a4fff0');
      }
    } finally { g.restore(); }
    ell(g, cx, top + side + 2, rx + 3, ry + 1, 'rgba(0,0,0,0.3)');   // 井座落地陰影
    for (let x = -rx; x <= rx; x++) {
      const b = R0(ry * Math.sqrt(1 - (x / rx) * (x / rx)));
      rr(g, cx + x, top, 1, side + b, x > rx * 0.55 ? '#4e5a5a' : x < -rx * 0.6 ? '#7a8686' : '#66726f');
    }
    for (let y = top + 5, k = 0; y < top + side + 6; y += 5, k++) for (let x = -rx + 4 + (k % 2) * 5; x < rx - 2; x += 11) rr(g, cx + x, y, 1, 4, '#3e4846');
    ell(g, cx, top, rx, ry, '#8e9a96');
    ell(g, cx, top, rx - 2, ry - 1, '#a2aeaa');
    ell(g, cx, top + 1, rx - 7, ry - 3, '#2e5a5a');
    ell(g, cx, top + 1, rx - 9, ry - 4, '#56c4bc');
    for (let i = 0; i < 9; i++) rr(g, cx - 18 + R0(R() * 34), top - 2 + R0(R() * 5), 3 + R0(R() * 4), 1, '#b4fff0');
    // 井沿濕潤青苔
    for (const [mx, my] of [[cx - 28, top + 4], [cx - 12, top + 12], [cx + 22, top + 6], [cx + 8, top + 14]]) rr(g, mx, my, 4, 2, '#3a624c');
    for (const x of [cx - 24, cx + 19]) { rr(g, x, top + 3, 5, 13, '#e8dcb4'); rr(g, x + 1, top + 6, 3, 3, '#b03028'); rr(g, x + 1, top + 11, 3, 1, '#6a5a40'); }   // 舊封條
    for (let i = 0; i < 20; i++) rr(g, cx - 44 + R0(R() * 88), 52 + R0(R() * 80), 1, 1, R() < 0.5 ? '#a0fff0' : '#fff0b0');   // 飄起來的光點
  };

  // ---------- 二、縣衙公堂 ----------
  const yamen = (g, R) => {
    const B = P();
    // 牆面畫滿到 y=126，徹底消除牆地之間的白縫
    B.ditherGrad(g, 0, 126, ['#3a1a14', '#4a221a', '#56281e', '#462016']);
    for (let x = 6; x < 320; x += 18) rr(g, x, 0, 1, 126, '#2a120c');
    // 公堂左右朱漆大柱（加鎏金柱箍、斗拱與漢白玉柱礎）與高掛宮燈
    for (const px of [12, 296]) {
      rr(g, px, 0, 12, 126, '#6e201a'); rr(g, px, 0, 2, 126, '#9e3a2e'); rr(g, px + 10, 0, 2, 126, '#3e100c');
      rr(g, px - 2, 14, 16, 3, '#d8b058'); rr(g, px - 2, 108, 16, 2, '#d8b058');
      rr(g, px - 3, 118, 18, 8, '#7a7670'); rr(g, px - 3, 118, 18, 2, '#a8a49c');
    }
    // 兩側深紅雕花護牆腰板與上樑
    rr(g, 24, 0, 272, 6, '#28100c'); rr(g, 24, 6, 272, 2, '#8a5a30');
    rr(g, 24, 104, 272, 22, '#32140e'); rr(g, 24, 104, 272, 1, '#7a4428');
    for (const lx of [70, 250]) {
      rr(g, lx, 6, 1, 16, '#2a1810');
      B.ditherGlow(g, lx, 26, 22, '#ffb860', 0.28);
      B.lantern(g, lx, 22, '#e0422e', true);
    }
    // 匾額（「明鏡高懸」四字各異）
    rr(g, 110, 3, 100, 19, '#1a1410');
    for (const [x, y, w, h] of [[110, 3, 100, 1], [110, 21, 100, 1], [110, 3, 1, 19], [209, 3, 1, 19]]) rr(g, x, y, w, h, '#d8b058');
    // 明
    rr(g, 120, 7, 4, 10, '#e8c060'); rr(g, 121, 9, 2, 3, '#1a1410'); rr(g, 121, 13, 2, 3, '#1a1410');
    rr(g, 126, 7, 5, 11, '#e8c060'); rr(g, 127, 9, 3, 2, '#1a1410'); rr(g, 127, 13, 3, 5, '#1a1410');
    // 鏡
    rr(g, 142, 7, 4, 11, '#e8c060'); rr(g, 141, 11, 6, 1, '#e8c060');
    rr(g, 148, 7, 6, 5, '#e8c060'); rr(g, 149, 9, 4, 2, '#1a1410'); rr(g, 148, 13, 6, 5, '#e8c060'); rr(g, 150, 14, 2, 4, '#1a1410');
    // 高
    rr(g, 169, 6, 2, 2, '#e8c060'); rr(g, 164, 8, 12, 1, '#e8c060'); rr(g, 166, 10, 8, 3, '#e8c060'); rr(g, 168, 11, 4, 1, '#1a1410');
    rr(g, 164, 14, 12, 4, '#e8c060'); rr(g, 166, 15, 8, 3, '#1a1410'); rr(g, 169, 15, 2, 2, '#e8c060');
    // 懸
    rr(g, 187, 7, 12, 6, '#e8c060'); rr(g, 189, 8, 3, 4, '#1a1410'); rr(g, 194, 8, 3, 4, '#1a1410');
    rr(g, 188, 14, 10, 4, '#e8c060'); rr(g, 190, 15, 6, 2, '#1a1410');
    // 屏風：海水朝日（裁切在框內，雲朵不再畫出木框外！）
    const sx = 96, sw = 128, sy = 28, sh2 = 68;
    rr(g, sx - 3, sy - 3, sw + 6, sh2 + 6, '#2a160e'); rr(g, sx - 3, sy - 3, sw + 6, 1, '#8a5a30');
    g.save();
    try {
      g.beginPath(); g.rect(sx, sy, sw, sh2); g.clip();
      for (let y = sy; y < sy + sh2; y++) rr(g, sx, y, sw, 1, mix('#f0e2bc', '#e0d0a8', (y - sy) / sh2));
      B.ditherGlow(g, 160, 50, 22, '#f09070', 0.3); BGX.disc(g, 160, 50, 10, '#cc2e26');
      B.cloud(g, 104, 36, 30, 6, '#ffffff', '#e4e8f0', '#b8c4d4'); B.cloud(g, 186, 42, 30, 6, '#ffffff', '#e4e8f0', '#b8c4d4');
      for (let y = sy + 40; y < sy + sh2; y++) for (let x = sx; x < sx + sw; x++) {
        const k = (x * 2 + y * 3 + R0(Math.sin(x / 6) * 4)) % 14;
        rr(g, x, y, 1, 1, k < 2 ? '#f4f4f0' : k < 8 ? '#2e5a8a' : '#4a7aa8');
      }
    } finally { g.restore(); }
    for (const x of [sx + 32, sx + 64, sx + 96]) rr(g, x, sy, 1, sh2, '#2a160e');
    // 高台、知縣、公案
    rr(g, 70, 110, 180, 14, '#5a3420'); rr(g, 70, 110, 180, 2, '#7a4a2c'); rr(g, 64, 122, 192, 4, '#4a2a18');
    rr(g, 152, 76, 16, 6, '#141218'); rr(g, 145, 79, 7, 2, '#141218'); rr(g, 168, 79, 7, 2, '#141218');
    rr(g, 155, 82, 10, 9, '#e8c098'); rr(g, 157, 85, 2, 1, '#2a1a14'); rr(g, 161, 85, 2, 1, '#2a1a14'); rr(g, 157, 88, 6, 3, '#3a2a24');
    rr(g, 148, 91, 24, 10, '#7a2228'); rr(g, 156, 92, 8, 6, '#c8a048');
    rr(g, 118, 96, 84, 4, '#6a3a22'); rr(g, 118, 96, 84, 1, '#8a5432');
    rr(g, 120, 100, 80, 12, '#b02a24'); rr(g, 120, 100, 80, 1, '#e0b048'); rr(g, 120, 110, 80, 1, '#e0b048');
    for (let x = 124; x < 198; x += 8) rr(g, x, 104, 4, 2, '#e0b048');
    rr(g, 124, 86, 6, 10, '#3a2a1a'); for (let i = 0; i < 4; i++) rr(g, 125 + i, 81 + (i % 2), 1, 6, '#e8d0a0');   // 籤筒
    rr(g, 186, 93, 9, 3, '#4a2a16'); rr(g, 186, 93, 9, 1, '#6a4024');   // 驚堂木
    rr(g, 174, 92, 7, 4, '#c8a048');   // 印盒
    // 「肅靜」「迴避」牌、水火棍
    for (const x of [24, 284]) { rr(g, x + 5, 70, 2, 66, '#3a2418'); rr(g, x, 56, 12, 24, '#b02a24'); rr(g, x, 56, 12, 1, '#e0b048'); for (const y of [60, 66, 72]) rr(g, x + 3, y, 6, 2, '#1a1410'); }
    for (const x0 of [46, 248]) { for (let i = 0; i < 4; i++) { const x = x0 + i * 7; rr(g, x, 82, 2, 28, '#b02a24'); rr(g, x, 110, 2, 24, '#1a1410'); rr(g, x, 82, 2, 1, '#e05040'); } rr(g, x0 - 4, 106, 32, 2, '#3a2418'); }
    floor(g, 126, '#5e5e5a', '#383834', 24, 8);
    rr(g, 64, 126, 192, 2, 'rgba(0,0,0,0.28)');
  };

  // ---------- 三、橋頭葉家的空院子 ----------
  const yeHome = (g, R, day) => {
    const B = P();
    sky(g, R, day);
    hills(g, R, day, 94, 20);
    B.water(g, R, 96, 112, day ? '#6a9ab8' : '#1a2a44');
    B.bridge(g, 6, 104, 86, day ? '#9a9484' : '#3a3a40');
    B.ground(g, 108, day ? '#9a8a66' : '#36302a', day ? '#a89874' : '#423a32', R, 170, 'earth');
    // 河岸青石堤邊與蘆葦（柔化橋頭與地面交界）
    rr(g, 0, 108, 100, 3, day ? '#7e786a' : '#2c2a28');
    for (let x = 2; x < 98; x += 6 + R0(R() * 6)) { const h = 4 + R0(R() * 6); rr(g, x, 109 - h, 1, h, day ? '#4e743c' : '#16241a'); }
    // 院牆（土牆，上面蓋一排瓦），左邊是院門
    const wall = day ? '#b8a07c' : '#4a4238', tile = day ? '#5a5c66' : '#22252e';
    rr(g, 98, 102, 222, 26, wall); rr(g, 98, 122, 222, 6, sh(wall, -0.18));
    rr(g, 96, 99, 224, 3, tile); for (let x = 98; x < 320; x += 4) rr(g, x, 102, 2, 1, sh(tile, -0.25));
    for (let i = 0; i < 20; i++) rr(g, 102 + R0(R() * 212), 104 + R0(R() * 16), 2 + R0(R() * 3), 1, sh(wall, -0.14));
    const gx = 112, path = day ? '#c0ae88' : '#4e463c';
    rr(g, gx, 98, 24, 30, day ? '#8aa0b0' : '#1c2434'); rr(g, gx, 110, 24, 18, path);   // 門洞外面：溪邊的路
    rr(g, gx - 4, 90, 4, 38, day ? '#6a5a48' : '#2e2820'); rr(g, gx + 24, 90, 4, 38, day ? '#6a5a48' : '#2e2820');
    K().roof(g, gx + 2, gx + 22, 86, 94, 6, TILE(day), R, 1);
    for (let y = 98; y < 126; y++) rr(g, gx + 28 + R0((y - 98) * 0.1), y, 7, 1, y % 6 ? (day ? '#7a5a3a' : '#2e2218') : (day ? '#5a4028' : '#1e160e'));   // 歪掉的一扇門
    // 院門進正屋的青石小徑
    for (let i = 0; i < 6; i++) { const sx = 120 + i * 18, sy = 132 + (i % 2) * 3; rr(g, sx, sy, 12, 4, day ? '#928c80' : '#3a3834'); rr(g, sx, sy, 12, 1, day ? '#b0aa9c' : '#4a4842'); }
    // 正屋：門窗都關著，加地面陰影
    const C = Object.assign(TILE(day), { wall: day ? '#cfc0a0' : '#46424a', wood: day ? '#5a3e26' : '#2a1e16' });
    rr(g, 190, 126, 122, 3, day ? 'rgba(40,30,18,0.22)' : 'rgba(0,0,0,0.35)');
    K().roof(g, 206, 296, 52, 74, 14, C, R, 8);
    rr(g, 192, 76, 118, 50, C.wall); rr(g, 192, 116, 118, 10, sh(C.wall, -0.14));
    rr(g, 238, 92, 26, 34, C.wood); rr(g, 250, 92, 2, 34, sh(C.wood, -0.3));
    rr(g, 240, 104, 22, 2, sh(C.wood, 0.2)); rr(g, 248, 106, 6, 4, day ? '#8a8a8a' : '#3a3a3a');   // 門上釘的木條和鎖
    for (const x of [204, 280]) { K().lattice(g, x, 88, 16, 14, C.wood, day ? '#c8bc9c' : '#3a3634'); rr(g, x + 4, 92, 5, 4, day ? '#6a5a48' : '#1a1612'); }   // 破了的窗紙
    for (let i = 0; i < 6; i++) rr(g, 196 + R0(R() * 110), 78 + R0(R() * 30), 4, 1, day ? 'rgba(255,255,255,0.35)' : 'rgba(200,200,220,0.2)');   // 蜘蛛網
    // 院子裡的精細老桃樹（多層點畫粉白花簇，告別圓球）、雜草、落葉與滿地桃花瓣
    ell(g, 174, 152, 14, 3, day ? 'rgba(40,30,18,0.2)' : 'rgba(0,0,0,0.3)');
    K().fineTree(g, R, 172, 152, 74, {
      trunk: day ? '#4e3024' : '#241612',
      leaf: day ? '#f094b4' : '#6e3a54',
      hi: day ? '#ffd4e4' : '#a05e7c',
      lo: day ? '#c26288' : '#442034',
      blossom: day,
    });
    weeds(g, R, 70, 132, 178, day ? '#6a8a3a' : '#22301e', day ? '#86a44a' : '#2a3a24');
    for (let i = 0; i < 24; i++) rr(g, R0(R() * 320), 132 + R0(R() * 46), 2, 1, day ? '#b08a4a' : '#3e3020');
    for (let i = 0; i < 20; i++) rr(g, 118 + R0(R() * 120), 144 + R0(R() * 32), 2, 1, day ? '#f8b4c8' : '#7a4860');
  };

  // ---------- 四、山腳的舊屋 ----------
  const moyuHut = (g, R, day) => {
    const B = P();
    sky(g, R, day, { moonX: 70 });
    B.peaks(g, R, 112, 66, day ? '#5a7a6a' : '#141c26', day ? { lit: '#7a9a84', dark: '#3e5a4c', mist: '#e0e8dc', mistH: 12, mistA: 0.35, count: 3 } : { lit: '#1e2836', dark: '#0a0e16', mist: '#2a3446', mistH: 8, mistA: 0.2, count: 3 });
    // 遠近分層的精細蒼松林（取代僵硬橫條樹）
    for (let i = 0; i < 12; i++) K().finePine(g, R, 8 + i * 28 + R0(R() * 10), 131 + R0(R() * 4), 38 + R0(R() * 20), day, (R() - 0.5) * 0.08);
    B.mistBand(g, 110, 132, day ? '#d4e2d4' : '#22303c', 0.24, 'bell');
    B.ground(g, 128, day ? '#6e7a4c' : '#22281e', day ? '#7e8a58' : '#2a3024', R, 180, 'earth');
    // 屋前踏出的小土徑與木屋石基陰影
    for (let y = 136; y < 180; y++) { const t = (y - 136) / 44; rr(g, 210 - t * 66, y, 22 + t * 18, 1, day ? '#928260' : '#322c24'); }
    rr(g, 180, 136, 84, 3, day ? 'rgba(20,24,14,0.28)' : 'rgba(0,0,0,0.4)');
    // 茅草屋頂（加厚實草束層次、壓頂竹條與不規則垂簷）
    const thatch = day ? '#b89a5a' : '#4a3e2a', logs = day ? '#7a5634' : '#2e2218';
    for (let y = 76; y < 102; y++) { const t = (y - 76) / 26, a = R0(202 - t * 30), b = R0(242 + t * 30); rr(g, a, y, b - a, 1, y % 3 ? thatch : sh(thatch, -0.16)); for (let x = a + (y % 4); x < b; x += 4) rr(g, x, y, 1, 1, (x + y) % 5 === 0 ? sh(thatch, 0.22) : sh(thatch, -0.22)); }
    rr(g, 200, 74, 44, 3, sh(thatch, -0.22)); rr(g, 200, 74, 44, 1, sh(thatch, 0.16));
    rr(g, 172, 101, 100, 2, sh(thatch, -0.3));
    for (let x = 174; x < 270; x += 3) rr(g, x, 103, 1, 1 + (x % 2), sh(thatch, -0.18));
    // 石砌牆基＋原木牆＋關著的門＋格子窗＋簷下掛的斗笠
    for (let y = 103; y < 134; y += 4) { rr(g, 184, y, 76, 4, logs); rr(g, 184, y + 3, 76, 1, sh(logs, -0.3)); rr(g, 182, y, 3, 4, sh(logs, 0.2)); rr(g, 259, y, 3, 4, sh(logs, 0.2)); }
    rr(g, 182, 134, 80, 3, day ? '#7a766e' : '#2e2c2a');
    rr(g, 214, 110, 16, 25, sh(logs, -0.25)); for (let x = 216; x < 230; x += 4) rr(g, x, 110, 1, 25, sh(logs, -0.45)); rr(g, 226, 122, 2, 2, '#9a8a6a');
    K().lattice(g, 240, 111, 13, 10, sh(logs, -0.35), day ? '#c8bea0' : '#2a241c');
    // 牆上掛著一頂舊斗笠
    for (let k = 0; k < 4; k++) rr(g, 198 - k * 2, 112 + k, 4 + k * 4, 1, day ? '#c4a464' : '#4a3e28');
    for (let i = 0; i < 4; i++) { rr(g, 264 + i * 4, 131, 4, 5, day ? '#8a6038' : '#322216'); rr(g, 265 + i * 4, 132, 2, 3, day ? '#d0a870' : '#4a3622'); }
    // 屋前石頭上的一罈酒、一包鹽、一雙棉鞋
    ell(g, 146, 152, 22, 4, day ? 'rgba(20,24,14,0.22)' : 'rgba(0,0,0,0.35)');
    B.rock(g, 146, 151, 42, 10, day ? '#8a857a' : '#3a3834');
    const jar = day ? '#6a4024' : '#2e1e12';
    rr(g, 130, 133, 9, 10, jar); rr(g, 131, 133, 7, 1, sh(jar, 0.25)); rr(g, 131, 130, 7, 3, day ? '#c03028' : '#5a1814'); rr(g, 133, 129, 3, 1, day ? '#e8dcb0' : '#5a5448');
    rr(g, 143, 138, 9, 5, day ? '#e8e4d8' : '#5a5854'); rr(g, 147, 137, 1, 6, day ? '#8a7a5a' : '#3a3428');
    for (const x of [155, 162]) { rr(g, x, 140, 6, 2, day ? '#2a2a30' : '#121216'); rr(g, x, 142, 6, 1, day ? '#f0ece0' : '#6a6864'); }
    weeds(g, R, 52, 140, 178, day ? '#5a6a3a' : '#1c241a', day ? '#7a8a4a' : '#26301e');
    B.frameRocks(g, day ? '#3a4236' : '#101412', day ? '#6a7462' : '#262e26');
  };

  // ---------- 五、桃溪上的小船（船停在溪中央，人站在船上） ----------
  const boat = (g, cx, wy, day) => {
    const wood = day ? '#7a5434' : '#3a281c', hi = sh(wood, 0.25), lo = sh(wood, -0.3), L = 74;
    for (let x = -L + 6; x <= L - 6; x++) rr(g, cx + x, wy + 3, 1, 3 + R0((1 - Math.abs(x / L)) * 5), day ? 'rgba(20,40,60,0.35)' : 'rgba(0,0,0,0.4)');   // 倒影
    for (let x = -L; x <= L; x++) {
      const t = x / L, rise = t > 0.7 ? Math.pow((t - 0.7) / 0.3, 2) * 12 : t < -0.75 ? Math.pow((-t - 0.75) / 0.25, 2) * 7 : 0;
      const top = R0(wy - 8 - rise), bot = R0(wy + 2 - Math.max(0, Math.abs(t) - 0.6) * 10);
      rr(g, cx + x, top, 1, bot - top, wood); rr(g, cx + x, top, 1, 1, hi); rr(g, cx + x, bot - 2, 1, 2, lo);
      rr(g, cx + x, top + 4, 1, 1, lo);
    }
    // 船身吃水線水波反光
    g.save(); g.globalAlpha = day ? 0.36 : 0.28;
    rr(g, cx - L + 16, wy + 2, L * 2 - 32, 1, day ? '#dceef8' : '#78a4cc');
    g.restore();
    // 烏篷
    const mat = day ? '#2e2e34' : '#121216';
    for (let x = cx - 64; x <= cx - 24; x++) {
      const t = (x - (cx - 44)) / 20, h = R0(16 * Math.sqrt(Math.max(0, 1 - t * t))) + 4;
      rr(g, x, wy - 8 - h, 1, h, (x - cx) % 4 ? mat : sh(mat, 0.15)); rr(g, x, wy - 8 - h, 1, 1, sh(mat, 0.35));
    }
    // 竹篙、漁網、船頭的兩盞燈（加上夜裡暖紅水波倒影）
    for (let k = 0; k < 56; k++) rr(g, cx - 72 + R0(k * 0.22), wy - 44 + k, 1, 1, day ? '#9a8a4a' : '#3e3820');
    for (let i = 0; i < 6; i++) rr(g, cx + 20 + i * 2, wy - 10 - (i % 2), 3, 2, day ? '#8a8270' : '#34322c');
    rr(g, cx + 60, wy - 40, 1, 32, day ? '#5a4028' : '#221810'); rr(g, cx + 54, wy - 40, 12, 1, day ? '#5a4028' : '#221810');
    for (const x of [cx + 55, cx + 64]) {
      rr(g, x - 2, wy - 39, 5, 7, '#d8402e'); rr(g, x - 1, wy - 38, 3, 5, day ? '#f07050' : '#ffb060');
      if (!day) {
        P().ditherGlow(g, x, wy - 36, 16, '#ffb060', 0.35);
        g.save(); g.globalAlpha = 0.32;
        for (let k = 0; k < 6; k++) rr(g, x - 2 + R0(Math.sin(k + x) * 2), wy + 4 + k * 2, 4, 1, k % 2 ? '#ff8858' : '#ffc870');
        g.restore();
      }
    }
  };
  const creekBoat = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 100, moonX: 214 });
    if (!day) B.milkyWay(g, R, 20, 0, 300, 70, 18, '#5a66b0', '#b8c0f0');
    hills(g, R, day, 92, 14, 5);
    for (const [x, h] of [[30, 46], [96, 40], [262, 48]]) B.willow(g, R, x, 100, h);
    // 對岸幾點微弱人家漁火
    if (!day) for (const hx of [54, 138, 174, 294]) rr(g, hx, 95, 2, 2, '#f0b860');
    B.water(g, R, 98, 180, day ? '#5a8cb0' : '#142440', null, day ? 270 : 214);
    if (!day) {
      B.mistBand(g, 92, 106, '#5a82a8', 0.22, 'bell');
      for (let i = 0; i < 8; i++) { const fx = 24 + R0(R() * 272), fy = 74 + R0(R() * 44); B.ditherGlow(g, fx, fy, 4, '#d8ff80', 0.32); rr(g, fx, fy, 1, 1, '#f4ffb0'); }
    }
    boat(g, 166, 160, day);
  };

  // ---------- 六、鎮口的三孔橋（傍晚） ----------
  const archBridge = (g, R, day) => {
    const B = P();
    sky(g, R, day, { dusk: true, h: 104, sunX: 70 });
    B.houses(g, R, 102, day ? '#5a4a5a' : '#141220', day ? '#f8c878' : '#f2b858');
    // 對岸石砌堤防與岸邊垂柳（房子不再直接從水裡長出來）
    rr(g, 0, 100, 320, 5, day ? '#786870' : '#262432');
    rr(g, 0, 100, 320, 1, day ? '#988890' : '#3a3848');
    for (const [wx, wh] of [[18, 30], [298, 32]]) B.willow(g, R, wx, 102, wh);
    B.water(g, R, 105, 180, day ? '#7a7aa0' : '#142440', null, day ? 70 : null);
    const st = day ? '#a8968a' : '#40404a', stLo = sh(st, -0.25), stHi = sh(st, 0.2), wy = 154, arch = day ? '#3a3448' : '#0c0e18';
    // 橋身和三個拱
    for (let y = 124; y < wy; y++) rr(g, 0, y, 320, 1, (y - 124) % 6 === 5 ? stLo : st);
    for (let y = 124, k = 0; y < wy; y += 6, k++) for (let x = (k % 2) * 8; x < 320; x += 16) rr(g, x, y, 1, 6, stLo);
    for (const [ax, r] of [[56, 26], [160, 32], [264, 26]]) {
      for (let y = wy - r; y < wy; y++) { const w = R0(Math.sqrt(r * r - (wy - y) * (wy - y))); rr(g, ax - w, y, w * 2, 1, arch); }
      for (let a = 0; a <= Math.PI; a += 0.04) rr(g, ax + R0(Math.cos(a) * (r + 1)), wy - R0(Math.sin(a) * (r + 1)), 2, 2, stHi);   // 拱石
      for (let y = wy; y < wy + r * 0.8; y += 2) { const w = R0(Math.sqrt(Math.max(0, r * r - (y - wy) * (y - wy)))); rr(g, ax - w, y, w * 2, 1, day ? 'rgba(40,30,60,0.28)' : 'rgba(0,0,0,0.3)'); }   // 水裡的倒影
    }
    // 橋面、欄杆、彎臂燈桿與燈籠水波倒影
    rr(g, 0, 118, 320, 6, stHi); rr(g, 0, 123, 320, 1, stLo);
    rr(g, 0, 106, 320, 2, st); rr(g, 0, 112, 320, 1, stLo);
    for (let x = 4; x < 320; x += 20) { rr(g, x, 102, 4, 16, st); rr(g, x, 102, 4, 1, stHi); rr(g, x + 3, 103, 1, 15, stLo); }
    for (const x of [44, 124, 204, 284]) {
      rr(g, x + 1, 88, 2, 16, '#2a2020'); rr(g, x + 2, 88, 6, 1, '#2a2020'); rr(g, x + 7, 89, 1, 3, '#2a2020');
      B.ditherGlow(g, x + 7, 96, 14, '#ff9848', 0.26);
      B.lantern(g, x + 7, 92, '#e0422e', true);
      g.save(); g.globalAlpha = 0.28;
      for (let k = 0; k < 5; k++) rr(g, x + 5 + R0(Math.sin(k + x) * 1.5), wy + 4 + k * 3, 5, 1, '#ffa058');
      g.restore();
    }
  };

  // ---------- 七、鎮外的小土坡（夜裡看銀河） ----------
  const knoll = (g, R, day) => {
    const B = P();
    if (day) sky(g, R, true, { h: 150 });
    else { B.ditherGrad(g, 0, 150, ['#04061a', '#0a1030', '#141e48', '#22305a']); B.milkyWay(g, R, 30, 0, 290, 130, 34); B.stars(g, R, 140, 140, '#d8e0ff', '#ffe8b8'); }
    hills(g, R, day, 144, 18, 5);
    B.ground(g, 146, day ? '#5a7a44' : '#121c18', day ? '#668a4e' : '#18221c', R, 80, 'earth');   // 遠一點的田野
    // 遠處山腳下小小一片錯落的桃溪村舍（不再被垂直硬切！）
    const vc = day ? '#7a7068' : '#101422', vr = day ? '#4a4650' : '#0a0c16';
    for (const [vx, vw, vh, lit] of [[8, 18, 12, 1], [28, 22, 15, 1], [54, 16, 11, 0], [72, 20, 13, 1], [94, 14, 10, 1]]) {
      rr(g, vx, 148 - vh, vw, vh, vc);
      for (let k = 0; k < 4; k++) rr(g, vx - 2 + k, 148 - vh - k, vw + 4 - k * 2, 1, vr);
      if (lit) { rr(g, vx + 4, 148 - vh + 4, 3, 2, day ? '#e8d8b0' : '#f4bc60'); if (vw > 18) rr(g, vx + 11, 148 - vh + 4, 3, 2, day ? '#e8d8b0' : '#f4bc60'); }
    }
    if (!day) B.ditherGlow(g, 52, 142, 34, '#f0a850', 0.14);
    // 右側土坡邊一棵精細老樹剪影（透出細密葉簇）
    K().fineTree(g, R, 290, 156, 68, {
      trunk: day ? '#4a3220' : '#0e0c10',
      leaf: day ? '#2e6238' : '#0c1816',
      hi: day ? '#48884a' : '#182e28',
      lo: day ? '#1c4026' : '#060c0c',
    });
    const gr = day ? '#6a8a4a' : '#1a2a22', grHi = sh(gr, 0.18);
    for (let x = 0; x < 320; x++) { const d = (x - 180) / 150, top = R0(140 + d * d * 16); rr(g, x, top, 1, 180 - top, gr); rr(g, x, top, 1, 1, grHi); }
    for (let i = 0; i < 80; i++) { const x = R0(R() * 320), d = (x - 180) / 150, y = R0(142 + d * d * 16 + R() * 30), h = 2 + R0(R() * 3); for (let k = 0; k < h; k++) rr(g, x, y - k, 1, 1, k === h - 1 ? grHi : sh(gr, -0.1)); }
    // 攤開的野餐毯與旁邊的小提籃、酒壺
    for (let i = 0; i < 6; i++) rr(g, 170, 141 + i, 34, 1, i % 2 ? '#a83a2a' : '#d8a040');
    rr(g, 170, 141, 34, 1, '#e8c060');
    rr(g, 208, 142, 8, 5, day ? '#a8844c' : '#4a3a24'); rr(g, 209, 140, 6, 2, day ? '#8a6838' : '#3a2c1a');   // 竹籃
    rr(g, 162, 142, 4, 5, day ? '#7a5234' : '#3a281a'); rr(g, 163, 141, 2, 1, '#c83a2a');   // 酒壺
    if (!day) for (let i = 0; i < 12; i++) { const fx = 40 + R0(R() * 240), fy = 114 + R0(R() * 54); B.ditherGlow(g, fx, fy, 4, '#d8ff80', 0.3); rr(g, fx, fy, 1, 1, '#f4ffb0'); }
  };

  // ---------- 八、雲海天闕 ----------
  const tianque = (g, R, day) => {
    const B = P();
    if (day) sky(g, R, true, { h: 126, pale: true, sunX: 74 });
    else { B.ditherGrad(g, 0, 126, ['#060a20', '#101a3c', '#1e2c54', '#34406a']); B.stars(g, R, 80, 90, '#e0e6ff', '#ffe8c0'); B.moon(g, 74, 30, 12, '#fbf6e2', '#f0e6c4', '#1c2440'); }
    B.cloudSea(g, R, 120, 32, day ? '#ffffff' : '#a8b4d8', day ? '#e4ecf4' : '#6a7aa8', day ? '#b8c8dc' : '#34406a');
    B.pavilion(g, 60, 114, day ? '#eceaf0' : '#8a90a8', day ? '#5a7098' : '#2a3450');
    B.pagoda(g, 136, 118, day ? '#8a8aa0' : '#2a2c44', '#ffd880');
    // 前一層輕柔雲海包住亭塔底座，不再像浮在空中的貼紙
    B.cloudSea(g, R, 126, 18, day ? '#ffffff' : '#96a4cc', day ? '#e8eef6' : '#5a6a98', day ? '#c2d0e2' : '#2e3c62');
    // 望更樓（右邊高高的重簷飛角鐘樓，帶金邊斗拱、雕花格扇與白玉須彌座）
    const wl = day ? '#e8e4ea' : '#7a8098', wlLo = sh(wl, -0.25), rf = day ? '#3e4c6a' : '#1a2034', red = day ? '#b8423a' : '#5a2a2a';
    rr(g, 248, 74, 52, 70, wl); rr(g, 294, 74, 6, 70, wlLo);
    // 底層朱漆雙柱、雕花格扇門與白玉台基
    rr(g, 254, 102, 4, 34, red); rr(g, 254, 102, 1, 34, sh(red, 0.28));
    rr(g, 290, 102, 4, 34, red); rr(g, 290, 102, 1, 34, sh(red, 0.28));
    rr(g, 266, 106, 16, 30, day ? '#4a2824' : '#1c1218'); rr(g, 266, 106, 16, 2, '#d8b058');
    rr(g, 273, 108, 2, 28, '#281410'); rr(g, 269, 118, 2, 2, '#e8c058'); rr(g, 277, 118, 2, 2, '#e8c058');
    // 中層重簷飛角與斗拱
    K().roof(g, 250, 298, 92, 99, 8, ROOF(rf), R, 0, true);
    rr(g, 248, 100, 52, 2, '#d8b058');
    rr(g, 260, 80, 28, 12, day ? '#2e2a38' : '#121422'); rr(g, 260, 80, 28, 1, '#d8b058');
    for (let x = 264; x < 286; x += 6) rr(g, x, 80, 2, 12, red);
    K().roof(g, 252, 296, 64, 74, 10, ROOF(rf), R, 0, true);
    rr(g, 256, 40, 36, 24, sh(wl, -0.06)); rr(g, 262, 44, 24, 18, day ? '#2a2a3a' : '#0e1020');
    const bell = day ? '#b88a3a' : '#6a5024';
    ell(g, 274, 52, 7, 6, bell); rr(g, 267, 52, 14, 6, bell); rr(g, 266, 57, 16, 1, sh(bell, 0.2)); rr(g, 273, 45, 2, 2, sh(bell, -0.3));   // 銅鐘
    if (!day) B.ditherGlow(g, 274, 52, 18, '#ffe0a0', 0.2);
    K().roof(g, 258, 290, 30, 40, 8, ROOF(rf), R, 0, true);
    // 白玉平台和雕花欄杆（加蓮花柱頭）
    const jade = day ? '#e8e8ec' : '#8a90a8';
    floor(g, 140, jade, sh(jade, -0.2), 32, 10);
    rr(g, 0, 128, 320, 2, jade); rr(g, 0, 136, 320, 2, sh(jade, -0.1)); rr(g, 0, 138, 320, 2, sh(jade, -0.3));
    for (let x = 6; x < 320; x += 24) {
      rr(g, x, 124, 5, 16, jade); rr(g, x + 1, 121, 3, 3, sh(jade, 0.14)); rr(g, x + 4, 125, 1, 15, sh(jade, -0.25));
    }
  };

  // ---------- 九、山頂的青崖觀（重陽登高） ----------
  const qingya = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 120, pale: true });
    hills(g, R, day, 120, 34, 5);
    B.cloudSea(g, R, 130, 20, day ? '#ffffff' : '#7a86a8', day ? '#eaeef4' : '#4a5678', day ? '#c4cedc' : '#2a3450');
    // 懸崖邊雕花白玉石護欄（加望柱頭）
    const rl = day ? '#c8c4bc' : '#4e4e58';
    rr(g, 0, 126, 200, 2, rl); rr(g, 0, 133, 200, 3, sh(rl, -0.2));
    for (let x = 8; x < 198; x += 20) { rr(g, x, 123, 4, 13, rl); rr(g, x + 1, 121, 2, 2, sh(rl, 0.22)); }
    // 道觀山門殿：重簷飛角黛瓦頂、金邊斗拱、朱紅門釘銅環、八角太極漏窗
    const wall = day ? '#b8443a' : '#4a2420';
    K().roof(g, 218, 294, 42, 56, 12, TILE(day), R, 0, true);
    rr(g, 214, 56, 84, 10, sh(wall, -0.1));
    K().roof(g, 204, 304, 62, 80, 14, TILE(day), R, 0, true);
    rr(g, 196, 82, 124, 54, wall); rr(g, 196, 82, 124, 3, sh(wall, -0.28)); rr(g, 196, 128, 124, 8, day ? '#8a8478' : '#34322e');
    // 紅牆紋理與左右八角太極漏窗
    for (let i = 0; i < 18; i++) rr(g, 200 + R0(R() * 116), 88 + R0(R() * 36), 3, 1, sh(wall, -0.14));
    for (const wx of [208, 290]) {
      rr(g, wx, 98, 14, 14, day ? '#dcd4c4' : '#4a4648'); rr(g, wx + 2, 100, 10, 10, day ? '#3a221c' : '#120a0a');
      rr(g, wx + 6, 100, 2, 10, day ? '#c8baa4' : '#3e3a3c'); rr(g, wx + 2, 104, 10, 2, day ? '#c8baa4' : '#3e3a3c');
    }
    rr(g, 236, 94, 40, 42, day ? '#2a1a14' : '#100a08'); B.ditherGlow(g, 256, 118, 14, '#ffd890', 0.25);
    // 門板兩側微開的朱紅大門（帶金門釘與銅環）
    for (const dx of [236, 268]) {
      rr(g, dx, 94, 8, 42, '#7a221c'); rr(g, dx + 2, 112, 2, 2, '#e8c058');
      for (let my = 98; my < 130; my += 6) rr(g, dx + 4, my, 1, 1, '#e8c058');
    }
    rr(g, 232, 94, 4, 42, '#621a14'); rr(g, 276, 94, 4, 42, '#621a14');
    rr(g, 240, 84, 32, 9, '#1a1410'); rr(g, 240, 84, 32, 1, '#d8b058'); for (let i = 0; i < 3; i++) rr(g, 244 + i * 9, 87, 6, 3, '#e8c060');
    for (const lx of [234, 278]) { B.lantern(g, lx, 98, '#e0422e', !day); if (!day) B.ditherGlow(g, lx, 100, 12, '#ffa850', 0.26); }
    // 懸崖邊的蒼勁探崖老松與山岩（改用精細蒼松）
    K().finePine(g, R, 34, 146, 82, day, 0.14);
    B.rock(g, 32, 146, 34, 11, day ? '#78766e' : '#2c2c30');
    // 精細青石板地（帶青苔）、香爐、菊花（加落地陰影）
    floor(g, 136, day ? '#9a948a' : '#3a3834', day ? '#6a665e' : '#262422', 26, 9, day ? '#5a7a42' : '#1e3022');
    const br = day ? '#5a4a30' : '#2a2418';
    ell(g, 132, 154, 16, 3, 'rgba(0,0,0,0.24)');
    rr(g, 120, 136, 24, 12, br); rr(g, 118, 134, 28, 3, sh(br, 0.2)); rr(g, 116, 138, 4, 4, br); rr(g, 144, 138, 4, 4, br);
    for (const x of [122, 140]) rr(g, x, 148, 3, 6, sh(br, -0.2));
    for (let i = 0; i < 3; i++) { rr(g, 128 + i * 4, 126, 1, 8, '#8a3a2a'); rr(g, 128 + i * 4, 125, 1, 1, '#ff9050'); }
    for (let k = 0; k < 26; k++) rr(g, 132 + R0(Math.sin(k / 3) * 3), 122 - k, 1, 1, day ? 'rgba(240,240,240,0.5)' : 'rgba(180,180,200,0.35)');
    for (const x of [178, 196]) {
      rr(g, x - 1, 152, 12, 2, 'rgba(0,0,0,0.2)');
      rr(g, x, 146, 10, 7, '#6a4a2a'); for (let i = 0; i < 6; i++) rr(g, x - 1 + R0(R() * 10), 139 + R0(R() * 6), 3, 2, day ? '#f0c030' : '#6a5a20'); rr(g, x + 2, 143, 6, 3, day ? '#4a7a3a' : '#1e2e1a');
    }
  };

  // ---------- 十、山門前的石階 ----------
  const shanmen = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 110 });
    B.peaks(g, R, 104, 50, day ? '#6a8a90' : '#161e2c', day ? { lit: '#8aa6aa', dark: '#4a6a72', mist: '#e8ece6', mistH: 14, mistA: 0.5, count: 4 } : { lit: '#222c3e', dark: '#0c1018', mist: '#2e3a4e', mistH: 10, mistA: 0.25, count: 4 });
    // 山門後方遠處若隱若現的仙門殿宇剪影
    B.pavilion(g, 160, 82, day ? '#b8c4c8' : '#2a3448', day ? '#6c8294' : '#161e2e');
    B.ground(g, 80, day ? '#5e7a52' : '#1a241e', day ? '#6e8a5e' : '#222c24', R, 120, 'earth');
    B.archway(g, 160, 82, 68, 42, day ? '#8a8478' : '#3a3a40', day ? '#3a4458' : '#1a1e2c');
    // 往上越來越窄的石階＋兩側石護欄與柱頭
    const st = day ? '#a8a298' : '#44444a';
    for (let y = 82; y < 150; y++) {
      const t = (y - 82) / 68, half = R0(16 + t * 34), c = (y - 82) % R0(3 + t * 4) === 0 ? sh(st, -0.3) : st;
      rr(g, 160 - half, y, half * 2, 1, c);
      rr(g, 160 - half - 3, y - 4, 3, 5, sh(st, 0.12)); rr(g, 160 + half, y - 4, 3, 5, sh(st, -0.18));
      if ((y - 82) % 16 === 0) { rr(g, 160 - half - 4, y - 7, 5, 3, sh(st, 0.22)); rr(g, 160 + half - 1, y - 7, 5, 3, sh(st, 0.12)); }
    }
    // 兩側精細蒼松林（取代僵硬橫條樹）
    for (let i = 0; i < 5; i++) {
      K().finePine(g, R, 86 - i * 19, 144 - i * 5, 42 + R0(R() * 16), day, -0.04);
      K().finePine(g, R, 234 + i * 19, 144 - i * 5, 42 + R0(R() * 16), day, 0.04);
    }
    floor(g, 150, day ? '#9a948a' : '#3a3834', day ? '#6a665e' : '#262422', 32, 10, day ? '#5a7a42' : '#1e3022');
    // 階梯口兩側石燈籠
    for (const lx of [100, 220]) {
      B.stoneLantern(g, lx, 152, day ? '#9e9a92' : '#4a4a50');
      if (!day) B.ditherGlow(g, lx, 138, 12, '#ffd080', 0.34);
    }
    B.mistBand(g, 96, 130, day ? '#f0f2ee' : '#3a4658', 0.28, false);
  };

  // ---------- 十一、當舖 ----------
  const pawnshop = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 150, ['#4a3828', '#5a4630', '#6a5238', '#5a4630']);
    for (let x = 0; x < 320; x += 40) rr(g, x, 0, 3, 150, '#2a1e14');
    // 架子上包好的東西
    const CL = ['#8a5a3a', '#4a5a7a', '#7a3a3a', '#6a6a4a', '#9a8a6a'];
    for (let r = 0; r < 3; r++) { const y = 20 + r * 22; rr(g, 50, y + 16, 250, 2, '#2a1e14'); for (let x = 54; x < 290; x += 12 + R0(R() * 6)) { const c = CL[Math.floor(R() * CL.length)], h = 8 + R0(R() * 7); rr(g, x, y + 16 - h, 10, h, c); rr(g, x, y + 16 - h, 10, 1, sh(c, 0.25)); rr(g, x + 4, y + 16 - h, 2, h, sh(c, -0.2)); } }
    // 高高的櫃檯和柵欄，中間的小窗口
    rr(g, 40, 90, 270, 4, '#6a4428'); rr(g, 40, 90, 270, 1, '#8a5a36');
    rr(g, 40, 94, 270, 56, '#3a2418'); for (let x = 46; x < 306; x += 30) { rr(g, x, 100, 24, 44, '#442a1c'); rr(g, x, 100, 24, 1, '#5a3a26'); }
    for (let x = 42; x < 308; x += 5) if (x < 150 || x > 186) rr(g, x, 54, 2, 36, '#2a1a10');
    rr(g, 40, 52, 270, 3, '#5a3a22');
    // 窗口裡的夥計、帳簿、算盤與暖黃油燈
    B.ditherGlow(g, 168, 78, 28, '#ffb860', 0.24);
    rr(g, 160, 70, 10, 9, '#e8c098'); rr(g, 159, 67, 12, 4, '#2a2420'); rr(g, 162, 73, 1, 1, '#2a1a14'); rr(g, 166, 73, 1, 1, '#2a1a14');
    rr(g, 156, 79, 18, 11, '#4a5a6a'); rr(g, 162, 79, 6, 2, '#e8e0d0');
    rr(g, 150, 86, 8, 4, '#d8ceb0'); rr(g, 174, 86, 10, 4, '#5a3a20'); rr(g, 175, 87, 8, 1, '#d8b060');   // 帳簿與算盤
    rr(g, 192, 85, 5, 5, '#6a5230'); rr(g, 194, 82, 2, 3, '#ffd470'); B.ditherGlow(g, 195, 83, 16, '#ffb858', 0.34);
    // 左邊牆上的「當」字招牌（加木框與吊燈）
    rr(g, 9, 23, 24, 42, '#4a2818');
    rr(g, 10, 24, 22, 40, '#a02a22'); rr(g, 12, 26, 18, 36, '#e8dcc0');
    for (const [x, y, w, h] of [[16, 28, 2, 3], [20, 27, 2, 4], [24, 28, 2, 3], [14, 32, 14, 2], [14, 32, 2, 4], [26, 32, 2, 4], [17, 36, 8, 1], [17, 36, 1, 5], [24, 36, 1, 5], [17, 40, 8, 1],
      [15, 43, 12, 2], [15, 43, 2, 15], [25, 43, 2, 15], [15, 56, 12, 2], [20, 43, 2, 15], [15, 49, 12, 2]]) rr(g, x, y, w, h, '#1a1410');
    rr(g, 20, 18, 2, 6, '#3a2418');
    floor(g, 150, '#6a5038', '#4a3424', 40, 10);
    rr(g, 40, 150, 270, 3, 'rgba(0,0,0,0.3)');
  };

  // ---------- 十二、溪邊的界碑 ----------
  const stele = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 110, pale: true });
    hills(g, R, day, 100, 18, 5);
    for (const [x, h] of [[24, 44], [86, 36], [276, 46]]) B.willow(g, R, x, 108, h);
    B.water(g, R, 106, 132, day ? '#6a9ab8' : '#16264a');
    B.ground(g, 132, day ? '#8a9a6a' : '#26302a', day ? '#9aaa76' : '#2e3830', R, 160, 'earth');
    // 溪岸礫石與蘆葦叢（柔化水岸交界）
    for (let x = 2; x < 318; x += 12 + R0(R() * 14)) {
      rr(g, x, 131, 4 + R0(R() * 5), 2, day ? '#8a887e' : '#323634');
      if (x < 120 || x > 210) for (let k = 0; k < 3; k++) rr(g, x + k * 2, 126 - R0(R() * 6), 1, 7 + R0(R() * 4), day ? '#4e743c' : '#16261a');
    }
    weeds(g, R, 50, 136, 178, day ? '#5e7a3e' : '#1c2a1e', day ? '#7a9a4a' : '#26341e');
    // 界碑：古樸圓首碑額、雙層石座、裂紋苔蘚與地面陰影
    const s = day ? '#a8a49a' : '#4a4a50', sLo = sh(s, -0.28), sHi = sh(s, 0.2);
    ell(g, 164, 154, 28, 4, day ? 'rgba(20,30,18,0.22)' : 'rgba(0,0,0,0.35)');
    rr(g, 138, 149, 50, 5, sLo); rr(g, 142, 145, 42, 4, s); rr(g, 142, 145, 42, 1, sHi);
    rr(g, 150, 74, 20, 72, s); rr(g, 170, 76, 8, 70, sLo); rr(g, 150, 74, 1, 72, sHi);
    // 圓首螭龍碑額
    ell(g, 164, 70, 16, 7, sh(s, 0.08)); rr(g, 148, 70, 32, 5, sh(s, 0.08)); rr(g, 174, 68, 6, 7, sLo);
    rr(g, 155, 67, 10, 4, sHi); rr(g, 157, 68, 6, 2, sLo);
    for (let x = 153; x < 168; x += 4) for (let y = 78; y < 142; y += 3) if ((x * 7 + y) % 5) rr(g, x, y, 2, 1, sh(s, -0.35));
    for (let y = 80; y < 140; y += 3) if (y % 2) rr(g, 172, y, 4, 1, sh(sLo, -0.25));
    for (let i = 0; i < 10; i++) rr(g, 148 + R0(R() * 32), 66 + R0(R() * 82), 2 + R0(R() * 2), 1, day ? '#5a7e4a' : '#223422');   // 青苔
  };

  // ---------- 十三、收鏢人家的院門 ----------
  const cottage = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 128 });
    hills(g, R, day, 100, 24, 4);
    // 補滿遠坡地平線到 y=128，徹底消除院牆左右兩側的純白縫隙！
    rr(g, 0, 100, 320, 28, day ? '#789262' : '#18221e');
    // 院牆後露出正屋的青瓦屋頂與一縷炊煙，右側為精細老樹
    K().roof(g, 66, 134, 74, 92, 10, TILE(day), R, 2);
    if (day) { g.save(); g.globalAlpha = 0.42; for (let i = 0; i < 5; i++) rr(g, 114 - i, 68 - i * 4, 3 + (i >> 1), 3, '#f4f4f0'); g.restore(); }
    K().fineTree(g, R, 266, 132, 78, {
      trunk: day ? '#4a3020' : '#221810',
      leaf: day ? '#2e6a3a' : '#122a20',
      hi: day ? '#4e944e' : '#1e3e2c',
      lo: day ? '#1c4428' : '#0a1814',
    });
    B.ground(g, 126, day ? '#a08a64' : '#36302a', day ? '#b09a74' : '#423a32', R, 160, 'earth');
    // 院門延伸出來的小路
    for (let y = 128; y < 180; y++) { const t = (y - 128) / 52, hw = R0(18 + t * 24); rr(g, 160 - hw, y, hw * 2, 1, day ? '#b6a078' : '#463e34'); }
    const wall = day ? '#e0d8c4' : '#4c4a52', brick = day ? '#8a6a52' : '#3a2e2a', wood = day ? '#6a4428' : '#2a1c12';
    rr(g, 38, 127, 244, 3, day ? 'rgba(40,30,18,0.22)' : 'rgba(0,0,0,0.35)');
    rr(g, 40, 98, 240, 30, wall); rr(g, 40, 121, 240, 7, day ? '#8e887e' : '#343234');   // 青磚勒腳
    for (let x = 44; x < 276; x += 12) rr(g, x, 121, 1, 7, day ? '#6a665e' : '#222024');
    // 牆頭滴水瓦與左右雕花漏窗
    rr(g, 38, 95, 244, 3, TILE(day).tile); for (let x = 40; x < 280; x += 4) rr(g, x, 98, 2, 1, TILE(day).lo);
    for (const wx of [92, 206]) {
      rr(g, wx, 105, 14, 10, sh(wall, -0.22)); rr(g, wx + 2, 107, 10, 6, day ? '#6e7c6a' : '#1a201e');
      rr(g, wx + 6, 107, 2, 6, sh(wall, -0.22)); rr(g, wx + 2, 109, 10, 2, sh(wall, -0.22));
    }
    rr(g, 136, 84, 6, 44, brick); rr(g, 178, 84, 6, 44, brick);
    K().roof(g, 132, 188, 76, 86, 10, TILE(day), R, 2);
    rr(g, 142, 90, 36, 38, day ? '#3a2a20' : '#120c08');
    rr(g, 142, 108, 36, 20, day ? '#b8a27e' : '#3a342c');   // 門裡的院子
    rr(g, 142, 90, 6, 38, wood); rr(g, 172, 90, 6, 38, wood); rr(g, 147, 90, 1, 38, sh(wood, -0.3));
    for (const x of [144, 174]) rr(g, x, 104, 2, 2, '#c8a048');
    rr(g, 138, 127, 44, 4, day ? '#928c80' : '#3e3c38');   // 石門檻階
    rr(g, 152, 80, 16, 4, '#b02a24');   // 門楣上的紅紙
    // 門旁掛的燈籠（夜裡點亮）
    for (const lx of [132, 188]) { B.lantern(g, lx, 90, '#e0422e', !day); if (!day) B.ditherGlow(g, lx, 92, 12, '#ffa850', 0.28); }
    // 掛在牆上曬的立體玉米串
    for (const x of [62, 236]) {
      rr(g, x - 1, 104, 14, 1, '#5a3a1e');
      for (let k = 0; k < 4; k++) {
        const cx = x + k * 3;
        rr(g, cx, 105, 2, 10 + (k % 2), day ? '#e0a834' : '#5e401a');
        rr(g, cx, 106, 1, 8, day ? '#f4cc58' : '#7a5624');
        rr(g, cx, 104, 2, 2, day ? '#7a8a44' : '#2a341c');
      }
    }
    weeds(g, R, 46, 132, 178, day ? '#5e7a3c' : '#1c2a1e', day ? '#7a9a48' : '#263420');
  };

  // ---------- 十四、山路上的亂石堆 ----------
  const rockRoad = (g, R, day) => {
    const B = P();
    B.ditherGrad(g, 0, 110, day ? ['#7a8088', '#8a9096', '#a0a4a6', '#b4b4ae'] : ['#10141c', '#181e28', '#222a34', '#2c3440']);
    B.peaks(g, R, 110, 40, day ? '#6a7478' : '#181e26', day ? { lit: '#808a8c', dark: '#4e585c', mist: '#c8ccc8', mistH: 16, mistA: 0.5, count: 4 } : { lit: '#222a34', dark: '#0c1016', mist: '#2a323e', mistH: 10, mistA: 0.3, count: 4 });
    rr(g, 0, 110, 320, 22, day ? '#626a6c' : '#161c22');
    // 左邊的山壁（裂紋嚴格限制在山壁輪廓裡，不再浮到空中！）
    const cl = day ? '#6e665a' : '#26241e';
    const cliffTop = (x) => R0(20 + x * 0.9 + Math.sin(x / 7) * 4);
    for (let x = 0; x < 120; x++) { const top = cliffTop(x); rr(g, x, top, 1, 140 - top, x % 9 ? cl : sh(cl, -0.2)); rr(g, x, top, 1, 1, sh(cl, 0.22)); }
    for (let i = 0; i < 28; i++) {
      const rx = R0(R() * 102), top = cliffTop(rx);
      if (top < 128) { const ry = top + 5 + R0(R() * (132 - top)); rr(g, rx, ry, 4 + R0(R() * 6), 1, sh(cl, -0.25)); }
    }
    B.ground(g, 132, day ? '#6a5a44' : '#262018', day ? '#7a6a50' : '#2e281e', R, 170, 'earth');
    // 亂石堆和底下的鏢箱（加落地陰影與散落碎石）
    const rk = day ? '#7a746a' : '#34322e';
    ell(g, 102, 152, 54, 5, day ? 'rgba(20,16,10,0.25)' : 'rgba(0,0,0,0.4)');
    rr(g, 100, 134, 24, 12, '#5a1e1a'); rr(g, 100, 134, 24, 2, '#7a2a24'); rr(g, 100, 140, 24, 1, '#1a1410');
    for (const x of [100, 121]) rr(g, x, 134, 3, 12, '#b08a3a');
    rr(g, 106, 138, 8, 5, '#d8ccb0'); rr(g, 108, 139, 4, 3, '#8a7a6a');   // 泡糊了的封條
    for (const [x, y, w, h] of [[70, 146, 34, 18], [92, 138, 22, 12], [132, 148, 30, 14], [56, 150, 22, 10], [120, 134, 16, 10], [80, 128, 18, 10]]) B.rock(g, x, y, w, h, rk);
    for (let i = 0; i < 12; i++) rr(g, 44 + R0(R() * 130), 146 + R0(R() * 16), 2 + R0(R() * 3), 2, sh(rk, R() < 0.5 ? 0.1 : -0.15));
    // 倒在地上的鏢旗
    for (let k = 0; k < 30; k++) rr(g, 150 + k, 152 - R0(k * 0.3), 1, 1, '#5a4028');
    for (let k = 0; k < 10; k++) rr(g, 178 + k, 143 + R0(k * 0.4), 1, 10 - k, '#d8b030');
    rr(g, 178, 143, 10, 1, '#b02a24');
    // 雨後的水窪（不規則橢圓＋水面倒影反光）
    for (const [x, y, rx, ry] of [[212, 160, 16, 3], [258, 150, 11, 2], [48, 168, 13, 2]]) {
      ell(g, x, y, rx, ry, day ? '#8c969c' : '#303a46');
      ell(g, x - 2, y, Math.max(3, rx - 5), Math.max(1, ry - 1), day ? '#bcc4c8' : '#4a5664');
    }
    weeds(g, R, 34, 134, 178, day ? '#58683a' : '#1a2418', day ? '#708248' : '#243020');
  };

  // ---------- 十五、後山的林間空地（滿地螢火） ----------
  const glade = (g, R, day) => {
    const B = P();
    sky(g, R, day, { h: 120, moonX: 90 });
    rr(g, 0, 112, 320, 24, day ? '#2a4a38' : '#0a1612');   // 樹林深處（樹後面不露出天色）
    // 中遠景精細蒼松林（徹底取代原本僵硬的橫條三角形松樹！）
    for (let i = 0; i < 14; i++) K().finePine(g, R, R0(i * 24 + R() * 8), 130 + R0(R() * 8), 44 + R0(R() * 26), day, (R() - 0.5) * 0.06);
    B.mistBand(g, 112, 136, day ? '#d8e8dc' : '#3e5e56', day ? 0.2 : 0.26, 'bell');
    B.ground(g, 132, day ? '#5e7a44' : '#14201a', day ? '#6e8a50' : '#1a2820', R, 160, 'earth');
    if (!day) B.ditherGlow(g, 154, 152, 52, '#78a890', 0.16);   // 林間空地中央淡淡月光
    // 青苔石塊與林間野花
    for (const [rx, ry, rw] of [[78, 146, 16], [238, 148, 18]]) { B.rock(g, rx, ry, rw, 7, day ? '#787e74' : '#24302a'); rr(g, rx - 4, ry - 5, 6, 2, day ? '#5a8a44' : '#264632'); }
    weeds(g, R, 110, 136, 180, day ? '#4e6a36' : '#16261c', day ? '#6a8a46' : '#22362a');
    for (let i = 0; i < 14; i++) { const fx = 60 + R0(R() * 200), fy = 138 + R0(R() * 38); rr(g, fx, fy, 2, 1, day ? '#f4f0d0' : '#8aa8a0'); }
    // 前景兩側高大精細蒼松框景
    for (const [x, t] of [[8, 0.05], [38, 0.02], [282, -0.02], [310, -0.05]]) K().finePine(g, R, x, 182, 92, day, t);
    if (!day) for (let i = 0; i < 52; i++) { const x = R0(20 + R() * 280), y = R0(92 + R() * 82); B.ditherGlow(g, x, y, 4, '#d8ff80', 0.36); rr(g, x, y, 1, 1, '#f4ffb0'); }   // 螢火
  };

  // ---------- 借祕境的背景 ----------
  const dungeon = (key, more) => (g, R) => { try { g.drawImage(Explore.bgFor(key).c, 0, 0); if (more) more(g, R); } catch (e) { Dbg.err(e, 'v156place'); } };
  // 熔岩深淵裡刻著「地火」的石柱（鎮脈釘）
  // v173b（2026-12-21 作者：「把文字寫得更仙俠風一點，設計更帥氣一點」）：重畫成一根黑曜石的釘子。
  //   由上到下：火焰形的釘尖和一顆火珠、兩角上翹的釘帽、銅箍（兩邊垂著鎖鏈和符牌）、鑲金邊的碑心刻粗筆的「地火」（金字紅邊）、
  //   銅箍、一道往下寫的符籙、銅箍、兩層蓮座、地上一圈發光的陣紋。
  //   Explore.deco.q5 會把 y 46～149 當柱身、150～161 當底座分開畫，改高度時那邊要跟著改
  const firePillar = (g) => {
    const B = P(), cx = 241;
    const st = '#3a3038', hi = '#5e505a', lo = '#211a22', br = '#b88a3a', brH = '#f2cc66', brL = '#6a4a1c';
    const row = (y, w, c) => rr(g, cx - (w >> 1), y, w, 1, c);
    // 地上的陣紋（底座後面那半圈先畫）
    for (let a = 0; a < 40; a++) { const th = a / 40 * Math.PI * 2, x = cx + R0(Math.cos(th) * 28), y = 157 + R0(Math.sin(th) * 4); rr(g, x, y, 1, 1, a % 4 === 3 ? '#7a2a10' : '#ff8a30'); }
    // 柱身：三個面（左亮、中、右暗），下半段略收
    for (let y = 62; y < 150; y++) {
      const w = y < 112 ? 26 : 24, x = cx - (w >> 1);
      rr(g, x, y, w, 1, st); rr(g, x, y, 4, 1, hi); rr(g, x + w - 5, y, 5, 1, lo); rr(g, x + 4, y, 1, 1, sh(hi, -0.2));
    }
    for (const [x, y, h] of [[232, 118, 6], [250, 126, 9], [235, 134, 4], [229, 70, 5], [251, 88, 7]]) rr(g, x, y, 1, h, lo);   // 石紋
    // 釘尖：火焰形，中間一顆火珠
    [1, 1, 2, 2, 4, 4, 6, 6, 8].forEach((w, k) => row(46 + k, w, k < 3 ? brH : br));
    rr(g, cx - 1, 49, 1, 5, brH); rr(g, cx + 2, 52, 1, 3, brL);
    B.ditherGlow(g, cx, 52, 7, '#ffb050', 0.5); rr(g, cx - 1, 51, 2, 3, '#fff0a0'); rr(g, cx - 2, 52, 4, 1, '#ffd060');
    // 釘帽：兩角上翹
    row(55, 30, hi); row(56, 34, st); row(57, 34, lo);
    rr(g, cx - 18, 54, 2, 2, hi); rr(g, cx - 19, 53, 1, 1, hi); rr(g, cx + 16, 54, 2, 2, st); rr(g, cx + 18, 53, 1, 1, st);
    // 銅箍（帶鉚釘）
    const band = (y, w) => { row(y, w, brH); row(y + 1, w, br); row(y + 2, w, br); row(y + 3, w, brL); for (let x = cx - (w >> 1) + 2; x < cx + (w >> 1) - 1; x += 5) rr(g, x, y + 1, 1, 1, '#fff0b0'); };
    band(58, 28); band(102, 28); band(143, 26);
    // 兩邊垂下來的鎖鏈和符牌
    for (const [x, n] of [[225, 14], [256, 18]]) {
      for (let k = 0; k < n; k++) rr(g, x + (k % 2), 62 + k, 1, 1, k % 2 ? brL : br);
      const y = 62 + n; rr(g, x - 1, y, 3, 6, '#c8a040'); rr(g, x - 1, y, 3, 1, brH); rr(g, x, y + 2, 1, 2, '#c02818');
    }
    // 碑心：鑲金邊，裡面發著火光
    rr(g, 231, 63, 20, 38, br); rr(g, 232, 64, 18, 36, '#1c1214');
    B.ditherGlow(g, cx, 82, 22, '#ff8030', 0.42);
    rr(g, 231, 63, 1, 1, brH); rr(g, 250, 63, 1, 1, brH); rr(g, 231, 100, 1, 1, brL); rr(g, 250, 100, 1, 1, brL);
    // 「地火」：粗筆、筆尾帶鋒，先描一圈暗紅，再填金，筆畫上緣提亮
    const DI = ['...#......#....', '...#...#..#....', '...#...#..#..#.', '...#...#######.', '.#####.#..#..#.', '...#...#..#..#.', '...#...#..#.##.', '...#...#..#....', '...#...#..#....', '...#.#.#......#', '...##..#......#', '..##...#......#', '.##....########', '#..............'];
    const HUO = ['.......#.......', '.......##......', '..#....##....#.', '..##...##...##.', '...##..##..##..', '...#...##...#..', '.......##......', '......####.....', '......#..#.....', '.....##..##....', '....##....##...', '...##......##..', '..##........##.', '.##..........##', '##............#'];
    const glyph = (rows, x0, y0) => {
      const on = (i, j) => rows[j] && rows[j][i] === '#';
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) rr(g, x0 + i, y0 + j, 1, 1, '#8a2008'); });
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (on(i, j)) rr(g, x0 + i, y0 + j, 1, 1, on(i, j - 1) ? '#ffc050' : '#fff0a8'); });
    };
    glyph(DI, 234, 66); glyph(HUO, 234, 83);
    // 下半段的符籙：一道往下寫的符
    const fu = '#e0641c', fuH = '#ffa040';
    rr(g, cx, 108, 1, 33, fu);
    rr(g, cx - 4, 110, 9, 1, fuH); rr(g, cx - 4, 111, 1, 2, fu); rr(g, cx + 4, 111, 1, 2, fu);
    rr(g, cx - 3, 115, 3, 1, fu); rr(g, cx - 3, 116, 1, 2, fu); rr(g, cx + 1, 115, 3, 1, fu); rr(g, cx + 3, 116, 1, 2, fu);
    rr(g, cx - 3, 120, 7, 1, fuH); rr(g, cx - 3, 124, 7, 1, fu); rr(g, cx - 3, 120, 1, 5, fu); rr(g, cx + 3, 120, 1, 5, fu); rr(g, cx, 122, 1, 1, '#fff0a8');
    for (const [dx, dy] of [[-2, 0], [-1, 1], [1, 1], [2, 0], [-3, 1], [3, 1]]) rr(g, cx + dx, 128 + dy, 1, 1, fu);
    rr(g, cx - 5, 133, 11, 1, fuH); rr(g, cx - 5, 134, 1, 2, fu); rr(g, cx + 5, 134, 1, 2, fu);
    rr(g, cx - 3, 137, 1, 1, fuH); rr(g, cx + 3, 137, 1, 1, fuH); rr(g, cx, 140, 4, 1, fu); rr(g, cx + 3, 139, 1, 1, fu);
    // 兩層蓮座
    rr(g, 224, 150, 34, 4, hi); rr(g, 224, 153, 34, 1, lo); rr(g, 253, 150, 5, 4, st);
    rr(g, 220, 154, 42, 4, st); rr(g, 220, 154, 42, 1, hi); rr(g, 256, 155, 6, 3, lo);
    for (let x = 222; x < 260; x += 6) { rr(g, x, 155, 4, 2, sh(st, 0.12)); rr(g, x + 1, 157, 2, 1, lo); }   // 蓮瓣
    rr(g, 222, 158, 38, 1, '#ff7828'); rr(g, 226, 159, 30, 1, '#7a2a10');   // 座底的岩漿光
    // 陣紋在前面的半圈
    for (let a = 1; a < 20; a++) { const th = a / 40 * Math.PI * 2, x = cx + R0(Math.cos(th) * 28), y = 157 + R0(Math.sin(th) * 4); if (y >= 159) rr(g, x, y, 1, 1, a % 4 === 3 ? '#fff0a0' : '#ffa040'); }
  };

  // v173（2026-12-21 作者問「明明有一個地火相關的劇情背景，但演出沒有使用到」）：祕境裡的熔岩深淵（q5，熔岩石魔待的那一層）也畫這根石柱，
  //   站在石魔身後（打倒石魔、插鎮脈釘那一段是在祕境裡播的，客棧的演出在祕境裡不會開）
  //   ・石魔還沒倒下：石柱歪向左邊、半截被頂出地面，柱腳的縫冒淡青色的氣（nd-5-3「整天靠著一根石柱不動」、nd-5-4「歪向一邊，有半截已經被頂出了地面」）
  //   ・插釘那一段（nd-5-4、青苗那一版）播到「石柱一寸一寸地沉回地裡」：石柱慢慢推正、沉回去，青氣停掉
  //   ・之後一直是插好的樣子，跟客棧演出用的 lava 場景同一張；血手廚魔在熔岩深淵那段的圖（Scene30）也照這樣畫
  const SINK_RE = /石柱一寸一寸地沉回地裡/;
  let pilC = null, sinkT = null;
  const pillarSrc = () => { if (!pilC) { pilC = PX.canvas(320, 180); firePillar(pilC.getContext('2d')); } return pilC; };
  const sinkAt = (L) => (Array.isArray(L) ? L.findIndex((l) => Array.isArray(l) && typeof l[1] === 'string' && SINK_RE.test(l[1])) : -1);
  // 0：歪著、被頂出來；1：插好了
  const pillarState = (t) => {
    const d = UI.dlg, at = d ? sinkAt(d.lines) : -1;
    if (at >= 0) {
      if (d.i < at) { sinkT = null; return 0; }
      if (sinkT == null) sinkT = t;
      return Math.min(1, (t - sinkT) / 1.8);
    }
    sinkT = null;
    const pd = Saga52.pend;   // 石魔倒下以後、插釘那一段還沒開始播（先停一下看倒下的樣子）
    if (pd && sinkAt(pd.after) >= 0) return 0;
    return G.dungeon.bosses.lavagolem ? 1 : 0;
  };
  // v173c：石山上兩道熔岩的流動（路線是 art-04 q5 記下的 Explore.q5fall）：亮紋和暗紋一段一段往下走，流進河裡的地方一閃一閃、濺起火星
  const lavaFlow = (g, t) => {
    const F = Explore.q5fall; if (!F) return;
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
  // 作者 12-21：「戰鬥時一樣套用原本的背景，等播劇情時再換成這個鎮脈釘的背景」：
  //   石柱只在這一層播劇情對話時淡入（面前有還活著的對手時不畫：打王、開打前的對話都是原本的背景），對話結束就收掉。
  //   force：劇情用的靜態圖（Scene30）一定畫
  let showT = null;
  Explore.deco.q5 = (g, t, force) => {
    lavaFlow(g, t);
    let al = 1;
    if (!force) {
      const r = Explore.run, b = r && r.battle;
      const show = !!UI.dlg && !(b && b.hp > 0) && !(r && r.encounter);
      if (!show) { showT = null; return; }
      if (showT == null) showT = t;
      al = Math.min(1, (t - showT) / 0.7);
    }
    g.save();
    try { g.globalAlpha = al; pillarDraw(g, t, al); } finally { g.restore(); }
  };
  const pillarDraw = (g, t, al) => {
    const s = pillarState(t), src = pillarSrc();
    const lift = Math.round(18 * (1 - s)), tilt = -15 * (1 - s);
    const shx = (y) => Math.round(tilt * (150 - y) / 100);   // 越高的地方往左偏越多，柱腳不動
    for (let y = 46; y < 150; y++) { const dy = y - lift; g.drawImage(src, 212, y, 58, 1, 212 + shx(dy), dy, 58, 1); }
    for (let dy = 150 - lift; dy < 150; dy++) g.drawImage(src, 212, 148, 58, 1, 212 + shx(dy), dy, 58, 1);   // 被頂出來的那一截
    g.drawImage(src, 212, 150, 58, 12, 212, 150, 58, 12);   // 石座
    if (s >= 1) {   // 插好了：碑心的字一明一暗
      g.save();
      try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.16 + 0.16 * Math.sin(t * 2.2)) * al; g.drawImage(src, 232, 64, 18, 36, 232, 64, 18, 36); } finally { g.restore(); }
      return;
    }
    // 柱腳的縫冒出來的淡青色的氣
    const a = 1 - s;
    g.save();
    try {
      g.globalAlpha = 0.7 * a * al; rr(g, 227, 150, 28, 1, '#8ff0e0');
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.55 + i / 7) % 1, x = 229 + ((i * 9) % 24) + Math.round(Math.sin(t * 2 + i) * 2), y = 150 - Math.round(ph * 34);
        g.globalAlpha = (1 - ph) * 0.65 * a * al; rr(g, x, y, 1, 2, '#a8fff0');
      }
    } finally { g.restore(); }
  };

  const ADD = [
    ['xian_well', '地窖的仙脈井', xianWell], ['yamen', '縣衙公堂', yamen], ['ye_home', '橋頭葉家', yeHome], ['moyu_hut', '山腳的舊屋', moyuHut],
    ['creek_boat', '桃溪上', creekBoat], ['arch_bridge', '三孔橋', archBridge], ['knoll', '鎮外的小土坡', knoll], ['tianque', '雲海天闕', tianque],
    ['qingya', '青崖觀', qingya], ['shanmen', '山門', shanmen], ['pawnshop', '當舖', pawnshop], ['stele', '溪邊的界碑', stele],
    ['cottage', '收鏢的人家', cottage], ['rock_road', '山路', rockRoad], ['glade', '後山的林間空地', glade], ['lava', '熔岩深淵', dungeon('q5', firePillar)], ['sword_cliff', '劍心崖', dungeon('j3')],
  ];
  for (const [id, name, fn] of ADD) { Village141.paint(id, name, fn); Stage140.MAP[id] = 1; }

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
  S.xian_well = at({ stairs: { x: 52, y: 146 }, well: { x: 160, y: 166 }, wellL: { x: 118, y: 156 }, wellR: { x: 202, y: 156 }, niche: { x: 103, y: 150 }, stone: { x: 266, y: 146 } });
  S.yamen = at({ kneelL: { x: 138, y: 162 }, kneelR: { x: 184, y: 162 }, sideL: { x: 96, y: 156 }, sideR: { x: 226, y: 156 } });
  S.ye_home = at({ gate: { x: 124, y: 138 }, tree: { x: 190, y: 156 }, house: { x: 251, y: 134 } });
  S.moyu_hut = at({ stone: { x: 146, y: 162 }, hut: { x: 222, y: 142 }, back: { x: 290, y: 150 } });
  S.creek_boat = row(152, { door: { x: 336, y: 152 }, stern: { x: 150, y: 152 }, bow: { x: 206, y: 151 }, mid: { x: 176, y: 152 }, midL: { x: 160, y: 152 }, midR: { x: 192, y: 152 } });
  S.arch_bridge = row(124);
  S.knoll = row(146, { door: { x: -16, y: 160 }, top: { x: 180, y: 142 }, rug: { x: 186, y: 145 }, rugL: { x: 178, y: 145 }, rugR: { x: 196, y: 145 } });
  S.tianque = at({ rail: { x: 160, y: 146 }, tower: { x: 250, y: 152 } });
  S.qingya = at({ burner: { x: 132, y: 162 }, gate: { x: 256, y: 146 }, pine: { x: 60, y: 156 } });
  S.shanmen = at({ step: { x: 160, y: 152 }, steps: { x: 160, y: 146 } });
  S.pawnshop = at({ door: { x: -16, y: 162 }, window: { x: 168, y: 160 }, wait: { x: 120, y: 164 } });
  S.stele = at({ stele: { x: 164, y: 160 }, face: { x: 146, y: 158 } });
  S.cottage = at({ gate: { x: 160, y: 134 }, gateF: { x: 160, y: 146 } });
  S.rock_road = at({ door: { x: 336, y: 160 }, box: { x: 112, y: 156 }, flag: { x: 178, y: 158 } });
  S.glade = at({ clearing: { x: 160, y: 160 } });
  S.lava = at({ pillar: { x: 222, y: 160 } });
  S.sword_cliff = at({});
})();

// ===== [v157camel] 劇情演出裡的駱駝（艾山的駝隊） =====
// 用途：2026-12-19 使用者要求「艾山劇情說駝隊來了，畫面上卻只有艾山一個人，希望加上駝隊的幾個人和一兩隻駱駝」
//  ・演出表的臨時人物外觀寫 { beast157: 'camel', rug, rug2 } 就畫成駱駝（art-07 的 v140stage 畫人那一層看到 beast157 就交給 Beast157.draw）
//  ・腳下的點就是人物的 (x, y)；朝右畫，face 是 -1（朝左）時左右翻過來；走路時四條腿輪流動，站著時偶爾低頭、甩尾巴
//  ・駝峰上搭一條毯子（rug 主色、rug2 條紋），脖子下掛一顆銅鈴
const Beast157 = {
  CAMEL: { body: '#c8a064', shade: '#a07c48', dark: '#6a4a28', hoof: '#4a3420', eye: '#1a1210', bell: '#e8c040' },
  draw(g, e) {
    if (!e || !e.look || e.look.beast157 !== 'camel') return false;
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
//  ・旁白寫到他跑走、走了、往哪裡去了（有寫名字，或場上只有他一個人）：他轉身往左，從隊伍前面經過，跑出畫面
//  ・對話結束：剛加入客棧、還沒走的夥伴自己走回去（一樣往左出畫面）；路人淡掉
//  ・畫在 Explore.draw 的 v159actor 這一層（頭目殺招特效那一層的裡面，特效會蓋在人物上面）
const Act159 = {
  list: [], dlg: null, at: -1, last: 0,
  LEAVE: /(跑|奔|一溜煙|走了|離開|去了|往[^。，！？]{0,10}(去|走)|下山|出去了|先回|回去了|走遠|告辭)/,
  RUN: /(跑|奔|一溜煙|衝)/,
  keyOf(w) { return typeof w === 'object' ? (w && w.look && !w.narr ? 'o:' + w.name : null) : w; },
  lookOf(w) {
    if (!w || w === 'narr' || w === 'player' || w === 'mate') return null;
    if (typeof w === 'object') return w.narr ? null : w.look || null;
    if (COMPANIONS[w]) return LOOKS[w] || null;
    if (NPCS[w] && NPCS[w].look) return NPCS[w].look;
    return null;
  },
  nameOf(w) { return typeof w === 'object' ? w.name : COMPANIONS[w] ? COMPANIONS[w].name : NPCS[w] ? NPCS[w].name : String(w); },
  live(r) { return !!(r && !r.arena && !r.battle && !r.encounter && !r.over && Explore.floorDef()); },
  add(w, r) {
    const key = Act159.keyOf(w), look = Act159.lookOf(w);
    if (!key || !look || (r && r.party.includes(key)) || Act159.list.some(a => a.key === key && a.mode !== 'fade')) return;
    const n = Act159.list.filter(a => a.mode === 'in' || a.mode === 'stand').length;
    Act159.list.push({ key, look, name: Act159.nameOf(w), x: 212 + n * 26, y: 130, mode: 'in', al: 0, ph: 0, mate: !!COMPANIONS[key] });
  },
  // 一段對話開始：裡面會說話的人都先站出來
  cast(d, r) { for (const l of d.lines) if (Array.isArray(l)) Act159.add(l[0], r); },
  line(l, r) {
    if (!Array.isArray(l)) return;
    Act159.add(l[0], r);
    const w = l[0], t = String(l[1] || '');
    const narr = w === 'narr' || (w && typeof w === 'object' && w.narr);
    if (!narr || !Act159.LEAVE.test(t)) return;
    const here = Act159.list.filter(a => a.mode === 'in' || a.mode === 'stand');
    let go = here.filter(a => a.name && t.includes(a.name));
    if (!go.length && here.length === 1) go = here;
    for (const a of go) a.mode = Act159.RUN.test(t) ? 'run' : 'walk';
  },
  // 對話結束：剛加入的夥伴走回客棧，其他人淡掉
  end() { for (const a of Act159.list) if (a.mode === 'in' || a.mode === 'stand') a.mode = a.mate && G.companions[a.key] ? 'walk' : 'fade'; },
  sync() {
    const r = Explore.run, d = UI.dlg, ok = Act159.live(r);
    if (!ok) { if (!r || r.battle || r.encounter) Act159.list = []; Act159.dlg = null; return; }
    if (d !== Act159.dlg) {
      Act159.dlg = d; Act159.at = -1;
      if (d && Array.isArray(d.lines)) Act159.cast(d, r); else Act159.end();
    }
    if (d && d.i !== Act159.at) { Act159.at = d.i; Act159.line(d.lines[d.i], r); }
  },
  draw(g) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = Math.min(0.05, Math.max(0, (now - (Act159.last || now)) / 1000)); Act159.last = now;
    try { Act159.sync(); } catch (e) { Dbg.err(e, 'Act159.sync'); }
    if (!Act159.list.length) return;
    for (const a of Act159.list) {
      if (a.mode === 'in') { a.al = Math.min(1, a.al + dt * 4); if (a.al >= 1) a.mode = 'stand'; }
      else if (a.mode === 'fade') a.al -= dt * 3;
      else if (a.mode === 'run' || a.mode === 'walk') {
        const run = a.mode === 'run';
        a.al = Math.min(1, a.al + dt * 4); a.x -= (run ? 135 : 72) * dt; a.ph += dt * (run ? 13 : 7);
        a.y = 134;   // 從隊伍前面經過
        if (run && Math.random() < dt * 14 && Explore.parts) Explore.parts.push({ k: 'ember', x: a.x + 14 + Math.random() * 6, y: 164, vx: 18, vy: -6, t: 0, life: 0.35, c: '#b8a890' });
      }
    }
    Act159.list = Act159.list.filter(a => a.al > 0 && a.x > -40);
    const t = Explore.t || 0;
    for (const a of [...Act159.list].sort((p, q) => p.y - q.y)) {
      const spr = getCharSprite(a.look); if (!spr) continue;
      const moving = a.mode === 'run' || a.mode === 'walk';
      const k = moving ? Math.floor(a.ph) % 4 : 0;
      const img = k === 1 ? spr.walk : k === 3 ? (spr.walk2 || spr.walk) : spr.idle;
      const x = Math.round(a.x), y = Math.round(a.y + (moving ? (k % 2 ? -1 : 0) : Math.sin(t * 3 + a.x) * 0.6));
      g.save();
      try {
        g.globalAlpha = Math.max(0, Math.min(1, a.al));
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, a.y + 34, 18, 3);
        // 面向左邊（隊伍那一邊）
        g.translate(x * 2 + 24, 0); g.scale(-1, 1);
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
function drawLanternString159(g, xs, top, glow, lv) {
  // v159：四級起大宮燈在 y=33..43、樓板下沿在 y=30，小燈串改掛樓板下沿並讓開宮燈，避免穿過宮燈肚子
  const y0 = lv >= 4 ? top + 1 : 18;
  const sag = lv >= 4 ? 4 : 5;
  const pad = lv >= 4 ? 6 : 2;
  const posX = (x0) => lv >= 4 && (x0 === 44 || x0 === 128 || x0 === 230) ? x0 + (x0 === 230 ? -8 : 8) : x0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = posX(xs[i]) + pad, b = posX(xs[i + 1]) - pad;
    const w = b - a; if (w < 12) continue;
    // 紅褐垂繩
    g.fillStyle = '#4a2418';
    for (let k = 0; k <= w; k++) g.fillRect(a + k, y0 + Math.round(Math.sin(Math.PI * k / w) * sag), 1, 1);
    // 古風小紅花燈（每隔 9 格一盞，朱紅＋暖金燈心＋金頂細穗）
    const step = 9;
    const off = Math.floor((w % step) / 2);
    for (let k = Math.max(4, off + 3); k <= w - 4; k += step) {
      const x = a + k, y = y0 + Math.round(Math.sin(Math.PI * k / w) * sag) + 1;
      if (glow) {
        g.fillStyle = 'rgba(255,190,90,0.09)'; g.fillRect(x - 3, y - 1, 7, 7);
        g.fillStyle = 'rgba(255,210,120,0.14)'; g.fillRect(x - 2, y, 5, 5);
      }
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
    // 待洗疊在左後木板上、洗好疊在右前
    F('#5a3820', 294, 154, 7, 2);
    stack(294, 154, Math.min(nd, 6), true);
    F('#5a3820', 311, 167, 7, 2);
    stack(311, 167, Math.min(nc, 5), false);
    nightTint(294, 144, 24, 27);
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
// 用途：作者 2026-12-20「客棧等級那一段用圖示＋文字整理」。8×8，跟 sprites.js 的 ICON_DEFS 同一種寫法（iconImg('table166') 這樣用）
Object.assign(ICON_DEFS, {
  table166: { rows: ['........', 'oooooooo', 'owwwWwwo', 'owwwwwwo', 'oddddddo', '.o....o.', '.o....o.', '.o....o.'], pal: { o: '#3a2418', w: '#c89058', W: '#e8b878', d: '#8a5a30' } },
  stove166: { rows: ['..oooo..', '.ommMmo.', 'oooooooo', 'obbbbbbo', 'obkkkkbo', 'obkfFkbo', 'obbbbbbo', 'oooooooo'], pal: { o: '#2a1a14', m: '#5a5a64', M: '#9a9aa8', b: '#b0583a', k: '#1a0e0a', f: '#f08a28', F: '#ffd84a' } },
  staff166: { rows: ['...oo...', '..osso..', '..osso..', '...oo...', '.orrrro.', 'orrRrrro', '.orrrro.', '.oo..oo.'], pal: { o: '#3a2418', s: '#f0c8a0', r: '#4a7ab0', R: '#7aa8d8' } },
  lamp166:  { rows: ['...oo...', '..oyyo..', '.orrrro.', 'orRrrRro', 'orRrrRro', '.orrrro.', '..oyyo..', '...yy...'], pal: { o: '#5a2010', y: '#e0b048', r: '#c8302a', R: '#f06a4a' } },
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
  const swords = (g, t, o) => cross(t, o, (x, y, dir, k) => {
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
  const birds = (g, t, o) => cross(t, o, (x, y, dir, k) => {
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
  const cranes = (g, t, o) => cross(t, o, (x, y, dir, k) => { const n = 1 + Math.floor(hash(k * 5.3) * 3); for (let i = 0; i < n; i++) crane(g, x - dir * i * 18, y + (i % 2 ? 8 : 0) - i * 3, dir, t + i * 0.2); });
  // 流星
  const meteor = (g, t, o) => {
    const e = pass(t, o.period, o.dur || 0.9, o.off); if (!e) return;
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
  // 飄過的薄雲
  const cloud = (g, t, y, sp, c, a, w, seed) => {
    const W = 320 + w * 2, x = ((t * sp + hash(seed || 1) * W) % W) - w;
    alpha(g, a, () => { rr(g, x, y, w, 3, c); rr(g, x + w * 0.15, y - 2, w * 0.55, 2, c); rr(g, x + w * 0.3, y + 3, w * 0.5, 2, c); });
  };
  // 往下掉的東西（竹葉、灰塵）
  const fall = (g, t, n, c, o) => {
    for (let i = 0; i < n; i++) {
      const s = i * 4.21 + (o.seed || 0), ph = (t * (o.sp || 0.12) * (0.7 + hash(s) * 0.6) + hash(s * 2)) % 1;
      const x = hash(s * 3.3) * 320 + (o.drift || 0) * ph + Math.sin(t * 2 + i) * 3, y = (o.y0 || 0) + ph * ((o.y1 || 150) - (o.y0 || 0));
      alpha(g, Math.sin(ph * Math.PI) * (o.a || 0.8), () => rr(g, x, y, o.w || 2, o.h || 1, c));
    }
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
    y1: [[88, 72, 20, '#4c3a28', { teeth: 14, spokes: 5, shadow: false, rot: 0.2 }], [232, 66, 22, '#483828', { teeth: 16, spokes: 6, shadow: false, rot: 0.4 }], [162, 24, 17, '#5a442a', { teeth: 12, spokes: 4, rot: 0.15 }],
      [36, 52, 21, '#9e763c', { teeth: 14, spokes: 6, verdigris: true, rot: 0.1 }], [67, 79, 13, '#b88c48', { teeth: 10, spokes: 4, rot: 0.45, core: '#4ce8f8' }], [18, 92, 12, '#785a34', { teeth: 10, holes: 'holes', rot: 0.22 }],
      [272, 48, 24, '#a67c40', { teeth: 16, spokes: 6, verdigris: true, rot: 0.25 }], [298, 86, 14, '#c0944c', { teeth: 11, spokes: 5, rot: 0.08 }], [242, 84, 11, '#7c5c34', { teeth: 9, spokes: 4, core: '#4ce8f8', rot: 0.3 }], [162, 50, 10, '#b48844', { teeth: 9, spokes: 4, rot: 0.5 }]],
    y2: [[114, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.3 }], [206, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.1 }],
      [160, 26, 46, '#9c7238', { teeth: 24, toothLen: 5, spokes: 8, core: '#4ef0ff', verdigris: true, rot: 0.12 }], [82, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.38 }], [238, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.2 }],
      [52, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.15 }], [268, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.5 }]],
    y2b: [[58, 92, 16, '#8e6a38', { teeth: 12, spokes: 5, verdigris: true, rot: 0.2 }], [28, 106, 10, '#725630', { teeth: 9, spokes: 4, rot: 0.5 }], [276, 44, 21, '#a47c40', { teeth: 15, spokes: 6, verdigris: true, rot: 0.14 }],
      [299, 80, 13, '#bc924c', { teeth: 10, spokes: 4, rot: 0.42 }], [262, 88, 11, '#7a5c32', { teeth: 9, spokes: 4, rot: 0.1 }]],
    y3: [[160, 44, 14, '#7a5a30', { teeth: 12, spokes: 4, rot: 0.2 }], [180, 56, 8, '#9a723a', { teeth: 8, spokes: 4, rot: 0.5 }]],
  };
  const gearCache = {};
  // 作者 12-21：「原本地圖齒輪就用動態齒輪代替，避免旋轉時還可以看到背後靜態背景」
  //   bare(id) 是同一張背景、但不畫會轉的那幾個齒輪和水車；有齒輪的層先鋪這一張，再畫會轉的
  //   （Explore.bgFor 的快取不動，縮圖、劇情場景這些只拿靜態圖的地方照舊看得到齒輪）
  const bareCache = {};
  const bare = (id) => {
    if (bareCache[id]) return bareCache[id];
    const B = window.BG43, L = GEARS[id] || [], og = B.gear, ow = B.waterwheel, keep = Explore.bg[id];
    const off = PX.canvas(320, 180).getContext('2d');   // 要拿掉的照樣畫，只是畫到別張去，後面用到的亂數才會跟原本一樣
    B.gear = function (g, x, y, r) { const a = Array.prototype.slice.call(arguments); if (L.some((q) => q[0] === x && q[1] === y && q[2] === r)) a[0] = off; return og.apply(this, a); };
    if (id === 'y2b') B.waterwheel = function () { const a = Array.prototype.slice.call(arguments); a[0] = off; return ow.apply(this, a); };
    let c;
    // 走 Explore.bgFor 重畫一次（後面幾層的調色才會一樣），畫完把原本的快取放回去
    try { delete Explore.bg[id]; c = Explore.bgFor(id).c; } finally { B.gear = og; B.waterwheel = ow; if (keep) Explore.bg[id] = keep; else delete Explore.bg[id]; }
    return (bareCache[id] = c);
  };
  const gears = (g, t, id) => {
    const L = GEARS[id], B = window.BG43; if (!L || !B || !B.gear) return;
    g.drawImage(bare(id), 0, 0);
    L.forEach((q, i) => {
      const [x, y, r, col, o] = q, step = 0.07, sp = (i % 2 ? -1 : 1) * 9 / r;   // 小的轉得快，相鄰的反著轉
      const n = R0(TAU / step), fi = ((Math.floor(t * sp / step) % n) + n) % n, key = id + ':' + i + ':' + fi, pad = r + 12;
      let c = gearCache[key];
      if (!c) { c = gearCache[key] = PX.canvas(pad * 2, pad * 2); B.gear(c.getContext('2d'), pad, pad, r, col, Object.assign({}, o, { rot: (o.rot || 0) + fi * step })); }
      g.drawImage(c, x - pad, y - pad);
    });
  };
  // 水車：整張圖繞著軸轉
  let wheelC = null;
  const wheel = (g, t, cx, cy, r) => {
    const B = window.BG43; if (!B || !B.waterwheel) return;
    const pad = r + 8;
    if (!wheelC) { wheelC = PX.canvas(pad * 2, pad * 2); B.waterwheel(wheelC.getContext('2d'), pad, pad, r); }
    g.save();
    try { g.imageSmoothingEnabled = false; g.translate(cx, cy); g.rotate(Math.floor(t * 0.35 / 0.05) * 0.05); g.drawImage(wheelC, -pad, -pad); } finally { g.restore(); }
  };

  // ---------- 各層 ----------
  const SKY = '#0c0a10';
  const LIVE = {
    // 桃溪村內
    mk_gate(g, t) { cloud(g, t, 22, 5, '#3a4468', 0.5, 46, 1); birds(g, t, { period: 13, dur: 6, y0: 14, y1: 50, c: '#1a1626', n: 1 }); },   // 月亮前飄過薄雲、偶爾一隻蝙蝠
    market(g, t) {   // 攤子冒熱氣、天燈一盞一盞升上去
      for (const x of [52, 132, 226]) smoke(g, t + x, x, 100, 4, '#e8e0d8', 22, 4, 0.3);
      for (let i = 0; i < 3; i++) { const ph = (t * 0.045 + i / 3) % 1, x = 40 + hash(i * 3.1 + Math.floor(t * 0.045 + i / 3)) * 240 + Math.sin(t * 0.6 + i) * 4, y = 92 - ph * 100; alpha(g, Math.min(1, ph * 6) * (1 - ph * 0.5), () => { rr(g, x - 1, y, 4, 5, '#ffb050'); rr(g, x, y + 1, 2, 3, '#fff0a0'); rr(g, x, y + 5, 2, 1, '#a04818'); }); }
    },
    mk_dock(g, t) { glints(g, t, 46, 97, 270, 28, 14, '#bcd8ff', 2); glints(g, t, 256, 96, 16, 26, 5, '#fff4c8', 3); },   // 河面閃光、月亮的倒影晃動
    river(g, t) {   // 溪水閃光、偶爾有魚跳出水面
      glints(g, t, 40, 102, 150, 36, 14, '#c8e0ff', 4);
      const e = pass(t, 9, 1.1); if (e) { const x = 70 + hash(e.k * 2.9) * 90, y = 124 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 124, 8, 1, '#ffffff'); }
    },
    // 後山礦坑
    q1(g, t) { cloud(g, t, 18, 4, '#4a4468', 0.45, 50, 5); birds(g, t, { period: 11, dur: 5, y0: 12, y1: 46, c: '#181420' }); },   // 飄過的雲、夜裡的蝙蝠
    q2(g, t) { birds(g, t, { period: 8, dur: 3.2, y0: 22, y1: 70, c: '#0a0808' }); birds(g, t, { period: 13, dur: 2.6, off: 5, y0: 30, y1: 60, c: '#0a0808', n: 2, seed: 4 }); fall(g, t, 6, '#b8a078', { y0: 12, y1: 150, sp: 0.2, a: 0.6, w: 1, seed: 2 }); },   // 坑道裡蝙蝠竄過、木樑掉灰
    q3(g, t) { flow(g, t, 0, 128, 320, 13, 16, '#8fe8e0', 14, 6); glints(g, t, 0, 128, 320, 13, 6, '#e0fff8', 7); },   // 暗河往一邊流
    q4(g, t) { [[26, 112], [62, 104], [110, 110], [182, 100], [232, 106], [286, 110]].forEach(([x, y], i) => { const ph = (t * 0.4 + i * 0.37) % 2.2; if (ph < 1) flare(g, x, y, Math.sin(ph * Math.PI) * 0.9, i % 2 ? '#c8f8ff' : '#f0c8ff'); }); },   // 水晶輪流閃光
    // 荒山古墓
    g1(g, t) { cloud(g, t, 24, 4, '#2a3040', 0.6, 54, 8); birds(g, t, { period: 10, dur: 5, y0: 12, y1: 46, c: SKY }); },   // 雲遮月、烏鴉飛過
    g2(g, t) { [[42, 100], [118, 92], [204, 112], [272, 96], [152, 124], [88, 118]].forEach(([x, y], i) => { const ph = (t * 0.22 + i * 0.41) % 1; if (ph < 0.45 && !(ph > 0.2 && ph < 0.23)) alpha(g, Math.min(1, ph * 12, (0.45 - ph) * 12), () => { rr(g, x, y, 1, 1, i % 2 ? '#ffd040' : '#ff5030'); rr(g, x + 3, y, 1, 1, i % 2 ? '#ffd040' : '#ff5030'); }); }); },   // 暗處一雙一雙眼睛睜開、眨一下、又閉上
    g3(g, t) { cloud(g, t, 22, 4, '#2a3044', 0.55, 50, 9); birds(g, t, { period: 12, dur: 5.5, y0: 14, y1: 50, c: SKY }); },
    g4(g, t) { for (let i = 0; i < 4; i++) { const a = t * (0.5 + i * 0.07) + i * 1.7; bird(g, 235 + Math.cos(a) * (34 + i * 9), 26 + Math.sin(a) * (9 + i * 3), t + i * 0.2, '#100404', i === 0); } },   // 烏鴉繞著血月打轉
    g5(g, t) {   // 石頂掉灰、墓道深處偶爾走過一個陰兵的影子
      fall(g, t, 7, '#9a9488', { y0: 30, y1: 150, sp: 0.18, a: 0.5, w: 1, seed: 3 });
      cross(t, { period: 12, dur: 9, y0: 112, y1: 112 }, (x, y, dir, k, p) => alpha(g, 0.22 * Math.sin(p * Math.PI), () => { const b = Math.floor(t * 3) % 2; rr(g, x, y, 4, 4, '#9ad0c8'); rr(g, x - 1, y + 4, 6, 10, '#9ad0c8'); rr(g, x, y + 14, 2, 5 - b, '#9ad0c8'); rr(g, x + 3, y + 14, 2, 4 + b, '#9ad0c8'); rr(g, x + dir * 5, y - 8, 1, 24, '#b8e8e0'); }));
    },
    g6(g, t) { smoke(g, t, 97, 138, 5, '#58e890', 34, 3, 0.2); smoke(g, t + 3, 222, 138, 5, '#58e890', 34, -3, 0.2); rings(g, t, 160, 100, 6, 40, '#48c878', 0.12, 0.3); },   // 火盆冒綠煙、棺槨四周一圈圈陰氣
    // 狐仙古林
    f1(g, t) { cloud(g, t, 22, 4, '#2c3a5c', 0.5, 48, 10); cross(t, { period: 11, dur: 2.4, y0: 126, y1: 126 }, (x, y, dir) => { const b = Math.floor(t * 9) % 2; rr(g, x - 4, y, 8, 3, '#f4f0e8'); rr(g, x + dir * 4, y - 2, 3, 3, '#f4f0e8'); rr(g, x + dir * 5, y - 3, 1, 1, '#f4f0e8'); rr(g, x - dir * 8, y - 1 - b, 5, 2, '#fffaf0'); rr(g, x - 3 + b * 2, y + 3, 1, 2, '#d8d0c0'); rr(g, x + 2 - b * 2, y + 3, 1, 2, '#d8d0c0'); }); },   // 一隻白狐從參道上竄過去
    f2(g, t) { fall(g, t, 12, '#8fc878', { y0: 0, y1: 170, sp: 0.1, drift: 30, w: 2, a: 0.85, seed: 5 }); cloud(g, t, 96, 7, '#d8e8d8', 0.14, 120, 11); cloud(g, t, 120, -5, '#d8e8d8', 0.12, 150, 12); },   // 竹葉飄落、霧一層一層移動
    f3(g, t) { for (let i = 0; i < 12; i++) { const s = (t * 0.25 + i / 12) % 1, x = 174 - 46 * s + Math.sin(s * 9 + i) * 4, y = 122 + 44 * s; alpha(g, Math.sin(s * Math.PI) * 0.9, () => rr(g, x, y, 2 + R0(s * 3), 1, i % 3 ? '#a8d8ff' : '#ffffff')); } },   // 溪水往下游流，水面一閃一閃
    f4(g, t) { cloud(g, t, 38, 5, '#3a4470', 0.55, 70, 13); cloud(g, t, 58, 3, '#2e3660', 0.5, 56, 14); },   // 薄雲從大月亮前面飄過
    f5(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 50 }); meteor(g, t, { period: 10, off: 3.5, seed: 5, c: '#f0d8ff' }); },   // 流星
    // 偃師地宮
    y1(g, t) { gears(g, t, 'y1'); },   // 齒輪轉動
    y2(g, t) { gears(g, t, 'y2'); },
    y2b(g, t) {   // 水車和齒輪轉動、瀑布往下沖、暗渠的水往前流
      gears(g, t, 'y2b'); wheel(g, t, 200, 92, 44);
      for (let i = 0; i < 14; i++) { const ph = (t * 1.6 * (0.7 + hash(i) * 0.6) + hash(i * 3)) % 1; alpha(g, 0.75, () => rr(g, 143 + (i * 5) % 9, 44 + ph * 92, 1, 5, i % 3 ? '#e8fcff' : '#ffffff')); }
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i / 5) % 1; alpha(g, 1 - ph, () => rr(g, 147 + (i - 2) * 6 * ph, 136 - Math.sin(ph * Math.PI) * 7, 1, 1, '#ffffff')); }
      flow(g, t, 0, 141, 320, 9, 12, '#a8f0ff', 20, 8);
    },
    y3(g, t) {   // 牆上的齒輪鐘、靈核外面一顆光點繞著轉、爐火跳動
      gears(g, t, 'y3');
      for (let k = 0; k < 2; k++) { const a = t * (k ? -1.7 : 1.3) + k * 2, x = 160 + Math.cos(a) * (k ? 9 : 14), y = 96 + Math.sin(a) * (k ? 12 : 5); rr(g, x, y, 2, 2, k ? '#fff0a0' : '#a8f8ff'); alpha(g, 0.5, () => rr(g, x - Math.cos(a + 0.4) * 2, y - Math.sin(a + 0.4) * 2, 1, 1, '#ffffff')); }
      for (let i = 0; i < 5; i++) { const h = 3 + Math.abs(Math.sin(t * 8 + i * 1.9)) * 5; rr(g, 240 + i * 4, 136 - h, 3, h, i % 2 ? '#ffb030' : '#ff7818'); rr(g, 241 + i * 4, 137 - h * 0.6, 1, h * 0.5, '#fff0a0'); }
    },
    // 孤峰劍冢
    j1(g, t) { swords(g, t, { period: 7, dur: 2.2, y0: 14, y1: 66 }); swords(g, t, { period: 17, dur: 3, off: 9, y0: 20, y1: 50, seed: 3, c: '#fff0c0', tr: '#ffc860' }); },   // 飛劍從山後面飛過
    j2(g, t) {   // 飛劍飛過、坑裡偶爾有一把劍衝上天
      swords(g, t, { period: 6, dur: 2, y0: 12, y1: 60 });
      const e = pass(t, 9, 1.6, 3); if (e) { const x = 60 + hash(e.k * 6.1) * 200, y = 120 - e.p * 130; for (let i = 0; i < 10; i++) alpha(g, 0.5 * (1 - i / 10), () => rr(g, x, y + 8 + i * 3, 1, 3, '#8fd0ff')); rr(g, x, y, 1, 8, '#e8f8ff'); rr(g, x - 1, y + 8, 3, 1, '#d8b050'); }
    },
    j2b(g, t) { swords(g, t, { period: 9, dur: 2.4, y0: 14, y1: 56 }); glints(g, t, 50, 134, 230, 24, 10, '#d8f0ff', 9); },   // 飛劍、寒潭的水光
    j3(g, t) {   // 遠處的飛劍、巨劍劍身上一道寒光往下走、雲海慢慢移動
      swords(g, t, { period: 8, dur: 2.6, y0: 10, y1: 50 });
      const e = pass(t, 5, 1.3, 1); if (e) { const y = 30 + e.p * 82; alpha(g, Math.sin(e.p * Math.PI) * 0.9, () => { rr(g, 123, y, 7, 2, '#ffffff'); rr(g, 122, y - 2, 9, 1, '#c8e8ff'); rr(g, 122, y + 3, 9, 1, '#c8e8ff'); }); }
      cloud(g, t, 132, 3, '#e8f0ff', 0.25, 80, 15); cloud(g, t, 148, -2, '#dce8fa', 0.22, 110, 16);
    },
    // 摘星台
    x1(g, t) { meteor(g, t, { period: 4, y0: 4, y1: 60 }); meteor(g, t, { period: 9, off: 2.5, seed: 7, c: '#ffe8b0' }); },
    x2(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); glints(g, t, 0, 104, 320, 60, 18, '#e8f0ff', 10); },   // 流星、湖面的星光
    x2b(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 40 }); for (let i = 0; i < 26; i++) { const s = (t * 0.06 * (0.7 + hash(i) * 0.6) + hash(i * 3.3)) % 1, x = 70 + s * 240 + hash(i * 5) * 24, y = 168 - s * 150 + hash(i * 7) * 22; alpha(g, Math.sin(s * Math.PI) * (0.4 + 0.5 * Math.abs(Math.sin(t * 3 + i))), () => rr(g, x, y, 1, 1, i % 4 ? '#e0e8ff' : '#ffffff')); } },   // 銀河慢慢往上流
    x3(g, t) {   // 渾天儀的環轉動、流星
      meteor(g, t, { period: 5, y0: 4, y1: 40 });
      const ring = (ax, ay, c) => { for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; rr(g, 160 + Math.cos(a) * 27 * ax, 95 + Math.sin(a) * 27 * ay, 1, 1, c); } };
      ring(Math.cos(t * 0.5), 1, '#ffe890'); ring(1, Math.sin(t * 0.37), '#f0c050');
      alpha(g, 0.6 + 0.4 * Math.sin(t * 3), () => flare(g, 160, 95, 1, '#fff8d0'));
    },
    // 虎牢古關
    h1(g, t) { birds(g, t, { period: 9, dur: 5, y0: 14, y1: 50, c: '#140606' }); fall(g, t, 10, '#c89878', { y0: 100, y1: 160, sp: 0.5, drift: 160, w: 4, a: 0.35, seed: 6 }); },   // 烏鴉、貼地的風沙
    h2(g, t) {   // 烽火的火舌、濃煙往右上飄
      for (let i = 0; i < 6; i++) { const h = 4 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 7; rr(g, 141 + i * 3, 20 - h, 3, h, i % 2 ? '#ffb030' : '#ff6a18'); rr(g, 142 + i * 3, 21 - h * 0.6, 1, h * 0.5, '#fff0a0'); }
      smoke(g, t, 152, 10, 7, '#40282a', 30, 46, 0.18);
    },
    h2b(g, t) { fall(g, t, 9, '#c89878', { y0: 110, y1: 165, sp: 0.45, drift: -140, w: 4, a: 0.3, seed: 8 }); birds(g, t, { period: 12, dur: 5, y0: 8, y1: 30, c: '#140606', n: 2 }); },
    h3(g, t) { cloud(g, t, 20, 4, '#3a2030', 0.6, 52, 17); birds(g, t, { period: 11, dur: 5, y0: 10, y1: 34, c: '#140606' }); },
    // 流霞仙島
    w1(g, t) {   // 仙鶴飛過、海面的霞光、浪一進一退
      cranes(g, t, { period: 9, dur: 6, y0: 20, y1: 60 }); glints(g, t, 0, 92, 320, 26, 16, '#ffe0d0', 11);
      const sh = Math.sin(t * 0.8) * 3; for (let x = 0; x < 320; x += 4) alpha(g, 0.75, () => rr(g, x, 123 + sh + Math.sin(x * 0.06 + t) * 1.5, 3, 1, '#fff4f0'));
    },
    w2(g, t) { cranes(g, t, { period: 10, dur: 6.5, y0: 12, y1: 40 }); cloud(g, t, 20, 4, '#ffd8e0', 0.4, 60, 18); },
    w2b(g, t) {   // 瀑布的水往下沖、潭面的水花
      for (let i = 0; i < 40; i++) { const ph = (t * 1.3 * (0.7 + hash(i) * 0.6) + hash(i * 3.7)) % 1, x = 130 + hash(i * 1.9) * 60; alpha(g, 0.55 + 0.3 * hash(i * 9), () => rr(g, x, 22 + ph * 112, 1, 4 + R0(hash(i * 2) * 5), i % 4 ? '#fff0e8' : '#ffffff')); }
      for (let i = 0; i < 9; i++) { const ph = (t * 1.4 + i / 9) % 1; alpha(g, 1 - ph, () => rr(g, 132 + i * 7 + (i % 2 ? 1 : -1) * ph * 5, 136 - Math.sin(ph * Math.PI) * 8, 2, 1, '#ffffff')); }
      rings(g, t, 160, 142, 10, 44, '#ffe8f0', 0.3, 0.22);
    },
    w3(g, t) { cranes(g, t, { period: 11, dur: 6.5, y0: 14, y1: 56 }); glints(g, t, 90, 137, 210, 26, 14, '#e8f4ff', 12); cloud(g, t, 112, 3, '#f0e8ff', 0.3, 90, 19); },   // 仙鶴、瑤池的水光、雲海
    // 歸墟海眼
    gx1(g, t) {   // 一群魚游過、沉船冒氣泡
      cross(t, { period: 8, dur: 6, y0: 24, y1: 80 }, (x, y, dir, k) => { for (let i = 0; i < 7; i++) { const fx = x - dir * ((i * 11) % 30), fy = y + ((i * 7) % 16) + Math.sin(t * 3 + i) * 1.5; rr(g, fx, fy, 4, 2, i % 2 ? '#8fd8d0' : '#b8f0e8'); rr(g, fx - dir * 2, fy - 1 + (Math.floor(t * 6 + i) % 2) * 2, 2, 2, '#6ab8b0'); } });
      bubbles(g, t, 40, 120, 30, 110, 5, '#a8e8e0', 0.14, 1); bubbles(g, t, 200, 280, 30, 110, 5, '#a8e8e0', 0.14, 2);
    },
    gx2(g, t) { bubbles(g, t, 0, 320, 0, 150, 22, '#b8f4ff', 0.3, 3); rings(g, t, 160, 80, 10, 34, '#a8f8ff', 0.3); },   // 氣泡一路往上衝、水珠祭光一圈圈擴散
    gx2b(g, t) {   // 幾隻發光的水母一收一放地漂、氣泡
      for (let i = 0; i < 4; i++) { const x = 50 + i * 72 + Math.sin(t * 0.3 + i * 2) * 14, y = 60 + i * 12 + Math.sin(t * 0.5 + i) * 10, w = 6 + R0(Math.sin(t * 2 + i) * 1.5); alpha(g, 0.7, () => { rr(g, x - w / 2, y, w, 3, '#a8f8f0'); rr(g, x - w / 2 + 1, y - 1, w - 2, 1, '#e0fffc'); for (let k = 0; k < 3; k++) rr(g, x - 2 + k * 2, y + 3, 1, 3 + ((Math.floor(t * 3) + k) % 2), '#70d8d0'); }); }
      bubbles(g, t, 20, 300, 20, 150, 8, '#a8e8e0', 0.12, 4);
    },
    gx3(g, t) {   // 燈塔的光束來回掃、漩渦繞著塔轉
      const c = Math.cos(t * 0.5), L = c * 230;
      g.save();
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; g.beginPath(); g.moveTo(98, 38); g.lineTo(98 + L, 38 - 16 * Math.abs(c) - 4); g.lineTo(98 + L, 38 + 22 * Math.abs(c) + 4); g.closePath(); g.fill(); } finally { g.restore(); }
      for (let k = 0; k < 4; k++) { const r = 22 + k * 13; for (let i = 0; i < 9; i++) { const a = t * (0.7 - k * 0.1) + i / 9 * TAU + k; if (Math.sin(a) < -0.2) continue; alpha(g, 0.6, () => rr(g, 100 + Math.cos(a) * r, 130 + Math.sin(a) * r * 0.2, 3, 1, '#c8f0ff')); } }
    },
    // 鏡淵
    jy1(g, t) {   // 一道鏡光從這一頭掃到那一頭
      const e = pass(t, 5, 2.2); if (!e) return;
      const x0 = -30 + e.p * 380; g.save();
      try { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.3 * Math.sin(e.p * Math.PI); g.fillStyle = '#e8e8ff'; for (let y = 38; y < 110; y++) g.fillRect(R0(x0 - (y - 38) * 0.6), y, 9, 1); g.fillRect(R0(x0 + 14 - 36 * 0.6), 38, 2, 72); } finally { g.restore(); }
    },
    jy2(g, t) { flow(g, t, 0, 87, 320, 3, 14, '#f0e8ff', 18, 13); glints(g, t, 0, 86, 320, 4, 8, '#ffffff', 14); },   // 中間那條水線流動
    jy2b(g, t) { rings(g, t, 160, 42, 24, 44, '#e8e0ff', 0.18); },   // 台上的裂鏡一圈一圈發光
    jy3(g, t) { rings(g, t, 160, 62, 40, 78, '#e0d8ff', 0.15); for (let i = 0; i < 12; i++) { const ph = (t * 0.35 + hash(i) * 3) % 1.6; if (ph < 1) flare(g, 20 + hash(i * 3.1) * 280, 14 + hash(i * 5.3) * 130, Math.sin(ph * Math.PI) * 0.7, '#e8e0ff'); } },   // 巨鏡一圈圈往外擴的光、碎片閃爍
  };
  // ---------- v174b（作者 12-21：「有一些水波粼粼的特效沒有對到水面以及河的位置」「三周目後的地圖都沒有做?」） ----------
  // 水面的範圍改成照背景的顏色認：refs 是幾個確定在水上的點，顏色跟這些點差不多的地方才算水面，
  //   船、棧橋、荷花、岸邊都不會被閃光蓋到（Live174.mask(id) 可以看認出來的範圍）
  const maskCache = {};
  const water = (id, refs, tol) => {
    let m = maskCache[id];
    if (!m) {
      const d = Explore.bgFor(id).c.getContext('2d').getImageData(0, 0, 320, 180).data, C = [];
      for (const [x, y] of refs) for (const dx of [0, 1]) { const i = (y * 320 + x + dx) * 4; C.push([d[i], d[i + 1], d[i + 2]]); }
      m = maskCache[id] = new Uint8Array(320 * 180);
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
    j2b: [[[100, 150], [200, 145], [160, 160], [60, 152], [250, 150]], 35, 132, 250, 36],
    x2: [[[60, 110], [200, 130], [120, 150], [280, 120], [40, 165], [160, 104]], 0, 100, 320, 72],
    w1: [[[60, 105], [200, 112], [280, 122], [120, 118], [160, 125]], 0, 101, 320, 26],
    w3: [[[200, 150], [280, 160], [160, 170], [240, 145], [300, 172]], 120, 140, 198, 36],
    y2b: [[[60, 155], [200, 158], [280, 162], [120, 152]], 0, 151, 320, 13],
    gx3: [[[200, 120], [280, 140], [180, 160], [300, 165], [240, 130]], 140, 114, 180, 58],
    g7: [[[250, 125], [120, 160], [280, 165], [60, 125], [200, 172]], 0, 118, 320, 58],
    g7b: [[[60, 120], [160, 128], [280, 138], [110, 142], [230, 120]], 0, 116, 320, 30],
    x4b: [[[40, 120], [160, 140], [280, 130], [100, 165], [220, 172]], 0, 114, 320, 62],
    jy4: [[[60, 140], [200, 150], [280, 165], [120, 172]], 0, 130, 320, 46],
    f6b: [[[100, 112], [200, 125], [280, 118], [60, 130]], 0, 108, 320, 30],
  };
  W.g8 = W.g7; W.jy5 = W.jy4;
  const wg = (g, t, id, n, c, seed) => { const q = W[id]; wGlints(g, t, water(id, q[0]), q[1], q[2], q[3], q[4], n, c, seed); };
  const wf = (g, t, id, n, c, vx, seed) => { const q = W[id]; wFlow(g, t, water(id, q[0]), q[1], q[2], q[3], q[4], n, c, vx, seed); };
  const snow = (g, t, n, seed) => fall(g, t, n || 26, '#ffffff', { y0: 0, y1: 176, sp: 0.09, drift: -18, w: 1, h: 1, a: 0.9, seed: seed || 1 });
  // 一圈一圈繞著中心轉的漩渦
  const vortex = (g, t, cx, cy, c, sq) => { for (let k = 0; k < 5; k++) { const r = 10 + k * 9; for (let i = 0; i < 10; i++) { const a = t * (1.1 - k * 0.16) + i / 10 * TAU + k * 0.7; alpha(g, 0.25 + 0.5 * ((i * 3 + k) % 4) / 4, () => rr(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * (sq || 0.45), 2, 1, c)); } } };
  // 從上往下流的熔岩柱
  const lavaCol = (g, t, x, w, y0, y1) => { for (let y = y0; y < y1; y++) { const v = Math.sin(y * 0.4 - t * 6 + x) + 0.5 * Math.sin(y * 0.17 - t * 3.3); if (v > 0.5) alpha(g, Math.min(0.8, (v - 0.5) * 1.1), () => rr(g, x + 1, y, w - 2, 1, '#fff4b8')); else if (v < -0.8) alpha(g, 0.35, () => rr(g, x, y, w, 1, '#a02c08')); } };

  GEARS.y4 = [[28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1 }], [292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35 }],
    [100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2 }], [224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45 }],
    [52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18 }], [84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4 }], [34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1 }],
    [268, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.32 }], [236, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.08 }], [286, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.42 }],
    [160, 74, 42, '#7c5c2e', { teeth: 24, toothLen: 5, spokes: 8, rot: 0.06, verdigris: true }], [160, 74, 24, '#cca04e', { teeth: 16, toothLen: 3, spokes: 6, core: '#5cf4ff', rot: 0.25, shadow: false }]];
  GEARS.y5 = GEARS.y4.slice(4, 7);   // 天樞中樞：核不見以後右邊那一組停了，只剩左邊三個還在轉
  GEARS.y4b = [[40, 70, 16, '#9c743c', {}], [66, 92, 10, '#b88a48', {}], [282, 62, 18, '#9c743c', {}], [252, 90, 9, '#b88a48', {}]];

  Object.assign(LIVE, {
    // 水面重新對過位置的幾層
    mk_dock(g, t) { wg(g, t, 'mk_dock', 30, '#bcd8ff', 2); },
    river(g, t) {
      wg(g, t, 'river', 30, '#c8e0ff', 4);
      const e = pass(t, 9, 1.1); if (e) { const x = 90 + hash(e.k * 2.9) * 80, y = 132 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 132, 8, 1, '#ffffff'); }
    },
    q3(g, t) { wf(g, t, 'q3', 26, '#8fe8e0', 14, 6); wg(g, t, 'q3', 10, '#e0fff8', 7); },
    f3(g, t) { for (let i = 0; i < 14; i++) { const s = (t * 0.25 + i / 14) % 1, w = 3 + s * 12, x = 188 - 50 * s + (hash(i * 3.3) - 0.5) * w + Math.sin(s * 7) * 3, y = 129 + 46 * s; alpha(g, Math.sin(s * Math.PI) * 0.9, () => rr(g, x, y, 2 + R0(s * 3), 1, i % 3 ? '#a8d8ff' : '#ffffff')); } },
    j2b(g, t) { swords(g, t, { period: 9, dur: 2.4, y0: 14, y1: 56 }); wg(g, t, 'j2b', 24, '#d8f0ff', 9); },
    x2(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); wg(g, t, 'x2', 30, '#e8f0ff', 10); },
    w1(g, t) {
      cranes(g, t, { period: 9, dur: 6, y0: 20, y1: 60 }); wg(g, t, 'w1', 30, '#ffe0d0', 11);
      const sh = Math.sin(t * 0.8) * 2; for (let x = 0; x < 320; x += 4) alpha(g, 0.8, () => rr(g, x, 130 + sh + Math.sin(x * 0.06 + t) * 1.2, 3, 1, '#fff4f0'));
    },
    w3(g, t) { cranes(g, t, { period: 11, dur: 6.5, y0: 14, y1: 56 }); wg(g, t, 'w3', 30, '#ffffff', 12); cloud(g, t, 112, 3, '#f0e8ff', 0.3, 90, 19); },
    y2b(g, t) {
      gears(g, t, 'y2b'); wheel(g, t, 200, 92, 44);
      for (let i = 0; i < 14; i++) { const ph = (t * 1.6 * (0.7 + hash(i) * 0.6) + hash(i * 3)) % 1; alpha(g, 0.75, () => rr(g, 144 + (i * 5) % 7, 44 + ph * 100, 1, 5, i % 3 ? '#e8fcff' : '#ffffff')); }
      for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + i / 5) % 1; alpha(g, 1 - ph, () => rr(g, 147 + (i - 2) * 6 * ph, 150 - Math.sin(ph * Math.PI) * 7, 1, 1, '#ffffff')); }
      wf(g, t, 'y2b', 20, '#a8f0ff', 20, 8);
    },
    jy2(g, t) { flow(g, t, 0, 89, 320, 2, 14, '#ffffff', 18, 13); },
    gx3(g, t) {
      const c = Math.cos(t * 0.5), L = c * 230;
      g.save();
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; g.beginPath(); g.moveTo(98, 38); g.lineTo(98 + L, 38 - 16 * Math.abs(c) - 4); g.lineTo(98 + L, 38 + 22 * Math.abs(c) + 4); g.closePath(); g.fill(); } finally { g.restore(); }
      for (let k = 0; k < 4; k++) { const r = 22 + k * 13; for (let i = 0; i < 9; i++) { const a = t * (0.7 - k * 0.1) + i / 9 * TAU + k; if (Math.sin(a) < -0.2) continue; alpha(g, 0.6, () => rr(g, 95 + Math.cos(a) * r, 134 + Math.sin(a) * r * 0.2, 3, 1, '#c8f0ff')); } }
      wg(g, t, 'gx3', 22, '#d8ecff', 15);
    },
    // 深層（各地圖通關以後開的那幾層）
    q6(g, t) { lavaCol(g, t, 115, 7, 0, 128); lavaCol(g, t, 204, 7, 0, 128); flow(g, t, 0, 131, 320, 16, 14, '#fff0a0', 10, 21); },   // 兩根熔岩柱往下流、熔岩河流動
    q7(g, t) { LIVE.q6(g, t); },
    q6b(g, t) { [[22, 92], [50, 100], [76, 104], [246, 100], [270, 98], [294, 88]].forEach(([x, y], i) => { const ph = (t * 0.4 + i * 0.37) % 2.2; if (ph < 1) flare(g, x, y, Math.sin(ph * Math.PI) * 0.9, '#ffd0b0'); }); fall(g, t, 8, '#ffb060', { y0: 150, y1: 20, sp: 0.12, w: 1, a: 0.8, seed: 22 }); },   // 紅晶輪流閃光、火星往上飄
    g7(g, t) { wg(g, t, 'g7', 30, '#a8f0e0', 23); bubbles(g, t, 0, 320, 60, 150, 8, '#8fe8d8', 0.07, 24); cloud(g, t, 26, 3, '#1c3438', 0.5, 50, 25); },   // 冥河的水光、魂火慢慢往上飄
    g8(g, t) { LIVE.g7(g, t); },
    g7b(g, t) { wg(g, t, 'g7b', 26, '#c8f8e8', 26); cloud(g, t, 100, 5, '#b8d8d0', 0.12, 130, 27); cloud(g, t, 60, -4, '#b8d8d0', 0.1, 110, 28); },   // 忘川的水光、霧
    f6(g, t) { snow(g, t, 26, 2); cloud(g, t, 22, 4, '#3a4a78', 0.45, 50, 29); },   // 下雪
    f7(g, t) { LIVE.f6(g, t); },
    f6b(g, t) { snow(g, t, 22, 3); const ok = water('f6b', W.f6b[0]); for (let i = 0; i < 10; i++) { const ph = (t * 0.4 + hash(i) * 4) % 2; const x = 10 + hash(i * 3.1 + Math.floor(t * 0.2 + hash(i) * 2)) * 300, y = 110 + hash(i * 5.7) * 26; if (ph < 1 && ok(x, y)) flare(g, x, y, Math.sin(ph * Math.PI) * 0.8, '#e8f8ff'); } },   // 下雪、冰面的反光
    y4(g, t) { gears(g, t, 'y4'); rings(g, t, 160, 74, 8, 26, '#8ff8ff', 0.35); },   // 齒輪轉動、巨核一圈圈發光
    y4b(g, t) { gears(g, t, 'y4b'); for (let i = 0; i < 9; i++) { const ph = (t * 0.3 + hash(i) * 5) % 1.8; if (ph < 1) alpha(g, Math.sin(ph * Math.PI) * 0.5, () => rr(g, 20 + hash(i * 2.3 + Math.floor(t * 0.17 + i)) * 280, 14 + hash(i * 4.1) * 100, 8, 6, '#ffe890')); } },   // 齒輪轉動、蜂巢格子一明一暗
    y5(g, t) { gears(g, t, 'y5'); },
    j4(g, t) { swords(g, t, { period: 6, dur: 2, y0: 10, y1: 50 }); fall(g, t, 14, '#d8f0ff', { y0: 170, y1: 60, sp: 0.1, w: 1, h: 2, a: 0.7, seed: 30 }); },   // 飛劍、深淵底下的寒氣往上飄
    j5(g, t) { LIVE.j4(g, t); },
    j4b(g, t) { fall(g, t, 12, '#9fd0a8', { y0: 0, y1: 170, sp: 0.1, drift: 26, w: 2, a: 0.8, seed: 31 }); swords(g, t, { period: 10, dur: 2.4, y0: 10, y1: 36 }); },   // 竹葉飄落、偶爾一把飛劍
    x4(g, t) { meteor(g, t, { period: 4, y0: 4, y1: 50 }); const ring = (ax, ay, c) => { for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; rr(g, 160 + Math.cos(a) * 30 * ax, 80 + Math.sin(a) * 30 * ay, 1, 1, c); } }; ring(Math.cos(t * 0.5), 1, '#ffe890'); ring(1, Math.sin(t * 0.37), '#f0c050'); },   // 流星、渾天儀的環轉動
    x5(g, t) { LIVE.x4(g, t); },
    x4b(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 60 }); wg(g, t, 'x4b', 34, '#e8f0ff', 32); },   // 流星、銀河淺灘的水光
    h4(g, t) { for (let i = 0; i < 3; i++) { const a = t * (0.5 + i * 0.08) + i * 2; bird(g, 232 + Math.cos(a) * (30 + i * 9), 24 + Math.sin(a) * (8 + i * 3), t + i * 0.2, '#100404', i === 0); } fall(g, t, 10, '#c88868', { y0: 110, y1: 165, sp: 0.45, drift: 150, w: 4, a: 0.3, seed: 33 }); },   // 烏鴉繞著血月、風沙
    h5(g, t) { LIVE.h4(g, t); },
    h4b(g, t) { smoke(g, t, 40, 40, 6, '#3a2a28', 34, 30, 0.16); fall(g, t, 9, '#d8a070', { y0: 120, y1: 168, sp: 0.4, drift: 140, w: 4, a: 0.3, seed: 34 }); birds(g, t, { period: 10, dur: 5, y0: 10, y1: 40, c: '#201008' }); },   // 烽燧的煙、風沙、飛鳥
    w4(g, t) { cranes(g, t, { period: 9, dur: 6, y0: 8, y1: 40 }); cloud(g, t, 150, 3, '#fff0f4', 0.35, 100, 35); cloud(g, t, 162, -2, '#ffe8f0', 0.3, 130, 36); },   // 仙鶴、雲海
    w5(g, t) { LIVE.w4(g, t); },
    w4b(g, t) { cranes(g, t, { period: 10, dur: 6.5, y0: 8, y1: 36 }); fall(g, t, 16, '#ffffff', { y0: 20, y1: 150, sp: 0.09, drift: 24, w: 2, a: 0.85, seed: 37 }); },   // 仙鶴、瓊花飄落
    gx4(g, t) { vortex(g, t, 160, 80, '#8fe8ff'); bubbles(g, t, 0, 320, 20, 150, 10, '#a8e8f0', 0.1, 38); },   // 海眼的漩渦轉動、氣泡
    gx5(g, t) { LIVE.gx4(g, t); },
    gx4b(g, t) { bubbles(g, t, 20, 300, 10, 150, 12, '#a8e8f0', 0.12, 39); cross(t, { period: 8, dur: 6, y0: 30, y1: 90 }, (x, y, dir) => { for (let i = 0; i < 6; i++) { const fx = x - dir * ((i * 11) % 30), fy = y + ((i * 7) % 16) + Math.sin(t * 3 + i) * 1.5; rr(g, fx, fy, 4, 2, '#5a90a8'); rr(g, fx - dir * 2, fy - 1 + (Math.floor(t * 6 + i) % 2) * 2, 2, 2, '#3a6a80'); } }); },   // 氣泡、一群魚游過
    jy4(g, t) { rings(g, t, 160, 78, 20, 54, '#ffffff', 0.16); wg(g, t, 'jy4', 22, '#ffffff', 40); },   // 白日一圈圈的光、鏡湖的水光
    jy5(g, t) { rings(g, t, 160, 78, 20, 54, '#ffffff', 0.16); wg(g, t, 'jy5', 22, '#ffffff', 40); },
    jy4b(g, t) { fall(g, t, 16, '#f4f0e0', { y0: 20, y1: 150, sp: 0.07, drift: 20, w: 2, a: 0.9, seed: 41 }); },   // 白葉飄落
    // 雲海天闕
    yq1(g, t) { cranes(g, t, { period: 8, dur: 6, y0: 14, y1: 60 }); cloud(g, t, 120, 4, '#ffffff', 0.4, 110, 42); cloud(g, t, 140, -3, '#f4f8ff', 0.35, 140, 43); },   // 仙鶴、雲海移動
    yq2(g, t) {   // 打雷：一道閃電劈下來，整片天亮一下
      const e = pass(t, 4.5, 0.5); if (e) { const x0 = 40 + hash(e.k * 7.7) * 240; if (e.p < 0.5 || (e.p > 0.6 && e.p < 0.8)) { let x = x0; for (let y = 0; y < 70 + hash(e.k) * 30; y += 4) { const nx = x + R0((hash(e.k * 3 + y) - 0.5) * 9); rr(g, Math.min(x, nx), y, Math.abs(nx - x) + 1, 1, '#f0e8ff'); rr(g, nx, y, 1, 4, '#ffffff'); x = nx; } alpha(g, 0.14, () => rr(g, 0, 0, 320, 180, '#d8d0ff')); } }
      cloud(g, t, 30, 6, '#3a3458', 0.5, 120, 44); cloud(g, t, 44, -4, '#2e2a4a', 0.5, 150, 45);
    },
    yq2b(g, t) { cloud(g, t, 150, 3, '#e8e0f8', 0.3, 120, 46); cloud(g, t, 162, -2, '#dcd4f0', 0.3, 150, 47); cranes(g, t, { period: 12, dur: 7, y0: 60, y1: 100 }); },   // 廊外的雲海、仙鶴
    yq3(g, t) { cloud(g, t, 140, 3, '#3a3a5c', 0.4, 130, 48); cloud(g, t, 154, -2, '#30304e', 0.4, 150, 49); meteor(g, t, { period: 7, y0: 4, y1: 40 }); },   // 雲波、流星
    // 終局迴廊
    jl1(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 40 }); for (let i = 0; i < 6; i++) alpha(g, 0.25 + 0.2 * Math.sin(t * 5 + i * 1.7), () => rr(g, 37 + i * 52 + (i > 2 ? 4 : 0), 34, 3, 3, '#fff0a0')); },   // 流星、門上的燈火搖晃
    jl2(g, t) { for (let i = 0; i < 9; i++) smoke(g, t + i * 1.3, 30 + i * 32, 104, 3, '#f0e8e0', 16, 2, 0.3); },   // 一桌菜冒著熱氣
    jl3(g, t) { fall(g, t, 12, '#e8d8a8', { y0: 10, y1: 150, sp: 0.06, drift: 8, w: 1, a: 0.6, seed: 50 }); alpha(g, 0.12 + 0.08 * Math.sin(t * 4), () => flare(g, 152, 62, 1, '#ffe8a0')); },   // 灰塵在燈下慢慢飄、油燈搖晃
    jl4(g, t) { fall(g, t, 14, '#c8d8f0', { y0: 50, y1: 150, sp: 0.05, drift: -10, w: 1, a: 0.6, seed: 51 }); },   // 月光裡的灰塵
    jl5(g, t) {   // 沙漏的沙往下漏、星砂往上飄
      for (let i = 0; i < 12; i++) { const ph = (t * 1.2 + i / 12) % 1; rr(g, 244 + (i % 2), 72 + ph * 46, 1, 2, i % 3 ? '#f0c060' : '#fff0a8'); }
      fall(g, t, 16, '#ffe8a0', { y0: 160, y1: 40, sp: 0.07, w: 1, a: 0.8, seed: 52 }); meteor(g, t, { period: 7, y0: 4, y1: 50 });
    },
  });
  globalThis.Live174bare = bare;
  globalThis.Live174mask = (id) => { const q = W[id]; if (!q) return null; water(id, q[0]); return { m: maskCache[id], box: q.slice(1) }; };

  for (const id of Object.keys(LIVE)) {
    const fn = LIVE[id], prev = Explore.deco[id];
    Explore.deco[id] = (g, t, force) => { if (prev) prev(g, t, force); g.save(); try { fn(g, t); } finally { g.restore(); } };
  }
  globalThis.Live174 = { LIVE, GEARS };
})();
