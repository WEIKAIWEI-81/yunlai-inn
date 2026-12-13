// ============================================================
//  v93：頭目登場再加強
//  ・天狼星獸：夜空暗下來、滿天星星亮起，一大片流星接連砸下來（有的半空燒完），最後最大的一顆正正砸中，天狼在星光裡站起來
//  ・流霞蛟王：一大片粉白的濃霧漫進來，霧裡隱約看得到蛟王的影子和兩點眼光；牠一甩身，一陣風從牠身上往外颳，
//    把霧整片吹散，蛟王現身（戰鬥時繞著牠的仙霧還在）
//  ・霜尾狐后：暴風雪越颳越大，畫面整片發白，雪在牠的位置捲成漩渦，暴風雪裡浮出一個白色的狐影，
//    暴風雪往外一炸，冰晶四濺，狐后現身
//  ・雷閣舊主：烏雲壓得更低，雲裡一直在閃，雷一道接一道劈下來，越劈越密，最後幾道從四面往牠的位置收，
//    一道最粗的雷劈中，雷獸現身，身邊的電弧還劈啪亂竄
//  ・其他頭目（熔岩石魔在 v93lava.js）：原本的登場不變，粒子多一半；現身那一下多一圈衝擊波、一陣光芒、地上一圈塵土，震動稍微大一點
//  ・新的合成音效：流星墜落（x_meteor93）、陣風（x_gust93）、暴風雪（x_blizzard93）
//  （取代 ENTRY87.T 的 skywolf、xiadragon、frostfox、bellsoul；其他的在載入時包一層）
// ============================================================
(function () {
  if (typeof ENTRY87 === 'undefined' || typeof Entry87 === 'undefined' || typeof K87 === 'undefined' || typeof P87 === 'undefined') return;
  const T = ENTRY87.T, K = K87, seg = K.seg, add = (o) => Entry87.add(o);
  const OWN = { lavagolem: 1, skywolf: 1, xiadragon: 1, frostfox: 1, bellsoul: 1, _default: 1, _elite: 1 };

  // ---------- 共用的畫法 ----------
  // 一圈放射狀的光芒
  function rays(g, x, y, n, len, col, a, rot) {
    if (a <= 0.01 || len < 2) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const an = i / n * 6.2832 + (rot || 0), L = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.7 + 1)));
        const gr = g.createLinearGradient(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L);
        gr.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, y);
        g.lineTo(x + Math.cos(an - 0.05) * L, y + Math.sin(an - 0.05) * L);
        g.lineTo(x + Math.cos(an + 0.05) * L, y + Math.sin(an + 0.05) * L);
        g.closePath(); g.fill();
      }
    } finally { g.restore(); }
  }
  // 一團柔軟的霧（中間濃、邊緣淡）
  function fog(g, x, y, r, col, a) {
    if (a <= 0.01 || r < 2) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); gr.addColorStop(0.55, `rgba(${col},${(a * 0.6).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 滿天的雪（固定的一串雪花，用時間算位置，不佔粒子）：wind 往左吹的速度，fall 往下的速度
  function snow(g, t, n, wind, fall, a, seed) {
    if (n < 1 || a <= 0.01) return;
    const rnd = K.sr(seed || 611);
    g.save();
    try {
      g.fillStyle = '#ffffff';
      const sl = Math.min(0.03, 6 / Math.max(1, wind));
      for (let i = 0; i < n; i++) {
        const sx = rnd() * 380, sy = rnd() * 210, sp = 0.6 + rnd() * 0.8, big = rnd() < 0.22, ph = rnd() * 6.28;
        const x = ((sx - t * wind * sp) % 380 + 380) % 380 - 30 + Math.sin(t * 4 + ph) * 3, y = ((sy + t * fall * sp) % 210 + 210) % 210 - 15;
        g.globalAlpha = a * (big ? 1 : 0.75);
        if (wind > 120) { g.strokeStyle = '#ffffff'; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + wind * sp * sl, y - fall * sp * sl); g.stroke(); }
        else g.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, big ? 2 : 1);
      }
    } finally { g.restore(); }
  }
  // 一顆流星：頭在 (x, y)，往 (vx, vy) 的方向飛，尾巴長 len
  function meteor(g, x, y, vx, vy, len, w, a, col) {
    if (a <= 0.01) return;
    const m = Math.hypot(vx, vy) || 1, tx = x - vx / m * len, ty = y - vy / m * len;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha *= a;
      const gr = g.createLinearGradient(tx, ty, x, y);
      gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.7, `rgba(${col},0.55)`); gr.addColorStop(1, 'rgba(255,255,255,0.95)');
      g.strokeStyle = gr; g.lineWidth = w * 2; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
      g.lineWidth = Math.max(1, w * 0.7); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo((tx + x * 2) / 3, (ty + y * 2) / 3); g.lineTo(x, y); g.stroke();
    } finally { g.restore(); }
    P87.glow(g, x, y, w * 4 + 3, col, 0.9 * a);
    g.save(); try { g.globalAlpha *= a; g.fillStyle = '#ffffff'; const s = Math.max(1, Math.round(w)); g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); } finally { g.restore(); }
  }

  // ============================================================
  //  天狼星獸：流星雨
  // ============================================================
  {
    const HIT = 1.55, ROAR = 1.85;
    const MET = (() => {
      const r = K.sr(4242), a = [];
      for (let i = 0; i < 38; i++) {
        const big = r() < 0.28, burn = !big && r() < 0.38;
        a.push({ t0: 0.2 + Math.pow(i / 38, 0.85) * 1.08 + (r() - 0.5) * 0.08, d: big ? 0.3 : 0.22 + r() * 0.12, lx: 132 + r() * 196, ly: r() * 12, dx: 100 + r() * 90, w: big ? 2.6 : 1.1 + r() * 0.8, burn, end: burn ? 0.5 + r() * 0.3 : 1, len: big ? 46 : 22 + r() * 16 });
      }
      return a;
    })();
    const STARS = (() => { const r = K.sr(77), a = []; for (let i = 0; i < 46; i++) a.push([r() * 320, r() * 100, r() * 6.28, r() < 0.2]); return a; })();
    const main = (B) => ({ sx: Math.min(338, B.hx + 140), sy: -30, ex: B.hx, ey: B.ft - 14 });
    const mpos = (m, t, B) => { const gy = B.ft - 4 - m.ly, k = (t - m.t0) / m.d, kk = 0.75 * k + 0.25 * k * k; return { k, x: m.lx + m.dx * (1 - kk), y: -24 + (gy + 24) * kk, gy }; };
    T.skywolf = {
      dur: 2.6, hit: HIT, roar: ROAR, shake: 0.85, flash: '200,220,255', flashA: 0.6,
      snd: [[0, 'x_shimmer'], [0.24, 'x_meteor93'], [0.42, 'x_meteor93'], [0.58, 'x_meteor93'], [0.72, 'x_meteor93'], [0.86, 'x_meteor93'], [0.98, 'x_meteor93'], [1.08, 'x_meteor93'], [1.15, 'x_whistle'], [HIT, 'x_boomdeep'], [HIT + 0.02, 'x_bigthunder'], [ROAR, 'x_shimmer']],
      // 夜空暗下來、星星一顆顆亮起
      scr(g, C, t) {
        const d = seg(t, 0, 0.4) * (1 - seg(t, 1.9, 2.6));
        if (d <= 0.01) return;
        const gr = g.createLinearGradient(0, 0, 0, 130);
        gr.addColorStop(0, `rgba(6,10,34,${(0.75 * d).toFixed(3)})`); gr.addColorStop(1, 'rgba(6,10,34,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 320, 130);
        STARS.forEach(([x, y, ph, big], i) => { const a = d * seg(t, i * 0.008, i * 0.008 + 0.2) * (0.55 + 0.45 * Math.sin(t * 9 + ph)); g.fillStyle = `rgba(230,238,255,${a.toFixed(3)})`; g.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, big ? 2 : 1); });
      },
      front(g, C, t, B) {
        for (const m of MET) {
          if (t < m.t0 || t > m.t0 + m.d * m.end) continue;
          const p = mpos(m, t, B), fade = m.burn ? 1 - seg(p.k, m.end - 0.15, m.end) : 1;
          meteor(g, p.x, p.y, -m.dx, p.gy + 24, m.len, m.w, fade, m.w > 2 ? '190,210,255' : '170,195,255');
        }
        // 最大的那一顆：先在天上越來越亮，再砸下來
        const M = main(B);
        if (t > 0.55 && t < 1.15) P87.star(g, Math.min(310, M.sx - 30), 18, 1.5 + (t - 0.55) * 7 + Math.sin(t * 30) * 0.6, seg(t, 0.55, 0.8));
        if (t >= 1.15 && t < HIT) {
          const k = K.inn(seg(t, 1.15, HIT)), x = M.sx - 30 + (M.ex - M.sx + 30) * k, y = 18 + (M.ey - 18) * k;
          meteor(g, x, y, M.ex - M.sx + 30, M.ey - 18, 90, 5, 1, '200,220,255');
          P87.star(g, x, y, 6, 1);
        }
      },
      move(C, t, B) {
        if (t < HIT) return { show: false };
        const k = seg(t, HIT, HIT + 0.3), sq = Math.sin(k * Math.PI) * 0.16 * (1 - k);
        return { show: true, sx: 1 + sq, sy: 1 - sq, tint: ['#ffffff', 1 - seg(t, HIT, HIT + 0.5)], pose: K.pz(t, ROAR, 0.45) };
      },
      tick(C, t, dt, B) {
        MET.forEach((m, i) => {
          if (!Entry87.once(C, 'm' + i, t, m.t0 + m.d * m.end)) return;
          const p = mpos(m, m.t0 + m.d * m.end, B);
          if (m.burn) { P87.burst(p.x, p.y, 6, ['#ffffff', '#c8d8ff'], 50, 0.35, { s: 1 }); return; }
          P87.burst(p.x, p.gy, m.w > 2 ? 18 : 9, ['#ffffff', '#c8d8ff', '#88a8ff'], m.w > 2 ? 110 : 70, 0.5, { s: 1, up: 30, g: 120 });
          P87.ring(p.x, p.gy, m.w > 2 ? 26 : 14, 'rgba(200,220,255,0.85)', 0.4, 0.3);
          if (m.w > 2) { P87.burst(p.x, p.gy, 6, ['#e8ecff', '#b8c4e8'], 60, 0.5, { s: 2, up: 50, g: 260, add: false }); Entry87.shake(0.18); }
        });
        if (t > 1.15 && t < HIT) { const M = main(B), k = K.inn(seg(t, 1.15, HIT)); P87.n(60, dt, () => add({ k: 'px', x: M.sx - 30 + (M.ex - M.sx + 30) * k + K.rr(-3, 3), y: 18 + (M.ey - 18) * k + K.rr(-3, 3), vx: K.rr(-14, 14), vy: K.rr(-14, 14), life: 0.5, c: K.pick(['#ffffff', '#c8d8ff', '#88a8ff']), s: 1, add: true })); }
        if (t > ROAR && t < 2.5) P87.n(20, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.3, B.h * 0.3), vy: -K.rr(8, 20), life: 0.6, c: '#dde8ff', s: 1, add: true }));
      },
      onHit(C, B) {
        P87.burst(B.hx, B.ft - 10, 70, ['#ffffff', '#c8d8ff', '#88a8ff'], 200, 0.9, { up: 40 });
        P87.ring(B.hx, B.ft - 4, B.w * 1.2, 'rgba(200,220,255,0.95)', 0.7); P87.ring(B.hx, B.ft - 4, B.w * 0.7, 'rgba(255,255,255,0.9)', 0.45);
        add({ k: 'glow', x: B.hx, y: B.ft - 12, s: B.w * 0.7, c: '180,200,255', life: 0.6, add: true });
      },
    };
  }

  // ============================================================
  //  流霞蛟王：迷霧裡現影，一陣風吹散
  // ============================================================
  {
    const GUST = 1.42, HIT = 1.58, ROAR = 1.72;
    const FOG = (() => { const r = K.sr(515), a = []; for (let i = 0; i < 18; i++) a.push({ x: 112 + r() * 230, y: 30 + r() * 158, r: 28 + r() * 26, ph: r() * 6.28, t0: r() * 0.5, sp: 0.7 + r() * 0.6 }); return a; })();
    const fogAt = (f, t, B) => {
      let x = f.x + Math.sin(t * 0.9 + f.ph) * 7, y = f.y + Math.cos(t * 0.7 + f.ph) * 3;
      const k = K.inn(seg(t, GUST, GUST + 0.55));
      if (k > 0) { const sd = x < B.hx ? -1 : 1; x += sd * k * 300 * f.sp; y += (y - B.hy) * k * 0.4; }
      const a = 0.62 * K.ease(seg(t, f.t0, f.t0 + 0.6)) * (1 - seg(t, GUST + 0.05, GUST + 0.55));
      return [x, y, f.r * (1 + 0.3 * k), a];
    };
    const eye = (B) => { const m = B.mouth || [B.hx - 50, B.hy - 20]; return [m[0] + 16, m[1] - 22]; };
    T.xiadragon = {
      dur: 2.5, hit: HIT, roar: ROAR, shake: 0.5, flash: '255,225,240', flashA: 0.4,
      snd: [[0, 'x_cloud'], [0.35, 'x_tide'], [0.8, 'x_hum'], [GUST, 'x_gust93'], [HIT, 'x_splash'], [HIT + 0.04, 'x_shimmer']],
      // 整個畫面罩上一層淡淡的粉白霧氣
      scr(g, C, t) {
        const d = seg(t, 0, 0.8) * (1 - seg(t, GUST, GUST + 0.4));
        if (d <= 0.01) return;
        g.fillStyle = `rgba(240,226,246,${(0.28 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
      },
      move(C, t, B) {
        if (t < 0.5) return { show: false };
        if (t < HIT) return { show: true, a: 0.28 + 0.26 * seg(t, 0.5, 1.3) + 0.06 * Math.sin(t * 5), dy: Math.sin(t * 2.2) * 2, tint: ['#4a3a5c', 0.9] };
        return { show: true, tint: ['#ffe6f2', 0.7 * (1 - seg(t, HIT, HIT + 0.5))], pose: K.pz(t, ROAR) };
      },
      front(g, C, t, B) {
        // 霧裡兩點眼光
        if (t > 0.9 && t < GUST + 0.1) {
          const [ex, ey] = eye(B), a = seg(t, 0.9, 1.1) * (1 - seg(t, GUST, GUST + 0.1)) * (Math.sin(t * 3) > -0.85 ? 1 : 0.1);
          P87.glow(g, ex, ey, 7, '255,120,190', 0.9 * a); P87.glow(g, ex + 6, ey - 1, 6, '255,120,190', 0.8 * a);
          g.save(); try { g.globalAlpha *= a; g.fillStyle = '#fff0f8'; g.fillRect(Math.round(ex), Math.round(ey), 2, 1); g.fillRect(Math.round(ex + 6), Math.round(ey - 1), 2, 1); } finally { g.restore(); }
        }
        // 濃霧
        g.save();
        try { for (const f of FOG) { const [x, y, r, a] = fogAt(f, t, B); fog(g, x, y, r, '246,236,250', a); } }
        finally { g.restore(); }
      },
      tick(C, t, dt, B) {
        // 陣風：從牠身上往兩邊颳的風痕，捲著花瓣
        if (t > GUST && t < GUST + 0.4) {
          P87.n(230, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'streak', x: B.hx + sd * K.rr(0, 30), y: K.rr(24, 178), vx: sd * K.rr(320, 560), vy: K.rr(-20, 20), life: 0.5, c: K.pick(['#ffffff', '#ffe8f4']), s: Math.random() < 0.3 ? 2 : 1, len: 0.1, a: 0.8 }); });
          P87.n(40, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'shard', x: B.hx + K.rr(-20, 20), y: K.rr(40, 170), vx: sd * K.rr(160, 300), vy: K.rr(-40, 20), drag: 0.8, life: 0.9, s: K.rr(1.5, 2.5), c: K.pick(['#ffb8d8', '#ff90c0', '#ffe0ee']), ph: Math.random() * 6, spin: 10 }); });
        }
        if (Entry87.once(C, 'gust', t, GUST)) { Entry87.shake(0.3); P87.ring(B.hx, B.hy, B.w * 1.3, 'rgba(255,240,250,0.85)', 0.5, 0.5, 2); P87.ring(B.hx, B.hy, B.w * 2.2, 'rgba(255,240,250,0.6)', 0.7, 0.45, 3); }
        if (t > 0.4 && t < GUST) P87.n(6, dt, () => add({ k: 'smoke', x: K.rr(120, 330), y: K.rr(40, 180), vx: K.rr(-6, 6), vy: -K.rr(2, 6), life: 1.6, s: K.rr(8, 14), c: '#f4ecfa', a: 0.25 }));
      },
      onHit(C, B) {
        const wy = Math.min(176, B.ft - 26);
        for (let i = 0; i < 50; i++) add({ k: 'px', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: wy, vx: K.rr(-90, 90), vy: -K.rr(60, 170), g: 320, life: 1.0, c: K.pick(['#ffffff', '#c8f0ff', '#78c8f0']), s: 2, a: 0.9 });
        P87.ring(B.hx, B.hy, B.w * 0.9, 'rgba(255,220,240,0.9)', 0.55, 0.5);
      },
    };
  }

  // ============================================================
  //  霜尾狐后：暴風雪
  // ============================================================
  {
    const HIT = 1.6, ROAR = 1.72;
    const storm = (t) => K.ease(seg(t, 0, 0.9)) * (1 - K.out(seg(t, HIT, HIT + 0.35)));
    T.frostfox = {
      dur: 2.6, hit: HIT, roar: ROAR, shake: 0.45, flash: '235,250,255', flashA: 0.75,
      snd: [[0, 'x_blizzard93'], [0.5, 'x_cloud'], [0.95, 'x_cloud'], [1.2, 'x_shimmer'], [HIT, 'x_mirror'], [HIT + 0.02, 'x_boomdeep']],
      // 畫面發白、四周結霜
      scr(g, C, t) {
        const d = storm(t);
        if (d <= 0.01) return;
        g.fillStyle = `rgba(226,240,252,${(0.42 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
        const gr = g.createRadialGradient(160, 90, 60, 160, 90, 190);
        gr.addColorStop(0, 'rgba(220,245,255,0)'); gr.addColorStop(1, `rgba(235,250,255,${(0.7 * d).toFixed(3)})`);
        g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
      },
      back(g, C, t, B) {
        const a = seg(t, 0.6, 1.0) * (1 - seg(t, HIT - 0.1, HIT + 0.1));
        P87.vortex(g, B.hx, B.hy, B.w * (0.75 - 0.3 * seg(t, 0.6, HIT)), t * 9, 'rgba(255,255,255,0.85)', 0.75 * a, 5, 0.5);
      },
      front(g, C, t, B) {
        const d = storm(t);
        snow(g, t, Math.round(300 * d), 300 + 160 * d, 110, 0.9 * d, 611);
        // 一陣陣橫著颳過去的雪幕
        g.save();
        try {
          for (let i = 0; i < 5; i++) {
            const x = ((420 - (t * (260 + i * 40) + i * 90) % 520)) - 50, y = 30 + i * 32;
            g.save(); g.translate(x, y); g.scale(3, 1); fog(g, 0, 0, 22, '255,255,255', 0.38 * d); g.restore();
          }
        } finally { g.restore(); }
        if (t > HIT) snow(g, t, Math.round(70 * (1 - seg(t, HIT + 0.4, 2.6))), 50, 30, 0.8, 612);   // 現身後輕輕飄的雪
      },
      move(C, t, B) {
        if (t < 0.65) return { show: false };
        if (t < HIT) { const s = 0.92 + 0.04 * seg(t, 0.65, HIT); return { show: true, a: 0.15 + 0.4 * seg(t, 0.65, 1.45), sx: s, sy: s, tint: ['#f0faff', 0.92] }; }
        const s = 0.96 + 0.04 * K.out(seg(t, HIT, HIT + 0.3));
        return { show: true, sx: s, sy: s, tint: ['#eaffff', 0.95 * (1 - seg(t, HIT, HIT + 0.55))], pose: K.pz(t, ROAR) };
      },
      tick(C, t, dt, B) {
        if (t > 0.7 && t < HIT) P87.n(70, dt, () => { const an = Math.random() * 6.2832, dd = B.w * K.rr(0.5, 0.95); add({ k: 'px', x: B.hx + Math.cos(an) * dd, y: B.hy + Math.sin(an) * dd * 0.5, life: 0.45, s: K.pick([1, 2]), c: '#ffffff', add: true, fn(p, s) { const dx = B.hx - p.x, dy = B.hy - p.y; p.x += (dx * 3 - dy * 4) * s; p.y += (dy * 3 + dx * 2) * s; } }); });
      },
      onHit(C, B) {
        for (let i = 0; i < 44; i++) { const an = Math.random() * 6.2832, v = K.rr(60, 190); add({ k: 'shard', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.9, s: K.rr(2, 4.5), c: K.pick(['#ffffff', '#c8f0ff', '#88d8ff']), ph: an, add: true }); }
        for (let i = 0; i < 70; i++) { const an = Math.random() * 6.2832, v = K.rr(120, 320); add({ k: 'px', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, drag: 2, life: 0.7, s: K.pick([1, 2]), c: '#ffffff', a: 0.9 }); }
        P87.ring(B.hx, B.hy, B.w * 1.1, 'rgba(230,250,255,0.95)', 0.65, 0.5); P87.ring(B.hx, B.ft - 2, B.w, 'rgba(200,240,255,0.8)', 0.5, 0.3);
      },
    };
  }

  // ============================================================
  //  雷閣舊主：滿天落雷
  // ============================================================
  {
    const HIT = 1.55, ROAR = 1.8;
    const STR = (() => {
      const r = K.sr(919), a = [];
      for (let i = 0; i < 28; i++) a.push({ t0: 0.28 + Math.pow(i / 28, 0.8) * 1.0 + (r() - 0.5) * 0.04, x: 104 + r() * 222, sd: 100 + i * 7, w: r() < 0.3 ? 3 : 2, d: 0.1 + r() * 0.08 });
      return a;
    })();
    const CONV = [[-110, 1.3], [96, 1.34], [-40, 1.38], [40, 1.42]];   // 最後往牠身上收的四道（起點的水平位移、時間）
    const CLOUD = (() => { const r = K.sr(321), a = []; for (let i = 0; i < 11; i++) a.push([r() * 380 - 30, 4 + r() * 22, 26 + r() * 22, 8 + r() * 5]); return a; })();
    const lit = (t) => { let v = 0; for (const s of STR) if (t >= s.t0 && t < s.t0 + 0.1) v = Math.max(v, 1 - (t - s.t0) / 0.1); if (t >= HIT && t < HIT + 0.15) v = 1; return v; };
    T.bellsoul = {
      dur: 2.6, hit: HIT, roar: ROAR, shake: 0.95, flash: '255,255,220', flashA: 0.85,
      snd: [[0, 'x_rumble'], [0.18, 'x_rumble'], ...STR.filter((s, i) => i % 3 === 0).map((s, i) => [s.t0, i % 2 ? 'x_zap' : 'spell_thunder']), [1.3, 'x_zap'], [1.38, 'x_zap'], [HIT, 'x_bigthunder'], [HIT + 0.05, 'x_boomdeep']],
      // 烏雲壓下來，雲裡一直在閃
      scr(g, C, t) {
        const d = seg(t, 0, 0.4) * (1 - seg(t, 1.9, 2.6));
        if (d <= 0.01) return;
        g.fillStyle = `rgba(10,10,26,${(0.38 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
        const gr = g.createLinearGradient(0, 0, 0, 120);
        gr.addColorStop(0, `rgba(14,14,30,${(0.75 * d).toFixed(3)})`); gr.addColorStop(1, 'rgba(14,14,30,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 320, 120);
        const L = lit(t);
        for (const [x0, y, rx, ry] of CLOUD) {
          const x = ((x0 + t * 22) % 380) - 30;
          g.fillStyle = `rgba(30,30,50,${(0.75 * d).toFixed(3)})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fill();
          if (L > 0.05) { g.fillStyle = `rgba(200,210,255,${(0.35 * L * d).toFixed(3)})`; g.beginPath(); g.ellipse(x, y + 2, rx * 0.8, ry * 0.7, 0, 0, 6.2832); g.fill(); }
        }
      },
      back(g, C, t, B) {
        // 雷打過的地方留下一圈焦光
        for (const s of STR) { const a = 1 - seg(t, s.t0, s.t0 + 0.6); if (t >= s.t0 && a > 0) P87.glow(g, s.x, B.ft - 1, 10, '255,240,160', 0.6 * a); }
        if (t > 1.25 && t < HIT + 0.3) P87.glow(g, B.hx, B.hy, 14 + 30 * seg(t, 1.25, HIT), '255,250,200', 0.55 * (1 - seg(t, HIT, HIT + 0.3)));
      },
      front(g, C, t, B) {
        for (const s of STR) if (t >= s.t0 && t < s.t0 + s.d) P87.bolt(g, s.x + 12, 0, s.x, B.ft - 1, s.sd + Math.floor(t * 40), '255,240,150', s.w, 1 - seg(t, s.t0, s.t0 + s.d));
        for (const [ox, t0] of CONV) if (t >= t0 && t < HIT) P87.bolt(g, B.hx + ox, 0, B.hx, B.hy, 500 + ox + Math.floor(t * 30), '200,220,255', 2, 0.6 + 0.4 * Math.sin(t * 60));
        if (t >= HIT && t < HIT + 0.2) { const a = 1 - seg(t, HIT, HIT + 0.2); P87.bolt(g, B.hx + 14, 0, B.hx, B.ft - 2, 900 + Math.floor(t * 30), '255,245,170', 5, a); P87.bolt(g, B.hx - 10, 0, B.hx + 4, B.ft - 2, 960 + Math.floor(t * 30), '200,220,255', 2.5, a); }
        // 現身後身邊亂竄的電弧
        if (t > HIT + 0.1 && t < 2.5) {
          const n = Math.floor(t * 14);
          for (let i = 0; i < 3; i++) { const r = K.sr(n * 3 + i), x0 = B.hx + (r() - 0.5) * B.w * 0.8, y0 = B.hy + (r() - 0.5) * B.h * 0.6; if (r() < 0.6) P87.bolt(g, x0, y0, x0 + (r() - 0.5) * 30, y0 + 10 + r() * 20, n * 7 + i, '200,220,255', 1, 0.8 * (1 - seg(t, 2.1, 2.5))); }
        }
      },
      move(C, t, B) {
        if (t < HIT) return { show: false };
        return { show: true, dx: t < HIT + 0.25 ? Math.round(Math.sin(t * 90) * 1.5) : 0, tint: ['#ffffff', 1 - seg(t, HIT, HIT + 0.5)], pose: K.pz(t, ROAR) };
      },
      tick(C, t, dt, B) {
        STR.forEach((s, i) => {
          if (!Entry87.once(C, 's' + i, t, s.t0)) return;
          if (i % 3 === 0) Entry87.flash(C, '255,255,230', s.w > 2 ? 0.32 : 0.18, 0.14);
          Entry87.shake(s.w > 2 ? 0.28 : 0.14);
          P87.burst(s.x, B.ft - 2, s.w > 2 ? 16 : 9, ['#ffffff', '#fff0a0', '#c8d8ff'], 90, 0.4, { s: 1, up: 30 });
          if (s.w > 2) P87.ring(s.x, B.ft - 1, 18, 'rgba(255,245,180,0.8)', 0.35, 0.3);
        });
        // 地上爬的電
        if (t > 0.5 && t < HIT) P87.n(30, dt, () => add({ k: 'spark', x: K.rr(110, 320), y: B.ft - K.rr(0, 6), life: 0.12, c: K.pick(['#fff8c0', '#c8e0ff']), s: 1, add: true }));
        if (t > HIT && t < 2.4) P87.n(30, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.35, B.h * 0.35), life: 0.15, c: K.pick(['#fff8c0', '#c8e0ff']), s: 2, add: true }));
      },
      onHit(C, B) {
        P87.burst(B.hx, B.ft - 4, 60, ['#ffffff', '#fff0a0', '#a8c8ff'], 190, 0.7, { up: 40 });
        P87.ring(B.hx, B.ft, B.w * 1.2, 'rgba(255,245,180,0.9)', 0.55); P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(200,220,255,0.9)', 0.45, 0.6);
        P87.dirt(B.hx, B.ft, 16, B.w * 0.3, ['#3a3a48', '#5a5a68']);
        add({ k: 'glow', x: B.hx, y: B.hy, s: B.w * 0.7, c: '255,250,210', life: 0.5, add: true });
      },
    };
  }

  // ============================================================
  //  無名劍魄：插進地裡的劍從 10 把變成 24 把（其他照舊）
  // ============================================================
  if (T.swordsoul && !T.swordsoul._v93) {
    const NS = 24;
    const sw = (rnd, B) => { const x0 = B.cx + (rnd() - 0.5) * B.w * 1.9, land = 0.08 + rnd() * 0.06, ang = Math.PI / 2 + (rnd() - 0.5) * 0.55, len = 12 + rnd() * 9, yg = B.ft - 1 - rnd() * 8; return { x0, land, ang, len, yg }; };
    T.swordsoul.snd = [[0.1, 'x_thunk'], [0.24, 'x_thunk'], [0.38, 'x_thunkmany'], [0.56, 'x_thunkmany'], [0.74, 'x_thunkmany'], [0.95, 'x_whistle'], [1.34, 'x_converge']];
    T.swordsoul.front = function (g, C, t, B) {
      const rnd = K.sr(78);
      for (let i = 0; i < NS; i++) {
        const s = sw(rnd, B), land = s.land + i * 0.032;
        if (t < land - 0.16) continue;
        if (t < land) { const k = K.inn(seg(t, land - 0.16, land)); P87.sword(g, s.x0 - Math.cos(s.ang) * (1 - k) * 160, s.yg - Math.sin(s.ang) * (1 - k) * 160, s.len, s.ang, 1); }
        else if (t < 0.95) P87.sword(g, s.x0, s.yg, s.len, s.ang, 1);
        else {
          const k = K.inn(seg(t, 0.95 + i * 0.01, 1.35)), x = s.x0 + (B.hx - s.x0) * k, y = s.yg + (B.hy - s.yg) * k;
          const a2 = Math.atan2(B.hy - s.yg, B.hx - s.x0), ab = s.ang + (a2 - s.ang) * seg(t, 0.95, 1.05);
          P87.sword(g, x, y, s.len, ab, 1 - seg(t, 1.3, 1.4));
        }
      }
    };
    T.swordsoul.tick = function (C, t, dt, B) {
      const rnd = K.sr(78);
      for (let i = 0; i < NS; i++) { const s = sw(rnd, B), land = s.land + i * 0.032; if (Entry87.once(C, 'l' + i, t, land)) { P87.burst(s.x0, s.yg, 5, ['#ffffff', '#c8d8ff'], 50, 0.3, { s: 1 }); if (i % 4 === 3) Entry87.shake(0.1); } }
    };
  }

  // ============================================================
  //  其他頭目：粒子多一半，現身那一下多一圈衝擊波和光芒
  // ============================================================
  const MUL = 1.5, BMUL = 1.4;
  const rgbOf = (s) => (s && /^\d+,\d+,\d+$/.test(s) ? s : '255,235,210');
  for (const id in T) {
    if (OWN[id] || !T[id] || T[id]._v93) continue;
    const S = T[id], tk0 = S.tick, oh0 = S.onHit, fr0 = S.front, col = rgbOf(S.flash);
    S._v93 = true;
    S.shake = Math.min(1, (S.shake != null ? S.shake : 0.45) * 1.25);
    if (tk0) S.tick = function () {
      const n0 = P87.n;
      P87.n = function (rate, dt, fn) { return n0.call(this, rate * MUL, dt, fn); };
      try { return tk0.apply(this, arguments); } finally { P87.n = n0; }
    };
    S.onHit = function (C, B) {
      const b0 = P87.burst;
      P87.burst = function () { const a = Array.prototype.slice.call(arguments); a[2] = Math.round((a[2] || 0) * BMUL); return b0.apply(this, a); };
      let out;
      try { if (oh0) out = oh0.apply(this, arguments); } finally { P87.burst = b0; }
      try {
        P87.ring(B.hx, B.hy, B.w * 1.25, `rgba(${col},0.85)`, 0.6, 0.55, 2);
        P87.ring(B.hx, B.ft - 1, B.w * 1.1, `rgba(${col},0.7)`, 0.55, 0.28);
        for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) add({ k: 'smoke', x: B.hx + sd * K.rr(4, 14), y: B.ft - 3, vx: sd * K.rr(50, 120), vy: -K.rr(0, 16), drag: 2.4, life: K.rr(0.45, 0.8), s: K.rr(3, 5), c: '#c8beb4', a: 0.4 });
        add({ k: 'glow', x: B.hx, y: B.hy, s: B.w * 0.6, c: col, life: 0.4, add: true });
      } catch (e) { }
      return out;
    };
    S.front = function (g, C, t, B) {
      const out = fr0 ? fr0.apply(this, arguments) : undefined;
      const h = S.hit, k = seg(t, h, h + 0.45);
      if (t >= h && k < 1) rays(g, B.hx, B.hy, 14, 50 + 110 * K.out(k), col, 0.45 * (1 - k), t * 0.8);
      return out;
    };
  }
})();

// ---------- 聲音：流星、陣風、暴風雪 ----------
(function () {
  if (typeof Sfx === 'undefined' || !Sfx.lib || typeof Synth === 'undefined') return;
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, thump = Sfx.thump, whoosh = Sfx.whoosh;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 流星墜落：往下滑的尖嘯，最後一聲悶響
  L.x_meteor93 = (t, d) => {
    const f = rnd(0.85, 1.15);
    tone(d, t, 0.32, { type: 'hollow', f0: 2600 * f, f1: 700 * f, v: 0.05, wet: 0.35, jit: [0.01, 0.8] });
    whoosh(d, t, 0.3, 4200 * f, 900, 0.14, 1.4);
    thump(d, t + 0.28, 96, 36, 0.3, 0.32);
    nz(d, t + 0.28, 0.25, { type: 'highpass', f0: 2600, v: 0.08, a: 0.004, kind: 'crackle' });
  };
  // 陣風：一陣往外颳的大風
  L.x_gust93 = (t, d) => {
    whoosh(d, t, 0.7, 260, 2400, 0.34, 0.9);
    nz(d, t, 0.8, { type: 'lowpass', f0: 220, f1: 900, sw: 0.3, v: 0.24, a: 0.12, kind: 'brown', wet: 0.25 });
    nz(d, t + 0.05, 0.6, { type: 'highpass', f0: 3000, f1: 6000, v: 0.08, a: 0.15, kind: 'white' });
  };
  // 暴風雪：越來越大的呼嘯風聲
  L.x_blizzard93 = (t, d) => {
    nz(d, t, 1.8, { f0: 520, f1: 1400, q: 3.2, v: 0.16, a: 0.7, sw: 1.2, kind: 'pink', jit: [260, 0.9], wet: 0.4 });
    nz(d, t + 0.1, 1.7, { f0: 900, f1: 2300, q: 4.5, v: 0.1, a: 0.8, sw: 1.0, kind: 'pink', jit: [420, 1.2], wet: 0.4 });
    nz(d, t, 1.8, { type: 'lowpass', f0: 200, f1: 520, v: 0.18, a: 0.6, kind: 'brown' });
    nz(d, t + 0.2, 1.5, { type: 'highpass', f0: 4200, v: 0.07, a: 0.6, kind: 'white' });
  };
  Object.assign(Sfx.GAP, { x_gust93: 300, x_blizzard93: 600 });
})();
