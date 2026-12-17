// 畫面第 2 包：原本的 4 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v26art、v32icons、v27art、v32emo

;
// ===== [v26art.js] 頭像Q版重繪與妖物仙俠加工 =====
// ============================================================
//  v26 美術：
//  1. 頭像改回 Q 版小人的樣子（跟場景裡走動的是同一張臉），放大成 24×24 再補細節：
//     邊角修圓、眼睛高光、頭髮光澤、瀏海陰影、衣服明暗
//  2. 怪物與頭目：仙俠味與魄力——靈光描邊、受光面／背光面、依屬性加上符籙、魂火、符文、妖紋；
//     頭目背後多一圈法相光輪，眼睛發光；一般小怪改成仙俠風的名字
//  3. 兵器、飾品、道具、藥品、古玩、法寶、專屬道具：每一件都有自己的像素圖示（ItemIcon）
// ============================================================
const ART26 = {
  hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  hex(c) { const m = /^#(..)(..)(..)$/.exec(c) || [0, '80', '80', '80']; return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]; },
};

// ---------- 1. Q 版頭像 ----------
const QPortrait = {
  // Scale2x：把 12×14 的小人放大兩倍，斜邊修圓
  epx(g) {
    const H = g.length, W = g[0].length, at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
    const out = Array.from({ length: H * 2 }, () => new Array(W * 2).fill('.'));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const P = g[y][x], A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
      let p1 = P, p2 = P, p3 = P, p4 = P;
      if (C === A && C !== D && A !== B) p1 = A;
      if (A === B && A !== C && B !== D) p2 = B;
      if (D === C && D !== B && C !== A) p3 = C;
      if (B === D && B !== A && D !== C) p4 = D;
      out[y * 2][x * 2] = p1; out[y * 2][x * 2 + 1] = p2; out[y * 2 + 1][x * 2] = p3; out[y * 2 + 1][x * 2 + 1] = p4;
    }
    return out;
  },
  grid(look) {
    const base = buildCharGrid(look, false).slice(0, 14).map(r => r.split(''));
    const g = QPortrait.epx(base), H = g.length, W = g[0].length;
    const at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
    const hair = (c) => c === 'h' || c === 'H', skin = (c) => c === 's' || c === 'S', cloth = (c) => c === 'c' || c === 'C' || c === 'L';
    const o = g.map(r => r.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g[y][x];
      if (c === 'e') {                                   // 眼睛：左上一點高光，下緣留深色
        if (at(x, y - 1) !== 'e' && at(x - 1, y) !== 'e') o[y][x] = 'W';
        if (skin(at(x, y - 1)) && at(x - 1, y) === 'e') o[y - 1][x] = 'S';   // 上眼瞼的一點陰影
      } else if (c === 'h') {                            // 頭髮光澤：從髮頂往下第 3、4 格一道亮帶
        let d = 0; while (d < 6 && hair(at(x, y - d - 1))) d++;
        if ((d === 2 && x > 4 && x < W - 5) || (d === 3 && x > 6 && x < W - 7 && x % 2 === 0)) o[y][x] = 'H';
        if (!hair(at(x, y + 1)) && skin(at(x, y + 1)) && x % 3 === 1) o[y][x] = 'Q';   // 瀏海的髮梢
      } else if (c === 's') {
        if (hair(at(x, y - 1)) || at(x, y - 1) === 'q') o[y][x] = 'S';                 // 瀏海落在額頭上的陰影
        else if (!skin(at(x + 1, y)) && at(x + 1, y) !== 'e' && at(x + 1, y) !== 'm') o[y][x] = 'S';   // 臉的右緣
      } else if (c === 'c') {
        if (!cloth(at(x, y - 1)) && at(x, y - 1) !== 'b') o[y][x] = 'L';               // 肩線受光
        else if (!cloth(at(x + 1, y))) o[y][x] = 'C';                                  // 右側背光
      } else if (c === 'm') {
        if (at(x - 1, y) !== 'm' && at(x + 1, y) === 'm') o[y][x] = 'M';
      }
    }
    return o;
  },
  pal(look) {
    const p = charPalette(look), cloth = look.cloth || '#6a6a6a';
    return Object.assign({}, p, { W: '#ffffff', L: PX.shade(cloth, 0.28), Q: PX.shade(look.hair || '#2b2230', -0.3), M: PX.shade('#f09090', -0.2) });
  },
  canvas(look) {
    look = look || {};
    const key = 'pt26:' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const g = QPortrait.grid(look), pal = QPortrait.pal(look);
    let top = 0; while (top < 4 && g[top].every(c => c === '.')) top++;
    const c = PX.canvas(24, 24), x = c.getContext('2d');
    for (let y = 0; y < 24; y++) for (let i = 0; i < 24; i++) {
      const ch = (g[y + top] || [])[i];
      if (!ch || ch === '.' || !pal[ch]) continue;
      x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1);
    }
    PX.cache.set(key, c);
    return c;
  },
};
if (typeof Portrait !== 'undefined') { Portrait.canvas25 = Portrait.canvas; Portrait.canvas = function (look) { return QPortrait.canvas(look); }; }
if (typeof PX !== 'undefined' && PX.urlCache) for (const k of [...PX.urlCache.keys()]) if (String(k).startsWith('pt25u:')) PX.urlCache.delete(k);

// ---------- 2. 怪物：仙俠味與魄力 ----------
const MON_NAME26 = {
  rat: '噬石靈鼠', bat: '幽翼血蝠', beetle: '玄甲石蠱', lizard: '熒光菌妖', cavelord: '地脈蜥王', lavalizard: '赤焰螭', wilddog: '噬魂野犬', owl: '幽瞳梟',
  zombie: '行屍', ghoul: '屍煞犬', horde: '百屍陣', wildfox: '迷魂菇', vine: '纏魂藤', scorpion: '晶毒蠍', wisp: '遊魂燈', tanuki: '化形狸',
};
for (const k in MON_NAME26) if (ENEMIES[k] && !ENEMIES[k]._n26) { ENEMIES[k]._n26 = ENEMIES[k].name; ENEMIES[k].name = MON_NAME26[k]; }

const MonFx = {
  aura(d) {
    const p = d.pal || {}, t = d.tags || [];
    return ART26.hex(p.w || (t.includes('fire') ? '#ff9040' : t.includes('undead') ? '#9be07a' : (t.includes('spirit') || t.includes('ghost') || t.includes('sprite')) ? '#a8c8ff' : (t.includes('stone') || t.includes('machine')) ? '#7fe8ff' : t.includes('plant') ? '#c8f090' : p.e || '#ffd070'));
  },
  enhance(id, src, frame) {
    const d = ENEMIES[id]; if (!d || typeof document === 'undefined') return src;
    const S = src.width, c = PX.canvas(S, S), g = c.getContext('2d');
    const im = src.getContext('2d').getImageData(0, 0, S, S), px = im.data;
    const A = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : px[(y * S + x) * 4 + 3]);
    const col = MonFx.aura(d), boss = !!d.boss, tags = d.tags || [], h = ART26.hash(id);
    const rgba = (a) => `rgba(${col[0]},${col[1]},${col[2]},${a})`;
    // 範圍、重心
    let x0 = S, x1 = 0, y0 = S, y1 = 0, sx = 0, sy = 0, n = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (A(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); sx += x; sy += y; n++; }
    if (!n) return src;
    const cx = sx / n, cy = sy / n;
    // 頭目：背後的法相光輪（一圈細光、八道芒）
    if (boss) {
      const R = Math.min(S * 0.47, Math.max(x1 - x0, y1 - y0) * 0.56), hx = cx, hy = Math.max(R * 0.9, cy - (y1 - y0) * 0.12);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dd = Math.hypot(x + 0.5 - hx, y + 0.5 - hy), an = Math.atan2(y + 0.5 - hy, x + 0.5 - hx);
        const ring = Math.abs(dd - R) < 0.75, ring2 = Math.abs(dd - R * 0.72) < 0.5;
        const ray = dd > R * 0.74 && dd < R * 1.12 && Math.abs(((an / (Math.PI / 4) + 16.5 + (frame ? 0.06 : 0)) % 1) - 0.5) < 0.07;
        if (ring) { g.fillStyle = rgba(0.75); g.fillRect(x, y, 1, 1); }
        else if (ray) { g.fillStyle = rgba(0.6); g.fillRect(x, y, 1, 1); }
        else if (ring2) { g.fillStyle = rgba(0.3); g.fillRect(x, y, 1, 1); }
        else if (dd < R) { g.fillStyle = rgba(0.07); g.fillRect(x, y, 1, 1); }
      }
    }
    // 靈光：輪廓外一、兩格
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (A(x, y)) continue;
      let near = 9;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (A(x + i, y + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j)));
      if (near === 1) { g.fillStyle = rgba(boss ? 0.5 : 0.3); g.fillRect(x, y, 1, 1); }
      else if (near === 2 && (boss || (x + y + (frame ? 1 : 0)) % 2 === 0)) { g.fillStyle = rgba(boss ? 0.24 : 0.12); g.fillRect(x, y, 1, 1); }
    }
    g.drawImage(src, 0, 0);
    // 受光面、背光面：讓體積更明顯
    const edge = (x, y) => !A(x, y);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!A(x, y) || edge(x - 1, y) || edge(x + 1, y) || edge(x, y - 1) || edge(x, y + 1)) continue;   // 只處理描邊以內
      const lit = edge(x - 2, y) || edge(x, y - 2) || edge(x - 2, y - 2) , dark = edge(x + 2, y) || edge(x, y + 2);
      if (lit && !dark) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y, 1, 1); }
      else if (dark && !lit) { g.fillStyle = 'rgba(10,6,24,.2)'; g.fillRect(x, y, 1, 1); }
    }
    // 眼睛發光
    const eye = d.pal && d.pal.e ? ART26.hex(d.pal.e) : null;
    if (eye) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = (y * S + x) * 4;
      if (px[i + 3] && Math.abs(px[i] - eye[0]) + Math.abs(px[i + 1] - eye[1]) + Math.abs(px[i + 2] - eye[2]) < 12) {
        g.fillStyle = `rgba(${eye[0]},${eye[1]},${eye[2]},${boss ? 0.5 : 0.3})`;
        g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
        g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, 1, 1);
      }
    }
    const k = S / 24, body = [];
    for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = x0 + 2; x <= x1 - 2; x++) if (A(x, y) && A(x - 2, y) && A(x + 2, y) && A(x, y - 2) && A(x, y + 2)) body.push([x, y]);
    const pick = (i) => body.length ? body[(h + i * 7919) % body.length] : [Math.round(cx), Math.round(cy)];
    // 殭屍・亡者：額上的鎮屍符
    if (tags.includes('undead')) {
      let tx = Math.round(cx), ty = y0; for (let y = y0; y <= y1 && !A(tx, y); y++) ty = y + 1;
      const w = Math.max(2, Math.round(2.4 * k)), hh = Math.max(4, Math.round(5 * k));
      g.fillStyle = '#f2dc6a'; g.fillRect(tx - (w >> 1), ty + 1, w, hh);
      g.fillStyle = '#c8302a'; g.fillRect(tx - (w >> 1) + (w > 2 ? 1 : 0), ty + 2, 1, hh - 2); if (w > 2) g.fillRect(tx - (w >> 1), ty + 2 + (hh >> 1), w, 1);
      g.fillStyle = 'rgba(60,40,10,.5)'; g.fillRect(tx - (w >> 1), ty + hh + 1, w, 1);
    }
    // 鬼魅・精怪：兩旁的魂火
    if (tags.includes('spirit') || tags.includes('ghost') || tags.includes('sprite')) for (const [sgn, i] of [[-1, 0], [1, 1]]) {
      const fx = Math.round(sgn < 0 ? Math.max(1, x0 - 2 * k) : Math.min(S - 2, x1 + 1.5 * k)), fy = Math.round(y0 + (y1 - y0) * (0.25 + 0.3 * i)) + ((frame + i) % 2);
      g.fillStyle = rgba(0.95); g.fillRect(fx, fy, 1, 2); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(fx, fy + 1, 1, 1); g.fillStyle = rgba(0.45); g.fillRect(fx, fy - 1, 1, 1);
    }
    // 岩石・機關：身上發光的符文
    if (tags.includes('stone')) for (let i = 0; i < (boss ? 6 : 3); i++) { const [x, y] = pick(i); g.fillStyle = rgba(0.95); g.fillRect(x, y, 1, 1); g.fillStyle = rgba(0.4); g.fillRect(x - 1, y, 1, 1); g.fillRect(x, y + 1, 1, 1); }
    // 野獸：妖紋
    if (tags.includes('beast')) for (let i = 0; i < (boss ? 5 : 3); i++) { const [x, y] = pick(i + 11); g.fillStyle = rgba(0.8); g.fillRect(x, y, 1, 1); if (A(x + 1, y - 1)) g.fillRect(x + 1, y - 1, 1, 1); if (boss && A(x + 2, y - 2)) g.fillRect(x + 2, y - 2, 1, 1); }
    // 草木：飄散的靈光花粉
    if (tags.includes('plant')) for (let i = 0; i < 4; i++) { const x = (h >>> (i * 3)) % S, y = Math.max(0, y0 - 1 + ((h >>> (i * 5)) % Math.max(3, (y1 - y0) >> 1)) - frame); if (!A(x, y)) { g.fillStyle = 'rgba(220,255,170,.9)'; g.fillRect(x, y, 1, 1); } }
    // 火焰：頭頂的火星
    if (tags.includes('fire')) for (let i = 0; i < (boss ? 6 : 3); i++) { const x = Math.round(x0 + ((h >>> (i * 4)) % Math.max(1, x1 - x0))), y = Math.max(0, y0 - 1 - ((i + frame) % 3)); g.fillStyle = i % 2 ? '#ffd060' : '#ff7a30'; g.fillRect(x, y, 1, 1); }
    return c;
  },
};
if (typeof MonArt !== 'undefined') {
  const sp0 = Layers.below('MonArt.sprite', 'v26art', MonArt);
  Layers.add('MonArt.sprite', 'v26art', function (id, size = 24, frame = 0) {
    const key = 'en26:' + id + ':' + size + ':' + frame;
    if (PX.cache.has(key)) return PX.cache.get(key);
    let c = sp0.apply(this, arguments);
    try { c = MonFx.enhance(id, c, frame); } catch (e) { }
    PX.cache.set(key, c);
    return c;
  }, MonArt);
  if (typeof Bestiary !== 'undefined') Bestiary.urls = {};
}

