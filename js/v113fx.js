// ============================================================
//  v113：頭目變身階段的畫面（2026-12-16，數值與流程在 v113phase.js）
//  ・變身演出（約 3.4 秒，2026-12-16 使用者追加）：鏡頭拉近頭目（上下黑邊、四周壓暗）、台詞字幕、光往身上聚、爆氣（閃白、光束、衝擊波）、
//    血條像充值一樣亮著從三成充到七成（五成）、浮出「第二階段」「第三階段」、鏡頭拉回（FX113.cam／cineFx，包 Explore.draw）
//  ・鬥氣：第二階段起頭目身上一直散發各自的氣（PH113D 的 aura：火焰、火星、霧、鬼火、星光、雷光、雪、水泡、
//    繞身的劍、鏡片、砂、蒸汽、腳下的光圈），第三階段粒子更多
//  ・第三階段換造型（司歲、蝕歲龍）：照原本的圖改色，再加新的部件
//      司歲「逆時之相」：身體轉成靛紫、砂變成青白的光，背後一面碎掉的時晷，身邊浮著砂晶，外框一圈青光
//      蝕歲龍「蝕盡之相」：鱗片轉黑、裂縫透出赤紅，背脊長出一排骨刺，身後升起一輪被吃掉一半的黑日
//  ・畫面不用 Math.random（粒子位置用固定的雜湊），不影響重播；無頭模擬不畫
//  （載入順序：放在 v113phase.js 後面；包 Explore.drawFx、Explore.draw（在 v62bar 外面，所以血條照演出的比例畫）、Explore.enemySprite）
// ============================================================
const FX113 = {
  RGB: {},
  rgb(h) { return FX113.RGB[h] || (FX113.RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); },
  rgba(h, a) { const c = FX113.rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`; },
  H(i, s) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); },
  fr(x) { return x - Math.floor(x); },
  px(g, x, y, w, h, col, a) { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); },
  // 鬥氣的各種粒子：o = { cx, cy, hh, w, t, k, c:[主色, 暗色, 亮色] }
  STYLE: {
    // 從身體上緣冒出的火舌（o.P：身體上緣的點，畫面座標）
    flame(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(Math.min(80, 20 + P.length * 0.5) * k), len = Math.min(40, o.hh * 0.3);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 1.1 * (0.75 + H(i, 1) * 0.6) + H(i, 2));
        const p = P[Math.floor(H(i, 3) * P.length)], x = p[0] + Math.sin(t * 5 + i) * 1.5 * u, y = p[1] + 2 - u * len * (0.6 + H(i, 4) * 0.8);
        const s = Math.max(1, Math.round((1 - u) * 4.6)), a = Math.min(1, (1 - u) * 1.1);
        FX113.px(g, x - s / 2 - 0.5, y - s * 0.6, s + 1, Math.round(s * 1.8), c[1], a * 0.55);
        FX113.px(g, x - s / 2, y - s * 0.3, s, Math.round(s * 1.3), u < 0.35 ? c[0] : c[1], a);
        if (u < 0.45) FX113.px(g, x, y, 1, 1, c[2], a);
      }
    },
    ember(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(22 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.9 * (0.7 + H(i, 4) * 0.6) + H(i, 5)), p = P[Math.floor(H(i, 6) * P.length)];
        const x = p[0] + Math.sin(t * 3 + i * 1.7) * 6 * u, y = p[1] - u * o.hh * 0.7;
        FX113.px(g, x, y, 1, 1, H(i, 7) < 0.5 ? c[2] : c[0], 1 - u);
      }
    },
    mist(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, n = Math.round(7 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 0.45 * (i % 2 ? 1 : -1) + i * 6.2832 / n, x = cx + Math.cos(a) * w * 0.55, y = cy + hh * 0.1 + Math.sin(a) * hh * 0.28, r = hh * (0.16 + 0.05 * Math.sin(t * 1.3 + i));
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, FX113.rgba(c[0], 0.16)); gr.addColorStop(1, FX113.rgba(c[0], 0));
        g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    wisp(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(14 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.45 * (0.7 + H(i, 8) * 0.6) + H(i, 9)), ph = t * 2.2 + i, p = P[Math.floor(H(i, 10) * P.length)];
        const x = p[0] + Math.sin(ph) * 5 * u, y = p[1] - u * o.hh * 0.6, a = Math.sin(Math.min(1, u * 1.4) * Math.PI);
        for (let j = 3; j >= 1; j--) FX113.px(g, x - Math.sin(ph - j * 0.4) * 2, y + j * 2, 1, 1, c[0], a * (0.5 - j * 0.12));
        FX113.px(g, x - 1, y - 1, 2, 2, c[2], a * 0.9);
      }
    },
    spark(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(14 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 1.1 * (i % 2 ? 1 : -0.8) + i * 6.2832 / n, r = w * 0.62 * (0.8 + 0.35 * H(i, 11));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.5, tw = 0.5 + 0.5 * Math.sin(t * 7 + i * 3);
        FX113.px(g, x, y, 1, 1, c[2], tw);
        if (tw > 0.7) { FX113.px(g, x - 1, y, 3, 1, c[0], tw * 0.6); FX113.px(g, x, y - 1, 1, 3, c[0], tw * 0.6); }
      }
    },
    bolt(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, j = Math.floor(t * 8), m = k > 1 ? 4 : 3;
      for (let q = 0; q < m; q++) {
        if (q && H(j * 3 + q, 12) > 0.75) continue;
        let x = cx + (H(j * 3 + q, 13) - 0.5) * w * 0.8, y = cy + (H(j * 3 + q, 14) - 0.3) * hh * 0.7;
        const dx = (H(j * 3 + q, 15) - 0.5) * 2;
        g.globalAlpha = 1; g.lineWidth = 1;
        const pts = [[x, y]];
        for (let s = 0; s < 7; s++) { x += dx * 6 + (H(j * 7 + q * 5 + s, 16) - 0.5) * 10; y -= 5 + H(j * 5 + s + q, 17) * 6; pts.push([x, y]); }
        for (const [lw, col, a] of [[3, c[0], 0.3], [1, c[2], 0.95]]) {
          g.strokeStyle = FX113.rgba(col, a); g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
          for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
          g.stroke();
        }
      }
    },
    snow(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(22 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.32 * (0.7 + H(i, 18) * 0.6) + H(i, 19));
        const x = cx + (H(i, 20) - 0.5) * w * 1.7 + Math.sin(t + i) * 5, y = cy - hh * 0.62 + u * hh * 1.1;
        FX113.px(g, x, y, H(i, 21) < 0.3 ? 2 : 1, 1, c[2], 1 - Math.abs(u - 0.5) * 2);
      }
    },
    bubble(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(14 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.42 * (0.7 + H(i, 22) * 0.6) + H(i, 23)), p = P[Math.floor(H(i, 24) * P.length)];
        const x = p[0] + Math.sin(t * 3 + i) * 2, y = p[1] - u * o.hh * 0.7, r = 1 + Math.round(u * 2), a = 0.8 * (1 - u);
        FX113.px(g, x - r, y, 1, 1, c[2], a); FX113.px(g, x + r, y, 1, 1, c[2], a); FX113.px(g, x, y - r, 1, 1, c[2], a); FX113.px(g, x, y + r, 1, 1, c[0], a);
      }
    },
    blade(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, n = k > 1 ? 9 : 6;
      for (let i = 0; i < n; i++) {
        const a = t * 0.9 + i * 6.2832 / n, x = cx + Math.cos(a) * w * 0.64, y = cy - hh * 0.05 + Math.sin(a) * hh * 0.22, d = 0.45 + 0.55 * (Math.sin(a) * 0.5 + 0.5);
        FX113.px(g, x, y - 5, 1, 9, c[2], d); FX113.px(g, x - 1, y - 4, 1, 7, c[0], d * 0.6);
        FX113.px(g, x - 2, y - 6, 5, 1, c[1], d); FX113.px(g, x, y - 8, 1, 2, c[1], d);
      }
    },
    shard(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(10 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 0.7 * (i % 2 ? 1 : -1) + i * 6.2832 / n, r = w * 0.6 * (0.85 + 0.3 * H(i, 25));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.45, f = Math.abs(Math.sin(t * 2 + i));
        FX113.px(g, x, y - 2, 1, 5, c[2], 0.5 + 0.5 * f); FX113.px(g, x - 1, y - 1, 3, 3, c[0], 0.35 + 0.4 * f);
      }
    },
    sand(g, o) {
      const { cx, cy, hh, w, t, k, c } = o, H = FX113.H, n = Math.round(42 * k);
      for (let i = 0; i < n; i++) {
        const a = t * 0.7 * (0.7 + H(i, 26) * 0.6) + H(i, 27) * 6.2832, r = w * (0.48 + 0.28 * H(i, 28));
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.32 + (H(i, 29) - 0.5) * hh * 0.55;
        FX113.px(g, x, y, 1, 1, H(i, 30) < 0.3 ? c[2] : c[0], 0.45 + 0.4 * (Math.sin(a) * 0.5 + 0.5));
      }
    },
    steam(g, o) {
      const { t, k, c, P } = o, H = FX113.H, n = Math.round(9 * k);
      for (let i = 0; i < n; i++) {
        const u = FX113.fr(t * 0.3 * (0.7 + H(i, 31) * 0.6) + H(i, 32)), p = P[Math.floor(H(i, 33) * P.length)];
        const x = p[0] + u * 10 * (H(i, 34) > 0.5 ? 1 : -1), y = p[1] - u * o.hh * 0.6, r = 3 + u * 11;
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, FX113.rgba(c[0], 0.26 * (1 - u))); gr.addColorStop(1, FX113.rgba(c[0], 0));
        g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    ring(g, o) {
      const { cx, cy, hh, w, t, c } = o;
      for (let j = 0; j < 3; j++) {
        const u = FX113.fr(t * 0.55 + j / 3), rx = w * 0.3 + u * w * 0.7;
        g.globalAlpha = 1; g.strokeStyle = FX113.rgba(c[0], (1 - u) * 0.6); g.lineWidth = 1;
        g.beginPath(); g.ellipse(cx, cy + hh * 0.45, rx, rx * 0.22, 0, 0, Math.PI * 2); g.stroke();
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
    try { const q = FX113.body(b, t || 0); if (q) return q; } catch (e) { }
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
    const o = Object.assign({ t, k: P.n >= 3 ? 1.6 : 1, c: A.c }, q);
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      const pulse = 0.75 + 0.25 * Math.sin(t * 3);
      const gr = g.createRadialGradient(q.cx, q.cy, q.hh * 0.1, q.cx, q.cy, q.hh * 0.75);
      gr.addColorStop(0, FX113.rgba(A.c[0], 0.16 * pulse)); gr.addColorStop(1, FX113.rgba(A.c[0], 0));
      g.fillStyle = gr; g.fillRect(q.cx - q.hh, q.cy - q.hh, q.hh * 2, q.hh * 2);
      // 身體外緣一圈會呼吸的光（每隻都有），再疊各自的粒子
      for (let i = 0; i < q.P.length; i++) { const p = q.P[i], a = 0.4 + 0.25 * Math.sin(t * 4 + i * 0.7); FX113.px(g, p[0] - 2, p[1] - 2, 4, 4, A.c[0], a * pulse * 0.6); FX113.px(g, p[0] - 1, p[1] - 1, 2, 2, A.c[2], a * pulse * 0.5); }
      for (const k of A.k) { const f = FX113.STYLE[k]; if (f) f(g, o); }
    } finally { g.restore(); }
  },
  // ---------- 變身演出（2026-12-16 使用者追加）----------
  // 時間軸（秒，F.dur 約 3.4）：0～0.6 鏡頭拉近、上下黑邊｜0.35～2.5 台詞字幕｜0.5～1.15 光往身上聚｜1.15 爆氣（閃白、衝擊波、光束）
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
      // 光往身上聚
      if (e >= 0.5 && e < FX113.BURST) {
        const u = FX113.ez((e - 0.5) / (FX113.BURST - 0.5));
        for (let i = 0; i < 30; i++) {
          const a = i * 6.2832 / 30 + FX113.H(i, 40) * 0.4, r0 = 170 * (1 - u) + R0 * 0.25, r1 = r0 + 12 + 16 * (1 - u);
          g.strokeStyle = FX113.rgba(i % 3 ? c[0] : c[2], 0.25 + 0.6 * u); g.lineWidth = 1;
          g.beginPath(); g.moveTo(S.x + Math.cos(a) * r0, S.y + Math.sin(a) * r0 * 0.6); g.lineTo(S.x + Math.cos(a) * r1, S.y + Math.sin(a) * r1 * 0.6); g.stroke();
        }
        const R = 8 + R0 * 0.55 * u, gr = g.createRadialGradient(S.x, S.y, 0, S.x, S.y, R);
        gr.addColorStop(0, FX113.rgba(c[2], 0.45 + 0.4 * u)); gr.addColorStop(0.5, FX113.rgba(c[0], 0.3 * u)); gr.addColorStop(1, FX113.rgba(c[0], 0));
        g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(S.x - R, S.y - R, R * 2, R * 2);
      }
      // 爆氣：閃白、往外衝的光束、兩圈衝擊波
      const eb = e - FX113.BURST;
      if (eb >= 0 && eb < 0.3) { g.globalAlpha = 1; g.fillStyle = FX113.rgba(c[2], 0.8 * (1 - eb / 0.3)); g.fillRect(0, 0, 320, 180); }
      if (eb >= 0 && eb < 0.7) {
        const u = eb / 0.7;
        for (let i = 0; i < 16; i++) {
          const a = i * 6.2832 / 16 + FX113.H(i, 41) * 0.3, r0 = R0 * (0.2 + 0.5 * u), r1 = r0 + R0 * (0.5 + FX113.H(i, 42) * 0.6) * (1 - u * 0.5);
          g.strokeStyle = FX113.rgba(i % 2 ? c[0] : c[2], 0.85 * (1 - u)); g.lineWidth = 2;
          g.beginPath(); g.moveTo(S.x + Math.cos(a) * r0, S.y + Math.sin(a) * r0 * 0.7); g.lineTo(S.x + Math.cos(a) * r1, S.y + Math.sin(a) * r1 * 0.7); g.stroke();
        }
      }
      for (let j = 0; j < 2; j++) {
        const u = (eb - j * 0.12) / 0.75; if (u <= 0 || u >= 1) continue;
        const rx = 10 + u * 240;
        g.strokeStyle = FX113.rgba(j ? c[0] : c[2], 0.85 * (1 - u)); g.lineWidth = 3 * (1 - u) + 1;
        g.beginPath(); g.ellipse(S.x, S.y, rx, rx * 0.45, 0, 0, Math.PI * 2); g.stroke();
      }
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
            const gr = g.createRadialGradient(tip, B.y + B.h / 2, 0, tip, B.y + B.h / 2, 10);
            gr.addColorStop(0, FX113.rgba('#ffffff', 0.9)); gr.addColorStop(0.4, FX113.rgba(c[0], 0.5)); gr.addColorStop(1, FX113.rgba(c[0], 0));
            g.fillStyle = gr; g.fillRect(tip - 10, B.y - 8, 20, 20);
            for (let i = 0; i < 10; i++) { const u = FX113.fr(t * 1.8 + FX113.H(i, 43)); FX113.px(g, tip - 6 + FX113.H(i, 44) * 10, B.y - u * 12, 1, 1, i % 2 ? '#ffffff' : c[2], 1 - u); }
          }
        }
      }
      g.globalCompositeOperation = 'source-over';
      // 台詞字幕
      if (F.line && e >= 0.35 && e < 2.5) {
        const a = Math.min(1, (e - 0.35) / 0.2, (2.5 - e) / 0.25);
        g.globalAlpha = a * 0.7; g.fillStyle = '#0a0610'; g.fillRect(0, 138, 320, 20);
        g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '10px Cubic11, "Microsoft JhengHei", serif';
        const txt = `${b.name}「${typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(F.line) : F.line}」`;
        g.fillStyle = '#000'; g.fillText(txt, 161, 149); g.fillStyle = '#fff4e0'; g.fillText(txt, 160, 148);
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

  // ---------- 第三階段的造型 ----------
  F3: {
    sisui: {
      name: '逆時之相',
      pal: ['#120a2c', '#3c2c80', '#9c8ae8', '#f4f0ff'], acc: '#7ff0ff', edge: '#7ff0ff',
      back(g, B, W, H, X) {
        // 碎掉的時晷：一圈有缺口的青色環、十二道刻度、兩根斷掉的指針
        const cx = B.x + B.w / 2, cy = B.y + B.h * 0.42, R = Math.min(W / 2 - 2, H / 2 - 2, Math.max(B.w, B.h) * 0.62);
        for (let i = 0; i < 360; i++) {
          const a = i * Math.PI / 180;
          if ((i > 20 && i < 38) || (i > 200 && i < 214)) continue;
          X(cx + Math.cos(a) * R, cy + Math.sin(a) * R, '#7ff0ff', 0.75);
          X(cx + Math.cos(a) * (R - 1), cy + Math.sin(a) * (R - 1), '#2a6a90', 0.6);
        }
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6;
          for (let d = 0; d < 3; d++) X(cx + Math.cos(a) * (R - 3 - d), cy + Math.sin(a) * (R - 3 - d), k % 3 ? '#9cd8f0' : '#f4f0ff', 0.85);
        }
        for (let d = 0; d < R * 0.55; d++) X(cx + Math.cos(-2.2) * d, cy + Math.sin(-2.2) * d, '#f4f0ff', 0.6);
        for (let d = R * 0.2; d < R * 0.8; d++) X(cx + Math.cos(0.5) * d, cy + Math.sin(0.5) * d, '#7ff0ff', 0.55);
      },
      front(g, B, W, H, X) {
        // 身邊浮著三顆砂晶
        const pts = [[B.x - 3, B.y + B.h * 0.3], [B.x + B.w + 2, B.y + B.h * 0.45], [B.x + B.w * 0.5, B.y - 4]];
        for (const [x, y] of pts) {
          for (let d = -3; d <= 3; d++) { const s = 3 - Math.abs(d); for (let e = -s; e <= s; e++) X(x + e, y + d, Math.abs(e) === s ? '#2a6a90' : '#bff8ff', 1); }
          X(x, y - 1, '#ffffff', 1);
        }
      },
    },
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
  const f0 = E.drawFx;
  E.drawFx = function (g) {
    const out = f0 ? f0.apply(this, arguments) : undefined;
    if (E.headless || !g) return out;
    try {
      const r = E.run, b = r && r.battle;
      if (b && b.ph113 && b.ph113.n >= 2 && b.hp > 0) FX113.aura(g, b, PH113.now() / 1000);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v113fx', e); }
    return out;
  };
  // 變身演出：鏡頭拉近（save／restore 成對）、血條顯示充值中的比例，畫完再疊演出的光、字
  const d0 = E.draw;
  E.draw = function (g) {
    const F = PH113.fx, r = E.run, b = r && r.battle;
    if (!F || !g || E.headless) return d0.apply(this, arguments);
    if (!b || F.b !== b) { PH113.release(); return d0.apply(this, arguments); }
    const e = (PH113.now() - F.t0) / 1000;
    if (e > F.dur + 0.5) { PH113.release(); return d0.apply(this, arguments); }
    let C = null, h0 = b.hp, out;
    try { C = FX113.cam(F, e); } catch (er) { }
    g.save();
    try {
      b.hp = Math.max(1, Math.round(b.hpMax * FX113.cineHp(F, e)));
      if (C && C.z > 1.001) { g.translate(C.px, C.py); g.scale(C.z, C.z); g.translate(-C.fx, -C.fy); }
      out = d0.apply(this, arguments);
    } finally { g.restore(); b.hp = h0; }
    try { if (C) FX113.cineFx(g, F, e, C); } catch (er) { if (typeof console !== 'undefined') console.warn('v113 cine', er); }
    return out;
  };
  Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
  // 第三階段的造型
  const es0 = E.enemySprite;
  if (es0) E.enemySprite = function (id) {
    const c = es0.apply(this, arguments);
    try {
      const r = E.run, b = r && r.battle;
      if (c && b && b.id === id && b.ph113 && b.ph113.n >= 3 && FX113.F3[id]) {
        // 演出爆氣之前還是舊造型
        const F = PH113.fx;
        if (F && F.b === b && F.n >= 3 && (PH113.now() - F.t0) / 1000 < FX113.BURST) return c;
        return FX113.form3(id, c);
      }
    } catch (e) { }
    return c;
  };
})();
