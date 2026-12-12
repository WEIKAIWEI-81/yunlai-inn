// ============================================================
//  v44b：
//   1. 經營時的工作動作：掌勺照菜的種類有不同的動作（翻鍋、攪湯、掀蒸籠、搧炭火、擀麵、拉麵、撒糖、沖茶），
//      清掃擦桌子，站櫃檯打算盤。用的是 v32anim 的動作畫法（Life32.ACTS），道具畫在灶台上。
//   2. 手機版：往下捲之後，右下角出現「回到最上面」的小按鈕。
//   3. 劇情頁：做完的支線先收成一行，點「展開」才看過程。
// ============================================================
(function () {
  if (typeof window === 'undefined') return;
  const R = Math.round, PI = Math.PI;
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));

  // ---------- 1. 工作動作 ----------
  //  座標以腳底為原點，人是 x -6..5、y -18..0。掌勺的人站在灶台左邊，灶面大約在 x 11..20、y -10 上下。
  //  身體前傾時（p.lx）道具要扣回來，才不會跟著人晃。
  const steam = (d, x, y, n, sp) => {      // 往上飄的白煙
    for (let i = 0; i < n; i++) {
      const q = ((d.t * (sp || 0.6)) + i / n) % 1;
      d.al(0.6 * (1 - q)); d.u('#ffffff', x + i * 2 + R(Math.sin(q * 6 + i) * 1), y - R(q * 7));
    }
    d.al(1);
  };
  const fire = (d, x, y, w) => {            // 灶口的火苗
    const f = Math.floor(d.t * 8);
    for (let i = 0; i < w; i++) if ((f + i * 3) % 4 < 2) d.u((f + i) % 3 ? '#ff8030' : '#ffd060', x + i, y - ((f + i) % 3 === 0 ? 1 : 0));
  };
  const WORK = {
    // v55：手臂固定長度，鍋碗都挪到胸前手搆得到的地方
    // 炒菜：翻鍋，菜料在空中翻個身，火苗竄上來
    k_wok: {
      P: 1.2,
      body(k) { return { hide: 'R', lx: k > 0.15 && k < 0.35 ? 1 : 0 }; },
      front(d) {
        const k = d.k, up = k > 0.15 && k < 0.35 ? 2 : 0, lx = d.p.lx, X = 9 - lx, Y = -9 - up;
        const [hx, hy] = armReach('R', X - 1, Y + 1);
        d.ln('#6a4a2a', hx, hy, X, Y + 1);
        d.u('#d8d8e4', X, Y, 7, 1); d.u('#6a6a78', X, Y + 1, 7, 1); d.u('#4a4a56', X + 1, Y + 2, 5, 1);
        d.arm('R', hx, hy);
        const F = ['#7ad050', '#f08a3a', '#fff4dc', '#e04a3a'];
        for (let i = 0; i < 4; i++) {
          const u = (k - 0.18 - i * 0.03) / 0.5;
          if (u > 0 && u < 1) d.u(F[i], X + 1 + i + R((i - 1.5) * Math.sin(u * PI) * 1.2), Y - R(4 * u * (1 - u) * 8));
          else d.u(F[i], X + 1 + i, Y - 1);
        }
        if (up) { d.u('#ffd060', X + 2, Y + 4); d.u('#ff8030', X + 4, Y + 3); d.u('#ff5020', X + 3, Y + 4); d.u('#ffd060', X + 5, Y + 4); }
        else fire(d, X + 1, Y + 3, 5);
      },
    },
    // 湯羹：砂鍋裡攪長勺，熱氣往上冒，攪一陣舀起來嚐一口
    k_soup: {
      P: 3.2,
      body(k) { return { hide: 'R', hy: k > 0.8 && k < 0.92 ? 1 : 0 }; },
      front(d) {
        const k = d.k, X = 8;
        d.u('#8a5a30', X, -9, 7, 3); d.u('#b88a58', X, -10, 7, 1); d.u('#f0dca0', X + 1, -10, 5, 1); d.u('#5a3a1c', X - 1, -9); d.u('#5a3a1c', X + 7, -9);
        if (k < 0.74) {
          const th = d.t * PI * 2.2, qa = X + 3 + R(Math.cos(th) * 2), [hx, hy] = armReach('R', 6, -11);
          d.ln('#6a4a2a', hx, hy - 1, qa, -10); d.arm('R', hx, hy);
          if (Math.floor(d.t * 4) % 2) d.u('#fff4c8', qa + (Math.cos(th) > 0 ? -1 : 1), -10);
        } else {                                  // 舀一勺湊到嘴邊
          const u = seg(k, 0.74, 0.84) - seg(k, 0.92, 1);
          const [hx, hy] = d.arm('R', R(6 - u * 4), R(-11 + u * 1));
          d.u('#c8c8d0', hx - 1, hy - 1, 2, 1); d.u('#f0dca0', hx - 1, hy - 2);
        }
        steam(d, X + 1, -12, 3, 0.5);
      },
    },
    // 蒸燉：掀開蒸籠蓋往身邊拉，一大團白霧湧出來，再蓋回去
    k_steam: {
      P: 3.4,
      body(k) { return { hide: 'R', hy: k > 0.32 && k < 0.62 ? -1 : 0 }; },
      front(d) {
        const k = d.k, X = 8, open = seg(k, 0.22, 0.32) - seg(k, 0.62, 0.72);
        d.u('#d8b070', X, -9, 7, 3); d.u('#a07a40', X, -8, 7, 1); d.u('#a07a40', X, -6, 7, 1);
        if (open > 0.5) { d.u('#fff8e8', X + 1, -9, 2, 1); d.u('#fff8e8', X + 4, -9, 2, 1); }      // 籠裡的包子
        const lx = X - R(open * 3), ly = -10 - R(open * 2);
        d.u('#c89a58', lx, ly, 7, 1); d.u('#e0b878', lx + 1, ly - 1, 5, 1); d.u('#8a6030', lx + 3, ly - 2);
        d.arm('R', lx - 1, ly);
        if (open > 0.2) {
          const u = seg(k, 0.26, 0.7);
          d.al(0.75 * (1 - u));
          for (let i = 0; i < 6; i++) d.u('#ffffff', X + 1 + (i % 3) * 2 + R(Math.sin(u * 5 + i) * 2), -11 - R(u * (6 + i * 1.5)), i % 2 ? 2 : 1, 1);
          d.al(1);
        } else steam(d, X + 2, -12, 2, 0.4);
      },
    },
    // 燒烤：拿蒲扇搧炭火，火星往上飄，烤得差不多就翻一下肉串
    k_grill: {
      P: 1.6,
      body(k, t) { return { hide: 'R', lx: R(Math.sin(t * PI * 2.5) * 0.6) }; },
      front(d) {
        const k = d.k, lx = d.p.lx, X = 6 - lx, flip = k > 0.7;
        d.u('#3a3a42', X, -7, 8, 1); fire(d, X + 1, -6, 6);
        for (let i = 0; i < 3; i++) { d.u('#d8c090', X + 1 + i * 2, -10, 1, 3); d.u(flip ? '#c8703a' : '#a8502a', X + 1 + i * 2, -9, 1, 2); }
        if (!flip) {
          const [hx, hy] = d.arm('R', 5 + R(Math.sin(d.t * PI * 5) * 1.5) - lx, -4);
          d.u('#e8d8a0', hx + 1, hy - 2, 3, 3); d.u('#c0a868', hx + 2, hy - 1);
        } else d.arm('R', X + 1, -10);
        const q = (d.t * 1.3) % 1;
        d.al(1 - q); d.u('#ffb040', X + 2 + R(Math.sin(q * 9) * 2), -10 - R(q * 6)); d.u('#ffe080', X + 6, -9 - R(((q + 0.5) % 1) * 5)); d.al(1);
      },
    },
    // 點心：案板擋在身前，雙手推擀麵棍，麵皮越擀越大，麵粉揚起來
    k_dough: {
      P: 1.3,
      body(k) { return { hide: 'LR', lx: R(Math.sin(k * PI * 2) * 1), ly: 1 }; },
      front(d) {
        const k = d.k, lx = d.p.lx, Y = -4, s = Math.sin(k * PI * 2), px = -2 + R(s * 1.5) - lx;
        d.u('#e8d8b0', -6, Y, 12, 1); d.u('#c0a878', -6, Y + 1, 12, 1);
        d.u('#fff4dc', -3, Y - 1, 6, 1);
        d.u('#b08050', px, Y - 2, 5, 1); d.u('#8a5a30', px - 1, Y - 2); d.u('#8a5a30', px + 5, Y - 2);
        d.arm('L', px - 1, Y - 3); d.arm('R', px + 5, Y - 3);
        if (s > 0.6) { d.al(0.6); d.u('#ffffff', px + 6, Y - 3); d.u('#ffffff', px + 7, Y - 5); d.al(1); }
      },
    },
    // 飯麵：拉麵。雙手一張一合，麵條越拉越細，再甩進鍋裡
    k_noodle: {
      P: 2,
      body(k) { return { hide: 'LR', y: k > 0.45 && k < 0.55 ? -1 : 0 }; },
      front(d) {
        const k = d.k, X = 9;
        d.u('#3a3a42', X, -7, 6, 3); d.u('#c0c0cc', X, -8, 6, 1); d.u('#e8f0f4', X + 1, -8, 4, 1);
        steam(d, X + 1, -10, 2, 0.5);
        const w = k < 0.5 ? Math.sin(k * PI * 2) : Math.sin((k - 0.5) * PI * 2), sp = R(2 + w * 4);
        const [hl, hy] = d.arm('L', -sp, -9), [hr] = d.arm('R', sp + 1, -9);
        const N = '#ffd870', sag = R(2 + (1 - w) * 2);
        for (let x = hl + 1; x < hr; x++) {
          const u = (x - hl) / (hr - hl), yy = hy + R(Math.sin(u * PI) * sag);
          d.u(N, x, yy); if (k >= 0.5) d.u(N, x, yy + 1 + (x % 2));
        }
      },
    },
    // 甜品：抬手撒糖，糖粒落進碗裡，再攪兩下
    k_sweet: {
      P: 2.4,
      body() { return { hide: 'R' }; },
      front(d) {
        const k = d.k, X = 7;
        d.u('#f4f4f8', X, -6, 6, 1); d.u('#d0d0dc', X + 1, -5, 4, 1); d.u('#f0a0b8', X + 1, -7, 4, 1);
        if (k < 0.62) {
          const [hx, hy] = d.arm('R', 6, -11); d.u(d.skin, hx + 1, hy);
          for (let i = 0; i < 4; i++) { const q = ((d.t * 1.6) + i / 4) % 1; d.u(i % 2 ? '#ffffff' : '#ffe0a0', hx + 1 + (i % 3), hy + 1 + R(q * 3)); }
        } else {
          const qa = X + 2 + R(Math.cos(d.t * PI * 4) * 1.5), [hx, hy] = armReach('R', 6, -9);
          d.ln('#b08050', hx, hy, qa, -7); d.arm('R', hx, hy);
        }
      },
    },
    // 茶酒：提壺高沖，茶湯拉成一條線落進杯裡
    k_tea: {
      P: 2.8,
      body() { return { hide: 'R' }; },
      front(d) {
        const k = d.k, X = 10, pour = seg(k, 0.15, 0.3) - seg(k, 0.68, 0.8);
        d.u('#e8f0e0', X, -6, 4, 2); d.u('#b8c8b0', X + 1, -4, 2, 1);
        const [hx, py] = d.arm('R', 6, R(-8 - pour * 3));
        d.u('#7a4a2a', hx, py - 2, 3, 3); d.u('#5a3018', hx + 1, py - 3); d.u('#7a4a2a', hx + 3, py - 1);
        if (pour > 0.6) { for (let y = py; y <= -7; y++) d.u((y + Math.floor(d.t * 10)) % 2 ? '#c8a050' : '#e0c070', y > py ? hx + 4 : hx + 3, y); d.u('#c8a050', X + 1, -6, 2, 1); }
        if (k > 0.68) steam(d, X + 1, -8, 2, 0.5);
      },
    },
    // 清掃：彎腰拿抹布來回擦
    k_wipe: {
      P: 0.9,
      body(k) { return { hide: 'R', ly: 1, lx: R(Math.sin(k * PI * 2) * 1) }; },
      front(d) {
        const hx = 5 + R(Math.sin(d.k * PI * 2) * 2.5) - d.p.lx;
        d.arm('R', hx, -6); d.u('#f0f0f0', hx, -5, 3, 1); d.u('#c8d0d8', hx + 1, -4, 2, 1);
      },
    },
  };
  // —— 跑堂、雜役、櫃檯、掌勺空檔的動作 ——
  Object.assign(WORK, {
    // 跑堂待命：肩上搭著白巾，隔一陣子拿下來擦擦手
    w_towel: {
      P: 4.6,
      body(k) { return { hide: k > 0.62 ? 'LR' : '', hy: k > 0.62 && k < 0.95 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        if (k <= 0.62) { d.u('#f6f2e6', 3, -9, 2, 4); d.u('#cfc8b4', 3, -5, 2, 1); return; }
        const w = R(Math.sin(d.t * PI * 5) * 1);
        d.arm('L', -2 + w, -5); d.arm('R', 2 - w, -5);
        d.u('#f6f2e6', -1, -5, 3, 2); d.u('#cfc8b4', -1 + (w > 0 ? 1 : 0), -3, 2, 1);
      },
    },
    // 跑堂吆喝：一手攏在嘴邊招呼客人
    w_call: {
      P: 2.4,
      body(k) { return { hide: 'R', lx: k < 0.7 ? 1 : 0, hy: k > 0.15 && k < 0.6 ? -1 : 0 }; },
      front(d) {
        const k = d.k;
        d.u('#f6f2e6', -5, -9, 2, 4); d.u('#cfc8b4', -5, -5, 2, 1);
        if (k < 0.7) {
          d.arm('R', 4, -11);
          if (k > 0.12 && k < 0.6 && Math.floor(d.t * 6) % 2) { d.al(0.8); d.u('#fff8d0', 7, -13); d.u('#fff8d0', 8, -11); d.u('#fff8d0', 7, -9); d.al(1); }
        } else d.arm('R', 5, -5);
      },
    },
    // 雜役掃地：掃帚左右掃，帶起一點灰
    c_sweep: {
      P: 1.5,
      body(k) { return { hide: 'LR', lx: R(Math.sin(k * PI * 2) * 1), ly: 1 }; },
      front(d) {
        const sw = Math.sin(d.k * PI * 2), bx = 6 + R(sw * 3) - d.p.lx;
        d.ln('#c8a060', 0, -9, bx, -1, 'u'); d.arm('L', -1, -8); d.arm('R', 2, -5);
        d.u('#d8b860', bx - 1, -1, 3, 2); d.u('#a88838', bx - 1, 1, 3, 1);
        if (Math.abs(sw) > 0.7) { d.al(0.55); d.u('#e8e0c8', bx + (sw > 0 ? 3 : -3), 0); d.u('#e8e0c8', bx + (sw > 0 ? 4 : -4), -1); d.al(1); }
      },
    },
    // 拉吊籃：抓著繩子一把一把往下拉
    k_pull: {
      P: 0.8,
      body(k) { return { hide: 'R', ly: k < 0.5 ? 0 : 1 }; },
      front(d) {
        const up = d.k < 0.5;
        d.u('#c8b080', 6, -22, 1, 22); d.u('#a08850', 6, -22 + (Math.floor(d.t * 10) % 3), 1, 1); d.u('#a08850', 6, -14 + (Math.floor(d.t * 10) % 3), 1, 1);
        d.arm('R', 6, up ? -11 : -6);
      },
    },
    // 掌勺沒單子：抬袖擦汗，順手搧兩下
    k_rest: {
      P: 5,
      body(k) { return { hide: k > 0.55 ? 'R' : '', hy: k > 0.6 && k < 0.8 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        if (k <= 0.55) return;
        if (k < 0.8) { d.arm('R', 2, -12); d.u(d.sleeve, 1, -13, 3, 1); }
        else { const w = R(Math.sin(d.t * PI * 6) * 1); d.arm('R', 5 + w, -10); d.al(0.5); d.u('#ffffff', 7 + w, -12); d.al(1); }
      },
    },
    // 櫃檯登記：提筆在簿子上寫字，寫幾筆沾一下墨
    d_ledger: {
      P: 2.6,
      body(k) { return { hide: 'R', hy: 1 }; },
      front(d) {
        const k = d.k;
        d.u('#f4ecd4', 2, -4, 5, 3); d.u('#c8b890', 2, -4, 5, 1); d.u('#3a3030', 3, -3, R(seg(k, 0, 0.75) * 3), 1);
        d.u('#2a2428', 8, -4, 2, 2);
        if (k < 0.75) { const [hx, hy] = d.arm('R', 3 + R(seg(k, 0, 0.75) * 3), -5 + (Math.floor(d.t * 7) % 2)); d.u('#5a3a1c', hx, hy - 3, 1, 3); }
        else { const [hx, hy] = d.arm('R', 8, -6); d.u('#5a3a1c', hx, hy - 3, 1, 3); }
      },
    },
    // 櫃檯迎客：拱手欠身
    d_greet: {
      P: 2.2,
      body(k) { const b = Math.sin(seg(k, 0.1, 0.9) * PI); return { hide: 'LR', hy: R(b * 2), ly: R(b * 1) }; },
      front(d) { d.arm('L', -1, -6); d.arm('R', 1, -6); d.u(d.skin, -1, -6, 3, 1); },
    },
  });

  const CAT = { 炒菜: 'k_wok', 湯羹: 'k_soup', 蒸燉: 'k_steam', 燒烤: 'k_grill', 點心: 'k_dough', 飯麵: 'k_noodle', 甜品: 'k_sweet', 茶酒: 'k_tea' };
  const Work44 = {
    CAT,
    actOf(w) {
      if (!w || w.moving || (w.path && w.path.length) || (w.carry && w.carry.length)) return null;
      const t = w.task;
      if (t && t.type === 'cook' && t.order && w.home && w.x === w.home.x && w.y === w.home.y) { const r = RECIPE[t.order.rid]; return (r && CAT[r.cat]) || 'k_wok'; }
      if (t && t.type === 'clean') return 'k_wipe';
      if (t && t.type === 'pull') return 'k_pull';
      const home = w.home && Math.abs(w.x - w.home.x) <= 1 && Math.abs(w.y - w.home.y) <= 1;
      if (w.job === 'desk' && home) {
        const ps = (typeof Sim !== 'undefined' && Sim.parties) || [];
        if (ps.some(p => p.state === 'checkin')) return 'd_ledger';
        if (ps.some(p => p.state === 'toDesk' || p.state === 'arrive' || p.state === 'queue')) return 'd_greet';
        return 'abacus';
      }
      if (t && t.type !== 'plates') return null;
      const slice = Math.floor(((typeof ANIM !== 'undefined' ? ANIM.t : 0) + (w.phase0 || 0)) / 7) % 3;
      if (w.job === 'waiter' && (home || (t && t.type === 'plates'))) return slice === 0 ? 'w_call' : 'w_towel';
      if (w.job === 'cleaner' && home) return 'c_sweep';
      if (w.job === 'cook' && home && !t) return 'k_rest';
      return null;
    },
    mark(sim) {
      const on = sim.active && typeof Game !== 'undefined' && Game.phase === 'business';
      Work44.on = !!on;
      for (const w of (sim.workers || [])) { const a = on ? Work44.actOf(w) : null; if (a || (w.act && w._act44)) { w.act = a; w._act44 = !!a; } }
    },
    // 走動時身上的行頭：跑堂肩上的白巾、端菜的托盤；雜役扛著掃帚
    prop(g, e) {
      if (!Work44.on || !e || !e.job || e.party || (e.alpha != null && e.alpha < 1)) return;
      const carrying = e.carry && e.carry.length;
      if (!e.moving && !carrying) return;   // 站著的時候由動作自己畫
      const sp = (typeof Sim !== 'undefined' && Sim.speed) || 1;
      const step = Math.floor(((typeof ANIM !== 'undefined' ? ANIM.t : 0) + (e.phase0 || 0)) * (sp >= 2 ? 6 : 4)) % 2;
      const bob = e.moving ? step : 0, x = Math.round(e.x), y = Math.round(e.y) - bob;
      const px = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
      if (e.job === 'waiter') {
        px('#f6f2e6', -5, -9, 2, 4); px('#cfc8b4', -5, -5, 2, 1);
        if (carrying) {
          const n = e.carry.length, w = 8 + (n - 1) * 5, x0 = -4 - (n - 1) * 2;
          px('#5a3418', x0 - 1, -19, w + 2, 1); px('#8a5a30', x0, -20, w, 1);
          const sl = (e.look && (e.look.clothS || e.look.cloth)) || '#6a6a6a';
          px(sl, 4, -17, 1, 9); px((e.look && e.look.skin) || '#f6d3b3', 4, -18, 1, 1);
        }
      } else if (e.job === 'cleaner' && !carrying) {
        for (let i = 0; i < 12; i++) px('#c8a060', 3 + Math.round(i * 0.28), -6 - i, 1, 1);
        px('#d8b860', 5, -20, 3, 2); px('#a88838', 5, -21, 3, 1);
      }
    },
  };
  window.Work44 = Work44;

  // ---------- 2. 手機版：回到最上面 ----------
  const Top44 = {
    el: null,
    mobile() { return typeof Mob42 !== 'undefined' ? Mob42.portrait() : (typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches); },
    sync() {
      const b = Top44.el; if (!b) return;
      const covered = typeof Mob42 !== 'undefined' && Mob42.covered();
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      b.classList.toggle('show', Top44.mobile() && !covered && y > 260);
      b.classList.toggle('up', !!document.querySelector('.fs29-btn'));
    },
    install() {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'top44'; b.setAttribute('aria-label', '回到最上面'); b.innerHTML = '<i></i>';
      b.addEventListener('click', () => {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
        // 有些瀏覽器不會跑平滑捲動，過一下還沒到頂就直接跳上去
        setTimeout(() => { if ((window.scrollY || document.documentElement.scrollTop || 0) > 4) { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; } Top44.sync(); }, 650);
      });
      document.body.appendChild(b); Top44.el = b;
      window.addEventListener('scroll', Top44.sync, { passive: true });
      window.addEventListener('resize', Top44.sync);
      setInterval(Top44.sync, 500);
    },
  };

  // ---------- 菜譜：過濾和排序 ----------
  //  ・第一列是「顯示哪些」：全部、可做、時令、拿手
  //  ・第二列三個選單：菜系、種類、排序（自己畫的，不用瀏覽器的下拉選單）；旁邊的箭頭切換由低到高或由高到低
  //  ・三種條件一起算
  const Mf44 = {
    st: { show: '', cu: '', cat: '', sort: 'tier', dir: 1 },
    open: '',          // 現在打開的是哪一個選單（cu｜cat｜sort）
    SORTS: [['tier', '品級'], ['price', '價格'], ['diff', '難度'], ['mastery', '熟練度'], ['n', '可做份數']],
    likes() { return [...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])]; },
    val(id, k) {
      const r = RECIPE[id];
      if (k === 'price') return Sim.price(id);
      if (k === 'diff') return r.diff || r.tier;
      if (k === 'mastery') return (G.recipes[id] && G.recipes[id].mastery) || 0;
      if (k === 'n') return State.servings(id);
      return r.tier;
    },
    okShow(id, v, likes) {
      if (v === 'can') return State.servings(id) > 0;
      if (v === 'season') return RECIPE[id].tags.some(t => likes.includes(t));
      if (v === 'spec') return !!State.bestSpecCook(id);
      return true;
    },
    list() {
      const S = Mf44.st, likes = Mf44.likes();
      const ids = Object.keys(G.recipes).filter(id => RECIPE[id] && Mf44.okShow(id, S.show, likes) && (!S.cu || RECIPE[id].cuisine === S.cu) && (!S.cat || RECIPE[id].cat === S.cat));
      const base = (a, b) => RECIPE[a].tier - RECIPE[b].tier || RECIPE[a].price - RECIPE[b].price;
      return ids.sort((a, b) => (Mf44.val(a, S.sort) - Mf44.val(b, S.sort)) * S.dir || base(a, b));
    },
    bar() {
      const S = Mf44.st, all = Object.keys(G.recipes).filter(id => RECIPE[id]), likes = Mf44.likes();
      const cntS = (v) => all.filter(id => Mf44.okShow(id, v, likes)).length;
      const chip = (v, label, n) => `<button class="fchip ${S.show === v ? 'on' : ''}" data-act="mf44" data-k="show" data-v="${v}">${label}${n != null ? `<small>${n}</small>` : ''}</button>`;
      const cus = CUISINE_ORDER.filter(k => all.some(id => RECIPE[id].cuisine === k));
      const cats = DISH_CATS.filter(c => all.some(id => RECIPE[id].cat === c));
      if (S.cu && !cus.includes(S.cu)) S.cu = '';
      if (S.cat && !cats.includes(S.cat)) S.cat = '';
      // 自己畫的選單：一顆按鈕寫著現在選的，點了在下面展開清單
      const dd = (k, label, opts) => {
        const cur = opts.find(o => o[0] === S[k]) || opts[0], on = Mf44.open === k;
        const menu = on ? `<div class="mf44-menu" role="listbox">${opts.map(([v, name, n]) => `<button class="mf44-opt ${v === S[k] ? 'on' : ''}" role="option" data-act="mf44" data-k="${k}" data-v="${v}">${name}${n != null ? `<small>${n}</small>` : ''}</button>`).join('')}</div>` : '';
        return `<span class="mf44-dd ${on ? 'open' : ''}"><span class="mf44-lab">${label}</span><button class="mf44-pick ${S[k] && k !== 'sort' ? 'set' : ''}" data-act="mf44" data-k="open" data-v="${k}" aria-expanded="${on}">${cur[1]}<i></i></button>${menu}</span>`;
      };
      return `<div class="mf44">
        <div class="mf44-row">${chip('', '全部', all.length)}${chip('can', '可做', cntS('can'))}${chip('season', '時令', cntS('season'))}${chip('spec', '拿手', cntS('spec'))}</div>
        <div class="mf44-row sel">
          ${dd('cu', '菜系', [['', '全部', all.length], ...cus.map(k => [k, k, all.filter(id => RECIPE[id].cuisine === k).length])])}
          ${dd('cat', '種類', [['', '全部', all.length], ...cats.map(c => [c, c, all.filter(id => RECIPE[id].cat === c).length])])}
          ${dd('sort', '排序', Mf44.SORTS.map(([k, n]) => [k, n, null]))}
          <button class="mf44-dir ${S.dir < 0 ? 'desc' : ''}" data-act="mf44" data-k="dir" title="${S.dir < 0 ? '由高到低' : '由低到高'}" aria-label="${S.dir < 0 ? '由高到低' : '由低到高'}"><i></i></button>
        </div>
      </div>`;
    },
    wrap(html) {
      const t = document.createElement('template'); t.innerHTML = html;
      const fc = t.content.querySelector('.fchips'), grid = t.content.querySelector('.rgrid');
      if (!fc || !grid) return html;
      const ids = Mf44.list();
      const bar = document.createElement('div'); bar.innerHTML = Mf44.bar(); fc.replaceWith(bar.firstElementChild);
      grid.innerHTML = ids.map(id => UI.recipeCard(id, G.menu.includes(id))).join('') || '<p class="hint">沒有符合條件的菜</p>';
      return t.innerHTML;
    },
    set(k, v) {
      const S = Mf44.st;
      if (k === 'open') Mf44.open = Mf44.open === v ? '' : v;
      else {
        if (k === 'dir') S.dir = -S.dir; else S[k] = v || '';
        if (k === 'sort') S.dir = (v === 'tier' || v === 'diff') ? 1 : -1;   // 品級、難度先看低的；價格、熟練度、份數先看高的
        Mf44.open = '';
      }
      if (typeof UI !== 'undefined' && UI.renderTabBody) UI.renderTabBody();
    },
  };
  window.Mf44 = Mf44;

  // ---------- 3. 做完的支線先收起來 ----------
  const Fold44 = {
    open: new Set(),
    key(card) { const b = card.querySelector('.q-title b'); return b ? b.textContent.trim() : ''; },
    decorate(root) {
      if (!root) return;
      root.querySelectorAll('.quest.side.done').forEach(card => {
        const k = Fold44.key(card), h = card.querySelector('.q-title'); if (!k || !h) return;
        const isOpen = Fold44.open.has(k);
        card.classList.add('fold44'); card.classList.toggle('open44', isOpen);
        let btn = card.querySelector('.q-fold44');
        if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'q-fold44'; card.querySelector('.q-head').appendChild(btn); }
        if (!btn.firstElementChild) btn.innerHTML = '<i></i>';
        btn.setAttribute('aria-label', isOpen ? '收起' : '展開'); btn.title = isOpen ? '收起' : '展開';
      });
    },
    all() {
      Fold44.decorate(document.getElementById('tab-body'));
      Fold44.decorate(document.querySelector('#panel .night-panel'));
    },
  };
  window.Fold44 = Fold44;

  const install = () => {
    // 動作登記到 Life32
    if (typeof Life32 !== 'undefined' && Life32.ACTS) for (const k in WORK) if (!Life32.ACTS[k]) Life32.ACTS[k] = WORK[k];
    if (typeof Sim !== 'undefined' && Sim.draw && typeof Life32 !== 'undefined') {
      const dr0 = Sim.draw;
      Sim.draw = function () { try { Work44.mark(this); } catch (e) { } return dr0.apply(this, arguments); };
    }
    if (typeof Sim !== 'undefined' && Sim.drawEntity) {
      const de0 = Sim.drawEntity;
      Sim.drawEntity = function (g, e) { const out = de0.apply(this, arguments); try { Work44.prop(g, e); } catch (err) { } return out; };
    }
    try { Top44.install(); } catch (e) { }
    if (typeof UI !== 'undefined' && UI.tabMenu) {
      const tm0 = UI.tabMenu;
      UI.tabMenu = function () { UI.cuFilter = ''; const html = tm0.apply(this, arguments); try { return Mf44.wrap(html); } catch (e) { return html; } };
      const act0 = UI.act;
      if (act0) UI.act = function (a, ds) { if (a === 'mf44') return Mf44.set(ds.k, ds.v); return act0.apply(this, arguments); };
      // 點到選單外面就收起來
      document.addEventListener('click', (e) => { if (!Mf44.open || (e.target.closest && e.target.closest('.mf44-dd'))) return; Mf44.open = ''; if (document.querySelector('.mf44-menu') && UI.renderTabBody) UI.renderTabBody(); });
    }
    if (typeof UI !== 'undefined' && UI.renderTabBody) {
      const tb0 = UI.renderTabBody;
      UI.renderTabBody = function () { const out = tb0.apply(this, arguments); try { if (UI.tab === 'story') Fold44.decorate(document.getElementById('tab-body')); } catch (e) { } return out; };
    }
    if (typeof Night42 !== 'undefined') {
      for (const fn of ['decorate', 'refresh']) {
        if (typeof Night42[fn] !== 'function') continue;
        const f0 = Night42[fn];
        Night42[fn] = function () { const out = f0.apply(this, arguments); try { Fold44.decorate(document.querySelector('#panel .night-panel')); } catch (e) { } return out; };
      }
    }
    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('.q-fold44'); if (!btn) return;
      e.stopPropagation();
      const card = btn.closest('.quest'), k = card && Fold44.key(card); if (!k) return;
      if (Fold44.open.has(k)) Fold44.open.delete(k); else Fold44.open.add(k);
      card.classList.toggle('open44', Fold44.open.has(k)); btn.setAttribute('aria-label', Fold44.open.has(k) ? '收起' : '展開'); btn.title = Fold44.open.has(k) ? '收起' : '展開';
    }, true);
  };
  window.addEventListener('load', () => setTimeout(install, 40));
})();
