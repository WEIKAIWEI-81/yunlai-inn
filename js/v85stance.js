// ============================================================
//  v85：戰鬥備戰站姿，每個人擺自己的架勢
//  ・遇到妖物（還沒決定要不要打）和開打以後，沒輪到出手的人不再垂手站著，
//    而是擺出各自的備戰姿勢：劍無歸閉眼抱胸、呂布把戟插在身邊、鐵山紮馬步出拳……
//  ・開場時從垂手慢慢擺好架勢（隊員一個接一個），打完收回來
//  ・每種姿勢會隔一陣子做一個小動作（轉戟、翻刀、啜一口茶、晃燈籠……）
//  ・手上拿什麼看現在裝備的兵器；書、茶杯、燈籠、琵琶、沙漏這類隨身物不管兵器
//  ・作法：沿用 v39pose 出招動作那一套（沒有手的身體＋另外畫手臂和兵器），
//    Pose39.state 在「沒有出招」時回傳站姿；身體另外做閉眼、往下沉、身體前後傾、跨開腿的版本
//  ・浮空、小跳：Pose39.paint 和畫身體那一下一起往上挪，影子留在地上
//  ・只動畫面，戰鬥結果不變；無頭模擬不會跑到這裡；倒下的人和全隊倒下的演出不擺姿勢
// ============================================================
const STANCE85 = {
  ENTER: 0.7,    // 擺好架勢要幾秒
  EXIT: 0.35,    // 收架勢要幾秒
  GAP: 0.12,     // 隊員之間錯開幾秒
};

