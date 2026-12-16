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
  rat: '噬石靈鼠', bat: '幽翼血蝠', beetle: '玄甲石蠱', lizard: '地脈蜥', cavelord: '地脈蜥王', lavalizard: '赤焰螭', wilddog: '噬魂野犬', owl: '幽瞳梟',
  zombie: '行屍', ghoul: '屍煞犬', horde: '百屍陣', wildfox: '山野靈狐', vine: '纏魂藤', scorpion: '晶毒蠍', wisp: '遊魂燈', tanuki: '化形狸',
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
  const sp0 = MonArt.sprite;
  MonArt.sprite = function (id, size = 24, frame = 0) {
    const key = 'en26:' + id + ':' + size + ':' + frame;
    if (PX.cache.has(key)) return PX.cache.get(key);
    let c = sp0.apply(this, arguments);
    try { c = MonFx.enhance(id, c, frame); } catch (e) { }
    PX.cache.set(key, c);
    return c;
  };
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
    iconCanvas = function (key) { return typeof key === 'string' && key.includes(':') ? ItemIcon.canvas(key) : ic0.apply(this, arguments); };
  }
  if (typeof window !== 'undefined') window.addEventListener('load', () => {
    if (typeof UI !== 'undefined' && UI.toolIcon) UI.toolIcon = function (t, size) { return TOOLS[t] ? ItemIcon.img('tool:' + t, size || 24) : ''; };
  });
})();
