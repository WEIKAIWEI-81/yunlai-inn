// ============================================================
//  v93：熔岩石魔的登場改成「從岩漿裡成形」，身體往上移一點
//  ・原本的登場是身體從岸邊的地面升上來，跟牠泡在岩漿河裡的戰鬥樣子對不上。現在分三段：
//    一、岩漿河鼓起一個包，炸開，岩漿往四面八方散射噴出
//    二、一團團岩漿從河面飛起來，在牠身體的位置凝成石塊，一塊一塊從下往上疊出整個身形（剛凝好的石塊發白發燙，慢慢冷成石頭色）
//    三、身體成形後全身燒紅，從肩上、背上和身上的裂縫一起冒出岩漿，然後一拳砸進岩漿裡
//    整段身體都畫在戰鬥時的位置上，播完正好就是牠泡在岩漿裡的戰鬥姿勢
//  ・兩種新的合成音效：岩漿噴發（x_lavaerupt93、成形後全身冒岩漿用 x_lavagush93）、石塊凝結（x_rockform93 底音＋x_rockclack93 一塊一塊的喀聲）
//  ・戰鬥時整隻往上移 6 格，岩漿面還是落在背景的岩漿河裡；血條跟著往上 6 格，跟頭的距離和原本一樣
//  ・登場的畫法：取代 ENTRY87.T.lavagolem；包 Entry87.paint，讓頭目腳本可以在本體上面再畫一層（after93，畫石塊的熱度）
// ============================================================

// ---------- 身體往上移 ----------
(function () {
  if (typeof BOSS57 === 'undefined' || !BOSS57.T || !BOSS57.T.lavagolem) return;
  const T = BOSS57.T.lavagolem, UP = 6;
  if (T._up93) return;
  T._up93 = UP;
  T.foot = (T.foot != null ? T.foot : 166) - UP;
  if (T.hit) T.hit = [T.hit[0], T.hit[1] - UP, T.hit[2]];
  if (T.mouth) T.mouth = [T.mouth[0], T.mouth[1] - UP];
  if (T.top != null) T.top -= UP;   // 血條畫在頭頂上面，跟著身體一起上移
  BOSS57._c = {};
  if (BOSS57.LIFT62 && !BOSS57.LIFT62.lavagolem) BOSS57.LIFT62.lavagolem = { up: UP, v93: true };   // 只是記一筆，v62 的程式已經跑過了
})();

// ---------- 頭目腳本可以在本體上面再畫一層 ----------
(function () {
  if (typeof Entry87 === 'undefined' || !Entry87.paint || Entry87.paint._v93) return;
  const p0 = Entry87.paint;
  Entry87.paint = function (g, di0, a, C, tg) {
    const T = C && C.T;
    if (T && T.pre93) { try { T.pre93(C, a); } catch (e) { } }
    const out = p0.apply(this, arguments);
    if (T && T.after93 && C.S && C.S.show) {
      const raw0 = Entry87.raw;
      Entry87.raw = true;
      g.save();
      try { T.after93(g, di0, a, C, tg); } catch (e) { }
      finally { g.restore(); Entry87.raw = raw0; }
    }
    return out;
  };
  Entry87.paint._v93 = true;
})();