// ---------- 3. 兵器、道具的專屬圖示 ----------
const ICON_T = {
  // —— 兵器 ——
  sword(P, v) { P.l(8.5, 15.5, 19.5, 4.5, 'a', v % 3 === 1 ? 3 : 2.2).l(9.5, 14.5, 19.5, 4.5, 'w', 0.6, true); P.l(6, 13, 11, 18, 'b', 1.7).l(4, 20, 7.5, 16.5, 'A', 1.7).d(2.4, 20.4, 'e', 1.6, 1.6); if (v % 3 === 2) P.l(3, 21.5, 1.5, 23.5, 'e', 0.8, true); },
  saber(P, v) { P.t(7, 17, 19, 3, 22, 8, 'a').t(7, 17, 22, 8, 12, 17, 'a').l(8, 16, 19.5, 4, 'w', 0.6, true); P.l(5.5, 14, 10, 18.5, 'b', 1.6).l(3.5, 20.5, 7, 17, 'A', 1.8); if (v % 2) P.d(20, 7, 'e', 1.4, 1.4); },
  halberd(P, v) { P.l(3, 22, 18, 7, 'A', 1.3); P.t(17, 8, 22.5, 1.5, 20, 9, 'a'); P.e(15.5, 9, 3.2, 2.4, 'a').e(14.8, 10, 2.2, 1.6, '.'); P.d(13, 12.4, 'e', 1.5, 1.5); if (v % 2) P.l(13.5, 13.5, 11.5, 16.5, 'e', 0.7, true); },
  bow(P, v) { P.e(10, 12, 9, 10, 'a').e(8, 12, 8, 9, '.').r(0, 0, 9, 24, '.'); P.l(11.5, 2.5, 11.5, 21.5, 'w', 0.5, true); P.d(17.6, 10.6, 'b', 1.6, 3); if (v % 2) P.l(6, 12, 20, 12, 'A', 0.7, true).t(20, 10.5, 23, 12, 20, 13.5, 'e'); },
  fist(P, v) { P.e(12, 12, 6.4, 5.8, 'a').r(7, 16.5, 10, 3.6, 'A'); P.d(7.4, 8, 'b', 2, 2).d(10.6, 7, 'b', 2, 2).d(13.8, 7.4, 'b', 2, 2); if (v % 2) P.d(16.6, 9, 'e', 1.6, 1.6); },
  hammer(P, v) { P.l(5, 21.5, 13, 13.5, 'A', 1.7); P.r(10.5, 4.5, 10, 8, 'a').r(10.5, 7.5, 10, 1.5, 'b'); if (v % 2) P.d(14.6, 5.4, 'e', 1.6, 1.6); else P.d(12, 9.8, 'w', 1.2, 1.2); },
  staff(P, v) { P.l(3.5, 20.5, 20.5, 3.5, 'a', 1.9); P.d(2.2, 19.6, 'b', 2.4, 2.4).d(19.2, 2.4, 'b', 2.4, 2.4); if (v % 2) P.d(10.8, 10.8, 'e', 2, 2); },
  talisman(P, v) { P.r(7.5, 2.5, 9, 18.5, 'a'); P.l(12, 5.5, 12, 17.5, 'e', 0.9, true).l(9.5, 8.5, 14.5, 8.5, 'e', 0.9, true).l(9.5, 13, 14.5, 13, 'e', 0.9, true); if (v % 2) P.d(11.2, 18.6, 'b', 1.6, 1.6); },
  bell(P, v) { P.e(12, 11, 6, 6.4, 'a').r(6, 11, 12, 6, 'a').r(4.8, 16.4, 14.4, 1.8, 'b'); P.d(11, 2.6, 'A', 2, 3).d(11.2, 18.6, 'e', 1.7, 2.2); if (v % 2) P.d(8.4, 8, 'w', 1.4, 2.4); },
  fan(P, v) { P.t(12, 21, 2.5, 8, 21.5, 8, 'a').e(12, 8, 9.5, 3.4, 'a'); P.l(12, 21, 6, 7, 'A', 0.5, true).l(12, 21, 12, 5, 'A', 0.5, true).l(12, 21, 18, 7, 'A', 0.5, true); P.d(11.2, 19.6, 'b', 1.7, 1.7); if (v % 2) P.d(11.2, 8.4, 'e', 1.7, 1.7); },
  orb(P, v) { P.e(12, 11, 6.8, 6.8, 'a').d(8.6, 7.4, 'w', 2.2, 2.2); P.r(7.6, 18.4, 8.8, 2.2, 'b'); if (v % 2) P.e(12, 11, 2.2, 2.2, 'e', true); },
  lute(P, v) { P.e(9.5, 15, 5.8, 6.2, 'a').l(13, 10.5, 20, 3.5, 'A', 1.8); P.l(7.5, 18.5, 19.5, 4, 'w', 0.4, true); P.d(19, 2.4, 'b', 1.8, 1.8).d(8.6, 14, 'e', 1.6, 1.6); },
  dart(P, v) { P.t(12, 2.5, 14.6, 12, 9.4, 12, 'a').t(12, 21.5, 14.6, 12, 9.4, 12, 'a').t(2.5, 12, 12, 9.4, 12, 14.6, 'a').t(21.5, 12, 12, 9.4, 12, 14.6, 'a'); P.d(11, 11, v % 2 ? 'e' : 'b', 2, 2); },
  needle(P, v) { P.l(5, 19, 19.5, 4.5, 'a', 1).d(3.6, 18.6, 'b', 1.8, 1.8); P.l(4, 20.5, 8.5, 22.5, 'e', 0.6, true).l(8.5, 22.5, 12, 20, 'e', 0.6, true); },
  // —— 飾品、道具 ——
  ring(P, v) { P.e(12, 13.5, 6.4, 6.4, 'a').e(12, 13.5, 3.6, 3.6, '.'); P.d(10.6, 5, 'e', 2.8, 2.8); },
  cord(P, v) { P.e(12, 8, 4, 3.6, 'a').e(12, 8, 1.6, 1.4, '.'); P.l(12, 11.5, 12, 15, 'a', 1.4).d(10.4, 14.6, 'b', 3.2, 2); P.l(10, 17, 9, 22, 'a', 0.9).l(12, 17, 12, 22.5, 'a', 0.9).l(14, 17, 15, 22, 'a', 0.9); },
  fang(P, v) { P.l(6, 5, 18, 5, 'A', 0.8, true); P.t(9, 6, 15, 6, 12 + (v % 2 ? 2 : -2), 20, 'a').d(10.4, 6, 'b', 3.2, 1.6); },
  pendant(P, v) { P.l(12, 2, 12, 7, 'A', 0.8); P.e(12, 12.5, 5.2, 5.6, 'a').e(12, 12.5, 1.7, 1.7, v % 2 ? 'e' : '.'); P.l(12, 18, 12, 22.5, 'b', 1.1); },
  gem(P, v) { P.t(12, 3.5, 20, 10.5, 4, 10.5, 'a').t(4, 10.5, 20, 10.5, 12, 21.5, 'a'); P.l(4.5, 10.5, 19.5, 10.5, 'w', 0.6, true).l(12, 4, 9, 10.5, 'w', 0.5, true).d(13.4, 12.6, 'e', 1.6, 1.6); },
  boots(P, v) { P.r(8, 4, 6, 11, 'a').r(8, 14.5, 12, 4.5, 'a').r(7.4, 18.6, 13.4, 1.8, 'A'); P.r(8, 4, 6, 1.6, 'b'); if (v % 2) P.l(15, 9, 19, 6.5, 'e', 0.8, true); },
  plate(P, v) { P.t(4.5, 5, 19.5, 5, 12, 21, 'a').r(4.5, 4, 15, 4.5, 'a'); P.l(12, 5, 12, 19.5, 'A', 0.6, true).d(10.8, 8.6, 'b', 2.4, 2.4); },
  feather(P, v) { P.l(6, 20.5, 18.5, 4.5, 'A', 0.7); P.e(13.5, 10, 3.4, 7, 'a').t(7, 19, 10.5, 13, 12.5, 16.5, 'a'); P.d(16, 5.4, 'e', 1.6, 1.6); },
  gourd(P, v) { P.e(12, 16, 5.8, 5.4, 'a').e(12, 8.6, 3.8, 3.6, 'a'); P.r(9.6, 11.4, 4.8, 1.5, 'b').d(11.2, 3, 'A', 1.6, 2.4); P.d(9, 13.4, 'w', 1.5, 2.2); },
  mirror(P, v) { P.e(12, 10.5, 7, 7, 'b').e(12, 10.5, 5, 5, 'a'); P.d(9.4, 7.4, 'w', 2, 2).l(12, 17.5, 12, 22.5, 'A', 1.6); },
  tablet(P, v) { P.r(7, 3.5, 10, 17, 'a').t(7, 3.5, 17, 3.5, 12, 1, 'a'); P.r(9, 7, 6, 1.4, 'b').r(9, 10.4, 6, 1.4, 'b').d(11, 14, 'e', 2, 3.6); },
  crystal(P, v) { P.t(12, 1.5, 17, 9, 7, 9, 'a').r(7, 9, 10, 8, 'a').t(7, 17, 17, 17, 12, 22.5, 'a'); P.l(12, 2.5, 12, 21.5, 'w', 0.6, true).d(8.4, 11, 'e', 1.4, 3); },
  knife(P, v) { P.t(6, 5, 18, 5, 18, 14.5, 'a').r(6, 5, 12, 9.5, 'a'); P.l(6.5, 13.6, 17.5, 13.6, 'w', 0.6, true).r(17.6, 6.6, 4.4, 2.6, 'A'); if (v % 2) P.d(8, 7, 'e', 1.5, 1.5); },
  wok(P, v) { P.e(11, 12, 8, 5.4, 'a').r(2.5, 6, 17, 6, '.').l(3, 12, 19, 12, 'A', 0.9); P.l(19, 12.6, 23, 10.4, 'b', 1.5); P.d(7, 14.4, 'w', 2.4, 1); },
  ladle(P, v) { P.e(8, 16.5, 4.8, 4.4, 'a').e(8, 15.6, 3, 2.2, 'A'); P.l(11.5, 13.5, 20, 4, 'b', 1.5); },
  stove(P, v) { P.r(5, 9, 14, 11, 'a').r(4, 7.4, 16, 2.4, 'A'); P.r(9, 14, 6, 6, 'e').d(11, 15.4, 'w', 2, 3); P.d(8, 3.4, 'b', 1.4, 3).d(14.6, 2.4, 'b', 1.4, 4); },
  abacus(P, v) { P.r(3.5, 6, 17, 12, 'A').r(5, 7.5, 14, 9, 'a'); for (let i = 0; i < 4; i++) P.d(6.4 + i * 3.4, 9 + ((i + v) % 2) * 3, 'b', 2, 2); P.l(5, 12, 19, 12, 'A', 0.5, true); },
  broom(P, v) { P.l(18, 3, 11, 12.5, 'A', 1.4); P.t(11.5, 11, 4, 21, 15, 20, 'a').r(9.4, 11, 4, 1.8, 'b'); },
  hoe(P, v) { P.l(5, 21, 17, 5.5, 'A', 1.5); P.t(15, 4, 21.5, 6.5, 14, 11, 'a'); if (v % 2) P.d(16.4, 6, 'w', 1.5, 1.5); },
  brush(P, v) { P.l(18.5, 3.5, 9.5, 14.5, 'A', 1.5); P.t(10.5, 12.5, 5, 21, 8, 15, 'a').d(10, 12.6, 'b', 2.2, 2.2); },
  teapot(P, v) { P.e(11.5, 14, 6.2, 5.2, 'a').r(8.5, 7.6, 6, 1.6, 'A').d(10.6, 5.6, 'b', 1.8, 2); P.l(17, 13, 21.5, 9.5, 'a', 1.4).e(4.6, 13.6, 2.2, 2.8, 'A').e(5, 13.6, 1, 1.4, '.'); },
  pill(P, v) { P.e(12, 12.5, 6.6, 6.6, 'a').d(8.6, 8.6, 'w', 2.2, 2.2); P.l(6.5, 14.5, 17.5, 14.5, 'b', 0.8, true); if (v % 2) P.d(11, 11.4, 'e', 2, 2); },
  jar(P, v) { P.e(12, 14.5, 6.2, 6, 'a').r(8.6, 5.4, 6.8, 3, 'a').r(8, 4, 8, 1.8, 'b'); P.r(9, 12, 6, 4.4, 'w', true).d(11, 13, 'e', 2, 2.4); },
  bottle(P, v) { P.e(12, 15.5, 5.4, 5.6, 'a').r(10.2, 5, 3.6, 6, 'a').r(9.6, 3, 4.8, 2.2, 'b'); P.d(9.2, 13, 'w', 1.5, 3); },
  coin(P, v) { P.e(12, 12, 7.4, 7.4, 'a').r(10, 10, 4, 4, '.').e(12, 12, 6, 6, 'a', true).r(10, 10, 4, 4, '.'); P.d(7.4, 7.6, 'w', 1.6, 1.6); },
  statue(P, v) { P.e(12, 6.4, 3.2, 3.2, 'a').e(12, 14, 5.6, 5.2, 'a').r(5.6, 18.6, 12.8, 2.4, 'A'); P.d(11.2, 12.6, 'b', 1.8, 1.8); },
  inkstone(P, v) { P.r(4.5, 8, 15, 10, 'a').e(11, 13, 4.6, 3, 'A'); P.d(17, 9.4, 'b', 1.6, 1.6); },
  hairpin(P, v) { P.l(4, 20, 16, 8, 'a', 1); P.e(17.4, 6.4, 3.2, 3.2, 'b').d(16.6, 5.6, 'e', 1.8, 1.8); P.l(15, 10, 13.5, 14, 'b', 0.7, true).l(18, 10, 18.5, 14.5, 'b', 0.7, true); },
  scroll(P, v) { P.r(5, 6, 14, 12, 'a').r(3.6, 4.6, 16.8, 2.4, 'A').r(3.6, 17, 16.8, 2.4, 'A'); P.l(8, 9.6, 16, 9.6, 'b', 0.6, true).l(8, 12, 16, 12, 'b', 0.6, true).l(8, 14.4, 13, 14.4, 'b', 0.6, true); },
  vase(P, v) { P.e(12, 15, 5.8, 5.6, 'a').r(10, 5, 4, 6, 'a').r(8.6, 3.4, 6.8, 1.8, 'a'); P.l(7, 14, 17, 14, 'b', 0.8, true).d(10.8, 16, 'b', 2.4, 1.2); },
  lock(P, v) { P.r(5, 10, 14, 9, 'a').e(12, 9, 4.4, 4.6, 'A').e(12, 9.4, 2.4, 2.8, '.').r(5, 10, 14, 9, 'a'); P.d(11, 13, 'e', 2, 3); },
  gostone(P, v) { P.e(8.6, 13.6, 5, 4.4, 'A').e(15.4, 10.6, 5, 4.4, 'a'); P.d(13.4, 8.6, 'w', 1.8, 1.4).d(6.6, 11.8, 'w', 1.4, 1); },
  box(P, v) { P.r(4.5, 9, 15, 10, 'a').r(4, 7, 16, 3, 'A'); P.d(10.8, 9, 'b', 2.4, 3).l(4.5, 14.5, 19.5, 14.5, 'A', 0.5, true); },
  paper(P, v) { P.r(6, 3.5, 12, 17, 'a'); for (let i = 0; i < 4; i++) P.l(8.5, 6.5 + i * 3.4, 15.5 - (i === 3 ? 3 : 0), 6.5 + i * 3.4, 'A', 0.6, true); P.d(14.4, 17, 'e', 2, 2); },
  mask(P, v) { P.e(12, 12, 6.6, 7.6, 'a').t(6, 6.5, 8, 1.5, 11, 6, 'a').t(18, 6.5, 16, 1.5, 13, 6, 'a'); P.d(8.6, 10.4, 'A', 2.4, 1.4).d(13, 10.4, 'A', 2.4, 1.4).d(11, 15.4, 'e', 2, 1.4); },
  dial(P, v) { P.e(12, 14, 8, 5.4, 'a').t(11, 14, 13.6, 14, 12.6, 4, 'A'); P.l(12, 14, 6, 16.6, 'b', 0.6, true).l(12, 14, 18, 16.4, 'b', 0.6, true); },
  shell(P, v) { P.t(4, 16, 20, 16, 13, 3.5, 'a').e(12, 16.4, 8, 3, 'a'); P.l(13, 5, 7, 16, 'A', 0.5, true).l(13, 5, 12.4, 16.6, 'A', 0.5, true).l(13, 5, 17.6, 16, 'A', 0.5, true); },
  bird(P, v) { P.e(11, 13, 5.4, 3.6, 'a').t(14, 11, 22, 6, 17, 14, 'a').t(8, 11, 2, 5.5, 6, 14, 'A'); P.t(15.6, 12.6, 19.6, 13.6, 15.6, 14.6, 'b').d(13.4, 11.6, 'e', 1.3, 1.3); },
  disc(P, v) { P.e(12, 12, 7.6, 7.6, 'a').e(12, 12, 5, 5, 'A', true).e(12, 12, 2, 2, 'b', true); P.d(7, 7.4, 'w', 1.6, 1.6); },
  coral(P, v) { P.l(12, 21, 12, 12, 'a', 1.8).l(12, 14, 6.5, 7, 'a', 1.5).l(12, 13, 17.5, 6, 'a', 1.5).l(8.6, 10, 5, 12.4, 'a', 1.1).l(15.4, 9.4, 19.6, 11.6, 'a', 1.1).l(12, 12, 12, 4.6, 'a', 1.2); P.r(8, 20.4, 8, 1.8, 'A'); },
  broken(P, v) { P.l(8.5, 15.5, 15, 9, 'a', 2.2).t(14, 8, 16.6, 6.4, 16, 10, 'a'); P.l(6, 13, 11, 18, 'b', 1.7).l(4, 20, 7.5, 16.5, 'A', 1.7); P.d(18.4, 4.4, 'A', 1.4, 1.4); },
  ore(P, v) { P.t(4, 18.5, 9, 7, 14, 18.5, 'a').t(10, 18.5, 15.5, 5, 20.5, 18.5, 'a'); P.d(13.6, 10, 'e', 1.8, 1.8).d(7.6, 13, 'w', 1.4, 1.4); },
  tally(P, v) { P.e(12, 13, 7.6, 5, 'a').e(6, 9.6, 2.6, 2.6, 'a').t(16.6, 10, 21.6, 6, 19.6, 12.4, 'a'); P.l(8, 12, 9.6, 15, 'b', 0.8, true).l(11.4, 11.6, 13, 15, 'b', 0.8, true).l(14.8, 12, 16.2, 15, 'b', 0.8, true).d(4.8, 9, 'e', 1.3, 1.3); },
  flag(P, v) { P.l(6, 2.5, 6, 22, 'A', 1.3); P.t(7, 4, 20.5, 8, 7, 13.5, 'a').d(10, 7.6, 'b', 3, 2.4); },
  quiver(P, v) { P.r(8.5, 8, 7, 13.5, 'a').r(8.5, 12, 7, 1.5, 'b'); P.l(10, 8, 9, 2.5, 'A', 0.7).l(12, 8, 12, 1.8, 'A', 0.7).l(14, 8, 15.4, 2.8, 'A', 0.7); P.d(8.4, 1.6, 'e', 1.4, 1.4).d(11.4, 1, 'e', 1.4, 1.4).d(14.8, 2, 'e', 1.4, 1.4); },
  cloth(P, v) { P.r(4.5, 8, 15, 10, 'a').t(4.5, 8, 12, 3.5, 19.5, 8, 'a'); P.l(6, 11, 18, 11, 'b', 0.6, true).l(6, 14.4, 18, 14.4, 'b', 0.6, true).d(11.2, 5.6, 'e', 1.6, 1.6); },
  lamp(P, v) { P.r(8, 9, 8, 9.5, 'a').r(7, 7.4, 10, 2, 'A').r(7, 18.4, 10, 2, 'A'); P.e(12, 13.6, 2.4, 3, 'e', true).d(11.4, 12.4, 'w', 1.2, 1.6); P.l(12, 3, 12, 7.4, 'b', 0.7, true); },
  block(P, v) { P.r(5, 9.5, 14, 8, 'a').r(5, 9.5, 14, 2, 'A'); P.d(7, 12.6, 'w', 1.4, 1.4).d(15, 14, 'b', 2, 1.6); },
  tail(P, v) { P.t(4, 20, 9, 8, 13, 19, 'a').e(12, 9.6, 5.4, 6, 'a').t(12, 3.6, 19.6, 3, 16, 9.6, 'a'); P.e(15.6, 5.6, 2.8, 2.6, 'w').d(8, 15, 'e', 1.4, 1.4); },
  wheel(P, v) { P.e(12, 12, 8, 8, 'a').e(12, 12, 5.6, 5.6, '.').e(12, 12, 2, 2, 'b'); P.l(4, 12, 20, 12, 'a', 1).l(12, 4, 12, 20, 'a', 1).l(6.4, 6.4, 17.6, 17.6, 'A', 0.8).l(17.6, 6.4, 6.4, 17.6, 'A', 0.8); },
  cup(P, v) { P.r(6.5, 8, 11, 8.5, 'a').e(12, 16.6, 5.4, 2.4, 'a').r(8.6, 19, 6.8, 1.6, 'A'); P.e(12, 8.2, 5.4, 1.6, 'e').l(11, 5.6, 10.4, 2.6, 'w', 0.6, true).l(13.6, 5.6, 14.4, 3, 'w', 0.6, true); },
  saddle(P, v) { P.e(12, 11, 8.6, 4.2, 'a').r(3.4, 7, 17.2, 4, '.').e(12, 12.6, 8.6, 3.4, 'a'); P.t(4, 11, 6.5, 6.4, 8.6, 11, 'A').t(15.4, 11, 18, 6.4, 20, 11, 'A'); P.l(9, 15, 8, 20.6, 'b', 0.8).r(6.6, 20, 3, 2, 'b'); },
  pouch(P, v) { P.e(12, 15, 6.4, 5.6, 'a').t(8.4, 10.6, 15.6, 10.6, 12, 5, 'a'); P.r(8.6, 9.6, 6.8, 1.6, 'b').d(11, 14.4, 'e', 2, 2); },
  hourglass(P, v) { P.r(6, 3, 12, 1.8, 'A').r(6, 19.4, 12, 1.8, 'A'); P.t(7, 5, 17, 5, 12, 12, 'a').t(7, 19.4, 17, 19.4, 12, 12, 'a'); P.t(9, 18.6, 15, 18.6, 12, 15, 'e'); },
  censer(P, v) { P.e(12, 14, 6.6, 4.6, 'a').r(6.4, 10.6, 11.2, 2, 'A').r(7, 18, 2, 3, 'A').r(15, 18, 2, 3, 'A'); P.d(11, 12.4, 'e', 2, 1.6); P.l(12, 9, 10.6, 5.6, 'w', 0.6, true).l(10.6, 5.6, 12.6, 2.6, 'w', 0.6, true); },
  dish(P, v) { P.e(12, 13, 9, 5.4, 'a').e(12, 12.4, 6, 3.2, 'A', true).e(12, 12.4, 3.4, 1.6, 'b', true); },
  map(P, v) { P.r(4, 6, 16, 12, 'a'); P.l(6.5, 15, 10, 10, 'A', 0.6, true).l(10, 10, 14, 13, 'A', 0.6, true).l(14, 13, 17.6, 9, 'A', 0.6, true); P.l(15.6, 7.6, 18.4, 10.4, 'e', 0.7, true).l(18.4, 7.6, 15.6, 10.4, 'e', 0.7, true); },
  soul(P, v) { P.e(12, 14, 5.4, 5.6, 'a').t(8, 11, 16, 11, 13.6, 2.6, 'a'); P.e(12, 14.6, 2.4, 2.6, 'w', true); },
  apron(P, v) { P.r(8, 3, 8, 5, 'a').r(5.5, 8, 13, 13, 'a').l(8, 3, 6, 1, 'b', 0.7).l(16, 3, 18, 1, 'b', 0.7); P.r(9, 12, 6, 4, 'A').l(5.5, 9, 2.5, 10.5, 'b', 0.7); },
  steamer(P, v) { P.r(4.5, 8, 15, 5, 'a').r(4.5, 14, 15, 5, 'a').e(12, 8, 7.5, 2.4, 'A'); P.d(11, 6.4, 'b', 2, 1.4).l(9, 4, 9.6, 1.6, 'w', 0.6, true).l(14, 4.4, 14.6, 2, 'w', 0.6, true); },
  chopsticks(P, v) { P.l(5, 21, 16.5, 3, 'a', 1.1).l(9, 21.5, 19.5, 4, 'a', 1.1); P.d(15.6, 2.4, 'b', 1.6, 2.4).d(18.6, 3.4, 'b', 1.6, 2.4); },
  bucket(P, v) { P.t(6, 9, 18, 9, 16, 20.5, 'a').t(6, 9, 8, 20.5, 16, 20.5, 'a').r(5.5, 8, 13, 1.8, 'A').r(7, 14, 10, 1.4, 'b'); P.e(12, 6, 6, 4.4, 'b').e(12, 6.6, 5, 3.8, '.').r(5, 6.2, 14, 3, '.').r(5.5, 8, 13, 1.8, 'A'); },
  scarecrow(P, v) { P.l(12, 8, 12, 22, 'A', 1.2).l(4, 11.5, 20, 11.5, 'A', 1.2); P.e(12, 6.4, 3, 3, 'a').t(7, 4.6, 17, 4.6, 12, 0.6, 'b').r(9, 10, 6, 7, 'a'); P.d(10.8, 6, 'e', 1, 1).d(12.6, 6, 'e', 1, 1); },
  seed(P, v) { P.e(12, 15, 4.6, 5.6, 'a').l(12, 10, 12, 5, 'b', 1).e(15, 5.6, 3, 1.8, 'b').d(10.4, 13, 'w', 1.4, 1.8); },
};
const ICON_KIND = { 劍: 'sword', 刀: 'saber', 戟: 'halberd', 弓: 'bow', 拳: 'fist', 錘: 'hammer', 棍: 'staff', 符: 'talisman', 鈴: 'bell', 扇: 'fan', 珠: 'orb', 琴: 'lute', 鏢: 'dart', 針: 'needle' };
// 名字裡的字 → 圖樣（由上往下找第一個對得上的）
const ICON_WORD = [
  ['菜刀', 'knife'], ['佩刀', 'saber'], ['圍裙', 'apron'], ['燉盅', 'jar'], ['砧板', 'block'], ['蒸籠', 'steamer'], ['筆記', 'scroll'], ['玉簡', 'scroll'], ['口訣', 'scroll'], ['汗巾', 'cloth'], ['抹布', 'cloth'], ['托盤', 'disc'],
  ['香爐', 'censer'], ['摺扇', 'fan'], ['水桶', 'bucket'], ['撢', 'feather'], ['扁擔', 'staff'], ['鍛鎚', 'hammer'], ['稻草人', 'scarecrow'], ['水瓢', 'ladle'], ['息壤', 'ore'], ['玉箸', 'chopsticks'], ['步搖', 'hairpin'], ['佛像', 'statue'], ['鐵鍋', 'wok'],
  ['葫蘆', 'gourd'], ['算盤', 'abacus'], ['扳指', 'ring'], ['指環', 'ring'], ['環', 'ring'], ['繩', 'cord'], ['穗', 'cord'], ['結', 'cord'], ['鈴', 'bell'], ['爪', 'fang'], ['牙', 'fang'], ['佩', 'pendant'], ['墜', 'pendant'],
  ['履', 'boots'], ['靴', 'boots'], ['鞋', 'boots'], ['步', 'boots'], ['甲', 'plate'], ['釵', 'hairpin'], ['步搖', 'hairpin'], ['羽', 'feather'], ['鏡', 'mirror'], ['令', 'tablet'], ['牌', 'tablet'], ['印', 'tablet'],
  ['魄', 'crystal'], ['晶', 'crystal'], ['簇', 'crystal'], ['眼', 'gem'], ['石', 'gem'], ['鍋', 'wok'], ['勺', 'ladle'], ['爐', 'stove'], ['帚', 'broom'], ['鋤', 'hoe'], ['鏟', 'hoe'], ['鐮', 'hoe'], ['錘', 'hammer'], ['筆', 'brush'],
  ['壺', 'teapot'], ['茶', 'cup'], ['盞', 'cup'], ['杯', 'cup'], ['丹', 'pill'], ['丸', 'pill'], ['藥', 'jar'], ['膏', 'jar'], ['露', 'bottle'], ['液', 'bottle'], ['錢', 'coin'], ['像', 'statue'], ['硯', 'inkstone'],
  ['卷', 'scroll'], ['墨寶', 'scroll'], ['帳', 'scroll'], ['冊', 'scroll'], ['譜', 'scroll'], ['瓶', 'vase'], ['鎖', 'lock'], ['棋', 'gostone'], ['盒', 'box'], ['箱', 'box'], ['匣', 'box'], ['模', 'box'], ['單', 'paper'], ['符', 'tally'],
  ['儺', 'mask'], ['面', 'mask'], ['晷', 'dial'], ['螺', 'shell'], ['鳶', 'bird'], ['盤', 'disc'], ['餅', 'disc'], ['珊瑚', 'coral'], ['斷劍', 'broken'], ['隕鐵', 'ore'], ['旗', 'flag'], ['箭', 'quiver'], ['墊', 'cloth'], ['燈', 'lamp'],
  ['醒木', 'block'], ['尾', 'tail'], ['舵', 'wheel'], ['鞍', 'saddle'], ['香料', 'pouch'], ['袋', 'pouch'], ['囊', 'pouch'], ['漏', 'hourglass'], ['圖', 'map'], ['刀', 'knife'], ['劍', 'sword'], ['弦', 'lute'], ['珠', 'orb'], ['玉', 'pendant'], ['杵', 'hammer'], ['鐘', 'bell'],
];
const ICON_TIER = { 1: ['#a2a8b2', '#c89a5a'], 2: ['#7fb2cc', '#d8b060'], 3: ['#63cfa6', '#f0c860'], 4: ['#b18cf2', '#f2d070'], 5: ['#f4c84c', '#ff8a5a'] };
const ICON_HUE = ['#c86a5a', '#d89a4a', '#c8b84a', '#7ab85a', '#4ab8a0', '#5a9ad0', '#7a7ad8', '#b06ac8', '#d06a9a', '#9a8a70', '#6aa0a8', '#a8684a'];
const SIG_FORM = { book: 'scroll', charm: 'pendant', tassel: 'cord', mold: 'box', badge: 'tablet', tea: 'disc', string: 'lute', shoe: 'boots' };
const ItemIcon = {
  mix(a, b, t) { const x = ART26.hex(a), y = ART26.hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); },
  // 解析 key → { form, tier, seed }
  spec(key) {
    const [k, id] = String(key).split(':');
    const byName = (name, dflt) => { for (const [w, f] of ICON_WORD) if (name.includes(w)) return f; return dflt; };
    if (k === 'w' && typeof WEAPONS !== 'undefined' && WEAPONS[id]) return { form: ICON_KIND[WEAPONS[id].kind] || 'sword', tier: WEAPONS[id].tier || 1, seed: id, weapon: true };
    if (k === 't' && typeof TRINKETS !== 'undefined' && TRINKETS[id]) return { form: byName(TRINKETS[id].name, 'pendant'), tier: TRINKETS[id].tier || 1, seed: id };
    if (k === 'tool' && TOOLS[id]) return { form: byName(TOOLS[id].name, { cook: 'knife', waiter: 'boots', desk: 'abacus', cleaner: 'broom', farm: 'hoe' }[TOOLS[id].job] || 'box'), tier: typeof Tier !== 'undefined' && Tier.tool ? Tier.tool(id) : 1, seed: id };
    if (k === 'p' && POTIONS[id]) return { form: byName(POTIONS[id].name, 'pill'), tier: POTIONS[id].tier || (POTIONS[id].price ? (POTIONS[id].price > 100 ? 2 : 1) : 4), seed: id };
    if (k === 'c' && typeof CURIOS !== 'undefined' && CURIOS[id]) return { form: byName(CURIOS[id].name, 'vase'), tier: typeof Tier !== 'undefined' && Tier.curio ? Tier.curio(id) : 2, seed: id };
    if (k === 'f' && typeof FABAO !== 'undefined' && FABAO[id]) return { form: byName(FABAO[id].name, 'censer'), tier: FABAO[id].legend ? 5 : 4, seed: id };
    if (k === 'k' && typeof DUEL_KIT !== 'undefined' && DUEL_KIT[id]) return { form: byName(DUEL_KIT[id].name, 'pouch'), tier: 2, seed: id };
    if (k === 'r' && typeof RELICS !== 'undefined' && RELICS[id]) return { form: byName(RELICS[id].name, 'hourglass'), tier: 4, seed: id };
    if (k === 'sig' && typeof SIGNATURE !== 'undefined' && SIGNATURE[id]) { const f = SIG_FORM[SIGNATURE[id].icon.slice(4)] || SIGNATURE[id].icon.slice(4); return { form: ICON_T[f] ? f : 'pendant', tier: SIGNATURE[id].tier, seed: 'sig' + id }; }
    if (ICON_T[k]) return { form: k, tier: +id || 3, seed: key };
    return { form: 'box', tier: 1, seed: key };
  },
  canvas(key) {
    const ck = 'ii:' + key;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const s = ItemIcon.spec(key), h = ART26.hash(s.seed), T = ICON_TIER[s.tier] || ICON_TIER[1];
    const hue = ICON_HUE[h % ICON_HUE.length], hue2 = ICON_HUE[(h >>> 5) % ICON_HUE.length];
    // 兵器以階級的金屬色為主、帶一點自己的色調；其他道具以自己的色調為主
    const a = s.weapon ? ItemIcon.mix(T[0], hue, 0.28) : ItemIcon.mix(hue, T[0], 0.3);
    const pal = { a, A: PX.shade(s.weapon ? hue2 : a, s.weapon ? -0.25 : -0.4), b: s.tier >= 4 ? T[1] : ItemIcon.mix(T[1], hue2, 0.35), w: PX.shade(a, 0.55), e: s.tier >= 3 ? ['#ff5a5a', '#5ad0ff', '#ffe060', '#c080ff', '#70f0a0'][(h >>> 9) % 5] : ItemIcon.mix(hue2, '#ffffff', 0.2), o: '#1c1420' };
    const P = new MonPix(16);
    (ICON_T[s.form] || ICON_T.box)(P, (h >>> 3) % 6);
    let c = P.render(pal);
    if (s.tier >= 4 && typeof document !== 'undefined') {   // 稀世以上：角落的光點
      const g = c.getContext('2d'); g.fillStyle = s.tier >= 5 ? '#fff4b0' : '#e8d8ff';
      const q = [[1, 2], [14, 1], [13, 13], [2, 12]][h % 4]; g.fillRect(q[0], q[1], 1, 1); if (s.tier >= 5) { g.fillRect(q[0] - 1, q[1], 3, 1); g.fillRect(q[0], q[1] - 1, 1, 3); }
    }
    PX.cache.set(ck, c);
    return c;
  },
  url(key, scale = 2) {
    key = String(key).replace(/~\d+$/, '');   // v130：冶煉出來的那一件（id 後面帶 ~編號）照原本那一件畫
    const k = 'iiu:' + key + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = ItemIcon.canvas(key), c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  // 專屬道具用 'sig_xxx' 的寫法也可以
  img(key, size = 24, cls = '') {
    if (typeof document === 'undefined') return '';
    return `<img class="pxicon ii ${cls}" src="${ItemIcon.url(key, 2)}" width="${size}" height="${size}" alt="">`;
  },
};

