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
    halberd: 'sweep', fork: 'sweep', halberdSweep: 'sweep',
    needle: 'line', dart: 'line', bow: 'line',
    hammer: 'ring', staff: 'ring', fist: 'ring', palm: 'ring', ruler: 'ring', ladle: 'ring', bigPunch: 'ring',
  };
  const COL = { thin: ['#ffffff', '#a8e8ff'], wide: ['#ffffff', '#ffd878'], sweep: ['#ffffff', '#d8e0f0'], line: ['#ffffff', '#fff0a0'], ring: ['#fff4d0', '#ffb860'] };
  const EL_COL = { jin: '#ffe468', mu: '#7cf0a8', shui: '#70d8ff', huo: '#ff8838', tu: '#e8b868', xian: '#e4ccff', mo: '#ff5878' };
  const Move44 = {
    fx: [],
    kindOf(id) {
      let m = null;
      try { m = typeof Pose39 !== 'undefined' && Pose39.atkMotion ? Pose39.atkMotion(id) : null; } catch (e) { }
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
      } catch (e) { }
      return base;
    },
    slash(id, tg, crit) {
      const r = Explore.run; if (!r || !r.party || !r.party.includes(id) || !tg) return;
      const kind = Move44.kindOf(id); if (!kind) return;
      let p = null; try { p = Explore.foePos(tg); } catch (e) { }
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
      for (const e of Move44.fx) { try { Move44.one(g, e, (t - e.t0) / e.d); } catch (err) { } }
      g.restore(); g.globalAlpha = 1;
    },
  };
  window.Move44 = Move44;

  const live = () => !Explore.headless && Explore.run && Explore.anim;
  // 閃避：我方
  if (Explore.dodged) {
    const dg0 = Explore.dodged;
    Explore.dodged = function (id) {
      const out = dg0.apply(this, arguments);
      try { if (out && live()) Explore.anim.dodge = { id, t: 0.34, d: 0.34 }; } catch (e) { }
      return out;
    };
  }
  // 閃避：敵人
  if (Explore.emit) {
    const em0 = Explore.emit;
    Explore.emit = function (ev, data) {
      try { if (ev === 'dodge' && data && data.foe && live()) Explore.anim.foeDodge = 0.34; } catch (e) { }
      return em0.apply(this, arguments);
    };
  }
  // 兵器的光
  if (Explore.hitEnemy) {
    const he0 = Explore.hitEnemy;
    Explore.hitEnemy = function (raw, crit, id, o) {
      const out = he0.apply(this, arguments);
      try { if (out >= 0 && live() && !(o && o.mag)) Move44.slash(id, Explore.run.battle, crit); } catch (e) { }
      return out;
    };
  }
  if (Explore.hitAdd) {
    const ha0 = Explore.hitAdd;
    Explore.hitAdd = function (a, raw, crit, id, o) {
      const out = ha0.apply(this, arguments);
      try { if (out >= 0 && live() && !(o && o.mag)) Move44.slash(id, a, crit); } catch (e) { }
      return out;
    };
  }
  window.addEventListener('load', () => setTimeout(() => {
    if (!Explore.drawFx) return;
    const f0 = Explore.drawFx;
    Explore.drawFx = function (g) { const out = f0.apply(this, arguments); try { Move44.draw(g); } catch (e) { } return out; };
  }, 45));
})();
