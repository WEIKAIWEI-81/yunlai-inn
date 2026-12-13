// ============================================================
//  v98：修正頭目戰的場地，讓人有地方站、王在水裡或雲裡時背景對得上；也修好燼心地龍岩漿柱的高度
//  ・燼心地龍的岩漿柱原本從半空中噴出來：v55env 找岩漿河高度的方法把岩漿河上方那片橘色光暈（隔一列亮一列）當成了河面，
//    算出來是 105，真正的河面在 128。改成找河面那一條最亮的黃白色線，岩漿柱、冒泡、落下的岩漿團都從河面開始
//    （熔岩石魔的岩漿河也用同一個方法，只差兩格）；岩漿柱的底部多畫一圈鼓起、往兩邊翻開的岩漿
//  ・雲頂瑤池（流霞蛟王）：水池往右延伸到畫面邊，蛟王身體下半段泡在水裡；左邊多一座白玉平台，夥伴站在平台上，不再站在水裡；
//    戰鬥時蛟王身前多一層水面，蓋住沒入水中的下半身
//  ・歸墟之眼（沉淵古鯨）：左邊多一段石堤給夥伴站，右邊照舊是海
//  ・斷劍之底（擎天劍）：原本下半部是一片暗色、沒有地面，補上一片插著斷劍的岩地
//  ・瑤闕正殿（九霄鸞鳥）：右邊補一片雲海，鸞鳥腳下的雲跟背景接在一起
//  ・背景只在第一次畫出來的時候改一次（包 Explore.bgFor），一般戰鬥和走路的時候也是改過的樣子；畫法是固定的，不用亂數
// ============================================================

