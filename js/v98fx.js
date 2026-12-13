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
  const ell = (g, x, y, rx, ry, c, a) => { g.globalAlpha = CL(a); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, PI * 2); g.fill(); };
  const P = (g, x, y, w, h, c, a) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const stroke = (g, pts, w, c, a) => {
    if (a <= 0.003 || pts.length < 2) return;
    g.globalAlpha = CL(a); g.strokeStyle = c; g.lineWidth = Math.max(0.5, w); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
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
  // 彎月形的刀光（an 方向、半長 L、grow 長到哪裡）
  const crescent = (g, cx, cy, an, L, grow, w, col, a) => {
    if (grow <= 0 || a <= 0.003) return;
    const cs = Math.cos(an), sn = Math.sin(an), sx = cx - cs * L, sy = cy - sn * L, d = lerp(-L, L, grow), ex = cx + cs * d, ey = cy + sn * d;
    const mx = (sx + ex) / 2 - sn * L * 0.42 * grow, my = (sy + ey) / 2 + cs * L * 0.42 * grow;
    g.globalAlpha = CL(a); g.strokeStyle = col; g.lineWidth = Math.max(0.5, w); g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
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

  // 穿雲箭
  boost('chuanyun', (g, e, p) => {
    const imp = IMP('chuanyun', 0.5), t = TG(e), c = e.from, bx = c.x + 8, by = c.y - 12;
    const dx = t.x - bx, dy = t.y - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const q = seg(p, 0.32, imp);
    if (q > 0 && q < 1) {
      const x = lerp(bx, t.x, q), y = lerp(by, t.y, q), tl = Math.min(60, L * q);
      lit(g, () => {
        stroke(g, [[x - ux * tl, y - uy * tl], [x, y]], 6, '#80d8ff', 0.25);
        stroke(g, [[x - ux * tl * 0.6, y - uy * tl * 0.6], [x, y]], 2.5, '#c8f0ff', 0.8);
        glow(g, x, y, 9, '#c0ecff', 0.9); star(g, x, y, 6, '#ffffff', 1, 4);
        for (let j = 0; j < 12; j++) { const u = j / 12, px = x - ux * tl * u, py = y - uy * tl * u, s = Math.sin(u * 14 - e.t * 30) * 4 * (1 - u); P(g, px - uy * s, py + ux * s, 2, 1, '#e8f8ff', 0.8 * (1 - u)); }
      });
    }
    const tr = seg(p, imp, 1);
    if (tr > 0 && tr < 1) {
      const a = 1 - tr, ex = t.x + ux * 120 * OUT(tr), ey = t.y + uy * 120 * OUT(tr);
      lit(g, () => { stroke(g, [[t.x, t.y], [ex, ey]], 5 * a + 1, '#80d8ff', 0.5 * a); stroke(g, [[t.x, t.y], [ex, ey]], 1.5, '#ffffff', a); glow(g, t.x, t.y, 20 * a + 4, '#c0ecff', 0.8 * a); });
      ring(g, t.x, t.y, 6 + tr * 26, 2.5 * a + 0.4, '#d8f4ff', a, 0.9);
      ring(g, t.x, t.y, 3 + tr * 14, 1.5, '#ffffff', a, 0.9);
    }
    return { flash: tr > 0 && tr < 0.06 ? 0.3 : 0 };
  });

  // 連珠箭雨
  boost('lianzhu', (g, e, p) => {
    const imp = IMP('lianzhu', 0.5), list = LIST(e), c = e.from;
    lit(g, () => {
      list.forEach((t, ti) => {
        for (let j = 0; j < 9; j++) {
          const st = imp - 0.12 + j * 0.03 + ti * 0.02, q = seg(p, st, st + 0.12), x = t.x + (R(e, j + ti * 9) - 0.5) * 34, yEnd = t.y + 8 - (j % 3) * 4;
          if (q > 0 && q < 1) { const y = lerp(-6, yEnd, q * q); stroke(g, [[x + 2, y - 22], [x, y]], 3.5, '#ffd890', 0.3); stroke(g, [[x + 1, y - 12], [x, y]], 1.5, '#fff4d0', 0.9); glow(g, x, y, 4, '#ffe8b0', 0.7); }
          else if (q >= 1) { const u = seg(p, st + 0.12, st + 0.24); if (u < 1) { star(g, x, yEnd, 6 * (1 - u) + 2, '#ffffff', 1 - u, 4); ring(g, x, yEnd + 2, 3 + u * 8, 1, '#ffe0a0', 1 - u, 0.5); } }
        }
      });
      for (let k = 0; k < 5; k++) { const st = 0.04 + k * 0.06, q = seg(p, st, st + 0.15); if (q > 0 && q < 1) { const y = lerp(c.y - 12, -10, q), x = c.x + 12 + q * 30 + k * 2; stroke(g, [[x - 1, y + 16], [x + 2, y]], 3, '#ffd890', 0.35); glow(g, x + 2, y, 4, '#fff0c0', 0.6); } }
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

  // 劍氣縱橫
  boost('zongheng', (g, e, p) => {
    const list = LIST(e), m = MID(e), x0 = Math.min(...list.map(t => t.x)) - 26, x1 = Math.max(...list.map(t => t.x)) + 26;
    const beam = (pa, pb, q, al) => { stroke(g, [pa, pb], 11 * (1 - q) + 3, '#3cb8ff', 0.3 * al); stroke(g, [pa, pb], 2, '#ffffff', al); glow(g, pb[0], pb[1], 8, '#c0f0ff', al); star(g, pb[0], pb[1], 7 * al + 2, '#ffffff', al, 4); };
    lit(g, () => {
      [[0.3, 0, -14], [0.38, 1, 0], [0.46, 0, 6], [0.54, 1, -1], [0.62, 0, -4], [0.7, 1, 1]].forEach(([st, vert, off]) => {
        const q = seg(p, st, st + 0.22);
        if (q <= 0 || q >= 1) return;
        const al = 1 - seg(q, 0.3, 1), gr = OUT(Math.min(1, q * 2.5));
        if (!vert) beam([x0, m.y + off], [lerp(x0, x1, gr), m.y + off], q, al);
        else list.forEach(t => { const x = t.x + off * 10, ya = TOP(t) - 16; beam([x, ya], [x, lerp(ya, GY, gr)], q, al); });
      });
      const f = seg(p, 0.85, 1);
      if (f > 0 && f < 1) {
        const a = 1 - f;
        for (const off of [-14, 6, -4]) stroke(g, [[x0, m.y + off], [x1, m.y + off]], 3 * a + 1, '#80dcff', 0.7 * a);
        list.forEach(t => { for (const off of [0, -1, 1]) { const x = t.x + off * 10; stroke(g, [[x, TOP(t) - 16], [x, GY]], 3 * a + 1, '#80dcff', 0.7 * a); } glow(g, t.x, t.y, 26 * a + 6, '#c0f0ff', 0.8 * a); });
      }
    });
    const f = seg(p, 0.85, 1);
    return { flash: f > 0 && f < 0.07 ? 0.35 : 0 };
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
  function bossCharge(g, e, p) {
    const Pp = e.P;
    if (!Pp) return null;
    const q = seg(p, 0, 0.6), a = Math.sin(Math.min(1, p / 0.9) * PI), fy = Math.min(166, Pp.feet || 166), rx = Math.min(70, (Pp.h || 60) * 0.7) * (1.3 - 0.6 * q);
    ring(g, Pp.x, fy, rx, 2, '#ff3a20', 0.8 * a, 0.22);
    ring(g, Pp.x, fy, rx * 0.72, 1.2, '#ffd0a0', 0.7 * a, 0.22);
    for (let i = 0; i < 10; i++) { const an = i * PI / 5 + p * 4; P(g, Pp.x + Math.cos(an) * rx - 1, fy + Math.sin(an) * rx * 0.22 - 1, 3, 2, i % 2 ? '#ff7050' : '#fff0d0', a); }
    lit(g, () => { for (let i = 0; i < 8; i++) { const u = frac(p * 1.8 + i / 8), x = Pp.x + (H(i + 2) - 0.5) * (Pp.h || 60) * 0.9; stroke(g, [[x, fy - u * (Pp.h || 60)], [x, fy - u * (Pp.h || 60) - 8]], 2, '#ff8060', 0.7 * a * (1 - u)); } });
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
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null, c = d && d.pal && d.pal.e;
    return [typeof c === 'string' && c[0] === '#' ? c : '#ff4040', '#ffd060'];
  };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

  // 蓄勢中：轉動的殺陣、往上竄的氣、畫面四周泛色、每隔一陣子盪開一圈
  function killCharge(g) {
    const r = E.run, b = r && r.battle;
    if (!b || !b.boss || !(b.hp > 0) || !live()) return;
    const c = b.k72 && b.k72.cur;
    if (!c || !(c.left > 0)) return;
    let pos; try { pos = E.foePos(b); } catch (err) { return; }
    const h = pos.h || 60, [c1, c2] = kc(b.id), tt = now(), pulse = 0.5 + 0.5 * Math.sin(tt * 5);
    const rx = Math.min(80, h * 0.75), cx = pos.x;
    g.save();
    try {
      vignette(g, c1, 0.16 + 0.1 * pulse);
      lit(g, () => {
        // 殺陣：兩圈、六角、十二個符文點，慢慢轉
        ring(g, cx, GY, rx, 1.6, c1, 0.6, 0.22);
        ring(g, cx, GY, rx * 0.82, 1, c2, 0.45 + 0.25 * pulse, 0.22);
        const rot = tt * 0.6;
        for (let k = 0; k < 2; k++) {
          const pts = [];
          for (let i = 0; i <= 3; i++) { const an = rot + k * PI / 3 + i * PI * 2 / 3; pts.push([cx + Math.cos(an) * rx * 0.8, GY + Math.sin(an) * rx * 0.8 * 0.22]); }
          stroke(g, pts, 1, c1, 0.55);
        }
        for (let i = 0; i < 12; i++) { const an = -rot * 1.3 + i * PI / 6; P(g, cx + Math.cos(an) * rx * 0.91 - 1, GY + Math.sin(an) * rx * 0.91 * 0.22 - 1, 2, 2, i % 3 ? c2 : '#ffffff', 0.75); }
        // 往上竄的氣
        for (let i = 0; i < 10; i++) {
          const u = frac(tt * 0.8 + H(i) ), x = cx + (H(i + 7) - 0.5) * rx * 1.4, y = GY - u * h * 1.1;
          stroke(g, [[x, y], [x + Math.sin(tt * 3 + i) * 2, y - 10]], 2, i % 2 ? c1 : c2, 0.6 * (1 - u));
        }
        glow(g, pos.x, pos.y, h * 0.5 + 6 * pulse, c1, 0.14 + 0.1 * pulse);
      });
      // 每 1.4 秒從身上盪開一圈
      const ph = frac(tt / 1.4);
      ring(g, pos.x, pos.y, h * 0.3 + ph * h * 0.9, 2.2 * (1 - ph) + 0.4, c1, 0.7 * (1 - ph), 0.8);
    } finally { g.restore(); }
  }

  // 打出來：能量收進頭目身上 → 裂痕沿地面衝向隊伍 → 光柱落在打中的人身上
  boost('kill74', (g, e, p) => {
    const b = e.from;
    if (!b) return null;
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
    const df0 = E.drawFx;
    const w = function (g) {
      try { const r = E.run, b = r && r.battle; if (b && b.boss) { hookLate(b); killCharge(g); } } catch (err) { oops(err); }
      return df0.apply(this, arguments);
    };
    w._v98 = 1;
    E.drawFx = w;
  }
})();
