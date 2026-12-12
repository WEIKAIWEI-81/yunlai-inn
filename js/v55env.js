// ============================================================
//  v55 頭目戰的戰場環境
//  ・每隻頭目開打後，戰場會跟著牠起變化（殭屍王四處飄著幽魂、流霞蛟王仙氣繚繞……）
//  ・頭目生命低於四成：變化更激烈，戰場底色和畫面邊緣跟著脈動
//  ・只畫畫面，不影響戰鬥
// ============================================================
const Env55 = (function () {
  const R = Math.random, pick = (a) => (Array.isArray(a) ? a[Math.floor(R() * a.length)] : a);
  const RAGE = 0.4, CAP = 100;
  const BX = 240, BY = 108;   // 頭目大概站的位置
  const A = () => (typeof Amb45 !== 'undefined' ? Amb45.S : null);

  // —— 產生粒子 ——
  const P = {
    rise(add, c, o = {}) { add({ k: 'b55rise', x: o.x != null ? o.x + (R() - 0.5) * (o.spread || 0) : R() * 320, y: o.y != null ? o.y : 148 + R() * 26, vx: (R() - 0.5) * (o.sx || 8), vy: -(o.v || 14) * (0.6 + R() * 0.8), g: o.g || 0, life: o.life || 3, c: pick(c) }); },
    ghost(add, c, o = {}) { const d = R() < 0.5 ? -1 : 1; add({ k: 'b55ghost', x: 10 + R() * 300, y: 36 + R() * 110, vx: d * (4 + R() * 8) * (o.sp || 1), vy: -2 + R() * 4, life: o.life || 7, c: pick(c), ph: R() * 6 }); },
    orb(add, c, o = {}) { add({ k: 'b55orb', x: R() * 320, y: (o.y0 != null ? o.y0 : 40) + R() * (o.h || 120), vx: (R() - 0.5) * (o.v || 8), vy: -(o.up != null ? o.up : 3) - R() * 3, life: o.life || 5, c: pick(c), ph: R() * 6, s: o.s || 1 }); },
    fall(add, c, o = {}) { add({ k: 'b55fall', x: R() * 380 - 10, y: -10, vx: o.vx || 0, vy: o.vy || 160, life: o.life || 1.8, c: pick(c), len: o.len || 8, w: o.w || 1 }); },
    ring(add, x, y, c, o = {}) { add({ k: 'b55ring', x, y, vx: 0, vy: 0, life: o.life || 1.2, c: pick(c), r0: o.r0 || 4, r1: o.r1 || 60, a: o.a || 0.55 }); },
    rock(add, c) { add({ k: 'b55rock', x: R() * 320, y: -4, vx: (R() - 0.5) * 24, vy: 20, g: 260, life: 2, c: c || '#3a2a24' }); },
    feather(add, c) { add({ k: 'b55feather', x: R() * 360, y: -4, vx: -(6 + R() * 10), vy: 10 + R() * 12, life: 14, c: pick(c), ph: R() * 6 }); },
    slash(add, c) { add({ k: 'b55slash', x: 20 + R() * 280, y: 24 + R() * 110, vx: 0, vy: 0, ang: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.5), len: 60 + R() * 90, life: 0.5, c: pick(c) }); },
    beam(add, c, o = {}) { add({ k: 'b55beam', x: o.x != null ? o.x : 20 + R() * 280, y: 0, vx: 0, vy: 0, w: o.w || 6, life: o.life || 1.4, c: pick(c), a: o.a || 0.35 }); },
    shard(add, c) { add({ k: 'b55shard', x: R() * 330, y: -4, vx: (R() - 0.5) * 12, vy: 30 + R() * 34, life: 5, c: pick(c), ph: R() * 6 }); },
    gust(add, k, c, o = {}) { add({ k, x: 336, y: R() * 172, vx: -(o.v || 110) - R() * 70, vy: o.vy != null ? o.vy : 12 + R() * 14, life: 3.6, c: pick(c), ph: R() * 6, big: R() < 0.3 }); },
    wash(add, c, a) { add({ k: 'b55wash', x: 0, y: 0, vx: 0, vy: 0, life: 0.35, c, a: a || 0.18 }); },
    erupt(add, c, n, v) { const x = 20 + R() * 280; for (let i = 0; i < n; i++) P.rise(add, c, { x, spread: 10, v: v || 46, sx: 26, g: 50, life: 1.6 }); },
    // 岩漿河：冒泡、噴出岩漿柱，岩漿團照重力落回河裡（y0：岩漿河的高度）
    plop(add, y0) { add({ k: 'b55plop', x: 4 + R() * 312, y: y0 + R() * 3, vx: 0, vy: 0, life: 0.9 + R() * 0.5 }); },
    lavaJet(add, y0, o = {}) {
      const x = o.x != null ? o.x : 10 + R() * 300, h = o.h || 16 + R() * 14, w = o.w || 3;
      add({ k: 'b55jet', x, y: y0, vx: 0, vy: 0, life: o.life || 0.9, h, w });
      add({ k: 'b55glow', x, y: y0, vx: 0, vy: 0, life: (o.life || 0.9) * 1.2, r: h * 0.7 });
      const n = o.n || 5, sp = o.sp || 70;
      for (let i = 0; i < n; i++) add({ k: 'b55lava', x: x + (R() - 0.5) * w * 2, y: y0 - R() * h * 0.6, vx: (R() - 0.5) * (o.sx || 40), vy: -(sp * (0.5 + R() * 0.8)), g: 190, life: 3, y0, big: R() < 0.35 });
    },
    mist(add, c, a, y0, y1) { const S = A(); if (S) S.mist(add, c, a, y0, y1); },
    snow(add) { const S = A(); if (S) S.snow(add); },
    rain(add) { const S = A(); if (S) S.rain(add); },
    bubble(add) { const S = A(); if (S) S.bubble(add); },
    steam(add, x, y) { const S = A(); if (S) S.steam(add, x != null ? x : 10 + R() * 300, y != null ? y : 150 + R() * 20); },
    glint(add, c) { const S = A(); if (S) S.glint(add, pick(c)); },
    wind(add) { const S = A(); if (S) S.wind(add, 20, 130); },
    shoot(add) { const S = A(); if (S) S.shoot(add); },
    flash(add) { const S = A(); if (S) S.flash(add); },
    ash(add) { const S = A(); if (S) S.ash(add); },
    sand(add) { const S = A(); if (S) S.sand(add); },
    petal(add) { const S = A(); if (S && typeof Amb45 !== 'undefined') S.leaf(add, Amb45.PETAL); },
  };
  const FIRE = ['#ffb040', '#ff6020'], SAND = ['#e8c870', '#fff0b0'];

  // —— 每隻頭目：tint 底色｜calm 平常｜rage 生命低於四成 ——
  const T = {
    lavagolem: { tint: '#ff3010',
      calm(a, ch, c) { const y = c.lava; if (ch(3.5)) P.plop(a, y); if (ch(0.5)) P.lavaJet(a, y, { n: 4, sp: 60 }); if (ch(4)) P.rise(a, FIRE, { y: y - 2, v: 12 }); },
      rage(a, ch, c) {
        const y = c.lava;
        if (ch(7)) P.plop(a, y); if (ch(8)) P.rise(a, [...FIRE, "#fff0a0"], { y: y - 2, v: 26, life: 2 });
        if (ch(1.3)) P.lavaJet(a, y, { h: 40 + R() * 50, w: 4 + Math.round(R() * 2), n: 12, sp: 140, sx: 70, life: 1.2 });
        if (ch(0.5)) { P.lavaJet(a, y, { h: 80 + R() * 30, w: 6, n: 18, sp: 170, sx: 90, life: 1.5 }); Explore.shake = Math.max(Explore.shake, 0.22); }
        if (ch(0.8)) P.rock(a);
      },
      burst(a, c) { for (let i = 0; i < 4; i++) P.lavaJet(a, c.lava, { x: 30 + i * 80 + R() * 30, h: 70 + R() * 40, w: 5, n: 14, sp: 160, sx: 80, life: 1.5 }); } },
    zombieking: { tint: '#3a9a5a',
      calm(a, ch) { if (ch(0.9)) P.ghost(a, '#d8f0e0'); if (ch(0.3)) P.mist(a, '#9ab8a0', 0.06, 120, 170); },
      rage(a, ch) { if (ch(2.6)) P.ghost(a, ['#c0ffd0', '#e8fff0'], { sp: 2 }); if (ch(1)) P.mist(a, '#6a9a70', 0.09, 90, 170); if (ch(3)) P.rise(a, '#60ff90', { v: 10, life: 4 }); } },
    blackfox: { tint: '#8040c0',
      calm(a, ch) { if (ch(1.2)) P.orb(a, ['#c080ff', '#ff90d0'], { y0: 50, h: 100 }); if (ch(0.5)) P.petal(a); },
      rage(a, ch) { if (ch(4)) P.orb(a, ['#b060ff', '#ff60c0', '#ffffff'], { v: 22, s: 2 }); if (ch(0.3)) P.ring(a, BX, BY, '#c080ff', { r1: 80 }); if (ch(0.3)) P.slash(a, '#d090ff'); } },
    swordsoul: { tint: '#a0c0ff',
      calm(a, ch) { if (ch(0.7)) P.fall(a, '#e0e8ff', { vy: 60, len: 6, life: 3.4 }); if (ch(0.4)) P.wind(a); },
      rage(a, ch) { if (ch(8)) P.fall(a, ['#ffffff', '#c8d8ff'], { vy: 240, vx: -30, len: 12 }); if (ch(0.4)) P.slash(a, '#e8f0ff'); if (ch(1.2)) P.wind(a); } },
    skywolf: { tint: '#4060c0',
      calm(a, ch) { if (ch(2)) P.glint(a, '#ffffff'); if (ch(0.22)) P.shoot(a); },
      rage(a, ch) { if (ch(1.6)) P.fall(a, ['#ffe0a0', '#ffffff'], { vx: -140, vy: 90, len: 16, w: 2, life: 1.4 }); if (ch(3)) P.glint(a, '#c8d8ff'); if (ch(0.2)) P.ring(a, BX, BY, '#a0b8ff', { r1: 90 }); } },
    xiadragon: { tint: '#ff90b0',
      calm(a, ch) { if (ch(0.7)) P.mist(a, '#ffd8e8', 0.08, 40, 160); if (ch(1.5)) P.orb(a, ['#ffd0a0', '#ffb0c8'], { y0: 30, h: 140 }); },
      rage(a, ch) { if (ch(1.6)) P.mist(a, '#ffc0d8', 0.12, 20, 170); if (ch(4)) P.orb(a, ['#ffd0a0', '#ffb0c8', '#ffffff'], { v: 16 }); if (ch(10)) P.fall(a, '#ffe0f0', { vy: 200, vx: -50, len: 5 }); if (ch(0.3)) P.ring(a, 60 + R() * 200, 162, '#ffe0f0', { r1: 40, a: 0.4 }); } },
    colossus: { tint: '#c08030',
      calm(a, ch) { if (ch(1.4)) P.steam(a); if (ch(1)) P.glint(a, '#ffd080'); },
      rage(a, ch) { if (ch(4)) P.steam(a); if (ch(7)) P.rise(a, ['#ffd060', '#ffffff'], { x: BX, spread: 70, y: 90 + R() * 60, v: 30, sx: 30, g: 60, life: 1.2 }); if (ch(0.5)) P.ring(a, BX, BY, '#ff5020', { r1: 70, a: 0.4 }); } },
    halberdsoul: { tint: '#c03020',
      calm(a, ch) { if (ch(2)) P.ash(a); if (ch(0.4)) P.wind(a); },
      rage(a, ch) { if (ch(6)) P.rise(a, ['#ff6030', '#ffb040'], { v: 20 }); if (ch(1.5)) P.wind(a); if (ch(0.3)) P.slash(a, '#ff8060'); if (ch(0.6)) P.mist(a, '#a05040', 0.08, 110, 170); } },
    yandemon: { tint: '#6020a0',
      calm(a, ch) { if (ch(1)) P.orb(a, ['#8040c0', '#501878'], { up: 6 }); if (ch(0.4)) P.fall(a, '#c0a0ff', { vy: 60, len: 6, life: 3.2 }); },
      rage(a, ch) { if (ch(0.8)) P.slash(a, ['#ff3060', '#a040ff']); if (ch(3)) P.orb(a, ['#8040c0', '#ff3060'], { up: 8 }); if (ch(5)) P.fall(a, '#e0c0ff', { vy: 220, len: 10 }); } },
    guiao: { tint: '#2060a0',
      calm(a, ch) { if (ch(2.4)) P.bubble(a); if (ch(0.4)) P.mist(a, '#c0d8e8', 0.06, 130, 172); },
      rage(a, ch) { if (ch(6)) P.bubble(a); if (ch(28)) P.rain(a); if (ch(0.22)) P.flash(a); if (ch(0.4)) P.ring(a, 160, 156, '#80c0ff', { r1: 110, a: 0.35, life: 1.8 }); } },
    qianhui: { tint: '#7050a0',
      calm(a, ch) { if (ch(1.4)) P.glint(a, ['#c8e0ff', '#e8d8ff']); if (ch(0.6)) P.orb(a, '#a090d0', { up: 2 }); },
      rage(a, ch) { if (ch(3)) P.shard(a, ['#e0e8ff', '#c8b8ff']); if (ch(2)) P.orb(a, ['#8060c0', '#ffffff'], { v: 12 }); if (ch(0.3)) P.ring(a, BX, BY, '#e0d0ff', { r1: 90 }); if (ch(0.1)) P.wash(a, '#e8e0ff', 0.14); } },
    emberwyrm: { tint: '#ff2000',
      calm(a, ch, c) { if (ch(8)) P.rise(a, [...FIRE, '#fff060'], { v: 16 }); if (ch(3)) P.plop(a, c.lava); if (ch(0.6)) P.lavaJet(a, c.lava, { n: 5, sp: 70 }); },
      rage(a, ch, c) {
        if (ch(20)) P.rise(a, [...FIRE, '#fff060'], { v: 34 }); if (ch(1.5)) P.rock(a, '#4a2010'); if (ch(5)) P.fall(a, '#ff8040', { vy: 150, vx: -20, len: 6 });
        if (ch(6)) P.plop(a, c.lava);
        if (ch(1.4)) P.lavaJet(a, c.lava, { h: 50 + R() * 60, w: 5, n: 14, sp: 160, sx: 80, life: 1.3 });
        if (ch(0.5)) { P.lavaJet(a, c.lava, { h: 100 + R() * 30, w: 7, n: 20, sp: 190, sx: 100, life: 1.6 }); Explore.shake = Math.max(Explore.shake, 0.24); }
      },
      burst(a, c) { for (let i = 0; i < 5; i++) P.lavaJet(a, c.lava, { x: 20 + i * 65 + R() * 25, h: 90 + R() * 40, w: 6, n: 16, sp: 180, sx: 90, life: 1.6 }); } },
    ferrylord: { tint: '#20a090',
      calm(a, ch) { if (ch(0.8)) P.orb(a, ['#40ffc0', '#a0fff0'], { y0: 60, h: 90, up: 4 }); if (ch(0.5)) P.mist(a, '#a0c8c0', 0.07, 125, 172); },
      rage(a, ch) { if (ch(3)) P.orb(a, ['#40ffc0', '#a0fff0'], { y0: 90, h: 70, up: 12 }); if (ch(1.2)) P.ghost(a, '#c8fff0', { sp: 1.6 }); if (ch(1)) P.mist(a, '#60a8a0', 0.1, 100, 172); } },
    frostfox: { tint: '#a0d0ff',
      calm(a, ch) { if (ch(3)) P.snow(a); if (ch(1)) P.glint(a, '#c8e8ff'); },
      rage(a, ch) { if (ch(30)) P.gust(a, 'snow', '#ffffff'); if (ch(0.3)) P.ring(a, BX, BY, '#ffffff', { r1: 80 }); if (ch(2)) P.shard(a, ['#ffffff', '#c8e8ff']); } },
    tianshu: { tint: '#40e0ff',
      calm(a, ch) { if (ch(1)) P.glint(a, '#ffd080'); if (ch(0.8)) P.steam(a); },
      rage(a, ch) { if (ch(0.5)) P.beam(a, '#60f0ff', { w: 5 }); if (ch(5)) P.rise(a, ['#60f0ff', '#ffffff'], { v: 26, life: 1.4 }); if (ch(0.3)) P.ring(a, BX, BY, '#60f0ff', { r1: 90 }); } },
    skyblade: { tint: '#c0d0ff',
      calm(a, ch) { if (ch(0.8)) P.fall(a, '#e0e8ff', { vy: 50, len: 7, life: 4 }); if (ch(0.6)) P.wind(a); },
      rage(a, ch) { if (ch(10)) P.fall(a, ['#ffffff', '#a0e0ff'], { vy: 260, vx: -20, len: 14 }); if (ch(0.5)) P.slash(a, ['#ffffff', '#a0e0ff']); if (ch(0.3)) P.beam(a, '#e0f0ff', { w: 3, life: 0.8 }); } },
    meteorhound: { tint: '#6030a0',
      calm(a, ch) { if (ch(2)) P.glint(a, '#ffd060'); if (ch(0.3)) P.shoot(a); },
      rage(a, ch) { if (ch(2.2)) P.fall(a, ['#ffb0f0', '#ffd060'], { vx: -160, vy: 110, len: 18, w: 2, life: 1.3 }); if (ch(0.6)) P.rock(a, '#3a2050'); if (ch(0.25)) P.ring(a, 60 + R() * 200, 164, '#ffd060', { r1: 50, a: 0.4 }); } },
    wargeneral: { tint: '#a01010',
      calm(a, ch) { if (ch(2)) P.ash(a); if (ch(0.5)) P.mist(a, '#8a5a48', 0.06, 120, 170); },
      rage(a, ch) { if (ch(0.9)) P.ring(a, BX, BY, '#ff4030', { r1: 130, a: 0.4, life: 1.4 }); if (ch(5)) P.rise(a, ['#ff3020', '#ff8040'], { v: 18 }); if (ch(0.4)) P.slash(a, '#ff5030'); } },
    luanbird: { tint: '#ff9030',
      calm(a, ch) { if (ch(0.8)) P.feather(a, ['#ffb050', '#ffe060']); if (ch(1.2)) P.orb(a, '#ffd060', { up: 4 }); },
      rage(a, ch) { if (ch(4)) P.feather(a, ['#ff6020', '#ffb040', '#ffe060']); if (ch(8)) P.rise(a, ['#ffb040', '#fff0a0'], { v: 22 }); if (ch(0.3)) P.ring(a, BX, BY, '#ffd060', { r1: 90 }); } },
    deepwhale: { tint: '#103060',
      calm(a, ch) { if (ch(2)) P.bubble(a); if (ch(0.6)) P.orb(a, '#a0f0ff', { y0: 20, h: 140, up: 1 }); },
      rage(a, ch) { if (ch(7)) P.bubble(a); if (ch(0.6)) P.ring(a, BX, BY, '#a0f0ff', { r1: 150, a: 0.32, life: 1.6 }); if (ch(2)) P.orb(a, '#a0f0ff', { y0: 20, h: 140, up: 1 }); } },
    wuxiang: { tint: '#e0e0ff',
      calm(a, ch) { if (ch(1.6)) P.glint(a, '#ffffff'); if (ch(0.4)) P.shard(a, '#f0f0ff'); },
      rage(a, ch) { if (ch(4)) P.shard(a, ['#ffffff', '#c8c8e0']); if (ch(0.25)) P.ring(a, BX, BY, '#ffffff', { r1: 100 }); if (ch(0.12)) P.wash(a, '#ffffff', 0.2); } },
    bellsoul: { tint: '#ffb020',
      calm(a, ch) { if (ch(0.45)) P.mist(a, '#ffffff', 0.08, 30, 150); if (ch(0.1)) P.flash(a); },
      rage(a, ch) { if (ch(0.5)) P.flash(a); if (ch(0.8)) P.ring(a, BX, BY, '#ffe080', { r1: 170, a: 0.45, life: 1.5 }); if (ch(0.6)) P.mist(a, '#fff4d0', 0.1, 20, 160); } },
    shazuo: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); },
      rage(a, ch) { if (ch(30)) P.gust(a, 'sand', SAND, { vy: 8 }); if (ch(0.3)) P.ring(a, BX, BY, '#f8dc80', { r1: 80 }); } },
    shaci: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); if (ch(0.2)) P.ring(a, BX, BY, '#fff0c0', { r1: 60, a: 0.3 }); },
      rage(a, ch) { if (ch(26)) P.gust(a, 'sand', SAND, { vy: 6 }); if (ch(0.5)) P.ring(a, BX, BY, '#f8dc80', { r1: 100 }); if (ch(0.1)) P.wash(a, '#fff4d0', 0.14); } },
    shalai: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); if (ch(0.6)) P.glint(a, '#fff0b0'); },
      rage(a, ch) { if (ch(28)) P.gust(a, 'sand', SAND, { vy: 10 }); if (ch(2)) P.glint(a, '#fff0b0'); if (ch(0.3)) P.ring(a, BX, BY, '#f8dc80', { r1: 90 }); } },
    sisui: { tint: '#f8dc80',
      calm(a, ch) { if (ch(6)) P.sand(a); if (ch(0.3)) P.ring(a, 160, 90, '#fff0c0', { r1: 120, a: 0.3, life: 2 }); },
      rage(a, ch) { if (ch(20)) P.rise(a, SAND, { y: 176, v: 60, sx: 4, life: 3.2 }); if (ch(0.8)) P.ring(a, 160, 90, '#fff0c0', { r1: 170, a: 0.4, life: 2 }); if (ch(0.15)) P.wash(a, '#fff8e0', 0.16); } },
    shisuilong: { tint: '#c8b078',
      calm(a, ch) { if (ch(0.9)) P.feather(a, ['#e8e0c8', '#c8b078', '#fff4dc']); if (ch(4)) P.sand(a); },
      rage(a, ch) { if (ch(5)) P.feather(a, ['#e8e0c8', '#c8b078', '#fff4dc']); if (ch(18)) P.gust(a, 'sand', SAND, { vy: 8 }); if (ch(0.4)) P.ring(a, BX, BY, '#e8d8a8', { r1: 110 }); } },
  };

  const key = (b) => (b && b.d && b.d.echo) || (b && b.id);
  const prof = (b) => (b && b.boss && T[key(b)]) || null;
  const live = () => { const r = Explore.run, b = r && r.battle; return r && !r.arena && b && b.boss && !(b.d && b.d.arena) && b.hp > 0 ? b : null; };
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  // —— 每一格畫面：產生粒子 ——
  function spawn(dt) {
    const b = live(), T0 = prof(b);
    if (!T0) return;
    const L = Explore.parts;
    let mine = 0; for (const p of L) if (p.b55) mine++;
    const add = (o) => { if (mine < CAP) { mine++; L.push(Object.assign({ t: 0, vx: 0, vy: 0, b55: 1 }, o)); } };
    const ch = (rate) => R() < rate * dt;
    const rage = b.hp / b.hpMax < RAGE;
    const fd = Explore.floorDef(), c = { lava: lavaY(fd && fd.id) };
    if (rage && !b.rage55) {   // 剛跨過四成：震一下、從頭目身上擴散一圈
      b.rage55 = true;
      Explore.shake = Math.max(Explore.shake, 0.45);
      P.ring(add, BX, BY, T0.tint, { r1: 190, a: 0.7, life: 1.4 });
      P.wash(add, T0.tint, 0.22);
      if (T0.burst) try { T0.burst(add, c); } catch (e) { }
      Explore.mon(b.id, 'rage');
    }
    try { (rage ? T0.rage : T0.calm)(add, ch, c); } catch (e) { }
  }
  // 背景圖裡岩漿河的高度（找最亮的那一段橘色；找不到就用 126）
  const LAVA = {};
  function lavaY(fid) {
    if (!fid) return 126;
    if (LAVA[fid] != null) return LAVA[fid];
    let y0 = 126;
    try {
      const c = Explore.bgFor(fid).c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let y = 40; y < c.height; y++) {
        let s = 0; for (let x = 0; x < c.width; x += 4) { const i = (y * c.width + x) * 4; if (d[i] > 200 && d[i + 1] > 90 && d[i + 2] < 90) s++; }
        if (s > c.width / 12) { y0 = y; break; }
      }
    } catch (e) { }
    return (LAVA[fid] = y0 + 1);
  }

  // —— 畫新的粒子 ——
  function draw(g, p, life) {
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.k) {
      case 'b55rise': g.globalAlpha = Math.max(0, 1 - life); g.fillStyle = p.c; g.fillRect(x, y, 1, 2); return true;
      case 'b55ghost': {
        const sx = x + Math.round(Math.sin(p.t * 1.7 + p.ph) * 6), sy = y + Math.round(Math.sin(p.t * 2.3 + p.ph) * 2), w = Math.floor(p.t * 4 + p.ph) % 2;
        g.globalAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.55; g.fillStyle = p.c;
        g.fillRect(sx + 1, sy, 3, 1); g.fillRect(sx, sy + 1, 5, 4);
        g.fillRect(sx + (w ? 0 : 1), sy + 5, 1, 1); g.fillRect(sx + 2, sy + 5, 1, 1); g.fillRect(sx + (w ? 4 : 3), sy + 5, 1, 1);
        g.fillStyle = '#10201a'; g.fillRect(sx + 1, sy + 2, 1, 1); g.fillRect(sx + 3, sy + 2, 1, 1);
        return true;
      }
      case 'b55orb': {
        const f = 0.6 + 0.4 * Math.sin(p.t * 6 + p.ph), s = p.s || 1, sx = x + Math.round(Math.sin(p.t * 1.3 + p.ph) * 3);
        g.globalAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.25 * f; g.fillStyle = p.c; g.fillRect(sx - 1 - s, y - 1 - s, 3 + 2 * s, 3 + 2 * s);
        g.globalAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.9 * f; g.fillRect(sx - (s > 1 ? 1 : 0), y - (s > 1 ? 1 : 0), s > 1 ? 3 : 2, s > 1 ? 3 : 2);
        return true;
      }
      case 'b55fall': {
        const n = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / n, uy = p.vy / n, a = Math.min(1, (1 - life) * 4);
        g.fillStyle = p.c;
        for (let i = 0; i < p.len; i++) { g.globalAlpha = a * (1 - i / p.len) * 0.85; g.fillRect(Math.round(p.x - ux * i), Math.round(p.y - uy * i), p.w, p.w); }
        return true;
      }
      case 'b55ring': {
        const rr = p.r0 + (p.r1 - p.r0) * life, n = Math.max(16, Math.round(rr * 1.6));
        g.globalAlpha = p.a * (1 - life); g.fillStyle = p.c;
        for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2; g.fillRect(Math.round(p.x + Math.cos(q) * rr), Math.round(p.y + Math.sin(q) * rr * 0.55), 1, 1); }
        return true;
      }
      case 'b55rock': g.globalAlpha = 1; g.fillStyle = p.c; g.fillRect(x, y, 3, 2); g.fillStyle = '#ff8040'; g.fillRect(x, y, 1, 1); return true;
      case 'b55feather': {
        const sx = x + Math.round(Math.sin(p.t * 2 + p.ph) * 5), f = Math.floor(p.t * 4 + p.ph) % 2;
        g.globalAlpha = Math.min(1, (1 - life) * 5) * 0.95; g.fillStyle = p.c;
        if (f) g.fillRect(sx, y, 3, 1); else { g.fillRect(sx, y, 2, 1); g.fillRect(sx + 1, y + 1, 2, 1); }
        return true;
      }
      case 'b55slash': {
        const a = (1 - life), ca = Math.cos(p.ang), sa = Math.sin(p.ang);
        g.fillStyle = p.c;
        for (let i = -p.len / 2; i < p.len / 2; i += 1) { g.globalAlpha = a * (1 - Math.abs(i) / (p.len / 2)) * 0.9; g.fillRect(Math.round(p.x + ca * i), Math.round(p.y + sa * i), 2, 1); }
        return true;
      }
      case 'b55beam': {
        const a = Math.sin(life * Math.PI) * p.a;
        g.globalAlpha = a * 0.5; g.fillStyle = p.c; g.fillRect(x - p.w, 0, p.w * 2 + 1, 176);
        g.globalAlpha = a; g.fillRect(x - Math.floor(p.w / 3), 0, Math.max(1, Math.floor(p.w / 1.5)), 176);
        return true;
      }
      case 'b55shard': {
        const f = Math.floor(p.t * 6 + p.ph) % 3;
        g.globalAlpha = Math.min(1, (1 - life) * 4) * 0.85; g.fillStyle = p.c;
        if (f === 0) g.fillRect(x, y, 1, 3); else if (f === 1) g.fillRect(x, y + 1, 3, 1); else { g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x + 2, y + 2, 1, 1); }
        return true;
      }
      case 'b55wash': g.globalAlpha = p.a * (1 - life); g.fillStyle = p.c; g.fillRect(0, 0, 320, 180); return true;
      case 'b55plop': {   // 岩漿冒泡：鼓起來、破掉、濺兩滴
        const k = life;
        g.globalAlpha = 1;
        if (k < 0.55) { const h = Math.round(Math.sin(k / 0.55 * Math.PI / 2) * 3); g.fillStyle = '#ff9a30'; g.fillRect(x - 2, y - h, 5, h + 1); g.fillStyle = '#ffe080'; g.fillRect(x - 1, y - h, 2, 1); }
        else { const q = (k - 0.55) / 0.45, dy = Math.round(Math.sin(q * Math.PI) * 6); g.globalAlpha = 1 - q; g.fillStyle = '#ffb040'; g.fillRect(x - 3 - Math.round(q * 3), y - dy, 1, 1); g.fillRect(x + 3 + Math.round(q * 3), y - dy, 1, 1); g.fillStyle = '#c84010'; g.fillRect(x - 2, y, 5, 1); }
        return true;
      }
      case 'b55jet': {   // 岩漿柱：衝上去再落下
        const k = Math.sin(Math.min(1, life) * Math.PI), h = Math.round(p.h * k), w = p.w;
        if (h < 1) return true;
        g.globalAlpha = 0.95; g.fillStyle = '#d84a10'; g.fillRect(x - w, y - h, w * 2 + 1, h + 2);
        g.fillStyle = '#ff9a30'; g.fillRect(x - w + 1, y - h + 1, Math.max(1, w * 2 - 1), h + 1);
        g.fillStyle = '#fff0a0'; g.fillRect(x - Math.floor(w / 3), y - h + 2, Math.max(1, Math.floor(w / 1.5)), h);
        g.fillStyle = '#ffb040'; g.fillRect(x - w - 1, y - h - 1, w * 2 + 3, 2);   // 頂端翻起來的岩漿
        return true;
      }
      case 'b55glow': {   // 噴發時把附近照亮
        const a = Math.sin(Math.min(1, life) * Math.PI) * 0.22, rr = Math.max(6, p.r);
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff7020';
        for (let i = 0; i < 3; i++) { g.globalAlpha = a * (1 - i * 0.3); const w = rr * (1 + i * 0.6); g.fillRect(Math.round(x - w), Math.round(y - w * 0.9), Math.round(w * 2), Math.round(w)); }
        g.restore();
        return true;
      }
      case 'b55lava': {   // 噴出來的岩漿團，落回岩漿河就消失
        if (p.vy > 0 && p.y > p.y0 + 1) { p.t = p.life; return true; }
        g.globalAlpha = 1; g.fillStyle = p.vy < 0 ? '#ffd060' : '#ff7a20';
        const s = p.big ? 3 : 2; g.fillRect(x, y, s, s);
        if (p.big) { g.fillStyle = '#fff0a0'; g.fillRect(x, y, 1, 1); }
        return true;
      }
    }
    return false;
  }

  // —— 戰場底色（畫在背景上、人物後面）與生命低時的畫面邊緣（畫在最上面） ——
  function veil(g, b, T0, t, rage) {
    const [cr, cg, cb] = rgb(T0.tint);
    g.globalAlpha = rage ? 0.09 + 0.04 * Math.sin(t * 3) : 0.045;
    g.fillStyle = `rgb(${cr},${cg},${cb})`; g.fillRect(0, 0, 320, 180);
    g.globalAlpha = 1;
  }
  function edge(g, T0, t) {
    const [cr, cg, cb] = rgb(T0.tint), k = 0.6 + 0.4 * Math.sin(t * 4);
    g.save();
    for (let i = 0; i < 4; i++) {
      g.globalAlpha = (0.16 - i * 0.035) * k; g.fillStyle = `rgb(${Math.round(cr * 0.6)},${Math.round(cg * 0.4)},${Math.round(cb * 0.4)})`;
      const w = 3 + i * 3;
      g.fillRect(0, 0, 320, w); g.fillRect(0, 180 - w, 320, w); g.fillRect(0, 0, w, 180); g.fillRect(320 - w, 0, w, 180);
    }
    g.restore();
  }

  if (typeof Explore !== 'undefined') {
    const am0 = Explore.ambient;
    Explore.ambient = function (f, fx, dt) {
      if (am0) am0.apply(this, arguments);
      if (!Explore.headless) try { spawn(dt); } catch (e) { }
    };
    const dp0 = Explore.drawPart;
    Explore.drawPart = function (g, p, life) {
      if (p && p.k && p.k.startsWith('b55') && draw(g, p, life)) return;
      if (dp0) return dp0.apply(this, arguments);
    };
    // 底色：讓它排在粒子最前面（背景上、其他粒子和人物之下）
    const sp0 = Explore.spawnFx;
    Explore.spawnFx = function (fx, dt) {
      const out = sp0.apply(this, arguments);
      const b = live(), T0 = prof(b), L = Explore.parts;
      const i = L.findIndex((p) => p.k === 'b55veil');
      if (i >= 0) L.splice(i, 1);
      if (T0) L.unshift({ k: 'b55veil', x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 9 });
      return out;
    };
    const dv0 = draw;
    draw = function (g, p, life) {
      if (p.k === 'b55veil') { const b = live(), T0 = prof(b); if (T0) veil(g, b, T0, Explore.t, b.hp / b.hpMax < RAGE); return true; }
      return dv0(g, p, life);
    };
    const dr0 = Explore.draw;
    Explore.draw = function (g) {
      const out = dr0.apply(this, arguments);
      try { const b = live(), T0 = prof(b); if (T0 && b.hp / b.hpMax < RAGE) edge(g, T0, Explore.t); } catch (e) { }
      return out;
    };
  }
  return { T, P, RAGE };
})();