// —— 接到遊戲裡原本只有文字標籤的地方 ——
(function () {
  const idOf = (tbl, o) => { if (!o) return null; if (o.id && tbl[o.id]) return o.id; for (const k in tbl) if (tbl[k] === o) return k; return null; };
  if (typeof Armory !== 'undefined') Armory.icon = function (w) { const id = idOf(WEAPONS, w); return id ? ItemIcon.img('w:' + id, 28, `wt${w.tier}`) : ''; };
  if (typeof Gear !== 'undefined') Gear.icon = function (t) { const id = idOf(TRINKETS, t); return id ? ItemIcon.img('t:' + id, 28, `wt${t.tier}`) : ''; };
  // iconCanvas：認得 'w:…'、't:…'、'tool:…' 這些 key（iconImg／iconURL 就能直接用）
  if (typeof iconCanvas === 'function') {
    const ic0 = iconCanvas;
    iconCanvas = function (key) { return typeof key === 'string' && key.includes(':') ? ItemIcon.canvas(key.replace(/~\d+$/, '')) : ic0.apply(this, arguments); };
  }
  if (typeof window !== 'undefined') window.addEventListener('load', () => {
    if (typeof UI !== 'undefined' && UI.toolIcon) UI.toolIcon = function (t, size) { return TOOLS[t] ? ItemIcon.img('tool:' + t, size || 24) : ''; };
  });
})();