const Arena98 = (function () {
  'use strict';
  if (typeof Explore === 'undefined') return null;

  // ---------- 小工具 ----------
  const hash = (x, y, s) => {
    let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const over = (c, o, a) => [c[0] * (1 - a) + o[0] * a, c[1] * (1 - a) + o[1] * a, c[2] * (1 - a) + o[2] * a];

  // v25art 的 ArtBg.polish 會在背景上蓋一層暗角和薄霧；新畫的像素照同樣的算法蓋上去，顏色才接得起來
  function polishPx(c, x, y, W, H) {
    if (y < 34) c = over(c, [8, 10, 24], 0.26 * (1 - (y - (y & 1)) / 34));
    if (y >= 150) c = over(c, [6, 6, 14], 0.3 * ((y - (y & 1)) - 150) / 30);
    if (y >= 118 && y < 145) { const i = Math.floor((y - 118) / 3); c = over(c, [214, 226, 240], 0.05 * (1 - Math.abs(i - 4) / 5)); }
    for (let k = 0; k < 10; k++) { const w = 44 - k * 4; if (x < w || x >= W - w) c = over(c, [4, 4, 12], 0.045 * (1 - k / 10)); }
    return c;
  }

  // 在背景畫布上逐格改像素
  function paint(cv, fn) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    const im = g.getImageData(0, 0, W, H), d = im.data;
    const P = {
      W, H,
      get(x, y) { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; },
      set(x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = Math.round(c[0]); d[i + 1] = Math.round(c[1]); d[i + 2] = Math.round(c[2]); d[i + 3] = 255; },
      put(x, y, c) { P.set(x, y, polishPx(typeof c === 'string' ? hex(c) : c, x, y, W, H)); },   // 新畫的東西：補上暗角
      dim(x, y, k) { if (x < 0 || y < 0 || x >= W || y >= H) return; P.set(x, y, mix(P.get(x, y), [0, 0, 0], k)); },
    };
    fn(P);
    g.putImageData(im, 0, 0);
  }

  // ---------- 雲頂瑤池：水池往右延伸，左邊加白玉平台 ----------
  function fixW3(P) {
    const W = P.W;
    const wet = (c) => c[2] > 150 && c[2] > c[0] + 30;
    if (!wet(P.get(241, 150)) || !wet(P.get(241, 170))) return;   // 背景換過了就不動
    const ref = [];
    for (let y = 140; y <= 178; y++) ref[y] = [P.get(240, y), P.get(241, y), P.get(242, y), P.get(243, y)];
    for (let y = 140; y <= 178; y++) {
      for (let x = 254; x < W; x++) {
        const c = y >= 168 ? ref[y][(x - 240) & 3] : ref[y][1];   // 池底那幾列有交錯的深色點，照原本的花紋重複
        P.set(x, y, c);
      }
    }
    // 水面上幾道反光
    for (const [y, x0, n] of [[146, 262, 12], [151, 286, 18], [157, 268, 9], [162, 298, 14], [166, 276, 7], [171, 304, 10]]) {
      for (let x = x0; x < x0 + n && x < W; x++) P.set(x, y, mix(ref[y][1], [212, 238, 255], 0.7));
    }
    // 白玉平台：頂面 150～168，前緣 169～174，底下一道影子
    const xr = (y) => Math.floor(116 + (y - 150) * 0.35);
    for (let y = 150; y <= 176; y++) {
      const R = y <= 168 ? xr(y) : xr(168);
      for (let x = 0; x <= R + (y >= 175 ? 2 : 0); x++) {
        let c;
        if (y >= 175) { P.dim(x, y, 0.38); continue; }
        if (y <= 168) {
          c = '#cfcde0';
          const f = hash(x, y, 3);
          if (f < 0.16) c = '#c1bfd6'; else if (f > 0.95) c = '#dcdaea';
          if (y === 159) c = '#aba9c2';
          else if ((y < 159 && (x % 24) === 7) || (y > 159 && (x % 24) === 19)) c = '#b1afc8';
          if (y === 150) c = '#efebf7'; else if (y === 151) c = '#e2deef';
          if (x === R) c = '#e8e4f2';
        } else {
          c = y === 169 ? '#bab8ce' : y >= 173 ? '#85839e' : '#9e9cb6';
          if (y > 169 && (x % 24) === 7) c = '#8b89a3';
          if (x === R) c = '#b2b0c7';
        }
        P.put(x, y, c);
      }
    }
  }

  // ---------- 歸墟之眼：左邊一段石堤 ----------
  function fixGX5(P) {
    const xr = (y) => Math.floor(120 + (y - 155) * 0.4);
    for (let y = 155; y <= 177; y++) {
      const R = y <= 168 ? xr(y) : xr(168);
      for (let x = 0; x <= R + (y >= 176 ? 2 : 0); x++) {
        if (y >= 176) { P.dim(x, y, 0.45); continue; }
        let c;
        if (y <= 168) {
          c = '#1d4152';
          const f = hash(x, y, 7);
          if (f < 0.14) c = '#245060'; else if (f > 0.93) c = '#163646';
          if (y === 161) c = '#14303e';
          else if ((y < 161 && (x % 20) === 5) || (y > 161 && (x % 20) === 15)) c = '#173847';
          if (y === 155) c = (Math.floor(x / 6) % 5 === 2) ? '#5fc8d8' : '#3f7a88';
          else if (y === 156) c = '#2c5d6c';
          if (x === R) c = '#356a78';
        } else {
          c = y === 169 ? '#24505e' : y >= 173 ? '#0a1e2a' : '#0f2a38';
          if (y > 169 && (x % 20) === 5) c = '#0c2230';
          if (x === R) c = '#1d4252';
        }
        P.put(x, y, c);
      }
    }
  }

  // ---------- 斷劍之底：補上插著斷劍的岩地 ----------
  function fixJ5(P) {
    const W = P.W, H = P.H;
    const top = (x) => 158 + Math.round(1.6 * Math.sin(x * 0.09) + 1.2 * Math.sin(x * 0.23 + 1.3));
    const deep0 = hex('#2c3652'), deep1 = hex('#161d2e');
    for (let x = 0; x < W; x++) {
      const t0 = top(x);
      for (let y = t0; y < H; y++) {
        const k = y - t0;
        let c;
        if (k === 0) c = hex('#6e7e9e');
        else if (k === 1) c = hex('#56648a');
        else if (k <= 4) c = hex('#3a4666');
        else c = mix(deep0, deep1, Math.min(1, (k - 5) / 16));
        const f = hash(x, y, 11);
        if (k > 1 && f < 0.07) c = mix(c, [120, 136, 168], 0.35);
        else if (k > 1 && f > 0.965) c = mix(c, [0, 0, 0], 0.4);
        P.put(x, y, c);
      }
    }
    // 碎石
    for (const [x0, w] of [[22, 5], [96, 4], [146, 6], [206, 4], [252, 5], [286, 4]]) {
      const y0 = top(x0);
      for (let i = 0; i < w; i++) { P.put(x0 + i, y0 - 1, i === 0 || i === w - 1 ? '#4a5878' : '#7484a4'); if (i > 0 && i < w - 1) P.put(x0 + i, y0 - 2, '#8a9aba'); }
    }
    // 插在地上的斷劍：x、傾斜（每格往右偏多少）、高度、有沒有劍柄
    for (const [x0, sl, h, hilt] of [[10, -0.3, 8, 1], [46, 0.25, 6, 0], [120, -0.2, 9, 1], [168, 0.34, 7, 0], [214, -0.16, 8, 1], [262, 0.2, 5, 0], [300, 0.3, 9, 1], [314, -0.25, 6, 0]]) {
      const y0 = top(x0);
      let tx = x0, ty = y0;
      for (let i = 0; i < h; i++) {
        const x = Math.round(x0 + sl * i), y = y0 - i;
        P.put(x, y, i === h - 1 && !hilt ? '#9aa4b8' : '#c4ccdc');
        P.put(x + 1, y, '#7a8298');
        tx = x; ty = y;
      }
      if (hilt) { for (let i = -1; i <= 2; i++) P.put(tx + i, ty - 1, '#c8a040'); P.put(tx, ty - 2, '#6a4a2a'); P.put(tx, ty - 3, '#6a4a2a'); P.put(tx, ty - 4, '#d8b050'); }
    }
  }

  // ---------- 瑤闕正殿：右邊一片雲海 ----------
  function fixW5(P) {
    const W = P.W, H = P.H;
    const PUFF = [[180, 162, 9], [193, 155, 11], [209, 150, 12], [226, 152, 11], [243, 147, 13], [261, 150, 12], [279, 146, 13], [297, 149, 12], [313, 145, 13], [330, 149, 12]];
    const inside = (x, y) => {
      if (x >= 188 && y >= 158) return true;
      for (const [cx, cy, r] of PUFF) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r * r) return true; }
      return false;
    };
    const lite = (x, y) => { for (const [cx, cy, r] of PUFF) { const dx = x - (cx - 2), dy = y - (cy - 3); if (dx * dx + dy * dy <= (r - 4) * (r - 4) && y < cy) return true; } return false; };
    for (let y = 130; y < H; y++) {
      for (let x = 160; x < W; x++) {
        if (!inside(x, y)) continue;
        let c;
        if (!inside(x, y - 1)) c = '#fffafc';
        else if (!inside(x - 1, y)) c = '#d6b2c8';
        else if (lite(x, y)) c = '#fbf1f6';
        else if (y < 158) c = '#f1dfe9';
        else if (y < 166) c = ((x + y) & 1) && y >= 163 ? '#e2c6d6' : '#ecd6e2';
        else if (y < 173) c = ((x + y) & 1) && y >= 170 ? '#d4b2c8' : '#e2c6d6';
        else c = '#d4b2c8';
        P.put(x, y, c);
      }
    }
  }

  const FIX = { w3: fixW3, gx5: fixGX5, j5: fixJ5, w5: fixW5 };
  const bf0 = Explore.bgFor;
  Explore.bgFor = function (id) {
    const out = bf0.apply(this, arguments);
    if (out && out.c && FIX[id] && !out.c._v98) {
      out.c._v98 = 1;
      try { paint(out.c, FIX[id]); } catch (e) { }
    }
    return out;
  };

  // ---------- 流霞蛟王：戰鬥時身前一層水面 ----------
  function waterFront(g, x, w, t) {
    const x0 = Math.max(150, Math.round(x + 6)), x1 = Math.min(320, Math.round(x + w));
    if (x1 <= x0) return;
    const rows = [[165, '#6193c8', 0.42], [166, '#5f91c7', 0.55], [167, '#5c8dc4', 0.6], [168, '#5a8cc2', 0.62], [169, '#588ac0', 0.64], [170, '#5586bd', 0.66], [171, '#5384bc', 0.68], [172, '#5182ba', 0.7], [173, '#4f80b9', 0.72], [174, '#4e7eb7', 0.74], [175, '#4c7cb6', 0.76]];
    for (const [y, c, a] of rows) { g.globalAlpha = a; g.fillStyle = c; g.fillRect(x0, y, x1 - x0, 1); }
    // 水面那條亮線：跟著時間起伏，斷成一段一段
    g.globalAlpha = 0.85; g.fillStyle = '#d4eeff';
    for (let xx = x0; xx < x1; xx++) {
      if (Math.sin(xx * 0.55 + t * 1.7) < -0.25) continue;
      g.fillRect(xx, 164 + Math.round(Math.sin(xx * 0.21 + t * 2.6)), 1, 1);
    }
    // 兩三道往外擴散的水紋
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.45 + i / 3) % 1), cx = x + w * (0.35 + 0.22 * i), half = 10 + k * 26, y = 167 + Math.round(k * 5);
      g.globalAlpha = 0.5 * (1 - k); g.fillStyle = '#e8f6ff';
      g.fillRect(Math.round(cx - half), y, Math.round(half * 0.5), 1); g.fillRect(Math.round(cx + half * 0.5), y, Math.round(half * 0.5), 1);
    }
  }
  if (typeof BOSS57 !== 'undefined') {
    BOSS57.fx = BOSS57.fx || {};
    const f0 = BOSS57.fx.xiadragon;
    BOSS57.fx.xiadragon = function (g, x, y, w, t, layer) {
      const out = f0 ? f0.apply(this, arguments) : undefined;
      if (layer === 'front') {
        let fid = null; try { const fd = Explore.floorDef(); fid = fd && fd.id; } catch (e) { }
        if (fid === 'w3') { g.save(); try { waterFront(g, x, w, t); } finally { g.restore(); } }
      }
      return out;
    };
  }

  // ---------- 岩漿河的高度：找河面那條最亮的黃白線 ----------
  const CREST = {};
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
    } catch (e) { }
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
            let fid = null; try { const fd = Explore.floorDef(); fid = fd && fd.id; } catch (e) { }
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
    const x = Math.round(p.x), y = Math.round(p.y), w = p.w || 3, sw = Math.round(w + 3 + 5 * k);
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { g.globalAlpha = 0.18 * k * (1 - i * 0.3); g.fillStyle = '#ff8020'; const r = sw * (1.4 + i * 0.7); g.fillRect(Math.round(x - r), y - 3 - i, Math.round(r * 2), 5 + i * 2); }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.95; g.fillStyle = '#e05a14'; g.fillRect(x - sw, y - 2, sw * 2 + 1, 4);
      g.fillStyle = '#ffb040'; g.fillRect(x - sw + 1, y - 3, sw * 2 - 1, 2);
      g.fillStyle = '#fff0a0'; g.fillRect(x - w, y - 3, w * 2 + 1, 1);
      const lip = Math.round(2 + 3 * k);   // 往兩邊翻開的岩漿
      g.fillStyle = '#ff9a30'; g.fillRect(x - sw - lip, y - 2 - lip, 2, 2); g.fillRect(x + sw + lip - 1, y - 2 - lip, 2, 2);
      g.fillStyle = '#ffd060'; g.fillRect(x - sw - 1, y - 4, 2, 2); g.fillRect(x + sw, y - 4, 2, 2);
    } finally { g.restore(); }
  }
  const dp0 = Explore.drawPart;
  Explore.drawPart = function (g, p, life) {
    const out = dp0 ? dp0.apply(this, arguments) : undefined;
    if (p && p.k === 'b55jet') { try { jetBase(g, p, life); } catch (e) { } }
    return out;
  };

  return { FIX, crest, waterFront, jetBase };
})();
