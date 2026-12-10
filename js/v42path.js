// ============================================================
//  v42：跑堂、客人走路要繞開桌子
//   原本一律「先直走到走道、橫走、再直走到目的地」，頭尾那兩段直走常常穿過別張桌子。
//   現在每一段都先看會不會碰到桌子（別桌連凳子、客人一起算；自己要去的那桌只算桌面），
//   挑最短、不碰桌子的走法；一條走道走不到，就從桌子之間的空隙換到另一條走道。
//   怎麼走都會碰到時，照原本的走法。
// ============================================================
const Path42 = {
  M: 3,          // 人的半寬
  TURN: 6,       // 多轉一個彎，當作多走幾步（同樣近時少轉彎）
  // 桌面加桌腳
  body(t) {
    const s = t.seats || 2;
    if (s >= 8) return { l: t.x - 20, r: t.x + 20, t: t.y - 10, b: t.y + 12 };
    const hw = s >= 6 ? 21 : s >= 4 ? 14 : 11;
    return { l: t.x - hw, r: t.x + hw, t: t.y - 7, b: t.y + 10 };
  },
  // 連凳子、坐著的客人一起算
  zone(t) {
    const e = Table35.ext(t);
    return { l: t.x - e.hw + 1, r: t.x + e.hw - 1, t: t.y + e.top + 1, b: t.y + e.bot - 1 };
  },
  inside(R, x, y) { return x > R.l - Path42.M && x < R.r + Path42.M && y > R.t - 1 && y < R.b + 1; },
  // 這一趟要避開的範圍：起點、終點所在的桌子只算桌面
  obstacles(tables, up, x0, y0, x1, y1) {
    const F2 = SCENE.F2, out = [];
    for (const t of tables) {
      if ((t.x >= F2) !== up) continue;
      const Z = Path42.zone(t);
      out.push(Path42.inside(Z, x0, y0) || Path42.inside(Z, x1, y1) ? Path42.body(t) : Z);
    }
    return out;
  },
  clearSeg(obs, a, b) {
    const M = Path42.M;
    if (Math.abs(a.x - b.x) < 0.5) {
      const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
      return !obs.some(R => a.x > R.l - M && a.x < R.r + M && hi > R.t && lo < R.b);
    }
    if (Math.abs(a.y - b.y) < 0.5) {
      const lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
      return !obs.some(R => a.y > R.t - 1 && a.y < R.b + 1 && hi > R.l - M && lo < R.r + M);
    }
    // 斜著走（很短的一步）：先直後橫、先橫後直，有一種不碰就算
    const c1 = { x: a.x, y: b.y }, c2 = { x: b.x, y: a.y };
    return (Path42.clearSeg(obs, a, c1) && Path42.clearSeg(obs, c1, b)) || (Path42.clearSeg(obs, a, c2) && Path42.clearSeg(obs, c2, b));
  },
  // 去掉重複的點，回傳 [點…]（不含起點）
  tidy(x0, y0, pts) {
    const out = []; let px = x0, py = y0;
    for (const p of pts) { if (Math.abs(p.x - px) < 0.5 && Math.abs(p.y - py) < 0.5) continue; out.push({ x: p.x, y: p.y }); px = p.x; py = p.y; }
    return out;
  },
  cost(x0, y0, pts) {
    let c = 0, px = x0, py = y0;
    for (const p of pts) { c += Math.abs(p.x - px) + Math.abs(p.y - py) + Path42.TURN; px = p.x; py = p.y; }
    return c;
  },
  ok(obs, x0, y0, pts) {
    let a = { x: x0, y: y0 };
    for (const p of pts) { if (!Path42.clearSeg(obs, a, p)) return false; a = p; }
    return true;
  },
  // 同一層樓、同一個廳裡從 (x0,y0) 走到 (x1,y1)
  plan(x0, y0, x1, y1, lanes, xmin, xmax, tables, up) {
    const obs = Path42.obstacles(tables, up, x0, y0, x1, y1);
    let best = null, bc = 1e9;
    const consider = (raw) => {
      const pts = Path42.tidy(x0, y0, raw);
      if (!pts.length) pts.push({ x: x1, y: y1 });
      const c = Path42.cost(x0, y0, pts);
      if (c < bc && Path42.ok(obs, x0, y0, pts)) { best = pts; bc = c; }
    };
    if (Math.abs(x1 - x0) < 3) consider([{ x: x1, y: y1 }]);
    consider([{ x: x1, y: y0 }, { x: x1, y: y1 }]);
    consider([{ x: x0, y: y1 }, { x: x1, y: y1 }]);
    for (const L of lanes) consider([{ x: x0, y: L }, { x: x1, y: L }, { x: x1, y: y1 }]);
    if (best) return best;
    // 從桌子之間的空隙走：換走道，或從旁邊走進（走出）靠牆的座位
    for (let A = xmin; A <= xmax; A += 2) {
      consider([{ x: A, y: y0 }, { x: A, y: y1 }, { x: x1, y: y1 }]);
      for (const L of lanes) {
        consider([{ x: x0, y: L }, { x: A, y: L }, { x: A, y: y1 }, { x: x1, y: y1 }]);
        consider([{ x: A, y: y0 }, { x: A, y: L }, { x: x1, y: L }, { x: x1, y: y1 }]);
        for (const L2 of lanes) if (L2 !== L) consider([{ x: x0, y: L }, { x: A, y: L }, { x: A, y: L2 }, { x: x1, y: L2 }, { x: x1, y: y1 }]);
      }
    }
    if (best) return best;
    // 兩頭都要從旁邊進出
    const seg = (ax, ay, bx, by) => Path42.clearSeg(obs, { x: ax, y: ay }, { x: bx, y: by });
    for (const L of lanes) {
      const As = [], Bs = [];
      for (let A = xmin; A <= xmax; A += 2) {
        if (seg(x0, y0, A, y0) && seg(A, y0, A, L)) As.push(A);
        if (seg(A, L, A, y1) && seg(A, y1, x1, y1)) Bs.push(A);
      }
      for (const A of As) for (const B of Bs) consider([{ x: A, y: y0 }, { x: A, y: L }, { x: B, y: L }, { x: B, y: y1 }, { x: x1, y: y1 }]);
    }
    return best;
  },
};

if (typeof Sim !== 'undefined' && Sim.makePath) {
  const mp0 = Path42.orig = Sim.makePath;
  Sim.makePath = function (x0, y0, x1, y1) {
    const F2 = SCENE.F2, tables = Array.isArray(this.tables) ? this.tables : null;
    if (tables && typeof Table35 !== 'undefined') {
      const a2 = x0 >= F2, b2 = x1 >= F2;
      let p = null;
      if (a2 && b2) p = Path42.plan(x0, y0, x1, y1, SCENE.lanes2, F2 + 44, F2 + 300, tables, true);
      else if (!a2 && !b2 && x0 <= 244 && x1 <= 244) p = Path42.plan(x0, y0, x1, y1, SCENE.lanes, 40, 232, tables, false);
      if (p) return p;
    }
    return mp0.apply(this, arguments);
  };
}