;
// ===== [v32icons.js] 表情符號對應的像素圖形 =====
// ============================================================
//  v32：表情符號換成像素圖——新增的圖形與「表情符號 → 圖形」對照
//  ・畫法跟 v26 的道具圖示一樣（MonPix 24×24 設計座標、輸出 16×16、自動描邊與明暗），看起來是同一套
//  ・新圖形各有固定配色（ICON_PAL32）：愛心是紅的、太陽是黃的，不跟著雜湊亂跳；
//    沿用的舊圖形（卷軸、劍、鎖……）也可以用「圖形:階級」指定一組固定配色
//  ・ItemIcon.img('heart:3', 20) 就能用；ItemIcon.emojiKey('📜') → 'scroll:2'、ItemIcon.emoji('📜', 20) → <img>
//  （載入順序：v26art 之後、v27art 之前）
// ============================================================
(function () {
  const PI = Math.PI;
  // —— 小工具 ——
  // 凸多邊形（扇形三角化）
  const poly = (P, pts, L, ns) => { for (let i = 1; i < pts.length - 1; i++) P.t(pts[0][0], pts[0][1], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], L, ns); return P; };
  // 愛心：(x, y) 中心、s 大小
  const hrt = (P, x, y, s, L, ns) => P.e(x - 4.3 * s, y - 3 * s, 5 * s, 5 * s, L, ns).e(x + 4.3 * s, y - 3 * s, 5 * s, 5 * s, L, ns).t(x - 9.1 * s, y - 1.4 * s, x + 9.1 * s, y - 1.4 * s, x, y + 9.4 * s, L, ns);
  // 五角星
  const st5 = (P, x, y, R, r, L, ns) => {
    const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, d = i % 2 ? r : R; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    for (let i = 0; i < 10; i++) { const q = p[(i + 1) % 10]; P.t(x, y, p[i][0], p[i][1], q[0], q[1], L, ns); }
    return P;
  };
  // N 道尖芒（十字星、八角星）
  const stN = (P, x, y, R, w, N, rot, L, ns) => {
    for (let i = 0; i < N; i++) { const a = rot + i * 2 * PI / N, c = Math.cos(a), s = Math.sin(a); P.t(x - s * w, y + c * w, x + s * w, y - c * w, x + c * R, y + s * R, L, ns); }
    return P.e(x, y, w, w, L, ns);
  };
  // 圓弧（角度：0 朝右、PI/2 朝下）
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.6)); let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny; }
    return P;
  };
  // 葉片（從 (x0, y0) 長到 (x1, y1)，w 半寬）
  const leaf = (P, x0, y0, x1, y1, w, L, ns) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d * w, ny = (x1 - x0) / d * w; return poly(P, [[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], L, ns); };
  // 水滴（尖端朝上）
  const drop = (P, x, y, r, L, ns) => P.e(x, y, r, r, L, ns).t(x - r * 0.93, y - r * 0.36, x + r * 0.93, y - r * 0.36, x, y - r * 2.3, L, ns);
  // 喇叭本體
  const spk = (P) => { P.r(2.5, 8.6, 4.6, 6.8, 'a'); poly(P, [[6.4, 8.6], [12.4, 3.4], [12.4, 20.6], [6.4, 15.4]], 'a'); return P; };
  // 碗（下半個橢圓）
  const bowl = (P, y, L) => { P.e(12, y, 9.6, 7.6, L).r(0, 0, 24, y, '.'); return P; };
  // 圖表底紙
  const chart = (P) => { P.r(2.5, 3, 19, 18, 'z'); for (let i = 0; i < 3; i++) P.l(4, 7.5 + i * 4.6, 20, 7.5 + i * 4.6, 'm', 0.5, true); return P; };
  // 圓臉（表情）
  const face = (P, x, y, r) => P.e(x, y, r, r, 'a').d(x - r * 0.62, y - r * 0.66, 'w', 1.6, 1.6);

  Object.assign(ICON_T, {
    // —— 兵器、防具 ——
    swords(P, v) {
      P.l(5.5, 18.5, 20.5, 3.5, 'a', 2.3).l(18.5, 18.5, 3.5, 3.5, 'a', 2.3);
      P.l(8.5, 15.5, 19.5, 4.5, 'w', 0.5, true).l(15.5, 15.5, 4.5, 4.5, 'w', 0.5, true);
      P.l(3.8, 15.4, 8.6, 20.2, 'b', 1.7).l(20.2, 15.4, 15.4, 20.2, 'b', 1.7);
      P.l(5.4, 18.6, 2.6, 21.4, 'A', 1.9).l(18.6, 18.6, 21.4, 21.4, 'A', 1.9);
    },
    shield(P, v) { P.r(4.5, 2.5, 15, 9.5, 'a').t(4.5, 11.5, 19.5, 11.5, 12, 22, 'a'); P.l(12, 4, 12, 19, 'b', 1.5, true).l(6.4, 9.6, 17.6, 9.6, 'b', 1.5, true).e(12, 9.6, 2.2, 2.2, 'b').d(6, 4, 'w', 1.6, 1.6); },
    // —— 播放控制、方向 ——
    play(P, v) { P.t(6, 3, 6, 21, 20.5, 12, 'a'); },
    back(P, v) { P.t(18, 3, 18, 21, 3.5, 12, 'a'); },
    up(P, v) { P.t(12, 2, 21.5, 11.5, 2.5, 11.5, 'a').r(8.4, 11, 7.2, 10.6, 'a'); },
    down(P, v) { P.t(12, 22, 21.5, 12.5, 2.5, 12.5, 'a').r(8.4, 2.4, 7.2, 10.6, 'a'); },
    ffwd(P, v) { P.t(2.5, 5, 2.5, 19, 12, 12, 'a').t(12, 5, 12, 19, 21.5, 12, 'a'); },
    rewind(P, v) { P.t(21.5, 5, 21.5, 19, 12, 12, 'a').t(12, 5, 12, 19, 2.5, 12, 'a'); },
    pause(P, v) { P.r(5.5, 4, 4.6, 16, 'a').r(13.9, 4, 4.6, 16, 'a'); },
    mute(P, v) { spk(P); P.l(15, 9, 21, 15, 'r', 1.9).l(21, 9, 15, 15, 'r', 1.9); },
    vol1(P, v) { spk(P); arc(P, 12.4, 12, 4.4, -0.85, 0.85, 'b', 1.6); },
    vol2(P, v) { spk(P); arc(P, 12.4, 12, 4.2, -0.85, 0.85, 'b', 1.6); arc(P, 12.4, 12, 8.4, -0.8, 0.8, 'b', 1.6); },
    // —— 書、卷 ——
    book(P, v) {
      P.r(2, 7, 20, 13.6, 'A');
      poly(P, [[3, 5.4], [11.5, 6.8], [11.5, 18.6], [3, 17.4]], 'a'); poly(P, [[12.5, 6.8], [21, 5.4], [21, 17.4], [12.5, 18.6]], 'a');
      P.l(12, 6.6, 12, 19, 'A', 0.8, true);
      for (let i = 0; i < 3; i++) P.l(4.6, 9 + i * 2.8, 10, 9.8 + i * 2.8, 'b', 0.6, true).l(14, 9.8 + i * 2.8, 19.4, 9 + i * 2.8, 'b', 0.6, true);
    },
    books(P, v) {
      P.r(3, 16.2, 17, 4.6, 'r').r(5, 11.6, 16, 4.6, 'u').r(3.6, 7, 15, 4.6, 'g');
      P.r(17.8, 17, 2, 3, 'z', true).r(19, 12.4, 1.8, 3, 'z', true).r(16.4, 7.8, 2, 3, 'z', true);
      P.l(5.6, 16.4, 5.6, 20.6, 'b', 0.7, true).l(7.6, 11.8, 7.6, 16, 'b', 0.7, true).l(6.2, 7.2, 6.2, 11.4, 'b', 0.7, true);
    },
    tome(P, v) { P.r(5.5, 2.5, 13.5, 18, 'a').r(7.5, 19.6, 11.5, 2, 'z').r(5.5, 2.5, 2.6, 19, 'A'); P.r(10.4, 5.6, 6, 4.2, 'b', true).l(11.6, 7.6, 15.2, 7.6, 'A', 0.5, true); },
    picture(P, v) {
      P.l(8, 3, 12, 0.8, 'A', 0.6, true).l(12, 0.8, 16, 3, 'A', 0.6, true);
      P.r(6.5, 4, 11, 15.5, 'a').r(5, 2.8, 14, 2, 'A').r(5, 19, 14, 2.2, 'A');
      P.t(7.4, 16.6, 11, 9.4, 14.6, 16.6, 'u', true).t(11, 16.6, 14.6, 11.6, 17, 16.6, 'g', true).d(13.6, 6.4, 'r', 2, 2);
    },
    // —— 表演、成就 ——
    opera(P, v) {
      P.e(12, 12.4, 8, 9.4, 'a');
      P.e(12, 5.6, 4.4, 2.8, 'r', true).t(4.8, 9.6, 10.6, 10.6, 7.2, 14, 'k', true).t(19.2, 9.6, 13.4, 10.6, 16.8, 14, 'k', true);
      P.d(7, 10.8, 'z', 1.4, 1.2).d(15.6, 10.8, 'z', 1.4, 1.2).l(12, 9, 12, 15, 'r', 1.2, true).e(12, 17.6, 2.8, 1.6, 'r', true);
    },
    medal(P, v) {
      P.t(5, 1.5, 10.5, 1.5, 13.4, 11, 'r').t(19, 1.5, 13.5, 1.5, 10.6, 11, 'u');
      P.e(12, 15.4, 6.4, 6.4, 'a').e(12, 15.4, 3.8, 3.8, 'b', true).d(8.6, 11.6, 'w', 1.6, 1.6);
    },
    trophy(P, v) {
      P.e(5.4, 7.6, 3.4, 3.8, 'a').e(18.6, 7.6, 3.4, 3.8, 'a').e(5.4, 7.6, 1.7, 2, '.').e(18.6, 7.6, 1.7, 2, '.');
      P.r(6.5, 3, 11, 6, 'a').e(12, 9, 5.5, 5.6, 'a').r(10.5, 13.6, 3, 3.6, 'a').r(7, 17, 10, 2, 'A').r(6, 19, 12, 2.8, 'n');
      P.d(8.4, 4.4, 'w', 1.4, 4).r(9.6, 19.8, 4.8, 1, 'b', true);
    },
    crown(P, v) {
      P.r(4, 13, 16, 6.5, 'a').t(4, 14, 4, 5.4, 10, 14, 'a').t(7.5, 14, 12, 3.6, 16.5, 14, 'a').t(14, 14, 20, 5.4, 20, 14, 'a');
      P.d(3.4, 4.2, 'b', 1.6, 1.6).d(11.2, 2.4, 'b', 1.6, 1.6).d(19.2, 4.2, 'b', 1.6, 1.6);
      P.d(6.4, 15.2, 'r', 2, 2).d(11, 15.2, 'u', 2, 2).d(15.6, 15.2, 'r', 2, 2).l(4, 18.4, 20, 18.4, 'A', 0.8, true);
    },
    // —— 心、表情、符號 ——
    heart(P, v) { hrt(P, 12, 11.6, 1, 'a'); if (v) hrt(P, 12, 11.2, 0.5, 'b', true); P.d(5.4, 6.4, 'w', 2, 2); },
    hearts(P, v) { hrt(P, 9.4, 13.6, 0.72, 'a').d(5, 9.6, 'w', 1.5, 1.5); hrt(P, 17.6, 6.6, 0.46, 'b'); },
    anger(P, v) {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const cx = 12 + sx * 2.7, cy = 12 + sy * 2.7;
        P.l(cx, cy, cx + sx * 1.4, 12 + sy * 9.6, 'a', 2.5).l(cx, cy, 12 + sx * 9.6, cy + sy * 1.4, 'a', 2.5);
      }
    },
    sweat(P, v) { drop(P, 8.6, 15.4, 4.8, 'a').d(6.2, 14, 'w', 1.4, 2.2); drop(P, 17.4, 9, 3.4, 'a').d(16, 8.4, 'w', 1, 1.4); drop(P, 18.6, 19.4, 2.2, 'a'); },
    smile(P, v) {
      face(P, 12, 12, 9.6);
      P.l(5.8, 10.6, 7.6, 8.6, 'k', 0.9, true).l(7.6, 8.6, 9.4, 10.6, 'k', 0.9, true).l(14.6, 10.6, 16.4, 8.6, 'k', 0.9, true).l(16.4, 8.6, 18.2, 10.6, 'k', 0.9, true);
      P.e(5.6, 13.6, 1.8, 1.1, 'p', true).e(18.4, 13.6, 1.8, 1.1, 'p', true);
      P.l(8, 14.6, 10.4, 17.2, 'k', 0.9, true).l(10.4, 17.2, 13.6, 17.2, 'k', 0.9, true).l(13.6, 17.2, 16, 14.6, 'k', 0.9, true);
    },
    dizzyface(P, v) {
      face(P, 12, 12, 9.6);
      for (const x of [7.6, 16.4]) P.l(x - 2, 7.6, x + 2, 11.6, 'k', 1, true).l(x + 2, 7.6, x - 2, 11.6, 'k', 1, true);
      P.e(12, 16.4, 2.2, 2, 'k', true);
    },
    zzz(P, v) {
      face(P, 9.6, 14.4, 8);
      P.l(4.4, 13.6, 7.6, 13.6, 'k', 0.9, true).l(11.4, 13.6, 14.6, 13.6, 'k', 0.9, true).e(9.6, 18, 1.4, 1.1, 'k', true);
      P.l(15.4, 1.8, 21.6, 1.8, 'u', 1.6).l(21.6, 1.8, 15.4, 7.8, 'u', 1.6).l(15.4, 7.8, 21.6, 7.8, 'u', 1.6);
    },
    thought(P, v) {
      P.e(13.6, 8.6, 8.4, 6, 'a').e(8.4, 9.4, 4.4, 4, 'a').e(18.4, 9.6, 4.4, 4.2, 'a').e(11, 4.4, 4, 3, 'a').e(16.6, 4.6, 3.6, 2.8, 'a');
      P.e(6.6, 17.2, 2.4, 2.2, 'a').e(3.4, 20.8, 1.5, 1.4, 'a');
    },
    speech(P, v) {
      P.e(12, 10, 10.2, 7.6, 'a').t(5, 14, 11, 16, 3.6, 21.8, 'a');
      P.d(6.6, 9.2, 'k', 1.8, 1.8).d(11.1, 9.2, 'k', 1.8, 1.8).d(15.6, 9.2, 'k', 1.8, 1.8);
    },
    warn(P, v) { P.t(12, 1.6, 22.8, 21, 1.2, 21, 'a'); P.r(10.9, 7.6, 2.2, 7.4, 'k', true).r(10.9, 16.6, 2.2, 2.2, 'k', true); },
    exclaim(P, v) { P.e(12, 4.6, 3.4, 2.8, 'a').t(8.6, 4.8, 15.4, 4.8, 12, 15.8, 'a').e(12, 19.8, 2.6, 2.6, 'a'); P.d(10.6, 3.4, 'w', 1.2, 3); },
    check(P, v) { P.l(3.6, 12.6, 9.4, 18.4, 'a', 3.6).l(9.4, 18.4, 20.8, 5, 'a', 3.6); },
    no(P, v) { P.e(12, 12, 10, 10, 'a').e(12, 12, 6.6, 6.6, '.').l(6.4, 6.4, 17.6, 17.6, 'a', 3.2); },
    // —— 天象 ——
    cloud(P, v) { P.e(7.4, 14.4, 5, 4.4, 'a').e(12.6, 10.4, 6.4, 6, 'a').e(17.6, 14, 4.8, 4.6, 'a').r(5, 13.6, 14.6, 5.2, 'a'); P.d(9, 7.6, 'w', 2, 1.4); },
    fog(P, v) { P.l(3.4, 6.4, 16.4, 6.4, 'a', 2.6).l(7.6, 11.6, 20.6, 11.6, 'a', 2.6).l(3.4, 16.8, 15, 16.8, 'a', 2.6).l(11.4, 21, 19.4, 21, 'a', 2.2); P.d(19.4, 5.6, 'a', 1.6, 1.6).d(2.6, 10.8, 'a', 1.6, 1.6).d(18.4, 16, 'a', 1.6, 1.6); },
    wave(P, v) {
      P.e(11.4, 12.6, 9, 8.6, 'a').e(15.2, 12.2, 4.8, 4.2, '.').r(14, 12.2, 10, 4.6, '.');
      P.r(1.6, 16.4, 21, 6, 'a');
      arc(P, 11.4, 12.6, 8.2, -PI * 0.95, -PI * 0.12, 'w', 1.2, true);
      P.l(3, 19.6, 21, 19.6, 'w', 0.6, true);
    },
    sun(P, v) { for (let i = 0; i < 8; i++) { const a = i * PI / 4, c = Math.cos(a), s = Math.sin(a); P.l(12 + c * 7.6, 12 + s * 7.6, 12 + c * 10.6, 12 + s * 10.6, 'b', 2); } P.e(12, 12, 5.6, 5.6, 'a').d(9.4, 9, 'w', 1.6, 1.6); },
    moon(P, v) { P.e(11, 12.4, 9, 9, 'a').e(16.4, 8.6, 7.2, 7.2, '.'); P.d(5.4, 12, 'w', 1.4, 3); },
    star(P, v) { st5(P, 12, 13, 11, 4.6, 'a'); P.d(10.6, 8.4, 'w', 1.4, 2.2); },
    starglow(P, v) {
      for (let i = 0; i < 5; i++) { const a = -PI / 2 + PI / 5 + i * 2 * PI / 5, c = Math.cos(a), s = Math.sin(a); P.l(12 + c * 8.4, 12.6 + s * 8.4, 12 + c * 11, 12.6 + s * 11, 'b', 1.6); }
      st5(P, 12, 12.6, 8.4, 3.6, 'a'); P.e(12, 12.6, 2, 2, 'e', true);
    },
    star8(P, v) { stN(P, 12, 12, 11, 2.6, 4, 0, 'a'); stN(P, 12, 12, 8.4, 2.4, 4, PI / 4, 'a'); P.e(12, 12, 2.4, 2.4, 'b', true); },
    sparkle(P, v) { stN(P, 9.6, 13.4, 9, 2.4, 4, 0, 'a'); stN(P, 18.4, 5.4, 4.6, 1.4, 4, 0, 'b'); stN(P, 19, 18.4, 3.4, 1.2, 4, 0, 'b'); P.d(9, 12.6, 'w', 1.4, 1.4); },
    shootstar(P, v) { P.l(13.4, 10.6, 2.6, 21.4, 'b', 2.6).l(10.6, 8.4, 4, 15, 'b', 1.2).l(15.6, 13.4, 9, 20, 'b', 1.2); st5(P, 16.6, 7.4, 6.6, 2.8, 'a'); },
    comet(P, v) { P.t(10.6, 5.4, 19.4, 13.2, 2.2, 21.8, 'b').l(12, 10, 4, 18, 'B', 1.2, true); P.e(15.8, 8.6, 5, 5, 'a').d(13.6, 6.2, 'w', 1.6, 1.6); },
    dizzy(P, v) { P.l(12.4, 12.4, 6.4, 15, 'b', 1.5).l(6.4, 15, 3.6, 18.4, 'b', 1.5).l(3.6, 18.4, 6, 21.4, 'b', 1.5).l(6, 21.4, 10, 21, 'b', 1.5); st5(P, 15.8, 8.6, 7, 3, 'a'); },
    bolt(P, v) { poly(P, [[11, 1.5], [18, 1.5], [12.8, 12.6], [4.6, 12.6]], 'a'); P.t(9.6, 9.4, 19.6, 9.4, 7, 22.6, 'a'); },
    fire(P, v) { P.flame(12, 22.6, 15, 21.4, 'b', 'a'); P.e(12, 18.6, 2.6, 2.8, 'e', true); },
    swirl(P, v) { const n = 44; let px = 12, py = 12; for (let i = 1; i <= n; i++) { const th = i / n * 3.3 * PI, r = 0.4 + th * 0.86, x = 12 + Math.cos(th) * r, y = 12 + Math.sin(th) * r; P.l(px, py, x, y, 'a', 2); px = x; py = y; } },
    // —— 草木、食材、吃的 ——
    sprout(P, v) { P.e(12, 20, 8, 2.6, 'n').l(12, 19.6, 12, 11, 'a', 1.6); P.e(7.4, 9.2, 5, 3, 'a').e(16.6, 7.6, 5, 3, 'a'); P.l(4, 9.6, 10, 9.4, 'b', 0.6, true).l(13.4, 8, 19.6, 7.4, 'b', 0.6, true); },
    herb(P, v) {
      P.l(6, 22, 15.6, 3.4, 'A', 1.2);
      leaf(P, 8, 18, 2.4, 15.4, 2, 'a'); leaf(P, 8.6, 16.8, 14.6, 17.6, 2, 'a'); leaf(P, 11, 12.2, 5, 9, 2, 'a'); leaf(P, 11.8, 10.6, 18.4, 11, 2, 'a'); leaf(P, 14, 6.4, 9.4, 2.4, 1.8, 'a'); leaf(P, 14.6, 5.4, 20.4, 4.6, 1.8, 'a');
    },
    grain(P, v) {
      P.l(12, 22.4, 12, 9, 'g', 1.1).l(11, 22.4, 6.8, 10.4, 'g', 1.1).l(13, 22.4, 17.2, 10.4, 'g', 1.1); leaf(P, 11.4, 19.6, 4.6, 15.6, 1.6, 'g');
      leaf(P, 12, 10.4, 12, 1.4, 2.4, 'a'); leaf(P, 7, 11.4, 3, 3.6, 2.4, 'a'); leaf(P, 17, 11.4, 21, 3.6, 2.4, 'a');
      for (let i = 0; i < 3; i++) P.l(10.6, 4.4 + i * 2.2, 13.4, 4.4 + i * 2.2, 'A', 0.5, true).l(3.6 + i * 0.9, 6.2 + i * 1.8, 6.6 + i * 0.9, 5.6 + i * 1.8, 'A', 0.5, true).l(17.4 - i * 0.9, 5.6 + i * 1.8, 20.4 - i * 0.9, 6.2 + i * 1.8, 'A', 0.5, true);
    },
    wilt(P, v) {
      P.l(10, 22.4, 11, 9, 'g', 1.5).l(11, 9, 15.6, 6.4, 'g', 1.5); leaf(P, 10.6, 17, 4.6, 14.4, 2, 'g');
      P.e(16.6, 11.4, 4.6, 4, 'a').t(12.4, 12, 15.4, 12, 13.6, 17.6, 'a').t(14.8, 13, 18.4, 13, 16.6, 19, 'a').t(17.8, 12, 20.8, 12, 19.6, 17.6, 'a');
      P.e(16.2, 7.6, 2.6, 1.4, 'g').d(14.4, 10, 'w', 1.4, 1.2).d(4.4, 21, 'a', 2.4, 1.4);
    },
    cabbage(P, v) {
      P.r(9.2, 12, 5.6, 9.6, 'z').e(12, 20.6, 3.4, 1.8, 'z');
      P.e(7.6, 8.6, 4.4, 6, 'a').e(16.4, 8.6, 4.4, 6, 'a').e(12, 6.4, 4.4, 5.4, 'a');
      P.l(12, 3, 12, 20, 'A', 0.6, true).l(7.6, 5, 8.6, 13, 'A', 0.5, true).l(16.4, 5, 15.4, 13, 'A', 0.5, true);
    },
    corn(P, v) {
      P.e(12, 10, 4.6, 8.6, 'a');
      for (let y = 4; y < 17; y += 2.6) for (let x = 9.6 + ((y / 2.6) % 2 ? 1.2 : 0); x < 15; x += 2.4) P.d(x, y, 'A', 1, 1);
      P.t(6, 22.5, 8, 9, 13, 19.6, 'g').t(18, 22.5, 16, 9, 11, 19.6, 'g');
    },
    peach(P, v) {
      P.e(12, 14.4, 8, 7.4, 'a').t(8, 10, 16, 10, 14.4, 4.4, 'a');
      P.e(15.6, 16, 3.4, 3.6, 'b', true).l(12.4, 8.6, 11, 20.6, 'A', 0.6, true);
      P.e(6.6, 6.4, 3.6, 2, 'g').e(17.4, 5.6, 3.2, 1.8, 'g').l(12, 7, 12.6, 3.2, 'n', 1);
    },
    dango(P, v) { P.l(3, 21.5, 20.8, 3.2, 'n', 1.2); P.e(16.4, 7.4, 3.9, 3.9, 'p').e(12, 11.8, 3.9, 3.9, 'z').e(7.6, 16.2, 3.9, 3.9, 'g'); P.d(15, 5.6, 'w', 1.2, 1.2); },
    rice(P, v) { P.e(12, 11.6, 8.6, 5, 'z').d(8, 8.4, 'w', 1.4, 1.2); bowl(P, 12.6, 'a'); P.r(8.6, 19.6, 6.8, 2, 'A').l(4.4, 15.2, 19.6, 15.2, 'b', 0.8, true); },
    noodles(P, v) {
      P.l(12.6, 11, 19.6, 1.6, 'n', 1).l(14.6, 11.4, 22, 3.4, 'n', 1);
      P.e(12, 12, 9, 2.6, 'f'); for (let i = 0; i < 3; i++) P.l(5 + i * 4.4, 11.6, 7 + i * 4.4, 13, 'y', 0.8, true);
      bowl(P, 12.8, 'a'); P.r(8.6, 19.8, 6.8, 2, 'A').l(4.6, 15.6, 19.4, 15.6, 'b', 0.8, true);
    },
    pot(P, v) {
      P.l(8.4, 7.6, 7.4, 3, 'w', 0.8).l(12, 7.4, 13, 2, 'w', 0.8).l(15.6, 7.6, 14.6, 3, 'w', 0.8);
      P.r(4, 11, 16, 8, 'a').e(12, 18.6, 8, 2.8, 'a').r(3, 9.4, 18, 2.4, 'A').r(1, 11.4, 2.6, 2, 'A').r(20.4, 11.4, 2.6, 2, 'A');
      P.e(12, 9.8, 7.6, 1.2, 'f', true);
    },
    spoon(P, v) { P.l(11, 13.4, 20.6, 3.6, 'a', 2); P.e(7.6, 16.4, 5, 4, 'a').e(7.2, 16, 3, 2.2, 'A', true).d(5.4, 14.6, 'w', 1.2, 1); },
    // —— 錢 ——
    moneybag(P, v) {
      P.t(6.8, 3.2, 17.2, 3.2, 12, 9.6, 'a').e(8.4, 3.6, 2, 1.6, 'a').e(12, 3, 2, 1.6, 'a').e(15.6, 3.6, 2, 1.6, 'a');
      P.e(11.4, 15.2, 8.2, 7, 'a').r(8.4, 8.4, 6.8, 2, 'b');
      P.e(11.4, 15.6, 3.4, 3.4, 'y', true).r(10.6, 14.8, 1.6, 1.6, 'n', true).d(6.4, 11.6, 'w', 1.6, 2.2);
      P.e(19.6, 21, 3, 1.5, 'y').e(19.6, 19.2, 3, 1.5, 'y');
    },
    ingot(P, v) { P.e(12, 13.6, 9.4, 6.6, 'a').r(0, 0, 24, 13, '.'); P.e(4, 12, 3, 2.6, 'a').e(20, 12, 3, 2.6, 'a').e(12, 11.4, 5, 4, 'a'); P.d(9.6, 8.8, 'w', 2, 1.4).l(5, 17, 19, 17, 'A', 0.6, true); },
    // —— 住、行、器物 ——
    bed(P, v) {
      P.r(2.4, 6, 2.6, 16, 'n').r(19.4, 11.6, 2.4, 10.4, 'n');
      P.r(4.6, 12.4, 15, 4, 'z').e(8, 11.4, 3, 1.8, 'z').r(10, 11, 9.6, 5.4, 'a').r(4, 16.4, 16, 2.6, 'n');
    },
    house(P, v) {
      P.r(4.6, 11, 14.8, 10.4, 'a').t(0.8, 12, 23.2, 12, 12, 2.6, 'b').t(0.8, 12, 3.6, 12, 1.2, 9.6, 'b').t(23.2, 12, 20.4, 12, 22.8, 9.6, 'b');
      P.r(10.2, 15, 3.6, 6.4, 'n').r(6, 14, 2.6, 2.6, 'u', true).r(15.4, 14, 2.6, 2.6, 'u', true);
      if (v) P.e(3, 19.4, 3, 2.6, 'g').e(21, 19.4, 3, 2.6, 'g');
    },
    tower(P, v) {
      const tip = (x, y, d) => P.t(x, y - 2.2, x - d * 3, y, x, y, 'b');
      P.r(4.4, 15.8, 15.2, 6.4, 'a').r(10.6, 17.6, 2.8, 4.6, 'k', true).r(5.8, 17.4, 3, 2.4, 'y', true).r(15.2, 17.4, 3, 2.4, 'y', true);
      poly(P, [[1.4, 16.6], [22.6, 16.6], [18.6, 12.6], [5.4, 12.6]], 'b'); tip(1, 16.6, -1); tip(23, 16.6, 1);
      P.r(6.8, 9, 10.4, 3.8, 'a').r(8.6, 9.8, 6.8, 2, 'y', true).l(9.2, 9.2, 9.2, 12.8, 'A', 0.6, true).l(14.8, 9.2, 14.8, 12.8, 'A', 0.6, true);
      poly(P, [[3.4, 9.6], [20.6, 9.6], [16, 4.8], [8, 4.8]], 'b'); tip(3, 9.6, -1); tip(21, 9.6, 1);
      P.r(7.4, 3.6, 9.2, 1.4, 'A').d(6.6, 2.4, 'y', 1.4, 1.6).d(16.2, 2.4, 'y', 1.4, 1.6);
    },
    island(P, v) {
      P.e(12, 20, 11, 3, 'u').e(12, 18, 8.6, 3.4, 'y');
      P.l(11.4, 17.4, 13, 11, 'n', 1.4).l(13, 11, 14.2, 7.4, 'n', 1.4);
      P.l(14.2, 7.4, 7.6, 9.6, 'g', 1.8).l(14.2, 7.4, 21, 10, 'g', 1.8).l(14.2, 7.4, 10.4, 3, 'g', 1.8).l(14.2, 7.4, 19.4, 3.4, 'g', 1.8);
    },
    volcano(P, v) {
      poly(P, [[1.6, 21.8], [22.4, 21.8], [15.4, 9.4], [8.6, 9.4]], 'a');
      P.r(8.8, 9, 6.4, 1.8, 'f', true).l(10.4, 10.4, 8.6, 15, 'f', 1, true).l(13.8, 10.4, 15.4, 14, 'f', 1, true);
      P.e(9.6, 5.2, 2.6, 2.4, 'f').e(14.6, 4, 2.8, 2.6, 'f').e(12, 6.8, 2.8, 2, 'y');
    },
    cart(P, v) {
      P.l(1.6, 3.6, 5, 4.4, 'A', 1.3).l(5, 4.4, 8, 16.4, 'A', 1.3).l(8, 16.4, 19.4, 16.4, 'A', 1.3);
      poly(P, [[5.6, 6.4], [21.6, 6.4], [19.4, 14], [7.6, 14]], 'a');
      for (let i = 1; i < 4; i++) P.l(6.4 + i * 3.8, 7, 7.4 + i * 3, 13.4, 'A', 0.5, true);
      P.e(9.4, 19.8, 1.9, 1.9, 'k').e(17.6, 19.8, 1.9, 1.9, 'k');
    },
    basket(P, v) {
      arc(P, 12, 10.6, 7, PI, 2 * PI, 'A', 1.5);
      poly(P, [[3.6, 10.6], [20.4, 10.6], [18, 21], [6, 21]], 'a').r(3, 9.4, 18, 2.2, 'A');
      for (let i = 0; i < 3; i++) P.l(5.6, 14 + i * 2.6, 18.4, 14 + i * 2.6, 'A', 0.5, true);
      for (let i = 0; i < 4; i++) P.l(7.6 + i * 3, 11.6, 8 + i * 2.6, 20.4, 'A', 0.5, true);
    },
    beads(P, v) {
      for (let i = 0; i < 12; i++) { const a = PI / 2 + (i + 0.5) * 2 * PI / 12.6; P.e(12 + Math.cos(a) * 7.2, 9.6 + Math.sin(a) * 7.2, 2, 2, 'a'); }
      P.e(12, 17.4, 2.4, 2.4, 'b').t(10.2, 23, 13.8, 23, 12, 18.6, 'r');
    },
    chain(P, v) {
      P.e(8.2, 15, 6, 3.8, 'a').e(15.8, 9, 6, 3.8, 'a');
      P.e(8.2, 15, 3.6, 1.6, '.').e(15.8, 9, 3.6, 1.6, '.');
      P.l(11.4, 12.2, 13.2, 12, 'a', 1.6);
    },
    gear(P, v) {
      for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, c = Math.cos(a), s = Math.sin(a); P.l(12 + c * 6, 12 + s * 6, 12 + c * 9.8, 12 + s * 9.8, 'a', 3.4); }
      P.e(12, 12, 7.4, 7.4, 'a').e(12, 12, 2.8, 2.8, '.');
    },
    tools(P, v) {
      P.l(4, 20.4, 15.6, 8.8, 'n', 1.7).l(12.6, 5.2, 19.6, 12.2, 'm', 4);
      P.l(20, 20.4, 8.6, 9, 'm', 1.7).e(6.6, 7, 3.6, 3.6, 'm').r(3, 3, 3.4, 3.4, '.');
    },
    anchor(P, v) {
      P.e(12, 4.2, 2.4, 2.4, 'a').e(12, 4.2, 1, 1, '.').l(12, 6.4, 12, 20.6, 'a', 1.8).l(7.4, 9, 16.6, 9, 'a', 1.6);
      arc(P, 12, 12.6, 8.4, 0.25, PI - 0.25, 'a', 1.8); P.t(1.6, 12, 6.2, 13.6, 3, 16.4, 'a').t(22.4, 12, 17.8, 13.6, 21, 16.4, 'a');
    },
    flask(P, v) {
      P.r(9.8, 3, 4.4, 8, 'a').e(12, 15.6, 7, 6.6, 'a');
      P.e(12, 16.4, 5.6, 5.2, 'e', true).r(6, 9, 12, 4.6, 'a', true).l(7, 13.6, 17, 13.6, 'E', 0.6, true);
      P.r(9, 2, 6, 1.8, 'A').d(9.4, 16, 'w', 1.2, 1.2).d(14, 18, 'w', 1, 1).d(8, 11.4, 'w', 1.2, 2);
    },
    compass(P, v) {
      P.e(12, 12.6, 9.4, 9.4, 'a').e(12, 12.6, 7.2, 7.2, 'z', true).r(10.6, 1.4, 2.8, 2.4, 'a');
      P.t(12, 5.8, 10.2, 12.6, 13.8, 12.6, 'r', true).t(12, 19.4, 10.2, 12.6, 13.8, 12.6, 'm', true).d(11.4, 12, 'k', 1.4, 1.4);
    },
    clock(P, v) {
      P.e(12, 12, 10, 10, 'b').e(12, 12, 8, 8, 'a', true);
      P.d(11.4, 4.6, 'k', 1.2, 1.6).d(11.4, 17.8, 'k', 1.2, 1.6).d(4.4, 11.4, 'k', 1.6, 1.2).d(18, 11.4, 'k', 1.6, 1.2);
      P.l(12, 12, 6.8, 12, 'k', 1.2, true).l(12, 12, 12, 5.8, 'k', 1, true).d(11.4, 11.4, 'r', 1.4, 1.4);
    },
    candle(P, v) {
      P.e(12, 20.6, 7.4, 2, 'b').r(8.8, 9.6, 6.4, 11, 'a').e(12, 9.6, 3.2, 1.2, 'a').e(9.4, 11.6, 1, 2, 'a');
      P.l(12, 9, 12, 7, 'k', 0.6, true); P.flame(12, 8, 4.4, 7, 'y', 'f');
    },
    torch(P, v) { P.l(7.6, 22.4, 14.4, 10.4, 'n', 2.4).l(13, 13, 15, 9.4, 'A', 3, true); P.flame(15, 10.6, 9, 10.4, 'y', 'f'); },
    bundle(P, v) {
      P.l(2.4, 22.4, 21, 3, 'n', 1.5);
      P.t(14, 8, 17.4, 7.4, 13, 3.6, 'a').t(18, 7.4, 21, 8.6, 22.4, 4.4, 'a');
      P.e(15.6, 14, 6.8, 6, 'a').e(17.4, 7.8, 2.2, 1.8, 'A');
      P.l(11.4, 12.6, 13.4, 14.6, 'z', 0.6, true).l(16, 16.6, 18, 18.4, 'z', 0.6, true).l(17.4, 11, 19.4, 12.8, 'z', 0.6, true).l(12.6, 17.4, 14.2, 18.8, 'z', 0.6, true);
    },
    pack(P, v) {
      arc(P, 12, 5.6, 3.4, PI, 2 * PI, 'n', 1.3);
      P.r(5.6, 5.6, 12.8, 15.4, 'a').e(12, 6, 6.4, 2.6, 'a').r(5.6, 5.6, 12.8, 6.4, 'A').r(8.4, 14, 7.2, 5, 'A').d(11.2, 11, 'y', 1.6, 1.8);
    },
    chime(P, v) {
      P.l(12, 0.6, 12, 3.4, 'A', 0.6, true);
      P.e(12, 10.4, 7.6, 7, 'a').r(0, 10.4, 24, 8, '.').r(4.4, 9.6, 15.2, 1.4, 'A');
      P.d(7.4, 6.4, 'r', 1.4, 1.4).d(11.4, 5, 'r', 1.4, 1.4).d(15.4, 6.4, 'r', 1.4, 1.4).d(8, 4.6, 'w', 1.2, 1.2);
      P.l(12, 11, 12.6, 13.4, 'A', 0.6, true); poly(P, [[10.6, 13.2], [14, 13.2], [18.4, 22.6], [15, 23.2]], 'b'); P.l(12.4, 16.6, 15.8, 16.2, 'r', 0.7, true);
    },
    gift(P, v) {
      P.e(8.6, 5.2, 3.4, 2.4, 'b').e(15.4, 5.2, 3.4, 2.4, 'b').e(8.6, 5.2, 1.6, 1, '.').e(15.4, 5.2, 1.6, 1, '.');
      P.r(4, 10.6, 16, 10.8, 'a').r(3, 7.4, 18, 3.6, 'a').r(10.6, 7.4, 2.8, 14, 'b');
    },
    popper(P, v) {
      P.t(2.2, 21.8, 9.4, 7.6, 16.4, 14.6, 'a');
      P.l(4.4, 17.6, 6.4, 19.6, 'b', 0.8, true).l(6.2, 13.6, 10.4, 17.8, 'b', 0.8, true).l(8, 10, 14, 16, 'b', 0.8, true);
      P.d(15, 3, 'r', 1.6, 1.6).d(19.6, 6.4, 'u', 1.6, 1.6).d(20.4, 12, 'g', 1.6, 1.6).d(11, 2.4, 'y', 1.6, 1.6).d(17.4, 9.4, 'y', 1.4, 1.4);
      P.l(12.4, 9.6, 14, 5, 'p', 0.9).l(14.6, 11.8, 21, 16.6, 'u', 0.9);
    },
    confetti(P, v) {
      P.l(12, 0.6, 12, 3.4, 'n', 0.8, true);
      P.e(7.6, 9, 5.4, 5.6, 'a').e(16.4, 9, 5.4, 5.6, 'a').t(5, 15.6, 19, 15.6, 12, 7, '.').r(11.4, 3, 1.2, 12, '.');
      P.l(8.6, 14.6, 5.4, 21.6, 'r', 1.2).l(11, 13.6, 10.4, 22.4, 'u', 1.2).l(13, 13.6, 14, 21.6, 'g', 1.2).l(15.4, 14.6, 18.8, 21, 'p', 1.2);
      P.d(3, 18, 'y', 1.4, 1.4).d(20.6, 18.4, 'u', 1.4, 1.4).d(1.6, 13, 'p', 1.4, 1.4).d(21.4, 13, 'r', 1.4, 1.4);
    },
    bear(P, v) {
      P.e(6.4, 5, 2.6, 2.6, 'a').e(17.6, 5, 2.6, 2.6, 'a').e(12, 18.4, 6, 4.6, 'a').e(5.8, 16.6, 2.2, 2.8, 'a').e(18.2, 16.6, 2.2, 2.8, 'a');
      P.e(12, 10, 6.8, 6, 'a').e(12, 12.6, 3, 2, 'b', true).d(11.2, 11.4, 'k', 1.6, 1.2).d(8.4, 8.6, 'k', 1.3, 1.4).d(14.4, 8.6, 'k', 1.3, 1.4);
      P.d(5.6, 4.4, 'A', 1.4, 1.4).d(17, 4.4, 'A', 1.4, 1.4).l(8, 15.6, 16, 15.6, 'r', 1, true);
    },
    puzzle(P, v) {
      P.r(3.4, 6.6, 14.4, 14.4, 'a').e(10.6, 4.2, 3.2, 3, 'a').e(20, 13.8, 3, 3.2, 'a');
      P.e(3.4, 13.8, 2.6, 2.8, '.').e(10.6, 21, 2.8, 2.6, '.').d(5.4, 8.4, 'w', 2.4, 1);
    },
    mahjong(P, v) {
      P.r(5, 2.4, 14, 19.6, 'z').r(5, 18.4, 14, 3.6, 'g');
      P.r(7.8, 8.2, 8.4, 5.4, 'r', true).r(9.2, 9.6, 5.6, 2.6, 'z', true).l(12, 4.8, 12, 16.4, 'r', 1.4, true);
    },
    keys(P, v) {
      P.r(2.4, 5, 19.2, 3, 'n').r(2.4, 8, 19.2, 11, 'z');
      for (let i = 1; i < 5; i++) P.l(2.4 + i * 3.84, 8, 2.4 + i * 3.84, 19, 'm', 0.5, true);
      for (const i of [1, 2, 4]) P.r(1.4 + i * 3.84, 8, 2, 6.4, 'k', true);
    },
    drum(P, v) {
      P.l(14, 6, 20.6, 1.6, 'n', 1.1).l(10, 6, 3.4, 1.6, 'n', 1.1).d(20, 0.8, 'b', 1.6, 1.6).d(2.6, 0.8, 'b', 1.6, 1.6);
      P.r(3.6, 8.6, 16.8, 9.6, 'a').e(12, 18, 8.4, 2.6, 'a').e(12, 8.4, 8.4, 2.8, 'z');
      for (let i = 0; i < 5; i++) P.d(5 + i * 3.4, 11.4, 'y', 1, 1).d(5 + i * 3.4, 16.4, 'y', 1, 1);
    },
    horn(P, v) { P.r(2.4, 10, 9, 4, 'A'); poly(P, [[10.6, 10.2], [19.6, 4], [19.6, 20], [10.6, 13.8]], 'a'); P.e(19.8, 12, 2.2, 8.2, 'b'); P.l(11, 11, 18, 6.2, 'w', 0.6, true); },
    note(P, v) { P.e(8.4, 17.6, 4.2, 3.2, 'a').l(11.8, 17, 11.8, 3, 'a', 1.6).l(11.8, 3, 17.4, 7, 'a', 1.6).l(17.4, 7, 16.6, 11.6, 'a', 1.4); },
    notes(P, v) { P.e(6.2, 18.6, 3.6, 2.8, 'a').e(16.4, 16.6, 3.6, 2.8, 'a').l(9.2, 18, 9.2, 5.6, 'a', 1.5).l(19.4, 16, 19.4, 3.6, 'a', 1.5); poly(P, [[9.2, 4.4], [19.4, 2.4], [19.4, 5.8], [9.2, 7.8]], 'a'); },
    // —— 人、妖、獸 ——
    dragon(P, v) {
      P.t(17.6, 7.4, 23.4, 9.4, 19.6, 13.4, 'r').t(18.4, 12.4, 23.4, 16, 18.6, 18.4, 'r');
      P.l(17.4, 15, 19.6, 22.6, 'a', 5.4);
      P.l(14.6, 6.6, 18.4, 1.2, 'b', 1.6).l(16.6, 7, 21.8, 3.6, 'b', 1.4);
      P.e(14.4, 11.4, 6, 5.4, 'a'); poly(P, [[2.4, 9.4], [11, 7.6], [12, 15.6], [2.4, 13.4]], 'a'); P.e(3.4, 9.6, 2.2, 2, 'a');
      P.l(2.4, 13.4, 10.4, 13.4, 'k', 1, true).d(4.2, 13.8, 'z', 1, 1).d(7.4, 13.8, 'z', 1, 1);
      P.d(11.6, 8.6, 'y', 2.2, 1.8).d(12.6, 9, 'k', 1, 1).l(9.6, 7.4, 14.4, 6.6, 'A', 0.8, true);
      P.l(3.6, 11.6, 0.8, 16, 'b', 0.8).d(16.6, 16.6, 'A', 1, 1).d(18.6, 19.6, 'A', 1, 1);
    },
    fox(P, v) {
      P.t(3.4, 11.6, 5.6, 2.2, 11, 8.2, 'a').t(20.6, 11.6, 18.4, 2.2, 13, 8.2, 'a');
      P.e(12, 13, 8.4, 6.6, 'a').t(5, 14, 19, 14, 12, 21.6, 'a');
      P.t(6, 9, 6.6, 4.8, 9, 7.8, 'k', true).t(18, 9, 17.4, 4.8, 15, 7.8, 'k', true);
      P.t(4.2, 13.2, 11.6, 15.2, 12, 21, 'z', true).t(19.8, 13.2, 12.4, 15.2, 12, 21, 'z', true);
      P.d(7.8, 11.4, 'k', 1.6, 1.6).d(14.6, 11.4, 'k', 1.6, 1.6).d(11.2, 19.4, 'k', 1.6, 1.2);
    },
    oni(P, v) {
      P.t(4.4, 8.4, 6, 1.4, 9.6, 6.4, 'y').t(19.6, 8.4, 18, 1.4, 14.4, 6.4, 'y');
      P.e(12, 13, 8.2, 8.6, 'a');
      P.l(5.6, 8.4, 10.4, 10.2, 'k', 1.1, true).l(18.4, 8.4, 13.6, 10.2, 'k', 1.1, true);
      P.d(7, 10.8, 'z', 2.4, 1.6).d(14.6, 10.8, 'z', 2.4, 1.6).d(8, 11, 'k', 1, 1.2).d(15, 11, 'k', 1, 1.2);
      P.r(7.4, 15.4, 9.2, 3.6, 'k', true).t(8, 19, 10, 19, 9, 15.6, 'z', true).t(14, 19, 16, 19, 15, 15.6, 'z', true).t(10.6, 15.4, 13.4, 15.4, 12, 17.4, 'z', true);
    },
    people(P, v) {
      P.e(16, 5, 3.4, 3.4, 'b').e(16, 15.4, 6.2, 4.8, 'b');
      P.e(8.6, 8.2, 3.8, 3.8, 'a').e(8.6, 19.8, 7, 5.4, 'a').r(0, 22.4, 24, 2, '.');
      P.d(6.6, 6.4, 'w', 1.4, 1.4).d(14.4, 3.4, 'w', 1.2, 1.2);
    },
    dolls(P, v) {
      P.t(1.8, 21.6, 11.6, 21.6, 6.6, 9.6, 'u').r(2.6, 15.6, 8, 6, 'u').e(6.6, 8, 3, 3, 's').e(6.6, 6.2, 3.2, 1.8, 'k').r(5.4, 2.6, 2.4, 2.4, 'k');
      P.t(12.4, 21.6, 22.2, 21.6, 17.4, 9.6, 'r').r(13.4, 15.6, 8, 6, 'r').e(17.4, 8, 3, 3, 's').e(17.4, 6.2, 3.2, 1.8, 'k').d(19.6, 4.6, 'y', 1.4, 1.4);
      P.l(6.6, 12, 6.6, 21, 'b', 0.6, true).l(17.4, 12, 17.4, 21, 'b', 0.6, true);
    },
    run(P, v) {
      P.l(1.4, 8.6, 5.4, 8.6, 'm', 0.8, true).l(0.8, 12.6, 4.4, 12.6, 'm', 0.8, true).l(1.6, 16.6, 4.8, 16.6, 'm', 0.8, true);
      P.l(11, 13.4, 6.4, 17.4, 'a', 2.2).l(6.4, 17.4, 3.6, 16, 'a', 2);
      P.l(11, 13.4, 15.6, 16.6, 'a', 2.2).l(15.6, 16.6, 14.6, 21.6, 'a', 2);
      P.l(14, 7.4, 11, 13.4, 'a', 3.4).l(13.4, 8.6, 18.4, 11, 'a', 1.6).l(13, 8.6, 8.6, 8.4, 'a', 1.6);
      P.e(16, 4.4, 2.8, 2.8, 's').e(16.6, 3.2, 2.8, 1.6, 'k');
    },
    handshake(P, v) {
      P.l(2.6, 21.4, 7.4, 15.4, 'u', 5.4).l(21.4, 21.4, 16.6, 15.4, 'r', 5.4);
      P.l(7.4, 15.4, 13, 9.4, 's', 4.6).l(16.6, 15.4, 11, 9.4, 's', 4.6).e(12, 9.8, 3.4, 3, 's');
      P.l(6, 13.4, 9.4, 17, 'z', 1.2, true).l(18, 13.4, 14.6, 17, 'z', 1.2, true);
      P.l(10.4, 9.6, 12.6, 12, 'n', 0.6, true).l(12, 8.2, 14.4, 10.6, 'n', 0.6, true).l(9.4, 7.6, 13.6, 6.6, 's', 1.4);
    },
    arm(P, v) {
      poly(P, [[4, 16], [21.8, 13.4], [21.8, 21.8], [6, 21.8]], 'a');
      poly(P, [[3, 8.6], [9.6, 8.6], [10, 17], [3.4, 18.4]], 'a').e(7.6, 5.6, 4.6, 3.8, 'a');
      P.e(15.4, 12.6, 5.8, 4.8, 'a').t(9.8, 8.6, 12.6, 8.6, 10.4, 13.8, '.').r(19.6, 12.6, 3, 9.6, 'u');
      P.d(13, 9.4, 'w', 3, 1.2).l(9.6, 3.6, 9.6, 7.4, 'A', 0.6, true).l(11.4, 4.4, 11.4, 7, 'A', 0.6, true).l(4, 6.8, 8, 6.8, 'A', 0.6, true);
    },
    glove(P, v) {
      P.e(13, 9.6, 7.6, 7.4, 'a').e(5.4, 12.6, 2.8, 3.8, 'a').r(7.4, 12, 11.6, 4.6, 'a');
      P.r(7.4, 16.2, 11.4, 5.6, 'b').l(9.6, 17.4, 16.6, 17.4, 'A', 0.6, true).l(9.6, 19.8, 16.6, 19.8, 'A', 0.6, true);
      P.l(7.4, 12.6, 9.4, 10.4, 'A', 0.6, true).d(10, 4.4, 'w', 3, 1.4);
    },
    tea(P, v) {
      P.l(9, 7, 8, 4.4, 'z', 0.8).l(8, 4.4, 9, 1.6, 'z', 0.8).l(15, 7, 14, 4.4, 'z', 0.8).l(14, 4.4, 15, 1.6, 'z', 0.8);
      poly(P, [[3.2, 9], [20.8, 9], [17.2, 18.6], [6.8, 18.6]], 'a').e(12, 18.2, 5.4, 2, 'a').r(9, 19.4, 6, 2, 'A');
      P.e(12, 9.6, 8, 1.8, 'e', true).l(6, 13, 18, 13, 'b', 0.8, true);
    },
    pen(P, v) {
      P.l(20.6, 2.4, 12, 11, 'n', 2.4).d(20.2, 1.2, 'r', 1.6, 1.6);
      P.l(13, 10, 10.6, 12.4, 'b', 3.2);
      leaf(P, 11.4, 11.6, 3.2, 21.8, 3, 'z'); leaf(P, 7.6, 16.4, 3.2, 21.8, 1.8, 'a', true);
    },
    // —— 圖表、循環 ——
    chartup(P, v) { chart(P); P.l(4.6, 17.6, 9.4, 12, 'r', 1.6).l(9.4, 12, 13, 14.6, 'r', 1.6).l(13, 14.6, 17.6, 8, 'r', 1.6).t(14.4, 6, 19.6, 5, 18.6, 10, 'r'); },
    chartdown(P, v) { chart(P); P.l(4.6, 6.4, 9.4, 12, 'g', 1.6).l(9.4, 12, 13, 9.4, 'g', 1.6).l(13, 9.4, 17.6, 16, 'g', 1.6).t(14.4, 18, 19.6, 19, 18.6, 14, 'g'); },
    loop(P, v) {
      P.l(3.8, 14.4, 3.8, 9, 'a', 2.4).l(3.8, 9, 5.8, 7, 'a', 2.4).l(5.8, 7, 15, 7, 'a', 2.4).t(14.6, 2.8, 14.6, 11.2, 21.4, 7, 'a');
      P.l(20.2, 9.6, 20.2, 15, 'a', 2.4).l(20.2, 15, 18.2, 17, 'a', 2.4).l(18.2, 17, 9, 17, 'a', 2.4).t(9.4, 12.8, 9.4, 21.2, 2.6, 17, 'a');
    },
    infinity(P, v) { P.e(7, 12, 5.4, 4.6, 'a').e(17, 12, 5.4, 4.6, 'a').e(7, 12, 2.6, 1.8, '.').e(17, 12, 2.6, 1.8, '.'); },
    lantern(P, v) {
      P.l(12, 0.8, 12, 4.4, 'n', 0.7, true);
      P.e(12, 12.4, 8.6, 7.2, 'a').r(7.6, 3.8, 8.8, 2.4, 'b').r(7.6, 18.8, 8.8, 2.4, 'b');
      P.l(8, 7, 8, 18, 'A', 0.5, true).l(16, 7, 16, 18, 'A', 0.5, true).e(12, 12.4, 2.6, 3.6, 'e', true);
      P.l(12, 21.2, 12, 23.4, 'b', 1.2);
    },
  });
})();

