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
  };
  // —— 畫一顆粒子（祕境原本沒有的種類；客棧的幾個場景全部走這裡） ——
  const drawPart = (g, p, life) => {
    const x = R(p.x), y = R(p.y);
    switch (p.k) {
      case 'fog': g.globalAlpha = p.a * Math.min(1, p.t / 4) * (1 - Math.max(0, life - 0.8) * 5); g.fillStyle = p.c; g.fillRect(x, y, p.w, 6); g.fillRect(x + 8, y - 3, Math.max(4, p.w - 22), 3); g.fillRect(x + 14, y + 6, Math.max(4, p.w - 30), 2); break;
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
        if (on) { g.globalAlpha = 0.16; g.fillStyle = '#e8f0ff'; g.fillRect(0, 0, 320, 180); g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; let bx = x; for (let i = 0; i < 6; i++) { g.fillRect(bx, i * 9, 2, 9); bx += p.zig[i]; g.fillRect(Math.min(bx, bx - p.zig[i]), i * 9 + 8, Math.abs(p.zig[i]) + 2, 1); } }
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
    q1: { out: 1, sky: 1 }, q3: { cave: 1, mistLow: 1 }, q5: { ash: 1 }, q6: { ash: 1 }, q7: { ash: 1 },
    g5: { cave: 1 }, g6: { cave: 1 }, g7: { mistLow: 1 }, g8: { mistLow: 1 },
    f6: { snowy: 1, sky: 1 }, f7: { snowy: 1, sky: 1 },
    j5: { cave: 1, windy: 1 }, h5: { cave: 1 },
    gx1: { mistLow: 1, sky: 1 }, gx3: { mistLow: 1, sky: 1, windy: 1 },
    yq2: { cloud: 1, storm: 1 }, yq2b: { sand: 1 },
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
    const season = State.season(), wx = G.weather;
    const min = (r.startMin != null ? r.startMin : (typeof EX_START !== 'undefined' ? EX_START : 21 * 60)) + (r.slots || 0) * 30;
    const late = !pf.day && min >= 23 * 60, deep = !pf.day && min >= 25 * 60;
    if (pf.out) {
      const dense = pf.forest ? 2 : 1;
      if (season === 0 && !has('petals') && ch(1.3 * dense)) S.leaf(add, PETAL);
      if (season === 1) { if (!pf.day && !has('fireflies') && ch(1.2 * dense)) S.fly(add, '#e0ff70'); if (ch(0.3 * dense)) S.leaf(add, LEAF[1]); }
      if (season === 2 && ch(2.2 * dense)) S.leaf(add, LEAF[2]);
      if (season === 3 && wx !== 'snow' && ch(1.4)) S.snow(add, { slow: true });
      if (wx === 'rain' && ch(34)) S.rain(add);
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
    if (pf.storm && ch(0.16)) S.flash(add);
    if (pf.sand && ch(7)) S.sand(add);
  };

  if (typeof Explore !== 'undefined') {
    Explore.ambient = ambient;
    Explore.drawPart = drawPart;
    // 踢館比武：場地就是客棧門前
    const bf0 = Explore.bgFor;
    Explore.bgFor = function (id) {
      if (id === 'arena' && typeof View45 !== 'undefined' && View45.arenaBg && typeof G !== 'undefined' && G) {
        try { const c = View45.arenaBg(); if (c) return c; } catch (e) { }
      }
      return bf0.apply(this, arguments);
    };
  }
  return { S, drawPart, LEAF, PETAL, AREA, FLOOR };
})();
