// ============================================================
//  v60：戰鬥動作、技能特效與光影統整加強
//  ・補齊 v44rebal／復活技／親傳技等 22 招尚未接上專屬長動畫的主動技能
//    （修復 血煞魔焰掌／潮聲長明／鏡照破綻 原本找不到 VFX 的問題；
//      全遊戲 70 招主動技統一為 1.1～2.8 秒完整四段節奏：蓄勢→出手→命中→餘韻）
//  ・補齊所有主動技的戰鬥動作（POSE39.skill），新增「架招反擊 parry」與「沙漏馭時 hourglass」姿勢
//  ・戰場光影互動：施放招式時於地面（GY=166）投射屬性漫反射光暈，放大招壓暗時補上柔和聚光暗角
//  （載入順序：放在 index.html 最尾端，所有技能與動作系統之後；只改視覺與音效，不動傷害與存檔）
// ============================================================
(function () {
  if (typeof Explore === 'undefined' || typeof VFX === 'undefined' || typeof FX === 'undefined') return;

  const seg = FX.seg, lerp = FX.lerp, RING = FX.ring, STAR = FX.star, GLOW = FX.glow, LINE = FX.line;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const GY = 166;
  const R = (e, i) => { const v = Math.sin((e.seed || 1) * 0.37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const TG = (e) => e.to[0] || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);
  const XS = (e) => (e.party && e.party.length ? e.party : [e.from]).map(m => m.x);
  const PMID = (e) => { const xs = XS(e); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: e.from.y }; };
  const TOP = (t) => t.y - (t.h || 40) / 2;
  const P = (g, x, y, w, h, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ELL = (g, x, y, rx, ry, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); g.fill(); };
  const BEAM = (g, x1, y1, x2, y2, w, c, a = 1) => { LINE(g, x1, y1, x2, y2, w, c, 0.48 * CL(a)); LINE(g, x1, y1, x2, y2, Math.max(1, w / 3), '#ffffff', CL(a)); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };   // 出錯也要 restore，不然畫布會一直偏移
  const ONCE = (e, k, fn) => FX.once(e, k, fn);
  const AT = (e, p, at, k, fn) => { if (p >= at) ONCE(e, k, fn); };
  const quiet = () => typeof Sfx === 'undefined' || !!(Explore.run && Explore.run.fast);
  const SND = (e, k, name) => ONCE(e, '♪' + k, () => { if (!quiet() && Sfx.play) try { Sfx.play(name); } catch (err) { } });
  const SAT = (e, p, at, name, k) => { if (p >= at) SND(e, k || name + '@' + at, name); };
  const BURST = (x, y, n, cols, sp, life, gr, sz) => Explore.burst(x, y, n, cols, sp, life, gr, sz);
  const SHAKE = (v) => { Explore.shake = Math.max(Explore.shake || 0, v); };
  const SPK = (x, y, vx, vy, gr, life, c, s = 1) => { if (!Explore.headless) Explore.sparks.push({ x, y, vx, vy, g: gr, t: 0, life, c, s }); };
  const HEAL = (g, e, p, cols, cross) => FX.heal(g, e, CL(p), cols, cross);
  const DARK = (g, a) => { if (a > 0.003) { g.globalAlpha = CL(a); g.fillStyle = '#040410'; g.fillRect(0, 0, 320, 180); } };

  const PALM = ['...r.r....', '.r.r.r.r..', '.r.r.r.r..', '.r.r.r.r..', '.rrrrrrr..', '.rrrrrrr.r', '.rrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '..rrrrrr..', '...rrrr...'];
  const NOTE = ['..y..', '..yy.', '..y.y', '..y..', 'yyy..', 'yy...'];
  const SPR = (g, rows, pal, x, y, s = 1, a = 1) => {
    const h = rows.length, w = rows[0].length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
    g.globalAlpha = CL(a);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
  };
  const flame = (g, x, y, h, w, cols, t, a = 1) => {
    for (let i = -w; i <= w; i++) {
      const hh = Math.max(1, h * (1 - Math.abs(i) / (w + 1)) * (0.7 + 0.3 * Math.sin(t * 24 + i * 1.7)));
      P(g, x + i, y - hh, 1, hh, cols[0], a);
      if (hh > 3) P(g, x + i, y - hh * 0.6, 1, hh * 0.6, cols[1], a);
      if (hh > 5 && Math.abs(i) <= w / 2) P(g, x + i, y - hh * 0.3, 1, hh * 0.3, cols[2], a);
    }
  };
  const bolt = (g, x0, y0, x1, y1, w, col, sd) => {
    const pts = [[x0, y0]], n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + Math.sin(sd * 37 + i * 7.3) * 6, lerp(y0, y1, u)]); }
    pts.push([x1, y1]);
    for (const [lw, c, al] of [[w, col, 0.5], [Math.max(1, w / 3), '#ffffff', 1]]) {
      g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    }
  };
  const bellShape = (g, cx, by, w, h, body, hi, rim, a) => {
    if (a <= 0) return;
    g.globalAlpha = CL(a); g.fillStyle = body; g.beginPath();
    g.moveTo(cx - w / 2, by); g.quadraticCurveTo(cx - w * 0.36, by - h * 0.22, cx - w * 0.3, by - h * 0.68);
    g.quadraticCurveTo(cx - w * 0.28, by - h * 1.06, cx, by - h * 1.02); g.quadraticCurveTo(cx + w * 0.28, by - h * 1.06, cx + w * 0.3, by - h * 0.68);
    g.quadraticCurveTo(cx + w * 0.36, by - h * 0.22, cx + w / 2, by); g.closePath(); g.fill();
    P(g, cx - w / 2, by - 3, w, 3, rim, a);
    P(g, cx - w * 0.2, by - h * 0.88, Math.max(1, w / 14), h * 0.72, hi, a * 0.65);
  };
  const fu = (g, x, y, rot, a) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a);
    g.fillStyle = '#f0d860'; g.fillRect(-4, -8, 8, 16); g.fillStyle = '#c8a830'; g.fillRect(-4, -8, 8, 1); g.fillRect(-4, 7, 8, 1);
    g.fillStyle = '#c81818'; g.fillRect(-2, -6, 4, 1); g.fillRect(0, -6, 1, 11); g.fillRect(-2, -1, 5, 1); g.fillRect(-2, 3, 4, 1);
    g.restore();
  };

  const WIND60 = {};
  const def = (k, life, imp, wind, fn) => {
    VFX[k] = (g, e, p) => fn(g, e, p, imp) || {};
    if (typeof VFX_LIFE !== 'undefined') VFX_LIFE[k] = life;
    if (Explore.fxImp) Explore.fxImp[k] = imp;
    WIND60[k] = wind;
  };

  // ============================================================
  //  1. 修復 3 招原本沒有 VFX 的親傳絕學
  // ============================================================
  // 血煞魔焰掌：紅黑煞氣聚掌 → 烈焰巨掌轟落碎甲 → 赤炎衝擊波與火星
  def('xuemozhang', 1.9, 0.48, 'wu_fire', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    DARK(g, 0.32 * seg(p, 0.06, 0.32) * (1 - seg(p, 0.68, 0.95)));
    if (p < 0.36) {
      const u = seg(p, 0, 0.32);
      LIT(g, () => {
        GLOW(g, c.x + 8, c.y - 10, 8 + u * 16, '#ff2828', 0.65);
        flame(g, c.x + 8, c.y - 4, 6 + u * 14, 4, ['#a01018', '#ff3820', '#ffd070'], e.t, 0.9);
      });
      for (let i = 0; i < 6; i++) {
        const an = e.t * 8 + i * 1.047, rr = (1 - u) * 20 + 4;
        P(g, c.x + 8 + Math.cos(an) * rr, c.y - 10 + Math.sin(an) * rr * 0.7, 2, 2, i % 2 ? '#ff4030' : '#ffb040', 0.85);
      }
    }
    SAT(e, p, 0.28, 'x_firewave');
    const q = seg(p, 0.28, imp);
    if (q > 0 && q < 1) {
      const x = lerp(c.x + 12, t.x, IN(q)), y = lerp(c.y - 12, t.y, q), sc = Math.round(lerp(1, 4, q));
      LIT(g, () => {
        for (let k = 1; k <= 5; k++) GLOW(g, x - k * 8, y, Math.max(2, 12 - k * 2), k < 3 ? '#ff5020' : '#a01020', 0.55);
        GLOW(g, x, y, 10 * sc, '#ff3020', 0.55);
        SPR(g, PALM, { r: '#ff3828' }, x, y, sc, 0.95);
        SPR(g, PALM, { r: '#ffe090' }, x, y, Math.max(1, sc - 1), 0.55);
      });
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => {
        GLOW(g, t.x, t.y, 30 * a + 4, '#ff3020', 0.8 * a);
        SPR(g, PALM, { r: '#ff2820' }, t.x, t.y, 4, (1 - seg(r, 0.45, 1)) * 0.85);
        flame(g, t.x, GY, 28 * a + 4, 14, ['#901018', '#ff4820', '#ffe080'], e.t, 0.85 * a);
      });
      RING(g, t.x, t.y, 6 + r * 42, 3.5 * a + 0.6, '#ff4828', a);
      RING(g, t.x, GY, 8 + r * 54, 2.5 * a + 0.5, '#ff8830', a, 0.25);
    }
    SAT(e, p, imp, 'x_palm'); SAT(e, p, imp + 0.04, 'armor_break');
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.45);
      BURST(t.x, t.y, 24, ['#ff2820', '#ff8030', '#ffe890', '#ffffff'], 95, 0.6);
      for (let i = 0; i < 10; i++) SPK(t.x + U.rand(-8, 8), t.y + U.rand(-10, 8), U.rand(-80, 80), U.rand(-110, -25), 260, 0.75, i % 2 ? '#8a8a96' : '#ff6030', 2);
    });
    return { flash: r > 0 && r < 0.06 ? 0.3 : 0 };
  });

  // 潮聲長明：月色漁燈升空 → 銀藍海潮與流螢微光撫過全隊 → 碧金回復餘韻
  def('chaoshengming', 1.9, 0.48, 'wu_water', (g, e, p, imp) => {
    const m = PMID(e), xs = XS(e), x0 = Math.max(8, Math.min(...xs) - 28), x1 = Math.min(200, Math.max(...xs) + 32), a = 1 - seg(p, 0.84, 1);
    const lx = m.x, ly = lerp(e.from.y - 24, 62, OUT(seg(p, 0, 0.35)));
    SAT(e, p, 0, 'x_tide');
    // 長明漁燈
    if (a > 0) {
      LIT(g, () => { GLOW(g, lx, ly, 24 * Math.min(1, p * 4), '#70d8ff', 0.45 * a); GLOW(g, lx, ly, 12, '#ffe890', 0.65 * a); });
      P(g, lx - 3, ly - 5, 6, 1, '#c8a050', a); P(g, lx - 3, ly + 4, 6, 1, '#c8a050', a);
      P(g, lx - 2, ly - 4, 4, 8, '#fff4c8', a * 0.9); P(g, lx - 1, ly - 2, 2, 4, '#ffffff', a);
      for (let k = 0; k < 5; k++) {
        const u = seg(p, 0.08 + k * 0.06, 0.55 + k * 0.06);
        if (u > 0 && u < 1) SPR(g, NOTE, { y: k % 2 ? '#a0e8ff' : '#fff0a0' }, lx + (k - 2) * 14 + Math.sin(u * 7 + k) * 4, ly + 10 - u * 16, 1, (1 - u) * a);
      }
    }
    // 銀藍暖潮
    const q = seg(p, 0.16, imp + 0.12);
    if (q > 0 && q < 1) {
      const front = lerp(x0, x1, q), hh = 16 * Math.sin(q * Math.PI);
      const yAt = (x) => GY - hh * (0.55 + 0.45 * Math.sin((x - front) * 0.14 + e.t * 5));
      g.globalAlpha = 0.52 * a; g.fillStyle = '#3898d8'; g.beginPath(); g.moveTo(x0, GY + 1);
      for (let x = x0; x <= front; x += 3) g.lineTo(x, yAt(x));
      g.lineTo(front, GY + 1); g.closePath(); g.fill();
      for (let x = x0; x <= front; x += 4) P(g, x, yAt(x) - 1, 2, 1, '#e8fcff', 0.9 * a);
    }
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => { GLOW(g, mm.x, mm.y - 4, 16 * (1 - r) + 3, '#70e0ff', 0.45 * (1 - r)); RING(g, mm.x, GY, 4 + r * 18, 1.5, '#ffe898', 1 - r, 0.28); }));
      HEAL(g, e, r, ['#70e0ff', '#ffe898', '#ffffff']);
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 鏡照破綻：古銅靈鏡升起折射 → 金菱準星鎖定破綻 → 銀青破防鏡光貫穿
  def('jingzhao', 1.8, 0.5, 'wu_mirror', (g, e, p, imp) => {
    const t = TG(e), c = e.from, mx = c.x + 18, my = c.y - 26, a = 1 - seg(p, 0.84, 1);
    DARK(g, 0.24 * seg(p, 0.1, 0.35) * (1 - seg(p, 0.7, 0.95)));
    if (p < 0.85) {
      const ma = Math.min(1, p * 7) * a;
      ELL(g, mx, my, 8, 10, '#8a6a30', ma); ELL(g, mx, my, 6.5, 8.5, '#d8ecff', ma);
      ELL(g, mx - 1, my - 1, 4, 6, '#ffffff', ma * 0.85);
      LIT(g, () => GLOW(g, mx, my, 12, '#a8e4ff', 0.5 * ma));
    }
    SAT(e, p, 0.02, 'x_mirror');
    // 鎖定準星收束在敵人破綻上
    const lk = seg(p, 0.14, imp);
    if (lk > 0 && p < 0.82) {
      const R0 = lerp(28, 9, OUT(Math.min(1, lk))), ra = p < imp ? lk : (1 - seg(p, imp, 0.82));
      LIT(g, () => {
        g.globalAlpha = 0.9 * ra; g.strokeStyle = '#ffe878'; g.lineWidth = 1.5; g.beginPath();
        g.moveTo(t.x, t.y - R0); g.lineTo(t.x + R0, t.y); g.lineTo(t.x, t.y + R0); g.lineTo(t.x - R0, t.y); g.closePath(); g.stroke();
        LINE(g, t.x - R0 - 4, t.y, t.x - R0 + 3, t.y, 1, '#ffffff', ra);
        LINE(g, t.x + R0 - 3, t.y, t.x + R0 + 4, t.y, 1, '#ffffff', ra);
        LINE(g, t.x, t.y - R0 - 4, t.x, t.y - R0 + 3, 1, '#ffffff', ra);
        LINE(g, t.x, t.y + R0 - 3, t.x, t.y + R0 + 4, 1, '#ffffff', ra);
      });
    }
    SAT(e, p, 0.24, 'x_lockon');
    const r = seg(p, imp, 1);
    if (r > 0) {
      const ba = 1 - seg(r, 0.35, 0.85);
      if (ba > 0) LIT(g, () => {
        BEAM(g, mx + 5, my, t.x, t.y, 9 * ba + 1, '#80d8ff', ba);
        STAR(g, mx + 5, my, 8 * ba, '#ffffff', ba, 4);
        STAR(g, t.x, t.y, 12 + r * 14, '#ffffff', ba, 4);
      });
      RING(g, t.x, t.y, 4 + r * 32, 2 * (1 - r) + 0.5, '#b8ecff', 1 - r);
    }
    SAT(e, p, imp, 'x_beam');
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 20, ['#ffffff', '#a0e8ff', '#ffe880'], 85, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.26 : 0 };
  });

  // ============================================================
  //  2. 主角親傳技與廚藝絕學（1.3～2.5 秒）
  // ============================================================
  // 百味歸一：五味靈光（甜金、辣朱、酸青、鹹藍、醇紫）匯入大鐵鍋 → 綻放全場五味仙光！
  def('baiwei', 2.5, 0.54, 'wu_cook', (g, e, p, imp) => {
    const c = e.from, list = LIST(e), cx = c.x + 28, cy = 88;
    const FIVE = ['#ffe060', '#ff5838', '#78e878', '#60c8ff', '#d088ff'];
    DARK(g, 0.42 * seg(p, 0.06, 0.35) * (1 - seg(p, 0.72, 0.96)));
    SAT(e, p, 0.04, 'x_campfire');
    // 五味靈光旋入鍋心
    if (p < imp + 0.08) {
      const q = seg(p, 0, imp);
      LIT(g, () => {
        for (let i = 0; i < 5; i++) {
          const an = i * (Math.PI * 2 / 5) + e.t * 4.5, rr = lerp(52, 5, IN(q));
          const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.65;
          GLOW(g, x, y, 7, FIVE[i], 0.75);
          P(g, x - 1, y - 1, 3, 3, '#ffffff', 0.9);
          for (let k = 1; k <= 3; k++) {
            const ak = an - k * 0.24, rx = rr + k * 2.5;
            P(g, cx + Math.cos(ak) * rx, cy + Math.sin(ak) * rx * 0.65, 2, 2, FIVE[i], 0.55 - k * 0.14);
          }
        }
        GLOW(g, cx, cy, 10 + q * 18, '#ffe088', 0.65);
      });
      // 金邊大鍋輪廓
      const pa = Math.min(1, p * 6) * (1 - seg(p, imp, imp + 0.08));
      ELL(g, cx, cy + 4, 14, 7, '#3a3438', pa); P(g, cx - 15, cy - 2, 30, 3, '#f0c850', pa);
    }
    SAT(e, p, imp - 0.12, 'x_converge');
    // 爆發：五色仙光長虹橫掃所有敵人
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => {
        FIVE.forEach((col, i) => {
          const y = lerp(cy, 128 + (i - 2) * 11, Math.min(1, r * 2.2));
          BEAM(g, cx, cy, 314, y, (6 - i * 0.3) * a + 0.8, col, a * 0.9);
        });
        STAR(g, cx, cy, 14 + r * 24, '#ffffff', a, 8);
        list.forEach((t, j) => {
          GLOW(g, t.x, t.y, 28 * a + 4, FIVE[j % 5], 0.8 * a);
          RING(g, t.x, t.y, 6 + r * 38, 2.5 * a + 0.5, '#ffe898', a);
        });
      });
    }
    SAT(e, p, imp, 'x_goldboom');
    AT(e, p, imp, 'boom', () => {
      SHAKE(0.5);
      list.forEach(t => BURST(t.x, t.y, 22, [...FIVE, '#ffffff'], 95, 0.65));
    });
    return { flash: r > 0 && r < 0.06 ? 0.38 : 0 };
  });

  // 駝鈴烈火炒：金鈴一響、鐵鍋翻起大漠烈焰旋風橫掃全場
  def('tuolingchao', 1.9, 0.46, 'wu_fire', (g, e, p, imp) => {
    const c = e.from, list = LIST(e), a = 1 - seg(p, 0.86, 1);
    const HOT = ['#c82810', '#ff7820', '#fff098'];
    SAT(e, p, 0, 'x_wokclang');
    if (p < 0.34) {
      const u = seg(p, 0, 0.3);
      LIT(g, () => {
        RING(g, c.x + 12, c.y - 16, 4 + u * 16, 1.5, '#ffe070', 1 - u);
        flame(g, c.x + 12, c.y - 6, 8 + u * 14, 5, HOT, e.t, 0.95);
      });
    }
    SAT(e, p, 0.24, 'x_firewave');
    const q = seg(p, 0.24, 0.78), fx = lerp(c.x + 14, 316, OUT(q));
    if (q > 0 && a > 0) LIT(g, () => {
      for (let x = c.x + 16; x < fx; x += 5) {
        const age = (fx - x) / 90; if (age > 1.3) continue;
        flame(g, x, GY, 16 * Math.max(0.2, 1 - age * 0.65), 3, HOT, e.t + x * 0.12, a * (1 - age * 0.5));
      }
      // 旋風火龍捲前沿
      if (q < 0.95) {
        for (let k = 0; k < 6; k++) {
          const yy = GY - 6 - k * 8, ww = 4 + k * 2.2;
          ELL(g, fx + Math.sin(e.t * 20 + k) * 4, yy, ww, 3, k % 2 ? '#ff8020' : '#ffe070', 0.75 * a);
        }
      }
    });
    list.forEach((t, i) => {
      const st = lerp(0.32, 0.62, i / Math.max(1, list.length)), u = seg(p, st, st + 0.38);
      if (u <= 0) return;
      ONCE(e, 'f' + i, () => { SHAKE(0.24); BURST(t.x, t.y, 16, ['#ff4810', '#ffb030', '#fff4a0', '#ffffff'], 85, 0.55); });
      if (u < 1) LIT(g, () => { flame(g, t.x, GY, ((t.h || 42) + 18) * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (1 - seg(u, 0.6, 1)), 9, HOT, e.t + i); GLOW(g, t.x, t.y, 20 * (1 - u), '#ff7020', 0.65); });
    });
    SAT(e, p, imp, 'x_boomfire');
    return { flash: p >= imp && p < imp + 0.05 ? 0.2 : 0 };
  });

  // 溪谷烤魚：炭火火星＋竹籤金黃烤魚滋滋生香→暖光回復全隊
  def('kaoyu', 1.6, 0.52, 'wu_cook', (g, e, p, imp) => {
    const c = e.from, fx = c.x + 14, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0, 'x_campfire');
    // 炭火與烤魚
    P(g, fx - 7, GY - 2, 14, 2, '#4a2414', a);
    LIT(g, () => flame(g, fx, GY - 2, 4 + 5 * OUT(seg(p, 0, 0.25)), 5, ['#ff5020', '#ffa030', '#ffe880'], e.t, a));
    const fy = GY - 14 + Math.sin(e.t * 8) * 1;
    LINE(g, fx - 10, fy + 2, fx + 10, fy - 2, 1.4, '#c8a060', a);
    ELL(g, fx, fy, 7, 3.2, '#e09038', a); ELL(g, fx - 1, fy - 1, 5, 1.5, '#ffd070', a * 0.8);
    P(g, fx + 6, fy - 2, 3, 4, '#c07028', a);
    if (p > 0.2) FX.steam(g, fx, fy - 5, (e.t * 0.9) % 1, '#fff4c8', 3);
    e.party.forEach((m, i) => {
      const q = seg(p, 0.3 + i * 0.04, imp + i * 0.04);
      if (q > 0 && q < 1) LIT(g, () => GLOW(g, lerp(fx, m.x, q), lerp(fy - 4, m.y - 16, q) - Math.sin(q * Math.PI) * 14, 5, '#ffd070', 0.85));
    });
    SAT(e, p, imp, 'x_heal_warm');
    if (p >= imp) HEAL(g, e, seg(p, imp, 1), ['#ffc860', '#fff4c8', '#90f0a0']);
  });

  // 菜刀快斬：連環切絲銀金刀光五連閃＋收刀十字星芒
  def('caidaozhan', 1.3, 0.32, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    const d = seg(p, 0, 0.22);
    if (d < 1) for (let j = 0; j < 4; j++) LINE(g, c.x + 8, c.y - 10 + j * 5, lerp(c.x + 8, t.x - 10, OUT(d)), c.y - 10 + j * 5, 1, j % 2 ? '#ffe078' : '#ffffff', 0.65);
    SAT(e, p, 0.02, 'x_dash');
    [[-0.8, -5, -4], [0.7, 5, -3], [-0.25, -4, 4], [0.85, 4, 2], [-0.6, 0, 0]].forEach(([an, ox, oy], k) => {
      const st = imp + k * 0.08, q = seg(p, st - 0.04, st + 0.16);
      SAT(e, p, st, 'x_slash', 'c' + k);
      AT(e, p, st, 'b' + k, () => { BURST(t.x + ox, t.y + oy, 6, ['#ffffff', '#ffe078', '#d8e8ff'], 58, 0.35); SHAKE(0.09); });
      if (q <= 0 || q >= 1) return;
      const L = 18, w = lerp(-L, L, Math.min(1, q * 2.5)), cs = Math.cos(an), sn = Math.sin(an);
      LIT(g, () => BEAM(g, t.x + ox - cs * L, t.y + oy - sn * L, t.x + ox + cs * w, t.y + oy + sn * w, 5 * (1 - q) + 1, k === 4 ? '#ffd050' : '#c8e4ff', 1 - q));
    });
    const fin = seg(p, 0.68, 0.96);
    if (fin > 0 && fin < 1) LIT(g, () => STAR(g, t.x, t.y, 7 + fin * 14, '#fff8d0', 1 - fin, 4));
  });

  // 見招拆招：金弧化勁格擋 → 瞬間反手雙弧十字反斬
  def('jianzhao', 1.5, 0.46, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    // 格擋金弧
    const gd = seg(p, 0, 0.36);
    if (gd > 0 && gd < 1) {
      const ga = 1 - seg(gd, 0.6, 1);
      LIT(g, () => {
        g.globalAlpha = ga; g.strokeStyle = '#ffd858'; g.lineWidth = 3; g.beginPath(); g.arc(c.x + 10, c.y - 6, 14, -1.1, 1.1); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.arc(c.x + 10, c.y - 6, 14, -1.1, 1.1); g.stroke();
        if (gd > 0.3 && gd < 0.7) STAR(g, c.x + 22, c.y - 6, 8, '#ffffff', 1 - Math.abs(gd - 0.5) * 5, 4);
      });
    }
    SAT(e, p, 0.14, 'x_anvil');
    // 瞬閃反斬
    const ds = seg(p, 0.3, imp);
    if (ds > 0 && ds < 1) LIT(g, () => BEAM(g, c.x + 14, c.y - 6, lerp(c.x + 14, t.x, OUT(ds)), lerp(c.y - 6, t.y, ds), 4, '#ffe078', 0.85));
    const r = seg(p, imp, 1);
    if (r > 0) {
      const L = 28 * OUT(Math.min(1, r * 2.8)), a = 1 - r;
      LIT(g, () => {
        BEAM(g, t.x - L, t.y - L * 0.75, t.x + L, t.y + L * 0.75, 6 * a + 1, '#ffd050', a);
        BEAM(g, t.x + L, t.y - L * 0.75, t.x - L, t.y + L * 0.75, 6 * a + 1, '#70e0ff', a);
        STAR(g, t.x, t.y, 8 + r * 14, '#ffffff', a, 4);
      });
    }
    SAT(e, p, imp, 'x_slashBig');
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 18, ['#ffffff', '#ffe070', '#80e0ff'], 88, 0.5); });
    return { flash: r > 0 && r < 0.05 ? 0.24 : 0 };
  });

  // 青丘狐火：五尾青紫狐火綻開 → 盤旋撲擊 → 幽藍狐焰炸裂
  def('qingqiuhuo', 1.7, 0.48, 'wu_fire', (g, e, p, imp) => {
    const t = TG(e), c = e.from, COLS = ['#4a28c8', '#7098ff', '#e8f4ff'];
    SAT(e, p, 0, 'spell_foxfire'); SAT(e, p, 0.24, 'x_foxcry');
    for (let k = 0; k < 5; k++) {
      const st = 0.05 + k * 0.04, fl = seg(p, 0.22 + k * 0.03, imp + k * 0.02);
      if (p < 0.22 + k * 0.03) {
        const an = -2.2 + k * 0.55, x = c.x + Math.cos(an) * 18, y = c.y - 10 + Math.sin(an) * 14;
        LIT(g, () => { flame(g, x, y + 3, 9, 3, COLS, e.t + k); GLOW(g, x, y, 6, '#8098ff', 0.65); });
      } else if (fl < 1) {
        const x = lerp(c.x + 4, t.x, OUT(fl)), y = lerp(c.y - 12, t.y, fl) + Math.sin(fl * Math.PI * 2 + k * 1.3) * 12;
        LIT(g, () => { GLOW(g, x, y, 7, '#7898ff', 0.75); flame(g, x, y + 3, 8, 2, COLS, e.t + k); });
      }
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => { GLOW(g, t.x, t.y, 28 * a + 3, '#7088ff', 0.85 * a); flame(g, t.x, t.y + 16, 32 * a + 4, 11, COLS, e.t, a); });
      RING(g, t.x, t.y, 6 + r * 34, 2.2 * a + 0.5, '#a0b8ff', a);
    }
    SAT(e, p, imp, 'x_boomfire');
    AT(e, p, imp, 'hit', () => { SHAKE(0.28); BURST(t.x, t.y, 20, ['#8098ff', '#d0a8ff', '#ffffff'], 85, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.2 : 0 };
  });

  // 破浪豪拳：捲起白浪裹拳 → 濤龍拳勁狂衝轟擊 → 水花四濺
  def('polangquan', 1.7, 0.45, 'wu_fist', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    if (p < 0.3) {
      const u = seg(p, 0, 0.28);
      LIT(g, () => { RING(g, c.x + 8, c.y - 6, 16 * (1 - u) + 3, 2, '#70d0ff', u); GLOW(g, c.x + 8, c.y - 6, 10, '#60c8ff', 0.55 * u); });
    }
    SAT(e, p, 0.16, 'x_tide');
    const q = seg(p, 0.18, imp);
    if (q > 0 && q < 1) {
      const x = lerp(c.x + 12, t.x - 6, IN(q)), y = lerp(c.y - 6, t.y, q);
      LIT(g, () => {
        BEAM(g, c.x + 12, c.y - 6, x, y, 10, '#48a8f0', 0.8);
        GLOW(g, x, y, 14, '#80e0ff', 0.8);
        for (let k = -2; k <= 2; k++) P(g, x - 4 - Math.abs(k) * 3, y + k * 4, 5, 2, k === 0 ? '#ffffff' : '#b8f0ff', 0.9);
      });
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => {
        STAR(g, t.x, t.y, 10 + r * 24, '#e0f8ff', a, 8);
        RING(g, t.x, t.y, 6 + r * 36, 3 * a + 0.5, '#60c8ff', a);
        RING(g, t.x, GY, 8 + r * 44, 2.2 * a + 0.5, '#a8e8ff', a, 0.26);
      });
    }
    SAT(e, p, imp, 'x_splash'); SAT(e, p, imp + 0.02, 'x_slam');
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.4); BURST(t.x, t.y, 22, ['#ffffff', '#80e0ff', '#3898e8'], 90, 0.55);
      for (let i = 0; i < 12; i++) SPK(t.x, t.y, U.rand(-70, 70), U.rand(-110, -30), 260, 0.65, i % 2 ? '#c0f4ff' : '#58b8ff', 2);
    });
    return { flash: r > 0 && r < 0.05 ? 0.26 : 0 };
  });

  // 止水鐘意：敵腳下如鏡止水漣漪 → 古銅大鐘虛影降臨一敲 → 金銀凝時波紋定身
  def('zhishuizhong', 1.9, 0.48, 'wu_bell', (g, e, p, imp) => {
    const t = TG(e), a = 1 - seg(p, 0.84, 1);
    DARK(g, 0.25 * seg(p, 0.08, 0.35) * (1 - seg(p, 0.72, 0.96)));
    // 止水波紋
    for (let k = 0; k < 2; k++) {
      const u = (e.t * 0.9 + k * 0.5) % 1;
      RING(g, t.x, GY, 6 + u * 34, 1.2, '#a8e4ff', (1 - u) * 0.7 * a, 0.26);
    }
    const by = lerp(34, TOP(t) + 16, OUT(seg(p, 0, imp)));
    if (p < 0.86) LIT(g, () => bellShape(g, t.x, by, 34, 38, '#e8c050', '#fff8d0', '#a87820', 0.7 * a));
    SAT(e, p, imp, 'x_bigbell');
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => {
        for (let k = 0; k < 3; k++) {
          const s = seg(r, k * 0.14, 0.65 + k * 0.14);
          if (s > 0 && s < 1) RING(g, t.x, t.y, 8 + s * 46, 2.5 * (1 - s) + 0.5, k % 2 ? '#ffe078' : '#b8e8ff', 1 - s, 0.72);
        }
        GLOW(g, t.x, t.y, 24 * (1 - r), '#ffe890', 0.65 * (1 - r));
      });
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 18, ['#ffe070', '#ffffff', '#b8e8ff'], 75, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.25 : 0 };
  });

  // 九霄破陣曲：空中橫展五道金琴弦 → 撥弦激盪音符＋軍旗戰焰鼓舞全隊
  def('jiuxiaoqu', 2.0, 0.45, 'wu_music', (g, e, p, imp) => {
    const xs = XS(e), a = 1 - seg(p, 0.84, 1);
    SAT(e, p, 0, 'x_war');
    // 天際五根金弦
    const strA = Math.min(1, p * 5) * a;
    if (strA > 0) LIT(g, () => {
      for (let i = 0; i < 5; i++) {
        const sy = 44 + i * 7, vib = p >= 0.15 ? Math.sin(e.t * 38 + i * 1.4) * 3 * (1 - seg(p, 0.55, 1)) : 0;
        g.globalAlpha = 0.7 * strA; g.strokeStyle = i % 2 ? '#ffe070' : '#ffb860'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(14, sy); g.quadraticCurveTo(110, sy + vib, 210, sy); g.stroke();
      }
    });
    for (let k = 0; k < 10; k++) {
      const u = seg(p, 0.08 + k * 0.04, 0.55 + k * 0.04);
      if (u > 0 && u < 1) SPR(g, NOTE, { y: k % 2 ? '#ffe060' : '#ff7048' }, 24 + k * 16 + Math.sin(u * 8) * 4, 48 + (k % 4) * 8 + u * 54, 1, (1 - u) * a);
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => e.party.forEach((m, i) => {
        flame(g, m.x, GY, 22 * (1 - r * 0.5), 6, ['#c82818', '#ff7028', '#ffe880'], e.t + i, 0.65 * (1 - r));
        RING(g, m.x, GY, 4 + r * 18, 1.5, '#ffe070', 1 - r, 0.28);
      }));
    }
    AT(e, p, imp, 'up', () => e.party.forEach(m => BURST(m.x, m.y, 10, ['#ff7030', '#ffe070', '#ffffff'], 55, 0.55)));
    SAT(e, p, imp, 'buff');
  });

  // 五雷定身符：飛符貼額 → 五道金藍天雷連環鎖定成金印
  def('wuleifu', 1.6, 0.46, 'wu_thunder', (g, e, p, imp) => {
    const t = TG(e), c = e.from, top = TOP(t), a = 1 - seg(p, 0.85, 1), q = seg(p, 0.1, imp);
    DARK(g, 0.24 * seg(p, 0.12, 0.35) * (1 - seg(p, 0.7, 0.95)));
    if (p < 0.1) fu(g, c.x + 8, c.y - 18, 0, p * 10);
    else if (q < 1) { const x = lerp(c.x + 8, t.x, q), y = lerp(c.y - 18, top + 10, q) - Math.sin(q * Math.PI) * 12; fu(g, x, y, q * 12, 1); GLOW(g, x, y, 6, '#ffe060', 0.5); }
    else fu(g, t.x, top + 10, 0, a);
    SAT(e, p, 0.1, 'swing_charm');
    let fl = 0;
    for (let k = 0; k < 5; k++) {
      const st = imp + k * 0.06, u = seg(p, st, st + 0.09);
      SAT(e, p, st, k % 2 ? 'x_zap' : 'spell_thunder', 'z' + k);
      AT(e, p, st, 'b' + k, () => { SHAKE(0.16); BURST(t.x + (k - 2) * 5, t.y, 8, ['#ffffff', '#ffe060', '#80c8ff'], 65, 0.4); });
      if (u > 0 && u < 1) { LIT(g, () => bolt(g, t.x + (k - 2) * 10, 8, t.x + (k - 2) * 4, t.y + 8, 5, k % 2 ? '#ffe060' : '#80c8ff', k + Math.floor(e.t * 25))); fl = 0.22; }
    }
    const lk = seg(p, imp, 0.88);
    if (lk > 0) for (let k = 0; k < 2; k++) RING(g, t.x, t.y - 4 + k * 10, lerp(28, 13, OUT(lk)), 1.5, '#ffe060', a, 0.3);
    SAT(e, p, 0.65, 'x_lock');
    return { flash: fl };
  });

  // ============================================================
  //  3. 四招復甦／回魂技（1.6～1.8 秒）
  // ============================================================
  // 提神藥湯（蘇蓮）：翡翠藥香碗升溫 → 金綠生機螺旋喚醒倒下夥伴
  def('tishentang', 1.6, 0.52, 'wu_cook', (g, e, p, imp) => {
    const m = PMID(e), x = m.x, y = m.y - 28, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0, 'x_bubble');
    P(g, x - 6, y, 12, 2, '#90f080', a); P(g, x - 6, y + 2, 12, 3, '#f0e8d8', a); P(g, x - 4, y + 5, 8, 2, '#d0c4b0', a);
    LIT(g, () => GLOW(g, x, y, 12, '#90ff90', 0.55 * a));
    FX.steam(g, x, y - 4, (e.t * 0.9) % 1, '#d8ffe0', 3);
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => {
        P(g, mm.x - 5, GY - 48 * (1 - r * 0.4), 10, 48 * (1 - r * 0.4), '#90ff98', 0.22 * (1 - r));
        RING(g, mm.x, GY, 4 + r * 20, 1.8, '#ffe078', 1 - r, 0.28);
      }));
      HEAL(g, e, r, ['#90ff98', '#ffe888', '#ffffff']);
    }
    SAT(e, p, imp, 'x_heal_herb');
  });

  // 回魂針（白芷）：北斗七枚銀針空中排陣 → 落下點穴 → 碧白回魂光柱升起
  def('huihunzhen', 1.7, 0.48, 'wu_heal', (g, e, p, imp) => {
    const m = PMID(e), a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0.08, 'x_needles');
    const DIP = [[-22, -46], [-12, -50], [-2, -46], [8, -42], [18, -44], [20, -34], [8, -32]];
    DIP.forEach(([dx, dy], i) => {
      const sx = m.x + dx, sy = m.y + dy, drop = seg(p, 0.22 + i * 0.025, imp + i * 0.02);
      if (drop <= 0) {
        LIT(g, () => { GLOW(g, sx, sy, 4, '#b8f4ff', 0.7 * a); P(g, sx, sy - 3, 1, 6, '#ffffff', a); });
      } else if (drop < 1) {
        const y = lerp(sy, m.y - 6, IN(drop));
        LIT(g, () => { LINE(g, sx, y - 10, sx, y, 1.2, '#b8f4ff', 0.75); P(g, sx, y - 2, 1, 4, '#ffffff', 1); });
      }
    });
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => {
        P(g, mm.x - 6, GY - 60, 12, 60, '#90ffd0', 0.28 * (1 - r));
        P(g, mm.x - 1, GY - 64, 2, 64, '#ffffff', 0.75 * (1 - r));
        RING(g, mm.x, GY, 5 + r * 22, 1.8, '#b8ffe0', 1 - r, 0.28);
      }));
      HEAL(g, e, r, ['#90ffd0', '#c8f4ff', '#ffffff']);
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 醍醐灌頂（慧明）：金色佛輪綻光 → 甘露金雨自天傾注 → 蓮光復甦
  def('tihuguanding', 1.8, 0.5, 'wu_heal', (g, e, p, imp) => {
    const m = PMID(e), cx = m.x, cy = 58, a = 1 - seg(p, 0.85, 1), o = OUT(seg(p, 0, 0.35));
    SAT(e, p, 0, 'x_lotus');
    if (o > 0) LIT(g, () => {
      GLOW(g, cx, cy, 26 * o, '#ffe078', 0.5 * a);
      RING(g, cx, cy, 20 * o, 1.8, '#ffe898', 0.85 * a);
      RING(g, cx, cy, 13 * o, 1, '#ffffff', 0.65 * a);
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + e.t * 0.8; LINE(g, cx + Math.cos(an) * 13 * o, cy + Math.sin(an) * 13 * o, cx + Math.cos(an) * 26 * o, cy + Math.sin(an) * 26 * o, 1.2, '#fff4c0', 0.6 * a); }
    });
    if (p > 0.22 && p < 0.86) LIT(g, () => {
      const rw = 16 * Math.sin(seg(p, 0.22, 0.86) * Math.PI);
      P(g, cx - rw / 2, cy + 4, rw, GY - cy - 4, '#ffe890', 0.26 * a);
      P(g, cx - 2, cy + 4, 4, GY - cy - 4, '#ffffff', 0.55 * a);
    });
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => RING(g, mm.x, GY, 5 + r * 24, 2, '#ffe890', 1 - r, 0.28)));
      HEAL(g, e, r, ['#ffe888', '#ffffff', '#b8ffa8']);
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 醒神禪湯（主角）：古樸禪茶壺傾注琥珀靈露 → 金色禪圓波紋喚醒隊友
  def('xingshentang', 1.7, 0.5, 'wu_cook', (g, e, p, imp) => {
    const m = PMID(e), px = m.x - 10, py = 74, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0.06, 'x_pour');
    if (p < 0.65) {
      const pa = Math.min(1, p * 6) * (1 - seg(p, 0.52, 0.65));
      ELL(g, px, py, 7, 5, '#7a4a2a', pa); P(g, px - 2, py - 7, 4, 2, '#9a683a', pa);
      if (p > 0.14) LIT(g, () => {
        for (let y = 0; y < 38; y += 3) P(g, px + 8 + Math.sin(y * 0.3 + e.t * 18) * 1, py + y, 2, 3, y % 6 ? '#ffd868' : '#fff8d0', pa);
      });
    }
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => {
        RING(g, mm.x, GY, 4 + r * 22, 1.8, '#ffe078', 1 - r, 0.28);
        GLOW(g, mm.x, mm.y - 4, 16 * (1 - r), '#ffd070', 0.5 * (1 - r));
      }));
      HEAL(g, e, r, ['#ffd868', '#fff8d8', '#a0ffb8']);
    }
    SAT(e, p, imp, 'x_heal_warm');
  });

  // 安全別名（舊代碼或存檔直接呼叫 crimson / wave / mirror 也不會空白！）
  VFX.crimson = VFX.xuemozhang; VFX.wave = VFX.chaoshengming; VFX.mirror = VFX.jingzhao;
  if (typeof VFX_LIFE !== 'undefined') { VFX_LIFE.crimson = 1.9; VFX_LIFE.wave = 1.9; VFX_LIFE.mirror = 1.8; }
  if (Explore.fxImp) { Explore.fxImp.crimson = 0.48; Explore.fxImp.wave = 0.48; Explore.fxImp.mirror = 0.5; }

  // ============================================================
  //  4. 綁定所有主動技能的專屬 VFX（覆蓋 v44rebal 之後的新名字）
  // ============================================================
  const MAP60 = {
    'player:野炊': 'campfire',
    'player:鐵鍋護身': 'tieguo',
    'player:五雷定身符': 'wuleifu',
    'player:開山破甲錘': 'kaishan',
    'player:血煞魔焰掌': 'xuemozhang',
    'player:劍氣縱橫': 'zongheng',
    'player:駝鈴烈火炒': 'tuolingchao',
    'player:醒神禪湯': 'xingshentang',
    'player:菜刀快斬': 'caidaozhan',
    'player:猛火快炒': 'baochao',
    'player:百味歸一': 'baiwei',
    'player:溪谷烤魚': 'kaoyu',
    'player:見招拆招': 'jianzhao',
    'player:青丘狐火': 'qingqiuhuo',
    'player:潮聲長明': 'chaoshengming',
    'player:鏡照破綻': 'jingzhao',
    'player:破浪豪拳': 'polangquan',
    'player:止水鐘意': 'zhishuizhong',
    'player:九霄破陣曲': 'jiuxiaoqu',
    'lian:提神藥湯': 'tishentang',
    'baizhi:回魂針': 'huihunzhen',
    'huiming:醍醐灌頂': 'tihuguanding',
  };
  const applyVfx = (id, s) => { if (!s || !s.name) return; const k = MAP60[id + ':' + s.name]; if (k && VFX[k]) s.vfx = k; };
  try {
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) applyVfx('player', PLAYER_SKILLS[k]);
    if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) {
      const d = CHAR_SKILLS[id]; if (d && Array.isArray(d.skills)) d.skills.forEach(s => applyVfx(id, s));
    }
  } catch (e) { }

  // 掛上前搖音效對照表
  const bindWind = () => { if (typeof SFX_VFX !== 'undefined') Object.assign(SFX_VFX, WIND60); };
  bindWind();
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', bindWind);

  // ============================================================
  //  5. 補齊所有技能的戰鬥動作（Pose39）＋新增 parry／hourglass 姿勢
  // ============================================================
  if (typeof POSE39 !== 'undefined' && POSE39.skill) {
    Object.assign(POSE39.skill, {
      xuemozhang: 'redPalm', crimson: 'redPalm',
      chaoshengming: 'waveArms', wave: 'waveArms',
      jingzhao: 'mirror', mirror: 'mirror',
      baiwei: 'wok', tuolingchao: 'wok', baochao: 'wok',
      kaoyu: 'bowl', tishentang: 'bowl', xingshentang: 'cup',
      huihunzhen: 'needleHeal', tihuguanding: 'prayer',
      caidaozhan: 'chop', jianzhao: 'parry',
      qingqiuhuo: 'fanCast', polangquan: 'bigPunch',
      zhishuizhong: 'bellRing', baoping: 'bellRing',
      jiuxiaoqu: 'qin', wuleifu: 'talismanUp', dingshen: 'talismanUp',
      kaishan: 'bigHammer', tieguo: 'brace', zongheng: 'swordfinger',
      liusha: 'hourglass', zuori: 'hourglass',
    });
  }
  if (typeof POSE39_MOTIONS !== 'undefined' && typeof P39 !== 'undefined' && typeof P39I !== 'undefined') {
    // 架招反擊（見招拆招）：前搖橫刃架招閃金光 → 出手瞬間斜斬破風
    POSE39_MOTIONS.parry = function (d, k, ph) {
      d.armTo('L', 3, 11);
      if (ph === 'wind') {
        const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 9, P39.ease(k)));
        P39I.blade(d, h, -78, 6, false, '#e8f0ff');
        if (k > 0.35) d.glow(() => { d.px('#ffe068', h.x + 1, h.y - 2, 2, 5); d.px('#ffffff', h.x + 2, h.y, 1, 1); }, 0.85 * k);
        return;
      }
      const q = P39.out(P39.seg(k, 0, 0.35)), h = d.armTo('R', P39.lerp(10, 12, q), P39.lerp(9, 11, q));
      const ang = P39.lerp(-78, 36, q);
      P39I.blade(d, h, ang, 7, false, '#fff0c0');
      d.trail(9, -78, ang, '#ffe070', 0.8 * (1 - k * 0.6));
    };
    // 沙漏馭時（拾光）：雙手托起懸浮金色沙漏，金砂隨節拍流轉
    POSE39_MOTIONS.hourglass = function (d, k, ph) {
      const q = ph === 'wind' ? P39.ease(k) : 1;
      d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 9, q));
      d.armTo('L', P39.lerp(2, 5, q), P39.lerp(12, 10, q));
      const hx = 10, hy = 6 - (ph === 'act' ? Math.round(Math.sin(k * Math.PI * 2) * 0.6) : 0);
      d.px('#c89a40', hx - 1, hy - 2, 3, 1); d.px('#c89a40', hx - 1, hy + 2, 3, 1);
      d.px('#d8f0ff', hx - 1, hy - 1, 3, 1); d.px('#ffe070', hx, hy, 1, 1); d.px('#ffe070', hx - 1, hy + 1, 3, 1);
      d.glow(() => { d.px('#ffe890', hx - 2, hy - 1 + Math.round(k * 3) % 3); d.px('#ffffff', hx + 2, hy + 1 - Math.round(k * 3) % 3); }, 0.8);
    };
  }

  // ============================================================
  //  6. 戰場技能光影互動：地面屬性反光與大招柔和聚光暗角
  // ============================================================
  const VFX_GROUND_COL = {
    campfire: '#ff9030', herbsoup: '#70e878', yinzhen: '#70ffc0', jiangcha: '#ff9840', chaosheng: '#50b8ff',
    tangshui: '#ffd050', ganlu: '#ffe888', huisu: '#ffd060', zuori: '#e8c068', jinzhong: '#ffd050', tiejian: '#d09850',
    pozhen: '#ff6830', jianqi: '#ff6080', qinglan: '#50d0ff', liuyun: '#70e0ff', kuaidao: '#ffe068', suona: '#c0d0ff',
    xuanwu: '#ffe078', wanjian: '#78d8ff', wuming: '#b8ecff', fangtian: '#ff4828', bengshan: '#e0a050', guojian: '#d8a868',
    zuoyou: '#ffd060', xueyin: '#ff2828', pojia: '#ffe090', kaitian: '#ff7020', zhengqi: '#ffb040', fumo: '#ff4038',
    dingshen: '#ffe060', tengman: '#58d850', foxflame: '#4898ff', liaoyuan: '#4898ff', wulei: '#90c8ff', tiangang: '#a8d8ff',
    zhangxin: '#98d0ff', jingtang: '#ffd060', chenzhong: '#ffd060', qixing: '#a8a0ff', xinghe: '#b8b0ff', zhaoying: '#98e0ff',
    chuanyun: '#a0e888', lianzhu: '#b8f098', yuanmen: '#ff7840', feidao: '#ffe078', yucha: '#60c8ff', fanjiang: '#48a8f0',
    pomo: '#e02838', liusha: '#e8b858', tieguo: '#ffc860', kaishan: '#ff8830', zongheng: '#90e0ff', baochao: '#ff7020',
    xuemozhang: '#ff3020', chaoshengming: '#60d0ff', jingzhao: '#98e4ff', baiwei: '#ffe078', tuolingchao: '#ff6820',
    kaoyu: '#ffb040', caidaozhan: '#ffe088', jianzhao: '#ffd860', qingqiuhuo: '#7898ff', polangquan: '#58c0ff',
    zhishuizhong: '#ffe078', jiuxiaoqu: '#ff9840', wuleifu: '#ffe060', tishentang: '#80ff90', huihunzhen: '#90ffd0',
    tihuguanding: '#ffe888', xingshentang: '#ffd868', baoping: '#ffe078',
  };

  if (Explore.drawFx && !Explore.drawFx._v60) {
    const df0 = Explore.drawFx;
    Explore.drawFx = function (g, T) {
      // 在招式特效前先畫一層極柔和的「地面屬性反光」，讓技能光影真正照在地面上！
      if (g && Explore.sfx && Explore.sfx.length && !Explore.headless) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const e of Explore.sfx) {
          if (e.t < e.d) continue;
          const col = VFX_GROUND_COL[e.k]; if (!col) continue;
          const p = Math.min(1, (e.t - e.d) / Math.max(0.05, e.life));
          const env = Math.sin(p * Math.PI);
          if (env <= 0.02) continue;
          const targets = e.to && e.to.length ? e.to : (e.party && e.party.length ? [PMID(e)] : [e.from]);
          for (const t of targets) {
            if (!t) continue;
            g.globalAlpha = 0.16 * env; g.fillStyle = col;
            g.beginPath(); g.ellipse(t.x, GY, 24 + env * 12, 5.5, 0, 0, Math.PI * 2); g.fill();
            g.globalAlpha = 0.24 * env; g.fillStyle = '#ffffff';
            g.beginPath(); g.ellipse(t.x, GY, 10 + env * 5, 2.2, 0, 0, Math.PI * 2); g.fill();
          }
        }
        g.restore();
      }
      return df0.apply(this, arguments);
    };
    Explore.drawFx._v60 = true;
  }
})();