// 新圖形的固定配色（也可以用「圖形:階級」指定沿用圖形的配色）
// 字母：a 主色、A 暗色、b 副色、w 亮光、e 點綴；r 紅 g 綠 u 藍 y 黃 k 墨 z 白 p 粉 n 木 s 膚 m 灰 f 橙
const ICON_PAL32 = (function () {
  const sh = (c, t) => PX.shade(c, t);
  const mk = (a, b, e, x) => Object.assign({ a, A: sh(a, -0.35), b: b || sh(a, 0.3), w: sh(a, 0.6), e: e || '#ffffff' }, x || {});
  const GOLD = '#e8b840', STEEL = '#b8c4d2', RED = '#e04848', YEL = '#f4c848', UI = '#e0a840';
  return {
    // 新圖形
    swords: mk(STEEL, '#d8a840', '#d04040', { A: '#6a4030' }),
    shield: mk('#5a86c0', GOLD),
    play: mk(UI), back: mk(UI), up: mk(UI), down: mk(UI), ffwd: mk(UI), rewind: mk(UI), pause: mk(UI),
    mute: mk('#a8b0c0'), vol1: mk('#a8b0c0', '#5ab0f0'), vol2: mk('#a8b0c0', '#5ab0f0'),
    book: mk('#f4ead0', '#9a8a78', null, { A: '#a04a30' }),
    books: mk('#c8a070'),
    tome: mk('#9a6a40', '#f4ead0'), 'tome:1': mk('#4aa058', '#f4ead0'), 'tome:2': mk('#4a78d0', '#f4ead0'), 'tome:3': mk('#d04a3a', '#f4ead0'),
    picture: mk('#f2e6c8', null, null, { A: '#8a5a34' }),
    opera: mk('#f6eede'),
    medal: mk(GOLD, '#f8dc80'), trophy: mk(GOLD, '#f8dc80'), crown: mk(GOLD, '#f8dc80'),
    heart: mk('#e8404c', '#ffb0bc'), 'heart:2': mk('#f070a0', '#ffd0e0', null, { variant: 1 }),
    hearts: mk('#f05a8a', '#ff9ab8'), 'hearts:2': mk('#e8404c', '#f07aa0'),
    anger: mk('#e83a3a'), sweat: mk('#5aa8f0'),
    smile: mk(YEL), dizzyface: mk(YEL), zzz: mk(YEL),
    thought: mk('#f8f6f0', null, null, { A: '#c8c4bc' }), speech: mk('#f8f6f0', null, null, { A: '#c8c4bc' }),
    warn: mk(YEL), exclaim: mk('#e83a3a'), check: mk('#48b850'), no: mk('#e03a3a'),
    cloud: mk('#f4f4fa', null, null, { A: '#c4c8d8' }), fog: mk('#b8c0cc'), wave: mk('#4a90e0', null, null, { w: '#e8f6ff' }),
    sun: mk('#f8c838', '#f89838'), moon: mk('#f4d458'), star: mk(YEL), starglow: mk(YEL, '#f8e898', '#ffffff'),
    star8: mk('#f08a34', '#fff0a0'), sparkle: mk(YEL, '#fff0a0'), shootstar: mk(YEL, '#bfe0ff'), comet: mk('#ffd070', '#f07a3a'), dizzy: mk(YEL, '#f8a040'),
    bolt: mk(YEL), fire: mk('#f05a2a', '#f8c040', '#fff4b0'), swirl: mk('#6a8ae0'),
    sprout: mk('#5cc048', '#9ae070'), herb: mk('#58b050', null, null, { A: '#4a7a30' }), grain: mk('#e8c050', null, null, { A: '#a09040' }), wilt: mk('#a83048', null, null, { A: '#6a2030' }),
    cabbage: mk('#5cb848', null, null, { A: '#3a7a30', z: '#e4f4d0' }), corn: mk('#f4c848', null, null, { A: '#d09a28' }),
    peach: mk('#f8a0a8', '#f06070', null, { A: '#d07080' }), dango: mk('#f0a0b8'),
    rice: mk('#5a86c8', '#a8c8f0'), noodles: mk('#d04a3a', '#f0c050'), pot: mk('#6a6a74', null, '#ffffff', { A: '#3e3e48', w: '#f4f4f8' }), spoon: mk(STEEL),
    moneybag: mk('#c89858', '#c83a30'), ingot: mk('#f0c040'),
    bed: mk('#5a86c8'), house: mk('#f0e0c0', '#c8483a'), 'house:2': mk('#f0e0c0', '#c8483a', null, { variant: 1 }),
    tower: mk('#c8483a', '#6a7c9c', null, { A: '#4a5670' }), island: mk('#5cb848'), volcano: mk('#8a6048'),
    cart: mk('#b8c4d0', null, null, { A: '#6a7480' }), basket: mk('#d4a060', null, null, { A: '#8a5a30' }), beads: mk('#a8683a', '#d8a050'),
    chain: mk('#a8b0bc'), gear: mk('#a0a8b4'), tools: mk('#a0a8b4'), anchor: mk('#7a8aa8'),
    flask: mk('#d8f0f4', null, '#58d080', { A: '#8aa4ac' }), compass: mk('#d8a850'), clock: mk('#fbf6ea', '#c89a50'),
    candle: mk('#f6ecd2', '#d8a850'), torch: mk('#9a6438'), bundle: mk('#4a78b8'), pack: mk('#c8503a'),
    chime: mk('#a8d8f0', '#f6ecd2', null, { A: '#8a6a4a' }), gift: mk('#d84a4a', '#f0c850'), popper: mk('#f0c050', '#d84a4a', null, { A: '#b07a30' }), confetti: mk(GOLD),
    note: mk('#5a78d0'), notes: mk('#5a78d0'),
    bear: mk('#b07a48', '#e8c8a0'), puzzle: mk('#58b858'), mahjong: mk('#f6f0e0'), keys: mk('#fbf6ea'), drum: mk('#c8403a'), horn: mk('#d84a3a', '#f0c050', null, { A: '#a06a30' }),
    dragon: mk('#48a870', '#f0c050'), fox: mk('#f08a34'), oni: mk('#d84a3a'), 'oni:2': mk('#7a5ad0'),
    people: mk('#5a86c8', '#a8bcd8'), glove: mk('#d84040', '#f4f0e8', null, { A: '#8a2a2a' }), tea: mk('#8ab8a0', '#5a8a74', '#b8c848'), pen: mk('#2e2a3a', '#8a6a44', null, { z: '#ece0c4', n: '#d8b070' }), dolls: mk('#f0c850'), run: mk('#4a7ad0'), handshake: mk('#f6d3b3'), arm: mk('#f2c8a0'),
    chartup: mk('#fbf6ea'), chartdown: mk('#fbf6ea'), loop: mk('#4a9ae0'), infinity: mk('#8a6ad8'), lantern: mk('#e03c34', '#e0b040', '#ffe070', { A: '#a02420' }),
    // 沿用的舊圖形：指定一組固定配色
    'scroll:2': mk('#ecd6a0', '#7a5a40', null, { A: '#8a5030' }),
    'sword:3': mk(STEEL, '#d8a840', '#d04040', { A: '#6a3a2a' }),
    'lock:3': mk('#d8b048', null, '#3a2a20', { A: '#8a8a94' }),
    'hourglass:3': mk('#d8eef4', null, '#f0c050', { A: '#9a6438' }), 'hourglass:2': mk('#d8eef4', null, '#f0c050', { A: '#c89a40' }),
    'mirror:3': mk('#bfe0f0', '#c89040', null, { A: '#8a5a30' }),
    'bell:3': mk('#e0b040', '#c08a30', '#6a4a20', { A: '#8a6a30', variant: 1 }),
    'pill:3': mk('#e8603a', '#f0c060', '#ffe080', { variant: 1 }),
    'chopsticks:3': mk('#c88850', '#c03a2a'),
    'map:3': mk('#e8d4a0', null, '#d03a2a', { A: '#8a6a40' }),
    'coin:3': mk('#e8b840'),
    'wok:3': mk('#76768a', '#a06a38', null, { A: '#40404c', w: '#d8d8e4' }),
    'knife:3': mk('#c8d0d8', null, null, { A: '#5a3a24', w: '#ffffff' }),
    'teapot:3': mk('#9a5a44', '#c08a50'),
    'dish:3': mk('#f0f2f6', '#7aa0e0', null, { A: '#4a70c0' }),
    'orb:4': mk('#9a70e0', '#a07040', '#e0c8ff', { variant: 1 }),
    'gem:4': mk('#60b8f0', null, '#ffffff', { w: '#e0f6ff' }),
    'jar:3': mk('#e8a830', '#a86a30', '#c07a20', { w: '#f6ecd2' }),
    'vase:3': mk('#c8763a', '#4a2a1a'),
    'pouch:3': mk('#b85a3a', '#e0c070', '#f0e0c0'),
    'gourd:3': mk('#d8a850', '#c03a2a', null, { A: '#8a5a30' }),
  };
})();

