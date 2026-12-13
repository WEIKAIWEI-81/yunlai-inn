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
  // 一團柔軟的霧（中間濃、邊緣淡）
  function fog(g, x, y, r, col, a) {
    if (a <= 0.01 || r < 2) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); gr.addColorStop(0.55, `rgba(${col},${(a * 0.6).toFixed(3)})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 壓扁的霧（貼著地面）
  function flatFog(g, x, y, r, sx, sy, col, a) {
    if (a <= 0.01) return;
    g.save();
    try { g.translate(x, y); g.scale(sx, sy); fog(g, 0, 0, r, col, a); } finally { g.restore(); }
  }
  // 橢圓上的一段弧，只畫前半圈（front）或後半圈
  function arcHalf(g, x, y, r, ry, a0, a1, front) {
    g.beginPath();
    let pen = false;
    for (let j = 0; j <= 10; j++) {
      const an = a0 + (a1 - a0) * j / 10, sn = Math.sin(an), ok = front ? sn >= 0 : sn < 0;
      const px = x + Math.cos(an) * r, py = y + sn * ry;
      if (ok) { if (pen) g.lineTo(px, py); else g.moveTo(px, py); pen = true; } else pen = false;
    }
    g.stroke();
  }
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
    const eyes = (B) => { const m = B.mouth || [B.cx, B.top + 30]; return [[m[0] - 4, m[1] - 2], [m[0] + 3, m[1] - 2]]; };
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
      g.save();
      try {
        // 外圈一層暗紅灰（讓黑霧在暗的背景上也看得出輪廓），裡面再疊黑的
        for (const c of COL) { const [x, y, r, al] = colAt(c, t, B); fog(g, x, y, r * 1.25, '70,34,30', al * 0.45); }
        for (const c of COL) { const [x, y, r, al] = colAt(c, t, B); fog(g, x, y, r, '6,3,4', al); }
      } finally { g.restore(); }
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
        if (va > 0.01) for (let i = 0; i < 9; i++) { const an = i * 0.7 + t * 0.6 * (i % 2 ? 1 : -1), x = B.cx + Math.cos(an) * B.w * 0.18, y = B.cy + 4 + Math.sin(an * 1.3) * B.h * 0.28; fog(g, x, y, 22 + (i % 3) * 6, '8,4,6', va); }
        // 地上往前滾的黑霧
        const k = out(t);
        for (const f of GND) {
          const roll = 70 * (1 - K.out(seg(t, f.t0, f.t0 + 1.2)));
          let x = f.x + roll - t * f.sp + Math.sin(t * 1.5 + f.ph) * 4;
          if (k > 0) x += (x < B.cx ? -1 : 1) * k * 90;
          const a = 0.8 * seg(t, f.t0, f.t0 + 0.5) * (1 - seg(t, HIT + 0.35, 2.45));
          flatFog(g, x, B.ft - 3 + f.y, f.r * 1.2, 2.6, 0.7, '70,34,30', a * 0.4);
          flatFog(g, x, B.ft - 2 + f.y, f.r, 2.6, 0.62, '6,3,4', a);
        }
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
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (let i = 0; i < NR; i++) {
          const u = i / (NR - 1), v = vis(u, t);
          if (v <= 0.01) continue;
          const [x, y] = axis(B, u, t), r = ringR(u, t, B), ry = r * 0.28, rot = t * (7 + u * 4) + i * 0.9, col = colU(u);
          for (let s = 0; s < 3; s++) {
            const a0 = rot + s * 2.094 + 0.4 * Math.sin(i * 2.3 + s), a1 = a0 + 0.9 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 + i * 1.7 + s * 2));
            g.strokeStyle = `rgba(${col},${(0.28 * a * v).toFixed(3)})`; g.lineWidth = 5; arcHalf(g, x, y, r, ry, a0, a1, front);
            g.strokeStyle = `rgba(${col},${(0.95 * a * v).toFixed(3)})`; g.lineWidth = 1.6; arcHalf(g, x, y, r, ry, a0, a1, front);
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
    const bat = (x, y, w) => ({ cx: x + w * 0.955, cy: y + w * 0.3, h: w * 1.28, w: w * 0.36 });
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
    const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const NEB = ['150,70,255', '80,60,230', '255,90,200', '90,40,200', '200,120,255'];
    // 被咬了一口的金月亮
    function moon(g, x, y, r, a) {
      if (a <= 0.01) return;
      g.save();
      try {
        g.globalAlpha *= a;
        P87.glow(g, x, y, r * 1.9, '255,220,120', 0.5);
        const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
        gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.6, '#ffe070'); gr.addColorStop(1, '#e8a830');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
        g.fillStyle = 'rgba(200,150,70,0.6)';
        for (const [dx, dy, rr] of [[-0.35, 0.15, 0.22], [0.1, 0.42, 0.14], [-0.05, -0.3, 0.12]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r, 0, 6.2832); g.fill(); }
        // 咬掉的缺口：三個重疊的圓，顏色是裂縫裡面的深紫
        g.fillStyle = '#0e0420';
        for (const [dx, dy, rr] of [[0.78, -0.55, 0.5], [1.0, 0.1, 0.42], [0.62, -1.0, 0.36]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r, 0, 6.2832); g.fill(); }
        g.fillStyle = '#fff0b0';
        for (const [dx, dy] of [[0.4, -0.9], [0.62, 0.42], [0.95, -0.2]]) g.fillRect(Math.round(x + dx * r), Math.round(y + dy * r), 1, 1);
      } finally { g.restore(); }
    }
    // 畫一道裂縫：中心、高、半寬、動畫時間、月亮（0～1，在裂縫的哪裡、多亮）
    function drawRift(g, cx, cy, h, w, at, mo) {
      if (w < 0.8) return;
      const pts = riftPts(cx, cy, h, w, at);
      P87.glow(g, cx, cy, w * 2.4 + 34, '150,70,255', 0.4 * Math.min(1, w / 18));
      g.save();
      try {
        path(g, pts);
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h * 0.55);
        gr.addColorStop(0, '#3a1468'); gr.addColorStop(0.45, '#160630'); gr.addColorStop(1, '#04010a');
        g.fillStyle = gr; g.fill();
        g.save();
        try {
          g.clip();
          g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 5; i++) { const an = at * (0.9 + i * 0.3) + i * 1.3; P87.glow(g, cx + Math.cos(an) * w * 0.4, cy + Math.sin(an) * h * 0.22, h * 0.2, NEB[i], 0.42); }
          P87.vortex(g, cx, cy, h * 0.42, at * 2.2, 'rgba(210,160,255,0.55)', 0.55, 3, 0.9);
          // 往外飛的星星（像從很深的地方衝過來）
          const rnd = K.sr(57);
          for (let i = 0; i < 50; i++) {
            const an = rnd() * 6.2832, sp = 0.3 + rnd() * 0.7, ph = rnd(), k = (ph + at * sp * 0.8) % 1, d = k * k * h * 0.5;
            const x = cx + Math.cos(an) * d * 0.6, y = cy + Math.sin(an) * d, s = k > 0.7 ? 2 : 1, al = (0.3 + 0.7 * k).toFixed(2);
            g.fillStyle = i % 5 ? `rgba(225,210,255,${al})` : `rgba(255,240,180,${al})`;
            g.fillRect(Math.round(x), Math.round(y), s, s);
          }
          g.globalCompositeOperation = 'source-over';
          if (mo) moon(g, cx + w * 0.12, cy - h * 0.22, Math.max(6, w * 0.4), mo);
        } finally { g.restore(); }
        // 邊緣：紫光、亮邊，再加幾條亂竄的電絲
        g.globalCompositeOperation = 'lighter'; g.lineJoin = 'miter';
        for (const [lw, c] of [[6, 'rgba(150,70,255,0.35)'], [3, 'rgba(210,140,255,0.85)'], [1, 'rgba(255,245,255,1)']]) { path(g, pts); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
        const n = Math.floor(at * 18);
        g.lineWidth = 1;
        for (let i = 0; i < 6; i++) {
          const r = K.sr(n * 7 + i), p = pts[1 + Math.floor(r() * (pts.length - 2))], sd = p[0] > cx ? 1 : -1;
          let x = p[0], y = p[1];
          g.strokeStyle = r() < 0.3 ? 'rgba(255,230,170,0.85)' : 'rgba(230,190,255,0.85)';
          g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s < 4; s++) { x += sd * (3 + r() * 6); y += (r() - 0.5) * 9; g.lineTo(x, y); }
          g.stroke();
        }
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
            for (const [lw, c] of [[8, `rgba(150,70,255,${0.3 * f})`], [4, `rgba(200,130,255,${0.75 * f})`], [1.5, `rgba(255,245,255,${f})`]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(xe, ye); g.stroke(); }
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
        const fade = r && !r.battle && !r.encounter && A ? K.cl((A.enemyDie || 0) / 0.6) : 1;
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
    const S0 = T.guiao, mv = S0.move, HIT = S0.hit || 1.8, ROAR = S0.roar || 1.85, RY = 0.27;
    const cen = (B) => [B.hx, B.ft - 4];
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
        g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        // 一圈圈往裡流的水環（越裡面轉得越快）
        const fl = (t * 0.7) % 1;
        for (let i = 0; i < 9; i++) {
          const u = (i + 1 - fl) / 9, rr = r * Math.pow(u, 0.9), sp = rot / (u + 0.3), al = a * (0.15 + 0.5 * u) * Math.min(1, (1 - u) * 6 + 0.2);
          g.strokeStyle = `rgba(${u > 0.5 ? '200,245,255' : '110,220,230'},${al.toFixed(3)})`; g.lineWidth = u > 0.6 ? 1.5 : 1;
          for (let s = 0; s < 4; s++) { const a0 = sp + s * 1.571 + i; g.beginPath(); g.ellipse(x, y, rr, rr * RY, 0, a0, a0 + 0.95); g.stroke(); }
        }
        // 六條浪花旋臂，越往裡越細
        for (let k = 0; k < 6; k++) {
          let px = null, py = null;
          for (let j = 0; j <= 28; j++) {
            const v = j / 28, an = rot + k / 6 * 6.2832 + v * 4.6, rr = r * (1 - v * 0.94);
            const qx = x + Math.cos(an) * rr, qy = y + Math.sin(an) * rr * RY;
            if (px != null) {
              g.strokeStyle = `rgba(230,250,255,${(a * (0.85 - 0.65 * v)).toFixed(3)})`; g.lineWidth = 3.2 * (1 - v) + 0.6;
              g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke();
            }
            px = qx; py = qy;
          }
        }
        // 順著旋臂往中間流的白沫
        g.fillStyle = '#ffffff';
        for (const [an0, ph, sp, big] of FOAM) {
          const v = (ph + t * sp) % 1, an = rot + an0 + v * 4.6, rr = r * (1 - v * 0.94);
          g.globalAlpha = a * (0.9 - 0.7 * v);
          g.fillRect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * RY), big ? 2 : 1, 1);
        }
        g.globalAlpha = 1;
        // 外圈隆起的浪頭
        g.strokeStyle = `rgba(150,230,255,${(0.35 * a).toFixed(3)})`; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, r, r * RY, 0, 0, 6.2832); g.stroke();
        g.strokeStyle = `rgba(240,252,255,${(0.85 * a).toFixed(3)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 1, r * 0.98, r * RY * 0.98, 0, 0, 6.2832); g.stroke();
        for (let s = 0; s < 10; s++) { const an = rot * 0.6 + s * 0.628; g.fillStyle = `rgba(255,255,255,${(0.9 * a).toFixed(3)})`; g.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * RY) - 2, 2, 2); }
      } finally { g.restore(); }
    }
    const ripple = (B, r0, r1, life, a, lw, delay) => { const [x, y] = cen(B); add({ k: 'ring', x, y, r0, r1, c: 'rgba(200,245,255,0.9)', life, ry: RY, a, lw, back: true, t: -(delay || 0) }); };
    T.guiao = {
      _v93: true, _v93b: true,
      dur: 2.7, hit: HIT, roar: ROAR, shake: 0.9, flash: '190,240,255', flashA: 0.4,
      snd: [[0, 'x_rumble'], [0.15, 'x_whirlpool93'], [0.5, 'x_tide'], [0.95, 'x_boomdeep'], [HIT, 'x_splash'], [HIT + 0.02, 'x_boomdeep'], [HIT + 0.12, 'x_splash']],
      scr(g, C, t) {
        const d = WA(t);
        if (d > 0.01) { g.fillStyle = `rgba(0,10,22,${(0.3 * d).toFixed(3)})`; g.fillRect(0, 0, 320, 180); }
      },
      back(g, C, t, B) { pool(g, t, B); },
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
        P87.ring(x, B.ft - 4, B.w * 1.1, 'rgba(200,240,255,0.9)', 0.7, 0.3, 2);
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
    const lamp = (B) => [B.x + B.w * 0.25, B.y + B.h * 0.36];
    const eyes = (B) => { const m = B.mouth || [B.cx, B.top + 20]; return [[m[0] - 4, m[1] - 2], [m[0] + 3, m[1] - 2]]; };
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
        g.save();
        try {
          for (const m of MIST) {
            const x = ((m.x - t * m.sp + Math.sin(t + m.ph) * 4) - 80 + 360) % 360 + 80, a = 0.75 * seg(t, 0.1, 0.7) * (1 - seg(t, HIT + 0.3, 2.7));
            flatFog(g, x, B.ft - 3 + m.y, m.r, 2.4, 0.6, '70,104,100', a);
          }
        } finally { g.restore(); }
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
