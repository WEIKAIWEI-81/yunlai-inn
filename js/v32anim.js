// ============================================================
//  v32：每個人的待機動作、戰鬥動作，晚上在大堂的位置與小動作（資料在 v32life.js 的 LIFE）
//  v33：晚上的小動作改成「招牌動作」——身體會動（踏步、轉身、彎腰、點頭、閉眼），手上拿著道具
// ============================================================
// v55：手臂固定長度。從肩膀到手最多 ARM_MAX 格（Ｑ版 12×18 角色手短，4 格為自然伸展上限）
const ARM_MAX = 4;
function armReach(side, a, b) {
  const sx = side === 'L' ? -4 : 3, sy = -7, dx = a - sx, dy = b - sy, L = Math.hypot(dx, dy);
  if (L <= ARM_MAX) return [Math.round(a), Math.round(b)];
  return [Math.round(sx + dx / L * ARM_MAX), Math.round(sy + dy / L * ARM_MAX)];
}
// 晚上大堂的位置（場景座標，腳底那一點）
const NIGHT_SPOTS = {
  kitchen: [{ x: 270, y: 88 }, { x: 290, y: 122 }, { x: 270, y: 152 }, { x: 296, y: 154 }],
  counter: [{ x: 226, y: 70 }, { x: 226, y: 92 }, { x: 226, y: 114 }, { x: 226, y: 136 }],
  desk:    [{ x: 79, y: 153 }, { x: 106, y: 160 }],
  stairs:  [{ x: 30, y: 84 }, { x: 22, y: 64 }],
  window:  [{ x: 108, y: 56 }, { x: 166, y: 56 }, { x: 136, y: 58 }, { x: 196, y: 57 }],
  door:    [{ x: 46, y: 168 }, { x: 26, y: 150 }],
  corner:  [{ x: 152, y: 172 }, { x: 118, y: 172 }, { x: 204, y: 170 }, { x: 16, y: 124 }],
  open:    [{ x: 150, y: 96 }, { x: 110, y: 130 }, { x: 196, y: 132 }],   // v34：要空間的動作（練劍、彩帶、打拳）
};

// v34：夜裡不讓人疊在一起
//  ACT_BOX：每個動作含道具的範圍 [左, 右, 上]（腳底為原點；人本身是 -6..5、-18..0）
const ACT_BOX = {
  spice: [-12, 7, -24], gobble: [-5, 8, -17], pound: [-7, 5, -16], pipa: [-7, 10, -26], punch: [-12, 16, -16],
  lantern: [-10, 11, -26], ribbon: [-16, 13, -18], beads: [-5, 4, -16], carve: [-9, 6, -18], foxfire: [-10, 10, -18],
  doze: [-5, 10, -26], wok: [-5, 14, -18], halberd: [-10, 8, -19], sprout: [-6, 12, -19], abacus: [-6, 5, -18],
  mirror: [-6, 16, -19], bow: [-11, 5, -16], sword: [-20, 19, -20], net: [-7, 26, -17], gavel: [-10, 8, -18],
  jar: [-6, 11, -16], ruler: [-6, 10, -17], hourglass: [-6, 6, -21], brew: [-5, 14, -17], stir: [-7, 5, -16],
  forge: [-5, 13, -18], juggle: [-7, 6, -23], gear: [-6, 9, -17], fu: [-7, 11, -26], taste: [-9, 8, -20],
  cool: [-20, 16, -24], stars: [-8, 11, -34], bell: [-6, 15, -17],
};
const NightPlace = {
  box(act) { const b = ACT_BOX[act] || [-6, 5, -18]; return { l: Math.min(-6, b[0]), r: Math.max(5, b[1]), t: Math.min(-18, b[2]) }; },
  // 甲的整個範圍碰到乙的身體、或乙的範圍碰到甲的身體，就算疊到（道具和道具交錯不算）
  hit(a, b) {
    const body = e => ({ l: e.x - 6, r: e.x + 5, t: e.y - 18, b: e.y + 1 });
    const full = e => ({ l: e.x + e.bx.l, r: e.x + e.bx.r, t: e.y + e.bx.t, b: e.y + 2 });
    const ov = (p, q) => p.l <= q.r + 1 && q.l <= p.r + 1 && p.t <= q.b && q.t <= p.b;
    return ov(full(a), body(b)) || ov(body(a), full(b));
  },
  // 腳底站不站得下：牆、樓梯、櫃檯、櫃臺桌、門口、灶、桌椅
  free(x, y, tables, stoves) {
    if (y < 60 || y > 176 || x < 14 || x > 300) return false;
    if (x > 222 && x < 252) return false;                       // 出菜櫃檯
    if (x < 46 && y < 96) return false;                         // 樓梯
    if (x < 20 && y > 98 && y < 154) return false;              // 左邊的柱子
    if (x > 56 && x < 102 && y > 146 && y < 176) return false;  // 櫃臺桌
    if (x > 14 && x < 48 && y > 164) return false;              // 門口
    if (x >= 252) {                                             // 廚房：灶前不站人
      if (x > 290) return false;
      for (let i = 0; i < stoves; i++) { const sy = SCENE.stoves[i].y; if (x > 278 && y > sy - 6 && y < sy + 18) return false; }
      return true;
    }
    return !this.onTable(x, y, tables);
  },
  onTable(x, y, tables) {
    for (const t of tables) {
      const E = typeof Table35 !== 'undefined' ? Table35.ext(t) : t.seats >= 4 ? { hw: 23, top: -12, bot: 18 } : { hw: 20, top: -7, bot: 11 };
      if (Math.abs(x - t.x) <= E.hw && y >= t.y + E.top && y <= t.y + E.bot) return true;
    }
    return false;
  },
  grid(tables, stoves) {
    const out = [];
    for (let y = 60; y <= 176; y += 2) for (let x = 14; x <= 300; x += 3) if (this.free(x, y, tables, stoves)) out.push({ x, y });
    return out;
  },
  // people：[{ id, spot, act }]，照順序排；先讓每個人試自己那一區的位置，剩下的找最近的空地
  place(people, tables, stoves) {
    const seats = [];
    for (let k = 0; k < 8; k++) for (const t of tables) if (k < t.seats) seats.push(Sim.seatPos(t, k));
    const placed = [], pos = new Map();
    const ok = (e) => placed.every(o => !this.hit(e, o));
    const prefs = p => p.spot === 'table' || !NIGHT_SPOTS[p.spot] ? seats : NIGHT_SPOTS[p.spot];
    for (const p of people) {
      const bx = this.box(p.act);
      for (const s of prefs(p)) { const e = { x: s.x, y: s.y, bx }; if (ok(e) && (prefs(p) === seats || !this.onTable(s.x, s.y, tables))) { placed.push(e); pos.set(p, e); break; } }
    }
    const grid = this.grid(tables, stoves);
    for (const p of people) {
      if (pos.has(p)) continue;
      const bx = this.box(p.act), pr = prefs(p);
      const near = s => Math.min(...pr.map(q => Math.hypot(s.x - q.x, (s.y - q.y) * 1.3)));
      const cand = grid.map(s => ({ s, d: near(s) })).sort((u, v) => u.d - v.d);
      let got = null;
      for (const { s } of cand) { const e = { x: s.x, y: s.y, bx }; if (ok(e)) { got = e; break; } }
      if (!got) continue;   // 真的站不下：先回房間
      placed.push(got); pos.set(p, got);
    }
    return pos;
  },
};

