// ============================================================
//  v55：日常動作庫（主畫面群像用）
//  每個動作的寫法和 v32anim.js 的招牌動作一樣：P 一輪幾秒、body(k) 回傳姿勢、
//  back / front 畫在人後面 / 前面、top 畫在最上層。座標以腳底中心為原點。
//  多了幾種姿勢：sit 'cross' 盤腿坐、'knees' 抱膝坐；lie 躺著（浮在半空睡）；inv 倒立。
//  同一個動作會依人換道具（d.v）：喝茶的拿茶杯、喝酒的拿酒葫蘆……
// ============================================================
const Act55 = (() => {
  const R = Math.round, PI = Math.PI;
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const wave = (k) => Math.sin(k * PI);
  // 平滑關鍵格內插（smoothstep 緩動，像素移動更流暢不生硬）
  const kf = (keys, k) => {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= k) i++;
    const A = keys[i][1], nx = keys[i + 1];
    if (!nx) return Object.assign({}, A);
    const u = ease(Math.max(0, Math.min(1, (k - keys[i][0]) / Math.max(1e-5, nx[0] - keys[i][0]))));
    const B = nx[1], o = {};
    for (const key in A) o[key] = typeof A[key] === 'number' && typeof B[key] === 'number' ? lerp(A[key], B[key], u) : A[key];
    return o;
  };
  const note = (d, c, a, b) => { d.f(c, a, b, 1, 3); d.f(c, a - 1, b + 2); d.f(c, a + 1, b); };
  const zz = (d, c, a, b, big) => { if (big) { d.f(c, a, b, 4, 1); d.f(c, a + 2, b + 1); d.f(c, a + 1, b + 2); d.f(c, a, b + 3, 4, 1); } else { d.f(c, a, b, 3, 1); d.f(c, a + 1, b + 1); d.f(c, a, b + 2, 3, 1); } };
  const twinkle = (d, c, a, b, big) => { d.f(c, a, b); if (big) { d.f(c, a - 1, b); d.f(c, a + 1, b); d.f(c, a, b - 1); d.f(c, a, b + 1); } };
  const heart = (d, c, a, b) => { d.f(c, a, b, 2, 1); d.f(c, a + 3, b, 2, 1); d.f(c, a, b + 1, 5, 1); d.f(c, a + 1, b + 2, 3, 1); d.f(c, a + 2, b + 3); };
  const shade = (c, v) => (typeof PX !== 'undefined' && PX.shade ? PX.shade(c, v) : c);

  // —— 道具：杯、碗、葫蘆……（a,b 是道具底部中間，用 d.u 畫） ——
  const CUPS = {
    tea:   { w: 3, h: 2, c: '#e8eef0', r: '#7aa0a8', steam: true },
    wine:  { gourd: true, c: '#d8a040', r: '#8a5a20' },
    cup:   { w: 2, h: 2, c: '#d8c890', r: '#8a6a30' },
    bowl:  { w: 4, h: 2, c: '#f0e8d8', r: '#b04a3a', steam: true },
    med:   { w: 4, h: 2, c: '#7a5a3a', r: '#4a3020', steam: true },
    sugar: { w: 4, h: 2, c: '#f4b8cc', r: '#c06080' },
    ladle: { ladle: true, c: '#c0c0c8', r: '#7a7a84', steam: true },
    oil:   { w: 2, h: 3, c: '#8a8a94', r: '#4a4a54' },
  };
  function drawCup(d, kind, a, b, tilt) {
    const C = CUPS[kind] || CUPS.tea;
    if (C.gourd) {   // 酒葫蘆：上小下大，有根紅繩
      const s = tilt ? -1 : 0;
      d.u(C.c, a - 1, b - 3, 3, 3); d.u(C.c, a + s, b - 5, 2, 2); d.u(C.r, a - 1, b - 1, 3, 1); d.u('#d83a36', a + s, b - 4);
      d.u(shade(C.c, 0.3), a - 1, b - 3);
      return;
    }
    if (C.ladle) {   // 湯勺：小碗＋短柄
      d.u(C.r, a - 1, b - 1, 3, 1); d.u(C.c, a - 1, b - 2, 3, 1); d.u('#e8c070', a, b - 2);
      d.ln(C.r, a + 2, b - 1, a + 3, b + 1);
      return;
    }
    const w = C.w, h = C.h, x0 = a - Math.floor(w / 2);
    d.u(C.c, x0, b - h, w, h); d.u(C.r, x0, b - 1, w, 1);
    if (w >= 3) d.u(shade(C.c, 0.35), x0, b - h);
    if (tilt) d.u(C.r, x0 + w - 1, b - h - 1);
  }
  // —— 書本與卷軸 ——
  const BOOKS = {
    book:   { c: '#3a4a8a' }, ledger: { c: '#b88a48', mark: '#c83a30' }, novel: { c: '#a83a3a' },
    med:    { c: '#4a7a4a' }, recipe: { c: '#c87a3a' }, dao: { c: '#c8a838', mark: '#a03020' },
    chart:  { c: '#283868', stars: true }, score: { c: '#5a3a6a' }, case: { c: '#5a5040' },
    scroll: { scroll: true },
  };

  const A = {
    // —— 伸懶腰：平滑抬手、撐到耳旁、踮腳打哈欠，再慢慢放下 ——
    stretch: {
      P: 4.6,
      keys: [
        [0.00, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [0.12, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [0.24, { la: -6, lb: -8, ra: 5, rb: -8 }],
        [0.34, { la: -6, lb: -10, ra: 5, rb: -10 }],
        [0.52, { la: -6, lb: -10, ra: 5, rb: -10 }],
        [0.64, { la: -6, lb: -8, ra: 5, rb: -8 }],
        [0.76, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [1.00, { la: -4, lb: -6, ra: 3, rb: -6 }],
      ],
      body(k) {
        const up = k > 0.28 && k < 0.54;
        return { hide: 'LR', y: up ? -1 : 0, shut: k > 0.24 && k < 0.58, ly: k > 0.72 && k < 0.84 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, q = kf(this.keys, k);
        const w = k > 0.34 && k < 0.50 ? R(Math.sin(d.t * 14) * 0.55) : 0;
        d.arm('L', R(q.la), R(q.lb) - (w > 0 ? 1 : 0));
        d.arm('R', R(q.ra), R(q.rb) - (w > 0 ? 1 : 0));
        if (k > 0.26 && k < 0.54) {
          d.h('#5a2a2a', -1, -9, 2, 1);
          if (k > 0.32 && k < 0.48) d.h('#5a2a2a', -1, -8, 2, 1);
        }
      },
    },

    // —— 打哈欠：平滑舉手遮嘴、擠出小淚滴，再揉揉眼（頭身緊密相連） ——
    yawn: {
      P: 5.0,
      keys: [
        [0.00, { ra: 3, rb: -6 }],
        [0.12, { ra: 3, rb: -6 }],
        [0.24, { ra: 1, rb: -9 }],
        [0.54, { ra: 1, rb: -9 }],
        [0.64, { ra: 2, rb: -10 }],
        [0.78, { ra: 2, rb: -10 }],
        [0.90, { ra: 3, rb: -6 }],
        [1.00, { ra: 3, rb: -6 }],
      ],
      body(k) {
        return { hide: 'R', shut: k > 0.20 && k < 0.62, hy: k > 0.70 && k < 0.84 ? 1 : 0, ly: k > 0.62 && k < 0.72 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, q = kf(this.keys, k);
        const rub = k >= 0.62 && k < 0.80 ? R(Math.sin(d.t * 10) * 0.6) : 0;
        if (k > 0.22 && k < 0.54) d.h('#5a2a2a', -1, -9, 2, k > 0.30 && k < 0.46 ? 2 : 1);
        d.arm('R', R(q.ra), R(q.rb) + rub);
        if (k > 0.48 && k < 0.64) { d.al(0.9); d.h('#bfe8ff', 2, -10); d.al(1); }
      },
      top(d) {
        const k = d.k; if (k < 0.24 || k > 0.56) return;
        const u = seg(k, 0.24, 0.56); d.al(0.6 * (1 - u));
        d.f('#ffffff', R(-1 + u * 3), R(-20 - u * 4)); d.f('#ffffff', R(1 + u * 4), R(-22 - u * 3));
        d.al(1);
      },
    },

    // —— 喝東西：端在胸前，平滑舉到嘴邊啜飲，放下呼一口氣（頭身不分家） ——
    sip: {
      P: 4.8, vary: { tea: 1 }, def: 'tea',
      body(k) {
        const drink = k > 0.36 && k < 0.64;
        return { hide: 'R', shut: drink, ly: k > 0.72 && k < 0.84 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, v = d.v || 'tea';
        const u = k < 0.24 ? 0 : k < 0.38 ? ease(seg(k, 0.24, 0.38)) : k < 0.64 ? 1 : k < 0.76 ? 1 - ease(seg(k, 0.64, 0.76)) : 0;
        const sipBob = u > 0.9 ? R(Math.sin(seg(k, 0.38, 0.64) * PI * 2) * 0.5) : 0;
        const [hx, hy] = d.arm('R', R(lerp(4, 2, u)), R(lerp(-5, -8, u)) + sipBob);
        const cx = R(lerp(hx, 0, u * 0.85)), cy = hy - 1;
        drawCup(d, v, cx, cy, u > 0.75);
        if (u < 0.25) {
          const C = CUPS[v] || {};
          if (C.steam) for (let i = 0; i < 2; i++) {
            const q = (d.t * 0.7 + i * 0.5) % 1;
            d.al(0.6 * (1 - q));
            d.u('#ffffff', cx + i - 1 + R(Math.sin(q * 6 + i) * 1), R(cy - 3 - q * 5));
          }
          d.al(1);
        }
        if (k > 0.72 && k < 0.88) {
          const b = seg(k, 0.72, 0.88);
          d.al(0.7 * (1 - b));
          d.h('#ffffff', -3 - R(b * 3), -9, 2, 1);
          d.al(1);
        }
      },
    },

    // —— 看書：低頭捧著，平滑翻頁 ——
    read: {
      P: 5.6, def: 'book',
      body(k) { return { hide: 'LR', hy: k > 0.82 && k < 0.92 ? 0 : 1, ly: k > 0.86 && k < 0.94 ? 1 : 0 }; },
      front(d) {
        const k = d.k, B = BOOKS[d.v] || BOOKS.book, P0 = '#f4ecd8', Ln = '#8a8070';
        if (B.scroll) {   // 卷軸：兩頭木軸，攤開在手上
          d.arm('L', -5, -6); d.arm('R', 4, -6);
          d.u('#7a4a2a', -6, -8, 1, 4); d.u('#7a4a2a', 5, -8, 1, 4);
          d.u(P0, -5, -8, 10, 3); for (let i = 0; i < 4; i++) d.u(Ln, -4 + i * 2 + (i > 1 ? 1 : 0), -7, 1, 2);
          d.u('#c83a30', 3, -6);
          return;
        }
        d.arm('L', -5, -5); d.arm('R', 4, -5);
        d.u(B.c, -5, -8, 10, 4);                       // 封皮
        d.u(P0, -4, -8, 4, 3); d.u(P0, 1, -8, 4, 3);    // 兩頁
        d.u(shade(B.c, -0.3), 0, -8, 1, 4);
        if (B.stars) { d.u('#fff0a0', -3, -7); d.u('#fff0a0', -2, -8); d.u('#fff0a0', 2, -7); d.u('#fff0a0', 4, -8); d.u('#fff0a0', 3, -6); }
        else { d.u(Ln, -3, -7, 2, 1); d.u(Ln, -3, -6, 3, 1); d.u(Ln, 2, -7, 2, 1); d.u(Ln, 2, -6, 3, 1); }
        if (B.mark) d.u(B.mark, -4, -5, 3, 1);
        if (k > 0.78 && k < 0.92) {
          const u = ease(seg(k, 0.78, 0.92));
          d.u('#fffaf0', R(4 - u * 7), -9 - R(Math.sin(u * PI) * 1), 1, 3);
        }
        d.u(d.skin, -5, -5); d.u(d.skin, 4, -5);
      },
    },

    // —— 掃地：雙手自然握柄隨掃帚左右擺動，揚起微塵 ——
    sweep: {
      P: 1.9,
      body(k) { const s = Math.sin(k * PI * 2); return { hide: 'LR', lx: R(s * 0.6), ly: Math.abs(s) > 0.75 ? 1 : 0 }; },
      front(d) {
        const k = d.k, s = Math.sin(k * PI * 2), bx = R(s * 4.5) + 1;
        const tx = R(-1 + s * 1.2);
        d.ln('#8a6a3a', tx, -10, bx, -2, 'f');
        d.f('#c8a050', bx - 2, -2, 5, 1); d.f('#a88030', bx - 2, -1, 5, 1); d.f('#e0c070', bx - 1, -2);
        d.arm('L', R(-2 + s * 1.2), -8);
        d.arm('R', R(1 + s * 1.5), -6);
        if (Math.abs(s) > 0.78) {
          d.al(0.55);
          d.f('#d8c8a8', bx + (s > 0 ? 3 : -4), -2);
          d.f('#d8c8a8', bx + (s > 0 ? 4 : -5), -3);
          d.al(1);
        }
      },
    },

    // —— 擦拭兵器或器物：雙手比例自然、布隨手走不脫離，擦完閃一下 ——
    polish: {
      P: 2.6, def: 'sword',
      body(k) { return { hide: 'LR', hy: 1 }; },
      front(d) {
        const k = d.k, v = d.v || 'sword', rub = Math.sin(k * PI * 2) * 2.0, Cl = '#f2f0e6';
        let gx = 0, gy = 0;
        if (v === 'sword' || v === 'dao' || v === 'knife' || v === 'cleaver') {
          const steel = v === 'cleaver' ? '#b8b0b0' : '#d8e0e8';
          const [lx, ly] = d.arm('L', -5, -5);
          if (v === 'knife' || v === 'cleaver') {
            d.u('#5a3a1a', lx - 1, ly, 3, 1); d.u(steel, lx + 2, ly - 1, 6, 2); d.u(shade(steel, -0.3), lx + 2, ly, 6, 1);
            if (v === 'cleaver') d.u('#8a2020', lx + 7, ly - 1);
            gx = lx + 7; gy = ly - 1;
          } else {
            d.u('#6a4a2a', lx - 2, ly, 2, 1); d.u('#c8a050', lx, ly - 1, 1, 3);
            d.u(steel, lx + 1, ly, v === 'dao' ? 9 : 10, 1); if (v === 'dao') d.u(steel, lx + 9, ly - 1); d.u('#ffffff', lx + 2, ly);
            gx = lx + 9; gy = ly;
          }
          const [rx, ry] = d.arm('R', R(2 + rub), -6);
          d.u(Cl, rx - 1, ry, 2, 2); d.u(d.skin, rx, ry);
        } else if (v === 'halberd') {
          // 畫戟斜抱身前，左手握桿、右手持布來回擦戟刃（手不拉長、布不懸空）
          d.ln('#6a3a1a', -6, -3, 5, -10);
          d.u('#d8dde4', 4, -12, 3, 3); d.u('#e8eef4', 6, -11, 2, 1); d.u('#c8303a', 3, -10, 2, 1);
          d.arm('L', -4, -5);
          const [rx, ry] = d.arm('R', R(4 + rub * 0.5), R(-9 - rub * 0.4));
          d.u(Cl, rx - 1, ry, 2, 2); d.u(d.skin, rx, ry);
          gx = 6; gy = -12;
        } else if (v === 'bow') {
          // 弓抱在身前偏左，左手扶弓身、右手擦弓臂
          d.ln('#7a4a20', -4, -13, -1, -8); d.ln('#7a4a20', -1, -8, -4, -3); d.ln('#e8e0c8', -4, -13, -4, -3);
          d.arm('L', -3, -7);
          const [rx, ry] = d.arm('R', 0, R(-8 + rub));
          d.u(Cl, rx - 1, ry - 1, 2, 2); d.u(d.skin, rx, ry);
          gx = -4; gy = -13;
        } else if (v === 'mirror') {
          const [lx, ly] = d.arm('L', -2, -5);
          d.u('#c8a050', lx, ly - 3, 5, 5); d.u('#cfe8f4', lx + 1, ly - 2, 3, 3); d.u('#ffffff', lx + 1, ly - 2);
          const [rx, ry] = d.arm('R', R(1 + rub * 0.6), -6);
          d.u(Cl, rx - 1, ry, 2, 2); d.u(d.skin, rx, ry);
          gx = lx + 3; gy = ly - 3;
        } else if (v === 'lantern') {
          // 左手提燈在胸前偏左，右手擦燈罩
          const [lx, ly] = d.arm('L', -2, -9);
          d.ln('#5a3a1a', lx, ly + 1, lx, ly + 2);
          d.u('#d83a2a', lx - 2, ly + 2, 5, 4); d.u('#ffd070', lx - 1, ly + 3, 3, 2); d.u('#a02020', lx - 2, ly + 6, 5, 1);
          const [rx, ry] = d.arm('R', R(1 + rub * 0.4), -6);
          d.u(Cl, rx - 1, ry, 2, 2); d.u(d.skin, rx, ry);
          gx = lx; gy = ly + 2;
        } else if (v === 'ruler') {
          // 鐵尺豎在身前偏中，左手扶底、右手上下擦拭
          d.u('#5a5a64', -1, -13, 1, 9); d.u('#9aa0aa', 0, -13, 1, 9);
          d.arm('L', -2, -6);
          const [rx, ry] = d.arm('R', 1, R(-8 + rub));
          d.u(Cl, rx - 1, ry - 1, 2, 2); d.u(d.skin, rx, ry);
          gx = 0; gy = -13;
        } else if (v === 'pipa') {   // 調弦：抱著琵琶轉軸
          d.ln('#6a3a1a', -1, -6, 4, -11); d.u('#2a1a10', 4, -12); d.u('#2a1a10', 5, -11);
          d.u('#b06a30', -6, -7, 5, 5); d.u('#d8904a', -5, -6, 3, 3); d.u('#6a3a1a', -4, -5);
          d.arm('L', -3, -5);
          d.arm('R', 4, -10 + (Math.floor(d.t * 3) % 2));
          gx = 4; gy = -12;
        } else if (v === 'oil') {   // 謝夫：給齒輪手臂上油
          const [rx, ry] = d.arm('R', 2, -6);
          d.u('#8a8a94', rx - 1, ry - 2, 3, 2); d.ln('#5a5a64', rx - 2, ry - 1, rx - 4, ry);
          const q = (d.t * 1.5) % 1;
          d.u('#2a2018', -4, R(-7 + q * 3));
          const [lx, ly] = d.arm('L', -5, -5);
          d.u('#b0a080', lx - 1, ly - 1, 2, 2); d.u('#706040', lx, ly);
          gx = lx; gy = ly - 1;
        } else if (v === 'net') {    // 補網：網子披在手上，梭子平滑穿來穿去
          d.arm('L', -5, -7);
          for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) d.u('#b8a878', -5 + i * 2, -8 + j * 2);
          d.ln('#8a7850', -5, -8, 1, -8); d.ln('#8a7850', -5, -4, 1, -4);
          const [rx, ry] = d.arm('R', R(1 + rub), -6);
          d.u('#7a4a20', rx - 1, ry, 2, 1);
          gx = 0; gy = 0;
        }
        if (gx && k > 0.84 && k < 0.98) { d.al(0.9); twinkle(d, '#ffffff', gx, gy + (k > 0.91 ? 0 : 1), k > 0.88 && k < 0.95); d.al(1); }
      },
    },

    // —— 澆花：盆栽放在腳邊，水壺平滑提起傾斜、水珠落下、葉子抖一抖 ——
    water: {
      P: 3.8, def: 'can',
      body(k) { const pour = k > 0.24 && k < 0.72; return { hide: 'R', ly: pour ? 1 : 0, hy: pour ? 0 : 0 }; },
      back(d) {
        const k = d.k, wet = k > 0.42 && k < 0.86, grow = wet ? 1 : 0;
        d.f('#a0582c', 6, -3, 5, 3); d.f('#c87a40', 6, -3, 5, 1); d.f('#6a3818', 7, -1, 3, 1);
        d.f('#3a8a30', 8, -6 - grow, 1, 3 + grow); d.f('#7ad050', 7, -6 - grow); d.f('#7ad050', 9, -5 - grow);
        d.f(k > 0.56 ? '#ff9cc0' : '#5ab040', 8, -7 - grow);
      },
      front(d) {
        const k = d.k, can = d.v === 'gourd' ? '#c89040' : '#8aa0a8';
        const u = k < 0.16 ? 0 : k < 0.28 ? ease(seg(k, 0.16, 0.28)) : k < 0.70 ? 1 : k < 0.82 ? 1 - ease(seg(k, 0.70, 0.82)) : 0;
        const [hx, hy] = d.arm('R', R(lerp(3, 5, u)), R(lerp(-6, -8, u)));
        d.u(can, hx, hy - 1, 3, 2); d.u(shade(can, -0.3), hx, hy, 3, 1);
        d.ln(can, hx + 3, hy - 1, hx + 4, hy - (u > 0.5 ? 2 : 1));
        if (u > 0.8) {
          for (let i = 0; i < 3; i++) {
            const q = (d.t * 2.2 + i / 3) % 1;
            d.al(0.9 * (1 - q * 0.3));
            d.f('#8ad0ff', 8 + (i % 2), R(-8 + q * 4));
          }
          d.al(1);
        }
      },
    },

    // —— 吃點心：平滑舉到嘴邊咬一口、柔和咀嚼（頭身絕不分家、不抖動），一串慢慢變少 ——
    snack: {
      P: 4.4, def: 'tanghulu',
      body(k) {
        const bite = k > 0.36 && k < 0.48;
        const chew = k >= 0.54 && k < 0.82 && Math.sin(seg(k, 0.54, 0.82) * PI * 4) > 0.35;
        return { hide: 'R', hy: bite || chew ? 1 : 0, shut: (k > 0.38 && k < 0.46) || (k > 0.66 && k < 0.80) };
      },
      front(d) {
        const k = d.k, v = d.v || 'tanghulu';
        const u = k < 0.22 ? 0 : k < 0.36 ? ease(seg(k, 0.22, 0.36)) : k < 0.48 ? 1 : k < 0.60 ? 1 - ease(seg(k, 0.48, 0.60)) : 0;
        const cyc = Math.floor(d.t / this.P) % 3;
        const n = Math.max(0, 3 - cyc - (k > 0.44 ? 1 : 0));
        if (v === 'bun') {
          const [hx, hy] = d.arm('R', R(lerp(4, 1, u)), R(lerp(-5, -8, u)));
          const bx = hx - (u > 0.5 ? 1 : 0), by = hy;
          if (n > 0) {
            d.u('#f8f2e4', bx - 1, by - 2, 3, 2);
            d.u('#e0d4bc', bx - 1, by, 3, 1);
            if (n < 3) d.u('#f0c890', bx + 1, by - 2);
          }
          if (k > 0.38 && k < 0.46) d.h('#5a2a2a', -1, -9);
          if (k > 0.80 && k < 0.94) { d.al(0.8); note(d, '#ffe890', -6, -19 - R(seg(k, 0.80, 0.94) * 3)); d.al(1); }
          return;
        }
        const [hx, hy] = d.arm('R', R(lerp(4, 1, u)), R(lerp(-5, -5, u)));
        if (v === 'skewer') {
          d.ln('#c8a060', hx, hy, hx, hy - 6);
          for (let i = 0; i < n; i++) { d.u('#9a5a2a', hx - 1, hy - 2 - i * 2, 2, 2); d.u('#c87a3a', hx - 1, hy - 2 - i * 2); }
          if (u < 0.3 && n > 0) { const q = (d.t * 0.8) % 1; d.al(0.5 * (1 - q)); d.u('#ffffff', hx + 1, R(hy - 8 - q * 4)); d.al(1); }
        } else {   // 糖葫蘆
          d.ln('#d8b880', hx, hy, hx, hy - 7);
          for (let i = 0; i < n; i++) { d.u('#d82a2a', hx - 1, hy - 2 - i * 2, 2, 2); d.u('#ff9a8a', hx - 1, hy - 2 - i * 2); }
        }
        if (k > 0.38 && k < 0.46) d.h('#5a2a2a', -1, -9);
        if (k > 0.80 && k < 0.94) { d.al(0.8); note(d, '#ffe890', -6, -19 - R(seg(k, 0.80, 0.94) * 3)); d.al(1); }
      },
    },

    // —— 打坐：盤腿坐在蒲團上，閉眼，身邊浮著靈光 ——
    meditate: {
      P: 4.2, sit: 'cross',
      body(k) { return { hide: 'LR', shut: true, ly: 2 + (Math.sin(k * PI * 2) > 0.3 ? 1 : 0) }; },
      back(d) { d.f('#8a6a3a', -7, 0, 14, 1); d.f('#b08a4a', -7, -1, 14, 1); },   // 蒲團
      front(d) {
        d.arm('L', -2, -6); d.arm('R', 1, -6);
        const col = d.v || '#c8e0ff';
        for (let i = 0; i < 3; i++) { const q = (d.t * 0.35 + i / 3) % 1, a = i * 2.1 + d.t * 0.8; d.al(0.75 * Math.sin(q * PI)); d.f(col, R(Math.cos(a) * 8), R(-8 - q * 10)); }
        d.al(1);
      },
    },

    // —— 抱膝打盹：坐在地上，頭緩慢一點一點，冒 Z ——
    nap: {
      P: 4.0, sit: 'knees',
      body(k) { return { hide: 'LR', shut: true, ly: 3, hy: Math.sin(k * PI * 2) > 0.25 ? 1 : 0 }; },
      front(d) {
        const P = d.look.pants || '#3a2a20';
        d.f(P, -4, -7, 3, 4); d.f(P, 0, -7, 3, 4); d.f(shade(P, 0.25), -4, -7, 3, 1); d.f(shade(P, 0.25), 0, -7, 3, 1);
        d.f('#2a1a14', -4, -2, 3, 1); d.f('#2a1a14', 0, -2, 3, 1);
        d.ln(d.sleeve, -4, -5, 3, -5, 'f'); d.f(d.skin, -1, -5); d.f(d.skin, 0, -5);
      },
      top(d) {
        const big = d.v === 'snore', q = (d.t * 0.6) % 2;
        d.al(Math.max(0, 0.9 - q * 0.4)); zz(d, '#c8d4ff', 3 + R(q * 2), -20 - R(q * 4), big);
        if (big && q > 1) { d.al(Math.max(0, 0.7 - (q - 1) * 0.6)); zz(d, '#c8d4ff', 6 + R((q - 1) * 2), -24 - R((q - 1) * 4)); }
        d.al(1);
      },
    },

    // —— 浮在半空睡：整個人側躺著，跟著呼吸上下飄 ——
    floatnap: {
      P: 4.4, lie: true,
      body(k, t) { return { shut: true, y: -3 + R(Math.sin(t * 1.4) * 1.5) }; },
      top(d) {
        const q = (d.t * 0.5) % 2; d.al(Math.max(0, 0.8 - q * 0.35)); zz(d, d.v || '#d8d0ff', 8 + R(q * 2), -18 - R(q * 3)); d.al(1);
        if (Math.floor(d.t * 2) % 3 === 0) { d.al(0.7); twinkle(d, '#fff6c0', -9, -12); d.al(1); }
      },
    },

    // —— 站著打瞌睡：鼻子冒泡泡，泡泡一破整個人驚跳醒來（頭身不分家） ——
    drowse: {
      P: 4.8,
      body(k) {
        const awake = k > 0.84 && k < 0.94;
        return { shut: !awake, y: awake && k < 0.90 ? -1 : 0, hy: awake ? 0 : k > 0.30 ? 1 : 0, ly: !awake && k > 0.54 ? 1 : 0 };
      },
      front(d) {
        const k = d.k;
        if (k > 0.1 && k < 0.84) {
          const r = Math.min(3, R(seg(k, 0.1, 0.8) * 3.2));
          d.al(0.75); d.h('#bfe8ff', 1, -9 - r, r + 1, r + 1); d.h('#ffffff', 1, -9 - r); d.al(1);
        }
      },
      top(d) {
        if (d.k > 0.84 && d.k < 0.94) { d.f('#ffe040', -1, -24, 1, 3); d.f('#ffe040', -1, -20); }
      },
    },

    // —— 抽旱菸：平滑舉桿抽一口，煙鍋一亮，放下吐煙圈 ——
    pipe: {
      P: 4.6,
      body(k) { return { hide: 'R', shut: k > 0.22 && k < 0.44 }; },
      front(d) {
        const k = d.k, glow = k > 0.22 && k < 0.44;
        const u = k < 0.14 ? 0 : k < 0.24 ? ease(seg(k, 0.14, 0.24)) : k < 0.44 ? 1 : k < 0.56 ? 1 - ease(seg(k, 0.44, 0.56)) : 0;
        const [hx, hy] = d.arm('R', R(lerp(4, 3, u)), R(lerp(-5, -7, u)));
        d.ln('#6a4a2a', R(lerp(1, 0, u)), R(lerp(-8, -9, u)), hx + 1, hy);
        d.u('#3a3a40', hx + 2, hy - 1, 2, 2);
        d.u(glow ? '#ff8030' : '#a04020', hx + 2, hy - 2, 2, 1);
        for (let i = 0; i < 2; i++) { const q = (d.t * 0.5 + i * 0.5) % 1; d.al(0.5 * (1 - q)); d.u('#d8d8d8', hx + 3 + R(Math.sin(q * 5 + i) * 1.5), R(hy - 4 - q * 7)); }
        d.al(1);
      },
      top(d) {
        const k = d.k; if (k < 0.5 || k > 0.9) return;
        const u = seg(k, 0.5, 0.9); d.al(0.7 * (1 - u)); const r = 1 + R(u * 2), a = R(-4 - u * 4), b = R(-21 - u * 6);
        d.f('#e8e8e8', a - r, b, r * 2 + 1, 1); d.f('#e8e8e8', a - r, b + 2, r * 2 + 1, 1); d.f('#e8e8e8', a - r - 1, b + 1); d.f('#e8e8e8', a + r + 1, b + 1);
        d.al(1);
      },
    },

    // —— 哼歌：閉眼跟著拍子點頭，音符一個個飄出來 ——
    hum: {
      P: 2.6, def: '#ffe890',
      body(k, t) { const beat = Math.sin(t * 4.5) > 0.2 ? 1 : 0; return { hy: beat, shut: k > 0.3 && k < 0.8, hide: 'LR' }; },
      front(d) {
        const sw = Math.sin(d.t * 4.5) > 0.2 ? 0 : -1;
        d.arm('L', -2, -6); d.arm('R', 1, -6); d.u(d.skin, -1, -6);
        if (sw) d.h('#5a2a2a', -1, -9);
      },
      top(d) {
        const col = d.v || '#ffe890';
        for (let i = 0; i < 2; i++) { const q = (d.t * 0.45 + i * 0.5) % 1; d.al(1 - q); note(d, col, R((i ? 5 : -6) + Math.sin(q * 6) * 1.5), R(-17 - q * 10)); }
        d.al(1);
      },
    },

    // —— 搧扇子：連續正弦輕搖，手腕自然不跳幀 ——
    fan: {
      P: 1.4, def: 'fold',
      body(k, t) { return { hide: 'R', shut: Math.floor(t / 3) % 3 === 2 }; },
      front(d) {
        const k = d.k, s = Math.sin(k * PI * 2), v = d.v || 'fold';
        const [hx, hy] = d.arm('R', 4, R(-8 - s * 1.4));
        const a = hx - 1, b = hy - 1;
        if (v === 'round') { d.u('#f8f0e8', a, b - 3, 4, 4); d.u('#e87a8a', a + 1, b - 2, 2, 2); d.u('#8a5a2a', a + 1, b + 1, 1, 2); }
        else if (v === 'palm') { d.u('#c8a868', a, b - 4, 5, 5); d.u('#a88848', a + 1, b - 3, 1, 4); d.u('#a88848', a + 3, b - 3, 1, 4); d.u('#6a4a2a', a + 2, b + 1, 1, 2); }
        else { d.u('#f4efe0', a, b - 3, 4, 1); d.u('#f4efe0', a, b - 2, 4, 1); d.u('#f4efe0', a + 1, b - 1, 2, 1); d.u('#2a2a2a', a + 1, b - 3); d.u('#6a4a2a', a + 1, b, 2, 1); }
        if (s < -0.3) { d.al(0.5); d.u('#ffffff', 0, -12, 2, 1); d.u('#ffffff', -1, -14, 2, 1); d.al(1); }
      },
    },

    // —— 秀肌肉：平滑抬臂屈肘（Ｑ版精實短臂比例）、閃星光、再放下 ——
    flex: {
      P: 3.2,
      body(k) { const on = k > 0.24 && k < 0.70; return { hide: 'LR', y: on && k < 0.34 ? -1 : 0, ly: k > 0.74 && k < 0.84 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const u = k < 0.14 ? 0 : k < 0.26 ? ease(seg(k, 0.14, 0.26)) : k < 0.68 ? 1 : k < 0.80 ? 1 - ease(seg(k, 0.68, 0.80)) : 0;
        if (u > 0.6) {
          const C = d.cloth, S = d.sleeve, K = d.skin;
          for (const s of [1, -1]) {
            const X = x => s > 0 ? x : -1 - x;
            d.ln(C, X(-4), -7, X(-6), -7); d.ln(S, X(-4), -6, X(-6), -6);   // 上臂（2 格）
            d.u(K, X(-5), -8);                                               // 二頭肌
            d.ln(C, X(-6), -8, X(-6), -9); d.ln(S, X(-7), -7, X(-7), -9);    // 前臂
            d.u(K, Math.min(X(-7), X(-6)), -10, 2, 2);                       // 拳頭
          }
          if (k > 0.32 && k < 0.62) { d.al(0.9); twinkle(d, '#fff6c0', -9, -13 + (k > 0.46 ? 1 : 0), true); twinkle(d, '#fff6c0', 8, -12); d.al(1); }
        } else {
          d.arm('L', R(lerp(-4, -6, u / 0.6)), R(lerp(-6, -8, u / 0.6)));
          d.arm('R', R(lerp(3, 5, u / 0.6)), R(lerp(-6, -8, u / 0.6)));
        }
      },
    },

    // —— 手搭涼棚往遠處看：平滑舉手至眉際（手不拉長、不浮空） ——
    lookout: {
      P: 4.6,
      body(k) { return { hide: 'R', eye: k > 0.14 && k < 0.44 ? 'L' : k > 0.54 && k < 0.86 ? 'R' : '', y: k > 0.46 && k < 0.52 ? -1 : 0 }; },
      front(d) {
        const k = d.k;
        const u = k < 0.12 ? ease(seg(k, 0, 0.12)) : k < 0.88 ? 1 : 1 - ease(seg(k, 0.88, 1));
        const [hx, hy] = d.arm('R', R(lerp(3, 2, u)), R(lerp(-6, -10, u)));
        if (u > 0.7) d.u(d.skin, hx - 2, hy, 2, 1);
      },
    },

    // —— 聊天：輪到誰說話，誰就自然比手畫腳、頭上冒小泡泡 ——
    talk: {
      P: 2.4,
      body(k, t, e) { const my = e && Act55.turn(e); return { hide: 'R', hy: my && Math.sin(t * 7) > 0.35 ? 1 : 0, flip: !!(e && e.talkSide) }; },
      front(d) {
        const my = Act55.turn(d.e);
        if (my) d.arm('R', 5, R(-8.5 + Math.sin(d.t * 6) * 1.1));
        else d.arm('R', 3, -6);
      },
      top(d) {
        if (!Act55.turn(d.e)) return;
        const side = d.e.talkSide ? -1 : 1, bx = side > 0 ? 3 : -10, by = -28;
        d.f('#2a1a14', bx - 1, by - 1, 9, 7); d.f('#fffaf0', bx, by, 7, 5); d.f('#2a1a14', bx + (side > 0 ? 1 : 5), by + 6);
        const m = d.e.talkMark || 'dots';
        if (m === 'heart') heart(d, '#e84a6a', bx + 1, by + 1);
        else if (m === 'note') note(d, '#c08020', bx + 3, by + 1);
        else if (m === 'excl') { d.f('#d83a36', bx + 3, by + 1, 1, 2); d.f('#d83a36', bx + 3, by + 4); }
        else { const n = 1 + (Math.floor(d.t * 3) % 3); for (let i = 0; i < n; i++) d.f('#4a3a30', bx + 1 + i * 2, by + 3); }
      },
    },

    // —— 倒立：雙手緊貼兩旁撐地（手臂比例緊湊），兩腳在空中平順晃 ——
    handstand: {
      P: 3.0, inv: true,
      body(k, t) { return { hide: 'LR', kick: Math.sin(t * 7) > 0 ? 1 : 0 }; },
      front(d) {
        const out = shade(d.sleeve, -0.45);
        d.ln(out, -5, -9, -6, -4, 'f'); d.ln(d.cloth, -4, -9, -6, -4, 'f'); d.ln(d.cloth, -6, -4, -5, -2, 'f'); d.f(d.skin, -6, -1, 2, 1);
        d.ln(out, 4, -9, 5, -4, 'f'); d.ln(d.cloth, 3, -9, 5, -4, 'f'); d.ln(d.cloth, 5, -4, 4, -2, 'f'); d.f(d.skin, 4, -1, 2, 1);
      },
      top(d) { if (d.k > 0.3 && d.k < 0.5) { d.al(0.9); twinkle(d, '#fff6c0', -8, -20, true); d.al(1); } },
    },

    // —— 待機（謝夫晚上）：眼睛亮著，頭頂偶爾噴一點蒸氣 ——
    standby: {
      P: 5.0,
      body() { return { shut: true }; },
      front(d) {
        const on = Math.floor(d.t * 1.2) % 4 !== 0;
        if (on) { d.h('#6ae8ff', -2, -11); d.h('#6ae8ff', 1, -11); }
      },
      top(d) {
        const k = d.k; if (k < 0.7) return;
        const u = seg(k, 0.7, 1); d.al(0.6 * (1 - u)); d.f('#ffffff', 3 + R(u * 2), R(-19 - u * 6), 2, 1); d.f('#ffffff', 4 + R(u * 3), R(-21 - u * 5)); d.al(1);
      },
    },
  };

  // 夜晚不讓人疊在一起用的範圍 [左, 右, 上]
  const BOX = {
    stretch: [-8, 7, -22], yawn: [-6, 6, -24], sip: [-6, 7, -18], read: [-7, 6, -18], sweep: [-6, 8, -18],
    polish: [-8, 9, -22], water: [-6, 11, -18], snack: [-7, 6, -19], meditate: [-8, 8, -20], nap: [-6, 8, -24],
    floatnap: [-10, 12, -22], drowse: [-6, 6, -24], pipe: [-6, 8, -27], hum: [-8, 8, -28], fan: [-6, 9, -18],
    flex: [-9, 9, -18], lookout: [-6, 6, -18], talk: [-11, 10, -30], handstand: [-8, 8, -22], standby: [-6, 7, -22],
  };

  return { A, BOX, CUPS, BOOKS };
})();

// ============================================================
//  畫法：跟 v43 的 Life32.drawAct 相同的 d 介面，再加上坐、躺、倒立
// ============================================================
Object.assign(Act55, {
  // 依角色＋藏手＋眼睛狀態做貼圖
  spr(look, id, hide, eye) {
    if (!hide && (!eye || eye === 'open')) return getCharSprite(look, id).idle;
    const key = 'a55:' + (id || '') + ':' + (hide || '') + ':' + (eye || '') + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    let out;
    try {
      const rows = buildCharGrid(look, false, id || undefined).map(r => r.split(''));
      const drop = (c, o) => {
        if (rows[12][c] === 's' || rows[12][c] === 'S') {
          rows[12][c] = 'k';
          if (rows[12][o] === 'd' || rows[12][o] === 'o') rows[12][o] = '.';
          if (rows[11][c] === 'd' || rows[11][c] === 'o') rows[11][c] = 'k';
        }
      };
      if (hide && hide.includes('L')) drop(2, 1);
      if (hide && hide.includes('R')) drop(9, 10);
      if (eye && eye !== 'open') {
        const isEye = ch => ch === 'e' || ch === 'E' || ch === 'y', cells = [];
        for (const r of [7, 8]) for (const c of [4, 7]) if (isEye(rows[r][c])) cells.push([r, c, rows[r][c]]);
        if (cells.some(x => x[1] === 4) && cells.some(x => x[1] === 7)) {
          for (const [r, c] of cells) rows[r][c] = 's';
          if (eye === 'shut') { rows[8][4] = 'd'; rows[8][7] = 'd'; }
          else { const dx = eye === 'L' ? -1 : 1; for (const [r, c, ch] of cells) rows[r][c + dx] = ch; }
        }
      }
      out = PX.fromRows(rows.map(r => r.join('')), charPalette(look, id || undefined));
    } catch (err) { out = getCharSprite(look, id).idle; }
    PX.cache.set(key, out);
    return out;
  },
  // 聊天輪到誰：兩個人共用同一個時鐘
  turn(e) { if (!e) return false; const t = (typeof Life32 !== 'undefined' ? Life32.now() : performance.now() / 1000) + (e.talkOff || 0); return Math.floor(t / 2.4) % 2 === (e.talkSide ? 1 : 0); },
  has(act) { return !!Act55.A[act]; },
  box(act) { return Act55.BOX[act] || (typeof ACT_BOX !== 'undefined' && ACT_BOX[act]) || [-6, 5, -18]; },
  draw(g, e, t) {
    const A = Act55.A[e.act];
    if (!A || !e.look) return false;
    const R = Math.round, k = (((t % A.P) + A.P) % A.P) / A.P;
    const p = Object.assign({ x: 0, y: 0, lx: 0, ly: 0, hx: 0, hy: 0, st: 0, flip: false, shut: false, hide: '', eye: '' }, A.body ? A.body.call(A, k, t, e) : {});
    for (const f of ['x', 'y', 'lx', 'ly', 'hx', 'hy', 'st']) p[f] = R(p[f]) || 0;
    // 防呆：頭與身體不分離、也不過度壓進胸口
    if (p.hx < -1) p.hx = -1; else if (p.hx > 1) p.hx = 1;
    if (p.hy < 0) p.hy = 0; else if (p.hy > 1) p.hy = 1;
    if (!A.sit && p.ly < 0) p.ly = 0;
    const ex = R(e.x), ey = R(e.y), cx = ex + p.x, fy = ey + p.y, ux = cx + p.lx, uy = fy + p.ly, hx = ux + p.hx, hy = uy + p.hy;
    const look = e.look, cloth = look.cloth || '#6a6a6a';
    const put = (ox, oy) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + R(a), oy + R(b), w, h); };
    const sleeve = look.clothS || shade55(cloth, -0.25);
    const sleeveOut = shade55(sleeve, -0.45);
    const cuffCol = look.accent || shade55(cloth, 0.24);
    const d = {
      g, e, t, k, p, look, cx, fy, v: e.v55 || A.def || null,
      skin: look.skin || '#f6d3b3', cloth, sleeve, hair: look.hair || '#2b2230',
      f: put(cx, fy), u: put(ux, uy), h: put(hx, hy),
      al(v) { g.globalAlpha = Math.max(0, Math.min(1, v)); },
      ln(c, a0, b0, a1, b1, base) {
        const P = base === 'f' ? d.f : d.u;
        a0 = R(a0); b0 = R(b0); a1 = R(a1); b1 = R(b1);
        const dx = Math.abs(a1 - a0), sx = a0 < a1 ? 1 : -1, dy = -Math.abs(b1 - b0), sy = b0 < b1 ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;) { P(c, a0, b0); if ((a0 === a1 && b0 === b1) || n++ > 64) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; a0 += sx; } if (e2 <= dx) { err += dx; b0 += sy; } }
      },
      ray(c, a, b, deg, l0, l1, base) { const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); d.ln(c, a + cs * l0, b + sn * l0, a + cs * l1, b + sn * l1, base); },
      arm(side, a, b, hand) {
        if (typeof armReach === 'function') [a, b] = armReach(side, a, b);
        else {
          const sx0 = side === 'L' ? -4 : 3, sy0 = -7, dx0 = a - sx0, dy0 = b - sy0, L0 = Math.hypot(dx0, dy0);
          if (L0 > 4) { a = R(sx0 + dx0 / L0 * 4); b = R(sy0 + dy0 / L0 * 4); }
        }
        a = R(a); b = R(b);
        const sx = side === 'L' ? -4 : 3, sy = -7;
        d.ln(sleeveOut, sx, sy + 1, a, b + 1);
        d.ln(cloth, sx, sy, a, b);
        const dist = Math.max(Math.abs(a - sx), Math.abs(b - sy));
        if (dist >= 2) {
          const wx = R(sx + (a - sx) * (dist - 1) / dist), wy = R(sy + (b - sy) * (dist - 1) / dist);
          d.u(cuffCol, wx, wy);
        }
        d.u(hand || d.skin, a, b);
        return [a, b];
      },
    };
    const lie = !!A.lie, inv = !!A.inv, sit = A.sit || '';
    // 影子
    g.fillStyle = lie ? 'rgba(0,0,0,0.14)' : 'rgba(0,0,0,0.26)';
    g.fillRect(cx - (lie ? 7 : sit ? 6 : 4), ey - 1, lie ? 14 : sit ? 12 : 8, 2);
    g.save();
    if (p.flip) { g.translate(cx * 2, 0); g.scale(-1, 1); }
    try {
      if (A.back) A.back(d);
      const spr = Act55.spr(look, e.id, p.hide, p.shut ? 'shut' : p.eye);
      const sx = cx - 6, sy = fy - 18;
      if (lie) {
        g.save(); g.translate(cx, fy - 6); g.rotate(-Math.PI / 2); g.drawImage(spr, -6, -9); g.restore();
      } else if (inv) {
        // 倒立：整張圖上下顛倒並貼地 2px（消除原頂部 2px 留白，頭不懸空、手臂比例緊湊）
        g.save(); g.translate(0, fy * 2 - 16); g.scale(1, -1);
        const kk = p.kick ? 1 : 0;
        g.drawImage(spr, 0, 0, 12, 16, sx, sy, 12, 16);
        g.drawImage(spr, 0, 16, 6, 2, sx - kk, sy + 16 + kk, 6, 2);
        g.drawImage(spr, 6, 16, 6, 2, sx + 6 + (1 - kk), sy + 16 + (1 - kk), 6, 2);
        g.restore();
      } else if (sit) {
        // 坐著：只畫頭和上半身（第 0–13 列），腿另外畫
        g.drawImage(spr, 0, 10, 12, 4, sx + p.lx, sy + 10 + p.ly, 12, 4);
        g.drawImage(spr, 0, 0, 12, 10, sx + p.lx + p.hx, sy + p.ly + p.hy, 12, 10);
        if (sit === 'cross') {
          const P = look.pants || '#3a2a20', Pd = shade55(P, -0.3);
          d.f(P, -6, -2, 12, 1); d.f(Pd, -5, -1, 10, 1);
          d.f(shade55(P, 0.25), -6, -2, 2, 1); d.f(shade55(P, 0.25), 4, -2, 2, 1);
          d.f('#2a1a14', -2, -1, 2, 1); d.f('#2a1a14', 0, -1, 2, 1);
        }
      } else {
        if (p.st) { g.drawImage(spr, 0, 16, 6, 2, sx - p.st, sy + 16, 6, 2); g.drawImage(spr, 6, 16, 6, 2, sx + 6 + p.st, sy + 16, 6, 2); }
        else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
        g.drawImage(spr, 0, 10, 12, 6, sx + p.lx, sy + 10 + p.ly, 12, 6);
        g.drawImage(spr, 0, 0, 12, 10, sx + p.lx + p.hx, sy + p.ly + p.hy, 12, 10);
      }
      if (A.front) A.front.call(A, d);
    } catch (err) { }
    g.restore();
    g.globalAlpha = 1;
    if (A.top) { try { A.top.call(A, d); } catch (err) { } g.globalAlpha = 1; }
    return true;
  },
  // —— 走路時手上拿的東西（畫在走路貼圖上，已隨人物轉向） ——
  carry(g, e, bob) {
    const x = Math.round(e.x), y = Math.round(e.y) - bob;
    const px = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    switch (e.wprop) {
      case 'box':    // 雙手抱在胸前（不再浮在頭頂外）
        px('#6a4a2a', -4, -11, 8, 5); px('#9a6a3a', -3, -10, 6, 3); px('#c89050', -3, -10, 6, 1);
        px(e.look.skin || '#f6d3b3', -5, -9, 1, 2); px(e.look.skin || '#f6d3b3', 4, -9, 1, 2);
        break;
      case 'pole':   // 扁擔挑兩個籮筐
        px('#8a6a3a', -11, -13, 22, 1);
        for (const s of [-1, 1]) { const bx = s < 0 ? -12 : 9; px('#6a4a2a', bx + 1, -12, 1, 4); px('#b08848', bx - 1, -8 + bob, 5, 4); px('#8a6630', bx - 1, -5 + bob, 5, 1); px('#7ad050', bx, -9 + bob, 3, 1); }
        break;
      case 'tray':   px('#5a3418', -1, -10, 8, 1); px('#8a5a30', 0, -11, 6, 1); px('#f4ecd8', 1, -13, 3, 2); px('#e0a040', 4, -13, 2, 2); px('#ffffff', 2, -14); break;
      case 'basket': px('#b08848', 3, -9, 5, 4); px('#8a6630', 3, -6, 5, 1); px('#6a4a2a', 4, -11, 3, 1); px('#7ad050', 4, -10, 1, 1); px('#e04a3a', 6, -10); break;
      case 'fish':   px('#8a7850', 3, -10, 4, 5); px('#6a5838', 3, -6, 4, 1); px('#9ac0d8', 4, -12, 1, 2); break;
      case 'book':   px('#3a4a8a', -3, -10, 6, 3); px('#f4ecd8', -2, -10, 4, 2); break;
      case 'lantern':px('#5a3a1a', 5, -14, 1, 3); px('#d83a2a', 4, -11, 3, 4); px('#ffd070', 5, -10, 1, 2); break;
      case 'bucket': px('#8a6030', 4, -8, 4, 4); px('#5a3a18', 4, -8, 4, 1); px('#8ad0ff', 5, -8, 2, 1); break;
      case 'bell':   px('#5a3a1a', 5, -12, 1, 3); px('#c8a040', 4, -9, 3, 3); break;
      default: break;
    }
  },
});
function shade55(c, v) { return typeof PX !== 'undefined' && PX.shade ? PX.shade(c, v) : c; }
