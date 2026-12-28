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
//   pawnshop 當舖、stele 溪邊的界碑、cottage 收鏢人家的院門、rock_road 山路上的亂石堆、glade 後山的林間空地（夜裡滿地螢火）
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
  const xianWell = (g, R) => {
    const B = P();
    B.masonryWall(g, R, 0, 134, '#4c4236', { bh: 10, bw: 24 });
    for (let y = 0; y < 30; y++) rr(g, 0, y, 320, 1, `rgba(8,6,4,${(0.72 - y * 0.023).toFixed(3)})`);
    // 左邊沿著牆往上的石階，盡頭是一個小門洞，地窖的燈光從那裡透下來
    // v214（作者 2026-12-26：樓梯跟人物的比例很奇怪）：原本一階 12 格高，人才 18 格；改成一階 4 格，門洞、繩欄、右邊的石門和酒罈、牆上的石龕也照人的高度畫
    B.ditherGlow(g, 12, 44, 40, '#f0b060', 0.34);
    for (let y = 26; y < 53; y++) { const w = y < 32 ? [9, 13, 15, 17, 18, 18][y - 26] : 18; rr(g, 11 - (w >> 1), y, w, 1, y < 34 ? '#c08a48' : y < 44 ? '#e0aa5c' : '#f0c880'); }
    for (const [x, y, w, h] of [[0, 30, 2, 23], [20, 30, 3, 23], [4, 23, 14, 3], [1, 26, 4, 4], [18, 26, 4, 4]]) { rr(g, x, y, w, h, '#7a6e5a'); rr(g, x, y, w, 1, '#9a8c74'); }
    const ST = { x: 24, y: 53, n: 21, run: 3.2, base: 140 };   // 第一階的左邊、門洞前平台的高度、幾階、一階多深、樓梯外側貼地的高度
    const stairY = (x) => (x < ST.x ? ST.y : ST.y + 4 * (1 + Math.floor((x - ST.x) / ST.run)));
    // 右邊推開的石門，門洞裡看得到地窖的酒罈
    rr(g, 256, 94, 30, 40, '#120e0a');
    B.ditherGlow(g, 271, 122, 15, '#c08040', 0.3);
    for (const [x, h] of [[257, 9], [265, 11], [273, 8], [280, 10]]) { rr(g, x, 134 - h, 6, h, '#4a3020'); rr(g, x, 135 - h, 1, h - 2, '#6a4830'); rr(g, x + 1, 134 - h, 4, 1, '#7a5638'); rr(g, x + 1, 132 - h, 4, 2, '#8a4030'); }
    rr(g, 252, 90, 38, 4, '#6e6658'); rr(g, 252, 90, 38, 1, '#a09684'); rr(g, 252, 94, 4, 40, '#6e6658'); rr(g, 286, 94, 4, 40, '#6e6658'); rr(g, 255, 94, 1, 40, '#3e382e'); rr(g, 286, 94, 1, 40, '#8a806e');
    // 牆上的石龕，裡面是油布包好的手札
    rr(g, 100, 103, 15, 14, '#1a1610'); rr(g, 100, 102, 15, 1, '#7a705e'); rr(g, 98, 117, 19, 2, '#7a705e'); rr(g, 98, 117, 19, 1, '#968a74');
    rr(g, 103, 113, 9, 4, '#7a5a30'); rr(g, 103, 113, 9, 1, '#9a7a44'); rr(g, 107, 112, 1, 5, '#4a3418');
    // 壁上的油燈
    rr(g, 198, 82, 6, 2, '#2a2420'); rr(g, 199, 78, 4, 4, '#8a6a3a'); rr(g, 200, 75, 2, 3, '#ffd070');
    B.ditherGlow(g, 201, 76, 30, '#ffb860', 0.38);
    floor(g, 134, '#4e463a', '#2a2620', 28, 9);
    {
      const end = R0(ST.x + ST.n * ST.run);
      rr(g, 0, ST.base, end + 3, 3, 'rgba(0,0,0,0.28)');
      for (let x = 0; x < end; x++) {
        const y = stairY(x), lit = Math.max(0, 1 - x / 74), back = x >= ST.x && stairY(x - 1) !== y, nose = stairY(x + 1) !== y;
        if (y >= ST.base) break;
        rr(g, x, y - 2, 1, 2, mix('#7c6f5b', '#d0a468', lit * 0.75));           // 踏面
        rr(g, x, y, 1, 1, mix('#a89a80', '#f0cc90', lit * 0.7));                // 踏面外緣
        for (let yy = y + 1; yy < ST.base; yy++) {                              // 側面的石牆，越往下越暗
          const row = Math.floor((yy - 2) / 7), joint = (yy - 2) % 7 === 0 || (x + (row % 2) * 8) % 16 === 0;
          rr(g, x, yy, 1, 1, joint ? '#3a3228' : mix('#64574a', '#453b30', Math.min(1, (yy - y) / 60)));
        }
        if (back) rr(g, x, y - 2, 1, 2, '#5a4c3a');                             // 上一階的立面落在踏面上的影子
        if (nose) rr(g, x, y, 1, 4, mix('#c4b698', '#ffe0a8', lit * 0.7));      // 每一階的邊角，受光最亮
      }
      // 靠外側的木柱和繩子，扶手到人的腰
      let lx = null;
      for (let k = 0; k <= 5; k++) { const x = 6 + k * 15, y = stairY(x); rr(g, x, y - 10, 2, 11, '#3a2616'); rr(g, x, y - 10, 1, 11, '#7a5432'); rr(g, x, y - 11, 2, 1, '#a87848'); if (lx) for (let i = 2; i < 15; i++) { const t = i / 15; rr(g, lx[0] + i, lx[1] + (y - lx[1]) * t - 8 + Math.sin(t * Math.PI) * 2, 1, 1, i % 3 ? '#a08050' : '#6a5030'); } lx = [x, y]; }
    }
    for (let i = 0; i < 11; i++) { const t0 = R0(93 - i * 0.55), b0 = R0(134 + i * 0.75); rr(g, 290 + i, t0, 1, b0 - t0, i === 10 ? '#a09684' : i === 0 ? '#3e382e' : '#6e6658'); rr(g, 290 + i, t0, 1, 1, '#a09684'); for (let k = 1; k < 4; k++) rr(g, 290 + i, t0 + (b0 - t0) * k / 4, 1, 1, '#544c40'); rr(g, 290 + i, b0, 1, 2, '#2a2620'); }   // 往外推開的石門，靠近看的人那邊比較高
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
    // 匾額：明鏡高懸
    rr(g, 110, 3, 100, 19, '#1a1410');
    for (const [x, y, w, h] of [[110, 3, 100, 1], [110, 21, 100, 1], [110, 3, 1, 19], [209, 3, 1, 19]]) rr(g, x, y, w, h, '#d8b058');
    for (const [x, y, w, h] of [[111, 4, 98, 1], [111, 20, 98, 1], [111, 4, 1, 17], [208, 4, 1, 17]]) rr(g, x, y, w, h, '#6a4a20');
    Glyph201.text(g, '明鏡高懸', 122, 7, ['#ffe9a8', '#e8c060'], { gap: 11 });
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
    B.pavilion(g, 60, 114, day ? '#eceaf0' : '#8a90a8', day ? '#5a7098' : '#2a3450', day ? '#a8605a' : '#50384a');   // 仙人都搬走了，燈都沒有點
    B.pagoda(g, 136, 118, day ? '#8a8aa0' : '#2a2c44', 'off');
    // 前一層輕柔雲海包住亭塔底座，不再像浮在空中的貼紙
    B.cloudSea(g, R, 126, 18, day ? '#ffffff' : '#96a4cc', day ? '#e8eef6' : '#5a6a98', day ? '#c2d0e2' : '#2e3c62');
    // 望更樓（右邊高高的空樓，帶金邊斗拱、雕花格扇與白玉須彌座；樓頂搭著掛小鐘的木架，鐘畫在 live.tianque）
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
    const wd = day ? ['#e0b080', '#b08050', '#7a5030', '#50301c'] : ['#b89088', '#86606a', '#543c48', '#30222e'];
    rr(g, 252, 57, 45, 1, wd[0]); rr(g, 252, 58, 45, 2, wd[2]); rr(g, 254, 60, 41, 2, wd[3]);
    for (const x of [260, 285]) { rr(g, x, 27, 4, 30, wd[1]); rr(g, x, 27, 1, 30, wd[0]); rr(g, x + 3, 27, 1, 30, wd[2]); rr(g, x - 2, 54, 8, 3, wd[2]); rr(g, x - 2, 54, 8, 1, wd[0]); const s = x < 270 ? -1 : 1; for (let i = 0; i < 7; i++) rr(g, s < 0 ? x - 1 - R0(i * 0.6) : x + 3 + R0(i * 0.6), 47 + i, 2, 1, wd[1]); }
    rr(g, 256, 34, 37, 1, wd[0]); rr(g, 256, 35, 37, 2, wd[2]);
    rr(g, 252, 23, 45, 1, wd[0]); rr(g, 252, 24, 45, 2, wd[1]); rr(g, 252, 26, 45, 1, wd[3]); for (const [x, s] of [[250, -1], [296, 1]]) { rr(g, x, 22, 3, 3, wd[1]); rr(g, x, 21, 3, 1, wd[0]); rr(g, s < 0 ? x - 1 : x + 3, 19, 1, 4, wd[0]); }
    rr(g, 273, 23, 4, 5, day ? '#8e6420' : '#5a4428'); rr(g, 274, 27, 1, 7, '#e8b850'); rr(g, 275, 27, 1, 7, '#8e6420'); for (const [x, y] of [[276, 33], [277, 34], [277, 35], [276, 36], [275, 37], [274, 37], [273, 36], [272, 35]]) rr(g, x, y, 1, 1, x > 275 ? '#fff0b0' : '#c8923a');   // 銅鉤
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
    Glyph201.plaque(g, 256, 81, '青崖觀', day ? {} : { gold: ['#c8a050', '#8a6a34', '#5a4420'], ink: ['#e8c878', '#b08c48'] });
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
    B.archway(g, 160, 82, 68, 42, day ? '#8a8478' : '#3a3a40', day ? '#3a4458' : '#1a1e2c', '青嵐', day ? { bg: '#20302c' } : { bg: '#0c1412', gold: ['#a89058', '#6a5a38', '#443a24'], ink: ['#d8c080', '#a08a50'] });
    // 往上越來越窄的石階＋兩側石護欄與柱頭
    const st = day ? '#a8a298' : '#44444a';
    for (let y = 82; y < 150; y++) {
      const t = (y - 82) / 68, half = R0(16 + t * 34), k = (y - 82) % (y < 118 ? 3 : 4), c = k === 0 ? sh(st, -0.3) : k === 1 ? sh(st, 0.1) : st;   // v214：一階 3～4 格，跟人的高度相稱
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
    // 界碑：齊腰高的青石，三面都有字（v201，art-09）
    Scene201.stele(g, 166, 152, day);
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
  const rockRoad = (g, R, day, bare) => {   // bare：只要山壁和地面（v198 年底的山腰，沒有鏢箱和亂石）
    const B = P();
    B.ditherGrad(g, 0, 110, day ? ['#7a8088', '#8a9096', '#a0a4a6', '#b4b4ae'] : ['#10141c', '#181e28', '#222a34', '#2c3440']);
    B.peaks(g, R, 110, 40, day ? '#6a7478' : '#181e26', day ? { lit: '#808a8c', dark: '#4e585c', mist: '#c8ccc8', mistH: 16, mistA: 0.5, count: 4 } : { lit: '#222a34', dark: '#0c1016', mist: '#2a323e', mistH: 10, mistA: 0.3, count: 4 });
    rr(g, 0, 110, 320, 22, day ? '#626a6c' : '#161c22');
    // 左邊的山壁（裂紋嚴格限制在山壁輪廓裡，不再浮到空中！）
    const cl = day ? '#6e665a' : '#26241e';
    const cliffTop = (x) => R0(20 + x * 0.9 + Math.sin(x / 7) * 4);
    B.crag(g, { x0: 0, x1: 134, y1: 140, pal: [-0.62, -0.42, -0.2, 0, 0.18, 0.42].map((k) => sh(cl, k)), seed: 6, cw: 14, ch: 17, lightX: 1, snow: day ? '#66743e' : '#283020', snowH: 2, inside: (x, y) => y >= cliffTop(x) + (B.vnoise(x * 0.16, 1, 5) - 0.5) * 9 });
    B.ground(g, 132, day ? '#6a5a44' : '#262018', day ? '#7a6a50' : '#2e281e', R, 170, 'earth');
    if (bare) return weeds(g, R, 26, 134, 178, day ? '#58683a' : '#1a2418', day ? '#708248' : '#243020');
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
    try { FLOOR_ART.q5(g, exRand('q5far')); far = { c, F: Explore.q5fall }; } finally { Explore.q5fall = F0; }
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
  Nail212.add('q5', { boss: 'lavagolem', look: /往深淵的另一頭看去|底下的地火慢慢靜了下來|地火燒得又穩又白/, sink: /石柱一寸一寸地沉回地裡/, push: /你一走近，手心就燙|倒下來就麻煩了/, to: 208, haul: 4, thud: true, far: drawFar, near: (g, t) => lavaFlow(g, t), seam, still: true });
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
    const B = P(), X0 = 108, X1 = 212, TOP = 40, BOT = 134, MID = 160;
    const lit = fixed ? 1 : 0.55;
    B.ditherGrad(g, 0, 134, ['#0c0a0c', '#141012', '#1c1614', '#241c16']);
    // 石牆：切得很整齊的大石塊，兩邊收進岩洞裡
    B.bricks(g, 52, 14, 268, 134, '#4a443c', { bw: 24, bh: 12, seed: 41, tone: (x, y) => -Math.abs(x - 160) / 108 * 0.2 - (y < 34 ? (34 - y) * 0.012 : 0) });
    // 門楣、門柱：刻著齒輪紋的銅條鑲邊
    rr(g, X0 - 14, TOP - 14, X1 - X0 + 28, 14, '#5e564a'); rr(g, X0 - 14, TOP - 14, X1 - X0 + 28, 1, '#8c8270'); rr(g, X0 - 14, TOP - 1, X1 - X0 + 28, 1, '#2a2620');
    for (const x of [X0 - 14, X1]) { rr(g, x, TOP, 14, BOT - TOP, '#565044'); rr(g, x, TOP, 1, BOT - TOP, '#867c6a'); rr(g, x + 13, TOP, 1, BOT - TOP, '#2c2822'); }
    for (let y = TOP + 6; y < BOT - 8; y += 14) for (const x of [X0 - 10, X1 + 4]) { rr(g, x, y, 6, 8, '#3e382e'); rr(g, x + 1, y + 1, 4, 6, '#7c6034'); rr(g, x + 1, y + 1, 4, 1, '#b08a4a'); rr(g, x + 2, y + 3, 2, 2, '#2a2218'); }
    for (const x of [X0 - 18, X1 - 4]) { rr(g, x, BOT - 6, 22, 6, '#6a6254'); rr(g, x, BOT - 6, 22, 1, '#948a76'); }
    B.gear(g, MID, 24, 15, '#a67c3e', { teeth: 14 });
    B.gear(g, MID - 27, 27, 8, '#8a6632', {}); B.gear(g, MID + 27, 27, 8, '#8a6632', {});
    if (!fixed) {
      // 門洞裡面：往裡收的迴廊，兩邊牆上的齒輪，最裡面一點心核的青光
      rr(g, X0, TOP, X1 - X0, BOT - TOP, '#0a090c');
      for (let i = 0; i < 5; i++) {
        const k = i / 5, a = X0 + 6 + k * 34, b = X1 - 6 - k * 34, t = TOP + 4 + k * 26, u = BOT - k * 26;
        rr(g, a, t, 2, u - t, sh('#2c2620', -0.1 * i)); rr(g, b - 2, t, 2, u - t, sh('#2c2620', -0.1 * i - 0.1)); rr(g, a, t, b - a, 2, sh('#241e1a', -0.1 * i));
      }
      for (let y = BOT - 26; y < BOT; y++) { const w = 14 + (y - (BOT - 26)) * 1.32; rr(g, MID - w, y, w * 2, 1, y % 5 === 0 ? '#16130f' : '#1e1a16'); }
      B.gear(g, X0 + 20, 78, 11, '#4e3c24', { shadow: false }); B.gear(g, X1 - 22, 66, 8, '#443420', { shadow: false });
      B.ditherGlow(g, MID, 92, 24, '#58d8e0', 0.34); rr(g, MID - 1, 90, 3, 4, '#a8f4f4'); rr(g, MID, 91, 1, 2, '#ffffff');
      // 左邊那扇銅門：上面的門軸還掛著，下面往外歪
      for (let y = TOP + 3; y < BOT + 5; y++) {
        const k = (y - TOP) / (BOT - TOP), x = R0(X0 - 2 - k * 15), w = R0(33 + k * 4);
        rr(g, x, y, w, 1, '#6c5430'); rr(g, x, y, 1, 1, '#b08c4e'); rr(g, x + 1, y, 2, 1, '#8a6c3c'); rr(g, x + w - 2, y, 2, 1, '#3a2c18');
        if (y % 22 < 3) rr(g, x + 3, y, w - 6, 1, y % 22 === 0 ? '#a07c42' : '#4e3c22');
        if (y % 11 === 7) for (let j = 6; j < w - 5; j += 8) { rr(g, x + j, y, 2, 1, '#c8a058'); rr(g, x + j, y + 1, 2, 1, '#4a381e'); }
        if (k > 0.24 && k < 0.36) for (let j = 5; j < w - 6; j += 3) if (B.hash(j, y, 3) > 0.6) rr(g, x + j, y, 2, 1, '#4a6a58');   // 銅綠
      }
      rr(g, X0 - 4, TOP + 2, 8, 5, '#3a342a'); rr(g, X0 - 3, TOP + 2, 6, 1, '#8c8270');
    } else {
      // 虎牢關的城門：一片一片的紅木板，鐵條、一排排門釘、銅獸環
      for (const s of [0, 1]) {
        const x0 = s ? MID + 1 : X0, x1 = s ? X1 : MID - 1;
        for (let x = x0; x < x1; x++) {
          const j = (x - x0) % 9, c = j === 0 ? '#3a120e' : j === 1 ? '#a04a34' : (Math.floor((x - x0) / 9) % 2 ? '#7c3022' : '#863628');
          rr(g, x, TOP, 1, BOT - TOP, sh(c, s ? -0.08 : 0));
        }
        for (let i = 0; i < 90; i++) { const x = x0 + R0(R() * (x1 - x0 - 2)), y = TOP + R0(R() * 88); rr(g, x, y, 1, 2 + R0(R() * 4), R() < 0.6 ? '#5a2018' : '#9c5038'); }   // 木紋、風沙刮的痕跡
        for (const y of [TOP + 2, TOP + 30, TOP + 60, BOT - 8]) { rr(g, x0, y, x1 - x0, 6, '#3c3e46'); rr(g, x0, y, x1 - x0, 1, '#747884'); rr(g, x0, y + 5, x1 - x0, 1, '#1c1e24'); for (let x = x0 + 4; x < x1 - 3; x += 8) { rr(g, x, y + 2, 2, 2, '#a4a8b4'); rr(g, x + 1, y + 3, 1, 1, '#50535e'); } }
        for (const y of [TOP + 14, TOP + 22, TOP + 44, TOP + 52, TOP + 74]) for (let x = x0 + 6; x < x1 - 4; x += 10) { rr(g, x, y, 3, 3, '#a87c34'); rr(g, x, y, 2, 1, '#f0cc78'); rr(g, x + 2, y + 2, 1, 1, '#4a3212'); }
        const rx = s ? MID + 9 : MID - 14; rr(g, rx, TOP + 66, 6, 6, '#b88a3c'); rr(g, rx + 1, TOP + 66, 4, 1, '#f4d488'); rr(g, rx + 1, TOP + 68, 1, 1, '#2a1a08'); rr(g, rx + 4, TOP + 68, 1, 1, '#2a1a08');
        for (const [dx, dy, w, h] of [[0, 72, 1, 5], [5, 72, 1, 5], [1, 77, 4, 1]]) rr(g, rx + dx, TOP + dy, w, h, '#e0b860');
      }
      rr(g, X0, TOP - 3, X1 - X0, 3, '#746a5a'); for (let x = X0 + 2; x < X1; x += 5) rr(g, x, TOP - 3, 2, 2, '#9c917c');   // 剛鑿高的三寸，石頭還是新的
      B.ditherGlow(g, MID, 96, 34, '#ffd080', 0.3); rr(g, MID - 1, TOP + 2, 2, BOT - TOP - 2, '#ffe2a0'); rr(g, X0 + 2, BOT - 1, X1 - X0 - 4, 1, '#ffd890');   // 門縫、門底透出來的燈光
    }
    // 岩洞：前面一圈岩壁和鐘乳石，左邊礦坑的木架
    B.cavern(g, { pal: ['#0e0a0a', '#1a1412', '#2a201a', '#3c2e24', '#523e2e', '#6e543c'], seed: 23, top: 11, side: 40, stal: 26, floor: 136, cw: 15, ch: 19 });
    floor(g, 134, '#4e463c', '#28221c', 30, 9, '#34463a');
    for (const x of [18, 58]) { rr(g, x, 46, 6, 96, '#4a3220'); rr(g, x, 46, 2, 96, '#7a5636'); rr(g, x + 5, 46, 1, 96, '#26180e'); }
    rr(g, 10, 40, 62, 8, '#553a24'); rr(g, 10, 40, 62, 2, '#8a6240'); rr(g, 10, 47, 62, 1, '#26180e');
    for (const x of [22, 60]) { rr(g, x, 42, 2, 2, '#a8a294'); }
    B.lantern(g, 41, 52, '#e8a040', true); B.ditherGlow(g, 41, 62, 44, '#ffb458', 0.34);
    // 門兩邊的石燈：修好以後才亮
    for (const x of [88, 232]) {
      rr(g, x - 4, 128, 9, 14, '#565044'); rr(g, x - 4, 128, 2, 14, '#7e7462'); rr(g, x - 6, 140, 13, 4, '#665e50'); rr(g, x - 6, 126, 13, 3, '#6e6656');
      rr(g, x - 5, 114, 11, 12, '#3a342c'); rr(g, x - 3, 116, 7, 8, fixed ? '#8ff0ee' : '#1a1814'); if (fixed) { rr(g, x - 1, 118, 3, 4, '#ffffff'); B.ditherGlow(g, x, 120, 26, '#66dce4', 0.4); }
      rr(g, x - 7, 111, 15, 3, '#6e6656'); rr(g, x - 7, 111, 15, 1, '#948a76'); rr(g, x - 3, 108, 7, 3, '#5a5246');
    }
    if (!fixed) {
      // 倒在地上的那扇銅門：斜躺著，中間凹下去一個肩膀的印子，旁邊兩道羽毛刮的細痕
      for (let y = 0; y < 22; y++) {
        const x = R0(226 + y * 0.9), w = R0(70 + y * 0.8), yy = 146 + y;
        rr(g, x, yy, w, 1, y < 2 ? '#a8854a' : y > 19 ? '#2e2214' : '#6e5632'); rr(g, x, yy, 2, 1, '#94743e'); rr(g, x + w - 2, yy, 2, 1, '#3a2c18');
        if (y % 7 === 4) for (let j = 8; j < w - 6; j += 11) { rr(g, x + j, yy, 3, 1, '#c8a058'); rr(g, x + j, yy + 1, 3, 1, '#443218'); }
      }
      ell(g, 272, 156, 13, 5, '#4a3820'); ell(g, 273, 157, 10, 3, '#30240f'); rr(g, 262, 152, 18, 1, '#2a1e0e'); rr(g, 264, 161, 18, 1, '#a48046');
      BGX.line(g, 286, 149, 298, 153, '#c8a058', 1); BGX.line(g, 287, 152, 299, 156, '#c8a058', 1);
      // 水：從右邊岩壁滲下來，沿著地面流進門裡
      for (let y = 88; y < 146; y++) if (B.hash(1, y, 7) > 0.2) rr(g, 292 + R0(Math.sin(y * 0.4)), y, 1, 1, '#6aa0ac');
      for (let i = 0; i < 58; i++) { const k = i / 58, x = 292 - k * 118, y = 146 - Math.sin(k * 3.1) * 3 - k * 8; rr(g, x - 3, y, 7, 2, '#2c4a52'); if (i % 3 === 0) rr(g, x - 2, y, 4, 1, '#7ab4be'); }
      ell(g, 172, 138, 26, 3, '#26424a'); for (let i = 0; i < 9; i++) rr(g, 150 + R0(R() * 42), 136 + R0(R() * 4), 4 + R0(R() * 5), 1, '#74aeb8');
      // 散在地上的銅片、碎石
      for (let i = 0; i < 20; i++) { const x = 92 + R0(R() * 130), y = 143 + R0(R() * 30); rr(g, x, y, 2 + R0(R() * 3), 2, R() < 0.5 ? '#8a6c3c' : '#6a6254'); rr(g, x, y + 2, 3, 1, 'rgba(0,0,0,0.35)'); }
    } else {
      // 舊的銅門擦乾淨了，靠在右邊的牆上
      for (let y = 0; y < 78; y++) { const x = R0(258 + (78 - y) * 0.1), w = 26; rr(g, x, 66 + y, w, 1, '#7a6036'); rr(g, x, 66 + y, 2, 1, '#c09a58'); rr(g, x + w - 2, 66 + y, 2, 1, '#3e2f1a'); if (y % 20 < 3) rr(g, x + 3, 66 + y, w - 5, 1, y % 20 === 0 ? '#b48c4c' : '#54401f'); if (y % 10 === 6) for (let j = 6; j < w - 4; j += 7) rr(g, x + j, 66 + y, 2, 1, '#d8b066'); }
      ell(g, 272, 100, 8, 9, '#5a4526'); ell(g, 273, 101, 6, 7, '#3e2f18'); BGX.line(g, 266, 82, 268, 94, '#d8b066', 1); BGX.line(g, 270, 81, 271, 93, '#d8b066', 1);
      rr(g, 256, 143, 32, 2, 'rgba(0,0,0,0.4)');
    }
  };

  const ADD = [
    ['xian_well', '地窖的仙脈井', xianWell], ['yamen', '縣衙公堂', yamen], ['ye_home', '橋頭葉家', yeHome], ['moyu_hut', '山腳的舊屋', moyuHut],
    ['creek_boat', '桃溪上', creekBoat], ['arch_bridge', '三孔橋', archBridge], ['knoll', '鎮外的小土坡', knoll], ['tianque', '雲海天闕', tianque], ['leige', '九霄雷閣', dungeon('yq2')],
    ['qingya', '青崖觀', qingya], ['shanmen', '山門', shanmen], ['pawnshop', '當舖', pawnshop], ['stele', '溪邊的界碑', stele],
    ['cottage', '收鏢的人家', cottage], ['rock_road', '山路', rockRoad], ['glade', '後山的林間空地', glade], ['lava', '熔岩深淵', (g) => drawFar(g)], ['sword_cliff', '劍心崖', dungeon('j3')],
    ['mech_gate', '偃師地宮的大門', mechGate(false)], ['mech_gate2', '偃師地宮的大門', mechGate(true)],
  ];
  for (const [id, name, fn] of ADD) { Village141.paint(id, name, fn); Stage140.MAP[id] = 1; }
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
  Village141.paint('stele_snow', '溪邊的界碑', (g, R, day) => { stele(g, R, day); snowOver(g, day, 132); Scene201.stele(g, 166, 152, day, true); }); Stage140.MAP.stele_snow = 1;
  Village141.paint('creek_snow', '桃溪上', (g, R, day) => { creekBoat(g, R, day); snowOver(g, day, 999); }); Stage140.MAP.creek_snow = 1;   // 水面和船不蓋雪
  Village141.paint('dock_snow', '桃溪碼頭', (g, R, day) => { g.drawImage(Village141.bg('mk_dock@' + (day ? 'day' : 'night')), 0, 0); snowOver(g, day, 142); }); Stage140.MAP.dock_snow = 1;
  Village141.paint('rift_slope', '後山的山腰', (g, R, day) => {   // 山壁在右邊：裂痕開在那裡
    const c = PX.canvas(320, 180), h = c.getContext('2d'); rockRoad(h, R, day, true); snowOver(h, day, 132);
    g.save(); try { g.translate(320, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); } finally { g.restore(); }
  }); Stage140.MAP.rift_slope = 1;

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
  list: [], dlg: null, at: -1, last: 0,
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
  // 走掉的寫法。「走了幾步」「抱走了」「往那邊看去」「沒離開」「急著下山」都不算
  LEAVE: /(跑(?!堂)|奔|一溜煙|(?<![帶搶拿偷抱扛拖叫吹沖])走了(?![進回出過調一兩三四五幾半個趟圈段步])|(?<![沒不未])離開|(?<![伸看望照瞧])去了|往[^。，！？]{0,10}([^看望瞧照伸]去|走(?![到過]))|(?<!急著|想要?|打算|準備|不敢)下山|(?<!伸)出去了|先回|回去了|走遠|告辭)/g,
  RUN: /(跑|奔|一溜煙|衝)/,
  RETURN: /(抱|拿|帶|跑|走|搬|端|捧|提|趕|扛|叼)了?回|回來|折回|繞回/,   // 去了又回來
  OBJ: /[看見向對跟給替把陪到叫喊找扶朝讓被]$/,   // 前面是這些字的名字是受詞，走的不是他
  // 旁白不寫名字、只寫樣子的人（還沒報上名字的夥伴）；路人的稱呼另外看 NPC159
  MAN: /((?<!其)[他她](?!們)|對方|那人|青年|武將|大漢|船老大|守燈的人|和尚|女子|男子|女人|男人|那雙腳)/g,
  PARTY: /(你們?|妳|同伴|夥伴|大家)/g,
  keyOf(w) { return typeof w === 'object' ? (w && w.look && !w.narr ? 'o:' + w.name : null) : w; },
  lookOf(w) {
    if (!w || w === 'narr' || w === 'player' || w === 'mate') return null;
    if (typeof w === 'object') return w.narr || w.noact ? null : w.look || null;   // noact：人物由別的地方畫（v206 鏡淵的倒影）
    if (COMPANIONS[w]) return LOOKS[w] || null;
    if (NPCS[w] && NPCS[w].look) return NPCS[w].look;
    return null;
  },
  nameOf(w) { return typeof w === 'object' ? w.name : COMPANIONS[w] ? COMPANIONS[w].name : NPCS[w] ? NPCS[w].name : String(w); },
  live(r) { return !!(r && !r.arena && !r.battle && !r.encounter && !r.over && Explore.floorDef()); },
  add(w, r) {
    const key = Act159.keyOf(w), look = Act159.lookOf(w);
    if (!key || !look || (r && r.party.includes(key)) || Act159.list.some(a => a.key === key && a.mode !== 'fade')) return;
    const n = Act159.list.filter(a => a.mode === 'in' || a.mode === 'stand' || a.mode === 'away' || a.mode === 'back').length;
    Act159.list.push({ key, look, name: Act159.nameOf(w), x: 212 + n * 26, hx: 212 + n * 26, y: 130, mode: 'in', al: 0, ph: 0, mate: !!COMPANIONS[key] });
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
  cast(d, r) { for (const l of d.lines) if (Array.isArray(l)) Act159.add(l[0], r); },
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
    Act159.petLine(t, r);
    const here = Act159.list.filter(a => a.name && (a.mode === 'in' || a.mode === 'stand'));
    for (const [a, run, rest] of Act159.leavers(t, here)) {
      const again = d.lines.slice(i + 1).some(x => Array.isArray(x) && Act159.keyOf(x[0]) === a.key);   // 後面還有話要說
      if (!again) a.mode = run ? 'run' : 'walk';
      else if (Act159.RETURN.test(rest)) { a.mode = 'away'; a.wait = 0.4; a.fast = run; }
    }
  },
  // 對話結束：剛加入的夥伴走回客棧，其他人淡掉
  end() { if (Act159.pet) Act159.pet.out = true; for (const a of Act159.list) if (a.mode === 'in' || a.mode === 'stand' || a.mode === 'away' || a.mode === 'back') a.mode = a.mate && G.companions[a.key] ? 'walk' : 'fade'; },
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
    if (r !== Act159.run) { Act159.run = r; Act159.list = []; Act159.dlg = null; Act159.pet = null; }   // 新的一趟：上一趟走到一半的人不要跟過來
    if (!ok) { if (!r || r.battle || r.encounter) { Act159.list = []; Act159.pet = null; } Act159.dlg = null; return; }
    if (d !== Act159.dlg) {
      Act159.dlg = d; Act159.at = -1;
      if (d && Array.isArray(d.lines)) Act159.cast(d, r); else Act159.end();
    }
    if (d && d.i < Act159.at) Act159.at = d.i - 1;
    while (d && Act159.at < d.i) Act159.line(d, ++Act159.at, r);   // v225：畫面更新得慢、一格裡過了好幾句，每一句都要演到
  },
  draw(g) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = Math.min(0.05, Math.max(0, (now - (Act159.last || now)) / 1000)); Act159.last = now;
    try { Act159.sync(); } catch (e) { Dbg.err(e, 'Act159.sync'); }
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
    Act159.list = Act159.list.filter(a => a.al > 0 && a.x > -40);
    const t = Explore.t || 0;
    for (const a of [...Act159.list].sort((p, q) => p.y - q.y)) {
      const spr = getCharSprite(a.look); if (!spr) continue;
      const moving = a.mode === 'run' || a.mode === 'walk' || a.mode === 'away' || a.mode === 'back';
      const k = moving ? Math.floor(a.ph) % 4 : 0;
      const img = k === 1 ? spr.walk : k === 3 ? (spr.walk2 || spr.walk) : spr.idle;
      const x = Math.round(a.x), y = Math.round(a.y + (moving ? (k % 2 ? -1 : 0) : Math.sin(t * 3 + a.x) * 0.6));
      g.save();
      try {
        g.globalAlpha = Math.max(0, Math.min(1, a.al)) * (a.look.ghost ? 0.78 : 1);
        if (!a.look.ghost && !a.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, a.y + 34, 18, 3); }   // v206：鬼魂沒有影子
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
  const birds = (g, t, o) => cross(t, Object.assign({ snd: /^(q|mk_)/.test(Amb180.at) ? 'bat' : 'crow' }, o), (x, y, dir, k) => {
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
  // 流星
  const meteor = (g, t, o) => {
    const e = pass(t, o.period, o.dur || 0.9, o.off); if (!e) return;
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
    gearKeep(id);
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
      const e = pass(t, 9, 1.1); if (e) { if (e.p > 0.8) Amb180.hit('fish', e.k, 120); const x = 70 + hash(e.k * 2.9) * 90, y = 124 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 124, 8, 1, '#ffffff'); }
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
      const brk = After201.on('j3'), e = pass(t, 5, 1.3, 1); if (e) { const y = brk ? 86 + e.p * 44 : 30 + e.p * 82; alpha(g, Math.sin(e.p * Math.PI) * 0.9, () => { rr(g, 123, y, 7, 2, '#ffffff'); rr(g, 122, y - 2, 9, 1, '#c8e8ff'); rr(g, 122, y + 3, 9, 1, '#c8e8ff'); }); }
      cloud(g, t, 132, 3, '#e8f0ff', 0.25, 80, 15); cloud(g, t, 148, -2, '#dce8fa', 0.22, 110, 16);
      if (brk) Lair201.j3live(g, t);   // 上半截倒下來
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
    h2(g, t) {   // 烽火的火舌、濃煙往右上飄；呂布的赤兔對著叫的那道白線（v225）
      Act159.skyDraw(g);
      for (let i = 0; i < 9; i++) { const c = 1 - Math.abs(i - 4) / 5, h = R0(4 + c * 9 + Math.sin(t * 9 + i * 1.7) * 3), x = 147 + i * 3; rr(g, x, 20 - h, 1, h, i % 2 ? '#ffb030' : '#ff7a20'); rr(g, x + 1, 20 - R0(h * 0.6), 1, R0(h * 0.6), '#fff0a0'); }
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
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; Env201.sweep(g, 98, 38, L, 16 * Math.abs(c) + 4, 22 * Math.abs(c) + 4); } finally { g.restore(); }
      for (let k = 0; k < 4; k++) { const r = 22 + k * 13; for (let i = 0; i < 9; i++) { const a = t * (0.7 - k * 0.1) + i / 9 * TAU + k; if (Math.sin(a) < -0.2) continue; alpha(g, 0.6, () => rr(g, 100 + Math.cos(a) * r, 130 + Math.sin(a) * r * 0.2, 3, 1, '#c8f0ff')); } }
    },
    // 鏡淵
    jy1(g, t) {   // 一道鏡光從這一頭掃到那一頭
      const e = pass(t, 5, 2.2); if (!e) return;
      const x0 = -30 + e.p * 380; g.save();
      try { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.3 * Math.sin(e.p * Math.PI); g.fillStyle = '#e8e8ff'; for (let y = 38; y < 110; y++) g.fillRect(R0(x0 - (y - 38) * 0.6), y, 9, 1); g.fillRect(R0(x0 + 14 - 36 * 0.6), 38, 2, 72); } finally { g.restore(); }
    },
    jy2(g, t) { flow(g, t, 0, 87, 320, 3, 14, '#f0e8ff', 18, 13); glints(g, t, 0, 86, 320, 4, 8, '#ffffff', 14); },   // 中間那條水線流動
    jy2b(g, t) { rings(g, t, 160, 68, 24, 44, '#e8e0ff', 0.18); },   // 台上的裂鏡一圈一圈發光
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
    j2b: [[[100, 142], [200, 145], [160, 150], [60, 142], [250, 142]], 35, 130, 250, 24],
    x2: [[[60, 110], [200, 130], [120, 144], [280, 120], [160, 104]], 0, 100, 320, 48],
    w1: [[[60, 105], [200, 112], [280, 122], [120, 118], [160, 125]], 0, 101, 320, 26],
    w3: [[[200, 150], [280, 152], [160, 148], [240, 145], [300, 151]], 60, 138, 258, 17],
    y2b: [[[60, 145], [200, 146], [280, 148], [120, 144]], 0, 141, 320, 9],
    gx3: [[[200, 120], [280, 140], [180, 150], [300, 152], [240, 130]], 140, 114, 180, 40],
    g7: [[[250, 125], [120, 150], [280, 150], [60, 125], [220, 152]], 0, 118, 320, 36],
    g7b: [[[60, 120], [160, 128], [280, 138], [110, 142], [230, 120]], 0, 116, 320, 30],
    x4b: [[[40, 120], [160, 140], [280, 130], [100, 165], [220, 172]], 0, 114, 320, 62],
    jy4: [[[60, 135], [200, 150], [280, 138], [120, 140]], 0, 130, 320, 22],
    f6b: [[[100, 112], [200, 125], [280, 118], [60, 130]], 0, 108, 320, 30],
  };
  W.g8 = W.g7; W.jy5 = W.jy4;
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
      const e = pass(t, 9, 1.1); if (e) { if (e.p > 0.8) Amb180.hit('fish', e.k, 130); const x = 90 + hash(e.k * 2.9) * 80, y = 132 - Math.sin(e.p * Math.PI) * 9; rr(g, x + e.p * 8, y, 3, 1, '#dce8f0'); rr(g, x + e.p * 8 + 3, y - 1, 1, 3, '#a8c0d0'); if (e.p > 0.8) rr(g, x + 4, 132, 8, 1, '#ffffff'); }
    },
    q3(g, t) { wf(g, t, 'q3', 26, '#8fe8e0', 14, 6); wg(g, t, 'q3', 10, '#e0fff8', 7); },
    f3(g, t) { for (let i = 0; i < 14; i++) { const s = (t * 0.25 + i / 14) % 1, w = 3 + s * 12, x = 188 - 50 * s + (hash(i * 3.3) - 0.5) * w + Math.sin(s * 7) * 3, y = 129 + 46 * s; alpha(g, Math.sin(s * Math.PI) * 0.9, () => rr(g, x, y, 2 + R0(s * 3), 1, i % 3 ? '#a8d8ff' : '#ffffff')); } },
    j2b(g, t) { swords(g, t, { period: 9, dur: 2.4, y0: 14, y1: 56 }); wg(g, t, 'j2b', 24, '#d8f0ff', 9); },
    x2(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); wg(g, t, 'x2', 30, '#e8f0ff', 10); },
    w1(g, t) {
      cranes(g, t, { period: 9, dur: 6, y0: 20, y1: 60 }); wg(g, t, 'w1', 14, '#ffe0d0', 11);
      swell(g, t, water('w1', W.w1[0]), 102, 25, 5, '#f8d0c8', '#fffaf4', 3); swash(g, t, 126, 8, '#c8b8d8', '#fff8f4');
    },
    w3(g, t) { cranes(g, t, { period: 11, dur: 6.5, y0: 14, y1: 56 }); wg(g, t, 'w3', 30, '#ffffff', 12); cloud(g, t, 112, 3, '#f0e8ff', 0.3, 90, 19); },
    y2b(g, t) {
      gears(g, t, 'y2b'); wheel(g, t, 200, 92, 44);
      for (let i = 0; i < 14; i++) { const ph = (t * 1.6 * (0.7 + hash(i) * 0.6) + hash(i * 3)) % 1; alpha(g, 0.75, () => rr(g, 144 + (i * 5) % 7, 44 + ph * 100, 1, 5, i % 3 ? '#e8fcff' : '#ffffff')); }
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
    y5(g, t) { gears(g, After201.slow('y5', t), 'y5'); },   // 萬機天樞倒下以後齒輪停住
    j4(g, t) { swords(g, t, { period: 6, dur: 2, y0: 10, y1: 50 }); fall(g, t, 14, '#d8f0ff', { y0: 170, y1: 60, sp: 0.1, w: 1, h: 2, a: 0.7, seed: 30 }); },   // 飛劍、深淵底下的寒氣往上飄
    j5(g, t) {   // 斷劍浮在半空、一陣風過來劍刃依序閃一下；天劍遺鋒倒下以後劍都落回地上，不再響
      Lair201.j5live(g, t, () => { const e = pass(t, 4.2, 1.6, 0.6); if (e) [[54, 142, 42], [92, 141, 46], [112, 143, 33], [128, 141, 54], [160, 144, 112], [190, 141, 50], [208, 143, 36], [230, 141, 56], [262, 142, 38]].forEach(([x, y, h], i) => { const p = (e.p * 1.7 - i * 0.09) / 0.5; if (p > 0 && p < 1) alpha(g, Math.sin(p * Math.PI) * 0.9, () => { const yy = y - 4 - p * (h - 8); rr(g, x - 2, yy, 3, 1, '#ffffff'); rr(g, x - 1, yy - 3, 1, 7, '#e0f6ff'); }); }); });
      fall(g, t, 14, '#d8f0ff', { y0: 170, y1: 60, sp: 0.1, w: 1, h: 2, a: 0.7, seed: 30 });
    },
    j4b(g, t) { fall(g, t, 12, '#9fd0a8', { y0: 0, y1: 170, sp: 0.1, drift: 26, w: 2, a: 0.8, seed: 31 }); swords(g, t, { period: 10, dur: 2.4, y0: 10, y1: 36 }); },   // 竹葉飄落、偶爾一把飛劍
    x4(g, t) { meteor(g, t, { period: 4, y0: 4, y1: 50 }); const ring = (ax, ay, c) => { for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; rr(g, 160 + Math.cos(a) * 30 * ax, 80 + Math.sin(a) * 30 * ay, 1, 1, c); } }; ring(Math.cos(t * 0.5), 1, '#ffe890'); ring(1, Math.sin(t * 0.37), '#f0c050'); },   // 流星、渾天儀的環轉動
    x5(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 44 }); Lair201.x5live(g, t); },   // 流星、河水流到斷口散成星光往下掉、渾天儀的環轉動；天狗倒下以後睡在岸邊，河又流過去
    x4b(g, t) { meteor(g, t, { period: 5, y0: 4, y1: 60 }); wg(g, t, 'x4b', 34, '#e8f0ff', 32); },   // 流星、銀河淺灘的水光
    h4(g, t) { for (let i = 0; i < 3; i++) { const a = t * (0.5 + i * 0.08) + i * 2; bird(g, 232 + Math.cos(a) * (30 + i * 9), 24 + Math.sin(a) * (8 + i * 3), t + i * 0.2, '#100404', i === 0); } fall(g, t, 10, '#c88868', { y0: 110, y1: 165, sp: 0.45, drift: 150, w: 4, a: 0.3, seed: 33 }); },   // 烏鴉繞著血月、風沙
    h5(g, t) { LIVE.h4(g, t); Lair201.h5live(g, t, () => rings(g, t, 72, 91, 22, 40, '#ff9058', 0.3)); },   // 加上帳外的亡魂、鼓聲一圈圈傳出去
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
    yq2(g, t) {   // 柱子上的閃電一直在；打雷的時候一道閃電劈下來，整片天亮一下，桌上的棋子跟著亮。雷閣舊主倒下以後不再打雷
      const q = After201.k('yq2', t); [[90, 12, 74, 142], [218, 12, 74, 142], [122, 8, 82, 132], [190, 8, 82, 132]].forEach(([x, w, y0, y1], i) => After201.arc(g, t, x, w, y0, y1, i));
      const e = q > 0 ? null : pass(t, 4.5, 0.5); if (e) { alpha(g, 1 - e.p, () => { rr(g, 153, 123, 16, 1, '#ffffff'); rr(g, 152, 124, 18, 5, 'rgba(232,240,255,0.55)'); }); const x0 = 40 + hash(e.k * 7.7) * 240; Amb180.hit('bolt', e.k, x0); if (e.p < 0.5 || (e.p > 0.6 && e.p < 0.8)) { let x = x0; for (let y = 0; y < 70 + hash(e.k) * 30; y += 4) { const nx = x + R0((hash(e.k * 3 + y) - 0.5) * 9); rr(g, Math.min(x, nx), y, Math.abs(nx - x) + 1, 1, '#f0e8ff'); rr(g, nx, y, 1, 4, '#ffffff'); x = nx; } alpha(g, 0.14, () => rr(g, 0, 0, 320, 180, '#d8d0ff')); } }
      cloud(g, t, 30, 6, '#3a3458', 0.5 - q * 0.34, 120, 44); cloud(g, t, 44, -4, '#2e2a4a', 0.5 - q * 0.38, 150, 45);
    },
    yq2b(g, t) { cloud(g, t, 150, 3, '#e8e0f8', 0.3, 120, 46); cloud(g, t, 162, -2, '#dcd4f0', 0.3, 150, 47); cranes(g, t, { period: 12, dur: 7, y0: 60, y1: 100 }); },   // 廊外的雲海、仙鶴
    yq3(g, t) { cloud(g, t, 134, 3, '#8a74b4', 0.28, 130, 48); cloud(g, t, 172, -2, '#7a66a6', 0.28, 150, 49); meteor(g, t, { period: 7, y0: 4, y1: 40 }); },   // 雲波、流星
    // 終局迴廊
    jl1(g, t) { meteor(g, t, { period: 6, y0: 4, y1: 40 }); [[10, 78], [54, 78], [62, 70], [106, 70], [114, 78], [262, 78], [270, 70]].forEach(([x, y], i) => alpha(g, 0.35 + 0.3 * Math.sin(t * 5 + i * 1.7), () => rr(g, x - 1, y - 2, 3, 4, '#fff0a0'))); },   // 流星、門上的燈火搖晃
    jl2(g, t) { for (let i = 0; i < 9; i++) smoke(g, t + i * 1.3, 30 + i * 32, 104, 3, '#f0e8e0', 16, 2, 0.3); },   // 一桌菜冒著熱氣
    jl3(g, t) { fall(g, t, 12, '#e8d8a8', { y0: 10, y1: 150, sp: 0.06, drift: 8, w: 1, a: 0.6, seed: 50 }); alpha(g, 0.12 + 0.08 * Math.sin(t * 4), () => flare(g, 152, 62, 1, '#ffe8a0')); },   // 灰塵在燈下慢慢飄、油燈搖晃
    jl4(g, t) { fall(g, t, 14, '#c8d8f0', { y0: 50, y1: 150, sp: 0.05, drift: -10, w: 1, a: 0.6, seed: 51 }); },   // 月光裡的灰塵
    jl5(g, t) {   // 沙漏的沙往下漏、反光滑過玻璃、破洞旁浮著碎片、星砂往上飄
      const H = HG58;
      for (let i = 0; i < 10; i++) { const ph = (t * 1.3 + i / 10) % 1; rr(g, H.X - (i % 3 === 0 ? 1 : 0), 95 + ph * 12, 1, 2, i % 3 ? '#e69c2c' : '#fff0a0'); }
      for (let i = 0; i < 6; i++) { const ph = (t * 0.8 + i / 6) % 1, s = i % 2 ? 1 : -1; rr(g, H.X + s * (1 + ph * 15), 110 + ph * 8, 1, 1, i % 3 ? '#fff0a0' : '#c07420'); }   // 砂從丘頂滑下來
      const q = (t % 5) / 1.6; if (q < 1) for (let y = 30; y < 143; y++) { if (Math.abs(y - 86) < 11) continue; const w = H.hw(y), x = R0(H.X - w + 2 + (w * 2 - 5) * q - (y - 86) * 0.05); if (H.kind(H.at(x, y)) === 'glass') rr(g, x, y, 2, 1, 'rgba(255,255,255,0.7)'); }   // 一道反光
      for (const sd of [-1, 1]) {   // 上蓋兩角掛著金鈴和紅穗，輕輕擺
        const x = H.X + sd * 33, sw = Math.sin(t * 1.5 + sd) * 1.4; for (let i = 0; i < 16; i++) { const X = R0(x + sw * i / 16); if (i < 4) rr(g, X, 22 + i, 1, 1, '#8e5e22'); else if (i < 8) rr(g, X - 1, 22 + i, 3, 1, i === 4 ? '#fff4bc' : i === 7 ? '#8e5e22' : '#f0c860'); else rr(g, X - (i > 9 ? 1 : 0), 22 + i, i > 9 ? 3 : 1, 1, i % 2 ? '#e04848' : '#a82838'); }
      }
      [[254, 44, 0], [263, 38, 1], [267, 47, 2], [260, 53, 3]].forEach(([x, y, i]) => { const yy = y + R0(Math.sin(t * 1.3 + i * 1.9) * 2), l = Math.sin(t * 2 + i * 2) > 0.3; rr(g, x, yy, 1, 3, '#4c5a8c'); rr(g, x + 1, yy - 1, 1, 3, l ? '#ffffff' : '#b4c8e8'); rr(g, x + 2, yy, 1, 1, '#d2e2f4'); });
      fall(g, t, 16, '#ffe8a0', { y0: 160, y1: 40, sp: 0.07, w: 1, a: 0.8, seed: 52 }); meteor(g, t, { period: 7, y0: 4, y1: 50 });
    },
  });
  globalThis.Live174bare = bare;
  globalThis.Live174mask = (id) => { const q = W[id]; if (!q) return null; water(id, q[0]); return { m: maskCache[id], box: q.slice(1) }; };

  for (const id of Object.keys(LIVE)) {
    const fn = LIVE[id], prev = Explore.deco[id];
    Explore.deco[id] = (g, t, force) => { if (prev) prev(g, t, force); Amb180.at = force ? null : id; g.save(); try { fn(g, t); } finally { g.restore(); } };
  }
  Village141.live.leige = { back: (g, t) => LIVE.yq2(g, t) };   // 陪鍾晚回天闕的那一段在九霄雷閣裡演，柱子上的閃電照樣在
  globalThis.Live174 = { LIVE, GEARS };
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
      const u = (t * 0.4) % 1; if (u < 0.75) for (let i = 0; i < 4; i++) { const v = u * 1.5 - i * 0.12; if (v > 0 && v < 1) puff(X(2.4 - v * 4.4), Y(9.6 - v * 2.8 + Math.sin(v * 6 + i) * 0.3), 1.2 + v * 2.2, v < 0.35 ? '#ff9a30' : '#7a4030', 0.9 - v * 0.8); }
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
      if (L === 'front') motes(6, 9.6, 14.4, 15, 23, 0.5, ['#f0c850', '#fff0b0'], { sway: 0.2 });
    },
    // 不會到來的明日：砂往頂上那顆星聚過去，快碰到就散掉
    shalai(L) {
      if (L === 'back') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.2, n = 3 + (Math.sin(t * 2 + i * 1.6) > 0 ? 2 : 0); for (let j = 0; j < n; j++) dot(X(12 + Math.cos(a) * (2.6 + j * 0.8)), Y(2.2 + Math.sin(a) * (2.6 + j * 0.8)), j ? '#e8d080' : '#ffffff', 0.9 - j * 0.15); } }
      for (let i = 0; i < 26; i++) { if ((i % 2 === 0) !== (L === 'back')) continue; const u = (t * 0.2 + hash(i)) % 1, s = i % 4 < 2 ? -1 : 1, w = 1 - u; dot(X(12 + s * (w * w * 11 + 2.2) + Math.sin(u * 8 + i) * 0.6), Y(22 - u * 18), i % 3 ? '#f0d878' : '#ffffff', Math.min(1, u * 6) * Math.min(1, w * 5)); }
    },
    // 沙漏之靈：炸開的琉璃碎片停在四周慢慢轉，裂隙透出來的金光一閃一閃
    sisui(L) {
      orbit(L, 9, 12, 13, 12.2, 6.4, 0.3, (x, y, i, a) => glyph(x, y + bob(i, 1.1) * 4, i % 3 ? SHARD2 : SHARD, { 1: '#5a88a8', 2: '#a8dcf0', 3: Math.sin(a * 4 + i) > 0.4 ? '#ffffff' : '#c8ecf8' }), -0.14);
      if (L === 'back') { const b = Math.sin(t * 2.4); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13, n = 4 + (i % 3) + (b > 0.3 ? 2 : 0); for (let j = 0; j < n; j++) dot(X(12 + Math.cos(a) * (8.4 + j * 0.8)), Y(14.8 + Math.sin(a) * (7.4 + j * 0.7)), '#e8b840', 0.75 - j * 0.09); } }
      else motes(9, 8, 16, 15, 23, 0.45, ['#ffd860', '#fff4c0', '#c89030'], { sway: 1.2 });
    },
    // 蝕歲龍：砂順著身子盤旋往上，日曆紙一頁頁被捲走
    shisuilong(L) {
      for (let i = 0; i < 60; i++) { const u = (t * 0.13 + i / 60) % 1, a = u * TAU * 2.2 + i * 0.05, z = Math.sin(a); if ((z > 0) !== (L === 'front')) continue; const R = 10.4 - u * 3; dot(X(12.6 + Math.cos(a) * R + hash(i) * 0.9), Y(22 - u * 21 + z * 1.6 + hash(i * 3) * 0.9), z > 0 ? (i % 3 ? '#f0c050' : '#fff4b8') : '#a87828', Math.min(1, u * 8) * Math.min(1, (1 - u) * 6), i % 9 === 0 ? 2 : 1); }
      if (L === 'front') for (let i = 0; i < 4; i++) { const u = (t * 0.14 + i / 4) % 1; glyph(X(21.6 - u * 8 + Math.sin(u * 7 + i) * 1.6), Y(17 - u * 18 + i * 0.6), Math.sin(t * 3 + i * 2) > 0 ? PAPER : PAPER2, { 1: '#fff0d0', 2: '#a03828' }, Math.min(1, u * 7) * Math.min(1, (1 - u) * 5)); }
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
      wall0(x, y) { const [r, gg, b] = px('q4', x, y); return y < 142 && gg < 56 && b < 118 && r < 92; },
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
      } };

    // ———————————— 狐仙古林：月下狐冢 → 青丘祭壇 ————————————
    const f4 = { name: '狐仙古林・月下狐冢', to: 'f5', f: [234, 88],
      sky(x, y) { if (y > 127 || x < 206) return false; const [r, gg, b] = px('f4', x, y); return y < 98 ? x > 212 || (b > r + 14 && gg < 90) : gg < 62 && b >= r + 4 && !(x > 254 && gg > 48 && y > 100 && r > 60); },
      top(x) { const d = Math.abs(x + 0.5 - 234); return d < 18 ? 88 : 88 + Math.pow(d - 18, 1.22) * 1.05 + (hash(x >> 1, 4) - 0.5) * 3; },
      draw(g, t, u) {
        const o = ease(u), S = once('f4', (v) => {
          paint(v, 196, 80, 282, 128, (x, y) => { const h = f4.top(x); if (y < h) return null; if (y < h + 1.5) return Math.abs(x - 234) < 21 ? '#a89cd0' : '#7868a8'; const n = hash(x >> 2, y >> 1); return ramp(['#54488a', '#443a78', '#363064', '#2a2852'], (y - h) / 46 + (x > 238 ? 0.25 : 0) + (n - 0.5) * 0.3, x, y); });
          // 往上走的石階：越遠越窄，順著山坡彎上去
          for (let j = 0; j < 40; j++) { const q = j / 40, y = 127 - j, w = 11 * Math.pow(1 - q, 1.3) + 2.5, x = 230 + Math.sin(q * 5.2 + 0.4) * 6 * (1 - q * 0.75); R(v, x - w / 2 - 1, y, Math.round(w) + 2, 1, '#2c2858'); R(v, x - w / 2, y, Math.round(w), 1, j % 3 === 0 ? '#e4daf8' : j % 3 === 1 ? '#a89cd0' : '#7468a4'); }
          for (const [x, y] of [[213, 118], [251, 120], [218, 104], [248, 106]]) { R(v, x, y - 5, 2, 5, '#6c6498'); R(v, x - 1, y - 6, 4, 1, '#c8c0e4'); R(v, x, y - 4, 1, 1, '#ffe8a0'); }
          // 祭壇和鼎
          R(v, 218, 86, 24, 3, '#8c84b0'); R(v, 218, 86, 24, 1, '#dcd4f4'); R(v, 221, 83, 18, 3, '#a49cc4'); R(v, 221, 83, 18, 1, '#ece4ff'); R(v, 226, 77, 9, 5, '#a07838'); R(v, 225, 76, 11, 1, '#f0cc70'); R(v, 226, 78, 2, 2, '#e8b850'); R(v, 227, 82, 1, 1, '#6a4c24'); R(v, 233, 82, 1, 1, '#6a4c24'); R(v, 225, 74, 1, 2, '#d8a848'); R(v, 235, 74, 1, 2, '#d8a848');
          for (const x of [219, 241]) { R(v, x, 79, 2, 7, '#7c74a4'); R(v, x - 1, 78, 4, 1, '#c8c0e4'); }
          // 老樹
          for (let y = 62; y < 88; y++) { const w = 2 + (y > 82 ? y - 82 : 0) * 0.7; R(v, 249 - w / 2 + Math.sin(y * 0.22) * 1.6, y, Math.ceil(w) + 1, 1, '#5c3838'); R(v, 249 - w / 2 + Math.sin(y * 0.22) * 1.6, y, 1, 1, '#a0685c'); }
          for (const [cx, cy, rx, ry] of [[250, 56, 18, 7], [240, 62, 11, 5], [260, 62, 11, 5], [250, 50, 11, 5]]) paint(v, 222, 42, 276, 72, (x, y) => { const q = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (q > 1 - hash(x, y) * 0.2) return null; const k = (y - cy) / ry * 0.5 + 0.5 + (x - cx) / rx * 0.15; return ramp(['#6ab890', '#3e8c74', '#2a665c', '#1e4848'], k, x, y); });
        });
        const v = buf(); v.drawImage(S, 0, 0);
        for (const [x, y] of [[236, 68], [243, 70], [256, 70], [264, 67]]) { const s = Math.round(Math.sin(t * 1.4 + x)); R(v, x, y - 3, 1, 3, '#4a3040'); R(v, x - 1 + (s > 0 ? 1 : 0), y, 3, 3, '#e8583c'); R(v, x + (s > 0 ? 1 : 0), y + 1, 1, 1, '#ffe8a0'); }
        flame(v, 220, 78, t, BF); flame(v, 242, 78, t + 1, BF); R(v, 230, 74 - (Math.floor(t * 5) % 3), 1, 3, '#e8e0ff');
        // 沒打開以前只剩一層淡淡的影子
        const inHill = (x, y) => f4.sky(x, y);
        if (u < 1) { const d = v.getImageData(196, 40, 90, 90), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 90, y = Math.floor(i / 360); if (bay(x, y) > o) { const c = q[i] + q[i + 1] + q[i + 2] > 330 ? [92, 88, 146] : [66, 66, 122]; q[i] = c[0]; q[i + 1] = c[1]; q[i + 2] = c[2]; } } v.putImageData(d, 196, 40); }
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
    const h2b = { name: '虎牢古關・甕城', to: 'h3', f: [160, 106],
      in(x, y) { const d = Math.abs(x + 0.5 - 160.5); return y < 129 && d < 21.5 && (y >= 97 || Math.hypot(d, y - 97) < 21.5); },
      draw(g, t, u) {
        const S = once('h2b', (v) => {
          paint(v, 136, 74, 186, 130, (x, y) => ramp(['#240c18', '#421420', '#6a2024', '#963828'], (y - 74) / 42, x, y));
          ell(v, 147, 88, 4, 4, '#ffe8c0'); ell(v, 148.5, 89, 1.2, 1.2, '#e0b890');
          // 白門樓：城牆、樓、兩層屋簷，窗子亮著
          paint(v, 141, 108, 181, 122, (x, y) => ((y - 108) % 4 === 0 || (x + (((y - 108) >> 2) & 1) * 4) % 8 === 0 ? '#3c2c34' : ramp(['#7a5c5c', '#604848', '#4a383e'], (x - 141) / 40, x, y))); for (let x = 141; x < 181; x += 4) R(v, x, 106, 2, 2, '#7a5c5c');
          R(v, 146, 98, 30, 9, '#481818'); for (let x = 148; x < 175; x += 5) { R(v, x, 100, 3, 5, '#ffc860'); R(v, x + 1, 100, 1, 5, '#a85828'); } R(v, 146, 106, 30, 1, '#c04830'); roof(v, 161, 92, 20, 6, '#34384e', '#4c5470', '#e0b050'); R(v, 151, 88, 20, 4, '#5c2020'); for (let x = 153; x < 170; x += 4) R(v, x, 89, 2, 2, '#ffc860'); roof(v, 161, 82, 15, 6, '#3c425c', '#586080', '#f0c868');
          ell(v, 161, 116, 4.5, 5, '#140a0e'); R(v, 157, 116, 9, 6, '#140a0e'); R(v, 157, 109, 9, 2, '#d0a040'); for (const x of [146, 173]) { R(v, x, 109, 4, 9, '#b42c24'); R(v, x + 1, 111, 2, 4, '#f0c050'); }
          paint(v, 136, 122, 186, 130, (x, y) => { const e = (y - 122) / 7, d = Math.abs(x + 0.5 - 161); return d < 5 + e * 14 ? (d > 4 + e * 13 ? '#a88868' : ramp(['#927054', '#785a46', '#604838'], e * 0.6 + hash(x >> 1, y) * 0.3, x, y)) : ((x + y) & 1 ? '#3c2420' : '#46302a'); });
        });
        const o = ease(seg(u, 0.35, 1)), v = buf(); v.drawImage(S, 0, 0);
        flame(v, 153, 121, t, FIRE); flame(v, 169, 121, t + 1, FIRE);
        // 門洞的厚度
        paint(v, 136, 74, 186, 130, (x, y) => { const d = Math.abs(x + 0.5 - 160.5), dd = y >= 97 ? d : Math.hypot(d, y - 97); return dd > 17.5 ? (dd > 20.4 ? '#120a0c' : (y % 6 === 0 ? '#1c1214' : x > 160 ? '#4a3430' : '#302022')) : null; });
        if (o < 1) { const f = 1 - seg(u, 0.3, 0.8); if (f > 0) paint(v, 136, 74, 186, 130, (x, y) => (bay(x, y) < f * (0.94 + Math.sin(x * 0.2 + t + y * 0.17) * 0.12) ? (Math.sin(x * 0.23 + y * 0.3 - t * 0.8) > 0.55 ? '#2a1018' : '#12080c') : null));   // 門後一團黑霧
          const dy = -Math.round(o * 52); for (let x = 141; x < 183; x += 6) { R(v, x, 72 + dy, 2, 54, '#6c6c7a'); R(v, x, 72 + dy, 1, 54, '#a8a8b8'); R(v, x, 126 + dy, 1, 2, '#e0e0ec'); } for (const y of [88, 99, 110, 121]) { R(v, 138, y + dy, 46, 2, '#54545f'); R(v, 138, y + dy, 46, 1, '#8c8c9c'); for (let x = 141; x < 183; x += 6) R(v, x, y + dy, 2, 1, '#d8d8e4'); } }
        else for (let x = 141; x < 183; x += 6) R(v, x, 72, 1, 8, '#a8a8b8');
        clipTo(g, v.canvas, h2b.in, 136, 74, 186, 130);
        // 封門的鐵鍊、銅鎖和軍令封印
        const k = seg(u, 0.1, 0.4), pulse = 0.5 + Math.sin(t * 2.4) * 0.5;
        if (k < 1) { const dn = k * k * 46; for (let i = -21; i < 22; i++) for (const s of [-1, 1]) { const x = 160 + i, y = 104 + s * i * 0.62 + dn * (0.7 + Math.abs(i) / 40); if (y < 132) R(g, x, y, 1, 2, ((i + 60) % 3) ? '#c8a058' : '#4c3414'); }
          const ly = 97 + dn; if (ly < 132) { R(g, 156, ly - 5, 9, 1, '#e8c878'); R(g, 155, ly - 4, 2, 5, '#c89848'); R(g, 164, ly - 4, 2, 5, '#c89848'); R(g, 153, ly, 15, 12, '#5c3c10'); R(g, 154, ly + 1, 13, 10, '#c89038'); R(g, 154, ly + 1, 13, 1, '#ffe8a0'); R(g, 154, ly + 9, 13, 2, '#8a5c1c'); R(g, 159, ly + 3, 3, 3, '#2a1806'); R(g, 160, ly + 6, 1, 3, '#2a1806'); } }
        if (u < 0.3) { const q = 1 - u / 0.3; for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; if (hash(i, Math.floor(t * 6)) < (0.45 + pulse * 0.4) * q) R(g, 160.5 + Math.cos(a) * 18, 103 + Math.sin(a) * 18, 1, 1, i % 4 ? '#ff5030' : '#ffd080'); } }
        if (o > 0) paint(g, 100, 130, 220, 168, (x, y) => { const e = (y - 130) / 38, d = Math.abs(x + 0.5 - 160) / (20 + e * 36); return d < 1 && bay(x, y) < (1 - e) * (1.05 - d) * o * 0.85 ? (e < 0.4 ? '#a05c34' : '#6a4028') : null; });
      } };

    // ———————————— 孤峰劍冢：洗劍池 → 劍心崖 ————————————
    const j2b = { name: '孤峰劍冢・洗劍池', to: 'j3', f: [112, 66],
      sky(x, y) { if (y > 96) return false; const [r, gg, b] = px('j2b', x, y); return y < 62 ? x < 143 || y < 56 : b > r + 24 && r < 58 && gg < 92; },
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
        paint(g, 88, 90, 232, 150, (x, y) => { const d = gx2b.d(x, y); return d >= 1 && d < 1.055 ? (x < 160 ? '#c8c4ac' : '#8c9088') : d >= 1.055 && d < 1.09 ? '#4c5c58' : null; });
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
    // 渾天儀：r 半徑，兩三圈環慢慢轉
    const orrery = (g, cx, cy, r, t, blue) => { const c = ['#8a6428', '#e8c058', '#fff0b0']; for (const [sq, rot, col] of [[1, 0, c[1]], [0.38, 0.2, c[1]], [0.38, -0.9 + Math.sin(t * 0.3) * 0.2, c[0]], blue ? [0.7, 0.9, '#7c90e0'] : [0.3, Math.PI / 2, c[1]]]) { const n = Math.ceil(r * 7); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, X = Math.cos(a) * r * (sq < 1 ? 0.94 : 1), Y = Math.sin(a) * r * sq, cs = Math.cos(rot), sn = Math.sin(rot); R(g, cx + X * cs - Y * sn, cy + X * sn + Y * cs, 1, 1, i % 9 === Math.floor(t * 6) % 9 ? c[2] : col); } } ell(g, cx, cy, 2.6, 2.6, '#ffe89c'); R(g, cx - 1, cy - 1, 2, 2, '#ffffff'); };
    const arch = (cx, y0, y1, hw) => (x, y) => { const d = Math.abs(x + 0.5 - cx); return y < y1 && d < hw && (y >= y0 + hw ? true : Math.hypot(d, y - y0 - hw) < hw); };

    // —— 後山礦坑底層：岩漿瀑布擋住岩廊盡頭，往兩邊分開後看到大熔爐 ——
    FAR.q6b = { name: '後山礦坑底層', to: 'q7', f: [160, 104],
      in(x, y) { const v = (y - 58) / 86; if (v < 0 || y > 141) return false; return Math.abs(x + 0.5 - 160) < 50 * Math.pow(cl(v * 2.4), 0.5) + (hash(Math.floor(y / 5), x < 160 ? 2 : 3) - 0.5) * 5; },
      draw(g, t, u) { const o = ease(seg(u, 0.1, 1)), v = buf(), I = FAR.q6b.in; v.drawImage(mini('q7', 80, 28, 160, 116, 0.72, 102, 58), 0, 0);
        paint(v, 100, 138, 220, 142, () => '#ffb840'); const gw = Math.max(0, o * 58);
        paint(v, 100, 56, 220, 142, (x, y) => { const d = Math.abs(x + 0.5 - 160), e = gw - Math.sin(y * 0.16 + t * 2) * 2 * (o > 0 ? 1 : 0); if (d < e) return null; if (d < e + 1.6 && o > 0) return '#fff4b0'; const n = Math.sin(x * 0.55) * 0.5 + Math.sin(x * 0.21 + 2) * 0.5 + Math.sin(x * 0.33 + y * 0.09 - t * 5) * 0.5 + Math.sin(y * 0.21 + x * 0.8 - t * 7) * 0.25, Y2 = y - t * 9, crust = Math.sin(x * 0.62 + Math.sin(Y2 * 0.11) * 1.6) + Math.sin(Y2 * 0.13 + Math.floor(x / 7) * 2.3) + Math.sin(Y2 * 0.31 + x * 0.4) * 0.5 > 1.45; return crust ? (bay(x, y) > 0.5 ? '#5a1c10' : '#3c100c') : ramp(['#fff0a0', '#ffc048', '#f88424', '#d04a14', '#8c2610'], 0.52 - n * 0.32, x, y); });
        paint(g, 98, 50, 222, 142, (x, y) => (!I(x, y) && (I(x - 4, y) || I(x + 4, y) || I(x, y + 4)) ? (I(x - 2, y) || I(x + 2, y) || I(x, y + 2) ? '#f09040' : '#6a2418') : null));
        clipTo(g, v.canvas, I, 98, 56, 222, 142); spill(g, 160, 142, 172, 46, 78, ['#f08a34', '#a04020'], 0.4 + o * 0.6); } };

    // —— 荒山古墓底層：河面的陰霧和一排青燈，散開後對岸有牌坊、渡船 ——
    FAR.g7b = { name: '荒山古墓底層', to: 'g8', f: [170, 92],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('g7b', (s) => {
        paint(s, 118, 96, 224, 113, (x, y) => (y >= 104 - Math.cos((x - 171) / 53 * Math.PI / 2) * 8 + hash(x >> 1, 3) * 1.4 ? (y > 109 ? '#0c2426' : '#143438') : null));
        for (const x of [152, 186]) { R(s, x, 74, 4, 34, '#8a9088'); R(s, x, 74, 1, 34, '#c8d0c4'); R(s, x + 3, 74, 1, 34, '#4c5450'); R(s, x - 1, 105, 6, 4, '#a8b0a4'); }
        R(s, 148, 77, 46, 3, '#d8a840'); R(s, 148, 79, 46, 1, '#7a5620'); R(s, 152, 83, 38, 2, '#b88830'); R(s, 164, 76, 14, 9, '#123034'); R(s, 164, 76, 14, 1, '#f0cc68'); R(s, 164, 84, 14, 1, '#f0cc68'); R(s, 164, 76, 1, 9, '#f0cc68'); R(s, 177, 76, 1, 9, '#f0cc68'); for (const x of [167, 172]) { R(s, x, 78, 3, 1, '#a0f0d0'); R(s, x + 1, 78, 1, 5, '#a0f0d0'); R(s, x, 81, 3, 1, '#a0f0d0'); }
        roof(s, 171, 66, 30, 10, '#2c6464', '#4c8c84', '#f0cc68'); R(s, 158, 64, 27, 1, '#f0cc68'); R(s, 157, 62, 2, 3, '#f0cc68'); R(s, 184, 62, 2, 3, '#f0cc68');
        }), 0, 0);
        for (const x of [146, 196]) { const s = Math.round(Math.sin(t * 1.4 + x)); R(v, x, 76, 1, 5, '#4c5450'); R(v, x - 2 + s, 81, 5, 5, '#2c9c7c'); R(v, x - 1 + s, 82, 3, 3, '#c8ffe4'); }
        { const x = 128 + Math.sin(t * 0.4) * 2, y = 113 + Math.round(Math.sin(t * 1.3)); for (let i = 0; i < 26; i++) R(v, x + i, y + (i < 3 || i > 22 ? -1 : 1), 1, i < 3 || i > 22 ? 2 : 3, i % 5 ? '#94603c' : '#c08a58'); ell(v, x + 13, y, 6, 4, '#4c5c50'); R(v, x + 9, y - 3, 6, 1, '#7c9080'); R(v, x + 24, y - 8, 1, 8, '#8a6040'); R(v, x + 23, y - 7, 3, 4, '#a0ffe0'); }
        if (o < 1) { const d = v.getImageData(110, 55, 120, 66), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 120, y = Math.floor(i / 480); if (bay(x, y) > o) { q[i] = 18; q[i + 1] = 60; q[i + 2] = 62; } } v.putImageData(d, 110, 55); }
        g.drawImage(v.canvas, 0, 0); mist(g, 88, 50, 256, 124, 171, 92, 80, 34, ['#d4f4e4', '#8ccab8', '#4c8c84', '#2a5c5c'], t, o, null, 1);
        for (let i = 0; i < 7; i++) { const k = i / 6, X = 171 + (i - 3) * 19, Y = 108 - Math.sin(k * Math.PI) * 5, ex = [92, 214, 108, 200, 124, 188, 140][i], ey = [150, 150, 140, 139, 131, 130, 123][i], x = X + (ex - X) * o, y = Y + (ey - Y) * o + Math.round(Math.sin(t * 1.5 + i) * 1); if (o < 0.5 && i < 6) line(g, X, Y, X + 19, 108 - Math.sin((k + 1 / 6) * Math.PI) * 5, '#2c6c60'); R(g, x - 2, y - 7, 5, 6, '#1c7c68'); R(g, x - 1, y - 6, 3, 4, i % 2 ? '#a0ffe0' : '#8cd0ff'); R(g, x - 3, y - 1, 7, 1, '#a07838'); R(g, x - 1, y - 8, 3, 1, '#d8b050'); if (o > 0.8) R(g, x - 2, y + 1, 5, 1, '#4cb8a0'); } } };

    // —— 狐仙古林底層：湖對岸一整排冰牆，碎掉後看到雪庭裡的狐祠 ——
    FAR.f6b = { name: '狐仙古林底層', to: 'f7', f: [156, 84],
      draw(g, t, u) { const o = ease(seg(u, 0.2, 1)), v = buf(); v.drawImage(once('f6b', (s) => {
        for (let i = 0; i < 4; i++) { R(s, 128 - i * 3, 97 + i * 2, 57 + i * 6, 2, i % 2 ? '#a8c4e4' : '#e4f2ff'); } R(s, 134, 72, 45, 26, '#1c2c54'); for (const x of [135, 145, 164, 174]) { R(s, x, 74, 4, 24, '#b83c30'); R(s, x, 74, 1, 24, '#f08060'); R(s, x + 3, 74, 1, 24, '#701c20'); R(s, x - 1, 96, 6, 2, '#c8dcf0'); } R(s, 133, 73, 47, 2, '#d8b050');
        roof(s, 156.5, 62, 31, 12, '#5878a8', '#7c9cc8', '#f0d078'); paint(s, 124, 58, 190, 70, (x, y) => { const d = Math.abs(x + 0.5 - 156.5) / 31; return d < 1 && y >= 61 + Math.pow(d, 0.7) * 8 && y < 64.5 + Math.pow(d, 0.7) * 8 + hash(x >> 1, 3) * 2 ? '#f4faff' : null; }); R(s, 148, 60, 17, 2, '#ffffff'); for (const x of [122, 187]) { R(s, x, 90, 4, 9, '#8ca4c8'); R(s, x, 90, 4, 2, '#ffffff'); R(s, x + 1, 93, 2, 2, '#a0e8ff'); } }), 0, 0);
        flame(v, 157, 97, t, ['#58a8ff', '#f0ffff']); flame(v, 155, 96, t + 0.3, ['#3c7cf0', '#a8e8ff']); flame(v, 159, 96, t + 0.7, ['#3c7cf0', '#a8e8ff']); paint(v, 149, 84, 165, 97, (x, y) => (bay(x, y) < 0.3 && Math.hypot(x - 157, y - 95) < 9 && Math.hypot(x - 157, y - 95) > 4 ? '#3c6cc0' : null));
        g.drawImage(v.canvas, 0, 0);
        // 冰牆：一根一根的冰柱，裂開之後往下沉
        const C = ['#ffffff', '#c8f0ff', '#88c8f0', '#5090d0', '#305c9c'], sh = u > 0 && u < 0.25 ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
        if (o < 1) for (let i = 0; i < 17; i++) { const cx = 108 + i * 6.2 + sh, w = 5 + hash(i, 3) * 3, h = 34 + hash(i, 1) * 20 - Math.abs(i - 8) * 2.2, dy = cl(o * 1.5 - hash(i, 9) * 0.5) * 62, lean = (i - 8) * 0.09; paint(g, Math.floor(cx - 14), 40, Math.ceil(cx + 14), 107, (x, y) => { const k = 107 - y + dy; if (k > h + 0) return null; const c = x + 0.5 - cx - lean * k, ww = k > h - 9 ? w * (h - k) / 9 : w; if (Math.abs(c) > ww) return null; return Math.abs(c) > ww - 1 ? (c < 0 ? C[1] : C[4]) : c < -ww * 0.35 ? C[(y + i * 5) % 17 < 2 ? 0 : 1] : c < ww * 0.3 ? C[2] : C[3]; }); }
        if (u < 0.3) ward(g, 156, 82, 19, ['#ffffff', '#e8fcff', '#a8e0ff'], t, 1 - u / 0.3);
        if (o > 0 && o < 1) for (let i = 0; i < 30; i++) { const k = (o * 1.3 + hash(i, 1) * 0.5) % 1; R(g, 156 + (hash(i, 2) - 0.5) * (80 + k * 40), 96 - Math.sin(k * 3) * 30 + k * 16, 2, 2, i % 2 ? '#ffffff' : '#a8e0ff'); }
        if (o > 0.6) for (let i = 0; i < 6; i++) flame(g, 156 + (i % 2 ? 1 : -1) * (9 + i * 4.5), 112 + i * 5.5, t + i, BF); } };

    // —— 偃師地宮深層：渠道下面一道青銅水閘門，轉開後看到工坊 ——
    FAR.y2b = { name: '偃師地宮・千機水閘', to: 'y3', f: [109, 100],
      draw(g, t, u) { const v = buf(), x0 = 86, x1 = 132, y0 = 62, y1 = 138, o = ease(seg(u, 0.3, 1)), a = seg(u, 0, 0.4) * Math.PI; v.drawImage(mini('y3', 142, 22, 112, 126, 0.42, 86, 64), 0, 0); paint(v, 86, 117, 132, 138, (x, y) => ramp(['#6a4a30', '#4a3220', '#2c1c14'], (y - 117) / 21 + (Math.floor((x - 109) / (0.5 + (y - 117) * 0.09) / 8) & 1) * 0.2, x, y)); paint(v, 86, 62, 132, 66, () => '#2a1c14'); flame(v, 118, 84, t, FIRE); flame(v, 121, 83, t + 0.5, FIRE);
        const mid = 100, d = Math.round(o * 40); paint(v, x0, y0, x1, y1, (x, y) => { const up = y < mid, Y = up ? y + d : y - d; if (up ? Y >= mid : Y < mid) return null; if (up ? Y > mid - 3 : Y < mid + 2) return (x + 1) % 6 < 3 ? '#e0b058' : '#5c3c18'; const r = Math.hypot(x + 0.5 - 109, Y - mid); if (r < 16) return null; const X = x - x0, e = X < 3 || X > 42; if (e) return X % 2 ? '#8a6230' : '#b88840'; if (Y % 13 === 0) return '#3c2814'; if (Y % 13 === 1) return '#c89850'; if (Y % 13 === 7 && X % 10 === 6) return '#ffe09a'; return ramp(['#8c6c40', '#6c5230', '#4c3a24'], X / 46 + (hash(x >> 1, Y >> 1) - 0.5) * 0.3, x, y); });
        if (o < 0.95) { const f = 1 - o, gy = mid; paint(v, x0, y0, x1, y1, (x, y) => { const up = y < gy, Y = up ? y + d : y - d; if (up ? Y >= gy : Y < gy) return null; const dx = x + 0.5 - 109, dy = Y + 0.5 - gy, r = Math.hypot(dx, dy), q = Math.atan2(dy, dx) + a + (u > 0 ? 0 : Math.sin(t * 0.8) * 0.03), tooth = Math.cos(q * 12) > 0 ? 17 : 14.5; if (r > tooth) return null; if (r > tooth - 1) return '#4a3014'; if (r > 11) return dx + dy < 0 ? '#e8bc64' : '#a87834'; if (r > 10) return '#4a3014'; if (r < 3.5) return r < 2 ? '#a0f8ff' : '#2c90a8'; return Math.abs(Math.sin(q * 2)) < 0.28 ? '#c89848' : '#1c1410'; }); }
        R(g, 81, 57, 56, 5, '#8a6230'); R(g, 81, 57, 56, 1, '#f0cc78'); R(g, 81, 61, 56, 1, '#3c2814'); for (const x of [81, 132]) { R(g, x, 62, 5, 77, '#7a5628'); R(g, x, 62, 1, 77, '#d8a850'); R(g, x + 4, 62, 1, 77, '#3c2814'); for (let y = 68; y < 136; y += 12) R(g, x + 1, y, 3, 2, '#ffe09a'); }
        g.drawImage(v.canvas, x0, y0, 46, y1 - y0, x0, y0, 46, y1 - y0); for (const x of [91, 127]) R(g, x, 53, 3, 4, Math.sin(t * 3 + x) > 0 || u > 0.4 ? (u > 0.4 ? '#80ffe0' : '#ff6040') : '#7a2c1c'); spill(g, 109, 150, 174, 22, 44, ['#c07838', '#6a4428'], o); } };

    // —— 偃師地宮底層：蜂蠟封住的六角門，一格一格退開後看到天樞中樞 ——
    FAR.y4b = { name: '偃師地宮底層', to: 'y5', f: [160, 84],
      in(x, y, r = 40) { const dx = Math.abs(x + 0.5 - 160), dy = Math.abs(y + 0.5 - 82); return dx < r * 0.94 && dx * 0.5 + dy * 0.866 < r * 0.94; },
      draw(g, t, u) { const I = FAR.y4b.in, v = buf(); v.drawImage(mini('y5', 62, 12, 142, 140, 0.62, 116, 40), 0, 0);
        ring(v, 160, 76, 21, '#5a4a38'); paint(v, 134, 50, 186, 102, (x, y) => { const d = Math.hypot(x + 0.5 - 160, y + 0.5 - 76); return d < 4 ? '#e8ffff' : d < 6 ? '#70f0ff' : d < 25 && bay(x, y) < (1 - d / 25) * (0.6 + Math.sin(t * 2) * 0.12) ? '#2c8c9c' : null; }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 0.6; line(v, 160 + Math.cos(a) * 9, 76 + Math.sin(a) * 9, 160 + Math.cos(a) * 15, 76 + Math.sin(a) * 15, i % 2 ? '#50e0f0' : '#d8a850'); } R(v, 140, 108, 40, 3, '#c89848'); R(v, 140, 108, 40, 1, '#ffe09a'); R(v, 144, 111, 32, 4, '#6a4a28');
        for (let i = 0; i < 9; i++) { const q = (t * 0.5 + i / 9) % 1; R(v, 122 + q * 76, 109 + (i % 3) * 4, 5, 1, '#50e0f0'); }
        { const r0 = 7, H = r0 * 1.732; for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) { const cx = 160 + (col + (row & 1) / 2) * r0 * 2, cy = 82 + row * H, ds = Math.hypot(cx - 160, cy - 82) / 44, k = seg(u, 0.1 + ds * 0.45, 0.5 + ds * 0.45), r = r0 * (1 - k), h = hash(col + 9, row + 9); if (k >= 1 || ds > 1.15) continue; const gl = Math.sin(t * 1.3 + h * 7) > 0.5;
          paint(v, Math.floor(cx - r - 1), Math.floor(cy - r * 1.2 - 1), Math.ceil(cx + r + 1), Math.ceil(cy + r * 1.2 + 1), (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, m = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.866); if (m > r) return null; if (m > r - 1.1) return '#7a4412'; if (m > r - 2.2) return dx + dy < 0 ? '#ffe490' : '#b06c18'; return dy < -r * 0.2 ? (gl ? '#ffd870' : '#f4b840') : h > 0.55 ? '#e89c28' : '#d88820'; }); } }
        paint(g, 112, 34, 208, 130, (x, y) => (I(x, y, 47) && !I(x, y, 41) ? (I(x, y, 42.4) ? '#3c2410' : I(x, y, 45.4) ? (x + y < 242 ? '#e8b850' : '#a87430') : '#5c3a14') : null)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, X = 160 + Math.cos(a) * 41 * Math.cos(0) * 0.98, Y = 82 + Math.sin(a) * 43; void a; if (i % 3) { R(g, X - 2, Y - 1, 4, 4, '#ffe09a'); R(g, X - 1, Y, 2, 2, u > 0.5 ? '#50f0ff' : '#c04020'); } }
        clipTo(g, v.canvas, (x, y) => I(x, y, 41), 118, 40, 202, 126); if (u < 0.35) ward(g, 160, 82, 24, ['#7a3c10', '#fff4c0', '#ffe080'], t, 1 - u / 0.35); spill(g, 160, 126, 168, 24, 58, ['#4cc0c8', '#2c6c74'], ease(seg(u, 0.4, 1))); } };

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
        paint(v, 262, 0, 314, 42, (x, y) => { const d = Math.hypot(x - 288, y - 19); return d < 26 && bay(x, y) < (1 - d / 26) * 0.55 ? '#5c4c9c' : null; }); orrery(v, 288, 19, 16, t, false); g.drawImage(v.canvas, 0, 0);
        if (o > 0.5) for (let x = 200; x < 262; x += 3) if (Math.sin(x * 0.3 - t * 4) > 0.3) R(g, x, 90 - (x - 200) * 0.45 - 13, 1, 1, '#ffe8a0');
        mist(g, 208, 0, 320, 88, 282, 32, 62, 46, ['#e8dcff', '#a894e8', '#6c58b8', '#40348a'], t, o, null, 1.05);
        const S = [[238, 40], [252, 24], [268, 34], [280, 16], [296, 26], [308, 12], [300, 46], [276, 52]], b = 1 - seg(u, 0, 0.45); if (b > 0) { for (let i = 0; i < S.length; i++) { const A = S[i], B = S[(i + 1) % S.length], m = 24; for (let j = 0; j < m; j++) if (hash(i, j) < b) R(g, A[0] + (B[0] - A[0]) * j / m, A[1] + (B[1] - A[1]) * j / m, 1, 1, '#fff0c0'); const p = Math.sin(t * 3 + i) > 0 ? 2 : 1; R(g, A[0] - p, A[1], p * 2 + 1, 1, '#ffffff'); R(g, A[0], A[1] - p, 1, p * 2 + 1, '#ffffff'); } } } };

    // —— 摘星台底層：天上落下來的星瀑，分開後遠處浮著斷岸和渾天儀 ——
    FAR.x4b = { name: '摘星台底層', to: 'x5', f: [150, 72],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('x4b', (s) => { const isl = (cx, y, w, h) => paint(s, cx - w, y, cx + w, y + h + 3, (x, yy) => { const d = Math.abs(x + 0.5 - cx) / w; if (yy < y + 2) return yy === y ? '#ffffff' : '#c0b4e4'; return yy < y + 2 + h * (1 - Math.pow(d, 1.5)) - hash(x >> 1, 4) * 3 ? ramp(['#6c60a4', '#4a4080', '#2e285c'], (yy - y) / h + (x > cx ? 0.2 : 0), x, yy) : null; }); isl(150, 88, 34, 20); Lair201.x5far(s, FAR._); isl(198, 66, 11, 11); isl(208, 90, 7, 7); for (let x = 118; x < 182; x += 6) R(s, x, 84, 2, 4, '#e8e0ff'); R(s, 118, 84, 65, 1, '#ffffff'); for (const x of [122, 176]) { R(s, x, 80, 4, 4, '#d8d0f4'); R(s, x + 1, 81, 2, 2, '#ffe8a0'); } }), 0, 0);
        paint(v, 116, 32, 184, 88, (x, y) => { const d = Math.hypot(x - 150, y - 62); return d < 32 && bay(x, y) < (1 - d / 32) * 0.55 ? '#40409c' : null; }); orrery(v, 150, 62, 19, t, true);
        Lair201.x5farLive(v, t, o, FAR._); for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; if (q < 0.5) for (let j = 0; j < 7; j++) R(v, 205 - q * 60 - i * 34 + j * 2, 34 + q * 44 - j * 2, 2, 1, j < 2 ? '#ffffff' : j < 4 ? '#ffe8a0' : '#6c78c8'); }
        if (o > 0) g.drawImage(v.canvas, 0, 0); const gw = o * 72;
        if (o < 1) paint(g, 84, 0, 216, 118, (x, y) => { const c = x + 0.5 - 150, d = Math.abs(c), w = 58 + Math.sin(y * 0.09) * 3 + y * 0.05; if (d > w || d < gw + Math.sin(y * 0.14 - t * 3) * 2 * (o > 0 ? 1 : 0)) return null; const e = (w - d) / 14, n = Math.sin(x * 0.5) + Math.sin(x * 0.23 + 1) + Math.sin(x * 0.9 + y * 0.07 - t * 4) * 0.7; if (bay(x, y) > e * 1.1 * (1 - o * 0.6)) return null; if (hash(x, Math.floor(y / 3 - t * 9)) > 0.965) return '#ffffff'; return ramp(['#dcecff', '#9cbcf8', '#6080dc', '#3c50a8', '#263478'], 0.6 - n * 0.2, x, y); });
        for (let i = 0; i < 26; i++) { const q = (t * 0.8 + hash(i, 4)) % 1; if (o < 0.9) R(g, 150 + (hash(i, 1) - 0.5) * 130, 116 - Math.sin(q * 3) * 7, 2, 1, i % 2 ? '#ffffff' : '#9cbcf8'); }
        if (o > 0.4) for (let y = 118; y < 156; y++) { const w = 4 + (y - 118) * 0.5 + Math.sin(y * 1.1 + t * 2) * 3; if ((y + Math.floor(t * 3)) % 3) R(g, 150 - w / 2, y, w, 1, '#7484cc'); if (hash(y, Math.floor(t * 4)) > 0.45) R(g, 148 + Math.sin(y * 2 + t * 3) * 2, y, 4, 1, '#e8cc80'); } } };

    // —— 虎牢古關底層：血色陣旗和戰霧，散掉後看到中軍帳和大鼓 ——
    FAR.h4b = { name: '虎牢古關底層', to: 'h5', f: [201, 98],
      sky(x, y) { if (y > 128 || x < 166 || x > 230) return false; const [r, gg, b] = px('h4b', x, y); return y < 72 || !(x < 173 && gg > 55 && b > 30 && y > 90 && r - gg < 70) ; },
      draw(g, t, u) { const o = ease(u), v = buf(), A = FAR.h4b.sky; v.drawImage(once('h4b', (s) => Lair201.h5far(s, FAR._)), 0, 0); Lair201.h5farLive(v, t, FAR._);
        if (o < 1) { const d = v.getImageData(160, 60, 80, 70), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3]) { const x = (i / 4) % 80, y = Math.floor(i / 320); if (bay(x, y) > o) { q[i] = 92; q[i + 1] = 24; q[i + 2] = 20; } } v.putImageData(d, 160, 60); }
        clipTo(g, v.canvas, A, 164, 60, 238, 128); mist(g, 156, 50, 246, 128, 201, 94, 44, 40, ['#ffb070', '#d84c30', '#8c2020', '#4c1018'], t, o, (x, y) => A(x, y) || y < 86, 0.95);
        const k = seg(u, 0.05, 0.6); if (k < 1) for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, x = 201 + s * (i % 2 ? 7 : 20), dy = k * k * 60, X1 = x + s * -13 * (1 - k * 1.6); for (let j = 0; j < 62; j++) { const q = j / 62, X = x + (X1 - x) * q, Y = 128 - j + dy; if (Y < 128) R(g, X, Y, 2, 1, j > 55 ? '#f0f4ff' : j > 52 ? '#d83028' : j % 9 === 0 ? '#f0c860' : '#7a4a28'); } }
        if (u < 0.3) ward(g, 201, 92, 20, ['#fff0c0', '#ff7040', '#ffb060'], t, 1 - u / 0.3); } };

    // —— 流霞仙島深層：瀑布像簾子往兩邊分開，裡面是瑤池 ——
    FAR.w2b = { name: '流霞仙島・飛霞瀑', to: 'w3', f: [160, 92],
      draw(g, t, u) { const o = ease(seg(u, 0.1, 1)), I = arch(159.5, 44, 137, 26), v = buf(); v.drawImage(mini('w3', 108, 18, 104, 142, 0.66, 125, 44), 0, 0); ell(v, 173, 62, 5, 5, '#fff4d8'); ell(v, 175, 63, 1.2, 1.2, '#e0d0b0');
        for (let i = 0; i < 6; i++) R(v, 138 + (i * 13) % 44, 124 + (i % 4) * 3, 5, 1, Math.sin(t * 2 + i) > 0 ? '#ffffff' : '#a8e0ff'); const gw = o * 23;
        const fall = (x, y) => { const n = Math.sin(x * 0.7) * 0.6 + Math.sin(x * 0.31 + 1) * 0.6 + Math.sin(x * 0.45 + y * 0.1 - t * 7) * 0.7; return ramp(['#fff8f0', '#ffd8d0', '#f8a8a8', '#d87c8c', '#a85870'], 0.5 - n * 0.26, x, y); };
        if (o > 0) clipTo(g, v.canvas, I, 132, 44, 188, 137);
        paint(g, 131, 40, 189, 138, (x, y) => { const d = Math.abs(x + 0.5 - 159.5); if (!I(x, y)) return o > 0 && d < 28 && y > 41 && (I(x + 2, y) || I(x - 2, y) || I(x, y + 2)) ? (bay(x, y) < 0.7 ? '#ffffff' : '#ffd8d0') : null; const e = gw * (0.75 + 0.25 * cl((y - 44) / 40)) + Math.sin(y * 0.2 - t * 4) * 1.4 * (o > 0 ? 1 : 0); if (o > 0 && d < e) return null; if (o > 0 && d < e + 1.4) return '#ffffff'; return fall(x, y); });
        if (u < 0.4) { const b = 1 - u / 0.4; paint(g, 134, 60, 186, 122, (x, y) => { const d = Math.hypot(x + 0.5 - 160, y + 0.5 - 90); return d < 22 && bay(x, y) < (1 - d / 24) * 0.7 * b ? '#c04c80' : null; }); ward(g, 160, 90, 22, ['#fff4d0', '#ffffff', '#ffe08c'], t, b); }
        for (let i = 0; i < 22; i++) { const q = (t * 0.7 + hash(i, 3)) % 1; R(g, 160 + (hash(i, 1) - 0.5) * 66, 138 - Math.sin(q * 3) * 8, 2, 1, i % 2 ? '#ffffff' : '#ffd8d0'); } spill(g, 160, 150, 176, 30, 54, ['#b088d8', '#6c4c88'], o); } };

    // —— 流霞仙島底層：雲海和金光蓋住天頂，散開後看到天宮 ——
    FAR.w4b = { name: '流霞仙島底層', to: 'w5', f: [160, 39],
      sky(x, y) { if (y < 44) return true; const [r, gg, b] = px('w4b', x, y); return y < 66 && b > 150 && r > 110 && gg > 125; },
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
      draw(g, t, u) { const o = ease(u), v = buf(), cx = 126, cy = 78, W = 50; v.drawImage(mini('gx5', 90, 34, 140, 92, 0.74, 74, 44), 0, 0);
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

    // —— 鏡淵底層：林子盡頭像一張還沒畫的白紙，墨暈開才有遠山和日輪 ——
    FAR.jy4b = { name: '鏡淵底層', to: 'jy5', f: [160, 84],
      in(x, y) { const d = Math.hypot((x + 0.5 - 160) / 48, (y - 86) / 36); if (y > 114 || d > 1) return false; if (d + (bay(x, y) - 0.5) * 0.34 > 0.9) return false; const [r] = px('jy4b', x, y); return !(r < 176 && (x < 112 || x > 214)); },
      draw(g, t, u) { const o = ease(u) * 1.25, I = FAR.jy4b.in, v = buf(); v.drawImage(mini('jy5', 92, 22, 136, 112, 0.72, 111, 48), 0, 0); const cy = 80, p = 0.5 + 0.5 * Math.sin(t * 1.4); ring(v, 160, cy - 3, 25 + p * 2, '#ffffff', 0.7);
        const bl = (x, y) => Math.hypot((x - 160) / 50, (y - 86) / 38) + Math.sin(Math.atan2(y - 86, x - 160) * 5 + 1) * 0.07 + Math.sin(Math.atan2(y - 86, x - 160) * 11 + t * 0.6) * 0.035 + (hash(x >> 1, y >> 1) - 0.5) * 0.05;
        paint(g, 110, 48, 210, 115, (x, y) => (I(x, y) ? (bay(x, y) < 0.12 ? '#e8e8ea' : '#f8f8f6') : null)); if (o > 0) clipTo(g, v.canvas, (x, y) => I(x, y) && bl(x, y) < o, 110, 48, 210, 115);
        paint(g, 108, 46, 212, 116, (x, y) => { if (!I(x, y)) return null; const d = bl(x, y) - o; if (o > 0 && o < 1.2 && d > -0.05 && d < 0.11) return d < 0.02 ? '#2c3040' : bay(x, y) < 0.7 - d * 5 ? '#70788c' : '#c0c4d0'; return null; });
        if (u < 0.35) { const b = 1 - u / 0.35; ward(g, 160, 84, 24, ['#7c8498', '#a0a8b8', '#c4c8d4'], t, b); const a = t * 0.8; for (let i = 0; i < 26; i++) R(g, 160 + Math.cos(a - i * 0.09) * 29, 84 + Math.sin(a - i * 0.09) * 27, i < 8 ? 2 : 1, i < 8 ? 2 : 1, i < 14 ? '#3c4254' : '#8c94a8'); } } };

    // —— 雲海天闕：廊外雷雲翻滾，散開後看到望更樓：沒有點燈的空樓，樓頂是空的木架 ——
    FAR.yq2b = { name: '雲海天闕・漏刻長廊', to: 'yq3', f: [195, 70],
      in(x, y) { return x > 166 && x < 222 && y > 25 && y < 133; },
      gap: () => once('yq2b_gap', (s) => { for (let y = 26; y < 133; y++) for (let x = 167; x < 222; x++) { const [r, gg, b] = px('yq2b', x < 180 ? x : 168 + ((x - 168) % 12), y); R(s, x, y, 1, 1, `rgb(${r},${gg},${b})`); } }),
      draw(g, t, u) { const o = ease(u), I = FAR.yq2b.in, v = buf(); g.drawImage(FAR.yq2b.gap(), 0, 0); v.drawImage(once('yq2b', (s) => {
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
        clipTo(g, v.canvas, I, 166, 26, 223, 133); mist(g, 98, 26, 292, 130, 195, 68, 78, 54, ['#b8b0e8', '#7468b8', '#443c80', '#241f50'], t, o, (x, y) => { if (y < 26) return false; if (I(x, y)) return true; const [r, gg, b] = px('yq2b', x, y); return b > r && !(r > 150 && gg > 150); }, 1.15);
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
  who: null, st: new WeakMap(), sheets: {},
  RIG: {
    _any: { k: 'still', ft: 23 },
    angler: { k: 'fish', ft: 19, hd: [[13, 12, 3, 13, 5]], tl: [[17, 13, 25, 13, 4]], am: [[11, 9, 4, 6, 2.6]] },
    armill: { k: 'still', ft: 20, root: 1, am: [[12, 15, 12, 0, 9]] },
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
    clockturtle: { k: 'beast', ft: 23, slow: 1, hd: [[8, 17, 0, 16, 2.6]], cl: [[13, 12, 12, 2, 3.4]], lf: [[7, 20, 6, 23.5, 2]], lb: [[17, 20, 18, 23.5, 2]] },
    cloud: { k: 'float', ft: 23, cl: [[12, 16, 12, 24, 5]], tl: [[17, 9, 22, 7, 3]] },
    dog: { k: 'beast', ft: 23.5, hd: [[9, 12, 0, 11, 4.4]], tl: [[18, 12, 24, 7, 2.2]], lf: [[7, 16, 6, 24, 1.8]], lb: [[19, 16, 20, 24, 2]] },
    fox: { k: 'beast', ft: 23.5, hd: [[9, 12, 0, 11, 4.4]], tl: [[17, 13, 23, 0, 3.8]], lf: [[8, 17, 7, 24, 1.8]], lb: [[18, 17, 18, 24, 2]] },
    horse: { k: 'beast', ft: 23.5, hd: [[10, 12, 2, 3, 4.6]], tl: [[20, 11, 25, 17, 2.6]], lf: [[7, 15, 6, 24, 1.7]], lb: [[20, 15, 21, 24, 1.9]] },
    lizard: { k: 'beast', ft: 23, hd: [[8, 15, 0, 15, 3]], tl: [[17, 15, 24, 8, 2.8]], lf: [[7, 18, 6, 23, 1.7]], lb: [[17, 18, 18, 23, 1.8]] },
    rat: { k: 'beast', ft: 23.5, quick: 1, hd: [[10, 16, 1, 17, 3.6]], tl: [[18, 18, 23, 9, 2.4]], lf: [[9, 20, 9, 23.5, 1.6]], lb: [[18, 20, 18, 23.5, 1.7]] },
    rabbit: { k: 'beast', ft: 23.5, quick: 1, cl: [[13, 7, 13, -1, 3]], am: [[10, 9, 7, 16, 2]], hd: [[13, 11, 8, 9, 4]] },
    tanuki: { k: 'human', ft: 23.5, hd: [[12, 10, 12, 4, 4]], tl: [[16, 18, 24, 15, 3.6]], am: [[9, 11, 7, 15, 2]] },
    drum: { k: 'still', ft: 22, root: 1, am: [[8, 9, 1, 8, 3]], cl: [[8, 5, 8, 0, 3]] },
    ghost: { k: 'float', ft: 23, hd: [[12, 9, 11, 4, 3.4]], am: [[11, 11, 3, 12, 2.4]], cl: [[12, 15, 12, 25, 4.6], [15, 12, 23, 9, 2.6]], tl: [[14, 5, 17, 14, 2.6]] },
    mask: { k: 'float', ft: 23, hd: [[12, 9, 12, 4, 3.4]], am: [[9, 11, 3, 13, 2]], cl: [[12, 15, 15, 24, 3.6], [15, 5, 17, 12, 2]], tl: [[15, 10, 23, 17, 2.2]] },
    jelly: { k: 'jelly', ft: 23, cl: [[12, 10, 12, 25, 6]] },
    shard: { k: 'float', ft: 23, cl: [[12, 15, 13, 25, 3]], am: [[9, 8, 1, 3, 3]], tl: [[15, 8, 23, 2, 3]] },
    swordwisp: { k: 'float', ft: 23, hd: [[12, 12, 12, 2, 4]], cl: [[12, 13, 11, 23, 4]] },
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
  warp(P, m, pl) {
    const { R, c } = pl, S = P.S, k = P.k, g0 = P.g, out = new Array(S * S).fill(null);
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
    if (s.pose) { const k = (t - s.t0) / D[s.pose]; if (k < 1) return { pose: s.pose, i: Math.min(N[s.pose] - 1, Math.floor(k * N[s.pose])) }; s.pose = null; }
    if (wd && rt >= wd.t0 && rt <= wd.t0 + wd.d + 120) return { pose: 'wind', i: Math.min(N.wind - 1, Math.floor((rt - wd.t0) / wd.d * N.wind)) };
    if (main && x.charging) return { pose: 'wind', i: 4 + (Math.floor(t * 6) & 1) };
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
  // 待機的空檔先把出手、受傷、倒下的格子畫好，第一次出手才不會頓
  warm(id, size) {
    for (const pose of ['wind', 'atk', 'hurt', 'die']) for (let i = 0; i < Move191.N[pose]; i++) {
      const el = typeof Elite86 !== 'undefined' && Elite86.drawEl === id ? 1 : 0, sh = Move191.sheets[id + ':' + MonArt.formOf(id) + ':' + size + ':' + el];
      if (sh && sh[pose] && sh[pose][i]) continue;
      Move191.get(id, size, pose, i, true); return;
    }
  },
  // 戰場上的妖物：這一刻的圖（回傳 null 就照原本的畫法）
  sprite(id, size) {
    const r = Explore.run, b = r && (r.battle || Explore.lastFoes), W = Move191.who, d = ENEMIES[id];
    if (!d || !MON_DRAW[MonArt.formOf(id)]) return null;
    const x = W && W.id === id ? W : b && b.id === id ? b : null, main = !x || x === b, boss = !!(d.boss && typeof BOSS57 !== 'undefined' && BOSS57.T[id]);
    let q = null;
    if (x && x === W && x.enc) q = null; else if (x) q = Move191.dying(x, main) || Move191.frame(x, main);
    if (q && !(boss && q.pose === 'wind' && x.charging)) return Move191.get(id, size, q.pose, q.i);
    if (boss) { Move191.warm(id, size); return MonArt.loopSprite(id, size, q ? 'wind' : 'idle'); }
    const n = Move191.N.idle, R = Move191.rig(MonArt.formOf(id)), P = R.k === 'bird' || R.k === 'flame' ? 2.2 : R.quick ? 2.6 : 3.2;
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
    let m = null;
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

// ===== [v196festbg] 節日場景：上巳的桃花溪畔、端午的龍舟賽、龍舟上、七夕的乞巧棚、老餅舖、中秋夜的溪邊、重陽的山頂、臘八的粥棚 =====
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
  const cy = (x) => 122 + sin(x / 44 + 0.6) * 6, ch = (x) => 8.5 + sin(x / 61) * 2;   // 小溪的中線、半寬
  const peachBank = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 96, ['#6aa6d8', '#92c2e4', '#c4deea', '#f0ece0']);
    B.ditherGlow(g, 62, 26, 26, '#fff4c8', 0.45); BGX.disc(g, 62, 26, 7, '#fffbe4');
    B.cloud(g, 110, 26, 52, 10, '#ffffff', '#f0f4f8', '#ccdae6'); B.cloud(g, 248, 44, 44, 8, '#ffffff', '#f2f0ec', '#d4dce4');
    B.peaks(g, R, 88, 30, '#86a8b0', { lit: '#a4c0c0', dark: '#64868e', mist: '#ece8e0', mistH: 12, mistA: 0.5, count: 5 });
    B.peaks(g, R, 92, 14, '#7ea27c', { lit: '#9aba8e', dark: '#5e8464', mist: '#e8ecd8', mistH: 6, mistA: 0.3, count: 6 });
    // 草坡：從遠處一直到腳邊
    B.ditherGrad(g, 88, 180, ['#b2cc80', '#98bc68', '#82aa58', '#6e9a4e', '#5e8a46']);
    for (let i = 0; i < 90; i++) { const x = R0(R() * 320), y = 90 + R0(R() * 24); rr(g, x, y, 2 + R0(R() * 5), 1, R() < 0.5 ? '#a8c878' : '#84ac5a'); }
    // 對岸的桃花林：遠的小、近的大
    const PK = { trunk: '#5a3a30', leaf: '#ea94b4', hi: '#ffd6e2', lo: '#bc6288' }, PF = { trunk: '#6a4a44', leaf: '#eab0c4', hi: '#fcdce6', lo: '#c888a4' };
    for (const [x, y, h] of [[16, 94, 26], [58, 92, 24], [104, 93, 26], [146, 91, 22], [190, 92, 25], [232, 93, 24], [276, 92, 26], [312, 94, 24]]) K().fineTree(g, R, x, y, h, PF);
    for (const [x, y, h] of [[36, 106, 40], [92, 102, 34], [206, 103, 36], [258, 106, 42], [304, 104, 36]]) { rr(g, x - 14, y, 30, 2, 'rgba(60,80,30,0.28)'); K().fineTree(g, R, x, y, h, PK); }
    for (let i = 0; i < 90; i++) rr(g, R() * 320, 98 + R() * 14, 1 + (R() < 0.4 ? 1 : 0), 1, R() < 0.5 ? '#f6c0d2' : '#ffe2ea');   // 樹下落的花瓣
    // 對岸踏青的人
    for (const [x, y, k] of [[118, 103, 0], [124, 104, 3], [158, 101, 1], [168, 102, 5], [176, 101, 4], [72, 104, 2], [236, 106, 6]]) { rr(g, x - 1, y, 6, 1, 'rgba(50,70,30,0.3)'); man(g, x, y, CLO[k], k); }
    // 小溪：彎彎的，兩岸有石頭
    for (let x = 0; x < 320; x++) {
      const c = cy(x), h = ch(x), y0 = R0(c - h), y1 = R0(c + h);
      rr(g, x, y0 - 2, 1, 2, '#7a7a50'); rr(g, x, y0 - 3, 1, 1, '#c2d68a');
      for (let y = y0; y <= y1; y++) { const u = (y - y0) / (y1 - y0), n = P().vnoise(x * 0.09, y * 0.5, 7); rr(g, x, y, 1, 1, u < 0.14 ? '#4a86a4' : n > 0.7 ? '#bfe2ec' : n > 0.5 ? '#86bcd4' : u > 0.7 ? '#6aa6c4' : '#76b0cc'); }
      rr(g, x, y1 + 1, 1, 2, '#6c7a48'); rr(g, x, y1 + 3, 1, 1, '#aac878');
    }
    for (let i = 0; i < 26; i++) { const x = 6 + R() * 308, top = R() < 0.4, y = cy(x) + (top ? -ch(x) + 1 : ch(x) + 3), w = 5 + R() * 9; B.rock(g, x, y, w, 3 + R() * 4, R() < 0.5 ? '#9a9a90' : '#848a86'); }
    // 三塊踏腳石
    for (const [x, d] of [[214, 5], [220, -1], [225, -7]]) { ell(g, x, cy(x) + d + 1, 6, 2, '#3e6c84'); ell(g, x, cy(x) + d, 6, 2, '#a8a89e'); rr(g, x - 4, cy(x) + d - 2, 7, 1, '#cacabe'); }
    // 腳邊的草、野花、一叢一叢的艾草
    for (let i = 0; i < 200; i++) { const x = R0(R() * 320), y = 142 + R0(R() * 38); if (y < cy(x) + ch(x) + 4) continue; const h = 2 + R0(R() * 3); for (let k = 0; k < h; k++) rr(g, x + (k > 1 ? (i % 3) - 1 : 0), y - k, 1, 1, k === h - 1 ? '#a4c86c' : '#548040'); }
    for (let i = 0; i < 46; i++) { const x = R0(R() * 320), y = 146 + R0(R() * 32), c = ['#f8f0f0', '#f4d048', '#e8a0c0', '#a8a0e0'][i % 4]; rr(g, x - 1, y, 3, 1, c); rr(g, x, y - 1, 1, 3, c); rr(g, x, y, 1, 1, '#e8a030'); }
    for (const [x, y] of [[70, 156], [84, 166], [58, 170], [98, 154], [276, 170], [292, 158]]) {
      rr(g, x - 7, y, 15, 2, 'rgba(40,70,30,0.35)');
      for (let i = 0; i < 5; i++) {   // 一枝一枝的艾草：葉子往兩邊斜上去，背面灰白
        const a = (i - 2) * 3, h = 12 - Math.abs(i - 2) * 2;
        for (let k = 0; k < h; k++) {
          const px = x + a * (0.35 + 0.65 * k / h); rr(g, px, y - k, 1, 1, '#5c7a4a');
          if (k > 1 && k % 3 === 2) { const w = k > h - 4 ? 1 : 2; for (let q = 1; q <= w; q++) { rr(g, px - q, y - k - q + 1, 1, 1, q === w ? '#dce8d0' : '#86a874'); rr(g, px + q, y - k - q, 1, 1, q === w ? '#b4ccA0' : '#739a60'); } }
        }
        rr(g, x + a, y - h, 1, 1, '#c8dcb8');
      }
    }
    // 右邊的草蓆：酒壺、竹籃、一疊杯子
    for (let k = 0; k < 9; k++) rr(g, 222 + k, 156 + k, 62, 1, k % 2 ? '#cdb47a' : '#dcc68e'); rr(g, 222, 156, 62, 1, '#eedca8'); rr(g, 231, 165, 62, 1, '#a08a54');
    basket(g, 268, 160, 13, 8, '#a8804a'); rr(g, 270, 150, 9, 2, '#6a9a4a');
    rr(g, 246, 152, 6, 8, '#e8e4da'); rr(g, 247, 150, 4, 2, '#c8c4ba'); rr(g, 252, 154, 2, 3, '#e8e4da'); rr(g, 246, 152, 1, 8, '#ffffff'); rr(g, 247, 155, 4, 1, '#4a6a9a');
    for (const x of [256, 260]) { rr(g, x, 158, 3, 2, '#b8482e'); rr(g, x, 158, 3, 1, '#e08a5a'); }
    B.willow(g, R, 10, 146, 104);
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

  // ---------- 二、端午：龍舟賽的河岸 ----------
  const dragonRace = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 92, ['#4a8ed0', '#74b0e2', '#b4d8ec', '#eceada']);
    B.ditherGlow(g, 286, 20, 26, '#fff4c8', 0.5); BGX.disc(g, 286, 20, 8, '#fffbe0');
    B.cloud(g, 118, 18, 58, 11, '#ffffff', '#eef4fa', '#c4d6e6'); B.cloud(g, 214, 34, 40, 8, '#ffffff', '#f0f4f8', '#ccdae6');
    B.peaks(g, R, 84, 26, '#6e98a0', { lit: '#8cb2b2', dark: '#527880', mist: '#e6ece4', mistH: 10, mistA: 0.4, count: 5 });
    B.houses(g, R, 86, '#8a7a72', '#5a4a40');
    for (const [x, h] of [[104, 26], [206, 24], [300, 28]]) B.willow(g, R, x, 92, h);
    // 對岸的石堤和擠在上面看的人
    rr(g, 0, 92, 320, 9, '#a49a8a'); rr(g, 0, 92, 320, 1, '#c8bfae'); for (let y = 95, k = 0; y < 101; y += 3, k++) { rr(g, 0, y, 320, 1, '#857b6c'); for (let x = (k % 2) * 7; x < 320; x += 14) rr(g, x, y, 1, 3, '#857b6c'); }
    for (let i = 0; i < 46; i++) { const x = 88 + i * 5 + R0(R() * 2); if (x > 314) break; man(g, x, 92 - (i % 3 === 1 ? 2 : 0), CLO[Math.floor(R() * 7)], i); }
    // 左邊對岸的戲台（順水班唱戲的地方）
    rr(g, 12, 80, 72, 14, '#8a4a34'); rr(g, 12, 80, 72, 2, '#b86a4a'); for (let x = 16; x < 82; x += 8) rr(g, x, 84, 1, 8, '#6a3424');
    rr(g, 18, 54, 60, 26, '#e8d8b0'); rr(g, 18, 54, 60, 8, '#b8302a'); for (let x = 18; x < 78; x += 6) { rr(g, x, 62, 4, 2, '#b8302a'); rr(g, x + 1, 64, 2, 1, '#e8b840'); }
    rr(g, 18, 62, 8, 18, '#c8403a'); rr(g, 70, 62, 8, 18, '#c8403a'); rr(g, 24, 62, 1, 18, '#8a201c'); rr(g, 71, 62, 1, 18, '#8a201c'); ell(g, 48, 70, 7, 6, '#d8b868'); ell(g, 48, 70, 5, 4, '#f0dca0');
    for (const x of [14, 78]) { rr(g, x, 52, 4, 28, '#a02c26'); rr(g, x, 52, 1, 28, '#d85a48'); }
    K().roof(g, 20, 76, 38, 50, 10, { tile: '#4a5a6e', lo: '#36424e', hi: '#64788e', gap: '#2a2420', ridge: '#343e4c' }, R, 0, true);
    for (const x of [22, 74]) B.lantern(g, x, 58, '#e0422e', false);
    // 河
    B.water(g, R, 101, 148, '#5a9cc0', '#3a749c');
  };
  NEAR.dragon_race = (g, R) => {
    const B = P();
    // 近處的碼頭石板、纜樁
    B.ground(g, 146, '#a89c88', '#b8ac98', R, 60, 'stone');
    rr(g, 0, 144, 320, 3, '#cabfac'); rr(g, 0, 147, 320, 2, '#7a7060');
    for (const x of [30, 118, 206]) { rr(g, x - 1, 149, 8, 2, 'rgba(0,0,0,0.2)'); rr(g, x, 139, 6, 11, '#6a4a30'); rr(g, x, 139, 2, 11, '#8a6442'); rr(g, x - 1, 138, 8, 2, '#8a6442'); rr(g, x, 143, 6, 2, '#cab888'); }
    // 左邊賣粽葉的攤子：成捆的粽葉、掛著的粽子、棉繩
    const ox = 30;
    rr(g, ox, 118, 2, 38, '#6a4a30'); rr(g, ox + 62, 118, 2, 38, '#6a4a30');
    for (let k = 0; k < 9; k++) rr(g, ox - 6 - (k >> 1), 110 + k, 76 + (k >> 1) * 2, 1, (k % 3) ? '#4e8a5a' : '#6aa870'); for (let x = ox - 10; x < ox + 74; x += 8) rr(g, x, 119, 4, 3, x % 16 ? '#4e8a5a' : '#e8e0c8');
    table(g, ox - 4, 142, 72, 18, '#8a6040', '#b8a070');
    for (let i = 0; i < 6; i++) { const x = ox - 1 + i * 8; rr(g, x, 135, 7, 7, i % 2 ? '#4a7e3e' : '#5a9048'); rr(g, x, 135, 7, 1, '#86b868'); for (let k = 1; k < 7; k += 2) rr(g, x + k, 136, 1, 6, '#3a6632'); rr(g, x, 138, 7, 1, '#e0d0a0'); }
    rr(g, ox + 50, 137, 12, 5, '#ece6d4'); for (let k = 0; k < 4; k++) rr(g, ox + 50 + k * 3, 137, 1, 5, '#c8c0a8');
    for (let i = 0; i < 7; i++) { const x = ox + 5 + i * 8; rr(g, x + 2, 122, 1, 4 + (i % 2) * 2, '#d8c890'); const y = 126 + (i % 2) * 2; for (let k = 0; k < 5; k++) rr(g, x + 2 - (k >> 1), y + k, 1 + (k >> 1) * 2, 1, k === 2 ? '#d8c890' : '#4a7a3a'); }
    // 右邊的大鼓（岸上開賽用的）
    rr(g, 262, 157, 34, 3, 'rgba(0,0,0,0.22)');
    for (const x of [266, 288]) { BGX.line(g, x, 158, x + (x < 277 ? 6 : -4), 140, '#6a4028', 2); } rr(g, 264, 150, 30, 2, '#7a4a30');
    ell(g, 278, 134, 14, 12, '#7a1c18'); ell(g, 278, 134, 13, 11, '#c0322a'); ell(g, 277, 133, 10, 8, '#ecdcb4'); ell(g, 277, 133, 7, 5, '#f8ecd0'); for (let a = 0; a < 6.28; a += 0.45) rr(g, 278 + Math.cos(a) * 12, 134 + sin(a) * 10, 1, 1, '#f0c850');
    // 旗桿（旗子在會動的那一層）
    for (const x of [6, 246, 312]) { rr(g, x, 74, 2, 78, '#5a3e28'); rr(g, x, 74, 1, 78, '#8a6444'); rr(g, x - 1, 72, 4, 2, '#e0b848'); }
  };
  // 河面上的龍舟（小的，往右划）
  const dboat = (g, x, y, t, c, s, empty) => {   // empty：停在岸邊，船上沒有人（v197）
    const hi = sh(c, 0.3), lo = sh(c, -0.3), L = 92, b = R0(sin(t * 2.2 + s) * 0.8);
    y += b; x = R0(x);
    g.globalAlpha = 0.24; rr(g, x + 4, y + 7, L - 8, 2, '#0e2a3e'); g.globalAlpha = 1;
    rr(g, x + 4, y + 1, L - 10, 4, c); rr(g, x + 7, y + 5, L - 18, 2, lo); rr(g, x + 4, y, L - 10, 1, hi);
    for (let k = x + 10; k < x + L - 12; k += 5) rr(g, k, y + 3, 3, 1, '#f0c850');   // 鱗片
    rr(g, x + 1, y - 3, 4, 5, c); rr(g, x - 1, y - 6, 3, 4, hi); rr(g, x - 3, y - 8, 2, 3, '#f0c850');   // 龍尾
    // 龍頭
    const hx = x + L - 8; rr(g, hx, y - 4, 5, 7, c); rr(g, hx + 2, y - 9, 6, 6, c); rr(g, hx + 7, y - 8, 5, 3, hi); rr(g, hx + 7, y - 5, 4, 2, lo); rr(g, hx + 4, y - 8, 2, 1, '#ffffff'); rr(g, hx + 5, y - 8, 1, 1, '#1a1210'); rr(g, hx + 1, y - 13, 1, 4, '#f0c850'); rr(g, hx + 3, y - 12, 1, 3, '#f0c850'); rr(g, hx + 10, y - 3, 1, 3, '#f8f0d8'); rr(g, hx, y - 8, 2, 5, '#4a9a5a');
    if (empty) { for (let i = 0; i < 7; i++) rr(g, x + 14 + i * 8, y - 1, 4, 1, '#d8b880'); rr(g, x + 77, y - 4, 5, 4, '#a82822'); rr(g, x + 77, y - 5, 5, 1, '#f4e8cc'); return; }
    // 划槳的人：一起往前、一起往後
    const ph = sin(t * 5.2 + s);
    for (let i = 0; i < 7; i++) { const px = x + 14 + i * 8, lean = R0(ph * 1.2); rr(g, px + lean, y - 7, 3, 2, '#2a1c18'); rr(g, px + lean, y - 5, 3, 2, '#e0b48c'); rr(g, px, y - 3, 4, 3, i % 2 ? sh(c, 0.12) : '#f0e8d8'); const ex = px + 3 + ph * 4; BGX.line(g, px + 2, y - 2, ex, y + 7, '#d8b880', 1); if (ph < -0.3) rr(g, ex - 1, y + 7, 3, 1, '#e8f6fa'); }
    // 鼓手
    rr(g, x + 72, y - 9, 3, 2, '#2a1c18'); rr(g, x + 72, y - 7, 3, 2, '#e0b48c'); rr(g, x + 71, y - 5, 5, 5, '#c0322a'); rr(g, x + 77, y - 4, 5, 4, '#a82822'); rr(g, x + 77, y - 5, 5, 1, '#f4e8cc'); rr(g, x + 76, y - 7 + (ph > 0 ? 0 : 2), 2, 1, '#e8c898');
  };

  // ---------- 三、龍舟上：少掌櫃在船頭打鼓 ----------
  const raceBoat = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 92, ['#4a8ed0', '#74b0e2', '#b4d8ec', '#eceada']);
    B.cloud(g, 30, 20, 58, 11, '#ffffff', '#eef4fa', '#c4d6e6'); B.cloud(g, 190, 30, 50, 9, '#ffffff', '#f0f4f8', '#ccdae6');
    B.peaks(g, R, 86, 28, '#6e98a0', { lit: '#8cb2b2', dark: '#527880', mist: '#e6ece4', mistH: 10, mistA: 0.4, count: 5 });
    B.water(g, R, 92, 180, '#5a9cc0', '#2e6690');
  };
  let STRIP = null;   // 往後退的對岸（640 寬，接得起來）
  const strip = () => {
    if (STRIP) return STRIP;
    const c = PX.canvas(640, 60), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const R = typeof exRand === 'function' ? exRand('race_strip') : Math.random, B = P();
    for (let q = 0; q < 2; q++) { const c2 = PX.canvas(320, 60), g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false; B.houses(g2, R, 42, '#8a7a72', '#5a4a40'); for (const x of q ? [60, 220] : [30, 150, 280]) B.willow(g2, R, x, 50, 34); g.drawImage(c2, q * 320, 0); }
    rr(g, 0, 50, 640, 8, '#a49a8a'); rr(g, 0, 50, 640, 1, '#c8bfae'); rr(g, 0, 54, 640, 1, '#857b6c'); for (let x = 0; x < 640; x += 14) rr(g, x, 51, 1, 3, '#857b6c');
    for (let i = 0; i < 124; i++) { const x = 2 + i * 5 + R0(R() * 2); if (x < 634) man(g, x, 50 - (i % 3 === 1 ? 2 : 0), CLO[Math.floor(R() * 7)], i); }
    for (let x = 20; x < 640; x += 80) { rr(g, x, 16, 1, 34, '#5a3e28'); rr(g, x + 1, 17, 9, 6, ['#d8402e', '#e8b840', '#4a9a5a', '#4a6ab0'][(x / 80 | 0) % 4]); }
    return (STRIP = c);
  };
  const pace = () => (typeof Fest196 !== 'undefined' && Fest196.pace) || 1;
  const RB = { t: 0, d: 0, ph: 0, gap: 0 };   // 走過的距離、槳的節奏、跟對手差多少
  const DECK = 146, C0 = '#b8342a';
  const DR0 = { R: C0, h: '#e4654c', r: '#7a1e1a', g: '#f0c850', G: '#3e8a4e', l: '#7cc87a', w: '#fffaf0', k: '#1a1010', p: '#4a100e' };
  const HEAD = ['......gg............................', '.......gg....gg.....................', '........gg....gg....................', '...l.....ggg...gg...................', '..ll..l...ggg...ggg.................', '..lGl.ll...ggg...gg.................',
    '.l.GGllGl..hhhhhhhhhh...............', '.ll.GGGGGlhhRRRRRRRRhhh.............', '..lGlGGGGhRRRggggRRRRRRhh......gg...', '...GGGGGhRRRgwwwwgRRRRRRRhhhhhhghg..', '.l..GGGGRRRRgwwkkgRRRRRRRRRRRRRRggg.', '.llGGGGGRRRRRgwkkgRRRRRRRRRRRRRkRRg.',
    '..lGGlGGRRRRRRgggRRRRRRRRRRRRRRRRRR.', '...GGGGGRRRRRRRRRRRRRRRRRRRRRRRRRRr.', '.l.lGGGGrRRRRRRRRRwpwpwpwpwpwpwRRr..', '.ll.GGGGrRRRRRRRRppppppppppppppprr..', '..lGGlGGrrRRRRRRRppppppppppppp......', '...GGGGGrrRRRRRRRppwpwpwpwpw........',
    '.l..GGGGGrrRRRRRRrRRRRRRRRRRR.......', '.llGGGGG.rrRRRRRRRrrRRRRRRRr........', '..lGGGGG.rgggRRRRR.rrrrrrrr.........', '...GGGG..rrRRRRRRR..................', '..lGGGG.rrgggggRRR..................', '...GGG..rrRRRRRRR...................',
    '..lGGG.rrgggggRRR...................', '...GG..rrRRRRRRR....................', '...GG.rrgggggRRR....................', '....G.rrRRRRRRR.....................', '.....rrgggggRRR.....................', '.....rrRRRRRRRR.....................', '....rrgggggRRRR.....................', '....rrRRRRRRRRR.....................'];
  const TAIL = ['..l.l.................', '.l.l.l................', '.lG.lGl...............', '..GlGGl...............', '.l.GGGG...............', '..lGGGRR..............', '...GGGRRh.............', '..lGGRRRh.............', '.l.GGgggR.............', '..lGGRRRRh............', '...GGGRRRh............',
    '..l.GGggggR...........', '...lGGRRRRRh..........', '....GGGRRRRRh.........', '....lGGggggRRh........', '.....lGGRRRRRRh.......', '......GGRRRRRRRhh.....', '......lGGgggggRRRhh...', '.......lGGRRRRRRRRRRhh', '........GGRRRRRRRRRRRR', '.........GGggggggRRRRR', '..........GrRRRRRRRRRR'];
  const BOAT = [];   // 船身、龍頭、龍尾、划槳的人：畫一次存起來（0 紅船、1 藍船）
  const blue = () => (typeof Fest197 !== 'undefined' && Fest197.on('blue') ? 1 : 0);   // v197：這一次坐的是藍船
  const DR1 = Object.assign({}, DR0, { R: '#3464ac', h: '#6a9ade', r: '#1e3c70', p: '#142a50' });
  const boat = () => {
    const bl = blue(), DR = bl ? DR1 : DR0, C0 = DR.R; if (BOAT[bl]) return BOAT[bl];
    const [hull, g] = layer();   // 船身畫在 y 60 的位置（60＝船舷）
    for (let x = 26; x < 280; x++) {
      const q = Math.abs(x - 152) / 128, top = 60 - Math.pow(q, 5) * 7, bot = 60 + 17 - Math.pow(q, 3.4) * 13, H = bot - top;
      for (let y = R0(top); y <= bot; y++) { const u = (y - top) / H, k = y - R0(top); rr(g, x, y, 1, 1, k === 0 ? (bl ? '#9ac0f0' : '#f08a68') : k === 1 ? DR.h : k === 3 ? DR.g : u > 0.86 ? (bl ? '#142a50' : '#4e1210') : u > 0.68 ? DR.r : C0); }
      const y0 = R0(top); if (H > 11) for (let r = 0; r < 2; r++) { const m = (x + r * 4) % 8, y = y0 + 6 + r * 3; if (m < 6) rr(g, x, y + (m === 0 || m === 5 ? 1 : 0), 1, 1, DR.g); if (m > 0 && m < 5) rr(g, x, y + 1, 1, 1, bl ? '#5a8ad0' : '#e0563e'); }
    }
    // 划槳的人：跟客棧裡的人同一種畫法，頭上綁紅布條；後面那一排暗一點
    const men = ['#f2ead8', '#dcc89c', '#c8d4dc', '#f2ead8', '#d8b890', '#dcdccc'].map((cl, i) => getCharSprite({ skin: ['#e8bc94', '#d8a478', '#e0b088'][i % 3], hair: i === 4 ? '#5a5048' : '#241c1a', style: i % 2 ? ['topknot', 'headband'] : ['short', 'headband'], acc: bl ? '#3a78d0' : '#d8402e', cloth: cl, clothS: sh(cl, -0.2), accent: bl ? '#2a5aa0' : '#c0322a', pants: '#4a4038' }, (bl ? 'rowerb' : 'rower') + i).idle);
    const dim = men.map((m) => { const c = PX.canvas(m.width, m.height), q = c.getContext('2d'); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,50,80,0.28)'; q.fillRect(0, 0, m.width, m.height); return c; });
    return (BOAT[bl] = { hull, head: stamp(HEAD, DR), tail: stamp(TAIL, DR), men, dim });
  };
  const paddle = (g, x0, y0, x1, y1, c) => { BGX.line(g, x0, y0, x1, y1, c, 1); const dx = x1 - x0 > 0 ? 1 : -1; for (let k = 0; k < 7; k++) rr(g, x1 - 1 + dx * k * 0.3, y1 + k, 3, 1, k === 0 ? c : k % 2 ? sh(c, 0.14) : c); };
  const raceBack = (g, t) => {
    const dt = Math.max(0, Math.min(0.1, t - RB.t)), p = pace(), w = typeof Fest196 !== 'undefined' ? Fest196.lead || 0 : 0, Q = boat();
    RB.t = t; RB.d += dt * (26 + 16 * p); RB.ph += dt * (3 + 2.4 * p); RB.gap += (w * 46 - RB.gap) * Math.min(1, dt * 0.5);
    const off = -R0(mod(RB.d, 640)), S = strip(); g.drawImage(S, off, 40); if (off < -320) g.drawImage(S, off + 640, 40);
    // 水紋往後退
    for (let i = 0; i < 40; i++) { const y = 101 + hs(i, 2) * 76, k = 0.6 + (y - 100) / 60, x = mod(hs(i, 1) * 360 - RB.d * k * 1.6, 360) - 20; rr(g, x, y, 5 + k * 8, 1, i % 3 ? '#8cc4dc' : '#2a5e86'); }
    dboat(g, 96 - RB.gap, 112, t * (0.8 + p * 0.2), blue() ? '#c0382e' : '#3a6ab0', 2);
    // 自己這條船
    const b = R0(sin(t * 2.4)), y = DECK + 2 + b, ph = sin(RB.ph);
    g.globalAlpha = 0.28; ell(g, 156, y + 19, 132, 4, '#0c2436'); g.globalAlpha = 1;
    g.drawImage(Q.tail, 14, y - 22); g.drawImage(Q.head, 266, y - 33);
    rr(g, 40, y - 3, 228, 5, '#7a4e30'); rr(g, 40, y - 3, 228, 1, '#b8845a'); for (let x = 48; x < 264; x += 12) rr(g, x, y - 2, 1, 3, '#5a3620');   // 船板
    for (let k = 0; k < 8; k++) rr(g, 298 - k * 0.4, y - 13 + k + sin(t * 4 + k * 0.6) * 0.8, 1, 1, k % 3 ? '#fffaf0' : '#d8d0c0');   // 龍鬚
    for (let i = 0; i < 6; i++) { const px = 68 + i * 26, ln = R0(ph * 2); g.drawImage(Q.dim[(i + 3) % 6], 0, 0, 12, 14, px + ln, y - 19, 12, 14); paddle(g, px + 10 + ln, y - 9, px + 13 + ph * 7, y - 1, '#a88a58'); }
    // 船頭的大鼓、鼓棒
    rr(g, 253, y - 9, 13, 9, '#8a201c'); rr(g, 253, y - 9, 3, 9, '#b8342a'); rr(g, 263, y - 9, 3, 9, '#5a1410'); rr(g, 252, y - 11, 15, 3, '#f4e8cc'); rr(g, 252, y - 11, 15, 1, '#fffaf0'); rr(g, 252, y - 1, 15, 2, '#5a1410'); for (let k = 254; k < 266; k += 3) rr(g, k, y - 7, 1, 1, DR0.g);
    // v197：坐在藍船上的時候，少掌櫃是第三個划槳的人，跟著大家一起往前、往後
    if (blue()) { const e = Stage140.S.ents.find((q) => q.id === 'player' && !q.gone); if (e) { e.x = 116 + R0(ph * 2.4); e.y = y + 3; e.face = 1; } }
  };
  const raceFront = (g, t) => {
    const b = R0(sin(t * 2.4)), y = DECK + 2 + b, ph = sin(RB.ph), Q = boat(), hit = Math.pow(Math.max(0, sin(RB.ph)), 3);
    // 鼓棒：跟著划槳的節奏起落
    for (const [dx, k] of [[0, hit], [3, Math.pow(Math.max(0, -sin(RB.ph)), 3)]]) { const ty = y - 12 - R0((1 - k) * 6); BGX.line(g, 247, y - 10, 255 + dx, ty, '#d8b078', 1); rr(g, 255 + dx, ty - 1, 2, 2, '#f0dcb0'); }
    for (let i = 0; i < 6; i++) { if (i === 2 && blue()) continue; const px = 58 + i * 26, ln = R0(ph * 2.4); g.drawImage(Q.men[i], 0, 0, 12, 15, px + ln, y - 15, 12, 15); }
    g.drawImage(Q.hull, 0, y - 60);
    for (let i = 0; i < 6; i++) {
      const px = 58 + i * 26, ln = R0(ph * 2.4), ex = px + 13 + ph * 9, ey = y + 12;
      paddle(g, px + 8 + ln, y - 6, ex, ey, '#e0bc84'); rr(g, px + 8 + ln, y - 6, 2, 2, '#e8bc94'); rr(g, px + 10 + ln, y - 2, 2, 2, '#d8a478');
      if (Math.cos(RB.ph) < 0.5) { rr(g, ex - 4, ey + 6, 9, 1, '#e8f6fa'); rr(g, ex - 6 - (i % 2) * 2, ey + 3 - (i % 3), 2, 1, '#ffffff'); rr(g, ex + 4, ey + 2, 1, 1, '#ffffff'); rr(g, ex - 3, ey + 4, 1, 1, '#cfe8f0'); }
    }
    for (let i = 0; i < 22; i++) { const x = 52 + i * 10 - mod(RB.d * 2, 10); rr(g, x, y + 17 + (i % 2), 6, 1, i % 3 ? '#cfe8f0' : '#8cc4dc'); }
    for (let k = 0; k < 9; k++) rr(g, 262 + k * 2, y + 14 - k + sin(t * 9 + k) * 1.4, 6 - (k >> 1), 1, k % 2 ? '#ffffff' : '#cfe8f0');   // 船頭破開的水花
  };

  // ---------- 四、七夕：曬穀場上的乞巧棚 ----------
  const qiqiao = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 100, ['#6a9ad4', '#98bee0', '#d0dce0', '#f4e4c8']);
    B.ditherGlow(g, 40, 60, 40, '#ffe8b0', 0.4);
    B.cloud(g, 176, 16, 54, 9, '#ffffff', '#f4f0ec', '#d4d8e0'); B.cloud(g, 32, 28, 40, 8, '#fffaf0', '#f6ecdc', '#dcd4d0');
    B.peaks(g, R, 96, 26, '#84a2a6', { lit: '#a2bab6', dark: '#668288', mist: '#f0e8d8', mistH: 12, mistA: 0.45, count: 5 });
    B.houses(g, R, 108, '#a08a78', '#6a5040');
    // 曬穀場
    B.ground(g, 112, '#c4aa80', '#d0b890', R, 170, 'earth');
    for (let x = 0; x < 320; x++) { const h = 2 + R0((sin(x / 13) + sin(x / 29)) * 1.2); rr(g, x, 112 - h, 1, h + 1, '#7a9a54'); }
    // 後面一排竹籬
    for (let x = 0; x < 320; x += 4) { const h = 11 + (x % 3); rr(g, x, 116 - h, 2, h, '#b8a064'); rr(g, x, 116 - h, 1, h, '#d8c488'); } rr(g, 0, 108, 320, 1, '#8a7444'); rr(g, 0, 113, 320, 1, '#8a7444');
    // 右邊的葡萄架
    for (const x of [250, 282, 312]) { rr(g, x, 78, 3, 66, '#7a5a38'); rr(g, x, 78, 1, 66, '#a07c50'); rr(g, x - 1, 143, 6, 2, 'rgba(0,0,0,0.2)'); }
    rr(g, 242, 76, 78, 3, '#8a6842');
    B.foliage(g, [[252, 76, 14, 7], [272, 73, 16, 8], [294, 75, 16, 8], [314, 74, 12, 8], [262, 82, 12, 5], [286, 83, 13, 5], [306, 83, 10, 5]], ['#24502c', '#34703a', '#4a8c46', '#6aa858', '#92c878'], 4);
    for (const [x, y] of [[258, 86], [276, 88], [296, 87], [309, 88]]) for (let k = 0; k < 9; k++) { const q = [[0, 0], [2, 0], [4, 0], [1, 2], [3, 2], [0, 2], [2, 4], [1, 4], [2, 6]][k]; rr(g, x + q[0], y + q[1], 2, 2, k % 2 ? '#6a3a7a' : '#8a5aa0'); rr(g, x + q[0], y + q[1], 1, 1, '#c8a0d8'); }
    // 乞巧棚：竹架、竹簾頂、紅綢結
    rr(g, 96, 145, 132, 3, 'rgba(60,40,20,0.24)');
    for (const x of [98, 222]) { rr(g, x, 56, 4, 90, '#a88a4a'); rr(g, x, 56, 1, 90, '#d8c080'); rr(g, x + 3, 56, 1, 90, '#7a6030'); for (let y = 66; y < 146; y += 14) rr(g, x - 1, y, 6, 1, '#7a6030'); }
    for (let k = 0; k < 12; k++) rr(g, 88 - (k >> 1), 46 + k, 148 + (k >> 1) * 2, 1, ['#d8c080', '#c0a860', '#a88a4a'][k % 3]); for (let x = 86; x < 240; x += 9) rr(g, x, 46, 1, 12, '#8a7038'); rr(g, 82, 58, 160, 2, '#7a6030');
    for (let x = 88; x < 230; x += 18) { for (let k = 0; k < 18; k++) rr(g, x + k, 60 + sin(k / 18 * Math.PI) * 6, 1, 2, '#d8402e'); rr(g, x - 2, 58, 5, 4, '#f0c850'); }
    // 供桌：巧果、瓜、香爐、兩碗水
    table(g, 112, 120, 100, 24, '#8a5a38', '#c8504a');
    plate(g, 116, 119, 18); for (const [x, y, c] of [[117, 114, '#e0a050'], [122, 114, '#e8b868'], [127, 114, '#d89040'], [119, 110, '#e8b868'], [125, 110, '#e0a050']]) { rr(g, x, y, 5, 4, c); rr(g, x + 1, y, 2, 1, '#fff0c0'); rr(g, x + 2, y + 2, 1, 1, '#a86a28'); }
    ell(g, 146, 114, 8, 5, '#3e7a3a'); for (let k = -6; k < 7; k += 3) rr(g, 146 + k, 111, 1, 7, '#2a5a2a'); ell(g, 146, 112, 4, 1, '#6aa85a');
    rr(g, 158, 113, 9, 6, '#8a6a3a'); rr(g, 157, 112, 11, 2, '#b89048'); for (const x of [160, 162, 164]) { rr(g, x, 104, 1, 8, '#a8402e'); rr(g, x, 103, 1, 1, '#ffb050'); }
    for (const x of [174, 190]) { rr(g, x, 115, 13, 4, '#e8e4da'); rr(g, x + 2, 119, 9, 1, '#b0aca0'); rr(g, x, 114, 13, 2, '#f8f6f0'); rr(g, x + 1, 114, 11, 1, '#7ab0c8'); rr(g, x + 5, 114, 4, 1, '#2e4a5a'); }
    rr(g, 206, 115, 5, 4, '#d8402e'); for (let k = 0; k < 4; k++) rr(g, 206 + k, 112 + (k % 2), 1, 3, '#d8dce4');   // 針插
    // 左邊晾布的竹竿
    for (const x of [10, 78]) { rr(g, x, 70, 3, 78, '#8a6c40'); rr(g, x, 70, 1, 78, '#b89460'); } rr(g, 6, 70, 80, 2, '#a08050');
    // 地上的蒲團、針線籃、曬著的紅棗
    for (const [x, y] of [[126, 158], [160, 162], [194, 158]]) { ell(g, x, y + 2, 9, 3, 'rgba(60,40,20,0.22)'); ell(g, x, y, 9, 3, '#c8a860'); ell(g, x, y - 1, 6, 1, '#e0c888'); }
    basket(g, 214, 158, 13, 6, '#b08850'); rr(g, 216, 149, 4, 3, '#d84a68'); rr(g, 221, 149, 4, 3, '#4a78b8');
    ell(g, 40, 168, 22, 5, '#a8844a'); ell(g, 40, 167, 20, 4, '#d8bc80'); for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = Math.sqrt(R()); rr(g, 40 + Math.cos(a) * 17 * q, 167 + sin(a) * 3 * q, 2, 1, R() < 0.5 ? '#a83028' : '#c84a3a'); }
  };

  // ---------- 五、老餅舖裡面 ----------
  const cakeShop = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 132, ['#6a4a30', '#8a6a48', '#9c7c56', '#8a6a48']);
    for (let i = 0; i < 90; i++) rr(g, R() * 320, 10 + R() * 116, 2 + R() * 4, 1, R() < 0.5 ? '#94744e' : '#7e6040');
    rr(g, 0, 0, 320, 7, '#3a2416'); rr(g, 0, 7, 320, 2, '#5a3a22'); for (const x of [0, 104, 210, 314]) { rr(g, x, 0, 7, 134, '#4a2e1c'); rr(g, x, 0, 2, 134, '#6a4630'); rr(g, x + 6, 0, 1, 134, '#2e1c10'); }
    rr(g, 0, 122, 320, 12, '#5a3e28'); rr(g, 0, 122, 320, 1, '#7a583a');
    // 左邊的窗：天剛亮的光斜斜照進來
    rr(g, 118, 26, 44, 34, '#3e2616'); rr(g, 121, 29, 38, 28, '#f4e4b8'); for (let x = 128; x < 158; x += 8) rr(g, x, 29, 1, 28, '#5a3a22'); for (let y = 36; y < 56; y += 7) rr(g, 121, y, 38, 1, '#5a3a22');
    B.ditherGlow(g, 140, 44, 46, '#ffeab0', 0.32);
    g.save(); try { g.globalAlpha = 0.1; g.fillStyle = '#fff0b8'; for (let k = 0; k < 74; k++) g.fillRect(R0(121 + k * 0.7), 58 + k, 40, 1); } finally { g.restore(); }
    // 牆上釘滿了訂單、掛著一排木頭餅模
    for (let i = 0; i < 15; i++) { const x = 172 + (i % 5) * 7 + (i % 2), y = 24 + (i / 5 | 0) * 11 + (i % 3); rr(g, x, y, 6, 9, i % 4 ? '#ece0c0' : '#e8b0a0'); rr(g, x + 2, y, 1, 1, '#4a3a2a'); for (let k = 2; k < 8; k += 2) rr(g, x + 1, y + k, 4, 1, '#8a7a60'); }
    rr(g, 112, 74, 94, 2, '#3a2416'); for (let i = 0; i < 6; i++) { const x = 116 + i * 15; rr(g, x + 3, 76, 1, 3, '#c8b080'); rr(g, x, 79, 8, 10, '#a87848'); rr(g, x, 79, 8, 1, '#d0a068'); rr(g, x + 3, 89, 3, 7, '#a87848'); rr(g, x + 1, 81, 6, 6, '#6a4424'); rr(g, x + 3, 82, 2, 4, i % 2 ? '#c89458' : '#8a5a30'); rr(g, x + 2, 83, 4, 2, '#c89458'); }
    // 左邊的架子：一盤一盤烤好的月餅
    rr(g, 14, 36, 78, 100, '#3e2818'); rr(g, 17, 39, 72, 94, '#2a1a10');
    for (let r = 0; r < 5; r++) {
      const y = 54 + r * 18; rr(g, 14, y, 78, 3, '#7a5232'); rr(g, 14, y, 78, 1, '#a0744a');
      const full = r !== 1 && r !== 4; if (!full && r === 1) { rr(g, 20, y - 2, 30, 2, '#5a3e28'); continue; }
      rr(g, 19, y - 2, 68, 2, '#8a6844');
      for (let x = 21; x < 82; x += 11) { if (r === 4 && x > 50) break; rr(g, x, y - 6, 9, 3, '#b06a2c'); rr(g, x + 1, y - 3, 7, 1, '#8a4e20'); rr(g, x + 1, y - 8, 7, 1, '#f4cc84'); rr(g, x, y - 7, 9, 2, '#dc9a4c'); rr(g, x + 2, y - 7, 5, 1, '#c07c34'); rr(g, x + 4, y - 7, 1, 1, '#fff0c0'); for (let q = x + 1; q < x + 8; q += 2) rr(g, q, y - 5, 1, 2, '#96561f'); }
    }
    rr(g, 14, 36, 78, 3, '#6a4630'); rr(g, 14, 136, 82, 2, 'rgba(0,0,0,0.3)');
    // 右邊的烤爐：磚砌的，爐口燒得正旺（火在會動的那一層）
    rr(g, 257, 9, 26, 40, '#8e5240');
    for (let y = 9, k = 0; y < 49; y += 6, k++) { rr(g, 257, y, 26, 1, '#623424'); for (let x = 257 + (k % 2) * 6; x < 283; x += 12) { rr(g, x, y, 1, 6, '#623424'); if ((x + y) % 5 < 2) rr(g, x + 1, y + 1, Math.min(10, 282 - x), 4, (x + k) % 2 ? '#a0624a' : '#7c4634'); } }
    rr(g, 257, 9, 2, 40, '#b0705a'); rr(g, 278, 9, 5, 40, 'rgba(40,16,10,0.32)'); rr(g, 257, 9, 26, 5, 'rgba(24,12,8,0.45)'); rr(g, 254, 45, 32, 3, '#b07c60'); rr(g, 254, 45, 32, 1, '#d0a080');
    for (let y = 46; y < 136; y++) { const w = y < 62 ? 34 + (y - 46) * 0.8 : 50; rr(g, 270 - w, y, w * 2, 1, '#9a5a40'); }
    for (let y = 48, k = 0; y < 136; y += 6, k++) { const w = y < 62 ? 34 + (y - 46) * 0.8 : 50; rr(g, 270 - w, y, w * 2, 1, '#6e3c2a'); for (let x = 270 - w + (k % 2) * 6; x < 270 + w; x += 12) { rr(g, x, y, 1, 6, '#6e3c2a'); if (R() < 0.3) rr(g, x + 1, y + 1, 10, 4, R() < 0.5 ? '#ac6a4c' : '#884c36'); } }
    rr(g, 220, 62, 2, 74, '#b8745a'); rr(g, 216, 60, 104, 3, '#b07c60'); rr(g, 216, 60, 104, 1, '#d0a080');
    for (let y = 80; y < 114; y++) { const u = (y - 80) / 14, w = y < 94 ? 22 * Math.sqrt(1 - (1 - u) * (1 - u)) : 22; rr(g, 270 - w, y, w * 2, 1, '#1a0c08'); }
    for (let a = 0; a <= Math.PI; a += 0.16) rr(g, 270 + Math.cos(a) * 24 - 2, 95 - sin(a) * 17 - 1, 4, 3, '#c89078'); rr(g, 244, 113, 52, 4, '#c89078'); rr(g, 244, 113, 52, 1, '#e8b89c');
    B.ditherGlow(g, 270, 104, 44, '#ff9040', 0.28);
    // 中間的揉麵桌：麵粉、麵糰、五仁餡、模子、壓好的一排
    table(g, 104, 118, 104, 24, '#a87c4e');
    g.save(); try { g.globalAlpha = 0.7; for (let i = 0; i < 40; i++) rr(g, 108 + R() * 92, 118 + R() * 2, 2 + R() * 5, 1, '#fff8e8'); } finally { g.restore(); }
    ell(g, 118, 114, 8, 4, '#f0dcb0'); ell(g, 116, 112, 5, 2, '#fff0cc');
    rr(g, 131, 112, 14, 6, '#e8e4da'); rr(g, 130, 111, 16, 2, '#f8f4ec'); for (let i = 0; i < 12; i++) rr(g, 132 + (i % 6) * 2, 109 + (i / 6 | 0), 2, 1, ['#a86a3a', '#e8c890', '#6a8a4a', '#d8a050'][i % 4]);
    rr(g, 150, 114, 9, 4, '#a87848'); rr(g, 159, 115, 7, 2, '#8a5a30'); rr(g, 151, 114, 7, 1, '#d8b078');
    for (let i = 0; i < 4; i++) { rr(g, 170 + i * 9, 114, 7, 4, '#ecd8a8'); rr(g, 170 + i * 9, 114, 7, 1, '#fff4d0'); rr(g, 172 + i * 9, 115, 3, 1, '#c8b080'); }
    // 地上：磚地、麵粉袋、包好的紅紙盒
    B.ditherGrad(g, 134, 180, ['#6a5242', '#745a48', '#6a5242', '#5c4638']); B.paving(g, 134, '#745a48', { line: '#4c3a2e', tileW: 40, rowH: 13 });
    rr(g, 104, 142, 106, 3, 'rgba(0,0,0,0.24)'); rr(g, 218, 134, 102, 3, 'rgba(0,0,0,0.3)');
    sack(g, 6, 152, 17, 17, '#d8ccb0'); sack(g, 20, 156, 17, 16, '#cabd9e'); sack(g, 10, 170, 18, 17, '#d8ccb0');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r >> 1); i++) { const x = 288 + i * 10 + r * 2, y = 164 - r * 7; rr(g, x, y - 7, 10, 7, '#c0322a'); rr(g, x, y - 7, 10, 1, '#e86a54'); rr(g, x + 4, y - 7, 1, 7, '#f0c850'); rr(g, x, y - 4, 10, 1, '#f0c850'); rr(g, x + 9, y - 7, 1, 7, '#8a201c'); }
    for (let i = 0; i < 5; i++) { rr(g, 226 + i * 5, 143 - (i % 2) * 4, 12, 3, '#7a5030'); rr(g, 226 + i * 5, 143 - (i % 2) * 4, 2, 3, '#d8b078'); }
  };

  // ---------- 六、中秋夜的溪邊 ----------
  const MOON = { x: 206, y: 42, r: 23 };
  const moonBank = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 106, ['#0a1030', '#14204a', '#243464', '#42507c']);
    B.stars(g, R, 60, 70, '#d0d8ff', '#ffe4a8');
    B.ditherGlow(g, MOON.x, MOON.y, 74, '#ffe8b0', 0.3); for (const [r, c] of [[MOON.r + 1, '#cdb98a'], [MOON.r, '#fff4d0']]) BGX.disc(g, MOON.x, MOON.y, r, c); BGX.disc(g, MOON.x - 2, MOON.y - 2, MOON.r - 3, '#fffae6');
    for (const [dx, dy, rx, ry] of [[-7, -6, 6, 5], [-1, -1, 5, 4], [6, 6, 7, 4], [-9, 7, 4, 3], [9, -8, 3, 3]]) for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) < 0.72 + P().hash(x + dx, y + dy, 3) * 0.5) rr(g, MOON.x + dx + x, MOON.y + dy + y, 1, 1, '#eadfb6');   // 月亮上的影子
    B.cloud(g, 236, 58, 58, 8, '#c8c4d0', '#8088ac', '#4a5684'); B.cloud(g, 92, 26, 46, 7, '#a8acc8', '#646e98', '#3a4674');
    B.peaks(g, R, 100, 28, '#222e50', { lit: '#36446a', dark: '#161f3a', mist: '#5a6a94', mistH: 12, mistA: 0.35, count: 5 });
    B.houses(g, R, 102, '#1a2038', '#f8c060');
    rr(g, 0, 101, 320, 5, '#262e48'); rr(g, 0, 101, 320, 1, '#4a5678');
    B.bridge(g, 12, 106, 92, '#4a5470');
    { const [c, q] = layer(); for (const x of [124, 292]) B.willow(q, R, x, 104, 34); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.66; q.fillStyle = '#121c3c'; q.fillRect(0, 0, 320, 180); g.drawImage(c, 0, 0); }   // 夜裡的柳樹暗下來
    // 溪水：月亮的倒影
    B.water(g, R, 106, 152, '#2a4070', '#121e40', MOON.x, '#ffe8b0');
    // 對岸的燈映在水裡
    for (let i = 0; i < 26; i++) { const x = R() * 320; for (let k = 0; k < 4; k++) if (R() < 0.6) rr(g, x, 108 + k * 2, 2, 1, '#c89048'); }
  };
  NEAR.moon_bank = (g, R) => {
    // 近岸：草坡、往下到水邊的三級石階
    const top = (x) => 148 + sin(x / 40) * 2.4 + sin(x / 13) * 0.8;
    for (let x = 0; x < 320; x++) { const y = R0(top(x)); rr(g, x, y, 1, 180 - y, '#28382e'); rr(g, x, y, 1, 1, '#7a8a78'); rr(g, x, y + 1, 1, 2, '#3e5244'); }
    for (let i = 0; i < 420; i++) { const x = R0(R() * 320), y = R0(152 + R() * 28), h = 1 + R0(R() * 3); rr(g, x, y - h, 1, h, R() < 0.3 ? '#5a705c' : R() < 0.5 ? '#1c2a24' : '#36493c'); }
    for (let i = 0; i < 3; i++) { const w = 38 + i * 8, y = 146 + i * 5; rr(g, 160 - w / 2, y, w, 5, '#4c5668'); rr(g, 160 - w / 2, y, w, 1, '#8c98aa'); rr(g, 160 - w / 2, y + 4, w, 1, '#262e40'); }
    // 銀白的蘆葦
    for (const [x0, n] of [[62, 11], [252, 14], [34, 7]]) for (let i = 0; i < n; i++) { const x = x0 + i * 3 + R() * 2, h = 14 + R() * 12, ln = 2 + R() * 4, y = top(x) + 2; BGX.line(g, x, y, x + ln, y - h, '#4a5a58', 1); for (let k = 0; k < 6; k++) rr(g, x + ln + k * 0.5 - 1, y - h - 3 + k, 2, 1, k % 2 ? '#d8dce8' : '#a8b0c8'); }
    // 右邊的桂花樹
    K().fineTree(g, R, 300, 162, 92, { trunk: '#2a221e', leaf: '#20382e', hi: '#3e5e48', lo: '#101e1c' });
    for (let i = 0; i < 70; i++) { const a = R() * 6.28, q = Math.sqrt(R()); rr(g, 300 + Math.cos(a) * 34 * q, 104 + sin(a) * 22 * q, 1, 1, R() < 0.6 ? '#e8c058' : '#fff0a8'); }
    // 草蓆：月餅、柚子、茶壺
    for (let k = 0; k < 9; k++) rr(g, 72 - k, 160 + k, 58, 1, k % 2 ? '#7a7058' : '#8c8268'); rr(g, 72, 160, 58, 1, '#b0a688');
    rr(g, 86, 158, 28, 5, '#4a3428'); rr(g, 86, 158, 28, 1, '#7e6048'); rr(g, 88, 163, 2, 3, '#33241c'); rr(g, 110, 163, 2, 3, '#33241c');
    plate(g, 88, 157, 11); rr(g, 89, 153, 4, 3, '#c08848'); rr(g, 94, 153, 4, 3, '#c08848'); rr(g, 91, 150, 4, 3, '#d09a58'); rr(g, 91, 150, 4, 1, '#f0d090');
    ell(g, 104, 154, 3, 3, '#a8b858'); rr(g, 103, 151, 2, 1, '#d8e088'); rr(g, 109, 152, 4, 5, '#8a94a8'); rr(g, 110, 151, 2, 1, '#c0c8d8');
  };
  // 一盞水燈：紅紙做的小船形燈，水裡有倒影
  const wlamp = (g, x, y, s, t, i) => {
    const f = 0.75 + 0.25 * sin(t * 5 + i * 1.7); x = R0(x); y = R0(y + sin(t * 1.3 + i) * 0.7);
    glow(g, x, y - 1, 6 + s * 4, '#ff9a4a', 0.42 * f);
    rr(g, x - s, y, s * 2 + 1, 1, '#8a2a20'); rr(g, x - s + 1, y - s - 1, s * 2 - 1, s + 1, '#e8502e'); rr(g, x, y - s, 1, s, '#ffe8a0'); if (s > 1) rr(g, x - s, y - 1, 1, 1, '#ff9a58');
    g.globalAlpha = 0.4 * f; for (let k = 0; k < 3 + s; k++) rr(g, x - 1 + sin(t * 3 + k + i), y + 2 + k * 2, 2 + (k % 2), 1, '#ff9a50'); g.globalAlpha = 1;
  };

  // ---------- 七、重陽：登高的山頂 ----------
  const autumnPeak = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 124, ['#3c7cc0', '#6aa2d6', '#a8cce4', '#eae6d4']);
    B.ditherGlow(g, 72, 24, 24, '#fff4c8', 0.45); BGX.disc(g, 72, 24, 7, '#fffbe4');
    B.cloud(g, 180, 20, 70, 7, '#ffffff', '#eef4fa', '#c8d8e8');
    B.peaks(g, R, 104, 58, '#7e9cb0', { lit: '#a0b8c4', dark: '#5e7e94', mist: '#eceee8', mistH: 18, mistA: 0.55, count: 4 });
    B.peaks(g, R, 116, 34, '#7a8a74', { lit: '#a8a878', dark: '#5a6e60', mist: '#f0ece0', mistH: 12, mistA: 0.5, count: 5 });
    // 山谷裡看得到的桃溪：一條亮亮的溪，兩邊是小屋頂和稻田
    B.ditherGrad(g, 108, 140, ['#a4b48c', '#a8b27c', '#98a466', '#869656']); rr(g, 0, 140, 320, 12, '#869656');
    for (let i = 0; i < 40; i++) { const u = R(), y = 110 + u * 18, w = 8 + u * 22, x = R() * 320 - 10, c = ['#dcc668', '#c8b256', '#b4b062', '#e6d484', '#94a25a'][i % 5]; for (let k = 0; k < 1 + u * 2; k++) rr(g, x + k * 2, y + k, w, 1, k ? sh(c, -0.08) : c); }   // 一塊一塊的稻田
    for (let x = 0; x < 320; x++) { const y = 119 + sin(x / 26) * 3.4 + sin(x / 9) * 0.8; rr(g, x, y, 1, 1, x % 4 ? '#b4dcea' : '#e4f6fa'); rr(g, x, y + 1, 1, 1, '#86b8cc'); }
    for (const [x, y] of [[112, 116], [118, 114], [124, 116], [130, 114], [136, 117], [121, 119], [128, 119], [178, 115], [184, 117], [190, 115]]) { rr(g, x, y, 4, 2, '#ece2cc'); rr(g, x - 1, y - 1, 6, 1, '#565864'); rr(g, x, y - 2, 4, 1, '#767886'); }
    rr(g, 133, 109, 1, 4, 'rgba(255,255,255,0.7)'); rr(g, 134, 105, 1, 4, 'rgba(255,255,255,0.45)');   // 炊煙
    for (const [x, y, w, h] of [[-24, 130, 74, 10], [78, 133, 66, 8], [128, 127, 44, 6], [196, 132, 84, 10], [276, 127, 60, 8]]) B.cloud(g, x, y, w, h, '#ffffff', '#eef2f6', '#c4d2e0');   // v201：山腰飄著幾團雲，雲中間看得到山谷
  };
  NEAR.autumn_peak = (g, R) => {
    const B = P();
    // 山頂：黃草坡，中間露出踩平的石頭地
    B.bank(g, 139, ['#8a7434', '#a88e44', '#bfa356', '#d2b866', '#e4cc80'], { seed: 9, tuft: '#ecd890', amp: 7, stones: 10 });
    for (let y = 146; y < 180; y++) { const u = (y - 146) / 34, w = 56 + u * 40 + P().vnoise(y * 0.3, 1, 4) * 14; for (let x = 165 - w; x < 165 + w; x++) if (P().hash(x, y, 8) > Math.abs(x - 165) / w * 1.5 - 0.75) rr(g, x, y, 1, 1, P().vnoise(x * 0.08, y * 0.3, 3) > 0.55 ? '#b4a88e' : '#a4977e'); }
    for (let i = 0; i < 260; i++) { const x = R0(R() * 320), y = 143 + R0(R() * 36), h = 2 + R0(R() * 4); if (y > 148 && x > 112 && x < 218) continue; for (let k = 0; k < h; k++) rr(g, x + (k > 1 ? 1 : 0), y - k, 1, 1, k === h - 1 ? '#f4e2a0' : i % 3 ? '#a88a40' : '#8e7634'); }
    // 左邊歇腳的茅草亭
    rr(g, 14, 146, 66, 3, 'rgba(50,40,30,0.28)');
    for (const x of [22, 68]) { rr(g, x, 104, 4, 44, '#6a4a30'); rr(g, x, 104, 1, 44, '#94704c'); rr(g, x - 1, 145, 6, 3, '#8a8478'); }
    rr(g, 22, 136, 48, 3, '#8a6442'); rr(g, 22, 136, 48, 1, '#b08a60'); rr(g, 24, 139, 2, 8, '#5a3e28'); rr(g, 64, 139, 2, 8, '#5a3e28');
    for (let k = 0; k < 26; k++) { const w = 7 + k * 1.35; for (let x = -w; x < w; x++) { const q = R0(x / (w + 0.1) * 13), n = P().hash(q, k >> 2, 5); rr(g, 47 + x, 82 + k, 1, 1, k < 2 ? '#e4d094' : k % 7 === 6 ? '#8a7038' : n < 0.3 ? '#9c8044' : n > 0.75 ? '#d4b870' : '#bc9e58'); } } for (let x = 8; x < 88; x += 3) rr(g, x, 107, 1, 2 + (x % 2), '#8a7038'); rr(g, 44, 79, 7, 4, '#8a7038');
    // 右邊兩棵紅葉
    const RD = { trunk: '#4a3024', leaf: '#cc4a28', hi: '#f49a48', lo: '#8a2a20' };
    B.rock(g, 300, 152, 40, 14, '#948a7a'); K().fineTree(g, R, 286, 150, 92, RD); K().fineTree(g, R, 246, 146, 58, { trunk: '#4a3024', leaf: '#e08a30', hi: '#ffd068', lo: '#a85820' });
    for (let i = 0; i < 60; i++) rr(g, 226 + R() * 94, 148 + R() * 30, 2, 1, ['#d85a2c', '#f0a048', '#a83a24'][i % 3]);
    // 石桌、五張石凳（五個老朋友以前坐的）
    const st = '#a8a296';
    ell(g, 165, 163, 24, 4, 'rgba(50,40,30,0.24)'); rr(g, 159, 154, 12, 9, sh(st, -0.25)); rr(g, 159, 154, 3, 9, sh(st, -0.1)); rr(g, 156, 162, 18, 2, sh(st, -0.3)); ell(g, 165, 153, 19, 4, sh(st, -0.2)); ell(g, 165, 151, 19, 4, st); ell(g, 164, 150, 16, 2, sh(st, 0.14));
    for (const [x, y] of [[134, 157], [142, 168], [165, 172], [188, 168], [196, 157]]) { rr(g, x - 6, y + 4, 13, 2, 'rgba(50,40,30,0.24)'); for (let k = 0; k < 6; k++) { const w = k === 0 || k === 5 ? 5 : 6; rr(g, x - w, y - 1 + k, w * 2, 1, sh(st, -0.16)); rr(g, x - w, y - 1 + k, 2, 1, sh(st, 0.04)); rr(g, x + w - 3, y - 1 + k, 3, 1, sh(st, -0.32)); } ell(g, x, y - 1, 5, 1, sh(st, 0.16)); }
    // 一叢一叢的菊花
    for (const [x, y] of [[104, 156], [112, 166], [92, 170], [218, 172], [228, 164], [40, 164]]) { rr(g, x - 8, y + 1, 17, 2, 'rgba(60,50,20,0.3)'); for (let i = 0; i < 16; i++) { const dx = (hs(i, x) - 0.5) * 16, dy = -hs(i, y + 9) * 6; rr(g, x + dx, y + dy, 2, 2, i % 2 ? '#4a6e34' : '#6a8e48'); } for (let i = 0; i < 8; i++) { const dx = R0((i - 3.5) * 2.4), dy = R0(-3 - hs(i, y) * 6), c = ['#f0bc30', '#f0ead8', '#ec8c34'][x % 3]; if (i % 2 === 0) Scene201.mum(g, x + dx, y + dy, c, sh(c, 0.45), sh(c, -0.28)); } }
  };

  // ---------- 八、臘八：村口雪地裡的粥棚 ----------
  const labaShed = (g, R) => {
    const B = P(), SN = '#eef2f8', S2 = '#cfdae8', S3 = '#a8b8d0';
    B.ditherGrad(g, 0, 104, ['#7e90ac', '#a0aec4', '#c4ccd8', '#dedfe2']);
    B.cloud(g, 20, 20, 90, 14, '#dce2ea', '#b8c2d0', '#94a2b6'); B.cloud(g, 170, 12, 100, 14, '#d8dee8', '#b4becc', '#94a2b6');
    B.peaks(g, R, 98, 34, '#b8c4d4', { lit: '#eef2f6', dark: '#8c9cb4', mist: '#e4e8ee', mistH: 14, mistA: 0.5, count: 5 });
    // 積了雪的房子
    {
      const [c, q] = layer(); B.houses(q, R, 106, '#6e6460', '#f8c870'); g.drawImage(c, 0, 0);
      const d = q.getImageData(0, 0, 320, 180).data; for (let x = 0; x < 320; x++) for (let y = 40; y < 106; y++) if (d[(y * 320 + x) * 4 + 3] > 200) { const h = 3 + (P().hash(x >> 2, 1, 6) > 0.5 ? 1 : 0); rr(g, x, y - 1, 1, h, '#f6f8fc'); rr(g, x, y - 1 + h, 1, 1, '#b4c2d6'); break; }
    }
    // 雪地
    B.ditherGrad(g, 106, 180, [S2, '#dfe6f0', SN, '#e2e9f2', '#d2dcea']);
    for (let i = 0; i < 90; i++) { const x = R() * 320, y = 110 + R() * 68; rr(g, x, y, 4 + R() * 14, 1, R() < 0.5 ? '#f8fafc' : '#c6d2e2'); }
    // 左邊的村口牌坊
    B.archway(g, 62, 134, 78, 52, '#b83228', '#3a4052', '桃溪村'); for (const [x0, x1, y] of [[10, 114, 81]]) for (let x = x0; x < x1; x++) { const k = Math.abs(x - 62); rr(g, x, y - 12 + (k > 34 ? (k - 34) * 0.12 : 0) - (k > 26 ? 0 : 2), 1, 3, '#f8fafc'); }
    for (const x of [22, 96]) rr(g, x, 130, 10, 3, '#f4f6fa');
    // 腳印：從牌坊走到粥棚
    for (let i = 0; i < 26; i++) { const x = 58 + i * 5.4, y = 148 + sin(i / 4) * 4 + (i % 2) * 4; rr(g, x, y, 3, 2, '#b4c2d6'); rr(g, x, y + 1, 3, 1, '#f8fafc'); }
    // 光禿禿的樹
    for (const [x, y, h] of [[134, 120, 52], [312, 122, 60]]) { B.limb(g, [[x, y], [x + 2, y - h * 0.4], [x - 1, y - h * 0.8]], 5, 1, '#4a3c38'); for (const [a, b, c] of [[-0.3, 0.45, 0.7], [0.3, 0.5, 0.8], [-0.2, 0.65, 0.92], [0.22, 0.7, 0.98]]) { B.limb(g, [[x + 1, y - h * b], [x + h * a, y - h * c]], 2, 1, '#4a3c38'); BGX.line(g, x + 1, y - h * b - 1, x + h * a, y - h * c - 1, '#f0f4f8', 1); } }
    // 粥棚：四根柱子、草頂上一層厚雪、後面掛草簾擋風
    rr(g, 158, 142, 144, 4, 'rgba(70,90,120,0.3)');
    rr(g, 170, 90, 122, 46, '#8a7048'); for (let x = 170; x < 292; x += 3) rr(g, x, 90, 1, 46, x % 2 ? '#6e5836' : '#a88a5a'); for (let y = 98; y < 134; y += 12) rr(g, 170, y, 122, 1, '#5e4a2c');
    B.ditherGlow(g, 230, 124, 46, '#ffa850', 0.3);
    for (const x of [164, 292]) { rr(g, x, 84, 5, 60, '#5a3e2a'); rr(g, x, 84, 1, 60, '#8a6848'); rr(g, x - 1, 142, 8, 3, '#f0f4f8'); }
    for (let k = 0; k < 20; k++) rr(g, 172 - k * 1.1, 66 + k, 118 + k * 2.2, 1, k < 12 ? (k % 5 === 4 ? '#e0e8f2' : '#f8fafc') : k < 14 ? S3 : k % 2 ? '#a08050' : '#80643a'); for (let x = 152; x < 312; x += 5) { rr(g, x, 86, 2, 2 + (x % 3), '#80643a'); if (x % 3 === 0) rr(g, x + 2, 86, 1, 4, '#d8ecfa'); }
    B.lantern(g, 180, 96, '#e0422e', true); B.lantern(g, 282, 96, '#e0422e', true);
    // 兩口大鍋（火和熱氣在會動的那一層）
    for (const x of [204, 252]) {
      rr(g, x - 20, 142, 42, 3, 'rgba(50,50,70,0.3)'); rr(g, x - 18, 126, 37, 17, '#a07254'); rr(g, x - 18, 126, 37, 2, '#c49878'); rr(g, x - 18, 126, 2, 17, '#b88a6a'); rr(g, x + 16, 126, 3, 17, '#785038'); for (let y = 131; y < 142; y += 5) rr(g, x - 17, y, 35, 1, '#7e563e');
      rr(g, x - 6, 133, 13, 10, '#160c08'); rr(g, x - 22, 117, 45, 4, '#3a3a42'); rr(g, x - 22, 117, 45, 1, '#6a6a76'); rr(g, x - 19, 121, 39, 5, '#26262c'); ell(g, x, 117, 19, 2, '#8a4a3a'); for (let i = 0; i < 12; i++) rr(g, x - 15 + R() * 30, 116 + R() * 2, 2, 1, ['#c86a50', '#f0dcb8', '#6a2a24', '#d8a060'][i % 4]);
      BGX.line(g, x + 8, 116, x + 17, 100, '#a88458', 2);
    }
    // 中間：疊好的碗、米袋、柴堆
    table(g, 222, 129, 13, 15, '#8a6040'); for (let i = 0; i < 5; i++) for (const x of [223, 229]) { rr(g, x, 127 - i * 2, 5, 1, '#f4f0e6'); rr(g, x + 1, 128 - i * 2, 3, 1, '#a8a498'); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r >> 1); i++) { const x = 296 + i * 6 + (r % 2) * 3, y = 160 - r * 5; rr(g, x, y - 5, 5, 5, '#8a6038'); rr(g, x + 1, y - 4, 3, 3, '#d8b07a'); if (r === 3) rr(g, x, y - 6, 5, 2, '#f8fafc'); }
    sack(g, 274, 160, 15, 15, '#c8b890'); rr(g, 275, 144, 13, 2, '#f8fafc');
    // 長凳
    rr(g, 106, 168, 30, 3, '#7a5638'); rr(g, 106, 167, 30, 1, '#f4f8fc'); rr(g, 109, 171, 2, 5, '#5a3e28'); rr(g, 131, 171, 2, 5, '#5a3e28');
  };

  // ---------- 登記 ----------
  for (const [id, name, fn] of [['peach_bank', '桃花溪畔', peachBank], ['dragon_race', '龍舟賽的河岸', dragonRace], ['race_boat', '龍舟上', raceBoat], ['qiqiao', '乞巧棚', qiqiao],
    ['cake_shop', '老餅舖', cakeShop], ['moon_bank', '中秋夜的溪邊', moonBank], ['autumn_peak', '登高的山頂', autumnPeak], ['laba_shed', '村口的粥棚', labaShed]]) { Village141.paint(id, name, (g, R, day) => { fn(g, R, day); if (NEAR[id]) near(g, id); }); Stage140.MAP[id] = 1; }

  // ---------- 會動的那一層 ----------
  Object.assign(Village141.live, {
    peach_bank: {
      back(g, t) {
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
  Village141.kit196 = { rr, sh, ell, hs, mod, man, table, plate, sack, basket, layer, stamp, smoke, glow, fall, cloth, kite, CLO, HEAD };   // 後面的 v197festbg 也用這些畫法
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
  const osmYard = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 104, ['#5a94d0', '#8cbce2', '#c8dfea', '#f4ead0']);
    B.ditherGlow(g, 40, 30, 30, '#fff4c8', 0.45); BGX.disc(g, 40, 30, 8, '#fffbe0');
    B.cloud(g, 92, 18, 56, 10, '#ffffff', '#f4f2ee', '#ccd8e4'); B.cloud(g, 262, 34, 44, 8, '#ffffff', '#f4f2ee', '#d4dce4');
    B.peaks(g, R, 92, 22, '#86a4a8', { lit: '#a6bcba', dark: '#68868c', mist: '#f0ecdc', mistH: 10, mistA: 0.4, count: 5 });
    // 後面的圍牆
    rr(g, 0, 84, 320, 50, '#e6dcc8'); for (let i = 0; i < 70; i++) rr(g, R() * 320, 90 + R() * 38, 3 + R() * 8, 1, R() < 0.5 ? '#d6cab2' : '#f0e8d8');
    rr(g, 0, 122, 320, 12, '#a49a88'); for (let x = 0; x < 320; x += 18) rr(g, x, 122, 1, 12, '#8a806e'); rr(g, 0, 128, 320, 1, '#8a806e');
    for (let k = 0; k < 6; k++) { rr(g, 0, 79 + k, 320, 1, k < 1 ? TILE.hi : k === 5 ? TILE.lo : TILE.tile); } for (let x = 0; x < 320; x += 5) { rr(g, x, 80, 1, 5, TILE.lo); rr(g, x + 1, 85, 3, 2, TILE.tile); }
    // 左邊的老屋：門開著，屋簷下掛玉米和辣椒
    rr(g, 0, 74, 112, 62, '#d8cbb0'); rr(g, 0, 126, 112, 10, '#958b7a'); rr(g, 108, 74, 4, 62, '#7a5636'); rr(g, 52, 74, 4, 62, '#7a5636'); rr(g, 0, 74, 112, 3, 'rgba(60,40,20,0.35)');
    K().roof(g, -20, 96, 38, 72, 18, TILE, R, 3, false);
    rr(g, 62, 86, 40, 50, '#5a3e26'); rr(g, 66, 90, 32, 46, '#2a1c14'); rr(g, 66, 90, 11, 46, '#7a5636'); rr(g, 67, 91, 1, 44, '#a07a50'); rr(g, 74, 112, 2, 2, '#d8b058'); rr(g, 80, 120, 14, 2, '#5a4030'); rr(g, 60, 134, 44, 3, '#b0a694');
    K().lattice(g, 14, 92, 26, 20, '#7a5636', '#f0e4c4');
    for (const [x, c] of [[46, '#e8b840'], [58, '#c8382a'], [104, '#e8b840']]) for (let k = 0; k < 6; k++) { rr(g, x, 78 + k * 3, 3, 3, c); rr(g, x, 78 + k * 3, 1, 2, sh(c, 0.35)); }
    // 院子的地：踩硬的泥土、一條石板路
    B.ground(g, 134, '#b89c74', '#c8ae86', R, 150, 'earth'); rr(g, 0, 134, 320, 2, 'rgba(70,50,30,0.3)');
    for (let i = 0; i < 7; i++) { const x = 84 + i * 13 - (i % 2) * 2, y = 140 + i * 5.6; ell(g, x, y + 1, 10 + i, 3, '#8a7e6a'); ell(g, x, y, 10 + i, 3, '#b8b0a0'); rr(g, x - 6 - i / 2, y - 2, 12 + i, 1, '#d2cabc'); }
    // 右邊：石磨、水缸、曬芝麻的竹匾
    rr(g, 282, 138, 30, 3, 'rgba(50,40,20,0.25)'); for (let k = 0; k < 20; k++) { const w = 9 + sin(k / 19 * Math.PI) * 5; rr(g, 297 - w, 119 + k, w * 2, 1, '#6a5446'); rr(g, 297 - w, 119 + k, 3, 1, '#8e7464'); rr(g, 297 + w - 4, 119 + k, 4, 1, '#4a3a30'); } ell(g, 297, 119, 11, 2, '#3a5a6a'); ell(g, 295, 119, 5, 1, '#7aa8b8');
    ell(g, 34, 158, 21, 5, 'rgba(60,40,20,0.28)'); ell(g, 34, 156, 21, 5, '#a8844a'); ell(g, 34, 155, 19, 4, '#d8bc80'); for (let i = 0; i < 60; i++) { const a = R() * 6.28, q = Math.sqrt(R()); rr(g, 34 + cos(a) * 16 * q, 155 + sin(a) * 3 * q, 1, 1, R() < 0.5 ? '#fff4d8' : '#b89860'); }
    // 大桂花樹：樹冠比屋頂還高，密密的小黃花
    const OS = { trunk: '#5e4634', leaf: '#3a6e40', hi: '#6a9c54', lo: '#234a30' };
    ell(g, 214, 146, 62, 6, 'rgba(50,40,20,0.26)');
    K().fineTree(g, R, 212, 146, 152, OS);
    for (let i = 0; i < 460; i++) { const a = R() * 6.28, q = Math.sqrt(R()), x = 212 + cos(a) * 66 * q, y = 40 + sin(a) * 30 * q; const p = g.getImageData(R0(x), R0(y), 1, 1).data; if (p[1] > p[2] + 10 && p[1] > p[0]) { rr(g, x, y, R() < 0.4 ? 2 : 1, 1, R() < 0.55 ? '#f0b830' : '#ffdc70'); } }
    for (const [dx, w] of [[-16, 9], [-8, 6], [10, 8], [18, 7]]) { rr(g, 214 + dx, 144, w, 3, '#4e3828'); rr(g, 214 + dx, 144, w, 1, '#7a5e46'); }   // 露出來的樹根
    for (let i = 0; i < 70; i++) rr(g, 156 + R() * 116, 142 + R() * 14, 1, 1, R() < 0.5 ? '#f0b830' : '#ffe08a');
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

  // ============ 巷尾的小屋：矮牆、一排菊花、牆頭的貓 ============
  const alleyEnd = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 96, ['#5e9ad4', '#94c2e4', '#cfe2ea', '#f2ead6']);
    B.cloud(g, 60, 22, 58, 10, '#ffffff', '#f4f2ee', '#ccd8e4'); B.cloud(g, 236, 14, 46, 8, '#ffffff', '#f4f2ee', '#d4dce4'); B.ditherGlow(g, 282, 32, 26, '#fff4c8', 0.45); BGX.disc(g, 282, 32, 8, '#fffbe0');
    B.houses(g, R, 92, '#9a90a0', false); rr(g, 0, 92, 320, 44, '#756c74'); rr(g, 0, 124, 320, 12, '#5c545a');   // 牆跟牆中間的窄縫看得到後面的陰影
    // 柿子樹：從右邊的牆後面伸出來
    K().fineTree(g, R, 268, 116, 74, { trunk: '#5a4030', leaf: '#5a8242', hi: '#8cac5a', lo: '#36562e' });
    for (let i = 0; i < 26; i++) { const x = 236 + R() * 62, y = 50 + R() * 30, p = g.getImageData(R0(x), R0(y), 1, 1).data; if (p[1] > p[2] + 14) { rr(g, x, y, 3, 3, '#e8742a'); rr(g, x, y, 1, 1, '#ffc07a'); rr(g, x + 1, y - 1, 1, 1, '#4a6a30'); } }
    // 兩邊鄰居的牆
    for (const [x0, w] of [[0, 78], [242, 78]]) {
      rr(g, x0, 72, w, 64, '#e4dac6'); rr(g, x0, 120, w, 16, '#a0968a'); for (let y = 124; y < 136; y += 5) rr(g, x0, y, w, 1, '#867c70'); for (let i = 0; i < 26; i++) rr(g, x0 + R() * (w - 8), 80 + R() * 36, 3 + R() * 6, 1, R() < 0.5 ? '#d2c6ae' : '#f0e8d8');
      for (let k = 0; k < 6; k++) rr(g, x0, 66 + k, w, 1, k < 1 ? TILE.hi : k === 5 ? TILE.lo : TILE.tile); for (let x = x0; x < x0 + w; x += 5) { rr(g, x, 67, 1, 5, TILE.lo); rr(g, x + 1, 72, 3, 2, TILE.tile); }
      rr(g, x0 ? x0 : x0 + w - 3, 72, 3, 64, 'rgba(60,40,30,0.28)');
    }
    for (let i = 0; i < 40; i++) { const x = R() * 34, y = 76 + R() * (30 - x * 0.7); rr(g, x, y, 3, 2, ['#4a7a3c', '#6a9a50', '#386030'][i % 3]); }   // 爬牆的藤
    // 小屋
    rr(g, 84, 84, 152, 52, '#dccdae'); rr(g, 84, 126, 152, 10, '#988e7e'); rr(g, 84, 84, 152, 3, 'rgba(60,40,20,0.35)'); for (let i = 0; i < 24; i++) rr(g, 88 + R() * 140, 92 + R() * 30, 4 + R() * 5, 1, R() < 0.5 ? '#ccbb98' : '#ece0c6');
    for (const x of [84, 136, 178, 233]) { rr(g, x, 84, 4, 52, '#7a5636'); rr(g, x, 84, 1, 52, '#a07a50'); }
    K().roof(g, 112, 208, 48, 82, 22, TILE, R, 3, false);
    rr(g, 140, 90, 38, 46, '#5a3e26'); rr(g, 143, 93, 32, 43, '#38261a'); B.ditherGlow(g, 162, 112, 14, '#ffce80', 0.5); rr(g, 152, 116, 18, 2, '#8a6240'); rr(g, 154, 118, 2, 10, '#6a4a30'); rr(g, 166, 118, 2, 10, '#6a4a30'); rr(g, 157, 112, 5, 4, '#e8e4da'); rr(g, 158, 111, 3, 1, '#a8a498');
    rr(g, 143, 93, 9, 43, '#8a6240'); rr(g, 144, 94, 1, 41, '#b08a5c'); rr(g, 149, 113, 2, 2, '#d8b058'); rr(g, 138, 135, 42, 4, '#b8b0a0'); rr(g, 138, 135, 42, 1, '#d8d0c0'); rr(g, 134, 90, 3, 26, '#c03a30'); rr(g, 181, 90, 3, 26, '#c03a30');
    K().lattice(g, 98, 96, 28, 20, '#7a5636', '#f4e8c4'); K().lattice(g, 194, 96, 28, 20, '#7a5636', '#f4e8c4');
    // 巷子的石板地
    B.ground(g, 136, '#a89e8c', '#b8ae9a', R, 60, 'stone'); for (let r = 0, y = 137; y < 180; r++) { const h = 6 + r * 2; rr(g, 0, y, 320, 1, '#8a8070'); for (let x = (r % 2) * 16; x < 320; x += 32 + r * 4) rr(g, x, y, 1, h, '#91877a'); y += h; } rr(g, 0, 136, 320, 3, 'rgba(50,40,30,0.25)');
    // 門口的菊花：一盆一盆排好，中間留一條路
    const pot = (x, y, c, h) => { rr(g, x - 6, y, 13, 2, 'rgba(50,40,30,0.3)'); rr(g, x - 5, y - 7, 11, 7, '#a85a38'); rr(g, x - 5, y - 7, 2, 7, '#cc8058'); rr(g, x - 6, y - 8, 13, 2, '#bc6a44'); for (let i = 0; i < 11; i++) rr(g, x - 5 + R() * 10, y - 9 - R() * 6, 2, 2, i % 2 ? '#4a7a3a' : '#6a9a4a'); for (const [a, b] of [[-4, -17], [3, -18], [-1, -13], [5, -13], [-6, -12]]) Scene201.mum(g, x + a, y + b, c, h, sh(c, -0.28)); };
    const C = [['#f0c030', '#fff0a0'], ['#f4f0e4', '#ffffff'], ['#c86aa8', '#f0b0d8'], ['#e8803a', '#ffc890']];
    [92, 108, 124].forEach((x, i) => pot(x, 142, ...C[i])); [196, 212, 228].forEach((x, i) => pot(x, 142, ...C[(i + 2) % 4]));
    rr(g, 20, 150, 38, 3, '#8a6240'); rr(g, 20, 150, 38, 1, '#b48c60'); rr(g, 24, 153, 3, 7, '#6a4a30'); rr(g, 51, 153, 3, 7, '#6a4a30'); rr(g, 18, 160, 42, 2, 'rgba(50,40,30,0.25)');
  };
  more('alley_end', {
    back(g, t) {
      // 牆頭睡覺的貓：肚子慢慢起伏，尾巴偶爾甩一下
      const y = 66, b = sin(t * 1.6) > 0 ? 1 : 0, w = mod(t, 7) < 1 ? R0(sin(t * 12) * 2) : 0;
      ell(g, 44, y - 3 - b * 0.5, 8, 3 + b, '#e09a4a'); rr(g, 37, y - 5, 3, 3, '#f4b870'); rr(g, 50, y - 8, 6, 5, '#e09a4a'); rr(g, 50, y - 10, 2, 2, '#e09a4a'); rr(g, 54, y - 10, 2, 2, '#e09a4a'); rr(g, 51, y - 6, 1, 1, '#3a2418'); rr(g, 54, y - 6, 1, 1, '#3a2418'); for (const x of [40, 44, 47]) rr(g, x, y - 6 - b, 1, 3, '#b86e2c');
      for (let k = 0; k < 9; k++) rr(g, 37 - (k > 5 ? 1 : 0) + (k > 4 ? w * (k - 4) * 0.3 : 0), y - 1 + k, 2, 1, k > 6 ? '#f8e0b8' : '#d08a3c');
    },
    front(g, t) { fall(g, t, 7, ['#d8a040', '#a8b050'], { v: 9, dx: -6, sway: 7, big: 0.6, turn: true, top: 50 }); },
  });

  // ============ 二、青崖觀的鐘亭（崖邊，霧來了什麼都看不見） ============
  const bellFog = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 130, ['#8ea4b8', '#b0c2cc', '#d4dcda', '#eee8d8']);
    B.ditherGlow(g, 70, 34, 34, '#fff0c0', 0.5); BGX.disc(g, 70, 34, 8, '#fff8dc');
    B.peaks(g, R, 112, 44, '#7e96a2', { lit: '#9eb2b8', dark: '#5e7884', mist: '#eef0ea', mistH: 18, mistA: 0.55, count: 5 });
    for (const [x, h] of [[20, 20], [52, 14], [86, 22], [118, 15]]) { B.foliage(g, [[x, 124 - h, 13, 7], [x - 9, 129 - h, 10, 6], [x + 10, 128 - h, 10, 6]], ['#6a2a1c', '#a04428', '#cc6a30', '#e89a48', '#f4c878'], x); }
    B.cloudSea(g, R, 124, 22, '#ffffff', '#eceef0', '#c8d0d6');
    // 右邊：道觀的紅牆和屋簷
    rr(g, 284, 70, 36, 72, '#b0443a'); rr(g, 284, 70, 36, 3, '#7a2820'); rr(g, 284, 132, 36, 10, '#8a8478'); K().roof(g, 296, 340, 46, 70, 18, TILE, R, 0, true);
    // 石階外面往下的山坡：草、紅葉、從谷底漫上來的霧
    B.ditherGrad(g, 138, 180, ['#8a9468', '#6e7a52', '#566244']);
    for (let i = 0; i < 70; i++) { const x = R() * 100, y = 140 + R() * 38, h = 2 + R() * 4; for (let k = 0; k < h; k++) rr(g, x + (k > 1 ? 1 : 0), y - k, 1, 1, k > 2 ? '#a8b070' : '#4e5a3c'); }
    B.foliage(g, [[8, 152, 14, 7], [28, 146, 12, 6], [-2, 162, 12, 7]], ['#6a2a1c', '#a04428', '#cc6a30', '#e89a48', '#f4c878'], 5);
    // 石板平台、往山下的石階（左邊）
    for (let y = 138; y < 180; y++) { const u = (y - 138) / 42, x0 = 92 - u * 46; for (let x = R0(x0); x < 320; x++) { const n = P().vnoise(x * 0.08, y * 0.3, 5); rr(g, x, y, 1, 1, n > 0.62 ? '#a8a498' : n > 0.36 ? '#989488' : '#88847a'); } }
    for (let r = 0, y = 138; y < 180; r++) { const h = 6 + r * 2; rr(g, 92 - (y - 138) / 42 * 46, y, 320, 1, '#6e6a60'); for (let x = 60 + (r % 2) * 18; x < 320; x += 36 + r * 3) if (x > 96 - (y - 138)) rr(g, x, y, 1, h, '#74706a'); y += h; }
    for (let i = 0; i < 9; i++) { const y = 140 + i * 5, x1 = 92 - (y - 138) / 42 * 46, w = 30 + i * 3; rr(g, x1 - w, y, w, 5, sh('#908c80', -i * 0.045)); rr(g, x1 - w, y, w, 1, sh('#c0bcae', -i * 0.045)); rr(g, x1 - w, y + 4, w, 1, '#5a564e'); }
    for (let i = 0; i < 60; i++) rr(g, 100 + R() * 210, 142 + R() * 36, 2 + R() * 3, 1, ['#c86a30', '#a84a28', '#7a8a4a'][i % 3]);
    // 平台邊的石欄
    rr(g, 98, 126, 60, 2, '#c4c0b4'); rr(g, 98, 132, 60, 2, '#a4a094'); for (let x = 98; x < 160; x += 15) { rr(g, x, 122, 4, 17, '#c4c0b4'); rr(g, x, 122, 1, 17, '#dcd8cc'); rr(g, x + 1, 120, 2, 2, '#dcd8cc'); }
    // 鐘亭：四根紅柱、重瓦、橫梁
    rr(g, 166, 136, 100, 5, '#b0ac9e'); rr(g, 166, 136, 100, 1, '#d2cec0'); rr(g, 166, 140, 100, 2, '#7a766c');
    for (let y = 71; y < 96; y++) rr(g, 176, y, 80, 1, `rgba(40,36,48,${(0.34 * (1 - (y - 71) / 25)).toFixed(3)})`);   // 簷下的影子，越往下越淡
    for (const x of [172, 254]) { rr(g, x, 66, 6, 71, '#9a3428'); rr(g, x, 66, 2, 71, '#cc5a48'); rr(g, x + 5, 66, 1, 71, '#641c14'); rr(g, x - 1, 133, 8, 4, '#a8a498'); }
    for (const x of [186, 242]) { rr(g, x, 68, 3, 66, '#7a281e'); rr(g, x, 68, 1, 66, '#a04436'); }
    rr(g, 168, 66, 96, 5, '#7a4228'); rr(g, 168, 66, 96, 1, '#b47048'); for (let x = 174; x < 262; x += 12) { rr(g, x, 71, 5, 3, '#4a7a6a'); rr(g, x + 1, 71, 3, 1, '#e8c058'); }
    K().roof(g, 188, 244, 34, 64, 26, TILE, R, 0, true); rr(g, 213, 24, 6, 8, '#e0b850'); rr(g, 214, 20, 4, 5, '#f4dc88'); rr(g, 215, 17, 2, 4, '#e0b850');
    B.rock(g, 104, 142, 26, 10, '#84807a'); K().finePine(g, R, 118, 140, 62, true, -0.16);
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
  const ct = (x) => 116 + sin(x / 50 + 1) * 3, cb = (x) => 142 + sin(x / 38) * 2.4;   // 溪的上緣、下緣
  const muddy = (g, R) => {
    const B = P();
    B.ditherGrad(g, 0, 96, ['#7c98b4', '#a4b8c8', '#ccd6d8', '#ece8dc']);
    B.cloud(g, 40, 22, 80, 13, '#f4f6f8', '#d8dee6', '#aeb8c6'); B.cloud(g, 200, 30, 90, 13, '#f4f6f8', '#d8dee6', '#aeb8c6');
    B.peaks(g, R, 92, 38, '#7c9a94', { lit: '#9cb6a8', dark: '#5a7a78', mist: '#eceee8', mistH: 16, mistA: 0.55, count: 5 });
    B.ditherGrad(g, 88, 180, ['#98b46e', '#82a45c', '#6e944e', '#5e8646', '#527a40']);
    const PF = { trunk: '#5a463a', leaf: '#5a8a4c', hi: '#8ab468', lo: '#3a6438' }, PK = { trunk: '#5a3a30', leaf: '#ea94b4', hi: '#ffd6e2', lo: '#bc6288' };
    for (const [x, y, h, p] of [[14, 102, 44, PF], [52, 98, 32, PF], [92, 98, 30, PK], [196, 98, 30, PF], [232, 100, 38, PK], [272, 101, 40, PF], [308, 104, 46, PF]]) { rr(g, x - 14, y, 30, 2, 'rgba(50,70,30,0.3)'); K().fineTree(g, R, x, y, h, p); }
    // 對岸被水沖出來的土坡：一層一層的黃泥，斷掉的草皮
    for (let x = 96; x < 226; x++) { const u = (x - 96) / 130, h = sin(u * Math.PI) * 17 + P().vnoise(x * 0.2, 2, 3) * 4, y1 = ct(x) + 1; for (let y = R0(y1 - h); y < y1; y++) { const k = (y - y1 + h) / h, n = P().vnoise(x * 0.12, y * 0.5, 6); rr(g, x, y, 1, 1, k < 0.12 ? '#5a7a3a' : n > 0.62 ? '#c89a5a' : n > 0.34 ? '#a87a44' : '#84592f'); } if (x % 7 === 0) rr(g, x, y1 - h * 0.7, 1, h * 0.4, '#6a4a28'); }
    // 溪底（水在會動的那一層）
    for (let x = 0; x < 320; x++) { const a = R0(ct(x)), b = R0(cb(x)); rr(g, x, a - 2, 1, 2, '#6a7040'); rr(g, x, a, 1, b - a, '#7a6a4a'); rr(g, x, b, 1, 3, '#5a5a34'); rr(g, x, b + 3, 1, 1, '#a0bc6c'); }
    // 近岸：草、野花、一整片艾草
    for (let i = 0; i < 240; i++) { const x = R0(R() * 320), y = 148 + R0(R() * 32), h = 2 + R0(R() * 3); for (let k = 0; k < h; k++) rr(g, x + (k > 1 ? (i % 3) - 1 : 0), y - k, 1, 1, k === h - 1 ? '#9cc068' : '#4a7638'); }
    for (const [x, y] of [[24, 158], [38, 168], [56, 160], [14, 172], [66, 172], [260, 162], [276, 172], [292, 160], [306, 170], [248, 174]]) {
      rr(g, x - 7, y, 15, 2, 'rgba(40,60,30,0.35)');
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 3, h = 13 - Math.abs(i - 2) * 2; for (let k = 0; k < h; k++) { const px = x + a * (0.35 + 0.65 * k / h); rr(g, px, y - k, 1, 1, '#5c7a4a'); if (k > 1 && k % 3 === 2) for (const d of [-1, 1]) { rr(g, px + d, y - k, 1, 1, '#86a874'); rr(g, px + d * 2, y - k - 1, 1, 1, '#dce8d0'); } } rr(g, x + a, y - h, 1, 1, '#d0e0c0'); }
    }
    for (let i = 0; i < 12; i++) B.rock(g, 6 + R() * 308, cb(R() * 320) + 3 + R() * 3, 5 + R() * 9, 3 + R() * 4, R() < 0.5 ? '#8e8a7c' : '#787a74');
  };
  const creek = (muddyWater) => once(muddyWater ? 'mudw' : 'clrw', (q) => {
    const C = muddyWater ? ['#7a5a30', '#a07a44', '#b8905a', '#c8a470', '#dcc090'] : ['#3a7c98', '#5a9cb8', '#78b4cc', '#92c8da', '#c8e8ee'];
    for (let x = 0; x < 320; x++) { const a = R0(ct(x)), b = R0(cb(x)); for (let y = a; y < b; y++) { const u = (y - a) / (b - a), n = P().vnoise(x * 0.07, y * 0.42, 7); if (!muddyWater && u > 0.5 && P().hash(x >> 2, y >> 1, 5) > 0.86) { rr(q, x, y, 1, 1, '#8a9a90'); continue; } rr(q, x, y, 1, 1, u < 0.1 ? C[0] : n > 0.72 ? C[4] : n > 0.54 ? C[3] : n > 0.32 ? C[2] : C[1]); } }
  });
  let WIL = null;   // 老柳樹：畫一次，照角度轉
  const willow = () => { if (WIL) return WIL; const c = PX.canvas(150, 120), g = c.getContext('2d'); g.imageSmoothingEnabled = false; P().willow(g, typeof exRand === 'function' ? exRand('v197w') : Math.random, 70, 114, 92); for (const [x0, y0, x1, y1] of [[66, 112, 56, 119], [70, 113, 70, 120], [74, 112, 84, 119], [68, 113, 62, 120], [73, 113, 79, 120]]) BGX.line(g, x0, y0, x1, y1, '#4a3424', 2); return (WIL = c); };
  more('muddy_creek', {
    back(g, t) {
      const c = since('clear', t), u = c < 0 ? 0 : ease(c / 7);
      g.drawImage(creek(true), 0, 0); if (u > 0) { g.globalAlpha = u; g.drawImage(creek(false), 0, 0); g.globalAlpha = 1; }
      for (let i = 0; i < 34; i++) { const x = mod(hs(i, 31) * 340 - t * (12 + hs(i, 33) * 8), 340) - 10, y = ct(x) + 3 + hs(i, 32) * (cb(x) - ct(x) - 5); g.globalAlpha = 0.5; rr(g, x, y, 5 + hs(i, 34) * 5, 1, u > 0.5 ? '#e8f8fc' : '#e4cc9c'); } g.globalAlpha = 1;
      const st = F('tree') || 'down', p = since('pull', t), W = willow();
      if (st === 'cut') {   // 鋸成三段抬上岸、柳枝插滿土坡
        for (let i = 0; i < 3; i++) { const x = 232 - i * 4, y = 158 - (i === 2 ? 7 : 0) + (i === 1 ? 6 : 0); rr(g, x, y + 7, 40, 2, 'rgba(0,0,0,0.25)'); rr(g, x, y, 40, 8, '#6a4e36'); rr(g, x, y, 40, 2, '#8e6c4c'); rr(g, x, y + 7, 40, 1, '#3e2c1e'); ell(g, x, y + 4, 3, 4, '#d8b888'); ell(g, x, y + 4, 1, 2, '#a88454'); }
        const n = Math.min(17, Math.floor(since('twig', t) * 4)); for (let i = 0; i < n; i++) { const x = 104 + i * 7, y = ct(x) - 3 - (i % 3) * 3, s = sin(t * 2 + i) > 0.4 ? 1 : 0; rr(g, x, y - 9, 1, 10, '#6a5234'); for (let k = 0; k < 4; k++) { rr(g, x - 1 - (k % 2) + s, y - 9 + k * 2, 2, 1, '#8ac060'); rr(g, x + 1 + s, y - 8 + k * 2, 2, 1, '#6aa04a'); } }
      } else {
        const a = st === 'up' ? 0 : p >= 0 ? 1.32 * (1 - ease(p / 6)) : 1.32, k = 1 - a / 1.32;
        const bx = 118 - 0 * k, by = 143 + 3 * k;
        g.save(); g.imageSmoothingEnabled = false; g.translate(bx, by); g.rotate(a + (p >= 0 && p < 6 ? sin(t * 5) * 0.012 : 0)); g.drawImage(W, -70, -115); g.restore();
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
  const shed = (g, R) => {
    const B = P();
    // 木板牆：上暗下亮，梁上掛著舊槳
    for (let y = 0; y < 138; y++) rr(g, 0, y, 320, 1, sh('#6a4a30', -0.42 + y / 138 * 0.42));
    for (let x = 0; x < 320; x += 13) { rr(g, x, 0, 1, 138, 'rgba(20,10,6,0.55)'); rr(g, x + 1, 0, 1, 138, 'rgba(255,220,160,0.07)'); } for (let i = 0; i < 90; i++) rr(g, R() * 320, R() * 136, 1, 4 + R() * 9, 'rgba(30,16,8,0.28)');
    for (const y of [16, 50]) { rr(g, 0, y, 320, 7, '#4e3420'); rr(g, 0, y, 320, 1, '#80583a'); rr(g, 0, y + 7, 320, 2, 'rgba(0,0,0,0.35)'); }
    for (const x of [28, 292]) { rr(g, x, 0, 8, 140, '#553822'); rr(g, x, 0, 2, 140, '#865e3e'); rr(g, x + 7, 0, 1, 140, '#2c1a0e'); }
    for (let i = 0; i < 6; i++) { const x = 44 + i * 12, y = 58; rr(g, x, y, 2, 30, '#a87e4c'); rr(g, x - 1, y + 24, 4, 14, i % 2 ? '#b8443a' : '#c89a58'); rr(g, x - 1, y + 24, 1, 14, '#e0b878'); }
    // 牆上的工具：鋸子、曲尺、刨子的架子
    rr(g, 126, 62, 34, 3, '#8a6240'); for (const [x, w, h, c] of [[128, 2, 16, '#c8ccd0'], [134, 7, 5, '#a87c50'], [144, 2, 12, '#8a8e94'], [150, 8, 6, '#b88a5a']]) { rr(g, x, 65, w, h, c); rr(g, x, 65, 1, h, sh(c, 0.3)); }
    // 地：刨花、木屑
    B.ground(g, 136, '#8a6e4c', '#9c7e58', R, 160, 'earth'); rr(g, 0, 136, 320, 3, 'rgba(20,10,4,0.4)');
    for (let i = 0; i < 120; i++) { const x = R() * 320, y = 144 + R() * 34; rr(g, x, y, 2 + R() * 3, 1, R() < 0.5 ? '#e4c48c' : '#c8a468'); if (R() < 0.3) rr(g, x + 1, y - 1, 1, 1, '#f4dca8'); }
    // 漆桶、木料
    for (const [x, c] of [[262, '#c0322a'], [276, '#e0b040']]) { rr(g, x - 1, 156, 13, 2, 'rgba(0,0,0,0.3)'); rr(g, x, 146, 11, 10, '#5a4030'); rr(g, x, 146, 2, 10, '#80604a'); rr(g, x, 149, 11, 1, '#38281c'); ell(g, x + 5, 146, 5, 1, c); }
    for (let k = 0; k < 4; k++) { rr(g, 6 + k * 2, 164 - k * 5, 44, 5, k % 2 ? '#b08858' : '#a07a4c'); rr(g, 6 + k * 2, 164 - k * 5, 44, 1, '#d4ae7c'); rr(g, 49 + k * 2, 164 - k * 5, 2, 5, '#d8bc90'); }
  };
  const NEWB = { R: '#c8382c', h: '#ee6a50', r: '#86201a', g: '#f4cc50', G: '#3a8a4c', l: '#7ed080', w: '#e4c894', k: '#e4c894', p: '#4a100e' };
  let NH = null; const newHead = () => NH || (NH = stamp(HEAD, NEWB));
  more('dragon_shed', {
    back(g, t) {
      // 大門：拉開以後看得到發亮的河
      const d = since('door', t), u = d < 0 ? 0 : ease(d / 1.8), x0 = 170, w = 118;
      const riv = once('shedriver', (q, R) => { const B = P(); B.ditherGrad(q, 58, 104, ['#a8d4f0', '#d8ecf4', '#fffbe8']); B.peaks(q, R, 100, 14, '#8ab0ac', { lit: '#a8c8bc', dark: '#6a9090', mist: '#f0f4e8', mistH: 6, mistA: 0.4, count: 5 }); B.water(q, R, 100, 138, '#a4dcea', '#5aa4c4'); });
      if (u > 0) { g.drawImage(riv, x0, 58, w, 80, x0, 58, w, 80); for (let i = 0; i < 14; i++) { g.globalAlpha = 0.4 + 0.4 * sin(t * 3 + i * 2); rr(g, x0 + mod(hs(i, 41) * w + t * 5, w - 8), 104 + hs(i, 42) * 30, 7, 1, '#ffffff'); } g.globalAlpha = 1; }
      for (const s of [0, 1]) {
        const half = w / 2, open = R0(half * u * 0.94), dx = s ? x0 + half + open : x0, ww = half - open; if (ww < 2) continue;
        rr(g, dx, 58, ww, 80, '#8a5c38'); for (let x = 0; x < ww; x += 9) { rr(g, dx + x, 58, 1, 80, '#5a381e'); rr(g, dx + x + 1, 58, 1, 80, '#a87850'); } for (const y of [68, 122]) { rr(g, dx, y, ww, 4, '#6a4226'); rr(g, dx, y, ww, 1, '#a07048'); }
        if (!u) rr(g, s ? dx + 3 : dx + ww - 6, 98, 3, 6, '#d8b058');
      }
      rr(g, x0 - 5, 54, w + 10, 5, '#4a2e1a'); rr(g, x0 - 5, 54, w + 10, 1, '#8a6040'); for (const x of [x0 - 5, x0 + w]) { rr(g, x, 54, 5, 84, '#4a2e1a'); rr(g, x, 54, 1, 84, '#8a6040'); }
      if (!F('gone')) {
        // 架子上的新龍舟
        for (const x of [40, 128]) { BGX.line(g, x, 146, x + 8, 124, '#8a6240', 3); BGX.line(g, x + 26, 146, x + 18, 124, '#8a6240', 3); rr(g, x - 4, 123, 34, 4, '#a87a50'); rr(g, x - 4, 123, 34, 1, '#d0a274'); rr(g, x - 6, 146, 38, 2, 'rgba(0,0,0,0.3)'); }
        for (let x = -6; x < 196; x++) { const q = Math.max(0, (x - 120) / 76), top = 108 - q * q * 16, bot = 124 - q * q * 9; for (let y = R0(top); y < bot; y++) { const v = (y - top) / (bot - top); rr(g, x, y, 1, 1, y === R0(top) ? '#ffa080' : v < 0.16 ? '#ee6a50' : v < 0.24 ? '#f4cc50' : v > 0.82 ? '#6a1612' : (mod(x + ((y >> 2) % 2) * 4, 8) < 1 ? '#a82a20' : '#c8382c')); } }
        g.imageSmoothingEnabled = false; g.drawImage(newHead(), 166, 58, 72, 64);
        // 眼睛：木頭色 → 點上去（凶：眼角往上挑；溫和：眼角往下）
        const ey = since('eye', t), ex = 190, eyy = 74;
        rr(g, ex + 2, eyy, 10, 8, '#e8d0a0'); rr(g, ex + 2, eyy, 10, 1, '#fff0cc');
        if (ey >= 0) {
          const n = Math.min(1, ey / 1.2);
          if (F('mild')) { rr(g, ex + 2, eyy, R0(10 * n), 8, '#fffaf0'); if (n > 0.5) { ell(g, ex + 8, eyy + 4, 3, 3, '#1a1010'); rr(g, ex + 7, eyy + 2, 2, 2, '#ffffff'); } rr(g, ex + 1, eyy - 1, 9, 1, '#1a1010'); rr(g, ex + 10, eyy, 3, 1, '#1a1010'); rr(g, ex, eyy, 1, 3, '#1a1010'); }
          else { rr(g, ex + 2, eyy, R0(10 * n), 8, '#fffaf0'); if (n > 0.5) { ell(g, ex + 8, eyy + 4, 2, 3, '#1a1010'); rr(g, ex + 7, eyy + 2, 1, 2, '#ffffff'); } for (let k = 0; k < 13; k++) rr(g, ex + k, eyy - 4 + R0(k * 0.36), 2, 2, '#1a1010'); }
          if (ey < 3) glow(g, ex + 8, eyy + 4, 22, '#ffe8a0', 0.7 * (1 - ey / 3));
        }
        for (let k = 0; k < 14; k++) for (const s of [0, 1]) rr(g, 232 + k * 0.8 - s * 6, 96 + k + sin(t * 2.2 + k * 0.4 + s) * 1.4, 1, 1, k % 3 ? '#fffaf0' : '#e0d8c8');   // 龍鬚
      }
      // 從木板縫照進來的光
      g.save(); try { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.07 + 0.02 * sin(t + i); g.fillStyle = '#ffdc98'; g.beginPath(); g.moveTo(56 + i * 70, 23); g.lineTo(62 + i * 70, 23); g.lineTo(110 + i * 70, 178); g.lineTo(84 + i * 70, 178); g.fill(); } if (u > 0) { g.globalAlpha = 0.24 * u; g.fillStyle = '#fff0c0'; g.beginPath(); g.moveTo(x0, 138); g.lineTo(x0 + w, 138); g.lineTo(x0 + w + 10, 180); g.lineTo(x0 - 40, 180); g.fill(); } } finally { g.restore(); }
      for (let i = 0; i < 18; i++) { const q = mod(hs(i, 45) + t * 0.025, 1); g.globalAlpha = 0.4 * sin(q * Math.PI); rr(g, 50 + hs(i, 46) * 230 + sin(t * 0.6 + i) * 4, 30 + q * 110, 1, 1, '#ffe8b8'); } g.globalAlpha = 1;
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
    g3_coinrow(g, x, y, t) { for (let i = 0; i < 6; i++) { const px = x - 15 + i * 6; ell(g, px, y - 2, 2, 2, '#8a5a18'); ell(g, px, y - 3, 2, 2, '#e8b848'); rr(g, px, y - 3, 1, 1, '#6a4010'); if ((i + Math.floor(t * 1.5)) % 6 === 0) rr(g, px - 1, y - 5, 1, 1, '#fff8d0'); } },   // 排成一排的六枚銅板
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
    g3_sweep(g, x, y, t) {   // 劍氣橫掃，落葉全被掃到牆邊
      const u = since('sweep', t), v = ease((u - 0.15) / 1.1); if (u < 0.75) { const k = u / 0.75; for (let i = -70; i <= 70; i++) { const a = i / 70, px = 60 + k * 230 - Math.abs(a) * 34, py = 116 + a * 46; al(g, (1 - k) * (1 - Math.abs(a)), () => { rr(g, px, py, 5, 1, '#ffffff'); rr(g, px - 9, py, 9, 1, '#a8d8ff'); }); } }
      for (let i = 0; i < 64; i++) { const x0 = 60 + hs(i, 1) * 180, y0 = 84 + hs(i, 2) * 78, x1 = 150 + hs(i, 3) * 100, y1 = 54 + hs(i, 4) * 5, q = ease((v - hs(i, 5) * 0.25) / 0.75), px = x0 + (x1 - x0) * q, py = y0 + (y1 - y0) * q - sin(q * Math.PI) * 14; rr(g, px, py, i % 3 ? 2 : 3, q > 0 && q < 1 && sin(t * 14 + i) > 0 ? 2 : 1, ['#e08a2c', '#c85a20', '#f0b040', '#a84a1c'][i % 4]); }
    },
    g3_leaves(g) { for (let i = 0; i < 64; i++) rr(g, 60 + hs(i, 1) * 180, 84 + hs(i, 2) * 78, i % 3 ? 2 : 3, 1, ['#e08a2c', '#c85a20', '#f0b040', '#a84a1c'][i % 4]); },   // 掃之前散了一地的落葉
    g3_leaf(g, x, y, t) { const e = ent('yan') || { x, y }, u = Math.min(1, since('leaf', t) / 2.6), px = e.x - 50 + u * 46, py = e.y - 34 + u * 30 + sin(u * 11) * 5; rr(g, px, py, 4, 2, '#e8902c'); rr(g, px + 1, py - 1, 2, 1, '#ffc060'); rr(g, px + 4, py + 1, 1, 1, '#8a4a1c'); },   // 飄過他袖子旁邊的一片葉子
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

  // ---------- 桃溪的河灘（海老大半夜拉你去抓魚）：有月亮的夜裡、對岸的樹林、鵝卵石灘（2026-12-26 從天剛亮改成夜裡） ----------
  const ct = (x) => 112 + sin(x * 0.021) * 4, cb = (x) => 140 + sin(x * 0.026 + 1) * 4, P = () => window.BG43;
  const shoal = (g, R) => {
    const B = P(); B.ditherGrad(g, 0, 92, ['#0a1030', '#14204a', '#22315e', '#3a4a76']); B.stars(g, R, 60, 66, '#d0d8ff', '#ffe4a8');
    B.ditherGlow(g, 232, 36, 46, '#ffe8b0', 0.26); BGX.disc(g, 232, 36, 13, '#cdb98a'); BGX.disc(g, 232, 36, 12, '#fff4d0'); BGX.disc(g, 231, 35, 10, '#fffae6');
    B.cloud(g, 40, 26, 86, 9, '#8088ac', '#4a5684', '#2c3860'); B.cloud(g, 176, 56, 104, 8, '#8088ac', '#4a5684', '#2c3860'); B.peaks(g, R, 92, 36, '#222e50', { lit: '#36446a', dark: '#161f3a', mist: '#5a6a94', mistH: 14, mistA: 0.35, count: 5 });
    // 樹、河水、石灘照白天的顏色畫在另一張上，整張壓暗再貼回來
    const top = g, L = PX.canvas(320, 180); g = L.getContext('2d');
    B.ditherGrad(g, 88, 116, ['#7c8c5c', '#66804c', '#50703e']); rr(g, 0, 116, 320, 64, '#a89478'); const PF = { trunk: '#4a3a34', leaf: '#4c7848', hi: '#8ca45c', lo: '#2e5236' };
    for (const [x, y, h] of [[10, 104, 46], [44, 100, 34], [78, 102, 40], [118, 99, 30], [150, 101, 36], [188, 99, 30], [262, 101, 38], [296, 104, 46]]) { rr(g, x - 13, y, 28, 2, 'rgba(30,50,30,0.35)'); Village141.kit156.fineTree(g, R, x, y, h, PF); }
    for (let x = 0; x < 320; x++) { const a = R0(ct(x)), b = R0(cb(x)); rr(g, x, a - 2, 1, 2, '#5a6a40'); for (let y = a; y < b; y++) { const u = (y - a) / (b - a), n = B.vnoise(x * 0.06, y * 0.42, 7), s = Math.abs(x - 232) < 16 - u * 6 && hs(x >> 2, y) > 0.4; rr(g, x, y, 1, 1, s ? '#fff0c8' : u < 0.1 ? '#34546c' : n > 0.66 ? '#c8b8b4' : n > 0.48 ? '#7ca0b4' : n > 0.3 ? '#5c869e' : '#466e88'); } rr(g, x, b, 1, 2, '#e8dcc4'); }
    for (let y = 138; y < 180; y++) for (let x = 0; x < 320; x++) { if (y < cb(x) + 2) continue; const n = B.vnoise(x * 0.09, y * 0.2, 3); rr(g, x, y, 1, 1, n > 0.6 ? '#b8a488' : n > 0.35 ? '#a89478' : '#96826a'); }
    for (let i = 0; i < 330; i++) { const x = R0(hs(i, 1) * 320), y = R0(144 + hs(i, 2) * 35), w = 2 + R0(hs(i, 3) * 4 * (y - 130) / 50); if (y < cb(x) + 3) continue; const c = ['#8a8684', '#a8a09a', '#746e6c', '#c0b4a4', '#96785c'][i % 5]; rr(g, x, y + 1, w + 1, 1, '#6e5e4c'); rr(g, x, y - 1, w, 2, c); rr(g, x, y - 1, Math.max(1, w - 1), 1, sh(c, 0.25)); }
    for (let i = 0; i < 9; i++) B.rock(g, [8, 26, 60, 98, 226, 252, 280, 300, 314][i], [148, 156, 146, 145, 146, 148, 152, 147, 160][i], 6 + hs(i, 5) * 9, 4 + hs(i, 6) * 4, i % 2 ? '#7c7876' : '#8e8880');
    for (const [x0, n] of [[4, 9], [300, 9]]) for (let i = 0; i < n; i++) { const x = x0 + i * 2.4, h = 16 + hs(i, 8) * 16; BGX.line(g, x, 178, x + (hs(i, 9) - 0.5) * 9, 178 - h, i % 2 ? '#5c7840' : '#7c9850', 1); }
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.6; g.fillStyle = '#121c3c'; g.fillRect(0, 0, 320, 180); top.drawImage(L, 0, 0);
  };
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
    g4chair(g, x, y) { shade(g, x, y, 14); rr(g, x - 6, y - 19, 2, 19, '#6a4228'); rr(g, x - 6, y - 19, 1, 19, '#9a6a40'); rr(g, x - 4, y - 18, 1, 9, '#8a5a34'); rr(g, x - 6, y - 9, 12, 2, '#a87448'); rr(g, x - 6, y - 9, 12, 1, '#c89868'); rr(g, x + 4, y - 7, 2, 7, '#6a4228'); rr(g, x - 3, y - 7, 1, 6, '#4a2c18'); },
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
  const { rr, sh, ell, hs, mod, man, table, plate, basket, layer, smoke, glow, CLO } = Village141.kit196;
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
  const lampBank = (g, R) => {
    const B = P();
    night(g, R, 104, { way: [36, 0, 300, 90], star: [[116, 22, '#d8e8ff'], [226, 66, '#ffe8c0']], moon: [38, 34] });
    B.peaks(g, R, 98, 26, '#1e2a4c', { lit: '#32406a', dark: '#141c38', mist: '#4c5c8c', mistH: 12, mistA: 0.35, count: 5 });
    B.houses(g, R, 101, '#181e36', '#f8c060'); rr(g, 0, 100, 320, 6, '#222c42'); rr(g, 0, 100, 320, 1, '#465272');
    { const [c, q] = layer(); for (const x of [64, 196]) B.willow(q, R, x, 103, 36); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.66; q.fillStyle = '#101a38'; q.fillRect(0, 0, 320, 180); g.drawImage(c, 0, 0); }
    for (let i = 0; i < 9; i++) man(g, 96 + i * 25 + R0(R() * 9), 104, ['#39406a', '#4a3a5c', '#2e4a5e', '#5a4448'][i % 4], i);   // 對岸放燈的人
    B.water(g, R, 106, 154, '#22386a', '#0e1838', 40, '#ffeec0');
    for (let i = 0; i < 170; i++) { const u = R(), x = 60 + u * 230 + (R() - 0.5) * 60, y = 110 + u * 34 + (R() - 0.5) * 8; rr(g, x, y, R() < 0.4 ? 2 : 1, 1, R() < 0.3 ? '#e8ecff' : '#6474ac'); }   // 銀河的倒影
    // 近岸：草坡、下到水邊的石階、一塊可以坐的大石頭
    const top = (x) => 151 + sin(x / 38) * 2.2 + sin(x / 11) * 0.8;
    for (let x = 0; x < 320; x++) { const y = R0(top(x)); rr(g, x, y, 1, 180 - y, '#24342c'); rr(g, x, y, 1, 1, '#6a7c70'); rr(g, x, y + 1, 1, 2, '#384c40'); }
    for (let i = 0; i < 420; i++) { const x = R0(R() * 320), y = R0(155 + R() * 25), h = 1 + R0(R() * 3); rr(g, x, y - h, 1, h, R() < 0.3 ? '#54705c' : R() < 0.5 ? '#182620' : '#30443a'); }
    for (let i = 0; i < 4; i++) { const w = 64 + i * 8, y = 145 + i * 5; rr(g, 160 - w / 2, y, w, 5, '#4a5468'); rr(g, 160 - w / 2, y, w, 1, '#8a96aa'); rr(g, 160 - w / 2, y + 4, w, 1, '#222a3c'); for (let k = 0; k < 4; k++) rr(g, 160 - w / 2 + 6 + R() * (w - 14), y + 2, 5, 1, '#3c465a'); }
    for (const [x0, n] of [[18, 10], [240, 9], [92, 6]]) for (let i = 0; i < n; i++) { const x = x0 + i * 3 + R() * 2, h = 13 + R() * 13, ln = 2 + R() * 4, y = top(x) + 2; line(g, x, y, x + ln, y - h, '#445650'); for (let k = 0; k < 6; k++) rr(g, x + ln + k * 0.5 - 1, y - h - 3 + k, 2, 1, k % 2 ? '#c8cce0' : '#98a2c0'); }
    { const [c, q] = layer(); B.willow(q, R, 296, 172, 118); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.42; q.fillStyle = '#0e1830'; q.fillRect(0, 0, 320, 180); g.drawImage(c, 0, 0); }
    B.rock(g, 58, 168, 30, 11, '#5c6478');
  };
  // 一盞水燈（s 大小；kind：紙燈、西瓜龍燈、挖兩個洞的西瓜燈）
  const wlamp = (g, x, y, s, t, i, kind) => {
    const f = 0.75 + 0.25 * sin(t * 5 + i * 1.7); x = R0(x); y = R0(y + sin(t * 1.3 + i) * 0.7);
    glow(g, x, y - 1, 6 + s * 4, kind ? '#b8e060' : '#ff9a4a', 0.42 * f);
    if (kind) {
      for (let k = 0; k < 6; k++) { const w = Math.round(Math.sqrt(1 - Math.pow((k - 0.5) / 6, 2)) * 7); rr(g, x - w, y - 1 + k * 0.8, w * 2 + 1, 1, k % 2 ? '#2e6a38' : '#4a9a4a'); } rr(g, x - 6, y - 2, 13, 1, '#f0f4c8');
      if (kind === 'dragon') { for (let q = 0; q < 5; q++) rr(g, x - 6 + q * 3, y - 5 - (q % 2) * 2, 3, 3, '#7ac858'); rr(g, x + 6, y - 10, 4, 4, '#a8e070'); rr(g, x + 9, y - 8, 3, 2, '#d8f8a0'); rr(g, x + 7, y - 9, 1, 1, '#1a2a10'); rr(g, x + 5, y - 12, 1, 2, '#e8f8b0'); rr(g, x + 8, y - 12, 1, 2, '#e8f8b0'); for (let q = 0; q < 4; q++) rr(g, x - 4 + q * 4, y + 1, 2, 1, '#e8ffb0'); }
      else { rr(g, x - 5, y - 6, 11, 4, '#4a9a4a'); rr(g, x - 4, y - 7, 9, 1, '#6aba5a'); rr(g, x - 3, y - 5, 2, 2, '#fff0a0'); rr(g, x + 2, y - 5, 2, 2, '#fff0a0'); smoke(g, x + 1, y - 8, t, { n: 4, h: 9, a: 0.3, w: 2 }); }
    } else { rr(g, x - s, y, s * 2 + 1, 1, '#8a2a20'); rr(g, x - s + 1, y - s - 1, s * 2 - 1, s + 1, ['#e8502e', '#f0a030', '#e8708a'][i % 3]); rr(g, x, y - s, 1, s, '#ffe8a0'); if (s > 1) rr(g, x - s, y - 1, 1, 1, '#ff9a58'); }
    g.globalAlpha = 0.4 * f; for (let k = 0; k < 3 + s; k++) rr(g, x - 1 + sin(t * 3 + k + i), y + 2 + k * 2, 2 + (k % 2), 1, kind ? '#c8f070' : '#ff9a50'); g.globalAlpha = 1;
  };
  const drift = (g, t, n) => { for (let i = 0; i < n; i++) { const far = i % 3, y = [110, 119, 130][far] + hs(i, 5) * 6, x = mod(hs(i, 6) * 340 - t * [2, 3.2, 4.6][far], 344) - 12; wlamp(g, x, y, [1, 2, 3][far], t, i); } };
  Village141.live.lamp_bank = {
    back(g, t) {
      drift(g, t, 21);
      const a = since('mine', t); if (a >= 0) wlamp(g, 154 - a * 4.4, 147 - ease(a / 7) * 10, 3, t, 4);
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
  const melonShed = (g, R) => {
    const B = P();
    night(g, R, 118, { way: [0, 30, 320, 10], star: [[96, 36, '#d8e8ff'], [232, 12, '#ffe8c0']], moon: [286, 58] });
    B.peaks(g, R, 112, 24, '#1a2644', { lit: '#2c3a60', dark: '#121a34', mist: '#465684', mistH: 10, mistA: 0.3, count: 4 }); B.houses(g, R, 114, '#161c32', '#f4bc60');
    B.ground(g, 114, '#2c3428', '#38432f', R, 160, 'earth'); for (let y = 118; y < 132; y += 4) for (let x = 0; x < 320; x += 3) rr(g, x + (y % 3), y, 2, 2, R() < 0.5 ? '#2a4632' : '#36583c');   // 遠處一畦一畦的菜
    B.ditherGlow(g, 170, 158, 84, '#c8d4f0', 0.12);
    // 竹竿搭的棚子：四根柱子、頂上的竹架
    const post = (x, y0, y1) => { rr(g, x, y0, 4, y1 - y0, '#6a5a38'); rr(g, x, y0, 1, y1 - y0, '#a89460'); rr(g, x + 3, y0, 1, y1 - y0, '#3e341e'); for (let y = y0 + 9; y < y1; y += 17) rr(g, x - 1, y, 6, 1, '#8a784a'); rr(g, x - 3, y1 - 1, 10, 2, 'rgba(0,0,0,0.35)'); };
    post(76, 52, 134); post(246, 52, 134);
    for (let k = 0; k < 6; k++) rr(g, 30 - k * 6, 50 - k * 6 + 6, 262 + k * 12, 2, k % 2 ? '#6a5a38' : '#8a784a');
    for (let x = 20; x < 312; x += 19) line(g, x + (x - 160) * 0.12, 26, 160 + (x - 160) * 0.86, 58, '#5a4c2e', 1);
    // 藤蔓和葉子：棚頂密密一層，邊上垂下來
    const LV = ['#122a20', '#1c3e2c', '#28563a', '#3a7048', '#5a925c'];
    const leaf = (x, y, s) => { const c = 1 + ((R() * 3) | 0); for (let dy = -s; dy <= s; dy++) { const w = s + 1 - Math.abs(dy) * 0.7; rr(g, x - w, y + dy, w * 2, 1, LV[dy < 0 ? Math.min(4, c + 1) : c]); } rr(g, x, y - s, 1, s * 2, LV[Math.max(0, c - 1)]); };
    for (let i = 0; i < 300; i++) { const x = R() * 330 - 5, y = 12 + Math.pow(R(), 0.8) * 48; leaf(R0(x), R0(y), 2 + ((R() * 3) | 0)); }
    for (let i = 0; i < 34; i++) { const x = R0(4 + i * 9.4 + R() * 5), n = 3 + ((R() * 7) | 0); for (let k = 0; k < n; k++) { rr(g, x + sin(k) * 1.5, 58 + k * 4, 1, 4, '#28563a'); if (k % 2) leaf(R0(x + (k % 4 ? 3 : -3)), 60 + k * 4, 2); } }
    // 掛著的絲瓜、瓠瓜
    for (const [x, y, l] of [[104, 64, 24], [148, 60, 19], [196, 62, 27], [224, 62, 18], [52, 62, 22], [284, 60, 22]]) { rr(g, x, y - 5, 1, 6, '#5a925c'); for (let k = 0; k < l; k++) { const w = k < 3 ? 1 + k * 0.6 : k > l - 3 ? 2 : 3; rr(g, x - w, y + k, w * 2, 1, '#4a8a4c'); rr(g, x - w, y + k, 1, 1, '#a0c878'); rr(g, x + w - 1, y + k, 1, 1, '#26562f'); } rr(g, x - 1, y + l, 2, 2, '#e8d060'); }
    for (const [x, y] of [[128, 66], [172, 70], [262, 66], [28, 66]]) { rr(g, x, y - 7, 1, 7, '#5a925c'); ell(g, x, y + 3, 3, 4, '#8aa860'); ell(g, x, y + 11, 6, 6, '#7a9a54'); ell(g, x - 2, y + 9, 2, 3, '#b8d08a'); }
    // 地上：藤、小黃花、西瓜、竹籃、矮凳
    for (let i = 0; i < 70; i++) leaf(R0(R() * 320), R0(134 + (R() < 0.5 ? R() * 8 : 36 + R() * 9)), 1 + ((R() * 2) | 0));
    for (let i = 0; i < 26; i++) { const x = R0(R() * 320), y = R0(134 + (R() < 0.5 ? R() * 8 : 36 + R() * 8)); rr(g, x, y, 3, 2, '#d8b848'); rr(g, x + 1, y - 1, 1, 1, '#fff0a0'); }
    for (const [x, y, r] of [[40, 160, 9], [58, 164, 7], [276, 162, 9], [294, 166, 7], [262, 168, 6]]) { ell(g, x, y + r - 2, r + 1, 2, 'rgba(0,0,0,0.35)'); ell(g, x, y, r, r - 1, '#2a5a34'); for (let k = -r + 2; k < r - 1; k += 4) for (let q = -r + 2; q < r - 2; q++) rr(g, x + k * Math.sqrt(1 - Math.pow(q / r, 2)), y + q, 1, 1, '#163a22'); rr(g, x - r / 2, y - r / 2, 3, 2, '#7ab070'); }
    basket(g, 82, 170, 18, 11, '#8a7040');
  };
  Village141.live.melon_shed = {
    back(g, t) {
      for (let i = 0; i < 16; i++) { const x = 20 + hs(i, 3) * 280 + sin(t * 0.5 + i * 2) * 12, y = 84 + hs(i, 4) * 62 + cos(t * 0.7 + i) * 6, a = Math.max(0, sin(t * 1.4 + i * 1.9)); if (a < 0.05) continue; glow(g, x, y, 6, '#d0f080', 0.5 * a); g.globalAlpha = a; rr(g, x, y, 1, 1, '#f8ffc0'); g.globalAlpha = 1; }
      const k = since('kids', t); if (k >= 0 && k < 1.6) for (let i = 0; i < 26; i++) { const u = k / 1.6; g.globalAlpha = 1 - u; rr(g, 236 + (hs(i, 5) - 0.5) * 60 * (0.3 + u), 128 + hs(i, 6) * 12 - 16 * u + 34 * u * u, 2, 2, i % 2 ? '#3a7048' : '#5a925c'); } g.globalAlpha = 1;   // 孩子鑽出來時抖落的葉子
    },
  };

  // ============ 三、收割後的田 ============
  const stubble = (g, R) => {
    const B = P();
    night(g, R, 112, { way: [320, 0, 20, 84], star: [[214, 20, '#d8e8ff'], [108, 66, '#ffe8c0']], moon: [282, 40] });
    B.peaks(g, R, 104, 26, '#1c2848', { lit: '#2e3c64', dark: '#131b36', mist: '#4a5a8a', mistH: 12, mistA: 0.35, count: 5 });
    B.houses(g, R, 106, '#161c32', '#f4bc60'); for (const x of [20, 150, 246, 300]) B.tree(g, R, x, 108, 20, '#141420', '#16263a', '#22384a');
    B.ditherGrad(g, 106, 180, ['#3a3a34', '#4c4838', '#5a523c', '#4e4634']);
    for (let r = 0; r < 14; r++) { const y = 110 + r * r * 0.36 + r * 0.9, h = 1 + r * 0.28, st = 3 + r * 0.55; for (let x = (r % 2) * st / 2; x < 320; x += st) { if (y > 178) break; rr(g, x, y - h, 1, h, R() < 0.5 ? '#9a8a5a' : '#7e7048'); if (r > 5) rr(g, x + 1, y - h + 1, 1, h, '#b8a670'); } rr(g, 0, y, 320, 1, 'rgba(20,18,20,0.25)'); }
    // 田埂和水溝
    for (let x = 0; x < 320; x++) { const y = 139 + sin(x / 30) * 1.4; rr(g, x, y, 1, 9, '#4a4a30'); rr(g, x, y, 1, 1, '#8a9058'); rr(g, x, y + 7, 1, 2, '#2a2a1e'); if (R() < 0.4) rr(g, x, y - 2, 1, 3, '#6a7a44'); }
    for (let k = 0; k < 15; k++) rr(g, 0, 165 + k, 74 - k * 1.2, 1, k < 2 ? '#6a7a44' : k < 4 ? '#262a20' : k % 4 === 1 ? '#5a78a8' : '#22345c'); for (let i = 0; i < 12; i++) rr(g, R() * 54, 170 + R() * 9, 5, 1, '#8aa4d0');
    // 稻草堆
    const stack = (x, y, s) => { rr(g, x - s * 0.9, y - 1, s * 1.9, 3, 'rgba(0,0,0,0.35)'); for (let k = 0; k < s * 1.35; k++) { const u = k / (s * 1.35), w = s * (u < 0.35 ? 0.12 + u * 1.6 : 0.68 + sin((u - 0.35) * 4) * 0.12); for (let q = -w; q < w; q++) { const n = P().hash(R0(q), k, 9); rr(g, x + q, y - s * 1.35 + k, 1, 1, q < -w * 0.35 ? (n > 0.5 ? '#c8b478' : '#b09a5e') : q > w * 0.45 ? (n > 0.5 ? '#6a5a38' : '#54482e') : n > 0.6 ? '#a89258' : '#8c7848'); } } rr(g, x - 2, y - s * 1.35 - 5, 4, 7, '#a89258'); rr(g, x - s * 0.5, y - s * 0.8, s, 1, '#5a4a2c'); };
    stack(256, 138, 26); stack(292, 146, 34); stack(24, 136, 20);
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
  const fisher = (g, R) => {
    const B = P();
    night(g, R, 108, { way: [150, 0, 330, 60], star: [[204, 14, '#d8e8ff'], [286, 58, '#ffe8c0']], moon: [262, 26] });
    B.peaks(g, R, 100, 24, '#1c2848', { lit: '#2e3c64', dark: '#131b36', mist: '#4a5a8a', mistH: 10, mistA: 0.35, count: 4 });
    rr(g, 0, 100, 320, 6, '#1c263c'); B.water(g, R, 104, 144, '#22386a', '#101c3e', 262, '#ffeec0');
    // 河岸、停在岸邊的小船
    B.ground(g, 138, '#4a4438', '#5a5344', R, 150, 'earth'); for (let x = 0; x < 320; x++) { rr(g, x, 137 + sin(x / 17), 1, 2, '#7a765e'); }
    for (let k = 0; k < 9; k++) { const w = 40 - Math.pow(k - 1, 2) * 0.3; rr(g, 236 - w, 126 + k, w * 2, 1, k === 0 ? '#a8804e' : k < 3 ? '#7a5636' : '#4a3422'); } rr(g, 218, 119, 28, 8, '#5a4a30'); rr(g, 218, 119, 28, 1, '#94804e'); line(g, 270, 128, 296, 142, '#c8b888');
    // 屋子：木板牆、茅草頂，窗子和門透出燈光
    rr(g, 0, 78, 118, 66, '#6a5038'); for (let y = 82; y < 144; y += 6) rr(g, 0, y, 118, 1, '#4c3826'); for (let i = 0; i < 40; i++) rr(g, R() * 112, 80 + R() * 62, 5 + R() * 8, 1, R() < 0.5 ? '#7e6246' : '#5a4430'); rr(g, 114, 78, 4, 66, '#8a6a48'); rr(g, 0, 141, 118, 4, '#3a3028');
    for (let k = 0; k < 34; k++) { const w = 74 + k * 2; for (let x = -10; x < w; x += 1) { const n = P().hash(R0(x / 2), k >> 2, 5); rr(g, x, 48 + k, 1, 1, k < 2 ? '#a89868' : k % 8 === 7 ? '#4e4430' : n < 0.3 ? '#665a3c' : n > 0.75 ? '#928256' : '#7c6e48'); } } for (let x = 0; x < 142; x += 3) rr(g, x, 82, 1, 2 + (x % 2), '#4e4430');
    rr(g, 72, 96, 30, 48, '#3a2818'); rr(g, 75, 99, 24, 45, '#f0b860'); rr(g, 75, 99, 24, 14, '#ffd88a'); rr(g, 86, 99, 1, 45, '#a87038'); rr(g, 75, 120, 24, 1, '#a87038');
    rr(g, 18, 98, 32, 24, '#3a2818'); rr(g, 20, 100, 28, 20, '#ffd078'); for (const x of [27, 34, 41]) rr(g, x, 100, 1, 20, '#8a5a30'); rr(g, 20, 110, 28, 1, '#8a5a30');
    B.ditherGlow(g, 88, 140, 52, '#ffb858', 0.3);
    // 晾著的漁網
    for (const x of [142, 206]) { rr(g, x, 82, 3, 62, '#5a4630'); rr(g, x, 82, 1, 62, '#8a7050'); } rr(g, 136, 84, 78, 2, '#6a5438');
    for (let x = 145; x < 206; x += 1) for (let y = 86; y < 128 - Math.abs(x - 175) * 0.5; y++) if ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0) rr(g, x, y, 1, 1, '#a8b0a8'); for (let x = 148; x < 206; x += 9) rr(g, x, 127 - Math.abs(x - 175) * 0.5, 3, 2, '#c87848');
    // 竹簍、魚乾、柴
    basket(g, 6, 160, 18, 13, '#7a6238'); basket(g, 22, 164, 14, 10, '#8a7040'); for (let i = 0; i < 5; i++) { const x = 52 + i * 4; rr(g, 54 + i * 4, 88, 2, 9, '#a89878'); rr(g, 54 + i * 4, 88, 1, 9, '#d8c8a0'); rr(g, x + 2, 97, 2, 2, '#887858'); }
    B.lantern(g, 108, 92, '#e0a03a', true);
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
  more('creek_boat', { back(g, t) { const n = F('left'); if (!n) return; const k = since('scoop', t), gone = k < 0 ? 0 : Math.min(n, Math.floor(k / 1.1) + 1); for (let i = gone; i < n; i++) wlamp(g, 28 + mod(i * 61, 270), 104 + (i % 4) * 7, 1 + (i % 3), t, i); const b = since('back', t); if (b >= 0) wlamp(g, 236 + b * 5, 150 - Math.min(20, b * 2), 3, t, 0); } });

  // ---------- 登記 ----------
  // 巷尾的小屋原本只有白天：夜裡把整張壓暗，窗子和開著的門透出燈光（七夕夜更夫家）
  const dayAlley = Village141.own('alley_end');
  Village141.paint('alley_end', '巷尾的小屋', (g, R, day) => {
    dayAlley(g, R, day); if (day) return;
    const B = P(); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#34406e'; g.fillRect(0, 0, 320, 180); g.restore();
    B.stars(g, R, 60, 60, '#d8e0ff', '#ffe8b8');
    for (let dy = -9; dy <= 9; dy++) { const w = R0(Math.sqrt(83 - dy * dy)); rr(g, 282 - w, 32 + dy, w, 1, '#1a2450'); rr(g, 282, 32 + dy, w, 1, '#fff6d6'); }
    B.ditherGlow(g, 285, 32, 22, '#ffeebc', 0.3);
    for (const [x, y, w, h] of [[97, 95, 30, 22], [193, 95, 30, 22], [152, 93, 23, 41]]) { g.save(); g.globalAlpha = 0.55; g.fillStyle = '#ffb858'; g.fillRect(x, y, w, h); g.restore(); B.ditherGlow(g, x + w / 2, y + h / 2, 26, '#ffb858', 0.24); }
  });
  for (const [id, name, fn] of [['lamp_bank', '放水燈的溪邊', lampBank], ['melon_shed', '瓜棚', melonShed], ['stubble', '收割後的田', stubble], ['fisher_yard', '河邊的漁家', fisher]]) { Village141.paint(id, name, fn); Stage140.MAP[id] = 1; }
  const S = Stage140.SPOT, at = (o) => Object.assign({}, S.glade, { door: { x: -16, y: 160 } }, o);
  S.lamp_bank = at({ steps: { x: 160, y: 160 }, stone: { x: 58, y: 168 } });
  S.melon_shed = at({}); S.stubble = at({}); S.fisher_yard = at({ door: { x: 88, y: 146 } });
  Object.assign(Amb180.STAGE, { lamp_bank: 'river', melon_shed: 'out_farm', stubble: 'out_farm', fisher_yard: 'river' });
})();