// 值：圖形名，或 [圖形名, 階級(1–5，決定配色)]
const EMOJI_ICON = {
  // 兵器、戰鬥
  '⚔': 'swords', '🗡': ['sword', 3], '🛡': 'shield', '🥊': 'glove', '💪': 'arm', '🏃': 'run',
  // 書、卷、紀錄
  '📜': ['scroll', 2], '📖': 'book', '📚': 'books', '📗': ['tome', 1], '📘': ['tome', 2], '📕': ['tome', 3], '🎞': 'picture', '🗺': ['map', 3], '🧭': 'compass',
  // 成就、榮譽
  '🏅': 'medal', '🥇': ['medal', 5], '🏆': ['trophy', 4], '👑': ['crown', 4], '🎭': 'opera', '🎎': 'dolls', '👥': 'people', '🤝': 'handshake', '🀄': 'mahjong', '🧩': 'puzzle',
  // 心、表情、提示
  '♥': 'heart', '💗': ['heart', 2], '💞': 'hearts', '💕': ['hearts', 2], '💢': 'anger', '💦': 'sweat', '😵': 'dizzyface', '😊': 'smile', '😴': 'zzz',
  '💭': 'thought', '💬': 'speech', '⚠': 'warn', '❗': 'exclaim', '✔': 'check', '🚫': 'no', '🔒': ['lock', 3],
  // 天象、靈氣
  '☁': 'cloud', '🌫': 'fog', '🌊': 'wave', '☀': 'sun', '🌙': 'moon', '⭐': 'star', '🌟': ['starglow', 4], '✨': 'sparkle', '✴': 'star8', '🌠': 'shootstar',
  '☄': 'comet', '💫': 'dizzy', '⚡': 'bolt', '🔥': 'fire', '🌀': 'swirl', '🌋': 'volcano', '🏝': 'island',
  // 時間
  '⏳': ['hourglass', 3], '⌛': ['hourglass', 2], '🕘': 'clock',
  // 介面控制
  '▶': 'play', '◀': 'back', '⬆': 'up', '⬇': 'down', '⏩': 'ffwd', '⏪': 'rewind', '⏸': 'pause', '🔇': 'mute', '🔈': 'vol1', '🔊': 'vol2', '🔁': 'loop', '♾': 'infinity',
  // 廚房、吃的
  '🍳': ['wok', 3], '🍶': ['gourd', 3], '🥢': ['chopsticks', 3], '🍵': 'tea', '🥄': 'spoon', '🔪': ['knife', 3], '🍽': ['dish', 3], '🫖': ['teapot', 3],
  '🍚': 'rice', '🍜': 'noodles', '🍲': 'pot', '🍡': 'dango', '🍑': 'peach', '🍯': ['jar', 3], '🧂': ['pouch', 3], '🧪': 'flask',
  // 田園
  '🌱': 'sprout', '🌿': 'herb', '🌾': 'grain', '🥀': 'wilt', '🥬': 'cabbage', '🌽': 'corn',
  // 錢、買賣
  '💰': 'moneybag', '🪙': ['coin', 3], '💴': 'ingot', '💎': ['gem', 4], '🛒': 'cart', '🧺': 'basket', '📈': 'chartup', '📉': 'chartdown', '📣': 'horn',
  // 住、行、器物
  '🏮': 'lantern', '🏠': 'house', '🏡': ['house', 2], '🏯': 'tower', '🛏': 'bed', '🪞': ['mirror', 3], '🔔': ['bell', 3], '🎐': 'chime', '🕯': 'candle', '🔦': 'torch',
  '🎒': 'pack', '🧳': 'bundle', '🛠': 'tools', '⚙': 'gear', '🔗': 'chain', '⚓': 'anchor', '📿': 'beads', '🏺': ['vase', 3], '🔮': ['orb', 4], '💊': ['pill', 3], '🖌': 'pen',
  // 樂、慶
  '🎵': 'note', '🎶': 'notes', '🎹': 'keys', '🥁': 'drum', '🎉': 'popper', '🎊': 'confetti', '🎁': 'gift', '🧸': 'bear',
  // 妖、獸
  '🐉': 'dragon', '🦊': 'fox', '👹': 'oni', '👺': ['oni', 2],
};

