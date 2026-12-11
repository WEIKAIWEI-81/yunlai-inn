// ============================================================
//  v45view：準備和營業的時候，可以切換看客棧的五個地方
//     門前｜一樓｜二樓｜後院｜田地
//   ・門前：門面跟著客棧等級換樣子，街上有路人。快上門的客人會先在街上走過來，
//           走進門的那一刻就是他出現在大堂門口的那一刻；吃完的客人從門口走出去。
//   ・後院：排「休息」的人各做各的事（LIFE 的招牌動作，每個人不一樣）。
//   ・田地：每塊田照作物和生長進度畫；排「農活」的人在田裡翻土、澆水、拔草、看作物。
//   ・一樓、二樓還是原本的畫面（UI.floor2）。
//   只換畫面，不改經營的結果。背景畫在離屏畫布上，天色或等級變了才重畫。
// ============================================================
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const R = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); };
  const rgb = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const hex = (a) => '#' + a.map(v => clamp(R(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const dk = (c, t = 0.2) => mix(c, '#1a1010', t), lt = (c, t = 0.2) => mix(c, '#ffffff', t);
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const disc = (g, cx, cy, rad, c) => { rad = Math.max(1, R(rad)); for (let dy = -rad; dy <= rad; dy++) { const w = R(Math.sqrt(rad * rad - dy * dy)); r(g, R(cx) - w, R(cy) + dy, w * 2 + 1, 1, c); } };
  const oval = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = R(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); r(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const T = () => (typeof ANIM !== 'undefined' ? ANIM.t : performance.now() / 1000);

  // ---------- 季節、天色 ----------
  const SEAS = [
    { grass: '#7fae5a', grass2: '#98c46c', leafD: '#4f8a44', leaf: '#74ae58', leaf2: '#f4bccb', hill: '#7fa68c', hill2: '#5f8a70', road: '#b8a078' },
    { grass: '#5f9a48', grass2: '#78b05a', leafD: '#2f7234', leaf: '#44923e', leaf2: '#6cb452', hill: '#5f9070', hill2: '#44745a', road: '#b49a70' },
    { grass: '#a89a52', grass2: '#c0aa5c', leafD: '#a8541e', leaf: '#d07a2c', leaf2: '#ecae3c', hill: '#a08e62', hill2: '#86724e', road: '#b0946a' },
    { grass: '#d8e0e4', grass2: '#f2f6f8', leafD: '#7a848c', leaf: '#c4ced4', leaf2: '#f6fafc', hill: '#b4c0c8', hill2: '#98a6b0', road: '#c8c8c4' },
  ];
  const SOIL = '#7a5638';
  const isNight = (min) => min >= 19 * 60 || min < 6 * 60;
  const isDusk = (min) => min >= 17 * 60 || min < 6 * 60;
  const darkA = (min) => { const h = min / 60; return h >= 17 ? Math.min(0.42, (h - 17) * 0.15) : h < 6 ? 0.42 : h < 7.5 ? Math.max(0, 0.42 - (h - 6) * 0.28) : 0; };
  const skyTop = (e) => {
    let c = sceneSkyColor(e.min);
    if (e.weather === 'cloudy') c = mix(c, '#9aa4ae', 0.5);
    if (e.weather === 'rain') c = mix(c, '#66748a', 0.7);
    if (e.weather === 'snow') c = mix(c, '#c2cad4', 0.7);
    return c;
  };
  const cloud = (g, x, y, w, c) => { r(g, x, y, w, 3, c); r(g, x + 3, y - 2, w - 8, 2, c); r(g, x + w * 0.3, y - 4, w * 0.35, 2, c); r(g, x + 2, y + 3, w - 5, 1, dk(c, 0.08)); };
  const paintSky = (g, e, y1, Rn) => {
    const top = skyTop(e), night = isNight(e.min), wet = e.weather === 'rain' || e.weather === 'snow';
    const bot = mix(top, night ? '#4a4a7a' : '#fdf0d8', 0.55);
    for (let y = 0; y < y1; y += 2) r(g, 0, y, 320, 2, mix(top, bot, y / y1));
    if (night && !wet) {
      for (let i = 0; i < 28; i++) r(g, Rn() * 320, Rn() * y1 * 0.8, 1, 1, Rn() < 0.3 ? '#ffffff' : '#c8c8f0');
      disc(g, 284, 14, 6, '#f4f0d8'); disc(g, 281, 12, 5, top);
    } else if (!night && e.weather === 'sunny') {
      disc(g, 286, 14, 8, mix(top, '#fff6d0', 0.4)); disc(g, 286, 14, 5, '#fff8dc');
    }
    const n = e.weather === 'sunny' ? 2 : 5, cc = night ? mix(top, '#8088a8', 0.5) : e.weather === 'sunny' ? '#ffffff' : wet ? mix(top, '#e8ecf0', 0.35) : '#eef2f4';
    for (let i = 0; i < n; i++) cloud(g, R(Rn() * 280), 6 + R(Rn() * (y1 * 0.45)), 26 + R(Rn() * 26), cc);
  };
  const ridge = (g, Rn, baseY, amp, c, bottom) => {
    let h = amp * 0.6;
    for (let x = 0; x < 320; x += 2) { h = clamp(h + (Rn() - 0.5) * 3.2, amp * 0.25, amp); r(g, x, baseY - h, 2, bottom - (baseY - h), c); }
  };
  const tree = (g, Rn, x, y, h, s) => {
    const th = R(h * 0.5);
    r(g, x - 1, y - th, 3, th, '#5a3e28'); r(g, x + 1, y - th, 1, th, '#3e2a1a');
    const cy = y - h * 0.68, rad = h * 0.33;
    disc(g, x, cy, rad, s.leafD);
    disc(g, x - rad * 0.55, cy + rad * 0.25, rad * 0.68, s.leaf);
    disc(g, x + rad * 0.5, cy - rad * 0.05, rad * 0.74, s.leaf);
    disc(g, x - 1, cy - rad * 0.5, rad * 0.58, s.leaf);
    for (let i = 0; i < R(rad * 1.6); i++) r(g, x + (Rn() - 0.5) * rad * 2, cy + (Rn() - 0.65) * rad * 1.5, 1 + (Rn() < 0.3), 1, s.leaf2);
  };
  const speckle = (g, Rn, x0, y0, w, h, c, n) => { for (let i = 0; i < n; i++) r(g, x0 + Rn() * w, y0 + Rn() * h, 1 + (Rn() < 0.4), 1, c); };
  const weatherFx = (g, e) => {
    const t = T();
    if (e.weather === 'rain') {
      g.fillStyle = 'rgba(204,220,238,0.55)';
      for (let i = 0; i < 46; i++) { const x = ((i * 37 + Math.floor(t * 30) * 3 + (i * i) % 23) % 330) - 5, y = ((i * 53 + Math.floor(t * 30) * 11) % 190) - 5; g.fillRect(x, y, 1, 3); }
    } else if (e.weather === 'snow') {
      g.fillStyle = 'rgba(255,255,255,0.88)';
      for (let i = 0; i < 36; i++) { const x = (i * 41 + R(Math.sin(t * 0.8 + i) * 4) + 320) % 320, y = (i * 29 + Math.floor(t * 9 + i * 3)) % 180; g.fillRect(x, y, 1, 1); }
    }
  };
  const lightFx = (g, e) => { const a = darkA(e.min); if (a > 0) { g.fillStyle = `rgba(22,20,58,${a})`; g.fillRect(0, 0, 320, 180); } };
  const glow = (g, x, y, rad, c, a) => {
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    for (let k = rad; k > 1; k -= Math.max(2, rad / 4)) disc(g, x, y, k, c);
    g.restore();
  };

  // ---------- 背景快取 ----------
  const cache = {};
  const bg = (name, key, paint) => {
    let c = cache[name];
    if (!c) { c = cache[name] = { cv: document.createElement('canvas'), key: null, meta: {} }; c.cv.width = 320; c.cv.height = 180; }
    if (c.key !== key) { const g = c.cv.getContext('2d'); g.clearRect(0, 0, 320, 180); c.meta = paint(g) || {}; c.key = key; c.out = null; }
    return c;
  };
  const envKey = (e) => [e.lv, e.season, e.weather, sceneSkyColor(e.min), isDusk(e.min) ? 1 : 0].join('|');
  const env = (opts) => {
    const live = !opts.idleWorkers && !!(Sim.active || Sim.finished);
    return { live, min: opts.min != null ? opts.min : Sim.t, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: G.weather || 'sunny' };
  };
  // 現實時間的倍率：營業中跟著倍速走，暫停就停
  const pace = (e) => (e.live && Sim.active && !Sim.finished ? (Sim.paused ? 0 : (Sim.speed || 1)) : 1);

  // 門面的規格（門前、後院的牆都用）
  const GY = 134, DX = 160;
  const FAC = [null,
    { w: 112, h1: 42, n1: 13, roof: 'thatch', wall: '#b89868', beam: '#6a4a2a', door: 20, dh: 24 },
    { w: 136, h1: 44, n1: 11, roof: 'tile', wall: '#d8c8a8', beam: '#7a4a2a', door: 22, dh: 26 },
    { w: 168, h1: 46, n1: 11, roof: 'tile', wall: '#e0d0b0', beam: '#8e3226', door: 26, dh: 28 },
    { w: 184, h1: 46, n1: 12, h2: 24, n2: 11, roof: 'tile', wall: '#e4d4b4', beam: '#8e2c22', door: 28, dh: 28 },
    { w: 204, h1: 48, n1: 12, h2: 26, n2: 12, roof: 'tile', gold: true, wall: '#ecdcb8', beam: '#a42c20', door: 30, dh: 30 },
    { w: 212, h1: 48, n1: 12, h2: 24, n2: 10, h3: 14, n3: 11, roof: 'jade', gold: true, wall: '#f2ead8', beam: '#b03a2a', door: 30, dh: 30 },
  ];
  const ROOF = { thatch: ['#7a6032', '#a88a48', '#d0b068'], tile: ['#2e2628', '#4a3e40', '#6c5c5e'], jade: ['#1e5a5c', '#2e8482', '#62c4b4'] };
  // 屋頂：y 是簷口那一列，往上一列一列收窄
  const roof = (g, cx, y, w, n, kind, gold) => {
    const pal = ROOF[kind], sh = kind === 'thatch' ? 6 : 4;
    for (let k = 0; k < n; k++) {
      const cw = w - k * sh;
      r(g, cx - cw / 2, y - k, cw, 1, k === 0 ? pal[0] : pal[1]);
      if (k > 0 && k < n - 1) for (let vx = cx - cw / 2 + 2 + (k % 2) * 2; vx < cx + cw / 2 - 1; vx += kind === 'thatch' ? 3 : 4) r(g, vx, y - k, 1, 1, pal[2]);
    }
    const tw = w - (n - 1) * sh;
    r(g, cx - tw / 2, y - n, tw, 1, gold ? '#d8aa4a' : pal[0]);
    if (kind !== 'thatch') for (const s of [-1, 1]) {   // 翹起來的簷角
      r(g, cx + s * (w / 2) - (s > 0 ? 1 : 2), y - 2, 3, 2, pal[1]);
      r(g, cx + s * (w / 2 + 2) - (s > 0 ? 1 : 1), y - 4, 2, 2, gold ? '#d8aa4a' : pal[1]);
    }
    r(g, cx - w / 2 + 2, y + 1, w - 4, 1, 'rgba(30,16,10,0.35)');   // 簷下的影子
  };
  const lattice = (g, x, y, w, h, lit) => {
    r(g, x - 1, y - 1, w + 2, h + 2, '#4a2c1a');
    r(g, x, y, w, h, lit ? '#ffd88a' : '#f2e4c2');
    for (let vx = x + 3; vx < x + w - 1; vx += 4) r(g, vx, y, 1, h, '#8a5e3c');
    r(g, x, y + R(h / 2), w, 1, '#8a5e3c');
  };
  const lantern = (g, x, y, big, c) => {
    r(g, x, y - 2, 1, 2, '#3a2a10');
    if (big) { r(g, x - 3, y, 7, 8, c); r(g, x - 2, y - 1, 5, 10, c); r(g, x - 3, y + 3, 7, 1, dk(c, 0.25)); r(g, x - 1, y - 1, 3, 1, '#e8be50'); r(g, x - 1, y + 9, 3, 1, '#e8be50'); r(g, x, y + 10, 1, 2, '#e8be50'); }
    else { r(g, x - 2, y, 5, 5, c); r(g, x - 1, y - 1, 3, 7, c); r(g, x - 2, y + 2, 5, 1, dk(c, 0.25)); r(g, x, y + 6, 1, 1, '#e8be50'); }
  };

  // ---------- 飄在場景裡的東西（花瓣、落葉、雪、蝴蝶、鳥、霧）：粒子的畫法在 js/v45amb.js ----------
  const Amb = {
    parts: [], view: null,
    step(dt, e, view) {
      if (typeof Amb45 === 'undefined') return;
      if (this.view !== view) { this.parts = []; this.view = view; }
      const P = this.parts, S = Amb45.S, d = pace(e) > 0 ? dt : 0;
      const add = (o) => { if (P.length < 70) P.push(Object.assign({ t: 0, vx: 0, vy: 0 }, o)); };
      const ch = (rate) => Math.random() < rate * d;
      const h = e.min / 60, day = h >= 6.5 && h < 17.5, wet = e.weather === 'rain' || e.weather === 'snow';
      const from = () => (view === 'rest' && Math.random() < 0.6 ? { x: 262 + Math.random() * 44, y: 44 + Math.random() * 30 } : null);   // 後院的葉子多半從大樹上掉下來
      const dense = view === 'rest' ? 1.4 : 1;
      if (e.season === 0 && ch(1.1 * dense)) S.leaf(add, Amb45.PETAL, from());
      if (e.season === 1 && ch(0.3)) S.leaf(add, Amb45.LEAF[1], from());
      if (e.season === 2 && ch(1.9 * dense)) S.leaf(add, Amb45.LEAF[2], from());
      if (e.season === 3 && e.weather !== 'snow' && ch(0.9)) S.snow(add, { slow: true });
      if (!wet && day && view !== 'rest' && ch(0.1)) S.bird(add);
      if (!wet && day && e.season <= 1 && view !== 'front' && ch(view === 'farm' ? 0.5 : 0.25)) S.bfly(add, view === 'farm' ? 76 : 92, 86);
      if (e.season === 1 && h >= 17.5 && !wet && ch(1.2)) S.fly(add, '#e0ff70', { y0: 70, h: 100 });
      if (h < 9 && !wet && ch(0.3)) S.mist(add, '#eef4f8', 0.07, view === 'rest' ? 112 : 104, 172);   // 清晨的霧
      if (h >= 19 && !wet && ch(0.2)) S.mist(add, '#c8d0e0', 0.05, 122, 172);
      for (const q of P) { q.t += d; q.x += q.vx * d; q.y += q.vy * d; }
      this.parts = P.filter(q => q.t < q.life && q.y < 190 && q.x > -220 && q.x < 345);
    },
    draw(g) { if (typeof Amb45 === 'undefined') return; for (const q of this.parts) Amb45.drawPart(g, q, q.t / q.life); g.globalAlpha = 1; },
  };
  // 樹梢被風吹動：樹冠上幾個亮點換位置
  const rustle = (g, cx, cy, rad, s, e) => {
    const t = T(), wind = e.weather === 'sunny' ? 1.3 : 2.4;
    for (let i = 0; i < 9; i++) {
      const k = Math.floor(t * wind + i * 0.37), a = ((hash('r' + i + ':' + k) % 628) / 100), d = ((hash('d' + i + ':' + k) % 100) / 100) * rad * 0.85;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
      r(g, x, y, 1 + (i % 2), 1, i % 3 ? lt(s.leaf, 0.22) : s.leaf2);
    }
  };

  // ============================================================
  //  一、門前
  // ============================================================
  const LANE = GY + 20;   // 街上走的那一條線
  const storey = (g, x0, y0, w, h, F, o) => {   // 一層樓的牆、柱、窗
    r(g, x0, y0, w, h, F.wall);
    r(g, x0, y0, w, 2, dk(F.wall, 0.22));
    r(g, x0, y0 + h - 4, w, 4, dk(F.wall, 0.2));
    if (o.plank) { for (let x = x0 + 5; x < x0 + w; x += 6) r(g, x, y0, 1, h, dk(F.wall, 0.16)); return; }
    let bays = Math.max(3, R(w / 28)); if (bays % 2 === 0) bays++;
    const bw = w / bays, mid = (bays - 1) / 2;
    for (let i = 0; i <= bays; i++) { const px = i === bays ? x0 + w - 3 : x0 + i * bw; r(g, px, y0, 3, h, F.beam); r(g, px, y0, 1, h, lt(F.beam, 0.25)); }
    for (let i = 0; i < bays; i++) {
      if (o.door && i === mid) continue;
      const wx = R(x0 + i * bw + 5), ww = R(bw - 8), wh = Math.min(14, h - 12);
      lattice(g, wx, y0 + (o.rail ? 4 : 7), ww, wh, o.lit);
    }
    if (o.rail) { r(g, x0, y0 + h - 7, w, 1, F.beam); r(g, x0, y0 + h - 4, w, 1, F.beam); for (let x = x0 + 2; x < x0 + w; x += 4) r(g, x, y0 + h - 7, 1, 4, F.beam); }
  };
  const PLAQUE = ['#.#.#', '.###.', '#.#.#', '.#.#.', '##.##'];
  const plaque = (g, cx, y, w, h, wood) => {
    r(g, cx - w / 2, y, w, h, wood ? '#6a4428' : '#24140c');
    if (!wood) { r(g, cx - w / 2, y, w, 1, '#e8be50'); r(g, cx - w / 2, y + h - 1, w, 1, '#e8be50'); r(g, cx - w / 2, y, 1, h, '#e8be50'); r(g, cx + w / 2 - 1, y, 1, h, '#e8be50'); }
    const n = 4, gw = 5, gap = Math.max(1, Math.floor((w - 4 - n * gw) / (n - 1)));
    const sx = R(cx - (n * gw + (n - 1) * gap) / 2), sy = y + R((h - 5) / 2);
    for (let k = 0; k < n; k++) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      if (PLAQUE[(a + k) % 5][(b + k * 2) % 5] === '#') r(g, sx + k * (gw + gap) + b, sy + a, 1, 1, wood ? '#1a1008' : '#f0cc60');
    }
  };
  const lion = (g, x, y) => {
    r(g, x - 4, y - 3, 9, 3, '#8a8a84'); r(g, x - 3, y - 10, 7, 7, '#b0b0a8'); r(g, x - 2, y - 13, 5, 4, '#c0c0b8');
    r(g, x - 3, y - 12, 1, 3, '#9a9a92'); r(g, x + 3, y - 12, 1, 3, '#9a9a92'); r(g, x - 1, y - 11, 1, 1, '#3a3a38'); r(g, x + 1, y - 11, 1, 1, '#3a3a38');
  };
  const sideHouse = (g, Rn, x, w, h, s) => {
    const wall = mix('#c8b898', s.hill, 0.25);
    r(g, x, GY - h, w, h, wall); r(g, x, GY - 4, w, 4, dk(wall, 0.2));
    roof(g, x + w / 2, GY - h, w + 10, 7, 'tile');
    lattice(g, x + 5, GY - h + 7, Math.min(12, w - 10), 8, false);
    if (w > 30) { r(g, x + w - 14, GY - 16, 9, 16, '#4a2c1a'); r(g, x + w - 13, GY - 15, 7, 15, '#2a1810'); }
  };
  const paintFront = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = rng(4500 + e.lv), open = e.live;
    const lit = isDusk(e.min) && open, meta = { lamps: [], F };
    paintSky(g, e, 96, Rn);
    ridge(g, Rn, 96, 26, s.hill, 140); ridge(g, Rn, 104, 14, s.hill2, 140);
    // 兩旁的街坊和樹
    const x0 = DX - F.w / 2;
    let hx = -8; while (hx < x0 - 30) { const w = 28 + R(Rn() * 16); sideHouse(g, Rn, hx, w, 26 + R(Rn() * 10), s); hx += w + 4 + R(Rn() * 6); }
    hx = x0 + F.w + 26; while (hx < 330) { const w = 28 + R(Rn() * 16); sideHouse(g, Rn, hx, w, 26 + R(Rn() * 10), s); hx += w + 4 + R(Rn() * 6); }
    tree(g, Rn, x0 - 16, GY, 44, s); tree(g, Rn, x0 + F.w + 14, GY, 40, s);
    meta.trees = [[x0 - 16, GY - 30, 14], [x0 + F.w + 14, GY - 27, 13]];
    // 街面
    const road = e.weather === 'rain' ? dk(s.road, 0.16) : s.road;
    r(g, 0, GY, 320, 180 - GY, road);
    speckle(g, Rn, 0, GY + 2, 320, 44, dk(road, 0.14), 150); speckle(g, Rn, 0, GY + 2, 320, 44, lt(road, 0.18), 90);
    r(g, 0, GY + 12, 320, 1, dk(road, 0.08)); r(g, 0, GY + 30, 320, 1, dk(road, 0.08));
    if (e.season === 3) speckle(g, Rn, 0, GY, 320, 46, '#ffffff', 120);
    r(g, 0, GY, 320, 2, dk(road, 0.3));
    if (e.lv >= 3) {   // 門口鋪的石板
      const aw = F.w - 10, ac = e.lv >= 5 ? '#b8b4a8' : '#a8a294';
      r(g, DX - aw / 2, GY, aw, 9, ac); r(g, DX - aw / 2, GY + 8, aw, 1, dk(ac, 0.2));
      for (let x = DX - aw / 2 + 12; x < DX + aw / 2; x += 14) r(g, x, GY, 1, 8, dk(ac, 0.14));
      r(g, DX - aw / 2, GY + 4, aw, 1, dk(ac, 0.1));
    }
    // 樓上
    let top = GY - F.h1;
    if (F.h2) {
      const w2 = F.w - 28, y2 = top - F.n1 - F.h2 + 1;
      if (F.h3) { const w3 = w2 - 30, y3 = y2 - F.n2 - F.h3 + 1; storey(g, DX - w3 / 2, y3, w3, F.h3 + 2, F, { lit, rail: false }); roof(g, DX, y3, w3 + 18, F.n3, F.roof, F.gold); meta.top = y3 - F.n3; }
      storey(g, DX - w2 / 2, y2, w2, F.h2 + 2, F, { lit, rail: true });
      roof(g, DX, y2, w2 + 18, F.n2, F.roof, F.gold);
      if (!F.h3) meta.top = y2 - F.n2;
      if (e.lv >= 5) for (const sx of [-1, 1]) {   // 樓上垂下來的長幡
        const bx = DX + sx * (w2 / 2 - 14);
        r(g, bx - 3, y2 + 3, 7, F.h2 + 4, '#b8281c'); r(g, bx - 3, y2 + 3, 1, F.h2 + 4, '#e8be50'); r(g, bx + 3, y2 + 3, 1, F.h2 + 4, '#e8be50');
        r(g, bx - 1, y2 + 7, 3, 3, '#f0cc60'); r(g, bx - 1, y2 + 13, 3, 3, '#f0cc60'); r(g, bx - 1, y2 + 19, 3, 3, '#f0cc60');
      }
    } else meta.top = top - F.n1;
    // 一樓
    storey(g, x0, top, F.w, F.h1, F, { lit, door: true, plank: e.lv === 1 });
    if (e.lv === 1) { lattice(g, x0 + 14, top + 12, 16, 10, lit); r(g, x0, top, 3, F.h1, F.beam); r(g, x0 + F.w - 3, top, 3, F.h1, F.beam); }
    roof(g, DX, top, F.w + 20, F.n1, F.roof, F.gold);
    // 門
    const dw = F.door, dh = F.dh, dx = DX - dw / 2;
    r(g, dx - 2, GY - dh - 2, dw + 4, dh + 2, dk(F.beam, 0.25));
    if (open) {
      r(g, dx, GY - dh, dw, dh, '#2a1810'); r(g, dx, GY - 8, dw, 8, lit ? '#8a5a2a' : '#4a2e1c'); r(g, dx + 2, GY - 4, dw - 4, 4, lit ? '#c08a40' : '#5e3c24');
      if (e.lv <= 2) { const cc = e.lv === 1 ? '#4a6a8a' : '#a43a2a'; r(g, dx, GY - dh, dw / 2 - 1, 9, cc); r(g, dx + dw / 2 + 1, GY - dh, dw / 2 - 1, 9, cc); r(g, dx, GY - dh + 8, dw / 2 - 1, 1, dk(cc, 0.25)); r(g, dx + dw / 2 + 1, GY - dh + 8, dw / 2 - 1, 1, dk(cc, 0.25)); }
    } else {
      r(g, dx, GY - dh, dw, dh, '#6a4428'); r(g, dx + dw / 2 - 1, GY - dh, 1, dh, '#3a2414');
      for (let yy = GY - dh + 4; yy < GY - 2; yy += 6) { r(g, dx + 2, yy, 1, 1, '#c8a050'); r(g, dx + dw - 3, yy, 1, 1, '#c8a050'); }
      r(g, dx + dw / 2 - 3, GY - dh / 2, 2, 2, '#c8a050'); r(g, dx + dw / 2 + 1, GY - dh / 2, 2, 2, '#c8a050');
    }
    meta.door = { x: dx, w: dw, h: dh };
    // 匾額
    if (e.lv === 1) plaque(g, DX, GY - dh - 10, 30, 7, true);
    else plaque(g, DX, GY - dh - (e.lv >= 4 ? 13 : 12), dw + (e.lv >= 4 ? 22 : 14), e.lv >= 4 ? 10 : 9, false);
    // 台階、石獅、盆栽
    if (e.lv >= 4) { r(g, dx - 6, GY, dw + 12, 2, '#c4beb0'); r(g, dx - 10, GY + 2, dw + 20, 2, '#b0aa9c'); r(g, dx - 10, GY + 4, dw + 20, 1, '#8e887c'); }
    if (e.lv >= 5) { lion(g, dx - 16, GY + 3); lion(g, dx + dw + 16, GY + 3); }
    if (e.lv >= 3) for (const px of [x0 + 9, x0 + F.w - 10]) { r(g, px - 3, GY - 5, 7, 5, '#8a5a3a'); r(g, px - 4, GY - 6, 9, 1, '#a87248'); disc(g, px, GY - 10, 4, s.leafD); disc(g, px - 1, GY - 11, 2, s.leaf); r(g, px + 1, GY - 12, 1, 1, s.leaf2); }
    if (e.lv === 2 || e.lv === 3) { const bx = x0 + F.w * 0.24; r(g, bx - 9, GY - 5, 18, 2, '#8a6238'); r(g, bx - 8, GY - 3, 2, 3, '#5a3e28'); r(g, bx + 6, GY - 3, 2, 3, '#5a3e28'); }   // 門外的長凳
    if (e.lv === 1) { r(g, x0 + F.w - 22, GY - 8, 8, 8, '#7a5a3a'); r(g, x0 + F.w - 23, GY - 9, 10, 1, '#9a7448'); r(g, x0 + F.w - 12, GY - 6, 6, 6, '#6a4a2e'); }   // 牆邊的水缸、木桶
    // 燈籠
    const lc = e.lv === 6 ? '#3ac8b8' : '#d8342a', ly = top + 3, big = e.lv >= 4;
    if (e.lv === 1) { lantern(g, dx + dw + 7, ly + 2, false, '#e8dcb8'); meta.lamps.push({ x: dx + dw + 7, y: ly + 5, c: '#ffd890', rad: 10 }); }
    else for (const sx of [-1, 1]) { const lx = DX + sx * (dw / 2 + (big ? 9 : 7)); lantern(g, lx, ly, big, lc); meta.lamps.push({ x: lx, y: ly + 4, c: e.lv === 6 ? '#80fff0' : '#ffb060', rad: big ? 16 : 12 }); }
    if (e.lv >= 3) for (let lx = x0 + 10, k = 0; lx < x0 + F.w - 6; lx += 16, k++) {   // 簷下一串小燈籠
      if (Math.abs(lx - DX) < dw / 2 + 16) continue;
      const c = e.lv === 6 ? (k % 2 ? '#3ac8b8' : '#e8d060') : (k % 2 ? '#e8a030' : '#d8342a');
      r(g, lx, top + 2, 1, 2, '#3a2a10'); r(g, lx - 1, top + 4, 3, 4, c); r(g, lx - 1, top + 6, 3, 1, dk(c, 0.2));
      meta.lamps.push({ x: lx, y: top + 6, c: e.lv === 6 ? '#80fff0' : '#ffb060', rad: 6 });
    }
    meta.flag = e.lv >= 2 ? { x: x0 - 7, y: GY - (e.lv >= 4 ? 70 : 56), c: e.lv === 2 ? '#3a5a8a' : e.lv === 6 ? '#1e7a78' : '#b8281c' } : null;
    if (meta.flag) { r(g, meta.flag.x, meta.flag.y, 2, GY - meta.flag.y, '#5a3e28'); r(g, meta.flag.x, meta.flag.y, 1, GY - meta.flag.y, '#7a5a3a'); r(g, meta.flag.x - 1, meta.flag.y + 2, 14, 1, '#5a3e28'); }
    meta.smoke = { x: x0 + F.w - 26, y: top - F.n1 + 3 };
    r(g, meta.smoke.x - 3, meta.smoke.y - 6, 7, 8, e.lv === 1 ? '#8a7a66' : '#9a8a7a'); r(g, meta.smoke.x - 4, meta.smoke.y - 7, 9, 2, '#6a5a4c');
    return meta;
  };

  const Front = {
    walkers: [], pend: [], leave: [], spawnT: 0.5,
    look() {
      try {
        const ks = Object.keys(GUEST_TYPES).filter(k => !GUEST_TYPES[k].critic && GUEST_TYPES[k].look && (GUEST_TYPES[k].minRep || 0) <= (G.rep || 0));
        return Sim.makeGuestLook(GUEST_TYPES[U.pick(ks)]);
      } catch (err) { return LOOKS.player; }
    },
    want(e) {
      const h = e.min / 60;
      let n = (h >= 11 && h < 13.5) || (h >= 17 && h < 19) ? 5 : h >= 19.5 || h < 7 ? 2 : 3;
      if (e.weather === 'rain' || e.weather === 'snow') n = Math.max(1, n - 2);
      return n;
    },
    add(x) {
      const dir = Math.random() < 0.5 ? 1 : -1, q = Math.random();
      this.walkers.push({
        look: this.look(), x: x != null ? x : (dir > 0 ? -10 : 330), y: LANE + 4 + R(Math.random() * 20), v: dir * (30 + Math.random() * 22),
        kind: q < 0.14 ? 'pole' : q < 0.26 ? 'basket' : 'walk', moving: true, phase0: Math.random() * 10, um: U.pick(['#c8442e', '#d8a83a', '#4a7a9a', '#8a5a9a', '#e8dcc0']), lamp: Math.random() < 0.35,
      });
    },
    // 快上門的客人：提早決定是哪種客人、幾個人、長什麼樣子
    preroll() {
      if (!Sim.active || Sim.finished || !Sim.arrivals) return;
      const LEAD = 16;
      for (const a of Sim.arrivals) {
        if (a.t - Sim.t > LEAD) break;
        if (a.v45 || a.t >= CLOSE_MIN) continue;
        try {
          const intent = a.intent || 'dine';
          a.type = a.type || (intent === 'lodge' ? Sim.pickLodgeType() : Sim.pickType());
          const TT = GUEST_TYPES[a.type];
          let size = a.size || U.weighted([[1, 0.5], [2, 0.35], [3, 0.15]]);
          if (TT.maxParty) size = Math.min(size, TT.maxParty);
          if (!Sim.has4) size = Math.min(size, 2);
          a.size = size;
          const looks = []; for (let i = 0; i < size; i++) looks.push(Sim.makeGuestLook(TT));
          a.v45 = 1;   // 只記一個記號，不把物件掛回去（免得存檔時繞成一圈）
          this.pend.push({ a, type: a.type, size, intent, looks, dir: Math.random() < 0.5 ? 1 : -1, born: T(), in: false, ph: Math.random() * 10 });
        } catch (err) { a.v45 = 1; }
      }
    },
    // 走到門口：s 是離門檻還有多遠
    at(s, dir, j) {
      const UP = LANE - GY - 1;
      if (s <= UP) return { x: DX + (j % 2 ? 3 : -2) * (j ? 1 : 0), y: GY + 1 + s };
      return { x: DX + dir * (s - UP), y: LANE + (j % 2 ? 2 : 0) };
    },
    step(dt, e) {
      const f = pace(e);
      this.spawnT -= dt * f;
      if (this.walkers.length < this.want(e) && this.spawnT <= 0) { this.add(); this.spawnT = 0.5 + Math.random() * 2.2; }
      for (const w of this.walkers) w.x += w.v * dt * f;
      this.walkers = this.walkers.filter(w => w.x > -14 && w.x < 334);
      this.preroll();
      const live = Sim.active && !Sim.finished;
      this.pend = this.pend.filter(p => live && !p.gone && (p.in || Sim.arrivals.includes(p.a)) && (p.a.t - Sim.t) * 12 + (p.size - 1) * 9 > -2);
      for (const p of this.leave) p.s += 72 * dt * f;
      this.leave = this.leave.filter(p => p.s < 210 + p.looks.length * 9);
    },
    reset() { this.pend = []; this.leave = []; },
  };

  const umbrella = (g, x, y, c) => { r(g, x + 4, y - 22, 1, 12, '#5a3e28'); r(g, x - 3, y - 24, 14, 2, c); r(g, x - 1, y - 26, 10, 2, c); r(g, x + 2, y - 27, 4, 1, dk(c, 0.2)); r(g, x - 3, y - 22, 14, 1, dk(c, 0.25)); };
  const drawWalker = (g, w, e, lamps) => {
    Sim.drawEntity(g, w, e.min);
    if (w.alpha != null && w.alpha < 0.5) return;
    const x = R(w.x), y = R(w.y);
    if (w.kind === 'pole') {
      r(g, x - 10, y - 13, 21, 1, '#8a6238'); r(g, x - 9, y - 12, 1, 4, '#6a4a2a'); r(g, x + 9, y - 12, 1, 4, '#6a4a2a');
      r(g, x - 12, y - 8, 6, 5, '#c8a868'); r(g, x - 12, y - 8, 6, 1, '#a88848'); r(g, x + 7, y - 8, 6, 5, '#c8a868'); r(g, x + 7, y - 8, 6, 1, '#a88848');
    } else if (w.kind === 'basket') { r(g, x + 5, y - 9, 5, 4, '#b89058'); r(g, x + 5, y - 9, 5, 1, '#8a6a3a'); r(g, x + 6, y - 11, 3, 1, '#8a6a3a'); r(g, x + 6, y - 10, 1, 1, '#7ab050'); r(g, x + 8, y - 10, 1, 1, '#e06040'); }
    if (e.weather === 'rain' || e.weather === 'snow') umbrella(g, x, y, w.um || '#c8442e');
    else if (isNight(e.min) && w.lamp && w.kind === 'walk') { r(g, x + 6, y - 12, 1, 3, '#5a3e28'); r(g, x + 5, y - 9, 3, 4, '#f4c860'); lamps.push({ x: x + 6, y: y - 7, c: '#ffc870', rad: 9 }); }
  };
  const drawFront = (g, e, dt) => {
    const c = bg('front', envKey(e) + '|' + (e.live ? 1 : 0), (b) => paintFront(b, e));
    const M = c.meta, t = T(), lamps = M.lamps.slice(), f = pace(e);
    if (Front.walkers.length === 0 && Front.spawnT > 0.4) for (let i = 0; i < Front.want(e); i++) Front.add(20 + Math.random() * 280);
    Front.step(dt, e);
    g.drawImage(c.cv, 0, 0);
    // 六級：繞著屋頂的雲、天上的鶴
    if (e.lv === 6) {
      g.globalAlpha = 0.75;
      for (let i = 0; i < 3; i++) { const cx = ((t * (4 + i * 2) + i * 130) % 400) - 40; cloud(g, R(cx), M.top + 6 + i * 13, 34 + i * 6, '#f4fbff'); }
      g.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const bx = 330 - ((t * 9 + i * 170) % 380), by = 18 + i * 14 + R(Math.sin(t * 0.7 + i) * 3), fl = Math.floor(t * 3 + i) % 2; r(g, bx, by, 5, 1, '#ffffff'); r(g, bx + 5, by, 2, 1, '#e04030'); r(g, bx + 1, by - (fl ? 2 : 0), 3, 1, '#ffffff'); r(g, bx + 1, by + (fl ? 0 : 2), 3, 1, '#e8f0f4'); }
    }
    // 酒旗
    if (M.flag) {
      const fx = M.flag.x + 2, fy = M.flag.y + 3;
      for (let k = 0; k < 16; k++) { const sw = R(Math.sin(t * 2.2 + k * 0.45) * (k / 8)); r(g, fx + sw, fy + k, 11, 1, k % 15 === 0 ? '#e8be50' : M.flag.c); r(g, fx + sw, fy + k, 1, 1, '#e8be50'); r(g, fx + sw + 10, fy + k, 1, 1, '#e8be50'); if (k >= 5 && k <= 10) r(g, fx + sw + 3, fy + k, 5, 1, k === 5 || k === 10 ? '#f4e8c8' : (k % 2 ? '#f4e8c8' : M.flag.c)); }
    }
    // 灶上有菜在做，煙囪就冒煙
    const cooking = e.live && Sim.active && (Sim.cooks || []).some(w => w.task && w.task.type === 'cook');
    if (cooking) for (let i = 0; i < 5; i++) { const q = ((t * 0.35) + i / 5) % 1; g.globalAlpha = 0.55 * (1 - q); r(g, M.smoke.x - 1 + R(Math.sin(q * 5 + i) * 2 + q * 8), M.smoke.y - 8 - R(q * 22), 2 + R(q * 3), 2 + R(q * 2), '#f0f0f0'); }
    g.globalAlpha = 1;
    // 人：路人、正要進門的、剛出門的
    const items = [];
    for (const w of Front.walkers) items.push(w);
    for (const p of Front.pend) {
      const base = (p.a.t - Sim.t) * 12, fade = clamp((t - p.born) / 0.4, 0, 1);
      for (let j = 0; j < p.size; j++) {
        const s = base + j * 9; if (s <= 0) continue;
        const q = Front.at(s, p.dir, j);
        items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: Math.min(fade, s < 7 ? s / 7 : 1), kind: 'walk', um: '#c8442e' });
      }
    }
    for (const p of Front.leave) for (let j = 0; j < p.looks.length; j++) {
      const s = p.s - j * 9; if (s <= 0) continue;
      const q = Front.at(s, p.dir, j);
      items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: s < 7 ? s / 7 : 1, kind: 'walk', um: '#4a7a9a' });
    }
    for (const tr of M.trees || []) rustle(g, tr[0], tr[1], tr[2], SEAS[e.season], e);
    items.sort((a, b) => a.y - b.y);
    for (const w of items) drawWalker(g, w, e, lamps);
    Amb.step(dt, e, 'front'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    if (isDusk(e.min)) {
      const a = Math.min(1, darkA(e.min) / 0.3);
      for (const L of lamps) glow(g, L.x, L.y, L.rad, L.c, 0.1 * a);
      if (e.live) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 * a; r(g, M.door.x, GY - M.door.h, M.door.w, M.door.h, '#ffb860'); g.globalAlpha = 0.08 * a; r(g, M.door.x - 6, GY, M.door.w + 12, 12, '#ffb860'); g.restore(); }
    }
    return [];
  };

  // 踢館比武的場地：客棧門前，兩旁站著看熱鬧的街坊（給 Explore.bgFor('arena') 用，見 js/v45amb.js）
  const arenaBg = () => {
    const e = { live: true, min: 9.5 * 60, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: G.weather || 'sunny' };
    const c = bg('arena', envKey(e), (b) => {
      const m = paintFront(b, e);
      for (let x = 9; x < 316; x += 13 + (hash('g' + x) % 5)) {
        if (Math.abs(x - DX) < m.door.w / 2 + 16) continue;
        const y = GY + 5 + (hash('c' + x) % 6);
        try { const spr = getCharSprite(Front.look()); b.fillStyle = 'rgba(0,0,0,0.22)'; b.fillRect(x - 4, y - 1, 8, 2); b.drawImage(spr.idle, x - 6, y - 18); } catch (err) { }
      }
      return m;
    });
    return c.out || (c.out = { c: c.cv, L: [], fx: [] });
  };

  // ============================================================
  //  二、後院（休息的人）
  // ============================================================
  const REST_SPOTS = (() => {
    const out = [];
    [96, 121, 146, 171].forEach((y, row) => { for (let c = 0; c < 7; c++) out.push({ x: 24 + c * 33 + (row % 2 ? 16 : 0), y }); });
    out.push({ x: 268, y: 112 }, { x: 300, y: 112 });
    return out;
  })();
  const paintRest = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = rng(4600 + e.lv), lit = isDusk(e.min), meta = { lamps: [] };
    // 客棧的後牆
    r(g, 0, 0, 320, 52, F.wall);
    if (e.lv === 1) for (let x = 5; x < 320; x += 6) r(g, x, 0, 1, 52, dk(F.wall, 0.16));
    else for (let x = 0; x < 320; x += 52) { r(g, x, 0, 3, 52, F.beam); r(g, x, 0, 1, 52, lt(F.beam, 0.25)); }
    const rp = ROOF[F.roof];
    for (let k = 0; k < 7; k++) { r(g, 0, k, 320, 1, k === 6 ? rp[0] : rp[1]); if (k < 6) for (let x = (k % 2) * 2; x < 320; x += 4) r(g, x, k, 1, 1, rp[2]); }
    r(g, 0, 7, 320, 2, 'rgba(30,16,10,0.35)');
    r(g, 0, 46, 320, 6, dk(F.wall, 0.28));
    // 後門、窗、柴堆、水缸
    r(g, 22, 14, 22, 38, dk(F.beam, 0.25)); r(g, 24, 16, 18, 36, '#2a1810'); r(g, 24, 44, 18, 8, lit ? '#8a5a2a' : '#4a2e1c');
    r(g, 20, 52, 26, 2, '#a8a294');
    lattice(g, 70, 18, 22, 14, lit); lattice(g, 118, 18, 22, 14, lit);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - row; i++) { const lx = 196 + i * 5 + row * 2, ly = 47 - row * 4; r(g, lx, ly, 4, 4, '#8a6238'); r(g, lx + 1, ly + 1, 2, 2, '#c8a068'); }
    for (const vx of [160, 176]) { r(g, vx - 5, 40, 11, 12, '#6a5a4a'); r(g, vx - 6, 39, 13, 2, '#8a7a66'); r(g, vx - 4, 40, 9, 1, '#5a9ac0'); }
    // 地面
    const earth = e.season === 3 ? mix('#b8a078', '#ffffff', 0.45) : e.weather === 'rain' ? '#a08a66' : '#b8a078';
    r(g, 0, 52, 320, 128, earth);
    speckle(g, Rn, 0, 54, 320, 126, dk(earth, 0.12), 220); speckle(g, Rn, 0, 54, 320, 126, lt(earth, 0.2), 120);
    if (e.lv >= 3) {   // 邊上的草、通後門的石板路
      r(g, 0, 172, 320, 8, s.grass); speckle(g, Rn, 0, 170, 320, 10, s.grass2, 90);
      r(g, 0, 56, 8, 124, s.grass); speckle(g, Rn, 0, 56, 9, 124, s.grass2, 50);
      for (let i = 0; i < 5; i++) { r(g, 26 + i * 3, 56 + i * 7, 14, 5, '#b4b0a4'); r(g, 26 + i * 3, 60 + i * 7, 14, 1, '#8e8a80'); }
      if (e.season === 0) speckle(g, Rn, 0, 172, 320, 7, '#f4bccb', 30);
    }
    // 曬衣的竹竿（衣服另外畫，會晃）
    for (const px of [58, 140]) { r(g, px, 58, 2, 28, '#8a7a4a'); r(g, px, 58, 1, 28, '#b0a060'); }
    r(g, 58, 60, 84, 1, '#6a5a3a');
    // 大樹、石桌
    tree(g, Rn, 284, 96, 66, s);
    if (e.lv >= 2) { r(g, 276, 104, 17, 3, '#c4c0b4'); r(g, 276, 107, 17, 1, '#8e8a80'); r(g, 282, 108, 5, 5, '#a8a498'); for (const sx of [268, 300]) { r(g, sx - 3, 113, 7, 3, '#b4b0a4'); r(g, sx - 2, 116, 5, 2, '#8e8a80'); } }
    else { r(g, 279, 104, 11, 8, '#7a5a3a'); r(g, 279, 104, 11, 2, '#c8a068'); r(g, 282, 105, 4, 1, '#a88048'); }
    // 四級以後有水池，五級多一座石燈
    if (e.lv >= 4) {
      oval(g, 288, 158, 26, 12, '#8e8a80'); oval(g, 288, 158, 24, 10, e.season === 3 ? '#a8c8d8' : '#4a8ab0'); oval(g, 284, 156, 14, 5, e.season === 3 ? '#c0dce8' : '#62a2c4');
      if (e.season !== 3) { r(g, 276, 160, 5, 2, '#4f9a4a'); r(g, 298, 154, 4, 2, '#4f9a4a'); if (e.season === 1) r(g, 277, 159, 2, 1, '#f4a8c0'); }
      meta.pond = { x: 288, y: 158 };
    }
    if (e.lv >= 5) { r(g, 246, 166, 9, 2, '#8e8a80'); r(g, 249, 156, 3, 10, '#b4b0a4'); r(g, 246, 150, 9, 6, '#c4c0b4'); r(g, 248, 152, 5, 3, lit ? '#ffd88a' : '#6a665e'); r(g, 245, 148, 11, 2, '#8e8a80'); meta.lamps.push({ x: 250, y: 153, c: '#ffc870', rad: 12 }); }
    if (e.lv >= 3 && typeof BGX !== 'undefined' && BGX.bamboo) for (const bx of [6, 12, 17]) try { BGX.bamboo(g, Rn, bx, 180, 40 + R(Rn() * 16), e.season === 3 ? '#8aa890' : '#5a9a50'); } catch (err) { }
    return meta;
  };
  const Rest = {
    list() {
      const ids = State.joined().filter(id => State.available(id) && LOOKS[id] && (!G.companions[id].job || G.companions[id].job === 'rest'));
      const used = {}, out = [], N = REST_SPOTS.length;
      for (const id of ids.slice(0, N)) {
        let h = hash(id) % N; while (used[h]) h = (h + 1) % N; used[h] = 1;
        const L = typeof LIFE !== 'undefined' ? LIFE[id] : null;
        out.push({ id, look: LOOKS[id], x: REST_SPOTS[h].x, y: REST_SPOTS[h].y, act: (L && L.act) || 'abacus', phase: (hash(id) % 97) / 9, moving: false, text: (L && L.doing) || '撥著算盤算帳' });
      }
      return out;
    },
  };
  const CLOTH = [['#e8e0d0', 9, 12], ['#6a8ab0', 8, 10], ['#c85a48', 10, 13], ['#e8d49a', 7, 9], ['#8ab08a', 9, 11], ['#f0f0f0', 12, 8]];
  const drawRest = (g, e, dt) => {
    const c = bg('rest', envKey(e), (b) => paintRest(b, e));
    const t = T();
    g.drawImage(c.cv, 0, 0);
    const wind = e.weather === 'sunny' ? 1 : 2;
    if (e.weather !== 'rain' && e.weather !== 'snow') CLOTH.forEach((cl, i) => {   // 晾著的衣服
      const x = 63 + i * 13, sw = Math.sin(t * 1.6 + i * 1.1) * wind;
      for (let k = 0; k < cl[2]; k++) r(g, x + R(sw * k / cl[2]), 61 + k, cl[1], 1, k === 0 ? dk(cl[0], 0.2) : cl[0]);
    });
    if (c.meta.pond && e.season !== 3) {   // 池裡的鯉魚
      const a = t * 0.5, fx = c.meta.pond.x + R(Math.cos(a) * 15), fy = c.meta.pond.y + R(Math.sin(a) * 5);
      r(g, fx, fy, 3, 1, '#f08030'); r(g, fx + (Math.sin(a) > 0 ? -1 : 3), fy, 1, 1, '#f8d0a0');
    }
    const ents = Rest.list();
    ents.sort((a, b) => a.y - b.y);
    rustle(g, 284, 51, 22, SEAS[e.season], e);
    for (const p of ents) Sim.drawEntity(g, p, e.min);
    Amb.step(dt || 0, e, 'rest'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    if (isDusk(e.min)) { const a = Math.min(1, darkA(e.min) / 0.3); for (const L of c.meta.lamps) glow(g, L.x, L.y, L.rad, L.c, 0.1 * a); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.12 * a; r(g, 70, 18, 22, 14, '#ffb860'); r(g, 118, 18, 22, 14, '#ffb860'); r(g, 24, 16, 18, 36, '#ffb860'); g.restore(); }
    return ents.map(p => ({ x: p.x, y: p.y, text: `<b>${State.name(p.id)}</b>　${p.text}` }));
  };

  // ============================================================
  //  三、田地
  // ============================================================
  const CROP = {
    veg: { kind: 'leaf', a: '#4f9a3c', b: '#8fd060' },
    chili: { kind: 'bush', a: '#3f8a3c', b: '#62aa4c', f: '#e04030' },
    mushroom: { kind: 'shroom', a: '#7a5a3a', b: '#b08456', f: '#e8d8b8' },
    tea: { kind: 'bush', a: '#2f6a3a', b: '#3f8448', f: '#b4e878' },
    peach: { kind: 'tree', a: '#4f9a4a', b: '#74b85c', f: '#f49aa8' },
    lingzhi: { kind: 'shroom', a: '#8a2e22', b: '#c24a30', f: '#f0d090' },
    osmanthus: { kind: 'tree', a: '#3f7a40', b: '#5c9a50', f: '#f4d040' },
    firepepper: { kind: 'bush', a: '#4a7a30', b: '#6a9a3c', f: '#ff7a20', glow: true },
    lotus: { kind: 'flower', a: '#5a9aa0', b: '#e8f4ff', f: '#f0d060' },
    huiguang: { kind: 'tree', a: '#5a8a6a', b: '#7ab08a', f: '#ffe890', glow: true },
  };
  const PW = 56, PH = 38;
  const drawPlant = (g, C, st, x, y, i, t) => {   // st：0 剛發芽、1 長到一半、2 熟了
    if (st === 0) { r(g, x, y - 2, 1, 2, '#6aa84a'); r(g, x - 1, y - 3, 1, 1, '#8fd060'); r(g, x + 1, y - 3, 1, 1, '#8fd060'); return; }
    const ripe = st === 2, f = C.glow && ripe && Math.floor(t * 2 + i) % 2 ? lt(C.f, 0.35) : C.f;
    switch (C.kind) {
      case 'leaf':
        if (!ripe) { r(g, x - 2, y - 3, 5, 3, C.a); r(g, x - 1, y - 4, 3, 1, C.b); }
        else { r(g, x - 3, y - 4, 7, 4, C.a); r(g, x - 2, y - 6, 5, 2, C.b); r(g, x - 1, y - 5, 1, 2, lt(C.b, 0.3)); r(g, x + 1, y - 3, 1, 2, lt(C.b, 0.3)); }
        break;
      case 'bush':
        if (!ripe) { r(g, x - 2, y - 5, 5, 5, C.a); r(g, x - 1, y - 6, 3, 1, C.b); }
        else { r(g, x - 3, y - 7, 7, 7, C.a); r(g, x - 2, y - 8, 5, 1, C.b); r(g, x - 2, y - 6, 2, 1, C.b); r(g, x - 2, y - 5, 1, 2, f); r(g, x + 1, y - 4, 1, 2, f); r(g, x, y - 7, 1, 1, f); r(g, x + 2, y - 6, 1, 1, f); }
        break;
      case 'shroom':
        r(g, x - 3, y - 2, 7, 2, '#5a4030'); r(g, x - 3, y - 2, 7, 1, '#7a5a42');
        if (!ripe) { r(g, x - 1, y - 4, 3, 2, C.b); }
        else { r(g, x - 3, y - 5, 4, 2, C.b); r(g, x - 3, y - 6, 3, 1, C.a); r(g, x - 2, y - 3, 1, 1, C.f); r(g, x + 1, y - 5, 3, 2, C.b); r(g, x + 1, y - 6, 2, 1, C.a); r(g, x + 2, y - 3, 1, 1, C.f); }
        break;
      case 'tree': {
        const h = ripe ? 9 : 6, rad = ripe ? 4 : 3;
        r(g, x, y - h, 1, h, '#5a3e28'); disc(g, x, y - h - rad + 1, rad, C.a); disc(g, x - 1, y - h - rad, rad - 2, C.b);
        if (ripe) { r(g, x - 3, y - h - 2, 1, 1, f); r(g, x + 2, y - h - 4, 1, 1, f); r(g, x, y - h - 1, 1, 1, f); r(g, x - 1, y - h - 6, 1, 1, f); }
        break;
      }
      default:
        r(g, x - 2, y - 2, 5, 2, C.a); r(g, x, y - 4, 1, 2, '#4f8a70');
        if (ripe) { r(g, x - 1, y - 7, 3, 3, C.b); r(g, x - 2, y - 6, 5, 1, C.b); r(g, x, y - 6, 1, 1, f); }
    }
    if (ripe && (Math.floor(t * 3) + i * 7) % 13 === 0) { r(g, x + 2, y - 11, 1, 1, '#fffbe0'); r(g, x + 1, y - 10, 3, 1, '#fffbe0'); r(g, x + 2, y - 9, 1, 1, '#fffbe0'); }
  };
  const Farm = {
    st: {},
    plots(n) {
      const cols = n <= 2 ? Math.max(1, n) : Math.ceil(n / 2), rows = n <= 2 ? 1 : 2;
      const tw = cols * PW + (cols - 1) * 10, x0 = 166 - tw / 2, y0 = rows === 1 ? 100 : 80;
      const out = [];
      for (let i = 0; i < n; i++) { const row = rows === 1 ? 0 : Math.floor(i / cols), col = rows === 1 ? i : i % cols; out.push({ x: R(x0 + col * (PW + 10)), y: y0 + row * (PH + 12), row, col }); }
      out.x0 = x0; out.tw = tw; out.cols = cols; out.rows = rows; out.y0 = y0;
      return out;
    },
    stage(p) { const C = p && p.crop && CROPS[p.crop]; if (!C) return -1; const k = p.progress / C.days; return k >= 1 ? 2 : k < 0.34 ? 0 : 1; },
    // 一塊田裡每株作物的位置
    plants(P, crop) {
      const tr = CROP[crop] && CROP[crop].kind === 'tree', out = [];
      if (tr) for (let row = 0; row < 2; row++) for (let c = 0; c < 3; c++) out.push({ x: P.x + 10 + c * 18, y: P.y + 17 + row * 17, row });
      else for (let row = 0; row < 3; row++) for (let c = 0; c < 6; c++) out.push({ x: P.x + 6 + c * 9, y: P.y + 12 + row * 11, row });
      return out;
    },
    spot(P) { return { x: P.x + 10 + Math.floor(Math.random() * 5) * 9 + 1, y: P.y + 13 + Math.floor(Math.random() * 3) * 11 }; },
    actFor(i, e) {
      const st = this.stage(G.farm[i]), wet = e.weather === 'rain' || e.weather === 'snow';
      if (st < 0) return 'f_hoe';
      if (st === 2) return 'f_look';
      const a = st === 0 ? (wet ? 'f_weed' : 'f_water') : U.pick(['f_weed', 'f_hoe', 'f_water']);
      return a === 'f_water' && wet ? 'f_weed' : a;
    },
    pick(s, P, place, taken) {
      const list = [];
      for (let i = 0; i < P.length; i++) { const st = this.stage(G.farm[i]); list.push([i, (i === s.plot ? 0.2 : 1) * (taken[i] ? 0.2 : 1) * (st === 0 || st === 1 ? 3 : 1)]); }
      const i = U.weighted(list), to = P[i], q = this.spot(to);
      const aisle = (p) => p.y + PH + 6;
      if (place || s.plot < 0 || !P[s.plot]) { s.x = q.x; s.y = q.y; s.path = []; }
      else {
        const from = P[s.plot], path = [{ x: s.x, y: aisle(from) }];
        if (from.row !== to.row) {
          const gaps = [P.x0 - 7, P.x0 + P.tw + 7]; for (let c = 0; c < P.cols - 1; c++) gaps.push(P.x0 + c * (PW + 10) + PW + 5);
          const gx = gaps.reduce((b, v) => Math.abs(v - s.x) + Math.abs(v - q.x) < Math.abs(b - s.x) + Math.abs(b - q.x) ? v : b, gaps[0]);
          path.push({ x: gx, y: aisle(from) }, { x: gx, y: aisle(to) });
        }
        path.push({ x: q.x, y: aisle(to) }, { x: q.x, y: q.y });
        s.path = path;
      }
      s.plot = i; s.act = null;
    },
    step(dt, e, P) {
      const ids = State.joined().filter(id => State.available(id) && LOOKS[id] && G.companions[id].job === 'farm');
      for (const id in this.st) if (!ids.includes(id) || this.st[id].n !== P.length) delete this.st[id];
      const f = pace(e), taken = {};
      for (const id in this.st) taken[this.st[id].plot] = 1;
      ids.forEach((id, n) => {
        let s = this.st[id];
        if (!s) { s = this.st[id] = { id, look: LOOKS[id], phase: n * 1.7, phase0: n * 3.1, path: [], wait: 0, plot: -1, n: P.length }; this.pick(s, P, true, taken); taken[s.plot] = 1; }
        if (s.path.length) {
          let budget = 30 * dt * f; s.moving = budget > 0; s.act = null;
          while (budget > 0 && s.path.length) {
            const tg = s.path[0], dx = tg.x - s.x, dy = tg.y - s.y, d = Math.hypot(dx, dy);
            if (d <= budget) { s.x = tg.x; s.y = tg.y; s.path.shift(); budget -= d; } else { s.x += dx / d * budget; s.y += dy / d * budget; budget = 0; }
          }
        } else {
          s.moving = false;
          if (!s.act) { s.act = this.actFor(s.plot, e); s.wait = 4.5 + Math.random() * 4; }
          s.wait -= dt * f;
          if (s.wait <= 0 && P.length > 1) this.pick(s, P, false, taken);
          else if (s.wait <= 0) { s.act = null; const q = this.spot(P[0]); s.path = [{ x: s.x, y: P[0].y + PH + 6 }, { x: q.x, y: P[0].y + PH + 6 }, q]; }
        }
      });
      return ids.map(id => this.st[id]);
    },
  };
  const ACT_TEXT = { f_hoe: '正在翻土', f_water: '正在澆水', f_weed: '正在拔草', f_look: '在看作物長得怎麼樣' };
  const paintFarm = (g, e, P) => {
    const s = SEAS[e.season], Rn = rng(4700 + P.length);
    paintSky(g, e, 54, Rn);
    ridge(g, Rn, 52, 20, s.hill, 70); ridge(g, Rn, 58, 11, s.hill2, 70);
    r(g, 0, 58, 320, 122, s.grass);
    speckle(g, Rn, 0, 60, 320, 120, s.grass2, 260); speckle(g, Rn, 0, 60, 320, 120, dk(s.grass, 0.12), 120);
    if (e.season === 0) speckle(g, Rn, 0, 62, 320, 116, '#f4bccb', 26);
    for (let x = 46; x < 320; x += 34 + R(Rn() * 10)) tree(g, Rn, x, 66, 24 + R(Rn() * 8), s);
    // 竹籬笆（左邊留一個通後院的缺口）
    for (let x = 30; x < 320; x += 7) { r(g, x, 58, 2, 11, '#8a6a42'); r(g, x, 58, 1, 11, '#a88454'); }
    r(g, 30, 61, 290, 1, '#6a4e30'); r(g, 30, 66, 290, 1, '#6a4e30');
    r(g, 0, 58, 2, 11, '#8a6a42'); r(g, 27, 55, 3, 14, '#6a4e30'); r(g, 3, 55, 3, 14, '#6a4e30');
    // 田邊踩出來的土路
    const dirt = mix(s.grass, '#a88a5c', e.season === 3 ? 0.35 : 0.6);
    r(g, 8, 62, 16, 118, dirt); r(g, P.x0 - 12, P.y0 - 8, P.tw + 24, P.rows * (PH + 12) + 6, dirt);
    r(g, 8, P.y0 - 8, P.x0 - 12, 10, dirt);
    speckle(g, Rn, 8, 62, 16, 118, dk(dirt, 0.12), 40); speckle(g, Rn, P.x0 - 12, P.y0 - 8, P.tw + 24, P.rows * (PH + 12) + 6, dk(dirt, 0.1), 120);
    // 田
    const soil = e.weather === 'rain' ? dk(SOIL, 0.18) : SOIL;
    for (const p of P) {
      r(g, p.x - 2, p.y - 2, PW + 4, PH + 4, dk(soil, 0.35)); r(g, p.x - 1, p.y - 1, PW + 2, PH + 2, lt(soil, 0.12)); r(g, p.x, p.y, PW, PH, soil);
      for (let row = 0; row < 3; row++) { r(g, p.x + 1, p.y + 13 + row * 11, PW - 2, 2, dk(soil, 0.18)); r(g, p.x + 1, p.y + 6 + row * 11, PW - 2, 1, lt(soil, 0.1)); }
      speckle(g, Rn, p.x + 1, p.y + 1, PW - 2, PH - 2, dk(soil, 0.25), 14);
      if (e.season === 3) speckle(g, Rn, p.x, p.y, PW, PH, '#ffffff', 16);
    }
    // 水井、稻草人、籮筐
    const wx = 300, wy = 78;
    if (P.x0 + P.tw < 280 || P.y0 > 86) {
      r(g, wx - 8, wy - 6, 17, 8, '#9a968c'); r(g, wx - 8, wy - 6, 17, 2, '#c0bcb0'); r(g, wx - 6, wy - 5, 13, 1, '#2a3a4a'); r(g, wx - 8, wy + 1, 17, 1, '#6e6a62');
      r(g, wx - 8, wy - 20, 2, 15, '#6a4e30'); r(g, wx + 7, wy - 20, 2, 15, '#6a4e30'); r(g, wx - 10, wy - 22, 21, 3, '#8a6238'); r(g, wx, wy - 19, 1, 9, '#c8b080'); r(g, wx - 2, wy - 11, 5, 4, '#7a5230');
    }
    const sx = P.x0 + P.tw + 16 < 312 ? P.x0 + P.tw + 16 : 308, sy = P.y0 + (P.rows === 1 ? 30 : 62);
    r(g, sx, sy - 22, 1, 22, '#6a4e30'); r(g, sx - 6, sy - 15, 13, 1, '#6a4e30'); r(g, sx - 3, sy - 15, 7, 8, '#a86a3a'); r(g, sx - 6, sy - 14, 3, 3, '#a86a3a'); r(g, sx + 4, sy - 14, 3, 3, '#a86a3a');
    r(g, sx - 2, sy - 20, 5, 5, '#e8d49a'); r(g, sx - 4, sy - 22, 9, 2, '#c8a050'); r(g, sx - 2, sy - 24, 5, 2, '#c8a050'); r(g, sx - 1, sy - 18, 1, 1, '#3a2a1a'); r(g, sx + 1, sy - 18, 1, 1, '#3a2a1a');
    r(g, 10, 170, 9, 6, '#b89058'); r(g, 10, 170, 9, 1, '#8a6a3a'); r(g, 12, 168, 5, 2, '#7ab050');
    return {};
  };
  const drawFarm = (g, e, dt) => {
    const P = Farm.plots(G.farm.length), t = T();
    const c = bg('farm', envKey(e) + '|' + P.length, (b) => paintFarm(b, e, P));
    g.drawImage(c.cv, 0, 0);
    const items = [];
    G.farm.forEach((p, i) => {
      if (!P[i]) return;
      const st = Farm.stage(p);
      if (st < 0) return;
      const C = CROP[p.crop] || CROP.veg, pl = Farm.plants(P[i], p.crop), rows = {};
      pl.forEach((q, k) => { (rows[q.y] = rows[q.y] || []).push([q, k]); });
      for (const y in rows) items.push({ y: +y, draw: () => rows[y].forEach(([q, k]) => drawPlant(g, C, st, q.x, q.y, i * 20 + k, t)) });
      // 田邊插的小木牌，畫著種的是什麼
      items.push({ y: P[i].y - 3, draw: () => {
        const ic = typeof iconCanvas === 'function' && CROPS[p.crop] ? iconCanvas(CROPS[p.crop].item) : null;
        r(g, P[i].x + PW - 6, P[i].y - 8, 1, 8, '#6a4e30');
        if (ic) { r(g, P[i].x + PW - 12, P[i].y - 18, 13, 12, '#e8d8b0'); r(g, P[i].x + PW - 12, P[i].y - 18, 13, 1, '#8a6a3a'); r(g, P[i].x + PW - 12, P[i].y - 7, 13, 1, '#8a6a3a'); g.drawImage(ic, P[i].x + PW - 12 + R((13 - ic.width) / 2), P[i].y - 18 + R((12 - ic.height) / 2)); }
      } });
    });
    const men = P.length ? Farm.step(dt, e, P) : [];
    for (const s of men) items.push({ y: s.y + 0.5, draw: () => Sim.drawEntity(g, s, e.min) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    Amb.step(dt, e, 'farm'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    return men.map(s => ({ x: s.x, y: s.y, text: `<b>${State.name(s.id)}</b>　${s.moving ? '正走去另一塊田' : ACT_TEXT[s.act] || '在田裡忙'}` }));
  };

  // 田裡的四個動作（畫法同 v32anim 的 ACT32：座標以腳底為原點）
  const FARM_ACTS = {
    f_hoe: {
      P: 1.4,
      body(k) { const dn = k > 0.45; return { hide: 'LR', lx: dn ? 1 : 0, ly: dn && k < 0.75 ? 1 : 0 }; },
      front(d) {
        const lx = d.p.lx;
        if (d.k < 0.45) {
          const q = d.k / 0.45, hx = 6 - R(q * 2), hy = -14 - R(q * 7);
          d.ln('#8a6238', 1, -8, hx, hy, 'u'); d.u('#9aa0a8', hx - 1, hy - 1, 4, 2); d.arm('L', 1, -8); d.arm('R', 3, -11);
        } else {
          d.ln('#8a6238', 2, -7, 9 - lx, -2, 'u'); d.u('#9aa0a8', 8 - lx, -2, 2, 3); d.arm('L', 2, -7); d.arm('R', 5, -5);
          if (d.k < 0.62) { d.u('#6a4a2e', 11 - lx, -3); d.u('#6a4a2e', 7 - lx, -4); d.u('#8a6a46', 12 - lx, -1); }
        }
      },
    },
    f_water: {
      P: 2.4,
      body(k) { return { hide: 'R', lx: k < 0.3 ? 1 : 0, ly: k < 0.3 ? 1 : 0 }; },
      front(d) {
        const lx = d.p.lx;
        d.f('#7a5230', 7, -5, 5, 5); d.f('#5a3a20', 7, -4, 5, 1); d.f('#5a3a20', 7, -1, 5, 1); d.f('#6ab0d8', 8, -5, 3, 1);
        if (d.k < 0.3) { d.arm('R', 8 - lx, -7); d.u('#c8a868', 8 - lx, -7, 3, 2); }
        else {
          const hy = -7 - R(seg(d.k, 0.3, 0.45) * 3);
          d.arm('R', 9, hy); d.u('#c8a868', 10, hy - 1, 3, 2);
          if (d.k > 0.45 && d.k < 0.92) { for (let i = 0; i < 3; i++) { const w = ((d.t * 2.2) + i / 3) % 1; d.al(0.9 - w * 0.5); d.u('#8ad0f0', 13 + (i % 2), hy + 1 + R(w * (-hy - 2))); } d.al(1); }
        }
      },
    },
    f_weed: {
      P: 1.8,
      body(k) { return { hide: 'LR', lx: 1, ly: k > 0.55 && k < 0.8 ? 1 : 2 }; },
      front(d) {
        const pull = d.k > 0.55, hy = pull ? -5 : -3;
        d.arm('L', 4, hy); d.arm('R', 6, hy);
        if (!pull) { d.f('#5a9a3c', 8, -3, 1, 3); d.f('#7ac050', 9, -2, 1, 2); d.f('#5a9a3c', 7, -2, 1, 2); }
        else { d.u('#5a9a3c', 5, hy - 2, 1, 2); d.u('#7ac050', 6, hy - 3, 1, 3); d.u('#6a4a2e', 5, hy, 2, 1); }
      },
    },
    f_look: {
      P: 4,
      body(k) { return { hide: 'R', hy: k > 0.8 ? 1 : 0 }; },
      front(d) { d.arm('R', 3, -15); d.u(d.sleeve, 2, -16, 3, 1); },
    },
  };

  // ============================================================
  //  切換
  // ============================================================
  const NAMES = [['front', '門前'], ['f1', '一樓'], ['f2', '二樓'], ['rest', '後院'], ['farm', '田地']];
  const View45 = {
    v: 'f1', hit: [], last: 0,
    ok() {
      const ph = typeof Game !== 'undefined' ? Game.phase : '';
      return !!(typeof G !== 'undefined' && G && (ph === 'prep' || ph === 'business'));
    },
    cur() {
      if (!this.ok()) return 'f1';
      if (this.v === 'f2' && !State.has2F()) return 'f1';
      return this.v;
    },
    out() { const v = this.cur(); return v === 'front' || v === 'rest' || v === 'farm'; },
    set(v) { this.v = v; this.hit = []; this.sync(); },
    sync() {
      const wrap = document.getElementById('stage-wrap'); if (!wrap || typeof UI === 'undefined') return;
      let bar = document.getElementById('view45');
      if (!this.ok()) {
        if (this.v !== 'f1') { this.v = 'f1'; Front.reset(); }
        UI.floor2 = false;
        if (bar && bar.style.display !== 'none') bar.style.display = 'none';
        if (wrap.classList.contains('v45out')) wrap.classList.remove('v45out');
        return;
      }
      if (!bar) {
        bar = document.createElement('div'); bar.id = 'view45';
        bar.innerHTML = NAMES.map(([k, n]) => `<button type="button" data-v45="${k}">${n}<i></i></button>`).join('');
        bar.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v45]'); if (b) { ev.stopPropagation(); View45.set(b.dataset.v45); } });
        wrap.appendChild(bar);
      }
      if (bar.style.display === 'none') bar.style.display = '';
      const cur = this.cur(), has2 = State.has2F();
      UI.floor2 = cur === 'f2';
      const ripe = (G.farm || []).filter(p => Farm.stage(p) === 2).length;
      const up = typeof Floor2 !== 'undefined' && has2 ? Floor2.guests() : 0;
      for (const b of bar.children) {
        const k = b.dataset.v45, on = k === cur;
        if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
        if (k === 'f2') { const d = has2 ? '' : 'none'; if (b.style.display !== d) b.style.display = d; }
        const badge = k === 'f2' && up ? String(up) : k === 'farm' && ripe ? '熟' : '';
        if (b.lastChild.textContent !== badge) b.lastChild.textContent = badge;
      }
      const out = this.out();
      if (wrap.classList.contains('v45out') !== out) wrap.classList.toggle('v45out', out);
    },
    draw(g, opts) {
      const v = this.cur(), e = env(opts || {}), now = T();
      const dt = clamp(now - (this.last || now), 0, 0.1); this.last = now;
      g.imageSmoothingEnabled = false;
      this.hit = (v === 'front' ? drawFront : v === 'rest' ? drawRest : drawFarm)(g, e, dt) || [];
    },
    tap(ev) {
      if (!this.out() || !this.hit.length) return;
      const cv = ev.currentTarget, b = cv.getBoundingClientRect();
      const x = (ev.clientX - b.left) / b.width * 320, y = (ev.clientY - b.top) / b.height * 180;
      let best = null, bd = 1e9;
      for (const h of this.hit) { const dx = Math.abs(h.x - x), dy = y - (h.y - 9); if (dx <= 9 && Math.abs(dy) <= 13 && dx + Math.abs(dy) < bd) { bd = dx + Math.abs(dy); best = h; } }
      if (best && UI.toast) UI.toast(best.text);
    },
    Front, Farm, Rest, Amb, arenaBg,
  };
  window.View45 = View45;

  const install = () => {
    if (typeof Sim === 'undefined' || typeof UI === 'undefined' || !Sim.draw) return;
    if (typeof Life32 !== 'undefined' && Life32.ACTS) for (const k in FARM_ACTS) if (!Life32.ACTS[k]) Life32.ACTS[k] = FARM_ACTS[k];
    // 畫面
    const d0 = Sim.draw;
    let warned = false;
    Sim.draw = function (g, opts) {
      if (View45.out()) {
        try { View45.draw(g, opts); return; } catch (err) { if (!warned) { warned = true; console.error(err); } View45.v = 'f1'; }
      }
      return d0.apply(this, arguments);
    };
    UI.syncFloor = function () { View45.sync(); };
    const old = document.getElementById('floorBtn'); if (old) old.remove();
    // 走到門口的客人，進門時用街上那幾個人的樣子
    const sp0 = Sim.spawnParty, ml0 = Sim.makeGuestLook;
    Sim.makeGuestLook = function (TT) { if (this._looks45 && this._looks45.length) return this._looks45.shift(); return ml0.apply(this, arguments); };
    Sim.spawnParty = function (type, size, opts) {
      let rec = null;
      if (Front.pend.length && !(opts && (opts.lodger || opts.from === 'stairs' || opts.state))) {
        const intent = (opts && opts.intent) || 'dine';
        rec = Front.pend.find(p => !p.in && p.type === type && p.size === size && p.intent === intent && !this.arrivals.includes(p.a)) || null;
      }
      if (rec) { rec.in = true; this._looks45 = rec.looks.slice(); }
      try { return sp0.apply(this, arguments); } finally { this._looks45 = null; }
    };
    // 從門口離開的客人，在門前接著走出去
    const rm0 = Sim.remove;
    Sim.remove = function (p) {
      try {
        if (View45.cur() === 'front' && p && p.state === 'leaving' && p.members && p.members.length && p.members[0].x < SCENE.F2 && p.members[0].y > 165) {
          Front.leave.push({ looks: p.members.map(m => m.look), s: 0, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * 10 });
        }
      } catch (err) { }
      return rm0.apply(this, arguments);
    };
    const cv = document.getElementById('scene');
    if (cv) cv.addEventListener('click', (ev) => View45.tap(ev));
  };
  window.addEventListener('load', () => setTimeout(install, 60));
})();
