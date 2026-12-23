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
    // 左邊往上的石階，地窖的燈光從上面透下來
    B.ditherGlow(g, 16, 26, 44, '#f0b060', 0.32);
    for (let i = 0; i < 9; i++) { const y = 30 + i * 12, w = 18 + i * 8; rr(g, 0, y, w, 3, '#8a7c66'); rr(g, 0, y + 3, w, 9, '#5a4e40'); rr(g, w - 1, y, 1, 12, '#3a3228'); }
    // 右邊推開的石門，門洞裡看得到地窖的酒罈
    rr(g, 246, 58, 50, 76, '#120e0a');
    B.ditherGlow(g, 271, 112, 24, '#c08040', 0.28);
    for (const [x, h] of [[252, 16], [264, 20], [278, 14], [288, 18]]) { rr(g, x, 134 - h, 9, h, '#4a3020'); rr(g, x + 1, 134 - h, 7, 2, '#6a4830'); rr(g, x + 2, 132 - h, 5, 2, '#2a1a10'); }
    rr(g, 242, 54, 58, 4, '#6e6658'); rr(g, 242, 54, 4, 80, '#6e6658'); rr(g, 296, 54, 4, 80, '#6e6658');
    // 牆上的石龕，裡面是油布包好的手札
    rr(g, 92, 78, 22, 20, '#1a1610'); rr(g, 92, 76, 22, 2, '#7a705e'); rr(g, 90, 98, 26, 3, '#7a705e');
    rr(g, 96, 90, 14, 6, '#7a5a30'); rr(g, 96, 90, 14, 1, '#9a7a44'); rr(g, 102, 89, 2, 8, '#4a3418');
    // 壁上的油燈
    rr(g, 198, 82, 6, 2, '#2a2420'); rr(g, 199, 78, 4, 4, '#8a6a3a'); rr(g, 200, 75, 2, 3, '#ffd070');
    B.ditherGlow(g, 201, 76, 30, '#ffb860', 0.38);
    floor(g, 134, '#4e463a', '#2a2620', 28, 9);
    for (let i = 0; i < 16; i++) { const t0 = R0(57 - i * 0.55), b0 = R0(134 + i * 0.75); rr(g, 300 + i, t0, 1, b0 - t0, i === 15 ? '#a09684' : i === 0 ? '#3e382e' : '#6e6658'); rr(g, 300 + i, t0, 1, 2, '#a09684'); for (let k = 1; k < 5; k++) rr(g, 300 + i, t0 + (b0 - t0) * k / 5, 1, 1, '#544c40'); rr(g, 300 + i, b0, 1, 3, '#2a2620'); }   // 往外推開的石門，靠近看的人那邊比較高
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
    B.crag(g, { x0: 0, x1: 134, y1: 140, pal: [-0.62, -0.42, -0.2, 0, 0.18, 0.42].map((k) => sh(cl, k)), seed: 6, cw: 14, ch: 17, lightX: 1, snow: day ? '#66743e' : '#283020', snowH: 2, inside: (x, y) => y >= cliffTop(x) + (B.vnoise(x * 0.16, 1, 5) - 0.5) * 9 });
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
  const SINK_RE = /石柱一寸一寸地沉回地裡/;
  let sinkT = null;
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
  //   石柱在深淵的另一頭，跟石魔站的地方不是同一張圖。走進來、打王、平常的對話都是原本的背景；
  //   播到「往另一頭看去」那幾句（LOOK_RE）時，鏡頭往右轉過去，隊伍從左邊走進新的畫面站好；對話結束再淡回原本的背景。
  //   另一頭的圖用同一套畫法換亂數重畫再左右翻過來，接縫那裡有一根黑曜石柱擋在鏡頭前面。
  //   force：劇情用的靜態圖（Scene30）直接畫另一頭
  const LOOK_RE = /往深淵的另一頭看去|底下的地火慢慢靜了下來|地火燒得又穩又白/;
  const LOOK = { wait: 0.25, pan: 1.5, inAt: 1.15, walk: 1.1, back: 0.6, off: 150 };
  let far = null, buf = null, edge = null, lookT = null, lookEnd = null, lookRun = null;
  // 另一頭的背景（沒有石柱），記住它自己那兩道熔岩的路線
  const farSide = () => {
    if (far) return far;
    const F0 = (Explore.bgFor('q5'), Explore.q5fall), c = PX.canvas(320, 180), g = c.getContext('2d');
    try { FLOOR_ART.q5(g, exRand('q5far')); far = { c, F: Explore.q5fall }; } finally { Explore.q5fall = F0; }
    return far;
  };
  const drawFar = (g, t) => {
    const f = farSide();
    g.save();
    try { g.translate(320, 0); g.scale(-1, 1); g.drawImage(f.c, 0, 0); if (t != null) lavaFlow(g, t, f.F); } finally { g.restore(); }
    if (t == null) firePillar(g); else pillarDraw(g, t, 1);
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
  Explore.deco.q5 = (g, t, force) => {
    if (force) return drawFar(g, t);
    const r = Explore.run, d = UI.dlg, b = r && r.battle;
    const at = d && Array.isArray(d.lines) ? d.lines.findIndex((l) => Array.isArray(l) && typeof l[1] === 'string' && LOOK_RE.test(l[1])) : -1;
    const want = at >= 0 && d.i >= at && !(b && b.hp > 0) && !(r && r.encounter);
    if (r !== lookRun) { lookRun = r; lookT = lookEnd = null; }
    if (want) { if (lookT == null || lookEnd != null) { lookT = t; lookEnd = null; } }
    else if (lookT != null && lookEnd == null) lookEnd = t;
    if (lookEnd != null && t - lookEnd >= LOOK.back) lookT = lookEnd = null;
    lavaFlow(g, t);
    if (lookT == null) return;
    if (!buf) buf = PX.canvas(320, 180).getContext('2d');
    drawFar(buf, t);
    if (lookEnd != null) {   // 說完了：淡回原本的背景
      g.save(); try { g.globalAlpha = 1 - (t - lookEnd) / LOOK.back; g.drawImage(buf.canvas, 0, 0); } finally { g.restore(); }
      return;
    }
    const e = t - lookT, k0 = Math.max(0, Math.min(1, (e - LOOK.wait) / LOOK.pan)), off = R0(320 * k0 * k0 * (3 - 2 * k0)), C = Explore.cam;
    // 隊伍：先跟著原本的畫面退到左邊外面，再從左邊走進來
    const p = (e - LOOK.inAt) / LOOK.walk;
    C.dx = p >= 1 ? 0 : p > 0 ? -R0(LOOK.off * (1 - p)) : -Math.min(LOOK.off, off);
    C.walk = p > 0 && p < 1;
    if (off >= 320) { g.drawImage(buf.canvas, 0, 0); return; }
    if (off <= 0) return;
    C.pan = true;
    g.save();
    try { g.translate(-off, 0); g.drawImage(Explore.bgFor('q5').c, 0, 0); lavaFlow(g, t); } finally { g.restore(); }
    g.drawImage(buf.canvas, 320 - off, 0);
    g.drawImage(seam(), 320 - off - 28, 0);
  };
  const pillarDraw = (g, t, al) => {
    const s = pillarState(t), src = nailSrc();
    if (s >= 1) {   // 插好了：碑心的字一明一暗
      firePillar(g);
      g.save();
      try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.13 + 0.13 * Math.sin(t * 2.2)) * al; g.drawImage(src.shaft, ...NAIL.face, ...NAIL.face); } finally { g.restore(); }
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
      g.globalAlpha = 0.7 * a * al; rr(g, 227, 150, 28, 1, '#8ff0e0');
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.55 + i / 7) % 1, x = 229 + ((i * 9) % 24) + Math.round(Math.sin(t * 2 + i) * 2), y = 150 - Math.round(ph * 34);
        g.globalAlpha = (1 - ph) * 0.65 * a * al; rr(g, x, y, 1, 2, '#a8fff0');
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
    ['creek_boat', '桃溪上', creekBoat], ['arch_bridge', '三孔橋', archBridge], ['knoll', '鎮外的小土坡', knoll], ['tianque', '雲海天闕', tianque],
    ['qingya', '青崖觀', qingya], ['shanmen', '山門', shanmen], ['pawnshop', '當舖', pawnshop], ['stele', '溪邊的界碑', stele],
    ['cottage', '收鏢的人家', cottage], ['rock_road', '山路', rockRoad], ['glade', '後山的林間空地', glade], ['lava', '熔岩深淵', (g) => drawFar(g)], ['sword_cliff', '劍心崖', dungeon('j3')],
    ['mech_gate', '偃師地宮的大門', mechGate(false)], ['mech_gate2', '偃師地宮的大門', mechGate(true)],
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
      try { g.globalAlpha *= 0.1 + 0.16 * Math.abs(c); g.fillStyle = '#fff4c0'; g.beginPath(); g.moveTo(98, 38); g.lineTo(98 + L, 38 - 16 * Math.abs(c) - 4); g.lineTo(98 + L, 38 + 22 * Math.abs(c) + 4); g.closePath(); g.fill(); } finally { g.restore(); }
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
      const e = pass(t, 4.5, 0.5); if (e) { const x0 = 40 + hash(e.k * 7.7) * 240; Amb180.hit('bolt', e.k, x0); if (e.p < 0.5 || (e.p > 0.6 && e.p < 0.8)) { let x = x0; for (let y = 0; y < 70 + hash(e.k) * 30; y += 4) { const nx = x + R0((hash(e.k * 3 + y) - 0.5) * 9); rr(g, Math.min(x, nx), y, Math.abs(nx - x) + 1, 1, '#f0e8ff'); rr(g, nx, y, 1, 4, '#ffffff'); x = nx; } alpha(g, 0.14, () => rr(g, 0, 0, 320, 180, '#d8d0ff')); } }
      cloud(g, t, 30, 6, '#3a3458', 0.5, 120, 44); cloud(g, t, 44, -4, '#2e2a4a', 0.5, 150, 45);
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
        const S = once('j2b', (v) => {
          // 劍心崖：遠處一截平頂的雪崖
          paint(v, 84, 70, 144, 98, (x, y) => { const d = Math.abs(x + 0.5 - 112), h = d < 14 ? 77 + hash(x >> 1, 1) : 77 + Math.pow(d - 14, 1.1) * 2.1 + hash(x >> 1, 2) * 3; if (y < h) return null; return y < h + 2 ? '#dcecfc' : ramp(['#7c9cc8', '#56749e', '#3c5680'], (x - 98) / 34 + (hash(x >> 1, y >> 2) - 0.5) * 0.5, x, y); });
          // 巨劍：劍身、血槽、護手、劍柄、紅穗
          for (let y = 33; y < 79; y++) { R(v, 108, y, 8, 1, '#1c3050'); R(v, 109, y, 2, 1, '#f4fcff'); R(v, 111, y, 2, 1, y % 5 < 3 ? '#58d0f8' : '#a8e8ff'); R(v, 113, y, 2, 1, '#7c98c4'); }
          R(v, 101, 30, 22, 4, '#5c3c10'); R(v, 102, 30, 20, 2, '#f0c050'); R(v, 102, 32, 20, 1, '#b07c28'); R(v, 100, 28, 2, 3, '#f0c050'); R(v, 122, 28, 2, 3, '#f0c050'); R(v, 110, 30, 4, 3, '#58d0f8');
          R(v, 109, 17, 6, 13, '#3c2010'); for (let y = 18; y < 30; y += 2) R(v, 110, y, 4, 1, '#c07838'); R(v, 108, 13, 8, 4, '#5c3c10'); R(v, 109, 13, 6, 3, '#f0c050'); R(v, 109, 13, 6, 1, '#fff0b0');
        });
        const o = ease(seg(u, 0.1, 1)), v = buf(), pulse = 0.5 + 0.5 * Math.sin(t * 1.8);
        paint(v, 78, 4, 146, 92, (x, y) => { const d = Math.hypot((x - 112) / 32, (y - 48) / 46); return d < 1 && bay(x, y) < (1 - d) * (0.42 + pulse * 0.12) ? (d < 0.4 ? '#4c7cb4' : '#2c5288') : null; });
        v.drawImage(S, 0, 0);
        for (let i = 0; i < 9; i++) R(v, 116 + i, 14 + Math.round(Math.sin(i * 0.7 - t * 3) * 1.6 + i * 0.5), 1, 2, i % 3 === 2 ? '#8c1c24' : '#d83840');
        const gl = (t * 0.5) % 1.6; if (gl < 1) R(v, 109, 34 + gl * 40, 6, 4, '#ffffff');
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
    const mini = (id, sx, sy, sw, sh, k, ox, oy) => once('mini_' + id, (v) => {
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
        if (o > 0.7) for (let i = 0; i < 4; i++) { const y = 60 + i * 13 + Math.sin(t * 1.6 + i) * 2, x = 201 + (i * 17) % 38; R(g, x, y, 1, 6, '#e8f8ff'); R(g, x - 1, y - 1, 3, 1, '#e8b848'); } spill(g, 220, 137, 172, 26, 50, ['#5c8cc0', '#2c5074'], o * 0.9); } };

    // —— 摘星台深層：石階最上面被星雲蓋住，散開後看到渾天儀 ——
    FAR.x2b = { name: '摘星台・天河棧道', to: 'x3', f: [286, 28],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('x2b', (s) => { paint(s, 252, 41, 320, 62, (x, y) => { const h = 43 + Math.max(0, 262 - x) * 0.9; return y >= h + 4 ? (y < 60 - (x - 252) * 0.16 ? ramp(['#6a5c98', '#483c74', '#2e2654'], (y - 44) / 16 + hash(x >> 1, y >> 1) * 0.3, x, y) : null) : y >= h ? (y < h + 1 ? '#ffffff' : (x % 7) ? '#c8bcec' : '#9488c0') : null; }); for (let x = 264; x < 320; x += 6) { R(s, x, 38, 2, 5, '#ece4ff'); } R(s, 264, 38, 56, 1, '#ffffff'); R(s, 278, 36, 20, 4, '#8a6428'); R(s, 278, 36, 20, 1, '#f0cc70'); R(s, 281, 34, 3, 2, '#c89040'); R(s, 292, 34, 3, 2, '#c89040'); }), 0, 0);
        paint(v, 262, 0, 314, 42, (x, y) => { const d = Math.hypot(x - 288, y - 19); return d < 26 && bay(x, y) < (1 - d / 26) * 0.55 ? '#5c4c9c' : null; }); orrery(v, 288, 19, 16, t, false); g.drawImage(v.canvas, 0, 0);
        if (o > 0.5) for (let x = 200; x < 262; x += 3) if (Math.sin(x * 0.3 - t * 4) > 0.3) R(g, x, 90 - (x - 200) * 0.45 - 13, 1, 1, '#ffe8a0');
        mist(g, 208, 0, 320, 88, 282, 32, 62, 46, ['#e8dcff', '#a894e8', '#6c58b8', '#40348a'], t, o, null, 1.05);
        const S = [[238, 40], [252, 24], [268, 34], [280, 16], [296, 26], [308, 12], [300, 46], [276, 52]], b = 1 - seg(u, 0, 0.45); if (b > 0) { for (let i = 0; i < S.length; i++) { const A = S[i], B = S[(i + 1) % S.length], m = 24; for (let j = 0; j < m; j++) if (hash(i, j) < b) R(g, A[0] + (B[0] - A[0]) * j / m, A[1] + (B[1] - A[1]) * j / m, 1, 1, '#fff0c0'); const p = Math.sin(t * 3 + i) > 0 ? 2 : 1; R(g, A[0] - p, A[1], p * 2 + 1, 1, '#ffffff'); R(g, A[0], A[1] - p, 1, p * 2 + 1, '#ffffff'); } } } };

    // —— 摘星台底層：天上落下來的星瀑，分開後遠處浮著斷岸和渾天儀 ——
    FAR.x4b = { name: '摘星台底層', to: 'x5', f: [150, 72],
      draw(g, t, u) { const o = ease(u), v = buf(); v.drawImage(once('x4b', (s) => { const isl = (cx, y, w, h) => paint(s, cx - w, y, cx + w, y + h + 3, (x, yy) => { const d = Math.abs(x + 0.5 - cx) / w; if (yy < y + 2) return yy === y ? '#ffffff' : '#c0b4e4'; return yy < y + 2 + h * (1 - Math.pow(d, 1.5)) - hash(x >> 1, 4) * 3 ? ramp(['#6c60a4', '#4a4080', '#2e285c'], (yy - y) / h + (x > cx ? 0.2 : 0), x, yy) : null; }); isl(150, 88, 34, 20); isl(103, 74, 10, 10); isl(198, 66, 11, 11); isl(208, 90, 7, 7); for (let x = 118; x < 182; x += 6) R(s, x, 84, 2, 4, '#e8e0ff'); R(s, 118, 84, 65, 1, '#ffffff'); for (const x of [122, 176]) { R(s, x, 80, 4, 4, '#d8d0f4'); R(s, x + 1, 81, 2, 2, '#ffe8a0'); } }), 0, 0);
        paint(v, 116, 32, 184, 88, (x, y) => { const d = Math.hypot(x - 150, y - 62); return d < 32 && bay(x, y) < (1 - d / 32) * 0.55 ? '#40409c' : null; }); orrery(v, 150, 62, 19, t, true);
        for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; if (q < 0.5) for (let j = 0; j < 7; j++) R(v, 205 - q * 60 - i * 34 + j * 2, 34 + q * 44 - j * 2, 2, 1, j < 2 ? '#ffffff' : j < 4 ? '#ffe8a0' : '#6c78c8'); }
        if (o > 0) g.drawImage(v.canvas, 0, 0); const gw = o * 72;
        if (o < 1) paint(g, 84, 0, 216, 118, (x, y) => { const c = x + 0.5 - 150, d = Math.abs(c), w = 58 + Math.sin(y * 0.09) * 3 + y * 0.05; if (d > w || d < gw + Math.sin(y * 0.14 - t * 3) * 2 * (o > 0 ? 1 : 0)) return null; const e = (w - d) / 14, n = Math.sin(x * 0.5) + Math.sin(x * 0.23 + 1) + Math.sin(x * 0.9 + y * 0.07 - t * 4) * 0.7; if (bay(x, y) > e * 1.1 * (1 - o * 0.6)) return null; if (hash(x, Math.floor(y / 3 - t * 9)) > 0.965) return '#ffffff'; return ramp(['#dcecff', '#9cbcf8', '#6080dc', '#3c50a8', '#263478'], 0.6 - n * 0.2, x, y); });
        for (let i = 0; i < 26; i++) { const q = (t * 0.8 + hash(i, 4)) % 1; if (o < 0.9) R(g, 150 + (hash(i, 1) - 0.5) * 130, 116 - Math.sin(q * 3) * 7, 2, 1, i % 2 ? '#ffffff' : '#9cbcf8'); }
        if (o > 0.4) for (let y = 118; y < 156; y++) { const w = 4 + (y - 118) * 0.5 + Math.sin(y * 1.1 + t * 2) * 3; if ((y + Math.floor(t * 3)) % 3) R(g, 150 - w / 2, y, w, 1, '#7484cc'); if (hash(y, Math.floor(t * 4)) > 0.45) R(g, 148 + Math.sin(y * 2 + t * 3) * 2, y, 4, 1, '#e8cc80'); } } };

    // —— 虎牢古關底層：血色陣旗和戰霧，散掉後看到中軍的戰鼓 ——
    FAR.h4b = { name: '虎牢古關底層', to: 'h5', f: [201, 98],
      sky(x, y) { if (y > 128 || x < 166 || x > 230) return false; const [r, gg, b] = px('h4b', x, y); return y < 72 || !(x < 173 && gg > 55 && b > 30 && y > 90 && r - gg < 70) ; },
      draw(g, t, u) { const o = ease(u), v = buf(), A = FAR.h4b.sky; v.drawImage(once('h4b', (s) => {
        paint(s, 164, 104, 238, 128, (x, y) => (y >= 114 - Math.cos((x - 201) / 37 * Math.PI / 2) * 7 + hash(x >> 1, 2) * 1.5 ? ramp(['#6c3024', '#4c2018', '#341410'], (y - 106) / 22, x, y) : null));
        for (let i = 0; i < 4; i++) R(s, 184 - i * 2, 107 + i * 3, 34 + i * 4, 3, i % 2 ? '#7a5648' : '#a07a64'); paint(s, 180, 70, 222, 108, (x, y) => { const d = Math.abs(x + 0.5 - 201); return d < 19 - (y - 72) * 0.04 && d > 13 && y > 72 ? (d > 17.5 ? '#4c1010' : x < 201 ? '#c84030' : '#8c2420') : y >= 72 && y < 77 && d < 21 ? (y === 72 ? '#f0c860' : '#a83028') : null; });
        ell(s, 201, 91, 15, 15, '#5c1814'); ell(s, 201, 91, 14, 14, '#d89c40'); ell(s, 201, 91, 12, 12, '#f0e0bc'); ell(s, 201, 91, 6.5, 6.5, '#a82420'); paint(s, 194, 84, 208, 98, (x, y) => { const dx = x + 0.5 - 201, dy = y + 0.5 - 91; return Math.hypot(dx, dy) < 6 && (Math.hypot(dx, dy + 3) < 3 || (dx < 0 && Math.hypot(dx, dy - 3) >= 3)) ? '#f0e0bc' : null; }); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; R(s, 200.5 + Math.cos(a) * 13, 90.5 + Math.sin(a) * 13, 1, 1, '#5c1814'); }
        R(s, 179, 69, 4, 3, '#f0c860'); R(s, 219, 69, 4, 3, '#f0c860'); }), 0, 0);
        for (const x of [172, 228]) { R(v, x, 76, 1, 38, '#c8a070'); R(v, x, 73, 1, 3, '#ffffff'); for (let i = 1; i < 12; i++) R(v, x + (x < 200 ? i : -i), 77 + Math.round(Math.sin(i * 0.6 - t * 3)), 1, 12, i % 4 ? '#b02c24' : '#e05040'); } flame(v, 181, 118, t, FIRE); flame(v, 221, 118, t + 1, FIRE);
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

    // —— 雲海天闕：廊外雷雲翻滾，散開後看到望更樓的大鐘 ——
    FAR.yq2b = { name: '雲海天闕・漏刻長廊', to: 'yq3', f: [195, 70],
      in(x, y) { return x > 166 && x < 222 && y > 25 && y < 133; },
      gap: () => once('yq2b_gap', (s) => { for (let y = 26; y < 133; y++) for (let x = 167; x < 222; x++) { const [r, gg, b] = px('yq2b', x < 180 ? x : 168 + ((x - 168) % 12), y); R(s, x, y, 1, 1, `rgb(${r},${gg},${b})`); } }),
      draw(g, t, u) { const o = ease(u), I = FAR.yq2b.in, v = buf(); g.drawImage(FAR.yq2b.gap(), 0, 0); v.drawImage(once('yq2b', (s) => {
        paint(s, 166, 88, 224, 133, (x, y) => (y >= 94 + Math.pow(Math.abs(x - 194.5) / 26, 2) * 12 + hash(x >> 1, 1) * 2 ? ramp(['#6c5ca4', '#4c3f80', '#342c60'], (y - 92) / 34, x, y) : null));
        for (let y = 96; y < 133; y++) { const q = (y - 96) / 37, w = 5 + q * 15; R(s, 194.5 - w, y, Math.round(w * 2), 1, y % 4 === 0 ? '#8c80bc' : y % 4 === 1 ? '#f4eeff' : '#c4b8e4'); R(s, 194.5 - w, y - 2, 1, 3, '#ffffff'); R(s, 194.5 + w, y - 2, 1, 3, '#ffffff'); }
        for (const x of [174, 211]) { R(s, x, 50, 5, 43, '#b03830'); R(s, x, 50, 1, 43, '#f08060'); R(s, x + 4, 50, 1, 43, '#6c1c20'); R(s, x - 1, 90, 7, 3, '#d8ccf0'); } R(s, 174, 51, 42, 4, '#2c6c74'); for (let x = 176; x < 214; x += 5) R(s, x, 52, 2, 2, '#e8c058'); R(s, 174, 55, 42, 1, '#e8c058'); R(s, 169, 92, 52, 4, '#c4b8e4'); R(s, 169, 92, 52, 1, '#ffffff'); roof(s, 194.5, 40, 26, 11, '#38487c', '#5c74ac', '#f0cc68'); R(s, 183, 36, 24, 5, '#5c1c28'); roof(s, 194.5, 30, 18, 7, '#38487c', '#5c74ac', '#f0cc68');
        }), 0, 0); const sw = Math.sin(t * 1.6) * 0.8; paint(v, 180, 55, 210, 86, (x, y) => { const d = x + 0.5 - 195 - sw * (y - 55) / 28, k = (y - 60) / 23; if (y < 60) return Math.abs(d) < 1.6 ? '#f0cc68' : null; if (y > 83) return null; const w = 6 + k * 2.4 + Math.pow(cl(k), 5) * 2.6 - (y === 60 ? 2 : 0); return Math.abs(d) < w ? (y === 67 || y === 76 ? '#7a5418' : y > 67 && y < 76 && (x + y) % 4 === 0 ? '#b07c28' : d < -w * 0.45 ? '#ffe490' : d < w * 0.4 ? '#d8a440' : '#966a24') : null; });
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
  // 打開的程度（still：劇情裡的背景，不推進動畫）
  const level = (id, still) => {
    if (!opened(id)) { delete play[id]; return 0; }
    if (!st()[id]) return 1;
    if (still) return 0;
    let P = play[id];
    if (!P) { if (!ready(id)) return 0; P = play[id] = { t0: now() + WAIT, snd: 0 }; }
    const k = (now() - P.t0) / OPEN;
    if (k > 0 && !P.snd) { P.snd = 1; Synth.sfx(HARD.includes(id) ? 'clatter' : 'skill'); }
    if (k < 1) return Math.max(0, k);
    delete st()[id]; delete play[id];
    Synth.sfx('chime');
    return 1;
  };
  const HARD = ['q4', 'g5', 'f6b', 'y2b', 'y4b'];   // 石頭、機關、冰：聲音用碰撞聲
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
    const wait = st()[id] ? OPEN + WAIT - (play[id] ? now() - play[id].t0 : 0) : 0;   // 還在散開：等它散完
    if (st()[id] && !play[id]) play[id] = { t0: now(), snd: 0 };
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
//  lx／rx 左右腳挪開、ly／ry 左右腳抬起、hr 頭髮往後飄、hm 衣襬往後飄、ph 飄動的相位
Object.assign(Move191, {
  strips(draw, img, x, y, s, p) {
    const R = Math.round, u = s / 2, v = (n) => R((n || 0) * u) || 0, Y = y + v(p.y), cr = v(p.cr), hy = v(p.hy), ph = p.ph || 0;
    // 腳
    draw(img, 0, 16, 6, 2, x + v(p.lx), Y + 16 * s - v(p.ly), 6 * s, 2 * s);
    draw(img, 6, 16, 6, 2, x + 6 * s + v(p.rx), Y + 16 * s - v(p.ry), 6 * s, 2 * s);
    // 身體（10～15 排）和頭（0～9 排），由下往上，挪位置跟下面一排不同時也不會露出縫
    for (let r = 15; r >= 0; r--) {
      const head = r < 10, X = x + v((r < 13 ? p.ux || 0 : 0) + (p.sh || 0) * Math.min(1, (16 - r) / 13)), yy = Y + r * s + cr + (head ? hy : 0);
      const h = s + (r === 15 && cr < 0 ? -cr : 0) + (r === 9 && hy < 0 ? -hy : 0);
      // 髮尾、衣襬：越下面飄得越多，一排一排錯開才像波浪
      let f = 0;
      if (r >= 4 && r < 10) f = (p.hr || 0) * (r - 3) / 6 + (p.hw || 0) * Math.sin(ph - r * 0.7);
      else if (r >= 12) f = (p.hm || 0) * (r - 11) / 4 + (p.mw || 0) * Math.sin(ph * 0.9 - r * 0.8 + 1);
      const o = Math.max(-2 * s, Math.min(2 * s, R(f * u)));
      if (!o) { draw(img, 0, r, 12, 1, X, yy, 12 * s, h); continue; }
      const a = 3 * s + o, b = 3 * s - o;   // 左邊三格往後拉長（或縮短），右邊三格跟著縮短（或拉長）
      if (a > 0) draw(img, 0, r, 3, 1, X - o, yy, a, h);
      draw(img, 3, r, 6, 1, X + 3 * s, yy, 6 * s, h);
      if (b > 0) draw(img, 9, r, 3, 1, X + 9 * s, yy, b, h);
    }
  },
  // 只畫腰以上（1 倍大小，腳另外畫）：客棧的待命和日常動作用
  upper(g, img, x, y, hx, hy, f) {
    for (let r = 15; r >= 0; r--) {
      const X = x + (r < 10 ? hx : 0), Y = y + r + (r < 10 ? hy : 0), o = r > 6 && r < 10 ? Math.round((f.hr || 0) / 2) : r > 13 ? Math.round((f.hm || 0) / 2) : 0;
      if (!o) { if (r === 9 || r === 15) { const n = r === 9 ? (f.hr ? 0 : 9) : (f.hm ? 0 : 5); if (n) { g.drawImage(img, 0, r - n, 12, n + 1, X, Y - n, 12, n + 1); r -= n; continue; } } g.drawImage(img, 0, r, 12, 1, X, Y, 12, 1); continue; }
      g.drawImage(img, 0, r, 3, 1, X - o, Y, 3 + o, 1); g.drawImage(img, 3, r, 6, 1, X + 3, Y, 6, 1); g.drawImage(img, 9, r, 3, 1, X + 9, Y, 3 - o, 1);
    }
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
  breathe(t, n) { return { cr: Math.sin(t * 2 + n) > 0.25 ? 1 : 0, hw: 0.6, mw: 0.62 + 0.3 * Math.sin(t * 0.7 + n), ph: t * 2.6 + n * 2 }; },

  // 隊員這一刻的身體。walk 是走路的拍子（0～4），不在走就是 -1
  man(id, n, walk) {
    const r = Explore.run; if (r && r.hp && typeof HP42 !== 'undefined' && HP42.down(r, id)) return null;   // 倒下的人照原本躺著畫
    const t = Move191.now(), A = Explore.anim || {}, p = Move191.breathe(t, n * 1.7);
    if (walk >= 0) {   // 一步拆成四拍：踩下去、抬腳、換腳
      const w = Math.floor(walk) % 4, q = walk % 1;
      p.cr = w % 2 ? (q < 0.5 ? 1 : 0) : 0; p.sh = 1.4; p.hr = 1.4 + Math.sin(walk * Math.PI); p.hm = 1.5 + 1.2 * Math.sin(walk * Math.PI / 2);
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
    let st = { m, ph: 'wind', k: 0.04 + 0.05 * Math.sin(t * 2 + n) }, ph = 'idle';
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
    const f = L.d * (w % 2 ? 2 : 1), p = { hr: f, hm: L.d * 2 * (w < 2 ? 1 : 0.6), hw: L.d ? 0 : 0.8, mw: 1.1, ph: beat * Math.PI / 2 };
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