// —— 有固定配色的圖形，照自己的配色畫；其餘交回 v26 的畫法 ——
(function () {
  if (typeof ItemIcon === 'undefined') return;
  const BASE = { o: '#1c1420', r: '#e04848', g: '#58b04a', u: '#4a8ce0', y: '#f4cc48', k: '#2e2430', z: '#fbf6ea', p: '#f08ab0', n: '#9a6438', s: '#f6d3b3', m: '#9aa2ac', f: '#f08a34' };
  const c0 = Layers.below('ItemIcon.canvas', 'v32icons', ItemIcon);
  Layers.add('ItemIcon.canvas', 'v32icons', function (key) {
    const [k, t] = String(key).split(':'), tier = Math.max(1, Math.min(5, +t || 3));
    const pp = ICON_T[k] && (ICON_PAL32[k + ':' + tier] || ICON_PAL32[k]);
    if (!pp) return c0.apply(this, arguments);
    const ck = 'ii32:' + k + ':' + tier;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const P = new MonPix(16);
    ICON_T[k](P, pp.variant || 0);
    const c = P.render(Object.assign({}, BASE, pp));
    if (tier >= 4 && typeof document !== 'undefined') {   // 高階：右上角的光點
      const g = c.getContext('2d'); g.fillStyle = tier >= 5 ? '#fff4b0' : '#ffffff';
      g.fillRect(14, 1, 1, 1); if (tier >= 5) { g.fillRect(13, 1, 3, 1); g.fillRect(14, 0, 1, 3); }
    }
    PX.cache.set(ck, c);
    return c;
  }, ItemIcon);
  // 表情符號 → 圖示 key（去掉變體選擇符 U+FE0E／U+FE0F）；查不到回 null
  ItemIcon.emojiKey = function (ch) {
    const v = EMOJI_ICON[String(ch).replace(/[︎️]/g, '')];
    return v ? (Array.isArray(v) ? v[0] + ':' + v[1] : v + ':3') : null;
  };
  ItemIcon.emoji = function (ch, size = 20, cls = '') {
    const k = ItemIcon.emojiKey(ch);
    if (!k || typeof document === 'undefined') return '';
    return `<img class="pxicon emo ${cls}" src="${ItemIcon.url(k, 2)}" width="${size}" height="${size}" alt="${String(ch).replace(/[︎️]/g, '')}">`;
  };
})();