// ============================================================
//  招牌動作表
//  座標都以「腳底中心」為原點：a 往右、b 往上是負的。角色 12×18：
//    頭頂 b=-16、眼睛 (-2,-11)(1,-11) 兩格高、嘴 b=-9、肩膀 (-4,-7)(3,-7)、垂手 (-4,-6)(3,-6)、腰帶 b=-5
//  每個動作：P 一輪幾秒；body(k, t) 回傳姿勢；back / front 畫在人後面 / 前面；top 畫在最上層（不跟著翻面）
//  姿勢：x,y 整個人移動；lx,ly 上半身（頭＋身體）相對雙腳；hx,hy 頭相對身體；st 兩腳張開；
//        flip 轉身；shut 閉眼；hide 'L'/'R'/'LR' 把原本垂著的手藏起來（改由 arm() 畫）
//  繪圖：d.f 以腳底為準、d.u 以上半身為準、d.h 以頭為準；d.ln 畫線、d.ray 從一點朝某角度畫、d.arm 畫手臂
// ============================================================
const ACT32 = (() => {
  const R = Math.round, PI = Math.PI;
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  // 關鍵影格：keys = [[k, {...}], ...]，數字以 smoothstep 緩動內插，動作更流暢
  const kf = (keys, k) => {
    let i = 0;
    while (i < keys.length - 1 && keys[i + 1][0] <= k) i++;
    const A = keys[i][1], nx = keys[i + 1];
    if (!nx) return Object.assign({}, A);
    const raw = (k - keys[i][0]) / Math.max(1e-5, nx[0] - keys[i][0]);
    const u = ease(Math.max(0, Math.min(1, raw))), B = nx[1], o = {};
    for (const key in A) o[key] = typeof A[key] === 'number' && typeof B[key] === 'number' ? A[key] + (B[key] - A[key]) * u : A[key];
    return o;
  };
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const wave = (k) => Math.sin(k * PI);   // 0→1→0
  // ♪
  const note = (d, c, a, b) => { d.f(c, a, b, 1, 3); d.f(c, a - 1, b + 2); d.f(c, a + 1, b); };
  // Z
  const zz = (d, c, a, b) => { d.f(c, a, b, 3, 1); d.f(c, a + 1, b + 1); d.f(c, a, b + 2, 3, 1); };
  // 四角星光
  const twinkle = (d, c, a, b, big) => { d.f(c, a, b); if (big) { d.f(c, a - 1, b); d.f(c, a + 1, b); d.f(c, a, b - 1); d.f(c, a, b + 1); } };

  const A = {
    // —— 蘇嵐：耍劍。起勢、舉劍、劈、弓步直刺；回身上撩再刺；收劍 ——
    sword: {
      P: 3.2,
      keys: [
        [0.00, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
        [0.10, { x: 0, lx: 0, st: 0, ra: 4, rb: -10, ang: -100, la: -5, lb: -8, flip: false }],
        [0.19, { x: 1, lx: 1, st: 1, ra: 6, rb: -8, ang: 50, la: -6, lb: -9, flip: false }],
        [0.26, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, ang: 0, la: -6, lb: -9, flip: false }],
        [0.40, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, ang: 0, la: -6, lb: -9, flip: false }],
        [0.46, { x: 0, lx: 0, st: 0, ra: 4, rb: -10, ang: -80, la: -4, lb: -7, flip: true }],
        [0.56, { x: -1, lx: 1, st: 1, ra: 6, rb: -10, ang: -40, la: -6, lb: -6, flip: true }],
        [0.64, { x: -2, lx: 1, st: 1, ra: 7, rb: -8, ang: -8, la: -6, lb: -6, flip: true }],
        [0.76, { x: -2, lx: 1, st: 1, ra: 7, rb: -8, ang: -8, la: -6, lb: -6, flip: true }],
        [0.86, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
        [1.00, { x: 0, lx: 0, st: 0, ra: 4, rb: -6, ang: 95, la: -4, lb: -6, flip: false }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'LR'; return o; },
      front(d) {
        const p = d.p;
        d.arm('L', p.la, p.lb);
        const [ra, rb] = d.arm('R', p.ra, p.rb);
        // 劍光殘影（對齊實際手部座標）
        for (const [dk, al] of [[0.03, 0.25], [0.015, 0.5]]) {
          const q = kf(this.keys, (d.k - dk + 1) % 1);
          if (!!q.flip !== !!p.flip || Math.abs(q.ang - p.ang) < 10) continue;
          d.al(al); d.ray('#bfe4ff', ra, rb, q.ang, 2, 8);
        }
        d.al(1);
        d.ray('#5a3a20', ra, rb, p.ang + 180, 1, 1);
        d.ray('#e8c050', ra, rb, p.ang, 1, 1);
        d.ray('#e4ecf4', ra, rb, p.ang, 2, 7);
        d.ray('#ffffff', ra, rb, p.ang, 8, 8);
        d.u(d.skin, ra, rb);
      },
    },

    // —— 阿蓮：翻鍋。手腕平滑一抖，菜在空中翻個身落回鍋裡 ——
    wok: {
      P: 1.5,
      body(k) { return { hide: 'R', lx: k > 0.14 && k < 0.3 ? 1 : 0, ly: k > 0.66 && k < 0.78 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const lift = k > 0.08 && k < 0.34 ? wave(seg(k, 0.08, 0.34)) : 0;
        const dip = k > 0.64 && k < 0.80 ? wave(seg(k, 0.64, 0.80)) : 0;
        const up = lift > 0.55;
        const [ha, hb] = d.arm('R', R(4 + lift * 1.2), R(-8 - lift * 1.4 + dip * 1.1));
        const W = '#2a2a32', Wl = '#c0c0cc';
        d.u('#6a4a2a', ha + 1, hb);                                   // 鍋柄
        d.u(Wl, ha + 2, hb - 1); d.u(W, ha + 3, hb, 4, 1); d.u('#18181e', ha + 4, hb + 1, 2, 1); d.u(Wl, ha + 7, hb - (up ? 2 : 1));
        if (up) { d.u('#ffd060', ha + 7, hb - 4); d.u('#ff8030', ha + 8, hb - 3); d.u('#ff8030', ha + 6, hb - 3); }
        const F = ['#7ad050', '#f08a3a', '#fff4dc', '#e04a3a'];
        for (let i = 0; i < 4; i++) {
          const u = (k - 0.18 - i * 0.025) / 0.48;
          if (u > 0 && u < 1) d.u(F[i], ha + 3 + i + R((i - 1.5) * wave(u) * 1.4), hb - 1 - R(4 * u * (1 - u) * (7 + (i % 2) * 2)));
          else d.u(F[i], ha + 3 + i, hb - 1);
        }
        if (k > 0.74) { d.al(0.55); d.u('#ffffff', ha + 5 + (k > 0.87 ? 1 : 0), hb - 3 - R((k - 0.74) * 22)); d.al(1); }
      },
    },

    // —— 青苗：掌心催芽。種子冒芽、長葉、開花，花瓣飄走 ——
    sprout: {
      P: 3.4,
      body(k) { return { hide: 'R', y: k > 0.6 && k < 0.66 ? -1 : 0 }; },
      front(d) {
        // 手托到身側，芽從掌心往上長（避開綠衣服，長在背景上才看得清）
        const k = d.k, G = '#3a9a30', Lf = '#8ae060', Pk = '#ff9cc0', a = 5;
        d.arm('R', a, -8); d.u(d.skin, a + 1, -9);
        if (k < 0.16) d.u('#7a5030', a, -9);
        else {
          const n = Math.min(4, 1 + Math.floor((k - 0.16) / 0.07));
          d.u(G, a, -8 - n, 1, n);
          if (k > 0.34) { d.u(Lf, a - 1, -10); d.u(Lf, a + 1, -11); }
          if (k > 0.5 && k < 0.58) d.u(Pk, a, -13);
          if (k >= 0.58 && k < 0.84) { d.u(Pk, a - 1, -13); d.u(Pk, a + 1, -13); d.u(Pk, a, -14); d.u(Pk, a, -12); d.u('#fff070', a, -13); }
          if (k >= 0.84) {
            d.u('#fff070', a, -13);
            const u = seg(k, 0.84, 1);
            d.al(1 - u);
            for (let i = 0; i < 3; i++) d.u(Pk, R(a + u * (5 + i * 2)), R(-13 - u * (4 + i * 2) + Math.sin(u * 9 + i) * 1));
            d.al(1);
          }
          if (k < 0.58 && Math.floor(d.t * 6) % 2) { d.al(0.8); d.u('#e8ffc0', a - 2 + (Math.floor(d.t * 3) % 3) * 2, -10 - (Math.floor(d.t * 6) % 3)); d.al(1); }
        }
      },
    },

    // —— 槐伯：拄著鋤頭打盹。頭慢慢垂下去，猛一點頭醒來，又睡著 ——
    doze: {
      P: 4.4,
      body(k) { const awake = k > 0.74 && k < 0.84; return { hide: 'R', hy: !awake && k > 0.26 ? 1 : 0, ly: !awake && k > 0.5 ? 1 : 0, shut: !awake }; },
      front(d) {
        d.ln('#9a7a4a', 5, -12, 5, -1, 'f');                                   // 鋤柄拄地
        d.f('#8a8a92', 6, -12, 2, 1); d.f('#6a6a72', 7, -11, 1, 2);            // 鋤頭
        d.arm('R', 5, -8);
      },
      top(d) {
        if (!d.p.shut || d.k > 0.74) return;
        const q = (d.t * 0.7) % 2;
        d.al(Math.max(0, 0.9 - q * 0.35)); zz(d, '#c8d4ff', 4 + R(q * 2), -20 - R(q * 3));
        d.al(1);
      },
    },

    // —— 慧明禪師：閉目撥念珠。左手單掌立胸，右手一顆一顆撥 ——
    beads: {
      P: 2.4,
      body() { return { hide: 'LR', shut: true }; },
      front(d) {
        const tick = Math.floor(d.t * 2.5), jig = (d.t * 2.5) % 1 < 0.3 ? 1 : 0;
        d.arm('L', -2, -7); d.u(d.skin, -2, -8); d.u(d.skin, -2, -9);
        // 一串念珠掛在右手上，亮的那顆（母珠）一格一格往下走
        const ring = [[2, -6], [3, -5], [3, -4], [3, -3], [2, -2], [1, -2], [0, -3], [0, -4], [0, -5], [1, -6]];
        ring.forEach(([a, b], i) => d.u(i === (tick + jig) % ring.length ? '#fff0c8' : '#3a120c', a, b));
        d.u('#d84030', 1, -1);
        d.arm('R', 2, -7 + jig);
      },
    },

    // —— 燕無歸：閉眼耍酷。抱臂而立，白髮衣角被風吹著，偶爾一片花瓣飄過 ——
    cool: {
      P: 3.6,
      body() { return { hide: 'LR', shut: true }; },
      back(d) {
        d.u('#c8b070', -7, -13, 2, 1); d.u('#3a4a6a', -7, -16, 1, 3); d.u('#c8b070', -8, -17);   // 背上的劍柄
        const t = d.t;
        for (let i = 0; i < 3; i++) {                                      // 長髮往右飄
          const b0 = -13 + i * 3, n = 3 - (i === 2 ? 1 : 0);
          for (let j = 0; j < n; j++) d.h(d.hair, 5 + j, b0 + R(Math.sin(t * 4.2 - j * 1.3 + i) * 0.8) + (j === n - 1 ? 1 : 0));
        }
      },
      front(d) {
        const t = d.t, S = d.sleeve;
        d.u(S, -4, -6, 8, 1); d.u(PX.shade(S, -0.25), -3, -5, 6, 1);       // 雙臂交抱
        d.u(d.skin, -3, -7); d.u(d.skin, 2, -7);
        d.f(S, 4 + R(Math.sin(t * 5) * 0.6), -3); d.f(S, 5, -2 - (Math.floor(t * 3) % 2));   // 衣角
        // 風
        const w = (t % 3.6) / 0.7;
        if (w < 1) { d.al(0.45); d.f('#e8f0ff', R(-16 + w * 30), -15, 4, 1); d.f('#e8f0ff', R(-20 + w * 30), -4, 3, 1); d.al(1); }
        // 花瓣
        const u = (t % 3.6) / 3.6;
        d.al(Math.min(1, (1 - u) * 3)); d.f('#f4b0c4', R(10 - u * 20 + Math.sin(u * 12) * 2), R(-24 + u * 24)); d.al(1);
      },
    },

    // —— 鍾晚：平滑舉起搖銅鈴，閉眼聽鈴聲散開 ——
    bell: {
      P: 3,
      body(k) { return { hide: 'R', shut: k > 0.34 && k < 0.94 }; },
      front(d) {
        const k = d.k, ring = k < 0.32, sw = ring ? R(Math.sin(d.t * 20)) : 0;
        const u = k < 0.06 ? ease(seg(k, 0, 0.06)) : k < 0.30 ? 1 : k < 0.42 ? 1 - ease(seg(k, 0.30, 0.42)) : 0;
        const [ha, hb] = d.arm('R', 5, R(lerp(-8, -10, u)));
        d.u('#6a4a20', ha, hb + 1);
        d.u('#f0c45a', ha - 1, hb + 2, 3, 1); d.u('#c8861a', ha - 1 + sw, hb + 3, 3, 1);
        if (ring) d.u('#4a3010', ha + sw, hb + 4);
        if (k > 0.04 && k < 0.75) for (let j = 0; j < 3; j++) {
          const r = Math.floor((k - 0.04) * 20) - j * 4; if (r < 2 || r > 11) continue;
          const cb = hb + 2;
          d.al(Math.max(0.15, 0.85 - r * 0.07));
          d.u('#f8e0a0', ha + r, cb - 2); d.u('#f8e0a0', ha + r + 1, cb - 1, 1, 3); d.u('#f8e0a0', ha + r, cb + 2);
          d.u('#f8e0a0', ha - 1, cb - r - 1, 3, 1);
        }
        d.al(1);
      },
    },

    // —— 白芷：搗藥。藥杵平滑舉起、俐落落下，藥渣蹦出來 ——
    pound: {
      P: 1.1,
      body(k) { return { hide: 'R', ly: k > 0.50 && k < 0.64 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const ph = k < 0.42 ? ease(seg(k, 0, 0.42)) * 2.2 : k < 0.50 ? (1 - seg(k, 0.42, 0.50)) * 2.2 : 0;
        const py = R(ph);
        d.u('#6a6a72', -2, -5); d.u('#6a6a72', 2, -5); d.u('#4a9a30', -1, -5, 3, 1);
        d.u('#55555e', -2, -4, 5, 1); d.u('#3e3e46', -1, -3, 3, 1);
        d.u('#8a5a30', 0, -8 - py, 1, 4); d.u('#a87a48', 0, -8 - py);
        d.arm('R', 1, -7 - py);
        if (k > 0.5 && k < 0.85) {
          const u = seg(k, 0.5, 0.85), h = Math.sin(u * PI);
          d.u('#8ad060', -2 - R(u * 3), -6 - R(h * 4)); d.u('#6ab040', 3 + R(u * 3), -6 - R(h * 3));
        }
      },
    },

    // —— 呂布：舞方天畫戟。胸前轉兩圈，平滑往身邊一插，挺胸亮相 ——
    halberd: {
      P: 3.4,
      body(k) { return { hide: 'LR', ly: k > 0.54 && k < 0.62 ? 1 : 0, y: k > 0.66 && k < 0.72 ? -1 : 0 }; },
      ji(d, ga, gb, ang) {
        const r = ang * PI / 180, c = Math.cos(r), s = Math.sin(r);
        const P = (l, w) => [ga + c * l - s * w, gb + s * l + c * w];
        d.ln('#7a3a1a', ...P(-7, 0), ...P(6, 0));
        d.ln('#eef2f6', ...P(7, 0), ...P(9, 0));
        d.u('#eef2f6', ...P(7, 1)); d.u('#eef2f6', ...P(6, 2)); d.u('#eef2f6', ...P(7, -1)); d.u('#eef2f6', ...P(6, -2));
        d.u('#e83a2a', ...P(5, 0)); d.u('#e83a2a', ...P(5, 1));
      },
      front(d) {
        const k = d.k;
        if (k < 0.5) {
          const ang = k / 0.5 * 720 - 90;
          for (const [da, al] of [[36, 0.15], [18, 0.32]]) { d.al(al); this.ji(d, -1, -8, ang - da); }
          d.al(1);
          d.arm('L', -2, -8); d.arm('R', 0, -8);
          this.ji(d, -1, -8, ang);
        } else {
          const u = ease(seg(k, 0.5, 0.58));
          d.arm('L', -4, -6);
          const gx = R(lerp(-1, 5, u));
          this.ji(d, gx, -8, -90);
          d.arm('R', gx, -9);
          if (k > 0.55 && k < 0.66) { d.f('#c8b8a0', 3, -1); d.f('#c8b8a0', 7, -1); d.f('#c8b8a0', 2, -2); d.f('#c8b8a0', 8, -2); }
        }
      },
    },

    // —— 墨羽：拉弓。舉弓、搭箭、滿弦、穩住，慢慢鬆回來（雙手自然比例不穿胸）——
    bow: {
      P: 3.2,
      keys: [[0, { r: 0, pull: 0 }], [0.16, { r: 1, pull: 0 }], [0.46, { r: 1, pull: 1 }], [0.74, { r: 1, pull: 1 }], [0.88, { r: 1, pull: 0 }], [1, { r: 0, pull: 0 }]],
      body(k) { const o = kf(this.keys, k); return { hide: 'LR', st: o.r > 0.5 ? 1 : 0, r: o.r, pull: o.pull }; },
      front(d) {
        const { r, pull } = d.p;
        const [ba, bb] = d.arm('L', R(-5 - r * 2), R(-6 - r * 2));
        const W = '#a8743e';
        d.ln(W, ba, bb - 4, ba, bb + 4); d.u(W, ba + 1, bb - 5); d.u(W, ba + 2, bb - 6); d.u(W, ba + 1, bb + 5); d.u(W, ba + 2, bb + 6);
        let da = ba + 2, db = bb;
        if (r > 0.45) {
          const [ra, rb] = d.arm('R', R(lerp(0, 3, pull)), bb);
          da = ra; db = rb;
        } else d.arm('R', 3, -6);
        d.al(0.8); d.ln('#f0e8d8', ba + 2, bb - 6, da, db); d.ln('#f0e8d8', da, db, ba + 2, bb + 6); d.al(1);
        if (r > 0.45) { d.ln('#d8b880', ba - 1, bb, da, db); d.u('#eef2f6', ba - 2, bb); d.u('#e04030', da - 1, db - 1); }
      },
    },

    // —— 阿牛：扒飯。捧碗流暢扒飯（筷隨手動、頭不閃爍），吃完把碗平順疊到腳邊 ——
    gobble: {
      P: 2.6,
      body(k, t) {
        const eat = k < 0.68;
        const scoop = eat && Math.sin(t * 14) > 0.2;
        return { hide: 'LR', hy: scoop ? 1 : 0, ly: k > 0.72 && k < 0.82 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, eat = k < 0.68, place = k >= 0.68 && k < 0.84;
        const cyc = Math.floor(d.t / this.P) % 5;
        const n = cyc + (k >= 0.80 ? 1 : 0);
        for (let i = 0; i < n; i++) { d.f(i % 2 ? '#e0dccc' : '#f4f0e4', 5, -2 - i, 4, 1); }
        if (n) d.f('#5a7ab0', 5, -2 - (n - 1), 4, 1);
        if (place) {
          // 碗從手中平滑放到右側碗疊上
          const u = ease(seg(k, 0.68, 0.80));
          const bx = R(lerp(-3, 5, u)), by = R(lerp(-8, -2 - cyc, u));
          d.arm('L', -4, -6);
          d.arm('R', R(lerp(3, 5, u)), R(lerp(-7, -4, u)));
          if (k < 0.80) { d.u('#f4f0e4', bx, by, 4, 1); d.u('#5a7ab0', bx, by, 4, 1); }
        } else {
          const lift = k >= 0.84 ? ease(seg(k, 0.84, 0.96)) : 1;
          const bb = R(lerp(-6, -8, lift));
          d.arm('L', -4, bb + 1);
          d.u('#f4f0e4', -3, bb, 4, 1); d.u('#5a7ab0', -3, bb, 4, 1); d.u('#f4f0e4', -2, bb + 1, 2, 1);
          d.u('#ffffff', -2, bb - 1, 2, 1);
          if (eat) {
            const sc = (Math.sin(d.t * 14) + 1) * 0.5;
            const [ra, rb] = d.arm('R', R(lerp(3, 2, sc)), R(lerp(-6, -8, sc)));
            d.ln('#4a2a14', ra, rb, -1, R(lerp(-8, -10, sc)));
            d.ln('#4a2a14', ra, rb + 1, 0, R(lerp(-7, -9, sc)));
            if (sc > 0.72) d.u('#ffffff', -2 + (Math.floor(d.t * 4) % 3), -10);
          } else d.arm('R', 3, -6);
        }
      },
    },

    // —— 莫回：舉鏡，鏡中的自己走出來、又走回去 ——
    mirror: {
      P: 4,
      body(k, t) { return { hide: 'R', y: -1 + R(Math.sin(t * 2)) }; },
      back(d) {
        const k = d.k, u = k < 0.15 ? 0 : k < 0.4 ? seg(k, 0.15, 0.4) : k < 0.6 ? 1 : k < 0.85 ? 1 - seg(k, 0.6, 0.85) : 0;
        if (u <= 0) return;
        const g = d.g, off = R(u * 11), x0 = d.cx + off;
        g.save(); g.globalAlpha = 0.22 + 0.22 * u; g.translate(x0 * 2, 0); g.scale(-1, 1);
        g.drawImage(d.spr0, x0 - 6, d.fy - 18 + R(Math.sin(d.t * 2 + 1)));
        g.restore();
        if (Math.floor(d.t * 5) % 2) { d.al(0.7 * u); d.f('#d8e8ff', off + 5, -14 + (Math.floor(d.t * 3) % 3) * 4); d.f('#d8e8ff', off - 5, -8 - (Math.floor(d.t * 2) % 3) * 3); d.al(1); }
      },
      front(d) {
        const k = d.k, flash = k > 0.12 && k < 0.2;
        d.arm('R', 5, -9); d.u('#6a6488', 6, -10);
        d.u('#4a4068', 5, -14, 3, 1); d.u('#4a4068', 5, -12, 3, 1); d.u('#4a4068', 4, -13); d.u('#4a4068', 8, -13);
        d.u(flash ? '#ffffff' : '#c8d8f0', 5, -13, 3, 1);
        if (!flash && Math.floor(d.t * 2) % 3 === 0) d.u('#ffffff', 5 + Math.floor(d.t * 6) % 3, -13);
        if (flash) { d.al(0.7); d.u('#ffffff', 6, -16); d.u('#ffffff', 9, -13); d.u('#ffffff', 3, -13); d.al(1); }
      },
    },

    // —— 秋水：撒網。掄臂一甩，網在身前張開落地，再一把把收回來 ——
    net: {
      P: 3.2,
      keys: [
        [0, { ha: 4, hb: -6, lx: 0, st: 0 }], [0.22, { ha: 4, hb: -5, lx: -1, st: 0 }], [0.3, { ha: 6, hb: -9, lx: 1, st: 1 }],
        [0.62, { ha: 6, hb: -8, lx: 1, st: 1 }], [0.9, { ha: 4, hb: -7, lx: 0, st: 0 }], [1, { ha: 4, hb: -6, lx: 0, st: 0 }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'R'; return o; },
      front(d) {
        const k = d.k, p = d.p, N = '#e0d8b8';
        const r = k < 0.3 ? 0 : k < 0.46 ? ease(seg(k, 0.3, 0.46)) * 8 : k < 0.62 ? 8 : k < 0.9 ? 8 * (1 - ease(seg(k, 0.62, 0.9))) : 0;
        const [ha, hb] = d.arm('R', p.ha, p.hb);
        if (r < 1.5) { d.u('#b8b098', ha, hb + 1, 2, 2); return; }
        const drop = ease(seg(k, 0.36, 0.5)), ca = ha + 2 + r, cb = R((hb + 2) * (1 - drop) + (-1 - p.ly) * drop), rh = r * 0.7;
        d.al(0.9);
        for (let i = 0; i <= 8; i++) { const an = PI + i * PI / 8; d.u(N, R(ca + Math.cos(an) * r), R(cb + Math.sin(an) * rh)); }
        d.ln(N, R(ca), R(cb - rh), R(ca - r / 2), cb); d.ln(N, R(ca), R(cb - rh), R(ca + r / 2), cb);
        for (let a = -Math.floor(r); a <= r; a += 2) d.u('#5a5a60', R(ca + a), cb);
        d.ln('#c8b890', ha, hb, R(ca), R(cb - rh));
        d.al(1);
      },
    },

    // —— 鐵山：單手平滑拎起腳邊的大酒罈，湊到嘴邊灌一口，咚一聲放下，抹嘴 ——
    jar: {
      P: 3.8,
      body(k) { return { hide: 'R', shut: k > 0.34 && k < 0.64, ly: (k > 0.1 && k < 0.18) || (k > 0.68 && k < 0.76) ? 1 : 0 }; },
      front(d) {
        const k = d.k, B = '#9a6236', Bh = '#c08048', Bd = '#5a3a20', Rd = '#d03a2a';
        const lift = k < 0.14 ? 0 : k < 0.28 ? ease(seg(k, 0.14, 0.28)) : k < 0.64 ? 1 : k < 0.74 ? 1 - ease(seg(k, 0.64, 0.74)) : 0;
        if (lift > 0.78) {
          const [ha, hb] = d.arm('R', 5, -10);
          d.f(Bd, 5, -14, 2, 1); d.f(B, 4, -13, 4, 1); d.f(B, 3, -12, 4, 1); d.f(Bh, 3, -12); d.f(B, 2, -11, 4, 1); d.f(Bd, 1, -10, 2, 1);
          if (k > 0.32 && k < 0.60 && Math.floor(d.t * 6) % 2) d.f('#f0d070', 0, -9);
          d.u(d.skin, ha, hb);
        } else if (lift > 0.05) {
          const jy = R(lerp(-5, -10, lift)), jx = R(lerp(5, 4, lift));
          d.f(Rd, jx + 1, jy - 1, 3, 1); d.f(B, jx, jy, 5, 3); d.f(Bh, jx + 1, jy); d.f(Bd, jx + 1, jy + 3, 3, 1);
          d.arm('R', R(lerp(5, 5, lift)), R(lerp(-6, -10, lift)));
        } else {
          d.f(Rd, 6, -6, 3, 1); d.f(B, 5, -5, 5, 3); d.f(Bh, 6, -5); d.f(Bd, 6, -2, 3, 1);
          const wipe = k > 0.76 && k < 0.90 ? wave(seg(k, 0.76, 0.90)) : 0;
          d.arm('R', R(lerp(5, 1, wipe)), R(lerp(-6, -9, wipe)));
          if (k >= 0.72 && k < 0.78) { d.f('#c8b8a0', 4, -1); d.f('#c8b8a0', 10, -1); d.f('#c8b8a0', 3, -2); d.f('#c8b8a0', 11, -2); }
        }
        if (k > 0.86) { const u = seg(k, 0.86, 1); d.al(0.6 * (1 - u)); d.h('#ffffff', -3 - R(u * 4), -10 - R(u * 2), 2, 1); d.al(1); }
      },
    },

    // —— 姜鐵兒：掄錘打鐵。大錘高舉、砸在燒紅的鐵條上，火星四濺 ——
    forge: {
      P: 1.3,
      keys: [[0, { ang: 35, ha: 4, hb: -8 }], [0.48, { ang: -115, ha: 4, hb: -10 }], [0.58, { ang: 35, ha: 5, hb: -8 }], [1, { ang: 35, ha: 4, hb: -8 }]],
      body(k) { const o = kf(this.keys, k); o.hide = 'R'; o.ly = k > 0.56 && k < 0.7 ? 1 : 0; o.lx = k > 0.56 && k < 0.7 ? 1 : 0; return o; },
      front(d) {
        const k = d.k, p = d.p, hot = Math.floor(d.t * 4) % 2 ? '#ff8a3a' : '#ffb860';
        d.f('#70707a', 5, -5, 5, 1); d.f('#4a4a54', 6, -4, 3, 2); d.f('#5a5a64', 5, -2, 5, 1);
        d.f(hot, 6, -6, 3, 1);
        const [ha, hb] = d.arm('R', R(p.ha), R(p.hb));
        const r = p.ang * PI / 180, ea = R(ha + Math.cos(r) * 4), eb = R(hb + Math.sin(r) * 4);
        d.ln('#8a5a2a', ha, hb, R(ha + Math.cos(r) * 3), R(hb + Math.sin(r) * 3));
        d.u('#5a5a62', ea - 1, eb - 1, 2, 2); d.u('#9a9aa4', ea - 1, eb - 1);
        d.u(d.skin, ha, hb);
        if (k > 0.57 && k < 0.88) {
          const u = seg(k, 0.57, 0.88);
          d.al(1 - u * 0.7);
          [[-2, -5], [2, -6], [4, -3], [-3, -3], [1, -7]].forEach(([vx, vy], i) => d.f(i % 2 ? '#ff9a30' : '#fff2a0', R(7 + vx * u * 1.6), R(-7 + vy * u * 1.6 + 10 * u * u)));
          d.al(1);
        }
      },
    },

    // —— 玄塵：踏罡步斗、祭符。左右踏步，平滑舉符一亮，符紙飛起化成金光 ——
    fu: {
      P: 2.8,
      body(k) { const s = Math.floor(k / 0.1); return { hide: 'LR', x: k < 0.4 ? [-1, 0, 1, 0][s] : 0, y: k < 0.4 && k % 0.1 < 0.04 ? -1 : 0 }; },
      front(d) {
        const k = d.k, Y = '#f4e070', Rd = '#c83a2a';
        d.arm('L', -2, -8); d.u(d.skin, -2, -9);
        if (k < 0.4) { const [ha, hb] = d.arm('R', 3, -6); d.u(Y, ha, hb + 1, 2, 3); d.u(Rd, ha, hb + 2); }
        else if (k < 0.55) {
          const u = ease(seg(k, 0.4, 0.55));
          const [ha, hb] = d.arm('R', R(lerp(3, 5, u)), R(lerp(-6, -10, u)));
          d.u(Y, ha, hb - 3, 2, 3); d.u(Rd, ha, hb - 2);
          if (u > 0.6) { d.al(0.5); d.u('#fff8c0', ha - 1, hb - 4, 4, 5); d.al(1); }
        } else {
          const back = k > 0.86 ? ease(seg(k, 0.86, 1)) : 0;
          const [ha, hb] = d.arm('R', R(lerp(5, 3, back)), R(lerp(-10, -6, back)));
          const u = seg(k, 0.55, 1);
          if (u < 0.5) {
            const fb = R(-14 - u * 14);
            d.al(0.5); d.u('#fff8c0', 4, fb - 1, 4, 5); d.al(1);
            d.u(u < 0.25 ? Y : '#fff8d0', 5, fb, 2, 3); d.u(Rd, 5, fb + 1);
          } else {
            const v = (u - 0.5) * 2;
            d.al(1 - v);
            for (let i = 0; i < 6; i++) { const an = i * PI / 3 + 0.3; d.u('#ffe080', R(6 + Math.cos(an) * (1 + v * 5)), R(-21 + Math.sin(an) * (1 + v * 4))); }
            d.al(1);
          }
        }
      },
    },

    // —— 沈硯：轉鐵尺。鐵尺在手上轉三圈，一把握住，左右看一眼 ——
    ruler: {
      P: 3,
      body(k) { return { hide: 'R', flip: k > 0.66 && k < 0.82 }; },
      front(d) {
        const k = d.k, spin = k < 0.45;
        const ha = 4, hb = spin ? -8 : -6, ang = spin ? k / 0.45 * 1080 + 90 : 90;
        d.arm('R', ha, hb);
        d.ray('#3a2a20', ha, hb, ang + 180, 1, 1);
        d.ray('#a0aabb', ha, hb, ang, 1, 6); d.ray('#e8eef6', ha, hb, ang, 6, 6);
        const r = (ang + 90) * PI / 180; d.u('#a0aabb', R(ha + Math.cos(r) + Math.cos(ang * PI / 180)), R(hb + Math.sin(r) + Math.sin(ang * PI / 180)));   // 護手
      },
    },

    // —— 柳如煙：說書。搖扇子說著說著，醒木一拍，再攤手接著講（手部比例緊湊） ——
    gavel: {
      P: 3.6,
      body(k, t) { return { hide: 'LR', ly: k > 0.66 && k < 0.74 ? 1 : 0, hx: k < 0.55 ? R(Math.sin(t * 2)) : 0 }; },
      fan(d, ha, hb, w) {
        const P = '#f4e4a8', E = '#8a6a3a';
        d.u(P, ha - 2 + w, hb - 4, 5, 1); d.u(P, ha - 2 + w, hb - 3, 5, 1); d.u(P, ha - 1 + w, hb - 2, 3, 1);
        d.u(E, ha + w, hb - 4, 1, 3); d.u(E, ha, hb - 1);
      },
      front(d) {
        const k = d.k, Wd = '#4a2a18';
        if (k < 0.55) {
          d.arm('L', -4, -6);
          const w = R(Math.sin(d.t * 9) * 0.7);
          const [ra, rb] = d.arm('R', 5, -9);
          this.fan(d, ra, rb, w);
        } else if (k < 0.66) {
          const u = ease(seg(k, 0.55, 0.64));
          d.arm('R', 4, -7); d.u('#8a6a3a', 4, -11, 1, 4);
          const [la, lb] = d.arm('L', R(lerp(-4, -6, u)), R(lerp(-6, -10, u)));
          d.u(Wd, la - 1, lb - 2, 3, 2);
        } else {
          d.arm('R', 4, -7); d.u('#8a6a3a', 4, -11, 1, 4);
          if (k < 0.8) {
            const [la, lb] = d.arm('L', -5, -5);
            d.u(Wd, la - 1, lb, 3, 2);
            if (k < 0.74) { d.al(0.85); d.u('#ffffff', -9, -7); d.u('#ffffff', -10, -8); d.u('#ffffff', -2, -7); d.u('#ffffff', -1, -8); d.u('#ffffff', -5, -8); d.u('#ffffff', -5, -9); d.al(1); }
          } else {
            const u = ease(seg(k, 0.8, 0.92));
            d.u(Wd, -6, -3, 3, 2);
            d.arm('L', R(lerp(-5, -7, u)), R(lerp(-5, -8, u)));
          }
        }
      },
    },

    // —— 艾山：高抬手撒孜然。左手一把羊肉串，右手自然抬起撒香料，邊撒邊哼歌 ——
    spice: {
      P: 2.4,
      body(k, t) { return { hide: 'LR', x: R(Math.sin(t * 1.6) * 0.8) }; },
      front(d) {
        const k = d.k, t = d.t;
        const [la, lb] = d.arm('L', -6, -8);
        d.ln('#d8b880', la - 6, lb, la, lb);
        for (const a of [la - 5, la - 3, la - 1]) { d.u('#a04a20', a, lb - 1, 1, 2); d.u('#c87038', a, lb - 1); }
        const sp = k > 0.15 && k < 0.85;
        const u = k < 0.15 ? ease(seg(k, 0, 0.15)) : k < 0.85 ? 1 : 1 - ease(seg(k, 0.85, 1));
        const [ha, hb] = d.arm('R', R(lerp(4, 5, u)) + (sp ? R(Math.sin(t * 14) * 0.6) : 0), R(lerp(-7, -10, u)));
        if (sp) for (let i = 0; i < 5; i++) {
          const q = (t * 1.8 + i / 5) % 1;
          d.u(i % 2 ? '#c8602a' : '#e8c060', R(ha - 1 + (la - 3 - ha) * q), R(hb + 1 + (lb - 1 - hb) * q + Math.sin(q * PI) * -2));
        }
        if (Math.floor(t * 2) % 3 === 0) { d.al(0.5); d.u('#c8c8c8', la - 3 + (Math.floor(t * 4) % 2), lb - 3 - (Math.floor(t * 4) % 3)); d.al(1); }
      },
      top(d) { const q = (d.t * 0.5) % 1; if (q < 0.6) { d.al(1 - q / 0.6); note(d, '#f0d070', -6 - R(q * 3), -20 - R(q * 8)); d.al(1); } },
    },

    // —— 孫婆婆：搧爐煮茶。彎腰平滑搧小火爐，壺嘴冒煙 ——
    brew: {
      P: 2.4,
      body(k) { return { hide: 'R', ly: 1, hy: k > 0.7 && k < 0.8 ? 1 : 0 }; },
      front(d) {
        const t = d.t, fire = Math.floor(t * 6) % 2;
        d.f('#a04a30', 6, -5, 4, 4); d.f('#7a3020', 6, -1, 4, 1); d.f(fire ? '#ff9a30' : '#ffcc50', 7, -3, 2, 1);
        d.f('#4a4a50', 6, -7, 4, 2); d.f('#2a2a30', 7, -8, 2, 1); d.f('#4a4a50', 10, -8); d.f('#4a4a50', 11, -9);
        const sw = R(Math.sin(t * 10) * 0.8);
        const [ha, hb] = d.arm('R', 4, -4 + sw);
        d.u('#d8c080', ha + 1, hb - 2, 2, 3); d.u('#b8a060', ha, hb);
        const q = (t * 0.8) % 1;
        d.al(0.7 * (1 - q)); d.f('#ffffff', 11 + R(q * 2), -10 - R(q * 6)); d.f('#ffffff', 12 + R(q * 3), -12 - R(q * 6)); d.al(1);
        if (fire) { d.al(0.8); d.f('#ffb050', 8 + (Math.floor(t * 3) % 2), -6); d.al(1); }
      },
    },

    // —— 海老大：打空拳。右直拳、左直拳，蓄勁一記重拳（出拳比例緊實、拳頭緊接手腕） ——
    punch: {
      P: 2,
      keys: [
        [0.00, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.08, { x: 1, lx: 1, st: 1, ra: 7, rb: -8, la: -2, lb: -8 }],
        [0.16, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.30, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.38, { x: -1, lx: -1, st: 1, ra: 1, rb: -8, la: -8, lb: -8 }],
        [0.46, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [0.58, { x: -1, lx: -1, st: 1, ra: 2, rb: -7, la: -2, lb: -8 }],
        [0.66, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, la: -3, lb: -7 }],
        [0.80, { x: 2, lx: 1, st: 1, ra: 7, rb: -8, la: -3, lb: -7 }],
        [0.90, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
        [1.00, { x: 0, lx: 0, st: 0, ra: 1, rb: -8, la: -2, lb: -8 }],
      ],
      body(k) { const o = kf(this.keys, k); o.hide = 'LR'; return o; },
      front(d) {
        const k = d.k, p = d.p;
        const [la, lb] = d.arm('L', R(p.la), R(p.lb));
        d.u(d.skin, la - 1, lb);
        const [ra, rb] = d.arm('R', R(p.ra), R(p.rb));
        d.u(d.skin, ra + 1, rb); d.u(d.skin, ra, rb - 1);
        d.al(0.65);
        if (ra >= 6) d.u('#ffffff', ra - 4, rb + 1, 2, 1);
        if (la <= -7) d.u('#ffffff', la + 3, lb + 1, 2, 1);
        if (k > 0.66 && k < 0.76) { d.u('#ffffff', ra + 3, rb); d.u('#ffffff', ra + 2, rb - 2); d.u('#ffffff', ra + 2, rb + 2); d.u('#ffffff', ra + 4, rb - 1); d.u('#ffffff', ra + 4, rb + 1); }
        d.al(1);
      },
    },

    // —— 顧曲：抱琵琶閉眼輪指，音符一串串往上飄 ——
    pipa: {
      P: 2,
      body(k, t) { return { hide: 'LR', shut: true, hx: R(Math.sin(t * 2.2) * 0.7) }; },
      front(d) {
        const B = '#b0703a', F = '#e0aa66', N = '#5a3a20';
        d.ln(N, 0, -9, 3, -13); d.u(N, 4, -14); d.u('#f0e0c0', 2, -14); d.u('#f0e0c0', 4, -13);
        d.u(B, -2, -9, 2, 1); d.u(B, -3, -8, 4, 2); d.u(B, -3, -6, 4, 1); d.u(B, -2, -5, 2, 1);
        d.u(F, -2, -8, 2, 2);
        d.al(0.6); d.ln('#fff4d8', -1, -6, 1, -10); d.al(1);
        d.arm('R', 2, -10);
        const tr = Math.floor(d.t * 10) % 2;
        d.arm('L', -3 + tr, -6 - tr);
      },
      top(d) {
        for (let i = 0; i < 2; i++) {
          const q = (d.t * 0.55 + i * 0.5) % 1;
          d.al(1 - q); note(d, i ? '#f0d070' : '#7ad0f0', 5 + i * 3 + R(Math.sin(q * 6) * 1.2), -16 - R(q * 12));
        }
        d.al(1);
      },
    },

    // —— 白墨（少掌櫃也用）：打算盤。手指撥珠，撥完把算盤一抖歸零 ——
    abacus: {
      P: 2.6,
      body(k, t) { return { hide: 'LR', hy: k < 0.8 && Math.floor(t * 3) % 4 === 0 ? 1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t, shake = k > 0.82 && k < 0.94, sx = shake ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0;
        const F = '#8a5a30', Bd = '#2a1810', x0 = -4 + sx;
        d.u('#d8b078', x0 + 1, -8, 5, 4);
        d.u(F, x0, -9, 7, 1); d.u(F, x0, -4, 7, 1); d.u(F, x0, -8, 1, 4); d.u(F, x0 + 6, -8, 1, 4); d.u(F, x0 + 1, -7, 5, 1);
        const tick = Math.floor(t * 6);
        for (let c = 0; c < 5; c++) {
          const up = k > 0.82 ? false : ((tick + c * 3) % 7) < 3;
          d.u(Bd, x0 + 1 + c, up ? -8 : -6);
          d.u(Bd, x0 + 1 + c, -5);
        }
        d.arm('L', x0 - 1, -6);
        if (k < 0.82) { const c = 2 + tick % 3; d.arm('R', x0 + 1 + c, -8 + (Math.floor(t * 10) % 2)); }
        else d.arm('R', x0 + 6, -6);
      },
    },

    // —— 金鈴：快刀雕花。蘿蔔在手上越削越小，平滑舉起雕好的花給人看 ——
    carve: {
      P: 2.6,
      body(k) { return { hide: 'LR', y: k > 0.6 && k < 0.66 ? -1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t, done = k > 0.56;
        if (!done) {
          d.arm('L', -2, -6);
          d.u('#fbf6ea', -3, -9, 2, 3); d.u('#5aa040', -3, -10); d.u('#7ad050', -2, -11);
          const P = [[2, -8], [2, -7], [3, -8], [1, -8]][Math.floor(t * 10) % 4];
          d.u('#eef2f6', P[0] - 2, P[1], 2, 1); d.u('#3a2a20', P[0] + 1, P[1]);
          d.arm('R', P[0], P[1] + 1);
          if (Math.floor(t * 10) % 2) { d.u('#ffffff', P[0] - 2, P[1] - 1); d.u('#fbf6ea', 4 + Math.floor(t * 7) % 3, -9 + Math.floor(t * 5) % 4); }
        } else {
          const u = k < 0.66 ? ease(seg(k, 0.56, 0.66)) : k > 0.90 ? 1 - ease(seg(k, 0.90, 1)) : 1;
          const [la, lb] = d.arm('L', R(lerp(-3, -6, u)), R(lerp(-6, -10, u)));
          d.u('#f04a5a', la - 2, lb - 3, 3, 2); d.u('#f04a5a', la - 1, lb - 4); d.u('#ffb8c0', la - 1, lb - 3); d.u('#5aa040', la - 1, lb - 1);
          d.arm('R', 3, -6);
          if (u > 0.8 && Math.floor(t * 4) % 2) twinkle(d, '#fff0a0', la + 1, lb - 6, true);
        }
      },
    },

    // —— 甜姑：大勺攪銅鍋裡的紅豆沙，鍋邊冒泡 ——
    stir: {
      P: 2,
      body(k, t) { return { hide: 'R', lx: R(Math.cos(t * PI * 2) * 0.6) }; },
      front(d) {
        const t = d.t, th = t * PI * 2;
        d.f('#f0b070', -5, -5, 10, 1); d.f('#6a1818', -4, -5, 8, 1);            // 鍋口、紅豆沙
        d.f('#c87a3a', -5, -4, 10, 2); d.f('#8a4a20', -5, -2, 10, 1); d.f('#a85a2a', -4, -1, 8, 1);   // 銅鍋
        const qa = R(Math.cos(th) * 2.4) - 1;
        d.ln('#5a3018', qa, -5, qa + 3, -8, 'f'); d.f('#c8c8d0', qa - 1, -5, 2, 1);
        d.arm('R', qa + 4 - R(d.p.lx), -8);
        if (Math.floor(t * 3) % 3 === 0) d.f('#c84040', -3 + (Math.floor(t * 1.5) % 5) * 1, -6);
        const q = (t * 0.7) % 1;
        d.al(0.5 * (1 - q)); d.f('#ffffff', -3 + R(Math.sin(q * 6)), -7 - R(q * 6)); d.f('#ffffff', 2, -8 - R(q * 5)); d.al(1);
      },
    },

    // —— 紅綃：綵帶舞。踮腳旋身，兩條綵帶緊接雙手飛舞，停下來擺個身段 ——
    ribbon: {
      P: 2.8,
      body(k, t) { const spin = k < 0.45; return { hide: 'LR', flip: spin ? Math.floor(k * 20) % 2 === 1 : false, y: spin ? -1 : 0, x: spin ? 0 : R(Math.sin(t * 2) * 0.8) }; },
      rib(d, a0, b0, dir, t, amp, droop, c) {
        for (let i = 1; i <= 10; i++) d.u(c, R(a0 + dir * i * 0.8), R(b0 + Math.sin(t * 7 - i * 0.6) * amp + i * droop));
      },
      front(d) {
        const k = d.k, t = d.t, C1 = '#e84060', C2 = '#f0c040';
        const pose = k < 0.45 ? 0 : k < 0.55 ? ease(seg(k, 0.45, 0.55)) : 1;
        const [la, lb] = d.arm('L', R(lerp(-6, -7, pose)), R(lerp(-9, -8, pose)));
        const [ra, rb] = d.arm('R', R(lerp(5, 6, pose)), R(lerp(-9, -9, pose)));
        const spd = lerp(1, 0.6, pose);
        this.rib(d, la, lb, -1, t * spd + 2 * pose, lerp(2, 1.5, pose), lerp(0.5, 0.7, pose), C1);
        this.rib(d, ra, rb, 1, t * spd + (1 - pose), lerp(2, 2.5, pose), lerp(0.5, 0.6, pose), C2);
      },
    },

    // —— 陸小七：拋接三顆彩球 ——
    juggle: {
      P: 1.2,
      body(k) { return { hide: 'LR', ly: Math.floor(k * 6) % 3 === 0 ? 1 : 0 }; },
      front(d) {
        const k = d.k, C = ['#f04838', '#f8d030', '#40a0f0'];
        for (let i = 0; i < 3; i++) {
          const u = (k + i / 3) % 1;
          let a, b;
          if (u < 0.5) { const s = u / 0.5; a = -7 + 12 * s; b = -9 - Math.sin(s * PI) * 14; }
          else { const s = (u - 0.5) / 0.5; a = 5 - 12 * s; b = -9 - Math.sin(s * PI) * 9; }
          d.u(C[i], R(a), R(b), 2, 2);
        }
        const c = Math.floor(k * 6) % 3 === 0 ? 1 : 0;
        d.arm('L', -6, -7 + c); d.arm('R', 5, -7 + (1 - c));
      },
    },

    // —— 血手廚魔：持勺試味。平滑舉勺嚐一口，皺眉搖頭，身上冒出一股煞氣 ——
    taste: {
      P: 3.2,
      body(k, t) { const shake = k > 0.62 && k < 0.84; return { hide: 'LR', shut: k > 0.40 && k < 0.62, hx: shake ? (Math.floor(t * 8) % 2 ? 1 : -1) : 0 }; },
      front(d) {
        const k = d.k, t = d.t, Hd = '#d0302a', St = '#d0d4dc', Sh = '#ffffff';
        d.arm('L', -4, -6, Hd);
        const u = k < 0.18 ? 0 : k < 0.32 ? ease(seg(k, 0.18, 0.32)) : k < 0.62 ? 1 : k < 0.72 ? lerp(1, 0.45, ease(seg(k, 0.62, 0.72))) : k < 0.84 ? 0.45 : k < 0.94 ? lerp(0.45, 0, ease(seg(k, 0.84, 0.94))) : 0;
        const [ha, hb] = d.arm('R', R(lerp(3, 4, u)), R(lerp(-6, -8, u)), Hd);
        if (u > 0.25) {
          const sx = R(lerp(ha + 2, 0, u)), sy = R(lerp(hb + 2, -9, u));
          d.ln(St, ha, hb, sx + 1, sy);
          d.u(St, sx - 1, sy - 1, 2, 1); d.u('#e8b040', sx, sy - 1);
          d.u(Hd, ha, hb);
        } else {
          d.ln(St, ha + 1, hb + 1, ha + 3, hb + 4); d.u(St, ha + 2, hb + 4, 3, 1); d.u(St, ha + 3, hb + 5); d.u('#e8b040', ha + 3, hb + 4);
          d.u(Hd, ha, hb);
          const q = (t * 0.9) % 1; d.al(0.55 * (1 - q)); d.f(Sh, 6 + R(Math.sin(q * 6)), -4 - R(q * 6)); d.al(1);
        }
        if (k > 0.6) {
          const v = seg(k, 0.6, 1);
          d.al(0.8 * (1 - v * v));
          for (let i = 0; i < 8; i++) {
            const s = i % 2 ? 1 : -1, q = (v * 1.6 + i * 0.13) % 1;
            d.u(i % 3 ? '#a01828' : '#e0303a', s > 0 ? 6 + (i % 3) : -7 - (i % 3), R(-3 - q * 17), 1, 2);
          }
          d.al(1);
        }
      },
    },

    // —— 海若：提燈低唱。燈籠輕輕晃，光一明一暗 ——
    lantern: {
      P: 3,
      body(k, t) { return { hide: 'R', shut: k > 0.3 && k < 0.9, lx: R(Math.sin(t * 1.2) * 0.6) }; },
      front(d) {
        const t = d.t, sw = R(Math.sin(t * 2.2) * 0.8), pulse = 0.2 + 0.1 * Math.sin(t * 3);
        const [ha, hb] = d.arm('R', 5, -9);
        const la = ha + sw;
        d.ln('#5a3a20', ha, hb + 1, la, hb + 2);
        d.al(pulse); d.u('#ffe0a0', la - 3, hb + 2, 7, 5); d.u('#ffe0a0', la - 2, hb + 1, 5, 7); d.al(1);
        d.u('#5a3a20', la - 1, hb + 3, 3, 1); d.u('#f0c050', la - 1, hb + 4, 3, 2); d.u('#fff0b0', la, hb + 4, 1, 2); d.u('#5a3a20', la - 1, hb + 6, 3, 1);
      },
      top(d) {
        const q = (d.t * 0.35) % 1;
        if (d.k > 0.3 && d.k < 0.95) { d.al(Math.min(1, (1 - q) * 1.5)); note(d, '#70e8d8', -6 - R(q * 4 + Math.sin(q * 7)), -17 - R(q * 10)); d.al(1); }
      },
    },

    // —— 胡九娘：身後狐尾輕擺，掌心托著一團狐火打轉 ——
    foxfire: {
      P: 3,
      body(k, t) { return { hide: 'R', x: R(Math.sin(t * 1.3) * 0.6) }; },
      back(d) {
        const t = d.t, F = d.hair, Tp = '#ffffff', Bs = '#d8c4d8';
        [[165, 0], [195, 2.1], [222, 4.2]].forEach(([base, ph]) => {
          const ang = base + Math.sin(t * 2.4 + ph) * 10;
          for (let s = 2; s <= 9; s++) {
            const r = (ang + s * 5) * PI / 180, w = s < 8 ? 2 : 1;
            d.f(s >= 8 ? Tp : s < 4 ? Bs : F, R(-2 + Math.cos(r) * s), R(-4 + Math.sin(r) * s * 0.9), w, w);
          }
        });
      },
      front(d) {
        const t = d.t;
        d.arm('R', 5, -9);
        const fa = 6 + R(Math.cos(t * 3) * 3), fb = -13 + R(Math.sin(t * 3) * 1.5), fl = Math.floor(t * 8) % 2;
        d.al(0.3); d.u('#a8d8ff', 6 + R(Math.cos(t * 3 - 0.5) * 3), -13 + R(Math.sin(t * 3 - 0.5) * 1.5)); d.al(1);
        d.u('#78b0ff', fa - 1, fb); d.u('#78b0ff', fa + 1, fb); d.u('#a8d8ff', fa, fb + 1); d.u('#ffffff', fa, fb);
        d.u('#a8d8ff', fa, fb - 1); if (fl) d.u('#d8f0ff', fa, fb - 2);
      },
    },

    // —— 瑤光：指著天上數北斗，一顆顆亮起來，只數到六——第七顆是她自己 ——
    stars: {
      P: 4.6,
      S: [[10, -30], [10, -26], [5, -25], [4, -29], [0, -30], [-4, -31], [-8, -30]],
      body(k, t) { return { hide: 'LR', y: -1 + R(Math.sin(t * 2)) }; },
      front(d) {
        const k = d.k, n = Math.min(6, Math.floor(k / 0.1)), S = this.S;
        const tg = k < 0.62 && n > 0 ? S[n - 1] : null;
        if (tg) {
          const side = tg[0] >= 0 ? 'R' : 'L', sa = side === 'R' ? 3 : -4, va = tg[0] - sa, vb = tg[1] - (-7), l = Math.hypot(va, vb);
          d.arm(side, R(sa + va / l * 3.6), R(-7 + vb / l * 3.6));
          d.arm(side === 'R' ? 'L' : 'R', side === 'R' ? -4 : 3, -6);
        } else { d.arm('L', -4, -6); d.arm('R', 3, -6); }
        if (k > 0.66 && k < 0.92) {
          const u = seg(k, 0.66, 0.92);
          d.al(0.6 * Math.sin(u * PI));
          d.f('#fff8c0', -7, -16, 13, 1); d.f('#fff8c0', -1, -22, 1, 13);
          d.al(1);
          if (Math.floor(d.t * 6) % 2) { twinkle(d, '#ffffff', -6, -19, false); twinkle(d, '#ffffff', 5, -14, false); twinkle(d, '#fff8c0', 4, -20, true); }
        }
      },
      top(d) {
        const k = d.k, n = Math.min(6, Math.floor(k / 0.1)), S = this.S, fade = k > 0.92 ? 1 - seg(k, 0.92, 1) : 1;
        d.al(0.25 * fade);
        for (let i = 1; i < n; i++) d.ln('#c8d0ff', S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], 'f');
        if (n >= 4) d.ln('#c8d0ff', S[3][0], S[3][1], S[0][0], S[0][1], 'f');
        d.al(fade);
        for (let i = 0; i < n; i++) twinkle(d, '#fff8c0', S[i][0], S[i][1], k < 0.62 && i === n - 1 && Math.floor(d.t * 8) % 2 === 0);
        if (k > 0.62 && k < 0.92 && Math.floor(d.t * 3) % 2) { d.al(0.4); d.f('#fff8c0', S[6][0], S[6][1]); }
        d.al(1);
      },
    },

    // —— 謝夫：機關臂。平滑抬起前臂換成齒輪嘎嘎轉，胸口心核一明一暗，關節冒蒸氣 ——
    gear: {
      P: 2.4,
      body(k) { return { hide: 'R', hx: k > 0.86 && k < 0.94 ? 1 : 0 }; },
      front(d) {
        const k = d.k, t = d.t;
        const u = k < 0.28 ? 0 : k < 0.40 ? ease(seg(k, 0.28, 0.40)) : k < 0.76 ? 1 : k < 0.88 ? 1 - ease(seg(k, 0.76, 0.88)) : 0;
        const up = u > 0.65;
        const pulse = 0.55 + 0.45 * Math.sin(t * 4);
        d.al(0.3 * pulse); d.u('#40e0f0', -2, -8, 4, 3); d.al(0.6 + 0.4 * pulse); d.u('#40e0f0', -1, -7, 2, 1); d.al(1);
        const [ha, hb] = d.arm('R', 5, R(lerp(-6, -9, u)), '#8a949e');
        const ga = ha + 1, gb = hb - 1;
        const fr = Math.floor(t * (up ? 16 : 8)) % 2, M = '#c8a050', Dk = '#6a5a3a';
        d.u(M, ga - 1, gb - 1, 3, 3); d.u(Dk, ga, gb);
        if (fr) { d.u(M, ga, gb - 2); d.u(M, ga, gb + 2); d.u(M, ga - 2, gb); d.u(M, ga + 2, gb); }
        else { d.u(M, ga - 2, gb - 2); d.u(M, ga + 2, gb - 2); d.u(M, ga - 2, gb + 2); d.u(M, ga + 2, gb + 2); }
        if (up && fr) d.u('#fff0a0', ga + 3, gb - 1 - (Math.floor(t * 10) % 3));
        const q = (t * 0.9) % 1;
        if (q < 0.6) { d.al(0.6 * (1 - q / 0.6)); d.u('#ffffff', 4 + R(q * 3), -9 - R(q * 8), 2, 1); d.al(1); }
      },
    },

    // —— 拾光：托著沙漏，沙子漏完就翻過來，金色的光點往上飄 ——
    hourglass: {
      P: 3.2,
      body(k, t) { return { hide: 'LR', y: -1 + R(Math.sin(t * 2)) }; },
      front(d) {
        const k = d.k, t = d.t, G = '#8a5a18', Gl = '#9ab8d0', S = '#f8c040';
        if (k > 0.82 && k < 0.9) {
          // 正在翻：橫著
          d.u(G, -4, -10, 1, 4); d.u(G, 2, -10, 1, 4);
          d.al(0.6); d.u(Gl, -3, -10, 5, 4); d.al(1);
          d.u(S, -3, -9, 2, 2); d.u(S, 0, -8);
          d.arm('L', -5, -8); d.arm('R', 3, -8);
        } else {
          const u = k > 0.9 ? 0 : seg(k, 0, 0.82);
          d.u(G, -2, -12, 4, 1); d.u(G, -2, -6, 4, 1);
          d.al(0.55); d.u(Gl, -2, -11, 4, 2); d.u(Gl, -1, -9, 2, 1); d.u(Gl, -2, -8, 4, 2); d.al(1);
          if (u < 0.3) d.u(S, -2, -11, 4, 1);
          if (u < 0.75) d.u(S, -2, -10, 4, 1);
          if (u > 0.2) d.u(S, -2, -7, 4, 1);
          if (u > 0.6) d.u(S, -2, -8, 4, 1);
          if (u < 0.95 && Math.floor(t * 8) % 2) d.u(S, -1, -9);
          d.arm('L', -3, -7); d.arm('R', 2, -7);
        }
        for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; d.al(0.8 * (1 - q)); d.u(S, R(-5 + i * 5 + Math.sin(q * 6 + i) * 1.5), R(-8 - q * 14)); }
        d.al(1);
      },
    },
  };
  return { A, kf };
})();

const Life32 = {
  L(id) { return typeof LIFE !== 'undefined' && id ? LIFE[id] || null : null; },
  now() { return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000; },
  ACTS: ACT32.A,
  // —— 待機：回傳偏移 ——
  idleOff(style, t) {
    switch (style) {
      case 'bob': return { x: 0, y: Math.floor(t * 1.5) % 2 };
      case 'bounce': { const k = (t * 0.8) % 2.4; return { x: 0, y: k < 0.4 ? -Math.round(Math.sin(k / 0.4 * Math.PI) * 3) : 0 }; }
      case 'sway': return { x: 0, y: Math.floor(t * 1.2) % 3 === 0 ? 1 : 0 };   // v55：不再整個人左右挪
      case 'float': return { x: 0, y: -2 + Math.round(Math.sin(t * 2) * 1.5), shadow: true };
      case 'fidget': { const k = Math.floor(t * 2) % 7; return { x: 0, y: k === 3 ? -1 : 0 }; }
      case 'nod': { const k = (t * 0.7) % 3; return { x: 0, y: k > 2.6 ? 1 : 0 }; }
      default: { const k = (t * 0.5) % 4; return { x: 0, y: k > 3.7 ? 1 : 0 }; }   // still：偶爾吸一口氣
    }
  },
  // 把垂在身側的手藏起來的貼圖（手改由動作自己畫）
  spr(look, hide) {
    if (!hide || typeof buildCharGrid !== 'function') return getCharSprite(look).idle;
    const key = 'l32:' + hide + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const rows = buildCharGrid(look, false).map(r => r.split(''));
    const fix = (c, o) => {
      if (rows[12][c] !== 's') return;
      rows[12][c] = 'k'; if (rows[12][o] === 'd') rows[12][o] = '.'; if (rows[11][c] === 'd') rows[11][c] = 'k';
    };
    if (hide.includes('L')) fix(2, 1);
    if (hide.includes('R')) fix(9, 10);
    const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look));
    PX.cache.set(key, c);
    return c;
  },
  // —— 晚上的招牌動作：整個人（貼圖＋道具）都在這裡畫；沒有這個動作就回傳 false ——
  drawAct(g, e, t) {
    const A = Life32.ACTS[e.act];
    if (!A || !e.look) return false;
    const R = Math.round, k = (((t % A.P) + A.P) % A.P) / A.P;
    const p = Object.assign({ x: 0, y: 0, lx: 0, ly: 0, hx: 0, hy: 0, st: 0, flip: false, shut: false, hide: '' }, A.body ? A.body.call(A, k, t) : {});
    for (const f of ['x', 'y', 'lx', 'ly', 'hx', 'hy', 'st']) p[f] = R(p[f]) || 0;
    if (p.hx < -1) p.hx = -1; else if (p.hx > 1) p.hx = 1;
    if (p.hy < 0) p.hy = 0; else if (p.hy > 1) p.hy = 1;
    if (p.ly < 0) p.ly = 0;
    const ex = R(e.x), ey = R(e.y), cx = ex + p.x, fy = ey + p.y, ux = cx + p.lx, uy = fy + p.ly, hx = ux + p.hx, hy = uy + p.hy;
    const look = e.look, cloth = look.cloth || '#6a6a6a';
    const put = (ox, oy) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + R(a), oy + R(b), w, h); };
    const d = {
      g, e, t, k, p, look, cx, fy,
      skin: look.skin || '#f6d3b3', cloth, sleeve: look.clothS || PX.shade(cloth, -0.25), hair: look.hair || '#2b2230',
      f: put(cx, fy), u: put(ux, uy), h: put(hx, hy),
      al(v) { g.globalAlpha = Math.max(0, Math.min(1, v)); },
      ln(c, a0, b0, a1, b1, base) {
        const P = base === 'f' ? d.f : d.u;
        a0 = R(a0); b0 = R(b0); a1 = R(a1); b1 = R(b1);
        const dx = Math.abs(a1 - a0), sx = a0 < a1 ? 1 : -1, dy = -Math.abs(b1 - b0), sy = b0 < b1 ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;) { P(c, a0, b0); if ((a0 === a1 && b0 === b1) || n++ > 64) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; a0 += sx; } if (e2 <= dx) { err += dx; b0 += sy; } }
      },
      ray(c, a, b, deg, l0, l1, base) {
        const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
        d.ln(c, a + cs * l0, b + sn * l0, a + cs * l1, b + sn * l1, base);
      },
      arm(side, a, b, hand) { [a, b] = armReach(side, a, b); d.ln(d.sleeve, side === 'L' ? -4 : 3, -7, a, b); d.u(hand || d.skin, a, b); return [a, b]; },
    };
    d.spr0 = getCharSprite(look).idle;
    // 影子留在地上
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx - 4, ey - 1, 8, 2);
    g.save();
    if (p.flip) { g.translate(cx * 2, 0); g.scale(-1, 1); }
    try {
      if (A.back) A.back(d);
      const spr = Life32.spr(look, p.hide), sx = cx - 6, sy = fy - 18;
      if (p.st) { g.drawImage(spr, 0, 16, 6, 2, sx - p.st, sy + 16, 6, 2); g.drawImage(spr, 6, 16, 6, 2, sx + 6 + p.st, sy + 16, 6, 2); }
      else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
      g.drawImage(spr, 0, 10, 12, 6, sx + p.lx, sy + 10 + p.ly, 12, 6);
      g.drawImage(spr, 0, 0, 12, 10, sx + p.lx + p.hx, sy + p.ly + p.hy, 12, 10);
      if (p.shut) {   // 閉眼：蓋掉眼睛，畫一條往下彎的眼線
        const lash = PX.shade(d.skin, -0.6);
        d.h(d.skin, -2, -11); d.h(d.skin, 1, -11);
        d.h(lash, -3, -10, 2, 1); d.h(lash, 1, -10, 2, 1);
      }
      if (A.front) A.front(d);
    } catch (err) { }
    g.restore();
    if (A.top) { try { A.top(d); } catch (err) { } g.globalAlpha = 1; }
    return true;
  },
  // —— 戰鬥出手：k 從 0 到 1 ——
  lunge(id, k) {
    const st = (Life32.L(id) || {}).battle || 'dash', s = Math.sin(k * Math.PI);
    switch (st) {
      case 'leap': return { st, x: Math.round(s * 20), y: -Math.round(s * 12) };
      case 'flurry': return { st, x: Math.round(s * 14 + Math.sin(k * Math.PI * 6) * 3), y: 0 };
      case 'heavy': return { st, x: Math.round(k < 0.45 ? -k / 0.45 * 4 : Math.sin((k - 0.45) / 0.55 * Math.PI) * 22), y: 0, shake: k > 0.55 && k < 0.7 };
      case 'cast': return { st, x: Math.round(s * 3), y: 0, glow: s };
      case 'shoot': return { st, x: -Math.round(s * 3), y: 0, shot: k };
      case 'throw': return { st, x: Math.round(s * 6), y: 0, shot: k, many: true };
      case 'spin': return { st, x: Math.round(s * 16), y: 0, flip: Math.floor(k * 8) % 2 === 1 };
      default: return { st, x: Math.round(s * 18), y: 0 };
    }
  },
  // 出手時的特效：x,y 是角色左上角（畫成 24×36）
  battleFx(g, o, x, y) {
    if (!o) return;
    if (o.glow) {
      g.save(); g.globalAlpha = 0.5 * o.glow; g.fillStyle = '#b8d8ff';
      g.fillRect(x + 2, y + 6, 20, 1); g.fillRect(x, y + 14, 24, 1); g.fillRect(x + 2, y + 24, 20, 1);
      g.fillRect(x + 4, y - 2 - Math.round(o.glow * 4), 2, 2); g.fillRect(x + 18, y - 4 - Math.round(o.glow * 3), 2, 2);
      g.restore();
    }
    if (o.shot != null && o.shot > 0.2) {
      const p = (o.shot - 0.2) / 0.8, sx = x + 22 + Math.round(p * 150), sy = y + 16;
      g.fillStyle = o.many ? '#e0e8f0' : '#f0e0a0';
      if (o.many) { g.fillRect(sx, sy - 4, 3, 1); g.fillRect(sx - 6, sy, 3, 1); g.fillRect(sx - 2, sy + 4, 3, 1); }
      else { g.fillRect(sx - 8, sy, 9, 1); g.fillRect(sx, sy - 1, 2, 3); }
    }
    if (o.shake && typeof Explore !== 'undefined') Explore.shake = Math.max(Explore.shake || 0, 0.2);
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Sim === 'undefined' || !Sim.drawEntity) return;
  const de0 = Sim.drawEntity;
  Sim.drawEntity = function (g, e, min) {
    const plain = !e || e.moving || (e.carry && e.carry.length) || e.party || (e.alpha != null && e.alpha < 1) || typeof getCharSprite !== 'function';
    // 晚上有招牌動作的人（少掌櫃沒有 LIFE，也照樣打算盤）
    if (!plain && e.act && Life32.ACTS[e.act]) {
      try { if (Life32.drawAct(g, e, Life32.now() + (e.phase || 0))) { g.globalAlpha = 1; return; } } catch (err) { g.globalAlpha = 1; }
    }
    const L = Life32.L(e && e.id) || (e && e.id === 'player' ? { idle: 'still' } : null);
    if (!L || plain) return de0.apply(this, arguments);
    const t = Life32.now() + (e.phase || 0);
    // v55：待命改成頭、身體、腳分開動，腳不再左右滑
    if (Life32.drawIdle && Life32.drawIdle(g, e, L.idle, t)) return;
    const o = Life32.idleOff(L.idle, t);
    const spr = getCharSprite(e.look);
    g.fillStyle = o.shadow ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)';
    g.fillRect(Math.round(e.x - 4), Math.round(e.y - 1), 8, 2);
    if (e.flip) { g.save(); g.translate(Math.round(e.x + o.x) * 2, 0); g.scale(-1, 1); }
    g.drawImage(spr.idle, Math.round(e.x + o.x - 6), Math.round(e.y - 18 + o.y));
    if (e.flip) g.restore();
  };
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof Game === 'undefined' || !Game.refreshIdle) return;
  // 夜晚：各就各位；睡著的人回房間
  const ri0 = Game.refreshIdle;
  Game.refreshIdle = function () {
    const out = ri0.apply(this, arguments);
    try {
      if (this.phase === 'night' && G && typeof LIFE !== 'undefined') {
        const list = [], people = [];
        const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
        const tables = State.level().tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats })).filter(t => t.x < SCENE.F2);
        for (const id of State.joined()) {
          if (!State.available(id)) continue;
          if (id !== 'player' && typeof Life !== 'undefined' && Life.asleep(id)) continue;
          const L = LIFE[id] || { spot: 'table', act: id === 'player' ? 'abacus' : null };
          people.push({ id, spot: L.spot, act: L.act });
        }
        const pos = NightPlace.place(people, tables, State.level().stoves || 1);
        for (const p of people) {
          const e = pos.get(p);
          if (e) list.push({ id: p.id, look: LOOKS[p.id], x: e.x, y: e.y, moving: false, phase: Math.random() * 10, act: p.act });
        }
        this.idleWorkers = list;
      } else if (Array.isArray(this.idleWorkers)) {
        // 白天待命的人也帶上 id（才有自己的待機動作）
        const byLook = new Map(State.joined().map(id => [LOOKS[id], id]));
        for (const e of this.idleWorkers) if (!e.id && byLook.has(e.look)) e.id = byLook.get(e.look);
      }
    } catch (e) { }
    return out;
  };
  // 夜裡每做一件事就重新排一次（有人去睡了）
  if (typeof UI !== 'undefined' && UI.renderNight) {
    const rn0 = UI.renderNight;
    UI.renderNight = function () { const out = rn0.apply(this, arguments); try { if (Game.phase === 'night') Game.refreshIdle(); } catch (e) { } return out; };
  }
});