// ---------- 熔岩石魔的登場 ----------
(function () {
  if (typeof ENTRY87 === 'undefined' || typeof Entry87 === 'undefined' || typeof K87 === 'undefined' || typeof P87 === 'undefined') return;
  const K = K87, seg = K.seg, add = (o) => Entry87.add(o);
  // 時間（登場開始後幾秒）
  const DOME = 0.05, BURST = 0.55, SPRAY = 1.05;           // 岩漿鼓起、炸開、散射結束
  const F0 = 0.95, SPAN = 0.62, JIT = 0.26, RISE = 0.16, COOL = 0.42, BLOB = 0.2;   // 石塊：第一塊開始、由下到上的時間、亂差、升起、冷卻、岩漿團飛過去
  const BUILD = 1.86, HIT = 2.05, ROAR = 2.12, DUR = 2.8;    // 全身燒紅、冒岩漿（現身）、吼叫、結束
  const N = 16;                                             // 石塊的格數（貼圖切成 N×N）
  const SURF = 20.6;                                        // lava57 的岩漿面（設計座標，24 格為準）
  const HOT = ['#8a1a04', '#ff6a10', '#ffe890'];

  // 設計座標 → 畫面座標
  const D = (B, u, v) => [B.cx - B.w / 2 + u * B.w / 24, B.ft - B.w + v * B.w / 24];
  const lavaY = (B) => D(B, 0, SURF)[1];

  // 每張貼圖：哪些格子有東西、身上的點（冒岩漿用）
  const INF = new WeakMap();
  function info(img) {
    let o = INF.get(img);
    if (o) return o;
    const iw = img.width, ih = img.height;
    o = { iw, ih, on: new Uint8Array(N * N), list: [], pts: [], j0: N, j1: 0 };
    let d = null;
    try { d = img.getContext ? img.getContext('2d').getImageData(0, 0, iw, ih).data : null; } catch (e) { d = null; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x0 = Math.round(i * iw / N), x1 = Math.round((i + 1) * iw / N), y0 = Math.round(j * ih / N), y1 = Math.round((j + 1) * ih / N);
      let n = 0;
      if (d) { for (let y = y0; y < y1 && n < 4; y++) for (let x = x0; x < x1; x++) if (d[(y * iw + x) * 4 + 3] > 40) n++; }
      else n = 4;
      if (n >= 3) { const k = j * N + i; o.on[k] = 1; o.list.push(k); o.j0 = Math.min(o.j0, j); o.j1 = Math.max(o.j1, j); }
    }
    if (d) for (let y = 0; y < ih; y += 3) for (let x = 0; x < iw; x += 3) if (d[(y * iw + x) * 4 + 3] > 160) o.pts.push([x, y]);
    INF.set(img, o);
    return o;
  }
  // 每一格什麼時候開始凝結：由下（岩漿面）往上，加一點亂差；第一次畫的時候算好，之後不再變
  function times(C, inf) {
    if (C.ti93) return C.ti93;
    const rnd = K.sr(93), ti = new Float32Array(N * N), sd = new Float32Array(N * N), span = Math.max(1, inf.j1 - inf.j0);
    for (let k = 0; k < N * N; k++) {
      const j = (k / N) | 0, u = K.cl((inf.j1 - j) / span);
      ti[k] = F0 + u * SPAN + (rnd() - 0.5) * JIT;
      sd[k] = rnd() < 0.5 ? -1 : 1;
    }
    C.sd93 = sd; C.sp93 = new Uint8Array(N * N); C.ld93 = new Uint8Array(N * N);
    return (C.ti93 = ti);
  }
  const HIDE = { a: 0 };
  function tileAt(C, k, t) {
    const t0 = C.ti93[k];
    if (t < t0) return HIDE;
    const q = (t - t0) / RISE;
    if (q >= 1) return null;
    const e = K.out(q);
    return { a: 0.3 + 0.7 * e, dy: (1 - e) * 10, dx: (1 - e) * C.sd93[k] * 3 };
  }
  function tileHeat(C, k, t) {
    const t0 = C.ti93[k];
    if (t < t0) return 0;
    const u = (t - t0 - RISE) / COOL;
    return u <= 0 ? 1 : Math.max(0, 1 - u);
  }
  function bodyHeat(t) {
    if (t < BUILD) return 0;
    if (t < HIT) return 0.8 * K.ease(seg(t, BUILD, HIT)) * (0.8 + 0.2 * Math.sin(t * 46));
    if (t < HIT + 0.1) return 1;
    return 1 - K.out(seg(t, HIT + 0.08, HIT + 0.7));
  }
  // 畫面上某一格的中心
  function tileXY(C, k) {
    const r = C.rc93, inf = C.inf93, i = k % N, j = (k / N) | 0;
    return [r[0] + (i + 0.5) * r[2] / N, r[1] + (j + 0.5) * r[3] / N];
  }
  // 鼓起來的岩漿包
  function dome(g, x, y, rx, h, a) {
    if (rx < 1 || h < 0.5 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      const gr = g.createLinearGradient(0, y - h, 0, y);
      gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.45, '#ff9a28'); gr.addColorStop(1, '#c03008');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - rx, y + 1); g.bezierCurveTo(x - rx * 0.5, y - h * 1.3, x + rx * 0.5, y - h * 1.3, x + rx, y + 1); g.closePath(); g.fill();
      g.fillStyle = 'rgba(60,14,6,0.55)';   // 表面一點冷掉的硬殼
      for (const [f, v] of [[-0.4, 0.35], [0.15, 0.7], [0.45, 0.3]]) g.fillRect(Math.round(x + f * rx), Math.round(y - h * v), 3, 1);
    } finally { g.restore(); }
  }
  // 往外散射的岩漿團
  function spray(x, y, n, sp, B, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const an = -Math.PI / 2 + K.rr(-1.4, 1.4), v = sp * K.rr(0.4, 1);
      add({ k: 'fire', x: x + K.rr(-4, 4), y: y - 1, vx: Math.cos(an) * v * 1.25, vy: Math.sin(an) * v, g: 300, life: K.rr(0.7, 1.15), s: K.rr(1.4, 2.6), c: K.pick(['#ffb040', '#ff8a20']), c2: '#a02010', floor: lavaY(B) + K.rr(-1, 16), add: true, hold: 0.75 });
    }
    for (let i = 0; i < (o.streak || 0); i++) {
      const an = -Math.PI / 2 + K.rr(-1.3, 1.3), v = K.rr(180, 300);
      add({ k: 'streak', x, y: y - 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: 0.28, c: K.pick(['#ffe080', '#ffb040']), s: 1, len: 0.05, add: true });
    }
  }
  const CLACK = [1.02, 1.14, 1.25, 1.35, 1.44, 1.52, 1.6, 1.67, 1.74, 1.82];

  ENTRY87.T.lavagolem = {
    dur: DUR, hit: HIT, roar: ROAR, shake: 0.65, flash: '255,170,80', flashA: 0.32,
    snd: [[0, 'x_rumble'], [BURST, 'x_lavaerupt93'], [F0, 'x_rockform93'], ...CLACK.map((t) => [t, 'x_rockclack93']), [HIT, 'x_lavagush93'], [HIT, 'x_boomdeep'], [ROAR, 'x_slam']],
    // 每次畫本體之前：記下這一張貼圖的格子和畫在哪裡
    pre93(C, a) {
      const inf = info(a[0]);
      if (!C.inf93) { C.inf93 = inf; times(C, inf); }
      C.rc93 = [a[5], a[6], a[7], a[8]];
    },
    move(C, t, B) {
      if (t < F0 - 0.01 || !C.ti93) return { show: false };
      const S = { show: true, pose: K.pz(t, ROAR) };
      if (t < BUILD) {
        const ly = lavaY(B);
        S.clip = (g) => g.rect(-80, -80, 480, ly + 4 + 80);   // 還在往上冒的石塊從岩漿面底下出來
        S.tiles = { cols: N, rows: N, f: (k) => (C.inf93 && C.inf93.on[k] ? tileAt(C, k, t) : HIDE) };
      } else if (t < HIT) S.dx = Math.round(Math.sin(t * 55));   // 燒紅的時候整隻在抖
      return S;
    },
    // 在本體上面畫熱度：剛凝好的石塊發白，慢慢冷成橘、暗紅、石頭色；成形後全身一起燒紅
    after93(g, di0, a, C, tg) {
      const S = C.S || {}, t = C.te, inf0 = C.inf93;
      if (!inf0 || !C.ti93 || t >= DUR) return;
      let img = a[0];
      if (S.pose) { const p = Entry87.poseImg(C, tg.size, S.pose); if (p) img = p; }
      const inf = info(img), bh = bodyHeat(t);
      if (bh <= 0.01 && t > BUILD) return;
      const dx = a[5], dy = a[6], dw = a[7], dh = a[8], iw = img.width, ih = img.height;
      if (S.clip) { g.beginPath(); S.clip(g, C.B); g.clip(); }
      g.translate(S.dx || 0, S.dy || 0);
      const A0 = g.globalAlpha, sil = HOT.map((c) => Entry87.silhouette(img, c));
      for (const k of inf.list) {
        const h = Math.max(t < BUILD ? tileHeat(C, k, t) : 0, bh);
        if (h < 0.02) continue;
        const st = t < BUILD ? tileAt(C, k, t) : null;
        if (st && st.a === 0) continue;
        const ta = st ? st.a : 1, ox = st ? st.dx : 0, oy = st ? st.dy : 0;
        const i = k % N, j = (k / N) | 0;
        const sx0 = Math.round(i * iw / N), sx1 = Math.round((i + 1) * iw / N), sy0 = Math.round(j * ih / N), sy1 = Math.round((j + 1) * ih / N);
        const X = dx + sx0 * dw / iw + ox, Y = dy + sy0 * dh / ih + oy, W = (sx1 - sx0) * dw / iw, H = (sy1 - sy0) * dh / ih;
        // 先蓋一層暗紅，再用「疊亮」加上橘色和淡金色，石頭的紋路還看得到
        const al = [K.cl(h * 2) * 0.5, K.cl(h * 1.4) * 0.8, K.cl((h - 0.6) * 2.5) * 0.6];
        for (let L = 0; L < 3; L++) if (al[L] > 0.01) { g.globalCompositeOperation = L ? 'lighter' : 'source-over'; g.globalAlpha = A0 * ta * al[L]; di0.call(g, sil[L], sx0, sy0, sx1 - sx0, sy1 - sy0, X, Y, W, H); }
      }
      g.globalAlpha = A0; g.globalCompositeOperation = 'source-over';
    },
    back(g, C, t, B) {
      const ly = lavaY(B), x = B.hx, f = 1 - seg(t, DUR - 0.5, DUR);
      // 牠身下那一片岩漿越來越亮
      P87.glow(g, x, ly, B.w * 0.75, '255,120,30', 0.5 * K.ease(seg(t, 0, 0.5)) * f * (0.85 + 0.15 * Math.sin(t * 18)));
      P87.pool(g, x, ly + 1, B.w * 0.5 * K.out(seg(t, 0, 0.6)), 7, '#fff2a0', '#ff5a10', 0.9 * f);
      // 鼓起一個岩漿包，到 BURST 炸開
      const up = K.out(seg(t, DOME, BURST)), down = 1 - seg(t, BURST, BURST + 0.1);
      dome(g, x, ly, B.w * 0.34 * up, (22 + Math.sin(t * 30) * 1.5) * up * down, down);
    },
    front(g, C, t, B) {
      // 現身：肩上、背上噴出四道岩漿柱
      if (t < HIT || t > HIT + 0.7) return;
      const jets = [[15.0, 4.2, 30], [17.8, 3.8, 36], [8.0, 7.8, 24], [20.4, 6.6, 28]];
      jets.forEach(([u, v, h0], n) => {
        const [x, y] = D(B, u, v), k = K.out(seg(t, HIT + n * 0.03, HIT + n * 0.03 + 0.12)), dn = seg(t, HIT + 0.3, HIT + 0.7);
        const top = y - h0 * k * (1 - dn * 0.9);
        P87.geyser(g, x, y + 2, top, 4 + Math.sin(t * 30 + n) * 0.8, 1 - dn);
      });
    },
    tick(C, t, dt, B) {
      const ly = lavaY(B), x = B.hx;
      // 一、岩漿包冒泡；炸開往外散射，後面兩小波
      if (t > DOME && t < BURST) P87.n(10, dt, () => add({ k: 'px', x: x + K.rr(-B.w * 0.25, B.w * 0.25), y: ly - K.rr(2, 12), vy: -K.rr(10, 30), g: 60, life: 0.4, c: K.pick(['#ffe070', '#ff8020']), s: 2, add: true }));
      if (Entry87.once(C, 'burst', t, BURST)) {
        spray(x, ly, 70, 230, B, { streak: 16 });
        P87.ring(x, ly, B.w * 0.9, 'rgba(255,170,80,0.9)', 0.6, 0.25);
        for (let i = 0; i < 10; i++) add({ k: 'smoke', x: x + K.rr(-20, 20), y: ly - 4, vx: K.rr(-14, 14), vy: -K.rr(12, 30), life: K.rr(0.9, 1.4), s: K.rr(4, 7), c: '#3a2420', a: 0.4, back: true });
        Entry87.shake(0.4);
        Entry87.flash(C, '255,150,60', 0.25, 0.3);
      }
      if (Entry87.once(C, 'b2', t, BURST + 0.13)) { spray(x - B.w * 0.22, ly, 26, 170, B, { streak: 5 }); P87.ring(x - B.w * 0.22, ly, B.w * 0.4, 'rgba(255,170,80,0.8)', 0.45, 0.25); Entry87.shake(0.2); }
      if (Entry87.once(C, 'b3', t, BURST + 0.29)) { spray(x + B.w * 0.16, ly, 26, 170, B, { streak: 5 }); P87.ring(x + B.w * 0.16, ly, B.w * 0.4, 'rgba(255,170,80,0.8)', 0.45, 0.25); Entry87.shake(0.2); }
      if (t > BURST && t < SPRAY) { Entry87.shake(0.1); P87.n(55, dt, () => spray(x + K.rr(-B.w * 0.2, B.w * 0.2), ly, 1, 160, B)); }
      // 二、岩漿團從河面飛到身上，凝成石塊；石塊凝好時滴下一點岩漿、冒一縷煙
      const inf = C.inf93, ti = C.ti93;
      if (inf && ti && C.rc93 && t < BUILD + 0.05) {
        for (const k of inf.list) {
          if (!C.sp93[k] && t >= ti[k] - BLOB) {
            C.sp93[k] = 1;
            const [tx, ty] = tileXY(C, k), x0 = tx + K.rr(-12, 12), y0 = ly - 1, gr = 240;
            if (ty < ly - 2) add({ k: 'fire', x: x0, y: y0, vx: (tx - x0) / BLOB, vy: (ty - y0 - 0.5 * gr * BLOB * BLOB) / BLOB, g: gr, life: BLOB, s: 2.2, c: '#ffb040', c2: '#ff6010', add: true });
          }
          if (!C.ld93[k] && t >= ti[k] + RISE) {
            C.ld93[k] = 1;
            const [tx, ty] = tileXY(C, k);
            if (Math.random() < 0.5) add({ k: 'px', x: tx + K.rr(-3, 3), y: ty + 3, vy: K.rr(8, 20), g: 90, life: 0.5, c: K.pick(['#ffb040', '#ff6010']), s: 1, add: true, floor: ly });
            if (Math.random() < 0.35) add({ k: 'smoke', x: tx, y: ty, vx: K.rr(-4, 4), vy: -K.rr(8, 16), life: 0.6, s: K.rr(2, 3), c: '#8a7a70', a: 0.25 });
          }
        }
      }
      // 三、全身燒紅時身上冒火星；現身後岩漿順著身體往下流
      if (inf && C.rc93 && inf.pts.length) {
        const r = C.rc93, pt = () => { const p = inf.pts[(Math.random() * inf.pts.length) | 0]; return [r[0] + p[0] * r[2] / inf.iw, r[1] + p[1] * r[3] / inf.ih]; };
        if (t > BUILD && t < HIT) P87.n(30, dt, () => { const [px, py] = pt(); add({ k: 'px', x: px, y: py, vy: -K.rr(10, 30), life: 0.35, c: '#ffe080', s: 1, add: true }); });
        if (t > HIT && t < DUR) P87.n(45 * (1 - seg(t, HIT, DUR)), dt, () => { const [px, py] = pt(); if (py < ly - 2) add({ k: 'px', x: px, y: py, vy: K.rr(10, 26), g: 50, life: 0.7, c: K.pick(['#ffb040', '#ff7020', '#ffe080']), s: K.pick([1, 2]), add: true, floor: ly, hold: 0.6 }); });
        // 吼叫時一拳砸進岩漿，濺起來
        if (Entry87.once(C, 'fist', t, ROAR + 0.05)) { const [fx] = D(B, -1.8, SURF); spray(fx, ly, 22, 150, B, { streak: 4 }); P87.ring(fx, ly, B.w * 0.35, 'rgba(255,170,80,0.85)', 0.45, 0.25); }
      }
    },
    // 現身那一下：身上各處同時往外噴岩漿
    onHit(C, B) {
      const inf = C.inf93, r = C.rc93, ly = lavaY(B);
      if (inf && r && inf.pts.length) {
        for (let i = 0; i < 56; i++) {
          const p = inf.pts[(Math.random() * inf.pts.length) | 0], px = r[0] + p[0] * r[2] / inf.iw, py = r[1] + p[1] * r[3] / inf.ih;
          let ux = px - B.hx, uy = py - B.hy; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m;
          const v = K.rr(50, 150);
          add({ k: 'fire', x: px, y: py, vx: ux * v, vy: uy * v * 0.7 - K.rr(50, 120), g: 280, life: K.rr(0.7, 1.1), s: K.rr(1.4, 2.6), c: K.pick(['#ffb040', '#ff8a20']), c2: '#a02010', floor: ly + K.rr(0, 12), add: true, hold: 0.75 });
        }
      }
      P87.burst(B.hx, B.hy, 30, ['#fff0a0', '#ffb040', '#ff6010'], 140, 0.7, { up: 30, g: 120 });
      P87.ring(B.hx, ly, B.w * 1.0, 'rgba(255,170,80,0.9)', 0.6, 0.25);
    },
  };
})();