const Stance85 = {
  on: false, run: null, t0: -99, t1: -99, fr: {}, oy: 0,
  now() { return typeof Explore !== 'undefined' && Number.isFinite(Explore.t) ? Explore.t : performance.now() / 1000; },
  seed(id) { let h = 7; for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h / 9973; },
  clamp(v, a = 0, b = 1) { return Math.max(a, Math.min(b, v)); },
  smooth(k) { k = Stance85.clamp(k); return k * k * (3 - 2 * k); },
  lerp(a, b, k) { return a + (b - a) * k; },
  kf(k, keys) { return typeof P39 !== 'undefined' ? P39.kf(k, keys) : keys[keys.length - 1][1]; },

  // ---------- 時間工具：同一個人的 fr（身體）和 draw（手）用同一組，動作才對得上 ----------
  timer(t, s) {
    const T = {
      t, s,
      // 這個週期跑到哪裡（0～1）
      cyc(P, off = 0) { const x = (t + s * P * 3.7 + off) % P; return (x < 0 ? x + P : x) / P; },
      // 在週期的 a～b 這段裡回傳 0～1，不在就回傳 -1
      win(P, a, b, off) { const c = T.cyc(P, off); return c < a || c > b ? -1 : (c - a) / (b - a); },
      // 在 a～b 這段裡 0 → 1 → 0
      env(P, a, b, off) { const w = T.win(P, a, b, off); return w < 0 ? 0 : Math.sin(w * Math.PI); },
      // 呼吸：上半身下沉一格
      breath(P) { return T.cyc(P, 1.3) > 0.55 && T.cyc(P, 1.3) < 0.88 ? 1 : 0; },
      blink(P) { const c = T.cyc(P, 2.1) * P; return c < 0.13 || (s > 0.6 && c > 0.3 && c < 0.42); },
    };
    return T;
  },

  // ---------- 現在拿的兵器（跟出招用同一套判斷） ----------
  weapon(id) {
    try { return typeof Pose39 !== 'undefined' && Pose39.atkMotion ? Pose39.atkMotion(id) : 'fist'; } catch (e) { return 'fist'; }
  },
  bare(k) { return !k || k === 'fist' || k === 'palm'; },

  // ---------- 這一格要不要擺站姿 ----------
  tick(r, t) {
    if (Stance85.run !== r) { Stance85.run = r; Stance85.on = false; Stance85.t0 = Stance85.t1 = -99; }
    const eng = !!(r.battle || r.encounter) && !r.over;
    if (eng && !Stance85.on) { Stance85.on = true; Stance85.t0 = t; }
    else if (!eng && Stance85.on) { Stance85.on = false; Stance85.t1 = t; }
  },
  q(i, t) {
    const S = Stance85, d = Math.max(0, i) * STANCE85.GAP;
    const qin = (at) => S.clamp((at - S.t0 - d) / STANCE85.ENTER);
    if (S.on) return qin(t);
    return S.clamp(qin(S.t1) - (t - S.t1) / STANCE85.EXIT);
  },
  state(id) {
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (!r || !r.party || Explore.headless || typeof LOOKS === 'undefined' || !LOOKS[id]) return null;
    if (typeof HP42 !== 'undefined' && r.hp && HP42.down(r, id)) return null;
    if (typeof Fall42 !== 'undefined' && Fall42.cur) return null;
    const t = Stance85.now();
    Stance85.tick(r, t);
    if (!Stance85.on && !r.battle && Explore.fade > 0.2) return null;   // 已經在走路了，不再收架勢
    const q = Stance85.q(r.party.indexOf(id), t);
    if (q <= 0) return null;
    const def = ST85[id] || ST85._any, T = Stance85.timer(t, Stance85.seed(id));
    let f = {};
    try { f = (def.fr && def.fr(T)) || {}; } catch (e) { f = {}; }
    const fr = {
      eye: f.eye || 'open', lean: f.lean || 0, legs: f.legs || '', hop: f.oy || 0,
      ly: f.ly != null ? f.ly : (def.br === 0 ? 0 : T.breath(def.br || 3.2)),
    };
    if (fr.eye !== 'shut' && def.blink !== false && T.blink(def.bk || 3.6)) fr.eye = 'shut';
    if (q < 0.5) { fr.eye = 'open'; fr.lean = 0; fr.legs = ''; fr.ly = 0; }
    fr.hop = Math.round(fr.hop * q);
    fr.dy = Math.min(1, (fr.ly ? 1 : 0) + (fr.legs === 'crouch' ? 1 : 0));
    Stance85.fr[id] = fr;
    return { m: 's85', ph: ['s85', fr.eye, fr.dy, fr.lean, fr.legs].join('|'), k: q, s85: true };
  },

  // ---------- 身體：閉眼、往下沉、前後傾、跨開腿 ----------
  eyes(rows, eye) {
    const ER = [7, 8], EC = [4, 7], isEye = (ch) => ch === 'e' || ch === 'E' || ch === 'y';
    const cells = [];
    for (const r of ER) for (const c of EC) if (rows[r] && isEye(rows[r][c])) cells.push([r, c, rows[r][c]]);
    if (!(cells.some(x => x[1] === 4) && cells.some(x => x[1] === 7))) return;   // 面具、瀏海蓋住的不動
    for (const [r, c] of cells) rows[r][c] = 's';
    if (eye === 'shut') {   // 閉眼：兩格寬的眼線，往外側多畫一格
      for (const c of EC) rows[8][c] = 'd';
      if (rows[8][3] === 's' || rows[8][3] === 'S') rows[8][3] = 'd';
      if (rows[8][8] === 's' || rows[8][8] === 'S') rows[8][8] = 'd';
      return;
    }
    const dx = eye === 'L' ? -1 : 1;
    for (const [r, c, ch] of cells) rows[r][c + dx] = ch;
  },
  body(look, id, ph) {
    const key = 'b85:' + (id || '') + ':' + ph + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const [, eye, dyS, leanS, legs] = ph.split('|');
    const base = buildCharGrid(look, false, id || undefined).map(r => r.split(''));
    // 拿掉垂下的手（跟 v43char 出招時一樣，手臂另外畫）
    const fix = (c, o) => {
      if (base[12][c] !== 's' && base[12][c] !== 'S') return;
      base[12][c] = 'k';
      if (base[12][o] === 'd' || base[12][o] === 'o') base[12][o] = '.';
      if (base[11][c] === 'd' || base[11][c] === 'o') base[11][c] = 'k';
    };
    fix(2, 1); fix(9, 10);
    if (eye && eye !== 'open') Stance85.eyes(base, eye);
    const dy = +dyS || 0, dx = +leanS || 0;
    const out = Array.from({ length: 18 }, () => Array(12).fill('.'));
    for (const y of [16, 17]) for (let x = 0; x < 12; x++) {
      const ch = base[y][x]; if (ch === '.') continue;
      const nx = (legs === 'wide' || legs === 'crouch') && x < 6 ? x - 1 : x;   // 跨開：左腳往外一格
      if (nx >= 0) out[y][nx] = ch;
    }
    for (let y = 15; y >= 0; y--) for (let x = 0; x < 12; x++) {
      const ch = base[y][x]; if (ch === '.') continue;
      const ny = y + dy, nx = x + (y < 13 ? dx : 0);
      if (ny > 17 || nx < 0 || nx > 11) continue;
      out[ny][nx] = ch;
    }
    const c = PX.fromRows(out.map(r => r.join('')), charPalette(look, id || undefined));
    c._s85 = 1;
    PX.cache.set(key, c);
    return c;
  },

  // ---------- 手臂：有手肘的版本（抱胸、叉腰、手放在身體前面的時候用） ----------
  // 手臂擋在衣服前面時顏色很接近，所以四周都描一圈深色邊（肩膀那一格不描，免得切進脖子）
  limb(d, side, ex, ey, hx, hy, o) {
    o = o || {};
    const R = Math.round, sx = side === 'L' ? 3 : 8, sy = 11, pts = [];
    const add = (x, y) => { x = R(x); y = R(y); const l = pts[pts.length - 1]; if (!l || l[0] !== x || l[1] !== y) pts.push([x, y]); };
    const seg = (x0, y0, x1, y1) => { const n = Math.max(1, R(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i < n; i++) add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
    seg(sx, sy, ex, ey); seg(ex, ey, hx, hy);
    hx = R(hx); hy = R(hy);
    const last = pts[pts.length - 1];
    if (last && last[0] === hx && last[1] === hy) pts.pop();
    const ol = d.outline, edge = o.edge !== false, sl = o.col || d.sleeve;
    pts.forEach(([a, b], i) => {
      d.px(ol, a, b + 1);
      if (edge && i > 0) { d.px(ol, a, b - 1); d.px(ol, a - 1, b); d.px(ol, a + 1, b); }
    });
    if (!o.hide) { d.px(ol, hx, hy + 1); if (edge) { d.px(ol, hx, hy - 1); d.px(ol, hx + (hx >= sx ? 1 : -1), hy); } }
    pts.forEach(([a, b], i) => d.px(i === pts.length - 1 && !o.noCuff ? d.accent : sl, a, b));
    if (!o.hide) d.px(o.hand || d.skin, hx, hy);
    return { x: hx, y: hy };
  },
  // 雙手抱胸：右前臂在上、左前臂在下，右手抓著左臂，左手藏在右臂下面
  fold(d, K) {
    if (K.q < 0.75) { K.L2(2.5, 13, 6, 13, { hide: true }); K.R2(8.5, 13, 5, 12, { hide: true }); return; }
    const ol = d.outline, sl = d.sleeve, dk = PX.shade(d.sleeve, -0.18), cu = d.accent;
    // 外框：兩條前臂下面、兩側手肘外面
    for (let x = 2; x <= 9; x++) d.px(ol, x, 14);
    d.px(ol, 1, 12); d.px(ol, 1, 13); d.px(ol, 10, 11); d.px(ol, 10, 12); d.px(ol, 10, 13);
    // 上臂
    d.px(dk, 2, 12); d.px(sl, 9, 11);
    // 左前臂（下）：手肘在左，袖口在右，手藏起來
    for (let x = 2; x <= 7; x++) d.px(dk, x, 13);
    d.px(cu, 8, 13); d.px(ol, 9, 13);
    // 右前臂（上）：手肘在右，袖口在左，手抓著左上臂
    for (let x = 4; x <= 9; x++) d.px(sl, x, 12);
    d.px(cu, 4, 12); d.px(d.skin, 3, 12); d.px(PX.shade(d.skin, -0.25), 3, 13);
    for (let x = 4; x <= 8; x++) d.px(ol, x, 11);
  },

  // ---------- 兵器、隨身物 ----------
  cleaver(d, h, ang) {
    const C = d.C, p = d.at(h.x, h.y, ang, 1), q = d.at(h.x, h.y, ang, 3), n = d.at(0, 0, ang + 90, 1);
    d.ray(C.woodD, h.x, h.y, ang + 180, 1, 1);
    d.line(C.steelD, p.x + n.x, p.y + n.y, q.x + n.x, q.y + n.y);
    d.line(C.steel, p.x, p.y, q.x, q.y);
    d.px(C.white, q.x, q.y);
    return q;
  },
  prop(d, kind, h, ang, o) {
    const C = d.C;
    o = o || {};
    switch (kind) {
      case 'sword': case 'swordDance': case 'swordfinger': case 'swordpoint': return P39I.blade(d, h, ang, o.len || 7);
      case 'blade': return P39I.blade(d, h, ang, o.len || 6, true);
      case 'scimitar': { const t = P39I.blade(d, h, ang, 5, true); const c = d.at(t.x, t.y, ang + 90, 1); d.px(C.steel, c.x, c.y); return t; }
      case 'cleaver': case 'chop': return Stance85.cleaver(d, h, ang);
      case 'staff': return P39I.shaft(d, h, ang, o.back != null ? o.back : 3, o.len || 8, C.wood);
      case 'hammer': case 'bigHammer': { const t = P39I.shaft(d, h, ang, o.back != null ? o.back : 1, o.len || 5, C.woodD); P39I.hammerHead(d, t, ang); return t; }
      case 'halberd': case 'halberdSweep': { const t = P39I.shaft(d, h, ang, o.back != null ? o.back : 4, o.len || 8, C.woodD); P39I.halberdHead(d, t, ang); return t; }
      case 'fork': { const t = P39I.shaft(d, h, ang, o.back != null ? o.back : 3, o.len || 7, C.wood); P39I.forkHead(d, t, ang); return t; }
      case 'ruler': { const t = P39I.shaft(d, h, ang, 1, o.len || 5, C.iron); d.px(C.ironL, t.x, t.y); return t; }
      case 'ladle': { const t = d.at(h.x, h.y, ang, 3); d.line(C.wood, h.x, h.y, t.x, t.y); d.px(C.ironL, t.x, t.y - 1, 2, 2); return t; }
      case 'fan': P39I.fan(d, h, ang, !!o.open, o.col); return d.at(h.x, h.y, ang, 3);
      case 'talisman': P39I.paper(d, h.x + 1, h.y - 1, o.glow || 0); return h;
      case 'orb': P39I.orb(d, h.x, h.y - 1, o.r || 1, o.col); return h;
      case 'needle': { for (const a of [-25, 0, 25]) d.ray(C.steel, h.x, h.y, ang + a, 1, 3); return d.at(h.x, h.y, ang, 3); }
      case 'bow': P39I.bow(d, h, null); return h;
      case 'dart': case 'throwMany': d.ray(C.steel, h.x, h.y, ang, 1, 2); return d.at(h.x, h.y, ang, 2);
      case 'bell': d.px(C.gold, h.x, h.y + 1, 2, 2); d.px('#a07020', h.x, h.y + 3, 2, 1); return h;
      case 'qin': P39I.qin(d, h.x, h.y); return h;
      case 'brush': d.line(C.wood, h.x, h.y, h.x + 1, h.y - 2); d.px(C.ink, h.x + 1, h.y - 3); return { x: h.x + 1, y: h.y - 3 };
      case 'mirror': d.px('#8a6a3a', h.x, h.y - 2, 3, 3); d.px('#e0ecf8', h.x + 1, h.y - 1); return h;
      case 'ribbon': { const t = Stance85.now(); for (let i = 1; i <= 6; i++) d.px(d.accent, h.x + i, h.y + Math.round(Math.sin(t * 4 + i) * 1.5)); return h; }
      default: return null;   // 拳、掌：空手
    }
  },

  // ---------- 畫手臂和兵器 ----------
  paint(d, k) {
    const id = d.id, def = ST85[id] || ST85._any, fr = Stance85.fr[id] || {};
    const S = Stance85, E = S.smooth(k), L = S.lerp, T = S.timer(S.now(), S.seed(id));
    const K = Object.assign(T, {
      d, id, q: E, fr, wk: S.weapon(id),
      R(x, y, hide, hand) { return d.armTo('R', L(9, x, E), L(12, y, E), hide, hand); },
      L(x, y, hide, hand) { return d.armTo('L', L(2, x, E), L(12, y, E), hide, hand); },
      R2(ex, ey, hx, hy, o) { return S.limb(d, 'R', L(8.6, ex, E), L(11.6, ey, E), L(9, hx, E), L(12, hy, E), o); },
      L2(ex, ey, hx, hy, o) { return S.limb(d, 'L', L(2.4, ex, E), L(11.6, ey, E), L(2, hx, E), L(12, hy, E), o); },
      // 直的手臂，但擋在身體前面：描邊
      RF(x, y, o) { return K.R2((8 + x) / 2, (11 + y) / 2, x, y, o); },
      LF(x, y, o) { return K.L2((3 + x) / 2, (11 + y) / 2, x, y, o); },
      // 兵器：擺到一半才拿出來，慢慢顯現
      W(h, ang, o) {
        if (!h || E < 0.3) return null;
        o = o || {};
        let out = null;
        d.fade(() => { out = S.prop(d, o.kind || K.wk, h, ang, o); }, Math.min(1, (E - 0.3) / 0.4));
        return out;
      },
      show(fn, a = 1) { if (E < 0.3) return; d.fade(fn, a * Math.min(1, (E - 0.3) / 0.4)); },
      glow(fn, a) { if (E < 0.3) return; d.glow(fn, a * Math.min(1, (E - 0.3) / 0.4)); },
    });
    // 身體前後傾、往下沉的時候，肩膀跟著移
    const ox = fr.lean || 0, oy = fr.dy || 0, px0 = d.px;
    if (ox || oy) d.px = function (c, x, y, w, h) { return px0.call(this, c, x + ox, y + oy, w, h); };
    try { def.draw(d, K); } catch (e) { Stance85.lastErr = id + ': ' + e.message; }
    finally { d.px = px0; }
  },
};

// ============================================================
//  每個人的站姿
//  座標是 12×18 的人物格子：x 往右是敵人那一邊，肩膀在左 (3,11)、右 (8,11)，手垂下時在 (2,12)、(9,12)
//  fr(T)：身體（eye 眼睛 open/shut/L/R、lean 前後傾、legs 'wide' 跨開 / 'crouch' 蹲低、oy 整個人往上幾格）
//  br：呼吸快慢（秒，0 不呼吸）｜bk：眨眼間隔｜blink:false 不眨眼
//  draw(d, K)：畫手和兵器；K.R / K.L 直手臂、K.R2 / K.L2 有手肘、K.W 拿兵器、K.win / K.env 週期裡的小動作
// ============================================================
const ST85 = {
  // 少掌櫃：兵器斜指前方，另一手握拳；偶爾用拇指抹一下鼻子
  player: {
    br: 2.6,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      const w = K.win(6.5, 0.5, 0.62), nose = w >= 0 ? Math.sin(w * Math.PI) : 0;
      if (Stance85.bare(K.wk)) {   // 空手：一拳在前、一拳護在下巴前
        const h = K.R(11, 9);
        K.show(() => { d.px(d.skin, h.x, h.y - 1); d.px(d.outline, h.x + 1, h.y - 1, 1, 2); });
        const Lh = K.LF(Stance85.lerp(6, 7, nose), Stance85.lerp(10, 8, nose));
        K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
        return;
      }
      const h = K.R(10, 11);
      K.W(h, -40);
      K.LF(Stance85.lerp(4, 6, nose), Stance85.lerp(13, 8, nose));
    },
  },
  // 劍無歸：閉著眼睛抱胸，身子往後靠；很久才睜眼看一下對面
  yan: {
    br: 4.4, blink: false,
    fr: (T) => ({ eye: T.win(8.5, 0.82, 0.9) >= 0 ? 'R' : 'shut' }),
    draw(d, K) {
      Stance85.fold(d, K);
    },
  },
  // 蘇嵐：劍尖指著前面，後手捏劍訣；腳一直在原地點，閒不住
  qing: {
    br: 1.6,
    fr: (T) => ({ legs: 'wide', oy: T.cyc(1.3) < 0.16 ? -1 : 0 }),
    draw(d, K) {
      const fl = K.env(4.2, 0, 0.12);
      const Lh = K.L(1, 8);
      K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
      K.glow(() => d.px(d.fxCol || '#78f0c8', Lh.x, Lh.y - 2), 0.35 + 0.3 * Math.abs(Math.sin(K.t * 4)));
      const h = K.R(11, 10);
      const tip = K.W(h, -35 - fl * 28);
      if (tip && fl > 0.5) K.glow(() => d.px('#ffffff', tip.x, tip.y), 0.9);
    },
  },
  // 呂布：長戟插在身邊，一手叉腰；隔一陣子把戟轉一圈再插回地上
  lubu: {
    br: 3.4,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      K.L2(1, 13, 3, 14);
      const w = K.win(6, 0, 0.13), p = K.win(6, 0.13, 0.22);
      const spin = w >= 0 ? Stance85.smooth(w) : 0;
      const h = K.R(w >= 0 ? 11 : 10, 10);
      K.W(h, -90 + spin * 360, { back: 6, len: 8 });
      if (p >= 0) K.glow(() => { for (let i = 0; i < 3; i++) { const r = 1 + p * 3; d.px('#e0d0b0', h.x - r + i * r, 17 - (i === 1 ? 1 : 0)); } }, 0.75 * (1 - p));
    },
  },
  // 鐵山：紮馬步，一拳直直打向前面，另一拳收在腰間；隔幾秒收拳再打一次
  shan: {
    br: 2.8,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      const w = K.win(3.6, 0, 0.26);
      const k = w >= 0 ? Stance85.kf(w, [[0, 0], [0.4, 1], [0.55, 0], [1, 0]]) : 0;
      const Lh = K.LF(3, 13);
      K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
      const h = K.R(12 - 4 * k, 11 + k);
      K.show(() => { d.px(d.skin, h.x, h.y - 1); d.px(d.outline, h.x + 1, h.y - 1, 1, 2); });
      if (w >= 0.5 && w < 0.8) K.glow(() => { const s = (w - 0.5) / 0.3, r = 1 + s * 3; for (const a of [-50, 0, 50]) { const p = d.at(h.x + 1, h.y, a, r); d.px('#ffe0a0', p.x, p.y); } }, 0.9 * (1 - (w - 0.5) / 0.3));
    },
  },
  // 阿牛：兩條手臂彎起來秀力氣；隔一陣子甩著手臂轉肩膀
  aniu: {
    br: 2.2,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      const w = K.win(4.4, 0, 0.25);
      const Lh = K.L2(0, 11, 1, 8);
      K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
      if (w >= 0 && K.q > 0.95) {
        const a = -90 + w * 720, h = d.arm('R', a, 3.8);
        d.glow(() => { for (let j = 1; j <= 3; j++) { const p = d.at(8, 11, a - j * 22, 4); d.px('#ffffff', p.x, p.y); } }, 0.35);
        d.px(d.skin, h.x, h.y);
      } else { const h = K.R2(11, 11, 10, 8); K.show(() => d.px(d.skin, h.x, h.y - 1)); }
    },
  },
  // 海老大：雙手叉腰挺胸；隔一陣子朝對面吼一聲
  hailao: {
    br: 2.6,
    fr: (T) => { const s = T.win(5, 0, 0.14) >= 0; return { legs: 'wide', eye: s ? 'R' : '', oy: s ? -1 : 0 }; },
    draw(d, K) {
      K.L2(1, 13, 3, 14);
      K.R2(10, 13, 8, 14);
      const s = K.win(5, 0, 0.14);
      if (s >= 0) K.glow(() => { for (let i = 0; i < 3; i++) { const x = 11 + i + Math.round(s * 2); d.px('#ffffff', x, 6 + i * 2); d.px('#ffffff', x + 1, 6 + i * 2); } }, 0.8 * (1 - s * 0.5));
    },
  },
  // 胡九娘：扇子遮在臉旁輕輕搧，一手叉腰，身邊飄著一團狐火
  jiu: {
    br: 3.6,
    fr: (T) => ({ eye: T.win(7, 0.3, 0.42) >= 0 ? 'R' : '' }),
    draw(d, K) {
      K.L2(1, 13, 3, 14);
      const h = K.R(9, 9);
      K.W(h, -60 + Math.sin(K.t * 2.2 + K.s * 9) * 10, { open: true });
      const fy = 8 + Math.round(Math.sin(K.t * 2 + 1) * 1.5), f = Math.floor(K.t * 8) % 2 ? '#ffb050' : '#ff7030';
      K.glow(() => { d.px(f, -2, fy, 2, 2); d.px('#ffe0a0', -2, fy + 1); d.px(f, -2 + Math.floor(K.t * 6) % 2, fy - 1); }, 0.85);
    },
  },
  // 柳如煙：收著的摺扇指向前面，另一手拿驚堂木；說到興頭上把扇子一甩打開
  ruyan: {
    br: 3.2,
    draw(d, K) {
      const Lh = K.LF(5, 13);
      K.show(() => { d.px(d.C.wood, Lh.x - 1, Lh.y - 1, 3, 1); d.px(d.C.woodD, Lh.x - 1, Lh.y, 3, 1); });
      const w = K.win(5.5, 0, 0.25), open = w >= 0.1 && w < 0.85;
      const h = K.R(10, open ? 9 : 10);
      K.W(h, open ? -20 : -45, { open });
    },
  },
  // 白墨：書攤開拿在前面，另一手提筆在空中寫字，寫幾筆就看一眼書
  mo: {
    br: 3.4,
    fr: (T) => ({ eye: T.win(5, 0.1, 0.4) >= 0 ? 'R' : '' }),
    draw(d, K) {
      // 書攤開拿在前面
      const h = K.R(11, 11);
      K.show(() => { d.px('#2e3e6e', h.x, h.y - 3, 4, 3); d.px('#f4ecd8', h.x, h.y - 3, 4, 2); d.px('#b8ac90', h.x + 2, h.y - 3, 1, 2); d.px('#5a6a8a', h.x + 1, h.y - 2); d.px(d.skin, h.x, h.y); });
      // 筆舉在身後，在空中寫字
      const pos = (c) => ({ x: 1 + Math.round(Math.cos(c * Math.PI * 2)), y: 7 + Math.round(Math.sin(c * Math.PI * 2)) });
      const c = K.cyc(3.2), p = pos(c);
      const Lh = K.L(p.x, p.y);
      K.W(Lh, 0, { kind: 'brush' });
      K.show(() => { for (let j = 1; j <= 4; j++) { const o = pos(c - j * 0.07); d.fade(() => d.px(d.C.ink, o.x + 1, o.y - 3), 0.5 - j * 0.1); } });
    },
  },
  // 玄塵：兩指夾著符舉在面前，另一手捏訣；隔幾秒唸一句，符就亮起來
  xuan: {
    br: 1.8,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      K.LF(6, 11);
      K.show(() => d.px(d.skin, 6, 10));
      const gl = K.env(3.2, 0.5, 0.78);
      const h = K.R(9, 8 - Math.round(gl));
      K.W(h, -70, { glow: 0.25 + gl * 0.75 });
      if (gl > 0.3) K.glow(() => { for (let i = 0; i < 3; i++) { const a = K.t * 3 + i * 2.1; d.px('#fff4b0', h.x + 1 + Math.cos(a) * 3, h.y - 2 + Math.sin(a) * 2); } }, 0.7 * gl);
    },
  },
  // 阿蓮：菜刀立在臉旁，另一手平伸；靜下心來閉一下眼，睜眼就把刀轉一圈
  lian: {
    br: 3.6,
    fr: (T) => ({ eye: T.win(7, 0.55, 0.78) >= 0 ? 'shut' : '' }),
    draw(d, K) {
      K.LF(6, 12);
      const f = K.win(7, 0.8, 0.88);
      const h = K.R(9, 9);
      K.W(h, f >= 0 ? -90 + 360 * Stance85.smooth(f) : -90);
    },
  },
  // 金鈴：菜刀扛在肩上，一手叉腰，斜眼看人；拿刀背敲敲肩膀
  jinling: {
    br: 3,
    fr: (T) => ({ eye: T.win(6, 0.2, 0.4) >= 0 ? 'R' : '' }),
    draw(d, K) {
      K.L2(1, 13, 3, 14);
      const tp = K.win(3.8, 0, 0.2), by = tp >= 0 ? -Math.round(Math.abs(Math.sin(tp * Math.PI * 2))) : 0;
      const h = K.R(10, 10 + by);
      K.W(h, -75);
    },
  },
  // 血手廚魔：兩手各一把菜刀，身子往前壓；隔幾秒兩把刀交錯磨一下，擦出火星
  xueshou: {
    br: 3,
    fr: () => ({ lean: 1 }),
    draw(d, K) {
      const w = K.win(3.8, 0, 0.32), L = Stance85.lerp;
      const k = w >= 0 ? Stance85.kf(w, [[0, 0], [0.25, 1], [0.75, 1], [1, 0]]) : 0;
      const sc = w >= 0.25 && w < 0.75 ? Math.round(Math.sin(w * Math.PI * 10)) : 0;
      const hand = '#c84a3a';
      const Lh = K.LF(L(3, 6, k), L(13, 11, k), { hand });
      K.W(Lh, L(150, 40, k), { kind: 'cleaver' });
      const Rh = K.R(L(10, 9, k) + sc, L(12, 11, k), false, hand);
      K.W(Rh, L(20, -60, k));
      if (k > 0.9 && sc) K.glow(() => { d.px('#ffd060', 9, 8); d.px('#ff9030', 11, 9); d.px('#ffffff', 10, 7); }, 0.95);
    },
  },
  // 姜鐵兒：大錘扛在肩上，一手握拳；隔一陣子把錘子往地上一砸
  tie: {
    br: 2.4,
    fr: () => ({ legs: 'wide' }),
    draw(d, K) {
      const w = K.win(5, 0, 0.3), L = Stance85.lerp;
      const k = w >= 0 ? Stance85.kf(w, [[0, 0], [0.25, 1], [0.6, 1], [1, 0]]) : 0;
      const Lh = K.LF(4, 13);
      K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
      const h = K.R(L(9, 11, k), L(10, 12, k));
      const t = K.W(h, L(-62, 60, k), { len: 5 });
      if (t && w >= 0.24 && w < 0.5) K.glow(() => { const s = (w - 0.24) / 0.26; for (let i = 0; i < 4; i++) d.px(i % 2 ? '#ffd070' : '#ffffff', t.x - 3 + i * 2 + Math.round(s * (i - 1.5)), 17 - Math.round(s * 2 * (i % 2))); }, 0.9 * (1 - (w - 0.24) / 0.26));
    },
  },
  // 鍾晚：一手提著銅鈴舉在身前，一手食指按在嘴邊要大家小聲；鈴偶爾輕輕晃一下
  zhongwan: {
    br: 4,
    draw(d, K) {
      const Lh = K.LF(5, 9);
      K.show(() => d.px(d.skin, Lh.x, Lh.y - 1));
      const h = K.R(10, 7);
      const w = K.win(4.2, 0, 0.3), sw = w >= 0 ? Math.round(Math.sin(w * Math.PI * 4) * (1 - w)) : 0;
      K.show(() => {
        d.px('#a07020', h.x, h.y + 1);
        d.px(d.C.gold, h.x - 1 + sw, h.y + 2, 3, 2); d.px('#fff4c0', h.x - 1 + sw, h.y + 2);
        d.px('#a07020', h.x - 1 + sw, h.y + 4, 3, 1); d.px('#6a4a10', h.x + sw, h.y + 5);
      });
      if (w >= 0) K.glow(() => { const R = 2 + w * 5; for (let a = -60; a <= 60; a += 30) { const p = d.at(h.x + 1, h.y + 3, a, R); d.px('#ffe8a0', p.x, p.y); } }, 0.45 * (1 - w));
    },
  },
  // 艾山：彎刀橫在腰前，一手高舉，身子跟著歌左右晃，嘴邊冒出音符
  aishan: {
    br: 3,
    fr: (T) => ({ lean: Math.round(Math.sin(T.t * 1.6 + T.s * 6) * 0.8) }),
    draw(d, K) {
      const h = K.R(10, 12);
      K.W(h, 8 + Math.sin(K.t * 1.6 + K.s * 6) * 10);
      K.L(1, 7);
      const n = K.win(2.4, 0, 0.6);
      if (n >= 0) K.glow(() => { const x = 11 + Math.round(n * 2), y = 6 - Math.round(n * 5); d.px('#fff0b0', x, y, 1, 3); d.px('#fff0b0', x - 1, y + 2, 2, 1); d.px('#fff0b0', x + 1, y); }, 0.9 * (1 - n));
    },
  },
  // 謝夫：機關人，手一格一格地動，沒有過渡；胸口心核一明一暗，偶爾頭頂冒一口蒸氣
  xiefu: {
    br: 0, blink: false,
    fr: (T) => ({ eye: T.win(5, 0.5, 0.53) >= 0 || T.win(5, 0.56, 0.59) >= 0 ? 'shut' : '' }),
    draw(d, K) {
      // 右手指著對面「鎖定」，隔一陣子一格一格舉高、放下；左手彎成直角
      const st = Math.floor(K.cyc(4) * 8);
      const RP = [[12, 11], [12, 11], [12, 11], [11, 9], [10, 7], [10, 7], [11, 9], [12, 11]][st];
      K.L2(0, 12, 0, 14);
      const h = K.R(RP[0], RP[1]);
      K.show(() => d.px('#9aa6b4', h.x, h.y));
      const pulse = 0.5 + 0.5 * Math.sin(K.t * 3);
      K.glow(() => { d.px('#60f0ff', 5, 11, 2, 1); d.px('#ffffff', 5, 11); }, 0.3 + 0.5 * pulse);
      const s = K.win(4, 0.7, 0.95);
      if (s >= 0) K.glow(() => { d.px('#d8e0e8', 6 + Math.round(s * 2), 0 - Math.round(s * 4), 2, 2); d.px('#e8eef4', 5 - Math.round(s), -1 - Math.round(s * 3)); }, 0.6 * (1 - s));
    },
  },
  // 瑤光：整個人輕輕浮起來，雙手捧著星珠，身邊有星點繞著轉
  yaoguang: {
    br: 0,
    fr: (T) => ({ oy: -2 + Math.round(Math.sin(T.t * 1.8 + T.s * 6)) }),
    draw(d, K) {
      const oy = Math.round(Math.sin(K.t * 2.4));
      K.RF(7, 12); K.LF(5, 12);
      K.show(() => P39I.orb(d, 6, 10 + oy, 1, '#d8d0ff'));
      K.glow(() => { for (let i = 0; i < 3; i++) { const a = K.t * 1.5 + i * 2.094; d.px('#fff0a0', 6 + Math.cos(a) * 6, 9 + Math.sin(a) * 2.5); } }, 0.75);
    },
  },
  // 白芷：指縫夾著三根銀針舉在臉旁，一手按著藥囊，盯著對面看
  baizhi: {
    br: 3.2,
    fr: (T) => ({ eye: T.win(4.6, 0.2, 0.5) >= 0 ? 'R' : '' }),
    draw(d, K) {
      K.L(2, 14);
      K.show(() => { d.px('#8a6a3a', 1, 14, 2, 2); d.px('#b08850', 1, 14); });
      const h = K.R(9, 8);
      const tip = K.W(h, -60);
      const g = K.env(4, 0.4, 0.55);
      if (tip && g > 0) K.glow(() => d.px('#ffffff', tip.x, tip.y), g);
    },
  },
  // 墨羽：蹲低身子，弓拿在前面，箭搭在弦上；隔一陣子拉半弓，又慢慢放鬆
  moyu: {
    br: 0,
    fr: (T) => ({ legs: 'crouch', eye: T.win(3, 0, 0.5) >= 0 ? 'R' : '' }),
    draw(d, K) {
      if (K.wk !== 'bow') { K.LF(5, 12); const h = K.R(10, 12); K.W(h, -20); return; }
      const w = K.win(5.5, 0.3, 0.7), pull = w >= 0 ? Stance85.kf(w, [[0, 0], [0.2, 1], [0.8, 1], [1, 0]]) : 0;
      const h = K.R(11, 12);
      const p = K.LF(Stance85.lerp(7, 5, pull), 12);
      K.show(() => { P39I.bow(d, h, pull > 0.05 ? p : null); d.line(d.C.wood, p.x + 1, p.y, h.x + 2, h.y); d.px(d.C.steel, h.x + 3, h.y); });
    },
  },
  // 孫婆婆：駝著背，一手提著茶壺，一手拿茶杯；隔一陣子閉上眼睛啜一口
  sunpo: {
    br: 4,
    fr: (T) => ({ lean: 1, eye: T.win(6, 0.42, 0.6) >= 0 ? 'shut' : '' }),
    draw(d, K) {
      const w = K.win(6, 0.4, 0.62), k = w >= 0 ? Stance85.kf(w, [[0, 0], [0.25, 1], [0.75, 1], [1, 0]]) : 0;
      // 茶壺提在前面
      const h = K.R(11, 12);
      K.show(() => {
        d.px('#7a4a28', h.x - 1, h.y + 1, 4, 2); d.px('#9a6038', h.x - 1, h.y + 1, 4, 1);
        d.px('#7a4a28', h.x + 3, h.y, 1, 1); d.px('#7a4a28', h.x + 4, h.y - 1);
        d.px('#5a3418', h.x, h.y, 2, 1);
      });
      // 茶杯
      const c = K.LF(Stance85.lerp(5, 5, k), Stance85.lerp(13, 9, k));
      K.show(() => { d.px('#e8e0d0', c.x, c.y - 2, 2, 2); d.px('#8a6a30', c.x, c.y - 2, 2, 1); });
      if (k < 0.3) K.glow(() => { const s = K.cyc(1.6); d.px('#e8f0f8', c.x + Math.round(Math.sin(s * 6.3)), c.y - 3 - Math.round(s * 3)); }, 0.5);
    },
  },
  // 海若：提著守燈人的燈籠往前照，燈火一閃一閃
  haire: {
    br: 4.2,
    draw(d, K) {
      K.LF(5, 12);
      const h = K.R(10, 8);
      const sw = Math.round(Math.sin(K.t * 1.7 + K.s * 4) * 0.6);
      K.show(() => {
        d.px('#3a2a1a', h.x, h.y + 1);
        d.px('#6a4a2a', h.x - 1 + sw, h.y + 2, 3, 1);
        d.px('#ffd070', h.x - 1 + sw, h.y + 3, 3, 2);
        d.px('#fff4c0', h.x + sw, h.y + 3);
        d.px('#6a4a2a', h.x - 1 + sw, h.y + 5, 3, 1);
      });
      const fl = 0.3 + 0.12 * Math.sin(K.t * 9) + 0.08 * Math.sin(K.t * 23);
      K.glow(() => d.px('#ffcf70', h.x - 2 + sw, h.y + 2, 5, 4), fl);
    },
  },
  // 莫回：一手負在身後，一手舉起古鏡對著前面，鏡面不時閃過一道光
  mohui: {
    br: 3.8,
    fr: (T) => ({ eye: T.win(6, 0.5, 0.7) >= 0 ? 'R' : '' }),
    draw(d, K) {
      d.back(() => K.L(3, 13, true));
      const h = K.R(10, 10);
      K.show(() => { d.px('#8a6a3a', h.x, h.y - 2, 3, 3); d.px('#c8d8ff', h.x + 1, h.y - 1); d.px('#f0f4ff', h.x + 1, h.y - 2); });
      const s = K.win(3.5, 0, 0.18);
      if (s >= 0) K.glow(() => { d.px('#ffffff', h.x + Math.round(s * 2), h.y - 2 + Math.round(s * 2)); d.ray('#e0f0ff', h.x + 3, h.y - 1, -10, 0, 3 + Math.round(s * 4)); }, 0.85 * (1 - s));
    },
  },
  // 甜姑：大杓子指著對面，一手叉腰，身子往前探；隔幾秒杓子晃來晃去數落人
  tiangu: {
    br: 2.6,
    fr: (T) => ({ lean: 1, eye: T.win(3, 0, 0.25) >= 0 ? 'R' : '' }),
    draw(d, K) {
      K.L2(1, 13, 3, 14);
      const w = K.win(3, 0, 0.25);
      const h = K.R(11, 10);
      K.W(h, w >= 0 ? -10 + Math.sin(w * Math.PI * 6) * 25 : -10);
    },
  },
  // 顧曲：琵琶斜抱在懷裡，琴頸伸到肩膀外面，閉上眼睛撥幾下弦
  guqu: {
    br: 4,
    fr: (T) => ({ eye: T.win(3.6, 0, 0.32) >= 0 ? 'shut' : '' }),
    draw(d, K) {
      const w = K.win(3.6, 0, 0.3), st = w >= 0 ? Math.round(Math.sin(w * Math.PI * 8)) : 0;
      K.show(() => {
        const wd = '#b07840', wl = '#d09a58', dk = '#5a3418';
        d.line(dk, 7, 12, 11, 5); d.line(dk, 8, 12, 12, 5);
        d.px(dk, 11, 4); d.px(dk, 12, 4); d.px('#e8e0d0', 13, 4); d.px('#e8e0d0', 10, 5);
        d.px(dk, 3, 12, 6, 4); d.px(wd, 4, 12, 4, 4); d.px(wl, 4, 12, 3, 1); d.px(dk, 5, 14, 2, 1);
        d.line('#f0e8d8', 5, 15, 10, 6);
      });
      K.R(10, 8);
      K.LF(5, 13 + st);
      if (w >= 0) K.glow(() => { for (let i = 0; i < 2; i++) { const s = (w * 1.5 + i * 0.5) % 1; d.px('#a8dcff', 12 + Math.round(s * 4), 9 - Math.round(s * 6) + i); } }, 0.8);
    },
  },
  // 紅綃：一手高舉拖著紅綢，一手往後伸，踮著腳跟著節拍擺動
  hongxiao: {
    br: 2.4,
    fr: (T) => ({ lean: Math.round(Math.sin(T.t * 2.2 + T.s * 5) * 0.8), oy: T.cyc(2.8) < 0.1 ? -1 : 0 }),
    draw(d, K) {
      const R = K.R(10, 7), L = K.L(0, 13);
      K.glow(() => {
        for (let i = 1; i <= 8; i++) d.px(d.accent, R.x - i, R.y - 1 + Math.round(Math.sin(K.t * 4 - i * 0.8) * 1.5));
        for (let i = 1; i <= 4; i++) d.px(d.accent, L.x - i, L.y + Math.round(Math.cos(K.t * 4 - i * 0.9)));
      }, 0.9);
    },
  },
  // 陸小七：一邊顛著腳，一邊拋接三把飛刀
  xiaoqi: {
    br: 0,
    fr: (T) => ({ oy: T.cyc(0.7) < 0.22 ? -1 : 0 }),
    draw(d, K) {
      const b = K.cyc(0.7) < 0.5 ? 1 : 0;
      K.L(1, 9 + b); K.R(10, 10 - b);
      if (K.q < 0.9) return;
      // 三把飛刀在頭上畫圈
      for (let i = 0; i < 3; i++) {
        const u = (K.t / 1.4 + i / 3) % 1, a = u * Math.PI * 2;
        const x = 5.5 + Math.cos(a) * 4.5, y = 2 - Math.sin(a) * 4;
        if (Math.floor(u * 8) % 2) d.px(d.C.steel, x, y, 1, 2); else d.px(d.C.steel, x, y, 2, 1);
        d.px(d.C.white, x, y);
      }
    },
  },
  // 秋水：兩手握著魚叉斜在身前，靜靜看著水面似的盯住對面；隔一陣子往前探一下
  qiushui: {
    br: 3.6,
    fr: (T) => ({ eye: T.win(5, 0.2, 0.5) >= 0 ? 'R' : '' }),
    draw(d, K) {
      const w = K.win(5, 0.2, 0.4), k = w >= 0 ? Stance85.kf(w, [[0, 0], [0.3, 1], [1, 0]]) : 0;
      const Lh = K.LF(5 + k, 14), Rh = K.RF(9 + k, 12);
      K.W(Rh, -30, { back: 5, len: 6 });
      K.show(() => { d.px(d.skin, Lh.x, Lh.y); d.px(d.skin, Rh.x, Rh.y); });
    },
  },
  // 槐伯：雙手疊在拐杖頭上，駝著背慢慢點頭，身邊飄下一片葉子
  laohuai: {
    br: 4.8,
    fr: (T) => ({ lean: 1, eye: T.win(9, 0.3, 0.55) >= 0 ? 'shut' : '' }),
    draw(d, K) {
      const R = K.R(10, 10);
      K.W(R, 90, { back: 1, len: 7 });
      K.L2(5, 13, 9, 9);
      const c = K.cyc(7);
      if (c < 0.7) K.glow(() => { const u = c / 0.7; d.px('#88c858', 13 - u * 6 + Math.sin(u * 12) * 1.5, -2 + u * 18); }, 0.8);
    },
  },
  // 慧明禪師：單掌立在胸前，閉著眼，另一手垂在身側撥著念珠
  huiming: {
    br: 5,
    fr: () => ({ eye: 'shut' }),
    draw(d, K) {
      const R = K.RF(7, 10);
      K.show(() => { d.px(d.skin, R.x, R.y - 1); d.px(d.skin, R.x, R.y - 2); d.px(d.outline, R.x + 1, R.y - 2, 1, 2); });
      const Lh = K.L(0, 13), n = Math.floor(K.t * 1.2) % 8;
      K.show(() => {
        const P = [[0, 1], [1, 2], [1, 3], [0, 4], [-1, 4], [-2, 3], [-2, 2], [-1, 1]];
        P.forEach(([x, y], i) => d.px(i === n ? '#f0c070' : '#6a3a1c', Lh.x + x, Lh.y + y));
        d.px('#c03030', Lh.x - 1, Lh.y + 5);
      });
      const g = K.env(6, 0.3, 0.7);
      if (g > 0) K.glow(() => { for (let a = 0; a < 360; a += 40) { const p = d.at(5.5, 4, a, 6); d.px('#fff4c0', p.x, p.y); } }, 0.35 * g);
    },
  },
  // 青苗：兩手往兩邊張開，手上冒出小芽，在原地一蹦一蹦，身邊有葉子轉
  miao: {
    br: 0,
    fr: (T) => { const c = T.cyc(1.1); return { oy: c < 0.28 ? -Math.round(Math.sin(c / 0.28 * Math.PI) * 2) : 0 }; },
    draw(d, K) {
      const up = K.fr.hop < 0 ? 1 : 0;
      const R = K.R(12, 10 - up), L = K.L(-1, 10 - up);
      K.show(() => { for (const h of [R, L]) { d.px('#4a9a3a', h.x, h.y - 1); d.px('#a8f078', h.x - 1, h.y - 2); d.px('#a8f078', h.x + 1, h.y - 2); } });
      K.glow(() => { for (let i = 0; i < 2; i++) { const a = K.t * 1.3 + i * Math.PI; d.px('#88d860', 5.5 + Math.cos(a) * 7, 6 + Math.sin(a) * 2, 2, 1); } }, 0.8);
    },
  },
  // 沈硯：鐵尺平指對面，另一手亮出腰牌；站得筆直，眼睛不離對手
  shenyan: {
    br: 4.2,
    fr: () => ({ eye: 'R' }),
    draw(d, K) {
      const R = K.R(11, 11);
      K.W(R, 0, { len: 5 });
      const Lh = K.LF(5, 9);
      K.show(() => { d.px('#a87820', Lh.x - 1, Lh.y - 2, 2, 2); d.px('#ffe080', Lh.x - 1, Lh.y - 2); });
      const g = K.env(5, 0.2, 0.32);
      if (g > 0) K.glow(() => { d.px('#ffffff', Lh.x - 1, Lh.y - 3); d.px('#ffe080', Lh.x - 2, Lh.y - 2); d.px('#ffe080', Lh.x + 1, Lh.y - 1); }, g);
    },
  },
  // 拾光：手心托著小沙漏伸向前面，人微微浮起，另一手邊飄著光點；隔一陣子沙漏自己翻過來
  shiguang: {
    br: 0,
    fr: (T) => ({ oy: -1 + Math.round(Math.sin(T.t * 1.2 + T.s * 3)) }),
    draw(d, K) {
      const Rh = K.R(11, 10), x = Rh.x, y = Rh.y - 2;
      const w = K.win(6, 0, 0.08);
      K.show(() => {
        const gd = '#a87818';
        if (w >= 0) { d.px(gd, x - 2, y - 1, 1, 3); d.px(gd, x + 2, y - 1, 1, 3); d.px('#e8c060', x - 1, y, 3, 1); d.px('#d8e8f0', x - 1, y - 1, 3, 1); return; }
        const top = K.cyc(6) < 0.5 ? 1 : 0;
        d.px(gd, x - 1, y - 3, 3, 1); d.px(gd, x - 1, y + 1, 3, 1);
        d.px(top ? '#e8c060' : '#c8e0f0', x - 1, y - 2, 3, 1); d.px('#e8c060', x, y - 1);
        d.px(top ? '#c8e0f0' : '#e8c060', x - 1, y, 3, 1);
      });
      K.glow(() => d.px('#ffe490', x - 1, y - 3, 3, 5), 0.18);
      const L = K.L(-1, 11);
      K.glow(() => { for (let i = 0; i < 3; i++) { const s = (K.t * 0.6 + i / 3) % 1; d.px('#ffe490', L.x + Math.round(Math.sin(s * 9 + i) * 1.5), L.y - 1 - Math.round(s * 5)); } }, 0.7);
    },
  },
  // 沒有特別設計的人：兵器斜指前方，空手的就舉起雙拳
  _any: {
    br: 3,
    draw(d, K) {
      if (Stance85.bare(K.wk)) { K.R(10, 10); K.LF(6, 11); return; }
      const h = K.R(10, 11);
      K.W(h, -40);
      K.LF(4, 13);
    },
  },
};

