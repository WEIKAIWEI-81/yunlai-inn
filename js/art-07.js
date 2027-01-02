// 畫面第 7 包：原本的 11 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v85stance、v87entry、v89bg、v93lava、v93entry、v93entry2、v95tower、v98arena、v98fx、v101look、v113fx

;
// ===== [v85stance.js] 戰鬥備戰站姿：遇敵時每個人擺自己的架勢（劍無歸閉眼抱胸、呂布拄戟叉腰等，表在 `ST85`），隔一陣子做一個小動作，… =====
// 用途：戰鬥備戰站姿：遇敵時每個人擺自己的架勢（劍無歸閉眼抱胸、呂布拄戟叉腰等，表在 `ST85`），隔一陣子做一個小動作，出招完回到站姿，戰鬥結束收回。包 `Pose39.state/body/ops/paint`、`Explore.draw`，只改畫面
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
  // 慢慢來回晃（v 是 -1～1）只停在兩頭，n = 3 時中間也停。2026-12-26：兵器的角度一直慢慢變的話，護手、刀背、亮點、尖端
  // 會各自在不同的時間跳一格，看起來像雜點在飄；停在幾個固定的位置，整把一次換過去就乾淨了
  step(v, n = 2) { return n > 2 && Math.abs(v) < 0.625 ? 0 : v < 0 ? -1 : 1; },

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
    if (Explore.anim && Explore.anim.hurt && Explore.anim.hurt.id === id) fr.eye = 'shut';   // v191：挨打的那一下閉眼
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
      if (base[12][o] === 'd' || base[12][o] === 'o') {
        const out = o === 1 ? 0 : 11;
        base[12][o] = base[12][out] === '.' ? '.' : (base[11][o] !== '.' ? base[11][o] : base[12][out]);
      }
      if (base[11][c] === 'd' || base[11][c] === 'o') base[11][c] = 'k';
    };
    fix(2, 1); fix(9, 10);
    if (eye && eye !== 'open') Stance85.eyes(base, eye);
    const dy = +dyS || 0, dx = +leanS || 0;
    const out = Array.from({ length: 18 }, () => Array(16).fill('.'));   // 左右各多 2 欄：身子往旁邊傾的時候，長頭髮、馬尾邊上的描邊才不會被切掉（2026-12-26）
    for (const y of [16, 17]) for (let x = 0; x < 12; x++) {
      const ch = base[y][x]; if (ch === '.') continue;
      out[y][x + 2 - ((legs === 'wide' || legs === 'crouch') && x < 6 ? 1 : 0)] = ch;   // 跨開：左腳往外一格
    }
    if (out[16][7] === '.' && base[16][5] !== '.' && !'.k'.includes(base[16][6])) out[16][7] = out[16][8];   // 長裙的下襬跨開時補上中間那一格（中間本來就開衩的不補）
    for (let y = 15; y >= 0; y--) for (let x = 0; x < 12; x++) {
      const ch = base[y][x]; if (ch === '.') continue;
      if (y + dy <= 17) out[y + dy][x + 2 + (y < 13 ? dx : 0)] = ch;
    }
    const c = PX.fromWide(out.map(r => r.join('')), charPalette(look, id || undefined));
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
      case 'spear': { const t = P39I.shaft(d, h, ang, o.back != null ? o.back : 4, o.len || 7, C.wood); P39I.spearHead(d, t, ang); return t; }   // v211
      case 'crossbow': P39I.crossbow(d, h, true); return h;
      case 'whip': { const t = Stance85.now(); d.px(C.woodD, h.x, h.y, 2, 1); for (let i = 1; i <= 5; i++) d.px(i % 3 ? '#8a5228' : '#c08850', h.x + 1 + Math.round(Math.sin(t * 2 + i) * 0.8), h.y + i); return h; }
      case 'cane': return P39I.cane(d, h, ang > -60 ? -90 : ang, 0);
      case 'whisk': return P39I.whisk(d, h, ang, Stance85.step(Math.sin(Stance85.now() * 1.6), 3) * 10);
      case 'lantern': P39I.lantern(d, h, 0.4 + 0.3 * Math.sin(Stance85.now() * 3)); return h;
      case 'abacus': P39I.abacus(d, h.x - 2, h.y - 2); return h;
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
      K.W(h, -40 + Stance85.step(Math.sin(K.t * 2.1 + K.s * 6)) * 4);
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
      K.W(h, -60 + Stance85.step(Math.sin(K.t * 2.2 + K.s * 9), 3) * 10, { open: true });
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
      const w = K.win(5.5, 0, 0.28);
      const u = w >= 0 ? Stance85.kf(w, [[0, 0], [0.18, 1], [0.82, 1], [1, 0]]) : 0;
      const h = K.R(10, Stance85.lerp(10, 8.8, u));
      K.W(h, Stance85.lerp(-45, -18, u) + (u > 0.7 ? Stance85.step(Math.sin(K.t * 4.5)) * 6 : 0), { open: u > 0.35 });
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
      const tp = K.win(3.8, 0, 0.24), by = tp >= 0 ? -Math.sin(tp * Math.PI * 2) * 0.9 : 0;
      const h = K.R(10, 10 + by);
      K.W(h, -75 + by * 8);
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
      K.W(h, 8 + Stance85.step(Math.sin(K.t * 1.6 + K.s * 6), 3) * 10);   // 跟身子一起換邊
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
      const a = K.cyc(0.7) * Math.PI * 2;
      K.L(1 + Math.cos(a) * 0.6, 9.5 + Math.sin(a) * 1.1);
      K.R(10 - Math.cos(a) * 0.6, 9.5 - Math.sin(a) * 1.1);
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
      K.L2(5, 12, 8, 10);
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
      K.W(h, -40 + Stance85.step(Math.sin(K.t * 2 + K.s * 6)) * 4);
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
  const st0 = Layers.below('Pose39.state', 'v85stance', Pose39);
  Layers.add('Pose39.state', 'v85stance', function (id) {
    const s = st0.apply(this, arguments);
    if (s) return s;
    try { return Stance85.state(id); } catch (e) { return null; }
  }, Pose39);
  // 身體換成站姿的版本
  const b0 = Layers.below('Pose39.body', 'v85stance', Pose39);
  Layers.add('Pose39.body', 'v85stance', function (look, ph, id) {
    if (typeof ph === 'string' && ph.startsWith('s85')) { try { return Stance85.body(look, id, ph); } catch (e) { Dbg.err(e); } }
    return b0.apply(this, arguments);
  }, Pose39);
  // 手臂和兵器
  POSE39_MOTIONS.s85 = function (d, k) { Stance85.paint(d, k); };
  // 浮空、小跳：記下這個人要往上挪幾格，手臂和身體一起挪
  const ops0 = Layers.below('Pose39.ops', 'v85stance', Pose39);
  Layers.add('Pose39.ops', 'v85stance', function (id, look, st) {
    Stance85.oy = st && st.s85 && Stance85.fr[id] ? Stance85.fr[id].hop || 0 : 0;
    return ops0.apply(this, arguments);
  }, Pose39);
  const pt0 = Layers.below('Pose39.paint', 'v85stance', Pose39);
  Layers.add('Pose39.paint', 'v85stance', function (g, ops, l, dx, dy, s) { return pt0.call(this, g, ops, l, dx, dy + (Stance85.oy || 0) * s, s); }, Pose39);
  const d0 = Layers.below('Explore.draw', 'v85stance', Explore);
  if (!d0) return;
  Layers.add('Explore.draw', 'v85stance', function (g) {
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
  }, Explore);
})();

;
// ===== [v87entry.js] 頭目登場的特別動作和「強敵襲來」警告：頭目、異種出現前先跳一段照鼓點走的警告（一筆墨刷過去，大小不一的四個字一拍一個… =====
// 用途：頭目登場的特別動作和「強敵襲來」警告：頭目、異種出現前先跳一段照鼓點走的警告（一筆墨刷過去，大小不一的四個字一拍一個從不同方向飛進來拼成一幅字，蓋朱印、寫名字，最後一道刀光把整幅字劈成兩半滑開；頭目紅金色、異種紫色，樣式在 css/v87.css，拍子表 `ENTRY87.W`、字的排法 `ENTRY87.CH`）；27 隻頭目各有一套登場（表在 `ENTRY87.T`，例如燼心地龍從岩漿柱裡衝出來、殭屍王從地底掙出來、隕星天狗從撕開的異空間鑽出來），現身那一下才出現血條、小兵、戰場變化和頭目曲；登場播完才開始第一回合，點畫面可以跳過；無頭模擬、快轉、比武、重播都不放。包 `Explore.startBattle/encounter/mon`、`BGM.scene`、`Synth.sfx`，load 後 300ms 再包 `Explore.draw/drawFx/update`
// ============================================================
//  v87：頭目登場的特別動作，和「強敵襲來」警告
//  ・頭目和異種一出現，先跳「強敵襲來」：一筆墨從左邊刷過去，一道朱紅從右邊刷回來墊在下面；
//    四個字大小不一（強、襲大，敵、來小），照鼓點從不同方向飛進來拼成一幅字，每個字落下時背後濺開一團墨。
//    鑼鈸那一下蓋上朱印、名字寫上朱紅那一筆；停半拍，一道刀光斜斜劃過整幅字，下一拍沿著刀痕裂成兩半往兩邊滑開，
//    後面正在登場的頭目就露出來了（咚、咚、強、敵、襲、來、鏘、……、鏘、轟）。
//    頭目是紅金色，異種是紫色。鼓聲用 WebAudio 照拍子排好，跟畫面對得上（ENTRY87.W 是拍子表、ENTRY87.CH 是字的排法）
//  ・警告快收掉時，頭目開始自己的登場。27 隻各有一套動作和特效（表在 ENTRY87.T），例如：
//    燼心地龍從噴發的岩漿柱裡衝出來、殭屍王一下一下從地底下掙出來、隕星天狗先抓開一道異空間的裂縫再從裡面鑽出來
//  ・頭目現身之前，牠的血條、光暈、戰場變化和小兵都先藏著；現身那一下（閃光、震動）才一起出現，
//    v153（2026-12-19 使用者要求「異種跟王的音樂，在強敵襲來時就開始播放」）：頭目曲、異種曲在「強敵襲來」一跳出來就開始放
//    （以前頭目曲等現身那一下才放；異種在遇敵時跳警告，要按了戰鬥才換曲）。遇敵還沒選的時候也放異種曲，逃走就換回祕境的曲子
//  ・登場播完才開始第一回合，頭目頭上的第一句台詞也等到那時候才冒出來。點一下畫面可以跳過
//  ・異種：遇敵時（還沒選戰鬥或逃走）先跳紫色警告，牠從一團紫色妖氣裡凝出來；寶箱裡跳出來的、劇情裡的異種戰在開打時跳
//  ・無頭模擬、快轉、比武、圖鑑重播都不放；戰鬥速度調快時整段一起變快
//  ・v109：整段放慢 ×1.2（ENTRY87.B 0.2 → 0.24）；遇到異種時照實際遇到的那一隻判斷要不要放（以前抽到沒有異種的妖物、
//    被 v86 換成異種時不放），對話還開著就等說完再放
//  ・只改畫面和聲音，不動戰鬥。開打那一刻不呼叫 Math.random（v66 錄頭目戰時，那一刻的亂數是戰鬥用的種子亂數）
//  （包 Explore.startBattle、encounter、mon、BGM.scene、Synth.sfx；load 後 300ms 再包 Explore.draw、drawFx、update，
//    排在 v79finish 外面。頭目還沒現身時，畫面那一層暫時把 r.battle 換成只有頭目一隻的遇敵狀態來畫）
// ============================================================

const ENTRY87 = {
  B: 0.24,       // 一個八分音符幾秒（125 BPM；v109 從 0.2 放慢成 ×1.2）
  OV: 0.72,      // 頭目在警告收掉之前多久開始登場（秒；v109 跟著 ×1.2）
  LOOK: 0.12,    // 聲音提早多久排進 WebAudio（秒）
  // 警告的拍子（第幾個八分音符）：boom 開場的鼓、ban 朱紅那一筆、chars 四個字落下、crash 鑼鈸（朱印）、
  // slash 刀光劃過、cut 裂開、len 總長
  W: {
    boss: { boom: [0, 2], ban: 2, chars: [4, 5, 6, 7], crash: 8, slash: 10, cut: 11, len: 13 },
    elite: { boom: [0], ban: 1, chars: [2, 3, 4, 5], crash: 6, slash: 7.5, cut: 8.5, len: 10 },
  },
  WORD: ['強', '敵', '襲', '來'],
  // 四個字：中心位置（框寬、框高的 %）、大小（框寬的幾倍）、從哪裡飛進來（以字的大小為單位）和那時轉幾度、落定後歪幾度
  CH: [
    { x: 28, y: 43, s: 0.21, fx: -0.8, fy: -0.5, fr: -20, r: -5 },
    { x: 42.5, y: 57, s: 0.115, fx: -0.1, fy: 1.2, fr: 16, r: 4 },
    { x: 57.5, y: 42, s: 0.21, fx: 0.8, fy: -0.6, fr: 18, r: 3 },
    { x: 72.5, y: 56, s: 0.13, fx: 1.1, fy: 0.3, fr: -14, r: -4 },
  ],
  CUT: [78, 16],  // 刀痕：左端、右端在框高的幾 %
  ELITE_OV: 0.48, // 異種在警告收掉之前多久開始凝聚（v109 跟著 ×1.2）
  T: {},          // 每隻頭目的登場（下面填）
};

// ---------- 小工具 ----------
const K87 = {
  cl: (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  seg: (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))),
  ease(x) { x = K87.cl(x); return x * x * (3 - 2 * x); },
  out(x) { x = K87.cl(x); return 1 - (1 - x) * (1 - x) * (1 - x); },
  inn(x) { x = K87.cl(x); return x * x; },
  back(x) { x = K87.cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  rr: (a, b) => a + Math.random() * (b - a),
  pick: (a) => a[Math.floor(Math.random() * a.length)],
  // 同一個種子每一格畫面都得到同一串數字（裂縫、劍的位置不會亂跳）
  sr(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  // 吼叫：這段時間換成出手的姿勢
  pz: (t, at, d = 0.35) => (t >= at && t < at + d ? 'atk' : null),
};

// ============================================================
//  流程
// ============================================================
const Entry87 = {
  cur: null,      // 正在放的登場
  pre: null,      // 開打（或遇敵）的那一刻，還不知道要不要放
  raw: false,     // 自己在畫的時候，不要再攔
  parts: [],      // 粒子
  timer: null,
  mon0: null,
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t).replace(/[<>&"]/g, ''); },
  now() { return performance.now(); },
  rate() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 1 / 0.72 : 1; },
  live(r) {
    return !!(r && typeof Explore !== 'undefined' && !Explore.headless && !r.fast && !r.arena && !r.rp66 && !r.over
      && typeof document !== 'undefined' && document.body
      && !(typeof RP66 !== 'undefined' && RP66.mode === 'play')
      && !(typeof Fin79 !== 'undefined' && Fin79.cur));
  },
  isBoss(id) { const d = typeof ENEMIES !== 'undefined' && ENEMIES[id]; return !!(d && d.boss && !d.arena && !d.look); },
  idOf(spec) { return typeof spec === 'string' ? spec : Array.isArray(spec) ? spec[0] : spec && spec.id; },
  shake(v) { Explore.shake = Math.max(Explore.shake || 0, v); },
  flash(C, c, a, d) { if (C) C.fl.push({ e: C.e, d: d || 0.3, c, a }); },
  once(C, key, t, at) { if (t >= at && !C.once[key]) { C.once[key] = true; return true; } return false; },

  // 開始（開打或遇敵那一刻呼叫；這裡不能用 Math.random）
  begin(o) {
    if (Entry87.cur) Entry87.finish(Entry87.cur, true);   // 上一段還沒播完：直接收掉（不放現身特效，這裡可能在種子亂數裡）
    const boss = o.kind === 'boss', id = o.id;
    const T = boss ? (ENTRY87.T[id] || ENTRY87.T._default) : ENTRY87.T._elite;
    const W = ENTRY87.W[boss ? 'boss' : 'elite'], B = ENTRY87.B, wl = W.len * B;
    const e0 = boss ? wl - ENTRY87.OV : wl - ENTRY87.ELITE_OV;   // 登場的第 0 秒落在整段的哪裡
    const C = Object.assign({
      kind: o.kind, boss, id, T, W, wl, e0, e: 0, te: -e0, t0: Entry87.now(), rate: Entry87.rate(),
      cues: [], fl: [], once: {}, mons: [], held: [], hitDone: false, shown: false, done: false,
      S: { show: false }, B: null,
    }, o);
    C.end = Math.max(wl, e0 + T.dur);
    C.size = boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(id).s : Explore.foeW(id, true) / 2;
    C.fake = o.b ? { spec: { id, L: o.b.L, adds: [] }, opts: { elite: !!o.b.elite, el86: !!o.b.el86 }, loot: null, fake87: true } : null;
    // 聲音：警告的鼓，再接頭目自己的
    const q = (e, f) => C.cues.push({ e, f });
    W.boom.forEach((n) => q(n * B, boss ? 'w87_boom' : 'w87_eboom'));
    q(0, boss ? 'w87_drone' : 'w87_edrone');
    W.chars.forEach((n, i) => { q(n * B, 'w87_c' + (i + 1)); q(n * B, () => Entry87.shake(ENTRY87.CH[i].s > 0.16 ? 0.22 : 0.12)); });
    q(W.crash * B, boss ? 'w87_crash' : 'w87_ecrash'); q(W.crash * B, () => Entry87.shake(0.35));
    q(W.slash * B, boss ? 'w87_slash' : 'w87_eslash'); q(W.slash * B, () => { if (Entry87.cur === C) Entry87.flash(C, '255,255,255', 0.2, 0.12); });
    q(W.cut * B, boss ? 'w87_cut' : 'w87_ecut'); q(W.cut * B, () => Entry87.cutFx(C));
    (T.snd || []).forEach(([t, n]) => q(e0 + t, n));
    if (T.roar != null) q(e0 + T.roar, 'voice');
    C.cues.sort((a, b) => a.e - b.e);
    C.beats = [...W.boom, ...W.chars, W.crash, W.cut].map((n) => n * B);
    C.big = [W.crash * B, W.cut * B];
    Explore.anim.enemyIn = 0;
    Entry87.cur = C;
    Entry87.parts.length = 0;
    // v153：曲子跟著警告一起換（遇敵的異種：這一次遇敵記下來，BGM.scene 的 v87entry 層看它）
    if (C.enc) C.enc.m153 = true;
    try { if (typeof BGM !== 'undefined' && BGM.update) BGM.update(); } catch (e) { Dbg.err(e); }
    try { Entry87.dom(C); } catch (e) { console.warn('v87entry', e); }
    C.safe = setTimeout(() => Entry87.finish(C), (C.end / C.rate + 8) * 1000);   // 保險：怎樣都會收掉，不會卡住戰鬥
    if (!Entry87.timer) Entry87.timer = setInterval(Entry87.tick, 25);
    setTimeout(Entry87.tick, 0);
    return C;
  },
  // 每 25 毫秒：排聲音、到點換階段
  tick() {
    const C = Entry87.cur;
    if (!C) { clearInterval(Entry87.timer); Entry87.timer = null; return; }
    const r = Explore.run;
    if (!r || r !== C.r || r.over || (C.b && r.battle !== C.b) || (!C.b && C.enc && r.encounter !== C.enc)) return Entry87.finish(C, true);
    C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0;
    for (const q of C.cues) {
      if (q.done || q.e > C.e + ENTRY87.LOOK) continue;
      q.done = true;
      if (C.e - q.e > 0.25) continue;   // 分頁在背景、晚了很多：不補放
      const dl = Math.max(0, (q.e - C.e) / C.rate);
      try {
        if (typeof q.f === 'function') { if (dl > 0.03) setTimeout(q.f, dl * 1000); else q.f(); }
        else if (q.f === 'voice') { if (typeof Voice41 !== 'undefined' && Voice41.say) Voice41.say(C.b || C.id, 'cry', dl); }
        else if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(q.f, dl);
      } catch (e) { Dbg.err(e); }
    }
    if (!C.hitDone && C.te >= C.T.hit) Entry87.hit(C);
    if (C.e >= C.end) Entry87.finish(C);
  },
  // 現身的那一下：換回真正的戰鬥畫面（血條、光暈、小兵、戰場變化）；v153 起頭目曲在警告開始時就放了
  hit(C) {
    if (C.hitDone) return;
    C.hitDone = true; C.shown = true;
    Entry87.shake(C.T.shake != null ? C.T.shake : 0.45);
    Entry87.flash(C, C.T.flash || '255,255,255', C.T.flashA != null ? C.T.flashA : 0.55, 0.38);
    try {
      const B = C.B || Entry87.geo(C);
      if (C.T.onHit) C.T.onHit(C, B);
      // 小兵、同夥從煙裡冒出來
      const b = C.b, r = C.r;
      if (b && b.adds && b.adds.length && Explore.foePos) for (const a of b.adds) { const p = Explore.foePos(a); if (p) P87.puff(p.x, p.y + (p.h || 40) * 0.3, C.boss); }
      else if (!b && C.enc && C.enc.spec && C.enc.spec.adds) C.enc.spec.adds.forEach((m, i) => { const w = Explore.addW(m.id, false); P87.puff(Explore.addX({ slot: i }), Explore.addFoot(false) - w * 0.25, false); });
      void r;
    } catch (e) { Dbg.err(e); }
  },
  // 收尾：拿掉警告、放出等著的台詞和第一回合
  finish(C, abort) {
    if (!C || C.done) return;
    C.done = true;
    if (Entry87.cur === C) Entry87.cur = null;
    clearTimeout(C.safe);
    if (!abort && !C.hitDone) Entry87.hit(C);   // 點畫面跳過：直接現身
    C.shown = true;
    if (C.el) { const el = C.el; C.el = null; if (C.box) C.box.classList.add('out'); setTimeout(() => el.remove(), 200); }
    try { if (typeof BGM !== 'undefined' && BGM.update) BGM.update(); } catch (e) { Dbg.err(e); }
    const r = Explore.run;
    const same = !!(r && r === C.r && !r.over && (!C.b || r.battle === C.b) && (C.b || !C.enc || r.encounter === C.enc));
    // 頭上的第一句台詞（叫聲在現身時叫過了，這裡不再叫一次）
    const mons = C.mons; C.mons = [];
    if (same && mons.length) {
      const V = typeof Voice41 !== 'undefined' ? Voice41 : null, say0 = V && V.say;
      if (V) V.say = function () { return false; };
      try { for (const m of mons) { try { Entry87.mon0.apply(m[0], m[1]); } catch (e) { Dbg.err(e); } } }
      finally { if (V) V.say = say0; }
    }
    // 第一回合
    const held = C.held; C.held = [];
    if (same) for (const [fn, ms] of held) setTimeout(fn, Math.max(0, ms || 0));
  },
  skip() { const C = Entry87.cur; if (C) Entry87.finish(C); },
  // 決定不放（例如異種被換回一般妖物）：把攔下來的東西照原樣放出去
  flushPre(P, held) {
    for (const m of P.mons) { try { Entry87.mon0.apply(m[0], m[1]); } catch (e) { Dbg.err(e); } }
    for (const [fn, ms] of held || []) setTimeout(fn, Math.max(0, ms || 0));
  },

  // ---------- 位置 ----------
  // 跟 explore.js 畫敵人的算法一樣：貼圖（不含留白）的方框，加上頭目的受擊中心和嘴
  geo(C) {
    const d = ENEMIES[C.id] || {}, t = Explore.t || 0;
    const flyS = Explore.hover(C.id);
    let w, cx, ft, hx, hy, mouth = null, at = {}, fly = flyS;
    if (C.boss && typeof BOSS57 !== 'undefined') {
      const L = BOSS57.get(C.id); w = L.w; cx = L.x; ft = L.foot; fly = flyS && !L.ground;
      hx = L.cx; hy = L.cy; mouth = L.mouth; at = L.at;
    } else { w = Explore.foeW(C.id, true); cx = 240; ft = 166; }
    const off = fly ? 10 + Math.round(Math.sin(t * 3) * 3) : 0;
    ft -= off;
    if (hx == null) { hx = cx; hy = ft - w / 2; } else hy -= off;
    const vx = (Math.max(cx - w / 2, 6) + Math.min(cx + w / 2, 314)) / 2;   // 畫面裡看得到的那一塊的中間（大型的頭目有一半在畫面外）
    return { x: cx - w / 2, y: ft - w, w, h: w, cx, ft, top: ft - w, cy: ft - w / 2, hx, hy, vx, mouth, at };
  },

  // ---------- 警告（HTML，蓋在戰鬥畫面上） ----------
  // 一筆墨從左刷到右，朱紅一筆從右刷回來墊在下面；四個字從不同方向飛進來，落下時背後濺開一團墨；
  // 鑼鈸那一下蓋朱印、寫上名字；刀光斜斜劃過，下一拍整幅字沿刀痕裂成兩半滑開。
  // 要裂成兩半，所以同一幅字放兩份（.w87-half.a 上半、.b 下半，各用 clip-path 切）；刀光劃過之前只看得到 .a 的整張。
  // 這裡不能用 Math.random（開打那一刻），墨跡用頭目 id 當種子
  n87: 0,
  dom(C) {
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const el = document.createElement('div');
    el.id = 'w87';
    el.addEventListener('click', (ev) => { ev.stopPropagation(); Entry87.skip(); });
    el.addEventListener('touchmove', (ev) => ev.preventDefault(), { passive: false });
    const box = document.createElement('div');
    box.className = 'w87-box' + (C.boss ? '' : ' el');
    const W = C.W, L = W.len, b = ENTRY87.B / C.rate, s = (n) => (Math.max(0, n) * b).toFixed(3) + 's';
    // 刀痕：從左邊往右上斜。--ba 角度、--bl 長度；--k 刀光劃過時兩半先錯開一點，--s 裂開後滑多遠（上半往右上，下半反過來）
    const [y1, y2] = ENTRY87.CUT, Wd = R.width, Hd = R.height;
    const lx = Wd, ly = (y2 - y1) / 100 * Hd, ln = Math.hypot(lx, ly) || 1, ux = lx / ln, uy = ly / ln, nx = uy, ny = -ux;
    const px = (v) => v.toFixed(1) + 'px';
    const mv = (k, a, c) => `--${k}x:${px((ux * a + nx * c) * Wd)};--${k}y:${px((uy * a + ny * c) * Wd)};`;
    box.style.cssText = `left:${R.left}px;top:${R.top}px;width:${Wd}px;height:${Hd}px;--w:${Wd}px;` +
      `--y1:${y1}%;--y2:${y2}%;--ba:${Math.atan2(ly, lx).toFixed(4)}rad;--bl:${px(ln)};` + mv('k', 0, 0.0025) + mv('s', 0.07, 0.03);
    let sd = 7;
    for (const ch of String(C.id || '')) sd = (Math.imul(sd, 31) + ch.charCodeAt(0)) >>> 0;
    const CH = ENTRY87.CH, n = ++Entry87.n87;
    const ink = Entry87.brush(sd, { h: 76, hair: 10, gap: 9 }), ban = Entry87.brush(sd + 7, { h: 58, hair: 6, gap: 4 });
    const sp = ENTRY87.WORD.map((c, i) => {
      const o = CH[i], z = (o.s * 1.6).toFixed(3);
      return `<div class="w87-sp" style="left:${o.x}%;top:${o.y}%;width:calc(var(--w) * ${z});height:calc(var(--w) * ${z});animation:w87splat ${s(0.9)} cubic-bezier(.2,1.3,.4,1) ${s(W.chars[i])} both">${Entry87.splat(sd + i * 101)}</div>`;
    }).join('');
    // 字在落下那一拍剛好砸到（飛的動畫 40% 的地方），所以提早一點出發
    const chars = ENTRY87.WORD.map((c, i) => {
      const o = CH[i];
      return `<span class="w87-c" style="left:${o.x}%;top:${o.y}%;font-size:calc(var(--w) * ${o.s});--fx:${o.fx}em;--fy:${o.fy}em;--fr:${o.fr}deg;--r:${o.r}deg;` +
        `animation:w87fly ${s(1.2)} cubic-bezier(.35,.6,.4,1) ${s(W.chars[i] - 0.48)} both"><i class="o">${c}</i><i class="f">${c}</i></span>`;
    }).join('');
    const nm = Entry87.esc(C.name || '');
    const jolt = W.chars.map((t, i) => `w87jolt${CH[i].s > 0.16 ? 'L' : 'S'} ${s(0.9)} ease-out ${s(t)}`).concat(`w87bang ${s(2.2)} ease-out ${s(W.crash)}`).join(',');
    const art = (k) => `<div class="w87-art" style="animation:${jolt}">` +
      `<div class="w87-ink" style="animation:w87wipeL ${s(1.7)} cubic-bezier(.3,.8,.3,1) 0s both">${ink.replace(/MID/g, `w87m${n}${k}a`)}</div>` +
      `<div class="w87-ban" style="animation:w87wipeR ${s(1.5)} cubic-bezier(.3,.8,.3,1) ${s(W.ban)} both">${ban.replace(/MID/g, `w87m${n}${k}b`)}</div>` +
      sp + chars +
      `<div class="w87-seal" style="animation:w87seal ${s(1.1)} cubic-bezier(.3,.7,.4,1) ${s(W.crash - 0.44)} both"><b>${C.boss ? '頭目' : '異種'}</b></div>` +
      (nm ? `<div class="w87-name"><span style="animation:w87name ${s(2)} cubic-bezier(.2,.9,.3,1) ${s(W.crash + 0.3)} both">${nm}</span></div>` : '') +
      `<div class="w87-shine" style="animation:w87shine ${s(2.5)} ease-out ${s(W.crash)} both"></div>` +
      `</div>`;
    const sw = W.slash, cu = W.cut, out = `${s(L - cu)} cubic-bezier(.15,.7,.3,1) ${s(cu)} forwards`;
    const half = (k) => `<div class="w87-half ${k ? 'b' : 'a'}" style="animation:${k ? 'w87on' : 'w87clip'} 1ms linear ${s(sw)} both, ` +
      `w87crack${k ? 'B' : 'A'} ${s(0.5)} ease-out ${s(sw + 0.4)} forwards, w87split${k ? 'B' : 'A'} ${out}">${art(k)}</div>`;
    box.innerHTML = half(0) + half(1) +
      `<div class="w87-blade" style="animation:w87blade ${s(0.45)} cubic-bezier(.4,0,.6,1) ${s(sw)} both, w87bladeX ${s(1.4)} ease-out ${s(cu)} forwards"></div>` +
      `<div class="w87-tip" style="animation:w87tip ${s(0.5)} cubic-bezier(.4,0,.6,1) ${s(sw)} both"></div>` +
      `<div class="w87-flash" style="animation:w87flash ${s(1.6)} ease-out ${s(W.crash)} both, w87flashS ${s(0.8)} ease-out ${s(sw)}, w87flash ${s(1.6)} ease-out ${s(cu)} forwards"></div>`;
    el.appendChild(box);
    document.body.appendChild(el);
    C.el = el; C.box = box;
  },
  // 一筆墨的 SVG（畫在 1000×200 裡，拉伸到放的地方）：左邊起筆圓鈍，越往右越細，收筆散成幾道飛白。
  // o.h 筆的半寬、o.hair 收筆的毛數、o.gap 筆裡面透光的縫。MID 是遮罩的 id，放進去之前換掉
  brush(seed, o) {
    const R = K87.sr(seed), f = (v) => v.toFixed(1), N = 36, x0 = 26, x1 = 900, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = x0 + (x1 - x0) * k;
      const th = Math.min(1, 0.62 + k * 9) * (k > 0.62 ? 1 - (k - 0.62) * 1.25 : 1);
      const h = o.h * th, wv = Math.sin(k * 4.4 + (seed % 7)) * 5;
      top.push(`${f(x)} ${f(100 - h + wv + (R() - 0.5) * 8)}`);
      bot.push(`${f(x)} ${f(100 + h + wv * 0.5 + (R() - 0.5) * 8)}`);
    }
    const d = `M${top.join('L')}L${f(x1 + 34)} ${f(100 + (R() - 0.5) * 24)}L${bot.slice().reverse().join('L')}Q${x0 - 36} ${f(100 + (R() - 0.5) * 12)} ${top[0]}Z`;
    const ht = o.h * 0.53, line = (xa, ya, xb, yb, w, bend) =>
      `<path d="M${f(xa)} ${f(ya)}Q${f((xa + xb) / 2)} ${f((ya + yb) / 2 + bend)} ${f(xb)} ${f(yb)}" stroke-width="${f(w)}"/>`;
    let hair = '', gap = '', tex = '';
    for (let j = 0; j < o.hair; j++) {
      const y = 100 + ((j + 0.5) / o.hair - 0.5) * 2.2 * ht + (R() - 0.5) * 6;
      hair += line(600 + R() * 220, y, 930 + R() * 66, y + (R() - 0.5) * 12, 2 + R() * 7, (R() - 0.5) * 8);
    }
    for (let j = 0; j < o.gap; j++) {
      const xa = 420 + R() * 380, y = 100 + (R() - 0.5) * 1.5 * o.h;
      gap += line(xa, y, Math.min(1000, xa + 90 + R() * 240), y + (R() - 0.5) * 6, 1.5 + R() * 4, 0);
    }
    // 筆毛的痕跡：深色細紋為主，幾道淡的
    for (let j = 0; j < 16; j++) {
      const y = 100 + (R() - 0.5) * 1.7 * o.h, xa = 30 + R() * 260;
      tex += line(xa, y, xa + 260 + R() * 560, y + (R() - 0.5) * 8, 0.8 + R() * 2.6, (R() - 0.5) * 6).replace('/>', ` class="${j % 4 ? 'd' : 'l'}" stroke-opacity="${(0.25 + R() * 0.5).toFixed(2)}"/>`);
    }
    return `<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><mask id="MID" maskUnits="userSpaceOnUse" x="-60" y="-60" width="1120" height="320">` +
      `<rect x="-60" y="-60" width="1120" height="320" fill="#fff"/><g stroke="#000" stroke-linecap="round" fill="none">${gap}</g></mask></defs>` +
      `<g mask="url(#MID)"><path class="b" d="${d}"/><g class="h" fill="none" stroke-linecap="round">${hair}</g><g class="t" fill="none" stroke-linecap="round">${tex}</g></g></svg>`;
  },
  // 一團濺開的墨（畫在 -100～100 裡）：中間一塊不規則的墨，往外噴幾根尖刺和一些墨點
  splat(seed) {
    const R = K87.sr(seed), f = (v) => v.toFixed(1), M = 16, P = [];
    for (let i = 0; i < M; i++) {
      const a = (i + R() * 0.4) / M * 6.2832, r = 40 + R() * 16 + (R() < 0.3 ? 12 : 0);
      P.push([Math.cos(a) * r, Math.sin(a) * r * 0.9]);
    }
    const mid = (p, q) => `${f((p[0] + q[0]) / 2)} ${f((p[1] + q[1]) / 2)}`;
    let d = `M${mid(P[M - 1], P[0])}`;
    for (let i = 0; i < M; i++) d += `Q${f(P[i][0])} ${f(P[i][1])} ${mid(P[i], P[(i + 1) % M])}`;
    d += 'Z';
    for (let i = 0; i < 7; i++) {
      const a = R() * 6.2832, w = 0.07 + R() * 0.07, r0 = 42, r1 = 66 + R() * 30;
      d += `M${f(Math.cos(a - w) * r0)} ${f(Math.sin(a - w) * r0)}L${f(Math.cos(a) * r1)} ${f(Math.sin(a) * r1)}L${f(Math.cos(a + w) * r0)} ${f(Math.sin(a + w) * r0)}Z`;
    }
    let dots = '';
    for (let i = 0; i < 12; i++) {
      const a = R() * 6.2832, r = 60 + R() * 36;
      dots += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r * 0.9)}" r="${f(1.5 + R() * 5)}"/>`;
    }
    return `<svg viewBox="-100 -100 200 200"><path d="${d}"/>${dots}</svg>`;
  },
  // 裂開那一下：戰鬥畫面沿著刀痕噴出火花、閃一下、震一下
  cutFx(C) {
    if (Entry87.cur !== C) return;
    Entry87.shake(0.5);
    Entry87.flash(C, C.boss ? '255,244,220' : '236,216,255', 0.4, 0.32);
    const [a, b] = ENTRY87.CUT, y0 = a * 1.8, dy = (b - a) * 1.8, ln = Math.hypot(320, dy), tx = 320 / ln, ty = dy / ln;
    const cols = C.boss ? ['#fff6dc', '#ffd36a', '#ff9a3a'] : ['#ffffff', '#e0c0ff', '#b46cff'];
    for (let i = 0; i < 46; i++) {
      const k = Math.random(), sd = Math.random() < 0.5 ? 1 : -1, v = 40 + Math.random() * 130, al = (Math.random() - 0.3) * 170;
      Entry87.add({ k: 'streak', x: 320 * k, y: y0 + dy * k, vx: tx * al + ty * sd * v, vy: ty * al - tx * sd * v, drag: 3, life: 0.3 + Math.random() * 0.35, c: K87.pick(cols), s: 1, len: 0.04, add: true });
    }
  },

  // ---------- 戰鬥畫面上的加工（畫完整張之後，螢幕座標） ----------
  over(g, C) {
    const e = C.e, wl = C.wl;
    g.save();
    try {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 暗下來，警告收掉後慢慢亮回來
      const dk = 0.42 * K87.ease(e / 0.18) * (1 - K87.ease((e - (wl - 0.3)) / 0.6));
      if (dk > 0.01) { g.fillStyle = `rgba(6,2,4,${dk.toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      // 四周跟著鼓點閃
      let v = 0;
      for (const p of C.beats) if (e >= p) v = Math.max(v, Math.exp(-(e - p) * 6) * (C.big.includes(p) ? 1.35 : 1));
      if (e > wl) v *= Math.max(0, 1 - (e - wl) / 0.3);
      if (v > 0.02) {
        const col = C.boss ? '255,36,20' : '170,70,255';
        const gr = g.createRadialGradient(160, 90, 46, 160, 90, 196);
        gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${Math.min(0.78, 0.52 * v).toFixed(3)})`);
        g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
      }
      // 頭目自己的畫面效果（變暗、褪色、反白……）
      if (C.T.scr && C.te > -0.6) { try { C.T.scr(g, C, C.te, C.B || Entry87.geo(C)); } catch (er) { Dbg.err(er); } }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // 閃光
      for (const f of C.fl) {
        const k = (e - f.e) / (f.d / C.rate * C.rate);
        if (k >= 0 && k < 1) { g.fillStyle = `rgba(${f.c},${(f.a * (1 - k) * (1 - k)).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      }
      C.fl = C.fl.filter((f) => e - f.e < f.d);
    } finally { g.restore(); }
  },

  // ---------- 畫頭目本身（攔下 explore.js 畫這張貼圖的那一下） ----------
  sil: new WeakMap(),
  silhouette(img, col) {
    let m = Entry87.sil.get(img);
    if (!m) { m = new Map(); Entry87.sil.set(img, m); }
    let c = m.get(col);
    if (!c) {
      c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      if (m.size > 24) m.clear();
      m.set(col, c);
    }
    return c;
  },
  // 吼叫的姿勢：照 v43mon 的規則，讓 enemySprite 以為頭目正在出手
  poseImg(C, size, pose) {
    const r = Explore.run, b = C.b, es = Entry87.es0;
    if (!r || !b || !es) return null;
    const A = Explore.anim, rb = r.battle, kl = A.enemyLunge, kh = A.enemyHit, kc = b.charging;
    r.battle = b;
    if (pose === 'atk') A.enemyLunge = 0.2; else if (pose === 'wind') b.charging = true; else if (pose === 'hurt') A.enemyHit = 0.2;
    try { return es.call(Explore, C.id, size); } catch (e) { return null; }
    finally { r.battle = rb; A.enemyLunge = kl; A.enemyHit = kh; b.charging = kc; }
  },
  paint(g, di0, a, C, tg) {
    const S = C.S || { show: true }, B = C.B || Entry87.geo(C);
    Entry87.raw = true;
    try {
      Hard201.run(g, () => { if (C.T.back && C.te > -0.6) { try { C.T.back(g, C, C.te, B); } catch (e) { Dbg.err(e); } } Entry87.drawParts(g, true); });   // [v201art] 線條和填色都對齊格子
      if (!S.show) return;
      let img = a[0];
      if (S.pose) { const p = Entry87.poseImg(C, tg.size, S.pose); if (p) img = p; }
      const dx = a[5], dy = a[6], dw = a[7], dh = a[8], iw = img.width, ih = img.height;
      const blit = (src) => {
        if (S.tiles) {
          const { cols, rows, f } = S.tiles;
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
            const o = f(j * cols + i) || {}; if (o.a === 0) continue;
            const sx0 = Math.round(i * iw / cols), sx1 = Math.round((i + 1) * iw / cols), sy0 = Math.round(j * ih / rows), sy1 = Math.round((j + 1) * ih / rows);
            const ga = g.globalAlpha; g.globalAlpha = ga * (o.a == null ? 1 : o.a);
            di0.call(g, src, sx0, sy0, sx1 - sx0, sy1 - sy0, dx + sx0 * dw / iw + (o.dx || 0), dy + sy0 * dh / ih + (o.dy || 0), (sx1 - sx0) * dw / iw, (sy1 - sy0) * dh / ih);
            g.globalAlpha = ga;
          }
        } else if (S.slices) {
          const { n, off } = S.slices;
          for (let j = 0; j < n; j++) {
            const sy0 = Math.round(j * ih / n), sy1 = Math.round((j + 1) * ih / n);
            di0.call(g, src, 0, sy0, iw, sy1 - sy0, dx + (off(j) || 0), dy + sy0 * dh / ih, dw, (sy1 - sy0) * dh / ih);
          }
        } else di0.call(g, src, 0, 0, iw, ih, dx, dy, dw, dh);
      };
      g.save();
      try {
        if (S.clip) { g.beginPath(); S.clip(g, B); g.clip(); }
        const ax = B.cx, ay = B.ft, sx = S.sx == null ? 1 : S.sx, sy = S.sy == null ? sx : S.sy;
        g.translate(ax + (S.dx || 0), ay + (S.dy || 0)); g.scale(sx, sy); g.translate(-ax, -ay);
        const A0 = g.globalAlpha * (S.a == null ? 1 : S.a);
        if (S.ghosts) for (const gh of S.ghosts) {
          if (!(gh.a > 0)) continue;
          g.globalAlpha = A0 * gh.a; g.translate(gh.dx || 0, gh.dy || 0);
          blit(gh.tint ? Entry87.silhouette(img, gh.tint) : img);
          g.translate(-(gh.dx || 0), -(gh.dy || 0));
        }
        g.globalAlpha = A0;
        blit(img);
        if (S.tint && S.tint[1] > 0.01) { g.globalAlpha = A0 * Math.min(1, S.tint[1]); blit(Entry87.silhouette(img, S.tint[0])); }
      } finally { g.restore(); }
    } finally { Entry87.raw = false; }
  },

  // ---------- 粒子 ----------
  add(o) { if (Entry87.parts.length < 420) Entry87.parts.push(Object.assign({ k: 'px', t: 0, vx: 0, vy: 0, g: 0, life: 1, s: 1, a: 1, c: '#fff', back: false, drag: 0 }, o)); },
  stepParts(dt) {
    const P = Entry87.parts;
    for (const p of P) {
      const d = dt * (p.tf ? p.tf() : 1);
      p.t += d;
      if (p.fn) p.fn(p, d);
      if (p.drag) { const k = Math.max(0, 1 - p.drag * d); p.vx *= k; p.vy *= k; }
      p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d;
      if (p.floor != null && p.y > p.floor) { p.y = p.floor; p.vy *= -0.25; p.vx *= 0.5; }
    }
    if (P.length) Entry87.parts = P.filter((p) => p.t < p.life);
  },
  drawParts(g, back) {
    const P = Entry87.parts;
    if (!P.length) return;
    g.save();
    try { for (const p of P) if (!!p.back === back && p.t >= 0) Entry87.drawPart(g, p); }
    finally { g.restore(); }
  },
  drawPart(g, p) {
    const k = p.t / p.life;
    let a = p.a * (p.hold != null ? (k < p.hold ? 1 : 1 - (k - p.hold) / (1 - p.hold)) : 1 - k);
    if (p.fin) a *= K87.cl(p.t / p.fin);
    if (a <= 0.01) return;
    g.globalAlpha = Math.min(1, a);
    g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.k) {
      case 'px': g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); break;
      case 'spark': g.fillStyle = p.c; g.fillRect(x - p.s, y, p.s * 2 + 1, 1); g.fillRect(x, y - p.s, 1, p.s * 2 + 1); break;
      case 'smoke': { const r = p.s * (1 + k * (p.grow == null ? 1.5 : p.grow)); Entry201.puff(g, p.x, p.y, r, p.c, Math.floor(p.life * 997)); break; }
      case 'ring': { const rr = p.r0 + (p.r1 - p.r0) * K87.out(k); g.fillStyle = p.c; Entry201.ring(g, p.x, p.y, rr, rr * (p.ry == null ? 0.35 : p.ry), p.lw || Math.max(0.6, 2.6 * (1 - k)), p.yMax); break; }
      case 'streak': { g.fillStyle = p.c; const L = p.len == null ? 0.05 : p.len; Entry201.line(g, p.x, p.y, p.x - p.vx * L, p.y - p.vy * L, p.s || 1); break; }
      case 'paper': { const w = Math.abs(Math.cos(p.t * (p.spin || 8) + (p.ph || 0))) * 4 + 1; g.fillStyle = p.c; g.fillRect(Math.round(p.x - w / 2), y - 2, Math.round(w), 5); g.fillStyle = '#b83224'; g.fillRect(Math.round(p.x - w / 2), y - 2, Math.round(w), 1); break; }
      case 'shard': { const an = p.t * (p.spin || 9) + (p.ph || 0), s = p.s; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x + Math.cos(an) * s, p.y + Math.sin(an) * s); g.lineTo(p.x + Math.cos(an + 2.3) * s * 0.6, p.y + Math.sin(an + 2.3) * s * 0.6); g.lineTo(p.x + Math.cos(an + 4) * s * 0.75, p.y + Math.sin(an + 4) * s * 0.75); g.closePath(); g.fill(); break; }
      case 'glow': { const r = Math.max(1, p.s * (1 + k * (p.grow || 0))); Entry201.glow(g, p.x, p.y, r, p.c, 1); break; }
      case 'bub': Entry201.bub(g, p.x, p.y, p.s, p.c); break;
      case 'chunk': g.fillStyle = p.c2 || '#000'; g.fillRect(x, y, p.s + 1, p.s + 1); g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); break;
      case 'feather': { const w = Math.round(Math.sin(p.t * 5 + (p.ph || 0)) * 2); g.fillStyle = p.c; g.fillRect(x + w, y, 1, 5); g.fillRect(x + w - 1, y + 1, 3, 3); break; }
      case 'fire': { const r = p.s * (1 - k * 0.6); g.fillStyle = k < 0.25 ? '#fff4b8' : k < 0.6 ? p.c : (p.c2 || '#a02010'); const q = Math.max(1, Math.round(r * 2)); g.fillRect(Math.round(p.x - r), Math.round(p.y - r), q, q); break; }
      case 'soldier': {   // 亡兵的影子：頭、身體、兩條腿、一根長槍
        const st = Math.floor(p.t * 8) % 2; g.fillStyle = p.c;
        g.fillRect(x + 1, y - 13, 3, 3); g.fillRect(x, y - 10, 5, 6); g.fillRect(x + (st ? 0 : 1), y - 4, 1, 4); g.fillRect(x + (st ? 4 : 3), y - 4, 1, 4);
        g.fillRect(x - 2, y - 18, 1, 14); break;
      }
    }
  },
};

// ============================================================
//  特效畫法（頭目的腳本用）
// ============================================================
const P87 = {
  n(rate, dt, fn) { let c = rate * dt; while (c >= 1) { fn(); c--; } if (Math.random() < c) fn(); },
  burst(x, y, n, cols, sp, life, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const an = Math.random() * 6.2832, v = sp * (0.35 + Math.random() * 0.65);
      Entry87.add(Object.assign({ k: 'px', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * (o.ry == null ? 0.7 : o.ry) - (o.up || 0), life: life * (0.6 + Math.random() * 0.5), c: K87.pick(cols), s: o.s || 2, add: o.add == null ? true : o.add, drag: o.drag == null ? 1.5 : o.drag, g: o.g || 0 }, o.p || {}));
    }
  },
  dirt(x, y, n, spread, cols) {
    for (let i = 0; i < n; i++) Entry87.add({ k: 'chunk', x: x + (Math.random() - 0.5) * spread * 2, y: y - 2, vx: (Math.random() - 0.5) * 100, vy: -60 - Math.random() * 100, g: 330, life: 1.0, c: K87.pick(cols || ['#6a4a2a', '#4a3220', '#8a6a40']), c2: '#1c1208', s: 2 + (Math.random() * 2 | 0), floor: y + 2, hold: 0.7 });
  },
  ring(x, y, r1, c, life, ry, lw) { Entry87.add({ k: 'ring', x, y, r0: 4, r1, c, life: life || 0.6, ry: ry == null ? 0.35 : ry, a: 0.9, lw }); },
  puff(x, y, big) {
    for (let i = 0; i < (big ? 12 : 8); i++) Entry87.add({ k: 'smoke', x: x + K87.rr(-8, 8), y: y + K87.rr(-4, 4), vx: K87.rr(-20, 20), vy: K87.rr(-24, -4), drag: 2, life: K87.rr(0.45, 0.8), s: K87.rr(3, 6), c: K87.pick(['#d8d0c8', '#a8a098', '#e8e0d8']), a: 0.55 });
    P87.ring(x, y + 6, 18, 'rgba(230,220,210,0.8)', 0.4, 0.3);
  },
  // 地上的裂縫（往四周爬，縱向壓扁像貼著地）
  cracks(g, x, y, n, len, seed, col, k, a, w) {
    if (k <= 0 || a <= 0.01) return;
    const rnd = K87.sr(seed);
    const ga = g.globalAlpha; g.globalAlpha = ga * a; g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      let px = x, py = y, an = rnd() * 6.2832;
      const L = len * (0.55 + 0.45 * rnd()) * k, sg = 5;
      for (let s = 0; s < sg; s++) { const x0 = px, y0 = py; an += (rnd() - 0.5) * 1.0; px += Math.cos(an) * L / sg; py += Math.sin(an) * L / sg * 0.28; Entry201.line(g, x0, y0, px, py, w || 1); }
    }
    g.globalAlpha = ga;
  },
  glowCracks(g, x, y, n, len, seed, col, k, a) {
    P87.cracks(g, x, y, n, len, seed, '#1a0a04', k, a, 3);
    g.save(); try { g.globalCompositeOperation = 'lighter'; P87.cracks(g, x, y, n, len, seed, col, k, a * 0.5, 3); P87.cracks(g, x, y, n, len, seed, '#fff0b0', k, a, 1); } finally { g.restore(); }
  },
  pool(g, cx, y, rx, ry, c0, c1, a) {
    if (rx < 1 || a <= 0.01) return;
    Entry201.pool(g, cx, y, rx, ry, c0, c1, a);
  },
  glow(g, x, y, r, col, a) {
    if (r < 1 || a <= 0.01) return;
    Entry201.glow(g, x, y, r, col, a);
  },
  beam(g, x, w, y0, y1, col, a) {
    if (w < 0.5 || a <= 0.01) return;
    Entry201.beam(g, x, w, y0, y1, col, a);
  },
  bolt(g, x0, y0, x1, y1, seed, col, w, a) {
    if (a <= 0.01) return;
    const rnd = K87.sr(seed), n = 10, pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (rnd() - 0.5) * 18 : 0; pts.push([x0 + (x1 - x0) * k + j, y0 + (y1 - y0) * k]); }
    Entry201.bolt(g, pts, rnd, col, w, a);
  },
  lens(g, cx, cy, h, w) {   // 眼睛形狀（裂縫、異空間）
    g.moveTo(cx, cy - h / 2); g.quadraticCurveTo(cx + w, cy, cx, cy + h / 2); g.quadraticCurveTo(cx - w, cy, cx, cy - h / 2);
  },
  rift(g, cx, cy, h, w, a, t) {
    if (w < 0.6 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      g.beginPath(); P87.lens(g, cx, cy, h, w);
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h / 2);
      gr.addColorStop(0, '#2a0a48'); gr.addColorStop(0.6, '#0c0418'); gr.addColorStop(1, '#000000');
      g.fillStyle = gr; g.fill();
      g.save();
      try {
        g.clip();
        const rnd = K87.sr(31);
        for (let i = 0; i < 26; i++) {
          const sx = cx + (rnd() - 0.5) * w * 1.1, sy = cy + (rnd() - 0.5) * h, tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7);
          g.fillStyle = i % 4 ? `rgba(220,200,255,${0.9 * tw})` : `rgba(255,240,180,${tw})`;
          g.fillRect(Math.round(sx), Math.round(sy), 1, 1);
        }
        // 往裡面捲的星雲
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { const an = t * (1.5 + i * 0.4) + i * 2.1; P87.glow(g, cx + Math.cos(an) * w * 0.2, cy + Math.sin(an) * h * 0.18, h * 0.22, i % 2 ? '150,70,255' : '90,40,200', 0.35); }
      } finally { g.restore(); }
      g.globalCompositeOperation = 'lighter';
      g.beginPath(); P87.lens(g, cx, cy, h, w);
      g.strokeStyle = 'rgba(190,110,255,0.75)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = 'rgba(255,240,255,0.95)'; g.lineWidth = 1; g.stroke();
    } finally { g.restore(); }
  },
  dial(g, cx, cy, r, n, rot, col, a, hand) {
    if (r < 2 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1;
      Entry201.ring(g, cx, cy, r, r, 1); Entry201.ring(g, cx, cy, r * 0.86, r * 0.86, 1);
      for (let i = 0; i < n; i++) { const an = rot + i / n * 6.2832; g.fillRect(Math.round(cx + Math.cos(an) * r * 0.93) - 1, Math.round(cy + Math.sin(an) * r * 0.93) - 1, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      if (hand != null) { g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hand) * r * 0.75, cy + Math.sin(hand) * r * 0.75); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hand * 0.08) * r * 0.5, cy + Math.sin(hand * 0.08) * r * 0.5); g.stroke(); }
    } finally { g.restore(); }
  },
  gear(g, cx, cy, r, teeth, rot, col, a) {
    if (a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a; g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < teeth * 4; i++) { const an = rot + i / (teeth * 4) * 6.2832, rr = (i % 4 < 2) ? r : r * 0.8; const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.closePath(); g.moveTo(cx + r * 0.35, cy); g.arc(cx, cy, r * 0.35, 0, 6.2832, true); g.fill();   // 中間的洞反方向畫，看得到後面的場景（原本用 destination-out，把整張畫面挖穿了）
    } finally { g.restore(); }
  },
  // 劍：劍尖在 (x, y)，ang 是劍尖指的方向
  sword(g, x, y, len, ang, a, wd) {
    if (a <= 0.01) return;
    const bx = -Math.cos(ang), by = -Math.sin(ang), nx = -by, ny = bx, w = wd || 1;
    const hx = x + bx * len, hy = y + by * len;
    g.save();
    try {
      g.globalAlpha *= a; g.lineCap = 'butt';
      g.strokeStyle = '#5a6878'; g.lineWidth = w * 2 + 1; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#dce6f2'; g.lineWidth = w * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, w * 0.6); g.beginPath(); g.moveTo(x + nx * w * 0.5, y + ny * w * 0.5); g.lineTo(hx + nx * w * 0.5, hy + ny * w * 0.5); g.stroke();
      g.strokeStyle = '#c8a040'; g.lineWidth = Math.max(2, w * 1.6); g.beginPath(); g.moveTo(hx - nx * (3 + w * 3), hy - ny * (3 + w * 3)); g.lineTo(hx + nx * (3 + w * 3), hy + ny * (3 + w * 3)); g.stroke();
      g.strokeStyle = '#4a3020'; g.lineWidth = Math.max(2, w * 1.4); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + bx * (4 + w * 4), hy + by * (4 + w * 4)); g.stroke();
    } finally { g.restore(); }
  },
  hourglass(g, cx, cy, h, rot, col, a) {
    if (a <= 0.01) return;
    Entry201.hourglass(g, cx, cy, h, rot, col, a);
  },
  dune(g, cx, ft, w, h, a, t) {
    if (h < 1 || a <= 0.01) return;
    Entry201.dune(g, cx, ft, w, h, a, t || 0);
  },
  vortex(g, cx, cy, r, rot, col, a, arms, ry) {
    if (r < 2 || a <= 0.01) return;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter'; g.fillStyle = col;
      for (let k = 0; k < arms; k++) Entry201.spiral(g, cx, cy, r, ry || 0.4, rot + k / arms * 6.2832, 4.2, 0.92, 3, 1, a * 0.9, a * 0.6);
    } finally { g.restore(); }
  },
  water(g, x0, y, col, a, t) {
    if (y >= 181 || a <= 0.01) return;
    g.save();
    try {
      g.globalAlpha *= a;
      g.fillStyle = `rgba(${col},0.55)`;
      g.beginPath(); g.moveTo(x0, 182);
      for (let x = x0; x <= 330; x += 4) g.lineTo(x, y - FX.sea(x * 1.5, t * 2.4) * 3);
      g.lineTo(330, 182); g.closePath(); g.fill();
      g.fillStyle = 'rgba(235,250,255,0.85)';
      for (let x = x0; x <= 330; x += 2) { const v = FX.sea(x * 1.5, t * 2.4); if (v > -0.2) g.fillRect(x, Math.round(y - v * 3) - 1, 2, v > 0.5 ? 2 : 1); }
    } finally { g.restore(); }
  },
  geyser(g, x, base, top, w, a) {
    if (base - top < 1 || a <= 0.01) return;
    Entry201.geyser(g, x, base, top, w, a);
  },
  foxfire(g, x, y, s, a) {
    if (a <= 0.01) return;
    g.save(); try { Entry201.foxfire(g, x, y, s, a); } finally { g.restore(); }
  },
  star(g, x, y, s, a) {
    if (a <= 0.01) return;
    P87.glow(g, x, y, s * 4, '190,210,255', 0.8 * a);
    g.save();
    try {
      g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffffff';
      g.fillRect(Math.round(x - s * 2), Math.round(y), Math.round(s * 4), 1); g.fillRect(Math.round(x), Math.round(y - s * 2), 1, Math.round(s * 4));
      g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    } finally { g.restore(); }
  },
};

// ============================================================
//  每隻頭目的登場
//  t：登場開始後幾秒（第 0 秒時警告還在，ENTRY87.OV 秒後警告收掉）
//  dur 總長、hit 現身那一下（換回真正的戰鬥畫面、頭目曲開始）、roar 吼叫的那一下（叫聲）
//  move(C, t, B) 回傳這一格頭目怎麼畫：show 顯示、dx/dy 位移、sx/sy 縮放（以腳底為中心）、a 透明度、
//    tint [顏色, 濃度] 整隻蓋一層顏色、clip 只畫某個範圍、pose 姿勢、ghosts 殘影、slices 橫條、tiles 碎片
//  back 畫在頭目後面、front 畫在頭目前面、scr 整個畫面的效果、tick 每一格產生粒子、onHit 現身那一下
// ============================================================
(function () {
  const T = ENTRY87.T, K = K87, add = (o) => Entry87.add(o), seg = K.seg;
  const riseClip = (y) => (g) => g.rect(-80, -80, 480, y + 80);

  // —— 熔岩石魔：地面裂開、湧出一灘岩漿，石魔從岩漿裡升起來，兩拳一砸 ——
  T.lavagolem = {
    dur: 2.4, hit: 1.7, roar: 1.75, shake: 0.6, flash: '255,170,80', flashA: 0.45,
    snd: [[0, 'x_rumble'], [0.55, 'x_firewave'], [1.0, 'x_bubble'], [1.7, 'x_slam'], [1.72, 'x_boomfire']],
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.7));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.95, clip: riseClip(B.ft + 1), dx: k < 1 ? Math.round(Math.sin(t * 50)) : 0, tint: ['#ff6a1a', 0.8 * (1 - seg(t, 1.0, 1.75))], pose: K.pz(t, 1.75) };
    },
    back(g, C, t, B) {
      const f = 1 - seg(t, 1.8, 2.4);
      P87.glowCracks(g, B.cx, B.ft, 8, B.w * 0.8, 11, '#ff8a20', K.out(seg(t, 0, 0.7)), f);
      const kp = K.out(seg(t, 0.55, 0.95));
      P87.pool(g, B.cx, B.ft, B.w * 0.5 * kp, 8 * kp + 1, '#fff2a0', '#ff5a10', 0.95 * f);
    },
    tick(C, t, dt, B) {
      if (t > 0.55 && t < 1.9) P87.n(14, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.ft - 1, vx: K.rr(-8, 8), vy: -K.rr(14, 34), g: 70, life: 0.6, c: K.pick(['#ffe070', '#ff8020']), s: 2, add: true }));
      if (t > 0.95 && t < 1.8) { const k = K.ease(seg(t, 0.9, 1.7)), top = B.top + (1 - k) * B.h * 0.95; P87.n(18, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.3, B.w * 0.3), y: K.rr(top + 4, B.ft - 4), vy: K.rr(10, 30), g: 160, life: 0.5, c: K.pick(['#ffb040', '#ff6010']), s: 1, add: true, floor: B.ft })); }
      if (Entry87.once(C, 'boom', t, 1.7)) { P87.burst(B.cx, B.ft - 6, 46, ['#fff0a0', '#ffb040', '#ff6010'], 150, 0.9, { up: 60, g: 140 }); P87.dirt(B.cx, B.ft, 16, B.w * 0.35, ['#3a2a24', '#5a3a2a', '#ff7a20']); P87.ring(B.cx, B.ft, B.w * 0.8, 'rgba(255,170,80,0.9)', 0.55); }
    },
  };

  // —— 殭屍王：地面裂開冒出屍氣，一下一下從地底掙出來，最後一下衝出地面 ——
  T.zombieking = {
    dur: 2.3, hit: 1.62, roar: 1.66, shake: 0.55, flash: '170,230,150', flashA: 0.35,
    snd: [[0, 'x_rumble'], [0.45, 'x_quake'], [0.8, 'x_thud'], [1.05, 'x_thud'], [1.3, 'x_thud'], [1.55, 'x_slam']],
    move(C, t, B) {
      if (t < 0.8) return { show: false };
      const st = [[0.8, 0.95, 0.28], [1.05, 1.2, 0.52], [1.3, 1.45, 0.72], [1.5, 1.62, 1]];
      let k = 0, pv = 0;
      for (const [a, b, v] of st) { if (t < a) break; k = pv + (v - pv) * K.out(seg(t, a, b)); pv = v; }
      const pop = t >= 1.5 ? -Math.sin(seg(t, 1.55, 1.85) * Math.PI) * 5 : 0;
      return { show: true, dy: (1 - k) * B.h * 0.98 + pop, clip: riseClip(B.ft + 1), dx: k < 1 ? Math.round(Math.sin(t * 60) * 1.5) : 0, tint: ['#14301a', 0.65 * (1 - seg(t, 1.3, 2.0))], pose: K.pz(t, 1.66) };
    },
    back(g, C, t, B) {
      const kc = K.out(seg(t, 0, 0.6)), f = 1 - seg(t, 1.8, 2.3);
      P87.cracks(g, B.cx, B.ft, 7, B.w * 0.65, 23, '#1a1008', kc, f, 2);
      g.save(); try { g.globalCompositeOperation = 'lighter'; P87.cracks(g, B.cx, B.ft, 7, B.w * 0.65, 23, '#4a8a3a', kc, f * 0.6, 1); } finally { g.restore(); }
      if (t > 0.6) P87.pool(g, B.cx, B.ft, B.w * 0.38 * K.out(seg(t, 0.6, 0.9)), 5, '#0a0604', '#2a1c10', 0.9 * f);
    },
    tick(C, t, dt, B) {
      if (t > 0.1 && t < 1.9) P87.n(10, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.ft - 2, vx: K.rr(-4, 4), vy: -K.rr(6, 18), life: 1.4, s: K.rr(3, 6), c: '#5aa050', a: 0.3, back: true }));
      for (const [key, at] of [['a', 0.8], ['b', 1.05], ['c', 1.3], ['d', 1.5]]) if (Entry87.once(C, key, t, at)) { Entry87.shake(at > 1.4 ? 0.45 : 0.2); P87.dirt(B.cx, B.ft, at > 1.4 ? 26 : 10, B.w * 0.4); }
      if (Entry87.once(C, 'ring', t, 1.62)) P87.ring(B.cx, B.ft, B.w * 0.75, 'rgba(160,230,140,0.8)', 0.55);
    },
  };

  // —— 玄尾妖狐：九團狐火繞著轉、越收越緊，收成一團之後黑狐從火裡現形 ——
  T.blackfox = {
    dur: 2.2, hit: 1.5, roar: 1.55, shake: 0.35, flash: '150,120,255', flashA: 0.45,
    snd: [[0, 'spell_foxfire'], [0.6, 'x_foxcry'], [1.34, 'x_converge']],
    move(C, t, B) {
      const k = seg(t, 1.05, 1.5);
      if (k <= 0) return { show: false };
      const s = 0.55 + 0.45 * K.back(k);
      return { show: true, a: K.ease(k * 1.5), sx: s, sy: s, tint: ['#120820', 1 - seg(t, 1.3, 1.95)], pose: K.pz(t, 1.55) };
    },
    front(g, C, t, B) {
      const f = 1 - seg(t, 1.0, 1.4);
      if (f <= 0) return;
      const rad = B.w * (0.52 - 0.44 * K.inn(seg(t, 0.15, 1.3)));
      for (let i = 0; i < 9; i++) {
        const an = i / 9 * 6.2832 + t * (2 + t * 2.5);
        P87.foxfire(g, B.hx + Math.cos(an) * rad, B.hy + Math.sin(an) * rad * 0.45, 3.2 + Math.sin(t * 12 + i) * 0.6, f * seg(t, i * 0.05, i * 0.05 + 0.25));
      }
    },
    onHit(C, B) { P87.burst(B.hx, B.hy, 34, ['#8a6aff', '#c8b8ff', '#5030c0', '#ffffff'], 110, 0.7); P87.ring(B.hx, B.hy, B.w * 0.75, 'rgba(176,160,255,0.9)', 0.6, 0.5); },
  };

  // —— 偃甲巨像：背後的齒輪轉起來，身體一層一層從兩邊滑進來卡上，眼睛一亮、噴出蒸氣 ——
  T.colossus = {
    dur: 2.3, hit: 1.62, roar: 1.64, shake: 0.6, flash: '255,230,170', flashA: 0.4,
    snd: [[0, 'x_gear'], [0.57, 'x_anvil'], [0.83, 'x_lock'], [1.09, 'x_lock'], [1.35, 'x_anvil'], [1.45, 'x_steamblast'], [1.62, 'x_slam']],
    move(C, t, B) {
      if (t < 0.35) return { show: false };
      const n = 6;
      return {
        show: true,
        slices: { n, off: (j) => { const idx = n - 1 - j, t0 = 0.35 + idx * 0.13, k = K.out(seg(t, t0, t0 + 0.22)); return k >= 1 ? 0 : (1 - k) * (j % 2 ? -1 : 1) * 70; } },
        tint: ['#fff4c8', t > 1.45 ? 0.65 * (1 - seg(t, 1.45, 1.75)) : 0], pose: K.pz(t, 1.64),
      };
    },
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.6, 2.2));
      P87.gear(g, B.hx - B.w * 0.2, B.hy - B.h * 0.12, B.w * 0.32, 12, t * 1.6, '#a07838', a * 0.55);
      P87.gear(g, B.hx + B.w * 0.24, B.hy + B.h * 0.14, B.w * 0.22, 9, -t * 2.3, '#7a5a2a', a * 0.55);
    },
    tick(C, t, dt, B) {
      for (let j = 0; j < 6; j++) if (Entry87.once(C, 's' + j, t, 0.35 + j * 0.13 + 0.22)) { const y = B.y + B.h * (1 - (j + 0.5) / 6); P87.burst(B.cx + (j % 2 ? -1 : 1) * B.w * 0.22, y, 8, ['#fff0b0', '#ffc860', '#ffffff'], 70, 0.35, { s: 1 }); Entry87.shake(0.12); }
      if (Entry87.once(C, 'steam', t, 1.45)) for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) add({ k: 'smoke', x: B.cx + sd * B.w * 0.2, y: B.ft - 8, vx: sd * K.rr(40, 90), vy: -K.rr(5, 25), drag: 2.2, life: K.rr(0.6, 1.0), s: K.rr(3, 5), c: '#f0f0f0', a: 0.6 });
      if (Entry87.once(C, 'eye', t, 1.45)) add({ k: 'glow', x: B.hx, y: B.top + B.h * 0.3, s: 14, c: '255,250,210', life: 0.35, add: true });
    },
  };

  // —— 無名劍魄：劍從天上一把把插進地裡，再一起拔起來往中間飛，聚成劍魄 ——
  T.swordsoul = {
    dur: 2.2, hit: 1.5, roar: 1.6, shake: 0.4, flash: '230,240,255', flashA: 0.6,
    snd: [[0.12, 'x_thunk'], [0.3, 'x_thunk'], [0.48, 'x_thunkmany'], [0.95, 'x_whistle'], [1.34, 'x_converge']],
    front(g, C, t, B) {
      const rnd = K.sr(77);
      for (let i = 0; i < 10; i++) {
        const x0 = B.cx + (rnd() - 0.5) * B.w * 1.7, land = 0.1 + i * 0.06 + rnd() * 0.05, ang = Math.PI / 2 + (rnd() - 0.5) * 0.5, len = 13 + rnd() * 8, yg = B.ft - 1 - rnd() * 7;
        if (t < land - 0.16) continue;
        if (t < land) { const k = K.inn(seg(t, land - 0.16, land)); P87.sword(g, x0 - Math.cos(ang) * (1 - k) * 160, yg - Math.sin(ang) * (1 - k) * 160, len, ang, 1); }
        else if (t < 0.95) P87.sword(g, x0, yg, len, ang, 1);
        else {
          const k = K.inn(seg(t, 0.95 + i * 0.02, 1.35)), x = x0 + (B.hx - x0) * k, y = yg + (B.hy - yg) * k;
          const a2 = Math.atan2(B.hy - yg, B.hx - x0), ab = ang + (a2 - ang) * seg(t, 0.95, 1.05);
          P87.sword(g, x, y, len, ab, 1 - seg(t, 1.3, 1.4));
        }
      }
    },
    move(C, t, B) {
      const k = seg(t, 1.35, 1.6);
      if (k <= 0) return { show: false };
      const s = 1.15 - 0.15 * K.out(k);
      return { show: true, a: K.ease(k * 1.6), sx: s, sy: s, tint: ['#ffffff', 1 - seg(t, 1.45, 2.0)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      const rnd = K.sr(77);
      for (let i = 0; i < 10; i++) { const x0 = B.cx + (rnd() - 0.5) * B.w * 1.7, land = 0.1 + i * 0.06 + rnd() * 0.05; rnd(); rnd(); const yg = B.ft - 1 - rnd() * 7; if (Entry87.once(C, 'l' + i, t, land)) P87.burst(x0, yg, 5, ['#ffffff', '#c8d8ff'], 50, 0.3, { s: 1 }); }
    },
    onHit(C, B) { for (let i = 0; i < 14; i++) { const an = i / 14 * 6.2832; add({ k: 'streak', x: B.hx, y: B.hy, vx: Math.cos(an) * 260, vy: Math.sin(an) * 170, life: 0.3, c: '#e8f0ff', s: 1, len: 0.06, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(220,235,255,0.9)', 0.5, 0.55); },
  };

  // —— 天狼星獸：天上一顆星越來越亮，拖著尾巴砸下來，天狼在星光裡站起來長嘯 ——
  T.skywolf = {
    dur: 2.2, hit: 1.2, roar: 1.5, shake: 0.7, flash: '200,220,255', flashA: 0.7,
    snd: [[0, 'x_shimmer'], [0.6, 'x_whistle'], [1.2, 'x_boomdeep'], [1.5, 'x_shimmer']],
    front(g, C, t, B) {
      const sx0 = Math.min(310, B.hx + 70), sy0 = 14, ex = B.hx, ey = B.ft - 14;
      if (t < 0.6) P87.star(g, sx0, sy0, 1.5 + t * 4 + Math.sin(t * 30) * 0.5, seg(t, 0, 0.3));
      else if (t < 1.2) {
        const k = K.inn(seg(t, 0.6, 1.2)), x = sx0 + (ex - sx0) * k, y = sy0 + (ey - sy0) * k;
        g.save();
        try {
          g.globalCompositeOperation = 'lighter';
          const tx = x - (ex - sx0) * 0.3, ty = y - (ey - sy0) * 0.3, gr = g.createLinearGradient(tx, ty, x, y);
          gr.addColorStop(0, 'rgba(160,190,255,0)'); gr.addColorStop(1, 'rgba(220,235,255,0.95)');
          g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
          g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo((tx + x) / 2, (ty + y) / 2); g.lineTo(x, y); g.stroke();
        } finally { g.restore(); }
        P87.star(g, x, y, 5, 1);
      }
    },
    move(C, t, B) {
      if (t < 1.2) return { show: false };
      const k = seg(t, 1.2, 1.5), sq = Math.sin(k * Math.PI) * 0.16 * (1 - k);
      return { show: true, sx: 1 + sq, sy: 1 - sq, tint: ['#ffffff', 1 - seg(t, 1.2, 1.7)], pose: K.pz(t, 1.5, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t > 0.6 && t < 1.2) { const k = K.inn(seg(t, 0.6, 1.2)), sx0 = Math.min(310, B.hx + 70); P87.n(40, dt, () => add({ k: 'px', x: sx0 + (B.hx - sx0) * k + K.rr(-2, 2), y: 14 + (B.ft - 28) * k + K.rr(-2, 2), vx: K.rr(-10, 10), vy: K.rr(-10, 10), life: 0.5, c: K.pick(['#ffffff', '#c8d8ff', '#88a8ff']), s: 1, add: true })); }
      if (t > 1.5 && t < 2.1) P87.n(16, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.3, B.h * 0.3), vy: -K.rr(8, 20), life: 0.6, c: '#dde8ff', s: 1, add: true }));
    },
    onHit(C, B) { P87.burst(B.hx, B.ft - 10, 50, ['#ffffff', '#c8d8ff', '#88a8ff'], 170, 0.8, { up: 30 }); P87.ring(B.hx, B.ft - 4, B.w, 'rgba(200,220,255,0.95)', 0.6); P87.dirt(B.hx, B.ft, 14, B.w * 0.3, ['#3a3a4a', '#5a5a6a']); add({ k: 'glow', x: B.hx, y: B.ft - 12, s: B.w * 0.6, c: '180,200,255', life: 0.5, add: true }); },
  };

  // —— 畫戟戰魂：戰鼓擂起來、塵沙往後颳，戰魂從右邊衝進來拖著殘影，長戟往地上一頓 ——
  T.halberdsoul = {
    dur: 2.2, hit: 1.1, roar: 1.12, shake: 0.65, flash: '255,180,140', flashA: 0.35,
    snd: [[0, 'drumroll'], [0.72, 'x_dash'], [1.1, 'x_slam'], [1.3, 'x_war']],
    move(C, t, B) {
      if (t < 0.7) return { show: false };
      const k = K.out(seg(t, 0.7, 1.1));
      return { show: true, dx: (1 - k) * 170, ghosts: k < 1 ? [1, 2, 3].map((j) => ({ dx: j * 16 * (1 - k * 0.6), a: 0.38 - j * 0.1, tint: '#ff3020' })) : null, tint: ['#ff4020', 0.5 * (1 - seg(t, 1.1, 1.6))], pose: K.pz(t, 1.12, 0.4) };
    },
    tick(C, t, dt, B) {
      if (t < 1.1) P87.n(26, dt, () => add({ k: 'streak', x: 330, y: K.rr(30, 170), vx: -K.rr(260, 380), vy: K.rr(-10, 10), life: 1.2, c: K.pick(['#c8a878', '#a88858', '#e0c8a0']), s: 1, len: 0.05, a: 0.6 }));
      if (t > 1.1 && t < 2.0) P87.n(20, dt, () => add({ k: 'fire', x: B.cx + K.rr(-B.w * 0.3, B.w * 0.3), y: B.ft - K.rr(0, 10), vy: -K.rr(20, 50), life: 0.6, s: 1.5, c: '#ff5030', c2: '#801010', add: true }));
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 10; i++) add({ k: 'smoke', x: B.cx + sd * 6, y: B.ft - 3, vx: sd * K.rr(50, 130), vy: -K.rr(0, 20), drag: 2.5, life: K.rr(0.5, 0.9), s: K.rr(3, 5), c: '#b89a70', a: 0.55 }); P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,190,140,0.85)', 0.5); P87.dirt(B.cx, B.ft, 12, B.w * 0.25); },
  };

  // —— 流霞蛟王：潮水漲上來，蛟王破水而出，水花沖天，潮水再退下去 ——
  const lvXia = (t, B) => { const hi = B.ft - 26; return 182 - (182 - hi) * K.out(seg(t, 0, 0.6)) + (182 - hi) * K.ease(seg(t, 1.55, 2.3)); };
  T.xiadragon = {
    dur: 2.3, hit: 1.5, roar: 1.55, shake: 0.45, flash: '200,240,255', flashA: 0.4,
    snd: [[0, 'x_tide'], [0.6, 'x_splash'], [1.5, 'x_splash']],
    move(C, t, B) {
      const k = K.out(seg(t, 0.6, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h, clip: riseClip(lvXia(t, B) + 1), tint: ['#a8ecff', 0.6 * (1 - seg(t, 1.2, 1.9))], pose: K.pz(t, 1.55) };
    },
    front(g, C, t, B) { P87.water(g, B.x - 16, lvXia(t, B), '90,190,235', 1, t); },
    tick(C, t, dt, B) {
      if (Entry87.once(C, 'col', t, 0.6)) for (let i = 0; i < 40; i++) add({ k: 'px', x: B.cx + K.rr(-10, 10), y: lvXia(t, B), vx: K.rr(-40, 40), vy: -K.rr(80, 200), g: 300, life: 1.0, c: K.pick(['#ffffff', '#c8f0ff', '#78c8f0']), s: 2, a: 0.9 });
      if (t > 0.6 && t < 1.6) { const k = K.out(seg(t, 0.6, 1.5)), top = B.top + (1 - k) * B.h; P87.n(22, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.35, B.w * 0.35), y: K.rr(top, lvXia(t, B)), vy: K.rr(20, 60), g: 200, life: 0.5, c: K.pick(['#e0f8ff', '#88d0f0']), s: 1, a: 0.85 })); }
      if (Entry87.once(C, 'crown', t, 1.5)) { for (let i = 0; i < 50; i++) add({ k: 'px', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: lvXia(t, B), vx: K.rr(-90, 90), vy: -K.rr(60, 170), g: 320, life: 1.0, c: K.pick(['#ffffff', '#c8f0ff', '#78c8f0']), s: 2, a: 0.9 }); for (let i = 0; i < 8; i++) add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy, vx: K.rr(-20, 20), vy: -K.rr(4, 12), life: 1.4, s: K.rr(6, 10), c: '#e8f4ff', a: 0.35 }); }
    },
  };

  // —— 劍心魔：畫面褪成黑白，一道劍光從右劈到左、整個畫面反白一下，心魔已經站在那裡，殘影往中間收 ——
  T.yandemon = {
    dur: 1.9, hit: 0.95, roar: 1.3, shake: 0.4, flash: '255,255,255', flashA: 0.8,
    snd: [[0.2, 'x_hum'], [0.8, 'x_slash'], [0.95, 'x_mirror'], [1.3, 'x_slashBig']],
    scr(g, C, t, B) {
      const d = seg(t, 0, 0.7) * (1 - seg(t, 1.0, 1.6));
      if (d > 0.01) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${(0.85 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      if (t >= 0.82 && t < 0.94) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 320, 180); }
      g.globalCompositeOperation = 'source-over';
    },
    front(g, C, t, B) {
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        if (t > 0.1 && t < 0.8 && Math.sin(t * 40) > 0.2) { g.fillStyle = `rgba(255,255,255,${0.7 * seg(t, 0.1, 0.4)})`; g.fillRect(Math.round(B.cx), Math.round(B.top + 6), 1, Math.round(B.h - 10)); }
        if (t >= 0.78 && t < 1.1) {
          const k = K.out(seg(t, 0.78, 0.88)), f = 1 - seg(t, 0.92, 1.1), y = Math.round(B.hy - 4), x1 = 330 - 345 * k;
          g.fillStyle = `rgba(200,220,255,${0.5 * f})`; g.fillRect(x1, y - 3, 330 - x1, 7);
          g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(x1, y - 1, 330 - x1, 2);
        }
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.95) return { show: false };
      const k = K.out(seg(t, 0.95, 1.3));
      return { show: true, ghosts: k < 1 ? [-64, -32, 32, 64].map((o) => ({ dx: o * (1 - k), a: 0.42 * (1 - k), tint: '#ffffff' })) : null, tint: ['#ffffff', 1 - seg(t, 0.95, 1.4)], pose: K.pz(t, 1.3) };
    },
  };

  // —— 玄溟巨鰲：海面捲起一個大漩渦，巨鰲馱著整片海從漩渦底下浮上來，浪往兩邊炸開 ——
  T.guiao = {
    dur: 2.6, hit: 1.8, roar: 1.85, shake: 0.85, flash: '190,240,255', flashA: 0.35,
    snd: [[0, 'x_rumble'], [0.5, 'x_tide'], [0.95, 'x_boomdeep'], [1.8, 'x_splash'], [1.82, 'x_boomdeep']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.4) * (1 - seg(t, 1.9, 2.5)), r = B.w * 0.62 * K.out(seg(t, 0, 0.9));
      P87.pool(g, B.hx, B.ft - 4, r, r * 0.26, 'rgba(4,20,30,0.95)', 'rgba(20,70,90,0.7)', a);
      P87.vortex(g, B.hx, B.ft - 4, r, -t * 4, 'rgba(140,220,240,0.7)', a, 4, 0.26);
    },
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.8));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.85, clip: riseClip(156), dx: k < 1 ? Math.round(Math.sin(t * 9)) : 0, tint: ['#082838', 0.7 * (1 - seg(t, 1.3, 2.1))], pose: K.pz(t, 1.85, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t > 0.9 && t < 1.8) {
        Entry87.shake(0.12);
        P87.n(30, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.45, B.w * 0.45), y: B.ft - K.rr(0, 3), vx: K.rr(-30, 30), vy: -K.rr(10, 40), g: 120, life: 0.5, c: K.pick(['#ffffff', '#d0f4ff']), s: 2, a: 0.9 }));
        const k = K.ease(seg(t, 0.9, 1.8)), top = B.top + (1 - k) * B.h * 0.85;
        P87.n(26, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: K.rr(top + 6, B.ft - 6), vy: K.rr(30, 70), g: 180, life: 0.45, c: K.pick(['#c8f0ff', '#78c0e0']), s: 1, a: 0.8 }));
      }
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 34; i++) add({ k: 'px', x: B.hx + sd * B.w * 0.3, y: B.ft - 6, vx: sd * K.rr(40, 180), vy: -K.rr(60, 190), g: 300, life: 1.1, c: K.pick(['#ffffff', '#c8f0ff', '#68b8e0']), s: 2, a: 0.9 }); P87.ring(B.hx, B.ft - 4, B.w * 1.1, 'rgba(200,240,255,0.9)', 0.7, 0.3); },
  };

  // —— 千悔魘：時針倒著狂轉，畫面泛黃像舊時光，碎片倒著飛回來拼成它，鏡光一閃 ——
  T.qianhui = {
    dur: 2.2, hit: 1.5, roar: 1.6, shake: 0.35, flash: '255,240,220', flashA: 0.5,
    snd: [[0, 'x_tickback'], [0.4, 'x_rewind'], [0.8, 'x_shimmer'], [1.5, 'x_mirror']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.5) * (1 - seg(t, 1.5, 2.1));
      if (d > 0.01) { g.globalCompositeOperation = 'color'; g.fillStyle = `rgba(160,120,70,${(0.55 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'source-over'; }
    },
    back(g, C, t, B) { P87.dial(g, B.hx, B.hy, B.w * 0.46, 12, 0, '#f0dca0', seg(t, 0, 0.3) * (1 - seg(t, 1.4, 1.8)) * 0.8, -t * 14); },
    move(C, t, B) {
      if (t < 0.75) return { show: false };
      return {
        show: true,
        tiles: { cols: 4, rows: 5, f: (i) => { const rnd = K.sr(i * 97 + 13), ox = (rnd() - 0.5) * 260, oy = (rnd() - 0.5) * 170, d0 = 0.75 + rnd() * 0.3, k = K.out(seg(t, d0, d0 + 0.45)); return { dx: ox * (1 - k), dy: oy * (1 - k), a: seg(t, d0 - 0.05, d0 + 0.1) }; } },
        tint: ['#fff6e0', 0.6 * (1 - seg(t, 1.3, 1.8))], pose: K.pz(t, 1.6),
      };
    },
    onHit(C, B) { for (let i = 0; i < 22; i++) { const an = Math.random() * 6.2832, v = K.rr(40, 120); add({ k: 'shard', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.7, s: K.rr(2, 4), c: K.pick(['#ffffff', '#e8e0ff', '#c8c0e8']), ph: an, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(255,245,225,0.9)', 0.55, 0.6); },
  };

  // —— 燼心地龍：大地狂震，岩漿河翻滾，三道岩漿柱噴上天，地龍從中間那一道衝出來，張嘴噴火 ——
  const GEY = [[-0.34, 0.66], [0.04, 0.92], [0.3, 0.78]];
  T.emberwyrm = {
    dur: 2.5, hit: 1.3, roar: 1.6, shake: 0.95, flash: '255,160,60', flashA: 0.6,
    snd: [[0, 'x_quake'], [0.55, 'x_rumble'], [0.68, 'x_firewave'], [0.9, 'x_boomfire'], [1.3, 'x_boomdeep'], [1.32, 'x_boomfire'], [1.62, 'x_firewave']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.5) * (1 - seg(t, 1.8, 2.5));
      P87.glow(g, B.hx, B.ft, B.w * 0.9, '255,110,30', 0.5 * a * (0.8 + 0.2 * Math.sin(t * 20)));
      P87.glowCracks(g, B.hx, B.ft + 2, 9, B.w * 0.9, 51, '#ff9a30', K.out(seg(t, 0, 0.6)), a);
    },
    front(g, C, t, B) {
      for (const [f, t0] of GEY) {
        const x = B.hx + f * B.w, up = K.out(seg(t, t0, t0 + 0.18)), dn = seg(t, t0 + 0.5, t0 + 1.0), h = (B.ft - 4) * up * (1 - dn * 0.92);
        if (h > 1) P87.geyser(g, x, B.ft + 2, B.ft - h, 8 + 3 * Math.sin(t * 22 + f * 9), 1 - dn * 0.7);
      }
    },
    move(C, t, B) {
      if (t < 1.0) return { show: false };
      const k = seg(t, 1.0, 1.32);
      return { show: true, dy: (1 - K.back(k)) * B.h * 0.9, clip: riseClip(152), tint: ['#ff8a20', 0.85 * (1 - seg(t, 1.0, 1.6))], pose: t >= 1.6 && t < 2.0 ? 'atk' : null };
    },
    tick(C, t, dt, B) {
      if (t < 1.0) { Entry87.shake(0.16); P87.n(16, dt, () => add({ k: 'fire', x: B.hx + K.rr(-B.w * 0.5, B.w * 0.5), y: B.ft - 2, vx: K.rr(-10, 10), vy: -K.rr(30, 80), g: 120, life: 0.6, s: 1.5, c: '#ff8020', add: true })); }
      for (const [f, t0] of GEY) if (Entry87.once(C, 'g' + f, t, t0)) { const x = B.hx + f * B.w; for (let i = 0; i < 18; i++) add({ k: 'fire', x, y: 20, vx: K.rr(-60, 60), vy: K.rr(-30, 40), g: 260, life: 1.0, s: 2, c: '#ff9030', floor: B.ft, add: true }); }
      if (Entry87.once(C, 'out', t, 1.3)) { for (let i = 0; i < 48; i++) add({ k: 'chunk', x: B.hx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.ft - K.rr(4, B.h * 0.5), vx: K.rr(-150, 150), vy: -K.rr(80, 230), g: 340, life: 1.2, s: 2 + (Math.random() * 2 | 0), c: K.pick(['#ffb040', '#ff6a10', '#ffe080']), c2: '#5a1004', floor: B.ft + 3, hold: 0.6 }); P87.ring(B.hx, B.ft, B.w * 1.1, 'rgba(255,170,80,0.9)', 0.6, 0.3); }
      if (t > 1.6 && t < 2.0 && B.mouth) P87.n(70, dt, () => add({ k: 'fire', x: B.mouth[0], y: B.mouth[1] + K.rr(-3, 3), vx: -K.rr(110, 200), vy: K.rr(-25, 25), life: 0.45, s: K.rr(1.5, 3), c: '#ff9a30', add: true }));
    },
  };

  // —— 冥河擺渡人：河霧從右邊漫進來，喪鐘一響，一盞燈從霧裡晃過來，擺渡人跟著滑出來 ——
  T.ferrylord = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.25, flash: '160,255,220', flashA: 0.3,
    snd: [[0, 'x_bigbell'], [0.6, 'x_hum'], [1.5, 'x_bigbell']],
    front(g, C, t, B) {
      const a = seg(t, 0.35, 0.6) * (1 - seg(t, 1.35, 1.6));
      if (a <= 0) return;
      const k = K.out(seg(t, 0.4, 1.4)), x = 340 + (B.x + B.w * 0.25 - 340) * k, y = B.y + B.h * 0.36 + Math.sin(t * 3) * 3;
      P87.glow(g, x, y, 16, '200,255,170', 0.6 * a);
      g.save(); try { g.globalAlpha *= a; g.fillStyle = '#2a2018'; g.fillRect(Math.round(x) - 1, Math.round(y) - 9, 1, 5); g.fillStyle = '#e8ffb0'; g.fillRect(Math.round(x) - 2, Math.round(y) - 4, 5, 6); g.fillStyle = '#fffff0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); } finally { g.restore(); }
    },
    move(C, t, B) {
      const k = K.out(seg(t, 0.8, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dx: (1 - k) * 90, dy: Math.sin(t * 3) * 1.5, a: K.ease(k * 1.3), tint: ['#0c2a2a', 1 - seg(t, 1.0, 1.8)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      if (t < 1.5) P87.n(9, dt, () => add({ k: 'smoke', x: 330 + K.rr(0, 20), y: K.rr(70, 172), vx: -K.rr(40, 80), vy: K.rr(-3, 3), life: 4, s: K.rr(8, 14), grow: 0.6, c: K.pick(['#6a8a88', '#4a6a6a', '#88a8a0']), a: 0.22, fin: 0.5 }));
    },
    onHit(C, B) { P87.ring(B.hx, B.ft - 6, B.w * 0.9, 'rgba(150,255,210,0.8)', 0.7, 0.35); P87.ring(B.hx, B.ft - 6, B.w * 0.6, 'rgba(150,255,210,0.6)', 0.5, 0.35); P87.burst(B.hx, B.hy, 20, ['#a0ffd8', '#60c8a8'], 60, 0.9, { s: 1 }); },
  };

  // —— 玄霜木后：風雪颳進來、畫面邊緣結霜，雪花捲成漩渦，木后在雪裡現身，冰晶炸開 ——
  T.frostfox = {
    dur: 2.3, hit: 1.5, roar: 1.55, shake: 0.3, flash: '230,250,255', flashA: 0.65,
    snd: [[0, 'x_cloud'], [0.5, 'x_cloud'], [0.75, 'x_shimmer'], [1.2, 'x_shimmer'], [1.5, 'x_mirror']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.6) * (1 - seg(t, 1.6, 2.3));
      if (d <= 0.01) return;
      const gr = g.createRadialGradient(160, 90, 70, 160, 90, 190);
      gr.addColorStop(0, 'rgba(220,245,255,0)'); gr.addColorStop(1, `rgba(220,245,255,${(0.5 * d).toFixed(3)})`);
      g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
    },
    move(C, t, B) {
      const k = seg(t, 1.0, 1.5);
      if (k <= 0) return { show: false };
      const s = 0.85 + 0.15 * K.out(k);
      return { show: true, a: K.ease(k * 1.4), sx: s, sy: s, tint: ['#eaffff', 1 - seg(t, 1.25, 1.9)], pose: K.pz(t, 1.55) };
    },
    tick(C, t, dt, B) {
      if (t < 1.5) P87.n(70, dt, () => add({ k: 'streak', x: K.rr(0, 360), y: K.rr(-10, 150), vx: -K.rr(170, 260), vy: K.rr(40, 80), life: 1.4, c: '#ffffff', s: 1, len: 0.03, a: 0.8 }));
      if (t > 0.7 && t < 1.4) P87.n(40, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.5, 0.9); add({ k: 'px', x: B.hx + Math.cos(an) * d, y: B.hy + Math.sin(an) * d * 0.5, life: 0.45, s: 1, c: '#ffffff', add: true, fn(p, dd) { const dx = B.hx - p.x, dy = B.hy - p.y; p.x += (dx * 3 - dy * 4) * dd; p.y += (dy * 3 + dx * 2) * dd; } }); });
    },
    onHit(C, B) { for (let i = 0; i < 28; i++) { const an = Math.random() * 6.2832, v = K.rr(50, 140); add({ k: 'shard', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.8, s: K.rr(2, 4), c: K.pick(['#ffffff', '#c8f0ff', '#88d8ff']), ph: an, add: true }); } P87.ring(B.hx, B.hy, B.w * 0.85, 'rgba(220,250,255,0.9)', 0.6, 0.5); },
  };

  // —— 萬機天樞：一道光柱照下來，幾圈星軌在四周展開，天樞順著光柱慢慢降下來，燈一盞一盞亮起 ——
  T.tianshu = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.45, flash: '255,240,190', flashA: 0.4,
    snd: [[0, 'x_hum'], [0.35, 'x_gear'], [0.9, 'x_lockon'], [1.5, 'x_anvil']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.5, 2.0));
      P87.beam(g, B.hx, B.w * 0.32 * (1 - 0.6 * seg(t, 0.7, 1.5)), 0, B.ft, '255,230,160', 0.5 * a);
      const ex = K.out(seg(t, 0, 0.8));
      [0.36, 0.5, 0.64].forEach((f, i) => {
        const r = B.w * f * ex;
        g.save(); try { g.globalAlpha *= 0.6 * a; g.fillStyle = '#e8c870'; Entry201.ring(g, B.hx, B.hy, r, r * 0.34, 1); const an = t * (1.5 - i * 0.4) * (i % 2 ? -1 : 1); g.fillStyle = '#fff4c0'; g.fillRect(Math.round(B.hx + Math.cos(an) * r) - 1, Math.round(B.hy + Math.sin(an) * r * 0.34) - 1, 3, 3); } finally { g.restore(); }
      });
    },
    move(C, t, B) {
      const k = K.out(seg(t, 0.7, 1.5));
      if (k <= 0) return { show: false };
      return { show: true, dy: -(1 - k) * (B.ft + 10), tint: ['#fff0c0', 0.5 * (1 - seg(t, 1.4, 1.9))], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) { if (t > 1.5 && t < 2.1) P87.n(18, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.hy + K.rr(-B.h * 0.35, B.h * 0.3), life: 0.3, c: '#fff4c0', s: 1, add: true })); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.8, 'rgba(255,230,160,0.9)', 0.5); P87.dirt(B.hx, B.ft, 10, B.w * 0.3, ['#5a4a3a', '#7a6a50']); },
  };

  // —— 天劍遺鋒：一把巨劍從天上落下插進地裡，天下斷劍的碎片從四面八方飛來，聚成一道沒有臉的人影 ——
  T.skyblade = {
    dur: 2.3, hit: 1.5, roar: 1.6, shake: 0.45, flash: '220,240,255', flashA: 0.5,
    snd: [[0.6, 'x_whistle'], [0.9, 'x_boomdeep'], [0.92, 'x_thunk'], [1.1, 'x_thunkmany'], [1.5, 'x_shimmer']],
    front(g, C, t, B) {
      if (t < 0.6 || t > 1.75) return;
      const len = B.h * 0.8, tipY = B.ft - 2, k = K.inn(seg(t, 0.6, 0.9));
      P87.sword(g, B.hx, -20 + (tipY + 20) * k, len, Math.PI / 2, 1 - seg(t, 1.45, 1.75), 3);
    },
    move(C, t, B) {
      const k = seg(t, 1.4, 1.65);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.5), tint: ['#e0f0ff', 1 - seg(t, 1.5, 2.1)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) {
      if (Entry87.once(C, 'plant', t, 0.9)) { Entry87.shake(0.5); P87.dirt(B.hx, B.ft, 18, B.w * 0.2, ['#5a5a6a', '#7a7a88', '#3a3a48']); P87.ring(B.hx, B.ft, B.w, 'rgba(220,235,255,0.9)', 0.5); Entry87.flash(C, '220,235,255', 0.35, 0.25); }
      if (t > 0.9 && t < 1.5) P87.n(36, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1, x0 = sd < 0 ? -6 : 326, y0 = K.rr(10, 170), L = 0.4; add({ k: 'streak', x: x0, y: y0, vx: (B.hx - x0) / L, vy: (B.hy - y0) / L, life: L, c: K.pick(['#e8f0ff', '#a8b8d0', '#ffffff']), s: 1, len: 0.04, add: true, hold: 0.85 }); });
    },
    onHit(C, B) { P87.burst(B.hx, B.hy, 30, ['#ffffff', '#c8d8f0'], 120, 0.6, { s: 1 }); },
  };

  // —— 隕星天狗：爪子在半空抓出三道痕，中間那道被撕開成一道異空間的裂縫，天狗從裂縫裡鑽出來，裂縫再合上 ——
  const riftW = (t, B) => B.w * 0.8 * K.out(seg(t, 0.5, 0.9)) * (1 - K.ease(seg(t, 1.45, 1.85)));
  T.meteorhound = {
    dur: 2.4, hit: 1.4, roar: 1.6, shake: 0.65, flash: '210,170,255', flashA: 0.45,
    snd: [[0.1, 'x_slash'], [0.25, 'x_slash'], [0.4, 'x_slashBig'], [0.55, 'x_skysplit'], [1.4, 'x_boomdeep'], [1.42, 'x_shimmer']],
    back(g, C, t, B) { const w = riftW(t, B); if (w > 0.6) P87.rift(g, B.vx, B.hy, B.h * 0.95, w, 1, t); },
    front(g, C, t, B) {
      if (t > 0.75) return;
      g.save();
      try {
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        [[-10, 0.1], [0, 0.25], [10, 0.4]].forEach(([ox, t0], i) => {
          if (t < t0) return;
          const k = K.out(seg(t, t0, t0 + 0.07)), f = i === 1 ? 1 - seg(t, 0.55, 0.75) : 1 - seg(t, 0.45, 0.75), h = B.h * 0.42;
          const x0 = B.vx + ox + 14, y0 = B.hy - h, x1 = B.vx + ox - 14, y1 = B.hy + h;
          const xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
          g.strokeStyle = `rgba(190,120,255,${0.6 * f})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
          g.strokeStyle = `rgba(255,245,255,${f})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke();
        });
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.9) return { show: false };
      const k = K.out(seg(t, 0.9, 1.4)), s = 0.5 + 0.5 * k;
      return { show: true, dx: (1 - k) * 30, sx: s, sy: s, a: K.ease(k * 2), clip: t < 1.4 ? (g) => P87.lens(g, B.vx, B.hy, B.h * 0.95, riftW(t, B)) : null, tint: ['#2a0a40', 0.8 * (1 - seg(t, 1.1, 1.7))], pose: K.pz(t, 1.6, 0.45) };
    },
    tick(C, t, dt, B) { const w = riftW(t, B); if (w > 4) P87.n(24, dt, () => add({ k: 'px', x: B.vx + K.rr(-w * 0.3, w * 0.3), y: B.hy + K.rr(-B.h * 0.4, B.h * 0.4), vx: -K.rr(10, 60), vy: K.rr(-10, 10), life: 0.6, s: 1, c: K.pick(['#e0c8ff', '#ffffff', '#a070ff']), add: true })); },
    onHit(C, B) { P87.burst(B.vx, B.hy, 44, ['#ffffff', '#e0c8ff', '#a070ff', '#fff0b0'], 150, 0.8); P87.ring(B.vx, B.hy, B.w * 0.9, 'rgba(200,150,255,0.9)', 0.55, 0.6); },
  };

  // —— 破陣鬼將：戰鼓擂響，一柱黑煙沖天，一列亡兵的影子從地上走過，鬼將從黑煙裡跨出來，黑煙往四周炸散 ——
  T.wargeneral = {
    dur: 2.3, hit: 1.5, roar: 1.52, shake: 0.6, flash: '255,120,90', flashA: 0.3,
    snd: [[0, 'drumroll'], [0.5, 'x_war'], [0.9, 'x_formation'], [1.5, 'x_slam']],
    move(C, t, B) {
      const k = seg(t, 0.9, 1.5);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.3), dx: (1 - K.out(k)) * 14, tint: ['#000000', 1 - seg(t, 1.0, 1.75)], pose: K.pz(t, 1.52, 0.4) };
    },
    tick(C, t, dt, B) {
      if (t > 0.05 && t < 1.5) P87.n(34, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.18, B.w * 0.18), y: B.ft - K.rr(0, 6), vx: K.rr(-6, 6), vy: -K.rr(40, 70), life: K.rr(1.2, 1.8), s: K.rr(5, 9), grow: 0.8, c: K.pick(['#0c0808', '#1c1414', '#2a1a1a']), a: 0.75, back: true }));
      if (t < 1.25) for (let i = 0; i < 7; i++) if (Entry87.once(C, 'w' + i, t, i * 0.17)) add({ k: 'soldier', x: 330, y: 168 - (i % 2) * 3, vx: -K.rr(110, 135), life: 3.2, c: '#100808', a: 0.45, hold: 0.85 });
    },
    onHit(C, B) { for (let i = 0; i < 26; i++) { const an = Math.random() * 6.2832, v = K.rr(40, 120); add({ k: 'smoke', x: B.cx, y: B.cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, drag: 2, life: K.rr(0.6, 1.0), s: K.rr(5, 8), c: '#1a1212', a: 0.6 }); } P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,130,100,0.8)', 0.5); },
  };

  // —— 九霄鸞鳥：天色在白天和黃昏之間閃，火羽飄落，一團火球從天邊落下炸開，鸞鳥展翅現身 ——
  T.luanbird = {
    dur: 2.3, hit: 1.2, roar: 1.5, shake: 0.5, flash: '255,210,140', flashA: 0.65,
    snd: [[0, 'x_shimmer'], [0.7, 'x_firewave'], [1.2, 'x_boomfire'], [1.22, 'x_boomdeep']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.3) * (1 - seg(t, 1.2, 1.8));
      if (d > 0.01) { g.fillStyle = `rgba(255,${Math.sin(t * 9) > 0 ? '150,60' : '230,170'},${(0.16 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    },
    front(g, C, t, B) {
      if (t < 0.7 || t >= 1.2) return;
      const k = K.inn(seg(t, 0.7, 1.2)), x = 330 + (B.hx - 330) * k, y = -10 + (B.hy + 10) * k;
      P87.glow(g, x, y, 22, '255,170,60', 0.9); P87.glow(g, x, y, 9, '255,250,210', 1);
    },
    move(C, t, B) {
      if (t < 1.2) return { show: false };
      const k = seg(t, 1.2, 1.5), s = 0.5 + 0.5 * K.back(k);
      return { show: true, sx: s, sy: s, a: K.ease(k * 2), tint: ['#fff0c0', 1 - seg(t, 1.2, 1.8)], pose: K.pz(t, 1.5) };
    },
    tick(C, t, dt, B) {
      if (t < 1.3) P87.n(10, dt, () => add({ k: 'feather', x: K.rr(150, 330), y: -4, vx: -K.rr(6, 18), vy: K.rr(14, 30), life: 3, c: K.pick(['#ff9a30', '#ffd060', '#ff5a20']), ph: Math.random() * 6, a: 0.9 }));
      if (t > 0.7 && t < 1.2) { const k = K.inn(seg(t, 0.7, 1.2)); P87.n(60, dt, () => add({ k: 'fire', x: 330 + (B.hx - 330) * k + K.rr(-3, 3), y: -10 + (B.hy + 10) * k + K.rr(-3, 3), vx: K.rr(-10, 30), vy: K.rr(-30, 0), life: 0.5, s: K.rr(1.5, 3), c: '#ff9a30', add: true })); }
    },
    onHit(C, B) { for (let i = 0; i < 40; i++) { const an = Math.random() * 6.2832, v = K.rr(60, 170); add({ k: 'fire', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, drag: 1.5, life: 0.7, s: K.rr(1.5, 3), c: '#ff9a30', add: true }); } for (let i = 0; i < 14; i++) add({ k: 'feather', x: B.hx + K.rr(-20, 20), y: B.hy + K.rr(-10, 10), vx: K.rr(-60, 60), vy: K.rr(-40, 10), g: 40, drag: 1, life: 2, c: K.pick(['#ff9a30', '#ffd060']), ph: Math.random() * 6 }); P87.ring(B.hx, B.hy, B.w * 0.9, 'rgba(255,200,120,0.9)', 0.55, 0.55); },
  };

  // —— 沉淵古鯨：四周沉進深海的藍，大群氣泡往上竄，古鯨從最底下慢慢浮上來，鯨歌一圈圈擴散 ——
  T.deepwhale = {
    dur: 2.7, hit: 1.9, roar: 1.95, shake: 0.7, flash: '170,220,255', flashA: 0.3,
    snd: [[0, 'x_sink'], [0.6, 'x_rumble'], [1.0, 'x_bubble'], [1.4, 'x_bubble'], [1.9, 'x_boomdeep']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.6) * (1 - seg(t, 1.9, 2.6));
      if (d > 0.01) { g.fillStyle = `rgba(4,24,70,${(0.42 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
    },
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.9));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h, clip: riseClip(156), tint: ['#06204a', 0.85 * (1 - seg(t, 1.3, 2.2))], pose: K.pz(t, 1.95, 0.5) };
    },
    tick(C, t, dt, B) {
      if (t < 2.1) P87.n(40, dt, () => add({ k: 'bub', x: K.rr(0, 330), y: 184, vx: K.rr(-4, 4), vy: -K.rr(40, 110), life: 2, s: K.rr(1, 2.5), c: K.pick(['#c8e8ff', '#88c0f0', '#ffffff']), a: 0.7, fn(p, dd) { p.x += Math.sin(p.t * 6 + p.s * 3) * 10 * dd; } }));
      if (t > 0.9 && t < 1.9) Entry87.shake(0.1);
      if (Entry87.once(C, 'song2', t, 2.15)) P87.ring(B.hx, B.hy, 170, 'rgba(160,220,255,0.7)', 1.0, 0.45, 1.5);
    },
    onHit(C, B) { P87.ring(B.hx, B.hy, 160, 'rgba(180,230,255,0.9)', 0.9, 0.45, 2); P87.burst(B.hx, B.hy, 30, ['#c8e8ff', '#ffffff'], 120, 0.8, { p: { k: 'bub', add: false } }); },
  };

  // —— 無相鏡主：立起一面大鏡子，鏡子裡照出你們，倒影慢慢變成它的樣子，鏡子碎掉，它走了出來 ——
  const MIR = { buf: null };
  const mirRect = (B) => { const mw = Math.round(B.w * 0.62), mh = Math.round(B.h * 0.9); return { x: Math.round(B.hx - mw / 2), y: Math.round(B.ft - mh - 2), w: mw, h: mh }; };
  T.wuxiang = {
    dur: 2.2, hit: 1.4, roar: 1.6, shake: 0.45, flash: '240,240,255', flashA: 0.55,
    snd: [[0, 'x_mirror'], [0.6, 'x_shimmer'], [1.4, 'mirror_break']],
    back(g, C, t, B) {
      if (t >= 1.4) return;
      const m = mirRect(B), a = seg(t, 0, 0.35);
      g.save();
      try {
        g.globalAlpha *= a;
        Entry201.glass(g, m.x, m.y, m.w, m.h);
        // 倒影：把畫好的隊伍那一塊左右翻過來放進鏡子
        const ra = 1 - seg(t, 0.95, 1.3);
        if (ra > 0.01 && t > 0.3) {
          const r = Explore.run, n = r ? r.party.length : 1, sx = Math.max(0, Explore.px(0) - 6), sw = Math.min(320 - sx, 30 * n + 20), sy = 112, sh = 58;
          if (!MIR.buf) { MIR.buf = document.createElement('canvas'); MIR.buf.width = 160; MIR.buf.height = 60; }
          const bg = MIR.buf.getContext('2d'); bg.clearRect(0, 0, 160, 60); bg.drawImage(g.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
          const dw = m.w - 4, dh = Math.min(m.h - 4, sh * dw / sw);
          g.save();
          try { g.beginPath(); g.rect(m.x + 2, m.y + 2, m.w - 4, m.h - 4); g.clip(); g.globalAlpha *= 0.8 * ra * seg(t, 0.3, 0.6); g.translate(m.x + 2 + dw, m.y + m.h - 2 - dh); g.scale(-1, 1); g.drawImage(MIR.buf, 0, 0, sw, sh, 0, 0, dw, dh); } finally { g.restore(); }
        }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,0.18)';
        const sh2 = ((t * 0.8) % 1.4) - 0.2; g.beginPath(); g.moveTo(m.x + m.w * sh2, m.y); g.lineTo(m.x + m.w * (sh2 + 0.18), m.y); g.lineTo(m.x + m.w * (sh2 - 0.12), m.y + m.h); g.lineTo(m.x + m.w * (sh2 - 0.3), m.y + m.h); g.closePath(); g.fill();
        g.globalCompositeOperation = 'source-over';
        Entry201.frame(g, m.x, m.y, m.w, m.h);
      } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 0.95) return { show: false };
      const m = mirRect(B);
      return { show: true, a: K.ease(seg(t, 0.95, 1.3)), clip: t < 1.4 ? (g) => g.rect(m.x + 2, m.y + 2, m.w - 4, m.h - 4) : null, tint: ['#d8e0ff', 0.7 * (1 - seg(t, 1.3, 1.8))], pose: K.pz(t, 1.6) };
    },
    onHit(C, B) { const m = mirRect(B); for (let i = 0; i < 36; i++) { const x = m.x + Math.random() * m.w, y = m.y + Math.random() * m.h, an = Math.atan2(y - B.hy, x - B.hx), v = K.rr(40, 140); add({ k: 'shard', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, g: 200, life: 0.9, s: K.rr(2, 4), c: K.pick(['#ffffff', '#c8d0f0', '#8a98c0']), ph: an }); } P87.ring(B.hx, B.hy, B.w * 0.8, 'rgba(235,240,255,0.9)', 0.5, 0.6); },
  };

  // —— 雷閣舊主：烏雲壓下來，雷劈了兩道在附近，第三道最大的正正劈中，雷獸在電光裡現身 ——
  const BOLT = [[0.5, -46, 3], [0.8, 34, 7], [1.1, 0, 11]];
  T.bellsoul = {
    dur: 2.2, hit: 1.1, roar: 1.4, shake: 0.75, flash: '255,255,220', flashA: 0.85,
    snd: [[0, 'x_rumble'], [0.5, 'spell_thunder'], [0.8, 'x_zap'], [1.1, 'x_bigthunder']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.5) * (1 - seg(t, 1.3, 2.0));
      if (d <= 0.01) return;
      const gr = g.createLinearGradient(0, 0, 0, 120);
      gr.addColorStop(0, `rgba(14,14,30,${(0.7 * d).toFixed(3)})`); gr.addColorStop(1, 'rgba(14,14,30,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 320, 120);
      g.fillStyle = `rgba(30,30,48,${(0.6 * d).toFixed(3)})`;
      for (let i = 0; i < 7; i++) { const x = ((i * 53 + t * 18) % 380) - 30; g.beginPath(); g.ellipse(x, 8 + (i % 3) * 5, 30, 9, 0, 0, 6.2832); g.fill(); }
    },
    front(g, C, t, B) {
      for (const [t0, ox, sd] of BOLT) if (t >= t0 && t < t0 + 0.14) P87.bolt(g, B.hx + ox + 10, 0, B.hx + ox, B.ft - 2, sd + Math.floor(t * 30), '255,240,150', t0 > 1 ? 3 : 2, 1 - seg(t, t0, t0 + 0.14));
    },
    move(C, t, B) {
      if (t < 1.1) return { show: false };
      return { show: true, dx: t < 1.3 ? Math.round(Math.sin(t * 90) * 1.5) : 0, tint: ['#ffffff', 1 - seg(t, 1.1, 1.6)], pose: K.pz(t, 1.4) };
    },
    tick(C, t, dt, B) {
      for (const [t0, ox] of BOLT.slice(0, 2)) if (Entry87.once(C, 'b' + t0, t, t0)) { Entry87.flash(C, '255,255,230', 0.45, 0.18); Entry87.shake(0.25); P87.burst(B.hx + ox, B.ft - 2, 14, ['#ffffff', '#fff0a0'], 90, 0.4, { s: 1, up: 30 }); }
      if (t > 1.1 && t < 2.1) P87.n(22, dt, () => add({ k: 'spark', x: B.hx + K.rr(-B.w * 0.4, B.w * 0.4), y: B.hy + K.rr(-B.h * 0.35, B.h * 0.35), life: 0.15, c: K.pick(['#fff8c0', '#c8e0ff']), s: 2, add: true }));
    },
    onHit(C, B) { P87.burst(B.hx, B.ft - 4, 40, ['#ffffff', '#fff0a0', '#a8c8ff'], 160, 0.6, { up: 40 }); P87.ring(B.hx, B.ft, B.w, 'rgba(255,245,180,0.9)', 0.5); P87.dirt(B.hx, B.ft, 12, B.w * 0.3, ['#3a3a48', '#5a5a68']); },
  };

  // —— 砂衛・昨日：砂子倒著往上飛，倒走的日晷浮在半空，身體從腳開始一層一層往上堆回去 ——
  T.shazuo = {
    dur: 2.3, hit: 1.5, roar: 1.7, shake: 0.35, flash: '255,240,200', flashA: 0.4,
    snd: [[0, 'x_sand'], [0.3, 'x_rewind'], [0.9, 'x_sand'], [1.5, 'x_seal']],
    back(g, C, t, B) {
      const a = seg(t, 0, 0.3) * (1 - seg(t, 1.4, 1.8));
      P87.dial(g, B.hx, B.hy - B.h * 0.08, B.w * 0.42, 12, -t * 0.6, '#f0d890', 0.7 * a, -t * 6);
    },
    move(C, t, B) {
      if (t < 0.55) return { show: false };
      const k = K.ease(seg(t, 0.55, 1.5));
      return { show: true, clip: (g) => g.rect(-80, B.ft + 2 - k * (B.h + 6), 480, 400), tint: ['#fff0b0', 0.5 * (1 - seg(t, 1.3, 1.9))], pose: K.pz(t, 1.7) };
    },
    front(g, C, t, B) {
      if (t < 0.55 || t > 1.5) return;
      const k = K.ease(seg(t, 0.55, 1.5)), y = Math.round(B.ft + 2 - k * (B.h + 6));
      g.save(); try { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,150,0.75)'; g.fillRect(Math.round(B.x + B.w * 0.15), y, Math.round(B.w * 0.7), 2); } finally { g.restore(); }
    },
    tick(C, t, dt, B) { if (t < 1.5) P87.n(46, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.45, B.w * 0.45), y: B.ft - K.rr(0, 4), vx: K.rr(-4, 4), vy: -K.rr(40, 90), life: K.rr(0.6, 1.1), s: 1, c: K.pick(['#f0d890', '#d8b060', '#fff0c0']), add: true, back: Math.random() < 0.5 })); },
    onHit(C, B) { P87.burst(B.cx, B.cy, 34, ['#f0d890', '#fff0c0', '#c8a050'], 110, 0.7, { s: 1 }); P87.ring(B.cx, B.ft, B.w * 0.8, 'rgba(255,230,160,0.85)', 0.5); },
  };

  // —— 砂衛・此刻：時間停下來，畫面褪色，落下的砂粒停在半空，鐘擺慢慢停住；下一刻它已經站在那裡 ——
  T.shaci = {
    dur: 2.1, hit: 1.0, roar: 1.3, shake: 0.45, flash: '255,255,255', flashA: 0.85,
    snd: [[0.1, 'w87_tick'], [0.45, 'w87_tick'], [0.8, 'w87_tick'], [1.0, 'x_seal'], [1.02, 'x_goldboom']],
    scr(g, C, t) {
      const d = seg(t, 0, 0.4) * (1 - seg(t, 1.0, 1.5));
      if (d > 0.01) { g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${(0.9 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'source-over'; }
    },
    front(g, C, t, B) {
      const a = seg(t, 0, 0.25) * (1 - seg(t, 1.0, 1.15));
      if (a <= 0.01) return;
      const px = B.hx, py = B.top + 6, L = B.h * 0.55, an = Math.PI / 2 + 0.5 * Math.sin(t * 7) * (1 - K.ease(seg(t, 0.5, 0.95)));
      const bx = px + Math.cos(an) * L, by = py + Math.sin(an) * L;
      g.save(); try { g.globalAlpha *= a; g.strokeStyle = '#e8d090'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke(); g.fillStyle = '#f8e0a0'; g.beginPath(); g.arc(bx, by, 4, 0, 6.2832); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 2, 2, 2); } finally { g.restore(); }
    },
    move(C, t, B) {
      if (t < 1.0) return { show: false };
      return { show: true, tint: ['#ffffff', 0.9 * (1 - seg(t, 1.0, 1.35))], pose: K.pz(t, 1.3) };
    },
    tick(C, t, dt, B) {
      if (t < 0.3) P87.n(60, dt, () => add({ k: 'px', x: K.rr(0, 320), y: K.rr(-10, 60), vy: K.rr(60, 110), life: 3, s: 1, c: K.pick(['#f0d890', '#d8b060']), a: 0.85, tf: () => (C.te > 0.3 && C.te < 1.0 ? 0 : 1) }));
    },
    onHit(C, B) { P87.ring(B.hx, B.hy, B.w * 0.9, 'rgba(255,250,230,0.95)', 0.45, 0.6); P87.burst(B.hx, B.hy, 24, ['#ffffff', '#f0d890'], 120, 0.5, { s: 1 }); },
  };

  // —— 砂衛・來日：一座砂丘越堆越高，砂丘一垮，它從砂裡站起來 ——
  const duneH = (t, B) => B.h * 0.78 * K.ease(seg(t, 0, 1.0)) * (1 - K.ease(seg(t, 1.05, 1.55)));
  T.shalai = {
    dur: 2.3, hit: 1.5, roar: 1.7, shake: 0.4, flash: '255,230,180', flashA: 0.4,
    snd: [[0, 'x_sand'], [0.5, 'x_sand'], [1.05, 'x_sink'], [1.5, 'x_seal']],
    front(g, C, t, B) { P87.dune(g, B.cx, B.ft, B.w * (1.0 + 0.5 * seg(t, 1.05, 1.55)), duneH(t, B), 1 - seg(t, 1.4, 1.6), t); },
    move(C, t, B) {
      const k = seg(t, 1.0, 1.45);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.4), dy: (1 - K.out(k)) * 14, tint: ['#e8c890', 0.6 * (1 - seg(t, 1.3, 1.9))], pose: K.pz(t, 1.7) };
    },
    tick(C, t, dt, B) {
      const h = duneH(t, B);
      if (h > 6 && t < 1.5) P87.n(30, dt, () => { const sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'px', x: B.cx + sd * K.rr(1, 6), y: B.ft - h + 2, vx: sd * K.rr(20, 40), vy: K.rr(20, 40), life: 0.8, s: 1, c: K.pick(['#f2d79a', '#c8a060']), floor: B.ft }); });
    },
    onHit(C, B) { for (const sd of [-1, 1]) for (let i = 0; i < 20; i++) add({ k: 'px', x: B.cx + sd * B.w * 0.2, y: B.ft - K.rr(2, 20), vx: sd * K.rr(40, 140), vy: -K.rr(20, 90), g: 220, life: 0.9, s: 2, c: K.pick(['#f2d79a', '#d8b070', '#a07a44']) }); P87.ring(B.cx, B.ft, B.w * 0.9, 'rgba(255,225,170,0.85)', 0.5); },
  };

  // —— 司歲：一座大沙漏浮出來翻了個面，金色的光柱照下來，司歲在光裡現身，長杖往地上一頓，時輪擴散 ——
  T.sisui = {
    dur: 2.3, hit: 1.4, roar: 1.6, shake: 0.5, flash: '255,235,170', flashA: 0.5,
    snd: [[0, 'x_hum'], [0.3, 'x_sand'], [0.9, 'x_rise'], [1.4, 'x_bigbell'], [1.42, 'x_thud']],
    back(g, C, t, B) {
      P87.hourglass(g, B.hx, B.hy, B.h * 0.8, Math.PI * K.ease(seg(t, 0.25, 0.85)), '#f0d890', seg(t, 0, 0.25) * (1 - seg(t, 0.95, 1.3)));
      P87.beam(g, B.hx, B.w * 0.3, 0, B.ft, '255,220,140', 0.55 * seg(t, 0.85, 1.0) * (1 - seg(t, 1.4, 1.9)));
    },
    front(g, C, t, B) { if (t > 1.4) { const k = K.out(seg(t, 1.4, 2.1)); P87.dial(g, B.hx, B.hy, B.w * 0.3 + 130 * k, 24, t, '#ffe8a0', 1 - k, null); } },
    move(C, t, B) {
      const k = seg(t, 0.95, 1.4);
      if (k <= 0) return { show: false };
      return { show: true, a: K.ease(k * 1.4), tint: ['#ffe48a', 1 - seg(t, 1.2, 1.8)], pose: K.pz(t, 1.6) };
    },
    tick(C, t, dt, B) { if (t > 0.85 && t < 1.4) P87.n(30, dt, () => add({ k: 'px', x: B.hx + K.rr(-B.w * 0.25, B.w * 0.25), y: K.rr(0, 40), vy: K.rr(80, 140), life: 1.0, s: 1, c: K.pick(['#ffe8a0', '#fff8d8']), add: true, floor: B.ft })); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.9, 'rgba(255,230,160,0.9)', 0.5); P87.burst(B.hx, B.ft - 4, 20, ['#ffe8a0', '#ffffff'], 90, 0.6, { s: 1, up: 20 }); },
  };

  // —— 蝕歲龍：一頁頁曆紙捲成旋風，砂從碎沙漏裡漏下來，蝕歲龍從底下抬起頭來，曆紙往四面炸開 ——
  T.shisuilong = {
    dur: 2.6, hit: 1.7, roar: 1.95, shake: 0.75, flash: '255,230,170', flashA: 0.45,
    snd: [[0, 'x_rustle'], [0.5, 'x_rustle'], [0.9, 'x_rumble'], [1.7, 'x_boomdeep'], [1.72, 'x_sand']],
    move(C, t, B) {
      const k = K.ease(seg(t, 0.9, 1.7));
      if (k <= 0) return { show: false };
      return { show: true, dy: (1 - k) * B.h * 0.9, clip: riseClip(B.ft + 1), tint: ['#6a5a30', 0.7 * (1 - seg(t, 1.3, 2.0))], pose: K.pz(t, 1.95, 0.45) };
    },
    tick(C, t, dt, B) {
      if (t < 1.7) P87.n(44, dt, () => { const hy = K.rr(0, 1); add({ k: 'paper', x: B.hx, y: B.ft, life: 2.4, c: '#f4ecd8', spin: K.rr(5, 10), ph: Math.random() * 6, an: Math.random() * 6.2832, rad: B.w * (0.08 + 0.42 * hy) * K.rr(0.8, 1.1), hy, fn(p, dd) {
        if (p.free) return;
        if (C.te >= 1.7) { p.free = true; const v = K.rr(90, 200); p.vx = Math.cos(p.an) * v; p.vy = Math.sin(p.an) * v * 0.5 - 40; p.g = 60; p.t = Math.max(p.t, p.life - 1.0); return; }
        p.an += dd * (7 - p.hy * 3); p.x = B.hx + Math.cos(p.an) * p.rad; p.y = B.ft - 6 - p.hy * B.h * 0.85 - p.t * 6 + Math.sin(p.an) * p.rad * 0.22; p.back = Math.sin(p.an) < 0;
      } }); });
      if (t > 0.9 && t < 1.7) Entry87.shake(0.1);
    },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 1.1, 'rgba(255,230,170,0.85)', 0.6, 0.3); P87.dirt(B.hx, B.ft, 18, B.w * 0.35, ['#c8a860', '#8a7040', '#f0d890']); },
  };

  // —— 沒有寫到的頭目：黑煙聚起來，從煙裡現身 ——
  T._default = {
    dur: 2.0, hit: 1.2, roar: 1.25, shake: 0.45, flash: '255,230,200', flashA: 0.45,
    snd: [[0, 'x_rumble'], [0.8, 'x_converge']],
    move(C, t, B) { const k = seg(t, 0.7, 1.2); if (k <= 0) return { show: false }; return { show: true, a: K.ease(k * 1.4), tint: ['#000000', 1 - seg(t, 0.9, 1.6)], pose: K.pz(t, 1.25) }; },
    tick(C, t, dt, B) { if (t < 1.2) P87.n(30, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.5, 0.9); add({ k: 'smoke', x: B.hx + Math.cos(an) * d, y: B.hy + Math.sin(an) * d * 0.5, vx: -Math.cos(an) * d * 1.6, vy: -Math.sin(an) * d * 0.8, life: 0.6, s: K.rr(4, 7), c: '#1a1218', a: 0.55 }); }); },
    onHit(C, B) { P87.ring(B.hx, B.ft, B.w * 0.8, 'rgba(255,220,190,0.85)', 0.5); },
  };

  // —— 異種：一團紫色妖氣往中間捲，凝成一個暗紫的影子，再慢慢顯出原色，妖氣炸開 ——
  T._elite = {
    dur: 1.2, hit: 0.6, roar: 0.62, shake: 0.3, flash: '200,130,255', flashA: 0.35,
    snd: [[0, 'x_hum'], [0.45, 'x_converge']],
    back(g, C, t, B) { const a = seg(t, 0, 0.2) * (1 - seg(t, 0.6, 1.0)); P87.vortex(g, B.cx, B.cy, B.w * (0.8 - 0.45 * seg(t, 0, 0.6)), t * 7, 'rgba(190,110,255,0.8)', 0.7 * a, 4, 0.5); },
    move(C, t, B) { const k = seg(t, 0.25, 0.65); if (k <= 0) return { show: false }; const s = 0.8 + 0.2 * K.back(k); return { show: true, a: K.ease(k * 1.3), sx: s, sy: s, tint: ['#5a1aa0', 1 - seg(t, 0.55, 1.1)] }; },
    tick(C, t, dt, B) { if (t < 0.6) P87.n(50, dt, () => { const an = Math.random() * 6.2832, d = B.w * K.rr(0.6, 1.1), L = 0.4; add({ k: 'px', x: B.cx + Math.cos(an) * d, y: B.cy + Math.sin(an) * d * 0.6, vx: -Math.cos(an) * d / L, vy: -Math.sin(an) * d * 0.6 / L, life: L, c: K.pick(['#b45cff', '#e6c4ff', '#6a20b0']), s: 2, add: true, hold: 0.8 }); }); },
    onHit(C, B) { P87.burst(B.cx, B.cy, 30, ['#b45cff', '#e6c4ff', '#ffffff'], 120, 0.6); P87.ring(B.cx, B.cy, B.w * 0.8, 'rgba(200,140,255,0.9)', 0.5, 0.5); },
  };
})();

// ============================================================
//  聲音
// ============================================================
(function () {
  if (typeof Sfx === 'undefined' || !Sfx.lib || typeof Synth === 'undefined') return;
  const L = Sfx.lib, S = Sfx, I = () => Synth.inst;
  L.w87_boom = (t, d) => { I().taiko(t, 1.15, d); S.thump(d, t, 74, 30, 0.75, 0.62); S.nz(d, t, 0.55, { type: 'lowpass', f0: 260, f1: 70, v: 0.26, a: 0.006, kind: 'brown' }); };
  L.w87_eboom = (t, d) => { L.w87_boom(t, d); S.tone(d, t, 0.9, { type: 'hollow', f0: 233, f1: 220, v: 0.05, wet: 0.6, a: 0.05 }); };
  L.w87_drone = (t, d) => { S.tone(d, t, 2.9, { type: 'rasp', f0: 46, f1: 55, v: 0.1, lp: 300, a: 0.3, drive: 'soft' }); S.tone(d, t, 2.9, { type: 'reed', f0: 69, f1: 82, v: 0.045, lp: 420, a: 0.45 }); };
  L.w87_edrone = (t, d) => { S.tone(d, t, 2.2, { type: 'rasp', f0: 52, f1: 49, v: 0.09, lp: 300, a: 0.25, drive: 'soft' }); S.tone(d, t, 2.2, { type: 'hollow', f0: 311, f1: 294, v: 0.03, wet: 0.6, a: 0.4 }); };
  [392, 440, 523, 587].forEach((f, i) => {
    L['w87_c' + (i + 1)] = (t, d) => { I().taiko(t, 0.95 + i * 0.06, d); S.thump(d, t, 128, 48, 0.26, 0.44); S.clang(d, t, f, 0.42, 0.1, 0.3, [1, 2.4, 3.9]); };
  });
  L.w87_crash = (t, d) => { const i = I(); i.gong(t, 1.05, d); i.cymbal(t, 1.1, d); i.taiko(t, 1.25, d); S.thump(d, t, 62, 24, 1.1, 0.72); S.nz(d, t, 0.9, { type: 'lowpass', f0: 1800, f1: 120, v: 0.3, a: 0.004, kind: 'brown' }); };
  L.w87_ecrash = (t, d) => { L.w87_crash(t, d); [1397, 1568, 1865, 2093].forEach((f, k) => S.clang(d, t + 0.05 + k * 0.05, f, 0.6, 0.035, 0.62, [1, 2.0])); };
  // 刀光劃過：破空聲＋拖長的劍鳴
  L.w87_slash = (t, d) => { S.whoosh(d, t, 0.1, 2200, 8200, 0.3, 2.6); S.nz(d, t + 0.03, 0.04, { f0: 6400, q: 3.2, v: 0.15, a: 0.001, kind: 'white' }); S.clang(d, t + 0.04, 2960, 1.1, 0.11, 0.55, [1, 1.5, 2.76, 4.1]); };
  L.w87_eslash = (t, d) => { L.w87_slash(t, d); S.tone(d, t + 0.04, 0.8, { type: 'hollow', f0: 1245, f1: 1175, v: 0.035, wet: 0.7, a: 0.02 }); };
  // 裂開：大鼓＋低沉的一聲裂響，碎片往兩邊散的風聲
  L.w87_cut = (t, d) => { I().taiko(t, 1.3, d); S.thump(d, t, 66, 24, 0.9, 0.7); S.nz(d, t, 0.5, { type: 'lowpass', f0: 2600, f1: 160, v: 0.28, a: 0.002, kind: 'brown' }); S.whoosh(d, t + 0.02, 0.42, 2600, 260, 0.2, 1.1); S.clang(d, t, 1480, 0.5, 0.07, 0.4, [1, 2.76]); };
  L.w87_ecut = (t, d) => { L.w87_cut(t, d); [1865, 1568, 1397].forEach((f, k) => S.clang(d, t + 0.04 + k * 0.05, f, 0.5, 0.03, 0.6, [1, 2.0])); };
  L.w87_tick = (t, d) => { I().wood(t, 1, d, true); S.clang(d, t, 2400, 0.12, 0.05, 0.2, [1, 2.7]); };
  Object.assign(Sfx.GAP, { w87_boom: 120, w87_crash: 400, w87_ecrash: 400, w87_slash: 300, w87_eslash: 300, w87_cut: 300, w87_ecut: 300 });
})();

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // 頭目第一句台詞、叫聲：登場播完才放
  const mn0 = Layers.below('Explore.mon', 'v87entry', E);
  Entry87.mon0 = mn0;
  Layers.add('Explore.mon', 'v87entry', function (id, ev) {
    const P = Entry87.pre, C = Entry87.cur;
    const hold = (P && (P.id === id || P.any)) ? P : (C && !C.done && C.id === id ? C : null);
    if (hold && (ev === 'start' || ev === 'enc')) { hold.mons.push([this, arguments]); return; }
    return mn0.apply(this, arguments);
  }, E);

  // 開打：頭目、寶箱裡跳出來的異種
  const sb0 = Layers.below('Explore.startBattle', 'v87entry', E);
  Layers.add('Explore.startBattle', 'v87entry', function (spec, opts) {
    const r = E.run, id = Entry87.idOf(spec), o = opts || {};
    const boss = Entry87.isBoss(id);
    const elite = !boss && !!o.elite && !o.fromEnc;   // v86 會把這種當成異種（寶箱、劇情裡的異種戰）
    if (!(boss || elite) || !Entry87.live(r) || Entry87.pre) return sb0.apply(this, arguments);
    const P = Entry87.pre = { id, mons: [] }, held = [];
    const lt0 = E.later;
    E.later = function (fn, ms) { held.push([fn, ms]); };   // 第一回合先收著
    let out;
    try { out = sb0.apply(this, arguments); }
    finally { E.later = lt0; if (Entry87.pre === P) Entry87.pre = null; }
    const b = r.battle;
    const go = !!(b && b.id === id && E.run === r && !r.over && (boss ? b.boss : b.el86));
    if (!go) { Entry87.flushPre(P, held); return out; }
    Entry87.begin({ kind: boss ? 'boss' : 'elite', r, b, id, held, mons: P.mons, name: boss ? (b.d && b.d.name) || b.name : b.name });
    return out;
  }, E);

  // 遇敵：異種
  // v109：抽到的妖物本身沒有異種時，v86 會在裡面換成這一層有異種的那一種，所以進去之前不能用原本的 id 判斷
  //       （以前這種情況就不放警告，剛到新的一層、只有部分妖物有異種時特別常見）。改成出來以後照實際遇到的那一隻判斷；
  //       那時候如果對話還開著（同行對話、提示小劇情），等對話說完再放，免得警告被蓋在對話底下
  const enc0 = Layers.below('Explore.encounter', 'v87entry', E);
  Layers.add('Explore.encounter', 'v87entry', function (spec, opts, loot) {
    const r = E.run, o = opts || {};
    const want = !!o.el86 && Entry87.live(r) && !Entry87.pre;
    if (!want) return enc0.apply(this, arguments);
    const P = Entry87.pre = { id: Entry87.idOf(spec), any: true, mons: [] };
    let out;
    try { out = enc0.apply(this, arguments); }
    finally { if (Entry87.pre === P) Entry87.pre = null; }
    const en = r.encounter, id = en && en.spec && en.spec.id;
    const ok = () => !!(en && id && en.opts && en.opts.el86 && E.run === r && r.encounter === en && !r.over
      && (typeof Elite86 === 'undefined' || !Elite86.has || Elite86.has(id)));
    if (!ok()) { Entry87.flushPre(P, []); return out; }
    const go = () => Entry87.begin({ kind: 'elite', r, b: null, enc: en, id, held: [], mons: P.mons, name: E.foeName(id, en.opts) });
    if (typeof UI !== 'undefined' && UI.dlg) {
      const t0 = Entry87.now();
      const wait = () => {
        if (!ok()) return Entry87.flushPre(P, []);
        if (UI.dlg && Entry87.now() - t0 < 60000) return setTimeout(wait, 150);
        if (Entry87.cur || !Entry87.live(r)) return Entry87.flushPre(P, []);
        go();
      };
      setTimeout(wait, 150);
      return out;
    }
    go();
    return out;
  }, E);

  // 遇敵、頭目戰的提示音：警告自己有鼓，這時候不響
  if (typeof Synth !== 'undefined' && Synth.sfx) {
    const sx0 = Layers.below('Synth.sfx', 'v87entry', Synth);
    Layers.add('Synth.sfx', 'v87entry', function (name) {
      if ((name === 'boss' || name === 'encounter') && (Entry87.pre || Entry87.cur)) return;
      return sx0.apply(this, arguments);
    }, Synth);
  }

  // v153：遇到異種、跳了「強敵襲來」，還沒選戰鬥或逃走的時候就放異種曲（以前頭目曲在這裡壓到現身才放，v153 拿掉了）
  if (typeof BGM !== 'undefined' && BGM.scene) {
    const sc0 = Layers.below('BGM.scene', 'v87entry', BGM);
    Layers.add('BGM.scene', 'v87entry', function () {
      const s = sc0.apply(this, arguments);
      const r = E.run, en = r && r.encounter;
      if (!en || !en.m153 || r.over || r.battle || r !== E.run || typeof Game === 'undefined' || Game.phase !== 'explore') return s;
      return typeof BGM_TRACKS !== 'undefined' && BGM_TRACKS.elite86 ? 'elite86' : s;
    }, BGM);
  }

  // 畫面：等其他模組都包好了再包（load 後 300ms，在 v79finish 外面）
  const install = () => {
    if (E.draw._e87) return;
    const d0 = Layers.below('Explore.draw', 'v87entry', E);
    Layers.add('Explore.draw', 'v87entry', function (g) {
      const C = Entry87.cur, r = E.run;
      if (!C || !g || !r || r !== C.r) return d0.apply(this, arguments);
      C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0;
      const B = C.B = Entry87.geo(C);
      let S;
      try { S = C.te >= C.T.dur ? { show: true } : C.te >= 0 && C.T.move ? (C.T.move(C, C.te, B) || { show: true }) : { show: false }; }
      catch (er) { S = { show: true }; }
      C.S = S;
      const swap = !!(C.fake && !C.shown && r.battle === C.b);
      const rb = r.battle, re = r.encounter, da0 = E.drawAdds, es0 = E.enemySprite;
      const L57 = C.boss && typeof BOSS57 !== 'undefined' ? BOSS57._c[C.id] : null, ns0 = L57 ? L57.noShadow : undefined;
      const fxs = typeof BOSS57 !== 'undefined' && BOSS57.fx ? BOSS57.fx : null, fx0 = fxs && fxs[C.id];
      const own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
      const tag = new Map();
      if (swap) { r.battle = null; r.encounter = C.fake; }
      if (L57 && !C.shown) L57.noShadow = true;
      if (!C.boss && !C.hitDone) E.drawAdds = function () { };   // 同夥等現身那一下才出來
      Entry87.es0 = es0;
      E.enemySprite = function (id, size) { const c = es0.apply(this, arguments); if (c) tag.set(c, { id, size }); return c; };
      if (fx0 && !C.shown) fxs[C.id] = function (g2) {
        const S2 = C.S || {};
        if (!S2.show) return;
        g2.save();
        try { if (S2.clip) { g2.beginPath(); S2.clip(g2, C.B); g2.clip(); } g2.globalAlpha *= S2.a == null ? 1 : S2.a; g2.translate(S2.dx || 0, S2.dy || 0); return fx0.apply(this, arguments); }
        finally { g2.restore(); }
      };
      g.drawImage = function (img) {
        if (!Entry87.raw && arguments.length >= 9) {
          const tg = tag.get(img);
          if (tg && tg.id === C.id && Math.abs((tg.size || 0) - C.size) < 0.6) return Entry87.paint(g, di0, arguments, C, tg);
        }
        return di0.apply(this, arguments);
      };
      let out;
      try { out = d0.apply(this, arguments); }
      finally {
        if (swap) { r.battle = rb; r.encounter = re; }
        if (L57) L57.noShadow = ns0;
        E.drawAdds = da0; E.enemySprite = es0;
        if (fx0) fxs[C.id] = fx0;
        if (own) g.drawImage = di0; else delete g.drawImage;
      }
      try { Entry87.over(g, C); } catch (er) { Dbg.err(er); }
      return out;
    }, E);
    Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
    E.draw._e87 = true;
    // 頭目前面的特效、粒子（在招式特效那一層，跟著畫面一起震）
    const f0 = Layers.below('Explore.drawFx', 'v87entry', E);
    Layers.add('Explore.drawFx', 'v87entry', function (g) {
      const out = f0 ? f0.apply(this, arguments) : undefined;
      const C = Entry87.cur, r = E.run;
      if (g && r && (C ? r === C.r : Entry87.parts.length)) {
        Entry87.raw = true;
        try { Hard201.run(g, () => { if (C && C.T.front && C.te > -0.6) { try { C.T.front(g, C, C.te, C.B || Entry87.geo(C)); } catch (er) { Dbg.err(er); } } Entry87.drawParts(g, false); }); }
        finally { Entry87.raw = false; }
      }
      return out;
    }, E);
    // 粒子往前走、頭目的腳本產生粒子
    const u0 = Layers.below('Explore.update', 'v87entry', E);
    Layers.add('Explore.update', 'v87entry', function (dt) {
      const out = u0.apply(this, arguments);
      try {
        const C = Entry87.cur, r = E.run, d = Math.min(0.05, dt || 0) * (C ? C.rate : Entry87.rate());
        if (!r) Entry87.parts.length = 0;
        else {
          if (C && r === C.r && C.T.tick) { C.e = (Entry87.now() - C.t0) / 1000 * C.rate; C.te = C.e - C.e0; if (C.te > -0.6) C.T.tick(C, C.te, d, C.B || Entry87.geo(C)); }
          Entry87.stepParts(d);
        }
      } catch (er) { Dbg.err(er); }
      return out;
    }, E);
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(install, 300));
})();

;
// ===== [v89bg.js] 那十層的背景（`FLOOR_ART`），用 `window.BG43` 的畫法 =====
// ============================================================
//  v89：三周目深層新樓層的十張背景（2026-12-13）
//  ・用 v43 同一套像素山水畫法（window.BG43：Bayer 抖動漸層、抖動光暈、山、水、岩石、靈晶……）
//  ・熔脈晶廊：熔岩在紅晶裡流的岩廊，牆縫長著發光的石耳
//  ・忘川河灘：照不到太陽的地下河，河面開滿白蓮
//  ・冰鏡狐湖：雪夜裡結冰的湖，湖邊的雪梨樹結著霜
//  ・百工蜂巢：銅色的蜂巢牆、齒輪，前面一片偃師種的花
//  ・劍竹幽谷：崖壁中間的竹林，竹根邊插著斷劍
//  ・銀漢淺灘：天河的淺灘，水裡映著星星和銀魚
//  ・烽火糧倉：黃昏的古戰場糧倉，地窖口排著封好的酒罈
//  ・瓊花苑：雲上宮闕的後苑，開滿碗大的瓊花，玉鶴在苑裡
//  ・沉鐵海溝：連光都沉下去的海溝，巨大的鐵錨卡在溝底
//  ・素影林：沒有影子的白樹林，林中石桌擺著兩只茶杯
// ============================================================
(function () {
  const P = typeof window !== 'undefined' ? window.BG43 : null;
  if (!P || typeof FLOOR_ART === 'undefined') return;
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (g, cx, cy, r, c) => { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const line = (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); };
  // 固定種子的亂數：同一座山畫兩次（本體和倒影）要長得一樣
  const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const alpha = (g, a, fn) => { g.save(); try { g.globalAlpha = a; fn(); } finally { g.restore(); } };
  // 崖壁／洞壁：從畫面邊緣往裡長的一大塊岩石，內側有受光的邊
  const wall = (g, R, side, x0, x1, top, bot, c, lit) => {
    const dir = side === 'L' ? 1 : -1;
    for (let y = top; y < bot; y++) {
      const t = (y - top) / Math.max(1, bot - top);
      const edge = Math.round(x0 + (x1 - x0) * Math.pow(t, 0.7) + Math.sin(y * 0.21) * 3 + Math.cos(y * 0.07) * 4);
      if (side === 'L') { px(g, 0, y, edge, 1, c); px(g, edge - 2, y, 2, 1, lit); }
      else { px(g, edge, y, 320 - edge, 1, c); px(g, edge, y, 2, 1, lit); }
    }
    for (let i = 0; i < 26; i++) {
      const y = top + R() * (bot - top), t = (y - top) / Math.max(1, bot - top), e = x0 + (x1 - x0) * Math.pow(t, 0.7);
      const x = side === 'L' ? R() * (e - 6) : e + 6 + R() * (320 - e - 6);
      px(g, x, y, 3 + R() * 8, 1, P.shade(c, -0.3));
    }
    return dir;
  };
  const stal = (g, R, y, n, c, lit, maxLen) => {
    px(g, 0, 0, 320, y, c);
    for (let i = 0; i < n; i++) {
      const x = R() * 320, len = 4 + R() * maxLen, w = 2 + R() * 5;
      for (let k = 0; k < len; k++) { const ww = Math.max(1, Math.round(w * (1 - k / len))); px(g, x - ww / 2, y + k, ww, 1, c); }
      px(g, x - 1, y + 1, 1, Math.max(1, len * 0.5), lit);
    }
  };

  // 銅蜂：分成兩節的銅身子、黑銅箍、發青光的眼睛、薄薄兩對翅膀；d 1 朝右、-1 朝左，fly 飛著（沒有影子和腳）
  const hiveBee = (g, x, y, d, fly) => {
    x = Math.round(x); y = Math.round(y); const q = (c, a, b, w, h) => px(g, d > 0 ? x + a : x - a - w + 1, y + b, w, h, c);
    if (!fly) q('rgba(20,8,4,0.5)', -3, 3, 8, 1);
    q('#c8eef0', -2, -3, 3, 2); q('#ffffff', -2, -3, 1, 1); q('#88b8c0', 0, -2, 3, 2); q('#7c4c14', -4, 0, 5, 3); q('#e0a840', -4, 0, 5, 2); q('#fff0b0', -4, 0, 2, 1); q('#3c2410', -3, 0, 1, 3); q('#3c2410', -1, 0, 1, 3);
    q('#b87c2c', 1, 0, 3, 3); q('#ffdc88', 1, 0, 2, 1); q('#50f0ff', 3, 1, 1, 1); q('#5c3814', 4, -1, 1, 1); q('#5c3814', -5, 1, 1, 1); if (!fly) { q('#5c3814', -2, 3, 1, 1); q('#5c3814', 1, 3, 1, 1); }
  };
  // 蜂巢底下的花圃：雷紋銅檻圍起來的兩塊花床，葉子一叢一叢，高的花在兩頭；中間讓出走道，aisle(y) 是走道在這個高度的半寬
  const HIVE_FL = [['#8c2c54', '#d8608c', '#ffb0c8'], ['#a86a14', '#f0b434', '#ffeca0'], ['#54409c', '#9478dc', '#d8c8ff'], ['#a8a090', '#e8e4d8', '#ffffff'], ['#a03c18', '#e8782c', '#ffc080']];
  const hiveBeds = (g, aisle, warm) => {
    const H = P.hash, LEAF = ['#10241a', '#1e4028', '#366434', '#64944a', '#a4c070'], STEM = ['#366434', '#64944a'], gap = (x) => Math.max(0, 1 - Math.abs(x - 160) / 46), out = (x, y) => Math.abs(x - 160) > aisle(y) + 5;
    const bloom = (x, y, k, s) => { const [a, b, c] = HIVE_FL[k]; x = Math.round(x); y = Math.round(y); if (s > 1) { px(g, x - 1, y - 2, 3, 5, b); px(g, x - 2, y - 1, 5, 3, b); px(g, x + 1, y + 1, 1, 1, a); px(g, x - 1, y + 2, 3, 1, a); px(g, x - 2, y - 1, 1, 2, c); px(g, x - 1, y - 2, 2, 1, c); px(g, x, y, 1, 1, k === 1 ? '#a04c10' : '#ffe080'); } else { px(g, x - 1, y, 3, 1, b); px(g, x, y - 1, 1, 3, b); px(g, x, y - 1, 1, 1, c); px(g, x, y, 1, 1, '#ffe080'); } };
    P.foliage(g, Array.from({ length: 34 }, (_, i) => { const x = -4 + i * 10, k = 1 - gap(x); return [x, 143 - k * 5, 9, 5 + k * 6]; }).filter(([x]) => out(x, 134)), LEAF, 7);
    for (let i = 0; i < 62; i++) {   // 後面一排高的：一串一串的、單朵的
      const x = 2 + i * 5.2 + (H(i, 1, 41) - 0.5) * 5, e = gap(x); if (e > 0.42) continue; const h = (13 + H(i, 2, 41) * 19) * (1 - e) * (Math.abs(x - 160) > 110 ? 1.1 : 0.86), k = Math.floor(H(i, 3, 41) * 5), y = 142 - h;
      for (let j = 0; j < h; j++) { px(g, x + Math.sin(j * 0.16 + i) * 1.2, 142 - j, 1, 1, STEM[j % 5 < 2 ? 1 : 0]); if (j % 7 === 4 && j < h * 0.7) px(g, x + (j % 2 ? 1 : -2), 142 - j, 2, 1, STEM[1]); }
      const tx = x + Math.sin(h * 0.16 + i) * 1.2; if (i % 3) { bloom(tx, y, k, 2); continue; }
      for (let j = 0; j < h * 0.55; j += 2) { const w = 1 + Math.floor(j / 5); px(g, tx - w, y + j, w * 2, 2, HIVE_FL[k][1]); px(g, tx - w, y + j, 1, 1, HIVE_FL[k][2]); px(g, tx + w - 1, y + j + 1, 1, 1, HIVE_FL[k][0]); }
    }
    // 花床朝走道的那一面、前面的雷紋銅檻、走道口的兩根短柱
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 9, x = Math.round(160 + s * (28 - t * 7)) - (s > 0 ? 0 : 1), y0 = Math.round(146 - t * 12); for (let y = y0; y < Math.round(157 - t * 20); y++) px(g, x, y, 1, 1, y === y0 ? P.BRZ[4] : P.pick(P.BRZ, (s < 0 ? 0.2 : 0.42) + (H(x, y, 3) - 0.5) * 0.16, x, y)); }
    for (const [a, b] of [[0, 132], [188, 320]]) { P.bronzeBand(g, a, b, 146, { seed: 14, warm }); px(g, a, 157, b - a, 1, '#0c0806'); }
    P.foliage(g, Array.from({ length: 40 }, (_, i) => [-4 + i * 8.4, 145, 7, 4]).filter(([x]) => out(x, 150)), LEAF, 13);
    for (let i = 0; i < 74; i++) { const x = H(i, 1, 43) * 320, y = 140 + H(i, 2, 43) * 6; if (out(x, 150)) bloom(x, y, Math.floor(H(i, 3, 43) * 5), i % 4 === 0 ? 2 : 1); }
    for (const x of [128, 187]) P.mechPost(g, x, 136, 159, 5, { seed: x, ring: 40, base: 4, warm });
  };
  // 白樹林裡的石桌：桌面是一整塊磨平的石頭，邊上刻一圈回紋，桌腳是收腰的蓮座；兩張石鼓凳，鼓身上下各一圈鼓釘、中間開海棠窗。桌上一把青瓷茶壺，兩只茶杯一滿一空
  //   (tx, ty) 桌面中間；石頭的亮面朝左上，東西底下都不畫影子
  const jadeTea = (g, tx, ty) => {
    const N = P.vnoise, ST = ['#666d8c', '#7e85a4', '#979dba', '#b0b6ce', '#cbd0e2', '#eef0fa'], cl = (v) => P.clamp(v, 0, 0.99), put = (x, y, t) => px(g, x, y, 1, 1, P.pick(ST, cl(t), x, y));
    // 一圈一圈轉出來的石頭：R(j) 是第 j 排的半寬，deco(i, j, hw) 再加上刻紋的明暗
    const turn = (cx, y0, h, R, deco) => { for (let j = 0; j < h; j++) { const hw = R(j); for (let i = -Math.round(hw); i <= Math.round(hw); i++) { const u = i / (hw + 0.5); put(cx + i, y0 + j, 0.56 - Math.pow(Math.abs(u + 0.34), 1.5) * 0.42 + (u > 0.9 ? 0.1 : 0) + (N(i * 0.3 + cx, j * 0.4, 5) - 0.5) * 0.16 + deco(i, j, hw)); } } };
    // 石板：上面磨得亮，靠邊刻一道線；側面 th 格厚，刻回紋
    const slab = (cx, cy, rx, ry, th, band, lift = 0) => { for (let y = Math.floor(cy - ry); y <= cy + ry + th; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const q = (x - cx) / rx, e = ry * Math.sqrt(Math.max(0, 1 - q * q)), v = (y - cy) / ry, d = Math.hypot(q, v);
      if (Math.abs(y - cy) <= e) put(x, y, 0.7 + lift - q * 0.12 - v * 0.06 + (N(x * 0.07, y * 0.4, 6) - 0.5) * 0.26 + (d > 0.76 && d < 0.88 ? -0.24 : 0) + (Math.abs(q * 0.9 + v * 0.5 + 0.2) < 0.08 ? 0.16 : 0));
      else if (y > cy && y <= cy + e + th) { const j = Math.floor(y - cy - e), k = ((x - cx + 60) % 6 + 6) % 6; put(x, y, (j < 1 ? 0.96 : 0.46) - q * 0.24 - (j >= th - 1 ? 0.2 : 0) + (band && j > 0 && j < th - 1 ? ((j === 1 ? k < 5 : j === 2 ? k === 0 || k === 2 || k === 4 : k !== 1 && k < 5) ? 0.2 : -0.22) : 0)); }
    } };
    const stool = (cx) => { turn(cx, ty + 7, 14, (j) => 7 + 1.9 * Math.sin((j + 0.5) / 14 * Math.PI), (i, j) => { if (j === 4 || j === 12) return ((i + 40) % 3) === 0 ? 0.36 : -0.16; if (j === 3 || j === 13) return -0.24; const a = Math.abs(i), b = Math.abs(j - 8); return a + b < 2.6 ? (j < 8 ? -0.36 : -0.2) : a + b < 3.8 && a < 3.4 ? 0.2 : 0; }); slab(cx, ty + 6, 8, 2.8, 1, false, 0.16); };
    // 桌腳：上面一圈仰著的蓮瓣、中間收腰、底下一圈覆著的蓮瓣、最底一塊方方的座
    turn(tx, ty + 5, 16, (j) => [12, 12, 11, 10, 8, 7, 7, 7, 8, 9, 11, 12, 13, 13, 14, 14][j], (i, j) => { if (j < 4) { const k = ((i + 42) % 6) / 6; return j === 0 ? -0.3 : Math.abs(k - 0.5) > 0.4 ? -0.24 : 0.12 - j * 0.02; } if (j < 8) return j === 5 ? 0.24 : j === 4 || j === 7 ? -0.2 : 0; if (j < 13) { const k = ((i + 45) % 6) / 6; return Math.abs(k - 0.5) > 0.38 ? -0.26 : 0.1 + (j === 8 ? 0.16 : 0); } return j === 13 ? 0.34 : j === 15 ? -0.24 : 0; });
    slab(tx, ty, 29, 5, 5, true); stool(tx - 42); stool(tx + 42);
    // 茶壺：青瓷，釉面反著光；(tx - 20, ty - 15) 左上角
    P.rows(g, tx - 21, ty - 16, ['...........hb.............', '...........bc.............', '.........hhbbcc...........', '..bbc...ddddddddd......hb.', '.bccdc.hhbbbbbbccc....hbd.', 'bc...dhhwwbbbbbbccd...bc..', 'bc...dhwwbbbbbbbccd..hbd..', 'bc....hhwbbbbbbbbcdhhbc...', '.bc..cbbbbbbbbbbbccbbcd...', '..bccdbbbbbbbbbbcccccd....', '...dd.cbbbbbbbbccccdd.....', '.......cbbbbbbcccde.......', '........ddccccddde........', '.........eeeeeee..........'], { h: '#c4dcd2', w: '#ffffff', b: '#96b6ac', c: '#73958f', d: '#557672', e: '#455f62' });
    // 茶杯：一只滿的還冒著熱氣，一只是空的
    for (const [x, full] of [[tx + 6, true], [tx + 16, false]]) P.rows(g, x, ty - 6, ['.wwwwwww.', full ? 'wttTTttts' : 'wooooooqs', 'wwwwwwwss', '.wwwwwss.', '.wbwbwbs.', '..wwsss..', '..qqqqq..'], { w: '#ffffff', s: '#b4bad2', q: '#8f97b4', o: '#a4abc6', t: '#c49c4c', T: '#ecca7c', b: '#8fa8d4' });
    alpha(g, 0.75, () => { for (const [a, b, l] of [[9, -9, 2], [10, -11, 2], [9, -13, 2], [8, -15, 1], [12, -10, 2], [13, -12, 2], [12, -14, 1]]) px(g, tx + a, ty + b, 1, l, '#ffffff'); });
  };

  Object.assign(FLOOR_ART, {
    // ---------- 熔脈晶廊 ----------
    q6b(g, R) {
      P.ditherGrad(g, 0, 142, ['#12040a', '#2c0a0e', '#581810', '#a03c18']);
      P.ditherGlow(g, 160, 108, 84, '#ff7a2a', 0.42);
      const pal = ['#0c0306', '#1e080a', '#380f0e', '#581a12', '#8c2f18', '#e0702c'];
      // 岩廊往裡縮：三層洞壁，越裡面越亮
      P.cavern(g, { pal: pal.map(c => P.mix(c, '#c85020', 0.42)), seed: 61, top: 46, side: 112, stal: 30, floor: 142, cw: 13, ch: 16, rim: 0.3 });
      P.mistBand(g, 96, 140, '#ff9040', 0.36, 'bell'); P.ditherGlow(g, 160, 112, 30, '#ffb050', 0.42);
      P.far(g);   // 熔岩簾（art-08 的 FAR.q6b）掛在這兩層洞壁中間
      P.cavern(g, { pal: pal.map(c => P.mix(c, '#a03818', 0.2)), seed: 62, top: 26, side: 76, stal: 38, floor: 142, cw: 14, ch: 20, rim: 0.34 });
      P.cavern(g, { pal, seed: 63, top: 13, side: 38, stal: 34, floor: 142, cw: 14, ch: 22 });
      // 牆裡長出來的大紅晶，晶裡有岩漿慢慢流
      const big = [[22, 140, 80, 16, 3], [50, 142, 56, 12, -4], [76, 141, 42, 10, 4], [108, 138, 28, 7, 3], [212, 138, 30, 7, -3], [246, 141, 46, 10, -4], [270, 142, 60, 12, 4], [298, 140, 84, 16, -4]];
      for (const [x, y, h, w, t] of big) {
        P.crystal(g, x, y, h, w, '#c8302a', t); P.crystal(g, x - w * 0.7, y + 1, h * 0.46, w * 0.6, '#a82824', -h * 0.12); P.crystal(g, x + w * 0.75, y + 1, h * 0.38, w * 0.6, '#e04a30', h * 0.12);
        for (let k = 3; k < h * 0.72; k++) { const ox = Math.round(Math.sin((k + x) * 0.3) * w * 0.16 + t * k / h); px(g, x + ox, y - k, 1, 1, k % 6 < 2 ? '#ffe070' : '#ff8a30'); }
        P.rock(g, x, y + 4, w * 2.6, 9, '#3a1410');
      }
      // 岩縫裡發光的石耳
      const ear = (x, y, s) => { P.ditherGlow(g, x, y, 8 + s * 2, '#ff7030', 0.4); for (let i = 0; i < 2; i++) { const w = s + 3 - i * 2, yy = y - i * 4; ell(g, x + i, yy, w, Math.max(1, s - i), '#8c2416'); ell(g, x + i, yy - 1, w - 1, Math.max(1, s - 1 - i), '#d84a24'); px(g, x + i - w + 1, yy + 1, w * 2 - 2, 1, '#ffc070'); } };
      for (const [x, y, s] of [[40, 78, 3], [64, 86, 2], [258, 80, 3], [282, 74, 2]]) ear(x, y, s);
      // 地面：燒裂成一塊一塊的岩地，縫裡還有火（跟熔岩裂隙、丹爐那兩層同一種地）；晶叢腳邊映著一片紅
      P.lavaShore(g, 142, 47);
      for (const [x, y, r] of [[22, 146, 26], [58, 146, 20], [264, 146, 24], [300, 146, 26], [160, 146, 40]]) P.ditherGlow(g, x, y, r, '#ff5a28', 0.24);
      for (const [x, y, h, w, t] of [[36, 151, 9, 4, -2], [88, 149, 7, 3, 1], [232, 150, 8, 4, 2], [284, 152, 10, 4, -2], [130, 147, 5, 3, 1], [196, 147, 5, 3, -1]]) { P.crystal(g, x, y, h, w, '#c8302a', t); P.crystal(g, x + w, y + 1, h * 0.5, w * 0.6, '#e04a30', t); }
      P.crystalCluster(g, 14, 176, 20, '#e0402a'); P.crystalCluster(g, 304, 176, 22, '#e0402a');
      return { L: [{ x: 160, y: 112, c: '#ffb050', r: 24 }, { x: 22, y: 96, c: '#ff6a30', r: 16 }, { x: 298, y: 96, c: '#ff6a30', r: 16 }, { x: 40, y: 78, c: '#ff8040', r: 8 }, { x: 258, y: 80, c: '#ff8040', r: 8 }], fx: ['embers', 'sparkles'] };
    },

    // ---------- 忘川河灘 ----------
    // 地底下的大河，河面又寬又慢；岸邊、淺灘上開滿白蓮，遠處的霧裡透著青光
    g7b(g, R) {
      const H = P.hash, N = P.vnoise, rock = ['#050b0e', '#0a161a', '#12242a', '#1e383d', '#305653', '#4f7f78'], far = '#2c6462';
      P.ditherGrad(g, 0, 114, ['#04090c', '#081519', '#10282c', '#1c4444', '#2f6862']); P.ditherGlow(g, 210, 96, 92, '#58c8b0', 0.42); P.ditherGlow(g, 74, 100, 46, '#6cc8b8', 0.2);
      // 遠處一根一根上下連著的石柱，越遠越淡
      const pillar = (cx, w, top, bot, k, seed) => P.stonePillar(g, cx, w, top, bot, rock, { seed, far: [far, k] });
      for (const [cx, w, k, s] of [[92, 5, 0.66, 3], [264, 6, 0.62, 4], [112, 3, 0.76, 5], [246, 3, 0.78, 6]]) pillar(cx, w, 6, 113, k, s);
      P.mistBand(g, 78, 114, '#7cc4b4', 0.3, 'bell');
      for (const [cx, w, k, s] of [[58, 8, 0.34, 7], [292, 9, 0.3, 8]]) pillar(cx, w, 0, 114, k, s);
      P.crag(g, { x0: 0, x1: 320, y0: 98, y1: 114, seed: 12, cw: 9, ch: 8, rim: 0.4, pal: rock.map((c) => P.mix(c, far, 0.34)), inside: (x, y) => y > 111 - N(x * 0.06, 2, 5) * 11 * Math.min(1, Math.max(0, Math.abs(x - 171) - 48) / 30) });
      P.cavern(g, { pal: rock, seed: 27, top: 15, side: 30, stal: 40, floor: 116, cw: 13, ch: 20 });
      // 河面：遠處映著青光，近處深
      P.lake(g, R, 112, 160, '#3a7a72', '#0c2a2e', { mid: '#1c4c4c', lit: { x: 210, c: '#c8f0e0', w: 8 }, seed: 8 }); P.flip(g, 112, 36, { a: 0.6, amp: 1.6, tint: '#1a4848', ta: 0.42, seed: 3 });
      // 白蓮：遠近三種大小，花瓣一層一層，最裡面一點蓮心
      const PAL = { a: '#ffffff', b: '#dcf0e8', c: '#a4ccc4', d: '#5f918c', y: '#f2d470', z: '#c89a3c' };
      const FL = [['...a...', 'a.aba.a', 'cbabbac', '.dcbcd.'], ['.....a.....', '.a..aba..a.', '.ba.aba.ab.', '.cbabbbabc.', 'a.cbbybbc.a', 'cbacbybcabc', '..dcbbbcd..'], ['.......a.......', '......aba......', '..a...aba...a..', '..ba.aabaa.ab..', '..cbaabbbaabc..', 'a..cbabybabc..a', 'abaccbyzybccaba', '.cbbacbybcabbc.', '..dcbbbcbbbcd..', '....ddcccdd....']];
      const bloom = (x, y, n) => { const m = FL[n], w = m[0].length; P.ditherGlow(g, x, y - (m.length >> 1), 6 + n * 5, '#d8fff0', 0.2 + n * 0.05); m.forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) px(g, x - (w >> 1) + i, y - m.length + j, 1, 1, PAL[ch]); })); };
      const bud = (x, y, s) => ['.a.', 'aba', 'abc', 'bbc', '.d.'].slice(0, 3 + s).forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) px(g, x - 1 + i, y - 5 + j, 1, 1, PAL[ch]); }));
      const LF = ['#0e2824', '#184038', '#26604e', '#3d8468', '#68ac88'];
      // 浮在水上的荷葉：缺一角、有葉脈，邊上一圈水光
      const pad = (x, y, rx, ry, s) => { const a0 = H(s, 1, 3) * 6.28; for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const u = i / (rx + 0.4), v = j / (ry + 0.3), r = Math.hypot(u, v), a = Math.atan2(v, u), da = Math.abs(((a - a0 + 9.42) % 6.28) - 3.14); if (r > 1 || (da < 0.3 && r > 0.2)) continue; let t = 0.62 - u * 0.2 - v * 0.3 + (N((x + i) * 0.4, (y + j) * 0.6, s) - 0.5) * 0.4; if (Math.abs(((a - a0) * 1.6) % 1) < 0.14 && r > 0.2) t += 0.2; if (r > 0.84) t = v < 0 ? 0.92 : 0.12; px(g, x + i, y + j, 1, 1, P.pick(LF, t, x + i, y + j)); } alpha(g, 0.5, () => px(g, x - rx + 1, y + ry + 1, rx * 2 - 1, 1, '#0a1e20')); };
      // 伸出水面的荷葉和花梗
      const stalk = (x, y, h, lean, n, s) => { for (let k = 0; k < h; k++) { const X = x + Math.round(lean * Math.pow(k / h, 1.6)); px(g, X, y - k, 1, 1, LF[k % 5 ? 2 : 1]); if (n > 2) px(g, X + 1, y - k, 1, 1, LF[1]); } const X = x + lean; if (n === 4) { const w = 7 + Math.round(H(s, 2, 9) * 4); for (let i = -w; i <= w; i++) { const u = i / w, d = Math.round(Math.pow(Math.abs(u), 2.2) * 3 - Math.sin((u + 1) * 5) * 0.8), th = Math.round(3.4 * Math.sqrt(1 - u * u)) + 1; for (let j = 0; j < th; j++) px(g, X + i, y - h - 2 + d + j, 1, 1, P.pick(LF, 0.86 - j * 0.22 - u * 0.2 + (i % 4 === 0 ? 0.12 : 0), X + i, y - h + j)); } } else if (n === 3) bud(X, y - h + 1, 2); else bloom(X, y - h + 3, n); };
      // 水裡一道一道的淺灘
      const spit = (x0, x1, y, h, s) => { for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), e = Math.sin(u * Math.PI) * h * (0.6 + N(x * 0.12, 1, s) * 0.8); for (let j = 0; j < e; j++) px(g, x, y - Math.round(e * 0.5) + j, 1, 1, P.pick(['#0e191a', '#192627', '#283836', '#3d4f4a', '#5b7069'], 0.62 - j / e * 0.5 + (N(x * 0.4, j, s) - 0.5) * 0.6, x, y + j)); if (e > 1 && H(x, y, s) > 0.2) px(g, x, y - Math.round(e * 0.5) + Math.ceil(e), 1, 1, '#7cc0b0'); } };
      spit(14, 84, 128, 4, 3); spit(196, 268, 134, 5, 4); spit(262, 320, 122, 3, 5);
      for (const [x, y, rx, ry] of [[22, 133, 7, 2], [92, 124, 5, 1], [104, 137, 8, 2], [140, 146, 9, 3], [150, 121, 5, 1], [178, 134, 7, 2], [189, 125, 5, 1], [206, 143, 9, 2], [262, 141, 8, 2], [300, 131, 7, 2], [276, 127, 5, 1], [240, 121, 4, 1], [168, 148, 8, 2], [72, 141, 8, 2], [44, 121, 4, 1], [312, 140, 7, 2]]) pad(x, y, rx, ry, x);
      for (const [x, y, n] of [[60, 124, 0], [152, 120, 0], [192, 124, 0], [278, 125, 0], [94, 123, 0], [30, 127, 0], [310, 121, 0], [236, 119, 0], [40, 131, 1], [80, 133, 0], [106, 136, 1], [180, 133, 1], [216, 133, 1], [248, 134, 0], [264, 140, 1], [302, 130, 1], [142, 145, 2], [208, 142, 2], [74, 140, 1]]) bloom(x, y, n);
      for (const [x, y] of [[160, 134], [230, 141], [124, 128], [286, 137]]) { px(g, x, y - 3, 1, 4, LF[2]); bud(x, y - 1, 2); }
      // 兩盞漂在水上的河燈，火光落在水面
      for (const [x, y] of [[112, 130], [248, 126]]) { P.ditherGlow(g, x, y - 2, 11, '#ffd890', 0.5); px(g, x - 4, y, 9, 1, '#8a6a4c'); px(g, x - 3, y + 1, 7, 1, '#4c3a30'); for (const [i, h] of [[-3, 2], [-2, 4], [2, 4], [3, 2]]) px(g, x + i, y - h, 1, h, i < 0 ? '#ffe8c0' : '#d8a878'); px(g, x - 1, y - 4, 3, 4, '#ffd070'); px(g, x, y - 5, 1, 4, '#fff6d8'); for (let k = 2; k < 9; k += 2) px(g, x - 2 + (k % 3), y + k, 5 - (k >> 2), 1, k < 5 ? '#d8b880' : '#7c8a70'); }
      // 近岸：濕沙、卵石，水邊一道一道的水線
      const shore = (x) => 151 + Math.sin(x * 0.021 + 0.7) * 3 + (N(x * 0.05, 4, 6) - 0.5) * 5; P.pebbleShore(g, shore);
      // 岸邊一叢一叢的白蓮：中間留給人站
      for (const [x, y, h, l, n] of [[6, 154, 21, 1, 4], [20, 152, 14, -2, 1], [30, 153, 9, 2, 3], [2, 158, 11, 2, 1], [158, 151, 10, 1, 1], [170, 152, 15, 3, 4], [182, 152, 8, -1, 3], [150, 152, 7, -2, 0], [290, 156, 15, -3, 4], [300, 157, 24, 2, 2], [312, 158, 13, 3, 4], [281, 154, 8, -2, 1], [317, 164, 20, -1, 1], [307, 166, 9, 2, 2]]) stalk(x, y, h, l, n, x);
      P.haze(g, 100, 128, '#9cd8c8', 0.34, { seed: 6 }); P.haze(g, 138, 160, '#7cb8ac', 0.16, { seed: 8 });
      return { L: [{ x: 210, y: 92, c: '#70d8c0', r: 26 }, { x: 112, y: 128, c: '#ffe0a0', r: 9 }, { x: 248, y: 124, c: '#ffe0a0', r: 9 }, { x: 142, y: 140, c: '#e8fff4', r: 8 }, { x: 208, y: 137, c: '#e8fff4', r: 8 }, { x: 302, y: 132, c: '#e8fff4', r: 9 }], fx: ['wispsBlue', 'fog'] };
    },

    // ---------- 冰鏡狐湖 ----------
    // 結了冰的湖像一面鏡子，照著對岸的雪山和雪松；湖邊的雪梨樹掛著裹了霜的梨子，狐狸在冰上、樹下過冬
    f6b(g, R) {
      const SN = ['#5f79a8', '#7f9ac6', '#a3bbdd', '#c8d9ef', '#f0f6fe'], FOG = '#5f80b2', BARK = ['#141526', '#24253c', '#3a3a56', '#575876', '#8486a4'];
      const shore = (x) => 143 + Math.sin(x * 0.027 + 1.2) * 3 + (P.vnoise(x * 0.08, 3, 6) - 0.5) * 6;
      // 雪梨樹：枝上壓雪，枝頭吊著梨子，梨子上半邊一層白霜
      const pearTree = (x, y, limbs, seed) => {
        const hung = [], hang = (a, b, gap) => { if (hung.length < 19 && b < 122 && b > 40 && !hung.some(([p, q]) => Math.hypot(p - a, (q - b) * 0.8) < gap)) hung.push([a, b]); };
        const tips = P.deadwood(g, x, y, 112, BARK, { seed, w: 10, first: 0, roots: 5, lx: x < 160 ? 1 : -1, snow: SN, limbs, spread: 1.1, fork: 0.42 });
        for (const [pts] of limbs.slice(1)) for (let i = 1; i < pts.length; i++) for (const t of [0.35, 0.85]) hang(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t + 1, 11); for (const [a, b, d] of tips) if (d < 2) hang(a, b, 8);
        for (const [a, b] of hung) { const X = Math.round(a), Y0 = Math.round(b), Y = Y0 + 2 + Math.round(P.hash(X, 1, seed) * 3); px(g, X, Y0, 1, Y - Y0 + 1, '#2c2a40'); px(g, X, Y + 1, 2, 1, '#ffffff'); px(g, X - 1, Y + 2, 4, 1, '#f2f7ea'); px(g, X - 1, Y + 3, 4, 2, '#d5dcb4'); px(g, X - 1, Y + 3, 1, 1, '#ffffff'); px(g, X + 2, Y + 3, 1, 2, '#a5b594'); px(g, X, Y + 5, 2, 1, '#86988a'); }
      };
      P.ditherGrad(g, 0, 104, ['#081028', '#142248', '#243c6c', '#3e5f92', '#5f82b4']); P.stars(g, R, 70, 78, '#d8e4ff', '#fff4d8'); P.moon(g, 236, 30, 10, '#f4f6ff', '#c8d8ff', '#1c3460');
      P.peaks(g, seeded(89), 98, 48, '#3c5a88', { lit: '#7c9cc8', dark: '#22365e', snow: '#e8f2fc', mist: '#a8cce8', mistH: 16, mistA: 0.4, count: 5 });
      // 對岸：遠的一排雪松淡在霧裡，近的兩叢黑一點，中間空著
      for (let i = 0; i < 40; i++) P.snowPine(g, Math.round(i * 8.2 + P.hash(i, 1, 4) * 5), 104, 11 + P.hash(i, 2, 4) * 9, { seed: i + 3, dim: [FOG, 0.56], load: 0.5 });
      P.haze(g, 88, 106, '#a4c2e8', 0.36, { seed: 6 });
      for (const [x, h] of [[-2, 34], [9, 26], [20, 38], [33, 28], [44, 33], [56, 23], [66, 28], [77, 19], [87, 22], [97, 15], [216, 15], [226, 22], [236, 18], [246, 27], [257, 22], [267, 33], [279, 25], [290, 36], [302, 29], [312, 38], [322, 30]]) P.snowPine(g, x, 105, h, { seed: x + 9, dim: [FOG, 0.2], load: 0.62 });
      for (let x = 0; x < 320; x++) { const n = (v) => P.vnoise(v * 0.06, 2, 8) * 4.4 + P.vnoise(v * 0.2, 5, 8) * 1.8, t = Math.round(104.6 - n(x)), sl = n(x) - n(x - 3); for (let y = t; y < 106; y++) px(g, x, y, 1, 1, P.pick(SN, y === t ? 0.95 : 0.66 + sl * 0.2 - (y - t) * 0.07, x, y)); if (P.hash(x >> 1, 1, 7) > 0.24) px(g, x, 106, 1, 1, '#4a6aa2'); }
      P.iceMirror(g, 106, shore, { stretch: 1.36, frost: 0.34, seed: 7 }); P.iceCracks(g, 106, shore);
      // 月光落在冰上
      for (let y = 107; y < 141; y++) { const d = (y - 107) / 34; for (let i = 0; i < 3; i++) { const w = 1 + P.hash(i, y, 31) * (3 + d * 5), x = 236 + (P.hash(i, y, 32) + P.hash(i, y, 33) - 1) * (4 + d * 7); alpha(g, 0.4 + 0.4 * P.hash(i, y, 34), () => px(g, x - w / 2, y, w, 1, '#fffef0')); } }
      // 冰上的狐狸：遠的一隻走過去、一隻坐著，近的這一隻低頭看自己的影子
      P.whiteFox(g, 'walk', 112, 117, { mirror: 0.4 }); P.whiteFox(g, 'sit', 182, 115, { mirror: 0.4, flip: true }); P.whiteFox(g, 'look', 194, 134, { mirror: 0.5 });
      // 我們站的這一岸
      P.snowfield(g, 134, 180, ['#7088b8', '#8ca5cf', '#a9c0e1', '#c4d6ee', '#e2ecfa'], { seed: 5, inside: (x, y) => y >= shore(x), hz: 30 });
      for (let x = 0; x < 320; x++) { const y = Math.ceil(shore(x)); px(g, x, y, 1, 1, '#f4f9ff'); if (P.hash(x, 2, 5) > 0.3) px(g, x, y + 1, 1, 1, '#dce8f8'); if (P.hash(x, 1, 5) > 0.5) px(g, x, y - 1, 1, 1, '#8fabd4'); }
      for (const [x, y, w, h, s] of [[6, 151, 22, 11, 4], [214, 146, 15, 7, 2], [226, 148, 9, 5, 7], [262, 149, 18, 9, 5], [316, 160, 26, 14, 6], [84, 145, 14, 7, 9]]) P.snowRock(g, x, y, w, h, s);
      for (const [x, y, n] of [[68, 146, 4], [100, 145, 3], [206, 146, 5], [240, 147, 3], [276, 149, 4]]) for (let i = 0; i < n; i++) { const h = 7 + P.hash(x, i, 3) * 8, a = (P.hash(x, i, 4) - 0.4) * 0.9, X = x + i * 2.3 - n; for (let k = 0; k <= h; k++) px(g, Math.round(X + a * k * k / h), Math.round(y - k), 1, 1, k > h - 3 ? '#9a8c88' : '#5a5876'); px(g, Math.round(X + a * h), Math.round(y - h) - 1, 1, 1, '#f0f6fe'); }   // 蘆葦，穗上一點雪
      pearTree(26, 150, [[[[26, 147], [23, 133], [29, 118], [25, 104]], 9, 6], [[[26, 113], [14, 101], [2, 95], [-8, 84]], 5, 2, 1], [[[26, 107], [18, 91], [7, 79], [1, 66]], 6, 2, 3], [[[26, 105], [34, 90], [30, 74], [38, 60]], 6, 2, 3], [[[29, 115], [44, 103], [58, 99], [70, 87]], 5, 2, 3], [[[45, 103], [56, 108], [66, 108]], 3, 1.6, 2]], 3);
      pearTree(296, 152, [[[[296, 148], [300, 133], [293, 118], [298, 103]], 9, 6], [[[296, 111], [310, 99], [324, 93]], 4, 2, 1], [[[297, 105], [306, 89], [302, 73], [310, 58]], 6, 2, 3], [[[297, 105], [286, 91], [290, 75], [280, 61]], 6, 2, 3], [[[294, 115], [278, 103], [264, 99], [252, 87]], 5, 2, 3], [[[278, 103], [266, 108], [256, 109]], 3, 1.6, 2]], 6);
      // 樹下蜷著睡的一隻，和牠走過來的腳印
      P.shadow(g, 290, 156, 26, 6, 0.55, '#4a62a0'); P.shadow(g, 283, 158, 9, 2, 0.6, '#2c3f74'); P.whiteFox(g, 'sleep', 274, 158);
      P.pawPrints(g, [[206, 178, 176, 160, 190, 146, 14], [312, 178, 250, 176, 268, 158, 16], [146, 150, 158, 168, 134, 180, 11]]);
      return { L: [{ x: 236, y: 30, c: '#e8f0ff', r: 22 }, { x: 236, y: 124, c: '#f0f6ff', r: 14 }, { x: 28, y: 90, c: '#e8f0ff', r: 12 }], fx: ['sparkles'] };
    },

    // ---------- 百工蜂巢 ----------
    // 跟上一層同一座機房的一角：鉚釘銅板牆、銅柱、暗處的大齒輪、靈導管、雷紋銅檻都是同一套（art-09 的 v235kit）；牆上結著一大片銅蜂巢，一格一格有厚度，有的裝滿蜜、有的封了銅蓋
    // 蜜從巢底滴下來，前面一排花圃還開著花，銅蜂在花和巢之間來回；花圃中間留一條走道，通到巢中央那扇六角門（art-08 的 FAR.y4b，中心 160, 82）
    //   會轉的齒輪要跟 art-08 的 GEARS.y4b 一模一樣（位置、大小、齒數、花樣）
    y4b(g, R) {
      const H = P.hash, N = P.vnoise, fat = true, warm = P.pool([[160, 66, 150, 0.8]]), cool = P.pool([[18, 74, 40, 0.5], [302, 74, 40, 0.5]]), dk = (x, y) => -0.24 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.06;
      P.bronzeWall(g, 0, 0, 320, 147, { seed: 61, bw: 44, bh: 26, verd: 0.4, tone: dk, warm, cool });
      for (const x of [58, 256]) P.mechPost(g, x, 0, 146, 6, { seed: x, ring: 52, tone: (a, b) => dk(a, b) + 0.06, warm });
      P.gear(g, 8, 24, 36, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1, fat });
      P.gear(g, 314, 18, 38, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35, fat });
      P.gearFront(g, 'y4bmid', (q) => {
        for (const x of [52, 268]) P.chain(q, x, 0, 146, '#6a5842');
        P.brassPipe(q, 0, 112, 70, 112, 6, { step: 30, off: 24, seed: 4, warm }); P.brassPipe(q, 246, 112, 320, 112, 6, { step: 30, off: 10, seed: 5, warm });
        P.lightPipe(q, 18, 0, 146, 9, { seed: 6 }); P.lightPipe(q, 302, 0, 146, 9, { seed: 7 });
      });
      // 蜂巢：整片的形狀照格子的中心算，所以邊邊都是一整格一整格的
      const RH = 8 * 1.732, has = (c, r) => { const x = (c + (r & 1) / 2) * 16, y = 4 + r * RH, dx = (x - 160) / 84, lobe = Math.sin(x * 0.075 + 0.9) * 13 + (N(x * 0.07, 3, 5) - 0.5) * 16; return r <= 8 && Math.abs(dx) < 1 && y < 30 + 84 * Math.pow(1 - dx * dx, 0.62) + lobe; }, kind = (c, r) => { const k = H(c, r, 11); return k < 0.36 ? 1 : k < 0.6 ? 2 : 0; };
      P.honeyComb(g, has, kind);
      for (let c = 4; c < 17; c++) for (let r = 8; r > 1; r--) { if (!has(c, r)) continue; if (has(c, r + 1) || has(c - 1 + (r & 1), r + 1) || kind(c, r) !== 1 || H(c, r, 21) < 0.2) break; P.honeyDrip(g, Math.round((c + (r & 1) / 2) * 16), Math.round(4 + r * RH + 6), 6 + Math.round(H(c, 2, 22) * 13)); break; }   // 從巢底滴下來的蜜
      for (let i = 0; i < 9; i++) { const c = 6 + Math.floor(H(i, 1, 31) * 9), r = 1 + Math.floor(H(i, 2, 31) * 6); if (has(c, r) && kind(c, r) === 1) P.ditherGlow(g, Math.round((c + (r & 1) / 2) * 16), Math.round(4 + r * RH), 15, '#ffc048', 0.26); }
      // 會轉的四個齒輪
      P.gear(g, 40, 70, 16, '#8c6632', { teeth: 12, spokes: 6, verdigris: true, rot: 0.1, fat }); P.gear(g, 66, 92, 10, '#b88e46', { teeth: 8, spokes: 4, core: '#4cf0ff', rot: 0.3, fat });
      P.gear(g, 282, 62, 18, '#8c6632', { teeth: 14, spokes: 6, verdigris: true, rot: 0.2, fat }); P.gear(g, 252, 90, 9, '#b88e46', { teeth: 8, spokes: 4, core: '#4cf0ff', rot: 0.1, fat });
      // 走道和地板：石板嵌銅軌，跟天樞機巢一樣
      const aisle = (y) => 28 * (y - 58) / 99, floor = { hz: 58, tw: 50, th: 0.15, seed: 31, rail: (r) => r < 2, inlay: (r, b) => (r === 1 && b === -2 ? 2 : 0), warm: P.pool([[160, 150, 96, 0.5]]), cool: P.pool([[160, 176, 150, 0.3]]) };
      P.sinkFloor(g, 134, { ...floor, inside: (x, y) => y >= 157 || Math.abs(x + 0.5 - 160) < aisle(y), tone: (x, y) => -0.02 - Math.max(0, 140 - y) * 0.03 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1 });
      for (let k = -6; k < 7; k++) for (let i = 0; i < 11; i++) { const x = 160 + k * 30 - 5 + i; g.fillStyle = i === 0 || i === 10 ? '#1f9cb0' : '#7af4ff'; g.fillRect(x, 167, 1, 1); if ((i + k) & 1) { g.fillStyle = '#1c6a74'; g.fillRect(x, 168, 1, 1); } }
      hiveBeds(g, aisle, warm);
      for (const x of [96, 226]) P.honeyPot(g, x, 146);
      // 地上：落下來的花瓣、右邊前面一把澆花的銅壺、左邊一個掉下來的小齒輪
      for (let i = 0; i < 40; i++) { const x = Math.round(H(i, 1, 51) * 320), y = Math.round(159 + H(i, 2, 51) * 20), [a, b, c] = HIVE_FL[i % 5]; g.fillStyle = b; g.fillRect(x, y, 1 + (i % 2), 1); g.fillStyle = i % 3 ? a : c; g.fillRect(x + 1 + (i % 2), y, 1, 1); }
      P.flatGear(g, 12, 173, 11, '#8a6532', { teeth: 12, spokes: 5, rot: 0.3, sq: 0.36, seed: 4 }); P.wateringCan(g, 291, 175);
      for (const [x, y, d] of [[112, 24, 1], [140, 52, -1], [186, 28, 1], [206, 60, -1], [164, 88, 1], [120, 78, 1], [190, 96, -1]]) hiveBee(g, x, y, d, false);
      for (const [x, y, d] of [[86, 116, 1], [58, 118, -1], [132, 124, 1], [232, 114, -1], [268, 112, 1], [292, 98, -1], [26, 104, 1], [180, 126, -1]]) hiveBee(g, x, y, d, true);
      return { L: [{ x: 160, y: 60, c: '#ffc048', r: 30 }, { x: 40, y: 70, c: '#ffb040', r: 12 }, { x: 282, y: 62, c: '#ffb040', r: 12 }], fx: ['dust', 'sparkles'] };
    },

    // ---------- 劍竹幽谷 ----------
    j4b(g, R) {
      P.ditherGrad(g, 0, 140, ['#0a1616', '#122a28', '#1c4038', '#3a7058']);
      P.moon(g, 160, 18, 9, '#eef6f0', '#a8d8c0');
      P.peaks(g, R, 134, 60, '#1c443c', { lit: '#38705c', dark: '#102a28', mist: '#a8d8c0', mistH: 34, mistA: 0.5, sharp: 1.8, count: 4 });
      P.far(g);
      const pal = ['#081210', '#10221e', '#1a342c', '#284c3e', '#407058', '#8cc4a0'];
      const e = (y, k) => 74 - y * 0.24 + (P.vnoise(y * 0.07, k, 4) - 0.5) * 30 + Math.max(0, y - 118) * 0.5;
      P.crag(g, { x0: 0, x1: 120, y1: 150, pal, seed: 71, lightX: 1, cw: 14, ch: 24, snow: '#5c8a54', snowH: 2, inside: (x, y) => x < e(y, 1) }); P.crag(g, { x0: 200, x1: 320, y1: 150, pal, seed: 72, cw: 14, ch: 24, snow: '#5c8a54', snowH: 2, inside: (x, y) => 319 - x < e(y, 6) });
      // 竹林三層：遠、中、近
      for (let x = 66; x < 262; x += 6 + R() * 6) P.bamboo(g, R, x, 134, 70 + R() * 40, '#24503e', 2);
      P.mistBand(g, 70, 134, '#a8d8c0', 0.34, 'bell');
      for (let x = 40; x < 290; x += 15 + R() * 12) { if (x > 134 && x < 184) continue; P.bamboo(g, R, x, 141, 96 + R() * 40, '#357050', 3); }
      alpha(g, 0.15, () => { for (let y = 20; y < 150; y++) { const w = 16 + (y - 20) * 0.5; for (let i = -w / 2; i < w / 2; i++) if ((Math.round(160 + i) + y) & 1) px(g, 160 + i, y, 1, 1, '#e8fff4'); } });   // 月光照進谷底
      for (let i = 0; i < 60; i++) { const x = 30 + R() * 260, y = 20 + R() * 90, d = R() < 0.5 ? -1 : 1; line(g, x, y, x + d * 6, y + 2, '#4a8a62'); px(g, x + d * 6, y + 2, 1, 1, '#a8e0c0'); }
      // 谷底：青苔、厚厚的竹葉，濕氣貼著地
      const GR = ['#0c1614', '#15241f', '#20372d', '#305040', '#4a7258'], ST = ['#101a18', '#1c2b27', '#2c4039', '#42584e', '#5e7668', '#8aa494'];
      P.grassland(g, 137, 180, (x, y) => y > 140 + (P.vnoise(x * 0.09, 2, 4) - 0.5) * 4, { pal: GR, seed: 9, hz: 96, tone: (x, y) => -0.04 - Math.max(0, 148 - y) * 0.01 + Math.max(0, 1 - Math.hypot((x - 160) / 64, (y - 150) / 20)) * 0.26 });
      for (let i = 0; i < 150; i++) { const x = P.hash(i, 1, 6) * 320, y = 144 + P.hash(i, 2, 6) * 36, s = P.hash(i, 3, 6), n = 2 + (y > 164 ? 1 : 0); for (let k = 0; k < n; k++) px(g, Math.round(x + k), Math.round(y + (s > 0.5 ? k >> 1 : -(k >> 1))), 1, 1, ['#24402c', '#3a5e3c', '#5c804a', '#86985a', '#7a6c40'][Math.floor(s * 5)]); }
      for (const [x, y, w, h] of [[36, 150, 17, 9], [48, 152, 9, 5], [282, 151, 20, 10], [236, 147, 12, 6]]) P.snowRock(g, x, y, w, h, x, ST, ['#1c3a2a', '#2a5238', '#3e6e48', '#5c8c5c', '#84ac78']);
      P.tufts(g, [[30, 152, 7, 6], [56, 153, 6, 5], [272, 153, 7, 6], [294, 152, 7, 6], [130, 150, 6, 5], [196, 151, 6, 5], [104, 178, 8, 6], [226, 177, 9, 7]], GR, 7);
      // 月光正中插著一把古劍，竹根邊是一地斷劍
      P.crag(g, { x0: 132, x1: 192, y0: 126, y1: 148, pal, seed: 9, cw: 9, ch: 8, snow: '#5c8a54', snowH: 2, inside: (x, y) => y > 146 - 15 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - 161) / 27, 2)), 0.7) + (P.hash(x >> 1, 1, 3) - 0.5) * 3 });
      P.ditherGlow(g, 160, 96, 30, '#c8ffe4', 0.3); P.jian(g, 160, 66, 134, 8, { c: '#b4ccc4', tilt: 5, tassel: 16, chip: true, rune: '#8cf0c8' });
      for (const [x, y, len, o] of [[56, 151, 26, { a: -0.18, w: 2.4, seed: 4, rust: 0.4 }], [78, 152, 20, { a: 0.26, w: 2.2, seed: 7, rust: 0.6 }], [96, 149, 15, { a: 0.3, w: 2.4, kind: 'stump', seed: 9, rust: 0.5 }], [118, 151, 21, { a: -0.1, w: 2.2, seed: 12, rust: 0.4, tassel: ['#a83a34', 9, -1] }], [204, 151, 17, { a: 0.24, w: 2.2, kind: 'tip', seed: 15, rust: 0.4 }], [228, 150, 24, { a: -0.16, w: 2.4, seed: 18, rust: 0.5 }], [248, 152, 18, { a: -0.34, w: 2.2, seed: 21, rust: 0.7 }], [268, 150, 21, { a: 0.14, w: 2.4, seed: 25, rust: 0.4, tassel: ['#5a7494', 8, 1] }], [307, 160, 32, { a: -0.22, w: 3.4, seed: 28, rust: 0.5 }]]) { P.shadow(g, x + 2, y, 5, 1.4, 0.6); P.oldSword(g, x, y, len, o); }
      // 剛冒頭的筍：一層層的筍殼
      for (const [x, s] of [[20, 8], [72, 5], [186, 5], [214, 6], [300, 9], [126, 5]]) { const h = s * 2 + 3; for (let k = 0; k < h; k++) { const w = Math.max(1, s * 1.15 * Math.pow(1 - k / h, 0.75)); for (let i = -Math.round(w / 2); i < w / 2; i++) { const z = (k + Math.abs(i + (Math.floor(k / 4) % 2 ? 1 : -1))) % 4; px(g, x + i, 164 - k, 1, 1, z === 0 ? '#4a3a24' : i < -w * 0.15 ? '#c8b078' : i < w * 0.2 ? '#a08450' : '#705a34'); } } px(g, x, 164 - h - 1, 1, 2, '#a8d888'); px(g, x - 1, 164 - h + 1, 1, 1, '#7cb060'); px(g, x - s * 0.6, 165, s * 1.3, 1, '#0c1814'); }
      return { L: [{ x: 160, y: 18, c: '#e8fff4', r: 16 }, { x: 160, y: 140, c: '#c8f0e0', r: 18 }], fx: ['fog', 'wisps'] };
    },

    // ---------- 銀漢淺灘 ----------
    // 銀河從右上角斜斜流下來，碰到地平線就成了腳邊這一片淺灘；水淺得看得見底下的卵石，銀色的小魚跟倒映的星星混在一起
    // 遠岸維持在 y = 112（星瀑和浮島畫在那後面，art-08 的 FAR.x4b）；會發光的三塊星石在 (96, 138)、(206, 126)、(276, 146)
    x4b(g, R) {
      const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), dot = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); };
      const ROCK = ['#120e2c', '#201a48', '#343066', '#4e4a88', '#7674b0', '#bcbce8'], WAT = ['#1a2266', '#263690', '#3a54b8', '#5a80dc', '#9cc0fa', '#f0f8ff'], HZ = 112;
      const sky = () => {
        P.ditherGrad(g, 0, HZ + 2, ['#050416', '#0c0a2e', '#17164c', '#26266c', '#3a3e92']); P.stars(g, R, 96, 108, '#d8e0ff', '#fff0c8');
        // 銀河：中間亮、兩邊散，心裡夾著一道暗塵
        const ax = 336, ay = -26, bx = 30, by = 114, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
        for (let y = 0; y < HZ; y++) for (let x = 0; x < 320; x++) { const s = (x - ax) * ux + (y - ay) * uy, d = (x - ax) * -uy + (y - ay) * ux + Math.sin(s * 0.028) * 9, w = 19 + s * 0.035, e = Math.abs(d) / w; if (e > 1.9) continue; const n = N(s * 0.045, d * 0.09, 3) * 0.6 + N(s * 0.14, d * 0.22, 4) * 0.4, lane = Math.max(0, 1 - Math.abs(d + 3 + Math.sin(s * 0.06) * 5) / 6) * (0.3 + N(s * 0.08, 7, 5) * 0.5), v = (1.12 - e) * 0.62 + (n - 0.5) * 1.1 - lane * 0.9 + (H(x, y, 6) > 0.985 ? 0.5 : 0); if (v < 0.1) continue; if (v * 13 > BAYER4[y & 3][x & 3] * 0.55 + 0.6) dot(x, y, ['#2a2a74', '#444a9c', '#6c78cc', '#a4b0f0', '#dfe4ff', '#ffffff'], v * 0.92 - 0.06); }
        for (let i = 0; i < 26; i++) { const s = H(i, 1, 9) * L, d = (H(i, 2, 9) - 0.5) * 34, x = Math.round(ax + ux * s - uy * d), y = Math.round(ay + uy * s + ux * d); if (x < 2 || x > 317 || y < 2 || y > 108) continue; g.fillStyle = i % 4 ? '#ffffff' : '#fff0b8'; g.fillRect(x, y, 1, 1); if (i % 3 === 0) { g.globalAlpha = 0.6; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } }
        P.ditherGlow(g, 40, 108, 52, '#a8b8ff', 0.4);
      };
      // 對岸：紫黑的礁岩，中間矮、兩邊高；左上和右上浮著兩座小島，跟上一層看到的是同一種
      const far = () => {
        P.isle(g, 12, 44, 58, 18, ROCK, { seed: 5, th: 5, cw: 7, ch: 9 }); P.isle(g, 270, 300, 40, 17, ROCK, { seed: 8, th: 5, cw: 7, ch: 9 });
        const top = (x) => HZ - 3 - N(x * 0.035, 2, 7) * 13 * (0.35 + Math.min(1, Math.abs(x - 150) / 110)) - N(x * 0.13, 5, 8) * 4; P.mistBand(g, 92, HZ, '#7c84d4', 0.36, false);
        P.crag(g, { x0: 0, x1: 320, y0: 86, y1: HZ + 1, pal: ROCK, cw: 9, ch: 7, seed: 12, rim: 0.7, inside: (x, y) => y >= top(x) });
      };
      // 水：遠處映天、近處透明看得到底；一條一條彎彎的水光，銀河的倒影從左邊鋪過來
      // 卵石一排一排排過去，越近的越大；每一顆是一個橢圓，回傳離中心多遠、這一顆的編號、在石頭上的哪裡
      const ROW = (y) => (Math.sqrt(4.4 * 4.4 + 0.72 * Math.max(0, y - 122)) - 4.4) / 0.36, cob = (x, y) => {
        const r0 = Math.floor(ROW(y)); let b = 9, id = 0, ox = 0, oy = 0;
        for (let r = r0 - 1; r <= r0 + 1; r++) { if (r < 0) continue; const h = 4.4 + 0.36 * r, w = h * 1.55, my = 122 + 4.4 * r + 0.18 * r * r + h / 2, c0 = Math.floor(x / w - (r & 1) / 2); for (let c = c0 - 1; c <= c0 + 1; c++) { const k = 0.84 + H(c, r, 17) * 0.34, dx = (x - (c + 0.5 + (r & 1) / 2 + (H(c, r, 15) - 0.5) * 0.36) * w) / (w * 0.58 * k), dy = (y - my - (H(c, r, 16) - 0.5) * h * 0.4) / (h * 0.6 * k), d = dx * dx + dy * dy; if (d < b) { b = d; id = H(c, r, 18); ox = dx; oy = dy; } } }
        return [b, id, ox, oy];
      };
      const PEB = [P.rampOf('#4c4a80'), P.rampOf('#414c86'), P.rampOf('#625f98'), P.rampOf('#544676')], shore = (x) => 151 + Math.round((N(x * 0.022, 4, 13) - 0.5) * 7 + (N(x * 0.1, 6, 14) - 0.5) * 2);
      const stone = (x, y, wet) => { const [b, id, dx, dy] = cob(x, y); return { t: b > 1.02 ? 0.04 : 0.56 - dy * 0.3 - dx * 0.16 + (Math.hypot(dx + 0.35, dy + 0.4) < 0.24 ? 0.16 : 0) + (id - 0.5) * 0.26 + (N(x * 0.6, y * 0.6, 16) - 0.5) * 0.14 - (wet ? 0.08 : 0), pal: PEB[Math.floor((id * 7.3) % 1 * 3.99)], id }; };
      const water = () => {
        for (let y = HZ; y < 160; y++) for (let x = 0; x < 320; x++) {
          const sh = shore(x); if (y >= sh) continue; const u = (y - HZ) / 40, k = 0.4 + u * 1.5, q = sh - y, w1 = N(x * 0.05 / k + 5, y * 0.26 / k, 17), w2 = N(x * 0.11 / k, y * 0.5 / k + 8, 18), c = Math.abs(w1 - 0.5) + Math.abs(w2 - 0.5) * 0.5, gal = Math.max(0, 1 - Math.abs(x - 46 - u * 74 + Math.sin(y * 0.8) * 4) / (18 + u * 34));
          let t = 0.36 + (w1 - 0.5) * 0.5 + gal * 0.3 + (y < HZ + 2 ? 0.32 : 0); const lit = c < 0.045;
          if (u > 0.26 && !lit) { const e = stone(x, y, true), a = P.clamp(1.12 - u * 0.86, 0.42, 0.9) + gal * 0.14; g.fillStyle = P.mix(P.pick(e.pal, cl(e.t - 0.04), x, y), P.pick(WAT, cl(t), x, y), P.clamp(a, 0, 0.94)); g.fillRect(x, y, 1, 1); continue; }   // 越靠近岸越看得到底
          dot(x, y, WAT, t + (lit ? 0.26 + u * 0.1 : 0) + (q < 2 ? 0.2 : 0));
        }
        for (let i = 0; i < 90; i++) { const x = Math.round(H(i, 1, 20) * 319), y = HZ + 3 + Math.round(Math.pow(H(i, 2, 20), 1.4) * 30); if (y > shore(x) - 6) continue; g.fillStyle = i % 5 === 0 ? '#ffeeb0' : i % 3 ? '#b4c8ff' : '#ffffff'; g.fillRect(x, y, i % 7 === 0 ? 2 : 1, 1); }
      };
      // 卵石灘：一顆一顆的石頭，石縫發暗，偶爾有一顆像星星；水線上一道亮邊
      const beach = () => { for (let y = 144; y < 180; y++) for (let x = 0; x < 320; x++) { const sh = shore(x); if (y < sh) continue; const e = stone(x, y, y < sh + 4); dot(x, y, e.id > 0.985 ? ['#a87c40', '#d8b060', '#ffe090', '#fff4c8', '#ffffff', '#ffffff'] : e.pal, e.t + (y - 150) * 0.002 - (y < sh + 3 ? 0.16 : 0)); const f = N(x * 0.11, 3, 21); if (y === sh && f > 0.36) { g.fillStyle = f > 0.55 ? '#e4f0ff' : '#8cb0f0'; g.fillRect(x, y, 1, 1); } } };
      // 魚：細細長長的一條，尾巴分叉，背上一道銀光，肚子暗，底下的水裡淡淡一道影子
      const FISH = ['b   aaaaa   ', ' bbwwwwwwae ', 'b   ccccc   '], FC = { a: '#b0c2ff', b: '#d4e0ff', w: '#ffffff', c: '#6c84dc', e: '#141c50' };
      const fish = (x, y, d) => { x = Math.round(x); y = Math.round(y); px(g, x - 3, y + 3, 7, 1, '#22308a'); FISH.forEach((row, j) => { for (let i = 0; i < 12; i++) if (row[i] !== ' ') px(g, d > 0 ? x - 6 + i : x + 6 - i, y + j - 1, 1, 1, FC[row[i]]); }); };
      const school = (x0, y0, x1, y1, bend, n, d, s) => { for (let i = 0; i < n; i++) { const u = (i + H(i, s, 1) * 0.7) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bend + (i % 3 - 1) * 4.4 + (H(i, s, 2) - 0.5) * 1.6; if (y < shore(x) - 7 && y > HZ + 4) fish(x, y, d); } };
      // 水邊的礁石：上面乾的發亮，下面一圈水光
      const rock = (x, y, w, h, s) => { P.crag(g, { x0: x - w, x1: x + w, y0: y - h, y1: y + 1, pal: ROCK, cw: 6, ch: 5, seed: s, rim: 0.35, inside: (a, b) => Math.pow(Math.abs(a - x + (N(b * 0.3, s, 2) - 0.5) * 4) / w, 2) + Math.pow((y - b) / h, 1.5) < 1 }); for (let i = -w - 2; i <= w + 2; i++) if (N(i * 0.3, s, 4) > 0.3) px(g, x + i, y + 1 + (Math.abs(i) > w - 2 ? -1 : 0), 1, 1, '#9cc0fa'); for (const [j, a, b] of [[2, 0.92, 0.7], [3, 0.6, 0.86], [4, 0.74, 0.3], [6, 0.3, 0.52]]) px(g, x - w * a, y + j, w * (a + b), 1, '#1a2266'); };
      // 星石：掉在水裡的星星，五個角，光映在旁邊的水上
      const star = (x, y) => { P.ditherGlow(g, x, y, 14, '#fff0b8', 0.5); for (const [c, a, b, w, h] of [['#a87c40', -4, 2, 9, 1], ['#ffd878', 0, -5, 1, 3], ['#ffe8a0', -1, -3, 3, 2], ['#ffe8a0', -5, -1, 11, 1], ['#fff8d8', -3, 0, 7, 1], ['#ffe8a0', -2, 1, 5, 1], ['#ffd878', -3, 2, 2, 1], ['#ffd878', 2, 2, 2, 1], ['#ffffff', -1, -1, 2, 2]]) px(g, x + a, y + b, w, h, c); for (let j = 4; j < 9; j += 2) px(g, x - 2 + (j >> 1) % 2, y + j, 4 - (j >> 2), 1, '#ffe8a0'); };
      // 水邊的銀蘆葦
      const reed = (x, y, h, s) => { const at = (j) => Math.round(x + Math.pow(j / h, 2) * s * 6); for (let j = 0; j < h; j++) { px(g, at(j), y - j, 1, 1, '#141a44'); px(g, at(j) - 1, y - j, 1, 1, j < h * 0.5 ? '#2c3a7c' : '#5868ac'); } for (let j = 0; j < 11; j++) { const a = Math.round(x + Math.pow((h - 2 + j) / h, 2) * s * 6), w = j < 2 || j > 8 ? 1 : j < 5 ? 3 : 2; px(g, a - (w >> 1), y - h + 2 - j, w, 1, '#9cacec'); px(g, a - (w >> 1), y - h + 2 - j, Math.max(1, w - 1), 1, j % 3 === 2 ? '#c4d0fa' : '#f4f8ff'); } };
      sky(); P.far(g); far(); water(); beach();
      rock(36, 143, 12, 11, 3); rock(184, 128, 9, 7, 5); rock(238, 145, 13, 9, 7); rock(301, 134, 11, 9, 9);
      school(46, 122, 146, 128, 3, 11, 1, 3); school(156, 143, 222, 139, 2, 7, -1, 5); school(224, 121, 290, 123, 3, 7, 1, 7);
      for (const [x, y] of [[96, 138], [206, 126], [276, 146]]) star(x, y);
      for (const [x, y, h, s] of [[3, 156, 34, 1], [8, 157, 27, 1], [13, 155, 20, 1], [309, 154, 24, -1], [314, 156, 33, -1], [319, 157, 28, -1]]) reed(x, y, h, s);
      return { L: [{ x: 46, y: 116, c: '#c8d4ff', r: 18 }, { x: 96, y: 138, c: '#fff4c8', r: 7 }, { x: 206, y: 126, c: '#fff4c8', r: 7 }, { x: 276, y: 146, c: '#fff4c8', r: 7 }], fx: ['sparkles', 'fireflies'] };
    },

    // ---------- 烽火糧倉 ----------
    // ss 3 是冬天（v246）：烽燧的瓦頂、茅草尖頂、曬穀場都積了雪，兩個火盆旁邊和地窖口是乾的
    h4b(g, R, ss) {
      const sn = ss === 3, W = P.winter, wall = sn ? 0.34 : 0, ring = (x, y) => Math.hypot(Math.min(Math.abs(x + 0.5 - 138.5), Math.abs(x + 0.5 - 290.5)), (y - 150) * 2.2), warm = (x, y) => Math.max(0, 1 - ring(x, y) / 58) ** 1.3 * 0.9;
      P.ditherGrad(g, 0, 128, ['#241018', '#4e2420', '#8a4226', '#c87034', '#f0b058']);
      P.ditherGlow(g, 200, 112, 66, '#ffd078', 0.5); disc(g, 200, 108, 13, '#ffe0a0'); disc(g, 200, 108, 11, '#fff2c8'); if (P.wet) P.rainSky(g);
      P.cloud(g, 96, 22, 92, 13, '#d88850', '#a05434', '#6a3428'); P.cloud(g, 230, 40, 76, 12, '#e09858', '#b0603a', '#74382a');
      const ys = P.peaks(g, R, 126, 34, '#5a2e24', { lit: '#94502e', dark: '#341a18', mist: '#e08c48', mistH: 14, mistA: 0.4, count: 6 }); if (sn) W.peakSnow(g, ys, 126, 200, ['#4a2636', '#643a40', '#84544c', '#a8765c'], 6);
      P.far(g);
      // 烽火臺：夯土臺、垛口、上面一小間瞭望的屋子
      const c = '#7a5038', F = P.fortSet, TW = ['#241614', '#43291f', '#644230', '#885e42', '#ae7c54', '#d6a06c'], tw = (y) => 17 + (y - 72) * 0.13;
      W.snowed(g, sn, (g) => {
      F.wall(g, 14, 72, 68, 130, { seed: 14, bw: 11, wear: 0.34, pal: TW, snow: wall, inside: (x, y) => Math.abs(x + 0.5 - 41) < tw(y), tone: (x, y) => { const e = tw(y) - Math.abs(x + 0.5 - 41); return 0.02 - (x - 41) * 0.006 + (e < 1.6 ? (x < 41 ? 0.14 : 0.1) : 0) - (y > 124 ? (y - 124) * 0.026 : 0); } });
      F.merlons(g, 21, 32, () => 68, { seed: 5, pal: TW, tone: 0.06 }); F.merlons(g, 52, 63, () => 68, { seed: 6, pal: TW, tone: -0.02 }); F.wall(g, 19, 66, 64, 73, { seed: 5, bw: 11, wear: 0, pal: TW, tone: (x, y) => (y < 68 ? 0.4 : y > 71 ? -0.22 : 0) });
      }, { d: 3, gap: 0.05, seed: 5 });
      px(g, 32, 50, 19, 18, '#2c1610'); for (const x of [30, 48]) P.column(g, x, 48, 69, 3, '#7a3424', { stone: '#8a6a50' }); P.roof(g, 41, 49, 40, 11, { c: '#4a3a38', gold: '#a8743c', ridge: 14, lift: 4, pearl: false }); if (sn) { W.roofSnow(g, 41, 49, 40, 11, { ridge: 14, lift: 4, seed: 4, cover: 0.84 }); W.icicles(g, 23, 60, (x) => 50 - 4 * Math.pow(Math.abs(x - 41) / 20, 5), { seed: 3, gap: 5, len: 5 }); } P.gateArch(g, 41, 130, 12, 18, c, { fill: '#1c0c0a' }); if (sn) W.archSnow(g, 41, 130, 12, 18, { seed: 5, len: 0 });
      // 圓倉：竹篾編的牆外面糊一層泥，泥剝掉的地方看得到一格一格的竹篾，每隔一段箍一圈竹箍；茅草尖頂；有的塌了一半
      const MUD = ['#2e1a14', '#50301f', '#754a2c', '#9a683e', '#bf8c56', '#e0b47c'], CANE = ['#1e100c', '#3c2416', '#644022', '#8e6432', '#b88c4c', '#e0bc74'], thatch = ['#4a2e18', '#74502a', '#9c7038', '#c8984c', '#ecc474'], silo = (x, w, h, broken) => {
        const r = w / 2;
        for (let y = 0; y < h; y++) for (let i = -r; i < r; i++) {
          const u = (i + 0.5) / r; if (broken && y > h - 9 + (P.vnoise(i * 0.24, 1, x) - 0.6) * 22 && i > -4) continue;
          const a = Math.asin(Math.max(-1, Math.min(1, u))) * r * 0.9, k = y % 9, N = P.vnoise, shade = 0.56 - Math.max(0, u + 0.2) * 0.5 - Math.max(0, -u - 0.72) * 0.7 - Math.max(0, 6 - y) * 0.035 - Math.max(0, y - h + 4) * 0.07; let t, pal = MUD;
          if (k === 0) { t = shade - 0.34; pal = CANE; } else if (k === 1 || k === 2) { pal = CANE; t = shade + (k === 2 ? 0.3 : 0.1) - (((Math.floor(a) % 5) + 5) % 5 === 0 ? 0.16 : 0); }   // 竹箍，一節一節的
          else if (N(a * 0.16 + x, y * 0.17, 8) + (k === 8 ? 0.06 : 0) > 0.62) { pal = CANE; const c = Math.floor((a + 40) / 2), m = Math.floor(y / 2); t = shade - 0.1 + ((c + m) & 1 ? 0.17 : -0.17); }   // 露出來的竹篾
          else { const s = N(a * 0.3 + x, y * 0.4, 3) * 0.6 + N(a * 0.8, y * 0.9, 4) * 0.4; t = shade + (s - 0.5) * 0.5; if (Math.abs(N(a * 0.13 + 7, y * 0.1 + x, 6) - 0.5) < 0.022) t -= 0.3; if (N(a * 0.16 + x, y * 0.17, 8) > 0.58) t -= 0.2; }   // 乾掉的泥：裂縫、剝落的邊
          px(g, x + i, 129 - y, 1, 1, P.pick(pal, Math.max(0, Math.min(0.99, t)), x + i, 129 - y));
        }
        // 門：木框、半開的木板門、門楣上一張褪色的紅紙
        for (let y = 112; y < 130; y++) for (let i = -4; i < 5; i++) { const leaf = i < -1 + (y > 127 ? 0 : 0); px(g, x + i, y, 1, 1, leaf ? P.pick(CANE, 0.42 - (i === -4 ? 0.3 : 0) + (i === -2 ? 0.2 : 0) + (P.vnoise(i * 2, y * 0.16, x) - 0.5) * 0.4 - (y === 116 || y === 125 ? 0.26 : 0), x + i, y) : P.pick(['#0e0705', '#1e100a', '#341d12'], 0.2 + (y - 112) / 18 * 0.5, x + i, y)); }
        for (let y = 110; y < 130; y++) { px(g, x - 6, y, 2, 1, P.pick(CANE, 0.74 + (P.vnoise(1, y * 0.3, x) - 0.5) * 0.4, x - 6, y)); px(g, x + 5, y, 2, 1, P.pick(CANE, 0.36 + (P.vnoise(2, y * 0.3, x) - 0.5) * 0.3, x + 5, y)); } for (let i = -7; i < 8; i++) { px(g, x + i, 109, 1, 1, P.pick(CANE, 0.9 - (i + 7) * 0.02, x + i, 109)); px(g, x + i, 110, 1, 1, P.pick(CANE, 0.5 - (i + 7) * 0.02, x + i, 110)); px(g, x + i, 111, 1, 1, '#1e100c'); }
        px(g, x - 3, 101, 7, 7, '#5e1c16'); px(g, x - 3, 101, 7, 1, '#c84a34'); px(g, x - 3, 102, 6, 5, '#a83024'); px(g, x - 1, 103, 3, 1, '#ffd878'); px(g, x, 102, 1, 5, '#e8b850'); px(g, x - 1, 105, 3, 1, '#e8b850');
        for (let k = 0; k < 19; k++) { const ww = Math.round((w / 2 + 6) * (1 - k / 20)); for (let i = -ww; i <= ww; i++) { if (broken && i > (k - 6) * 0.9 - 2 && k > 1 && P.vnoise(i * 0.3, k * 0.3, x) > 0.24) continue; const t = 0.62 - i / Math.max(1, ww) * 0.3 + (P.hash(Math.round(x + i - i / Math.max(1, ww) * k * 0.4), k >> 2, 5) - 0.5) * 0.5 - (k < 2 ? 0.3 : 0); px(g, x + i, 130 - h - k + (P.hash(x + i, 1, 2) > 0.6 && k === 0 ? 1 : 0), 1, 1, thatch[Math.max(0, Math.min(4, Math.floor(t * 5)))]); } }
        if (broken) for (let i = 0; i < 4; i++) line(g, x + i * 4, 130 - h, x + 2 + i, 114 - h, '#4a2c18', 1); else { px(g, x - 2, 109 - h, 5, 4, '#74502a'); px(g, x - 1, 107 - h, 3, 2, '#c8984c'); }
      };
      const M = Explore.h4bSilo = new Uint8Array(57600);   // 糧倉的形狀：art-08 從這一層看過去的中軍帳要從糧倉後面過
      for (const [x, w, h, b] of [[108, 34, 36, false], [154, 28, 28, true], [284, 38, 40, true], [244, 26, 26, false]]) {
        const q = P.sheet((k) => { const g0 = g; g = k; try { silo(x, w, h, b); } finally { g = g0; } }); if (sn) { W.capSnow(q, { x1: b ? x + 2 : 320, y1: 133 - h, d: 7, gap: 0.03, seed: x }); if (b) W.capSnow(q, { x0: x + 2, y1: 133 - h, d: 1, gap: 0.34, seed: x + 2 }); W.capSnow(q, { y0: 106, d: 2, gap: 0.2, seed: x + 1 }); }
        for (let i = 0; i < M.length; i++) if (q.d[i * 4 + 3] > 200) M[i] = 1; P.paste(g, q); if (!sn) continue;
        W.icicles(g, x - w / 2 - 3, x + w / 2 + (b ? -8 : 4), () => 131 - h, { seed: x, gap: 5, len: 4, skip: 0.36 }); W.mound(g, x - w / 2, 131, 9, 5, { fire: warm }); W.mound(g, x + w / 2, 131, 8, 4, { fire: warm });
      }
      P.flagsOn(g); P.flag(g, 78, 74, 134, 20, 18, '#8a2a22', 1, true); P.flag(g, 305, 80, 134, 15, 15, '#74281e', 1, true);
      // 糧倉前的曬穀場：踩硬的黃土，散著掉出來的穀粒和稻草
      P.dryEarth(g, 128, { seed: 21, hz: 78, pal: ['#2c1810', '#452818', '#603a22', '#7f5030', '#a26c42', '#c89058'], rut: (x, y) => 1.1 - Math.abs(y - 164 + Math.sin(x * 0.03) * 4) / 12, tone: (x, y) => -0.05 - Math.max(0, 134 - y) * 0.012 + Math.max(0, 1 - Math.abs(x - 200) / 130) * 0.05 }); P.litter(g, 132, 180, 100, { pal: ['#3a2414', '#5e3e20', '#8a6230', '#b88a48', '#e0b870'], spal: ['#2c1810', '#452818', '#603a22', '#7f5030', '#a26c42', '#c89058'], seed: 22, hz: 78, stone: 0.4 });
      if (sn) { W.snowLie(g, 122, { hz: 78, seed: 101, base: 131, deep: 5, lx: 1, wave: 0.9, slush: 0.78, wet: 0.1, fire: warm, way: (x, y) => Math.max(1.3 - ring(x, y) / 26, 1.28 - Math.max(Math.abs(x + 0.5 - 210) / 74, Math.abs(y - 144) / 19) * 0.78, 1.2 - Math.abs(y - 166 + Math.sin(x * 0.03) * 4) / 9 - Math.max(0, 150 - x) / 90), top: (x) => 131 - 1 - P.vnoise(x * 0.11, 4, 6) * 5 - P.vnoise(x * 0.3, 2, 7) * 1.4 }); W.holes(g, [[120, 156, 1.4], [108, 160, 1.5], [95, 161, 1.6], [84, 166, 1.7], [70, 167, 1.8], [56, 173, 1.9]], { fire: warm }); }
      // 挖開的地窖：從斜上方看下去的方坑，看得到後牆、兩側牆和坑底，裡面排著封好的酒罈
      { const far = 133, near = 153, wall = 10, hw = (y) => 52 + (y - far) * 0.5, bl = (y) => 48 + (y - far - wall) * 0.4;
        for (let y = far - 3; y < near + 4; y++) { const w = Math.round(hw(y)) + 4; px(g, 210 - w, y, w * 2, 1, y < far ? '#b8946e' : y >= near ? (y === near ? '#d0ac84' : '#7a5a42') : '#a08060'); }   // 坑口一圈石條
        for (let y = far - 3; y < near + 4; y += 1) { const w = Math.round(hw(y)) + 4; if ((y - far) % 7 === 0) { px(g, 210 - w, y, 5, 1, '#5e4432'); px(g, 210 + w - 5, y, 5, 1, '#5e4432'); } }
        for (let x = 150; x < 272; x += 15) { px(g, x, far - 3, 1, 3, '#5e4432'); px(g, x + 6, near + 1, 1, 3, '#4a3426'); }
        P.bricks(g, 158, far, 262, far + wall, '#4e382a', { bw: 12, bh: 5, seed: 7 }); px(g, 158, far, 104, 2, '#1a0c08');
        for (let y = far; y < near; y++) { const w = hw(y);
          for (let x = Math.ceil(210 - w); x < 210 + w; x++) { const d = Math.abs(x + 0.5 - 210), b = y < far + wall ? 48 + (far + wall - y) * 0.3 : bl(y);
            if (y >= far + wall && d < b) px(g, x, y, 1, 1, (y - far - wall) % 4 === 0 ? '#2a1810' : P.hash(x, y, 4) > 0.92 ? '#5a4028' : '#3e2a1c');   // 坑底
            else if (d >= b) { const v = (d - b) / Math.max(1, w - b); px(g, x, y, 1, 1, Math.floor(v * 4 + 0.001) !== Math.floor((d - 1 - b) / Math.max(1, w - b) * 4 + 0.001) ? '#1e100a' : x < 210 ? '#2c1a12' : '#5c4230'); } } }
        // 靠右邊的木梯
        line(g, 246, 149, 251, 125, '#8a6038', 2); line(g, 253, 149, 258, 125, '#6a4626', 2); for (let k = 0; k < 5; k++) line(g, 247 + k, 146 - k * 5, 254 + k, 146 - k * 5, '#a8784a', 1); }
      P.ditherGlow(g, 210, 144, 30, '#ffb050', 0.34);
      const jar = (x, y, s) => { const w = [4, 5, 6, 7, 7, 8, 8, 8, 8, 7, 7, 6, 5, 4]; w.forEach((q, k) => { const hw = Math.round(q * s); for (let i = -hw; i < hw; i++) { const u = i / hw; px(g, x + i, y - w.length + k + 1, 1, 1, u < -0.72 ? '#8a5430' : u < -0.3 ? '#d09058' : u < 0.2 ? '#a86c3e' : u < 0.7 ? '#7a4a2a' : '#4a2a18'); } }); px(g, x - 5 * s, y - 17, 10 * s, 4, '#c8a878'); px(g, x - 5 * s, y - 17, 10 * s, 1, '#f0dcb0'); px(g, x - 4 * s, y - 14, 8 * s, 1, '#a83428'); px(g, x - 3, y - 10, 6, 7, '#c03a2a'); px(g, x - 3, y - 10, 6, 1, '#e86a4c'); px(g, x - 1, y - 8, 2, 3, '#ffd878'); px(g, x - 2, y - 7, 4, 1, '#ffd878'); };
      for (let i = 0; i < 5; i++) jar(176 + i * 15, 148 + (i % 2) * 3, 0.7);
      P.brazier(g, 138, 150); P.brazier(g, 290, 150);
      W.snowed(g, sn, (g) => { for (const [x, y] of [[96, 142], [106, 142], [101, 137]]) { px(g, x - 5, y - 5, 10, 6, '#8a6a40'); px(g, x - 5, y - 5, 10, 1, '#d8b478'); px(g, x - 1, y - 5, 1, 6, '#5a3e22'); px(g, x - 4, y + 1, 9, 1, '#2c180e'); } }, { d: 2, gap: 0.1, seed: 2 });   // 糧袋
      W.snowed(g, sn, (g) => { for (const [x, y] of [[20, 160], [80, 172], [308, 174]]) P.rock(g, x, y, 18, 8, '#7a5440'); }, { d: 4, gap: 0.04, seed: 3 });
      return { L: [{ x: 200, y: 108, c: '#ffd890', r: 30 }, { x: 138, y: 132, c: '#ff9a30', r: 12 }, { x: 290, y: 132, c: '#ff9a30', r: 12 }, { x: 210, y: 144, c: '#ffb050', r: 14 }], fx: ['embers', 'dust'] };
    },

    // ---------- 瓊花苑 ----------
    // 瑤闕的後苑：草地一叢一叢的、沾著露水，中間一條白玉石板路通到雲邊的亭子；瓊花開得碗口那麼大，樹底下積著落花。兩隻玉鶴，一隻單腳站著，一隻低頭啄落花
    //   天空 x 74～246、y 66 以上要留給雲後面的天宮（art-08 的 FAR.w4b）；三棵樹另外畫在一張（Explore.w4bfront），天宮才知道哪裡被樹擋住
    w4b(g, R) {
      const H = P.hash, N = P.vnoise, VY = 118, half = (y) => 1.15 * (y - VY), off = (x, y) => Math.abs(x + 0.5 - 160) - half(y), dot = (x, y, c) => px(g, x, y, 1, 1, c);
      P.ditherGrad(g, 0, 132, ['#8ca0d0', '#b0bce0', '#d4d4ec', '#f4e4e0']);
      P.ditherGlow(g, 220, 36, 70, '#fff4d0', 0.5); disc(g, 220, 36, 13, '#fff4cc'); disc(g, 220, 36, 12, '#fffbe8'); disc(g, 218, 34, 8, '#fffef6');
      P.cloud(g, 14, 22, 96, 18, '#ffffff', '#e4e8f4', '#b8c0dc'); P.cloud(g, 214, 52, 104, 17, '#ffffff', '#ece8f0', '#c4c4dc');
      P.peaks(g, R, 118, 48, '#a4b0d4', { lit: '#ccd4ea', dark: '#8490bc', mist: '#ffffff', mistH: 26, mistA: 0.6, count: 5 });
      P.cloudSea(g, R, 116, 22, '#ffffff', '#e0e4f2', '#b4bcd8');
      P.far(g);
      // 雲邊遠遠的一排瓊花樹，只看得出一團一團的
      for (const [x, y, k] of [[112, 127, 0.8], [208, 127, 0.9], [252, 128, 1.1], [18, 128, 1], [312, 127, 1]]) P.leafClumps(g, [[-7, -7, 8], [7, -8, 8], [0, -12, 9]].map(([a, b, r]) => [x + a * k, y + b * k, r * k, r * k * 0.62]), ['#7f9cae', '#94b2b8', '#acc6bc', '#c8dccc', '#eef4ea'], x);
      P.pavilion(g, 160, 120, '#f0ecf4', '#4c78a8'); g.save(); try { g.translate(78, 118); g.scale(0.6, 0.6); P.pavilion(g, 0, 0, '#e8e4ee', '#6c8cb4'); } finally { g.restore(); }
      P.mistBand(g, 100, 128, '#ffffff', 0.42, 'bell');
      // 草地：遠的那一頭讓雲氣蓋著，樹蔭底下暗一點，路邊的草比較短
      const shade = [[36, 147, 46, 9], [288, 147, 48, 9], [224, 146, 26, 6]], under = (x, y) => shade.reduce((m, [a, b, p, q]) => Math.max(m, 1 - Math.hypot((x - a - 6) / p, (y - b) / q)), 0);
      P.hillGrass(g, (x) => 130 + (N(x * 0.07, 1, 4) - 0.5) * 3, 180, '#90bc8c', { seed: 23, len0: 1.6, len1: 6, cover: 0.34, tone: (x, y) => 0.06 - Math.min(0.3, under(x, y) * 0.9) + Math.max(0, 1 - (y - 131) / 12) * 0.12 - (off(x, y) < 5 ? 0.06 : 0) });
      P.haze(g, 124, 142, '#eef2f8', 0.5, { seed: 6, peak: 0.36 });
      P.railing(g, 0, 134, 126, 134, '#dcdcec', { gap: 18, h: 13 }); P.railing(g, 194, 134, 319, 134, '#dcdcec', { gap: 18, h: 13 });
      for (let i = 0; i < 46; i++) { const x = i * 7 + H(i, 1, 61) * 6; if (Math.abs(x - 160) > 32) P.tufts(g, [[x, 136, 3, 4]], ['#6f9c84', '#84b094', '#9cc4a2', '#b8d8b4', '#d8ecd0'], i); }
      // 白玉石板路：跟瑤池、瑤闕前面同一種石板，兩邊一條收邊石，比草地高一點點
      const J = P.rampOf('#cbc8e2'), K = P.rampOf('#dedcf0');
      for (let y = 131; y < 180; y++) { const w = half(y), kw = 1.8 + (y - 131) * 0.09, k = (y - VY) / 76; for (let x = Math.floor(160 - w - 2); x <= 160 + w + 2; x++) {
        const d = off(x, y), r = x > 160; if (d > 1.6 + k) continue; if (d > 0) { if (r) dot(x, y, d < 1 ? K[1] : '#4c7464'); else if (d < 1) dot(x, y, '#5c8670'); continue; }
        if (d > -kw) { const z = 1 / k * 2.2, j = z % 1 < 0.05 + k * 0.02; dot(x, y, j ? K[1] : d > -1 && !r ? '#ffffff' : P.pick(K, (r ? 0.8 : 0.9) - (d > -1 ? 0.14 : 0) + (N(x * 0.2, y * 0.4, 7) - 0.5) * 0.2, x, y)); continue; }
        dot(x, y, d > -kw - 1 ? J[1] : P.pick(J, Math.max(y < 137 ? 0.44 : 0, P.jadeSlab(x, y, VY)) + 0.05 - Math.max(0, y - 164) * 0.004, x, y));
      } }
      // 三棵瓊花古樹
      const near = PX.canvas(320, 180), q = near.getContext('2d');
      const T1 = { back: [[-22, 4, 15, 8], [20, 2, 16, 8], [0, -8, 18, 9], [34, 8, 11, 7]], T: [[6, -16, 14, 8], [-12, -12, 13, 7.5], [22, -9, 12, 7], [-29, -3, 12, 7], [0, -3, 13, 6.5], [35, -1, 12, 7], [-15, 5, 12, 6], [22, 6, 12, 6], [-37, 9, 10, 6], [40, 12, 10, 5.5]],
        wood: [[[[-1, -7], [-5, -2], [-13, 1.5]], 2.6, 0.8], [[[1, -7], [6, -2], [14, 1]], 2.6, 0.8], [[[0, 2], [-1, -12], [4, -24], [3, -34]], 5.4, 3.8], [[[3, -32], [-3, -42], [-2, -52], [-8, -64]], 3.2, 1.2], [[[2, -31], [-9, -40], [-19, -46], [-27, -60]], 2.8, 1], [[[3, -32], [14, -42], [20, -48], [31, -62]], 3, 1], [[[-13, -43], [-15, -51], [-12, -59]], 1.4, 0.6], [[[18, -46], [18, -54], [14, -62]], 1.4, 0.6]] };
      const T2 = { back: [[24, 4, 16, 8], [-20, 3, 16, 8], [2, -8, 18, 9], [-36, 9, 11, 6]], T: [[-8, -17, 14, 8], [12, -13, 14, 8], [-25, -8, 12, 7], [30, -5, 13, 7.5], [-3, -3, 14, 6.5], [-38, 2, 11, 6.5], [18, 4, 13, 6.5], [-22, 7, 12, 6], [38, 9, 10, 6], [-43, 14, 9, 5]],
        wood: [[[[1, -8], [6, -2], [15, 1.5]], 2.8, 0.8], [[[-2, -8], [-7, -2], [-14, 1]], 2.8, 0.8], [[[0, 2], [2, -13], [-4, -26], [-2, -38]], 5.8, 4], [[[-2, -36], [4, -47], [2, -57], [9, -70]], 3.4, 1.2], [[[-1, -35], [11, -44], [20, -52], [29, -68]], 3, 1], [[[-3, -36], [-15, -47], [-22, -53], [-34, -67]], 3, 1], [[[13, -46], [16, -56], [12, -66]], 1.4, 0.6], [[[-19, -50], [-19, -59], [-14, -68]], 1.4, 0.6]] };
      const T3 = { back: [[-10, 2, 11, 6], [11, 1, 11, 6]], T: [[2, -9, 11, 6], [-13, -4, 10, 5.5], [15, -4, 10, 5.5], [1, -1, 10, 5], [-17, 5, 8, 4.5], [13, 5, 9, 4.5]],
        wood: [[[[-1, -5], [-4, -1], [-9, 1]], 1.6, 0.6], [[[1, -5], [4, -1], [9, 0.6]], 1.6, 0.6], [[[0, 1], [1, -8], [-2, -16], [0, -23]], 3.2, 2.2], [[[0, -22], [-3, -30], [1, -36], [0, -46]], 2, 0.8], [[[0, -21], [-7, -27], [-11, -32], [-15, -42]], 1.7, 0.7], [[[0, -22], [7, -28], [11, -34], [15, -44]], 1.8, 0.7]] };
      P.bloomTree(q, 222, 143, { ...T3, cx: 222, cy: 90, seed: 5, n: 9 }); P.bloomTree(q, 34, 145, { ...T1, cx: 36, cy: 67, seed: 3, n: 17 }); P.bloomTree(q, 288, 145, { ...T2, cx: 286, cy: 62, seed: 11, n: 18 });
      g.drawImage(near, 0, 0); Explore.w4bfront = near;
      // 落花：樹底下一堆一堆，別的地方零零落落，路上也有幾片
      const petal = (x, y, i) => { x = Math.round(x); y = Math.round(y); if (y > 178) return; const on = off(x, y) < 0; px(g, x, y + 1, 2, 1, on ? '#9a98c0' : '#55806a'); px(g, x, y, i % 3 ? 2 : 3, 1, ['#ffffff', '#f6f4e8', '#ffffff', '#e6eef8', '#f8ecc0'][i % 5]); if (i % 4 === 0) dot(x + 1, y - 1, '#ffffff'); };
      const drift = (cx, cy, rx, ry, n, sd) => { for (let i = 0; i < n; i++) { const a = H(i, 1, sd) * 6.283, d = Math.pow(H(i, 2, sd), 0.8); petal(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, i); } };
      for (const [x, y, rx, ry, n] of [[36, 148, 34, 5, 54], [288, 148, 34, 5, 54], [224, 146, 18, 3, 26], [70, 172, 26, 4, 22], [262, 170, 24, 4, 22]]) drift(x, y, rx, ry, n, x);
      for (let i = 0; i < 60; i++) petal(H(i, 3, 9) * 318, 138 + H(i, 4, 9) * 41, i);
      for (const [x, y, k] of [[20, 154, 1], [58, 151, 0], [82, 165, 1], [182, 171, 1], [214, 152, 0], [274, 153, 1], [306, 151, 0], [244, 174, 1]]) { P.shadow(g, x + 1, y + 3, 5, 1.6, 0.5, '#34604e'); P.qiong(g, x, y, k); }
      // 一叢一叢的草，草尖沾著露水；路邊的往收邊石上靠
      const tuft = (x, y, h, tip) => { P.shadow(g, x + 1, y, h * 0.8, 1.8, 0.7, '#2c5a4c'); P.bladeTuft(g, x - 1, y, h * 0.8, '#4e8a68', { n: 8, seed: x + 7 }); P.bladeTuft(g, x, y + 1, h, '#a6d694', { n: 9, seed: x, tip }); };
      for (let i = 0; i < 22; i++) { const y = 139 + (i >> 1) * 3.7 + H(i, 1, 71) * 2, s = i & 1 ? 1 : -1; if (H(i, 2, 71) > 0.22 && y < 179) tuft(Math.round(160 + s * (half(y) + 1.5 + H(i, 3, 71) * 2)), Math.round(y), 2.6 + (y - 131) * 0.07 + H(i, 4, 71) * 2.4); }
      for (const [x, y, h] of [[6, 160, 9], [48, 159, 7], [64, 177, 11], [28, 178, 11], [94, 161, 8], [234, 164, 8], [260, 178, 11], [280, 166, 9], [314, 160, 8], [208, 157, 6], [240, 150, 5], [76, 150, 6], [112, 146, 4], [270, 157, 6], [88, 174, 9], [16, 168, 9], [46, 170, 8], [240, 176, 9], [292, 171, 8]]) if (off(x, y) > 4) { tuft(x, y, h, x % 4 === 0 ? '#ffffff' : null); for (let i = 0; i < 3; i++) { const a = Math.round(x + (i - 1) * h * 0.42 + H(i, x, 5)), b = Math.round(y - h * (0.5 + H(i, x, 6) * 0.36)); dot(a, b, '#ffffff'); dot(a, b + 1, '#a8e4ec'); } }
      for (let i = 0; i < 90; i++) { const x = Math.floor(H(i, 5, 17) * 320), y = Math.floor(140 + H(i, 6, 17) * 38); if (off(x, y) < 3) continue; dot(x, y, i % 3 ? '#d8f6f4' : '#ffffff'); dot(x, y + 1, '#5c9478'); if (i % 15 === 0) { px(g, x - 1, y, 3, 1, '#ffffff'); px(g, x, y - 1, 1, 3, '#ffffff'); } }
      // 右邊角落一盆剪下來插活的瓊花，盆子裂了一道
      P.shadow(g, 307, 177, 12, 2.6, 0.6, '#2c5a4c'); P.barkLimb(g, [[307, 166], [305, 158], [308, 151]], 1.1, 0.7, P.rampOf('#7a6456'), 4); P.barkLimb(g, [[306, 160], [301, 155]], 0.8, 0.6, P.rampOf('#7a6456'), 5);
      P.leafClumps(g, [[301, 154, 5, 3], [311, 156, 5, 3], [307, 149, 6, 3.6]], ['#16423e', '#235c4c', '#3a7e58', '#68a26a', '#b0d094'], 301); P.qiong(g, 306, 148, 1, '#16423e'); P.qiong(g, 312, 155, 0, '#16423e'); P.crackPot(g, 299, 177);
      P.crane(g, 184, 148, -1, 'stand'); P.crane(g, 252, 158, -1, 'feed');   // 站著的那隻在石板路上，不會被左邊的隊伍擋住
      return { L: [{ x: 220, y: 40, c: '#fff4d0', r: 34 }, { x: 34, y: 62, c: '#fffbe8', r: 14 }, { x: 288, y: 54, c: '#fffbe8', r: 14 }], fx: ['petals', 'sparkles'] };
    },

    // ---------- 沉鐵海溝 ----------
    // 兩邊的岩壁夾著一道溝，上面只剩一點點光；從看不見的地方垂下一條大鐵鍊，鍊子末端的四爪鐵錨栽在溝底，鏽得一塊紅一塊黑
    // 左邊 (126, 78) 那一塊水要空著：海眼在那裡睜開（art-08 的 FAR.gx4b）；鐵鍊在 x = 196，鐵箱的鎖在 (237, 148)
    gx4b(g, R) {
      const H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), ax = 196;
      const pal = ['#040a12', '#0a1826', '#12283a', '#1c3e54', '#2e6078', '#6cb0c4'], far = pal.map(c => P.mix(c, '#123248', 0.5));
      P.ditherGrad(g, 0, 180, ['#1a4a64', '#103048', '#0a1e30', '#050f1c', '#02050a']);
      P.seaRays(g, [[96, 16, 0.3, 128], [146, 10, 0.24, 104], [204, 19, 0.16, 122]], '#8ac8e8', 0.2);
      // 岩壁：後面一層淡、前面一層深，都往溝底斜進來
      const e = (y, a, k) => a + (N(y * 0.05, k, 5) - 0.5) * 26 + (N(y * 0.17, k, 6) - 0.5) * 9 + Math.max(0, y - 90) * 0.28;
      P.crag(g, { x0: 0, x1: 160, y1: 160, pal: far, seed: 81, lightX: 1, cw: 17, ch: 26, rim: 0.12, inside: (x, y) => x < e(y, 82, 1) && y > 14 + N(x * 0.09, 1, 7) * 16 }); P.crag(g, { x0: 200, x1: 320, y1: 160, pal: far, seed: 82, cw: 17, ch: 26, rim: 0.12, inside: (x, y) => 319 - x < e(y, 70, 4) && y > 22 + N(x * 0.09, 2, 7) * 16 });
      P.mistBand(g, 60, 150, '#2c6c88', 0.26, 'bell');
      P.crag(g, { x0: 0, x1: 120, y1: 160, pal, seed: 83, lightX: 1, cw: 14, ch: 22, rim: 0.2, inside: (x, y) => x < e(y, 40, 8) }); P.crag(g, { x0: 240, x1: 320, y1: 160, pal, seed: 84, cw: 14, ch: 22, rim: 0.2, inside: (x, y) => 319 - x < e(y, 34, 11) });
      for (const [x, y, w, h, s] of [[30, 34, 16, 13, 3], [46, 92, 14, 12, 5], [296, 46, 16, 14, 7], [280, 104, 13, 11, 9]]) P.seaHang(g, x, y, w, h, { c: '#1e5a5c', tip: '#58b8b0', seed: s, sway: 1.4 });
      P.seaBed(g, 154, '#1d4152', { hz: 130, seed: 6, net: 0.16, tone: (x, y) => -0.08 - Math.abs(x - 160) / 900 - (y - 154) / 300 });
      // 鐵：鏽斑一塊一塊的，稜上磨得發亮
      const IR = P.rampOf('#66503f'), RU = P.rampOf('#9a5430'), iron = (dim) => (t, u, v, x, y) => P.pick(N(x * 0.15, y * 0.15, 5) + (H(x, y, 6) - 0.5) * 0.18 > 0.59 ? RU : IR, cl(t * (1 - dim) + (N(x * 0.5, y * 0.5, 7) - 0.5) * 0.3), x, y);
      const chain = () => { for (let y = -5, k = 0; y < 82; y += 8, k++) { if (k & 1) { P.tube(g, [[ax, y - 1], [ax, y + 9]], () => 1.6, iron(0)); continue; } const o = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2; o.push([ax + Math.cos(a) * 3.4, y + 4.5 + Math.sin(a) * 5]); } P.tube(g, o, () => 1.5, iron(0)); } };
      // 錨爪：從錨底往外翻上來，末端是一片鏟子
      const claw = (d, w, h, r, dim) => {
        P.tube(g, [[ax, 149], [ax + d * w * 0.36, 151], [ax + d * w * 0.7, 146 - h * 0.08], [ax + d * w * 0.94, 146 - h * 0.44], [ax + d * w, 146 - h]], (u) => r * (1 - u * 0.5), iron(dim));
        const tx = ax + d * w, ty = 146 - h - 5, L = Math.round(r * 3.6); for (let j = 0; j < L; j++) { const q = j / L, hw = r * (q < 0.72 ? 0.3 + q * 1.6 : (1 - q) * 5.2), cx = tx - d * j * 0.12; for (let i = -Math.round(hw); i <= hw; i++) { const x = Math.round(cx + i), y = Math.round(ty + j); px(g, x, y, 1, 1, P.pick(N(x * 0.2, y * 0.2, 8) > 0.6 ? RU : IR, cl((i < 0 ? 0.74 : 0.36) * (1 - dim) + (Math.abs(i) < 0.6 ? 0.14 : 0) + (N(x * 0.5, y * 0.5, 9) - 0.5) * 0.2), x, y)); } }
      };
      const anchor = () => {
        claw(-1, 17, 24, 2.7, 0.42); claw(1, 17, 24, 2.7, 0.42);
        P.tube(g, [[ax, 95], [ax, 150]], (u) => 3.6 + u * 1.6, iron(0)); for (const [y, w] of [[104, 5], [140, 7]]) { px(g, ax - w, y, w * 2, 3, IR[1]); px(g, ax - w, y, w * 2 - 2, 1, IR[4]); }
        claw(-1, 34, 25, 4.4, 0); claw(1, 34, 25, 4.4, 0);
        P.tube(g, [[ax - 20, 101], [ax + 20, 97]], () => 2.4, iron(0)); for (const [x, y] of [[ax - 21, 101], [ax + 20, 97]]) P.tube(g, [[x - 1, y], [x + 1, y]], () => 3.4, iron(0));
        const o = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; o.push([ax + Math.cos(a) * 6.4, 89 + Math.sin(a) * 6.4]); } P.tube(g, o, () => 1.8, iron(0));
        for (const [x, y, w, h, s] of [[ax - 14, 103, 10, 12, 3], [ax + 13, 100, 9, 15, 5], [ax - 31, 126, 6, 13, 7], [ax + 24, 147, 8, 8, 9], [ax - 2, 143, 7, 9, 11]]) P.seaHang(g, x, y, w, h, { c: '#2a7466', tip: '#6cc8a8', seed: s, sway: 1.2 });
        for (let i = 0; i < 13; i++) { const x = Math.round(ax - 4 + H(i, 1, 21) * 7), y = Math.round(110 + H(i, 2, 21) * 36); px(g, x, y, 2, 2, '#a8b0a4'); px(g, x + 1, y + 1, 1, 1, '#2a2622'); }   // 藤壺
      };
      chain(); anchor();
      // 錨砸進溝底，推起來的一圈碎岩
      P.crag(g, { x0: 140, x1: 262, y0: 140, y1: 166, pal, seed: 85, cw: 9, ch: 7, rim: 0.3, inside: (x, y) => y > 150 + Math.pow(Math.abs(x - 198) / 56, 2) * 14 + (N(x * 0.16, 1, 4) - 0.5) * 7 && y < 165 - (N(x * 0.12, 3, 4) - 0.5) * 4 });
      // 鎖著的鐵箱：蓋子拱起來、包鐵條，只有鎖頭還發亮
      const BX = P.rampOf('#5e4632'), BD = P.rampOf('#6c6458'); px(g, 224, 161, 29, 1, '#03070c'); px(g, 228, 162, 20, 1, '#081420');
      for (let y = 139; y < 161; y++) for (let x = 223; x < 252; x++) { const lid = y < 147, cv = lid ? Math.pow(Math.abs(x - 237) / 14.5, 4) * 4 : 0; if (lid && y < 139 + cv) continue; const band = [225, 226, 227, 247, 248, 249].includes(x) || y === 147 || y === 160; px(g, x, y, 1, 1, P.pick(band ? BD : BX, cl((lid ? 0.82 - (y - 139) * 0.06 : 0.5 - (y - 147) * 0.018) - (x - 223) * 0.006 - (y === 148 ? 0.4 : 0) - (!band && (y - 147) % 4 === 0 ? 0.2 : 0) + (N(x * 0.2, y * 0.6, 12) - 0.5) * 0.3), x, y)); }
      P.ditherGlow(g, 237, 149, 9, '#e8b858', 0.4); px(g, 234, 146, 6, 6, '#c8a04c'); px(g, 234, 146, 6, 1, '#ffe8a0'); px(g, 234, 146, 1, 5, '#ffe8a0'); px(g, 236, 148, 2, 3, '#241c18');
      for (const [x, y, w] of [[36, 162, 28], [286, 164, 30], [152, 177, 22], [96, 178, 16]]) P.rock(g, x, y, w, 10, '#22405a');
      for (let i = 0; i < 12; i++) { const x = 262 + i * 4, y = 174 + Math.round(Math.sin(i * 0.7) * 2); if (i % 2) px(g, x, y, 4, 2, IR[1]), px(g, x, y, 4, 1, IR[4]); else { px(g, x, y - 1, 5, 4, IR[2]); px(g, x, y - 1, 4, 1, IR[5]); px(g, x + 1, y, 2, 1, '#060c14'); } }   // 斷掉的半截鐵鍊
      // 黑海參：趴在岩上，黑得發亮，一節一節
      const cuke = (x, y, d) => { for (let i = 0; i < 16; i++) { const u = i / 15, yy = y - Math.round(Math.sin(u * Math.PI) * 2), h = i < 2 || i > 13 ? 3 : 5, X = x + d * i; px(g, X, yy - h, 1, h, '#0c0e16'); px(g, X, yy - h, 1, 1, '#3c4a60'); px(g, X, yy - h + 1, 1, 1, i % 4 === 2 ? '#dce8f8' : '#5c6c88'); if (i % 3 === 1 && i > 1) px(g, X, yy - h - 1, 1, 1, '#7c8ca4'); } };
      for (const [x, y, d] of [[30, 154, 1], [292, 156, 1], [18, 62, 1], [30, 112, 1], [300, 82, -1], [288, 126, -1], [146, 170, 1]]) cuke(x, y, d);
      for (let i = 0; i < 34; i++) { const x = R() * 320, y = 20 + R() * 130; px(g, x, y, 1, 1, R() < 0.5 ? '#6ad8ff' : '#a8f0e0'); }
      return { L: [{ x: 150, y: 20, c: '#8ac8e8', r: 30 }, { x: 237, y: 148, c: '#c8a860', r: 8 }], fx: ['wispsBlue'] };
    },

    // ---------- 素影林 ----------
    // 白茫茫的一片，樹是白的、果子是白的，什麼東西底下都沒有影子（所以樹腳、桌腳只有霧，不畫影子）；林子中間一張石桌，兩只杯子一滿一空
    // 顏色跟著前後兩層的無鏡之境、無影之地：偏藍紫的白，只有白果、茶壺帶一點別的顏色
    // 正中 (160, 86) 那一團樹影會散開看到無鏡之境（art-08 的 FAR.jy4b），所以近的樹都站在兩邊；近的樹另外畫在一張（Explore.jy4bfront），那一團才知道哪裡被樹擋住
    jy4b(g, R) {
      const H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99);
      P.ditherGrad(g, 0, 118, ['#98a1c6', '#b2bad8', '#ccd3e8', '#e4e8f4', '#f4f6fc']);
      // 遠的兩排樹：只看得出樹幹、幾根粗枝和一團一團的樹冠，越遠越淡
      const tree = (x, base, h, bark, leaf, dens) => {
        const lean = (H(x, base, 1) - 0.5) * 12, bp = P.rampOf(bark, 0.7), w = Math.max(1.4, h * 0.042), mark = (t, u, v, X, Y, l) => P.pick(bp, cl(t * 0.66 + 0.3 + (N(X * 0.5, Y * 0.2, x) - 0.5) * 0.24 - (H(Math.floor(l / 3), x, 2) > 0.7 && Math.abs(v + 0.4 - H(Math.floor(l / 3), x, 3)) < 0.5 ? 0.2 : 0)), X, Y);
        P.tube(g, [[x - 2, base], [x + 1.5, base - h * 0.22], [x + lean * 0.3, base - h * 0.42], [x + lean, base - h * 0.66]], (u) => w * (1.25 - u * 0.7) + Math.max(0, 0.06 - u) * 30, mark);
        const tips = []; for (const [d, a, b] of [[-1, 0.46, 0.4], [1, 0.38, 0.36], [-1, 0.6, 0.22], [1, 0.58, 0.24]]) { const p0 = [x + lean * a * 0.8, base - h * a], p2 = [x + lean * 0.6 + d * h * b, base - h * (0.74 + (H(d, a * 10, x) - 0.5) * 0.1)]; P.tube(g, [p0, [p0[0] + (p2[0] - p0[0]) * 0.55, p0[1] + (p2[1] - p0[1]) * 0.4], p2], (u) => w * (0.62 - u * 0.36), mark); tips.push(p2); }
        const pal = [P.shade(leaf, -0.3), P.shade(leaf, -0.17), leaf, P.shade(leaf, 0.24), '#fdfdff'], blobs = [[x + lean, base - h * 0.9, h * 0.2, h * 0.1], [x + lean * 0.5 - h * 0.16, base - h * 0.96, h * 0.17, h * 0.09], [x + lean * 0.5 + h * 0.2, base - h * 0.93, h * 0.18, h * 0.09]];
        tips.forEach(([a, b], i) => blobs.push([a, b - h * 0.05, h * (0.15 + H(i, x, 4) * 0.05), h * (0.075 + H(i, x, 5) * 0.03)], [a * 0.6 + (x + lean) * 0.4, b - h * 0.12, h * 0.16, h * 0.08]));
        P.leafClumps(g, blobs.sort((a, b) => a[1] - b[1]), pal, x, dens);
      };
      for (let i = 0; i < 11; i++) tree(Math.round(6 + i * 31 + (H(i, 1, 7) - 0.5) * 12), 113, 42 + H(i, 2, 7) * 12, '#b6bed8', '#ccd3e8', 0.8);
      P.mistBand(g, 62, 114, '#ffffff', 0.44, 'bell');
      for (let i = 0; i < 9; i++) tree(Math.round(2 + i * 40 + (H(i, 3, 7) - 0.5) * 14), 119, 56 + H(i, 4, 7) * 16, '#a2abc8', '#ccd2e6', 1.35);
      P.mistBand(g, 84, 122, '#ffffff', 0.34, 'bell');
      // 地面：緩緩起伏的白地，迎光的那一面白、背光的那一面淡淡的藍紫，一道一道順著坡的細紋；沒有影子
      const GR = ['#c1c8de', '#cbd1e4', '#d5daea', '#dfe4f0', '#e9edf7', '#f6f8fe'], HL = new Float32Array(320 * 72), hill = (x, y) => HL[(P.clamp(Math.round(y), 110, 181) - 110) * 320 + P.clamp(Math.round(x), 0, 319)], top = (x) => 116 + Math.round((N(x * 0.03, 2, 12) - 0.5) * 5);
      for (let y = 110; y < 182; y++) for (let x = 0; x < 320; x++) { const k = (y - 84) / 96, wx = (x - 160) / k, z = 60 / k; HL[(y - 110) * 320 + x] = N(wx * 0.013 + 3, z * 0.042, 9) * 0.7 + N(wx * 0.034, z * 0.11, 10) * 0.3; }   // 每一格有多高
      for (let x = 0; x < 320; x++) for (let y = top(x); y < 180; y++) {
        const k = (y - 84) / 96, h = hill(x, y), sl = (hill(x + 3 * k, y) - hill(x - 3 * k, y)) * 3.4 + (hill(x, y + 2) - hill(x, y - 2)) * 1.7, line = Math.abs((h * 13 + 40) % 1 - 0.5) < 0.045 * (1 + k), wx = (x - 160) / k;
        px(g, x, y, 1, 1, P.pick(GR, cl(0.58 + Math.max(-0.2, sl + (h - 0.5) * 0.3) + (N(wx * 0.12, 60 / k * 0.7, 11) - 0.5) * 0.24 + (H(x >> 1, y, 14) - 0.5) * 0.12 - (line ? 0.16 : 0) + Math.max(0, 1 - (y - 116) / 10) * 0.2), x, y));
      }
      P.haze(g, 106, 134, '#ffffff', 0.6, { seed: 4, peak: 0.4 });
      // 近的四棵：橫紋、節疤、往兩邊抓的根
      const near = PX.canvas(320, 180), q = near.getContext('2d'), BARK = ['#7c84a4', '#949cba', '#aeb5ce', '#c8cee2', '#e2e6f3', '#fafbff'], LEAF = ['#a0a9c9', '#b9c2dc', '#d0d7ea', '#e9edf8', '#ffffff'], DIM = ['#a2abc9', '#afb8d3', '#bec6de', '#ced5e8', '#e0e5f2'];
      const WOOD = [[[[-2, -9], [-8, -3], [-19, 2]], 3.2, 0.8], [[[2, -9], [9, -3], [20, 1.5]], 3.2, 0.8], [[[0, 3], [2, -14], [-3, -30], [1, -46]], 6.2, 4.2], [[[-2, -5], [-5, 0], [-9, 4]], 2.4, 0.7], [[[2, -5], [5, 0.6], [10, 4.4]], 2.4, 0.7], [[[1, -44], [-8, -56], [-20, -64], [-36, -73]], 3.5, 1], [[[1, -44], [7, -58], [2, -72], [6, -90]], 3.5, 1], [[[1, -42], [14, -54], [26, -60], [42, -75]], 3.3, 1], [[[-13, -60], [-16, -72], [-12, -82]], 1.7, 0.6], [[[20, -57], [22, -70], [30, -82]], 1.7, 0.6], [[[-25, -67], [-37, -66], [-46, -60]], 1.3, 0.5], [[[31, -64], [42, -63], [50, -57]], 1.3, 0.5]];
      const CROWN = { back: [[-26, 6, 18, 9], [24, 3, 19, 9], [0, -8, 21, 10], [42, 8, 13, 8], [-42, 8, 12, 7]], T: [[7, -18, 17, 9], [-14, -14, 16, 9], [27, -10, 15, 8.5], [-33, -4, 15, 8.5], [1, -4, 16, 8], [42, -1, 14, 8], [-18, 6, 14, 7], [26, 7, 14, 7], [-44, 9, 11, 6.5], [48, 12, 11, 6]] };
      const fruit = (c, x, y, l) => { x = Math.round(x); y = Math.round(y); px(c, x, y - l, 1, l, BARK[1]); P.rows(c, x - 2, y, ['.wwy.', 'wwyyb', 'wyyyb', '.yyb.', '..b..'], { w: '#ffffff', y: '#fdf2d6', b: '#bcbccc' }); };
      for (const [x, base, s, f, sd] of [[92, 138, 0.78, 1, 5], [250, 138, 0.82, -1, 9], [26, 145, 1, -1, 3], [302, 145, 1.04, 1, 7]]) {
        const m = ([a, b]) => [a * f * s, b * s], z = ([a, b, p, r]) => [a * f * s, b * s, p * s, r * s];
        P.bloomTree(q, x, base, { seed: sd, n: 0, birch: true, bark: BARK, leaf: LEAF, dim: DIM, cx: x, cy: base - 84 * s, back: CROWN.back.map(z), T: CROWN.T.map(z).sort((a, b) => a[1] - b[1]), wood: WOOD.map(([pts, a, b]) => [pts.map(m), a * s, b * s]) });
        for (const [a, b, l] of [[-40, -70, 3], [-30, -64, 4], [-16, -66, 3], [18, -68, 4], [34, -64, 3], [46, -66, 4], [-47, -60, 2]]) fruit(q, x + (a * f + (H(a, sd, 3) - 0.5) * 6) * s, base + b * s + H(b, sd, 4) * 4, l);
      }
      g.drawImage(near, 0, 0); Explore.jy4bfront = near;
      P.haze(g, 130, 156, '#ffffff', 0.34, { seed: 8, peak: 0.5, sx: 0.016 });   // 樹腳邊的霧
      // 落葉和落瓣：順著坡一道一道積著，也都是白的
      const leaf = (x, y, i) => { x = Math.round(x); y = Math.round(y); if (y > 178) return; px(g, x, y, i % 3 ? 2 : 3, 1, i % 4 === 1 ? '#aab4d2' : '#ffffff'); if (i % 3 === 0) px(g, x + 1, y + 1, 2, 1, i % 2 ? '#c2cae0' : '#f4f6fd'); };
      for (const [x, y, rx, ry, n] of [[26, 150, 30, 3, 34], [92, 142, 22, 2.4, 24], [250, 142, 24, 2.4, 26], [302, 150, 30, 3, 34], [168, 170, 46, 3, 44], [60, 172, 40, 3.4, 40], [272, 171, 36, 3.4, 38], [128, 134, 26, 1.8, 18], [214, 131, 24, 1.8, 16]]) for (let i = 0; i < n; i++) { const a = H(i, 1, x) * 6.283, d = Math.pow(H(i, 2, x), 0.7), u = Math.cos(a) * d; leaf(x + u * rx, y + Math.sin(a) * ry * d + Math.sin(u * 2.6 + x) * 2, i); }
      for (let i = 0; i < 80; i++) leaf(H(i, 1, 13) * 316, 122 + H(i, 2, 13) * 56, i);
      for (const [x, y, h] of [[8, 162, 8], [44, 150, 5], [110, 144, 4], [74, 143, 4], [268, 144, 5], [234, 142, 4], [284, 152, 6], [314, 163, 9], [36, 177, 9], [288, 177, 8], [146, 168, 4], [190, 169, 4]]) P.tufts(g, [[x, y, 9, h]], ['#a9b3d0', '#b8c1da', '#ccd3e7', '#e6eaf6', '#ffffff'], x);
      jadeTea(g, 168, 147);
      // 掉在地上的白果，沒有影子
      for (const [x, y] of [[60, 160], [92, 172], [232, 170], [274, 160], [140, 175], [206, 176], [22, 174]]) P.rows(g, x - 3, y - 5, ['...ls..', '..bss..', '.wwwwb.', 'wwwwwyb', 'wwwwyyb', '.wyyyb.', '..bbb..'], { w: '#ffffff', y: '#fdf2d6', b: '#b4b4c8', s: '#8f97b4', l: '#e6eaf6' });
      return { L: [{ x: 178, y: 141, c: '#fff2d0', r: 9 }], fx: ['sparkles'] };   // 亮的是那一杯滿的茶
    },
  });
})();

;
// ===== [v93lava.js] 熔岩石魔（`lavagolem`）的新登場和位置：戰鬥時整個身體連血條往上 6 px（改 `BOSS57.T.lav… =====
// 用途：熔岩石魔（`lavagolem`）的新登場和位置：戰鬥時整個身體連血條往上 6 px（改 `BOSS57.T.lavagolem`，記在 `LIFT62.lavagolem`）；登場換成岩漿鼓起、往外噴散，石塊從下往上一塊一塊凝結（照身體的圖切成不規則的石塊，每塊什麼時候飛來、多燙都算好，由 `after93` 整張畫出來；這段時間 `S.tiles` 只用來把本體藏起來），最後全身冒岩漿，停在泡在岩漿裡的戰鬥姿勢（`ENTRY87.T.lavagolem`）；包 `Entry87.paint` 在身體上疊每一格的熱度；新聲音 `x_lavaerupt93`、`x_lavagush93`、`x_rockform93`、`x_rockclack93`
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
  const p0 = Layers.below('Entry87.paint', 'v93lava', Entry87);
  Layers.add('Entry87.paint', 'v93lava', function (g, di0, a, C, tg) {
    const T = C && C.T;
    if (T && T.pre93) { try { T.pre93(C, a); } catch (e) { Dbg.err(e); } }
    const out = p0.apply(this, arguments);
    if (T && T.after93 && C.S && C.S.show) {
      const raw0 = Entry87.raw;
      Entry87.raw = true;
      g.save();
      try { T.after93(g, di0, a, C, tg); } catch (e) { Dbg.err(e); }
      finally { g.restore(); Entry87.raw = raw0; }
    }
    return out;
  }, Entry87);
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
  const N = 16;                                             // 石塊的數目（貼圖切成 N×N 塊，形狀不規則）
  const SURF = 20.6;                                        // lava57 的岩漿面（設計座標，24 格為準）
  const RAMP = ['#4a1008', '#8a220a', '#c23c0e', '#ee6414', '#ff9628', '#ffc84e', '#ffec98', '#fffbe0'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));   // 石頭從暗紅燒到發白

  // 設計座標 → 畫面座標
  const D = (B, u, v) => [B.cx - B.w / 2 + u * B.w / 24, B.ft - B.w + v * B.w / 24];
  const lavaY = (B) => D(B, 0, SURF)[1];

  // 石塊的形狀：貼圖分成 N×N 格，每格裡隨便放一個點，像素歸最近的點，切出來就是大小不一的石塊（跟牠身上的岩塊一樣）。
  // lab 是每個像素屬於哪一塊，edge 是石塊的邊（1 左上邊、2 右下邊）
  const SHAPE = {};
  function shape(iw, ih) {
    const key = iw + 'x' + ih; if (SHAPE[key]) return SHAPE[key];
    const rnd = K.sr(248), w = iw / N, h = ih / N, sx = [], sy = [], lab = new Uint8Array(iw * ih), edge = new Uint8Array(iw * ih);
    for (let k = 0; k < N * N; k++) { sx.push(((k % N) + 0.12 + rnd() * 0.76) * w); sy.push((((k / N) | 0) + 0.12 + rnd() * 0.76) * h); }
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) {
      const gx = Math.min(N - 1, (x / w) | 0), gy = Math.min(N - 1, (y / h) | 0); let bd = 1e9, bk = 0;
      for (let j = Math.max(0, gy - 1); j <= Math.min(N - 1, gy + 1); j++) for (let i = Math.max(0, gx - 1); i <= Math.min(N - 1, gx + 1); i++) {
        const k = j * N + i, dx = x + 0.5 - sx[k], dy = (y + 0.5 - sy[k]) * 1.15, d = dx * dx + dy * dy; if (d < bd) { bd = d; bk = k; }
      }
      lab[y * iw + x] = bk;
    }
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) {
      const p = y * iw + x, k = lab[p];
      edge[p] = (x + 1 < iw && lab[p + 1] !== k) || (y + 1 < ih && lab[p + iw] !== k) ? 2 : (x && lab[p - 1] !== k) || (y && lab[p - iw] !== k) ? 1 : 0;
    }
    return (SHAPE[key] = { lab, edge });
  }
  // 每張貼圖：哪些石塊有東西、每一塊的中心、身上的點（冒岩漿用）
  const INF = new WeakMap();
  function info(img) {
    let o = INF.get(img);
    if (o) return o;
    const iw = img.width, ih = img.height, S = shape(iw, ih), n = new Uint32Array(N * N);
    o = { iw, ih, S, on: new Uint8Array(N * N), list: [], pts: [], cx: new Float32Array(N * N), cy: new Float32Array(N * N), d: null, y0: ih, y1: 0 };
    try { o.d = img.getContext('2d').getImageData(0, 0, iw, ih).data; } catch (e) { Dbg.err(e, 'v93lava'); }
    const d = o.d;
    if (d) for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 255) d[i + 3] = 0;   // 外圈的光不是石頭，成形以後才看得到
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) {
      if (d && !d[(y * iw + x) * 4 + 3]) continue;
      const k = S.lab[y * iw + x]; n[k]++; o.cx[k] += x; o.cy[k] += y;
      if (d && x % 3 === 0 && y % 3 === 0) o.pts.push([x, y]);
    }
    for (let k = 0; k < N * N; k++) if (n[k] >= 3) { o.cx[k] /= n[k]; o.cy[k] /= n[k]; o.on[k] = 1; o.list.push(k); o.y0 = Math.min(o.y0, o.cy[k]); o.y1 = Math.max(o.y1, o.cy[k]); }
    INF.set(img, o);
    return o;
  }
  // 每一格什麼時候開始凝結：由下（岩漿面）往上，加一點亂差；第一次畫的時候算好，之後不再變
  function times(C, inf) {
    if (C.ti93) return C.ti93;
    const rnd = K.sr(93), ti = new Float32Array(N * N), sd = new Float32Array(N * N), span = Math.max(1, inf.y1 - inf.y0);
    for (let k = 0; k < N * N; k++) {
      const u = K.cl((inf.y1 - (inf.on[k] ? inf.cy[k] : ((k / N | 0) + 0.5) * inf.ih / N)) / span);
      ti[k] = F0 + u * SPAN + (rnd() - 0.5) * JIT;
      sd[k] = rnd() < 0.5 ? -1 : 1;
    }
    C.sd93 = sd; C.sp93 = new Uint8Array(N * N); C.ld93 = new Uint8Array(N * N);
    return (C.ti93 = ti);
  }
  // 這一刻石塊偏了多少：null 是還沒出來，[0, 0] 是已經卡上去
  const SET = [0, 0];
  function tileAt(C, k, t) {
    const t0 = C.ti93[k];
    if (t < t0) return null;
    const q = (t - t0) / RISE;
    if (q >= 1) return SET;
    const e = K.out(q);
    return [(1 - e) * C.sd93[k] * 4, (1 - e) * 16];
  }
  // 石塊的熱度（1 剛凝好、0 冷了）；slow 大的冷得慢，石縫用
  function tileHeat(C, k, t, slow = 1) {
    const t0 = C.ti93[k];
    if (t < t0) return 0;
    const u = (t - t0 - RISE) / (COOL * slow);
    return u <= 0 ? 1 : Math.max(0, 1 - u);
  }
  function bodyHeat(t) {
    if (t < BUILD) return 0;
    if (t < HIT) return 0.8 * K.ease(seg(t, BUILD, HIT)) * (0.8 + 0.2 * Math.sin(t * 46));
    if (t < HIT + 0.1) return 1;
    return 1 - K.out(seg(t, HIT + 0.08, HIT + 0.7));
  }
  // 這一刻的石塊和熱度，一格一格算顏色（不用半透明的方塊疊）：剛凝好的石塊發白，慢慢冷成橘、暗紅、石頭色，石縫最後才暗下來。
  // 熱度分成 10 段，石頭本來的明暗還看得出來；還在往上冒的石塊疊在前面，右下邊留一道暗線
  let CV = null;
  function hotPic(C, inf, t, bh) {
    const { iw, ih, d, S } = inf; if (!d) return null;
    if (!CV || CV.width !== iw || CV.height !== ih) { CV = document.createElement('canvas'); CV.width = iw; CV.height = ih; }
    const x = CV.getContext('2d'), im = x.createImageData(iw, ih), o = im.data, build = t < BUILD, r = C.rc93 ? C.rc93[2] / iw : 1, M = N * N;
    const st = new Uint8Array(M), ox = new Int16Array(M), oy = new Int16Array(M), ht = new Float32Array(M), hs = new Float32Array(M), step = (h) => Math.round(h * 10) / 10;
    let fly = 0;
    for (const k of inf.list) {
      const at = build ? tileAt(C, k, t) : SET; if (!at) continue;
      st[k] = at === SET ? 1 : 2; if (st[k] === 2) fly++;
      ox[k] = Math.round(at[0] / r); oy[k] = Math.round(at[1] / r);
      ht[k] = step(Math.max(build ? tileHeat(C, k, t) : 0, bh)); hs[k] = step(Math.max(build ? tileHeat(C, k, t, 2.2) : 0, Math.min(1, bh * 1.3)));
    }
    for (let pass = 1; pass <= (fly ? 2 : 1); pass++) for (let y = 0, p = 0; y < ih; y++) for (let i = 0; i < iw; i++, p++) {
      const k = S.lab[p], q = p * 4; if (st[k] !== pass || !d[q + 3]) continue;
      const X = i + ox[k], Y = y + oy[k]; if (X < 0 || Y < 0 || X >= iw || Y >= ih) continue;
      const ed = S.edge[p], h = ed ? hs[k] : ht[k], z = (Y * iw + X) * 4, L = (d[q] * 0.3 + d[q + 1] * 0.6 + d[q + 2] * 0.1) / 255;
      let m = Math.min(1, h * 1.7), n = h * 6.6 + (L - 0.4) * 2.6 - 0.4;
      if (pass === 2) n += ed === 2 ? -3.4 : ed ? 0.8 : -0.5; else if (ed) n += 0.7;
      const c = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.round(n)))];
      if (m < 0.06) m = 0;
      for (let j = 0; j < 3; j++) { const v = d[q + j] + (c[j] - d[q + j]) * m; o[z + j] = m < 1 && v < d[q + j] && L > 0.55 ? d[q + j] : v; }
      o[z + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return CV;
  }
  // 畫面上某一塊石頭的中心
  function tileXY(C, k) {
    const r = C.rc93, inf = C.inf93;
    return [r[0] + inf.cx[k] * r[2] / inf.iw, r[1] + inf.cy[k] * r[3] / inf.ih];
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
        S.tiles = { cols: 1, rows: 1, f: () => ({ a: 0 }) };   // 本體先不畫，after93 一塊一塊畫
      } else if (t < HIT) S.dx = Math.round(Math.sin(t * 55));   // 燒紅的時候整隻在抖
      return S;
    },
    // 畫石塊和熱度（成形之前本體由這裡一塊一塊畫；成形之後蓋在本體上面）
    after93(g, di0, a, C, tg) {
      const S = C.S || {}, t = C.te, bh = bodyHeat(t);
      if (!C.inf93 || !C.ti93 || t >= DUR || (bh <= 0.01 && t > BUILD)) return;
      let img = a[0];
      if (S.pose) { const p = Entry87.poseImg(C, tg.size, S.pose); if (p) img = p; }
      const pic = hotPic(C, info(img), t, bh); if (!pic) return;
      if (S.clip) { g.beginPath(); S.clip(g, C.B); g.clip(); }
      g.translate(S.dx || 0, S.dy || 0);
      di0.call(g, pic, 0, 0, pic.width, pic.height, a[5], a[6], a[7], a[8]);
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

;
// ===== [v93entry.js] 其他頭目登場加強：天狼星獸滿天流星墜落、流霞蛟王從粉色迷霧裡現身再被一陣風吹散、玄霜木后從暴風雪裡現身、雷閣舊主幾十… =====
// 用途：其他頭目登場加強：天狼星獸滿天流星墜落、流霞蛟王從粉色迷霧裡現身再被一陣風吹散、玄霜木后從暴風雪裡現身、雷閣舊主幾十道雷、無名劍魄劍雨變多（直接換掉 `ENTRY87.T` 裡這幾隻）；其餘頭目（不含 `_default`、`_elite`）震動、粒子、現身那一下的衝擊波和光芒加強一點（包各自的 `tick/onHit/front`，`_v93` 記號）；新聲音 `x_meteor93`、`x_gust93`、`x_blizzard93`
// ============================================================
//  v93：頭目登場再加強
//  ・天狼星獸：夜空暗下來、滿天星星亮起，一大片流星接連砸下來（有的半空燒完），最後最大的一顆正正砸中，天狼在星光裡站起來
//  ・流霞蛟王：一大片粉白的濃霧漫進來，霧裡隱約看得到蛟王的影子和兩點眼光；牠一甩身，一陣風從牠身上往外颳，
//    把霧整片吹散，蛟王現身（戰鬥時繞著牠的仙霧還在）
//  ・玄霜木后：暴風雪越颳越大，畫面整片發白，雪在牠的位置捲成漩渦，暴風雪裡浮出一個白色的樹影，
//    暴風雪往外一炸，冰晶四濺，木后現身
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
      g.fillStyle = `rgba(${col},${(a / 3).toFixed(3)})`;
      for (const q of [1, 0.7, 0.4]) {   // 分三段疊亮，越往外越淡；一圈光芒併成一筆填
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const an = i / n * 6.2832 + (rot || 0), L = len * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.7 + 1))) * q;
          g.moveTo(x, y); g.lineTo(x + Math.cos(an - 0.05) * L, y + Math.sin(an - 0.05) * L); g.lineTo(x + Math.cos(an + 0.05) * L, y + Math.sin(an + 0.05) * L); g.closePath();
        }
        g.fill();
      }
    } finally { g.restore(); }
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
        if (wind > 120) Entry201.flake(g, x, y, wind * sp * sl, -fall * sp * sl, big ? 2 : 1);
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
    const eye = (B) => { if (B.at.eyes) return B.at.eyes[0]; const m = B.mouth || [B.hx - 50, B.hy - 20]; return [m[0] + 16, m[1] - 22]; };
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
        Entry201.mist(g, 'xia', () => FOG.map((f) => { const [x, y, r, a] = fogAt(f, t, B); return [x, y, r, r, a]; }), '246,236,250');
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
  //  玄霜木后：暴風雪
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
        Entry201.mist(g, 'snow', () => [0, 1, 2, 3, 4].map((i) => [((420 - (t * (260 + i * 40) + i * 90) % 520)) - 50, 30 + i * 32, 66, 22, 0.38 * d]), '255,255,255');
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
        Entry201.ceiling(g, t, 0.95 * d, 0.4 * L); CLOUD.forEach(([x0, y, rx, ry], i) => Entry201.cloud(g, ((x0 + t * 22) % 380) - 30, y, rx, ry, i, 0.9 * d, 0.5 * L));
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
      } catch (e) { Dbg.err(e); }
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

;
// ===== [v93entry2.js] 頭目登場加強第二批：破陣鬼將黑霧加很多（霧柱、貼地黑霧、霧裡先亮紅眼）、九霄鸞鳥改成火漩渦登場（前半圈畫在身前、後半… =====
// 用途：頭目登場加強第二批：破陣鬼將黑霧加很多（霧柱、貼地黑霧、霧裡先亮紅眼）、九霄鸞鳥改成火漩渦登場（前半圈畫在身前、後半圈畫在身後）、隕星天狗的裂縫重畫成撕開的鋸齒形，一開始就撕在身後右上方，天狗從那裡跳出來、畫在裂縫前面，裂縫不移動；玄溟巨鰲的大漩渦（水環、旋臂、白沫、往外擴散的波紋）、冥河擺渡人改陰森（褪色、鬼火、紙錢、霧裡伸出的手、燈火熄滅時一次次逼近）、畫戟戰魂拖地和頓地的碎石（鸞鳥、天狗、巨鰲、擺渡人整套換掉 `ENTRY87.T`，鬼將、畫戟包原本的，`_v93b` 記號）；隕星天狗戰鬥中身後的裂縫也換成同一種：設 `BOSS57.rift93` 讓 v57beast.js 的 `hound57` 貼圖不畫原本的裂隙，改由 `BOSS57.fx.meteorhound` 在身後那一層畫；新聲音 `x_firevortex93`、`x_whirlpool93`、`x_ghost93`、`x_rubble93`；放在 index.html 最後（v93entry.js 之後）
// ============================================================
//  v93：頭目登場再加強（第二批）
//  ・破陣鬼將：黑霧多很多。畫面暗下來，黑霧從地上一團團湧起、繞著鬼將轉成一大柱，地面爬滿往前滾的黑霧，
//    霧裡先亮起一對紅眼，鬼將再從霧裡走出來，現身時黑霧整片往外炸開
//  ・九霄鸞鳥：改成火漩渦登場。天色轉成黃昏，地上捲起一道火旋風，越轉越高、越轉越粗（前半圈畫在鸞鳥前面、
//    後半圈畫在後面），火星沿著漩渦往上盤旋，漩渦裡看得到鸞鳥的影子，最後火漩渦往外炸開，鸞鳥展翅現身
//  ・隕星天狗：裂縫重畫成撕開的鋸齒形，邊緣有紫光和細細的電絲，裡面是轉動的星雲和往外飛的星星；
//    裂縫一開始就撕在牠身後右上方（戰鬥中那道裂縫的位置），天狗從那道裂縫裡由小變大跳出來、落到原地，
//    整隻畫在裂縫前面，不再被裂縫擋住；裂縫一直留在原地不動
//  ・隕星天狗戰鬥中身後的裂縫也換成同一種（會動，裡面有被咬過的金月亮）：打開 BOSS57.rift93，
//    v57beast.js 的貼圖就不畫原本那道裂隙，改由 BOSS57.fx.meteorhound 在身後那一層畫；天狗倒下時跟著淡掉
//  ・玄溟巨鰲：漩渦整個重畫。海面變暗，捲起一個又大又深的漩渦：一圈圈往裡流的水環、六條越往裡越細的浪花旋臂、
//    沿著旋臂往中間流的白沫、外圈隆起的浪頭，漩渦越轉越快，水波紋一圈圈往外擴散；巨鰲浮上來時三道大波紋接連盪開
//  ・冥河擺渡人：陰森一點。畫面褪色發青、四周暗下來，鬼火一盞盞亮起，紙錢飄落，地上爬著冷霧，
//    一隻隻蒼白的手從霧裡伸出來亂抓；燈火熄滅幾次，每次亮起來擺渡人都離得更近，最後一次全黑時只看得到牠的眼光，
//    鬼火全部被吸進燈裡，擺渡人現身
//  ・畫戟戰魂：衝進來時長戟拖地刮起一路碎石；長戟頓地時地面裂開，大小石塊往四周飛散、彈跳，塵土往兩邊捲，
//    隔一下再震起第二波碎石
//  ・新的合成音效：火漩渦（x_firevortex93）、漩渦水聲（x_whirlpool93）、鬼哭（x_ghost93）、碎石四散（x_rubble93）
//  （鸞鳥、天狗、巨鰲、擺渡人整套換掉；鬼將、畫戟在原本的登場上再加。載入在 v93entry.js 後面）
// ============================================================
(function () {
  if (typeof ENTRY87 === 'undefined' || typeof Entry87 === 'undefined' || typeof K87 === 'undefined' || typeof P87 === 'undefined') return;
  const T = ENTRY87.T, K = K87, seg = K.seg, add = (o) => Entry87.add(o);

  // ---------- 共用的畫法 ----------
  const sortBy = (a, f) => { a.sort((p, q) => f(p) - f(q)); return a; };

  // ============================================================
  //  破陣鬼將：黑霧
  // ============================================================
  if (T.wargeneral && !T.wargeneral._v93b) {
    const S = T.wargeneral, HIT = S.hit || 1.5;
    S._v93b = true;
    S.dur = Math.max(S.dur || 2.3, 2.5);
    // 繞著鬼將轉的黑霧團
    const COL = (() => { const r = K.sr(4711), a = []; for (let i = 0; i < 24; i++) a.push({ an: r() * 6.2832, rr: 0.12 + r() * 0.42, h: r(), r: 20 + r() * 24, sp: (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), t0: r() * 0.7, ph: r() * 6.2832 }); return a; })();
    // 貼地往前滾的黑霧
    const GND = (() => { const r = K.sr(4712), a = []; for (let i = 0; i < 18; i++) a.push({ x: 84 + r() * 250, y: r() * 8, r: 16 + r() * 14, sp: 10 + r() * 22, t0: 0.05 + r() * 0.6, ph: r() * 6.2832 }); return sortBy(a, (o) => -o.x); })();
    const out = (t) => K.inn(seg(t, HIT - 0.05, HIT + 0.65));
    const colAt = (c, t, B) => {
      const k = out(t), an = c.an + t * c.sp, rad = B.w * c.rr * (1 + k * 2.4);
      const up = K.out(seg(t, c.t0 * 0.6, c.t0 * 0.6 + 1.0));
      const x = B.cx + Math.cos(an) * rad, y = B.ft - 8 - c.h * B.h * 0.92 * up + Math.sin(an) * rad * 0.3 + Math.sin(t * 2 + c.ph) * 3;
      const a = 0.85 * seg(t, c.t0, c.t0 + 0.45) * (1 - seg(t, HIT + 0.1, HIT + 0.85));
      return [x, y, c.r * (0.6 + 0.4 * up) * (1 + 0.6 * k), a];
    };
    const eyes = (B) => { if (B.at.eyes) return B.at.eyes; const m = B.mouth || [B.cx, B.top + 30]; return [[m[0] - 4, m[1] - 2], [m[0] + 3, m[1] - 2]]; };
    S.scr = function (g, C, t) {
      const d = seg(t, 0, 0.5) * (1 - seg(t, HIT + 0.3, 2.4));
      if (d <= 0.01) return;
      g.fillStyle = `rgba(6,2,4,${(0.2 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
      const gr = g.createRadialGradient(190, 110, 60, 190, 110, 210);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${(0.6 * d).toFixed(3)})`);
      g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
    };
    const bk0 = S.back;
    S.back = function (g, C, t, B) {
      const o = bk0 ? bk0.apply(this, arguments) : undefined;
      const a = seg(t, 0, 0.5) * (1 - seg(t, HIT + 0.2, HIT + 0.9));
      P87.glow(g, B.cx, B.cy + 10, B.w * 0.55, '150,24,12', 0.3 * a * (0.75 + 0.25 * Math.sin(t * 11)));
      // 外圈一層暗紅灰（讓黑霧在暗的背景上也看得出輪廓），裡面再疊黑的
      Entry201.mist(g, 'war', () => COL.map((c) => { const [x, y, r, al] = colAt(c, t, B); return [x, y, r, r, al]; }), '6,3,4', [1.25, 0.45, '70,34,30']);
      return o;
    };
    const fr0 = S.front;
    S.front = function (g, C, t, B) {
      // 霧裡先亮起一對紅眼
      if (t > 0.45 && t < 1.15) {
        const a = seg(t, 0.45, 0.6) * (1 - seg(t, 0.95, 1.15)) * (Math.sin(t * 7) > -0.9 ? 1 : 0.15);
        for (const [x, y] of eyes(B)) { P87.glow(g, x, y, 11, '255,30,10', 0.95 * a); P87.glow(g, x, y, 4, '255,180,120', a); g.save(); try { g.globalAlpha *= a; g.fillStyle = '#fff0d0'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); } finally { g.restore(); } }
      }
      g.save();
      try {
        // 蓋在鬼將身上的黑霧，牠走出來時慢慢散開
        const va = 0.65 * seg(t, 0.2, 0.6) * (1 - seg(t, 1.0, HIT + 0.15));
        if (va > 0.01) Entry201.mist(g, 'warIn', () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const an = i * 0.7 + t * 0.6 * (i % 2 ? 1 : -1), r = 22 + (i % 3) * 6; return [B.cx + Math.cos(an) * B.w * 0.18, B.cy + 4 + Math.sin(an * 1.3) * B.h * 0.28, r, r, va]; }), '8,4,6');
        // 地上往前滾的黑霧
        const k = out(t), L = GND.map((f) => {
          const roll = 70 * (1 - K.out(seg(t, f.t0, f.t0 + 1.2)));
          let x = f.x + roll - t * f.sp + Math.sin(t * 1.5 + f.ph) * 4;
          if (k > 0) x += (x < B.cx ? -1 : 1) * k * 90;
          return [x, B.ft - 2 + f.y, f.r * 2.6, f.r * 0.62, 0.8 * seg(t, f.t0, f.t0 + 0.5) * (1 - seg(t, HIT + 0.35, 2.45))];
        });
        Entry201.mist(g, 'warFoot', () => L, '6,3,4', [1.24, 0.4, '70,34,30']);
      } finally { g.restore(); }
      return fr0 ? fr0.apply(this, arguments) : undefined;
    };
    const tk0 = S.tick;
    S.tick = function (C, t, dt, B) {
      const o = tk0 ? tk0.apply(this, arguments) : undefined;
      if (t > 0.05 && t < HIT) {
        P87.n(36, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.3, B.w * 0.3), y: B.ft - K.rr(0, 10), vx: K.rr(-10, 10), vy: -K.rr(30, 60), life: K.rr(1.2, 1.9), s: K.rr(6, 10), grow: 0.9, c: K.pick(['#080406', '#120a0a', '#1c1010']), a: 0.7, back: Math.random() < 0.6 }));
        P87.n(14, dt, () => add({ k: 'smoke', x: B.cx + K.rr(-B.w * 0.2, B.w * 0.4), y: B.ft - K.rr(0, 4), vx: -K.rr(40, 80), vy: -K.rr(0, 6), drag: 0.4, life: K.rr(1.4, 2.0), s: K.rr(5, 8), grow: 1.2, c: '#0a0606', a: 0.6 }));
        if (t > 0.5) P87.n(10, dt, () => add({ k: 'px', x: B.cx + K.rr(-B.w * 0.35, B.w * 0.35), y: B.ft - K.rr(0, B.h * 0.8), vy: -K.rr(10, 30), life: 0.7, s: 1, c: K.pick(['#ff4020', '#ff8040']), add: true }));
      }
      return o;
    };
    // 現身那一下整個換掉（原本的黑煙從正中間冒出來，會擠成一顆黑球）：黑霧從身體四周往外炸開
    S.onHit = function (C, B) {
      for (let i = 0; i < 40; i++) {
        const an = Math.random() * 6.2832, r0 = B.w * K.rr(0.2, 0.34), v = K.rr(70, 180);
        add({ k: 'smoke', x: B.cx + Math.cos(an) * r0, y: B.cy + 6 + Math.sin(an) * r0 * 0.8, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.55, drag: 1.8, life: K.rr(0.8, 1.3), s: K.rr(7, 12), grow: 1.1, c: K.pick(['#080406', '#140c0c', '#2a1614']), a: 0.62, back: Math.random() < 0.5 });
      }
      for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) add({ k: 'smoke', x: B.cx + sd * B.w * 0.25, y: B.ft - 3, vx: sd * K.rr(90, 200), vy: -K.rr(0, 10), drag: 1.6, life: K.rr(0.8, 1.2), s: K.rr(6, 9), grow: 1.3, c: '#0a0606', a: 0.65 });
      for (let i = 0; i < 24; i++) { const an = Math.random() * 6.2832, v = K.rr(60, 160); add({ k: 'px', x: B.cx, y: B.cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, drag: 1.5, life: 0.6, s: 1, c: K.pick(['#ff4020', '#ff9050']), add: true }); }
      P87.ring(B.hx, B.hy, B.w * 1.25, 'rgba(255,120,90,0.85)', 0.6, 0.55, 2);
      P87.ring(B.cx, B.ft - 2, B.w * 1.3, 'rgba(160,30,20,0.8)', 0.6, 0.3, 2);
      add({ k: 'glow', x: B.hx, y: B.hy, s: B.w * 0.5, c: '255,110,80', life: 0.4, add: true });
    };
  }

  // ============================================================
  //  九霄鸞鳥：火漩渦
  // ============================================================
  {
    const V0 = 0.12, HIT = 1.5, ROAR = 1.62, NR = 16;
    const grow = (t) => 0.28 + 0.72 * K.out(seg(t, V0, 1.05));
    const blow = (t) => K.out(seg(t, HIT, HIT + 0.35));
    const vA = (t) => seg(t, V0, 0.45) * (1 - seg(t, HIT, HIT + 0.3));
    const axis = (B, u, t) => [B.hx + (Math.sin(t * 3 + u * 5) * 6 + Math.sin(t * 7.3 + u * 11) * 3) * u, B.ft - 2 - (B.ft + 14) * u];
    const ringR = (u, t, B) => B.w * (0.15 + 0.3 * u) * grow(t) * (1 + 0.1 * Math.sin(t * 8 + u * 13)) * (1 + 2.2 * blow(t));
    const RC = ['255,244,190', '255,200,90', '255,140,40', '240,80,20'];
    const colU = (u) => RC[Math.min(3, Math.floor(u * 4))];
    // 由下往上長出來：u 那一層什麼時候出現
    const vis = (u, t) => seg(t, V0 + u * 0.4, V0 + u * 0.4 + 0.22);
    function rings(g, t, B, front) {
      const a = vA(t);
      if (a <= 0.01) return;
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < NR; i++) {
          const u = i / (NR - 1), v = vis(u, t);
          if (v <= 0.01) continue;
          const [x, y] = axis(B, u, t), r = ringR(u, t, B), ry = r * 0.28, rot = t * (7 + u * 4) + i * 0.9, col = colU(u);
          for (let s = 0; s < 3; s++) {
            const a0 = rot + s * 2.094 + 0.4 * Math.sin(i * 2.3 + s), a1 = a0 + 0.9 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 + i * 1.7 + s * 2));
            Entry201.arc(g, x, y, r, ry, a0, a1, front ? 1 : -1, [[5, `rgba(${col},${(0.28 * a * v).toFixed(3)})`], [2, `rgba(${col},${(0.95 * a * v).toFixed(3)})`]]);
          }
        }
      } finally { g.restore(); }
    }
    T.luanbird = {
      _v93: true, _v93b: true,
      dur: 2.6, hit: HIT, roar: ROAR, shake: 0.6, flash: '255,200,120', flashA: 0.38,
      snd: [[0, 'x_firewave'], [V0, 'x_firevortex93'], [0.8, 'x_firewave'], [HIT, 'x_boomfire'], [HIT + 0.02, 'x_boomdeep'], [ROAR, 'x_shimmer']],
      // 天色轉成黃昏
      scr(g, C, t) {
        const d = seg(t, 0, 0.45) * (1 - seg(t, HIT + 0.2, 2.5));
        if (d <= 0.01) return;
        const gr = g.createLinearGradient(0, 0, 0, 160);
        gr.addColorStop(0, `rgba(255,90,20,${(0.38 * d).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,90,20,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 320, 160);
        g.fillStyle = `rgba(50,8,0,${(0.14 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
      },
      back(g, C, t, B) {
        const a = vA(t);
        if (a <= 0.01) return;
        // 地上的火光和漩渦裡的火柱
        P87.glow(g, B.hx, B.ft - 6, B.w * 0.8, '255,110,30', 0.5 * a);
        g.save();
        try {
          g.globalCompositeOperation = 'lighter';
          g.beginPath();
          for (let i = 0; i <= 12; i++) { const u = i / 12, [x, y] = axis(B, u, t), r = ringR(u, t, B) * vis(u, t); if (i) g.lineTo(x + r, y); else g.moveTo(x + r, y); }
          for (let i = 12; i >= 0; i--) { const u = i / 12, [x, y] = axis(B, u, t), r = ringR(u, t, B) * vis(u, t); g.lineTo(x - r, y); }
          g.closePath();
          const gr = g.createLinearGradient(0, B.ft, 0, 0);
          gr.addColorStop(0, `rgba(255,220,120,${(0.32 * a).toFixed(3)})`); gr.addColorStop(0.5, `rgba(255,120,40,${(0.22 * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(200,40,10,0)');
          g.fillStyle = gr; g.fill();
        } finally { g.restore(); }
        P87.glow(g, B.hx, B.hy, B.w * 0.5, '255,150,50', 0.3 * a);
        rings(g, t, B, false);
      },
      front(g, C, t, B) { rings(g, t, B, true); },
      move(C, t, B) {
        if (t < 0.6) return { show: false };
        if (t < HIT) { const s = 0.82 + 0.04 * seg(t, 0.6, HIT); return { show: true, sx: s, sy: s, dy: Math.sin(t * 4) * 2, a: 0.2 + 0.45 * seg(t, 0.6, 1.3), tint: ['#ff6a10', 0.92] }; }
        const s = 0.86 + 0.14 * K.back(seg(t, HIT, HIT + 0.32));
        return { show: true, sx: s, sy: s, tint: ['#fff0c0', 1 - seg(t, HIT, HIT + 0.55)], pose: K.pz(t, ROAR) };
      },
      tick(C, t, dt, B) {
        const a = vA(t);
        // 沿著漩渦往上盤旋的火星（轉到後面那半圈時畫在鸞鳥後面）
        if (a > 0.05) P87.n(120 * a, dt, () => {
          const u0 = Math.random() * 0.35;
          add({
            k: 'fire', x: -20, y: -20, life: K.rr(0.6, 1.0), s: K.rr(1.5, 3), c: K.pick(['#ff9a30', '#ffb040', '#ff6a20', '#ffd060']), c2: '#a02010', add: true,
            an: Math.random() * 6.2832, hh: u0, vh: K.rr(0.7, 1.3), w0: K.rr(6, 9), rj: K.rr(0.8, 1.15),
            fn(p, d) { p.an += p.w0 * d; p.hh += p.vh * d; const u = Math.min(1, p.hh), [x, y] = axis(B, u, C.te), r = ringR(u, C.te, B) * p.rj; p.x = x + Math.cos(p.an) * r; p.y = y + Math.sin(p.an) * r * 0.28; p.back = Math.sin(p.an) < 0; },
          });
        });
        // 漩渦底下一圈地火
        if (a > 0.05) P87.n(40 * a, dt, () => { const an = Math.random() * 6.2832, r = ringR(0, t, B) * K.rr(0.8, 1.6); add({ k: 'fire', x: B.hx + Math.cos(an) * r, y: B.ft - 2 + Math.sin(an) * r * 0.28, vy: -K.rr(20, 50), life: 0.5, s: K.rr(1.5, 2.5), c: '#ff8a20', add: true }); });
        // 被甩出去的火羽
        if (t > 0.5 && t < HIT) P87.n(8, dt, () => { const u = Math.random(), [x, y] = axis(B, u, t), sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'feather', x: x + sd * ringR(u, t, B), y, vx: sd * K.rr(30, 70), vy: K.rr(-20, 10), g: 30, drag: 0.8, life: 1.6, c: K.pick(['#ff9a30', '#ffd060', '#ff5a20']), ph: Math.random() * 6 }); });
        if (t > V0 && t < HIT) Entry87.shake(0.06 * a);
      },
      onHit(C, B) {
        for (let i = 0; i < 70; i++) { const an = Math.random() * 6.2832, v = K.rr(70, 220); add({ k: 'fire', x: B.hx + Math.cos(an) * 8, y: B.hy + Math.sin(an) * 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, drag: 1.6, life: K.rr(0.6, 0.9), s: K.rr(1.5, 3.2), c: K.pick(['#ff9a30', '#ffd060']), add: true }); }
        for (let i = 0; i < 18; i++) add({ k: 'feather', x: B.hx + K.rr(-24, 24), y: B.hy + K.rr(-14, 14), vx: K.rr(-80, 80), vy: K.rr(-50, 10), g: 40, drag: 1, life: 2.2, c: K.pick(['#ff9a30', '#ffd060', '#fff0a0']), ph: Math.random() * 6 });
        P87.ring(B.hx, B.hy, B.w * 1.1, 'rgba(255,200,120,0.95)', 0.6, 0.55, 2); P87.ring(B.hx, B.ft - 2, B.w * 1.3, 'rgba(255,140,60,0.85)', 0.6, 0.28, 2);
        add({ k: 'glow', x: B.hx, y: B.hy, s: B.w * 0.45, c: '255,170,70', life: 0.35, a: 0.7, add: true });
      },
    };
  }

  // ============================================================
  //  隕星天狗：在身後右上方撕開裂縫，天狗從那道裂縫裡跳出來（畫在裂縫前面），裂縫留在原地；
  //  戰鬥中身後的裂縫也是這一種（貼圖裡原本那道拿掉，見 v57beast.js 的 BOSS57.rift93），裡面有被咬過的金月亮
  // ============================================================
  {
    const OPEN = 0.45, OUT0 = 0.85, HIT = 1.45, ROAR = 1.6;
    // 裂縫的位置大小（跟著頭目的貼圖位置 x、y、w 走；原本貼圖裡那道裂隙的地方）。
    // 登場時就撕在這裡，之後不再移動，戰鬥中也是同一個位置
    const bat = (x, y, w) => ({ cx: x + w * 0.8, cy: y + w * 0.29, h: w * 1.42, w: w * 0.56 });
    const RG = (B) => bat(B.x, B.y, B.w);
    const openW = (t, B) => RG(B).w * K.out(seg(t, OPEN, OPEN + 0.38));
    const moonA = (t) => K.ease(seg(t, OPEN + 0.15, OPEN + 0.55));
    // 天狗從裂縫裡露出來的地方（裂縫在畫面右邊緣，只看得到左半，所以偏左一點）
    const EXIT = (B) => { const R = RG(B); return [R.cx - R.w * 0.35, R.cy + R.h * 0.06]; };
    const NE = 22;
    // 每個邊點往外或往裡撕多少（大小不一，偶爾一根尖刺），上下位置也稍微錯開
    const EDGE = (() => {
      const r = K.sr(1313), mk = (sp) => { const a = []; for (let i = 0; i <= NE; i++) { const sk = r() < sp; a.push({ j: sk ? 0.45 + r() * 0.35 : (r() - 0.5) * 0.5, dy: (r() - 0.5) * 0.6 }); } return a; };
      return { R: mk(0.2), L: mk(0.24) };
    })();
    // 裂縫的輪廓；sl 是斜的程度（上面偏右、下面偏左，跟爪痕同一個方向）
    function riftPts(cx, cy, h, w, at) {
      const pts = [], step = h / NE, SL = h * 0.22;
      for (let i = 0; i <= NE; i++) {
        const u = i / NE, b = w * Math.pow(Math.sin(Math.PI * u), 0.7), sl = -(u - 0.5) * SL, e = EDGE.R[i];
        const j = e.j * b + (b > 2 ? Math.sin(at * 23 + i * 2.1) * 0.6 : 0), dy = i && i < NE ? e.dy * step : 0;
        pts.push([cx + sl + b + j, cy - h / 2 + u * h + dy]);
      }
      for (let i = NE; i >= 0; i--) {
        const u = i / NE, b = w * Math.pow(Math.sin(Math.PI * u), 0.7), sl = -(u - 0.5) * SL, e = EDGE.L[i];
        const j = e.j * b + (b > 2 ? Math.sin(at * 19 + i * 1.7) * 0.6 : 0), dy = i && i < NE ? e.dy * step : 0;
        pts.push([cx + sl - b - j, cy - h / 2 + u * h + dy]);
      }
      return pts;
    }
    // 裂縫整道用一格 2×2 的像素畫（和頭目的格子一樣大），顏色只用固定幾階，階和階之間用網點過渡
    const LW = 180, LH = 116, OX = 10, OY = 14, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const VOID = ['#05020e', '#0e0524', '#1e0a46', '#381478', '#5c24ac', '#8a44dc'].map(rgb);
    const MOON = ['#6a3418', '#a86424', '#dc9c34', '#ffcc54', '#ffe894', '#fffbe0'].map(rgb);
    const EDGE_C = [rgb('#7a34e0'), rgb('#c88cff'), rgb('#fff6ff')], STAR_C = [rgb('#e0d0ff'), rgb('#fff0b4')], ARC_C = [rgb('#e6beff'), rgb('#ffe6aa')];
    let lo = null, img = null;
    // 被咬了一口的金月亮：左上受光的球面，有坑，咬痕是一口一口的齒印，咬開的斷面露出暗色的裡層
    function moonPx(put, mx, my, r) {
      const BITE = [[0.86, -0.62, 0.44], [1.05, -0.06, 0.36], [0.44, -1.04, 0.32], [0.78, 0.42, 0.2]];
      const PIT = [[-0.36, 0.2, 0.24], [0.12, 0.5, 0.16], [-0.12, -0.34, 0.15], [0.3, 0.02, 0.11], [-0.62, -0.2, 0.1]];
      const n = Math.ceil(r);
      for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) {
        const a = u / r, b = v / r, d2 = a * a + b * b; if (d2 > 1) continue;
        let cut = 9; for (const [x, y, q] of BITE) cut = Math.min(cut, Math.hypot(a - x, b - y) - q);
        if (cut < 0) continue;
        const x = Math.round(mx) + u, y = Math.round(my) + v, dt = (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.7;
        let l = 2.9 + (-a * 0.62 - b * 0.7 + Math.sqrt(1 - d2) * 0.5) * 2.1;
        for (const [px, py, q] of PIT) { const e = Math.hypot(a - px, b - py) / q; if (e < 1) l -= 1.3; else if (e < 1.45 && a - px + b - py > 0) l += 0.7; }
        if (cut < 1.4 / r) l = 0; else if (cut < 2.8 / r) l = 1; else if (d2 > (1 - 1.1 / r) * (1 - 1.1 / r) && a + b > 0.2) l = 1;
        put(x, y, MOON[Math.max(0, Math.min(5, Math.round(l + dt)))]);
      }
      for (const [a, b, s] of [[0.5, -0.62, 1], [0.76, -0.2, 0], [0.98, 0.3, 1], [1.16, -0.5, 0]]) { const x = Math.round(mx + a * r), y = Math.round(my + b * r); put(x, y, MOON[4]); if (s) { put(x + 1, y, MOON[2]); put(x, y + 1, MOON[1]); } }   // 咬下來的碎屑
    }
    // 畫一道裂縫：中心、高、半寬、動畫時間、月亮（0～1，剛撕開時由小變大）
    function drawRift(g, cx, cy, h, w, at, mo) {
      if (w < 0.8 || typeof document === 'undefined') return;
      if (!lo) { lo = document.createElement('canvas'); lo.width = LW; lo.height = LH; img = lo.getContext('2d').createImageData(LW, LH); }
      const D = img.data, put = (x, y, c, a = 255) => { x += OX; y += OY; if (x < 0 || y < 0 || x >= LW || y >= LH) return; const q = (y * LW + x) * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = a; };
      const line = (x0, y0, x1, y1, c, a) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, a); };
      D.fill(0);
      const pts = riftPts(cx, cy, h, w, Math.floor(at * 10) / 10).map(([x, y]) => [x / 2, y / 2]), X = cx / 2, Y = cy / 2, H = h / 2, Wd = w / 2;
      // 裡面：往中心捲的紫色漩渦
      const y0 = Math.max(-OY, Math.floor(Y - H / 2) - 1), y1 = Math.min(LH - OY, Math.ceil(Y + H / 2) + 1), ins = [];
      for (let y = y0; y <= y1; y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
        xs.sort((a, b) => a - b); ins[y] = xs;
        for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const dx = (x - X) / (Wd * 1.15), dy = (y - Y) / (H * 0.5), r = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
          const v = 3.5 - r * 3.4 + Math.sin(an * 3 + r * 7.5 - at * 2.2) * 1.15 + Math.sin(an * 2 - r * 4 + at * 1.1) * 0.5 + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.9;
          put(x, y, VOID[Math.max(0, Math.min(5, Math.round(v)))]);
        }
      }
      const inside = (x, y) => { const xs = ins[y]; if (xs) for (let k = 0; k + 1 < xs.length; k += 2) if (x >= xs[k] && x <= xs[k + 1]) return true; return false; };
      const putIn = (x, y, c) => { if (inside(x, y)) put(x, y, c); };
      // 往外飛的星星（像從很深的地方衝過來）
      const rnd = K.sr(57);
      for (let i = 0; i < 46; i++) {
        const an = rnd() * 6.2832, sp = 0.3 + rnd() * 0.7, ph = rnd(), k = (ph + at * sp * 0.8) % 1, d = k * k * H * 0.5;
        const x = Math.round(X + Math.cos(an) * d * 0.6), y = Math.round(Y + Math.sin(an) * d), c = STAR_C[i % 5 ? 0 : 1];
        if (k > 0.25) putIn(x, y, c); if (k > 0.8 && i % 4 === 0) { putIn(x - 1, y, VOID[5]); putIn(x + 1, y, VOID[5]); putIn(x, y - 1, VOID[5]); putIn(x, y + 1, VOID[5]); }
      }
      if (mo > 0.05) moonPx(putIn, X + Wd * 0.06, Y - H * 0.215, Math.max(3, Wd * 0.34) * mo);
      // 邊緣：紫、淡紫、白三層，再加幾條亂竄的電絲
      const ring = (ox, oy, c) => { for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; line(p[0] + ox, p[1] + oy, q[0] + ox, q[1] + oy, c); } };
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ring(ox, oy, EDGE_C[0]);
      for (const [ox, oy] of [[-1, 0], [1, 0]]) ring(ox, oy, EDGE_C[1]);
      ring(0, 0, EDGE_C[2]);
      const n = Math.floor(at * 14);
      for (let i = 0; i < 6; i++) {
        const r = K.sr(n * 7 + i), p = pts[1 + Math.floor(r() * (pts.length - 2))], sd = p[0] > X ? 1 : -1, c = ARC_C[r() < 0.3 ? 1 : 0];
        let x = p[0], y = p[1];
        for (let s = 0; s < 4; s++) { const nx = x + sd * (2 + r() * 3), ny = y + (r() - 0.5) * 5; line(x, y, nx, ny, c); x = nx; y = ny; }
      }
      lo.getContext('2d').putImageData(img, 0, 0);
      g.save();
      try {
        const ga = g.globalAlpha; g.globalCompositeOperation = 'lighter';
        for (let k = 4; k > 0; k--) FX.disc(g, cx, cy, w * 0.85 + k * 9, h * 0.36 + k * 9, '#7a34e0', ga * 0.07 * Math.min(1, w / 18));
        g.globalAlpha = ga; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
        g.drawImage(lo, -OX * 2, -OY * 2, LW * 2, LH * 2);
      } finally { g.restore(); }
    }
    const now = (C) => (typeof Explore !== 'undefined' && Explore.t) || C.te;
    const CLAW = [[-20, 0.1], [0, 0.22], [13, 0.34]];
    T.meteorhound = {
      _v93: true, _v93b: true,
      dur: 2.3, hit: HIT, roar: ROAR, shake: 0.7, flash: '210,170,255', flashA: 0.5,
      snd: [[0.1, 'x_slash'], [0.22, 'x_slash'], [0.34, 'x_slashBig'], [OPEN, 'x_skysplit'], [0.62, 'x_hum'], [HIT, 'x_boomdeep'], [HIT + 0.02, 'x_shimmer']],
      scr(g, C, t) {
        const d = seg(t, 0.3, 0.6) * (1 - seg(t, HIT + 0.2, 2.2));
        if (d > 0.01) { g.fillStyle = `rgba(10,4,24,${(0.3 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      },
      back(g, C, t, B) { const R = RG(B); drawRift(g, R.cx, R.cy, R.h, openW(t, B), now(C), moonA(t)); },
      front(g, C, t, B) {
        if (t > 0.8) return;
        const R = RG(B), cx = R.cx, cy = R.cy, h = R.h * 0.92, SL = R.h * 0.22;
        g.save();
        try {
          g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
          CLAW.forEach(([ox, t0], i) => {
            if (t < t0) return;
            const k = K.out(seg(t, t0, t0 + 0.07)), f = i === 1 ? 1 - seg(t, OPEN + 0.05, OPEN + 0.2) : 1 - seg(t, 0.5, 0.8);
            const x0 = cx + ox + SL / 2, y0 = cy - h / 2, x1 = cx + ox - SL / 2, y1 = cy + h / 2, xe = x0 + (x1 - x0) * k, ye = y0 + (y1 - y0) * k;
            for (const [lw, c] of [[8, `rgba(150,70,255,${0.3 * f})`], [4, `rgba(200,130,255,${0.75 * f})`], [1.5, `rgba(255,245,255,${f})`]]) { g.fillStyle = c; Entry201.line(g, x0, y0, xe, ye, lw); }
          });
        } finally { g.restore(); }
      },
      move(C, t, B) {
        if (t < OUT0) return { show: false };
        // 從裂縫裡由小變大跳出來，往左下落到原本的位置（中間稍微往上拱）
        const S0 = 0.3, k = K.out(seg(t, OUT0, HIT)), s = S0 + (1 - S0) * k, [ex, ey] = EXIT(B);
        const dx0 = ex - B.cx, dy0 = ey - (B.ft - S0 * B.w / 2);
        return {
          show: true, sx: s, sy: s, dx: dx0 * (1 - k), dy: dy0 * (1 - k) - Math.sin(Math.PI * k) * 8, a: K.ease(seg(t, OUT0, OUT0 + 0.18)),
          tint: ['#2a0a48', 0.85 * (1 - seg(t, OUT0 + 0.25, HIT + 0.25))], pose: K.pz(t, ROAR, 0.45),
        };
      },
      tick(C, t, dt, B) {
        const R = RG(B), cx = R.cx, cy = R.cy, h = R.h, w = openW(t, B), SL = h * 0.22, [ex, ey] = EXIT(B);
        CLAW.forEach(([ox, t0], i) => { if (Entry87.once(C, 'c' + i, t, t0 + 0.04)) { for (let j = 0; j < 10; j++) { const u = Math.random(); add({ k: 'spark', x: cx + ox + SL / 2 - SL * u, y: cy - h * 0.46 + h * 0.92 * u, vx: K.rr(-30, 30), vy: K.rr(-30, 30), life: 0.35, c: K.pick(['#ffffff', '#e0c8ff']), s: 1, add: true }); } Entry87.shake(0.12); } });
        if (Entry87.once(C, 'open', t, OPEN)) { Entry87.shake(0.35); P87.burst(ex, cy, 30, ['#ffffff', '#e0c8ff', '#a070ff'], 120, 0.5, { s: 1 }); P87.ring(ex, cy, 60, 'rgba(200,150,255,0.85)', 0.45, 0.9); }
        // 天狗從裂縫裡探出來的那一下
        if (Entry87.once(C, 'out', t, OUT0)) { Entry87.shake(0.3); P87.burst(ex, ey, 26, ['#ffffff', '#e0c8ff', '#b080ff'], 110, 0.5, { s: 1 }); P87.ring(ex, ey, 40, 'rgba(220,170,255,0.8)', 0.35, 0.9); add({ k: 'glow', x: ex, y: ey, s: 30, c: '200,150,255', life: 0.35, add: true }); }
        // 四周的光點被吸進裂縫
        if (w > 4 && t < OUT0) P87.n(40, dt, () => { const an = Math.random() * 6.2832, d = K.rr(50, 90); add({ k: 'px', x: ex + Math.cos(an) * d, y: ey + Math.sin(an) * d * 0.8, life: 0.5, s: 1, c: K.pick(['#e0c8ff', '#ffffff', '#a070ff']), add: true, fn(p, dd) { p.x += (ex - p.x) * 5 * dd; p.y += (ey - p.y) * 5 * dd; } }); });
        // 天狗衝出來時，裂縫邊緣崩下來的碎片往外飛
        if (t > OUT0 && t < HIT + 0.1 && w > 3) P87.n(50, dt, () => { const u = K.rr(0.1, 0.9), sd = Math.random() < 0.5 ? -1 : 1, b = w * Math.pow(Math.sin(Math.PI * u), 0.7); add({ k: 'shard', x: cx - (u - 0.5) * SL + sd * b, y: cy - h / 2 + u * h, vx: sd * K.rr(40, 140), vy: K.rr(-50, 50), drag: 1.2, life: 0.8, s: K.rr(1.5, 3.5), c: K.pick(['#ffffff', '#e0c8ff', '#b080ff']), ph: Math.random() * 6, add: true }); });
      },
      onHit(C, B) {
        // 落地：腳下一圈衝擊，身上的星光往外散
        P87.burst(B.vx, B.cy, 56, ['#ffffff', '#e0c8ff', '#a070ff', '#fff0b0'], 170, 0.8);
        P87.ring(B.vx, B.cy, B.w * 1.1, 'rgba(200,150,255,0.9)', 0.6, 0.6, 2); P87.ring(B.cx, B.ft - 2, B.w * 1.1, 'rgba(200,150,255,0.7)', 0.55, 0.28);
        P87.dirt(B.cx, B.ft - 2, 24, B.w * 0.4, ['#3a2a5a', '#6a50a0', '#c0a0ff']);
        add({ k: 'glow', x: B.vx, y: B.cy, s: B.w * 0.6, c: '200,160,255', life: 0.5, add: true });
      },
    };
    // 戰鬥中：每一格在天狗身後畫裂縫（登場還沒播完時由上面的 back 畫，位置一樣）；倒下時跟著身體一起淡掉
    if (typeof BOSS57 !== 'undefined') {
      BOSS57.rift93 = true;
      BOSS57.fx = BOSS57.fx || {};
      const fx0 = BOSS57.fx.meteorhound;
      BOSS57.fx.meteorhound = function (g, x, y, w, t, layer) {
        const out = fx0 ? fx0.apply(this, arguments) : undefined;
        const C = Entry87.cur;
        if (layer !== 'back' || (C && C.id === 'meteorhound' && !C.done)) return out;
        const r = typeof Explore !== 'undefined' ? Explore.run : null, A = typeof Explore !== 'undefined' && Explore.anim;
        const fade = r && !r.battle && !r.encounter && A ? K.cl((A.enemyDie || 0) / EX_DIE_FADE) : 1;
        if (fade <= 0.01) return out;
        const R = bat(x, y, w);
        g.save();
        try { g.globalAlpha *= fade; drawRift(g, R.cx, R.cy, R.h, R.w, t, 1); } finally { g.restore(); }
        return out;
      };
    }
  }
  // ============================================================
  //  玄溟巨鰲：大漩渦
  // ============================================================
  if (T.guiao) {
    const S0 = T.guiao, mv = S0.move, HIT = S0.hit || 1.8, ROAR = S0.roar || 1.85, RY = 0.2;
    const cen = (B) => [B.hx, B.ft - 30];   // 漩渦在石堤後面的海面上
    const R = (t, B) => Math.min(B.w * 0.74, B.hx - 92) * K.out(seg(t, 0, 1.0));   // 外圈不伸到左邊隊伍腳下
    const WA = (t) => seg(t, 0, 0.35) * (1 - seg(t, 1.95, 2.7));
    const ROT = (t) => -(t * 2.4 + t * t * 1.2);
    const FOAM = (() => { const r = K.sr(808), a = []; for (let i = 0; i < 80; i++) a.push([r() * 6.2832, r(), 0.25 + r() * 0.5, r() < 0.25]); return a; })();
    function pool(g, t, B) {
      const a = WA(t), r = R(t, B);
      if (a <= 0.01 || r < 4) return;
      const [x, y] = cen(B), rot = ROT(t);
      P87.pool(g, x, y, r * 0.8, r * 0.8 * RY, 'rgba(2,10,18,0.95)', 'rgba(8,40,60,0.75)', a);
      P87.glow(g, x, y, r * 0.3, '60,240,210', 0.32 * a * (0.8 + 0.2 * Math.sin(t * 6)));
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        // 一圈圈往裡流的水環（越裡面轉得越快）
        const fl = (t * 0.7) % 1;
        for (let i = 0; i < 9; i++) {
          const u = (i + 1 - fl) / 9, rr = r * Math.pow(u, 0.9), sp = rot / (u + 0.3), al = a * (0.15 + 0.5 * u) * Math.min(1, (1 - u) * 6 + 0.2);
          const wave = [[u > 0.8 ? 2 : 1, `rgba(${u > 0.5 ? '200,245,255' : '110,220,230'},${al.toFixed(3)})`]];
          for (let s = 0; s < 4; s++) { const a0 = sp + s * 1.571 + i; Entry201.arc(g, x, y, rr, rr * RY, a0, a0 + 0.95, 0, wave); }
        }
        // 六條浪花旋臂，越往裡越細
        g.fillStyle = '#e6faff';
        for (let k = 0; k < 6; k++) Entry201.spiral(g, x, y, r, RY, rot + k / 6 * 6.2832, 4.6, 0.94, 3.8, 1, a, a * 0.4);
        // 順著旋臂往中間流的白沫
        g.fillStyle = '#ffffff';
        for (const [an0, ph, sp, big] of FOAM) {
          const v = (ph + t * sp) % 1, an = rot + an0 + v * 4.6, rr = r * (1 - v * 0.94);
          g.globalAlpha = a * (0.9 - 0.7 * v);
          g.fillRect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * RY), big ? 2 : 1, 1);
        }
        g.globalAlpha = 1;
        // 外圈隆起的浪頭
        g.fillStyle = `rgba(150,230,255,${(0.35 * a).toFixed(3)})`; Entry201.ring(g, x, y, r, r * RY, 6);
        g.fillStyle = `rgba(240,252,255,${(0.85 * a).toFixed(3)})`; Entry201.ring(g, x, y - 1, r * 0.98, r * RY * 0.98, 3);
        for (let s = 0; s < 10; s++) { const an = rot * 0.6 + s * 0.628; g.fillStyle = `rgba(255,255,255,${(0.9 * a).toFixed(3)})`; g.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * RY) - 2, 2, 2); }
      } finally { g.restore(); }
    }
    const ripple = (B, r0, r1, life, a, lw, delay) => { const [x, y] = cen(B); add({ k: 'ring', x, y, r0, r1, c: 'rgba(200,245,255,0.9)', life, ry: RY, a, lw, back: true, yMax: 156, t: -(delay || 0) }); };
    T.guiao = {
      _v93: true, _v93b: true,
      dur: 2.7, hit: HIT, roar: ROAR, shake: 0.9, flash: '190,240,255', flashA: 0.4,
      snd: [[0, 'x_rumble'], [0.15, 'x_whirlpool93'], [0.5, 'x_tide'], [0.95, 'x_boomdeep'], [HIT, 'x_splash'], [HIT + 0.02, 'x_boomdeep'], [HIT + 0.12, 'x_splash']],
      scr(g, C, t) {
        const d = WA(t);
        if (d > 0.01) { g.fillStyle = `rgba(0,10,22,${(0.3 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      },
      back(g, C, t, B) { g.save(); try { g.beginPath(); g.rect(0, 0, 320, 156); g.clip(); pool(g, t, B); } finally { g.restore(); } },   // 不畫到石堤（y 156 以下）上
      move: mv,
      tick(C, t, dt, B) {
        const [x, y] = cen(B), r = R(t, B), a = WA(t), rot = ROT(t);
        // 水波紋一圈圈往外擴散
        for (let k = 0; k < 6; k++) if (Entry87.once(C, 'rp' + k, t, 0.25 + k * 0.26)) ripple(B, r * 0.95, r * 1.9, 1.3, 0.75, 1);
        // 外圈捲起的水花和水霧
        if (a > 0.1 && t < HIT + 0.2) {
          P87.n(36 * a, dt, () => { const an = Math.random() * 6.2832, tg = rot > 0 ? 1 : -1; add({ k: 'px', x: x + Math.cos(an) * r, y: y + Math.sin(an) * r * RY, vx: -Math.sin(an) * 60 * -tg, vy: -K.rr(20, 60), g: 180, life: 0.6, s: K.pick([1, 2]), c: K.pick(['#ffffff', '#d0f4ff']), a: 0.9, back: Math.sin(an) < 0 }); });
          P87.n(5 * a, dt, () => { const an = Math.random() * 6.2832; add({ k: 'smoke', x: x + Math.cos(an) * r, y: y + Math.sin(an) * r * RY - 2, vx: K.rr(-6, 6), vy: -K.rr(4, 10), life: 1.4, s: K.rr(6, 10), c: '#e8f6ff', a: 0.22, back: true }); });
        }
        // 浮上來的時候：地在震、水從身上流下來
        if (t > 0.9 && t < HIT) {
          Entry87.shake(0.13);
          P87.n(40, dt, () => add({ k: 'px', x: x + K.rr(-B.w * 0.45, B.w * 0.45), y: B.ft - K.rr(0, 3), vx: K.rr(-30, 30), vy: -K.rr(10, 50), g: 120, life: 0.5, c: K.pick(['#ffffff', '#d0f4ff']), s: 2, a: 0.9 }));
          const k = K.ease(seg(t, 0.9, HIT)), top = B.top + (1 - k) * B.h * 0.85;
          P87.n(30, dt, () => add({ k: 'px', x: x + K.rr(-B.w * 0.4, B.w * 0.4), y: K.rr(top + 6, B.ft - 6), vy: K.rr(30, 70), g: 180, life: 0.45, c: K.pick(['#c8f0ff', '#78c0e0']), s: 1, a: 0.8 }));
          for (let k2 = 0; k2 < 4; k2++) if (Entry87.once(C, 'rq' + k2, t, 0.95 + k2 * 0.2)) ripple(B, r * 0.6, r * 2.2, 1.1, 0.9, 2);
        }
      },
      onHit(C, B) {
        const [x, y] = cen(B), r = R(HIT, B);
        // 兩邊炸開的水牆
        for (const sd of [-1, 1]) for (let i = 0; i < 40; i++) add({ k: 'px', x: x + sd * B.w * K.rr(0.2, 0.4), y: B.ft - 6, vx: sd * K.rr(40, 200), vy: -K.rr(70, 230), g: 320, life: 1.2, c: K.pick(['#ffffff', '#c8f0ff', '#68b8e0']), s: 2, a: 0.9 });
        for (let i = 0; i < 10; i++) add({ k: 'smoke', x: x + K.rr(-B.w * 0.5, B.w * 0.5), y: B.ft - K.rr(4, 20), vx: K.rr(-30, 30), vy: -K.rr(6, 18), life: 1.6, s: K.rr(8, 14), c: '#eef8ff', a: 0.3 });
        // 三道大波紋接連盪開
        for (let k = 0; k < 3; k++) ripple(B, r * 0.5, 330, 1.2, 0.95, 3 - k, k * 0.14);
        P87.ring(x, y, B.w * 1.1, 'rgba(200,240,255,0.9)', 0.7, 0.1, 2);
      },
    };
  }

  // ============================================================
  //  冥河擺渡人：鬼火、冷霧、伸出來的手、燈火熄滅
  // ============================================================
  {
    const HIT = 1.9, ROAR = 2.0;
    const FL = [[0.95, 96], [1.17, 66], [1.37, 40], [1.56, 18]], FD = 0.09;   // 燈亮起來的那一下看到的擺渡人（時間、離最後位置多遠）
    const BO = [[1.06, 1.14], [1.27, 1.34], [1.47, 1.53], [1.66, 1.86]];      // 燈火熄滅（全黑）
    const black = (t) => { for (const [a, b] of BO) if (t >= a && t < b) return 1; return 0; };
    const WISP = (() => { const r = K.sr(666), a = []; for (let i = 0; i < 10; i++) a.push({ x: 108 + r() * 212, y: 36 + r() * 110, t0: 0.15 + i * 0.08, ph: r() * 6.2832 }); return a; })();
    const HAND = (() => { const r = K.sr(667), a = []; for (let i = 0; i < 7; i++) a.push({ x: 108 + i * 30 + r() * 14, t0: 0.4 + r() * 0.9, h: 12 + r() * 12, s: r() < 0.5 ? -1 : 1, ph: r() * 6.2832 }); return a; })();
    const MIST = (() => { const r = K.sr(668), a = []; for (let i = 0; i < 16; i++) a.push({ x: 90 + r() * 260, y: r() * 7, r: 16 + r() * 14, sp: 6 + r() * 14, ph: r() * 6.2832 }); return a; })();
    const lamp = (B) => B.at.lamp || [B.x + B.w * 0.25, B.y + B.h * 0.36];
    const eyes = (B) => { if (B.at.eyes) return B.at.eyes; const m = B.mouth || [B.cx, B.top + 20]; return [[m[0] - 4, m[1] - 2], [m[0] + 3, m[1] - 2]]; };
    const wispAt = (w, t, B) => {
      let x = w.x + Math.sin(t * 1.7 + w.ph) * 5, y = w.y + Math.sin(t * 3 + w.ph) * 3;
      const k = K.inn(seg(t, HIT - 0.32, HIT));
      if (k > 0) { const [lx, ly] = lamp(B); x += (lx - x) * k; y += (ly - y) * k; }
      const a = seg(t, w.t0, w.t0 + 0.2) * (1 - seg(t, HIT - 0.02, HIT + 0.05)) * (0.6 + 0.4 * Math.sin(t * 17 + w.ph));
      return [x, y, a];
    };
    function wisp(g, x, y, a, t, ph) {
      if (a <= 0.01) return;
      P87.glow(g, x, y, 11, '80,255,190', 0.7 * a);
      g.save();
      try {
        g.globalAlpha *= a; g.fillStyle = '#a0ffe0';
        const tip = Math.round(Math.sin(t * 13 + ph) * 1);
        g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillRect(Math.round(x) + tip, Math.round(y) - 4, 1, 3);
        g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 1, 1);
      } finally { g.restore(); }
    }
    // 從霧裡伸出來的手：x、y 是手腕埋在地裡的地方，h 伸出多高，open 手指張開的程度
    function hand(g, x, y, h, open, s, a) {
      if (a <= 0.01 || h < 1) return;
      const X = 0, top = -Math.round(h);
      g.save();
      try {
        g.translate(Math.round(x), Math.round(y)); g.scale(1.5, 1.5);
        g.globalAlpha *= a;
        g.fillStyle = '#1e3430'; g.fillRect(X - 2, top + 4, 5, Math.round(h));
        g.fillStyle = '#9cc4b8'; g.fillRect(X - 1, top + 4, 3, Math.round(h));
        g.fillStyle = '#1e3430'; g.fillRect(X - 3, top, 7, 6);
        g.fillStyle = '#b8dcd0'; g.fillRect(X - 2, top + 1, 5, 4);
        for (let f = 0; f < 4; f++) { const fx = Math.round(X - 2 + f * 1.3 + (f - 1.5) * open * 0.8), L = 2 + Math.round(open * 3) - (f === 0 || f === 3 ? 1 : 0); g.fillStyle = '#1e3430'; g.fillRect(fx - 0, top - L - 1, 1, 1); g.fillStyle = '#b8dcd0'; g.fillRect(fx, top - L, 1, L); }
        g.fillStyle = '#b8dcd0'; g.fillRect(X + s * 3, top + 1 - Math.round(open), 1, 2);
      } finally { g.restore(); }
    }
    T.ferrylord = {
      _v93: true, _v93b: true,
      dur: 2.75, hit: HIT, roar: ROAR, shake: 0.3, flash: '140,255,210', flashA: 0.22,
      snd: [[0, 'x_bigbell'], [0.25, 'x_ghost93'], [0.9, 'x_hum'], [1.06, 'x_ghost93'], [1.5, 'x_bigbell'], [HIT, 'x_bigbell'], [HIT + 0.02, 'x_shimmer']],
      // 褪色、發青、四周暗下來；燈火熄滅時全黑，只剩鬼火和牠的眼光
      scr(g, C, t, B) {
        const d = seg(t, 0, 0.5) * (1 - seg(t, HIT + 0.2, 2.7));
        if (d > 0.01) {
          g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${(0.6 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
          g.globalCompositeOperation = 'source-over';
          g.fillStyle = `rgba(2,18,18,${(0.38 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
          const gr = g.createRadialGradient(200, 100, 50, 200, 100, 210);
          gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${(0.78 * d).toFixed(3)})`);
          g.fillStyle = gr; g.fillRect(0, 0, 320, 180);
        }
        const bl = black(t);
        if (bl) { g.fillStyle = 'rgba(0,0,0,0.9)'; g.fillRect(0, 0, 320, 180); }
        for (const w of WISP) { const [x, y, a] = wispAt(w, t, B); wisp(g, x, y, a * (bl ? 0.55 : 1), t, w.ph); }
        // 最後一次全黑時只看得到一對眼光
        if (t >= BO[3][0] && t < HIT + 0.15) {
          const a = seg(t, BO[3][0] + 0.03, BO[3][0] + 0.1) * (1 - seg(t, HIT + 0.02, HIT + 0.15));
          for (const [x, y] of eyes(B)) { P87.glow(g, x, y, 5, '120,255,210', 0.95 * a); g.save(); try { g.globalAlpha *= a; g.fillStyle = '#eafff8'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } finally { g.restore(); } }
        }
        g.globalCompositeOperation = 'source-over';
      },
      front(g, C, t, B) {
        // 從右邊晃過來的青燈
        const la = seg(t, 0.35, 0.6) * (1 - seg(t, HIT - 0.05, HIT + 0.1));
        if (la > 0.01) {
          const [ex, ey] = lamp(B), k = K.out(seg(t, 0.4, HIT - 0.1)), x = 340 + (ex - 340) * k, y = ey + Math.sin(t * 3) * 3, fl = 0.7 + 0.3 * Math.sin(t * 23);
          P87.glow(g, x, y, 18, '160,255,190', 0.6 * la * fl);
          g.save(); try { g.globalAlpha *= la; g.fillStyle = '#2a2018'; g.fillRect(Math.round(x) - 1, Math.round(y) - 9, 1, 5); g.fillStyle = '#c8ffc0'; g.fillRect(Math.round(x) - 2, Math.round(y) - 4, 5, 6); g.fillStyle = '#f0fff0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); } finally { g.restore(); }
        }
        // 霧裡伸出來亂抓的手
        for (const hd of HAND) {
          const up = K.out(seg(t, hd.t0, hd.t0 + 0.35)) * (1 - K.inn(seg(t, HIT + 0.1, HIT + 0.5)));
          if (up <= 0.01) continue;
          const open = 0.5 + 0.5 * Math.sin(t * 6 + hd.ph);
          hand(g, hd.x + Math.sin(t * 2.5 + hd.ph) * 1.5, B.ft - 4, hd.h * up, open, hd.s, 0.85 * Math.min(1, up * 1.5));
        }
        // 地上爬的冷霧（蓋住手腕）
        const ma = 0.75 * seg(t, 0.1, 0.7) * (1 - seg(t, HIT + 0.3, 2.7));
        Entry201.mist(g, 'ferry', () => MIST.map((m) => [((m.x - t * m.sp + Math.sin(t + m.ph) * 4) - 80 + 360) % 360 + 80, B.ft - 3 + m.y, m.r * 2.4, m.r * 0.6, ma]), '70,104,100');
      },
      move(C, t, B) {
        for (const [t0, dx] of FL) if (t >= t0 && t < t0 + FD) return { show: true, dx, dy: Math.sin(t * 3) * 1.5, a: 0.6, tint: ['#08201e', 0.8], ghosts: [{ dx: 5, a: 0.35, tint: '#40ffc0' }, { dx: -5, a: 0.25, tint: '#40ffc0' }] };
        if (t < HIT) return { show: false };
        const k = seg(t, HIT, HIT + 0.3);
        return { show: true, dy: Math.sin(t * 3) * 1.5, a: K.ease(Math.min(1, k * 3)), tint: ['#40ffc0', 0.8 * (1 - seg(t, HIT, HIT + 0.6))], pose: K.pz(t, ROAR) };
      },
      tick(C, t, dt, B) {
        // 紙錢慢慢飄下來
        if (t > 0.3 && t < 2.5) P87.n(9, dt, () => add({ k: 'px', x: K.rr(110, 330), y: -4, vx: K.rr(-8, 4), vy: K.rr(14, 26), life: 3, s: 2, c: K.pick(['#e8e2c8', '#d8d0b0']), a: 0.8, ph: Math.random() * 6, fn(p, d) { p.x += Math.sin(p.t * 4 + p.ph) * 18 * d; } }));
        // 水面冒上來的幽光
        if (t < HIT) P87.n(10, dt, () => add({ k: 'px', x: K.rr(110, 320), y: B.ft - K.rr(0, 6), vy: -K.rr(8, 20), life: 1.2, s: 1, c: K.pick(['#60ffc0', '#a0ffe0']), add: true }));
        FL.forEach(([t0], i) => { if (Entry87.once(C, 'f' + i, t, t0)) Entry87.shake(0.1); });
      },
      onHit(C, B) {
        const [lx, ly] = lamp(B);
        P87.burst(lx, ly, 30, ['#a0ffe0', '#60ffc0', '#ffffff'], 120, 0.8, { s: 1 });
        P87.ring(B.hx, B.ft - 6, B.w * 1.0, 'rgba(150,255,210,0.85)', 0.75, 0.35, 2); P87.ring(B.hx, B.ft - 6, B.w * 0.6, 'rgba(150,255,210,0.6)', 0.55, 0.35);
        for (let i = 0; i < 16; i++) { const an = Math.random() * 6.2832, v = K.rr(40, 110); add({ k: 'smoke', x: B.hx, y: B.hy, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.5, drag: 1.8, life: 1.0, s: K.rr(6, 10), c: '#5a8a84', a: 0.35 }); }
        add({ k: 'glow', x: lx, y: ly, s: 40, c: '140,255,200', life: 0.6, add: true });
      },
    };
  }

  // ============================================================
  //  畫戟戰魂：碎石
  // ============================================================
  if (T.halberdsoul && !T.halberdsoul._v93b) {
    const S = T.halberdsoul, HIT = S.hit || 1.1;
    S._v93b = true;
    const ROCK = ['#b8a284', '#8a7458', '#d6c4a0', '#6e5c46', '#a08a6a'];   // 亮一點，在紅光和暗地面上才看得清楚
    const rock = (x, y, vx, vy, s, o) => add(Object.assign({ k: 'chunk', x, y, vx, vy, g: 380, life: K.rr(1.1, 1.5), s, c: K.pick(ROCK), c2: '#1c1208', floor: y + 4, hold: 0.75 }, o || {}));
    S.snd = (S.snd || []).concat([[HIT + 0.03, 'x_rubble93'], [HIT + 0.16, 'x_rubble93']]);
    const bk0 = S.back;
    S.back = function (g, C, t, B) {
      const o = bk0 ? bk0.apply(this, arguments) : undefined;
      if (t >= HIT) {
        const k = K.out(seg(t, HIT, HIT + 0.22)), a = 1 - seg(t, HIT + 0.8, 2.2);
        P87.cracks(g, B.cx - 6, B.ft + 1, 12, B.w * 1.15, 1101, 'rgba(18,10,6,0.9)', k, a, 2);
        P87.cracks(g, B.cx - 6, B.ft + 1, 12, B.w * 1.15, 1101, 'rgba(255,210,160,0.4)', k, a * 0.6, 1);
      }
      return o;
    };
    const tk0 = S.tick;
    S.tick = function (C, t, dt, B) {
      const o = tk0 ? tk0.apply(this, arguments) : undefined;
      // 衝進來時長戟拖地，刮起一路碎石
      if (t > 0.72 && t < HIT) {
        const k = K.out(seg(t, 0.7, HIT)), xb = B.cx + (1 - k) * 170 - B.w * 0.22;
        P87.n(70, dt, () => rock(xb + K.rr(-6, 6), B.ft - 2, K.rr(40, 170), -K.rr(30, 130), 2 + (Math.random() * 2 | 0), { life: 0.9 }));
        P87.n(18, dt, () => add({ k: 'smoke', x: xb + K.rr(0, 20), y: B.ft - 3, vx: K.rr(20, 70), vy: -K.rr(4, 14), drag: 1.5, life: 0.8, s: K.rr(3, 6), c: '#b89a70', a: 0.45 }));
        P87.n(30, dt, () => add({ k: 'spark', x: xb, y: B.ft - 2, vx: K.rr(40, 160), vy: -K.rr(10, 60), g: 200, life: 0.25, c: K.pick(['#fff0b0', '#ffc060']), s: 1, add: true }));
      }
      // 隔一下震起的第二波碎石（離得遠一點）
      if (Entry87.once(C, 'w2', t, HIT + 0.14)) {
        Entry87.shake(0.35);
        for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) rock(B.cx + sd * K.rr(B.w * 0.35, B.w * 0.75), B.ft - 1, sd * K.rr(20, 120), -K.rr(60, 180), 1 + (Math.random() * 3 | 0));
        for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) add({ k: 'smoke', x: B.cx + sd * K.rr(B.w * 0.4, B.w * 0.7), y: B.ft - 3, vx: sd * K.rr(30, 90), vy: -K.rr(4, 16), drag: 1.8, life: K.rr(0.8, 1.2), s: K.rr(4, 7), c: '#a88a64', a: 0.45 });
      }
      return o;
    };
    const oh0 = S.onHit;
    S.onHit = function (C, B) {
      const o = oh0 ? oh0.apply(this, arguments) : undefined;
      const x0 = B.cx - 6;
      for (let i = 0; i < 46; i++) { const sd = Math.random() < 0.5 ? -1 : 1; rock(x0 + sd * K.rr(0, B.w * 0.25), B.ft - 2, sd * K.rr(40, 230), -K.rr(90, 290), 2 + (Math.random() * 3 | 0)); }
      for (let i = 0; i < 6; i++) { const sd = i % 2 ? -1 : 1; rock(x0 + sd * K.rr(4, 16), B.ft - 3, sd * K.rr(50, 140), -K.rr(120, 220), 5 + (Math.random() * 2 | 0), { g: 420 }); }
      for (let i = 0; i < 40; i++) { const sd = Math.random() < 0.5 ? -1 : 1; add({ k: 'px', x: x0 + sd * K.rr(0, 20), y: B.ft - 3, vx: sd * K.rr(80, 300), vy: -K.rr(40, 200), g: 400, life: 0.9, s: 1, c: K.pick(ROCK), floor: B.ft + 3 }); }
      for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) add({ k: 'smoke', x: x0 + sd * K.rr(4, 20), y: B.ft - 4, vx: sd * K.rr(60, 200), vy: -K.rr(4, 24), drag: 2, life: K.rr(0.9, 1.4), s: K.rr(5, 8), grow: 1.4, c: K.pick(['#b89a70', '#a08460', '#c8b090']), a: 0.55 });
      for (let i = 0; i < 8; i++) add({ k: 'smoke', x: x0 + K.rr(-14, 14), y: B.ft - 6, vx: K.rr(-12, 12), vy: -K.rr(30, 60), drag: 1.2, life: 1.3, s: K.rr(5, 8), grow: 1.5, c: '#b8a080', a: 0.45 });
      P87.ring(x0, B.ft, B.w * 1.4, 'rgba(220,190,150,0.8)', 0.6, 0.28, 2);
      return o;
    };
  }
})();

// ---------- 聲音：火漩渦、漩渦水聲、鬼哭、碎石 ----------
(function () {
  if (typeof Sfx === 'undefined' || !Sfx.lib || typeof Synth === 'undefined') return;
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, thump = Sfx.thump, whoosh = Sfx.whoosh, modal = Sfx.modal, bubble = Sfx.bubble;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 火漩渦：越捲越大的火焰呼嘯，一陣陣繞著轉
  L.x_firevortex93 = (t, d) => {
    nz(d, t, 1.5, { type: 'lowpass', f0: 180, f1: 900, sw: 1.3, v: 0.26, a: 0.7, kind: 'brown', jit: [120, 3], wet: 0.25 });
    nz(d, t + 0.05, 1.4, { f0: 500, f1: 1800, q: 2.2, sw: 1.3, v: 0.12, a: 0.7, kind: 'pink', jit: [500, 5], wet: 0.3 });
    nz(d, t + 0.1, 1.3, { type: 'highpass', f0: 2600, v: 0.06, a: 0.5, kind: 'crackle' });
    for (let i = 0; i < 5; i++) whoosh(d, t + 0.15 + i * 0.24, 0.3, 400 + i * 160, 1600 + i * 300, 0.12, 1.2);
  };
  // 漩渦：低沉的水流翻滾，咕嘟咕嘟的水泡，一圈圈的水聲
  L.x_whirlpool93 = (t, d) => {
    nz(d, t, 1.7, { type: 'lowpass', f0: 140, f1: 520, sw: 1.5, v: 0.28, a: 0.6, kind: 'brown', jit: [90, 2], wet: 0.35 });
    nz(d, t + 0.1, 1.6, { f0: 380, f1: 1200, q: 3, sw: 1.4, v: 0.1, a: 0.7, kind: 'pink', jit: [300, 3], wet: 0.4 });
    for (let i = 0; i < 14; i++) bubble(d, t + 0.1 + Math.random() * 1.4, rnd(180, 520), 0.1, 0.3);
    for (let i = 0; i < 4; i++) whoosh(d, t + 0.2 + i * 0.32, 0.4, 300, 1100, 0.1, 1.1);
  };
  // 鬼哭：幾道忽高忽低、慢慢往下滑的嗚咽，夾著氣音
  L.x_ghost93 = (t, d) => {
    tone(d, t, 1.6, { type: 'sine', f0: 520, f1: 370, sw: 1.6, v: 0.05, a: 0.5, wet: 0.7, jit: [0.03, 1.5] });
    tone(d, t + 0.12, 1.5, { type: 'sine', f0: 790, f1: 560, sw: 1.5, v: 0.032, a: 0.6, wet: 0.7, jit: [0.035, 1.8] });
    tone(d, t + 0.2, 1.3, { type: 'triangle', f0: 262, f1: 196, sw: 1.3, v: 0.04, a: 0.5, wet: 0.6, jit: [0.02, 1.2] });
    nz(d, t, 1.6, { f0: 1800, f1: 900, q: 6, sw: 1.6, v: 0.045, a: 0.6, kind: 'pink', jit: [400, 2], wet: 0.6 });
  };
  // 碎石四散：一聲悶響，接著大大小小的石頭喀啦喀啦落地
  L.x_rubble93 = (t, d) => {
    thump(d, t, 72, 30, 0.35, 0.3);
    nz(d, t, 0.6, { type: 'lowpass', f0: 900, f1: 260, v: 0.18, a: 0.01, kind: 'brown' });
    for (let i = 0; i < 12; i++) { const tt = t + 0.04 + Math.pow(Math.random(), 1.6) * 0.75, f = rnd(0.7, 1.4); modal(d, tt, [[480 * f, 9, 1], [1150 * f, 8, 0.6], [2300 * f, 7, 0.3]], rnd(0.08, 0.2), 0.12, 0.006, 'pink'); }
    nz(d, t + 0.05, 0.55, { type: 'highpass', f0: 1800, v: 0.07, a: 0.02, kind: 'crackle' });
  };
  Object.assign(Sfx.GAP, { x_firevortex93: 600, x_whirlpool93: 600, x_ghost93: 300, x_rubble93: 80 });
})();

;
// ===== [v95tower.js] 歸墟海眼「海眼燈塔」（`FLOOR_ART.gx3`）的背景重畫：紅白條紋的西式燈塔換成立在漩渦正中央礁石上的白玉燈… =====
// 用途：歸墟海眼「海眼燈塔」（`FLOOR_ART.gx3`）的背景重畫：紅白條紋的西式燈塔換成立在漩渦正中央礁石上的白玉燈樓（八角四層、朱紅柱、青琉璃飛簷翹角掛風鈴，頂層燈亭供長明燈，塔剎上綁兩條長幡），放射靈光、海上的蓮花燈、右上的大月亮、左下給隊伍站的濕石棧道和石燈籠；燈樓放在 x 98（隊伍和頭目中間），巨鰲的頭目戰不會擋住；用 `window.BG43` 的畫法，海眼之底（gx4）不受影響
// ============================================================
//  v95：歸墟海眼「海眼燈塔」（gx3）的背景重畫成仙俠風的燈樓（2026-12-13）
//  ・原本是紅白條紋的西式燈塔立在石頭上，換成立在漩渦正中央礁石上的白玉燈樓
//  ・樓身四層、八角形，朱紅柱子、青琉璃瓦的飛簷翹角，簷角掛著風鈴；頂層是供著長明燈的燈亭，
//    兩層攢尖頂上立著金色塔剎和寶珠，塔剎上綁著兩條被海風吹著的長幡
//  ・燈光改成柔和的光暈和一圈放射的靈光，海面上漂著蓮花燈，水裡有燈樓和月亮的倒影
//  ・右上一輪很大的月亮（海若說海眼邊上的月亮大得像要掉下來），遠處是海上的山和霧
//  ・燈樓放在畫面左邊、隊伍和妖物中間（x 98）：頭目戰時巨鰲占住中間到右邊，燈樓不會被擋住；
//    樓身在隊伍頭頂上面，只有底下的礁石在隊伍後面
//  ・畫面左下加一段濕的石棧道給隊伍站，盡頭立一座石燈籠；右邊留給海裡的妖物
//  ・用 window.BG43 的畫法（v43bg.js）。海眼之底（gx4）有自己的背景，不受影響
// ============================================================
(function () {
  const P = typeof window !== 'undefined' ? window.BG43 : null;
  if (!P || typeof FLOOR_ART === 'undefined') return;
  const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const alpha = (g, a, fn) => { g.save(); try { g.globalAlpha = a; fn(); } finally { g.restore(); } };
  const dith = (x, y, k) => k * 16 > BAYER4[y & 3][x & 3];

  // 燈樓的位置
  const TX = 98, LAMP_Y = 39;
  // 顏色
  const C = {
    stoneL: '#eef0f0', stone: '#d8d4ca', stoneR: '#9c9cae', stoneEdge: '#b8b2a6',
    redL: '#c8483a', red: '#a8342a', redR: '#6a2420',
    tileL: '#4f9a98', tile: '#2f6b70', tileR: '#1e4652', tileHi: '#86d0c4', fascia: '#16303a',
    gold: '#f0c860', goldD: '#a87a30', beam: '#2c6a6a',
    win: '#ffe39a', winHot: '#fff6d4', winDim: '#d8964a',
  };

  // ---------- 飛簷：底邊在 yb，寬 w、高 h，兩端往上翹 lift ----------
  function eave(g, cx, yb, w, h, lift) {
    const hw = Math.floor(w / 2);
    for (let dx = -hw; dx <= hw; dx++) {
      const t = Math.abs(dx) / hw;
      const up = Math.round(lift * Math.pow(t, 3));
      const bot = yb - up;
      const top = yb - h + 1 + Math.round((h - 1) * 0.55 * Math.pow(t, 1.6)) - up;
      const side = dx < -hw * 0.25 ? 'L' : dx > hw * 0.25 ? 'R' : 'M';
      const base = side === 'L' ? C.tileR : side === 'R' ? C.tileL : C.tile;
      const groove = P.shade(base, -0.25);
      for (let y = top; y <= bot; y++) {
        let c = base;
        if (y === bot) c = C.fascia;
        else if (y === top) c = side === 'L' ? C.tile : C.tileHi;
        else if ((dx + 99) % 3 === 0) c = groove;
        px(g, cx + dx, y, 1, 1, c);
      }
    }
    // 翹角、金色角尖、風鈴
    for (const s of [-1, 1]) {
      const ex = cx + s * hw;
      px(g, ex + s, yb - lift - 1, 1, 2, s < 0 ? C.tileR : C.tileL);
      px(g, ex + s * 2, yb - lift - 2, 1, 1, s < 0 ? C.tileR : C.tileL);
      px(g, ex + s * 2, yb - lift - 3, 1, 1, C.gold);
      px(g, ex + s * 3, yb - lift - 4, 1, 1, C.gold);
      px(g, ex + s, yb - lift + 1, 1, 2, '#6a6050');
      px(g, ex + s, yb - lift + 3, 1, 2, C.gold);
    }
    // 簷下的斗拱
    for (let dx = -hw + 4; dx <= hw - 4; dx += 3) px(g, cx + dx, yb + 1, 1, 1, dx > 0 ? C.gold : C.goldD);
  }

  // ---------- 八角樓身：右面受月光、正面、左面背光，轉角是朱紅柱子 ----------
  // 樓身越往下離燈越遠、越暗；越往上越暖
  const dim = (c, y) => { const k = Math.max(0, Math.min(1, (y - 46) / 66)); return P.mix(P.mix(c, '#ffe8b8', Math.max(0, 0.22 - k * 0.5)), '#6e7a9c', k * 0.32); };
  function body(g, cx, y0, y1, hw, opt = {}) {
    const f = Math.round(hw * 0.45);
    for (let y = y0; y <= y1; y++) {
      px(g, cx - hw, y, hw - f, 1, dim(C.stoneR, y));
      px(g, cx - f, y, f * 2, 1, dim(C.stone, y));
      px(g, cx + f, y, hw - f, 1, dim(C.stoneL, y));
    }
    // 轉角柱
    for (const [x, c] of [[cx - hw, C.redR], [cx - f - 1, C.red], [cx + f, C.red], [cx + hw - 1, C.redL]]) px(g, x, y0, 1, y1 - y0 + 1, c);
    // 柱頭上的彩繪樑枋
    px(g, cx - hw, y0, hw * 2, 2, C.beam);
    for (let x = cx - hw + 1; x < cx + hw; x += 3) px(g, x, y0, 1, 1, C.gold);
    px(g, cx - hw, y0 + 2, hw * 2, 1, P.shade(C.stone, -0.3));
    // 平座欄杆（樓層底下）
    if (opt.rail) {
      px(g, cx - hw - 2, y1, hw * 2 + 4, 1, '#ecebe4');
      px(g, cx - hw - 2, y1 - 2, hw * 2 + 4, 1, '#f4f2ea');
      for (let x = cx - hw - 2; x <= cx + hw + 1; x += 2) px(g, x, y1 - 1, 1, 1, x < cx - f ? '#8c8c9c' : '#cfcac0');
    }
    // 正面的窗：紅框、暖光、格子窗櫺
    if (opt.win) {
      const ww = opt.win, wh = Math.max(3, y1 - y0 - (opt.rail ? 7 : 5)), wx = cx - Math.floor(ww / 2), wy = y0 + 4;
      px(g, wx - 1, wy - 1, ww + 2, wh + 2, C.red);
      for (let y = 0; y < wh; y++) px(g, wx, wy + y, ww, 1, y < wh * 0.4 ? C.winHot : C.win);
      for (let x = wx + 1; x < wx + ww; x += 2) px(g, x, wy, 1, wh, '#b0602c');
      px(g, wx, wy + Math.floor(wh / 2), ww, 1, '#b0602c');
    }
    // 側面的細窗
    if (opt.slit) {
      const sy = y0 + 4, sh = Math.max(2, y1 - y0 - (opt.rail ? 8 : 6));
      px(g, cx - hw + Math.floor((hw - f) / 2), sy, 1, sh, '#7a5030');
      px(g, cx + f + Math.floor((hw - f) / 2), sy, 1, sh, C.winDim);
    }
  }

  // ---------- 放射的靈光：從燈亭往外的一道道細光 ----------
  function rays(g, cx, cy, list) {
    g.save();
    try {
      g.fillStyle = '#fff0b8';
      for (const [deg, len, w] of list) {
        const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        for (let r = 12; r < len; r++) {
          const k = 1 - r / len;
          for (let o = -w; o <= w; o++) {
            const x = Math.round(cx + ca * r - sa * o), y = Math.round(cy + sa * r + ca * o);
            if (x < 0 || y < 0 || x >= 320 || y >= 180) continue;
            if (dith(x, y, k * k * (1 - Math.abs(o) / (w + 1)) * 0.9)) { g.globalAlpha = 0.14 + k * 0.22; g.fillRect(x, y, 1, 1); }
          }
        }
      }
    } finally { g.restore(); }
  }

  // ---------- 水裡的倒影柱 ----------
  function reflect(g, x, y0, y1, col, a0, wide) {
    g.save();
    try {
      g.fillStyle = col;
      for (let y = y0; y < y1; y += 2) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        const span = Math.round(wide * (0.5 + t) + Math.sin(y * 0.9) * 2);
        const off = Math.round(Math.sin(y * 0.65) * (1 + t * 4));
        g.globalAlpha = a0 * (1 - t * 0.6);
        g.fillRect(Math.round(x + off - span / 2), y, span, 1);
      }
    } finally { g.restore(); }
  }

  // ---------- 海眼漩渦：越往中間越深，四條帶白沫的旋臂 ----------
  function vortex(g, cx, cy, rx, ry) {
    for (const [k, c] of [[1, '#0b2640'], [0.72, '#081d34'], [0.48, '#061528'], [0.28, '#040d1c']]) {
      const RX = Math.round(rx * k), RY = Math.max(2, Math.round(ry * k));
      for (let dy = -RY; dy <= RY; dy++) {
        const w = Math.round(RX * Math.sqrt(1 - (dy * dy) / (RY * RY)));
        for (let dx = -w; dx <= w; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 0 || x >= 320 || y < 0 || y >= 180) continue;
          const edge = Math.abs(dx) / Math.max(1, w);
          if (edge < 0.8 || dith(x, y, (1 - edge) * 5)) px(g, x, y, 1, 1, c);
        }
      }
    }
    g.save();
    try {
      for (let arm = 0; arm < 4; arm++) {
        const a0 = arm * Math.PI / 2;
        for (let t = 0; t < 1; t += 0.0025) {
          const ang = a0 + t * Math.PI * 3.4, rr = 0.08 + t * 0.92;
          const x = Math.round(cx + Math.cos(ang) * rr * rx), y = Math.round(cy + Math.sin(ang) * rr * ry);
          if (x < 0 || x >= 320 || y < 0 || y >= 180) continue;
          g.globalAlpha = 0.85 - t * 0.55;
          g.fillStyle = t < 0.3 ? '#c8f6ff' : t < 0.62 ? '#5cc4dc' : '#21607e';
          g.fillRect(x, y, t < 0.5 ? 2 : 1, 1);
          if (t < 0.7 && ((x * 7 + y * 3) % 11 === 0)) { g.fillStyle = '#eafcff'; g.fillRect(x, y - 1, 1, 1); }
        }
      }
    } finally { g.restore(); }
  }

  // ---------- 蓮花燈 ----------
  function lotus(g, x, y, s) {
    alpha(g, 0.35, () => { px(g, x - 1, y + 2, 3, 1, '#ffd070'); px(g, x, y + 4, 1, 1, '#ffd070'); });
    if (s) {
      px(g, x - 3, y, 7, 1, '#d4889a'); px(g, x - 2, y - 1, 5, 1, '#f4c4cc');
      px(g, x - 3, y - 2, 1, 1, '#f4c4cc'); px(g, x + 3, y - 2, 1, 1, '#f4c4cc'); px(g, x - 1, y - 2, 3, 1, '#fbe2e4');
      px(g, x, y - 4, 1, 2, '#ffe890'); px(g, x, y - 5, 1, 1, '#fffbe0');
    } else {
      px(g, x - 2, y, 5, 1, '#c87c90'); px(g, x - 1, y - 1, 3, 1, '#f0bcc6');
      px(g, x, y - 2, 1, 1, '#fff0b0');
    }
  }

  FLOOR_ART.gx3 = function (g, R) {
    // 1. 夜空、星、銀河
    P.ditherGrad(g, 0, 110, ['#03061a', '#0a1636', '#142a52', '#21486c']);
    P.milkyWay(g, R, 190, 0, 20, 66, 14, '#34488a', '#a4b6e6');
    P.stars(g, R, 96, 98, '#cfe6ff', '#ffe8b8');
    // 2. 很大的月亮和飄過的雲絲
    P.moon(g, 240, 40, 22, '#f2eed8', '#9ab4dc', '#6a82aa');
    P.cloud(g, 196, 66, 70, 8, '#5a6e98', '#3a4c74', '#222f4e');
    P.cloud(g, 140, 26, 44, 6, '#3c5080', '#2a3a64', '#1a2646');
    P.cloud(g, 6, 82, 44, 5, '#33507a', '#243c62', '#18284a');
    // 3. 遠方海上的山、海霧
    P.peaks(g, R, 108, 26, '#14284a', { lit: '#2a4672', dark: '#0a1630', mist: '#5a7aa4', mistH: 10, mistA: 0.34, count: 6, lightDir: 1 });
    P.mistBand(g, 94, 112, '#6a8cb4', 0.3, 'bell');
    // 4. 海面、月亮的倒影
    P.water(g, R, 108, 180, '#0e2c48', '#040e1e', 240, '#dce8ff');
    // 5. 海眼漩渦（燈樓在正中央）
    vortex(g, TX, 134, 128, 24);
    // 6. 燈光照到的海面、往外放的靈光（畫在燈樓後面）
    P.ditherGlow(g, TX + 24, 128, 46, '#ffd88a', 0.22);
    rays(g, TX, LAMP_Y, [[180, 120, 1], [196, 104, 1], [212, 70, 0], [164, 96, 0], [148, 64, 0], [130, 50, 0], [228, 56, 0], [246, 46, 0], [270, 40, 0], [292, 46, 0], [310, 54, 0], [330, 50, 0], [0, 50, 0], [16, 44, 0], [34, 40, 0]]);
    // 7. 蓮花燈
    for (const [x, y, s] of [[14, 118, 0], [40, 124, 1], [150, 120, 0], [158, 146, 1], [176, 132, 0], [200, 118, 0], [218, 140, 1], [246, 126, 0], [270, 146, 1], [294, 120, 0], [312, 134, 1]]) lotus(g, x, y, s);
    // 8. 燈樓底下的礁石
    for (let y = 114; y <= 140; y++) {
      const t = (y - 114) / 26;
      const hw = Math.round(18 + t * 16 + Math.sin(y * 0.9) * 1.5 + (y > 132 ? (y - 132) * 1.2 : 0));
      const lw = Math.round(hw * (0.55 - t * 0.2));
      px(g, TX - hw, y, hw * 2, 1, '#28324a');
      px(g, TX + hw - lw, y, lw, 1, '#47567a');
      px(g, TX - hw, y, hw - Math.round(hw * 0.45), 1, '#151b2c');
      px(g, TX + hw - 1, y, 1, 1, '#6a7ca0');
    }
    for (const [x, y, w] of [[TX - 22, 124, 6], [TX + 8, 128, 7], [TX - 12, 133, 5], [TX + 18, 120, 4]]) px(g, x, y, w, 1, '#10141f');
    // 石階從燈樓前面繞下礁石
    for (let k = 0; k < 9; k++) { px(g, TX - 4 - k * 2, 118 + k * 2, 7, 1, '#d0cabe'); px(g, TX - 4 - k * 2, 119 + k * 2, 7, 1, '#6c7084'); }
    // 礁石邊的兩座小石燈
    for (const x of [TX - 26, TX + 24]) { px(g, x - 1, 126, 3, 5, '#8a8a90'); px(g, x - 2, 125, 5, 1, '#5a5a66'); px(g, x, 127, 1, 2, '#ffd27a'); }
    // 礁石底的白沫
    alpha(g, 0.8, () => { for (let dx = -46; dx <= 46; dx += 2) { const y = 140 + Math.round(Math.sin(dx * 0.4) * 1.2); px(g, TX + dx, y, (dx % 6 === 0) ? 2 : 1, 1, dx % 4 === 0 ? '#e4faff' : '#8ad8ec'); } });
    // 燈樓的倒影
    reflect(g, TX, 142, 178, '#ffe39a', 0.32, 10);
    // 9. 燈樓：須彌座和欄杆
    for (const [y, c, cr] of [[113, '#eceae4', '#a8a8b8'], [114, '#bcbab2', '#7c7c8c'], [115, '#d8d6ce', '#9a9aaa'], [116, '#c4c2ba', '#86869a'], [117, '#7e7c8a', '#4e4e60']]) {
      px(g, TX - 23, y, 46, 1, c); px(g, TX - 23, y, 13, 1, cr);
    }
    for (let x = TX - 21; x < TX + 22; x += 3) px(g, x, 115, 1, 1, '#9a968c');
    px(g, TX - 22, 109, 44, 1, '#f4f2ea');
    for (let x = TX - 22; x <= TX + 21; x += 4) px(g, x, 109, 1, 4, x < TX - 8 ? '#9a9aaa' : '#e2ded4');
    px(g, TX - 22, 111, 44, 1, '#d0ccc2');
    // 一樓：拱門、門上的匾
    body(g, TX, 92, 108, 14, { slit: true });
    px(g, TX - 5, 98, 10, 11, C.red);
    for (let y = 0; y < 10; y++) { const w = y < 2 ? 4 + y * 2 : 8; px(g, TX - w / 2, 99 + y, w, 1, y < 4 ? C.winHot : C.win); }
    px(g, TX, 101, 1, 8, '#b0602c');
    px(g, TX - 4, 95, 8, 3, '#2a1a12'); px(g, TX - 3, 96, 1, 1, C.gold); px(g, TX, 96, 1, 1, C.gold); px(g, TX + 2, 96, 1, 1, C.gold);
    eave(g, TX, 91, 46, 4, 4);
    // 二到四樓
    body(g, TX, 76, 87, 12, { rail: true, win: 5, slit: true });
    eave(g, TX, 75, 40, 4, 4);
    body(g, TX, 62, 71, 11, { rail: true, win: 5, slit: true });
    eave(g, TX, 61, 36, 4, 3);
    body(g, TX, 50, 57, 10, { rail: true, win: 3 });
    eave(g, TX, 49, 34, 4, 3);
    // 燈亭：四根朱柱，中間供著長明燈
    for (let y = 36; y <= 45; y++) px(g, TX - 9, y, 18, 1, y < 39 ? '#c08040' : '#9a6230');
    for (const [x, c] of [[TX - 10, C.redR], [TX - 4, C.red], [TX + 3, C.red], [TX + 9, C.redL]]) px(g, x, 35, 1, 10, c);
    px(g, TX - 3, 42, 6, 2, '#8a5a28'); px(g, TX - 1, 41, 2, 1, '#c89048');
    px(g, TX - 2, 37, 4, 4, '#ffb040'); px(g, TX - 1, 36, 2, 5, '#ffe68a'); px(g, TX - 1, 37, 2, 3, '#fffbe8'); px(g, TX - 1, 34, 1, 2, '#fff4c0');
    px(g, TX - 11, 44, 22, 1, '#f4f2ea');
    for (let x = TX - 11; x <= TX + 10; x += 2) px(g, x, 45, 1, 1, x < TX - 4 ? '#8c8c9c' : '#d8d4ca');
    // 兩層攢尖頂
    eave(g, TX, 34, 32, 5, 4);
    eave(g, TX, 28, 20, 4, 2);
    for (let k = 0; k < 4; k++) px(g, TX - 4 + k, 24 - k, 8 - k * 2, 1, k % 2 ? C.tile : C.tileL);
    // 塔剎：覆缽、相輪、寶珠
    px(g, TX - 2, 20, 5, 2, C.goldD); px(g, TX + 1, 20, 2, 1, C.gold);
    px(g, TX, 11, 1, 9, C.gold);
    for (const y of [18, 16, 14]) { px(g, TX - 2, y, 5, 1, C.gold); px(g, TX - 2, y, 2, 1, C.goldD); }
    px(g, TX - 1, 8, 3, 3, '#fff4c0'); px(g, TX, 7, 1, 1, '#fffbe8');
    // 塔剎上的兩條長幡，被風吹向右邊
    for (const [y0, c, amp, len] of [[13, '#c83a30', 2, 26], [15, '#e8c060', 1.5, 20]]) {
      for (let i = 0; i < len; i++) {
        const x = TX + 2 + i, y = Math.round(y0 + i * 0.28 + Math.sin(i * 0.45) * amp);
        if ((i < len * 0.7) || dith(x, y, 1 - (i - len * 0.7) / (len * 0.3))) px(g, x, y, 1, i < 4 ? 2 : 1, c);
      }
    }
    // 10. 燈亭的光暈
    P.ditherGlow(g, TX, LAMP_Y, 58, '#ffe49a', 0.42);
    P.ditherGlow(g, TX, LAMP_Y, 20, '#fff8dc', 0.62);
    P.ditherGlow(g, TX, 8, 8, '#fff6c8', 0.6);
    // 11. 左下的濕石棧道和盡頭的石燈籠
    const edge = () => 320;   // 棧道橫過整個前方，隊伍和敵人都站得到
    for (let y = 154; y < 180; y++) {
      const e = edge(y);
      for (let x = 0; x < e; x++) {
        const t = (y - 154) / 26;
        let c = t < 0.15 ? '#3c4a66' : t < 0.55 ? '#28324a' : '#1c2436';
        if (y === 154) c = '#6a7ca0';
        else if (y === 155) c = '#4a5a7c';
        px(g, x, y, 1, 1, c);
      }
    }
    // 石板縫
    for (const [y, x0] of [[161, 0], [169, 0]]) px(g, x0, y, edge(y), 1, '#141a2a');
    for (const [x, y0, y1] of [[34, 156, 161], [92, 156, 161], [62, 162, 169], [120, 162, 169], [18, 170, 180], [78, 170, 180], [138, 170, 180], [150, 156, 161], [208, 156, 161], [266, 156, 161], [178, 162, 169], [236, 162, 169], [294, 162, 169], [198, 170, 180], [258, 170, 180], [314, 170, 180]]) px(g, x, y0, 1, y1 - y0, '#141a2a');
    // 石板上的水光：月光偏冷，燈光偏暖
    alpha(g, 0.5, () => {
      for (const [x, y, w, c] of [[40, 158, 10, '#8aa0c8'], [12, 164, 6, '#8aa0c8'], [100, 165, 12, '#ffd890'], [70, 174, 9, '#8aa0c8'], [128, 158, 8, '#ffd890'], [140, 168, 5, '#ffd890'], [186, 159, 9, '#8aa0c8'], [222, 166, 12, '#8aa0c8'], [246, 158, 10, '#8aa0c8'], [270, 174, 10, '#8aa0c8'], [296, 159, 8, '#8aa0c8'], [206, 174, 7, '#8aa0c8']]) px(g, x, y, w, 1, c);
    });
    // 石燈籠
    const SX = 9;
    px(g, SX - 4, 152, 9, 2, '#5a5e6c'); px(g, SX - 2, 140, 5, 12, '#7c8090'); px(g, SX - 2, 140, 2, 12, '#9ca0ae');
    px(g, SX - 4, 138, 9, 2, '#5a5e6c'); px(g, SX - 3, 131, 7, 7, '#6e7282'); px(g, SX - 1, 133, 3, 3, '#ffcf70'); px(g, SX, 134, 1, 1, '#fff2c0');
    px(g, SX - 5, 129, 11, 2, '#4a4e5c'); px(g, SX - 6, 128, 2, 1, '#4a4e5c'); px(g, SX + 5, 128, 2, 1, '#4a4e5c'); px(g, SX - 1, 126, 3, 3, '#5a5e6c');
    return {
      L: [
        { x: TX, y: LAMP_Y, c: '#fff0a0', r: 24 },
        { x: TX, y: 103, c: '#ffd080', r: 9 },
        { x: TX, y: 134, c: '#60e0f0', r: 16 },
        { x: SX, y: 134, c: '#ffc060', r: 9 },
        { x: 40, y: 122, c: '#ffd070', r: 5 },
        { x: 218, y: 138, c: '#ffd070', r: 5 },
      ],
      fx: ['fog', 'sparkles'],
    };
  };
})();

;
// ===== [v98arena.js] 頭目站在水裡、岩漿裡的時候跟背景接起來 =====
// 用途：頭目站在水裡、岩漿裡的時候跟背景接起來（說明見 docs/戰鬥特效與頭目場地-2026-12-13.md）。場地本身都直接畫在各層的背景裡
// ============================================================
//  v98：
//  ・燼心地龍的岩漿柱原本從半空中噴出來：v55env 找岩漿河高度的方法把岩漿河上方那片橘色光暈（隔一列亮一列）當成了河面。
//    改成找河面那一條最亮的黃白色線（crest），岩漿柱、冒泡、落下的岩漿團都從河面開始（熔岩石魔的岩漿河也用同一個方法）；
//    岩漿柱的底部多畫一圈鼓起、往兩邊翻開的岩漿（包 Explore.drawPart）
//  ・雲頂瑤池（流霞蛟王）、海眼燈塔（玄溟巨鰲）、眼底深淵（沉淵古鯨）：戰鬥時頭目身前多一層水面，蓋住沒入水中的下半身
//  ・包 Explore.bgFor：頭目倒下以後背景跟著變（After201.fresh）
// ============================================================
const Arena98 = (function () {
  'use strict';
  if (typeof Explore === 'undefined') return null;

  const bf0 = Layers.below('Explore.bgFor', 'v98arena', Explore);
  Layers.add('Explore.bgFor', 'v98arena', function (id) {
    if (typeof After201 !== 'undefined') After201.fresh(id);   // 頭目倒下以後背景跟著變
    return bf0.apply(this, arguments);
  }, Explore);

  // ---------- 流霞蛟王：戰鬥時身前一層水面 ----------
  function waterFront(g, x, w, t) {
    const x0 = Math.max(150, Math.round(x + 6)), x1 = Math.min(320, Math.round(x + w));
    if (x1 <= x0) return;
    const rows = [[152, '#2c2668', 0.45], [153, '#241f5a', 0.58], [154, '#1a1648', 0.66]];   // 155 以下是石台
    for (const [y, c, a] of rows) { g.globalAlpha = a; g.fillStyle = c; g.fillRect(x0, y, x1 - x0, 1); }
    // 水面那條亮線：跟著時間起伏，斷成一段一段
    g.globalAlpha = 0.85; g.fillStyle = '#c8bcf6';
    for (let xx = x0; xx < x1; xx++) {
      const v = FX.sea(xx * 1.7, t);
      if (v < -0.12 && Math.sin(xx * 0.9) < 0.6) continue;   // 浪尖連成一段，浪谷斷開
      g.fillRect(xx, 151 - Math.round(v * 1.3), 1, v > 0.55 ? 2 : 1);
    }
    // 兩三道往外擴散的水紋
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.45 + i / 3) % 1), cx = x + w * (0.35 + 0.22 * i), half = 10 + k * 26, y = 152 + Math.round(k * 2);
      g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#ece4ff';
      g.fillRect(Math.round(cx - half), y, Math.round(half * 0.5), 1); g.fillRect(Math.round(cx + half * 0.5), y, Math.round(half * 0.5), 1);
    }
  }
  if (typeof BOSS57 !== 'undefined') {
    BOSS57.fx = BOSS57.fx || {};
    const f0 = BOSS57.fx.xiadragon;
    BOSS57.fx.xiadragon = function (g, x, y, w, t, layer) {
      const out = f0 ? f0.apply(this, arguments) : undefined;
      if (layer === 'front') {
        let fid = null; try { const fd = Explore.floorDef(); fid = fd && fd.id; } catch (e) { Dbg.err(e); }
        if (fid === 'w3') { g.save(); try { waterFront(g, x, w, t); } finally { g.restore(); } }
      }
      return out;
    };
    // 玄溟巨鰲 & 沉淵古鯨：自然流動的半透明海面水紋（無黑邊、不死板）
    const seaRipple = (id, g, x, y, w, t, layer, surfV, cDeep, cFoam) => {
      const k = w / 24, sy = Math.round(y + surfV * k), cx = Math.round(x + w * 0.56), shore = BOSS57.shore(id);
      g.save();
      try {
        if (shore) { g.beginPath(); g.rect(0, 0, 320, shore); g.clip(); }   // 水波不畫到石台上
        if (layer === 'back') {
          // 背後緩慢擴散的深海波紋半弧
          for (let i = 0; i < 3; i++) {
            const u = ((t * 0.32 + i / 3) % 1), rx = w * (0.28 + u * 0.42), ry = Math.max(3, rx * 0.14);
            g.globalAlpha = 0.28 * (1 - u); g.fillStyle = cFoam; Env201.wave(g, cx, sy + 1, rx, ry, true);
          }
        } else if (layer === 'front') {
          // 前景貼水處柔和漸層水面＋起伏碎浪亮線＋半透明擴散水紋
          const x0 = Math.max(115, Math.round(x + w * 0.12)), x1 = Math.min(320, Math.round(x + w * 0.98));
          for (let dy = 0; dy < 5; dy++) {
            g.globalAlpha = (0.32 - dy * 0.055); g.fillStyle = cDeep;
            g.fillRect(x0, sy + dy, x1 - x0, 1);
          }
          for (let xx = x0; xx < x1; xx += 2) {
            const wv = FX.sea(xx * 1.4, t * 0.9);   // 一道道浪尖往岸邊走，尖的地方亮、谷的地方斷開
            if (wv < 0.02) continue;
            const wy = sy + 1 - Math.round(wv * 2.2);
            g.globalAlpha = Math.min(0.72, 0.3 + wv * 0.4); g.fillStyle = wv > 0.6 ? '#e8fcff' : cFoam;
            g.fillRect(xx, wy, 2, 1);
          }
          for (let i = 0; i < 3; i++) {
            const u = ((t * 0.36 + i / 3) % 1), rx = w * (0.22 + u * 0.38), ry = Math.max(3, rx * 0.15);
            g.globalAlpha = 0.36 * (1 - u); g.fillStyle = i % 2 ? '#e8fcff' : cFoam; Env201.wave(g, cx, sy + 2 + u * 3, rx, ry);
          }
        }
      } finally { g.restore(); }
    };
    const g0 = BOSS57.fx.guiao;
    BOSS57.fx.guiao = function (g, x, y, w, t, layer) {
      const out = g0 ? g0.apply(this, arguments) : undefined;
      seaRipple('guiao', g, x, y, w, t, layer, 20.9, '#123854', '#7ce0f5');
      return out;
    };
    const w0 = BOSS57.fx.deepwhale;
    BOSS57.fx.deepwhale = function (g, x, y, w, t, layer) {
      const out = w0 ? w0.apply(this, arguments) : undefined;
      seaRipple('deepwhale', g, x, y, w, t, layer, 21.0, '#0c2648', '#68d0f8');
      return out;
    };
  }

  // ---------- 岩漿河的高度：找河面那條最亮的黃白線 ----------
  const CREST = { q7: 130 };   // 熔爐之心的岩漿湖遠的那一邊是弧形的，找不到一整排的亮線，直接寫
  function crest(fid) {
    if (!fid) return null;
    if (CREST[fid] !== undefined) return CREST[fid];
    let y0 = null;
    try {
      const c = Explore.bgFor(fid).c, W = c.width, d = c.getContext('2d').getImageData(0, 0, W, c.height).data;
      for (let y = 40; y < c.height - 2; y++) {
        let n = 0;
        for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i] > 230 && d[i + 1] > 170 && d[i + 2] < 190) n++; }
        if (n > W * 0.6) { y0 = y + 1; break; }
      }
    } catch (e) { Dbg.err(e); }
    return (CREST[fid] = y0);
  }
  if (typeof Env55 !== 'undefined' && Env55.T) {
    for (const id of ['emberwyrm', 'lavagolem']) {
      const T = Env55.T[id];
      if (!T || T._v98) continue;
      T._v98 = 1;
      for (const k of ['calm', 'rage', 'burst']) {
        const f = T[k];
        if (typeof f !== 'function') continue;
        T[k] = function () {
          const args = Array.prototype.slice.call(arguments), i = args.length - 1, c = args[i];
          if (c && typeof c === 'object' && 'lava' in c) {
            let fid = null; try { const fd = Explore.floorDef(); fid = fd && fd.id; } catch (e) { Dbg.err(e); }
            const y = crest(fid);
            if (y != null) args[i] = Object.assign({}, c, { lava: y });
          }
          return f.apply(this, args);
        };
      }
    }
  }

  // 岩漿柱的底部：河面先鼓起一圈、往兩邊翻開，看得出是從岩漿裡噴上來的
  function jetBase(g, p, life) {
    const k = Math.sin(Math.min(1, life) * Math.PI);
    if (k < 0.05) return;
    Env201.jetFoot(g, Math.round(p.x), Math.round(p.y), p.w || 3, k, p.t);
  }
  const dp0 = Layers.below('Explore.drawPart', 'v98arena', Explore);
  Layers.add('Explore.drawPart', 'v98arena', function (g, p, life) {
    const out = dp0 ? dp0.apply(this, arguments) : undefined;
    if (p && p.k === 'b55jet') { try { jetBase(g, p, life); } catch (e) { Dbg.err(e); } }
    return out;
  }, Explore);

  return { crest, waterFront, jetBase };
})();

;
// ===== [v98fx.js] 技能和頭目的特效加強（只動畫面，不用亂數）：包 `VFX[k]`，五雷正法、天罡雷陣、掌心雷、穿雲箭、連珠箭雨、青嵐… =====
// 用途：技能和頭目的特效加強（只動畫面，不用亂數）：包 `VFX[k]`，五雷正法、天罡雷陣、掌心雷、穿雲箭、連珠箭雨、青嵐劍訣、劍氣縱橫、飛刀、金鈴快刀、萬劍歸宗、轅門射戟在原本的動畫上再畫一層（時間跟 v38fx 一樣）；包 `VFX.m39`，頭目蓄力重擊加光柱、地裂、碎石、畫面泛色（吐息加扇形火、光束加粗、群體掃擊加弧光），全隊招每個人腳下一圈光，開始蓄力時腳下法陣收緊；殺招蓄勢時包 `Explore.drawFx` 畫轉動的殺陣和往上竄的氣，包 `VFX.kill74`／`break74`／`rise74` 加大出手、破解、站起來的特效；`KILL72.T` 裡沒有掛 v74 出手特效的新殺招，開打時自動補掛
// ============================================================
//  v98：加強幾招技能特效，和頭目的重擊、全隊招、殺招特效
//  ・技能（11 招，原本的動畫照舊，上面再加一層；招式長度、命中時間都不變，戰鬥節奏不受影響）：
//      五雷正法：粗的主雷加分岔、雲底被照亮、劈到地上炸開一圈光，電弧沿著地面亂竄，每一道雷畫面白一下
//      天罡雷陣：落下的雷改成粗雷加分岔、地上電弧；最後那道天雷變成粗雷柱，地面裂開、金光震開
//      掌心雷：雷球變大、有拖尾和亂竄的電弧；炸開的雷網改成粗的分岔雷
//      穿雲箭：箭頭發光、拖著一道風痕和螺旋氣流；射中之後一道光穿過敵人往後飛
//      連珠箭雨：每支落下的箭拖著金色光痕，插中時閃一下
//      青嵐劍訣：三道劍風畫成彎月形的風刃，收劍的大十字更粗、震開一圈風
//      劍氣縱橫：每道劍氣多一層寬的光帶和劍尖的亮點，最後整張劍網一起亮起來
//      飛刀：飛刀拖著光痕，釘中時閃一下
//      金鈴快刀：每一刀畫成金色的彎月刀光，最後一刀橫掃的光帶更寬
//      萬劍歸宗：天上等著的劍有光暈、落下的劍拖著劍光、插中地面時閃一下；萬劍歸一時光芒往外爆開
//      轅門射戟：射出的那一箭更粗更亮，正中小枝時一道金光柱從天直落
//  ・頭目的蓄力重擊：打中的人身上一道光柱、地面裂開、碎石飛起、震波加大，畫面四周泛起頭目的顏色；
//    吐息類多一道扇形的火（氣），掃過全隊的招式多一道橫掃過去的弧光，光束類的光束加粗
//  ・頭目回合結束的全隊招（噴發、浪潮、光柱……）：每個人腳下一圈光、畫面四周泛色，岩漿柱和光柱底部更亮
//  ・頭目開始蓄力：一圈法陣在腳下收緊
//  ・殺招：蓄勢時腳下多一座轉動的殺陣（六角陣、符文）、身邊往上竄的氣、畫面四周泛色、每隔一陣子從身上盪開一圈；
//    打出來時能量先從四面八方收進頭目身上，再一道裂痕沿著地面衝向隊伍，打中的人身上落下光柱；
//    被破解時殺陣碎成一片片往外飛；畫戟戰魂站起來的火柱更高更亮
//  ・之後新加的殺招如果沒有掛上 v74 的出手特效，戰鬥時會自動補掛（同一套「殺」字印與衝擊）
//  ・只動畫面：畫法全部用固定的算式，不呼叫亂數，不改傷害、順序、節奏；無頭模擬、快轉不會跑到這裡
// ============================================================

(function () {
  'use strict';
  if (typeof VFX === 'undefined' || typeof FX === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;

  // ---------- 小工具（不用亂數） ----------
  const PI = Math.PI;
  const seg = FX.seg, lerp = FX.lerp;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q);
  const GY = 166;
  const frac = (v) => v - Math.floor(v);
  const R = (e, i) => frac(Math.sin((e.seed || 0) * 0.37 + i * 12.9898) * 43758.5453);   // 跟 v38 同一套「同一招固定的亂數」
  const H = (i) => frac(Math.sin(i * 78.233 + 1.7) * 43758.5453);
  const TG = (e) => (e.to && e.to[0]) || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);
  const MID = (e) => { const L = LIST(e); return { x: L.reduce((s, t) => s + t.x, 0) / L.length, y: L.reduce((s, t) => s + t.y, 0) / L.length }; };
  const TOP = (t) => t.y - (t.h || 40) / 2;
  const IMP = (k, d) => { const m = E.fxImp; return m && Number.isFinite(m[k]) ? m[k] : d; };
  const lit = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };
  const glow = (g, x, y, r, c, a) => FX.glow(g, x, y, Math.max(1.5, r), c, CL(a));
  const ring = (g, x, y, r, w, c, a, sy) => FX.ring(g, x, y, r, Math.max(0.3, w), c, CL(a), sy == null ? 1 : sy);
  const star = (g, x, y, r, c, a, n) => FX.star(g, x, y, Math.max(0.5, r), c, CL(a), n || 4);
  const ell = (g, x, y, rx, ry, c, a) => FX.disc ? FX.disc(g, x, y, rx, ry, c, CL(a)) : (g.globalAlpha = CL(a), g.fillStyle = c, g.fillRect(Math.round(x - rx), Math.round(y - ry), Math.max(1, Math.round(rx * 2)), Math.max(1, Math.round(ry * 2))));
  const P = (g, x, y, w, h, c, a) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const stroke = (g, pts, w, c, a) => {
    if (a <= 0.003 || pts.length < 2) return;
    for (let i = 0; i < pts.length - 1; i++) FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c, CL(a));
  };
  // 折線（閃電、裂痕）：sd 決定形狀
  const zig = (x0, y0, x1, y1, sd, amp, step) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(L / (step || 9))), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, pts = [[x0, y0]];
    for (let i = 1; i < n; i++) {
      const u = i / n, off = (Math.sin(sd * 37.1 + i * 7.3) + 0.5 * Math.sin(sd * 11.7 + i * 13.1)) * amp * (1 - Math.abs(u - 0.5) * 0.7);
      pts.push([x0 + (x1 - x0) * u + nx * off, y0 + (y1 - y0) * u + ny * off]);
    }
    pts.push([x1, y1]);
    return pts;
  };
  // 一道粗雷：外光、本體、白芯，加幾條分岔
  const bolt = (g, x0, y0, x1, y1, o) => {
    const sd = o.sd || 0, w = o.w || 4, col = o.col || '#a0c0ff', a = o.a == null ? 1 : o.a;
    const pts = zig(x0, y0, x1, y1, sd, o.amp == null ? 6 : o.amp, o.step || 9);
    lit(g, () => {
      stroke(g, pts, w * 2.6, col, 0.22 * a);
      stroke(g, pts, w * 1.25, col, 0.7 * a);
      stroke(g, pts, Math.max(1, w * 0.5), '#ffffff', a);
      const nb = o.br == null ? 3 : o.br, ang0 = Math.atan2(y1 - y0, x1 - x0);
      for (let b = 0; b < nb && pts.length > 2; b++) {
        const i = 1 + Math.floor(frac(sd * 3.1 + b * 1.7) * (pts.length - 2)), [bx, by] = pts[i];
        const dir = b % 2 ? 1 : -1, len = (o.blen || 18) * (0.6 + 0.6 * frac(sd * 5.3 + b)), an = ang0 + dir * (0.45 + 0.45 * frac(sd * 7.7 + b));
        const bp = zig(bx, by, bx + Math.cos(an) * len, by + Math.sin(an) * len, sd + b * 3.3, 3, 6);
        stroke(g, bp, w * 0.9, col, 0.45 * a); stroke(g, bp, Math.max(1, w * 0.3), '#ffffff', 0.85 * a);
      }
    });
    return pts;
  };
  // 沿著地面亂竄的電弧
  const groundArcs = (g, x, y, r, sd, a, col) => {
    for (let i = 0; i < 6; i++) {
      const an = i * PI / 3 + frac(sd * 0.13 + i * 0.37) * 0.8, ex = x + Math.cos(an) * r, ey = y + Math.sin(an) * r * 0.22;
      const pts = zig(x, y, ex, ey, sd + i * 2.1, 2, 4);
      stroke(g, pts, 2.2, col, 0.5 * a); stroke(g, pts, 1, '#ffffff', 0.9 * a);
    }
  };
  // 地面裂痕
  const cracks = (g, x, y, r, sd, a, col) => {
    for (let i = 0; i < 7; i++) {
      const an = i * PI * 2 / 7 + H(sd + i) * 0.6, L = r * (0.6 + 0.5 * H(sd + i + 9));
      const pts = zig(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L * 0.24, sd + i, 1.6, 4);
      stroke(g, pts, 2, '#1a1010', 0.55 * a);
      lit(g, () => stroke(g, pts, 1, col, 0.9 * a));
    }
  };
  // 彎月形的刀光（an 方向、半長 L、grow 長到哪裡，純像素分段折線）
  const crescent = (g, cx, cy, an, L, grow, w, col, a) => {
    if (grow <= 0 || a <= 0.003) return;
    const cs = Math.cos(an), sn = Math.sin(an), sx = cx - cs * L, sy = cy - sn * L, d = lerp(-L, L, grow), ex = cx + cs * d, ey = cy + sn * d;
    const mx = (sx + ex) / 2 - sn * L * 0.42 * grow, my = (sy + ey) / 2 + cs * L * 0.42 * grow;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, v = 1 - u;
      pts.push([v * v * sx + 2 * v * u * mx + u * u * ex, v * v * sy + 2 * v * u * my + u * u * ey]);
    }
    stroke(g, pts, w, col, a);
  };
  // 畫面四周泛起一層顏色
  const vignette = (g, c, a) => {
    if (a <= 0.004) return;
    g.save();
    try { for (let i = 0; i < 6; i++) { g.globalAlpha = CL(a * (1 - i / 6) * 0.5); g.fillStyle = c; const w = 4 + i * 5; g.fillRect(0, 0, 320, w); g.fillRect(0, 180 - w, 320, w); g.fillRect(0, 0, w, 180); g.fillRect(320 - w, 0, w, 180); } }
    finally { g.restore(); }
  };
  const live = () => { const r = E.run; return !!(r && !E.headless && typeof document !== 'undefined' && !r.fast); };
  // 特效畫壞了不影響戰鬥，只記下最近幾筆錯誤（主控台查 Fx98.err）
  const ERR = [];
  const oops = (err) => { if (ERR.length < 20) ERR.push(String((err && err.stack) || err).slice(0, 300)); };
  (typeof window !== "undefined" ? window : globalThis).Fx98 = { err: ERR };

  // 在原本的特效上面再畫一層；原本的回傳（白閃、壓暗）照舊，白閃取比較亮的
  const boost = (k, fn) => {
    const f0 = VFX[k];
    if (typeof f0 !== 'function' || f0._v98) return;
    const w = function (g, e, p) {
      const o = f0.apply(this, arguments) || {};
      let add = null;
      g.save();
      try { add = fn(g, e, p, o); } catch (err) { oops(err); } finally { g.restore(); }
      if (add && (add.flash || 0) > (o.flash || 0)) o.flash = add.flash;
      return o;
    };
    w._v98 = 1;
    VFX[k] = w;
  };

  // ============================================================
  //  一、技能
  // ============================================================
  // 五雷正法
  boost('wulei', (g, e, p) => {
    const imp = IMP('wulei', 0.4), t = TG(e);
    let fl = 0;
    for (let k = 0; k < 5; k++) {
      const st = imp + k * 0.09, q = seg(p, st, st + 0.13);
      if (q <= 0 || q >= 1) continue;
      const x0 = t.x - 24 + k * 12, y0 = 22, x1 = t.x + (k - 2) * 4, y1 = t.y + 6, a = 1 - q, sd = Math.floor(e.t * 24) + k * 13;
      lit(g, () => glow(g, x0, y0 - 2, 16, '#c8dcff', 0.7 * a));   // 雲底被照亮
      if (q < 0.6) {
        bolt(g, x0, y0, x1, y1, { sd, w: 4.5, col: '#8ab4ff', a: 1 - q / 0.6 * 0.5, br: 3, blen: 16 });
        bolt(g, x1, y1, x1 + (k - 2) * 2, GY - 1, { sd: sd + 5, w: 3, col: '#8ab4ff', a: 1 - q / 0.6, br: 1, blen: 10 });
      }
      lit(g, () => {
        ell(g, x1, GY, 22 * (0.6 + q), 4, '#a8c8ff', 0.5 * a);
        ell(g, x1, GY, 9, 2, '#ffffff', 0.8 * a);
        groundArcs(g, x1, GY, 14 + q * 16, sd, a, '#c0d8ff');
        glow(g, x1, y1, 14 * a + 4, '#c8dcff', 0.8 * a);
      });
      if (q < 0.2) fl = Math.max(fl, 0.3 * (1 - q / 0.2));
    }
    return { flash: fl };
  });

  // 天罡雷陣
  boost('tiangang', (g, e, p) => {
    const imp = IMP('tiangang', 0.45), list = LIST(e);
    let fl = 0;
    list.forEach((t, i) => {
      for (let k = 0; k < 4; k++) {
        const st = imp + k * 0.09 + i * 0.03, q = seg(p, st, st + 0.1);
        if (q <= 0 || q >= 1) continue;
        const x0 = t.x + (R(e, k + i * 4) - 0.5) * 30, x1 = t.x + (R(e, k + i * 4 + 9) - 0.5) * 14, a = 1 - q, sd = Math.floor(e.t * 24) + k * 7 + i * 31;
        if (q < 0.6) bolt(g, x0, 0, x1, GY - 4, { sd, w: 3.6, col: '#90b0ff', a: 1 - q / 0.6 * 0.5, br: 2, blen: 14 });
        lit(g, () => { ell(g, x1, GY, 18, 3.5, '#a8c8ff', 0.5 * a); groundArcs(g, x1, GY, 10 + q * 14, sd, a, '#c0d8ff'); });
        if (q < 0.15) fl = Math.max(fl, 0.18);
      }
    });
    const f = seg(p, 0.86, 1);
    if (f > 0 && f < 1) list.forEach((t, i) => {
      const a = 1 - f, sd = Math.floor(e.t * 24) + i * 17;
      bolt(g, t.x + 3, 0, t.x, GY - 2, { sd, w: 8 * a + 3, col: '#a8c4ff', a, br: 4, blen: 24, amp: 4 });
      lit(g, () => { ell(g, t.x, GY, 40 * (0.5 + f), 6, '#ffe890', 0.55 * a); glow(g, t.x, GY - 6, 26 * a + 6, '#ffffff', 0.7 * a); groundArcs(g, t.x, GY, 20 + f * 30, sd + 3, a, '#ffe8a0'); });
      ring(g, t.x, GY, 14 + f * 50, 3 * a + 0.5, '#fff0b0', a, 0.25);
      cracks(g, t.x, GY, 30 * OUT(f) + 6, i * 5 + 3, a, '#ffe8a0');
    });
    return { flash: f > 0 && f < 0.08 ? 0.55 : fl };
  });

  // 掌心雷
  boost('zhangxin', (g, e, p) => {
    const imp = IMP('zhangxin', 0.45), t = TG(e), c = e.from, hx = c.x + 8, hy = c.y - 12;
    const q = seg(p, 0.28, imp);
    if (q > 0 && q < 1) {
      const x = lerp(hx, t.x, q), y = lerp(hy, t.y, q), sd = Math.floor(e.t * 30), qb = Math.max(0, q - 0.25);
      lit(g, () => {
        stroke(g, [[lerp(hx, t.x, qb), lerp(hy, t.y, qb)], [x, y]], 6, '#80a8ff', 0.3);
        glow(g, x, y, 14, '#a0c0ff', 0.9); ell(g, x, y, 4.5, 4.5, '#e8f0ff', 0.95);
      });
      for (let k = 0; k < 4; k++) { const an = sd * 0.7 + k * 1.57; bolt(g, x, y, x + Math.cos(an) * 12, y + Math.sin(an) * 9, { sd: sd + k, w: 1.6, col: '#a8c8ff', a: 0.9, br: 0, amp: 2, step: 4 }); }
    }
    const r = seg(p, imp, 1);
    if (r > 0 && r < 0.75) {
      const a = 1 - r / 0.75, sd = Math.floor(e.t * 24);
      for (let k = 0; k < 7; k++) { const an = k * 0.9 + R(e, k) * 0.6, L = 14 + r * 34; bolt(g, t.x, t.y, t.x + Math.cos(an) * L, t.y + Math.sin(an) * L * 0.8, { sd: sd + k * 5, w: 2.4, col: '#90b8ff', a, br: 1, blen: 8, amp: 3, step: 6 }); }
      lit(g, () => glow(g, t.x, t.y, 22 * a + 6, '#c8dcff', 0.9 * a));
      ring(g, t.x, t.y, 8 + r * 36, 2.5 * a + 0.5, '#e0ecff', a);
    }
    return { flash: r > 0 && r < 0.07 ? 0.38 : 0 };
  });

  // 毒萃箭（原穿雲箭：改為翠綠＋毒紫螺旋毒流與穿透毒霧）
  boost('chuanyun', (g, e, p) => {
    const imp = IMP('chuanyun', 0.5), t = TG(e), c = e.from, bx = c.x + 8, by = c.y - 12;
    const dx = t.x - bx, dy = t.y - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const q = seg(p, 0.32, imp);
    if (q > 0 && q < 1) {
      const x = lerp(bx, t.x, q), y = lerp(by, t.y, q), tl = Math.min(60, L * q);
      lit(g, () => {
        stroke(g, [[x - ux * tl, y - uy * tl], [x, y]], 5, '#68e060', 0.35);
        stroke(g, [[x - ux * tl * 0.6, y - uy * tl * 0.6], [x, y]], 2, '#d8ffb0', 0.9);
        glow(g, x, y, 8, '#78e870', 0.9); star(g, x, y, 6, '#e8ffc0', 1, 4);
        for (let j = 0; j < 12; j++) { const u = j / 12, px = x - ux * tl * u, py = y - uy * tl * u, s = Math.sin(u * 14 - e.t * 30) * 4 * (1 - u); P(g, px - uy * s, py + ux * s, 2, 2, j % 2 ? '#a868e8' : '#78e870', 0.85 * (1 - u)); }
      });
    }
    const tr = seg(p, imp, 1);
    if (tr > 0 && tr < 1) {
      const a = 1 - tr, ex = t.x + ux * 110 * OUT(tr), ey = t.y + uy * 110 * OUT(tr);
      lit(g, () => { stroke(g, [[t.x, t.y], [ex, ey]], 4 * a + 1, '#68e060', 0.55 * a); stroke(g, [[t.x, t.y], [ex, ey]], 1.5, '#d8ffb0', a); glow(g, t.x, t.y, 18 * a + 4, '#80e870', 0.8 * a); });
      ring(g, t.x, t.y, 6 + tr * 24, 2 * a + 0.5, '#a868e8', a, 0.9);
      ring(g, t.x, t.y, 3 + tr * 14, 1.5, '#d8ffb0', a, 0.9);
    }
    return { flash: tr > 0 && tr < 0.06 ? 0.25 : 0 };
  });

  // 連珠箭雨（淬毒箭雨：毒綠與紫光尾跡＋貼地毒煙）
  boost('lianzhu', (g, e, p) => {
    const imp = IMP('lianzhu', 0.5), list = LIST(e), c = e.from;
    lit(g, () => {
      list.forEach((t, ti) => {
        for (let j = 0; j < 9; j++) {
          const st = imp - 0.12 + j * 0.03 + ti * 0.02, q = seg(p, st, st + 0.12), x = t.x + (R(e, j + ti * 9) - 0.5) * 34, yEnd = t.y + 8 - (j % 3) * 4;
          if (q > 0 && q < 1) { const y = lerp(-6, yEnd, q * q); stroke(g, [[x + 2, y - 22], [x, y]], 3, j % 2 ? '#68e060' : '#a868e8', 0.45); stroke(g, [[x + 1, y - 12], [x, y]], 1.5, '#d8ffb0', 0.9); glow(g, x, y, 4, '#78e870', 0.7); }
          else if (q >= 1) { const u = seg(p, st + 0.12, st + 0.26); if (u < 1) { star(g, x, yEnd, 5 * (1 - u) + 2, '#d8ffb0', 1 - u, 4); ring(g, x, yEnd + 2, 3 + u * 8, 1.2, j % 2 ? '#78e870' : '#a868e8', 1 - u, 0.45); } }
        }
      });
      for (let k = 0; k < 5; k++) { const st = 0.04 + k * 0.06, q = seg(p, st, st + 0.15); if (q > 0 && q < 1) { const y = lerp(c.y - 12, -10, q), x = c.x + 12 + q * 30 + k * 2; stroke(g, [[x - 1, y + 16], [x + 2, y]], 3, '#68e060', 0.4); glow(g, x + 2, y, 4, '#d8ffb0', 0.65); } }
    });
  });

  // 青嵐劍訣
  boost('qinglan', (g, e, p) => {
    const imp = IMP('qinglan', 0.3), t = TG(e);
    [-0.75, 0.6, -0.1].forEach((an, k) => {
      const st = imp + k * 0.11, q = seg(p, st - 0.06, st + 0.26);
      if (q <= 0 || q >= 1) return;
      const a = 1 - q, cs = Math.cos(an), sn = Math.sin(an), L = 30, grow = Math.min(1, q * 2.5);
      lit(g, () => {
        crescent(g, t.x, t.y, an, L, grow, 7 * a + 2, '#40c8ff', 0.45 * a);
        crescent(g, t.x, t.y, an, L, grow, 2, '#e8fbff', a);
        for (let j = 0; j < 4; j++) { const o = (j - 1.5) * 4; stroke(g, [[t.x - cs * (L + 12) - sn * o, t.y - sn * (L + 12) + cs * o], [t.x - cs * L * (1 - grow) - sn * o, t.y - sn * L * (1 - grow) + cs * o]], 1, '#a0e8ff', 0.5 * a); }
      });
    });
    const f = seg(p, 0.62, 0.98);
    if (f > 0 && f < 1) {
      const a = 1 - f, Lf = 34 * OUT(Math.min(1, f * 3));
      lit(g, () => {
        stroke(g, [[t.x - Lf, t.y - Lf], [t.x + Lf, t.y + Lf]], 10 * a + 2, '#40c8ff', 0.35 * a);
        stroke(g, [[t.x + Lf, t.y - Lf], [t.x - Lf, t.y + Lf]], 10 * a + 2, '#40c8ff', 0.35 * a);
        glow(g, t.x, t.y, 24 * a + 6, '#a0e8ff', 0.8 * a);
      });
      ring(g, t.x, t.y, 10 + f * 40, 2.5 * a + 0.5, '#c0f0ff', a, 0.7);
    }
    return { flash: p > 0.62 && p < 0.67 ? 0.28 : 0 };
  });

  // 劍氣縱橫（對齊新版八道橫豎斜掠劍氣網＋收招劍意裂痕震波）
  boost('zongheng', (g, e, p) => {
    const list = LIST(e), m = MID(e), x0 = Math.min(...list.map(t => t.x)) - 34, x1 = Math.max(...list.map(t => t.x)) + 34;
    const beam = (pa, pb, q, al) => { stroke(g, [pa, pb], 12 * (1 - q) + 3, '#3cb8ff', 0.32 * al); stroke(g, [pa, pb], 2.2, '#ffffff', al); glow(g, pb[0], pb[1], 9, '#c0f0ff', al); star(g, pb[0], pb[1], 8 * al + 2, '#ffffff', al, 4); };
    lit(g, () => {
      [[0.24, 'h', -18], [0.31, 'd1', -8], [0.38, 'v', 0], [0.45, 'd2', 6], [0.52, 'h', 8], [0.58, 'v', -1], [0.64, 'd1', 10], [0.70, 'v', 1]].forEach(([st, mode, off]) => {
        const q = seg(p, st, st + 0.22);
        if (q <= 0 || q >= 1) return;
        const al = 1 - seg(q, 0.32, 1), gr = OUT(Math.min(1, q * 2.8));
        if (mode === 'h') beam([x0, m.y + off], [lerp(x0, x1, gr), m.y + off], q, al);
        else if (mode === 'v') list.forEach(t => { const x = t.x + off * 11, ya = TOP(t) - 22; beam([x, ya], [x, lerp(ya, GY, gr)], q, al); });
        else if (mode === 'd1') beam([x0, m.y - 36 + off], [lerp(x0, x1, gr), lerp(m.y - 36 + off, m.y + 30 + off, gr)], q, al);
        else beam([x1, m.y - 36 + off], [lerp(x1, x0, gr), lerp(m.y - 36 + off, m.y + 30 + off, gr)], q, al);
      });
      const f = seg(p, 0.8, 1);
      if (f > 0 && f < 1) {
        const a = 1 - f;
        stroke(g, [[x0, m.y - 38], [x1, m.y + 32]], 3.5 * a + 1, '#98e8ff', 0.75 * a);
        stroke(g, [[x1, m.y - 38], [x0, m.y + 32]], 3.5 * a + 1, '#98e8ff', 0.75 * a);
        list.forEach((t, j) => {
          glow(g, t.x, t.y, 28 * a + 6, '#c0f4ff', 0.85 * a);
          cracks(g, t.x, GY, 10 + 22 * OUT(f), j * 7 + 5, a, '#80dcff');
        });
      }
    });
    const f = seg(p, 0.8, 1);
    return { flash: f > 0 && f < 0.08 ? 0.42 : 0 };
  });

  // 飛刀
  boost('feidao', (g, e, p) => {
    const imp = IMP('feidao', 0.35), t = TG(e), c = e.from;
    lit(g, () => {
      for (let k = 0; k < 3; k++) {
        const st = 0.12 + k * 0.08, hit = imp + k * 0.1, q = seg(p, st, hit), ty = t.y - 8 + k * 8;
        const at = (u) => [lerp(c.x + 8, t.x - 4, u), lerp(c.y - 12, ty, u) - Math.sin(u * PI) * 6];
        if (q > 0 && q < 1) { const a1 = at(q), a0 = at(Math.max(0, q - 0.18)); stroke(g, [a0, a1], 3.5, '#c8e0ff', 0.35); stroke(g, [a0, a1], 1.2, '#ffffff', 0.85); glow(g, a1[0], a1[1], 5, '#e0f0ff', 0.7); }
        const u = seg(p, hit, hit + 0.14);
        if (u > 0 && u < 1) { star(g, t.x - 6, ty, 9 * (1 - u) + 2, '#ffffff', 1 - u, 4); ring(g, t.x - 6, ty, 3 + u * 10, 1.2, '#d0e4ff', 1 - u); }
      }
    });
  });

  // 金鈴快刀
  boost('kuaidao', (g, e, p) => {
    const imp = IMP('kuaidao', 0.25), t = TG(e);
    lit(g, () => {
      for (let k = 0; k < 6; k++) {
        const st = imp + k * 0.075, q = seg(p, st, st + 0.16), x = t.x - 10 + k * 4;
        if (q <= 0 || q >= 1) continue;
        const an = k % 2 ? 1.25 : 1.9, L = 18, cs = Math.cos(an), sn = Math.sin(an), v = lerp(-1, 1, Math.min(1, q * 3)), a = 1 - q;
        crescent(g, x, t.y, an, L, (v + 1) / 2, 6 * a + 2, '#ffb020', 0.4 * a);
        crescent(g, x, t.y, an, L, (v + 1) / 2, 1.5, '#fff4c0', a);
        if (q < 0.3) star(g, x + cs * L * v, t.y + sn * L * v, 5, '#ffffff', 1 - q / 0.3, 4);
      }
      const f = seg(p, 0.75, 0.97);
      if (f > 0 && f < 1) { const a = 1 - f, xe = lerp(t.x - 30, t.x + 34, OUT(f)); stroke(g, [[t.x - 30, t.y + 5], [xe, t.y - 3]], 10 * a + 2, '#ffb020', 0.35 * a); stroke(g, [[t.x - 30, t.y + 5], [xe, t.y - 3]], 2, '#ffffff', a); glow(g, xe, t.y - 3, 10, '#ffe080', a); }
    });
    return { flash: p > 0.76 && p < 0.8 ? 0.2 : 0 };
  });

  // 萬劍歸宗
  boost('wanjian', (g, e, p) => {
    const imp = IMP('wanjian', 0.5), list = LIST(e), m = MID(e);
    lit(g, () => {
      list.forEach((t, ti) => {
        for (let j = 0; j < 14; j++) {
          const appear = seg(p, 0.15 + j * 0.012, 0.3 + j * 0.012);
          if (appear <= 0) continue;
          const ox = (R(e, j + ti * 31) - 0.5) * 36, row = j % 3, st = imp - 0.12 + j * 0.022 + ti * 0.03, q = seg(p, st, st + 0.1);
          const x = Math.round(t.x + ox), yEnd = t.y + 6 - row * 4, y = Math.round(lerp(16 + row * 8, yEnd, q * q));
          if (q <= 0) glow(g, x, y - 6, 5, '#a0e8ff', 0.35 * appear);
          else if (q < 1) { stroke(g, [[x, y - 40], [x, y - 10]], 4, '#60d0ff', 0.3); stroke(g, [[x, y - 26], [x, y - 10]], 1.5, '#e8fbff', 0.9); glow(g, x, y - 4, 6, '#c8f4ff', 0.7); }
          else { const u = seg(p, st + 0.1, st + 0.22); if (u < 1) { star(g, x, yEnd, 6 * (1 - u) + 2, '#ffffff', 1 - u, 4); ell(g, x, GY, 8 * (1 - u) + 2, 1.6, '#a0e8ff', 0.6 * (1 - u)); } }
        }
      });
      const f = seg(p, 0.75, 0.9);
      if (f > 0 && f < 1) { for (let k = 0; k < 12; k++) { const an = k * PI / 6, rr = 60 * (1 - f); stroke(g, [[m.x + Math.cos(an) * rr, m.y + Math.sin(an) * rr * 0.6], [m.x + Math.cos(an) * (rr + 16), m.y + Math.sin(an) * (rr + 16) * 0.6]], 6, '#ffe080', 0.3); } glow(g, m.x, m.y, 30 * f + 6, '#fff0c0', 0.6 * f); }
      const fin = seg(p, 0.88, 1);
      if (fin > 0 && fin < 1) { const a = 1 - fin; glow(g, m.x, m.y, 40 * a + 10, '#fff4d0', 0.9 * a); for (let k = 0; k < 8; k++) { const an = k * PI / 4 + 0.2, d = 20 + fin * 70; stroke(g, [[m.x, m.y], [m.x + Math.cos(an) * d, m.y + Math.sin(an) * d * 0.6]], 3 * a + 1, '#ffe080', 0.7 * a); } }
    });
    const fin = seg(p, 0.88, 1);
    return { flash: fin > 0 && fin < 0.12 ? 0.5 : 0 };
  });

  // 轅門射戟
  boost('yuanmen', (g, e, p) => {
    const imp = IMP('yuanmen', 0.62), t = TG(e), c = e.from, bx = c.x + 8, by = c.y - 14, hx = Math.min(312, t.x + 16), ax = hx - 4, ay = TOP(t) - 16 + 4;
    const q = seg(p, imp - 0.12, imp);
    if (q > 0 && q < 1) {
      const x = lerp(bx, ax, q), y = lerp(by, ay, q), q2 = Math.max(0, q - 0.3), tail = [lerp(bx, ax, q2), lerp(by, ay, q2)];
      lit(g, () => { stroke(g, [tail, [x, y]], 8, '#ff6020', 0.35); stroke(g, [tail, [x, y]], 2.5, '#fff0c0', 1); glow(g, x, y, 10, '#ffb060', 0.9); });
    }
    const r = seg(p, imp, 1);
    if (r > 0 && r < 1) {
      const a = 1 - r;
      lit(g, () => {
        stroke(g, [[ax, 0], [ax, GY]], 16 * a + 2, '#ffc040', 0.3 * a);
        stroke(g, [[ax, 0], [ax, GY]], 4 * a + 1, '#fff4c0', 0.8 * a);
        for (let k = 0; k < 12; k++) { const an = k * 0.5236 + 0.26, d = 10 + r * 46; stroke(g, [[ax + Math.cos(an) * 6, ay + Math.sin(an) * 6], [ax + Math.cos(an) * d, ay + Math.sin(an) * d]], 2 * a + 0.5, '#ffe080', a); }
      });
      ring(g, ax, GY, 10 + r * 50, 2.5 * a + 0.5, '#ffd060', a, 0.25);
    }
    return { flash: r > 0 && r < 0.08 ? 0.45 : 0 };
  });

  // ============================================================
  //  二、頭目的重擊、全隊招、開始蓄力（VFX.m39）
  // ============================================================
  const WIDE = typeof MFX39 !== 'undefined' && MFX39.wide ? MFX39.wide : {};
  const debris = (g, x, y, p, sd, cols, n) => {
    const u = seg(p, 0.03, 0.62);
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < n; i++) {
      const an = -PI * (0.15 + 0.7 * H(sd + i)), v = 26 + 34 * H(sd + i + 5), px = x + Math.cos(an) * v * u, py = y + Math.sin(an) * v * u * 1.3 + u * u * 70;
      if (py > 172) continue;
      P(g, px, py, 2, 2, cols[i % cols.length], 1 - u);
    }
  };
  function bossHeavy(g, e, p) {
    const C = e.C || ['#ff4040', '#ffd060', '#ffffff'], S = Math.min(2.2, e.S || 1.4), wide = !!WIDE[e.st];
    const T = wide ? (e.party || []).map(m => ({ x: m.x, y: m.y - 2 })) : [e.tp];
    if (!T.length) return null;
    const env = Math.sin(seg(p, 0.02, 0.75) * PI), q = seg(p, 0.02, 0.7), a = 1 - q;
    const minX = Math.min(...T.map(t => t.x)), maxX = Math.max(...T.map(t => t.x));
    // 招式本身放大
    if (e.st === 'breath' && e.from) {
      const f = e.from, fl = 0.85 + 0.15 * Math.sin(e.t * 40), y0 = Math.min(...T.map(t => t.y)) - 18, y1 = 168;
      lit(g, () => {
        g.globalAlpha = CL(0.28 * env * fl); g.fillStyle = C[0];
        g.beginPath(); g.moveTo(f.x, f.y - 5); g.lineTo(minX - 14, y0); g.lineTo(minX - 14, y1); g.lineTo(f.x, f.y + 5); g.closePath(); g.fill();
        g.globalAlpha = CL(0.32 * env * fl); g.fillStyle = C[1];
        g.beginPath(); g.moveTo(f.x, f.y - 2); g.lineTo(minX - 6, (y0 + y1) / 2 - 8); g.lineTo(minX - 6, (y0 + y1) / 2 + 8); g.lineTo(f.x, f.y + 2); g.closePath(); g.fill();
        glow(g, f.x, f.y, 14 * S * env, C[1], 0.7 * env);
      });
    } else if (e.st === 'beam' && e.from) {
      const f = e.from, t = e.tp, fl = 0.85 + 0.15 * Math.sin(e.t * 60), ab = 1 - seg(p, 0.35, 0.65);
      if (ab > 0) lit(g, () => {
        stroke(g, [[f.x, f.y], [t.x, t.y]], 11 * S * ab * fl, C[1], 0.3 * ab);
        stroke(g, [[f.x, f.y], [t.x, t.y]], 3.5 * S * ab, '#ffffff', 0.9 * ab);
        for (let j = 0; j < 4; j++) { const u = frac(e.t * 2.2 + j / 4); ring(g, lerp(f.x, t.x, u), lerp(f.y, t.y, u), 3 + 4 * S * (1 - u), 1.2, C[1], 0.8 * ab, 1.6); }
      });
    } else if (wide) {
      const u = OUT(seg(p, 0.04, 0.6)), x = lerp(maxX + 46, minX - 46, u), ab = 1 - seg(p, 0.45, 0.8);
      if (ab > 0) lit(g, () => {
        g.lineCap = 'round';
        g.globalAlpha = CL(0.4 * ab); g.strokeStyle = C[1]; g.lineWidth = 8;
        g.beginPath(); g.ellipse(x + 18, 146, 22, 30, 0, PI * 0.62, PI * 1.38); g.stroke();
        g.globalAlpha = CL(ab); g.strokeStyle = '#ffffff'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(x + 18, 146, 22, 30, 0, PI * 0.66, PI * 1.34); g.stroke();
        for (let j = 0; j < 6; j++) P(g, x + 8 + j * 6, 128 + H(j + 3) * 36, 4, 1, j % 2 ? C[1] : '#ffffff', 0.7 * ab);
      });
    }
    // 打中的地方：光柱、地面裂開、碎石、震波
    T.forEach((t, j) => {
      const k = seg(p, 0.04, 0.5), ka = 1 - k, sd = Math.round(t.x) + j * 7;
      if (ka > 0) lit(g, () => {
        stroke(g, [[t.x, Math.max(6, t.y - 46)], [t.x, 166]], 14 * ka * Math.min(1.4, S * 0.8), C[1], 0.3 * ka);
        stroke(g, [[t.x, Math.max(6, t.y - 40)], [t.x, 166]], 3 * ka + 0.5, '#ffffff', 0.85 * ka);
        ell(g, t.x, 166, 24 * (0.5 + k), 4.5, C[1], 0.45 * ka);
      });
      cracks(g, t.x, 166, 10 + 22 * OUT(k), sd, ka * 0.9, C[1]);
      ring(g, t.x, 165, 6 + q * 34 * Math.min(1.6, S), 3 * a + 0.5, C[1], a, 0.22);
      debris(g, t.x, 164, p, sd, ['#d8ccb8', C[2], '#8a7a6a'], 8);
    });
    vignette(g, C[0], 0.45 * (1 - seg(p, 0, 0.5)));
    return { flash: p < 0.06 ? 0.45 : 0 };
  }
  function bossAoe(g, e, p) {
    const c = e.c || '#ff6040', T = e.party || [], env = Math.sin(seg(p, 0, 0.8) * PI);
    T.forEach((m, j) => {
      lit(g, () => { ell(g, m.x, 166, 20, 4, c, 0.45 * env); ell(g, m.x, 166, 9, 2, '#ffffff', 0.5 * env); });
      if (e.sub === 'fire') {
        const qf = seg(p, j * 0.07, j * 0.07 + 0.55);
        if (qf > 0 && qf < 1) {
          const h = Math.round(Math.sin(qf * PI) * 38), w = 7 + Math.round(3 * Math.sin(qf * PI));
          lit(g, () => { g.globalAlpha = 0.3; g.fillStyle = '#ff6020'; g.fillRect(m.x - w - 3, 166 - h - 4, (w + 3) * 2, h + 4); glow(g, m.x, 166 - h, 10, '#ffd060', 0.8); });
          P(g, m.x - w, 163, w * 2, 3, '#ffb040', 0.95); P(g, m.x - w - 2, 161, 2, 2, '#ff9a30', 0.9); P(g, m.x + w, 161, 2, 2, '#ff9a30', 0.9);
        }
      } else if (e.sub === 'spirit') {
        const qs = seg(p, j * 0.08, j * 0.08 + 0.45);
        if (qs > 0 && qs < 1) { const a = 1 - qs; lit(g, () => { stroke(g, [[m.x, 0], [m.x, m.y + 16]], 16 * a, c, 0.25 * a); glow(g, m.x, m.y, 16 * a + 4, '#ffffff', 0.6 * a); }); ring(g, m.x, 165, 6 + qs * 20, 2, '#ffffff', a, 0.3); }
      } else if (e.sub === 'meteor') {
        const qm = seg(p, j * 0.09, j * 0.09 + 0.3);
        if (qm > 0 && qm < 1) { const x = lerp(m.x + 60, m.x, qm), y = lerp(-10, m.y, qm); lit(g, () => { stroke(g, [[lerp(m.x + 60, m.x, Math.max(0, qm - 0.4)), lerp(-10, m.y, Math.max(0, qm - 0.4))], [x, y]], 7, '#ff9030', 0.35); glow(g, x, y, 10, '#ffd060', 0.9); }); }
        else if (qm >= 1) { const s = seg(p, j * 0.09 + 0.3, j * 0.09 + 0.55); if (s < 1) cracks(g, m.x, 166, 8 + s * 16, j * 11 + 1, 1 - s, '#ffb040'); }
      } else if (e.sub === 'stone') {
        const s = seg(p, j * 0.06 + 0.24, j * 0.06 + 0.5);
        if (s > 0 && s < 1) cracks(g, m.x, 166, 6 + s * 14, j * 13 + 2, 1 - s, '#d8ccb8');
      }
    });
    vignette(g, c, 0.35 * (1 - seg(p, 0, 0.6)));
    return { flash: p < 0.08 ? 0.3 * (1 - p / 0.08) : 0 };
  }
  // 仙俠八卦三爻表（乾111、兌011、離101、震001、巽110、坎010、艮100、坤000）
  const BAGUA = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]];
  // 繪製仙俠八卦道紋陣法（layer: 'back' 畫在王身後、'front' 畫在王身前、'all' 全部畫）
  function drawXianFormation(g, cx, fy, rx, rot, c1, c2, a, pulse, layer, h) {
    const ry = Math.max(5, rx * 0.24);
    const isBack = layer === 'back', isFront = layer === 'front', isAll = !isBack && !isFront;
    const arcHalf = (r0, w, col, al) => {
      g.globalAlpha = CL(al); g.strokeStyle = col; g.lineWidth = w;
      if (isBack || isAll) { g.beginPath(); g.ellipse(cx, fy, r0, r0 * 0.24, 0, PI, PI * 2); g.stroke(); }
      if (isFront || isAll) { g.beginPath(); g.ellipse(cx, fy, r0, r0 * 0.24, 0, 0, PI); g.stroke(); }
    };
    lit(g, () => {
      // 1. 雙層仙道外環與內環（嚴格分前後半弧，王的身軀會確實擋住後半環）
      arcHalf(rx, 1.8, c1, 0.72 * a);
      arcHalf(rx * 0.84, 1.1, c2, (0.5 + 0.25 * pulse) * a);
      arcHalf(rx * 0.46, 1.0, c1, 0.48 * a);
      // 2. 內圈太極陰陽微芒（只在王身後繪製，避免壓在王腳前太雜亂）
      if (isBack || isAll) {
        g.globalAlpha = CL(0.22 * a * (0.7 + 0.3 * pulse));
        g.fillStyle = c1; g.beginPath(); g.ellipse(cx, fy, rx * 0.44, ry * 0.44, 0, 0, PI * 2); g.fill();
      }
      // 3. 八角道門靈陣紋（取代西洋六芒星，按每段中點前後分層）
      for (let i = 0; i < 8; i++) {
        const a0 = rot + i * PI / 4, a1 = rot + ((i + 3) % 8) * PI / 4;
        const midS = (Math.sin(a0) + Math.sin(a1)) * 0.5;
        if (isBack && midS >= 0) continue;
        if (isFront && midS < 0) continue;
        stroke(g, [
          [cx + Math.cos(a0) * rx * 0.82, fy + Math.sin(a0) * ry * 0.82],
          [cx + Math.cos(a1) * rx * 0.82, fy + Math.sin(a1) * ry * 0.82],
        ], 1, i % 2 ? c1 : c2, 0.46 * a);
      }
      // 4. 八方位卦象（乾坤震巽坎離艮兌三爻像素紋）與靈珠陣眼
      for (let i = 0; i < 8; i++) {
        const an = rot + i * PI / 4, sa = Math.sin(an);
        if (isBack && sa >= 0) continue;
        if (isFront && sa < 0) continue;
        const ca = Math.cos(an), gx = cx + ca * rx * 0.92, gy = fy + sa * ry * 0.92;
        const tx = -sa, ty = ca * 0.24; // 沿環切線方向
        const gua = BAGUA[i];
        for (let row = 0; row < 3; row++) {
          const rOff = (row - 1) * 1.4, bx = gx + ca * rOff, by = gy + sa * rOff * 0.35;
          if (gua[row]) {
            stroke(g, [[bx - tx * 3.2, by - ty * 3.2], [bx + tx * 3.2, by + ty * 3.2]], 1.1, c2, 0.85 * a);
          } else {
            stroke(g, [[bx - tx * 3.2, by - ty * 3.2], [bx - tx * 0.8, by - ty * 0.8]], 1.1, c2, 0.85 * a);
            stroke(g, [[bx + tx * 0.8, by + ty * 0.8], [bx + tx * 3.2, by + ty * 3.2]], 1.1, c2, 0.85 * a);
          }
        }
        // 外緣星宿符點
        const px = cx + Math.cos(an + PI / 8) * rx * 1.03, py = fy + Math.sin(an + PI / 8) * ry * 1.03;
        P(g, px - 1, py - 1, 2, 2, i % 2 ? '#ffffff' : c2, 0.8 * a);
      }
      // 5. 沿陣法周圍往上竄的仙道靈氣柱（分前後半圈，立體環繞王的身軀）
      if (h) {
        for (let i = 0; i < 10; i++) {
          const an = rot * 1.5 + i * PI / 5, sa = Math.sin(an);
          if (isBack && sa >= 0) continue;
          if (isFront && sa < 0) continue;
          const u = frac(rot * 1.3 + H(i)), x = cx + Math.cos(an) * rx * 0.78, y0 = fy + sa * ry * 0.78, y = y0 - u * h * 0.95;
          stroke(g, [[x, y], [x + Math.sin(rot * 5 + i) * 2, y - 9]], 1.8, i % 2 ? c1 : c2, 0.58 * a * (1 - u));
        }
      }
    });
  }
  function bossCharge(g, e, p) {
    const Pp = e.P;
    if (!Pp) return null;
    const q = seg(p, 0, 0.6), a = Math.sin(Math.min(1, p / 0.9) * PI), fy = Math.min(166, Pp.feet || 166), rx = Math.min(68, (Pp.h || 60) * 0.72) * (1.28 - 0.52 * q);
    drawXianFormation(g, Pp.x, fy, rx, p * 2.6, '#ff4828', '#ffe090', a, 0.7, 'all', Pp.h || 60);
    return null;
  }
  if (typeof VFX.m39 === 'function' && !VFX.m39._v98) {
    const m0 = VFX.m39;
    const w = function (g, e, p) {
      const o = m0.apply(this, arguments) || {};
      if (!e) return o;
      let add = null;
      g.save();
      try {
        if (e.ty === 'hit' && e.heavy && e.boss) add = bossHeavy(g, e, p);
        else if (e.ty === 'mech' && e.kind === 'aoe') add = bossAoe(g, e, p);
        else if (e.ty === 'mech' && e.kind === 'charge') add = bossCharge(g, e, p);
      } catch (err) { oops(err); } finally { g.restore(); }
      if (add && (add.flash || 0) > (o.flash || 0)) o.flash = add.flash;
      return o;
    };
    w._v98 = 1;
    VFX.m39 = w;
  }

  // ============================================================
  //  三、殺招
  // ============================================================
  if (typeof KILL72 === 'undefined') return;
  const K = KILL72;
  const KC = {
    lavagolem: ['#ff5020', '#ffc060'], zombieking: ['#70d070', '#d8ffb0'], blackfox: ['#a070ff', '#e0d0ff'], colossus: ['#f0c060', '#ffffff'],
    swordsoul: ['#a8c8ff', '#ffffff'], skywolf: ['#90a8ff', '#f0f0ff'], halberdsoul: ['#ff4030', '#ffd060'], xiadragon: ['#50a8ff', '#f8b0c0'],
  };
  const kc = (id) => {
    if (KC[id]) return KC[id];
    if (typeof PH113D !== 'undefined' && PH113D[id] && PH113D[id].ph && PH113D[id].ph[0] && PH113D[id].ph[0].aura) {
      const ac = PH113D[id].ph[0].aura.c;
      if (ac && ac.length >= 3) return [ac[0], ac[2]];
    }
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null, c = d && d.pal && d.pal.e;
    return [typeof c === 'string' && c[0] === '#' ? c : '#ff4040', '#ffd060'];
  };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

  // 頭目暴氣／蓄勢的仙俠八卦陣法：以王的身軀為中心，由 Explore.draw 在王身後（back）與身前（front）分兩層繪製，確保前後遮擋精準！
  const SURF_V = { lavagolem: 20.6, emberwyrm: 21.2, guiao: 20.9, deepwhale: 21.0, xiadragon: 21.4, ferrylord: 21.8 };
  const BossFormation = {
    active(b) {
      if (!b || !b.boss || !(b.hp > 0) || !live()) return false;
      const k72 = b.k72 && b.k72.cur && b.k72.cur.left > 0;
      const ph = b.ph113 && b.ph113.cur && b.ph113.cur.left > 0;
      return !!(k72 || ph || b.charging);
    },
    // 二階段起帶有 ring 鬥氣的頭目（玄溟巨鰲、沉淵古鯨、萬機天樞等），陣法也統一由 BossFormation 分前後層繪製，避免出現在王身軀最前景
    phaseRing(b) {
      if (!b || !b.boss || !(b.hp > 0) || !live() || !b.ph113 || !(b.ph113.n >= 2)) return null;
      if (typeof PH113D === 'undefined') return null;
      const D = PH113D[b.id] || PH113D._default;
      const ph = (D && D.ph && (D.ph[b.ph113.n - 2] || D.ph[0])) || null;
      const A = ph && ph.aura;
      return (A && Array.isArray(A.k) && A.k.includes('ring')) ? A : null;
    },
    draw(g, b, cx, y, w, t, layer, L57) {
      const act = BossFormation.active(b);
      const pr = act ? null : BossFormation.phaseRing(b);
      if (!act && !pr) return;
      const [c1, c2] = pr && pr.c && pr.c.length >= 3 ? [pr.c[0], pr.c[2]] : kc(b.id);
      const tt = now(), pulse = 0.5 + 0.5 * Math.sin(tt * (act ? 5 : 3.4));
      const h = L57 ? L57.h : w;
      const rx = Math.min(78, Math.max(36, (w || h) * (act ? 0.54 : 0.52)));
      // 陣法中心 Y 對齊王的實際底盤（泡水／岩漿對齊表面，站地對齊腳底，浮空對齊地面）
      let fy = GY;
      if (SURF_V[b.id] != null && w) fy = Math.min(172, Math.round(y + SURF_V[b.id] * (w / 24)));
      else if (L57 && L57.foot) fy = Math.min(168, L57.foot);
      const isKill = act && !!((b.k72 && b.k72.cur && b.k72.cur.left > 0) || (b.ph113 && b.ph113.cur && b.ph113.cur.left > 0));
      g.save();
      try {
        const spd = isKill ? 0.65 : (act ? 0.45 : 0.34);
        const alpha = isKill ? 0.95 : (act ? 0.62 : 0.68);
        Hard201.run(g, () => drawXianFormation(g, cx, fy, rx, tt * spd, c1, c2, alpha, pulse, layer, h));   // v201：平滑的圈改成一格一格
        if (layer === 'back' && isKill) {
          lit(g, () => glow(g, cx, fy - h * 0.35, h * 0.5 + 6 * pulse, c1, 0.14 + 0.1 * pulse));
        }
      } finally { g.restore(); }
    },
  };
  if (typeof window !== 'undefined') window.BossFormation = BossFormation;
  else globalThis.BossFormation = BossFormation;

  // 蓄勢中：畫面四周泛色與周身擴散氣波（地面仙俠八卦陣法已移交 BossFormation 分前後層繪製，不再遮住王身軀）
  function killCharge(g) {
    const r = E.run, b = r && r.battle;
    if (!b || !b.boss || !(b.hp > 0) || !live()) return;
    const c = (b.k72 && b.k72.cur && b.k72.cur.left > 0) ? b.k72.cur : (b.ph113 && b.ph113.cur && b.ph113.cur.left > 0) ? b.ph113.cur : null;
    if (!c) return;
    let pos; try { pos = E.foePos(b); } catch (err) { return; }
    const h = pos.h || 60, [c1] = kc(b.id), tt = now(), pulse = 0.5 + 0.5 * Math.sin(tt * 5);
    g.save();
    try {
      vignette(g, c1, 0.16 + 0.1 * pulse);
      // 每 1.4 秒從身上盪開一圈
      const ph = frac(tt / 1.4);
      ring(g, pos.x, pos.y, h * 0.3 + ph * h * 0.9, 2.2 * (1 - ph) + 0.4, c1, 0.65 * (1 - ph), 0.8);
    } finally { g.restore(); }
  }

  // 打出來：若已有新版專屬像素大招（PXFX148）則直接交給新版繪製，不再疊畫舊的通用地裂與光柱
  boost('kill74', (g, e, p) => {
    const b = e.from;
    if (!b) return null;
    if (typeof PXFX148 !== 'undefined' && PXFX148.overlayKill) {
      const add = PXFX148.overlayKill(g, e, p);
      if (add) return { flash: add.flash || 0 };
    }
    const cols = e.col || ['#ff4040', '#ffd060'], c1 = cols[0], c2 = cols[1], imp = IMP('kill74', 0.32), h = b.h || 60;
    const gq = seg(p, 0.02, imp);
    if (gq > 0 && gq < 1) lit(g, () => {
      for (let k = 0; k < 14; k++) {
        const an = k * PI / 7 + 0.3, rr = lerp(170, 12, frac(gq * 1.6 + H(k) * 0.4)), x = b.x + Math.cos(an) * rr, y = b.y + Math.sin(an) * rr * 0.6;
        stroke(g, [[x, y], [x - Math.cos(an) * 10, y - Math.sin(an) * 6]], 2, k % 2 ? c1 : c2, 0.8);
      }
      glow(g, b.x, b.y, 10 + gq * h * 0.5, c1, 0.6 * gq);
    });
    const q = seg(p, imp, 0.9);
    if (q > 0 && q < 1) {
      const a = 1 - q, T = e.aoe ? (e.party || []) : [e.tg || (e.party && e.party[1]) || { x: 60, y: 148 }];
      const tx = Math.min(...T.map(m => m.x)) - 14, xe = lerp(b.x, tx, OUT(Math.min(1, q * 1.6)));
      lit(g, () => { g.globalAlpha = CL(0.16 * a); g.fillStyle = c1; g.fillRect(0, 0, 320, 180); });
      // 地上的裂痕
      const pts = zig(b.x, GY, xe, GY, 7.7, 2.2, 6);
      stroke(g, pts, 3, '#140808', 0.6 * a);
      lit(g, () => { stroke(g, pts, 4, c1, 0.5 * a); stroke(g, pts, 1.2, '#ffffff', a); for (let i = 1; i < pts.length - 1; i += 2) stroke(g, [[pts[i][0], GY], [pts[i][0], GY - 6 - 8 * H(i)]], 1.5, c2, 0.7 * a); });
      // 打中的人：光柱
      if (q > 0.25) {
        const k = seg(q, 0.25, 1), ka = 1 - k;
        T.forEach((m, j) => {
          lit(g, () => { stroke(g, [[m.x, 0], [m.x, GY]], 16 * ka + 2, c1, 0.3 * ka); stroke(g, [[m.x, 0], [m.x, GY]], 3 * ka + 1, '#ffffff', 0.85 * ka); ell(g, m.x, GY, 22, 4, c2, 0.5 * ka); });
          cracks(g, m.x, GY, 8 + 16 * OUT(k), j * 9 + 4, ka, c2);
        });
      }
      ring(g, b.x, GY, 20 + q * 210, 4 * a + 1, c2, a, 0.22);
      ring(g, b.x, b.y, 10 + q * 90, 3 * a + 0.4, c1, 0.8 * a, 0.8);
      vignette(g, c1, 0.5 * a);
    }
    return { flash: p >= imp && p < imp + 0.06 ? 0.55 : 0 };
  });
  // 被破解：殺陣碎成一片片往外飛
  boost('break74', (g, e, p) => {
    const b = e.from;
    if (!b) return null;
    const cols = e.col || ['#ff4040', '#ffd060'], c1 = cols[0], c2 = cols[1], h = b.h || 60, a = 1 - seg(p, 0.45, 1);
    for (let i = 0; i < 16; i++) {
      const an = i * PI / 8 + R(e, i) * 0.4, d = OUT(p) * (30 + R(e, i + 3) * 50), x = b.x + Math.cos(an) * d, y = b.y + Math.sin(an) * d * 0.7 + p * p * 30;
      const rot = p * 8 * (i % 2 ? 1 : -1) + i, s = 3 + R(e, i + 7) * 4;
      g.save();
      try {
        g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a); g.fillStyle = i % 3 ? c2 : '#ffffff';
        g.beginPath(); g.moveTo(-s, -s * 0.6); g.lineTo(s, 0); g.lineTo(-s * 0.4, s * 0.8); g.closePath(); g.fill();
        g.strokeStyle = c1; g.lineWidth = 1; g.stroke();
      } finally { g.restore(); }
    }
    lit(g, () => glow(g, b.x, b.y, h * 0.6 * (1 - p) + 6, '#ffffff', 0.7 * a));
    const rr = h * 0.6 + p * 40;
    for (let i = 0; i < 8; i++) { const a0 = i * PI / 4 + 0.1 + p * 0.5, a1 = a0 + PI / 4 - 0.25 - p * 0.3; g.globalAlpha = CL(a); g.strokeStyle = c1; g.lineWidth = 2.5 * a + 0.5; g.beginPath(); g.ellipse(b.x, GY, rr, rr * 0.22, 0, a0, Math.max(a0 + 0.05, a1)); g.stroke(); }
    return { flash: p < 0.06 ? 0.38 : 0 };
  });
  // 畫戟戰魂站起來：火柱更高更亮
  boost('rise74', (g, e, p) => {
    const b = e.from;
    if (!b) return null;
    const h = b.h || 70, a = 1 - seg(p, 0.8, 1), u = OUT(seg(p, 0, 0.5));
    lit(g, () => {
      stroke(g, [[b.x, GY], [b.x, Math.max(0, GY - h * 1.8 * u)]], 28 * a, '#ff4030', 0.25);
      for (let k = 0; k < 7; k++) { const x = b.x + (k - 3) * 5, hh = h * (0.8 + 0.5 * Math.sin(e.t * 18 + k * 1.7)) * u; stroke(g, [[x, GY], [x + Math.sin(e.t * 9 + k) * 3, GY - hh]], 3, k % 2 ? '#ffd060' : '#ff6030', 0.6 * a); }
      glow(g, b.x, GY - h * 0.6 * u, h * 0.6, '#ff6030', 0.45 * a);
    });
    ring(g, b.x, GY, 10 + u * 60, 3 * a + 0.5, '#ffd060', a, 0.22);
    vignette(g, '#ff4030', 0.35 * a);
    return null;
  });

  // 之後新加、還沒掛上 v74 出手特效的殺招：戰鬥時補掛（固定的 seed，不用亂數）
  const pushKill = (bb, id, t) => {
    if (!live() || !bb) return;
    let from; try { from = E.foePos(bb); } catch (err) { return; }
    const r = E.run, cc = kc(id);
    E.sfx.push({ k: 'kill74', t: 0, d: 0, life: VFX_LIFE.kill74 || 1.4, from, to: [], party: r.party.map(m => E.memPos(m)), col: [cc[0], cc[1], [cc[0], cc[1], '#ffffff']], aoe: !!t.aoe, seed: 97, fired: {} });
    if (E.sfx.length > 16) E.sfx.shift();
  };
  const hookLate = (b) => {
    const t = b && K.T && K.T[b.id];
    if (!t || typeof t.release !== 'function' || t._v74 || t._v98) return;
    const rl0 = t.release, id = b.id;
    t._v98 = true;
    t.release = function (bb) { try { if (VFX.kill74) pushKill(bb, id, t); } catch (err) { oops(err); } return rl0.apply(this, arguments); };
  };

  if (E.drawFx && !E.drawFx._v98) {
    const df0 = Layers.below('Explore.drawFx', 'v98fx/kill', E);
    const w = function (g) {
      try { const r = E.run, b = r && r.battle; if (b && b.boss) { hookLate(b); killCharge(g); } } catch (err) { oops(err); }
      return df0.apply(this, arguments);
    };
    w._v98 = 1;
    Layers.add('Explore.drawFx', 'v98fx/kill', w, E);
  }
})();

;
// ===== [v101look.js] 料理評審和客人的長相：十三位副審各有長相（`JUDGE_LOOK101` 掛到 `DUEL_JUDGES[id].l… =====
// 用途：料理評審和客人的長相：十三位副審各有長相（`JUDGE_LOOK101` 掛到 `DUEL_JUDGES[id].look`），黃衣貴客加金冠和摺扇、晏七味加葫蘆；副審在排菜畫面、比賽畫面（`Duel.sidePanel`，評到自己那一項會點頭或皺眉 `Duel.sideReact`）、準備畫面的情報列用頭像（`Duel.sideFace`）；賽前主審介紹完，副審自己說一句（`JUDGE_SAY101`，第一次和再次上場各一句，v46duel.js 的 `introLines` 讀它）；每一類客人好幾種樣子（`GUEST_LOOK101` → `GUEST_TYPES[k].looks`，包場客人照 `BQ_FIG101` 分穿著）；新的頭飾鬍子（HAIR_STYLES）、剪裁（胖身材、圍裙、短打）、二十多種隨身東西。樣式在 css/v101look.css（原本叫 v101.css，跟另一個 session 的 v101.css 撞名，12-14 改名）；v104 起每種客人樣子多了男女 `g`、住店稱呼 `t`、身分 `n`
// ============================================================
//  v101：料理評審各自有自己的長相，客人的樣子變多
//  ・新的頭飾和鬍子（HAIR_STYLES）：八字鬍、山羊鬍、粗眉、瓜皮帽、兜帽、帷帽的紗、髮冠、烏紗帽、穿過髮髻的簪子
//  ・新的衣服剪裁（Char43.OUTFIT）：胖身材、圍裙、短打
//  ・新的隨身東西（Char43.TRAIT）：斧頭、鋤頭、菜籃、摺扇、毛筆、元寶、餐巾、菜刀、錫杖、佩刀、糖葫蘆、
//    藥箱、煙斗、茶壺、包袱、藥草、葫蘆、包子、油紙傘、仙桃、書本、拂塵、手杖
//  ・十三位副審各有長相（JUDGE_LOOK101 → DUEL_JUDGES[id].look）；黃衣貴客、晏七味分得開
//  ・賽前主審介紹完，副審自己說一句（JUDGE_SAY101，第一次上場和再次上場各一句；v46duel.js 的 introLines 讀它）
//  ・副審在排菜畫面、比賽畫面、準備畫面的情報列都用頭像；比賽時的反應在 ui-08.js 的 Duel239.SIDE
//  ・每一類客人有好幾種樣子（GUEST_TYPES[k].looks，sim.js 的 makeGuestLook 照它挑）
//    looks 每一項：w 權重；hair、cloth、acc、accent、skin 可以是陣列（隨機挑一個）；
//    g 是男女（'m'／'f'），t 是住店時的稱呼（{s} 換成姓，沒寫就照 LODGER_TITLE），n 是名單、紀錄上的身分（沒寫就用類型名稱）；這三個是 v104 加的
//    style 是「髮型組合」的陣列，例如 [['hat'], ['topknot', 'beard']]；fig 是 v43char.js 的畫法（outfit、bangs、eye、eyeCol、trait）
//  ・畫法的入口在 v43char.js：外觀帶 fig 就照 fig 畫（specOf），Char43.OUTFIT／Char43.TRAIT 給這裡登記，配飾用的固定色 G Y n N t T
//  （載入順序：index.html 最後面，v100bgm 之後）
// ============================================================

// ---------- 1. 新的頭飾和鬍子（12×18 格子，[列, 起始欄, 字串]） ----------
if (typeof HAIR_STYLES !== 'undefined') Object.assign(HAIR_STYLES, {
  mustache: [[9, 3, 'hh..hh']],                                   // 八字鬍
  goatee: [[9, 5, 'hh'], [10, 5, 'hh']],                          // 山羊鬍
  brows: [[6, 4, 'h..h']],                                        // 粗眉
  cap: [[0, 0, '.....oo.....'], [1, 0, '....obbo....'], [2, 0, '...oaaaao...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oAAAAAAAAo.']],   // 瓜皮帽，頂上一顆結
  hood: [[2, 0, '...oooooo...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oaaaaaaaao.'], [5, 0, '.oaAhhhhAao.'], [6, 0, '.oa......ao.'], [7, 0, '.oa......ao.'], [8, 0, '.oa......ao.']],   // 兜帽
  veil: [[5, 0, 'w..........w'], [6, 0, 'w..........w'], [7, 0, 'w..........w'], [8, 0, 'W..........W'], [9, 0, 'W..........W'], [10, 0, 'w..........w']],   // 帷帽垂下來的紗（跟 hat 一起用）
  guan: [[0, 0, '....obbo....'], [1, 0, '....obbo....']],             // 髮髻上的小冠（跟 topknot 一起用）
  kpin: [[1, 2, 'aa'], [1, 8, 'aa']],                               // 橫穿過髮髻的簪子（跟 topknot 一起用）
  wusha: [[1, 0, '...oooooo...'], [2, 0, '..oaaaaaao..'], [3, 0, 'aaoaaaaaaoaa'], [4, 0, '.oAAAAAAAAo.']],   // 烏紗帽，兩邊有帽翅
});

// ---------- 2. 新的衣服剪裁（第 10～15 列，每列 12 字） ----------
if (typeof Char43 !== 'undefined' && Char43.OUTFIT) Object.assign(Char43.OUTFIT, {
  // 胖身材：肩膀、肚子寬一格，手在最外側
  stout: [
    '...owbBwo...',
    '.oLcwcccCCo.',
    'osLcwbcccCso',
    '.oCbBbbbBbo.',
    '.oLccwcccCo.',
    '.ocLcwccCCo.',
  ],
  // 圍裙：圍裙的顏色跟頭巾（acc）一樣
  apron: [
    '...obccbo...',
    '..oLcccCCo..',
    '.osLaaaaCso.',
    '..obaaaabo..',
    '..oLaaAaCo..',
    '.ocLaaAaCko.',
  ],
  // 短打：領口敞開、草繩當腰帶，做粗活的人穿
  short: [
    '...osccso...',
    '..oLcsscCo..',
    '.osLcccCCso.',
    '..otTttTto..',
    '..oLcccCCo..',
    '.ocLcKcCCko.',
  ],
});

// ---------- 3. 新的隨身東西 ----------
if (typeof Char43 !== 'undefined' && Char43.TRAIT) (function () {
  const T = Char43.TRAIT;
  const at = (g, x, y) => (g[y] && g[y][x]) || '.';
  const back = (g, put, x, y, ch) => { if (at(g, x, y) === '.') put(g, x, y, ch); };   // 放在身後：只畫在空白的格子
  const col = (g, put, x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) put(g, x, y, ch); };
  // 斧頭：扛在右肩後面
  T.axe = (g, w, put) => { put(g, 10, 3, 'v'); put(g, 11, 3, 'V'); put(g, 11, 4, 'v'); col(g, put, 11, 5, 10, 't'); };
  // 鋤頭
  T.hoe = (g, w, put) => { put(g, 9, 2, 'V'); put(g, 10, 2, 'v'); put(g, 11, 2, 'T'); col(g, put, 11, 3, 10, 't'); };
  // 左手挽著菜籃，籃裡露出一把青菜
  T.basket = (g, w, put) => { put(g, 0, 12, 'n'); put(g, 0, 13, 't'); put(g, 1, 13, 't'); put(g, 0, 14, 'T'); put(g, 1, 14, 'T'); };
  // 摺扇
  T.fan = (g, w, put) => { put(g, 10, 10, 'w'); put(g, 11, 10, 'w'); put(g, 11, 11, 'W'); put(g, 10, 11, 't'); };
  // 毛筆
  T.brush = (g, w, put) => { put(g, 10, 11, 't'); put(g, 11, 10, 't'); put(g, 11, 9, 'u'); };
  // 胸前捧著一錠元寶
  T.ingot = (g, w, put) => { put(g, 4, 12, 'Y'); put(g, 5, 12, 'G'); put(g, 6, 12, 'G'); put(g, 7, 12, 'Y'); put(g, 5, 11, 'G'); put(g, 6, 11, 'Y'); };
  // 領口塞著一條餐巾
  T.bib = (g, w, put) => { put(g, 4, 11, 'w'); put(g, 5, 11, 'w'); put(g, 6, 11, 'w'); put(g, 7, 11, 'w'); put(g, 5, 12, 'w'); put(g, 6, 12, 'W'); };
  // 右手提著菜刀
  T.cleaver = (g, w, put) => { put(g, 10, 12, 'T'); put(g, 10, 13, 'v'); put(g, 11, 13, 'v'); put(g, 10, 14, 'V'); put(g, 11, 14, 'V'); };
  // 錫杖：頂上一個金環
  T.staff = (g, w, put) => { put(g, 11, 1, 'G'); put(g, 10, 2, 'G'); put(g, 11, 2, 'Y'); put(g, 11, 3, 'G'); put(g, 11, 4, 'v'); col(g, put, 11, 5, 16, 'V'); };
  // 左腰掛著一把刀
  T.saber = (g, w, put) => { put(g, 1, 12, 'T'); put(g, 1, 13, 'Y'); col(g, put, 0, 14, 16, 'T'); put(g, 0, 17, 'Y'); };
  // 糖葫蘆
  T.candy = (g, w, put) => { put(g, 10, 11, 't'); put(g, 11, 10, 't'); col(g, put, 11, 7, 9, 'r'); };
  // 背著藥箱，斜背帶
  T.medbox = (g, w, put) => { put(g, 0, 10, 't'); put(g, 1, 10, 't'); put(g, 0, 11, 'T'); put(g, 1, 11, 't'); put(g, 0, 12, 'T'); put(g, 3, 11, 'T'); put(g, 4, 12, 'T'); };
  // 嘴裡叼著煙斗，冒一縷煙
  T.pipe = (g, w, put) => { put(g, 8, 9, 'T'); put(g, 9, 9, 't'); put(g, 10, 9, 't'); put(g, 10, 8, 'T'); back(g, put, 11, 7, 'W'); };
  // 茶博士：肩上搭著布巾，左手提著茶壺
  T.teapot = (g, w, put) => { put(g, 8, 10, 'w'); put(g, 9, 11, 'w'); put(g, 0, 11, 'v'); put(g, 1, 11, 'V'); put(g, 0, 12, 'v'); put(g, 0, 13, 'V'); put(g, 1, 13, 'v'); };
  // 背上的包袱，胸前打個結
  T.bundle = (g, w, put) => { put(g, 0, 10, 'a'); put(g, 1, 10, 'a'); put(g, 0, 11, 'A'); put(g, 1, 11, 'a'); put(g, 7, 12, 'a'); };
  // 手上一把藥草
  T.herbs = (g, w, put) => { put(g, 10, 10, 'n'); put(g, 11, 9, 'n'); put(g, 11, 10, 'N'); put(g, 10, 11, 't'); };
  // 腰間兩邊各掛著葫蘆（晏七味）
  T.gourds = (g, w, put) => { put(g, 2, 13, 'Y'); put(g, 1, 14, 'G'); put(g, 2, 14, 'G'); put(g, 9, 13, 'Y'); put(g, 9, 14, 'G'); put(g, 10, 14, 'G'); };
  // 右腰一只酒葫蘆
  T.gourd = (g, w, put) => { put(g, 9, 13, 'Y'); put(g, 9, 14, 'G'); put(g, 10, 14, 'G'); };
  // 手上拿著包子
  T.baozi = (g, w, put) => { put(g, 10, 11, 'w'); put(g, 11, 11, 'w'); put(g, 11, 10, 'W'); };
  // 油紙傘：傘面在頭的後面
  T.parasol = (g, w, put) => {
    for (let x = 7; x <= 11; x++) back(g, put, x, 0, x === 7 || x === 11 ? 'A' : 'a');
    for (let x = 6; x <= 11; x++) back(g, put, x, 1, 'a');
    for (let x = 9; x <= 11; x++) back(g, put, x, 2, 'A');
    col(g, put, 11, 3, 11, 't');
  };
  // 仙桃
  T.peach = (g, w, put) => { put(g, 10, 11, 'm'); put(g, 11, 11, 'm'); put(g, 11, 10, 'n'); };
  // 書本
  T.book = (g, w, put) => { put(g, 10, 10, 'u'); put(g, 11, 10, 'w'); put(g, 10, 11, 'u'); put(g, 11, 11, 'w'); };
  // 拂塵
  T.whisk = (g, w, put) => { put(g, 10, 11, 't'); put(g, 10, 10, 'T'); put(g, 11, 10, 'w'); put(g, 11, 11, 'w'); put(g, 11, 12, 'W'); put(g, 11, 13, 'w'); };
  // 手杖
  T.cane = (g, w, put) => { put(g, 11, 9, 'T'); col(g, put, 11, 10, 17, 't'); };
})();

// ---------- 4. 料理評審 ----------
// 副審的長相（名字、偏好、為什麼坐在評審席上，見 duel.js 的 DUEL_JUDGES、v46duel.js 的 JUDGE_WHY46）
const JUDGE_LOOK101 = {
  // 老饕：到處賒帳的胖子，領口塞著餐巾
  gourmet: { skin: '#efc39f', hair: '#4a3a30', style: ['topknot', 'mustache'], acc: '#c8a050', cloth: '#8a3a3a', clothS: '#6a2a2a', accent: '#e0b060', pants: '#3a2a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', eyeCol: '#3a2418', trait: 'bib' } },
  // 老師傅：掌了四十年勺，白廚帽、白鬍子，手上還提著菜刀
  master: { skin: '#e3b08a', hair: '#d8d4cc', style: ['toque', 'beard', 'brows'], acc: '#f6f2ea', cloth: '#f0ece0', clothS: '#c8c0b0', accent: '#5a4a3a', pants: '#4a4038', fig: { outfit: 'chef', bangs: 'neat', eye: 'sharp', eyeCol: '#2a2018', trait: 'cleaver' } },
  // 文人：寫吃的書寫到沒錢，髮髻插簪，拿著毛筆
  poet: { skin: '#f6d3b3', hair: '#2b2230', style: ['topknot', 'kpin'], acc: '#c8b070', cloth: '#b8d0dc', clothS: '#8aa8b8', accent: '#4a6a8a', pants: '#4a5060', fig: { outfit: 'scholar', bangs: 'swept', eye: 'gentle', eyeCol: '#283a5a', trait: 'brush' } },
  // 富商：出錢買桌椅的人，金色綢衣，捧著元寶
  rich: { skin: '#f3cba8', hair: '#2b2230', style: ['scholarcap', 'mustache'], acc: '#6a2a1a', cloth: '#e0b030', clothS: '#b08818', accent: '#a02a2a', pants: '#5a3a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', eyeCol: '#3a2414', trait: 'ingot' } },
  // 街坊大娘：藍頭巾、藍圍裙，挽著菜籃
  folk: { skin: '#e3b08a', hair: '#3b2a22', style: ['bun', 'kerchief'], acc: '#4a7ab0', cloth: '#c86a5a', clothS: '#a04a3a', accent: '#e8d8b0', pants: '#4a3a30', fig: { outfit: 'apron', bangs: 'part', eye: 'smile', eyeCol: '#3a2418', trait: 'basket' } },
  // 行腳僧：灰褐僧衣，拄著錫杖
  monk: { skin: '#d8a880', hair: '#d8a880', style: ['bald'], acc: '#8a6a3a', cloth: '#8a8070', clothS: '#6a6254', accent: '#c07a3a', pants: '#4a4438', fig: { outfit: 'monk', bangs: 'bald', eye: 'gentle', eyeCol: '#2a2018', trait: 'staff' } },
  // 鏢頭：掀不動的大漢，濃眉大鬍子，腰上掛刀
  escort: { skin: '#e0a878', hair: '#3a2a24', style: ['topknot', 'beard', 'brows'], acc: '#c83a2a', cloth: '#3a3a48', clothS: '#26263a', accent: '#c83a2a', pants: '#2a2a30', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', eyeCol: '#2a1810', trait: 'saber' } },
  // 小童：雙髻、橘衣，手上一串糖葫蘆
  child: { skin: '#f8e0c8', hair: '#2b2230', style: ['twinbuns'], acc: '#e04848', cloth: '#e8703a', clothS: '#c0502a', accent: '#f0d060', pants: '#5a3a6a', fig: { outfit: 'kid', bangs: 'fringe', eye: 'bright', eyeCol: '#2a1810', trait: 'candy' } },
  // 郎中：瓜皮帽、山羊鬍，背著藥箱
  doctor: { skin: '#f0c8a0', hair: '#6a6058', style: ['cap', 'goatee'], acc: '#2a2a34', cloth: '#5a7488', clothS: '#40566a', accent: '#d8d0b8', pants: '#3a3a40', fig: { outfit: 'herb', bangs: 'neat', eye: 'gentle', eyeCol: '#28303a', trait: 'medbox' } },
  // 船老大：曬得黝黑，白頭巾、八字鬍，叼著煙斗
  sailor: { skin: '#c88a5a', hair: '#2a2420', style: ['bandana', 'mustache'], acc: '#e8e0cc', cloth: '#34587a', clothS: '#223e5a', accent: '#c8a868', pants: '#2a3440', fig: { outfit: 'sea', bangs: 'spiky', eye: 'sharp', eyeCol: '#1c3050', trait: 'pipe' } },
  // 茶博士：黑瓜皮帽、肩上搭布巾，提著茶壺
  tea: { skin: '#efc39f', hair: '#2b2230', style: ['cap'], acc: '#2a3a2a', cloth: '#5a8a5a', clothS: '#3e6a3e', accent: '#e8dcc0', pants: '#3a3a2a', fig: { outfit: 'innkeeper', bangs: 'part', eye: 'smile', eyeCol: '#2a3020', trait: 'teapot' } },
  // 異鄉客：風塵僕僕，兜帽、背著包袱
  homesick: { skin: '#e3b08a', hair: '#3b2a22', style: ['hood'], acc: '#7a6a52', cloth: '#9a8a6a', clothS: '#76684c', accent: '#5a4a3a', pants: '#4a4030', fig: { outfit: 'wuxia', bangs: 'soft', eye: 'gentle', eyeCol: '#3a2a1a', trait: 'bundle' } },
  // 藥鋪掌櫃：花白頭髮、山羊鬍，手上一把藥草
  herbal: { skin: '#efc39f', hair: '#b8b0a4', style: ['topknot', 'goatee'], acc: '#5aa040', cloth: '#3e5e48', clothS: '#2c4636', accent: '#c8a050', pants: '#3a3a30', fig: { outfit: 'herb', bangs: 'part', eye: 'smile', eyeCol: '#2a3020', trait: 'herbs' } },
};
if (typeof DUEL_JUDGES !== 'undefined') for (const id in JUDGE_LOOK101) if (DUEL_JUDGES[id]) DUEL_JUDGES[id].look = JUDGE_LOOK101[id];

// 主審介紹完，副審自己說一句：[第一次上場, 再次上場]（接在 v46duel.js 的 JUDGE_WHY46 那句後面）
// 不說自己愛吃什麼：偏好要晚上跟住客打聽才知道
const JUDGE_SAY101 = {
  gourmet: ['我賒帳歸賒帳，舌頭可不會騙人。菜好不好吃，我會照實說。', '別提了，我在西街那家欠的帳，比上回東街那家還多。今天的菜我得慢慢吃、仔細吃。'],
  master: ['我就坐著看，不會進灶房。……除非有人把火開得太大。', '上回我一步都沒踏進灶房，家裡人都誇我。今天我也會忍住。'],
  poet: ['今天這幾道菜，我一道都不會漏，全部寫進書裡。會寫成什麼樣子，就看各位的手藝了。', '上回那幾道菜，我寫成了第三章。第四章寫到一半，沒有東西可以寫了，就等今天這幾道。'],
  rich: ['這套桌椅花了我不少錢，坐起來真的很舒服。菜嘛，不要輸給我的椅子就好。', '桌椅我叫人重新上過漆了。各位端菜的時候小心一點，不要刮花了。'],
  folk: ['原來今天不是發米呀。也好，有得吃就行。我煮了三十年的飯，好不好吃，我一嚐就知道。', '我又排第一個了，好位子就是要用搶的。有沒有發米都沒關係啦。'],
  monk: ['阿彌陀佛。貧僧只說實話，好吃就說好吃，不好吃……也只好說不好吃。', '阿彌陀佛。貧僧這回特地帶了個大一點的缽來。'],
  escort: ['我是來坐鎮的，順便吃菜。誰輸了想掀桌，先過來問我。', '我的手就壓在桌上，誰也掀不動。各位放心比。'],
  child: ['{J}說，難吃的可以吐出來。我會吐小聲一點。', '{J}，今天難吃的也可以吐出來嗎？'],   // v133：{J} 換成小童對這一場主審的稱呼（MAIN_JUDGE133 的 kid）
  doctor: ['各位吃不下就停，千萬別硬撐。去年被抬出去的那一位，還是我替他扎的針。', '針我照樣帶來了。吃到第五道覺得撐，就舉手跟我說，別逞強。'],
  sailor: ['要是有人來問起我那條船，你們就說沒看過我。菜？菜我會好好評的，放心。', '船我讓夥計先開走了。我晚幾天再追上去。'],
  tea: ['這壺是今年的新茶。各位評得累了，就喝一口。', '茶都準備好了。今天還是六道菜，一道菜配一杯茶。'],
  homesick: ['我是來問路的，怎麼就坐下來了……也好，嚐嚐看吧。說不定吃著吃著，就想起回家的路了。', '有人叫我往南走，有人叫我往北走。不管了，先吃再說。'],
  herbal: ['我坐在這裡，灶房裡每一口鍋的味道都聞得到。誰手一抖多放了藥材，自己心裡有數。', '我先說好，上回那兩錢甘草就是多放了。今天再問我一百遍，也還是多放了。'],
};

// 黃衣貴客（微服的聖上）：髮髻上一頂金冠，手上一把摺扇；晏七味：腰上掛著葫蘆。兩人原本長得幾乎一樣
if (typeof EMPEROR !== 'undefined' && EMPEROR.judge && EMPEROR.judge.look) Object.assign(EMPEROR.judge.look, { style: ['topknot', 'guan', 'beard'], fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', eyeCol: '#2a1a10', trait: 'fan' } });
if (typeof QIWEI !== 'undefined' && QIWEI.look) Object.assign(QIWEI.look, { hair: '#5a5a64', fig: { outfit: 'wuxia', bangs: 'swept', eye: 'smile', eyeCol: '#2a2a20', trait: 'gourds' } });

if (typeof Duel !== 'undefined') Object.assign(Duel, {
  // 副審的頭像（沒有長相的話用原本的圖示）
  sideFace(id) {
    const J = DUEL_JUDGES[id];
    if (!J) return '';
    return J.look && typeof portraitURL === 'function' ? `<img class="pt jf101" src="${portraitURL(J.look, 3)}" alt="">` : (J.icon || '');
  },
});

// ---------- 5. 客人的樣子 ----------
const GUEST_LOOK101 = {
  farmer: [
    { w: 3, g: 'm', hair: ['#2b2230', '#3b2a22'], style: [['hat'], ['short']], cloth: ['#8a7a5a', '#6a6a4a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'spiky', trait: 'axe' } },                                                   // 樵夫
    { w: 2, g: 'm', n: '農夫', hair: ['#2b2230', '#4a3a28'], style: [['kerchief'], ['short', 'mustache']], cloth: ['#6a7a4a', '#8a7a5a', '#5a6a7a'], acc: ['#e8e0cc', '#7a8a5a'], fig: { outfit: 'short', bangs: 'neat', trait: 'hoe' } },         // 農夫
    { w: 2, g: 'f', n: '農婦', t: '{s}大嫂', hair: ['#2b2230', '#3b2a22'], style: [['kerchief', 'sidebraid'], ['bun', 'kerchief']], cloth: ['#7a8a5a', '#a87a5a', '#8a5a5a'], acc: ['#c85a4a', '#4a7ab0', '#d8b860'], fig: { outfit: 'apron', bangs: 'soft', eye: 'smile', trait: 'basket' } },   // 農婦
    { w: 1, g: 'm', n: '老農', t: '{s}老伯', hair: ['#c8c4bc', '#a8a49c'], style: [['hat', 'beard'], ['topknot', 'beard']], cloth: ['#7a6a4a', '#6a5a48'], acc: '#c8a868', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'pipe' } },             // 老農
  ],
  kid: [
    { w: 2, g: 'm', hair: ['#2b2230'], style: [['topknot'], ['twinbuns']], cloth: ['#e07050', '#5a90c0', '#6aa060'], acc: '#2b2230', fig: { outfit: 'kid', bangs: 'fringe', trait: 'candy' } },                                       // 男孩
    { w: 2, g: 'f', t: '{s}小妹', hair: ['#2b2230', '#3b2a22'], style: [['twintails'], ['twinbuns', 'flower'], ['ponytail']], cloth: ['#e890a8', '#f0b060', '#90c0e0'], acc: ['#e05070', '#f0c040'], fig: { outfit: 'kid', bangs: 'soft', trait: 'baozi' } },   // 女孩
    { w: 1, g: 'm', n: '放牛娃', hair: ['#2b2230'], style: [['hat']], cloth: ['#6a8a5a', '#8a7a5a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'spiky', trait: null } },                                                                   // 放牛娃
  ],
  scholar: [
    { w: 3, g: 'm', hair: ['#2b2230'], style: [['scholarcap'], ['topknot']], cloth: ['#a8b8c8', '#c8bfa8', '#b0bcc0'], acc: '#3a3a50', fig: { outfit: 'scholar', bangs: 'part', eye: 'gentle', trait: 'fan' } },                     // 書生
    { w: 1.5, g: 'f', n: '女書生', t: '{s}姑娘', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun', 'pin'], ['long', 'bun']], cloth: ['#d8c8e8', '#c8e0d8', '#e8e0c8'], acc: '#d0b070', fig: { outfit: 'scholar', bangs: 'soft', eye: 'gentle', trait: 'book' } },   // 女書生
    { w: 1, g: 'm', n: '秀才', t: '{s}老秀才', hair: ['#c8c4bc', '#a8a49c'], style: [['scholarcap', 'goatee'], ['topknot', 'goatee']], cloth: ['#a8a090', '#8a9aa8'], acc: '#3a3a50', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'brush' } },   // 老秀才
    { w: 0.6, g: 'm', n: '書僮', t: '書僮小{s}', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#8ab0c8', '#c8b88a'], acc: '#8a6a4a', fig: { outfit: 'kid', bangs: 'fringe', trait: 'bundle' } },                                                          // 書僮
  ],
  wanderer: [
    { w: 3, g: 'm', n: '刀客', hair: ['#2b2230', '#5a3a28'], style: [['hat'], ['ponytail', 'headband']], cloth: ['#3a3a3a', '#5a3a3a', '#3a4a5a'], acc: '#b8a070', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },    // 刀客
    { w: 2, g: 'f', n: '女俠', t: '{s}女俠', hair: ['#2b2230', '#3b2a22'], style: [['ponytail', 'headband'], ['long', 'bun', 'pin'], ['bun']], cloth: ['#c84a4a', '#3a5a6a', '#e8e0d0'], acc: ['#c83a3a', '#3a8a7a'], fig: { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', trait: 'backsword' } },   // 女俠
    { w: 1.5, g: 'm', n: '劍客', hair: ['#2b2230', '#1a1a24'], style: [['topknot'], ['ponytail']], cloth: ['#586470', '#4a4a5a', '#485a58'], acc: '#8a8aa0', fig: { outfit: 'wuxia', bangs: 'swept', eye: 'cool', eyeCol: '#384868', trait: 'swordhilt' } },   // 劍客
    { w: 1, g: 'm', n: '浪人', hair: ['#2b2230', '#4a3020'], style: [['topknot', 'eyepatch', 'beard'], ['topknot', 'brows', 'beard']], skin: ['#d39a72', '#e3b08a'], cloth: ['#5a4030', '#3a3a3a'], acc: '#8a2a2a', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'gourd' } },   // 浪人
  ],
  taoist: [
    { w: 3, g: 'm', hair: ['#2b2230', '#c8c4bc'], style: [['bun'], ['bun', 'beard']], cloth: ['#687488', '#8a7e6a'], acc: '#2b2230', fig: { outfit: 'daoist', bangs: 'neat', eye: 'gentle', trait: 'whisk' } },                       // 道士
    { w: 1.5, g: 'f', n: '道姑', t: '{s}仙姑', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun'], ['bun', 'pin']], cloth: ['#8894a8', '#b8ae9c'], acc: '#c8b070', fig: { outfit: 'daoist', bangs: 'soft', eye: 'gentle', trait: 'whisk' } },   // 道姑
    { w: 0.8, g: 'm', n: '道童', t: '{s}小道長', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#5a6aa0', '#e0d8c0'], acc: '#2b2230', fig: { outfit: 'kid', bangs: 'fringe', eye: 'bright', trait: 'pouch' } },                                           // 小道童
    { w: 1, g: 'm', n: '道人', hair: ['#c8c4bc', '#2b2230'], style: [['hat', 'beard']], cloth: ['#6a7a8a', '#7a6a5a'], acc: '#c8a868', fig: { outfit: 'daoist', bangs: 'neat', eye: 'smile', trait: 'gourd' } },                              // 雲遊道人
  ],
  merchant: [
    { w: 2, g: 'm', hair: ['#2b2230'], style: [['scholarcap', 'mustache'], ['scholarcap', 'beard']], cloth: ['#a07a2a', '#7a3a2a', '#8a5a2a'], acc: '#3a2a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', trait: 'ingot' } },   // 胖商人
    { w: 1.5, g: 'm', n: '行商', hair: ['#2b2230', '#4a3a28'], style: [['topknot'], ['bandana']], cloth: ['#7a5a3a', '#5a6a4a'], acc: ['#5a3a2a', '#a07a4a'], fig: { outfit: 'wuxia', bangs: 'neat', eye: 'bright', trait: 'bundle' } },         // 行商
    { w: 1.2, g: 'f', n: '老闆娘', t: '{s}老闆娘', hair: ['#2b2230', '#3b2a22'], style: [['bun', 'pin'], ['bun', 'flower']], cloth: ['#a83a4a', '#c46a38', '#7a4a8a'], acc: '#f0c060', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'smile', trait: 'coin' } },   // 女掌櫃
    { w: 1, g: 'm', n: '胡商', hair: ['#2b2230', '#4a2a1a'], style: [['turban', 'beard']], skin: ['#d39a72', '#c88a5a'], cloth: ['#7a5238', '#6a3a58'], acc: ['#e8dec8', '#b88a48'], accent: '#e0b040', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright', trait: 'gem' } },   // 胡商
  ],
  lady: [
    { w: 2.5, g: 'f', hair: ['#2b2230', '#3b2a22'], style: [['long', 'flower'], ['long', 'pin']], cloth: ['#d86898', '#9870c0', '#e890a8'], acc: '#f0d060', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'gentle', trait: 'pendant' } },   // 千金
    { w: 1.5, g: 'f', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun', 'pin'], ['bun', 'pin']], cloth: ['#f0d8e0', '#d8e8f0', '#e8d8f0'], acc: ['#e06080', '#80a0d0', '#d8a040'], fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'gentle', trait: 'parasol' } },   // 撐傘的千金
    { w: 1, g: 'f', hair: ['#2b2230'], style: [['hat', 'veil']], cloth: ['#c88aa8', '#8aa0c8'], acc: '#e8e0d0', fig: { outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' } },                                          // 戴帷帽的千金
    { w: 1.2, g: 'f', n: '丫鬟', t: '丫鬟小{s}', hair: ['#2b2230', '#3b2a22'], style: [['twinbuns'], ['twinbuns', 'flower']], cloth: ['#80b0a0', '#e0a080', '#a0b8d8'], acc: '#e07080', fig: { outfit: 'innkeeper', bangs: 'fringe', eye: 'bright', trait: 'scarf' } },   // 丫鬟
    { w: 1, g: 'm', n: '公子', t: '{s}家公子', hair: ['#2b2230'], style: [['topknot', 'guan']], cloth: ['#e8e0f0', '#c0d8f0', '#f0e8d0'], acc: '#e0c060', accent: '#e0c060', fig: { outfit: 'scholar', bangs: 'swept', eye: 'gentle', trait: 'fan' } },          // 小公子
  ],
  official: [
    { w: 2.5, g: 'm', hair: ['#2b2230'], style: [['wusha', 'beard'], ['wusha', 'mustache']], cloth: ['#3a5a8a', '#8a2a2a', '#3a6a4a'], acc: '#1a1a2a', fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', trait: 'badge' } },   // 官老爺
    { w: 1.2, g: 'm', n: '師爺', t: '{s}師爺', hair: ['#2b2230', '#6a6058'], style: [['scholarcap', 'goatee']], cloth: ['#5a5a6a', '#6a7a5a'], acc: '#2a2a3a', fig: { outfit: 'scholar', bangs: 'part', eye: 'sharp', trait: 'fan' } },                     // 師爺
    { w: 1.2, g: 'm', n: '捕快', t: '{s}捕頭', hair: ['#2b2230'], style: [['hat'], ['cap']], cloth: ['#3a3a4a', '#8a3a2a'], acc: ['#2a2a2a', '#8a2a2a'], fig: { outfit: 'constable', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },                      // 衙役
    { w: 0.8, g: 'f', n: '官夫人', t: '{s}夫人', hair: ['#2b2230', '#3b2a22'], style: [['bun', 'pin', 'flower']], cloth: ['#8a3a6a', '#3a5a8a'], acc: '#f0c060', fig: { outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' } },                    // 官夫人
  ],
  traveler: [
    { w: 2.5, g: 'm', hair: ['#2b2230', '#3b2a22', '#5a3a28'], style: [['hat'], ['topknot'], ['short']], cloth: ['#6a5a7a', '#5a6a5a', '#8a6a4a'], acc: '#a08050', fig: { outfit: 'wuxia', bangs: 'neat', trait: 'bundle' } },   // 旅人
    { w: 1.5, g: 'f', n: '旅人', t: '{s}姑娘', hair: ['#2b2230', '#3b2a22'], style: [['hat', 'veil'], ['kerchief', 'sidebraid'], ['hood']], cloth: ['#7a6a8a', '#8a6a4a', '#5a7a7a'], acc: ['#8a7a5a', '#a05a4a'], fig: { outfit: 'wuxia', bangs: 'soft', eye: 'bright', trait: 'bundle' } },   // 女旅人
    { w: 1.2, g: 'm', n: '挑夫', t: '{s}大哥', hair: ['#2b2230', '#4a3a28'], style: [['short', 'headband'], ['bandana']], skin: ['#d39a72', '#e3b08a'], cloth: ['#6a6a5a', '#5a5a6a'], acc: '#e8e0cc', fig: { outfit: 'short', bangs: 'spiky', trait: 'towel' } },   // 挑夫
    { w: 0.8, g: 'm', n: '旅人', t: '{s}老伯', hair: ['#c8c4bc', '#a8a49c'], style: [['hat', 'beard'], ['hood', 'beard']], cloth: ['#7a6a5a', '#5a5a5a'], acc: '#8a7a5a', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'cane' } },          // 老旅人
    { w: 0.6, g: 'm', n: '西域旅人', hair: ['#2b2230'], style: [['turban']], skin: ['#d39a72', '#c88a5a'], cloth: ['#c88a3a', '#8a5a3a'], acc: '#f0ead8', accent: '#e0b040', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright', trait: 'gem' } },   // 西域旅人
  ],
  critic: [
    { w: 2, g: 'm', hair: ['#9a9490'], style: [['topknot', 'beard']], cloth: ['#4a2a4a'], acc: '#2b2230', fig: { outfit: 'scholar', bangs: 'part', eye: 'sharp', trait: 'book' } },                                                // 美食家
    { w: 1, g: 'f', n: '美食家', hair: ['#9a9490', '#2b2230'], style: [['bun', 'pin'], ['cap']], cloth: ['#2e4a4a', '#6a2a38'], acc: '#c8b070', fig: { outfit: 'scholar', bangs: 'sideL', eye: 'sharp', trait: 'book' } },                             // 女美食家
  ],
  immortal: [
    { w: 1.5, g: 'm', n: '仙翁', hair: ['#f0f0f8'], style: [['bun', 'beard'], ['topknot', 'guan', 'beard']], cloth: ['#d4e4e8', '#f0e6cc'], acc: '#a0c0e0', fig: { outfit: 'daoist', bangs: 'neat', eye: 'smile', trait: 'whisk' } },                   // 仙翁
    { w: 1.5, g: 'f', n: '仙子', t: '{s}仙子', hair: ['#f0f0f8', '#c8d8f0', '#2b2230'], style: [['long', 'halo'], ['long', 'bun', 'pin']], cloth: ['#e8f0ff', '#f0e0f0'], acc: ['#a0c0e0', '#f0e0a0'], fig: { outfit: 'dancer', bangs: 'soft', eye: 'mystic', eyeCol: '#5878c8', trait: 'shawl' } },   // 仙子
    { w: 0.8, g: 'm', n: '仙童', t: '{s}仙童', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#e8f0ff', '#f0d0d0'], acc: '#a0c0e0', fig: { outfit: 'kid', bangs: 'fringe', eye: 'mystic', eyeCol: '#5878c8', trait: 'peach' } },                        // 仙童
  ],
};
if (typeof GUEST_TYPES !== 'undefined') for (const k in GUEST_LOOK101) if (GUEST_TYPES[k]) GUEST_TYPES[k].looks = GUEST_LOOK101[k];

// 包場的客人：照原本的髮型和顏色，再分成幾種穿著
const BQ_FIG101 = {
  shangsi: [{ outfit: 'scholar', eye: 'gentle', trait: 'fan' }, { outfit: 'scholar', bangs: 'soft', eye: 'gentle', trait: 'brush' }, { outfit: 'elder', eye: 'smile', trait: 'book' }],
  duanwu: [{ outfit: 'short', bangs: 'spiky', trait: 'towel' }, { outfit: 'wuxia', bangs: 'spiky', trait: 'gourd' }, { outfit: 'apron', eye: 'smile', trait: null }],
  qixi: [{ outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' }, { outfit: 'innkeeper', bangs: 'soft', eye: 'smile', trait: 'pendant' }, { outfit: 'scholar', eye: 'smile', trait: 'fan' }],
  zhongqiu: [{ outfit: 'official', eye: 'sharp', trait: 'badge' }, { outfit: 'scholar', eye: 'sharp', trait: 'fan' }, { outfit: 'constable', bangs: 'spiky', eye: 'sharp', trait: null }],
  chongyang: [{ outfit: 'elder', eye: 'smile', trait: 'cane' }, { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'scarf' }, { outfit: 'stout', eye: 'smile', trait: 'peach' }],
  laba: [{ outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', trait: 'saber' }, { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', trait: 'backsword' }, { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'gourd' }],
};
if (typeof BANQUETS !== 'undefined' && typeof GUEST_TYPES !== 'undefined') {
  for (const b of BANQUETS) {
    const T = GUEST_TYPES['bq_' + b.id], F = BQ_FIG101[b.id];
    if (T && T.look && F) T.looks = F.map(fig => ({ w: 1, hair: T.look.hair, style: T.look.style, cloth: T.look.cloth, acc: T.look.acc, fig }));
  }
}

;
// ===== [v113fx.js] 頭目變身的畫面：變身動畫、第二階段起的鬥氣（`PH113D` 的 aura 粒子）、蝕歲龍第三階段造型（`FX113.F3`） =====
// 用途：頭目變身的畫面：變身動畫、第二階段起的鬥氣（`PH113D` 的 aura 粒子）、蝕歲龍第三階段造型（`FX113.F3`，包 Explore.enemySprite）；包 Explore.drawFx。畫面不用 Math.random（不影響 v66 重播）。樣式 css/v113.css
// ============================================================
//  v113：頭目變身階段的畫面（2026-12-16，數值與流程在 v113phase.js）
//  ・變身演出（約 3.4 秒，2026-12-16 使用者追加）：鏡頭拉近頭目（上下黑邊、四周壓暗）、台詞字幕、光往身上聚、爆氣（閃白、光束、衝擊波）、
//    血條像充值一樣亮著從三成充到七成（五成）、浮出「第二階段」「第三階段」、鏡頭拉回（FX113.cam／cineFx，包 Explore.draw）
//  ・鬥氣：第二階段起頭目身上一直散發各自的氣（PH113D 的 aura：火焰、火星、霧、鬼火、星光、雷光、雪、水泡、
//    繞身的劍、鏡片、砂、蒸汽、腳下的光圈），第三階段粒子更多
//  ・第三階段換造型：司歲每個型態各有一張自己的圖（v248 起，在 art-12 的 [v248sisui]）；蝕歲龍照原本的圖改色，再加新的部件
//      蝕歲龍「蝕盡之相」：鱗片轉黑、裂縫透出赤紅，背脊長出一排骨刺，身後升起一輪被吃掉一半的黑日
//  ・畫面不用 Math.random（粒子位置用固定的雜湊），不影響重播；無頭模擬不畫
//  ・v121（2026-12-16 使用者追加）：演出期間每一格都把攻擊的動畫、傷害數字、對話氣泡收掉（FX113.hush）；
//    台詞字幕太寬就從標點的地方斷成兩行（FX113.split），手機上不會超出畫面
//  （載入順序：放在 v113phase.js 後面；包 Explore.drawFx、Explore.draw（在 v62bar 外面，所以血條照演出的比例畫）、Explore.enemySprite）
// ============================================================
const FX113 = {
  RGB: {},
  rgb(h) { return FX113.RGB[h] || (FX113.RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); },
  rgba(h, a) { const c = FX113.rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`; },
  H(i, s) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); },
  fr(x) { return x - Math.floor(x); },
  half: false,   // v248：精緻畫法的首領，繞在身邊的粒子小一半（aura 畫的時候才開）
  px(g, x, y, w, h, col, a) { if (a <= 0.01) return; if (FX113.half) { w = Math.max(1, w / 2); h = Math.max(1, h / 2); } g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  // 像素直線（無反鋸齒，維持原本像素風格）
  line(g, x0, y0, x1, y1, col, a, s = 1) {
    if (a <= 0.01) return;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, lim = dx + dy + 2;
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col;
    while (lim-- > 0) {
      g.fillRect(x0, y0, s, s);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  },
  // 像素橢圓環（可設虛線、旋轉、缺口）
  ringPx(g, cx, cy, rx, ry, col, a, opt = {}) {
    if (a <= 0.01 || rx <= 0 || ry <= 0) return;
    const steps = Math.max(28, Math.min(200, Math.round(Math.max(rx, ry) * 6.5)));
    const rot = opt.rot || 0, s = opt.s || 1, dash = opt.dash || 0, gap = opt.gap;
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col;
    let lx = 1e9, ly = 1e9;
    for (let i = 0; i < steps; i++) {
      const u = i / steps, ang = u * 6.2832 + rot;
      if (dash && (Math.floor(u * dash * 2) % 2)) continue;
      if (gap && gap(ang, u)) continue;
      const x = Math.round(cx + Math.cos(ang) * rx), y = Math.round(cy + Math.sin(ang) * ry);
      if (x !== lx || y !== ly) { g.fillRect(x, y, s, s); lx = x; ly = y; }
    }
  },
  // 像素菱形
  dia(g, x, y, r, col, a) {
    if (a <= 0.01) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) { const span = r - Math.abs(dy); g.fillRect(x - span, y + dy, span * 2 + 1, 1); }
  },
  // 像素十字星芒
  cross(g, x, y, r, col, a) {
    if (a <= 0.01) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col;
    g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1);
  },
  // 鬥氣的各種像素粒子：o = { id, ph, cx, cy, hh, w, box, t, k, c:[主色, 暗色, 亮色], P }
  STYLE: {
    // 從身體上緣冒出的像素火舌（o.P：身體上緣的點，畫面座標）
    flame(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(Math.min(88, 22 + P.length * 0.55) * k), len = Math.min(42, o.hh * 0.34);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 1.15 * (0.75 + H(i, 1) * 0.6) + H(i, 2));
        const p = P[Math.floor(H(i, 3) * P.length)], x = p[0] + Math.sin(t * 5 + i) * 1.6 * u, y = p[1] + 2 - u * len * (0.6 + H(i, 4) * 0.8);
        const s = Math.max(1, Math.round((1 - u) * 4.4)), a = Math.min(1, (1 - u) * 1.15);
        FX113.px(g, x - s / 2 - 0.5, y - s * 0.6, s + 1, Math.round(s * 1.8), c[1], a * 0.58);
        FX113.px(g, x - s / 2, y - s * 0.3, s, Math.round(s * 1.3), u < 0.35 ? c[0] : c[1], a);
        if (u < 0.45) FX113.px(g, x, y, 1, 1, c[2], a);
      }
    },
    ember(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(28 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.95 * (0.7 + H(i, 4) * 0.6) + H(i, 5)), p = P[Math.floor(H(i, 6) * P.length)];
        const x = p[0] + Math.sin(t * 3.5 + i * 1.7) * 7 * u, y = p[1] - u * o.hh * 0.78;
        const a = 1 - u, big = H(i, 7) < 0.35;
        FX113.px(g, x, y, big ? 2 : 1, 1, big ? c[2] : c[0], a);
        if (u < 0.75) FX113.px(g, x, y + 1, 1, 2, c[1], a * 0.45);
      }
    },
    mist(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(6 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 0.45 * (i % 2 ? 1 : -1) + i * 6.2832 / n, x = cx + Math.cos(a) * w * 0.55, y = cy + hh * 0.1 + Math.sin(a) * hh * 0.28, r = hh * (0.15 + 0.04 * Math.sin(t * 1.3 + i));
        g.globalAlpha = 1; Entry201.glow(g, x, y, r, c[0], 0.14);
      }
      // 像素浮霧氣帶（讓霧氣也有清晰的像素層次）
      const m = Math.round(18 * k);
      for (let i = 0; i < m; i++) {
        const u = FX113.fr(t * 0.38 * (0.7 + H(i, 61) * 0.6) + H(i, 62));
        const x = cx + (H(i, 63) - 0.5) * w * 1.45 + Math.sin(t * 1.8 + i) * 5;
        const y = cy + hh * 0.38 - u * hh * 0.85, len = 3 + Math.round(H(i, 64) * 5), al = Math.sin(u * Math.PI) * 0.55;
        FX113.px(g, x, y, len, 1, i % 3 ? c[0] : c[2], al);
        if (len > 5) FX113.px(g, x + 1, y - 1, len - 2, 1, c[1], al * 0.55);
      }
    },
    wisp(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(20 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.5 * (0.7 + H(i, 8) * 0.6) + H(i, 9)), ph = t * 2.6 + i * 1.4, p = P[Math.floor(H(i, 10) * P.length)];
        const x = p[0] + Math.sin(ph) * 6 * u, y = p[1] - u * o.hh * 0.68, a = Math.sin(Math.min(1, u * 1.35) * Math.PI);
        // 像素鬼火／魂焰：外焰＋亮芯＋飄曳尾點
        for (let j = 4; j >= 1; j--) FX113.px(g, x - Math.sin(ph - j * 0.45) * 2.2, y + j * 1.8, j <= 2 ? 2 : 1, 1, j <= 2 ? c[0] : c[1], a * (0.6 - j * 0.11));
        FX113.px(g, x - 1, y - 2, 3, 3, c[0], a * 0.72);
        FX113.px(g, x, y - 3, 1, 1, c[0], a * 0.65);
        FX113.px(g, x, y - 1, 1, 2, c[2], a * 0.95);
      }
    },
    spark(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(20 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 1.05 * (i % 2 ? 1 : -0.8) + i * 6.2832 / n, r = w * 0.66 * (0.78 + 0.42 * H(i, 11));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.52 + (H(i, 65) - 0.5) * hh * 0.35;
        const tw = 0.45 + 0.55 * Math.sin(t * 7 + i * 3.1);
        FX113.px(g, x, y, 1, 1, c[2], tw);
        if (tw > 0.62) FX113.cross(g, x, y, tw > 0.88 ? 2 : 1, tw > 0.85 ? c[2] : c[0], tw * 0.75);
      }
      // 偶發斜向劃過的星芒細線（像素）
      for (let i = 0; i < Math.round(4 * k); i++) {
        const u = FX113.fr(t * 0.9 + H(i, 66));
        if (u > 0.55) continue;
        const v = u / 0.55, sx = cx + (H(i, 67) - 0.5) * w * 1.4 - v * 12, sy = cy - hh * 0.45 + H(i, 68) * hh * 0.6 + v * 7;
        FX113.line(g, sx, sy, sx + 5, sy - 3, c[0], (1 - v) * 0.7, 1);
        FX113.px(g, sx, sy, 2, 1, c[2], 1 - v);
      }
    },
    // 像素雷電：折線全用 Bresenham 像素點，無模糊細線
    bolt(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H, j = Math.floor(t * 10), m = k > 1 ? 8 : 6;
      for (let q = 0; q < m; q++) {
        if (q >= 3 && H(j * 3 + q, 12) > 0.78) continue;
        const p = P.length ? P[Math.floor(H(j * 5 + q, 13) * P.length)] : [cx, cy];
        let x = p[0] + (H(j * 3 + q, 14) - 0.5) * 10, y = p[1] + (H(j * 3 + q, 15) - 0.25) * 10;
        const dx = (H(j * 3 + q, 16) - 0.5) * 2.4, pts = [[x, y]];
        for (let s = 0; s < 6; s++) { x += dx * 5.5 + (H(j * 7 + q * 5 + s, 17) - 0.5) * 12; y -= 5 + H(j * 5 + s + q, 18) * 6; pts.push([x, y]); }
        for (let s = 0; s < pts.length - 1; s++) {
          FX113.line(g, pts[s][0], pts[s][1], pts[s + 1][0], pts[s + 1][1], c[1], 0.55, 2);
          FX113.line(g, pts[s][0], pts[s][1], pts[s + 1][0], pts[s + 1][1], c[0], 0.92, 2);
          FX113.line(g, pts[s][0], pts[s][1], pts[s + 1][0], pts[s + 1][1], c[2], 0.95, 1);
        }
        // 電弧分岔
        const br = pts[2], bx = br[0] + (H(j + q, 69) > 0.5 ? 8 : -8), by = br[1] - 5;
        FX113.line(g, br[0], br[1], bx, by, c[0], 0.85, 1);
        FX113.cross(g, pts[0][0], pts[0][1], 3, c[2], 0.95);
      }
    },
    snow(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(36 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.36 * (0.7 + H(i, 18) * 0.6) + H(i, 19));
        const x = cx + (H(i, 20) - 0.5) * w * 2.0 - u * 18 + Math.sin(t * 1.8 + i) * 5;
        const y = cy - hh * 0.7 + u * hh * 1.3, a = Math.sin(u * Math.PI);
        if (H(i, 21) < 0.28) { FX113.cross(g, x, y, 2, c[2], a * 0.95); FX113.px(g, x, y, 1, 1, c[0], a); }
        else FX113.px(g, x, y, H(i, 21) < 0.6 ? 2 : 1, H(i, 21) < 0.35 ? 2 : 1, i % 3 ? c[2] : c[0], a * 0.92);
      }
    },
    // 玄霜寒梅（玄霜木后專屬）：旋舞冰晶稜刺、霜花瓣與上升寒氣
    frost(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H;
      // 1. 沿樹身與樹冠升騰的青白寒氣像素氣焰
      const m = Math.round(Math.min(74, 26 + P.length * 0.48) * k);
      for (let i = 0; i < m; i++) {
        const u = FX113.fr(t * 0.85 * (0.7 + H(i, 70) * 0.6) + H(i, 71)), p = P[Math.floor(H(i, 72) * P.length)];
        const x = p[0] + Math.sin(t * 3.2 + i) * 3.5 * u, y = p[1] - u * hh * 0.36, a = Math.sin(u * Math.PI) * 0.95;
        const sz = Math.max(1, Math.round((1 - u) * 3.4));
        FX113.px(g, x - sz / 2, y, sz + 1, sz + 1, c[1], a * 0.55);
        FX113.px(g, x, y - 1, sz, sz + 1, u < 0.42 ? c[2] : c[0], a);
      }
      // 2. 繞身懸浮的八道像素冰稜晶錐
      const ic = Math.round(8 * k);
      for (let i = 0; i < ic; i++) {
        const ang = t * 0.68 + i * 6.2832 / ic, rx = w * 0.86, ry = hh * 0.4;
        const x = cx + Math.cos(ang) * rx, y = cy - hh * 0.06 + Math.sin(ang) * ry + Math.sin(t * 2.4 + i) * 3;
        const d = 0.6 + 0.4 * (Math.sin(ang) * 0.5 + 0.5);
        FX113.px(g, x, y - 5, 1, 11, c[0], d * 0.95);
        FX113.px(g, x - 1, y - 3, 3, 6, c[1], d * 0.72);
        FX113.px(g, x, y - 4, 1, 7, c[2], d);
        if (Math.sin(t * 5 + i * 2) > 0.45) FX113.cross(g, x, y - 2, 2, c[2], d * 0.9);
      }
      // 3. 飄飛的淡紫霜花瓣與六角雪星
      const fl = Math.round(20 * k);
      for (let i = 0; i < fl; i++) {
        const u = FX113.fr(t * 0.45 * (0.7 + H(i, 73) * 0.6) + H(i, 74));
        const x = cx + (H(i, 75) - 0.5) * w * 2.0 + Math.sin(t * 2.2 + i * 1.9) * 9;
        const y = cy + hh * 0.45 - u * hh * 1.15, a = Math.sin(u * Math.PI);
        const col = i % 3 === 0 ? '#e0c4ff' : c[2];
        FX113.px(g, x, y, 2, 2, col, a * 0.95); FX113.px(g, x + 1, y + 1, 2, 1, c[0], a * 0.75);
      }
      // 4. 腳下凝結的霜紋六角光圈
      FX113.ringPx(g, cx, cy + hh * 0.45, w * 0.78, w * 0.18, c[0], 0.75, { rot: t * 0.4, dash: 6, s: 2 });
      FX113.ringPx(g, cx, cy + hh * 0.45, w * 0.56, w * 0.12, c[2], 0.65, { rot: -t * 0.35 });
    },
    bubble(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H, n = Math.round(24 * k);
      // 像素上升水氣浪絲
      const st = Math.round(26 * k);
      for (let i = 0; i < st; i++) {
        const u = FX113.fr(t * 0.72 * (0.7 + H(i, 76) * 0.6) + H(i, 77)), p = P[Math.floor(H(i, 78) * P.length)];
        const x = p[0] + Math.sin(t * 4 + i) * 3.5 * u, y = p[1] - u * hh * 0.44, a = Math.sin(u * Math.PI) * 0.88;
        FX113.px(g, x, y, 2, 3, c[0], a * 0.75); FX113.px(g, x, y - 1, 1, 2, c[2], a * 0.95);
      }
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.46 * (0.7 + H(i, 22) * 0.6) + H(i, 23)), p = P[Math.floor(H(i, 24) * P.length)];
        const x = p[0] + Math.sin(t * 3 + i) * 5, y = p[1] - u * hh * 0.82, r = 1 + Math.round(u * 2.4), a = 0.92 * (1 - u * 0.82);
        FX113.ringPx(g, x, y, r, r, c[0], a * 0.9);
        FX113.px(g, x - Math.max(1, r - 1), y - Math.max(1, r - 1), 1, 1, c[2], a);
      }
      // 水紋旋弧
      FX113.ringPx(g, cx, cy + hh * 0.42, w * 0.78, w * 0.17, c[0], 0.62, { rot: t * 1.1, dash: 4, s: 2 });
    },
    // 繞身飛劍＋升騰像素劍氣
    blade(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H, n = k > 1 ? 10 : 8;
      // 向上竄起的銳利像素劍氣流
      const sq = Math.round(30 * k);
      for (let i = 0; i < sq; i++) {
        const u = FX113.fr(t * 1.4 * (0.75 + H(i, 79) * 0.5) + H(i, 80)), p = P[Math.floor(H(i, 81) * P.length)];
        const x = p[0], y = p[1] - u * hh * 0.52, h2 = 5 + Math.round((1 - u) * 9), a = Math.sin(u * Math.PI) * 0.95;
        FX113.px(g, x - 1, y - h2, 2, h2, c[0], a * 0.65); FX113.px(g, x, y - h2, 1, h2, c[0], a);
        FX113.px(g, x, y - h2, 1, Math.max(2, Math.round(h2 * 0.5)), c[2], a);
      }
      // 繞身懸浮飛劍＋殘影拖尾
      for (let i = 0; i < n; i++) {
        const a = t * 1.15 + i * 6.2832 / n, rx = w * 0.78, ry = hh * 0.28;
        const x = cx + Math.cos(a) * rx, y = cy - hh * 0.08 + Math.sin(a) * ry, d = 0.55 + 0.45 * (Math.sin(a) * 0.5 + 0.5);
        for (let tr = 1; tr <= 3; tr++) {
          const ta = a - tr * 0.12;
          FX113.px(g, cx + Math.cos(ta) * rx, cy - hh * 0.08 + Math.sin(ta) * ry - 5, 1, 8, c[0], d * (0.5 - tr * 0.12));
        }
        FX113.px(g, x, y - 7, 1, 11, c[2], d); FX113.px(g, x - 1, y - 6, 1, 9, c[0], d * 0.85); FX113.px(g, x + 1, y - 6, 1, 9, c[0], d * 0.6);
        FX113.px(g, x - 2, y + 3, 5, 1, c[1], d); FX113.px(g, x, y + 4, 1, 2, c[1], d);
      }
    },
    // 稜鏡碎片與折射光束（無相鏡主）
    shard(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H, n = Math.round(14 * k);
      // 身側折射出的光稜細氣
      for (let i = 0; i < Math.round(20 * k); i++) {
        const u = FX113.fr(t * 0.9 + H(i, 110)), p = P[Math.floor(H(i, 111) * P.length)];
        FX113.px(g, p[0] + Math.sin(t * 4 + i) * 3, p[1] - u * hh * 0.34, 1, 3, i % 2 ? c[2] : c[0], (1 - u) * 0.85);
      }
      for (let i = 0; i < n; i++) {
        const a = t * 0.82 * (i % 2 ? 1 : -1) + i * 6.2832 / n, r = w * 0.78 * (0.85 + 0.34 * H(i, 25));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.5 + Math.sin(t * 2 + i) * 3;
        const f = Math.abs(Math.sin(t * 2.6 + i * 1.3)), al = 0.62 + 0.38 * f, sz = i % 3 === 0 ? 4 : 3;
        FX113.dia(g, x, y, sz, c[1], al * 0.7);
        FX113.dia(g, x, y, sz - 1, c[0], al * 0.9);
        FX113.px(g, x, y - 1, 1, 2, c[2], al);
        if (f > 0.68) {
          FX113.cross(g, x, y, 4, c[2], al);
          FX113.line(g, x, y, cx + (x - cx) * 1.38, cy + (y - cy) * 1.38, c[0], (f - 0.68) * 2.2, 1);
        }
      }
    },
    // 旋砂流帶
    sand(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(62 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 1.05 * (0.7 + H(i, 26) * 0.6) + H(i, 27) * 6.2832, r = w * (0.5 + 0.42 * H(i, 28));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.32 + (H(i, 29) - 0.5) * hh * 0.78;
        const al = 0.58 + 0.42 * (Math.sin(a) * 0.5 + 0.5), col = H(i, 30) < 0.35 ? c[2] : c[0];
        FX113.px(g, x, y, 2, 1, col, al);
        FX113.px(g, x - Math.sin(a) * 3, y, 2, 1, c[1], al * 0.6);
      }
    },
    // 像素蒸汽噴團＋銅火花（偃甲巨像）
    steam(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(24 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.48 * (0.7 + H(i, 31) * 0.6) + H(i, 32)), p = P[Math.floor(H(i, 33) * P.length)];
        const dir = H(i, 34) > 0.5 ? 1 : -1, x = p[0] + dir * u * 19, y = p[1] - u * o.hh * 0.72, a = Math.sin(u * Math.PI) * 0.85;
        const sz = 3 + Math.round(u * 4);
        FX113.px(g, x - sz / 2, y - sz / 2, sz, sz - 1, c[0], a * 0.72);
        FX113.px(g, x - sz / 2 + 1, y - sz / 2 - 1, Math.max(2, sz - 2), sz, c[2], a * 0.62);
        if (u < 0.42) { FX113.px(g, p[0] + dir * u * 26, p[1] - u * 20, 2, 1, c[1], 0.95); FX113.px(g, p[0] + dir * u * 26, p[1] - u * 20 - 1, 1, 1, c[2], 0.9); }
      }
    },
    // 像素法陣光環（已移交 BossFormation 分王身後／身前兩層繪製，避免前景遮住王本體）
    ring(g, o) {
      if (typeof BossFormation !== 'undefined') return;
      const { cx, cy, hh, w, t, c } = o, fy = cy + hh * 0.45;
      FX113.ringPx(g, cx, fy, w * 0.84, w * 0.2, c[0], 0.78, { rot: t * 0.6, s: 2 });
      FX113.ringPx(g, cx, fy, w * 0.62, w * 0.14, c[2], 0.62, { rot: -t * 0.9, dash: 8 });
      for (let i = 0; i < 8; i++) {
        const a = t * 0.8 + i * 6.2832 / 8;
        FX113.px(g, cx + Math.cos(a) * w * 0.84, fy + Math.sin(a) * w * 0.2, 2, 2, c[2], 0.92);
      }
      for (let j = 0; j < 2; j++) {
        const u = FX113.fr(t * 0.55 + j * 0.5), rx = w * 0.34 + u * w * 0.78;
        FX113.ringPx(g, cx, fy, rx, rx * 0.22, j ? c[0] : c[2], (1 - u) * 0.7);
      }
    },
    // ==================== 最終主線專屬像素暴氣特效 ====================
    // 砂衛・昨日：外擴逆轉古日晷輪、醒目朱紅逆向箭簇、倒流記憶砂焰柱、向內收縮的逆時波
    rewind(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H;
      const R = Math.min(64, Math.max(w * 1.04, hh * 0.64));
      // 1. 逆時針轉動的雙層殘缺古日晷外環（刻意比本體光環大一圈，清楚框住全身！）
      const rot = -t * 0.9;
      FX113.ringPx(g, cx, cy, R, R * 0.9, c[0], 0.88, { rot, s: 2, gap: (a, u) => (u > 0.16 && u < 0.22) || (u > 0.64 && u < 0.7) });
      FX113.ringPx(g, cx, cy, R * 0.86, R * 0.77, c[1], 0.72, { rot: -rot * 0.6, dash: 12 });
      for (let i = 0; i < 12; i++) {
        const a = rot + i * 6.2832 / 12, r0 = R * (i % 3 ? 0.88 : 0.8), r1 = R * (i % 3 ? 1.04 : 1.12);
        FX113.line(g, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.9, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.9, i % 3 ? c[0] : c[2], 0.92, i % 3 ? 1 : 2);
      }
      // 2. 四道醒目逆時針繞行的朱紅／亮金箭簇
      for (let i = 0; i < 4; i++) {
        const a = -t * 1.45 + i * 1.5708, px = cx + Math.cos(a) * (R + 2), py = cy + Math.sin(a) * (R + 2) * 0.9;
        const tx = Math.sin(a), ty = -Math.cos(a) * 0.9, nx = Math.cos(a), ny = Math.sin(a);
        FX113.px(g, px + tx * 3, py + ty * 3, 2, 2, c[2], 1);
        FX113.px(g, px + tx, py + ty, 3, 3, c[1], 1);
        FX113.px(g, px - tx * 2 + nx * 3, py - ty * 2 + ny * 3, 2, 2, c[1], 0.95);
        FX113.px(g, px - tx * 2 - nx * 3, py - ty * 2 - ny * 3, 2, 2, c[1], 0.95);
        FX113.line(g, px - tx * 2, py - ty * 2, px - tx * 9, py - ty * 9, c[0], 0.65, 1);
      }
      // 3. 頓挫倒走的朱紅長針與金短針
      const stepT = Math.floor(t * 5) + FX113.ez(Math.min(1, FX113.fr(t * 5) * 3));
      const aM = -stepT * 0.52, aH = -t * 0.35 - 1.1;
      FX113.line(g, cx, cy, cx + Math.cos(aM) * R * 0.82, cy + Math.sin(aM) * R * 0.74, c[1], 0.92, 2);
      FX113.line(g, cx, cy, cx + Math.cos(aH) * R * 0.54, cy + Math.sin(aH) * R * 0.48, c[2], 0.9, 1);
      // 4. 向內倒捲的逆時波（從外圈縮回身體！）
      for (let j = 0; j < 2; j++) {
        const u = FX113.fr(t * 0.72 + j * 0.5), rr = R * (1.35 - u * 0.95), al = Math.sin(u * Math.PI) * 0.82;
        FX113.ringPx(g, cx, cy, rr, rr * 0.84, j ? c[1] : c[2], al, { dash: 10 });
      }
      // 5. 從身體輪廓和地面筆直向上逆流爆發的記憶金砂焰＋長尾砂帶
      const n = Math.round(Math.min(76, 30 + P.length * 0.5) * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 1.12 * (0.7 + H(i, 82) * 0.6) + H(i, 83)), p = P[Math.floor(H(i, 84) * P.length)];
        const x = p[0] + (H(i, 85) - 0.5) * 10, y = p[1] + 5 - u * hh * 0.65, a = Math.sin(u * Math.PI);
        const sz = Math.max(1, Math.round((1 - u) * 3.6)), h2 = 3 + Math.round((1 - u) * 6);
        FX113.px(g, x - 1, y, sz + 1, h2, i % 3 === 0 ? c[1] : c[0], a * 0.72);
        FX113.px(g, x, y - 1, Math.max(1, sz - 1), Math.max(2, h2 - 2), u < 0.35 ? c[2] : c[0], a);
      }
    },
    // 砂衛・此刻：外擴靜止銀藍時刻法環、頂端耀眼十二時星、微顫金擺、凝在半空的雨絲與寒銀時氣
    stasis(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H;
      const R = Math.min(64, Math.max(w * 1.04, hh * 0.64)), pulse = 0.78 + 0.22 * Math.sin(t * 2.8);
      // 1. 紋絲不動的銀藍雙層時刻外環＋十二道固定刻度（外圍清楚包覆本體）
      FX113.ringPx(g, cx, cy, R, R * 0.9, c[0], 0.9 * pulse, { s: 2 });
      FX113.ringPx(g, cx, cy, R * 0.86, R * 0.78, c[1], 0.75);
      FX113.ringPx(g, cx, cy, R * 1.14, R * 1.02, c[0], 0.52 * pulse, { dash: 12 });
      for (let i = 0; i < 12; i++) {
        const a = -1.5708 + i * 6.2832 / 12, maj = i % 3 === 0;
        const r0 = R * (maj ? 0.8 : 0.9), r1 = R * (maj ? 1.18 : 1.06);
        FX113.line(g, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.9, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.9, i === 0 ? c[2] : maj ? c[2] : c[0], i === 0 ? 1 : 0.88, maj ? 2 : 1);
      }
      // 2. 頂端「此刻」十二點方位耀眼金星
      const tx = cx, ty = cy - R * 0.9;
      FX113.dia(g, tx, ty, 4, c[0], 0.85);
      FX113.dia(g, tx, ty, 3, c[2], 1);
      FX113.cross(g, tx, ty, Math.sin(t * 4) > 0 ? 9 : 6, c[2], 1);
      FX113.px(g, tx, ty, 1, 1, '#ffffff', 1);
      // 3. 底部極小幅度顫動（被強行定住）的金色鐘擺
      const jit = Math.sin(t * 26) * 0.045 * (Math.sin(t * 1.8) > 0.2 ? 1 : 0.2);
      const px0 = cx, py0 = cy + hh * 0.08, pLen = R * 0.72, bx = px0 + Math.sin(jit) * pLen, by = py0 + Math.cos(jit) * pLen * 0.8;
      FX113.line(g, px0, py0, bx, by, c[2], 0.88, 1);
      FX113.dia(g, bx, by, 3, c[2], 0.95); FX113.px(g, bx, by - 1, 1, 1, '#ffffff', 1);
      // 4. 凝滯在半空、紋絲不動的銀白雨絲（加亮雨珠＋週期性時間定格冷光）
      const gl = Math.max(0, Math.sin(t * 2.6) - 0.6) / 0.4;
      const rn = Math.round(36 * k);
      for (let i = 0; i < rn; i++) {
        const rx = cx + (H(i, 86) - 0.5) * w * 2.35, ry = cy + (H(i, 87) - 0.5) * hh * 1.45;
        if (Math.hypot((rx - cx) / (w * 0.48), (ry - cy) / (hh * 0.48)) < 0.78) continue;
        const len = 4 + Math.round(H(i, 88) * 5), tw = 0.5 + 0.5 * Math.sin(t * 4 + i * 2.1);
        FX113.px(g, rx, ry, 1, len, c[0], 0.7 + gl * 0.3);
        FX113.px(g, rx, ry + len - 1, 2, 2, c[2], 0.85 + tw * 0.15);
        if (i % 3 === 0 && tw > 0.72) FX113.cross(g, rx, ry + len, 2, '#ffffff', 0.92);
      }
      // 5. 懸浮靜止的時光菱晶＋貼身銀藍定格罡氣
      for (let i = 0; i < 8; i++) {
        const a = -1.5708 + i * 6.2832 / 8 + 0.39, r = R * (0.98 + (i % 2) * 0.2);
        const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r * 0.88;
        FX113.dia(g, sx, sy, i % 2 ? 2 : 3, i % 2 ? c[2] : c[0], 0.92);
        FX113.px(g, sx, sy, 1, 1, '#ffffff', 0.95);
      }
      for (let i = 0; i < Math.round(38 * k); i++) {
        const u = FX113.fr(t * 0.5 + H(i, 112)), p = P[Math.floor(H(i, 113) * P.length)];
        const a = Math.sin(u * Math.PI) * 0.85;
        FX113.px(g, p[0] - 1, p[1] - u * 10, 2, 3, c[0], a * 0.7);
        FX113.px(g, p[0], p[1] - u * 10 - 1, 1, 2, c[2], a);
      }
      for (let i = 0; i < Math.round(14 * k); i++) {
        const p = P[Math.floor(H(i + Math.floor(t * 3) * 19, 89) * P.length)];
        FX113.px(g, p[0] - 6, p[1], 12, 1, i % 2 ? c[0] : c[2], 0.55 + gl * 0.42);
      }
    },
    // 砂衛・來日／明日：天頂遙不可及的明日孤星、沖霄虛砂漩渦、破地砂刺與金白蜃樓氣焰
    mirage(g, o) {
      const { cx, cy, hh, w, box, t, k, c, P } = o, H = FX113.H;
      const topY = Math.max(8, (box ? box[1] : cy - hh * 0.5) - 7), botY = Math.min(174, (box ? box[3] : cy + hh * 0.5) + 1);
      // 1. 天頂懸浮的「明日孤星」＋向上散開的晨曦光束＋永遠落不到指尖的斷光砂
      const sp = 0.78 + 0.22 * Math.sin(t * 4.5);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + 0.18 + i * (Math.PI - 0.36) / 8, len = (18 + (i % 2) * 14) * sp;
        FX113.line(g, cx, topY, cx + Math.cos(a) * len, topY + Math.sin(a) * len * 0.72, i % 2 ? c[2] : c[0], 0.68 * sp, 1);
      }
      FX113.dia(g, cx, topY, 4, c[0], 0.92);
      FX113.dia(g, cx, topY, 2, c[2], 1);
      FX113.cross(g, cx, topY, Math.sin(t * 6) > 0 ? 9 : 6, c[2], 1);
      // 垂落卻在半空消散的細碎星光
      for (let i = 0; i < 6; i++) {
        const u = FX113.fr(t * 0.85 + i / 6);
        FX113.px(g, cx + Math.sin(t * 3 + i) * 1.5, topY + 4 + u * 18, 2, 2, u < 0.5 ? c[2] : c[0], (1 - u) * 0.95);
      }
      // 2. 下半身翻湧的層層虛砂漩渦環
      for (let tier = 0; tier < 3; tier++) {
        const ty = botY - 4 - tier * hh * 0.2, rx = w * (0.98 - tier * 0.14), ry = rx * 0.22;
        FX113.ringPx(g, cx, ty, rx, ry, tier === 2 ? c[2] : c[0], 0.85 - tier * 0.1, { rot: t * (1.4 + tier * 0.4), dash: 6 + tier * 2, s: tier === 0 ? 2 : 1 });
      }
      // 3. 腳邊接連冒出又坍縮的像素金砂尖刺
      for (let i = 0; i < 9; i++) {
        const sx = cx + ((i / 8) - 0.5) * w * 1.72, u = FX113.fr(t * 0.75 + H(i, 90));
        const h2 = Math.round(Math.sin(u * Math.PI) * (11 + H(i, 91) * 11));
        if (h2 < 2) continue;
        for (let dy = 0; dy < h2; dy++) {
          const hw = Math.max(0, Math.round((1 - dy / h2) * 2.5));
          FX113.px(g, sx - hw, botY - dy, hw * 2 + 1, 1, dy > h2 - 3 ? c[2] : c[0], 0.9);
        }
      }
      // 4. 沿輪廓沖向天頂孤星的金白蜃樓氣焰
      const n = Math.round(Math.min(88, 32 + P.length * 0.55) * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 1.15 * (0.7 + H(i, 92) * 0.6) + H(i, 93)), p = P[Math.floor(H(i, 94) * P.length)];
        const pull = (cx - p[0]) * u * 0.32, x = p[0] + pull + Math.sin(t * 4.5 + i) * 2.8 * u;
        const y = p[1] - u * hh * 0.62, a = (1 - u) * 0.98, s = u < 0.4 ? 2 : 1;
        FX113.px(g, x, y, s, 3 + Math.round((1 - u) * 4), u < 0.32 ? c[2] : c[0], a);
        FX113.px(g, x, y + 2, 1, 3, c[1], a * 0.55);
      }
    },
    // 繞著身體飛的紙頁、十二刻度的輪子與靈焰（稱骨掌櫃的當票）
    pages(g, o) {
      const { cx, cy, hh, w, t, k, c, P } = o, H = FX113.H, n = Math.round(14 * k);
      const R = Math.min(64, Math.max(w * 0.96, hh * 0.6));
      // 十二刻度轉動時輪
      FX113.ringPx(g, cx, cy, R, R * 0.86, c[0], 0.72, { rot: t * 0.45, dash: 12, s: 2 });
      // 上升的金色／逆時靈砂焰
      for (let i = 0; i < Math.round(36 * k); i++) {
        const u = FX113.fr(t * 0.95 + H(i, 114)), p = P[Math.floor(H(i, 115) * P.length)];
        const a = Math.sin(u * Math.PI) * 0.9;
        FX113.px(g, p[0] - 1, p[1] - u * hh * 0.38, 2, 3, c[0], a * 0.7);
        FX113.px(g, p[0], p[1] - u * hh * 0.38 - 1, 1, 2, c[2], a);
      }
      // 翻飛繞行的像素歲簿殘頁（會翻面變寬窄！）
      for (let i = 0; i < n; i++) {
        const ang = t * (0.95 + (i % 3) * 0.15) * (i % 2 ? 1 : -0.85) + i * 6.2832 / n;
        const r = w * (0.74 + 0.34 * H(i, 95)), x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 0.48 + Math.sin(t * 2.5 + i) * 7;
        const flip = Math.abs(Math.cos(t * 3.8 + i * 1.7)), pw = Math.max(1, Math.round(1 + flip * 4)), ph = 5;
        const al = 0.62 + 0.38 * (Math.sin(ang) * 0.5 + 0.5);
        FX113.px(g, x - pw / 2, y - ph / 2, pw, ph, c[2], al * 0.95);
        FX113.px(g, x - pw / 2, y - ph / 2, pw, 1, c[0], al);
        if (pw >= 3) FX113.px(g, x, y - 1, 1, 3, c[1], al * 0.85); // 紙上字跡點
      }
    },
  },
  // 頭目在畫面上的位置（照 explore.js 畫頭目的算法）、身體上緣的點（從貼圖算一次，存著）
  edges: typeof WeakMap !== 'undefined' ? new WeakMap() : null,
  edgesOf(spr) {
    if (!spr || !spr.width || !FX113.edges) return null;
    const hit = FX113.edges.get(spr); if (hit) return hit;
    let d; try { d = spr.getContext('2d').getImageData(0, 0, spr.width, spr.height).data; } catch (e) { return null; }
    const W = spr.width, H = spr.height, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3];
    const all = []; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (A(x, y) <= 160) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (A(x, y - 1) <= 160 || A(x - 1, y) <= 60 || A(x + 1, y) <= 60) all.push([x, y]);
    }
    const n = Math.min(140, all.length), pts = [];
    for (let i = 0; i < n; i++) pts.push(all[Math.floor(i * all.length / n)]);
    const o = { pts, box: x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1], W, H };
    FX113.edges.set(spr, o);
    return o;
  },
  body(b, t) {
    if (typeof BOSS57 === 'undefined' || !Explore.enemySprite) return null;
    const L = BOSS57.get(b.id), d = ENEMIES[b.id] || {};
    const spr = Explore.enemySprite(b.id, L.s), e = FX113.edgesOf(spr);
    if (!e || !e.box || !e.pts.length) return null;
    let x0 = L.x - L.w / 2, y0 = L.foot - L.w;
    if (['bat', 'wisp', 'ghost', 'bird'].includes(d.spr) && !L.ground) y0 -= 10 + Math.round(Math.sin(t * 3) * 3);
    const q = typeof MonArt !== 'undefined' && MonArt.padRect ? MonArt.padRect(spr, x0, y0, L.w, L.w) : [x0, y0, L.w, L.w];
    const sx = q[2] / e.W, sy = q[3] / e.H, X = (u) => q[0] + u * sx, Y = (v) => q[1] + v * sy;
    const bx0 = Math.max(0, X(e.box[0])), bx1 = Math.min(320, X(e.box[2])), by0 = Math.max(0, Y(e.box[1])), by1 = Math.min(180, Y(e.box[3]));
    const P = []; for (const [u, v] of e.pts) { const x = X(u), y = Y(v); if (x >= -4 && x <= 324 && y >= -4 && y <= 184) P.push([x, y]); }
    if (!P.length || bx1 <= bx0 || by1 <= by0) return null;
    return { P, cx: (bx0 + bx1) / 2, cy: (by0 + by1) / 2, hh: Math.max(30, by1 - by0), w: Math.max(24, (bx1 - bx0) * 0.75), box: [bx0, by0, bx1, by1] };
  },
  geo(b, t) {
    try { const q = FX113.body(b, t || 0); if (q) return q; } catch (e) { Dbg.err(e); }
    const p = Explore.foePos ? Explore.foePos(b) : null;
    if (!p) return null;
    const hh = Math.max(30, p.h || 60), w = hh * 0.75, P = [];
    for (let i = 0; i < 24; i++) P.push([p.x + (i / 23 - 0.5) * w, p.y - hh * 0.3 + Math.abs(i / 23 - 0.5) * hh * 0.5]);
    return { cx: p.x, cy: p.y, hh, w, P, box: [Math.max(0, p.x - w * 0.67), Math.max(0, p.y - hh / 2), Math.min(320, p.x + w * 0.67), Math.min(180, p.y + hh / 2)] };
  },
  aura(g, b, t) {
    const P = b.ph113, D = PH113D[b.id] || PH113D._default, A = ((D.ph || [])[P.n - 2] || (D.ph || [])[0] || PH113D._default.ph[0]).aura;
    if (!A) return;
    const q = FX113.geo(b, t); if (!q) return;
    const o = Object.assign({ id: b.id, ph: P.n, t, k: P.n >= 3 ? 1.6 : 1, c: A.c }, q);
    g.save(); FX113.half = !!Ink248.D[b.id];
    try {
      g.globalCompositeOperation = 'lighter';
      const pulse = 0.78 + 0.22 * Math.sin(t * 3.2);
      Entry201.glow(g, q.cx, q.cy, q.hh * 0.78, A.c[0], 0.15 * pulse);
      // 身體外緣一圈流動的像素靈氣（內外雙層＋細小上升氣點），再疊各自的專屬特效
      for (let i = 0; i < q.P.length; i++) {
        const p = q.P[i], wv = 0.45 + 0.35 * Math.sin(t * 4.6 + i * 0.65);
        FX113.px(g, p[0] - 1, p[1] - 1, 3, 3, A.c[0], wv * pulse * 0.48);
        FX113.px(g, p[0], p[1], 1, 1, A.c[2], wv * pulse * 0.65);
        if (i % 5 === 0) {
          const u = FX113.fr(t * 1.1 + FX113.H(i, 96));
          FX113.px(g, p[0], p[1] - 1 - u * 7, 1, 2, u < 0.4 ? A.c[2] : A.c[0], (1 - u) * 0.68);
        }
      }
      for (const k of A.k) { const f = FX113.STYLE[k]; if (f) f(g, o); }
    } finally { FX113.half = false; g.restore(); }
  },
  // ---------- 變身演出裡的頭目專屬像素爆氣（最終主線三砂衛、司歲、蝕歲龍、玄霜木后）----------
  BURST_FX: {
    // 砂衛・昨日：巨大逆轉日晷、朱紅倒轉針、全畫面逆流而上的金色記憶砂雨
    shazuo(g, S, R0, e, eb, c) {
      const H = FX113.H;
      if (e >= 0.45 && e < FX113.BURST) {
        const u = FX113.ez((e - 0.45) / (FX113.BURST - 0.45)), R = R0 * (0.95 - 0.25 * u), rot = -u * 4.2;
        FX113.ringPx(g, S.x, S.y, R, R * 0.88, c[0], 0.85 * u, { rot, gap: (a, p) => (p > 0.18 && p < 0.25) || (p > 0.66 && p < 0.72) });
        for (let i = 0; i < 12; i++) {
          const a = rot + i * 6.2832 / 12;
          FX113.line(g, S.x + Math.cos(a) * R * 0.82, S.y + Math.sin(a) * R * 0.72, S.x + Math.cos(a) * R * 1.08, S.y + Math.sin(a) * R * 0.95, i % 3 ? c[0] : c[2], 0.85 * u, 1);
        }
        FX113.line(g, S.x, S.y, S.x + Math.cos(-u * 11) * R * 0.78, S.y + Math.sin(-u * 11) * R * 0.68, c[1], 0.95, 2);
        // 記憶砂雨筆直往上倒流
        for (let i = 0; i < 42; i++) {
          const v = FX113.fr(u * 1.6 + H(i, 101)), x = H(i, 102) * 320, y = 178 - v * 170;
          FX113.px(g, x, y, 1, 5, i % 4 === 0 ? c[1] : c[0], 0.8); FX113.px(g, x, y - 1, 1, 1, c[2], 0.95);
        }
      }
      if (eb >= 0 && eb < 0.9) {
        const u = eb / 0.9, R = R0 * 0.65 + u * 115, a = 1 - u;
        FX113.ringPx(g, S.x, S.y, R, R * 0.86, c[1], a * 0.9, { rot: -eb * 3.5, dash: 12, s: 2 });
        FX113.ringPx(g, S.x, S.y, R * 0.78, R * 0.67, c[2], a * 0.85, { rot: -eb * 5 });
        for (let i = 0; i < 12; i++) {
          const ang = -eb * 2.4 + i * 6.2832 / 12;
          FX113.line(g, S.x + Math.cos(ang) * R * 0.78, S.y + Math.sin(ang) * R * 0.67, S.x + Math.cos(ang) * R * 1.06, S.y + Math.sin(ang) * R * 0.91, i % 3 ? c[0] : c[1], a * 0.95, 1);
        }
      }
    },
    // 砂衛・此刻：全畫面停滯雨絲、收緊定格的銀藍時刻環、十二點耀眼金星十字爆閃
    shaci(g, S, R0, e, eb, c) {
      const H = FX113.H;
      if (e >= 0.45 && e < FX113.BURST + 0.75) {
        const fade = eb < 0 ? FX113.ez((e - 0.45) / 0.3) : Math.max(0, 1 - eb / 0.75);
        // 凝滯在整個畫面上的細雨
        for (let i = 0; i < 46; i++) {
          const x = H(i, 103) * 320, y = 12 + H(i, 104) * 154, len = 4 + Math.round(H(i, 105) * 5);
          FX113.px(g, x, y, 1, len, c[0], 0.55 * fade); FX113.px(g, x, y + len, 1, 1, c[2], 0.9 * fade);
        }
      }
      if (e >= 0.5 && e < FX113.BURST) {
        const u = FX113.ez((e - 0.5) / (FX113.BURST - 0.5)), R = 135 * (1 - u) + R0 * 0.62;
        FX113.ringPx(g, S.x, S.y, R, R * 0.88, c[0], 0.85, { s: 1 });
        FX113.ringPx(g, S.x, S.y, R * 0.88, R * 0.77, c[2], 0.6, { dash: 12 });
        FX113.cross(g, S.x, S.y - R * 0.88, Math.round(3 + u * 6), c[2], 0.95);
      }
      if (eb >= 0 && eb < 0.85) {
        const u = eb / 0.85, a = 1 - u, R = R0 * 0.62 + u * 88;
        // 銀藍十字定格閃光＋十二方位放射刻線
        FX113.px(g, 0, S.y - 1, 320, 2, c[0], a * 0.7);
        FX113.px(g, 0, S.y, 320, 1, c[2], a * 0.95);
        FX113.px(g, S.x - 1, 0, 2, 180, c[0], a * 0.7);
        FX113.px(g, S.x, 0, 1, 180, c[2], a * 0.95);
        FX113.ringPx(g, S.x, S.y, R, R * 0.88, c[0], a * 0.95, { s: 2 });
        for (let i = 0; i < 12; i++) {
          const ang = -1.5708 + i * 6.2832 / 12;
          FX113.line(g, S.x + Math.cos(ang) * R * 0.75, S.y + Math.sin(ang) * R * 0.66, S.x + Math.cos(ang) * R * 1.15, S.y + Math.sin(ang) * R * 1.0, i === 0 ? c[2] : c[0], a, 1);
        }
      }
    },
    // 砂衛・來日／明日：天頂明日孤星膨脹、沖霄虛砂漩柱、破地砂刺與晨曦扇光
    shalai(g, S, R0, e, eb, c) {
      const H = FX113.H, syTop = Math.max(18, S.y - R0 * 0.72);
      if (e >= 0.45 && e < FX113.BURST) {
        const u = FX113.ez((e - 0.45) / (FX113.BURST - 0.45));
        for (let tier = 0; tier < 4; tier++) {
          const ty = S.y + R0 * 0.45 - tier * R0 * 0.25, rx = R0 * (0.95 - tier * 0.14) * (1.2 - u * 0.3);
          FX113.ringPx(g, S.x, ty, rx, rx * 0.24, tier % 2 ? c[2] : c[0], 0.75 * u, { rot: u * (5 + tier * 2), dash: 8 });
        }
        FX113.dia(g, S.x, syTop, Math.round(2 + u * 4), c[2], 0.95);
        FX113.cross(g, S.x, syTop, Math.round(4 + u * 14), c[2], 0.95);
      }
      if (eb >= 0 && eb < 0.9) {
        const u = eb / 0.9, a = 1 - u;
        // 向上爆開的晨曦光扇
        for (let i = 0; i < 11; i++) {
          const ang = -Math.PI + 0.15 + i * (Math.PI - 0.3) / 10, len = (45 + (i % 2) * 35) * (0.4 + u * 1.1);
          FX113.line(g, S.x, syTop, S.x + Math.cos(ang) * len, syTop + Math.sin(ang) * len * 0.75, i % 2 ? c[2] : c[0], a * 0.9, 1);
        }
        // 地面一排沖天像素金砂尖刺
        for (let i = 0; i < 12; i++) {
          const sx = S.x + (i - 5.5) * 18, h2 = Math.round((16 + H(i, 106) * 28) * Math.sin(u * Math.PI));
          if (h2 < 2) continue;
          for (let dy = 0; dy < h2; dy++) {
            const hw = Math.max(0, Math.round((1 - dy / h2) * 3));
            FX113.px(g, sx - hw, 168 - dy, hw * 2 + 1, 1, dy > h2 - 4 ? c[2] : c[0], a * 0.9);
          }
        }
        FX113.cross(g, S.x, syTop, Math.round(16 * (1 - u * 0.5)), '#ffffff', a);
      }
    },
    // 司歲：歲簿書頁四散炸飛＋十二刻度巨大時輪
    sisui(g, S, R0, e, eb, c) {
      const H = FX113.H;
      if (eb >= 0 && eb < 0.95) {
        const u = eb / 0.95, a = 1 - u, R = R0 * 0.55 + u * 120;
        FX113.ringPx(g, S.x, S.y, R, R * 0.85, c[0], a * 0.9, { rot: u * 1.5, s: 2 });
        for (let i = 0; i < 12; i++) {
          const ang = u * 1.5 + i * 6.2832 / 12;
          FX113.line(g, S.x + Math.cos(ang) * R * 0.82, S.y + Math.sin(ang) * R * 0.7, S.x + Math.cos(ang) * R * 1.08, S.y + Math.sin(ang) * R * 0.92, c[2], a * 0.85, 1);
        }
        for (let i = 0; i < 24; i++) {
          const ang = i * 6.2832 / 24 + H(i, 107) * 0.25, d = R0 * 0.25 + u * (90 + H(i, 108) * 80);
          const px = S.x + Math.cos(ang) * d, py = S.y + Math.sin(ang) * d * 0.65 - u * 12;
          const pw = 1 + Math.round(Math.abs(Math.cos(eb * 14 + i)) * 3);
          FX113.px(g, px, py, pw, 4, c[2], a * 0.95); FX113.px(g, px, py, pw, 1, c[0], a);
        }
      }
    },
    // 蝕歲龍：碎鐘巨環＋旋捲龍炎星砂
    shisuilong(g, S, R0, e, eb, c) {
      const H = FX113.H;
      if (eb >= 0 && eb < 0.95) {
        const u = eb / 0.95, a = 1 - u, R = R0 * 0.5 + u * 130;
        FX113.ringPx(g, S.x, S.y, R, R * 0.8, c[0], a * 0.92, { rot: -u * 2.2, gap: (an, p) => (Math.floor(p * 12) % 3 === 0) && (p * 12 - Math.floor(p * 12) < 0.22), s: 2 });
        for (let i = 0; i < 28; i++) {
          const ang = i * 6.2832 / 28 + u * 2.4, d = R0 * 0.2 + u * (70 + H(i, 109) * 85);
          FX113.px(g, S.x + Math.cos(ang) * d, S.y + Math.sin(ang) * d * 0.6, 3, 2, i % 2 ? c[2] : c[0], a * 0.9);
        }
      }
    },
    // 玄霜木后：六瓣巨型冰晶雪花陣＋四散冰稜
    frostfox(g, S, R0, e, eb, c) {
      if (eb >= 0 && eb < 0.95) {
        const u = eb / 0.95, a = 1 - u, R = R0 * 0.4 + u * 115;
        for (let i = 0; i < 6; i++) {
          const ang = -1.5708 + i * 6.2832 / 6 + u * 0.25;
          const x1 = S.x + Math.cos(ang) * R, y1 = S.y + Math.sin(ang) * R * 0.82;
          FX113.line(g, S.x, S.y, x1, y1, c[0], a * 0.85, 2);
          FX113.line(g, S.x, S.y, x1, y1, c[2], a * 0.95, 1);
          const bx = S.x + Math.cos(ang) * R * 0.62, by = S.y + Math.sin(ang) * R * 0.51;
          for (const sg of [-1, 1]) FX113.line(g, bx, by, bx + Math.cos(ang + sg * 0.9) * R * 0.24, by + Math.sin(ang + sg * 0.9) * R * 0.2, c[2], a * 0.85, 1);
          FX113.dia(g, x1, y1, 3, c[2], a * 0.95);
        }
      }
    },
  },
  // ---------- 變身演出（2026-12-16 使用者追加）----------
  // 時間軸（秒，F.dur 約 3.4；v118 起整段放慢 PH113.SLOW 倍，用 PH113.el 換算）：0～0.6 鏡頭拉近、上下黑邊｜0.35～2.5 台詞字幕｜0.5～1.15 光往身上聚｜1.15 爆氣（閃白、衝擊波、光束）
  //   ｜1.3～2.3 血條從三成充到七成（五成）｜2.3～ 浮出「第二階段」｜2.7～3.3 鏡頭拉回
  BURST: 1.15,
  ez(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
  // 鏡頭：z 放大倍率；頭目身上的 (fx, fy) 會畫到畫面的 (px, py)
  // 只稍微拉近（ZOOM 1.15～1.25）：頭目身體（巨型頭目至少頭和上半身）要留在畫面裡，放不下就再少放大一點；四邊不能露出空白
  ZOOM: [1.15, 1.22], LB: 9,
  camT(F) {
    const q = FX113.geo(F.b, PH113.now() / 1000) || { cx: 240, cy: 100, box: [190, 40, 290, 160] };
    const B = q.box || [q.cx - 40, q.cy - 40, q.cx + 40, q.cy + 40];
    const rx0 = B[0], rx1 = B[2], ry0 = B[1], ry1 = B[1] + (B[3] - B[1]) * 0.65;   // 上面六成五：頭和上半身
    const fx = Math.max(0, Math.min(320, (rx0 + rx1) / 2)), fy = Math.max(0, Math.min(180, (ry0 + ry1) / 2));
    const m = (r, lo, hi) => [Math.min(lo, r[0]), Math.max(hi, r[1])];   // 本來就貼著畫面邊的，維持貼著邊就好
    const [x0m, x1m] = m([rx0, rx1], 6, 314), [y0m, y1m] = m([ry0, ry1], FX113.LB + 3, 174);
    const fit = (z, f, r0, r1, a0, a1, S) => {
      const lo = Math.max(S - z * (S - f), a0 - z * (r0 - f)), hi = Math.min(z * f, a1 - z * (r1 - f));
      return lo <= hi + 0.01 ? [lo, Math.max(lo, hi)] : null;
    };
    // 巨型頭目（身體本來就超出畫面邊）只放大到下限
    const big = B[0] <= 2 || B[2] >= 318 || B[1] <= 2 || B[3] >= 178;
    for (let z = FX113.ZOOM[big ? 0 : 1]; z >= 1.02; z -= 0.01) {
      const X = fit(z, fx, rx0, rx1, x0m, x1m, 320), Y = fit(z, fy, ry0, ry1, y0m, y1m, 180);
      if (X && Y) {
        const px = Math.max(X[0], Math.min(X[1], fx + (160 - fx) * 0.3)), py = Math.max(Y[0], Math.min(Y[1], fy + (90 - fy) * 0.3));
        return { z, fx, fy, px, py };
      }
    }
    return { z: 1, fx, fy, px: fx, py: fy };
  },
  cam(F, e) {
    if (!F.cam) F.cam = FX113.camT(F);   // 演出開始時算一次，之後固定（頭目上下飄動時鏡頭不跟著抖）
    const T = F.cam, k = e < 0.6 ? FX113.ez(e / 0.6) : e < 2.7 ? 1 : 1 - FX113.ez((e - 2.7) / 0.6);
    return { k, z: 1 + (T.z - 1) * k, fx: T.fx, fy: T.fy, px: T.fx + (T.px - T.fx) * k, py: T.fy + (T.py - T.fy) * k };
  },
  // 演出時血條上顯示的比例
  cineHp(F, e) { const u = FX113.ez((e - 1.3) / 1.0); return F.r0 + (F.r1 - F.r0) * u; },
  // 血條在畫面上的位置（照 explore.js 畫頭目血條的算法，再套鏡頭）
  barAt(b, C, t) {
    if (typeof BOSS57 === 'undefined') return null;
    const L = BOSS57.get(b.id), d = ENEMIES[b.id] || {};
    const fly = ['bat', 'wisp', 'ghost', 'bird'].includes(d.spr) && !L.ground ? -(10 + Math.round(Math.sin(t * 3) * 3)) : 0;
    const bw = Math.round(L.bar), bx = Math.round(L.cx - bw / 2), by = Math.max(14, Math.round(L.top + fly - 8));
    const X = (x) => C.px + C.z * (x - C.fx), Y = (y) => C.py + C.z * (y - C.fy);
    return { x: X(bx), y: Y(by), w: bw * C.z, h: 3 * C.z };
  },
  cineFx(g, F, e, C) {
    const b = F.b, t = PH113.now() / 1000;
    const D = PH113D[b.id] || PH113D._default, A = ((D.ph || [])[F.n - 2] || PH113D._default.ph[0]).aura || PH113D._default.ph[0].aura, c = A.c;
    const S = { x: C.px, y: C.py }, q = FX113.geo(b, t) || { hh: 70 }, R0 = q.hh * C.z;
    g.save();
    try {
      // 上下黑邊
      const lb = Math.round(FX113.LB * C.k);
      if (lb > 0) { g.globalAlpha = 1; g.fillStyle = '#05030a'; g.fillRect(0, 0, 320, lb); g.fillRect(0, 180 - lb, 320, lb); }
      // 四周壓暗
      const dk = 0.32 * C.k * (e < FX113.BURST ? 1 : Math.max(0.35, 1 - (e - FX113.BURST) / 0.6));
      if (dk > 0.01) {
        const vg = g.createRadialGradient(S.x, S.y, R0 * 0.35, S.x, S.y, 260);
        vg.addColorStop(0, 'rgba(6,2,10,0)'); vg.addColorStop(1, `rgba(6,2,10,${dk.toFixed(3)})`);
        g.globalAlpha = 1; g.fillStyle = vg; g.fillRect(0, 0, 320, 180);
      }
      g.globalCompositeOperation = 'lighter';
      // 光往身上聚（像素聚氣細光＋像素星點）
      if (e >= 0.5 && e < FX113.BURST) {
        const u = FX113.ez((e - 0.5) / (FX113.BURST - 0.5));
        for (let i = 0; i < 32; i++) {
          const a = i * 6.2832 / 32 + FX113.H(i, 40) * 0.35, r0 = 165 * (1 - u) + R0 * 0.22, r1 = r0 + 10 + 16 * (1 - u);
          FX113.line(g, S.x + Math.cos(a) * r0, S.y + Math.sin(a) * r0 * 0.62, S.x + Math.cos(a) * r1, S.y + Math.sin(a) * r1 * 0.62, i % 3 ? c[0] : c[2], 0.3 + 0.62 * u, 1);
        }
        const R = 8 + R0 * 0.55 * u; g.globalAlpha = 1; Entry201.glow(g, S.x, S.y, R, c[0], 0.6 * u); Entry201.glow(g, S.x, S.y, R * 0.5, c[2], 0.45 - 0.2 * u);
      }
      // 爆氣：閃白、往外衝的像素光束、像素衝擊波＋四濺火花
      const eb = e - FX113.BURST;
      if (eb >= 0 && eb < 0.22) { g.globalAlpha = 1; g.fillStyle = FX113.rgba(c[2], 0.45 * (1 - eb / 0.22)); g.fillRect(0, 0, 320, 180); }
      if (eb >= 0 && eb < 0.72) {
        const u = eb / 0.72;
        for (let i = 0; i < 20; i++) {
          const a = i * 6.2832 / 20 + FX113.H(i, 41) * 0.25, r0 = R0 * (0.2 + 0.55 * u), r1 = r0 + R0 * (0.5 + FX113.H(i, 42) * 0.65) * (1 - u * 0.5);
          FX113.line(g, S.x + Math.cos(a) * r0, S.y + Math.sin(a) * r0 * 0.7, S.x + Math.cos(a) * r1, S.y + Math.sin(a) * r1 * 0.7, i % 2 ? c[0] : c[2], 0.9 * (1 - u), i % 3 ? 1 : 2);
        }
        for (let i = 0; i < 28; i++) {
          const a = i * 6.2832 / 28 + FX113.H(i, 98) * 0.3, d = R0 * 0.25 + u * (85 + FX113.H(i, 99) * 110);
          FX113.px(g, S.x + Math.cos(a) * d, S.y + Math.sin(a) * d * 0.65, i % 3 ? 2 : 1, 2, i % 2 ? c[2] : c[0], (1 - u) * 0.95);
        }
      }
      for (let j = 0; j < 2; j++) {
        const u = (eb - j * 0.12) / 0.75; if (u <= 0 || u >= 1) continue;
        const rx = 10 + u * 230;
        FX113.ringPx(g, S.x, S.y, rx, rx * 0.45, j ? c[0] : c[2], 0.9 * (1 - u), { s: u < 0.35 ? 2 : 1 });
      }
      // 專屬像素爆氣演出
      const bf = FX113.BURST_FX[b.id];
      if (bf) bf(g, S, R0, e, eb, c);
      // 血條充值：亮光從目前的位置往上充
      if (e >= 1.25 && e < 2.7) {
        const B = FX113.barAt(b, C, t);
        if (B) {
          const rr = FX113.cineHp(F, e), up = e < 2.3, fade = up ? 1 : 1 - (e - 2.3) / 0.4;
          // 血條在演出這段時間另外畫一條在最上層（拉近之後可能被上面的黑邊蓋住，就往下挪到黑邊下面）
          if (B.y < lb + 1) B.y = lb + 3;
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
          g.fillStyle = '#1a1010'; g.fillRect(B.x - 1, B.y - 1, B.w + 2, B.h + 2);
          g.fillStyle = '#4a1a1a'; g.fillRect(B.x, B.y, B.w, B.h);
          g.fillStyle = '#e04040'; g.fillRect(B.x, B.y, B.w * rr, B.h);
          g.globalCompositeOperation = 'lighter';
          const tip = B.x + B.w * rr;
          // 整條亮一層、掃過去的白光
          g.globalAlpha = 1; g.fillStyle = FX113.rgba('#ffe0a0', 0.35 * fade); g.fillRect(B.x, B.y - 1, B.w * rr, B.h + 2);
          const sw = FX113.fr(t * 1.6), sx = B.x + B.w * rr * sw;
          g.fillStyle = FX113.rgba('#ffffff', 0.7 * fade); g.fillRect(sx - 3, B.y, 6, B.h);
          // 最前端一團光、往上飄的光點
          if (up) {
            Entry201.glow(g, tip, B.y + B.h / 2, 10, c[0], 0.7); Entry201.glow(g, tip, B.y + B.h / 2, 4, '#ffffff', 0.5);
            for (let i = 0; i < 10; i++) { const u = FX113.fr(t * 1.8 + FX113.H(i, 43)); FX113.px(g, tip - 6 + FX113.H(i, 44) * 10, B.y - u * 12, 1, 1, i % 2 ? '#ffffff' : c[2], 1 - u); }
          }
        }
      }
      g.globalCompositeOperation = 'source-over';
      // 台詞字幕（太寬就斷成兩行）
      if (F.line && e >= 0.35 && e < 2.5) {
        const a = Math.min(1, (e - 0.35) / 0.2, (2.5 - e) / 0.25);
        g.font = '10px Cubic11, "Microsoft JhengHei", serif';
        const L = F.lines || (F.lines = FX113.split(g, `${b.name}「${typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(F.line) : F.line}」`, FX113.SUB_W));
        const lh = 12, y0 = 148 - (L.length - 1) * lh / 2;
        g.globalAlpha = a * 0.7; g.fillStyle = '#0a0610'; g.fillRect(0, y0 - 10, 320, 20 + (L.length - 1) * lh);
        g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
        L.forEach((s, i) => { const y = y0 + i * lh; g.fillStyle = '#000'; g.fillText(s, 161, y + 1); g.fillStyle = '#fff4e0'; g.fillText(s, 160, y); });
      }
      // 第二階段／第三階段
      if (e >= 2.3) {
        const u = (e - 2.3) / Math.max(0.5, F.dur - 2.3), a = u < 0.15 ? u / 0.15 : u > 0.75 ? (1 - u) / 0.25 : 1, sc = 1 + 0.25 * Math.max(0, 1 - u / 0.15);
        const txt = `第${'一二三四'[F.n - 1]}階段`;
        g.globalAlpha = a * 0.75; g.fillStyle = '#0a0610'; g.fillRect(0, 62, 320, 34);
        g.globalAlpha = a; g.fillStyle = FX113.rgba(c[0], 0.9); g.fillRect(0, 62, 320, 1); g.fillRect(0, 95, 320, 1);
        g.save(); g.translate(160, 80); g.scale(sc, sc);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = 'bold 22px Cubic11, "Microsoft JhengHei", serif';
        g.fillStyle = '#000'; g.fillText(txt, 1, 1);
        g.fillStyle = c[2]; g.fillText(txt, 0, 0);
        g.restore();
      }
    } finally { g.restore(); }
  },

  // ---------- v121：演出期間收掉攻擊的動畫和對話氣泡 ----------
  // 只動畫面用的東西：招式特效、火花、傷害數字、刀光、出手和受擊的動作、頭目和小兵的前搖、頭上的台詞。
  // 場景的粒子（Explore.parts）、頭目身上的鬥氣、殺招蓄勢的光、小兵倒下的動作照舊
  hush(b) {
    const E = Explore, A = E.anim || {};
    for (const k of ['sfx', 'sparks', 'floaters']) if (Array.isArray(E[k])) E[k].length = 0;
    for (const k of ['lunge', 'hurt', 'windup', 'dodge']) if (A[k]) A[k] = null;
    for (const k of ['enemyHit', 'enemyLunge', 'foeDodge']) if (A[k]) A[k] = 0;
    for (const a of (b && b.adds) || []) { a.hit = 0; a.lunge = 0; }
    if (typeof Move44 !== 'undefined' && Move44 && Array.isArray(Move44.fx)) Move44.fx.length = 0;
    if (typeof Mfx39 !== 'undefined') { Mfx39.wind.clear(); Mfx39.strk.clear(); }
    if (typeof Pose39 !== 'undefined') { Pose39.cur = {}; Pose39.hold = {}; }
    if (Array.isArray(E.speechQ)) E.speechQ.length = 0;
    if (typeof UI !== 'undefined' && UI._speechMode === 'ex' && Array.isArray(UI.speech) && UI.speech.length) { UI.speech.forEach((s) => s.el.remove()); UI.speech.length = 0; }
  },
  // 字幕太寬就斷成兩行：挑在標點後面、兩行裡比較寬的那一行最窄的位置；找不到就從中間斷
  SUB_W: 300,
  split(g, txt, maxW) {
    const W = (s) => g.measureText(s).width;
    if (W(txt) <= maxW) return [txt];
    const P = '。！？，、…—';
    let best = null;
    for (let i = 2; i < txt.length - 1; i++) {
      const c = txt[i - 1];
      if (!P.includes(c) || (c === txt[i] && (c === '…' || c === '—'))) continue;
      const w = Math.max(W(txt.slice(0, i)), W(txt.slice(i)));
      if (!best || w < best.w) best = { i, w };
    }
    const i = best && best.w <= maxW ? best.i : Math.ceil(txt.length / 2);
    return [txt.slice(0, i), txt.slice(i)];
  },

  // ---------- 第三階段的造型 ----------
  F3: {
    shisuilong: {
      name: '蝕盡之相',
      pal: ['#0c0610', '#40163a', '#b03a58', '#ffd8b8'], acc: '#ff5030', edge: '#ff3020', crack: '#ff5030', bright: 1.25,
      back(g, B, W, H, X) {
        // 被吃掉一半的太陽：亮的日盤、日冕，再被一塊黑影吃掉一半
        const cx = B.x + B.w * 0.5, cy = B.y + B.h * 0.25, R = Math.max(8, Math.min(B.w, B.h) * 0.38);
        const ex = cx + R * 0.45, ey = cy - R * 0.25;
        for (let y = -R - 7; y <= R + 7; y++) for (let x = -R - 7; x <= R + 7; x++) {
          const d = Math.hypot(x, y), de = Math.hypot(cx + x - ex, cy + y - ey);
          if (d <= R) X(cx + x, cy + y, de <= R * 0.92 ? '#06020a' : d > R - 2 ? '#fff0d0' : '#ff9a50', 1);
          else if (d <= R + 2) X(cx + x, cy + y, '#ff5030', 1);
          else if (d <= R + 7 && ((Math.atan2(y, x) * 8 + 40) % 2) < 0.9) X(cx + x, cy + y, '#ff7040', 0.8 * (R + 7 - d) / 5);
        }
      },
      front(g, B, W, H, X, top, thick) {
        // 背脊長出一排骨刺（沿著身體上緣）
        const x0 = Math.round(B.x + B.w * 0.3), x1 = Math.round(B.x + B.w * 0.92);
        for (let x = x0, i = 0; x <= x1; x += 6, i++) {
          const ty = thick(x, 10); if (ty == null) continue;   // 只長在身體上（夠厚的那一段），不長在浮著的小東西上
          const h = 5 + Math.round(FX113.H(i, 50) * 5);
          for (let d = 0; d < h; d++) { const s = Math.max(0, Math.round((h - d) / h * 1.6)); for (let e = -s; e <= s; e++) X(x + e, ty - d, Math.abs(e) === s && s > 0 ? '#5a4a40' : d > h - 2 ? '#ffffff' : '#e8dcc8', 1); }
        }
      },
    },
  },
  f3cache: typeof WeakMap !== 'undefined' ? new WeakMap() : null,
  form3(id, src) {
    const F = FX113.F3[id];
    if (!F || !src || !src.width || typeof document === 'undefined' || !FX113.f3cache) return src;
    const hit = FX113.f3cache.get(src); if (hit) return hit;
    const W = src.width, H = src.height;
    const c = typeof PX !== 'undefined' && PX.canvas ? PX.canvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.getContext('2d');
    let im;
    try { im = src.getContext('2d').getImageData(0, 0, W, H); } catch (e) { return src; }
    const d = im.data, alpha = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3];
    // 身體的範圍、每一欄最上面的格子
    let bx0 = W, by0 = H, bx1 = -1, by1 = -1; const top = {};
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; if (top[x] == null) top[x] = y; }
    if (bx1 < 0) return src;
    const B = { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
    // 部件畫在一張自己的格子上
    const out = g.createImageData(W, H), o = out.data;
    const X = (x, y, col, a) => {
      x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = (y * W + x) * 4, cc = FX113.rgb(col);
      if (a <= 0) { o[i + 3] = 0; return; }
      const A0 = o[i + 3] / 255, k = A0 * (1 - a), A1 = a + k;
      o[i] = (cc[0] * a + o[i] * k) / A1; o[i + 1] = (cc[1] * a + o[i + 1] * k) / A1; o[i + 2] = (cc[2] * a + o[i + 2] * k) / A1; o[i + 3] = A1 * 255;
    };
    F.back(g, B, W, H, X, top);
    // 身體改色：照亮度套新的四段色，飽和又亮的格子（眼睛、寶石）換成亮色
    const P4 = F.pal.map(FX113.rgb), acc = FX113.rgb(F.acc);
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, a = d[i + 3]; if (!a) continue;
      const r = d[i], gg = d[i + 1], bb = d[i + 2], mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb), L = (0.299 * r + 0.587 * gg + 0.114 * bb) / 255, S = (mx - mn) / 255;
      let col;
      if (S > 0.45 && L > 0.5) col = acc;
      else if (F.crack && L > 0.3 && L < 0.62 && FX113.H(x * 31 + y, 60) < 0.025) col = FX113.rgb(F.crack);
      else { const t = Math.min(1, L * (F.bright || 1.1)); col = t < 0.35 ? lerp(P4[0], P4[1], t / 0.35) : t < 0.7 ? lerp(P4[1], P4[2], (t - 0.35) / 0.35) : lerp(P4[2], P4[3], (t - 0.7) / 0.3); }
      const aa = a / 255, A0 = o[i + 3] / 255, k = A0 * (1 - aa), A1 = aa + k;
      o[i] = (col[0] * aa + o[i] * k) / A1; o[i + 1] = (col[1] * aa + o[i + 1] * k) / A1; o[i + 2] = (col[2] * aa + o[i + 2] * k) / A1; o[i + 3] = A1 * 255;
    }
    // 外框一圈光
    if (F.edge) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (alpha(x, y) > 40) continue;
      if (alpha(x - 1, y) > 40 || alpha(x + 1, y) > 40 || alpha(x, y - 1) > 40 || alpha(x, y + 1) > 40) X(x, y, F.edge, 0.7);
    }
    // 這一欄由上往下第一段至少 min 格厚的身體，回傳它的最上面一格
    const thick = (x, min) => { let y = 0; while (y < H) { while (y < H && alpha(x, y) <= 160) y++; let n = 0; while (y + n < H && alpha(x, y + n) > 160) n++; if (n >= min) return y; y += n; } return null; };
    F.front(g, B, W, H, X, top, thick);
    g.putImageData(out, 0, 0);
    if (src.pad43 != null) c.pad43 = src.pad43;
    FX113.f3cache.set(src, c);
    return c;
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  // 鬥氣：畫在招式特效那一層（跟著畫面一起震）
  const f0 = Layers.below('Explore.drawFx', 'v113fx', E);
  Layers.add('Explore.drawFx', 'v113fx', function (g) {
    const out = f0 ? f0.apply(this, arguments) : undefined;
    if (E.headless || !g) return out;
    try {
      const r = E.run, b = r && r.battle;
      if (b && b.ph113 && b.ph113.n >= 2 && b.hp > 0) FX113.aura(g, b, PH113.now() / 1000);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v113fx', e); }
    return out;
  }, E);
  // 變身演出：鏡頭拉近（save／restore 成對）、血條顯示充值中的比例，畫完再疊演出的光、字
  const d0 = Layers.below('Explore.draw', 'v113fx', E);
  Layers.add('Explore.draw', 'v113fx', function (g) {
    const F = PH113.fx, r = E.run, b = r && r.battle;
    if (!F || !g || E.headless) return d0.apply(this, arguments);
    if (!b || F.b !== b) { PH113.release(); return d0.apply(this, arguments); }
    const e = PH113.el(F);
    if (e > F.dur + 0.5) { PH113.release(); return d0.apply(this, arguments); }
    try { FX113.hush(b); } catch (er) { Dbg.err(er); }   // v121：演出期間不留攻擊的動畫、對話氣泡
    let C = null, h0 = b.hp, out;
    try { C = FX113.cam(F, e); } catch (er) { Dbg.err(er); }
    g.save();
    try {
      b.hp = Math.max(1, Math.round(b.hpMax * FX113.cineHp(F, e)));
      if (C && C.z > 1.001) { g.translate(C.px, C.py); g.scale(C.z, C.z); g.translate(-C.fx, -C.fy); }
      out = d0.apply(this, arguments);
    } finally { g.restore(); b.hp = h0; }
    try { if (C) FX113.cineFx(g, F, e, C); } catch (er) { if (typeof console !== 'undefined') console.warn('v113 cine', er); }
    return out;
  }, E);
  Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
  // 第三階段的造型
  const es0 = Layers.below('Explore.enemySprite', 'v113fx', E);
  if (es0) Layers.add('Explore.enemySprite', 'v113fx', function (id) {
    const c = es0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (c && b && b.id === id && b.ph113 && b.ph113.n >= 3 && FX113.F3[id]) {
        // 演出爆氣之前還是舊造型
        const F = PH113.fx;
        if (F && F.b === b && F.n >= 3 && PH113.el(F) < FX113.BURST) return c;
        return FX113.form3(id, c);
      }
    } catch (e) { Dbg.err(e); }
    return c;
  }, E);
})();

;
// ===== [v140stage] 劇情演出的畫面：人物照演出表走進來、站好、轉向、走出去，切到門前、後院、田地 =====
// 用途：2026-12-18 使用者要求「當有劇情演出時，客棧的畫面要實際有那個演出」。這一段只管畫面，演什麼由 ui-06 的 v140play 決定。
//   ・Stage140.begin(場景)：接手客棧畫面。一開始畫面上的人＝現在待命的人（Game.idleWorkers），之後照動作增減。
//   ・Stage140.run(動作表, 做完)：一批動作同時開始（可以各自延後），全部做完才呼叫「做完」。動作寫法見下面 ACT 的註解。
//   ・場景：f1 大堂（含廚房）、f2 二樓、front 門前、rest 後院、farm 田地。後三個借用 v45view 的畫面（View45.force 強制切過去、View45.cast 換成演出的人）。
//   ・站位：SPOT 表（每個場景的門口、中間、左右兩排、灶台旁、櫃台前、樓梯……），也可以直接給 {x, y} 或 ['near', 人, dx, dy]。
//   ・點畫面（Stage140.hurry）動作加快五倍；畫面停住（分頁藏起來）超過 1.5 秒，這一批動作直接做完，劇情不會卡住。
//   ・Stage140.release()：演完，大家走回原本的位置，切回原本的畫面，回到平常的畫法。營業、出門、標題、結局畫面一律不演（Stage140.reset）。
//   ・包 Sim.draw（最外層：換成演出的人和場景，再畫說話的人頭上的小對話框、淡入淡出）、Sim.drawEntity（面向左邊時左右翻過來）。
//   ・v141：多三個場景 mk_gate 桃溪村口、market 桃溪夜市（白天是菜市場）、mk_dock 桃溪碼頭。背景用 Village141.bg（照時辰挑白天或夜裡），人物由這一段自己畫（drawMap）。
//   ・v144 曾經把住客的客房放大成整個畫面；v147（2026-12-18 使用者要求不用放大）改成少掌櫃走上樓、房裡畫在客房小窗（inn-04 的 Room64.talkOpen），這一段不再畫客房。
const Stage140 = (function () {
  const R = Math.round;
  const OUT = { front: 1, rest: 1, farm: 1 };
  const MAP = { mk_gate: 1, market: 1, mk_dock: 1 };   // v141：桃溪村內的三張圖
  const OPEN = (sc) => !!(OUT[sc] || MAP[sc]);   // 外面的場景：直線走、可以御劍
  const PHASES = { prep: 1, night: 1, evening: 1, intro: 1, ending: 1 };   // v198：年底結局、真結局也在客棧裡演
  const SPEED = { walk: 46, slow: 22, run: 80, fly: 46 };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const S = { on: false, settle: false, scene: 'f1', ents: [], batches: [], fade: null, speaker: null, fast: 1, lastTick: 0, emotes: [], flash: null, props: [], fx: [], quake: null, marks: {} };
  const X = {};   // 演出表用到的臨時人物（仙盟弟子之類）：id → 外觀
  const UM = { yin: '#2a1418', wei: '#e8eef8', heshi: false };   // 幾個人的傘色（false：不撐傘）
  const FOLK = { skin: '#e8c098', hair: '#2a2020', style: ['topknot'], cloth: '#8a7a64', clothS: '#6a5a48', accent: '#4a3a2a', pants: '#3a3028' };   // 沒有外觀的人

  // ---------- 站位 ----------
  // 大堂：一樓的桌子最低在 y 126 左右，y 132～172 是空的走道；櫃台（帳台）在 x 62～98、y 158～170；廚房在 x 250 以右，從 y 166 的缺口進出
  const ROOFY = [80, 80, 78, 76, 45, 38, 41];   // 屋脊的高度；v214：四級以上照 v182 重畫的門面對過（六級原本浮在三樓窗戶前面）
  const SPOT = {
    f1: {
      outside: { x: 30, y: 204 }, door: { x: 30, y: 174 }, inside: { x: 38, y: 160 },
      desk: () => ({ x: SCENE.deskPos.x, y: SCENE.deskPos.y }), deskF: { x: 79, y: 175 }, deskL: { x: 54, y: 166 }, deskR: { x: 106, y: 166 },
      mid: { x: 140, y: 150 }, midL: { x: 122, y: 150 }, midR: { x: 158, y: 150 }, front: { x: 140, y: 166 },
      L1: { x: 116, y: 146 }, L2: { x: 102, y: 140 }, L3: { x: 104, y: 156 }, L4: { x: 90, y: 146 },
      R1: { x: 164, y: 146 }, R2: { x: 178, y: 140 }, R3: { x: 176, y: 156 }, R4: { x: 190, y: 146 },
      counterEnd: { x: 228, y: 158 }, kdoor: { x: 250, y: 166 }, kitchen: { x: 266, y: 150 },
      stove: () => Stage140.stoveSide(0), stove1: () => Stage140.stoveSide(1), stove2: () => Stage140.stoveSide(2),
      stairs: { x: 22, y: 50 }, stairsFoot: () => ({ x: SCENE.stairsFoot.x, y: SCENE.stairsFoot.y }),
      window: { x: 112, y: 46 }, window2: { x: 176, y: 46 },
    },
    front: {
      edgeL: { x: -16, y: 158 }, edgeR: { x: 336, y: 158 }, door: { x: 160, y: 136 },
      mid: { x: 160, y: 150 }, midL: { x: 144, y: 152 }, midR: { x: 176, y: 152 }, near: { x: 160, y: 162 },
      L1: { x: 118, y: 150 }, L2: { x: 100, y: 144 }, L3: { x: 102, y: 160 }, L4: { x: 84, y: 152 },
      R1: { x: 202, y: 150 }, R2: { x: 220, y: 144 }, R3: { x: 218, y: 160 }, R4: { x: 236, y: 152 },
      roof: () => ({ x: 160, y: ROOFY[Math.max(1, Math.min(6, (G && G.innLevel) || 1))] }),
    },
    rest: {
      door: { x: 33, y: 54 }, out: { x: 33, y: 50 }, mid: { x: 160, y: 128 }, midL: { x: 142, y: 128 }, midR: { x: 178, y: 128 },
      L1: { x: 124, y: 126 }, L2: { x: 108, y: 134 }, R1: { x: 196, y: 126 }, R2: { x: 212, y: 134 },
      stump: { x: 284, y: 114 }, tree: { x: 270, y: 104 }, line: { x: 100, y: 96 }, well: { x: 160, y: 70 },
    },
    farm: {
      gate: { x: 16, y: 64 }, path: { x: 18, y: 120 }, mid: { x: 160, y: 158 }, midL: { x: 142, y: 158 }, midR: { x: 178, y: 158 },
      L1: { x: 124, y: 158 }, R1: { x: 196, y: 158 }, field: { x: 166, y: 150 }, well: { x: 300, y: 86 }, scare: { x: 244, y: 140 },
    },
    // v141：桃溪村內。地面從 y 140 左右開始（碼頭的木棧道從 y 140 開始）；左右兩邊走進走出
    mk_gate: {
      edgeL: { x: -16, y: 158 }, edgeR: { x: 336, y: 158 }, door: { x: 160, y: 134 }, arch: { x: 160, y: 140 },
      mid: { x: 160, y: 152 }, midL: { x: 144, y: 154 }, midR: { x: 176, y: 154 }, near: { x: 160, y: 164 }, front: { x: 160, y: 166 },
      L1: { x: 118, y: 152 }, L2: { x: 100, y: 146 }, L3: { x: 102, y: 162 }, L4: { x: 84, y: 156 },
      R1: { x: 202, y: 152 }, R2: { x: 220, y: 146 }, R3: { x: 218, y: 162 }, R4: { x: 236, y: 156 },
      tree: { x: 58, y: 156 }, bench: { x: 30, y: 162 }, shrine: { x: 84, y: 158 }, board: { x: 222, y: 148 }, tea: { x: 262, y: 158 },
    },
    market: {
      edgeL: { x: -16, y: 160 }, edgeR: { x: 336, y: 160 }, door: { x: 160, y: 142 },
      mid: { x: 160, y: 154 }, midL: { x: 144, y: 156 }, midR: { x: 176, y: 156 }, near: { x: 160, y: 166 }, front: { x: 160, y: 166 },
      L1: { x: 118, y: 154 }, L2: { x: 100, y: 148 }, L3: { x: 102, y: 164 }, L4: { x: 84, y: 158 },
      R1: { x: 202, y: 154 }, R2: { x: 220, y: 148 }, R3: { x: 218, y: 164 }, R4: { x: 236, y: 158 },
      stall: { x: 60, y: 146 }, stall2: { x: 168, y: 144 }, stall3: { x: 280, y: 146 },
    },
    mk_dock: {
      edgeL: { x: -16, y: 160 }, edgeR: { x: 336, y: 160 }, door: { x: 19, y: 144 },
      mid: { x: 160, y: 156 }, midL: { x: 144, y: 158 }, midR: { x: 176, y: 158 }, near: { x: 160, y: 168 }, front: { x: 160, y: 168 },
      L1: { x: 118, y: 156 }, L2: { x: 100, y: 150 }, L3: { x: 102, y: 166 }, L4: { x: 84, y: 158 },
      R1: { x: 202, y: 156 }, R2: { x: 220, y: 150 }, R3: { x: 218, y: 166 }, R4: { x: 236, y: 158 },
      boat: { x: 100, y: 145 }, boat2: { x: 262, y: 145 }, pier: { x: 214, y: 146 }, crates: { x: 64, y: 160 }, warehouse: { x: 19, y: 144 },
    },
    f2: {
      stairs: () => ({ x: SCENE.stairsTop2.x, y: SCENE.stairsTop2.y }), mid: () => ({ x: SCENE.F2 + 150, y: 118 }),
      L1: () => ({ x: SCENE.F2 + 132, y: 118 }), R1: () => ({ x: SCENE.F2 + 168, y: 118 }),
    },
  };

  // ---------- 小工具 ----------
  const live = () => !!(typeof G !== 'undefined' && G && typeof Game !== 'undefined' && (PHASES[Game.phase] || (Stage140.out && Game.phase === 'explore')) && !(typeof Explore !== 'undefined' && Explore.headless));
  const lookOf = (id) => {
    if (X[id]) return X[id];
    if (typeof LOOKS !== 'undefined' && LOOKS[id]) return LOOKS[id];
    if (typeof NPCS !== 'undefined' && NPCS[id] && NPCS[id].look) return NPCS[id].look;
    if (typeof id === 'string' && id.startsWith('o:')) return (X[id] = folkLook(id.slice(2)));
    return null;
  };
  // 沒有外觀的人（演出表寫 'o:名字'）：照名字挑一套平常人的樣子，老人白頭髮，女子盤髮，同一個名字每次都一樣
  const FOLK_CLOTH = [['#8a7a64', '#6a5a48'], ['#5a6a7a', '#44505c'], ['#7a5a4a', '#5c4236'], ['#6a7a5a', '#4e5c42'], ['#8a6a7a', '#6a4e5c'], ['#9a8a6a', '#7a6a4e']];
  const folkLook = (name) => {
    let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const old = /(老|婆婆|伯|翁|爺|嬸|大娘|阿婆)/.test(name), young = /(少年|孩|童|小)/.test(name);
    const fem = /(婆|娘|嬸|婦|姑|女|姐|妹|嫂)/.test(name), robe = /(道人|道士|和尚|僧)/.test(name);
    const [cloth, clothS] = robe ? ['#c8c0b0', '#a09888'] : FOLK_CLOTH[h % FOLK_CLOTH.length];
    const style = robe ? ['topknot', 'beard'] : fem ? (young ? ['ponytail'] : ['bun']) : old ? ['topknot', 'beard'] : (h & 8) ? ['short', 'headband'] : ['topknot'];
    return { skin: (h & 16) ? '#e8c098' : '#d8a880', hair: old || robe ? '#c8c4bc' : '#2a2020', style, cloth, clothS, accent: '#4a3a2a', pants: '#3a3028' };
  };
  const tables = () => {
    try {
      const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
      return State.level().tables.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats, dirty: false })).filter((t) => t.x < SCENE.F2 || S.scene === 'f2');
    } catch (e) { return []; }
  };
  // 大堂裡的走法：用營業的路線（繞開桌子、從 y 166 的缺口進出廚房、走樓梯上二樓）
  const route = (x0, y0, x1, y1) => {
    if (OPEN(S.scene)) return [{ x: x1, y: y1 }];
    try { const c = { tables: tables(), makePath: Sim.makePath }; const p = Sim.makePath.call(c, x0, y0, x1, y1); if (p && p.length) return p.map((q) => ({ x: q.x, y: q.y, tp: q.tp })); } catch (e) { Dbg.err(e); }
    return [{ x: x1, y: y1 }];
  };
  const find = (id) => S.ents.find((e) => e.id === id && !e.gone);
  // v161（作者 2026-12-20：「白墨出去參加考試後，下一幕有劇情時又回到櫃台前」）：
  //   待命名單（Game.idleWorkers）是劇情開演前排的，演到一半才出門（考試、出遠門、冒險隊）的人還留在名單上。
  //   不在客棧的夥伴不當成待命的人：開演、換回大堂、演完走回原位時都不把他擺上場，演完的人從店門走出去
  const away = (id) => {
    try { return !!(id && id !== 'player' && typeof G !== 'undefined' && G && G.companions && G.companions[id] && !State.available(id)); } catch (e) { Dbg.err(e, 'v161away'); return false; }
  };
  // v216（作者 2026-12-27：「角色走出門以後可能會走進來在走出去一次」）：
  //   夜裡來訪的人（待命名單裡的 'v:id'）開演時改用本名。以前收尾只比對 id，演完會以為他不在了，從門口再放一個一樣的人走回來，
  //   等夜晚畫面重排、名單裡沒有他，他又走出去一次。現在 'v:id' 和 id 算同一個人；今晚已經談完話的（spent）不再算待命的人
  const bid = (id) => String(id).replace(/^v:/, '');
  const spent = (h) => {
    try { return !!(h && h.visitor && (h.saga ? Visit107.talked('saga:' + h.saga) : Inn42.gone(bid(h.id)))); } catch (e) { Dbg.err(e, 'v216spent'); return false; }
  };
  const home = (id) => {
    if (away(id)) return null;
    const L = ((typeof Game !== 'undefined' && Game.idleWorkers) || []).filter((h) => h && !spent(h));
    return L.find((e) => e.id === id) || L.find((e) => e.id === 'v:' + id) || null;   // v147：來訪的人在待命名單裡是 'v:id'
  };
  const mk = (id, x, y, base) => {
    const e = Object.assign({ phase: Math.random() * 10 }, base || {}, { id, look: (base && base.look) || lookOf(id) || FOLK, x, y, path: [], speed: SPEED.walk, moving: false, face: 1, st140: true, alpha: 1, kind: 'walk' });
    e.um = id in UM ? UM[id] : (e.look && e.look.clothS) || '#c8442e';   // 門前下雨下雪時撐的傘：跟衣服同一個顏色
    if (e.look && (e.look.beast157 || e.look.noUm)) e.um = false;   // v157：駱駝不撐傘；v197：靠著門柱睡著的老更夫
    delete e.goal; delete e.party; delete e.carry; delete e.bubble;
    if (e.look && e.look.prop197) { e.litter = 0; e.um = false; }   // v197：放在地上的東西（一碗粥、棋盤……），演完跟碎片一樣直接拿掉，不會走出門
    return e;
  };
  // v214：待命的人本來就坐在桌邊（名單裡的 seat214）：開演、換回大堂時照樣坐著
  const resume214 = (e, h) => {
    const s = h && h.seat214 && dist(e, h) <= 1 ? h.seat214 : null;
    if (s) { e.pose = 'sit'; e.seat = s; e.poseT = 1; if (s.k === 'side') e.face = s.f; } else if (e.pose === 'sit' || e.pose === 'floor') { e.pose = null; e.seat = null; }
    return e;
  };
  const spot = (sp, who) => {
    if (sp == null) return null;
    if (Array.isArray(sp) && sp[0] === 'near') { const e = find(sp[1]); const b = e ? (e.path.length && e.target ? e.target : e) : spot('mid'); return { x: b.x + (sp[2] || 0), y: b.y + (sp[3] || 0) }; }
    if (Array.isArray(sp) && (sp[0] === 'seat' || sp[0] === 'seatR')) {   // 第幾個座位（seat 從左邊數、seatR 從右邊數）
      const L = [];
      try { for (const t of tables()) for (let k = 0; k < t.seats; k++) { const q = Sim.seatPos(t, k); if (q) L.push({ x: q.x, y: q.y }); } } catch (e) { Dbg.err(e); }
      L.sort((a, b) => a.x - b.x || a.y - b.y);
      const n = sp[1] || 0, q = sp[0] === 'seat' ? L[n] : L[L.length - 1 - n];
      if (q && L.length >= 2 * (n + 1)) return q;
      return spot((sp[0] === 'seat' ? 'L' : 'R') + (1 + (n % 4)));
    }
    if (typeof sp === 'object') return { x: sp.x, y: sp.y };
    if (sp === 'home') { const h = home(who); return h ? { x: h.x, y: h.y } : null; }
    const T = SPOT[S.scene] || SPOT.f1, own = T[sp] != null, v = own ? T[sp] : SPOT.f1[sp];
    if (v == null) return null;
    const q = typeof v === 'function' ? v() : { x: v.x, y: v.y };
    // v171（作者 2026-12-21：秦老和少掌櫃在門前一起跳了起來）：門前沒有的站位（灶台、窗邊、樓梯）借大堂的座標，會落在門前的屋頂那一帶，
    //   走過去就變成 v159 的一躍而上。門前場景不借這種站位，當作沒有這個站位（go 不走、put／in 改放在中間）
    if (!own && S.scene === 'front' && q && q.y < 110) return null;
    return q;
  };
  // v160（作者 2026-12-20：「秋水跟阿牛來時，劇情秋水會站在阿蓮上面，把阿蓮擋住」）：
  //   走進來、走過去、放到某個有名字的站位（'midR'、'R2'、'door'……）時，那裡已經有人站著（或正要走過去），就挪到旁邊最近的空位。
  //   直接給 {x, y}、['near', 人, dx, dy]、'home'、會自己找空位的站位（灶台旁、櫃台）照演出表寫的位置，不挪
  const AROUND = [[16, 0], [-16, 0], [0, 10], [16, 10], [-16, 10], [28, 0], [-28, 0], [16, -8], [-16, -8], [28, 10], [-28, 10], [42, 0], [-42, 0], [0, -10]];
  const taken = (x, y, who) => S.ents.some((e) => {
    if (e.gone || e.leaving || e.id === who || e.passer || e.diner || e.litter != null) return false;
    const q = e.path.length && e.target ? e.target : e;
    return Math.abs(q.x - x) < 12 && Math.abs(q.y - y) < 10;
  });
  const walkable = (x, y) => {
    const sc = S.scene, F2 = SCENE.F2;
    if (sc === 'f1' || sc === 'f2') {
      const up = sc === 'f2', lx = up ? x - F2 : x;
      const kit = !up && lx > 244;
      if (kit ? (lx < 252 || lx > 312 || y < 76 || y > 174) : (lx < 40 || lx > 232 || y < 54 || y > 176)) return false;
      try {
        if (typeof Path42 !== 'undefined' && !up && Path42.fixed1(G && G.decor).some((Rc) => Path42.inside(Rc, x, y))) return false;
        if (typeof Path42 !== 'undefined' && typeof Table35 !== 'undefined') return !tables().filter((t) => (t.x >= F2) === up).some((t) => { const Z = Path42.zone(t); return x > Z.l - 5 && x < Z.r + 5 && y > Z.t - 2 && y < Z.b + 18; });
      } catch (e) { Dbg.err(e, 'v160spot'); }
      return true;
    }
    const B = OPEN(sc) && sc !== 'rest' && sc !== 'farm' ? [20, 300, 142, 176] : sc === 'rest' ? [40, 300, 70, 170] : sc === 'farm' ? [40, 300, 150, 176] : null;
    return !B || !(x < B[0] || x > B[1] || y < B[2] || y > B[3]);
  };
  const clearSpot = (p, sp, who) => {
    if (!p || typeof sp !== 'string' || sp === 'home') return p;
    const T = SPOT[S.scene] || SPOT.f1, v = T[sp] != null ? T[sp] : SPOT.f1[sp];
    if (typeof v === 'function' || !taken(p.x, p.y, who)) return p;
    for (const [dx, dy] of AROUND) {
      const x = p.x + dx, y = p.y + dy;
      if (walkable(x, y) && !taken(x, y, who)) return { x, y };
    }
    return p;
  };
  // v216：他的位置上站著等下一段劇情的人（hold157，例如少掌櫃站在櫃檯裡）：先不走回去，不然兩個人疊在一起
  const heldAt = (e, h) => S.ents.some((q) => q !== e && !q.gone && q.hold157 && Math.abs(q.x - h.x) < 12 && Math.abs(q.y - h.y) < 10);
  // v216（作者 2026-12-27：「任務角色走進後會跟客棧內的角色重疊」）：(x, y) 附近有沒有別人站著或正要走過去；skip：不用避開的人
  const stage = (e) => !e.gone && !e.leaving && e.litter == null && !e.passer && !e.diner && !(e.look && e.look.prop197);
  const crowdAt = (x, y, w, h, skip) => S.ents.some((e) => { if (!stage(e) || skip.includes(e.id)) return false; const q = e.path.length && e.target ? e.target : e; return Math.abs(q.x - x) < w && Math.abs(q.y - y) < h; });
  const DESKY = (x, y) => S.scene === 'f1' && x > 52 && x < 112 && y > 150;   // 櫃檯會擋住人，不讓到那裡
  // 讓開的人去哪裡：原本坐著的換到最近的空椅子；站著的先試旁邊一步，太擠就找最近的空地（以前找不到就不讓，兩個人疊在一起）
  const aside = (e, p, who) => {
    const skip = [e.id, who], far = (x, y) => Math.abs(x - p.x) >= 14 || Math.abs(y - p.y) >= 12;
    //   隔著出菜櫃台、桌子的空地，走過去要繞一大圈（灶房的人讓一步卻走到大堂去）：先挑走幾步就到的
    const close = (x, y) => { let L = 0, a = e; for (const q of route(e.x, e.y, x, y)) { L += dist(a, q); a = q; } return L <= dist(e, { x, y }) * 1.5 + 16; };
    if (e.pose === 'sit' && e.seat) {
      const L = Seat214.list(S.scene, []).filter((s) => far(s.x, s.y) && !crowdAt(s.x, s.y, 10, 9, skip)).sort((a, b) => dist(e, a) - dist(e, b));
      if (L.length) return { x: L[0].x, y: L[0].y, seat: L[0] };
    }
    for (const [dx, dy] of [[32, 0], [-32, 0], [46, 0], [-46, 0], [32, 16], [-32, 16], [32, -16], [-32, -16], [0, 26], [0, -26], [62, 0], [-62, 0]]) {
      const x = p.x + dx, y = p.y + dy;
      if (walkable(x, y) && !DESKY(x, y) && !crowdAt(x, y, 15, 18, skip) && close(x, y)) return { x, y };
    }
    let best = null, bd = 1e9;
    for (let dy = -100; dy <= 100; dy += 4) for (let dx = -120; dx <= 120; dx += 4) {
      const x = p.x + dx, y = p.y + dy; let d = Math.hypot(dx, dy * 1.4);
      if (d >= bd || !far(x, y) || !walkable(x, y) || DESKY(x, y) || crowdAt(x, y, 14, 11, skip)) continue;
      if (!close(x, y)) d += 200;
      if (d >= bd) continue;
      best = { x, y }; bd = d;
    }
    return best;
  };
  // 少掌櫃今天沒有站崗的位置（農活、休息）：站在櫃檯後面；v147：櫃檯已經有人站（昨天別人顧櫃檯），改站到櫃檯右邊，不疊在一起
  //   v231：待命的位置在二樓的少掌櫃，演大堂的劇情時也走到這裡（ui-06 的 Play140.toHall）
  const stand = () => {
    const d = SCENE.deskPos, at = (q) => Math.abs(q.x - d.x) < 12 && Math.abs(q.y - d.y) < 10;
    const busy = S.ents.some((e) => e.id !== 'player' && !e.gone && (at(e) || (e.home && home(e.id) && at(home(e.id)))));   // v216：顧櫃檯的人剛才讓開、等一下會走回來的也算
    return busy ? unstack({ x: 112, y: 156 }, null, 'player') : { x: d.x, y: d.y };   // v216：櫃檯右邊也有人就再往旁邊
  };
  // v198：大堂裡沒有戲份的人（待命的夥計）站在演戲的人要站的地方時，自己讓開一步，不擋在前面。
  //   now：一開場就擺好位置的（put），直接換位置；其他的用走的。演過動作的人（e.acted）不讓
  const yieldTo = (who, p, now) => {
    if (S.scene !== 'f1' && S.scene !== 'f2') return;
    const w = /^p:/.test(who) ? 18 : 13;
    for (const e of S.ents) {
      if (!e.home || e.gone || e.leaving || e.acted || !e.id || e.id === who || e.id === 'player' || e.path.length) continue;
      if (Math.abs(e.x - p.x) >= w || Math.abs(e.y - p.y) >= 10) continue;
      const q = aside(e, p, who); if (!q) continue;
      if (now) { up214(e); e.x = q.x; e.y = q.y; if (q.seat) sitDown(e, q.seat, true); continue; }
      walkTo(e, q, {});
      if (!q.seat) continue;
      const b = { jobs: [], cb: null, bg: true }, j0 = e.path; S.batches.push(b);
      job(b, () => { if (e.gone || off(e) || e.path !== j0) return true; if (e.path.length) return false; sitDown(e, q.seat); return true; });
    }
  };
  // v216：待命的人都讓過了，那裡還是有人（剛說過話的人、少掌櫃、別的客人）：後來的人往旁邊挪到剛好不疊住
  //   椅子已經有人坐：換最近的空椅子。寫 ['near', 人, …] 的，本來就要靠近那個人，不避開他
  const unstack = (p, sp, who) => {
    if (!p || /^(p|b):/.test(who) || sp === 'home') return p;
    const skip = [who]; if (Array.isArray(sp) && sp[0] === 'near') skip.push(sp[1]);
    if (!crowdAt(p.x, p.y, 9, 8, skip)) return p;
    if (Array.isArray(sp) && (sp[0] === 'seat' || sp[0] === 'seatR')) {
      const L = Seat214.list(S.scene, []).filter((s) => !crowdAt(s.x, s.y, 10, 9, skip)).sort((a, b) => dist(p, a) - dist(p, b));
      if (L.length && dist(p, L[0]) < 90) return { x: L[0].x, y: L[0].y };
    }
    let best = null, bd = 1e9;
    for (let dy = -24; dy <= 24; dy += 2) for (let dx = -40; dx <= 40; dx += 2) {
      const x = p.x + dx, y = p.y + dy, d = Math.hypot(dx, dy * 1.6);
      if (d >= bd || !walkable(x, y) || crowdAt(x, y, 13, 10, skip)) continue;
      best = { x, y }; bd = d;
    }
    return best || p;
  };
  // 這個人要站到哪裡：先看站位表，再請擋在那裡的待命的人讓開，最後確定不跟別人疊在一起
  // v226（作者 2026-12-28「金鈴走進客棧後被洗碗台擋住」）：洗碗台（v163）蓋在灶房右下角，以前寫的站位有些就在它後面、裡面。
  //   人要停在那裡時挪到它左邊；站在台前洗碗的位置（DISH163.pos）、從台子前面的走道經過都不受影響。放在地上的東西（p:）照寫的位置
  const BACK = { x: 316, y: 178 };   // 灶房後門：洗碗台前面那條走道的最右邊（以前是 300, 150，被洗碗台蓋住）
  const offSink = (p, who) => {
    if (!p || S.scene !== 'f1' || /^p:/.test(who) || p.y < 143 || p.y > 175 || p.x <= (p.y < 163 ? 286 : 290) || p.x > 330) return p;
    const y = [0, 14, -14, 20, -20].map((d) => Math.min(176, p.y + d)).find((v) => !crowdAt(285, v, 13, 11, [who]));   // 旁邊有人就往下或往上站開
    return Object.assign({}, p, { x: 285, y: y ?? p.y });
  };
  const landing = (who, sp, now) => { const p = clearSpot(offSink(spot(sp, who), who), sp, who); if (!p) return p; yieldTo(who, p, now); return unstack(p, sp, who); };
  // 場景的入口：大堂是門外、門前看 from（L 左邊街上、R 右邊、door 從客棧裡走出來）、後院是後門、田地是籬笆門
  const entrance = (o) => {
    const sc = S.scene, f = o && o.from;
    if (f && typeof f === 'object') return f;
    if (sc === 'front' || MAP[sc]) return f === 'R' ? spot('edgeR') : f === 'door' ? spot('door') : spot('edgeL');   // 村裡的 door：村口是牌坊、碼頭是貨棧
    if (sc === 'rest') return spot('out');
    if (sc === 'farm') return spot('gate');
    if (sc === 'f2') return spot('stairs');
    if (f === 'stairs') return { x: 22, y: 50 };
    if (f === 'kitchen') return { x: BACK.x, y: BACK.y };
    return spot('outside');
  };
  const exitPath = (e, o) => {
    const sc = S.scene, to = o && o.to;
    if (sc === 'front' || MAP[sc]) { const p = to === 'R' ? spot('edgeR') : to === 'door' ? spot('door') : to === 'L' ? spot('edgeL') : (e.x >= 160 ? spot('edgeR') : spot('edgeL')); return { path: MAP[sc] && MAP[sc].deck && e.y < 140 && to !== 'door' ? [{ x: p.x < 160 ? -14 : 334, y: e.y }] : [{ x: p.x, y: e.y < 140 ? 150 : e.y }, p], fadeAt: to === 'door' ? 10 : 0 }; }   // v236：deck 是站在橋面上的場景，沿著橋面走出去，不會先走下橋
    if (sc === 'rest') return { path: [{ x: 33, y: 70 }, spot('out')], fadeAt: 8 };
    if (sc === 'farm') return { path: [{ x: 18, y: Math.max(70, e.y) }, spot('gate'), { x: 4, y: 58 }], fadeAt: 10 };
    if (sc === 'f2') { const p = spot('stairs'); return { path: [{ x: p.x + 14, y: p.y + 10 }, p], fadeAt: 10 }; }   // v213：在樓上的人走到樓梯口下樓
    if (to === 'stairs') return { path: [...route(e.x, e.y, SCENE.stairsFoot.x, SCENE.stairsFoot.y), { x: 22, y: 50 }], fadeAt: 14 };
    if (to === 'kitchen') return { path: [...route(e.x, e.y, 302, BACK.y), { x: BACK.x, y: BACK.y }], fadeAt: 10 };
    return { path: [...route(e.x, e.y, 30, 174), { x: 30, y: 206 }], fadeAt: 0 };
  };
  const dist = (e, p) => Math.hypot(p.x - e.x, p.y - e.y);
  const facePt = (e, p) => { if (Math.abs(p.x - e.x) > 2) e.face = p.x < e.x ? -1 : 1; };

  // ---------- 動作 ----------
  //  ['put', 誰, 站位]           直接放到那裡（不在畫面上的人就生出來）
  //  ['in', 誰, 站位, {from, slow, run}]  從入口走進來站好（大堂：門外；門前：from L／R／door；後院：後門；田地：籬笆門）
  //  ['go', 誰, 站位, {slow, run}]        走過去（不在畫面上就從入口走進來）
  //  ['out', 誰, {to, slow}]              走出去，走完才算做完（大堂：走出店門；to 'stairs' 上樓、'kitchen' 走進廚房後面；門前：to L／R／door）
  //  ['fly', 誰]                 御劍飛走（慢慢往上飄、淡掉）
  //  ['fade', 誰] ／ ['show', 誰, 站位]   原地淡掉／原地淡入（['fade', 誰, { quiet: true }] 不出聲）
  //  ['face', 誰, 'L'｜'R'｜另一個人]      轉向
  //  ['emote', 誰, '!'｜'?'｜'…'｜'♥'｜'怒'｜'♪'｜'zz'｜'汗'｜'淚', 秒]   頭上冒一個小符號（汗：額頭冒汗；淚：臉上掉眼淚）
  //  v142（2026-12-18 使用者要求：拿出東西、揮劍、沉默這些地方加上動作、特效、表情）：
  //  ['item', 誰, 東西, 秒]      拿出東西：手邊冒出那樣東西，停一會兒（東西見 Stage140.prop：paper 紙、talisman 符、book 書冊、coin 錢、flower 花、herb 靈芝藥草、
  //                              jar 罐子、wine 酒、cup 杯、bowl 碗（冒熱氣）、blade 刀劍、arrow 箭、hammer 錘、token 牌子、bundle 布包、lamp 燈、fruit 桃子、pole 船槳竹竿）
  //  ['give', 誰, 給誰, 東西]     遞東西：離得遠就先走過去，轉向對方，東西從手上遞過去，對方拿著一會兒
  //  ['slash', 誰, 次數]          揮劍：往前一踏，前面劃出一道劍光（拔劍、出劍）
  //  ['practice', 誰, 'sword'|'forge', 秒]   v149：練一整套劍（劈、刺、回身上撩、收劍）／掄錘打鐵，做完放下
  //  ['crowd', 人數]             v149：外面的場景一直有幾個路人走過去（市集、節慶），換場景或演完就停
  //  ['nod', 誰] ／ ['headshake', 誰]   點頭／搖頭
  //  ['bow', 誰] ／ ['droop', 誰, 秒]   行禮（上身往前一欠）／低頭一陣子
  //  ['kneel', 誰] ／ ['lie', 誰] ／ ['stand', 誰]   跪下、蹲下／倒下／站起來（一走動就自動站起來）
  //  v214：['sit', 誰, 哪裡]      坐到椅子上。不寫哪裡＝身邊最近的空椅子（桌邊的凳子、後院的石凳、放在地上的 p:stool……），附近沒有就自己帶一張小凳子；
  //                              'edge' 坐在邊上、腳懸空（屋脊、船邊）；'low' 坐在矮的東西上（門檻、田埂、木箱）；'own' 一定用自己帶的小凳子；也可以給站位（走過去坐旁邊的椅子）
  //  ['floor', 誰]               席地而坐（盤腿坐在地上）
  //  ['sitLow', 誰] ／ ['sitEdge', 誰] ／ ['sitOwn', 誰]   上面三種坐法的短寫；進場的站位也可以直接寫 pose: 'sit'（或 sitLow、sitEdge、sitOwn、floor），畫面亮起來就已經坐好
  //  走到 ['seat', n]／['seatR', n] 的人會自己坐下（不要坐就在最後放 { stand: true }）；坐著可以點頭、說話、拿東西、做能坐著做的招牌動作（Seat214.SITS），練劍、打鐵就會站起來
  //  ['jump', 誰]                 跳一下（嚇一跳、跳起來）
  //  ['tremble', 誰, 秒]          發抖
  //  ['glow', 誰, 顏色, 秒]       身上發光、光點往上飄（畫符、施法、心核亮起）
  //  ['quake', 秒, 強度]          畫面震動（巨響、撞門、地底震動）
  //  ['flash', 顏色, 秒]          畫面閃一下（金光、白光、雷）
  //  v236（出遊和七夕）：['leap', 誰, 站位, 多高, 幾秒]   沿著一道弧線跳過去、跳上台；['scoot', 誰, 往右幾格, 幾秒]   坐著的人往旁邊挪，不用站起來；
  //                              ['spin', 誰, 站位, 多高, 幾秒]   翻一個跟斗過去（空中那一圈由場景自己畫，見 art-10 的 v236outbg）
  //  ['wait', 秒]                停一下
  //  ['still', 誰]               等這個人走到定位（v231）
  //  ['silent', 誰]              這個人走路、上樓都沒有聲音（v231：劍無歸上門）
  //  ['scene', 場景, {人: 站位, …}]       畫面淡出、換場景、只留下列出來的人（回到 f1 時待命的人回到原位）、淡入
  //                              v236：站位裡可以寫 { x, y, face: 'L'｜'R', pose, back: true }，畫面亮起來就已經是那個樣子；第五個參數是一亮起來就要有的記號（Stage140.mark）
  //  ['seq', 動作, 動作, …]      一個做完才做下一個
  //  ['call', 函式]              做到這裡才呼叫函式，照它回傳的動作表做
  //  誰可以是陣列（一群人），站位也可以是一樣長的陣列；一群人會一個接一個出發（{gap: 秒}，預設 0.35）
  //  每個動作最後可以放 {d: 秒} 延後開始
  const ACT = {};
  const optOf = (a) => { const o = a[a.length - 1]; return o && typeof o === 'object' && !Array.isArray(o) && o.x == null && (a.length > 2 || a[0] === 'wait' || a[0] === 'out' || a[0] === 'fly' || a[0] === 'fade') ? o : null; };
  const job = (b, fn) => { const j = { done: false, t: 0, b }; j.step = fn; b.jobs.push(j); return j; };
  // v153：這個人已經不在畫面上（換場景時被清掉）：走路的動作當作做完，不讓對話一直等
  const off = (e) => !S.ents.includes(e);
  // v161：演完才走的人（e.rel）記下出口，快走到時淡掉、走完就消失（Stage140.tick），不用等這一場整個收尾
  const leaveBy = (e, o) => {
    const ex = exitPath(e, o); e.path = ex.path; e.leaving = true; e.rel = true;
    e.fadeAt = ex.fadeAt || 0; e.exitEnd = ex.path[ex.path.length - 1] || null;
    return ex;
  };
  const walkTo = (e, p, o) => {
    if (e.leaving) { e.leaving = false; e.rel = false; e.fadeAt = 0; e.exitEnd = null; if (e.alpha < 1) e.alpha = 1; }   // v161：正要離場的人又被叫去別處（下一段又輪到他），就不再走掉
    // v231：大堂的劇情叫二樓的人下來，直接從一樓看得到的樓梯頂走下來，不讓玩家等他走完樓上那一段看不見的路。前面有人正在下樓就錯開一點
    if (S.scene === 'f1' && !S.settle && e.x >= SCENE.F2 && p.x < SCENE.F2) { e.x = S.ents.some((q) => q !== e && !q.gone && Math.abs(q.x - 22) < 5 && Math.abs(q.y - 50) < 14) ? 28 : 22; e.y = 50; }
    e.path = route(e.x, e.y, p.x, p.y); e.speed = o && o.sp ? o.sp : o && o.slow ? SPEED.slow : o && o.run ? SPEED.run : SPEED.walk; e.act = null; e.target = p;   // v242：sp 是自己定的快慢（抬轎子的隊伍）
    // v159（作者 2026-12-20：胡九娘從屋頂跳下來要有輕盈感、配音效）：門前的屋頂和地面之間改成一躍而下／一躍而上，不再斜斜滑過去
    if (S.scene === 'front' && (e.y < 110) !== (p.y < 110)) e.path = [{ x: p.x, y: p.y, hop: true }];
  };
  // v159：照拋物線跳過去（walkTo 放的 hop 點）。橫向等速，往上掠一點再落下；起跳、落地各一聲（audio-03 的 v159hop）
  const hopSnd = (n) => { try { if (!(typeof Skip143 !== 'undefined' && Skip143.on)) Sfx.play(n); } catch (err) { Dbg.err(err, 'v159hop'); } };
  const hopStep = (e, tg, dt) => {
    if (!e.hop) {
      e.hop = { x0: e.x, y0: e.y, t: 0, d: 0.5 + Math.min(0.3, Math.hypot(tg.x - e.x, tg.y - e.y) / 400) };
      if (Math.abs(tg.x - e.x) > 0.5) e.face = tg.x < e.x ? -1 : 1;
      e.pose = null; hopSnd('hop_light');
    }
    const h = e.hop; h.t += dt;
    const k = Math.min(1, h.t / h.d), ease = k < 0.5 ? k * 1.1 : 0.55 + (k - 0.5) * 0.9;   // 起跳快一點、落下前稍微停在空中
    e.x = h.x0 + (tg.x - h.x0) * ease; e.y = h.y0 + (tg.y - h.y0) * ease;
    e.dy = -R(Math.sin(Math.PI * k) * (12 + Math.abs(tg.y - h.y0) * 0.14));
    if (k >= 1) { e.x = tg.x; e.y = tg.y; e.dy = 0; e.hop = null; e.path.shift(); hopSnd('land_soft'); }
  };
  // v214：坐下。seatOf 找椅子，sitDown 坐上去（now＝剛擺上場的人，一開始就坐好）
  const SITAT = { edge: { gy: 3, h: 4, k: 'edge', hang: true }, low: { gy: 0, h: 3, k: 'low' }, own: { gy: 1, h: 4, k: 'side', own: true, free: 1 } };
  const chair = (sp, o) => Array.isArray(sp) && (sp[0] === 'seat' || sp[0] === 'seatR') && !(o && o.stand);
  const up214 = (e) => { if (e.pose === 'sit' || e.pose === 'floor') { e.pose = null; e.seat = null; } e.rise214 = null; };
  const seatOf = (e, at) => {
    const f = e.face === -1 ? -1 : 1;
    if (SITAT[at]) return Object.assign({ x: R(e.x), y: R(e.y), f }, SITAT[at]);
    const p = (at && spot(at, e.id)) || e, s = Seat214.near(S.scene, S.ents, e, p.x, p.y, at ? 14 : 24);
    return s ? Object.assign({ f }, s, s.f ? null : { f }) : Object.assign({ x: R(p.x), y: R(p.y), f }, SITAT.own);
  };
  const sitDown = (e, s, now) => {
    if (e.act && !Seat214.SITS[e.act]) e.act = null;
    e.path = []; e.moving = false; e.x = s.x; e.y = s.y; e.pose = 'sit'; e.seat = s; e.poseT = now ? 1 : 0; e.rise214 = null;
    if (!now && s.k === 'side' && !s.free) e.face = s.f;
    e.bend = 0; e.bendT = 0; if (!now) sfx('kneel_down', 0.55);
  };
  const fresh = (e) => now() - (e.born || 0) < 0.6 || !!(S.fade && S.fade.k > 0.5);
  ACT.sit = (b, who, at) => {
    const e = find(who); if (!e) return;
    if (typeof at === 'object' && at && !Array.isArray(at) && at.x == null) at = null;   // 只放了 { d: 秒 }、{ gap: 秒 }
    if (e.pose === 'sit' && !at && !e.path.length) return;
    let s = null, t = 0;
    if (!e.path.length && fresh(e)) return sitDown(e, seatOf(e, at), true);
    job(b, (j, dt) => {
      if (e.gone || off(e)) return true;
      if (e.path.length) return false;   // 還在走，走到了再坐
      if (!s) { s = seatOf(e, at); if (dist(e, s) > 16) { walkTo(e, { x: s.x, y: s.y }, {}); return false; } if (dist(e, s) > 1.5) { e.path = [{ x: s.x, y: s.y }]; e.speed = SPEED.walk; e.target = s; return false; } }
      if (!t) { sitDown(e, s); t = 0.001; return false; }
      return (t += dt) >= Seat214.DUR;
    });
  };
  for (const [n, at] of [['sitLow', 'low'], ['sitEdge', 'edge'], ['sitOwn', 'own']]) ACT[n] = (b, who) => ACT.sit(b, who, at);   // 站位表的姿勢欄用這三個名字
  ACT.floor = (b, who) => {
    const e = find(who); if (!e) return;
    const f = fresh(e) && !e.path.length; let t = 0;
    const go = () => { if (e.act && !Seat214.SITS[e.act]) e.act = null; e.moving = false; e.pose = 'floor'; e.poseT = f ? 1 : 0; e.rise214 = null; e.bend = 0; e.bendT = 0; if (!f) sfx('kneel_down', 0.6); };
    if (f) return go();
    job(b, (j, dt) => { if (e.gone || off(e)) return true; if (e.path.length) return false; if (!t) { go(); t = 0.001; return false; } return (t += dt) >= Seat214.DUR + 0.02; });
  };
  ACT.put = (b, who, sp, o) => { const p = landing(who, sp, true) || spot('mid'); let e = find(who); if (!e) { e = mk(who, p.x, p.y); S.ents.push(e); } e.x = p.x; e.y = p.y; e.path = []; e.act = null; e.alpha = 1; up214(e); e.born = now(); if (chair(sp, o)) sitDown(e, seatOf(e), true); };
  ACT.show = (b, who, sp) => { ACT.put(b, who, sp); const e = find(who); e.alpha = 0; sfx(Act180.show(who)); job(b, (j, dt) => { e.alpha = Math.min(1, e.alpha + dt * 1.6); return e.alpha >= 1; }); };
  ACT.go = (b, who, sp, o) => {
    let e = find(who);
    if (!e) return ACT.in(b, who, sp, o);
    e.stoveMe = true; let p; try { p = o && o.pass ? spot(sp, who) : landing(who, sp); } finally { e.stoveMe = false; } if (!p) return;   // v216：pass 只是經過（揹著人繞圈），照寫好的路線走，不避開旁邊的人
    walkTo(e, p, o);
    const j0 = e.path; job(b, () => { if (e.gone || !e.path.length || off(e)) { if (o && o.face) e.face = o.face === 'L' ? -1 : 1; if (chair(sp, o) && e.path === j0 && !e.gone && !off(e)) sitDown(e, seatOf(e)); return true; } return false; });
  };
  ACT.in = (b, who, sp, o) => {
    let e = find(who);
    if (e) return ACT.go(b, who, sp, o);
    const p = landing(who, sp) || spot('mid');   // v160：先找好空位，再把人放進畫面（不然會把自己當成擋路的人）
    const s = entrance(o); e = mk(who, s.x, s.y); S.ents.push(e);
    if (S.scene === 'f1' || (o && /door|stairs/.test(o.from || ''))) sfx(o && o.from === 'stairs' ? 'in_stairs' : o && o.from === 'kitchen' ? '' : S.scene === 'f1' ? 'inn_door' : 'in_out');   // v209
    const fromDoor = (S.scene === 'front' || MAP[S.scene]) && o && o.from === 'door', fromBack = S.scene === 'rest' || S.scene === 'farm' || S.scene === 'f2' || (o && (o.from === 'stairs' || o.from === 'kitchen'));
    if (fromDoor || fromBack) e.alpha = 0;
    if (S.scene === 'f1' && !(o && (o.from === 'stairs' || o.from === 'kitchen'))) e.path = [{ x: 30, y: 174 }, ...route(30, 174, p.x, p.y)];
    else if ((S.scene === 'front' || MAP[S.scene]) && !fromDoor) e.path = [{ x: s.x < 0 ? Math.min(40, p.x) : Math.max(280, p.x), y: p.y }, { x: p.x, y: p.y }];   // v216：站在很旁邊的人不走過頭再折回來
    else if (S.scene === 'farm') e.path = [{ x: 18, y: 76 }, { x: 18, y: p.y }, { x: p.x, y: p.y }];
    else if (S.scene === 'rest') e.path = [{ x: 33, y: 70 }, { x: p.x, y: p.y }];
    else e.path = route(s.x, s.y, p.x, p.y);
    e.speed = o && o.slow ? SPEED.slow : o && o.run ? SPEED.run : SPEED.walk; e.target = p;
    job(b, (j, dt) => {
      if (e.alpha < 1) e.alpha = Math.min(1, e.alpha + dt * 2.4);
      if (e.gone || !e.path.length || off(e)) { if (!e.gone) e.alpha = 1; if (o && o.face) e.face = o.face === 'L' ? -1 : 1; if (chair(sp, o) && !e.gone && !off(e)) sitDown(e, seatOf(e)); return true; }
      return false;
    });
  };
  ACT.out = (b, who, o) => {
    const e = find(who); if (!e) return;
    const ex = exitPath(e, o); e.path = ex.path; e.speed = o && o.slow ? SPEED.slow : o && o.run ? SPEED.run : SPEED.walk; e.act = null; e.leaving = true;
    if (o && o.to === 'stairs') { S.upstairs = S.upstairs || {}; S.upstairs[who] = true; }   // 上樓的人演完從樓梯下來
    const end = ex.path[ex.path.length - 1];
    job(b, () => {
      if (ex.fadeAt && e.path.length <= 1) { const d = dist(e, end); if (d < ex.fadeAt) e.alpha = Math.max(0, Math.min(e.alpha, d / ex.fadeAt)); }
      if (e.gone || !e.path.length || off(e)) { if (!e.gone && !off(e) && !e.silent && (S.scene === 'f1' || (o && o.to === 'door'))) sfx(o && o.to === 'stairs' ? 'in_stairs' : o && o.to === 'kitchen' ? '' : 'in_out'); e.gone = true; return true; }
      return false;
    });
  };
  ACT.fly = (b, who, o) => {
    const e = find(who); if (!e) return;
    if (!OPEN(S.scene) && !(e.look && e.look.beast157)) return ACT.out(b, who, {});   // 屋子裡不御劍：走出店門（v198：送信的白鶴照樣飛走）
    up214(e); e.act = null; e.path = []; e.fly = 0; e.um = false; sfx(e.look && e.look.beast157 ? 'crane' : 'fly_up');
    job(b, (j, dt) => { if (e.gone) return true; e.fly += dt; e.y -= dt * SPEED.fly * Math.min(1, e.fly * 1.5); e.x += dt * 10 * (e.face || 1); if (e.fly > 0.8) e.alpha = Math.max(0, e.alpha - dt * 1.2); if (e.alpha <= 0 || e.y < -30) { e.gone = true; return true; } return false; });
  };
  ACT.fade = (b, who, o) => { const e = find(who); if (!e) return; e.act = null; if (!(o && o.quiet)) sfx(Act180.show(who, true)); job(b, (j, dt) => { if (e.gone) return true; e.alpha = Math.max(0, e.alpha - dt * 1.4); if (e.alpha <= 0) { e.gone = true; return true; } return false; }); };
  ACT.hide = (b, who) => { const e = find(who); if (e) e.gone = true; };
  ACT.face = (b, who, d) => { const e = find(who); if (!e) return; if (d === 'L') e.face = -1; else if (d === 'R') e.face = 1; else { const t = find(d); if (t) facePt(e, t); } };
  ACT.emote = (b, who, k, sec) => { const e = find(who); if (!e) return; S.emotes = S.emotes.filter((m) => m.e !== e); S.emotes.push({ e, k: k || '!', t: 0, dur: sec || 1.4 }); if (Act180.FEEL[k]) sfx(Act180.FEEL[k]); };
  ACT.wait = (b, sec) => { const T = typeof sec === 'number' ? sec : 0.6; job(b, (j, dt) => (j.t += dt) >= T); };
  // v233：轉過身，背對著畫面往上看（畫法用 inn-04 的 Draw64.backOf）；on 是 false 就轉回來。一走動就自己轉回來
  ACT.back = (b, who, on) => { const e = find(who); if (e) e.back233 = on !== false; };
  ACT.still = (b, who) => job(b, () => { const e = find(who); return !e || !e.path.length; });
  ACT.silent = (b, who) => { const e = find(who); if (e) e.silent = true; };
  // ---------- v142：小動作和特效 ----------
  const sfx = (n, v) => { try { if (n && S.fast <= 1) Act180.say(n, v); } catch (e) { Dbg.err(e); } };
  // v209：走路的聲音很輕，一次只放一個人的；跑步、下雪、騎馬各不一樣。一直做的動作照節拍出聲（audio-03 的 Act180.LOOP）
  // v233（作者 2026-12-28「類似這種感人的只剩下一個人在客棧的，要把其他站在客棧的隱藏，結束在漸變出現」）：
  //   S.hush = { cast: 這一場留著的人, back: 要不要讓大家回來 }，由演出表的 alone 設定（ui-06 的 Play140.make）。
  //   藏的時候人還站在原位，只是看不見，所以回來時不用從門口走進來。放上場的東西（p:）和臨時的人（o:）不藏
  const hushStep = (dt) => {
    const Q = S.hush;
    for (const e of S.ents) {
      if (!e.id || e.gone || /^[po]:/.test(e.id)) continue;
      if (!Q.back && !Q.cast.has(e.id)) { e.hush233 = true; e.alpha = Math.max(0, (e.alpha ?? 1) - dt / 0.5); }
      else if (e.hush233) { e.alpha = Math.min(1, (e.alpha ?? 0) + dt / 1.1); if (e.alpha >= 1) e.hush233 = false; }
    }
    if (Q.back && !S.ents.some((e) => e.hush233 && !e.gone)) S.hush = null;
  };
  const BY233 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];   // 4×4 的網點
  const soundStep = (dt) => {
    let w = null;
    for (const e of S.ents) {
      if (e.gone) { e.lp = null; continue; }
      if (e.moving && !e.silent && !e.passer && !e.fly && !e.hop && e.alpha > 0.3 && !/^p:/.test(String(e.id)) && (!w || (e.speed || 0) > (w.speed || 0))) w = e;
      const L = e.lp && e.act === e.lp.k ? Act180.LOOP[e.act] : null; if (!L) { e.lp = null; continue; }
      const P = Life32.ACTS[e.act].P, p = ((Life32.now() + e.phase) % P + P) % P / P, b = e.lp;
      if (p < b.p) b.n++;
      if (b.n < 2 || b.n % L[2] === 0) for (const h of L[1]) if ((b.p < h && p >= h) || (p < b.p && h <= p)) sfx(L[0], (L[3] ?? 1) * (b.n < 2 ? 1 : 0.7));
      b.p = p;
    }
    S.stepT = (S.stepT || 0) - dt;
    if (w && S.stepT <= 0) {
      const run = w.speed >= SPEED.run, horse = w.id === 'b:horse';
      sfx(horse ? 'st_hooves' : /snow/.test(S.scene) || (OPEN(S.scene) && Amb180.wx() === 'snow') ? 'st_snowstep' : run ? 'st_run' : 'st_steps', horse ? 0.6 : w.speed <= SPEED.slow ? 0.6 : 0.9); S.stepT = horse ? 1.7 : run ? 0.75 : 1.05;
    }
  };
  ACT.item = (b, who, kind, sec) => {
    const e = find(who); if (!e) return;
    e.act = null; S.props = S.props.filter((m) => m.e !== e && m.to !== e);
    const m = { e, k: kind || 'bundle', t: 0, dur: typeof sec === 'number' ? sec : 2.6 }; S.props.push(m);
    sfx(Act180.prop(m.k));   // v180：照拿出來的東西出聲
    job(b, () => e.gone || m.t >= 0.5 || !S.props.includes(m));   // v184：手上的東西又被換成別的，這一個就算做完，不讓對話一直等
  };
  ACT.give = (b, who, to, kind) => {
    const e = find(who), r = find(to);
    if (!e) return;
    if (!r || r === e) return ACT.item(b, who, kind);
    e.act = null; r.act = null;
    if (!e.path.length && dist(e, r) > 34) { const sd = e.x <= r.x ? -1 : 1; walkTo(e, unstack({ x: R(r.x + sd * 16), y: R(r.y) }, ['near', to], who), {}); }   // 已經在走過去的就不改路線
    let m = null;
    job(b, () => {
      if (e.gone || r.gone) return true;
      if (e.path.length) return false;
      if (!m) {
        facePt(e, r); facePt(r, e);
        S.props = S.props.filter((x) => x.e !== e && x.e !== r && x.to !== r);
        m = { e, to: r, k: kind || 'bundle', t: 0, dur: 2.8, fly: 0.5 }; S.props.push(m);
        sfx(Act180.prop(m.k));
      }
      return m.t >= m.fly + 0.15 || !S.props.includes(m);
    });
  };
  ACT.slash = (b, who, n, snd) => {   // v209：snd＝借這個動作做別的事時換聲音（鋸木頭、打桂花、擦東西）
    const e = find(who); if (!e) return;
    e.act = null; e.pose = null;
    const N = Math.max(1, Math.min(4, n || 1)), T = 0.42;
    let k = 0, t = 0;
    job(b, (j, dt) => {
      if (e.gone) return true;
      t += dt;
      while (k < N && t >= k * T) { S.fx.push({ k: 'slash', x: e.x + 2 * (e.face || 1), y: e.y - 10, f: e.face || 1, t: 0, dur: 0.36, v: k % 2 }); sfx(typeof snd === 'string' ? snd : 'swing_sword'); k++; }
      const u = t - (k - 1) * T;
      e.dx = u < 0.06 ? R((e.face || 1) * 2 * u / 0.06) : u < 0.2 ? 2 * (e.face || 1) : u < 0.3 ? (e.face || 1) : 0;
      if (k >= N && t >= N * T) { e.dx = 0; return true; }
      return false;
    });
  };
  // v184：['toss', 誰, 幾個, { x, y }]：抓起盤子一個接一個丟出去，砸在 (x, y) 附近，碎片留在地上；['sweep'] 把碎片撿乾淨
  //   碎片是一個沒有名字的人物（look.litter），跟人一起照前後順序畫，演完就不見
  ACT.toss = (b, who, n, at) => {
    const e = find(who); if (!e || !at) return;
    const N = Math.max(1, Math.min(6, n || 3)), T = 0.38, fly = 0.42;
    e.act = null; e.pose = null; facePt(e, at);
    let t = 0, k = 0, hit = 0;
    const to = (i) => ({ x: at.x + ((i * 17) % 23) - 11, y: at.y + ((i * 7) % 9) - 4 });
    job(b, (j, dt) => {
      if (e.gone) return true;
      t += dt;
      while (k < N && t >= k * T) { const p = to(k); S.fx.push({ k: 'dish', x: e.x + 6 * (e.face || 1), y: e.y - 13, x1: p.x, y1: p.y - 9, t: 0, dur: fly }); sfx('swing_dart'); k++; }
      while (hit < k && t >= hit * T + fly) { const p = to(hit), m = mk(null, p.x, p.y, { look: { litter: true } }); m.litter = hit; m.t0 = 0; S.ents.push(m); sfx('clatter'); hit++; }
      const u = t - (k - 1) * T;
      e.dx = k <= N && u < 0.14 ? 2 * (e.face || 1) : 0;
      if (hit >= N) { e.dx = 0; return true; }
      return false;
    });
  };
  ACT.sweep = () => { S.ents = S.ents.filter((m) => m.litter == null); };
  // v149（2026-12-19 使用者要求：蘇嵐在屋頂練劍、姜鐵兒打鐵要演出來）
  //   ['practice', 誰, 'sword'|'forge'|'chop'|'wok', 秒]：照晚上的招牌動作（art-01 的 Life32.ACTS）從起手式開始做幾秒，做完放下
  //   練劍：劈下去、回身上撩各劃一道劍光，帶揮劍聲；打鐵：錘子每敲在鐵砧上一下「噹」一聲（火星是動作本身畫的）
  //   預設：練劍一整套（3.2 秒）、打鐵敲三下
  // v156：chop 劈柴（動作畫在 art-08 的 v156away）、wok 炒菜（借掌勺的甩鍋動作；v180：每甩一次鍋響一聲）
  const PRACTICE = { sword: { hits: [[0.13, 0], [0.5, 1]], snd: 'swing_sword' }, forge: { hits: [[0.57, 0]], snd: 'anvil_hit', n: 3 },
    chop: { hits: [[0.56, 0]], snd: 'chop', n: 4 }, wok: { hits: [[0.64, 0]], snd: 'wok_toss', n: 3 },
    bell: { hits: [], snd: '' }, punch: { hits: [[0.08, 0], [0.38, 1]], snd: 'swing_fist' } };   // v200：敲鈴、出拳的聲音走位表自己放
  ACT.practice = (b, who, kind, sec) => {
    const e = find(who), A = Life32.ACTS[kind], C = PRACTICE[kind];
    if (!e) return;
    if (!A || !C) return ACT.slash(b, who, 3);
    e.path = []; e.pose = null; e.dx = 0; e.dy = 0; e.bend = 0; e.bendT = 0;
    const P = A.P, T = typeof sec === 'number' ? sec : P * (C.n || 1) - 0.05, ph = (x) => ((x % P) + P) % P / P;
    let t = 0, k0 = 0, ready = false;
    const go = () => { ready = true; e.act = kind; e.phase = -Life32.now(); k0 = 0; };   // 從起手式開始
    // 練劍兩邊都會揮到：旁邊站得太近的人，先往另一邊走開幾步
    //   v216：只看最近的那個人的話，會走到另一個人身上；改成找最近的、兩邊都空的地方
    let to = null;
    if (kind === 'sword') {
      const near = (x) => S.ents.reduce((m, q) => (q !== e && stage(q) && Math.abs(q.y - e.y) < 10 ? Math.min(m, Math.abs(q.x - x)) : m), 99);
      if (near(e.x) < 26) {
        let gap = near(e.x);
        for (let d = 2; d <= 60 && gap < 26; d += 2) for (const s of [1, -1]) { const x = R(e.x + s * d), n = near(x); if (n > gap && walkable(x, R(e.y))) { gap = n; to = { x, y: R(e.y) }; if (gap >= 26) break; } }
      }
    }
    if (to) walkTo(e, to, {}); else go();
    job(b, (j, dt) => {
      if (e.gone) return true;
      if (!ready) { if (e.path.length) return false; go(); }
      if (e.act !== kind) return true;   // 被別的動作叫走了
      t += dt;
      const k = ph(Life32.now() + e.phase);
      for (const [h, v] of C.hits) {
        if (!(k0 < h && k >= h) && !(k0 > k && (h > k0 || h <= k))) continue;
        if (kind === 'sword') { const fl = (A.keys.find((x) => x[0] >= h) || A.keys[0])[1].flip, f = (e.face || 1) * (fl ? -1 : 1); S.fx.push({ k: 'slash', x: e.x + 4 * f, y: e.y - 11, f, t: 0, dur: 0.4, v }); }
        sfx(C.snd);
      }
      k0 = k;
      if (t >= T) { e.act = null; return true; }
      return false;
    });
  };
  // v149（2026-12-19 使用者要求：元宵節的市集要有很多人來來往往）
  //   ['crowd', 人數]：這個場景一直有幾個路人從左右兩邊走過去（不擋劇情，換場景或演完就停）；['crowd', 0] 停掉
  //   只在外面的場景（門前、桃溪村內）有用；一開始先放幾個走到一半的人，畫面一打開就熱鬧
  const CROWD = ['挑擔的大叔', '提燈籠的小孩', '賣糖葫蘆的老伯', '買菜的大嬸', '趕集的書生', '逛街的姑娘', '牽著孩子的婦人', '背竹簍的少年', '拄拐杖的阿公', '挑花燈的小販'];
  const CROWD_Y = [150, 168, 160, 174, 156];
  const passer = (C, x) => {
    const cy = (SPOT[S.scene] && SPOT[S.scene].crowdY) || CROWD_Y;   // v196：前面有攤子、桌子的場景，路人只走靠近畫面的那幾排
    const k = C.k++, right = Math.random() < 0.5, y = cy[k % cy.length] + R(Math.random() * 3);
    const e = mk('o:' + CROWD[(k * 7 + C.seed) % CROWD.length] + '·' + k, x != null ? x : (right ? 334 : -14), y);
    e.passer = true; e.leaving = true; e.speed = SPEED.slow + 4 + R(Math.random() * 10);
    e.path = [{ x: right ? -16 : 336, y }]; e.face = right ? -1 : 1;
    S.ents.push(e);
  };
  ACT.crowd = (b, n) => {
    if (!OPEN(S.scene)) return;
    const N = Math.max(0, Math.min(8, Number.isFinite(n) ? n : 4));
    S.crowd = N ? { n: N, k: 0, t: 0.6, seed: R(Math.random() * 10), sc: S.scene } : null;
    if (S.crowd) for (let i = 0; i < Math.min(3, N); i++) passer(S.crowd, 40 + R(Math.random() * 240));
  };
  // v156（2026-12-19 使用者要求：營業時發生的事改成打烊後回想，回想的時候大堂多一些客人）
  //   ['memory', 分鐘]：開始回想，整張畫面褪成舊照片的顏色、四邊暗一點，畫面的時辰換成那個時候（720 是中午）；['memory', 0] 回到現在
  //   ['guests', 人數]：大堂的空座位坐上幾個正在吃飯的客人；['guests', 0] 拿掉；['guests', 'cheer'] 客人一起跳一下；['guests', '!'] 客人頭上冒符號
  //   這兩個通常放在 ['cut', …] 裡，畫面暗下來的時候一起換
  ACT.memory = (b, m) => {
    if (m) { if (!S.memo) S.memo = { min0: S.min }; if (typeof m === 'number' && m > 1) S.min = m; }
    else if (S.memo) { S.min = S.memo.min0; S.memo = null; }
  };
  //   ['time', 分鐘]：畫面的時辰換成那個時候（例如在外面坐到太陽偏西）
  //   ['loop', 誰, 動作]：一直做那個晚上的招牌動作（Life32.ACTS，例如 'chop' 劈柴），不等它做完；['loop', 誰, null] 停下來
  ACT.time = (b, m) => { if (Number.isFinite(m)) S.min = m; };
  ACT.loop = (b, who, kind) => { const e = find(who); if (!e) return; e.path = []; if (!((e.pose === 'sit' || e.pose === 'floor') && (!kind || Seat214.SITS[kind]))) e.pose = null; e.act = kind && Life32.ACTS[kind] ? kind : null; e.phase = -Life32.now(); e.lp = e.act ? { k: kind, p: 0, n: 0 } : null; };
  const DINER = ['挑夫', '書生', '大嬸', '跑單幫的', '老伯', '姑娘', '鏢師', '貨郎', '阿婆', '少年', '船家', '教書先生'];
  ACT.guests = (b, n, sec) => {
    const on = S.ents.filter((e) => e.diner && !e.gone);
    if (n === 'cheer') { on.forEach((e) => ACT.jump(b, e.id)); sfx('cheer', 0.9); return; }
    if (typeof n === 'string') { on.forEach((e) => ACT.emote(b, e.id, n, sec)); return; }
    on.forEach((e) => { e.gone = true; });
    const N = Math.max(0, Math.min(12, Number.isFinite(n) ? n : 6));
    if (!N || S.scene !== 'f1') return;
    sfx('st_feast');
    const L = [];
    try { for (const t of tables()) for (let k = 0; k < t.seats; k++) { const q = Seat214.table(t, k); if (q) L.push({ x: q.x, y: q.y, tx: t.x, s: q }); } } catch (e) { Dbg.err(e); }
    const free = L.filter((q) => !S.ents.some((e) => !e.gone && Math.abs(e.x - q.x) < 10 && Math.abs(e.y - q.y) < 8));
    for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
    const k0 = Math.floor(Math.random() * DINER.length);
    free.slice(0, N).forEach((q, i) => {
      const e = mk('o:' + DINER[(k0 + i) % DINER.length] + '·' + i, q.x, q.y);
      e.diner = true; e.party = { state: 'eating' }; e.face = q.x < q.tx ? 1 : q.x > q.tx ? -1 : (i % 2 ? 1 : -1); sitDown(e, q.s, true);
      S.ents.push(e);
    });
  };
  const crowdStep = (dt) => {
    const C = S.crowd;
    if (!C || C.sc !== S.scene) { S.crowd = null; return; }
    C.t -= dt;
    if (C.t <= 0 && S.ents.filter((e) => e.passer && !e.gone).length < C.n) { C.t = 1 + Math.random() * 1.8; passer(C); }
  };
  // 一段時間裡照時間改 dx／dy（做完歸零）
  const wob = (b, who, dur, fn, end) => {
    const e = find(who); if (!e) return;
    e.act = null;
    let t = 0;
    job(b, (j, dt) => { if (e.gone) return true; t += dt; if (t >= dur) { e.dx = 0; e.dy = 0; e.bend = 0; if (end) end(e); return true; } fn(e, t); return false; });
  };
  ACT.nod = (b, who) => wob(b, who, 0.72, (e, t) => { e.bend = (t % 0.36) < 0.18 ? 1 : 0; e.bendHead = true; });
  ACT.headshake = (b, who) => { const e = find(who); if (!e) return; const f0 = e.face || 1; wob(b, who, 0.66, (x, t) => { x.face = Math.floor(t / 0.165) % 2 ? -f0 : f0; }, (x) => { x.face = f0; }); };
  // 低頭：頭低下來一陣子（動作本身很快就算做完，不擋下一句）
  ACT.droop = (b, who, sec) => { const e = find(who); if (!e) return; e.act = null; e.bend = 1; e.bendHead = true; e.bendT = typeof sec === 'number' ? sec : 2.4; job(b, (j, dt) => (j.t += dt) >= 0.3); };
  ACT.bow = (b, who) => wob(b, who, 1.1, (e, t) => { e.bendHead = false; e.bend = t < 0.12 ? 1 : t < 0.8 ? 2 : t < 0.95 ? 1 : 0; });
  // v236：跳過去、坐著挪一點、翻跟斗（12-29 出遊和七夕的走位）
  const arc = (b, e, sp, h, sec, end) => { const p = spot(sp, e.id), x0 = e.x, y0 = e.y; if (!p) return; e.path = []; job(b, (j, dt) => { if (e.gone || off(e)) return true; j.t += dt; const u = Math.min(1, j.t / sec); e.x = x0 + (p.x - x0) * u; e.y = y0 + (p.y - y0) * u; if (e.spin236) e.spin236.u = u; else e.dy = -R(Math.sin(Math.PI * u) * h); if (u < 1) return false; e.dy = 0; if (end) end(); return true; }); };
  ACT.leap = (b, who, sp, h, sec) => { const e = find(who); if (e) arc(b, e, sp, h || 14, sec || 0.45); };
  ACT.spin = (b, who, sp, h, sec) => { const e = find(who), p = e && spot(sp, who); if (!p) return; e.act = null; e.face = p.x < e.x ? -1 : 1; e.alpha = 0; e.spin236 = { u: 0, h: h || 24 }; arc(b, e, sp, 0, sec || 0.62, () => { e.alpha = 1; e.spin236 = null; }); };
  ACT.scoot = (b, who, dx, sec) => { const e = find(who); if (!e) return; const x0 = e.x, T = sec || 0.7; job(b, (j, dt) => { if (e.gone || off(e)) return true; j.t += dt; const u = Math.min(1, j.t / T), x = R(x0 + dx * u * u * (3 - 2 * u)); e.x = x; if (e.seat) e.seat.x = x; return u >= 1; }); };
  ACT.jump = (b, who) => wob(b, who, 0.36, (e, t) => { e.dy = -R(Math.sin(Math.PI * t / 0.36) * 5); });
  ACT.tremble = (b, who, sec) => wob(b, who, typeof sec === 'number' ? sec : 1.2, (e, t) => { e.dx = Math.floor(t * 16) % 2 ? 1 : 0; });
  ACT.kneel = (b, who) => { const e = find(who); if (!e) return; e.act = null; e.path = []; e.pose = 'kneel'; e.poseT = 0; sfx('kneel_down'); job(b, (j, dt) => (j.t += dt) >= 0.3); };
  ACT.lie = (b, who) => { const e = find(who); if (!e) return; e.act = null; e.path = []; e.pose = 'lie'; e.poseT = 0; sfx('st_collapse'); job(b, (j, dt) => (j.t += dt) >= 0.35); };
  ACT.stand = (b, who) => {
    const e = find(who); if (!e) return;
    if (e.pose === 'sit' || e.pose === 'floor') e.rise214 = { s: e.pose === 'sit' && e.seat ? e.seat : { x: e.x, y: e.y, gy: 1, h: 1, k: 'floor' }, t: 0, dur: 0.22 };
    e.pose = null; e.seat = null;
  };
  ACT.glow = (b, who, c, sec) => {
    const e = find(who); if (!e) return;
    S.fx = S.fx.filter((m) => !(m.k === 'glow' && m.e === e));
    S.fx.push({ k: 'glow', e, c: c || '#ffe08a', t: 0, dur: typeof sec === 'number' ? sec : 2.6 });
    sfx(S.props.some((m) => m.k === 'talisman' && m.e === e) ? 'spell_talisman' : 'shimmer', 0.8);   // v209：拿著符的才是畫符聲
    job(b, (j, dt) => (j.t += dt) >= 0.6);
  };
  // 屋簷上滑下來一團雪（除夕拾光站在門外那一句，只用在客棧門口）：在簷口鼓起來，掉下去，在地上散成一小堆
  ACT.snowdrop = (b, x, y) => {
    const lv = G.innLevel;   // 簷口的高度跟著客棧等級；一級的茅草屋比較窄，往門邊挪
    S.fx.push({ k: 'snowdrop', sc: S.scene, x: lv === 1 ? 145 : x, y0: [0, 100, 90, 90, 88, 87, 87][lv] || 87, y1: y, t: 0, dur: 900 });   // 地上那一小堆留到演完
    job(b, (j, dt) => (j.t += dt) >= 1.1);
  };
  ACT.quake = (b, sec, amp, snd) => {
    S.quake = { t: 0, dur: typeof sec === 'number' ? sec : 0.5, a: amp || 2 };
    if (!Act180.hush) sfx(typeof snd === 'string' ? snd : Act180.quake(S.quake.dur, S.quake.a));   // v209：原本不管多輕都是戰鬥的重擊聲
    job(b, () => !S.quake || S.quake.t >= S.quake.dur);
  };
  ACT.flash = (b, c, sec) => {
    S.flash = { t: 0, dur: typeof sec === 'number' ? sec : 0.7, c: c || '#fff6d8' };
    sfx(c === '#e8f0ff' ? 'spell_thunder' : 'flash_soft');   // v180：#e8f0ff 是演出表裡的閃電（ui-06 的 v140play），其他是金光、白光
    job(b, () => !S.flash || S.flash.t >= S.flash.dur * 0.5);
  };
  // v156：第四個參數是換過去以後的時辰（分鐘），畫面全暗的那一刻才換，例如 ['scene', 'front', {…}, 600]＝隔天上午
  ACT.scene = (b, name, place, min, marks) => {
    S.fade = { t: 0, dur: 0.32, k: 0 };
    let swapped = false;
    job(b, (j, dt) => {
      const F = S.fade; if (!F) return true;
      F.t += dt;
      if (!swapped && F.t >= F.dur) { swapped = true; Stage140.swap(name, place, marks); if (Number.isFinite(min)) S.min = min; }
      F.k = F.t < F.dur ? F.t / F.dur : Math.max(0, 1 - (F.t - F.dur) / F.dur);
      if (F.t >= F.dur * 2) { S.fade = null; return true; }
      return false;
    });
  };
  // v147：['cut', 動作, 動作, …]：畫面暗一下，暗的時候把這些動作一次做完（放人、轉向），再亮起來。
  //   2026-12-18 使用者要求說話的人一開始就站在一起：人離得遠時用這個「換鏡頭」，不讓人在畫面上瞬間移動
  ACT.cut = (b, ...acts) => {
    S.fade = { t: 0, dur: 0.24, k: 0 };
    let swapped = false;
    const doIt = () => { if (swapped) return; swapped = true; const sb = { jobs: [], cb: null, sub: true }; S.batches.push(sb); Stage140.start(sb, acts); };
    job(b, (j, dt) => {
      const F = S.fade; if (!F) { doIt(); return true; }
      F.t += dt;
      if (F.t >= F.dur) doIt();
      F.k = F.t < F.dur ? F.t / F.dur : Math.max(0, 1 - (F.t - F.dur) / F.dur);
      if (F.t >= F.dur * 2) { S.fade = null; return true; }
      return false;
    });
  };
  // ['call', 函式]：到這裡才算出要做的動作（例如換完場景才排站位），函式回傳動作表
  ACT.call =(b, fn) => { let acts = null; try { acts = typeof fn === 'function' ? fn() : null; } catch (e) { if (typeof console !== 'undefined') console.error(e); } if (acts && acts.length) Stage140.start(b, acts); };
  ACT.seq = (b, ...list) => {
    let i = 0, sub = null;
    job(b, () => {
      while (true) {
        if (sub && !sub.jobs.every((x) => x.done)) return false;
        if (i >= list.length) return true;
        sub = { jobs: [], cb: null, sub: true };
        S.batches.push(sub);
        Stage140.start(sub, [list[i++]]);
      }
    });
  };

  const Stage140 = {
    S, SPOT, X, SPEED, ACT, MAP,
    live,
    // v141：桃溪村內的場景自己畫：背景（夜裡、白天；傍晚和天剛亮蓋一層顏色）＋人物（照 y 排前後）
    drawMap(g, o) {
      const min = o && o.min != null ? o.min : (typeof Sim !== 'undefined' && Number.isFinite(Sim.t) ? Sim.t : 720), h = min / 60;
      const night = h >= 18.5 || h < 5.5, V = typeof window !== 'undefined' ? window.Village141 : null;
      const bg = V ? (V.night = night, V.now = V.bg(S.scene + (night ? '@night' : '@day'))) : null;
      if (bg) g.drawImage(bg, 0, 0); else { g.fillStyle = '#1a1a2a'; g.fillRect(0, 0, 320, 180); }
      g.save();
      try {
        if (!night && (h >= 17 || h < 6.5)) { g.globalAlpha = h >= 17 ? Math.min(0.3, 0.1 + (h - 17) * 0.14) : 0.18; g.fillStyle = h >= 17 ? '#c8603a' : '#5a6aa8'; g.fillRect(0, 0, 320, 180); }
      } finally { g.restore(); }
      // v196：這個場景會動的東西（龍舟、水燈、飄雪……）：back 畫在人物後面、front 畫在人物前面，登記在 Village141.live
      const LV = (V && V.live && V.live[S.scene]) || {};
      const part = (fn) => { if (!fn) return; g.save(); try { fn(g, now()); } catch (e) { Dbg.err(e, 'v196live'); } finally { g.restore(); } };
      part(LV.back);
      for (const e of this.list().slice().sort((a, b) => Seat214.z(a) - Seat214.z(b))) { g.save(); try { Sim.drawEntity(g, e, min); } finally { g.restore(); } }
      part(LV.front);
      if (V && V.OUT.has(S.scene)) { const s = V.season(); World.fall(g, V.wx(S.scene), s === 1 && !night ? -1 : s); }   // v246：雨絲、雪花；晴天飄花瓣、螢火、落葉
    },
    // 灶台旁：掌勺的人站 cookPos，旁邊再空一格
    //   灶台左邊、正前方、左前方，挑沒有人站的那一格（夜裡掌勺的人常站在灶台左邊）
    stoveSide(i) {
      const n = Math.max(1, (State.level && State.level().stoves) || 1), k = Math.min(i, n - 1), s = SCENE.stoves[k] || SCENE.stoves[0];
      const C = [{ x: s.x - 30, y: s.y + 12 }, { x: s.x + 1, y: s.y + 30 }, { x: s.x - 16, y: s.y + 30 }, { x: s.x - 30, y: s.y + 30 }];
      const taken = (q) => S.ents.some((e) => !e.gone && Math.abs((e.path.length && e.target ? e.target : e).x - q.x) < 12 && Math.abs((e.path.length && e.target ? e.target : e).y - q.y) < 16 && !e.stoveMe);
      return C.find((q) => !taken(q)) || C[0];
    },
    // v218（陸小七的舊貨攤、海老大的河口）：夜探途中，下一段對話用這個舞台演。MQTask.trip 打開，演完由 Play140.finish 收掉，回到夜探的畫面
    //   只能用自己畫背景的場景（MAP）。淡出以前還是夜探的畫面，全黑的時候才換過來
    out: false,
    drawOut(g) {
      if (!S.on) return false;
      const r = Explore.run;
      if (MAP[S.scene]) { Sim.draw(g, { min: r ? r.startMin + r.slots * 30 : 22 * 60, idleWorkers: [] }); return true; }
      Explore.draw(g); Stage140.tick();
      if (S.fade && S.fade.k > 0) { g.save(); try { g.globalAlpha = Math.min(1, S.fade.k); g.fillStyle = '#0a0606'; g.fillRect(0, 0, 320, 180); } finally { g.restore(); } }
      return true;
    },
    look(id, lk) { X[id] = lk; },
    tablesNow() { return tables(); },
    stand,
    // v232：接著上一段演（沒有算成同一串的，例如跳提示以後又有一段）：要演戲的人（need）停在別人的位置上時，
    //   正要走回那個位置的人先不回去。站得太近就讓到旁邊一步
    keepOff(need) {
      for (const e of S.ents) {
        if (!e.home || e.gone || e.leaving || !e.id || need.has(e.id) || !e.path.length || !e.target) continue;
        const q = S.ents.find((o) => o !== e && !o.gone && !o.leaving && need.has(o.id) && !o.path.length && Math.abs(o.x - e.target.x) < 13 && Math.abs(o.y - e.target.y) < 10);
        if (!q) continue;
        e.path = []; e.target = null;
        if (Math.abs(e.x - q.x) >= 13 || Math.abs(e.y - q.y) >= 10) continue;
        const p = aside(e, q, q.id); if (p) walkTo(e, p, {});
      }
    },
    // 接手畫面（已經在演或正在收尾就接著用現在的人）
    begin(scene) {
      if (!live()) return false;
      if (!S.on) {
        S.scene = 'f1';
        S.ents = ((Game.idleWorkers || []).filter((e) => e && e.look && !away(e.id))).map((e) => mk(e.id || null, e.x, e.y, { look: e.look, act: e.act, phase: e.phase, home: true })).map((e) => resume214(e, home(e.id)));   // v161：已經出門的人不上場
        if (!S.ents.some((e) => e.id === 'player') && typeof LOOKS !== 'undefined') { const p = stand(); S.ents.push(mk('player', p.x, p.y, { home: true })); }
        S.batches = []; S.emotes = []; S.fade = null; S.upstairs = null; S.min = null; S.props = []; S.fx = []; S.quake = null; S.flash = null; S.crowd = null; S.relPl161 = false;
      } else {
        // v157：等下一段的人（release 留在原地的）接著演，這一段演完再看要不要走
        for (const e of S.ents) if (e.hold157) e.hold157 = null;
        // v161（作者 2026-12-20：事件結束後走到樓梯的人有時候沒有消失，就繼續下一段劇情了）：
        //   上一段演完正在離場的人（少掌櫃以外），改用跑的趕快走完；走到盡頭就消失（tick）
        for (const e of S.ents) if (e.rel && e.leaving && e.id !== 'player' && !e.gone) e.speed = SPEED.run;
        S.hold157 = 0; S.held157 = false;
        // v153（2026-12-19 使用者回報：三月初二那場第一句畫面上沒有人，對話點不下去）：
        //   上一段在田裡、後院演完，release 還在淡出淡入切回大堂，這一段馬上開始的話，剛從門口走進來的人會在切回大堂時被清掉，
        //   對話框卻一直等他們走到定位。所以接著演之前，先把切回大堂這一步做完
        for (const b of S.batches.filter((x) => x.bg)) {
          for (const j of b.jobs) for (let k = 0; k < 20 && !j.done; k++) if (j.step(j, 0.25)) j.done = true;
          b.over = true; S.batches.splice(S.batches.indexOf(b), 1);
        }
        // v155（2026-12-19 使用者回報：櫃檯有人站的時候，夥伴跟雲生說話，雲生卻站在樓梯上）：
        //   上一段演完時，沒有站崗位置的少掌櫃被 release 送上樓（e.rel），下一段緊接著開始，他就停在樓梯口說話。
        //   接著演的時候，少掌櫃不上樓了，走回櫃檯（櫃檯有人就站櫃檯右邊）；已經走上樓的，從樓梯走下來
        if (S.scene === 'f1' && typeof LOOKS !== 'undefined' && !home('player')) {
          const pl = S.ents.find((e) => e.id === 'player' && !e.gone);
          if (pl && pl.rel) { pl.leaving = false; pl.rel = false; pl.alpha = 1; pl.back155 = true; walkTo(pl, stand(), {}); }
          else if (!pl && (S.relPl161 || S.ents.some((e) => e.id === 'player' && e.gone && e.rel))) { const e = mk('player', 22, 50, { home: true }); e.back155 = true; S.ents.push(e); walkTo(e, stand(), {}); }   // v161：已經走上樓消失的（relPl161）也叫回來
          S.relPl161 = false;
        }
      }
      S.on = true; S.settle = false; S.fast = 1; S.lastTick = now();
      if (scene && scene !== S.scene) this.swap(scene, null);
      return true;
    },
    // v236：這個場景裡的記號（點起了火、燈籠熄了、船開始漂……）：mark 記下時間，since 是過了幾秒（沒有這個記號是 -1），場景會動的東西照著變。換場景就全部清掉
    mark(...ks) { for (const k of ks) S.marks[k] = now(); },
    unmark(...ks) { for (const k of ks) delete S.marks[k]; },
    since(k) { return typeof S.marks[k] === 'number' ? now() - S.marks[k] : -1; },
    // v236：這個場景自己定了季節和天氣（MAP 寫 { sky: { season, wx } }，例如年底那一夜之後的出遊），背景和環境聲就不看今天的
    //   skyAs：標題畫面重看結局，拿那一層的圖當背景時也要一樣（story-03 的 Scene30）
    skyAs: null,
    sky() { const m = S.on && MAP[S.scene]; return (m && m.sky) || Stage140.skyAs; },
    // 換場景：留下 place 裡列出來的人，回到大堂時待命的人回原位
    swap(name, place, marks) {
      const old = S.ents.filter((e) => !e.gone);
      S.scene = name; S.marks = {}; if (marks) this.mark(...marks);
      if (MAP[name]) Sky242.place(name);   // v246：圖上一定要有月亮、星星、太陽的地方
      if (name === 'f1') S.min = null;
      const keep = [];
      if (name === 'f1' || name === 'f2') {
        for (const h of (Game.idleWorkers || [])) {
          if (!h || !h.look || (place && (h.id in place || bid(h.id) in place)) || away(h.id) || spent(h)) continue;   // v161：出門的人不回到原位；v216：談完話走掉的客人也不再站回門口
          const o = old.find((e) => e.id && bid(e.id) === bid(h.id));
          keep.push(o ? Object.assign(o, { x: h.x, y: h.y, path: [], act: h.act, alpha: 1, leaving: false, rel: false, fly: 0 }) : mk(h.id, h.x, h.y, { look: h.look, act: h.act, phase: h.phase, home: true }));
          resume214(keep[keep.length - 1], h);
        }
      }
      if (place) for (const id in place) {
        const p = spot(place[id], id) || spot('mid');
        const o = old.find((e) => e.id === id);
        const e = o ? Object.assign(o, { x: p.x, y: p.y, path: [], act: null, alpha: 1, leaving: false, fly: 0 }) : mk(id, p.x, p.y);
        if (e.pose === 'sit' || e.pose === 'floor') { e.pose = null; e.seat = null; }   // v214：椅子留在原本的場景
        keep.push(e); e.born = now();
      }
      for (const e of keep) e.sc = name;
      S.ents = keep; S.emotes = []; S.crowd = null;   // v149：換場景，路人不跟過去
      // v238：這一場把旁人藏起來的（hushStep），換回大堂的時候一亮起來就是藏著的，不先閃一下
      if (S.hush && !S.hush.back) for (const e of keep) if (e.id && !/^[po]:/.test(e.id) && !S.hush.cast.has(e.id)) { e.hush233 = true; e.alpha = 0; }
      // v231：演到一半換回大堂，待命的位置在二樓的少掌櫃不回樓上（人會不見），站到櫃檯；整場演完的收尾（settle）才回原位
      if (name === 'f1' && place && !S.settle) { const pl = find('player'); if (pl && pl.x >= SCENE.F2) { const q = stand(); pl.x = q.x; pl.y = q.y; } }
      if (place) for (const id in place) { const e = find(id); if (e) yieldTo(id, { x: e.x, y: e.y }, true); }   // v216：換回大堂，待命的人站在演戲的人那裡就先讓開
      if (place) for (const id in place) { const q = place[id] && place[id].pose; if (/^(floor|sit(Low|Edge|Own)?)$/.test(q || '')) ACT[q]({ jobs: [] }, id); }   // v214：站位裡寫了坐法的人，畫面亮起來就已經坐好
      if (place) for (const id in place) { const q = place[id], e = q && typeof q === 'object' && find(id); if (!e) continue; if (q.face) e.face = q.face === 'L' ? -1 : 1; if (q.pose === 'kneel') { e.pose = 'kneel'; e.poseT = 1; } if (q.back) e.back233 = true; }   // v236
      S.props = S.props.filter((m) => keep.includes(m.e)); S.fx = S.fx.filter((m) => !m.e || keep.includes(m.e));   // v198：沒跟過去的人，手上的東西也不留在畫面上
    },
    // 跑一批動作；全部做完呼叫 cb
    run(actions, cb) {
      if (!S.on && !this.begin()) { if (cb) cb(); return; }
      const b = { jobs: [], cb, fg: true };
      S.batches.push(b);
      this.start(b, actions);
      this.tick(0);
    },
    start(b, actions) {
      for (const a0 of actions || []) {
        if (!Array.isArray(a0) || !ACT[a0[0]]) continue;
        const o = optOf(a0) || {};
        const a = a0.slice();
        const who = a[1];
        const go = (args) => { try { const q = typeof args[0] === 'string' && find(args[0]); if (q) q.acted = true; ACT[a[0]](b, ...args); } catch (e) { if (typeof console !== 'undefined') console.warn('v140stage', a[0], e); } };
        const fire = Array.isArray(who) && a[0] !== 'seq' && a[0] !== 'scene' && a[0] !== 'wait' && a[0] !== 'cut'
          ? who.map((w, i) => () => go([w, Array.isArray(a[2]) ? a[2][i] : a[2], ...a.slice(3)]))
          : [() => go(a.slice(1))];
        const gap = o.gap != null ? o.gap : 0.35;
        fire.forEach((f, i) => {
          const d = (o.d || 0) + (Array.isArray(who) ? i * gap : 0);
          if (d <= 0) f();
          else job(b, (j, dt) => { j.t += dt; if (j.t >= d && !j.fired) { j.fired = true; f(); } return !!j.fired; });
        });
      }
    },
    busy() { return S.batches.some((b) => b.fg); },
    hurry() { if (S.batches.length) S.fast = 5; },
    // 每一格：走路、動作、收尾
    tick(dt0) {
      const t = now(); let dt = dt0 != null ? dt0 : Math.min(0.1, Math.max(0, t - (S.lastTick || t)));
      S.lastTick = t;
      if (!S.on) return;
      dt *= S.fast;
      const dtAll = dt;
      for (const e of S.ents) {
        if (e.gone) continue;
        e.moving = false;
        let budget = (e.speed || SPEED.walk) * dt;
        while (budget > 0 && e.path.length) {
          const tg = e.path[0];
          if (tg.tp) { e.x = tg.x; e.y = tg.y; e.path.shift(); continue; }
          if (tg.hop) { hopStep(e, tg, dt); budget = 0; break; }   // v159
          const dx = tg.x - e.x, dy = tg.y - e.y, d = Math.hypot(dx, dy);
          if (Math.abs(dx) > 0.5) e.face = dx < 0 ? -1 : 1;
          if (d <= budget) { e.x = tg.x; e.y = tg.y; e.path.shift(); budget -= d; }
          else { e.x += dx / d * budget; e.y += dy / d * budget; budget = 0; }
          e.moving = true;
        }
      }
      // v235：被人背在背上的人（on235 是背他的人）：不自己走，貼著那個人
      for (const e of S.ents) if (e.on235) { const q = S.ents.find((v) => v.id === e.on235); if (!q || q.gone) { e.on235 = null; e.lift235 = 0; continue; } e.x = q.x - 3 * (q.face || 1); e.y = q.y - 1; e.face = q.face; e.path = []; e.moving = false; e.pose = null; }
      // v161：演完才走的人（e.rel）快到出口時淡掉、走到盡頭就消失。原本要等整場收尾（settleStep）才拿掉，
      //   下一段緊接著開演時 settleStep 不跑，人就一直站在樓梯頂上
      for (const e of S.ents) {
        if (e.gone || !e.leaving || !e.rel) continue;
        if (!e.path.length) { e.gone = true; if (e.id === 'player') S.relPl161 = true; continue; }   // 少掌櫃：下一段接著演時從樓梯走回櫃檯（begin）
        if (e.fadeAt && e.exitEnd && e.path.length <= 1) { const d = dist(e, e.exitEnd); if (d < e.fadeAt) e.alpha = Math.max(0, Math.min(e.alpha, d / e.fadeAt)); }
      }
      // v149：路人走到另一頭就不見；還在熱鬧的場景就補新的路人
      for (const e of S.ents) if (e.passer && !e.path.length) e.gone = true;
      if (S.crowd) crowdStep(dtAll);
      if (S.hush) hushStep(dtAll);   // v233
      soundStep(dtAll);
      // 動作（同一格裡可以連著做完好幾個）
      for (let pass = 0; pass < 4; pass++) {
        let more = false;
        for (const b of S.batches.slice()) for (const j of b.jobs.slice()) {
          if (j.done) continue;
          if (j.step(j, dt)) { j.done = true; more = true; }
        }
        if (!more) break;
        dt = 0;
      }
      for (const b of S.batches.slice()) {
        // 保險：一批動作做了 40 秒（演出時間）還沒做完，就當作做完了，劇情不會卡住
        b.age = (b.age || 0) + dtAll;
        if (b.age > 40) for (const j of b.jobs) j.done = true;
        if (b.over || !b.jobs.every((j) => j.done)) continue;
        // 收尾的回呼裡可能又開一批、又跑一次 tick（同一批不能收兩次，也不能拿 -1 去刪到別批）
        b.over = true;
        const k = S.batches.indexOf(b); if (k >= 0) S.batches.splice(k, 1);
        if (b.cb) { try { b.cb(); } catch (e) { if (typeof console !== 'undefined') console.error(e); } }
      }
      if (!S.batches.some((b) => b.fg)) S.fast = 1;
      S.ents = S.ents.filter((e) => !e.gone);
      for (const m of S.emotes) m.t += dtAll;
      S.emotes = S.emotes.filter((m) => m.t < m.dur);
      // v142：拿在手上的東西、劍光、發光、震動、閃光、跪下倒下的姿勢
      for (const m of S.props) m.t += dtAll;
      S.props = S.props.filter((m) => m.t < m.dur && !m.e.gone);
      for (const m of S.fx) m.t += dtAll;
      for (const m of S.ents) if (m.litter != null) m.t0 += dtAll;
      S.fx = S.fx.filter((m) => m.t < m.dur && !(m.e && m.e.gone));
      if (S.quake && (S.quake.t += dtAll) >= S.quake.dur) S.quake = null;
      if (S.flash && (S.flash.t += dtAll) >= S.flash.dur) S.flash = null;
      for (const e of S.ents) {
        if (e.pose) e.poseT = (e.poseT || 0) + dtAll;
        if (e.rise214) { e.rise214.t += dtAll; if (e.rise214.t >= e.rise214.dur || e.moving || e.path.length) e.rise214 = null; }
        if (e.bendT > 0 && (e.bendT -= dtAll) <= 0) { e.bendT = 0; e.bend = 0; }
      }
      if (S.settle) this.settleStep();
    },
    // 畫面停住太久（分頁藏起來）：這一批直接做完
    flushAll() {
      for (let k = 0; k < 400 && S.batches.length; k++) this.tick(0.25);
      for (const e of S.ents) { if (e.hop) { e.hop = null; e.dy = 0; } if (e.path.length) { const p = e.path[e.path.length - 1]; e.x = p.x; e.y = p.y; e.path = []; if (e.leaving) e.gone = true; } }
      S.fade = null;
      this.tick(0);
    },
    // 演完：待命的人走回原位、臨時的人走掉；回到大堂；都到了就把畫面還回去
    release() {
      if (!S.on) return;
      S.speaker = null; S.crowd = null;
      // v233：這一場把旁人藏起來的，等大家都慢慢出現了，畫面才交還給客棧
      if (S.hush) { S.hush.back = true; S.batches.push({ jobs: [{ done: false, t: 0, step: () => !S.ents.some((e) => e.hush233 && !e.gone) }], cb: null, bg: true }); }
      if (S.memo) { S.min = S.memo.min0; S.memo = null; }   // v156：回想到最後一句才結束的，演完就回到現在，回想裡的客人跟著不見
      for (const e of S.ents) if (e.diner || (e.look && e.look.prop197)) e.gone = true;
      if (S.scene !== 'f1') {
        const b = { jobs: [], cb: null, bg: true }; S.batches.push(b);
        this.start(b, [['scene', 'f1', null]]);
      }
      S.settle = true;
      this.comeBack();
      for (const e of S.ents) {
        if (e.gone) continue;
        const h = e.id ? home(e.id) : null;
        if (!(e.pose === 'sit' && h && h.seat214 && dist(e, h) <= 1)) e.pose = null;   // v214：本來就坐在桌邊的人繼續坐著
        e.dx = 0; e.dy = 0; e.bend = 0; e.bendT = 0; e.lift235 = 0; e.on235 = null;   // v142：跪著、倒著的人站起來
        // v232（作者 2026-12-28「劍無歸劇情後緊接著秋水跟阿牛的劇情時，在櫃檯的雲生消失，變成當天坐櫃檯的白墨」）：
        //   後面還有戲的時候，少掌櫃有自己的位置（二樓跑堂……）也站在原地等下一段。以前他和顧櫃檯的人同時走回原位，
        //   下一段一開始他停在櫃檯裡，顧櫃檯的人卻繼續走回來，兩個人疊在一起，看起來就像換了一個人。他站著等，顧櫃檯的人就先不回去（heldAt）
        if (h && e.id === 'player' && !e.leaving && S.scene === 'f1' && dist(e, h) > 1 && typeof UI !== 'undefined' && UI.chain > 0) { e.path = []; e.target = null; e.hold157 = { home: true }; S.hold157 = S.hold157 || Date.now(); continue; }
        if (e.id === 'player') e.from231 = { x: e.x, y: e.y };   // v232：從哪裡開始走回去的（ui-06 的 Play140.make 用）
        if (h) continue;   // 走回原位：下面一起做
        else if (!e.leaving && !e.keep && S.scene === 'f1') {
          // v147：住在客棧的人（少掌櫃、夥伴）不走出店門：白天下田的從灶房後門去田裡、出門採集的才走大門，其他（休息、晚上回房）上樓
          let o = {};
          const c = G && G.companions && G.companions[e.id];
          if (c && (e.id === 'player' || State.joined().includes(e.id)) && !(G.expeditions || []).some((x) => x && x.who === e.id) && !away(e.id)) o = { to: c.job === 'farm' && Game.phase !== 'night' ? 'kitchen' : 'stairs' };   // v161：出門考試、出遠門的人從店門走
          // v157（2026-12-19 使用者回報：鐵山收到信，講完走出去，又走進來說下一段）：同一串劇情後面還有戲（UI.chain），
          //   住在客棧的人先站在原地等下一段，不先上樓、走出去再走回來；這一串播完還沒輪到他，才照原本的路走（settleStep）
          if (o.to && typeof UI !== 'undefined' && UI.chain > 0) { e.hold157 = o; S.hold157 = S.hold157 || Date.now(); continue; }
          leaveBy(e, o);   // v155：記下是演完才走的（e.rel），下一段接著演時可以叫回來
          if (o.to === 'stairs') { S.upstairs = S.upstairs || {}; S.upstairs[e.id] = true; }   // v157：下一段又要他說話時從樓梯下來（Play140.enter）
        }
      }
      for (const e of S.ents) { const h = !e.gone && e.id ? home(e.id) : null; if (h && dist(e, h) > 1 && !e.hold157 && !heldAt(e, h)) walkTo(e, h, { run: dist(e, h) > 120 }); }
    },
    // 待命的人裡畫面上沒有的（演出時走出店門、上樓的），從門口（或樓梯）走回來
    comeBack() {
      if (S.scene !== 'f1') return;
      for (const h of (Game.idleWorkers || [])) {
        if (!h || !h.id || !h.look || away(h.id) || spent(h) || S.ents.some((e) => e.id && !e.gone && bid(e.id) === bid(h.id))) continue;   // v161：出門的人不從門口走回來；v216：來訪的人不會多一個
        const up = !!S.upstairs && S.upstairs[h.id];
        const e = mk(h.id, up ? 22 : 30, up ? 50 : 204, { look: h.look, act: h.act, phase: h.phase, home: true });
        e.path = up ? route(22, 50, h.x, h.y) : [{ x: 30, y: 174 }, ...route(30, 174, h.x, h.y)]; e.target = { x: h.x, y: h.y };
        S.ents.push(e);
      }
    },
    settleStep() {
      if (S.batches.length || S.fade) return;
      this.comeBack();
      let all = true;
      for (const e of S.ents) {
        if (e.gone) continue;
        if (e.litter != null) { e.gone = true; continue; }   // v184：地上的碎片
        const h = e.id ? home(e.id) : null;
        if (!h && e.keep) continue;   // 這一場剛加入的人（keep）：不走出店門，畫面還回去以後照平常的位置畫
        if (h && e.hold157) {   // v232：有自己位置的少掌櫃，整串播完才走回去
          if (typeof UI !== 'undefined' && UI.chain > 0 && Date.now() - (S.hold157 || 0) < 120000) continue;
          e.hold157 = null; e.from231 = { x: e.x, y: e.y };
          walkTo(e, h, { run: dist(e, h) > 120 }); all = false; continue;
        }
        if (!h && e.hold157) {
          // v157：等同一串的下一段（最多兩分鐘）；這一串播完了才上樓、回灶房
          if (typeof UI !== 'undefined' && UI.chain > 0 && Date.now() - (S.hold157 || 0) < 120000) continue;
          const o = e.hold157; e.hold157 = null;
          leaveBy(e, o); all = false;
          if (o.to === 'stairs') { S.upstairs = S.upstairs || {}; S.upstairs[e.id] = true; }
          continue;
        }
        if (!h) { if (!e.leaving) leaveBy(e, {}); if (!e.path.length) e.gone = true; else all = false; continue; }
        if (dist(e, h) > 1.5 && !heldAt(e, h)) { all = false; if (!e.path.length || !e.target || dist(e.target, h) > 1.5) walkTo(e, h, {}); }
      }
      // 待命的人裡，演出的時候被拿掉的（例如走出店門的夥伴回來了）就不用等
      // v157：只剩等下一段的人（hold157）：畫面留著，不還回去（S.held157 讓轉場不用等他們走）
      if (all && S.ents.some((e) => !e.gone && e.hold157)) { S.held157 = true; return; }
      if (all) {
        this.reset();
        // v161：演出中有人出門、加入、換職位，待命名單已經舊了：畫面還回去時重排一次（不然出門考試的人又站回櫃檯）
        try { if (typeof Game !== 'undefined' && PHASES[Game.phase] && Game.refreshIdle) Game.refreshIdle(); } catch (e) { Dbg.err(e, 'v161away'); }
      }
    },
    reset() { Stage140.out = false; S.on = false; S.settle = false; S.batches = []; S.ents = []; S.fade = null; S.speaker = null; S.emotes = []; S.fast = 1; S.min = null; S.upstairs = null; S.props = []; S.fx = []; S.quake = null; S.flash = null; S.crowd = null; S.memo = null; S.hold157 = 0; S.held157 = false; S.hush = null; S.marks = {}; },
    // 演出用的名單：給 Sim.draw 當 idleWorkers
    list() { return S.ents.filter((e) => !e.gone); },
    // 頭上的小對話框（說話的人）、小符號、淡入淡出
    overlay(g) {
      const off = S.scene === 'f2' ? SCENE.F2 : 0;
      const sp = S.speaker && find(S.speaker);
      g.save();
      try {
        if (S.memo) Stage140.memoFx(g);   // v156：回想（先蓋顏色，說話框、符號照原本的顏色畫在上面）
        if (sp && sp.alpha > 0.6 && !sp.moving) {
          const x = R(sp.x - off + (sp.dx || 0)), y = R(sp.y) - 30 + Stage140.lift(sp);
          g.fillStyle = '#2a1a14'; g.fillRect(x - 6, y - 1, 13, 8);
          g.fillStyle = '#fffaf0'; g.fillRect(x - 5, y, 11, 6);
          g.fillStyle = '#2a1a14'; g.fillRect(x - 1, y + 7, 2, 1); g.fillRect(x, y + 8, 1, 1);
          const k = Math.floor(now() * 3) % 4;
          g.fillStyle = '#5a3a2a'; for (let i = 0; i < 3; i++) if (i < k || k === 0) g.fillRect(x - 3 + i * 3, y + 3, 1, 1);
        }
        // v213：驚嘆號、問號這些符號不跟說話的框疊在一起，兩個人的符號靠太近也讓開：先往上挪，上面沒位置就放到旁邊
        const put = sp && sp.alpha > 0.6 && !sp.moving ? [{ l: R(sp.x - off + (sp.dx || 0)) - 6, r: R(sp.x - off + (sp.dx || 0)) + 7, t: R(sp.y) - 31 + Stage140.lift(sp), b: R(sp.y) - 21 + Stage140.lift(sp) }] : [];
        for (const m of S.emotes) {
          const e = m.e; if (e.gone) continue;
          if (m.k === '…' && e === sp && put.length) continue;   // 說話的框裡已經有三個點了，不用再冒一個一樣的
          if (m.k === '淚' || m.k === '汗') { Stage140.faceFx(g, m, R(e.x - off + (e.dx || 0)), R(e.y) + Stage140.lift(e)); continue; }
          const x = R(e.x - off + (e.dx || 0) + (m.k === '♪' ? Math.sin(m.t * 5) * 2 : 0)), y = R(e.y) - 31 - R(Math.min(1, m.t * 6) * 2) + Stage140.lift(e) - (m.k === '♪' || m.k === 'zz' ? R(m.t * 3) : 0);
          const bx = R(e.x - off + (e.dx || 0)), by = R(e.y) - 33 + Stage140.lift(e), up = m.k === '♪' || m.k === 'zz' ? 5 : 0;
          const hit = (qx, qy) => put.find((q) => qx - 5 < q.r && qx + 6 > q.l && qy - 4 - up < q.b && qy + 9 > q.t);
          let ox = 0, oy = 0;
          for (let k = 0, q; k < 4 && (q = hit(bx, by + oy)); k++) oy = q.t - 10 - by;
          if (oy && by + oy - up < 5) { oy = 0; ox = [15, -15, 28, -28].find((d) => bx + d > 8 && bx + d < 312 && !hit(bx + d, by)) || 0; }
          put.push({ l: bx + ox - 5, r: bx + ox + 6, t: by + oy - 4 - up, b: by + oy + 9 });
          if (m.ox == null) { m.ox = ox; m.oy = oy; } else { m.ox += (ox - m.ox) * 0.35; m.oy += (oy - m.oy) * 0.35; }   // 演到一半才有人開口：慢慢讓開
          Stage140.icon(g, m.k, R(x + m.ox), R(y + m.oy));
        }
        // v142：發光（畫在人身上）、劍光、手上的東西
        for (const f of S.fx) { if (f.k === 'glow') Stage140.glowFx(g, f, off); else if (f.k === 'slash') Stage140.slashFx(g, f, off); else if (f.k === 'dish') Stage140.dishFx(g, f, off); else if (f.k === 'snowdrop' && f.sc === S.scene) Stage140.snowdropFx(g, f, off); }
        for (const m of S.props) {
          const e = m.e, hand = (q) => ({ x: q.x + 5 * (q.face || 1) + (q.dx || 0), y: q.y - 9 + Stage140.lift(q) });
          let x, y;
          if (m.to && !m.to.gone) {
            const a = hand(e), c = hand(m.to), u = Math.min(1, m.t / m.fly);
            x = a.x + (c.x - a.x) * u; y = a.y + (c.y - a.y) * u - Math.sin(Math.PI * u) * 6;
          } else { const a = hand(e); x = a.x; y = a.y - R(Math.min(1, m.t / 0.25) * 3); }
          g.globalAlpha = Math.max(0, Math.min(1, e.alpha)) * (m.t > m.dur - 0.3 ? Math.max(0, (m.dur - m.t) / 0.3) : 1);
          Stage140.prop(g, m.k, R(x - off), R(y), m.to ? m.t - m.fly : m.t);
          g.globalAlpha = 1;
        }
        for (const e of S.ents) if (e.fly && !e.gone) {   // 腳下的劍
          const x = R(e.x - off), y = R(e.y) + 1;
          g.globalAlpha = Math.max(0, e.alpha);
          g.fillStyle = '#d8e8f8'; g.fillRect(x - 8, y, 16, 1); g.fillStyle = '#8aa8c8'; g.fillRect(x - 8, y + 1, 16, 1);
          g.fillStyle = '#c8a040'; g.fillRect(x + 4, y - 1, 1, 3);
          g.globalAlpha = 0.5 * Math.max(0, e.alpha); g.fillStyle = '#b8d8ff'; g.fillRect(x - 12, y + 2, 4, 1); g.fillRect(x - 16, y + 3, 3, 1);
          g.globalAlpha = 1;
        }
        if (S.flash) { const F = S.flash, u = F.t / F.dur; g.globalAlpha = 0.8 * (u < 0.12 ? u / 0.12 : Math.max(0, 1 - (u - 0.12) / 0.88)); g.fillStyle = F.c; g.fillRect(0, 0, 320, 180); g.globalAlpha = 1; }
        if (S.fade && S.fade.k > 0) { g.globalAlpha = Math.min(1, S.fade.k); g.fillStyle = '#0a0606'; g.fillRect(0, 0, 320, 180); }
      } finally { g.restore(); }
    },
    // v156：回想的畫面：先去掉大部分顏色，再蓋一層舊紙的黃褐色，四邊一圈一圈暗下去
    memoFx(g) {
      g.save();
      try {
        g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.8; g.fillStyle = '#808080'; g.fillRect(0, 0, 320, 180);
        g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; g.fillStyle = '#e8c088'; g.fillRect(0, 0, 320, 180);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = '#24160a';
        for (let i = 0; i < 6; i++) {
          g.globalAlpha = 0.34 - i * 0.055;
          g.fillRect(0, i * 2, 320, 2); g.fillRect(0, 178 - i * 2, 320, 2); g.fillRect(i * 2, 12, 2, 156); g.fillRect(318 - i * 2, 12, 2, 156);
        }
      } finally { g.restore(); }
    },
    // v142：跪下、倒下時頭往下移了多少（說話框、符號、手上的東西跟著）
    lift(e) {
      if (e.rise214) { const u = Math.max(0, 1 - e.rise214.t / e.rise214.dur); return (e.dy || 0) + R(Seat214.dy(e.rise214.s) * u); }
      if (e.lift235) return (e.dy || 0) - e.lift235;   // v235：被人背著（鐵山七夕那一場）
      const k = Math.min(1, (e.poseT || 0) / (e.pose === 'sit' || e.pose === 'floor' ? Seat214.DUR : 0.25));
      return (e.dy || 0) + (e.pose === 'kneel' ? R(2 * k) + R(k) : e.pose === 'lie' ? R(13 * k) : e.pose === 'floor' ? R(3 * k) : e.pose === 'sit' && e.seat ? R(Seat214.dy(e.seat) * k) : 0) + (e.bend && !e.bendHead ? e.bend : 0);
    },
    // 臉上的符號：淚（兩邊眼角往下掉）、汗（額頭邊一滴往下滑）
    faceFx(g, m, x, y) {
      const f = m.e.face || 1;
      if (m.k === '淚') {
        for (const s of [-1, 1]) {
          const ph = (m.t * 1.4 + (s > 0 ? 0.5 : 0)) % 1;
          g.fillStyle = '#7cc8ff'; g.fillRect(x + s * 2 + (f < 0 ? -1 : 0), y - 12 + R(ph * 6), 1, 2);
          g.fillStyle = '#d8f0ff'; g.fillRect(x + s * 2 + (f < 0 ? -1 : 0), y - 12 + R(ph * 6), 1, 1);
        }
        return;
      }
      const yy = y - 17 + R(Math.min(1, m.t / 1.2) * 3), xx = x - 4 * f;
      g.fillStyle = '#2a4a7a'; g.fillRect(xx - 1, yy, 3, 3); g.fillRect(xx, yy - 1, 1, 1);
      g.fillStyle = '#a8dcff'; g.fillRect(xx, yy, 1, 2);
    },
    // 劍光：從上往下（或從下往上）劃一道弧
    slashFx(g, f, off) {
      const u = f.t / f.dur, head = Math.min(1, u * 2.6), fade = u < 0.4 ? 1 : Math.max(0, 1 - (u - 0.4) / 0.6), sg = f.v ? -1 : 1;
      const cx = f.x - off, cy = f.y;
      g.globalAlpha = fade;
      for (let k = 0; k <= 28; k++) {
        const s = k / 28; if (s > head) break;
        const a = (-75 + 150 * s) * Math.PI / 180 * sg, near = head - s < 0.3;
        for (const [r, c] of [[12, near ? '#ffffff' : '#d8ecff'], [11, near ? '#e8f6ff' : '#9cc8f0'], [10, '#6a9ad8']]) {
          if (r === 10 && !near) continue;
          g.fillStyle = c; g.fillRect(R(cx + Math.cos(a) * r * f.f), R(cy + Math.sin(a) * r), 1, 1);
        }
      }
      g.globalAlpha = 1;
    },
    // v184：飛出去的盤子：邊飛邊轉（正面、斜面、側面）
    dishFx(g, f, off) {
      const u = f.t / f.dur, x = R(f.x + (f.x1 - f.x) * u - off), y = R(f.y + (f.y1 - f.y) * u - Math.sin(Math.PI * u) * 12), k = Math.floor(f.t * 16) % 3;
      const P = (c, px, py, w, h) => { g.fillStyle = c; g.fillRect(x + px, y + py, w, h); };
      if (k === 0) { P('#3a3a4a', -4, -1, 9, 3); P('#f4f0e6', -3, -1, 7, 2); P('#4a78c0', -2, 0, 5, 1); }
      else if (k === 1) { P('#3a3a4a', -3, -3, 7, 7); P('#f4f0e6', -2, -2, 5, 5); P('#4a78c0', -1, -1, 3, 3); P('#f8f4ea', 0, 0, 1, 1); }
      else { P('#3a3a4a', -1, -4, 3, 9); P('#f4f0e6', 0, -3, 1, 7); P('#4a78c0', 0, -1, 1, 3); }
    },
    snowdropFx(g, f, off) {
      const LAND = 0.85, x = R(f.x - off), t = f.t, P = (c, px, py, w, h) => { g.fillStyle = c; g.fillRect(px, py, w, h); };
      if (t < 0.4) { const k = R(t / 0.4 * 3); P('#dfe8f6', x - 4, f.y0, 9, 1 + k); P('#9fb0d0', x - 3, f.y0 + 1 + k, 7, 1); if (k > 1) P('#dfe8f6', x + 6, f.y0 + 2 + R(t * 20), 1, 1); return; }
      if (t < LAND) {
        const u = (t - 0.4) / (LAND - 0.4), y = R(f.y0 + 3 + (f.y1 - f.y0 - 4) * u * u);
        P('#dfe8f6', x - 3, y - 2, 7, 4); P('#ffffff', x - 2, y - 3, 4, 2); P('#9fb0d0', x - 2, y + 2, 5, 1); for (const [a, c] of [[-5, -7], [4, -5], [-2, -11], [2, -14]]) P('#c8d4ea', x + a, y + c, 1, 1); return;
      }
      const u = t - LAND, y = f.y1;
      P('#8c9cc0', x - 7, y, 15, 1); P('#cdd9ee', x - 6, y - 1, 13, 1); P('#f4f8ff', x - 4, y - 2, 8, 1); P('#f4f8ff', x - 2, y - 3, 4, 1);
      if (u < 0.55) for (let k = 0; k < 9; k++) { const a = Math.PI * (k + 0.5) / 9, d = u * (26 + k % 3 * 10), py = R(y - 2 - Math.sin(a) * d * 0.7 + u * u * 60); if (py <= y) P(k % 2 ? '#f4f8ff' : '#b8c8e4', R(x + Math.cos(a) * d), py, k % 3 ? 1 : 2, 1); }
    },
    // v184：地上的碎盤子：剛砸到的時候往四面彈開，之後留在地上
    litterFx(g, e) {
      const x = R(e.x), y = R(e.y), out = Math.min(1, (e.t0 || 0) / 0.3);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + e.litter * 0.7, d = (4 + (k % 3) * 3) * out, px = R(x + Math.cos(a) * d), py = R(y + Math.sin(a) * d * 0.4 - 9 * (1 - out) - Math.sin(out * Math.PI) * 5);
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(px, py + 1, 2, 1);
        g.fillStyle = k % 3 === 1 ? '#4a78c0' : k % 2 ? '#d8d2c4' : '#f8f4ea'; g.fillRect(px, py, k % 3 ? 2 : 1, 1);
      }
    },
    // 身上發光：一層淡淡的光罩著人，光點往上飄
    glowFx(g, f, off) {
      const e = f.e, x = R(e.x - off + (e.dx || 0)), y = R(e.y) + Stage140.lift(e);
      const fade = Math.min(1, f.t / 0.3) * (f.t > f.dur - 0.5 ? Math.max(0, (f.dur - f.t) / 0.5) : 1), pul = 0.5 + 0.5 * Math.sin(f.t * 7);
      // v233（作者 2026-12-28）：原本是三個疊在一起的方框，看得出矩形。改成圓的，越往外越淡，邊緣用網點
      g.fillStyle = f.c;
      for (let j = -18; j <= 18; j++) for (let i = -15; i <= 15; i++) {
        const d = Math.hypot(i / 15, j / 18); if (d >= 1) continue;
        const X = x + i, Y = y - 11 + j, q = Math.floor((1 - d) * 1.7 * 3 + (BY233[(Y & 3) * 4 + (X & 3)] + 0.5) / 16) / 3;
        if (q > 0) { g.globalAlpha = fade * (0.13 + 0.1 * pul) * Math.min(1, q); g.fillRect(X, Y, 1, 1); }
      }
      for (let k = 0; k < 7; k++) {
        const ph = (f.t * 0.8 + k / 7) % 1, px = x - 8 + ((k * 37) % 17), py = y - 3 - R(ph * 24);
        g.globalAlpha = fade * (1 - ph); g.fillStyle = f.c; g.fillRect(px, py, 1, 1);
        if (k % 2) { g.fillStyle = '#ffffff'; g.fillRect(px, py - 1, 1, 1); }
      }
      g.globalAlpha = 1;
    },
    // 手上的東西（約 8×9 的小圖，(x, y) 是中心）；t：拿出來多久了（剛拿出來會閃一下）
    prop(g, k, x, y, t) {
      const P = (c, px, py, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + px, y + py, w, h); };
      switch (k) {
        case 'paper': P('#5a4a3a', -3, -4, 6, 8); P('#fbf4e0', -2, -3, 4, 6); P('#9a8a7a', -1, -2, 2, 1); P('#9a8a7a', -1, 0, 2, 1); break;
        case 'talisman': P('#6a4a10', -2, -5, 4, 10); P('#f0d050', -1, -4, 2, 8); P('#c8302a', -1, -3, 2, 1); P('#c8302a', 0, -1, 1, 3); break;
        case 'book': P('#2a1810', -3, -4, 7, 8); P('#8a4a2a', -2, -3, 5, 6); P('#e8d8b0', 2, -3, 1, 6); P('#c8a060', -1, -2, 2, 1); break;
        case 'coin': P('#6a4a10', -2, -3, 5, 5); P('#6a4a10', -3, -2, 7, 3); P('#f0c850', -1, -2, 3, 3); P('#f0c850', -2, -1, 5, 1); P('#6a4a10', 0, -1, 1, 1); P('#fff0b0', -1, -2, 1, 1); break;
        case 'flower': P('#3a6a2a', 0, -1, 1, 5); P('#4a8a3a', 1, 1, 1, 1); P('#c89020', -2, -5, 5, 4); P('#f8e070', -1, -5, 3, 4); P('#f8e070', -2, -4, 5, 2); P('#fff8d0', 0, -4, 1, 1); break;
        case 'herb': P('#5a2a1a', -3, -4, 7, 3); P('#c86a3a', -2, -4, 5, 2); P('#f0a060', -1, -4, 2, 1); P('#e8d0a0', 0, -1, 1, 4); break;
        case 'jar': P('#2a1810', -3, -4, 6, 9); P('#b8562a', -2, -3, 4, 7); P('#e8c8a0', -2, -5, 4, 1); P('#d87a4a', -1, -2, 1, 3); break;
        case 'zbell': P('#d8382e', 0, 0, 1, 2); P('#d8382e', -1, 1, 1, 1); P('#2a1810', -1, 2, 3, 1); P('#2a1810', -2, 3, 5, 4); P('#2a1810', -3, 6, 7, 3); P('#c8923a', -1, 3, 3, 4); P('#ffdc84', -1, 3, 1, 3); P('#8e5e22', 1, 3, 1, 4); P('#8e5e22', -1, 5, 3, 1); P('#e8b850', -2, 7, 5, 1); P('#fff0b0', -2, 7, 1, 1); P('#5a3a14', 0, 9, 1, 1); break;   // 鍾晚的小鐘：提在手邊，不要擋到臉
        case 'wine': P('#2a1810', -3, -5, 6, 10); P('#7a4a2a', -2, -4, 4, 8); P('#c8302a', -2, -2, 4, 3); P('#f0d080', -1, -1, 2, 1); P('#d8b080', -1, -6, 2, 1); break;
        case 'cup': P('#3a2a20', -2, -2, 5, 4); P('#f4efe4', -1, -2, 3, 3); P('#8ab070', -1, -2, 3, 1); break;
        case 'bowl':
          P('#3a3a4a', -4, -2, 9, 1); P('#f4f0e6', -4, -1, 9, 1); P('#e8e2d4', -3, 0, 7, 2); P('#4a6aa8', -3, 0, 7, 1); P('#d8a050', -3, -2, 7, 1);
          for (let i = 0; i < 3; i++) { const ph = ((t || 0) * 1.1 + i / 3) % 1; P('#f0f0f0', -2 + i * 2 + R(Math.sin(ph * 6) * 0.6), -4 - R(ph * 6)); }
          break;
        case 'plate': P('#3a3a4a', -4, -3, 9, 7); P('#f4f0e6', -3, -2, 7, 5); P('#4a78c0', -2, -1, 5, 3); P('#f8f4ea', -1, 0, 3, 1); break;
        case 'bun': P('#6a5040', -3, -2, 7, 5); P('#fbf2e2', -2, -2, 5, 4); P('#fffdf6', -1, -3, 3, 1); P('#e0cba8', -2, 1, 5, 1); break;
        case 'blade': for (let i = 0; i < 8; i++) { P('#e8f0f8', -3 + i, 3 - i); P('#7a8898', -3 + i, 4 - i); } P('#c8a040', -4, 2, 3, 1); P('#c8a040', -3, 1, 1, 3); P('#5a3a2a', -5, 4, 1, 2); break;
        case 'whisk':   // 玄塵的拂塵：木柄、金箍，一束白毛彎過去往左邊垂（人面向左的時候不會擋到臉）
          for (const [px, py] of [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [3, 6]]) { P('#9a6838', px, py); P('#4a2e18', px + 1, py); }
          P('#e8b850', 0, -1, 2, 2); P('#a87828', 1, 0);
          P('#f8fafc', -2, -4, 2, 1); P('#f8fafc', -3, -3, 4, 1); P('#f8fafc', -4, -2, 3, 1); P('#f8fafc', -5, -1, 2, 3); P('#f8fafc', -6, 1, 2, 4); P('#f8fafc', -6, 5);
          P('#c0c8dc', 0, -2); P('#c0c8dc', -2, -1); P('#c0c8dc', -3, 0, 1, 3); P('#c0c8dc', -4, 2, 1, 4); P('#8a94ac', -3, 3, 1, 1); P('#8a94ac', -5, 5, 1, 2); break;
        case 'arrow': for (let i = 0; i < 9; i++) P('#8a6a3a', -4 + i, 4 - i); P('#d0d8e0', 4, -5, 2, 1); P('#d0d8e0', 5, -4, 1, 1); P('#f0e8d8', -5, 4, 1, 1); P('#f0e8d8', -4, 5, 1, 1); P('#f0e8d8', -6, 5, 1, 1); break;
        case 'hammer': P('#7a5030', 0, -2, 1, 7); P('#2a2a34', -3, -5, 7, 4); P('#6a6a78', -2, -5, 5, 1); P('#4a4a56', -2, -4, 5, 2); break;
        case 'token': P('#4a2a10', -3, -4, 6, 8); P('#c8903a', -2, -3, 4, 6); P('#f0c870', -2, -3, 1, 1); P('#7a5020', -1, -1, 2, 2); break;
        case 'fur': P('#8a90a8', -3, -3, 7, 6); P('#f4f8ff', -2, -3, 5, 5); P('#ffffff', -1, -4, 3, 2); P('#c8d0e4', -2, 1, 4, 1); P('#ffffff', 2, -1, 2, 2); break;   // v198：一縷雪白的狐毛
        case 'fruit': P('#3a1a14', -3, -3, 6, 6); P('#f0a0a0', -2, -2, 4, 4); P('#ffd0c8', -2, -2, 1, 1); P('#d86a6a', 1, 0, 1, 1); P('#4a8a3a', 0, -4, 2, 1); break;
        case 'pole': for (let i = 0; i < 11; i++) P('#8a6034', -5 + i, 5 - i); P('#c89a5a', 4, -5, 2, 2); break;
        // v198：七夕夜用的小東西（糖葫蘆、鞋、筆、梳子、海螺、小鏡子、葉子、西瓜、糖人、針）
        case 'candy': P('#c89a5a', 0, -6, 1, 11); for (let i = 0; i < 3; i++) { P('#7a1a18', -2, -6 + i * 3, 5, 3); P('#e03a30', -1, -6 + i * 3, 3, 2); P('#ffc0a8', -1, -6 + i * 3, 1, 1); } break;
        case 'cshoes': for (const d of [0, 7]) { P('#34405e', d - 6, -1, 5, 2); P('#8a96b8', d - 6, -1, 2, 1); P('#f0e4d0', d - 5, -2, 3, 1); P('#f4f0e4', d - 6, 1, 6, 1); } break;   // 墨羽石頭上那雙棉鞋
        case 'shoe': P('#2a1810', -4, -1, 9, 4); P('#a8743e', -3, -2, 4, 4); P('#c8945a', -3, -2, 3, 1); P('#a8743e', 1, 0, 3, 2); P('#e8d0a0', -3, 2, 7, 1); break;
        case 'brush': for (let i = 0; i < 6; i++) P('#a87838', -1 + i, -i + 1); P('#e8dcc0', -2, 2, 2, 1); P('#1a1a20', -3, 3, 2, 2); break;
        case 'comb': P('#4a2c18', -4, -3, 9, 6); P('#c08a4a', -3, -2, 7, 2); for (let i = 0; i < 4; i++) P('#e0b070', -3 + i * 2, 0, 1, 3); break;
        case 'shell': P('#5a4038', -4, -3, 8, 7); P('#f4dcc8', -3, -2, 6, 5); P('#d89a88', -2, 0, 4, 1); P('#d89a88', -1, 2, 3, 1); P('#fff6ec', -2, -2, 2, 1); P('#8a5a50', 2, 1, 2, 2); break;
        case 'mirror': P('#5a3c10', -4, -5, 8, 8); P('#c8983a', -3, -5, 6, 7); P('#d4e6e0', -2, -4, 4, 5); P('#ffffff', -1, -3, 1, 2); P('#a87828', -1, 3, 2, 3); break;
        case 'leaf': P('#1e4a22', -4, -1, 8, 3); P('#5aa046', -3, -1, 6, 2); P('#a0d070', -2, -1, 3, 1); P('#3a7030', 3, -2, 2, 1); break;
        case 'melon': P('#1e4a26', -5, 1, 10, 2); P('#f0f4d8', -4, 0, 8, 1); P('#e84a48', -3, -2, 6, 2); P('#e84a48', -2, -3, 4, 1); P('#2a1614', -1, -1, 1, 1); P('#2a1614', 1, -2, 1, 1); break;
        case 'sugar': P('#d8c090', 0, 0, 1, 6); P('#8a4a10', -3, -6, 6, 7); P('#f0a030', -2, -6, 4, 3); P('#f0a030', -2, -2, 4, 2); P('#ffe0a0', -1, -5, 1, 1); break;
        case 'needle': for (let i = 0; i < 7; i++) P('#dfe8f0', -3 + i, 3 - i); P('#d8382e', 3, -4, 2, 1); P('#d8382e', 4, -3, 1, 4); P('#d8382e', 3, 1, 1, 3); break;
        case 'gourd': P('#3a1c10', -2, -6, 4, 4); P('#3a1c10', -4, -2, 8, 7); P('#c8823a', -1, -5, 2, 3); P('#c8823a', -3, -1, 6, 5); P('#f0b868', -2, -1, 2, 2); P('#c8302a', -1, -7, 2, 1); for (let i = 0; i < 9; i++) P(i < 6 ? '#8a6a5a' : '#5a4038', -4 + i, 4 - i); P('#e8dcc0', -3, 1, 6, 1); P('#b8a888', -3, 2, 6, 1); break;   // v245：陸小七師父的酒葫蘆，用布條綁著一把生鏽的飛刀
        case 'lamp': P('#2a1a10', 0, -7, 1, 2); P('#2a1a10', -2, -5, 5, 9); P('#e84a2a', -1, -4, 3, 7); P('#ffd080', 0, -3, 1, 5); break;
        default: P('#2a1a14', -3, -2, 7, 6); P('#b83a3a', -2, -1, 5, 4); P('#d85a4a', -1, -1, 3, 1); P('#2a1a14', 0, -3, 1, 1); P('#d85a4a', -1, -4, 1, 1); P('#d85a4a', 1, -4, 1, 1); break;
      }
      // 剛拿出來：右上角閃一下
      if (t != null && t > 0.1 && t < 0.55) { const a = g.globalAlpha; g.globalAlpha = a * (1 - Math.abs(t - 0.32) / 0.23); P('#ffffff', 4, -7, 1, 3); P('#ffffff', 3, -6, 3, 1); g.globalAlpha = a; }
    },
    // 小符號：! ? … ♥ 怒 ♪ zz（貼合輪廓描邊＋像素高光陰影）
    icon(g, k, x, y) {
      const P = (c, px, py, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + px, y + py, w, h); };
      if (k === '♥') {
        // 貼合愛心輪廓的描邊，不再用實心黑方塊底
        P('#2a1a14', -3, -1, 3, 1); P('#2a1a14', 1, -1, 3, 1); P('#2a1a14', 0, 0, 1, 1);
        P('#2a1a14', -4, 0, 1, 3); P('#2a1a14', 4, 0, 1, 3);
        P('#2a1a14', -3, 3, 1, 1); P('#2a1a14', 3, 3, 1, 1);
        P('#2a1a14', -2, 4, 1, 1); P('#2a1a14', 2, 4, 1, 1); P('#2a1a14', -1, 5, 3, 1);
        P('#e83a5a', -3, 0, 3, 2); P('#e83a5a', 1, 0, 3, 2);
        P('#e83a5a', -3, 2, 7, 1); P('#e83a5a', -2, 3, 5, 1); P('#e83a5a', -1, 4, 3, 1);
        P('#ffc8d4', -2, 0, 1, 1); P('#a81e38', 3, 1, 1, 2); P('#a81e38', 2, 3, 1, 1); P('#a81e38', 0, 4, 2, 1);
        return;
      }
      if (k === '怒') {
        // 對稱四折生氣青筋，帶深色底影在深淺背景都醒目
        const cross = (c, ox, oy) => {
          P(c, -3 + ox, 0 + oy, 3, 1); P(c, -1 + ox, -2 + oy, 1, 2);
          P(c, 1 + ox, 0 + oy, 3, 1); P(c, 1 + ox, -2 + oy, 1, 2);
          P(c, -3 + ox, 2 + oy, 3, 1); P(c, -1 + ox, 3 + oy, 1, 2);
          P(c, 1 + ox, 2 + oy, 3, 1); P(c, 1 + ox, 3 + oy, 1, 2);
        };
        cross('#2a1a14', 1, 1); cross('#e8302a', 0, 0);
        P('#ff8878', -2, 0); P('#ff8878', 2, 0);
        return;
      }
      if (k === '♪') {
        P('#2a1a14', 0, -2, 4, 2); P('#2a1a14', 0, 0, 3, 5); P('#2a1a14', -2, 2, 4, 4);
        P('#f8d048', 1, -1, 2, 1); P('#f8d048', 1, 0, 1, 4); P('#f8d048', -1, 3, 2, 2);
        P('#fff6b0', 1, -1, 1, 1); P('#fff6b0', -1, 3, 1, 1);
        return;
      }
      if (k === 'zz') {
        // 兩個 z（大的 4 點、小的 3 點）：先畫往右下偏一點的深色影子，再畫白色的字
        const Z = (dx, dy, n, c, o) => { P(c, dx + o, dy + o, n, 1); P(c, dx + o, dy + n - 1 + o, n, 1); for (let i = 1; i < n - 1; i++) P(c, dx + n - 1 - i + o, dy + i + o); };
        for (const [dx, dy, n] of [[-4, 1, 4], [1, -4, 3]]) { Z(dx, dy, n, '#2a1a14', 1); Z(dx, dy, n, '#e8f0ff', 0); }
        return;
      }
      P('#2a1a14', -4, -2, 9, 10); P('#fffaf0', -3, -1, 7, 8);
      P('#2a1a14', -1, 8, 2, 1); P('#fffaf0', 0, 7, 1, 1);   // 氣泡小尖角
      if (k === '!') { P('#c8302a', 0, 0, 1, 4); P('#ff8070', 0, 0, 1, 1); P('#c8302a', 0, 5, 1, 1); }
      else if (k === '?') { P('#3a5aa0', -1, 0, 3, 1); P('#3a5aa0', -2, 1, 1, 1); P('#3a5aa0', 1, 1, 1, 2); P('#3a5aa0', 0, 3, 1, 1); P('#3a5aa0', 0, 5, 1, 1); }
      else { P('#5a3a2a', -2, 3, 1, 1); P('#5a3a2a', 0, 3, 1, 1); P('#5a3a2a', 2, 3, 1, 1); }
    },
  };

  // ---------- 掛上去（load 後，等 v45view 這些層都裝好，才裝在最外層） ----------
  const install = () => {
    if (typeof Sim === 'undefined' || !Sim.draw) return;
    const d0 = Layers.below('Sim.draw', 'v140stage', Sim);
    // 演出的時候把「大堂／門前／後院／田地」切換列藏起來（#stage-wrap 加 st140on）
    let wrap = null;
    const mark = () => { wrap = wrap || document.getElementById('stage-wrap'); if (wrap && wrap.classList.contains('st140on') !== S.on) wrap.classList.toggle('st140on', S.on); };
    Layers.add('Sim.draw', 'v140stage', function (g, opts) {
      mark();
      if (!S.on) return d0.apply(this, arguments);
      if (!live() || !opts || !opts.idleWorkers) { Stage140.reset(); return d0.apply(this, arguments); }
      Stage140.tick();
      if (!S.on) return d0.apply(this, arguments);
      const V = window.View45, sc = S.scene;
      const o = Object.assign({}, opts, { idleWorkers: Stage140.list() });
      if (S.min != null) o.min = S.min;   // 演出表指定的時間（例如天還沒亮）
      // v142：畫面震動（整張畫面一起晃，邊上露出來的地方塗黑）
      const Q = S.quake;
      g.save();
      try {
        if (Q) { const a = Math.max(1, R(Q.a * (1 - Q.t / Q.dur))); g.fillStyle = '#000'; g.fillRect(0, 0, 320, 180); g.translate(R((Math.random() * 2 - 1) * a), R((Math.random() * 2 - 1) * a)); }
        if (MAP[sc]) { Stage140.drawMap(g, o); Stage140.overlay(g); return; }   // v141：桃溪村內
        const f0 = V ? V.force : null, c0 = V ? V.cast : null, fl0 = UI.floor2;
        try {
          if (V) { V.force = OUT[sc] ? sc : sc === 'f2' ? 'f2' : 'f1'; V.cast = OUT[sc] ? o.idleWorkers : null; }
          UI.floor2 = o.up2 = sc === 'f2';   // v213：還沒有二樓雅座的客棧，樓上的戲也要看得到人（以前退回大堂，人卻站在二樓的位置，整段看不到）
          d0.call(this, g, o);
        } finally { if (V) { V.force = f0; V.cast = c0; } UI.floor2 = fl0; }
        Stage140.overlay(g);
      } finally { g.restore(); }
    }, Sim);
    const de0 = Layers.below('Sim.drawEntity', 'v140stage', Sim);
    Layers.add('Sim.drawEntity', 'v140stage', function (g, e) {
      if (!e || !e.st140) return de0.apply(this, arguments);
      if (e.look && e.look.prop197) { g.save(); try { return Village141.prop197(g, e); } finally { g.restore(); } }   // v198：淡入的時候會改透明度，畫完要改回來，不然後面的人跟著變淡   // v197：放在地上的東西（art-08 的 v197festbg）
      if (e.litter != null) return Stage140.litterFx(g, e);   // v184
      if (e.look && e.look.beast157) { const f = (Village141.beast198 || {})[e.look.beast157]; if (f ? f(g, e) : Beast157.draw(g, e)) return; }   // v157：演出裡的駱駝（art-08 的 v157camel）
      if ((e.pose || e.bendT || e.rise214) && (e.moving || (e.path && e.path.length))) { e.pose = null; e.seat = null; e.rise214 = null; if (e.bendT) { e.bendT = 0; e.bend = 0; } }   // v142：一走動就站起來
      // v233：背對著畫面站著
      if (e.back233) {
        if (e.moving || (e.path && e.path.length)) e.back233 = false;
        else {
          if (e.alpha != null && e.alpha <= 0) return;
          const q = Draw64.backOf(e.look), bx = R(e.x + (e.dx || 0)), by = R(e.y + (e.dy || 0));
          g.save();
          try { if (e.alpha != null && e.alpha < 1) g.globalAlpha = e.alpha; g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(bx - 4, by - 1, 8, 2); g.drawImage(q, bx - R(q.width / 2), by - q.height); } finally { g.restore(); }
          return;
        }
      }
      const flip = e.face === -1, dx = e.dx || 0, dy = (e.dy || 0) - (e.lift235 || 0);
      // v214：坐在椅子上、盤腿坐在地上、還有起身的過渡（art-09 的 Seat214）。被挪開的人就不是坐著了
      if (e.pose === 'sit' && (!e.seat || Math.abs(e.x - e.seat.x) > 1.5 || Math.abs(e.y - e.seat.y) > 1.5)) { e.pose = null; e.seat = null; }
      if (e.pose === 'sit' || e.pose === 'floor' || e.rise214) {
        if (e.alpha != null && e.alpha <= 0) return;
        const rs = e.rise214, s = rs ? rs.s : e.pose === 'sit' ? e.seat : { x: e.x, y: e.y, gy: 1, h: 1, k: 'floor' };
        const k = rs ? Math.max(0, 1 - rs.t / rs.dur) : Math.min(1, (e.poseT || 0) / Seat214.DUR);
        g.save();
        try { g.translate(dx, dy); Seat214.draw(g, e, s, k, rs ? null : () => de0.apply(this, arguments)); } finally { g.restore(); }
        return;
      }
      if (!flip && !dx && !dy && !e.pose && !e.bend) return de0.apply(this, arguments);
      const x = R(e.x), y = R(e.y);
      g.save();
      try {
        if (dx || dy) g.translate(dx, dy);
        // v142：跪下、倒下、行禮、點頭：自己畫（照角色的圖切開、轉過來）
        if ((e.pose || e.bend) && (e.alpha == null || e.alpha > 0) && typeof getCharSprite === 'function') {
          const spr = getCharSprite(e.look, e.id), img = spr && spr.idle;
          if (img) {
            const k = Math.min(1, (e.poseT || 0) / 0.25), f = flip ? -1 : 1;
            if (e.alpha != null && e.alpha < 1) g.globalAlpha = Math.max(0, e.alpha);
            g.fillStyle = e.look.noshade ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.25)';
            if (e.pose === 'lie') {
              g.fillRect(x - (f > 0 ? 2 : 16), y - 1, 18, 2);
              g.translate(x, y - R(5 * k)); g.rotate(f * k * Math.PI / 2); if (flip) g.scale(-1, 1);
              g.drawImage(img, -6, -18);
            } else if (e.pose === 'kneel') {
              // 角色的圖：頭 0～10 列、身體 11～15 列、腳 16～17 列；跪下時腳收起來、身體壓短一列，整個人矮 3 點
              const legH = 2 - R(2 * k), bodyH = 5 - R(k), top = y - legH - bodyH - 11;
              g.fillRect(x - 5, y - 1, 10, 2);
              if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); }
              if (legH > 0) g.drawImage(img, 0, 16, 12, 2, x - 6, y - legH, 12, legH);
              g.drawImage(img, 0, 11, 12, 5, x - 6, y - legH - bodyH, 12, bodyH);
              g.drawImage(img, 0, 0, 12, 11, x - 6, top, 12, 11);
            } else {
              // 行禮：腰以上往前、往下；點頭：只有頭往下
              const cut = e.bendHead ? 8 : 10, b = e.bend || 0;
              g.fillRect(x - 4, y - 1, 8, 2);
              if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); }
              g.drawImage(img, 0, cut, 12, 18 - cut, x - 6, y - 18 + cut, 12, 18 - cut);
              g.drawImage(img, 0, 0, 12, cut, x - 6 + (e.bendHead ? 0 : (b > 1 ? 1 : 0)), y - 18 + b, 12, cut);
            }
            return;
          }
        }
        if (flip) { g.translate(x * 2, 0); g.scale(-1, 1); }
        return de0.apply(this, arguments);
      } finally { g.restore(); }
    }, Sim);
    // 畫面停住（分頁藏起來、預覽窗格關著）超過 1.5 秒：這一批動作直接做完
    setInterval(() => { try { if (S.on && S.batches.length && now() - S.lastTick > 1.5) Stage140.flushAll(); } catch (e) { Dbg.err(e); } }, 700);
  };
  if (typeof window !== 'undefined' && typeof document !== 'undefined') Boot.onLoad(() => setTimeout(install, 500));
  return Stage140;
})();
if (typeof window !== 'undefined') window.Stage140 = Stage140;

;
// ===== [v141village] 桃溪村內三張圖的背景：村口、碼頭（夜裡、白天），夜市的白天是菜市場 =====
// 用途：FLOOR_ART.mk_gate、FLOOR_ART.mk_dock（夜探用的夜景）；Village141.bg('代號@day'／'代號@night') 給客棧劇情演到村裡時用（白天的夜市畫成菜市場）
// - 2026-12-18 使用者要求：桃溪夜市改成「桃溪村內」，多村口、碼頭兩張圖；夜市白天是菜市場、晚上是夜市。
// - 夜探都在晚上，只用 FLOOR_ART 的夜景；客棧劇情（art-07 的 Stage140 換到 'mk_gate'、'market'、'mk_dock'）照時辰挑白天或夜裡。
// - 畫法用 art-04 開放的 window.BG43 和 BGX；同一張圖白天、夜裡共用一個畫法，只換顏色和燈。
const Village141 = (function () {
  const R0 = Math.round;
  const P = () => (typeof window !== 'undefined' ? window.BG43 : null);
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const sh = (c, t) => P().shade(c, t);
  // 夜裡掛著的燈：回傳給夜探的燈光表（{ x, y, c, r }）
  const lamp = (g, x, y, c, day, L) => {
    const B = P();
    rr(g, x - 1, y - 6, 1, 5, '#2a1a10');
    if (!day) B.ditherGlow(g, x, y + 2, 12, '#ffb060', 0.22);
    B.lantern(g, x, y, c, !day);
    if (!day && L) L.push({ x, y: y + 2, c: '#ffb868', r: 9 });
  };
  const sky = (g, R, day, kind) => {
    const B = P();
    if (day) {
      B.ditherGrad(g, 0, 104, ['#5a92cc', '#7eb4e0', '#b4d6ea', '#e2e6d8']);
      B.ditherGlow(g, 262, 24, 24, '#fff4c8', 0.45);
      BGX.disc(g, 262, 24, 8, '#fff9de');
      B.cloud(g, 18, 20, 60, 12, '#ffffff', '#edf4fa', '#c8d8e6');
      B.cloud(g, 150, 30, 48, 10, '#fffdf4', '#f0ece0', '#d0d8e2');
      if (kind !== 'dock') B.cloud(g, 214, 12, 40, 9, '#ffffff', '#eef2f8', '#ccd6e2');
    } else {
      B.ditherGrad(g, 0, 104, kind === 'dock' ? ['#080f28', '#111e42', '#1d325c', '#2c4c70'] : ['#0d102a', '#1c183c', '#30224a', '#4a2e4e']);
      B.stars(g, R, 46, 64, '#d8d0ff', '#ffe4a8');
      B.moon(g, kind === 'dock' ? 250 : 268, kind === 'dock' ? 24 : 22, 9, '#faf2d8', '#ffd8a8', '#2a2042');
    }
  };

  // ============================================================
  //  一、桃溪村口：石牌坊、進村的土路、老榕樹和土地公廟、茶棚、告示牌（樹、草、花跟著季節換，冬天積雪）
  // ============================================================
  // 牌坊後面看得到的村子：山、塔、屋頂、桃樹、街上的店家
  const gateFar = (q, R, ss, sn) => {
    const B = P(), wall = TOWN.wall;
    B.peaks(q, R, 100, 36, sn ? '#94a6b8' : '#7c9eae', { lit: sn ? '#c8d4e0' : '#a2c2cc', dark: sn ? '#7c90a4' : '#5e8496', mist: '#e6e4d8', mistH: 14, mistA: 0.45, count: 5, snow: sn ? sn[4] : null });
    B.foliage(q, Array.from({ length: 13 }, (_, i) => [200 + i * 11, 97 - (i % 3) * 2, 10, 8]), sn ? ['#64747c', '#8898a2', '#b0bec8', '#d4dfe8', '#f2f6fa'] : ss === 2 ? ['#54502e', '#786c38', '#9c8a42', '#beaa58', '#dcca80'] : ['#2e5240', '#3e6e48', '#568a56', '#78aa68', '#a2c886'], 6);
    farTower(q, 294, 98, 5, sn);
    B.townHouse(q, 206, 246, 112, { wall, low: 20, up: 0, rf: 13, tile: '#525a6e', beam: '#7a5a40', snow: sn, seed: 4, bays: 2, foot: 0, curl: 2 });
    B.townHouse(q, 304, 340, 112, { wall, low: 24, up: 0, rf: 14, tile: '#525a6e', beam: '#7a5a40', snow: sn, seed: 6, bays: 2, foot: 0, curl: 2 });
    B.townHouse(q, 90, 112, 112, { wall, low: 21, up: 0, rf: 13, tile: '#525a6e', beam: '#7a5a40', snow: sn, seed: 8, bays: 1, foot: 0, curl: 2 });
    // 牆裡面兩棵桃樹
    const lf = sn ? null : B.leafPal('peach', ss, true); B.bough(q, 262, 112, 48, '#5e4434', { seed: 5, leaf: lf, snow: sn, w: 5, spread: 1.2, depth: 4, size: 7 }); B.bough(q, 226, 112, 30, '#5e4434', { seed: 8, leaf: lf, snow: sn, w: 3, spread: 1.1, depth: 3, size: 6 });
    // 牌坊底下看進去的街：兩邊的店往裡面縮，路盡頭是樹和遠山
    B.foliage(q, [[152, 100, 9, 6], [168, 100, 9, 6], [160, 97, 8, 6]], sn ? ['#64747c', '#8898a2', '#b0bec8', '#d4dfe8', '#f2f6fa'] : ss === 0 ? ['#a85c76', '#cc7e96', '#e8a0b4', '#f8c4d2', '#ffe2ea'] : B.leafPal('green', ss, true), 3);
    B.street(q, 103, '#a89a86', { hz: 88, y1: 125, seed: 8, snow: sn, inside: (x, y) => Math.abs(x - 160) < 5 + (y - 103) * 1.6, worn: (x) => 1 - Math.abs(x - 160) / 24 });
    for (const [x0, x1, y, low, i] of [[144, 153, 108, 11, 1], [167, 176, 108, 11, 2], [120, 146, 118, 20, 0], [174, 200, 118, 20, 3]]) { B.townHouse(q, x0, x1, y, { wall, low, up: 0, rf: low > 12 ? 11 : 6, tile: '#525a6e', beam: '#7a5038', snow: sn, seed: i + 2, bays: low > 12 ? 2 : 1, foot: low > 12 ? 3 : 0, over: 3, inset: 4, curl: 1 }); if (low > 12) { B.planks(q, x0 + 4, y - 14, x0 + 11, y - 1, '#6e4630', { bw: 3, seed: i }); B.lattice(q, x1 - 10, y - 13, 6, 6, { c: '#6e4630' }); } else rr(q, i === 1 ? x0 + 3 : x1 - 6, y - 7, 3, 7, '#6e5240'); }
    B.clothSign(q, 149, 101, 5, 9, '#b83a2c', { seed: 2 }); B.clothSign(q, 171, 101, 5, 9, '#3a6a8e', { seed: 4 });
  };
  // 村牆：白灰牆、瓦頂、石頭牆腳、冰裂紋的漏窗
  const gateWall = (q, sn, ss) => {
    const B = P();
    for (const [x0, x1, s] of [[-4, 117, 1], [203, 326, 5]]) {
      B.plaster(q, x0, 103, x1, 122, '#ded2bc', { eave: 4, damp: 7, seed: s, brick: '#a87860' }); B.plinth(q, x0, 118, x1, 123, '#8c877c', s); B.tiles(q, x0 - 2, x1 + 2, 97, 103, TOWN.tile, { inset: 0, curl: 0, seed: s, snow: sn, pitch: 3, moss: sn ? null : '#5c6a4a' });
      for (let x = x0 + 20; x < x1 - 16; x += 40) B.lattice(q, x, 107, 11, 7, { c: '#6a5a4a', paper: sn ? '#b8c4ce' : ['#8fa87e', '#7a9c70', '#a89c68'][ss] || '#8fa87e', k: 'ice' });
    }
  };
  // 老榕樹：好幾股擰在一起的樹幹、板根、垂下來的氣根，樹幹圍一條紅布（大樹公）
  const banyan = (q, sn, ss) => {
    const B = P(), c = '#6a4e38', lo = sh(c, -0.14), hang = [];
    const leaf = sn ? ['#24402e', '#32543a', '#4c7050', '#a8bccc', '#eaf2fa'] : ss === 2 ? ['#2a4428', '#3e5c30', '#587a3a', '#7e9a4c', '#aabb6c'] : ss === 0 ? ['#22502f', '#32703a', '#4a8e44', '#70b058', '#a4d480'] : ['#1c4a30', '#2a6438', '#3e8042', '#5c9e52', '#8cc070'];
    B.foliage(q, [[8, 72, 20, 14], [34, 60, 24, 16], [66, 62, 24, 15], [92, 76, 15, 11], [50, 50, 22, 12], [18, 88, 16, 10], [78, 86, 18, 9]], leaf.map((v) => sh(v, -0.26)), 7);
    for (const p of [[[45, 112], [30, 96], [10, 84]], [[50, 110], [66, 92], [90, 82]], [[47, 106], [42, 84], [38, 62]], [[52, 104], [62, 82], [66, 64]], [[36, 101], [24, 88], [20, 74]], [[60, 98], [76, 88], [84, 74]]]) B.limb(q, p, 5, 2, lo);
    for (const [p, a, b] of [[[[26, 153], [38, 143], [44, 126]], 4, 6], [[[73, 153], [60, 143], [53, 126]], 5, 6], [[[37, 154], [43, 140], [44, 112]], 6, 7], [[[62, 154], [55, 138], [52, 108]], 6, 7], [[[49, 153], [49, 130], [48, 104]], 9, 8]]) B.limb(q, p, a, b, c);
    for (let y = 108; y < 150; y++) for (let x = 40; x < 58; x++) { const n = B.vnoise(x * 0.55 + Math.sin(y * 0.09) * 1.4, y * 0.05, 3); if (n > 0.7 && x > 42 && x < 56) rr(q, x, y, 1, 1, sh(c, -0.4)); else if (n < 0.24 && x < 50 && x > 42) rr(q, x, y, 1, 1, sh(c, 0.26)); }   // 一股一股的溝
    for (let i = 0; i < 15; i++) { const x = 13 + B.hash(i, 1, 9) * 76, y0 = 84 + B.hash(i, 2, 9) * 12, len = 18 + B.hash(i, 3, 9) * 40; if (Math.abs(x - 49) < 9) continue; hang.push([x, y0, len]); for (let k = 0; k < len && y0 + k < 150; k++) { const X = x + Math.sin(k * 0.09 + i) * 1.6; rr(q, X, y0 + k, 1, 1, k % 5 === i % 5 ? sh(c, 0.2) : sh(c, -0.08)); if (len > 48 && k > 20) rr(q, X + 1, y0 + k, 1, 1, sh(c, -0.3)); } }
    B.foliage(q, [[4, 82, 13, 9], [24, 72, 15, 10], [46, 66, 16, 11], [70, 72, 15, 10], [90, 84, 11, 8], [58, 54, 13, 8], [34, 54, 13, 8], [80, 62, 11, 7]], leaf, 4);
    for (let y = 127; y < 131; y++) for (let x = 40; x < 60; x++) { const e = Math.abs(x - 49.5) / 10; if (e < 0.98) rr(q, x, y + R0((1 - e * e) * 2), 1, 1, y === 127 ? '#e86a50' : e > 0.7 && x > 49 ? '#8a201a' : (x + y) % 5 === 0 ? '#a82a20' : '#c8382a'); } rr(q, 47, 131, 2, 7, '#c8382a'); rr(q, 51, 131, 2, 5, '#a82a20'); rr(q, 48, 130, 4, 2, '#e86a50');
    if (sn) B.snowOn(q, sn, { x0: 0, x1: 108, y1: 100, d: 3, seed: 3 });
  };
  // 土地公廟：石頭砌的小廟，翹脊瓦頂，裡面坐著土地公；門口有香爐、供桌
  const shrine = (q, x, y, sn) => {
    const B = P(), st = '#a09a8e'; rr(q, x - 13, y, 28, 1, 'rgba(8,6,12,0.3)');
    B.plinth(q, x - 13, y - 4, x + 14, y + 1, st, 3); rr(q, x - 13, y - 4, 27, 1, sh(st, 0.3));
    B.plaster(q, x - 10, y - 21, x + 11, y - 4, '#b04a38', { eave: 3, damp: 0, seed: 4 }); for (const px of [x - 11, x + 8]) B.planks(q, px, y - 21, px + 4, y - 4, st, { bw: 4, seed: px, eave: 3 });
    rr(q, x - 6, y - 18, 13, 14, '#2a1614'); rr(q, x - 5, y - 17, 11, 12, '#4a221a'); B.rows(q, x - 3, y - 15, ['..www..', '.wsssw.', '.sosos.', '.wwwww.', 'yrwwwry', 'yrrwrry', 'yyrrryy', '.yyyyy.'], { w: '#f4efe4', s: '#e8b48c', o: '#2a1a14', r: '#c8402c', y: '#e0a840' });
    for (const px of [x - 7, x + 7]) { rr(q, px, y - 17, 1, 11, '#d83a2a'); }
    B.tiles(q, x - 16, x + 17, y - 30, y - 21, '#8e4636', { inset: 6, curl: 3, pitch: 3, seed: 2, snow: sn }); B.ball(q, x, y - 33, 1, '#f0c050');
    rr(q, x - 4, y - 2, 9, 1, '#6a5a50'); rr(q, x - 3, y - 6, 7, 4, '#8a7a5c'); rr(q, x - 3, y - 6, 7, 1, '#c8b488'); rr(q, x - 3, y - 2, 1, 1, '#5a4c3a'); rr(q, x + 3, y - 2, 1, 1, '#5a4c3a'); for (const dx of [-1, 1]) { rr(q, x + dx, y - 10, 1, 4, '#c8a068'); rr(q, x + dx, y - 11, 1, 1, '#ff8a50'); }
  };
  // 告示牌：有小瓦頂的木牌，貼著幾張官府的告示（有的捲了角）
  const board = (q, x, sn) => {
    const B = P(), c = '#7a5234';
    for (const px of [x - 14, x + 11]) { B.pile(q, px, 112, 142, 3, c); rr(q, px - 1, 140, 5, 2, '#8c877c'); }
    B.planks(q, x - 11, 116, x + 11, 134, '#9a7046', { bw: 5, horiz: 1, seed: 5, eave: 3 }); rr(q, x - 12, 134, 24, 1, sh(c, -0.4));
    for (const [px, py, pw, ph, s] of [[x - 9, 119, 8, 11, 1], [x + 1, 118, 9, 8, 0], [x + 2, 127, 7, 6, 1]]) { rr(q, px + 1, py + 1, pw, ph, 'rgba(30,16,8,0.4)'); rr(q, px, py, pw, ph, '#efe4c6'); rr(q, px, py, pw, 1, '#fbf4de'); for (let yy = py + 2; yy < py + ph - 2; yy += 2) rr(q, px + 1, yy, pw - 2 - ((yy + px) & 1), 1, '#9c8e78'); if (s) rr(q, px + pw - 3, py + ph - 3, 2, 2, '#c8382a'); rr(q, px + pw - 1, py + ph - 1, 1, 1, '#b8a888'); }
    B.tiles(q, x - 19, x + 19, 106, 113, TOWN.tile, { inset: 5, curl: 2, pitch: 3, seed: 7, snow: sn }); rr(q, x - 12, 138, 24, 1, 'rgba(8,6,12,0.2)');
  };
  // 茶棚：茅草頂、竹竿柱子、桌椅、爐子上燒著水，簷下掛布簾
  const teaShed = (q, x, sn, day) => {
    const B = P(), pole = '#7e5c36', wd = '#94683c';
    B.planks(q, x - 24, 120, x + 24, 142, '#6e5034', { bw: 4, seed: 9, eave: 8, tone: () => -0.06 }); rr(q, x - 13, 128, 26, 1, '#a07848'); rr(q, x - 13, 129, 26, 1, '#4a3420');   // 後面的木板和放茶罐的架子
    for (const [dx, c, h] of [[-11, '#5a7a6a', 4], [-5, '#8a5a3a', 5], [1, '#4a6a86', 4], [7, '#7a4a34', 5]]) { rr(q, x + dx, 128 - h, 4, h, c); rr(q, x + dx, 128 - h, 1, h, sh(c, 0.3)); rr(q, x + dx + 1, 127 - h, 2, 1, '#c83a2a'); }
    for (const px of [x - 30, x + 28]) { B.pile(q, px, 116, 156, 3, pole); for (let y = 122; y < 154; y += 9) rr(q, px, y, 3, 1, sh(pole, -0.36)); rr(q, px - 1, 155, 6, 1, 'rgba(8,6,12,0.3)'); }
    // 爐子和大鐵壺（右後）、桌子、兩條長凳
{ const f = x - 25; rr(q, f, 137, 11, 8, '#8a5a44'); rr(q, f, 137, 11, 1, '#b88468'); rr(q, f, 137, 1, 8, '#a87058'); rr(q, f + 10, 137, 1, 8, '#5e3a2c'); rr(q, f + 3, 140, 5, 4, day ? '#6a2a1a' : '#ff9a40'); rr(q, f + 4, 141, 3, 2, day ? '#e87a34' : '#fff0a8'); B.ball(q, f + 5, 134, 4, '#5a5a66', { ry: 3 }); rr(q, f + 9, 133, 2, 1, '#5a5a66'); rr(q, f + 11, 132, 1, 1, '#5a5a66'); rr(q, f + 3, 129, 5, 1, '#7c7c88'); rr(q, f + 2, 130, 1, 2, '#7c7c88'); rr(q, f + 8, 130, 1, 2, '#7c7c88'); }
    B.bench(q, x - 28, 152, 13, 4, wd); B.bench(q, x + 16, 152, 13, 4, wd); B.bench(q, x - 22, 144, 45, 9, '#9c7044', { d: 3, leg: 3 });
    B.ball(q, x - 2, 140, 3, '#6a4a3a', { ry: 2 }); rr(q, x + 2, 139, 2, 1, '#6a4a3a'); rr(q, x - 3, 137, 2, 1, '#8a6a54'); rr(q, x - 6, 138, 1, 3, '#6a4a3a');
    for (const px of [x - 9, x + 8, x + 14]) { rr(q, px, 142, 4, 1, '#f6f2e8'); rr(q, px, 143, 4, 1, '#c8d0d4'); rr(q, px + 1, 144, 2, 1, '#9aa4ac'); }
    B.thatch(q, x - 39, x + 39, 108, 119, '#c2a262', { seed: 3, inset: 9, snow: sn }); rr(q, x - 28, 107, 56, 1, '#8a6c3a'); rr(q, x - 28, 106, 56, 1, sn ? sn[4] : '#d8bc7c');
    B.clothSign(q, x + 18, 121, 13, 17, '#e6dabc', { glyph: '茶', ink: '#5a3420', band: '#b83a2c', seed: 5, tail: 2 });
  };
  const gate = (g0, R, day, o = {}) => {
    const B = P(), g = B.sheet(), L = [], ss = o.season || 0, sn = o.snow ? B.snowPal(true) : null;
    // 天
    if (day) {
      B.ditherGrad(g, 0, 104, sn ? ['#8c9eb4', '#a6b6c8', '#c4ced8', '#e6e6e2'] : ss === 2 ? ['#4682c0', '#72aada', '#b2d4e4', '#f2e8ce'] : ['#4c8ac8', '#78b2de', '#aed4e8', '#e8ead6']);
      if (!sn) { B.ditherGlow(g, 246, 26, 26, '#fff4c8', 0.45); BGX.disc(g, 246, 26, 8, '#fff9de'); }
      const c = sn ? ['#dfe6ee', '#c6d0dc', '#a8b6c6'] : ['#ffffff', '#eaf2f8', '#c4d6e4']; B.cloud(g, 88, 14, 62, 12, c[0], c[1], c[2]); B.cloud(g, 196, 40, 44, 8, c[0], c[1], c[2]); B.cloud(g, 278, 12, 40, 8, c[0], c[1], c[2]);
    } else { B.ditherGrad(g, 0, 104, ['#0b0f28', '#171a3e', '#28264e', '#443252']); B.stars(g, R, 46, 62, '#d8d8ff', '#ffe4a8'); B.moon(g, 268, 22, 9, '#faf2d8', '#ffd8a8', '#2a2042'); }
    const grass = B.grassPal(ss, true), cx = (y) => 160 + Math.sin((y - 122) * 0.055) * 5, hw = (y) => 21 + (y - 122) * 0.74;
    const far = B.sheet((q) => gateFar(q, R, ss, sn)), mid = B.sheet((q) => gateWall(q, sn, ss));
    const ground = B.sheet((q) => {
      const tea = (x, y) => Math.max(0, 1 - Math.hypot((x - 272) / 52, (y - 154) / 20)), sh0 = (x, y) => Math.max(0, 1 - Math.hypot((x - 74) / 46, (y - 154) / 13));
      B.earth(q, 121, '#a08a66', { hz: 76, seed: 4, snow: sn, grass, stones: 22, tufts: 70,
        road: (x, y) => Math.max(1.12 - Math.pow(Math.abs(x - cx(y)) / hw(y), 2.4) * 0.7, tea(x, y) * 0.9, sh0(x, y) * 0.8), rut: (x, y) => { const a = Math.abs(Math.abs(x - cx(y)) - hw(y) * 0.4) / hw(y); return a < 0.035 ? -1 : a < 0.07 ? 0.5 : 0; },
        lawn: (x, y) => Math.min(0.86, 0.12 + Math.max(0, (Math.abs(x - cx(y)) - hw(y) * 0.92) / 46) - Math.max(tea(x, y), sh0(x, y)) * 0.7), tone: (x, y) => (y < 126 ? -0.16 : 0) - Math.max(0, 1 - Math.hypot((x - 46) / 62, (y - 154) / 14)) * 0.18,
        drop: ss === 0 ? ['#f8b8cc', '#ffdce6', '#f09cb8'] : ss === 2 ? ['#d8a040', '#c87a34', '#a8903c'] : null, dropN: ss === 0 ? 60 : 44 });
      if (ss === 0 || ss === 1) for (let i = 0; i < 16; i++) { const x = i % 2 ? 214 + B.hash(i, 1, 6) * 100 : 4 + B.hash(i, 1, 6) * 90, y = 128 + B.hash(i, 2, 6) * 46; if (Math.abs(x - cx(y)) > hw(y) + 4 && !(x > 236 && y < 160)) { rr(q, x, y, 1, 2, grass[1]); rr(q, x - 1, y - 1, 3, 1, ['#fff4e0', '#f4c850', '#c8a0e8'][i % 3]); rr(q, x, y - 2, 1, 1, ['#fff4e0', '#f4c850', '#c8a0e8'][i % 3]); rr(q, x, y - 1, 1, 1, '#e8a030'); } }
    });
    const near = B.sheet((q) => {
      // 石牌坊：柱子補木紋，腳邊是抱鼓石
      B.archway(q, 160, 128, 92, 64, '#b83228', '#3a4460', '桃溪村');
      for (const px of [114, 199]) { B.planks(q, px, 76, px + 7, 122, '#b03428', { bw: 7, seed: px, eave: 7, tone: (x) => (x - px < 2 ? 0.12 : x - px > 4 ? -0.16 : 0) }); for (const y of [80, 118]) { rr(q, px, y, 7, 1, '#e8be58'); rr(q, px, y + 1, 7, 1, '#8e6420'); } B.plinth(q, px - 4, 121, px + 11, 129, '#a09c92', px); B.ball(q, px + 3, 119, 4, '#aaa69c'); rr(q, px + 2, 118, 3, 3, '#7c7970'); rr(q, px - 4, 121, 15, 1, '#d0ccc0'); rr(q, px - 4, 129, 16, 1, 'rgba(8,6,12,0.35)'); }
      if (sn) B.snowOn(q, sn, { x0: 96, x1: 226, y1: 74, d: 4, seed: 6 });
      // 界碑
      B.crag(q, { x0: 101, x1: 111, y0: 115, y1: 134, inside: (x, y) => x >= 102 && x < 110 && y > 116 + (x < 104 || x > 107 ? 1 : 0), pal: B.rampOf('#a29d92'), cw: 7, ch: 9, skew: 0.2, seed: 3, rim: 0.4 }); rr(q, 105, 120, 2, 8, '#7a4034'); rr(q, 100, 133, 13, 2, '#6e6a62'); if (sn) rr(q, 102, 116, 8, 2, sn[4]);
      banyan(q, sn, ss); shrine(q, 84, 146, sn);
      // 石凳
      B.crag(q, { x0: 15, x1: 44, y0: 159, y1: 164, inside: (x, y) => x > 15 && x < 43 && y >= 160 && y < 164, pal: B.rampOf('#a8a296'), cw: 14, ch: 5, skew: 0, seed: 5, rim: 0.5 }); rr(q, 16, 160, 27, 1, sn ? sn[4] : '#cfcabc'); if (sn) { rr(q, 16, 159, 27, 1, sn[4]); rr(q, 17, 161, 22, 1, sn[2]); } for (const x of [18, 37]) { rr(q, x, 164, 4, 4, '#7e796e'); rr(q, x, 164, 1, 4, '#a8a296'); } rr(q, 17, 168, 27, 1, 'rgba(8,6,12,0.3)');
      board(q, 222, sn); teaShed(q, 276, sn, day);
      B.rock(q, 302, 171, 17, 9, '#8f897e'); B.rock(q, 313, 173, 10, 6, '#857f75'); B.rock(q, 9, 177, 16, 8, '#8f897e'); if (sn) { B.snowOn(q, sn, { x0: 293, x1: 320, y0: 158, d: 2 }); B.snowOn(q, sn, { x0: 0, x1: 18, y0: 166, d: 2 }); }
      for (const [x, y] of [[292, 172], [308, 174], [18, 177], [2, 178], [99, 135], [113, 135]]) B.tuft(q, x, y, 5, grass, x, sn);
    });
    if (day) {
      B.paste(g, far, mid, ground, near); lamp(g, 126, 78, '#d8422e', true); lamp(g, 194, 78, '#d8422e', true); B.paste(g0, g);
      return { L, fx: [] };
    }
    const W = '#ffb868', lit = (c, amb, lamps) => B.nightfall(c, { amb, lamps });
    const M = '#9cb0f0'; lit(far, '#4e5886', [[250, 58, 74, 0.34, M], [296, 74, 34, 0.4, M], [160, 112, 30, 0.75, W], [126, 80, 26, 0.5, W], [194, 80, 26, 0.5, W]]);
    { const q = far; for (const [x, y, w, h] of [[136, 105, 6, 6], [190, 105, 6, 6]]) B.lattice(q, x, y, w, h, { c: '#4a2e1c', lit: 1 }); for (const [x, y] of [[147, 102], [171, 102], [293, 69], [226, 100], [234, 100], [312, 98]]) rr(q, x, y, 2, 3, '#ffcf70'); }
    lit(mid, '#525c88', [[126, 104, 30, 0.6, W], [194, 104, 30, 0.6, W], [84, 124, 24, 0.6, W], [276, 120, 40, 0.6, W]]);
    lit(ground, '#525c86', [[160, 126, 46, 0.6, W], [126, 136, 34, 0.55, W], [194, 136, 34, 0.55, W], [84, 150, 28, 0.8, W], [276, 150, 50, 0.95, W]]);
    lit(near, '#5c6698', [[92, 44, 84, 0.5, M], [214, 58, 60, 0.4, M], [160, 74, 40, 0.55, W], [126, 80, 34, 0.9, W], [194, 80, 34, 0.9, W], [84, 134, 30, 1.0, W], [276, 130, 50, 1.2, W], [257, 141, 16, 0.7, '#ff9040']]);
    B.paste(g, far, mid, ground, near); Glyph201.plaque(g, 160, 65, '桃溪村', { flat: 1, gold: ['#d8a850', '#a47a38', '#6a4c26'], ink: ['#ffe8a8', '#e0b050'] });
    lamp(g, 126, 78, '#e0422e', false, L); lamp(g, 194, 78, '#e0422e', false, L); lamp(g, 276, 124, '#f4a836', false, L); L.push({ x: 84, y: 134, c: '#ffa850', r: 7 }); B.ditherGlow(g, 84, 134, 10, '#ffb060', 0.26); rr(g, 83, 135, 1, 1, '#ffb060'); rr(g, 85, 135, 1, 1, '#ffb060'); B.paste(g0, g);
    return { L, fx: ['fireflies', 'lights'] };
  };

  // ============================================================
  //  二、桃溪碼頭：木棧道、繫船柱、漁船、晾網架、貨棧
  // ============================================================
  // 烏篷船（側面）：x 船中、y 吃水線、w 船長；連倒影一起畫（v235）。lampOn 是船頭掛著漁燈
  const boat = (g, x, y, w, day, L, lampOn, o = {}) => {
    const half = w / 2, post = day ? '#5a3a20' : '#22160e';
    P().onWater(g, y, (q) => {
      P().sampan(q, x, y, w, { c: day ? o.c || '#8a6038' : '#402c1c', mat: day ? '#6a5a3e' : '#2a241e', dir: o.dir || 1, seed: o.seed || x, snow: o.snow, lit: !day && lampOn });
      if (lampOn) { rr(q, x - half + 6, y - 28, 1, 20, post); rr(q, x - half + 6, y - 28, 6, 1, sh(post, 0.2)); lamp(q, x - half + 11, y - 22, '#f4a836', day, L); }
    }, { h: Math.min(26, 181 - y), a: day ? 0.5 : 0.62, tint: day ? '#35607c' : '#101c34', ta: 0.4, seed: x });
    for (let i = -half + 5; i < half - 3; i += 5 + (i & 3)) { g.save(); g.globalAlpha = day ? 0.6 : 0.4; rr(g, x + i, y + 1 + (i & 1), 4, 1, day ? '#d4ecf6' : '#7ea8cc'); g.restore(); }   // 船邊的水紋
    if (!day && lampOn) { g.save(); for (let k = 2; k < 18; k += 2) { g.globalAlpha = 0.42 - k * 0.018; rr(g, x - half + 9 + Math.sin(k * 1.7) * 2, y + k, 5 - (k > 10 ? 2 : 0), 1, '#ffc070'); } g.restore(); }
  };
  // o.snow：下過雪的碼頭（臘月的劇情用，art-08 的 dock_snow）
  const dock = (g, R, day, o = {}) => {
    const B = P(), L = [], sn = o.snow ? B.snowPal(day) : null;
    // 天：白天跟其他地方不同的雲，雪天灰一點
    if (day) {
      B.ditherGrad(g, 0, 96, sn ? ['#8ea2ba', '#a8b8ca', '#c8d2dc', '#e6e6e2'] : ['#4f88c4', '#74aedc', '#acd4ea', '#e6ead8']);
      if (!sn) { B.ditherGlow(g, 250, 26, 26, '#fff4c8', 0.45); BGX.disc(g, 250, 26, 7, '#fff9de'); }
      B.cloud(g, 66, 26, 70, 13, sn ? '#dfe6ee' : '#ffffff', sn ? '#c6d0dc' : '#eaf2f8', sn ? '#a8b6c6' : '#bfd2e2'); B.cloud(g, 150, 13, 38, 7, sn ? '#d8e0ea' : '#ffffff', sn ? '#c2ccd8' : '#eef4f8', sn ? '#aab8c8' : '#ccdae6'); B.cloud(g, 288, 44, 52, 9, sn ? '#dfe6ee' : '#fffdf4', sn ? '#c6d0dc' : '#f0eee4', sn ? '#a8b6c6' : '#ccd8e2');
    } else sky(g, R, false, 'dock');
    // 對岸：兩層遠山、一排樹、幾戶人家，山腳有霧
    B.peaks(g, R, 84, 34, day ? (sn ? '#94a6b8' : '#86aabe') : '#1c2d4c', day
      ? { lit: sn ? '#c4d0dc' : '#a8c8d6', dark: sn ? '#7c90a4' : '#6a92a8', mist: '#e8e8de', mistH: 14, mistA: 0.5, count: 4, snow: sn ? sn[4] : null } : { lit: '#2c4164', dark: '#13203a', mist: '#3e5a80', mistH: 10, mistA: 0.3, count: 4, snow: sn ? sn[2] : null });
    B.peaks(g, R, 88, 17, day ? (sn ? '#7c90a0' : '#5e8c86') : '#142238', day
      ? { lit: sn ? '#aebcc8' : '#7eae98', dark: sn ? '#687c8e' : '#466f6e', mist: '#dfe6dc', mistH: 8, mistA: 0.4, count: 6, trees: !sn, snow: sn ? sn[3] : null } : { lit: '#1e3250', dark: '#0e182a', mist: '#34507a', mistH: 8, mistA: 0.3, count: 6, trees: !sn, snow: sn ? sn[1] : null });
    B.farShore(g, 91, { day, snow: sn, season: o.season, seed: 4, houses: [[40, 15, 8], [94, 13, 7], [116, 17, 9], [186, 14, 8], [236, 16, 9], [258, 12, 7]], tower: 212 });
    // 水面，對岸和天色都倒映在裡面
    B.lake(g, R, 92, 141, day ? (sn ? '#9ab0c2' : '#86bcd2') : '#24446c', day ? (sn ? '#4e6a80' : '#38708e') : '#0f1f3a', { mid: day ? (sn ? '#74909f' : '#5796b2') : '#182f52', lit: day ? (sn ? null : { x: 250, c: '#fdfbe4', w: 9 }) : { x: 250, c: '#f4ecc8', w: 7 }, seed: 6 });
    B.flip(g, 92, 24, { a: 0.62, tint: day ? '#4c86a2' : '#12233e', ta: 0.34, seed: 3 });
    if (!day) { B.mistBand(g, 84, 98, '#5a82a8', 0.24, 'bell'); g.save(); for (const hx of [44, 121, 191, 242]) for (let k = 0; k < 8; k++) { g.globalAlpha = 0.5 - k * 0.05; rr(g, hx + Math.sin(k * 1.4 + hx) * 1.5, 94 + k * 2, Math.max(1, 4 - k * 0.4), 1, '#f0ba60'); } g.restore(); }
    const wood = day ? '#8e6a42' : '#3e2d1f';
    // 對面那艘小一點的船
    boat(g, 162, 118, 50, day, L, !day, { snow: sn, dir: -1, c: '#7a5a3c' });
    // 右邊伸進水裡的棧橋：橋面、欄杆、木樁
    B.onWater(g, 131, (q) => {
      for (let x = 230; x < 322; x += 15) { B.pile(q, x, 119, 131, 3, sh(wood, -0.24), { moss: day ? '#5a7a4c' : '#1e2e28' }); BGX.line(q, x + 2, 122, x + 13, 129, sh(wood, -0.42)); }
      B.deck(q, 114, wood, { y1: 119, x0: 222, x1: 320, hz: 70, vx: 210, bw: 11, seed: 8, lip: false, snow: sn });
      rr(q, 222, 119, 98, 1, sh(wood, 0.24)); rr(q, 222, 120, 98, 2, sh(wood, -0.2)); rr(q, 222, 122, 98, 1, sh(wood, -0.5)); for (let x = 226; x < 320; x += 15) rr(q, x, 120, 1, 1, day ? '#d8c8a0' : '#6a5a44');
      B.railing(q, 224, 114, 320, 114, sh(wood, -0.06), { gap: 15, h: 9 }); if (sn) for (let x = 224; x < 320; x++) if (B.hash(x, 2, 6) > 0.2) rr(q, x, 104, 1, 1, sn[4]);
    }, { h: 12, a: 0.5, tint: day ? '#35607c' : '#101c34' });
    boat(g, 272, 134, 62, day, L, true, { snow: sn, c: '#80583a' });
    boat(g, 86, 136, 70, day, L, true, { snow: sn });
    // 我們站的木棧道
    B.deck(g, 138, wood, { seed: 3, snow: sn, tone: (x, y) => (day ? 0.04 : -0.05) - (x < 60 && y < 150 ? 0.12 : 0) });
    // 繫船柱：粗木樁，頂上箍鐵，纜繩繞兩圈垂到船上
    for (const [x, bx, by] of [[56, 66, 126], [140, 158, 113], [246, 254, 125]]) {
      const rp = day ? '#c8ac78' : '#5e4e36';
      for (let i = 0; i <= 14; i++) { const t = i / 14, X = x + 2 + (bx - x - 2) * t, Y = 135 + (by - 135) * t + Math.sin(t * Math.PI) * 4; rr(g, X, Y, 1, 1, i % 2 ? rp : sh(rp, -0.25)); }
      B.pile(g, x - 3, 131, 143, 7, day ? '#7a5c3c' : '#33261c'); rr(g, x - 3, 130, 7, 1, day ? '#b8946a' : '#564434'); rr(g, x - 3, 131, 7, 1, day ? '#8a8a90' : '#44444c'); rr(g, x - 4, 135, 9, 1, rp); rr(g, x - 4, 136, 9, 1, sh(rp, -0.3)); rr(g, x - 4, 137, 9, 1, rp); if (sn) { rr(g, x - 3, 128, 7, 2, sn[4]); rr(g, x - 3, 130, 7, 1, sn[2]); }
      g.fillStyle = 'rgba(8,6,12,0.3)'; g.fillRect(x - 3, 143, 11, 1);
    }
    // 左邊的貨棧：兩層樓、瓦頂、樓上堆貨的窗、吊貨的木架
    const wall = day ? '#d8cbb2' : '#383444', beam = day ? '#6a4628' : '#2a1c14', tile = day ? '#4c5262' : '#1f2330';
    B.plaster(g, -2, 58, 43, 92, wall, { seed: 4, brick: day ? '#a8745a' : '#3e2e30', damp: 3 });
    for (const x of [0, 21, 40]) { B.planks(g, x, 58, x + 3, 92, beam, { bw: 3, seed: x, eave: 4 }); } B.planks(g, -2, 60, 43, 63, beam, { bw: 3, horiz: 1, seed: 5, eave: 0 }); B.planks(g, -2, 86, 43, 89, beam, { bw: 3, horiz: 1, seed: 6, eave: 0 });
    B.lattice(g, 6, 68, 12, 13, { c: beam, paper: day ? '#cfc09a' : '#4a4450', k: 'bar' }); B.lattice(g, 26, 68, 12, 13, { c: beam, lit: !day, k: 'grid' });
    B.tiles(g, -20, 53, 34, 58, tile, { inset: 9, seed: 3, snow: sn, dir: -1 });
    B.planks(g, -2, 98, 43, 134, day ? '#8a6440' : '#33251a', { bw: 5, seed: 9, eave: 4 }); B.plinth(g, -2, 133, 44, 141, day ? '#8c877c' : '#3c3a40', 5); rr(g, 41, 98, 2, 36, sh(beam, -0.2));
    B.doors(g, 8, 111, 22, 29, day ? '#6e4426' : '#2c1c14', { open: day ? 0.75 : 0, lit: 0, seed: 3 });
    if (day) { B.crate(g, 13, 139, 8, 7, '#8a6840'); B.jar(g, 25, 139, 3, '#6a4434'); }
    B.tiles(g, -16, 50, 90, 98, tile, { inset: 4, seed: 7, snow: sn, dir: -1, curl: 1 });
    Glyph201.plaque(g, 19, 96, '貨棧', day ? {} : { gold: ['#c8a050', '#8a6a34', '#5a4420'], ink: ['#e8c878', '#b08c48'] });
    B.limb(g, [[42, 66], [56, 64]], 3, 2, beam); BGX.line(g, 43, 74, 52, 66, beam); rr(g, 53, 66, 3, 3, day ? '#8a8a90' : '#4a4a54'); for (let y = 69; y < 88; y++) rr(g, 54, y, 1, 1, y & 1 ? (day ? '#c8ac78' : '#5e4e36') : (day ? '#9a7c4e' : '#443824')); rr(g, 53, 88, 3, 1, day ? '#5a5a62' : '#2e2e36'); rr(g, 55, 89, 1, 2, day ? '#5a5a62' : '#2e2e36');
    lamp(g, 37, 107, '#e0422e', day, L);
    // 木箱、竹簍、酒罈
    const cr = day ? '#a47c4a' : '#43301f';
    B.crate(g, 48, 143, 10, 8, cr, { d: 3, snow: sn, seed: 2 }); B.crate(g, 44, 155, 13, 11, cr, { d: 4, rope: 1, snow: sn, seed: 5 }); B.crate(g, 57, 155, 11, 9, sh(cr, -0.08), { d: 4, snow: sn, seed: 9 });
    const bk = day ? '#bc9850' : '#50402a', fish = (q, x, y, r) => { for (let i = 0; i < 4; i++) { rr(q, x - r + 1 + i * 2, y - 1 - (i & 1), 4, 1, day ? '#c8d4da' : '#5c6a7a'); rr(q, x - r + 1 + i * 2, y - (i & 1), 3, 1, day ? '#8ea2ae' : '#445060'); } };
    B.basket(g, 9, 162, 6, bk, { h: 8, fill: fish }); B.basket(g, 23, 164, 6, sh(bk, -0.08), { h: 8, fill: fish });
    B.jar(g, 73, 158, 4, day ? '#7e4e36' : '#33221a', { h: 10 }); B.jar(g, 82, 160, 4, day ? '#6a4434' : '#2c1e18', { h: 11 });
    // 右邊：晾著的漁網、堆著的網、魚簍、繩圈
    const net = day ? '#5c7466' : '#2a3834', nh = sh(net, 0.3), pol = day ? '#7a5a38' : '#30241a';
    B.limb(g, [[288, 160], [290, 112]], 2, 2, pol); B.limb(g, [[318, 163], [317, 110]], 2, 2, pol); B.limb(g, [[284, 114], [322, 111]], 2, 2, sh(pol, 0.1)); if (sn) for (let x = 285; x < 320; x++) if (B.hash(x, 1, 3) > 0.2) rr(g, x, 111 - (x - 285) * 0.08, 1, 1, sn[4]);
    for (let x = 290; x < 317; x++) { const u = (x - 290) / 27, bot = 134 + Math.sin(u * Math.PI) * 13 + Math.sin(u * 9) * 2; for (let y = 114; y < bot; y++) { const k = (x + y) % 4, j = (x - y + 400) % 4; if (k === 0 || j === 0) rr(g, x, y, 1, 1, k === 0 && j === 0 ? nh : net); } if (x % 4 === 0) rr(g, x, bot, 2, 2, day ? '#d8a848' : '#6a5228'); }
    for (let y = 159; y < 175; y++) for (let x = 278; x < 320; x++) { const u = (x - 300) / 21, v = (y - 174) / 14, d = u * u + v * v + (B.vnoise(x * 0.2, y * 0.3, 4) - 0.5) * 0.3; if (d < 1 && v <= 0.02) { const m = (x + y) % 3 === 0 || (x - y + 300) % 3 === 0; rr(g, x, y, 1, 1, m ? sh(net, 0.22 - v * 0.2 - u * 0.12 + (d > 0.75 ? 0.16 : 0)) : sh(net, -0.42)); } }
    for (const [x, y] of [[286, 167], [294, 163], [302, 168], [309, 164], [291, 171], [313, 170]]) { rr(g, x, y, 2, 2, day ? '#dcae4c' : '#7a5e2c'); rr(g, x, y, 1, 1, day ? '#f8dc90' : '#a88844'); }
    B.basket(g, 268, 171, 6, bk, { h: 10 });
    for (let k = 0; k < 4; k++) { const rx = 10 - k * 2, ry = 3.4 - k * 0.7, c0 = day ? '#cdb07c' : '#5e4e36'; for (let a = 0; a < 6.28; a += 0.09) rr(g, 236 + Math.cos(a) * rx, 172 - k + Math.sin(a) * ry, 1, 1, (Math.floor(a * 6) + k) % 2 ? c0 : sh(c0, -0.24)); }
    // 燈柱：橫桿兩頭各一盞
    B.pile(g, 200, 104, 143, 3, day ? '#6a4628' : '#2a1c14'); rr(g, 194, 106, 15, 2, day ? '#5a3a20' : '#22160e'); rr(g, 194, 106, 15, 1, day ? '#8a6038' : '#3e2c1e'); BGX.line(g, 197, 111, 200, 108, day ? '#5a3a20' : '#22160e'); BGX.line(g, 206, 111, 203, 108, day ? '#5a3a20' : '#22160e'); rr(g, 199, 102, 5, 2, day ? '#8a6038' : '#3e2c1e'); if (sn) { rr(g, 199, 101, 5, 1, sn[4]); rr(g, 194, 105, 5, 1, sn[4]); rr(g, 204, 105, 5, 1, sn[4]); }
    g.fillStyle = 'rgba(8,6,12,0.3)'; g.fillRect(199, 143, 8, 1);
    lamp(g, 196, 113, '#e0422e', day, L); lamp(g, 206, 113, '#f4a836', day, L);
    // 右上角垂下來的柳條（冬天只剩枝子）
    B.limb(g, [[324, -3], [306, 3], [284, 1]], 4, 1, day ? '#5a4630' : '#1c1610');
    for (let i = 0; i < 17; i++) { const x0 = 284 + i * 2.2, n = 14 + B.hash(i, 1, 3) * 28 + i * 0.9; for (let k = 0; k < n; k++) { const x = R0(x0 + Math.sin(k * 0.13 + i) * 1.6), y = k - 1 + R0(B.hash(i, 4, 3) * 3); if (sn) { if (k % 2) rr(g, x, y, 1, 1, k % 5 ? (day ? '#6a5a48' : '#2a2420') : sn[3]); } else { const lf = !day ? ['#12241e', '#1a3228', '#264634', '#345a42'] : o.season === 2 ? ['#7a6a30', '#9a8a3c', '#b8a44c', '#d8c468'] : ['#3e6a3a', '#5c9048', '#86b85a', '#a8d070']; rr(g, x, y, 1, 1, lf[Math.floor(B.hash(x, y, 2) * 4)]); if (k % 3 === i % 3) rr(g, x + (i & 1 ? 1 : -1), y, 1, 1, lf[1]); } } }
    if (!day) {   // 燈照在木棧道和水上
      B.ditherGlow(g, 201, 150, 30, '#ffa858', 0.26); B.ditherGlow(g, 37, 146, 24, '#ff8848', 0.2);
      g.save(); g.globalAlpha = 0.34; for (let y = 122; y < 138; y += 2) { rr(g, 194 + Math.sin(y) * 1.5, y, 4, 1, '#ff7850'); rr(g, 204 + Math.cos(y) * 1.5, y, 4, 1, '#ffc868'); } g.restore();
    }
    return { L, fx: day ? [] : ['lights', 'fireflies'] };
  };

  // ============================================================
  //  三、桃溪街上：晚上是夜市（包子鋪、糖人、花燈），白天是菜市場（青菜、鮮魚、果子）
  // ============================================================
  // 街景（攤子後面的東西）：左邊布莊、中間兩層的酒樓、右邊藥鋪，兩條巷子看出去是後街和山
  const ROOM = ['#241a14', '#32241b', '#432f22', '#553b2a'];   // 白天門裡面暗暗的
  const TOWN = { wall: '#dccfb6', beam: '#6e4a2c', tile: '#4a5266', stone: '#8c877c' };
  // 遠處的小房子：x 左邊、w 寬、y 牆腳、h 牆高
  const hut = (g, x, w, y, h, i, sn, tile = '#525a6e') => {
    const B = P(); B.plaster(g, x, y - h, x + w, y, ['#d8ccb4', '#cfc0a6', '#c6baa8'][i % 3], { eave: 3, damp: 3, seed: i + 3 });
    B.tiles(g, x - 3, x + w + 3, y - h - 7, y - h + 1, tile, { inset: 4, pitch: 3, curl: 1, seed: i, snow: sn });
    rr(g, x + (w >> 1) - 2, y - h + 5, 5, h - 5, '#5a3e28'); rr(g, x + (w >> 1) - 2, y - h + 5, 1, h - 5, '#7a583a');
  };
  // 巷子裡的塔（遠遠的，只看得到輪廓和一兩個亮著的窗）
  const farTower = (g, x, y, n, sn) => {
    for (let k = 0; k < n; k++) { const w = 13 - k * 2, yy = y - k * 8; rr(g, x - (w >> 1), yy - 7, w, 8, '#aaa29e'); rr(g, x - (w >> 1), yy - 7, 2, 8, '#c8c2b8'); rr(g, x + (w >> 1) - 1, yy - 7, 2, 8, '#8a8890'); rr(g, x - (w >> 1), yy - 7, w, 1, '#7e808e'); rr(g, x - 1, yy - 5, 3, 4, '#626472'); if (w > 8) { rr(g, x - (w >> 1) + 2, yy - 4, 1, 3, '#7e7e88'); rr(g, x + (w >> 1) - 3, yy - 4, 1, 3, '#73737e'); } rr(g, x - (w >> 1) - 3, yy - 8, w + 6, 1, '#4e566a'); rr(g, x - (w >> 1) - 2, yy - 9, w + 4, 1, sn ? sn[4] : '#6a7288'); rr(g, x - (w >> 1) - 4, yy - 9, 1, 1, '#4e566a'); rr(g, x + (w >> 1) + 4, yy - 9, 1, 1, '#4e566a'); }
    rr(g, x, y - n * 8 - 5, 1, 6, '#4e566a');
  };
  // 酒樓的二樓：敞開的欄杆，裡面掛燈、有兩桌客人
  const upstairs = (g, x0, x1, y0, y1, day) => {
    const B = P(); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const d = Math.abs(x - (x0 + x1) / 2) / (x1 - x0) + (y - y0) / (y1 - y0) * 0.24; rr(g, x, y, 1, 1, B.pick(day ? ['#3a2820', '#4e3628', '#644632', '#7a583e'] : ['#7a3e1e', '#a85e2a', '#d88c40', '#f4b860'], 0.95 - d * 1.2, x, y)); }
    const MEN = [[x0 + 5, '#4a6a8a', 'topknot'], [x0 + 18, '#7a5a3a', 'scholarcap', 1], [(x0 + x1) >> 1, '#b0603c', 'bun'], [x1 - 18, '#5a7a5a', 'topknot'], [x1 - 6, '#8a4a5a', 'bun', 1]];
    for (const [x, cloth, hair, flip] of MEN) B.folk(g, x, y1 + 2, { cloth, style: [hair], skin: '#ecc09a' }, { cut: 14, flip });
    for (const x of [x0 + 11, x1 - 12]) { rr(g, x - 5, y1 - 7, 11, 2, day ? '#8a6242' : '#7a4a26'); rr(g, x - 2, y1 - 10, 2, 3, day ? '#d8d0c0' : '#ffe0a0'); rr(g, x + 1, y1 - 9, 2, 2, day ? '#b8b0a4' : '#f0c070'); }
  };
  // 夜裡亮著的窗：布莊一扇、酒樓整個二樓、藥鋪兩扇，後街兩三點燈火
  const nightWindows = (q) => {
    const B = P(); B.lattice(q, 39, 67, 13, 12, { c: '#5a3c26', lit: 1 }); B.lattice(q, 270, 71, 12, 10, { c: '#4a3220', lit: 1 }); B.lattice(q, 294, 71, 12, 10, { c: '#4a3220', lit: 1 });
    upstairs(q, 125, 196, 57, 79, false); for (const x of [147, 172]) { rr(q, x, 57, 3, 22, '#5a2018'); rr(q, x, 57, 1, 22, '#8a3a28'); } B.railing(q, 124, 80, 198, 80, '#7a2c20', { gap: 9, h: 8 });
    for (const x of [136, 160, 184]) { B.lantern(q, x, 62, '#e8482e', false); }
  };
  const streetBack = (g, R, day, o) => {   // g 是畫紙（BG43.sheet）
    const B = P(), sn = o.snow ? B.snowPal(true) : null, L = [], C = TOWN, ss = o.season;
    // 天
    if (day) {
      B.ditherGrad(g, 0, 100, sn ? ['#90a2b8', '#a9b8c9', '#c6d0da', '#e4e4e0'] : ss === 2 ? ['#4a86c4', '#74aedc', '#b4d6e6', '#f0e6cc'] : ['#4f8cc8', '#7ab4e0', '#b0d6ea', '#e6ead8']);
      if (!sn) { B.ditherGlow(g, 226, 20, 22, '#fff4c8', 0.42); BGX.disc(g, 226, 20, 7, '#fff9de'); }
      B.cloud(g, 34, 8, 66, 12, sn ? '#dfe6ee' : '#ffffff', sn ? '#c6d0dc' : '#eaf2f8', sn ? '#a8b6c6' : '#c4d6e4'); B.cloud(g, 262, 20, 54, 10, sn ? '#dfe6ee' : '#fffdf6', sn ? '#c6d0dc' : '#eef2f2', sn ? '#a8b6c6' : '#ccdae4'); B.cloud(g, 122, 20, 30, 6, sn ? '#d8e0ea' : '#ffffff', sn ? '#c2ccd8' : '#eef4f8', sn ? '#aab8c8' : '#d0dee8');
    } else {
      B.ditherGrad(g, 0, 100, ['#090d26', '#141538', '#282048', '#4c3048']);
      B.stars(g, R, 46, 44, '#d8d8ff', '#ffe4a8'); B.moon(g, 278, 22, 9, '#faf2d8', '#ffd8a8', '#2a2042');
      B.cloud(g, 236, 30, 46, 6, '#4a4468', '#38345a', '#28264a');
    }
    // 遠、中兩層照白天的顏色畫在紙上，夜裡再壓暗、打光
    const far = B.sheet((q) => {
      B.peaks(q, R, 98, 34, sn ? '#94a6b8' : '#7c9eae', { lit: sn ? '#c4d0dc' : '#a0c0ca', dark: sn ? '#7c90a4' : '#5e8496', mist: '#e4e2d6', mistH: 12, mistA: 0.4, count: 4, snow: sn ? sn[4] : null });
      farTower(q, 101, 102, 5, sn);
      B.foliage(q, [[86, 104, 9, 7], [114, 105, 10, 7], [206, 100, 11, 8], [226, 98, 12, 9], [240, 103, 10, 7]], sn ? ['#64747c', '#8898a2', '#b0bec8', '#d4dfe8', '#f2f6fa'] : ss === 2 ? ['#54502e', '#786c38', '#9c8a42', '#beaa58', '#dcca80'] : ['#2e5240', '#3e6e48', '#568a56', '#78aa68', '#a2c886'], 6);
      rr(q, 80, 104, 44, 20, sn ? '#c4d0de' : '#7c7460'); rr(q, 80, 104, 44, 2, sn ? '#a8b8cc' : '#5e6a50'); hut(q, 74, 19, 116, 14, 0, sn); hut(q, 112, 17, 116, 13, 1, sn);
    });
    const mid = B.sheet((q) => {
      // 巷口的小路接到街上
      B.street(q, 111, '#9a9082', { seed: 9, hz: 84, y1: 122, inside: (x, y) => Math.abs(x - 102) < 5 + (y - 111) * 1.3 || (x > 198 && x < 240 && y > 117), snow: sn, worn: (x) => 1 - Math.abs(x - 102) / 14 });
      // 右邊巷子：一道矮牆，牆後一棵樹
      const lf = sn ? null : B.leafPal('peach', ss, true);
      B.bough(q, 221, 116, 62, '#5e4434', { seed: 11, leaf: lf, snow: sn, w: 5, spread: 1.05, depth: 4, size: 7.5 });
      B.plaster(q, 200, 101, 240, 120, '#d6cab2', { eave: 3, damp: 6, seed: 6, brick: '#a87860' }); B.tiles(q, 198, 242, 96, 101, C.tile, { inset: 0, curl: 0, seed: 5, snow: sn, pitch: 3 });
      B.lattice(q, 214, 106, 12, 7, { c: '#6a5a4a', paper: '#7e9a86', k: 'ice' });
      // 左：布莊
      B.townHouse(q, -16, 82, 122, { wall: C.wall, beam: C.beam, tile: C.tile, stone: C.stone, low: 34, up: 28, rf: 20, snow: sn, seed: 2, bays: 4, cap: 1, brick: '#a87860', moss: sn || ss === 3 ? null : '#5c6a4a',
        upper: (p, e, y0, y1) => { B.lattice(p, e[1] + 6, y0 + 4, 13, 12, { c: C.beam, paper: '#dccfa8' }); B.lattice(p, e[2] + 6, y0 + 4, 13, 12, { c: C.beam, paper: '#dccfa8' }); B.lattice(p, e[3] + 5, y0 + 4, 13, 12, { c: C.beam, paper: '#cfc09a', k: 'bar' }); },
        lower: (p, e, y0, y1) => { B.planks(p, e[1] + 3, y0 + 4, e[3], y1 - 1, '#5a3c26', { bw: 5, seed: 8 }); B.doors(p, e[3] + 4, y0 + 4, 16, y1 - y0 - 5, '#7a4c2c', { open: 0.8, seed: 3, inner: ROOM }); } });
      // 中：酒樓
      B.townHouse(q, 122, 199, 122, { wall: '#cbb490', beam: '#8a3428', tile: '#46506a', stone: C.stone, low: 36, up: 32, rf: 20, snow: sn, seed: 5, bays: 3, over: 8, inset: 11, curl: 4,
        upper: (p, e, y0, y1) => { upstairs(p, 125, 196, y0, y1, true); for (const x of [e[1], e[2]]) { rr(p, x - 1, y0, 3, y1 - y0, '#8a3428'); rr(p, x - 1, y0, 1, y1 - y0, '#b8503c'); } B.railing(p, 124, y1 + 1, 198, y1 + 1, '#9a3a2a', { gap: 9, h: 8 }); },
        lower: (p, e, y0, y1) => { for (let i = 0; i < 3; i++) B.doors(p, e[i] + 6, y0 + 3, e[i + 1] - e[i] - 11, y1 - y0 - 4, '#7a3e28', { open: i === 1 ? 0.9 : 0, seed: 4 + i, inner: ROOM }); } });
      // 右：藥鋪（木板牆）
      B.townHouse(q, 238, 336, 122, { wall: '#d2c4a8', beam: '#5e4028', tile: '#4e5464', stone: C.stone, plank: '#8a6844', low: 32, up: 26, rf: 18, snow: sn, seed: 8, bays: 4, dir: -1,
        upper: (p, e, y0, y1) => { for (const [i, k] of [[0, 'ice'], [1, 'grid'], [2, 'grid']]) B.lattice(p, e[i] + 7, y0 + 4, 12, 10, { c: '#5e4028', paper: '#d8caa2', k }); for (let i = 0; i < 3; i++) { const x = e[i] + 9; B.ball(p, x, y1 - 1, 2, '#a85c3c', { ry: 1 }); B.tuft(p, x, y1 - 3, 3, sn ? ['#7a6a50', '#8a7a58', '#9a8a68', '#b0a080', '#d0c8b0'] : B.grassPal(ss), 3 + i); if (!sn) rr(p, x + 1, y1 - 6, 1, 1, ['#f0a0b8', '#e8503a', '#f0c040'][(ss + i) % 3]); } },
        lower: (p, e, y0, y1) => { B.doors(p, e[0] + 5, y0 + 4, 16, y1 - y0 - 5, '#6a4830', { open: 0.7, seed: 6, inner: ROOM }); B.lattice(p, e[1] + 6, y0 + 8, 13, 10, { c: '#5e4028' }); } });
      // 店家掛出來的東西：酒旗、藥鋪的葫蘆
      B.limb(q, [[199, 62], [213, 59]], 2, 1, '#5a3e26'); B.clothSign(q, 210, 62, 13, 25, '#b83a2c', { glyph: '酒', seed: 2, snow: sn });
      B.limb(q, [[238, 70], [228, 68]], 2, 1, '#5a3e26'); rr(q, 230, 69, 1, 4, '#2a1a10'); B.ball(q, 230, 75, 2, '#d8a044'); B.ball(q, 230, 81, 4, '#d8a044'); rr(q, 228, 77, 5, 1, '#b83a2c'); rr(q, 230, 86, 1, 4, '#b83a2c');
    });
    const ground = B.sheet((q) => B.street(q, 120, '#9a9082', { seed: 5, snow: sn, moss: ss < 2 ? '#74825a' : null, worn: (x, y) => Math.max(0, 1.1 - Math.abs(y - 154) / 30), tone: (x, y) => (y < 126 ? -0.2 * (126 - y) / 6 : 0) }));
    if (day) { B.paste(g, far, mid, ground); return { L, sn }; }
    // 夜裡：遠處只剩月光，房子被燈籠和攤子照亮，街上一灘一灘的燈光
    const W = '#ffb868', lit = (c, amb, lamps) => { B.nightfall(c, { amb, lamps }); B.paste(g, c); };
    lit(far, '#46507e', [[102, 112, 26, 0.8, W], [220, 104, 20, 0.3, W]]);
    B.nightfall(mid, { amb: '#56608e', lamps: [[50, 108, 50, 0.8, W], [160, 104, 52, 0.85, W], [272, 108, 50, 0.8, W], [107, 108, 30, 0.7, W], [215, 108, 30, 0.7, W], [35, 38, 20, 0.42, W], [77, 43, 20, 0.42, W], [118, 46, 20, 0.42, W], [160, 47, 20, 0.42, W], [202, 46, 20, 0.42, W], [243, 43, 20, 0.42, W], [284, 38, 20, 0.42, W], [160, 72, 40, 0.5, W]] });
    nightWindows(mid); B.paste(g, mid);
    lit(ground, '#525a86', [[50, 142, 58, 1.1, W], [160, 140, 60, 1.1, W], [272, 142, 58, 1.1, W], [107, 142, 34, 0.7, W], [215, 142, 34, 0.7, W]]);
    return { L, sn };
  };
  // ---------- 攤上賣的東西 ----------
  // 蒸籠：x 左邊、y 底、w 寬、n 層；open 是最上面掀開，看得到白白的包子
  const steamer = (g, x, y, w, n, open) => {
    for (let k = 0; k < n; k++) { const yy = y - (k + 1) * 4; rr(g, x, yy, w, 4, '#b98a4c'); rr(g, x, yy, w, 1, '#e2bc7c'); rr(g, x, yy + 3, w, 1, '#7a5428'); rr(g, x, yy, 1, 4, '#d8ae6c'); rr(g, x + w - 1, yy, 1, 4, '#8a6232'); for (let i = 3; i < w - 1; i += 4) rr(g, x + i, yy + 1, 1, 2, '#a07440'); }
    const top = y - n * 4; rr(g, x + 1, top - 1, w - 2, 1, '#8a6232');
    if (open) { for (let i = 0; i < Math.floor((w - 2) / 4); i++) P().ball(g, x + 3 + i * 4, top - 2, 2, '#efe6d4', { ry: 1 }); } else { rr(g, x + 1, top - 2, w - 2, 1, '#c89c5c'); rr(g, x + 3, top - 3, w - 6, 1, '#e2bc7c'); rr(g, x + (w >> 1) - 1, top - 4, 2, 1, '#8a6232'); }
  };
  // 熱湯鍋：黑鐵鍋坐在小爐子上，鍋裡有湯
  const soupPot = (g, x, y, r, fire) => {
    rr(g, x - r + 1, y - 4, r * 2 - 1, 5, '#7a4a38'); rr(g, x - r + 1, y - 4, 2, 5, '#a06a50'); rr(g, x - 1, y - 3, 3, 3, fire ? '#ff9a38' : '#3a1c14'); if (fire) rr(g, x, y - 2, 1, 2, '#fff0a8');
    for (let j = 0; j < 5; j++) { const e = R0(r - j * j * 0.16); rr(g, x - e, y - 9 + j, e * 2 + 1, 1, ['#54545e', '#3e3e48', '#33333c', '#2a2a32', '#22222a'][j]); rr(g, x - e + 1, y - 9 + j, 2, 1, '#74747e'); }
    rr(g, x - r - 1, y - 10, r * 2 + 3, 1, '#6a6a74'); rr(g, x - r + 1, y - 10, r * 2 - 1, 1, '#d8a860'); rr(g, x - 2, y - 10, 3, 1, '#f0d090');
  };
  const bowls = (g, x, y, n) => { for (let i = 0; i < n; i++) { rr(g, x, y - 2 - i * 2, 6, 1, '#f2efe6'); rr(g, x + 1, y - 1 - i * 2, 4, 1, i % 2 ? '#7a96b8' : '#c8c4ba'); rr(g, x + 5, y - 2 - i * 2, 1, 1, '#b8b4aa'); } };
  // 插滿糖葫蘆的草把子
  const hawPole = (g, x, y) => {
    rr(g, x, y - 26, 2, 26, '#7a5228'); rr(g, x, y - 26, 1, 26, '#a07840');
    for (let j = 0; j < 14; j++) { const e = j < 2 || j > 11 ? 2 : 3; for (let i = -e; i <= e; i++) rr(g, x + i, y - 27 + j, 1, 1, ['#8a6a34', '#b08c48', '#d0ac60', '#e8cc88'][(i < 0 ? 2 : 1) + ((i * 3 + j * 5 + 60) % 4 === 0 ? 1 : (i + j + 20) % 5 === 0 ? -1 : 0)]); }
    rr(g, x - 3, y - 23, 7, 1, '#7a5228'); rr(g, x - 3, y - 17, 7, 1, '#7a5228');
    for (const [dx, dy, s] of [[-4, -27, -1], [-5, -22, -1], [-4, -17, -1], [5, -28, 1], [6, -23, 1], [5, -18, 1], [0, -31, 0]]) for (let k = 0; k < 3; k++) { const px = x + dx + (s ? s * k * 2 : 0), py = y + dy - (s ? k : k * 2) - 1; rr(g, px, py, 2, 2, '#c8281e'); rr(g, px, py, 1, 1, '#ff7a5a'); }
  };
  // 糖人：插在木座上的小糖畫（蝴蝶、金魚、公雞、兔子）
  const SUGAR = {
    fly: ['aa...aa', 'abb.bba', 'abbabba', '.abaaa.', '.ab.ba.', '..a.a..', '...s...', '...s...'], fish: ['..aaa..a', '.abbbaab', 'abobbbab', '.abbbaab', '..aaa..a', '...s....', '...s....', '...s....'],
    cock: ['.r.....a', 'arr...ab', 'ob...aba', 'abbbbbba', '.abbbba.', '..aaaa..', '...s....', '...s....'], hare: ['a.a....', 'aba....', 'aba....', 'aobaaa.', 'abbbbba', '.abbbba', '..asaa.', '...s...'],
  };
  const sugarRack = (g, x, y, w, kinds, dim) => {
    rr(g, x, y - 3, w, 3, '#7a4e2a'); rr(g, x, y - 3, w, 1, '#b07c48'); const pal = dim ? { a: '#b8742c', b: '#e0a848', s: '#e8dcc0', o: '#4a2410', r: '#c84a28' } : { a: '#e8982c', b: '#ffd468', s: '#fff4d8', o: '#6a3410', r: '#f0583a' };
    kinds.forEach((k, i) => P().rows(g, x + 2 + i * 10, y - 11, SUGAR[k], pal));
  };
  // 花燈：兔子、金魚、蓮花、楊桃（五角星）、圓的；掛在棚下，裡面點著蠟燭
  const FANCY = {
    hare: { w: ['..w...w...', '..ww..ww..', '..wp..wp..', '..wwwww...', '.wowwwwww.', '.wwwwwwwww', '..wwyyywww', '..wwyyyww.', '...r...r..'], c: '#f4ece0' },
    fish: { w: ['...wwww..r', '..wwwwwwrr', '.wowyyywwr', 'rwwwyyyww.', '.wwwyyywwr', '..wwwwwwrr', '...wwww..r'], c: '#f0683a' },
    lotus: { w: ['....w....', '..w.w.w..', '.wwwywww.', 'wwwyyywww', '.wwyyyww.', 'g.wwyww.g', '.ggggggg.'], c: '#f08cb0' },
    star: { w: ['....w....', '...www...', 'wwwyyywww', '.wwyyyww.', '..wyyyw..', '.wwwywww.', '.ww...ww.', 'r.......r'], c: '#58b890' },
    ball: { w: ['...ooo...', '..wwwww..', '.wwyyyww.', '.wyyyyyw.', '.wwyyyww.', '..wwwww..', '...ooo...', '....r....'], c: '#f0a838' },
  };
  const fancyLamp = (g, x, y, k, o = {}) => {
    const B = P(), F = FANCY[k], c = o.c || F.c, w = F.w[0].length; rr(g, x, y - 4, 1, 4, '#2a1a10'); if (!o.off) B.ditherGlow(g, x, y + 4, 13, sh(c, 0.2), 0.34);
    B.rows(g, x - (w >> 1), y, F.w, o.off ? { w: c, y: sh(c, 0.12), p: '#e8a0a8', o: '#3a2418', r: '#c84a34', g: '#4a8a52' } : { w: sh(c, 0.16), y: '#fff4c4', p: '#ffb0b8', o: '#5a2c18', r: '#ff7a50', g: '#6ab86a' }, o.flip);
  };
  // 一堆一堆的菜和果子（白天的菜市場）；x 中心、y 底、w 寬
  const PILE = {
    greens(g, x, y, w) { for (let k = 0; k < 2; k++) for (let i = 0; i < w / 4 - k; i++) { const px = x - w / 2 + 1 + i * 4 + k * 2, py = y - k * 3; rr(g, px, py - 3, 3, 3, '#e4ecd0'); rr(g, px + 2, py - 3, 1, 3, '#b8c8a0'); rr(g, px - 1, py - 7, 5, 4, '#3e8a3e'); rr(g, px, py - 8, 3, 2, '#62b04c'); rr(g, px, py - 7, 1, 2, '#92d468'); rr(g, px + 3, py - 5, 1, 2, '#2a6a34'); } },
    cabbage(g, x, y, w) { for (let i = 0; i < Math.floor(w / 6); i++) { const px = x - w / 2 + 3 + i * 6; P().ball(g, px, y - 3, 3, '#a8cc84', { ry: 3 }); rr(g, px - 1, y - 5, 1, 4, '#e8f4d0'); rr(g, px + 1, y - 4, 1, 3, '#dcecc0'); } for (let i = 0; i < Math.floor(w / 6) - 1; i++) { const px = x - w / 2 + 6 + i * 6; P().ball(g, px, y - 8, 3, '#94c070', { ry: 2 }); rr(g, px, y - 9, 1, 3, '#e8f4d0'); } },
    radish(g, x, y, w) { for (let k = 0; k < 3; k++) for (let i = 0; i < Math.floor(w / 5) - (k > 1 ? 1 : 0); i++) { const px = x - w / 2 + i * 5 + (k & 1) * 2, py = y - 2 - k * 2; rr(g, px, py, 4, 2, k === 2 ? '#fbf7ee' : '#ece6d8'); rr(g, px, py + 1, 4, 1, '#c8c0b0'); if (k === 2) { rr(g, px - 1, py - 4, 1, 4, '#3e8a3e'); rr(g, px + 1, py - 5, 1, 5, '#62b04c'); rr(g, px + 3, py - 4, 1, 4, '#3e8a3e'); } } },
    egg(g, x, y, w) { for (let k = 0; k < 2; k++) for (let i = 0; i < Math.floor(w / 4) - k; i++) { const px = x - w / 2 + i * 4 + k * 2, py = y - 3 - k * 3; rr(g, px, py, 3, 3, '#6a3a8c'); rr(g, px, py, 1, 2, '#a478c8'); rr(g, px + 2, py + 1, 1, 2, '#42205e'); rr(g, px, py - 1, 2, 1, '#4e8a42'); } },
    pumpkin(g, x, y, w) { for (let i = 0; i < Math.floor(w / 8); i++) { const px = x - w / 2 + 4 + i * 8; P().ball(g, px, y - 3, 4, '#e08a30', { ry: 3, rib: 3 }); rr(g, px, y - 7, 1, 2, '#5a7a34'); } if (w > 14) { P().ball(g, x, y - 9, 4, '#e8963a', { ry: 3, rib: 3 }); rr(g, x, y - 13, 1, 2, '#5a7a34'); } },
    shoot(g, x, y, w) { for (let i = 0; i < Math.floor(w / 4) + 1; i++) { const px = x - (w >> 1) + 2 + i * 4, h = 8 + (i % 2) * 2; for (let k = 0; k < h; k++) { const e = Math.max(1, R0(4 * (1 - k / h * 0.75))), c = k > h - 3 ? '#8ab456' : k % 3 === 2 ? '#a8783c' : '#ecd49c'; rr(g, px - (e >> 1), y - k - 1, e, 1, c); if (e > 2) rr(g, px - (e >> 1) + e - 1, y - k - 1, 1, 1, sh(c, -0.24)); } } },
    gourd(g, x, y, w) { for (let k = 0; k < 2; k++) for (let i = 0; i < Math.floor(w / 7); i++) { const px = x - w / 2 + i * 7 + k * 2, py = y - 2 - k * 3; rr(g, px, py, 6, 2, '#4e8e44'); rr(g, px, py, 6, 1, '#86c05e'); rr(g, px + 6, py, 1, 1, '#e8d060'); } },
    round(c, r = 2, rows = 3, o = {}) { return (g, x, y, w) => P().pyramid(g, x, y, Math.max(2, Math.floor(w / (r * 2 + 1))), r, c, Object.assign({ rows, gap: 1 }, o)); },
    melon(g, x, y, w) { const n = Math.floor(w / 9); for (let i = 0; i < n; i++) { const px = x - w / 2 + 5 + i * 9; P().ball(g, px, y - 4, 4, '#4a8a44', { rib: 2 }); } rr(g, x - 3, y - 13, 7, 4, '#e84a40'); rr(g, x - 4, y - 9, 9, 1, '#e8f0d0'); rr(g, x - 4, y - 8, 9, 1, '#3a7a3a'); for (const d of [-1, 1, 3]) rr(g, x + d - 1, y - 11 + (d & 2 ? 1 : 0), 1, 1, '#2a1410'); },
    grape(g, x, y, w) { for (let i = 0; i < Math.floor(w / 6); i++) { const px = x - w / 2 + 3 + i * 6; for (const [a, b] of [[0, -1], [-1, -3], [1, -3], [-2, -5], [0, -5], [2, -5], [-1, -7], [1, -7]]) { rr(g, px + a, y + b - 1, 2, 2, '#6a3a8a'); rr(g, px + a, y + b - 1, 1, 1, '#b088d0'); } rr(g, px, y - 10, 1, 2, '#6a5a34'); rr(g, px + 1, y - 9, 2, 1, '#5a9a4a'); } },
  };
  // 每一季菜攤、果攤擺的東西（四堆）
  const VEGS = [['greens', 'shoot', 'radish', 'cabbage'], ['egg', 'gourd', 'greens', 'pumpkin'], ['pumpkin', 'radish', 'egg', 'greens'], ['cabbage', 'radish', 'cabbage', 'shoot']];
  const FRUITS = () => [[PILE.round(['#f0b040', '#e89a34']), PILE.round('#d83a34', 1, 4), PILE.round(['#f0b040', '#f4c050']), PILE.round('#c8d060')], [PILE.round(['#f4a88c', '#f0c088']), PILE.melon, PILE.round(['#f4a88c', '#ee9084']), PILE.round('#8a4a9a', 1, 4)], [PILE.round(['#e8742c', '#f08a38']), PILE.grape, PILE.round('#d8c868'), PILE.round('#c83a30')], [PILE.round(['#f09030', '#f4a240']), PILE.round('#c83a30'), PILE.round(['#f09030', '#e8842a']), PILE.round('#d8c868')]];
  // 木盆：裡面有水和幾條活魚
  const fishTub = (g, x, y, w, n, seed) => {
    const B = P(); B.planks(g, x - (w >> 1), y - 6, x + (w >> 1), y, '#8a6238', { bw: 3, seed, eave: 0 }); rr(g, x - (w >> 1), y - 2, w, 1, '#5a5a60'); rr(g, x - (w >> 1) + 1, y - 7, w - 2, 1, '#b48a54');
    for (let j = 0; j < 3; j++) rr(g, x - (w >> 1) + 1 + (j === 0 ? 2 : 0), y - 9 + j, w - 2 - (j === 0 ? 4 : 0), 1, ['#6a4a2a', '#4a8ab0', '#5c9cc0'][j]);
    for (let i = 0; i < n; i++) { const fx = x - (w >> 1) + 3 + i * 5; rr(g, fx, y - 8 + (i & 1), 4, 1, i % 2 ? '#d8e4ea' : '#e88a50'); rr(g, fx + 4, y - 9 + (i & 1), 1, 1, i % 2 ? '#a8bcc8' : '#c8602c'); }
  };
  const hangFish = (g, x, y, c = '#a8bcc8') => { rr(g, x, y - 4, 1, 4, '#3a2a1a'); for (let k = 0; k < 9; k++) { const e = [1, 2, 3, 3, 3, 2, 2, 1, 1][k]; rr(g, x - (e >> 1), y + k, e, 1, c); rr(g, x - (e >> 1), y + k, 1, 1, sh(c, 0.3)); if (e > 1) rr(g, x - (e >> 1) + e - 1, y + k, 1, 1, sh(c, -0.3)); } rr(g, x - 1, y + 9, 3, 1, sh(c, -0.2)); rr(g, x, y + 1, 1, 1, '#2a2a30'); };
  // 路燈：木柱頂著一盞紙燈，上面有小瓦頂
  const streetLamp = (g, x, y, sn) => {
    P().pile(g, x, y - 26, y, 2, '#6a4628'); rr(g, x - 1, y - 2, 4, 2, '#4a3020'); rr(g, x - 3, y - 27, 8, 1, '#5a3a22');
    rr(g, x - 3, y - 35, 8, 8, '#5a3a22'); rr(g, x - 2, y - 34, 6, 6, '#e6d8b4'); rr(g, x, y - 34, 1, 6, '#8a6a44'); rr(g, x - 2, y - 31, 6, 1, '#8a6a44');
    rr(g, x - 5, y - 36, 12, 1, '#3c4456'); rr(g, x - 4, y - 37, 10, 1, '#5a6478'); rr(g, x - 2, y - 38, 6, 1, '#6e788e'); if (sn) { rr(g, x - 4, y - 38, 10, 1, sn[4]); rr(g, x - 2, y - 39, 6, 1, sn[4]); }
  };
  const lampLit = (g, x, y, L) => { P().ditherGlow(g, x + 1, y - 31, 15, '#ffb858', 0.4); rr(g, x - 2, y - 34, 6, 6, '#ffd078'); rr(g, x - 1, y - 33, 4, 4, '#fff4c8'); rr(g, x, y - 34, 1, 6, '#c88a44'); rr(g, x - 2, y - 31, 6, 1, '#c88a44'); L.push({ x: x + 1, y: y - 31, c: '#ffb868', r: 10 }); };
  // 三個攤子。夜裡：包子鋪、糖人攤、花燈攤（老闆站在檯子後面，貨擺兩邊）
  const nightStalls = (q, S, sn) => {
    const B = P(), [[ax, ay], [bx, by], [cx, cy]] = S;
    B.folk(q, ax + 3, ay - 12, { cloth: '#b8623a', accent: '#f0e4c8', style: ['kerchief'], acc: '#e8dcc0', skin: '#ecbc94' });
    B.stall(q, ax, ay, 58, { h: 47, roof: '#b83c2c', roof2: '#ecdcb6', cloth: '#a8482f', seed: 3, snow: sn, goods: (g, x0, x1, y) => { steamer(g, x0 - 1, y, 13, 4, 1); steamer(g, x0 + 13, y, 9, 2, 0); soupPot(g, x1 - 6, y, 7, true); bowls(g, x1 - 20, y, 2); } });
    B.folk(q, bx, by - 11, { cloth: '#5c6e58', accent: '#c8a868', style: ['topknot', 'beard'], hair: '#cfcac0', skin: '#e4b48c' });
    B.stall(q, bx, by, 58, { h: 45, roof: '#38689c', roof2: '#e8dcc0', cloth: '#c8a24c', seed: 6, snow: sn, goods: (g, x0, x1, y) => { sugarRack(g, x0 - 1, y, 21, ['fish', 'hare']); sugarRack(g, x1 - 20, y, 21, ['fly', 'cock']); rr(g, x0 + 22, y - 1, 6, 1, '#f4f2ec'); } });
    B.folk(q, cx, cy - 11, { cloth: '#b0547c', accent: '#f0d8a0', style: ['bun', 'flower'], acc: '#ffd0dc', skin: '#f6d0b0' });
    B.stall(q, cx, cy, 58, { h: 47, roof: '#3f7e52', roof2: '#ecdcb6', cloth: '#b83c4c', seed: 9, snow: sn, goods: (g, x0, x1, y) => { for (const [x, c] of [[x0 + 2, '#e8543e'], [x0 + 11, '#f0b040'], [x1 - 11, '#68a8d8'], [x1 - 2, '#e8543e']]) { B.ball(g, x, y - 4, 3, c, { rib: 2 }); rr(g, x - 1, y - 8, 3, 1, '#c8a054'); rr(g, x - 1, y - 1, 3, 1, '#c8a054'); } } });
    hawPole(q, bx - 38, by + 4);
  };
  // 白天：青菜、鮮魚、果子，賣什麼跟著季節換
  const dayStalls = (q, S, sn, ss) => {
    const B = P(), [[ax, ay], [bx, by], [cx, cy]] = S, bk = '#b8924c', V = VEGS[ss], F = FRUITS()[ss], AT = [-20, -9, 9, 20];
    B.folk(q, ax, ay - 11, { cloth: '#6a8a52', accent: '#d8c080', style: ['hat'], acc: '#d8b868', skin: '#e0ae84' });
    B.stall(q, ax, ay, 58, { h: 46, roof: '#3f8450', roof2: '#ecdcb6', cloth: '#d8c49a', seed: 4, snow: sn, goods: (g, x0, x1, y) => V.forEach((k, i) => { const x = ax + AT[i]; B.basket(g, x, y + 1, 5, bk, { h: 4 }); PILE[k](g, x, y - 2, 11); }) });
    B.folk(q, bx, by - 11, { cloth: '#3f6484', accent: '#c8483a', style: ['short', 'headband'], skin: '#d8a478' });
    B.stall(q, bx, by, 58, { h: 46, roof: '#3a6a9e', roof2: '#e8e0cc', cloth: '#8fa8b4', seed: 7, snow: sn, goods: (g, x0, x1, y) => { fishTub(g, x0 + 7, y, 17, 3, 3); fishTub(g, x1 - 6, y, 15, 2, 6); rr(g, x0 + 17, y - 1, 13, 2, '#c8a070'); rr(g, x0 + 17, y - 1, 13, 1, '#e8c898'); rr(g, x0 + 18, y - 3, 9, 2, '#b4c4cc'); rr(g, x0 + 18, y - 3, 8, 1, '#e4ecf0'); rr(g, x0 + 27, y - 4, 2, 3, '#94a8b4'); rr(g, x0 + 19, y - 2, 1, 1, '#22262c'); } });
    for (const [x, c] of [[bx - 21, '#a8bcc8'], [bx - 14, '#c0a894'], [bx + 14, '#a8bcc8'], [bx + 21, '#b4c0b0']]) hangFish(q, x, by - 27, c);
    B.folk(q, cx, cy - 11, { cloth: '#c88a3c', accent: '#8a3a2c', style: ['bun', 'kerchief'], acc: '#b8483a', skin: '#f0c49c' });
    B.stall(q, cx, cy, 58, { h: 46, roof: '#c4603a', roof2: '#f0e2bc', cloth: '#c8b078', seed: 11, snow: sn, goods: (g, x0, x1, y) => F.forEach((f, i) => { const x = cx + AT[i]; f(g, x, y - 1, 11); rr(g, x - 5, y - 2, 11, 3, bk); rr(g, x - 5, y - 2, 11, 1, sh(bk, 0.3)); for (let k = 0; k < 11; k += 2) rr(g, x - 5 + k, y - 1, 1, 2, sh(bk, -0.24)); }) });
  };
  const market = (g0, R, day, o = {}) => {
    const B = P(), g = B.sheet(), ss = o.season || 0, { L, sn } = streetBack(g, R, day, Object.assign({}, o, { season: ss })), S = day ? [[52, 134], [160, 134], [268, 134]] : [[50, 136], [160, 132], [272, 136]], bk = '#b8924c';
    const front = B.sheet((q) => {
      streetLamp(q, 106, 140, sn); streetLamp(q, 214, 140, sn);
      if (day) dayStalls(q, S, sn, ss); else nightStalls(q, S, sn);
      if (day) {   // 街邊擺著的菜簍和扁擔、兩邊的貨
        BGX.line(q, 54, 172, 104, 170, '#a87c48', 1); BGX.line(q, 54, 173, 104, 171, '#5e4024', 1); B.basket(q, 66, 178, 7, bk, { h: 8 }); PILE[VEGS[ss][0]](q, 66, 171, 13); B.basket(q, 92, 179, 7, bk, { h: 8 }); PILE[VEGS[ss][2]](q, 92, 172, 13);
        B.basket(q, 14, 164, 7, bk, { h: 9 }); PILE[VEGS[ss][3]](q, 14, 156, 13); B.crate(q, 294, 164, 15, 10, '#a07848', { d: 5, seed: 4, snow: sn }); B.basket(q, 312, 172, 7, bk, { h: 9 }); FRUITS()[ss][0](q, 312, 164, 13);
      } else {
        B.jar(q, 8, 146, 5, '#7a4a34', { h: 13 }); B.jar(q, 19, 149, 5, '#6a4030', { h: 12 }); B.crate(q, 302, 150, 14, 10, '#a07848', { d: 5, seed: 4, snow: sn });
      }
    });
    if (day) { B.paste(g, front); B.lampString(g, -6, 24, 326, 24, 13, ['#c8483a', '#d8a048'], { day, snow: sn }); B.paste(g0, g); return { L: [], fx: [] }; }
    const W = '#ffbc6c', q = front;
    B.nightfall(q, { amb: '#5a6090', lamps: S.map(([x, y]) => [x, y - 20, 58, 1.4, W]).concat([[107, 110, 30, 0.9, W], [215, 110, 30, 0.9, W], [306, 146, 40, 0.5, W], [14, 146, 40, 0.5, W]]) });
    for (const x of [106, 214]) lampLit(q, x, 140, L);
    const [cx, cy] = S[2]; for (const [dx, k, f] of [[-22, 'hare'], [-11, 'lotus'], [12, 'fish', 1], [23, 'star']]) fancyLamp(q, cx + dx, cy - 31 + (dx & 1), k, { flip: f });
    for (const [x, y] of [[S[0][0] - 34, S[0][1] - 26], [S[1][0] + 34, S[1][1] - 24]]) { rr(q, x < 100 ? x : x - 4, y - 8, 5, 1, '#3a2818'); B.lantern(q, x, y, '#f0a838', true); L.push({ x, y, c: '#ffb868', r: 9 }); }   // 棚角各掛一盞
    for (const [x, y] of S) L.push({ x, y: y - 24, c: '#ffb868', r: 12 });
    B.paste(g, front); B.lampString(g, -6, 24, 326, 24, 15, ['#e8422e', '#f4a836'], { L, snow: sn }); B.paste(g0, g);
    return { L, fx: ['lights'] };
  };

  // ---------- 對外 ----------
  const CACHE = {}; let CACHE_SS = -1;
  const rand = (s) => (typeof exRand === 'function' ? exRand(s) : Math.random);
  const PAINT = { mk_gate: gate, mk_dock: dock };
  const OWN = {};   // v156：只給客棧劇情用的地方（沒有夜探的夜景），白天、夜裡都用自己的畫法：Village141.paint(代號, 名字, 畫法(g, 亂數, 白天))
  const Village141 = {
    MAPS: { mk_gate: '桃溪村口', market: '桃溪夜市', mk_dock: '桃溪碼頭' },
    paint(id, name, fn) { OWN[id] = fn; Village141.MAPS[id] = name; },
    own(id) { return OWN[id]; },   // v198：拿原本的畫法來改（夜裡的巷尾小屋）
    art: { gate, dock, market },   // v235：畫法本身，要下雪、換季節的版本就多給一個設定（例如 dock(g, R, 白天, { snow: 1 })）
    now: null,  // 劇情正在演的這個地方，畫好的那一張（Explore.near 拿近景的顏色用）
    live: {},   // v196：場景裡會動的東西 { 代號: { back(g, 秒), front(g, 秒) } }，Stage140.drawMap 每一格呼叫（art-08 的 v196festbg）
    // v235：畫法多收一個 { season 0 春 1 夏 2 秋 3 冬, snow }，樹、花、積雪照現在的季節畫（冬天的村子一律有雪，跟客棧門前一樣）；換季就把畫好的丟掉重畫
    season: () => { const k = Stage140.sky(); return k ? k.season : typeof G !== 'undefined' && G && Number.isFinite(G.day) ? State.season() : 0; },
    look: (ss) => ({ season: ss, snow: ss === 3 }),
    // v246：露天、平常就會去的地方，今天下雨下雪就照著畫：天上換成滿天的雲（跟夜探那幾層同一片，art-04 的 P.rainSky），白天再暗一點、灰一點，
    //   雨絲、雪花、花瓣、落葉由 drawMap 畫。其他露天的地方圖上一定要有月亮、星星、太陽（放水燈、看銀河、節日），演到那裡就放晴（ui-08 的 Sky242.place）
    OUT: new Set('mk_gate market mk_dock sh_home xuan_grave ye_home ye_fall moyu_hut creek_boat creek_snow dock_snow arch_bridge shanmen stele stele_snow cottage rock_road glade rift_slope'.split(' ')),
    night: true,   // 劇情正在演的這個地方現在是不是晚上
    wx(id) { if (!Village141.OUT.has(id)) return 'sunny'; const k = Stage140.sky(), w = k ? k.wx : Stage140.S.on && typeof G !== 'undefined' && G && G.weather; return w === 'rain' || w === 'snow' ? w : 'sunny'; },
    wetPaint(g, day, wx, paint) {
      const B = window.BG43, k = [B.wet, B.ditherGrad, B.ditherGlow, BGX.disc]; let sky = false; B.wet = { snow: wx === 'snow' };
      try {
        if (day) {   // 第一次鋪滿天色的時候就把雲蓋上去，後面的山和樹照樣畫在雲的前面；太陽不畫
          B.ditherGrad = function (q, a, b) { const r = k[1].apply(this, arguments); if (!sky && !a && b > 80) { sky = true; B.rainSky(q); } return r; };
          B.ditherGlow = function (q, x, y, r, c) { return y < 100 && r > 18 && /^#ff/.test(c) ? undefined : k[2].apply(this, arguments); };
          BGX.disc = function (q, x, y, r, c) { return y < 100 && r >= 6 && /^#ff/.test(c) ? undefined : k[3].apply(this, arguments); };
        }
        paint();
      } finally { [B.wet, B.ditherGrad, B.ditherGlow, BGX.disc] = k; }
      if (!day) return;
      const im = g.getImageData(0, 0, 320, 180), d = im.data, M = wx === 'snow' ? [0.9, 0.93, 0.98] : [0.72, 0.78, 0.85];
      for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] + (l - d[i + c]) * 0.34) * M[c]; }
      g.putImageData(im, 0, 0);
    },
    // 'mk_dock@day'、'market@night'：畫好的 320×180 畫布（白天的夜市畫成菜市場）
    bg(key) {
      const [id, t] = String(key).split('@'), day = t === 'day', ss = Village141.season(), o = Village141.look(ss), wx = Village141.wx(id), wet = wx !== 'sunny';
      if (CACHE_SS !== ss) { for (const k in CACHE) delete CACHE[k]; CACHE_SS = ss; }
      const dun = { sword_cliff: 'j3', leige: 'yq2' }[id]; if (dun) key = After201.key(dun, key);   // 巨劍斷掉、雷雲散開以後要重畫
      if (wet) key += '~' + wx;
      if (CACHE[key]) return CACHE[key];
      if (!day && !OWN[id] && typeof Explore !== 'undefined' && Explore.bgFor) return (CACHE[key] = Explore.bgFor(id, !wet).c);
      const c = typeof PX !== 'undefined' ? PX.canvas(320, 180) : Object.assign(document.createElement('canvas'), { width: 320, height: 180 });
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      const paint = () => { if (OWN[id]) OWN[id](g, rand(id), day, o); else if (id === 'market') market(g, rand(id), true, o); else if (PAINT[id]) PAINT[id](g, rand(id), true, o); };
      try { if (wet) Village141.wetPaint(g, day, wx, paint); else paint(); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      const q = wx === 'rain' && Explore.WET_GROUND[id]; if (q) window.BG43.flip(g, q[0], q[1], { a: 0.26, amp: 0.8, tint: day ? '#66707c' : '#2c3444', ta: 0.24, seed: 4 });   // 石板地、棧道上的積水
      return (CACHE[key] = c);
    },
  };
  if (typeof FLOOR_ART !== 'undefined') {
    FLOOR_ART.mk_gate = (g, R, ss) => gate(g, R, false, Village141.look(ss));
    FLOOR_ART.mk_dock = (g, R, ss) => dock(g, R, false, Village141.look(ss));
  }
  return Village141;
})();
if (typeof window !== 'undefined') window.Village141 = Village141;


;
// ===== [v148pxfx.js] 頭目殺招高魄力像素演出與高階夥伴招牌技加強 =====
// 用途：讓 27 隻頭目的 29 招二三階段殺招（MOVE113）與 8 招多周目殺招（KILL72）擁有各自專屬的高魄力純像素大招（激光炮、衝天大噴發、黑日流星大爆炸、萬劍弩雨暴雨、天降萬雷、吞天巨浪、逆時幽冥），並補齊破解碎陣與高階夥伴招牌技（無名一劍、北斗落星、星河倒懸、翻江倒海、狐火燎原、百味歸一）的像素層次加強。只動畫面、不用 Math.random
(function () {
  'use strict';
  if (typeof VFX === 'undefined' || typeof FX === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore, PI = Math.PI, GY = 166;
  const seg = FX.seg, lerp = FX.lerp;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const fr = (v) => v - Math.floor(v);
  const H = (i, s) => fr(Math.sin(i * 127.1 + (s || 1) * 311.7) * 43758.5453);
  const P = (g, x, y, w, h, c, a = 1) => { if (a <= 0.004) return; g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };
  const live = () => { const r = E.run; return !!(r && !E.headless && typeof document !== 'undefined' && !r.fast); };
  const quiet = () => typeof Sfx === 'undefined' || !!(E.run && E.run.fast);
  // v209：同一種畫法不同頭目用的聲音不一樣（咬、爪、砂、鼓……），照招式的名字換（audio-03 的 Sfx.BOSS；k 是這一下的代號）
  const SND = (e, k, name) => FX.once(e, 's148_' + k, () => { if (!quiet() && Sfx.play) try { const o = Sfx.BOSS[e.name], n = (o && o[k]) || name; for (const x of Array.isArray(n) ? n : [n]) if (x) Sfx.play(x); } catch (err) { Dbg.err(err, 'v148pxfx'); } });
  const SHAKE = (v) => { E.shake = Math.max(E.shake || 0, v); };

  // 像素折線閃電（外暗邊 → 主色 → 純白芯＋分岔）
  const pxBolt = (g, x0, y0, x1, y1, w, c1, c2, a, sd, br) => {
    if (a <= 0.01) return;
    const n = Math.max(4, Math.min(14, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)));
    const nx = -(y1 - y0) / (Math.hypot(x1 - x0, y1 - y0) || 1), ny = (x1 - x0) / (Math.hypot(x1 - x0, y1 - y0) || 1);
    const pts = [[x0, y0]];
    for (let i = 1; i < n; i++) {
      const u = i / n, off = (H(i + sd * 3, 7) - 0.5) * 18 * (1 - Math.abs(u - 0.5) * 0.6);
      pts.push([lerp(x0, x1, u) + nx * off, lerp(y0, y1, u) + ny * off]);
    }
    pts.push([x1, y1]);
    for (let i = 0; i < pts.length - 1; i++) {
      FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w + 3, c2, 0.5 * a);
      FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c1, 0.9 * a);
      FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], Math.max(1, w * 0.35), '#ffffff', a);
    }
    if (br) for (let b = 0; b < br && pts.length > 3; b++) {
      const idx = 1 + Math.floor(H(b + sd, 11) * (pts.length - 2)), [bx, by] = pts[idx];
      const an = Math.atan2(y1 - y0, x1 - x0) + (b % 2 ? 0.65 : -0.65), len = 14 + H(b + sd, 13) * 16;
      FX.line(g, bx, by, bx + Math.cos(an) * len, by + Math.sin(an) * len, Math.max(1, w * 0.45), c1, 0.75 * a);
      FX.line(g, bx, by, bx + Math.cos(an) * len * 0.8, by + Math.sin(an) * len * 0.8, 1, '#ffffff', 0.85 * a);
    }
  };

  // 像素裂地紋
  const pxCracks = (g, cx, cy, r, sd, a, col) => {
    if (a <= 0.01) return;
    for (let i = 0; i < 8; i++) {
      const an = i * PI / 4 + H(i + sd, 19) * 0.45, L = r * (0.55 + 0.5 * H(i + sd, 23));
      const ex = cx + Math.cos(an) * L, ey = cy + Math.sin(an) * L * 0.24;
      const mx = (cx + ex) / 2 + (H(i + sd, 29) - 0.5) * 6, my = (cy + ey) / 2 + (H(i + sd, 31) - 0.5) * 2;
      FX.line(g, cx, cy, mx, my, 2, '#140808', 0.7 * a); FX.line(g, mx, my, ex, ey, 2, '#140808', 0.7 * a);
      LIT(g, () => { FX.line(g, cx, cy, mx, my, 1, col, a); FX.line(g, mx, my, ex, ey, 1, col, a); });
    }
  };

  // ============================================================
  //  一、頭目王牌大招與一階具名招式對照（全部 27 隻頭目：單體 vs 群體 vs 二三階殺招完全區隔）
  // ============================================================
  const ULT_BY_NAME = {
    // ── 萬機天樞：單體天樞光柱 → 群體萬機齊發(浮游彈幕) → 二階天樞轉輪(三連發+大砲) ──
    '天樞光柱': ['s_pillar', '#88d0ff', '#2848a8', '#fff8d0'],
    '萬機齊發': ['volley', '#88d0ff', '#2848a8', '#fff8d0', 'eye'],
    '天樞轉輪': ['laser', '#88d0ff', '#2848a8', '#fff8d0', 'tri'],
    // ── 無相鏡主：單體無相一指(三鏡折射) → 群體萬象鏡光(空中多鏡散射光線) → 二階無相鏡獄(多鏡折射蓄能光線砲) ──
    '無相一指': ['s_mirror', '#e4e8ff', '#6a48c8', '#ffffff'],
    '萬象鏡光': ['mirrorray', '#e4e8ff', '#6a48c8', '#ffffff'],
    '無相鏡獄': ['mirrorcannon', '#e4e8ff', '#6a48c8', '#ffffff'],
    // ── 偃甲巨像：單體重錘 → 群體機關橫掃 → 二階千機連弩 → 多周目機關過載 ──
    '巨像重錘': ['s_smash', '#f0c060', '#785020', '#fff4c8', 'hammer'],
    '機關橫掃': ['spinblade', '#f0c060', '#785020', '#fff4c8', 'gear'],
    '千機連弩': ['barrage', '#f0c060', '#785020', '#fff4c8', 'bolt'],
    '機關過載': ['laser', '#ffd060', '#984818', '#ffffff', 'tri'],
    // ── 無名劍魄：單體無名一劍(拉長橫斷) → 群體萬劍歸宗(飛劍雨) → 二階萬劍誅心(斷劍成環貫穿) → 多周目劍冢埋鋒(劍龍捲) ──
    '無名一劍': ['onesword', '#b8e4ff', '#4060a0', '#ffffff'],
    '萬劍歸宗': ['barrage', '#b8e4ff', '#4060a0', '#ffffff', 'sword'],
    '萬劍誅心': ['swordpierce', '#9ce0ff', '#2c4c98', '#ffffff'],
    '劍冢埋鋒': ['swordvortex', '#b8e4ff', '#4060a0', '#ffffff'],
    // ── 天劍遺鋒：單體遺鋒一擊 → 群體天劍旋斬(金劍旋風) → 二階天劍斷空(蒼穹巨劍降世) ──
    '遺鋒一擊': ['s_sword', '#ffe888', '#986820', '#ffffff', 'gold'],
    '天劍旋斬': ['spinblade', '#ffe888', '#986820', '#ffffff', 'sword'],
    '天劍斷空': ['skyblade', '#ffe888', '#986820', '#ffffff'],
    // ── 劍心魔：單體心魔一劍 → 群體劍心亂舞 → 二階心魔劍獄(邪劍牢籠) ──
    '心魔一劍': ['s_sword', '#ff3858', '#480820', '#ffd0d8', 'evil'],
    '劍心亂舞': ['spinblade', '#ff3858', '#480820', '#ffd0d8', 'evil'],
    '心魔劍獄': ['heartblade', '#ff3858', '#480820', '#ffd0d8'],
    // ── 玄霜木后：單體冰枝穿刺 → 群體霜雪漫天(暴雪雪花) → 二階霜華千枝(暴雪+冰柱林立) ──
    '冰枝穿刺': ['s_ice', '#9ce8ff', '#2868b8', '#ffffff'],
    '霜雪漫天': ['blizzard', '#9ce8ff', '#2868b8', '#ffffff'],
    '霜華千枝': ['frost', '#9ce8ff', '#2868b8', '#ffffff'],
    // ── 熔岩石魔：專注熔岩石塊（單體熔岩重拳 → 群體岩漿噴發拋石 → 二階熔岩怒濤落石／多周目熔核爆裂巨石） ──
    '熔岩重拳': ['s_smash', '#ff6820', '#881808', '#ffe888', 'lava'],
    '岩漿噴發': ['lavaboulder', '#ff6020', '#701808', '#ffe078', 'lite'],
    '熔岩怒濤': ['lavaboulder', '#ff6820', '#701808', '#ffe078', 'heavy'],
    '熔核爆裂': ['lavaboulder', '#ff5018', '#681008', '#fff4a0', 'core'],
    // ── 燼心地龍：專注熔岩與噴火（單體燼心龍爪 → 群體地龍吐息龍焰噴火 → 二階燼心焚城沖天岩漿柱） ──
    '燼心龍爪': ['s_claw', '#ff6020', '#801008', '#fff098', 'fire'],
    '地龍吐息': ['magmabreath', '#ff5818', '#901408', '#fff4a8', 'fire'],
    '燼心焚城': ['eruption', '#ff4818', '#801008', '#fff098', 'magma'],
    // ── 九霄鸞鳥：單體鸞喙 → 群體九霄焚羽(火羽流星雨) → 二階鸞火焚天(火鳳展翅火海) ──
    '鸞喙':     ['s_peck', '#ffaa30', '#d82810', '#fff8d0'],
    '九霄焚羽': ['feathers', '#ffaa30', '#d82810', '#fff8d0'],
    '鸞火焚天': ['phoenix', '#ffaa30', '#d82810', '#fff8d0'],
    // ── 畫戟戰魂：單體方天一戟 → 群體橫掃千軍 → 二階方天裂地 ──
    '方天一戟': ['s_sword', '#ff3828', '#781010', '#ffd880', 'halberd'],
    '橫掃千軍': ['spinblade', '#ff3828', '#781010', '#ffd880', 'halberd'],
    '方天裂地': ['halberd', '#ff3828', '#781010', '#ffd880'],
    // ── 破陣鬼將：單體破陣一刀 → 群體鬼兵衝陣 → 二階鬼將點兵 ──
    '破陣一刀': ['s_sword', '#ff4838', '#501028', '#ffd0b0', 'evil'],
    '鬼兵衝陣': ['barrage', '#ff4838', '#501028', '#ffd0b0', 'spear'],
    '鬼將點兵': ['barrage', '#ff3828', '#501028', '#ffe0b8', 'spear'],
    // ── 玄溟巨鰲／沉淵古鯨／流霞蛟王（水系單體／群體／二階全面分開） ──
    '巨鰲咬合': ['s_claw', '#40d0c0', '#144858', '#dcffff', 'bite'],
    '玄溟巨浪': ['tsunami', '#40c8d0', '#144868', '#dcffff', 'lite'],
    '玄甲歸墟': ['pressure', '#40d0c0', '#144858', '#dcffff'],
    '大潮吞天': ['tsunami', '#50b0ff', '#184080', '#e8fcff'],
    '巨鯨撞擊': ['s_smash', '#4898e8', '#142c58', '#d0f4ff', 'whale'],
    '深淵水壓': ['pressure', '#3a88d8', '#122854', '#c8f0ff'],
    '沉淵怒潮': ['tsunami', '#4898e8', '#142c58', '#d0f4ff'],
    '蛟牙':     ['s_claw', '#ff98c8', '#3878c8', '#fff4ff', 'bite'],
    '霞潮翻湧': ['xiatide', '#ff98c8', '#3878c8', '#fff4ff', 'lite'],
    '霞光覆海': ['xiatide', '#ff98c8', '#3878c8', '#fff4ff'],
    // ── 雷閣舊主：單體鐘杵／鎮宅雷爪 → 群體九霄雷鼓／無始鐘鳴 → 二階雷霆萬鈞 ──
    '鐘杵':     ['s_smash', '#ffec68', '#4060e8', '#ffffff', 'thunder'],
    '鎮宅雷爪': ['s_claw', '#ffec68', '#4060e8', '#ffffff', 'thunder'],
    '九霄雷鼓': ['howl', '#ffec68', '#4060e8', '#ffffff', 'thunder'],
    '無始鐘鳴': ['howl', '#ffe070', '#5060d0', '#ffffff', 'bell'],
    '雷霆萬鈞': ['thunder', '#ffec68', '#4060e8', '#ffffff'],
    // ── 天狼星獸／隕星天狗 ──
    '天狼噬':   ['s_claw', '#98b8ff', '#283080', '#ffffff', 'bite'],
    '星嚎':     ['howl', '#98b8ff', '#283080', '#ffffff', 'star'],
    '天狼嘯月': ['explosion', '#98b8ff', '#283080', '#ffffff', 'moon'],
    '天狼噬月': ['explosion', '#98b8ff', '#283080', '#ffffff', 'moon'],
    '天狗吞月': ['s_claw', '#ffb040', '#702048', '#fff4c0', 'bite'],
    '隕星墜':   ['explosion', '#ffb040', '#702048', '#fff4c0', 'meteor'],
    '隕星連墜': ['explosion', '#ffb040', '#702048', '#fff4c0', 'meteor'],
    // ── 殭屍王／玄尾妖狐／冥河擺渡人／千悔魘 ──
    '王屍爪':   ['s_claw', '#7ae858', '#245820', '#e4ffb8', 'poison'],
    '屍氣瀰漫': ['howl', '#7ae858', '#245820', '#e4ffb8', 'miasma'],
    '屍王號令': ['spirit', '#7ae858', '#245820', '#e4ffb8', 'ghost'],
    '萬屍朝王': ['spirit', '#7ae858', '#245820', '#e4ffb8', 'ghost'],
    '玄尾穿心': ['s_foxfire', '#c878ff', '#5818a0', '#e0f8ff'],
    '九尾狐火': ['foxfire', '#c878ff', '#5818a0', '#b8f0ff', 'nine'],
    '玄尾狐火': ['foxfire', '#b868ff', '#4c1498', '#c8f8ff', 'surge'],
    '九尾千幻': ['foxfire', '#d078ff', '#481090', '#d8fcff', 'illusion'],
    '渡魂槳':   ['s_smash', '#58ffd0', '#185048', '#e8fff8', 'oar'],
    '冥河倒灌': ['xiatide', '#58ffd0', '#185048', '#e8fff8', 'lite'],
    '冥河引渡': ['spirit', '#58ffd0', '#185048', '#e8fff8', 'river'],
    '悔之刺':   ['s_thorn', '#ff60a0', '#581848', '#ffe0f0'],
    '千悔夢魘': ['howl', '#ff60a0', '#581848', '#ffe0f0', 'miasma'],
    '千悔纏心': ['laser', '#ff60a0', '#581848', '#ffe0f0', 'tri'],
    // ── 最終主線三砂衛／司歲／蝕歲龍 ──
    '昨日之拳': ['s_smash', '#f4c450', '#b83820', '#fff8d8', 'sand'],
    '流砂倒捲': ['magmabreath', '#f4c450', '#b83820', '#fff8d8', 'sand'],
    '昨日重現': ['time', '#f4c450', '#b83820', '#fff8d8'],
    '此刻一擊': ['s_stasis', '#8cd4ff', '#284888', '#ffffff'],
    '凝時砂暴': ['stasisstorm', '#8cd4ff', '#284888', '#ffffff'],
    '此刻凝滯': ['timestop', '#8cd4ff', '#284888', '#ffffff'],
    '來日荊棘': ['s_thorn', '#ffe078', '#986020', '#ffffff'],
    '砂丘崩塌': ['eruption', '#ffe078', '#986020', '#ffffff', 'lite'],
    '來日無多': ['barrage', '#ffe078', '#986020', '#ffffff', 'thorn'],
    '歲月一刻': ['s_pillar', '#ffe070', '#885820', '#ffffff'],
    '歲簿勾銷': ['time', '#ffe070', '#885820', '#ffffff'],
    '光陰逆流': ['time', '#7ff0ff', '#483498', '#ffffff'],
    '光陰倒懸': ['time', '#7ff0ff', '#483498', '#ffffff'],
    '吞日一咬': ['s_claw', '#ffd060', '#5a2088', '#fff8d8', 'bite'],
    '舊日砂息': ['magmabreath', '#ffd060', '#5a2088', '#fff8d8', 'sand'],
    '吞年':     ['explosion', '#ffd060', '#5a2088', '#fff8d8', 'eclipse'],
    '蝕盡萬古': ['explosion', '#ff4828', '#220618', '#ffe0a0', 'eclipse'],
    // ── 全 27 隻頭目召喚招（BOSS55.T）：在頭目右側小怪位施法召出，不打向隊伍也不再誤播群體大爆炸 ──
    '岩漿化生': ['summon', '#ff6820', '#781808', '#ffe888', 'lava'],
    '熔爐孵火': ['summon', '#ff5818', '#781008', '#fff098', 'lava'],
    '召舊部':   ['summon', '#7ae858', '#245820', '#e4ffb8', 'drum'],
    '揮旗聚兵': ['summon', '#ff4030', '#781010', '#ffd880', 'drum'],
    '擂鼓點兵': ['summon', '#ff4838', '#501028', '#ffd0b0', 'drum'],
    '狐火喚靈': ['summon', '#c878ff', '#5818a0', '#d8f8ff', 'fox'],
    '劍冢迴響': ['summon', '#b8e4ff', '#4060a0', '#ffffff', 'sword'],
    '劍林豎起': ['summon', '#ffe888', '#986820', '#ffffff', 'sword'],
    '心魔分影': ['summon', '#ff3858', '#480820', '#ffd0d8', 'sword'],
    '星嚎喚群': ['summon', '#98b8ff', '#283080', '#ffffff', 'star'],
    '流星化獸': ['summon', '#ffb040', '#702048', '#fff4c0', 'star'],
    '百鳥來朝': ['summon', '#ffaa30', '#d82810', '#fff8d0', 'star'],
    '悔念成形': ['summon', '#ff60a0', '#581848', '#ffe0f0', 'star'],
    '霞浪捲鱗': ['summon', '#ff98c8', '#3878c8', '#fff4ff', 'water'],
    '海眼漩渦': ['summon', '#40d0c0', '#144858', '#dcffff', 'water'],
    '鯨歌引魚': ['summon', '#4898e8', '#142c58', '#d0f4ff', 'water'],
    '渡魂上岸': ['summon', '#58ffd0', '#185048', '#e8fff8', 'water'],
    '機匣吐偶': ['summon', '#f0c060', '#785020', '#fff4c8', 'mech'],
    '萬機開匣': ['summon', '#88d0ff', '#2848a8', '#fff8d0', 'mech'],
    '冰樹叢生': ['summon', '#9ce8ff', '#2868b8', '#ffffff', 'ice'],
    '鏡中走出': ['summon', '#e4e8ff', '#6a48c8', '#ffffff', 'mirror'],
    '鼓聲喚守': ['summon', '#ffec68', '#4060e8', '#ffffff', 'drum'],
    '流砂聚形': ['summon', '#f4c450', '#b83820', '#fff8d8', 'sand'],
    '凝砂成兵': ['summon', '#8cd4ff', '#284888', '#ffffff', 'sand'],
    '砂中來客': ['summon', '#ffe078', '#986020', '#ffffff', 'sand'],
    '光陰回流': ['summon', '#7ff0ff', '#483498', '#ffffff', 'sand'],
    '吐出舊日': ['summon', '#ffd060', '#5a2088', '#fff8d8', 'sand'],
  };

  // 每種大招對應的精準視覺命中時刻（供扣血同步用）
  const IMP_BY_TYPE = {
    laser: 0.14, eruption: 0.28, phoenix: 0.30, halberd: 0.32, explosion: 0.36,
    barrage: 0.18, onesword: 0.52, skyblade: 0.38, heartblade: 0.30, frost: 0.30,
    thunder: 0.16, tsunami: 0.32, xiatide: 0.30, time: 0.42, spirit: 0.34,
    volley: 0.20, spinblade: 0.24, feathers: 0.22, magmabreath: 0.24, blizzard: 0.26, pressure: 0.28, howl: 0.24, swordvortex: 0.32, swordpierce: 0.34,
    mirrorray: 0.22, mirrorcannon: 0.38, stasisstorm: 0.28, timestop: 0.44, lavaboulder: 0.30, foxfire: 0.26, summon: 0.35,
    s_pillar: 0.28, s_beam: 0.22, s_ice: 0.26, s_sword: 0.26, s_claw: 0.22, s_smash: 0.28, s_thorn: 0.24, s_peck: 0.26, s_mirror: 0.28, s_stasis: 0.26, s_foxfire: 0.26,
  };

  function specOf(id, name) {
    if (name && ULT_BY_NAME[name]) return ULT_BY_NAME[name];
    const D = typeof PH113D !== 'undefined' && PH113D[id];
    const c = (D && D.ph && D.ph[0] && D.ph[0].aura && D.ph[0].aura.c) || ['#ff5030', '#701818', '#ffe0a0'];
    return ['explosion', c[0], c[1], c[2], 'meteor'];
  }

  // 輔助：計算隊伍中心高度（確保激光炮等精準打在角色身上，不飛在頭頂）。只打一個人的殺招（one）就對準那個人
  const partyTarget = (e) => {
    const one = e.tg && (e.one || (e.k === 'kill74' && !e.aoe));
    const T = one ? [e.tg] : e.party && e.party.length ? e.party : [{ x: 76, y: 146 }];
    const tx = T.reduce((s, m) => s + m.x, 0) / T.length;
    const ty = T.reduce((s, m) => s + (m.y || 146), 0) / T.length;
    return { T, tx, ty: Math.min(154, Math.max(134, ty)) };
  };

  const SUM = {};   // 後面的檔案登記的召喚畫面（PXFX148.sum）
  // 王牌大招純像素繪製函式
  const DRAW_ULT = {
    // 1. 巨型像素激光炮：精準對準角色高度＋「三發連射點打 → 蓄能頓點 → 第四發貫穿全場巨型大炮」節奏！
    laser(g, e, p, c1, c2, c3, sub) {
      const b = e.from, { T, tx, ty } = partyTarget(e);
      // 炮口：對高浮空頭目（如萬機天樞）將發射光球往下壓向角色高度，確保光束實打實貫穿角色
      const fx = Math.max(175, b.x - 16), fyRaw = Math.min(146, Math.max(76, b.y - 4));
      const fy = lerp(fyRaw, ty, 0.52);
      const dark = 0.52 * seg(p, 0, 0.1) * (1 - seg(p, 0.86, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#04020c', dark);
      let fl = 0;

      // —— 前三發快節奏連射（砰、砰、砰）：0.08~0.19、0.22~0.33、0.36~0.47 ——
      const shots = [[0.08, 0.19], [0.22, 0.33], [0.36, 0.47]];
      shots.forEach(([s0, s1], idx) => {
        const pre = seg(p, s0 - 0.06, s0);
        if (pre > 0 && pre < 1) {
          LIT(g, () => {
            FX.disc(g, fx, fy, 3 + pre * 8, 3 + pre * 8, c1, 0.8 * pre);
            FX.line(g, fx, fy, 0, ty + (idx - 1) * 4, 1, c3, 0.45 * pre);
          });
        }
        const sq = seg(p, s0, s1);
        if (sq > 0 && sq < 1) {
          SND(e, 'ls' + idx, 'x_zap');
          const m = T[idx % T.length], my = Math.min(156, Math.max(134, (m.y || ty) + (idx - 1) * 3));
          const sx = sub === 'mirror' ? fx - 18 + (idx - 1) * 26 : fx;
          const sy = sub === 'mirror' ? 46 + idx * 36 : fy;
          const dx = m.x - sx, dy = my - sy, ext = dx < -10 ? (sx + 10) / -dx : 1.5;
          const ex = sx + dx * ext, ey = Math.min(172, Math.max(10, sy + dy * ext));
          const env = Math.sin(sq * PI), w = Math.max(2, Math.round(11 * env));
          FX.once(e, 'lsh' + idx, () => { SHAKE(0.38); E.burst(m.x, my, 10, ['#ffffff', c3, c1], 75, 0.42); });
          LIT(g, () => {
            if (sub === 'mirror') {
              // 無相鏡獄：折射菱形鏡面
              FX.ring(g, sx, sy, 10, 1.5, c3, 0.9 * env);
              FX.star(g, sx, sy, 8, '#ffffff', env, 4);
            }
            FX.line(g, sx, sy, ex, ey, w + 4, c2, 0.55 * env);
            FX.line(g, sx, sy, ex, ey, w, c1, 0.92 * env);
            FX.line(g, sx, sy, ex, ey, Math.max(2, w * 0.36), '#ffffff', env);
            FX.disc(g, m.x, my, 8 * env, 8 * env, c3, 0.85 * env);
          });
          if (sq < 0.25) fl = Math.max(fl, 0.22);
        }
      });

      // —— 第四發前蓄能頓點（0.47~0.60）：壓低對準角色高度 ty、高速聚光 ——
      const chg = seg(p, 0.47, 0.60);
      if (chg > 0 && chg < 1) {
        SND(e, 'chg', 'enemy_charge');
        const by = lerp(fy, ty, OUT(chg));
        LIT(g, () => {
          for (let i = 0; i < 16; i++) {
            const an = i * PI / 8 + chg * 4.5, r = (1 - chg) * 56 + 4;
            FX.line(g, fx + Math.cos(an) * r, by + Math.sin(an) * r, fx + Math.cos(an) * Math.max(2, r - 9), by + Math.sin(an) * Math.max(2, r - 9), 2, i % 2 ? c1 : c3, 0.95);
          }
          FX.disc(g, fx, by, 5 + chg * 17, 5 + chg * 17, c1, 0.9);
          FX.disc(g, fx, by, 2 + chg * 10, 2 + chg * 10, '#ffffff', 1);
          FX.line(g, fx, by, 0, ty, 1.5, c3, 0.8 * chg);
          FX.ring(g, fx, by, Math.max(3, (1 - chg) * 38), 2.2, c1, chg);
        });
      }

      // —— 第四發：貫穿全場的巨型像素激光大炮！（0.60~0.96，直擊角色高度 ty）——
      const q = seg(p, 0.60, 0.96);
      if (q > 0 && q < 1) {
        SND(e, 'fire', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.92); for (const m of T) E.burst(m.x, m.y || ty, 20, ['#ffffff', c3, c1, c2], 110, 0.72); });
        const env = q < 0.14 ? OUT(q / 0.14) : 1 - seg(q, 0.56, 1);
        const flk = 0.88 + 0.12 * Math.sin(p * 160), H0 = Math.max(2, Math.round(44 * env * flk));
        const len = Math.round(lerp(0, fx + 20, OUT(Math.min(1, q * 7))));
        const x0 = Math.max(0, fx - len);
        LIT(g, () => {
          P(g, x0, ty - H0 / 2 - 4, fx - x0, H0 + 8, c2, 0.68 * env);
          P(g, x0, ty - H0 / 2, fx - x0, H0, c1, 0.94 * env);
          P(g, x0, ty - H0 * 0.28, fx - x0, Math.max(2, H0 * 0.56), c3, 0.96 * env);
          P(g, x0, ty - H0 * 0.14, fx - x0, Math.max(2, H0 * 0.28), '#ffffff', env);
          for (let j = 0; j < 6; j++) {
            const u = fr(q * 3.4 + j / 6), rx = lerp(fx, 0, u);
            FX.ring(g, rx, ty, 6 + (1 - u) * 15 * env, 2, c3, 0.9 * env, 2.2);
            const sy = ty + (H(j + Math.floor(p * 30), 4) - 0.5) * (H0 + 12);
            P(g, rx - 12, sy, 14, 2, j % 2 ? '#ffffff' : c1, 0.88 * env);
          }
          FX.disc(g, fx, ty, 22 * env * flk, 24 * env * flk, c1, 0.85 * env);
          FX.disc(g, fx, ty, 12 * env * flk, 14 * env * flk, '#ffffff', env);
          P(g, 0, GY - 2, fx, 4, c1, 0.5 * env);
          for (const m of T) pxCracks(g, m.x, GY, 20 * env + 6, Math.round(m.x), env, c3);
        });
        if (q < 0.14) fl = Math.max(fl, 0.68);
      }
      return { flash: fl };
    },

    // 2. 衝天熔岩大噴發（燼心地龍、熔岩石魔專屬：濃稠岩漿＋焦黑熔岩塊＋地裂噴湧）
    eruption(g, e, p, c1, c2, c3, sub) {
      const imp = 0.28, { T } = partyTarget(e);
      const dark = 0.48 * seg(p, 0, 0.18) * (1 - seg(p, 0.8, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#140302', dark);
      if (p < imp + 0.15) {
        const u = seg(p, 0, imp);
        SND(e, 'rum', 'x_quake');
        T.forEach((m, j) => {
          pxCracks(g, m.x, GY, 10 + u * 28, j * 7 + 3, 0.95, c1);
          LIT(g, () => { FX.disc(g, m.x, GY, 8 + u * 16, 3 + u * 2.5, c1, 0.85 * u); FX.disc(g, m.x, GY, 4 + u * 9, 2, c3, u); });
        });
      }
      const q = seg(p, imp, 0.95);
      if (q > 0 && q < 1) {
        SND(e, 'erupt', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.88); T.forEach(m => E.burst(m.x, 150, 22, ['#ffffff', c3, c1, '#2a0c08'], 110, 0.75, 130, 2)); });
        const xs = T.map(m => m.x);
        const cols = [...xs, (xs[0] + (xs[xs.length - 1] || xs[0])) / 2];
        cols.forEach((cx, j) => {
          const u = seg(q, j * 0.05, j * 0.05 + 0.72); if (u <= 0 || u >= 1) return;
          const env = Math.sin(u * PI), hh = Math.round(Math.min(176, OUT(Math.min(1, u * 3)) * 185 * (0.85 + 0.15 * env))), ww = Math.round(10 + env * 12);
          // 濃稠岩漿柱：外層暗黑熔岩殼 → 暗紅 → 橘紅 → 黃白岩漿芯
          P(g, cx - ww - 4, GY - hh, (ww + 4) * 2, hh, '#2a0a06', 0.75 * env);
          P(g, cx - ww - 2, GY - hh, (ww + 2) * 2, hh, c2, 0.9 * env);
          P(g, cx - ww, GY - hh, ww * 2, hh, c1, 0.95 * env);
          P(g, cx - Math.max(3, ww * 0.42), GY - hh, Math.max(6, ww * 0.84), hh, c3, env);
          Ult201.crest(g, cx, GY - hh, ww, p * 40 + j, c1, c2, c3, env);
          FX.disc(g, cx, GY - 2, ww * 1.7, 7, c2, 0.92 * env);
          FX.disc(g, cx, GY - 2, ww * 1.1, 4, c1, 0.95 * env);
          FX.ring(g, cx, GY, 10 + u * 46, 3 * (1 - u) + 0.5, c3, 1 - u, 0.25);
          // 飛濺帶黑曜硬殼的黏稠熔岩塊
          for (let k = 0; k < 7; k++) {
            const side = k % 2 ? 1 : -1, vx = side * (16 + H(k + j * 5, 17) * 38), vy = -95 - H(k + j * 5, 21) * 58;
            const px = cx + vx * u, py = GY - 10 + vy * u + 175 * u * u;
            if (py < 174) {
              P(g, px - 3, py - 3, 6, 5, '#260a06', 1 - u);
              P(g, px - 2, py - 2, 4, 3, k % 2 ? c3 : c1, 1 - u);
            }
          }
        });
        if (sub === 'lite') Ult201.dune(g, xs[0] - 42, xs[xs.length - 1] + 58, q, c1, c2, c3);   // 砂丘崩塌：砂子埋到膝蓋
      }
      return { flash: p >= imp && p < imp + 0.08 ? 0.52 : 0 };
    },

    // 2B. 九霄鸞鳥專屬：神鳥純粹烈焰（火鳳展翅剪影＋燃燒金羽螺旋＋熾炎火海橫掃，完全不含岩漿黑石）
    phoenix(g, e, p, c1, c2, c3) {
      const imp = 0.30, b = e.from, { T, tx, ty } = partyTarget(e);
      const dark = 0.45 * seg(p, 0, 0.16) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#180604', dark);
      SND(e, 'phx', 'spell_fire');
      // 蓄勢展翅：巨大火焰雙翼在九霄展開
      const wing = seg(p, 0, 0.52), wa = Math.sin(wing * PI) * (1 - seg(p, imp, imp + 0.07));
      if (wa > 0.02) {
        const span = 34 + OUT(wing) * 78, wx = b.x - 6, wy = Math.max(48, b.y - 14);
        LIT(g, () => {
          for (let side of [-1, 1]) {
            for (let f = 0; f < 5; f++) {
              const an = (side < 0 ? PI : 0) + side * (-0.55 + f * 0.24), len = span * (1 - f * 0.12);
              const ex = wx + Math.cos(an) * len, ey = wy + Math.sin(an) * len * 0.68 - 10;
              FX.line(g, wx, wy, ex, ey, (10 - f) * wa, c2, 0.55 * wa);
              FX.line(g, wx, wy, ex, ey, (5 - f * 0.6) * wa, c1, 0.85 * wa);
              FX.line(g, wx, wy, ex, ey, 2 * wa, c3, wa);
              for (const u of [0.55, 0.75, 1]) FX.disc(g, lerp(wx, ex, u), lerp(wy, ey, u) + 2 + u * 2, 4 * wa, (2 + u * 3) * wa, u > 0.9 ? c3 : c1, 0.9 * wa);
            }
          }
          FX.disc(g, wx, wy, 18 * wa, 18 * wa, c3, 0.85 * wa);
        });
        for (let k = -2; k <= 2; k++) { const s = Math.sin(p * 20 + k) * 3; Ult201.quill(g, wx + k * 3, wy + 10, wx + k * 5 + s, wy + 30, wx + k * 13 - s, wy + (58 - Math.abs(k) * 7) * OUT(wing), 5, c1, c2, c3, wa); }
        const hy = wy - 30 * OUT(Math.min(1, wing * 2)); Ult201.quill(g, wx, wy - 4, wx + 6, wy - 18, wx - 3, hy, 9, c1, c2, c3, wa);
        for (const [dx, dy] of [[5, -10], [9, -8], [11, -4]]) { FX.line(g, wx - 3, hy, wx + dx, hy + dy, 1, c1, wa); FX.disc(g, wx + dx, hy + dy, 2, 2, c3, wa); }
        FX.disc(g, wx - 4, hy, 6, 5, c1, wa); FX.disc(g, wx - 5, hy - 1, 3, 2, c3, wa); P(g, wx - 15, hy, 7, 2, '#fff8d8', wa); P(g, wx - 12, hy + 2, 4, 1, '#ffd070', wa); P(g, wx - 7, hy - 2, 2, 2, '#38100c', wa);
      }
      // 爆發期：熾熱火焰風暴＋漫天燃燒金色火羽席捲隊伍
      const q = seg(p, imp, 0.96);
      if (q > 0 && q < 1) {
        SND(e, 'phx2', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.85); T.forEach(m => E.burst(m.x, m.y || ty, 22, ['#ffffff', c3, c1, c2], 105, 0.72)); });
        const env = Math.sin(q * PI), go = OUT(Math.min(1, q * 1.3)), fx = lerp(b.x - 6, tx - 34, go), fy = lerp(b.y - 14, ty - 34, go) - Math.sin(go * PI) * 10;
        LIT(g, () => {
          // 橫掃全場的熾熱火浪弧帶：從火鳳身後拖出來，中間散開、兩頭收攏
          for (let k = 0; k < 5; k++) {
            const oy = (k - 2) * 14, at = (u) => [lerp(b.x, fx + 22, u), lerp(b.y - 12 + oy * 0.4, fy + 4 + oy * 0.16, u) + Math.sin(u * PI) * (oy * 0.8 + Math.sin(u * 9 - p * 34 + k) * 5)], w = (u) => 0.4 + 0.6 * u, n = Math.max(8, Math.round(Math.abs(b.x - fx))), u0 = seg(q, 0.3, 0.95) * 0.85 + k * 0.012, on = (v) => (u) => u < u0 ? 0 : v * Math.min(1, (u - u0) * 6);   // 尾巴慢慢離開頭目，跟著鳳走
            Fx201.run(g, n, at, on((12 * env) * 0.9), c2, 0.42 * env); Fx201.run(g, n, at, (u) => on(6 * env)(u) * w(u), c1, 0.78 * env); Fx201.run(g, n, at, on(2 * env), c3, 0.95 * env);
          }
          // 螺旋狂舞的燃燒火羽
          for (let i = 0; i < 26; i++) {
            const u = fr(q * 1.4 + H(i, 3)), x = lerp(b.x + 10, -20, u);
            const y = 30 + H(i, 5) * 125 + Math.sin(u * 12 + i) * 12;
            const fa = Math.sin(u * PI) * (1 - seg(q, 0.7, 1));
            P(g, x, y, 6, 2, i % 3 ? c1 : c3, fa);
            P(g, x + 5, y, 3, 1, '#ffffff', fa);
          }
          // 角色周圍升騰的螺旋火環
          T.forEach((m, j) => {
            FX.ring(g, m.x, GY, 8 + q * 44, 3 * (1 - q) + 0.5, c1, 1 - q, 0.25);
            FX.ring(g, m.x, (m.y || ty) - q * 36, 12 + q * 14, 2, c3, 0.9 * (1 - q), 0.35);
          });
        });
        for (let i = 0; i < 13; i++) { const h = seg(q, 0.12 + i * 0.012, 0.3 + i * 0.012) * (1 - seg(q, 0.66, 0.98)); if (h > 0.05) Ult201.flame(g, tx - 64 + i * 10.6, GY + 3, 5 + H(i, 15) * 3, (11 + H(i, 17) * 15) * h * (0.85 + 0.15 * Math.sin(p * 40 + i * 2.3)), p * 26 + i * 2, c1, c2, c3, 0.95); }   // 腳下一片火海
        Ult201.phoenix(g, fx, fy, 1.05, p * 30, Math.min(1, env * 1.5), c1, c2, c3);
      }
      return { flash: p >= imp && p < imp + 0.08 ? 0.58 : 0 };
    },

    // 2C. 畫戟戰魂專屬：血煞方天畫戟裂地斬
    halberd(g, e, p, c1, c2, c3) {
      const imp = 0.32, { T, tx, ty } = partyTarget(e);
      const dark = 0.55 * seg(p, 0, 0.18) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#120204', dark);
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'hb', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.9); T.forEach(m => E.burst(m.x, m.y || ty, 18, ['#ffffff', c3, c1, c2], 105, 0.7)); });
        const a = 1 - seg(q, 0.5, 1), sw = OUT(Math.min(1, q * 2.4)), hx = lerp(240, tx - 36, sw);
        LIT(g, () => {
          // 巨大血紅月牙戟光橫掃劈裂
          g.lineCap = 'round';
          g.globalAlpha = CL(0.55 * a); g.strokeStyle = c2; g.lineWidth = 20 * a;
          g.beginPath(); g.ellipse(hx + 28, ty - 16, 42, 68, -0.25, PI * 0.58, PI * 1.42); g.stroke();
          g.globalAlpha = CL(0.92 * a); g.strokeStyle = c1; g.lineWidth = 9 * a;
          g.beginPath(); g.ellipse(hx + 28, ty - 16, 42, 68, -0.25, PI * 0.62, PI * 1.38); g.stroke();
          g.globalAlpha = CL(a); g.strokeStyle = c3; g.lineWidth = 3 * a;
          g.beginPath(); g.ellipse(hx + 28, ty - 16, 42, 68, -0.25, PI * 0.66, PI * 1.34); g.stroke();
          // 地面裂開＋血煞戰氣衝天
          pxCracks(g, tx, GY, 18 + q * 54, 41, a, c1);
          FX.ring(g, tx, GY, 12 + q * 130, 3.5 * a + 0.5, c3, a, 0.22);
        });
      }
      return { flash: p >= imp && p < imp + 0.08 ? 0.62 : 0 };
    },

    // 3. 黑日／流星大爆炸：巨型天體壓落 → 反白頓點 → 多層像素爆炸球體急劇膨脹＋焦黑地裂
    explosion(g, e, p, c1, c2, c3, sub) {
      const imp = 0.36, { T, tx } = partyTarget(e);
      const cx = tx, cy = 128;
      const dark = 0.62 * seg(p, 0, 0.22) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#06020c', dark);
      if (p < imp) {
        const u = IN(seg(p, 0, imp));
        SND(e, 'fall', 'spell_meteor');
        const sx = cx + 95, sy = -22, x = lerp(sx, cx, u), y = lerp(sy, cy, u), R = sub === 'eclipse' ? 12 + u * 20 : 8 + u * 12;
        if (sub === 'eclipse') {
          LIT(g, () => FX.disc(g, cx, lerp(28, cy, u), R + 6, R + 6, c1, 0.85));
          FX.disc(g, cx, lerp(28, cy, u), R, R, '#0a0210', 1);
          FX.ring(g, cx, lerp(28, cy, u), R + 2, 2, c3, 0.95);
        } else {
          LIT(g, () => { FX.line(g, sx, sy, x, y, 12, c1, 0.55); FX.line(g, sx, sy, x, y, 5, c3, 0.9); });
          FX.disc(g, x, y, R + 4, R + 4, c1, 0.9);
          FX.disc(g, x, y, R, R, sub === 'moon' ? '#e8f0ff' : c3, 1);
          if (sub === 'moon') Ult201.moon(g, x, y, R, 1);
          else { for (let k = 0; k < 5; k++) FX.disc(g, x + 8 + k * 5 + Math.sin(p * 60 + k) * 2, y - 13 - k * 7, 7 - k, 6 - k, k % 2 ? c3 : c1, 0.9); Ult201.rock(g, x, y, R * 0.88, 5, c1, c3, 1); }
        }
      }
      if (e.name === '隕星連墜') for (const [st, ox, r] of [[0.02, -40, 7], [0.14, 42, 8], [0.44, -30, 8], [0.52, 40, 7], [0.6, 4, 9]]) {   // 大的那顆前後，小的一顆接一顆
        const hit = st + 0.2, k = seg(p, st, hit), bq = seg(p, hit, hit + 0.24), hx = cx + ox, x = hx + 60 * (1 - IN(k)), y = lerp(-14, GY - 8, IN(k));
        if (k > 0 && k < 1) { LIT(g, () => { FX.line(g, x + 26, y - 38, x, y, 7, c1, 0.5); FX.line(g, x + 18, y - 26, x, y, 3, c3, 0.9); FX.disc(g, x, y, r + 2, r + 2, c1, 0.8); }); Ult201.rock(g, x, y, r, 3 + Math.round(ox / 9), c1, c3, 1); }
        if (bq > 0 && bq < 1) { FX.once(e, 'mt' + ox, () => { SHAKE(0.6); E.burst(hx, GY - 10, 14, ['#ffffff', c3, c1], 90, 0.55); }); DRAW_ULT._debris(g, hx, GY - 8, 7, bq, 13 + ox, c1, c3, 1 - bq); LIT(g, () => { FX.disc(g, hx, GY - 8, 9 + bq * 10, 8 + bq * 7, c1, 0.8 * (1 - bq)); FX.disc(g, hx, GY - 8, 6 * (1 - bq), 5 * (1 - bq), c3, 1 - bq); FX.ring(g, hx, GY, 6 + bq * 34, 2 * (1 - bq) + 0.5, c3, 1 - bq, 0.24); }); }
      }
      const q = seg(p, imp, 0.96);
      if (q > 0 && q < 1) {
        SND(e, 'boom', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.95); E.burst(cx, cy, 36, ['#ffffff', c3, c1, c2], 130, 0.85, 80, 2); });
        const a = 1 - seg(q, 0.55, 1), grow = OUT(Math.min(1, q * 2.2)), R = 16 + grow * 62;
        for (let k = 0; k < 7; k++) {
          const an = k * PI * 2 / 7 + 0.3, d = R * 0.45, rr = R * (0.45 + 0.15 * (k % 2));
          FX.disc(g, cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.72, rr, rr * 0.85, c2, 0.85 * a);
        }
        FX.disc(g, cx, cy, R * 0.88, R * 0.76, c1, 0.95 * a);
        FX.disc(g, cx, cy - 3, R * 0.62, R * 0.52, c3, a);
        Ult201.boil(g, cx, cy, R, q, c1, c2, c3, a);
        if (q < 0.38) FX.disc(g, cx, cy - 4, R * 0.42, R * 0.36, '#ffffff', 1 - q / 0.38);
        FX.ring(g, cx, GY, 14 + q * 165, 4 * a + 1, c3, a, 0.22);
        FX.ring(g, cx, GY, 8 + q * 120, 2.5 * a + 0.5, c1, a, 0.22);
        pxCracks(g, cx, GY, 16 + grow * 48, 19, a, c3);
        for (let i = 0; i < 20; i++) {
          const an = i * PI / 10 + H(i, 7) * 0.3, dd = 12 + q * (70 + H(i, 9) * 85);
          P(g, cx + Math.cos(an) * dd, cy + Math.sin(an) * dd * 0.65 - q * 14, 3, 2, i % 2 ? c3 : c1, a);
        }
      }
      return { flash: p >= imp && p < imp + 0.1 ? 0.72 : 0 };
    },

    // 4. 彈幕系細分：萬劍齊發(sword)｜機關弩雨(bolt)｜鬼兵長槍衝鋒(spear)｜流沙地刺(thorn)
    barrage(g, e, p, c1, c2, c3, sub) {
      const b = e.from, { T, tx, ty } = partyTarget(e);
      const dark = 0.42 * seg(p, 0, 0.18) * (1 - seg(p, 0.8, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#040410', dark);
      const N = sub === 'spear' ? 14 : 22;
      SND(e, 'bar', 'spell_arrowrain');
      if (sub === 'thorn') {
        // 砂衛・來日：流沙暴橫捲＋破地金色砂棘連環刺出
        const a = 1 - seg(p, 0.78, 1);
        for (let i = 0; i < 28; i++) {
          const u = fr(p * 1.8 + H(i, 2)), sx = 330 - u * 360, sy = 110 + H(i, 4) * 56;
          P(g, sx, sy, 8, 1, i % 2 ? c1 : c3, 0.7 * a);
        }
        for (let i = 0; i < 14; i++) {
          const st = 0.12 + i * 0.04, q = seg(p, st, st + 0.38); if (q <= 0 || q >= 1) continue;
          const m = T[i % T.length], sx = m.x + (H(i, 7) - 0.5) * 44, h2 = Math.round(Math.sin(q * PI) * (34 + H(i, 9) * 26));
          Ult201.thorn(g, sx, h2, 4, (H(i, 11) - 0.5) * 22, c1, c2, c3, 0.95);
          if (q > 0.25) FX.once(e, 'thn' + i, () => { if (i % 3 === 0) { SHAKE(0.35); E.burst(sx, GY - 12, 6, ['#ffffff', c3, c1], 60, 0.4); } });
        }
        return { flash: p > 0.2 && p < 0.26 ? 0.35 : 0 };
      }
      for (let i = 0; i < N; i++) {
        const tg = T[i % T.length], st = 0.06 + (i / N) * 0.45, q = seg(p, st, st + 0.22);
        const sx = sub === 'sword' ? tg.x + 65 + (H(i, 3) - 0.5) * 70 : sub === 'spear' ? 280 + (i % 3) * 14 : b.x - 10 + (H(i, 3) - 0.5) * 28;
        const sy = sub === 'sword' ? 8 + (i % 3) * 11 : sub === 'spear' ? 124 + (i % 5) * 9 : b.y - 24 + (H(i, 5) - 0.5) * 44;
        const tgx = tg.x + (H(i, 7) - 0.5) * 24, tgy = (tg.y || ty) + (H(i, 9) - 0.5) * 16;
        if (q > 0 && q < 1) {
          const x = lerp(sx, tgx, IN(q)), y = lerp(sy, tgy, IN(q));
          const x0 = lerp(sx, tgx, Math.max(0, IN(q) - 0.28)), y0 = lerp(sy, tgy, Math.max(0, IN(q) - 0.28));
          const an = Math.atan2(tgy - sy, tgx - sx), cs = Math.cos(an), sn = Math.sin(an);
          LIT(g, () => {
            FX.line(g, x0, y0, x, y, sub === 'spear' ? 5 : 4, c1, 0.65);
            FX.line(g, x0, y0, x, y, 1.5, c3, 1);
            if (sub === 'sword') {
              // 明確的飛劍劍格十字
              FX.line(g, x - cs * 8 - sn * 3.5, y - sn * 8 + cs * 3.5, x - cs * 8 + sn * 3.5, y - sn * 8 - cs * 3.5, 1.5, c3, 0.95);
            } else if (sub === 'spear') {
              // 鬼兵紅纓長槍頭
              FX.disc(g, x, y, 3, 3, '#ffffff', 0.95);
              P(g, x - cs * 8, y - sn * 8, 4, 2, '#ff2020', 0.9);
            } else {
              FX.star(g, x, y, 4, '#ffffff', 0.9, 4);
            }
          });
        } else if (q >= 1) {
          FX.once(e, 'bh' + i, () => { if (i % 3 === 0) { SHAKE(0.35); E.burst(tgx, tgy, 6, ['#ffffff', c3, c1], 65, 0.4); } });
          const u = seg(p, st + 0.22, st + 0.42);
          if (u < 1) { FX.star(g, tgx, tgy, 7 * (1 - u) + 2, '#ffffff', 1 - u, 4); FX.ring(g, tgx, tgy, 3 + u * 14, 1.5, c1, 1 - u); }
        }
      }
      const fin = seg(p, 0.72, 0.98);
      if (fin > 0 && fin < 1) {
        const a = 1 - fin;
        FX.once(e, 'bfin', () => { SHAKE(0.7); E.burst(tx, 144, 24, ['#ffffff', c3, c1, c2], 105, 0.65); });
        LIT(g, () => { FX.ring(g, tx, GY, 10 + fin * 110, 3 * a + 0.5, c3, a, 0.22); pxCracks(g, tx, GY, 14 + fin * 30, 37, a, c1); });
      }
      return { flash: fin > 0 && fin < 0.08 ? 0.5 : 0 };
    },

    // 4B. 無名劍魄專屬：無名一劍（比照劍無歸「無名一劍」拉長節奏：天地一暗→劍光凝點→疾馳一線→橫斷全畫面空間裂縫）
    onesword(g, e, p, c1, c2, c3) {
      const imp = 0.52, b = e.from, { T, ty } = partyTarget(e), t = e.tg || T[0];
      const cy = Math.min(152, Math.max(122, t.y || ty)), bx = b ? b.x - 16 : 230, by = b ? Math.max(52, b.y - 10) : 110;
      const dark = p < 0.28 ? 0.68 * (p / 0.28) : 0.68 * (1 - seg(p, 0.72, 0.96));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#02040c', dark);
      if (p < imp) {
        const u = seg(p, 0, 0.38), pulse = 0.7 + 0.3 * Math.sin(p * 26);
        SND(e, 'os0', 'enemy_charge');
        LIT(g, () => {
          FX.disc(g, bx, by, (6 + u * 11) * pulse, (6 + u * 11) * pulse, c1, 0.72);
          P(g, bx - 1, by - 1, 3, 3, '#ffffff', 1);
          FX.star(g, bx, by, 5 + u * 14, '#ffffff', 0.85, 4);
        });
      }
      const mv = seg(p, 0.26, imp - 0.04);
      if (mv > 0 && mv < 1) {
        const x = lerp(bx, t.x + 16, OUT(mv)), y = lerp(by, cy, OUT(mv));
        LIT(g, () => {
          FX.line(g, x + 18, y, x, y, 2, c1, 0.92);
          FX.disc(g, x, y, 3.5, 3.5, '#ffffff', 0.95);
        });
      }
      const q = seg(p, imp - 0.04, 0.96);
      if (q > 0 && q < 1) {
        SND(e, 'os1', 'x_slash');
        if (p >= imp) FX.once(e, 'shk', () => { SHAKE(0.72); E.burst(t.x, cy, 28, ['#ffffff', c1, c2, '#ffe8a0'], 112, 0.75); });
        const drawW = 320 * Math.min(1, q * 4.2);
        const a = 1 - seg(p, imp + 0.08, 0.96);
        const sep = p >= imp ? Math.round(OUT(Math.min(1, seg(p, imp, 0.85) * 2.4)) * 11) : 0;
        if (sep > 0) P(g, 0, cy - sep, 320, sep * 2, '#060814', 0.52 * a);
        LIT(g, () => {
          const sx = 320 - drawW;
          P(g, sx, cy - sep - 1, drawW, 2, c1, 0.95 * a);
          P(g, sx, cy - sep, drawW, 1, '#ffffff', a);
          if (sep > 0) {
            P(g, 0, cy + sep, 320, 2, c1, 0.92 * a);
            P(g, 0, cy + sep, 320, 1, '#ffffff', 0.85 * a);
            for (let i = 0; i < 14; i++) {
              const mx = (i * 25 + Math.round(q * 92)) % 320;
              P(g, mx, cy - sep + (i % 2 ? -3 : 2), 6, 1, '#e8fbff', 0.82 * a);
            }
          }
          if (p >= imp) {
            const rq = seg(p, imp, 0.96);
            FX.star(g, t.x, cy, 12 + rq * 28, '#ffffff', 1 - rq, 4);
            FX.ring(g, t.x, cy, 6 + rq * 42, 2.2 * (1 - rq) + 0.4, c1, 1 - rq);
          }
        });
      }
      return { flash: p >= imp && p < imp + 0.07 ? 0.62 : 0 };
    },
    // 4B1. 無名劍魄二階殺招：萬劍誅心（18 把斷劍在身後排成巨型劍環→連環極光貫穿目標＋蒼藍劍氣十字）
    swordpierce(g, e, p, c1, c2, c3) {
      const imp = 0.34, b = e.from || { x: 232, y: 110 }, { T, tx, ty } = partyTarget(e), t = e.tg || T[0];
      const dtx = t.x, dty = t.y || ty;
      const dark = 0.5 * seg(p, 0, 0.16) * (1 - seg(p, 0.84, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#040816', dark);
      const env = seg(p, 0, 0.12) * (1 - seg(p, 0.86, 1));
      // 頭目身後浮現 18 把斷劍排成巨大劍環，劍尖全指向目標
      const cx = b.x - 4, cy = Math.max(54, b.y - 14);
      if (env > 0.02) {
        LIT(g, () => FX.ring(g, cx, cy, 42 * OUT(Math.min(1, p * 3)), 1.5, c2, 0.55 * env));
      }
      for (let i = 0; i < 18; i++) {
        const an = i * PI * 2 / 18 + p * 0.6;
        const sx = cx + Math.cos(an) * 42, sy = cy + Math.sin(an) * 34;
        const st = 0.24 + (i / 18) * 0.28, fly = IN(seg(p, st, st + 0.18)), fade = 1 - seg(p, st + 0.22, st + 0.42);
        if (fade <= 0.01) continue;
        const x = lerp(sx, dtx, fly), y = lerp(sy, dty, fly);
        const da = Math.atan2(dty - sy, dtx - sx), ca = Math.cos(da), sa = Math.sin(da);
        LIT(g, () => {
          FX.line(g, x - ca * 20, y - sa * 20, x, y, 3.8, c2, 0.72 * fade);
          FX.line(g, x - ca * 18, y - sa * 18, x, y, 1.8, c1, 0.95 * fade);
          FX.line(g, x - ca * 14, y - sa * 14, x, y, 1, '#ffffff', fade);
        });
        if (fly > 0.85) {
          SND(e, 'sp' + (i % 4), 'x_slash');
          FX.once(e, 'sph' + i, () => { if (i % 3 === 0) { SHAKE(0.55); E.burst(dtx, dty, 10, ['#ffffff', c1, c2], 88, 0.48); } });
        }
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        const a = 1 - q;
        LIT(g, () => {
          FX.line(g, dtx - 46 * a, dty - 24 * a, dtx + 46 * a, dty + 24 * a, 5 * a + 1, c1, 0.9 * a);
          FX.line(g, dtx - 46 * a, dty + 24 * a, dtx + 46 * a, dty - 24 * a, 5 * a + 1, c1, 0.9 * a);
          FX.star(g, dtx, dty, 24 * a + 4, '#ffffff', a, 6);
          FX.ring(g, dtx, dty, 10 + q * 54, 2.5 * a + 0.5, c1, a);
        });
      }
      return { flash: p >= imp && p < imp + 0.08 ? 0.55 : 0 };
    },

    // 4B2. 無名劍魄二階殺招：劍冢埋鋒（斷劍破土與天際同時湧出 → 銀藍劍龍捲貫穿全場！）
    swordvortex(g, e, p, c1, c2, c3) {
      const imp = 0.32, { T, tx, ty } = partyTarget(e);
      const dark = 0.52 * seg(p, 0, 0.18) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#040612', dark);
      SND(e, 'sv', 'x_slash');
      const env = Math.sin(seg(p, 0.04, 0.96) * PI);
      LIT(g, () => {
        for (let i = 0; i < 16; i++) {
          const an = p * 11 + i * PI / 8, h = ((i * 17 + p * 140) % 130);
          const rx = 18 + (1 - h / 130) * 44, x = tx + Math.cos(an) * rx, y = GY - h;
          // 劍身順著龍捲往上繞的方向，劍尖在前、劍格在後
          const vx = -Math.sin(an) * rx * 11, vy = -140, vl = Math.hypot(vx, vy), ux = vx / vl, uy = vy / vl;
          FX.line(g, x - ux * 7, y - uy * 7, x + ux * 7, y + uy * 7, 2.2, i % 2 ? c1 : '#ffffff', 0.88 * env);
          FX.line(g, x - ux * 4 - uy * 3, y - uy * 4 + ux * 3, x - ux * 4 + uy * 3, y - uy * 4 - ux * 3, 1.2, c3, 0.9 * env);
        }
        if (p >= imp) {
          const q = seg(p, imp, 0.96), qa = 1 - q;
          FX.once(e, 'svb', () => { SHAKE(0.88); T.forEach(m => E.burst(m.x, m.y || ty, 22, ['#ffffff', c1, c2], 110, 0.7)); });
          P(g, tx - 14 * qa, 0, 28 * qa, GY, c1, 0.45 * qa);
          P(g, tx - 4 * qa, 0, 8 * qa, GY, '#ffffff', 0.9 * qa);
          FX.ring(g, tx, GY, 12 + q * 140, 3.5 * qa + 0.5, c1, qa, 0.22);
          pxCracks(g, tx, GY, 16 + q * 48, 29, qa, c1);
        }
      });
      return { flash: p >= imp && p < imp + 0.08 ? 0.62 : 0 };
    },

    // 4C. 天劍遺鋒專屬：蒼穹巨型天劍降世（比無名劍魄更具威壓：蒼穹裂開 → 黃金巨劍貫穿天地劈落！）
    skyblade(g, e, p, c1, c2, c3) {
      const imp = 0.38, { T, tx } = partyTarget(e);
      const dark = 0.64 * seg(p, 0, 0.2) * (1 - seg(p, 0.84, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#0a0814', dark);
      // 蒼穹開裂＋懸空黃金巨劍顯現下墜
      const fall = IN(seg(p, 0.06, imp));
      if (p < imp + 0.45) {
        SND(e, 'sb0', 'enemy_charge');
        const tipY = p < imp ? lerp(-12, GY, fall) : GY;
        const fade = p < imp ? 1 : 1 - seg(p, imp + 0.1, imp + 0.45);
        LIT(g, () => {
          // 蒼穹裂縫金光
          FX.disc(g, tx, 8, 54 * fade, 10 * fade, c1, 0.65 * fade);
          FX.disc(g, tx, 8, 28 * fade, 5 * fade, '#ffffff', 0.9 * fade);
          // 巨型黃金天劍本體（寬 24px 劍身＋巨型黃金護手＋劍柄）
          const topY = tipY - 132;
          P(g, tx - 14, topY, 28, Math.max(2, tipY - topY - 18), c2, 0.55 * fade);
          P(g, tx - 10, topY, 20, Math.max(2, tipY - topY - 16), c1, 0.92 * fade);
          P(g, tx - 3, topY, 6, Math.max(2, tipY - topY - 10), '#ffffff', fade);
          // 劍尖三角
          for (let dy = 0; dy < 18; dy++) {
            const hw = Math.max(1, Math.round((1 - dy / 18) * 10));
            P(g, tx - hw, tipY - 18 + dy, hw * 2, 1, dy > 10 ? '#ffffff' : c1, 0.95 * fade);
          }
          // 巨型護手
          if (topY + 24 > -10) {
            P(g, tx - 26, topY + 20, 52, 6, c2, 0.9 * fade);
            P(g, tx - 24, topY + 21, 48, 3, c1, fade);
            P(g, tx - 16, topY + 22, 32, 1, '#ffffff', fade);
          }
        });
      }
      // 巨劍劈落大地：衝天金色劍氣柱＋雙層震盪波＋周圍神劍共鳴
      const q = seg(p, imp, 0.96);
      if (q > 0 && q < 1) {
        SND(e, 'sb1', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.98); T.forEach(m => E.burst(m.x, m.y || 146, 26, ['#ffffff', c1, c2], 125, 0.8)); });
        const a = 1 - seg(q, 0.45, 1), cw = Math.round(32 * a + 4);
        LIT(g, () => {
          P(g, tx - cw, 0, cw * 2, GY, c1, 0.42 * a);
          P(g, tx - Math.max(2, cw * 0.35), 0, Math.max(4, cw * 0.7), GY, '#ffffff', 0.88 * a);
          FX.ring(g, tx, GY, 16 + q * 185, 5 * a + 1, c1, a, 0.22);
          FX.ring(g, tx, GY, 10 + q * 135, 3 * a + 0.5, '#ffffff', a, 0.22);
          pxCracks(g, tx, GY, 22 + q * 64, 53, a, c1);
          // 兩側飛散金色劍氣刃
          for (let i = 0; i < 10; i++) {
            const side = i % 2 ? 1 : -1, dist = 16 + q * (55 + i * 14);
            const sx = tx + side * dist, sy = GY - 10 - q * (28 + (i % 3) * 18);
            FX.line(g, sx, sy, sx + side * 12, sy - 8, 2, i % 2 ? c1 : '#ffffff', a);
          }
        });
      }
      return { flash: p >= imp && p < imp + 0.11 ? 0.78 : 0 };
    },

    // 4D. 劍心魔專屬：心魔劍獄（深黑緋紅魔霧＋血紅心魔魔眼＋黑鐵鎖鏈劍牢＋萬邪魔劍貫穿＋血紅魔劍十字撕裂）
    heartblade(g, e, p, c1, c2, c3) {
      const imp = 0.30, { T, tx, ty } = partyTarget(e);
      const dark = 0.64 * seg(p, 0, 0.14) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#0d0209', dark);
      const env = seg(p, 0, 0.12) * (1 - seg(p, 0.84, 1));
      if (env > 0.01) {
        for (let i = 0; i < 14; i++) {
          const mx = tx - 92 + i * 14 + Math.sin(p * 12 + i) * 3;
          const mh = 8 + H(i, 7) * 14 * env;
          P(g, mx - 5, GY - mh, 10, mh + 2, '#1a0414', 0.72 * env);
          P(g, mx - 2, GY - mh * 0.65, 4, mh * 0.65, c1, 0.48 * env);
        }
        const cage = OUT(seg(p, 0.04, 0.28)) * (1 - seg(p, 0.78, 1));
        for (let i = 0; i < 6; i++) {
          const px = tx - 72 + i * 28.8, ch = 96 * cage;
          if (ch < 2) continue;
          P(g, px - 2, GY - ch, 4, ch, '#180614', 0.88 * cage);
          P(g, px - 1, GY - ch, 2, ch, c2, 0.8 * cage);
          for (let y = GY - 8; y > GY - ch; y -= 12) P(g, px - 3, y, 6, 2, c1, 0.7 * cage);
        }
        const eyeOpen = OUT(seg(p, 0.04, 0.24)) * (1 - seg(p, 0.78, 1));
        const ex = tx, ey = Math.max(28, ty - 68), erx = 34 * eyeOpen, ery = 13 * eyeOpen;
        if (eyeOpen > 0.05) {
          FX.disc(g, ex, ey, erx + 8, ery + 6, '#140212', 0.82 * eyeOpen);
          LIT(g, () => {
            FX.disc(g, ex, ey, erx, ery, '#5a0828', 0.85 * eyeOpen);
            FX.disc(g, ex, ey, erx * 0.78, ery * 0.78, c1, 0.9 * eyeOpen);
            FX.disc(g, ex, ey, ery * 0.85, ery * 0.85, '#ff1838', 0.95 * eyeOpen);
          });
          const pw = p >= imp && p < imp + 0.22 ? 2 : 4;
          P(g, ex - pw / 2, ey - ery * 0.78, pw, ery * 1.56, '#0a0008', 0.96 * eyeOpen);
          LIT(g, () => {
            P(g, ex - 1, ey - ery * 0.65, 2, ery * 1.3, c3, 0.92 * eyeOpen);
            FX.ring(g, ex, ey, erx + 4, 1.5, c1, 0.75 * eyeOpen, 0.42);
          });
        }
      }
      for (let i = 0; i < 12; i++) {
        const st = 0.06 + (i % 4) * 0.03, drop = seg(p, imp - 0.06 + (i % 4) * 0.03, imp + 0.14 + (i % 4) * 0.03);
        const fade = 1 - seg(p, 0.76, 0.96); if (p < st || fade <= 0.01) continue;
        const m = T[i % T.length], sx = tx + (i - 5.5) * 18, sy = Math.max(20, ty - 74) + (i % 3) * 8;
        const dx = m.x + (H(i, 3) - 0.5) * 30, dy = GY - 2;
        const x = lerp(sx, dx, IN(drop)), y = lerp(sy, dy, IN(drop));
        const ang = Math.atan2(dy - sy, dx - sx), cx = Math.cos(ang), cy = Math.sin(ang);
        FX.line(g, x - cx * 24, y - cy * 24, x, y, 5, '#12020c', 0.85 * fade);
        LIT(g, () => {
          FX.line(g, x - cx * 22, y - cy * 22, x, y, 3, c1, 0.92 * fade);
          FX.line(g, x - cx * 18, y - cy * 18, x, y, 1.2, c3, fade);
          FX.line(g, x - cx * 18 - cy * 5, y - cy * 18 + cx * 5, x - cx * 18 + cy * 5, y - cy * 18 - cx * 5, 2, c2, 0.9 * fade);
        });
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'hb', 'x_slash');
        FX.once(e, 'shk', () => { SHAKE(0.95); T.forEach(m => E.burst(m.x, m.y || ty, 24, ['#ffffff', c3, c1, '#2a0418'], 108, 0.75)); });
        const a = 1 - seg(q, 0.45, 1), ex = OUT(Math.min(1, q * 3.6));
        const cuts = [
          [tx - 88, ty - 68, tx + 88, ty + 46],
          [tx + 88, ty - 68, tx - 88, ty + 46],
          [tx - 98, ty - 8, tx + 98, ty - 8],
          [tx, ty - 88, tx, GY],
        ];
        cuts.forEach(([x0, y0, x1, y1], i) => {
          const cx1 = lerp(x0, x1, ex), cy1 = lerp(y0, y1, ex);
          FX.line(g, x0, y0, cx1, cy1, (13 - i) * a + 2, '#12020a', 0.82 * a);
          LIT(g, () => {
            FX.line(g, x0, y0, cx1, cy1, (8 - i * 0.6) * a + 1.5, c2, 0.72 * a);
            FX.line(g, x0, y0, cx1, cy1, (4.5 - i * 0.4) * a + 1, c1, 0.96 * a);
            FX.line(g, x0, y0, cx1, cy1, 1.5, c3, a);
          });
        });
        LIT(g, () => {
          FX.ring(g, tx, ty - 6, 14 + q * 82, 3 * a + 0.5, c1, a);
          pxCracks(g, tx, GY, 24 + q * 48, 37, a, c1);
          if (q < 0.5) pxBolt(g, tx - 48, 12, tx + 42, GY, 6, c1, '#581048', a, 71, 2);
        });
      }
      return { flash: p >= imp && p < imp + 0.09 ? 0.68 : 0 };
    },

    // 4E. 玄霜木后專屬：極寒霜雪暴風＋六角冰晶雪花陣＋破地冰柱＋畫面結霜！
    frost(g, e, p, c1, c2, c3) {
      const imp = 0.30, { T, tx, ty } = partyTarget(e);
      const envAll = seg(p, 0, 0.16) * (1 - seg(p, 0.82, 1));
      // 冷藍薄幕＋畫面四角結霜（保持畫面清亮通透，不悶黑）
      if (envAll > 0.01) {
        P(g, 0, 0, 320, 180, '#142c4c', 0.22 * envAll);
        for (let i = 0; i < 4; i++) {
          const w = 4 + i * 5;
          P(g, 0, 0, 320, w, '#d8f4ff', (0.24 - i * 0.05) * envAll);
          P(g, 0, 180 - w, 320, w, '#d8f4ff', (0.24 - i * 0.05) * envAll);
          P(g, 0, 0, w, 180, '#c0ecff', (0.2 - i * 0.04) * envAll);
          P(g, 320 - w, 0, w, 180, '#c0ecff', (0.2 - i * 0.04) * envAll);
        }
      }
      SND(e, 'fr0', 'spell_ice');
      // 漫天橫捲暴風雪＋飄零寒梅雪瓣
      for (let i = 0; i < 48; i++) {
        const u = fr(p * (1.6 + H(i, 2) * 0.8) + H(i, 5));
        const sx = 330 - u * 360, sy = (H(i, 7) * 170 + u * 48) % 176;
        const sz = i % 5 === 0 ? 3 : i % 2 ? 2 : 1;
        P(g, sx, sy, sz, sz, i % 3 ? '#ffffff' : c1, 0.85 * envAll);
      }
      // 隊伍上空旋轉綻放的巨大六角冰晶雪花陣
      const sf = seg(p, 0.04, 0.88), sfa = Math.sin(sf * PI);
      if (sfa > 0.02) {
        const R = 22 + OUT(Math.min(1, sf * 2.2)) * 38, rot = p * 1.6, cy = ty - 38;
        LIT(g, () => {
          for (let i = 0; i < 6; i++) {
            const an = rot + i * PI / 3, x1 = tx + Math.cos(an) * R, y1 = cy + Math.sin(an) * R * 0.72;
            FX.line(g, tx, cy, x1, y1, 3, c2, 0.65 * sfa);
            FX.line(g, tx, cy, x1, y1, 1.5, '#ffffff', 0.95 * sfa);
            // 雪花分岔冰枝
            const bx = tx + Math.cos(an) * R * 0.58, by = cy + Math.sin(an) * R * 0.58 * 0.72;
            for (const sg of [-1, 1]) {
              FX.line(g, bx, by, bx + Math.cos(an + sg * 0.85) * R * 0.28, by + Math.sin(an + sg * 0.85) * R * 0.22, 1.2, c1, 0.9 * sfa);
            }
          }
          FX.ring(g, tx, cy, R * 0.42, 1.5, c1, 0.8 * sfa, 0.72);
        });
      }
      // 爆發期：地面結冰＋多根尖銳半透明冰柱破土刺出！
      const q = seg(p, imp, 0.95);
      if (q > 0 && q < 1) {
        SND(e, 'fr1', 'x_boomdeep');
        FX.once(e, 'shk', () => { SHAKE(0.75); T.forEach(m => E.burst(m.x, m.y || ty, 20, ['#ffffff', c1, c2], 95, 0.68)); });
        const env = q < 0.22 ? OUT(q / 0.22) : 1 - seg(q, 0.62, 1);
        T.forEach((m, j) => {
          FX.disc(g, m.x, GY, 24 * env, 4, c1, 0.6 * env);
          for (let k = -1; k <= 1; k++) {
            const ix = m.x + k * 10, ih = Math.round((k === 0 ? 52 : 34) * env);
            for (let dy = 0; dy < ih; dy += 2) {
              const hw = Math.max(1, Math.round((1 - dy / ih) * (k === 0 ? 7 : 5)));
              P(g, ix - hw, GY - dy, hw * 2, 2, c2, 0.55 * env);
              P(g, ix - Math.max(1, hw - 1), GY - dy, Math.max(2, (hw - 1) * 2), 2, c1, 0.72 * env);
              P(g, ix - 1, GY - dy, 2, 2, '#ffffff', 0.9 * env);
            }
          }
          FX.ring(g, m.x, GY, 8 + q * 38, 2 * (1 - q) + 0.5, '#ffffff', 1 - q, 0.24);
        });
      }
      return { flash: p >= imp && p < imp + 0.08 ? 0.52 : 0 };
    },

    // 5. 天降萬雷（雷閣舊主）：烏雲壓頂 → 8 道粗像素分岔天雷全場狂劈＋地面電網
    thunder(g, e, p, c1, c2, c3) {
      const { T } = partyTarget(e);
      const dark = 0.55 * seg(p, 0, 0.16) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#040618', dark);
      const ca = seg(p, 0, 0.15) * (1 - seg(p, 0.8, 1));
      if (ca > 0) for (let i = 0; i < 8; i++) FX.disc(g, 20 + i * 38, 14 + (i % 2) * 5, 28, 12, '#1a2038', 0.88 * ca);
      let fl = 0;
      for (let k = 0; k < 8; k++) {
        const st = 0.12 + k * 0.08, q = seg(p, st, st + 0.24); if (q <= 0 || q >= 1) continue;
        const m = T[k % T.length], tx = m.x + (H(k, 17) - 0.5) * 26, a = 1 - q;
        SND(e, 'th' + (k % 3), 'spell_thunder');
        FX.once(e, 'thb' + k, () => { SHAKE(0.65); E.burst(tx, 154, 14, ['#ffffff', c1, c2], 85, 0.5); });
        LIT(g, () => {
          pxBolt(g, tx + (H(k, 5) - 0.5) * 32, 16, tx, GY, k === 7 ? 10 : 6, c1, c2, a, k * 7 + Math.floor(p * 24), 3);
          FX.disc(g, tx, GY, 16 + q * 18, 4, c1, 0.7 * a);
          FX.ring(g, tx, GY, 8 + q * 34, 2.5 * a + 0.5, c3, a, 0.24);
        });
        if (q < 0.16) fl = Math.max(fl, k === 7 ? 0.65 : 0.35);
      }
      return { flash: fl };
    },

    // 6. 吞天巨浪（大潮吞天等）：更通透半透明＋三層景深＋前捲巨浪頭＋漫天白沫水花，極具魄力！
    tsunami(g, e, p, c1, c2, c3) {
      const dark = 0.32 * seg(p, 0, 0.18) * (1 - seg(p, 0.8, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#041024', dark);
      SND(e, 'wv', 'x_tide');
      const q = seg(p, 0.06, 0.94), front = lerp(345, -110, q), a = 1 - seg(q, 0.74, 1);
      if (q > 0 && q < 1) {
        // 後面跟著兩道比較遠的湧浪，前面這一道立起來、往前捲、拍下去（v177wave，畫法在 FX.surf）
        const tt = p * (e.life || 1.4) * 1.15;
        FX.surf(g, { q: seg(q, 0, 1) * 0.42, x: front + 150, H: 92, gy: 170, L: 90, c: [c2, c2, c1], a: 0.5 * a, t: tt, s: 9, brk: [0.8, 1, 1.2] });
        FX.surf(g, { q: seg(q, 0, 1) * 0.5, x: front + 92, H: 104, gy: 170, L: 80, c: [c2, c1, c3], a: 0.55 * a, t: tt, s: 5, brk: [0.8, 1, 1.2] });
        FX.surf(g, { q, x: front + 29, H: 128, gy: 170, L: 120, c: [c2, c1, c3], a: 0.95 * a, t: tt, brk: [0.12, 0.44, 0.7] });
        (e.party || []).forEach((m, j) => {
          if (front + 34 < m.x) FX.once(e, 'tw' + j, () => { SHAKE(0.82); E.burst(m.x, m.y, 22, ['#ffffff', c3, c1], 105, 0.68, 110, 2); });
        });
      }
      return { flash: p > 0.30 && p < 0.38 ? 0.36 : 0 };
    },

    // 6B. 流霞蛟王專屬：霞潮翻湧／霞光覆海（粉金與碧藍交織的半透明流霞雲潮＋漫天霞霧彩帶，絕不像劍氣！）
    xiatide(g, e, p, c1, c2, c3) {
      const { T } = partyTarget(e);
      const envAll = seg(p, 0, 0.16) * (1 - seg(p, 0.8, 1));
      if (envAll > 0.01) P(g, 0, 0, 320, 180, '#1c0820', 0.34 * envAll);
      SND(e, 'xt', 'x_tide');
      const q = seg(p, 0.06, 0.94), front = lerp(335, -95, q), a = 1 - seg(q, 0.72, 1);
      if (q > 0 && q < 1) {
        // 上層漫天粉金流霞彩雲帶（橫貫天空的仙島晚霞）
        LIT(g, () => {
          for (let band = 0; band < 4; band++) {
            const by = 44 + band * 24;
            for (let k = 0; k < 120; k += 4) {
              const xx = Math.round(front + band * 18 + k);
              if (xx < -6 || xx > 326) continue;
              const u = k / 120, wv = Math.sin(u * PI) * (12 + Math.sin(k * 0.12 + p * 12 + band) * 5);
              P(g, xx, by - wv * 0.5, 4, wv, band % 2 ? '#ffd0a0' : c1, 0.28 * a);
              P(g, xx, by - wv * 0.2, 4, Math.max(2, wv * 0.4), c3, 0.36 * a);
            }
          }
        });
        // 下層半透明粉藍霞光水潮（映著晚霞的瑤池巨潮）：一道跟著一道，前面那道捲起來拍下去
        const tt = p * (e.life || 1.4) * 1.1;
        FX.surf(g, { q: q * 0.5, x: front + 104, H: 66, gy: 170, L: 84, c: [c2, c2, c1], a: 0.55 * a, t: tt, s: 4, brk: [0.8, 1, 1.2] });
        FX.surf(g, { q, x: front + 40, H: 90, gy: 170, L: 104, c: [c2, c1, c3], a: 0.9 * a, t: tt, brk: [0.14, 0.46, 0.72] });
        // 飄舞的流霞光塵與水霧泡
        LIT(g, () => {
          for (let i = 0; i < 26; i++) {
            const sx = front + H(i, 3) * 110, sy = 40 + H(i, 5) * 116 + Math.sin(p * 10 + i) * 8;
            FX.disc(g, sx, sy, i % 3 ? 2 : 3.5, i % 3 ? 2 : 3.5, i % 2 ? '#ffd8b0' : c3, 0.65 * a);
          }
        });
        T.forEach((m, j) => {
          if (front + 36 < m.x) FX.once(e, 'xtw' + j, () => { SHAKE(0.65); E.burst(m.x, m.y, 18, ['#ffffff', '#ffd0a0', c1, c2], 88, 0.65); });
        });
      }
      return { flash: p > 0.28 && p < 0.36 ? 0.32 : 0 };
    },

    // 7. 逆時震碎（司歲、砂衛・昨日）：覆蓋全場的巨大逆轉像素時輪＋時光裂縫震碎
    time(g, e, p, c1, c2, c3) {
      const imp = 0.42, cx = 148, cy = 96;
      const dark = 0.58 * seg(p, 0, 0.2) * (1 - seg(p, 0.82, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#080418', dark);
      SND(e, 'tm', 'x_rewind');
      const u = OUT(seg(p, 0, imp)), a = 1 - seg(p, 0.72, 1), R = 18 + u * 66, rot = -p * 5;
      LIT(g, () => {
        FX.ring(g, cx, cy, R, 3, c1, 0.9 * a);
        FX.ring(g, cx, cy, R * 0.78, 2, c3, 0.8 * a);
        for (let i = 0; i < 12; i++) {
          const an = rot + i * PI / 6;
          FX.line(g, cx + Math.cos(an) * R * 0.8, cy + Math.sin(an) * R * 0.8, cx + Math.cos(an) * R * 1.08, cy + Math.sin(an) * R * 1.08, i % 3 ? 1 : 2, i % 3 ? c1 : c3, a);
        }
        FX.line(g, cx, cy, cx + Math.cos(-p * 14) * R * 0.72, cy + Math.sin(-p * 14) * R * 0.72, 2, c2, a);
        FX.line(g, cx, cy, cx + Math.cos(-p * 5) * R * 0.48, cy + Math.sin(-p * 5) * R * 0.48, 2, '#ffffff', a);
      });
      const q = seg(p, imp, 0.96);
      if (q > 0 && q < 1) {
        FX.once(e, 'tsh', () => { SHAKE(0.85); partyTarget(e).T.forEach(m => E.burst(m.x, m.y, 18, ['#ffffff', c3, c1, c2], 100, 0.7)); });
        const qa = 1 - q;
        LIT(g, () => {
          for (let k = 0; k < 8; k++) {
            const an = k * PI / 4 + 0.2;
            FX.line(g, cx, cy, cx + Math.cos(an) * (20 + q * 160), cy + Math.sin(an) * (16 + q * 120), 3 * qa + 1, k % 2 ? c3 : c1, qa);
          }
          FX.ring(g, cx, cy, R + q * 110, 3 * qa + 1, c3, qa);
        });
      }
      if (e.name === '歲簿勾銷') partyTarget(e).T.forEach((m) => Ult201.slip(g, m.x, m.y - 52, p, imp));
      return { flash: p >= imp && p < imp + 0.08 ? 0.6 : 0 };
    },

    // 8. 幽冥／狐火／冥河細分：殭屍王(ghost 躁動幽靈群＋碧綠屍火)｜玄尾妖狐(fox 粉紫狐火連環爆)｜冥河擺渡人(river 冥河魂霧魂燈)
    spirit(g, e, p, c1, c2, c3, sub) {
      const imp = 0.34, { T, tx, ty } = partyTarget(e), cx = tx, cy = 128;
      const dark = 0.56 * seg(p, 0, 0.2) * (1 - seg(p, 0.8, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#080412', dark);
      SND(e, 'sp', 'x_boomdeep');
      const a = 1 - seg(p, 0.72, 1);
      if (sub === 'ghost') {
        // 殭屍王：大量躁動像素幽靈從右側與地底狂衝而來！
        for (let i = 0; i < 16; i++) {
          const u = fr(p * 1.45 + H(i, 3)), gx = lerp(290, -20, u), gy = 56 + H(i, 5) * 96 + Math.sin(p * 22 + i) * 7;
          const ga = Math.sin(u * PI) * 0.9 * a;
          P(g, gx + 1, gy, 5, 1, c3, ga); P(g, gx, gy + 1, 7, 5, c1, ga);
          P(g, gx + 1, gy + 6, 1, 2, c1, ga); P(g, gx + 3, gy + 6, 1, 2, c1, ga); P(g, gx + 5, gy + 6, 1, 2, c1, ga);
          P(g, gx + 1, gy + 2, 1, 2, '#ff3030', ga); P(g, gx + 4, gy + 2, 1, 2, '#ff3030', ga);
        }
      } else if (sub === 'fox') {
        // 玄尾妖狐：九顆巨大粉紫狐火球螺旋環繞收縮後連環炸裂
        LIT(g, () => {
          for (let i = 0; i < 9; i++) {
            const an = p * 8 + i * PI * 2 / 9, rr = p < imp ? lerp(88, 12, seg(p, 0, imp)) : lerp(12, 105, seg(p, imp, 0.92));
            const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.56;
            FX.disc(g, x, y, 7, 7, c1, 0.7 * a);
            FX.disc(g, x, y, 3.5, 3.5, '#ffffff', 0.95 * a);
          }
        });
      } else {
        // 冥河擺渡人：冥河碧綠魂霧橫捲＋飄浮魂燈漩渦
        LIT(g, () => {
          for (let i = 0; i < 20; i++) {
            const an = p * 6 + i * PI / 10, rr = p < imp ? lerp(95, 16, seg(p, 0, imp)) : lerp(16, 115, seg(p, imp, 0.95));
            const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.45;
            FX.disc(g, x, y, i % 3 ? 3 : 5, i % 3 ? 3 : 5, i % 2 ? c1 : c3, 0.85 * a);
          }
        });
      }
      const q = seg(p, imp, 0.95);
      if (q > 0 && q < 1) {
        FX.once(e, 'spsh', () => { SHAKE(0.8); T.forEach(m => E.burst(m.x, m.y || ty, 18, ['#ffffff', c3, c1, c2], 95, 0.7)); });
        const env = Math.sin(q * PI), hh = Math.round(env * 145);
        T.forEach((m) => {
          const w = Math.round(8 + env * 8);
          LIT(g, () => {
            P(g, m.x - w, GY - hh, w * 2, hh, c1, 0.6 * env);
            for (let i = 0; i < w * 2; i += 2) { const h1 = 2 + Math.round((0.5 + 0.5 * Math.sin(i * 1.3 + p * 30 + m.x)) * 9 * (1 - Math.abs(i / w - 1) * 0.7)); P(g, m.x - w + i, GY - hh - h1, 1, h1, c1, 0.5 * env); P(g, m.x - w + i + 1, GY - hh - (h1 >> 1), 1, h1 >> 1, c1, 0.5 * env); }
            P(g, m.x - 3, GY - hh, 6, hh, c3, 0.9 * env); P(g, m.x - 2, GY - hh - 6, 4, 6, c3, 0.8 * env); P(g, m.x - 1, GY - hh - 11, 2, 5, c3, 0.7 * env);
            FX.ring(g, m.x, GY, 8 + q * 36, 2.5 * (1 - q) + 0.5, c1, 1 - q, 0.25);
          });
        });
        if (sub === 'ghost') Ult201.hands(g, T, q, e.name === '萬屍朝王' ? 3 : 2, c1, c2, c3);
      }
      return { flash: p >= imp && p < imp + 0.07 ? 0.52 : 0 };
    },

    // ============================================================
    //  一階群體差異化演出（與二階殺招做出明確變化與強化階梯）
    // ============================================================
    // 9. 浮游彈幕齊發（萬機齊發、萬象鏡光、九尾狐火）
    volley(g, e, p, c1, c2, c3, sub) {
      const b = e.from, { T, ty } = partyTarget(e);
      SND(e, 'vl', 'x_zap');
      const N = 15, pts = [];
      for (let k = 0; k < 5; k++) pts.push([b.x - 16 - (k % 2) * 14, Math.max(32, b.y - 36 + k * 18)]);
      LIT(g, () => {
        const pa = seg(p, 0, 0.14) * (1 - seg(p, 0.72, 0.95));
        pts.forEach(([px, py]) => {
          FX.ring(g, px, py, sub === 'mirror' ? 8 : 6, 1.5, c1, 0.85 * pa);
          FX.disc(g, px, py, 3, 3, c3, pa);
        });
        for (let i = 0; i < N; i++) {
          const st = 0.08 + (i / N) * 0.44, q = seg(p, st, st + 0.24);
          const [sx, sy] = pts[i % pts.length], tg = T[i % T.length], tx = tg.x + (H(i, 3) - 0.5) * 18, tgy = (tg.y || ty) + (H(i, 5) - 0.5) * 14;
          if (q > 0 && q < 1) {
            const x = lerp(sx, tx, q), y = lerp(sy, tgy, q) + (sub === 'fox' ? Math.sin(q * PI * 2 + i) * 10 : 0);
            const x0 = lerp(sx, tx, Math.max(0, q - 0.22)), y0 = lerp(sy, tgy, Math.max(0, q - 0.22));
            FX.line(g, x0, y0, x, y, 3.5, c1, 0.8); FX.disc(g, x, y, 3, 3, '#ffffff', 0.95);
          } else if (q >= 1) {
            FX.once(e, 'vlh' + i, () => { if (i % 3 === 0) { SHAKE(0.3); E.burst(tx, tgy, 7, ['#ffffff', c3, c1], 68, 0.4); } });
          }
        }
      });
      return { flash: p > 0.22 && p < 0.28 ? 0.26 : 0 };
    },
    // 10. 螺旋旋斬橫掃（天劍旋斬、劍心亂舞、機關橫掃、橫掃千軍）
    spinblade(g, e, p, c1, c2, c3, sub) {
      const { T, tx, ty } = partyTarget(e), q = seg(p, 0.08, 0.92), env = Math.sin(q * PI);
      SND(e, 'spb', 'x_slash');
      if (q > 0 && q < 1) {
        FX.once(e, 'spbh', () => { SHAKE(0.55); T.forEach(m => E.burst(m.x, m.y || ty, 14, ['#ffffff', c3, c1], 82, 0.5)); });
        LIT(g, () => {
          for (let k = 0; k < 4; k++) {
            const a0 = q * 9 + k * PI * 0.5, rx = 28 + k * 14, ry = 10 + k * 4, cy = ty - 6 + (k - 1.5) * 8;
            g.globalAlpha = CL(0.85 * env); g.strokeStyle = k % 2 ? c1 : c3; g.lineWidth = (sub === 'halberd' ? 6 : 3.5) * env;
            g.beginPath(); g.ellipse(tx, cy, rx, ry, 0, a0, a0 + PI * 0.85); g.stroke();
            g.globalAlpha = CL(env); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4;
            g.beginPath(); g.ellipse(tx, cy, rx, ry, 0, a0 + 0.1, a0 + PI * 0.75); g.stroke();
          }
          FX.ring(g, tx, GY, 10 + q * 85, 2.5 * env + 0.5, c1, env, 0.24);
        });
      }
      return { flash: p > 0.24 && p < 0.30 ? 0.32 : 0 };
    },
    // 11. 九霄焚羽（漫天燃燒金羽斜雨掃過全隊）
    feathers(g, e, p, c1, c2, c3) {
      const { T, ty } = partyTarget(e), env = seg(p, 0, 0.16) * (1 - seg(p, 0.8, 1));
      SND(e, 'fth', 'spell_fire');
      LIT(g, () => {
        for (let i = 0; i < 24; i++) {
          const st = (i / 24) * 0.42, q = seg(p, st, st + 0.36); if (q <= 0 || q >= 1) continue;
          const m = T[i % T.length], sx = m.x + 120 + (H(i, 3) - 0.5) * 60, sy = -10 + H(i, 5) * 40;
          const x = lerp(sx, m.x - 16, q), y = lerp(sy, (m.y || ty) + 6, q);
          FX.line(g, x + 10, y - 6, x, y, 3.5, c2, 0.7 * env);
          FX.line(g, x + 8, y - 5, x, y, 1.6, i % 2 ? c1 : c3, env);
          if (q > 0.78) FX.once(e, 'fh' + i, () => { if (i % 3 === 0) { SHAKE(0.32); E.burst(m.x, m.y || ty, 8, ['#ffffff', c3, c1], 72, 0.45); } });
        }
      });
      return { flash: p > 0.22 && p < 0.28 ? 0.28 : 0 };
    },
    // 12. 扇形吐息（地龍吐息噴火熔岩流、流砂倒捲、舊日砂息）
    magmabreath(g, e, p, c1, c2, c3, sub) {
      const b = e.from, { T, tx, ty } = partyTarget(e), q = seg(p, 0.08, 0.92), env = Math.sin(q * PI);
      SND(e, 'mb', 'spell_fire');
      if (q > 0 && q < 1) {
        const fx = b.x - 14, fy = Math.min(132, Math.max(66, b.y - 6)), reach = lerp(fx, 8, OUT(Math.min(1, q * 2.2)));
        FX.once(e, 'mbh', () => { SHAKE(0.65); T.forEach(m => E.burst(m.x, m.y || ty, 18, ['#ffffff', c3, c1, c2], 92, 0.58)); });
        LIT(g, () => {
          if (sub === 'fire') {
            FX.line(g, fx, fy, reach, ty, 20 * env, c2, 0.52 * env);
            FX.line(g, fx, fy, reach, ty, 11 * env, c1, 0.85 * env);
            FX.line(g, fx, fy, reach, ty, 4 * env, c3, 0.95 * env);
          }
          for (let k = 0; k < 26; k++) {
            const u = fr(q * 2.3 + H(k, 2)), x = lerp(fx, reach, u), sp = (H(k, 5) - 0.5) * (sub === 'fire' ? 48 : 42) * u;
            const y = lerp(fy, ty, u) + sp, sz = 3 + u * (sub === 'fire' ? 7.5 : 6);
            FX.disc(g, x, y, sz, sz * 0.72, k % 3 === 0 ? c3 : (k % 2 ? c1 : c2), 0.78 * env);
            if (sub === 'fire' && k % 3 === 0) FX.disc(g, x, y - 3, sz * 0.45, sz * 0.4, '#ffffff', 0.75 * env);
          }
          if (sub === 'fire') {
            FX.disc(g, tx, GY, 66 * env, 7 * env, c1, 0.72 * env);
            for (let i = 0; i < 10; i++) {
              const lx = tx - 56 + i * 12.5, lh = (8 + H(i, 9) * 14) * env;
              P(g, lx - 2, GY - lh, 4, lh, i % 2 ? c1 : c3, 0.85 * env);
            }
          }
          FX.disc(g, fx, fy, 13 * env, 13 * env, c3, 0.92 * env);
        });
      }
      return { flash: p > 0.24 && p < 0.30 ? 0.34 : 0 };
    },
    // 13. 霜雪漫天（一階群體：極寒暴風雪＋六角雪花陣，無冰柱以與二階霜華千枝拉開強度）
    blizzard(g, e, p, c1, c2, c3) {
      const { T, tx, ty } = partyTarget(e), env = seg(p, 0, 0.16) * (1 - seg(p, 0.8, 1));
      if (env > 0.01) P(g, 0, 0, 320, 180, '#142c4c', 0.18 * env);
      SND(e, 'blz', 'spell_ice');
      for (let i = 0; i < 42; i++) {
        const u = fr(p * 1.8 + H(i, 3)), sx = 330 - u * 360, sy = (H(i, 5) * 170 + u * 44) % 176;
        P(g, sx, sy, i % 3 ? 2 : 3, 2, i % 2 ? '#ffffff' : c1, 0.85 * env);
        if (i % 2) { const n = 6 + Math.floor(H(i, 9) * 9); P(g, sx + 3, sy, n, 1, '#ffffff', 0.42 * env); P(g, sx + 3 + n, sy - 1, n >> 1, 1, c1, 0.26 * env); }   // 風把雪片拉出尾巴
      }
      // 一陣一陣橫掃過去的風雪：長短不一的橫線，頭尾淡、中間濃
      for (let k = 0; k < 6; k++) {
        const u = fr(p * 1.5 + k * 0.17), x0 = 330 - u * 470, y0 = 26 + k * 23 + u * 46;
        for (let j = 0; j < 10; j++) P(g, x0 + j * 13, y0 - j * 1.6 + (H(j + k * 10, 25) - 0.5) * 11, 9 + H(j + k * 10, 21) * 19, j === 4 || j === 5 ? 2 : 1, j % 3 ? '#ffffff' : c1, (0.4 + 0.5 * H(j + k * 10, 27)) * Math.sin(PI * (j + 0.5) / 10) * env);
      }
      const R = 18 + OUT(Math.min(1, p * 2)) * 28, cy = ty - 30;
      LIT(g, () => {
        for (let i = 0; i < 6; i++) {
          const an = p * 2 + i * PI / 3;
          FX.line(g, tx, cy, tx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.72, 2, c1, 0.8 * env);
          FX.line(g, tx, cy, tx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.72, 1, '#ffffff', env);
          // 每一枝兩層分岔、中間一圈六角，看得出是雪花
          for (const [u, l] of [[0.44, 0.3], [0.72, 0.2]]) for (const s of [-1, 1]) {
            const x = tx + Math.cos(an) * R * u, y = cy + Math.sin(an) * R * u * 0.72;
            FX.line(g, x, y, x + Math.cos(an + s * 1.05) * R * l, y + Math.sin(an + s * 1.05) * R * l * 0.72, 1, i % 2 ? '#ffffff' : c1, 0.9 * env);
          }
          FX.line(g, tx + Math.cos(an) * R * 0.22, cy + Math.sin(an) * R * 0.16, tx + Math.cos(an + PI / 3) * R * 0.22, cy + Math.sin(an + PI / 3) * R * 0.16, 1, c1, env);
        }
      });
      // 雪慢慢積到腳邊
      const sn = seg(p, 0.2, 0.5) * env;
      if (sn > 0.05) T.forEach((m, j) => {
        for (let i = -12; i <= 12; i++) { const h = Math.round((1 - i * i / 169) * 4 * sn + H(i + 20 + j * 40, 33) * 1.6 * sn); if (h > 0) { P(g, m.x + i, GY + 2 - h, 1, h, '#ffffff', 0.9 * sn); if (h > 1 && (i + j) % 2) P(g, m.x + i, GY + 1, 1, 1, c1, 0.9 * sn); } }
      });
      if (p > 0.26) FX.once(e, 'blzh', () => { SHAKE(0.45); T.forEach(m => E.burst(m.x, m.y || ty, 12, ['#ffffff', c1, c2], 78, 0.5)); });
      return { flash: p > 0.26 && p < 0.32 ? 0.26 : 0 };
    },
    // 14. 深淵水壓／玄甲歸墟（深海高壓水環從上往下重壓全隊）
    pressure(g, e, p, c1, c2, c3) {
      const { T, tx, ty } = partyTarget(e), q = seg(p, 0.08, 0.92), env = Math.sin(q * PI);
      SND(e, 'pr', 'x_tide');
      if (q > 0 && q < 1) {
        const py = lerp(36, GY - 6, OUT(Math.min(1, q * 1.6)));
        FX.once(e, 'prh', () => { SHAKE(0.7); T.forEach(m => E.burst(m.x, m.y || ty, 16, ['#ffffff', c3, c1], 85, 0.55)); });
        LIT(g, () => {
          for (let k = 0; k < 3; k++) {
            const yy = py - k * 14, rx = 62 - k * 8;
            FX.ring(g, tx, yy, rx, 3.2 * env, k === 0 ? c3 : c1, 0.85 * env, 0.26);
          }
          FX.disc(g, tx, GY, 66 * env, 8, c2, 0.48 * env);
          FX.ring(g, tx, GY, 16 + q * 95, 2.8 * (1 - q) + 0.5, c3, 1 - q, 0.24);
        });
      }
      return { flash: p > 0.28 && p < 0.34 ? 0.32 : 0 };
    },
    // 15. 聲波震盪（星嚎、九霄雷鼓、無始鐘鳴、屍氣瀰漫、千悔夢魘、凝時砂暴）
    howl(g, e, p, c1, c2, c3, sub) {
      const b = e.from, { T, ty } = partyTarget(e);
      SND(e, 'hw', sub === 'thunder' ? 'spell_thunder' : 'x_boomdeep');
      if (sub === 'miasma') Ult201.fog(g, b.x, p, c1, c2, c3);
      LIT(g, () => {
        for (let k = 0; k < 4; k++) {
          const q = seg(p, k * 0.12, k * 0.12 + 0.58); if (q <= 0 || q >= 1) continue;
          const R = 10 + q * 240, a = 1 - q;
          FX.ring(g, b.x - 10, b.y, R, (k === 0 ? 4 : 2.5) * a + 0.5, k % 2 ? c3 : c1, 0.88 * a, 0.62);
        }
        if (sub === 'thunder' && p > 0.24 && p < 0.65) {
          T.forEach((m, j) => pxBolt(g, m.x, 12, m.x, GY, 5, c1, c2, 1 - seg(p, 0.24, 0.65), j * 11, 2));
        }
      });
      if (p > 0.24) FX.once(e, 'hwh', () => { SHAKE(0.55); T.forEach(m => E.burst(m.x, m.y || ty, 14, ['#ffffff', c3, c1], 80, 0.5)); });
      return { flash: p > 0.24 && p < 0.30 ? 0.3 : 0 };
    },

    // ============================================================
    //  單體專屬高質感演出（嚴格聚焦在單一目標 t，絕不誤畫成全體！）
    // ============================================================
    // S1. 單體天降星盤光柱（天樞光柱、歲月一刻）
    s_pillar(g, e, p, c1, c2, c3) {
      const imp = 0.28, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const dark = 0.26 * seg(p, 0, 0.16) * (1 - seg(p, 0.78, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#040814', dark);
      // 頭頂展開迷你星盤鎖定單一目標
      const lock = seg(p, 0, imp);
      if (p < 0.82) {
        const la = p < imp ? lock : 1 - seg(p, imp + 0.2, 0.82);
        LIT(g, () => {
          FX.ring(g, tx, 26, lerp(28, 14, OUT(Math.min(1, lock))), 1.8, c1, 0.9 * la, 0.38);
          FX.ring(g, tx, 26, 8, 1, c3, 0.85 * la, 0.38);
          FX.line(g, tx, 26, tx, GY, 1, c3, 0.45 * la);
        });
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'spil', 'x_boomdeep');
        FX.once(e, 'spilh', () => { SHAKE(0.52); E.burst(tx, tgy, 18, ['#ffffff', c3, c1], 88, 0.55); });
        const env = q < 0.16 ? OUT(q / 0.16) : 1 - seg(q, 0.48, 1), w = Math.max(2, Math.round(14 * env));
        LIT(g, () => {
          P(g, tx - w - 3, 24, (w + 3) * 2, GY - 24, c2, 0.55 * env);
          P(g, tx - w, 24, w * 2, GY - 24, c1, 0.9 * env);
          P(g, tx - Math.max(2, w * 0.35), 24, Math.max(4, w * 0.7), GY - 24, '#ffffff', env);
          FX.disc(g, tx, GY, w * 1.8, 5, c3, 0.85 * env);
          FX.ring(g, tx, GY, 8 + q * 36, 2.2 * (1 - q) + 0.5, c1, 1 - q, 0.25);
        });
      }
      return { flash: p >= imp && p < imp + 0.07 ? 0.34 : 0 };
    },
    // S2. 單體鏡面聚焦光束（無相一指、此刻一擊）
    s_beam(g, e, p, c1, c2, c3) {
      const imp = 0.22, b = e.from, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const fx = Math.max(170, b.x - 16), fy = Math.min(144, Math.max(76, b.y - 4));
      if (p < imp) {
        const u = seg(p, 0, imp);
        LIT(g, () => { FX.ring(g, fx, fy, 14 * (1 - u) + 3, 1.5, c1, u); FX.line(g, fx, fy, tx, tgy, 1, c3, 0.5 * u); });
      }
      const q = seg(p, imp, 0.9);
      if (q > 0 && q < 1) {
        SND(e, 'sbm', 'x_zap');
        FX.once(e, 'sbmh', () => { SHAKE(0.42); E.burst(tx, tgy, 16, ['#ffffff', c3, c1], 82, 0.48); });
        const env = 1 - seg(q, 0.35, 1), w = Math.max(2, Math.round(9 * env));
        LIT(g, () => {
          FX.line(g, fx, fy, tx, tgy, w + 4, c2, 0.5 * env);
          FX.line(g, fx, fy, tx, tgy, w, c1, 0.92 * env);
          FX.line(g, fx, fy, tx, tgy, Math.max(1.5, w * 0.35), '#ffffff', env);
          FX.star(g, tx, tgy, 16 * env + 3, '#ffffff', env, 4);
          FX.ring(g, tx, tgy, 5 + q * 24, 1.8 * env, c1, env);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.28 : 0 };
    },
    // S3. 單體冰枝穿刺（玄霜木后一階單體）
    s_ice(g, e, p, c1, c2, c3) {
      const imp = 0.26, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      SND(e, 'sic', 'spell_ice');
      const q = seg(p, imp, 0.94);
      if (p < imp) {
        const u = seg(p, 0, imp);
        LIT(g, () => FX.disc(g, tx, GY, 18 * u, 4 * u, c1, 0.75 * u));
      } else if (q > 0 && q < 1) {
        FX.once(e, 'sich', () => { SHAKE(0.45); E.burst(tx, tgy, 18, ['#ffffff', c1, c2], 85, 0.52); });
        const env = q < 0.2 ? OUT(q / 0.2) : 1 - seg(q, 0.55, 1);
        LIT(g, () => {
          // 三根尖銳寒梅冰枝斜刺貫穿單體
          [[-14, 48, 12], [0, 56, 0], [14, 42, -10]].forEach(([ox, h0, dx]) => {
            const hh = h0 * env;
            FX.line(g, tx + ox, GY, tx + ox + dx * env, GY - hh, 6 * env, c2, 0.65 * env);
            FX.line(g, tx + ox, GY, tx + ox + dx * env, GY - hh, 3 * env, c1, 0.9 * env);
            FX.line(g, tx + ox, GY, tx + ox + dx * env, GY - hh, 1.2, '#ffffff', env);
          });
          FX.ring(g, tx, GY, 6 + q * 28, 2 * (1 - q) + 0.4, '#ffffff', 1 - q, 0.25);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.28 : 0 };
    },
    // S4. 單體凌厲縱劈（遺鋒一擊、心魔一劍、破陣一刀、方天一戟）
    s_sword(g, e, p, c1, c2, c3, sub) {
      const imp = 0.26, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const q = seg(p, imp, 0.92);
      if (p < imp) {
        const u = seg(p, 0, imp);
        LIT(g, () => FX.star(g, tx, tgy - 22, 5 + u * 12, c3, u, 4));
      } else if (q > 0 && q < 1) {
        SND(e, 'ssw', 'x_slash');
        FX.once(e, 'sswh', () => { SHAKE(0.55); E.burst(tx, tgy, 18, ['#ffffff', c3, c1], 90, 0.52); });
        const a = 1 - q, gr = OUT(Math.min(1, q * 3.5));
        const x0 = sub === 'gold' ? tx : tx + 24, y0 = tgy - 58, x1 = sub === 'gold' ? tx : tx - 24, y1 = GY;
        LIT(g, () => {
          FX.line(g, x0, y0, lerp(x0, x1, gr), lerp(y0, y1, gr), 12 * a + 2, c2, 0.55 * a);
          FX.line(g, x0, y0, lerp(x0, x1, gr), lerp(y0, y1, gr), 5.5 * a + 1, c1, 0.95 * a);
          FX.line(g, x0, y0, lerp(x0, x1, gr), lerp(y0, y1, gr), 2, '#ffffff', a);
          FX.ring(g, tx, GY, 6 + q * 34, 2.2 * a + 0.4, c1, a, 0.25);
          pxCracks(g, tx, GY, 10 + q * 20, 17, a, c1);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.34 : 0 };
    },
    // S5. 單體利爪／雷爪／巨顎咬合／紫焰穿心
    s_claw(g, e, p, c1, c2, c3, sub) {
      const imp = 0.22, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const q = seg(p, imp, 0.9);
      if (q > 0 && q < 1) {
        SND(e, 'scl', sub === 'thunder' ? 'spell_thunder' : 'x_slash');
        FX.once(e, 'sclh', () => { SHAKE(0.45); E.burst(tx, tgy, 16, ['#ffffff', c3, c1], 80, 0.48); });
        const a = 1 - q, gr = OUT(Math.min(1, q * 3.2));
        LIT(g, () => {
          if (sub === 'bite') {
            const gap = lerp(22, 3, gr);
            for (const sg of [-1, 1]) {
              FX.disc(g, tx, tgy + sg * gap, 18, 4, c2, 0.85 * a);
              for (let k = -2; k <= 2; k++) P(g, tx + k * 6 - 1, tgy + sg * (gap - 3), 3, 5, '#ffffff', a);
            }
          } else {
            for (let k = -1; k <= 1; k++) {
              const ox = k * 7, x0 = tx + ox + 16, y0 = tgy - 22, x1 = tx + ox - 16, y1 = tgy + 20;
              FX.line(g, x0, y0, lerp(x0, x1, gr), lerp(y0, y1, gr), 5 * a + 1, c1, 0.88 * a);
              FX.line(g, x0, y0, lerp(x0, x1, gr), lerp(y0, y1, gr), 1.6, '#ffffff', a);
            }
            if (sub === 'thunder') pxBolt(g, tx, 14, tx, GY, 5, c1, c2, a, 13, 2);
          }
          FX.ring(g, tx, tgy, 6 + q * 24, 2 * a + 0.4, c1, a);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.28 : 0 };
    },
    // S6. 單體重拳／巨錘／重拍（熔岩重拳改為精緻多稜熔岩巨石拳＋碎石飛濺彈跳）
    s_smash(g, e, p, c1, c2, c3, sub) {
      const imp = 0.28, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      if (p < imp) {
        const u = IN(seg(p, 0, imp)), [x, y] = Ult201.at(sub, tx, tgy, u);
        LIT(g, () => { if (sub === 'lava') { FX.disc(g, x, y - 2, 20, 19, c2, 0.5); FX.disc(g, x, y + 6, 17, 12, c1, 0.45); } else { FX.disc(g, x, y, 14, 12, c1, 0.85); FX.disc(g, x, y, 7, 6, c3, 0.95); } });
        Ult201.smash(g, sub, tx, tgy, u, 1, c1, c3);
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'ssm', 'x_boomdeep');
        Ult201.smash(g, sub, tx, tgy, 1, 1 - seg(q, 0.12, 0.36), c1, c3);
        FX.once(e, 'ssmh', () => { SHAKE(0.58); E.burst(tx, tgy, 20, ['#ffffff', c3, c1, c2], 92, 0.55); });
        const a = 1 - q;
        if (sub === 'lava') DRAW_ULT._debris(g, tx, tgy, 12, q, 11, c1, c3, a);
        LIT(g, () => {
          FX.disc(g, tx, tgy, 12 + q * 18, 10 + q * 14, c1, 0.72 * a);
          FX.ring(g, tx, GY, 8 + q * 42, 3 * a + 0.5, c3, a, 0.24);
          pxCracks(g, tx, GY, 12 + q * 24, 23, a, c1);
        });
      }
      return { flash: p >= imp && p < imp + 0.07 ? 0.34 : 0 };
    },
    // S7. 單體地底棘刺（來日荊棘、悔之刺）
    s_thorn(g, e, p, c1, c2, c3) {
      const imp = 0.24, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'sth', 'x_slash');
        FX.once(e, 'sthh', () => { SHAKE(0.42); E.burst(tx, tgy, 15, ['#ffffff', c3, c1], 80, 0.48); });
        const env = Math.sin(q * PI);
        for (let k = -1; k <= 1; k++) {
          const sx = tx + k * 9, h2 = Math.round((k === 0 ? 52 : 36) * env);
          Ult201.thorn(g, sx + k * 11, h2 * 0.6, 3, k * 9 || 5, c1, c2, c3, 0.92);
          Ult201.thorn(g, sx, h2, 4, k * 5, c1, c2, c3, 0.95);
        }
        FX.ring(g, tx, GY, 6 + q * 26, 2 * (1 - q) + 0.4, c3, 1 - q, 0.25);
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.26 : 0 };
    },
    // S8. 單體神鳥火焰俯衝啄擊（鸞喙）
    s_peck(g, e, p, c1, c2, c3) {
      const imp = 0.26, b = e.from, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const u = IN(seg(p, 0, imp));
      if (p < imp) {
        const x = lerp(b.x - 10, tx, u), y = lerp(Math.max(36, b.y - 26), tgy, u);
        LIT(g, () => { FX.line(g, b.x - 10, Math.max(36, b.y - 26), x, y, 8, c2, 0.65); FX.line(g, b.x - 10, Math.max(36, b.y - 26), x, y, 3, c3, 0.95); FX.disc(g, x, y, 6, 5, '#ffffff', 0.95); });
      }
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'spk', 'spell_fire');
        FX.once(e, 'spkh', () => { SHAKE(0.45); E.burst(tx, tgy, 18, ['#ffffff', c3, c1, c2], 88, 0.5); });
        const a = 1 - q;
        LIT(g, () => { FX.ring(g, tx, tgy, 6 + q * 32, 2.5 * a + 0.5, c1, a); FX.star(g, tx, tgy, 14 * a + 3, c3, a, 6); });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.3 : 0 };
    },
    // S9. 無相鏡主單體：三面懸浮古鏡折射收束光殺（無相一指）
    s_mirror(g, e, p, c1, c2, c3) {
      const imp = 0.28, b = e.from, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const env = seg(p, 0, 0.14) * (1 - seg(p, 0.82, 1));
      const ms = [[tx + 46, tgy - 36], [tx - 38, tgy - 40], [tx + 34, tgy + 22]];
      const drawMir = (mx, my, sz, glowA) => {
        P(g, mx - sz, my - sz, sz * 2, sz * 2, '#1c1834', 0.85 * env);
        LIT(g, () => {
          FX.ring(g, mx, my, sz, 1.8, c2, 0.9 * env);
          FX.disc(g, mx, my, sz * 0.72, sz * 0.72, c1, (0.55 + 0.4 * glowA) * env);
          FX.line(g, mx - sz * 0.4, my - sz * 0.4, mx + sz * 0.4, my + sz * 0.4, 1.2, '#ffffff', 0.9 * env);
        });
      };
      ms.forEach(([mx, my], i) => {
        const sc = OUT(seg(p, i * 0.04, 0.16 + i * 0.04));
        if (sc > 0.05) drawMir(mx, my, 8 * sc, p >= imp ? 1 : 0.35);
      });
      LIT(g, () => {
        const bx = b.x - 16, by = Math.min(130, Math.max(54, b.y - 6));
        const r1 = seg(p, 0.06, 0.15), r2 = seg(p, 0.14, 0.22), r3 = seg(p, 0.20, 0.28);
        if (r1 > 0 && env > 0.02) FX.line(g, bx, by, lerp(bx, ms[0][0], r1), lerp(by, ms[0][1], r1), 2, c1, 0.85 * env);
        if (r2 > 0 && env > 0.02) FX.line(g, ms[0][0], ms[0][1], lerp(ms[0][0], ms[1][0], r2), lerp(ms[0][1], ms[1][1], r2), 2, c3, 0.9 * env);
        if (r3 > 0 && env > 0.02) FX.line(g, ms[1][0], ms[1][1], lerp(ms[1][0], ms[2][0], r3), lerp(ms[1][1], ms[2][1], r3), 2, c1, 0.9 * env);
      });
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'smr', 'spell_light');
        FX.once(e, 'smrh', () => { SHAKE(0.5); E.burst(tx, tgy, 18, ['#ffffff', c3, c1, c2], 88, 0.5); });
        const a = 1 - q;
        LIT(g, () => {
          ms.forEach(([mx, my]) => {
            FX.line(g, mx, my, tx, tgy, 5 * a + 1, c2, 0.7 * a);
            FX.line(g, mx, my, tx, tgy, 2 * a + 0.8, '#ffffff', a);
          });
          FX.star(g, tx, tgy, 16 * a + 4, c3, a, 6);
          FX.ring(g, tx, tgy, 6 + q * 28, 2 * a + 0.4, c1, a);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.34 : 0 };
    },
    // 16. 無相鏡主群體：空中多面懸浮古鏡各自散射稜鏡光線（萬象鏡光）
    mirrorray(g, e, p, c1, c2, c3) {
      const imp = 0.22, { T, ty } = partyTarget(e), env = seg(p, 0, 0.14) * (1 - seg(p, 0.82, 1));
      if (env > 0.01) P(g, 0, 0, 320, 180, '#140e28', 0.24 * env);
      const ms = [[58, 32], [116, 22], [174, 34], [228, 28], [148, 62], [202, 66]];
      ms.forEach(([mx, my], i) => {
        const sc = OUT(seg(p, i * 0.03, 0.18 + i * 0.03)), fy = my + Math.sin(p * 10 + i * 1.4) * 3;
        if (sc <= 0.05) return;
        const sz = 9 * sc;
        P(g, mx - sz, fy - sz, sz * 2, sz * 2, '#1a1434', 0.85 * env);
        LIT(g, () => {
          FX.ring(g, mx, fy, sz, 1.8, c2, 0.9 * env);
          FX.disc(g, mx, fy, sz * 0.72, sz * 0.72, c1, 0.65 * env);
          FX.line(g, mx - sz * 0.45, fy - sz * 0.45, mx + sz * 0.45, fy + sz * 0.45, 1.2, '#ffffff', 0.9 * env);
        });
        const q = seg(p, imp + (i % 3) * 0.05, 0.86);
        if (q > 0 && q < 1) {
          SND(e, 'mr' + (i % 2), 'spell_light');
          const a = Math.sin(q * PI), t1 = T[i % T.length], t2 = T[(i + 1) % T.length];
          LIT(g, () => {
            [t1, t2].forEach((m, k) => {
              const ex = m.x + (k ? 12 : -10), ey = (m.y || ty) + (k ? 6 : -6);
              FX.line(g, mx, fy, ex, ey, 4.5 * a + 1, k ? c2 : c1, 0.68 * a);
              FX.line(g, mx, fy, ex, ey, 1.6 * a + 0.5, '#ffffff', a);
            });
            FX.star(g, mx, fy, 10 * a + 2, '#ffffff', a, 4);
          });
          if (q > 0.15) FX.once(e, 'mrh' + i, () => { if (i % 2 === 0) { SHAKE(0.35); E.burst(t1.x, t1.y || ty, 10, ['#ffffff', c3, c1, c2], 78, 0.48); } });
        }
      });
      return { flash: p >= imp && p < imp + 0.07 ? 0.34 : 0 };
    },
    // 17. 無相鏡主二階殺招：多鏡陣列高速折射疊能→末鏡稜鏡光線砲（無相鏡獄）
    mirrorcannon(g, e, p, c1, c2, c3) {
      const imp = 0.38, b = e.from, { T, ty } = partyTarget(e);
      const dark = 0.48 * seg(p, 0, 0.14) * (1 - seg(p, 0.84, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#120c26', dark);
      const env = seg(p, 0, 0.12) * (1 - seg(p, 0.86, 1));
      const ms = [[236, 36], [150, 26], [218, 84], [126, 76], [198, ty]];
      const bx = b.x - 16, by = Math.min(130, Math.max(54, b.y - 6));
      ms.forEach(([mx, my], i) => {
        const sc = OUT(seg(p, i * 0.03, 0.15 + i * 0.03)), sz = (i === 4 ? 14 : 10) * sc;
        if (sc <= 0.05) return;
        const litUp = p >= 0.08 + i * 0.06 ? 1 : 0.3;
        P(g, mx - sz, my - sz, sz * 2, sz * 2, '#181232', 0.88 * env);
        LIT(g, () => {
          FX.ring(g, mx, my, sz, 2, c2, 0.92 * env);
          FX.ring(g, mx, my, sz * 1.32, 1, c1, 0.55 * litUp * env);
          FX.disc(g, mx, my, sz * 0.72, sz * 0.72, c1, (0.45 + 0.5 * litUp) * env);
          if (litUp > 0.5) FX.star(g, mx, my, sz * 1.1, '#ffffff', 0.75 * env, 4);
        });
      });
      const pts = [[bx, by], ...ms];
      LIT(g, () => {
        for (let i = 0; i < 5; i++) {
          const segP = seg(p, 0.07 + i * 0.055, 0.13 + i * 0.055);
          if (segP <= 0 || env <= 0.02) continue;
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], w = 2.5 + i * 0.9;
          FX.line(g, x0, y0, lerp(x0, x1, segP), lerp(y0, y1, segP), w * 1.8, c2, 0.65 * env);
          FX.line(g, x0, y0, lerp(x0, x1, segP), lerp(y0, y1, segP), w * 0.7, '#ffffff', 0.95 * env);
        }
      });
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'mc', 'x_boomdeep');
        FX.once(e, 'mch', () => { SHAKE(0.95); T.forEach(m => E.burst(m.x, m.y || ty, 22, ['#ffffff', c3, c1, c2], 106, 0.7)); });
        const a = 1 - seg(q, 0.58, 1), ex = OUT(Math.min(1, q * 4.5));
        const mx = ms[4][0], my = ms[4][1], reach = lerp(mx, -12, ex), bw = 18 * (0.7 + 0.3 * Math.sin(q * 36)) * a;
        LIT(g, () => {
          FX.line(g, mx, my, reach, my, bw * 1.7, c2, 0.58 * a);
          FX.line(g, mx, my, reach, my, bw, c1, 0.92 * a);
          FX.line(g, mx, my, reach, my, bw * 0.36, '#ffffff', a);
          FX.disc(g, mx, my, bw * 0.9, bw * 1.1, '#ffffff', a);
          for (let i = 0; i < 4; i++) {
            const m = T[i % T.length];
            FX.line(g, ms[i][0], ms[i][1], m.x, m.y || ty, 4 * a + 1, c1, 0.75 * a);
            FX.line(g, ms[i][0], ms[i][1], m.x, m.y || ty, 1.5, '#ffffff', a);
          }
          for (let i = 0; i < 16; i++) {
            const sx = lerp(mx, 20, fr(q * 1.6 + H(i, 4))), sy = my + (H(i, 7) - 0.5) * 48;
            P(g, sx, sy, 3, 2, i % 2 ? '#ffffff' : c2, 0.85 * a);
          }
        });
      }
      return { flash: p >= imp && p < imp + 0.09 ? 0.65 : 0 };
    },
    // S10. 砂衛・此刻單體：靜止十二刻度時鐘框＋斷時十字斬（此刻一擊）
    s_stasis(g, e, p, c1, c2, c3) {
      SND(e, 't0', 'bs_stop');
      const imp = 0.26, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const env = seg(p, 0, 0.14) * (1 - seg(p, 0.82, 1));
      if (env > 0.01) {
        const R = 24;
        LIT(g, () => {
          FX.ring(g, tx, tgy, R, 1.8, c1, 0.88 * env);
          for (let i = 0; i < 12; i++) {
            const a = -PI / 2 + i * PI / 6;
            FX.line(g, tx + Math.cos(a) * (R - 4), tgy + Math.sin(a) * (R - 4), tx + Math.cos(a) * R, tgy + Math.sin(a) * R, i % 3 ? 1 : 1.8, c3, 0.85 * env);
          }
          const hAng = p < imp ? -PI / 2 : -PI / 2 + PI / 6;
          FX.line(g, tx, tgy, tx + Math.cos(hAng) * (R - 5), tgy + Math.sin(hAng) * (R - 5), 2, '#ffffff', 0.95 * env);
        });
      }
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'sst', 'x_slash');
        FX.once(e, 'ssth', () => { SHAKE(0.48); E.burst(tx, tgy, 18, ['#ffffff', c3, c1, c2], 84, 0.5); });
        const a = 1 - q, gr = OUT(Math.min(1, q * 3.8));
        LIT(g, () => {
          FX.line(g, tx - 28 * gr, tgy, tx + 28 * gr, tgy, 5 * a + 1, c1, 0.92 * a);
          FX.line(g, tx, tgy - 28 * gr, tx, tgy + 28 * gr, 5 * a + 1, c1, 0.92 * a);
          FX.line(g, tx - 26 * gr, tgy, tx + 26 * gr, tgy, 1.6, '#ffffff', a);
          FX.line(g, tx, tgy - 26 * gr, tx, tgy + 26 * gr, 1.6, '#ffffff', a);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.34 : 0 };
    },
    // 18. 砂衛・此刻群體：凝滯時砂停頓→水平時刃橫切（凝時砂暴）
    stasisstorm(g, e, p, c1, c2, c3) {
      SND(e, 't0', 'bs_stop');
      const imp = 0.28, { T, tx, ty } = partyTarget(e), env = seg(p, 0, 0.14) * (1 - seg(p, 0.82, 1));
      if (env > 0.01) P(g, 0, 0, 320, 180, '#0a1830', 0.22 * env);
      const hold = seg(p, 0, 0.26);
      if (hold > 0 && p < 0.85) {
        const a = env * (p < imp ? 1 : 1 - seg(p, imp, 0.85));
        LIT(g, () => {
          for (let i = 0; i < 6; i++) FX.line(g, 16, 36 + i * 24, 304, 36 + i * 24, 1, c1, 0.25 * a);
          for (let i = 0; i < 36; i++) {
            const sx = 24 + H(i, 3) * 272, sy = 24 + H(i, 7) * 136;
            const shift = p < imp ? 0 : OUT(seg(p, imp, 0.72)) * 110;
            P(g, sx - shift, sy, p < imp ? 2 : 10, 2, i % 3 ? c1 : '#ffffff', 0.88 * a);
          }
        });
      }
      const q = seg(p, imp, 0.92);
      if (q > 0 && q < 1) {
        SND(e, 'sts', 'spell_ice');
        FX.once(e, 'stsh', () => { SHAKE(0.55); T.forEach(m => E.burst(m.x, m.y || ty, 16, ['#ffffff', c3, c1, c2], 86, 0.55)); });
        const a = 1 - q;
        LIT(g, () => {
          T.forEach((m, i) => {
            const my = (m.y || ty) + (i - 1) * 4;
            FX.line(g, m.x + 56, my, m.x - 56, my, 4.5 * a + 1, c1, 0.9 * a);
            FX.line(g, m.x + 52, my, m.x - 52, my, 1.5, '#ffffff', a);
          });
          FX.ring(g, tx, ty, 12 + q * 68, 2 * a + 0.5, c3, a);
        });
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.34 : 0 };
    },
    // 19. 砂衛・此刻二階殺招：全場時停領域＋巨型靜止鐘面與懸停時針齊射碎鐘（此刻凝滯）
    timestop(g, e, p, c1, c2, c3) {
      SND(e, 't0', 'bs_stop');
      const imp = 0.44, { T, tx, ty } = partyTarget(e);
      const dark = 0.48 * seg(p, 0, 0.16) * (1 - seg(p, 0.84, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#081428', dark);
      const env = seg(p, 0, 0.14) * (1 - seg(p, 0.86, 1));
      const cx = tx, cy = ty - 22, R = 48 * OUT(seg(p, 0, 0.22));
      if (R > 4 && env > 0.01) {
        const shatter = seg(p, imp, 0.92), ca = env * (1 - shatter * 0.85);
        LIT(g, () => {
          FX.ring(g, cx, cy, R + shatter * 26, 2.2, c1, 0.9 * ca);
          FX.ring(g, cx, cy, R * 0.78 + shatter * 18, 1.2, c2, 0.7 * ca);
          for (let i = 0; i < 12; i++) {
            const an = -PI / 2 + i * PI / 6, dr = shatter * 22;
            FX.line(g, cx + Math.cos(an) * (R * 0.82 + dr), cy + Math.sin(an) * (R * 0.82 + dr), cx + Math.cos(an) * (R + dr), cy + Math.sin(an) * (R + dr), i % 3 ? 1.2 : 2.2, c3, 0.9 * ca);
          }
          const hA = p < imp ? -PI / 2 : -PI / 2 + PI / 6;
          FX.line(g, cx, cy, cx + Math.cos(hA) * R * 0.72, cy + Math.sin(hA) * R * 0.72, 2.4, '#ffffff', ca);
          FX.line(g, cx, cy, cx, cy + R * 0.95, 1.5, c1, 0.85 * ca);
          FX.disc(g, cx, cy + R * 0.95, 4, 4, c3, ca);
        });
      }
      for (let i = 0; i < 16; i++) {
        const m = T[i % T.length], ang = -PI * 0.85 + (i / 15) * PI * 0.7;
        const sx = m.x + Math.cos(ang) * 58, sy = (m.y || ty) + Math.sin(ang) * 52 - 14;
        const fly = IN(seg(p, imp, imp + 0.22)), fade = 1 - seg(p, 0.74, 0.94);
        if (p < 0.08 || fade <= 0.01) continue;
        const x = lerp(sx, m.x, fly), y = lerp(sy, m.y || ty, fly);
        const da = Math.atan2((m.y || ty) - sy, m.x - sx);
        LIT(g, () => {
          FX.line(g, x - Math.cos(da) * 14, y - Math.sin(da) * 14, x, y, 2.6, c1, 0.9 * fade);
          FX.line(g, x - Math.cos(da) * 10, y - Math.sin(da) * 10, x, y, 1.2, '#ffffff', fade);
        });
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'ts', 'x_boomdeep');
        FX.once(e, 'tsh', () => { SHAKE(0.88); T.forEach(m => E.burst(m.x, m.y || ty, 20, ['#ffffff', c3, c1, c2], 98, 0.65)); });
        const a = 1 - q;
        LIT(g, () => {
          FX.ring(g, cx, cy, 16 + q * 95, 3 * a + 0.5, c3, a);
          T.forEach(m => FX.ring(g, m.x, m.y || ty, 8 + q * 28, 2 * a + 0.4, c1, a));
        });
      }
      return { flash: p >= imp && p < imp + 0.09 ? 0.62 : 0 };
    },
    // 輔助：精緻多稜像素熔岩巨石（不規則岩廓＋左上受光面＋右下陰影＋發光岩漿裂縫）
    _rock(g, rx, ry, r, sd, c1, c2, c3, a) { if (a > 0.01) Ult201.rock(g, rx, ry, r, sd, c1, c3, a); },   // 不規則的石塊，原本是一個圓角方框
    // 輔助：落地碎裂石塊飛濺（拋物線彈跳＋小火屑）
    _debris(g, ox, oy, n, q, sd, c1, c3, a) {
      if (a <= 0.01) return;
      for (let i = 0; i < n; i++) {
        const ang = -PI * 0.92 + (i / Math.max(1, n - 1)) * PI * 0.84 + (H(i + sd, 2) - 0.5) * 0.16;
        const spd = 22 + H(i + sd, 5) * 48, grav = 56 + H(i + sd, 9) * 24;
        const dx = ox + Math.cos(ang) * spd * q;
        let dy = oy + Math.sin(ang) * spd * q + grav * q * q;
        if (dy > GY - 1) dy = GY - 1 - Math.abs(dy - (GY - 1)) * 0.35;
        const sz = 2 + (i % 3);
        P(g, dx - sz / 2 - 1, dy - sz / 2 - 1, sz + 2, sz + 2, '#180a08', a);
        P(g, dx - sz / 2, dy - sz / 2, sz, sz, i % 3 === 0 ? '#5a3026' : '#341a16', a);
        if (i % 2 === 0) P(g, dx, dy, Math.max(1, sz - 1), 1, i % 4 === 0 ? c3 : c1, a);
      }
    },
    // 輔助：搖曳像素幽焰狐火（水滴靈火身＋擺動火尖＋紫藍外暈）
    _foxWisp(g, x, y, r, phase, c1, c2, c3, a) {
      if (a <= 0.01) return;
      const sway = Math.sin(phase) * (r * 0.45), tipY = y - r * 2.1;
      LIT(g, () => {
        FX.disc(g, x, y, r * 1.45, r * 1.35, c2, 0.42 * a);
        FX.disc(g, x, y, r, r * 0.95, c1, 0.88 * a);
        FX.disc(g, x + sway * 0.45, y - r * 0.85, r * 0.68, r * 0.85, c1, 0.82 * a);
        FX.disc(g, x + sway, tipY + r * 0.55, r * 0.36, r * 0.55, c3, 0.85 * a);
        FX.disc(g, x, y + r * 0.1, r * 0.52, r * 0.56, c3, 0.95 * a);
        P(g, x - 1, y - 1, 2, 2, '#ffffff', a);
      });
    },
    // 20. 熔岩石魔專屬：精緻熔岩巨石砸落與碎石飛濺（岩漿噴發 lite／熔岩怒濤 heavy／熔核爆裂 core）
    lavaboulder(g, e, p, c1, c2, c3, sub) {
      const imp = 0.30, b = e.from, { T, tx, ty } = partyTarget(e);
      const isCore = sub === 'core', isLite = sub === 'lite';
      const cnt = isCore ? 1 : (isLite ? 6 : 11);
      if (isCore) {
        const dark = 0.42 * seg(p, 0, 0.16) * (1 - seg(p, 0.82, 1));
        if (dark > 0.01) P(g, 0, 0, 320, 180, '#180604', dark);
        if (p < imp + 0.04) {
          const u = IN(seg(p, 0, imp)), ry = lerp(-28, ty - 4, u);
          LIT(g, () => {
            FX.disc(g, tx, ry - 14, 18, 22, c2, 0.45);
            FX.disc(g, tx, ry - 8, 13, 15, c1, 0.58);
          });
          DRAW_ULT._rock(g, tx, ry, 23, 99, c1, c2, c3, 1);
        }
        const q = seg(p, imp, 0.94);
        if (q > 0 && q < 1) {
          SND(e, 'lbc', 'x_boomdeep');
          FX.once(e, 'lbch', () => { SHAKE(1.0); T.forEach(m => E.burst(m.x, m.y || ty, 24, ['#ffffff', c3, c1, '#2a1210'], 112, 0.72)); });
          const a = 1 - q;
          DRAW_ULT._debris(g, tx, ty, 22, q, 51, c1, c3, a);
          for (let i = 0; i < 6; i++) {
            const ang = -PI * 0.85 + (i / 5) * PI * 0.7, spd = 30 + H(i, 5) * 42;
            const rx = tx + Math.cos(ang) * spd * q, ry = ty + Math.sin(ang) * spd * q + 48 * q * q;
            DRAW_ULT._rock(g, rx, Math.min(GY - 3, ry), 4.5 + (i % 2) * 1.5, i + 7, c1, c2, c3, a);
          }
          LIT(g, () => {
            FX.ring(g, tx, GY, 14 + q * 84, 3.5 * a + 0.6, c1, a, 0.24);
            pxCracks(g, tx, GY, 26 + q * 48, 43, a, c1);
          });
        }
        return { flash: p >= imp && p < imp + 0.09 ? 0.64 : 0 };
      }
      for (let i = 0; i < cnt; i++) {
        const st = (i / cnt) * 0.34, hit = st + 0.26, q = seg(p, st, hit), bq = seg(p, hit, hit + 0.38);
        const m = T[i % T.length], dx = m.x + (H(i, 3) - 0.5) * 34, dy = GY - 6;
        const r = isLite ? 6.5 + (i % 2) * 2 : 8.5 + (i % 3) * 2.5;
        if (q > 0 && q < 1) {
          const sx = isLite ? b.x - 16 : dx + 52 + (H(i, 5) - 0.5) * 26;
          const sy = isLite ? GY - 12 : -18 - (i % 3) * 14;
          const x = lerp(sx, dx, q), y = isLite ? lerp(sy, dy, q) - Math.sin(q * PI) * 68 : lerp(sy, dy, IN(q));
          LIT(g, () => FX.disc(g, x + (isLite ? 4 : 5), y - 4, r * 0.85, r * 0.65, c1, 0.45));
          DRAW_ULT._rock(g, x, y, r, i * 3 + 1, c1, c2, c3, 1);
        }
        if (bq > 0 && bq < 1) {
          SND(e, 'lb' + (i % 3), 'x_boomdeep');
          FX.once(e, 'lbh' + i, () => { if (i % 2 === 0) { SHAKE(isLite ? 0.45 : 0.68); E.burst(dx, dy, 14, ['#ffffff', c3, c1, '#2a1210'], 86, 0.52); } });
          const a = 1 - bq;
          DRAW_ULT._debris(g, dx, dy, isLite ? 7 : 9, bq, i * 11, c1, c3, a);
          LIT(g, () => {
            FX.ring(g, dx, GY, 5 + bq * 26, 2 * a + 0.4, c1, a, 0.26);
            pxCracks(g, dx, GY, 8 + bq * 14, i * 5, a, c1);
          });
        }
      }
      return { flash: p >= imp && p < imp + 0.07 ? (isLite ? 0.3 : 0.46) : 0 };
    },
    // S11. 玄尾妖狐單體：幽焰狐火繞身收束→妖尾狐火貫穿（玄尾穿心）
    s_foxfire(g, e, p, c1, c2, c3) {
      const imp = 0.26, b = e.from, { T, ty } = partyTarget(e), t = e.tg || T[0], tx = t.x, tgy = t.y || ty;
      const env = seg(p, 0, 0.14) * (1 - seg(p, 0.84, 1));
      if (p < imp + 0.12) {
        const u = seg(p, 0, imp);
        for (let i = 0; i < 3; i++) {
          const an = u * 8 + i * PI * 2 / 3, rad = lerp(26, 4, OUT(u));
          DRAW_ULT._foxWisp(g, tx + Math.cos(an) * rad, tgy + Math.sin(an) * rad * 0.6, 4.5, p * 24 + i * 2, c1, c2, c3, env);
        }
      }
      const q = seg(p, imp, 0.94);
      if (q > 0 && q < 1) {
        SND(e, 'sff', 'spell_fire');
        FX.once(e, 'sffh', () => { SHAKE(0.5); E.burst(tx, tgy, 20, ['#ffffff', c3, c1, c2], 90, 0.55); });
        const a = 1 - q, bx = b ? b.x - 12 : tx + 110, by = b ? Math.min(138, b.y) : tgy;
        const ex = lerp(bx, tx - 14, OUT(Math.min(1, q * 3.5)));
        LIT(g, () => {
          FX.line(g, bx, by, ex, tgy, 9 * a + 1.5, c2, 0.65 * a);
          FX.line(g, bx, by, ex, tgy, 4.5 * a + 1, c1, 0.92 * a);
          FX.line(g, bx, by, ex, tgy, 1.8, c3, a);
        });
        for (let i = 0; i < 5; i++) {
          const ang = -PI * 0.9 + i * 0.55, d = 8 + q * 30;
          DRAW_ULT._foxWisp(g, tx + Math.cos(ang) * d, tgy + Math.sin(ang) * d * 0.55 - q * 8, 3.8 * a + 1.5, p * 26 + i, c1, c2, c3, a);
        }
      }
      return { flash: p >= imp && p < imp + 0.06 ? 0.34 : 0 };
    },
    // 21. 玄尾妖狐群體／二階／多周目：幽紫青藍狐火盤旋俯衝與狐火海（九尾狐火 nine／玄尾狐火 surge／九尾千幻 illusion）
    foxfire(g, e, p, c1, c2, c3, sub) {
      const imp = 0.26, b = e.from, { T, tx, ty } = partyTarget(e);
      const isIll = sub === 'illusion', isSurge = sub === 'surge';
      const dark = (isIll ? 0.52 : isSurge ? 0.42 : 0.24) * seg(p, 0, 0.16) * (1 - seg(p, 0.84, 1));
      if (dark > 0.01) P(g, 0, 0, 320, 180, '#120624', dark);
      const env = seg(p, 0, 0.14) * (1 - seg(p, 0.84, 1));
      if ((isSurge || isIll) && env > 0.02 && b) {
        LIT(g, () => {
          for (let i = 0; i < 9; i++) {
            const an = -PI * 0.92 + (i / 8) * PI * 0.84 + Math.sin(p * 10 + i) * 0.06, len = 36 + (i % 2) * 12;
            FX.line(g, b.x, b.y, b.x + Math.cos(an) * len, b.y + Math.sin(an) * len, 4.5, c2, 0.42 * env);
            FX.line(g, b.x, b.y, b.x + Math.cos(an) * len, b.y + Math.sin(an) * len, 1.8, c1, 0.72 * env);
          }
        });
      }
      const cnt = isIll ? 18 : isSurge ? 14 : 9;
      for (let i = 0; i < cnt; i++) {
        const st = (i / cnt) * 0.32, hit = st + 0.34, q = seg(p, st, hit), burn = seg(p, hit, 0.95);
        const m = T[i % T.length], dx = m.x + (H(i, 3) - 0.5) * 44, dy = (m.y || ty) + (H(i, 5) - 0.5) * 14;
        if (q > 0 && q < 1) {
          let sx, sy;
          if (isIll) {
            const an = i * PI * 2 / cnt + p * 3;
            sx = tx + Math.cos(an) * 105; sy = ty - 28 + Math.sin(an) * 62;
          } else {
            sx = (b ? b.x - 10 : 230) + (H(i, 7) - 0.5) * 30; sy = (b ? b.y - 24 : 84) - (i % 4) * 12;
          }
          const arc = Math.sin(q * PI) * (24 + (i % 3) * 10);
          const x = lerp(sx, dx, OUT(q)), y = lerp(sy, dy, q) - arc;
          const px = lerp(sx, dx, Math.max(0, OUT(q - 0.08))), py = lerp(sy, dy, Math.max(0, q - 0.08)) - Math.sin(Math.max(0, q - 0.08) * PI) * (24 + (i % 3) * 10);
          LIT(g, () => FX.line(g, px, py, x, y, 3, c2, 0.55));
          DRAW_ULT._foxWisp(g, x, y, isSurge || isIll ? 5.2 : 4.4, p * 24 + i * 1.7, c1, c2, c3, 1);
        }
        if (burn > 0 && burn < 1) {
          SND(e, 'ff' + (i % 3), 'spell_fire');
          FX.once(e, 'ffh' + i, () => { if (i % 3 === 0) { SHAKE(isIll ? 0.65 : 0.45); E.burst(dx, dy, 12, ['#ffffff', c3, c1, c2], 82, 0.52); } });
          const ba = 1 - burn;
          DRAW_ULT._foxWisp(g, dx, GY - 2, (isSurge || isIll ? 5.5 : 4.2) * ba + 1.5, p * 28 + i * 2, c1, c2, c3, ba);
        }
      }
      if (isIll && p >= imp) {
        const q = seg(p, imp, 0.94), a = 1 - q;
        LIT(g, () => {
          FX.ring(g, tx, ty - 4, 14 + q * 72, 2.5 * a + 0.5, c1, a);
          FX.ring(g, tx, GY, 16 + q * 82, 2 * a + 0.4, c3, a, 0.25);
        });
      }
      return { flash: p >= imp && p < imp + 0.07 ? (isIll ? 0.48 : 0.34) : 0 };
    },
    // 22. 全頭目召喚招專屬演出（只畫在頭目與幫手站的地方，絕不打向隊伍，依招式名呈現對應意象）
    //     e.at：剛叫出來的幫手站在哪裡（PXFX148 放招的時候記下來）。東西畫在第一隻的位置，第二隻只有地上的光圈
    summon(g, e, p, c1, c2, c3, sub) {
      const b = e.from || { x: 232, y: 118 }, at = e.at && e.at.length ? e.at : [{ x: Math.min(286, Math.max(176, b.x - 36)), y: GY }];
      const sx = at[0].x, sy = at[0].y - 4;
      const env = seg(p, 0, 0.16) * (1 - seg(p, 0.82, 1));
      const imp = 0.35, q = seg(p, imp, 0.94);
      SND(e, 'sum', sub === 'bell' ? 'spell_thunder' : sub === 'lava' ? 'spell_fire' : 'spell_light');
      LIT(g, () => {
        FX.ring(g, b.x, b.y, 12 + p * 38, 2 * env + 0.4, c1, 0.72 * env);
        for (const s of at) {
          FX.ring(g, s.x, s.y - 4, 6 + OUT(Math.min(1, p * 2.2)) * 28, 2 * env + 0.5, c1, 0.92 * env, 0.28);
          FX.ring(g, s.x, s.y - 4, 4 + OUT(Math.min(1, p * 2.2)) * 18, 1.2 * env, c3, 0.85 * env, 0.28);
        }
      });
      if (sub === 'bell') {
        const by = Math.max(28, b.y - 44);
        LIT(g, () => {
          FX.disc(g, b.x, by, 12 * env, 14 * env, c1, 0.4 * env);
          for (let k = 0; k < 3; k++) {
            const u = fr(p * 2.2 + k * 0.33);
            FX.ring(g, b.x, by, 10 + u * 54, 2 * (1 - u) + 0.4, k % 2 ? c3 : c1, (1 - u) * env);
          }
          if (q > 0 && q < 0.75) pxBolt(g, sx, 10, sx, sy, 5, c1, c2, 1 - q, 19, 2);
        });
        Fx201.bell(g, b.x + Math.sin(p * 26) * 2, by + 15, 26, 28, '#c8922c', '#fff0a8', '#7c4c14', env);   // 掛在半空的鐘，左右晃
      } else if (sub === 'lava') {
        LIT(g, () => {
          FX.disc(g, sx, sy, 26 * env, 6 * env, c1, 0.85 * env);
          FX.disc(g, sx, sy, 15 * env, 3.5 * env, c3, 0.92 * env);
          for (let i = 0; i < 8; i++) {
            const u = fr(p * 1.8 + H(i, 3)), lx = sx + (H(i, 5) - 0.5) * 34, ly = sy - u * 34;
            FX.disc(g, lx, ly, 2.5 + (1 - u) * 2.5, 2.5, i % 2 ? c1 : c3, (1 - u) * env);
          }
        });
      } else if (sub === 'fox') {
        for (let i = 0; i < 6; i++) {
          const an = p * 7 + i * PI / 3, rad = lerp(34, 8, OUT(Math.min(1, p * 1.6)));
          DRAW_ULT._foxWisp(g, sx + Math.cos(an) * rad, sy - 16 + Math.sin(an) * rad * 0.45, 4.2, p * 24 + i, c1, c2, c3, env);
        }
      } else if (sub === 'mirror') {
        const sz = 16 * OUT(Math.min(1, p * 2.4));
        P(g, sx - sz * 0.7, sy - 26 - sz, sz * 1.4, sz * 2, '#181232', 0.85 * env);
        LIT(g, () => {
          FX.ring(g, sx, sy - 26, sz, 2, c2, 0.9 * env);
          FX.disc(g, sx, sy - 26, sz * 0.65, sz * 0.85, c1, 0.72 * env);
          FX.star(g, sx, sy - 26, sz * 1.2, '#ffffff', 0.8 * env, 4);
        });
      } else if (sub === 'sword') {
        LIT(g, () => {
          for (let i = 0; i < 5; i++) {
            const lx = sx - 20 + i * 10, h = (24 + (i % 2) * 12) * OUT(Math.min(1, p * 2.5));
            FX.line(g, lx, sy, lx, sy - h, 3, c1, 0.88 * env);
            FX.line(g, lx, sy, lx, sy - h, 1.2, '#ffffff', env);
            P(g, lx - 3, sy - h + 1, 8, 2, c3, env); P(g, lx, sy - h - 5, 2, 6, c1, env); P(g, lx - 1, sy - h - 6, 4, 2, c3, env);   // 劍格、劍柄：倒插在地上的劍
          }
        });
      } else if (sub === 'water') {
        LIT(g, () => {
          for (let k = 0; k < 3; k++) {
            const u = fr(p * 1.8 + k * 0.33);
            FX.ring(g, sx, sy - u * 26, (26 - u * 16) * env, 2, k % 2 ? c3 : c1, (1 - u) * env, 0.3);
          }
        });
      } else if (sub === 'ice') {
        LIT(g, () => {
          for (let i = -2; i <= 2; i++) {
            const h = (32 - Math.abs(i) * 7) * OUT(Math.min(1, p * 2.4));
            P(g, sx + i * 7 - 2, sy - h, 4, h, c1, 0.85 * env);
            P(g, sx + i * 7 - 1, sy - h, 2, h, '#ffffff', 0.9 * env);
          }
        });
      } else if (SUM[sub]) {
        SUM[sub](g, e, p, sx, sy, env, c1, c2, c3);
      } else {
        LIT(g, () => {
          const w = 18 * env;
          P(g, sx - w / 2, sy - 64 * env, w, 64 * env, c1, 0.35 * env);
          P(g, sx - w / 4, sy - 64 * env, w / 2, 64 * env, c3, 0.6 * env);
          for (let i = 0; i < 10; i++) {
            const u = fr(p * 1.9 + H(i, 4)), an = p * 8 + i * 0.628;
            P(g, sx + Math.cos(an) * 18 * (1 - u), sy - u * 46, 2, 2, i % 2 ? c3 : c1, (1 - u) * env);
          }
        });
        Ult201.call(g, e.name, sub, sub === 'drum' || sub === 'mech' ? sx + 32 : sx, sy, p, Math.min(1, env * 1.4), c1, c2, c3);   // 鼓、旗、齒輪擺在幫手旁邊，不要擋住牠
      }
      if (q > 0 && q < 1) {
        FX.once(e, 'sumh', () => { for (const s of at) E.burst(s.x, s.y - 18, 16, ['#ffffff', c3, c1], 68, 0.5); });
      }
      return { flash: p >= imp && p < imp + 0.05 ? 0.18 : 0 };
    },
  };

  // 註冊 VFX.bossult148
  VFX.bossult148 = function (g, e, p) {
    const sp = e.spec || ['explosion', '#ff5030', '#701818', '#ffe0a0', 'meteor'];
    const fn = DRAW_ULT[sp[0]] || DRAW_ULT.explosion;
    g.save();
    try { return fn(g, e, p, sp[1], sp[2], sp[3], sp[4]) || {}; }
    catch (err) { Dbg.err(err, 'v148pxfx'); return {}; }
    finally { g.restore(); }
  };
  if (typeof VFX_LIFE !== 'undefined') VFX_LIFE.bossult148 = 1.65;
  if (E.fxImp) E.fxImp.bossult148 = 0.34;

  // 召喚招：這一次叫出來的是哪幾隻、站在哪裡
  const callOf = (b, spec) => {
    if (spec[0] !== 'summon') return null;
    const L = (b.adds || []).filter((a) => a.hp > 0 && !a.fled), N = L.filter((a) => a.sum55 && a.born55 === b.round);
    return { who: N, at: (N.length ? N : L).map((a) => ({ x: E.addX(a), y: E.addFoot(true), w: E.addW(a.id, true) })) };
  };
  // 供 PH113.turn／PH113.broke、KILL72 與一階具名招式（Mfx39.strike）呼叫
  const PXFX148 = {
    // 剛叫出來的幫手要畫多清楚：招式的畫面演到一半才現身（0 還沒出來、1 站好了）
    coming(a) { const e = a && a.sum55 && E.sfx ? E.sfx.find((x) => x.who && x.who.includes(a)) : null; return e ? seg((e.t || 0) / e.life, 0.34, 0.46) : 1; },
    // 後面的檔案加新頭目的招式：add(招名, [畫法, 主色, 暗色, 亮色, 細分], 畫的函式, 幾成的時候打中)；召喚用 sum(細分, 畫的函式)，招名登記成 ['summon', …, 細分]
    add(name, spec, fn, imp) { ULT_BY_NAME[name] = spec; if (fn) DRAW_ULT[spec[0]] = fn; if (imp) IMP_BY_TYPE[spec[0]] = imp; },
    sum(sub, fn) { SUM[sub] = fn; },
    kit: { P, LIT, SND, SHAKE, H, CL, OUT, IN, fr, pxBolt, pxCracks, partyTarget, GY },
    // id：只打一個人的時候是誰
    fire(b, m, id) {
      if (!live() || !b || !E.sfx) return;
      try {
        const from = E.foePos(b), r = E.run, nm = m && m.name;
        const spec = specOf(b.id, nm), tg = id ? E.memPos(id) : null;
        E.sfx.push({ k: 'bossult148', t: 0, d: 0, life: 1.65, from, to: [], tg, one: !!tg, party: r.party.map(p => E.memPos(p)), spec, name: nm, seed: 148, fired: {}, ...callOf(b, spec) });
        if (E.sfx.length > 18) E.sfx.shift();
      } catch (err) { Dbg.err(err, 'v148pxfx'); }
    },
    // 一階段具名招式（如無名劍魄「無名一劍」「萬劍歸宗」、流霞蛟王「霞潮翻湧」、玄霜木后「霜雪漫天」等）
    fireSkill(b, sk, tg) {
      if (!live() || !b || !sk || !sk.name || !ULT_BY_NAME[sk.name] || !E.sfx) return false;
      // 若同一波殺招（如 PH113.fire 或 storm 連打多下）已經推過 bossult148，不再重複疊加，避免暗幕疊成全黑
      //   召喚特效（spec 'summon'）不算：頭目叫完小兵同一回合放出的招式照樣要播
      if (E.sfx.some(x => x && x.k === 'bossult148' && !(x.spec && x.spec[0] === 'summon') && (x.t || 0) < 0.35)) return true;
      try {
        const from = E.foePos(b), r = E.run, spec = ULT_BY_NAME[sk.name];
        const life = spec[0] === 'onesword' ? 2.2 : spec[0] === 'laser' ? 1.55 : 1.35;
        E.sfx.push({ k: 'bossult148', t: 0, d: 0, life, from, to: tg ? [tg] : [], tg: tg || null, party: r.party.map(p => E.memPos(p)), spec, name: sk.name, seed: 148, fired: {}, ...callOf(b, spec) });
        if (E.sfx.length > 18) E.sfx.shift();
        return true;
      } catch (err) { Dbg.err(err, 'v148pxfx'); return false; }
    },
    broke(b) {
      if (!live() || !b || !E.sfx || !VFX.break74) return;
      try {
        const from = E.foePos(b), r = E.run, sp = specOf(b.id);
        E.sfx.push({ k: 'break74', t: 0, d: 0, life: (typeof VFX_LIFE !== 'undefined' && VFX_LIFE.break74) || 1.0, from, to: [], party: r.party.map(p => E.memPos(p)), col: [sp[1], sp[3], [sp[1], sp[3], '#ffffff']], seed: 148, fired: {} });
        if (E.sfx.length > 18) E.sfx.shift();
      } catch (err) { Dbg.err(err, 'v148pxfx'); }
    },
    overlayKill(g, e, p) {
      try {
        if (!e.spec) {
          const r = E.run, b = r && r.battle;
          const kdef = b && typeof KILL72 !== 'undefined' && KILL72.def ? KILL72.def(b) : null;
          e.spec = b ? specOf(b.id, kdef && kdef.name) : null;
        }
        return e.spec ? VFX.bossult148(g, e, p) : null;
      } catch (err) { Dbg.err(err, 'v148pxfx'); return null; }
    },
  };
  if (typeof window !== 'undefined') window.PXFX148 = PXFX148;
  else globalThis.PXFX148 = PXFX148;

  // ============================================================
  //  一之二、頭目特效與扣血時機同步（爆炸／雷劈／海嘯／激光打中才扣血與跳字）
  // ============================================================
  const spd = () => (typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1);
  const BHQ = [];
  const M39_IMP = { beam: 0.16, breath: 0.28, sword: 0.20, spell: 0.22, spit: 0.24, wave: 0.28, thunder: 0.10, slam: 0.14, tail: 0.18, sweep: 0.16, slash: 0.16 };
  let lastBossHold = 0;

  function fxImpactOf(e) {
    if (!e) return 0;
    if (e.k === 'bossult148') {
      const ty = e.spec && e.spec[0];
      if (ty === 'summon') return 0;   // 召喚不打人：同一回合出手的扣血不用等召喚特效
      return (e.d || 0) + (IMP_BY_TYPE[ty] || 0.32) * (e.life || 1.5);
    }
    if (e.k === 'kill74') return (e.d || 0) + 0.32 * (e.life || 1.4);
    if (e.k === 'm39' && e.ty === 'hit' && e.boss) {
      return (e.d || 0) + (M39_IMP[e.st] || 0.16) * (e.life || 0.6);
    }
    return 0;
  }

  // 延遲扣血掛鉤在 Boot.onLoad 登記，確保包在 v42hp 與 v113phase/shift 外層（符合 js/layers.js 分層表）
  const mountSync = () => {
    const em0 = Layers.below('Explore.enemyMain', 'v148pxfx', E);
    if (em0) Layers.add('Explore.enemyMain', 'v148pxfx', function () {
      const r = E.run, b = r && r.battle;
      if (!live() || !b || !b.boss || !E.sfx) return em0.apply(this, arguments);
      const hpSnap = r.hp ? Object.assign({}, r.hp) : null;
      const downSnap = r.down ? Object.assign({}, r.down) : null;
      const poolSnap = r.pool;
      const F0 = E.floaters, S0 = E.sparks, A = E.anim || (E.anim = {});
      const hurt0 = A.hurt, shake0 = E.shake || 0, sfxN = E.sfx.length;
      E.floaters = []; E.sparks = [];
      let out;
      try { out = em0.apply(this, arguments); }
      finally {
        const nf = E.floaters, ns = E.sparks;
        E.floaters = F0; E.sparks = S0;
        let hold = 0;
        for (let i = sfxN; i < E.sfx.length; i++) hold = Math.max(hold, fxImpactOf(E.sfx[i]));
        const hurtNow = A.hurt !== hurt0 ? A.hurt : null;
        const shakeNow = E.shake || 0;
        const tookDmg = r.pool < poolSnap || (hpSnap && r.hp && Object.keys(hpSnap).some(k => r.hp[k] < hpSnap[k]));
        if (hold > 0.06 && (tookDmg || nf.length)) {
          const monF = nf.filter(f => f.x > 160), partyF = nf.filter(f => f.x <= 160);
          F0.push(...monF);
          A.hurt = hurt0; E.shake = shake0;
          lastBossHold = hold;
          const rec = {
            r, b, at: hold, hp: hpSnap, down: downSnap, pool: poolSnap,
            fn() {
              E.floaters.push(...partyF); E.sparks.push(...ns);
              if (hurtNow) E.anim.hurt = hurtNow;
              E.shake = Math.max(E.shake || 0, shakeNow);
            },
          };
          BHQ.push(rec);
          E._hpHold148 = rec;
        } else {
          F0.push(...nf); S0.push(...ns);
          lastBossHold = 0;
        }
      }
      return out;
    }, E);

    const dr0 = Layers.below('Explore.draw', 'v148pxfx', E);
    if (dr0) Layers.add('Explore.draw', 'v148pxfx', function (g) {
      const h = E._hpHold148, r = E.run;
      if (!h || !r || h.r !== r || r.battle !== h.b) return dr0.apply(this, arguments);
      const hp0 = r.hp, dn0 = r.down, pl0 = r.pool;
      if (h.hp) r.hp = h.hp;
      if (h.down) r.down = h.down;
      r.pool = h.pool;
      try { return dr0.apply(this, arguments); }
      finally { r.hp = hp0; r.down = dn0; r.pool = pl0; }
    }, E);

    const uf0 = Layers.below('Explore.updateFx', 'v148pxfx', E);
    if (uf0) Layers.add('Explore.updateFx', 'v148pxfx', function (dt) {
      const out = uf0.apply(this, arguments);
      if (BHQ.length) {
        const step = dt * spd(), r = E.run, due = [];
        for (let i = 0; i < BHQ.length; i++) {
          const h = BHQ[i];
          if (!r || h.r !== r || r.battle !== h.b) { BHQ.splice(i--, 1); if (E._hpHold148 === h) E._hpHold148 = null; continue; }
          h.at -= step;
          if (h.at <= 0) { BHQ.splice(i--, 1); due.push(h); }
        }
        if (due.length) {
          E._hpHold148 = BHQ.length ? BHQ[BHQ.length - 1] : null;
          due.forEach(h => { try { h.fn(); } catch (err) { Dbg.err(err, 'v148pxfx'); } });
        }
      }
      return out;
    }, E);

    const pc0 = Layers.below('Explore.pace', 'v148pxfx', E);
    if (pc0) Layers.add('Explore.pace', 'v148pxfx', function (kind) {
      let ms = pc0.apply(this, arguments);
      if (lastBossHold > 0 && (kind === 'enemy' || kind === 'heavy' || kind === 'boss')) {
        const need = Math.round((lastBossHold + 0.48) * 1000 / spd());
        if (need > ms) ms = need;
        lastBossHold = 0;
      }
      return ms;
    }, E);
  };
  if (typeof Boot !== 'undefined' && Boot.onLoad) Boot.onLoad(mountSync);
  else mountSync();

  // ============================================================
  //  二、高階夥伴招牌技像素加強（無名一劍、北斗落星、星河倒懸、翻江倒海、狐火燎原、百味歸一）
  // ============================================================
  const addLayer = (k, fn) => {
    const f0 = Layers.below('VFX.' + k, 'v148pxfx', VFX);
    if (typeof f0 !== 'function') return;
    Layers.add('VFX.' + k, 'v148pxfx', function (g, e, p) {
      const o = f0.apply(this, arguments) || {};
      g.save();
      try {
        const add = fn(g, e, p);
        if (add && (add.flash || 0) > (o.flash || 0)) o.flash = add.flash;
      } catch (err) { Dbg.err(err, 'v148pxfx'); }
      finally { g.restore(); }
      return o;
    }, VFX);
  };
  const TG = (e) => (e.to && e.to[0]) || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);

  // 無名一劍：一劍橫斷畫面時加入像素空間裂縫錯位＋橫貫劍氣餘波
  addLayer('wuming', (g, e, p) => {
    const imp = (E.fxImp && E.fxImp.wuming) || 0.58, t = TG(e), q = seg(p, imp, 0.96);
    if (q <= 0 || q >= 1) return null;
    const a = 1 - q, sep = Math.round(OUT(Math.min(1, q * 2.5)) * 11);
    P(g, 0, t.y - sep, 320, sep * 2, '#060814', 0.45 * a);
    LIT(g, () => {
      P(g, 0, t.y - sep - 1, 320, 2, '#80e0ff', 0.9 * a);
      P(g, 0, t.y + sep, 320, 2, '#80e0ff', 0.9 * a);
      P(g, 0, t.y - sep, 320, 1, '#ffffff', a);
      for (let i = 0; i < 14; i++) {
        const x = (i * 25 + Math.round(q * 90)) % 320;
        P(g, x, t.y - sep + (i % 2 ? -3 : 2), 6, 1, '#e8fbff', 0.8 * a);
      }
      FX.star(g, t.x, t.y, 16 * a + 4, '#ffffff', a, 4);
    });
    return { flash: q < 0.08 ? 0.62 : 0 };
  });

  // 北斗落星 & 星河倒懸：加深夜空像素星流與落地星爆環
  addLayer('qixing', (g, e, p) => {
    const t = TG(e), q = seg(p, 0.52, 0.96);
    if (q <= 0 || q >= 1) return null;
    const a = 1 - q;
    LIT(g, () => {
      FX.ring(g, t.x, GY, 8 + q * 48, 2.5 * a + 0.5, '#ffe890', a, 0.24);
      FX.star(g, t.x, t.y, 14 * a + 3, '#ffffff', a, 8);
      for (let i = 0; i < 10; i++) {
        const an = i * PI / 5 + q * 2, r = 6 + q * 34;
        P(g, t.x + Math.cos(an) * r, t.y + Math.sin(an) * r * 0.65, 2, 2, i % 2 ? '#ffe890' : '#90c8ff', a);
      }
    });
    return null;
  });
  addLayer('xinghe', (g, e, p) => {
    const list = LIST(e), q = seg(p, 0.48, 0.98);
    if (q <= 0 || q >= 1) return null;
    const a = 1 - q;
    LIT(g, () => {
      for (let i = 0; i < 20; i++) {
        const u = fr(q * 1.8 + H(i, 3)), x = lerp(310, 120, u) + (H(i, 5) - 0.5) * 40, y = lerp(0, GY, u);
        P(g, x, y, 2, 4, i % 3 ? '#a8d8ff' : '#fff0a0', 0.85 * a);
      }
      list.forEach(t => { FX.ring(g, t.x, GY, 6 + q * 38, 2 * a + 0.5, '#a8d8ff', a, 0.25); FX.star(g, t.x, t.y, 10 * a + 2, '#ffffff', a, 4); });
    });
    return null;
  });

  // 翻江倒海：拉高像素巨浪頭與拍落白沫
  addLayer('fanjiang', (g, e, p) => {
    const imp = (E.fxImp && E.fxImp.fanjiang) || 0.55, q = seg(p, imp - 0.12, 0.96);
    if (q <= 0 || q >= 1) return null;
    // 巨浪本身在 art-03 的翻江倒海裡畫，這裡只加浪拍過去以後濺起的水柱
    const a = 1 - q;
    for (const t of LIST(e)) for (let i = 0; i < 7; i++) {
      const u = (i - 3) / 3.5, hh = Math.sin(Math.min(1, q * 1.3) * PI) * (34 - Math.abs(u) * 20) * (0.7 + 0.3 * H(i, 3));
      P(g, t.x + u * (8 + q * 14), GY - hh, 2, Math.max(1, hh * 0.45), i % 2 ? '#e8fcff' : '#8ad0f8', 0.7 * a);
    }
    return null;
  });

  // 狐火燎原：地面蔓延青紫狐火網與衝天狐火柱
  addLayer('liaoyuan', (g, e, p) => {
    const imp = (E.fxImp && E.fxImp.liaoyuan) || 0.48, list = LIST(e), q = seg(p, imp, 0.96);
    if (q <= 0 || q >= 1) return null;
    const env = Math.sin(q * PI), hh = Math.round(env * 105);
    LIT(g, () => {
      list.forEach((t, j) => {
        const w = Math.round(6 + env * 7);
        P(g, t.x - w, GY - hh, w * 2, hh, '#38d8b8', 0.45 * env);
        P(g, t.x - 2, GY - hh, 4, hh, '#e0fff8', 0.85 * env);
        FX.ring(g, t.x, GY, 6 + q * 32, 2, j % 2 ? '#a070ff' : '#40f0c8', 1 - q, 0.25);
      });
    });
    return null;
  });

  // 百味歸一：五味像素仙光柱齊發＋金色鍋氣爆發
  addLayer('baiwei', (g, e, p) => {
    const imp = (E.fxImp && E.fxImp.baiwei) || 0.54, t = TG(e), q = seg(p, imp, 0.98);
    if (q <= 0 || q >= 1) return null;
    const a = 1 - q, cols = ['#ffd060', '#ff5040', '#60e890', '#60b8ff', '#c080ff'];
    LIT(g, () => {
      cols.forEach((c, i) => {
        const x = t.x + (i - 2) * 11, hh = Math.round(Math.sin(Math.min(1, q * 1.4) * PI) * 140);
        P(g, x - 3, GY - hh, 6, hh, c, 0.55 * a);
        P(g, x - 1, GY - hh, 2, hh, '#ffffff', 0.85 * a);
      });
      FX.ring(g, t.x, GY, 10 + q * 54, 3 * a + 0.5, '#ffe890', a, 0.24);
    });
    return { flash: q < 0.08 ? 0.48 : 0 };
  });
})();
