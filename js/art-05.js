// 畫面第 5 包：原本的 9 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v44move、v45amb、v45view、v47skill、v49mskill、v50dishicon、v51icons、v55idle、v55acts

;
// ===== [v44move.js] 出手殘影和兵器劃光的畫面效果 =====
// ============================================================
//  v44 戰鬥的身法與兵器光影
//  整體的想法：每一下出手分成「動身 → 兵器劃過 → 打中」三段，各有一種畫面
//  ・動身：衝上去出手時身後拖兩個漸淡的影子；被打的一方閃開時往旁邊一閃，留三個殘影（explore.js 畫人的地方）
//  ・兵器劃過：依手上的兵器在對手身上留一道光
//      劍　　細長的月牙，白裡帶青
//      刀、菜刀、彎刀　寬的月牙，白裡帶金
//      戟、叉　橫掃的長弧
//      針、鏢、箭　一道直線，尾端一點火花
//      錘、棍、拳、掌　一圈震開的環，幾道放射線
//    符、珠、琴這類術法兵器不畫（招式特效自己有）
//  ・打中：會心是兩道交叉的光，加幾點濺開的火花
//  只動畫面，戰鬥的結果不變；無頭模擬不載入這個檔
//  （載入順序：… → v39pose → … → v44b → v44move）
// ============================================================
(function () {
  if (typeof Explore === 'undefined' || typeof window === 'undefined') return;
  const now = () => performance.now() / 1000;
  const KIND = {
    sword: 'thin', swordDance: 'thin', swordfinger: 'thin', swordpoint: 'thin',
    blade: 'wide', cleaver: 'wide', scimitar: 'wide', chop: 'wide', scimitarSpin: 'wide',
    halberd: 'sweep', fork: 'sweep', halberdSweep: 'sweep', spear: 'sweep', whip: 'wide', whisk: 'wide', crossbow: 'line', abacus: 'line', cane: 'ring',
    needle: 'line', dart: 'line', bow: 'line',
    hammer: 'ring', staff: 'ring', fist: 'ring', palm: 'ring', ruler: 'ring', ladle: 'ring', bigPunch: 'ring',
  };
  const COL = { thin: ['#ffffff', '#a8e8ff'], wide: ['#ffffff', '#ffd878'], sweep: ['#ffffff', '#d8e0f0'], line: ['#ffffff', '#fff0a0'], ring: ['#fff4d0', '#ffb860'] };
  const EL_COL = { jin: '#ffe468', mu: '#7cf0a8', shui: '#70d8ff', huo: '#ff8838', tu: '#e8b868', xian: '#e4ccff', mo: '#ff5878' };
  const Move44 = {
    fx: [],
    kindOf(id) {
      let m = null;
      try { m = typeof Pose39 !== 'undefined' && Pose39.atkMotion ? Pose39.atkMotion(id) : null; } catch (e) { Dbg.err(e); }
      return m ? (KIND[m] || null) : 'ring';
    },
    colOf(id, kind) {
      const base = COL[kind] || COL.ring;
      try {
        if (typeof EL56 !== 'undefined' && EL56.WEAPON && typeof G !== 'undefined' && G && G.companions && G.companions[id]) {
          const w = G.companions[id].weapon, el = w && EL56.WEAPON[w];
          if (el && EL_COL[el]) return [base[0], EL_COL[el]];
        }
        if (typeof Char43 !== 'undefined' && Char43.CHAR_SPEC && Char43.CHAR_SPEC[id] && Char43.CHAR_SPEC[id].fx) {
          return [base[0], Char43.CHAR_SPEC[id].fx];
        }
      } catch (e) { Dbg.err(e); }
      return base;
    },
    slash(id, tg, crit) {
      const r = Explore.run; if (!r || !r.party || !r.party.includes(id) || !tg) return;
      const kind = Move44.kindOf(id); if (!kind) return;
      let p = null; try { p = Explore.foePos(tg); } catch (e) { Dbg.err(e); }
      if (!p) return;
      const seed = Math.random();
      Move44.fx.push({ kind, cols: Move44.colOf(id, kind), x: p.x, y: p.y, h: p.h || 48, t0: now(), d: crit ? 0.46 : 0.34, crit: !!crit, seed, flip: seed < 0.5 });
      if (Move44.fx.length > 12) Move44.fx.shift();
    },
    // 一道月牙：從 a0 掃到 a1，頭粗尾細，畫到 k 為止的部分，之後整道淡掉
    arc(g, x, y, rx, ry, a0, a1, th, k, fade, cols) {
      const N = Math.max(10, Math.round(Math.abs(a1 - a0) * rx / 1.6)), head = Math.min(1, k / 0.4);
      for (let i = 0; i <= N; i++) {
        const u = i / N; if (u > head) break;
        const a = a0 + (a1 - a0) * u, w = Math.max(1, Math.round(Math.sin(u * Math.PI) * th));
        const px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
        g.globalAlpha = fade * 0.55; g.fillStyle = cols[1]; g.fillRect(Math.round(px - w / 2) - 1, Math.round(py - w / 2) - 1, w + 2, w + 2);
        g.globalAlpha = fade; g.fillStyle = cols[0]; g.fillRect(Math.round(px - w / 2), Math.round(py - w / 2), w, w);
      }
    },
    one(g, e, k) {
      const fade = k < 0.4 ? 1 : Math.max(0, 1 - (k - 0.4) / 0.6), cols = e.cols || COL[e.kind], R = Math.min(44, e.h * 0.5), s = e.flip ? -1 : 1;
      const D2R = Math.PI / 180;
      if (k < 0.34) {   // 命中瞬間的俐落十字閃星與微光
        const fa = (1 - k / 0.34) * (e.crit ? 0.95 : 0.72), sr = Math.round((e.crit ? 8 : 5) * (0.4 + k * 2));
        g.globalAlpha = fa * 0.6; g.fillStyle = cols[1];
        g.fillRect(Math.round(e.x) - sr, Math.round(e.y) - 1, sr * 2 + 1, 3);
        g.fillRect(Math.round(e.x) - 1, Math.round(e.y) - sr, 3, sr * 2 + 1);
        g.globalAlpha = fa; g.fillStyle = '#ffffff';
        g.fillRect(Math.round(e.x) - Math.max(2, sr - 2), Math.round(e.y), Math.max(5, sr * 2 - 3), 1);
        g.fillRect(Math.round(e.x), Math.round(e.y) - Math.max(2, sr - 2), 1, Math.max(5, sr * 2 - 3));
      }
      if (e.kind === 'thin') {
        Move44.arc(g, e.x + 4, e.y, R * 1.05, R * 0.8, (-150 * s) * D2R, (-20 * s) * D2R, 2, k, fade, cols);
        if (e.crit) Move44.arc(g, e.x - 4, e.y, R * 1.05, R * 0.8, (160 * s) * D2R, (30 * s) * D2R, 2, Math.max(0, k - 0.15), fade, cols);
      } else if (e.kind === 'wide') {
        Move44.arc(g, e.x + 3, e.y + 2, R, R * 0.85, (-140 * s) * D2R, (-10 * s) * D2R, 4, k, fade, cols);
        if (e.crit) Move44.arc(g, e.x - 3, e.y - 2, R, R * 0.85, (150 * s) * D2R, (20 * s) * D2R, 4, Math.max(0, k - 0.15), fade, cols);
      } else if (e.kind === 'sweep') {
        Move44.arc(g, e.x + 6, e.y + R * 0.2, R * 1.3, R * 0.35, 200 * D2R, 340 * D2R, 3, k, fade, cols);
        if (e.crit) Move44.arc(g, e.x + 6, e.y - R * 0.25, R * 1.3, R * 0.35, 340 * D2R, 200 * D2R, 3, Math.max(0, k - 0.15), fade, cols);
      } else if (e.kind === 'line') {
        const n = e.crit ? 3 : 1, head = Math.min(1, k / 0.3);
        for (let j = 0; j < n; j++) {
          const yy = Math.round(e.y + (j - (n - 1) / 2) * 7 + (e.seed - 0.5) * 8), x1 = e.x - R * 1.2, x2 = x1 + R * 2.2 * head;
          g.globalAlpha = fade * 0.5; g.fillStyle = cols[1]; g.fillRect(Math.round(x1), yy - 1, Math.round(x2 - x1), 3);
          g.globalAlpha = fade; g.fillStyle = cols[0]; g.fillRect(Math.round(x1 + (x2 - x1) * 0.3), yy, Math.round((x2 - x1) * 0.7), 1);
          g.fillRect(Math.round(x2) - 1, yy - 1, 3, 3);
        }
      } else {   // ring：震開的一圈
        const rr = R * (0.25 + 0.75 * Math.min(1, k / 0.5)), N = 18;
        for (let i = 0; i < N; i++) {
          const a = i / N * Math.PI * 2 + e.seed * 6;
          g.globalAlpha = fade * 0.9; g.fillStyle = i % 2 ? cols[0] : cols[1];
          g.fillRect(Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * 0.75), 2, 2);
        }
        const L = e.crit ? 8 : 5;
        for (let i = 0; i < L; i++) {
          const a = i / L * Math.PI * 2 + e.seed * 3, r0 = rr * 0.35, r1 = rr * (0.6 + 0.3 * Math.min(1, k / 0.4));
          g.globalAlpha = fade; g.fillStyle = cols[0];
          for (let q = r0; q < r1; q += 2) g.fillRect(Math.round(e.x + Math.cos(a) * q), Math.round(e.y + Math.sin(a) * q * 0.75), 1, 1);
        }
      }
      if (e.crit) {   // 會心：濺開的火花
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + e.seed * 6, q = R * (0.3 + k * 1.1);
          g.globalAlpha = fade; g.fillStyle = i % 2 ? '#ffffff' : '#ffe890';
          g.fillRect(Math.round(e.x + Math.cos(a) * q), Math.round(e.y + Math.sin(a) * q * 0.8 + k * k * 8), 2, 2);
        }
      }
    },
    draw(g) {
      if (!Move44.fx.length) return;
      const t = now();
      g.save(); g.globalCompositeOperation = 'lighter';
      Move44.fx = Move44.fx.filter(e => t - e.t0 < e.d);
      for (const e of Move44.fx) { try { Move44.one(g, e, (t - e.t0) / e.d); } catch (err) { Dbg.err(err); } }
      g.restore(); g.globalAlpha = 1;
    },
  };
  window.Move44 = Move44;

  const live = () => !Explore.headless && Explore.run && Explore.anim;
  // 閃避：我方
  if (Explore.dodged) {
    const dg0 = Layers.below('Explore.dodged', 'v44move', Explore);
    Layers.add('Explore.dodged', 'v44move', function (id) {
      const out = dg0.apply(this, arguments);
      try { if (out && live()) Explore.anim.dodge = { id, t: 0.34, d: 0.34 }; } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  // 閃避：敵人
  if (Explore.emit) {
    const em0 = Explore.emit;
    Explore.emit = function (ev, data) {
      try { if (ev === 'dodge' && data && data.foe && live()) Explore.anim.foeDodge = 0.34; } catch (e) { Dbg.err(e); }
      return em0.apply(this, arguments);
    };
  }
  // 兵器的光
  if (Explore.hitEnemy) {
    const he0 = Layers.below('Explore.hitEnemy', 'v44move', Explore);
    Layers.add('Explore.hitEnemy', 'v44move', function (raw, crit, id, o) {
      const out = he0.apply(this, arguments);
      try { if (out >= 0 && live() && !(o && o.mag)) Move44.slash(id, Explore.run.battle, crit); } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  if (Explore.hitAdd) {
    const ha0 = Layers.below('Explore.hitAdd', 'v44move', Explore);
    Layers.add('Explore.hitAdd', 'v44move', function (a, raw, crit, id, o) {
      const out = ha0.apply(this, arguments);
      try { if (out >= 0 && live() && !(o && o.mag)) Move44.slash(id, a, crit); } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  Boot.onLoad(() => setTimeout(() => {
    if (!Explore.drawFx) return;
    const f0 = Layers.below('Explore.drawFx', 'v44move', Explore);
    Layers.add('Explore.drawFx', 'v44move', function (g) { const out = f0.apply(this, arguments); try { Move44.draw(g); } catch (e) { Dbg.err(e); } return out; }, Explore);
  }, 45));
})();

;
// ===== [v45amb.js] 祕境背景粒子與門前比武場 =====
// ============================================================
//  v45amb：背景的動態效果
//   ・祕境：原本每一層只有固定的幾種粒子（霧、螢火、火星……）。這裡照「地方、季節、天氣、時辰」
//     再加一層：春天飄花瓣、夏夜多螢火、秋天落葉、冬天飄雪；下雨下雪跟著當天的天氣；
//     夜深了地面起霧；各個祕境有自己的東西（地宮冒蒸氣、摘星台有流星、歸墟冒氣泡、
//     天闕有雲飄過、雷閣閃電、迴廊落沙……）。
//   ・客棧門前、後院、田地（js/v45view.js）也用同一套粒子。
//   ・踢館比武的場地換成客棧門前（跟著客棧等級、季節、天氣）。
//   只畫畫面，不影響戰鬥和收穫。
// ============================================================
const Amb45 = (function () {
  const rnd = Math.random, R = Math.round;
  const LEAF = [null, ['#5a9a44', '#78b454'], ['#c8642a', '#e09a30', '#b8442a', '#e8c040'], null];
  const PETAL = ['#f8c8d8', '#f4a8c0', '#fff0f4'];
  // —— 產生一顆粒子（add 由呼叫的人給） ——
  const S = {
    leaf(add, cols, o) { o = o || {}; add({ k: 'leaf', x: o.x != null ? o.x : rnd() * 380 - 10, y: o.y != null ? o.y : -4, vx: -(7 + rnd() * 13), vy: 9 + rnd() * 10, life: 18, c: cols[Math.floor(rnd() * cols.length)], ph: rnd() * 6 }); },
    snow(add, o) { o = o || {}; add({ k: 'snow', x: rnd() * 350 - 10, y: -3, vx: -4 + rnd() * 6, vy: (o.slow ? 6 : 9) + rnd() * 9, life: 22, ph: rnd() * 6, big: rnd() < 0.25 }); },
    rain(add) { add({ k: 'rain', x: rnd() * 370, y: -6, vx: -40, vy: 250 + rnd() * 60, life: 1 }); },
    mist(add, c, a, y0, y1) { const w = 60 + rnd() * 70; add({ k: 'fog', x: -w - 12, y: y0 + rnd() * (y1 - y0), vx: 5 + rnd() * 6, life: 75, w, c, a }); },
    fly(add, c, o) { o = o || {}; add({ k: 'fly', x: rnd() * 320, y: (o.y0 || 80) + rnd() * (o.h || 90), vx: (rnd() - 0.5) * (o.v || 8), vy: (rnd() - 0.5) * (o.v || 6), life: o.life || 5, c }); },
    bubble(add) { add({ k: 'bubble', x: rnd() * 320, y: 176, vx: 0, vy: -(10 + rnd() * 12), life: 12, ph: rnd() * 6, big: rnd() < 0.3 }); },
    steam(add, x, y) { add({ k: 'steam', x, y, vx: 2 + rnd() * 3, vy: -(8 + rnd() * 6), life: 3.2 }); },
    sand(add) { add({ k: 'sand', x: rnd() * 320, y: -3, vx: 0, vy: 70 + rnd() * 50, life: 3, c: rnd() < 0.3 ? '#fff0b0' : '#e8c870' }); },
    shoot(add) { add({ k: 'shoot', x: 60 + rnd() * 260, y: 4 + rnd() * 30, vx: -(120 + rnd() * 60), vy: 50 + rnd() * 30, life: 0.9 }); },
    bird(add, c) { const d = rnd() < 0.5 ? 1 : -1; add({ k: 'bird', x: d > 0 ? -8 : 328, y: 8 + rnd() * 40, vx: d * (22 + rnd() * 14), vy: (rnd() - 0.5) * 3, life: 18, c: c || '#3a3a44', ph: rnd() * 6 }); },
    bfly(add, y0, h) { add({ k: 'bfly', x: rnd() * 320, y: y0 + rnd() * h, vx: (rnd() - 0.5) * 14, vy: (rnd() - 0.5) * 6, life: 9, c: ['#f8e070', '#ffffff', '#f4a8c0', '#a8d0f4'][Math.floor(rnd() * 4)], ph: rnd() * 6 }); },
    wind(add, y0, h) { add({ k: 'wind', x: 330, y: y0 + rnd() * h, vx: -(150 + rnd() * 80), vy: 0, life: 2.6, w: 8 + R(rnd() * 12) }); },
    ash(add) { add({ k: 'ember', x: rnd() * 340, y: -2, vx: -4 + rnd() * 3, vy: 8 + rnd() * 8, life: 12, c: rnd() < 0.5 ? '#8a8480' : '#5a5450' }); },
    glint(add, c) { add({ k: 'spark', x: rnd() * 320, y: 20 + rnd() * 140, vx: (rnd() - 0.5) * 4, vy: -1 - rnd() * 2, life: 1.6, c }); },
    flash(add) { add({ k: 'flash', x: 40 + rnd() * 240, y: 0, life: 0.45, zig: [0, 1, 2, 3, 4, 5].map(() => R((rnd() - 0.5) * 16)) }); },
    eyes(add) {   // 陰森幽林：暗處樹影／灌木裡悄悄亮起一對妖瞳，凝視後眨眼消失
      const spots = [[14, 126], [68, 128], [138, 134], [198, 132], [258, 130], [302, 124], [108, 114], [212, 110]];
      const pt = spots[Math.floor(rnd() * spots.length)];
      const cols = ['#e8483c', '#e8d048', '#88e858'];
      add({ k: 'eyes', x: pt[0] + R((rnd() - 0.5) * 8), y: pt[1] + R((rnd() - 0.5) * 4), life: 3.4 + rnd() * 2.2, c: cols[Math.floor(rnd() * cols.length)] });
    },
  };
  // —— 畫一顆粒子（祕境原本沒有的種類；客棧的幾個場景全部走這裡） ——
  const drawPart = (g, p, life) => {
    const x = R(p.x), y = R(p.y);
    switch (p.k) {
      case 'fog': g.globalAlpha = p.a * Math.min(1, p.t / 4) * (1 - Math.max(0, life - 0.8) * 5); Env201.fog(g, x, y, p.w, p.c); break;
      case 'fly': g.globalAlpha = 0.5 + 0.5 * Math.sin(p.t * 5 + p.x); g.fillStyle = p.c; g.fillRect(x, y, 1, 1); break;
      case 'ember': g.globalAlpha = 1 - life; g.fillStyle = p.c; g.fillRect(x, y, 1, 1); break;
      case 'spark': g.globalAlpha = Math.sin(life * Math.PI); g.fillStyle = p.c; g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); break;
      case 'leaf': {   // 一邊飄一邊翻面
        const sx = x + R(Math.sin(p.t * 2.4 + p.ph) * 5), f = Math.floor(p.t * 5 + p.ph) % 3;
        g.globalAlpha = 0.92 * Math.min(1, (1 - life) * 6); g.fillStyle = p.c;
        if (f === 0) g.fillRect(sx, y, 2, 1); else if (f === 1) g.fillRect(sx, y, 1, 2); else { g.fillRect(sx, y, 1, 1); g.fillRect(sx + 1, y + 1, 1, 1); }
        break;
      }
      case 'snow': g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; g.fillRect(x + R(Math.sin(p.t * 1.5 + p.ph) * 3), y, p.big ? 2 : 1, 1); break;
      case 'rain': g.globalAlpha = 0.5; g.fillStyle = '#c0d4ea'; g.fillRect(x, y, 1, 3); break;
      case 'bubble': {
        const sx = x + R(Math.sin(p.t * 2 + p.ph) * 2);
        g.globalAlpha = 0.55 * Math.min(1, (1 - life) * 5); g.fillStyle = '#c8ecff';
        if (p.big) { g.fillRect(sx, y, 3, 1); g.fillRect(sx, y + 2, 3, 1); g.fillRect(sx - 1, y + 1, 1, 1); g.fillRect(sx + 3, y + 1, 1, 1); } else g.fillRect(sx, y, 1, 1);
        break;
      }
      case 'steam': { const w = 2 + R(life * 5); g.globalAlpha = 0.34 * (1 - life); g.fillStyle = '#f0f0f0'; g.fillRect(x, y, w, w); g.fillRect(x + 1, y - 1, Math.max(1, w - 2), 1); break; }
      case 'sand': g.globalAlpha = 0.8 * (1 - life * 0.5); g.fillStyle = p.c; g.fillRect(x, y, 1, 2); break;
      case 'shoot': {
        const a = Math.sin(Math.min(1, life * 1.2) * Math.PI);
        for (let i = 0; i < 7; i++) { g.globalAlpha = a * (1 - i / 7); g.fillStyle = i ? '#c8dcff' : '#ffffff'; g.fillRect(x + i * 2, y - i, i ? 2 : 2, 1); }
        break;
      }
      case 'bird': {
        const up = Math.floor(p.t * 5 + p.ph) % 2;
        g.globalAlpha = 0.85; g.fillStyle = p.c;
        g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y - (up ? 1 : 0), 1, 1); g.fillRect(x + 1, y - (up ? 1 : 0), 1, 1); g.fillRect(x - 2, y - (up ? 2 : 0) + (up ? 0 : 1), 1, 1); g.fillRect(x + 2, y - (up ? 2 : 0) + (up ? 0 : 1), 1, 1);
        break;
      }
      case 'bfly': {
        const sx = x + R(Math.sin(p.t * 3 + p.ph) * 4), sy = y + R(Math.cos(p.t * 4.3 + p.ph) * 3), open = Math.floor(p.t * 9 + p.ph) % 2;
        g.globalAlpha = Math.min(1, (1 - life) * 5, p.t * 3); g.fillStyle = p.c;
        if (open) { g.fillRect(sx - 1, sy, 1, 1); g.fillRect(sx + 1, sy, 1, 1); g.fillRect(sx - 1, sy - 1, 1, 1); g.fillRect(sx + 1, sy - 1, 1, 1); } else g.fillRect(sx, sy - 1, 1, 2);
        g.fillStyle = '#3a2a20'; g.fillRect(sx, sy, 1, 1);
        break;
      }
      case 'wind': g.globalAlpha = 0.22 * Math.sin(life * Math.PI); g.fillStyle = '#ffffff'; g.fillRect(x, y, p.w, 1); break;
      case 'flash': {   // 閃兩下，天邊一道電光
        const on = life < 0.18 || (life > 0.36 && life < 0.6);
        if (on) { g.globalAlpha = 0.16; g.fillStyle = '#e8f0ff'; g.fillRect(0, 0, 320, 180); let bx = x; Env201.bolt(g, [[x, 0]].concat(p.zig.map((d, i) => [bx += d, i * 9 + 9])), '#c8dcff', 0.9, 4); }
        break;
      }
      case 'eyes': {   // 樹影深處的窺視妖瞳：淡入 → 凝視 → 眨一下 → 淡出
        if (life > 0.56 && life < 0.62) break;   // 眨眼閉上
        const a = life < 0.18 ? life / 0.18 : life > 0.8 ? (1 - life) / 0.2 : 1;
        g.globalAlpha = 0.22 * a; g.fillStyle = p.c; g.fillRect(x - 1, y - 1, 8, 3);
        g.globalAlpha = 0.92 * a; g.fillStyle = p.c; g.fillRect(x, y, 2, 1); g.fillRect(x + 4, y, 2, 1);
        g.fillStyle = '#fff4d8'; g.fillRect(x + 1, y, 1, 1); g.fillRect(x + 4, y, 1, 1);
        break;
      }
    }
  };

  // ---------- 祕境 ----------
  //  out：露天，跟著鎮上的季節和天氣；sky：看得到天；其餘是各自的特色
  const AREA = {
    market: { out: 1, sky: 1 }, river: { out: 1, sky: 1, water: 1 }, quarry: { cave: 1 }, tomb: { out: 1, sky: 1, grim: 1 },
    fox: { out: 1, forest: 1 }, mech: { steam: 1 }, sword: { out: 1, sky: 1, windy: 1 }, star: { sky: 1, shoot: 1, windy: 1 },
    hulao: { out: 1, sky: 1, ash: 1 }, xia: { glow: 1, sky: 1 }, guixu: { bubble: 1 }, jing: { shard: 1 }, yunque: { cloud: 1 }, jie: { sand: 1 },
    arena: { out: 1, sky: 1, day: 1 },
  };
  const FLOOR = {
    market: { out: 1, sky: 1, marketSteam: 1 }, mk_gate: { out: 1, sky: 1 }, mk_dock: { out: 1, sky: 1, water: 1 },
    q1: { out: 1, sky: 1 }, q3: { cave: 1, mistLow: 1 }, q5: { ash: 1 }, q6: { ash: 1 }, q6b: { ash: 1 }, q7: { ash: 1 },
    w5: { glow: 1 }, gx5: {}, jy5: {},   // 正殿在屋子裡；眼底深淵的水一動也不動；無影之地什麼都沒有
    g2: { out: 1, sky: 1, grim: 1, eyes: 1 }, g5: { cave: 1 }, g6: { cave: 1 }, g7: { cave: 1, mistLow: 1 }, g7b: { cave: 1, mistLow: 1 }, g8: { cave: 1, mistLow: 1 },
    f6: { snowy: 1, sky: 1 }, f6b: { snowy: 1, sky: 1 }, f7: { snowy: 1, sky: 1 },
    j4b: { out: 1, sky: 1, windy: 1, mistLow: 1 }, j5: { cave: 1, windy: 1 }, x5: { sky: 1, shoot: 1 },
    gx1: { mistLow: 1, bubble: 1 }, gx3: { mistLow: 1, sky: 1, windy: 1 },
    yq2: { cloud: 1, storm: 1 }, yq2b: { cloud: 1 },
  };
  const prof = (area, fid) => FLOOR[fid] || AREA[area] || {};
  const CAP = 80;
  const ambient = function (f, fx, dt) {
    const r = Explore.run;
    if (!r || Explore.headless || typeof G === 'undefined' || !G) return;
    const P = Explore.parts;
    let mine = 0; for (const p of P) if (p.amb) mine++;
    if (mine >= CAP) return;
    const add = (o) => { if (mine < CAP) { mine++; P.push(Object.assign({ t: 0, vx: 0, vy: 0, amb: 1 }, o)); } };
    const ch = (rate) => rnd() < rate * dt;
    const pf = prof(r.areaId, f.id), has = (k) => fx.indexOf(k) >= 0;
    const kind = pf.day ? 'rl' : WORLD_OUTDOOR[f.id] || '', season = State.season(), wx = pf.day ? G.weather : World.wx(f.id);   // v235：下雨下雪、飄不飄花瓣落葉都看 art-01 的 WORLD_OUTDOOR（雨絲在那邊畫）
    const min = (r.startMin != null ? r.startMin : (typeof EX_START !== 'undefined' ? EX_START : 21 * 60)) + (r.slots || 0) * 30;
    const late = !pf.day && min >= 23 * 60, deep = !pf.day && min >= 25 * 60;
    if (pf.out) {
      const dense = pf.forest ? 2 : 1, grow = kind.includes('l') && wx !== 'rain';
      if (grow && season === 0 && !has('petals') && ch(1.3 * dense)) S.leaf(add, PETAL);
      if (grow && season === 1) { if (!pf.day && !has('fireflies') && ch(1.2 * dense)) S.fly(add, '#e0ff70'); if (ch(0.3 * dense)) S.leaf(add, LEAF[1]); }
      if (grow && season === 2 && ch(2.2 * dense)) S.leaf(add, LEAF[2]);
      if (kind.includes('r') && (season === 3 || kind.includes('c')) && wx !== 'snow' && ch(1.4)) S.snow(add, { slow: true });
      if (wx === 'rain' && pf.day && ch(34)) S.rain(add);
      if (wx === 'snow' && ch(5)) S.snow(add);
      if (late && !has('fog') && !has('fogHeavy') && ch(deep ? 0.5 : 0.28)) S.mist(add, pf.grim ? '#b8c0c8' : '#dfe8ee', deep ? 0.07 : 0.05, 120, 172);   // 夜深了，地面起霧
      if (pf.day && wx !== 'rain' && wx !== 'snow' && ch(0.12)) S.bird(add);
      if (pf.day && season === 0 && ch(0.3)) S.bfly(add, 110, 50);
    }
    if (pf.snowy && ch(4)) S.snow(add);
    if (pf.windy && ch(0.5)) S.wind(add, 20, 120);
    if (pf.water && ch(0.3)) S.mist(add, '#d8e8f0', 0.05, 128, 160);
    if (pf.mistLow && ch(0.4)) S.mist(add, '#c8d8e0', 0.06, 130, 172);
    if (pf.grim && wx !== 'rain' && ch(0.05)) S.bird(add, '#141418');   // 烏鴉
    if (pf.cave) { if (ch(1.1)) S.fly(add, '#c8c0b0', { y0: 20, h: 140, v: 3, life: 7 }); if (!has('drips') && ch(0.6)) add({ k: 'drip', x: rnd() * 320, y: 6 + rnd() * 20, vy: 10, g: 140, life: 2, c: '#80b0c8' }); }
    if (pf.steam && ch(1.6)) S.steam(add, 20 + rnd() * 280, 60 + rnd() * 100);
    if (pf.steam && ch(0.7)) S.glint(add, '#ffd080');
    if (pf.shoot && ch(0.22)) S.shoot(add);
    if (pf.ash && ch(2.2)) S.ash(add);
    if (pf.glow && ch(1.6)) S.fly(add, rnd() < 0.5 ? '#ffd0a0' : '#ffb0c8', { y0: 40, h: 120, v: 5, life: 6 });
    if (pf.bubble && ch(2.4)) S.bubble(add);
    if (pf.shard && ch(1.4)) S.glint(add, rnd() < 0.5 ? '#c8e0ff' : '#e8d8ff');
    if (pf.cloud && ch(0.45)) S.mist(add, '#ffffff', 0.09, 30, 150);
    if (pf.storm && !After201.on(f.id) && ch(0.16)) S.flash(add);
    if (r.areaId === 'hulao' && season === 1 && wx === 'rain' && ch(0.09)) S.flash(add);   // v235：古關的夏天下雨會打雷
    if (pf.sand && ch(7)) S.sand(add);
    if (pf.eyes && ch(0.42)) S.eyes(add);
    if (pf.marketSteam && ch(0.75)) S.steam(add, 29 + rnd() * 6, 106);
  };

  if (typeof Explore !== 'undefined') {
    Explore.ambient = ambient;
    Explore.drawPart = drawPart;
    // 踢館比武：場地就是客棧門前
    const bf0 = Layers.below('Explore.bgFor', 'v45amb', Explore);
    Layers.add('Explore.bgFor', 'v45amb', function (id) {
      if (id === 'arena' && typeof View45 !== 'undefined' && View45.arenaBg && typeof G !== 'undefined' && G) {
        try { const c = View45.arenaBg(); if (c) return c; } catch (e) { Dbg.err(e); }
      }
      return bf0.apply(this, arguments);
    }, Explore);
  }
  return { S, drawPart, LEAF, PETAL, AREA, FLOOR };
})();

;
// ===== [v45view.js] 門前、後院、田地等畫面切換 =====
// ============================================================
//  v45view：準備和營業的時候，可以切換看客棧的五個地方
//     門前｜一樓｜二樓｜後院｜田地
//   ・門前：門面跟著客棧等級換樣子，街上有路人。快上門的客人會先在街上走過來，
//           走進門的那一刻就是他出現在大堂門口的那一刻；吃完的客人從門口走出去。
//   ・後院：排「休息」的人各做各的事（LIFE 的招牌動作，每個人不一樣）。
//   ・田地：每塊田照作物和生長進度畫；排「農活」的人在田裡翻土、澆水、拔草、看作物。
//   ・一樓、二樓還是原本的畫面（UI.floor2）。
//   只換畫面，不改經營的結果。背景畫在離屏畫布上，天色或等級變了才重畫。
//   v140：劇情演出（art-07 的 v140stage）畫那一格時會設 View45.force（強制切到門前、後院、田地，夜裡也可以）
//         和 View45.cast（只畫演出的人，不畫路人、休息和農活的人），畫完就清掉。
//   像素美術風格對齊 v43bg（仙俠山水像素：Bayer 4×4 抖動漸層、色相偏移明暗、
//   層巒山嵐、飛簷翹角古建、雕花石燈、錦鯉蓮池、精繪農作與竹籬）。
// ============================================================
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const R = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); };
  const rgb = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const hex = (a) => '#' + a.map(v => clamp(R(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); t = clamp(t, 0, 1); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  // 色相偏移明暗（對齊 v43bg：暗部偏冷靛、亮部偏暖象牙，避免死黑死白）
  const shade = (c, amt) => {
    const [cr, cg, cb] = rgb(c);
    if (amt < 0) {
      const t = -amt;
      return hex([cr * (1 - t * 0.85) + 12 * t, cg * (1 - t * 0.78) + 14 * t, cb * (1 - t * 0.62) + 28 * t]);
    }
    const t = amt;
    return hex([cr + (252 - cr) * t * 0.92, cg + (246 - cg) * t * 0.88, cb + (228 - cb) * t * 0.78]);
  };
  const dk = (c, t = 0.22) => shade(c, -t), lt = (c, t = 0.22) => shade(c, t);
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const disc = (g, cx, cy, rad, c) => { rad = Math.max(1, R(rad)); cx = R(cx); cy = R(cy); g.fillStyle = c; for (let dy = -rad; dy <= rad; dy++) { const w = R(Math.sqrt(rad * rad - dy * dy)); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
  const oval = (g, cx, cy, rx, ry, c) => { cx = R(cx); cy = R(cy); rx = Math.max(1, R(rx)); ry = Math.max(1, R(ry)); g.fillStyle = c; for (let dy = -ry; dy <= ry; dy++) { const w = R(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
  const T = () => (typeof ANIM !== 'undefined' ? ANIM.t : performance.now() / 1000);

  // ---------- Bayer 4×4 抖動與 v43bg 像素工具 ----------
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const ditherGrad = (g, y0, y1, stops, x0 = 0, w = 320) => {
    y0 = R(y0); y1 = R(y1); x0 = R(x0); w = R(w);
    const h = Math.max(1, y1 - y0), segs = stops.length - 1;
    for (let y = y0; y < y1; y++) {
      const u = ((y - y0) / h) * segs;
      const i = Math.min(segs - 1, Math.floor(u));
      const f = u - i, c0 = stops[i], c1 = stops[i + 1];
      if (f < 0.06) { g.fillStyle = c0; g.fillRect(x0, y, w, 1); continue; }
      if (f > 0.94) { g.fillStyle = c1; g.fillRect(x0, y, w, 1); continue; }
      const row = BAYER4[y & 3], lv = f * 16;
      g.fillStyle = c0; g.fillRect(x0, y, w, 1);
      g.fillStyle = c1;
      for (let x = x0; x < x0 + w; x++) if (lv > row[x & 3]) g.fillRect(x, y, 1, 1);
    }
  };
  const mistBand = (g, y0, y1, color, maxAlpha = 0.36, mode = true) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.mistBand) { PXBG43.mistBand(g, y0, y1, color, maxAlpha, mode); return; }
    y0 = R(y0); y1 = R(y1); const h = Math.max(1, y1 - y0);
    g.save(); g.fillStyle = color;
    for (let y = y0; y < y1; y++) {
      let t = (y - y0) / h;
      t = mode === 'bell' ? Math.sin(t * PI) : mode ? t : (1 - t);
      const d = t * t * maxAlpha * 16; if (d < 0.4) continue;
      const row = BAYER4[y & 3]; g.globalAlpha = Math.min(0.6, 0.2 + t * 0.35);
      for (let x = 0; x < 320; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
    }
    g.restore();
  };
  const ditherGlow = (g, cx, cy, rad, color, strength = 0.48) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.ditherGlow) { PXBG43.ditherGlow(g, cx, cy, rad, color, strength); return; }
    cx = R(cx); cy = R(cy); rad = R(rad); if (rad < 2) return;
    g.save(); g.fillStyle = color; const r2 = rad * rad;
    for (let dy = -rad; dy <= rad; dy++) {
      const y = cy + dy; if (y < 0 || y >= 180) continue;
      const row = BAYER4[y & 3], dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
      for (let dx = -dxMax; dx <= dxMax; dx++) {
        const x = cx + dx; if (x < 0 || x >= 320) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / rad, fall = (1 - d) * (1 - d) * strength;
        if (fall * 16 > row[x & 3]) { g.globalAlpha = Math.min(0.45, 0.16 + fall * 0.35); g.fillRect(x, y, 1, 1); }
      }
    }
    g.restore();
  };
  // 每幀用的 Bayer 抖動暖光快取（60fps 不卡、不出現生硬同心圓）
  // v201：亮度分八階，階和階之間才用網點過渡。原本只有「亮」和「不亮」兩種點，燈籠和石燈籠自己身上會變成一格一格的棋盤
  const glowSprites = {}, GLOW_STEP = 0.09;
  const glow = (g, x, y, rad, c, a) => {
    rad = Math.max(4, R(rad));
    const key = rad + '|' + c;
    let sp = glowSprites[key];
    if (!sp) {
      const sz = rad * 2 + 2;
      sp = glowSprites[key] = document.createElement('canvas');
      sp.width = sz; sp.height = sz;
      const sg = sp.getContext('2d'), r2 = rad * rad;
      sg.fillStyle = c;
      for (let dy = -rad; dy <= rad; dy++) {
        const py = rad + 1 + dy, row = BAYER4[py & 3], dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
        for (let dx = -dxMax; dx <= dxMax; dx++) {
          const px = rad + 1 + dx, d = Math.sqrt(dx * dx + dy * dy) / rad;
          const fall = (1 - d) * (1 - d) * 0.85, q = Math.floor(fall * (0.25 + fall * 0.7) / GLOW_STEP + (15.5 - row[px & 3]) / 16);
          if (q > 0) { sg.globalAlpha = q * GLOW_STEP; sg.fillRect(px, py, 1, 1); }
        }
      }
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = clamp(a * 4.2, 0, 0.85);
    g.drawImage(sp, R(x) - rad - 1, R(y) - rad - 1);
    g.restore();
  };

  const pxLine = (g, x0, y0, x1, y1, c, thick = 1) => {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy; g.fillStyle = c;
    while (true) {
      g.fillRect(x0, y0, thick, thick);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const speckle = (g, Rn, x0, y0, w, h, c, n) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(R(x0 + Rn() * w), R(y0 + Rn() * h), 1 + (Rn() < 0.35 ? 1 : 0), 1); };

  // ---------- 季節、天色 ----------
  const SEAS = [
    // 春：青翠嫩草、粉櫻桃花、青綠遠山
    { grass: '#6ea252', grass2: '#8ec268', grassD: '#4c7a3c', leafD: '#306636', leaf: '#4c9048', leaf2: '#7cc064', accent: '#f6b4c8', accent2: '#ffe4ee', hill: '#6e96a2', hill2: '#4e7c6c', road: '#b89e78', flower: ['#f8c4d4', '#fff4c0', '#ffffff'] },
    // 夏：濃蔭深綠、青碧遠山、暖土街面
    { grass: '#4f8c42', grass2: '#6eb056', grassD: '#326630', leafD: '#1e502a', leaf: '#347a3a', leaf2: '#5ea84e', accent: '#7ed068', accent2: '#a8e482', hill: '#548486', hill2: '#3a6a58', road: '#b2986e', flower: ['#fff2a0', '#a8d8f0', '#f4a8b8'] },
    // 秋：金黃楓紅、暖褐遠山、落葉遍地
    { grass: '#9e8e4c', grass2: '#bea65a', grassD: '#766434', leafD: '#84341a', leaf: '#c45e24', leaf2: '#e89c32', accent: '#f6c84c', accent2: '#d84228', hill: '#8e7c64', hill2: '#745e46', road: '#ad9068', flower: ['#e89a30', '#d05428', '#f2cf5c'] },
    // 冬：銀裝素裹、青灰寒山、霜雪街面
    { grass: '#cfd9e2', grass2: '#edf3f8', grassD: '#9aa8b8', leafD: '#667484', leaf: '#9eabba', leaf2: '#dde6ee', accent: '#ffffff', accent2: '#eaf2fa', hill: '#9aaab8', hill2: '#7a8c9c', road: '#bebfb8', flower: ['#ffffff', '#dce8f2', '#eef4fa'] },
  ];
  const SOIL = '#6e4c32';
  const isNight = (min) => min >= 19 * 60 || min < 6 * 60;
  const isDusk = (min) => min >= 17 * 60 || min < 6 * 60;
  const isDawn = (min) => min >= 6 * 60 && min < 8 * 60;
  const isLate = (min) => min >= 23 * 60 || min < 4.5 * 60;                    // 夜深了：街上的人家都熄了燈
  const darkA = (min) => { const h = min / 60; return h >= 17 ? Math.min(0.42, (h - 17) * 0.15) : h < 6 ? 0.42 : h < 7.5 ? Math.max(0, 0.42 - (h - 6) * 0.28) : 0; };

  // 多段色帶 Bayer 抖動天空（對齊 v43bg 仙俠天色）
  const skyStops = (e) => {
    const h = e.min / 60;
    let stops;
    if (h >= 19 || h < 6) stops = ['#0b1330', '#16244c', '#243a68', '#344e7a'];
    else if (h >= 17) stops = ['#2c3460', '#6a4c74', '#c46e66', '#f2a868', '#fae0a8'];
    else if (h < 8) stops = ['#4a7cb8', '#7aaad6', '#c2d8e4', '#f2d0a2', '#fce8be'];
    else stops = ['#4f8bc6', '#72aedc', '#a2d0ec', '#d8e8ec', '#f2ead4'];
    if (e.season === 2 && h >= 8 && h < 17) stops = ['#588ab8', '#82b0d2', '#b8d2dc', '#e4dec6', '#f2e0be'];
    if (e.season === 3 && h >= 8 && h < 17) stops = ['#688ca8', '#8eadc4', '#b8ccd8', '#dce4ea', '#eef2f4'];
    if (e.weather === 'cloudy') stops = stops.map((c, i) => mix(c, i < 2 ? '#788492' : '#bcc4cc', 0.52));
    if (e.weather === 'rain') stops = stops.map((c, i) => mix(c, i < 2 ? '#3e4c60' : '#748296', 0.7));
    if (e.weather === 'snow') stops = stops.map((c, i) => mix(c, i < 2 ? '#8c98a8' : '#d2dae2', 0.68));
    return stops;
  };
  const pxCloud = (g, x, y, w, h, cTop, cMid, cBot) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.cloud) { PXBG43.cloud(g, x, y, w, h, cTop, cMid, cBot); return; }
    r(g, x, y, w, 3, cMid); r(g, x + 3, y - 2, w - 8, 2, cTop); r(g, x + 2, y + 3, w - 5, 1, cBot);
  };
  // o：太陽 sun、傍晚的太陽 set、月亮 moon 的位置，clouds 是前兩朵雲從哪裡開始
  const FRONT_SKY = { sun: [40, 17], set: [34, 46], moon: [282, 16], clouds: [84, 212] };
  const afterSky = (seed) => { const q = rng(seed); for (let i = 0; i < 8; i++) q(); return q; };   // v235：天空自己用一組亂數，雲多雲少、有沒有星星，地上的房子和樹都一樣（原本一下雨、一天黑，山和樹就換了樣子）
  const FARM_SKY = { sun: [232, 13], set: [228, 32], moon: [128, 14], clouds: [18, 262] };
  const paintSky = (g, e, y1, Rn, o = FRONT_SKY) => {
    const [mx, my] = o.moon;
    const stops = skyStops(e), night = isNight(e.min), dusk = isDusk(e.min) && !night, wet = e.weather === 'rain' || e.weather === 'snow';
    ditherGrad(g, 0, y1, stops);
    if (night && !wet) {
      if (typeof PXBG43 !== 'undefined' && PXBG43.stars) PXBG43.stars(g, Rn, 46, y1 * 0.82, '#c8d6ff', '#ffe8b4');
      else for (let i = 0; i < 32; i++) r(g, Rn() * 320, Rn() * y1 * 0.8, 1, 1, Rn() < 0.3 ? '#ffffff' : '#c8d6ff');
      if (typeof PXBG43 !== 'undefined' && PXBG43.moon) PXBG43.moon(g, mx, my, 7, '#faf4dc', '#d4e2ff', stops[1]);
      else { ditherGlow(g, mx, my, 18, '#d4e2ff', 0.42); disc(g, mx, my, 6, '#faf4dc'); }
      if (e.half) for (let dy = -8; dy <= 8; dy++) { const w = Math.round(Math.sqrt(66 - dy * dy)); r(g, mx - w, my + dy, w - 1, 1, stops[1]); r(g, mx - 1, my + dy, 1, 1, '#8a8a90'); }   // v198：七夕是初七的半月
    } else if (!night && e.weather === 'sunny') {
      const [sx, sy] = dusk ? o.set : isDawn(e.min) ? [o.sun[0], o.sun[1] + 9] : o.sun;
      const sunCore = dusk ? '#ffe4a8' : '#fffbe0', sunHalo = dusk ? '#ffaa64' : '#fff2c2';
      ditherGlow(g, sx, sy, 22, sunHalo, 0.48);
      ditherGlow(g, sx, sy, 12, sunCore, 0.58);
      disc(g, sx, sy, 6, sunCore);
      disc(g, sx - 1, sy - 1, 3, '#ffffff');
    }
    const n = e.weather === 'sunny' ? 2 : 4;
    // v201：下雨下雪的傍晚沒有夕陽，雲用灰的（原本灰天配粉紅的雲）
    const cTop = night ? mix(stops[1], '#7e94bc', 0.45) : wet ? mix(stops[2], '#dce4ec', 0.45) : dusk ? '#ffdfc0' : '#ffffff';
    const cMid = night ? mix(stops[1], '#4c6288', 0.45) : wet ? mix(stops[1], '#b8c4d0', 0.4) : dusk ? '#e49c88' : '#e8f0f6';
    const cBot = night ? stops[0] : wet ? mix(stops[0], '#8a98a8', 0.45) : dusk ? '#9e6274' : '#c2d2e2';
    for (let i = 0; i < n; i++) {
      const cx = (i < 2 ? o.clouds[i] : R(Rn() * 250)) + R((Rn() - 0.5) * 32);
      const cy = 12 + R(Rn() * Math.max(8, y1 * 0.34));
      pxCloud(g, cx, cy, 42 + R(Rn() * 28), 8 + R(Rn() * 4), cTop, cMid, cBot);
    }
  };

  // 仙俠層巒疊嶂（使用 PXBG43.peaks 帶受光／背光皴法＋山腳薄霧＋遠山亭松）
  const paintPeaks = (g, Rn, baseY, amp, col, e, opts = {}) => {
    const night = isNight(e.min), dusk = isDusk(e.min) && !night;
    let c = col;
    if (night) c = mix(c, '#16223e', 0.62);
    else if (dusk) c = mix(c, '#6a4864', 0.42);
    else if (e.weather === 'rain') c = mix(c, '#4c5c6c', 0.42);
    const mistCol = night ? '#4a6484' : dusk ? '#e4a688' : e.season === 3 ? '#e4ecf2' : '#e4e8dc';
    if (typeof PXBG43 !== 'undefined' && PXBG43.peaks) {
      PXBG43.peaks(g, Rn, baseY, amp, c, Object.assign({
        lit: shade(c, 0.22), dark: shade(c, -0.24),
        mist: mistCol, mistH: Math.max(8, R(amp * 0.42)), mistA: opts.mistA || 0.36,
        count: opts.count || 5, sharp: opts.sharp || 1.25, extra: opts.extra || 34,
        snow: e.season === 3 ? '#edf4fa' : null,
        pavLight: night || dusk ? '#ffe088' : null,
      }, opts));
    } else {
      let h = amp * 0.6;
      for (let x = 0; x < 320; x += 2) { h = clamp(h + (Rn() - 0.5) * 3.2, amp * 0.25, amp); r(g, x, baseY - h, 2, 140 - (baseY - h), c); }
    }
  };

  // 葉團：一格一格算受光，邊緣不規則，分五階顏色（v183，作者 2026-12-22 嫌樹像氣球）。pts 收集亮葉的位置，給 rustle 用
  const LEAFPAL = (s, kind) => (kind === 'blossom'
    ? ['#7a3454', '#b0587c', '#dc86a4', '#f4b4c8', '#ffe2ea']
    : [dk(s.leafD, 0.32), s.leafD, s.leaf, s.leaf2, lt(s.leaf2, 0.26)]);
  const px01 = (x, y, k = 0) => { let n = Math.imul(x + 311, 374761393) ^ Math.imul(y + 97, 668265263) ^ Math.imul(k + 13, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const clump = (g, cx, cy, rx, ry, pal, seed, pts, flat = 0) => {
    cx = R(cx); cy = R(cy);
    for (let dy = -Math.ceil(ry * 1.25); dy <= Math.ceil(ry * 1.25); dy++) for (let dx = -Math.ceil(rx * 1.2); dx <= Math.ceil(rx * 1.2); dx++) {
      const x = cx + dx, y = cy + dy, nx = dx / rx, ny = dy / ry;
      const tuft = px01(x >> 1, (y + ((x >> 1) & 1)) >> 1, seed);            // 兩格一叢的小葉簇
      if (nx * nx + ny * ny + (tuft - 0.5) * 0.62 + (px01(x, y, seed + 5) - 0.5) * 0.16 > 1) continue;
      if (flat && ny > 0.45 && px01(x, 0, seed) > 0.45) continue;             // 松針下緣參差
      const v = 0.5 - ny * 0.42 - nx * 0.2 + (tuft - 0.5) * 0.62;
      const q = v > 0.93 ? 4 : v > 0.68 ? 3 : v > 0.38 ? 2 : v > 0.14 ? 1 : 0;
      r(g, x, y, 1, 1, pal[q]);
      if (pts && q >= 3 && px01(x, y, seed + 9) < 0.22) pts.push([x, y]);
    }
  };
  // 由粗到細、會彎的枝幹（三次曲線）
  const limb = (g, p, w0, w1, c) => {
    const n = Math.max(8, R(Math.hypot(p[6] - p[0], p[7] - p[1]) * 1.6)), col = [dk(c, 0.42), c, lt(c, 0.24)];
    for (const pass of [0, 1, 2]) for (let i = 0; i <= n; i++) {
      const t = i / n, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, d = 3 * t * t * (1 - t), e = t ** 3;
      const x = p[0] * a + p[2] * b + p[4] * d + p[6] * e, y = p[1] * a + p[3] * b + p[5] * d + p[7] * e, w = Math.max(1, w0 + (w1 - w0) * t);
      if (pass === 0) r(g, x - w / 2 - 0.3, y, w + 1, 1, col[0]);
      else if (pass === 1) r(g, x - w / 2, y, Math.max(1, w - 0.6), 1, (i % 7 === 3 && w >= 4) ? col[0] : col[1]);
      else if (w >= 2.4) r(g, x - w / 2, y, 1, 1, i % 5 === 4 ? col[1] : col[2]);
    }
  };
  // 快枯死的老桃樹（和青苗初見的那張圖同一棵）：樹幹扭著往上長，中間一個樹洞，枝條全是光的，只有幾個還沒開的花苞；
  //   leaf 有給顏色的時候，枝頭冒出一撮一撮的新葉（剛活過來的那幾天）
  const deadTree = (g, x, y, h, leaf) => {
    const bark = '#785a46', P = (q) => q.map((v, i) => (i & 1 ? y - v * h : x + v * h)), L = (q, a, b) => limb(g, P(q), Math.max(1, a * h), Math.max(1, b * h), bark);
    oval(g, x, y + 1, R(h * 0.24), 3, SHADE(false));
    for (const q of [[-0.05, 0.05, -0.12, 0.03, -0.16, 0.01, -0.22, -0.02], [0.05, 0.05, 0.12, 0.03, 0.16, 0, 0.2, -0.02], [0, 0.04, 0.02, 0.01, 0.03, -0.02, 0.06, -0.04]]) L(q, 0.07, 0.02);
    // 後面的細枝先畫
    for (const [q, a] of [[[0.02, 0.5, 0.02, 0.66, -0.06, 0.78, -0.02, 0.96], 0.05], [[0.06, 0.46, 0.2, 0.5, 0.28, 0.62, 0.4, 0.62], 0.055], [[0.2, 0.55, 0.24, 0.66, 0.2, 0.74, 0.27, 0.86], 0.035]]) L(q, a, 0.012);
    L([0, 0, -0.09, 0.14, 0.09, 0.26, 0.02, 0.44], 0.155, 0.1);
    L([0.02, 0.4, -0.02, 0.52, -0.16, 0.5, -0.24, 0.64], 0.085, 0.04); L([-0.24, 0.62, -0.3, 0.7, -0.36, 0.66, -0.46, 0.74], 0.04, 0.012); L([-0.2, 0.58, -0.22, 0.7, -0.16, 0.76, -0.2, 0.9], 0.04, 0.012);
    L([0.03, 0.4, 0.06, 0.52, 0.12, 0.58, 0.1, 0.76], 0.075, 0.03); L([0.1, 0.72, 0.1, 0.82, 0.16, 0.86, 0.14, 0.98], 0.03, 0.012);
    L([-0.05, 0.3, -0.16, 0.34, -0.26, 0.4, -0.42, 0.38], 0.05, 0.012); L([0.05, 0.36, 0.2, 0.36, 0.26, 0.42, 0.42, 0.4], 0.045, 0.012);
    // 枝頭的細杈
    const T = [];
    for (const [a, b, c, d] of [[-0.46, 0.74, -0.54, 0.72], [-0.38, 0.69, -0.42, 0.8], [-0.2, 0.9, -0.27, 0.95], [-0.17, 0.78, -0.09, 0.85], [-0.02, 0.96, 0.03, 1.02], [-0.03, 0.84, 0.03, 0.9], [0.14, 0.98, 0.09, 1.03], [0.27, 0.86, 0.33, 0.9], [0.22, 0.74, 0.16, 0.8], [0.4, 0.62, 0.48, 0.67], [0.33, 0.62, 0.36, 0.72], [-0.42, 0.38, -0.5, 0.42], [-0.32, 0.39, -0.36, 0.48], [0.42, 0.4, 0.49, 0.45], [0.3, 0.41, 0.33, 0.5]]) { pxLine(g, R(x + a * h), R(y - b * h), R(x + c * h), R(y - d * h), dk(bark, 0.16)); T.push([R(x + c * h), R(y - d * h)]); }
    // 樹洞
    oval(g, x + h * 0.012, y - h * 0.235, R(h * 0.045), R(h * 0.075), lt(bark, 0.16)); oval(g, x + h * 0.016, y - h * 0.23, Math.max(1, R(h * 0.03)), R(h * 0.058), '#1e1210');
    // 花苞：枝頭兩三點
    const pts = [];
    if (leaf) { T.forEach(([a, b], i) => { if (i % 5 !== 3) clump(g, a, b, h * (0.055 + (i % 3) * 0.012), h * 0.045, leaf, 40 + i * 13, pts); }); return { pts, hi: [leaf[3], leaf[4], leaf[4]] }; }
    T.forEach(([a, b], i) => { if (i % 5 === 3) return; r(g, a, b, i % 3 ? 1 : 2, 1, i & 1 ? '#d87c94' : '#eaa0b2'); if (i % 3 === 0) r(g, a, b + 1, 1, 1, '#b05a72'); pts.push([a, b]); });
    return { pts, hi: ['#eaa0b2', '#d87c94', '#f4c0cc'] };
  };
  // 四季的樹：樹幹分岔、葉團一層疊一層，葉隙看得到枝條。kind：''（一般）、'blossom'（開滿花）、'plain'（春天也不開花）、'sprout'（剛活過來，枝頭冒新葉）、'dry'（快枯死，只剩光的枝條）
  const tree = (g, Rn, x, y, h, s, season = 0, kind = '', lean = 0) => {
    x = R(x); y = R(y); h = R(h);
    if (kind === 'dry' || kind === 'sprout') return deadTree(g, x, y, h, kind === 'sprout' && LEAFPAL(s));
    const pts = [], pal = LEAFPAL(s, kind), bark = season === 3 ? '#54423a' : '#5a3c2a', seed = R(Rn() * 9999), k = h / 46, j = () => (Rn() - 0.5) * 0.05 * h;
    oval(g, x, y + 1, Math.max(5, R(h * 0.3)), Math.max(1, R(h * 0.05)), SHADE(season === 3));
    const fx = x + lean * h * 0.06, fy = y - h * 0.42;
    // 葉團的位置：[橫, 高, 寬, 厚]，後面的先畫
    const C = [[-0.27, 0.62, 0.17, 0.12], [0.28, 0.6, 0.17, 0.12], [0.02, 0.9, 0.17, 0.11], [-0.17, 0.79, 0.19, 0.13], [0.19, 0.77, 0.18, 0.13], [0, 0.66, 0.2, 0.13], [-0.36, 0.5, 0.11, 0.07], [0.37, 0.49, 0.11, 0.07]]
      .map(q => [x + (q[0] + lean * 0.1 * q[1]) * h + j(), y - q[1] * h + j() * 0.6, q[2] * h, q[3] * h]);
    if (h < 30) C.length = 6;
    // 樹幹、盤根、枝
    if (h >= 30) { r(g, x - 5 * k, y - 1, 3 * k, 1, dk(bark, 0.4)); r(g, x + 2 * k, y - 1, 4 * k, 1, dk(bark, 0.4)); r(g, x - 4 * k, y - 2, 8 * k, 1, dk(bark, 0.15)); }
    limb(g, [x, y, x - lean * h * 0.05 - h * 0.03, y - h * 0.14, fx + h * 0.05, y - h * 0.28, fx, fy], Math.max(2, h * 0.12), Math.max(1.6, h * 0.075), bark);
    for (const q of C) limb(g, [fx, fy + h * 0.06, fx + (q[0] - fx) * 0.25, fy - h * 0.06, q[0], q[1] + q[3] * 1.6, q[0], q[1]], Math.max(1, h * 0.055), 1, bark);
    C.forEach((q, i) => { clump(g, q[0], q[1], q[2], q[3], pal, seed + i * 17, pts); });
    // 季節：春天零星的花、秋天深淺夾雜、冬天枝頭積雪
    if (season === 0 && !kind) for (let i = 0; i < pts.length; i += 2) r(g, pts[i][0], pts[i][1], i % 3 ? 1 : 2, 1, i % 4 ? s.accent : s.accent2);
    if (season === 2) for (let i = 0; i < pts.length; i += 2) r(g, pts[i][0], pts[i][1] + 2, 1, 1, i % 4 ? s.accent2 : s.accent);
    if (season === 3) C.forEach((q, i) => { for (let dx = -Math.floor(q[2] * 0.8); dx <= q[2] * 0.8; dx++) { const t = dx / q[2], n = px01(R(q[0]) + dx, i, seed); r(g, q[0] + dx, q[1] - q[3] * Math.sqrt(1 - t * t) * 0.86, 1, 1 + R(n * 1.6 * (1 - t * t)), n > 0.25 ? '#ffffff' : '#e6eef6'); } });
    // 樹下的落花、落葉
    if (h >= 40 && (kind === 'blossom' || season === 2)) for (let i = 0; i < 16; i++) r(g, x + (Rn() - 0.5) * h * 0.95, y + 1 + Rn() * 5, 1 + (i & 1), 1, pal[2 + (i % 3)]);
    return { pts, hi: [pal[3], pal[4], kind === 'blossom' ? '#ffffff' : kind ? pal[4] : s.accent] };
  };
  // 迎客松：主幹彎著往外探，松針一片一片平展
  const guestPine = (g, Rn, x, y, h, season, dir) => {
    x = R(x); y = R(y);
    const pts = [], bark = '#6a4632', seed = R(Rn() * 9999), pal = season === 3 ? ['#1c3a3a', '#2c5450', '#46706a', '#7e9c98', '#e6f0f4'] : season === 2 ? ['#15302a', '#204a36', '#346444', '#588454', '#8aa862'] : ['#10302c', '#1a4a3a', '#2c6a48', '#4c9058', '#8cc070'];
    const P = (a, b) => [x + dir * a * h, y - b * h], tr = (a, w0, w1) => limb(g, a.flatMap(q => P(q[0], q[1])), w0, w1, bark);
    oval(g, x + dir * h * 0.05, y + 1, R(h * 0.3), 2, SHADE(season === 3));
    r(g, x - 6, y - 1, 4, 1, dk(bark, 0.4)); r(g, x + 3, y - 1, 5, 1, dk(bark, 0.4)); r(g, x - 4, y - 2, 8, 1, dk(bark, 0.15));
    // [橫, 高, 寬, 厚]
    const C = [[-0.2, 0.7, 0.17, 0.07], [0.42, 0.5, 0.22, 0.075], [-0.2, 0.5, 0.15, 0.06], [0.24, 0.67, 0.22, 0.08], [0.0, 0.81, 0.22, 0.08], [0.1, 0.94, 0.15, 0.065]];
    tr([[0, 0], [-0.12, 0.2], [0.17, 0.3], [0.06, 0.52]], h * 0.125, h * 0.08);
    tr([[0.06, 0.5], [0.0, 0.62], [-0.02, 0.74], [0.08, 0.9]], h * 0.08, 1.4);
    for (const q of C.slice(0, 4)) tr([[0.06, q[1] - 0.1], [q[0] * 0.5, q[1] - 0.09], [q[0] * 0.8, q[1] - 0.06], [q[0], q[1]]], 2.4, 1);
    C.forEach((q, i) => {
      const c = P(q[0], q[1]);
      clump(g, c[0], c[1] + 1, q[2] * h, q[3] * h, pal, seed + i * 23, null, 1);
      clump(g, c[0] - dir * q[2] * h * 0.3, c[1] - q[3] * h * 0.7, q[2] * h * 0.62, q[3] * h * 0.8, pal, seed + i * 23 + 7, pts, 1);
      if (season === 3) for (let dx = -Math.floor(q[2] * h * 0.62); dx <= q[2] * h * 0.62; dx++) r(g, c[0] - dir * q[2] * h * 0.3 + dx, c[1] - q[3] * h * 1.35 + Math.abs(dx) * 0.22, 1, 1 + (px01(R(c[0]) + dx, i, seed) > 0.5 ? 1 : 0), '#f8fcff');
    });
    return { pts, hi: [pal[3], pal[4], pal[4]] };
  };

  // 精緻像素宮燈（對齊 v43bg.P.lantern：金蓋、弧形燈身、亮芯、流蘇）
  const lantern = (g, x, y, big, c, lit = true) => {
    x = R(x); y = R(y);
    const hi = lt(c, 0.38), lo = dk(c, 0.32), core = lit ? '#fff8d4' : lt(c, 0.2), gold = '#e8be50', rope = '#2c1a10';
    r(g, x, y - 3, 1, 3, rope);
    if (big) {
      r(g, x - 2, y - 1, 5, 1, gold);
      r(g, x - 3, y, 7, 7, lo);
      r(g, x - 2, y, 5, 7, c);
      r(g, x - 3, y + 1, 7, 5, c);
      r(g, x - 1, y + 1, 3, 5, hi);
      r(g, x, y + 2, 1, 3, core);
      r(g, x - 3, y + 3, 7, 1, 'rgba(40,14,10,0.22)');
      r(g, x - 2, y + 7, 5, 1, gold);
      r(g, x, y + 8, 1, 2, gold);
      r(g, x, y + 10, 1, 2, c);
    } else {
      r(g, x - 1, y - 1, 3, 1, gold);
      r(g, x - 2, y, 5, 5, lo);
      r(g, x - 1, y, 3, 5, c);
      r(g, x - 2, y + 1, 5, 3, c);
      r(g, x - 1, y + 1, 3, 3, hi);
      r(g, x, y + 2, 1, 1, core);
      r(g, x - 1, y + 5, 3, 1, gold);
      r(g, x, y + 6, 1, 2, c);
    }
  };

  // 雕花石燈籠（對齊 v43bg.P.stoneLantern）
  const stoneLantern = (g, x, y, lit) => {
    x = R(x); y = R(y);
    const c = '#96948c', hi = lt(c, 0.26), lo = dk(c, 0.32), deep = dk(c, 0.48);
    oval(g, x, y + 1, 7, 2, 'rgba(20,16,12,0.24)');
    r(g, x - 5, y - 2, 11, 2, lo);
    r(g, x - 4, y - 3, 9, 1, c);
    r(g, x - 3, y - 4, 7, 1, hi);
    // 雕柱
    r(g, x - 1, y - 11, 3, 7, c);
    r(g, x - 1, y - 11, 1, 7, hi);
    r(g, x + 1, y - 11, 1, 7, lo);
    // 燈室底台
    r(g, x - 4, y - 12, 9, 1, lo);
    r(g, x - 4, y - 13, 9, 1, hi);
    // 燈室與窗欞
    r(g, x - 3, y - 18, 7, 5, c);
    r(g, x - 2, y - 17, 5, 3, lit ? '#ffde84' : '#58564e');
    if (lit) { r(g, x - 1, y - 16, 3, 2, '#fff8dc'); r(g, x, y - 16, 1, 1, '#ffffff'); }
    r(g, x, y - 17, 1, 3, deep);
    // 翹角石笠頂與寶珠
    r(g, x - 6, y - 19, 13, 1, deep);
    r(g, x - 6, y - 20, 13, 1, lo);
    r(g, x - 4, y - 22, 9, 2, c);
    r(g, x - 4, y - 22, 5, 1, hi);
    r(g, x - 2, y - 23, 5, 1, hi);
    r(g, x, y - 25, 1, 2, hi);
  };

  // 多切面景觀石
  const pxRock = (g, x, y, w, h, c = '#7c7870') => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.rock) { PXBG43.rock(g, x, y, w, h, c); return; }
    oval(g, x, y - h / 2, w / 2, h / 2, c);
  };

  // 雨分兩層：遠的細短、近的長而斜，打在地上濺起小水花；雪也分兩層：遠的小點慢慢飄，近的大一點、落得快。y0 是地面從哪裡開始
  const weatherFx = (g, e, y0) => {
    const t = T(), n = Math.floor(t * 32);
    if (e.weather === 'rain') {
      g.fillStyle = 'rgba(196,214,234,0.34)';
      for (let i = 0; i < 56; i++) { const q = i * 47 + n * 8, y = q % 194 - 6; g.fillRect(R(px01(i, Math.floor(q / 194), 3) * 330 - y * 0.12), y, 1, 3); }
      g.fillStyle = 'rgba(214,230,246,0.56)';
      for (let i = 0; i < 30; i++) { const q = i * 61 + n * 13, y = q % 200 - 8, x = R(px01(i, Math.floor(q / 200), 4) * 345 - y * 0.16); g.fillRect(x, y, 1, 3); g.fillRect(x - 1, y + 3, 1, 2); }
      g.fillStyle = 'rgba(222,236,248,0.6)';
      for (let i = 0; i < 26; i++) {
        const q = t * 2.6 + i * 0.37, lap = Math.floor(q), p = q - lap, x = R(px01(i, lap, 5) * 320), y = R(y0 + (178 - y0) * px01(i, lap, 6));
        if (p < 0.3) g.fillRect(x, y - 1, 1, 2); else if (p < 0.6) { g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x, y, 1, 1); } else if (p < 0.85) { g.fillRect(x - 2, y, 1, 1); g.fillRect(x + 2, y, 1, 1); }
      }
    } else if (e.weather === 'snow') {
      g.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 40; i++) { const q = i * 29 + t * (7 + i % 4), y = Math.floor(q % 184) - 2; g.fillRect((R(px01(i, Math.floor(q / 184), 7) * 330 + Math.sin(t * 0.7 + i) * 4) + 330) % 330 - 5, y, 1, 1); }
      g.fillStyle = 'rgba(255,255,255,0.94)';
      for (let i = 0; i < 20; i++) { const q = i * 37 + t * (15 + i % 5 * 2), y = Math.floor(q % 188) - 4; g.fillRect((R(px01(i, Math.floor(q / 188), 8) * 330 + Math.sin(t * 1.1 + i * 2) * 6) + 330) % 330 - 5, y, i % 3 ? 1 : 2, i % 3 === 1 ? 1 : 2); }
    }
  };

  // ============================================================
  //  v235：戶外的地面、積雪、夜裡的燈光，門前、後院、田地三個畫面共用
  //  （作者 2026-12-28：「目前的繪製品質仍然有高有低……把整體品質統一，調整成更諧和」）
  //   ・soil 泥土地、flags 石板街、sward 草地、snowGround 積雪：一格一格算明暗，光從左上來，顏色之間用網點過渡；近的紋路大、遠的小
  //   ・pebble 碎石、tuft 草叢、litter 落葉和花瓣、prints 腳印：撒在地面上的小東西，也是近大遠小
  //   ・雜訊、挑色用 art-04 的 BG43（畫的時候才拿，載入順序不受影響）
  // ============================================================
  const K = () => window.BG43;
  const rampRgb = (c, k) => K().rampOf(c, k).map(rgb);                          // 一個顏色變成由暗到亮六色
  const BAY = BAYER4.flat().map((v) => (v / 16 - 0.47) * 0.8);
  const pk = (pal, t, x, y) => pal[clamp(Math.floor(t * pal.length + BAY[(y & 3) * 4 + (x & 3)]), 0, pal.length - 1)];
  // 一次改一整塊的像素（比一格一格 fillRect 快很多）：fn(x, y, 像素, 位置) 回傳 [r, g, b] 就畫上去，回傳 null 留著原本的
  const paintPx = (g, x0, y0, x1, y1, fn) => {
    const im = g.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data;
    for (let y = y0, j = 0; y < y1; y++) for (let x = x0; x < x1; x++, j += 4) { const c = fn(x, y, d, j); if (c) { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; } }
    g.putImageData(im, x0, y0);
  };
  // 透視：hz 是看不到的地平線；near(y) 1 是畫面最底下，越往上越小
  const nearOf = (hz) => (y) => (y - hz) / (180 - hz);
  // 地面的高低起伏：回傳 (x, y) → 這一格朝左上傾多少（正的迎光、負的背光）
  const relief = (y0, y1, hz, seed, f, f2 = 2.7, k2 = 0.42) => {
    const N = K().vnoise, near = nearOf(hz), W = 322, a = new Float32Array(W * (y1 - y0 + 1));
    for (let y = y0 - 1; y < y1; y++) { const k = near(y), z = (180 - hz) / k * 1.2; for (let x = -1; x < 321; x++) { const wx = (x - 160) / k; a[(y - y0 + 1) * W + x + 1] = N(wx * f, z * f, seed) + N(wx * f * f2, z * f * f2, seed + 1) * k2; } }
    return (x, y) => a[(y - y0 + 1) * W + x + 1] - a[(y - y0) * W + x];
  };
  // 泥土地：大片的深淺、踩出來的高低、細砂和小土塊。o.tone(x, y) 加減明暗；o.over(x, y, t) 回傳顏色就蓋過去（草、青苔）；o.inside 限制範圍
  const soil = (g, y0, y1, c, o = {}) => {
    const { hz = -60, seed = 3, x0 = 0, x1 = 320, inside, tone, over, bump = 1 } = o, P = K(), N = P.vnoise, H = P.hash, pal = rampRgb(c, 0.8), near = nearOf(hz), sl = relief(y0, y1, hz, seed, 0.05);
    paintPx(g, x0, y0, x1, y1, (x, y) => {
      if (inside && !inside(x, y)) return null;
      const k = near(y), wx = (x - 160) / k, z = (180 - hz) / k * 1.2;
      let t = 0.53 + sl(x, y) * bump + (N(wx * 0.012, z * 0.014, seed + 4) - 0.5) * 0.36 + (N(wx * 0.05, z * 0.07, seed + 5) - 0.5) * 0.2 + (H(x, y, seed + 6) - 0.5) * 0.1;
      const q = H(x, y, seed + 7); if (q > 0.984) t -= 0.24; else if (H(x + 1, y + 1, seed + 7) > 0.984) t += 0.2;   // 小土塊：右下暗、左上亮
      if (tone) t += tone(x, y);
      const v = over && over(x, y, t);
      return v || pk(pal, t, x, y);
    });
  };
  // 雪地：一道一道緩緩的雪坡，迎光白、背光藍；o.clear(x, y) 0～1 是掃開或踩出來的地方（1 看得到底下的地面 o.under），邊上有雪的厚度
  const SNOWP = ['#8398bd', '#a6bad6', '#c6d5e8', '#dfe9f3', '#f0f5fa', '#ffffff'];
  const snowGround = (g, y0, y1, o = {}) => {
    const { hz = -60, seed = 3, x0 = 0, x1 = 320, inside, clear, slush, tone, thick = 3, bump = 1.9 } = o, P = K(), N = P.vnoise, H = P.hash, pal = SNOWP.map(rgb), near = nearOf(hz), sl = relief(y0, y1, hz, seed, 0.03, 2.3, 0.3);
    const cl = clear ? (x, y) => clear(x, y) : () => 0, dirty = rgb('#8fa0b8');
    paintPx(g, x0, y0, x1, y1, (x, y, d, j) => {
      if (inside && !inside(x, y)) return null;
      const k = near(y), wx = (x - 160) / k, z = (180 - hz) / k * 1.2, q = cl(x, y);
      if (q >= 0.5) {                                                          // 掃開的地方：剩一點薄雪，靠遠的那一邊看得到雪的斷面
        const th = thick * (0.4 + k * 0.5) * (0.5 + N(x * 0.13, y * 0.13, seed + 11)); for (let i = 1; i <= Math.max(1, Math.round(th)); i++) if (cl(x, y - i) < 0.5) return pk(pal, (i === 1 ? 0.36 : 0.12) + (N(x * 0.3, y * 0.5, seed + 12) - 0.5) * 0.44, x, y);
        const left = N(wx * 0.09, z * 0.16, seed + 9) * 0.7 + N(wx * 0.3, z * 0.3, seed + 8) * 0.3 + (0.72 - q) * 0.7;
        if (left > 0.66) return pk(pal, 0.34 + (left - 0.6) * 1.6, x, y);
        if (left > 0.58) { const m = 0.5; return [d[j] * m + dirty[0] * (1 - m), d[j + 1] * m + dirty[1] * (1 - m), d[j + 2] * m + dirty[2] * (1 - m)]; }
        return null;
      }
      let t = 0.67 + sl(x, y) * bump + (N(wx * 0.013, z * 0.018, seed + 4) - 0.5) * 0.3 + (y - y0) / (y1 - y0) * 0.06;
      if (q > 0.2) t += 0.22 * (q > 0.36 ? 1 : 0.5);                            // 路邊堆高的雪
      if (tone) t += tone(x, y);
      if (slush && slush(x, y)) { const c = pk(pal, clamp(t, 0.02, 0.99), x, y), m = H(x, y, seed + 2) > 0.4 ? 0.62 : 0.34; return [d[j] * m + c[0] * (1 - m), d[j + 1] * m + c[1] * (1 - m), d[j + 2] * m + c[2] * (1 - m)]; }   // 車輪壓過、混了泥的髒雪
      if (H(x, y, seed + 7) > 0.988) t = 0.99;
      return pk(pal, clamp(t, 0.02, 0.99), x, y);
    });
  };
  // 一顆碎石：上面亮、下面暗，右下有影子。w 1～6
  const pebble = (g, x, y, w, pal, sh = 'rgba(28,20,14,0.3)') => {
    x = R(x); y = R(y); w = R(w);
    if (w <= 1) { r(g, x, y, 1, 1, pal[4]); r(g, x + 1, y + 1, 1, 1, sh); return; }
    const h = Math.max(2, R(w * 0.62));
    r(g, x + 1, y + 1, w, 1, sh); r(g, x, y - h + 2, w, h - 1, pal[2]); r(g, x + (w > 3 ? 1 : 0), y - h + 1, w - (w > 3 ? 2 : 1), 1, pal[5]); r(g, x, y, w, 1, pal[1]);
    if (w > 2) { r(g, x, y - h + 2, Math.ceil(w / 2), 1, pal[4]); r(g, x + w - 1, y - h + 2, 1, h - 1, pal[1]); }
  };
  // 一叢草：中間高、兩邊往外彎；s 大小 0.5～3，pal 由暗到亮五色；fl 給顏色就開一朵小花
  const tuft = (g, x, y, s, pal, seed, fl) => {
    const H = K().hash, n = Math.max(2, R(2 + s * 2.2)); let top = 1;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * 2 - 1, h = Math.max(1, R((1.2 + s * 1.9) * (1 - Math.abs(u) * 0.42) * (0.7 + H(i, seed, 3) * 0.6)));
      if (h > top) top = h;
      for (let k = 0; k < h; k++) r(g, x + u * s * 1.25 + u * k * 0.42, y - k, 1, 1, pal[Math.min(4, Math.floor((k + 0.6) / h * 3.2 + (u < 0 ? 0.9 : 0.2)))]);
    }
    if (fl) { r(g, x - 1, y - top, 1, 1, fl); r(g, x, y - top - 1, 1, 1, fl); r(g, x + 1, y - top, 1, 1, dk(fl, 0.16)); }
  };
  // 落葉、花瓣：n 片，at() 回傳 [x, y]，近的大一點，下面有影子
  const litter = (g, Rn, n, cols, at, near, ok) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i); if (x < 0 || x > 318 || y > 179 || (ok && !ok(x, y))) { Rn(); continue; }
      const c = cols[Math.floor(Rn() * cols.length)], b = near(y) > 0.7 || (i & 3) === 0;
      r(g, x + 1, y + 1, b ? 2 : 1, 1, 'rgba(24,16,10,0.22)'); r(g, x, y, b ? 2 : 1, 1, c); if (b && i % 3 === 0) r(g, x + (i & 1), y - 1, 1, 1, lt(c, 0.24));
    }
  };
  // 雪地上的腳印：沿著一串點走，左右腳輪流；近的大一點，踩下去的地方藍、邊上翻起一點白
  const prints = (g, pts, near, step = 8) => {
    let side = 1, acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
      for (; acc < L; acc += step * (0.5 + near(ay) * 0.5)) {
        const k = near(ay + dy * acc), x = R(ax + dx * acc - dy * side * 2.4), y = R(ay + dy * acc + dx * side * 1.4), flat = Math.abs(dx) > 0.6, w = flat ? (k > 0.6 ? 3 : 2) : 2, h = flat ? 1 : 2; side = -side;
        r(g, x, y, w, h, '#8ba1c6'); r(g, x, y - 1, w, 1, '#b2c4dd'); r(g, x, y + h, w, 1, '#ffffff'); r(g, x + w, y, 1, h, '#eef4fa');
      }
      acc -= L;
    }
  };
  // 離一串折線多遠（直的方向拉長，路看起來才是躺在地上的）；seg [[x0, y0, x1, y1, 半寬]…]，回傳 0～1：1 在路中間、0.5 是路邊
  const trail = (segs, seed, soft = 9) => (x, y) => {
    let b = 0; const j = (K().vnoise(x * 0.09, y * 0.13, seed) - 0.5) * 9 + (K().vnoise(x * 0.3, y * 0.34, seed + 1) - 0.5) * 3;
    for (const [ax, ay, bx, by, w] of segs) { const vx = bx - ax, vy = (by - ay) * 1.7, px = x - ax, py = (y - ay) * 1.7, u = clamp((px * vx + py * vy) / (vx * vx + vy * vy || 1), 0, 1), d = Math.hypot(px - vx * u, py - vy * u) + j, q = 0.5 + (w - d) / soft; if (q > b) b = q; }
    return b > 1 ? 1 : b;
  };
  const grassPal = (s, q) => { const f = q ? (c) => dk(c, q) : (c) => c; return s === SEAS[2] ? ['#46431f', '#6b6a30', '#918b42', '#b6a656', '#d8c67a'].map(f) : [dk(s.grassD, 0.34), s.grassD, s.grass, s.grass2, lt(s.grass2, 0.3)].map(f); };   // 由暗到亮五色；q 下雨天壓暗多少
  // 先把一整片的數值算好，後面重複問就不用再算
  const field = (y0, y1, fn) => { const a = new Float32Array(320 * (y1 - y0)); for (let y = y0, i = 0; y < y1; y++) for (let x = 0; x < 320; x++) a[i++] = fn(x, y); return (x, y) => { x |= 0; y |= 0; return x < 0 || x > 319 || y < y0 || y >= y1 ? 0 : a[(y - y0) * 320 + x]; }; };
  // 草地的一格：一根一根的草（葉尖亮、根部暗）、一塊一塊的深淺；up、dn 是上面、下面那一格還是不是草（邊上亮、底下暗）
  //  回傳的函式還帶著 tone(x, y)：那個位置大致多亮 0～1，種草叢的時候照著挑看得出來的顏色
  const swardPx = (pal, near, hz, seed) => {
    const N = K().vnoise, H = K().hash, tone = (x, y, add = 0) => { const k = near(y), wx = (x - 160) / k, z = (180 - hz) / k * 2; return 0.47 + clamp((N(wx * 0.022, z * 0.02, seed + 1) - 0.5) * 0.74 + (N(wx * 0.11, z * 0.1, seed + 2) - 0.5) * 0.36 + add, -0.29, 0.24); };
    const px = (x, y, up, dn, add = 0) => {
      const k = near(y), len = 3 + Math.floor(k * 3), v = y + Math.floor(H(x, 1, seed) * 17), b = Math.floor(v / len), f = v - b * len, q = H(x, b, seed + 3);
      let t = tone(x, y, add) + (f === 0 ? 0.15 : f === len - 1 ? -0.13 : 0) * (0.5 + q) + (q - 0.5) * 0.2;
      if (!up) t += 0.24; if (!dn) t -= 0.36;
      return pk(pal, t, x, y);
    };
    px.tone = tone; return px;
  };
  // 草叢的顏色：長在亮草上用深一點的，長在暗草上用亮一點的
  const tuftPal = (pal, t) => (t > 0.56 ? [dk(pal[0], 0.06), pal[1], pal[1], pal[2], pal[3]] : t > 0.38 ? [pal[0], pal[1], pal[2], pal[4], pal[4]] : [pal[0], pal[1], pal[2], pal[3], pal[4]]);
  // 一塊踏腳石：不規則的石板，左上亮、前面看得到厚度
  const slab = (g, x, y, w, h, c, seed, snow) => {
    const pal = K().rampOf(c), N = K().vnoise, H = K().hash, cx = x + w / 2 - 0.5, cy = y + h / 2 - 0.5;
    const ins = (a, b) => Math.abs((a - cx) / (w / 2)) ** 2.8 + Math.abs((b - cy) / (h / 2)) ** 2.8 + (N(a * 0.42, b * 0.5, seed) - 0.5) * 0.5 < 1;
    for (let b = y - 1; b <= y + h + 3; b++) for (let a = x - 1; a <= x + w + 2; a++) {
      if (ins(a, b)) {
        let t = 0.66 - (a - cx) / w * 0.3 - (b - cy) / h * 0.2 + (N(a * 0.36, b * 0.6, seed + 3) - 0.5) * 0.6 + (H(a, b, seed) - 0.5) * 0.12;
        if (!ins(a, b - 1)) t += 0.3;
        r(g, a, b, 1, 1, K().pick(pal, t, a, b));
        if (snow && N(a * 0.3, b * 0.5, seed + 6) + (ins(a - 2, b - 1) ? 0 : 0.3) > 0.8) r(g, a, b, 1, 1, H(a, b, 2) > 0.4 ? '#f0f5fa' : '#d4e0ee');
      } else if (ins(a, b - 1) || ins(a, b - 2)) r(g, a, b, 1, 1, ins(a, b - 1) ? pal[1] : pal[0]);
      else if (ins(a - 1, b - 3)) r(g, a, b, 1, 1, 'rgba(24,16,12,0.26)');
    }
  };
  // 下雨天地上的水窪：映著灰亮的天，邊上一圈暗的濕泥
  const puddle = (g, cx, cy, rx, ry, sky, seed) => {
    const N = K().vnoise, a = rgb(dk(sky, 0.34)), b = rgb(sky), c = rgb(lt(sky, 0.34));
    paintPx(g, Math.max(0, cx - rx - 3), cy - ry - 2, Math.min(320, cx + rx + 4), Math.min(180, cy + ry + 3), (x, y, d, j) => {
      const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (N(x * 0.16, y * 0.3, seed) - 0.5) * 0.9;
      if (q > 1.3) return null;
      if (q > 1) return [d[j] * 0.72, d[j + 1] * 0.72, d[j + 2] * 0.78];
      const t = 0.5 + (cy - y) / ry * -0.24 + (N(x * 0.09, y * 0.6, seed + 1) - 0.5) * 0.9;
      return pk([a, a, b, b, c], t, x, y);
    });
  };
  // 掃到路邊堆起來的雪：圓圓的一堆，左上白、右下藍，右邊地上有影子
  const snowHeap = (g, cx, by, w, h, seed) => {
    const N = K().vnoise, H = K().hash; oval(g, cx + 2, by + 1, w / 2 + 1, Math.max(1, h * 0.24), 'rgba(84,110,160,0.4)');
    for (let x = R(cx - w / 2); x <= cx + w / 2; x++) {
      const u = (x - cx) / (w / 2), top = R(h * Math.pow(Math.max(0, 1 - u * u), 0.55) * (0.74 + N(x * 0.24, 1, seed) * 0.5));
      for (let k = 0; k <= top; k++) { const v = k / h; let t = 0.6 - u * 0.36 + v * 0.34 + (N(x * 0.3, k * 0.4, seed + 2) - 0.5) * 0.5; if (k === top) t = 0.98 - Math.max(0, u) * 0.34; if (k === 0) t -= 0.24; if (H(x, k, seed) > 0.95) t -= 0.2; r(g, x, by - k, 1, 1, K().pick(SNOWP, clamp(t, 0.04, 0.99), x, by - k)); }
    }
  };
  // 東西上面積的雪：沿著 x0～x1 一格一格厚薄不一
  const snowCap = (g, x0, x1, y, th, seed, bow = 0) => {
    for (let x = R(x0); x < x1; x++) { const u = (x - x0) / Math.max(1, x1 - x0 - 1) * 2 - 1, e = Math.min(1, (1 - Math.abs(u)) * 5), h = Math.max(1, R(th * (0.6 + K().vnoise(x * 0.4, 1, seed) * 0.8) * e)), yy = R(y + bow * u * u); r(g, x, yy - h + 1, 1, h, '#f4f8fc'); if (h > 1) r(g, x, yy, 1, 1, u > 0.4 ? '#b4c6de' : '#d6e2ef'); }
  };
  // 冬天的東西：draw(q) 先畫在一張空的小畫布上，朝上的邊都積一層雪，再貼到 g；[x0, y0, x1, y1] 是東西的範圍，th 是雪多厚
  let snowCv = null;
  const snowy = (g, on, x0, y0, x1, y1, th, draw) => {
    if (!on) { draw(g); return; }
    if (!snowCv) { snowCv = document.createElement('canvas'); snowCv.width = 320; snowCv.height = 180; }
    const q = snowCv.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, 320, 180); draw(q);
    x0 = Math.max(0, R(x0)); y0 = Math.max(0, R(y0)); x1 = Math.min(320, R(x1)); y1 = Math.min(180, R(y1));
    const w = x1 - x0, h = y1 - y0, d = q.getImageData(x0, y0, w, h).data, N = K().vnoise, solid = (x, y) => x >= 0 && x < w && y >= 0 && y < h && d[(y * w + x) * 4 + 3] > 200, top = [];
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (solid(x, y) && !solid(x, y - 1) && !solid(x, y - 2) && solid(x, y + 1) && solid(x, y + 2) && (solid(x - 1, y) || solid(x - 1, y - 1) || solid(x - 1, y + 1)) && (solid(x + 1, y) || solid(x + 1, y - 1) || solid(x + 1, y + 1))) top.push([x, y]);
    const bk = g.getImageData(x0, y0, w, h).data; g.drawImage(snowCv, 0, 0);
    for (const [x, y] of top) { const k = Math.max(1, R(th * (0.5 + N((x + x0) * 0.4, y * 0.3, 7) * 0.9))), e = !solid(x + 1, y) && !solid(x + 1, y + 1); r(g, x + x0, y + y0 - k + 1, 1, k + (th > 1.5 ? 1 : 0), '#f6fafd'); if (y - k >= 0 && !solid(x, y - k) && bk[((y - k) * w + x) * 4] > 200) r(g, x + x0, y + y0 - k, 1, 1, '#b3c5de');   // 後面也是白的，畫一條藍邊才看得出來
      r(g, x + x0, y + y0 + (th > 1.5 ? 2 : 1) - 1, 1, 1, e ? '#a9bdd8' : '#dbe6f1'); }
  };
  const SHADE = (snow) => (snow ? 'rgba(74,100,150,0.4)' : 'rgba(24,16,12,0.28)');   // 地上的影子：雪地上是藍的

  // ---------- 夜裡的光 ----------
  //  原本是整張蓋一層暗藍色，門窗的燈光看不出來。現在背景畫好的時候順便算兩張小圖，跟背景放在同一個快取裡，每一格只多貼這兩張：
  //   ・mul：每一點各自變成什麼顏色。空地偏冷藍、屋簷和樹底下更暗、月光照到的地方亮一點，燈火照到的地方幾乎不變暗、偏暖
  //   ・add：燈火多出來的暖光
  //  人畫好以後才蓋上去，所以站在燈下的人也會被照亮；天慢慢黑的時候照 darkA 慢慢加深
  //  sky 天空、far 遠山（畫的時候已經是夜裡的顏色，只再壓一點點；冬天的雪山是白的，要多壓）
  const AMB = {
    night: { sky: [0.97, 0.98, 1], far: [0.9, 0.93, 1], dark: [0.31, 0.375, 0.58], open: [0.45, 0.54, 0.77], moon: [0.65, 0.77, 0.97], sheen: [3, 8, 20] },
    snow: { sky: [0.97, 0.98, 1], far: [0.45, 0.53, 0.73], dark: [0.31, 0.36, 0.47], open: [0.44, 0.5, 0.61], moon: [0.65, 0.72, 0.83] },
    dusk: { sky: [1, 0.97, 0.96], far: [0.94, 0.86, 0.9], dark: [0.4, 0.32, 0.5], open: [0.68, 0.5, 0.55], moon: [0.98, 0.72, 0.58] },
    dawn: { sky: [0.96, 0.96, 1], far: [0.86, 0.86, 0.94], dark: [0.4, 0.42, 0.6], open: [0.6, 0.6, 0.76], moon: [0.84, 0.78, 0.84] },
  };
  const FIRE = [[1, 0.87, 0.66], [255, 150, 62]], JADE = [[0.8, 1, 0.94], [70, 210, 190]];   // 燈火照到的地方偏什麼顏色、多出來的光；六級仙樓是青玉燈
  // o.px 整張畫好的背景的像素；o.sky、o.hill 天空和遠山剛畫好時記下來的圖；o.tone(x, y) −1 暗處～1 月光（傍晚是夕陽）照到
  // o.L 光源：[種類, …]。'halo' x y 半徑 強度 顏色：燈火周圍；'pool' x y 橫 直 強度：地上的一圈光；
  //   'beam' x0 x1 y0 y1 往外張開多少 強度 格子：門窗照到地上的光；'streak' x y0 y1 半寬 強度：濕石板上一段一段的燈影；
  //   'self' x y 寬 高：自己會亮的地方不壓暗；'win' x y 寬 高 強度 半徑：窗，只有真的露出來的窗紙才亮，被樹、被前面的房子遮住的部分不會透出光
  const allPx = (g) => g.getImageData(0, 0, 320, 180).data;
  const lightMaps = (e, o) => {
    const night = isNight(e.min), wet = e.weather === 'rain' || e.weather === 'snow', A = AMB[night ? (e.season === 3 ? 'snow' : 'night') : isDusk(e.min) ? 'dusk' : 'dawn'], n = 320 * 180;
    const px = o.px, far = o.sky ? farMask(o.sky, o.hill, px) : null;
    const LI = [new Float32Array(n), new Float32Array(n)], self = new Uint8Array(n), N = K().vnoise;
    const put = (x, y, v, c) => { if (x >= 0 && x < 320 && y >= 0 && y < 180 && v > 0) LI[c === JADE ? 1 : 0][y * 320 + x] += v; };
    const paper = (x, y) => { const j = (y * 320 + x) * 4; return x >= 0 && x < 320 && px[j] > 224 && px[j + 1] > 130 && px[j] > px[j + 2] + 60; };
    for (let q of o.L) {
      if (q[0] === 'win') { const [, x0, y0, w, h, k, rad] = q; let c = 0, m = 0; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (paper(x, y)) { self[y * 320 + x] = 1; c++; } for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + h; y++) if ((x - x0) % 4 !== 3) m++; q = ['halo', x0 + w / 2, y0 + h / 2, rad, k * Math.min(1, c / m * 1.5)]; if (!c) continue; }
      if (q[0] === 'halo') { const [, cx, cy, rad, k, c] = q; for (let y = Math.ceil(cy - rad); y <= cy + rad; y++) for (let x = Math.ceil(cx - rad); x <= cx + rad; x++) { const d = Math.hypot(x - cx, y - cy) / rad; if (d < 1) put(x, y, (1 - d) * (1 - d * 0.6) * k, c); } }
      else if (q[0] === 'pool') { const [, cx, cy, rx, ry, k, c] = q; for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 1) put(x, y, (1 - d) * k, c); } }
      else if (q[0] === 'beam') {
        const [, x0, x1, y0, y1, sp, k, bars, c] = q;
        for (let y = y0; y < y1; y++) { const u = (y - y0) / (y1 - y0), a = x0 - sp * u, b = x1 + sp * u, soft = 1.5 + u * 5;
          for (let x = Math.floor(a - soft); x <= b + soft; x++) { let v = clamp((x - a) / soft + 0.5, 0, 1) * clamp((b - x) / soft + 0.5, 0, 1) * (1 - u * u) * k; if (bars) { const s = (x - a) / (b - a) * bars; if (Math.abs(s - Math.round(s)) * (b - a) / bars < 0.6 + u * 0.4) v *= 0.62; } put(x, y, v, c); } }
      } else if (q[0] === 'streak') { const [, cx, y0, y1, w, k, c] = q; for (let y = y0; y < y1; y++) { const u = (y - y0) / (y1 - y0), b = px01(R(cx), y >> 1, 5); if (b < 0.3 + u * 0.3) continue; const o1 = Math.round((b - 0.6) * 5), ww = w * (0.7 + b * 0.5); for (let x = R(cx - ww); x <= cx + ww; x++) put(x + o1, y, (1 - u) * k * b, c); }
      } else { const [, x0, y0, w, h] = q; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && x < 320 && y >= 0 && y < 180) self[y * 320 + x] = 1; }
    }
    const make = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; return c; };
    const mul = make(), add = make(), mg = mul.getContext('2d'), ag = add.getContext('2d'), mi = mg.createImageData(320, 180), ai = ag.createImageData(320, 180), M = mi.data, D = ai.data;
    const sky = night && wet ? A.sky.map((v, k) => v * [0.66, 0.69, 0.78][k]) : A.sky;                 // 下雨下雪的夜空灰灰的，壓暗一點
    const LV = []; for (let s = 0; s < 7; s++) { const u = s / 6; LV.push([0, 1, 2].map((k) => (u < 0.5 ? A.dark[k] + (A.open[k] - A.dark[k]) * u * 2 : A.open[k] + (A.moon[k] - A.open[k]) * (u * 2 - 1)))); }
    for (let y = 0, i = 0; y < 180; y++) for (let x = 0; x < 320; x++, i++) {
      const th = (BAYER4[y & 3][x & 3] + 0.5) / 16, j = i * 4, q = far ? far[i] : 0; let a = q === 1 ? sky : A.far, m = 0;
      if (!q) { let t = o.tone ? o.tone(x, y) : 0; if (wet && t > 0) t *= 0.35; t += (N(x * 0.05, y * 0.09, 77) - 0.5) * 0.36; const s = clamp(Math.floor((t + 1) * 3 + th), 0, 6); a = LV[s]; m = A.sheen ? s / 6 : 0; }   // 七階：暗處 → 空地 → 月光
      const f = Math.floor(LI[0][i] * 9 + th) / 9, d = Math.floor(LI[1][i] * 9 + th) / 9, w = Math.min(1, f + d), c = d > f ? JADE : FIRE;
      for (let k = 0; k < 3; k++) { M[j + k] = self[i] ? 255 : (a[k] + (Math.max(a[k], c[0][k]) - a[k]) * w) * 255; D[j + k] = c[1][k] * Math.min(self[i] ? 0.1 : 0.22, (f + d) * 0.17) + (m && !self[i] ? A.sheen[k] * m * (1 - w) : 0); }
      M[j + 3] = 255; D[j + 3] = 255;
    }
    mg.putImageData(mi, 0, 0); ag.putImageData(ai, 0, 0);
    return { mul, add };
  };
  // 跟天空畫好、遠山畫好時記下來的圖比一比：1 是天空，2 是遠山，0 是後來畫的東西
  const farMask = (sky, hill, b) => {
    const h = hill.data, k = sky.data, m = new Uint8Array(320 * 180), eq = (p, j) => p[j] === b[j] && p[j + 1] === b[j + 1] && p[j + 2] === b[j + 2] && p[j + 3] > 0;
    for (let i = 0, j = 0; i < m.length; i++, j += 4) if (eq(h, j)) m[i] = eq(k, j) ? 1 : 2;
    return m;
  };
  // 畫好以後還看得到的燈（燈芯那幾格是亮的）：街坊的燈籠有的被客棧或樹遮住，就不用算它的光；px 是整張圖的像素
  const lampsSeen = (px, lamps) => lamps.filter((q) => { for (let y = R(q.y) - 1; y < R(q.y) + 2; y++) for (let x = Math.max(0, R(q.x) - 1); x < R(q.x) + 2 && x < 320; x++) { const j = (y * 320 + x) * 4; if (px[j] > 240 && px[j + 1] > 214) return true; } return false; });
  const lightFx = (g, e, night) => {
    const a = Math.max(darkA(e.min) / 0.42, isDusk(e.min) && !isNight(e.min) ? 0.36 : 0);   // 傍晚一開始就有夕陽的顏色，天黑以後越來越深
    if (a <= 0 || !night) return;
    g.save();
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.drawImage(night.mul, 0, 0);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a * 1.25) * (0.94 + 0.06 * Math.sin(T() * 2.3) * Math.sin(T() * 3.7)); g.drawImage(night.add, 0, 0);
    g.restore();
  };

  // ---------- 背景快取 ----------
  const cache = {};
  const bg = (name, key, paint) => {
    let c = cache[name];
    if (!c) { c = cache[name] = { cv: document.createElement('canvas'), key: null, meta: {} }; c.cv.width = 320; c.cv.height = 180; }
    if (c.key !== key) { const g = c.cv.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 320, 180); c.meta = paint(g) || {}; c.key = key; c.out = null; }
    return c;
  };
  const envKey = (e) => [e.lv, e.season, e.weather, sceneSkyColor(e.min), isDusk(e.min) ? 1 : 0, isNight(e.min) ? 1 : 0, isLate(e.min) ? 1 : 0, e.half ? 1 : 0, e.dec || '', e.peach || '', e.wet ? 1 : 0].join('|');   // v201：dec 是門前、後院的裝潢等級（Yard201.key）
  // 後院的老桃樹：青苗醒來以前、醒來的那一天都還是枯的（作者 2026-12-30：跟初見的那張圖一樣），隔天開始枝頭冒新葉，過四天才長滿；
  //   青苗的第三段羈絆那一晚才第一次開花（開十天），以後每年春天都開
  const miaoDays = () => { const c = G.companions && G.companions.miao; return c && Number.isFinite(c.joinedDay) ? G.day - c.joinedDay : Infinity; };
  const peach = () => {
    const c = G.companions && G.companions.miao, s = State.season(), n = miaoDays();
    if (!c || (n <= 0 && !(c.bonds >= 3))) return s === 3 ? '' : 'dry';
    if (n < 5 && s !== 3 && !(c.bonds >= 3)) return 'sprout';
    if (!(c.bonds >= 3)) return s === 0 ? 'plain' : '';
    return s === 0 || (Number.isFinite(c.bondDay) && G.day >= c.bondDay && G.day - c.bondDay < 10) ? 'blossom' : '';
  };
  const env = (opts) => {
    const live = !opts.idleWorkers && !!(Sim.active || Sim.finished);
    const wx = Stage140.S.on && (Stage140.S.scene === 'front' || Stage140.S.scene === 'rest') && Fest197.on('wx');   // v197：那一段劇情寫了下雪，門口就下雪；v198：後院也一樣
    return { live, min: opts.min != null ? opts.min : Sim.t, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: wx || G.weather || 'sunny', half: !!(Stage140.S.on && Fest197.on('half')), dec: Yard201.key(), peach: peach(), wet: State.season() !== 3 && miaoDays() === 0 };   // wet：青苗醒來的那天早上，一夜春雨剛停，後院地上還有水窪
  };
  // 現實時間的倍率：營業中跟著倍速走，暫停就停
  const pace = (e) => (e.live && Sim.active && !Sim.finished ? (Sim.paused ? 0 : (Sim.speed || 1)) : 1);

  // ---------- 門面規格（門前、後院的牆共用） ----------
  const GY = 134, DX = 160;
  const FAC = [null,
    { w: 112, h1: 42, n1: 13, roof: 'thatch', wall: '#b89464', beam: '#644226', door: 20, dh: 24 },
    { w: 138, h1: 44, n1: 11, roof: 'tile',   wall: '#d8c6a4', beam: '#784828', door: 22, dh: 26 },
    { w: 168, h1: 46, n1: 11, roof: 'tile',   wall: '#e0cfa8', beam: '#8e3024', door: 26, dh: 28 },
    { w: 184, h1: 46, n1: 12, h2: 24, n2: 11, roof: 'tile',   wall: '#e6d5b2', beam: '#922c22', door: 28, dh: 28 },
    { w: 204, h1: 48, n1: 12, h2: 26, n2: 12, roof: 'tile', gold: true, wall: '#ecdbb6', beam: '#a62c20', door: 30, dh: 30 },
    { w: 212, h1: 48, n1: 12, h2: 24, n2: 10, h3: 14, n3: 11, roof: 'jade', gold: true, wall: '#f4ecd8', beam: '#b23828', door: 30, dh: 30 },
  ];
  const ROOF = {
    thatch: ['#685028', '#9c7e42', '#c4a45a', '#dfc074'],
    tile:   ['#242028', '#3e3640', '#584e58', '#786c74'],
    jade:   ['#16444a', '#246e72', '#3aa09a', '#74d6c4'],
  };

  // 精緻古建屋頂（v183 重畫瓦頂：一壟一壟的筒瓦、簷角慢慢翹起來和飛簷接成一條、雪積在瓦上不超出屋頂）
  const roof = (g, cx, y, w, n, kind, gold, ornate = false, snow = false) => {
    cx = R(cx); y = R(y); w = R(w); n = R(n);
    const pal = ROOF[kind];
    if (kind === 'thatch') {
      // 茅草頂：一束一束往下梳、分三層，參差的垂簷與壓脊木桿
      for (let k = 0; k < n; k++) {
        const cw = R(w - k * 5.2), lx = cx - (cw >> 1), py = y - k, lay = k % 5;
        r(g, lx, py, cw, 1, k === 0 ? pal[0] : pal[2]);
        if (k) for (let vx = lx; vx < lx + cw; vx++) {
          const u = (vx - cx) / Math.max(1, cw / 2), sx = R(cx + u * w / 2), v = px01(sx, 0, 3) * 0.7 + px01(sx, k >> 1, 4) * 0.3;
          const q = v > 0.72 ? 3 : v < 0.26 ? 0 : v < 0.46 ? 1 : 2;
          r(g, vx, py, 1, 1, lay === 0 ? pal[Math.max(0, q - 1)] : lay === 1 && q < 3 ? pal[q + (v > 0.4 ? 1 : 0)] : pal[q]);
        }
      }
      const lx0 = cx - (w >> 1);
      for (let vx = lx0; vx < lx0 + w; vx++) { const d = 1 + R(px01(vx, 1, 8) * 2); r(g, vx, y + 1, 1, d, px01(vx, 2, 8) > 0.5 ? pal[1] : pal[0]); }
      const tw = R(w - (n - 1) * 5.2);
      r(g, cx - (tw >> 1) - 1, y - n, tw + 2, 2, '#5c4224');
      r(g, cx - (tw >> 1), y - n, tw, 1, '#846238');
      if (snow) snowCap(g, cx - (tw >> 1), cx + (tw >> 1), y - n, 2, 5);
      for (let vx = cx - (tw >> 1) + 4; vx < cx + (tw >> 1) - 3; vx += 8) r(g, vx, y - n - 1, 2, 3, '#c8a660');
      if (snow) for (let k = 2; k < n; k++) { const cw = R(w - k * 5.2), t = k / (n - 1); for (let vx = cx - (cw >> 1); vx < cx - (cw >> 1) + cw; vx++) { const b = 0.4 + (K().vnoise(vx * 0.09, 2, 6) - 0.5) * 0.7; if (t > b) r(g, vx, y - k, 1, 1, t - b < 0.1 ? '#b6c8de' : px01(vx, k, 6) > 0.2 ? '#f6fafd' : '#dbe6f1'); } }
      r(g, cx - (w >> 1) + 4, y + 3, w - 8, 1, 'rgba(24,14,8,0.28)');
      return;
    }
    const lift = ornate ? 4 : w > 60 ? 2 : 1, reach = ornate ? 26 : w > 60 ? 16 : 7, half = w >> 1;
    const up = (dx) => { const a = Math.max(0, Math.abs(dx) - (half - reach)) / reach; return R(a * a * lift); };
    const edge = gold ? '#d8b050' : pal[3], edgeD = gold ? '#8e6420' : pal[0], hiC = mix(pal[3], '#ffffff', 0.12);
    for (let dx = -half; dx < half; dx++) {
      const x = cx + dx, u = up(dx), m = ((dx % 4) + 4) % 4;
      for (let k = 0; k < n; k++) {
        const t = k / Math.max(1, n - 1), hw = half - R(Math.pow(t, 0.88) * (n - 1) * 2.15);
        if (dx < -hw || dx >= hw) break;
        const py = y - k - R(u * (1 - t)), row = k % 3;
        // 筒瓦：亮脊、受光面、瓦溝、背光面，越往上越亮；每三排一道瓦縫
        let c = m === 0 ? (t > 0.45 ? pal[3] : mix(pal[2], pal[3], 0.4)) : m === 1 ? pal[2] : m === 2 ? pal[0] : pal[1];
        if (m < 2 && row === 2) c = m ? pal[1] : pal[2];
        if (k === n - 2 && m === 0) c = hiC;
        if (k <= 1) c = k ? mix(pal[0], pal[1], m === 0 ? 0.9 : 0.3) : pal[0];
        r(g, x, py, 1, 1, c);
        if (snow) { const b = 0.36 + (K().vnoise(x * 0.12, y * 0.2, 6) - 0.5) * 0.6 + (m === 2 ? 0.08 : 0); if (t > b) r(g, x, py, 1, 1, t - b < 1.2 / n ? (m === 2 ? '#8fa5c6' : '#b6c8de') : m === 2 ? '#c6d5e8' : m === 3 ? '#e0eaf4' : '#f6fafd'); }   // v235：雪從屋脊往下蓋，下緣一高一低，瓦溝那一格偏藍
        if (dx === -hw && k > 1) r(g, x, py, 2, 1, gold ? '#c89a3c' : pal[2]);           // 垂脊
        if (dx === hw - 1 && k > 1) r(g, x - 1, py, 2, 1, gold ? '#a47828' : pal[1]);
      }
      // 瓦當滴水：一明一暗排成一條，跟著簷角翹
      r(g, x, y - u, 1, 1, m < 2 ? edge : edgeD);
      if (m === 0) r(g, x, y - u + 1, 1, 1, edge); else if (m === 1) r(g, x, y - u + 1, 1, 1, edgeD);
      if (snow) { r(g, x, y - u - 1, 1, 1, m === 2 ? '#c6d5e8' : '#f2f7fb'); if (px01(x, y, 9) > 0.94) r(g, x, y - u + 1, 1, 2 + R(px01(x, y, 10) * 2), '#d4e6f6'); }   // 簷口的雪和冰柱
    }
    // 正脊
    const tw = Math.max(12, w - R((n - 1) * 2.15) * 2), tx = cx - (tw >> 1);
    r(g, tx - 1, y - n, tw + 2, 2, gold ? '#a87828' : pal[0]);
    r(g, tx, y - n - 1, tw, 2, gold ? '#e0b44c' : pal[1]);
    r(g, tx, y - n - 1, tw, 1, snow ? '#f4f8fc' : gold ? '#f8dc80' : pal[3]);
    if (ornate) {
      for (const s of [-1, 1]) {   // 兩端鴟吻
        const kx = s < 0 ? tx - 2 : tx + tw - 1, a = gold ? '#e0b44c' : pal[2], b = gold ? '#fff0a4' : pal[3];
        r(g, kx, y - n - 4, 3, 4, a); r(g, kx + (s < 0 ? 0 : 2), y - n - 5, 1, 2, a); r(g, kx + 1, y - n - 4, 1, 2, b); r(g, kx + (s < 0 ? -1 : 3), y - n - 5, 1, 1, b);
      }
      if (gold) { r(g, cx - 3, y - n - 2, 7, 1, '#c89230'); r(g, cx - 1, y - n - 4, 3, 3, '#f4d268'); r(g, cx, y - n - 6, 1, 3, '#fff4b8'); }
    }
    // 飛簷翹角：接著簷口往外、往上收成一個尖
    for (const s of [-1, 1]) {
      const ex = cx + s * half - (s > 0 ? 1 : 0), by = y - lift, L = ornate ? [[1, 0, 2], [2, -1, 2], [3, -2, 2], [4, -3, 2], [5, -5, 2], [5, -6, 1]] : w > 60 ? [[1, 0, 2], [2, -1, 2], [3, -2, 1]] : [[1, -1, 2]];
      L.forEach((q, i) => { r(g, ex + s * q[0], by + q[1], 1, q[2], i > 3 && gold ? '#fff0a4' : i > 1 ? edge : pal[2]); });
    }
    // 簷下陰影
    r(g, cx - half + reach - 2, y + 2, w - reach * 2 + 4, 1, 'rgba(24,14,10,0.34)');
    if (w > 60) r(g, cx - half + 12, y + 3, w - 24, 1, 'rgba(24,14,10,0.16)');
  };

  // 雕花木格窗（深外框＋暖宣紙＋細窗欞＋窗台＋簷影）
  const lattice = (g, x, y, w, h, lit, fancy = false) => {
    x = R(x); y = R(y); w = R(w); h = R(h);
    // 外框與底影
    r(g, x - 1, y - 1, w + 2, h + 2, '#3c2214');
    r(g, x - 2, y + h + 1, w + 4, 1, '#5c3822'); // 窗台
    r(g, x - 1, y + h + 2, w + 2, 1, 'rgba(24,14,10,0.22)');
    // 窗紙底色（黃昏／夜間點燈時帶由內往外的暖色層次）
    const paper = lit ? '#ffdc86' : '#efe2c2';
    const paperTop = lit ? '#f2b858' : '#d8c8a6';
    const paperCore = lit ? '#fff2b8' : '#f8f0d8';
    r(g, x, y, w, h, paper);
    r(g, x, y, w, 2, paperTop);
    if (w >= 8 && h >= 6) r(g, x + 2, y + 2, w - 4, h - 4, paperCore);
    // 窗欞
    const mull = '#784c2e';
    for (let vx = x + 3; vx < x + w - 1; vx += 4) r(g, vx, y, 1, h, mull);
    const midY = y + (h >> 1);
    r(g, x, midY, w, 1, mull);
    if (fancy && h >= 10) {
      r(g, x, y + 2, w, 1, mull);
      r(g, x, y + h - 3, w, 1, mull);
      // 菱形／回紋窗心點綴
      const cx = x + (w >> 1);
      r(g, cx - 1, midY - 1, 3, 3, '#5c341e');
      r(g, cx, midY, 1, 1, lit ? '#fff4b8' : '#e6d4ae');
    }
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
      const from = () => (view === 'rest' && Math.random() < 0.6 ? { x: 262 + Math.random() * 44, y: 44 + Math.random() * 30 } : null);
      const dense = view === 'rest' ? 1.4 : 1;
      if ((view === 'rest' ? e.peach === 'blossom' : e.season === 0) && ch(1.1 * dense)) S.leaf(add, Amb45.PETAL, from());
      else if (view === 'rest' && e.season === 0 && ch(0.4)) S.leaf(add, Amb45.LEAF[1], from());
      if (e.season === 1 && ch(0.3)) S.leaf(add, Amb45.LEAF[1], from());
      if (e.season === 2 && ch(1.9 * dense)) S.leaf(add, Amb45.LEAF[2], from());
      if (e.season === 3 && e.weather !== 'snow' && ch(0.9)) S.snow(add, { slow: true });
      if (!wet && day && view !== 'rest' && ch(0.1)) S.bird(add);
      if (!wet && day && e.season <= 1 && view !== 'front' && ch(view === 'farm' ? 0.5 : 0.25)) S.bfly(add, view === 'farm' ? 76 : 92, 86);
      if (e.season === 1 && h >= 17.5 && !wet && ch(1.2)) S.fly(add, '#e0ff70', { y0: 70, h: 100 });
      if (h < 9 && !wet && ch(0.3)) S.mist(add, '#eef4f8', 0.07, view === 'rest' ? 112 : 104, 172);
      if (h >= 19 && !wet && ch(0.2)) S.mist(add, '#c8d0e0', 0.05, 122, 172);
      for (const q of P) { q.t += d; q.x += q.vx * d; q.y += q.vy * d; }
      this.parts = P.filter(q => q.t < q.life && q.y < 190 && q.x > -220 && q.x < 345);
    },
    draw(g, fly) { for (const q of this.parts) if ((q.k === 'fly') === !!fly) Amb45.drawPart(g, q, q.t / q.life); g.globalAlpha = 1; },   // fly：螢火蟲自己會亮，夜色蓋上去以後才畫
  };
  // 樹梢被風吹動：亮著的葉子輪流閃一下、挪一格（tr 是 tree／guestPine 傳回來的）
  const rustle = (g, tr, e) => {
    if (!tr || !tr.pts.length) return;
    const t = T(), wind = e.weather === 'sunny' ? 1.3 : 2.4;
    for (let i = 0; i < 9; i++) {
      const q = tr.pts[hash('r' + i + ':' + Math.floor(t * wind + i * 0.37)) % tr.pts.length];
      r(g, q[0] + (i & 1), q[1], 1 + (i % 2), 1, tr.hi[i % 3]);
    }
  };

  // ============================================================
  //  一、門前（一級～六級門面＋街景＋踢館擂台）
  // ============================================================
  const LANE = GY + 20;   // 街上走的那一條線

  // 繪製一層樓的牆體、木柱、柱礎、斗拱、窗與欄杆
  const storey = (g, x0, y0, w, h, F, o) => {
    x0 = R(x0); y0 = R(y0); w = R(w); h = R(h);
    // 牆面基底＋微妙粉牆紋理
    r(g, x0, y0, w, h, F.wall);
    // 頂部額枋與簷影
    r(g, x0, y0, w, 2, dk(F.wall, 0.24));
    r(g, x0, y0 + 2, w, 1, dk(F.wall, 0.1));
    // 石砌牆腳（青磚勒腳）
    const plinthH = o.upper ? 2 : 5;
    const plinthCol = o.lv >= 4 ? '#9e9a8e' : dk(F.wall, 0.24);
    r(g, x0, y0 + h - plinthH, w, plinthH, plinthCol);
    r(g, x0, y0 + h - plinthH, w, 1, lt(plinthCol, 0.18));
    if (!o.upper) {
      for (let bx = x0 + 6; bx < x0 + w - 2; bx += 10) r(g, bx, y0 + h - plinthH + 1, 1, plinthH - 1, dk(plinthCol, 0.22));
    }

    // 一級簡陋木板牆（木紋、接縫、橫撐木）
    if (o.plank) {
      for (let x = x0 + 5; x < x0 + w - 1; x += 6) {
        r(g, x, y0 + 1, 1, h - plinthH - 1, dk(F.wall, 0.18));
        r(g, x + 1, y0 + 2, 1, h - plinthH - 2, lt(F.wall, 0.08));
      }
      // 木板斑駁節理與腰枋
      r(g, x0 + 2, y0 + R(h * 0.58), w - 4, 2, dk(F.beam, 0.05));
      r(g, x0 + 2, y0 + R(h * 0.58), w - 4, 1, lt(F.beam, 0.18));
      // 兩端木角柱
      for (const px of [x0, x0 + w - 4]) {
        r(g, px, y0, 4, h, F.beam);
        r(g, px, y0, 1, h, lt(F.beam, 0.24));
        r(g, px + 3, y0, 1, h, dk(F.beam, 0.3));
      }
      return;
    }

    // 牆面灰泥微點紋理
    for (let vy = y0 + 5; vy < y0 + h - plinthH - 2; vy += 4) {
      for (let vx = x0 + 5 + ((vy * 7) % 11); vx < x0 + w - 4; vx += 17) {
        r(g, vx, vy, 2, 1, ((vx + vy) & 1) ? dk(F.wall, 0.06) : lt(F.wall, 0.06));
      }
    }

    // 橫向額枋（樑木）
    r(g, x0, y0 + 1, w, 2, F.beam);
    r(g, x0, y0 + 3, w, 1, dk(F.beam, 0.32));
    if (o.lv >= 5) r(g, x0 + 2, y0 + 2, w - 4, 1, '#e8be50');

    let bays = Math.max(3, R(w / 28)); if (bays % 2 === 0) bays++;
    const bw = w / bays, mid = (bays - 1) / 2;

    // 窗戶先畫，柱子壓在兩側
    for (let i = 0; i < bays; i++) {
      if (o.door && i === mid) continue;
      const wx = R(x0 + i * bw + 5), ww = Math.max(8, R(bw - 9));
      const wh = o.rail ? Math.min(12, h - 11) : o.upper ? Math.min(10, Math.max(6, h - 7)) : Math.min(14, h - 14);
      const wy = y0 + (o.rail ? 4 : o.upper ? 4 : 8);
      const on = o.lit && (!o.late || px01(i, R(y0), 5) > 0.66);              // v235：夜深了只剩幾扇窗還亮著
      lattice(g, wx, wy, ww, wh, on, o.lv >= 4 && wh >= 10);
      if (on && o.win) o.win.push([wx, wy, ww, wh, o.upper ? 0 : 1]);
      // 窗下木裙板（三級以上）
      if (!o.rail && o.lv >= 2 && h >= 36) {
        const sy = wy + wh + 3, sh = y0 + h - plinthH - sy - 1;
        if (sh >= 5) {
          const pc = o.lv >= 5 ? '#8e4a30' : o.lv >= 3 ? '#8c5a3a' : '#9a704a', pw = ww + 2, mid2 = wx - 1 + (pw >> 1);
          r(g, wx - 1, sy, pw, sh, dk(pc, 0.3));
          for (const [ax, aw] of [[wx, mid2 - wx], [mid2 + 1, wx + ww - mid2 - 1]]) {
            r(g, ax, sy + 1, aw, sh - 2, pc); r(g, ax, sy + 1, aw, 1, lt(pc, 0.18));
            if (aw >= 5 && sh >= 9) { r(g, ax + 1, sy + 3, aw - 2, sh - 6, dk(pc, 0.16)); r(g, ax + 1, sy + sh - 4, aw - 2, 1, lt(pc, 0.12)); if (o.lv >= 5) r(g, ax + (aw >> 1), sy + (sh >> 1), 1, 1, '#e8be50'); }
          }
        }
      }
    }

    // 立柱（受光高光＋本體＋背光暗邊＋石柱礎＋斗拱雀替）
    for (let i = 0; i <= bays; i++) {
      const px = i === bays ? x0 + w - 4 : R(x0 + i * bw);
      const pw = i === 0 || i === bays ? 4 : 3;
      r(g, px, y0, pw, h, F.beam);
      r(g, px, y0, 1, h, lt(F.beam, 0.28));
      r(g, px + pw - 1, y0, 1, h, dk(F.beam, 0.32));
      // 柱礎（一樓）
      if (!o.upper) {
        r(g, px - 1, y0 + h - 4, pw + 2, 4, '#88847c');
        r(g, px - 1, y0 + h - 4, pw + 2, 1, '#c4c0b4');
      }
      // 斗拱／雀替（三級起）
      if (o.lv >= 3) {
        const dc = o.lv >= 5 ? '#e8be50' : lt(F.beam, 0.18);
        if (i > 0) { r(g, px - 2, y0 + 3, 2, 2, dc); r(g, px - 1, y0 + 5, 1, 1, dk(F.beam, 0.25)); }
        if (i < bays) { r(g, px + pw, y0 + 3, 2, 2, dc); r(g, px + pw, y0 + 5, 1, 1, dk(F.beam, 0.25)); }
      }
    }

    // 二樓美人靠／雕花欄杆
    if (o.rail) {
      const ry = y0 + h - 7;
      r(g, x0, ry, w, 1, lt(F.beam, 0.25));
      r(g, x0, ry + 1, w, 1, F.beam);
      r(g, x0, ry + 4, w, 1, dk(F.beam, 0.2));
      for (let x = x0 + 3; x < x0 + w - 2; x += 4) {
        r(g, x, ry + 1, 1, 4, F.beam);
        if (o.lv >= 5 && (x % 8 === 3)) r(g, x + 1, ry + 2, 2, 1, '#e8be50');
      }
    }
    return { bays, bw, mid };
  };

  // 匾額（書法像素筆劃「雲來客棧」風格＋雲紋框角＋漆木質地）
  const PLAQUE_GLYPHS = [
    ['.#######.', '....#....', '#########', '#.#.#.#.#', '....#....', '..#####..', '#########', '...#..#..', '.#######.'], // 雲
    ['....#....', '#########', '..#.#.#..', '.#.###.#.', '....#....', '...###...', '..#.#.#..', '.#..#..#.', '#...#...#'], // 來
    ['....#....', '#########', '#..#....#', '..#####..', '.#.#.#...', '...###...', '###...###', '..#####..', '..#####..'], // 客
    ['..#..#.#.', '..#.#####', '####.#.#.', '..#..##.#', '.###.....', '#.#..#.#.', '#.#.#####', '..#..##.#', '..#.##.##'], // 棧
  ];
  const plaque = (g, cx, y, w, h, lv) => {
    cx = R(cx); y = R(y); w = R(w); h = R(h);
    const lx = cx - (w >> 1);
    const wood = lv === 1;
    // 背後投影
    r(g, lx + 1, y + 1, w, h, 'rgba(20,10,6,0.38)');
    // 匾身
    r(g, lx, y, w, h, wood ? '#6e4628' : '#1e100a');
    if (wood) {
      r(g, lx, y, w, 1, '#8c5e3a');
      r(g, lx, y + h - 1, w, 1, '#442814');
      r(g, lx, y, 1, h, '#8c5e3a');
      r(g, lx + w - 1, y, 1, h, '#442814');
    } else {
      const gold = lv >= 4 ? '#f2cc5c' : '#d8aa4a';
      const goldD = '#9c7224';
      r(g, lx, y, w, 1, gold); r(g, lx, y + h - 1, w, 1, goldD);
      r(g, lx, y, 1, h, gold); r(g, lx + w - 1, y, 1, h, goldD);
      if (lv >= 4) {
        // 內層金線與雲頭角飾
        r(g, lx + 1, y + 1, 2, 1, gold); r(g, lx + w - 3, y + 1, 2, 1, gold);
        r(g, lx + 1, y + h - 2, 2, 1, gold); r(g, lx + w - 3, y + h - 2, 2, 1, gold);
        // 懸掛金耳
        r(g, lx + 5, y - 1, 2, 1, gold); r(g, lx + w - 7, y - 1, 2, 1, gold);
      }
      if (lv >= 5) {
        // 兩側紅綢彩帶結
        r(g, lx - 1, y + 1, 1, 4, '#c82c22'); r(g, lx + w, y + 1, 1, 4, '#c82c22');
      }
    }
    // 四字像素筆劃
    const n = 4, gw = 9, gap = Math.max(2, Math.floor((w - 6 - n * gw) / (n - 1)));
    const totalW = n * gw + (n - 1) * gap;
    const sx = R(cx - totalW / 2), sy = y + R((h - 9) / 2);
    const ink = wood ? '#f0d8a0' : lv >= 5 ? '#ffe074' : '#f0c858';
    for (let k = 0; k < n; k++) {
      const gl = PLAQUE_GLYPHS[k];
      for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) {
        if (gl[a][b] === '#') r(g, sx + k * (gw + gap) + b, sy + a, 1, 1, ink);
      }
    }
  };

  // 兩旁古鎮街坊民居（斑駁粉牆、黛瓦、馬頭山牆、木角柱、格子窗、木板門、簷燈、條石牆腳）
  //  v235：亂數每一戶固定抽三次，白天和夜裡的房子才會一樣（原本點燈時多抽兩次，天一黑整條街的房子就換了樣子）
  const sideHouse = (g, Rn, x, w, h, s, lit, season, meta) => {
    x = R(x); w = R(w); h = R(h);
    const P = K(), snow = season === 3, top = GY - h, q1 = Rn(), q2 = Rn(), q3 = Rn(), sd = (x + 40) * 3 + w, wall = mix(['#ddd0b8', '#d3c4a8', '#cbbfae'][Math.floor(px01(sd, 1) * 3)], s.hill, 0.12), wallLo = dk(wall, 0.2);
    P.plaster(g, x, top, x + w, GY - 4, wall, { seed: sd, eave: 6, damp: 5, dampC: mix(wall, '#6c7860', 0.55), brick: px01(sd, 2) > 0.5 ? '#9c7862' : null });
    r(g, x, GY - 5, w, 5, '#7e7a72'); for (let a = 0, i = 0; a < w; i++) { const b = 5 + Math.floor(px01(sd, i + 5) * 5), c = ['#8e8a80', '#9c978c', '#837f77'][Math.floor(px01(sd, i + 30) * 3)]; r(g, x + a, GY - 5, Math.min(b - 1, w - a), 5, c); r(g, x + a, GY - 5, Math.min(b - 1, w - a), 1, lt(c, 0.24)); r(g, x + a, GY - 1, Math.min(b - 1, w - a), 1, dk(c, 0.26)); if (!snow && px01(sd, i + 60) > 0.62) r(g, x + a, GY - 2, 2, 1, '#5f7c4a'); a += b; }
    // 木角柱、額枋
    r(g, x, top + 2, 2, h - 7, '#5a3a24'); r(g, x, top + 2, 1, h - 7, '#7e573a'); r(g, x + w - 2, top + 2, 2, h - 7, '#3e2616');
    r(g, x, top + 1, w, 2, '#624028'); r(g, x, top + 3, w, 1, 'rgba(30,18,14,0.34)');
    if (q1 < 0.58) {   // 馬頭牆
      r(g, x - 1, top - 5, 4, 6, wall); r(g, x - 2, top - 6, 5, 2, '#3a343c'); r(g, x + 1, top - 8, 3, 3, wall); r(g, x, top - 9, 4, 1, '#584e58');
      r(g, x + w - 3, top - 5, 4, 6, wallLo); r(g, x + w - 3, top - 6, 5, 2, '#3a343c');
      if (snow) { r(g, x - 2, top - 7, 4, 1, '#f4f8fc'); r(g, x, top - 10, 4, 1, '#f4f8fc'); r(g, x + w - 3, top - 7, 5, 1, '#f4f8fc'); }
    }
    roof(g, x + w / 2, top, w + 10, 7, 'tile', false, false, snow);
    const ww = Math.min(12, w - 12), on = lit && q2 < 0.72;
    if (ww >= 6) {
      lattice(g, x + 5, top + 8, ww, 8, on, false); if (snow) snowCap(g, x + 3, x + 7 + ww, top + 17, 1, sd); if (on) meta.win.push([x + 5, top + 8, ww, 8, 0]);
      const y = top + 19;                                                     // 窗下：竹簍、陶甕、柴，每一戶不一樣
      if (y < GY - 5) { const k = Math.floor(px01(sd, 9) * 4), a = x + 6; if (k === 0) { r(g, a, GY - 7, 6, 7, '#8a6a3c'); r(g, a, GY - 7, 2, 7, '#b08c54'); r(g, a - 1, GY - 8, 8, 1, '#c8a868'); for (let j = 1; j < 6; j += 2) r(g, a, GY - 7 + j, 6, 1, '#6c4e2a'); } else if (k === 1) { r(g, a + 1, GY - 8, 6, 8, '#6a4434'); r(g, a + 1, GY - 7, 2, 5, '#96664c'); r(g, a + 6, GY - 7, 1, 6, '#442a20'); r(g, a + 2, GY - 9, 4, 2, '#a83a28'); } else if (k === 2) for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { r(g, a + i * 3 + j, GY - 3 - j * 3, 3, 3, '#5a3c22'); r(g, a + i * 3 + j, GY - 3 - j * 3, 2, 2, '#c09458'); } }
    }
    if (w > 28) {
      const dx = x + w - 15;
      r(g, dx - 1, GY - 17, 11, 17, '#3a2214'); r(g, dx - 1, GY - 17, 11, 1, '#6e4a2c');
      for (let a = 0; a < 9; a++) for (let b = 1; b < 16; b++) { const f = a % 4 === 0 || a === 8; r(g, dx + a, GY - 16 + b - 1, 1, 1, f ? '#34200f' : px01(dx + a, b >> 1, 3) > 0.7 ? '#6e482c' : a % 4 === 1 ? '#7e5636' : '#5e3c24'); }
      r(g, dx + 4, GY - 16, 1, 15, on ? '#f0b450' : '#22140a'); r(g, dx + 2, GY - 9, 1, 2, '#c8a050'); r(g, dx + 6, GY - 9, 1, 2, '#c8a050');
      r(g, dx - 2, GY - 1, 13, 1, '#b4b0a4'); if (snow) { r(g, dx - 1, GY - 18, 11, 1, '#f4f8fc'); }
      if (q3 < 0.6) { lantern(g, dx - 3, top + 6, false, '#d8382a', lit); if (lit) meta.lamps.push({ x: dx - 3, y: top + 8, c: '#ffb058', rad: 8, far: 1 }); }
    }
  };
  // 巷子裡的院牆和牆後面：遠一點的樹、小瓦房（淡、偏冷），牆頭一排瓦，夏天有爬牆的藤
  const frontAlley = (g, e, s, lit, meta) => {
    const P = K(), snow = e.season === 3, H = P.hash, far = mix(s.hill2, s.hill, 0.4);
    const leaf = (snow ? ['#5f7076', '#82949c', '#a8b8c2', '#ccd8e0', '#eef4f8'] : [dk(s.leafD, 0.1), s.leafD, s.leaf, s.leaf2, lt(s.leaf2, 0.2)]).map((c) => mix(c, far, snow ? 0.18 : 0.42)), B = [];
    for (let x = -4, i = 0; x < 326; i++) { const a = 5 + H(i, 1, 21) * 5; B.push([x, GY - 16 - a * 0.5, a * 1.2, a]); x += a * (1.1 + H(i, 2, 21) * 0.9); }
    P.foliage(g, B, leaf, 21);
    for (let i = 0; i < 9; i++) {                                              // 小瓦房
      const x = 4 + i * 37 + R(H(i, 3, 22) * 14), w = 15 + R(H(i, 4, 22) * 6), y = GY - 21 - R(H(i, 5, 22) * 5), c = mix('#d8cbb4', far, 0.34), t = mix('#4a4654', far, 0.3), on = lit && H(i, 6, 22) > 0.45;
      r(g, x, y, w, 12, c); r(g, x, y, w, 2, dk(c, 0.24)); r(g, x + w - 3, y, 3, 12, dk(c, 0.12));
      for (let k = 0; k < 5; k++) for (let a = -2 + k; a < w + 2 - k; a++) r(g, x + a, y - k, 1, 1, snow && k > 0 ? (a % 3 === 2 && k < 3 ? '#c4d2e0' : '#eef4fa') : k === 4 ? lt(t, 0.14) : a % 3 === 0 ? lt(t, 0.2) : a % 3 === 1 ? t : dk(t, 0.24));
      r(g, x + 3, y + 3, 6, 5, mix('#4a382c', far, 0.3)); r(g, x + 4, y + 4, 4, 3, on ? '#e8a850' : mix('#8a7a64', far, 0.3)); r(g, x + 6, y + 4, 1, 3, mix('#4a382c', far, 0.3)); if (on) meta.win.push([x + 4, y + 4, 4, 3, 0]);
    }
    P.plaster(g, 0, GY - 13, 320, GY - 4, mix('#c2b69e', s.hill2, 0.2), { seed: 31, eave: 3, damp: 6, dampC: mix('#7c8468', s.hill2, 0.2), brick: '#94765f' });
    for (let x = 0; x < 320; x++) { const m = x % 4, a = '#4c4450', c = m === 0 ? '#786c78' : m === 1 ? '#5c5260' : m === 2 ? '#2c2630' : a; r(g, x, GY - 15, 1, 2, c); r(g, x, GY - 16, 1, 1, m < 2 ? '#8a7e88' : '#5c5260'); if (snow) r(g, x, GY - 17, 1, m === 2 ? 1 : 2, H(x, 1, 3) > 0.2 ? '#f4f8fc' : '#cddaea'); }
    r(g, 0, GY - 13, 320, 1, 'rgba(28,18,16,0.4)'); r(g, 0, GY - 4, 320, 4, '#7c786f'); for (let x = 0; x < 320; x += 7) { r(g, x, GY - 4, 6, 1, '#a09b8e'); r(g, x + 6, GY - 4, 1, 4, '#5a564f'); }
    if (e.season < 3) { const iv = K().rampOf(mix(s.leaf, s.leafD, 0.3)); for (let x = 0; x < 320; x++) { const d = R((P.vnoise(x * 0.09, 1, 33) - 0.42) * 20 + H(x, 2, 33) * 3); for (let k = 0; k < Math.min(11, d); k++) if (H(x, k, 34) > 0.16) r(g, x, GY - 16 + k, 1, 1, iv[1 + Math.floor(H(x >> 1, k >> 1, 35) * 4)]); } }   // 爬牆的藤
  };
  // 石板街：一塊一塊大小深淺不同，左上受光、接縫暗，遠的小近的大；中間走的人多，磨得比較亮
  const flags = (g, y0, y1, c, o = {}) => {
    const { hz = 92, seed = 5, tw = 27, rows = 6.6, moss, tone } = o, P = K(), N = P.vnoise, H = P.hash, near = nearOf(hz), pal = rampRgb(c, 0.95), cool = rampRgb(mix(c, '#7f8a94', 0.42), 0.95), mo = moss ? rampRgb(moss) : null;
    const row = (y) => Math.floor(rows / near(y)), edge = (i, q) => i + (H(i, q, seed) - 0.5) * 0.55;
    paintPx(g, 0, y0, 320, y1, (x, y) => {
      const k = near(y), q = row(y), wx = (x - 160) / k, z = 60 / k, p = wx / tw + H(q, 7, seed) * 5; let i = Math.floor(p); if (p < edge(i, q)) i--; else if (p >= edge(i + 1, q)) i++;
      const lx = (p - edge(i, q)) * tw * k, rx = (edge(i + 1, q) - p) * tw * k, up = row(y - 1) !== q, dn = row(y + 1) !== q, h1 = H(i, q, seed + 1);
      const pl = H(i, q, seed + 8) > 0.68 ? cool : pal; let t = 0.52 + (h1 - 0.5) * 0.46 + (N(wx * 0.07, z * 0.5, seed + 2) - 0.5) * 0.4 + (N(wx * 0.3, z * 1.6, seed + 3) - 0.5) * 0.24 + (H(x, y, seed + 4) - 0.5) * 0.1;
      if (tone) t += tone(x, y);
      if (dn || lx < 1) { if (mo && N(x * 0.08, y * 0.1, seed + 6) + (H(x, y, 3) - 0.5) * 0.3 > 0.62) return pk(mo, 0.3 + H(x, y, 8) * 0.4, x, y); return pk(pal, 0.1 + (N(x * 0.1, y * 0.1, 9) - 0.5) * 0.2, x, y); }
      if (up || lx < 2) t += 0.24; else if (rx < 1.2) t -= 0.16;
      if (h1 > 0.86) { const u = lx + (y & 1) * 0.6 - rx * 0.7 + (N(y * 0.5, i, 4) - 0.5) * 5; if (Math.abs(u) < 0.8) t -= 0.34; }   // 裂了的石板
      return pk(pl, t, x, y);
    });
  };
  // 街上兩道車轍在哪一條線（隨 x 慢慢彎）；回傳離車轍中心多遠
  const RUTS = [149, 157.5];
  const rutAt = (x, i, seed) => RUTS[i] + (K().vnoise(x * 0.018, i, seed) - 0.5) * 3 + (K().vnoise(x * 0.09, i, seed + 1) - 0.5) * 1;
  const STREET_HZ = 92;
  // 街面：一二級是有車轍、蹄印的土路；三級起青石板大街，房子牆腳有一道水溝；冬天積雪，車轍和門口掃開
  const frontStreet = (g, e, s, x0, F, meta) => {
    const P = K(), N = P.vnoise, H = P.hash, near = nearOf(STREET_HZ), rain = e.weather === 'rain', snow = e.season === 3, x1 = x0 + F.w, pal = grassPal(s);
    const gone = (x) => x > x0 - 4 && x < x1 + 4;
    if (e.lv >= 3) {
      flags(g, GY, 180, snow ? '#92918f' : rain ? '#7d7a78' : e.season === 2 ? '#a89c86' : '#a59d8d', { hz: STREET_HZ, seed: 5 + e.lv, moss: snow ? null : '#5f7a48', tone: (x, y) => (N(x * 0.012, 1, 41) - 0.4) * 0.1 + clamp(1 - Math.abs(y - 157) / 13, 0, 1) * 0.12 - (y < GY + 3 ? (GY + 3 - y) * 0.1 : 0) - (y > 172 ? (y - 172) * 0.012 : 0) });
      // 牆腳的水溝：靠房子一條窄窄的磚邊，溝裡暗、外緣亮
      const br = P.rampOf(snow ? '#8c8a88' : '#968c7c');
      for (let x = 0; x < 320; x++) { for (let y = GY; y < GY + 5; y++) r(g, x, y, 1, 1, (x + (y > GY + 2 ? 3 : 0)) % 7 === 0 || y === GY + 2 ? br[1] : P.pick(br, 0.56 + (H(Math.floor((x + (y > GY + 2 ? 3 : 0)) / 7), y >> 1, 6) - 0.5) * 0.5 - (GY + 2 - y) * 0.06, x, y)); r(g, x, GY + 5, 1, 1, br[4]); r(g, x, GY + 6, 1, 1, rain ? '#46586a' : '#2e2a2c'); r(g, x, GY + 7, 1, 1, rain ? (N(x * 0.16, 3, 45) + H(x, 4, 45) * 0.2 > 0.66 ? '#8ba0ae' : '#5c7082') : '#46403e'); r(g, x, GY + 8, 1, 1, br[5]); }
    } else {
      const road = mix(s.road, '#a08058', 0.4), mud = snow ? '#8d8072' : rain ? dk(road, 0.24) : road;
      const grass = field(GY - 1, 181, (x, y) => clamp(1.1 - (y - GY) / 5, 0, 1) * (gone(x) ? 0.35 : 1) - clamp(1.4 - Math.hypot((x - DX) / (F.door * 0.9), (y - GY) / 9), 0, 1) + clamp(1.05 - (180 - y) / 7, 0, 1) + (N(x * 0.05, y * 0.12, 47) - 0.5) * 0.9 + (N(x * 0.18, y * 0.4, 48) - 0.5) * 0.5 + (H(x, y >> 1, 49) - 0.5) * 0.16), TH = snow ? 9 : 0.78, sw = swardPx(pal.map(rgb), near, STREET_HZ, 13);
      soil(g, GY, 180, mud, {
        hz: STREET_HZ, seed: 44, over: (x, y) => { if (grass(x, y) > TH) return sw(x, y, grass(x, y - 1) > TH, grass(x, y + 1) > TH, 0); return grass(x, y - 1) > TH ? pk(rampRgb0(mud), 0.14, x, y) : null; },
        tone: (x, y) => {
          let t = -(y < GY + 4 ? (GY + 4 - y) * 0.08 : 0) + clamp(1 - Math.abs(y - 153) / 12, 0, 1) * 0.08;
          for (let i = 0; i < 2; i++) { const d = y - rutAt(x, i, 52), w = 0.8 + near(y) * 1.1; if (Math.abs(d) < w) t -= 0.3 * (0.5 + N(x * 0.12, i, 53)); else if (d > 0 && d < w + 1.2) t += 0.2; else if (d < 0 && d > -w - 1) t -= 0.06; }
          return t;
        },
      });
      const near1 = [];
      for (let i = 0; i < 150; i++) { const x = Math.floor(H(i, 5, 54) * 319), y = GY + 2 + Math.floor(H(i, 6, 54) * 45), v = grass(x, y); if (snow ? v > 0.8 && H(i, 7, 54) > 0.5 : v > 0.62 && H(i, 7, 54) > 0.3) near1.push([x, y, i]); }
      near1.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => tuft(g, x, y, near(y) * (0.7 + H(i, 8, 54) * 0.8), snow ? DRY : tuftPal(pal, sw.tone(x, y)), i, !snow && H(i, 9, 54) > 0.86 ? s.flower[i % 3] : null));
      if (!snow) for (let i = 0; i < 16; i++) { const x = 10 + i * 20 + H(i, 1, 55) * 8, y = 153 + (i & 1) * 2 + H(i, 2, 55) * 2; r(g, x, y, 3, 1, dk(mud, 0.26)); r(g, x, y - 1, 1, 1, dk(mud, 0.2)); r(g, x + 2, y - 1, 1, 1, dk(mud, 0.2)); r(g, x, y + 1, 3, 1, lt(mud, 0.16)); }   // 蹄印
      const st = P.rampOf(snow ? '#929292' : '#a39a88'); for (let i = 0; i < 46; i++) { const x = Math.floor(H(i, 1, 56) * 316), y = GY + 4 + Math.floor(H(i, 2, 56) * 42); if (grass(x, y) < TH) pebble(g, x, y, 1 + H(i, 3, 56) ** 2 * 4.4 * near(y), st); }
    }
    if (rain) for (const [x, y, a, b] of [[52, 165, 19, 4], [116, 172, 17, 3], [214, 168, 23, 5], [282, 160, 16, 3], [20, 152, 12, 2], [252, 151, 12, 2]]) puddle(g, x, y, a, b, isNight(e.min) ? '#707178' : '#8b9cab', x);
    if (e.season === 0 || e.season === 2) {                                    // 風把花瓣、落葉吹到街上，越靠近右邊那棵樹越多，水溝邊也積一些
      const Q = rng(61 + e.lv), tx = x1 + 19, cols = e.season ? ['#d8782a', '#e8a03c', '#b85028', '#c89a3a'] : ['#f4b4c8', '#ffe2ea', '#dc86a4'];
      litter(g, Q, e.season ? 46 : 40, cols, (i) => (i % 3 ? [R(tx + (Q() + Q() - 1.25) * 150), R(GY + 10 + Q() * 34)] : [R(tx + (Q() - 0.6) * 90), GY + 3 + R(Q() * 6)]), near);
    }
  };
  const DRY = ['#6a5a3c', '#8a7850', '#a8946a', '#c4b288', '#e0d4b0'];           // 雪地裡露出來的枯草
  // 冬天的街：積雪被踩實，兩道車轍壓到看得見地面，客棧門口掃開一片，掃起來的雪堆在兩旁
  const frontSnow = (g, e, x0, F, dw) => {
    const N = K().vnoise, H = K().hash, near = nearOf(STREET_HZ), x1 = x0 + F.w, stone = e.lv >= 3;
    const clear = field(GY - 4, 180, (x, y) => {
      const j = (N(x * 0.12, y * 0.2, 71) - 0.5) * 7 + (N(x * 0.35, y * 0.4, 72) - 0.5) * 3, rx = dw / 2 + 40; let q = 0.5 + (1 - Math.hypot((x - DX) / rx, (y - GY) / 33)) * 3.2 + j * 0.09;
      const lane = Math.abs(x - DX) < F.w / 2 && y < GY + 10 ? 0.5 + (F.w / 2 - Math.abs(x - DX) + j) / 8 : 0;                                    // 簷下和月台前面
      return clamp(Math.max(q, y < GY + 2 ? 0.42 + (N(x * 0.15, 2, 75) - 0.5) * 0.5 : 0, stone ? lane : lane * 0.5), 0, 1);
    });
    const rut = (x, y, i) => { const w = 0.7 + near(y) * 1.3 + (N(x * 0.06, i, 78) - 0.5), d = y - rutAt(x, i, 52); return [d, w]; };
    snowGround(g, GY, 180, {
      hz: STREET_HZ, seed: 14, thick: 2, bump: 1.5, clear,
      slush: (x, y) => { for (let i = 0; i < 2; i++) { const [d, w] = rut(x, y, i); if (Math.abs(d) < w - 0.3 && N(x * 0.045, i, 74) + (N(x * 0.2, y, 77) - 0.5) * 0.5 > 0.56) return true; } return false; },
      tone: (x, y) => {
        let t = -clamp(1 - Math.abs(y - 154) / 12, 0, 1) * 0.1 - (H(x >> 1, y, 76) > 0.88 && Math.abs(y - 154) < 11 ? 0.12 : 0);
        for (let i = 0; i < 2; i++) { const [d, w] = rut(x, y, i); if (Math.abs(d) <= w) t -= d < -w + 1.1 ? 0.4 : 0.22; else if (d > w && d < w + 1.2) t += 0.2; else if (d < -w && d > -w - 1.6) t += 0.1; }
        return t;
      },
    });
    prints(g, [[18, 168], [70, 165], [104, 167]], near); prints(g, [[214, 166], [262, 170], [314, 167]], near); prints(g, [[152, 169], [146, 179]], near);
    for (const [x, w, h, k] of [[x0 - 9, 26, 9, 3], [x0 + 6, 15, 5, 4], [x1 + 8, 28, 10, 5], [x1 - 8, 16, 5, 6]]) if (x > 6 && x < 314) snowHeap(g, x, GY + 13, w, h, k);
  };
  // 門口的石板月台（三級起；六級是漢白玉）：一塊一塊的石板，前緣看得到厚度
  const frontPlatform = (g, e, F) => {
    const aw = F.w - 4, ax = R(DX - aw / 2), c = e.lv === 6 ? '#dcdad0' : e.lv >= 5 ? '#beb8aa' : '#aaa496', pal = K().rampOf(e.weather === 'rain' ? dk(c, 0.14) : c, 0.8), H = K().hash, N = K().vnoise;
    r(g, ax - 1, GY + 9, aw + 3, 2, SHADE(e.season === 3));
    for (let x = ax; x < ax + aw; x++) for (let y = GY; y < GY + 9; y++) {
      const k = (y - GY) / 8, wx = (x - DX) / (0.86 + k * 0.14), b = Math.floor(wx / 15 + (y < GY + 4 ? 0 : 0.5)), f = wx - (b - (y < GY + 4 ? 0 : 0.5)) * 15; let t = 0.6 + (H(b, y < GY + 4 ? 1 : 2, 8) - 0.5) * 0.3 + (N(x * 0.3, y * 0.6, 9) - 0.5) * 0.3 - (y === GY ? 0.16 : 0);
      if (y >= GY + 7) t = y === GY + 7 ? 0.94 : 0.22 + (H(b, 3, 8) - 0.5) * 0.2; else if (y === GY + 4) t = 0.3; else if (f < 1) t = 0.2; else if (f < 2) t += 0.2;
      r(g, x, y, 1, 1, K().pick(pal, t, x, y));
    }
  };
  // 夜裡門前的明暗：屋頂和街心有月光，牆腳、簷下暗
  const frontTone = (F, x0) => { const top = GY - F.h1; return (x, y) => (y >= GY ? -0.3 + 1.2 * clamp(1.15 - Math.abs(y - 162) / 17, 0, 1) : y > top + 1 && y < top + 9 && x > x0 && x < x0 + F.w ? -0.6 : 0.2 - clamp((y - top) / F.h1, 0, 1) * 0.45); };
  // 門前的燈火：窗、門縫（營業中是敞開的門）、燈籠、石燈籠，還有它們照在月台和街上的光；下雨天濕石板上有燈影
  const frontLights = (px, e, F, meta, open) => {
    if (!isDusk(e.min)) return [];
    const L = [], D = meta.door, rain = e.weather === 'rain', wet = (x, y, w, k, c) => { if (rain) L.push(['streak', x, y, 178, w, k, c]); };
    for (const [x, y, w, h, near] of meta.win) {
      L.push(['win', x, y, w, h, near ? 0.5 : 0.42, Math.max(w, h) * 0.8 + 5]);
      if (near) { L.push(['beam', x - 1, x + w + 1, GY + 1, GY + 25, 6, 0.42, 3]); wet(x + w / 2, GY + 12, w / 2, 0.3); }
    }
    if (open) { L.push(['self', D.x, GY - D.h, D.w, D.h], ['halo', DX, GY - D.h / 2, D.w + 8, 0.6], ['beam', D.x - 1, D.x + D.w + 1, GY, GY + 40, 13, 1.15], ['pool', DX, GY + 8, D.w * 1.5, 13, 0.4]); wet(DX, GY + 14, D.w / 2, 0.5); }
    else L.push(['self', DX - 1, GY - D.h, 2, D.h], ['halo', DX, GY - D.h * 0.4, 13, 0.4], ['beam', DX - 5, DX + 5, GY, GY + 14, 4, 0.5]);
    L.push(['halo', DX, GY - D.h - 8, 36, 0.6]);                                 // 匾額被兩邊的燈籠照亮
    for (const q of lampsSeen(px, meta.lamps)) {
      const c = q.c === '#78fff0' ? JADE : FIRE, stone = q.c === '#ffd074';
      L.push(['halo', q.x, q.y, q.rad * 1.75, stone ? 0.8 : 0.9, c], stone ? ['self', q.x - 2, q.y - 1, 5, 4] : q.rad > 13 ? ['self', q.x - 3, q.y - 3, 7, 7] : ['self', q.x - 1, q.y - 1, 3, 4], ['pool', q.x, stone ? q.y + 19 : GY + (q.far ? 5 : 11), q.rad * 2.1, stone ? 10 : 9, stone ? 0.65 : q.rad < 9 && !q.far ? 0.16 : 0.42, c]);
      wet(q.x, GY + (q.far ? 9 : 13), 2, 0.6, c);
    }
    return L;
  };
  // 營業中敞開的大門裡：一道山水屏風、兩張桌子、往裡面縮的地板、吊著的燈；晚上整間是亮的
  const frontHall = (g, dx, dw, dh, lit) => {
    const P = K(), top = GY - dh, fl = GY - 10, wall = P.rampOf(lit ? '#9a5e2c' : '#4e3222'), wood = P.rampOf(lit ? '#b87c3a' : '#6a482e'), N = P.vnoise;
    for (let y = top; y < GY; y++) for (let x = dx; x < dx + dw; x++) {
      const u = Math.abs(x - DX + 0.5) / (dw / 2);
      if (y < fl) { r(g, x, y, 1, 1, P.pick(wall, (lit ? 0.78 : 0.6) - u * u * 0.4 - clamp((top + 6 - y) / 7, 0, 1) * 0.36 + (N(x * 0.5, y * 0.2, 3) - 0.5) * 0.2, x, y)); continue; }
      const k = 0.55 + (y - fl) / 10 * 0.45, q = (x - DX) / k / 4.2, f = q - Math.floor(q);                                                   // 地板：越裡面越窄
      r(g, x, y, 1, 1, P.pick(wood, (f < 0.24 / k ? 0.14 : 0.56) + (px01(Math.floor(q), 3) - 0.5) * 0.24 + (y - fl) * 0.016 - u * 0.12, x, y));
    }
    const sw = Math.min(12, dw - 12), sx = DX - (sw >> 1), sy = top + 7, sh = fl - sy + 1, ink = lit ? '#a8783c' : '#6c5a44';
    r(g, sx - 1, sy - 1, sw + 2, sh + 1, '#2c160e'); r(g, sx, sy, sw, sh - 2, lit ? '#ffe2a0' : '#a8947a'); r(g, sx, sy, sw, 1, lit ? '#f0bc68' : '#87755e'); r(g, sx + (sw >> 1), sy, 1, sh - 2, '#4a2c1a');
    for (let a = 0; a < sw; a++) { const h = R(2 + Math.abs(Math.sin(a * 0.62 + 0.6)) * 3); r(g, sx + a, sy + sh - 2 - h, 1, h, a % 5 === 2 ? dk(ink, 0.2) : ink); }   // 屏風上的山
    r(g, sx + (sw >> 1), sy, 1, sh - 2, '#4a2c1a');
    for (const s of [-1, 1]) { const tx = s < 0 ? dx + 3 : dx + dw - 8; r(g, tx, GY - 9, 5, 1, lit ? '#e0a455' : '#8a6240'); r(g, tx, GY - 8, 5, 1, '#3a2012'); r(g, tx + 2, GY - 7, 1, 3, '#3a2012'); r(g, tx + 1, GY - 10, 2, 1, lit ? '#f4e8cc' : '#b8b0a0'); }
    r(g, DX, top, 1, 2, '#2c160e'); r(g, DX - 1, top + 2, 3, 3, lit ? '#ffd070' : '#b0402c'); r(g, DX, top + 3, 1, 1, lit ? '#fffbe0' : '#d8644c'); r(g, dx, top, dw, 1, 'rgba(16,8,6,0.5)');
  };
  // 下雨天濕濕的石板映出門前的影子
  const frontWet = (g, e) => { if (e.weather === 'rain' && e.lv >= 3) K().flip(g, GY + 10, 36, { a: 0.24, amp: 0.7, tint: isNight(e.min) ? '#3c4250' : '#66707c', ta: 0.3, seed: 4 }); };

  // 繪製飄揚的酒旗（動態與靜態共用，供 arenaBg 也能顯示完整酒旗！）
  const drawWineFlag = (g, flag, t) => {
    const fx = flag.x + 2, fy = flag.y + 3;
    const cHi = lt(flag.c, 0.2), cLo = dk(flag.c, 0.25);
    // 旗桿金頂與綁繩
    r(g, flag.x, flag.y - 2, 2, 2, '#e8be50');
    const word = Glyph201.bits('酒');   // v201：旗上是真的「酒」字（原本是一個方框）
    for (let k = 0; k < 18; k++) {
      const sw = R(Math.sin(t * 2.2 + k * 0.42) * (k / 7.5));
      const col = (k === 0 || k === 17) ? '#e8be50' : (sw > 0 ? cHi : sw < 0 ? cLo : flag.c);
      r(g, fx + sw, fy + k, 13, 1, col);
      r(g, fx + sw, fy + k, 1, 1, '#e8be50');
      r(g, fx + sw + 12, fy + k, 1, 1, '#c89c38');
      const row = k >= 3 && k < 14 ? word[k - 3] : 0;
      for (let i = 0; i < 11; i++) if (row >> (10 - i) & 1) r(g, fx + sw + 1 + i, fy + k, 1, 1, '#f6ecd2');
    }
  };

  const paintFront = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = afterSky(4500 + e.lv), open = e.live;
    const lit = isDusk(e.min), late = isLate(e.min), snow = e.season === 3, meta = { lamps: [], win: [], F };   // v235：關了門窗裡也有燈（原本只有營業中才亮）
    paintSky(g, e, 96, rng(4500 + e.lv));
    const snap = () => (lit || isDawn(e.min) ? g.getImageData(0, 0, 320, 180) : null), sky = snap();   // 記下天空和遠山：夜裡這些點已經是夜色，不用再壓暗
    // 遠近兩重仙俠青山＋山嵐（延伸至地平線下，絕不留白縫）
    paintPeaks(g, Rn, 96, 28, s.hill, e, { count: 5, pavilion: true, mistA: 0.4, extra: 44 });
    paintPeaks(g, Rn, 105, 16, s.hill2, e, { count: 6, trees: true, mistA: 0.28, extra: 36 });
    const hill = snap();
    frontAlley(g, e, s, lit && !late, meta);

    // 兩旁的街坊民居和古樹
    const x0 = R(DX - F.w / 2);
    let hx = -10;
    while (hx < x0 - 28) {
      const w = 28 + R(Rn() * 14), h = 25 + R(Rn() * 11);
      sideHouse(g, Rn, hx, w, h, s, lit && !late, e.season, meta);
      hx += w + 3 + R(Rn() * 5);
    }
    hx = x0 + F.w + 24;
    while (hx < 332) {
      const w = 28 + R(Rn() * 14), h = 25 + R(Rn() * 11);
      sideHouse(g, Rn, hx, w, h, s, lit && !late, e.season, meta);
      hx += w + 3 + R(Rn() * 5);
    }
    frontStreet(g, e, s, x0, F);
    if (e.lv >= 3) frontPlatform(g, e, F);
    if (snow) frontSnow(g, e, x0, F, F.door);
    // 牆根的影子
    r(g, 0, GY, 320, 1, 'rgba(26,16,14,0.34)'); r(g, 0, GY + 1, 320, 1, 'rgba(26,16,14,0.16)');

    // 客棧兩側古樹
    const th = e.lv >= 4 ? 62 : 54;
    meta.trees = [guestPine(g, Rn, x0 - 17, GY, th, e.season, -1), tree(g, Rn, x0 + F.w + 19, GY, th, s, e.season, e.season === 0 ? 'blossom' : '', 1)];

    // ---------- 客棧本體（先畫高層再畫底層，正確遮擋） ----------
    const top = GY - F.h1;
    let chimneyX = x0 + F.w - 22, chimneyY = top - F.n1 + 2;

    if (F.h2) {
      const w2 = F.w - 28, y2 = top - F.n1 - F.h2 + 1;
      if (F.h3) {
        const w3 = w2 - 30, y3 = y2 - F.n2 - F.h3 + 1;
        // 煙囪藏於二樓右側屋頂後方（絕不擋欄杆）
        chimneyX = R(DX + w2 / 2 - 12); chimneyY = y2 - F.n2 + 3;
        r(g, chimneyX - 3, chimneyY - 6, 6, 8, '#8a8278'); r(g, chimneyX - 4, chimneyY - 7, 8, 2, '#5e5850');
        storey(g, DX - w3 / 2, y3, w3, F.h3 + 2, F, { lit, late, win: meta.win, rail: false, upper: true, lv: e.lv });
        roof(g, DX, y3, w3 + 18, F.n3, F.roof, F.gold, true, e.season === 3);
        meta.top = y3 - F.n3;
      } else {
        // 四、五級煙囪立於二樓右屋脊後方
        chimneyX = R(DX + w2 / 2 - 22); chimneyY = y2 - F.n2 + 2;
        r(g, chimneyX - 3, chimneyY - 6, 7, 8, '#8e8276');
        r(g, chimneyX - 3, chimneyY - 6, 2, 8, '#afa496');
        r(g, chimneyX - 4, chimneyY - 7, 9, 2, '#5c524a');
        meta.top = y2 - F.n2;
      }
      const s2 = storey(g, DX - w2 / 2, y2, w2, F.h2 + 2, F, { lit, late, win: meta.win, rail: true, upper: true, lv: e.lv });
      // 五、六級二樓兩側垂掛朱金長幡（掛在最外側柱旁，不遮擋中間窗戶）
      if (e.lv >= 5 && s2) {
        for (const sx of [-1, 1]) {
          const bx = R(DX + sx * (w2 / 2 - 3));
          const bc = e.lv === 6 ? '#1f7a78' : '#b8281c';
          r(g, bx - 3, y2 + 3, 7, F.h2 + 2, dk(bc, 0.2));
          r(g, bx - 2, y2 + 3, 5, F.h2 + 2, bc);
          r(g, bx - 3, y2 + 3, 1, F.h2 + 2, '#e8be50');
          r(g, bx + 3, y2 + 3, 1, F.h2 + 2, '#c89838');
          r(g, bx - 3, y2 + F.h2 + 4, 7, 1, '#e8be50');
          r(g, bx - 1, y2 + 7, 3, 2, '#f6d670');
          r(g, bx - 1, y2 + 12, 3, 2, '#f6d670');
          r(g, bx - 1, y2 + 17, 3, 2, '#f6d670');
        }
      }
      roof(g, DX, y2, w2 + 20, F.n2, F.roof, F.gold, e.lv >= 4, e.season === 3);
    } else {
      // 一～三級煙囪立於一樓右側屋坡後方
      r(g, chimneyX - 3, chimneyY - 6, 7, 8, e.lv === 1 ? '#827462' : '#948678');
      r(g, chimneyX - 3, chimneyY - 6, 2, 8, e.lv === 1 ? '#a2927c' : '#b4a696');
      r(g, chimneyX - 4, chimneyY - 7, 9, 2, '#5a4e44');
      meta.top = top - F.n1;
    }
    meta.smoke = { x: chimneyX, y: chimneyY };

    // 一樓主體
    storey(g, x0, top, F.w, F.h1, F, { lit, late, win: meta.win, door: true, plank: e.lv === 1, lv: e.lv });
    if (e.lv === 1) {
      lattice(g, x0 + 13, top + 12, 18, 11, lit, false);
      lattice(g, x0 + F.w - 31, top + 12, 14, 10, lit, false);
      if (lit) meta.win.push([x0 + 13, top + 12, 18, 11, 1], [x0 + F.w - 31, top + 12, 14, 10, 1]);
    }
    roof(g, DX, top, F.w + 22, F.n1, F.roof, F.gold, e.lv >= 4, e.season === 3);

    // ---------- 大門 ----------
    const dw = F.door, dh = F.dh, dx = R(DX - dw / 2);
    // 門框＋門楣
    r(g, dx - 3, GY - dh - 3, dw + 6, dh + 3, dk(F.beam, 0.3));
    r(g, dx - 2, GY - dh - 2, dw + 4, dh + 2, F.beam);
    r(g, dx - 2, GY - dh - 2, dw + 4, 1, lt(F.beam, 0.22));
    if (open) {
      frontHall(g, dx, dw, dh, lit);                                         // 營業中：敞開大門，看得到大堂裡面
      // 門檻
      r(g, dx - 1, GY - 2, dw + 2, 2, '#5c381e');
      r(g, dx, GY - 2, dw, 1, '#8c5c34');
      if (e.lv <= 2) {
        // 一、二級分開式布門簾（帶褶皺與底邊）
        const cc = e.lv === 1 ? '#446686' : '#a43828';
        const cw = (dw >> 1) - 1;
        for (const cx of [dx, dx + dw - cw]) {
          r(g, cx, GY - dh, cw, 9, cc);
          r(g, cx + 1, GY - dh + 1, 1, 7, lt(cc, 0.2));
          r(g, cx + cw - 2, GY - dh + 1, 1, 7, dk(cc, 0.2));
          r(g, cx, GY - dh + 8, cw, 1, dk(cc, 0.3));
          if (e.lv === 2) r(g, cx, GY - dh + 7, cw, 1, '#e8be50');
        }
      } else {
        // 三級起：兩側敞開的折疊屏門板（深紅木框＋金釘）
        const leafCol = e.lv >= 4 ? '#78221a' : '#643820';
        for (const lx of [dx, dx + dw - 3]) {
          r(g, lx, GY - dh + 1, 3, dh - 3, leafCol);
          r(g, lx + 1, GY - dh + 2, 1, dh - 5, lt(leafCol, 0.22));
        }
      }
    } else {
      // 準備中／打烊：雙扇厚實木門＋銅門釘＋鋪首門環
      const dCol = e.lv >= 4 ? '#7a241c' : '#684024';
      r(g, dx, GY - dh, dw, dh, dCol);
      r(g, dx + 1, GY - dh + 1, (dw >> 1) - 2, dh - 2, lt(dCol, 0.08));
      r(g, dx + (dw >> 1) + 1, GY - dh + 1, (dw >> 1) - 2, dh - 2, lt(dCol, 0.06));
      r(g, dx + (dw >> 1) - 1, GY - dh, 2, dh, '#2c160c');
      if (lit) r(g, dx + (dw >> 1), GY - dh + 1, 1, dh - 3, '#ffc868');   // v235：門縫透出來的光
      for (let yy = GY - dh + 4; yy < GY - 3; yy += 5) {
        r(g, dx + 2, yy, 1, 1, '#e0b858');
        r(g, dx + dw - 3, yy, 1, 1, '#e0b858');
      }
      // 銅門環
      r(g, dx + (dw >> 1) - 4, GY - (dh >> 1) - 1, 2, 3, '#e8be50');
      r(g, dx + (dw >> 1) + 2, GY - (dh >> 1) - 1, 2, 3, '#e8be50');
      r(g, dx - 1, GY - 2, dw + 2, 2, '#4a2e1a');
    }
    meta.door = { x: dx, w: dw, h: dh };

    // ---------- 匾額（與燈籠完全錯開，不再重疊！） ----------
    const pw = 50, ph = e.lv >= 4 ? 13 : 12;
    const py = GY - dh - ph - 2;
    plaque(g, DX, py, pw, ph, e.lv);

    // ---------- 台階、石獅、盆栽、長凳、水缸 ----------
    if (e.lv >= 4) {
      const stCol = e.lv === 6 ? '#e4e0d4' : '#c6c0b2';
      r(g, dx - 6, GY, dw + 12, 2, stCol);
      r(g, dx - 6, GY, dw + 12, 1, lt(stCol, 0.2));
      r(g, dx - 10, GY + 2, dw + 20, 3, dk(stCol, 0.1));
      r(g, dx - 10, GY + 2, dw + 20, 1, stCol);
      r(g, dx - 10, GY + 5, dw + 20, 1, dk(stCol, 0.32));
    }
    snowy(g, snow, 60, GY - 42, 262, GY + 8, 2, (q) => Yard201.front(q, e, dx, dw, GY, lit, meta, stoneLantern));   // v201：石獅、買了才有的石燈籠和迎客招牌（art-09）
    if (e.lv >= 3) {
      // 門前雕紋大花盆與造型盆景
      for (const px of [x0 + 10, x0 + F.w - 11]) {
        const potC = e.lv === 6 ? '#3a7a78' : '#8a5234';
        r(g, px - 4, GY - 1, 9, 2, 'rgba(20,12,8,0.25)');
        r(g, px - 3, GY - 6, 7, 6, potC);
        r(g, px - 3, GY - 6, 2, 6, lt(potC, 0.22));
        r(g, px - 4, GY - 7, 9, 2, lt(potC, 0.14));
        r(g, px - 4, GY - 5, 9, 1, dk(potC, 0.28));
        const lf = snow ? ['#1e4438', '#2f5f4a', '#467a5e', '#649478', '#8cb298'] : LEAFPAL(s, '');   // 冬天是常綠的，頂上積雪
        snowy(g, snow, px - 6, GY - 17, px + 7, GY - 6, 2, (q) => K().foliage(q, [[px, GY - 10, 5, 4.4]], lf, px));
        if (!snow) { r(g, px + 1, GY - 11, 1, 1, s.accent); r(g, px - 3, GY - 9, 1, 1, s.accent); }
      }
    }
    if (e.lv === 2 || e.lv === 3) {
      // 門外歇腳木長凳（帶木紋與地影）
      const bx = R(x0 + F.w * 0.22) - (Yard201.lv(e, 2) ? 7 : 0);   // v201：買了石獅就往左挪，不要疊在一起
      r(g, bx - 9, GY - 1, 19, 2, 'rgba(20,12,8,0.22)');
      r(g, bx - 9, GY - 6, 19, 2, '#92683e');
      r(g, bx - 9, GY - 6, 19, 1, '#b68a58');
      r(g, bx - 8, GY - 4, 2, 4, '#5e3e24');
      r(g, bx + 7, GY - 4, 2, 4, '#5e3e24');
      r(g, bx - 6, GY - 3, 13, 1, '#6e4c2e');
    }
    if (e.lv === 1) {
      // 一級牆邊陶水缸、木桶與竹掃帚
      const vx = x0 + F.w - 20;
      r(g, vx - 5, GY - 1, 18, 2, 'rgba(20,12,8,0.22)');
      r(g, vx - 4, GY - 8, 9, 8, '#6e5846');
      r(g, vx - 3, GY - 8, 3, 8, '#8a725c');
      r(g, vx - 5, GY - 9, 11, 2, '#9c826a');
      r(g, vx - 3, GY - 9, 7, 1, '#66a4c6');
      // 木桶
      r(g, vx + 6, GY - 6, 6, 6, '#7a5232');
      r(g, vx + 6, GY - 5, 6, 1, '#4a301e');
      r(g, vx + 6, GY - 2, 6, 1, '#4a301e');
      // 靠牆竹掃帚（v201：買了迎客招牌就改靠門的右邊，不要被招牌擋住一半）
      const bm = Yard201.lv(e, 0) ? x0 + F.w - 35 : x0 + 6;
      pxLine(g, bm, GY - 13, bm + 3, GY - 2, '#8a683a', 1);
      r(g, bm + 2, GY - 4, 4, 4, '#b89450');
    }

    // ---------- 燈籠（精準排布於匾額兩側，絕不遮字） ----------
    const lc = e.lv === 6 ? '#2eb8aa' : '#dc3428', ly = top + 3, big = e.lv >= 4;
    const lampGlowCol = e.lv === 6 ? '#78fff0' : '#ffb058';
    const mainSpan = Math.max(dw / 2 + 9, pw / 2 + 7);
    if (e.lv === 1) {
      const lx = R(DX + pw / 2 + 5);
      lantern(g, lx, ly + 2, false, '#eadab2', lit);
      meta.lamps.push({ x: lx, y: ly + 4, c: '#ffd888', rad: 12 });
    } else {
      for (const sx of [-1, 1]) {
        const lx = R(DX + sx * mainSpan);
        lantern(g, lx, ly + 1, big, lc, lit);
        meta.lamps.push({ x: lx, y: ly + 4, c: lampGlowCol, rad: big ? 17 : 13 });
      }
    }
    if (e.lv >= 3) {
      for (let lx = x0 + 12, k = 0; lx < x0 + F.w - 8; lx += 16, k++) {
        if (Math.abs(lx - DX) < mainSpan + 11) continue;
        const c = e.lv === 6 ? (k % 2 ? '#2eb8aa' : '#ecc858') : (k % 2 ? '#ec9c30' : '#dc3428');
        lantern(g, lx, top + 3, false, c, lit);
        meta.lamps.push({ x: lx, y: top + 5, c: lampGlowCol, rad: 8 });
      }
    }

    // 酒旗旗桿（二級起）
    meta.flag = e.lv >= 2 ? { x: x0 - 8, y: GY - (e.lv >= 4 ? 72 : 58), c: e.lv === 2 ? '#345888' : e.lv === 6 ? '#1c7674' : '#b8281c' } : null;
    if (meta.flag) {
      r(g, meta.flag.x - 1, GY - 3, 4, 3, '#7a746c'); // 石桿座
      r(g, meta.flag.x, meta.flag.y, 2, GY - meta.flag.y - 2, '#5c3e26');
      r(g, meta.flag.x, meta.flag.y, 1, GY - meta.flag.y - 2, '#865e3a');
      r(g, meta.flag.x - 1, meta.flag.y + 2, 17, 1, '#5c3e26');
    }
    frontWet(g, e);
    if (sky) { const px = allPx(g); meta.night = lightMaps(e, { px, sky, hill, tone: frontTone(F, x0), L: frontLights(px, e, F, meta, open) }); }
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
          a.v45 = 1;
          this.pend.push({ a, type: a.type, size, intent, looks, dir: Math.random() < 0.5 ? 1 : -1, born: T(), in: false, ph: Math.random() * 10 });
        } catch (err) { a.v45 = 1; }
      }
    },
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

  const umbrella = (g, x, y, c) => {
    r(g, x + 4, y - 22, 1, 12, '#5a3e28');
    r(g, x - 3, y - 24, 14, 2, c);
    r(g, x - 1, y - 26, 10, 2, lt(c, 0.14));
    r(g, x + 2, y - 27, 4, 1, dk(c, 0.2));
    r(g, x - 3, y - 22, 14, 1, dk(c, 0.28));
  };
  const drawWalker = (g, w, e, lamps) => {
    Sim.drawEntity(g, w, e.min);
    if (w.alpha != null && w.alpha < 0.5) return;
    const x = R(w.x), y = R(w.y);
    if (w.kind === 'pole') {
      r(g, x - 10, y - 13, 21, 1, '#8a6238'); r(g, x - 9, y - 12, 1, 4, '#6a4a2a'); r(g, x + 9, y - 12, 1, 4, '#6a4a2a');
      r(g, x - 12, y - 8, 6, 5, '#c8a868'); r(g, x - 12, y - 8, 6, 1, '#a88848'); r(g, x + 7, y - 8, 6, 5, '#c8a868'); r(g, x + 7, y - 8, 6, 1, '#a88848');
    } else if (w.kind === 'basket') {
      r(g, x + 5, y - 9, 5, 4, '#b89058'); r(g, x + 5, y - 9, 5, 1, '#8a6a3a'); r(g, x + 6, y - 11, 3, 1, '#8a6a3a');
      r(g, x + 6, y - 10, 1, 1, '#7ab050'); r(g, x + 8, y - 10, 1, 1, '#e06040');
    }
    if ((e.weather === 'rain' || e.weather === 'snow') && w.um !== false && w.pose !== 'lie') umbrella(g, x, y + ((typeof Stage140 !== 'undefined' && Stage140.lift) ? Stage140.lift(w) : 0), w.um || '#c8442e');   // v140：um 是 false 的人不撐傘；v142：跪下、低頭時傘跟著低下來，躺下就不撐
    else if (isNight(e.min) && w.lamp && w.kind === 'walk') {
      r(g, x + 6, y - 12, 1, 3, '#5a3e28'); r(g, x + 5, y - 9, 3, 4, '#f4c860');
      lamps.push({ x: x + 6, y: y - 7, c: '#ffc870', rad: 10 });
    }
  };

  // 六級仙樓：繞閣祥雲絲帶與展翅丹頂仙鶴
  const drawXianSkyFx = (g, M, t) => {
    // 輕盈薄透的祥雲飄帶（不遮死窗戶）
    g.save();
    g.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (3.2 + i * 1.4) + i * 124) % 410) - 55;
      const cy = Math.max(8, M.top - 4 + i * 11);
      pxCloud(g, R(cx), cy, 34 + i * 8, 6, '#ffffff', '#e6f6f8', '#b8dce4');
    }
    g.restore();
    // 天際翩躚白鶴（高飛於屋頂上方晴空）
    for (let i = 0; i < 2; i++) {
      const bx = 334 - ((t * 8.5 + i * 165) % 380);
      const by = 6 + i * 6 + R(Math.sin(t * 0.8 + i * 2) * 1.8);
      const fl = Math.floor(t * 3.4 + i) % 2;
      // 鶴身、長頸、紅冠、黑翼尖
      r(g, bx, by, 5, 1, '#ffffff');
      r(g, bx - 2, by, 2, 1, '#f4f8fc');
      r(g, bx - 3, by, 1, 1, '#d83828'); // 丹頂
      r(g, bx + 5, by, 2, 1, '#2a2e38'); // 尾羽黑尖
      r(g, bx + 1, by + (fl ? -2 : 1), 3, 1, '#ffffff');
      r(g, bx + 2, by + (fl ? -3 : 2), 2, 1, '#d8e6f0');
    }
  };

  const drawFront = (g, e, dt) => {
    const c = bg('front', envKey(e) + '|' + (e.live ? 1 : 0), (b) => paintFront(b, e));
    const M = c.meta, t = T(), lamps = [], f = pace(e);   // lamps：路人手上提的燈籠
    if (Front.walkers.length === 0 && Front.spawnT > 0.4) for (let i = 0; i < Front.want(e); i++) Front.add(20 + Math.random() * 280);
    Front.step(dt, e);
    g.drawImage(c.cv, 0, 0);
    if (e.lv === 6) drawXianSkyFx(g, M, t);
    if (M.flag) drawWineFlag(g, M.flag, t);
    // 灶上有菜在做，煙囪就冒嫋嫋炊煙
    const cooking = e.live && Sim.active && (Sim.cooks || []).some(w => w.task && w.task.type === 'cook');
    if (cooking) {
      for (let i = 0; i < 6; i++) {
        const q = ((t * 0.32) + i / 6) % 1;
        g.globalAlpha = 0.5 * (1 - q);
        const sx = M.smoke.x - 1 + R(Math.sin(q * 5 + i) * 2.5 + q * 9), sy = M.smoke.y - 8 - R(q * 24);
        const sw = 2 + R(q * 4), sh = 2 + R(q * 2);
        r(g, sx, sy, sw, sh, '#f2f0ec');
        r(g, sx + 1, sy - 1, Math.max(1, sw - 2), 1, '#ffffff');
      }
      g.globalAlpha = 1;
    }
    const items = [];
    if (View45.cast) items.push(...View45.cast);   // v140：劇情演出時只畫演出的人
    else for (const w of Front.walkers) items.push(w);
    if (!View45.cast) for (const p of Front.pend) {
      const base = (p.a.t - Sim.t) * 12, fade = clamp((t - p.born) / 0.4, 0, 1);
      for (let j = 0; j < p.size; j++) {
        const s = base + j * 9; if (s <= 0) continue;
        const q = Front.at(s, p.dir, j);
        items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: Math.min(fade, s < 7 ? s / 7 : 1), kind: 'walk', um: '#c8442e' });
      }
    }
    if (!View45.cast) for (const p of Front.leave) for (let j = 0; j < p.looks.length; j++) {
      const s = p.s - j * 9; if (s <= 0) continue;
      const q = Front.at(s, p.dir, j);
      items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: s < 7 ? s / 7 : 1, kind: 'walk', um: '#4a7a9a' });
    }
    for (const tr of M.trees || []) rustle(g, tr, e);
    items.sort((a, b) => a.y - b.y);
    for (const w of items) drawWalker(g, w, e, lamps);
    Amb.step(dt, e, 'front'); Amb.draw(g);
    weatherFx(g, e, GY + 3); lightFx(g, e, M.night); Amb.draw(g, true);
    for (const L of lamps) glow(g, L.x, L.y, L.rad, L.c, 0.16 * Math.min(1, darkA(e.min) / 0.3));
    return [];
  };

  // 踢館比武的場地：客棧門前（含完整飄揚酒旗＋兩旁觀戰街坊）
  const arenaBg = () => {
    const e = { live: true, min: 9.5 * 60, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: G.weather || 'sunny', dec: Yard201.key() };
    const c = bg('arena', envKey(e), (b) => {
      const m = paintFront(b, e);
      if (m.flag) drawWineFlag(b, m.flag, 1.2);
      if (e.lv === 6) drawXianSkyFx(b, m, 1.2);
      for (let x = 9; x < 316; x += 13 + (hash('g' + x) % 5)) {
        if (Math.abs(x - DX) < m.door.w / 2 + 16) continue;
        const y = GY + 5 + (hash('c' + x) % 6);
        try { const spr = getCharSprite(Front.look()); b.fillStyle = 'rgba(0,0,0,0.22)'; b.fillRect(x - 4, y - 1, 8, 2); b.drawImage(spr.idle, x - 6, y - 18); } catch (err) { Dbg.err(err); }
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

  // 圓潤的陶水缸：圓肚子、兩道弦紋、缸口映著天，冬天水面結薄冰、缸沿積雪
  const drawWaterVat = (g, vx, y, hasLadle, season) => {
    vx = R(vx); y = R(y);
    const pal = K().rampOf('#6a5546'), W = [4, 5, 6, 6, 6, 6, 6, 5, 5, 4], snow = season === 3;
    oval(g, vx + 1, y + 1, 7, 2, SHADE(snow));
    W.forEach((w, k) => { for (let d = -w; d <= w; d++) { const u = d / w, py = y - k; let t = 0.74 - (u + 0.42) ** 2 * 0.62 + (px01(vx + d, py, 4) - 0.5) * 0.14 - (k < 2 ? 0.14 : 0); if (k === 3 || k === 7) t -= 0.16; if (k === 4 || k === 8) t += 0.1; r(g, vx + d, py, 1, 1, K().pick(pal, t, vx + d, py)); } });
    for (let d = -6; d <= 6; d++) { r(g, vx + d, y - 10, 1, 1, d < 3 ? pal[4] : pal[2]); r(g, vx + d, y - 11, 1, 1, Math.abs(d) > 5 ? pal[3] : d < 0 ? pal[5] : pal[4]); }
    r(g, vx - 4, y - 11, 9, 1, snow ? '#a8c8d8' : '#3f7f9e'); r(g, vx - 4, y - 11, 4, 1, snow ? '#e4f0f6' : '#8cc6e0'); r(g, vx + 3, y - 11, 2, 1, snow ? '#7f9fb4' : '#2c5c78');
    if (snow) { snowCap(g, vx - 6, vx - 2, y - 11, 2, vx); snowCap(g, vx + 3, vx + 7, y - 11, 2, vx + 5); }
    if (hasLadle) { pxLine(g, vx - 2, y - 11, vx + 6, y - 15, '#9e7442', 1); pxLine(g, vx - 1, y - 12, vx + 5, y - 15, '#c8995c', 1); r(g, vx - 3, y - 12, 3, 2, '#c89e64'); r(g, vx - 3, y - 12, 2, 1, '#e8c88c'); }
  };

  // 柴棚和劈柴堆：圓木一根一根（樹皮、年輪、深淺都不一樣），旁邊是劈柴的木墩和小斧
  const drawFirewood = (g, x0, y, season) => {
    x0 = R(x0); y = R(y);
    const snow = season === 3;
    r(g, x0 - 2, y + 1, 48, 2, SHADE(snow));
    r(g, x0, y - 15, 36, 15, '#2a190f');
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - row; i++) {
      const lx = x0 + i * 4 + row * 2, ly = y - 4 - row * 3, q = px01(i, row, 9), core = ['#b98a52', '#c89c62', '#d6ae76', '#c0905a'][Math.floor(q * 4)];
      r(g, lx, ly, 4, 4, '#4a3020'); r(g, lx, ly, 3, 1, '#80603e'); r(g, lx, ly, 1, 3, '#6c4c30');
      r(g, lx + 1, ly + 1, 2, 2, core); r(g, lx + 1, ly + 1, 1, 1, lt(core, 0.34)); if (q > 0.55) r(g, lx + 2, ly + 2, 1, 1, '#8a5e34');
      if (snow && row === 3) r(g, lx, ly - 1, 4, 1, i % 2 ? '#ffffff' : '#e4edf6');
    }
    for (const px of [x0 - 2, x0 + 36]) { r(g, px, y - 15, 2, 16, '#5a3c22'); r(g, px, y - 15, 1, 16, '#8a6440'); for (let k = 3; k < 14; k += 4) r(g, px + (k & 1), y - k, 1, 2, '#42290f'); if (snow) r(g, px, y - 16, 2, 1, '#ffffff'); }
    const cx = x0 + 44;
    oval(g, cx + 1, y + 1, 5, 2, SHADE(snow));
    for (let d = -3; d <= 3; d++) { r(g, cx + d, y - 6, 1, 7, d < -1 ? '#946a42' : d > 1 ? '#4e321c' : '#70492a'); if (d & 1) r(g, cx + d, y - 4, 1, 3, '#5a3a20'); }
    r(g, cx - 3, y - 7, 7, 2, '#d4ae72'); r(g, cx - 2, y - 7, 4, 1, '#ecd09a'); r(g, cx - 1, y - 6, 3, 1, '#a87c46');
    if (snow) { r(g, cx - 3, y - 7, 3, 1, '#ffffff'); r(g, cx + 2, y - 6, 2, 1, '#e4edf6'); }
    pxLine(g, cx + 1, y - 7, cx + 6, y - 13, '#7a5430', 1); pxLine(g, cx + 1, y - 8, cx + 5, y - 13, '#a87c4c', 1);
    r(g, cx - 1, y - 9, 3, 3, '#98a2ac'); r(g, cx - 1, y - 9, 2, 1, '#e4eaf0'); r(g, cx - 1, y - 7, 3, 1, '#5c6670');
    if (!snow) for (const [a, b] of [[-7, 2], [6, 3], [-4, 4], [9, 1]]) r(g, cx + a, y + b, 2, 1, '#dcbc88');   // 劈下來的木屑
  };

  // 池塘：石頭圍的小池，水面映著樹影和天光，有荷葉；冬天結冰、冰上有雪和裂紋
  const drawPond = (g, Rn, cx, cy, season, sky, night) => {
    cx = R(cx); cy = R(cy);
    const ice = season === 3, N = K().vnoise, H = K().hash;
    const pal = (ice ? ['#5f8299', '#7fa2b6', '#a2c1d0', '#c4dbe5', '#e6f2f7'] : [dk(mix('#1f4f68', sky, 0.1), 0.2), mix('#1f4f68', sky, 0.1), mix('#33718e', sky, 0.16), mix('#5d9cb6', sky, 0.3), mix('#a8d4e0', sky, 0.4)]).map((c) => rgb(night ? mix(c, '#7d7466', 0.34) : c));   // 夜色蓋上去會變得很藍，晚上先調灰一點
    oval(g, cx + 1, cy + 1, 30, 14, SHADE(ice)); oval(g, cx, cy, 28, 13, ice ? '#6d747a' : '#55513f');
    paintPx(g, cx - 27, cy - 12, cx + 28, cy + 13, (x, y) => {
      const u = (x - cx) / 26, v = (y - cy) / 11, q = u * u + v * v; if (q > 1) return null;
      const up = cy - 11 * Math.sqrt(Math.max(0, 1 - u * u)), dep = y - up;             // 離裡面那一側的池壁多遠
      let t = 0.44 + v * 0.16 + (N(x * 0.07, y * 0.5, 61) - 0.5) * 0.7;
      if (dep < 3) t = 0.02 + dep * 0.07; else if (!ice && u > 0.1 && v < 0.1) t -= 0.2 * N(x * 0.2, y * 0.3, 62);   // 池壁的倒影、樹的倒影
      if (ice) { t += 0.16; const s = N(x * 0.12, y * 0.26, 64); if (s > 0.6 && dep > 2) return s > 0.66 ? rgb(H(x, y, 3) > 0.7 ? '#dfe9f3' : '#fbfdff') : rgb('#c6d5e8'); }
      return pk(pal, clamp(t, 0, 0.99), x, y);
    });
    if (ice) { for (const L of [[-15, 4, -6, -3], [-6, -3, 2, -5], [-6, -3, -1, 3], [4, 6, 12, -1], [12, -1, 18, -2]]) { pxLine(g, cx + L[0], cy + L[1] + 1, cx + L[2], cy + L[3] + 1, '#6f93a8'); pxLine(g, cx + L[0], cy + L[1], cx + L[2], cy + L[3], '#f4fbff'); } }
    else {
      for (let i = 0; i < 7; i++) { const x = cx - 18 + R(Rn() * 32), y = cy - 4 + R(Rn() * 11); r(g, x, y, 3 + R(Rn() * 4), 1, i % 3 ? '#9cd0e0' : '#e2f4f6'); }
      for (const [px, py, rx, ry] of [[cx - 12, cy + 2, 5, 3], [cx + 10, cy - 3, 4, 2], [cx - 5, cy - 4, 3, 2], [cx + 14, cy + 4, 4, 2]]) {
        oval(g, px + 1, py + 1, rx, ry, '#173c40');
        for (let b = -ry; b <= ry; b++) { const w = R(rx * Math.sqrt(1 - (b / (ry + 0.4)) ** 2)); for (let a = -w; a <= w; a++) { if (a > 1 && Math.abs(b) < 1 + (a - 2) * 0.4 && b >= 0 && a > rx - 3) continue; const e = Math.abs(a) === w || Math.abs(b) === ry, t = 0.55 - a / rx * 0.2 - b / ry * 0.26 + (e ? 0.14 : 0) - (a === 0 || a === b ? 0.16 : 0); r(g, px + a, py + b, 1, 1, ['#1f5638', '#2f7242', '#47924c', '#6cb25c', '#9cd07c'][clamp(Math.floor(t * 5), 0, 4)]); } }
      }
      if (season === 1) for (const [fx, fy] of [[cx - 11, cy], [cx + 11, cy - 5]]) { r(g, fx - 3, fy, 7, 1, '#c85a84'); r(g, fx - 2, fy - 1, 5, 1, '#f08cae'); r(g, fx - 2, fy - 2, 2, 1, '#fbb8cc'); r(g, fx + 1, fy - 2, 2, 1, '#f8a4be'); r(g, fx, fy - 3, 1, 2, '#ffdce6'); r(g, fx, fy - 1, 1, 1, '#ffe468'); }
      if (season === 2) for (const [a, b, c] of [[-2, 3, '#e89c32'], [5, 1, '#c8502a'], [-18, -1, '#f0c050'], [2, -3, '#d86a30']]) r(g, cx + a, cy + b, 2, 1, c);
      if (season === 0) for (const [a, b] of [[-3, 4], [4, 2], [-17, 0], [6, 5], [0, -2]]) r(g, cx + a, cy + b, 1 + (a & 1), 1, '#f8c4d4');
    }
    // 池邊的石頭（青苔、積雪）和石縫裡的菖蒲
    const rocks = [[cx - 26, cy + 2, 9, 6], [cx - 18, cy - 9, 10, 5], [cx + 4, cy - 11, 11, 5], [cx + 22, cy - 6, 9, 6], [cx + 25, cy + 5, 10, 6], [cx + 12, cy + 12, 9, 4], [cx - 16, cy + 11, 8, 4]];
    for (const [rx, ry, rw, rh] of rocks) {
      snowy(g, ice, rx - rw, ry - rh - 3, rx + rw, ry + 2, 2, (q) => pxRock(q, rx, ry, rw, rh, ice ? '#8c949c' : '#83857b'));
      if (ice) continue; if (Rn() < 0.6) { r(g, rx - (rw >> 2) - 1, ry - 1, 4, 1, '#4e7e44'); r(g, rx - (rw >> 2), ry - 2, 2, 1, '#74a058'); }
    }
    const reed = ice ? ['#7a6a50', '#9a8a68', '#c4b48c'] : season === 2 ? ['#6e6430', '#a09048', '#d0bc6c'] : ['#2c5c34', '#4c8a46', '#8cc068'];
    for (const [a, b, h] of [[-29, 5, 11], [-27, 6, 9], [-31, 6, 8], [29, -1, 10], [30, 1, 8], [27, 0, 7], [-9, -11, 6], [-7, -12, 7]]) { const lean = a < 0 ? -1 : 1; for (let k = 0; k < h; k++) r(g, cx + a + lean * R(k * k / h / 4), cy + b - k, 1, 1, reed[k > h * 0.6 ? 2 : k > h * 0.25 ? 1 : 0]); if (season === 0 && h > 8) { r(g, cx + a + lean * R(h / 4) - 1, cy + b - h, 3, 2, '#8c7cd0'); r(g, cx + a + lean * R(h / 4), cy + b - h - 1, 1, 1, '#c8bcf4'); } }
  };

  // 石桌、兩張鼓凳（一級是老樹樁），位置對著 REST_SPOTS 最後兩個和 Seat214.PLACE.rest
  const restTable = (g, e) => {
    const snow = e.season === 3, st = K().rampOf('#a29d90'), px = (x, y, t) => r(g, x, y, 1, 1, K().pick(st, t, x, y));
    if (e.lv < 2) {
      oval(g, 285, 112, 9, 3, SHADE(snow));
      const bk = K().rampOf('#6e4c2e');
      for (let k = 0; k < 8; k++) for (let d = -6 - (k < 2 ? 2 - k : 0); d <= 6 + (k < 2 ? 2 - k : 0); d++) r(g, 284 + d, 111 - k, 1, 1, K().pick(bk, 0.66 - d * 0.06 + (K().vnoise(d * 0.9, k * 0.16, 5) - 0.5) * 0.7, 284 + d, 111 - k));
      oval(g, 284, 104, 6, 2, '#a87c48'); oval(g, 284, 104, 5, 1, '#d8b47c'); r(g, 281, 103, 4, 1, '#ecd09a'); r(g, 283, 104, 3, 1, '#b88a52'); r(g, 284, 104, 1, 1, '#8a5e34');
      if (snow) snowCap(g, 278, 284, 104, 2, 5); else { r(g, 277, 109, 2, 2, '#4e7e44'); r(g, 290, 110, 2, 1, '#5c8c4c'); }
      return;
    }
    oval(g, 286, 114, 11, 3, SHADE(snow));
    for (let k = 0; k < 7; k++) { const w = k < 1 || k > 5 ? 4 : 3; for (let d = -w; d <= w; d++) px(284 + d, 113 - k, 0.66 - d * 0.1 + (px01(d, k, 3) - 0.5) * 0.2 - (k === 3 ? 0.16 : 0)); }
    oval(g, 284, 107, 10, 3, st[0]); oval(g, 284, 106, 10, 3, st[1]);
    for (let b = -3; b <= 3; b++) { const w = R(10 * Math.sqrt(1 - (b / 3.4) ** 2)); for (let a = -w; a <= w; a++) px(284 + a, 105 + b, 0.8 - a * 0.016 - b * 0.03 + (K().vnoise(a * 0.5, b * 0.9, 9) - 0.5) * 0.34 - (Math.hypot(a / 7, b / 2) < 1 && Math.hypot(a / 6, b / 1.4) > 1 ? 0.14 : 0)); }
    r(g, 277, 103, 7, 1, st[5]);
    if (snow) snowCap(g, 275, 281, 105, 2, 8);
    r(g, 283, 102, 4, 3, '#7a3c28'); r(g, 283, 102, 2, 1, '#b4684a'); r(g, 282, 103, 1, 1, '#7a3c28'); r(g, 287, 102, 1, 2, '#5c2a1c'); r(g, 284, 101, 2, 1, '#94503a'); r(g, 284, 100, 1, 1, '#c47a58');   // 紫砂壺
    r(g, 279, 104, 2, 1, '#f4f0e4'); r(g, 279, 105, 2, 1, '#b8b2a0'); r(g, 289, 104, 2, 1, '#f4f0e4'); r(g, 289, 105, 2, 1, '#b8b2a0');
    for (const sx of [268, 300]) {
      oval(g, sx + 1, 118, 5, 2, SHADE(snow));
      for (let k = 0; k < 6; k++) { const w = k === 0 || k === 5 ? 3 : 4; for (let d = -w; d <= w; d++) px(sx + d, 118 - k, 0.64 - d * 0.09 + (px01(sx + d, k, 6) - 0.5) * 0.18 - (k === 1 || k === 4 ? 0.12 : 0)); }
      oval(g, sx, 113, 4, 1, st[4]); r(g, sx - 3, 112, 4, 1, st[5]); r(g, sx + 1, 114, 3, 1, st[2]);
      if (snow) { r(g, sx - 4, 113, 2, 1, '#ffffff'); r(g, sx + 3, 113, 1, 1, '#e4edf6'); }
    }
  };
  // 一到三級還沒有池塘，那個角落放一座石磨
  const restMill = (g, x, y, snow) => {
    const st = K().rampOf('#9c9688'), N = K().vnoise, px = (a, b, t) => r(g, x + a, y + b, 1, 1, K().pick(st, t, x + a, y + b));
    // 一段圓柱：頂面 top、橫半徑 rx、直半徑 ry、側面高 h；cut 側面有沒有一道一道鑿的齒痕
    const drum = (top, rx, ry, h, lum, cut) => {
      for (let a = -rx; a <= rx; a++) { const q = R(ry * Math.sqrt(1 - (a / (rx + 0.5)) ** 2)); for (let b = 0; b < h; b++) px(a, top + q + b, 0.5 - a / rx * 0.34 + (N((x + a) * 0.4, (y + top + b) * 0.4, 4) - 0.5) * 0.36 - (cut && (a + 40) % 3 === 0 ? 0.24 : 0) - (b === h - 1 ? 0.24 : 0)); }
      for (let b = -ry; b <= ry; b++) { const w = R(rx * Math.sqrt(1 - (b / (ry + 0.5)) ** 2)); for (let a = -w; a <= w; a++) px(a, top + b, lum - a / rx * 0.1 + (N((x + a) * 0.5, (y + b) * 0.8, 7) - 0.5) * 0.3 + (b === ry || Math.abs(a) >= w - 1 && b > 0 ? 0.16 : 0)); }
    };
    oval(g, x + 3, y + 2, 16, 4, SHADE(snow));
    drum(-6, 11, 3, 6, 0.6); drum(-9, 15, 5, 2, 0.8);                          // 石座、接磨粉的石盤
    for (let a = -11; a <= 11; a++) { const q = R(3.4 * Math.sqrt(1 - (a / 11.5) ** 2)); for (const b of [-q, q]) px(a, -9 + b, 0.2); }                         // 盤上一圈磨槽
    drum(-13, 8, 3, 4, 0.6, true); drum(-19, 8, 3, 5, 0.9, true); for (let a = -8; a <= 8; a++) r(g, x + a, y - 14 + R(3 * Math.sqrt(1 - (a / 8.5) ** 2)), 1, 1, '#2e2923');                 // 下磨盤、上磨盤、中間的磨縫
    r(g, x - 4, y - 20, 3, 1, '#2e2923'); r(g, x - 4, y - 19, 3, 1, '#5c564c');  // 磨眼
    r(g, x + 5, y - 17, 11, 2, '#6e4a2a'); r(g, x + 5, y - 17, 11, 1, '#b08250'); r(g, x + 14, y - 22, 2, 6, '#7a522e'); r(g, x + 14, y - 22, 1, 6, '#c0925c');   // 木柄
    if (snow) { snowCap(g, x - 6, x + 7, y - 20, 2, 4, 1); snowCap(g, x - 14, x - 8, y - 9, 2, 6, 2); snowCap(g, x + 9, x + 15, y - 9, 2, 7, 1); } else { r(g, x - 11, y, 4, 1, '#5c8a4c'); r(g, x + 5, y + 1, 5, 1, '#4e7e44'); r(g, x - 14, y - 6, 3, 1, '#6a8a54'); }
  };

  // 後院地上踩得最多的地方：後門 → 踏腳石 → 院子中間 → 石桌，還有牆邊到水缸、柴堆的那一條。[x0, y0, x1, y1, 半寬]
  const REST_PATH = [[33, 54, 42, 92, 13], [42, 92, 92, 122, 19], [92, 122, 196, 127, 27], [196, 127, 262, 114, 17], [40, 62, 206, 60, 7]];
  const REST_SWEPT = [[33, 54, 42, 92, 12], [42, 92, 88, 122, 13], [88, 122, 200, 129, 17], [200, 129, 262, 114, 13], [40, 58, 206, 57, 6]];   // 冬天掃開的路窄一點
  const REST_STONE = [[25, 57, 15, 5], [29, 64, 14, 5], [32, 72, 16, 5], [36, 80, 15, 5], [40, 88, 14, 5]];
  const EARTH = ['#a78c66', '#a48a60', '#a68a5e', '#8b7b69'];                    // 四季的泥土（冬天是凍住的灰土）

  // 牆腳石：一塊一塊的條石，深淺不同，上緣亮、接縫暗，縫裡長青苔
  const restPlinth = (g, c) => {
    const pal = K().rampOf(c), H = K().hash, N = K().vnoise;
    for (let x = -3, i = 0; x < 320; i++) {
      const w = 9 + Math.floor(H(i, 2, 5) * 8), q = (H(i, 1, 5) - 0.5) * 0.3;
      for (let a = 0; a < w; a++) for (let y = 46; y < 52; y++) r(g, x + a, y, 1, 1, a === w - 1 ? pal[1] : K().pick(pal, 0.6 + q + (y === 46 ? 0.3 : y === 51 ? -0.3 : 0) + (a === 0 ? 0.14 : 0) + (N((x + a) * 0.35, y * 0.5, 6) - 0.5) * 0.36, x + a, y));
      if (H(i, 3, 5) > 0.5) { r(g, x + w - 2, 50, 3, 1, '#5c7c48'); r(g, x + w - 1, 49, 1, 1, '#7a9c5a'); }
      x += w;
    }
  };
  // 一、後牆：灰泥或木板、柱子、牆腳石、屋簷
  const restWall = (g, e, F) => {
    const P = K(), snow = e.season === 3, rp = ROOF[F.roof], wall = e.weather === 'rain' ? dk(F.wall, 0.06) : F.wall;
    if (e.lv === 1) { P.planks(g, 0, 7, 320, 46, wall, { bw: 6, seed: 4, eave: 5 }); for (let x = 0; x < 320; x++) { r(g, x, 30, 1, 1, px01(x >> 2, 1) > 0.3 ? lt(F.beam, 0.2) : F.beam); r(g, x, 31, 1, 1, dk(F.beam, 0.1)); r(g, x, 32, 1, 1, 'rgba(24,14,8,0.3)'); } }
    else P.plaster(g, 0, 7, 320, 46, wall, { seed: 20 + e.lv, eave: 5, damp: 10 - e.lv, dampC: mix(wall, '#7c8068', 0.5), brick: e.lv === 2 ? '#a87a5c' : null });
    restPlinth(g, e.lv >= 4 ? '#a5a195' : '#948a78');
    if (e.lv > 1) {
      r(g, 0, 8, 320, 2, F.beam); r(g, 0, 8, 320, 1, lt(F.beam, 0.14)); r(g, 0, 10, 320, 1, dk(F.beam, 0.36));
      if (e.lv >= 5) for (let x = 0; x < 320; x++) if ((x % 13) > 1) r(g, x, 9, 1, 1, x % 13 === 7 ? '#fff0b0' : '#e0b04c');
      for (let x = 0; x < 320; x += 52) {
        for (let y = 7; y < 52; y++) { r(g, x, y, 1, 1, lt(F.beam, px01(x, y >> 1, 3) > 0.2 ? 0.28 : 0.1)); r(g, x + 1, y, 2, 1, px01(x + 1, y >> 2, 5) > 0.86 ? dk(F.beam, 0.14) : F.beam); r(g, x + 3, y, 1, 1, dk(F.beam, 0.34)); }
        r(g, x + 4, 11, 2, 36, 'rgba(40,24,16,0.12)');                          // 柱子在牆上的影子
        r(g, x - 1, 47, 6, 5, '#8a867e'); r(g, x - 1, 47, 6, 1, '#d0ccc0'); r(g, x - 1, 48, 2, 4, '#aaa69a'); r(g, x + 4, 48, 1, 4, '#5e5a54');
        if (e.lv >= 3) { const dc = e.lv >= 5 ? '#e8be50' : lt(F.beam, 0.2); r(g, x - 3, 11, 3, 1, dc); r(g, x - 2, 12, 2, 1, dk(dc, 0.2)); r(g, x + 4, 11, 3, 1, dc); r(g, x + 4, 12, 2, 1, dk(dc, 0.2)); }
      }
    }
    // 屋簷：茅草一束一束、瓦一壟一壟，冬天積雪掛冰柱
    if (F.roof === 'thatch') {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 320; x++) { const v = px01(x, 0, 3) * 0.6 + px01(x, y >> 1, 4) * 0.4; r(g, x, y, 1, 1, rp[y === 6 ? (v > 0.6 ? 1 : 0) : v > 0.7 ? 3 : v < 0.28 ? 0 : v < 0.5 ? 1 : 2]); }
      for (let x = 0; x < 320; x++) r(g, x, 7, 1, 1 + R(px01(x, 1, 8) * 2), px01(x, 2, 8) > 0.5 ? rp[1] : rp[0]);
    } else for (let x = 0; x < 320; x++) {
      const m = x & 3, q = px01(x >> 2, 2, 6);
      for (let y = 0; y < 7; y++) { let c = m === 0 ? (q > 0.7 ? rp[2] : rp[3]) : m === 1 ? rp[2] : m === 2 ? rp[0] : rp[1]; if (m < 2 && (y + (q > 0.5 ? 1 : 0)) % 4 === 2) c = m ? rp[1] : rp[2]; if (y === 5) c = mix(rp[0], rp[1], m === 0 ? 0.9 : 0.3); if (y === 6) c = m < 2 ? (F.gold ? '#e4be54' : rp[3]) : (F.gold ? '#8e6420' : rp[0]); r(g, x, y, 1, 1, c); }
      if (m === 0) r(g, x, 7, 1, 1, F.gold ? '#c89a3c' : rp[2]);
    }
    if (snow) {
      const N = P.vnoise;
      for (let x = 0; x < 320; x++) { const h = 3 + R(N(x * 0.07, 1, 8) * 3 + N(x * 0.31, 2, 8) * 1.6); for (let y = 0; y < h; y++) r(g, x, y, 1, 1, y === h - 1 ? '#a9bdd8' : y === h - 2 ? '#dbe6f1' : '#f8fbfe'); }
      for (let x = 3; x < 320; x += 5 + Math.floor(px01(x, 3, 3) * 9)) { const l = 2 + R(px01(x, 5, 3) * 4); r(g, x, 7, 1, l, '#dcecf6'); r(g, x, 7 + l, 1, 1, '#ffffff'); }
    }
    for (let x = 0; x < 320; x++) for (let y = 8; y < 14; y++) if ((14 - y) * 2.6 > BAYER4[y & 3][x & 3]) r(g, x, y, 1, 1, 'rgba(24,14,16,0.2)');   // 簷下的影子
  };

  // 二、後門和窗：門裡看得到走道的地板和架子，布簾有褶子
  const restDoor = (g, e, F, lit, meta) => {
    const b = K().rampOf(F.beam);
    r(g, 20, 12, 26, 40, b[0]);
    for (let y = 13; y < 52; y++) { r(g, 21, y, 1, 1, b[4]); r(g, 22, y, 2, 1, px01(1, y >> 1, 2) > 0.75 ? b[2] : b[3]); r(g, 42, y, 2, 1, px01(2, y >> 1, 2) > 0.7 ? b[1] : b[2]); r(g, 44, y, 1, 1, b[1]); }
    r(g, 21, 13, 24, 1, b[5]); r(g, 21, 14, 24, 2, b[3]); r(g, 24, 16, 18, 1, b[0]);
    r(g, 24, 17, 18, 35, '#1c100c');
    const I = lit ? ['#3a2012', '#6a3e1e', '#a8682e', '#e0a050', '#ffd890'] : ['#22140e', '#33201a', '#452c1e', '#5a3c26', '#6e4c30'];
    for (let y = 19; y < 45; y++) for (let x = 26; x < 40; x++) r(g, x, y, 1, 1, K().pick(I, (lit ? 0.5 : 0.3) + (33 - Math.abs(x - 33) * 1.6 - 28) * 0.03 - Math.abs(y - 34) * 0.012, x, y));
    r(g, 27, 28, 5, 1, I[0]); r(g, 28, 25, 2, 3, I[3]); r(g, 27, 36, 5, 1, I[0]); r(g, 27, 33, 2, 3, I[2]); r(g, 30, 33, 2, 3, I[3]); r(g, 36, 24, 1, 21, I[0]);   // 走道的架子、柱子
    for (let y = 45; y < 52; y++) { const w = R((y - 45) * 0.5); r(g, 26 - w, y, 14 + w * 2, 1, (y & 1) ? I[2] : I[3]); } for (const a of [29, 33, 37]) pxLine(g, a, 45, a + (a - 33) * 0.8, 51, I[1]);
    const cc = e.lv >= 4 ? '#9e382a' : '#4a6a80', cp = K().rampOf(cc);
    for (let x = 24; x < 42; x++) { const f = [3, 4, 3, 2, 1][(x - 24) % 5], l = x === 32 || x === 33 ? 3 : 7 + ((x >> 1) & 1); for (let y = 17; y < 17 + l; y++) r(g, x, y, 1, 1, cp[y === 17 ? 1 : y === 16 + l ? 5 : f]); }
    r(g, 23, 16, 20, 1, '#c8a060');
    // 石門階：兩塊石條
    const st = K().rampOf('#aaa598'); for (let x = 18; x < 48; x++) { const n = (K().vnoise(x * 0.3, 1, 4) - 0.5) * 0.5; r(g, x, 52, 1, 1, st[5]); r(g, x, 53, 1, 1, K().pick(st, 0.66 + n, x, 53)); r(g, x, 54, 1, 1, K().pick(st, 0.5 + n, x, 54)); r(g, x, 55, 1, 1, st[1]); r(g, x, 56, 1, 1, 'rgba(20,12,8,0.3)'); } r(g, 33, 53, 1, 2, st[1]);
    if (e.season === 3) { snowCap(g, 18, 23, 52, 1, 2); snowCap(g, 44, 48, 52, 1, 3); }
    if (e.lv >= 2) { lantern(g, 49, 20, false, e.lv === 6 ? '#2eb8aa' : '#dc3428', lit); meta.lamps.push({ x: 49, y: 22, c: e.lv === 6 ? '#78fff0' : '#ffb860', rad: 12 }); }
    for (const x of [70, 118]) { lattice(g, x, 18, 22, 14, lit, e.lv >= 4); if (e.season === 3) snowCap(g, x - 2, x + 24, 33, 2, x); else if (e.lv > 1) for (let k = 0; k < 9; k++) if (px01(k, x, 2) > 0.35) r(g, x + 1 + (px01(k, x, 3) > 0.5 ? 0 : 19), 35 + k, 1, 1, dk(F.wall, 0.16)); }   // 窗台積雪、雨水流下來的痕跡
  };

  // 三、靠牆放的小東西：竹掃帚、醃菜的陶甕、掛在簷下的辣椒和蒜頭
  const restWallThings = (g, e) => {
    const P = K(), snow = e.season === 3;
    pxLine(g, 57, 30, 54, 45, '#7a5a30'); pxLine(g, 58, 30, 55, 45, '#b08c50'); for (let k = 0; k < 9; k++) { const w = 2 + (k >> 1); for (let d = -w; d <= w - 1; d++) r(g, 54 + d - (k >> 3), 45 + k, 1, 1, px01(d, k >> 1, 6) > 0.5 ? '#c8a860' : px01(d, 1, 6) > 0.4 ? '#a08040' : '#6e5628'); } r(g, 52, 46, 5, 1, '#8e3a28');
    P.jar(g, 101, 53, 5, '#7a4e36', { snow: snow ? P.snowPal(true) : null }); P.jar(g, 111, 54, 4, '#5c5a50', { snow: snow ? P.snowPal(true) : null });
    for (const [x, c, d, n] of [[99, '#c8322a', '#7e1c1c', 7], [105, '#ece4cc', '#b0a484', 6], [146, '#c8322a', '#7e1c1c', 6]]) { r(g, x, 11, 1, 3, '#6a5030'); for (let k = 0; k < n; k++) { const s = k & 1 ? 1 : -1; r(g, x, 14 + k * 2, 1, 2, '#6a5030'); r(g, x + s, 14 + k * 2, 1, 2, c); r(g, x + s * 2, 15 + k * 2, 1, 2, k % 3 ? c : d); r(g, x - s, 15 + k * 2, 1, 1, d); } }
  };

  // 四、院子的地：踩實的泥土，踩得多的地方磨得發亮；草從牆根、樹根、池邊、院子邊上長過來
  const restGround = (g, e, s) => {
    const N = K().vnoise, H = K().hash, hz = -60, near = nearOf(hz), rain = e.weather === 'rain' || e.wet, snow = e.season === 3, tidy = e.lv >= 3, seed = 40 + e.lv;
    const path = field(46, 180, trail(REST_PATH, 21, 18)), pal = grassPal(s, rain ? 0.12 : 0), sw = swardPx(pal.map(rgb), near, hz, 12);
    const grass = field(51, 181, (x, y) => {
      const e1 = Math.max(1.15 - x / (tidy ? 17 : 10), 1.15 - (180 - y) / (tidy ? 13 : 8), 1 - (320 - x) / 13, 1.36 - Math.hypot((x - 284) / 27, (y - 97) / 8), e.lv >= 4 ? 2.02 - Math.hypot((x - 284) / 29, (y - 158) / 14) : 1.3 - Math.hypot((x - 285) / 22, (y - 160) / 9), 0.62 - (y - 52) / 9);
      const wild = clamp((N(x * 0.055, y * 0.1, 35) - 0.55) * 3.2, 0, 0.56) * (path(x, y) < 0.5 ? 1 : 0.3);                                // 院子中間零星冒出來的一小塊
      return Math.max(clamp(e1, 0, 1.05), wild) + (N(x * 0.045, y * 0.085, 31) - 0.5) * 0.8 + (N(x * 0.16, y * 0.3, 32) - 0.5) * 0.44 + (H(x, y >> 1, 36) - 0.5) * (wild > e1 ? 0.5 : 0.16) + 0.16 - path(x, y) * 0.75 - (e.lv >= 4 || y < 152 ? clamp(1.3 - Math.hypot((x - 291) / 15, (y - 139) / 11), 0, 1) : 0);
    });
    const TH = snow ? 9 : 0.72, moss = rgb(mix('#5a6a40', dk(EARTH[e.season], 0.3), 0.35)), mud = dk(EARTH[e.season], rain ? 0.24 : 0);
    soil(g, 52, 180, mud, {
      hz, seed,
      tone: (x, y) => {
        let t = path(x, y) * 0.17 - 0.05 - (y < 57 ? (57 - y) * 0.07 : y < 68 ? (68 - y) * 0.008 : 0) - (y > 166 ? (y - 166) * 0.006 : 0);
        const sd = Math.hypot((x - 299) / 40, (y - 105) / 14); if (sd < 1.1 && !snow && e.peach !== 'dry') t -= clamp((1.1 - sd) * 0.9, 0, 0.26) * (N(x * 0.22, y * 0.42, 44) > 0.63 ? 0.1 : 1);   // 大樹的影子，葉縫漏下幾點光
        return t;
      },
      over: (x, y, t) => {
        const v = grass(x, y);
        if (v > TH) return sw(x, y, grass(x, y - 1) > TH, grass(x, y + 1) > TH, t < 0.3 ? -0.14 : 0);
        if (grass(x, y - 1) > TH) return pk(rampRgb0(mud), 0.12, x, y);                          // 草邊底下的影子
        return y < 62 && v > 0.42 && H(x, y, 5) > 0.4 ? moss : null;
      },
    });
    // 碎石：靠牆和邊上多，走道上少；近的大
    const st = K().rampOf(snow ? '#8f8f90' : rain ? '#807a70' : '#a39c8c');
    for (let i = 0; i < 70; i++) { const y = 57 + Math.floor((i / 70) ** 0.85 * 121), x = Math.floor(H(i, 1, 51) * 316), v = grass(x, y); if (v > TH || H(i, 2, 51) < path(x, y) * 0.85) continue; pebble(g, x, y, 1 + H(i, 3, 51) ** 2 * 4.6 * near(y), st); }
    // 草叢：長在草地的邊上和牆根，遠的小、近的大
    const list = []; for (let i = 0; i < 420; i++) { const x = Math.floor(H(i, 5, 52) * 319), y = 56 + Math.floor(H(i, 6, 52) * 123), v = grass(x, y); if (snow ? v > 0.72 && H(i, 7, 52) > 0.62 : (v > 0.6 && v < 0.98 && H(i, 7, 52) > 0.35) || (v >= 0.98 && H(i, 7, 52) > 0.62)) list.push([x, y, i]); }
    list.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => tuft(g, x, y, near(y) * (0.75 + H(i, 8, 52) * 0.85), snow ? DRY : tuftPal(pal, sw.tone(x, y)), i, !snow && H(i, 9, 52) > 0.86 ? s.flower[i % 3] : null));
    if (rain) for (const [x, y, a, b] of [[70, 109, 15, 4], [236, 141, 14, 4], [128, 111, 12, 3], [186, 160, 21, 5], [104, 162, 13, 4]]) puddle(g, x, y, a, b, isNight(e.min) ? '#707178' : '#8b9cab', x);
    return { path, near, pal };
  };
  const rampRgb0 = ((m) => (c) => m[c] || (m[c] = rampRgb(c)))({});

  // 五、冬天：蓋上一層雪，後門到石桌掃出一條路，簷下淋不到的地方是乾的，沒掃的雪上有腳印
  const restSnow = (g, e, near) => {
    const N = K().vnoise, sw = trail(REST_SWEPT, 25, 7), pond = e.lv >= 4;
    const clear = field(46, 180, (x, y) => Math.max(sw(x, y) - (N(x * 0.12, y * 0.2, 19) > 0.7 ? 0.3 : 0), clamp(0.5 + (55.5 - y + (N(x * 0.1, 1, 6) - 0.5) * 3) / 4, 0, 1), clamp(1.02 - Math.hypot((x - 284) / 13, (y - 98) / 4.5) * 0.5 + (N(x * 0.2, y * 0.3, 7) - 0.5) * 0.5, 0, 0.9)));
    snowGround(g, 52, 180, { hz: -60, seed: 9, thick: 3, clear, tone: (x, y) => { const sd = Math.hypot((x - 299) / 40, (y - 105) / 14); return (sd < 1.1 ? -clamp((1.1 - sd) * 0.8, 0, 0.24) * (N(x * 0.22, y * 0.42, 44) > 0.6 ? 0.2 : 1) : 0) - (y < 60 ? (60 - y) * 0.02 : 0); } });
    prints(g, [[70, 118], [58, 134], [44, 146], [30, 152]], near); prints(g, [[196, 142], [214, 154], [238, 162]], near); prints(g, [[150, 146], [138, 160], [128, 178]], near);
    if (!pond) prints(g, [[238, 162], [262, 160]], near);
    snowHeap(g, 17, 90, 27, 9, 3); snowHeap(g, 250, 61, 18, 8, 9); snowHeap(g, 306, 134, 24, 8, 7); for (let i = 0; i < 9; i++) snowHeap(g, 96 + i * 15 + K().hash(i, 1, 5) * 8, 109 + Math.abs(i - 5) * -0.8 + K().hash(i, 2, 5) * 3, 8 + K().hash(i, 3, 5) * 7, 3, 20 + i);
  };

  const paintRest = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = rng(4600 + e.lv), lit = isDusk(e.min), snow = e.season === 3, meta = { lamps: [] };
    restWall(g, e, F); restDoor(g, e, F, lit, meta); restWallThings(g, e);
    const { near, pal } = restGround(g, e, s);
    if (e.lv >= 3) REST_STONE.forEach(([x, y, w, h], i) => slab(g, x, y, w, h, snow ? '#9a9c9e' : e.weather === 'rain' ? '#868178' : '#a8a396', 7 + i));
    if (snow) { restSnow(g, e, near); if (e.lv >= 3) REST_STONE.forEach(([x, y, w, h], i) => slab(g, x, y, w, h, '#9a9c9e', 7 + i, true)); }
    else if (e.lv >= 3) REST_STONE.forEach(([x, y, w, h], i) => { tuft(g, x - 1, y + h, 0.7, pal, i); if (i & 1) tuft(g, x + w, y + h - 1, 0.6, pal, i + 20); else tuft(g, x + w - 3, y + h + 2, 0.5, pal, i + 40, s.flower[i % 3]); });
    // 花瓣、落葉：樹下最多，順著風往左邊飄
    const PT = e.peach === 'blossom', LF = PT ? ['#f8c4d4', '#f2a8bf', '#fde6ec'] : [['#7fb05a', '#b8cc70'], ['#6f9c48', '#a8b858'], ['#e89c32', '#c8502a', '#f0c050', '#a8622c', '#d87830']][e.season];
    const lr = rng(77); if (LF) litter(g, lr, PT ? 58 : [18, 16, 96][e.season], LF, (i) => { const a = lr(), b = lr(); return i % 3 ? [284 - (a ** 1.7) * 130 + (b - 0.5) * 60, 98 + (b - 0.4) * 46 + a * 24] : [a * 318, 58 + b * 120]; }, near, (x, y) => y > 57 && !(e.lv >= 4 && Math.hypot((x - 284) / 30, (y - 158) / 14) < 1));

    drawWaterVat(g, 155, 52, true, e.season); drawWaterVat(g, 172, 52, false, e.season); drawFirewood(g, 190, 52, e.season);
    drawLaundryPoles(g, true, e.season);      // v161：拆出來，站在竹竿後面的人畫完再蓋一次
    meta.tree = tree(g, Rn, 284, 96, 68, s, e.season, e.peach);
    restTable(g, e);

    // v201：假山擺在池塘後面、溫泉在柴堆前面的空地（買了才有，art-09 的 Yard201）
    const [, lampLv, , rockLv, springLv] = [0, 1, 2, 3, 4].map((i) => Yard201.lv(e, i));
    if (rockLv) { Yard201.rockery(g, 287, 147, rockLv, e.season); meta.fall = { x: 291, y: 135, h: e.lv >= 4 ? 15 : 11 }; }
    if (springLv) Yard201.spring(g, 217, 73, springLv, e.season, lit, meta);
    if (e.lv >= 4) { drawPond(g, Rn, 284, 158, e.season, skyStops(e)[2], isNight(e.min)); meta.pond = { x: 284, y: 158 }; } else if (!rockLv) restMill(g, 285, 160, snow);
    for (const [lx, ly] of lampLv ? [[246, 168], [13, 104]] : e.lv >= 5 ? [[246, 168]] : []) {
      snowy(g, snow, lx - 10, ly - 36, lx + 11, ly + 2, 2, (q) => { if (lampLv >= 2) Yard201.lamp2(q, lx, ly, lit); else stoneLantern(q, lx, ly, lit); });
      meta.lamps.push({ x: lx, y: ly - 17, c: '#ffd074', rad: 16 });
    }
    if (e.lv >= 3) for (const [bx, bh] of [[5, 58], [11, 46], [16, 52], [22, 34]]) yardBamboo(g, Rn, bx, 180, bh + R(Rn() * 10), e.season);
    if (lit || isDawn(e.min)) meta.night = lightMaps(e, { px: allPx(g), tone: restTone(e), L: restLights(e, F, meta, springLv) });
    return meta;
  };
  // 角落的竹子：竹竿一節一節，葉子一撮一撮往下垂；冬天葉上壓著雪
  const yardBamboo = (g, Rn, x, y, h, season) => {
    const c = season === 3 ? '#6f9078' : season === 2 ? '#7a9044' : '#4c8a48', pal = K().rampOf(c), lf = K().rampOf(season === 3 ? '#5c8068' : season === 2 ? '#93983e' : '#3f8244'), tilt = (Rn() - 0.4) * 0.09, px = (k) => R(x + k * tilt + (k / h) ** 2 * 3);
    for (let k = 0; k < h; k++) { const a = px(k), n = (k + (x & 7)) % 9 === 0; r(g, a, y - k, 1, 1, n ? pal[5] : pal[4]); r(g, a + 1, y - k, 1, 1, n ? pal[4] : pal[3]); r(g, a + 2, y - k, 1, 1, n ? pal[2] : pal[1]); if (n) r(g, a, y - k + 1, 3, 1, pal[0]); }
    for (let k = R(h * 0.36); k < h + 2; k += 5 + Math.floor(Rn() * 4)) {
      const d = Rn() < 0.5 ? -1 : 1, bx = px(Math.min(k, h - 1)) + (d > 0 ? 2 : 0), by = y - k, l = 4 + Math.floor(Rn() * 4); pxLine(g, bx, by, bx + d * l, by - 2, pal[1]);
      for (let j = 0; j < 5; j++) { const ax = bx + d * (l - 3 + j * 1.6), ay = by - 2 + (j & 1), len = 4 + Math.floor(Rn() * 3), dx = d * (0.5 + j * 0.12), t = j === 4 ? 5 : 2 + (j % 3); for (let q = 0; q < len; q++) r(g, ax + dx * q, ay + q * 0.75, 1, 1, lf[Math.max(1, t - (q > len - 2 ? 1 : 0))]); if (season === 3 && j < 3) r(g, ax, ay - 1, 2, 1, '#ffffff'); }
    }
  };
  // 夜裡哪裡暗、哪裡有月光：簷下、樹下、竹叢暗；院子中間月光照得到
  const restTone = (e) => (x, y) => {
    if (y < 52) return y < 14 ? (y < 7 ? 0.35 : -0.7) : -0.18 - (y > 44 ? 0.1 : 0);
    let t = -0.12 + 1.05 * clamp(1.3 - Math.hypot((x - 152) / 128, (y - 126) / 48), 0, 1) - (y < 62 ? (62 - y) * 0.06 : 0);
    if (Math.hypot((x - 284) / 36, (y - 55) / 24) < 1) t = 0.15 - (y - 30) * 0.012;            // 樹冠：上面有月光
    const sd = Math.hypot((x - 290) / 42, (y - 104) / 14); if (sd < 1) t -= (1 - sd) * 0.5;                                                            // 樹下暗一點，石桌邊的人還看得清楚
   
    if (x < 34 && y > 112) t -= 0.3; if (e.lv >= 4 && Math.hypot((x - 284) / 25, (y - 158) / 10) < 1) t += 0.35;   // 池水映著天
    return t;
  };
  const restLights = (e, F, meta, spring) => {
    if (!isDusk(e.min)) return [];
    const L = [['self', 24, 17, 18, 35], ['halo', 33, 38, 25, 0.75], ['beam', 22, 44, 53, 96, 12, 1.05], ['pool', 34, 60, 34, 16, 0.45]];
    for (const x of [70, 118]) L.push(['self', x, 18, 22, 14], ['halo', x + 11, 25, 24, 0.75], ['beam', x - 2, x + 24, 56, 90, 9, 0.6, 3], ['pool', x + 11, 62, 30, 12, 0.25]);
    for (const q of meta.lamps) { const c = q.c === '#78fff0' ? JADE : FIRE; L.push(['halo', q.x, q.y, q.rad * 1.7, 1, c]); if (q.rad === 16) L.push(['self', q.x - 2, q.y, 5, 4], ['pool', q.x, q.y + 19, 34, 13, 0.75, c]); else if (q.rad === 12) L.push(['self', q.x - 2, q.y - 2, 5, 6], ['pool', q.x, 57, 24, 9, 0.35, c]); }
    if (spring) L.push(['pool', 217, 74, 34, 13, 0.3]);
    return L;
  };

  const Rest = {
    list() {
      const ids = State.joined().filter(id => State.available(id) && LOOKS[id] && (!G.companions[id].job || G.companions[id].job === 'rest'));
      const used = {}, out = [], N = REST_SPOTS.length;
      const seats = G.innLevel >= 2 ? Seat214.PLACE.rest() : [];   // v214：最後兩個位置是石桌旁的石凳：坐著，只給能坐著做事的人（一級是老樹樁，站在旁邊）
      for (const id of ids.slice(0, N)) {
        const L = typeof LIFE !== 'undefined' ? LIFE[id] : null, sit = Seat214.SITS[(L && L.act) || 'abacus'];
        let h = hash(id) % N; for (let i = 0; i < N && (used[h] || (h >= N - 2 && seats.length && !sit)); i++) h = (h + 1) % N; used[h] = 1;
        const s = seats[h - (N - 2)];
        out.push({ id, look: LOOKS[id], x: s ? s.x : REST_SPOTS[h].x, y: s ? s.y : REST_SPOTS[h].y, seat214: s, act: (L && L.act) || 'abacus', phase: (hash(id) % 97) / 9, moving: false, text: (L && L.doing) || '撥著算盤算帳' });
      }
      return out;
    },
  };
  // 曬衣竹竿與竿上的繩子（兩根竹竿 x 58、140，竿腳在 y 85）。shadow：連地影一起畫（只有畫背景時要）
  const LAUNDRY_Y = 85;   // v161：腳站在這條線後面（y 比較小）的人，畫在衣服和竹竿後面
  const drawLaundryPoles = (g, shadow, season) => {
    for (const px of [58, 140]) {
      if (shadow) { r(g, px + 1, 85, 6, 1, 'rgba(20,12,8,0.28)'); r(g, px, 86, 4, 1, 'rgba(20,12,8,0.2)'); }
      r(g, px, 57, 2, 29, '#7a6c3e'); r(g, px, 57, 1, 29, '#b4a464');
      for (let ky = 64; ky < 84; ky += 7) { r(g, px, ky, 2, 1, '#4e4426'); r(g, px, ky - 1, 1, 1, '#d8ca8c'); }
      r(g, px - 1, 56, 4, 2, '#6c5e36'); r(g, px - 1, 55, 1, 1, '#8c7a48'); r(g, px + 2, 55, 1, 1, '#6c5e36');   // 頂端竹叉
    }
    r(g, 58, 59, 84, 1, '#5c4e32'); r(g, 59, 60, 82, 1, '#8c7a52');
    if (season === 3) { snowCap(g, 60, 140, 58, 1, 4); for (const px of [58, 140]) r(g, px - 1, 55, 4, 1, '#ffffff'); }
  };
  // 有形狀的晾曬衣物（對襟衫、圍裙、長裙、手巾、外袍）
  const CLOTH = [
    { c: '#ebe2d0', w: 9, h: 12, shape: 'robe', trim: '#b8a88e' },
    { c: '#5c7fa8', w: 8, h: 10, shape: 'tunic', trim: '#c8d6e6' },
    { c: '#c45242', w: 10, h: 13, shape: 'robe', trim: '#e8c474' },
    { c: '#e6cf8e', w: 7, h: 9,  shape: 'towel', trim: '#c4a65e' },
    { c: '#6fa074', w: 9, h: 11, shape: 'tunic', trim: '#d8ecd8' },
    { c: '#f2f0ea', w: 11, h: 8, shape: 'towel', trim: '#c8c2b4' },
  ];
  const drawCloth = (g, cl, x, t, i, wind) => {
    const sw = Math.sin(t * 1.6 + i * 1.1) * wind;
    const hi = lt(cl.c, 0.14), lo = dk(cl.c, 0.2);
    for (let k = 0; k < cl.h; k++) {
      const ox = R(sw * k / cl.h);
      let lx = x + ox, ww = cl.w;
      if (cl.shape === 'robe' && k >= 1 && k <= 4) { lx -= 1; ww += 2; } // 展開的衣袖
      if (cl.shape === 'tunic' && k >= 1 && k <= 3) { lx -= 1; ww += 2; }
      r(g, lx, 60 + k, ww, 1, k === 0 ? lo : cl.c);
      r(g, lx, 60 + k, 1, 1, hi);
      r(g, lx + ww - 1, 60 + k, 1, 1, lo);
      if (k === cl.h - 1) r(g, lx, 60 + k, ww, 1, cl.trim);
      if (cl.shape === 'robe' && k > 0 && k < cl.h - 1) r(g, lx + (ww >> 1), 60 + k, 1, 1, lo); // 交領衣襟線
    }
    // 夾衣小竹夾
    r(g, x + 2, 59, 1, 2, '#6a4e2e');
    r(g, x + cl.w - 3, 59, 1, 2, '#6a4e2e');
  };

  const drawRest = (g, e, dt) => {
    const c = bg('rest', envKey(e), (b) => paintRest(b, e));
    const t = T();
    g.drawImage(c.cv, 0, 0);
    Yard201.live(g, c.meta, t, e.season);   // v201：溫泉的熱氣、假山的流水
    const wind = e.weather === 'sunny' ? 1 : 2;
    // v161（作者 2026-12-20：「後院的曬衣服，人物在衣服後面時也要被遮住」）：
    //   腳站在竹竿那條線後面（y < LAUNDRY_Y）的人先畫，再畫衣服、蓋一次竹竿和繩子；其他人照舊畫在衣服前面
    const ents = (View45.cast ? View45.cast.slice() : Rest.list()).sort((a, b) => Seat214.z(a) - Seat214.z(b));   // v140：劇情演出時只畫演出的人；v214：坐椅子的人畫在椅子前面
    const back = ents.filter((p) => p.y < LAUNDRY_Y), front = ents.filter((p) => p.y >= LAUNDRY_Y);
    for (const p of back) Sim.drawEntity(g, p, e.min);
    if (back.length) drawLaundryPoles(g, false, e.season);
    if (e.weather !== 'rain' && e.weather !== 'snow') {
      CLOTH.forEach((cl, i) => drawCloth(g, cl, 63 + i * 13, t, i, wind));
    }
    if (c.meta.pond && e.season !== 3) {
      // 池中兩尾悠游錦鯉（紅白＋金橘，帶游動擺尾與水紋微光）
      const px = c.meta.pond.x, py = c.meta.pond.y;
      for (let k = 0; k < 2; k++) {
        const a = t * (k ? -0.38 : 0.48) + k * 2.4;
        const fx = px + R(Math.cos(a) * (k ? 10 : 14)), fy = py + R(Math.sin(a) * (k ? 4 : 5));
        const dir = (k ? Math.sin(a) < 0 : Math.sin(a) > 0) ? -1 : 1;
        r(g, fx, fy + 1, 3, 1, 'rgba(10,30,46,0.35)'); // 水下魚影
        r(g, fx, fy, 3, 1, k ? '#f2b838' : '#ee5a28');
        r(g, fx + (dir > 0 ? 1 : 1), fy, 1, 1, k ? '#fff2b0' : '#fff6ee'); // 錦鯉白斑
        const tailY = fy + (Math.floor(t * 6 + k) % 2 ? 0 : -1);
        r(g, fx + (dir > 0 ? -1 : 3), tailY, 1, 1, k ? '#f6d878' : '#f8a878');
      }
    }
    rustle(g, c.meta.tree, e);
    for (const p of front) Sim.drawEntity(g, p, e.min);
    Amb.step(dt || 0, e, 'rest'); Amb.draw(g);
    weatherFx(g, e, 58); lightFx(g, e, c.meta.night); Amb.draw(g, true);
    if (View45.cast) return [];
    return ents.map(p => ({ x: p.x, y: p.y, text: `<b>${State.name(p.id)}</b>　${p.text}` }));
  };

  // ============================================================
  //  三、田地（精繪田壟、十種仙凡作物、竹籬、石井、稻草人、農筐）
  // ============================================================
  const CROP = {
    veg:        { kind: 'leaf',       a: '#387e30', b: '#62b248', c: '#a4e078', stem: '#edf4dc' },
    chili:      { kind: 'chili',      a: '#2e7232', b: '#529c46', f: '#e63828', f2: '#ff8a60' },
    mushroom:   { kind: 'shroom',     a: '#68442a', b: '#9c6e44', c: '#c89a68', f: '#f0e2c6' },
    tea:        { kind: 'tea',        a: '#225830', b: '#367e40', f: '#a8e868', f2: '#d8f898' },
    peach:      { kind: 'tree',       a: '#387e3c', b: '#60aa50', f: '#f6869c', f2: '#ffd4c8' },
    lingzhi:    { kind: 'lingzhi',    a: '#6e1e18', b: '#b83624', c: '#e45c38', f: '#f8dc84', glow: true },
    osmanthus:  { kind: 'osmanthus',  a: '#2d6634', b: '#4c8e48', f: '#f6cc38', f2: '#fff290' },
    firepepper: { kind: 'firepepper', a: '#3a6828', b: '#5c9038', f: '#ff6418', f2: '#ffe058', glow: true },
    lotus:      { kind: 'lotus',      a: '#3c7886', b: '#68aeb8', c: '#eef8ff', f: '#f8d658', glow: true },
    huiguang:   { kind: 'huiguang',   a: '#387062', b: '#5ca088', f: '#ffe87c', f2: '#ffffff', glow: true },
    // [v201art] 後來加的十九種作物，本來全部畫成青菜。pix：[長到一半, 熟了…]，一個字一點，底邊貼著土；熟了有兩張的一株隔一株輪流
    radish:     { pal: { a: '#35702f', b: '#57a445', c: '#9ad872', w: '#f6f4ec', s: '#c9cabd', g: '#a9c98c' }, pix: [
      ['..c...b..', '.bc.c.cb.', '..bacab..', '...aba...', '....a....'],
      ['.c..c..b.', 'cb.cb.bcb', '.bacabca.', 'b.abcba.b', '.ab.a.ba.', '..gwwsg..', '..wwwss..', '...wss...']] },
    bamboo:     { pal: { g: '#8cc254', G: '#5c9440', q: '#c39a62', p: '#97703e', d: '#5f4228', y: '#e4c690' }, pix: [
      ['....g....', '...yqd...', '...qpd...', '..ypqpd..', '..qqpdd..'],
      ['....g....', '...gG....', '...yqd...', '...qpd...', '..ypqpd..', '..qqpdd..', '..ypqqpd.', '.yqpqpdd.', '.qpqqpdd.', '.qqpqpddd']] },
    lotusroot:  { water: true, pal: { a: '#2f6a48', b: '#4a925c', c: '#7cc07c', p: '#f2a2b8', P: '#fbd2dc', w: '#fff6f2', s: '#5a9a5c', y: '#d8c060', o: '#8a9a48' }, pix: [
      ['...bbbb..', '..bccccb.', '..abbcba.', '...aaaa..'],
      ['...P.....', '..pwp....', '.pPwPp...', '..ppp....', '...s.....', '...s.bbb.', '..bsbcccb', '.bccbabba', '.abbcb...', '..aaa....'],
      ['.....yyy.', '.....oyo.', '......s..', '......s..', '.bbb..s..', 'bcccb.s..', 'abbcbbsb.', '.aaabcccb', '....abba.']] },
    redbean:    { pal: { a: '#336f30', b: '#549a42', c: '#8ccb62', t: '#d8b878', r: '#b8322a', y: '#f0d860' }, pix: [
      ['..bcb....', '.cb.bcb..', '..babac..', '...a.a...', '....a....'],
      ['...bcb...', '..cbabc..', '.bcabacb.', '.ab.a.ba.', '..bt.tb..', '.t.ra.rt.', '.r.ta.tr.', '.t..a..t.', '....a....']] },
    sesame:     { pal: { a: '#33702f', b: '#5a9e46', c: '#94cf6a', s: '#7a9c4c', w: '#fdf2f4', p: '#e6bccb', o: '#c8b070' }, pix: [
      ['....c....', '..c.s.c..', '...bsb...', '.cb.s.bc.', '..a.s.a..', '....s....'],
      ['....c....', '...wsp...', '..cbsw...', '...osoc..', '.cb.s.bc.', '..aoso...', '....s.bc.', '.cbosoa..', '..a.s....', '...oso...', '....s....']] },
    pepper:     { pal: { a: '#2f6530', b: '#4e8c40', c: '#82bd5c', d: '#6a4a2e', r: '#c8322c', R: '#f0705a' }, pix: [
      ['...bcb...', '..bcbab..', '..ab.ba..', '...bdb...', '....d....', '....d....'],
      ['...bcb...', '..bRrab..', '..crrbcb.', '.bRabcRr.', '.rrb.brra', '.arRrbba.', '..brrda..', '...bdb...', '....d....', '....d....']] },
    dates:      { big: true, pal: { a: '#2f5e2e', b: '#4c8a3c', c: '#7cb854', d: '#5a3c26', D: '#7e5a3a', r: '#8e2c22', R: '#cc5a3a' }, pix: [
      ['....bccb....', '..bcbbbbab..', '.bcbabbabba.', '..abbaabba..', '...aabDaa...', '.....Dd.....', '.....Dd.....', '.....Dd.....'],
      ['.....bccb......', '...bccbbbab....', '..bcbRbbabbab..', '.bcbbrabbRbbab.', '.cbRbabbbrabba.', 'bcbrabbabbbRbba', 'abbbbRbaabbrab.', '.abbarbabbbaba.', '..aabbaaRbaaa..', '....aaDdra.....', '......Dd.......', '.....DDd.......', '......Dd.......', '......Ddd......', '.....DDddd.....']] },
    cumin:      { pal: { a: '#4c8444', b: '#7cb25c', w: '#fdf6f2', p: '#f0c2d0', s: '#6a9a4c' }, pix: [
      ['..b...b..', '...b.b...', '..b.b.b..', '...bab...', '..babab..', '....a....'],
      ['..w...w..', '.wpw.wpw.', '..s.w.s..', '..swpws..', '...sss...', '.b..s..b.', '..b.sbb..', '.b.bsb...', '..babab..', '....s....']] },
    ginseng:    { pal: { a: '#2d6b34', b: '#4a9444', c: '#86cc68', s: '#7a9a52', r: '#dc2f2a', R: '#ff8a70', t: '#d8b684', T: '#a88452' }, pix: [
      ['..cb.bc..', '.cb.s.bc.', '..abs.a..', '....s....', '....s....'],
      ['....R....', '...Rrr...', '...rrr...', '....s....', '..cbsbc..', '.cb.s.bc.', '.bbasabb.', '..b.s.b..', '....s....', '...tTT...', '..t.t.T..']] },
    h_gancao:   { pal: { a: '#386c36', b: '#5a9a4a', c: '#90c86c', v: '#a678c8', V: '#d8b2ea' }, pix: [
      ['..cb.bc..', '...b.b...', '.cbbabbc.', '...cac...', '....a....'],
      ['..V......', '..v..V...', '..v..v.V.', '.cv.bv.v.', '..bc.a.v.', '.cbab.bc.', '...cab...', '.bc.a.cb.', '..b.a.b..', '....a....']] },
    h_jinyin:   { pal: { a: '#336a38', b: '#549848', c: '#86c462', t: '#9a7448', T: '#6c4e30', w: '#fff8ea', y: '#f8cc4c' }, pix: [
      ['....t....', '....t....', '..bct....', '...btcb..', '..cbtb...', '...btb...', '....t....'],
      ['....t....', '..wbtb.y.', '.wb.tcby.', '..bctb...', '.yb.tbcw.', 'y.cbtb.w.', '..b.tcb..', '.wcbtb.y.', 'w.b.tbcy.', '...btb...', '....T....']] },
    h_aicao:    { pal: { a: '#4f705c', b: '#7c9e84', c: '#b6ccb2' }, pix: [
      ['....c....', '..c.b.c..', '...bab...', '.c.bab.c.', '..babab..', '....a....'],
      ['....c....', '..c.b.c..', '...bab...', '..cbabc..', '.c..a..c.', '.bb.a.bb.', '..bbabb..', '.c..a..c.', '.bbbabbb.', '...bab...', '....a....']] },
    h_bohe:     { pal: { a: '#2a7048', b: '#46a45e', c: '#8ae08c', v: '#c092dc', V: '#e6ccf4' }, pix: [
      ['....c....', '..cbabc..', '...bab...', '.cb.a.bc.', '..babab..', '....a....'],
      ['....V....', '...Vvv...', '..cbabc..', '...vVv...', '..bbabb..', '.c.vVv.c.', '.bb.a.bb.', '..bbabb..', '.b..a..b.', '....a....']] },
    h_danggui:  { pal: { a: '#356b34', b: '#559644', c: '#8ac866', s: '#8a5a72', w: '#ffffff', W: '#e2ead8', t: '#c8a270' }, pix: [
      ['..cb.bc..', '.cb.s.bc.', '..cbsbc..', '.b.bsb.b.', '....s....'],
      ['...w.w...', '..wWwWw..', '...W.W...', '....s....', '.w..s..w.', '.Ww.s.wW.', '..s.s.s..', '..cbsbc..', '.cbasabc.', '..b.s.b..', '...ttt...']] },
    h_huangqi:  { pal: { a: '#44743c', b: '#6aa452', c: '#a2d078', y: '#f6e07a', Y: '#fff6b8', s: '#7a9450' }, pix: [
      ['..cb.bc..', '...bsb...', '.cbbsbbc.', '...bsb...', '....s....'],
      ['..Y......', '.yYy..Y..', '..y..yYy.', '..s...y..', '.cbsb.s..', '..b.sbs..', '.cbbsbbc.', '...bsb...', '..cbsbc..', '....s....']] },
    h_shouwu:   { pal: { a: '#2f6236', b: '#4c8c46', c: '#7cba5e', t: '#a07c4c', T: '#6c4e30', w: '#fbf6e6', r: '#a05a48' }, pix: [
      ['....t....', '....t....', '..cbt....', '..bbtcb..', '...rtbb..', '....t....', '....T....'],
      ['....t....', '..w.tw...', '.wbrt.w..', '.bbbtcb..', '..b.tbbb.', '..cbt.b..', '.bbbrw.w.', '..b.tbcw.', '...bt.b..', '..cbrb...', '....T....']] },
    h_tianma:   { pal: { s: '#b0683a', d: '#7a4426', o: '#e09a54', y: '#f8d08c', m: '#6a5038', t: '#d8b684' }, pix: [
      ['....o....', '....s....', '...os....', '....sd...', '....s....', '..mmmmm..'],
      ['....y....', '...oso.y.', '...ysy.o.', '....so.s.', '...os.osy', '....sy.s.', '...ys..sd', '....sd.s.', '...ds..s.', '....s..s.', '.tmmmmmmt']] },
    h_qiye:     { pal: { a: '#23603a', b: '#3c8a4c', c: '#74c470', s: '#6a8a4c', g: '#a6e078', y: '#f8e070', p: '#8a4a8a' }, pix: [
      ['...c.c...', '..cbbbc..', '.cbacabc.', '..b.s.b..', '....s....'],
      ['....y....', '..g.p.g..', '...gyg...', '....s....', '...c.c...', '..cbbbc..', '.cbacabc.', '.bb.s.bb.', '.b..s..b.', '....s....', '....s....']] },
    h_changpu:  { pal: { a: '#2c6a44', b: '#4a9c58', c: '#94d888', o: '#d0b060', O: '#a0803c' }, pix: [
      ['.c..c..c.', '.b..b..b.', '..b.b.b..', '..bab.a..', '...bab...', '...aba...'],
      ['c....c...', 'b..c.b..c', 'b..b.b..b', '.b.b.b.b.', '.b.bobab.', '.ab.oab..', '..babab..', '..babab..', '..ababa..', '...aba...']] },
  };
  const cropPix = (C, k) => (C.cv = C.cv || {})[k] || (C.cv[k] = PX.fromRows(C.pix[k], C.pal));
  const PW = 56, PH = 38;
  const drawPlant = (g, C, st, x, y, i, t) => {   // st：0 剛發芽、1 長到一半、2 熟了
    x = R(x); y = R(y);
    // 柔和土丘底影
    r(g, x - 2, y, 5, 1, 'rgba(26,16,8,0.28)');
    if (st === 0) {
      // 嫩芽（小土包＋雙子葉＋露珠高光）
      r(g, x - 2, y - 1, 5, 1, '#583b24');
      r(g, x, y - 3, 1, 3, '#4e8c38');
      r(g, x - 2, y - 4, 2, 1, '#78c454');
      r(g, x + 1, y - 4, 2, 1, '#98dc6c');
      r(g, x - 1, y - 3, 1, 1, '#5ea442');
      return;
    }
    const ripe = st === 2;
    if (C.pix) {
      const c = cropPix(C, ripe ? 1 + i % (C.pix.length - 1) : 0);
      g.drawImage(c, x - (c.width >> 1), y - c.height);
      if (ripe && (Math.floor(t * 3) + i * 7) % 13 === 0) { r(g, x + 2, y - 11, 1, 3, '#fffce0'); r(g, x + 1, y - 10, 3, 1, '#fffce0'); }
      return;
    }
    const pulse = C.glow && ripe && Math.floor(t * 2.4 + i) % 2;
    const f = pulse ? (C.f2 || lt(C.f, 0.35)) : C.f;

    switch (C.kind) {
      case 'leaf': // 青菜（白梗蓮座捲葉）
        if (!ripe) {
          r(g, x - 2, y - 3, 5, 3, C.a);
          r(g, x - 3, y - 2, 1, 2, C.a); r(g, x + 3, y - 2, 1, 2, C.a);
          r(g, x - 2, y - 4, 5, 1, C.b);
          r(g, x, y - 2, 1, 2, C.stem);
        } else {
          r(g, x - 3, y - 4, 7, 4, C.a);
          r(g, x - 4, y - 3, 1, 2, C.a); r(g, x + 4, y - 3, 1, 2, C.a);
          r(g, x - 3, y - 6, 7, 2, C.b);
          r(g, x - 2, y - 7, 5, 1, C.c);
          r(g, x - 1, y - 4, 1, 3, C.stem); r(g, x + 1, y - 4, 1, 3, C.stem);
          r(g, x, y - 5, 1, 2, C.c);
        }
        break;
      case 'chili': // 辣椒叢（多層枝葉＋垂掛彎曲紅椒）
        if (!ripe) {
          r(g, x - 2, y - 5, 5, 5, C.a);
          r(g, x - 3, y - 4, 7, 3, C.a);
          r(g, x - 2, y - 6, 5, 2, C.b);
        } else {
          r(g, x - 3, y - 7, 7, 7, C.a);
          r(g, x - 4, y - 6, 9, 4, C.a);
          r(g, x - 3, y - 8, 7, 2, C.b);
          r(g, x - 2, y - 9, 5, 1, lt(C.b, 0.2));
          // 鮮紅辣椒＋高光
          r(g, x - 3, y - 5, 1, 3, C.f); r(g, x - 2, y - 3, 1, 1, C.f);
          r(g, x + 1, y - 6, 1, 3, C.f); r(g, x + 2, y - 4, 1, 1, C.f2);
          r(g, x - 1, y - 8, 1, 2, C.f);
        }
        break;
      case 'tea': // 茶樹（修剪圓整墨綠茶叢＋頂端嫩黃茶芽）
        if (!ripe) {
          oval(g, x, y - 3, 3, 3, C.a);
          r(g, x - 2, y - 5, 4, 2, C.b);
        } else {
          oval(g, x, y - 4, 4, 3, C.a);
          oval(g, x, y - 5, 3, 2, C.b);
          r(g, x - 3, y - 6, 2, 1, C.f); r(g, x, y - 7, 2, 1, C.f2);
          r(g, x + 2, y - 6, 2, 1, C.f); r(g, x - 1, y - 5, 2, 1, C.f);
        }
        break;
      case 'firepepper': // 火鳳椒（翠綠簇葉＋熾焰靈椒）
        if (!ripe) {
          r(g, x - 2, y - 5, 5, 5, C.a);
          r(g, x - 2, y - 6, 5, 2, C.b);
        } else {
          r(g, x - 3, y - 7, 7, 7, C.a);
          r(g, x - 4, y - 5, 9, 3, C.a);
          r(g, x - 2, y - 8, 5, 2, C.b);
          // 火焰鳳椒
          r(g, x - 2, y - 6, 2, 3, f); r(g, x - 2, y - 6, 1, 1, C.f2);
          r(g, x + 1, y - 5, 2, 3, f); r(g, x + 2, y - 5, 1, 1, C.f2);
          r(g, x, y - 8, 1, 2, C.f2);
        }
        break;
      case 'shroom': // 段木香菇（青苔培養段木＋雙菇傘菌褶）
        r(g, x - 4, y - 2, 9, 2, '#4a3222');
        r(g, x - 4, y - 2, 9, 1, '#6e4e34');
        r(g, x - 3, y - 2, 2, 1, '#4c7e3c'); // 段木青苔
        if (!ripe) {
          r(g, x - 1, y - 4, 3, 2, C.b); r(g, x, y - 5, 1, 1, C.c);
        } else {
          // 左大菇＋右小菇
          r(g, x - 2, y - 4, 2, 2, C.f);
          r(g, x - 4, y - 6, 5, 2, C.b); r(g, x - 3, y - 7, 3, 1, C.c); r(g, x - 3, y - 6, 1, 1, C.f);
          r(g, x + 2, y - 4, 1, 2, C.f);
          r(g, x + 1, y - 5, 3, 1, C.b); r(g, x + 1, y - 6, 3, 1, C.a); r(g, x + 2, y - 6, 1, 1, C.c);
        }
        break;
      case 'lingzhi': // 靈芝（靈木＋雙層紅漆雲紋金邊傘蓋）
        r(g, x - 4, y - 2, 9, 2, '#3c241c');
        r(g, x - 4, y - 2, 9, 1, '#5c382c');
        if (!ripe) {
          r(g, x - 2, y - 4, 4, 2, C.b); r(g, x - 1, y - 5, 2, 1, C.f);
        } else {
          r(g, x - 2, y - 4, 2, 2, C.a); r(g, x + 1, y - 4, 2, 2, C.a);
          r(g, x - 4, y - 6, 5, 2, C.b); r(g, x - 3, y - 7, 3, 1, f);
          r(g, x, y - 5, 4, 2, C.c); r(g, x + 1, y - 6, 3, 1, f);
          if (pulse) r(g, x - 1, y - 8, 1, 1, '#fff6c0');
        }
        break;
      case 'lotus': // 雪蓮（霜藍蓮葉座＋多瓣晶瑩白蓮＋金蕊）
        r(g, x - 3, y - 2, 7, 2, C.a);
        r(g, x - 4, y - 2, 2, 1, C.b); r(g, x + 3, y - 2, 2, 1, C.b);
        r(g, x, y - 4, 1, 2, '#4a8878');
        if (!ripe) {
          r(g, x - 1, y - 6, 3, 2, C.b); r(g, x, y - 7, 1, 1, C.c);
        } else {
          r(g, x - 3, y - 6, 7, 2, C.c);
          r(g, x - 2, y - 8, 5, 3, '#ffffff');
          r(g, x - 1, y - 9, 3, 1, C.c);
          r(g, x - 1, y - 6, 3, 1, f);
          r(g, x, y - 7, 1, 1, '#fff4a8');
        }
        break;
      default: { // 樹類作物：桃樹、月桂、迴光果
        const h = ripe ? 9 : 6, rad = ripe ? 5 : 3;
        r(g, x - 1, y - h, 2, h, '#5a3a22');
        r(g, x - 1, y - h, 1, h, '#7c5434');
        disc(g, x, y - h - rad + 2, rad, dk(C.a, 0.2));
        disc(g, x, y - h - rad + 1, rad, C.a);
        disc(g, x - 1, y - h - rad, Math.max(2, rad - 2), C.b);
        if (ripe) {
          const pts = [[-3, -2], [2, -4], [0, -1], [-1, -6], [3, -1]];
          for (let k = 0; k < pts.length; k++) {
            const [ox, oy] = pts[k];
            r(g, x + ox, y - h + oy, k < 2 && C.kind === 'tree' ? 2 : 1, 1, k % 2 ? (C.f2 || f) : f);
          }
        }
        break;
      }
    }
    // 成熟十字星芒閃爍
    if (ripe && (Math.floor(t * 3) + i * 7) % 13 === 0) {
      r(g, x + 2, y - 11, 1, 3, '#fffce0');
      r(g, x + 1, y - 10, 3, 1, '#fffce0');
      r(g, x + 2, y - 10, 1, 1, '#ffffff');
    }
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
    plants(P, crop) {
      const tr = CROP[crop] && (CROP[crop].big || CROP[crop].kind === 'tree' || CROP[crop].kind === 'osmanthus' || CROP[crop].kind === 'huiguang'), out = [];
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

  // 古韻石井：石頭一塊一塊砌的井欄、木架、轆轤、吊桶、小瓦頂；冬天瓦頂和井沿積雪
  const drawWell = (g, wx, wy, season) => {
    wx = R(wx); wy = R(wy);
    const snow = season === 3, P = K(), st = P.rampOf('#928d82'), wd = P.rampOf('#7a5232');
    oval(g, wx + 2, wy + 3, 13, 3, SHADE(snow));
    snowy(g, snow, wx - 15, wy - 28, wx + 16, wy + 4, 2, (q) => {
      for (let b = -6; b < 3; b++) for (let a = -9; a < 10; a++) { const w = b === 2 ? 8 : 9; if (Math.abs(a) > w) continue; const row = (b + 6) >> 1, c = (a + 9 + (row & 1) * 3) % 6, id = Math.floor((a + 9 + (row & 1) * 3) / 6); r(q, wx + a, wy + b, 1, 1, c === 0 || (b + 6) % 3 === 2 ? st[1] : P.pick(st, 0.66 - a * 0.03 + (P.hash(id, row, 3) - 0.5) * 0.36 + (c === 1 ? 0.1 : 0), wx + a, wy + b)); }
      r(q, wx - 10, wy - 7, 21, 2, st[4]); r(q, wx - 10, wy - 7, 12, 1, st[5]); r(q, wx - 10, wy - 5, 21, 1, st[1]);
      r(q, wx - 7, wy - 6, 15, 2, '#16283a'); r(q, wx - 5, wy - 5, 6, 1, '#4c86a8'); r(q, wx - 4, wy - 5, 2, 1, '#a8d4e8');
      for (const a of [-9, 8]) { r(q, wx + a, wy - 22, 2, 16, wd[2]); r(q, wx + a, wy - 22, 1, 16, wd[4]); for (let k = 3; k < 15; k += 5) r(q, wx + a + 1, wy - 22 + k, 1, 2, wd[1]); }
      r(q, wx - 7, wy - 18, 15, 2, wd[3]); r(q, wx - 7, wy - 18, 15, 1, wd[5]); r(q, wx - 2, wy - 19, 5, 4, wd[2]); for (let k = -2; k < 3; k += 2) r(q, wx + k, wy - 19, 1, 4, '#d4bc88'); r(q, wx + 10, wy - 18, 2, 3, wd[1]); r(q, wx + 11, wy - 16, 2, 1, wd[4]);
      r(q, wx, wy - 15, 1, 6, '#d4bc88'); r(q, wx - 2, wy - 10, 5, 4, wd[2]); r(q, wx - 2, wy - 10, 1, 4, wd[4]); r(q, wx - 2, wy - 9, 5, 1, '#2e1c10'); r(q, wx - 2, wy - 7, 5, 1, '#c8a868');
      for (let k = 0; k < 6; k++) { const cw = 13 - R(k * 1.7); for (let a = -cw; a <= cw; a++) { const m = ((a % 3) + 3) % 3; r(q, wx + a, wy - 21 - k, 1, 1, k === 0 ? (m ? '#26202a' : '#6c626c') : k === 5 ? '#8a7c6a' : m === 0 ? '#786c78' : m === 1 ? '#524856' : '#332c38'); } }
      r(q, wx - 14, wy - 22, 1, 1, '#6c626c'); r(q, wx + 14, wy - 22, 1, 1, '#4a424c');
    });
    if (!snow) { r(g, wx - 9, wy + 1, 4, 1, '#4c8240'); r(g, wx - 8, wy, 2, 1, '#74a85a'); r(g, wx + 6, wy + 2, 3, 1, '#58904a'); }
  };
  // 稻草人：斗笠、麻布臉、補丁藍衫、袖口冒出來的稻草
  const drawScarecrow = (g, sx, sy, season) => {
    sx = R(sx); sy = R(sy);
    const snow = season === 3, P = K(), cl = P.rampOf('#4c6684'), hay = ['#8a6428', '#b88c40', '#dcb45c', '#f4d88c'];
    oval(g, sx + 2, sy + 1, 6, 2, SHADE(snow));
    snowy(g, snow, sx - 12, sy - 33, sx + 13, sy - 14, 1.6, (q) => {
      r(q, sx, sy - 23, 2, 23, '#5a3e22'); r(q, sx, sy - 23, 1, 23, '#906a40'); r(q, sx - 8, sy - 16, 17, 2, '#664828');
      for (const [a, b, l, c] of [[-10, -16, 3, 2], [-11, -15, 3, 3], [-10, -14, 3, 1], [-9, -13, 2, 2], [8, -16, 3, 2], [9, -15, 3, 3], [8, -14, 3, 1], [8, -13, 2, 2]]) r(q, sx + a, sy + b, l, 1, hay[c]);
      for (let b = 0; b < 9; b++) for (let a = -4 - (b > 0 && b < 5 ? 3 : 0); a <= 4 + (b > 0 && b < 5 ? 3 : 0); a++) r(q, sx + a, sy - 16 + b, 1, 1, P.pick(cl, 0.62 - a * 0.05 + (P.vnoise((sx + a) * 0.5, b * 0.24, 3) - 0.5) * 0.6 - (b === 0 ? 0.2 : 0), sx + a, sy - 16 + b));
      r(q, sx + 1, sy - 12, 3, 3, '#b88248'); r(q, sx + 1, sy - 12, 3, 1, '#d8a468'); r(q, sx + 1, sy - 10, 1, 1, '#7a5228'); r(q, sx - 3, sy - 14, 2, 2, '#8a5a4a'); r(q, sx, sy - 16, 1, 8, cl[1]); r(q, sx - 4, sy - 10, 9, 1, '#d8b45c'); r(q, sx + 1, sy - 9, 1, 2, '#b88c40');
      for (let a = -4; a <= 4; a++) r(q, sx + a, sy - 7, 1, 1 + (px01(a, 3) > 0.5 ? 2 : 1), hay[1 + ((a + 8) % 3)]);
      r(q, sx - 2, sy - 21, 5, 5, '#e8d4a0'); r(q, sx + 2, sy - 21, 1, 5, '#c0a670'); r(q, sx - 2, sy - 21, 1, 3, '#f8ecc4'); r(q, sx - 1, sy - 19, 1, 1, '#2c1c12'); r(q, sx + 1, sy - 19, 1, 1, '#2c1c12'); r(q, sx - 1, sy - 17, 3, 1, '#8a4a34'); r(q, sx, sy - 18, 1, 1, '#d08a5a');
      for (const [k, w, c] of [[22, 6, 1], [23, 5, 2], [24, 3, 2], [25, 1, 3]]) for (let a = -w; a <= w; a++) r(q, sx + a, sy - k, 1, 1, snow && k > 23 ? (a > w * 0.3 ? '#c6d5e8' : '#f6fafd') : hay[clamp(c - (a > w * 0.4 ? 1 : 0) + ((a + k) % 3 === 0 ? 1 : 0), 0, 3)]);
      r(q, sx - 6, sy - 21, 13, 1, 'rgba(40,24,14,0.4)'); if (snow) { r(q, sx - 4, sy - 24, 1, 1, '#a9bdd8'); r(q, sx + 4, sy - 24, 1, 1, '#94abce'); }
    });
  };
  // 竹籮：竹篾一上一下編的，裝著青菜和紅蘿蔔；冬天裝白菜和蘿蔔
  const drawBasket = (g, bx, by, season) => {
    bx = R(bx); by = R(by);
    const snow = season === 3; oval(g, bx + 6, by + 6, 7, 2, SHADE(snow));
    for (let b = 0; b < 6; b++) for (let a = b > 3 ? 1 : 0; a < (b > 3 ? 10 : 11); a++) { const k = ((a >> 1) + b) & 1; r(g, bx + a, by + b, 1, 1, a < 3 ? (k ? '#e0bc7c' : '#b48a50') : a > 7 ? (k ? '#a87c48' : '#765230') : k ? '#cfa464' : '#946c3c'); }
    r(g, bx - 1, by - 1, 13, 1, '#e0bc7c'); r(g, bx - 1, by, 13, 1, '#7a562a');
    for (const [a, c, d] of snow ? [[1, '#e8eedc', '#a8c088'], [5, '#f4f0e4', '#88b060'], [8, '#e8eedc', '#a8c088']] : [[1, '#5ea844', '#9cdc70'], [4, '#7cc050', '#b8ec88'], [7, '#df4834', '#ff9878'], [9, '#e87838', '#ffb878']]) { r(g, bx + a, by - 3, 3, 2, c); r(g, bx + a, by - 4, 2, 1, d); }
  };
  // 稻草堆：曬乾的稻草一圈一圈堆起來，頂上紮一把；冬天上半截蓋著雪
  const drawHaystack = (g, x, y, season) => {
    const snow = season === 3, P = K(), N = P.vnoise, hay = P.rampOf(season === 2 ? '#c89c4c' : '#b49458'); oval(g, x + 4, y + 1, 16, 4, SHADE(snow));
    for (let k = 0; k < 28; k++) {
      const u = k / 28, w = R(14 * Math.pow(1 - u, 0.52) + (k < 3 ? -2 + k : 0) + (P.hash(k, 1, 4) - 0.5) * 1.6);
      for (let a = -w; a <= w; a++) {
        const t = 0.6 - a / Math.max(3, w) * 0.24 + (N((x + a - a * u * 0.4) * 0.62, k * 0.16, 5) - 0.5) * 0.9 - (k % 9 === 0 ? 0.26 : k % 9 === 1 ? -0.06 : 0) - (k < 3 ? 0.14 : 0), q = u - 0.46 + (N((x + a) * 0.3, 1, 8) - 0.5) * 0.62;
        r(g, x + a, y - k, 1, 1, snow && q > 0 ? P.pick(SNOWP, clamp((q < 0.06 ? 0.2 : 0.78) - a / Math.max(3, w) * 0.34 + (N((x + a) * 0.4, k * 0.4, 9) - 0.5) * 0.24, 0.02, 0.99), x + a, y - k) : P.pick(hay, t, x + a, y - k));
      }
      if (snow && u > 0.4) { r(g, x - w - 1, y - k, 1, 1, '#b3c5de'); r(g, x + w + 1, y - k, 1, 1, '#94abce'); }
    }
    r(g, x - 1, y - 32, 3, 5, hay[3]); r(g, x - 1, y - 32, 1, 5, hay[5]); r(g, x - 2, y - 28, 5, 1, '#7a4a2a'); r(g, x - 3, y - 33, 2, 1, hay[4]); r(g, x + 2, y - 32, 2, 1, hay[2]); if (snow) { r(g, x - 2, y - 34, 5, 2, '#f6fafd'); r(g, x - 2, y - 35, 5, 1, '#b3c5de'); }
    for (let i = 0; i < 16; i++) r(g, x - 18 + P.hash(i, 1, 6) * 38, y + P.hash(i, 2, 6) * 5, 2 + P.hash(i, 3, 6) * 2, 1, snow ? '#c8b888' : hay[2 + (i % 4)]);
  };

  const FARM_HZ = 26;
  // 籬笆外的一叢竹子：竿子細細的、越上面越彎，葉子一撮一撮往下垂；冬天葉上有雪
  const farmGrove = (g, x0, x1, snow, season, far) => {
    const H = K().hash, pal = (snow ? ['#43605a', '#5e8078', '#86a49c', '#b4cad0', '#f4f8fc'] : season === 2 ? ['#56602a', '#7c8434', '#9ca043', '#bcbc5a', '#dcd880'] : ['#24522c', '#3a7236', '#5c9a46', '#8cc05c', '#bcdc82']).map((c) => mix(c, far, 0.1));
    for (let x = x0, i = 0; x < x1; i++, x += 2.4 + H(i, 4, 65) * 2.2) {
      const h = 27 + H(i, 1, 65) * 12, d = H(i, 2, 65) > 0.45 ? 1 : -1, bend = 3 + H(i, 3, 65) * 5, at = (k) => R(x + d * (k / h) ** 2.6 * bend);
      for (let k = 0; k < h; k++) r(g, at(k), 63 - k, 1, 1, k % 5 === 4 ? pal[1] : i & 1 ? pal[3] : pal[2]);
      for (let k = R(h * 0.3); k < h + 1; k += 2) for (const sd of [-1, 1]) {
        const q = H(i * 7 + sd, k, 66), n = 2 + Math.floor(q * 3.4 * (1.1 - k / h * 0.5)), c = clamp(Math.floor(1 + q * 2.4 + k / h * 0.9 - (sd > 0 ? 0.6 : 0)), 0, 3); if (q < 0.14) continue;
        for (let a = 0; a < n; a++) r(g, at(k) + sd * (a + 1), 63 - k + Math.floor(a * 0.62), 1, 1, pal[a === n - 1 ? Math.max(0, c - 1) : c]);
        if (snow && q > 0.4) r(g, at(k) + sd, 62 - k, Math.min(2, n), 1, pal[4]); else if (q > 0.86) r(g, at(k) + sd, 63 - k, 1, 1, pal[4]);
      }
    }
  };
  // 田地後面：起伏的樹籬、幾戶人家（夜裡一兩點燈火）、樹
  const farmBack = (g, Rn, e, s, lit, meta) => {
    const P = K(), snow = e.season === 3, H = P.hash, far = s.hill2;
    const lf = (snow ? ['#5f7076', '#82949c', '#a8b8c2', '#ccd8e0', '#eef4f8'] : [dk(s.leafD, 0.16), s.leafD, s.leaf, s.leaf2, lt(s.leaf2, 0.24)]), back = [], front = [];
    for (let x = -6, i = 0; x < 326; i++) { const a = 4 + H(i, 1, 61) * 5; back.push([x, 57 - a * 0.45, a * 1.3, a]); x += a * (1.2 + H(i, 2, 61)); }
    P.foliage(g, back, lf.map((c) => mix(c, far, 0.46)), 61);
    for (const [x, w, y] of [[96, 19, 47], [119, 14, 49], [172, 15, 50], [230, 18, 47]]) {   // 遠處的人家
      const c = mix('#dccfb8', far, 0.3), t = mix('#4c4856', far, 0.26), on = lit && x !== 119; r(g, x, y, w, 13, c); r(g, x, y, w, 2, dk(c, 0.24)); r(g, x + w - 4, y, 4, 13, dk(c, 0.12)); r(g, x + w - 6, y + 5, 3, 8, dk(t, 0.1));
      for (let k = 0; k < 5; k++) for (let a = -2 + k; a < w + 2 - k; a++) r(g, x + a, y - k, 1, 1, snow && k > 0 ? '#eef4fa' : k === 4 ? lt(t, 0.16) : (a + 9) % 3 === 0 ? lt(t, 0.2) : (a + 9) % 3 === 1 ? t : dk(t, 0.24));
      r(g, x + 3, y + 4, 4, 4, on ? '#ffd070' : mix('#4a382c', far, 0.3)); r(g, x + 5, y + 4, 1, 4, dk(c, 0.3)); if (on) meta.win.push([x + 3, y + 4, 4, 4]);
    }
    for (let x = -4, i = 0; x < 326; i++) { const a = 3 + H(i, 3, 62) * 4; front.push([x, 62 - a * 0.6, a * 1.5, a]); x += a * (1.3 + H(i, 4, 62)); }
    P.foliage(g, front, lf.map((c) => mix(c, s.grassD, 0.2)), 62);
    // 園外的樹：有高有矮、三三兩兩靠在一起，中間留空看得到人家和遠山
    farmGrove(g, 142, 166, snow, e.season, far);
    for (const [x, h, k] of [[46, 34, 0], [63, 25, 0], [80, 30, 1], [201, 32, 0], [215, 23, 0], [262, 36, 1], [288, 27, 0], [309, 23, 0]]) {
      const X = x + R((Rn() - 0.5) * 7), H1 = h + R(Rn() * 5);
      if (k) guestPine(g, Rn, X, 64, H1, e.season, x < 160 ? 1 : -1); else tree(g, Rn, X, 64, H1, s, e.season);
    }
  };
  // 竹籬和柴扉：一根一根粗細不同的木樁、兩道橫木、麻繩；夏天牽牛花爬上來，冬天樁頂積雪；右邊門柱掛一盞小燈
  const farmFence = (g, e, lit, meta) => {
    const snow = e.season === 3, P = K(), H = P.hash, wd = P.rampOf('#8a6a42'), dkw = P.rampOf('#6a4a2e');
    r(g, 30, 69, 290, 1, SHADE(snow)); for (let x = 32; x < 320; x += 7) r(g, x + 1, 70, 4, 1, SHADE(snow));
    const rail = (x0, x1) => { for (const y of [60, 65]) for (let x = x0; x < x1; x++) { r(g, x, y, 1, 1, px01(x >> 2, y) > 0.7 ? dkw[3] : dkw[4]); r(g, x, y + 1, 1, 1, px01(x >> 1, y) > 0.6 ? dkw[1] : dkw[2]); } };
    rail(30, 320); rail(0, 3);
    const post = (x, i) => { const t0 = 57 + (H(i, 1, 63) > 0.6 ? 1 : 0) - (H(i, 2, 63) > 0.8 ? 1 : 0), q = (H(i, 3, 63) - 0.5) * 0.24; for (let y = t0; y < 69; y++) for (let a = 0; a < 3; a++) r(g, x + a, y, 1, 1, P.pick(wd, 0.86 - a * 0.26 + q + (P.vnoise((x + a) * 0.9, y * 0.3, 7) - 0.5) * 0.4 - (y > 66 ? 0.14 : 0), x + a, y)); r(g, x, t0, 2, 1, wd[5]); for (const y of [60, 65]) { r(g, x, y, 3, 1, '#d0b47c'); r(g, x + 1, y + 1, 2, 1, '#9a7c4a'); } if (snow) { r(g, x - (i & 1), t0 - 1, 4, 1, '#f6fafd'); r(g, x, t0, 2, 1, '#dbe6f1'); } };
    post(0, 90); for (let x = 31, i = 0; x < 320; x += 7, i++) post(x, i);
    if (snow) for (let x = 30; x < 320; x++) { if (H(x >> 1, 5, 63) > 0.3) r(g, x, 59, 1, 1, '#f0f5fa'); if (H(x >> 1, 6, 63) > 0.44) r(g, x, 64, 1, 1, '#e4edf6'); }
    else if (e.season < 2) for (let i = 0; i < 12; i++) { const x = 38 + i * 24 + R(H(i, 7, 63) * 9); for (let k = 0; k < 13; k++) { const a = x + R(Math.sin(k * 0.9 + i) * 2.4), y = 69 - k; if (H(i, k, 64) > 0.22) { r(g, a, y, 2, 1, H(i, k, 65) > 0.5 ? '#4c8a3e' : '#2f6632'); if (H(i, k, 66) > 0.72) r(g, a + 1, y - 1, 2, 1, i % 3 ? (e.season ? '#7a7ce0' : '#f0a8c0') : '#f4f0ff'); } } }
    // 柴扉的兩根門柱
    for (const gx of [3, 26]) { oval(g, gx + 4, 70, 5, 1, SHADE(snow)); for (let y = 53; y < 70; y++) for (let a = 0; a < 4; a++) r(g, gx + a, y, 1, 1, P.pick(dkw, 0.86 - a * 0.2 + (P.vnoise((gx + a) * 0.8, y * 0.24, 9) - 0.5) * 0.5, gx + a, y)); r(g, gx - 1, 52, 6, 2, dkw[3]); r(g, gx - 1, 52, 6, 1, dkw[5]); if (snow) { r(g, gx - 1, 51, 6, 1, '#f6fafd'); r(g, gx, 50, 3, 1, '#ffffff'); } }
    r(g, 22, 55, 5, 1, dkw[2]); r(g, 22, 55, 5, 1, dkw[4]); lantern(g, 22, 59, false, '#e8a83c', lit); meta.lamps.push({ x: 22, y: 61, c: '#ffc870', rad: 12 });
  };
  // 草地和土路：草一叢一叢高低不同；左邊一條進田的土路壓出兩道車轍，田邊的泥地邊上草會長過來
  const farmGround = (g, e, s, P) => {
    const B = K(), N = B.vnoise, H = B.hash, near = nearOf(FARM_HZ), rain = e.weather === 'rain', snow = e.season === 3, pal = grassPal(s, rain ? 0.1 : 0);
    const px0 = P.x0 - 9, px1 = P.x0 + P.tw + 9, py0 = P.y0 - 6, py1 = P.y0 + P.rows * (PH + 12) - 4, jag = (x, y) => (N(x * 0.11, y * 0.13, 67) - 0.5) * 6 + (N(x * 0.36, y * 0.4, 68) - 0.5) * 3.4 + (H(x, y >> 1, 69) - 0.5) * 1.6;
    const wx0 = px1 - 5, wy0 = P.y0 + 6, wvx = 297 - wx0, wvy = (84 - wy0) * 1.8, well = px1 < 266 ? (x, y) => { const px = x - wx0, py = (y - wy0) * 1.8, u = clamp((px * wvx + py * wvy) / (wvx * wvx + wvy * wvy), 0, 1); return 5.4 - Math.hypot(px - wvx * u, py - wvy * u - Math.sin(u * 3.1) * 6) * 0.9 - (N(x * 0.07, y * 0.16, 60) > 0.62 ? 2.6 : 0); } : () => -9;   // 挑水踩出來的小路，通到井邊
    const road = field(56, 181, (x, y) => {                                      // 正的是泥地、負的是草地
      const a = 8.4 + near(y) * 1.6 - Math.abs(x - 16 - (N(y * 0.03, 1, 70) - 0.5) * 3), b = Math.min(x - px0, px1 - x, y - py0, py1 - y), c = x > 14 && x < P.x0 ? 5.4 - Math.abs(y - (P.y0 - 1.5)) : -9;
      return Math.max(a, b, c, x > wx0 ? well(x, y) : -9) + jag(x, y) * 0.7;
    });
    const sw = swardPx(pal.map(rgb), near, FARM_HZ, 71), dirt = snow ? '#8d7f6c' : mix('#a2835a', s.grassD, 0.12), dp = rampRgb(rain ? dk(dirt, 0.2) : dirt, 0.85), sl = relief(56, 180, FARM_HZ, 72, 0.05);
    const roll = field(56, 181, (x, y) => { const k = near(y), wx = (x - 160) / k; return (N(wx * 0.011, 46 / k * 0.12, 73) - 0.5) * 0.9 + (N(x * 0.02, y * 0.06, 74) - 0.5) * 0.4; });
    paintPx(g, 0, 58, 320, 180, (x, y) => {
      const v = road(x, y), k = near(y);
      if (v < 0.4) return sw(x, y, road(x, y - 1) < 0.4, road(x, y + 1) < 0.4, roll(x, y) * 0.8 - clamp((70 - y) / 12, 0, 1) * 0.24);
      let t = 0.52 + sl(x, y) * 0.8 + (N(x * 0.06, y * 0.1, 75) - 0.5) * 0.3 + (H(x, y, 76) - 0.5) * 0.12 - (v < 1.6 ? 0.2 : 0);
      if (x < 30) for (const q of [-3.6, 3.8]) { const d = x - 16 - (N(y * 0.03, 1, 70) - 0.5) * 3 - q * (0.7 + k * 0.4); if (Math.abs(d) < 1.3) t -= 0.24; else if (d > 0 && d < 2.6) t += 0.18; }   // 車轍
      const q = H(x, y, 77); if (q > 0.984) t -= 0.24; else if (H(x + 1, y + 1, 77) > 0.984) t += 0.2;
      return pk(dp, t, x, y);
    });
    // 草叢、野花、碎石：從遠到近。路邊、籬笆底下長得高一點，根部暗、葉尖亮
    const list = [];
    for (let i = 0; i < 700; i++) {
      const x = Math.floor(H(i, 1, 78) * 319), y = 71 + Math.floor(H(i, 2, 78) ** 0.9 * 108), v = road(x, y), q = H(i, 3, 78), edge = v > -3.2, z = near(y);
      if (snow ? v < -1.5 && q > 0.86 : v < 1 && (edge ? q > 0.1 : q > 0.66)) list.push([x, y, i, edge ? 0.5 + z * (0.9 + H(i, 4, 78)) : 0.35 + z * (0.5 + H(i, 4, 78) * 0.8), H(i, 6, 78) > (edge ? 0.86 : 0.76)]);
    }
    if (!snow) for (let i = 0; i < 44; i++) list.push([32 + i * 6.7 + H(i, 1, 80) * 4, 71 + Math.floor(H(i, 2, 80) * 2), i, 0.6 + H(i, 3, 80) * 0.4, H(i, 6, 80) > 0.86]);
    [[4, 178], [46, 179], [55, 177], [63, 179], [104, 179], [236, 179], [258, 178], [268, 179], [303, 178], [313, 176], [318, 179], [50, 118], [311, 121], [271, 104]].forEach(([x, y], i) => { if (road(x, y) < 0.4) list.push([x, y, i, (snow ? 1.5 : 1.9 + H(i, 1, 82)) * (0.5 + near(y) * 0.5), i % 3 === 1]); });   // 最前面幾叢長得特別高
    list.sort((a, b) => a[1] - b[1]).forEach(([x, y, i, z, fl]) => tuft(g, x, y, z, snow ? DRY : tuftPal(pal, sw.tone(x, y, roll(x, y) * 0.8)), i, !snow && fl ? s.flower[i % 3] : null));
    const st = B.rampOf(snow ? '#929292' : '#a39a88'); for (let i = 0; i < 40; i++) { const x = Math.floor(H(i, 1, 79) * 316), y = 72 + Math.floor(H(i, 2, 79) * 106); if (road(x, y) > 1.5) pebble(g, x, y, 1 + H(i, 3, 79) ** 2 * 3.4 * near(y), st); }
    return { road, near, pal };
  };
  // 冬天的田地：雪地上踩出一條路，田邊的泥地半露
  const farmSnow = (g, road, near, P) => {
    const N = K().vnoise, clear = field(54, 180, (x, y) => { const v = road(x, y); if (v < 0) return 0; const in0 = x > 34 ? 0.3 : 0.62, n = (N(x * 0.09, y * 0.14, 81) - 0.5) * 0.9 + (N(x * 0.3, y * 0.4, 82) - 0.5) * 0.4; return clamp(in0 + Math.min(0.2, v * 0.06) + n * (x > 34 ? 1 : 0.6), 0, 0.92); });
    snowGround(g, 58, 180, { hz: FARM_HZ, seed: 17, thick: 2, clear, tone: (x, y) => -clamp((70 - y) / 12, 0, 1) * 0.2 });
    const x1 = P.x0 + P.tw + 12; if (x1 < 270) prints(g, [[x1, 92], [276, 90], [294, 88]], near); prints(g, [[30, 150], [52, 160], [P.x0 - 6, 172]], near); prints(g, [[28, 104], [P.x0 - 14, 110]], near);
  };
  // 一塊田：木板圍的框（木紋、四角木樁），裡面三條壟，壟頂受光、溝底暗；冬天壟上有雪。位置大小不能動，作物和農活的人都照格子站
  const farmPlot = (g, e, p, i) => {
    const B = K(), N = B.vnoise, H = B.hash, snow = e.season === 3, wd = B.rampOf('#76502f'), so = B.rampOf(e.weather === 'rain' ? '#533925' : snow ? '#5f493a' : '#6a4930'), sn = B.snowPal(true);
    r(g, p.x - 1, p.y + PH + 2, PW + 5, 2, SHADE(snow)); r(g, p.x + PW + 2, p.y, 2, PH + 3, SHADE(snow));
    for (let y = -2; y < PH + 2; y++) for (let x = -2; x < PW + 2; x++) {
      const X = p.x + x, Y = p.y + y;
      if (x < 0 || x >= PW || y < 0 || y >= PH) {
        const hz = y < 0 || y >= PH, l = hz ? x : y, a = y < 0 ? y + 2 : y >= PH ? y - PH : x < 0 ? x + 2 : x - PW; let t = 0.6 + (a === 0 ? 0.26 : -0.18) + (N(l * 0.16, a * 2 + i, 83) - 0.5) * 0.5 - (l % 19 === 18 ? 0.34 : 0); if (y >= PH || x >= PW) t -= 0.14; if (y === PH + 1) t -= 0.2;
        r(g, X, Y, 1, 1, snow && (hz ? a === 0 && y < 0 : false) && N(l * 0.2, i, 84) > 0.3 ? '#f0f5fa' : B.pick(wd, t, X, Y)); continue;
      }
      const f = (y - 4 + 11) % 11, j = Math.floor((y - 4 + 11) / 11), wv = (N(X * 0.12, j * 3 + i, 85) - 0.5) * 1.6, q = f + wv; let t = q < 1 ? 0.86 : q < 5 ? 0.68 - q * 0.05 : q < 7.5 ? 0.34 : 0.12;
      t += (N(X * 0.3, Y * 0.44, 86) - 0.5) * 0.44 + (H(X, Y, 87) > 0.94 ? 0.24 : H(X, Y, 87) < 0.05 ? -0.26 : 0); if (y === 0 || x === 0) t -= 0.26;
      let c = B.pick(so, clamp(t, 0.02, 0.98), X, Y);
      if (snow) { const lo = 5.4 + (N(X * 0.13, j * 3 + i * 5, 88) - 0.5) * 4.4, hole = N(X * 0.08, j * 5 + i * 3, 89) + (N(X * 0.4, Y * 0.5, 90) - 0.5) * 0.5 < 0.3; if ((f > 9.6 ? 0 : f) < lo && !hole) c = B.pick(sn, f > lo - 1.2 ? 0.16 : f > 9.6 ? 0.98 : clamp(0.94 - f * 0.07 + (H(X, Y, 91) - 0.5) * 0.16, 0, 0.99), X, Y); }
      r(g, X, Y, 1, 1, c);
    }
    for (const [a, b] of [[-2, -2], [PW, -2], [-2, PH], [PW, PH]]) { r(g, p.x + a, p.y + b, 2, 2, wd[3]); r(g, p.x + a, p.y + b, 1, 1, snow ? '#ffffff' : wd[5]); r(g, p.x + a + 1, p.y + b + 1, 1, 1, wd[0]); }
  };
  const farmTone = (P) => (x, y) => (y < 58 ? -0.05 : y < 70 ? -0.35 : -0.14 + 1.06 * clamp(1.32 - Math.hypot((x - 168) / 146, (y - 138) / 52), 0, 1) - (x < 34 ? 0.1 : 0) + 0.6 * clamp(1.1 - Math.hypot((x - 299) / 30, (y - 80) / 18), 0, 1));   // 月光落在田中間和井邊，站在那裡的人才看得清楚
  const farmLights = (e, meta) => {
    if (!isDusk(e.min)) return [];
    const L = []; for (const [x, y, w, h] of meta.win) L.push(['win', x, y, w, h, 0.6, 11]);
    for (const q of meta.lamps) L.push(['self', q.x - 1, q.y - 1, 3, 4], ['halo', q.x, q.y, 24, 0.95], ['pool', 18, 73, 34, 12, 0.85]);
    if (e.weather === 'rain') L.push(['streak', 20, 76, 118, 3, 0.5]);
    return L;
  };

  const paintFarm = (g, e, P) => {
    const s = SEAS[e.season], Rn = afterSky(4700 + P.length), lit = isDusk(e.min), snow = e.season === 3, meta = { lamps: [], win: [] };
    paintSky(g, e, 54, rng(4700 + P.length), FARM_SKY);
    const snap = () => (lit || isDawn(e.min) ? g.getImageData(0, 0, 320, 180) : null), sky = snap();
    paintPeaks(g, Rn, 54, 22, s.hill, e, { count: 5, pavilion: true, mistA: 0.36 });
    paintPeaks(g, Rn, 60, 12, s.hill2, e, { count: 7, trees: true, mistA: 0.24 });
    const hill = snap();
    farmBack(g, Rn, e, s, lit && !isLate(e.min), meta);
    const { road, near, pal } = farmGround(g, e, s, P);
    if (snow) farmSnow(g, road, near, P);
    farmFence(g, e, lit, meta);
    for (const y of [67, 74, 81]) slab(g, 11 + (y & 2), y, 10, 4, snow ? '#9a9c9e' : e.weather === 'rain' ? '#868178' : '#a8a396', y, snow);   // 進門的踏腳石
    if (e.weather === 'rain') { const pud = isNight(e.min) ? '#707178' : '#8b9cab'; puddle(g, 17, 128, 7, 3, pud, 3); puddle(g, 15, 160, 6, 3, pud, 5); puddle(g, P.x0 + P.tw / 2, P.y0 + P.rows * (PH + 12) + 6, 26, 3, pud, 7); }
    P.forEach((p, i) => farmPlot(g, e, p, i));
    const wx = 300, wy = 78;
    if (P.x0 + P.tw < 280 || P.y0 > 86) drawWell(g, wx, wy, e.season);
    const sx = P.x0 + P.tw + 16 < 310 ? P.x0 + P.tw + 16 : 307, sy = P.y0 + (P.rows === 1 ? 30 : 64);
    if (P.x0 + P.tw < 240) drawHaystack(g, 291, 158, e.season);
    drawScarecrow(g, sx, sy, e.season);
    drawBasket(g, 10, 169, e.season);
    if (sky) meta.night = lightMaps(e, { px: allPx(g), sky, hill, tone: farmTone(P), L: farmLights(e, meta) });
    return meta;
  };

  // [v201art] 小木牌上的圖示：原圖兩格併成一格，挑最多的那個顏色（盡量不挑黑邊），比直接縮小清楚
  const MINI = {};
  const miniIcon = (key) => {
    if (key in MINI) return MINI[key];
    const ic = typeof iconCanvas === 'function' ? iconCanvas(key) : null;
    if (!ic) return (MINI[key] = null);
    const w = ic.width >> 1, h = ic.height >> 1, src = ic.getContext('2d').getImageData(0, 0, ic.width, ic.height).data;
    const c = PX.canvas(w, h), cg = c.getContext('2d');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = {}; let k = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const q = ((y * 2 + dy) * ic.width + x * 2 + dx) * 4;
        if (src[q + 3] < 128) continue;
        const lum = src[q] * 0.3 + src[q + 1] * 0.6 + src[q + 2] * 0.1, col = `rgb(${src[q]},${src[q + 1]},${src[q + 2]})`;
        n[col] = (n[col] || 0) + (lum < 46 ? 0.1 : 1) + lum / 2000; k++;
      }
      if (k < 2) continue;
      cg.fillStyle = Object.keys(n).reduce((a, b) => (n[b] > n[a] ? b : a)); cg.fillRect(x, y, 1, 1);
    }
    return (MINI[key] = c);
  };
  // [v201art] 種蓮藕的那一塊放滿水：四邊留一圈泥埂，水面有一點反光慢慢飄
  const paddy = (g, p, t) => {
    r(g, p.x + 1, p.y + 1, PW - 2, PH - 2, '#2c4f5a');
    r(g, p.x + 2, p.y + 2, PW - 4, PH - 4, '#3c6e78');
    r(g, p.x + 2, p.y + 2, PW - 4, 1, '#26454e');
    for (let k = 0; k < 7; k++) {
      const w = 4 + k % 3 * 3, x = p.x + 3 + (k * 17 + Math.floor(t * 1.6)) % (PW - 8 - w), y = p.y + 5 + k * 5;
      r(g, x, y, w, 1, k % 2 ? '#5c98a0' : '#4c858e');
    }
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
      if (CROP[p.crop] && CROP[p.crop].water) paddy(g, P[i], t);
      const C = CROP[p.crop] || CROP.veg, pl = Farm.plants(P[i], p.crop), rows = {};
      pl.forEach((q, k) => { (rows[q.y] = rows[q.y] || []).push([q, k]); });
      for (const y in rows) items.push({ y: +y, draw: () => rows[y].forEach(([q, k]) => drawPlant(g, C, st, q.x, q.y, i * 20 + k, t)) });
      // 田邊精緻小木牌（收進列距內，不再遮擋上排作物）
      items.push({ y: P[i].y - 3, draw: () => {
        const ic = CROPS[p.crop] ? miniIcon(CROPS[p.crop].item) : null;
        const bx = P[i].x + PW - 13, by = P[i].y - 13;
        r(g, bx + 6, by + 11, 2, 4, '#5a3e24');
        r(g, bx + 6, by + 11, 1, 4, '#845e38');
        if (ic) {
          r(g, bx + 1, by + 1, 13, 11, 'rgba(20,12,8,0.24)');
          r(g, bx, by, 13, 11, '#785634');
          r(g, bx, by, 13, 1, '#a47c4e');
          r(g, bx + 1, by + 1, 11, 9, '#f0e2c0');
          r(g, bx + 1, by + 1, 11, 1, '#faf2dc');
          g.drawImage(ic, bx + 6 - (ic.width >> 1), by + 5 - (ic.height >> 1));
        }
      } });
    });
    const cast = View45.cast;   // v140：劇情演出時只畫演出的人
    const men = cast ? cast : P.length ? Farm.step(dt, e, P) : [];
    for (const s of men) items.push({ y: s.y + 0.5, draw: () => Sim.drawEntity(g, s, e.min) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    Amb.step(dt, e, 'farm'); Amb.draw(g);
    weatherFx(g, e, 74); lightFx(g, e, c.meta.night); Amb.draw(g, true);
    if (cast) return [];
    return men.map(s => ({ x: s.x, y: s.y, text: `<b>${State.name(s.id)}</b>　${s.moving ? '正走去另一塊田' : ACT_TEXT[s.act] || '在田裡忙'}` }));
  };

  // 田裡的四個動作（畫法同 v32anim 的 ACT32：座標以腳底為原點，平滑緩動＋Ｑ版自然手比例）
  const FARM_ACTS = {
    f_hoe: {
      P: 1.4,
      body(k) { const dn = k > 0.48; return { hide: 'LR', lx: dn && k < 0.78 ? 1 : 0, ly: dn && k < 0.74 ? 1 : 0 }; },
      front(d) {
        const lx = d.p.lx;
        if (d.k < 0.48) {
          const raw = d.k / 0.48, q = raw * raw * (3 - 2 * raw);
          const hx = R(5 - q * 1.5), hy = R(-12 - q * 5);
          const [la, lb] = d.arm('L', -1, R(-7 - q * 1.5));
          const [ra, rb] = d.arm('R', R(3 + q * 1), R(-8 - q * 2));
          d.ln('#8a6238', la, lb, hx, hy, 'u'); d.u('#9aa0a8', hx - 1, hy - 1, 4, 2);
          d.u(d.skin, la, lb); d.u(d.skin, ra, rb);
        } else {
          const hit = seg(d.k, 0.48, 0.62);
          const [la, lb] = d.arm('L', -1, -7);
          const [ra, rb] = d.arm('R', 5, -5);
          d.ln('#8a6238', la, lb, 8 - lx, R(-12 + hit * 10), 'u');
          d.u('#9aa0a8', 7 - lx, R(-12 + hit * 10), 2, 3);
          d.u(d.skin, la, lb); d.u(d.skin, ra, rb);
          if (d.k > 0.54 && d.k < 0.72) { d.u('#6a4a2e', 10 - lx, -3); d.u('#6a4a2e', 6 - lx, -4); d.u('#8a6a46', 11 - lx, -1); }
        }
      },
    },
    f_water: {
      P: 2.4,
      body(k) { return { hide: 'R', lx: k < 0.3 ? 1 : 0, ly: k < 0.3 ? 1 : 0 }; },
      front(d) {
        d.f('#7a5230', 6, -5, 5, 5); d.f('#5a3a20', 6, -4, 5, 1); d.f('#5a3a20', 6, -1, 5, 1); d.f('#6ab0d8', 7, -5, 3, 1);
        const u = d.k < 0.25 ? 0 : d.k < 0.45 ? (function (x) { return x * x * (3 - 2 * x); })(seg(d.k, 0.25, 0.45)) : d.k < 0.88 ? 1 : 1 - seg(d.k, 0.88, 1);
        const [hx, hy] = d.arm('R', 6, R(-6 - u * 3));
        d.u('#c8a868', hx + 1, hy - (u > 0.5 ? 1 : 0), 3, 2);
        if (d.k > 0.45 && d.k < 0.90) {
          for (let i = 0; i < 3; i++) {
            const w = ((d.t * 2.2) + i / 3) % 1;
            d.al(0.9 - w * 0.5);
            d.u('#8ad0f0', hx + 4 + (i % 2), hy + 1 + R(w * (-hy - 2)));
          }
          d.al(1);
        }
      },
    },
    f_weed: {
      P: 1.8,
      body(k) { return { hide: 'LR', lx: 1, ly: 1, hy: k < 0.55 ? 1 : 0 }; },
      front(d) {
        const pull = d.k > 0.52, u = pull ? Math.min(1, seg(d.k, 0.52, 0.72)) : 0;
        const hy = R(-4 - u * 2);
        d.arm('L', -2, hy); d.arm('R', 5, hy);
        if (!pull) { d.f('#5a9a3c', 7, -3, 1, 3); d.f('#7ac050', 8, -2, 1, 2); d.f('#5a9a3c', 6, -2, 1, 2); }
        else { d.u('#5a9a3c', 5, hy - 2, 1, 2); d.u('#7ac050', 6, hy - 3, 1, 3); d.u('#6a4a2e', 5, hy, 2, 1); }
      },
    },
    f_look: {
      P: 4,
      body(k) { return { hide: 'R', hy: k > 0.82 ? 1 : 0 }; },
      front(d) {
        const u = d.k < 0.14 ? seg(d.k, 0, 0.14) : d.k < 0.86 ? 1 : 1 - seg(d.k, 0.86, 1);
        const [hx, hy] = d.arm('R', R(3 - u), R(-6 - u * 4));
        if (u > 0.7) d.u(d.skin, hx - 2, hy, 2, 1);
      },
    },
  };

  // ============================================================
  //  切換
  // ============================================================
  const NAMES = [['front', '門前'], ['f1', '一樓'], ['f2', '二樓'], ['rest', '後院'], ['farm', '田地']];
  const View45 = {
    v: 'f1', hit: [], last: 0, force: null, cast: null,
    ok() {
      const ph = typeof Game !== 'undefined' ? Game.phase : '';
      return !!(typeof G !== 'undefined' && G && (ph === 'prep' || ph === 'business'));
    },
    cur() {
      if (this.force) return this.force;   // v140：劇情演出時強制切到演出的場景（force、cast 只在 v140stage 畫那一格時設定）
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
        bar.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v45]'); if (b) { ev.stopPropagation(); Synth.sfx('ui_page'); View45.set(b.dataset.v45); } });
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
    const d0 = Layers.below('Sim.draw', 'v45view', Sim);
    let warned = false;
    Layers.add('Sim.draw', 'v45view', function (g, opts) {
      if (View45.out()) {
        try { View45.draw(g, opts); return; } catch (err) { if (!warned) { warned = true; console.error(err); } View45.v = 'f1'; }
      }
      return d0.apply(this, arguments);
    }, Sim);
    UI.syncFloor = function () { View45.sync(); };
    const old = document.getElementById('floorBtn'); if (old) old.remove();
    const sp0 = Layers.below('Sim.spawnParty', 'v45view', Sim), ml0 = Layers.below('Sim.makeGuestLook', 'v45view', Sim);
    Layers.add('Sim.makeGuestLook', 'v45view', function (TT) { if (this._looks45 && this._looks45.length) return this._looks45.shift(); return ml0.apply(this, arguments); }, Sim);
    Layers.add('Sim.spawnParty', 'v45view', function (type, size, opts) {
      let rec = null;
      if (Front.pend.length && !(opts && (opts.lodger || opts.from === 'stairs' || opts.state))) {
        const intent = (opts && opts.intent) || 'dine';
        rec = Front.pend.find(p => !p.in && p.type === type && p.size === size && p.intent === intent && !this.arrivals.includes(p.a)) || null;
      }
      if (rec) { rec.in = true; this._looks45 = rec.looks.slice(); }
      try { return sp0.apply(this, arguments); } finally { this._looks45 = null; }
    }, Sim);
    const rm0 = Layers.below('Sim.remove', 'v45view', Sim);
    Layers.add('Sim.remove', 'v45view', function (p) {
      try {
        if (View45.cur() === 'front' && p && p.state === 'leaving' && p.members && p.members.length && p.members[0].x < SCENE.F2 && p.members[0].y > 165) {
          Front.leave.push({ looks: p.members.map(m => m.look), s: 0, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * 10 });
        }
      } catch (err) { Dbg.err(err); }
      return rm0.apply(this, arguments);
    }, Sim);
    const cv = document.getElementById('scene');
    if (cv) cv.addEventListener('click', (ev) => View45.tap(ev));
  };
  Boot.onLoad(() => setTimeout(install, 60));
})();

;
// ===== [v47skill.js] 技能方牌圖示，外框顏色看用途 =====
// ============================================================
//  v47：技能圖示
//  ・每個技能一張方牌：中間是技能自己的圖案，外框顏色看技能的用途
//      戰鬥 朱紅｜經營 藤黃｜採集 松綠｜探索 靛青｜表演 紫藤
//    兼有兩種用途的技能，外框左上、右下各一色
//  ・主動技的四角釘金釘，被動技沒有
//  ・圖案沿用 ItemIcon 的畫法（ICON_T 的圖形、16×16），外框另外畫（共 22×22）
//  （載入順序：放在最後；只改顯示，不動存檔與數值）
// ============================================================
// ---------- 角色技能專屬圖形（24 格座標，僅供 SKI47 使用，不動道具圖形） ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  const PI = Math.PI;
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.5));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  const star4 = (P, x, y, r, L) => P.l(x - r, y, x + r, y, L, 1.1, true).l(x, y - r, x, y + r, L, 1.1, true);
  Object.assign(ICON_T, {
    // 鐵鍋護身：立起的鐵鍋當盾，帶反光與火花
    sk_wokguard(P) {
      P.l(16.5, 16.5, 21.5, 21, 'b', 2);
      P.e(11, 11.5, 7.6, 7.6, 'a').e(11, 11.5, 5.2, 5.2, 'A');
      arc(P, 11, 11.5, 3.8, -PI * 0.85, -PI * 0.2, 'w', 1.3, true);
      star4(P, 18.4, 5.4, 2.4, 'e');
    },
    // 駝鈴烈火炒：鐵鍋翻起烈焰
    sk_wokfire(P) {
      P.flame(10.6, 15.4, 12, 13.2, 'e', 'b');
      P.d(6.4, 4.6, 'e', 1.5, 1.5).d(16.6, 5.6, 'e', 1.5, 1.5);
      P.e(10.6, 15.6, 7.8, 4.8, 'a').r(2.4, 10, 16.4, 5.4, '.').l(3, 15.6, 18.2, 15.6, 'A', 1.2);
      P.l(18.2, 16, 22, 13.6, 'n', 1.7);
      P.d(7.4, 17.6, 'w', 2.4, 1);
    },
    // 猛火快炒：躍動灶火與火星
    sk_stirfire(P) {
      P.flame(11.6, 21.4, 14, 16.4, 'b', 'a');
      P.t(15.6, 18, 20.6, 15.4, 18.8, 8.6, 'a');
      P.e(11.6, 17.4, 3, 2.8, 'e', true);
      P.d(4.4, 6.4, 'e', 1.6, 1.6).d(19.4, 4.6, 'b', 1.6, 1.6).d(17.4, 18.6, 'e', 1.4, 1.4);
    },
    // 血煞魔焰掌：烈焰包覆的血紅掌印
    sk_bloodpalm(P) {
      P.flame(12, 22, 17, 19.6, 'b', 'b');
      P.e(12, 15.6, 4.2, 4, 'a');
      P.l(7.6, 13.6, 6.6, 7.6, 'a', 1.7).l(10.2, 12.6, 10, 5.6, 'a', 1.7).l(13.2, 12.6, 13.6, 5.8, 'a', 1.7).l(16, 13.6, 17.4, 8, 'a', 1.7);
      P.d(10.8, 14.4, 'e', 2.2, 2);
    },
    // 溪谷烤魚：竹籤烤魚與炭火
    sk_grillfish(P) {
      P.l(3.4, 19.6, 20.6, 4.4, 'n', 1.4);
      P.e(12, 12, 6.8, 3.8, 'a').t(4.6, 17.2, 8.2, 13.4, 9.6, 16.4, 'a');
      P.l(9.6, 10.6, 11.4, 13.6, 'b', 1, true).l(12.6, 9.2, 14.4, 12.2, 'b', 1, true).l(15.4, 8.4, 16.6, 10.6, 'b', 1, true);
      P.d(15.6, 10, 'k', 1.2, 1.2);
      P.d(5.6, 19.6, 'e', 2, 1.8).d(11.4, 19.6, 'y', 2, 1.8).d(16.6, 19, 'e', 2, 1.8);
    },
    // 血手印：五指分明的血紅掌印
    sk_handprint(P) {
      P.e(12.2, 16.4, 4.8, 4.4, 'a');
      P.l(6.4, 16.4, 3.6, 12, 'a', 2);
      P.l(8.4, 13, 6.8, 5.4, 'a', 1.9).l(11, 12.2, 10.8, 3.6, 'a', 2).l(13.8, 12.4, 14.8, 4.4, 'a', 1.9).l(16.2, 13.8, 18.6, 7.6, 'a', 1.8);
      P.d(10.6, 15.2, 'e', 2.6, 2);
    },
    // 崩山拳：重拳砸裂山石
    sk_cragfist(P) {
      P.r(7.4, 3.2, 9.2, 4.4, 'b').e(12, 10, 5.8, 4.8, 'a');
      P.d(8, 12.6, 'A', 1.8, 1.6).d(11, 13, 'A', 1.8, 1.6).d(14, 12.6, 'A', 1.8, 1.6);
      P.l(2.6, 17.6, 21.4, 17.6, 'm', 2).l(12, 17.6, 8.6, 21.8, 'k', 1.2, true).l(12, 17.6, 15.8, 21.4, 'k', 1.2, true);
      P.l(4.6, 14.6, 2.4, 11.4, 'e', 1.4).l(19.4, 14.6, 21.6, 11.4, 'e', 1.4);
    },
    // 左右開弓：雙拳分擊左右（拳峰與勁風分明）
    sk_twinfist(P) {
      P.e(6.4, 9.6, 3.8, 3.4, 'a').r(7.6, 11.4, 3.2, 2.6, 'b');
      P.e(17.6, 14.4, 3.8, 3.4, 'a').r(13.2, 10, 3.2, 2.6, 'b');
      P.d(4.4, 8.6, 'w', 1.8, 1.4).d(17.6, 13.4, 'w', 1.8, 1.4);
      P.l(1.6, 6, 3.6, 8.4, 'e', 1.4).l(1.6, 13.2, 3.6, 11.6, 'e', 1.4);
      P.l(22.4, 11, 20.4, 13, 'e', 1.4).l(22.4, 18, 20.4, 16, 'e', 1.4);
    },
    // 破浪豪拳：重拳向右破開白色海浪
    sk_wavefist(P) {
      P.r(3.4, 9.6, 5.4, 4.8, 'b').e(11.6, 12, 4.8, 4.4, 'a');
      P.d(13.6, 9, 'w', 2, 1.6).d(14.4, 11.4, 'w', 2, 1.6).d(13.6, 13.8, 'w', 2, 1.6);
      arc(P, 13.6, 12, 7.2, -PI * 0.45, PI * 0.45, 'e', 2, true);
      P.t(15.6, 4.4, 21.4, 4.4, 18.6, 9, 'e').t(15.6, 19.6, 21.4, 19.6, 18.6, 15, 'e');
    },
    // 見招拆招：金弧化開來襲利刃
    sk_parry(P) {
      P.l(3, 5, 11.4, 13.4, 'm', 2.4).l(4, 6, 10.6, 12.6, 'z', 0.9, true);
      arc(P, 12.6, 12, 7.6, -PI * 0.45, PI * 0.55, 'b', 2.6);
      P.t(15, 2.4, 21.4, 6, 15.6, 8.4, 'b');
      P.d(10.6, 11.6, 'e', 2.4, 2.4).d(7.4, 15.6, 'a', 3, 2.6);
    },
    // 過肩摔：大弧度凌空過肩拋摔箭頭與震地星芒
    sk_throw(P) {
      arc(P, 10.6, 13.4, 7.4, -PI * 0.95, -PI * 0.1, 'a', 2.8);
      P.t(13.6, 10, 21.4, 11.6, 17.6, 17, 'a');
      P.l(12.6, 20.4, 21.4, 20.4, 'b', 1.8);
      star4(P, 17.4, 18, 2.4, 'e');
      P.d(3.4, 15.6, 'b', 2, 2);
    },
    // 青嵐劍訣：青鋒伴清風弧斬
    sk_qinglansword(P) {
      arc(P, 12, 12, 8.8, -PI * 0.95, -PI * 0.15, 'e', 1.8, true);
      P.l(7.6, 16.4, 19.6, 4.4, 'a', 2.6).l(9, 15, 19.6, 4.4, 'w', 0.8, true);
      P.l(5.4, 13.6, 10.4, 18.6, 'b', 1.8).l(3.4, 20.6, 7, 17, 'A', 1.8);
      P.d(4.4, 7, 'e', 1.5, 1.5);
    },
    // 流雲劍式：快劍穿雲
    sk_cloudsword(P) {
      P.l(4.6, 19.4, 19.6, 4.4, 'a', 2.4).l(6.4, 17.6, 19.6, 4.4, 'e', 0.8, true);
      P.l(4, 15.6, 8.4, 20, 'b', 1.6);
      P.e(8.6, 9, 4.2, 2.6, 'e', true).e(16.6, 15.4, 4.6, 2.8, 'e', true).e(13.6, 16.6, 3.2, 2.2, 'w', true);
    },
    // 無名一劍：孤絕銀鋒與朱穗閃光
    sk_nameless(P) {
      P.l(5, 19, 20.4, 3.6, 'a', 2.6).l(6.6, 17.4, 20.4, 3.6, 'z', 0.9, true);
      P.l(5, 14.4, 9.6, 19, 'b', 1.8).l(3.2, 20.8, 6.4, 17.6, 'b', 1.8);
      P.l(3.4, 21.4, 7.6, 22, 'e', 1.4, true);
      star4(P, 18.6, 5.4, 3, 'z');
    },
    // 萬劍歸宗：三道靈劍齊落
    sk_myriadsword(P) {
      for (const [x, y, c] of [[6.4, 4.6, 'a'], [17.6, 4.6, 'a'], [12, 2.6, 'w']]) {
        P.l(x, y + 3, x, y + 14.4, c, 2).t(x - 1.6, y + 13.6, x + 1.6, y + 13.6, x, y + 17.6, c);
        P.l(x - 2.4, y + 3.4, x + 2.4, y + 3.4, 'b', 1.4).l(x, y, x, y + 3, 'A', 1.4);
      }
      P.d(11.4, 9, 'e', 1.2, 4);
    },
    // 劍氣縱橫：雙劍綻放橫掃劍氣
    sk_swordqi(P) {
      arc(P, 12, 13.4, 9.2, -PI * 0.92, -PI * 0.08, 'b', 2.2);
      arc(P, 12, 13.4, 8.2, -PI * 0.85, -PI * 0.15, 'e', 1.1, true);
      P.l(5.4, 19.4, 16.4, 8.4, 'a', 2.1).l(18.6, 19.4, 7.6, 8.4, 'a', 2.1);
      P.l(4, 16.4, 7.6, 20, 'y', 1.5).l(20, 16.4, 16.4, 20, 'y', 1.5);
    },
    // 菜刀快斬：快刀斜斬弧光
    sk_cleaverslash(P) {
      arc(P, 11.4, 13, 9.2, -PI * 0.95, -PI * 0.15, 'e', 1.8);
      P.r(6.6, 7.4, 10.6, 8.6, 'a').l(7, 15.2, 17, 15.2, 'w', 0.9, true);
      P.r(17, 9, 4.4, 2.6, 'b');
      P.l(3.4, 18.4, 9.6, 18.4, 'w', 1.1, true);
    },
    // 金鈴快刀：金刀綴金鈴
    sk_bellknife(P) {
      P.r(4.6, 5.4, 11.4, 8.6, 'a').l(5, 13.2, 15.8, 13.2, 'e', 0.9, true);
      P.r(15.8, 6.8, 4.8, 2.6, 'b');
      P.e(19, 14.4, 3.2, 3.2, 'a').l(19, 9.4, 19, 11.4, 'b', 1.1).l(16.6, 14.8, 21.4, 14.8, 'b', 0.9, true);
      P.d(7, 7.4, 'e', 1.8, 1.8);
    },
    // 金鼎刀法：金刀伴金鼎紋
    sk_dingknife(P) {
      P.r(4.4, 4.6, 11.6, 8.2, 'a').l(4.8, 12, 15.6, 12, 'e', 0.9, true).r(15.8, 6, 4.6, 2.4, 'b');
      P.e(12, 17.6, 5, 3, 'b').r(8.6, 19.6, 1.8, 2.4, 'b').r(13.6, 19.6, 1.8, 2.4, 'b');
      star4(P, 19.4, 15.6, 2.2, 'e');
    },
    // 開山破甲錘：戰錘砸裂岩甲
    sk_splithammer(P) {
      P.l(4.4, 19.6, 12, 12, 'b', 2);
      P.r(9.4, 3.4, 10.6, 7.6, 'a').r(9.4, 6.4, 10.6, 1.4, 'A');
      P.l(12, 16.4, 21.4, 16.4, 'm', 1.8).l(16.6, 16.4, 14.4, 21.4, 'k', 1.2, true).l(16.6, 16.4, 19.6, 21, 'k', 1.2, true);
      P.d(14.6, 13.4, 'e', 1.8, 1.8).d(19, 12.6, 'e', 1.5, 1.5);
    },
    // 隕鐵開天錘：星紫隕鐵重錘帶星芒裂紋
    sk_meteorhammer(P) {
      P.l(4, 20.6, 12, 12.6, 'b', 2);
      P.r(9.4, 3.4, 11.2, 8.8, 'a');
      P.l(11, 5, 14.6, 8.6, 'e', 1.1, true).l(14.6, 8.6, 18.6, 6, 'e', 1.1, true);
      star4(P, 5.4, 6.4, 2.6, 'e'); P.d(19.6, 16.4, 'e', 1.6, 1.6);
    },
    // 鐵尺鎖拿：捕快鐵尺配鎖鏈與紅穗
    sk_ironruler(P) {
      P.l(4.4, 19.6, 19.6, 4.4, 'a', 2.8).l(5.4, 18.6, 18.6, 5.4, 'w', 0.8, true);
      P.e(8, 8.4, 3.6, 2.4, 'b').e(8, 8.4, 1.6, 1, '.');
      P.e(16.4, 16, 3.6, 2.4, 'b').e(16.4, 16, 1.6, 1, '.');
      P.l(3.6, 20.4, 7.6, 21.6, 'e', 1.5, true);
    },
    // 轅門射戟：利箭直貫畫戟枝尖
    sk_shoothalberd(P) {
      P.e(6.4, 12, 5.4, 8.8, 'a').e(4.4, 12, 4.6, 7.6, '.').r(0, 0, 5.6, 24, '.');
      P.l(7.6, 3.6, 7.6, 20.4, 'e', 0.7, true);
      P.l(5.4, 12, 16.6, 12, 'b', 1.4).t(14.6, 10, 18.4, 12, 14.6, 14, 'e');
      P.l(19.4, 4, 19.4, 20.4, 'm', 1.6).e(17.6, 9, 2.6, 2.2, 'b').e(16.8, 9, 1.4, 1.2, '.');
    },
    // 連珠箭雨：三道羽箭齊落
    sk_arrowrain(P) {
      for (const [x, y] of [[6.4, 4.4], [12.4, 2.6], [17.4, 6.4]]) {
        P.l(x, y, x - 3.6, y + 10.6, 'b', 1.4);
        P.t(x - 5.4, y + 8.6, x - 1.6, y + 10, x - 4.8, y + 13.4, 'e');
        P.d(x - 0.6, y - 0.6, 'a', 2.4, 2.4);
      }
    },
    // 劍器舞：細劍纏繞紅綢絲帶
    sk_dancesword(P) {
      arc(P, 8.6, 8.6, 5.6, -PI * 0.9, PI * 0.25, 'b', 2.2);
      arc(P, 15.4, 15.4, 5.6, PI * 0.1, PI * 1.15, 'b', 2.2);
      P.l(5.4, 18.6, 19.4, 4.6, 'a', 2).l(4.4, 15.4, 8.6, 19.6, 'e', 1.6);
    },
    // 飛刀：雙柄飛刀帶紅穗疾飛
    sk_throwknife(P) {
      for (const [x, y] of [[15.6, 5.6], [19.4, 12.4]]) {
        P.t(x - 6, y + 5, x + 2, y - 2, x - 2, y + 6.4, 'a');
        P.l(x - 8, y + 7, x - 5, y + 4.4, 'n', 1.6);
        P.l(x - 10.6, y + 8.6, x - 8, y + 7, 'b', 1.4, true);
      }
      P.l(3.4, 6.4, 8, 6.4, 'e', 1, true).l(2.6, 16.4, 6.6, 16.4, 'e', 1, true);
    },
    // 漁叉：三叉漁戟帶水花
    sk_trident(P) {
      P.l(3.6, 20.4, 15.4, 8.6, 'b', 1.9);
      P.l(12.6, 6, 18, 11.4, 'a', 1.6);
      P.l(15.4, 8.6, 20.6, 3.4, 'a', 1.9).l(12.6, 6, 17, 1.8, 'a', 1.5).l(18, 11.4, 22.2, 7, 'a', 1.5);
      P.d(6.4, 11, 'e', 1.8, 1.8).d(13.4, 17.6, 'e', 1.8, 1.8);
    },
    // 狐火：靈動青狐火與游星
    sk_foxfire(P) {
      P.flame(11.6, 21.4, 13.6, 18, 'b', 'a');
      P.e(11.6, 16.4, 3, 3.2, 'e', true);
      P.d(5, 7, 'b', 1.8, 1.8).d(18.4, 9.4, 'e', 1.6, 1.6);
    },
    // 青丘狐火：尖銳穿甲雙舌青狐火
    sk_foxpierce(P) {
      P.t(6.4, 19.4, 17.6, 19.4, 12, 2.2, 'a');
      P.t(4, 17, 10, 18.6, 5.6, 7.6, 'a').t(20, 17, 14, 18.6, 18.4, 7.6, 'a');
      P.t(9.2, 18.6, 14.8, 18.6, 12, 7.4, 'b', true);
      P.e(12, 16.6, 2.2, 2.4, 'e', true);
    },
    // 狐火燎原：三簇青狐火漫燒
    sk_foxblaze(P) {
      P.flame(6.2, 20.4, 8.4, 12.6, 'b', 'a');
      P.flame(17.8, 20.4, 8.4, 12.6, 'b', 'a');
      P.flame(12, 17.6, 10, 15, 'e', 'a');
      P.d(12, 14.4, 'e', 1.8, 2);
    },
    // 藤蔓纏繞：盤繞帶葉的青藤
    sk_vinewrap(P) {
      arc(P, 12, 12, 7.2, -PI * 0.75, PI * 0.85, 'a', 2.4);
      arc(P, 12, 12, 3.8, PI * 0.2, PI * 1.6, 'a', 2);
      P.t(4.4, 11.4, 2.2, 6.4, 7.6, 8, 'b').t(19.4, 12.6, 21.8, 17.4, 16.4, 16, 'b').t(12, 4.6, 16.4, 2, 15.6, 6.6, 'b');
      P.d(11.4, 11.4, 'e', 1.8, 1.8);
    },
    // 天罡雷陣：紫金陣環引天雷落下
    sk_thunderarray(P) {
      P.e(12, 17.6, 9, 4.2, 'b').e(12, 17.6, 6, 2.2, '.');
      P.t(10.6, 2, 16.6, 2, 10.6, 11, 'a').t(8.4, 10, 15.6, 10, 10, 18.6, 'a');
      P.d(4.4, 16.6, 'e', 1.6, 1.6).d(18.6, 16.6, 'e', 1.6, 1.6).d(11.4, 11.4, 'e', 1.6, 1.6);
    },
    // 五雷定身符：黃符朱字伴雷電弧
    sk_thundertalisman(P) {
      P.r(7.6, 3, 8.8, 18, 'a');
      P.l(12, 5.6, 12, 17.6, 'b', 1.1, true).l(9.6, 8.6, 14.4, 8.6, 'b', 1.1, true).l(9.6, 13.4, 14.4, 13.4, 'b', 1.1, true);
      P.l(2.6, 6, 6, 9.6, 'e', 1.4).l(6, 9.6, 3, 13, 'e', 1.4);
      P.l(21.4, 10, 18, 13.6, 'e', 1.4).l(18, 13.6, 21, 17, 'e', 1.4);
    },
    // 鐵布衫：鋼灰武袍與金帶
    sk_ironshirt(P) {
      P.r(6.6, 5.6, 10.8, 15, 'a');
      P.t(6.6, 5.6, 2.6, 10.6, 6.6, 13, 'a').t(17.4, 5.6, 21.4, 10.6, 17.4, 13, 'a');
      P.t(9.4, 5.4, 14.6, 5.4, 12, 10.4, 'b', true);
      P.r(6.6, 14.6, 10.8, 2.2, 'e', true);
      P.l(8.4, 8, 8.4, 13, 'w', 0.9, true);
    },
    // 鐵肩硬扛：厚實鉚釘弧形肩甲頂住火花
    sk_ironshoulder(P) {
      arc(P, 12, 17.4, 8.6, -PI * 0.92, -PI * 0.08, 'a', 4.6);
      arc(P, 12, 17.4, 6.4, -PI * 0.85, -PI * 0.15, 'b', 2.2);
      P.d(7.4, 12.6, 'e', 1.6, 1.6).d(11.4, 11, 'e', 1.6, 1.6).d(15.4, 12.6, 'e', 1.6, 1.6);
      P.l(12, 2.4, 12, 6.6, 'e', 1.6).l(5.4, 4, 8, 7.4, 'e', 1.5).l(18.6, 4, 16, 7.4, 'e', 1.5);
    },
    // 瑤光護體：星藍護盾光幕與星芒
    sk_starward(P) {
      P.e(12, 12, 8.8, 8.8, 'a').e(12, 12, 5.8, 5.8, 'A');
      P.t(12, 4.6, 14, 12, 10, 12, 'b').t(12, 19.4, 14, 12, 10, 12, 'b');
      P.t(4.6, 12, 12, 10, 12, 14, 'b').t(19.4, 12, 12, 10, 12, 14, 'b');
      P.d(11.2, 11.2, 'e', 1.8, 1.8);
    },
    // 星輝垂護：弦月垂灑星光護弧
    sk_starveil(P) {
      P.e(8.4, 7.6, 4.6, 4.6, 'b').e(11, 6, 3.6, 3.6, '.');
      arc(P, 12, 15, 8.4, -PI * 0.15, PI * 0.85, 'a', 2.6);
      P.l(10.6, 9.6, 17.4, 15.6, 'e', 1.3, true).l(7.4, 12, 13.4, 17.6, 'b', 1.3, true);
      star4(P, 17.6, 6.4, 2.4, 'e');
    },
    // 北斗落星：北斗七星連線發光
    sk_sevenstars(P) {
      const pts = [[3.6, 7], [8.2, 6], [11.6, 9], [14.6, 12.6], [19.6, 12.4], [19, 18.4], [13.4, 18.4]];
      for (let i = 0; i < pts.length - 1; i++) P.l(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'b', 1.2, true);
      P.l(13.4, 18.4, 14.6, 12.6, 'b', 1.1, true);
      for (const [x, y] of pts) P.d(x - 1, y - 1, 'a', 2.4, 2.4);
      P.d(11, 8.4, 'e', 1.6, 1.6).d(18.6, 11.8, 'e', 1.6, 1.6);
    },
    // 金鐘罩：金光籠罩的護體金鐘
    sk_goldbell(P) {
      arc(P, 12, 12.6, 9.4, -PI * 1.05, PI * 0.05, 'e', 1.4, true);
      P.e(12, 11.4, 5.6, 5.8, 'a').r(6.4, 11.4, 11.2, 6, 'a').r(4.6, 17, 14.8, 2.2, 'b');
      P.d(11, 3.6, 'b', 2, 2.4).d(8.6, 9, 'e', 1.6, 2.8);
    },
    // 晨鐘：古銅古鐘伴晨光聲波
    sk_mornbell(P) {
      P.e(12, 11.4, 5.2, 5.6, 'a').r(6.8, 11.4, 10.4, 5.8, 'a').r(5.6, 16.6, 12.8, 2, 'b');
      P.d(11, 3.6, 'b', 2, 2.4).d(11.2, 19, 'e', 1.8, 2);
      arc(P, 12, 12.6, 8.8, -0.55, 0.55, 'e', 1.5, true);
      arc(P, 12, 12.6, 8.8, PI - 0.55, PI + 0.55, 'e', 1.5, true);
    },
    // 止水鐘意：青金古鐘映靜水波紋
    sk_stillbell(P) {
      P.e(12, 8.6, 4.8, 4.6, 'b').r(7.2, 8.6, 9.6, 4.4, 'b').r(6, 12.4, 12, 1.6, 'A');
      P.d(11, 2.4, 'b', 2, 2);
      P.e(12, 18.6, 9, 2.6, 'a').e(12, 18.6, 5.4, 1.2, 'e', true);
    },
    // 警覺：銳利警醒之眼
    sk_alert(P) {
      P.e(12, 13, 9.2, 5.2, 'z').e(12, 13, 4.4, 4.4, 'a').e(12, 13, 2, 2.2, 'b');
      P.d(10.2, 11, 'e', 1.8, 1.8);
      P.l(4.4, 6.4, 10, 4.6, 'a', 1.6).l(14, 4.6, 19.6, 6.4, 'a', 1.6);
      star4(P, 19.4, 5.4, 2, 'e');
    },
    // 獵人之眼：鷹眼與眉羽
    sk_hawkeye(P) {
      P.l(3, 6.4, 12, 9.2, 'b', 2.4).l(21, 6.4, 12, 9.2, 'b', 2.4);
      P.e(12, 14, 8.6, 4.6, 'z').e(12, 14, 4.2, 4.2, 'a').e(12, 14, 1.8, 2.4, 'k');
      P.d(10.2, 12.2, 'e', 1.8, 1.8);
    },
    // 獵鷹眼力：鷹眼準星
    sk_falconeye(P) {
      P.e(12, 12, 8.6, 8.6, 'b').e(12, 12, 6.2, 6.2, '.');
      P.e(12, 12, 5.4, 3.6, 'a').e(12, 12, 2.2, 2.2, 'k');
      P.l(12, 2, 12, 5.6, 'e', 1.3).l(12, 18.4, 12, 22, 'e', 1.3).l(2, 12, 5.6, 12, 'e', 1.3).l(18.4, 12, 22, 12, 'e', 1.3);
      P.d(10.8, 10.6, 'e', 1.6, 1.6);
    },
    // 捕快慧眼：朱紅腰牌鑲金眼
    sk_constableeye(P) {
      P.r(6.6, 3.6, 10.8, 17, 'a').t(6.6, 3.6, 17.4, 3.6, 12, 1.2, 'a');
      P.e(12, 11.4, 4.6, 2.8, 'b', true).e(12, 11.4, 2, 2, 'k', true).d(11, 10.4, 'e', 1.4, 1.4);
      P.r(8.6, 16.4, 6.8, 1.6, 'b', true);
    },
    // 驚堂木：紅木驚堂木拍下震波
    sk_gavel(P) {
      P.r(4.6, 11, 14.8, 7.6, 'a').r(4.6, 11, 14.8, 2.2, 'b');
      P.d(7, 14, 'w', 2.2, 1.4);
      P.l(12, 3, 12, 7.4, 'e', 1.6).l(5.4, 4.6, 8, 8.2, 'e', 1.5).l(18.6, 4.6, 16, 8.2, 'e', 1.5);
    },
    // 驚堂說書：說書摺扇配驚堂木
    sk_storygavel(P) {
      P.t(12, 14.6, 3.4, 5.4, 20.6, 5.4, 'b').e(12, 5.6, 8.6, 3, 'b');
      P.l(12, 14, 8, 4.4, 'e', 0.8, true).l(12, 14, 16, 4.4, 'e', 0.8, true);
      P.r(5.4, 14.4, 13.2, 6, 'a').r(5.4, 14.4, 13.2, 1.8, 'A');
    },
    // 蒸汽過載：黃銅鍋爐噴出雙道白汽
    sk_steam(P) {
      P.r(5.4, 11, 13.2, 9.6, 'a').r(4.4, 9.6, 15.2, 2.4, 'b');
      P.e(12, 15.6, 2.6, 2.6, 'b').d(11.2, 14.8, 'e', 1.6, 1.6);
      P.e(7.4, 6, 3, 2.6, 'e', true).e(16.6, 5.6, 3.2, 2.8, 'e', true).e(12, 4, 2.4, 2, 'w', true);
    },
    // 銀針回春：銀針泛起翠綠回春星芒
    sk_healneedle(P) {
      P.l(4.4, 19.6, 19.6, 4.4, 'a', 1.8).d(18.4, 3.4, 'e', 2, 2);
      P.l(8, 7.4, 8, 13.4, 'b', 1.8, true).l(5, 10.4, 11, 10.4, 'b', 1.8, true);
      P.d(15.6, 15.6, 'b', 2, 2);
    },
    // 回魂針：金針牽引青魂
    sk_soulneedle(P) {
      P.e(10.4, 14.6, 5.4, 5.2, 'b').t(6.4, 12, 14.4, 12, 11.4, 3.6, 'b');
      P.e(10.4, 15, 2.4, 2.4, 'e', true);
      P.l(19.6, 4, 8.6, 16, 'a', 1.7).d(18.6, 3, 'e', 2, 2);
    },
    // 十年糖水：瓷碗甜湯配湯匙
    sk_sweetsoup(P) {
      P.l(14.6, 11, 19.6, 4, 'a', 1.6);
      P.e(12, 13.4, 8.4, 6.4, 'a').r(2.4, 6, 19.2, 6.4, '.');
      P.e(12, 12.6, 7.6, 2.4, 'b', true).d(9.4, 11.6, 'e', 2.4, 1.4);
      P.r(8.6, 19, 6.8, 2, 'A');
    },
    // 桂花糖水：暖碗金湯點點桂花
    sk_osmanthus(P) {
      P.e(12, 13.4, 8.4, 6.4, 'a').r(2.4, 6, 19.2, 6.4, '.');
      P.e(12, 12.6, 7.6, 2.6, 'b', true);
      P.d(7.4, 11.6, 'e', 1.6, 1.6).d(11.6, 12.4, 'e', 1.6, 1.6).d(15.2, 11.4, 'e', 1.6, 1.6);
      P.d(9, 6.4, 'e', 1.6, 1.6).d(14.6, 5, 'e', 1.6, 1.6);
      P.r(8.6, 19, 6.8, 2, 'A');
    },
    // 甘露齋湯：木缽清湯與微氣
    sk_zenbowl(P) {
      P.l(9, 7.6, 8.4, 3.4, 'e', 1.1).l(15, 7.6, 15.6, 3.4, 'e', 1.1);
      P.e(12, 14, 8.2, 6.6, 'a').r(3, 6.6, 18, 6, '.');
      P.e(12, 12.6, 7.2, 2.2, 'b', true).d(9, 11.8, 'e', 2.4, 1.2);
    },
    // 醒神禪湯：禪缽青湯綻放醒神金芒
    sk_wakesoup(P) {
      P.e(12, 14.6, 8.2, 6.2, 'a').r(3, 7.6, 18, 5.6, '.');
      P.e(12, 13.4, 7, 2.2, 'e', true);
      star4(P, 12, 6.4, 3.6, 'b');
      P.d(6.4, 7.6, 'e', 1.6, 1.6).d(16.6, 7.6, 'e', 1.6, 1.6);
    },
    // 百味歸一：五味星瓣匯聚金心
    sk_fiveflavor(P) {
      const cols = ['b', 'a', 'g', 'u', 'y'];
      for (let i = 0; i < 5; i++) {
        const a = -PI / 2 + i * 2 * PI / 5;
        P.e(12 + Math.cos(a) * 6.4, 12 + Math.sin(a) * 6.4, 3, 3, cols[i]);
      }
      P.e(12, 12, 3.2, 3.2, 'e', true).d(11.2, 11.2, 'z', 1.6, 1.6);
    },
    // 翻江倒海：巨浪漩渦捲起白沫
    sk_maelstrom(P) {
      arc(P, 12, 12, 8.6, 0, PI * 1.45, 'a', 2.8);
      arc(P, 12, 12, 5.2, PI * 0.6, PI * 2.05, 'b', 2.2);
      arc(P, 12, 12, 8, -PI * 0.3, PI * 0.35, 'e', 1.2, true);
      P.e(12, 12, 2.2, 2.2, 'e', true);
    },
    // 鐵肩挑山：扁擔兩端挑滿竹筐
    sk_carrypole(P) {
      P.l(2.6, 8.4, 21.4, 8.4, 'b', 2.2);
      P.l(5.4, 9.4, 5.4, 13.6, 'n', 1.1).l(18.6, 9.4, 18.6, 13.6, 'n', 1.1);
      P.r(2.4, 13.6, 6.2, 6.2, 'a').r(15.4, 13.6, 6.2, 6.2, 'a');
      P.d(4, 15.6, 'e', 3, 1.4).d(17, 15.6, 'e', 3, 1.4);
    },
    // 無雙戰意：雙雉翎赤金戰冠（長翎舒展）
    sk_warspirit(P) {
      arc(P, 7.6, 8.6, 6, -PI * 0.95, -PI * 0.15, 'a', 2.2);
      arc(P, 16.4, 8.6, 6, -PI * 0.85, -PI * 0.05, 'a', 2.2);
      P.r(7.4, 14, 9.2, 5.6, 'm').t(7.4, 14, 16.6, 14, 12, 8.4, 'b');
      P.r(6.6, 17.6, 10.8, 2.4, 'b').d(11.2, 12.6, 'e', 1.8, 2);
    },
    // 草木長青：常青松針與晨露
    sk_evergreen(P) {
      P.l(12, 21, 12, 7, 'n', 1.8);
      P.l(12, 15, 4.4, 8.4, 'a', 2.2).l(12, 15, 19.6, 8.4, 'a', 2.2);
      P.l(12, 11, 6, 4.6, 'a', 2.2).l(12, 11, 18, 4.6, 'a', 2.2).l(12, 9.4, 12, 2.6, 'b', 2);
      P.d(5.4, 15.6, 'e', 2, 2).d(17.4, 15, 'e', 1.8, 1.8);
    },
    // 偃甲火候：黃銅齒輪中燃起灶火
    sk_gearfire(P) {
      for (let i = 0; i < 8; i++) { const a = i * PI / 4, c = Math.cos(a), s = Math.sin(a); P.l(12 + c * 6, 12 + s * 6, 12 + c * 9.8, 12 + s * 9.8, 'a', 3); }
      P.e(12, 12, 7.2, 7.2, 'a').e(12, 12, 4.4, 4.4, 'k');
      P.flame(12, 15.4, 6.4, 7.6, 'e', 'b');
    },
    // 杏林妙手：杏花伴碧玉丹丸
    sk_apricotpill(P) {
      P.e(14.6, 14.6, 6, 6, 'a').d(12, 11.4, 'w', 2, 2);
      for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 2 * PI / 5; P.e(7.4 + Math.cos(a) * 3.2, 7.4 + Math.sin(a) * 3.2, 2.1, 2.1, 'b'); }
      P.d(6.6, 6.6, 'y', 1.8, 1.8).d(15, 16, 'e', 2, 1.6);
    },
    // 老茶醒神：陶壺冒出清香茶煙與茶葉
    sk_teasteam(P) {
      P.e(11, 15.6, 5.8, 4.6, 'a').r(8.4, 10, 5.2, 1.6, 'A').l(16.4, 14.6, 20.6, 11.6, 'a', 1.5);
      P.e(4.8, 15.4, 2, 2.4, 'A').e(5.2, 15.4, 0.8, 1.2, '.');
      P.l(9.6, 8.6, 11.4, 4.6, 'e', 1.3).l(14, 8.6, 15.4, 5, 'e', 1.2);
      P.e(16.4, 4.6, 3, 1.6, 'b');
    },
    // 潮聲長明：夜潮浪頭映明燈
    sk_wavelamp(P) {
      P.e(11, 16, 8.4, 5.6, 'a').e(14.6, 15.4, 4, 3.2, '.').r(13, 15.4, 9, 3.6, '.').r(2.4, 18.4, 19.2, 3.2, 'a');
      P.r(14.4, 3.4, 5.4, 6.2, 'b').d(16.2, 5.4, 'e', 2, 2.4);
      star4(P, 7, 6.4, 2.2, 'e');
    },
    // 鏡照破綻：銅鏡照出赤色破綻星芒
    sk_mirrorbreak(P) {
      P.e(12, 10.6, 7.2, 7.2, 'b').e(12, 10.6, 5, 5, 'a');
      P.l(12, 17.6, 12, 22, 'A', 1.8);
      star4(P, 12, 10.6, 3.4, 'e');
      P.d(11.4, 10, 'z', 1.4, 1.4);
    },
    // 蜜語迎客：粉心綴金蜜滴與星芒
    sk_honeyheart(P) {
      P.e(8.2, 10.4, 4.4, 4.4, 'a').e(15.8, 10.4, 4.4, 4.4, 'a').t(3.8, 11.6, 20.2, 11.6, 12, 20.6, 'a');
      P.d(6.4, 8.4, 'w', 1.8, 1.8);
      P.e(17.6, 6.4, 2.6, 2.6, 'b').t(15.4, 6, 19.8, 6, 17.6, 2.2, 'b');
      P.d(16.8, 5.4, 'e', 1.4, 1.4);
    },
    // 九霄破陣曲：赤金戰琵琶迸發音律
    sk_skymusic(P) {
      P.e(8.6, 15.6, 5.4, 5.4, 'a').l(11.6, 11.4, 18.6, 3.6, 'b', 2).l(6.6, 18, 18, 4.4, 'e', 0.7, true);
      P.e(17.6, 16, 2.4, 2, 'b').l(19.6, 15.6, 19.6, 9.6, 'b', 1.4).l(19.6, 9.6, 22, 11.4, 'b', 1.3);
      P.d(5.4, 6.4, 'e', 1.8, 1.8);
    },
    // 紅袖添香：翻飛赤袖與金香星
    sk_redsleeve(P) {
      arc(P, 9.4, 10, 6.4, -PI * 0.9, PI * 0.35, 'a', 3.4);
      arc(P, 14.6, 14.4, 6.2, PI * 0.1, PI * 1.25, 'a', 3.2);
      arc(P, 9.4, 10, 6.4, -PI * 0.85, PI * 0.2, 'b', 1, true);
      star4(P, 18, 6.4, 2.4, 'b'); P.d(5.4, 17.6, 'e', 1.8, 1.8);
    },
    // 頂碗：層層疊起的三隻青花碗
    sk_stackbowl(P) {
      for (const y of [17.4, 12.2, 7]) {
        P.e(12, y, 7.4, 3.2, 'a').r(4, y - 3.6, 16, 3.4, '.');
        P.l(6, y + 0.6, 18, y + 0.6, 'b', 1.1, true);
      }
      P.r(8.6, 20, 6.8, 1.8, 'b');
    },
    // 飛碗雜耍：半空飛旋的三隻雜耍碗
    sk_jugglebowl(P) {
      arc(P, 12, 12.4, 7.6, -PI * 0.95, PI * 0.45, 'e', 1.1, true);
      for (const [x, y] of [[6.6, 15.6], [12, 6.4], [17.6, 14.6]]) {
        P.e(x, y, 4, 2.4, 'a').l(x - 3, y, x + 3, y, 'b', 1, true);
      }
    },
    // 撒網：鏤空交織的漁網與鉛墜
    sk_castnet(P) {
      P.l(4.4, 4.4, 19.6, 19.6, 'a', 1.5).l(10.6, 3.4, 20.6, 13.4, 'a', 1.5).l(3.4, 10.6, 13.4, 20.6, 'a', 1.5);
      P.l(19.6, 4.4, 4.4, 19.6, 'a', 1.5).l(13.4, 3.4, 3.4, 13.4, 'a', 1.5).l(20.6, 10.6, 10.6, 20.6, 'a', 1.5);
      for (const [x, y] of [[3.4, 19], [10.6, 20], [19.6, 19], [20, 10.6]]) P.d(x, y, 'b', 2, 2);
    },
    // 撒網尋鮮：漁網裡躍起的青鱗鮮魚
    sk_netfish(P) {
      P.l(3.4, 6.4, 19.6, 18.4, 'b', 1.1).l(4.4, 17.6, 18.6, 5.4, 'b', 1.1).l(3.4, 12.4, 20.6, 12.4, 'b', 1.1);
      P.e(12, 12, 6.2, 3.8, 'a').t(3.6, 9, 3.6, 15, 7.4, 12, 'a');
      P.d(14.6, 10.6, 'k', 1.4, 1.4).d(11.4, 10.4, 'e', 2.4, 1.2);
    },
    // 拾光同行：金光沙漏與飄散光塵
    sk_timewalk(P) {
      P.r(6.6, 3.2, 10.8, 1.8, 'A').r(6.6, 19, 10.8, 1.8, 'A');
      P.t(7.4, 5, 16.6, 5, 12, 12, 'b').t(7.4, 19, 16.6, 19, 12, 12, 'b');
      P.t(9.4, 18.2, 14.6, 18.2, 12, 14.4, 'a', true).t(10, 6.4, 14, 6.4, 12, 9.4, 'a', true);
      P.d(3.4, 7.4, 'e', 1.8, 1.8).d(19.4, 13.4, 'e', 1.8, 1.8).d(4.4, 15.4, 'a', 1.5, 1.5);
    },
    // 紅麴潑墨：豪邁四濺的赤紅麴墨
    sk_redsplash(P) {
      P.e(11.4, 12.6, 5.8, 5, 'a').t(12, 12, 20.6, 5.4, 17.4, 12.6, 'a').t(11, 13, 3.4, 19.6, 6.4, 12, 'a');
      P.e(14, 11.6, 2.4, 2, 'b', true);
      P.d(4.4, 5.4, 'a', 2.4, 2.4).d(18.6, 16.6, 'a', 2.4, 2.4).d(15.6, 3.6, 'e', 1.6, 1.6).d(8, 19.4, 'e', 1.6, 1.6);
    },
    // 鏡花水月：金月映照藍波漣漪
    sk_moonwater(P) {
      P.e(11.4, 8.6, 5.4, 5.4, 'a').e(14.8, 6.4, 4.4, 4.4, '.');
      P.l(3.4, 16.4, 20.6, 16.4, 'b', 1.6).l(6, 19.6, 18, 19.6, 'b', 1.5);
      P.d(9.6, 16, 'e', 4.4, 1.2).d(10.6, 19.2, 'e', 2.6, 1.2);
    },
    // 拾光・流沙：層層漩渦下陷的流沙漏斗
    sk_quicksand(P) {
      P.e(12, 8.4, 9, 3.4, 'a').e(12, 8.4, 5.4, 1.6, 'b');
      P.e(12, 13.4, 6.4, 2.6, 'a').e(12, 13.4, 3.2, 1.2, 'k');
      P.t(8.4, 15, 15.6, 15, 12, 21, 'b');
      P.d(4.4, 4, 'e', 1.8, 1.8).d(18.6, 4.6, 'e', 1.8, 1.8).d(11.4, 20.4, 'e', 1.8, 1.8);
    },
    // 拾光・昨日重現：逆時回轉的金青光弧
    sk_rewind(P) {
      arc(P, 12, 12, 7.8, -PI * 0.45, PI * 1.15, 'a', 2.6);
      P.t(4.6, 6.4, 11.4, 3.2, 10.6, 10, 'a');
      star4(P, 12, 12, 3.2, 'b');
      P.d(11.4, 11.4, 'e', 1.6, 1.6);
    },
    // 拾光・千年同心：朱金同心結與雙穗
    sk_millennia(P) {
      P.e(8.4, 9.6, 4.6, 4.6, 'a').e(15.6, 9.6, 4.6, 4.6, 'a');
      P.e(8.4, 9.6, 2, 2, '.').e(15.6, 9.6, 2, 2, '.');
      P.e(12, 10, 2.8, 2.8, 'b', true).d(11.4, 9.4, 'e', 1.4, 1.4);
      P.l(10.4, 13.6, 8.6, 20.6, 'a', 1.8).l(13.6, 13.6, 15.4, 20.6, 'a', 1.8);
      P.d(8, 20, 'b', 2, 2).d(14.4, 20, 'b', 2, 2);
    },
  });
})();

const SKI47 = {
  CAT: {
    fight:   { name: '戰鬥', c: '#bf3b2c', bg: '#f6dcd2' },
    biz:     { name: '經營', c: '#dba72c', bg: '#f8ecc4' },
    gather:  { name: '採集', c: '#4a9455', bg: '#dfeed4' },
    explore: { name: '探索', c: '#3c72b0', bg: '#d8e6f4' },
    show:    { name: '表演', c: '#8d5ab8', bg: '#eadcf4' },
  },
  ORDER: ['fight', 'biz', 'gather', 'explore', 'show'],
  ROLE: { 戰鬥: 'fight', 掌廚: 'biz', 掌櫃: 'biz', 跑堂: 'biz', 採集: 'gather', 田園: 'gather', 表演: 'show', 冒險隊: 'explore' },
  SCHOOL: { fight: 'fight', biz: 'biz', farm: 'gather', show: 'show' },

  // 技能的用途（可能不只一種），第一個是主要用途
  cats(s, id) {
    const fx = s.fx || {}, bz = s.biz || {}, has = (o, ks) => ks.some(k => o[k] != null && o[k] !== false);
    const t = {};
    if (s.kind === 'active' || has(fx, ['ward', 'crit', 'duelDmg', 'duelWard', 'potion', 'potMore', 'snack']) || s.dodgeBonus) t.fight = 1;
    if (['cook', 'waiter', 'desk', 'cleaner'].includes(bz.job) || s.bizExp || s.duelCook || s.intelBonus || s.showBill) t.biz = 1;
    if (bz.job === 'farm' || has(bz, ['farm', 'herbGrow', 'herbYield', 'gather', 'fishy', 'yield', 'honey', 'tea', 'safe', 'teaExtra', 'herbExtra', 'yieldExtra']) || s.farmOddity || has(fx, ['herb', 'stone'])) t.gather = 1;
    if (has(fx, ['ambush', 'moveLess', 'treasure', 'drop', 'money']) || s.delve || s.expMul) t.explore = 1;
    if (s.show || s.showTip) t.show = 1;
    let list = SKI47.ORDER.filter(k => t[k]);
    if (!list.length) list = [s.kind === 'active' ? 'fight' : 'biz'];
    // 主要用途：少掌櫃的技能看「職責」，夥伴的被動技看自己的系別
    let first = s.role && SKI47.ROLE[s.role];
    if (!first && s.kind !== 'active' && id && id !== 'player' && typeof Skills !== 'undefined' && Skills.school) { try { first = SKI47.SCHOOL[Skills.school(id)]; } catch (e) { Dbg.err(e); } }
    if (first && list.includes(first)) list = [first, ...list.filter(k => k !== first)];
    return list.slice(0, 2);
  },
  label(s, id) { return SKI47.cats(s, id).map(k => SKI47.CAT[k].name).join('＋') + '・' + (s.kind === 'active' ? '主動' : '被動'); },

  // 技能 → [圖形, 花樣, 配色 [主, 副, 點綴]]；沒列到的看用途給一個通用圖形
  GLYPH: {
    // —— 少掌櫃自己的 ——
    野炊: ['pot'], 精打細算: ['coin'], 生意經: ['chartup'], 菜刀快斬: ['sk_cleaverslash', 0, ['#d0d8e0', '#9a6438', '#e84848']], 掌櫃眼力: ['ingot'],
    猛火快炒: ['sk_stirfire', 0, ['#f05a28', '#ffb830', '#fff8b8']], 當家底氣: ['medal'], 百味歸一: ['sk_fiveflavor', 0, ['#e89830', '#d84040', '#fff8c0']], 客似雲來: ['lantern'],
    溪谷烤魚: ['sk_grillfish', 0, ['#d89240', '#9a5a28', '#ff6a28']], 見招拆招: ['sk_parry', 0, ['#e8c498', '#f0c040', '#e04848']],
    // —— 阿蓮 ——
    家傳刀工: ['knife'], 藥膳: ['pot', 1, ['#7ab85a', '#d8c070', '#f4f0c0']], 林家刀譜: ['book', 0, ['#a8684a', '#e8c860', '#ffffff']], 提神藥湯: ['gourd', 1, ['#8ab060', '#c89a5a', '#e04848']],
    // —— 蘇嵐 ——
    青嵐劍訣: ['sk_qinglansword', 0, ['#68c8b8', '#2e7a78', '#e8fff8']], 警覺: ['sk_alert', 0, ['#48a098', '#24585c', '#fff4a0']], 流雲劍式: ['sk_cloudsword', 0, ['#90c0e8', '#4874b4', '#ffffff']],
    // —— 白墨 ——
    能言善道: ['brush', 0, ['#2e2430', '#c8a060', '#f4ead0']], 符墨: ['talisman', 0, ['#f0dca0', '#2e2430', '#2e2430']], 文曲星照: ['starglow'], 算盤妙算: ['abacus'],
    // —— 青苗 ——
    草木知音: ['herb'], 藤蔓纏繞: ['sk_vinewrap', 0, ['#4ea444', '#8cd45a', '#e8f890']], 春風化雨: ['cloud', 0, ['#b8d8e8', '#5a9ad0', '#ffffff']], 草木長青: ['sk_evergreen', 0, ['#3e984c', '#7cd068', '#e8ffb0']],
    // —— 鐵山 ——
    金鐘罩: ['sk_goldbell', 0, ['#f0be38', '#a8741c', '#fff8c0']], 腳力: ['boots', 1, ['#a87040', '#e0b050', '#ffffff']], 崩山拳: ['sk_cragfist', 0, ['#c89254', '#7a5230', '#ffe060']], 鐵布衫: ['sk_ironshirt', 0, ['#8c98a8', '#545e6c', '#f0c850']],
    // —— 胡九娘 ——
    狐火: ['sk_foxfire', 0, ['#44d4b4', '#a8fae4', '#ffffff']], 狐仙之眼: ['fox'], 狐火燎原: ['sk_foxblaze', 0, ['#38d0b0', '#c0fce8', '#fff8c0']], 青丘狐火: ['sk_foxpierce', 0, ['#34c8a8', '#88f4dc', '#ffffff']],
    // —— 姜鐵兒 ——
    破甲錘: ['hammer', 0, ['#9aa2ac', '#7a5a3a', '#f4cc48']], 礦脈直覺: ['ore', 0, ['#86827c', '#d8a840', '#fff0a0']], 隕鐵開天錘: ['sk_meteorhammer', 0, ['#6a58a8', '#362858', '#e0c0ff']], 開山破甲錘: ['sk_splithammer', 0, ['#a4aeb8', '#7a5a3a', '#f8d048']],
    // —— 玄塵 ——
    五雷正法: ['bolt'], 鎮邪: ['censer', 0, ['#c49248', '#8a5a28', '#e8f8ff']], 天罡雷陣: ['sk_thunderarray', 0, ['#f4d848', '#5a4a98', '#ffffff']], 五雷定身符: ['sk_thundertalisman', 0, ['#f4d458', '#c83424', '#68d8ff']],
    // —— 金鈴 ——
    天才廚藝: ['ladle', 0, ['#e8c048', '#9a6438', '#ffffff']], 金鈴快刀: ['sk_bellknife', 0, ['#f0c848', '#b07820', '#ffffff']], 御膳真傳: ['crown'], 金鼎刀法: ['sk_dingknife', 0, ['#e8b838', '#986020', '#fff4b0']],
    // —— 沈硯 ——
    鐵尺鎖拿: ['sk_ironruler', 0, ['#9aa6b4', '#4e5868', '#d84040']], 捕快直覺: ['tablet', 1, ['#8a3030', '#e8c860', '#f4e890']], 擒賊擒王: ['flag', 1, ['#b03030', '#e8c860', '#ffffff']], 捕快慧眼: ['sk_constableeye', 0, ['#982e2e', '#f0c850', '#ffffff']],
    // —— 柳如煙 ——
    說書引客: ['speech'], 驚堂木: ['sk_gavel', 0, ['#8c4228', '#522214', '#f8d450']], 滿堂彩: ['horn'], 驚堂說書: ['sk_storygavel', 0, ['#94482c', '#f4e8c8', '#e04848']],
    // —— 艾山 ——
    炭火燒烤: ['stove'], 彎刀旋舞: ['saber', 1, ['#d8c890', '#a8684a', '#e04848']], 駝鈴香料: ['pouch'], 駝鈴烈火炒: ['sk_wokfire', 0, ['#5a4a4a', '#ff7828', '#ffe860']],
    // —— 劍無歸 ——
    萬劍歸宗: ['sk_myriadsword', 0, ['#d0e0f4', '#e8b840', '#ffffff']], 劍心通明: ['crystal', 0, ['#b8d8f0', '#7a9ad0', '#ffffff']], 無名一劍: ['sk_nameless', 0, ['#e8eef6', '#2a2230', '#d83838']], 劍氣縱橫: ['sk_swordqi', 0, ['#b8d4ec', '#50a8e0', '#ffffff']],
    // —— 偃師 ——
    精密烹調: ['gear', 0, ['#c89850', '#805a2c', '#fff0b0']], 蒸汽過載: ['sk_steam', 0, ['#c89648', '#7a5424', '#d8f6ff']], 偃師手記: ['tome'], 偃甲火候: ['sk_gearfire', 0, ['#c89644', '#ff7428', '#ffe870']],
    // —— 呂布 ——
    人中呂布: ['arm'], 方天畫戟: ['halberd', 1, ['#c8d0d8', '#b03030', '#e8c860']], 天下無雙: ['trophy'], 轅門射戟: ['sk_shoothalberd', 0, ['#c83830', '#f0c850', '#ffffff']], 無雙戰意: ['sk_warspirit', 0, ['#d83830', '#f4c848', '#fff8c0']],
    // —— 瑤光 ——
    北斗落星: ['sk_sevenstars', 0, ['#f4d850', '#6098e8', '#ffffff']], 瑤光護體: ['sk_starward', 0, ['#5e76d8', '#f4dc78', '#ffffff']], 星河倒懸: ['shootstar'], 星輝垂護: ['sk_starveil', 0, ['#4c68c8', '#f8e080', '#ffffff']],
    // —— 白芷 ——
    銀針回春: ['sk_healneedle', 0, ['#dce4ec', '#58c068', '#ffffff']], 妙手仁心: ['pill'], 辨藥: ['flask'], 回魂針: ['sk_soulneedle', 0, ['#f0c850', '#58d8c8', '#ffffff']], 杏林妙手: ['sk_apricotpill', 0, ['#e86a48', '#f8a8c0', '#70d080']],
    // —— 墨羽 ——
    穿雲箭: ['bow', 1, ['#6a9a5a', '#c8b070', '#ffffff']], 獵人之眼: ['sk_hawkeye', 0, ['#d89a38', '#8a5c30', '#fff8c0']], 連珠箭雨: ['sk_arrowrain', 0, ['#6aa854', '#c8a868', '#ffffff']], 獵鷹眼力: ['sk_falconeye', 0, ['#e8b438', '#6a4824', '#ffffff']],
    // —— 阿牛 ——
    扛把子: ['bundle'], 鐵肩硬扛: ['sk_ironshoulder', 0, ['#b07c48', '#6e4a28', '#ffe060']], 過肩摔: ['sk_throw', 0, ['#d85838', '#f0b848', '#ffffff']], 鐵肩挑山: ['sk_carrypole', 0, ['#b88244', '#7a4e24', '#f0d480']],
    // —— 孫婆 ——
    老茶婆: ['teapot'], 薑母茶: ['tea'], 四十年茶經: ['book', 1, ['#5a8a4a', '#e8d890', '#ffffff']], 老茶醒神: ['sk_teasteam', 0, ['#9a5a3c', '#78c058', '#fff4c0']],
    // —— 海若 ——
    漁火謠: ['note'], 潮聲: ['wave'], 長明燈: ['lamp'], 潮聲長明: ['sk_wavelamp', 0, ['#4890d8', '#f8c848', '#fff8c0']],
    // —— 莫回 ——
    鏡花水月: ['sk_moonwater', 0, ['#f4dc68', '#5a94d8', '#ffffff']], 照影: ['mirror'], 別回頭: ['candle'], 鏡照破綻: ['sk_mirrorbreak', 0, ['#a8d8f0', '#c89040', '#f04040']],
    // —— 甜姑 ——
    十年糖水: ['sk_sweetsoup', 0, ['#f0d8c8', '#d86878', '#fff4d0']], 桂花糖水: ['sk_osmanthus', 0, ['#f2e6d0', '#e8a830', '#fff470']], 甜言蜜語: ['heart'], 蜜語迎客: ['sk_honeyheart', 0, ['#e85a78', '#f4c448', '#fff8c0']],
    // —— 海老大 ——
    左右開弓: ['sk_twinfist', 0, ['#4a84c8', '#2a4e82', '#e8f6ff']], 翻江倒海: ['sk_maelstrom', 0, ['#3c78c8', '#8ad0f8', '#ffffff']], 定海神樁: ['anchor'], 破浪豪拳: ['sk_wavefist', 0, ['#3c7ec8', '#8ad4f8', '#ffffff']],
    // —— 鍾晚 ——
    晨鐘: ['sk_mornbell', 0, ['#d4a040', '#8a5820', '#ffaa48']], 光陰回溯: ['clock'], 無始: ['hourglass'], 止水鐘意: ['sk_stillbell', 0, ['#68b8b0', '#e8c458', '#e8ffff']],
    // —— 顧曲 ——
    霓裳一曲: ['lute'], 破陣樂: ['drum'], 餘音繞樑: ['notes'], 九霄破陣曲: ['sk_skymusic', 0, ['#d84838', '#f4c848', '#ffffff']],
    // —— 紅綃 ——
    胡旋舞: ['fan', 1, ['#d04848', '#e8c860', '#ffffff']], 劍器舞: ['sk_dancesword', 0, ['#e8d8e0', '#d84050', '#f4cc50']], 一舞傾城: ['hairpin'], 紅袖添香: ['sk_redsleeve', 0, ['#d83c48', '#f4c450', '#ffe0e8']],
    // —— 陸小七 ——
    頂碗: ['sk_stackbowl', 0, ['#e8eef6', '#4a7cc8', '#f0c850']], 飛刀: ['sk_throwknife', 0, ['#ccd6e0', '#d84040', '#ffffff']], 滿堂喝采: ['popper'], 飛碗雜耍: ['sk_jugglebowl', 0, ['#f0f4f8', '#d85040', '#f4cc48']],
    // —— 秋水 ——
    撒網: ['sk_castnet', 0, ['#d4b478', '#8a6a3c', '#90c8e8']], 漁叉: ['sk_trident', 0, ['#b8c8d8', '#8a6438', '#58b8f0']], 看水色: ['shell', 0, ['#78bfd4', '#e8d0c0', '#ffffff']], 撒網尋鮮: ['sk_netfish', 0, ['#58a8e0', '#d4b478', '#ffffff']],
    // —— 槐伯 ——
    嫁接: ['sprout'], 老樹結果: ['peach'], 蜂箱: ['jar', 1, ['#e8b840', '#a87820', '#fff4b0']], 老農識土: ['hoe', 1, ['#9ca6b4', '#9a6438', '#f0e0a0']],
    // —— 慧明 ——
    以素仿葷: ['cabbage'], 甘露齋湯: ['sk_zenbowl', 0, ['#8a643c', '#74c488', '#e8fff0']], 一缽千家: ['beads'], 醍醐灌頂: ['sparkle'], 醒神禪湯: ['sk_wakesoup', 0, ['#68987c', '#f4d458', '#ffffff']],
    // —— 血手 ——
    血手印: ['sk_handprint', 0, ['#c82828', '#7a1418', '#ff9890']], 紅麴潑墨: ['sk_redsplash', 0, ['#c82c2c', '#781820', '#ff8878']], 血煞護體: ['oni'], 血煞魔焰掌: ['sk_bloodpalm', 0, ['#c82828', '#ff7830', '#ffe480']],
    // —— 鐵鍋、拾光 ——
    鐵鍋護身: ['sk_wokguard', 0, ['#68707c', '#b08048', '#ffe070']], 拾光同行: ['sk_timewalk', 0, ['#f0c048', '#70c8e8', '#fff8c8']],
    流沙: ['sk_quicksand', 0, ['#e8c26a', '#b88632', '#fff4c0']], 昨日重現: ['sk_rewind', 0, ['#7ad8d0', '#f0c850', '#ffffff']], 千年同心: ['sk_millennia', 0, ['#d84848', '#f2c850', '#fff4b0']],
  },
  FALLBACK: { fight: 'swords', biz: 'abacus', gather: 'herb', explore: 'compass', show: 'note' },
  hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },

  // 中間的圖案（16×16）
  glyph(s, cats) {
    const g = SKI47.GLYPH[s.name] || [], h = SKI47.hash(s.name || '');
    let form = g[0];
    if (!form || !ICON_T[form]) form = SKI47.FALLBACK[cats[0]];
    if (!ICON_T[form]) form = 'box';
    const fixed = typeof ICON_PAL32 !== 'undefined' && (ICON_PAL32[form + ':3'] || ICON_PAL32[form]);
    const BASE = typeof I38 !== 'undefined' ? I38.BASE : {};
    let pal;
    if (g[2] && typeof I38 !== 'undefined') pal = I38.pal(g[2]);
    else if (fixed) pal = Object.assign({}, BASE, fixed);
    else {
      const hue = typeof ICON_HUE !== 'undefined' ? ICON_HUE : ['#c86a5a', '#5a9ad0', '#7ab85a'];
      const a = hue[h % hue.length], b = hue[(h >>> 5) % hue.length];
      pal = typeof I38 !== 'undefined' ? I38.pal([a, b, '#fff4b0']) : Object.assign({}, BASE, { a, A: PX.shade(a, -0.35), b, w: PX.shade(a, 0.6), e: '#ffffff' });
    }
    const P = new MonPix(16);
    ICON_T[form](P, g[1] != null ? g[1] : (fixed && fixed.variant) || (h >>> 3) % 6);
    return P.render(pal);
  },

  // 整張方牌（22×22）
  canvas(s, id) {
    const cats = SKI47.cats(s, id), act = s.kind === 'active';
    const ck = 'ski47:' + s.name + '|' + cats.join('+') + '|' + (act ? 1 : 0);
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const A = SKI47.CAT[cats[0]], B = SKI47.CAT[cats[1] || cats[0]], INK = '#2a1c18', GOLD = '#f2d470';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    // 外框的顏色：兩種用途時，沿著對角線一邊一色
    const side = (x, y) => (x + y < S - 1 ? A : x + y > S - 1 ? B : (x < S / 2 ? A : B));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      const corner = (x === 0 || x === S - 1) && (y === 0 || y === S - 1);
      if (corner) continue;                                   // 四角削掉一格
      const K = side(x, y);
      if (d === 0) px(x, y, INK);                             // 墨線
      else if (d === 1) px(x, y, K.c);                        // 色框（亮）
      else if (d === 2) px(x, y, PX.shade(K.c, -0.28));       // 色框（暗）
      else px(x, y, K.bg);                                    // 牌面
    }
    // 內角補墨點，框才收得住
    for (const [x, y] of [[1, 1], [S - 2, 1], [1, S - 2], [S - 2, S - 2]]) px(x, y, INK);
    // 牌面上緣一道亮邊、下緣一道暗邊（像漆牌的厚度）
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(side(x, 3).bg, 0.35)); px(x, S - 4, PX.shade(side(x, S - 4).bg, -0.12)); }
    g.drawImage(SKI47.glyph(s, cats), 3, 3);
    // 主動技：四角的金釘
    if (act) for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3]]) { px(x, y, GOLD); }
    if (act) for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, '#a8842c');
    PX.cache.set(ck, c);
    return c;
  },
  url(s, id, scale = 2) {
    const cats = SKI47.cats(s, id), k = 'ski47u:' + s.name + '|' + cats.join('+') + '|' + s.kind + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = SKI47.canvas(s, id), c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  img(s, id, size = 22, cls = '') {
    if (typeof document === 'undefined' || !s || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined') return '';
    try {
      return `<img class="pxicon ski47 ${cls}" src="${SKI47.url(s, id, size > 30 ? 3 : 2)}" width="${size}" height="${size}" alt="" title="${SKI47.label(s, id)}">`;
    } catch (e) { return ''; }
  },
  // 外框顏色的說明
  legendHTML() {
    return `<div class="ski47-legend">${SKI47.ORDER.map(k => `<span><i style="background:${SKI47.CAT[k].c}"></i>${SKI47.CAT[k].name}</span>`).join('')}</div>`;
  },
  // 依名字找技能（夥伴的清單、少掌櫃的清單都找）
  find(id, name) {
    try { const s = Skills.list(id).find(x => x.name === name); if (s) return s; } catch (e) { Dbg.err(e); }
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) if (PLAYER_SKILLS[k].name === name) return PLAYER_SKILLS[k];
    return null;
  },
};

// ---------- 夥伴卡、探索隊伍卡：技能條目前面的 ⚔／◆ 換成方牌 ----------
(function () {
  if (typeof Skills === 'undefined' || !Skills.html) return;
  const install = () => {
    if (Skills._ski47) return; Skills._ski47 = true;
    const h0 = Layers.below('Skills.html', 'v47skill', Skills);
    Layers.add('Skills.html', 'v47skill', function (id, compact) {
      const out = h0.apply(this, arguments);
      if (typeof out !== 'string' || typeof document === 'undefined') return out;
      return out.replace(/(<div class="sk [^"]*">)<b>(?:⚔|◆)\s?([^<]+)<\/b>/g, (m, head, name) => {
        const s = SKI47.find(id, name.trim());
        return s ? `${head}${SKI47.img(s, id, 22)}<b>${name}</b>` : m;
      });
    }, Skills);
    // 習得新招式的畫面：大張的方牌
    if (typeof Fanfare !== 'undefined' && Fanfare.show) {
      const f0 = Layers.below('Fanfare.show', 'v47skill', Fanfare);
      Layers.add('Fanfare.show', 'v47skill', function (o) {
        try {
          if (o && o.kind === 'skill' && o.name && (!o.icon || o.icon === '⚔' || o.icon === '◆')) {
            const s = SKI47.find(o.who || 'player', o.name);
            const im = s && SKI47.img(s, o.who || 'player', 66, 'ski47-big');
            if (im) o.icon = im;
          }
        } catch (e) { Dbg.err(e); }
        return f0.apply(this, arguments);
      }, Fanfare);
    }
  };
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(install, 120));
  else install();
})();

;
// ===== [v49mskill.js] 妖物招式的方牌圖示 =====
// ============================================================
//  v49：妖物招式的圖示
//  ・每一招一張方牌，畫法跟夥伴的技能方牌（v47skill）一樣是 22×22，中間 16×16 的圖案
//  ・牌面是墨色的，一眼分得出是妖物的招；外框顏色看打的範圍
//      單體 赭紅｜群體 靛紫
//  ・頭目的招四角釘金釘
//  ・圖案的顏色看妖物的屬性（火、屍、草木、石、靈、獸），個別招式另外指定
//  ・顯示的地方：怪物圖鑑的「招式」、戰鬥中頭目蓄力的提示、打倒過的妖物在戰鬥畫面名字底下
//  （載入順序：放在 v47skill 之後；只改顯示，不動存檔與數值）
// ============================================================

// ---------- 妖物招式用的新圖形（24 格座標，跟 ICON_T 其他圖形一樣） ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  const PI = Math.PI;
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.5));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  const star4 = (P, x, y, r, L) => P.l(x - r, y, x + r, y, L, 1.1, true).l(x, y - r, x, y + r, L, 1.1, true);
  Object.assign(ICON_T, {
    // 三道斜弧爪痕（靈狐利爪等）
    m_claw(P) {
      P.l(4.4, 7.6, 12.6, 20, 'a', 2.4).l(9, 4, 17.6, 18.4, 'a', 2.6).l(14.6, 3.4, 20.6, 13.6, 'a', 2.2);
      P.l(4.4, 7.6, 7.4, 11.4, 'w', 1.1, true).l(9, 4, 12.6, 9, 'w', 1.2, true).l(14.6, 3.4, 17.4, 7.4, 'w', 1, true);
      P.d(13.4, 20.4, 'e', 1.6, 1.6).d(18.6, 18.6, 'e', 1.4, 1.4);
    },
    // 屍爪撕扯：枯骨歪斜三爪滴毒
    m_rotclaw(P) {
      P.l(4.6, 5.4, 6.4, 12, 'a', 2.4).l(6.4, 12, 9.6, 19.6, 'a', 2);
      P.l(11, 3.4, 11.6, 11, 'a', 2.6).l(11.6, 11, 14.4, 20.4, 'a', 2.2);
      P.l(17.4, 5, 17, 11.4, 'a', 2.4).l(17, 11.4, 19.4, 18, 'a', 1.8);
      P.d(8.6, 20.6, 'e', 1.6, 2).d(18.6, 19.6, 'b', 1.6, 1.8).d(11, 6, 'w', 1.4, 2.4);
    },
    // 王屍爪：厚重四爪配王冠金光
    m_kingclaw(P) {
      for (const [x0, y0, x1, y1] of [[3.6, 8, 8.6, 19.6], [8.6, 5.6, 12.6, 20.6], [13.6, 5.6, 16.6, 20], [18.4, 8, 20.4, 18]]) {
        P.l(x0, y0, x1, y1, 'a', 2.1);
      }
      P.t(7.4, 4.6, 10.6, 4.6, 9, 1.8, 'e').t(10.6, 4.6, 14.6, 4.6, 12.6, 1.4, 'e').t(14.6, 4.6, 17.6, 4.6, 16, 1.8, 'e');
      P.r(7.4, 4.2, 10.2, 1.8, 'e', true);
    },
    // 妖爪突襲：交叉 X 字妖氣爪裂
    m_xclaw(P) {
      P.l(4, 4.6, 19.6, 19.6, 'a', 2.4).l(7.6, 3.4, 20.6, 16, 'b', 2);
      P.l(20, 4.6, 4.4, 19.6, 'a', 2.4).l(16.4, 3.4, 3.4, 16, 'b', 2);
      P.d(11.2, 11.2, 'e', 2, 2).d(4.4, 4.6, 'w', 1.4, 1.4).d(18.6, 4.6, 'w', 1.4, 1.4);
    },
    // 星光爪：斜弧星爪伴星芒
    m_starclaw(P) {
      P.l(4.4, 8.4, 13.6, 19.6, 'a', 2.2).l(9.4, 4.4, 19.6, 16.4, 'a', 2.4);
      P.l(5.4, 9.4, 10, 14.6, 'w', 1, true).l(10.4, 5.4, 16, 12, 'w', 1.1, true);
      star4(P, 18.4, 5.4, 2.8, 'e'); star4(P, 5.4, 18, 2.2, 'b');
    },
    // 雷爪：鋸齒閃電形三道雷爪
    m_voltclaw(P) {
      for (const ox of [-5.2, 0.4, 5.8]) {
        P.l(11 + ox, 3.4, 9 + ox, 11.4, 'a', 2.1).l(9 + ox, 11.4, 13 + ox, 12.6, 'a', 2).l(13 + ox, 12.6, 10 + ox, 20.6, 'a', 2);
      }
      P.d(10.4, 7, 'e', 1.6, 2.4).d(12, 14, 'e', 1.6, 2);
    },
    // 燼心龍爪：彎鉤烈焰龍爪裂空
    m_dragonclaw(P) {
      P.e(7.4, 6.4, 4.6, 3.4, 'b');
      P.t(5.4, 8.6, 10.6, 7.6, 4.6, 19.6, 'a').t(9.4, 7.4, 15, 7, 11.4, 21.6, 'a').t(13.6, 7, 19, 8.4, 18.6, 19.4, 'a');
      P.l(10.6, 9, 11.6, 16.4, 'e', 1.3, true).l(15.6, 9, 17.6, 15.6, 'e', 1.1, true);
      P.d(19.6, 4.4, 'e', 1.8, 1.8).d(3.4, 13, 'e', 1.6, 1.6);
    },
    // 冰晶狐爪：稜角冰錐狀三道霜爪
    m_iceclaw(P) {
      P.t(4, 5, 7.4, 5, 8.6, 19.6, 'a').t(10, 3, 14, 3, 14.4, 21.4, 'a').t(16.6, 5, 20, 5, 19.6, 19.6, 'a');
      P.l(12, 4, 12.6, 16, 'e', 1.1, true).l(5.8, 6, 7, 15, 'e', 0.9, true);
      star4(P, 4.4, 18.6, 2, 'e'); star4(P, 19.6, 4, 2, 'e');
    },
    // 上下兩排牙（地脈撕咬）
    m_bite(P) {
      arc(P, 12, 10.6, 8.6, PI * 1.1, PI * 1.9, 'a', 2.8);
      arc(P, 12, 13.4, 8.6, PI * 0.1, PI * 0.9, 'a', 2.8);
      P.t(5.6, 6.4, 9.2, 6.4, 7.4, 12, 'w').t(10.2, 5.4, 13.8, 5.4, 12, 12.6, 'w').t(14.8, 6.4, 18.4, 6.4, 16.6, 12, 'w');
      P.t(7.4, 17.6, 11.2, 17.6, 9.4, 12.4, 'w').t(12.8, 17.6, 16.6, 17.6, 14.6, 12.4, 'w');
      P.d(11.2, 11.4, 'e', 1.6, 1.4);
    },
    // 碎石啃咬：大門牙咬碎礦石
    m_gnaw(P) {
      P.r(6.6, 3.6, 4.8, 7.6, 'w').r(12.6, 3.6, 4.8, 7.6, 'w');
      P.l(12, 3.6, 12, 11.2, 'k', 1.1, true);
      P.t(4.6, 19.6, 10.6, 12.6, 16.6, 19.6, 'a').t(12.6, 19.6, 17.6, 13.6, 20.6, 19.6, 'b');
      P.d(4.4, 12, 'e', 1.8, 1.8).d(18.6, 11, 'e', 1.8, 1.8).d(11.4, 12.6, 'e', 1.6, 1.6);
    },
    // 腐牙撕咬：歪斜毒牙滴綠液
    m_rotbite(P) {
      P.r(3.6, 4, 16.8, 3.4, 'b');
      P.t(4.6, 7.2, 9.4, 7.2, 6.4, 16.4, 'a').t(9.6, 7.2, 14.4, 7.2, 12, 14, 'w').t(14.6, 7.2, 19.4, 7.2, 17.6, 16.4, 'a');
      P.e(6.4, 19.6, 2, 2.2, 'e', true).e(17.6, 19.6, 1.8, 2, 'e', true).d(11.4, 16.4, 'e', 1.6, 1.8);
    },
    // 深淵巨口：張開的深淵大口與發光誘餌燈
    m_abyssmaw(P) {
      P.e(12, 13, 8.8, 8.2, 'b').e(12, 13.4, 6.2, 5.6, 'k');
      P.t(6.4, 8, 9.4, 8, 7.8, 12.4, 'e').t(14.6, 8, 17.6, 8, 16.2, 12.4, 'e');
      P.t(8.4, 18.6, 11.4, 18.6, 9.8, 14.6, 'e').t(12.6, 18.6, 15.6, 18.6, 14.2, 14.6, 'e');
      P.l(12, 3, 12, 6.6, 'a', 1.2).e(12, 3.4, 2.2, 2.2, 'y', true);
    },
    // 巨鰲咬合：厚甲巨龜勾吻雙顎大張咬合
    m_snapjaw(P) {
      P.t(3, 5.4, 15.6, 4.4, 21.4, 10.4, 'a').t(3, 5.4, 21.4, 10.4, 9.6, 10.6, 'b');
      P.t(3, 18.6, 15.6, 19.6, 21.4, 13.6, 'a').t(3, 18.6, 21.4, 13.6, 9.6, 13.4, 'b');
      P.d(12, 9.6, 'e', 1.8, 1.6).d(16.6, 9.6, 'e', 1.8, 1.6).d(13.6, 13.2, 'e', 1.8, 1.6);
      P.d(19.6, 5.4, 'e', 1.8, 1.8).d(19.6, 17.6, 'e', 1.8, 1.8);
    },
    // 吞舟一咬：長吻海鰻側面撲咬針牙
    m_eelbite(P) {
      P.t(3, 9.4, 21, 4.4, 16, 12, 'a').t(3, 14.6, 21, 19.6, 16, 12, 'a');
      P.l(9, 8.6, 10.6, 11.4, 'e', 1.2, true).l(13.6, 7.4, 15, 10.6, 'e', 1.2, true).l(17.6, 6.4, 18.6, 9.6, 'e', 1.2, true);
      P.l(10, 15.4, 11.4, 12.6, 'e', 1.2, true).l(14.6, 16.4, 15.6, 13.4, 'e', 1.2, true);
      P.d(6.4, 8.6, 'y', 1.8, 1.8);
    },
    // 一對彎長獠牙（噬魂野犬）
    m_fang(P) {
      P.r(3.6, 3.6, 16.8, 3.2, 'b');
      P.t(4, 6.4, 10.4, 6.4, 9.4, 20.6, 'a').t(13.6, 6.4, 20, 6.4, 14.6, 20.6, 'a');
      P.l(5.6, 7.4, 8.4, 15.4, 'w', 1.2, true).l(18.4, 7.4, 15.6, 15.4, 'w', 1.2, true);
      P.d(11.2, 18.6, 'e', 1.8, 2);
    },
    // 天狼噬：星光巨狼獠牙伴星輝
    m_wolffang(P) {
      P.t(3.6, 5.4, 10.6, 5.4, 8.6, 19.6, 'a').t(13.4, 5.4, 20.4, 5.4, 15.4, 19.6, 'a');
      P.t(9.6, 5.4, 14.4, 5.4, 12, 11.6, 'b');
      star4(P, 12, 16.6, 3.2, 'e');
      P.d(5.4, 7.4, 'e', 1.6, 2.4).d(17.4, 7.4, 'e', 1.6, 2.4);
    },
    // 蛟牙：上下對咬的彎鉤蛟龍獠牙
    m_dragonfang(P) {
      P.t(4, 3.6, 10.6, 3.6, 7.6, 14.4, 'a').t(13.4, 3.6, 20, 3.6, 16.4, 14.4, 'a');
      P.t(6.4, 20.4, 11.6, 20.4, 9.6, 11.6, 'b').t(12.4, 20.4, 17.6, 20.4, 14.4, 11.6, 'b');
      P.d(6.4, 5.4, 'e', 1.6, 3).d(16.4, 5.4, 'e', 1.6, 3).d(11.2, 11, 'e', 1.8, 1.8);
    },
    // 蠍尾毒鉤
    m_sting(P) {
      P.l(6, 20.5, 7.5, 13, 'a', 3).l(7.5, 13, 12.5, 7.5, 'a', 2.8).l(12.5, 7.5, 17.5, 8, 'a', 2.4);
      P.t(16.4, 5.6, 21.4, 9.4, 17, 14.4, 'b');
      P.d(7, 15, 'w', 1.2, 1.2).d(9.6, 10.6, 'w', 1.2, 1.2).d(17.2, 16.6, 'e', 1.6, 1.8).d(17.6, 19.6, 'e', 1.2, 1.2);
    },
    // 悔之刺：紫黑棘刺貫穿怨環
    m_regretspike(P) {
      P.e(12, 12, 6.4, 6.4, 'b').e(12, 12, 3.6, 3.6, '.');
      P.t(3, 21, 9.6, 11.4, 12.6, 14.4, 'a').t(9.6, 11.4, 21, 3, 12.6, 14.4, 'a');
      P.l(7, 17, 19, 5, 'e', 1.1, true);
      P.d(19.4, 16.4, 'e', 1.6, 1.6).d(4.6, 6.4, 'e', 1.6, 1.6);
    },
    // 噴吐火焰：翻湧火浪吐息（不再像三角形披薩）
    m_breath(P) {
      P.e(15.6, 12, 5.6, 6.2, 'b').e(10.6, 12, 4.4, 4.4, 'a').e(6, 12, 3, 2.8, 'a');
      P.t(14.6, 5.4, 21.6, 4.4, 18.6, 10.4, 'b').t(14.6, 18.6, 21.6, 19.6, 18.6, 13.6, 'b');
      P.e(14.6, 12, 3.6, 2.8, 'e', true).e(9, 12, 2, 1.6, 'w', true);
      P.d(3, 11, 'A', 2.4, 2.4);
    },
    // 地龍吐息：岩漿火柱伴飛石火星
    m_dragonbreath(P) {
      P.l(3.4, 18.6, 19.6, 5.4, 'b', 7.4).l(4.4, 17.6, 18.6, 6.4, 'a', 4.4).l(6, 16.4, 17.4, 7.6, 'e', 1.8, true);
      P.d(18.4, 14.6, 'a', 2.4, 2.4).d(6.4, 5.6, 'e', 2, 2).d(12.6, 19, 'b', 2, 2);
    },
    // 張開的蝠翼（尖角倒掛蝙蝠雙翼）
    m_wing(P) {
      P.l(12, 14, 3, 5.4, 'b', 2).l(12, 14, 21, 5.4, 'b', 2);
      P.t(12, 14, 3, 5.4, 4.4, 16.4, 'a').t(12, 14, 4.4, 16.4, 8.4, 11.6, 'a');
      P.t(12, 14, 21, 5.4, 19.6, 16.4, 'a').t(12, 14, 19.6, 16.4, 15.6, 11.6, 'a');
      P.t(8.4, 11.6, 12, 14, 9, 18.6, 'a').t(15.6, 11.6, 12, 14, 15, 18.6, 'a');
      P.d(10.6, 10.6, 'e', 1.2, 1.2).d(12.8, 10.6, 'e', 1.2, 1.2);
    },
    // 妖瞳
    m_eye(P) {
      P.e(12, 12, 9.4, 5.8, 'w').e(12, 12, 4.4, 4.6, 'a').e(12, 12, 2, 2.2, 'A');
      P.d(13.2, 10.2, 'e', 1.4, 1.4);
      P.l(4.5, 6, 6, 8, 'b', 1.2).l(12, 3.6, 12, 5.6, 'b', 1.2).l(19.5, 6, 18, 8, 'b', 1.2);
    },
    // 捲起的觸鬚伴電火花
    m_tentacle(P) {
      P.l(4.6, 20.6, 6.6, 13.4, 'a', 3.6).l(6.6, 13.4, 11.6, 7.6, 'a', 3.2).l(11.6, 7.6, 17.6, 7.4, 'a', 2.8).l(17.6, 7.4, 19.6, 11.6, 'a', 2.2);
      P.d(6.4, 16.6, 'w', 1.6, 1.6).d(8.6, 12, 'w', 1.6, 1.6).d(12.6, 8.6, 'w', 1.4, 1.4);
      P.l(18.6, 15.4, 15.6, 18, 'e', 1.4).l(15.6, 18, 20.6, 19.4, 'e', 1.4);
      star4(P, 20, 4.4, 2.2, 'e');
    },
    // 馬蹄鐵
    m_hoof(P) {
      P.e(12, 11, 8.6, 8.8, 'a').e(12, 12.4, 4.6, 5.8, '.').r(8, 16.4, 8, 6, '.');
      P.r(3.6, 17.4, 4.6, 3, 'a').r(15.8, 17.4, 4.6, 3, 'a');
      P.d(5.4, 9.6, 'w', 1.4, 1.4).d(8, 4.8, 'w', 1.4, 1.4).d(14.6, 4.8, 'w', 1.4, 1.4).d(17.2, 9.6, 'w', 1.4, 1.4);
    },
    // 俯衝啄擊：猛禽鉤喙俯衝與幽光疾風
    m_beak(P) {
      P.t(3.4, 5.4, 14.6, 6.4, 7.6, 13.4, 'b').t(7.6, 13.4, 14.6, 6.4, 21, 19.6, 'a').t(7.6, 13.4, 21, 19.6, 12, 18, 'A');
      P.e(8.4, 8, 2.2, 2.2, 'e', true).d(8.4, 8, 'k', 1.2, 1.2);
      P.l(15.6, 3.4, 20.4, 8.4, 'e', 1.3, true).l(18, 9.6, 21.4, 13, 'e', 1.1, true);
    },
    // 鸞喙：烈焰銳利鉤喙配鳳冠金芒
    m_luanbeak(P) {
      P.t(3, 5.4, 12.4, 5.4, 6.4, 13, 'b').t(6.4, 13, 12.4, 5.4, 21.4, 12.6, 'a').t(9, 13.6, 21.4, 12.6, 15.6, 18.6, 'a');
      P.t(6.4, 13, 17, 17.6, 9, 19.6, 'b');
      P.d(7.4, 8.6, 'e', 2, 2).l(12.6, 9.6, 19.4, 12.4, 'e', 1.1, true);
    },
    // 帶刺的藤（纏魂藤）
    m_vine(P) {
      P.l(5, 21.5, 9.5, 15.5, 'a', 2.4).l(9.5, 15.5, 7, 9.5, 'a', 2.4).l(7, 9.5, 13, 4.8, 'a', 2.2).l(13, 4.8, 19, 7.6, 'a', 2);
      P.t(9.6, 15.2, 15.4, 13.4, 13, 18.6, 'b').t(7, 9.4, 2.6, 8.4, 4.4, 4.4, 'b').t(14, 5.4, 18.6, 1.6, 19.6, 6, 'b');
      P.d(11, 12.4, 'e', 1.2, 1.2).d(9.4, 6.4, 'e', 1.2, 1.2).d(19.6, 9.4, 'w', 1.4, 1.4);
    },
    // 桃枝鞭笞：弧形桃枝點綴粉桃花
    m_peachbranch(P) {
      P.l(3.4, 20.4, 11.4, 13.4, 'n', 2.2).l(11.4, 13.4, 20, 5.4, 'n', 1.8).l(11.4, 13.4, 18.4, 14.4, 'n', 1.5);
      for (const [x, y] of [[9.6, 8.6], [17.4, 5.6], [17.6, 15]]) {
        P.e(x, y, 2.8, 2.8, 'a').d(x - 0.6, y - 0.6, 'e', 1.4, 1.4);
      }
      P.d(4.4, 11.4, 'b', 1.6, 1.6);
    },
    // 來日荊棘：破土而出的金砂晶棘
    m_sandthorn(P) {
      P.r(2.6, 18.4, 18.8, 3, 'b');
      P.t(4, 18.6, 9.4, 18.6, 5.4, 6.4, 'a').t(9, 18.6, 15, 18.6, 12, 3, 'a').t(14.6, 18.6, 20, 18.6, 18.6, 6.4, 'a');
      P.l(12, 5.4, 12, 16, 'e', 1.1, true).d(5.6, 9, 'e', 1.4, 1.4).d(18, 9, 'e', 1.4, 1.4);
    },
    // 嚎叫的聲波（預設）
    m_roar(P) {
      P.e(5, 12, 2.8, 3.8, 'a');
      for (const [r, L, t] of [[6.5, 'b', 1.8], [11, 'a', 1.8], [15.5, 'b', 1.6]]) {
        const k = 0.72 * r, x0 = 4;
        P.l(x0 + k, 12 - k, x0 + r, 12 - k * 0.38, L, t).l(x0 + r, 12 - k * 0.38, x0 + r, 12 + k * 0.38, L, t).l(x0 + r, 12 + k * 0.38, x0 + k, 12 + k, L, t);
      }
      P.d(4.4, 11, 'w', 1.2, 1.2);
    },
    // 怨念哀號：幽靈張口散出紫怨音波
    m_wail(P) {
      P.e(7, 12, 4.4, 6.4, 'a').e(7.4, 13.4, 2.4, 3.2, 'k').d(5.4, 8.6, 'e', 1.4, 1.4).d(8.4, 8.6, 'e', 1.4, 1.4);
      arc(P, 8.4, 12, 7.6, -0.75, 0.75, 'b', 1.8);
      arc(P, 8.4, 12, 12, -0.7, 0.7, 'a', 1.8);
    },
    // 星嚎：星芒狼嚎衝擊波
    m_starhowl(P) {
      arc(P, 7, 13, 8.4, -0.85, 0.85, 'a', 2);
      arc(P, 7, 13, 13, -0.75, 0.75, 'b', 1.8);
      star4(P, 6.4, 13, 3.6, 'a'); P.d(5.8, 12.4, 'e', 1.6, 1.6);
      star4(P, 18.4, 5.4, 2.2, 'e'); P.d(18.6, 18.6, 'e', 1.8, 1.8);
    },
    // 鶴唳長空：仰天長鳴的弧形音環
    m_cranecry(P) {
      P.t(4, 20.4, 10, 14, 11.4, 20.4, 'a');
      arc(P, 8.4, 16.4, 7.4, -PI * 0.85, -PI * 0.05, 'b', 2);
      arc(P, 8.4, 16.4, 12, -PI * 0.82, -PI * 0.08, 'a', 2);
      P.d(17.4, 5.6, 'e', 1.8, 1.8).d(11.4, 3.6, 'e', 1.6, 1.6);
    },
    // 回音震波：同心共鳴震波圈
    m_echo(P) {
      P.e(12, 12, 9.4, 9.4, 'b').e(12, 12, 7.4, 7.4, '.');
      P.e(12, 12, 5.8, 5.8, 'a').e(12, 12, 3.8, 3.8, '.');
      P.e(12, 12, 2.2, 2.2, 'e', true);
    },
    // 四散的碎片（碎鏡飛散）
    m_shard(P) {
      P.t(3.4, 3.6, 9.6, 5.6, 5, 10.4, 'a').t(13, 2.6, 20, 5.4, 15, 9.6, 'w').t(5.6, 14, 11.4, 11.6, 9.4, 20.6, 'w').t(14, 12.6, 21.4, 15, 16.4, 21.4, 'a');
      P.d(11.4, 8.4, 'e', 1.4, 1.4).d(20, 10, 'e', 1.2, 1.2).d(3.4, 20, 'e', 1.2, 1.2);
    },
    // 凝時砂暴：懸浮砂晶環繞沙漏核心
    m_sandstorm(P) {
      P.t(9, 7, 15, 7, 12, 12, 'e').t(9, 17, 15, 17, 12, 12, 'e');
      P.t(3.4, 5.4, 7.4, 4.4, 5.4, 9.6, 'a').t(17, 4.4, 21, 7.4, 16.6, 9.6, 'a');
      P.t(3.4, 16.4, 7.4, 14.4, 6.4, 20, 'b').t(16.6, 14.4, 20.6, 16.4, 17.6, 20, 'b');
    },
    // 天樞光柱：從天貫下的金色光柱與衝擊環
    m_beam(P) {
      P.r(8, 2, 8, 18.6, 'b').r(9.6, 2, 4.8, 18.6, 'a').r(11.2, 2, 1.6, 18.6, 'e', true);
      P.e(12, 20, 9.4, 2.6, 'a').e(12, 20, 5.4, 1.4, 'e', true);
      P.l(4, 6, 7.4, 9.4, 'e', 1.3).l(20, 10, 16.6, 13.4, 'e', 1.3);
    },
    // 無相一指：白銀指尖凝出一道純白虛空星芒
    m_voidfinger(P) {
      P.l(4, 20, 13.6, 10.4, 'a', 3.4).e(14.4, 9.6, 2, 2, 'w');
      P.r(3, 17.6, 5.4, 4, 'b');
      star4(P, 17.4, 6.6, 4.6, 'e');
      P.d(16.6, 5.8, 'z', 2, 2);
    },
    // 砸地
    m_slam(P) {
      P.e(12, 8.6, 6.6, 5.6, 'a').e(10.4, 7, 3, 2.2, 'w', true).d(13.6, 10.4, 'A', 2.4, 1.4);
      P.l(2, 17.4, 22, 17.4, 'b', 1.8);
      P.l(12, 17.4, 9, 22, 'A', 1.2).l(12, 17.4, 15.4, 21, 'A', 1.2);
      P.l(4.6, 13.6, 2.6, 10.4, 'e', 1.3).l(19.4, 13.6, 21.4, 10.4, 'e', 1.3);
    },
    // 砂丘崩塌：崩落的金色砂浪與碎塊
    m_sandslide(P) {
      P.t(2.4, 21, 21.6, 21, 7.4, 5.4, 'a').t(9.4, 21, 21.6, 21, 16.4, 11.4, 'b');
      P.l(8.4, 8, 16.4, 16.4, 'e', 1.4, true);
      P.d(14.6, 4.6, 'a', 2.6, 2.4).d(18.6, 8, 'b', 2.4, 2.2).d(11.4, 3.6, 'e', 1.8, 1.8);
    },
    // 衝撞（玄甲石蠱：帶甲殼紋路的重甲衝鋒）
    m_rush(P) {
      P.e(14.6, 12, 6.8, 7.4, 'a').r(6, 5, 5.4, 14, '.');
      P.l(14.6, 5.6, 14.6, 18.4, 'b', 1.4, true).l(10.6, 12, 20.6, 12, 'b', 1.3, true);
      P.l(2.4, 7, 8, 7, 'e', 1.5).l(1.6, 12, 6.6, 12, 'e', 1.6).l(2.4, 17, 8, 17, 'e', 1.5);
    },
    // 巨鯨撞擊：深海巨鯨破浪猛衝
    m_whalerush(P) {
      P.e(14.6, 11.4, 7, 5.8, 'a').t(3, 7, 3, 15.6, 9, 11.4, 'a');
      P.e(15.6, 14.6, 5.6, 2.4, 'b', true);
      P.d(17.6, 9.6, 'e', 1.8, 1.8);
      P.l(3.4, 19.4, 20.6, 19.4, 'e', 1.6, true).d(19.6, 5.4, 'e', 1.8, 1.8);
    },
    // 躍瀑衝撞：金鯉躬身躍過藍瀑水花
    m_carpleap(P) {
      P.e(12.6, 10, 6.4, 4.4, 'a').t(3, 10, 3, 17, 8.6, 12, 'b').t(10, 5.6, 14, 3, 14.6, 7.6, 'b');
      P.d(15.6, 8.6, 'k', 1.5, 1.5).d(11.4, 8.6, 'e', 2.4, 1.4);
      P.e(12, 19.6, 9, 2.6, 'u').d(6.4, 18.4, 'e', 2.4, 1.4).d(15.4, 18.4, 'e', 2.4, 1.4);
    },
    // 長槍
    m_spear(P) {
      P.l(3.4, 20.6, 15, 9, 'b', 2);
      P.t(12, 8, 22, 2, 16, 12, 'a').l(15, 9, 20.4, 3.6, 'w', 1.2);
      P.l(9.4, 11.4, 12.6, 14.6, 'e', 1.6).d(2.6, 20.4, 'e', 1.6, 1.6);
    },
    // 一對大螯
    m_pincer(P) {
      P.l(2.6, 21.4, 7, 16.6, 'b', 3.2);
      P.e(9.6, 14, 6, 5.6, 'a');
      P.t(5, 11, 17.6, 2.4, 14.6, 12.4, 'a').t(12, 14.6, 22, 9.6, 16, 19, 'a');
      P.t(13.4, 12.6, 19.4, 6.4, 15, 13.6, '.');
      P.l(7.4, 9.6, 15, 4.6, 'w', 1.2).d(6.6, 13.6, 'w', 1.6, 1.6).d(19.4, 10.6, 'e', 1.4, 1.4);
    },
    // 雪花
    m_snow(P) {
      P.l(12, 2.6, 12, 21.4, 'a', 1.6).l(3.8, 7.3, 20.2, 16.7, 'a', 1.6).l(3.8, 16.7, 20.2, 7.3, 'a', 1.6);
      P.l(12, 5.6, 9.8, 3.6, 'w', 1).l(12, 5.6, 14.2, 3.6, 'w', 1).l(12, 18.4, 9.8, 20.4, 'w', 1).l(12, 18.4, 14.2, 20.4, 'w', 1);
      P.e(12, 12, 2, 2, 'w').d(11.4, 11.4, 'e', 1.2, 1.2);
    },
    // —— 補足各類妖物招式的差別與細節 ——
    // 骨刃劈砍：帶鋸齒的白骨彎刀
    m_boneblade(P) {
      P.t(6.4, 17.6, 18.6, 3.4, 21.4, 8, 'a').t(6.4, 17.6, 21.4, 8, 12, 16.6, 'a');
      P.d(12, 9.4, 'k', 1.6, 1.6).d(15.6, 6.6, 'k', 1.4, 1.4);
      P.l(4.4, 14.4, 9.4, 19.4, 'b', 1.8).l(3, 21, 6.6, 17.4, 'b', 1.8);
    },
    // 偃甲劈砍：寬刃黃銅機關斬刀配齒輪護手
    m_mechblade(P) {
      P.t(7, 15, 17, 2.6, 21.6, 8.6, 'a').t(7, 15, 21.6, 8.6, 12.6, 16.6, 'a');
      P.l(8.6, 14.6, 18.6, 4.6, 'e', 1.2, true);
      P.e(6.4, 17.6, 3.4, 3.4, 'b').d(5.6, 16.8, 'e', 1.6, 1.6);
    },
    // 橫掃千軍：大弧度金色橫斬波
    m_cleave(P) {
      arc(P, 12, 13, 9.2, -PI * 0.95, PI * 0.1, 'a', 3.6);
      arc(P, 12, 13, 8.6, -PI * 0.85, -PI * 0.05, 'e', 1.4, true);
      P.l(3.4, 18.6, 18.6, 11.4, 'b', 1.8);
      P.d(19.6, 15.6, 'e', 1.8, 1.8);
    },
    // 影刃：暗紫彎刀伴殘影弧斬
    m_shadowblade(P) {
      arc(P, 12, 12.6, 8.6, -PI * 0.92, -PI * 0.12, 'b', 2.2);
      P.l(5.4, 19, 19.6, 4.6, 'a', 2.8).l(7, 17.4, 19.6, 4.6, 'e', 1, true);
      P.l(4.4, 15.6, 8.6, 19.8, 'A', 1.8);
    },
    // 破陣一刀：銀鋒血背厚大環刀
    m_wardao(P) {
      P.t(6.4, 16, 17, 2.6, 21.6, 8.4, 'a').t(6.4, 16, 21.6, 8.4, 11.6, 18, 'a');
      P.l(9, 16.4, 20.6, 7.4, 'z', 1.6, true);
      P.l(5, 13.6, 10, 18.6, 'y', 1.8).e(4, 19.6, 2.4, 2.4, 'y').e(4, 19.6, 1, 1, '.');
    },
    // 甩尾橫掃：帶鱗片的蜥蜴長尾橫掃
    m_liztail(P) {
      arc(P, 12, 13, 7.6, -PI * 0.1, PI * 0.95, 'a', 3.6);
      P.t(17.6, 13.4, 22, 6, 14.6, 9, 'a');
      P.d(8, 19, 'b', 1.8, 1.8).d(14, 18.6, 'b', 1.8, 1.8).d(18, 15, 'b', 1.8, 1.8);
      arc(P, 12, 11.4, 9.4, -PI * 0.8, -PI * 0.2, 'e', 1.2, true);
    },
    // 赤焰狐尾：燃燒赤焰的蓬鬆狐尾
    m_firetail(P) {
      P.e(11.6, 14, 6.4, 5.4, 'a').t(12, 8.6, 20.6, 3.4, 17.4, 12.6, 'a').t(3.4, 20.6, 7.6, 12, 12, 18.6, 'b');
      P.t(14, 7.6, 20.6, 3.4, 18, 9.6, 'e', true);
      P.d(5.4, 6.4, 'e', 1.8, 1.8).d(18.6, 16.6, 'e', 1.6, 1.6);
    },
    // 玄尾穿心：紫黑玄尾化作利槍突刺
    m_piercetail(P) {
      P.t(3.4, 20.6, 9.6, 10.4, 13.6, 14.4, 'b').t(9.6, 10.4, 21.4, 2.6, 13.6, 14.4, 'a');
      P.l(8.4, 15.6, 19.6, 4.4, 'e', 1.2, true);
      arc(P, 16.4, 7.6, 4.6, 0, PI * 2, 'e', 1, true);
    },
    // 霞尾橫掃：雙尾捲起粉金流霞
    m_xiatail(P) {
      arc(P, 9.6, 13, 6.4, -PI * 0.85, PI * 0.35, 'a', 3.4);
      arc(P, 14.6, 11.4, 6.4, PI * 0.15, PI * 1.3, 'b', 3);
      P.d(5, 7, 'e', 1.8, 1.8).d(18.6, 16.6, 'e', 1.8, 1.8).d(12, 12, 'e', 2, 2);
    },
    // 爆燃：向外炸開的烈焰星爆
    m_burstfire(P) {
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4, r = i % 2 ? 7.6 : 10;
        P.l(12, 12, 12 + Math.cos(a) * r, 12 + Math.sin(a) * r, i % 2 ? 'b' : 'a', 2.4);
      }
      P.e(12, 12, 4.4, 4.4, 'a').e(12, 12, 2.4, 2.4, 'e', true);
    },
    // 鬼火四散：三團飄散的青幽鬼火
    m_wisps(P) {
      P.flame(6.4, 15, 6.8, 9.4, 'e', 'a');
      P.flame(17.6, 13, 6.8, 9.4, 'e', 'a');
      P.flame(12, 21.4, 7.2, 9.6, 'e', 'b');
    },
    // 九尾狐火：環繞成圈的紫冥狐火
    m_ninefire(P) {
      for (let i = 0; i < 5; i++) {
        const a = -PI / 2 + i * 2 * PI / 5;
        P.e(12 + Math.cos(a) * 6.8, 12 + Math.sin(a) * 6.8, 2.8, 3, 'a');
        P.d(11.4 + Math.cos(a) * 6.8, 11.4 + Math.sin(a) * 6.8, 'e', 1.4, 1.4);
      }
      P.e(12, 12, 3, 3, 'b', true).d(11.2, 11.2, 'e', 1.6, 1.6);
    },
    // 熔岩重拳：裂出岩漿紋的巨岩拳
    m_lavafist(P) {
      P.r(6.6, 15.6, 10.8, 4.4, 'b').e(12, 10.6, 6.6, 5.8, 'a');
      P.l(8.4, 7.6, 11.4, 11.6, 'e', 1.3, true).l(11.4, 11.6, 15.6, 9, 'e', 1.3, true).l(11.4, 11.6, 10.6, 15, 'e', 1.2, true);
      P.d(4.4, 5.4, 'e', 1.8, 1.8).d(18.6, 6, 'e', 1.6, 1.6);
    },
    // 屍將重拳：鐵腕屍將橫衝重拳
    m_zombiefist(P) {
      P.r(3.6, 9, 5.4, 6, 'b').e(13.4, 12, 5.6, 5.2, 'a');
      P.l(13.4, 7.6, 18.4, 7.6, 'e', 1.2, true).l(13.4, 12, 19, 12, 'k', 1.1, true).l(13.4, 16.4, 18.4, 16.4, 'k', 1.1, true);
      P.r(7.4, 8.6, 2.2, 6.8, 'e', true);
    },
    // 玉拳崩山：青玉拳印砸裂地面
    m_jadefist(P) {
      P.e(12, 9.4, 5.8, 5, 'a').r(7.6, 3, 8.8, 4.4, 'b');
      P.d(9, 7.6, 'e', 2.4, 1.6);
      P.l(2.6, 18, 21.4, 18, 'b', 2).l(12, 18, 8.4, 21.6, 'e', 1.2, true).l(12, 18, 15.6, 21.6, 'e', 1.2, true);
    },
    // 昨日之拳：拖著倒流金砂的拳影
    m_sandfist(P) {
      P.e(15.4, 12, 5.4, 5, 'a').r(9, 9.4, 4.4, 5.2, 'b');
      P.d(16.6, 10, 'e', 1.8, 1.8);
      P.l(2.6, 8.4, 7.6, 8.4, 'e', 1.4).l(3.4, 12, 7.6, 12, 'a', 1.4).l(2.6, 15.6, 7.6, 15.6, 'e', 1.4);
      P.d(4.6, 5.4, 'e', 1.6, 1.6).d(5.6, 18.4, 'e', 1.6, 1.6);
    },
    // 斷劍直刺：鋸齒斷刃直刺向前
    m_brokensword(P) {
      P.l(4.4, 19.6, 15.4, 8.6, 'a', 3);
      P.t(13.6, 7.6, 18, 6.4, 16.4, 10.4, 'a');
      P.l(4, 15, 9, 20, 'b', 1.8).l(2.6, 21.4, 6, 18, 'b', 1.8);
      P.d(18.6, 4.4, 'e', 2, 2).d(20, 8, 'e', 1.4, 1.4);
    },
    // 劍氣穿心：銳利劍光貫穿
    m_swordpierce(P) {
      P.l(3.4, 20.6, 20.6, 3.4, 'a', 2.4).l(6, 18, 20.6, 3.4, 'e', 1.1, true);
      P.e(12, 12, 5.4, 5.4, 'b').e(12, 12, 3.2, 3.2, '.');
      P.l(3.4, 20.6, 20.6, 3.4, 'a', 2).l(6, 18, 20.6, 3.4, 'e', 1, true);
    },
    // 無名一劍：璀璨星金宗師一劍斬光
    m_onesword(P) {
      P.l(4.6, 19.4, 20, 4, 'a', 3).l(6.4, 17.6, 20, 4, 'e', 1.1, true);
      P.l(4.4, 14.4, 9.6, 19.6, 'b', 2).l(2.6, 21.4, 6.4, 17.6, 'b', 1.8);
      star4(P, 17.6, 6.4, 3.4, 'e');
    },
    // 心魔一劍：赤黑裂心魔劍
    m_demonsword(P) {
      P.l(5, 19, 19.6, 4.4, 'a', 2.8).l(6.6, 17.4, 19.6, 4.4, 'e', 0.9, true);
      P.l(4.4, 14.4, 9.6, 19.6, 'b', 2);
      P.e(7.4, 7.4, 3.4, 3.2, 'b').d(6.6, 6.6, 'e', 1.6, 1.6);
      P.l(14.6, 14.6, 19.6, 19.6, 'a', 1.6);
    },
    // 遺鋒一擊：古巨劍自天垂直斬落
    m_relicsword(P) {
      P.r(9.8, 7, 4.4, 10.6, 'a').t(9.8, 17.4, 14.2, 17.4, 12, 22, 'a');
      P.l(12, 7.6, 12, 20, 'e', 1, true);
      P.r(6.6, 5.6, 10.8, 2, 'b').r(10.8, 2.2, 2.4, 3.6, 'b');
      P.l(4.6, 13, 4.6, 18.6, 'e', 1.2).l(19.4, 13, 19.4, 18.6, 'e', 1.2);
    },
    // 白骨連斬：雙叉白骨彎刃
    m_boneswords(P) {
      P.l(4.6, 18.4, 19.6, 4.4, 'a', 2.4).l(19.4, 18.4, 4.4, 4.4, 'a', 2.4);
      P.d(4.4, 18.6, 'e', 2.2, 2.2).d(17.4, 18.6, 'e', 2.2, 2.2).d(11.2, 9.6, 'k', 1.6, 1.6);
    },
    // 殘劍亂舞：三柄斷殘幽劍飛旋
    m_ghostswords(P) {
      P.l(3.4, 10.4, 11.4, 3.4, 'a', 2).l(13.6, 4, 20.4, 11.4, 'a', 2).l(6.4, 20, 17.4, 15.4, 'a', 2.2);
      P.d(11, 11.4, 'e', 1.8, 1.8).d(5.4, 15.6, 'b', 1.8, 1.8).d(18, 18.6, 'b', 1.8, 1.8);
    },
    // 萬劍歸宗：五道金光靈劍齊落
    m_myriadswords(P) {
      for (const [x, y] of [[5, 5.4], [12, 2.6], [19, 5.4]]) {
        P.l(x, y + 3, x, y + 13.6, 'a', 2.1).t(x - 1.6, y + 13, x + 1.6, y + 13, x, y + 16.6, 'e');
        P.l(x - 2.4, y + 3.4, x + 2.4, y + 3.4, 'b', 1.4);
      }
    },
    // 劍心亂舞：雙弧赤色魔劍狂舞
    m_demonswords(P) {
      arc(P, 12, 12, 8.6, -PI * 0.85, -PI * 0.1, 'a', 2.2);
      arc(P, 12, 12, 8.6, PI * 0.15, PI * 0.9, 'a', 2.2);
      P.l(6, 17.6, 18, 6.4, 'e', 2).l(18, 17.6, 6, 6.4, 'b', 2);
    },
    // 石斧橫劈：雙刃厚重石戰斧
    m_stoneaxe(P) {
      P.l(12, 2.6, 12, 21.4, 'b', 2.2);
      P.t(12, 6, 3.4, 4, 3.4, 14.4, 'a').t(12, 6, 20.6, 4, 20.6, 14.4, 'a');
      P.t(12, 13, 3.4, 14.4, 12, 6, 'a').t(12, 13, 20.6, 14.4, 12, 6, 'a');
      P.l(4.4, 5.4, 4.4, 13, 'e', 1, true).l(19.6, 5.4, 19.6, 13, 'e', 1, true);
    },
    // 天戟突刺：銀白神戟伴雷光直刺
    m_skyhalberd(P) {
      P.l(3.4, 20.6, 19.6, 4.4, 'b', 1.8);
      P.t(15, 5.4, 22, 2, 18.6, 9, 'a');
      P.t(11.4, 8.4, 15.4, 4.6, 15.6, 12.6, 'a');
      star4(P, 19.6, 4.4, 2.4, 'e'); P.d(9, 9.4, 'e', 1.6, 1.6);
    },
    // 竹葉飛刃：三片翠利竹葉斜切
    m_bambooleaf(P) {
      for (const [x, y] of [[6.4, 7.6], [13.4, 5.6], [14.6, 14.6]]) {
        P.t(x - 4, y + 3.4, x + 5, y - 3, x + 1, y + 3.6, 'a');
        P.l(x - 2, y + 2, x + 3.6, y - 2, 'e', 0.8, true);
      }
    },
    // 萬機齊發：黃銅機關齊射飛箭彈幕
    m_mechvolley(P) {
      P.e(5.4, 18.6, 4, 4, 'b').d(4.6, 17.8, 'e', 1.8, 1.8);
      for (const [x1, y1] of [[7, 3.6], [14.4, 4.6], [19.6, 10], [20.4, 17.6]]) {
        P.l(8, 16, x1, y1, 'a', 1.6); P.d(x1 - 1, y1 - 1, 'e', 2, 2);
      }
    },
    // 木羽連射：三枚木製羽箭斜射
    m_wooddarts(P) {
      for (const [x, y] of [[5.6, 12.6], [10.6, 7.6], [14.6, 16.4]]) {
        P.l(x - 2.4, y + 2.4, x + 5, y - 5, 'a', 1.8);
        P.t(x + 2.6, y - 5, x + 6.4, y - 6.4, x + 5, y - 2.6, 'e');
        P.l(x - 3.4, y + 1.4, x - 1, y + 3.4, 'b', 1.4);
      }
    },
    // 九霄焚羽：烈焰鳳羽與飛散火星
    m_fireplume(P) {
      P.t(4.6, 19.6, 11.4, 7, 17.6, 12.6, 'a').t(11.4, 7, 20.6, 3.4, 17.6, 12.6, 'b');
      P.l(6, 18, 18.6, 5.4, 'e', 1.3, true);
      P.d(5.4, 6.4, 'e', 1.8, 1.8).d(18.6, 17.6, 'e', 1.8, 1.8).d(14.6, 19.4, 'b', 1.6, 1.6);
    },
    // 寒羽如刀：三片分明的霜刃冰羽斜飛
    m_icefeather(P) {
      for (const [x, y] of [[6.6, 7.4], [12, 12.6], [17.4, 17.4]]) {
        P.t(x - 3.6, y + 3, x + 4.4, y - 3.6, x + 1, y + 3, 'a');
        P.l(x - 2, y + 1.8, x + 3, y - 2.4, 'e', 0.9, true);
      }
    },
    // 霞潮翻湧：粉金雙層流霞雲浪
    m_xiawave(P) {
      P.e(8.4, 13.4, 6.4, 5.4, 'a').e(16, 14.4, 6, 4.8, 'b').r(2.4, 16, 19.2, 5, 'a');
      arc(P, 8.4, 12.4, 5.4, -PI * 0.9, -PI * 0.1, 'e', 1.3, true);
      P.d(14.6, 6.4, 'e', 2, 2).d(19, 8.4, 'b', 1.6, 1.6);
    },
    // 冥河倒灌：鬼綠冥河巨浪夾帶鬼魂點
    m_styxwave(P) {
      P.e(11.4, 12.6, 8.6, 8, 'a').e(15.4, 12, 4.4, 4, '.').r(14, 12, 9.6, 4.4, '.').r(2, 16.4, 20, 5.4, 'a');
      arc(P, 11.4, 12.6, 7.6, -PI * 0.9, -PI * 0.15, 'e', 1.2, true);
      P.e(18.6, 7.4, 2.4, 2.6, 'e', true);
    },
    // 天劍旋斬：三道飛旋銀劍風車斬
    m_swordwhirl(P) {
      for (let i = 0; i < 3; i++) {
        const a = -PI / 2 + i * 2 * PI / 3, a2 = a + 0.55;
        P.t(12, 12, 12 + Math.cos(a) * 9.8, 12 + Math.sin(a) * 9.8, 12 + Math.cos(a2) * 5.4, 12 + Math.sin(a2) * 5.4, 'a');
        P.l(12, 12, 12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9, 'e', 1, true);
      }
      P.e(12, 12, 2.4, 2.4, 'b');
    },
    // 深淵水壓：四面內擠的深海重壓環
    m_pressure(P) {
      P.e(12, 12, 5, 5, 'a').e(12, 12, 2.4, 2.4, 'e', true);
      P.l(3, 3, 7.6, 7.6, 'b', 2).l(21, 3, 16.4, 7.6, 'b', 2).l(3, 21, 7.6, 16.4, 'b', 2).l(21, 21, 16.4, 16.4, 'b', 2);
    },
    // 流砂倒捲：向上擴張的金色砂塵龍捲
    m_sandwhirl(P) {
      P.e(12, 6, 8.6, 2.6, 'a').e(12, 10.6, 6.4, 2.2, 'b').e(12, 15, 4.4, 1.8, 'a').t(9.4, 16, 14.6, 16, 12, 21.4, 'b');
      P.d(4.4, 9.6, 'e', 1.6, 1.6).d(18.6, 12.6, 'e', 1.6, 1.6).d(10, 5.4, 'e', 3.6, 1.2);
    },
    // 屍潮湧上：數隻青白屍手自下方湧出
    m_horde(P) {
      P.r(2.4, 18.6, 19.2, 3, 'b');
      for (const [x, y] of [[6.4, 8.4], [12, 5.4], [17.6, 9]]) {
        P.l(x, 19, x, y + 3, 'a', 2.6);
        P.l(x - 2, y + 3.6, x - 2.4, y, 'a', 1.3).l(x, y + 3, x, y - 1, 'a', 1.3).l(x + 2, y + 3.6, x + 2.4, y, 'a', 1.3);
      }
      P.d(11.4, 12, 'e', 1.4, 1.4);
    },
    // 屍氣瀰漫：翻湧毒霧與幽綠骷髏點
    m_miasma(P) {
      P.e(8.4, 15, 5.4, 4.4, 'a').e(15.6, 15.6, 5.2, 4.2, 'a').e(12, 10, 6, 5.2, 'b');
      P.d(9.6, 8.6, 'k', 1.6, 1.6).d(13.2, 8.6, 'k', 1.6, 1.6).d(11.2, 11.4, 'k', 1.8, 1.2);
      P.d(5.4, 5.4, 'e', 1.8, 1.8).d(18.6, 6.4, 'e', 1.8, 1.8);
    },
    // 迷霧侵蝕：三道波浪飄散的幽藍寒霧帶
    m_mist(P) {
      P.l(3.4, 6.4, 9.4, 4.4, 'a', 2.4).l(9.4, 4.4, 15.6, 7.4, 'a', 2.4).l(15.6, 7.4, 20.6, 5.4, 'a', 2.4);
      P.l(3.4, 13, 9.4, 11, 'b', 2.4).l(9.4, 11, 15.6, 14, 'b', 2.4).l(15.6, 14, 20.6, 12, 'b', 2.4);
      P.l(5.4, 19, 12, 17, 'a', 2.2).l(12, 17, 19, 19.6, 'a', 2.2);
      P.d(6.4, 8.6, 'e', 1.6, 1.6).d(17.4, 15.6, 'e', 1.6, 1.6);
    },
    // 幻形偷襲：半隱入霧的狡黠狐狸面具
    m_tanukimask(P) {
      P.e(12, 13, 6.8, 6.4, 'a').t(6, 8.6, 7.6, 3, 11, 7.6, 'a').t(18, 8.6, 16.4, 3, 13, 7.6, 'a');
      P.l(7.4, 11.6, 10.6, 12.6, 'k', 1.3, true).l(16.6, 11.6, 13.4, 12.6, 'k', 1.3, true);
      P.e(16.4, 17.6, 4.4, 2.4, 'e', true);
    },
    // 千面舞：重疊交錯的雙重無面假面
    m_manymasks(P) {
      P.e(15.6, 9.6, 5.2, 6, 'b').d(13.4, 8.4, 'k', 1.6, 1.4).d(16.6, 8.4, 'k', 1.6, 1.4);
      P.e(8.6, 14.4, 5.6, 6.4, 'a').d(6.2, 13.2, 'k', 1.8, 1.4).d(9.8, 13.2, 'k', 1.8, 1.4).d(7.8, 17, 'e', 1.8, 1.2);
    },
    // 齒輪啃咬：雙齒輪咬合夾擊
    m_cogbite(P) {
      for (const [cx, cy, r, L] of [[8.4, 8.6, 5.4, 'a'], [15.6, 15.4, 5.4, 'b']]) {
        for (let i = 0; i < 6; i++) { const a = i * PI / 3; P.l(cx, cy, cx + Math.cos(a) * (r + 1.8), cy + Math.sin(a) * (r + 1.8), L, 2.4); }
        P.e(cx, cy, r, r, L).e(cx, cy, 1.8, 1.8, '.');
      }
      P.d(11.4, 11.4, 'e', 1.8, 1.8);
    },
    // 機關橫掃：帶斬擊弧光的旋轉銅鋸輪
    m_gearsweep(P) {
      arc(P, 12, 12, 9.6, -PI * 0.9, -PI * 0.1, 'e', 1.4, true);
      arc(P, 12, 12, 9.6, PI * 0.1, PI * 0.9, 'e', 1.4, true);
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; P.l(12, 12, 12 + Math.cos(a) * 8.4, 12 + Math.sin(a) * 8.4, 'a', 2.4); }
      P.e(12, 12, 5.6, 5.6, 'a').e(12, 12, 2.4, 2.4, 'b');
    },
    // 鐘杵：橫懸撞鐘木杵配金箍
    m_bellram(P) {
      P.l(8, 3, 8, 9, 'b', 1.4).l(16, 3, 16, 9, 'b', 1.4);
      P.r(3.4, 9.4, 16.4, 5.6, 'a').r(6.6, 9.4, 2.2, 5.6, 'b').r(14.4, 9.4, 2.2, 5.6, 'b');
      P.e(19.6, 12.2, 2.2, 2.8, 'e');
      P.l(21.4, 6.4, 21.4, 18, 'e', 1.2, true);
    },
    // 月杵搗擊：月宮玉杵搗向月臼
    m_moonpestle(P) {
      P.l(12, 3, 12, 14.6, 'a', 2.8).e(12, 13.6, 2.6, 2, 'w');
      P.e(12, 17, 7.6, 4.4, 'b').r(4, 12.6, 16, 3.6, '.');
      P.l(12, 3, 12, 15, 'a', 2.6);
      star4(P, 5.4, 6.4, 2.2, 'e'); P.d(18, 7.4, 'e', 1.8, 1.8);
    },
    // 天狗吞月：赤焰巨口咬向金月
    m_eclipse(P) {
      P.e(13.4, 12, 7.4, 7.4, 'e').e(16.6, 9.6, 5.6, 5.6, '.');
      P.t(2.6, 4.6, 15.6, 8.6, 6.6, 12, 'a').t(2.6, 19.4, 15.6, 15.4, 6.6, 12, 'a');
      P.d(6.4, 8, 'y', 1.8, 1.8).d(12, 11.4, 'b', 2, 1.6);
    },
    // 隕石砸地：燃燒隕石砸地噴火花
    m_meteorslam(P) {
      P.t(13, 3.4, 20.6, 3.4, 12, 12, 'b');
      P.e(10.6, 12.6, 5.2, 4.8, 'a').d(8.6, 10.6, 'e', 2, 2);
      P.l(2.6, 19.4, 21.4, 19.4, 'b', 2);
      P.l(4.4, 16, 2.6, 12.6, 'e', 1.4).l(17.6, 16, 20, 12.6, 'e', 1.4);
    },
    // 隕星墜：雙道星光流星斜墜
    m_starfall(P) {
      P.l(14.4, 5.4, 4.4, 15.4, 'b', 2.4).l(20, 10.4, 10.6, 19.6, 'b', 2.4);
      star4(P, 15.6, 5.4, 3.4, 'a'); star4(P, 19, 11.4, 2.6, 'a');
      P.d(15, 4.8, 'e', 1.6, 1.6).d(18.4, 10.8, 'e', 1.4, 1.4);
    },
    // 鬼兵衝陣：幽綠鬼旗配雙槍鋒前衝
    m_ghostcharge(P) {
      P.l(6, 3, 6, 21.4, 'b', 1.6).t(6.8, 3.6, 16.4, 7, 6.8, 11.4, 'a');
      P.l(9.6, 17, 21, 11.4, 'a', 1.8).l(10.6, 20.4, 21.4, 15.6, 'a', 1.8);
      P.d(19.6, 11, 'e', 2, 2).d(20, 15, 'e', 2, 2);
    },
    // 鐘聲震盪：青銅鐘兩側震出音波
    m_bellring(P) {
      P.e(12, 11.4, 5, 5.4, 'a').r(7, 11.4, 10, 5.6, 'a').r(5.8, 16.6, 12.4, 1.8, 'b');
      P.d(11.2, 4, 'b', 1.8, 2.2);
      arc(P, 12, 12.6, 8.6, -0.55, 0.55, 'e', 1.5, true);
      arc(P, 12, 12.6, 8.6, PI - 0.55, PI + 0.55, 'e', 1.5, true);
    },
    // 無始鐘鳴：金光法輪環繞的巨鐘
    m_originbell(P) {
      P.e(12, 12, 9.6, 9.6, 'b').e(12, 12, 8, 8, '.');
      P.e(12, 11.6, 4.8, 5, 'a').r(7.2, 11.6, 9.6, 5.2, 'a').r(6, 16.4, 12, 1.8, 'e', true);
      P.d(11.2, 5, 'e', 1.8, 1.8);
    },
    // 渡魂槳：擺渡人船槳掛幽燈
    m_oar(P) {
      P.l(4.4, 19.6, 15.4, 8.6, 'b', 2);
      P.t(13.6, 8.4, 21, 2.6, 19.4, 10.6, 'a').t(13.6, 8.4, 19.4, 10.6, 15.6, 10.4, 'a');
      P.e(7.4, 10.6, 2.6, 3.2, 'e', true).l(7.4, 6.4, 7.4, 8, 'b', 1.2);
    },
    // 千足穿刺：四對銳利黃銅蛛足向心猛刺
    m_centipede(P) {
      P.l(3, 5, 10.6, 10.6, 'a', 2).l(21, 5, 13.4, 10.6, 'a', 2);
      P.l(2.6, 12, 9.6, 12, 'a', 2).l(21.4, 12, 14.4, 12, 'a', 2);
      P.l(3, 19, 10.6, 13.4, 'a', 2).l(21, 19, 13.4, 13.4, 'a', 2);
      P.d(10.8, 10.8, 'e', 2.4, 2.4);
    },
    // 玄甲撞擊：龜甲六角紋玄龜背甲撞擊
    m_turtleshell(P) {
      P.e(12, 12.6, 8.2, 7.4, 'a');
      P.e(12, 12.6, 4.4, 3.8, 'b');
      P.l(12, 5.6, 12, 8.8, 'e', 1.1, true).l(12, 16.4, 12, 19.6, 'e', 1.1, true);
      P.l(4.6, 12.6, 7.6, 12.6, 'e', 1.1, true).l(16.4, 12.6, 19.4, 12.6, 'e', 1.1, true);
      P.d(11.2, 11.8, 'e', 1.8, 1.6);
    },
  });
})();

const MSKI49 = {
  // 外框
  RANGE: {
    one: { name: '單體', c: '#c8552e', bg: '#2e2630' },
    all: { name: '群體', c: '#7a62d8', bg: '#2a2636' },
  },
  // 圖案的配色 [主, 副, 點綴]；妖物有好幾種屬性時照這個順序挑第一個
  TAG_ORDER: ['fire', 'undead', 'plant', 'stone', 'spirit', 'beast'],
  TAG: {
    fire:   ['#ff8a3a', '#ffd040', '#fff4b0'],
    undead: ['#9ad08a', '#6a9a7a', '#e8f8c0'],
    plant:  ['#7ac85a', '#c8e070', '#fff0a0'],
    stone:  ['#c0b6a4', '#9a8a74', '#f4cc48'],
    spirit: ['#8ad0f0', '#b8a0f0', '#ffffff'],
    beast:  ['#e6b684', '#c8704a', '#fff0d0'],
  },
  C: {
    blood: ['#e04848', '#a02828', '#ffb0a0'], venom: ['#b070e0', '#7ac85a', '#e8ffb0'], ice: ['#a8e0f8', '#6aa8e0', '#ffffff'],
    thunder: ['#f4d848', '#e0a030', '#ffffff'], star: ['#f4e080', '#a8b8f8', '#ffffff'], water: ['#5ab0f0', '#3a78c8', '#d8f4ff'],
    deep: ['#4a8ad8', '#2e5aa8', '#b8e8ff'], sand: ['#e8c878', '#c89a48', '#fff4c0'], xia: ['#f8a0a8', '#f4c070', '#fff0e0'],
    bone: ['#e8e4d4', '#b0a890', '#ffffff'], steel: ['#c8d4e0', '#8a9ab0', '#ffffff'], brass: ['#e0b060', '#a87830', '#fff0b0'],
    jade: ['#8ad8b0', '#4a9a7a', '#e8fff0'], shade: ['#b890e8', '#7a58b8', '#f0e0ff'], heart: ['#e86070', '#a03048', '#ffd0d8'],
    gold: ['#f4cc48', '#c89428', '#fff8c0'], fox: ['#4ad0b0', '#b8f8e0', '#ffffff'], ghost: ['#8ae0c0', '#5aa890', '#e8fff4'],
    wood: ['#c89a5a', '#8a6438', '#f0e0b0'], ember: ['#ff7040', '#c03828', '#ffe080'], moon: ['#f4f0c8', '#b8b8e0', '#ffffff'],
  },
  // 招式 → [圖形, 花樣, 配色]；配色寫名字就用 MSKI49.C 的，不寫就看妖物的屬性
  GLYPH: {
    // —— 後山礦坑 ——
    碎石啃咬: ['m_gnaw'], 血翼亂舞: ['m_wing', 0, 'blood'], 甲殼衝撞: ['m_rush'], 地脈撕咬: ['m_bite'], 甩尾橫掃: ['m_liztail'],
    晶石崩落: ['crystal', 0, 'ice'], 毒鉤穿刺: ['m_sting', 0, 'venom'], 噴吐火焰: ['m_breath'], 爆燃: ['m_burstfire'],
    熔岩重拳: ['m_lavafist', 0, 'ember'], 岩漿噴發: ['volcano', 0, 'ember'],
    // —— 荒山古墓 ——
    冷光侵體: ['lantern', 0, 'ghost'], 撲咬咽喉: ['m_fang'], 藤蔓纏身: ['m_vine'], 俯衝啄擊: ['m_beak'], 屍爪撕扯: ['m_rotclaw'],
    鬼火四散: ['m_wisps', 0, 'ghost'], 骨刃劈砍: ['m_boneblade', 0, 'bone'], 腐牙撕咬: ['m_rotbite'], 怨念哀號: ['m_wail', 0, 'shade'],
    屍潮湧上: ['m_horde'], 石斧橫劈: ['m_stoneaxe'], 白骨連斬: ['m_boneswords', 0, 'bone'], 屍將重拳: ['m_zombiefist'],
    王屍爪: ['m_kingclaw', 0, ['#9ad08a', '#6a9a7a', '#f4cc48']], 屍氣瀰漫: ['m_miasma', 0, 'undead'],
    // —— 狐仙古林 ——
    幻形偷襲: ['m_tanukimask'], 利爪連抓: ['m_claw'], 竹葉飛刃: ['m_bambooleaf', 0, 'plant'], 迷霧侵蝕: ['m_mist'], 狐火焚身: ['fire', 0, 'fox'],
    赤焰狐尾: ['m_firetail', 0, 'ember'], 妖爪突襲: ['m_xclaw', 0, 'shade'], 幻影分身: ['soul'],
    玄尾穿心: ['m_piercetail', 0, 'shade'], 九尾狐火: ['m_ninefire', 0, 'shade'],
    // —— 偃師地宮 ——
    齒輪啃咬: ['m_cogbite', 0, 'brass'], 偃甲劈砍: ['m_mechblade', 0, 'brass'], 木羽連射: ['m_wooddarts', 0, 'wood'],
    巨像重錘: ['hammer', 1, 'brass'], 機關橫掃: ['m_gearsweep', 0, 'brass'],
    // —— 孤峰劍冢 ——
    劍氣穿心: ['m_swordpierce', 0, 'steel'], 殘劍亂舞: ['m_ghostswords', 0, 'steel'], 斷劍直刺: ['m_brokensword', 0, 'steel'],
    無名一劍: ['m_onesword', 0, 'star'], 萬劍歸宗: ['m_myriadswords', 0, 'star'],
    // —— 摘星台 ——
    星光爪: ['m_starclaw', 0, 'star'], 月杵搗擊: ['m_moonpestle', 0, 'moon'], 隕石砸地: ['m_meteorslam', 0, 'ember'],
    天狼噬: ['m_wolffang', 0, 'star'], 星嚎: ['m_starhowl', 0, 'star'],
    // —— 虎牢古關 ——
    亡兵長槍: ['m_spear'], 鐵蹄踐踏: ['m_hoof', 0, 'blood'], 戰旗橫掃: ['flag', 0, 'blood'],
    方天一戟: ['halberd', 1, 'gold'], 橫掃千軍: ['m_cleave', 0, 'gold'],
    // —— 流霞仙島 ——
    巨螯夾擊: ['m_pincer', 0, 'xia'], 鶴唳長空: ['m_cranecry', 0, 'moon'], 桃枝鞭笞: ['m_peachbranch', 0, 'xia'], 霞尾橫掃: ['m_xiatail', 0, 'xia'],
    霞光灼燒: ['sun', 0, 'xia'], 玉拳崩山: ['m_jadefist', 0, 'jade'], 蛟牙: ['m_dragonfang', 0, 'xia'], 霞潮翻湧: ['m_xiawave', 0, 'xia'],
    心魔一劍: ['m_demonsword', 0, 'heart'], 劍心亂舞: ['m_demonswords', 0, 'heart'],
    // —— 歸墟海眼 ——
    鏽錨猛砸: ['anchor', 0, 'brass'], 鮫歌惑心: ['note', 0, 'water'], 觸鬚電擊: ['m_tentacle', 0, 'thunder'], 深淵巨口: ['m_abyssmaw', 0, 'deep'],
    巨鰲咬合: ['m_snapjaw', 0, 'water'], 玄溟巨浪: ['wave', 0, 'deep'],
    // —— 鏡淵 ——
    碎鏡飛散: ['m_shard', 0, 'ice'], 影刃: ['m_shadowblade', 0, 'shade'], 悔恨低語: ['speech', 0, 'shade'], 回音震波: ['m_echo'],
    悔之刺: ['m_regretspike', 0, 'shade'], 千悔夢魘: ['m_eye', 0, 'shade'],
    // —— 雲海天闕 ——
    雷雲壓頂: ['bolt', 0, 'thunder'], 雷爪: ['m_voltclaw', 0, 'thunder'], 天戟突刺: ['m_skyhalberd', 0, 'steel'], 鐘聲震盪: ['m_bellring', 0, 'brass'],
    // —— 三周目的深層 ——
    千足穿刺: ['m_centipede', 0, 'brass'], 寒羽如刀: ['m_icefeather', 0, 'ice'], 星砂飛揚: ['sparkle', 0, 'star'], 戰鼓震天: ['drum', 0, 'blood'],
    躍瀑衝撞: ['m_carpleap', 0, 'gold'], 吞舟一咬: ['m_eelbite', 0, 'deep'], 千面舞: ['m_manymasks', 0, 'shade'], 玄甲撞擊: ['m_turtleshell', 0, 'deep'],
    燼心龍爪: ['m_dragonclaw', 0, 'ember'], 地龍吐息: ['m_dragonbreath', 0, 'ember'], 渡魂槳: ['m_oar', 0, 'ghost'], 冥河倒灌: ['m_styxwave', 0, 'ghost'],
    冰晶狐爪: ['m_iceclaw', 0, 'ice'], 霜雪漫天: ['m_snow', 0, 'ice'], 天樞光柱: ['m_beam', 0, 'thunder'], 萬機齊發: ['m_mechvolley', 0, 'brass'],
    遺鋒一擊: ['m_relicsword', 0, 'steel'], 天劍旋斬: ['m_swordwhirl', 0, 'steel'], 天狗吞月: ['m_eclipse', 0, 'ember'], 隕星墜: ['m_starfall', 0, 'star'],
    破陣一刀: ['m_wardao', 0, 'blood'], 鬼兵衝陣: ['m_ghostcharge', 0, 'ghost'], 鸞喙: ['m_luanbeak', 0, 'ember'], 九霄焚羽: ['m_fireplume', 0, 'ember'],
    巨鯨撞擊: ['m_whalerush', 0, 'deep'], 深淵水壓: ['m_pressure', 0, 'deep'], 無相一指: ['m_voidfinger', 0, 'moon'], 萬象鏡光: ['mirror', 0, 'ice'],
    鐘杵: ['m_bellram', 0, 'gold'], 無始鐘鳴: ['m_originbell', 0, 'gold'],
    // —— 碎裂迴廊 ——
    昨日之拳: ['m_sandfist', 0, 'sand'], 流砂倒捲: ['m_sandwhirl', 0, 'sand'], 此刻一擊: ['hourglass', 0, 'sand'], 凝時砂暴: ['m_sandstorm', 0, 'sand'],
    來日荊棘: ['m_sandthorn', 0, 'sand'], 砂丘崩塌: ['m_sandslide', 0, 'sand'], 歲月一刻: ['clock', 0, 'gold'], 光陰逆流: ['loop', 0, 'gold'],
    // —— v172（2026-12-21）：後來加的妖物、異種，招式原本沒有登記，單體一律是爪痕、群體一律是漩渦，這裡補上各自的圖案 ——
    菌絲纏咬: ['m_vine', 0, 'venom'], 迷魂孢子: ['m_miasma', 0, 'venom'], 呼喚蜥群: ['m_horde'], 屍牆: ['m_horde', 0, 'ghost'],
    冰枝穿刺: ['m_sting', 0, 'ice'], 紅蓮焚脈: ['m_burstfire', 0, 'ember'], 熔晶崩擊: ['m_lavafist', 0, 'heart'], 引魂燈火: ['m_wisps', 0, 'moon'],
    忘川鎖魂: ['chain', 0, 'ghost'], 冰瓣飛旋: ['m_snow', 0, 'moon'], 凝霜鱗粉: ['m_mist', 0, 'ice'], 璇璣絲網: ['sk74_net', 0, 'brass'],
    金翎飛刃: ['m_mechblade', 0, 'gold'], 天淵一劍: ['m_onesword', 0, 'steel'], 九劍穿雲: ['m_myriadswords', 0, 'steel'], 星河倒灌: ['m_xiawave', 0, 'star'],
    星環橫掃: ['m_gearsweep', 0, 'star'], 鬼甲斬: ['m_boneblade', 0, 'ghost'], 攝魂鼓聲: ['drum', 0, 'ghost'], 明珠映光: ['orb', 0, 'water'],
    瓊花亂墜: ['sk74_petals', 0, 'ice'], 淵鱗絞殺: ['m_tentacle', 0, 'deep'], 碎礁巨鉗: ['m_pincer', 0, 'deep'], 照影換面: ['m_manymasks', 0, 'ice'],
    裂鏡千刃: ['m_shard', 0, 'shade'], 熔礦重擊: ['m_zombiefist', 0, 'ember'], 冥火奔踏: ['m_hoof', 0, 'ghost'], 寒冰重拳: ['m_jadefist', 0, 'ice'],
    齒藤纏絞: ['m_vine', 0, 'brass'], 墜星咒: ['m_starfall', 0, 'shade'], 狼煙焚野: ['m_fireplume', 0, 'blood'], 霞火吐息: ['m_dragonbreath', 0, 'xia'],
    珊瑚棘刺: ['m_sandthorn', 0, 'blood'], 撲影撕咬: ['m_bite', 0, 'shade'], 仰天長嚎: ['m_roar'], 一劍問心: ['m_onesword', 0, 'moon'],
    // —— 比武的對手（MSK42.HUMAN） ——
    醉拳連打: ['m_zombiefist', 0, 'ember'], 酒葫蘆橫掃: ['wave', 0, 'ember'], 一刀斷雪: ['m_onesword', 0, 'ice'], 酒葫蘆砸腳: ['m_slam'],
    火鍋杓重敲: ['hammer', 0, 'ember'], 紅油四濺: ['m_burstfire', 0, 'ember'], 大扇一拍: ['m_fireplume', 0, 'ember'],
    大錘落砧: ['hammer', 0, 'ember'], 火星四濺: ['m_burstfire', 0, 'ember'], 風箱猛撞: ['m_rush'],
    九節鞭直刺: ['chain', 0, 'ember'], 火鞭橫掃: ['m_firetail', 0, 'ember'], 燒火棍直戳: ['m_spear', 0, 'ember'],
    船槳重劈: ['m_oar', 0, 'deep'], 船槳橫掃: ['wave', 0, 'deep'], 鐵錨砸地: ['anchor', 0, 'deep'], 凌空一踢: ['m_carpleap', 0, 'deep'],
    月下一掌: ['m_jadefist', 0, 'moon'], 狐尾橫掃: ['m_firetail', 0, 'moon'], 月影一掌: ['m_jadefist', 0, 'shade'],
    蝶翅急刺: ['m_wing', 0, 'moon'], 鱗粉漫天: ['sparkle', 0, 'moon'], 蝶影急刺: ['m_wing', 0, 'shade'],
    彎刀急斬: ['saber'], 流沙捲地: ['m_sandwhirl'], 幻身一斬: ['m_shadowblade', 0, 'shade'],
    槍桿直搗: ['m_spear'], 鐵槍橫掃: ['m_cleave'], 銀針封穴: ['m_spear', 0, 'moon'],
    血手一抓: ['m_rotclaw', 0, 'blood'], 剔骨刀橫掃: ['m_cleave', 0, 'blood'], 鼓槌重敲: ['drum', 0, 'blood'], 噬氣一指: ['m_voidfinger', 0, 'shade'],
    全力一擊: ['m_slam'], 快攻: ['saber'],
    // —— 表上沒有的妖物用的通用招式名 ——
    重擊: ['m_slam'], 猛擊: ['m_lavafist'], 浪潮: ['wave'], 橫掃: ['m_liztail'], 甩尾: ['m_liztail'], 吐息: ['m_breath'], 撕咬: ['m_bite'], 利爪: ['m_claw'],
    穿刺: ['m_sting'], 噴吐: ['m_breath'], 妖術: ['orb'], 劈砍: ['saber'], 啄擊: ['m_beak'], 衝撞: ['m_rush'], 纏繞: ['m_vine'],
  },
  base(id) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; return d && d.echo ? d.echo : id; },
  // 這一招的配色
  pal(s, id) {
    const g = MSKI49.GLYPH[s.name] || [];
    let c = g[2];
    if (typeof c === 'string') c = MSKI49.C[c] || MSKI49.TAG[c];
    if (!c) {
      const d = typeof ENEMIES !== 'undefined' ? ENEMIES[MSKI49.base(id)] : null, tags = (d && d.tags) || [];
      const t = MSKI49.TAG_ORDER.find(k => tags.includes(k));
      c = MSKI49.TAG[t] || MSKI49.TAG.beast;
    }
    return c;
  },
  // 中間的圖案（16×16）
  glyph(s, id) {
    const g = MSKI49.GLYPH[s.name] || [];
    let form = g[0];
    if (!form || !ICON_T[form]) form = s.aoe ? 'swirl' : 'm_claw';
    if (!ICON_T[form]) form = 'box';
    const c = MSKI49.pal(s, id);
    const pal = typeof I38 !== 'undefined' ? I38.pal(c) : { a: c[0], A: PX.shade(c[0], -0.35), b: c[1], w: PX.shade(c[0], 0.6), e: c[2] };
    const P = new MonPix(16);
    ICON_T[form](P, g[1] || 0);
    return P.render(pal);
  },
  // 整張方牌（22×22）
  canvas(s, id, boss) {
    const bid = MSKI49.base(id), c0 = MSKI49.pal(s, id).join('');
    const ck = 'mski49:' + s.name + '|' + (s.aoe ? 1 : 0) + '|' + (boss ? 1 : 0) + '|' + c0;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const K = MSKI49.RANGE[s.aoe ? 'all' : 'one'], INK = '#140e12', GOLD = '#f2d470';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;   // 四角削掉一格
      if (d === 0) px(x, y, INK);
      else if (d === 1) px(x, y, K.c);
      else if (d === 2) px(x, y, PX.shade(K.c, -0.34));
      else px(x, y, K.bg);
    }
    for (const [x, y] of [[1, 1], [S - 2, 1], [1, S - 2], [S - 2, S - 2]]) px(x, y, INK);
    // 牌面上緣一道亮邊、下緣一道暗邊
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(K.bg, 0.16)); px(x, S - 4, PX.shade(K.bg, -0.3)); }
    // 群體招：牌面四邊各多一道淡淡的光，看起來像往外擴
    if (s.aoe) for (let i = 9; i < 13; i++) { px(i, 3, PX.shade(K.c, 0.1)); px(i, S - 4, PX.shade(K.c, -0.1)); px(3, i, PX.shade(K.c, 0.1)); px(S - 4, i, PX.shade(K.c, -0.1)); }
    g.drawImage(MSKI49.glyph(s, bid), 3, 3);
    // 頭目的招：四角的金釘
    if (boss) {
      for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3]]) px(x, y, GOLD);
      for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, '#a8842c');
    }
    PX.cache.set(ck, c);
    return c;
  },
  isBoss(id) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[MSKI49.base(id)] : null; return !!(d && d.boss); },
  url(s, id, scale = 2) {
    const boss = MSKI49.isBoss(id), k = 'mski49u:' + s.name + '|' + (s.aoe ? 1 : 0) + '|' + (boss ? 1 : 0) + '|' + MSKI49.pal(s, id).join('') + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = MSKI49.canvas(s, id, boss), c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  img(s, id, size = 22, cls = '') {
    if (typeof document === 'undefined' || !s || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined' || typeof PX === 'undefined') return '';
    try {
      return `<img class="pxicon mski49 ${cls}" src="${MSKI49.url(s, id, size > 30 ? 3 : 2)}" width="${size}" height="${size}" alt="" title="${MSKI49.label(s)}">`;
    } catch (e) { return ''; }
  },
  // 妖物資料 → 代號（戰鬥畫面只拿得到資料本身）
  idOf(d) {
    if (!d || typeof ENEMIES === 'undefined') return null;
    if (!MSKI49._ids) MSKI49._ids = new Map();
    if (!MSKI49._ids.has(d)) MSKI49._ids.set(d, Object.keys(ENEMIES).find(k => ENEMIES[k] === d) || null);
    return MSKI49._ids.get(d);
  },
  // 打倒過這種妖物沒有（殘影看本尊）
  known(id) {
    try { const e = typeof G !== 'undefined' && G && G.bestiary && G.bestiary[MSKI49.base(id)]; return !!(e && e.k > 0); } catch (e) { return false; }
  },
  // 戰鬥畫面：名字底下的一排招式（打倒過才有）
  strip(d) {
    const id = MSKI49.idOf(d);
    if (!id || typeof MSK42 === 'undefined' || !MSKI49.known(id)) return '';
    const L = MSK42.of({ id }); if (!L || !L.length) return '';
    return `<span class="mski49-strip">${L.map(s => MSKI49.img(s, id, 22)).join('')}</span>`;
  },
};

;
// ===== [v50dishicon.js] 每道菜的專屬像素圖示 =====
// ============================================================
//  v50：全菜品獨立像素圖示（152 道菜譜 + 36 道支線菜）
//  ・沿用全遊戲一致的 MonPix(16) 16×16 點陣風格（24×24 設計座標、#1c1420 自動描邊、左上受光／右下陰影）
//  ・每道菜依實際菜色設計專屬器皿、主菜造型、配色與點綴，不再共用同一個 8×8 類別剪影
//  ・客棧實景（出菜口、跑堂端菜）自動以 MonPix(10) 繪製不變形的小尺寸版本；點菜泡泡直接顯示 1:1 清晰圖示
//  ・v246 起介面上的 16×16 菜圖改成一格一格點的（`ART`、`QUEST_ART`，器皿共用 `VES`、顏色共用 `INK`），新菜要在 `ART` 加一行、在 `SPECS` 加一份小圖的規格
//  （載入順序：接在 v49ui.js 之後）
// ============================================================

const DishIcon = (function () {
  const PI = Math.PI;
  const BASE = {
    o: '#1c1420', w: '#fbf7ee', W: '#e6dcc6', k: '#2c222a',
    r: '#e04232', R: '#9e221c', g: '#54ae44', G: '#2e6e2e',
    y: '#f4c848', Y: '#e48828', p: '#f498aa', P: '#d85a78',
    n: '#9c6436', N: '#5e361a', s: '#7cccf0', S: '#4888c8',
    e: '#fff4a8', m: '#9ea8b6',
  };

  // —— 基礎幾何工具 ——
  const poly = (P, pts, L, ns) => {
    for (let i = 1; i < pts.length - 1; i++) {
      P.t(pts[0][0], pts[0][1], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], L, ns);
    }
    return P;
  };
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.6));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  const star4 = (P, x, y, r, L) =>
    P.t(x, y - r, x + r * 0.38, y, x - r * 0.38, y, L, true)
     .t(x, y + r, x + r * 0.38, y, x - r * 0.38, y, L, true)
     .t(x - r, y, x, y - r * 0.38, x, y + r * 0.38, L, true)
     .t(x + r, y, x, y - r * 0.38, x, y + r * 0.38, L, true);

  // —— 器皿繪製 ——
  // 經典圓碗（碗口 y = topY，帶碗底圈足與腰線）
  const drawBowl = (P, topY, rx, ry, band) => {
    P.e(12, topY, rx, ry, 'v').r(0, 0, 24, topY, '.');
    P.r(12 - rx * 0.42, topY + ry - 1.2, rx * 0.84, 2.2, 'V');
    if (band) P.l(12 - rx + 1.8, topY + 2.8, 12 + rx - 1.8, topY + 2.8, 'u', 1.1, true);
  };
  // 圓盤
  const drawPlate = (P, cy = 15.6, rx = 9.8, ry = 5.4, rim = true) => {
    P.e(12, cy, rx, ry, 'v');
    if (rim) P.e(12, cy - 0.5, rx - 2.2, ry - 1.5, 'u', true);
    P.e(12, cy - 0.5, rx - 3.2, ry - 2.2, 'V', true);
  };
  // 橢圓大魚盤
  const drawOvalPlate = (P, cy = 15.2) => {
    P.e(12, cy, 10.2, 5.2, 'v');
    P.e(12, cy - 0.5, 8.2, 3.6, 'u', true);
    P.e(12, cy - 0.5, 7.2, 2.8, 'V', true);
  };
  // 方盤（漆器／青瓷／白瓷）
  const drawSquarePlate = (P) => {
    poly(P, [[4.5, 11], [19.5, 11], [21.5, 19.5], [2.5, 19.5]], 'v');
    poly(P, [[5.8, 12.2], [18.2, 12.2], [19.6, 18.2], [4.4, 18.2]], 'u', true);
    poly(P, [[6.8, 13], [17.2, 13], [18.2, 17.4], [5.8, 17.4]], 'V', true);
  };
  // 木砧板／鐵烤盤
  const drawWoodBoard = (P) => {
    P.r(2.4, 13.4, 19.2, 6.8, 'v');
    P.r(3.6, 14.4, 16.8, 4.6, 'u', true);
    P.l(4, 16.6, 20, 16.6, 'V', 0.6, true);
  };
  // 砂鍋（雙耳深圓鍋）
  const drawClayPot = (P, topY = 11.4) => {
    P.r(1.6, topY + 0.6, 2.8, 2.4, 'V').r(19.6, topY + 0.6, 2.8, 2.4, 'V');
    P.e(12, topY + 3.2, 8.4, 6.6, 'v');
    P.r(3.6, topY, 16.8, 3.6, 'v');
    P.e(12, topY + 0.4, 8.2, 2.4, 'V');
    P.l(4.6, topY + 5, 19.4, topY + 5, 'u', 1, true);
  };
  // 竹蒸籠
  const drawSteamer = (P, topY = 12.6) => {
    P.r(3.2, topY, 17.6, 7.4, 'v');
    P.e(12, topY + 7, 8.8, 2.4, 'v');
    P.l(3.4, topY + 3.4, 20.6, topY + 3.4, 'V', 1.1, true);
    P.l(3.4, topY + 6.2, 20.6, topY + 6.2, 'u', 0.9, true);
    P.e(12, topY + 0.2, 8.6, 2.4, 'V');
  };
  // 雙耳高身燉盅／壇煲
  const drawTallCrock = (P) => {
    P.e(12, 14.8, 7.6, 6.8, 'v');
    P.r(6.6, 7.8, 10.8, 4.2, 'v');
    P.e(12, 8.2, 5.6, 1.8, 'u');
    P.l(5.4, 13.8, 18.6, 13.8, 'u', 1.2, true);
    P.r(8.4, 20.6, 7.2, 1.6, 'V');
  };
  // 仙膳高足金鼎／宴盤
  const drawFeastPedestal = (P) => {
    P.r(9.8, 17.4, 4.4, 3.2, 'V');
    P.e(12, 20.8, 6.4, 1.8, 'u');
    P.e(12, 14.8, 9.6, 4.6, 'v');
    P.e(12, 13.6, 8.4, 3.2, 'u', true);
  };

  // —— 後製特效（微蒸氣、仙膳星芒、雷弧） ——
  const fxSteam = (col = 'rgba(255,255,255,0.78)', xs = [5, 10]) => (g, S) => {
    if (S < 14) return;
    g.fillStyle = col;
    for (const x of xs) {
      g.fillRect(x, 1, 1, 1); g.fillRect(x + 1, 2, 1, 1); g.fillRect(x, 3, 1, 1);
    }
  };
  const fxGlint = (pts = [[1, 2], [14, 1]], col = '#fff6b0', cross = false) => (g, S) => {
    if (S < 14) return;
    g.fillStyle = col;
    for (const [x, y] of pts) {
      g.fillRect(x, y, 1, 1);
      if (cross) {
        g.fillStyle = 'rgba(255,248,200,0.65)';
        g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
        g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
        g.fillStyle = col;
      }
    }
  };
  const fxCombo = (...fns) => (g, S) => { for (const f of fns) if (f) f(g, S); };

  // ============================================================
  //  菜品造型庫（~42 種鮮明剪影，搭配每道菜專屬配料／點綴回呼）
  // ============================================================
  const FORMS = {
    // ---- 飯麵類 ----
    // 1. 湯麵碗（帶筷子＋波浪麵條＋自訂配料）
    noodle(P, o) {
      P.e(12, 12.4, 8.6, 3.4, 'b');
      P.l(5.4, 11.4, 18.6, 11.4, 'a', 1.4, true).l(6.4, 13.2, 17.6, 13.2, 'a', 1.4, true);
      drawBowl(P, 12.4, 9.2, 8.4, true);
      P.e(12, 12.2, 8.2, 2.8, 'b', true);
      P.l(6.4, 11.8, 12.4, 10.2, 'a', 1.4, true).l(11.4, 12.6, 17.4, 11.4, 'a', 1.4, true);
      if (o.chop !== false) {
        P.l(13, 10.6, 20.6, 2.4, 'n', 1.1).l(15.6, 11.2, 22, 4.4, 'n', 1.1);
      }
      if (o.extra) o.extra(P);
    },
    // 2. 炒飯／蓋飯碗（高聳米飯穹頂）
    riceBowl(P, o) {
      P.e(12, 11.4, 8.2, 5.8, 'a');
      drawBowl(P, 12.8, 9.2, 8, true);
      P.e(12, 11.6, 7.8, 5, 'a');
      if (o.extra) o.extra(P);
    },
    // 3. 粥碗（深碗＋柔滑粥面＋湯匙或浮料）
    congee(P, o) {
      drawBowl(P, 11.8, 9.4, 8.8, true);
      P.e(12, 11.8, 8.2, 3.2, 'a', true);
      if (o.spoon) {
        P.l(15.6, 10.6, 20.6, 3.6, 'w', 1.5);
        P.e(14.8, 11.2, 2.2, 1.4, 'W', true);
      }
      if (o.extra) o.extra(P);
    },
    // 4. 摺疊煎餅／捲餅
    jianbing(P, o) {
      drawWoodBoard(P);
      poly(P, [[4.6, 16.4], [12, 4.4], [19.6, 15.8], [12.4, 18.4]], 'a');
      poly(P, [[7.6, 15.4], [12.4, 6.2], [18.4, 14.8]], 'b');
      P.l(8.4, 14.2, 16.6, 12.6, 'A', 0.8, true);
      if (o.extra) o.extra(P);
    },
    // 5. 手抓飯大盤（尖堆番紅花黃米＋大塊羊肉）
    pilaf(P, o) {
      drawOvalPlate(P, 16.4);
      P.t(4.2, 15.8, 12, 5.2, 19.8, 15.8, 'a').e(12, 15.2, 7.6, 3, 'a');
      if (o.extra) o.extra(P);
    },
    // 6. 雲吞碗（飽滿帶皺褶大雲吞浮於清湯）
    wonton(P, o) {
      drawBowl(P, 12.2, 9.4, 8.4, true);
      P.e(12, 12.2, 8.2, 3, 'b', true);
      P.e(8.2, 10.6, 3.2, 2.6, 'a').t(5.4, 8.4, 8.6, 9, 6.8, 11.6, 'h');
      P.e(15.4, 10.8, 3.2, 2.6, 'a').t(18.2, 8.6, 15, 9, 17, 11.8, 'h');
      P.e(11.8, 12.4, 3.2, 2.4, 'a');
      if (o.extra) o.extra(P);
    },

    // ---- 炒菜類 ----
    // 7. 圓盤堆炒菜
    stirPlate(P, o) {
      drawPlate(P, 16, 9.8, 5, true);
      P.e(12, 12.8, 7.2, 4.6, 'a');
      if (o.extra) o.extra(P);
    },
    // 8. 圓盤煎蛋／扁餅
    omelet(P, o) {
      drawPlate(P, 15.6, 9.8, 5.4, true);
      P.e(12, 13.6, 7.6, 4.2, 'a');
      P.e(11.4, 12.6, 5.2, 2.6, 'h', true);
      if (o.extra) o.extra(P);
    },
    // 9. 蝦仁盤（3 隻彎曲蝦體）
    shrimpPlate(P, o) {
      drawPlate(P, 15.8, 9.8, 5.2, true);
      const sh = (cx, cy, flip) => {
        const s = flip ? -1 : 1;
        arc(P, cx, cy, 3.1, flip ? 0.2 : PI * 0.8, flip ? PI * 1.45 : PI * 2.1, 'a', 2.4);
        P.t(cx - s * 2.2, cy + 2.2, cx - s * 4.2, cy + 3.4, cx - s * 1.6, cy + 3.8, 'c');
        P.d(cx + s * 1.4, cy - 1.4, 'w', 1.2, 1.2);
      };
      sh(8.2, 11.6, false); sh(15.6, 11.4, true); sh(12, 14.4, false);
      if (o.extra) o.extra(P);
    },
    // 10. 方盤豆腐塊（麻婆／鍋塌／毛豆腐／百花豆腐）
    tofuPlate(P, o) {
      if (o.bowl) { drawBowl(P, 12.6, 9.4, 8, true); P.e(12, 12.6, 8.2, 3.2, 'b', true); }
      else if (o.sq) drawSquarePlate(P);
      else drawPlate(P, 15.8, 9.8, 5.2, true);
      if (o.extra) o.extra(P);
    },
    // 11. 整尾全魚盤（糖醋魚／清蒸鮮魚／雲澤醋魚／冰鱈）
    wholeFish(P, o) {
      drawOvalPlate(P, 15.6);
      // 魚身、魚尾、背鰭、魚眼
      P.e(11.4, 12.4, 6.2, 3.6, 'a');
      P.t(16.6, 12.4, 21.4, 8.8, 20.6, 15.8, 'a');
      P.t(8.4, 9.2, 13.4, 8.8, 12, 6.4, 'b');
      P.d(7.4, 11.6, 'k', 1.3, 1.3).d(6.8, 11.2, 'w', 0.8, 0.8);
      P.l(10.6, 10.4, 12.6, 14, 'A', 0.7, true).l(13.2, 10.4, 15, 13.8, 'A', 0.7, true);
      if (o.extra) o.extra(P);
    },
    // 12. 鯉躍龍門（向上飛躍的金鯉）
    leapCarp(P, o) {
      P.e(12, 18.6, 9.4, 3.4, 'v');
      P.e(12, 17.6, 7.6, 2.2, 's', true);
      // 弓身躍起的金鯉
      arc(P, 12.4, 11.8, 6.4, -PI * 0.9, -PI * 0.08, 'a', 4.2);
      P.e(7.4, 10.2, 2.8, 2.4, 'a');
      P.t(17.6, 10.6, 21.6, 7.6, 21, 14.4, 'c');
      P.t(10.4, 5.8, 14.4, 5.4, 12.6, 3, 'c');
      P.d(6.6, 9.4, 'k', 1.3, 1.3);
      if (o.extra) o.extra(P);
    },
    // 13. 扇形肉片盤（夫妻肺片／叉燒／醬牛肉／口水雞／鹽水鴨／醉雞）
    slicedMeat(P, o) {
      if (o.board) drawWoodBoard(P);
      else if (o.oval) drawOvalPlate(P, 15.8);
      else drawPlate(P, 15.8, 9.8, 5.2, true);
      for (let i = 0; i < 4; i++) {
        const x = 6.8 + i * 3.4, y = 13.2 - (i === 1 || i === 2 ? 1.2 : 0);
        P.e(x, y, 2.8, 3.8, 'a');
        P.e(x, y - 0.8, 1.6, 2, 'b', true);
      }
      if (o.extra) o.extra(P);
    },
    // 14. 水煮深盆（滿盆紅油＋浮片）
    chiliBasin(P, o) {
      drawBowl(P, 11.6, 9.6, 8.8, true);
      P.e(12, 11.8, 8.4, 3.6, 'b', true);
      if (o.extra) o.extra(P);
    },
    // 15. 鑄鐵煎鍋／大鐵盤（小炒黃牛肉／辣椒炒肉／大盤雞）
    ironSkillet(P, o) {
      P.r(19.6, 14.2, 3.4, 2.4, 'V');
      P.e(11.4, 15.2, 9.2, 5.4, 'v');
      P.e(11.4, 14.4, 7.6, 4, 'V', true);
      P.e(11.4, 12.6, 6.8, 3.8, 'a');
      if (o.extra) o.extra(P);
    },

    // ---- 茶酒類 ----
    // 16. 矮瓷茶杯（清茶／紅棗茶／雲頂仙茗／水月清露茶）
    teacup(P, o) {
      if (o.saucer) P.e(12, 19.6, 9.2, 2.4, 'V');
      poly(P, [[4.6, 9.4], [19.4, 9.4], [16.8, 18.6], [7.2, 18.6]], 'v');
      P.e(12, 18.4, 4.8, 1.8, 'v');
      P.r(8.6, 19.4, 6.8, 1.8, 'V');
      P.e(12, 9.6, 7.2, 2.4, 'a', true);
      P.l(6.4, 14, 17.6, 14, 'u', 1.1, true);
      if (o.extra) o.extra(P);
    },
    // 17. 高身涼茶杯／竹筒杯（薄荷涼茶／菖蒲酒）
    tallCup(P, o) {
      P.r(6.6, 6.4, 10.8, 14.4, 'v');
      P.e(12, 20.6, 5.4, 1.8, 'v');
      P.e(12, 6.6, 5.4, 2, 'a', true);
      P.l(6.8, 12, 17.2, 12, 'u', 1.1, true);
      P.l(6.8, 16.6, 17.2, 16.6, 'u', 0.9, true);
      if (o.extra) o.extra(P);
    },
    // 18. 蓋碗茶（金銀花蜜茶）
    gaiwan(P, o) {
      P.e(12, 19.6, 8.8, 2.4, 'V');
      poly(P, [[5, 11], [19, 11], [16.4, 18.8], [7.6, 18.8]], 'v');
      P.e(12, 11, 7, 2.2, 'a', true);
      // 微掀的碗蓋
      P.e(10.6, 7.6, 6.4, 2.2, 'v').d(9.6, 4.6, 'u', 2.2, 1.8);
      if (o.extra) o.extra(P);
    },
    // 19. 紫砂茶壺配小杯（桂花烏龍／靈泉仙茗）
    teapotSet(P, o) {
      P.e(9.4, 14.4, 5.6, 4.8, 'v');
      P.e(9.4, 9.6, 3.6, 1.4, 'V').d(8.6, 7.4, 'u', 1.8, 1.6);
      P.l(14.4, 13.6, 18, 10.4, 'v', 1.6);
      arc(P, 3.8, 14.4, 2.2, PI * 0.5, PI * 1.5, 'V', 1.3);
      // 右下小茶杯
      P.r(16.6, 15.4, 5.2, 4.6, 'u').e(19.2, 15.6, 2.6, 1.1, 'a', true);
      if (o.extra) o.extra(P);
    },
    // 20. 擂茶陶鉢＋擂棍（蓬海擂茶）
    mortarTea(P, o) {
      drawBowl(P, 11.8, 9, 8.4, false);
      P.e(12, 11.8, 7.8, 2.8, 'a', true);
      P.l(14.2, 11, 21, 2.6, 'n', 2.4).d(20, 2, 'W', 1.4, 1.4);
      P.l(4.6, 15.6, 19.4, 15.6, 'u', 1.1, true);
      if (o.extra) o.extra(P);
    },
    // 21. 溫酒執壺＋酒杯（溫米酒／桃花釀）
    winePot(P, o) {
      P.e(9.4, 15.4, 5.2, 5.2, 'v');
      P.r(7.6, 6.6, 3.6, 5.2, 'v');
      P.e(9.4, 6.2, 2.4, 1.2, 'u');
      P.l(13.8, 14.4, 17.6, 9, 'v', 1.4);
      arc(P, 4.4, 13.6, 2.4, PI * 0.5, PI * 1.5, 'V', 1.2);
      // 旁邊小酒盞
      P.r(16.4, 16, 5.2, 4.4, 'v').e(19, 16, 2.6, 1.1, 'a', true);
      if (o.extra) o.extra(P);
    },
    // 22. 經典酒罈（女兒紅／雲澤黃酒）
    wineJar(P, o) {
      P.e(12, 14.8, 7.6, 6.8, 'v');
      P.r(8.4, 6.4, 7.2, 3.6, 'v');
      // 罈口布封與綁繩
      P.e(12, 5.8, 5, 2.4, 'c').r(7.4, 7.4, 9.2, 1.6, 'u');
      // 貼紙方籤
      P.r(9, 12.2, 6, 5.6, 'w', true);
      P.l(10.6, 14.8, 13.4, 14.8, 'c', 1.2, true).l(12, 13.4, 12, 16.6, 'c', 1.2, true);
      if (o.extra) o.extra(P);
    },
    // 23. 玉爵／金高腳酒杯（月桂仙釀）
    goblet(P, o) {
      P.r(10.6, 13.6, 2.8, 6.2, 'v');
      P.e(12, 20.4, 5.6, 1.8, 'v');
      P.e(12, 9.6, 6.8, 5.2, 'v').r(4, 3, 16, 4.8, '.');
      P.e(12, 7.8, 6.6, 2.2, 'a', true);
      P.l(7, 11.4, 17, 11.4, 'u', 1, true);
      if (o.extra) o.extra(P);
    },
    // 24. 酒葫蘆（迴光果釀）
    gourd(P, o) {
      P.e(12, 16, 6.6, 5.8, 'v');
      P.e(12, 8.2, 4.4, 4.2, 'v');
      P.r(8.8, 10.8, 6.4, 1.8, 'c');
      P.r(10.6, 2.6, 2.8, 2.6, 'N');
      P.d(8.4, 13.8, 'w', 1.6, 2.6);
      if (o.extra) o.extra(P);
    },

    // ---- 點心類 ----
    // 25. 竹籠包子（鮮肉包／香菇菜包／蟹黃湯包）
    steamerBuns(P, o) {
      drawSteamer(P, 13.2);
      const bun = (x, y) => {
        P.e(x, y, 4.2, 3.6, 'a');
        P.t(x - 2, y - 2.2, x + 2, y - 2.2, x, y - 4.4, 'a');
        P.d(x - 0.7, y - 3.6, o.top || 'A', 1.4, 1.4);
      };
      bun(8.4, 10.6); bun(15.6, 10.6); bun(12, 12.2);
      if (o.extra) o.extra(P);
    },
    // 26. 月牙蝦餃（水晶蝦餃／龍鬚仙蝦餃／龍涎海藻餃）
    dumplings(P, o) {
      if (o.steamer) drawSteamer(P, 13.6);
      else drawPlate(P, 16.4, 9.8, 4.8, true);
      const dump = (cx, cy) => {
        P.e(cx, cy, 4.6, 3.2, 'a');
        P.e(cx, cy + 1.8, 4.2, 1.6, 'b', true);
        P.l(cx - 2.6, cy - 1.6, cx - 1.2, cy + 0.4, 'A', 0.6, true);
        P.l(cx, cy - 2, cx, cy + 0.4, 'A', 0.6, true);
        P.l(cx + 2.6, cy - 1.6, cx + 1.2, cy + 0.4, 'A', 0.6, true);
      };
      dump(8.4, 11.2); dump(15.6, 11.8);
      if (o.extra) o.extra(P);
    },
    // 27. 三角粽子（鹹肉粽）
    zongzi(P, o) {
      P.e(12, 19.6, 9, 2.4, 'v');
      P.t(12, 3.2, 3.2, 18.8, 20.8, 18.8, 'a');
      P.l(12, 4.2, 8.6, 18.4, 'A', 0.9, true).l(12, 4.2, 15.6, 18.4, 'A', 0.9, true);
      P.l(5.4, 13.4, 18.6, 13.4, 'c', 1.5, true).l(12, 8.6, 12, 18.4, 'c', 1.2, true);
      if (o.extra) o.extra(P);
    },
    // 28. 圓形月餅（五仁月餅）
    mooncake(P, o) {
      P.e(12, 13.2, 8.6, 8.2, 'a');
      // 壓花齒邊與內框
      for (let i = 0; i < 8; i++) {
        const ang = i * PI / 4;
        P.e(12 + Math.cos(ang) * 7.8, 13.2 + Math.sin(ang) * 7.4, 1.8, 1.8, 'a');
      }
      P.e(12, 13.2, 6.2, 5.8, 'b', true);
      P.r(8.6, 9.8, 6.8, 6.8, 'a', true);
      P.l(9.6, 13.2, 14.4, 13.2, 'A', 1, true).l(12, 10.6, 12, 15.8, 'A', 1, true);
      if (o.extra) o.extra(P);
    },
    // 29. 大烤饢（烤饢）
    naan(P, o) {
      P.e(12, 12.6, 9.4, 9, 'a');
      P.e(12, 12.6, 6.4, 6, 'b', true);
      P.e(12, 12.6, 4.8, 4.4, 'A', true);
      P.e(12, 12.6, 3.6, 3.2, 'b', true);
      // 饢戳花與芝麻
      for (const [x, y] of [[9.8, 10.8], [13.6, 10.8], [11.6, 12.4], [9.8, 14], [13.6, 14]]) P.d(x, y, 'N', 1.1, 1.1);
      for (const [x, y] of [[6.6, 8], [16.4, 8.6], [17, 15.4], [7, 16.4], [12, 6]]) P.d(x, y, 'w', 1.1, 1.1);
      if (o.extra) o.extra(P);
    },
    // 30. 荷葉青團／明珠丸（圓潤團子盤）
    ballsPlate(P, o) {
      if (o.leaf) {
        P.e(12, 16.2, 9.6, 4.8, 'g');
        P.l(5, 16.4, 19, 16.4, 'G', 0.8, true);
      } else drawPlate(P, 16.2, 9.8, 5, true);
      const b = (x, y) => { P.e(x, y, 3.8, 3.6, 'a'); P.d(x - 1.8, y - 2, 'w', 1.4, 1.2); };
      b(8.4, 12.6); b(15.6, 12.6); b(12, 9.2);
      if (o.extra) o.extra(P);
    },
    // 31. 花形酥點（七夕巧果／蜜桃酥／鏡花酥）
    flowerPastry(P, o) {
      drawPlate(P, 16.8, 9.4, 4.4, true);
      for (let i = 0; i < 5; i++) {
        const ang = -PI / 2 + i * 2 * PI / 5;
        P.e(12 + Math.cos(ang) * 4.4, 11.4 + Math.sin(ang) * 3.8, 3.2, 3, 'a');
      }
      P.e(12, 11.4, 2.8, 2.4, 'c', true);
      if (o.extra) o.extra(P);
    },

    // ---- 蒸燉類 ----
    // 32. 燉肉方塊（東坡肉／紅燒肉）
    porkSquare(P, o) {
      if (o.bowl) drawBowl(P, 12.8, 9.4, 8, true);
      else drawSquarePlate(P);
      // 肥瘦相間方塊肉
      P.r(6.2, 6.8, 11.6, 9, 'a');
      P.r(6.2, 6.8, 11.6, 2.6, 'b');
      P.r(6.2, 11, 11.6, 1.8, 'h', true);
      if (o.string) {
        P.l(12, 6.4, 12, 16.2, 'W', 1.2, true).l(6, 11.2, 18, 11.2, 'W', 1.2, true);
      }
      if (o.extra) o.extra(P);
    },
    // 33. 荷葉包裹（荷葉糯米雞）
    lotusWrap(P, o) {
      P.e(12, 17.6, 9.2, 3.4, 'v');
      poly(P, [[3.4, 13.4], [12, 6.8], [20.6, 13.4], [12, 19.6]], 'g');
      P.l(5.4, 13.4, 18.6, 13.4, 'G', 0.8, true);
      // 中央掀開露出的金黃糯米與雞肉
      P.e(12, 11.4, 5.2, 3.4, 'a');
      P.d(9.4, 10.2, 'b', 2.2, 1.8).d(13.2, 11, 'c', 2.2, 1.6);
      if (o.extra) o.extra(P);
    },
    // 34. 整隻烤鴨／扒雞（脆皮燒鴨／鼎嶽扒雞）
    wholeBird(P, o) {
      drawOvalPlate(P, 16.6);
      // 圓潤禽身＋雙腿＋亮澤高光
      P.e(11.4, 12.4, 6.4, 4.4, 'a');
      P.e(17, 13.6, 3.2, 2.4, 'a').l(19.2, 14.2, 21, 15.2, 'w', 1.4);
      P.e(6.4, 13.8, 2.8, 2.2, 'A');
      P.d(8.4, 9.8, 'h', 3.4, 1.4);
      if (o.extra) o.extra(P);
    },
    // 35. 魚頭大盤（剁椒魚頭）
    fishHead(P, o) {
      drawOvalPlate(P, 16);
      P.e(11.4, 12.2, 7, 4.6, 'a');
      P.e(15.6, 12.6, 3.8, 3.6, 'a');
      P.d(6.8, 11.4, 'w', 2.2, 2.2).d(7.4, 11.8, 'k', 1.1, 1.1);
      if (o.extra) o.extra(P);
    },
    // 36. 獅子頭深碗（清燉獅子頭）
    lionHead(P, o) {
      drawBowl(P, 12.6, 9.4, 8, true);
      P.e(12, 12.6, 8.2, 3, 'b', true);
      // 青江菜葉襯底＋一顆大肉丸
      P.e(7.4, 11.8, 3.4, 2, 'g').e(16.6, 11.8, 3.4, 2, 'g');
      P.e(12, 9.6, 5.2, 4.6, 'a');
      P.d(9.6, 7, 'h', 2, 1.6);
      if (o.extra) o.extra(P);
    },
    // 37. 蒸蛋碗（蒸水蛋／鳳卵雷蒸蛋）
    custard(P, o) {
      drawBowl(P, 11.4, 9.2, 8.8, true);
      P.e(12, 11.4, 8, 3.2, 'a', true);
      P.d(8.4, 10.4, 'h', 3.4, 1.2);
      if (o.extra) o.extra(P);
    },
    // 38. 砂鍋燉煲（一品鍋／靈芝燉雞／當歸鴨／魚頭豆腐煲／醃篤鮮／香菇雞湯）
    clayPot(P, o) {
      drawClayPot(P, 11.4);
      P.e(12, 11.4, 7.6, 2.8, 'b', true);
      if (o.extra) o.extra(P);
    },
    // 39. 高身酒罈／燉盅（佛跳牆／老火靚湯）
    tallPot(P, o) {
      drawTallCrock(P);
      P.e(12, 8.2, 4.8, 1.6, 'b', true);
      if (o.extra) o.extra(P);
    },

    // ---- 湯羹類 ----
    // 40. 經典湯碗（各類湯羹）
    soupBowl(P, o) {
      drawBowl(P, 11.6, 9.4, 8.8, true);
      P.e(12, 11.6, 8.2, 3.4, 'b', true);
      if (o.extra) o.extra(P);
    },
    // 41. 仙膳宴席鼎／高足寶盤（無始宴／輪迴宴／百鳥朝鳳／歸墟潮宴／流霞仙宴）
    feast(P, o) {
      drawFeastPedestal(P);
      if (o.extra) o.extra(P);
    },

    // ---- 甜品類 ----
    // 42. 切塊方糕／層糕（甜米糕／重陽花糕／桂花糕／星藕桂花糕）
    cake(P, o) {
      drawSquarePlate(P);
      // 兩塊交錯切糕
      P.r(5.2, 9.6, 7.2, 6, 'a').r(5.2, 9.6, 7.2, 2, 'h', true);
      P.r(11.4, 7.2, 7.2, 6.4, 'a').r(11.4, 7.2, 7.2, 2, 'h', true);
      if (o.layer) {
        P.l(5.4, 12.6, 12.2, 12.6, 'b', 1.2, true);
        P.l(11.6, 10.6, 18.4, 10.6, 'b', 1.2, true);
      }
      if (o.extra) o.extra(P);
    },
    // 43. 糖藕切片盤（糯米糖藕）
    lotusSlices(P, o) {
      drawPlate(P, 16, 9.8, 5, true);
      const sl = (x, y) => {
        P.e(x, y, 4.4, 3.4, 'a');
        for (const [dx, dy] of [[-1.6, -0.8], [1.6, -0.8], [0, 1.2], [0, -1.5]]) P.d(x + dx - 0.5, y + dy - 0.5, 'w', 1.2, 1.2);
      };
      sl(8.6, 12.4); sl(15.2, 12.8); sl(12, 9.2);
      if (o.extra) o.extra(P);
    },
    // 44. 蟠桃／果凍甜盤（蜜露蟠桃／流霞蟠桃凍）
    peachDish(P, o) {
      drawPlate(P, 17, 9.4, 4.2, true);
      P.e(12, 12.4, 6.4, 5.8, 'a').t(8.4, 8.6, 15.6, 8.6, 13.4, 4.2, 'a');
      P.e(14.6, 13.6, 2.8, 3, 'b', true);
      P.e(7, 6.4, 3.2, 1.6, 'g').e(17, 6.4, 3, 1.6, 'g');
      if (o.extra) o.extra(P);
    },

    // ---- 燒烤類 ----
    // 45. 烤串（烤香菇串／孜然羊肉串）
    skewer(P, o) {
      if (o.double) {
        P.l(3.4, 20.6, 18.6, 5.4, 'm', 1.2).l(6.4, 21.4, 21.4, 6.4, 'm', 1.2);
        for (let i = 0; i < 3; i++) {
          P.r(6.6 + i * 3.4, 13.4 - i * 3.4, 3.4, 3.2, 'a');
          P.r(10.2 + i * 3.4, 15.2 - i * 3.4, 3.4, 3.2, 'b');
        }
      } else {
        P.l(3, 21, 21, 3, 'n', 1.4);
        for (let i = 0; i < 3; i++) {
          const x = 8.4 + i * 4, y = 15.6 - i * 4;
          P.e(x, y, 3.2, 2.4, 'a').d(x - 1.2, y - 1, 'h', 1.4, 1.2);
        }
      }
      if (o.extra) o.extra(P);
    },
    // 46. 鐵盤烤魚（烈陽烤魚）
    grillFish(P, o) {
      P.r(2, 10.6, 20, 10, 'v').r(3.4, 11.8, 17.2, 7.6, 'b', true);
      P.e(11, 15.2, 6, 3.2, 'a').t(16.4, 15.2, 20.4, 12.4, 20, 18, 'a');
      P.d(6.8, 14.4, 'k', 1.2, 1.2);
      P.l(10, 13.2, 11.6, 17, 'k', 0.8, true).l(13, 13.2, 14.6, 17, 'k', 0.8, true);
      if (o.extra) o.extra(P);
    },
    // 47. 烤全羊腿（帶白骨頭）
    roastLeg(P, o) {
      drawWoodBoard(P);
      P.l(14.4, 10.2, 21, 5.4, 'w', 2.4).e(21.4, 4.6, 1.6, 1.4, 'w').e(21.6, 6.2, 1.4, 1.2, 'w');
      P.e(10.6, 12.6, 6.8, 4.8, 'a').e(6.4, 14.2, 3.6, 3, 'a');
      P.l(7.6, 9.6, 10.6, 15.4, 'A', 0.9, true).l(11.4, 9.2, 14, 14.6, 'A', 0.9, true);
      if (o.extra) o.extra(P);
    },
    // 48. 炭烤肋排／羊排（橫排大肋排 vs 斜交叉羊排）
    ribs(P, o) {
      if (o.chops) {
        drawPlate(P, 16.4, 9.6, 4.8, true);
        // 兩塊斜擺法式羊排（骨頭朝左上／右上展開）
        P.l(8.4, 11.4, 4.4, 5.4, 'w', 1.8).l(15.6, 11.4, 19.6, 5.4, 'w', 1.8);
        P.e(9.4, 13.4, 4.4, 3.2, 'a').e(14.8, 13.8, 4.4, 3.2, 'a');
        P.d(8, 12.2, 'h', 2, 1.2).d(13.6, 12.6, 'h', 2, 1.2);
      } else if (o.ember) {
        // 炙熱赤紅火鹽岩板＋兩塊斜排烤羊排與火鹽晶
        poly(P, [[2.2, 14.8], [21.8, 14.8], [20.2, 20.6], [3.8, 20.6]], 'v');
        P.l(4.4, 16, 19.6, 16, 'u', 1.4, true);
        P.l(9.6, 11.4, 15.6, 5.2, 'w', 1.7).l(15.2, 12.2, 20.6, 6.4, 'w', 1.7);
        P.e(8.4, 13.2, 4.4, 3.2, 'a').e(14, 13.6, 4.4, 3.2, 'a');
        P.t(5.4, 10.6, 8.6, 10.6, 6.8, 5.4, 'u');
      } else {
        drawWoodBoard(P);
        for (const x of [7.2, 12, 16.8]) P.l(x, 10, x + 0.8, 4.6, 'w', 1.8);
        P.r(4.6, 9.4, 14.8, 7.2, 'a');
        P.l(9.6, 9.6, 9.6, 16.4, 'A', 0.9, true).l(14.4, 9.6, 14.4, 16.4, 'A', 0.9, true);
        P.d(6.4, 10.8, 'h', 2.2, 1.2).d(11.4, 10.8, 'h', 2.2, 1.2);
      }
      if (o.extra) o.extra(P);
    },
    // 49. 烤雞翅（3 支彎曲蜜汁雞翅）
    wings(P, o) {
      drawPlate(P, 16, 9.8, 5, true);
      const wg = (x, y) => {
        P.l(x, y, x + 3.6, y - 3.6, 'a', 3.2).l(x + 3.6, y - 3.6, x + 6.4, y - 1, 'a', 2.6);
        P.d(x + 2.4, y - 4, 'h', 1.6, 1.2);
      };
      wg(4.8, 13.6); wg(9.6, 15); wg(13.2, 12.6);
      if (o.extra) o.extra(P);
    },
    // 50. 叫化雞（裂開的泥殼露出荷葉與嫩雞）
    beggarChicken(P, o) {
      P.e(12, 14.6, 9.2, 6.2, 'v');
      // 裂開的荷葉與金黃雞肉
      P.e(12, 11.4, 6.8, 4, 'g');
      P.e(12, 11, 5, 3, 'a');
      P.d(9.6, 9.6, 'h', 2.6, 1.2);
      // 泥殼裂紋
      P.l(4.6, 15.6, 9, 17.6, 'V', 0.9, true).l(15.6, 17.6, 19.6, 15, 'V', 0.9, true);
      if (o.extra) o.extra(P);
    },
  };

  // —— 常用點綴小配件 ——
  const addChili = (P, pts) => { for (const [x, y] of pts) P.d(x, y, 'r', 1.8, 1.4); };
  const addScallion = (P, pts) => { for (const [x, y] of pts) P.d(x, y, 'g', 1.5, 1.3); };
  const addDates = (P, pts) => { for (const [x, y] of pts) P.e(x, y, 1.8, 1.4, 'R'); };
  const addMushroom = (P, x, y, col = 'n') => { P.e(x, y, 3, 2, col).d(x - 0.6, y - 0.8, 'W', 1.3, 1.1); };
  const addShrimp = (P, x, y, col = 'c') => { arc(P, x, y, 2, 0.3, PI * 1.5, col, 1.8, true); };
  const addEggHalf = (P, x, y) => { P.e(x, y, 2.8, 2.4, 'w').e(x, y, 1.5, 1.4, 'y', true); };
  const addTofuCubes = (P, pts, col = 'w') => { for (const [x, y] of pts) P.r(x, y, 2.8, 2.4, col); };
  const addBamboo = (P, x, y) => { P.t(x, y - 2.8, x - 2.2, y + 1.8, x + 2.2, y + 1.8, 'y').l(x - 1.2, y, x + 1.2, y, 'n', 0.6, true); };
  const addLotusPetal = (P, cx, cy, col = 'w') => {
    P.e(cx, cy - 1.8, 1.8, 3.2, col).e(cx - 2.8, cy, 2, 2.6, col).e(cx + 2.8, cy, 2, 2.6, col).d(cx - 0.7, cy - 0.6, 'y', 1.4, 1.4);
  };
  const addOsmanthus = (P, pts) => { for (const [x, y] of pts) P.d(x, y, 'y', 1.3, 1.3); };
  const addGinseng = (P, x, y) => {
    P.l(x, y - 2, x, y + 2, 'W', 2.2).l(x, y + 1.4, x - 2.4, y + 3.6, 'W', 1.1).l(x, y + 1.4, x + 2.4, y + 3.6, 'W', 1.1);
    P.d(x - 1.2, y - 3.2, 'g', 1.4, 1.4).d(x + 0.6, y - 3.2, 'g', 1.4, 1.4);
  };
  const addLingzhi = (P, x, y, cap = 'R', rim = 'y') => {
    P.l(x, y + 1.4, x, y + 4.4, cap, 1.6);
    P.e(x, y, 4.4, 2.6, cap).e(x, y - 0.6, 2.8, 1.3, rim, true);
  };

  // ============================================================
  //  全部 152 道菜譜專屬規格：
  //  [造型名, { v器皿, u器皿飾色, a主菜, b副色/湯汁, c點綴, ... }, extra(P), fx, opts]
  // ============================================================
  const SPECS = {
    // ==================== 飯麵 (16) ====================
    noodle: ['noodle', { v: '#5078b4', u: '#d8e8ff', a: '#f4e8b4', b: '#e8d898' }, (P) => {
      // 陽春麵：青花碗＋翠綠小白菜＋蔥花
      P.e(7.4, 10, 3, 1.8, 'g').d(11.4, 10.6, 'g', 1.5, 1.2).d(14.6, 12.2, 'g', 1.5, 1.2);
    }, fxSteam()],
    dandan: ['noodle', { v: '#9e3226', u: '#f0c050', a: '#f0d890', b: '#d84824' }, (P) => {
      // 擔擔麵：紅漆碗＋紅油肉燥＋花生碎
      P.e(9.6, 10.8, 3.2, 2, 'n').d(6.8, 11.4, 'r', 1.8, 1.4).d(13.4, 10.4, 'g', 1.6, 1.3).d(10.6, 12.2, 'W', 1.3, 1.2);
    }, fxSteam()],
    beefnoodle: ['noodle', { v: '#485264', u: '#b8c4d4', a: '#f4ecd0', b: '#9a6838' }, (P) => {
      // 牛肉拉麵：鐵灰大碗＋深褐牛肉塊＋白蘿蔔片＋綠香菜
      P.r(6.2, 9.2, 3.6, 2.6, 'N').r(10.6, 8.6, 3.6, 2.6, 'N');
      P.e(15.6, 11.4, 2.2, 1.6, 'w').d(8.8, 12, 'g', 1.8, 1.4);
    }, fxSteam()],
    mirrornoodle: ['noodle', { v: '#7068a8', u: '#e8e0ff', a: '#ffe8a8', b: '#b8c4f4', c: '#ffd860' }, (P) => {
      // 莫回頭麵：紫銀仙碗＋半顆金蛋＋迴光金點
      addEggHalf(P, 8.4, 10.2);
      P.d(14, 11.6, 'c', 2, 1.6).d(11.4, 9.2, 'w', 1.4, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#e8e4ff', true)],
    wonton: ['wonton', { v: '#4a8898', u: '#d8f0f4', a: '#f8f0e2', b: '#d8e4b8', c: '#f07860' }, (P) => {
      // 鮮蝦雲吞：青瓷湯碗＋飽滿透紅蝦雲吞＋紫菜蔥花
      P.d(7.8, 10.2, 'c', 1.8, 1.4).d(14.8, 10.4, 'c', 1.8, 1.4).d(11.4, 12, 'c', 1.8, 1.4);
      addScallion(P, [[10.6, 9.6], [14, 12.8]]);
    }, fxSteam()],
    friedrice: ['riceBowl', { v: '#b85038', u: '#f0d080', a: '#f4d458', b: '#fff0b0' }, (P) => {
      // 蛋炒飯：紅褐陶碗＋金黃蛋花粒＋翠綠蔥粒
      P.d(7.4, 9.2, 'y', 2, 1.8).d(12.2, 8, 'y', 2.2, 1.8).d(15.4, 10, 'y', 1.8, 1.6);
      addScallion(P, [[9.6, 11.2], [14.2, 8.6], [6.4, 11.4]]);
    }, fxSteam()],
    yangzhou: ['riceBowl', { v: '#5082a8', u: '#e8f4ff', a: '#f8e698', b: '#f48070', c: '#54ae44' }, (P) => {
      // 煙水炒飯：青花瓷碗＋紅火腿丁＋粉蝦仁＋翠綠青豆
      addShrimp(P, 10.2, 9.4, 'b');
      P.d(14.2, 9.4, 'r', 2, 1.6).d(7.6, 11, 'r', 1.8, 1.5);
      P.d(12.4, 11.2, 'g', 1.6, 1.6).d(15.6, 11.2, 'g', 1.6, 1.6).d(8.4, 8.2, 'y', 1.6, 1.4);
    }],
    porkrice: ['riceBowl', { v: '#c48640', u: '#5a361a', a: '#f8f4e8', b: '#7a3c1c' }, (P) => {
      // 滷肉飯：復古土黃公雞碗＋滿淋焦糖滷肉燥＋半顆深色滷蛋＋黃醃蘿蔔
      P.e(10.6, 10.4, 5.8, 3.2, 'b').d(15.2, 10.2, 'y', 2, 1.8);
      P.e(14.8, 9.4, 2.6, 2.2, 'n').e(14.8, 9.4, 1.3, 1.2, 'Y', true);
      addScallion(P, [[7.6, 9.8], [11.2, 11.4]]);
    }, fxSteam()],
    goldeggrice: ['riceBowl', { v: '#e08090', u: '#ffe880', a: '#fff4d8', b: '#ffd038', c: '#ff7050' }, (P) => {
      // 霞光金蛋飯：流霞粉金碗＋流心金霞太陽蛋覆頂
      P.e(12, 9.6, 6.2, 3.6, 'w');
      P.e(12, 9.2, 3.4, 2.8, 'b').d(10.4, 7.6, 'w', 1.6, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#ffe878', true)],
    thunderrice: ['riceBowl', { v: '#383044', u: '#ff7030', a: '#f8d888', b: '#ff5a20', c: '#80e8ff' }, (P) => {
      // 火鹽鳳卵飯：玄黑烈焰碗＋赤紅地心火鹽粒＋電光金蛋
      P.e(12, 9.4, 3.6, 2.8, 'y').d(7.4, 10.6, 'b', 2, 1.6).d(15.2, 10.8, 'b', 2, 1.6);
      P.l(8, 5, 10.6, 7.6, 'c', 1.1, true).l(16, 4.4, 14, 7.4, 'c', 1.1, true);
    }, fxGlint([[2, 1], [14, 2]], '#a0f0ff', true)],
    pilaf: ['pilaf', { v: '#b87a38', u: '#f0c860', a: '#e6a838', b: '#8a4420' }, (P) => {
      // 手抓飯：西域銅盤＋高堆金黃胡蘿蔔飯＋大塊烤羊肉與紅蘿蔔絲
      P.e(12, 9.6, 4, 2.6, 'b').e(8.6, 12.8, 2.6, 2, 'b');
      P.d(14.2, 12.2, 'Y', 2, 1.4).d(9.6, 14.4, 'Y', 2, 1.4).d(12, 6.4, 'g', 1.6, 1.4);
    }],
    jianbing: ['jianbing', { v: '#8a5a32', u: '#b8824e', a: '#e6b858', b: '#f4dc88' }, (P) => {
      // 煎餅：木盤上摺疊金黃煎餅＋脆薄脆＋綠蔥＋紅甜麵醬
      P.l(9.6, 10, 15, 11.4, 'R', 1.6, true);
      addScallion(P, [[8.8, 12.6], [13.2, 9.6], [14.6, 13.6]]);
    }],
    datecongee: ['congee', { v: '#d8c8b0', u: '#a85a48', a: '#f4e6d8' }, (P) => {
      // 紅棗粥：素陶碗＋乳白米粥＋三顆飽滿紅棗
      addDates(P, [[8.4, 11.4], [14.6, 11.6], [11.6, 10.2]]);
    }, fxSteam(), { spoon: true }],
    labacongee: ['congee', { v: '#7a3c2c', u: '#e0a848', a: '#8c4c3c' }, (P) => {
      // 臘八粥：朱褐陶碗＋濃稠棕紅八寶粥＋紅棗／蓮子／綠豆／桂圓
      P.d(7.4, 11, 'R', 2, 1.6).d(11, 10.4, 'w', 1.8, 1.6).d(14.4, 11.4, 'y', 1.8, 1.6).d(9.4, 12.4, 'g', 1.6, 1.4).d(13.2, 12.6, 'R', 1.8, 1.4);
    }, fxSteam()],
    crabcongee: ['congee', { v: '#3c5a74', u: '#8cb4d0', a: '#f4e4bc', c: '#e85028' }, (P) => {
      // 海鮮蟹粥：海藍砂碗＋金白蟹黃粥＋整隻橙紅大蟹趴碗口
      P.e(12, 9.6, 4.6, 2.8, 'c');
      P.l(7.6, 9, 4.6, 6.6, 'c', 1.8).l(16.4, 9, 19.4, 6.6, 'c', 1.8);
      P.d(9.6, 8.6, 'k', 1, 1).d(13.4, 8.6, 'k', 1, 1);
    }, fxSteam()],
    lampcongee: ['congee', { v: '#2e4664', u: '#70b8d8', a: '#e6f0f4', c: '#ffd860' }, (P) => {
      // 守燈人的海粥：深海藍碗＋銀白冰鱈魚片＋一盞暖金燈火光點
      P.e(8.6, 11.6, 3.2, 1.8, 's').e(14.6, 12, 2.8, 1.6, 'w');
      P.e(12, 8.4, 2, 2.2, 'c', true).d(11.4, 7.6, 'w', 1.2, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#ffe480', true)],

    // ==================== 炒菜 (23) ====================
    greens: ['stirPlate', { v: '#f0ece0', u: '#88b878', a: '#48a440', b: '#88d468' }, (P) => {
      // 清炒時蔬：白瓷盤＋翠綠交疊青菜葉＋白嫩菜梗
      P.e(8.4, 11.6, 3.6, 2.4, 'b').e(15.2, 11.8, 3.6, 2.4, 'a').e(12, 9.6, 4, 2.4, 'b');
      P.l(9, 13.6, 12.6, 12, 'w', 1.3, true).l(15.2, 14, 12.4, 12.2, 'w', 1.3, true);
    }],
    aiyeegg: ['omelet', { v: '#c8a878', u: '#886840', a: '#f0c844', b: '#6a9a40' }, (P) => {
      // 艾葉煎蛋：暖陶盤＋蓬鬆金黃煎蛋餅＋艾草翠葉碎
      P.d(7.4, 12, 'G', 2, 1.6).d(12.2, 11, 'g', 2.2, 1.6).d(15.4, 13.2, 'G', 2, 1.5).d(9.6, 14.6, 'g', 2, 1.4);
    }],
    friedshrimp: ['shrimpPlate', { v: '#f4eedc', u: '#c89048', a: '#f09428', c: '#d84220' }, (P) => {
      // 酥炸河蝦：酥金彎曲脆蝦＋橘紅蝦尾
      P.d(11.4, 9.4, 'g', 1.6, 1.4);
    }],
    teashrimp: ['shrimpPlate', { v: '#9cc4a8', u: '#e0f4e8', a: '#f8c8bc', c: '#f08a7c' }, (P) => {
      // 茶香蝦仁：青瓷盤＋粉白嫩蝦仁＋深翠龍井茶葉
      P.d(11.6, 10.6, 'G', 2, 1.4).d(7.4, 14.2, 'g', 2, 1.4).d(16.2, 14, 'G', 1.8, 1.4);
    }],
    phoenixshrimp: ['shrimpPlate', { v: '#2e2434', u: '#f0b840', a: '#ff5a1c', c: '#ffe050' }, (P) => {
      // 火鳳爆蝦：玄金仙盤＋烈焰火鳳大蝦＋燃燒火舌
      P.t(10, 8.6, 14, 8.6, 12, 3.4, 'c').t(6.4, 9.4, 9.4, 9.4, 7.6, 5.4, 'r');
    }, fxGlint([[1, 2], [14, 1]], '#ffe060', true)],
    mapo: ['tofuPlate', { v: '#f4ece0', u: '#c83a28', a: '#fbf6e8', b: '#c82e1c' }, (P) => {
      // 麻辣豆腐：深口紅油碗＋白嫩方豆腐塊＋花椒黑點與青蔥
      addTofuCubes(P, [[6.6, 10], [10.6, 9.2], [14.4, 10.2], [8.8, 12.2], [12.8, 12]]);
      P.d(10, 11.4, 'k', 1.2, 1.2).d(14, 12.4, 'k', 1.2, 1.2);
      addScallion(P, [[11.4, 9.8], [7.8, 12.6], [15.4, 11.2]]);
    }, fxSteam(), { bowl: true }],
    tofubox: ['tofuPlate', { v: '#5078a8', u: '#dce8f8', a: '#ebb844', b: '#c48628' }, (P) => {
      // 鍋塌豆腐：青花方盤＋三塊厚實金黃蛋衣方豆腐
      P.r(5.6, 11.2, 5.6, 4.4, 'a').r(12.2, 11.2, 5.6, 4.4, 'a').r(8.6, 8, 6.4, 4.4, 'a');
      P.d(6.8, 12.2, 'b', 3, 1.2).d(13.4, 12.2, 'b', 3, 1.2).d(10, 9.2, 'b', 3.4, 1.2);
    }, null, { sq: true }],
    hairytofu: ['tofuPlate', { v: '#5a504a', u: '#9a8c80', a: '#e6be68', b: '#945020' }, (P) => {
      // 虎皮毛豆腐：深石板方盤＋虎斑焦紋豆腐塊＋旁邊一小碟紅辣醬
      P.r(5.2, 9.4, 4.8, 5, 'a').r(10.8, 8.6, 4.8, 5.2, 'a');
      P.d(6.2, 10.6, 'b', 1.8, 1.4).d(7.4, 12.4, 'b', 1.6, 1.2).d(12, 10, 'b', 2, 1.4).d(13, 12, 'b', 1.6, 1.2);
      P.e(17.8, 13.6, 2.4, 2, 'r');
    }, null, { sq: true }],
    kungpao: ['stirPlate', { v: '#583834', u: '#d87848', a: '#e09838', b: '#c43420' }, (P) => {
      // 椒麻雞丁：深褐盤＋金棕雞丁＋翹出的彎紅乾辣椒段＋白花生仁
      P.r(7, 10.4, 3.4, 2.8, 'a').r(13.2, 10.2, 3.4, 2.8, 'a').r(10, 8.4, 3.6, 2.8, 'a');
      P.l(4.6, 8.6, 9.4, 11.4, 'r', 2).l(14.6, 11.4, 19.4, 8.4, 'r', 2);
      P.d(11.4, 12.6, 'w', 2, 1.6).d(8.4, 13.2, 'g', 1.8, 1.4).d(14.6, 13.2, 'w', 1.6, 1.4);
    }],
    spicychicken: ['stirPlate', { v: '#3a3030', u: '#7a5a40', a: '#d02a1e', b: '#e8a238' }, (P) => {
      // 辣子雞：黑鐵盤堆成山的鮮紅乾辣椒＋藏在紅椒間的金酥雞塊
      P.t(4.6, 14.4, 12, 5.6, 19.4, 14.4, 'a');
      P.e(9.4, 11.4, 2.4, 2, 'b').e(14.4, 12.2, 2.4, 2, 'b').e(12, 9, 2.2, 1.8, 'b');
      P.d(7.4, 12.8, 'R', 2, 1.4).d(15.6, 10.4, 'R', 2, 1.4).d(11.2, 13.6, 'w', 1.2, 1.2);
    }],
    donganchicken: ['slicedMeat', { v: '#8ab8a4', u: '#e0f4ec', a: '#f8e294', b: '#fff4c8' }, (P) => {
      // 赤霞子雞：青瓷橢圓盤＋嫩白金黃子雞條＋細紅椒絲與翠綠蔥絲
      P.l(6.4, 10.6, 11.6, 13.4, 'r', 1.2, true).l(13.2, 9.6, 17.6, 12.4, 'r', 1.2, true);
      P.l(9.6, 9.2, 14, 12.4, 'g', 1.2, true);
    }, null, { oval: true }],
    bigplate: ['ironSkillet', { v: '#486c98', u: '#d8e8f8', a: '#c85c28', b: '#f0cc60' }, (P) => {
      // 大盤雞：大青花盤＋寬白皮帶麵底＋紅亮雞塊＋金黃土豆＋翠綠青椒
      P.l(4.4, 14.8, 18.4, 14.8, 'w', 2.2, true);
      P.e(8.4, 11.6, 2.8, 2.2, 'a').e(14.2, 11.8, 2.8, 2.2, 'a').e(11.4, 9.4, 2.8, 2.2, 'b');
      P.d(6.8, 9.6, 'g', 2.4, 1.8).d(14.8, 9.4, 'r', 2.2, 1.8);
    }],
    twicepork: ['tofuPlate', { v: '#706050', u: '#c8b498', a: '#b83c1c', b: '#50b43c' }, (P) => {
      // 回鍋肉：方盤＋滿滿斜切鮮綠蒜苗與亮紅五花肉片交疊
      P.l(4.6, 15.6, 10.6, 9.2, 'b', 2.4).l(9.6, 16, 15.6, 9.2, 'b', 2.4).l(14.2, 15.6, 19.4, 10.4, 'b', 2.2);
      P.e(8.4, 12.4, 3, 2.2, 'a').e(14.6, 12.4, 3, 2.2, 'a').e(11.6, 9.8, 3, 2, 'a');
      P.d(11, 9.4, 'W', 1.6, 1.1);
    }, null, { sq: true }],
    chilipork: ['stirPlate', { v: '#f4f0e4', u: '#50a040', a: '#42a434', b: '#8c4424' }, (P) => {
      // 辣椒炒肉：白盤上亮翠綠長椒為主調＋炒香醬色肉片＋紅椒點
      P.l(5.6, 13.4, 11.6, 8.6, 'a', 2.6).l(11.4, 14, 18, 9.2, 'a', 2.6);
      P.e(9.4, 12.4, 3, 2.2, 'b').e(14.6, 11.8, 3, 2.2, 'b').e(11.6, 9.6, 2.6, 2, 'b');
      P.d(10, 10.8, 'r', 2, 1.5).d(15.6, 13, 'r', 2, 1.4);
    }],
    sweetsourpork: ['stirPlate', { v: '#5078a8', u: '#e0eeff', a: '#f0681c', b: '#ffaa38' }, (P) => {
      // 糖醋里脊：青花盤堆成金字塔的橘紅亮澤里脊條＋晶亮反光與白芝麻
      P.t(5.6, 15, 12, 4.8, 18.4, 15, 'a');
      P.l(7.6, 13.4, 13.4, 8.2, 'b', 2.4).l(10.6, 14.2, 16.4, 10.4, 'b', 2.2);
      P.d(10.6, 7.6, 'w', 1.6, 1.4).d(8.4, 11.4, 'w', 1.4, 1.2).d(14.4, 12.4, 'w', 1.4, 1.2);
    }],
    lizhipork: ['ballsPlate', { v: '#f4e8c4', u: '#c8a050', a: '#c82430' }, (P) => {
      // 荔枝肉：暖黃盤上三顆顆粒分明的深紅十字花刀荔枝球＋翠綠蔥點
      P.d(8, 12.2, 'R', 1.4, 1.4).d(15.2, 12.2, 'R', 1.4, 1.4).d(11.6, 9, 'R', 1.4, 1.4);
      P.e(6.4, 15.6, 2.4, 1.4, 'g').e(17.6, 15.6, 2.4, 1.4, 'g');
    }],
    couplesbeef: ['tofuPlate', { v: '#2e242c', u: '#d84030', a: '#8c2824', b: '#e04228' }, (P) => {
      // 夫妻肺片：黑漆紅邊方盤＋紅油浸薄切醬紅牛肉片＋白碎花生＋綠香菜
      P.r(5.4, 10.4, 13.2, 6, 'b', true);
      P.e(8.4, 12.4, 2.8, 2.4, 'a').e(12, 11.4, 2.8, 2.4, 'a').e(15.6, 12.4, 2.8, 2.4, 'a');
      P.d(8, 11.4, 'w', 1.4, 1.2).d(14.8, 11.6, 'w', 1.4, 1.2).d(11.2, 9.6, 'g', 2.2, 1.6);
    }, null, { sq: true }],
    chilibeef: ['ironSkillet', { v: '#2e2a30', u: '#984830', a: '#6c2418', b: '#f4c828' }, (P) => {
      // 小炒黃牛肉：炙熱黑鐵盤＋深醬色牛肉條＋鮮亮金黃泡椒
      P.l(6.4, 12.6, 10.6, 10.4, 'a', 2.6).l(11, 13.2, 15.6, 10.8, 'a', 2.6);
      P.d(7.4, 9.2, 'b', 2.8, 1.8).d(13.2, 9.4, 'b', 2.8, 1.8).d(10.6, 11.4, 'r', 2, 1.4);
    }, fxSteam('rgba(255,230,200,0.75)')],
    cuminbeef: ['stirPlate', { v: '#8c5a30', u: '#d09c58', a: '#76361c', b: '#d8a648' }, (P) => {
      // 孜然牛肉：木盤＋大塊焦香深褐牛肉＋滿滿金黃孜然粒＋白洋蔥圈
      P.r(6.4, 10.4, 4.4, 3.4, 'a').r(12.2, 10.2, 4.4, 3.4, 'a').r(9.2, 8.2, 4.6, 3.2, 'a');
      P.d(7.4, 11.2, 'b', 1.4, 1.4).d(10.6, 9.2, 'b', 1.6, 1.4).d(14, 11.4, 'b', 1.4, 1.4).d(11.6, 12.6, 'w', 1.4, 1.2);
    }],
    boiledfish: ['chiliBasin', { v: '#3a3440', u: '#e05030', a: '#f8f4e8', b: '#d02818' }, (P) => {
      // 水煮魚：深黑大盆滿溢火紅辣油＋雪白魚片捲＋青香菜葉
      P.e(8.4, 11.4, 3.2, 1.8, 'a').e(14.8, 11.8, 3.2, 1.8, 'a').e(11.6, 10, 3.2, 1.8, 'a');
      P.d(6.8, 12.6, 'k', 1.2, 1.2).d(15.4, 10, 'r', 2, 1.4).d(11.4, 8.6, 'g', 2.4, 1.6);
    }, fxSteam('rgba(255,220,190,0.75)')],
    sweetfish: ['wholeFish', { v: '#f4ece0', u: '#e0a840', a: '#ec4c20', b: '#ff9638' }, (P) => {
      // 糖醋魚（松鼠魚）：翹高的大魚尾＋橘紅亮酥刀花＋翠綠青豆
      P.t(15.6, 10.6, 21.4, 4.4, 21.4, 11.6, 'a');
      P.d(10, 10.6, 'y', 1.8, 1.4).d(13.4, 12.6, 'g', 1.6, 1.6).d(8.4, 13.6, 'g', 1.6, 1.6);
    }],
    dragongate: ['leapCarp', { v: '#385888', u: '#f4c848', a: '#f4a824', c: '#ff6424' }, (P) => {
      // 鯉躍龍門：躍起金鯉＋閃爍浪花與金光
      P.d(6.6, 16.6, 'w', 2.4, 1.2).d(15.4, 16.8, 'w', 2.4, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#ffe870', true)],
    starearstir: ['stirPlate', { v: '#2e3868', u: '#a8b8f8', a: '#d8e0ff', b: '#4a527a' }, (P) => {
      // 星藕炒雲耳：星夜藍盤＋帶孔星光藕片＋卷雲狀玉雲耳
      P.e(8.6, 11.4, 3.6, 2.8, 'a').d(7.4, 10.6, 'v', 1.1, 1.1).d(9.6, 11.6, 'v', 1.1, 1.1);
      P.e(15, 11.8, 3.4, 2.6, 'w').e(14.2, 10.2, 2.4, 2, 'w');
      P.e(11.6, 9, 2.8, 2.2, 'b').d(11.4, 12.8, 'y', 1.4, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#d8ecff', true)],

    // ==================== 茶酒 (16) ====================
    tea: ['teacup', { v: '#d8e4cc', u: '#6c9858', a: '#96c458' }, (P) => {
      // 清茶：淡青瓷杯＋翠綠清茶＋漂浮茶葉
      P.d(10.4, 9.2, 'G', 2.4, 1.1);
    }, fxSteam()],
    mintea: ['tallCup', { v: '#dcf0c4', u: '#a8c458', a: '#c8da70' }, (P) => {
      // 薄荷涼茶：高身琉璃杯＋淡黃綠的茶湯＋杯口鮮綠薄荷雙葉（跟大圖同色）
      P.e(15.8, 5, 3, 1.6, 'g').e(18.6, 7.2, 2.4, 1.6, 'g');
      P.d(8.6, 9.4, 'w', 1.4, 3.4);
    }],
    datetea: ['teacup', { v: '#f4eee0', u: '#b83c34', a: '#b42424' }, (P) => {
      // 紅棗茶：潔白紅邊瓷杯＋寶石紅棗茶＋浮面兩顆紅棗
      addDates(P, [[9.6, 9.4], [14.4, 9.6]]);
      P.d(7.4, 13, 'r', 2.2, 1.4);
    }, fxSteam()],
    leicha: ['mortarTea', { v: '#a86c3c', u: '#6a3e1c', a: '#669a42' }, (P) => {
      // 蓬海擂茶：陶擂鉢＋擂棍＋濃郁抹茶綠茶湯＋白米香與芝麻
      P.d(8.4, 11, 'w', 1.6, 1.3).d(12, 12, 'w', 1.6, 1.3).d(14.8, 10.8, 'k', 1.2, 1.2).d(10, 12.2, 'y', 1.4, 1.2);
    }],
    osmoolong: ['teapotSet', { v: '#9e5034', u: '#e8b850', a: '#e6a828' }, (P) => {
      // 桂花烏龍：紫砂茶壺＋琥珀茶杯＋金黃桂花飄香
      addOsmanthus(P, [[17.6, 15.2], [19.8, 15.4], [14.2, 7.4], [17.4, 6.4]]);
    }, fxSteam('rgba(255,244,200,0.8)', [11])],
    jinyintea: ['gaiwan', { v: '#90baa8', u: '#f0cc54', a: '#f4de68' }, (P) => {
      // 金銀花蜜茶：青瓷金邊蓋碗＋蜜金花茶＋黃白金銀花朵
      P.d(12.2, 10.6, 'w', 1.8, 1.4).d(14.8, 10.8, 'y', 1.8, 1.4);
    }, fxSteam()],
    springtea: ['teapotSet', { v: '#68b8d8', u: '#d8f4ff', a: '#80e8f8' }, (P) => {
      // 靈泉仙茗：天青玉壺配玉杯＋瑩藍靈泉茶光
      P.d(8, 13, 'w', 1.6, 2.2).d(18.6, 15.4, 'w', 1.4, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#b8f4ff', true)],
    cloudmingtea: ['teacup', { v: '#84b898', u: '#e8ffe8', a: '#b8f098' }, (P) => {
      // 雲頂仙茗：翡翠茶杯托在潔白仙雲之上
      P.e(6.4, 19.6, 4.2, 2.4, 'w').e(12, 20.6, 5.4, 2.2, 'w').e(17.6, 19.6, 4.2, 2.4, 'w');
    }, fxGlint([[2, 2], [14, 2]], '#e8ffd0', true)],
    shuiyuetea: ['teacup', { v: '#485c9c', u: '#dce4ff', a: '#9ab4f8' }, (P) => {
      // 水月清露茶：靛藍銀邊杯＋杯面一彎潔白明月倒影
      P.e(12, 9.6, 2.8, 2, 'w', true).e(13.4, 9.2, 2.2, 1.6, 'a', true);
    }, fxGlint([[1, 2], [14, 1]], '#e8f0ff', true)],
    warmwine: ['winePot', { v: '#ebe4d4', u: '#a47848', a: '#f4e8c0' }, (P) => {
      // 溫米酒：素白瓷執壺＋小杯乳白溫酒
      P.d(8, 13.6, 'w', 1.4, 2.4);
    }, fxSteam('rgba(255,255,255,0.75)', [11])],
    huangjiu: ['winePot', { v: '#a86c34', u: '#e8b448', a: '#d89024' }, (P) => {
      // 雲澤黃酒：古銅暖陶溫酒壺＋寬口陶碗金黃紹興酒
      P.e(18.6, 16.4, 3.2, 1.4, 'a', true).d(8, 14, 'y', 2, 1.6);
    }, fxSteam('rgba(255,244,200,0.75)', [11])],
    nuerhong: ['wineJar', { v: '#b47440', u: '#f0c448', c: '#d42c24' }, (P) => {
      // 女兒紅：經典大紅布封口＋金繩紅喜酒罈
      P.l(14.8, 8.8, 17.6, 11.4, 'c', 1.4);
    }],
    peachwine: ['winePot', { v: '#f8d0d8', u: '#e06884', a: '#f898b0' }, (P) => {
      // 桃花釀：粉釉細壺＋小杯桃紅酒＋一朵粉色五瓣桃花
      P.e(18.6, 7.6, 2.2, 2.2, 'p').d(18, 7, 'y', 1.2, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#ffd8e8')],
    moonwine: ['goblet', { v: '#e8b840', u: '#fff0a0', a: '#ffe058' }, (P) => {
      // 月桂仙釀：金質高腳玉爵＋璀璨金釀＋桂花瓣
      addOsmanthus(P, [[9.4, 7.4], [13.8, 7.6], [11.6, 4.4]]);
    }, fxGlint([[1, 2], [14, 1]], '#fff4a0', true)],
    huiguangwine: ['gourd', { v: '#e8a438', u: '#fff0a8', c: '#9458c8' }, (P) => {
      // 迴光果釀：金琥珀仙酒葫蘆＋紫紅仙繩＋迴光微芒
      P.l(14.6, 11.6, 17.6, 13.8, 'c', 1.3);
    }, fxGlint([[1, 2], [14, 1]], '#ffe898', true)],
    changpuwine: ['tallCup', { v: '#589852', u: '#386834', a: '#c8e484' }, (P) => {
      // 菖蒲酒：翠綠竹節酒筒＋斜插一片修長劍狀菖蒲葉
      P.l(13.6, 7.4, 19.6, 2.2, 'g', 2.2).l(15.6, 7.6, 20.6, 4.8, 'G', 1.4);
    }],

    // ==================== 點心 (13) ====================
    bun: ['steamerBuns', { v: '#c89858', u: '#e6be7c', a: '#f8f2e4' }, null, fxSteam()],
    vegbun: ['ballsPlate', { v: '#5484a4', u: '#dceeff', a: '#b8e094' }, (P) => {
      // 香菇菜包：青花瓷盤上三顆翠綠透餡菜包＋頂端香菇丁
      P.d(7.8, 11.4, 'n', 1.8, 1.4).d(15, 11.4, 'n', 1.8, 1.4).d(11.4, 8, 'n', 1.8, 1.4);
    }, fxSteam()],
    crabbun: ['steamerBuns', { v: '#9e3428', u: '#f0c448', a: '#f8dca0' }, (P) => {
      // 蟹黃湯包：紅漆金邊蒸籠＋滿滿橘紅蟹黃頂的小籠湯包
      P.e(8.4, 7.6, 2.2, 1.6, 'Y', true).e(15.6, 7.6, 2.2, 1.6, 'Y', true).e(12, 9.2, 2.4, 1.8, 'r', true);
    }, fxSteam(), { top: 'r' }],
    qingtuan: ['ballsPlate', { v: '#f0ece0', u: '#709860', a: '#489844' }, (P) => {
      // 艾草青團：碧綠荷葉上三顆油亮翡翠青團＋一抹紅豆餡露出
      P.d(11.4, 9.6, 'R', 2, 1.6);
    }, null, { leaf: true }],
    qiaoguo: ['flowerPastry', { v: '#7090c0', u: '#dce8f8', a: '#e8b24c', c: '#c87828' }, (P) => {
      // 七夕巧果：金黃酥脆花結巧果＋白芝麻點綴
      P.d(10, 8.6, 'w', 1.2, 1.2).d(14.4, 10.6, 'w', 1.2, 1.2).d(9.6, 13.4, 'w', 1.2, 1.2);
    }],
    peachcake: ['flowerPastry', { v: '#d8e8d8', u: '#78a878', a: '#f8a8b4', c: '#e85870' }, (P) => {
      // 蜜桃酥：粉嫩花瓣桃酥＋小綠葉
      P.e(6.4, 8, 2.4, 1.4, 'g').e(17.6, 8, 2.4, 1.4, 'g');
    }, fxGlint([[1, 2], [14, 1]], '#ffd8e0')],
    hargow: ['dumplings', { v: '#c89658', u: '#e8c07c', a: '#f8f2f0', b: '#f4a498' }, null, fxSteam(), { steamer: true }],
    dragondumpling: ['dumplings', { v: '#9e6c38', u: '#f8d050', a: '#ffe4a8', b: '#ff9638' }, (P) => {
      // 龍鬚仙蝦餃：金光蝦餃伸出閃亮金色龍鬚
      P.l(4.4, 11.4, 2, 8.2, 'y', 1.1).l(19.6, 11.8, 22, 8.6, 'y', 1.1);
    }, fxGlint([[1, 2], [14, 1]], '#ffe878', true)],
    kelpdumpling: ['dumplings', { v: '#487888', u: '#b8e8ec', a: '#78c89c', b: '#3e8868' }, (P) => {
      // 龍涎海藻餃：海青盤上翡翠海藻餃＋橘粉蝦露尾
      P.d(7.4, 12.2, 'p', 1.8, 1.3).d(14.8, 12.6, 'p', 1.8, 1.3);
    }, fxGlint([[1, 2], [14, 1]], '#b0ffe4')],
    mooncake: ['mooncake', { a: '#d48c38', b: '#ebb460' }],
    zongzi: ['zongzi', { v: '#e8dec8', a: '#4c8e3c', c: '#e8d498' }],
    naan: ['naan', { a: '#d89844', b: '#f0c474' }],
    pearlball: ['ballsPlate', { v: '#345884', u: '#90d0ec', a: '#eef6fa' }, (P) => {
      // 海眼明珠丸：海藍貝殼盤上三顆瑩白發光珍珠丸
      P.d(8.4, 12.4, 's', 1.6, 1.4).d(15.6, 12.4, 's', 1.6, 1.4).d(12, 9, 'e', 1.6, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#d8f8ff', true)],

    // ==================== 蒸燉 (29) ====================
    eggcustard: ['congee', { v: '#b47444', u: '#e8c088', a: '#f8d044' }, (P) => {
      // 蒸水蛋：暖陶蒸盅＋鏡面嫩黃水蛋＋白瓷匙＋一點綠蔥
      P.d(8.4, 11.4, 'h', 3, 1.2);
      addScallion(P, [[11.6, 11.6]]);
    }, fxSteam(), { spoon: true }],
    thundercustard: ['custard', { v: '#3a3458', u: '#f4c848', a: '#ffe050', c: '#70e8ff' }, (P) => {
      // 鳳卵雷蒸蛋：紫金雷紋碗＋金蛋面粉蝦＋閃電電弧
      addShrimp(P, 12, 11.2, 'r');
      P.l(7, 4.4, 10, 7.4, 'c', 1.3).l(10, 7.4, 8.6, 9, 'c', 1.3);
      P.l(16.6, 4.6, 14.4, 7.6, 'c', 1.3);
    }, fxGlint([[1, 2], [14, 1]], '#a0f4ff', true)],
    pepperchicken: ['soupBowl', { v: '#88b8a4', u: '#e0f4ec', a: '#f6e4b8', b: '#dc321e' }, (P) => {
      // 口水雞：青瓷深碗盛滿鮮紅辣油＋雪白嫩雞塊與白芝麻青蔥
      P.e(8.6, 10.8, 3.2, 2.2, 'a').e(14.8, 10.8, 3.2, 2.2, 'a').e(11.6, 9.2, 3.4, 2, 'a');
      P.d(10.6, 8.6, 'g', 2, 1.4).d(8, 10.6, 'w', 1.2, 1.2).d(14.4, 10.6, 'w', 1.2, 1.2);
    }],
    braised: ['soupBowl', { v: '#5074a4', u: '#dceaff', a: '#a43018', b: '#782210' }, (P) => {
      // 紅燒肉：青花碗盛滿四塊油亮焦紅帶肥層的紅燒肉＋青菜葉
      P.r(6.2, 8.6, 4.4, 3.6, 'a').r(6.2, 8.6, 4.4, 1.3, 'h', true);
      P.r(12.6, 8.8, 4.4, 3.6, 'a').r(12.6, 8.8, 4.4, 1.3, 'h', true);
      P.r(9.4, 6.4, 4.8, 3.4, 'a').r(9.4, 6.4, 4.8, 1.2, 'h', true);
      P.e(5.4, 11.4, 2.4, 1.6, 'g').e(18.6, 11.4, 2.4, 1.6, 'g');
    }, fxSteam()],
    dongpo: ['porkSquare', { v: '#486c64', u: '#d4e8dc', a: '#8c2814', b: '#b83c1c' }, (P) => {
      // 醉墨燜肉（東坡肉）：青瓷方盤＋整塊高厚稻草十字紮繩肉
      P.d(7.4, 7.6, 'w', 2.6, 1.2);
    }, fxSteam(), { string: true }],
    bamboopork: ['tofuPlate', { v: '#9e6c44', u: '#e0bc84', a: '#9e3a1c', b: '#f0d874' }, (P) => {
      // 春筍燒肉：方盤上高聳嫩黃春筍尖與焦紅燒肉並排
      P.r(5.4, 10.4, 5.4, 4.4, 'a').d(6.4, 11.2, 'h', 2.6, 1.2);
      addBamboo(P, 14.4, 11); addBamboo(P, 11.8, 12.2);
    }, fxSteam(), { sq: true }],
    laweimix: ['steamerBuns', { v: '#c49454', u: '#e8c480', a: '#c4342c' }, (P) => {
      // 臘味合蒸：竹蒸籠裡紅白斜切廣式臘腸與金黃臘肉
      P.r(4.4, 7.4, 15.2, 5.4, '.');
      P.e(8.2, 11.2, 3.2, 2.2, 'a').d(7.4, 10.6, 'w', 1.4, 1.2);
      P.e(12, 10.6, 3.2, 2.2, 'n').d(11.2, 10.2, 'y', 1.6, 1.1);
      P.e(15.8, 11.2, 3.2, 2.2, 'a').d(15, 10.6, 'w', 1.4, 1.2);
    }, fxSteam()],
    fishhead: ['fishHead', { v: '#f4f0e8', u: '#8898b0', a: '#c8ced4', b: '#e03020' }, (P) => {
      // 剁椒魚頭：大白盤剖開魚頭＋滿滿鮮紅剁椒覆蓋＋綠蔥
      P.e(12.4, 10.2, 5.2, 2.4, 'r').d(9.6, 12.6, 'r', 3.4, 1.8);
      addScallion(P, [[10.4, 9.4], [14.4, 10.4], [12.4, 11.8]]);
    }, fxSteam()],
    steamfish: ['wholeFish', { v: '#84b09c', u: '#dceee4', a: '#d4dcd8', b: '#a8b8b4' }, (P) => {
      // 清蒸鮮魚：青瓷魚盤＋銀白蒸魚＋翠綠蔥絲與紅椒點
      P.l(8.4, 10.6, 15.6, 10.6, 'g', 1.3, true).l(9.4, 12.2, 14.8, 12.2, 'g', 1.1, true);
      P.d(12, 11.2, 'r', 1.4, 1.2);
    }, fxSteam()],
    westlakefish: ['wholeFish', { v: '#f4f0e4', u: '#5078a8', a: '#a85428', b: '#783214' }, (P) => {
      // 雲澤醋魚：青花長盤＋深琥珀油亮糖醋汁全魚
      P.d(9.4, 10.6, 'w', 3.4, 1.1).l(7.4, 14.2, 15.6, 14.2, 'b', 1.4, true);
    }, fxSteam()],
    icecodsteam: ['tofuPlate', { v: '#5898d4', u: '#d8f4ff', a: '#eef8ff', b: '#94dcf8' }, (P) => {
      // 冰鱈清蒸：冰藍方盤＋厚切雪白冰鱈魚排＋冰藍紋路與點綴蔥
      P.e(12, 12.6, 6.4, 3.8, 'a').l(8.4, 11.6, 15.6, 11.6, 'b', 1.2, true).l(9, 13.8, 15, 13.8, 'b', 1.1, true);
      P.d(11.2, 9.6, 'g', 2, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#c8f4ff', true), { sq: true }],
    tianmafish: ['clayPot', { v: '#7a6858', u: '#c8b89c', a: '#c4cad0', b: '#e4d4b0' }, (P) => {
      // 天麻燉魚頭：藥膳灰褐砂鍋＋銀灰魚頭＋淡黃天麻藥片＋香菇
      P.e(9.4, 9.6, 3.6, 2.4, 'a').d(7.4, 9, 'k', 1.1, 1.1);
      P.e(15.2, 9.8, 2.6, 1.8, 'W').d(14.8, 9.4, 'n', 1.2, 1.2);
      addMushroom(P, 12.4, 11.4, 'N');
    }, fxSteam()],
    lotusleaf: ['lotusWrap', { v: '#c89858', a: '#f0cc78', b: '#c48640', c: '#7a4824' }, null, fxSteam()],
    saltduck: ['slicedMeat', { v: '#e8eff4', u: '#7090b4', a: '#f0e4cc', b: '#e0c8a4' }, (P) => {
      // 鹽水鴨：青白長盤＋白潤細嫩鹽水鴨片＋桂葉蔥綠點
      addScallion(P, [[5.4, 14.4], [17.4, 14.2]]);
    }, null, { oval: true }],
    dezhouchicken: ['wholeBird', { v: '#f0e6d0', u: '#c88038', a: '#c47428' }, (P) => {
      // 鼎嶽扒雞：金邊盤＋油潤金紅整隻扒雞＋生菜綠邊
      P.e(5.4, 15.8, 2.4, 1.4, 'g').e(18.6, 15.8, 2.4, 1.4, 'g');
    }, fxSteam()],
    drunkchicken: ['slicedMeat', { v: '#8ab4a0', u: '#dceee4', a: '#f4dc98', b: '#fff4cc' }, (P) => {
      // 醉雞：青瓷盤＋黃潤酒浸雞卷＋幾顆鮮紅枸杞
      P.d(8, 10.6, 'r', 1.5, 1.4).d(12, 12.4, 'r', 1.5, 1.4).d(15.4, 10.8, 'r', 1.5, 1.4);
    }],
    redwinechicken: ['soupBowl', { v: '#f4eee2', u: '#c83428', a: '#c82c24', b: '#e84834' }, (P) => {
      // 紅糟雞：紅邊白瓷碗＋鮮紅油亮紅糟雞塊＋深紅棗與綠蔥
      P.e(9, 10.4, 3.4, 2.4, 'a').e(14.8, 10.6, 3.4, 2.4, 'a');
      addDates(P, [[12, 11.8]]);
      P.d(8.2, 9.2, 'w', 1.4, 1.2);
    }, fxSteam()],
    dangguiduck: ['soupBowl', { v: '#3c302c', u: '#c48c44', a: '#6c3418', b: '#4a2414' }, (P) => {
      // 當歸鴨：烏黑藥膳碗＋斜伸出碗口的大隻醬鴨腿＋金黃當歸片
      P.e(10.6, 10, 4.4, 2.8, 'a').l(13.8, 9, 19.6, 4.8, 'w', 2);
      P.e(15.6, 11.4, 2.6, 1.5, 'y').d(15, 11, 'N', 1.1, 1.1);
    }, fxSteam()],
    lionhead: ['lionHead', { v: '#5882b0', u: '#dceaff', a: '#d49e6c', b: '#e8dfc0' }, null, fxSteam()],
    braisedbeef: ['slicedMeat', { v: '#845630', u: '#5a361a', a: '#6c2c1c', b: '#a86c52' }, (P) => {
      // 醬牛肉：木板上深褐醬牛肉切片＋淡色牛筋紋與香菜
      addScallion(P, [[5.4, 10.2], [17.4, 10.4]]);
    }, null, { board: true }],
    hundredtofu: ['tofuPlate', { v: '#7cb09c', u: '#e0f4ec', a: '#f8f4e8', b: '#f49088' }, (P) => {
      // 百花豆腐：青瓷方盤＋雪白豆腐塊上擠滿粉紅蝦膠花與金黃蛋心
      P.r(6.2, 9.4, 11.6, 6, 'a');
      for (const x of [8.6, 12, 15.4]) { P.e(x, 9.2, 2, 1.8, 'b').d(x - 0.6, 8.6, 'y', 1.2, 1.2); }
      P.d(6.8, 13.4, 'g', 1.6, 1.3).d(15.6, 13.4, 'g', 1.6, 1.3);
    }, null, { sq: true }],
    springtofu: ['feast', { v: '#68b4dc', u: '#dcf6ff', a: '#f4fbff', b: '#94e4ff' }, (P) => {
      // 靈泉豆腐：冰藍仙座托起晶瑩剔透水靈白豆腐
      P.r(7.6, 6.4, 8.8, 6.8, 'a').r(7.6, 6.4, 8.8, 2.2, 'w', true);
      P.l(5.4, 13.4, 18.6, 13.4, 'b', 1.2, true).d(11.4, 8.6, 'b', 1.6, 1.6);
    }, fxGlint([[1, 2], [14, 1]], '#c8f6ff', true)],
    hambamboo: ['clayPot', { v: '#e8e2d4', u: '#b85040', a: '#e66c64', b: '#f0e2b8' }, (P) => {
      // 火腿燉鮮筍：白瓷燉鍋＋鮮紅金華火腿片＋嫩黃鮮筍尖
      P.r(6.6, 9, 4.4, 3.2, 'a').d(7.4, 9.8, 'w', 2.6, 1);
      addBamboo(P, 14.8, 9.4);
    }, fxSteam()],
    yipinguo: ['clayPot', { v: '#4a4448', u: '#d49a40', a: '#e6b850', b: '#c87838' }, (P) => {
      // 蒼嶺一品鍋：黑鐵鑲金大鍋＋層層疊疊蛋餃／火腿／豆腐／春筍
      P.r(6, 8.6, 3.6, 2.6, 'w').r(10.2, 8.2, 3.6, 2.8, 'r').r(14.4, 8.6, 3.6, 2.6, 'y');
      P.e(12, 6.2, 4.4, 2, 'a');
    }, fxSteam()],
    lingzhichicken: ['clayPot', { v: '#683a2c', u: '#d89840', a: '#e6b868', b: '#9e5428' }, (P) => {
      // 靈芝燉雞：紫砂煲＋整朵扇形紅褐仙芝與嫩雞肉
      addLingzhi(P, 12, 7.6, 'R', 'y');
      P.e(7.4, 11.4, 2.4, 1.6, 'a').e(16.6, 11.4, 2.4, 1.6, 'a');
    }, fxCombo(fxSteam(), fxGlint([[14, 1]], '#ffe490'))],
    jadeshroomstew: ['clayPot', { v: '#dcece4', u: '#48b88c', a: '#e8f4dc', b: '#b8e8c8' }, (P) => {
      // 玉髓仙芝燉：白玉仙煲＋翠綠發光玉髓靈芝＋嫩雞人參
      addLingzhi(P, 12, 7.4, 'g', 'e');
      P.d(7.6, 11, 'W', 2.4, 1.6).d(15, 11, 'y', 2, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#b8ffdc', true)],
    hundredbirds: ['feast', { v: '#d89a2c', u: '#fff098', a: '#e87824', b: '#ffd048' }, (P) => {
      // 百鳥朝鳳：御膳金盤＋昂首金鳳皇主菜＋展翅彩羽
      P.e(12, 10.6, 5.2, 3.6, 'a').e(8.6, 6.2, 2.4, 2.2, 'b');
      P.l(8.8, 7.6, 10.4, 10, 'a', 2.2).t(5.4, 6.4, 7.4, 5.4, 7.4, 7.2, 'r');
      P.t(15.6, 10.4, 20.6, 5.4, 19.6, 12.2, 'b').t(15.6, 11.2, 21.4, 8.8, 19, 13.8, 'r');
    }, fxGlint([[1, 2], [14, 1]], '#fff498', true)],
    samsarafeast: ['feast', { v: '#584478', u: '#f8c8dc', a: '#ff9cb8', b: '#84d8d8' }, (P) => {
      // 輪迴宴：紫金輪迴仙盤＋四方四色仙珍環繞太極中心
      P.e(8.6, 10, 3, 2.4, 'a').e(15.4, 10, 3, 2.4, 'b').e(12, 7.4, 2.8, 2.2, 'e').e(12, 12.2, 2.8, 2.2, 'w');
      P.d(11.4, 9.4, 'y', 1.6, 1.6);
    }, fxGlint([[1, 2], [14, 1], [14, 14]], '#ffe0f4', true)],
    wushifeast: ['feast', { v: '#c89834', u: '#fff4a8', a: '#ffe068', b: '#88d8ff' }, (P) => {
      // 無始宴：上古青銅金鼎＋星蓮雷卵雲耳綻放金色天光
      P.r(4.6, 8.4, 2.2, 4.4, 'v').r(17.2, 8.4, 2.2, 4.4, 'v');
      P.e(12, 9.8, 5.4, 3.4, 'a').e(8.6, 8.4, 2.2, 2, 'b').e(15.4, 8.4, 2.2, 2, 'w');
      star4(P, 12, 5.4, 3.4, 'e');
    }, fxGlint([[1, 2], [14, 1], [2, 13]], '#fff8b0', true)],

    // ==================== 湯羹 (27) ====================
    tofusoup: ['soupBowl', { v: '#5482b4', u: '#dceaff', a: '#fbf6e8', b: '#f0d878' }, (P) => {
      // 蛋花豆腐羹：青花碗＋金黃蛋花絲＋白嫩方豆腐丁
      addTofuCubes(P, [[7.4, 10.6], [13.4, 10.8]]);
      P.l(9.6, 12.4, 13.2, 11.4, 'y', 1.4, true).d(11, 10, 'g', 1.5, 1.3);
    }, fxSteam()],
    radishsoup: ['soupBowl', { v: '#9e7c5c', u: '#e8dac8', a: '#f4f0e4', b: '#dfcfa8' }, (P) => {
      // 蘿蔔排骨湯：素陶碗＋大塊半透明白蘿蔔＋翹出的排骨肉塊
      P.r(6.6, 9.8, 3.6, 3, 'a');
      P.e(14, 10.4, 3.4, 2.2, 'n').l(16, 9.4, 18.6, 7, 'w', 1.7);
      addScallion(P, [[10.6, 12]]);
    }, fxSteam()],
    homesoup: ['congee', { v: '#c8a880', u: '#84603c', a: '#f0e4bc' }, (P) => {
      // 思鄉清湯：溫暖樸實米褐陶碗＋大塊白蘿蔔＋香菇與木湯匙
      P.e(8.6, 11.4, 2.8, 1.8, 'w');
      addMushroom(P, 12.6, 10.4, 'n');
    }, fxSteam(), { spoon: true }],
    slowsoup: ['tallPot', { v: '#a86438', u: '#e4b068', a: '#e898a0', b: '#c48640' }, (P) => {
      // 老火靚湯：廣式高身陶燉盅＋探出的蓮藕片與紅棗
      P.e(9.6, 7.6, 2.6, 2, 'a').d(9.2, 7.2, 'w', 1.2, 1.2);
      addDates(P, [[14.4, 7.8]]);
    }, fxSteam('rgba(255,255,255,0.8)', [6, 10])],
    boiledsilk: ['soupBowl', { v: '#e8e4d8', u: '#5a82a4', a: '#fbf8ee', b: '#e8dcb4' }, (P) => {
      // 大煮乾絲：揚州白瓷碗＋高高堆起的雪白細乾絲＋紅火腿絲與粉蝦
      P.e(12, 9.8, 5.2, 3.4, 'a');
      P.l(8.4, 9.6, 15.6, 9.6, 'W', 0.8, true).l(9, 11.4, 15, 11.4, 'W', 0.8, true);
      P.d(10.2, 8.2, 'r', 2.4, 1.2).d(13.2, 9.4, 'p', 2, 1.4).d(8.6, 11.2, 'g', 1.6, 1.2);
    }, fxSteam()],
    muttonsoup: ['soupBowl', { v: '#5e5650', u: '#c8bca8', a: '#b88a68', b: '#f8f4e8' }, (P) => {
      // 羊肉湯：北地粗陶大碗＋濃白奶湯＋羊肉片＋滿滿翠綠香菜
      P.e(8.6, 11.2, 2.8, 1.8, 'a').e(14.8, 11.4, 2.8, 1.8, 'a');
      P.e(11.6, 10.2, 2.6, 1.8, 'g').d(7.4, 10.2, 'g', 1.6, 1.4).d(15.6, 10.4, 'g', 1.6, 1.4);
    }, fxSteam()],
    eightsoup: ['soupBowl', { v: '#b43428', u: '#f0c448', a: '#f4c050', b: '#d89838' }, (P) => {
      // 八寶珍湯：紅底金邊富貴碗＋滿碗紅黃綠白八珍食材
      addMushroom(P, 8.4, 10.4, 'n');
      addShrimp(P, 15.2, 10.6, 'r');
      addBamboo(P, 12, 9.8);
      P.d(11.2, 12.2, 'g', 1.8, 1.4).d(8, 12.2, 'w', 1.6, 1.4);
    }, fxSteam()],
    fishball: ['soupBowl', { v: '#4c9484', u: '#d0f4e8', a: '#fbfbf4', b: '#b8dcb8' }, (P) => {
      // 桃溪魚丸湯：青翠湯碗清湯＋三顆分明雪白魚丸＋鮮綠芹菜珠
      P.e(7.4, 11.4, 2.4, 2.4, 'a').e(16.6, 11.4, 2.4, 2.4, 'a').e(12, 8.6, 2.6, 2.4, 'a');
      addScallion(P, [[10.4, 12.2], [13.4, 11.8]]);
    }, fxSteam()],
    fotiaoqiang: ['tallPot', { v: '#8c4424', u: '#f4c444', a: '#f0a838', b: '#b86820' }, (P) => {
      // 佛跳牆：御膳金箍紹興壇煲＋冒頂珍饈（海參／鮑魚／香菇）＋金芒
      P.e(12, 7.6, 4.6, 2.4, 'a').d(9.6, 6.4, 'n', 2.4, 1.8).d(13.2, 6.8, 'r', 2, 1.6);
      P.r(7.6, 10.4, 8.8, 1.6, 'r', true);
    }, fxCombo(fxSteam('rgba(255,244,200,0.85)', [6, 10]), fxGlint([[1, 2], [14, 1]], '#ffe878', true))],
    yanduxian: ['clayPot', { v: '#c4a074', u: '#8a643c', a: '#e87870', b: '#f4eedc' }, (P) => {
      // 醃篤鮮：土黃砂鍋＋奶白濃湯＋粉紅火腿＋鮮肉＋翠綠青菜與嫩筍
      P.r(6.6, 9.4, 3.6, 2.6, 'a');
      addBamboo(P, 12.4, 9.4);
      P.e(16.2, 10.4, 2.4, 1.8, 'g');
    }, fxSteam()],
    bamboosoup: ['soupBowl', { v: '#488850', u: '#d8f4d0', a: '#f0dc78', b: '#a8d484' }, (P) => {
      // 筍菇清湯：翠綠青瓷碗＋探出碗口的高尖春筍＋深褐香菇
      P.t(9.4, 4.6, 6.2, 12.2, 12.6, 12.2, 'a').l(7.6, 9.6, 11.2, 9.6, 'n', 0.8, true);
      addMushroom(P, 15.6, 10.4, 'N');
    }, fxSteam()],
    chickensoup: ['clayPot', { v: '#b46e38', u: '#e8b874', a: '#e8b860', b: '#e8be50' }, (P) => {
      // 香菇雞湯：暖橘陶鍋＋金黃雞湯＋翹出的雞腿與大香菇傘
      P.e(9, 9.6, 3.4, 2.2, 'a').l(6.4, 8.6, 4.6, 6.8, 'w', 1.5);
      addMushroom(P, 15, 9.8, 'N');
    }, fxSteam()],
    fishtofu: ['clayPot', { v: '#584840', u: '#a89480', a: '#b8c4cc', b: '#eef0e4' }, (P) => {
      // 魚頭豆腐煲：深褐砂鍋＋乳白濃湯＋探頭魚首＋雪白豆腐塊
      P.e(9.4, 9.4, 3.8, 2.6, 'a').d(7.4, 8.8, 'k', 1.2, 1.2);
      addTofuCubes(P, [[13.2, 9.6], [10.4, 11.4]]);
    }, fxSteam()],
    huangqichicken: ['clayPot', { v: '#d4ccb4', u: '#5c9460', a: '#e4b868', b: '#e8c45c' }, (P) => {
      // 黃耆燉雞：白瓷青邊藥煲＋雞肉＋斜片淡黃黃耆藥片＋紅棗
      P.e(8.6, 10, 3, 2, 'a');
      P.e(13.6, 9.6, 3.2, 1.5, 'W').e(14.8, 11.4, 2.8, 1.4, 'W');
      addDates(P, [[11, 11.6]]);
    }, fxSteam()],
    shouwupork: ['tallPot', { v: '#482c40', u: '#b888a8', a: '#8c543c', b: '#2c1820' }, (P) => {
      // 首烏排骨湯：紫黑高身藥罐＋烏黑首烏湯＋白骨排骨＋鮮紅棗
      P.e(9.6, 7.6, 2.4, 1.8, 'a').l(7.8, 6.6, 5.4, 4.4, 'w', 1.6);
      addDates(P, [[14.4, 7.6]]);
    }, fxSteam('rgba(255,255,255,0.75)', [6, 10])],
    shiquan: ['tallPot', { v: '#6c2420', u: '#e8b840', a: '#f0d898', b: '#4a2614' }, (P) => {
      // 十全大補湯：紅漆鑲金藥鼎煲＋深褐藥湯＋人參鬚與紅棗
      addGinseng(P, 11.4, 6.8);
      addDates(P, [[15.2, 8.4]]);
    }, fxCombo(fxSteam(), fxGlint([[14, 1]], '#ffe480'))],
    ginsengchicken: ['soupBowl', { v: '#f0ece0', u: '#c89844', a: '#e8c070', b: '#ebd080' }, (P) => {
      // 人參燉雞：御用金邊白瓷大碗＋整支分叉人參橫臥金湯
      addGinseng(P, 11.8, 9.6);
      P.e(7.4, 11.6, 2.4, 1.6, 'a').d(15.6, 11.2, 'r', 1.6, 1.4);
    }, fxCombo(fxSteam(), fxGlint([[14, 1]], '#ffe888'))],
    goldcarpsoup: ['soupBowl', { v: '#488c78', u: '#f4d050', a: '#f4b420', b: '#f4d468' }, (P) => {
      // 金鯉羹：翡翠玉碗＋耀眼金鯉鰭尾破湯而出＋白豆腐丁
      P.t(8.4, 11.2, 13.6, 11.2, 12.2, 5.4, 'a').t(13.4, 10.6, 17.6, 8, 16.6, 12, 'Y');
      addTofuCubes(P, [[7, 11.2]]);
    }, fxGlint([[1, 2], [14, 1]], '#ffe870', true)],
    cloudfeast: ['soupBowl', { v: '#e8dec8', u: '#f0c450', a: '#fff6d8', b: '#f4dca0' }, (P) => {
      // 雲霧八珍：仙雲繚繞的八珍碗＋紅靈芝＋白雪蓮
      addLingzhi(P, 9, 9.4, 'R', 'y');
      addLotusPetal(P, 15.2, 10.2, 'w');
      P.e(5.4, 19.6, 4.2, 2.2, 'w').e(18.6, 19.6, 4.2, 2.2, 'w');
    }, fxGlint([[1, 2], [14, 1]], '#fff4b0', true)],
    moondewsoup: ['soupBowl', { v: '#384c8c', u: '#c8d8ff', a: '#f4f8ff', b: '#94b8f8' }, (P) => {
      // 瑤池月露羹：深靛月華碗＋銀藍月露＋一朵盛放雪蓮
      addLotusPetal(P, 12, 9.6, 'a');
    }, fxGlint([[1, 2], [14, 1]], '#dcecff', true)],
    xiafeast: ['feast', { v: '#e06878', u: '#ffe498', a: '#ff98b0', b: '#68d4a4' }, (P) => {
      // 流霞仙宴：晚霞粉金仙座＋流霞蟠桃＋翡翠玉髓芝＋金龍蝦
      P.e(8.4, 10, 3.2, 2.8, 'a').d(6.8, 7.6, 'g', 2, 1.4);
      addLingzhi(P, 15.2, 8.8, 'b', 'e');
      P.e(12, 12.2, 2.8, 1.8, 'y');
    }, fxGlint([[1, 2], [14, 1]], '#ffe8b0', true)],
    guibeisoup: ['soupBowl', { v: '#2e6870', u: '#98ece4', a: '#385868', b: '#94ece0' }, (P) => {
      // 玄貝清湯：碧海青碗＋張開的玄色深海巨貝露出一顆璀璨白明珠
      P.e(12, 10.6, 4.8, 2.4, 'a').t(7.4, 10.4, 16.6, 10.4, 12, 5.4, 'a');
      P.e(12, 9.6, 2.2, 2.2, 'w').d(11.2, 8.6, 'e', 1.2, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#c0fff8', true)],
    tidefeast: ['feast', { v: '#285884', u: '#88e8e0', a: '#e85838', b: '#54b888' }, (P) => {
      // 歸墟潮宴：深藍潮汐盛宴盤＋赤紅蟹螯＋翠綠海藻＋雪白玄貝珠
      P.e(8.4, 9.8, 3, 2.4, 'a').l(6.4, 8.6, 4.4, 6, 'a', 1.8);
      P.l(14.6, 12.4, 17.6, 7.4, 'b', 2.2).l(16.6, 12.6, 19.4, 8.8, 'b', 1.8);
      P.e(12, 11.4, 2.6, 2.2, 'w');
    }, fxGlint([[1, 2], [14, 1]], '#a8f4ff', true)],
    regretsoup: ['soupBowl', { v: '#684898', u: '#e8d4ff', a: '#f0e8ff', b: '#b894f0' }, (P) => {
      // 千悔忘憂羹：紫晶仙碗＋夢幻紫湯＋鏡花瓣與一滴金色迴光露
      addLotusPetal(P, 9.6, 10.2, 'a');
      P.e(15.6, 10.4, 2.2, 2.2, 'y').t(14, 9.6, 17.2, 9.6, 15.6, 6.4, 'y');
    }, fxGlint([[1, 2], [14, 1]], '#f0dcff', true)],
    cloudearsoup: ['soupBowl', { v: '#2c446c', u: '#a8d0f8', a: '#ffffff', b: '#5c84b8' }, (P) => {
      // 雲耳豆腐羹：深海藍碗襯托純白卷雲木耳＋方豆腐
      P.e(8.8, 10.2, 3, 2.4, 'a').e(12, 8.8, 3.2, 2.4, 'a').e(15, 10.4, 2.6, 2, 'a');
      addTofuCubes(P, [[10.6, 11.4]], 'W');
    }, fxGlint([[14, 1]], '#e8f8ff')],
    nichangsoup: ['feast', { v: '#b468a8', u: '#ffe0f8', a: '#ffb4e0', b: '#a8d8ff' }, (P) => {
      // 霓裳羽衣羹：霓虹粉紫羽衣仙碗＋飄逸彩帶般雙羽瓣
      P.t(12, 11.6, 4.4, 5.4, 9.4, 9.6, 'a').t(12, 11.6, 19.6, 5.4, 14.6, 9.6, 'b');
      P.e(12, 10.4, 3.2, 2.4, 'w').d(11.4, 9.6, 'y', 1.4, 1.4);
    }, fxGlint([[1, 2], [14, 1], [1, 13]], '#ffe0ff', true)],
    qixingsoup: ['soupBowl', { v: '#2c7870', u: '#98f8d8', a: '#70e8b8', b: '#48b898' }, (P) => {
      // 七星仙草羹：翡翠仙碗＋靈翠湯面閃耀北斗七星光點
      for (const [x, y] of [[6.8, 11.4], [8.8, 10.4], [10.8, 10.4], [12.4, 11.4], [14.4, 11.8], [16.2, 10.4], [14.6, 9.2]]) {
        P.d(x, y, 'e', 1.3, 1.3);
      }
    }, fxGlint([[1, 2], [14, 1]], '#b8ffea', true)],

    // ==================== 甜品 (16) ====================
    ricecake: ['cake', { v: '#84a4c4', u: '#e0eef8', a: '#f8eef2', b: '#f0b8c8' }, (P) => {
      // 甜米糕：淡粉白切塊米糕＋兩點紅糖桂花點
      P.d(8.4, 11, 'p', 1.6, 1.4).d(14.4, 8.8, 'p', 1.6, 1.4);
    }],
    chongyangcake: ['cake', { v: '#b86c40', u: '#f0d098', a: '#e8b894', b: '#a84438' }, (P) => {
      // 重陽花糕：夾紅棗餡雙層重陽糕＋插著一面小紅彩旗！
      P.l(14.8, 7.6, 14.8, 2.4, 'n', 1).t(15.2, 2.6, 20, 4.2, 15.2, 5.8, 'r');
      addDates(P, [[8.6, 10.2]]);
    }, null, { layer: true }],
    osmcake: ['cake', { v: '#689c88', u: '#dceee4', a: '#f8d868', b: '#e49c24' }, (P) => {
      // 桂花糕：青瓷方盤＋晶瑩琥珀桂花糕＋金黃桂花碎
      addOsmanthus(P, [[7.2, 10.8], [9.8, 12.2], [13.2, 8.6], [16, 10], [14.6, 11.6]]);
    }, fxGlint([[14, 1]], '#fff4a0'), { layer: true }],
    starrootcake: ['cake', { v: '#484c8c', u: '#dce0ff', a: '#e4dcff', b: '#f4c848' }, (P) => {
      // 星藕桂花糕：星藍方盤＋紫白星藕夾金桂糕＋星點
      P.d(7.4, 11.4, 'v', 1.2, 1.2).d(9.8, 11.6, 'v', 1.2, 1.2);
      addOsmanthus(P, [[13.2, 8.6], [15.8, 9.6]]);
    }, fxGlint([[1, 2], [14, 1]], '#e8e4ff', true), { layer: true }],
    redbeansoup: ['congee', { v: '#f0e8dc', u: '#a84848', a: '#8c2e34' }, (P) => {
      // 紅豆沙：白瓷甜碗＋綿密暗紅豆沙＋紅豆顆粒＋白瓷匙
      P.d(7.6, 11.2, 'R', 1.8, 1.5).d(11.4, 12, 'R', 1.8, 1.5).d(10, 10.4, 'P', 1.6, 1.2);
    }, fxSteam(), { spoon: true }],
    gancaobean: ['congee', { v: '#688c74', u: '#dce8d8', a: '#7c342e' }, (P) => {
      // 甘草紅豆湯：青瓷藥膳碗＋紅豆湯＋兩片淡黃甘草片
      P.e(9, 11, 2.8, 1.5, 'y').e(14.6, 11.6, 2.6, 1.4, 'y');
      P.d(12, 10.4, 'R', 1.6, 1.4);
    }, fxSteam()],
    honeysesame: ['ballsPlate', { v: '#b44838', u: '#f0c458', a: '#e09828' }, (P) => {
      // 蜜汁煎堆：紅漆盤＋三顆金黃芝麻大煎堆
      for (const [x, y] of [[7.6, 12.2], [9.6, 13.4], [14.8, 12], [16.8, 13.2], [11.6, 8.8], [13.2, 9.8]]) {
        P.d(x, y, 'w', 1.1, 1.1);
      }
    }],
    sugarlotus: ['lotusSlices', { v: '#e8f0e8', u: '#84b090', a: '#d47888' }, (P) => {
      // 糯米糖藕：三片透亮紅糖桂花藕片＋金桂點綴
      addOsmanthus(P, [[10.4, 10.6], [14, 11.4]]);
    }],
    tangyuan: ['soupBowl', { v: '#c04448', u: '#f8d080', a: '#fcfaf4', b: '#f4d898' }, (P) => {
      // 雲澤湯圓：朱紅金邊甜碗＋桂花蜜湯＋雪白湯圓咬開流出濃黑芝麻餡！
      P.e(8, 11.2, 2.8, 2.6, 'a').e(15.6, 11.2, 2.8, 2.6, 'a').e(11.8, 9, 3, 2.8, 'a');
      P.e(12.2, 9.4, 1.8, 1.6, 'k', true).d(12, 11.4, 'k', 1.4, 1.4);
      addOsmanthus(P, [[7.6, 12.6], [15, 12.6]]);
    }, fxSteam()],
    lotussoup: ['goblet', { v: '#7eb4e8', u: '#e8f8ff', a: '#d4f0ff' }, (P) => {
      // 雪蓮甜羹：高腳冰晶琉璃杯盛著一朵盛放雪白雪蓮花！
      addLotusPetal(P, 12, 6.8, 'w');
    }, fxGlint([[1, 2], [14, 1]], '#e8f6ff', true)],
    honeypeach: ['peachDish', { v: '#7cb088', u: '#e0f4dc', a: '#f89894', b: '#f45864' }, (P) => {
      // 蜜露蟠桃：大顆粉紅蟠桃淋上晶亮金黃蜂蜜汁！
      P.e(12, 8.4, 3.6, 1.8, 'y', true).l(10.6, 9.2, 10.4, 13, 'y', 1.4, true).l(13.6, 9, 13.8, 12.2, 'y', 1.3, true);
    }, fxGlint([[1, 2], [14, 1]], '#ffe880')],
    lotuscongee: ['congee', { v: '#e8d8ec', u: '#a878c0', a: '#f4e4ec' }, (P) => {
      // 雪蓮八寶粥：淡紫仙碗＋雪蓮花瓣＋紅棗紅豆八寶
      addLotusPetal(P, 12, 9.4, 'w');
      P.d(7.2, 11.8, 'R', 1.8, 1.5).d(15.4, 11.8, 'R', 1.8, 1.5).d(11.4, 12.6, 'y', 1.6, 1.4);
    }, fxGlint([[14, 1]], '#f8e0ff')],
    starriver: ['soupBowl', { v: '#262854', u: '#8898e8', a: '#ffffff', b: '#2c3474' }, (P) => {
      // 星落銀河：深邃星空碗＋流轉銀藍星河與閃爍星辰
      P.l(6, 12.6, 12, 10.6, 's', 2.4, true).l(12, 10.6, 18, 11.8, 's', 2, true);
      star4(P, 12, 8.6, 3, 'e');
      P.d(7.4, 11.8, 'w', 1.3, 1.3).d(16, 10.8, 'e', 1.4, 1.4).d(9.6, 12.4, 'e', 1.2, 1.2);
    }, fxGlint([[1, 2], [14, 1], [2, 13]], '#e0ecff', true)],
    peachfeast: ['feast', { v: '#d8a038', u: '#fff0a0', a: '#ff96a4', b: '#f05468' }, (P) => {
      // 蟠桃仙宴：金座仙盤堆起三顆仙氣蟠桃＋桂花翠葉
      const pt = (x, y) => { P.e(x, y, 3.4, 3, 'a').d(x + 0.8, y, 'b', 1.6, 1.6); };
      pt(8.6, 11); pt(15.4, 11); pt(12, 7.6);
      P.d(6.4, 8, 'g', 2, 1.4).d(16, 8, 'g', 2, 1.4);
      addOsmanthus(P, [[11.4, 12.2]]);
    }, fxGlint([[1, 2], [14, 1]], '#ffe898', true)],
    xiapeachjelly: ['feast', { v: '#60b0a8', u: '#dcf8f4', a: '#ff7ca8', b: '#ffd8ec' }, (P) => {
      // 流霞蟠桃凍：翡翠高腳盤上晶瑩布丁狀粉霞果凍＋頂部桃肉與亮反光
      poly(P, [[6.4, 13.6], [8.2, 6.2], [15.8, 6.2], [17.6, 13.6]], 'a');
      P.e(12, 6.6, 3.8, 1.6, 'b', true).d(9.2, 8.6, 'w', 1.6, 3.2).d(12, 6.2, 'r', 1.8, 1.2);
    }, fxGlint([[1, 2], [14, 1]], '#ffd8f0', true)],
    jinghuacake: ['flowerPastry', { v: '#586098', u: '#e0e8ff', a: '#dce4ff', c: '#94a8f8' }, (P) => {
      // 鏡花酥：銀紫鏡面花酥＋晶亮鏡心反光
      P.d(10.6, 10.2, 'w', 2, 1.6);
    }, fxGlint([[1, 2], [14, 1]], '#e8f0ff', true)],

    // ==================== 燒烤 (12) ====================
    mushroomskewer: ['skewer', { a: '#9c6438', b: '#d8b488' }],
    lambskewer: ['skewer', { a: '#a84e24', b: '#d87834' }, (P) => {
      // 孜然羊肉串：雙簽烤串＋滿滿金黃孜然與紅辣粉點
      P.d(8, 14, 'y', 1.4, 1.4).d(11.6, 10.8, 'r', 1.4, 1.4).d(15, 8.6, 'y', 1.4, 1.4);
    }, null, { double: true }],
    grillfish: ['grillFish', { v: '#38343c', a: '#c87038', b: '#b83220' }, (P) => {
      // 烈陽烤魚：黑鐵烤盤＋焦香烤魚＋紅椒蔥段
      addChili(P, [[7.6, 12.6], [13.2, 16.4], [15.4, 12.8]]);
      addScallion(P, [[11.4, 13.4]]);
    }, fxSteam('rgba(255,220,190,0.75)')],
    charsiu: ['slicedMeat', { v: '#7c4e28', u: '#b47c44', a: '#c0221c', b: '#f05a38' }, (P) => {
      // 蜜汁叉燒：木砧板上焦紅油亮切片蜜汁叉燒＋蜜糖亮光
      P.d(7, 10.6, 'w', 1.4, 1.2).d(10.6, 9.6, 'w', 1.4, 1.2).d(14, 10.2, 'w', 1.4, 1.2);
      P.d(17.6, 15.2, 'g', 2, 1.4);
    }, null, { board: true }],
    roastduck: ['wholeBird', { v: '#f4eee0', u: '#c83c28', a: '#a84418' }, (P) => {
      // 脆皮燒鴨：紅邊大盤＋棗紅酥亮整隻脆皮燒鴨
      P.d(12, 11.4, 'Y', 3.4, 1.4).d(8, 10.4, 'w', 2, 1.2);
    }],
    honeywings: ['wings', { v: '#f0eadc', u: '#d89838', a: '#d87020' }, (P) => {
      // 蜜汁烤雞翅：三支焦亮蜂蜜烤翅＋白芝麻點
      P.d(7.4, 11, 'w', 1.2, 1.2).d(12.2, 12.4, 'w', 1.2, 1.2).d(15.8, 10.2, 'w', 1.2, 1.2);
    }],
    beggarchicken: ['beggarChicken', { v: '#a87c4c', a: '#d48634' }, null, fxSteam()],
    roastleg: ['roastLeg', { v: '#84542c', u: '#b47c48', a: '#944420' }, (P) => {
      // 烤全羊腿：木板上碩大焦香帶骨羊腿＋孜然與紅椒點
      P.d(8.6, 11.6, 'y', 1.6, 1.4).d(12.4, 12.2, 'r', 1.6, 1.4);
    }, fxSteam()],
    beefribs: ['ribs', { v: '#484044', u: '#74686e', a: '#682c1c' }, (P) => {
      // 炭烤牛肋：黑石板上焦黑炭烤牛肋排＋三根白肋骨＋白芝麻
      P.d(7.2, 13.6, 'w', 1.3, 1.3).d(12.2, 13.2, 'w', 1.3, 1.3).d(16.2, 13.8, 'w', 1.3, 1.3);
    }, fxSteam('rgba(255,230,210,0.75)')],
    phoenixlamb: ['roastLeg', { v: '#3c2428', u: '#f07828', a: '#d83c18' }, (P) => {
      // 火鳳烤羊：烈焰纏繞的火鳳烤羊腿＋耀眼赤金火舌
      P.t(5.6, 9.6, 9.6, 9.6, 7.6, 4.2, 'y').t(10, 8.6, 14, 8.6, 12, 3.2, 'r');
      P.d(10, 12, 'y', 2, 1.6);
    }, fxGlint([[1, 2], [14, 1]], '#ffe058', true)],
    emberlamb: ['ribs', { v: '#b8281c', u: '#ff7828', a: '#8c2c18' }, (P) => {
      // 火鹽烤羊排：赤紅炙熱地心火鹽板＋交叉烤羊排＋鮮紅結晶火鹽粒
      P.d(6, 15, 'y', 1.8, 1.4).d(11.4, 15.4, 'e', 1.8, 1.4).d(16.4, 15, 'y', 1.8, 1.4);
    }, fxGlint([[1, 2], [14, 1]], '#ff9c48', true), { ember: true }],
    mintlamb: ['ribs', { v: '#eef2ea', u: '#58a850', a: '#9e5028' }, (P) => {
      // 薄荷烤羊排：白綠圓盤上兩塊斜擺法式羊排＋鮮嫩翠綠薄荷葉
      P.e(12, 11.4, 3.2, 1.8, 'g').e(8.6, 14.2, 2.4, 1.4, 'g').e(15.4, 14.2, 2.4, 1.4, 'g');
    }, null, { chops: true }],
  };

  // ============================================================
  //  16×16 的菜圖（v246）：一格一格點的。介面、點菜泡泡都用這裡的；上面的 FORMS、SPECS 只剩客棧裡 10×10 的小菜圖（出菜口、跑堂端的菜）在用，還有器皿的顏色和蒸氣、星芒
  //  ・一道菜：[器皿, 顏色, 從第幾列開始畫, '一列/一列/…']。每列 16 格，一個字母一點，'.' 不畫；描邊由 MonPix 自動加，所以最外面一圈（第 0、15 格）盡量空著
  //  ・器皿共用 VES，碗盤的角度、大小、光從左上來才會一致；顏色沒寫 v（本色）、u（花邊）就照 SPECS
  //  ・字母：1 亮、2 本色、3 暗、4 最暗、5 花邊、8 花邊暗、6 湯面（s）、7 湯面暗、9 湯面亮，其他看 INK；一道菜自己的顏色寫在第二項，蓋過 INK
  // ============================================================
  const INK = {
    w: '#fffaf0', W: '#e4dac6', X: '#bcae9a', c: '#fbe8b4', C: '#dcb870', y: '#ffd84a', Y: '#dc9a22', f: '#f8a040', F: '#c8621c',
    r: '#ec4a32', R: '#ac261e', D: '#6e1618', n: '#c08048', N: '#8a4a24', K: '#542a16', k: '#2e1c1c', g: '#70c444', G: '#35803a',
    l: '#bce86c', p: '#fab0a0', P: '#dc7068', b: '#a4dcf8', B: '#4c90d4', s: '#ccd2da', S: '#8c94a4', t: '#70d4b8', T: '#2e8a7c',
    v: '#b890e8', V: '#7050b0', e: '#fff8c8', h: '#ffffff', q: '#6a4c38',
  };
  const VES = {
    bowl: [4, '....11111111..../..116666666611../.16666666666662./.16666666666662./.21666666666623./.22111111111233./..222222222233../..555555555558../...2222222333.../....22223333..../.....444444.....'],   // 湯碗：看得到湯面
    rice: [8, '.11111111111122./.22222222222233./.55555555555558./..222222222333../...2222223333.../....22233333..../.....444444.....'],   // 飯碗：飯堆高，碗口在前面
    plate: [10, '....11111111..../..111666666111../.11166666666122./..322222222233../.....444444.....'],   // 圓盤
    pot: [4, '.....111111...../...1166666611.../..166666666662../.41666666666624./.42166666666234./..221111111233../..222222222233../..555555555558../..222222222333../...2222223333.../....44444444....'],   // 砂鍋：兩邊有耳
    crock: [4, '....11111111..../...1666666661.../...1166666611.../...2111111123.../..222222222233../.22222222222333./.25555555555583./.22222222222333./..222222222333../...2222223333.../....44444444....'],   // 燉盅：口小身子圓
    steamer: [8, '..666666666666../.11111111111122./.22222222222223./.44444444444444./.22222222222223./.22222222222233./..444444444444..'],   // 蒸籠
    stand: [8, '.11111111111122./.22222222222233./..555555555558../...3222222233.../......2233....../.....222233...../...4444444444...'],   // 仙膳的高腳盤
    board: [11, '.11111111111112./.22222222222223./.33333333333334./..44........44..'],   // 木板
    iron: [10, '....22222222..../..222666666222../.12266666666223./..322222222233../.....444444.....'],   // 黑鐵盤
    pan: [3, '.11111111111112./.16666666666662./.16666666666662./.16666666666662./.16666666666662./.16666666666662./.16666666666662./.16666666666662./.33333333333334./.44444444444444./..4..........4..'],   // 烤魚的長鐵盤
    cup: [5, '...1111111111.../..166666666661../..166666666662../..216666666623../..221111111233../..222222222233../..555555555558../...2222222333.../..112222333322../....44444444....'],   // 茶杯
    flask: [1, '....11........../...1222........./....23........../....23........../...1223........./..122233......../..122223......../.1222233......../.5555558.1111.../.1222233166662../.2222333211123../.2222333222233../..22333..2233.../...444....44....'],   // 酒壺一只、酒杯一只
    teapot: [2, '.......11......./.......23......./.....112223...../....55555558..1./..2211222223.12./.2..1222222233../.2.11222222223../.2.12222222223../.2.12222222233../..221222222233../....222222333.../.....222333...../.....444444.....'],   // 茶壺
  };
  const ART = {
    // ---- 飯、麵、粥 ----
    noodle: ['bowl', { s: '#d89a4c' }, 1, '............nN../...........nN.../...ggg....nN..../..glgGg..nNc..../..GgGgGccccCcc../.1GglGcCCCcccCC./.1cGGccccCCCccc./.21CCCcccccCC23.'],   // 陽春麵
    friedrice: ['rice', { a: '#ffe488', A: '#e0b048' }, 2, '.....aaaa......./...aayyYaaga..../..aaayyYaaaaa.../..agaYYaayyYaA../..aaaaaaayyYaA../.1ayyYagaYYaaA2./.21AyYAaaAAgA23.'],   // 蛋炒飯
    datecongee: ['bowl', { s: '#f6eedc' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..11rR666SS611../.16rrRR666rR662./.16RRRD66rrRR62./.21666666RRRD23.'],   // 紅棗粥
    labacongee: ['bowl', { s: '#a85a48' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..11rR666SS611../.16rrRDyy66rR62./.16RRDyyYw6RD62./.2166w6YYwW6623.'],   // 臘八粥
    dandan: ['bowl', { s: '#d8381c' }, 1, '............nN../...........nN.../.....nnn..nN..../....nnNnnnN...../..1nnNnnNnncr1../.1rNnNnnNnNCCr2./.1rcCNggNcccCr2./.21rccCgGCCrr23.'],   // 擔擔麵
    wonton: ['bowl', { s: '#f4dc9c' }, 2, '......w.ww....../.....wWwwWw...../.....wppPwW...../..w.wqwwWWqw.w../.1wwWwqqqwwWwW2./.1wppPwgGwppPW2./.21wWWWg6gwWW23.'],   // 鮮蝦雲吞
    yangzhou: ['rice', null, 2, '.....cppc......./...ccpPrpcgc..../..cgcPccPcccc.../..cccccyyYcppC../..crRcgyyYpPcC../.1cRRccYYcrccC2./.21CCgCcccCCC23.'],   // 煙水炒飯
    jianbing: ['', { a: '#f8d078', A: '#d08c34', b: '#f4ecdc', B: '#ccbca4' }, 1, '.......ggcc...../.....ggcyGcgg.../....GgcyyrcGga../....aacccrcaaaA./...aaaaaaaaaaaA./...aNaaaNaaNaAA./...aaaNaaaaaaA../..baaaaaaNaaAA../..bbaNaaaaAAB.../..bbbbaaAABbB.../..bbbbbbbbbB..../..brbbbrbbBB..../..bbbbbbbBB...../...BBBBBBB......'],   // 煎餅
    porkrice: ['rice', null, 1, '.....nnn......../...nnNnnnn....../..nnNnnNnnwww.../..NnnNnnNwyyYw../..wNNgNNwwYYww../..wwwGgwwwwwwW../.1wwwwwwwwwwWW2./.21WwwWWwwWWW23.'],   // 滷肉飯
    crabcongee: ['bowl', { s: '#f8ecd0' }, 1, '..rr........rr../.rr..r....r..rr./.rr.rr1111rr.rR./..rrrR6666RrrR../..1RrrrrrrrrR1../.166RreyyerR662./.1gg6RRRRRR6gg2./.21666666666623.'],   // 海鮮蟹粥
    beefnoodle: ['bowl', { s: '#b8743c' }, 1, '............nN../...........nN.../...nnnn...nN..../..nNppNn.nNn..../..NnnnNKnnnnNc../.1KNNNKnNppNKcc./.1glcccNnnnNwwW./.21GlcCCKNKwwW3.'],   // 牛肉拉麵
    pilaf: ['plate', { u: '#f0c860', s: '#e8a838' }, 2, '.....nnnn......./....npnnnN....../....nnnnNNw...../...yNNnNNNyy..../..yyfNNNNyyfy.../..yyyyyfyyyyyY../.1yfyyyyyyfyyY1./.1yyyYyfYyyYYY2./.11YYYYYYYYYY22./.12266666666223.'],   // 手抓飯
    goldeggrice: ['rice', { u: '#ffe880' }, 2, '.....eyyy......./....eyyyyYw...../..wwyyyfyYYww.../..wwyyffyYYwwW../..wwwYYYYYwwwW../.1wwwwwwwwwwWW2./.21WwwWWwwWWW23.'],   // 霞光金蛋飯
    lampcongee: ['bowl', { s: '#f2f0e6' }, 1, '......yyy......./......yey......./.....1yeY1....../...11hhYYbb111../.1gwwhWbbwWb662./.166WWb66Wb6gg2./.166g6666666622.'],   // 守燈人的海粥
    mirrornoodle: ['bowl', { s: '#e0c8f0' }, 1, '............nN../...........nN.../...www....nN..../..wwyyw..nNYy.../..wyyYwccccyyY../.1WwYYWCCCcYyyY./.1cWWWccCCCcYYc./.21CCCccccCCC23.'],   // 莫回頭麵
    thunderrice: ['rice', { u: '#ff7030' }, 1, '......bb......../.....vbvvv....../...ccvvyyvVc..../..ccvvyyvvVcf.../..cfcVvyyvVccC../..cccfVVVVcfcC../.1ccfccccccccC2./.21CCcfCCcCCC23.'],   // 火鹽鳳卵飯
    baiguocongee: ['bowl', { s: '#f8f4ea' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..116yy66SS611../.16yyyY66yy6662./.16YyY66yyyY662./.21666g66YY6623.'],   // 無相白果粥
    suichurice: ['pot', { s: '#fff6e4' }, 1, '.....rr..nnn..../...rrprRnNcNn.../..rprRRqNcccN.../..rRRqrrqNcNqw../..wqqrprRqqqww../..wwrprRRqwwww../.41wrRRqwgwww24./.421qqwwwwww234.'],   // 歲除臘味飯
    // ---- 湯羹 ----
    tofusoup: ['bowl', { s: '#f4d478' }, 4, '....1eeyyy11..../..1yyewwwWey11../.1yeeywwwWegyy2./.1ywwWyWWXywww2./.21WWXeyggyWW23.'],   // 蛋花豆腐羹
    radishsoup: ['bowl', { s: '#ecd29c' }, 2, '......nnn......./....wnnnNNw...../....WnNNNNW...../..1wwwqqqqwww1../.16wwwW66wwwwW2./.16WWWXgg6WWWX2./.216666666gg623.'],   // 蘿蔔排骨湯
    homesoup: ['bowl', { s: '#ecd6a4' }, 1, '............sS../...........sS.../..........sS..../....nnn11sS1..../..1nNcNn6SSww1../.1nNcccNn6wwwW2./.16NNcNNq6WWWX2./.216ccCgg666623.'],   // 思鄉清湯
    slowsoup: ['crock', { s: '#c87c3c' }, 1, '...cccqnnNw...../..cqcqcnnNNq..../..ccCccqNNNqrr../..cqcqcqwWqrrR../...ccc16qq6qRD../...116666666611./...2111111123...'],   // 老火靚湯
    boiledsilk: ['bowl', { s: '#f8f0dc' }, 2, '......ppgr....../....wPrrpPww..../...WwWprrWwWw.../..wWwWwWwWwWwW../.1wWwWwWwWwWwW2./.1wWrWwWgWwWwW2./.21WwWwWwWwWr23.'],   // 大煮乾絲
    muttonsoup: ['bowl', { s: '#f4ead4' }, 3, '.....nnnn......./....nPPnNwww..../..1nPwPNqwwwW1../.16NNNNqnnqWX62./.16gCcC6nPPnNg2./.216CcCgNNNN623.'],   // 當歸羊肉湯
    eightsoup: ['bowl', { s: '#e8b45c' }, 2, '......nnn......./....gnNcNnyy..../...ggnNNNnyYy.../..1qccqqqyYyYq../.1wccCCqrqqqgg2./.1qcCCqrrRqgGq2./.2166y66RRy6623.'],   // 八寶珍湯
    fishball: ['bowl', { s: '#e0cc84' }, 3, '......hww......./....11wwwW11..../..1166WwWX6611../.16hww6XX6hww62./.1hwwwW6g6wwwW2./.21wWWXglg6WWX3.'],   // 桃溪魚丸湯
    fotiaoqiang: ['crock', { s: '#e89c30' }, 1, '...pqnyNNqyy..../..rrpqNNqeyyY.../..rRrqqqqyyYq.../..qrRqnNnqYqnn../...qq1nccNqnN.../...1166NN66611../...2111111123...'],   // 佛跳牆
    yanduxian: ['pot', { s: '#f8f0dc' }, 1, '......yy......../.....eyYY......./...ppyYyYqcc..../..prrpYYqcCcC.../..rwrRqqcCccC.../..qRRqnnnqCcqe../.4eyq6wwwwqqeY4./.42Yyg6ppp6gY24.'],   // 醃篤鮮
    bamboosoup: ['bowl', { s: '#e8f0b8' }, 2, '.....y....y...../....eyY..eyY..../...eyYyY.yYyY.../..1yYyYYnnnYyY../.16YYYqnNcNnYY2./.166g6nNccNNn62./.21666gNNcNN623.'],   // 筍菇清湯
    chickensoup: ['pot', { s: '#f0c058' }, 1, '..........ww..../.........wWw..../.....yyyyW....../....yeyyYq11..../..nnnyyYYqnnn.../..nNcNYYqnNcNn../.4NcccNqNNcccN4./.42cNcggyNcNc24.'],   // 香菇雞湯
    fishtofu: ['pot', { s: '#f4ecd8', a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 2, '.....aaaA......./...waaaaqAA...../..waawaaaqAAwww./..aawkwaaqAqwwW./..aaawaaqAAqWWX./.41Waaaqqq6gww4./.426WWgg66wwW24.'],   // 魚頭豆腐煲
    ginsengchicken: ['bowl', { s: '#f0c870', a: '#f8dc8c', A: '#cc9034', h: '#fff8dc', q: '#8c5820', c: '#f8ecd0', C: '#b88c54' }, 1, '...........wWw../....gg...aaW..../..ahaGaaqhaaa.../.ahhaaaaqaaaaA../.ahaaaaaqaaaAA../.aaaqccccCqAAA../.1AqccCccccCqA2./.16ccC6ccC6cCg2./.21rC66cC66rg23.'],   // 人參燉雞
    goldcarpsoup: ['bowl', { s: '#f8ecc0' }, 2, '...........f..../....yyy...fF..../...yeyfy.qfF..../..ykyfyFYffF11../.1yyyYfyfFqwww2./.16YYFYFFqgwwW2./.216qFFF66gWX23.'],   // 金鯉羹
    cloudfeast: ['bowl', { s: '#f8e8b4', B: '#b4cce8' }, 1, '......hh......../...rr.hbbh.ccc../..rffRhyyhcCcCc./..RRRRqhhqqCCCq./..1qnq6rR6gGgq1./..hh66hhh66hhh../.hhhhhhhhhhhhhh./.hhBhhhhBhhhBhh./.hBBBhhBBBhBBBh./..BB.BBB.BBB.B..'],   // 雲霧八珍
    moondewsoup: ['bowl', { s: '#5878d4' }, 2, '......hh.h....../.....hbbhbh...../....1qhhhbq1..../..116yy6qqb611../.166yy666666b62./.16eyy6666y6h62./.216eyyyyy66623.'],   // 瑤池月露羹
    xiafeast: ['stand', { a: '#ffb0b4', A: '#e8708c', h: '#ffe4dc', q: '#883454' }, 1, '..tttt..yy....../.teettT.fyff..../.TTTTTqgqqfyf.../..qtTqaGaaqfF.../..qtqahaqaAqf.../..llqaaaqaAfFq../.lgglqaaqAqglgG./.1GGgGqAAqGGgG2.'],   // 流霞仙宴
    guibeisoup: ['bowl', { s: '#a8f0e8', q: '#143c44' }, 1, '....tTtTtTtT..../...TtTtTtTtTt.../..tTtTtTtTtTtT../..tTtTtTtTtTtT../..1TTtTwwTtTT1../.166qTwwwwTq662./.16h6qwhwwq6h62./.2166h6ww666623.'],   // 玄貝清湯
    tidefeast: ['stand', { a: '#dce8f4', A: '#94b4d0', q: '#14405c' }, 1, '..rr....rr.tT.../.r..r..r..rTt.../.rr.rrrr.rrtT.T./..rrkrrkrRqTqtT./...rrrrrrRqtTt../.TtqRRRRRqqTtT../.TtTqwwqaaaqTqa./.1TtqwwqAaaAaA2.'],   // 歸墟潮宴
    regretsoup: ['bowl', { s: '#d0b0f4' }, 2, '......hh......../....whhhhw..b.../...whbyybhwbBb../..1qwbyybwq6b1../.1bb6qwwqyyyYb2./.1bBb666yfyYyb2./.216b6vv6yYY623.'],   // 千悔忘憂羹
    cloudearsoup: ['bowl', { s: '#e0ecfc' }, 2, '.....hh..hh...../....hbbhhbbh..../...hbhhbbhhbh.../..1qbbhqqhbbq1../.1wwwqqwwwqwww2./.1wwwW6wwwWwwW2./.21WWX6WWX6WX23.'],   // 雲耳豆腐羹
    nichangsoup: ['stand', { a: '#ffd0e8', A: '#e090c0', s: '#ffe8f8' }, 1, '...pphbbhtt...../..pppahhattty.../.pPPaahhaaTTyy../.Paaeehhbbaayy../..aeeebbbbvvaY../.aaeebbhhbbvvaA./.1aaaaaaaaaaaA2.'],   // 霓裳羽衣羹
    huangqichicken: ['pot', { s: '#f8e4a8' }, 1, '..........ww..../.........wWw..../...yy.yyyyW...../....eyyeyyYqy.../..rrqyyyyYYqey../..rRRqyyYYqrrey./.4qRDyyqqqrrR64./.426yyey66qRD24.'],   // 黃耆燉雞
    shouwupork: ['crock', { s: '#7c3c34' }, 1, '.wWwwWw..rr...../..nnqnn.rrrR..../..nNqnNNqrRD..../..NNqNNKqqqkk.../..qKqKKqrrkKkk../...1166qRD6kk1../...2111111123...'],   // 首烏排骨湯
    shiquan: ['crock', { s: '#b85c24' }, 1, '.....cc.yy....../..rr.cCqey.nn.../.rrRqcCcqyqnNn../.rRDcCqcCeqnNq../..qqqCqqCyyqrr../...11cC6c6y6R1../...2111111123...'],   // 十全大補湯
    qixingsoup: ['bowl', { s: '#7ce0c0' }, 2, '.....RRRR......./....RrrfrRy...../....qRRRRq.y..../..1y66nN66Tyy1../.1TTT6nNTTT6y62./.1TtTy66TtTy662./.21TT66y6TT6623.'],   // 七星仙草羹
    wangliansoup: ['bowl', { s: '#f0faf0' }, 1, '............bB../...........bB.../....www...bB..../...whwwW1bB1..../..1wwwwWWbB611../.1qwwcWWq6eeY62./.1eeYqqq6eeYYt2./.21YY6t66YY6623.'],   // 霜梨蓮子羹
    lambpot: ['pot', { s: '#f8f4e6' }, 2, '......nnnn....../.....nPPnNq...../...wwqnPwPNqgg../..wwwwqNNNNwww../..wwwWqggqwwwwW./.41WWq6nnnnwWW4./.426g6nPPwPNq24.'],   // 清燉羊肉鍋
    kaishui: ['bowl', { s: '#f8f0c0', a: '#f8fce0', A: '#d4e490', q: '#8caa54' }, 2, '.......aa......./....a.aAAa.a..../...aAaAaaAaAa.../..aaAaAaaAaAaa../.1aAaqAayAqaAa2./.1qAAaqyyqaAAq2./.216qAAaaAAq623.'],   // 開水白菜
    minttofu: ['bowl', { s: '#d4f0d4' }, 2, '......gg.g....../.....gGgGgg...../....11gGgG11..../..1wwwqGg6www1../.16wwwW6gGwwwW2./.16WWWXwwwWWWX2./.21666gwwW6g623.'],   // 薄荷豆腐湯
    huangqibeef: ['bowl', { s: '#d89c50' }, 2, '....yy....yy..../....eyynnnye..../..1nneynPPnNe1../..nPPnNqNNNNq1../.1NNNNNqnnnqyy2./.1qyeyq6nPPnNe2./.2166eyyqNNNq23.'],   // 黃耆牛肉湯
    shahaimelon: ['', { a: '#ffb45c', A: '#e08428', h: '#ffe4a0', g: '#74b04c', G: '#3c7434', q: '#244c24', n: '#b86c3c', N: '#743c1c' }, 1, '......nnn......./....nnpnnNqg..../...qnnnNNqgGg.../..haqNNnnpnqaA../.haaqqnnnNNqaaA./.ghaaaqqqqqaaAG./.gGhhaaaaaaAAGG./.ggGghhaaAAGgGG./.hgGggGggGggGgG./.hgGggGggGggGgG./..ggGgGggGgGgG../..ggGggGgGgGGG../...gGgGgGgGGG.../.....GGGGGG.....'],   // 沙海蜜瓜盅
    // ---- 炒菜 ----
    greens: ['plate', { v: '#ece6d8', s: '#d8e4c0' }, 3, '......ggg......./..gg.glGgg.gg.../.glGgglGgGglGg../.gGlGggGgGgGlGg./.GgGgGgGGGgGgGG./..GGGwGwwGwGGG../...GwlwwlwlwG.../....wWlwwlWw..../.....wWWWWw.....'],   // 清炒時蔬
    friedshrimp: ['plate', null, 1, '...rr..r.r..rr../...rR..rrr.rR.../...yfq.yyf.yf.../..yyfqeyyfqyyf../..eyfqyyyfqeyF../..yyfFqyyfqyyF../..yyfFqeyfqyfF../..eyfFqyyfFyyF../..yffFqyffFffF../..1FFq1FFF1FF1..'],   // 酥炸河蝦
    mapo: ['bowl', { s: '#d8381c', q: '#7c1c10' }, 3, '....gg........../....1wwg1111..../..11wwWXrrwwn1../.16rqWXqrwwWX62./.1rwwrnrrqWXqr2./.1wwWXgrwwqrgr2./.21WXqrrWWXrr23.'],   // 麻辣豆腐
    kungpao: ['plate', { a: '#f4c070', A: '#b8702c', s: '#8a3420' }, 4, '......aar......./....raaArrga..../...aaqArRgaaA.../..aaAqgaaqaAAr../.raAArgaaAqrRrg./.aaqrRqaAAgaaAr./.aAAqaaqrRqaAAA./.1AAraaAqRraAA2.'],   // 椒麻雞丁
    spicychicken: ['plate', { a: '#f4c070', A: '#c07a30', s: '#8a2018', q: '#6e1618' }, 3, '.......rr......./.....rrRqr....../....rRqaarrr..../...rrqaaAqrRr.../..rRrqAAqrrqrr../.rrRqrrrqaaArRr./.rRqaaqRrqAAqrR./.RrqaAAqrrRqrrR./.1RrrqrrRqaaRR2.'],   // 辣子雞
    twicepork: ['plate', null, 4, '.....nnnn......./....wwwwNgg...../...pPpwqgGgnnn../..gGqrrRqwwwwN../.gGnnnnqpPppwg../..wwwwNqrRqqgGg./.1pPppwgGgnnnn1./.11qqqgGwwwwN12.'],   // 回鍋肉
    boiledfish: ['bowl', { s: '#d8280c' }, 3, '.....wwwR......./....wWwwwrR...../..1rwwWWqwwwr1../.1rRqqqqwwWwwr2./.1rwwwrRqWWqrR2./.21WWwkrgrrkr23.'],   // 水煮魚
    couplesbeef: ['plate', { s: '#a81c14' }, 4, '.....nnnn......./....nnRNqccc..../...nRNNqcCcCC.../..nnNqnnnqcCCr../.rrqnnRNqnnnrrr./.rnnRNNqnRNNqrR./.rrNNNqggqNNrrR./.11rrwrgGrrwrr2.'],   // 夫妻肺片
    chilipork: ['plate', null, 4, '......gg......../....nngGgrr...../...nnNqgGqrRg.../..gGqNnnqnnnqgG./.ggGqgGqnnNNqGg./.nnnqggGqNNgGqr./.1nNNqgqrrqggG1./.11NNgG6rRgGg12.'],   // 辣椒炒肉
    chilibeef: ['iron', { s: '#4a2a22' }, 5, '.....nNr......../...nnNqrgnn...../..nNKqgrqnNNr.../.rnnNNqnnNqrRg../.gqrRqnnNKqnnNr./.nnNqgGqNKrqNNK./.1NNKrrqgnnNqg2.'],   // 小炒黃牛肉
    donganchicken: ['plate', null, 4, '.....yyy.r....../....cccyqrg...../...yyqccCqyyy.../..ccyyqrrqcccy../.rcccCqgrRqccCg./.qqrrqyyyqgqCCr./.1gRqcccyyqrrg1./.11.cccccCq1112.'],   // 赤霞子雞
    sweetfish: ['plate', { a: '#f8a848', A: '#dc6428', q: '#9c2c14', s: '#e0581c' }, 1, '............aa../...........aaA../...........aAqa./....aaaa..aAqAA./..aaaqaaqaaAqA../.aawaaqaaqaAq.../.awkwaqaaqaaA.../.aawarraarraaA../.AAarrwrrrwrAA../.1ArrrrrrrrrA11./.11rr6rrrr6rr12.'],   // 糖醋魚
    tofubox: ['plate', { a: '#ffd878', A: '#c88028', h: '#fff4c8', c: '#fff6dc', C: '#e4cc98', q: '#8c5418', s: '#e08a30' }, 3, '......gg.G....../...aaaagqaaaa.../..ahaaAgqhaaaA../..aaaAAqaaaaAA../..ccccCqccccCC../.aaaaaqaaaaaaqa./.haaaAqhaaaaAqa./.aaaAAqaaaaAAqA./.ccccCqcccccCqC./.1ffffFffffFff1.'],   // 鍋塌豆腐
    sweetsourpork: ['plate', { s: '#c8401c' }, 3, '......fff......./....ffyfFq....../...fyffFqrff..../...qFFqqfyffF.../..ffyfqfffFFqf../.fyffFqqFFqffyF./.fffFFqffyfqFFF./.qFFqqfyfffFqrr./.1rrrrqFFFFqrr1.'],   // 糖醋里脊
    lizhipork: ['plate', { s: '#c8a050', q: '#5c1018' }, 3, '......rprr....../.....rrrprR...../.....prrrRR...../...qqqqRRqqqq.../...rprrqqrprR.../..rrrprRqrrrrR../..prrrrRqprrpR../.1rrprRRqrrrRR1./.11rRRRg6rRRR12.'],   // 荔枝肉
    teashrimp: ['plate', null, 3, '....pppp......../...pwpPpP.ggg.../...pPqqqpqgGG.../..gpPq.qrqGqq.../.gGqqpqqqpppp.../.qpppPpqpwpPpPq./.pwpPqrqpPqqqPp./.pPq.qgGqpPq.qr./.1pPprqgGqPppr1.'],   // 茶香蝦仁
    hairytofu: ['plate', { a: '#dca050', A: '#8c5020', h: '#f4c478', c: '#f4d8a0', C: '#d4a860', q: '#5c3014', s: '#c8402c' }, 3, '....hhhhhhh...../...aAaaAaaAa..../...aaAaaAaaAA.../...cccccccCCq.../..hhhhhqhhhhhh../.aAaaAaqAaaAaaA./.aaAaaAqaAaaAaA./.cccccCqcccccCC./.1rRrrgrrRrggr1.'],   // 虎皮毛豆腐
    cuminbeef: ['plate', { s: '#b87c44' }, 4, '.....nnn......../...nnnNNqgg...../..nynNNqnnnnG.../..nnNNqnnyNNKq../.qqqqqqnNNNKqnn./.nnnnNqqqqqnnyN./.nyNNNqgnnnNNNK./.1NNKqgGnyNNKq1.'],   // 孜然牛肉
    bigplate: ['plate', { s: '#d8441c' }, 3, '.....nnnn......./....nynnNNgg..../...qnnNNqgGgyy../..yyqqqqrrGyyYY./.yyyYqnnnnqyYYq./.yYYqnynnNNqqrr./.qqgGqnNNNqnnnN./.1gGgqqqqqnnNN1./.11cccCcccCcc12.'],   // 大盤雞
    phoenixshrimp: ['plate', { s: '#7a1c18' }, 1, '.....y....y...../...y.fy..yf.y.../...fyffyyfffy.../..yffrrrrrffyy../..frkrfrfrrrff../.frrrrqqqfrfrrf./.rr.rqffqqfrfrr./..r.qyffyyqrfrR./...qfyeyfqrfrRq./.1.qrrqqrrfrRq1./.11.rrrrrrRR112.'],   // 火鳳爆蝦
    dragongate: ['plate', { s: '#4c94d8', q: '#8a4414' }, 1, '.........yyyy.../.......yyeyyyy../......yfyyywky../.....yfyfyyyyyY./...yfyfYYqqFF.../..yfyFFq......../.FfFFq...hh...../.FFFq..hhbbh..../.FFq..hbBBbh.h../.F.qhhbB66Bbhbh./.1Fhb6B666B6bB1./.11hb666B666b12.'],   // 鯉躍龍門
    starearstir: ['plate', { a: '#e4eaff', A: '#98a8e8', h: '#ffffff', q: '#2c3468', d: '#4454a8' }, 2, '.........hhb..../.....hhhhbhhhb../....hadaaqhbbhb./....adaadqbhhbb./..hhqaddaqqbbqq./.hadaqAAqhadaaA./.adaadqqqadaadA./.aaddaAqaaaddaA./.1daadAqadaadA1./.11AAAq6qAAAA12.'],   // 星藕炒雲耳
    aiyeegg: ['plate', null, 5, '.....yyyy......./...yyygyyyyY..../..yyGyyyyGyyYY../.yygyyeyygyyyYY./.yyyyyyyGyyygYY./.YygyyGyyyyyYYF./.1YYyyyyygyYYF2./.11FYYYYYYFFF12.'],   // 艾葉煎蛋
    yinyuegg: ['plate', null, 4, '.....yyyy......./...yykhhbyyy..../..yyyhbbBhyyyY../.yyYyyyyyyykhhb./.ykhhbyyyYhbbBh./.yhbbBhyyyyyyYY./.YyyyyYyykhhbYF./.1YYyyyyhbbBhF2.'],   // 銀魚炒蛋
    malashrimp: ['plate', { s: '#8a1814', q: '#4a1014' }, 1, '.r..r.....r..r../..r..r...r..r.../...rrrr.rrrr..../..rkrprqrprkr.../.rrrrrqqgGqqRrR./.r.r.r.qqrqrprR./...qrrRqRrrq.r../.gqrprRqRprrqq../.rqrrRRqRRrrqrR./.1Rrrrqgqrrrqg1./.11rR.rgr.Rr612.'],   // 麻辣河蝦
    zaofish: ['plate', { s: '#f0d078', q: '#9c6c2c' }, 3, '.......wwww...../.....wwwwwWW..../...gwwwWWWWqq.../..wwqqqqqqqkkg../.wwwwwqyywwqkkq./.wwwWWWqwwwwwqy./.qWWWWqwwwwWWWq./.1yqqqqwWWWWWq1./.11yykkyqqqqyy1.'],   // 糟溜魚片
    mintshrimp: ['plate', { s: '#9cc8b4' }, 1, '.........gggG.../....ppppqgGgG.../..ppwwpPpqGgg.../.pwwpPppPpqGg.../.pppPqqqpPpq..../.pPpq.gg.qpPq.../.pPq.gGgG.pPq.r./.ppPqqGgqqpPqrr./.1pppPqqqPPqrRr./..1qpppPPPPrrR2./.11gGqqqqqqRr12.'],   // 薄荷炒蝦
    fengchashrimp: ['plate', { s: '#a8d8b8', a: '#ffb8a0', A: '#e8785c', h: '#ffe4d4', q: '#8c3c30' }, 1, '...l......lg..../...lg..l.lgG.l../..llgG.lglgG.lg./..lgGGlgGlgGlgG./..hhaaagGlgGlgG./.haaAaaAqqqqqgq./.aaAqqaaAhhaaaq./.haAqrqqhaaAaaA./.aaaAqrRaaAqqaA./.1AaaaAqhaAqrqq./.11qAAAqqaaaArR.'],   // 藏鋒龍井蝦
    guidengchicken: ['iron', { s: '#3c2c5c', a: '#f4c070', A: '#b8702c' }, 3, '......ggr......./...aaqrrrR....../..aaAqrtrRqgg.../..aAqqrhtRqrrr../.qqqaaqrRqrrtrR./.raaaAAqqqrthrR./.RqaAAqrRaqrrRq./.aaqqqaaaAqqqaa./.1AAvqaAAqvqAA2.'],   // 鬼燈辣子雞
    // ---- 點心 ----
    bun: ['steamer', { s: '#8a5a30' }, 1, '.......WW......./......wWwW....../.....wwwwwW...../.....wwwwwW...../...qWWqqqqWWq.../...wWwWqqwWwW.../..wwwwwWqwwwwW../..wwwwwWqwwwwW../.1wwwwWXqwwwWX2.'],   // 鮮肉包
    vegbun: ['plate', null, 3, '.....GG........./....gGgg......../...wWgGWwq....../..wwwWWwwWqqqq../..wwwwwwwWqwwwW./..wwwwwwwWqgNgW./..wwwwwwWWqGgNG./.1wwwwWWXqwgGgX./.11WWWXX6qWWWX2.'],   // 香菇菜包
    qingtuan: ['plate', { s: '#c8d8b0', q: '#1e5428' }, 3, '......gggg....../.....glgggG...../.....ggggGG...../...qqqqGGqqqq.../...ggggqqgggG.../..glgggGqglggG../..gggggGqggggG../.1ggggGGqgggGG1./.11gGGG66gGGG12.'],   // 艾草青團
    qiaoguo: ['plate', { s: '#a8b8d8', a: '#ffc850', A: '#d08020', h: '#ffeca8', q: '#8c4c14' }, 2, '......hh......../....hhahhaa...../....haqaaqaA..../.....aahaaA...../....haqaaqaA..../....aaAqqAaA..../..hhaqqAAqhhaa../.haqahaqhaqahaA./.aahaaAqaahaaaA./.1haqaAqaqahaA1./.11AAAq6qAAAq12.'],   // 七夕巧果
    hargow: ['steamer', { s: '#8a5a30' }, 2, '......WwWw....../.....wpPpPW...../....wppppppW..../...qqqqqqqqqq.../..WwWwWqWwWwWq../..pPpPpWqPpPpW../..wppppWqppppW../.1WwwwWXqwwwWX2.'],   // 水晶蝦餃
    mooncake: ['', { a: '#e0a048', A: '#a86420', h: '#ffd890', n: '#b87428', q: '#6c3c14' }, 2, '.....hhhhhh...../...hhaanaaahh.../..haanaaaanaaa../.haanaannaanaaA./.haaanaaaanaaaA./.aaanaannaanaAA./.qaaaanaanaaaAq./.aqAaaaaaaaAqAA./.aAqqAAAAAAqqAA./.aaAaAaAaAaAaAA./..AqAqAqAqAqAA../....AAAAAAAA....'],   // 五仁月餅
    crabbun: ['steamer', { s: '#5a1c18' }, 2, '......ffff....../.....WfyyfW...../....wXwWWwXw..../...wwXwwXwwXw.../..wwwwXwXwXwwW../..wwwwwwwwwwWW../.1wwwwwwwwwWWX2.'],   // 蟹黃湯包
    zongzi: ['plate', { v: '#ece4d4', s: '#c8d4b0', a: '#58a848', A: '#2c6c34', h: '#90d468', e: '#f0dca0', q: '#1c4424' }, 1, '......haA......./......aaA......./.....hahaA....../.....aahaA....../....eeeeeee...../....haaeaaA...../...haahehaaA..../...ahaaeaahA..../..haahaehaaaA.../.1ahaaheaahaA11./.11AAAAeAAAAq12.'],   // 鹹肉粽
    naan: ['', { a: '#e8b060', A: '#a86828', h: '#ffdc9c', n: '#8c4c1c' }, 2, '.....hhhhhh...../...hhaaaaaahh.../..haahAnnAhaaa../.haahwAaaAwhaaA./.haAAAnaanAAAaA./.haannawwannaaA./.haAAAnaanAAAaA./.aaahwAaaAwhaAA./.AaaahAnnAhaaAA./..AAaaaaaaaaAA../...AAAAAAAAAA.../.....AAAAAA.....'],   // 烤饢
    peachcake: ['plate', { s: '#c0d8c0', a: '#ffb8bc', A: '#e87890', h: '#ffe8e0', q: '#a84860' }, 1, '.......g......../......aqaa....../.....ahqaaA...../.....aaqaaA...../.....gaaaGA...../...gqqgGqqqg..../..aaqaaqaaqaaa../.ahaqaaqahaqaaA./.aaaqaAqaaaqaAA./.1gaaaGqgaaaGA1./.11gGG66qgGGq12.'],   // 蜜桃酥
    dragondumpling: ['steamer', { v: '#b87c40', s: '#6a3c1c', a: '#ffcc58', A: '#d88424', h: '#fff0b8', q: '#7c3c10' }, 1, '..f..........f../...f.hAhAh..f.../....haaaaaAf..../....afFafFA...../...qqqqqqqqqq.../..hAhAhAqhAhAhq./..aaaaaAqaaaaaA./..afFafAqfFafFA./.1aaaaAAqaaaAA2.'],   // 龍鬚仙蝦餃
    kelpdumpling: ['plate', { s: '#3a6a74', a: '#5cc0a4', A: '#2c7a70', h: '#a8ecd4', q: '#12404a' }, 3, '.....hAhAh....../....haaaaaA...../....apPapPA...../....qqqqqqqq..../..hAhAhqhAhAhq../.haaaaaAqaaaaaA./.apPapPAqpPapPA./.1aaaaAAqaaaAA1./.11AAAA6qAAAA12.'],   // 龍涎海藻餃
    pearlball: ['plate', { s: '#70b0d8', q: '#3c5c8c' }, 3, '......whwb....../.....whwwbW...../.....wwbwWW...../...qqqqWWqqqq.../...wwbwqqwbwW.../..whwwbWqwhwwW../..bwwbwWqwwbwW../.1wwbwWWqbwwWW1./.11wWWW66wWWW12.'],   // 海眼明珠丸
    qionghuacake: ['plate', { s: '#d4cce8', a: '#fffaf0', A: '#d8ccdc', q: '#8478a0', y: '#ffc83c', Y: '#e09020' }, 1, '......aaa......./....aaqaqaa...../....aaayaaA...../.....ayYyA....../....aaayaaA...../..aaqqaAqqaaa.../.aqaqaqqaqaqaaA./.aaayaaqaaayaaA./.1ayYyAqqayYyA1./.11aAaA6qAaAA12.'],   // 瓊花蜜糕
    longxusu: ['plate', { s: '#c07060', a: '#fffaf0', A: '#d8ccbc', q: '#8c6c60' }, 2, '.....haaaaa...../....haAaAaAa..../....aaAyrAaA..../....aAaAaAaA..../..haaaqqqhaaaa../.haAaAaqhaAaAaA./.aaAyrAqaaAyrAA./.aAaAaAqaAaAaAA./.1AAAAqqqAAAAq1.'],   // 龍鬚酥
    honeycrepe: ['plate', { s: '#a8c8d8', a: '#f8dc90', A: '#d09c48', q: '#8c5418' }, 2, '......hhh......./.....yheY......./...yyyyyyyyy..../..yeyyyyYyyyyY../.aayyaaayyaayyA./.aaYaaaaYyaaYAA./.qAAAAAAyYAAAAq./.aaaayaaYaaaaaA./.1AAAYAAAAAAYA1.'],   // 蜂蜜薄餅
    // ---- 茶酒 ----
    tea: ['cup', { s: '#a8cc5c' }, 5, '...1111111111.../..169966gg6661../..16966gGg6672../..2166666gg623..'],   // 清茶
    warmwine: ['flask', { s: '#f8ecc4' }, 7, '...rr...........'],   // 溫米酒
    datetea: ['cup', { s: '#c84834' }, 5, '...1111111111.../..169DD6666661../..16DRRD66RD62../..216DD66RRR23..'],   // 紅棗茶
    leicha: ['bowl', { s: '#98b848' }, 1, '............nNN./...........nNN../..........nNN.../....11111nNN..../..11llggnNNgg1../.1lgcggGNNcggG2./.1ggGgkgggGgGG2./.21gcgggkgcGG23.'],   // 蓬海擂茶
    osmoolong: ['teapot', { s: '#e0a03c' }, 1, '..yy........yy../.yfy.......yfy../..yy........yy..'],   // 桂花烏龍
    huangjiu: ['flask', { s: '#e8a030' }, 6, '....ee........../...eyye........./....ee..........'],   // 雲澤黃酒
    nuerhong: ['', { v: '#c07c44', V: '#7c4420', h: '#e8b080' }, 1, '.......yy......./.....rrrrrr...../....rprrrrrR..../....rrrrrrRR..../.....yyyyyY.r.../....vvvvvvVrr.../...hvvvvvvvVr.../..hvvrrrrrvvVV../..hvrryyyrrvVV../..vvrryRyrrvVV../..vvrryyyrrvVV../..vvvrrrrrvVVV../...vvvvvvvVVV.../....vvvvVVVV....'],   // 女兒紅
    peachwine: ['flask', { s: '#ffb0c4', a: '#e85c84' }, 5, '....a.........../...aya........../....a.....a...../.........aya..../..........a.....'],   // 桃花釀
    moonwine: ['', { a: '#fff0a0', A: '#f0c040', v: '#f0c040', V: '#b87818', h: '#fff8d0', f: '#f08828' }, 1, '.......f......../.....ffeff....../.......f......../..hhhhhhhhhhA.../.haaaafaaaaaaV../.vhaafefaaaavV../.vvhhhhhhhhvvV../..vhvvvvvvvVV.../...vvvvvvvVV..../....vvvvVV....../......vV......../.....vvVV......./....hvvvvV....../...vvvvvVVV.....'],   // 月桂仙釀
    springtea: ['teapot', { s: '#a8e8c0' }, 1, '...........lg.../..........lgg.../.........gGg..../..........G.....'],   // 靈泉仙茗
    cloudmingtea: ['cup', { s: '#c8f0a8' }, 3, '......hh......../....hhhhhh.hh.../..1hhwhhwhhhhh../..16wgg66whh61../..169gGg666662../..2166g6669623..'],   // 雲頂仙茗
    shuiyuetea: ['cup', { s: '#6c8cdc' }, 5, '...1111111111.../..166eee666b61../..16ee666bgG62../..21eee66gG623..'],   // 水月清露茶
    huiguangwine: ['', { v: '#f0b04c', V: '#a86420', h: '#ffe8a8' }, 1, '.......nn......./......nnNN....../......hvvV....../.....hhvvvV...../......vvvV....../.....VVrrrr...../....hvvvrRvV..../...hhvvvrvRvV.../...hhvvyyvvVV.../...hvvyeeyvVV.../...vvvyeeyvVV.../...vvvvyyvVVV.../....vvvvvVVV..../.....VVVVVV.....'],   // 迴光果釀
    mintea: ['', { h: '#eafff6', s: '#e6f0a4', a: '#c8da70', A: '#9cb448', i: '#ffffff', w: '#f4fcd0', v: '#b4ecd8', V: '#5cac98', g: '#4cc070', G: '#1c7c4c', c: '#a0d4e4' }, 1, '.........ggg..../........gGGGgg../.........gGgGGg./..hhhhhhhhGgGGh./.hssiisssssGssV./.hssicssiissssV./.hhsssssicsssVV./..hwaaaaaaaaAV../..hwaaiiaaaaAV../..hwaaicaagaAV../...hwaaaagGAV.../...haaaaaaAAV.../...hvvvvvvvVV.../....VVVVVVVV....'],   // 薄荷涼茶
    jinyintea: ['cup', { s: '#f0cc54' }, 3, '.....ww..yy...../....wwWwyyYy..../...1qwWqgYYq11../..1699Gg6G9961../..1696wW6yY662../..216666666623..'],   // 金銀花蜜茶
    changpuwine: ['', { v: '#6cac5c', V: '#3c7438', a: '#f4e8a0', h: '#b4e494' }, 1, '......g........./..g..gG........./..gG.gG........./...gGgG........./..hhgGGhh......./..haaaaaV......./..hvhhhvV......./..VVVVVVV......./..hvvvvvV..hhh../..hvvvvvV.haaaV./..VVVVVVV.hhhhV./..hvvvvvV.hvvvV./..hvvvvvV.vvvVV./...vvvVV...VVV..'],   // 菖蒲酒
    // ---- 蒸燉 ----
    eggcustard: ['bowl', { s: '#ffd858' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..11eeyyySSy11../.1eeyyynnyyyyY2./.1eyygnNNngyYY2./.21yyynnnyyYY23.'],   // 蒸水蛋
    pepperchicken: ['bowl', { s: '#d8381c' }, 3, '.....gGg......../....ccccgcc...../..1ccwwcqwwcc1../.1rcwwCqccwwCr2./.1rqCCqwcqCCqg2./.21rrwrqrrwrr23.'],   // 口水雞
    braised: ['bowl', { s: '#7c2c14', a: '#c05c28', A: '#8a3616', c: '#f4cc98', d: '#a04424', q: '#4a1c10' }, 1, '.....aaaaa....../....aeaaAAA...../....aaaAAAA...../....cccccCq...../..aaadddqaaaa.../.1aeaaAqaeaaAA1./.1aaAAAqaaAAAA2./.1ccccCqcccccC2./.21dddgqgdddd23.'],   // 紅燒肉
    fishhead: ['plate', { a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 2, '.....rrgrr....../...rrRrrrrgrr.../..rrrrgrRrrrrr../.aarRrrrrrRraaA./.aaaqrrgrrqaaaA./.awkwaqrrqawkwA./.aawaaaqqaaawaA./.waaaaqaAqaaaAA./.1wwaqAaaAqaAA1./.11wwwqqqqwAA12.'],   // 剁椒魚頭
    laweimix: ['steamer', { s: '#8a5a30' }, 3, '....rr....nn..../...rprR..nwnN.../..rrprRRqnwNwn../..rprRRrqwnNwN../..rrRRrpqnwNnN../.1RRRrprqNwNNN2.'],   // 臘味合蒸
    steamfish: ['plate', { a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 3, '......g..r...a../....gGgrGg..aA../..aaagaGaraaAA../.aawaaaaaAaaAA../.awkwaaaAaaAqAA./.aawaqaaAaaAq.A./.waaaqaaAaAAq.../.1wwwwwwaaAAq.1./.11.wwwwwwA6112.'],   // 清蒸鮮魚
    lotusleaf: ['plate', { v: '#c89858', a: '#54a848', A: '#286c34', s: '#3a7c3c' }, 2, '.....wnnw......./....wnNNnwww..../...wwwNNwyyYw.../..wWwwwwwyYYwW../.awwnNwwwwwwWWa./.AawNNwwwnnwWaA./.aAawwwwwNNWaAa./.aaAaaWWWWaaAaA./..aAaaAaaAaaAA../.1.AAaaAAaaAA.1.'],   // 荷葉糯米雞
    saltduck: ['plate', { a: '#fff0c8', A: '#d8bc88', b: '#f8d8c8', d: '#dca898', q: '#8c5c4c' }, 4, '.....aaaaaa...../...aaaqaaaqaA.../..abbqabbqabbA../.abbdqbbdqbbdqA./.abddqbddqbddqA./.bbdqbbdqbbdqbA./.1ddqbddqbddqd1./.11gGqqqqqqgG12.'],   // 鹽水鴨
    lionhead: ['bowl', { s: '#f4e4b8' }, 1, '.....nnnnn....../...nnynnnnN...../..nynnnNnnnN..../..nnnNnnnyNNgg../.gnnnnnNnnNNGgg./.gGnNnnnnNNNGGg./.lgGNNNNNNNqgGl./.21gGqqqqqgGl23.'],   // 清燉獅子頭
    dezhouchicken: ['plate', { a: '#dc8c3c', A: '#9a5420', h: '#ffdc94', q: '#54280c' }, 1, '............w.../...........wWww./....aaaa..aawW../..aahhaaqahaaw../.aahhaaqahhaaA../.ahhaaaqahaaaAA./.ahaaaaqaaaaaAA./.aaqaaaaqaaaAAA./.aaaqqaaaqAAAAA./.1AaaaqqqqAAAA1./.11AAAAAAAAAA12./.111gGgqqgGg112.'],   // 鼎嶽扒雞
    braisedbeef: ['board', { a: '#9c5434', A: '#5c2818', c: '#d89c70', q: '#2c100c' }, 3, '....aaaa......../..aaccaaaaa...../..aacaaqacaaa.../.aaaacqaaccaqAA./.aacaaqacaaqcaA./.acaaAqaaacqaaA./.aaaAAqacaaqacA./.AaAAqAaaAqAaAA./..AAAqqAAAqqAAq.'],   // 醬牛肉
    hundredtofu: ['plate', null, 3, '......pPp......./.....pPyPp....../.....wpPpW....../..pPpwwwwWpPp.../.pPyPpqqqpPyPp../.wpPpWqqqwpPpW../.wwwwWg.gwwwwW../.1WWWX1.1wWWWX1./.11g66g66g66g12.'],   // 百花豆腐
    redwinechicken: ['bowl', { s: '#b82c28' }, 2, '.....rrrr......./....rprrrRrr..../....rrrRRqprr.../..1qRRRRqrrrRq../.1rrrqqqrrRRRq2./.1rprrRqqRRqgg2./.21RRRRq66qRR23.'],   // 紅糟雞
    drunkchicken: ['plate', { a: '#ffe08c', A: '#d8a848', b: '#fff4dc', d: '#e0c8a0', q: '#8a5c28', s: '#f0b848' }, 3, '......rr......../....aaarraaa..../..aaqaaaqaaaqA../.abbqabbqabbqAA./.abbqbbbqbbbqbA./.bbdqbbdqbbdqbA./.bddqbddqbddqdA./.1ddqyydqyddqd1./.11yyyrrygGyyy2.'],   // 醉雞
    westlakefish: ['plate', { a: '#9a6a48', A: '#5c3420', q: '#341c14', s: '#7c3c1c' }, 3, '.............a../.....e.g....aA../..aaaaeeaaaaAA../.aawaaaeaAaaAA../.awkwaaaAegAqAA./.aawaqnnAaaAq.A./.Aaaqnnnnnann.../.1nnnnennnennn1./.11nnnnnnnnn112.'],   // 雲澤醋魚
    dongpo: ['plate', { a: '#b04c28', A: '#7c2c14', h: '#e89060', c: '#f4cc98', C: '#d09c64', d: '#943c20', e: '#f4ecc8', E: '#c8b88c', q: '#3c1408' }, 1, '...aaaaeeaaaA.../..ahhaaeeaaaAA../..ahaaaeeaaaAA../..eeeeeeeeeeEE../..aaaaaeeaaaAA../..ccccceEcccCC../..ddddceEddddq../..ccccceEcccCC../..dddddeEddddq../.1qddddeEdddqq1./.11gGqqqqqqgG12.'],   // 醉墨燜肉
    bamboopork: ['plate', { a: '#b85c30', A: '#74300f', h: '#e89c68', c: '#f4cc98', q: '#3c1808', s: '#8c4818' }, 2, '.......y......../......eyY..aaa../.....eyYyqahaaA./..aaaqyYyYqaaAA./.ahaaAqyYYqcccC./.aaaAAqqqqqAAAA./.ccccCqyyqyqqqq./.AAAAqeyYYeyYqq./.qqqqyyYyYqyYYq./.1gqqyYYYqqqqg1.'],   // 春筍燒肉
    hambamboo: ['pot', { s: '#f8ecc4' }, 1, '.......yy......./......eyYY....../...pp.yYyYqpp.../..prrpYyYYprrp../..rwrRqYYqrwrR../..rrRRqeyqrrRR../.4qRRqeyYYqRRq4./.426q6yYyYY6q24.'],   // 火腿燉鮮筍
    yipinguo: ['pot', { s: '#d8963c' }, 1, '....nynnNNgg..../....nnnNNNgGg.../..ppqNNNNqqyyy../.prrpqqqqqyYyYy./.rwrRqwwwqYyYYq./.rrRRqwwWqqqqrr./.4qqqyqWWWqnnR4./.42yYYq66qnNN24.'],   // 蒼嶺一品鍋
    lingzhichicken: ['pot', { s: '#e0a848' }, 1, '....rrrr......../...rffrrR.rrr.../..rrrrrRRrffrR../..RRRRRqqRRRRR../..qnNqyyyyqnNq../..6nNyeyyyYnN6../.416qyyyyYYq624./.426rrqYYq6rr24.'],   // 靈芝燉雞
    springtofu: ['bowl', { s: '#8cdcf8', a: '#f8fdff', A: '#c0dcf0' }, 2, '.......gG......./.....aagGaa...../....aaaaaaaA..../..1aaaaaaaaAA1../.1baaaaaaaAAAb2./.1hbAAAAAAAAbh2./.21bhhbbbbhhb23.'],   // 靈泉豆腐
    hundredbirds: ['stand', { a: '#e08830', A: '#a0521c', h: '#ffd890', q: '#5c2810' }, 1, '.rrr...r.y.yry../.aaa...y.r.r.y../.ykaA..r.yrry.../..aaA..rryyrr.../..aaaAaaarrA..../..ahhahhaaaaA.../..ahaahaaqaAAA../.1aaaaaaqaaAAA2.'],   // 百鳥朝鳳
    jadeshroomstew: ['pot', { s: '#f4f0cc', q: '#2c6454' }, 1, '.....tttt......./...ttteettTq..../..tteetttTTTcc../..TTTTTTTTqcCc../..qqqqtTqqcCcC../..yyyqtTqyycCqc./.4yeyyqqyeyyYq4./.426YYYrr6YYY24.'],   // 玉髓仙芝燉
    icecodsteam: ['plate', { a: '#f4fbff', A: '#9cc4e4', q: '#34608c', s: '#8cc8ec', B: '#6890b8', h: '#ffffff' }, 1, '............b.../.....hhhh..bhb../...hhaAaaah.b.../..haaaAaaaAaqg../.haAaaaAaaaAqGg./.aaaAaaaAaaaAqG./.aAaaAaaaAaaaAq./.aaAaaAaaaAaaaA./.BAaAaaAaaaAaAA./.1BBAAAaAAaaAAg./.1gBbBBBAAAAAgG./.11gbbBBBBBBq12.'],   // 冰鱈清蒸
    samsarafeast: ['stand', { a: '#ffb0c0', A: '#e06c8c', h: '#ffe4e0', q: '#584080' }, 1, '.....yyyyyY...../...yyvwwvvVgY.../..yqvwwwwvqgGY../.tTtqvwwvqaaqgG./.TtTtqqqahaaaqg./.wwwTtTqaaaaAqg./.TwwTtTqaaaAAqG./.1TTTTqqqAAAqG2.'],   // 輪迴宴
    thundercustard: ['bowl', { s: '#ffd858' }, 2, '......ppp......./.....ppPPp....../....11p..P11..../..11yyyrryyy11../.1eyyyvvyyyyYY2./.1eyyyyvvyyyYY2./.21yyyyvyyyYY23.'],   // 鳳卵雷蒸蛋
    wushifeast: ['stand', { a: '#f4f8ff', A: '#b8c8e8', q: '#4c4c84' }, 1, '.......yy......./....aaqyyyyaa.../..aaaaaqqyyqaa../.aaavvaaqyqvvaA./.aavvyvaqqvyvVA./.AavyyvVafqvyVA./..AqvvVfrfrqVA../.1AAAAqrRRrqAA2.'],   // 九霄雷宴
    dangguiduck: ['bowl', { s: '#6a3a1c' }, 1, '..........wWw.../.....nnnnwW...../....nynnnNq...../...nynnnNNNcc.../..1nnnnNNKqCcc../.1rrnNNNKKqcCcC./.1rR6KKKyy66CC2./.21676yy6766623.'],   // 當歸鴨
    tianmafish: ['pot', { s: '#f0e6cc', a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 2, '.....aaaA......./...waaaaqAAnnn../..waawaaaqnNcNn./..aawkwaaqNcccN./..aaawaaqqqNcNq./.41Waaaqq6CccC4./.426cCCc6gCCC24.'],   // 天麻燉魚頭
    kaixuanchicken: ['plate', { a: '#f8cc70', A: '#b87828', b: '#fff0d0', d: '#e0b880', q: '#6c3814', s: '#c87828' }, 1, '.....r..f......./....rfrfyfr...../...rfyfrfyfr..../...RrfrRrfrRq.../..aaqRRqqRRqaA../.abbqabbqabbqAA./.abbqbbbqbbbqbA./.bbdqbbdqbbdqbA./.bddqbddqbddqdA./.1ddqnndqnddqn1./.11nnnynnnyNnn2.'],   // 焰耳醉雞
    tieshenstew: ['pot', { v: '#8a6044', u: '#e0c090', s: '#9c5a2c', a: '#5c6080', A: '#2c3046', h: '#a8b0d0', q: '#14141f' }, 1, '..........wwW.../...h.h.h.qwWW.../..aaaaaaaAqWtq../.hahahaaAaAqWWq./.aaaAaAaAaAqqt../.qAAAAAAAAqh.hq./.4rwwWqhahaaaaA./.42rWqaaaAaAaA4.'],   // 玉筍燒海參
    beefradish: ['pot', { s: '#b0581c' }, 2, '.....nnnn......./....neNNNNyyy.../....nNNNKKeyyY../..yyqNNKKqyyYY../..eyyYqqqnnnnq../.4yyYYq6neNNNK4./.426g666qNNKK24.'],   // 蘿蔔燉牛腩
    crabdou: ['plate', null, 2, '......yyY......./....wwyYYww...../...wwwwwwwwW..../.r.wWwwWwwwW.r../.rrqWWWWWWWqrr../.rrrrrrrrrrrrr../..rpprrrrrrRR.../.rrrrrrrrrRRRr../.r.rRRRRRRRR.r..'],   // 芙蓉蟹斗
    babaoduck: ['plate', { a: '#dc7c34', A: '#944418', h: '#ffd498', q: '#54200c', s: '#c89050' }, 1, '.....ahaaaA...../.....haaaAA...../......aaAA..y.../.....rrrrrryr.../....ahaaaaaAq.../...ahhaaaaaaA.../..ahhaaaaqwwwA../..ahaaaaqwrwgwA./..aaaaaaqwwnwwq./.1AaaaaAqrwwgwr./.11AAAAAqwnwrwq./.11ggAAqqqqqqg2.'],   // 八寶葫蘆鴨
    yunrongtofu: ['plate', { s: '#88aee0', q: '#3c5c94', a: '#d8ecff' }, 1, '.....ab.aab...../....ahhahhhb..../.....pnppPP...../.....wwwwwW...../.....wwwwWX...../..ahahbqaahhab../..hahhbqhhahhb../..pnppPqppnpPP../..wwwwWqwwwwWW../.1wwwWXqwwwWWX1.'],   // 雲茸釀豆腐
    // ---- 燒烤 ----
    mushroomskewer: ['', { a: '#c88c54', A: '#8a5228', q: '#4a2814' }, 1, '..........aaaN../.........acAaaa./.........aAcAaA./.........qaacAA./......aaaqAAAA../.....acAaaqAA.../.....aAcAaA...../.....qaacAA...../..aaaqAAAA....../.acAaaqAA......./.aAcAaA........./.aaacAA........./..AAAA........../.N..............'],   // 烤香菇串
    grillfish: ['pan', { v: '#4a444e', s: '#c8381c', a: '#e8a468', A: '#a8602c', q: '#5c2414' }, 3, '.11111111111112./.16grrg66rgr662./.16aaaaaq66aaA2./.1awkaAaAaaAA62./.1aaaaAaAaAA662./.16AAAAAq66AAA2./.1r6qq6rr6qq662./.16gr6grg6rg6r2.'],   // 烈陽烤魚
    charsiu: ['board', { a: '#f0705c', A: '#b83828', q: '#4c1414' }, 2, '.....AAA......../....AaaaA......./...AaeaaqAA...../..qAaaaAqaaA..../..AqAaaAqeaaA.../.AaqAaAqaaaAqA../.AaeqAAqaaAqaaA./.AaaaqqAaAqaeaA./.qAaaAqqAqAaaaA./..qAAAAqqqqAAAq.'],   // 蜜汁叉燒
    roastduck: ['plate', { a: '#d8743c', A: '#8c3818', h: '#ffd8a0', q: '#4a1c10' }, 1, '...aa.........../..aaaa........../.yyaka........../...aaA........../...aA.........../...aaA.aaaa...../...aaaahhaaaaaA./..aaahhaaaqaaAA./..aahaaaaqaaAAA./.1aaaaaqqaaAAA1./.11AAAAAAAAAA12./.111gGqqqqqgG12.'],   // 脆皮燒鴨
    honeywings: ['plate', { a: '#f0a43c', A: '#b06018', h: '#ffe4a0', q: '#5c2c0c' }, 2, '...aa......aa.../..ahaA....ahaA../..aNaA...aaNaA../.ahaA...ahaaA.../.ahaAq.qahNAq.../.aaaNaqqaaaaaA../.qAahaaAqAahNaA./..qAaNaaAqAaaaA./.1qqAAAAqqqAAA1./.11gGqqqGgqqgG2.'],   // 蜜汁烤雞翅
    beggarchicken: ['', { a: '#f0b050', A: '#b46c20', h: '#ffe4a0', b: '#b88c60', B: '#7c5434', q: '#4c2c18' }, 2, '...bbb....bbb.../..bbBBb..bbBBb../.bBBBq.aa.qBBBB./.bBBqaahhaaqqBB./.bBqgahaaaaAgqB./.BqggaaaaaaAggq./.qgGgaaaaaAAgGg./.bgGGgAAAAAgGGb./.bbBGGggGgGGBbB./.bBBBbbBBbbBBBB./..BBbbBBBbBBBB../...BBBBBBBBBB...'],   // 叫化雞
    lambskewer: ['', { a: '#d88c54', A: '#9a4c28', q: '#4a2014' }, 1, '...........aaAn./..........ayAAq./.........wcAaAq./.........cCqAq../.......aaAWq..../......ayAAq...../.....wcAyAq...../.....cCqAq....../...aaAWq......../..ayAAq........./..aAyAq........./..AAAq........../.nqqq.........../.n..............'],   // 孜然羊肉串
    roastleg: ['board', { a: '#c87838', A: '#8a4820', h: '#f0b878', q: '#4a200c' }, 1, '............ww../............wWw./...........wWw../....aaaa..wW..../..aahhaaaaAW..../.ahhaarnaaAA..../.ahaaaaagaAA..../.aaraaaanaAA..../.aaaangaaAAq..../..AAAAAAAAq.....'],   // 烤全羊腿
    beefribs: ['plate', { a: '#a8582c', A: '#6c3018', h: '#dc9058', q: '#3a160c', s: '#c83c1c' }, 1, '..w...w..w...w../.wWw.wW..wW.wWw./..wW.wW..wW.wW../..wWqwWqqwWqwW../..ahhaahhaahha../.ahaaqahaqahaaA./.aayaqaaaqayaAA./.aaaaqayaqaaaAA./.AaaAqAaAqAaAAA./.1AAAqAAAqAAAA1./.11rf6fr6rf6r12.'],   // 炭烤牛肋
    phoenixlamb: ['board', { a: '#e85428', A: '#982814', h: '#ffb060', q: '#4a100c' }, 1, '...yfy..y...ww../...fyf.yfy..wWw./..yffyyfyfywWw../..ffaaaaffwW..../..aahhaaaaAWy.../.ahhaaraaaAAfy../.ahaaaaaagAAff../.aaraayaaaAAf.../.aaaaaaaaAAq..../..AAAAAAAAq.....'],   // 火鳳烤羊
    emberlamb: ['plate', { a: '#c04c28', A: '#7c2418', h: '#f0945c', q: '#3c100c', s: '#f07828', c: '#ffd8a0' }, 1, '.....yfy...w..../..w..fyf..wWw.../.wWw..f...wW.w../..wWq....wWqwWw./...wWqaaawWqwW../..haawWaaaqawW../.haccaaaaqhaaaA./.haccaaaAqaccaA./.aaaaaaAqaaccaA./.1qAAAAqqaaaAAq./.11fyffyyfAAff2.'],   // 火鹽烤羊排
    mintlamb: ['plate', { a: '#b86438', A: '#7c3a1c', h: '#e8a878', q: '#3c180c', s: '#b8dca8', c: '#f4d8b0' }, 1, '...w....w....w../..wWw..wWw..wWw./..wW...wW...wW../.qwWq.qwWq.qwWq./.haaaqhaaaqhaaA./.hacaqaacaqacaA./.accaqaccaqccaA./.aaaAqaaaAqaaAA./.qAAqgqAAqgqAAq./.1gGgGgGggGgGg1./.11GggGgGgGgG12.'],   // 薄荷烤羊排
    dengying: ['plate', { s: '#8a2018' }, 3, '...ff..ff..ff.../..fyyfqyyfqyyf../..fyyrqyyrqyyr../.rfyyrqyyrqyyrR./.rryyrqyyrqyyrR./.rrfrRqrrRqrrRR./..rrRwqrRqwrRR../.1.RRqwRRqRRw11.'],   // 燈影牛肉
    dongcangduck: ['plate', { a: '#f0a030', A: '#a85c14', h: '#fff0b0', q: '#5c2c0c' }, 1, '...aa.........../..aaaa........../.yyaka........../...aaA...hh...../...aA..hhwwh..../...aaAahwhhwhh../...aaahwhaahwhA./..aahhwaaqaaaAA./..aahaaaaqaaAAA./.1aaaaaqqaaAAA1./.11AAAAAAAAAA12./.111gGqyyyqgG12.'],   // 冬藏蜜釀鴨
    // ---- 甜品 ----
    ricecake: ['plate', { s: '#a8c4dc', q: '#8c7c74' }, 2, '.....hhhhhh...../.....wwrrwW...../.....wwwwwW...../.....WWWWWX...../..hhhhhqqhhhhh../..wrrwwWqwwrrW../..wwwwwWqwwwwW../..wwwwwWqwwwwW../.1WWWWWXqWWWWX1.'],   // 甜米糕
    chongyangcake: ['plate', { v: '#b86c40', s: '#7c3c24', q: '#8c3c20' }, 1, '.......rr......./.......rrrr...../.......n......../...yrryqyrryy.../..yyRRyyyRRyyY../..cccccccccccC../..RRRRRRRRRRRD../..cccccccccccC../..RRRRRRRRRRRD../..CCCCCCCCCCCC..'],   // 重陽花糕
    redbeansoup: ['bowl', { s: '#a03c34' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..11r6R66SSR11../.1667rR66r666R2./.1rR6776rR6rR62./.2167rR676R6623.'],   // 紅豆沙
    honeysesame: ['plate', { s: '#8a2c20', q: '#8a4a10' }, 3, '......yywy....../.....yeyyyY...../.....wyyyYY...../...qqqqYYqqqq.../...ywyyqqyywY.../..yeyyyYqyeyyY../..yyywyYqywyyY../.1ywyyYYqyyyYY1./.11yYYY66yYwY12.'],   // 蜜汁煎堆
    sugarlotus: ['plate', { s: '#a8482c', a: '#dc7c50', A: '#98442c', h: '#ffbc90', q: '#5c2014' }, 1, '....hhhh......../...haaaaA.hh..../..haqaaqaAqaA.h./.haqwaaqwaAqaAa./.haawqaawaAaAqa./.haaaqwaaaAaAqa./.haqaawaqaAaAqA./.haqwaaqwaAaAqA./..haawaawAqaAqA./.1qaaaaaAqqAqAq./.11qAAAAyyqqyy1.'],   // 糯米糖藕
    osmcake: ['plate', { s: '#a8d0bc', a: '#ffeca0', A: '#e8b850', h: '#fffbe0', q: '#a8702c' }, 3, '.....hhhhhhh..../....haafaaaaA.../....aaaaaafaA.../....AAAAAAAAq.../..hhhhhqhhhhhh../.haafaaqaaafaaA./.aaaaafqafaaaaA./.1AAAAAqAAAAAA1.'],   // 桂花糕
    tangyuan: ['bowl', { s: '#f8e4b0', q: '#8a6a50' }, 2, '......www......./.....whwwW....../.....wwwWW....../..1wwqWWWqwww1../.1whwwqqqwkkkW2./.1wwwWW66wkkWW2./.21WWW6666Wkk23.'],   // 雲澤湯圓
    lotussoup: ['', { a: '#e8f6ff', A: '#a8d0f0', v: '#8cc0ec', V: '#4c84c0', h: '#ffffff' }, 1, '......hh......../....h.hh.h....../...hahhhhah...../...ahhyyhha...../.aahahyyhahaaa../.haAAaaaaAAaaA../.vhaaaaaaaaavV../..vhvvvvvvvvV.../...vvvvvvvVV..../....vvvvVV....../......vV......../......vV......../....hvvvvV....../...vvvvvVVV.....'],   // 雪蓮甜羹
    honeypeach: ['plate', { a: '#fca8ac', A: '#e0687c', h: '#ffdcd4', q: '#8c3048', s: '#e8b040' }, 1, '.......n......../...ggg.nggg...../....gGgngGg...../....yyyyyyy...../...yeyyyyyyY..../..hyyayYaayYa.../..haYaaaqaaYaA../..aaaaaaqaaaAA../..aaaaaaqaaAAA../..aaaaaqaaAAAA../.1qAaaaaaAAAq11./.11yyAAAAAyyy12.'],   // 蜜露蟠桃
    lotuscongee: ['bowl', { s: '#f4eaf4' }, 2, '......hh......../....h.hh.h....../....bhhhhb....../..1hhbhyhbhh11../.16bhbyybhb6662./.1rR6bbbb66rR62./.21RD6rR66RD623.'],   // 雪蓮八寶粥
    starriver: ['bowl', { s: '#3c4cb0' }, 2, '......y........./.....yey...h..../....11y1111...../..1166v6h66y11../.166vbbv66hyh62./.1hvbhhbbv6y662./.216vvbbhbvv623.'],   // 星落銀河
    peachfeast: ['stand', { a: '#ffb0b4', A: '#e8708c', h: '#ffe4dc', q: '#a03c5c', s: '#ffd0a0' }, 1, '.....gGgG......./.....aaqaA....../....ahaqaaA...../....aaaqaAA...../..gGqaaAAqGg..../..aaqqqqaaqaA.../.ahaqaAqhaqaaA../.1aaqAAqaaqAAA2.'],   // 蟠桃仙宴
    xiapeachjelly: ['stand', { a: '#ff9cb0', A: '#dc5c84', h: '#ffe0e8' }, 1, '......gG......../.....aaaaa....../....ahhaaaA...../...ahhyyaaaA..../...ahayyyaaA..../...aaaayyaAA..../..aaaaaaaaaAA.../.1AaAaAaAaAAAA2.'],   // 流霞蟠桃凍
    jinghuacake: ['plate', { s: '#98a4d8', a: '#c0c8ff', A: '#7c88d8', h: '#f0f2ff', q: '#3c4484' }, 2, '.....hh..hh...../....haaqqaah..../..hhqaaaaaaqhh../.haaaqaAAaqaaaA./.haaaaAyyAaaaaA./.qaaaAyeeyAaaAq./.haaaaAyyAaaaaA./.aaaaqaAAaqaaAA./.1AAqaaaaaaqAA1./.116qAAqqAAq612.'],   // 鏡花酥
    starrootcake: ['plate', { s: '#a8b0ec', a: '#7c84dc', A: '#484c9c', h: '#c0ccff', q: '#242858' }, 2, '.....hhhhhhh..../....haaayaaaA.../....aaayeyaaA.../....aaaayaaaA.../....AAAAAAAAq.../..hhhhhqhhhhhh../.hayaaaqaaahaaA./.ayeyahqayaaaaA./.aayaaaqaaaayaA./.1AAAAAqAAAAAA1.'],   // 星藕桂花糕
    gancaobean: ['bowl', { s: '#8c3830' }, 1, '....yy........../....yyyy......../......YYyy....../....111qYYyy..../..11rR66qqYY11../.16rRRr66rR6q62./.166RR6rRRr6rR2./.2166rR6RR66R23.'],   // 甘草紅豆湯
    layercake: ['plate', { s: '#bcdccc', a: '#fff8e4', A: '#e8d4ac', b: '#f0a848', B: '#c07424' }, 1, '....hhhhhhhh..../...hrhhhhrhhw.../..hhhhyhhhhwww../..aaaaaaaaaaAA../..bbbbbbbbbbBB../..aaaaaaaaaaAA../..bbbbbbbbbbBB../..aaaaaaaaaaAA../..bbbbbbbbbbBB../.1AAAAAAAAAAAA1.'],   // 酒釀千層糕
    qikonglotus: ['plate', { s: '#c8503c', a: '#e88c70', A: '#a84c3c', r: '#ffc4a8', q: '#7c2c28' }, 1, '.....rrrrrr...../...rraaaaaaAA.../..raaqqaaqqaaA../..raawwaawwaaA../.raaawwaawwaaaA./.raqqaaqqaaqqaA./.raqwwaqwwaqwwA./.aaawwaawwaawwA./.aaaaqqaaqqaaAA./..aaaqwwaqwwAA../.1qAaawwaawwAq1./.11yyAAAAAAyy12.'],   // 七孔糯米藕
    yueguiyuanzi: ['bowl', { s: '#f8ecc4' }, 1, '.....yy..y....../....yeyyyey...../.....yygGy....../....www1www1..../..1whwWwhwWww1../.1wwqWWqWWwhwW2./.1whwyqwwwqWWy2./.21WWWyqWWWyy23.'],   // 月桂酒釀圓子
  };
  // 36＋1 道支線「請吃一道菜」（v32qdish.js），第五項是蒸氣或星芒
  const QUEST_ART = {
    'lian.1': ['bowl', { v: '#7ca0b8', u: '#e0f0ff', s: '#dcecf0' }, 2, '......h.h.h...../....h.hWhWh.h.../...WhWhWhWhWhW../..1WhWhWhWhWhW../.1hWhWhrrWhWhW2./.16WhWhWhWhWh62./.216W6hWhWh6623.', fxSteam()],   // 千絲豆腐
    'lian.4': ['stand', { v: '#c49438', u: '#fff0a0', a: '#fffaf0', A: '#d0c4ac' }, 1, '......a.a.a...../....a.aAaAa.a.../...AaAaAaAaAaA../..aAaAaAaAaAaA../..aAaAayyAaAaA../.aAaAaAyyaAaAaA./.aAaAaAaAaAaAaA./.1AaAaAaAaAaAA2.', fxCombo(fxSteam(), fxGlint([[1, 2], [14, 1]], '#fff4a0', true))],   // 林家千絲羹
    'mo.1': ['pot', { v: '#7a6858', u: '#b8a890', s: '#fdf8ec' }, 1, '............nN../...........nN.../..........nN..../.....111.nN1..../...116666NN611../..166w66nNNN62../.416w666NNNN624./.42166W66NN6234.', fxSteam()],   // 開倉粥
    'shan.2': ['', { v: '#a88058', V: '#6a482c', h: '#dcb488', s: '#fff0bc', S: '#e8c878' }, 2, '.......hhhhhhh../......hSSSSSSSv./......hssssssSv./......vhssssSvV./......qvhhhhhVV./..hhhhhhqvvvvVV./.hSSSSSSvqvvVV../.hsssssSvqVVV.../.vhsssSvV......./.vvhhhhVV......./..vvvvVV......../...VVVV.........', fxSteam()],   // 平安酒
    'jiu.1': ['flask', { v: '#e8d8b0', u: '#d8a438', s: '#f8dc68' }, 1, '.........yy...../........yfy.yy../.........yyyfy../...........yy.../................/....yy........../...yffy........./....yy..........', fxSteam()],   // 月桂溫酒
    'xuan.2': ['bowl', { v: '#7c9874', u: '#dce8d0', s: '#b8cc78' }, 2, '.....wwwww....../....wwwwwwW...../...wwwgwwwwW..../..1wwwGwwwwW11../.16wwwwwwwWW662./.1696WWWWWW6g62./.2166gG666gG623.'],   // 清茶泡飯
    'jinling.1': ['bowl', { v: '#b47858', u: '#70442c', s: '#f8ecd4' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..116666nSSn11../.166w6nnNNnn662./.16666nNFNNn6w2./.216w66nnnn6623.', fxSteam()],   // 焦底糖粥
    'shenyan.1': ['bowl', { v: '#a83424', u: '#f0c050', s: '#d8381c' }, 1, '............nN../...........nN.../....rr....nN..../...rRrrg.nNr..../..1rrRRrcccCcr../.1cCCrrcCCCccCr./.1rcccCCcccCCc2./.21rCcccCCccr23.', fxSteam()],   // 辣子擀麵
    'aishan.2': ['board', { v: '#946238', u: '#d09858', a: '#b8682c', A: '#74381a', h: '#e8a468', q: '#4a200c', y: '#f0c860' }, 1, '..ww............/.wWw............/..wWw.........../....Ww..aaaa..../....WAaaaahhaa../....AAaayaahhaa./....AAayaaaaaha./....AAaaaayaaaa./....qAAaayaaaaA./.....qAAAAAAAA..', fxSteam()],   // 沙海羊腿
    'baizhi.1': ['bowl', { v: '#a86c48', u: '#e8c488', s: '#e8b868' }, 1, '....gg........../.....gccc......./.....cccCC....../....1ccCcCc1..../..1rrqcC6cCc61../.1rpRR6cC66cC62./.1rRRDq66crrc62./.21RD6666rRRD23.', fxSteam()],   // 參棗湯
    'baizhi.3': ['teapot', { v: '#68382c', u: '#d89844', s: '#b85028' }, 1, '..rrr.........../.rfyrR........../.RRRRR........../...n............', fxSteam()],   // 靈芝夜茶
    'moyu.2': ['flask', { v: '#485068', u: '#98a4c0', s: '#ebe4cc', e: '#fff0b0' }, 1, '..........ee..../.........ee...../.........ee...../.........eee..../..........ee....', fxSteam()],   // 守夜溫酒
    'aniu.4': ['bowl', { v: '#9e886c', u: '#d8ccb8', s: '#e0b878' }, 1, '............nN../...........nN.../..........nN..../....cccc.nN...../..ccCCCcccCcc.../.1cCcccCCCccCc2./.1ccCCgGccCCcC2./.21CcccgGCccC23.', fxSteam()],   // 兩文陽春麵
    'sunpo.1': ['', { v: '#c8845c', V: '#7c4828', h: '#f0b890', a: '#f0c878', q: '#4a2814', s: '#d88c2c' }, 1, '......hhvV....../.......vV......./....hhhvvvvV..../...hhvvvvvvvV.../..hvvvvvvvvvVV../..qqqqqqqqqqqq../..hhvvvvvvvvVV../..hvvvvvvvvvVV../..hvaaaaaaaaVV../...vvvvvvvvVV.../....vvvvvVVV..../.hhhhhvvvvvvvVV./..VVVVVVVVVVVV..', fxSteam()],   // 聽雨軒焙茶
    'qiushui.1': ['', { a: '#d89858', A: '#8c5028', h: '#f0c48c', q: '#54280e', n: '#c8a070', N: '#8a6a40' }, 1, '............nN../......hh..aaN.../.....hahaaaaA.../....haqaahaaaA../...haqaahakaaA../...aqaahqaaaaA../..aqaaaqaaqaA.../..aaaaqaaaqA..../.a.aaqaaaAA...../.aaaaaaaAA....../.aaNaAAA......../..AAa.........../.nAaA.........../.N.AA...........', fxSteam()],   // 船頭烤魚
    'laohuai.2': ['cup', { v: '#c89854', u: '#f0d080', s: '#f8c440' }, 1, '...........nN.../..........nN..../.........yyY..../........YyYy..../...11111yYyY1.../..169966YyYy61../..16966666y662../..216666666623..', fxSteam()],   // 溫蜜水
    'xiefu.1': ['plate', { v: '#a89478', u: '#78644c', a: '#f8cc58', A: '#cc8424', h: '#fff0a8', q: '#54280e' }, 4, '.....aaaaa....../...hhaaaNaaa..../..hhaaNKNaaaaA../..haaaaNNaaaaAA./.aaagaaaaaagaaA./.aaaaaaaaaaaNNA./.1AaaaagaaaNKKq./.11AAAAAAAANN12.'],   // 無譜蛋餅
    'lubu.1': ['', { a: '#d89850', A: '#8c5420', h: '#f8cc8c', r: '#a83c28', R: '#6c1c18', q: '#542c10' }, 3, '.....hhhhhh...../...hhaaNaaahh.../..haaNaaaNaaaaq./.haaaaaNaaaaqrr./.haNaaaaaaqrrRr./.aaaaNaaqrrRrrR./.aaaaaaqrRrrRRA./.AaaaaAqrrRRAAA./.AAAAAAqAAAAAA../..AAAAAAAAAAA...'],   // 行軍肉餅
    'haire.1': ['pot', { v: '#486c88', u: '#a8d0ec', s: '#fdf8ea', a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 1, '..........aa..../..........aAA.../.....aaaa.aAA.../...aaaaaaaaAA.../..aakaqaaaAAq.../..aaaaqaaAAqww6./.41waaaaAAqwwW4./.426ww66gg6WWX4.', fxSteam()],   // 岸上魚湯
    'tiangu.1': ['bowl', { v: '#c89048', u: '#f4d068', s: '#98343c' }, 1, '.........yy...../........yY....../.........yy...../....11111yY1..../..11rR6yyyYr11../.16rRyyYYyyYR62./.1rR6yYrRYyrR62./.216rR6YYyrR623.'],   // 蜜熬紅豆
    'hailao.1': ['pot', { v: '#4c3834', u: '#e04828', s: '#d42414', a: '#a8c0d0', A: '#64809a', q: '#3c4c60' }, 1, '............g.../....aaaa...gr.../..aaaaaaqA.rRr../..aawaaaaqA.rR../..awkwaaaqA1rR../..aawaaaqAA6Rr2./.41aaaaqqA6rr24./.426rrAqgg6r234.', fxSteam()],   // 七碗湯
    'zhongwan.1': ['bowl', { v: '#e8e0d4', u: '#d08890', s: '#f8f0dc' }, 1, '............sS../...........sS.../.....yy...sS..../....1yfy1sS1..../..11wwyywSSw11../.1wWwwWwwwWww62./.16wwWwrwwwWww2./.21wWwwWwWww623.'],   // 三日酒釀
    'qing.4': ['', { v: '#88a894', V: '#4a6454', h: '#c4dcc8', r: '#e84838', R: '#9c241c' }, 1, '......rrrr....../.....rprrrR...../.....rrrrRR...../....rrrrrrRR.r../....vvvvvvvVrrr./...hvvvvvvvVVr../..hvvvvvvvvvVr../..rrrrrrrrrrrR../..hvvvwwwwvvVV../..vvvvwRRwvvVV../..vvvvwwwwvvVV../..rrrrrrrrrrRR../...vvvvvvvVVV.../....VVVVVVVV....'],   // 山門年酒
    'jiu.4': ['flask', { v: '#d8e4f4', u: '#94b8e8', s: '#e8f4ff' }, 1, '..........h...../........hbhbh.../........bhyhb.../.........bhb..../................/....hh........../...hyyh........./....hh..........', fxGlint([[14, 1]], '#e0ecff')],   // 雪蓮月酒
    'xuan.4': ['bowl', { v: '#7a6858', u: '#b8a890', s: '#d8a868' }, 1, '......rrrr....../....rrffyrrR..../...rffrrryrrR.../...RRRRRRRRRR.../..11qqqnNqqq11../.16w66nnN66wW62./.1wwW66nN6WWX62./.216X6g66gg6623.', fxSteam()],   // 靈芝齋湯
    'jinling.4': ['', { a: '#ffbc3c', A: '#c87c14', h: '#fff0a8', q: '#8c5008', n: '#d8b078', N: '#8c6838' }, 1, '....hh...hh...../...haA..haA...../...haaaaaaA...../..haaaaaaaaA..../..haqaaaqaaA..../..haaaqaaaaA..../..qaaaaaaaAA..../...hhaaaaAA...../..haahaaaaaA..../..haahhaaaAA..../...aaaaaaAA...../...qAAnNAAq...../......nN......../......nN........'],   // 金鈴糖人
    'shenyan.4': ['flask', { v: '#c84234', u: '#f4c850', s: '#f8ecc4' }, 6, '....yy........../...yffy........./....yy..........', fxSteam()],   // 團圓酒
    'aishan.4': ['', { a: '#c0703c', A: '#7c3c1c', h: '#eca870', n: '#b08858', N: '#6c4828', k: '#3a2420' }, 2, '.....hhhhhh...../...hhaaaaaaaA.../..haaNaayaNaaA../.nhayNaaaNyaaAn./.nNaNaaaNaaNAAN./..aaNayaNaaNAA../...AANAANAAAA.../.....AAAAAA...../...y...y...y..../.y.fy.yfy.yf.y../.fyffyffyffyfy../.ffrffrffrffrf../.NkNNkNNkNNkNN..', fxSteam()],   // 送行烤羊
    'baizhi.4': ['crock', { v: '#6c4034', u: '#d8a448', s: '#c87c3c' }, 1, '...gcc...rrrr.../...ccCqrrffyrR../..cCcCqrfrrrrR../..qcCcCqRRRRRq../...1cCqC6nN61.../...116C66nN11.../...2111111123...', fxSteam()],   // 參芝湯
    'sunpo.4': ['', { a: '#7ca050', A: '#44682c', h: '#b0cc78', w: '#f8f0dc', W: '#d0c4a4', r: '#d84838', q: '#2c4420' }, 2, '.....hhhhhh...../...hhaaAaaahh.../..haaAaaaaAaaa../.haAaaaAAaaaAaA./.haaaaAqqAaaaaA./.aaAaaaAAaaAaAA./.qaaaAaaaaAaaAq./.wwqaaaaaaaaqWW./.wwwwqqqqqqWWWW./.wwwwwrrrrWWWWW./..wwwwrwwrWWWW../....WWrrrrWW....'],   // 雲來茶餅
    'lubu.3': ['board', { v: '#583424', u: '#d8a040', a: '#b04c34', A: '#642018', c: '#e8b490', q: '#300c0c' }, 2, '.....aaaaaa...../...aaaacaaaaA.../..aacaaaaacaaA../..aaaacaaaaaAA../..qAaaaaacaAAq../.aaqAAAAAAAqaaA./.acaqqaaaqqaacA./.aacaqacaaqacaA./.aAaaqaacaqaaAA./..AAAqAAAAqAAAq.'],   // 無雙牛肉
    'haire.3': ['bowl', { v: '#386890', u: '#98d4f4', s: '#dcecf0', a: '#a8c0d0', A: '#64809a', q: '#3c4c60', d: '#a83c34' }, 1, '.........rrr..../....aaa.rPprr.../..aaaaaqrp..Pr../..aawaaaqA..dP../.aawkwaaqAA1Pp1./.1aawaaqAA6pPp2./.16aaaqqAppP662./.2166AAgg6ww623.', fxSteam()],   // 歸人魚湯
    'tiangu.3': ['pot', { v: '#783430', u: '#c87868', s: '#8c262c' }, 1, '............nN../...........nN.../..........nN..../.....111.nN1..../...1169r6NN611../..166r66nNNN62../.41r6666NNNN624./.42166R66NN6234.', fxSteam()],   // 不賣紅豆沙
    'zhongwan.3': ['cup', { v: '#c84438', u: '#f4c850', s: '#e89c28', y: '#ffe060', f: '#fff6c0' }, 5, '...1111111111.../..166y66666661../..16yfy66y6662../..216y66yfy623..', fxSteam()],   // 除夕桂花茶
    'huiming.1': ['plate', { v: '#749478', u: '#dce8d8', a: '#b06830', A: '#6c3814', h: '#e8a868', c: '#fff0d0', C: '#d8bc90', d: '#c88c50', e: '#f4ecc8', E: '#c0b080', q: '#3a2010' }, 1, '...aaaaeeaaaA.../..ahhaaeeaaaAA../..ahaaaeeaaaAA../..eeeeeeeeeeEE../..aaaaaeeaaaAA../..ccccceEcccCC../..ccccceEcccCC../..ccccceEcccCC../..dddddeEddddq../.1NnnNqqqqNnnNq./.11NnccNNccnN12.', fxSteam()],   // 素東坡肉
    'xueshou.1': ['bowl', { v: '#4c6c8c', u: '#c8dcf0', s: '#fdfbf4' }, 1, '............sS../...........sS.../..........sS..../....11111sS1..../..116cc66SS611../.16cCCc66ccC662./.166ccC6cCCc662./.21666666cc6623.', fxSteam()],   // 雪白雞粥
    'huiming.3': ['pot', { v: '#8c6a4c', u: '#d8b888', s: '#c87c70' }, 1, '............nN../...........nN.../..........nN..../.....111.nN1..../...11rR66NN611../..166w6rRNNN62../.41rR66wNNNN624./.4216rR66NN6234.', fxSteam()],   // 全鎮紅豆粥
  };

  function buildPal(p) {
    const sh = (c, t) => PX.shade(c, t);
    const out = Object.assign({}, BASE, p || {});
    if (out.v && !out.V) out.V = sh(out.v, -0.32);
    if (out.v && !out.u) out.u = sh(out.v, 0.28);
    if (out.a && !out.A) out.A = sh(out.a, -0.28);
    if (out.a && !out.h) out.h = sh(out.a, 0.35);
    if (out.b && !out.B) out.B = sh(out.b, -0.28);
    return out;
  }

  function renderSpec(spec, size) {
    const [form, palSpec, extra, fx, opts] = spec;
    const P = new MonPix(size);
    const draw = FORMS[form] || FORMS.stirPlate;
    draw(P, Object.assign({}, opts || {}, { extra }));
    const c = P.render(buildPal(palSpec));
    if (fx && typeof document !== 'undefined') fx(c.getContext('2d'), size);
    return c;
  }

  // 照 ART 的點陣畫一道菜（只有 16×16 一種大小）；spec 是 SPECS 那一份，借它的器皿顏色和蒸氣、星芒
  function renderArt(art, spec) {
    const [ves, own, y0, rows, fx0] = art, pal = own || {}, sp = (spec && spec[1]) || {}, sh = (c, t) => PX.shade(c, t), P = new MonPix(16);
    const v = pal.v || sp.v || '#c8b8a0', u = pal.u || sp.u || sh(v, 0.3), s = pal.s || '#e8c070';
    if (ves) P.dots(VES[ves][1].split('/'), 0, VES[ves][0]);
    P.dots(rows.split('/'), 0, y0);
    const c = P.render(Object.assign({}, INK, { 1: sh(v, 0.42), 2: v, 3: sh(v, -0.2), 4: sh(v, -0.42), 5: u, 8: sh(u, -0.24), 6: s, 7: sh(s, -0.18), 9: sh(s, 0.3), o: BASE.o }, pal));
    const fx = fx0 || (spec && spec[3]);
    if (fx && typeof document !== 'undefined') { const g = c.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-over'; fx(g, 16); g.restore(); }   // 蒸氣、星芒畫在菜的後面，不會蓋到菜
    return c;
  }

  // 找不到專屬規格時的備援（萬一以後加新菜）
  function fallbackSpec(r) {
    const map = { '飯麵': 'riceBowl', '湯羹': 'soupBowl', '炒菜': 'stirPlate', '點心': 'steamerBuns', '茶酒': 'teacup', '蒸燉': 'clayPot', '燒烤': 'skewer', '甜品': 'cake' };
    return [map[r.cat] || 'stirPlate', { v: '#d8c8b0', a: r.color || '#d89050', b: PX.shade(r.color || '#d89050', 0.2) }, null, r.cuisine === '仙膳' ? fxGlint() : null];
  }

  return {
    SPECS,
    ART,
    QUEST_ART,
    FORMS,
    has(id) { return !!(SPECS[id] || (typeof RECIPE !== 'undefined' && RECIPE[id])); },
    canvas(id, size = 16) {
      const ck = 'd50:' + id + '@' + size;
      if (PX.cache.has(ck)) return PX.cache.get(ck);
      const spec = SPECS[id] || (typeof RECIPE !== 'undefined' && RECIPE[id] ? fallbackSpec(RECIPE[id]) : null);
      if (!spec) return PX.canvas(size, size);
      const c = size === 16 && ART[id] ? renderArt(ART[id], spec) : renderSpec(spec, size);
      PX.cache.set(ck, c);
      return c;
    },
    questCanvas(qkey) {
      const ck = 'd50q:' + qkey;
      if (PX.cache.has(ck)) return PX.cache.get(ck);
      if (!QUEST_ART[qkey]) return null;
      const c = renderArt(QUEST_ART[qkey]);
      PX.cache.set(ck, c);
      return c;
    },
  };
})();

// ---------- 接到 iconCanvas、I38（支線菜）與客棧實景 ----------
(function () {
  if (typeof iconCanvas === 'function') {
    const ic0 = iconCanvas;
    iconCanvas = function (key) {
      if (typeof RECIPE !== 'undefined' && RECIPE[key]) return DishIcon.canvas(key, DishIcon._small ? 10 : 16);
      return ic0.apply(this, arguments);
    };
  }
  // 清掉先前可能已經快取的舊菜品圖 URL
  if (typeof PX !== 'undefined' && PX.urlCache && typeof RECIPE !== 'undefined') {
    for (const k of [...PX.urlCache.keys()]) {
      const id = String(k).split('@')[0];
      if (RECIPE[id]) PX.urlCache.delete(k);
    }
  }
  // 支線菜改用同樣的 16×16 像素圖
  if (typeof I38 !== 'undefined' && I38.qd) {
    const qd0 = Layers.below('I38.qd', 'v50dishicon', I38);
    Layers.add('I38.qd', 'v50dishicon', function (key) {
      const k = qd0.apply(this, arguments);
      if (k && DishIcon.QUEST_ART[key] && typeof ICON38 !== 'undefined') {
        ICON38[k] = { canvas: () => DishIcon.questCanvas(key) };
      }
      return k;
    }, I38);
  }
  // 客棧實景（320×180）：出菜口、跑堂端菜用 10×10 獨立點陣繪製，點菜泡泡以 1:1 顯示並上移避免擋臉
  if (typeof Sim !== 'undefined') {
    if (Sim.draw) {
      const dr0 = Layers.below('Sim.draw', 'v50dishicon', Sim);
      Layers.add('Sim.draw', 'v50dishicon', function (g, opts = {}) {
        DishIcon._small = true;
        try { return dr0.apply(this, arguments); } finally { DishIcon._small = false; }
      }, Sim);
    }
    // 覆寫 drawBubble：16×16 菜品泡泡 1:1 顯示且自動上移至角色頭頂上方
    if (Sim.drawBubble) {
      Sim.drawBubble = function (g, e) {
        const prev = DishIcon._small;
        DishIcon._small = false;
        try {
          const isDish = e.bubble.startsWith('dish:');
          const key = isDish ? e.bubble.slice(5) : e.bubble;
          const ic = iconCanvas(key);
          const w = ic.width + 4, h = ic.height + 4;
          const x = Math.round(e.x);
          const y = Math.max(2, Math.round(e.y - 20 - h));
          const x0 = e.x >= SCENE.F2 ? SCENE.F2 : 0;   // 二樓的人座標多 F2：左右範圍也要跟著移，不然框會被推到畫面外，頭上只剩尖角那個黑點
          const left = Math.max(x0 + 2, Math.min(x0 + 318 - w, x - Math.floor(w / 2)));
          g.fillStyle = '#2a1a14'; g.fillRect(left - 1, y - 1, w + 2, h + 2);
          g.fillStyle = '#fffaf0'; g.fillRect(left, y, w, h);
          g.fillStyle = '#2a1a14'; g.fillRect(x - 1, y + h + 1, 2, 1);
          g.drawImage(ic, left + 2, y + 2);
        } finally {
          DishIcon._small = prev;
        }
      };
    }
  }
})();

;
// ===== [v51icons.js] 食材兵器道具圖示統一升級 =====
// ============================================================
//  v51：全道具、食材與介面仙俠風像素圖示統一升級
//  ・沿用全遊戲一致的 MonPix(16) 16×16 點陣風格（24×24 設計座標、#1c1420 自動描邊、左上受光／右下陰影）
//  ・全面升級食材與藥材（由 8×8 改為 16×16 獨立造型）、兵器（39 件獨立造型）、飾品與夥伴專屬信物（53 件）、
//    客棧道具（47 件），並精修重複度高的藥品、古玩、法寶、後悔寶物、三粒砂、祕境圖與非仙俠／破損的介面圖示
//  ・原本就精緻清晰的擺設、狀態、節氣天氣、常用符號與 v50 菜品圖示維持不變，只做補漏與風格統一
//  （載入順序：接在 v50dishicon.js 之後；只改圖示顯示，不動存檔與數值）
// ============================================================

const Icon51 = (function () {
  const PI = Math.PI;
  const BASE = {
    o: '#1c1420',
    w: '#fbf7ee', W: '#e4dac4', z: '#faf4e6',
    k: '#2c222e', m: '#9aa4b4', M: '#5c6474',
    r: '#dc4438', R: '#94221c',
    g: '#54ae48', G: '#2e6e2e',
    u: '#4a8ce0', U: '#285292',
    c: '#64d0d8', C: '#2e8292',
    y: '#f4c848', Y: '#c88424',
    f: '#f08632', F: '#b84c18',
    p: '#f292ae', P: '#c64c72',
    v: '#9e72dc', V: '#5a3892',
    n: '#9a6436', N: '#5c361a',
    s: '#f4d2b0', S: '#c89a70',
    e: '#fff4a8',
  };

  // —— 基礎幾何工具 ——
  const poly = (P, pts, L, ns) => {
    for (let i = 1; i < pts.length - 1; i++) {
      P.t(pts[0][0], pts[0][1], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], L, ns);
    }
    return P;
  };
  const arc = (P, x, y, r, a0, a1, L, t = 1.4, ns = false) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.5));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  const leaf = (P, x0, y0, x1, y1, w, L, ns) => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const d = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / d * w, ny = (x1 - x0) / d * w;
    return poly(P, [[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], L, ns);
  };
  const drop = (P, x, y, r, L, ns) =>
    P.e(x, y, r, r, L, ns).t(x - r * 0.92, y - r * 0.35, x + r * 0.92, y - r * 0.35, x, y - r * 2.2, L, ns);
  // 打開的摺扇（v246 重畫，原本像一顆切好的寶石）：扇釘在左下角，扇面往右上打開，跟其他斜放的兵器同一個方向
  //   a、b 一摺一摺的扇面，t 扇緣，n 扇骨，k 扇骨中間的縫，y 扇釘，r 穗子。art 是畫在扇面上的點 [欄, 列, 顏色字母]
  const fan = (P, art) => {
    P.dots(['.tt.............', '.aattttt........', '.aabbaat........', '.aabbaabttt.....', '.aabbaabbaat....', '.aabaabbaaat....', '..abaabaaabt....', '..nknkbaabbbtt..', '..nknknbbbaaat..', '..nnknkkaaaaat..', '...nnknnaabbbt..', '...nnnkkbbbbbt..', '.yy..nnnaaaaaat.', '..r......aaaaat.'], 0, 1);
    for (const [x, y, c] of art || []) if (P.at(x, y)) P.put(x, y, c, true);
    return P;
  };
  const star4 = (P, x, y, r, L) =>
    P.t(x, y - r, x + r * 0.36, y, x - r * 0.36, y, L, true)
     .t(x, y + r, x + r * 0.36, y, x - r * 0.36, y, L, true)
     .t(x - r, y, x, y - r * 0.36, x, y + r * 0.36, L, true)
     .t(x + r, y, x, y - r * 0.36, x, y + r * 0.36, L, true);
  const recolor = (P, L, test, ns) => {
    const S = P.S, k = P.k;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const q = P.g[y * S + x];
      if (q && test((x + 0.5) / k, (y + 0.5) / k, q)) P.g[y * S + x] = { L, ns: !!ns };
    }
    return P;
  };

  // —— 後製光點、蒸氣與傳說金光 ——
  const fxGlint = (pts = [[14, 1]], col = '#fff8c4', cross = false) => (g) => {
    g.fillStyle = col;
    for (const [x, y] of pts) {
      g.fillRect(x, y, 1, 1);
      if (cross) {
        g.fillStyle = 'rgba(255,248,200,0.7)';
        g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
        g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
        g.fillStyle = col;
      }
    }
  };
  const fxSteam = (xs = [5, 10], col = 'rgba(255,255,255,0.78)') => (g) => {
    g.fillStyle = col;
    for (const x of xs) { g.fillRect(x, 1, 1, 1); g.fillRect(x + 1, 2, 1, 1); g.fillRect(x, 3, 1, 1); }
  };
  const applyLegendGlow = (src, seed) => {
    if (typeof document === 'undefined') return src;
    const S = src.width, data = src.getContext('2d').getImageData(0, 0, S, S).data;
    const out = PX.canvas(S, S), g = out.getContext('2d');
    const A = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : data[(y * S + x) * 4 + 3]);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (A(x, y)) continue;
      let n = 9;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (A(x + i, y + j)) n = Math.min(n, Math.abs(i) + Math.abs(j));
      if (n === 1) { g.fillStyle = 'rgba(255,224,120,.85)'; g.fillRect(x, y, 1, 1); }
      else if (n === 2) { g.fillStyle = 'rgba(255,190,70,.45)'; g.fillRect(x, y, 1, 1); }
      else if (n === 3) { g.fillStyle = 'rgba(255,170,60,.2)'; g.fillRect(x, y, 1, 1); }
    }
    g.drawImage(src, 0, 0);
    const h = typeof ART26 !== 'undefined' ? ART26.hash(seed) : 17;
    for (const [x, y] of [[2 + h % 3, 2 + (h >>> 3) % 3], [12 - (h >>> 5) % 3, 11 + (h >>> 7) % 3]]) {
      g.fillStyle = '#fffbe0'; g.fillRect(x, y, 1, 1);
      g.fillStyle = 'rgba(255,244,190,.8)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
    }
    return out;
  };
  const applyTier4Dot = (c, seed) => {
    if (typeof document === 'undefined') return c;
    const h = typeof ART26 !== 'undefined' ? ART26.hash(seed) : 3;
    const g = c.getContext('2d');
    g.fillStyle = '#f0e2ff';
    const q = [[1, 2], [14, 1], [13, 13], [2, 12]][h % 4];
    g.fillRect(q[0], q[1], 1, 1);
    return c;
  };

  function buildPal(p) {
    const sh = (c, t) => PX.shade(c, t);
    const out = Object.assign({}, BASE, p || {});
    if (out.a && !out.A) out.A = sh(out.a, -0.32);
    if (out.a && !out.h) out.h = sh(out.a, 0.42);
    if (out.b && !out.B) out.B = sh(out.b, -0.32);
    if (out.d && !out.D) out.D = sh(out.d, -0.32);
    return out;
  }

  function renderSpec(spec, size = 16, opts = null) {
    const [draw, palSpec, fx] = spec;
    const P = new MonPix(size);
    draw(P);
    let c = P.render(buildPal(palSpec));
    if (fx && typeof document !== 'undefined' && size >= 14) fx(c.getContext('2d'), size);
    if (opts && opts.tier >= 5 && size >= 14) c = applyLegendGlow(c, opts.seed || '');
    else if (opts && opts.tier === 4 && !fx && size >= 14) applyTier4Dot(c, opts.seed || '');
    return c;
  }

  // ============================================================
  //  一、食材、藥材與常用資源（65 種食材＋11 種介面／資源小圖）
  // ============================================================
  const ING = {
    // ---- 穀糧 ----
    rice: [(P) => {
      // 木米斗盛滿尖尖白米
      P.e(12, 10.6, 8, 5.4, 'w');
      P.d(8.6, 8, 'W', 1.4, 1.2).d(12.6, 7.2, 'W', 1.4, 1.2).d(14.8, 9.6, 'W', 1.4, 1.2);
      poly(P, [[3.6, 11.4], [20.4, 11.4], [18.2, 20.6], [5.8, 20.6]], 'a');
      P.r(3, 10.6, 18, 2.2, 'b').l(5.4, 16, 18.6, 16, 'A', 1, true);
    }, { a: '#b8763e', b: '#8a5226' }],

    glutinous: [(P) => {
      // 粗麻糯米袋＋金稻穗
      P.t(8.4, 3.6, 15.6, 3.6, 12, 8.6, 'a');
      P.e(11.4, 15, 7.6, 6.4, 'a').r(8.4, 7.6, 6.8, 1.8, 'r');
      P.e(11.4, 15.6, 3.8, 3.4, 'w', true).d(10.6, 14.8, 'W', 1.6, 1.4);
      P.l(18.6, 20.6, 19.6, 6.4, 'y', 1.3);
      leaf(P, 19.4, 8.6, 21.8, 4.4, 1.5, 'y');
      leaf(P, 19.2, 12, 16.6, 8.6, 1.4, 'y');
    }, { a: '#d8c298' }],

    flour: [(P) => {
      // 束口白麵粉布袋＋撒落麵粉
      P.t(7.6, 3.2, 16.4, 3.2, 12, 8.2, 'a');
      P.e(12, 14.8, 8, 6.6, 'a').r(8.4, 7.4, 7.2, 1.8, 'b');
      P.l(8.4, 13.4, 15.6, 13.4, 'b', 1.1, true).d(11, 15.4, 'b', 2, 2);
      P.d(6.6, 10.6, 'w', 2.2, 2.2).e(18.6, 20.4, 3, 1.4, 'w');
    }, { a: '#efe4cc', b: '#b48a54' }],

    // ---- 蔬果菌菇 ----
    veg: [(P) => {
      // 鮮嫩青江菜
      P.e(7.4, 8.4, 4.2, 5.2, 'a').e(16.6, 8.4, 4.2, 5.2, 'a').e(12, 6.2, 4.6, 4.8, 'a');
      P.e(12, 17, 5.4, 4.6, 'w').r(8.2, 11.4, 7.6, 6.4, 'w');
      P.l(12, 4, 12, 19.4, 'b', 0.9, true).l(7.6, 6.4, 9.4, 14, 'b', 0.8, true).l(16.4, 6.4, 14.6, 14, 'b', 0.8, true);
    }, { a: '#4eb246', b: '#2c7628' }],

    radish: [(P) => {
      // 白玉蘿蔔＋翠綠葉冠
      leaf(P, 12, 8, 6.4, 2.4, 2.2, 'g');
      leaf(P, 12, 7.6, 12, 1.8, 2.2, 'g');
      leaf(P, 12, 8, 17.6, 2.4, 2.2, 'g');
      P.e(12, 12.6, 5.2, 5.6, 'a').t(7, 13.6, 17, 13.6, 12, 22, 'a');
      P.l(9.6, 12, 13.4, 12, 'W', 0.7, true).l(10.2, 15.6, 13.6, 15.6, 'W', 0.7, true);
      P.d(9.2, 9.8, 'w', 1.6, 2.4);
    }, { a: '#f8f4ea' }],

    lotusroot: [(P) => P.dots(['...........hh...', '.........hhaaA..', '........haaaaA..', '.......haaaaAA..', '.......qaaaAA...', '....hhhaqqAn....', '...hwwwwwaAn....', '..hwwqqwwwaA....', '.hwqwwwwqwwaA...', '.hwqwqqwqwwaA...', '.hwwwqqwwwwaA...', '.AwqwwwwqwaA....', '..AqwqqwqwA.....', '...AAwwAAA......'], 0, 1), { h: '#fff0dc', a: '#ecccae', A: '#b4845e', q: '#7a4636', n: '#96643c', w: '#fdf4e6' }],   // 蓮藕：切口朝前，看得到一圈藕孔，後面還接著一節

    bamboo: [(P) => {
      // 尖錐春筍（層層褐黃筍殼＋嫩尖）
      P.t(12, 2.2, 4.4, 20.6, 19.6, 20.6, 'a').e(12, 20, 7.4, 2, 'a');
      P.t(12, 2.2, 8.4, 10.6, 15.6, 10.6, 'b');
      P.l(6.4, 15.4, 17.6, 12.4, 'n', 1, true).l(5.4, 18.6, 18.4, 16, 'n', 1, true);
      P.l(8.4, 11, 15.6, 8.6, 'g', 0.9, true);
    }, { a: '#b89454', b: '#e8dc88' }],

    mushroom: [(P) => {
      // 飽滿花菇（十字花刀）
      P.r(9.4, 13.6, 5.2, 7.6, 'W').e(12, 20.4, 3.2, 1.6, 'W');
      P.e(12, 11, 8.8, 6.4, 'a').r(2.4, 12.4, 19.2, 3.4, '.');
      P.r(9.4, 12.4, 5.2, 8.4, 'W');
      P.e(12, 12.4, 8.4, 2, 'W', true).e(12, 10.4, 8.6, 5.4, 'a');
      P.l(9, 7.4, 15, 11.4, 'w', 1.4, true).l(15, 7.4, 9, 11.4, 'w', 1.4, true);
    }, { a: '#8c522c' }],

    tofu: [(P) => {
      // 青竹葉托立體白玉豆腐
      leaf(P, 2.4, 18.4, 21.6, 16.4, 4.6, 'g');
      poly(P, [[5, 9.6], [13.4, 6], [19.4, 9.4], [11.4, 13.2]], 'w');
      poly(P, [[5, 9.6], [11.4, 13.2], [11.4, 19], [5, 15.4]], 'W');
      poly(P, [[11.4, 13.2], [19.4, 9.4], [19.4, 15.2], [11.4, 19]], 'a');
    }, { a: '#dcd2ba' }],

    egg: [(P) => {
      // 草窩裡兩顆雞蛋，一顆白、一顆黃褐（v201 重畫，原本兩顆蛋頂是平的）
      P.dots([
        '................',
        '................',
        '.....wwa........',
        '....wwaaa..hh...',
        '...wwaaaab.hcc..',
        '...waaaaaBhcccd.',
        '...waaaaaBhcccd.',
        '...aaaaabBcccdd.',
        '...aaaabbBcccdd.',
        '.yy.abbbYyYcddy.',
        '.YyYyYyyNYyNYyY.',
        '.NYyNYYNyYYyNYN.',
        '..NYNyNYYNYNYN..',
        '...NNYNNYNNNN...',
      ]);
    }, { a: '#fbf0dc', b: '#dccaa8', B: '#7a5a3c', c: '#d8a06a', d: '#b07844', h: '#f0c898', y: '#ecc860', Y: '#c89a3c', N: '#8a6428' }],

    // ---- 肉類禽蛋 ----
    pork: [(P) => {
      // 肥瘦相間帶皮五花肉塊
      poly(P, [[3.6, 9.4], [14.4, 5.4], [20.4, 10.4], [10, 15]], 'b');
      poly(P, [[3.6, 9.4], [10, 15], [10, 20], [3.6, 14.4]], 'a');
      poly(P, [[10, 15], [20.4, 10.4], [20.4, 15.6], [10, 20]], 'a');
      P.l(4.4, 11.4, 10, 16.6, 'w', 1.5, true).l(10, 16.6, 19.6, 12.2, 'w', 1.5, true);
      P.l(4.4, 14, 10, 18.8, 'w', 1.1, true).l(10, 18.8, 19.6, 14.6, 'w', 1.1, true);
    }, { a: '#dc6a68', b: '#e8b08a' }],

    chicken: [(P) => {
      // 金黃帶骨鮮雞腿
      P.l(5.2, 19.2, 11, 13.4, 'w', 2.6);
      P.e(4, 18.2, 1.8, 1.8, 'w').e(6, 20.2, 1.8, 1.8, 'w');
      P.e(14.6, 9.8, 6.2, 5.4, 'a').t(8.4, 12.6, 13.6, 16, 18.6, 10, 'a');
      P.d(12, 6.8, 'h', 2.4, 1.6).d(15.4, 10.4, 'A', 1.6, 1.6);
    }, { a: '#e09a4c' }],

    duck: [(P) => {
      // 肥美全鴨（白羽肥鴨帶金喙）
      P.e(13.2, 15.4, 7.6, 5.4, 'a').e(8.4, 8, 3.8, 3.6, 'a');
      P.r(7.2, 9.6, 4, 5.4, 'a');
      P.t(5.2, 7.6, 5.2, 9.6, 2.2, 8.8, 'f');
      P.d(7.2, 7, 'k', 1.4, 1.4).e(14.4, 15.2, 4.4, 2.4, 'W', true);
      P.t(19.6, 12.6, 22, 11, 20.6, 15.6, 'a');
    }, { a: '#f4ece0' }],

    beef: [(P) => {
      // 厚切雪花鮮牛肉排
      P.e(12, 12.6, 8.6, 6.8, 'a').e(11.4, 12, 6.6, 4.8, 'b', true);
      P.l(6.6, 10.4, 12, 13, 'w', 1.1, true).l(12, 13, 17.6, 10.2, 'w', 1.1, true);
      P.l(8.4, 15, 14.4, 14.6, 'w', 1, true).d(14, 9.4, 'w', 1.4, 1.2);
    }, { a: '#962826', b: '#c6403c' }],

    lamb: [(P) => {
      // 帶肋骨小羊排
      P.l(16.4, 8, 20.4, 4, 'w', 1.6).l(13.4, 6.6, 17, 3, 'w', 1.6).l(18, 11.4, 21.6, 7.8, 'w', 1.6);
      P.e(11.2, 14.4, 7.4, 5.8, 'a').e(10.6, 14.4, 4.8, 3.6, 'b', true);
      P.l(6.6, 13.6, 14.4, 16, 'w', 1.1, true).d(8.4, 11.4, 'w', 1.6, 1.4);
    }, { a: '#b8543e', b: '#d8765c' }],

    ham: [(P) => {
      // 繫繩金華火腿
      P.l(16.6, 17.6, 20.6, 20.6, 'w', 2.4).e(21, 20.8, 1.4, 1.4, 'w');
      P.e(10.4, 11.6, 7.4, 6.2, 'a').t(13.6, 10, 17.6, 17.4, 11, 17.2, 'a');
      P.e(7.4, 10, 3.4, 3.4, 'b', true).d(6.6, 9.4, 'w', 1.6, 1.6);
      P.l(13, 12.6, 15.6, 15.6, 'y', 1.2, true);
    }, { a: '#9c362a', b: '#d86452' }],

    // ---- 河鮮海味 ----
    fish: [(P) => {
      // 銀青活鮮魚
      P.t(16.4, 12.4, 22, 7.6, 21.4, 17.2, 'b');
      P.t(9.4, 7.6, 14.4, 7.2, 13.6, 4.4, 'b');
      P.e(10.8, 12.4, 7.4, 4.6, 'a').e(11.4, 14.4, 5.2, 2.2, 'w', true);
      P.d(6.2, 11, 'k', 1.6, 1.6).d(5.6, 10.6, 'w', 0.8, 0.8);
      P.l(9.6, 9.6, 11.4, 14.4, 'A', 0.8, true).l(13, 9.6, 14.6, 14.2, 'A', 0.8, true);
    }, { a: '#68a4d0', b: '#4078a8' }],

    shrimp: [(P) => {
      // 弓身鮮紅河蝦＋長鬚
      P.l(8.4, 6.6, 3.2, 3.4, 'b', 0.8).l(9.2, 8.2, 2.8, 7.4, 'b', 0.8);
      arc(P, 12.2, 12.8, 5.8, -PI * 0.72, PI * 0.62, 'a', 4.4);
      P.t(9.6, 17.6, 4.6, 19.6, 8, 21.6, 'b');
      P.d(9.6, 6.6, 'k', 1.3, 1.3).d(15.6, 10.6, 'w', 1.4, 1.4).d(15.4, 14.4, 'A', 1.4, 1);
    }, { a: '#ee7658', b: '#c44630' }],

    crab: [(P) => {
      // 大閘蟹（雙螯張開＋八足）
      P.l(5.4, 10, 3.2, 5.4, 'a', 2.2).e(4.4, 5, 2.4, 2, 'b');
      P.l(18.6, 10, 20.8, 5.4, 'a', 2.2).e(19.6, 5, 2.4, 2, 'b');
      P.l(4.6, 13.4, 2, 15.6, 'b', 1.4).l(5.6, 16.4, 3, 20, 'b', 1.4);
      P.l(19.4, 13.4, 22, 15.6, 'b', 1.4).l(18.4, 16.4, 21, 20, 'b', 1.4);
      P.e(12, 13.6, 7.2, 5.2, 'a').e(12, 12.4, 4.4, 2.8, 'h', true);
      P.d(9, 10.4, 'k', 1.4, 1.4).d(13.8, 10.4, 'k', 1.4, 1.4);
    }, { a: '#e05030', b: '#b4341e' }],

    // ---- 香辛調味 ----
    chili: [(P) => {
      // 鮮紅彎椒＋翠蒂
      P.l(17.6, 5.6, 19.4, 2.6, 'g', 1.4).e(16.6, 6.4, 2.4, 1.6, 'g');
      arc(P, 10.6, 10.6, 7.4, 0.1, PI * 0.72, 'a', 4);
      P.t(4.6, 16.4, 8.6, 18.6, 3.2, 21, 'a');
      P.d(14.4, 9.6, 'w', 1.4, 2.4).d(11, 14.4, 'w', 1.4, 1.4);
    }, { a: '#dc3226' }],

    pepper: [(P) => {
      // 紅褐花椒枝簇（開裂椒果露黑籽）
      P.l(12, 3.6, 12, 12, 'n', 1.4);
      leaf(P, 12, 5.6, 18.6, 3.4, 1.8, 'g');
      for (const [x, y] of [[7.6, 11.4], [16.2, 11], [11.8, 14.8], [8, 18], [16, 17.8]]) {
        P.e(x, y, 3, 2.8, 'a').d(x - 0.6, y - 0.4, 'k', 1.3, 1.3).d(x - 1.6, y - 1.4, 'b', 1, 1);
      }
    }, { a: '#9c3626', b: '#e07a5a' }],

    cumin: [(P) => {
      // 陶碟堆金褐孜然籽
      P.e(12, 17.6, 9, 3.6, 'b').e(12, 16.4, 7.2, 2.4, 'B', true);
      P.t(5.6, 16, 12, 7.2, 18.4, 16, 'a').e(12, 15.4, 6.4, 2.6, 'a');
      P.d(9.6, 11.4, 'y', 1.4, 1.4).d(13.4, 12.6, 'N', 1.4, 1.2).d(11.4, 14.6, 'y', 1.4, 1.2);
    }, { a: '#b88240', b: '#785030' }],

    vinegar: [(P) => {
      // 黑釉紅封小醋壇
      P.e(12, 15.4, 7, 6, 'a').r(9.4, 6.6, 5.2, 5, 'a');
      P.r(8.4, 4.6, 7.2, 2.4, 'r').r(9.6, 2.6, 4.8, 2.2, 'r');
      P.r(8.6, 12.6, 6.8, 5, 'W', true).d(11, 14, 'r', 2, 2.2);
      P.d(7.4, 13.4, 'm', 1.4, 2.8);
    }, { a: '#3a2824' }],

    sugar: [(P) => {
      // 晶瑩冰糖塊置青瓷小碟
      P.e(12, 18.6, 9.2, 3, 'u').e(12, 17.6, 7.4, 1.8, 'w', true);
      poly(P, [[5.4, 16.6], [8.4, 10.6], [13, 12], [11, 17.6]], 'a');
      poly(P, [[10.6, 16.4], [13.6, 7.4], [18.6, 11], [17, 17.2]], 'w');
      poly(P, [[8, 12], [11.6, 6.4], [14.6, 9.6], [12, 14.6]], 'w');
      P.d(14.4, 9.4, 'c', 1.4, 1.4);
    }, { a: '#dce8f6' }, fxGlint([[13, 3]], '#ffffff')],

    sesame: [(P) => {
      // 陶碟黑白芝麻
      P.e(12, 16.4, 9.2, 4.8, 'b').e(12, 15, 7.2, 3.4, 'W', true);
      P.t(6.4, 15.4, 12, 8.6, 17.6, 15.4, 'a').e(12, 15, 5.6, 2.4, 'a');
      for (const [x, y, L] of [[9.4, 12, 'k'], [13, 11.4, 'w'], [11, 13.6, 'k'], [14.4, 14, 'k'], [8.4, 14.4, 'w'], [11.6, 10, 'w']]) {
        P.d(x, y, L, 1.4, 1.2);
      }
    }, { a: '#7c6e5c', b: '#9a5e34' }],

    redbean: [(P) => {
      // 一把紅豆：一顆一顆分得開，每顆都有白白的豆臍（v201 重畫，原本糊成一團）
      P.dots([
        '................',
        '................',
        '.......hra......',
        '......rwrab.....',
        '......raabb.....',
        '..hra..bbb.hra..',
        '.rwrab.hrarwrab.',
        '.raabbrwrabaabb.',
        '..bbb.raabb.bb..',
        '..hra..bbbhra...',
        '.rwrab.hrrwrab..',
        '.raabbrwraaabb..',
        '..bbb.raabbbb...',
        '.......bbb......',
      ]);
    }, { a: '#a4242e', r: '#c63a40', h: '#ee8a80', w: '#ffe8dc', b: '#6e1420' }],

    dates: [(P) => {
      // 曬乾的紅棗：長圓形、皮皺皺的（v201 重畫，原本像一顆櫻桃）
      P.dots([
        '................',
        '......nn........',
        '...rrrn.........',
        '..rhhrra........',
        '.rhrrdaaa.......',
        '.rrraadaab......',
        '.rdaaaadab......',
        '.radaadaab.rrr..',
        '.aaaaadabnrhrra.',
        '..adaaabbrhrdaa.',
        '..bdabbbrrraada.',
        '...bbb.rrdaaadb.',
        '.......raaadaab.',
        '.......aadaaab..',
        '........bbbbb...',
      ]);
    }, { a: '#a82422', r: '#cc4030', h: '#f4a080', d: '#6e1214', b: '#7e1618', n: '#a87848' }],

    wine: [(P) => {
      // 紅布泥封紹興酒壇
      P.e(12, 15.2, 7.6, 6.2, 'a').r(8.6, 6.4, 6.8, 4.6, 'a');
      P.r(7.6, 4.4, 8.8, 2.6, 'r').e(12, 4.2, 4.2, 2, 'r');
      P.r(8.4, 6.6, 7.2, 1.3, 'y', true);
      poly(P, [[12, 11.4], [16, 15.4], [12, 19.4], [8, 15.4]], 'r', true);
      P.d(11.2, 14.6, 'y', 1.8, 1.8);
    }, { a: '#c69454' }],

    peach: [(P) => {
      // 仙桃（粉嫩尖頂＋雙翠葉）
      leaf(P, 11.6, 7, 5, 4.4, 2.2, 'g');
      leaf(P, 12.4, 7, 19, 4.4, 2.2, 'g');
      P.e(12, 14.6, 7.8, 6.8, 'a').t(6.4, 12, 17.6, 12, 12, 5.2, 'a');
      P.e(14.8, 15.4, 3.4, 3.6, 'b', true).d(7.8, 10.4, 'w', 1.8, 2.4);
    }, { a: '#f8a8b0', b: '#e85870' }],

    honey: [(P) => {
      // 琥珀野蜜罐＋木勺滴蜜
      P.l(14.6, 8.4, 20.4, 2.6, 'n', 1.4).e(14.6, 8.4, 2, 1.6, 'y');
      P.e(12, 15.4, 7.4, 5.8, 'a').r(7.6, 7.4, 8.8, 2.4, 'n');
      P.e(12, 10.6, 6.6, 2.2, 'y').d(15, 11.6, 'y', 2, 3.6);
      P.d(7.4, 13.6, 'w', 1.6, 2.6);
    }, { a: '#d48224' }],

    // ---- 珍稀與仙材 ----
    lingzhi: [(P) => {
      // 如意形赤金靈芝
      P.l(11.6, 21.4, 12, 12, 'b', 3.4);
      P.e(12, 9.6, 9, 4.8, 'a').e(12, 9, 6.2, 2.6, 'y', true).e(12, 8.6, 3.4, 1.4, 'a', true);
      P.e(6.4, 13, 3.6, 2, 'b');
      P.d(6.6, 7.4, 'w', 1.6, 1.2);
    }, { a: '#c63e22', b: '#7c2214' }, fxGlint([[14, 2]], '#ffe898')],

    lotus: [(P) => P.dots(['.......wb.......', '......wwwb......', '...wq.wwwb.qb...', '...wwqwwwbqwb...', '.w.wwqwwwbqwb.b.', '.wwqwwqwbqwwqwb.', '.wwwqwqybqwqwwb.', '..wwwqyyYqqwwb..', '...bwwqYYqwbb...', '.gg.bbqqqqbb.gg.', '.Gggg.bbbb.gggG.', '..GGggggggggGG..', '....GGGGGGGG....'], 0, 2), { w: '#ffffff', b: '#bcd6f6', q: '#7c9cd4', y: '#ffd860', Y: '#e89c38', g: '#58b09c', G: '#2c6c64' }],   // 雪蓮：一瓣一瓣張開的白蓮，中間金色的蕊，底下兩片葉子

    osmanthus: [(P) => {
      // 金黃月桂花枝
      P.l(5.4, 21, 17.6, 5.4, 'n', 1.4);
      leaf(P, 9.4, 16.6, 3.6, 14, 2.2, 'g');
      leaf(P, 13.4, 12, 20.4, 13.4, 2.2, 'g');
      for (const [x, y] of [[9.4, 9.4], [15.4, 6.4], [15, 15.6], [6.4, 18.4]]) {
        P.e(x, y, 2.4, 2.4, 'y').d(x - 0.6, y - 0.6, 'e', 1.2, 1.2);
      }
    }, {}, fxGlint([[13, 2]], '#fff6a8')],

    firepepper: [(P) => {
      // 火鳳椒（熾焰赤金鳳尾椒）
      P.flame(16.6, 10, 8, 9, 'e', 'f');
      P.l(16.4, 7.4, 19, 3.6, 'g', 1.2);
      arc(P, 10.4, 11.4, 7.2, 0.15, PI * 0.78, 'a', 4.2);
      P.t(4.2, 17.2, 8.6, 19, 2.8, 21.6, 'y');
      P.d(12.6, 12.6, 'e', 1.6, 1.6);
    }, { a: '#ee3218' }, fxGlint([[2, 3], [14, 2]], '#ffe070')],

    spring: [(P) => P.dots(['.......hB.......', '.......hB.......', '......hbbB......', '......hbbB......', '.....hbbbbB.....', '....hwbbbbBB....', '....hwbbbbBB....', '...hwbbbbbbBD...', '...hwbbbbbbBD...', '...hbwbbbbBBD...', '.c..BbbbbBBD..c.', '.Cc..DBBBDD..cC.', '..Ccc..DD..ccC..', '....CccccccC....'], 0, 1), { h: '#a8e6ff', B: '#2c74cc', b: '#4cacf4', w: '#ffffff', D: '#1c4c98', c: '#8ce0ec', C: '#4ca8c4' }, fxGlint([[13, 3]], '#ffffff')],   // 靈泉水：一大滴清水落在水面上

    ginseng: [(P) => P.dots(['.......r........', '..ggg.rrr.ggg...', '..gGGg.G.gGGg...', '....GGgGgGG.....', '......haa.......', '.....hhaab......', '...hhhaaaaab....', '..hab.haaab.ab..', '.hab..haaab..ab.', '..b...haadb...b.', '.....hhaaabb....', '....haab.baab...', '...hab.....bab..', '...b.........b..'], 0, 1), { h: '#fff2d0', a: '#ecc88c', b: '#bc8850', d: '#8c5c34', g: '#60b850', G: '#2c7438', r: '#e84438' }],   // 千年人參：人形的參體，葉子中間結著紅參果

    goldcarp: [(P) => {
      // 金鱗鯉（飄逸金尾錦鯉）
      P.t(15.6, 12, 22, 6, 21.4, 18, 'b');
      P.t(8.4, 7.4, 15, 7, 14, 3.6, 'b');
      P.e(10.6, 12.4, 7.4, 4.8, 'a').e(11, 14.4, 5, 2, 'e', true);
      P.d(6, 11, 'k', 1.6, 1.6).d(10, 10.6, 'r', 2, 1.8).d(13.4, 11.4, 'e', 1.6, 1.6);
    }, { a: '#f0b628', b: '#e86a24' }, fxGlint([[14, 1]], '#fff4a8')],

    // ---- 16 種高階／祕境仙材（全部獨立仙俠造型）----
    xiapeach: [(P) => {
      // 流霞蟠桃（扁圓霞光仙桃＋金雲托底）
      P.e(12, 19.6, 8.8, 2.4, 'w');
      leaf(P, 12, 6.4, 5.4, 3.6, 2.2, 'g'); leaf(P, 12, 6.4, 18.6, 3.6, 2.2, 'g');
      P.e(12, 12.8, 8.6, 5.8, 'a').e(12, 10, 3.4, 1.6, 'b', true);
      P.e(15.4, 14.2, 3.4, 2.6, 'y', true).d(6.8, 10, 'w', 2, 1.8);
    }, { a: '#ff7aa0', b: '#f4c848' }, fxGlint([[1, 2], [14, 1]], '#fff4b0', true)],

    tea: [(P) => {
      // 茶葉：嫩芽與兩片舒展翠綠茶葉＋細茶梗（與雲頂仙茶區隔）
      P.l(12, 20.4, 12, 11.4, 'n', 1.6);
      leaf(P, 12, 16, 4.2, 10.4, 3.4, 'a');
      leaf(P, 12, 14.4, 19.8, 9, 3.4, 'a');
      leaf(P, 12, 12.6, 12, 3.6, 2.6, 'b');
      P.l(11.4, 15, 6.4, 11.6, 'w', 0.8, true).l(12.6, 13.6, 17.6, 10.2, 'w', 0.8, true);
    }, { a: '#4ea244', b: '#88d864' }],

    cloudtea: [(P) => P.dots(['.......l........', '......lgG.......', '......lgG..ll...', '..ll..lgG.lggG..', '.lggl.lgGlggGG..', '.GlgglgGGlgGG...', '..GGlglgGgGG....', '....GGlgGGG.....', '...ww..nG..ww...', '..wwwww.nwwwww..', '.wwwwwwwwwwwwwb.', '.wwwbbwwwwbbwbb.', '.bwbBBbwwbBBbbB.', '..BBB.BBBB.BBB..'], 0, 1), { l: '#d4f49c', g: '#6cc458', G: '#2c7c44', w: '#ffffff', n: '#5c7c3c', b: '#b4cce8', B: '#7c9cc8' }, fxGlint([[13, 2], [2, 2]], '#e8ffd0')],   // 雲頂仙茶：一芽兩葉從雲裡長出來

    dragonshrimp: [(P) => {
      // 龍鬚仙蝦（金赤龍頭巨蝦＋飛揚金鬚）
      P.l(8.4, 6.4, 2.2, 2.2, 'y', 1).l(9.4, 8, 2, 7, 'y', 1);
      arc(P, 12.6, 12.8, 6.2, -PI * 0.72, PI * 0.62, 'a', 4.6);
      P.t(9.6, 17.8, 4, 19.6, 7.8, 22, 'r').t(17, 7, 21.4, 4.6, 19.6, 10, 'y');
      P.d(9.6, 6.4, 'c', 1.4, 1.4).d(15.6, 10.6, 'e', 1.6, 1.6).d(15.4, 14.4, 'r', 1.6, 1.4);
    }, { a: '#f4b430' }, fxGlint([[14, 2]], '#fff4a8')],

    moondew: [(P) => P.dots(['......eyyy......', '....eyyyy.......', '...eyyyY........', '..eeyyY.........', '..eyyY..........', '.eeyyY.....w....', '.eyyyY.....b....', '.eyyyY....wbB...', '.eyyyyY...wbB...', '..yyyyyY.wbbbB..', '..YyyyyyYwbbbB..', '...YyyyyyYbbBB..', '....DYyyyyYBB...', '......DYYYY.....'], 0, 1), { e: '#ffffff', y: '#e4d4ff', Y: '#a488dc', w: '#ffffff', b: '#80d4ff', B: '#3c8cd4', D: '#7458b0' }, fxGlint([[12, 2], [13, 3], [12, 4], [11, 3]], '#e8d8ff')],   // 瑤池月露：彎月旁邊掛著一滴露水

    xiaegg: [(P) => P.dots(['......hyyy......', '.....hyyyyY.....', '....hhyyyyyY....', '....hyyyyyyY....', '...hhyyppyyyY...', '...hyyppPPyyY...', '...yyppPyyPPY...', '...pppPyyppPY...', '...yPPyyppPyY...', '...YyyyyyyyYY...', '.cc.YyyyyyYY.cc.', '.cccpYYYYYYpccP.', '..PccppppppccP..', '....PPPPPPPP....'], 0, 1), { h: '#fff4b4', y: '#ffcc4c', Y: '#d08424', p: '#ff9cac', P: '#d4607c', c: '#ffc4cc' }, fxGlint([[13, 2], [1, 3]], '#fff0a0')],   // 霞鳥金蛋：金蛋上飄著一道粉紅的霞，底下是霞色的窩

    jadeshroom: [(P) => P.dots(['......llll......', '....llgggglll...', '...lggllllgggl..', '..lggllgglllggG.', '..lgllggggllggG.', '.lgglllllllggGG.', '.GgggggggggGGG..', '.qGGGGGGGGGqq...', '...qqqnGqq......', '......nG..lll...', '......nG.lgggG..', '.....nnGqGGGGq..', '.....nGGGqqq....', '....nnGG........'], 0, 1), { l: '#d0ffe8', g: '#70dcb4', G: '#30947c', q: '#1c5c50', n: '#9ce8cc' }, fxGlint([[2, 2], [13, 2]], '#e0fff0')],   // 玉髓仙芝：一大一小兩片玉色的靈芝

    guibei: [(P) => P.dots(['.....tttttt.....', '...ttTttTttTT...', '..ttTttTtTttTT..', '.tttTttTtTttTTd.', '.ttTttTttTtTtTd.', '.dtTttTttTtTTdd.', '..ddddkkkkdddd..', '..kkkkhwwkkkkk..', '.tkkkhwwwbkkkkd.', '.ttkkwwwbbkkkTd.', '..ttTTbbbbTTTd..', '...tttTTTTTTd...', '....dttTTTdd....', '......dddd......'], 0, 1), { t: '#58a0b0', T: '#2c5c74', d: '#1c3c50', k: '#101824', h: '#e8f4ff', w: '#ffffff', b: '#a8c8f0' }, fxGlint([[13, 2]], '#a8fff0')],   // 歸墟玄貝：張開的黑貝，裡面一顆白珠

    icecod: [(P) => {
      // 沉海冰鱈（冰藍晶鰭寒魚）
      P.t(16.6, 12.6, 22, 7.4, 21.4, 17.6, 'c');
      P.t(7.4, 8, 10.6, 3.4, 12.6, 8, 'w').t(11.6, 8, 14.6, 4.4, 16.4, 8.6, 'c');
      P.e(10.8, 12.6, 7.4, 4.6, 'a').e(11.4, 14.4, 5, 2, 'w', true);
      P.d(6, 11.4, 'u', 1.6, 1.6).l(10, 10.4, 15, 13.6, 'w', 0.9, true);
    }, { a: '#9ed8f8' }, fxGlint([[2, 2], [14, 1]], '#e8f8ff')],

    dragonkelp: [(P) => P.dots(['...g.....g......', '...gg....gG..g..', '..ggG...ggG..gg.', '..gG...ggG...gG.', '..gGy..gG...ggG.', '..ggYG.gGy..gG..', '...ggG.ggYGggG..', '.g..gG..ggGgG...', '.gg.ggG..gGgG...', '..ggyggG.ggG..g.', '...gYGgG.gGygg..', '....gggGggGYG...', '.....GgGgGGG....', '.....nnnnnn.....'], 0, 1), { g: '#54d0ac', G: '#1c7c70', y: '#ffc84c', Y: '#d08020', n: '#3c5c54' }, fxGlint([[13, 1], [1, 4]], '#fff0a0')],   // 龍涎香藻：一叢往上長的海藻，葉子中間夾著琥珀色的龍涎

    jinghua: [(P) => {
      // 鏡花瓣（斜傾晶透折光水鏡花瓣）
      leaf(P, 5, 20, 19.6, 4.4, 6.4, 'a');
      leaf(P, 7.6, 17.4, 18, 6, 3.6, 'w', true);
      P.l(8.4, 16.4, 17.4, 6.6, 'c', 1.1, true).d(12, 10.6, 'p', 2.2, 2);
    }, { a: '#92b4f8' }, fxGlint([[2, 3], [14, 2]], '#ffffff', true)],

    shuiyue: [(P) => P.dots(['.......hV.......', '.......hV.......', '......hvvV......', '.....hvvvvV.....', '.....hvvvvV.....', '....hvvvvvvV....', '...hhvveyvvVV...', '...hvvveeyvvV...', '..hhvvvveeyvVV..', '..hvvvvveeyvVV..', '..hvvyeeeeyvVV..', '..vvvvyyyyvvVV..', '...VvvvvvvVVV...', '....VVVVVVVV....'], 0, 1), { h: '#98b0ff', V: '#2c3488', v: '#4c5cc8', e: '#fff8c8', y: '#f0c458' }, fxGlint([[3, 2], [13, 4]], '#c8d8ff')],   // 水月露：深藍的水滴，裡面映著一彎月亮

    huiguang: [(P) => {
      // 迴光果（流金紫暈提燈仙果＋倒轉星光）
      P.l(12, 2.6, 12, 6.4, 'v', 1.6);
      leaf(P, 12, 5.4, 17.6, 3.6, 2, 'v');
      P.e(12, 14, 7.6, 7.2, 'a').e(12, 14, 4.6, 4.6, 'e', true);
      P.l(12, 7.4, 12, 20.6, 'Y', 0.8, true).d(8.4, 10.6, 'w', 1.8, 2);
    }, { a: '#f6bc44' }, fxGlint([[1, 2], [14, 1], [13, 13]], '#fff6b0', true)],

    dixinsalt: [(P) => {
      // 地心火鹽（多面赤橙熔岩鹽晶簇）
      poly(P, [[3.4, 19], [6, 9], [10.6, 11], [9.6, 20]], 'r');
      poly(P, [[13.4, 20], [15.4, 8.6], [20.6, 12], [19, 19.6]], 'f');
      poly(P, [[8.4, 20.4], [9.4, 6], [14.6, 4.6], [15.6, 19.6]], 'a');
      P.l(11.6, 6.4, 11.6, 18, 'w', 1.2, true).d(13, 8, 'y', 1.6, 2.4);
    }, { a: '#ff7228' }, fxGlint([[2, 2], [14, 2]], '#ffe888')],

    starroot: [(P) => {
      // 天河星藕（星夜靛藍藕片＋金星七孔）
      P.e(12, 12.2, 8.6, 7.8, 'a').e(12, 12.2, 6.8, 6, 'b', true);
      P.d(11.2, 11.4, 'e', 1.8, 1.8);
      for (let i = 0; i < 6; i++) {
        const ang = i * PI / 3;
        P.d(11.2 + Math.cos(ang) * 4.2, 11.4 + Math.sin(ang) * 3.6, 'y', 1.6, 1.6);
      }
    }, { a: '#6a78d8', b: '#2c3474' }, fxGlint([[1, 2], [14, 2]], '#fff4b0', true)],

    cloudear: [(P) => P.dots(['....hhh...hhh...', '..hhwwwhhhwwwh..', '.hwwwwwBhwwwwwb.', '.hwbwwBhwwwbBwb.', '.bwwbbBhwbbbwwb.', '..bwwwqBbwwwwb..', '.hhwwbqqwwwhhhh.', '.hwwbBwqBwwwwwb.', '.hwBwwhBqbbwwbb.', '.bwwwwwhBwwbbwb.', '..bbwbwwbwwwwb..', '....bbwwwbbbb...', '......bbb.......'], 0, 2), { h: '#ffffff', w: '#eaf3ff', b: '#b0ccf6', B: '#7096d8', q: '#4c68a8' }, fxGlint([[13, 2], [1, 3]], '#ffffff')],   // 九霄雲耳：一朵從中間皺開的白耳菇

    thunderegg: [(P) => {
      // 雷羽鳳卵（紫電環繞金紋鳳蛋）
      P.e(12, 12.4, 6.8, 8.6, 'a');
      P.l(13.4, 6.2, 9.6, 12.4, 'y', 1.8, true).l(9.6, 12.4, 14.4, 12.4, 'y', 1.8, true).l(14.4, 12.4, 10.4, 18.6, 'y', 1.8, true);
      P.l(3.4, 6, 6.4, 9, 'e', 1.2).l(20.6, 16, 17.6, 14, 'e', 1.2);
    }, { a: '#6a4ec0' }, fxGlint([[1, 3], [14, 2]], '#fff4a0', true)],

    // ---- 12 種藥材（各有獨特草藥造型）----
    gancao: [(P) => {
      // 甘草（紅繩綑紮的黃褐甘草段）
      P.l(5.4, 19.6, 16.4, 4.6, 'a', 3).l(9.4, 20.6, 19.6, 6.4, 'b', 3).l(4, 15.6, 13, 3.6, 'a', 2.6);
      P.l(8.4, 9.4, 16.4, 15.4, 'r', 2, true);
      P.d(15.6, 4.4, 'e', 1.6, 1.4).d(18.6, 6.4, 'e', 1.6, 1.4);
    }, { a: '#cfa052', b: '#a87634' }],

    bohe: [(P) => {
      // 薄荷（舒展對生薄荷葉＋清晰葉脈與亮藍露珠）
      P.l(12, 21.6, 12, 8.6, 'G', 1.8);
      leaf(P, 11.4, 16, 3, 10.4, 3.6, 'a');
      leaf(P, 12.6, 16, 21, 10.4, 3.6, 'a');
      leaf(P, 12, 10.4, 12, 2.4, 3.4, 'b');
      P.l(5.4, 11.6, 11, 15, 'G', 0.8, true).l(18.6, 11.6, 13, 15, 'G', 0.8, true);
      P.d(14.4, 6.4, 'c', 1.8, 1.8).d(14.4, 6, 'w', 1, 1);
    }, { a: '#40be72', b: '#74e89e' }],

    aicao: [(P) => {
      // 艾草（銀綠羽狀艾葉束）
      P.l(12, 21.6, 12, 5, 'G', 1.5);
      leaf(P, 12, 17, 4.6, 12.4, 2.4, 'a'); leaf(P, 12, 17, 19.4, 12.4, 2.4, 'a');
      leaf(P, 12, 12, 5.4, 6.6, 2.4, 'b'); leaf(P, 12, 12, 18.6, 6.6, 2.4, 'b');
      leaf(P, 12, 8, 12, 2.4, 2.2, 'b');
      P.r(9.4, 18.2, 5.2, 1.8, 'r', true);
    }, { a: '#689e64', b: '#9cc492' }],

    jinyin: [(P) => {
      // 金銀花（一白一金雙色並蒂花）
      P.l(12, 21.6, 12, 12.6, 'g', 1.6).l(12, 14, 7.4, 9.6, 'g', 1.4).l(12, 14, 16.6, 9.6, 'g', 1.4);
      leaf(P, 12, 18, 6.6, 17, 2, 'g'); leaf(P, 12, 18, 17.4, 17, 2, 'g');
      P.e(6.8, 7.6, 3.8, 3.6, 'w').d(6.2, 6.8, 'y', 1.6, 1.6);
      P.e(17.2, 7.6, 3.8, 3.6, 'y').d(16.6, 6.8, 'e', 1.6, 1.6);
    }, {}],

    danggui: [(P) => {
      // 當歸（赤褐粗根頭分叉＋微卷嫩葉）
      leaf(P, 12, 7.6, 7.4, 3.4, 2.2, 'g'); leaf(P, 12, 7.6, 16.6, 3.4, 2.2, 'g');
      P.e(12, 10.6, 4.6, 3.6, 'a');
      P.l(10, 12.6, 6.6, 20.6, 'a', 2.8).l(12, 13.4, 12, 21.4, 'b', 2.4).l(14, 12.6, 17.6, 20.6, 'a', 2.6);
      P.d(10.6, 9.4, 'W', 2.6, 1.4);
    }, { a: '#9e5638', b: '#c47c56' }],

    huangqi: [(P) => P.dots(['......nnnn......', '.nn..nyeyyN..nn.', '.nyn.nyYyyN.nyN.', '.neynnyYeyNnyyN.', '.nyYynyYyyNyYyN.', '..nyYqyeYyqYyN..', '..neyYqyYqYyyN..', '...nyYqyYqYyN...', '...nyeYqYqYeN...', '....nyYqYqyN....', '....NnyqqqyNN...', '.....NNyyNN.....', '.......NN.......'], 0, 1), { n: '#c49050', y: '#fbeab0', e: '#fffbe4', N: '#8a5c2c', Y: '#e0ac50', q: '#5c3814' }],   // 黃耆：切成長片的黃耆，中間的顏色比較深

    shouwu: [(P) => {
      // 何首烏（烏褐塊根＋紅綠心形藤葉）
      P.e(11.4, 15.4, 6.6, 5.4, 'a').e(7.4, 17.4, 3, 2.4, 'A');
      P.l(13.6, 10.6, 17.6, 4.6, 'r', 1.4);
      leaf(P, 15.4, 8, 20.6, 7.4, 2.4, 'g');
      leaf(P, 13.4, 10, 7.6, 5.4, 2.8, 'g');
      P.d(8.4, 13.6, 'b', 2, 1.8);
    }, { a: '#683420', b: '#9c563a' }],

    tianma: [(P) => {
      // 天麻（飽滿乳黃橫環天麻塊莖）
      P.e(12, 12.6, 5.6, 8.6, 'a').d(10.8, 3, 'r', 2.4, 2.2);
      P.l(7.4, 9.4, 16.6, 9.4, 'b', 1.1, true).l(7, 13.4, 17, 13.4, 'b', 1.1, true).l(7.6, 17.4, 16.4, 17.4, 'b', 1.1, true);
      P.d(9, 6.6, 'w', 1.8, 2.4);
    }, { a: '#e6d0a4', b: '#b89460' }],

    qiye: [(P) => {
      // 七葉一枝花（七片輪生綠葉托起頂端金花）
      P.l(12, 22, 12, 7.4, 'G', 1.6);
      for (let i = 0; i < 7; i++) {
        const ang = -PI * 0.92 + i * PI * 0.305;
        leaf(P, 12, 14.4, 12 + Math.cos(ang) * 8.2, 14.4 + Math.sin(ang) * 5.2, 1.8, 'a');
      }
      P.e(12, 6.6, 3.2, 2.8, 'y').d(11.2, 5.8, 'r', 1.6, 1.6);
    }, { a: '#42a44a' }],

    changpu: [(P) => {
      // 九節菖蒲（修長劍葉＋清晰分段褐根）
      P.l(3.4, 19.4, 20.6, 18.6, 'n', 4);
      for (let x = 6; x <= 18; x += 3) P.l(x, 17.2, x, 20.8, 'N', 1, true);
      P.t(7.4, 18, 11.6, 18, 5.4, 4, 'a');
      P.t(10, 18, 14.4, 18, 12.2, 2.2, 'b');
      P.t(12.6, 18, 16.8, 18, 19, 4.6, 'a');
    }, { a: '#3ea454', b: '#74d67c' }],

    qixing: [(P) => {
      // 七星草（翠靈草葉綴七顆北斗光星）
      P.l(5.4, 21, 17.6, 4.4, 'a', 2.2);
      leaf(P, 9, 16.4, 4, 11.4, 2.6, 'a'); leaf(P, 13.4, 11, 19.6, 11, 2.6, 'a');
      leaf(P, 11, 13.4, 6.6, 6.6, 2.4, 'b'); leaf(P, 15.4, 8, 18.6, 3.6, 2.2, 'b');
      for (const [x, y] of [[6, 12], [9.4, 15], [11.6, 11.4], [14.6, 8.4], [17.4, 5], [18, 11], [8, 7.4]]) {
        P.d(x, y, 'e', 1.5, 1.5);
      }
    }, { a: '#2e9c78', b: '#68d8b0' }, fxGlint([[14, 2]], '#d8fff4')],

    longxue: [(P) => {
      // 龍血竭（深紅剔透血竭結晶塊）
      poly(P, [[5.4, 18.6], [4, 11.4], [10.4, 4.4], [18.4, 7.6], [19.6, 16.4], [13.6, 20.6]], 'a');
      poly(P, [[7.6, 15.4], [8.6, 8.4], [15.4, 9.6], [14.4, 16.4]], 'b', true);
      P.d(8.6, 7.6, 'p', 2, 2).d(14.4, 15.4, 'R', 2, 2);
    }, { a: '#b81c22', b: '#e83c38' }, fxGlint([[1, 2], [14, 1]], '#ffc8c8', true)],

    // ---- 常用資源與介面小圖（僅用於 UI，不動場內小泡泡）----
    stone: [(P) => {
      // 鑿方青灰石材
      poly(P, [[3.4, 16.6], [6.4, 8.6], [14.6, 6.4], [20.4, 11.4], [18.6, 19.6], [6.4, 20.4]], 'a');
      poly(P, [[6.4, 8.6], [14.6, 6.4], [18.4, 11.4], [11.6, 13.4]], 'h', true);
      P.l(11.6, 13.4, 11.6, 19.6, 'A', 1, true).d(8.4, 10, 'w', 2, 1.4);
    }, { a: '#8c96a4' }],

    curio: [(P) => {
      // 青花古瓷瓶
      P.e(12, 15, 6.6, 6.2, 'w').r(9.6, 5.4, 4.8, 5.4, 'w').r(8.4, 3.4, 7.2, 2.2, 'u');
      P.l(6.4, 13.4, 17.6, 13.4, 'u', 1.4, true).l(7, 17.6, 17, 17.6, 'u', 1.2, true);
      P.d(10.6, 14.6, 'u', 2.8, 2);
    }, {}],

    scroll: [(P) => {
      // 仙俠書卷
      P.r(5, 5.4, 14, 13.2, 'a').r(3.4, 3.6, 17.2, 2.6, 'n').r(3.4, 17.8, 17.2, 2.6, 'n');
      P.d(2.6, 4.2, 'y', 1.6, 1.6).d(19.8, 4.2, 'y', 1.6, 1.6).d(2.6, 18.4, 'y', 1.6, 1.6).d(19.8, 18.4, 'y', 1.6, 1.6);
      P.l(8, 9, 16, 9, 'k', 0.8, true).l(8, 12, 16, 12, 'k', 0.8, true).l(8, 15, 13, 15, 'k', 0.8, true);
      P.d(15, 14.4, 'r', 2, 2);
    }, { a: '#f0dfa8' }],

    coin: [(P) => {
      // 古銅方孔錢
      P.e(12, 12, 8.6, 8.6, 'a').e(12, 12, 6.6, 6.6, 'b', true).r(9.8, 9.8, 4.4, 4.4, '.');
      P.d(7, 7, 'w', 2, 1.4);
    }, { a: '#eab83c', b: '#d49628' }],

    knife: [(P) => {
      // 廚師菜刀（職位圖示）
      P.r(4.6, 6, 12.6, 10.6, 'a').l(5, 15.4, 16.8, 15.4, 'w', 1.2, true);
      P.r(17, 7, 4.8, 3, 'n').d(6.4, 8, 'k', 1.4, 1.4);
    }, { a: '#c8d2de' }],

    shoe: [(P) => {
      // 跑堂快靴（職位圖示）
      P.r(7.6, 4.4, 6.4, 11.4, 'a').r(7.6, 14, 12.4, 5, 'a').r(7, 18.4, 13.6, 2, 'w');
      P.r(7.6, 4.4, 6.4, 2, 'y', true);
    }, { a: '#3d68a6' }],

    abacus: [(P) => {
      // 掌櫃算盤（職位圖示）
      P.r(3, 5.4, 18, 13.2, 'n').r(4.8, 7.2, 14.4, 9.6, 'N', true);
      P.l(4.8, 11.4, 19.2, 11.4, 'y', 1.2, true);
      for (let i = 0; i < 4; i++) {
        const x = 6.4 + i * 3.4;
        P.d(x, 8.4, 'r', 2, 1.8).d(x, 13.4 + (i % 2) * 1.4, 'y', 2, 1.8);
      }
    }, {}],

    broom: [(P) => {
      // 雜役竹帚（職位圖示）
      P.l(19.6, 3.2, 10.6, 12.6, 'n', 1.8);
      P.t(11.4, 11.4, 3.4, 20.6, 15.4, 20, 'a').r(9, 11.4, 4.4, 2, 'r');
      P.l(7, 17, 6.4, 20.4, 'A', 0.8, true).l(11, 16.6, 11.4, 20.4, 'A', 0.8, true);
    }, { a: '#dfc060' }],

    hoe: [(P) => {
      // 田園鐵鋤（職位圖示）
      P.l(4.6, 20.6, 16.6, 5.6, 'n', 1.8);
      poly(P, [[14, 4.6], [21.4, 6.4], [19, 10.6], [13.4, 9]], 'a');
      P.l(18.6, 9.6, 21, 6.4, 'w', 0.9, true);
    }, { a: '#9ca8b8' }],

    bed: [(P) => {
      // 雕花木榻（客房圖示）
      P.r(2.4, 5.6, 2.6, 16.4, 'n').r(19.2, 11, 2.4, 11, 'n');
      P.r(4.6, 12.2, 15, 4.4, 'w').e(7.8, 11.2, 2.8, 1.8, 'w');
      P.r(10.2, 11, 9.4, 5.6, 'r').l(11, 13.6, 18.6, 13.6, 'y', 0.9, true);
      P.r(3.6, 16.4, 16.8, 2.6, 'n');
    }, {}],

    moon: [(P) => {
      // 夜出明月
      P.e(11.4, 12.4, 8.6, 8.6, 'y').e(16.4, 8.4, 6.8, 6.8, '.');
      P.d(6, 11.4, 'e', 1.6, 3);
    }, {}, fxGlint([[14, 2]], '#fff8c0')],
  };

  // 預留區段：兵器、防具、飾品與信物、客棧道具、礦石、藥品／古玩／法寶／介面（由下方各段填入）
  const WEAP = {};
  const ARMOR = {};
  const TRINK = {};
  const TOOL = {};
  const ORE = {};
  const OVER38 = {};

  return {
    PI, BASE, poly, arc, leaf, drop, star4, recolor, fan,
    fxGlint, fxSteam, buildPal, renderSpec,
    ING, WEAP, ARMOR, TRINK, TOOL, ORE, OVER38,
  };
})();

// ============================================================
//  二、兵器（39 件獨立仙俠造型）與 飾品／夥伴專屬信物（53 件）
// ============================================================
(function () {
  const { PI, poly, arc, leaf, drop, star4, recolor, fan, fxGlint, WEAP, TRINK } = Icon51;

  // ---------- 兵器（39 件）----------
  Object.assign(WEAP, {
    // —— 劍（7 柄：各具劍身寬度、劍格、配色、劍穗與靈光）——
    ironsword: [(P) => {
      // 鐵劍：樸實直鋒鐵劍、銅護手、麻布柄
      P.l(8.4, 15.6, 19.6, 4.4, 'a', 2.4).l(9.6, 14.4, 19.6, 4.4, 'w', 0.6, true);
      P.l(6, 13, 11, 18, 'b', 1.8).l(4, 20, 7.6, 16.4, 'n', 2).d(2.6, 20.4, 'b', 1.8, 1.8);
    }, { a: '#9aa4b2', b: '#b88648' }],

    greensword: [(P) => {
      // 青竹劍：竹青色的劍身，劍柄是一節老竹，劍格旁邊留著兩片竹葉
      P.l(8, 16, 20.4, 3.6, 'a', 2.4).l(9.4, 14.6, 20.4, 3.6, 'w', 0.7, true);
      leaf(P, 6.4, 13.6, 3.4, 8, 1.6, 'g'); leaf(P, 10.6, 17.6, 16.4, 20.4, 1.6, 'g');
      P.l(5.4, 12.6, 11.4, 18.6, 'G', 2.2).l(3.6, 20.4, 7.4, 16.6, 'g', 2.4).l(4.8, 17.6, 6.6, 19.4, 'e', 0.9, true);
    }, { a: '#8cd0a0' }],

    qiushui: [(P) => {
      // 秋水劍：如水清澈柳葉長劍、雲紋銀格、冰藍劍穗
      P.l(7.6, 16.4, 20.6, 3.4, 'a', 2.8).l(9, 15, 20.6, 3.4, 'w', 0.8, true);
      P.l(5.4, 12.8, 11.2, 18.6, 'b', 2.2).l(4.2, 19.8, 7.6, 16.4, 'u', 2.2);
      P.l(4, 20.4, 2.6, 23, 'c', 1.4).d(7.4, 15, 'c', 1.6, 1.6);
    }, { a: '#68d4e8', b: '#d8ecf6' }, fxGlint([[14, 2]], '#d8faff')],

    hanguang: [(P) => {
      // 寒光劍：擦得很亮的鋼劍，銅色劍格，刃口一道白光
      P.l(8, 16, 20.6, 3.4, 'a', 2.6).l(9.4, 14.6, 20.6, 3.4, 'w', 0.9, true);
      poly(P, [[5, 13.4], [8.4, 12], [11.6, 15.4], [10.4, 19]], 'b');
      P.l(3.8, 20.2, 7.6, 16.4, 'n', 2.2).d(2.2, 20.4, 'b', 2, 2);
    }, { a: '#b8c0cc', b: '#b88a48' }, fxGlint([[2, 3], [14, 1]], '#ffffff', true)],

    qinglan: [(P) => {
      // 青嵐劍：清風翡翠長劍、金雲格、飄揚碧金穗
      arc(P, 12.6, 11.4, 8.6, -PI * 0.9, -PI * 0.2, 'c', 1.1, true);
      P.l(8, 16, 20.4, 3.6, 'a', 2.4).l(9.4, 14.6, 20.4, 3.6, 'e', 0.7, true);
      P.l(5.6, 13, 11, 18.4, 'y', 2).l(4, 20, 7.4, 16.6, 'G', 1.9);
      P.l(3.4, 20.6, 6.4, 22.4, 'c', 1.3);
    }, { a: '#4ec698' }, fxGlint([[14, 2]], '#d4fff0')],

    taie: [(P) => {
      // 赤霄劍：赤紅寬刃，金色劍格，刃上帶著火光
      poly(P, [[7.6, 14.4], [20, 2.6], [21.4, 4], [9.6, 16.4]], 'a');
      P.l(9.4, 14.6, 19.6, 4.4, 'e', 0.9, true).l(8.8, 13.2, 17.4, 5, 'f', 0.9, true);
      P.l(4.6, 12, 12, 19.4, 'y', 2.4).d(7.4, 14.6, 'r', 2, 2);
      P.l(3.6, 20.4, 7.4, 16.6, 'R', 2.2).d(2.2, 20.6, 'y', 2, 2);
      P.t(17, 13, 20.6, 13, 19.4, 8.4, 'f').t(4.4, 8, 7.6, 8, 6.4, 3.6, 'f');
    }, { a: '#e0402c' }],

    wuming: [(P) => {
      // 無名劍：古拙玄鐵殘鋒、白布纏柄、冷銀一線刃光
      P.l(8, 16, 20.4, 3.6, 'a', 2.8).l(9.4, 14.6, 20.4, 3.6, 'w', 0.8, true);
      P.d(14.4, 7.6, '.', 1.2, 1.2); // 細微歷戰缺口
      P.l(6, 13.4, 10.6, 18, 'M', 2).l(4, 20, 7.4, 16.6, 'w', 2.2);
      P.l(4.4, 19.6, 7, 17, 'k', 0.6, true).d(2.6, 20.4, 'r', 1.6, 1.6);
    }, { a: '#687488' }],

    // —— 刀（2 件）——
    pudao: [(P) => {
      // 樸刀：長柄大彎背武刀＋鐵環刀首
      P.l(3.6, 20.4, 11.4, 12.6, 'n', 2.2).e(3, 21, 1.8, 1.8, 'm');
      poly(P, [[9.6, 14.4], [19, 3.4], [21.6, 7.6], [13, 15.6]], 'a');
      P.l(10.6, 13.4, 19.4, 4.6, 'w', 0.7, true).l(8.4, 11.6, 12.4, 15.6, 'y', 1.6);
    }, { a: '#aeb8c6' }],

    lianwen: [(P) => {
      // 蓮紋菜刀：寬面精鋼廚刀，刀面刻粉玉蓮花！
      P.r(4, 6, 12.8, 10.6, 'a').l(4.4, 15.4, 16.4, 15.4, 'w', 1.2, true);
      P.r(16.6, 7, 5, 3, 'n').d(20.6, 7.4, 'y', 1.2, 2.2);
      P.e(10, 11, 3.2, 2.2, 'p', true).t(7.4, 11, 12.6, 11, 10, 8, 'p', true).d(9.4, 10.6, 'y', 1.4, 1.2);
    }, { a: '#ced8e4' }],

    // —— 弓（5 件：材質、弧度、羽箭各異）——
    huntbow: [(P) => {
      // 竹弓：一節一節的竹子彎成的弓＋麻弦
      arc(P, 9.6, 12, 9, -PI * 0.48, PI * 0.48, 'a', 2.4);
      for (const q of [-0.34, -0.16, 0.16, 0.34]) P.l(9.6 + Math.cos(q * PI) * 7.8, 12 + Math.sin(q * PI) * 7.8, 9.6 + Math.cos(q * PI) * 10.2, 12 + Math.sin(q * PI) * 10.2, 'G', 0.9, true);
      P.l(10, 3.4, 10, 20.6, 'W', 0.8, true).r(17.4, 10.4, 2.2, 3.2, 'n');
    }, { a: '#a4b054' }],

    ironbow: [(P) => {
      // 柘木弓：黃褐色的厚木弓身，弓把纏著綠藤
      arc(P, 9.2, 12, 9.4, -PI * 0.48, PI * 0.48, 'a', 2.8); arc(P, 9.2, 12, 9.6, -PI * 0.36, PI * 0.36, 'b', 0.9, true);
      P.l(9.6, 3, 9.6, 21, 'W', 0.9, true);
      P.d(9, 2.4, 'N', 2.4, 2).d(9, 19.6, 'N', 2.4, 2).r(17.4, 9.6, 2.6, 4.8, 'G').l(17.4, 11, 20, 12.6, 'g', 1, true);
      leaf(P, 18.6, 9.8, 22.6, 6.4, 1.5, 'g');
    }, { a: '#b07434', b: '#e0ac64' }],

    chuanyun: [(P) => {
      // 穿雲獵弓：翠木彎弓搭青羽穿雲箭
      arc(P, 9.4, 12, 8.8, -PI * 0.48, PI * 0.48, 'a', 2.4);
      P.l(9.8, 3.6, 9.8, 20.4, 'w', 0.7, true);
      P.l(4.4, 12, 20.4, 12, 'n', 1.3).t(19.4, 9.6, 22.4, 12, 19.4, 14.4, 'c');
      P.t(3.4, 10, 6.4, 12, 3.4, 14, 'w');
    }, { a: '#3e8c68' }, fxGlint([[14, 2]], '#d8fff0')],

    fengling: [(P) => {
      // 鳳翎弓：赤金烈焰弓身＋鳳羽金箭
      arc(P, 9.4, 12, 9, -PI * 0.48, PI * 0.48, 'a', 2.6);
      P.l(9.8, 3.4, 9.8, 20.6, 'e', 0.8, true);
      P.t(10.4, 3, 15.4, 2, 13.6, 6, 'y').t(10.4, 21, 15.4, 22, 13.6, 18, 'y');
      P.l(4.6, 12, 20.4, 12, 'y', 1.4).t(19.4, 9.6, 22.4, 12, 19.4, 14.4, 'e');
      P.t(3, 9.6, 7, 12, 3, 14.4, 'f');
    }, { a: '#d43a2c' }, fxGlint([[2, 2], [14, 2]], '#ffe070')],

    lingxiao: [(P) => {
      // 建木弓：神樹的樹枝彎成的弓，枝頭還長著葉子，搭著一枝金綠色的光箭
      arc(P, 9.4, 12, 9.2, -PI * 0.48, PI * 0.48, 'a', 2.8); arc(P, 9.4, 12, 9, -PI * 0.3, PI * 0.3, 'b', 0.9, true);
      leaf(P, 10.6, 3, 16.6, 1, 1.7, 'g'); leaf(P, 10.6, 21, 16.6, 23, 1.7, 'g'); leaf(P, 16.4, 5.4, 21.4, 4, 1.6, 'g'); leaf(P, 16.4, 18.6, 21.4, 20, 1.6, 'g');
      P.l(9.8, 3.4, 9.8, 20.6, 'e', 0.9, true).d(17.4, 10.2, 'y', 2.4, 3.6);
      P.l(4.4, 12, 20.6, 12, 'y', 1.5).t(19.4, 9.4, 22.6, 12, 19.4, 14.6, 'e').t(3.2, 9.6, 6.8, 12, 3.2, 14.4, 'g');
    }, { a: '#5c7c34', b: '#a8d068' }],

    // —— 符（4 件：材質、色澤、符紋各異）——
    peachcharm: [(P) => {
      // 開光符：廟裡開過光的黃紙符，紅硃砂畫的符字，下面撕掉一角
      P.r(7, 2.6, 10, 18.8, 'a').t(14, 21.8, 17.4, 21.8, 17.4, 18, '.');
      P.r(8.6, 4, 6.8, 2.4, 'r', true);
      P.l(12, 7.4, 12, 18.6, 'r', 1.2, true).l(9.4, 10, 14.6, 10, 'r', 1.1, true).l(9.4, 13.4, 14.6, 13.4, 'r', 1.1, true).l(9.6, 17, 12, 15, 'r', 1, true).l(12, 15, 14.4, 17, 'r', 1, true);
    }, { a: '#f4dc84' }],

    dateCharm: [(P) => {
      // 雷擊棗木符：焦暗棗紅木牌＋裂開金雷紋
      P.r(6.8, 3.6, 10.4, 17.6, 'a');
      P.l(13.4, 5.4, 9.6, 11.4, 'y', 1.6, true).l(9.6, 11.4, 14.4, 12.6, 'y', 1.6, true).l(14.4, 12.6, 10.4, 19, 'y', 1.6, true);
      P.d(11.2, 2.2, 'r', 1.8, 1.8);
    }, { a: '#6e2c22' }],

    zidian: [(P) => {
      // 紫電符：紫綢長符＋雙道亮紫電光
      P.r(7.2, 2.6, 9.6, 18.8, 'a');
      P.l(13.6, 5, 9.4, 11.4, 'e', 1.6, true).l(9.4, 11.4, 14.6, 12.4, 'e', 1.6, true).l(14.6, 12.4, 10.4, 19, 'e', 1.6, true);
      P.l(3.4, 7, 6.4, 9.4, 'c', 1.2).l(20.6, 16, 17.6, 14, 'c', 1.2);
    }, { a: '#7a48c4' }, fxGlint([[14, 2]], '#e8d0ff')],

    jiuxiao: [(P) => {
      // 九霄雷符：金黃天師大符，紫色的雷紋從上劈到下，兩邊竄著電光
      P.r(6.6, 2.4, 10.8, 19.2, 'a').r(8.4, 4, 7.2, 2.6, 'r', true);
      P.l(13.4, 7.4, 9.4, 12.8, 'V', 1.7, true).l(9.4, 12.8, 14.6, 13.6, 'V', 1.7, true).l(14.6, 13.6, 10.6, 19.8, 'V', 1.7, true);
      P.t(6.6, 2, 1, 7.9, 5.2, 7.9, 'y').t(1.6, 12, 7, 6.1, 2.8, 6.1, 'y');
      P.t(22.6, 11.8, 17, 17.7, 21.2, 17.7, 'y').t(17.6, 21.8, 23, 15.9, 18.8, 15.9, 'y');
    }, { a: '#f4cf4c' }, fxGlint([[1, 2], [14, 2]], '#fffbd0', true)],

    // —— 錘與鐘槌（5 件）——
    shanhammer: [(P) => {
      // 鎮山錘：斜置厚重八角古銅戰錘＋粗木柄
      P.l(4.2, 20.6, 13.4, 11.4, 'n', 2.4);
      poly(P, [[9.6, 7.6], [14.6, 2.6], [21.4, 9.4], [16.4, 14.4]], 'a');
      P.l(12, 5.2, 18.8, 12, 'y', 1.6, true).d(13.6, 4.6, 'w', 1.8, 1.6);
    }, { a: '#9e845a' }],

    xuanhammer: [(P) => {
      // 裂地重錘：一大塊岩石做的錘頭，中間裂開一道縫，底下的地也裂了
      P.l(4.2, 20.6, 13, 11.8, 'N', 2.8).l(6.6, 18.4, 8.4, 16.6, 'Y', 2.8, true);
      poly(P, [[7.4, 8], [13.4, 1.8], [22.2, 10.4], [16, 16.4]], 'a');
      P.l(8.6, 7.6, 13.6, 2.8, 'h', 1.4, true).l(13, 4.6, 14.4, 8.4, 'k', 1.3, true).l(14.4, 8.4, 13, 11, 'k', 1.3, true).l(14.4, 8.4, 18.6, 9.4, 'k', 1.3, true);
      P.d(17.2, 11.4, 'h', 1.8, 1.8).e(20.4, 20, 1.9, 1.6, 'a').e(14.8, 21, 2.2, 1.5, 'a');
    }, { a: '#8c6c48', h: '#c4a47c' }],

    bailian: [(P) => {
      // 百鍊錘：炙紅熾火鍛造鐵錘＋飛濺火星
      P.l(4.6, 20.6, 13.4, 11.6, 'n', 2.2);
      P.r(10.6, 5, 10, 7.6, 'a').r(16.6, 5.4, 3.8, 6.8, 'f', true);
      P.d(17.6, 7.4, 'e', 1.6, 2.6).d(20.6, 3.6, 'y', 1.6, 1.6).d(8, 3.6, 'f', 1.4, 1.4);
    }, { a: '#5e6678' }, fxGlint([[14, 1]], '#ffe070')],

    zhenyue: [(P) => {
      // 鎮嶽錘：整塊山岩煉成的錘，錘面刻著一座山，兩邊包金
      P.l(4.4, 20.6, 13.4, 11.6, 'N', 2.6).d(3, 20.6, 'y', 2, 2);
      P.r(9.4, 3.6, 12, 9.6, 'a');
      P.t(11.6, 11.6, 19.2, 11.6, 15.4, 4.8, 'G', true).t(14, 7.4, 16.8, 7.4, 15.4, 4.8, 'w', true);
      P.r(9.4, 3.6, 2, 9.6, 'y').r(19.6, 3.6, 2, 9.6, 'y');
    }, { a: '#a88458' }],

    wanzhong: [(P) => {
      // 晚鐘槌：古寺懸撞圓木鐘槌（銅包頭＋紅絲吊繩）
      P.l(12, 2.4, 8.4, 8.4, 'r', 1.2).l(12, 2.4, 16.4, 8.4, 'r', 1.2);
      P.l(4.6, 18.4, 18.6, 9, 'a', 5.2);
      P.e(19, 8.6, 2.4, 2.8, 'y').e(4.4, 18.4, 2.2, 2.6, 'y');
      P.l(6.4, 18.6, 5, 22.4, 'r', 1.4);
    }, { a: '#8c4e28' }],

    // —— 扇與拂塵（3 件）——
    // 白玉骨扇：白扇面畫著一枝翠竹，白玉的扇骨
    jadefan: [(P) => fan(P, [[6, 8, 'G'], [7, 7, 'g'], [8, 6, 'G'], [9, 5, 'g'], [5, 6, 'g'], [6, 6, 'G'], [7, 6, 'g'], [6, 5, 'g'], [8, 7, 'g'], [9, 7, 'G'], [10, 7, 'g'], [7, 4, 'G'], [8, 4, 'g'], [11, 11, 'r'], [11, 12, 'r']]), { a: '#ffffff', b: '#ccdce4', t: '#8fd0c2', n: '#d8f4ea', y: '#e8b84a', r: '#d03a30', g: '#58a850', G: '#2c7438' }],

    songfeng: [(P) => P.dots(['.......yy.......', '......yyYaaa....', '......YYabaabaa.', '.....nN.abaabaA.', '....nN..abaabaA.', '.GggnN..abaebaA.', '..GgN...aaeaabA.', '...nN.g..abeebA.', '..nN.gg..abeabA.', '..nN.G...aeaabA.', '.nN......aba.bA.', '.nN......a.a.bA.', '.yY........a.b..', '.Y..............'], 0, 1), { y: '#7cc85c', Y: '#347c3c', a: '#f0fff4', b: '#98d4bc', n: '#8c6038', N: '#4c3018', A: '#5ca48c', G: '#2c6c34', g: '#54a848', e: '#ffd840' }],   // 松風拂塵：松枝當柄、松針色的塵尾，中間竄著一道細細的雷光

    jiuwei: [(P) => {
      // 九尾絨扇：雪白的狐絨羽扇，毛尖燒著狐火
      for (let i = 0; i < 5; i++) {
        const ang = -PI * 0.85 + i * PI * 0.175, x = 12 + Math.cos(ang) * 10.6, y = 18.6 + Math.sin(ang) * 14.4;
        leaf(P, 12, 18.6, x, y, 2.6, i % 2 ? 'w' : 'p');
        P.l(12 + (x - 12) * 0.68, 18.6 + (y - 18.6) * 0.68, x, y, 'f', 2, true).d(x - 0.8, y - 0.2, 'e', 1.6, 1.6);
      }
      P.l(12, 17.6, 12, 22, 'y', 2.4).e(12, 16.4, 3.2, 2, 'r');
      P.d(11.2, 15.6, 'y', 1.8, 1.6);
    }, {}, fxGlint([[2, 2], [14, 2]], '#ffe8a0')],

    // —— 棍、尺、鏢旗（3 件）——
    zhenhai: [(P) => {
      // 鎮海鐵棍：滄海藍鐵長棍＋兩端金箍海紋
      P.l(4, 20, 20, 4, 'a', 2.8).l(5, 19, 19, 5, 'c', 0.7, true);
      P.l(3.4, 20.6, 6.4, 17.6, 'y', 3.4).l(17.6, 6.4, 20.6, 3.4, 'y', 3.4);
      P.d(11, 11, 'y', 2, 2);
    }, { a: '#3a66a8' }, fxGlint([[14, 2]], '#b8f0ff')],

    tiechi: [(P) => {
      // 官府鐵尺：四方烏鐵捕快短尺＋護手＋紅腕繩！
      P.l(4.6, 19.6, 19.6, 4.6, 'a', 3.4).l(6, 18.2, 18.6, 5.6, 'm', 0.8, true);
      P.l(7, 13.6, 10.4, 17, 'y', 2).l(4, 20.4, 2.6, 22.6, 'r', 1.4);
      P.d(14, 8.6, 'y', 1.4, 1.4).d(11, 11.6, 'y', 1.4, 1.4);
    }, { a: '#424858' }],

    zhenyuan: [(P) => {
      // 鎮遠鏢旗：鐵槍桿＋迎風飄揚赤金三角鏢旗！
      P.l(5.4, 21.6, 5.4, 3, 'n', 2).t(4, 4, 6.8, 4, 5.4, 1.6, 'm');
      P.t(6.4, 4.4, 21.4, 9.6, 6.4, 15.6, 'r');
      P.l(7.4, 6, 18.6, 9.6, 'y', 1.2, true).d(9.6, 8.8, 'y', 2.8, 2.4);
    }, {}],

    // —— 拳套（2 件）——
    gauntlet: [(P) => {
      // 岩鐵護手：帶著石紋的鐵灰色護手，指節嵌石釘（v246 從褐色改成鐵灰，跟裂石拳套分開）
      P.r(6.6, 15.6, 10.8, 5.4, 'b').r(6.6, 15.6, 10.8, 2, 'Y');
      P.e(12.4, 10.6, 6.6, 5.4, 'a').e(5.4, 12.6, 2.4, 3.2, 'a');
      P.d(8, 6.4, 'h', 2, 2).d(11.4, 5.6, 'h', 2, 2).d(14.8, 6.4, 'h', 2, 2);
      P.l(8.4, 10.4, 11.4, 12, 'b', 1, true).l(11.4, 12, 13.4, 10.6, 'b', 1, true).l(13.4, 10.6, 16.6, 12.4, 'b', 1, true);
    }, { a: '#98a0ac', b: '#545c6c', h: '#e4eaf2' }],

    zhenlang: [(P) => {
      // 鎮浪拳套：碧海鎏金武拳＋拳背湧起白浪紋！
      P.r(6.6, 15.6, 10.8, 5.2, 'U').r(6.6, 15.6, 10.8, 2, 'y');
      P.e(12.2, 10.6, 6.6, 5.4, 'a').e(5.4, 12.6, 2.4, 3.2, 'a');
      P.l(7.6, 11.4, 12, 8.4, 'w', 1.6, true).l(12, 8.4, 16.4, 11.4, 'c', 1.6, true);
      P.d(8.4, 6.4, 'w', 2, 1.8).d(12.4, 5.8, 'w', 2, 1.8);
    }, { a: '#3684cc' }, fxGlint([[14, 2]], '#d4f6ff')],

    // —— 珠、星盤、算盤（3 件）——
    hunyuan: [(P) => {
      // 混元珠：金蓮座托著一顆白亮的靈珠，裡頭有金色的雲氣在轉
      P.e(12, 19.4, 7.4, 2.4, 'y').t(6.4, 19, 17.6, 19, 12, 16, 'y');
      P.e(12, 10.6, 7.2, 7.2, 'a').e(14, 12.6, 4.6, 4.4, 'b', true);
      arc(P, 12, 10.6, 4.4, -PI * 0.1, PI * 0.9, 'y', 1.2, true); arc(P, 12, 10.6, 2, PI * 0.9, PI * 2, 'y', 1.2, true);
      P.d(8, 6.4, 'w', 2.2, 2.2);
    }, { a: '#cfeaf8', b: '#9cd0ec' }],

    xuanji: [(P) => {
      // 璇璣星盤：三重金銅渾天星輪＋亮藍星核！
      P.e(12, 12, 9.4, 9.4, 'y').e(12, 12, 7.2, 7.2, '.');
      P.e(12, 12, 7.4, 7.4, 'U');
      P.l(4, 12, 20, 12, 'y', 1.2, true).l(12, 4, 12, 20, 'y', 1.2, true);
      P.e(12, 12, 3.2, 3.2, 'c', true).d(11.2, 11.2, 'w', 1.6, 1.6);
      P.d(7, 7, 'e', 1.4, 1.4).d(15.6, 15.6, 'e', 1.4, 1.4);
    }, {}],

    tiesuan: [(P) => {
      // 鐵算盤：沉重黑鐵方框算盤＋整齊銀金鐵珠，框邊迸著電光
      P.r(2.8, 6, 18.4, 14, 'a').r(4.8, 8, 14.4, 10, 'k', true);
      P.l(4.8, 12.4, 19.2, 12.4, 'm', 1.4, true);
      for (let i = 0; i < 4; i++) {
        const x = 6.2 + i * 3.4;
        P.d(x, 9.2, 'y', 2, 1.8).d(x, 15.2, 'w', 2, 1.8);
      }
      P.t(21.2, 0.6, 15.6, 6.5, 19.8, 6.5, 'y').t(16.2, 10.6, 21.6, 4.7, 17.4, 4.7, 'y');
    }, { a: '#4a5262' }],

    // —— 其他兵器（5 件）——
    bronzebell: [(P) => {
      // 道觀銅鈴：三清銅手鈴（木柄＋亮銅鐘身＋鈴舌），鐘身上一個黑白的太極
      P.r(10.8, 2.4, 2.4, 5, 'n').r(9.4, 6.4, 5.2, 1.8, 'y');
      P.e(12, 12.6, 6.4, 5.4, 'a').r(5.6, 12.6, 12.8, 5.2, 'a').r(4.4, 17.2, 15.2, 2, 'y');
      P.e(12, 13, 2.8, 2.8, 'w', true).r(12, 10.4, 2.6, 5.2, 'k', true).d(11.2, 11, 'w', 1.6, 1.4).d(11.2, 13.8, 'k', 1.4, 1.4);
      P.e(12, 20.4, 2, 1.8, 'n').d(7.4, 10.6, 'e', 1.4, 2.6);
    }, { a: '#d49e38' }],

    meteordart: [(P) => {
      // 赤星鏢：四角赤紅的飛鏢，後面拖著火光和紅綢
      P.t(1.4, 19, 6.6, 22.6, 9.4, 13.4, 'f').t(3.6, 19.4, 6.4, 21, 9, 14.6, 'y', true);
      P.t(13, 1.6, 16, 10, 10, 10, 'a').t(13, 20.4, 16, 12, 10, 12, 'a');
      P.t(3.6, 11, 12, 8, 12, 14, 'a').t(22.4, 11, 14, 8, 14, 14, 'a');
      P.e(13, 11, 2.6, 2.6, 'y').d(12.4, 10.4, 'w', 1.3, 1.3);
    }, { a: '#e0482c' }],

    guanhong: [(P) => {
      // 貫虹戟：方天畫戟（長戟桿＋銀矛尖＋彎月耳刃＋紅纓）
      P.l(3.4, 21, 18.6, 5.8, 'n', 1.8);
      P.t(16.6, 7.6, 22.4, 1.6, 20, 9.6, 'w');
      arc(P, 14.4, 7.4, 4.2, PI * 0.45, PI * 1.45, 'a', 2.4);
      P.e(13.6, 11.4, 2.4, 2.2, 'r').l(13.6, 12.4, 11.4, 16.4, 'r', 1.6).l(13.6, 12.4, 16.4, 15, 'y', 1.1);
    }, { a: '#d8e4f0' }],

    jiaowei: [(P) => {
      // 焦尾琵琶：傳統梨形古琵琶（微焦尾紋＋曲頸＋金弦）
      P.e(9.6, 15.2, 6.2, 6.4, 'a').t(5.4, 15, 14, 15, 14.6, 8.6, 'a');
      P.l(13, 10.6, 19.6, 4, 'n', 2.2).l(19.6, 4, 21.4, 5.6, 'y', 1.6);
      P.e(6.4, 18.4, 3.2, 2.6, 'k', true); // 焦尾痕
      P.l(7.6, 17.6, 18.6, 5, 'e', 0.8, true).d(9.6, 13.6, 'y', 1.8, 1.8);
    }, { a: '#c67a38' }],

    xuanhu: [(P) => {
      // 懸壺金針：三枚扇形展開的金針，綁著一條綠繩，旁邊一片藥草葉
      P.l(4.4, 19.6, 16.4, 3.4, 'y', 1.4).l(6.4, 20.6, 20.6, 6.4, 'y', 1.4).l(9, 21, 21.6, 11.4, 'y', 1.4);
      P.d(15.6, 3.4, 'w', 1.4, 1.4).d(19.6, 6.4, 'w', 1.4, 1.4).d(20.6, 11, 'w', 1.4, 1.4);
      P.e(8.4, 17.4, 2.6, 2.2, 'g').l(7.6, 18.6, 4.4, 22, 'G', 1.3); leaf(P, 8, 15.6, 4, 9.4, 1.9, 'g');
    }, {}, fxGlint([[14, 1]], '#fff6a8')],
  });

  // ---------- 飾品（21 件一般＋32 件夥伴專屬信物＝53 件）----------
  Object.assign(TRINK, {
    redcord: [(P) => {
      // 紅繩結：正宗喜慶大紅中國結＋雙垂穗
      P.e(12, 4.4, 2.6, 2, 'a').e(12, 4.4, 1, 0.8, '.');
      poly(P, [[12, 6], [17.6, 10.6], [12, 15.2], [6.4, 10.6]], 'a');
      P.d(11.2, 9.8, 'y', 1.8, 1.8);
      P.l(10.6, 15.4, 8.6, 21.6, 'a', 1.6).l(13.4, 15.4, 15.4, 21.6, 'a', 1.6);
      P.r(9.6, 14.6, 4.8, 1.8, 'y');
    }, { a: '#de3028' }],

    windbell: [(P) => {
      // 風鈴墜：碧銅風鈴＋垂掛紅籤
      P.l(12, 1.8, 12, 4.6, 'n', 1.1);
      P.e(12, 9.6, 5.6, 4.6, 'a').r(6.4, 9.6, 11.2, 3.4, 'a').r(5.6, 12.4, 12.8, 1.6, 'y');
      P.l(12, 14, 12, 16.4, 'y', 1).r(9.6, 16, 4.8, 6, 'r').d(11.2, 18, 'y', 1.6, 2);
    }, { a: '#62b4a4' }],

    inkbead: [(P) => {
      // 墨玉珠：光潤烏黑墨玉圓珠串＋銀光
      for (let i = 0; i < 8; i++) {
        const ang = i * PI / 4;
        P.e(12 + Math.cos(ang) * 6.4, 12 + Math.sin(ang) * 6.4, 2.6, 2.6, 'a');
      }
      P.e(12, 19, 3.2, 3.2, 'a').d(10.6, 17.6, 'w', 1.6, 1.4).d(6.4, 7, 'm', 1.4, 1.4);
    }, { a: '#363a48' }],

    tigerclaw: [(P) => {
      // 虎爪墜：象牙白彎鉤虎爪＋銅托＋紅頸繩
      arc(P, 12, 8.4, 6.2, PI * 1.1, PI * 1.9, 'r', 1.2);
      P.r(9.4, 6, 5.2, 3, 'y');
      arc(P, 15.4, 14, 6.2, PI * 0.65, PI * 1.35, 'w', 3.6);
      P.t(11, 18.6, 14.4, 18, 17.6, 21.4, 'w');
    }, {}],

    jadepei: [(P) => {
      // 青玉佩：溫潤翠玉雙龍玉璧＋金結流蘇
      P.l(12, 1.8, 12, 5.4, 'y', 1.4);
      P.e(12, 11.6, 6.6, 6.6, 'a').e(12, 11.6, 2.2, 2.2, '.');
      P.d(8.4, 8, 'w', 1.8, 1.6).r(10.4, 17.6, 3.2, 1.6, 'y');
      P.l(11, 19, 10, 22.4, 'r', 1.3).l(13, 19, 14, 22.4, 'r', 1.3);
    }, { a: '#4ec68c' }],

    eagleeye: [(P) => {
      // 鷹眼石：古銅鑲邊琥珀鷹眼寶石（銳利豎瞳！）
      P.e(12, 12, 8.6, 6.6, 'n').e(12, 12, 7, 5, 'a', true);
      P.e(12, 12, 4.4, 4.2, 'y', true).r(11.1, 8.4, 1.8, 7.2, 'k', true);
      P.d(9.2, 9.4, 'w', 1.6, 1.6);
    }, { a: '#c47824' }],

    lightboots: [(P) => P.dots(['..bbbbb.........', '..bwwwB.........', '..bwwwB.........', '..bwwwWB....bb..', '..bwwwwWBbbbbB..', '..bwwwyywwwwWB..', '..bbwwwyywwWB...', '..BBBBBBBBBB....', '...ccc...cc.....', '.ccccccccccccc..', '.ccCcccCcccCccC.', '..CCCCCCCCCCCC..'], 0, 2), { b: '#7cb4e8', w: '#f4faff', B: '#4878b8', W: '#c4dcf4', y: '#f8cc50', c: '#ffffff', C: '#b8d0f0' }, fxGlint([[13, 3]], '#ffffff')],   // 輕雲履：天青色的短靴，踩在一朵雲上

    swallow: [(P) => P.dots(['..........h..bb.', '.........hbB.bB.', '........hbbBbbB.', '........hbbbbB..', '......yybbbbBB..', '.....yyyYbbBbbb.', '.....yrryYBhbB..', '.....yyyyY.BB...', '....sYyyY.......', '...sS.Ss........', '..sS.sS.........', '.sS.sS..........', '.S.sS...........', '...S............'], 0, 1), { h: '#b0d4ff', b: '#5c94e0', B: '#2c5098', y: '#ffd058', Y: '#c8841c', r: '#e04c3c', s: '#e8ecf4', S: '#8c98b0' }],   // 燕羽釵：釵頭是一隻藍色的燕子，下面兩支銀腳

    qigourd: [(P) => {
      // 聚氣葫蘆：翠玉金葫蘆＋紅腰繩＋縈繞青氣
      P.e(12, 16.2, 6.4, 5.4, 'a').e(12, 8.6, 4.2, 3.8, 'a');
      P.r(9.2, 11.2, 5.6, 1.8, 'r').d(11.2, 3.2, 'n', 1.6, 2.4);
      arc(P, 12, 13, 8.8, -PI * 0.25, PI * 0.35, 'c', 1.3, true);
      P.d(8.4, 13.6, 'w', 1.6, 2.2);
    }, { a: '#50b484' }],

    wolffang: [(P) => P.dots(['....nn....nn....', '...nN......Nn...', '..nN........Nn..', '..nN........Nn..', '..nN........Nn..', '..nN........Nn..', '..rn........nr..', '..wnn......nnw..', '..wWrn.yy.nrwW..', '..W..nnyynn..W..', '......wwwX......', '......wwWX......', '.......wWX......', '........WX......'], 0, 1), { n: '#a06c3c', N: '#6c4424', r: '#d8402c', w: '#fffaf0', W: '#dccfb4', y: '#f0b840', X: '#a8987c' }],   // 狼牙鍊：皮繩上掛著三顆狼牙，中間那顆最大

    cloudstep: [(P) => {
      // 踏雲靴：靛金高筒武靴＋腳踝飛翼白雲！
      P.r(6.6, 4, 6.4, 11.6, 'a').r(6.6, 14, 13.4, 5, 'a').r(6, 18.4, 14.6, 2, 'w');
      P.r(6.6, 4, 6.4, 2, 'y');
      P.e(16.6, 10, 3.6, 2, 'w').e(19, 8.4, 2.4, 1.8, 'w');
    }, { a: '#4266b4' }],

    vanguard: [(P) => {
      // 先鋒令：朱漆金邊先鋒令箭牌＋紅羽飾
      P.t(7.4, 4.4, 16.6, 4.4, 12, 1.6, 'y');
      P.r(7.4, 4.4, 9.2, 15.6, 'a').r(8.8, 5.8, 6.4, 12.8, 'R', true);
      P.t(12, 7.2, 15, 11.6, 9, 11.6, 'y', true).r(11, 11.6, 2, 5.4, 'y', true);
      P.l(4.4, 7, 7, 10, 'r', 1.6).l(19.6, 7, 17, 10, 'r', 1.6);
    }, { a: '#d43a2e' }],

    rearguard: [(P) => {
      // 殿後鐵牌：厚重玄鐵八角護心鐵牌＋四銅釘
      poly(P, [[7.6, 3.4], [16.4, 3.4], [20.4, 7.4], [20.4, 16.6], [16.4, 20.6], [7.6, 20.6], [3.6, 16.6], [3.6, 7.4]], 'a');
      P.r(7.6, 7.4, 8.8, 9.2, 'M', true).l(12, 7.4, 12, 16.6, 'y', 1.2, true);
      for (const [x, y] of [[6, 5.6], [16.6, 5.6], [6, 17], [16.6, 17]]) P.d(x, y, 'y', 1.4, 1.4);
    }, { a: '#5e687a' }],

    icesoul: [(P) => {
      // 玄冰魄：稜角玄冰晶簇中封著亮藍冰核
      poly(P, [[12, 2], [18.4, 9.4], [16.4, 19.6], [12, 22], [7.6, 19.6], [5.6, 9.4]], 'a');
      P.e(12, 12.4, 3.2, 4.4, 'w', true).e(12, 12.4, 1.8, 2.4, 'u', true);
      P.l(12, 3, 12, 8, 'w', 0.9, true);
    }, { a: '#74ccf4' }, fxGlint([[2, 3], [14, 2]], '#e8f8ff', true)],

    thunderseal: [(P) => {
      // 驚雷印：紫金方玉官印＋盤獸印鈕＋電芒！
      P.r(4.4, 12.4, 15.2, 8.4, 'a').r(4.4, 18.6, 15.2, 2.2, 'r');
      P.e(12, 9.4, 4.4, 3.6, 'y').d(10.6, 7.6, 'e', 2.4, 1.6);
      P.l(12.6, 13.6, 10.6, 16, 'e', 1.3, true).l(10.6, 16, 13.6, 16, 'e', 1.3, true).l(13.6, 16, 11.4, 18.2, 'e', 1.3, true);
    }, { a: '#7a52c8' }, fxGlint([[1, 2], [14, 2]], '#fff4a0')],

    phoenix: [(P) => {
      // 鳳羽：修長華美赤金烈焰鳳尾翎羽！
      P.l(4.4, 21, 19.4, 4.6, 'y', 1.4);
      leaf(P, 6.4, 18.6, 20.6, 3.4, 5.2, 'a');
      leaf(P, 9.4, 15.4, 19.6, 4.4, 3.2, 'f', true);
      P.e(16.4, 7.6, 2.6, 2.2, 'y', true).d(16, 7, 'c', 1.4, 1.4);
    }, { a: '#e63a28' }, fxGlint([[2, 2], [14, 1]], '#ffe888', true)],

    taixu: [(P) => {
      // 太虛環：懸浮鎏金虛空仙環＋紫青星渦
      P.e(12, 12, 9, 9, 'y').e(12, 12, 5.8, 5.8, '.');
      P.e(12, 12, 5.2, 5.2, 'v', true).e(12, 12, 2.6, 2.6, 'c', true).d(11.4, 11.4, 'w', 1.4, 1.4);
      P.d(11, 2.4, 'e', 2, 2).d(11, 19.6, 'e', 2, 2);
    }, {}, fxGlint([[1, 2], [14, 1]], '#fff6b0', true)],

    heaveneye: [(P) => {
      // 天眼通：金框豎立仙家天眼（青金光芒瞳孔）
      poly(P, [[12, 2.4], [19.4, 12], [12, 21.6], [4.6, 12]], 'y');
      poly(P, [[12, 4.6], [16.8, 12], [12, 19.4], [7.2, 12]], 'w', true);
      P.e(12, 12, 3.4, 4.4, 'u', true).e(12, 12, 1.6, 2.4, 'c', true).d(11.4, 10.6, 'w', 1.4, 1.4);
    }, {}, fxGlint([[1, 2], [14, 1]], '#fff6b0', true)],

    noshadow: [(P) => {
      // 無影步：玄墨輕功絲靴＋銀青殘影流風
      P.l(2.4, 9.6, 6.4, 9.6, 'c', 1.2).l(1.6, 13.6, 5.6, 13.6, 'c', 1.2).l(2.6, 17.6, 6.4, 17.6, 'w', 1.1);
      P.r(8.4, 4.4, 6, 11, 'a').r(8.4, 14, 12.2, 4.8, 'a').r(8, 18.2, 13, 2, 'c');
      P.r(8.4, 4.4, 6, 2, 'w');
    }, { a: '#2e3446' }, fxGlint([[14, 1]], '#d8faff', true)],

    warlord: [(P) => {
      // 霸王扳指：厚實翡翠帝王玉扳指＋金龍紋！
      P.e(12, 13, 7.6, 7.2, 'a').e(12, 13, 3.6, 3.4, '.');
      P.r(5.4, 10.4, 13.2, 5.2, 'a').e(12, 10.4, 6.6, 2.6, 'h');
      P.e(12, 10.4, 3.4, 1.2, '.', true);
      P.l(7, 14.4, 17, 14.4, 'y', 1.3, true).d(11, 13.6, 'y', 2, 2);
    }, { a: '#3ea870' }, fxGlint([[1, 2], [14, 1]], '#fff6b0', true)],

    hanyi: [(P) => {
      // 寒衣刀穗：冰藍霜白編織長刀穗＋銀珠鈴
      P.e(12, 5.4, 3, 2.6, 'w').e(12, 5.4, 1.2, 1, '.');
      P.e(12, 10.4, 2.8, 2.6, 'a').d(10.8, 9.2, 'w', 1.4, 1.4);
      P.l(10, 12.6, 7.4, 21.6, 'a', 1.8).l(12, 12.6, 12, 22, 'w', 1.8).l(14, 12.6, 16.6, 21.6, 'a', 1.8);
    }, { a: '#74c4ec' }, fxGlint([[14, 2]], '#e8f8ff')],

    // ---- 32 件夥伴專屬信物（每一件對準故事與物件實貌！）----
    sig_lian: [(P) => {
      // 爹的字條香囊（v159，原本是林家主刀）：紅布香囊＋金繩，袋口露出摺好的字條
      P.r(13, 3.2, 3.6, 5.4, 'w').l(13.6, 4.6, 15.8, 4.6, 'k', 0.8, true);
      P.e(12, 2.8, 2.2, 1.8, 'y').e(12, 2.8, 1, 0.8, '.');
      P.r(8.4, 6.4, 7.2, 3, 'a').e(12, 14, 6.6, 6.6, 'a');
      P.l(8, 8, 16, 8, 'y', 1.3, true);
      P.e(12, 14.4, 2.6, 2, 'p', true).d(11.2, 13.6, 'y', 1.6, 1.6);
      P.l(12, 20, 12, 21.8, 'y', 1.6);
    }, { a: '#c8443a' }],

    sig_mo: [(P) => {
      // 青石帳本：青灰線裝古帳冊＋白籤條！
      P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'A');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'w', 1.6, 1);
      P.r(12.4, 5.4, 4.4, 9.6, 'w', true).l(14.6, 6.8, 14.6, 13.6, 'k', 0.9, true);
    }, { a: '#58788a' }],

    sig_miao: [(P) => {
      // 老桃核護符：雕紋紅褐老桃核＋紅繩結！
      P.l(12, 2, 12, 6, 'r', 1.4).e(12, 5.4, 2.4, 1.6, 'r');
      P.e(12, 13.4, 5.6, 7.4, 'a').t(8.4, 8, 15.6, 8, 12, 5, 'a');
      P.l(12, 7.4, 12, 19, 'N', 1, true).l(9, 11, 15, 13.6, 'N', 0.8, true).l(15, 11, 9, 14.6, 'N', 0.8, true);
    }, { a: '#9e5034' }],

    sig_shan: [(P) => {
      // 平安旗角：繫成腕帶的皮環＋斜垂磨破的朱紅錦邊鏢旗角
      P.e(12, 16.4, 7.6, 4.4, 'n').e(12, 16.4, 5.2, 2.4, '.');
      poly(P, [[4.6, 3.6], [20.2, 6.2], [17.4, 11.4], [14.6, 12.6], [13.2, 16], [8.8, 16.6]], 'a');
      P.l(5.4, 4.6, 19, 6.8, 'y', 1.2, true).l(5.4, 4.6, 9.2, 15.6, 'y', 1.1, true);
      P.l(10.6, 7.2, 14.4, 7.8, 'w', 1.1, true).l(12.2, 7.4, 11.8, 11.4, 'w', 1.1, true).l(9.6, 10.6, 13.8, 11.2, 'w', 1, true);
      P.d(17.4, 9.4, 'R', 1.6, 1.4).d(14.8, 12.4, 'R', 1.6, 1.4);
    }, { a: '#d43c2c' }],

    sig_moyu: [(P) => P.dots(['.ww..........ww.', '.wkk........kkw.', '..wkk......kkw..', '..nwnn....nnwn..', '..nnwnn..nnwnN..', '...nwwnn.nwnNN..', '...NnnwnnwnnN...', '....NnwnnwnN....', '.....NnwwnN.....', '......rrrr......', '.....RryyrR.....', '.....c.rr.c.....', '....c..rR..c....', '.......R........'], 0, 1), { w: '#f4ead8', k: '#3a2a2c', n: '#94603c', N: '#5c3822', r: '#c8402c', R: '#8c2418', y: '#f0c048', c: '#4cb8b0' }],   // 鷹羽髮飾：兩根鷹羽交叉，中間用紅繩綁住

    sig_aniu: [(P) => {
      // 娘縫的墊肩：靛藍補丁厚實布墊肩＋細密白針線
      P.e(12, 13.6, 9.2, 6.6, 'a').r(3, 15.4, 18, 5, 'a');
      P.r(12.6, 10.6, 5, 4.6, 'b', true);
      P.l(5.6, 13, 18.4, 13, 'w', 0.8, true).l(5.6, 17.4, 18.4, 17.4, 'w', 0.8, true);
    }, { a: '#466a9e', b: '#c49658' }],

    sig_hongxiao: [(P) => P.dots(['....RRR...RRR...', '...hkkkR.hkkkR..', '..hhkkkR.hkkkrR.', '..hkkkkR.hkkkkR.', '..hkkkkR.hkkkkR.', '..hrkkrR.hrkkrR.', '..hrrrrR.hrrrrR.', '..hryyrR.hrrrrR.', '..hryyrR.hrppsR.', '..hrrrrR.hspprR.', '...hrrR...hprR..', '...hrR....hrR...', '....w......w....'], 0, 1), { r: '#e0486c', R: '#a82c50', h: '#f88ca4', y: '#f0c850', w: '#fff0e4', k: '#6a1c3c', p: '#f8c8b0', s: '#8c4860' }],   // 舊舞鞋：一雙紅緞繡花鞋，右腳的鞋尖補過

    sig_xiaoqi: [(P) => {
      // 第七枚銅板：磨得發亮的舊銅板（方孔錢！）
      P.e(12, 12, 8.6, 8.6, 'a').e(12, 12, 6.6, 6.6, 'b', true).r(9.8, 9.8, 4.4, 4.4, '.');
      P.d(7, 7, 'e', 2, 1.6).d(15.4, 15.4, 'g', 1.6, 1.4); // 微微銅綠
    }, { a: '#c69444', b: '#9e6c28' }],

    sig_qiushui: [(P) => {
      // 下游的河燈：水波上發光的粉白蓮花河燈！
      P.e(12, 19.6, 9.4, 2.6, 'u');
      P.t(12, 17.6, 3.6, 11.6, 9.4, 11.6, 'p').t(12, 17.6, 20.4, 11.6, 14.6, 11.6, 'p');
      P.t(12, 17.6, 6.6, 8, 12, 11, 'w').t(12, 17.6, 17.4, 8, 12, 11, 'w');
      P.flame(12, 13.6, 5.4, 8, 'w', 'y');
    }, {}, fxGlint([[14, 2]], '#fff4a8')],

    sig_laohuai: [(P) => {
      // 接枝麻繩：編織老麻手繩＋繩結上綁著抽芽的翠綠嫩枝
      P.e(10.6, 13.4, 7.6, 6.4, 'a').e(10.6, 13.4, 4.6, 3.6, '.');
      for (const [x, y] of [[3.8, 11.4], [6.4, 8.2], [10.6, 7.2], [14.6, 8.2], [17, 11.6], [14, 18.6], [8.2, 18.8], [4.4, 16]]) P.d(x, y, 'A', 1.3, 1.2);
      P.e(16.6, 17, 2.4, 2.2, 'n').l(17.6, 18.8, 19.6, 22, 'a', 1.4).l(15.6, 19, 15.8, 22.2, 'a', 1.4);
      P.l(16.6, 15.8, 19.4, 8.6, 'n', 1.4);
      leaf(P, 18.4, 11, 22.6, 7.4, 2, 'g'); leaf(P, 18, 12.2, 14.4, 9.4, 1.8, 'g');
      P.d(20.4, 8.4, 'e', 1.2, 1.2);
    }, { a: '#cca668' }],

    sig_qing: [(P) => P.dots(['...........hnn..', '..........hnnN..', '.........hnnN...', '........hnnN....', '...N...hnnN.....', '...NN.hnnN......', '....NNnnN.......', '.....NNN........', '....NNnNN.......', '..yyN...N.......', '..yyy...........', '.bccCC..........', '.bcbcC..........', '.b.c.C..........'], 0, 1), { h: '#f0c890', n: '#c89058', N: '#8a5a30', y: '#f0c048', b: '#a4e4f0', c: '#54b0c8', C: '#2c7494' }],   // 山門木劍穗：一把小木劍，劍柄垂著水色的穗子

    sig_tie: [(P) => {
      // 爹的皮護腕：立體弧面筒狀厚皮護腕＋深色內裡開口＋雙道鐵釦皮帶＋暗焦火痕
      P.e(12, 6.2, 6.6, 2.4, 'N').e(12, 6.2, 4.6, 1.2, 'k', true);
      poly(P, [[5.4, 6.2], [18.6, 6.2], [19.8, 18.8], [4.2, 18.8]], 'a');
      P.e(12, 18.8, 7.8, 2.2, 'a');
      P.r(4.8, 9.6, 14.4, 2.2, 'N').r(4.4, 14.2, 15.2, 2.2, 'N');
      P.r(13.8, 9, 3.6, 3.4, 'm').r(14.2, 13.6, 3.6, 3.4, 'm');
      P.d(14.8, 10, 'k', 1.4, 1.4).d(15.2, 14.6, 'k', 1.4, 1.4);
      P.d(8, 12.6, 'k', 2, 1.4).d(7.4, 16.8, 'F', 2, 1.2);
    }, { a: '#966036' }],

    sig_xuan: [(P) => {
      // 三清舊鈴：古樸三叉柄青銅法鈴
      P.l(12, 7, 12, 2.4, 'y', 1.6).l(9.4, 4.4, 14.6, 4.4, 'y', 1.4).r(9.4, 2.8, 1.6, 3, 'y').r(13, 2.8, 1.6, 3, 'y');
      P.e(12, 13, 6.4, 5.4, 'a').r(5.6, 13, 12.8, 5, 'a').r(4.4, 17.4, 15.2, 2, 'y');
      P.e(12, 20.6, 1.8, 1.6, 'y').d(8.4, 11.4, 'w', 1.6, 2.4);
    }, { a: '#8e9e74' }],

    sig_jinling: [(P) => {
      // 金鼎小糖模：雕花梨木餅模＋金色元寶／鼎紋凹槽
      P.r(3.4, 7, 15.2, 11.6, 'a').r(18, 11, 3.8, 3.6, 'n');
      P.e(11, 12.8, 5.4, 4, 'N', true);
      P.e(11, 13.4, 3.6, 2.2, 'y', true).d(10, 10.6, 'e', 2, 1.6);
    }, { a: '#b8763c' }],

    sig_shenyan: [(P) => {
      // 舊捕快腰牌：烏木包銅衙門腰牌＋紅穗
      P.l(12, 2, 12, 5, 'r', 1.2);
      P.r(6.6, 4.6, 10.8, 14.4, 'a').r(8, 6, 8, 11.6, 'N', true);
      P.l(10, 8.6, 14, 8.6, 'y', 1.2, true).l(12, 8.6, 12, 15.6, 'y', 1.3, true).l(9.6, 12.4, 14.4, 12.4, 'y', 1.1, true);
      P.l(12, 19, 12, 22.4, 'r', 1.8);
    }, { a: '#c69442' }],

    sig_ruyan: [(P) => {
      // 烏木醒木：烏亮拋光說書驚堂木＋金嵌紋
      poly(P, [[4, 11.4], [15.4, 6.4], [20.4, 9.6], [9, 14.6]], 'a');
      poly(P, [[4, 11.4], [9, 14.6], [9, 19.6], [4, 16.4]], 'k');
      poly(P, [[9, 14.6], [20.4, 9.6], [20.4, 14.6], [9, 19.6]], 'A');
      P.l(7, 11, 16, 7.6, 'y', 1, true);
    }, { a: '#463c48' }],

    sig_aishan: [(P) => {
      // 頭駝的銅鈴：圓胖大漠銅駝鈴＋紅毛繩帶！
      P.r(8.4, 3, 7.2, 3.4, 'r');
      P.e(12, 13.6, 7.6, 7.2, 'a').l(5.4, 14.4, 18.6, 14.4, 'A', 1.4, true);
      P.r(10.6, 17, 2.8, 3.6, 'k', true).d(8.4, 9.4, 'e', 2.2, 2);
    }, { a: '#dca036' }],

    sig_baizhi: [(P) => {
      // 師父的藥箱：分層木製行醫藥箱＋銅扣＋嫩藥草！
      arc(P, 12, 7.6, 4.4, PI, 2 * PI, 'y', 1.5);
      P.r(3.6, 7.6, 16.8, 13, 'a').r(3.6, 7.6, 16.8, 3.4, 'b');
      P.l(4, 14.4, 20, 14.4, 'N', 1, true).r(10.6, 9.6, 2.8, 3, 'y');
      leaf(P, 16, 7.6, 19.6, 3.6, 1.8, 'g');
    }, { a: '#9e6234', b: '#784422' }],

    sig_sunpo: [(P) => {
      // 四十年老茶餅：深褐圓形普洱老茶餅＋左半古宣紙包封！
      P.e(12, 12.6, 8.4, 8, 'a').e(12, 12.6, 6.2, 5.8, 'A', true);
      recolor(P, 'W', (x, y) => x < 12, true);
      P.l(12, 4.8, 12, 20.4, 'n', 0.9, true);
      P.d(6.8, 10.6, 'r', 2.4, 3.6).d(14.4, 11.4, 'n', 2, 2);
    }, { a: '#5c3822' }],

    sig_jiu: [(P) => {
      // 第九尾的絨毛：雪白粉暈蓬鬆狐尾絨毛＋仙光
      P.t(4, 20.6, 9.4, 8.4, 13.6, 19.4, 'w');
      P.e(12.6, 10, 5.8, 6.2, 'w').t(12, 3.6, 20.4, 3, 16.4, 10.4, 'p');
      P.e(16.4, 5.6, 3, 2.6, 'p').d(10, 8.6, 'w', 2.4, 2.4);
    }, {}, fxGlint([[2, 3], [14, 2]], '#ffe4f0', true)],

    sig_haire: [(P) => {
      // 守燈名冊：藏青線裝名冊＋封面暖金小燈紋
      P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'A');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'y', 1.6, 1);
      P.e(13.6, 11, 3.2, 3.6, 'y', true).d(12.8, 9.8, 'e', 1.6, 1.8);
    }, { a: '#2e467c' }],

    sig_mohui: [(P) => {
      // 合璧古鏡：青玉與粉金雙半合璧圓鏡＋亮光接縫！
      P.l(12, 17.6, 12, 22.4, 'n', 2.2);
      P.e(12, 10.6, 7.6, 7.6, 'y').e(12, 10.6, 5.6, 5.6, 'c', true);
      recolor(P, 'p', (x, y, q) => x >= 12 && q.L === 'c', true);
      P.l(12, 3.6, 12, 17.6, 'e', 1.1, true);
    }, { a: '#e6b842' }, fxGlint([[14, 2]], '#fff8c8')],

    sig_tiangu: [(P) => {
      // 起沙銅勺：紅銅手打糖勺＋溫潤光澤
      P.l(11, 13.6, 20.6, 3.6, 'a', 2);
      P.e(7.6, 16.6, 5.2, 4.2, 'a').e(7.4, 16.2, 3.2, 2.4, 'y', true);
      P.d(5.4, 14.6, 'w', 1.6, 1.2);
    }, { a: '#d47438' }],

    sig_hailao: [(P) => {
      // 破浪號舵輪：八輻沉木航海大舵輪＋銅軸
      P.e(12, 12, 7.2, 7.2, 'a').e(12, 12, 4.6, 4.6, '.');
      for (let i = 0; i < 8; i++) {
        const ang = i * PI / 4;
        P.l(12, 12, 12 + Math.cos(ang) * 9.8, 12 + Math.sin(ang) * 9.8, 'a', 1.6);
      }
      P.e(12, 12, 2.8, 2.8, 'y').d(11.2, 11.2, 'e', 1.4, 1.4);
    }, { a: '#96562a' }],

    sig_zhongwan: [(P) => {
      // 歲暮鐘繩（v159，原本是歲暮鐘杵）：掛小鐘的紅繩剪下一段，打成結，下面垂著金穗
      P.l(12, 1.6, 12, 5.4, 'a', 1.6);
      poly(P, [[12, 4.6], [18, 10.6], [12, 16.6], [6, 10.6]], 'a');
      poly(P, [[12, 7.4], [15.2, 10.6], [12, 13.8], [8.8, 10.6]], 'A');
      P.l(9, 7.6, 15, 13.6, 'h', 1, true).l(15, 7.6, 9, 13.6, 'h', 1, true);
      P.e(12, 18.4, 1.8, 1.6, 'y');
      P.l(10.8, 19.2, 10, 21.6, 'y', 1.2).l(12, 19.4, 12, 22, 'y', 1.2).l(13.2, 19.2, 14, 21.6, 'y', 1.2);
    }, { a: '#d23a3a' }],

    sig_yan: [(P) => {
      // 第二只茶杯：雅致白玉青瓷茶盞＋金繕紋＋清茶熱氣
      P.e(12, 10, 7.4, 2.4, 'g');
      poly(P, [[4.6, 10], [19.4, 10], [16.8, 19], [7.2, 19]], 'w');
      P.r(8.6, 18.8, 6.8, 2.2, 'W');
      P.l(13.4, 10.6, 12, 14.6, 'y', 0.9, true).l(12, 14.6, 14, 18, 'y', 0.9, true); // 金繕
      P.l(9.4, 7, 9, 3.4, 'w', 0.8).l(14.6, 6.6, 15, 3, 'w', 0.8);
    }, {}],

    sig_yaoguang: [(P) => {
      // 人間七味匣：朱紅鎏金八角七味寶匣（七色香料點綴！）
      poly(P, [[6.4, 4.6], [17.6, 4.6], [21, 9.6], [21, 15.4], [17.6, 20.4], [6.4, 20.4], [3, 15.4], [3, 9.6]], 'a');
      poly(P, [[7.6, 6.4], [16.4, 6.4], [19, 10.4], [19, 14.6], [16.4, 18.6], [7.6, 18.6], [5, 14.6], [5, 10.4]], 'y', true);
      for (const [x, y, L] of [[11.2, 11.6, 'r'], [8, 9, 'g'], [14.4, 9, 'u'], [7.4, 13.6, 'f'], [15, 13.6, 'v'], [11.2, 7.6, 'w'], [11.2, 15.6, 'p']]) {
        P.d(x, y, L, 2, 2);
      }
    }, { a: '#c42e28' }],

    sig_xiefu: [(P) => {
      // 第一千零一頁：微捲發光的古宣單頁＋行書墨跡＋紅朱印！
      poly(P, [[5, 3], [18.4, 3.6], [19.6, 21], [4.6, 20.4]], 'w');
      for (const x of [8, 11.4, 14.8]) P.l(x, 6, x, 17, 'k', 0.9, true);
      P.d(6.6, 16, 'r', 2.4, 2.4).d(16.6, 4.4, 'y', 1.8, 1.8);
    }, {}],

    sig_lubu: [(P) => {
      // 赤兔鞍韉：朱紅鎏金戰馬鞍韉＋金馬鐙！
      P.r(4.4, 12.4, 15.2, 6.4, 'a').r(5.4, 16.6, 13.2, 2, 'y');
      P.e(12, 11.6, 7.6, 3.6, 'n').t(4.4, 12, 6.6, 5.4, 9.6, 11.6, 'y').t(19.6, 12, 17.4, 5.4, 14.4, 11.6, 'y');
      P.l(12, 15.6, 12, 20.4, 'y', 1.2).r(10.4, 19.6, 3.2, 2.2, 'y');
    }, { a: '#d42c24' }],

    sig_guqu: [(P) => {
      // 第四根弦：盤繞發光的金絲古琴弦＋碧玉結！
      P.e(12, 12, 7.8, 7.4, 'y').e(12, 12, 5.6, 5.2, '.');
      P.e(12, 12, 4.8, 4.4, 'e').e(12, 12, 3, 2.6, '.');
      P.e(12, 19, 2.8, 2.4, 'c').d(11.2, 18.2, 'w', 1.4, 1.4);
    }, {}],

    sig_huiming: [(P) => {
      // 千家舊缽：沉穩紫銅僧缽（圓口厚身＋暖金佛光！）
      P.e(12, 13.4, 8.6, 7.4, 'a').r(0, 0, 24, 9.4, '.');
      P.e(12, 9.4, 8.4, 2.6, 'y').e(12, 9.4, 6.4, 1.4, 'N', true);
      P.d(7.4, 13, 'e', 2, 1.6);
    }, { a: '#965632' }, fxGlint([[14, 2]], '#ffe898')],

    sig_xueshou: [(P) => P.dots(['.....WWWWWX.....', '.....wwwwWX.....', '....wwwwwwWX....', '...wwwwwwwWWX...', '..wwbbbbbbbbWX..', '..wwwwwwwwwwWX..', '.wwwwwwwwwwwWWX.', '.XbbbbbbbbbbbbX.', '...ppppppppp....', '...pkkpkkkpP....', '...pppppppppP...', '....pkkkpkkpP...', '....pppppppppP..', '.....PPPPPPPPP..'], 0, 1), { W: '#dce0e8', X: '#a8b0c0', w: '#ffffff', b: '#5c94d8', p: '#fbe8b4', k: '#6c4830', P: '#d8b470' }],   // 碗底的字條：倒扣的碗底下壓著一張字條
  });
})();

// ============================================================
//  三、客棧道具（47 件獨立仙俠造型，色澤與造型一一對準名稱）
// ============================================================
(function () {
  const { PI, poly, arc, leaf, fan, fxGlint, fxSteam, TOOL } = Icon51;

  Object.assign(TOOL, {
    // ---- 掌勺（18 件）----
    apron: [(P) => P.dots(['....yy....yy....', '....y......y....', '.....y....y.....', '.....hrrrrR.....', '.....ryyyyR.....', '.....hrrrrR.....', '.yyyhrrrrrrRyyy.', '...hrrrrrrrrR...', '...hryyyyyyrR...', '...hryRRRRyrR...', '...hryRRRRyrR...', '...rrryyyyrrR...', '...rrrrrrrrRR...', '...yYyYyYyYyY...'], 0, 1), { y: '#ffd058', h: '#f48c74', r: '#dc4434', R: '#9c241c', Y: '#c8841c' }],   // 錦繡圍裙：紅布圍裙，金色的綁帶，胸前有口袋

    steelknife: [(P) => {
      // 精鋼菜刀：明銀亮鋼方菜刀＋原木柄
      P.r(3.6, 6, 13.2, 10.6, 'a').l(4, 15.4, 16.4, 15.4, 'w', 1.4, true);
      P.r(16.6, 6.8, 4.8, 3.2, 'n').d(5.6, 8, 'k', 1.5, 1.5).d(10, 8.4, 'w', 3, 1.2);
    }, { a: '#c6d2df' }],

    ironknife: [(P) => {
      // 玄鐵菜刀：沉重烏鐵重刃＋黃銅刀背＋鋒白冷刃
      P.r(3.4, 5.4, 13.6, 11.4, 'a').r(3.4, 5.4, 13.6, 2.2, 'y');
      P.l(3.8, 15.8, 16.6, 15.8, 'w', 1.5, true);
      P.r(16.8, 6.4, 4.8, 3.4, 'k').d(18, 7.2, 'y', 1.4, 1.6);
    }, { a: '#4c5466' }],

    meteorknife: [(P) => {
      // 隕鐵菜刀：星藍鍛紋天外隕鐵切刀＋赤金火紋
      poly(P, [[3.4, 6.6], [16.8, 5], [16.8, 16.6], [3.4, 15.6]], 'a');
      P.l(4, 14.8, 16.4, 15.6, 'c', 1.4, true).l(6, 9, 13.6, 11.4, 'f', 1.1, true);
      P.r(16.8, 6.4, 4.8, 3.2, 'N').d(13.6, 7.6, 'e', 1.6, 1.6);
    }, { a: '#42527c' }, fxGlint([[14, 2]], '#ffe088')],

    claypot: [(P) => {
      // 紫砂燉盅：圓潤紫砂帶蓋燉盅＋雙耳＋熱氣
      P.r(2, 11.6, 2.6, 2.6, 'A').r(19.4, 11.6, 2.6, 2.6, 'A');
      P.e(12, 15.4, 8, 6, 'a').e(12, 10.6, 7.4, 2.8, 'b');
      P.e(12, 7.4, 2.2, 1.8, 'b').l(5.4, 14.4, 18.6, 14.4, 'y', 1, true);
    }, { a: '#8c4a3c', b: '#a85e4c' }, fxSteam([6, 10])],

    jadeboard: [(P) => {
      // 寒玉砧板：端正圓角厚冰玉砧板＋提手孔＋清冽霜光
      P.r(3.6, 6.6, 16.8, 12.6, 'a').r(3.6, 16.6, 16.8, 2.8, 'b');
      P.r(9.4, 3.6, 5.2, 3.4, 'a').r(10.8, 4.6, 2.4, 1.6, '.');
      P.l(6, 9.6, 13.6, 9.6, 'w', 1.2, true).d(15.6, 12.6, 'w', 2, 1.6);
    }, { a: '#9ee2ea', b: '#52a4ba' }, fxGlint([[14, 2]], '#e8ffff')],

    jadesteamer: [(P) => {
      // 青玉蒸籠：雙層碧玉竹蒸籠＋圓蓋＋白蒸氣
      P.r(4, 13.6, 16, 6.8, 'a').r(4, 8.6, 16, 5.2, 'b');
      P.e(12, 8.6, 8, 2.6, 'a').d(10.8, 6.2, 'y', 2.4, 1.6);
      P.l(4.4, 13.6, 19.6, 13.6, 'G', 1.1, true).l(4.4, 17.4, 19.6, 17.4, 'G', 1, true);
    }, { a: '#58b48a', b: '#78cca0' }, fxSteam([5, 10])],

    firestove: [(P) => {
      // 風火爐：紅磚灶爐＋熊熊橘紅旺火＋銅灶口
      P.r(4.4, 9.4, 15.2, 11.8, 'a').r(3.4, 7.6, 17.2, 2.6, 'b');
      P.e(12, 17.4, 4.4, 3.8, 'k');
      P.flame(12, 20, 6.4, 8, 'e', 'f');
      P.flame(12, 8.4, 8.6, 7, 'y', 'r');
    }, { a: '#9e543a', b: '#6e3826' }],

    firecore: [(P) => {
      // 赤炎火心爐：古銅八角丹火神爐＋赤金熔岩火心！
      P.r(6.6, 18.6, 2.4, 3.2, 'b').r(15, 18.6, 2.4, 3.2, 'b');
      P.e(12, 13.6, 8, 6.4, 'a').r(5, 8, 14, 2.6, 'y');
      P.e(12, 14, 4.2, 3.6, 'r', true).e(12, 14, 2.4, 2, 'e', true);
      P.flame(12, 8.6, 9, 7.4, 'e', 'f');
    }, { a: '#543e48', b: '#382830' }, fxGlint([[1, 2], [14, 2]], '#ffe888', true)],

    purplewok: [(P) => {
      // 紫金鍋：高貴紫金光澤炒鍋＋金邊＋長木柄！
      P.e(10.6, 12.6, 8, 6.2, 'a').r(2, 5.4, 17, 6.8, '.');
      P.e(10.6, 12.2, 8, 2.2, 'y').e(10.6, 12.2, 6, 1.2, 'A', true);
      P.l(18, 12.4, 22.4, 9.6, 'y', 2);
      P.d(6.4, 14.6, 'p', 2.4, 1.4);
    }, { a: '#7c48a8' }, fxGlint([[14, 2]], '#f0d8ff')],

    tiewok: [(P) => {
      // 百煉鐵鍋：精鍛雙耳烏黑大鐵鍋＋雪白金屬光澤
      P.e(3.2, 11.4, 2, 1.8, 'm').e(20.8, 11.4, 2, 1.8, 'm');
      P.e(12, 13, 8.6, 6.6, 'a').r(2.4, 5.6, 19.2, 7, '.');
      P.e(12, 12.6, 8.6, 2.4, 'm').e(12, 12.6, 6.6, 1.4, 'k', true);
      P.d(7, 15.6, 'w', 3, 1.4);
    }, { a: '#444c5a' }],

    spicebox: [(P) => {
      // 百味調料盒：四格敞開木質調料盒（紅黃綠白四味！）
      P.r(3.4, 5.4, 17.2, 14.6, 'a');
      P.r(5.4, 7.4, 5.6, 4.6, 'r', true).r(13, 7.4, 5.6, 4.6, 'y', true);
      P.r(5.4, 13.6, 5.6, 4.6, 'g', true).r(13, 13.6, 5.6, 4.6, 'w', true);
    }, { a: '#a66634' }],

    cooknote: [(P) => {
      // 廚神筆記：溫潤宣紙線裝食譜筆記＋毛筆
      P.r(3.6, 3.6, 13.6, 17.4, 'a').r(3.6, 3.6, 3, 17.4, 'n');
      P.r(9.4, 6, 5.4, 8.6, 'w', true).l(12, 7.4, 12, 13, 'r', 1.1, true);
      P.l(20.6, 4.4, 14.4, 18.6, 'n', 1.8).t(14, 18, 15.6, 19.4, 12.6, 22, 'k');
    }, { a: '#dfc07c' }],

    jadeslip: [(P) => {
      // 傳功玉簡：翠綠發光仙家玉簡＋金色秘文！
      P.r(7.6, 2.4, 8.8, 19.2, 'a').e(12, 2.6, 4.4, 1.4, 'h').e(12, 21.4, 4.4, 1.4, 'A');
      for (const y of [6, 9.6, 13.2, 16.8]) P.l(9.6, y, 14.4, y, 'e', 1.2, true);
    }, { a: '#42c494' }, fxGlint([[1, 2], [14, 1]], '#d4fff0', true)],

    ladle: [(P) => {
      // 九轉玲瓏勺：鎏金鑲玉長柄仙勺＋祥雲光點
      P.l(10.6, 13.6, 20.4, 3.6, 'y', 2.2).d(19.6, 2.4, 'c', 2.2, 2.2);
      P.e(7.4, 16.4, 5.4, 4.4, 'y').e(7.2, 16, 3.4, 2.4, 'e', true);
      P.d(5.2, 14.4, 'w', 1.6, 1.4);
    }, {}, fxGlint([[1, 2], [14, 1]], '#fff6a8', true)],

    generalsaber: [(P) => {
      // 將軍佩刀：大將金柄寬彎戰刀＋朱紅刀穗
      poly(P, [[7.4, 16], [19, 3], [22, 7.4], [12, 17]], 'a');
      P.l(9, 14.6, 19.4, 4.2, 'w', 0.9, true);
      P.l(5.4, 13.4, 10.6, 18.6, 'y', 2.2).l(3.4, 20.6, 7.4, 16.6, 'r', 2.2);
      P.l(3.4, 20.6, 6.4, 22.4, 'r', 1.6);
    }, { a: '#d4dce6' }, fxGlint([[14, 2]], '#ffe888')],

    jadechop: [(P) => {
      // 食仙玉箸：一雙瑩白翠玉仙箸＋金箍筷頭＋星輝
      P.l(4.4, 20.6, 16.4, 3.4, 'a', 1.8).l(8.6, 21, 20.4, 4.4, 'a', 1.8);
      P.l(14.4, 6.2, 16.8, 2.8, 'y', 2.2).l(18.4, 7.2, 20.8, 3.8, 'y', 2.2);
    }, { a: '#b8f2dc' }, fxGlint([[1, 2], [14, 1]], '#e4fff4', true)],

    qiweigourd: [(P) => {
      // 七味葫蘆：朱漆金彩大葫蘆＋腰繫七色珠！
      P.e(12, 16, 6.6, 5.6, 'a').e(12, 8.4, 4.2, 3.8, 'a');
      P.d(11, 2.8, 'n', 2, 2.4).r(8.6, 11, 6.8, 2, 'y');
      P.d(8, 15, 'g', 1.6, 1.6).d(11.2, 16, 'e', 1.6, 1.6).d(14.4, 15, 'c', 1.6, 1.6);
      P.d(8.6, 7.4, 'w', 1.6, 1.8);
    }, { a: '#d8422c' }, fxGlint([[14, 2]], '#fff4a8')],

    // ---- 跑堂（8 件）----
    clothshoes: [(P) => {
      // 千層布鞋：翹頭布鞋造型（清晰圓口＋厚層白底）
      P.e(12, 15.4, 8.6, 4.6, 'a').t(15.6, 13, 21.4, 11.4, 20.4, 17.4, 'a');
      P.e(9, 12.4, 4.2, 2.4, 'n', true);
      P.r(4, 18, 16, 2.8, 'w').l(4.4, 19.6, 19.6, 19.6, 'W', 0.8, true);
    }, { a: '#363844' }],

    windboots: [(P) => {
      // 踏風靴：青翠疾風短靴＋側翼青風紋
      P.r(7.4, 4.4, 6.2, 11.4, 'a').r(7.4, 14, 12.6, 5, 'a').r(7, 18.4, 13.4, 2, 'w');
      P.r(7.4, 4.4, 6.2, 2, 'y');
      P.l(2.4, 10, 6.4, 10, 'c', 1.4).l(3.4, 13.6, 6.4, 13.6, 'c', 1.3);
    }, { a: '#3a9c84' }],

    cloudboots: [(P) => {
      // 流雲履：白玉鎏金仙靴踏祥雲！
      P.e(12, 20.6, 9, 2.2, 'c');
      P.r(7.4, 3.6, 6.4, 11.4, 'w').r(7.4, 13.4, 12.6, 5, 'w').r(7, 17.6, 13.4, 2, 'y');
      P.r(7.4, 3.6, 6.4, 2.2, 'y').d(15, 8.4, 'c', 3.4, 2);
    }, {}, fxGlint([[14, 2]], '#e0f8ff')],

    towel: [(P) => P.dots(['.nnnnnnnnnnnnnN.', '...wwwwwwwwwW...', '...wwwwwwwwwW...', '...wwwwwwwwwW...', '...wwwwwwwwwW...', '...bbbbbbbbbB...', '...wwwwwwwwwW...', '...bbbbbbbbbB...', '...wwwwwwwwwWW..', '...wwwwwwwwwWW..', '...wWWWWWWWWWX..', '...w.w.w.w.wwW..', '...........bbB..', '...........wwX..'], 0, 1), { n: '#a8703c', N: '#6c4420', w: '#ffffff', W: '#ccd8e8', b: '#5ca8e8', B: '#3470b0', X: '#94a4c0' }],   // 雪白汗巾：搭在竿子上的汗巾，兩道藍邊

    lacquertray: [(P) => {
      // 漆木托盤：扁平寬口朱漆長方托盤＋黑金邊框
      poly(P, [[2.4, 11.6], [21.6, 11.6], [19.4, 18.6], [4.6, 18.6]], 'k');
      poly(P, [[4, 12.6], [20, 12.6], [18.4, 17.2], [5.6, 17.2]], 'a', true);
      P.r(2.4, 10.2, 2.6, 2.2, 'y').r(19, 10.2, 2.6, 2.2, 'y');
      P.l(6.4, 14.4, 17.6, 14.4, 'y', 1, true);
    }, { a: '#c63228' }],

    jadetray: [(P) => {
      // 白玉托盤：盈潤圓形白玉大托盤＋金邊雕紋
      P.e(12, 13, 9.6, 6.6, 'w').e(12, 12.4, 7.4, 4.8, 'y', true).e(12, 12.4, 6.2, 3.8, 'c', true);
      P.d(7.4, 10.4, 'w', 2.4, 1.4);
    }, {}, fxGlint([[14, 2]], '#ffffff')],

    waiterverse: [(P) => {
      // 跑堂口訣：竹片編綴的青綠竹簡小卷！
      for (let i = 0; i < 4; i++) P.r(4.6 + i * 3.8, 4.4, 3.2, 15.2, 'a');
      P.l(4.2, 8.4, 19.8, 8.4, 'r', 1.3, true).l(4.2, 15.6, 19.8, 15.6, 'r', 1.3, true);
    }, { a: '#b8c474' }],

    qingtassel: [(P) => {
      // 青嵐劍穗：翡翠碧青盤長結＋飄逸雙穗＋玉珠
      P.e(12, 5, 3, 2.6, 'a').e(12, 5, 1.2, 1, '.');
      P.e(12, 10.4, 3, 2.8, 'y').d(11, 9.4, 'w', 1.4, 1.4);
      P.l(10, 13, 7.6, 21.6, 'a', 1.8).l(12, 13, 12, 22, 'c', 1.8).l(14, 13, 16.4, 21.6, 'a', 1.8);
    }, { a: '#42b890' }, fxGlint([[14, 2]], '#d4fff0')],

    // ---- 櫃檯（9 件）----
    abacus: [(P) => {
      // 紫檀算盤：深紅紫檀木算盤＋暖金木珠＋銅角包邊！
      P.r(2.6, 5, 18.8, 14, 'a').r(4.6, 7, 14.8, 10, 'N', true);
      P.l(4.6, 11.4, 19.4, 11.4, 'y', 1.3, true);
      for (let i = 0; i < 4; i++) {
        const x = 6.2 + i * 3.4;
        P.d(x, 8.2, 'f', 2, 1.8).d(x, 13.4 + (i % 2) * 1.4, 'y', 2, 1.8);
      }
      P.d(2.6, 5, 'y', 1.6, 1.6).d(19.8, 5, 'y', 1.6, 1.6);
    }, { a: '#6e2824' }],

    bell: [(P) => {
      // 迎客銅鈴：亮黃銅迎客掛鈴＋紅綢鈴繩
      P.l(12, 1.8, 12, 5.4, 'r', 1.8);
      P.e(12, 11.4, 6.4, 5.6, 'a').r(5.6, 11.4, 12.8, 5.4, 'a').r(4.4, 16.4, 15.2, 2, 'y');
      P.e(12, 19.6, 2, 1.8, 'n').d(8.4, 9.6, 'w', 1.6, 2.4);
    }, { a: '#e2a834' }],

    foxbell: [(P) => {
      // 青丘狐仙鈴：銀白帶狐耳的金鈴＋粉紅仙穗！
      P.t(6.4, 8.4, 7.6, 2.4, 11, 7.4, 'w').t(17.6, 8.4, 16.4, 2.4, 13, 7.4, 'w');
      P.e(12, 12.6, 6.6, 5.6, 'w').r(6, 16.6, 12, 2, 'y');
      P.d(9, 11.4, 'r', 1.6, 1.4).d(13.4, 11.4, 'r', 1.6, 1.4);
      P.l(12, 18.4, 12, 22.4, 'p', 2);
    }, {}, fxGlint([[1, 2], [14, 1]], '#ffe0f0', true)],

    guestbook: [(P) => {
      // 燙金帳冊：朱紅錦面厚帳冊＋燙金封面題字！
      P.r(4.4, 3, 15.2, 18, 'a').r(4.4, 3, 3.2, 18, 'y');
      P.r(10.6, 5.4, 6, 10.6, 'y', true).r(11.6, 6.4, 4, 8.6, 'R', true);
      P.l(13.6, 7.6, 13.6, 13.6, 'e', 1.1, true);
    }, { a: '#b82828' }],

    oldledger: [(P) => {
      // 老掌櫃帳本：泛黃牛皮線裝舊帳本＋紅書籤
      P.r(4.6, 3.4, 14.8, 17.6, 'a').r(4.6, 3.4, 3, 17.6, 'n');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'w', 1.4, 1);
      P.r(11.4, 5.6, 5.2, 9.4, 'w', true).l(14, 7, 14, 13.4, 'k', 0.9, true);
      P.r(15, 19.4, 2.2, 3, 'r');
    }, { a: '#b68c58' }],

    incense: [(P) => {
      // 沉香爐：古青銅三足圓鼎香爐＋裊裊白煙
      P.r(6.6, 18.4, 2.4, 3.2, 'A').r(15, 18.4, 2.4, 3.2, 'A');
      P.e(12, 14.6, 7.6, 5.4, 'a').r(5, 9.6, 14, 2.4, 'y');
      P.r(2.4, 10.6, 2.6, 3, 'a').r(19, 10.6, 2.6, 3, 'a');
      P.l(12, 9, 10.6, 5.4, 'w', 1).l(10.6, 5.4, 13.4, 2.4, 'w', 1);
    }, { a: '#8c6840' }],

    jadeseal: [(P) => {
      // 招財玉印：翠玉方印＋金元寶鈕＋朱紅印底！
      P.r(4.6, 11.4, 14.8, 9, 'a').r(4.6, 18.4, 14.8, 2.4, 'r');
      P.e(12, 8.4, 5.4, 3.2, 'y').e(12, 6.4, 2.8, 2, 'e');
      P.d(7, 13, 'w', 2.4, 2);
    }, { a: '#4ec484' }, fxGlint([[14, 2]], '#e4fff0')],

    // 玉骨摺扇：灑金的扇面畫著遠山和落日，翠玉扇骨
    jadefan: [(P) => fan(P, [[5, 4, 'r'], [4, 4, 'r'], [5, 3, 'r'], [4, 3, 'r'], [7, 6, 'g'], [8, 6, 'G'], [7, 7, 'G'], [8, 7, 'G'], [9, 7, 'g'], [8, 8, 'G'], [9, 8, 'G'], [9, 9, 'G'], [10, 9, 'G'], [10, 10, 'G'], [11, 10, 'g'], [10, 8, 'g'], [11, 11, 'G'], [6, 7, 'g']]), { a: '#fbeec0', b: '#dcb868', t: '#d8a83c', n: '#7cd4ac', y: '#fff0b0', r: '#d03a30', g: '#7ab69a', G: '#3e8468' }],

    monscroll: [(P) => {
      // 百妖圖譜：紫墨百妖畫軸（展開畫心見赤金妖紋！）
      P.r(4.4, 5, 15.2, 14, 'a').r(3, 3.4, 18, 2.4, 'y').r(3, 18.2, 18, 2.4, 'y');
      P.r(6.4, 6.6, 11.2, 10.8, 'k', true);
      P.e(12, 12, 4, 3.6, 'r', true).d(9.6, 10.6, 'y', 1.6, 1.4).d(13.2, 10.6, 'y', 1.6, 1.4);
    }, { a: '#68449c' }, fxGlint([[14, 2]], '#e8d0ff')],

    // ---- 雜役（7 件）----
    broom: [(P) => {
      // 竹掃帚：長竹柄金黃紮束掃帚
      P.l(19.6, 3, 10.6, 12.6, 'g', 1.8);
      P.t(11.4, 11.4, 3.4, 20.6, 15.6, 20, 'a').r(9, 11.4, 4.4, 2, 'r');
      P.l(7, 17, 6.4, 20.4, 'n', 0.9, true).l(11, 16.6, 11.4, 20.4, 'n', 0.9, true);
    }, { a: '#e2c058' }],

    rag: [(P) => {
      // 細棉抹布：摺疊米白棉布＋細緻淺棕鎖邊
      P.r(4, 7.6, 16, 11.4, 'a').r(5.4, 9, 13.2, 8.6, 'w', true);
      P.l(6.4, 11.6, 17.6, 11.6, 'b', 0.9, true).l(6.4, 15, 17.6, 15, 'b', 0.9, true);
    }, { a: '#d4b88c', b: '#b89464' }],

    bucket: [(P) => {
      // 樟木水桶：木條紋樟木水桶＋鐵箍＋滿桶清水！
      arc(P, 12, 7.4, 5.8, PI, 2 * PI, 'm', 1.4);
      poly(P, [[5, 8.4], [19, 8.4], [17, 20.6], [7, 20.6]], 'a');
      P.e(12, 8.4, 7, 2.2, 'c').e(12, 8.4, 5, 1.2, 'u', true);
      P.l(5.6, 13.4, 18.4, 13.4, 'M', 1.4, true).l(6.4, 17.6, 17.6, 17.6, 'M', 1.3, true);
    }, { a: '#b47840' }],

    duster: [(P) => {
      // 雞毛撢子：竹柄＋彩羽蓬鬆雞毛撢！
      P.l(4.4, 20.6, 12.6, 12.4, 'y', 1.8);
      P.e(14.6, 9.4, 6.2, 5.4, 'a').e(17.4, 6.4, 4.2, 3.6, 'r').e(12, 7, 3.6, 3, 'f');
      P.d(14.4, 8, 'y', 2, 1.8).d(16.6, 11, 'n', 2, 1.6);
    }, { a: '#a4542c' }],

    pole: [(P) => P.dots(['....hhhhhhhh....', '..hhnnnnnnnnNN..', '.hnNN......NNnN.', '.s..s......s..s.', '.s..s......s..s.', '.s..s......s..s.', '.ggrg......grgg.', '.bbbbb....bbbbb.', '.bBbBb....bBbBb.', '.BbBbB....BbBbB.', '.bBbBb....bBbBb.', '..BBB......BBB..'], 0, 2), { h: '#e8b878', n: '#b87c40', N: '#744820', s: '#d8c490', g: '#7cc450', r: '#e85040', b: '#d4a050', B: '#8c6024' }],   // 勤勞扁擔：扁擔兩頭各掛一個菜籃

    forgehammer: [(P) => {
      // 姜家祖傳鍛錘：方正厚重玄鐵祖傳鍛錘＋黃銅銘文帶
      P.l(4.4, 20.6, 13, 12, 'n', 2.4);
      P.r(9.6, 4.4, 11.4, 8.6, 'a').r(13.6, 4.4, 3.2, 8.6, 'y');
      P.d(10.6, 5.6, 'w', 2.2, 1.6);
    }, { a: '#4e5668' }],

    dustpearl: [(P) => {
      // 避塵珠：剔透無瑕淨白靈珠＋青白避塵光環！
      P.e(12, 12, 9.4, 9.4, 'c').e(12, 12, 7.6, 7.6, '.');
      P.e(12, 12, 6, 6, 'w').e(13, 13, 3.6, 3.6, 'c', true).d(9, 8.4, 'w', 2.2, 2.2);
    }, {}, fxGlint([[1, 2], [14, 1]], '#e0ffff', true)],

    // ---- 田園（5 件）----
    hoe: [(P) => {
      // 鐵鋤頭：傳統木柄彎鐵農鋤
      P.l(4.4, 20.6, 16.6, 5.4, 'n', 2);
      poly(P, [[13.6, 4.4], [21.6, 6.4], [19, 11], [13, 9]], 'a');
      P.l(18.6, 10, 21, 6.4, 'w', 1, true);
    }, { a: '#8c96a6' }],

    jadehoe: [(P) => {
      // 青玉鋤：翠玉晶刃仙農鋤＋紫檀木柄！
      P.l(4.4, 20.6, 16.6, 5.4, 'R', 2).d(3.4, 20.4, 'y', 1.8, 1.8);
      poly(P, [[13.4, 4.2], [21.6, 6.4], [19, 11.4], [13, 9]], 'a');
      P.l(18.6, 10, 21.2, 6.4, 'w', 1, true);
    }, { a: '#4cd096' }, fxGlint([[14, 1]], '#d8fff0')],

    scarecrow: [(P) => {
      // 稻草人：斗笠藍衫田間稻草人
      P.l(12, 8.6, 12, 21.6, 'n', 1.8).l(3.4, 12, 20.6, 12, 'n', 1.8);
      P.r(8.4, 10.6, 7.2, 7.4, 'u');
      P.e(12, 7, 3, 2.8, 'W').t(5.6, 5.6, 18.4, 5.6, 12, 1.8, 'y');
      P.d(10.6, 6.6, 'k', 1, 1).d(12.6, 6.6, 'k', 1, 1);
    }, {}],

    gourd: [(P) => {
      // 竹水瓢：剖半青竹自然水瓢＋清澈泉水！
      P.l(11.4, 13.4, 20.6, 3.6, 'a', 2.2);
      P.e(8.4, 16, 6, 4.8, 'a').e(8.4, 15.2, 4.2, 2.8, 'c', true);
      P.d(6.4, 14.4, 'w', 1.8, 1.2);
    }, { a: '#7eb852' }],

    spiritsoil: [(P) => {
      // 息壤：發光金褐仙土堆＋破土而出的碧玉靈芽！
      P.e(12, 17.6, 8.8, 4.2, 'a').t(4, 17.6, 12, 10.6, 20, 17.6, 'a');
      P.d(8.4, 15.6, 'y', 1.6, 1.6).d(14.6, 16.4, 'y', 1.6, 1.6).d(11.4, 18.4, 'e', 1.6, 1.4);
      P.l(12, 12, 12, 6.6, 'g', 1.6);
      leaf(P, 12, 8, 6.4, 4.4, 2.4, 'g'); leaf(P, 12, 7.4, 17.6, 4, 2.4, 'c');
    }, { a: '#8c5a34' }, fxGlint([[1, 2], [14, 2]], '#e4ff98', true)],

    // ---- 外出採集道具（v158，15 件專屬仙俠像素圖示）----
    g_straw: [(P) => P.dots(['.........yyyy...', '.......yyYyYyy..', '......yYyYyYyYy.', '.....yYyrryYyYD.', '.....yyr..rrYyD.', '....yYrR.r..ryD.', '....yyYrr.rrYD..', '...yYyYyrryYyD..', '..yYyYyYyYyYD...', '.yYyYyYyYyYD....', '.yyYyYyYyYD.....', '.yYyYyYyYD......', '..yyYyYDD.......', '....DDD.........'], 0, 1), { y: '#ecd084', Y: '#b88c40', r: '#c8503c', D: '#7c5824', R: '#8c2c20' }],   // 草鞋：從上面看的一隻草鞋，紅色的鞋帶

    g_basket: [(P) => {
      // 竹簍：暖黃竹編背簍＋深褐竹箍口沿與雙背帶
      arc(P, 8.4, 12, 4.4, PI * 0.65, PI * 1.45, 'n', 1.4);
      poly(P, [[6.4, 6.2], [18.8, 6.2], [16.8, 20.4], [8.4, 20.4]], 'a');
      P.e(12.6, 6.2, 6.4, 2, 'N').e(12.6, 6.2, 4.6, 1.1, 'k', true);
      P.l(7.2, 11, 18, 11, 'n', 1.1, true).l(7.8, 15.8, 17.4, 15.8, 'n', 1.1, true);
      P.l(10.6, 8, 11, 19.6, 'A', 1, true).l(14.6, 8, 14.2, 19.6, 'A', 1, true);
    }, { a: '#cfa458' }],

    g_ration: [(P) => {
      // 乾糧袋：鼓脹粗布束口糧袋＋紅繩結＋袋口露出一角燒餅
      P.e(14.4, 5.4, 2.8, 2.2, 'f').d(13.6, 4.4, 'y', 1.2, 1);
      P.r(8.2, 6, 7.6, 3.2, 'a').e(12, 14.8, 7.4, 6.6, 'a');
      P.l(7.6, 8.2, 16.4, 8.2, 'r', 1.6, true).l(14.6, 8.4, 16.8, 11.4, 'r', 1.2);
      P.d(9, 13.2, 'w', 2.2, 1.8).l(8.4, 17.4, 15.6, 17.4, 'A', 1, true);
    }, { a: '#c6a472' }],

    g_raincoat: [(P) => {
      // 斗笠蓑衣：尖頂竹斗笠＋層疊棕褐蓑衣
      poly(P, [[12, 9.6], [19.2, 21], [4.8, 21]], 'n');
      P.l(8.6, 14, 7.4, 20.4, 'N', 1, true).l(12, 13.6, 12, 20.6, 'N', 1, true).l(15.4, 14, 16.6, 20.4, 'N', 1, true);
      P.t(12, 2.4, 2.8, 10.6, 21.2, 10.6, 'a');
      P.l(4.4, 9.8, 19.6, 9.8, 'n', 1.1, true).l(12, 3.2, 8.2, 9.6, 'A', 0.9, true).l(12, 3.2, 15.8, 9.6, 'A', 0.9, true);
    }, { a: '#d4b464' }],

    g_net: [(P) => {
      // 細目漁網：斜柄青竹竿＋張開的細網兜
      P.l(3.8, 20.6, 12.6, 11.8, 'n', 2);
      P.e(14.6, 9.6, 6.4, 5.6, 'a').e(14.6, 9.6, 4.6, 4, 'w', true);
      P.l(10.8, 8.2, 18.4, 8.2, 'A', 0.9, true).l(10.8, 11.2, 18.4, 11.2, 'A', 0.9, true);
      P.l(13, 5.8, 13, 13.4, 'A', 0.9, true).l(16.2, 5.8, 16.2, 13.4, 'A', 0.9, true);
    }, { a: '#689ab0' }],

    g_staff: [(P) => {
      // 登山杖：老木行山杖＋朱紅纏布握把＋精鐵杖尖
      P.l(5.4, 20.4, 18.4, 4, 'a', 2.2);
      P.l(15.4, 7.8, 17.6, 5, 'r', 2.6);
      P.l(4.4, 21.6, 6.2, 19.4, 'm', 2.2);
      P.e(18.8, 3.6, 1.8, 1.6, 'y');
    }, { a: '#9c6638' }],

    g_glove: [(P) => {
      // 牛皮厚手套：厚實暖棕牛皮護手手套＋深棕護腕邊
      P.r(6.6, 15.4, 10.4, 5.4, 'N').r(7.4, 17.4, 8.8, 1.4, 'y', true);
      P.e(12, 11.4, 5.6, 5.2, 'a');
      P.r(7.6, 4.2, 2.2, 6, 'a').r(10.4, 3.4, 2.2, 6.8, 'a').r(13.2, 4, 2.2, 6.2, 'a').r(15.8, 5.6, 2, 5.4, 'a');
      P.l(5.2, 11.6, 8, 13.6, 'a', 2.4);
    }, { a: '#a46434' }],

    g_lantern: [(P) => {
      // 防風燈籠：烏木方框手提防風燈籠＋暖黃燭光
      arc(P, 12, 5.6, 3.4, PI, 2 * PI, 'y', 1.4);
      P.r(6.4, 6.4, 11.2, 2.2, 'N').r(6.4, 19.2, 11.2, 2.4, 'N');
      P.r(7.4, 8.4, 9.2, 10.8, 'a').r(9, 9.6, 6, 8.4, 'e', true);
      P.flame(12, 15.6, 3.2, 5.6, 'w', 'f');
      P.l(7.8, 8.4, 7.8, 19.2, 'N', 1.3, true).l(16.2, 8.4, 16.2, 19.2, 'N', 1.3, true);
    }, { a: '#e89c38' }, fxGlint([[14, 3]], '#fff2a0')],

    g_furcoat: [(P) => {
      // 羊皮襖：厚實暖褐羊皮短襖＋雪白毛領與下擺毛邊
      poly(P, [[7.6, 5.2], [16.4, 5.2], [19.4, 19.6], [4.6, 19.6]], 'a');
      P.l(7.6, 6.6, 3.4, 12.6, 'a', 3.4).l(16.4, 6.6, 20.6, 12.6, 'a', 3.4);
      P.e(12, 5.6, 5.2, 2.2, 'w').r(5, 17.6, 14, 2.4, 'w');
      P.l(12, 7.2, 12, 17.6, 'N', 1.2, true).d(13.2, 10.4, 'y', 1.4, 1.2).d(13.2, 14, 'y', 1.4, 1.2);
    }, { a: '#9e6a40' }],

    g_legging: [(P) => {
      // 追風綁腿：疾風青布綁腿＋交叉皮繩束帶
      poly(P, [[7.4, 3.4], [16.6, 3.4], [15.4, 20.4], [8.6, 20.4]], 'a');
      P.l(7.6, 6.6, 16.2, 10.4, 'n', 1.4, true).l(16.2, 6.6, 7.6, 10.4, 'n', 1.4, true);
      P.l(8, 12.6, 15.8, 16.4, 'n', 1.4, true).l(15.8, 12.6, 8, 16.4, 'n', 1.4, true);
      P.r(7.2, 3.2, 9.6, 1.8, 'y').r(8.4, 18.8, 7.2, 1.8, 'y');
    }, { a: '#4a8e88' }],

    g_pouch: [(P) => {
      // 百寶囊：青碧錦緞乾坤囊＋鎏金束口與雲紋仙光
      P.r(8.6, 4.4, 6.8, 3.4, 'a').e(12, 14.4, 7.4, 7, 'a');
      P.l(7.6, 7.6, 16.4, 7.6, 'y', 1.8, true).l(15, 7.8, 17.4, 11.2, 'y', 1.3);
      P.e(12, 14.6, 3.6, 2.6, 'y', true).e(12, 14.6, 2, 1.4, 'c', true);
      P.d(11.2, 13.8, 'e', 1.6, 1.4);
    }, { a: '#3a849c' }, fxGlint([[14, 2]], '#d8f8ff')],

    g_rope: [(P) => P.dots(['..h....hs....s..', '.hsS...hS...hsS.', '.hS....hS....sS.', '.hsS...hS...hsS.', '..hssS.hS.hssS..', '....hsssssSS....', '.......SS.......', '......nNNn......', '...nnnnNNnnnn...', '..nNNNnnnnNNNN..', '..nN..NNNN..nN..', '..nnnnnnnnnnnN..', '..DNNNnnnnNNND..', '....DDDDDDDD....'], 0, 1), { h: '#ffffff', s: '#c4ccd8', S: '#748094', n: '#d0a868', N: '#8c6430', D: '#5c3c1c' }],   // 飛爪繩：三爪的鐵鉤和一捲繩子

    g_compass: [(P) => {
      // 海圖羅盤：古銅圓盤＋白玉底盤＋紅青指南磁針
      P.e(12, 12.6, 8.4, 8.4, 'a').e(12, 12.6, 6.2, 6.2, 'W', true);
      P.e(12, 3.4, 2, 1.8, 'y').e(12, 3.4, 0.9, 0.8, '.');
      P.t(12, 12.6, 10.6, 11.4, 16.6, 7.8, 'r', true);
      P.t(12, 12.6, 13.4, 13.8, 7.4, 17.4, 'u', true);
      P.e(12, 12.6, 1.4, 1.4, 'y', true);
    }, { a: '#c6943a' }],

    g_flute: [(P) => {
      // 鷹笛：骨白古樸短笛＋黑孔＋朱紅短穗
      P.l(5.4, 19.4, 18.6, 5.6, 'a', 3.4);
      P.l(6, 18.8, 18, 6.2, 'w', 1.2, true);
      P.d(14.8, 8.6, 'k', 1.4, 1.4).d(12.2, 11.2, 'k', 1.4, 1.4).d(9.6, 13.8, 'k', 1.4, 1.4);
      P.l(7.6, 17.4, 5.8, 22.4, 'r', 1.6).l(7.6, 17.4, 9.4, 22, 'r', 1.4);
      P.d(7, 16.4, 'y', 1.6, 1.6);
    }, { a: '#e6d8bc' }],

    g_pole: [(P) => P.dots(['...........hhn..', '..........hnnNs.', '.........hnnN.s.', '........hnnN..s.', '.......whnN.s.s.', '......wwWN..sSS.', '.....wWwW.......', '....hnWW........', '...hnnN.........', '..hnnN..........', '.hnnN...........', '.nnNs...........', '.NN.s...........', '..sSS...........'], 0, 1), { h: '#dcac70', n: '#a87440', N: '#643c1c', s: '#b0bccc', w: '#f4ecdc', W: '#b8a88c', S: '#68748c' }],   // 老扁擔：一根用得發亮的扁擔，兩頭包著鐵
  });
})();

// ============================================================
//  四、藥品（精修重複／辨識度低者）、古玩、法寶、後悔寶物、
//      三粒砂、祕境圖與仙俠風介面圖示
// ============================================================
(function () {
  const { PI, poly, arc, leaf, drop, star4, recolor, fxGlint, fxSteam, renderSpec, OVER38 } = Icon51;

  // —— 輔助：丹丸底、紙藥包底、古卷底 ——
  const pill = (P, cy = 12.6, r = 7.4) => {
    P.e(12, cy, r, r, 'a');
    P.d(12 - r * 0.56, cy - r * 0.6, 'w', 2.2, 2.2);
    return P;
  };
  const pouchBase = (P, col = 'w', tie = 'r') => {
    P.e(12, 16.4, 7.6, 5.2, col).r(4.4, 11.2, 15.2, 5.4, col);
    P.t(5.4, 11.6, 18.6, 11.6, 12, 7.2, col);
    P.t(8.4, 7.6, 15.6, 7.6, 12, 3, col).t(6.4, 7.4, 10.4, 7.8, 7.4, 3.4, col).t(13.6, 7.8, 17.6, 7.4, 16.6, 3.4, col);
    P.r(7.6, 7.2, 8.8, 1.8, tie, true);
    return P;
  };
  const scrollMap = (P, bg = 'a', rod = 'n') => {
    P.r(3.4, 4.6, 17.2, 14.8, bg);
    P.r(2.2, 3.6, 2.6, 16.8, rod).r(19.2, 3.6, 2.6, 16.8, rod);
    return P;
  };

  // ---------- 藥品精修（原本已清晰有特色的金創藥、回春丹、九轉還魂丹、回氣丹、凝露、太清玉液、龍虎丹、烈陽丹、玄龜丹、金身丹、醒神丹、百草丹、太乙仙丹、還陽散保留原樣）----------
  Object.assign(OVER38, {
    // 藥散 6 種：各自不同包色、束繩與徽記，不再千篇一律！
    'pot:jiedu': [(P) => {
      // 解毒散：白紙綠繩＋清晰翠綠藥葉
      pouchBase(P, 'w', 'g');
      leaf(P, 8.4, 18, 15.6, 12.6, 2.8, 'g', true);
      P.d(12, 14.4, 'e', 1.4, 1.4);
    }, {}],

    'pot:dali': [(P) => {
      // 大力散：赤赭力士藥包＋烈焰金紋
      pouchBase(P, 'a', 'y');
      P.flame(12, 19.6, 7, 7.4, 'e', 'y');
    }, { a: '#cc5828' }],

    'pot:hushen': [(P) => {
      // 護身散：靛藍護符紙包＋金盾徽
      pouchBase(P, 'a', 'y');
      P.e(12, 15.6, 3.8, 3.8, 'c', true).e(12, 15.6, 2, 2, 'w', true);
    }, { a: '#3d68b4' }],

    'pot:jingang': [(P) => {
      // 金剛散：古金鐵灰錦囊＋閃亮金剛菱印
      pouchBase(P, 'a', 'r');
      poly(P, [[12, 11.4], [16, 15.6], [12, 19.6], [8, 15.6]], 'y', true);
      P.d(11.2, 14.8, 'w', 1.6, 1.6);
    }, { a: '#8c98ac' }],

    'pot:xingjun': [(P) => {
      // 行軍散：草綠行囊布包＋金黃疾行箭紋（探索體力藥）
      pouchBase(P, 'a', 'n');
      P.t(12, 11.6, 16, 16, 8, 16, 'e', true).r(10.6, 15.6, 2.8, 3.4, 'e', true);
    }, { a: '#629840' }],

    'pot:ganlin': [(P) => {
      // 甘霖散：青白瓷碗承接三滴清澈甘露（全隊回血）
      P.e(12, 17, 8, 4.4, 'w').r(0, 0, 24, 14.6, '.');
      P.e(12, 14.6, 7.6, 2.4, 'c').r(8.6, 20, 6.8, 1.8, 'u');
      P.d(6.6, 6.4, 'u', 2, 3.2).d(11.2, 4, 'c', 2, 3.4).d(15.6, 6.4, 'u', 2, 3.2);
    }, {}],

    'pot:yulu': [(P) => {
      // 春風玉露：青白細頸玉瓶＋綴粉紅桃花瓣（與太清玉液區隔）
      P.e(12, 16, 6.4, 5.4, 'a').r(9.8, 7, 4.4, 5.6, 'a').r(8.6, 5.4, 6.8, 2, 'w').r(10.2, 2.6, 3.6, 2.8, 'r');
      P.e(12.6, 15.6, 2.4, 2.4, 'p', true).d(12, 15, 'y', 1.2, 1.2).d(8, 13.6, 'w', 1.4, 2.6);
    }, { a: '#60c8a0' }],

    // 丹藥差異化：清心、天罡、續命、壯骨／培元／洗髓、健步／神行
    'pot:qingxin': [(P) => {
      // 清心丹：碧玉清荷丹（淡碧丹丸上浮白蓮瓣）
      pill(P, 12.8, 7.4);
      P.t(12, 9.6, 8.6, 14.6, 15.4, 14.6, 'w', true).e(12, 15, 4, 1.8, 'g', true);
    }, { a: '#8ce0b4' }],

    'pot:tiangang': [(P) => {
      // 天罡丹：鎏金赤焰罡氣丹（星火金紋＋赤氣環繞）
      P.t(12, 2.4, 15.4, 7.4, 8.6, 7.4, 'r');
      pill(P, 13.6, 7.2);
      star4(P, 12, 13.6, 4.4, 'r'); P.d(11.2, 12.8, 'w', 1.8, 1.8);
    }, { a: '#f4c438' }, fxGlint([[1, 2], [14, 13]], '#fff4b0')],

    'pot:xuming': [(P) => {
      // 續命丹：朱紅金環長壽靈丹＋生命金芒
      P.e(12, 12.6, 8.4, 8.4, 'y').e(12, 12.6, 6.4, 6.4, 'a');
      star4(P, 12, 12.6, 4.4, 'e');
      P.d(8.4, 8.4, 'w', 1.8, 1.8);
    }, { a: '#dc3a2c' }, fxGlint([[14, 1]], '#ffe888')],

    'pot:zhuanggu': [(P) => {
      // 壯骨丸：厚實古銅蠟封大藥丸＋金紋內環（初階加血上限）
      pill(P, 12.8, 7.6);
      P.e(12, 12.8, 4.8, 4.8, 'y', true).e(12, 12.8, 2.8, 2.8, 'a', true);
      P.d(8.4, 8.4, 'w', 2.2, 2.2);
    }, { a: '#b06e38' }],

    'pot:peiyuan': [(P) => {
      // 培元丹：金蓮托起赤紅元氣丹（中階加血上限）
      P.t(4.4, 19, 12, 14, 19.6, 19, 'y').e(12, 19.4, 7.4, 2.2, 'y');
      pill(P, 10.6, 6.4);
      P.e(12, 11, 2.8, 2.8, 'e', true);
    }, { a: '#d84232' }],

    'pot:xisui': [(P) => {
      // 洗髓丹：開蓋紅木丹盒盛放紫金仙丹（高階加血上限）
      P.r(4, 13.6, 16, 7.6, 'R').r(3.4, 12.6, 17.2, 2.4, 'y');
      pill(P, 9.6, 5.8);
      P.e(12, 9.6, 2.6, 2.6, 'e', true);
    }, { a: '#f4c842' }, fxGlint([[1, 2], [14, 2]], '#fff8c0', true)],

    'pot:jianbu': [(P) => {
      // 健步丸：翠綠丹丸配白翅印（探索體力中）
      pill(P, 12.8, 7.4);
      P.t(7.6, 12.6, 16.4, 9.6, 14.4, 15.6, 'w', true).l(8.4, 15.6, 14.4, 15.6, 'e', 1.2, true);
    }, { a: '#62b448' }],

    'pot:shenxing': [(P) => {
      // 神行丹：碧青御風仙丹（金風流線環繞丹身！探索體力高）
      pill(P, 12.8, 7.2);
      arc(P, 12, 12.8, 8.6, PI * 0.85, PI * 1.65, 'e', 1.6);
      arc(P, 12, 12.8, 8.6, -PI * 0.15, PI * 0.65, 'w', 1.6);
      P.d(9, 9.4, 'w', 2.2, 2.2);
    }, { a: '#36a892' }, fxGlint([[14, 2]], '#d8fff4')],

    // ---------- 古玩精修（原本清晰的古錢、石佛、青花瓶、金步搖、玉棋、珊瑚、潮音螺、藥王葫蘆、狐面、日晷保留原樣）----------
    'c38:luban': [(P) => {
      // 魯班鎖：三色榫卯清晰交錯的立體木魯班鎖！
      P.r(9.4, 2.4, 5.2, 19.2, 'a');
      P.r(2.4, 9.4, 19.2, 5.2, 'b');
      P.r(7.4, 7.4, 9.2, 9.2, 'n');
      P.r(9.4, 7.4, 5.2, 4.6, 'a', true).r(7.4, 9.4, 4.6, 5.2, 'b', true);
      P.d(11.6, 11.6, 'y', 2.4, 2.4);
    }, { a: '#e2b064', b: '#a86e34' }],

    'c38:sword': [(P) => {
      // 鏽蝕斷劍：斑駁鐵鏽與銅綠的古斷劍
      P.l(8.4, 15.6, 15.4, 8.6, 'a', 3).t(13.6, 8.4, 17, 6.4, 16.4, 10.4, 'a');
      P.d(10.6, 11.4, 'g', 1.8, 1.8).d(13.4, 9.6, 'f', 1.8, 1.6);
      P.l(5.6, 12.8, 11.2, 18.4, 'b', 2).l(3.6, 20.4, 7.6, 16.4, 'N', 2);
      P.t(18, 5, 20.6, 3.4, 19.6, 6.6, 'a'); // 斷落劍尖
    }, { a: '#8c644c', b: '#687860' }],

    'c38:jadepend': [(P) => P.dots(['.......rr.......', '......rRRr......', '.....hhyyab.....', '....hhaaaabb....', '...hhaaaaannb...', '...haaabbannN...', '...haab..banN...', '...haab..baaN...', '...aaabbaaabd...', '...aNaaaaaabd...', '....NNaaabbd....', '.....bbyybd.....', '.......rr.......', '......r.Rr......'], 0, 1), { r: '#b04c40', R: '#7c3030', h: '#dcf4cc', y: '#c8a050', a: '#a0cc9c', b: '#74a87c', n: '#b08450', N: '#845c34', d: '#4c8060' }],   // 古玉佩：放久了的老玉，邊上沁了土色

    'c38:bronze': [(P) => {
      // 青銅鏡：帶銅綠古斑的圓形青銅紋飾古鏡＋木座
      P.r(7.6, 19.6, 8.8, 2.4, 'n').r(10.8, 17.4, 2.4, 2.6, 'n');
      P.e(12, 10.8, 7.8, 7.8, 'a').e(12, 10.8, 5.4, 5.4, 'b', true);
      P.e(12, 10.8, 2.2, 2.2, 'a', true).d(7.4, 7, 'g', 2, 1.8).d(14.6, 13, 'g', 1.8, 1.8);
    }, { a: '#b88a42', b: '#6aa28a' }],

    'c38:inkstone': [(P) => {
      // 端硯：雕邊紫灰端硯＋烏亮墨池＋斜倚古墨條
      P.r(3.4, 7.4, 17.2, 12.2, 'a').e(11, 13.6, 5.4, 3.8, 'k', true);
      P.d(8.4, 12, 'm', 2, 1.2).l(14.6, 11.4, 20.6, 4.4, 'k', 2.4).d(19, 4.6, 'y', 1.6, 1.6);
    }, { a: '#585266' }],

    'c38:scrollart': [(P) => {
      // 名家殘卷：半展泛黃古畫卷＋水墨遠山＋紅印
      P.r(3.6, 6.4, 16.8, 11.6, 'a').r(2.4, 5, 2.6, 14.4, 'n').r(19, 5, 2.6, 14.4, 'n');
      P.t(6, 15.6, 9.6, 9.4, 13.6, 15.6, 'k', true).t(11.4, 15.6, 14.6, 11, 17.6, 15.6, 'M', true);
      P.d(15.6, 8, 'r', 1.8, 2);
    }, { a: '#efe0bc' }],

    'c38:foxjade': [(P) => {
      // 狐尾玉墜：瑩白羊脂玉雕彎狐尾＋琥珀尾尖＋紅絲繩
      P.l(12, 1.8, 12, 5.4, 'r', 1.3);
      P.t(6, 20.6, 8.6, 8.4, 14.4, 19.6, 'w').e(12, 11, 5.6, 6.2, 'w');
      P.t(12, 5, 19.4, 4.4, 16, 10.6, 'f').d(15.6, 6.4, 'y', 2, 2);
      P.r(10.6, 4.6, 2.8, 1.6, 'r');
    }, {}],

    'c38:pearl': [(P) => {
      // 夜明珠：紅木三足座托起散發清輝的月白夜明珠
      P.r(6.4, 18.6, 11.2, 2.6, 'n').r(8.6, 16.4, 6.8, 2.6, 'N');
      P.e(12, 10.6, 7.2, 7.2, 'a').e(12, 10.6, 4.8, 4.8, 'w', true);
      P.d(8.6, 7, 'c', 2, 2);
    }, { a: '#d4e8ff' }, fxGlint([[1, 2], [14, 1]], '#ffffff', true)],

    'c38:crystal': [(P) => {
      // 水晶簇：三柱斜聳紫水晶礦簇！
      poly(P, [[4, 20.4], [5.4, 10.6], [9.4, 8.6], [10.4, 20.4]], 'b');
      poly(P, [[13.6, 20.4], [14.6, 9.6], [19, 11.4], [20, 20.4]], 'b');
      poly(P, [[8, 20.6], [12, 2.6], [16, 20.6]], 'a');
      P.l(12, 4.6, 12, 18.6, 'w', 1.1, true);
    }, { a: '#be98ff', b: '#8864d8' }, fxGlint([[1, 3], [14, 1]], '#ffffff')],

    'c38:meteor': [(P) => {
      // 天外隕鐵：凹凸星鐵原礦＋灼亮星火脈紋
      poly(P, [[3.6, 18.6], [6, 8.4], [14.6, 5.4], [20.4, 11.6], [18.6, 19.6], [7.4, 20.4]], 'a');
      P.l(8, 11, 15.6, 13.4, 'f', 1.3, true).d(13.6, 8.4, 'e', 2, 2).d(8.4, 15.4, 'c', 1.6, 1.6);
    }, { a: '#484e62' }, fxGlint([[14, 2]], '#ffe088')],

    'c38:tiger': [(P) => {
      // 將軍虎符：伏臥鎏金銅虎兵符＋清晰虎紋
      P.e(13, 14.6, 7.2, 4.6, 'a').e(6.4, 10.6, 3.6, 3.4, 'a');
      P.t(4.6, 8.4, 5.6, 5.6, 8, 8.4, 'a').r(5, 17.6, 14.6, 2.6, 'A');
      P.l(10, 12, 11, 17, 'N', 1.1, true).l(13.6, 11.6, 14.6, 17, 'N', 1.1, true).l(17, 12.6, 17.8, 16.6, 'N', 1, true);
      P.d(4.8, 9.6, 'r', 1.4, 1.4);
    }, { a: '#d4a438' }],

    'c38:windchime': [(P) => {
      // 青銅風鈴：古銅綠鏽簷鈴＋垂掛竹籤
      P.l(12, 1.6, 12, 4.6, 'n', 1.2);
      P.t(5.4, 13.6, 18.6, 13.6, 12, 4.4, 'a').r(4.6, 13, 14.8, 1.8, 'y');
      P.l(12, 14.6, 12, 17, 'n', 1).r(10, 16.6, 4, 5.6, 'W').d(11.4, 18.4, 'r', 1.2, 2);
    }, { a: '#689e86' }],

    'c38:lacquer': [(P) => {
      // 漆器食盒：提梁朱漆黑邊雙層食盒！
      arc(P, 12, 8.4, 6.4, PI, 2 * PI, 'k', 1.8);
      P.r(4.4, 8.4, 15.2, 11.6, 'a').r(4, 7.4, 16, 2.4, 'k');
      P.l(4.4, 14.4, 19.6, 14.4, 'k', 1.3, true).l(5.4, 11.4, 18.6, 11.4, 'y', 1, true);
      P.d(11, 8, 'y', 2, 1.6);
    }, { a: '#b82824' }],

    'c38:swordtassel': [(P) => {
      // 古劍穗：赤金盤雲古劍穗
      P.e(12, 4.8, 3, 2.4, 'y').e(12, 4.8, 1.2, 1, '.');
      P.e(12, 10, 3.2, 2.8, 'a').d(11.2, 9.2, 'y', 1.6, 1.6);
      P.l(9.6, 12.6, 7.4, 21.6, 'a', 1.8).l(12, 12.6, 12, 22, 'y', 1.8).l(14.4, 12.6, 16.6, 21.6, 'a', 1.8);
    }, { a: '#cc342e' }],

    'c38:oldmenu': [(P) => {
      // 前朝御膳單：明黃錦邊御用橫摺帖＋工整字行與朱紅御璽
      P.r(4.4, 3, 15.2, 18, 'y').r(6, 4.6, 12, 14.8, 'w', true);
      for (const y of [7, 10, 13]) P.l(7.6, y, 16.4, y, 'n', 1, true);
      P.r(13, 14.6, 3.6, 3.4, 'r', true);
    }, {}],

    'c38:inkpaint': [(P) => {
      // 殘荷墨寶：掛軸中見水墨殘荷與粉蓮瓣（非一般山水！）
      P.r(5.4, 3.4, 13.2, 17.4, 'W').r(4, 2.2, 16, 2, 'n').r(4, 20, 16, 2, 'n');
      P.l(10.6, 18.6, 10.6, 9, 'k', 1.1, true).l(10.6, 14, 15, 10.4, 'k', 1, true);
      P.e(10.6, 8.6, 3.4, 1.8, 'G', true).e(15, 9.4, 2.4, 2.2, 'p', true);
      P.d(6.6, 5.4, 'r', 1.6, 2);
    }, {}],

    'c38:mechbird': [(P) => P.dots(['...hh...........', '...nnhh.........', '...nNnnhh.......', '....nNnnnh......', '....nnNnnnh.....', '.....nnNnnnhnn..', '.hh...hnnNnnkn..', '.nnhhhnnyynnnyy.', '..Nnnnnyssynny..', '..hnnnnyssynN...', '.nNNNnnnyynNN...', '.....NNnnnN.....', '......N.N.......', '.....NN.NN......'], 0, 1), { h: '#eec088', n: '#c08850', N: '#744820', k: '#2c1810', y: '#ffd050', s: '#98a4b4' }],   // 木鳶機關：木片拼成的小鳥，胸口一顆發亮的齒輪

    'c38:tideshell': [(P) => P.dots(['.....hp.........', '....hppP........', '....pPPP........', '...hppppP.......', '..hpPPPPpP......', '..pppppppPPP....', '.hpPPPPPPpppP...', '.hpppppppkkkpP..', '.ppppppppkKKkpP.', '.ppppppppkKKKkP.', '.PpppppppkKKKkP.', '..PPppppppkKkpP.', '....PPPpppppPP..', '.......PPPPP....'], 0, 1), { h: '#fff8ec', p: '#f4dcc4', P: '#c89878', k: '#8c3c50', K: '#5c2034' }, fxGlint([[13, 2], [12, 4]], '#a0e0ff')],   // 潮音螺：側放的海螺，螺口朝右

    'c38:sundial': [(P) => P.dots(['.....hhhhhh.....', '...hhsskksssS...', '..hskssssssksS..', '..hssssssssssS..', '.hsssssssyssssS.', '.hkssssssyysskS.', '.hksssskYYsskS..', '.hssssYkssssssS.', '..hksYssssssSS..', '..hsssssssSS....', '...hskssSS......', '....SssS........', '.....SS.........'], 0, 1), { h: '#d8d4c8', s: '#b0aca0', k: '#3c3834', S: '#6c6860', y: '#e8b848', Y: '#a87420' }],   // 日晷殘片：缺了一角的石盤，一根銅針

    'c38:soulbell': [(P) => {
      // 攝魂鈴：幽紫古法鈴＋浮動幽藍鬼火（與青銅風鈴徹底區隔！）
      P.r(10.8, 2.4, 2.4, 4.4, 'y');
      P.e(12, 12, 6, 5.4, 'a').r(6, 12, 12, 5, 'a').r(4.8, 16.6, 14.4, 2, 'y');
      P.d(11.2, 18.8, 'v', 1.8, 2);
      P.flame(18.6, 9.4, 5.4, 7.6, 'w', 'c');
    }, { a: '#6a46a4' }, fxGlint([[2, 3]], '#d8b8ff')],

    'c38:starplate': [(P) => {
      // 星宿銅盤：青金八卦星宿羅盤＋閃亮金星點
      P.e(12, 12, 9, 9, 'y').e(12, 12, 6.8, 6.8, 'a', true);
      P.e(12, 12, 2.2, 2.2, 'e', true);
      for (let i = 0; i < 6; i++) {
        const ang = i * PI / 3;
        P.d(11.2 + Math.cos(ang) * 4.8, 11.2 + Math.sin(ang) * 4.8, 'y', 1.6, 1.6);
      }
    }, { a: '#2e3468' }, fxGlint([[1, 2], [14, 1]], '#fff6b0')],

    // ---------- 法寶（3 件傳說級精細造型）----------
    'f38:xugeng': [(P) => {
      // 續更香爐：地火煨燒的赤金三足仙爐＋熔岩核心＋靈煙
      P.r(6.4, 18.4, 2.4, 3.2, 'b').r(15.2, 18.4, 2.4, 3.2, 'b');
      P.e(12, 14.6, 7.6, 5.2, 'a').r(5, 9.6, 14, 2.4, 'y');
      P.r(2.4, 10.6, 2.6, 3, 'y').r(19, 10.6, 2.6, 3, 'y');
      P.e(12, 14.6, 3.4, 2.4, 'f', true).d(11.2, 13.8, 'e', 1.8, 1.6);
      P.l(12, 9, 10.4, 5.4, 'e', 1.2).l(10.4, 5.4, 13.6, 2.4, 'w', 1.2);
    }, { a: '#c48638', b: '#78481c' }, fxGlint([[1, 2], [14, 1]], '#ffe888', true)],

    'f38:wangyan': [(P) => {
      // 忘言茶盞：冰玉蓮口素瓷仙盞＋翠茗＋仙霧
      P.e(12, 10, 8, 2.6, 'g');
      poly(P, [[4, 10], [20, 10], [17, 19.2], [7, 19.2]], 'w');
      P.r(8.6, 19, 6.8, 2.2, 'u').l(6.4, 14, 17.6, 14, 'u', 1.2, true);
      P.l(9, 7, 8.4, 3.4, 'c', 1).l(14.6, 6.6, 15.2, 3, 'w', 1);
    }, {}, fxGlint([[1, 2], [14, 1]], '#e0f8ff', true)],

    'f38:guiyun': [(P) => P.dots(['..yyyyyy........', '..hnnnnN........', '..hnmnnN........', '..hmmnnN........', '..hmnnnnN....yy.', '..hmmnnnnNNNyyN.', '..hnmmnnnnnnnnN.', '..hnnnnnnnnnnN..', '..NNNNNNNNNNN...', '...ccc...cc.....', '.ccccccccccccc..', '.cCCccCcccCcccC.', '..CCCCCCCCCCCC..'], 0, 1), { y: '#f8d060', n: '#4c68c4', N: '#2c3c80', h: '#8ca8f0', c: '#ffffff', C: '#b4c8f0', m: '#fff0a0' }, fxGlint([[12, 2]], '#fff4b0', true)],   // 踏月歸雲履：深藍的短靴，靴筒上一彎月亮，踩在雲上

    // ---------- 後悔寶物（3 件）與 踢館道具 ----------
    'r38:pill': [(P) => {
      // 後悔藥：深紅胭脂禁丹＋倒轉金環
      arc(P, 12, 12.4, 9.4, -PI * 0.85, PI * 0.35, 'y', 1.5);
      P.t(4, 9.4, 7.6, 6.6, 3.4, 5.4, 'y');
      pill(P, 12.4, 6.2);
      P.e(12, 12.4, 2.8, 2.8, 'e', true);
    }, { a: '#a82848' }, fxGlint([[14, 13]], '#ffd0e0')],

    'r38:glass': [(P) => {
      // 溯光沙漏：鎏金雕框沙漏＋星藍時光流砂
      P.r(5.4, 2.4, 13.2, 2.4, 'y').r(5.4, 19.2, 13.2, 2.4, 'y');
      P.t(6.4, 4.8, 17.6, 4.8, 12, 12, 'w').t(6.4, 19.2, 17.6, 19.2, 12, 12, 'w');
      P.t(8.4, 5.6, 15.6, 5.6, 12, 10.4, 'c', true).t(8, 18.6, 16, 18.6, 12, 14.4, 'c', true);
      P.l(12, 10.4, 12, 15, 'e', 1.1, true);
    }, {}, fxGlint([[1, 2], [14, 2]], '#d8faff', true)],

    'r38:mirror': [(P) => {
      // 太虛回溯鏡：紫銀八角仙鏡映出太虛星渦
      poly(P, [[7.6, 2.6], [16.4, 2.6], [20.4, 6.6], [20.4, 13.4], [16.4, 17.4], [7.6, 17.4], [3.6, 13.4], [3.6, 6.6]], 'y');
      P.e(12, 10, 6, 5.8, 'v', true).e(12, 10, 3.4, 3.4, 'c', true).d(10.6, 8.6, 'w', 2, 2);
      P.r(10.4, 17.4, 3.2, 4.6, 'v');
    }, {}, fxGlint([[1, 2], [14, 1]], '#f4ecff', true)],

    'warp38': [(P) => {
      // 縮地符：明黃仙俠符籙＋朱砂捲雲縮地咒印＋青金空間流光
      P.r(6.6, 2.2, 10.8, 19.6, 'a');
      P.r(7.8, 3.6, 8.4, 1.4, 'r', true);
      arc(P, 12, 10.4, 3.4, 0, PI * 1.65, 'r', 1.4, true);
      P.d(11.2, 9.6, 'c', 1.8, 1.8);
      P.l(9, 15.6, 15, 15.6, 'r', 1.2, true).l(12, 14, 12, 19.6, 'r', 1.2, true);
      P.d(8.6, 17.4, 'c', 1.4, 1.4).d(14, 17.4, 'c', 1.4, 1.4);
    }, { a: '#f4d66c' }, fxGlint([[14, 2], [2, 13]], '#c8f8ff')],

    'k38:spice': [(P) => {
      // 秘製香料：朱紅金邊錦囊撒出金紅奇香
      P.e(12, 15.6, 7.2, 5.8, 'a').t(8.4, 10.6, 15.6, 10.6, 12, 5, 'a');
      P.r(8.4, 9.4, 7.2, 2, 'y').d(11, 14.4, 'e', 2.4, 2.4);
      P.d(9, 4.4, 'f', 1.8, 1.8).d(13.6, 3.4, 'y', 1.8, 1.8);
    }, { a: '#c83428' }],

    // ---------- 沙漏之外：三粒砂＋雲中仙勺（三瓶各異，不再換色！）----------
    'key38:k1': [(P) => {
      // 昨日之砂：圓肚琉璃藥瓶＋紅木塞＋溫潤夕陽金砂
      P.r(9.6, 2.6, 4.8, 3, 'r').r(9, 5.2, 6, 3.4, 'a');
      P.e(12, 15, 7.2, 6.4, 'a');
      P.e(12, 16.4, 5.4, 4.4, 'f', true).e(12, 14.4, 4.8, 1.6, 'y', true);
      P.d(8, 12, 'w', 1.6, 2.4);
    }, { a: '#e6f2fa' }, fxGlint([[14, 2]], '#ffe090')],

    'key38:k2': [(P) => {
      // 此刻之砂：八角水晶菱形寶瓶＋金頸＋瑩白光砂
      P.r(9.6, 2.6, 4.8, 3.4, 'y');
      poly(P, [[12, 5.6], [19, 13], [12, 21.4], [5, 13]], 'a');
      poly(P, [[12, 9.6], [16.4, 13.4], [12, 19.4], [7.6, 13.4]], 'w', true);
      P.d(11.2, 12.6, 'e', 1.8, 1.8);
    }, { a: '#dce8f6' }, fxGlint([[1, 2], [14, 2]], '#ffffff', true)],

    'key38:k3': [(P) => {
      // 來日之砂：修長彎月星藍琉璃瓶＋天青星砂
      P.r(9.8, 2.6, 4.4, 3.4, 'u');
      P.r(7.6, 6, 8.8, 14.6, 'a').e(12, 19.6, 4.4, 2, 'a');
      P.r(8.6, 11.4, 6.8, 8.4, 'c', true).d(10.6, 14.4, 'e', 1.8, 1.8).d(13.4, 17, 'w', 1.4, 1.4);
      P.d(8.6, 7.6, 'w', 1.4, 3);
    }, { a: '#4a68b8' }, fxGlint([[14, 2]], '#b8f4ff')],

    'key38:k4': [(P) => {
      // 雲中仙勺：雲紋金柄發光仙勺＋白雲星芒
      P.l(10.6, 13.6, 20.6, 3.4, 'y', 2.4);
      P.e(7.4, 16.4, 5.6, 4.6, 'y').e(7.2, 16, 3.6, 2.6, 'e', true);
      P.e(16.6, 18.4, 4.4, 2.4, 'w');
    }, {}, fxGlint([[1, 2], [14, 1]], '#fff8c8', true)],

    // ---------- 祕境圖與祕境寶物（捲軸古圖＋鮮明紋章）----------
    'sec:mapMech': [(P) => {
      scrollMap(P, 'a', 'y');
      P.e(12, 12, 4.8, 4.8, 'w', true).e(12, 12, 2.4, 2.4, 'a', true);
      for (const [x, y] of [[11.2, 5.8], [11.2, 16.6], [5.8, 11.2], [16.6, 11.2]]) P.d(x, y, 'w', 1.6, 1.6);
    }, { a: '#3d68b4' }],

    'sec:mapSword': [(P) => {
      scrollMap(P, 'a', 'N');
      P.l(7, 16.4, 16.4, 7, 'k', 1.8, true).l(6.4, 12.6, 10.4, 16.6, 'r', 1.4, true);
    }, { a: '#d4c096' }],

    'sec:mapStar': [(P) => {
      scrollMap(P, 'a', 'y');
      P.l(6.4, 15, 10, 9.6, 'c', 0.9, true).l(10, 9.6, 14.4, 12.6, 'c', 0.9, true).l(14.4, 12.6, 17.6, 7.6, 'c', 0.9, true);
      for (const [x, y] of [[5.6, 14.2], [9.2, 8.8], [13.6, 11.8], [16.8, 6.8]]) P.d(x, y, 'e', 1.8, 1.8);
    }, { a: '#263674' }],

    'sec:mapHulao': [(P) => {
      scrollMap(P, 'a', 'R');
      P.r(7.6, 10, 8.8, 7.2, 'n', true).d(10.6, 12.8, 'k', 2.8, 4.4);
      P.t(5.6, 10.4, 18.4, 10.4, 12, 6.4, 'r', true);
    }, { a: '#e6ca90' }],

    'sec:mapIsle': [(P) => {
      scrollMap(P, 'a', 'n');
      P.l(5.4, 15.6, 10.4, 14, 'u', 1.4, true).l(10.4, 14, 16, 15.6, 'u', 1.4, true);
      P.t(11, 12.6, 14.4, 7.4, 17.6, 12.6, 'g', true).d(7.4, 7.4, 'r', 1.8, 1.8);
    }, { a: '#e0c692' }],

    // 流霞海圖：桃色的紙，海浪、島，島頂一池水，虛線是航路
    'sec:mapXia': [(P) => {
      scrollMap(P, 'a', 'r');
      P.l(5.4, 16, 9.4, 14.6, 'u', 1.4, true).l(9.4, 14.6, 17.6, 16, 'u', 1.4, true);
      P.t(9.6, 13.4, 13.8, 7, 18, 13.4, 'g', true).e(13.8, 8, 2, 1.2, 'c', true);
      P.d(5.8, 12.4, 'r', 1.4, 1.4).d(7, 9.6, 'r', 1.4, 1.4).d(9.4, 7.4, 'r', 1.4, 1.4);
    }, { a: '#eec2ac' }],

    'sec:swordRelic': [(P) => {
      // 無名斷劍：靈光殘劍
      P.l(8.4, 15.6, 15.4, 8.6, 'a', 2.8).t(14, 8, 17, 6, 16.4, 10, 'a');
      P.l(9.6, 14.4, 15.4, 8.6, 'w', 0.8, true);
      P.l(5.6, 12.8, 11.2, 18.4, 'y', 2).l(3.6, 20.4, 7.6, 16.4, 'n', 2);
      P.t(18, 4.6, 21, 2.6, 19.6, 6.6, 'c');
    }, { a: '#b8c8dc' }, fxGlint([[14, 2]], '#e0f4ff')],

    'sec:starStone': [(P) => {
      // 瑤光星石：耀眼湛藍星芒晶石
      poly(P, [[12, 2], [18.4, 9.6], [16, 20], [12, 22], [8, 20], [5.6, 9.6]], 'a');
      star4(P, 12, 11.4, 4.6, 'e');
    }, { a: '#6898ee' }, fxGlint([[1, 2], [14, 1], [13, 13]], '#ffffff', true)],

    'sec:halberd': [(P) => {
      // 方天畫戟（祕境寶物）
      P.l(3.4, 21, 18.6, 5.8, 'n', 1.8);
      P.t(16.6, 7.6, 22.4, 1.6, 20, 9.6, 'w');
      arc(P, 14.4, 7.4, 4.2, PI * 0.45, PI * 1.45, 'a', 2.4);
      P.e(13.6, 11.4, 2.4, 2.2, 'r').l(13.6, 12.4, 11.4, 16.4, 'r', 1.6);
    }, { a: '#dce4ee' }, fxGlint([[14, 2]], '#ffe888')],

    // ---------- 介面圖示（仙俠化改造，保留原本已佳的擺設、狀態、季節天氣、大部分節日與地點）----------
    'tab:menu': [(P) => {
      // 菜單分頁：白瓷飯碗＋整齊竹筷＋熱氣（修掉原本筷子被切斷的問題）
      P.l(14.4, 10.6, 20.4, 3, 'n', 1.3).l(16.8, 11, 22, 4.6, 'n', 1.3);
      P.e(11.6, 11.4, 8, 4.4, 'w');
      P.e(11.6, 13.4, 8.8, 6.8, 'a').r(0, 0, 24, 12.6, '.');
      P.e(11.6, 11.6, 7.6, 4, 'w').l(14.4, 10.6, 20.4, 3, 'n', 1.3).l(16.8, 11, 22, 4.6, 'n', 1.3);
      P.r(8.6, 19.4, 6, 2.2, 'a').l(5, 15.6, 18.2, 15.6, 'y', 1.1, true);
    }, { a: '#cc4434' }],

    'tab:research': [(P) => {
      // 製作分頁：仙俠紅磚火灶＋小鐵鍋＋旺火
      P.r(4, 10.6, 16, 10.6, 'a').r(3, 9, 18, 2.4, 'b');
      P.e(12, 18, 4.2, 3.4, 'k'); P.flame(12, 20.4, 6, 7, 'e', 'f');
      P.e(12, 7.6, 7, 3.2, 'M').r(4, 4, 16, 3.6, '.').e(12, 7.4, 6.8, 1.6, 'm');
      P.l(9, 4.6, 8.4, 2, 'w', 0.9).l(14.6, 4.6, 15.2, 2, 'w', 0.9);
    }, { a: '#a85438', b: '#703622' }],

    'tab:inn': [(P) => {
      // 客棧分頁：飛簷朱瓦古風客棧
      P.r(4.6, 11, 14.8, 10.4, 'W');
      poly(P, [[1.4, 12], [22.6, 12], [17.4, 4.6], [6.6, 4.6]], 'a');
      P.t(1, 12, 4.6, 12, 1.4, 9, 'a').t(23, 12, 19.4, 12, 22.6, 9, 'a');
      P.r(10, 14.6, 4, 6.8, 'n').r(5.8, 13.6, 2.8, 3, 'y', true).r(15.4, 13.6, 2.8, 3, 'y', true);
      P.r(8.6, 3.2, 6.8, 1.8, 'y');
    }, { a: '#c43a2e' }],

    'tab:story': [(P) => {
      // 劇情分頁：靛紫線裝仙俠古卷書
      P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'A');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'y', 1.6, 1);
      P.r(11.6, 5.2, 5, 9.6, 'w', true).l(14.2, 6.6, 14.2, 13.4, 'k', 0.9, true);
    }, { a: '#6446a8' }],

    'tac:assault': [(P) => {
      // 強攻戰法：仙俠雙長劍交叉
      P.l(5.4, 18.6, 20.4, 3.6, 'w', 2.4).l(18.6, 18.6, 3.6, 3.6, 'w', 2.4);
      P.l(7, 17, 19.6, 4.4, 'c', 0.7, true).l(17, 17, 4.4, 4.4, 'c', 0.7, true);
      P.l(3.8, 15, 9, 20.2, 'y', 2).l(20.2, 15, 15, 20.2, 'y', 2);
      P.l(5.2, 18.8, 2.6, 21.4, 'r', 2).l(18.8, 18.8, 21.4, 21.4, 'r', 2);
    }, {}],

    'tac:guard': [(P) => {
      // 固守戰法：仙俠玄青金邊八卦圓盾（取代西洋十字盾！）
      P.e(12, 12, 9.2, 9.2, 'y').e(12, 12, 7.2, 7.2, 'a', true);
      P.e(12, 12, 4, 4, 'y', true).e(12, 12, 2.4, 2.4, 'c', true);
      for (const [x, y] of [[11.2, 3.6], [11.2, 18.8], [3.6, 11.2], [18.8, 11.2]]) P.d(x, y, 'e', 1.6, 1.6);
    }, { a: '#3a6eb4' }],

    'ul:side': [(P) => {
      // 支線解鎖：碧青線裝書
      P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'A');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'w', 1.6, 1);
      P.r(11.6, 5.2, 5, 9.6, 'w', true).l(14.2, 6.6, 14.2, 13.4, 'k', 0.9, true);
    }, { a: '#3d74b8' }],

    'ui:lock': [(P) => {
      // 鎖頭：傳統中式古銅橫鎖！
      arc(P, 12, 10.6, 6.6, PI, 2 * PI, 'm', 2);
      P.r(3.6, 11, 16.8, 8.6, 'a').r(6, 11, 12, 8.6, 'b');
      P.d(11, 14, 'k', 2, 2.6).r(3.6, 11, 2.2, 8.6, 'y').r(18.2, 11, 2.2, 8.6, 'y');
    }, { a: '#969eaa', b: '#6c7482' }],

    'fest:7-7': [(P) => {
      // 七夕：金色喜鵲星橋＋上方粉藍雙星（修掉原本像哭臉的感覺！）
      arc(P, 12, 22.4, 10.4, PI * 1.15, PI * 1.85, 'y', 2.8);
      arc(P, 12, 22.4, 8.4, PI * 1.18, PI * 1.82, 'e', 1.2, true);
      star4(P, 6.6, 6.6, 4.2, 'p'); star4(P, 17.4, 6.6, 4.2, 'c');
      P.d(11.2, 7.6, 'e', 1.6, 1.6);
    }, {}],

    'kid:tool': [(P) => {
      // 古玩童道具：仙俠木工鐵錘與墨鑿（取代現代扳手！）
      P.l(4, 20.4, 14.6, 9.8, 'n', 2).r(11.4, 4.4, 8.6, 6.4, 'm');
      P.l(20, 20.4, 9.4, 9.8, 'n', 2).t(4.6, 3.6, 11.4, 5.4, 6.4, 11.4, 'y');
    }, {}],

    'kid:weapon3': [(P) => {
      P.l(8, 16, 20.4, 3.6, 'a', 2.4).l(9.4, 14.6, 20.4, 3.6, 'w', 0.7, true);
      P.l(5.6, 13, 11, 18.4, 'y', 2).l(4, 20, 7.4, 16.6, 'n', 2).d(2.6, 20.2, 'r', 1.8, 1.8);
    }, { a: '#58cca0' }],

    'kid:weapon4': [(P) => {
      P.l(8, 16, 20.4, 3.6, 'a', 2.6).l(9.4, 14.6, 20.4, 3.6, 'w', 0.8, true);
      P.l(5.4, 12.8, 11.2, 18.6, 'y', 2.2).l(4, 20, 7.4, 16.6, 'V', 2).d(2.6, 20.2, 'c', 1.8, 1.8);
    }, { a: '#b48cf6' }, fxGlint([[14, 2]], '#f0e2ff')],

    'kid:trinket': [(P) => {
      P.l(12, 1.8, 12, 5.6, 'y', 1.3);
      P.e(12, 12, 6.6, 6.6, 'a').e(12, 12, 2.2, 2.2, '.');
      P.d(8.4, 8.4, 'w', 1.8, 1.6).l(12, 18.6, 12, 22.4, 'r', 1.8);
    }, { a: '#56cc98' }],

    'kid:recipe': [(P) => {
      P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'R');
      for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'y', 1.6, 1);
      P.r(11.6, 5.2, 5, 9.6, 'w', true).l(14.2, 6.6, 14.2, 13.4, 'r', 1, true);
    }, { a: '#b83a2c' }],

    'ar:market': [(P) => {
      // 桃溪夜市：掛紅燈籠的古風夜市木攤（取代超市手推車！）
      P.r(4, 11, 2.2, 10, 'n').r(17.8, 11, 2.2, 10, 'n');
      P.r(3, 15.6, 18, 5.4, 'a').r(2.4, 14.6, 19.2, 2, 'n');
      poly(P, [[1.6, 11], [22.4, 11], [19, 5], [5, 5]], 'r');
      P.l(8.4, 5.4, 8.4, 10.6, 'y', 1.1, true).l(15.6, 5.4, 15.6, 10.6, 'y', 1.1, true);
      P.e(12, 12.6, 2.4, 2, 'y').d(11.4, 12, 'e', 1.2, 1.2);
    }, { a: '#b47a42' }],

    'ar:tomb': [(P) => {
      // 荒山古墓：蒼苔古石碑＋微光鬼火（取代西洋十字架墓碑！）
      P.e(12, 6.6, 5.8, 3.6, 'a').r(6.2, 6.6, 11.6, 12.8, 'a');
      P.r(3.4, 18.8, 17.2, 3, 'M');
      P.l(12, 8.4, 12, 16, 'k', 1.2, true).d(9.6, 10, 'k', 1.4, 1.4).d(13, 13, 'k', 1.4, 1.4);
      P.e(5.4, 17.4, 2.4, 1.8, 'g').e(18.6, 17.4, 2.4, 1.6, 'g');
      P.flame(19, 9.4, 4.4, 6.6, 'w', 'c');
    }, { a: '#8c909c' }],

    'ar:sword': [(P) => {
      // 孤峰劍冢：雙仙劍插於蒼崖
      P.t(2, 21.6, 12, 12.6, 22, 21.6, 'M');
      P.l(7.6, 17.4, 16.4, 4.4, 'w', 2.4).l(14.6, 3.6, 18.6, 6.4, 'y', 1.8);
      P.l(15.6, 17.4, 7.4, 5.4, 'c', 2.2).l(5.4, 7, 9.4, 4, 'y', 1.8);
    }, {}],

    'ar:xia': [(P) => {
      // 流霞仙島：晚霞浮雲仙島＋斜倚桃花樹＋小金亭
      P.e(12, 19.6, 10, 2.6, 'p').e(12, 17.2, 8.4, 3, 'a');
      P.l(8.4, 16.6, 7.4, 10.6, 'n', 2);
      P.e(7.4, 8.4, 5, 3.6, 'p').e(11, 7.4, 3.6, 2.6, 'w');
      P.r(14.4, 12.6, 4.4, 3.4, 'w').t(13, 13, 20.2, 13, 16.6, 9, 'y');
    }, { a: '#c68a5c' }, fxGlint([[2, 2], [14, 2]], '#ffe8c0')],

    'lc:isle': [(P) => {
      // 蓬萊外島：滄海霧島＋蒼松與小亭（取代熱帶椰子島！）
      P.e(12, 20, 10.6, 2.6, 'u').e(12, 17.6, 8.4, 3.4, 'a');
      P.l(9, 16.6, 9, 10.4, 'n', 1.8).e(9, 8.4, 5, 3.4, 'g').e(9, 5.6, 3.4, 2.4, 'G');
      P.r(14.4, 13, 4.4, 3.4, 'W').t(13, 13.4, 20.2, 13.4, 16.6, 9.6, 'r');
    }, { a: '#7c9664' }],
  });

  // ============================================================
  //  四之二、礦石與冶煉副材料（17 種專屬像素造型）
  // ============================================================
  (function () {
    const { poly, arc, drop, star4, fxGlint, ORE } = Icon51;
    Object.assign(ORE, {
      // ---- 凡品（砂堆造型）----
      tie: [(P) => {
        // 玄鐵砂：粗礪暗鐵原砂堆＋閃亮鐵砂粒
        poly(P, [[2.6, 19.6], [7.4, 11.4], [12.4, 9.6], [17.6, 12], [21.4, 19.6]], 'a');
        P.e(12, 19.4, 9.2, 2.2, 'A');
        P.d(8.4, 13.6, 'w', 1.8, 1.4).d(13.6, 12.4, 'm', 2, 1.6).d(10.6, 16.4, 'k', 2, 1.4).d(15.6, 16.6, 'w', 1.6, 1.4);
        P.d(6, 17, 'k', 1.6, 1.4).d(12, 10.6, 'w', 1.6, 1.2);
      }, { a: '#7c8490' }],

      tong: [(P) => {
        // 赤銅砂：赤褐銅砂礦堆＋亮橙銅粒與些微銅綠
        poly(P, [[2.8, 19.6], [6.6, 12.6], [11.6, 9], [17.4, 11.4], [21.2, 19.6]], 'a');
        P.e(12, 19.4, 9, 2.2, 'A');
        P.d(9, 12.4, 'y', 1.8, 1.4).d(14, 13.6, 'f', 2, 1.6).d(7.4, 16.4, 'g', 1.8, 1.4).d(15.6, 16.4, 'y', 1.6, 1.4);
        P.d(11.6, 10.4, 'w', 1.6, 1.2);
      }, { a: '#c67038' }],

      // ---- 良品 ----
      wujin: [(P) => {
        // 烏金石：厚重玄黑稜石＋裂縫間透出暗金脈紋
        poly(P, [[4.6, 19.4], [3.6, 11.6], [9.4, 5], [16.6, 4.4], [20.4, 11.4], [18.4, 19.6]], 'a');
        P.l(8.4, 7.6, 12.4, 12.4, 'y', 1.3, true).l(12.4, 12.4, 16.4, 10.4, 'y', 1.2, true).l(12.4, 12.4, 10.6, 17.4, 'Y', 1.2, true);
        P.d(8.4, 7, 'e', 1.6, 1.4).d(15, 6.4, 'm', 2, 1.4);
      }, { a: '#3d3e4e' }],

      lingjing: [(P) => {
        // 青靈晶：三柱斜聳的青藍靈晶簇
        poly(P, [[3.4, 20], [5.4, 10.6], [9.4, 9.6], [10.4, 20]], 'b');
        poly(P, [[13.6, 20], [15, 10.4], [19.4, 12], [20.4, 20]], 'b');
        poly(P, [[8, 20.4], [11.6, 3], [15.8, 20.4]], 'a');
        P.l(11.6, 5, 11.6, 18.4, 'w', 1.2, true).d(6.6, 12, 'w', 1.4, 2.4);
      }, { a: '#68d4f0', b: '#3494b8' }, fxGlint([[14, 2]], '#d8f8ff')],

      // ---- 珍品 ----
      hantie: [(P) => {
        // 寒魄鐵：覆滿冰稜霜氣的寒鐵礦錠
        poly(P, [[4, 18.6], [5.4, 9.4], [12, 4.4], [18.6, 9.4], [20, 18.6], [12, 21]], 'a');
        P.t(12, 4.4, 15.6, 9.4, 8.4, 9.4, 'w', true);
        P.l(7, 13.6, 17, 13.6, 'c', 1.4, true).l(12, 9.4, 12, 19.6, 'u', 1.2, true);
        P.d(6.4, 10.4, 'w', 2, 2);
      }, { a: '#8cbce0' }, fxGlint([[2, 3], [14, 2]], '#e4f6ff')],

      yuehua: [(P) => {
        // 月魄銀：彎月形素銀原礦＋月輝星光
        P.e(11.6, 12.2, 8.4, 8.4, 'a').e(16.6, 8.6, 6.2, 6.2, '.');
        P.e(9.4, 13.4, 4.2, 5.2, 'w', true).e(11.4, 12.4, 3.4, 4.2, 'a', true);
        P.d(6.4, 10.6, 'w', 1.8, 2.6).d(16.4, 6.4, 'e', 2, 2);
      }, { a: '#d8dcf4' }, fxGlint([[14, 2], [2, 13]], '#ffffff')],

      // ---- 稀世 ----
      xuanjin: [(P) => {
        // 紫府玄金：紫金交錯的仙金方塊＋玄紫靈紋
        poly(P, [[3.6, 10.4], [12, 4.6], [20.4, 10.4], [12, 15.6]], 'a');
        poly(P, [[3.6, 10.4], [12, 15.6], [12, 21], [3.6, 16.4]], 'b');
        poly(P, [[20.4, 10.4], [12, 15.6], [12, 21], [20.4, 16.4]], 'v');
        P.l(7.6, 9.4, 16.4, 9.4, 'e', 1.2, true).d(11.2, 7.6, 'w', 2, 1.6);
      }, { a: '#e6b842', b: '#9a681e' }, fxGlint([[1, 2], [14, 2]], '#fff0a8')],

      xingyin: [(P) => {
        // 星河秘銀：紫銀星簇＋內嵌閃耀星點
        poly(P, [[4, 18.6], [7.4, 7.6], [12, 3.6], [16.6, 7.6], [20, 18.6], [12, 21]], 'a');
        poly(P, [[7.6, 16.6], [12, 6.6], [16.4, 16.6], [12, 19]], 'b', true);
        P.d(11.2, 9.6, 'w', 2, 2).d(8.6, 14, 'e', 1.6, 1.6).d(14, 13.4, 'c', 1.6, 1.6);
      }, { a: '#a896f6', b: '#52449c' }, fxGlint([[1, 2], [14, 1]], '#f0e8ff')],

      // ---- 傳說（頭目礦石）----
      yuntie: [(P) => {
        // 玄黃神鐵：沉重玄黑神鐵塊＋灼亮玄黃地脈金紋
        poly(P, [[3.6, 18.4], [3, 10.6], [8.6, 4.4], [16.6, 4], [21, 10.4], [19.4, 18.8], [11.6, 21]], 'a');
        P.l(7.4, 6.6, 12.6, 12.6, 'y', 2, true).l(12.6, 12.6, 18, 9.6, 'e', 1.6, true).l(12.6, 12.6, 9.4, 18.6, 'f', 1.6, true);
        P.d(11.4, 11.4, 'w', 2.2, 2);
      }, { a: '#564840' }, fxGlint([[1, 2], [14, 1]], '#ffe888', true)],

      fentian: [(P) => {
        // 離火赤晶：赤紅焰晶柱＋頂端躍動離火
        P.flame(12, 10.6, 9.6, 10, 'y', 'f');
        poly(P, [[5, 20.6], [7.4, 11.4], [12, 7.4], [16.6, 11.4], [19, 20.6]], 'a');
        poly(P, [[8.6, 19.6], [12, 10.4], [15.4, 19.6]], 'f', true);
        P.l(12, 11.6, 12, 18.4, 'e', 1.3, true);
      }, { a: '#e63a20' }, fxGlint([[1, 2], [14, 1]], '#ffdf78', true)],

      longsui: [(P) => {
        // 蒼龍髓：碧青龍紋玉髓晶＋流轉龍氣金點
        poly(P, [[5.4, 19.4], [4, 11.6], [12, 3.4], [20, 11.6], [18.6, 19.4], [12, 21.4]], 'a');
        arc(P, 12, 12.6, 4.6, 0.2, 5.2, 'e', 1.5, true);
        P.e(12, 12.6, 2.4, 2.4, 'w', true).d(8.4, 8, 'c', 2, 2);
      }, { a: '#36b8a4' }, fxGlint([[1, 2], [14, 2]], '#c8fff4', true)],

      xingchen: [(P) => {
        // 九天星砂：燦金星砂流光堆＋四角大星芒
        poly(P, [[3, 19.6], [7.6, 11.6], [12, 9.6], [16.4, 11.6], [21, 19.6]], 'a');
        P.e(12, 19.4, 8.8, 2.2, 'Y');
        star4(P, 12, 7.4, 5.4, 'w');
        P.d(7.4, 15.6, 'w', 1.8, 1.6).d(14.6, 14.6, 'c', 1.8, 1.6).d(11.4, 17, 'e', 2, 1.6);
      }, { a: '#f4d668' }, fxGlint([[1, 2], [14, 2]], '#fffce0', true)],

      hunyu: [(P) => P.dots(['.......hhab.....', '.....hhhaabb....', '...hhhaaahbbb...', '..hhhaacaahbbb..', '..haaacCaaahbb..', '.hhaacaccaaahbd.', '.haaacccwcaabhd.', '.haaacwwwcaabdd.', '.haaacwwwcabbdd.', '.aaaaccwccabbdd.', '.aaaaaccCabbddd.', '..bbaaaaabbddd..', '...bbbbbbbbdd...', '....bbbbbddd....'], 0, 1), { h: '#c0a4e8', a: '#8460b4', b: '#553880', c: '#5ae0a0', C: '#2c9c70', d: '#34204c', w: '#e4fff0' }, fxGlint([[1, 2], [14, 2]], '#b8ffdf', true)],   // 幽冥魂玉：暗紫色的玉，裡面有一團綠色的魂火

      // ---- 冶煉副材料（4 種催化晶石）----
      huowen: [(P) => {
        // 火紋石：圓厚火山黑石＋清晰赤橘火焰紋路
        P.e(12, 12.6, 8.4, 7.6, 'b');
        P.l(6.4, 14.6, 10.6, 10.4, 'a', 2, true).l(10.6, 10.4, 14, 14.4, 'a', 2, true).l(14, 14.4, 17.6, 9.4, 'f', 1.8, true);
        P.d(10, 9.6, 'y', 1.8, 1.8).d(14, 13.6, 'y', 1.6, 1.6);
      }, { a: '#e6642c', b: '#523834' }],

      rongxin: [(P) => {
        // 熔心晶：菱形赤橙晶體＋核心熾白熔心
        poly(P, [[12, 2.6], [20, 12], [12, 21.4], [4, 12]], 'a');
        poly(P, [[12, 6], [16.6, 12], [12, 18], [7.4, 12]], 'f', true);
        P.e(12, 12, 2.8, 2.8, 'e', true).d(11.2, 11.2, 'w', 1.6, 1.6);
      }, { a: '#f08232' }, fxGlint([[14, 2]], '#ffe898')],

      tiangong: [(P) => {
        // 天工玉髓：八角溫潤碧玉髓佩核＋金絲雲紋
        poly(P, [[8, 3.4], [16, 3.4], [20.6, 8], [20.6, 16], [16, 20.6], [8, 20.6], [3.4, 16], [3.4, 8]], 'a');
        P.e(12, 12, 5.4, 5.4, 'b', true).e(12, 12, 3, 3, 'e', true);
        P.l(8.4, 6.4, 15.6, 6.4, 'y', 1.1, true).l(8.4, 17.6, 15.6, 17.6, 'y', 1.1, true);
        P.d(10.6, 10.6, 'w', 1.8, 1.8);
      }, { a: '#76d8b4', b: '#328c70' }, fxGlint([[1, 2], [14, 1]], '#e0fff4')],

      hongmeng: [(P) => {
        // 鴻蒙晶核：紫白仙光八面晶核＋環繞金紫仙環
        arc(P, 12, 12, 9.2, -0.3, 3.4, 'y', 1.6);
        poly(P, [[12, 2.4], [19.4, 12], [12, 21.6], [4.6, 12]], 'a');
        poly(P, [[12, 5.6], [16, 12], [12, 18.4], [8, 12]], 'v', true);
        P.e(12, 12, 3, 3, 'w', true);
        arc(P, 12, 12, 9.2, 2.8, 6.2, 'c', 1.5);
      }, { a: '#efe6ff' }, fxGlint([[1, 2], [14, 1], [13, 13]], '#ffffff', true)],
    });
  })();

  // ============================================================
  //  四之三、防具（22 件專屬仙俠像素造型）
  // ============================================================
  (function () {
    const { PI, poly, arc, leaf, star4, fxGlint, ARMOR } = Icon51;
    // 輔助：護甲基本身軀／道袍基本輪廓
    const armorBody = (P, col = 'a', trim = 'b') => {
      P.r(6, 5.4, 12, 13.4, col);
      P.t(6, 5.4, 2.4, 8.6, 6, 12, col).t(18, 5.4, 21.6, 8.6, 18, 12, col);
      P.e(12, 5.4, 3.2, 1.8, '.');
      P.r(5.4, 17.2, 13.2, 2.8, trim);
      return P;
    };
    const robeBody = (P, col = 'a', trim = 'b') => {
      poly(P, [[7.4, 4.4], [16.6, 4.4], [21.6, 11.4], [18.4, 13.4], [16.6, 10.4], [18.4, 20.6], [5.6, 20.6], [7.4, 10.4], [5.6, 13.4], [2.4, 11.4]], col);
      P.l(9.4, 4.8, 13.6, 12.6, trim, 1.4, true).l(14.6, 4.8, 12, 9.6, trim, 1.3, true);
      P.r(6.6, 13, 10.8, 2.2, trim, true);
      return P;
    };

    Object.assign(ARMOR, {
      // ---- 一般防具（11 件）----
      leather: [(P) => {
        // 牛皮短甲：棕褐厚實牛皮胸甲＋銅釘與束腰皮帶
        armorBody(P, 'a', 'b');
        P.r(6.6, 13.4, 10.8, 2.2, 'n', true).d(11, 13.6, 'y', 2, 1.8);
        P.d(8, 8.4, 'y', 1.4, 1.4).d(14.6, 8.4, 'y', 1.4, 1.4).d(8, 11.4, 'y', 1.4, 1.4).d(14.6, 11.4, 'y', 1.4, 1.4);
      }, { a: '#9e683a', b: '#683e1e' }],

      softarmor: [(P) => {
        // 軟蝟甲：玄黑金邊緊身軟甲＋密布短金刺
        armorBody(P, 'a', 'y');
        for (const [x, y] of [[8, 8.4], [12, 8], [16, 8.4], [7.6, 12], [11.6, 12], [15.6, 12], [9.4, 15.2], [14.4, 15.2]]) {
          P.t(x - 1, y + 1.2, x + 1, y + 1.2, x, y - 1.4, 'y', true);
        }
        P.d(11.4, 10, 'e', 1.4, 1.4);
      }, { a: '#36323e' }],

      chainmail: [(P) => {
        // 鎖子甲：銀灰細密鎖環鎧＋靛藍布領與交錯銀環
        armorBody(P, 'a', 'u');
        P.r(8.4, 4.8, 7.2, 2.2, 'u', true);
        for (const y of [8.6, 11.4, 14.2]) for (const x of [7.6, 10.6, 13.6, 16]) P.d(x, y, 'w', 1.4, 1.4);
        for (const y of [10, 12.8]) for (const x of [9, 12, 15]) P.d(x, y, 'M', 1.4, 1.4);
      }, { a: '#96a0b0' }],

      heartmirror: [(P) => {
        // 護心鏡：圓形亮銀銅邊護心寶鏡＋朱紅繫帶
        P.l(4.4, 4.4, 19.6, 19.6, 'r', 2).l(19.6, 4.4, 4.4, 19.6, 'r', 2);
        P.e(12, 12, 8.2, 8.2, 'y').e(12, 12, 6.2, 6.2, 'a', true);
        P.l(8.4, 8.4, 14.6, 14.6, 'w', 1.8, true).d(8.6, 8, 'w', 2.2, 2);
      }, { a: '#d4e2f0' }, fxGlint([[14, 2]], '#ffffff')],

      scalemail: [(P) => {
        // 魚鱗甲：青銅亮銀魚鱗片層疊鎧甲＋朱紅肩帶
        armorBody(P, 'a', 'r');
        P.r(6.4, 5.4, 2.2, 4, 'r', true).r(15.4, 5.4, 2.2, 4, 'r', true);
        for (const y of [9.6, 12.4, 15.2]) for (const x of [8, 12, 16]) P.e(x, y, 2, 1.4, 'b', true);
        P.d(11.2, 10, 'w', 1.6, 1.4);
      }, { a: '#7c909c', b: '#c8d6de' }],

      cloudrobe: [(P) => {
        // 流雲道袍：天青道袍＋白雲捲紋與金黃道帶
        robeBody(P, 'a', 'y');
        P.e(9, 17.6, 2.8, 1.4, 'w', true).e(14.4, 18.2, 3, 1.4, 'w', true);
        P.d(4.4, 10.6, 'w', 2, 1.4).d(17.6, 10.6, 'w', 2, 1.4);
      }, { a: '#569cd8' }],

      tortoise: [(P) => {
        // 玄龜甲：墨綠厚重龜甲＋六角龜紋與古金鑲邊
        P.e(12, 12.6, 8.6, 9.2, 'y').e(12, 12.6, 6.8, 7.4, 'a', true);
        const H = [[12, 8.6], [15.4, 10.6], [15.4, 14.6], [12, 16.6], [8.6, 14.6], [8.6, 10.6]];
        for (let i = 0; i < 6; i++) {
          const [x1, y1] = H[i], [x2, y2] = H[(i + 1) % 6];
          P.l(x1, y1, x2, y2, 'b', 1, true);
          P.l(x1, y1, 12 + (x1 - 12) * 1.9, 12.6 + (y1 - 12.6) * 1.9, 'b', 0.9, true);
        }
        P.d(10.6, 10.4, 'e', 2, 1.6);
      }, { a: '#2e6854', b: '#7cd4a8' }],

      coldiron: [(P) => {
        // 寒鐵重鎧：冰藍玄鐵厚重肩甲重鎧＋護心冰菱
        armorBody(P, 'a', 'b');
        P.e(4.4, 8, 3, 2.8, 'b').e(19.6, 8, 3, 2.8, 'b');
        poly(P, [[12, 8], [15.2, 12], [12, 16], [8.8, 12]], 'c', true);
        P.d(11.2, 10.4, 'w', 1.6, 2);
      }, { a: '#52789c', b: '#94c4e8' }, fxGlint([[14, 2]], '#d8f4ff')],

      silkguard: [(P) => {
        // 天蠶衣：瑩白蠶絲內甲＋金雲滾邊
        robeBody(P, 'a', 'y');
        P.l(7.6, 16.4, 16.4, 16.4, 'e', 1.2, true).d(9.6, 9, 'w', 2.4, 2.4).d(11, 13.4, 'c', 2, 1.6);
      }, { a: '#f0efe6' }, fxGlint([[2, 2], [14, 2]], '#fff8d0')],

      jadeshroud: [(P) => {
        // 金縷玉衣：碧玉甲片＋金絲編綴＋仙輝
        robeBody(P, 'a', 'y');
        for (const y of [8.4, 11.4, 15.6, 18.4]) P.l(6.4, y, 17.6, y, 'y', 0.9, true);
        P.l(12, 7.6, 12, 19.6, 'y', 0.9, true);
        P.d(8.4, 9.4, 'w', 2, 1.6).d(13.6, 16.4, 'e', 1.8, 1.6);
      }, { a: '#54c898' }, fxGlint([[1, 2], [14, 1]], '#e4fff0', true)],

      mingwang: [(P) => {
        // 不動明王甲：鎏金赤紅明王重鎧＋背焰＋胸前金輪梵印
        P.flame(12, 7.4, 12, 7, 'f', 'y');
        armorBody(P, 'a', 'r');
        P.e(4.4, 8.6, 3.2, 2.8, 'r').e(19.6, 8.6, 3.2, 2.8, 'r');
        P.e(12, 12, 3.6, 3.6, 'r', true).e(12, 12, 2, 2, 'e', true);
      }, { a: '#e6b234' }, fxGlint([[1, 2], [14, 1]], '#fff4a0', true)],

      // ---- 異種防具（9 件）----
      xuangu: [(P) => {
        // 玄骨甲：象牙白排骨胸甲＋暗褐皮繩縛結
        armorBody(P, 'b', 'n');
        for (const y of [8.4, 11.4, 14.4]) {
          P.r(6.6, y, 4.6, 2, 'a', true).r(12.8, y, 4.6, 2, 'a', true);
        }
        P.r(11, 7.6, 2, 9.6, 'n', true);
      }, { a: '#ece4d0', b: '#52443a' }],

      huwei: [(P) => {
        // 狐衛銀甲：修身亮銀輕鎧＋朱紅領結與狐紋護肩
        armorBody(P, 'a', 'r');
        P.t(3.4, 6.4, 7.4, 5.4, 5.4, 10, 'w').t(20.6, 6.4, 16.6, 5.4, 18.6, 10, 'w');
        P.t(10, 7, 14, 7, 12, 11, 'r', true).d(11.2, 12.6, 'y', 1.8, 1.8);
      }, { a: '#d4dce8' }],

      tieyu: [(P) => {
        // 鐵羽衣：深鋼藍金屬羽片層疊披衣＋銀亮羽鋒
        robeBody(P, 'a', 'm');
        for (const y of [9, 12.4, 16]) {
          P.t(6.4, y, 10.6, y, 8.4, y + 3.4, 'b', true);
          P.t(13.4, y, 17.6, y, 15.6, y + 3.4, 'b', true);
        }
        P.d(11.2, 10, 'w', 1.8, 2);
      }, { a: '#465874', b: '#94acc4' }],

      xuantie: [(P) => {
        // 玄鐵披甲：漆黑厚重玄鐵戰甲＋鐵灰護肩與暗紅戰裙
        armorBody(P, 'a', 'R');
        P.r(2.4, 6.4, 4.2, 4.6, 'M').r(17.4, 6.4, 4.2, 4.6, 'M');
        P.l(8.4, 9, 15.6, 9, 'm', 1.4, true).l(12, 7.4, 12, 16, 'm', 1.4, true);
        P.d(7.4, 7.4, 'w', 1.4, 1.4);
      }, { a: '#343640' }],

      pantao: [(P) => {
        // 蟠桃木甲：溫潤紅褐仙桃木甲＋粉紅桃花與綠葉浮雕
        armorBody(P, 'a', 'g');
        leaf(P, 7.4, 15, 16.6, 8.4, 2.2, 'g', true);
        P.e(10, 10.4, 2.4, 2.4, 'p', true).e(14.6, 13.4, 2.4, 2.4, 'p', true);
        P.d(9.4, 9.8, 'y', 1.2, 1.2).d(14, 12.8, 'y', 1.2, 1.2);
      }, { a: '#9c5c3a' }],

      bingjia: [(P) => {
        // 萬年冰甲：剔透冰藍晶鎧＋雙肩尖聳冰稜
        armorBody(P, 'a', 'u');
        P.t(2, 8.6, 7.4, 8.6, 3.6, 2.4, 'w').t(22, 8.6, 16.6, 8.6, 20.4, 2.4, 'w');
        poly(P, [[12, 7.4], [15.4, 12], [12, 16.6], [8.6, 12]], 'w', true);
        P.d(11.2, 11.2, 'c', 1.8, 1.8);
      }, { a: '#7cd0f8' }, fxGlint([[1, 2], [14, 2]], '#e8faff')],

      qianjing: [(P) => {
        // 千鏡衣：銀紫仙錦衣＋衣身綴滿數枚亮銀小圓鏡
        robeBody(P, 'a', 'y');
        for (const [x, y] of [[9.4, 9.6], [14.6, 9.6], [12, 13.4], [8.6, 17.2], [15.4, 17.2]]) {
          P.e(x, y, 2, 2, 'w', true).d(x - 0.6, y - 0.6, 'c', 1, 1);
        }
      }, { a: '#7a68b4' }, fxGlint([[2, 3], [14, 2]], '#ffffff')],

      qianlou: [(P) => {
        // 千漏龜甲：金銅玄龜神甲＋星沙刻漏金紋與青光
        P.e(12, 12.6, 8.8, 9.4, 'y').e(12, 12.6, 7, 7.6, 'a', true);
        P.t(8.4, 8, 15.6, 8, 12, 12.6, 'c', true).t(8.4, 17.2, 15.6, 17.2, 12, 12.6, 'e', true);
        P.l(7, 12.6, 17, 12.6, 'y', 1.1, true).d(11.2, 11.8, 'w', 1.8, 1.8);
      }, { a: '#524438' }, fxGlint([[1, 2], [14, 1]], '#fff4a8', true)],

      kelou: [(P) => {
        // 刻漏道袍：古銅色道袍＋前襟金銅水漏刻度紋與青玉腰墜（v246 從深藍改成古銅，跟星紋法衣分開）
        robeBody(P, 'a', 'y');
        P.l(12, 8.6, 12, 19.4, 'c', 1.3, true);
        for (const y of [10, 12.6, 15.4, 18]) P.l(9.6, y, 14.4, y, 'y', 1, true);
        P.d(11, 13.4, 'e', 2, 2);
      }, { a: '#7c5438' }, fxGlint([[14, 2]], '#c8f0ff')],

      // ---- 冶煉防具（2 件）----
      lingpao: [(P) => {
        // 靈紋布袍：淡青素布長袍＋衣襟發光的青藍靈晶織紋
        robeBody(P, 'a', 'c');
        poly(P, [[12, 8.4], [14.4, 11.6], [12, 14.8], [9.6, 11.6]], 'w', true);
        P.l(8.4, 17.6, 15.6, 17.6, 'c', 1.2, true);
      }, { a: '#7eb8b0' }],

      xingyi: [(P) => {
        // 星紋法衣：深藍紫星夜法衣＋銀白星宿連線與金星芒
        robeBody(P, 'a', 'y');
        P.l(8.4, 17.4, 11.6, 11.4, 'w', 0.9, true).l(11.6, 11.4, 15.6, 15.4, 'w', 0.9, true);
        P.d(7.8, 16.8, 'e', 1.8, 1.8).d(10.8, 10.6, 'w', 2, 2).d(14.8, 14.8, 'c', 1.8, 1.8);
      }, { a: '#3a3478' }, fxGlint([[1, 2], [14, 2]], '#f0ecff')],
    });
  })();

  // ============================================================
  //  四之四、異種與冶煉兵器（13 件）與 飾品（19 件）專屬造型
  // ============================================================
  (function () {
    const { PI, poly, arc, leaf, drop, star4, fan, fxGlint, WEAP, TRINK } = Icon51;
    Object.assign(WEAP, {
      hanyuqin: [(P) => {
        // 寒玉琴：斜放的長琴，看得到兩條亮弦、琴額和穗子（v201 重畫，原本像一卷布）
        for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {   // p 橫著量、q 順著琴身量
          const p = x + y, q = x - y; if (q < -11 || q > 11 || p < (q < -8 || Math.abs(q + 1) < 2 ? 12 : 11) || p > (q < -9 ? 17 : 18)) continue;
          P.put(x, y, q > 8 ? (p > 16 ? 'b' : 'c') : q > 6 ? 'U' : p === 13 || p === 16 ? 'w' : p === 11 ? 'h' : p > 16 ? 'd' : p === 12 ? 'a' : 'b', true);
        }
        P.dots(['r', 'r', 'r', 'R', 'R'], 14, 5);
      }, { a: '#7cc0ec', b: '#4a90c8', d: '#2a5c90', w: '#f0fbff', c: '#dff6ff', h: '#ffffff', U: '#2a5c90', r: '#e8f0f8', R: '#a8c4e0' }, fxGlint([[2, 3]], '#e8faff', true)],

      shuya: [(P) => {
        // 鼠牙匕：微彎金齒鼠王門牙匕首＋麻繩纏柄
        poly(P, [[7.6, 14.4], [12.4, 9.4], [20.4, 3.6], [17.4, 12], [11, 17]], 'a');
        P.l(10.4, 12.4, 19.4, 4.8, 'w', 1.2, true);
        P.l(6.6, 12.6, 11.4, 17.4, 'n', 2).l(4, 20, 8.6, 15.4, 'N', 2.4);
        P.d(5.4, 17.4, 'y', 1.6, 1.6);
      }, { a: '#f0cc58' }],

      chijian: [(P) => {
        // 劍痴遺劍：微缺古劍＋幽紫劍魂霧氣＋破紅劍穗
        P.l(7, 17, 20.4, 3.6, 'a', 2.6).d(15, 7, '.', 1.6, 1.6);
        P.l(8.4, 15.6, 19.4, 4.6, 'w', 0.8, true);
        P.l(4.6, 14, 10, 19.4, 'b', 2).l(3.4, 20.6, 7.2, 16.8, 'k', 2);
        P.e(14.4, 12.6, 3.4, 2.2, 'v').l(4.6, 19.4, 2.4, 22, 'r', 1.4);
      }, { a: '#92a8c0', b: '#5c4e7c' }],

      zhunu: [(P) => {
        // 機蛛絲弩：青銅機關連弩＋銀亮鋼絲弦與箭矢，機關的地方迸著電光
        P.l(4, 19.6, 19.6, 4.4, 'a', 2.6);
        arc(P, 14.6, 9.4, 7.6, PI * 0.65, PI * 1.85, 'b', 2.2);
        P.l(7.6, 7.6, 16.4, 16.4, 'w', 1, true);
        P.t(18, 2.4, 21.6, 2.4, 20.4, 6, 'w');
        P.e(12, 12, 2.4, 2.4, 'y', true);
        P.t(22, 11.6, 16.4, 17.5, 20.6, 17.5, 'y').t(17, 21.6, 22.4, 15.7, 18.2, 15.7, 'y');
      }, { a: '#9e703c', b: '#6c7c8e' }],

      longxu: [(P) => P.dots(['.....Y.yy.......', '....yyyryaaa....', '....YyyyYbaabaa.', '.....YY.abaabaA.', '....nN..abaabaA.', '....nN..abaabaA.', '...nN...aabaabA.', '...nN....abaabA.', '..nN..y..abaabA.', '..nN.y...abaabA.', '.nN..y...aba.bA.', '.nN...y..a.a.bA.', '.yY..yY....a.b..', '.Y..............'], 0, 1), { Y: '#b8801c', y: '#ffd860', r: '#e04830', a: '#dcf8fc', b: '#6cc8e0', A: '#2c7cac', n: '#f0ece0', N: '#8c98a8' }, fxGlint([[13, 1]], '#d8f8ff')],   // 龍鬚拂塵：金色的龍頭咬著柄，水色的塵尾，旁邊垂著兩根金色的龍鬚

      rongmai: [(P) => {
        // 熔脈重錘：厚重黑曜礦岩錘頭＋灼亮赤紅熔岩裂脈
        P.l(4, 20, 12.4, 11.6, 'n', 2.6);
        poly(P, [[7.4, 8.6], [15.4, 2.6], [21.4, 8.6], [13.4, 14.6]], 'a');
        P.l(10.6, 7.4, 15.4, 8.6, 'r', 1.8, true).l(15.4, 8.6, 17.6, 5.4, 'f', 1.6, true).d(14, 7.6, 'e', 2, 1.8);
      }, { a: '#463c42' }, fxGlint([[14, 2]], '#ffaa44')],

      minghuo: [(P) => {
        // 冥火鈴：黑角雕空法鈴＋鈴口躍出幽綠冥火
        P.r(10.6, 2.4, 2.8, 3.6, 'k').e(12, 10.6, 6.4, 5.8, 'a').r(5.6, 10.6, 12.8, 4.4, 'a');
        P.r(4.6, 14.6, 14.8, 1.8, 'v');
        P.flame(12, 21.6, 6.8, 7.2, 'e', 'g');
        P.d(8.6, 9, 'v', 2, 2);
      }, { a: '#362e40' }, fxGlint([[14, 2]], '#98ffc4')],

      jiuxiaoji: [(P) => {
        // 九霄雷戟：金白雷鵬長戟＋雙側銀羽翼月牙刃＋纏繞金雷
        P.l(4, 20.6, 19.6, 5, 'y', 2.2).t(17, 4.6, 21.6, 2.4, 19.4, 7, 'w');
        P.t(11.4, 11.4, 13.6, 4.6, 17.6, 9.6, 'a').t(12.6, 12.6, 19.4, 10.4, 14.4, 16.4, 'a');
        P.l(6.4, 11, 10.4, 13, 'e', 1.5).l(10.4, 13, 8.6, 17.4, 'e', 1.5);
      }, { a: '#e6f0ff' }, fxGlint([[1, 2], [14, 1]], '#fff6a8', true)],

      leiling: [(P) => {
        // 雷翎符：玄藍雷符紙＋夾著閃亮金白雷鵬小翎毛
        P.r(5.6, 2.6, 10.6, 18.8, 'a');
        P.l(12.4, 5.4, 9.4, 11.4, 'y', 1.5, true).l(9.4, 11.4, 13.4, 11.4, 'y', 1.5, true).l(13.4, 11.4, 10, 17.6, 'y', 1.5, true);
        leaf(P, 11, 17, 20.4, 4.4, 2.8, 'w');
        P.l(11.6, 16.4, 19.6, 5.4, 'y', 1, true);
      }, { a: '#3658a4' }, fxGlint([[14, 2]], '#fff498')],

      shanhu: [(P) => {
        // 赤珊瑚鈴：分岔的朱紅珊瑚枝掛著小鈴，下面是一圈藍色的浪
        P.l(12, 3, 12, 8.6, 'a', 2.4).l(12, 6.4, 6.4, 3.6, 'a', 2).l(12, 6, 17.6, 3.6, 'a', 2);
        P.e(12, 12.6, 5.8, 5, 'a').r(6.2, 12.6, 11.6, 3.6, 'a').d(9, 11.6, 'w', 1.8, 1.8);
        P.r(3.6, 17, 16.8, 3.6, 'u').e(5, 16.8, 2.2, 1.6, 'u').e(12, 16.6, 2.4, 1.6, 'u').e(19, 16.8, 2.2, 1.6, 'u');
        P.l(4, 17.4, 8, 18.6, 'c', 1.1, true).l(10, 17.4, 14, 18.6, 'c', 1.1, true).l(16, 17.4, 20, 18.6, 'c', 1.1, true);
      }, { a: '#e24448' }, fxGlint([[2, 3]], '#d8f6ff')],

      // 靈晶扇：月白色的扇面，鑲著三片發光的靈晶，扇骨鎏金
      lingshan: [(P) => fan(P, [[4, 4, 'c'], [4, 5, 'C'], [3, 4, 'w'], [3, 5, 'c'], [8, 6, 'c'], [8, 7, 'C'], [7, 6, 'w'], [7, 7, 'c'], [10, 10, 'w'], [11, 10, 'c'], [10, 11, 'c'], [11, 11, 'C']]), { a: '#e4eef8', b: '#b4c8e4', t: '#f4d870', n: '#f0d070', y: '#ffffff', r: '#7cd4e4', w: '#ffffff', c: '#5cc8e8', C: '#3494c0' }, fxGlint([[13, 2]], '#fffbe0')],

      xingling: [(P) => {
        // 驚雷鈴：靛藍的法鈴，鈴身一道亮黃的雷紋
        P.e(12, 4.4, 2.4, 2, 'y').e(12, 11.4, 6.4, 5.6, 'a').r(5.6, 11.4, 12.8, 5.2, 'a');
        P.r(4.6, 16.2, 14.8, 2, 'y').d(11, 18.6, 'e', 2.2, 2.2);
        P.l(13.6, 7, 10.2, 11.4, 'e', 1.5, true).l(10.2, 11.4, 13.8, 12, 'e', 1.5, true).l(13.8, 12, 10.6, 16, 'e', 1.5, true);
        P.t(6.2, 1.5, 1.5, 6.6, 5, 6.6, 'y').t(2, 10.1, 6.5, 5, 3, 5, 'y');
        P.t(22.2, 1.5, 17.4, 6.6, 21, 6.6, 'y').t(18, 10.1, 22.6, 5, 19, 5, 'y');
      }, { a: '#4c44a4' }, fxGlint([[1, 2], [14, 2]], '#fffbd0')],

      jiuyou: [(P) => {
        // 九幽魂鈴：幽綠冥玉法鈴＋黑紫魂環與無聲波動
        arc(P, 12, 13, 9.2, -0.3, 3.4, 'v', 1.4);
        P.r(10.6, 2.6, 2.8, 3.4, 'k').e(12, 11.4, 6, 5.4, 'a').r(6, 11.4, 12, 5, 'a');
        P.r(5, 16, 14, 1.8, 'k').d(11, 18.4, 'c', 2.2, 2.2);
        P.d(9.6, 10.6, 'w', 2, 2.2);
      }, { a: '#3ad492' }, fxGlint([[1, 2], [14, 1]], '#b4ffe0', true)],
    });

    Object.assign(TRINK, {
      xiewei: [(P) => {
        // 蠍尾晶墜：紫晶彎蠍尾刺掛墜＋尾尖毒光
        P.l(12, 2, 12, 5.6, 'r', 1.4);
        arc(P, 12, 12.6, 6, -PI * 0.2, PI * 1.15, 'a', 4);
        P.t(15, 7, 20.4, 5.4, 18.4, 10.4, 'g');
        P.d(18, 6, 'e', 1.6, 1.6);
      }, { a: '#8c54c8' }],

      sanmu: [(P) => {
        // 三目石：橢圓古石中央鑲嵌睜開的金色豎瞳靈眼
        P.e(12, 12, 7.6, 9.2, 'a');
        P.e(12, 12, 4.4, 6.2, 'y', true).e(12, 12, 1.8, 4.6, 'k', true);
        P.d(10.6, 9.4, 'w', 1.8, 1.8);
      }, { a: '#686e7e' }],

      baimei: [(P) => {
        // 紫霧菌絲：紫霧小傘菇＋垂落發光紫粉菌絲
        P.e(12, 8.6, 8, 4.8, 'a').r(4, 9.6, 16, 3.6, '.');
        P.r(10.2, 9.6, 3.6, 9.4, 'W');
        P.l(7, 10, 6.4, 19.6, 'p', 1.4).l(17, 10, 17.6, 19.6, 'p', 1.4).l(12, 18.6, 12, 21.4, 'v', 1.4);
        P.d(9, 6.4, 'p', 1.8, 1.6).d(14, 7, 'w', 1.6, 1.4);
      }, { a: '#884cc4' }],

      chihu: [(P) => {
        // 赤狐香囊：朱紅刺繡香囊＋金邊狐耳頂飾＋紅穗
        P.t(6.4, 9.4, 8, 3.4, 11.4, 8.4, 'a').t(17.6, 9.4, 16, 3.4, 12.6, 8.4, 'a');
        P.e(12, 13.6, 6.8, 5.8, 'a').r(8, 8.4, 8, 1.8, 'y');
        P.d(11, 12.6, 'e', 2.4, 2.4).l(12, 19.4, 12, 22.4, 'r', 2);
      }, { a: '#dc4430' }],

      daoyao: [(P) => {
        // 搗藥玉杵：溫潤青白月宮玉藥杵＋紅絲結穗
        P.l(5.4, 18.6, 18.6, 5.4, 'a', 3.4);
        P.e(5.4, 18.6, 3.6, 3.6, 'a').e(18.6, 5.4, 2.8, 2.8, 'w');
        P.l(9.6, 10.6, 13.4, 14.4, 'r', 1.8, true).l(13.4, 14.4, 15.6, 18.6, 'r', 1.4);
        P.d(11, 9.6, 'w', 2.4, 1.6);
      }, { a: '#d4f2e4' }],

      xingsha: [(P) => {
        // 星砂囊：深藍星夜錦囊＋撒出閃亮金銀星砂
        P.t(8, 4.4, 16, 4.4, 12, 9.4, 'a').e(11.4, 15.4, 7.2, 5.8, 'a');
        P.r(7.6, 8.6, 8, 1.8, 'y');
        P.d(9.6, 14, 'e', 2, 2).d(13.4, 15.6, 'w', 1.6, 1.6).d(18.4, 8.6, 'e', 2, 2).d(19.6, 13.4, 'c', 1.6, 1.6);
      }, { a: '#324088' }, fxGlint([[14, 2]], '#fff6a8')],

      helin: [(P) => {
        // 仙鶴翎：修長潔白丹頂鶴長羽＋墨黑羽尖與朱紅靈印
        leaf(P, 4.6, 19.6, 19.6, 4.4, 4.6, 'w');
        P.t(15.4, 4.6, 20.6, 3.6, 19.4, 8.6, 'k');
        P.l(4, 20.2, 18.6, 5.4, 'W', 1.1, true).d(12, 10.6, 'r', 2.2, 2.2);
      }, {}, fxGlint([[14, 2]], '#ffffff')],

      huozong: [(P) => {
        // 火鬃鈴：赤銅戰馬圓鈴＋燃燒橘紅馬鬃流蘇
        P.e(12, 9.6, 6.4, 6.4, 'a').l(7, 11.4, 17, 11.4, 'k', 1.4, true).d(11.2, 10.6, 'k', 1.8, 1.8);
        P.flame(12, 21.4, 8, 7.4, 'y', 'r');
        P.d(9, 6.6, 'w', 2, 1.8);
      }, { a: '#d48234' }],

      canshuai: [(P) => {
        // 殘帥令：斜裂缺角的古銅帥字令牌＋朱紅殘穗
        poly(P, [[6.4, 3.4], [17.6, 3.4], [17.6, 12.6], [12.4, 18.6], [6.4, 18.6]], 'a');
        P.r(8.6, 6.4, 6.8, 8.4, 'b', true).l(12, 7.4, 12, 13.6, 'y', 1.4, true).l(9.6, 9.6, 14.4, 9.6, 'y', 1.2, true);
        P.l(12, 18.6, 12, 22, 'r', 2);
      }, { a: '#b08642', b: '#5c3c1e' }],

      jiaolei: [(P) => {
        // 鮫淚黑珠：清藍海浪托起渾圓泛紫暈光的深海黑珍珠
        P.e(12, 19, 9.2, 2.8, 'u').e(12, 17.6, 7, 2.2, 'c');
        P.e(12, 11.4, 6.8, 6.8, 'a').e(10.6, 9.6, 3.4, 3.4, 'v', true);
        P.d(8.6, 7.6, 'w', 2.2, 2.2);
      }, { a: '#242236' }, fxGlint([[14, 2]], '#d8e8ff')],

      mingdeng: [(P) => {
        // 冥燈墜：彎鉤細提梁吊著一盞幽藍冥火魚燈
        arc(P, 12, 6, 4.4, PI, PI * 2, 'y', 1.4);
        P.r(8.4, 6.4, 7.2, 2, 'k').r(7, 8.4, 10, 9.4, 'k').r(8.4, 17.8, 7.2, 2, 'k');
        P.r(8.6, 9.6, 6.8, 7, 'c', true).e(12, 13.2, 2.2, 2.6, 'w', true);
        P.l(12, 19.8, 12, 22.4, 'c', 1.4);
      }, {}, fxGlint([[1, 3], [14, 2]], '#a8f8ff')],

      zhinian: [(P) => {
        // 執念心結：紫紅交纏的心形死結＋幽光
        P.e(8.6, 10.6, 4.4, 4.4, 'a').e(15.4, 10.6, 4.4, 4.4, 'a');
        P.t(4.6, 11.6, 19.4, 11.6, 12, 19.6, 'a');
        P.l(8.4, 9.6, 15.6, 14.6, 'v', 1.6, true).l(15.6, 9.6, 8.4, 14.6, 'v', 1.6, true);
        P.d(11, 11.4, 'e', 2, 2);
      }, { a: '#a42c54' }],

      tiexin: [(P) => {
        // 鐵心齒輪：精鐵八齒機關齒輪＋纏繞翠綠藤蔓
        P.r(10.2, 2, 3.6, 20, 'a').r(2, 10.2, 20, 3.6, 'a');
        P.l(5, 5, 19, 19, 'a', 3.4).l(19, 5, 5, 19, 'a', 3.4);
        P.e(12, 12, 7, 7, 'a').e(12, 12, 3, 3, '.');
        arc(P, 12, 12, 7.6, 0.2, 2.8, 'g', 1.6);
        P.d(16.6, 16.4, 'g', 2.2, 2);
      }, { a: '#7c8696' }],

      shiying: [(P) => {
        // 噬影牙：彎銳漆黑巨犬牙墜＋紫黑影氣纏繞
        P.l(12, 2, 12, 5.4, 'v', 1.5);
        poly(P, [[7.4, 5.4], [15.4, 5.4], [17.4, 13.4], [12.4, 21.4], [9, 14.4]], 'a');
        P.r(7.2, 5, 8.4, 2.4, 'y');
        P.l(10.6, 9, 12.6, 18.6, 'v', 1.4, true).d(9.4, 8, 'w', 1.6, 2);
      }, { a: '#2c243a' }, fxGlint([[1, 2], [14, 1]], '#c898ff', true)],

      xueshan: [(P) => {
        // 血珊瑚枝：分岔鮮紅血珊瑚枝條＋晶亮血露
        P.l(12, 21, 12, 9.6, 'a', 2.8).l(12, 14.6, 5.4, 7.6, 'a', 2.4).l(12, 12.6, 18.6, 6.4, 'a', 2.4);
        P.l(7.6, 9.6, 9, 4.4, 'a', 2).l(16, 8.6, 14.6, 3.6, 'a', 2);
        P.d(5.4, 12, 'r', 2, 2.6).d(17.6, 11.4, 'p', 1.8, 2);
      }, { a: '#d82834' }, fxGlint([[1, 2], [14, 1]], '#ffb8c0', true)],

      danxia: [(P) => {
        // 丹霞火珠：赤橙流霞旋紋火珠＋環繞橘金火環
        arc(P, 12, 12, 9.2, -0.4, 3.2, 'y', 1.6);
        P.e(12, 12, 7.2, 7.2, 'a').e(12, 12, 4.4, 4.4, 'f', true);
        P.e(10.6, 10.4, 2.4, 2.4, 'e', true).d(9, 8.6, 'w', 1.6, 1.6);
      }, { a: '#e63a24' }, fxGlint([[1, 2], [14, 1]], '#ffe888', true)],

      youying: [(P) => P.dots(['.......vvv......', '......vV.Vv.....', '.........VV.....', '.......vvV......', '......vVV.......', '......VV........', '.......rR.......', '.......ss.......', '..hhhhhsshhhhh..', '..gGgGgssGgGgG..', '..hkkkkkkkkkkK..', '...hkkkggkkkK...', '....kkkkkkKK....', '...kK......KK...'], 0, 1), { r: '#ffb04c', R: '#e8542c', s: '#a8784c', v: '#e0c4ff', V: '#a070e0', k: '#5c4a78', K: '#3c2c58', h: '#8c78b0', g: '#e0b040', G: '#a07020' }],   // 幽影香：一只小香爐，一炷香繞著紫色的煙

      huorong: [(P) => {
        // 火蠑護符：赤紅火鱗菱形皮護符＋中心金焰紋
        P.l(12, 2, 12, 5.4, 'y', 1.4);
        poly(P, [[12, 4.6], [19.4, 12], [12, 19.6], [4.6, 12]], 'a');
        P.flame(12, 16, 6.2, 7.4, 'e', 'y');
        P.l(12, 19.6, 12, 22.4, 'r', 1.8);
      }, { a: '#c83c24' }],

      lingzhui: [(P) => {
        // 靈晶墜：打磨圓潤的水滴青靈晶掛墜＋銀扣紅繩
        P.l(12, 2, 12, 5.6, 'r', 1.4).r(10.2, 5, 3.6, 2, 'w');
        drop(P, 12, 14.6, 6.2, 'a');
        P.e(12, 15.2, 3.6, 3.6, 'c', true).d(9, 12, 'w', 1.8, 2.6);
      }, { a: '#68c8f4' }, fxGlint([[14, 2]], '#e0faff')],
    });
  })();

  // ============================================================
  //  四之五、v52 頭目古玩（15 件專屬造型，不再借舊模板撞圖）
  // ============================================================
  (function () {
    const { PI, poly, arc, leaf, star4, fxGlint, OVER38 } = Icon51;
    Object.assign(OVER38, {
      'c38:c52_aoshell': [(P) => {
        // 巨鰲背甲片：墨青厚重巨鰲背甲殘片＋六角龜裂紋
        poly(P, [[4, 17.6], [5.4, 7.4], [13.6, 4], [20, 9.4], [18.4, 19], [9.4, 20.4]], 'a');
        P.l(7.6, 11.4, 13.6, 8.6, 'c', 1.2, true).l(13.6, 8.6, 17, 13.4, 'c', 1.2, true).l(13.6, 8.6, 12, 17.6, 'b', 1.2, true);
        P.d(8.4, 7.6, 'w', 1.8, 1.4);
      }, { a: '#3c7a7a', b: '#1e4648' }],

      'c38:c52_regret': [(P) => {
        // 千悔鏡片：不規則碎裂紫銀古鏡片＋映出星淚微光
        poly(P, [[4.6, 18.4], [7.6, 4.4], [18.6, 6.4], [19.4, 16.4], [10.4, 20.6]], 'a');
        poly(P, [[7.4, 16], [9.4, 7.4], [16.4, 8.6], [16.6, 14.6]], 'w', true);
        P.l(9.6, 14.6, 15.6, 8.6, 'v', 1.2, true).d(11, 10.6, 'c', 2, 2);
      }, { a: '#8c6cc0' }, fxGlint([[14, 2]], '#f0e4ff')],

      'c38:c52_gear': [(P) => {
        // 天樞齒輪：古金天樞大齒輪＋青藍星核軸心
        P.r(10.2, 2, 3.6, 20, 'a').r(2, 10.2, 20, 3.6, 'a');
        P.l(4.8, 4.8, 19.2, 19.2, 'a', 3.4).l(19.2, 4.8, 4.8, 19.2, 'a', 3.4);
        P.e(12, 12, 7.4, 7.4, 'a').e(12, 12, 4.4, 4.4, 'b', true).e(12, 12, 2.4, 2.4, 'c', true);
      }, { a: '#d4a448', b: '#6c5024' }, fxGlint([[14, 2]], '#c8f4ff')],

      'c38:c52_frostpin': [(P) => P.dots(['..........b.....', '.......b..w..b..', '........bcwcb...', '.........cwc....', '.......bwwBwwb..', '.........cwc....', '......b.bcwcb...', '.....bwbB.w..b..', '....bwwB..b.....', '...sswB.........', '..ssS...........', '.ssS............', '.sS.............', '.S..............'], 0, 1), { b: '#7cc8f0', w: '#ffffff', c: '#c8f0ff', B: '#3c80b8', s: '#dce8f4', S: '#8ca8c8' }, fxGlint([[13, 11], [4, 3]], '#e0f8ff')],   // 玄霜冰簪：冰做的簪子，簪頭開著一朵霜花

      'c38:c52_starstone': [(P) => {
        // 天狗星石：暗靛蝕月隕星石＋赤金星裂與殘月痕
        poly(P, [[4.4, 17.6], [4, 9.4], [10.4, 4], [18.4, 6], [20.4, 14.4], [14.4, 20.4]], 'a');
        P.e(11.6, 11.6, 4.2, 4.2, 'y', true).e(13.6, 10.4, 3.4, 3.4, 'a', true);
        P.d(15.4, 14.4, 'e', 1.8, 1.8).d(7.4, 15, 'r', 1.8, 1.6);
      }, { a: '#3c3c7e' }, fxGlint([[1, 2], [14, 2]], '#fff4a8')],

      'c38:c52_tally': [(P) => {
        // 破陣兵符：斜劈一痕的赤銅軍陣兵符＋朱紅破陣印
        P.r(5.6, 3.4, 12.8, 17.2, 'a').r(7.6, 5.4, 8.8, 13.2, 'b', true);
        P.l(5, 16.4, 19, 6.4, 'r', 2, true);
        P.d(10.6, 8.4, 'y', 2.4, 2.4).d(10.6, 14, 'y', 2.4, 2.2);
      }, { a: '#b87c3c', b: '#5c321c' }],

      'c38:c52_ember': [(P) => {
        // 地龍燼鱗：厚實焦黑地龍巨鱗＋熾熱赤紅餘燼紋
        poly(P, [[12, 3], [20, 10], [17.4, 19.6], [6.6, 19.6], [4, 10]], 'a');
        P.l(8.4, 11, 12, 15.6, 'r', 1.8, true).l(12, 15.6, 16.4, 10.4, 'f', 1.8, true);
        P.l(12, 6.4, 12, 15.6, 'e', 1.2, true).d(11.2, 14.4, 'y', 2, 2);
      }, { a: '#4a2420' }, fxGlint([[14, 2]], '#ffaa44')],

      'c38:c52_blade': [(P) => {
        // 天劍殘鋒：銀白斷裂仙劍劍鋒＋殘留青藍劍氣
        poly(P, [[5.4, 18.6], [15.4, 4.4], [20.4, 3.6], [19.6, 8.6], [11.6, 19.4]], 'a');
        P.l(9.6, 16.4, 19, 5, 'w', 1.4, true);
        arc(P, 12.6, 11.4, 7.6, -0.4, 1.4, 'c', 1.4);
      }, { a: '#c6d8ec' }, fxGlint([[2, 2], [14, 1]], '#d8f4ff')],

      'c38:c52_feather': [(P) => {
        // 鸞鳥金羽：華麗赤金鸞鳥尾羽＋青金羽眼斑
        leaf(P, 4.4, 20.4, 19.6, 3.6, 5.4, 'a');
        P.l(4, 20.6, 18.6, 4.6, 'r', 1.2, true);
        P.e(14.6, 8.6, 3, 3, 'c', true).e(14.6, 8.6, 1.4, 1.4, 'r', true);
        P.d(10, 13.6, 'e', 2, 1.6);
      }, { a: '#f4c03e' }, fxGlint([[1, 2], [14, 1]], '#fff6b0', true)],

      'c38:c52_ambergris': [(P) => {
        // 沉淵龍涎香：古褐龍涎香塊＋嫋嫋柔白金香煙
        poly(P, [[4.6, 19.6], [6, 12.6], [12.4, 10.6], [18.6, 13], [19.4, 19.6]], 'a');
        P.d(8.6, 14.6, 'e', 2.2, 1.6).d(13.4, 16, 'n', 2, 1.6);
        P.l(10, 9.6, 8.4, 5.6, 'w', 1.3).l(8.4, 5.6, 11.4, 2.6, 'e', 1.2).l(14.4, 9.6, 16, 5, 'w', 1.2);
      }, { a: '#9e8868' }],

      'c38:c52_mask': [(P) => {
        // 無相面具：素白無五官白玉面具＋額間一道幽紫裂痕
        P.e(12, 12, 7.6, 9.4, 'a').e(12, 18.4, 5.2, 3.2, 'a');
        P.l(12, 3.6, 10.6, 8.4, 'v', 1.4, true).l(10.6, 8.4, 13, 12, 'v', 1.2, true);
        P.d(8.4, 8, 'w', 2.2, 3.2);
      }, { a: '#e2e4f0' }],

      'c38:c52_lamp': [(P) => {
        // 冥河船燈：古銅船頭提燈＋罩內燃燒幽綠冥火
        arc(P, 12, 5.6, 3.4, PI, PI * 2, 'y', 1.4);
        P.r(7.4, 5.4, 9.2, 2.2, 'b').r(6, 7.6, 12, 11, 'b').r(5, 18.6, 14, 2.4, 'b');
        P.r(7.8, 9, 8.4, 8.2, 'k', true);
        P.flame(12, 16.4, 5.4, 6.4, 'e', 'a');
      }, { a: '#4ed896', b: '#3c4a46' }, fxGlint([[14, 2]], '#c8ffe0')],

      'c38:c52_chess': [(P) => {
        // 雷閣棋子：深紫玉圍棋子＋棋面亮金細雷紋
        P.e(12, 12.6, 8.6, 7.8, 'a');
        P.l(13.4, 6.6, 9.6, 12.4, 'y', 1.6, true).l(9.6, 12.4, 14, 12.4, 'y', 1.6, true).l(14, 12.4, 10.6, 18, 'y', 1.6, true);
        P.d(7.4, 8.6, 'w', 1.8, 1.4);
      }, { a: '#584ca8' }, fxGlint([[14, 2]], '#ffe868')],

      'c38:c52_ledger': [(P) => {
        // 歲簿殘頁：撕邊泛黃歲月古冊殘頁＋朱砂墨字與焦邊
        poly(P, [[4.4, 3], [19.4, 3], [19.4, 14.4], [15.6, 20.6], [4.4, 20.6]], 'a');
        P.r(4.4, 3, 2.4, 17.6, 'n');
        P.l(9, 7, 16.4, 7, 'k', 1.1, true).l(9, 10.6, 16.4, 10.6, 'k', 1.1, true).l(9, 14.2, 14, 14.2, 'r', 1.2, true);
        P.d(14.6, 16.4, 'r', 2.2, 2.2);
      }, { a: '#ebdcb4' }],

      'c38:c52_scale': [(P) => {
        // 曆紙龍鱗：宣紙米黃龍鱗＋鱗面印著紅線曆日格紋
        poly(P, [[12, 2.6], [20.4, 10], [17.4, 20], [6.6, 20], [3.6, 10]], 'a');
        P.l(7, 10, 17, 10, 'r', 1, true).l(6.4, 14, 17.6, 14, 'r', 1, true);
        P.l(12, 6, 12, 18, 'n', 1, true).d(8.6, 11, 'k', 2, 2).d(13.4, 15, 'r', 2, 2);
      }, { a: '#e6d8b4' }],
    });
  })();

  // ---------- 修正 v32icons.js 中破損（rice/noodles 空碗）與過於現代／西洋的介面圖示 ----------
  if (typeof ICON_T !== 'undefined') {
    Object.assign(ICON_T, {
      // 修復空碗 bug（原本 bowl() 把上面米飯與麵條擦掉了！）
      rice(P) {
        P.e(12, 12.8, 9.2, 7.6, 'a').r(0, 0, 24, 12.6, '.');
        P.e(12, 11.4, 8.2, 5.4, 'z').d(8.4, 8.4, 'w', 2, 1.6);
        P.r(8.6, 19.6, 6.8, 2, 'A').l(4.6, 15.6, 19.4, 15.6, 'b', 0.9, true);
      },
      noodles(P) {
        P.e(12, 13, 9.2, 7.6, 'a').r(0, 0, 24, 12.8, '.');
        P.e(12, 12.4, 8.4, 3, 'y');
        P.l(6.4, 12, 17.6, 12, 'f', 1.2, true);
        P.l(13.4, 11.4, 19.6, 2.2, 'n', 1.2).l(15.6, 11.8, 22, 3.8, 'n', 1.2);
        P.r(8.6, 19.8, 6.8, 2, 'A').l(4.6, 15.8, 19.4, 15.8, 'b', 0.9, true);
      },
      // 仙俠化現代／西洋介面圖示
      swords(P) {
        P.l(5.4, 18.6, 20.4, 3.6, 'a', 2.4).l(18.6, 18.6, 3.6, 3.6, 'a', 2.4);
        P.l(7, 17, 19.6, 4.4, 'w', 0.6, true).l(17, 17, 4.4, 4.4, 'w', 0.6, true);
        P.l(3.8, 15, 9, 20.2, 'b', 1.9).l(20.2, 15, 15, 20.2, 'b', 1.9);
        P.l(5.2, 18.8, 2.6, 21.4, 'A', 2).l(18.8, 18.8, 21.4, 21.4, 'A', 2);
      },
      shield(P) {
        P.e(12, 12, 9.2, 9.2, 'b').e(12, 12, 7.2, 7.2, 'a', true);
        P.e(12, 12, 3.8, 3.8, 'b', true).e(12, 12, 2.2, 2.2, 'w', true);
        P.d(11.2, 3.8, 'w', 1.6, 1.6).d(11.2, 18.6, 'w', 1.6, 1.6);
      },
      tome(P) {
        P.r(4.6, 3, 14.8, 18, 'a').r(4.6, 3, 3.2, 18, 'A');
        for (const y of [6, 10, 14, 18]) P.d(5.4, y, 'z', 1.6, 1);
        P.r(11.6, 5.2, 5, 9.6, 'b', true).l(14.2, 6.6, 14.2, 13.4, 'k', 0.9, true);
      },
      books(P) {
        P.r(3, 16, 17.6, 4.8, 'r').r(4.6, 11.2, 16.4, 4.8, 'u').r(3.4, 6.4, 15.6, 4.8, 'g');
        P.r(3, 16, 3.6, 4.8, 'n').r(4.6, 11.2, 3.6, 4.8, 'n').r(3.4, 6.4, 3.6, 4.8, 'n');
        P.r(17.8, 17, 2.2, 2.8, 'z', true).r(18.6, 12.2, 2, 2.8, 'z', true).r(16.4, 7.4, 2, 2.8, 'z', true);
      },
      house(P, v) {
        P.r(4.6, 11, 14.8, 10.4, 'a');
        poly(P, [[1.4, 12], [22.6, 12], [17.4, 4.6], [6.6, 4.6]], 'b');
        P.t(1, 12, 4.6, 12, 1.4, 9, 'b').t(23, 12, 19.4, 12, 22.6, 9, 'b');
        P.r(10, 14.8, 4, 6.6, 'n').r(5.8, 13.8, 2.8, 2.8, 'y', true).r(15.4, 13.8, 2.8, 2.8, 'y', true);
        if (v) P.e(3, 19.4, 3, 2.6, 'g').e(21, 19.4, 3, 2.6, 'g');
      },
      island(P) {
        P.e(12, 20, 10.6, 2.6, 'u').e(12, 17.6, 8.4, 3.4, 'y');
        P.l(9, 16.6, 9, 10.4, 'n', 1.8).e(9, 8.4, 5, 3.4, 'g').e(9, 5.6, 3.4, 2.4, 'a');
        P.r(14.4, 13, 4.4, 3.4, 'z').t(13, 13.4, 20.2, 13.4, 16.6, 9.6, 'r');
      },
      cart(P) {
        P.r(4, 11, 2.2, 10, 'n').r(17.8, 11, 2.2, 10, 'n');
        P.r(3, 15.6, 18, 5.4, 'a').r(2.4, 14.6, 19.2, 2, 'A');
        poly(P, [[1.6, 11], [22.4, 11], [19, 5], [5, 5]], 'r');
        P.l(8.4, 5.4, 8.4, 10.6, 'y', 1.1, true).l(15.6, 5.4, 15.6, 10.6, 'y', 1.1, true);
        P.e(12, 12.6, 2.4, 2, 'y');
      },
      lock(P) {
        arc(P, 12, 10.6, 6.6, PI, 2 * PI, 'A', 2);
        P.r(3.6, 11, 16.8, 8.6, 'a').d(11, 14, 'e', 2, 2.8);
        P.r(3.6, 11, 2.2, 8.6, 'b').r(18.2, 11, 2.2, 8.6, 'b');
      },
      flask(P) {
        // 仙俠玉藥葫蘆瓶
        P.e(12, 16, 6.8, 5.6, 'a').e(12, 8.8, 4.2, 3.6, 'a');
        P.e(12, 16.8, 5.2, 4, 'e', true).r(9.4, 11.2, 5.2, 1.8, 'r');
        P.r(10.2, 3, 3.6, 2.6, 'n').d(8.4, 14, 'w', 1.6, 2.4);
      },
      clock(P) {
        // 古銅時辰日晷／更漏鐘面
        P.e(12, 12, 9.8, 9.8, 'b').e(12, 12, 7.6, 7.6, 'a', true);
        for (const [x, y] of [[11.2, 4.8], [11.2, 17.6], [4.8, 11.2], [17.6, 11.2]]) P.d(x, y, 'n', 1.6, 1.6);
        P.l(12, 12, 7.4, 12, 'k', 1.3, true).l(12, 12, 12, 6, 'k', 1.2, true).d(11.2, 11.2, 'r', 1.6, 1.6);
      },
      trophy(P) {
        // 仙俠金鼎獎座
        P.r(6.6, 18.4, 2.4, 3.2, 'A').r(15, 18.4, 2.4, 3.2, 'A');
        P.r(2.6, 8.4, 2.6, 4.4, 'b').r(18.8, 8.4, 2.6, 4.4, 'b');
        P.e(12, 14.4, 7.6, 5.4, 'a').r(5, 8.4, 14, 2.8, 'b');
        P.r(8.6, 11.6, 6.8, 4.2, 'A', true).d(11, 12.6, 'r', 2, 2);
      },
      crown(P) {
        // 仙俠紫金束髮冠＋橫玉簪
        P.l(2.6, 12.4, 21.4, 12.4, 'z', 1.6);
        P.r(5.6, 11.4, 12.8, 7.6, 'a').t(5.6, 12, 7.6, 5.4, 11, 12, 'a').t(8.4, 12, 12, 3.4, 15.6, 12, 'a').t(13, 12, 16.4, 5.4, 18.4, 12, 'a');
        P.d(11, 13.6, 'r', 2, 2.4).d(11, 5.6, 'b', 2, 2).l(6, 17.6, 18, 17.6, 'A', 1, true);
      },
      medal(P) {
        // 玉金榮譽令佩＋紅絲穗
        P.t(6, 2, 10.6, 2, 12.6, 8.4, 'r').t(18, 2, 13.4, 2, 11.4, 8.4, 'r');
        P.e(12, 14, 6.6, 6.6, 'a').e(12, 14, 4, 4, 'b', true).d(11.2, 13.2, 'r', 1.8, 1.8);
        P.l(12, 20.6, 12, 23, 'r', 1.8);
      },
      tools(P) {
        P.l(4, 20.4, 14.6, 9.8, 'n', 2).r(11.4, 4.4, 8.6, 6.4, 'm');
        P.l(20, 20.4, 9.4, 9.8, 'n', 2).t(4.6, 3.6, 11.4, 5.4, 6.4, 11.4, 'y');
      },
      pack(P) {
        // 仙俠布面行囊乾坤袋
        P.t(7.4, 3.4, 16.6, 3.4, 12, 8.6, 'a').e(12, 15, 8, 6.4, 'a');
        P.r(8, 7.6, 8, 2, 'y').d(11, 13.6, 'y', 2.4, 2.4);
        P.l(8.4, 9.6, 6.4, 13, 'y', 1.2);
      },
      keys(P) {
        // 七弦古琴（深木琴身＋清晰三弦＋岳山龍齦）
        poly(P, [[2.4, 7.6], [21.4, 6], [21.4, 18], [2.4, 16.4]], 'n');
        P.r(18.4, 6.4, 2, 11.2, 'k', true).r(3.6, 8, 1.6, 8, 'k', true);
        P.d(5.2, 9.4, 'y', 13.2, 1).d(5.2, 12, 'z', 13.2, 1).d(5.2, 14.6, 'y', 13.2, 1);
      },
      horn(P) {
        // 古銅宣鑼＋鑼槌
        P.e(11, 12.6, 8, 8, 'y').e(11, 12.6, 5.4, 5.4, 'a', true).e(11, 12.6, 2.4, 2.4, 'y', true);
        P.l(14.6, 16.6, 21.6, 21.6, 'n', 1.8).e(14.6, 16.6, 2.4, 2.4, 'r');
      },
      glove(P) {
        // 武林護拳拳套（清晰拳峰與拇指）
        P.r(6.6, 15.6, 10.8, 5.2, 'n').r(6.6, 15.6, 10.8, 2, 'y');
        P.r(7.4, 5.4, 11.4, 10.2, 'a').e(5.4, 11.6, 2.6, 3.6, 'a');
        P.l(10.6, 5.4, 10.6, 9.4, 'A', 1, true).l(14.4, 5.4, 14.4, 9.4, 'A', 1, true);
        P.d(8.4, 6.4, 'w', 2, 1.4);
      },
      popper(P) {
        // 慶賀爆竹＋火花
        P.r(9.4, 9.4, 5.2, 12, 'r').r(9.4, 9.4, 5.2, 2, 'y').r(9.4, 19.4, 5.2, 2, 'y');
        P.l(12, 9.4, 12, 5.4, 'n', 1.2);
        P.d(11.2, 3, 'y', 2, 2).d(6, 5, 'f', 1.8, 1.8).d(16.6, 5.4, 'y', 1.8, 1.8).d(4.4, 10, 'p', 1.6, 1.6).d(18, 10, 'y', 1.6, 1.6);
      },
      bed(P) {
        P.r(2.4, 5.6, 2.6, 16.4, 'n').r(19.2, 11, 2.4, 11, 'n');
        P.r(4.6, 12.2, 15, 4.4, 'z').e(7.8, 11.2, 2.8, 1.8, 'z');
        P.r(10.2, 11, 9.4, 5.6, 'a').l(11, 13.6, 18.6, 13.6, 'y', 0.9, true);
        P.r(3.6, 16.4, 16.8, 2.6, 'n');
      },
      chartup(P) {
        P.r(2.6, 3.4, 18.8, 17.2, 'a').r(2, 2.6, 20, 2, 'n').r(2, 19.4, 20, 2, 'n');
        P.l(5, 16.6, 9.6, 11.6, 'r', 1.6, true).l(9.6, 11.6, 13, 14, 'r', 1.6, true).l(13, 14, 17.6, 7.6, 'r', 1.6, true);
        P.t(14.4, 6, 19, 5.4, 18.4, 10, 'r', true);
      },
      chartdown(P) {
        P.r(2.6, 3.4, 18.8, 17.2, 'a').r(2, 2.6, 20, 2, 'n').r(2, 19.4, 20, 2, 'n');
        P.l(5, 7.4, 9.6, 12.4, 'g', 1.6, true).l(9.6, 12.4, 13, 10, 'g', 1.6, true).l(13, 10, 17.6, 16.4, 'g', 1.6, true);
        P.t(14.4, 18, 19, 18.6, 18.4, 14, 'g', true);
      },
    });
  }
  if (typeof ICON_PAL32 !== 'undefined') {
    const sh = (c, t) => PX.shade(c, t);
    const mk = (a, b, e, x) => Object.assign({ a, A: sh(a, -0.35), b: b || sh(a, 0.3), w: sh(a, 0.6), e: e || '#ffffff' }, x || {});
    Object.assign(ICON_PAL32, {
      cart: mk('#b47a42', '#e04848', '#f0c040'),
      chartup: mk('#f0e2c0'),
      chartdown: mk('#f0e2c0'),
      bed: mk('#c83e34'),
      horn: mk('#c8922c', '#f4c848'),
    });
  }

  // ---------- 接入 ICON38 ----------
  if (typeof ICON38 !== 'undefined') {
    for (const k in OVER38) {
      const spec = OVER38[k];
      ICON38[k] = { canvas: () => renderSpec(spec, 16) };
    }
  }
})();

// ============================================================
//  五、掛鉤接入遊戲（iconCanvas、ItemIcon.canvas、快取清理）
// ============================================================
(function () {
  const { ING, WEAP, ARMOR, TRINK, TOOL, ORE, renderSpec } = Icon51;

  // 1. 食材、藥材與介面資源小圖（不動 v50 的菜譜，不動 Sim.drawBubble 的 6×6 頭頂小泡泡）
  const BUBBLE_KEEP = { heart: 1, angry: 1, dots: 1, question: 1, note: 1, coin: 1, star: 1, zzz: 1, bang: 1, sweat: 1 };
  if (typeof Sim !== 'undefined' && Sim.drawBubble) {
    const db0 = Layers.below('Sim.drawBubble', 'v51icons', Sim);
    Layers.add('Sim.drawBubble', 'v51icons', function () {
      Icon51._inBubble = true;
      try { return db0.apply(this, arguments); } finally { Icon51._inBubble = false; }
    }, Sim);
  }
  if (typeof iconCanvas === 'function') {
    const ic0 = iconCanvas;
    iconCanvas = function (key) {
      if (typeof RECIPE !== 'undefined' && RECIPE[key]) return ic0.apply(this, arguments);
      if (ING[key] && !(Icon51._inBubble && BUBBLE_KEEP[key])) {
        const ck = 'i51:' + key;
        if (PX.cache.has(ck)) return PX.cache.get(ck);
        const c = renderSpec(ING[key], 16);
        PX.cache.set(ck, c);
        return c;
      }
      return ic0.apply(this, arguments);
    };
  }

  // 2. 兵器（w:*）、防具（a:*）、飾品與信物（t:*、sig:*）、客棧道具（tool:*）、礦石（ore:*）
  if (typeof ItemIcon !== 'undefined' && ItemIcon.canvas) {
    const c0 = Layers.below('ItemIcon.canvas', 'v51icons', ItemIcon);
    Layers.add('ItemIcon.canvas', 'v51icons', function (key) {
      const str = String(key);
      const sep = str.indexOf(':');
      if (sep > 0) {
        const kind = str.slice(0, sep), rawId = str.slice(sep + 1), id = rawId.split('~')[0];
        let spec = null, tier = 1, glow = false;
        if (kind === 'w' && WEAP[id]) {
          spec = WEAP[id];
          tier = (typeof WEAPONS !== 'undefined' && WEAPONS[id] && WEAPONS[id].tier) || 1;
          glow = tier >= 5;
        } else if (kind === 'a' && ARMOR[id]) {
          spec = ARMOR[id];
          tier = (typeof ARMORS !== 'undefined' && ARMORS[id] && ARMORS[id].tier) || 1;
          glow = tier >= 5;
        } else if (kind === 't' && TRINK[id]) {
          spec = TRINK[id];
          tier = (typeof TRINKETS !== 'undefined' && TRINKETS[id] && TRINKETS[id].tier) || 1;
          glow = tier >= 5 && id.startsWith('sig_');
        } else if (kind === 'sig' && TRINK['sig_' + id]) {
          spec = TRINK['sig_' + id];
          tier = (typeof SIGNATURE !== 'undefined' && SIGNATURE[id] && SIGNATURE[id].tier) || 2;
          glow = tier >= 5;
        } else if (kind === 'tool' && TOOL[id]) {
          spec = TOOL[id];
          tier = (typeof Tier !== 'undefined' && Tier.tool) ? Tier.tool(id) : 1;
        } else if (kind === 'ore' && ORE[id]) {
          spec = ORE[id];
          tier = (typeof ORE111 !== 'undefined' && ORE111[id] && ORE111[id].tier) || 1;
          glow = tier >= 5;
        } else if (kind === 'ing' && ING[id]) {
          spec = ING[id];
        } else if ((kind === 'c' || kind === 'f' || kind === 'r') && typeof ICON38 !== 'undefined' && typeof I38 !== 'undefined') {
          const k38 = kind + '38:' + id;
          if (ICON38[k38]) return I38.canvas(k38);
        }
        if (spec) {
          const ck = 'ii51:' + kind + ':' + id;
          if (PX.cache.has(ck)) return PX.cache.get(ck);
          const c = renderSpec(spec, 16, { tier: glow ? 5 : tier === 4 ? 4 : 1, seed: kind + ':' + id });
          PX.cache.set(ck, c);
          return c;
        }
      }
      return c0.apply(this, arguments);
    }, ItemIcon);
  }

  // 3. 清除先前可能快取的舊圖示
  if (typeof PX !== 'undefined') {
    if (PX.cache) {
      for (const k of [...PX.cache.keys()]) {
        if (/^(ic:|ii:|ii27:|ii32:|ii38:)/.test(String(k))) PX.cache.delete(k);
      }
    }
    if (PX.urlCache) {
      for (const k of [...PX.urlCache.keys()]) {
        if (/^(iiu:|[^@]+@)/.test(String(k))) PX.urlCache.delete(k);
      }
    }
  }
})();

;
// ===== [v55idle.js] 待命動作重做 =====
// ============================================================
//  v55：站著待命的動作重做
//  以前的 sway / fidget 會把整張人物圖左右挪一格，放大後看起來像人在抖。
//  現在改成頭、身體、腳分開畫：腳永遠踩在原地，
//  呼吸時上半身下沉一格、眨眼、眼珠往左右看、點頭、踮腳、小跳。
// ============================================================
const Idle55 = {
  // 眼睛的位置（12×18 格子）：第 7、8 列，第 4、7 欄
  EYE_ROWS: [7, 8], EYE_COLS: [4, 7],
  // 依角色與眼睛狀態做一張貼圖：open 原樣、shut 閉眼、L / R 眼珠往左 / 右
  spr(look, id, eye) {
    const base = getCharSprite(look, id).idle;
    if (!eye || eye === 'open' || typeof buildCharGrid !== 'function' || typeof PX === 'undefined') return base;
    const key = 'i55:' + (id || '') + ':' + eye + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    let out = base;
    try {
      const rows = buildCharGrid(look, false, id || undefined).map(r => r.split(''));
      const isEye = ch => ch === 'e' || ch === 'E' || ch === 'y';
      const cells = [];
      for (const r of this.EYE_ROWS) for (const c of this.EYE_COLS) if (rows[r] && isEye(rows[r][c])) cells.push([r, c, rows[r][c]]);
      // 兩隻眼睛都找得到才動（戴面具、瀏海蓋住的就維持原樣）
      if (cells.some(x => x[2] && x[1] === 4) && cells.some(x => x[2] && x[1] === 7)) {
        if (eye === 'shut') {
          for (const [r, c] of cells) rows[r][c] = 's';
          for (const c of this.EYE_COLS) rows[8][c] = 'd';
          if (rows[8][3] === 's' || rows[8][3] === 'S') rows[8][3] = 'd';
          if (rows[8][8] === 's' || rows[8][8] === 'S') rows[8][8] = 'd';
        } else {
          const dx = eye === 'L' ? -1 : 1;
          for (const [r, c] of cells) rows[r][c] = 's';
          for (const [r, c, ch] of cells) rows[r][c + dx] = ch;
        }
        out = PX.fromRows(rows.map(r => r.join('')), charPalette(look, id || undefined));
      }
    } catch (err) { out = base; }
    PX.cache.set(key, out);
    return out;
  },
  // 每個人用自己的種子錯開節奏
  seed(e) { if (e._s55 == null) e._s55 = (e.phase != null ? e.phase : Math.random() * 10) * 7.31 % 1; return e._s55; },
  blink(t, s, every) {
    const P = every + s * 1.6, k = (t + s * 11) % P;
    if (k < 0.13) return true;
    return s > 0.6 && k > 0.3 && k < 0.42;   // 有些人會連眨兩下
  },
  // 回傳姿勢：y 整個人（含腳）上下；ly 上半身；hy 頭；eye；tap 抬哪隻腳；shadow 影子淡一點
  pose(style, t, s) {
    const o = { y: 0, ly: 0, hy: 0, eye: 'open', tap: '', shadow: false };
    const breath = (P, on = 0.55, off = 0.88) => { const k = ((t + s * P) % P) / P; return k >= on && k < off ? 1 : 0; };
    const glance = (P, len) => { const k = (t + s * 17) % P; if (k < len) return 'L'; if (k > P / 2 && k < P / 2 + len) return 'R'; return ''; };
    switch (style) {
      case 'bob':     // 手腳勤快的人：呼吸快一點
        o.ly = breath(1.8, 0.5, 1);
        break;
      case 'bounce': {  // 坐不住：每隔一會兒原地小跳一下
        o.ly = breath(2.6);
        const k = (t + s * 5) % 2.8;
        if (k < 0.36) { o.y = -Math.round(Math.sin(k / 0.36 * Math.PI) * 3); o.ly = 0; }
        else if (k < 0.46) o.ly = 1;                       // 落地時膝蓋一沉
        break;
      }
      case 'sway': {    // 悠哉：慢慢左右看，隨著節拍點一下頭
        o.ly = breath(3.0);
        o.eye = glance(7.2, 1.6) || 'open';
        const k = (t + s * 3) % 2.4;
        if (k < 0.3) o.hy = 1;
        break;
      }
      case 'fidget': {  // 閒不住：東張西望、腳尖點地
        o.ly = breath(2.4);
        o.eye = glance(3.4, 0.9) || 'open';
        const k = (t + s * 9) % 3.6;
        if (k < 0.16 || (k > 0.34 && k < 0.5)) o.tap = s > 0.5 ? 'R' : 'L';
        if (k > 2.2 && k < 2.34) o.y = -1;                // 踮一下腳
        break;
      }
      case 'nod': {     // 穩重：慢慢點頭
        o.ly = breath(3.2);
        const k = (t + s * 4) % 3.6;
        if (k > 2.9 && k < 3.4) { o.hy = 1; if (s > 0.4) o.eye = 'shut'; }
        break;
      }
      case 'float': {   // 不是凡人：整個人輕飄飄地上下
        o.y = -2 + Math.round(Math.sin((t + s * 6) * 2) * 1.5);
        o.shadow = true;
        break;
      }
      default:          // still：站得很穩，只有呼吸，偶爾瞄一眼
        o.ly = breath(4.0);
        o.eye = glance(11, 1.3) || 'open';
    }
    if (o.eye === 'open' && this.blink(t, s, style === 'nod' ? 4.6 : 3.4)) o.eye = 'shut';
    return o;
  },
  // 畫出來：腳（第 16–17 列）、身體（10–15）、頭（0–9）分開畫（永遠不讓頭身或身腳出現空隙）
  draw(g, e, style, t) {
    if (!e || !e.look || typeof getCharSprite !== 'function') return false;
    const s = this.seed(e), p = this.pose(style, t, s);
    const spr = this.spr(e.look, e.id, p.eye);
    const R = Math.round, x0 = R(e.x), y0 = R(e.y);
    const ly = Math.max(0, Math.min(1, R(p.ly) || 0));
    // 呼吸下沉與點頭同時發生時，總下沉最多 1px，避免頭陷進胸口
    const hy = Math.max(0, Math.min(1 - ly, R(p.hy) || 0));
    const seat = Seat214.cur;   // v214：坐著的人（art-09）：影子、腿、翻面都由 Seat214.draw 畫
    if (seat) { Move191.upper(g, spr, x0 - 6, y0 - 18 + ly, 0, hy, Move191.gust(t, s)); return true; }
    const sx = x0 - 6, sy = y0 - 18 + (R(p.y) || 0);
    g.fillStyle = p.shadow ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0.25)';
    if (!e.look.noshade) g.fillRect(x0 - 4, y0 - 1, 8, 2);
    if (e.flip) { g.save(); g.translate(x0 * 2, 0); g.scale(-1, 1); }
    if (p.tap) {
      const L = p.tap === 'L' ? 1 : 0, Rr = p.tap === 'R' ? 1 : 0;
      g.drawImage(spr, 0, 16, 6, 2, sx, sy + 16 - L, 6, 2);
      g.drawImage(spr, 6, 16, 6, 2, sx + 6, sy + 16 - Rr, 6, 2);
    } else g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
    Move191.upper(g, spr, sx, sy + ly, 0, hy, Move191.gust(t, s));   // v191：髮尾、衣襬偶爾飄一下
    if (e.flip) g.restore();
    return true;
  },
};

// 掛上：Life32 的待命畫法改用這裡
if (typeof Life32 !== 'undefined') {
  Life32.drawIdle = function (g, e, style, t) { try { return Idle55.draw(g, e, style, t); } catch (err) { return false; } };
}

;
// ===== [v55acts.js] 主畫面群像的日常動作庫 =====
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
    // —— 伸懶腰：平滑抬手、撐到耳旁（維持Ｑ版自然短臂）、踮腳打哈欠，再慢慢放下呼口氣 ——
    stretch: {
      P: 4.6,
      keys: [
        [0.00, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [0.10, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [0.22, { la: -6, lb: -8, ra: 5, rb: -8 }],
        [0.34, { la: -6, lb: -10, ra: 5, rb: -10 }],
        [0.54, { la: -6, lb: -10, ra: 5, rb: -10 }],
        [0.66, { la: -6, lb: -8, ra: 5, rb: -8 }],
        [0.78, { la: -4, lb: -6, ra: 3, rb: -6 }],
        [1.00, { la: -4, lb: -6, ra: 3, rb: -6 }],
      ],
      body(k) {
        const up = k > 0.30 && k < 0.56;
        return { hide: 'LR', y: up ? -1 : 0, shut: k > 0.24 && k < 0.60, ly: k > 0.74 && k < 0.86 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, q = kf(this.keys, k);
        const w = k > 0.36 && k < 0.52 ? R(Math.sin(seg(k, 0.36, 0.52) * PI * 3) * 0.5) : 0;
        d.arm('L', R(q.la) - (w > 0 ? 1 : 0), R(q.lb));
        d.arm('R', R(q.ra) + (w > 0 ? 1 : 0), R(q.rb));
        if (k > 0.28 && k < 0.56) {
          d.h('#5a2a2a', -1, -9, 2, 1);
          if (k > 0.34 && k < 0.50) d.h('#5a2a2a', -1, -8, 2, 1);
        }
        if (k > 0.72 && k < 0.88) {
          const b = seg(k, 0.72, 0.88);
          d.al(0.65 * (1 - b));
          d.h('#ffffff', -3 - R(b * 3), -9, 2, 1);
          d.al(1);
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
          if (rows[12][o] === 'd' || rows[12][o] === 'o') {
            const out = o === 1 ? 0 : 11;
            rows[12][o] = rows[12][out] === '.' ? '.' : (rows[11][o] !== '.' ? rows[11][o] : rows[12][out]);
          }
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
          if (eye === 'shut') {
            rows[8][4] = 'd'; rows[8][7] = 'd';
            if (rows[8][3] === 's' || rows[8][3] === 'S') rows[8][3] = 'd';
            if (rows[8][8] === 's' || rows[8][8] === 'S') rows[8][8] = 'd';
          }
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
      skin: look.hand || look.skin || '#f6d3b3', cloth, sleeve, hair: look.hair || '#2b2230',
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
    if (!look.noshade) g.fillRect(cx - (lie ? 7 : sit ? 6 : 4), ey - 1, lie ? 14 : sit ? 12 : 8, 2);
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
    } catch (err) { Dbg.err(err); }
    g.restore();
    g.globalAlpha = 1;
    if (A.top) { try { A.top.call(A, d); } catch (err) { Dbg.err(err); } g.globalAlpha = 1; }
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