// ============================================================
//  掛上去（只在瀏覽器）
// ============================================================
(function () {
  if (typeof Pose39 === 'undefined' || typeof POSE39_MOTIONS === 'undefined' || typeof Explore === 'undefined') return;
  // 沒有出招的時候回傳站姿
  const st0 = Pose39.state;
  Pose39.state = function (id) {
    const s = st0.apply(this, arguments);
    if (s) return s;
    try { return Stance85.state(id); } catch (e) { return null; }
  };
  // 身體換成站姿的版本
  const b0 = Pose39.body;
  Pose39.body = function (look, ph, id) {
    if (typeof ph === 'string' && ph.startsWith('s85')) { try { return Stance85.body(look, id, ph); } catch (e) { } }
    return b0.apply(this, arguments);
  };
  // 手臂和兵器
  POSE39_MOTIONS.s85 = function (d, k) { Stance85.paint(d, k); };
  // 浮空、小跳：記下這個人要往上挪幾格，手臂和身體一起挪
  const ops0 = Pose39.ops;
  Pose39.ops = function (id, look, st) {
    Stance85.oy = st && st.s85 && Stance85.fr[id] ? Stance85.fr[id].hop || 0 : 0;
    return ops0.apply(this, arguments);
  };
  const pt0 = Pose39.paint;
  Pose39.paint = function (g, ops, l, dx, dy, s) { return pt0.call(this, g, ops, l, dx, dy + (Stance85.oy || 0) * s, s); };
  const d0 = Explore.draw;
  if (!d0) return;
  Explore.draw = function (g) {
    if (!g || Explore.headless || !Explore.run) return d0.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    g.drawImage = function (img) {
      if (img && img._s85 && Stance85.oy && arguments.length >= 9) {
        const a = Array.prototype.slice.call(arguments);
        a[6] += Stance85.oy * (a[7] / 12);
        return di0.apply(this, a);
      }
      return di0.apply(this, arguments);
    };
    try { return d0.apply(this, arguments); }
    finally { if (own) g.drawImage = di0; else delete g.drawImage; Stance85.oy = 0; }
  };
})();