;
// ===== [v27art.js] 三周目頭目造型與傳說兵器光 =====
// ============================================================
//  v27 美術：
//  1. 三周目的隱藏頭目不再是舊頭目換色——各有自己的造型
//  2. 劍心魔重畫：小小的白衣劍客，身後站著一個比他大得多的黑影，胸口插著自己的劍
//  3. 傳說兵器會發光（圖示外圈的金光＋緩緩明滅）
// ============================================================
Object.assign(MON_DRAW, {
  // 燼心地龍：盤成一圈的熔岩巨龍，圈中央是一顆跳動的火心
  emberwyrm(P, f) {
    const R = 7.4, cx = 12.5, cy = 14.5;
    for (let i = 0; i < 15; i++) {                       // 身體：從尾（細）到頸（粗）繞一圈
      const a = (200 - i * 21) * Math.PI / 180, r = 1.3 + i * 0.13, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.86;
      P.e(x, y, r, r, i % 3 === 1 ? 'b' : 'a');
      if (i % 2 === 0) P.d(x - 0.4, y - 0.4, 'w', 0.9, 0.9);                               // 鱗縫裡的岩漿
      if (i % 3 === 0 && i > 2) P.t(x - 0.8, y - r, x + 0.8, y - r, x + Math.cos(a) * 1.4, y - r - 2 - (f ? 0.6 : 0), 'b');   // 背棘
    }
    P.l(4.4, 15.6, 1.4, 19 + (f ? 0.6 : 0), 'a', 1.2).t(0.4, 18.4, 2.6, 19, 1, 21.4, 'w');   // 尾尖的火
    P.e(cx, cy, 3.2, 3.2, 'w').e(cx, cy, 2.2 + (f ? 0.3 : 0), 2.2 + (f ? 0.3 : 0), 'e', true).d(cx - 0.6, cy - 0.8, 'E', 1.2, 1.2);   // 火心
    P.l(cx, cy - 3.4, cx, cy - 5.4 - (f ? 0.8 : 0), 'w', 0.7, true).l(cx - 3, cy + 1.6, cx - 4.4, cy + 2.4, 'w', 0.6, true).l(cx + 3, cy + 1.6, cx + 4.4, cy + 2.6, 'w', 0.6, true);
    // 龍首：從圈頂探出來，朝左下看著火心
    P.l(17.4, 8.6, 13.6, 5.4, 'a', 3.2).e(10.6, 5.2, 4, 2.9, 'a').t(5.4, 5.6, 9, 4, 9, 7.6, 'a').t(5.8, 6.8, 9.6, 7, 8.6, 9.2 + (f ? 0.5 : 0), 'b');
    P.l(12, 3.2, 15.6, 0.6, 'b', 1.1).l(13.4, 4, 17.6, 2.2, 'b', 1.1).l(10.4, 2.8, 11.4, 0.6, 'b', 0.8);
    P.d(8.6, 4.4, 'e', 1.5, 1.2).d(6, 5.4, 'w', 0.8, 0.8).l(6.4, 8, 4.6, 9.6 + (f ? 0.6 : 0), 'w', 0.6, true);
  },
  // 霜尾狐后（舊畫法，v119 起不用；頭目改成玄霜木后）：站著的人形狐后，冰晶王冠、身後九道冰稜、手托雪珠
  snowqueen(P, f) {
    for (let i = 0; i < 9; i++) {                        // 九尾化成的冰稜，像背後的一輪冰屏
      const a = (-168 + i * 19.5) * Math.PI / 180, len = 9.6 + (i % 2) * 1.6 + (i === 4 ? 1 : 0), bx = 12 + Math.cos(a) * 3, by = 13 + Math.sin(a) * 3;
      const x = 12 + Math.cos(a) * len, y = 13 + Math.sin(a) * len - (i % 2 ? (f ? 0.5 : 0) : 0), nx = -Math.sin(a) * 1.3, ny = Math.cos(a) * 1.3;
      P.t(bx + nx, by + ny, bx - nx, by - ny, x, y, i % 2 ? 'e' : 'a'); P.l(bx, by, x, y, 'w', 0.4, true);
    }
    P.t(6.4, 23.4, 12, 9.6, 17.6, 23.4, 'a').t(8.8, 23.4, 12, 12, 15.2, 23.4, 'A').l(12, 12, 12, 23, 'e', 0.6, true);   // 長袍
    P.t(6.4, 23.4, 8, 20, 10, 23.4, 'e').t(14, 23.4, 16, 20, 17.6, 23.4, 'e');                                          // 袍角的霜
    P.l(9.6, 12.6, 6, 15.6, 'a', 1.7).l(14.4, 12.6, 18, 14.6 - (f ? 0.5 : 0), 'a', 1.7);
    P.e(18.8, 13 - (f ? 0.5 : 0), 1.9, 1.9, 'w').e(18.8, 13 - (f ? 0.5 : 0), 1, 1, 'e', true);                         // 雪珠
    P.e(12, 7.8, 3.2, 3.3, 'w').t(8.6, 6.6, 9, 2.4, 11, 5.4, 'a').t(15.4, 6.6, 15, 2.4, 13, 5.4, 'a').d(9.3, 4.2, 'e', 0.8, 1.4).d(14, 4.2, 'e', 0.8, 1.4);
    P.t(10.4, 4.8, 11.2, 1.6, 12, 4.6, 'e').t(11.4, 4.6, 12, 0.4, 12.6, 4.6, 'e').t(12, 4.6, 12.8, 1.6, 13.6, 4.8, 'e');   // 冰冠
    P.d(10.2, 7.6, 'e', 1.3, 1).d(12.6, 7.6, 'e', 1.3, 1).d(11.6, 5.8, 'e', 0.8, 0.9).l(9.4, 9.6, 8, 12.6, 'w', 0.8).l(14.6, 9.6, 16, 12.6, 'w', 0.8);
    for (const [x, y] of [[2, 4], [21.4, 6], [3.4, 19], [20.6, 20.6]]) P.d(x, y + (f ? 0.6 : 0), 'w', 0.9, 0.9);
  },
  // 萬機天樞：一座懸空的渾天儀——三重交錯的環、中央一隻機眼、底下垂著四條機關臂
  astrolabe(P, f) {
    const cx = 12, cy = 10.6;
    for (let i = 0; i < 12; i++) { const a = (i * 30 + (f ? 15 : 0)) * Math.PI / 180; P.r(cx + Math.cos(a) * 9.6 - 0.8, cy + Math.sin(a) * 9.6 - 0.8, 1.6, 1.6, 'b'); }   // 外環的齒
    P.e(cx, cy, 9.2, 9.2, 'a').e(cx, cy, 7.6, 7.6, '.');
    P.e(cx, cy, 8, 3.4, 'b').e(cx, cy, 6.8, 2.2, '.');                                                // 橫環
    P.e(cx, cy, 3.2, 8, 'a').e(cx, cy, 2, 6.8, '.');                                                  // 豎環
    for (let i = 0; i < 4; i++) { const a = (45 + i * 90 + (f ? 8 : 0)) * Math.PI / 180; P.d(cx + Math.cos(a) * 8.4 - 0.6, cy + Math.sin(a) * 8.4 - 0.6, 'c', 1.2, 1.2); }
    P.e(cx, cy, 3.6, 3.6, 'b').e(cx, cy, 2.7, 2.7, 'c', true).e(cx + (f ? 0.5 : -0.5), cy, 1.2, 1.5, 'e', true).d(cx - 1.4, cy - 1.6, 'C', 0.9, 0.9);   // 機眼
    P.l(cx - 5, cy + 7.6, cx - 8, 22.6, 'b', 1.3).l(cx - 2, cy + 9, cx - 3, 23.4 - (f ? 0.8 : 0), 'a', 1.3).l(cx + 2, cy + 9, cx + 3, 23.4 - (f ? 0 : 0.8), 'a', 1.3).l(cx + 5, cy + 7.6, cx + 8, 22.6, 'b', 1.3);
    P.d(cx - 8.8, 22, 'c', 1.6, 1.4).d(cx + 7.2, 22, 'c', 1.6, 1.4).d(cx - 3.6, 22.6 - (f ? 0.8 : 0), 'c', 1.2, 1.2).d(cx + 2.4, 22.6 - (f ? 0 : 0.8), 'c', 1.2, 1.2);
    P.t(cx - 1.4, 1.6, cx + 1.4, 1.6, cx, -0.6, 'c');
  },
  // 天劍遺鋒：一柄倒懸的殘破巨劍，劍格上睜著一隻眼，周圍一圈小劍繞著它轉
  bladewheel(P, f) {
    for (let i = 0; i < 8; i++) {                        // 劍輪
      const a = (i * 45 + (f ? 22 : 0)) * Math.PI / 180, x = 12 + Math.cos(a) * 9.6, y = 11.6 + Math.sin(a) * 9.2, dx = Math.cos(a + 1.3), dy = Math.sin(a + 1.3);
      P.l(x - dx * 2, y - dy * 2, x + dx * 2, y + dy * 2, i % 2 ? 'c' : 'y', 0.9); P.d(x - dx * 2 - 0.4, y - dy * 2 - 0.4, 'b', 0.9, 0.9);
    }
    P.r(10.9, 0.4, 2.2, 3.6, 'b').d(10.6, 0, 'c', 2.8, 1.2);                                         // 劍柄（在上）
    P.t(4.6, 4.2, 19.4, 4.2, 12, 7.8, 'b').t(4.6, 4.2, 3, 6.6, 7.6, 5.6, 'y').t(19.4, 4.2, 21, 6.6, 16.4, 5.6, 'y');   // 劍格
    P.e(12, 5.4, 1.9, 1.4, 'c').e(12 + (f ? 0.4 : -0.4), 5.4, 0.9, 1, 'e', true);                    // 劍格上的眼
    P.r(9.4, 7, 5.2, 11, 'a').t(9.4, 18, 14.6, 18, 12, 23.6, 'a');                                   // 劍身、劍尖
    P.l(12, 7.4, 12, 22, 'c', 0.6, true).l(9.9, 7.6, 9.9, 18, 'A', 0.5, true);
    P.t(14.6, 9.6, 14.6, 12.6, 12.8, 11, '.').l(10, 14.6, 12.6, 16.2, 'b', 0.6, true).l(12.6, 16.2, 11.4, 18.6, 'b', 0.6, true);   // 缺口與裂痕
    P.l(8.6, 20, 7.6, 22.4 + (f ? 0.6 : 0), 'c', 0.6, true).l(15.4, 19.6, 16.4, 22 + (f ? 0 : 0.6), 'c', 0.6, true);
  },
  // 隕星天狗：銜著一彎月牙、拖著彗尾從天上撲下來的天狗，額上第三隻眼
  tiangou(P, f) {
    for (let i = 0; i < 5; i++) P.t(13 + i * 1.6, 9 - i * 1.4, 15 + i * 1.6, 12 - i * 1.2, 20.6 + i * 0.7, 1.6 + i * 1.3 - (f ? 0.6 : 0), i % 2 ? 'w' : 'e');   // 彗尾
    P.e(13.4, 13, 5.6, 3.6, 'a').e(15, 11.4, 3.6, 2.4, 'b');                                         // 身體
    P.l(16.6, 14.6, 19.4, 18 - (f ? 0.8 : 0), 'a', 1.7).l(18.6, 13, 22, 15 + (f ? 0.6 : 0), 'a', 1.6);                 // 後腿蹬出去
    P.l(10, 15, 7, 19.6 + (f ? 0.6 : 0), 'a', 1.7).l(12, 15.6, 10.6, 21 - (f ? 0.6 : 0), 'a', 1.7);                    // 前腿撲下來
    P.d(6.2, 19.6 + (f ? 0.6 : 0), 'w', 1.6, 1.2).d(9.8, 20.6 - (f ? 0.6 : 0), 'w', 1.6, 1.2);
    P.e(7.4, 10.6, 3.6, 3.2, 'a').t(2.4, 12.6, 5.6, 10.6, 6, 13.6, 'a');                             // 頭、吻
    P.t(5.4, 8.6, 5, 4.6, 7.6, 7.6, 'a').t(8.4, 7.8, 10.4, 4.2, 10.6, 8.6, 'a').d(5.6, 6.2, 'w', 0.8, 1.4).d(9.6, 6, 'w', 0.8, 1.4);
    for (let i = 0; i < 4; i++) P.t(9.6 + i * 1.5, 8.6 - i * 0.3, 11.4 + i * 1.5, 9.4, 11.6 + i * 1.6, 5.6 - (i % 2 ? (f ? 0.8 : 0) : 0), 'w');   // 火焰鬃毛
    P.d(5.6, 10.2, 'e', 1.4, 1.1).d(7.4, 8.4, 'e', 1, 1.3);                                          // 眼、額上的第三隻眼
    P.e(2.6, 15.4, 3, 3, 'e').e(1.4, 14.4, 2.7, 2.7, '.').d(3.6, 12.6, 'w', 0.8, 0.8);               // 銜著的月牙
    for (const [x, y] of [[1.6, 3], [14, 2.4], [22, 21], [3, 22.4]]) P.d(x, y, f ? 'w' : 'e', 0.9, 0.9);
  },
  // 破陣鬼將：無頭的將軍——頸上是一蓬鬼火，左手提著自己的頭盔首級，背後兩面殘旗，右手一口大刀
  headless(P, f) {
    const y = f ? 0.5 : 0;
    P.l(6.6, 12, 4.4, 0.6, 'y', 0.9).t(4.6, 1, 0.6, 2.4 + (f ? 0.6 : 0), 4.4, 6, 'c').t(3.6, 5, 1.4, 6.6, 4.2, 7.4, 'b');   // 殘旗一
    P.l(17.4, 12, 19.6, 0.6, 'y', 0.9).t(19.6, 1, 23.6, 2.6 + (f ? 0 : 0.6), 19.8, 6.4, 'c').t(20.4, 5.4, 22.8, 7, 20, 7.8, 'b');   // 殘旗二
    P.t(8, 11 + y, 21.6, 23, 12, 22.4, 'b');                                                         // 披風
    P.r(8, 18, 3.4, 4.4, 'b').r(12.6, 18, 3.4, 4.4, 'b').r(7.4, 22, 4.6, 1.4, 'a').r(12.2, 22, 4.6, 1.4, 'a');
    P.e(12, 14.4 + y, 5.4, 5, 'a').r(7.2, 11.4 + y, 9.6, 6, 'a').r(9, 12.4 + y, 6, 4, 'b');
    P.l(9.6, 13 + y, 14.4, 16 + y, 'y', 0.6, true).l(14.4, 13 + y, 9.6, 16 + y, 'y', 0.6, true).r(7.2, 17.2 + y, 9.6, 1.2, 'y');   // 胸甲的鉚線、骨腰帶
    P.e(6, 11.4 + y, 3, 2.4, 'a').e(18, 11.4 + y, 3, 2.4, 'a').t(3.6, 10.4 + y, 5, 7.4 + y, 7, 10.4 + y, 'y').t(20.4, 10.4 + y, 19, 7.4 + y, 17, 10.4 + y, 'y');   // 肩甲的獸牙
    P.r(10, 9 + y, 4, 2.2, 'b');                                                                      // 斷頸
    P.t(9.6, 9.4 + y, 14.4, 9.4 + y, 12 + (f ? 0.8 : -0.8), 3 + y, 'c').t(10.6, 9.4 + y, 13.4, 9.4 + y, 12, 5.6 + y, 'e').d(11.5, 7.6 + y, 'E', 1, 1.4);   // 頸上的鬼火
    P.l(5.6, 13 + y, 3.6, 17 + y, 'a', 2);                                                            // 左手提著首級
    P.e(3.6, 19.6 + y, 2.6, 2.5, 'y').r(1, 18 + y, 5.2, 1.3, 'a').l(1.6, 17.6 + y, 0.4, 15.6 + y, 'y', 0.8).l(5.6, 17.6 + y, 6.8, 15.6 + y, 'y', 0.8);
    P.d(2.2, 19.6 + y, 'e', 1, 0.9).d(4, 19.6 + y, 'e', 1, 0.9);
    P.l(18.4, 13 + y, 21, 16.6 + y, 'a', 2);                                                          // 右手的大刀
    P.l(21, 18.6 + y, 22.6, 9, 'y', 0.9).t(22, 9.4, 23.8, 2.6, 20.2, 7.4, 'c').l(22.6, 8.6, 23.2, 3.6, 'E', 0.5, true);
  },
  // 無相鏡主：一面立著的大圓鏡，鏡裡是個沒有臉的人影，雙手從鏡面伸出來抓著鏡框
  voidmirror(P, f) {
    const s = f ? 0.5 : 0;
    P.e(12, 11, 9.4, 10.4, 'b').e(12, 11, 8, 9, 'a');                                                // 鏡框、鏡面
    for (let i = 0; i < 8; i++) { const a = (i * 45 + 22) * Math.PI / 180; P.d(12 + Math.cos(a) * 8.8 - 0.7, 11 + Math.sin(a) * 9.8 - 0.7, 'h', 1.4, 1.4); }
    P.t(6.6, 20, 12, 8.6, 17.4, 20, 'r', true).e(12, 8.4, 3.2, 3.6, 'r', true);                       // 鏡中的人影
    P.e(12, 8.4, 2.2, 2.7, 'w', true).l(12, 6.2, 11.4, 8.4, 'e', 0.5, true).l(11.4, 8.4, 12.4, 10.6, 'e', 0.5, true);   // 沒有五官的臉，一道裂紋
    P.l(5.4, 5, 8, 8.4, 'w', 0.5, true).l(4.8, 7.4, 6.4, 9.6, 'w', 0.5, true);                        // 鏡面反光
    P.l(8.4, 15 + s, 3.4, 13.6 + s, 'w', 1.5).e(2.8, 13.4 + s, 1.5, 1.6, 'w').d(1.4, 12 + s, 'w', 0.8, 1.6).d(2.6, 11.6 + s, 'w', 0.8, 1.6).d(3.8, 12 + s, 'w', 0.8, 1.6);   // 伸出鏡外的手
    P.l(15.6, 15 - s, 20.6, 13.6 - s, 'w', 1.5).e(21.2, 13.4 - s, 1.5, 1.6, 'w').d(19.6, 12 - s, 'w', 0.8, 1.6).d(20.8, 11.6 - s, 'w', 0.8, 1.6).d(22, 12 - s, 'w', 0.8, 1.6);
    P.t(9, 21, 15, 21, 12, 23.8, 'b').d(5, 21.6 + s, 'h', 1.6, 1.6).d(17.6, 22 - s, 'h', 1.6, 1.6).d(2.4, 19 - s, 'a', 1.2, 1.2).d(20.6, 18.6 + s, 'a', 1.2, 1.2);   // 鏡座與飄著的碎片
  },
  // 劍心魔：白衣劍客垂著頭站在前面，胸口插著自己的劍；身後是從他影子裡長出來的巨大黑影，一雙紅眼、一隻手按在他肩上
  heartdemon(P, f) {
    const s = f ? 0.6 : 0;
    // 黑影：比人大三倍，佔滿整個上半畫面
    P.e(13, 9, 9.6, 8.6, 'b').t(4, 12, 22.6, 12, 13, 23.6, 'b');
    P.t(5.6, 4.6, 3.6, -0.6 - s, 9, 2.6, 'b').t(20.4, 4.6, 22.6, -0.6 - s, 17, 2.6, 'b');             // 角
    for (let i = 0; i < 6; i++) P.t(3.6 + i * 3.4, 3.2, 6.4 + i * 3.4, 3.2, 5 + i * 3.4 + (i % 2 ? s : -s), -0.4 - (i % 2 ? 1 : 0), 'b');   // 黑焰
    P.t(7.6, 6, 11.6, 7.6, 8, 8.4, 'e').t(18.4, 6, 14.4, 7.6, 18, 8.4, 'e').d(9, 6.8, 'E', 1, 0.9).d(16, 6.8, 'E', 1, 0.9);   // 斜吊的紅眼
    P.l(8.6, 11, 17.4, 11, 'c', 0.6, true); for (let i = 0; i < 5; i++) P.t(8.8 + i * 1.8, 11, 10.4 + i * 1.8, 11, 9.6 + i * 1.8, 12.6 + (i % 2 ? s : 0), 'c');   // 裂開的嘴
    P.l(21.6, 12, 22.6, 17 + s, 'b', 2.2).l(22.4, 17 + s, 17.6, 15.2, 'b', 1.6);                      // 黑影的手臂
    P.l(17.6, 15, 15.4, 14.4, 'c', 0.7).l(17.4, 15.8, 15.2, 15.8, 'c', 0.7).l(17.2, 16.6, 15.4, 17.2, 'c', 0.7);   // 按在肩上的爪
    // 白衣劍客（小）：垂頭、散髮
    P.t(8.4, 23.6, 12, 14, 15.6, 23.6, 'a').l(12, 15.6, 12, 23, 'y', 0.6, true);
    P.l(10.2, 16, 8.4, 20.6, 'a', 1.4).l(13.8, 16, 15.6, 20.6, 'a', 1.4);
    P.e(12, 12.6, 2.4, 2.4, 'a').e(12, 11.6, 2.6, 1.6, 'y').l(10, 12, 9.6, 15.6, 'y', 0.8).l(14, 12, 14.4, 15.6, 'y', 0.8);
    P.d(10.8, 13, 'e', 0.9, 0.7).d(12.5, 13, 'e', 0.9, 0.7);
    P.l(15.6, 12.4, 9, 22.6, 'y', 1).l(15.2, 13, 9.4, 22, 'A', 0.4, true).l(14, 12.6, 17, 14, 'c', 0.9);   // 穿胸的劍
    P.e(12.2, 17.6, 1.5, 1.5, 'e', true).d(11.9, 17.2, 'E', 0.7, 0.7).l(12.2, 19, 12.2, 21 + s, 'e', 0.6, true);   // 胸口的心火
    P.l(8.4, 23.6, 4.6, 21.6, 'b', 1).l(15.6, 23.6, 19.6, 21.6, 'b', 1);                              // 影子從腳下連到黑影
  },
});
Object.assign(MON_FORM, { emberwyrm: 'emberwyrm', frostfox: 'snowqueen', tianshu: 'astrolabe', skyblade: 'bladewheel', meteorhound: 'tiangou', wargeneral: 'headless', wuxiang: 'voidmirror', yandemon: 'heartdemon' });
if (typeof Bestiary !== 'undefined') Bestiary.urls = {};

// ---------- 傳說兵器的光 ----------
(function () {
  if (typeof ItemIcon === 'undefined') return;
  const c0 = Layers.below('ItemIcon.canvas', 'v27art', ItemIcon);
  Layers.add('ItemIcon.canvas', 'v27art', function (key) {
    const ck = 'ii27:' + key;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    let c = c0.apply(this, arguments);
    const s = ItemIcon.spec(key);
    if (s.tier >= 5 && typeof document !== 'undefined' && (s.weapon || /^sig:/.test(key))) {
      const S = c.width, src = c.getContext('2d').getImageData(0, 0, S, S).data, out = PX.canvas(S, S), g = out.getContext('2d');
      const A = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : src[(y * S + x) * 4 + 3]);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (A(x, y)) continue;
        let n = 9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (A(x + i, y + j)) n = Math.min(n, Math.abs(i) + Math.abs(j));
        if (n === 1) { g.fillStyle = 'rgba(255,224,120,.85)'; g.fillRect(x, y, 1, 1); }
        else if (n === 2) { g.fillStyle = 'rgba(255,190,70,.45)'; g.fillRect(x, y, 1, 1); }
        else if (n === 3) { g.fillStyle = 'rgba(255,170,60,.2)'; g.fillRect(x, y, 1, 1); }
      }
      g.drawImage(c, 0, 0);
      const h = ART26.hash(key);                                                          // 兩顆十字星芒
      for (const [x, y] of [[2 + h % 3, 2 + (h >>> 3) % 3], [12 - (h >>> 5) % 3, 11 + (h >>> 7) % 3]]) { g.fillStyle = '#fffbe0'; g.fillRect(x, y, 1, 1); g.fillStyle = 'rgba(255,244,190,.8)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      c = out;
    }
    PX.cache.set(ck, c);
    return c;
  }, ItemIcon);
})();
// 劍心魔的配色：黑影要夠黑，才襯得出白衣與紅眼
if (ENEMIES.yandemon) ENEMIES.yandemon.pal = { o: '#050308', a: '#ece8f4', b: '#2a1838', c: '#ff5868', e: '#ff3040', y: '#b0a8c4' };

;
// ===== [v32emo.js] 畫面上表情符號換成像素圖 =====
// ============================================================
//  v32：畫面上的表情符號一律換成像素圖示（圖在 v32icons.js）
//  文字照樣寫表情符號；顯示時才換掉。title 提示裡的表情符號直接拿掉。
// ============================================================
const Emo32 = {
  re: null,
  build() {
    if (Emo32.re || typeof EMOJI_ICON === 'undefined') return Emo32.re;
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keys = Object.keys(EMOJI_ICON).sort((a, b) => b.length - a.length).map(esc);
    Emo32.re = new RegExp(`(?:${keys.join('|')})[\\uFE0E\\uFE0F]?`, 'gu');
    return Emo32.re;
  },
  has(s) { const re = Emo32.build(); if (!re || !s) return false; re.lastIndex = 0; return re.test(s); },
  strip(s) { const re = Emo32.build(); return re ? s.replace(re, '').replace(/\s{2,}/g, ' ').trim() : s; },
  img(ch) {
    const k = ItemIcon.emojiKey(ch); if (!k) return document.createTextNode(ch);
    const im = document.createElement('img');
    im.className = 'pxicon emo'; im.alt = ch.replace(/[︎️]/g, ''); im.src = ItemIcon.url(k, 2); im.draggable = false;
    return im;
  },
  SKIP: { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CANVAS: 1, OPTION: 1, TITLE: 1 },
  text(node) {
    const s = node.nodeValue, re = Emo32.build();
    if (!s || !re) return;
    re.lastIndex = 0; if (!re.test(s)) return;
    const p = node.parentNode; if (!p || Emo32.SKIP[p.nodeName]) { if (p && p.nodeName === 'OPTION') node.nodeValue = Emo32.strip(s); return; }
    const frag = document.createDocumentFragment();
    let last = 0; re.lastIndex = 0;
    for (const m of s.matchAll(re)) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      frag.appendChild(Emo32.img(m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, node);
  },
  attr(el) {
    for (const a of ['title', 'aria-label', 'placeholder']) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && Emo32.has(v)) el.setAttribute(a, Emo32.strip(v));
    }
  },
  scan(root) {
    if (!root) return;
    if (root.nodeType === 3) return Emo32.text(root);
    if (root.nodeType !== 1 || Emo32.SKIP[root.nodeName]) return;
    Emo32.attr(root);
    if (!Emo32.has(root.textContent) && !root.querySelector('[title],[aria-label],[placeholder]')) return;
    root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(Emo32.attr);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) list.push(n);
    list.forEach(Emo32.text);
  },
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') window.addEventListener('load', () => {
  if (typeof ItemIcon === 'undefined' || !ItemIcon.emojiKey || !Emo32.build()) return;
  Emo32.scan(document.body);
  const mo = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'childList') r.addedNodes.forEach(Emo32.scan);
      else if (r.type === 'characterData') Emo32.text(r.target);
      else if (r.type === 'attributes') Emo32.attr(r.target);
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'placeholder'] });
  // 分頁標題
  if (Emo32.has(document.title)) document.title = Emo32.strip(document.title);
});