// ---------- 聲音：岩漿噴發、石塊凝結 ----------
(function () {
  if (typeof Sfx === 'undefined' || !Sfx.lib || typeof Synth === 'undefined') return;
  const L = Sfx.lib, nz = Sfx.nz, modal = Sfx.modal, thump = Sfx.thump, bubble = Sfx.bubble;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 岩漿噴發：地底一聲悶爆、往上衝的轟聲、岩漿甩出去的嘩聲，咕嘟冒泡，最後一團團落回來啪嗒、滋滋
  L.x_lavaerupt93 = (t, d) => {
    thump(d, t, 66, 22, 1.0, 0.7);
    nz(d, t, 1.25, { type: 'lowpass', f0: 240, f1: 1300, sw: 0.18, v: 0.42, a: 0.012, kind: 'brown', drive: 'soft', wet: 0.3 });
    nz(d, t + 0.02, 1.1, { f0: 520, f1: 1900, q: 0.7, v: 0.26, a: 0.05, sw: 0.4, kind: 'pink', jit: [220, 0.5] });
    nz(d, t + 0.05, 0.9, { type: 'highpass', f0: 2400, v: 0.2, a: 0.03, kind: 'crackle' });
    for (let i = 0; i < 10; i++) bubble(d, t + 0.05 + i * 0.07 + rnd(0, 0.04), rnd(60, 150), 0.2, 0.25);
    for (let i = 0; i < 9; i++) { const tt = t + 0.35 + i * 0.09 + rnd(0, 0.05); thump(d, tt, rnd(130, 210), rnd(50, 80), 0.09, 0.14); nz(d, tt, 0.12, { type: 'highpass', f0: 3000, v: 0.07, a: 0.003, kind: 'crackle' }); }
  };
  // 成形後全身冒岩漿：比較短、比較衝
  L.x_lavagush93 = (t, d) => {
    thump(d, t, 80, 26, 0.7, 0.6);
    nz(d, t, 0.9, { f0: 380, f1: 1600, q: 0.75, v: 0.34, a: 0.03, sw: 0.25, kind: 'brown', jit: [160, 0.5], wet: 0.25 });
    nz(d, t + 0.03, 0.8, { type: 'highpass', f0: 2200, v: 0.22, a: 0.02, kind: 'crackle' });
    for (let i = 0; i < 6; i++) bubble(d, t + 0.04 + i * 0.06, rnd(70, 140), 0.18, 0.25);
    for (let i = 0; i < 6; i++) { const tt = t + 0.3 + i * 0.08 + rnd(0, 0.04); thump(d, tt, rnd(140, 220), rnd(55, 85), 0.08, 0.12); }
  };
  // 石塊凝結的底音：石頭擠在一起的低沉摩擦、碎石沙沙、岩漿冷卻的嘶聲，最後一塊卡上去的一聲悶響
  L.x_rockform93 = (t, d) => {
    nz(d, t, 1.05, { type: 'lowpass', f0: 180, f1: 420, v: 0.2, a: 0.25, kind: 'brown', jit: [90, 0.6] });
    nz(d, t, 1.1, { type: 'bandpass', f0: 900, f1: 1400, q: 1.6, v: 0.09, a: 0.3, kind: 'grain', rate: 0.7 });
    nz(d, t + 0.1, 1.0, { type: 'highpass', f0: 3200, f1: 5200, v: 0.1, a: 0.35, kind: 'white' });
    thump(d, t + 0.92, 96, 34, 0.35, 0.5);
    modal(d, t + 0.92, [[340, 6, 1], [880, 8, 0.6], [1900, 10, 0.3]], 0.4, 0.15, 0.005, 'pink');
  };
  // 一塊石頭凝好、卡上去的喀聲（每一聲高低不太一樣）
  L.x_rockclack93 = (t, d) => {
    const f = rnd(0.85, 1.2);
    modal(d, t, [[620 * f, 7, 1], [1480 * f, 9, 0.6], [2650 * f, 11, 0.35]], 0.32, 0.12, 0.004, 'pink');
    thump(d, t, 150 * f, 60, 0.08, 0.2);
    nz(d, t + 0.01, 0.2, { type: 'highpass', f0: 3800, v: 0.05, a: 0.004, kind: 'crackle' });
  };
  Object.assign(Sfx.GAP, { x_lavaerupt93: 300, x_lavagush93: 300, x_rockform93: 300 });
})();
