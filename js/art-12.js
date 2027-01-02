// 雲來客棧｜畫面 12（合併檔；由 art-11.js 滿了以後開的）

// ===== [v248ink] 精緻怪物的畫筆：一格就是畫面上的一個像素，跟背景一樣細 =====
// 用途：2027-01-02 作者要所有怪物、首領、異種都畫得跟新的司歲一樣細，一張地圖一張地圖換。這一段是大家共用的畫筆和動作，後面幾段是每一隻
//  ・原本的妖物一格是畫面上 2×2 個像素（art-04 的 MonPix，24 格）；這裡一格一個像素，顏色用一階一階的色階（每一種七階，最暗的當外框）
//  ・要換一隻：在 Ink248.D[妖物代號] 寫 { w 身體幾格寬（寫戰鬥裡的寬度，SIZE58、BOSS57 查得到；別的大小會照比例重畫，不是把圖拉大）, rig 動法, aura 外圈微光的顏色, pal 色階, draw(K, q) }，
//    異種另外寫 el: { pal 換掉的色階, aura }，畫的時候看 q.el；要整隻重畫就在 el 裡再寫自己的 w 和 draw（晶毒蠍后）。沒有寫的照舊用 MON_DRAW，不用一次換完
//  ・圖鑑、擊倒卡、劇情頭像裡的妖物和首領都要是全身。戰場上有一半泡在岩漿、水裡的首領，另外寫 full: { form 圖鑑用的造型名字（art-06 的 v61dex）, w, draw }，那一張畫完整的身體（熔岩石魔、燼心地龍）
//  ・戰鬥裡會換樣子的首領（玄霜木后）另外寫 forms: { 造型名字: { w, pal 換掉的色階, draw } }。打倒以後還留在場上說話的首領（隱藏祕境那幾位），q.dn 是 1 的時候畫坐著、躺著的樣子，q.shut 閉眼，q.alt 是另一個樣子（格號 300 起，330 起是 alt）
//  ・K 是畫布。身體、尾巴、腿用 K.form（一根一根的管子和圓球融成一個立體的身體，光從左上來，沒有接縫）；石頭用 K.form 的 cut（切成一面一面的鑿面，vein 讓裂縫裡透出岩漿）和 Ink248.cun（山石的皴紋）；平的東西（布、晶、火、紋路）用 K.part 一塊一塊疊。q 是這一格的動作（t 待機走到幾成，W 蓄力、A 出手、H 受傷、D 倒下，都是 0～1）
//  ・作者定的樣子：頭小、身子修長，照真的動物和古人的比例；中國仙俠的味道，不要歐美卡通的大頭大手，不要詭異的笑臉，不要現代的東西（頭燈、工程帽）；首領要有神祕感，會動的東西（鬃、鬚、袖子、火）要飄。石像、石魔一看就要是石頭；名字叫巨像的就要真的很大；越強的異種、首領越大、越有氣勢；頭和身體要接得起來，脖子要畫（2027-01-02）
//  ・接的地方只有一個：MonArt.poseSprite（art-04）先問 MonArt.fine，拿得到就用這裡的圖。大小、位置、血條、特效都不用改
//  ・同一種造型名字（MON_DRAW）還有別的妖物在用，所以這裡照妖物的代號登記，不照造型
// ---------- 畫細格圖的工具 ----------
//  ・一隻怪物拆成很多塊（腿、身體、頭……），一塊一塊照順序畫。每一塊先畫在自己的一層上，
//    蓋上去的時候自動做四件事：上緣左緣亮一階、下緣右緣暗一階（只有邊上，中間維持底色）、外面描一圈自己色階裡最深的顏色、壓在下面的東西靠近它的地方暗一階
//  ・顏色用色階：一組 7 個顏色，0 描邊、1 最暗、2 暗、3 底色、4 亮、5 更亮、6 反光。畫的時候寫數字就是這一塊自己的色階，寫 K.c('名字', 數字) 是別組的
//  ・動作是把關節轉過去再重新畫，不是把圖拉歪，所以每一格的線都是乾淨的
const Ink248 = (() => {
  const TW = Math.PI * 2, { sin, cos, max, min, floor, ceil, round, abs, hypot, PI } = Math;
  const hash = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 7, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
  // 折線變成順的曲線（Catmull–Rom）；closed 是頭尾相接
  const sm = (pts, n = 6, closed = false) => { const o = [], N = pts.length, at = (i) => (closed ? pts[(i + N * 2) % N] : pts[max(0, min(N - 1, i))]); for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < n; j++) { const t = j / n; o.push(b.map((_, q) => b[q] + 0.5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + t * (3 * (b[q] - c[q]) + d[q] - a[q]))))); } } if (!closed) o.push(pts[N - 1].slice()); return o; };
  // 一節一節接起來的東西（尾巴、脖子、觸手）：從 (x,y) 往角度 a 出發，n 節、每節多長、每節再轉多少 bend(i/n)。回傳點的清單
  const chain = (x, y, a, n, len, bend) => { const o = [[x, y, a]]; for (let i = 0; i < n; i++) { const u = i / n; a += typeof bend === 'function' ? bend(u, i) : bend; const l = typeof len === 'function' ? len(u) : len; x += cos(a) * l; y += sin(a) * l; o.push([x, y, a]); } return o; };
  // 兩節的腿：大腿根 (x0,y0) 到腳 (x1,y1)，兩節長 a、b，膝蓋往 s 那一邊彎。回傳膝蓋的位置
  const knee = (x0, y0, x1, y1, a, b, s) => { const dx = x1 - x0, dy = y1 - y0, d = min(hypot(dx, dy), a + b - 0.01) || 0.01, p = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(max(0, a * a - p * p)), ux = dx / (hypot(dx, dy) || 1), uy = dy / (hypot(dx, dy) || 1); return [x0 + ux * p - uy * h * s, y0 + uy * p + ux * h * s]; };
  let LAY = new Uint16Array(0), SEEN = new Uint32Array(0), OUT = new Int32Array(0), stamp = 0; const RA = new Int16Array(2048).fill(9999), RB = new Int16Array(2048).fill(-1);   // RA、RB：這一層每一列最左、最右畫到哪裡

  class Ink {
    // w×h 格；設計座標 (0,0) 在 (ox,oy) 那一格；k：設計座標的 1 是幾格；pal：{ 名字: [7 個顏色] }
    constructor(w, h, ox, oy, k, pal) {
      this.w = w; this.h = h; this.k = k; this.g = new Uint16Array(w * h); this.m = [k, 0, 0, k, ox, oy]; this.cols = [null]; this.id = {}; this.flat = [0];
      for (const n in pal) { this.id[n] = this.cols.length; this.cols.push(pal[n].map((c) => parseInt(c.slice(1), 16))); this.flat.push(pal[n].raw ? 1 : 0); }
      if (LAY.length < w * h) { LAY = new Uint16Array(w * h); SEEN = new Uint32Array(w * h); OUT = new Int32Array(w * h * 2); }
      this.b = [w, h, -1, -1];
    }
    c(n, i) { return this.id[n] * 16 + i; }
    // ---- 座標變換（關節） ----
    X(x, y) { const m = this.m; return m[0] * x + m[2] * y + m[4]; }
    Y(x, y) { const m = this.m; return m[1] * x + m[3] * y + m[5]; }
    tf(a, b, c, d, e, f, fn) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; try { fn(this); } finally { this.m = m; } return this; }
    rot(px, py, a, fn) { const c = cos(a), s = sin(a); return this.tf(c, s, -s, c, px - c * px + s * py, py - s * px - c * py, fn); }
    // 把原點搬到 (x,y)、轉 a：之後畫的東西用自己的座標（手臂、頭）
    at(x, y, a, fn) { const c = cos(a), s = sin(a); return this.tf(c, s, -s, c, x, y, fn); }
    mov(dx, dy, fn) { return this.tf(1, 0, 0, 1, dx, dy, fn); }
    scl(px, py, sx, sy, fn) { return this.tf(sx, 0, 0, sy, px - sx * px, py - sy * py, fn); }
    // 現在的變換下，這一點在最外層座標的哪裡（讓別塊接得上）
    pos(x, y) { const k = this.k0 || this.m0; return [(this.X(x, y) - k[4]) / k[0], (this.Y(x, y) - k[5]) / k[3]]; }

    // ---- 在現在這一層上畫 ----
    put(x, y, c) { if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return; LAY[y * this.w + x] = c < 16 ? this.r0 + c : c; if (x < RA[y]) RA[y] = x; if (x > RB[y]) RB[y] = x; const b = this.b; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
    // 這一層第 y 列畫到哪裡到哪裡
    span(y) { return [RA[y], RB[y]]; }
    lay(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : LAY[y * this.w + x]; }
    // f(u,v) 用沒轉過的座標，回傳顏色（0 是不畫）。on：只畫在這一層已經有東西的地方
    fill(x0, y0, x1, y1, f, on) {
      const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], xs = q.map((p) => this.X(p[0], p[1])), ys = q.map((p) => this.Y(p[0], p[1])), m = this.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6;
      const X0 = max(0, floor(min(...xs))), X1 = min(this.w - 1, ceil(max(...xs))), Y0 = max(0, floor(min(...ys))), Y1 = min(this.h - 1, ceil(max(...ys)));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (on && !LAY[y * this.w + x]) continue; const a = x + 0.5 - m[4], b = y + 0.5 - m[5], u = (a * m[3] - b * m[2]) / D, v = (b * m[0] - a * m[1]) / D, c = f(u, v, x, y); if (c) this.put(x, y, c); }
      return this;
    }
    poly(pts, c = 3, on) { if (c === 0) c = this.r0;
      const xs = pts.map((p) => this.X(p[0], p[1])), ys = pts.map((p) => this.Y(p[0], p[1])), n = pts.length, m = this.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6, fn = typeof c === 'function';
      for (let y = max(0, floor(min(...ys))); y <= min(this.h - 1, ceil(max(...ys))); y++) {
        const Y = y + 0.5, L = []; for (let i = 0, j = n - 1; i < n; j = i++) if ((ys[i] > Y) !== (ys[j] > Y)) L.push(xs[i] + (Y - ys[i]) * (xs[j] - xs[i]) / (ys[j] - ys[i])); L.sort((a, b) => a - b);
        for (let i = 0; i + 1 < L.length; i += 2) for (let x = max(0, ceil(L[i] - 0.5)); x + 0.5 < L[i + 1] && x < this.w; x++) { if (on && !LAY[y * this.w + x]) continue; if (fn) { const a = x + 0.5 - m[4], b = Y - m[5], q = c((a * m[3] - b * m[2]) / D, (b * m[0] - a * m[1]) / D, x, y); if (q) this.put(x, y, q); } else this.put(x, y, c); }
      }
      return this;
    }
    blob(pts, c, n = 6, on) { return this.poly(sm(pts, n, true), c, on); }
    ell(cx, cy, rx, ry, c = 3, a = 0, on) { const ca = cos(a), sa = sin(a), R = max(rx, ry), fn = typeof c === 'function'; return this.fill(cx - R, cy - R, cx + R, cy + R, (u, v, x, y) => { const p = u - cx, q = v - cy, s = (p * ca + q * sa) / rx, t = (q * ca - p * sa) / ry, d = s * s + t * t; return d <= 1 ? (fn ? c(s, t, x, y) : c) : 0; }, on); }
    // 一段一段粗細不一樣的管子：pts [[x,y,半徑]…]；c 可以是 (走到幾成, 橫的 −1～1) 的函式
    // 後面的一節蓋在前面的上面，所以從最後一節倒著畫，畫過的格子不用再算；每一列只看這一節碰得到的那幾格
    limb(pts, c = 3, on) {
      const fn = typeof c === 'function', S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = S[S.length - 1] || 1;
      const m = this.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6, W = this.w, H = this.h, me = ++stamp, E = (m[0] * m[0] + m[1] * m[1] + m[2] * m[2] + m[3] * m[3]) / 2, F = (m[0] * m[0] + m[1] * m[1] - m[2] * m[2] - m[3] * m[3]) / 2, G = m[0] * m[2] + m[1] * m[3], big = Math.sqrt(E + Math.sqrt(F * F + G * G));   // big：這個變換最多把長度放大幾倍
      for (let i = pts.length - 2; i >= 0; i--) {
        const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6, R = max(r0, r1) * big + 0.01, ax = this.X(x0, y0), ay = this.Y(x0, y0), bx = this.X(x1, y1), by = this.Y(x1, y1), dX = bx - ax, dY = by - ay;
        for (let y = max(0, floor(min(ay, by) - R)), yn = min(H - 1, ceil(max(ay, by) + R)); y <= yn; y++) {
          const Y = y + 0.5; let p = 0, q = 1; if (abs(dY) > 1e-6) { const a = (Y - R - ay) / dY, b = (Y + R - ay) / dY; p = max(0, min(a, b)); q = min(1, max(a, b)); if (p > q) continue; }
          const xa = ax + dX * p, xb = ax + dX * q;
          for (let x = max(0, floor(min(xa, xb) - R)), xn = min(W - 1, ceil(max(xa, xb) + R)); x <= xn; x++) {
            const k = y * W + x; if (SEEN[k] === me || (on && !LAY[k])) continue;
            const a = x + 0.5 - m[4], b = Y - m[5], u = (a * m[3] - b * m[2]) / D, v = (b * m[0] - a * m[1]) / D, t = cl(((u - x0) * dx + (v - y0) * dy) / l2), ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = r0 + (r1 - r0) * t, d = Math.sqrt(ex * ex + ey * ey); if (d > r) continue;
            const z = fn ? c((S[i] + (S[i + 1] - S[i]) * t) / T, (dx * ey - dy * ex < 0 ? -d : d) / r, x, y) : c; if (z) { this.put(x, y, z); SEEN[k] = me; }
          }
        }
      }
      return this;
    }
    // 一格寬的線（不管圖放多大都是一格）；on：只畫在這一層已經有東西的地方
    line(pts, c, on) { if (c === 0) c = this.r0; for (let i = 0; i + 1 < pts.length; i++) { let x0 = floor(this.X(pts[i][0], pts[i][1])), y0 = floor(this.Y(pts[i][0], pts[i][1])); const x1 = floor(this.X(pts[i + 1][0], pts[i + 1][1])), y1 = floor(this.Y(pts[i + 1][0], pts[i + 1][1])), dx = abs(x1 - x0), dy = -abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; if (!(dx - dy < 4000)) continue; /* 座標不是數字或飛到很遠就略過，不然會繞不出來 */ let e = dx + dy; for (;;) { if (!on || this.lay(x0, y0)) this.put(x0, y0, typeof c === 'function' ? c(i) : c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } } return this; }
    dot(x, y, c, on) { if (c === 0) c = this.r0; const X = floor(this.X(x, y)), Y = floor(this.Y(x, y)); if (!on || this.lay(X, Y)) this.put(X, Y, c); return this; }
    // 照字串點格子：(x,y) 是圖正中間；map：{ 字母: 顏色 }；空白不畫
    stamp(x, y, rows, map, flip) { const W = max(...rows.map((r) => r.length)), X = round(this.X(x, y) - W / 2), Y = round(this.Y(x, y) - rows.length / 2); rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') this.put(X + (flip ? W - 1 - i : i), Y + j, map[s[i]] || this.r0); }); return this; }

    // ---- 常用的花樣 ----
    // 一條火舌：(x,y) 底、w 寬、h 高、bend 往旁邊彎、ph 現在擺到哪。越裡面越亮；疊在別條火舌上的時候留亮的
    flame(x, y, w, h, bend = 0, ph = 0, top = 5) { const R = w / 2; return this.fill(x - R - abs(bend) * h - 3, y - h - 1, x + R + abs(bend) * h + 3, y + 1, (u, v, X, Y) => { const t = (y - v) / h; if (t < 0 || t > 1) return 0; const c = x + bend * t * t * h + sin(ph * TW + t * 4) * t * w * 0.16, r = R * Math.pow(1 - t, 0.85) * (0.72 + 0.5 * sin(PI * min(1, t * 1.7 + 0.12))), d = abs(u - c) / max(0.5, r); if (d > 1) return 0; const k = (1 - d) * (1 - t * 0.8), n = min(top, k > 0.6 ? 5 : k > 0.36 ? 4 : k > 0.15 ? 3 : 2), q = this.lay(X, Y); return q && (q & 0xfff0) === this.r0 && (q & 15) >= n ? 0 : n; }); }
    // 一根晶體：(x,y) 根部、h 高、w 寬。左面亮、中間一條反光、右面暗，尖端削成斜的
    shard(x, y, h, w, c = 3) { const r = w / 2, t = y - h, s = min(h * 0.34, w * 1.3); this.poly([[x - r, y], [x - r, t + s], [x - r * 0.1, t], [x + r, t + s * 0.8], [x + r, y]], (u, v) => (u < x - r * 0.28 ? (v < t + s ? c + 2 : c + 1) : u < x + r * 0.34 ? (v < t + s * 0.8 ? c + 1 : c) : c - 1)); return this.line([[x - r * 0.28, t + s * 0.9], [x - r * 0.28, y - h * 0.18]], min(6, c + 3), true); }

    // 把 f(u,v) 說要擦掉的地方擦掉（泡在水裡、岩漿裡的部分）。v0：這個高度以上都不用看，省時間（light 也是）
    row(v0) { return v0 == null || this.m[1] ? 0 : max(0, min(this.h, floor(this.Y(0, v0)))); }
    wipe(f, v0) { const G = this.g, m = this.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6; for (let y = this.row(v0); y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = y * this.w + x; if (!G[i]) continue; const a = x + 0.5 - m[4], b = y + 0.5 - m[5]; if (f((a * m[3] - b * m[2]) / D, (b * m[0] - a * m[1]) / D)) G[i] = 0; } return this; }

    // ---- 一塊東西：畫好以後描邊、蓋上去 ----
    //  o.out：false 不描邊；o.soft：疊在別塊上面不畫線，1（true）照到光的那一側描淡一點、2 一樣深；o.outc 外框用哪一組顏色；o.join [[x,y,半徑]…] 這幾個地方跟下面連在一起，不描線；o.drop 下面的東西暗幾格（預設 1，0 不要）；o.tone 整塊亮暗加減幾階
    part(name, o, fn) {
      const W = this.w, H = this.h, G = this.g, B = this.b; this.r0 = this.id[name] * 16; B[0] = B[1] = H; B[3] = -1;
      fn(this); if (B[3] < 0) return this;
      const y0 = B[1], y1 = B[3], drop = o.drop == null ? 1 : o.drop, tone = o.tone || 0; let N = 0;
      const J = (o.join || []).map(([x, y, r]) => [this.X(x, y), this.Y(x, y), r * this.k]), joined = (x, y) => { for (const [a, b, r] of J) if ((x + 0.5 - a) ** 2 + (y + 0.5 - b) ** 2 < r * r) return true; return false; };
      for (let y = y0; y <= y1; y++) for (let x = RA[y], xn = RB[y]; x <= xn; x++) { const k = y * W + x, v = LAY[k]; if (!v) continue; const r = v >> 4, i = v & 15; OUT[N++] = k; OUT[N++] = (r << 4) | (this.flat[r] ? i : cl(i + tone, i ? 1 : 0, this.cols[r].length - 1)); }
      const own = N;   // 到這裡都是這一塊自己的格子，後面是外框
      // 外面一圈
      if (o.out !== false) for (let y = max(0, y0 - 1); y <= min(H - 1, y1 + 1); y++) for (let x = max(0, min(RA[y] - 1, y ? RA[y - 1] : 9999, RA[y + 1])), xn = min(W - 1, max(RB[y] + 1, y ? RB[y - 1] : -1, RB[y + 1])); x <= xn; x++) {
        const i = y * W + x; if (LAY[i]) continue;
        const q1 = (y < y1 && LAY[i + W]) || (x < W - 1 && LAY[i + 1]), q = q1 || (x && LAY[i - 1]) || (y > y0 && LAY[i - W]); if (!q) continue;
        const r = (o.outc ? this.id[o.outc] : q >> 4) << 4; if (!G[i]) { OUT[N++] = i; OUT[N++] = r | (o.soft && o.soft !== 2 && q1 ? 1 : 0); } else if (!o.soft && !(J.length && joined(x, y))) { OUT[N++] = i; OUT[N++] = r | 1; }
      }
      // 壓在下面的東西，靠近這一塊的下緣、右緣暗一階
      if (drop) {
        const me = ++stamp, dk = [], dim = (X, Y) => { if (X >= W || Y >= H) return; const i = Y * W + X; if (!G[i] || SEEN[i] === me || LAY[i] || (J.length && joined(X, Y))) return; SEEN[i] = me; dk.push(i); };
        for (let y = y0; y <= y1; y++) for (let x = RA[y], xn = RB[y]; x <= xn; x++) if (LAY[y * W + x]) for (let n = 1; n <= drop + 1; n++) { dim(x, y + n); dim(x + n, y + n - 1); }
        for (const i of dk) { const v = G[i], r = v >> 4, q = v & 15; if (!this.flat[r] && q > 1) G[i] = (r << 4) | (q - 1); }
      }
      for (let i = 0; i < N; i += 2) G[OUT[i]] = OUT[i + 1];
      if (this.rec) this.rec(name, OUT, own, this.tag);   // 有人要拆開來用的話，把這一塊的格子交給他（v249end 的石魔碎掉）
      for (let y = y0; y <= y1; y++) { if (RB[y] >= 0) LAY.fill(0, y * W + RA[y], y * W + RB[y] + 1); RA[y] = 9999; RB[y] = -1; }
      return this;
    }
    // 直接改已經畫好的圖：光照到的地方換成暖一點（或冷一點）的色階。map：{ 原本的色階: 換成的色階 }，f(u,v) 回傳要不要換
    light(map, f, v0) { const T = {}, m = this.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6; for (const a in map) if (this.id[a]) T[this.id[a]] = this.id[map[a]]; const G = this.g; for (let y = this.row(v0); y < this.h; y++) for (let x = 0; x < this.w; x++) { const v = G[y * this.w + x]; if (!v || !T[v >> 4] || !(v & 15)) continue; const a = x + 0.5 - m[4], b = y + 0.5 - m[5]; if (f((a * m[3] - b * m[2]) / D, (b * m[0] - a * m[1]) / D, v & 15)) G[y * this.w + x] = (T[v >> 4] << 4) | (v & 15); } return this; }
  }
  return { Ink, D: {}, hash, cl, mix, ease, sm, chain, knee, TW };
})();
// ---------- 立體的身體 ----------
//  ・身體、脖子、尾巴、腿都是一根一根粗細會變的管子（tube）或橢圓（ball），先算出每一格的高低和朝哪裡，再照左上方的光分成五階亮暗
//  ・同一個 form 裡的東西會融在一起（腿從肩膀長出來，沒有接縫），所以不會像一塊一塊拼起來的皮影
//  ・描邊只描在最外面：照到光的那一側用第 1 階、背光的那一側用第 0 階；疊在別的東西上面不畫線，只讓下面暗一點
(() => {
  const { Ink, cl, hash } = Ink248, { floor, ceil, min, max, sqrt, hypot, abs, round } = Math, P = Ink.prototype, LX = -0.5, LY = -0.7, LZ = 0.51;
  let A = 0, S, Z, NX, NY, NZ, U, V, I, FC, TS, TZ, TX, TY, TU, TV, TN, mk = 0, tk = 0;
  const SX = [1, 1, 2, 2], SY = [1, 2, 2, 3], SZ = [1.8, 2.5, 3.2, 3.9];   // 找影子的時候往左上方看哪四格、要高出多少才算擋住光
  const need = (n) => { if (n <= A) return; A = n; S = new Uint32Array(n); TS = new Uint32Array(n); I = new Uint8Array(n); TN = new Uint8Array(n); FC = new Uint32Array(n); [Z, NX, NY, NZ, U, V, TZ, TX, TY, TU, TV] = Array.from({ length: 11 }, () => new Float32Array(n)); };
  // 把剛算好的一根（一顆）併進來。k：融在一起的範圍幾格寬，0 是直接蓋上去
  const merge = (K, b, k, id, f) => { const W = K.w, B = K.fb; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const i = y * W + x; if (TS[i] !== tk) continue; let nx = TX[i] * f, ny = TY[i] * f, nz = sqrt(max(0, 1 - TX[i] * TX[i] - TY[i] * TY[i])) + 1e-3; const l = sqrt(nx * nx + ny * ny + nz * nz), z = TZ[i]; nx /= l; ny /= l; nz /= l;
    if (S[i] !== mk) { S[i] = mk; Z[i] = z; NX[i] = nx; NY[i] = ny; NZ[i] = nz; U[i] = TU[i]; V[i] = TV[i]; I[i] = id; if (x < B[0]) B[0] = x; if (x > B[2]) B[2] = x; if (y < B[1]) B[1] = y; if (y > B[3]) B[3] = y; continue; }
    const a = Z[i], t = k > 0 ? cl(0.5 + (z - a) / (2 * k)) : z > a ? 1 : 0; if (t <= 0) continue; Z[i] = a + (z - a) * t + k * t * (1 - t); NX[i] += (nx - NX[i]) * t; NY[i] += (ny - NY[i]) * t; NZ[i] += (nz - NZ[i]) * t; if (t > 0.5) { U[i] = TU[i]; V[i] = TV[i]; I[i] = id; } } };
  // 管子：pts [[x,y,半徑,墊高]…]。o.k 跟別的融多寬、o.id 編號（貼花紋時認是哪一塊）、o.f 圓不圓（小於 1 比較扁）、o.u 起點算第幾格長
  P.tube = function (pts, o = {}) {
    const W = this.w, H = this.h, m = this.m, sc = sqrt(abs(m[0] * m[3] - m[1] * m[2])), f = o.f == null ? 1 : o.f, zz = o.z || 0, b = [W, H, -1, -1]; let s = o.u || 0; ++tk;
    const Q = pts.map((p) => [this.X(p[0], p[1]), this.Y(p[0], p[1]), max(0.3, p[2] * sc), ((p[3] || 0) + zz) * sc]);
    for (let i = 0; i + 1 < Q.length; i++) { const [x0, y0, r0, z0] = Q[i], [x1, y1, r1, z1] = Q[i + 1], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6, l = sqrt(l2), R = max(r0, r1);
      for (let y = max(0, floor(min(y0, y1) - R)), yn = min(H - 1, ceil(max(y0, y1) + R)); y <= yn; y++) { const Y = y + 0.5, o = max(0, min(y0, y1) - Y, Y - max(y0, y1)), hw = sqrt(max(0, R * R - o * o)) + 1;   // 這一列只看這一節碰得到的那幾格
        for (let x = max(0, floor(min(x0, x1) - hw)), xn = min(W - 1, ceil(max(x0, x1) + hw)); x <= xn; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0, t = cl((px * dx + py * dy) / l2), r = r0 + (r1 - r0) * t, ex = px - dx * t, ey = py - dy * t, d2 = ex * ex + ey * ey; if (d2 > r * r) continue;
        const k = y * W + x, h = sqrt(r * r - d2) * f + z0 + (z1 - z0) * t; if (TS[k] === tk && TZ[k] >= h) continue; TS[k] = tk; TZ[k] = h; TX[k] = ex / r; TY[k] = ey / r; TU[k] = s + l * t / sc; TV[k] = (dx * ey - dy * ex < 0 ? -1 : 1) * sqrt(d2) / r; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } }
      s += l / sc; }
    if (b[2] >= 0) merge(this, b, (o.k == null ? this.fk : o.k) * sc, o.id || 0, f); return this;
  };
  // 橢圓的一團。v 是上下（−1 上、1 下）、u 是左右，都照橢圓自己的方向
  P.ball = function (cx, cy, rx, ry, a = 0, o = {}) {
    const W = this.w, H = this.h, m = this.m, sc = sqrt(abs(m[0] * m[3] - m[1] * m[2])), f = o.f == null ? 1 : o.f, X = this.X(cx, cy), Y = this.Y(cx, cy), ang = a + Math.atan2(m[1], m[0]), c = Math.cos(ang), s = Math.sin(ang), A2 = rx * sc, B2 = ry * sc, R = max(A2, B2), rz = min(A2, B2) * f, z = (o.z || 0) * sc, b = [W, H, -1, -1]; ++tk;
    for (let y = max(0, floor(Y - R)); y <= min(H - 1, ceil(Y + R)); y++) for (let x = max(0, floor(X - R)); x <= min(W - 1, ceil(X + R)); x++) { const ex = x + 0.5 - X, ey = y + 0.5 - Y, p = (ex * c + ey * s) / A2, q = (ey * c - ex * s) / B2, d = p * p + q * q; if (d > 1) continue; const k = y * W + x; TS[k] = tk; TZ[k] = z + sqrt(1 - d) * rz; TX[k] = p * c - q * s; TY[k] = p * s + q * c; TU[k] = p; TV[k] = q; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
    if (b[2] >= 0) merge(this, b, (o.k == null ? this.fk : o.k) * sc, o.id || 0, f); return this;
  };
  // 一片有厚度的形狀（頭、耳朵、石板）：照輪廓，離邊 R 以內往外斜，中間是平的。o.sharp 斜面是平的（石頭、晶體），不然是圓的
  //  一列一列算：先找這一列哪幾段在裡面，離邊的距離只量這一列碰得到的那幾條邊
  const EN = 256, AX = new Float64Array(EN), AY = new Float64Array(EN), DX = new Float64Array(EN), DY = new Float64Array(EN), L2 = new Float64Array(EN), XS = [], EL = new Uint8Array(EN);
  P.slab = function (pts, R, hgt, o = {}) {
    const W = this.w, H = this.h, m = this.m, sc = sqrt(abs(m[0] * m[3] - m[1] * m[2])), n = min(EN, pts.length), z = (o.z || 0) * sc, RR = R * sc, R2 = RR * RR, hh = hgt * sc, sharp = !!o.sharp, b = [W, H, -1, -1]; ++tk; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n; i++) { const p = pts[i], x = AX[i] = this.X(p[0], p[1]), y = AY[i] = this.Y(p[0], p[1]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (let i = 0; i < n; i++) { const j = i ? i - 1 : n - 1, dx = DX[i] = AX[i] - AX[j], dy = DY[i] = AY[i] - AY[j]; L2[i] = dx * dx + dy * dy || 1e-6; }
    const xa = max(0, floor(x0)), xb = min(W - 1, ceil(x1)), vh = max(1, y1 - y0);
    for (let y = max(0, floor(y0)), yn = min(H - 1, ceil(y1)); y <= yn; y++) { const Y = y + 0.5; let c = 0, e = 0;
      for (let i = 0; i < n; i++) { const j = i ? i - 1 : n - 1, ay = AY[j], cy = AY[i]; if ((ay > Y) !== (cy > Y)) XS[c++] = DX[i] * (Y - ay) / (cy - ay) + AX[j]; if ((ay < cy ? ay : cy) - RR <= Y && (ay > cy ? ay : cy) + RR >= Y) EL[e++] = i; }
      for (let i = 1; i < c; i++) { const v = XS[i]; let j = i - 1; while (j >= 0 && XS[j] > v) { XS[j + 1] = XS[j]; j--; } XS[j + 1] = v; }
      for (let k = 0; k + 1 < c; k += 2) { const from = max(xa, ceil(XS[k] - 0.5)), to = XS[k + 1] - 0.5; for (let x = from; x < to && x <= xb; x++) { const X = x + 0.5, p = y * W + x; let best = R2, bx = 0, by = 0, hit = false;
        for (let q = 0; q < e; q++) { const i = EL[q], j = i ? i - 1 : n - 1, px = X - AX[j], py = Y - AY[j], dx = DX[i], dy = DY[i]; let t = (px * dx + py * dy) / L2[i]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, d = ex * ex + ey * ey; if (d < best) { best = d; bx = ex; by = ey; hit = true; } }
        const d = hit ? sqrt(best) : RR, q = hit ? d / RR : 1, f = sharp ? (q < 1 ? 0.72 : 0) : 1 - q; TS[p] = tk; TZ[p] = z + hh * (sharp ? q : sqrt(1 - f * f)); TX[p] = hit && d ? -bx / d * f : 0; TY[p] = hit && d ? -by / d * f : 0; TU[p] = (X - x0) / sc; TV[p] = (Y - y0) / vh * 2 - 1; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; } } }
    if (b[2] >= 0) merge(this, b, (o.k == null ? this.fk : o.k) * sc, o.id || 0, 1); return this;
  };
  // 石頭的鑿面：把身體切成一塊一塊的平面，同一塊只有一個朝向，所以亮暗是一片一片的，不是圓滑的。cut：一塊多寬、多高；uv：照管子自己的方向切（給它半徑），手臂動的時候鑿痕才會跟著走
  const FN = 32768, FX = new Float32Array(FN), FY = new Float32Array(FN), FM = new Uint32Array(FN), QX = new Float32Array(FN), QY = new Float32Array(FN), QZ = new Float32Array(FN);
  const facet = (K, o, B) => { const W = K.w, m = K.m, D = m[0] * m[3] - m[1] * m[2] || 1e-6, [sx, sy] = [].concat(o.cut, o.cut), tilt = o.tilt == null ? 0.3 : o.tilt, sd = o.seed || 1, used = [];
    // 每一小格裡放一個點，離哪個點最近就是哪一塊
    const seed = (p, q, n) => { const k = n << 12 | (q & 63) << 6 | (p & 63); if (FM[k] !== mk) { const s = sd + n * 17; FM[k] = mk; FX[k] = p + 0.12 + 0.76 * hash(p, q, s); FY[k] = q + 0.12 + 0.76 * hash(p, q, s + 5); QX[k] = QY[k] = QZ[k] = 0; used.push(k); } return k; };
    for (let y = B[1]; y <= B[3]; y++) for (let x = B[0]; x <= B[2]; x++) { const i = y * W + x; if (S[i] !== mk) continue; const a = x + 0.5 - m[4], b = y + 0.5 - m[5], u = (o.uv ? U[i] : (a * m[3] - b * m[2]) / D) / sx, v = (o.uv ? V[i] * o.uv : (b * m[0] - a * m[1]) / D) / sy, n = I[i] & 7, p0 = floor(u), q0 = floor(v); let best = 1e9, c = 0;
      for (let q = q0 - 1; q <= q0 + 1; q++) for (let p = p0 - 1; p <= p0 + 1; p++) { const k = seed(p, q, n), e = u - FX[k], f = v - FY[k], d = e * e + f * f; if (d < best) { best = d; c = k; } }
      FC[i] = c; QX[c] += NX[i]; QY[c] += NY[i]; QZ[c] += NZ[i]; }
    for (const k of used) { const l = hypot(QX[k], QY[k], QZ[k]) || 1; QX[k] = QX[k] / l + (hash(k, 1, sd) - 0.5) * 2 * tilt; QY[k] = QY[k] / l + (hash(k, 2, sd) - 0.5) * 2 * tilt; QZ[k] = max(0.15, QZ[k] / l); }
    for (let y = B[1]; y <= B[3]; y++) for (let x = B[0]; x <= B[2]; x++) { const i = y * W + x; if (S[i] !== mk) continue; const k = FC[i]; NX[i] = QX[k]; NY[i] = QY[k]; NZ[i] = QZ[k]; } };
  // 鑿面的邊：亮的那一塊左上角多一道光，幾條接縫裂開
  const seam = (i, W, o) => { const a = FC[i], b = S[i - 1] === mk ? FC[i - 1] : a, c = S[i - W] === mk ? FC[i - W] : a; if (a === b && a === c) return 0; const e = a === b ? c : b; return hash(min(a, e), max(a, e), 3) < (o.crack == null ? 0.16 : o.crack) ? -0.62 : hash(min(a, e), max(a, e), 4) < 0.5 ? 0.14 : 0; };
  // o：th 分階的界線、amb 整體亮一點（正）暗一點（負）、k 融在一起的範圍、mat(u,v,編號,x,y,亮度) 這一格換成哪個色階、tex(u,v,編號,x,y,亮度) 亮度加減多少（大於 16 是直接指定顏色）、
  //    rim [色階, x, y, 界線, 第幾階] 另一邊來的光（岩漿從下面照上來）、spec 反光的界線、cut 石頭的鑿面（tilt 每塊歪多少、crack 幾成的接縫裂開、vein(x, y) 裂縫裡的岩漿第幾階亮，0 是沒有）、shade 上面的東西在下面投影（預設開）；其他跟 part 一樣
  P.form = function (name, o, fn) {
    const W = this.w, H = this.h; need(W * H); ++mk; this.fb = [W, H, -1, -1]; this.fk = o.k == null ? 2 : o.k; fn(this); const B = this.fb; if (B[2] < 0) return this; if (o.cut) facet(this, o, B);
    const T = o.th || [-0.22, 0.2, 0.62, 0.88], amb = o.amb || 0, spec = o.spec || 9, ids = this.id, base = ids[name] * 16, rim = o.rim && { c: ids[o.rim[0]] * 16, x: o.rim[1], y: o.rim[2], th: o.rim[3], n: o.rim[4] || 3 }, me = mk, sh = o.shade === false ? 0 : o.shade || 0.32;
    return this.part(name, Object.assign({ soft: true }, o), () => {
      for (let y = B[1]; y <= B[3]; y++) for (let x = B[0]; x <= B[2]; x++) { const i = y * W + x; if (S[i] !== me) continue; const nx = NX[i], ny = NY[i], nz = NZ[i], L = sqrt(nx * nx + ny * ny + nz * nz) || 1; let l = (nx * LX + ny * LY + nz * LZ) / L + amb;
        if (sh) { const z = Z[i]; for (let s = 0; s < 4; s++) { const a = x - SX[s], b = y - SY[s]; if (a < 0 || b < 0) break; const j = b * W + a; if (S[j] === me && Z[j] - z > SZ[s]) { l -= sh; break; } } }
        if (o.cut) { const e = seam(i, W, o), n = o.vein && e < -0.5 ? o.vein(x, y) : 0; if (n) { this.put(x, y, ids.lava * 16 + n); continue; } l += e; } let r = base, g = 0; if (o.mat) { const q = o.mat(U[i], V[i], I[i], x, y, l); if (q) r = typeof q === 'number' ? q : ids[q] * 16; } if (o.tex) { g = o.tex(U[i], V[i], I[i], x, y, l, nx / L, ny / L) || 0; if (g >= 16) { this.put(x, y, g); continue; } l += g; }
        if (rim) { const q = (nx * rim.x + ny * rim.y) / L; if (q > rim.th) { this.put(x, y, rim.c + (q > rim.th + 0.16 ? rim.n + 1 : rim.n)); continue; } }
        this.put(x, y, r + (l > spec ? 6 : l < T[0] ? 1 : l < T[1] ? 2 : l < T[2] ? 3 : l < T[3] ? 4 : 5)); }
      this.tidy();
    });
  };
  // 把落單的一格併進旁邊的顏色，亮暗才會是一塊一塊乾淨的
  P.tidy = function () { const W = this.w, B = this.b; for (let y = B[1] + 1; y < B[3]; y++) for (let [x, xn] = this.span(y); x <= xn; x++) { const v = this.lay(x, y); if (!v || this.flat[v >> 4]) continue; const a = this.lay(x, y - 1), b = this.lay(x - 1, y), c = this.lay(x, y + 1), d = this.lay(x + 1, y); if (a === v || b === v || c === v || d === v) continue; const e = a === b || a === c || a === d ? a : b === c || b === d ? b : c === d ? c : 0; if (e && e >> 4 === v >> 4) this.put(x, y, e); } return this; };
})();
// 一條曲線上的點：u 0～1 走到幾成，回傳 [x, y, 半徑, 方向]
Ink248.along = (P, u) => { const f = Math.max(0, Math.min(1, u)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i, a = P[i], b = P[i + 1], m = Ink248.mix; return [m(a[0], b[0], t), m(a[1], b[1], t), m(a[2] || 0, b[2] || 0, t), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
// 鱗片：u 沿著身體、w 橫的（都用格數），s 一片多寬。一片疊著一片，圓的那一邊朝 u 小的方向。回傳亮度加減多少（邊緣是負的）
Ink248.scales = (u, w, s, k = 0.2) => { const d = s * 0.5, R = s * 0.6; for (let i = Math.floor((u + R) / d); i * d > u - R; i--) { const o = (i & 1) * 0.5, x = u - i * d, y = w - (Math.round(w / s - o) + o) * s, D = Math.sqrt(x * x + y * y); if (D < R) return D > R - 0.95 ? -k : x < -R * 0.1 && y < 0 ? k * 0.6 : 0; } return 0; };
// 山石的皴紋：一道一道斜斜的短刻痕，長短不一，旁邊帶一點亮邊。u、y 都用格數（從石頭自己的左上角量起，石頭動的時候紋路才會跟著走），s 一道隔多寬。回傳亮度加減多少
Ink248.cun = (u, y, s = 7, sd = 1) => { const { hash } = Ink248, c = Math.floor(u / s), Y = y + hash(c, 1, sd) * s * 2, h = s * 2, r = Math.floor(Y / h), n = hash(c, r, sd + 3); if (n < 0.45) return 0; const t = Y - r * h, d = u - (c + 0.2 + n * 0.4) * s - (t - h / 2) * (n > 0.72 ? 0.34 : -0.2); return t > h * (0.3 + n * 0.5) ? 0 : d > -0.5 && d <= 0.5 ? -0.36 : d > 0.5 && d <= 1.5 ? 0.15 : 0; };
// 一綹飄著的毛（鬃、鬚、火）：從 (x,y) 往角度 a 長出去，len 多長、r 最粗幾格、bend 整條再轉多少、ph 現在飄到哪。根亮尾暗，靠下的那一側暗一階
Ink248.lock = (L, x, y, a, len, r, bend, ph, c = [5, 4, 3, 2], sway = 0.3) => {
  const { chain, TW } = Ink248, n = 10, P = chain(x, y, a, n, len / n, (u) => bend / n + sway * Math.cos(TW * (ph - u * 0.9)) * (0.25 + u) * 0.5).map(([X, Y], i) => { const u = i / n; return [X, Y, Math.max(0.3, r * Math.pow(1 - u, 0.8) * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.5 + 0.18))))]; });
  L.limb(P, (t, d) => { const k = t < 0.26 ? c[0] : t < 0.54 ? c[1] : t < 0.8 ? c[2] : c[3]; return Math.max(1, d > 0.35 ? k - 1 : k); }); return P;
};
// ---------- 每一格擺成什麼樣子、畫好以後變成圖 ----------
Object.assign(Ink248, {
  PAD: 13,   // 四邊留白（以 24 格為準），跟舊的圖一樣，位置才對得上
  // 這一格的動作：t 待機循環走到幾成、W 蓄力、A 出手、H 受傷、D 倒下（都是 0～1），其他是 Move191 算的關節角度
  pose(d, pose, fr) {
    const R = d.rig, M = Move191, n = fr >= 200 ? fr - 200 : 0, q = { t: 0, W: 0, A: 0, H: 0, D: 0, fr: n, pose };
    let c;
    if (fr >= 300) { q.dn = 1; q.alt = fr >= 330; q.shut = pose === 'hurt'; q.pose = 'idle'; q.fr = (fr - 300) % 30; q.t = q.fr / M.N.idle; c = M.idle(R, q.t); }
    else if (fr >= 100 && fr < 200) { q.t = (fr - 100) / 20; c = M.idle(R, q.t); if (pose === 'wind') { q.W = 1; c = Ink248.add2(c, M.coil(R, 1)); } }
    else if (pose === 'idle') { q.t = fr >= 200 ? n / M.N.idle : fr & 1 ? 0.25 : 0; c = M.idle(R, q.t); }
    else if (pose === 'wind') { q.t = n / 6 * 0.3; q.W = fr >= 200 ? [0.35, 0.8, 1.06, 0.95, 1.02, 1][n] : 1; c = M.coil(R, q.W); }
    else if (pose === 'atk') { q.A = fr >= 200 ? [0.15, 0.8, 1, 1, 0.8, 0.5, 0.25, 0.08, 0][n] : 1; q.W = fr >= 200 && n === 0 ? 0.6 : 0; c = M.hitOut(R, fr >= 200 ? [0.3, 1.2, 1.5, 1.3, 0.9, 0.5, 0.2, 0, -0.1][n] : 1.3); }
    else { const die = pose === 'die'; q.H = die ? 1 : fr >= 200 ? [0.8, 1, 0.8, 0.5, 0.22, 0.06][n] : 1; if (die) q.D = n / 5; c = M.recoil(R, die ? 1 - q.D * 0.5 : fr >= 200 ? [1.1, 1.5, 1, 0.5, 0.15, -0.05][n] : 1); }
    return Object.assign(c, q, { mx: c.mx || 0, my: c.my || 0, sx: c.sx || 1, sy: c.sy || 1, ln: c.ln || 0, hd: c.hd || 0, am: c.am || 0, tl: c.tl || 0, wg: c.wg || 0, lf: c.lf || 0, lb: c.lb || 0, cw: c.cw || 0, cp: c.cp || 0 });
  },
  add2(a, b) { const o = Object.assign({}, a); for (const k in b) o[k] = k === 'sx' || k === 'sy' ? (a[k] || 1) * b[k] : (a[k] || 0) + b[k]; return o; },
  // 畫一張：w 是身體那一塊有幾格寬。回傳 { px 一格一格的顏色（ABGR）, s 邊長, pad 留白 }
  // rec：拆開來用的時候才給，每畫一塊就叫一次（見 Ink.part 的最後）
  paint(id, w, pose, fr, el, form, rec) {
    const d = Ink248.D[id]; if (d.own) return d.own(w, Object.assign(Ink248.pose(d, pose, fr), { still: fr < 100 }), form);   // 自己有一套畫法的（司歲）
    const E = d.full && form === d.full.form ? d.full : d.forms && d.forms[form] || el && d.el, k = w / (E && E.w || d.w), pad = Math.max(16, Math.round(Ink248.PAD * w / 24)), s = w + pad * 2, K = new Ink248.Ink(s, s, pad, pad, k, E ? Object.assign({}, d.pal, E.pal) : d.pal), q = Ink248.pose(d, pose, fr);
    K.m0 = K.m; K.qt = q.t; K.rec = rec; q.el = !!el;   // full：圖鑑要的是全身那一張（泡在岩漿裡的首領，下半身只在這裡看得到）
    (E && E.draw || d.draw).call(d, K, q);
    if (q.D) Ink248.crumble(K, q.D);
    const px = new Uint32Array(s * s), g = K.g, C = new Uint32Array(K.cols.length * 16); K.cols.forEach((r, n) => r && r.forEach((v, i) => { C[n * 16 + i] = (255 << 24 | (v & 255) << 16 | (v & 0xff00) | v >> 16) >>> 0; }));
    const a = parseInt((E && E.aura || d.aura || '#8a90a8').slice(1), 16), rim = ((d.rim == null ? 0.3 : d.rim) * 255 << 24 | (a & 255) << 16 | (a & 0xff00) | a >> 16) >>> 0;
    // 外圈的微光：旁邊八格有東西的空格。l、m、n 是左、中、右那一直排三格有沒有東西，一格一格往右推就好
    for (let y = 0; y < s; y++) { const on = !q.D && y > 0 && y < s - 1; let l = 0, m = on ? g[(y - 1) * s] | g[y * s] | g[(y + 1) * s] : 0;
      for (let x = 0, i = y * s; x < s; x++, i++) { const n = on && x < s - 1 ? g[i + 1 - s] | g[i + 1] | g[i + 1 + s] : 0, v = g[i]; if (v) px[i] = C[v]; else if (on && x && x < s - 1 && (l | m | n)) px[i] = rim; l = m; m = n; } }
    if (K.after) K.after(px, s, pad);
    return { px, s, pad };
  },
  // 倒下：三格見方一塊一塊，從上面先不見
  crumble(K, k) { const { w, h, g } = K; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x] && Ink248.hash(Math.floor(x / 3), Math.floor(y / 3), 5) < (k - 0.12) * 1.2 - y / h * 0.3) g[y * w + x] = 0; },
});
// 戰場、圖鑑、劇情要圖的時候都走這裡：size 是舊的格數（畫面寬度的一半），異種那一次 ENEMIES[id].el86 是真的（Elite86.art）
MonArt.fine = (id, form, size, pose, frame) => {
  const d = Ink248.D[id]; if (!d || typeof document === 'undefined') return null;
  const r = Ink248.paint(id, Math.round(size * 2), pose, frame, !!(ENEMIES[id] && ENEMIES[id].el86), form), c = PX.canvas(r.s, r.s), g = c.getContext('2d'), I = g.createImageData(r.s, r.s);
  new Uint32Array(I.data.buffer).set(r.px); g.putImageData(I, 0, 0); c.pad43 = r.pad; Ink248.keep(id, r.s * r.s * 4);
  return c;
};
// ---------- 畫過的圖留多少 ----------
//  每一格畫一次就留著，下次直接拿。一隻妖物 2～5 MB，首領二三十 MB，全部都是細圖以後逛過十幾張地圖會佔好幾百 MB，手機的瀏覽器撐不住，
//  所以記下每一隻佔多少、上次什麼時候看到，超過上限就把最久沒看到的那一隻整隻丟掉，再遇到再畫
Object.assign(Ink248, {
  shelf: { cap: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 110e6 : 280e6, all: 0, of: new Map() },
  seen(id) { const o = Ink248.shelf.of.get(id); if (o) o.at = performance.now(); },   // 戰場上每一格都會叫（art-08 的 Move191.sprite）
  keep(id, n) {
    const S = Ink248.shelf, now = performance.now(); let o = S.of.get(id); if (!o) S.of.set(id, o = { n: 0, at: 0 }); o.n += n; o.at = now; S.all += n;
    while (S.all > S.cap) { let b = null, t = now - 4000; for (const [k, q] of S.of) if (k !== id && q.at < t) { t = q.at; b = k; } if (!b) return; Ink248.drop(b); }
  },
  drop(id) {
    const S = Ink248.shelf, o = S.of.get(id), mine = (k) => k.startsWith(id + ':'); if (!o) return; S.all -= o.n; S.of.delete(id);
    for (const k of [...PX.cache.keys()]) if (typeof k === 'string' && (k.startsWith('en43c:' + id + ':') || k.startsWith('el86:' + id + ':'))) PX.cache.delete(k);
    for (const T of [Move191.sheets, MonArt.loopSt]) for (const k of Object.keys(T)) if (mine(k)) delete T[k];
    for (const k of Object.keys(End249.made)) if (k.startsWith(id + '|')) delete End249.made[k];
  },
});

// ---------- 身邊飄的東西 ----------
//  首領在 Ink248.D 裡寫 fx(F, t, back)：t 是第幾秒，back 是畫在身體後面的那一次（不然是前面的那一次）。火星、光點、雪、紙、繞著身體轉的小東西都畫在這裡，
//  座標跟身體一樣（設計座標），一格就是畫面上一個像素。這些是每一格畫面直接畫的，不存圖，前後兩層加起來大約三百個點以內
//  ・F.dot(x, y, 顏色, 濃淡, 幾格見方)、F.glyph(x, y, ['字串圖'…], { 字母: 顏色 }, 濃淡, 左右翻)（正中間在 x,y）、F.line(x0, y0, x1, y1, 顏色, 濃淡)、F.ring(cx, cy, rx, ry, 顏色, 濃淡, 每幾點空一點)、F.puff(x, y, 半徑, 顏色, 濃淡) 一團煙
//  ・F.motes(幾顆, x0, x1, 從哪個高度, 到哪個高度, 多快, [顏色…], { sway 左右晃幾格, drift 往旁邊飄幾格, seed, big 每幾顆一顆大的 }) 一直往上冒（或往下掉）的點
//  ・F.fall(幾片, x0, x1, y0, y1, 多快, 左右晃幾格, (x, y, 第幾片, 翻到哪 −1～1, 濃淡) => …, seed) 雪、花瓣、羽毛、紙；F.orbit(幾個, cx, cy, rx, ry, 多快, (x, y, 第幾個, 角度, 深淺 −1 後～1 前) => …, 歪多少) 繞圈，轉到後面的自動畫在後面那一層
//  ・F.wisp(x, y, [暗, 中, 亮], 第幾個, 多大) 一小朵飄著的火；F.hash(n) 0～1、F.bob(i, 多快) −1～1
Ink248.Air = (() => {
  const TAU = Math.PI * 2, { sin, cos, max, min, floor, round, abs, hypot } = Math, hash = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  let g, ox, oy, k, t, back, base;
  const step = (a) => (a > 0.8 ? 1 : a > 0.56 ? 0.75 : a > 0.34 ? 0.5 : a > 0.14 ? 0.28 : 0);   // 淡出分四階
  const F = {
    hash, bob: (i, sp = 1.6) => sin(t * sp + i * 2.1),
    dot(x, y, c, a = 1, s = 1) { a = step(a); if (!a) return; g.globalAlpha = base * a; g.fillStyle = c; g.fillRect(floor(ox + x * k), floor(oy + y * k), s, s); },
    glyph(x, y, rows, pal, a = 1, flip = false) { a = step(a); if (!a) return; g.globalAlpha = base * a; const h = rows.length, w = rows[0].length, X = round(ox + x * k - w / 2), Y = round(oy + y * k - h / 2); for (let j = 0; j < h; j++) { const r = rows[j]; for (let i = 0; i < w;) { const q = r[flip ? w - 1 - i : i]; let n = 1; while (i + n < w && r[flip ? w - 1 - i - n : i + n] === q) n++; if (pal[q]) { g.fillStyle = pal[q]; g.fillRect(X + i, Y + j, n, 1); } i += n; } } },
    line(x0, y0, x1, y1, c, a = 1) { const n = max(1, Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * k)); for (let i = 0; i <= n; i++) F.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, a); },
    ring(cx, cy, rx, ry, c, a = 1, gap = 0) { const n = max(12, round((rx + ry) * 2.6 * k)); for (let i = 0; i < n; i++) if (!gap || i % gap) { const q = i / n * TAU; F.dot(cx + cos(q) * rx, cy + sin(q) * ry, c, a); } },
    puff(x, y, r, c, a = 1) { a = step(a); if (!a) return; g.globalAlpha = base * a; g.fillStyle = c; const R = round(r * k), X = round(ox + x * k), Y = round(oy + y * k); for (let j = -R; j <= R; j++) { const s = round(Math.sqrt(max(0, R * R + R * 0.6 - j * j))); g.fillRect(X - s, Y + j, s * 2 + 1, 1); } },
    motes(n, x0, x1, y0, y1, sp, cols, o = {}) { for (let i = 0; i < n; i++) { const s = (o.seed || 0) + i, q = t * sp * (0.7 + hash(s * 3.1) * 0.6) + hash(s), c = floor(q), u = q - c; F.dot(x0 + (x1 - x0) * hash(s * 7.7 + c * 1.9) + sin(u * 5 + s) * (o.sway == null ? 4 : o.sway) + (o.drift || 0) * u, y0 + (y1 - y0) * u, cols[i % cols.length], min(1, u * 6) * (1 - u * 0.85), o.big && i % o.big === 0 ? 2 : 1); } },
    fall(n, x0, x1, y0, y1, sp, sway, fn, seed = 0) { for (let i = 0; i < n; i++) { const s = seed + i, q = t * sp * (0.75 + hash(s * 2.3) * 0.5) + hash(s * 5.1), c = floor(q), u = q - c, w = sin(u * TAU * 1.5 + s * 2); fn(x0 + (x1 - x0) * hash(s * 7.7 + c * 1.9) + w * sway, y0 + (y1 - y0) * u, i, w, min(1, u * 8) * min(1, (1 - u) * 5)); } },
    orbit(n, cx, cy, rx, ry, sp, fn, tilt = 0) { for (let i = 0; i < n; i++) { const a = t * sp + i / n * TAU, z = sin(a); if (z <= 0 !== back) continue; const dx = cos(a) * rx, dy = z * ry; fn(cx + dx - dy * tilt, cy + dy + dx * tilt, i, a, z); } },
    wisp(x, y, [c0, c1, c2], i = 0, r = 2.4) { const s = t * 5 + i * 1.7; for (let j = 3; j > 0; j--) F.puff(x + sin(s - j * 0.9) * j * 0.7, y - j * r * 0.9, max(0.4, r * (1 - j * 0.24)), j > 1 ? c0 : c1, 0.9 - j * 0.18); F.puff(x, y, r, c0, 0.8); F.puff(x, y + 0.4, r * 0.68, c1); F.puff(x, y + 0.7, max(0.4, r * 0.34), c2); },
  };
  // g 畫布、x y 身體方框的左上角、w 身體幾格寬、b 整體濃淡
  return { F, run(id, g0, x, y, w, t0, bk, b = 1) { const d = Ink248.D[id]; if (!d || !d.fx || b <= 0) return; g = g0; ox = x; oy = y; k = w / d.w; t = t0; back = bk; base = b; g.save(); try { d.fx(F, t, back); } finally { g.restore(); g = null; } } };
})();
// ---------- 新的大小、位置放進遊戲原本的表 ----------
//  每一隻在 place 裡寫。一般妖物 { w 戰場上多寬, el 異種多寬, add 當別人的同夥時多寬, mouth 招式從哪裡出去（設計座標）, bar、elBar 血條 [往上幾格, 中心往右幾格, 多寬] }；
//  首領 { x, foot, w, top, mouth, hit, bar, noShadow, lunge, glow, ground（跟 BOSS57.T 一樣，畫面座標，w 是整個方框的寬）, root 底部固定, air 動作時會離地, at: { eyes: [[x, y], [x, y]], lamp: [x, y] } 登場演出要對準的地方 }。
//  最後一包載入完叫一次，放進 SIZE58、MFX39.mouth、BOSS57。有寫 fx 的首領，身邊飄的東西換成自己的（原本的在 art-08 的 v178bossfx，一格是 2×2）
Ink248.settle = () => {
  for (const id in Ink248.D) {
    const d = Ink248.D[id], p = d.place, T = BOSS57.T[id];
    const fx0 = T && d.fx && d.fxKeep ? BOSS57.fx[id] : null;   // fxKeep：原本那一層也留著（隕星天狗背後的裂縫）
    if (T && d.fx) BOSS57.fx[id] = (g, x, y, w, t, layer) => {
      if (fx0) fx0(g, x, y, w, t, layer);
      const r = Explore.run, a = !r || r.battle || r.encounter || r.showFoe ? 1 : U.clamp((Explore.anim.enemyDie || 0) / EX_DIE_FADE, 0, 1), shore = BOSS57.shore(id);
      if (a <= 0) return;
      g.save(); try { if (shore) { g.beginPath(); g.rect(-20, -40, 360, shore + 40); g.clip(); } Ink248.Air.run(id, g, x, y, w, t, layer === 'back', a); } finally { g.restore(); }   // 水裡的首領，水花不蓋到前面的岸上
    };
    if (!p) continue;
    if (T) {
      for (const k of ['x', 'foot', 'top', 'mouth', 'hit', 'bar', 'noShadow', 'lunge', 'glow', 'ground', 'at']) if (p[k] != null) T[k] = p[k];
      if (p.w) T.s = p.w / 2;
      for (const [k, M] of [['root', BOSS57.ROOT], ['air', BOSS57.AIR]]) if (p[k] != null) { if (p[k]) M[id] = 1; else delete M[id]; }
    } else {
      SIZE58.byId[id] = p.w || d.w; if (p.el) SIZE58.elite[id] = p.el; if (p.add) SIZE58.add[id] = p.add;
      const M = SIZE58.bar || (SIZE58.bar = {}); if (p.bar) M[id] = p.bar; if (p.elBar) M['x:' + id] = p.elBar;
      if (p.mouth) MFX39.mouth['i:' + id] = [p.mouth[0] / d.w - 0.5, p.mouth[1] / d.w - 0.5];
    }
  }
  BOSS57._c = {};
};

;
// ===== [v248mine] 後山礦坑的妖物、異種、首領 =====
// 用途：精緻怪物的第一批。一般妖物 12 隻（噬石靈鼠、晶毒蠍、熔骨礦屍另外有異種的樣子）、異種赤鱗蜥王、兩位首領熔岩石魔和燼心地龍，深層的也在裡面；蜃樓綠洲、冬眠谷的妖物還沒換
//  ・戰場上的大小：熔晶巨像單獨出場 136 格（是一尊巨像），跟在首領旁邊一起出場 82 格；晶毒蠍后是前段最大的異種，108 格。讀這三張表的是 Explore.foeW、addW
Object.assign(SIZE58.byId, { magmacolossus: 136 }); SIZE58.add = { magmacolossus: 82 }; SIZE58.elite = { scorpion: 108, magmacolossus: 142 };
// ---- 噬石靈鼠：啃石頭啃久了的大老鼠，身子瘦長、尾巴比身子還長，皮毛底下一道一道礦脈會發光 ----
//  金齒鼠王：老得眉毛鬍鬚都白了，一口金牙，身上的礦脈也是金的
Ink248.D.rat = {
  w: 52, rig: { k: 'beast', quick: 1 }, aura: '#a8c0b8', rim: 0.24,
  pal: {
    fur: ['#16121a', '#2e2830', '#4c4448', '#6e6460', '#948878', '#bcb09a', '#e8e0cc'],
    pale: ['#241c1e', '#4e403e', '#7e6c62', '#ac9a88', '#d0c0aa', '#ece2d0', '#ffffff'],
    pink: ['#2a1418', '#54282c', '#844648', '#b06c68', '#d09690', '#ecc0b6', '#ffe8e0'],
    vein: Object.assign(['#1c4a48', '#2c7a70', '#4cb8a4', '#8ae4c8', '#d0fff0', '#ffffff', '#ffffff'], { raw: 1 }),
    gem: ['#123038', '#1e5660', '#34868c', '#5cb8b4', '#98e0d4', '#d8fff4', '#ffffff'],
    tooth: ['#3a2c1c', '#7a6440', '#b89c68', '#e0cc9c', '#f6ecd0', '#ffffff', '#ffffff'],
    eye: Object.assign(['#0a0608', '#2a1410', '#8a4a14', '#f0a030', '#ffe0a0', '#ffffff', '#ffffff'], { raw: 1 }),
  },
  el: { aura: '#c080ff', pal: {
    fur: ['#120c10', '#281c1e', '#42302a', '#62483a', '#886650', '#b49070', '#e4cca4'],
    vein: Object.assign(['#5a3a08', '#94640e', '#dca024', '#ffd050', '#fff0a8', '#ffffff', '#ffffff'], { raw: 1 }),
    gem: ['#4a2c06', '#845408', '#c48a14', '#f0bc34', '#ffe070', '#fff6b8', '#ffffff'],
    tooth: ['#5a3a06', '#a06c0c', '#e0a820', '#ffd44c', '#fff0a0', '#ffffff', '#ffffff'],
  } },
  draw(K, q) {
    const { cl, sm, mix, chain, along, TW } = Ink248, { W, A, H } = q, D = Ink248.D.rat, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), br = S(2), el = q.el;
    const dx = q.mx * 2 - A * 6 + W * 3, dy = W * 2 - br * 0.2, up = A * 2 + H * 3;
    const hd = [13 + dx - A * 3, 37.4 + dy - up, 4], nk = [18.4 + dx - A * 2, 36.6 + dy - up * 0.7, 5], sh = [24 + dx, 37.4 + dy - up * 0.3, 6.1], md = [31 + dx * 0.9, 35.4 + dy, 7.4 + br * 0.25], rp = [38 + dx * 0.7, 37.6 + dy * 0.7, 7.6], tb = [44 + dx * 0.6, 42 + dy * 0.5, 3.2];
    const B = sm([nk, sh, md, rp, tb], 6), T = chain(tb[0], tb[1], 0.5 - W * 0.2, 22, 1.7, (u) => (u < 0.2 ? 0.02 : u < 0.6 ? -0.15 : 0.13) - q.tl * 0.05 + 0.08 * Math.sin(TW * (q.t * 2 - u)) * (0.2 + u)).map(([x, y], i) => { const r = mix(1.7, 0.5, i / 22); return [x, Math.min(y, 50.6 - r), r]; });
    const foot = (L, x, y, n = 3, z = 4) => { for (let i = 0; i < n; i++) L.tube([[x, y, 1, z], [x - 2.2 - (i === 1 ? 0.8 : 0), y + 0.2 + (i - 1) * 0.6, 0.55, z]], { k: 0.2, id: 1 }); };
    // 尾巴
    K.form('pink', { k: 0.5, tex: (u) => (Math.floor(u / 1.6) & 1 ? 0.14 : -0.12) }, (L) => L.tube(T));
    // 遠的兩隻腳
    K.form('pink', { amb: -0.34, k: 0.6 }, (L) => { const fx = 16 - A * 7 - q.lf * 2, fy = 49.8 - A * 3; L.tube([[21 + dx, 42 + dy, 2], [18.6 + dx * 0.5 - A * 3, 46.4 - A * 2, 1.4], [fx, fy, 0.9]]); foot(L, fx, fy, 3, 0); L.tube([[40, 46, 2], [43.6, 48.4, 1.4], [37.6, 50, 1]]); foot(L, 38 + q.lb * 2, 50, 3, 0); });
    // 身體：肚子淺、背上一撮一撮的毛
    const wisp = (from, to, n, l) => K.part('fur', { drop: 0, soft: true }, (L) => { for (let i = 0; i < n; i++) { const u = mix(from, to, i / (n - 1)), [x, y, r, a] = along(B, u), m = a - Math.PI / 2, X = x + Math.cos(m) * (r - 1), Y = y + Math.sin(m) * (r - 1), k = l * (0.8 + 0.4 * Math.sin(i * 2.3)) * (1 + W * 0.5); L.poly([[X - 1.4, Y + 0.6], [X + k * 1.1, Y - k * 0.55], [X + 1.5, Y + 0.8]], i % 3 ? 4 : 5); } });
    wisp(0.06, 0.86, 15, 2.6);
    K.form('fur', { k: 2.2, mat: (u, v, id) => (id === 0 && v > 0.56 ? 'pale' : null), tex: (u, v, id, x, y) => { const s = Math.sin(x * 0.8 + y * 2.1 + Math.sin(x * 0.35) * 2); return s > 0.9 ? 0.2 : s < -0.92 ? -0.2 : 0; } }, (L) => { L.tube(B); L.ball(24.4 + dx, 39.6 + dy, 4.6, 5, 0.3, { z: 1.6, id: 2 }); L.ball(38.6 + dx * 0.6, 41 + dy * 0.6, 6.4, 6.4, -0.3, { z: 2, id: 2 }); });
    // 礦脈：幾條細細的光，從肩膀繞到屁股，一明一滅往後走
    const lit = W > 0.4 || A > 0.2 ? 4 : 3, side = (u, w) => { const [x, y, r, a] = along(B, u), n = a + Math.PI / 2; return [x + Math.cos(n) * r * w, y + Math.sin(n) * r * w]; };
    K.part('vein', { out: false, drop: 0 }, (L) => { for (const [f, t, a, b, o] of [[0.16, 0.5, -0.5, -0.1, 0], [0.42, 0.84, -0.62, 0.1, 0.35], [0.2, 0.4, -0.05, 0.3, 0.6]]) { const P = []; for (let i = 0; i <= 10; i++) { const k = i / 10; P.push(side(mix(f, t, k), mix(a, b, k) + Math.sin(k * 7 + o * 9) * 0.1)); } L.line(P, (i) => { const g = (i / 10 - q.t * 2 + o + 9) % 1; return g < 0.2 ? lit + 1 : g < 0.5 ? lit : lit - 1; }); } });
    // 肩膀後面冒出來的兩三根小晶石
    K.part('gem', { drop: 1, soft: 2 }, (L) => { for (const [u, h, w, a] of [[0.3, 4.4, 2.2, 0.1], [0.38, 7, 2.6, 0.34], [0.46, 5, 2.2, 0.62], ...(el ? [[0.56, 6, 2.4, 0.5], [0.66, 4, 2, 0.7]] : [])]) { const [x, y] = side(u, -0.86); L.rot(x, y, a, () => L.shard(x, y + 1, h, w, 3)); } });
    // 近的兩隻腳：前腳細細的，後腳掌長長的貼著地
    K.form('fur', { k: 0.8, amb: 0.04 }, (L) => L.tube([[24 + dx, 42.4 + dy, 2.7], [22 + dx * 0.6 - A * 2, 46, 1.9], [20.6 - A * 5 - q.lf * 1.4 + dx * 0.2, 48.4 - A * 3, 1.3]]));
    K.form('pink', { k: 0.5 }, (L) => { const fx = 19.6 - A * 7 - q.lf * 2, fy = 50 - A * 4.4; L.tube([[20.4 - A * 5 - q.lf * 1.4 + dx * 0.2, 48.6 - A * 3, 1.1], [fx, fy, 0.9]]); foot(L, fx, fy); L.tube([[40.6, 47.4, 1.9], [41.6, 49.6, 1.4], [35.6 + q.lb * 2, 50.4, 1.1]]); foot(L, 35.6 + q.lb * 2, 50.4); });
    K.at(hd[0] + 1, hd[1] + 0.2, 0.06 + q.hd * 0.6 + W * 0.2 - A * 0.14 + H * 0.24 + (q.pose === 'idle' ? Math.max(0, S(2, 0.1)) * 0.05 : 0), () => D.head(K, q, cl(A * 1.1 + H * 0.3), S, el));
  },
  // 頭：尖尖的，耳朵薄薄一片，眼睛又黑又亮
  head(K, q, open, S, el) {
    const ear = (x, y, a, t) => K.at(x, y, a, () => { K.part('fur', { soft: true, drop: 1, tone: t }, (L) => L.ell(0, -3, 3.1, 3.8, 3)); K.part('pink', { drop: 0, out: false, tone: t }, (L) => L.ell(-0.3, -2.7, 2.1, 2.8, (s, v) => (v > 0.3 ? 1 : s > 0.2 ? 3 : 2))); });
    ear(0.4, -3.2, -0.34 + S(2, 0.3) * 0.05, -1);
    if (open > 0.1) K.part('pink', { drop: 0, out: false }, (L) => L.poly([[-2, 1.6], [-8.6, 1.4], [-6.4, 2 + open * 3.4], [-1.6, 3]], 1));
    K.form('pale', { k: 0.8 }, (L) => L.rot(-1, 1.6, -open * 0.5, () => L.tube([[0, 2, 2], [-3.6, 2.7, 1.4], [-6.8, 2.4, 0.8]])));
    K.form('fur', { k: 1.4, mat: (u, v, id, x, y) => (id === 0 && v < -0.5 && u > 3 ? 'pale' : null), tex: (u, v, id, x, y) => (Math.sin(x * 1.1 + y * 1.9) > 0.9 ? 0.18 : 0) }, (L) => { L.tube([[1.6, -0.2, 4.1], [-2, -0.3, 3.7], [-5.6, 0.5, 2.4], [-8.8, 1, 1.4], [-10, 1.2, 1]]); L.ball(-1.6, 1, 2.8, 2.2, 0, { z: 1.6, id: 1 }); });
    K.part('pink', { drop: 0, soft: 2 }, (L) => L.ell(-10, 0.8, 1.1, 1, 4));
    K.part('tooth', { drop: 0, soft: 2 }, (L) => { const n = el ? 3.4 : 2.2; L.poly([[-8.4, 2], [-6.8, 2], [-7, 2 + n], [-8, 2 + n]], (u) => (u < -7.6 ? 5 : 3)); });
    ear(3.4, -2.6, 0.24 + S(2, 0.5) * 0.06, 0);
    K.part('eye', { drop: 0, out: false }, (L) => { if (q.H > 0.4 || (q.pose === 'idle' && q.t > 0.6 && q.t < 0.66)) L.stamp(-3, -1, ['ooo'], { o: 0 }); else L.stamp(-3, -1, ['ow ', 'oyo', ' o '], { o: 0, w: 5, y: 2 }); });
    // 鬍鬚（鼠王還有兩道白眉毛）
    K.part('pale', { drop: 0, out: false }, (L) => { const w = S(2, 0.2) * 0.8; for (const [x, y] of [[-13.6, -1 + w], [-14, 2.4 + w * 0.6], [-11.4, 5.4 + w * 0.4]]) L.line([[-7.8, 1.2], [(-7.8 + x) / 2, (1.2 + y) / 2 - 0.5], [x, y]], el ? 5 : 4); if (el) for (const [x0, l, d] of [[-4.4, 7, 0], [-3, 9, 0.3]]) { const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6; P.push([x0 + u * l, -3.4 - Math.sin(u * 2.2) * 1.6 + u * u * 4 + S(1, d - u * 0.4) * u]); } L.line(P, (i) => (i < 4 ? 6 : 5)); } });
  },
};
// ---- 幽翼血蝠：倒掛在坑道頂的老蝙蝠。身子小小一團，翅膀又寬又薄，透著暗紅的光，邊緣散成一絲一絲的霧 ----
Ink248.D.bat = {
  w: 56, rig: { k: 'bird' }, aura: '#b07890', fly: 1, rim: 0.2,
  pal: {
    fur: ['#100c16', '#241c2e', '#3c3048', '#584864', '#7a6886', '#a494ac', '#d8cedc'],
    web: ['#120810', '#24101e', '#3a1a2c', '#56243a', '#7c3048', '#aa4a58', '#e09c98'],
    bone: ['#1a1018', '#3a2634', '#604454', '#8a6878', '#b4949c', '#d8c0c0', '#f8ecec'],
    eye: Object.assign(['#14040a', '#5a0c14', '#b41c20', '#f04830', '#ffa070', '#ffe8d0', '#ffffff'], { raw: 1 }),
    mist: Object.assign(['#1c0e1c', '#341828', '#542438', '#783448', '#a04c5c', '#c87880', '#f0b8b4'], { raw: 1 }),
  },
  draw(K, q) {
    const { sm, mix, lock, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle';
    const dx = q.mx * 2 - A * 6 + W * 3, dy = q.my * 1.6 - W * 3 + A * 5 + (idle ? S(2, 0.25) * 1.6 : 0), cx = 28 + dx, cy = 27 + dy, fl = idle ? S(2) : W ? 0.9 : A ? -0.9 + (1 - A) : -0.3, lag = idle ? S(2, -0.14) : fl, ft = idle ? q.t : q.fr * 0.09;
    // 一邊的翅膀：f 1 右、−1 左；翅膀根、腕、四根指尖、收在腳邊
    const wing = (f, tone, z) => {
      const X = (x) => cx + f * x * z, R = [X(3.4), cy - 2.4], E = [X(10), cy - 6 - fl * 5], C = [X(17.5), cy - 12 - fl * 8.6], T = [[X(31 - Math.abs(lag) * 1.6), cy - 15.4 - lag * 12], [X(30.6), cy - 2 - lag * 11], [X(24), cy + 8.6 - lag * 7], [X(13.6), cy + 11.6 - lag * 2.6]], B = [X(3), cy + 7.4];
      // 翅膜：指骨跟指骨中間往裡凹；靠外面薄，透出後面的光
      const arc = (a, b, k) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, tx = mix(mx, C[0], k), ty = mix(my, C[1], k), o = []; for (let i = 1; i < 6; i++) { const u = i / 6, v = 1 - u; o.push([v * v * a[0] + 2 * u * v * tx + u * u * b[0], v * v * a[1] + 2 * u * v * ty + u * u * b[1]]); } return o; };
      const P = [R, E, C, T[0], ...arc(T[0], T[1], 0.44), T[1], ...arc(T[1], T[2], 0.44), T[2], ...arc(T[2], T[3], 0.42), T[3], ...arc(T[3], B, 0.3), B];
      K.part('mist', { drop: 0, out: false }, (L) => { for (let i = 0; i < 4; i++) { const [x, y] = T[i], a = Math.atan2(y - C[1], x - C[0]); lock(L, x - Math.cos(a) * 2, y - Math.sin(a) * 2, a + f * 0.3, 7 + i % 2 * 2, 1.3, f * 0.9, ft * 2 + i * 0.23, [3, 2, 2, 1], 0.5); } });
      K.part('web', { soft: true, drop: 0, tone }, (L) => { L.poly(P, (u, v, x, y) => { const d = Math.hypot(u - C[0], v - C[1]) / (26 * z), r = Math.hypot(u - R[0], v - R[1]) / (26 * z); let k = d < 0.24 ? 2 : d < 0.5 ? 3 : d < 0.78 ? 4 : 5; if (r < 0.3) k -= 1; return k > 3 && ((x + y) & 1) && d > 0.66 ? k - 1 : k; }); });
      K.part('bone', { drop: 0, out: false, tone: tone - (f < 0 ? 0 : 0) }, (L) => { for (let i = 0; i < 4; i++) { const t = T[i], m = [(C[0] + t[0]) / 2 + f * (i < 2 ? 0.4 : 1.4), (C[1] + t[1]) / 2 - 1]; L.line(sm([C, m, t], 4), (j) => (j < 4 ? 4 : 3)); } L.limb([[...R, 1.4], [...E, 1.1], [...C, 1]], (t, d) => (d * f < 0 ? 4 : 3)); L.line([C, [C[0] - f * 1, C[1] - 3]], 5); });
    };
    wing(1, 0, 0.94); wing(-1, 0, 1);
    K.mov(cx, cy, () => K.rot(0, 0, q.ln * 0.5 - A * 0.2, () => {
      // 收著的兩隻小腳
      K.part('bone', { drop: 0, soft: 2 }, (L) => { for (const x of [-2, 2]) { L.limb([[x, 8, 0.9], [x + 0.3, 11.4 + S(2, 0.4) * 0.4, 0.7]], 3); L.line([[x - 0.8, 12.6], [x + 1.4, 12.6]], 4); } });
      // 身子：胸口一圈蓬毛
      K.form('fur', { k: 2, tex: (u, v, id, x, y) => { const s = Math.sin(x * 1.5 + Math.sin(y * 0.9) * 1.4); return s > 0.86 ? 0.2 : s < -0.9 ? -0.18 : 0; } }, (L) => L.tube([[0, -2, 4.6], [0, 2.4, 4.9], [0.2, 6.4, 3.4], [0.2, 9, 1.8]]));
      K.part('fur', { drop: 0, soft: 2 }, (L) => { for (const [x, a, l] of [[-3.4, 2, 5], [-1.4, 1.75, 6.4], [1, 1.45, 6.4], [3.2, 1.1, 5]]) lock(L, x, -0.6, a, l, 1.7, 0, ft * 2 + x * 0.1, [5, 4, 3, 2], 0.2); });
      // 頭：大耳朵、尖臉，眼睛兩點暗紅
      K.at(-0.9 + q.hd * -1, -5.2 + A * 1, -0.2 + q.hd * 0.4, () => {   // 頭往左下歪一點，看著隊伍
        for (const f of [1, -1]) { K.part('fur', { soft: true, drop: 0 }, (L) => L.blob([[f * 0.8, -1.6], [f * 1.8, -6], [f * 5 + S(2, 0.2) * 0.4, -10.6], [f * 5.2, -5], [f * 3.8, -0.8]], (u) => (u * f > 3.6 ? 3 : 4), 4)); K.part('web', { drop: 0, out: false }, (L) => L.poly([[f * 2, -2], [f * 2.6, -5.6], [f * 4.3, -8.4], [f * 4.2, -4.6], [f * 3.2, -1.8]], 3)); }
        K.form('fur', { k: 1.2 }, (L) => { L.ball(0, 0, 3.9, 3.7, 0); L.ball(-1.3, 2, 2.1, 1.8, 0, { z: 2 }); });
        K.part('bone', { drop: 0, out: false }, (L) => { L.dot(-1.9, 1.4, 1); L.dot(-0.7, 1.4, 1); if (A > 0.3) { L.poly([[-2.7, 2.6], [0.1, 2.6], [-1.3, 5]], 1); L.dot(-2.3, 3.4, 6); L.dot(-0.5, 3.4, 6); } else L.line([[-2.3, 3], [-0.3, 3]], 1); });
        K.part('eye', { drop: 0, out: false }, (L) => { if (H > 0.4 || (idle && q.t > 0.44 && q.t < 0.5)) { L.line([[-3.2, -0.2], [-2.2, -0.2]], 0); L.line([[0.4, -0.2], [1.4, -0.2]], 0); } else for (const x of [-3.2, 0.5]) { L.dot(x, 0, 4); L.dot(x + 0.9, 0, 3); } });
      });
    }));
  },
};
// ---- 玄甲石蠱：礦坑裡養出來的大甲蟲。背殼硬得像黑石頭，殼上天生一圈一圈的蠱紋，頭上一支往上彎的長角 ----
Ink248.D.beetle = {
  w: 56, rig: { k: 'crawl' }, aura: '#d8b868', rim: 0.24,
  pal: {
    shell: ['#07090f', '#111722', '#1e293a', '#304256', '#4e667a', '#86a2ae', '#dcf0ee'],
    leg: ['#0a0a10', '#1a1a22', '#2e2e38', '#484a54', '#6c7078', '#9aa0a4', '#d4dada'],
    rune: Object.assign(['#4a3208', '#7a5410', '#b88420', '#ecbc40', '#ffe894', '#fffbe0', '#ffffff'], { raw: 1 }),
    wing: Object.assign(['#2a2018', '#4a3a28', '#6e5838', '#94794c', '#b89c68', '#e0cc98', '#fff4d0'], { raw: 1 }),
    eye: Object.assign(['#0a0806', '#5a2c08', '#c87818', '#ffc040', '#fff0b0', '#ffffff', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    const { cl, sm, mix, knee, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), br = S(2), lit = cl(0.3 + 0.3 * S(1) + W * 0.7 + A * 0.5);
    const dx = q.mx * 1.8 - A * 6 + W * 3, dy = br * -0.3 + W * 1.6 - A * 1.6, tilt = -W * 0.07 + A * 0.12 - H * 0.1;
    // 腳：細細的，一節一節，末端有小鉤
    const leg = (x0, y0, x1, y1, s, amb, l1 = 6.6, l2 = 9.4) => { x1 += dx * 0.6; const k = knee(x0, y0, x1, y1, l1, l2, s), d = s > 0 ? -1 : 1; K.form('leg', { amb, k: 0.5, th: [-0.1, 0.3, 0.62, 0.84] }, (L) => { L.tube([[x0, y0, 1.5], [k[0], k[1], 1.25]]); L.tube([[k[0], k[1], 1], [x1, y1, 0.65]]); }); K.part('leg', { drop: 0, out: false, tone: amb < -0.1 ? -1 : 0 }, (L) => { const mx = mix(k[0], x1, 0.55), my = mix(k[1], y1, 0.55); L.line([[mx, my], [mx + d * 1.6, my - 0.8]], 4); L.line([[x1, y1], [x1 + d * 1.4, y1 + 0.9], [x1 + d * 2.6, y1 + 0.9]], 3); }); };
    const g = 54.6, st = (i) => q[i & 1 ? 'lf' : 'lb'] * 2, bx = (x, y) => [x + dx, y + dy];
    leg(...bx(18, 44), 9.6 - A * 4 + st(0), g - 2, 1, -0.34); leg(...bx(28, 45), 20.6 + st(1), g - 2, 1, -0.34); leg(...bx(38, 44), 46 + st(0), g - 2, -1, -0.34);
    K.mov(dx, dy, () => K.rot(30, 50, tilt, () => {
      // 後翅露出來的一小截，出手時展開
      const op = cl(A * 1.1 + W * 0.5); if (op > 0.2) for (const [o, d] of [[0.16, 1], [0, 0]]) K.part('wing', { drop: 0, soft: 2, tone: -d }, (L) => L.rot(34, 29, -op * (0.5 + o), () => { L.blob([[32, 29], [42, 23.4], [54, 22.4], [60, 26], [54, 31], [42, 32]], (u, v) => (v < 25 - (u - 46) * (u - 46) * 0.004 ? 4 : u > 50 ? 3 : 2), 4); for (const [x, y] of [[59, 25.4], [56, 28.6], [49, 31]]) L.line([[33, 28.8], [44, 26.4 + (y - 25) * 0.34], [x, y]], 5, true); }));
      // 背殼：一個圓頂，中間一道縫，蠱紋是一圈一圈繞進去的細線
      K.form('shell', { k: 1.4, spec: 1.02, th: [-0.14, 0.26, 0.62, 0.86], tex: (u, v, id, x, y, l) => {
        if (id !== 1) return 0; const a = Math.atan2(v + 0.14, u + 0.06), r = Math.hypot(u + 0.06, (v + 0.14) * 1.1), s = r * 3.1 - a / TW + 0.1 * Math.sin(a * 3), f = s - Math.floor(s);
        if (r < 0.74 && r > 0.1 && f < 0.17 && l > -0.1) return K.c('rune', cl(Math.round(1 + lit * 2.4 + (Math.sin(r * 9 - q.t * TW * 2) > 0.5 ? 1 : 0)), 1, 5)); if (Math.abs(r - 0.88) < 0.035) return -0.3; return 0;
      } }, (L) => { L.ball(34.4, 36.6, 15.4, 11.6, 0.12, { id: 1 }); L.ball(45, 41, 5.4, 5.6, 0.2, { id: 2 }); });
      K.part('rune', { drop: 0, out: false }, (L) => L.line(sm([[22.4, 28], [20.6, 34], [20.6, 40], [23, 46]], 4), 1 + Math.round(lit * 2)));
      // 前胸：一塊小一點的圓甲
      K.form('shell', { k: 1.4, spec: 1.02, th: [-0.14, 0.26, 0.62, 0.86], tex: (u, v, id) => (id === 1 && Math.abs(Math.hypot(u, v) - 0.84) < 0.05 ? -0.3 : 0) }, (L) => { L.ball(17.6, 38.4, 6.6, 8, 0.16, { id: 1 }); });
      K.form('shell', { k: 0.6, th: [-0.14, 0.2, 0.56, 0.82] }, (L) => L.tube(sm([[15, 32.4, 1.9], [11.4, 28.4, 1.4], [10.4, 24, 1], [11.6, 20.6, 0.5]], 4)));
    }));
    // 頭和長角：出手時由下往上挑
    K.at(11.4 + dx, 42.4 + dy + W * 1.6 - A * 1.4, tilt + q.hd * 0.4 - W * 0.24 + A * 0.5 + S(1, 0.2) * 0.02, () => {
      K.part('leg', { drop: 0, soft: 2 }, (L) => { const w = S(2, 0.3); L.limb(sm([[-3, 1.6, 0.6], [-6.4, 2.6, 0.5], [-9, 0.8 + w * 0.6, 0.5]], 3), 4); L.dot(-9.4, 0.4 + w * 0.6, 5); });
      K.form('shell', { k: 1, spec: 1.02, th: [-0.14, 0.24, 0.6, 0.84] }, (L) => { L.ball(-0.6, 0.6, 4.1, 3.7, 0.2); L.ball(-3.6, 2.4, 1.9, 1.5, 0.2); });
      K.form('shell', { k: 0.6, spec: 1.02, th: [-0.14, 0.2, 0.56, 0.82] }, (L) => { L.tube(sm([[-2, -1.6, 2], [-6.6, -5.6, 1.7], [-9.6, -12, 1.4], [-8.8, -19, 1.1], [-5.4, -23.4, 0.8]], 4)); L.tube([[-8, -20, 0.9], [-9.4, -25, 0.45]]); L.tube([[-9.4, -12.4, 0.9], [-12.6, -14.6, 0.4]]); });
      K.part('eye', { drop: 0, out: false }, (L) => { if (H > 0.4) L.line([[-2.6, 0.2], [-0.8, 0.2]], 0); else L.stamp(-1.8, 0.2, ['oo', 'yw'], { o: 0, y: 3, w: 4 }); });
    });
    leg(...bx(17, 45), 5 - A * 5 + st(1), g - 0.6, 1, 0); leg(...bx(27, 46.4), 16.6 + st(0), g - 0.6, 1, 0); leg(...bx(39, 46), 50.4 + st(1), g - 0.6, -1, 0);
  },
};
// ---- 熒光菌妖：坑道深處長成精的大菌子。菌傘像一把舊油紙傘，傘底的菌褶發著光，垂下來的菌絲一條一條像簾子，有一條還纏著路過的小魚 ----
Ink248.D.lizard = {
  w: 62, rig: { k: 'tree' }, aura: '#58d8b0', rim: 0.22,
  pal: {
    cap: ['#0a1e26', '#17393e', '#2c6060', '#4c8e84', '#82bea6', '#bce4c4', '#f4ffe8'],
    stalk: ['#1a221e', '#38463e', '#5e7064', '#8ca08e', '#b6c6ae', '#dae6cc', '#fbfff0'],
    glow: Object.assign(['#0e3a36', '#1a645a', '#30988a', '#62dcb4', '#b0ffdc', '#f0fff6', '#ffffff'], { raw: 1 }),
    veil: Object.assign(['#1a3c3a', '#2c605a', '#4c9084', '#84c4b0', '#c4f0da', '#f4fff8', '#ffffff'], { raw: 1 }),
    fish: ['#10161e', '#283442', '#465a6c', '#728a9a', '#a4bac4', '#d6e4e6', '#ffffff'],
  },
  draw(K, q) {
    const { cl, sm, mix, TW } = Ink248, { W, A, H } = q, D = Ink248.D.lizard, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle';
    const sw = S(1, 0.1) * 0.8 + W * 3 - A * 6 + H * 4, cx = 31 + sw, cy = 24 + S(1) * 0.5 + W * 3.4 - A * 1.6, tilt = sw * 0.014 - A * 0.16 + H * 0.1, R = 21.4 - W * 4 + A * 2.4, hh = 15 + W * 2.6 - A * 2.4, lit = cl(0.35 + 0.3 * S(1, 0.3) + W * 0.6 + A * 0.6);
    const near = (s) => 3 - 3.8 * (1 - s * s) + 0.5 * Math.sin(s * 11), far = (s) => 3 + 2.8 * (1 - s * s), C = (fn) => K.at(cx, cy, tilt, fn), cp = (x, y) => { const c = Math.cos(tilt), s = Math.sin(tilt); return [cx + x * c - y * s, cy + x * s + y * c]; };
    const ST = sm([[32.4, 60.4, 4.4], [33.4 - sw * 0.1, 50, 3.3], [31.6 + sw * 0.35, 39, 2.8], [...cp(0, 9), 2.9], [...cp(0, 3), 3.5]], 7), ph = idle ? q.t : q.fr * 0.1;
    // 一條垂下來的菌絲：根在傘底、末端一顆小光點
    const thread = (s, back, len, o, c) => { const [x, y] = cp(s * R * 0.94, back ? far(s) - 0.8 : near(s) + 1), P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([x + Math.sin(TW * (ph + o - u * 0.5)) * 2.2 * u * u - A * 9 * u * u + W * 3 * u + H * 5 * u * u, y + len * u * (1 - A * 0.12)]); } K.part('glow', { drop: 0, out: false }, (L) => { L.line(P, (i) => (i < 2 ? c + 1 : i < 6 ? c : Math.max(1, c - 1))); const e = P[8]; L.dot(e[0], e[1], c + 2); L.dot(e[0], e[1] + 1, c + 1); }); return P; };
    // 竹蓀那樣的網裙：f 是前面（1）還是後面（−1）
    const veil = (f) => K.part('veil', { drop: 0, out: false }, (L) => { const y0 = cy + 9.6, h = 19 - W * 3; L.fill(0, y0, 62, y0 + h + 3, (u, v) => { const t = (v - y0) / h, c = mix(cx, 32.6, cl(t * 0.7)) - A * 5 * t * t + S(1, 0.2 - t * 0.4) * 1.2 * t, r = 3.6 + 9.4 * Math.pow(Math.max(0, t), 0.7), s = (u - c) / r; if (Math.abs(s) >= 1 || t < 0) return 0; const a = Math.asin(s) * f, n = a * 2.2 + 20.5, e = 1 - 0.13 * Math.abs(Math.sin(n * Math.PI)); if (t > e) return 0;
      for (const [y, o, w, k] of [[0.86, 0.5, 0.26, 0.075], [0.66, 0, 0.27, 0.085], [0.46, 0.5, 0.24, 0.07]]) { const d = (n + o) % 1 - 0.5; if ((d / w) ** 2 + ((t - y) / k) ** 2 < 1) return 0; } return f < 0 ? (t < 0.5 ? 1 : 2) : s < -0.45 ? 4 : s < 0.35 ? 3 : 2; }); });
    // 地上鋪開的菌絲和兩朵剛冒出來的小菇
    K.part('veil', { drop: 0, out: false }, (L) => { for (const [a, b, c, d, e, f] of [[30, 60, 22, 59.6, 14, 61], [30, 60, 24, 61, 19, 61.6], [35, 60, 42, 59.6, 50, 61], [35, 60, 41, 61, 45, 61.6], [22, 59.8, 19, 58.8, 16, 59.2], [43, 59.8, 46, 58.8, 48, 59]]) L.line(sm([[a, b], [c, d], [e, f]], 5), (i) => (i < 6 ? 2 : 1)); });
    for (const [x, y, h, r] of [[46.6, 60.6, 6.4, 3], [51, 61, 3.6, 2.2], [13.4, 61, 4.4, 2.4]]) { K.part('stalk', { drop: 0, soft: true }, (L) => L.limb([[x, y, 0.9], [x + 0.5, y - h, 0.8]], (t, d) => (d < 0 ? 4 : 2))); K.part('cap', { drop: 0, soft: true }, (L) => L.poly([[x - r + 0.5, y - h + 0.8], [x - r * 0.5 + 0.5, y - h - r * 0.8], [x + 0.5, y - h - r * 1.15], [x + r * 0.6 + 0.5, y - h - r * 0.7], [x + r + 0.5, y - h + 0.8]], (u) => (u < x - r * 0.3 ? 5 : u < x + r * 0.5 ? 4 : 3))); K.part('glow', { drop: 0, out: false }, (L) => L.line([[x - r + 1.2, y - h + 1.4], [x + r - 0.4, y - h + 1.4]], 3)); }
    // 後面的菌絲、傘底、後面的網裙
    for (const [s, l, o] of [[-0.66, 17, 0.1], [-0.3, 12, 0.5], [0.34, 14, 0.8], [0.7, 19, 0.3]]) thread(s, true, l, o, 1);
    C(() => { K.part('cap', { drop: 0, soft: 2 }, (L) => L.fill(-R, -4, R, 9, (u, v) => { const s = u / R; if (Math.abs(s) >= 1 || v < near(s) - 1 || v > far(s)) return 0; const a = Math.atan2((v - 2.6) * 5, u), r = Math.hypot(u / R, (v - 2.6) / 3.2), g = (a / TW * 24 + 99) % 1; return r < 0.24 ? 1 : g < 0.4 ? L.c('glow', cl(Math.round(1 + lit * 1.6 + (r > 0.72 ? 1 : 0)), 1, 4)) : 1; })); });
    veil(-1);
    // 菌柄：白白的一根，直直的細紋，靠近傘底的地方在影子裡
    K.form('stalk', { k: 1.4, tex: (u, v) => (Math.abs(v - 0.3) < 0.1 || Math.abs(v + 0.36) < 0.08 ? -0.14 : 0) - cl((u - 31) / 7) * 0.44 }, (L) => { L.tube(ST); L.tube([[29, 61, 1.6], [32, 58, 3.4], [37, 61, 1.8]]); });
    K.part('glow', { drop: 0, out: false }, (L) => { const [x, y] = cp(-0.4, 6.4), e = H > 0.4 || (idle && q.t > 0.62 && q.t < 0.7); if (e) { L.line([[x - 2.2, y], [x - 1.2, y]], 2); L.line([[x + 0.9, y], [x + 1.9, y]], 2); } else L.stamp(x - 0.8, y + 0.8, ['b  b', 'a  a'], { a: 5, b: 3 }); });   // 眼睛往左下看著隊伍
    veil(1);
    // 傘面：一條一條的傘骨，邊緣薄得透光
    C(() => {
      K.part('cap', { soft: true, drop: 2 }, (L) => L.fill(-R - 1, -hh - 1, R + 1, 4, (u, v) => {
        const s = u / R, H0 = hh + 2.6, n = near(s); if (Math.abs(s) >= 1) return 0; const top = 2.6 - H0 * Math.pow(1 - Math.pow(Math.abs(s), 2.1), 0.72); if (v < top || v > n) return 0;
        const k = cl((v + hh) / H0), hw = Math.pow(1 - Math.pow(1 - k, 1.39), 0.476), a = Math.asin(cl(s / Math.max(0.05, hw), -1, 1)), g = (a / Math.PI * 13 + 50.5) % 1;
        if (n - v < 1.1) return L.c('glow', 2 + Math.round(lit * 1.4)); const l = -Math.sin(a) * 0.62 - k * 0.62 + 0.62; let i = l > 0.8 ? 6 : l > 0.5 ? 5 : l > 0.08 ? 4 : l > -0.4 ? 3 : l > -0.78 ? 2 : 1; if (k > 0.34 && g < 0.16 + k * 0.12) i--; if (k > 0.86) i--; return Math.max(1, i);
      }));
    });
    // 前面的菌絲，左邊那條纏著一尾小魚
    for (const [s, l, o] of [[-0.97, 23, 0], [-0.52, 15, 0.7], [0.16, 11, 0.2], [0.55, 17, 0.55], [0.96, 21, 0.9]]) thread(s, false, l, o, 2);
    const F = thread(-0.8, false, 16, 0.35, 2), e = F[8]; K.at(e[0], e[1] + 3, 1.25 + S(1, 0.5) * 0.14 - A * 0.5, () => D.fish(K, S));
    // 飄上去的孢子；出手時一大片往左邊噴
    K.part('glow', { drop: 0, out: false }, (L) => {
      for (let i = 0; i < 5; i++) { const u = (q.t + i * 0.21) % 1, [x, y] = cp((i - 2) * 9.4, -4 - u * 9); if (u < 0.86 && idle) L.dot(x + S(1, i * 0.3) * 1.6, y, u < 0.3 ? 4 : u < 0.6 ? 3 : 2); }
      if (A > 0.06) for (let i = 0; i < 26; i++) { const r = Ink248.hash(i, 3, 5), b = Ink248.hash(i, 9, 2), d = (1.25 - A * 0.7) * (8 + r * 24), a = Math.PI + (b - 0.5) * 1.5, [x, y] = cp(-R * 0.6, 3); const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.8 + 3; L.dot(X, Y, r > 0.6 ? 4 : 3); if (r > 0.5) L.dot(X + 1, Y, 2); if (r > 0.8) L.dot(X, Y + 1, 2); }
    });
  },
  // 河裡游進來的小魚，還會甩尾巴
  fish(K, S) {
    K.part('fish', { drop: 0, soft: true }, (L) => { const w = S(2) * 1.3; L.poly([[4, 0], [8, -2.4 + w], [7.2, 0.2 + w], [8.4, 2.6 + w]], (u) => (u < 6 ? 3 : 2)); L.blob([[-6, 0.2], [-3, -2.3], [1, -2.1], [5, w * 0.2 - 0.3], [1, 2.2], [-3, 2]], (u, v) => (v < -0.9 ? 2 : v < 0.5 ? 4 : 5), 5); L.dot(-4, -0.5, 1); L.line([[-2.4, -1], [-2, 0.9]], 2); });
    K.part('glow', { drop: 0, out: false }, (L) => { L.line([[-1, -2.6], [0, 2.2]], 3); L.line([[2, -2.2], [2.8, 1.6]], 2); });
  },
};
// ---- 地脈蜥、赤鱗蜥王：住在暗河邊的長尾蜥蜴。身體低低的、尾巴比身體長，後頸一排鬣鱗，腰側一道地脈紋會一明一滅 ----
//  蜥王是最老的一隻：胸口抬得高高的，額頭上冒出兩支短短的角芽，嘴邊長了鬚，再修幾年就要化成蛟了
Ink248.lizard = (K, q, o) => {
  const { cl, sm, mix, along, scales, TW } = Ink248, { W, A, H } = q, S = (n, e = 0) => Math.sin(TW * (n * q.t + e)), br = S(2), g = o.g, z = o.z, king = o.king;
  const dx = (q.mx * 2 - A * 5 + W * 3) * z, dy = (W * 2.2 - br * 0.25) * z, up = (A * 1.5 + H * 2) * z, pt = ([x, y, r], a = 1, b = 1) => [x + dx * a, y + dy * b, r];
  // 背脊這條線：頭、脖子、肩、腰、胯，再接一條會擺的長尾巴
  const nk = pt(o.nk), h0 = [o.hd[0] + dx - A * 3.4 * z, o.hd[1] + dy - up, o.hd[2]], sh = pt(o.sh), md = pt(o.md), hp = pt(o.hp, 0.8, 0.8); nk[0] -= A * 2.6 * z; nk[1] -= up * 0.7; sh[1] -= up * 0.4; md[2] += br * 0.25 * z;
  const N = 24, [tx, ty, tr, tl, ta] = o.tail, T = [[tx + dx * 0.7, ty + dy * 0.6, tr]]; let ang = ta - W * 0.25;
  for (let i = 0; i < N; i++) { const u = i / N, [x, y] = T[i], r = mix(tr, 0.5, Math.pow((i + 1) / N, 0.8)), low = g - 0.4 - r; ang += o.bend(u) - q.tl * 0.05 + 0.06 * Math.sin(TW * (q.t * 2 - u * 0.9)) * (0.3 + u); let Y = y + Math.sin(ang) * tl; if (Y > low) { Y = low; ang = Math.min(ang, 0); } T.push([x + Math.cos(ang) * tl, Y, r]); }   // 碰到地面就貼著地走，不會鑽下去再直直翹起來
  const body = sm([h0, nk, sh, md, hp], 6).concat(T), len = 24 / (body.length - 1);   // len：身體（不含尾巴）佔整條線的幾成
  const foot = (L, x, y, zz) => o.toes.forEach(([a, b]) => L.tube([[x, y, 1.1 * z, zz], [x + a * 0.55, y + b * 0.3 - 0.5, 0.8 * z, zz], [x + a, y + b, 0.5 * z, zz]], { k: 0.3, id: 2 })), leg = (L, P, zz, e = {}) => { const n = P.length - 1; L.tube(P.map(([x, y, r], i) => [x, y, r, zz * (i ? 1 : 0.6)]), Object.assign({ id: 2, k: 1.4 * z }, e)); foot(L, P[n][0], P[n][1], zz); };
  const sc = (u, v, id) => (id === 0 ? (v < 0.45 ? scales(u, Math.asin(cl(v, -1, 1)) * o.sr, o.sc, o.sk) : (Math.floor(u / (1.5 * z)) & 1) * -0.12) : id === 1 ? scales(u * 4 * z + 9, v * 5 * z, o.sc, o.sk * 0.8) : 0);
  // 遠的兩隻腳
  const ax = -A * 3 * z - q.lf * 2, bx = q.lb * 2;
  K.form('hide', { amb: -0.3, k: 1 }, (L) => { const [a, b, c] = o.f1, [d, e, f] = o.b1; leg(L, [[a[0] + dx, a[1] + dy, a[2]], [b[0] + dx * 0.6 - A * 2, b[1], b[2]], [c[0] + ax, c[1], c[2]]], 0); leg(L, [[d[0] + dx, d[1] + dy, d[2]], e, [f[0] + bx, f[1], f[2]]], 0); });
  // 後頸和背上的鬣鱗，越往尾巴越小
  K.part('hide', { drop: 0, soft: true }, (L) => { const n = o.crest.length; for (let i = n - 1; i >= 0; i--) { const u = 0.03 + i * o.cs, [x, y, r, a] = along(body, u), m = a - Math.PI / 2, h = o.crest[i] * (1 + 0.1 * S(2, i * 0.1) + W * 0.2), X = x + Math.cos(m) * (r - 0.7), Y = y + Math.sin(m) * (r - 0.7), lean = 0.35 + 0.1 * S(1, i * 0.05); L.poly([[X - 1.2 * z, Y + 0.6], [X + 0.2 + h * lean * 0.4, Y - h * 0.6], [X + 0.8 + h * lean, Y - h], [X + 1.3 * z, Y + 0.6]], (c, d) => (d < Y - h * 0.5 ? 5 : c < X + h * 0.2 ? 4 : 2)); } });
  // 身體一整條：背上深、肚子淺，尾巴一節一節深淺相間
  let uh = 0; for (let i = 0; i < 24; i++) uh += Math.hypot(body[i + 1][0] - body[i][0], body[i + 1][1] - body[i][1]);
  K.form('hide', { k: 2.4 * z, mat: (u, v, id) => (id === 0 && v > (u < uh ? 0.42 : 0.62) ? 'pale' : null), tex: (u, v, id) => sc(u, v, id) + (id === 0 && u > uh - 6 * z ? (Math.floor((u - uh) / (3.4 * z)) & 1 ? 0.18 : -0.14) : 0) }, (L) => {
    L.tube(body); for (const [x, y, a, b, r, k] of o.mus) L.ball(x + dx * k, y + dy, a, b, r, { z: 1.7 * z, id: 1 });
    const [a, b, c, d] = o.f0, e = o.b0; leg(L, [[a[0] + dx, a[1] + dy, a[2]], [b[0] + dx * 0.7, b[1], b[2]], [c[0] + dx * 0.3 + ax, c[1], c[2]], [d[0] + ax * 1.5, d[1] - A * 1.4 * z, d[2]]], 4 * z);
    leg(L, [[e[0][0] + dx * 0.8, e[0][1] + dy, e[0][2]], [e[1][0] + dx * 0.6, e[1][1], e[1][2]], e[2], [e[3][0] + bx, e[3][1], e[3][2]]], 4 * z);
  });
  // 地脈紋：沿著腰側一道細細的光，從肩膀流到尾巴
  const lit = W > 0.4 || A > 0.2 ? 4 : 3, side = (u, w) => { const [x, y, r, a] = along(body, u), n = a + Math.PI / 2; return [x + Math.cos(n) * r * w, y + Math.sin(n) * r * w]; };
  K.part('vein', { out: false, drop: 0 }, (L) => { const P = [], n = 30, s = len * 0.34, e = len * 1.25 - s; for (let i = 0; i <= n; i++) P.push(side(s + i / n * e, -0.12 + Math.sin(i * 0.46) * 0.15)); L.line(P, (i) => { const c = (i / n - q.t * 2 + 9) % 1; return c < 0.16 ? lit + 1 : c < 0.42 ? lit : lit - 1; }); for (const [u, w, f] of o.br) { const Q = []; for (let i = 0; i <= 6; i++) { const k = i / 6; Q.push(side(s + (u + k * 0.15) * e, w + (f - w) * (1 - (1 - k) * (1 - k)))); } L.line(Q, (i) => (i > 3 ? lit - 2 : lit - 1)); } });
  K.at(h0[0] + 1 * z, h0[1] + 0.6 * z, o.ha + q.hd * 0.7 + W * 0.18 - A * 0.1 + H * 0.2, () => K.scl(0, 0, o.hs, o.hs, () => Ink248.lizhead(K, q, cl(A * 1.1 + H * 0.35), S, king)));
};
// 頭：扁扁的三角形，眼睛在側面，嘴巴閉著是一條往後彎的細線
Ink248.lizhead = (K, q, open, S, king) => {
  if (open > 0.1) K.part('maw', { out: false, drop: 0 }, (L) => { L.poly([[0, 1], [-11, 0.8], [-9.6, 1.4 + open * 5], [0, 3]], 1); L.poly([[-2, 2], [-9, 1.6 + open * 3.4], [-8, 2.4 + open * 3.8], [-1, 3]], 3); });
  const tg = q.pose === 'idle' && q.t > 0.3 && q.t < 0.5 ? Math.sin((q.t - 0.3) / 0.2 * Math.PI) : 0; if (tg > 0.1) K.part('maw', { drop: 0, out: false }, (L) => { const e = -12 - tg * 6; L.line([[-11, 1.6], [e, 2]], 3); L.line([[e, 2], [e - 1.6, 1]], 3); L.line([[e, 2], [e - 1.4, 3.2]], 3); });
  if (king) K.form('horn', { k: 0.3, amb: -0.3 }, (L) => { L.tube([[-4.6, -2.4, 0.8], [-3.2, -5.4, 0.7], [-0.4, -8, 0.5], [2.6, -9, 0.3]]); });
  K.form('hide', { k: 1.4, join: [[2.5, 1.5, 4.6]], mat: (u, v, id) => (id === 3 && v < 0.2 ? 'pale' : null) }, (L) => {
    L.rot(-0.5, 2, -open * 0.5, () => L.tube([[1, 2.6, 2.3], [-5, 2.7, 1.6], [-10.4, 2, 0.9]], { id: 3 }));
    L.tube([[2, 0.4, 3.4], [-3, -0.6, 3.5], [-7, -0.1, 2.5], [-10.6, 0.5, 1.6], [-12.2, 0.9, 1.1]], { id: 1, z: 1 });
    L.ball(-5.2, -2.3, 2.4, 1.2, 0.18, { z: 2.4, id: 2 }); L.ball(-0.6, 1.8, 2.8, 2.1, 0, { z: 1.8, id: 1, k: 1 });
  });
  if (king) {
    K.form('horn', { k: 0.3, join: [[-1, -2.2, 1.4]] }, (L) => { L.tube([[-1.4, -2, 1], [0.6, -4.8, 0.85], [4, -6.8, 0.6], [7.6, -7.4, 0.3]]); L.tube([[2, -5.8, 0.6], [3.6, -8.6, 0.3]]); });
    // 嘴邊的鬚：慢慢飄
    K.part('pale', { out: false, drop: 0 }, (L) => { for (const [x, y, n, d] of [[-10.6, 1.4, 9, 0], [-9, 2.4, 7, 0.3]]) { const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([x + u * n * (0.5 + u * 0.7), y + u * 5 + Math.sin(u * 5 - q.t * 12.57 + d * 6) * u * 1.4]); } L.line(P, (i) => (i < 3 ? 5 : 4)); } });
  }
  K.part('hide', { out: false, drop: 0 }, (L) => { if (open < 0.1) L.line([[-11.6, 1.9], [-7, 2], [-3.4, 2.6], [-1.6, 1.8]], 1, false); L.dot(-11.4, 0, 0); L.ell(0.2, 0.2, 1.1, 1.3, 1); });
  K.part('eye', { out: false, drop: 0 }, (L) => { if (q.H > 0.4 || (q.pose === 'idle' && q.t > 0.86 && q.t < 0.92)) L.stamp(-5.2, -1, ['ooo'], { o: 0 }); else if (king) L.stamp(-5, -1, ['oooo ', 'oyykyo', '  yy '], { o: 0, y: 3, k: 0 }); else L.stamp(-5.2, -1, [' oo ', 'oyko', ' yy '], { o: 0, y: 3, k: 0 }); });
};
Ink248.D.cavelizard = {
  w: 62, rig: { k: 'beast' }, aura: '#8fd0b0',
  pal: {
    hide: ['#0c1a16', '#1a3a2a', '#2d5a3a', '#477f4c', '#6ba65e', '#9dcb80', '#dcf0b8'],
    pale: ['#1c211a', '#4a5640', '#7d8a64', '#a8b486', '#ccd6a8', '#e6eccc', '#fafbe6'],
    vein: Object.assign(['#5a4a10', '#8a7a20', '#c8b040', '#f0dc70', '#fff4b0', '#ffffff', '#ffffff'], { raw: 1 }),
    eye: Object.assign(['#07100e', '#4a2c08', '#a86a14', '#f8c040', '#ffe488', '#ffffff', '#ffffff'], { raw: 1 }),
    maw: Object.assign(['#1a0a10', '#4a1822', '#8a3440', '#c8606a', '#f09a98', '#ffd0c8', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    Ink248.lizard(K, q, { g: 62, z: 1.12, hd: [9, 37.6, 3.5], nk: [13.6, 40, 4], sh: [21.4, 44.6, 5.7], md: [32.6, 47.8, 6.6], hp: [43.8, 49.4, 5.2], tail: [50.4, 51, 4, 2, 0.32], bend: (u) => 0.03 - 0.2 * u * u - (u > 0.4 ? 0.05 : 0),
      toes: [[-3.8, -1.2], [-6, 0.4], [-5.2, 2.1], [-2, 2.8]], f1: [[19, 45.4, 2.7], [10.6, 50.6, 2.1], [9, 57, 1.4]], b1: [[46, 50, 3.3], [53.6, 53.4, 2.3], [50, 58, 1.4]],
      f0: [[21.6, 47, 3.2], [25, 53.2, 2.3], [18.6, 56, 1.7], [14, 58, 1.3]], b0: [[45, 50, 4.1], [36.6, 53.8, 2.8], [42.6, 57.4, 1.8], [39, 58.6, 1.3]], mus: [[22, 45.8, 4.4, 5, 0.3, 1], [44, 49.8, 5.2, 4.9, -0.3, 0.8]],
      crest: [3.4, 4.6, 5.2, 4.8, 4.2, 3.4, 2.6, 2.2, 2, 2, 2, 2, 1.8, 1.8, 1.6, 1.4, 1.2, 1], cs: 0.03, sc: 3, sr: 6, sk: 0.1, br: [[0.14, -0.1, -0.66], [0.44, 0, -0.66]], ha: 0.12, hs: 1.14 });
  },
};
Ink248.D.cavelord = {
  w: 78, rig: { k: 'beast', slow: 1 }, aura: '#c080ff',
  pal: {
    hide: ['#14060a', '#2c0c12', '#4c141a', '#722222', '#9c3a2c', '#c8643e', '#f0a468'],
    pale: ['#1e100c', '#4a2c20', '#7e5436', '#ac7e50', '#d0a874', '#ecd0a0', '#fff2d4'],
    horn: ['#1a1210', '#463628', '#786248', '#a89270', '#d0bc96', '#eee0c0', '#ffffff'],
    vein: Object.assign(['#6a2c04', '#a85408', '#e88c20', '#ffc044', '#ffe89a', '#ffffff', '#ffffff'], { raw: 1 }),
    eye: Object.assign(['#120406', '#4a2c08', '#a86a14', '#ffc83c', '#ffe488', '#ffffff', '#ffffff'], { raw: 1 }),
    maw: Object.assign(['#1a0a10', '#4a1822', '#8a3440', '#c8606a', '#f09a98', '#ffd0c8', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    Ink248.lizard(K, q, { king: true, g: 78, z: 1.6, hd: [13.6, 37, 5], nk: [20, 42, 6], sh: [30, 51.6, 8.4], md: [45, 57.4, 9.2], hp: [59, 59, 7.4], tail: [67.6, 61.6, 5.9, 2.9, 0.44], bend: (u) => (u < 0.16 ? 0.02 : u < 0.72 ? -0.2 : 0.16),
      toes: [[-5.4, -1.6], [-8.4, 0.5], [-7.4, 2.9], [-3, 4]], f1: [[26, 54, 4], [14.6, 61, 3], [12.6, 71, 2]], b1: [[61, 60, 4.8], [71, 65, 3.3], [66.6, 72.4, 2]],
      f0: [[30, 56, 4.7], [35, 65, 3.3], [26, 69.6, 2.5], [19.6, 73, 1.8]], b0: [[60, 60.4, 6], [48.6, 66, 4.1], [57, 71.6, 2.6], [52, 73.8, 1.8]], mus: [[30.4, 54, 6.6, 7.6, 0.3, 1], [59, 60, 7.6, 7, -0.3, 0.8]],
      crest: [5.4, 7.4, 8.6, 8.6, 8, 7, 6, 5, 4.4, 4, 3.8, 3.6, 3.4, 3.2, 3, 2.8, 2.6, 2.4, 2, 1.8, 1.6, 1.4], cs: 0.029, sc: 4, sr: 8.6, sk: 0.2, br: [[0.1, -0.1, -0.66], [0.32, 0, -0.7], [0.56, -0.1, -0.66]], ha: 0.06, hs: 1.56 });
  },
};
// ---- 晶毒蠍：身子扁扁地貼著地，兩隻細長的鉗子，尾巴一節一節捲過頭頂，尾刺是一根透明的紫晶，毒在裡面流 ----
Ink248.D.scorpion = {
  w: 62, rig: { k: 'crawl' }, aura: '#b080e0', rim: 0.24,
  pal: {
    shell: ['#0a0612', '#1c1030', '#341c50', '#553078', '#8450a4', '#c088d4', '#fbe0ff'],
    leg: ['#0c0712', '#1c1226', '#302038', '#4a344f', '#6a5070', '#927a94', '#c8b8c8'],
    gem: Object.assign(['#3a1a66', '#5c2c98', '#8848cc', '#b878f0', '#e0b4ff', '#fbecff', '#ffffff'], { raw: 1 }),
    eye: Object.assign(['#0a1410', '#1c5034', '#3ca05c', '#8ce87c', '#dcffb0', '#ffffff', '#ffffff'], { raw: 1 }),
  },
  // 晶毒蠍后：後山前段最大的異種，自己一套畫法。殼是暗紅的，頭後面一排水晶像后冠，尾巴高高拱過頭頂，尾刺裡的晶毒一會兒換一種顏色
  el: { w: 108, aura: '#c080ff', pal: {
    shell: ['#12050b', '#290c17', '#481525', '#6e2836', '#98444c', '#c87c74', '#f8d8c4'],
    leg: ['#0e0509', '#230e14', '#3c1a22', '#5c2e36', '#824a50', '#a87872', '#dcb8ac'],
    skin: ['#1c0e0c', '#3c2018', '#643a28', '#94603e', '#c08c58', '#e4bc84', '#fff0c8'],
    gem: Object.assign(['#0c4a44', '#14746a', '#28a898', '#64dcc4', '#b0fce4', '#f0fffa', '#ffffff'], { raw: 1 }),
    gem2: Object.assign(['#3a1a66', '#5c2c98', '#8c4cd0', '#bc80f4', '#e4bcff', '#fdf0ff', '#ffffff'], { raw: 1 }),
    gem3: Object.assign(['#5c2a08', '#984a0c', '#d87c18', '#fcb43c', '#ffe08c', '#fffbe0', '#ffffff'], { raw: 1 }),
    eye: Object.assign(['#1a1206', '#5c3c0c', '#b07c18', '#f0c038', '#fff0a8', '#ffffff', '#ffffff'], { raw: 1 }),
  }, draw(K, q) {
    const { cl, sm, mix, chain, knee, along, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle', br = S(1), N0 = { out: false, drop: 0 }, g = 103;
    const dx = q.mx * 2 - A * 9 + W * 5 + H * 3, dy = -br * 0.6 + W * 2.6 + A * 1.6, GM = ['gem', 'gem2', 'gem3'], ph = idle ? q.t * 3 : 0, gem = (o) => GM[Math.floor(ph + o + 3) % 3];   // 每三分之一圈換一種顏色，從尾巴根部換到尖端
    const crys = (x, y, L0, o = 0, t = 0) => L0.forEach(([a, h, w], i) => K.part(gem(o - i * 0.04), { drop: 1, soft: 2, tone: t }, (L) => L.rot(x, y, a, () => L.shard(x, y + 1.6, h, w, 2))));
    const th = [-0.12, 0.28, 0.62, 0.84];
    // 身體的中線：頭胸低低的、肚子鼓起來，再往後收成尾巴
    const B = sm([[32 + dx, 80 + dy, 7], [42 + dx, 76 + dy, 9.6], [54 + dx, 73.4 + dy - br * 0.4, 12], [66 + dx, 74 + dy, 10.6], [76 + dx, 76 + dy, 7.4], [83 + dx, 77 + dy, 5.4]], 6);
    // 尾巴：五節，往後翹起來、高高拱過頭頂；蓄力往後收，出手往前甩直
    const T = chain(81 + dx, 77 + dy, -0.1 - W * 0.16 + A * 0.16, 40, (u) => 3.1 - u * 0.95, (u) => -0.05 - 0.05 * Math.sin(u * 3.1) - W * 0.011 + A * (u < 0.5 ? -0.046 : 0.05) + 0.009 * Math.sin(TW * (q.t - u * 0.8)) - q.tl * 0.008).map(([x, y, a], i) => { const u = i / 40, n = (u * 5) % 1; return [x, y, (6.6 - u * 2.2) * (0.6 + 0.48 * Math.pow(Math.sin(Math.PI * cl(n * 0.9 + 0.08)), 0.7)), a]; });
    // 腳：四對，從背甲下緣伸出來，膝蓋拱起來再彎下去，腳尖細細地點在地上
    const leg = (x0, y0, x1, up, amb, r = 1) => { const X = x0 + dx, Y = y0 + dy, F = x1 + dx * 0.4, k = [mix(X, F, 0.5), Y - up], n = F < X ? -1 : 1; K.form('leg', { amb, k: 0.8, th, tex: (u, v) => (Math.abs(v + 0.16) < 0.2 ? 0.16 : 0) }, (L) => { L.tube(sm([[X, Y, 3 * r], [mix(X, k[0], 0.55), Y - up * 0.72, 2.7 * r], [k[0], k[1], 2.3 * r], [mix(k[0], F, 0.5) + n * 2, mix(k[1], g, 0.34), 1.7 * r], [mix(k[0], F, 0.84) + n * 1.6, mix(k[1], g, 0.7), 1.2 * r], [F, g, 0.45]], 4)); }); K.part('skin', N0, (L) => { L.dot(k[0], k[1] - 0.8, 5); L.dot(k[0] + n, k[1] - 0.4, 4); }); };
    const st = (i) => q[i & 1 ? 'lf' : 'lb'] * 3, Q = Ink248.D.scorpion;
    leg(34, 82, 13 - A * 5 + st(0), 9, -0.4, 0.84); leg(41, 82, 30 + st(1), 6, -0.4, 0.84); leg(48, 82, 66 + st(0), 6, -0.4, 0.84); leg(54, 82, 86 + st(1), 9, -0.4, 0.84);
    Q.pincer(K, q, 33 + dx, 77 + dy, -2.72 - W * 0.4 + A * 0.16 + S(1, 0.4) * 0.03, 20 + A * 8, 0.92, -0.26, cl(0.34 + W * 0.6 - A * 0.9 + H * 0.3), crys);
    // 尾巴外側長出來的晶，越靠尾尖越大
    for (const [u, h, w] of [[0.3, 8, 3.2], [0.5, 11, 3.8], [0.7, 14, 4.2], [0.88, 11, 3.6]]) { const [x, y, r, a] = along(T, u), n = a + Math.PI / 2; crys(x + Math.cos(n) * r * 0.5, y + Math.sin(n) * r * 0.5, [[n + Math.PI / 2 - 0.5, h * 0.66, w * 0.8], [n + Math.PI / 2 + 0.46, h * 0.7, w * 0.8], [n + Math.PI / 2, h, w]], -u * 0.9); }
    // 尾巴一節一節：中間一道稜、兩邊一排小疙瘩
    K.form('shell', { k: 0.5, th, spec: 1.02, tex: (u, v) => { const n = (u / 105 * 5) % 1; return n > 0.95 || n < 0.03 ? -0.5 : Math.abs(v + 0.28) < 0.11 && n > 0.14 && n < 0.84 ? 0.22 : Math.abs(v - 0.36) < 0.12 && u % 4 < 1.8 ? -0.24 : 0; } }, (L) => L.tube(T));
    K.part('skin', N0, (L) => { for (let i = 1; i < 5; i++) { const [x, y, r, a] = along(T, i / 5), c = Math.cos(a + Math.PI / 2) * r * 0.8, s = Math.sin(a + Math.PI / 2) * r * 0.8; L.line([[x - c, y - s], [x + c, y + s]], (j) => 2, true); } });
    const e = T[40]; K.at(e[0], e[1], e[3] - 0.12 - W * 0.24 + A * 0.24, () => Q.needle(K, q, S, gem));
    // 身子：一節一節的背板，每片後緣亮一道
    K.form('shell', { k: 1.4, th, spec: 1.02, tex: (u, v, id, x, y, l) => { if (id) return 0; const n = ((u - 3) / 7.4 + 0.16 * v * v) % 1; return u < 9 ? 0 : n < 0.14 ? -0.44 : n < 0.3 ? 0.14 : v < -0.14 && v > -0.3 ? 0.14 : v > 0.3 && v < 0.44 && n > 0.5 && n < 0.74 ? -0.2 : 0; } }, (L) => L.tube(B, { f: 0.86 }));
    // 頭胸的大背甲：往前收窄，中間一道溝，邊上一圈稜
    K.form('shell', { k: 0, th, spec: 1.02 }, (L) => L.slab(sm([[20 + dx, 82.6 + dy], [23 + dx, 74.4 + dy], [32 + dx, 68 + dy], [44 + dx, 65 + dy], [48.6 + dx, 72.6 + dy], [47 + dx, 83 + dy], [37 + dx, 88 + dy], [25 + dx, 87.4 + dy]], 4, true), 7, 6));
    K.part('shell', N0, (L) => { L.line([[25 + dx, 78 + dy], [33 + dx, 73 + dy], [45 + dx, 70.6 + dy]], 5, true); L.line([[25 + dx, 79 + dy], [33 + dx, 74 + dy], [45 + dx, 71.6 + dy]], 1, true); L.line([[28 + dx, 85 + dy], [37 + dx, 82.4 + dy], [45 + dx, 78 + dy]], 2, true); L.line([[28 + dx, 84 + dy], [37 + dx, 81.4 + dy], [45 + dx, 77 + dy]], 4, true); for (const [x, y] of [[37, 78], [41, 76], [34, 81], [42, 79.6]]) L.dot(x + dx, y + dy, 5, true); });
    // 背上一叢、頭後面一排像后冠
    crys(66 + dx, 65 + dy, [[0.8, 9, 3.4], [-0.16, 9, 3.4], [0.36, 14, 4.2]], -0.14); for (const [i, h, w] of [[-2, 15, 4], [2, 15, 4], [-1, 21, 4.6], [1, 21, 4.6], [0, 28, 5.4]]) crys(47.6 + i * 2.1 + dx, 67.6 + Math.abs(i) * 0.5 + dy, [[i * 0.33 + 0.06, h, w]], i * 0.03);
    // 臉：兩根小螯肢，正中一對大眼、邊上一排小眼
    K.form('shell', { k: 0.3, th, drop: 1 }, (L) => { for (const y of [0, 3.4]) L.tube([[25 + dx, 84 + dy + y, 2.2], [20 + dx, 85.6 + dy + y * 1.1, 1.7], [17.4 + dx, 87.4 + dy + y * 0.9, 0.8]], { id: y ? 2 : 1 }); });
    K.part('eye', N0, (L) => { const x = 29.6 + dx, y = 73.6 + dy; if (H > 0.4 || (idle && q.t > 0.5 && q.t < 0.56)) return; L.line([[x - 1, y + 0.6], [x + 2, y - 0.8]], 3); L.line([[x - 1, y + 1.6], [x + 2, y + 0.2]], 2); L.dot(x - 0.4, y + 0.2, 5); L.dot(x - 4.6, y + 3, 4); L.dot(x - 5.8, y + 5, 3); L.dot(x - 6.4, y + 7, 2); });
    leg(34, 87, 4 - A * 5 + st(1), 9, 0.04); leg(41, 88, 23 + st(0), 5, 0.04); leg(48, 88, 72 + st(1), 6, 0.04); leg(54, 87, 97 + st(0), 10, 0.04);
    Q.pincer(K, q, 31 + dx, 84 + dy, -3.24 - W * 0.5 + A * 0.44 + S(1) * 0.03, 21 + A * 9, 1.06, 0, cl(0.36 + W * 0.64 - A + S(1, 0.2) * 0.1), crys);
    // 飄在身邊的毒霧
    K.part(gem(0.3), N0, (L) => { for (let i = 0; i < 9; i++) { const u = (q.t + i / 9) % 1, x = 20 + (i * 37 % 70) + dx * 0.4 + S(1, i * 0.3) * 2, y = 96 - u * 58; if (u > 0.08 && u < 0.9 && i % 3 !== Math.floor(q.t * 3)) { L.dot(x, y, u < 0.6 ? 3 : 2); if (i % 2) L.dot(x + 1, y, 2); } } });
  } },
  draw(K, q) {
    const { cl, sm, mix, chain, knee, along, TW } = Ink248, { W, A, H } = q, D = Ink248.D.scorpion, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle', br = S(2);
    const dx = q.mx * 1.6 - A * 5 + W * 3, dy = -br * 0.3 + W * 1.4 + A * 0.8, g = 59.4;
    const B = sm([[19 + dx, 50.4 + dy, 4.2], [25 + dx, 48.8 + dy, 5.4], [33 + dx, 48 + dy, 5.6], [40 + dx, 48.4 + dy, 4.2], [44 + dx, 48.6 + dy, 2.8]], 6);
    // 尾巴：五節，從屁股往後翹、再捲到頭頂上；出手時往前甩直
    const T = chain(44 + dx, 48.4 + dy, -0.28 - W * 0.1 + A * 0.1, 30, (u) => 1.72 - u * 0.5, (u) => -0.062 - 0.058 * Math.sin(u * 3.1) - W * 0.02 + A * (u < 0.5 ? -0.062 : 0.062) + 0.012 * Math.sin(TW * (q.t * 2 - u)) - q.tl * 0.012).map(([x, y, a], i) => { const u = i / 30, n = (u * 5) % 1; return [x, y, (3.5 - u * 1.35) * (0.74 + 0.34 * Math.sin(Math.PI * cl(n * 0.9 + 0.1))), a]; });
    // 腳：四對，往兩邊張開，腳尖點在地上
    const leg = (x0, x1, s, amb, l1, l2) => { const y0 = 50.6 + dy, X = x0 + dx, F = x1 + dx * 0.4, k = knee(X, y0, F, g, l1, l2, s), d = s > 0 ? -1 : 1; K.form('leg', { amb, k: 0.4, th: [-0.1, 0.3, 0.62, 0.84] }, (L) => { L.tube([[X, y0, 1.5], [k[0], k[1], 1.2]]); L.tube([[k[0], k[1], 1], [mix(k[0], F, 0.6) + d * 0.5, mix(k[1], g, 0.55), 0.75], [F, g, 0.45]]); }); };
    const st = (i) => q[i & 1 ? 'lf' : 'lb'] * 2;
    leg(20, 9.6 - A * 3 + st(0), 1, -0.36, 6.4, 9); leg(26, 20 + st(1), 1, -0.36, 5.6, 9.4); leg(33, 39 + st(0), -1, -0.36, 5.6, 9.4); leg(38, 50 + st(1), -1, -0.36, 7, 9);
    D.claw(K, q, 17.6 + dx, 49 + dy, -2.86 - W * 0.34 + A * 0.1 + S(1, 0.4) * 0.03, 11 + A * 4, 0.9, -0.3, cl(0.3 + W * 0.6 - A * 0.9 + H * 0.3));
    // 尾巴一節一節，越往尖端越細
    K.form('shell', { k: 0.5, spec: 1.02, tex: (u, v) => { const n = (u / 44 * 5) % 1; return Math.abs(v + 0.2) < 0.13 ? 0.16 : 0; } }, (L) => L.tube(T));
    K.part('shell', { drop: 0, out: false }, (L) => { for (let i = 1; i < 5; i++) { const [x, y, r, a] = along(T, i / 5), c = Math.cos(a + Math.PI / 2) * r * 0.92, s = Math.sin(a + Math.PI / 2) * r * 0.92; L.line([[x - c, y - s], [x + c, y + s]], 1); } });
    const e = T[30], ea = e[3];
    K.at(e[0], e[1], ea - 0.1 - W * 0.2 + A * 0.2, () => D.sting(K, q, S));
    // 身子：一節一節的背板
    K.form('shell', { k: 1.2, spec: 1.02, tex: (u, v, id, x, y) => { if (id !== 0) return 0; const n = (u / 3.3 + 0.12 * v * v) % 1; return n < 0.2 ? -0.3 : v < -0.1 && v > -0.34 && n > 0.4 && n < 0.8 ? 0.2 : 0; } }, (L) => { L.tube(B, { f: 0.8 }); L.ball(18.4 + dx, 49.4 + dy, 5, 4.2, 0.1, { id: 1, z: 0.6 }); });
    // 背上冒出來的三根小晶
    K.part('gem', { drop: 1, out: false }, (L) => { for (const [u, h, w, a] of [[0.4, 5.6, 2.2, -0.2], [0.52, 7.4, 2.6, 0.12], [0.63, 4.8, 2, 0.42]]) { const [x, y, r] = along(B, u); L.rot(x, y - r + 1, a, () => { L.shard(x, y - r + 1.4, h * 1.1, w + 0.8, 2); }); } });
    // 臉：前面兩根小螯肢，一排小眼睛
    K.part('shell', { drop: 0, soft: 2 }, (L) => { for (const y of [0, 2.2]) L.limb([[14.6 + dx, 50.4 + dy + y * 0.8, 1.2], [12 + dx, 51.4 + dy + y, 0.8]], y ? 2 : 4); });
    K.part('eye', { drop: 0, out: false }, (L) => { if (H > 0.4) return; const x = 16.4 + dx, y = 47.6 + dy; L.dot(x, y, 4); L.dot(x + 2, y - 0.9, 3); if (!(idle && q.t > 0.5 && q.t < 0.56)) L.dot(x - 1.4, y + 1.4, 2); });
    leg(20, 5.6 - A * 3 + st(1), 1, 0, 7, 9); leg(26.4, 16.6 + st(0), 1, 0, 6, 9); leg(33, 42.6 + st(1), -1, 0, 6, 9); leg(38, 54 + st(0), -1, 0, 8, 9);
    D.claw(K, q, 18.6 + dx, 52 + dy, -3.34 - W * 0.5 + A * 0.5 + S(1) * 0.03, 12.6 + A * 5, 1, 0, cl(0.34 + W * 0.66 - A + S(1, 0.2) * 0.08));
  },
  // 一隻鉗子：兩節細臂、一個長長的掌，兩根彎彎的指
  claw(K, q, x, y, a, len, k, amb, op) {
    const { knee, sm } = Ink248, hx = x + Math.cos(a) * len, hy = y + Math.sin(a) * len, e = knee(x, y, hx, hy, len * 0.62, len * 0.66, 1);
    K.form('shell', { amb, k: 0.5 }, (L) => { L.tube([[x, y, 1.9 * k], [e[0], e[1], 1.5 * k]]); L.tube([[e[0], e[1], 1.5 * k], [hx, hy, 1.9 * k]]); });
    K.at(hx, hy, a * 0.4 + Math.PI * 0.6 - 0.16 - (q.W * 0.2), () => {
      K.form('shell', { amb, k: 0.8, spec: 1.02, tex: (u, v, id) => (id === 1 && Math.abs(v + 0.1) < 0.12 ? 0.18 : 0) }, (L) => {
        L.ball(-3 * k, 0, 4.4 * k, 2.7 * k, 0, { id: 1 });
        L.rot(-6 * k, -0.8 * k, op * 0.5, () => L.tube(sm([[-5.6 * k, -1.2 * k, 1.7 * k], [-9.4 * k, -2.4 * k, 1.2 * k], [-13.4 * k, -0.6 * k, 0.4]], 4)));
        L.rot(-6 * k, 1 * k, -op * 0.34, () => L.tube(sm([[-5.6 * k, 1.1 * k, 1.5 * k], [-9 * k, 1.9 * k, 1 * k], [-12.6 * k, 0.5 * k, 0.4]], 4)));
      });
    });
  },
  // 尾刺：圓鼓鼓的毒囊，接一根彎彎的透明晶刺
  sting(K, q, S) {
    const { sm } = Ink248, lit = Math.max(q.W, q.A * 0.8, 0.3 + 0.3 * S(1));
    K.form('shell', { k: 1, spec: 1.02 }, (L) => L.ball(2.6, -0.2, 3.5, 2.9, 0.1));
    K.part('gem', { drop: 0, out: false }, (L) => { L.ell(2.4, -0.2, 1.9, 1.3, (s, t) => (t < -0.1 ? 4 : lit > 0.5 ? 3 : 2)); const P = sm([[4.4, 0, 2.4], [8, -0.6, 1.9], [11.4, -3, 1.3], [13.4, -6.6, 0.4]], 5); L.limb(P, (t, d) => (d > 0.5 ? 4 : d > -0.1 ? (t > 0.2 && t < 0.7 ? 5 : 3) : d > -0.6 ? 2 : 1)); });
    if (q.W > 0.3 || (q.pose === 'idle' && q.t > 0.5 && q.t < 0.8)) K.part('gem', { drop: 0, out: false }, (L) => { const d = q.pose === 'idle' ? (q.t - 0.5) * 24 : 1; L.dot(14, -7.6 - d * 0.9, 4); L.dot(14, -8.6 - d * 0.9, 3); });
  },
  // 蠍后的鉗子：三節長臂、鼓鼓的掌、兩根彎彎的長指，內側一排小齒，掌背長著晶
  pincer(K, q, x, y, a, len, k, amb, op, crys) {
    const { knee, sm } = Ink248, hx = x + Math.cos(a) * len, hy = y + Math.sin(a) * len, e = knee(x, y, hx, hy, len * 0.62, len * 0.64, 1), th = [-0.12, 0.28, 0.62, 0.84];
    K.form('shell', { amb, k: 0.6, th, tex: (u, v) => (Math.abs(v + 0.2) < 0.12 ? 0.16 : 0) }, (L) => { L.tube([[x, y, 3.2 * k], [e[0], e[1], 2.6 * k]]); L.tube([[e[0], e[1], 2.9 * k], [hx, hy, 3.2 * k]]); });
    K.part('skin', { out: false, drop: 0 }, (L) => { L.dot(e[0], e[1] - 1, 4); L.dot(e[0] + 1, e[1] - 1, 3); });
    K.at(hx, hy, a * 0.4 + Math.PI * 0.6 - 0.16 - q.W * 0.2, () => {
      const up = -4 - op * 7, lo = 2 + op * 6;
      K.form('shell', { amb, k: 1, th, spec: 1.02, tex: (u, v, id) => (id === 1 && Math.abs(v + 0.16) < 0.1 ? 0.2 : id === 1 && Math.abs(v - 0.3) < 0.1 ? -0.16 : 0) }, (L) => {
        L.ball(-6 * k, -0.4 * k, 8 * k, 5 * k, 0.04, { id: 1 });
        L.tube(sm([[-11 * k, -2.6 * k, 3 * k], [-17 * k, (up * 0.7 - 1.6) * k, 2.2 * k], [-24 * k, (up + 1) * k, 1.4 * k], [-28 * k, (up + 4.4) * k, 0.5]], 4), { id: 2 });
        L.tube(sm([[-11 * k, 1.8 * k, 2.7 * k], [-16.4 * k, (lo * 0.7 + 1.4) * k, 1.9 * k], [-22.6 * k, lo * k, 1.2 * k], [-26 * k, (lo - 2.6) * k, 0.5]], 4), { id: 3 });
      });
      K.part('skin', { out: false, drop: 0 }, (L) => { for (let i = 0; i < 4; i++) { L.dot((-16 - i * 2.6) * k, (up * 0.8 + 1 + i * 0.3) * k, 5); L.dot((-15.6 - i * 2.4) * k, (lo * 0.8 - 0.6 - i * 0.2) * k, 4); } });
      crys(-4 * k, -4 * k, [[0.66, 7 * k, 3], [0.1, 9 * k, 3.4]], 0.5, amb < 0 ? -1 : 0);
    });
  },
  // 蠍后的尾刺：透明的毒囊，看得到裡面的晶毒在流；一根彎彎的長晶刺，顏色從根部一路換到尖端
  needle(K, q, S, gem) {
    const { sm, TW } = Ink248, lit = Math.max(q.W, q.A * 0.8, 0.3 + 0.3 * S(1)), sz = 1 + q.W * 0.12;
    K.form('shell', { k: 1, spec: 1.02, th: [-0.12, 0.28, 0.62, 0.84] }, (L) => { L.ball(5.4, -0.4, 8 * sz, 7 * sz, 0.1); L.tube([[-3, 0, 3], [1, 0, 4]]); });
    K.part(gem(-0.95), { out: false, drop: 0 }, (L) => L.ell(5, -0.6, 5.4 * sz, 4.6 * sz, (s, t, x, y) => { const w = Math.sin(s * 3 + TW * q.t) * 0.22; return t < w - 0.5 ? 2 : t < w - 0.24 ? 5 : lit > 0.5 ? (t > 0.5 ? 2 : 3) : t > 0.3 ? 1 : 2; }));
    const P = sm([[12, -1, 3.9], [18, -2.4, 3.2], [24.6, -6.4, 2.4], [29, -13, 1.4], [30, -19, 0.5]], 6); K.part(gem(-1), { out: true, drop: 0, soft: 2 }, (L) => L.limb(P, (t, d) => (d > 0.5 ? 4 : d > -0.1 ? (t > 0.12 && t < 0.74 ? 5 : 3) : d > -0.6 ? 2 : 1)));
    // 毒一滴一滴往下掉
    if (q.W > 0.3 || q.pose === 'idle') K.part(gem(-1), { out: false, drop: 0 }, (L) => { const d = q.pose === 'idle' ? ((q.t * 2) % 1) * 22 : 2; L.dot(30, -19 - d, 5); L.dot(30, -20 - d, 4); L.dot(30, -21 - d, 3); });
  },
};
// ---- 晶石傀儡：像一尊沒雕完的捧鏡石俑。石頭的寬袖和袍子鑿痕很重，縫裡透著光，肩膀和腳邊長出一叢一叢的水晶；雙手捧在胸口的那面圓晶石會照出人的臉 ----
Ink248.D.crystalgolem = {
  w: 74, rig: { k: 'heavy' }, aura: '#80c8f0', rim: 0.26,
  pal: {
    stone: ['#0e0f18', '#262a3a', '#444b5e', '#6a7386', '#98a2b0', '#c8d0d6', '#f4f8fa'],
    dark: ['#0c0d18', '#1d2032', '#33384c', '#4e5468', '#727a8c', '#a0a8b4', '#dce2e6'],
    face: ['#1c1a2a', '#3e3a50', '#686278', '#989098', '#c8c0c2', '#eee8e4', '#ffffff'],
    ice: ['#0c1630', '#1e3a62', '#2e6690', '#4c9abc', '#86cede', '#c8f4f4', '#ffffff'],
    lit: Object.assign(['#1c5c90', '#3490c0', '#64c8e4', '#a4f0f8', '#e0ffff', '#ffffff', '#ffffff'], { raw: 1 }),
    cord: ['#200c12', '#4a1a22', '#842c34', '#b84a48', '#dc7c6a', '#f4b498', '#fff0e0'],
  },
  draw(K, q) {
    const { cl, mix, knee, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), br = S(1), lit = cl(0.3 + 0.24 * S(1, 0.2) + W * 0.7 + A * 0.5), N0 = { drop: 0, out: false };
    const dx = q.mx * 1.6 + W * 2.4 - A * 6 + H * 3, dy = -br * 0.4 + W * 1 + A * 1.4, tw = W * 0.05 - A * 0.13 + H * 0.08, P = (x, y) => { const c = Math.cos(tw), s = Math.sin(tw), X = x - 37, Y = y - 42; return [37 + dx + X * c - Y * s, 42 + dy + X * s + Y * c]; };
    const rough = (o = {}) => Object.assign({ cut: [5.6, 6.4], tilt: 0.24, crack: 0.14, k: 0.6, th: [-0.12, 0.26, 0.6, 0.86] }, o), crys = (x, y, L0, t = 0) => K.part('ice', { drop: 1, soft: 2, tone: t }, (L) => { for (const [a, h, w] of L0) L.rot(x, y, a, () => L.shard(x, y + 1.4, h, w, 3)); });
    // 繞在身邊飄的碎晶：一片一片慢慢翻
    K.part('ice', { drop: 0, soft: 2 }, (L) => { for (let i = 0; i < 8; i++) { const u = (i + q.t) / 8, a = -2.1 + u * 3.9, r = 1 - Math.abs(u - 0.5) * 0.5, x = 45 + Math.cos(a) * 25 * (1 + A * 0.2) + dx * 0.4, y = 37 + Math.sin(a) * 29 + S(1, i * 0.3) * 0.8 + dy * 0.4; if (u < 0.06 || u > 0.94) continue; L.rot(x, y, a + 1.9 + S(1, i * 0.37) * 0.3, () => L.shard(x, y + 3 * r, 7.4 * r, 3.2 * r, 2 + (i & 1))); } });
    // 背上的一大叢水晶
    { const [x, y] = P(44.6, 30); crys(x, y, [[1.16, 10, 3.6], [0.16, 15, 4], [0.84, 15, 4.4], [0.48, 20, 5]].map(([a, h, w]) => [a + tw, h, w])); }
    // 走路露出來的腳尖
    for (const [x, t] of [[43 + q.lb * 3, -0.3], [29.6 - q.lf * 3 - A * 4, 0]]) K.form('dark', { amb: t, k: 0.6, drop: 0 }, (L) => L.tube([[x + 3, 69.6, 2.4], [x - 3.6, 70.4, 1.7]]));
    // 刻在石頭上的線：一道暗的溝，旁邊一道亮的邊
    const carve = (n, rows) => K.part(n, N0, (L) => { for (const a of rows) { L.line(a, 1); L.line(a.slice(0, 2).map(([x, y]) => [x + 1, y]), 4); } });
    // 袍子：上面窄、下面寬的一大塊石頭，刻幾道衣褶，下緣缺了幾個角
    const sw = (i) => S(1, i * 0.13) * 0.4 - W * 1 + A * 2, hemX = dx * 0.5;
    K.form('dark', rough({ amb: -0.14 }), (L) => L.slab([P(32, 42), P(43, 42), [54.6 + hemX, 66], [55 + hemX, 69.4], [24 + hemX, 69.6], [24.6 + hemX, 66]], 2.4, 2, { sharp: true }));
    K.form('stone', rough(), (L) => L.slab([P(31, 39), P(43.6, 39), [47.4 + hemX, 52], [52.4 + hemX, 67], [49 + hemX, 69.4], [47.6 + hemX, 72], [41.4 + hemX, 72.2], [40 + hemX, 70.4], [37.6 + hemX, 72.4], [30.6 + hemX, 72], [27.4 + hemX, 69.6], [26.4 + hemX, 64], [28.6 + hemX, 52]], 4.4, 3, { sharp: true }));
    carve('stone', [[P(34.6, 43), [33 + hemX, 57], [31.4 + hemX, 70]], [P(41.4, 43), [44.4 + hemX, 57], [46.6 + hemX, 69]], [[37 + hemX, 54], [37.6 + hemX, 62], [36.6 + hemX, 71]], [[41 + hemX, 62], [41.8 + hemX, 71]]]);
    // 身子：交領的長袍，束著寬腰帶
    const T = (a) => a.map(([x, y]) => P(x, y));
    K.form('stone', rough({ cut: [4.6, 5] }), (L) => L.slab(T([[30.6, 40], [30, 33], [29.4, 27], [33, 22.6], [42, 22.4], [46, 26], [45, 33], [43.8, 40]]), 3.4, 3, { sharp: true }));
    // 交領：兩道寬寬的領緣，右邊壓左邊
    K.part('face', { drop: 1, soft: true }, (L) => { L.poly(T([[33, 23], [35.4, 22], [38.4, 27.4], [36.8, 29.6]]), 3); L.poly(T([[40.6, 21.8], [43.4, 23.4], [39.6, 30.4], [33.4, 37.6], [31.6, 36], [37.2, 29]]), (u, v) => ((u - dx) * 0.9 + (v - dy) * 0.6 < 51.6 ? 5 : 3)); });
    K.form('dark', { k: 0.6, amb: 0.1, cut: [4, 4], tilt: 0.14, crack: 0 }, (L) => L.tube([[...P(31.6, 39.4), 1.9], [...P(37, 40.4), 2.2], [...P(43, 39.2), 1.9]]));
    // 紅繩繫的玉佩，是後來的人替它掛上去的
    { const [x, y] = P(40.6, 41); K.at(x, y, S(1, 0.6) * 0.09 - W * 0.12 + A * 0.4, () => { K.part('cord', N0, (L) => L.line([[0, 0], [0, 4]], 4)); K.part('face', { drop: 0, soft: 2 }, (L) => L.ell(0, 6.6, 2.2, 2.4, (s, t) => (s * s + t * t < 0.16 ? 1 : s + t < 0 ? 5 : 3))); K.part('cord', { drop: 0, soft: 2 }, (L) => { const w = S(1, 0.8) * 0.6; L.poly([[-1, 9], [1, 9], [1.7 + w, 17], [-1.5 + w, 17]], (u) => (u < 0 ? 4 : 2)); }); }); }
    // 袖子：手收在袖子裡，寬寬的袖口一直垂到膝蓋。s 肩、h 手、L0 垂多長、gx 往後飄多少
    const sleeve = (n, s, h, L0, gx, amb, ph) => { const e = knee(s[0], s[1], h[0], h[1], 12, 16, -1), M = (k) => [mix(h[0], e[0], k), mix(h[1], e[1], k)], B = (x, y) => [h[0] + x + gx + S(1, ph) * 0.4, h[1] + L0 + y];
      K.form(n, rough({ amb }), (L) => L.slab([[h[0] - 1.8, h[1] - 0.6], M(0.4), [e[0] + 2.6, e[1] - 0.6], [mix(e[0], B(12, -4)[0], 0.5), mix(e[1], B(12, -4)[1], 0.5)], B(11.6, -4.4), B(9.4, -1), B(8, 1.6), B(4, 2), B(2.6, 0), B(0.4, 1), B(-1, -2)], 3, 2.4, { sharp: true }));
      const a = M(0.3), b = M(0.74), bow = (p, t, k) => [[p[0], p[1] + 3], [mix(p[0], t[0], 0.5) - k, mix(p[1], t[1], 0.5)], t]; carve(n, [bow(a, B(3.4, -1), 0.4), bow(b, B(7.6, -2), 1)]);
      K.form(n, rough({ amb: amb + 0.08, k: 1, cut: [4.4, 4.4] }), (L) => L.tube([[s[0], s[1], 3.5], [e[0], e[1], 3.3], [h[0], h[1], 2.7]])); };
    const hx = mix(mix(25.4, 22, W), 13.6, A) + dx, hy = mix(mix(34.4, 24.6, W), 35.4, A) + dy + S(1, 0.12) * 0.5, L1 = mix(mix(21, 26, W), 18, A), gx = A * 8 - W * 0.6 + H * -2, sn = P(44, 28);
    sleeve('dark', P(32, 27.4), [hx - 2.6, hy - 0.4], L1 - 1.4, gx * 1.15, -0.1, 0.24);
    // 出手的時候，晶石後面刺出一圈長晶
    const mx = hx - 2.2 - A * 3, my = hy - 6.8 - W * 1.4 + A * 2.4, r = 5 + lit * 0.5;
    if (A > 0.12) crys(mx, my, [[0.62, 11, 3], [-0.66, 11, 3], [0.32, 17, 3.8], [-0.34, 17, 3.8], [0, 23, 4.6]].map(([a, l, w]) => [a - Math.PI / 2, l * Math.min(1, A * 1.2), w]));
    // 捧著的圓晶石：磨得像鏡子一樣，會照出人影
    K.part('ice', { drop: 0, soft: 2 }, (L) => L.ell(mx, my, r + 1.3, r + 1.5, (s, t) => (s + t < -0.5 ? 5 : s + t < 0.4 ? 3 : 1)));
    K.part('lit', N0, (L) => { const c = Math.round(lit * 1.7); L.ell(mx, my, r, r + 0.2, (s, t) => { const g = s * 0.7 + t * 0.8; return g < -0.62 ? c + 3 : g < -0.02 ? c + 2 : g < 0.6 ? c + 1 : c; }); L.line([[mx - r * 0.55, my + r * 0.3], [mx + r * 0.3, my - r * 0.55]], 5); L.line([[mx - r * 0.1, my + r * 0.5], [mx + r * 0.5, my - r * 0.1]], Math.min(5, c + 3)); });
    if (W > 0.3) K.part('lit', N0, (L) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, d = r + 3.4 + (i & 1) * 1.6 + S(2, i * 0.3); L.line([[mx + Math.cos(a) * d, my + Math.sin(a) * d], [mx + Math.cos(a) * (d + 2 * W), my + Math.sin(a) * (d + 2 * W)]], 2 + (i & 1)); } });
    // 頭：一張安靜的石臉，低頭看著鏡子；髮髻上插一支長晶簪
    const nk = P(36.4, 23.4); K.at(nk[0], nk[1], tw * 0.5 + q.hd * 0.4 - W * 0.07 + A * 0.12 + S(1, 0.4) * 0.015, () => {
      K.form('face', { k: 0.6, amb: -0.24, drop: 0 }, (L) => L.tube([[0.6, -4, 2.3], [1.2, 1.6, 2.9]]));
      K.part('face', { drop: 1, soft: true }, (L) => L.blob([[-3.9, -7.4], [-3, -11], [0.6, -12], [3.4, -9.6], [3.4, -5.4], [1.2, -2], [-1.4, -1], [-3.3, -3.6]], (u, v) => (u < -1.4 ? 5 : u < 1.4 ? 4 : 3), 4));
      K.part('dark', { drop: 1, soft: true }, (L) => { L.poly([[-4.2, -8.4], [-3.8, -11.4], [-1, -13.6], [3, -13.2], [5.8, -10.2], [6, -6.4], [4.6, -3.6], [3.2, -4.6], [3.4, -8], [0.6, -10.8], [-2.2, -10.4]], (u, v) => (v < -12 ? 5 : u < 1 ? 4 : u < 4 ? 3 : 2)); });
      K.form('dark', { k: 0.6, cut: [3, 2.4], tilt: 0.14, crack: 0 }, (L) => { L.ball(3, -16.4, 3.9, 2.9, -0.34); L.ball(1.4, -13.4, 2.4, 1.2, 0, { k: 0.4 }); });
      K.part('face', N0, (L) => { L.line([[-3.4, -6.4], [-2, -6]], 1); L.line([[0, -6], [1.6, -6.4]], 1); L.dot(-1.4, -3, 2); L.dot(-0.6, -3, 2); L.line([[2.4, -9.4], [1.8, -7.4], [2.6, -5]], 2); });
      K.part('lit', N0, (L) => { const c = 2 + Math.round(lit * 2); if (W > 0.2 || A > 0.2) { L.dot(-2.6, -6, 5); L.dot(0.8, -6, 5); } L.line([[-1, -9], [-1, -8]], c); L.line([[-3, -14.6], [6.8, -15.8]], 4); L.dot(-3.6, -14.6, 5); });
      { const w = S(2, 0.2) * 0.7 + A * 3; K.part('cord', N0, (L) => L.line([[6.8, -15], [6.8 + w * 0.5, -11.6], [6.8 + w, -9.6]], 3)); K.part('lit', N0, (L) => { L.dot(6.8 + w * 0.5, -12.4, 4); L.dot(6.8 + w, -9, 4); L.dot(6.8 + w, -8, 3); }); }
    });
    sleeve('stone', sn, [hx, hy], L1, gx, 0.04, 0.1);
    // 石頭縫裡透出來的光
    K.part('lit', N0, (L) => { const c = Math.round(lit * 1.8), R = (o) => o.map(([x, y]) => [x + dx * 0.5 + sw(2), y]); L.line(R([[44.6, 47], [43, 51], [45, 55], [44, 59]]), c, true); L.line(R([[45, 55], [48, 57.6]]), c, true); L.line(T([[45, 30], [42.6, 33], [43.6, 36]]), c, true); });
    // 腳邊和肩膀前面的小晶
    crys(51.6 + dx * 0.4, 69.6, [[0.9, 7, 2.8], [-0.1, 8, 3], [0.4, 11, 3.6]]); { const [x, y] = P(46.6, 26.4); crys(x, y, [[1.02, 7, 2.8], [0.5, 8.6, 3.2]].map(([a, h, w]) => [a + tw, h, w])); }
    // 被打到會掉幾小塊
    if (H > 0.05) K.part('stone', { drop: 0, soft: 2 }, (L) => { for (let i = 0; i < 5; i++) { const a = i * 1.7, d = (1.3 - H) * 16, x = 40 + dx + Math.cos(a) * d, y = 32 + dy + Math.sin(a) * d * 0.6 + d * 0.5; L.rot(x, y, a, () => L.poly([[x - 1.4, y], [x + 1.2, y - 1.2], [x + 0.6, y + 2]], 4)); } });
  },
};
// ---- 赤焰螭：沒有角的小龍，在熔岩裡游來游去。身子細長、脖子挺著，鬃毛和尾巴尖都是火 ----
Ink248.D.lavalizard = {
  w: 68, rig: { k: 'beast' }, aura: '#ffa050', rim: 0.24,
  pal: {
    hide: ['#1c080c', '#4a1214', '#802318', '#b8401e', '#e26e2c', '#fa9f50', '#ffdc9c'],
    pale: ['#2a1208', '#70401c', '#b0762e', '#dcac50', '#f4d488', '#fff0c0', '#fffdf0'],
    fire: Object.assign(['#7a1808', '#c83c0c', '#f4761a', '#ffa82c', '#ffd458', '#fff4b4', '#ffffff'], { raw: 1 }),
    horn: ['#1e1612', '#5a4a3c', '#948068', '#c4b292', '#e6d8b8', '#faf2dc', '#ffffff'],
    eye: Object.assign(['#140406', '#5a2408', '#2c8a78', '#6ae0c0', '#d8fff0', '#ffffff', '#ffffff'], { raw: 1 }),
    maw: Object.assign(['#1c0408', '#4a0e14', '#8c2a2a', '#c8584c', '#f0a088', '#fff4e0', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    const { cl, sm, mix, along, scales, lock, TW } = Ink248, { W, A, H } = q, D = Ink248.D.lavalizard, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), br = S(2);
    const mixP = (a, b, k) => a.map((p, i) => p.map((v, j) => mix(v, b[i][j], k))), f = q.pose === 'idle' ? q.t : q.fr * 0.14;
    let P = [[15, 24, 3.4], [22, 20.6, 3.6], [28.6, 25, 4.1], [31, 34.6, 5.2], [37.6, 42.4, 4.7], [49, 44.4, 5.1], [57.6, 41, 3.7], [62.6, 32.6, 2.9], [58.6, 23.6, 2.3], [61.6, 14, 1.7], [69.6, 9.4, 0.9]];
    P = mixP(P, [[21, 26, 3.4], [27.6, 21.6, 3.6], [34, 26, 4.1], [34.6, 36.6, 5.2], [39.6, 45, 4.7], [50, 46.6, 5.1], [58.6, 42, 3.7], [62, 32.6, 2.9], [56.6, 25, 2.3], [58, 15, 1.7], [66, 10, 0.9]], W);
    P = mixP(P, [[5, 31, 3.4], [13, 27.6, 3.6], [21.6, 29.6, 4.1], [27, 36.6, 5.2], [35.6, 42.6, 4.7], [47, 43, 5.1], [56, 40.6, 3.7], [63.6, 35, 2.9], [66, 26, 2.3], [72, 20, 1.7], [80, 20, 0.9]], A);
    P = mixP(P, [[20, 19, 3.4], [27, 18, 3.6], [32.6, 24, 4.1], [33.6, 34.6, 5.2], [39, 42.6, 4.7], [50, 45, 5.1], [58.6, 42.6, 3.7], [64, 35, 2.9], [61, 26, 2.3], [63, 16, 1.7], [70, 11, 0.9]], H);
    P = P.map(([x, y, r], i) => [x + (i > 6 ? S(1, -i * 0.14) * (i - 6) * 1.1 : i < 3 ? S(1, 0.2) * 0.7 : 0), y + (i > 2 && i < 6 ? br * 0.3 : i < 3 ? S(1, 0.45) * 0.8 : S(1, 0.3 - i * 0.14) * 0.6), r + (i === 3 ? br * 0.2 : 0)]);
    const B = sm(P, 6), at = (u) => along(B, u), tip = at(0.985);
    // 尾巴尖和背上的火鬃：先畫，身體蓋在根部上面
    K.part('fire', { drop: 0, soft: 2 }, (L) => {
      for (const [o, l, r, b] of [[-0.62, 9, 2.2, -0.5], [0.5, 9, 2, 0.1], [-0.28, 14, 2.9, -0.7], [0.2, 13, 2.7, -0.5], [-0.04, 19, 3.2, -0.7]]) lock(L, tip[0] - Math.cos(tip[3]) * 2, tip[1] - Math.sin(tip[3]) * 2, tip[3] + o, l * (1 + W * 0.3), r, b, f * 2 + o * 0.3, [5, 4, 3, 2], 0.4);
      for (let i = 20; i >= 0; i--) { const u = 0.06 + i * 0.041, [x, y, r, a] = at(u), m = a - Math.PI / 2, h = (i < 7 ? 15 - Math.abs(i - 2.6) * 1.1 : 9 - (i - 7) * 0.3) * (1 + W * 0.25 + 0.1 * S(2, i * 0.13)); lock(L, x + Math.cos(m) * (r - 1.3), y + Math.sin(m) * (r - 1.3), m + 0.6 + 0.14 * Math.sin(i * 2.2), h, h * 0.17 + 0.5, 0.9, f * 2 - i * 0.11, [5, 4, 3, 2], 0.4); }
    });
    const paw = (L, x, y, z, d = -1) => [[-4.4, -1.2], [-6, 0.6], [-4.4, 2.2]].forEach(([a, b]) => L.tube([[x, y, 1.3, z], [x + d * -a * 0.55, y + b * 0.3 - 0.6, 1, z], [x + d * -a, y + b, 0.6, z]], { k: 0.3, id: 2 })), claws = (x, y, tone, d = -1) => K.part('horn', { drop: 0, soft: 2, tone }, (L) => { for (const [a, b] of [[-4.4, -1.2], [-6, 0.6], [-4.4, 2.2]]) L.limb([[x + d * -a, y + b, 0.7], [x + d * -a * 1.34, y + b + 1.3, 0.35]], 5); });
    const tex = (u, v, id, x, y) => (id === 0 ? scales(u, Math.asin(cl(v, -1, 1)) * 5, 4.4, 0.22) : 0), lift = 1 - cl(A * 1.4), dx = P[3][0] - 31, dy = P[3][1] - 34.6;
    // 遠的兩隻腳：前腳抬在胸前
    { const fx = mix(13, 4, A) + dx * 0.6 - W * 2, fy = mix(38.6, 52, A) - W * 5 + S(1, 0.1) * 0.8; K.form('hide', { amb: -0.28, k: 1 }, (L) => { L.tube([[29 + dx, 37 + dy, 3.1], [20.6 + dx * 0.7, 43.6 - A * 2, 2.2], [fx, fy, 1.5]]); L.rot(fx, fy, 0.9 * lift * -1, () => paw(L, fx, fy, 0)); L.tube([[51, 46, 3.6], [58.4, 53.6, 2.4], [55.6, 60.6, 1.5], [54, 64.4, 1.3]]); paw(L, 54, 64.6, 0); }); K.rot(fx, fy, -0.9 * lift, () => claws(fx, fy, -1)); claws(54, 64.6, -1); }
    // 身體：背上赤紅、肚子淡金
    K.form('hide', { k: 2, th: [-0.24, 0.18, 0.6, 0.86], mat: (u, v, id) => (id === 0 && v > 0.42 ? 'pale' : null), tex: (u, v, id, x, y) => (id === 0 && v > 0.42 ? ((u / 2.9) % 1 < 0.34 ? -0.4 : 0.16) : tex(u, v, id, x, y)) }, (L) => {
      L.tube(B); L.ball(31 + dx, 36.6 + dy, 4.4, 5.6, 0.2, { z: 1.8, id: 1 }); L.ball(50, 46, 5.4, 5.2, -0.3, { z: 2, id: 1 });
      const fx = 25.4 - A * 3 - q.lf * 2, hx = 46 + q.lb * 2; L.tube([[31.4 + dx, 38 + dy, 3.4, 2.4], [35 + dx * 0.6, 47.6, 2.3, 4], [28.6 + dx * 0.3, 56, 1.7, 4], [fx, 64, 1.35, 4]], { id: 2, k: 1.4 }); paw(L, fx, 64.4, 4); L.tube([[50, 47, 4.3, 2.4], [42.6, 54.6, 2.9, 4], [50.6, 60.4, 1.9, 4], [hx, 65, 1.4, 4]], { id: 2, k: 1.4 }); paw(L, hx, 65.4, 4);
    });
    claws(25.4 - A * 3 - q.lf * 2, 64.4, 0); claws(46 + q.lb * 2, 65.4, 0);
    // 手肘和膝蓋後面也各有一小撮火
    K.part('fire', { drop: 0, soft: 2 }, (L) => { lock(L, 36 + dx * 0.6, 47.4, 0.1, 7, 1.5, -0.7, f * 2 + 0.3, [5, 4, 3, 2], 0.4); lock(L, 52, 59.6, 0.1, 6, 1.4, -0.7, f * 2 + 0.6, [5, 4, 3, 2], 0.4); });
    const h = P[0], ha = Math.atan2(P[1][1] - h[1], P[1][0] - h[0]); K.at(h[0] + 1.6, h[1] + 0.4, ha * 0.5 + 0.2 + q.hd * 0.6 + W * 0.24 - A * 0.12 + H * 0.2, () => D.head(K, q, cl(A * 1.1 + H * 0.3), f, S));
  },
  // 頭：短短的吻、圓耳朵、沒有角；眼睛是涼涼的青色，跟一身的火相反
  head(K, q, open, f, S) {
    const { lock, sm } = Ink248, blink = q.H > 0.4 || (q.pose === 'idle' && q.t > 0.8 && q.t < 0.86), jaw = open * 0.5;
    const wh = (x, y, a, n, ph) => K.part('pale', { drop: 0, out: false }, (L) => L.line(Ink248.chain(x, y, a, 12, n / 12, (u) => (u < 0.3 ? 0.3 : 0.02) + 0.14 * Math.cos(Ink248.TW * (ph - u)) * (0.3 + u)), (i) => (i < 5 ? 5 : i < 9 ? 4 : 3))); wh(-13, 0.6, 2.6, 14, f + 0.4);
    K.part('fire', { drop: 0, soft: 2 }, (L) => { for (const [x, y, a, l, r, b] of [[-1, 4, 1.4, 7, 1.4, -0.8], [0.6, 2.6, 0.8, 10, 1.7, -0.5], [0.6, -3.6, -0.5, 11, 1.8, 0.6], [1.6, 0, 0.2, 13, 2, 0.1]]) lock(L, x, y, a, l, r, b, f * 2 + y * 0.1, [5, 4, 3, 2], 0.4); });
    if (open > 0.1) K.part('maw', { out: false, drop: 0 }, (L) => { L.poly([[-1, 0.6], [-14, 0.6], [-11.6, 2 + open * 6], [-2, 3.6 + open]], 1); L.limb([[-4, 2.4 + open, 0.9], [-9, 2 + open * 2.6, 0.7]], 3); });
    K.form('hide', { k: 1, mat: (u, v, id) => (v < 0.1 ? 'pale' : null) }, (L) => L.rot(-1.4, 1.4, -jaw, () => L.tube([[-0.6, 2.4, 2.1], [-6, 3, 1.5], [-11.4, 2.3, 0.9]])));
    K.part('fire', { drop: 0, out: false }, (L) => L.rot(-1.4, 1.4, -jaw, () => lock(L, -8.6, 3.6, 1.3, 6, 1, -0.6, f * 2 + 0.1, [5, 4, 3, 2], 0.4)));
    if (q.A > 0.3) { const [X, Y] = K.pos(-9, 2.4), m = K.m; K.m = K.m0; try { K.part('fire', { drop: 0, out: false }, (L) => { for (const [o, l, r, c] of [[0.3, 22, 3.2, [3, 2, 2, 1]], [-0.2, 21, 3, [3, 2, 2, 1]], [0.06, 29, 4, [5, 4, 3, 2]], [0, 19, 2.6, [6, 5, 5, 4]]]) lock(L, X, Y, 2.9 + o, l * q.A, r, -o * 0.7, f + o, c, 0.5); }); } finally { K.m = m; } }
    K.form('hide', { k: 1.4 }, (L) => { L.ball(-2, -0.6, 4.3, 4, 0, { id: 1 }); L.tube([[-2.6, -0.8, 3.5], [-6.6, -0.8, 2.7], [-10.4, -0.3, 2], [-13.6, 0.2, 1.5]], { id: 1 }); L.ball(-13, -1.1, 1.6, 1.3, 0.2, { z: 0.8, id: 1, k: 0.8 }); L.ball(-6, -3.3, 2.8, 1.2, 0.2, { z: 2.6, id: 1, k: 0.8 }); L.ball(-2.4, 2, 2.6, 2.2, 0, { z: 1.4, id: 1 }); });
    K.part('hide', { soft: true, drop: 1 }, (L) => L.blob([[-1, -3.4], [1.6, -7.6], [5.6, -7.4 + S(2) * 0.4], [5, -4], [1.6, -1.8]], (u, v) => (v > -5.2 - (u - 2) * 0.1 && u > 1.2 ? 2 : 4), 4));
    K.part('hide', { out: false, drop: 0 }, (L) => { if (open < 0.1) L.line(sm([[-14.4, 1.5], [-10, 1.7], [-6.4, 2.2], [-3.8, 3.4]], 3), 0, false); L.dot(-13.6, -1, 0); });
    K.part('eye', { out: false, drop: 0 }, (L) => { if (blink) L.stamp(-6, -1.2, ['ooo'], { o: 0 }); else L.stamp(-6, -1.4, ['ooo  ', 'oykoo', ' yy  '], { o: 0, y: 3, k: 0 }); });
    wh(-13, 1, 2.3, 17, f);
  },
};
// ---- 炎魂：礦坑裡沒散掉的一縷魂，被地火燒成了火的樣子。看得出是個穿長袍、籠著袖子的人，頭髮一直往上燒，下半身散成一條一條的火 ----
Ink248.D.emberling = {
  w: 50, rig: { k: 'flame' }, aura: '#ff9440', rim: 0.2, fly: 1,
  pal: {
    fire: Object.assign(['#3e0a10', '#7a1612', '#b83014', '#e65e1a', '#ff9a30', '#ffd470', '#fff6d0'], { raw: 1 }),
    hair: Object.assign(['#3e0a10', '#701412', '#b02c14', '#e05a1a', '#ff9630', '#ffd070', '#fff6d0'], { raw: 1 }),
    skin: Object.assign(['#7a2a14', '#c8702c', '#f0b45c', '#ffe09c', '#fff4cc', '#fffdf0', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    const { cl, mix, lock, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle', ph = idle ? q.t : q.fr * 0.11, B0 = { soft: 2, drop: 0 }, N0 = { out: false, drop: 0 };
    const dx = q.mx * 1.6 - A * 6 + W * 3 + H * 3, dy = S(1) * 1.3 + W * 1.6 - A * 1, ln = -A * 0.34 + H * 0.24 + W * 0.08, fl = (y, k = 1) => Math.sin(TW * (ph - y * 0.028)) * Math.max(0, y) * 0.07 * k + y * y * 0.006 * (1 + A * 1.4);
    K.mov(23.6 + dx, 22 + dy, () => K.rot(0, 0, ln, () => {
      const G = (a) => a.map(([x, y]) => [x + fl(y), y]);
      // 背後：往上燒的長頭髮
      K.part('hair', B0, (L) => { for (const [x, y, a, l, r, b, o] of [[2.6, -5, -0.5, 15, 2.4, -0.9, 0.5], [2, -7, -0.95, 19, 2.8, -0.6, 0.2], [0.4, -9, -1.36, 20, 2.9, -0.1, 0], [-1.4, -8, -1.8, 13, 2.2, 0.5, 0.34]]) lock(L, x, y, a + H * 0.4 + A * 0.5, l * (1 + W * 0.2), r, b, ph * 2 + o, [3, 3, 2, 1], 0.5); });
      // 袍子：上面亮、越往下越暗，最底下分成幾道火
      K.part('fire', B0, (L) => {
        for (const [x, y, a, l, r, o] of [[-3.2, 19, 1.5, 10, 2.8, 0.1], [0.8, 19, 1.3, 15, 3.6, 0.35], [4.6, 18, 1, 15, 3.2, 0.6]]) lock(L, x + fl(y), y, a - A * 0.3, l, r, -0.8, ph * 2 + o, [3, 2, 2, 1], 0.34);
        for (const [x, y, a, l, r, o] of [[7, 10, -0.9, 10, 2.2, 0.2], [7.6, 15, -0.5, 9, 2.2, 0.5], [-6.6, 12, -1.9, 8, 1.8, 0.7]]) lock(L, x + fl(y), y, a + H * 0.5, l, r, -0.4, ph * 2 + o, [3, 3, 2, 1], 0.4);
        L.blob(G([[-2.2, -0.6], [-5.4, 1.8], [-7.4, 8], [-7.4, 14], [-5.4, 19], [-3, 24], [1, 23], [5, 24], [7.4, 18], [8.4, 12], [7.2, 5], [4.6, 1], [2, -0.6]]), (u, v) => { const x = u - fl(v), k = (v < 6 ? 4 : v < 14 ? 3 : v < 20 ? 3 : 2) + (x < -3.4 && v < 15 ? 1 : 0) - (x > 3.6 ? 1 : 0); return cl(k, 1, 5); }, 5);
      });
      // 衣襟和袖子的褶
      K.part('fire', N0, (L) => { L.line(G([[2.2, -0.4], [0.2, 3], [-2.4, 6]]), 5); L.line(G([[-2.2, -0.4], [-0.6, 2]]), 2); L.line(G([[0.8, 3.4], [-1.6, 6.6]]), 2); L.line(G([[3.2, 15], [3.6, 19], [3, 23]]), 1); L.line(G([[-1, 15], [-1.2, 19], [-2, 22]]), 2); });
      // 籠在身前的兩隻袖子；蓄力的時候捧起一團火，出手往前一送
      const hx = mix(mix(-3.6, -5.4, W), -13, A), hy = mix(mix(9.6, 4, W), 4.4, A) + S(1, 0.2) * 0.4;
      K.part('fire', B0, (L) => { L.blob([[-5.4, 2.4], [-7.4, 6], [hx - 2.4, hy - 1.6], [hx - 2.8, hy + 2], [mix(-4.6, hx + 2, A * 0.5), hy + 8.4 + fl(hy + 8)], [-1, hy + 5 - A * 2], [-1.6, 5]], (u, v) => (v > hy + 4.4 ? 2 : u < -4 ? 4 : 3), 5); });
      K.part('fire', B0, (L) => { L.blob([[4.8, 2.4], [7.6, 6.4], [4.6, hy + 2.4], [hx + 2.6, hy + 2.6], [hx - 1, hy + 2.2], [hx - 0.6, hy - 1.8], [1, hy - 1.6], [2.4, 4.4]], (u, v) => (v < hy - 0.4 ? 5 : v < hy + 1.2 ? 4 : 3), 5); lock(L, 4.4 + fl(hy) * 0.4, hy + 2, 1.5 - A * 0.9, 11, 2.6, -0.4, ph * 2, [3, 3, 2, 1], 0.4); lock(L, 1, hy + 2, 1.66 - A * 0.9, 9, 2.2, -0.3, ph * 2 + 0.3, [3, 3, 2, 1], 0.4); });
      if (W > 0.1) K.part('skin', N0, (L) => { const r = 1.6 + W * 2, x = hx - 2, y = hy - 4.4 - W; L.ell(x, y, r + 1.2, r + 1.4, 2); L.ell(x, y, r, r + 0.2, 4); lock(L, x, y - r * 0.6, -1.5, 7, 1.6, 0.3, ph * 2, [4, 3, 2, 2], 0.5); });
      if (A > 0.12) K.part('skin', B0, (L) => { for (const [a, l, r, o] of [[3.34, 14, 2.2, 0.2], [2.94, 12, 2, 0.5], [3.14, 20, 3.1, 0]]) lock(L, hx - 1, hy, a - ln, l * Math.min(1, A * 1.3), r, 0, ph * 2 + o, [4, 3, 2, 1], 0.4); });
      // 頭：小小一張臉，眼睛垂著
      K.at(-0.6, -2, q.hd * 0.4 + W * 0.1 - A * 0.06 + S(1, 0.3) * 0.02 - ln * 0.5, () => {
        K.part('skin', N0, (L) => L.poly([[-1.2, -1], [1.6, -1], [1.8, 2.4], [-1, 2.4]], 2));
        K.part('hair', N0, (L) => { L.blob([[-3.6, -3.4], [-3.8, -7], [-1.6, -10], [1.8, -10], [4, -7], [4, -2], [3, 2.6], [2.2, -1.6], [2.2, -5], [0.2, -7], [-2.2, -5.8]], (u, v) => (v < -7.6 ? (u < 0.6 ? 5 : 4) : u < 0 ? 4 : 3), 5); });
        K.part('skin', N0, (L) => L.stamp(-0.3, -3.4, W > 0.3 || A > 0.2 ? ['344433 ', '4444332', '4b44b33', '4d44d32', '4444433', ' 444432', '  4432 ', '   32  '] : ['344433 ', '4444332', '4444433', '4dd4dd2', '4444433', ' 444432', '  4432 ', '   32  '], { 2: 2, 3: 3, 4: 4, d: 0, b: 1 }));
      });
    }));
    // 飄上去的幾點火星
    if (idle) K.part('fire', N0, (L) => { for (let i = 0; i < 4; i++) { const u = (q.t + i * 0.25) % 1; L.dot(16 + i * 6 + S(1, i * 0.3) * 2 + u * 4, 40 - u * 36, u < 0.4 ? 5 : u < 0.7 ? 4 : 3); } });
  },
};
// ---- 地心火蓮：長在岩漿裡的紅蓮。花瓣一層一層，根是深紅、尖端是金的，花心蓮蓬上浮著一顆燒著的珠子，旁邊兩片燒得發黑的荷葉 ----
Ink248.D.veindrake = {
  w: 70, rig: { k: 'tree' }, aura: '#ff8a50', rim: 0.2,
  pal: {
    petal: ['#22060e', '#4c0d1c', '#7e1626', '#b42a30', '#de5440', '#f89a5c', '#ffe4a4'],
    gold: Object.assign(['#4a1e08', '#8a4410', '#cc7e1c', '#f4b83c', '#ffe084', '#fffbd8', '#ffffff'], { raw: 1 }),
    fire: Object.assign(['#6a140c', '#b02c10', '#ec6018', '#ffa034', '#ffdc74', '#fffbd4', '#ffffff'], { raw: 1 }),
    leaf: ['#0a0a10', '#18161e', '#2a262e', '#403a40', '#5e5452', '#8a7c70', '#c8b8a0'],
    stem: ['#12080c', '#281418', '#442226', '#663636', '#8c5248', '#b8806a', '#e8c0a0'],
  },
  draw(K, q) {
    const { cl, sm, lock, along, TW } = Ink248, { W, A, H } = q, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle', ph = idle ? q.t : q.fr * 0.1, N0 = { out: false, drop: 0 };
    const sw = S(1, 0.1) * 1 + W * 2 - A * 5 + H * 3, cx = 34 + sw, cy = 33 + S(1) * 0.5 + W * 3 - A * 1, tilt = sw * 0.016 - A * 0.14, op = 1 + S(1, 0.25) * 0.03 - W * 0.42 + A * 0.2, lit = cl(0.4 + 0.3 * S(1, 0.3) + W * 0.6 + A * 0.6);
    // 一片花瓣：從花心往角度 a 長出去（0 是正上方），l 多長、w 多寬、cv 往外翻多少
    const petal = (a, l, w, cv, t, x0 = 0, y0 = 0) => { const s = a < 0 ? -1 : 1; K.at(x0, y0, a * op, () => K.part('petal', { soft: true, drop: 1, tone: t }, (L) => { const c = (v) => s * cv * Math.pow(cl(-v / l), 2) * l; L.fill(-w - Math.abs(cv) * l - 1, -l, w + Math.abs(cv) * l + 1, 1, (u, v) => { const k = -v / l; if (k < 0 || k > 1) return 0; const r = w / 2 * Math.pow(Math.sin(Math.PI * Math.pow(cl(k * 0.94 + 0.05), 0.8)), 0.72) * (k > 0.8 ? 1 - (k - 0.8) * 1.5 : 1), d = (u - c(v)) / Math.max(0.5, r); if (Math.abs(d) > 1) return 0; let n = k < 0.2 ? 2 : k < 0.5 ? 3 : k < 0.8 ? 4 : 5; if (d < -0.55) n++; else if (d > 0.5) n--; if (k < 0.72 && Math.abs(Math.abs(d) - 0.34) < 0.12) n--; if (k > 0.9) return L.c('gold', 4); if (d > 0.8 && k < 0.86) n = Math.min(n, 1); return cl(n, 1, 6); }); })); };
    // 岩漿面上的一圈波紋，和漂在上面的兩片葉子
    K.part('fire', N0, (L) => { for (const [r, c] of [[9 + S(1) * 1, 3], [15 + S(1, 0.2) * 1.4, 2]]) for (let i = 0; i < 40; i++) { const a = i / 40 * TW; if ((i * 7) % 10 < 6) L.dot(36 + Math.cos(a) * r, 66.4 + Math.sin(a) * r * 0.2, c); } });
    const pad = (x, y, rx, ry, t, n) => { K.part('leaf', { soft: true, drop: 1, tone: t }, (L) => L.ell(x, y, rx, ry, (s, v) => { const a = Math.atan2(v, s), r = Math.hypot(s, v); if (Math.abs(a - n) < 0.2 && r > 0.1) return 0; return r > 0.86 ? (v < 0 ? 5 : 2) : v < -0.1 ? 4 : 3; })); K.part('fire', N0, (L) => { for (let i = 0; i < 5; i++) { const a = n + 0.7 + i * 1.2; L.line([[x + Math.cos(a) * rx * 0.16, y + Math.sin(a) * ry * 0.16], [x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * ry * 0.8]], 1 + Math.round(lit * 0.9)); } }); };
    pad(54 + S(1, 0.4) * 0.5, 64.6, 9.6, 2.7, -1, 2.5); pad(17 + S(1, 0.7) * 0.5, 66, 12, 3.2, 0, -0.5);
    // 花莖、一朵還沒開的花苞、一片捲起來的嫩葉
    const ST = sm([[36.4, 66.6, 1.7], [37.4, 56, 1.5], [36 + sw * 0.4, 45, 1.4], [cx, cy + 1, 1.7]], 6), bd = [55 + S(1, 0.55) * 1 - A * 2, 41 + S(1, 0.6) * 0.5], lf = [14.6 + S(1, 0.3) * 1 - A * 3, 50 + S(1, 0.4) * 0.4];
    K.form('stem', { k: 0.5 }, (L) => { L.tube(sm([[45, 65.4, 1.1], [49, 56, 1], [bd[0] + 0.4, bd[1] + 2, 1.1]], 6)); L.tube(sm([[28, 66, 1.1], [21, 60, 0.9], [lf[0], lf[1] + 2, 0.9]], 6)); });
    K.at(bd[0], bd[1] + 2, 0.16 + S(1, 0.5) * 0.04, () => { K.part('petal', { soft: true, drop: 0 }, (L) => L.blob([[-3.4, -3.4], [-2.4, -8], [0.4, -13], [2.8, -8], [3.4, -3.4], [0, 0]], (u, v) => (v < -11 ? 6 : u < -1.4 ? 4 : u < 0.8 ? 3 : 2), 5)); K.part('petal', N0, (L) => { L.line([[-1, -1], [-1.4, -5], [0.3, -11.6]], 2); L.line([[1.4, -1], [1.8, -5], [0.6, -10]], 1); L.dot(0.4, -12.4, L.c('gold', 4)); }); });
    K.at(lf[0], lf[1] + 2, -0.5 + S(1, 0.3) * 0.05, () => { K.part('leaf', { soft: true, drop: 0 }, (L) => L.blob([[0, 1], [-5.4, -2.4], [-6.4, -6], [-2, -4.6], [1, -6.6], [6, -4.4], [4.6, -0.6]], (u, v) => (u < -1 ? 4 : v < -3 ? 3 : 2), 5)); K.part('fire', N0, (L) => { L.line([[0, 0.4], [-4.4, -4]], 1 + Math.round(lit)); L.line([[0, 0.4], [0.6, -5]], 1); L.line([[0, 0.4], [4.4, -3.4]], 1); }); });
    K.form('stem', { k: 0.5, tex: (u) => (Math.floor(u / 5) & 1 ? 0.12 : 0) }, (L) => L.tube(ST)); K.part('stem', N0, (L) => { for (const [u, s] of [[0.2, 1], [0.36, -1], [0.54, 1], [0.7, -1]]) { const [x, y] = along(ST, u); L.line([[x + s * 1.4, y], [x + s * 2.8, y - 1]], 4); } });
    K.at(cx, cy, tilt, () => {
      // 後排、外翻的大花瓣
      for (const [a, l, w, cv] of [[-0.24, 20, 8.6, 0.02], [0.26, 20, 8.6, 0.02], [0, 22, 9, 0]]) petal(a, l, w, cv, -1, 0, -1);
      for (const [a, l, w, cv] of [[-0.78, 20, 8.4, 0.1], [0.8, 20, 8.4, 0.1], [-0.5, 21, 9, 0.06], [0.52, 21, 9, 0.06]]) petal(a, l, w, cv, -1, 0, -0.4);
      // 花心：蓮蓬和珠子，火從裡面往上竄
      K.part('fire', { soft: 2, drop: 0 }, (L) => { const h = 1 + lit * 0.4 + W * 0.3; for (const [x, a, l, r, o] of [[-2.6, -1.76, 10, 2, 0.2], [2.6, -1.36, 11, 2, 0.6], [0, -1.56, 16, 2.8, 0]]) lock(L, x, -8, a - A * 0.7, l * h, r, 0.1, ph * 3 + o, [5, 4, 3, 2], 0.4); });
      K.part('gold', { soft: 2, drop: 1 }, (L) => { L.poly([[-4.6, -6.6], [4.6, -6.6], [2.6, 0], [-2.6, 0]], (u) => (u < -1.6 ? 3 : u < 1.6 ? 2 : 1)); L.ell(0, -6.8, 4.8, 1.7, (s, t) => (t < 0 ? 4 : 3)); for (const [x, y] of [[-2.6, -7], [0, -7.6], [2.6, -7], [-1, -6], [1.4, -6]]) L.dot(x, y, 1); });
      { const r = 2.9 + lit * 0.8, y = -12 - S(1, 0.5) * 0.7 - W * 2; K.part('fire', N0, (L) => { L.ell(0, y, r + 1, r + 1, 3); L.ell(0, y, r, r, 4); L.ell(-0.5, y - 0.6, r * 0.62, r * 0.62, 5); L.dot(-1, y - 1.4, 6); }); }
      // 前排：托著花心的花瓣，最外面的往下垂
      for (const [a, l, w, cv, t] of [[-1.5, 19, 8, 0.14, 0], [1.52, 19, 8, 0.14, -1], [-1.1, 19, 8.8, 0.1, 0], [1.12, 19, 8.8, 0.1, 0], [-0.62, 14, 8.8, 0.1, 0], [0.64, 14, 8.8, 0.1, 0], [-0.2, 10.6, 9, 0.02, 1]]) petal(a, l, w, cv, t, 0, 2.4);
    });
    // 出手：花心的火往左邊捲過去
    if (A > 0.1) K.part('fire', { soft: 2, drop: 0 }, (L) => { for (const [a, l, r, o] of [[2.86, 24, 3, 0.2], [3.4, 20, 2.6, 0.5], [3.12, 30, 3.8, 0]]) lock(L, cx - 3, cy - 11, a, l * Math.min(1, A * 1.2), r, -0.3, ph * 3 + o, [5, 4, 3, 2], 0.5); });
    // 幾點火星和花粉
    if (idle) K.part('fire', N0, (L) => { for (let i = 0; i < 5; i++) { const u = (q.t + i * 0.2) % 1; L.dot(cx - 12 + i * 6 + S(1, i * 0.27) * 2, cy - 12 - u * 18, u < 0.4 ? 4 : u < 0.7 ? 3 : 2); } });
  },
};
// ---- 熔晶巨像：埋在地底守墓的石將軍，比人高三倍。頭小小的、身子像一面山壁，披著一片一片的石甲，兩手按著一把比人還高的石劍；胸口的甲破了一個洞，裡面的火還沒熄，碎掉的那邊肩膀長出燒紅的晶 ----
Ink248.D.magmacolossus = {
  w: 120, rig: { k: 'heavy' }, aura: '#ff8a4a', rim: 0.2,
  pal: {
    stone: ['#110f11', '#2a2729', '#4a4546', '#706963', '#9a9184', '#c8bda8', '#f2e8d0'],
    robe: ['#0d0b0e', '#201c20', '#373134', '#534b4a', '#736963', '#9a8d7e', '#cfc2a8'],
    hair: ['#0c090c', '#1c1618', '#30272a', '#483d3c', '#665850', '#8c7c6a', '#c0b090'],
    hot: Object.assign(['#5a1408', '#a0260c', '#e65410', '#ff9028', '#ffcc54', '#fff6b8', '#ffffff'], { raw: 1 }),
    gem: ['#3a0c0a', '#6e160e', '#ac2c12', '#e65a1c', '#ff9838', '#ffd478', '#fffbd0'],
  },
  draw(K, q) {
    const { cl, mix, knee, hash, TW } = Ink248, { W, A, H } = q, D = Ink248.D.magmacolossus, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), idle = q.pose === 'idle', ph = idle ? q.t : q.fr * 0.1, lit = cl(0.35 + 0.3 * S(1, 0.2) + W * 0.6 + A * 0.6), N0 = { out: false, drop: 0 };
    const dx = q.mx + W * 4 - A * 9 + H * 3, dy = -S(1) * 0.5 + W + A * 3, tw = W * 0.05 - A * 0.13 + H * 0.05, P = (x, y) => { const c = Math.cos(tw), s = Math.sin(tw), X = x - 62, Y = y - 74; return [62 + dx * 0.7 + X * c - Y * s, 74 + dy * 0.6 + X * s + Y * c]; }, T = (a) => a.map(([x, y]) => P(x, y));
    const M = K.m.slice(), X0 = (x) => (x + 0.5 - M[4]) / M[0], Y0 = (y) => (y + 0.5 - M[5]) / M[3], rock = (o) => Object.assign({ cut: [7, 8], tilt: 0.24, crack: 0.16, k: 1, th: [-0.14, 0.24, 0.58, 0.84] }, o), seg = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    // 甲片：一排一排方方的石片，片跟片中間一條縫、上緣亮一點、每片一顆釘，有幾片缺了角
    const lam = (x, y, w, h) => { const r = Math.floor(y / h), b = y / h - r, c = x / w + (r & 1) * 0.5 + 99, a = c % 1, n = hash(Math.floor(c), r, 4); return b > 0.84 || a < 0.12 ? -0.44 : n > 0.86 && a + b > 1.1 ? -0.5 : b < 0.2 ? 0.16 : Math.abs(a - 0.55) < 0.09 && Math.abs(b - 0.45) < 0.09 ? 0.3 : (n - 0.5) * 0.14; };
    const mail = (w, h, top, o) => rock(Object.assign({ cut: [60, 60], tilt: 0, crack: 0, tex: (u, v, id, x, y) => { const Y = Y0(y) - dy * 0.6; return Y > top ? lam(X0(x) - dx * 0.7 + (Y - 74) * tw, Y, w, h) : 0; } }, o));
    // 背後長出來的晶
    K.part('gem', { drop: 0, soft: 2 }, (L) => { for (const [x, y, h, w, a] of [[82, 54, 27, 6, 0.92], [71, 44, 34, 6, 0.08], [80, 52, 40, 6.8, 0.6], [76, 48, 47, 7.6, 0.3]]) { const [X, Y] = P(x, y); L.rot(X, Y, a + tw, () => L.shard(X, Y, h, w, 2)); } });
    // 腿：石柱一樣粗，裹著綁腿、穿方頭靴；踩到的地面裂開、發紅
    K.part('hot', N0, (L) => { const c = Math.round(lit * 1.5); for (const a of [[[22, 118], [27, 119], [31, 118], [37, 119]], [[57, 119], [63, 118], [68, 119]], [[96, 117], [101, 118], [108, 117]], [[27, 119], [25, 121]], [[63, 118], [66, 121], [71, 121]]]) L.line(a, c); });
    const leg = (x, y, amb) => { K.form('robe', rock({ amb, uv: 8, cut: [8, 7], tex: (u) => (u > 12 && (u % 4) < 1 ? -0.34 : u > 12 && (u % 4) < 2 ? 0.14 : 0) }), (L) => L.tube([[mix(62 + dx * 0.5, x, 0.5), 80, 9], [mix(62 + dx * 0.3, x, 0.86), 98, 7.4], [x + 1, y - 6, 6.4]])); K.form('stone', rock({ amb, cut: [5, 5] }), (L) => L.slab([[x + 7.4, y - 8], [x + 8, y], [x - 10.6, y], [x - 11.6, y - 2.6], [x - 9, y - 4.6], [x - 5.6, y - 5.4], [x - 5, y - 8]], 2.2, 2, { sharp: true })); };
    leg(76 + q.lb * 2, 115, -0.16); leg(51 - q.lf * 2 - A * 4, 117.6, 0);
    // 戰袍的下襬，上面壓著一片一片的甲裙
    const hx0 = dx * 0.4; K.form('robe', rock({ cut: [7, 11] }), (L) => L.slab([...T([[47, 76], [78, 76]]), [86 + hx0, 99], [85 + hx0, 106], [78 + hx0, 103.6], [71 + hx0, 107], [61 + hx0, 105], [52 + hx0, 108.4], [44 + hx0, 105], [37 + hx0, 106.6], [38.6 + hx0, 98]], 4, 3, { sharp: true }));
    K.part('robe', N0, (L) => { for (const [a, b, c, d] of [[47, 92, 44, 104], [57, 94, 56, 106], [66, 94, 68, 105], [75, 92, 79, 104]]) { L.line([[a + hx0, b], [c + hx0, d]], 1, false); L.line([[a + 1 + hx0, b], [c + 1 + hx0, d - 3]], 4, false); } });
    K.form('stone', mail(5, 5, 0, {}), (L) => L.slab([...T([[48, 64], [76, 64], [79, 76]]), [82 + hx0, 89], [75 + hx0, 95.6], [68 + hx0, 92.6], [61 + hx0, 97], [53 + hx0, 93], [46 + hx0, 96], [41 + hx0, 90], ...T([[45, 76]])], 3.4, 3, { sharp: true }));
    // 身子：胸前一整塊石板，腰以下是一排一排的甲片
    K.form('stone', mail(5, 5, 50, { k: 3 }), (L) => { L.tube([[...P(62, 70), 13.6], [...P(61.4, 58), 13.6], [...P(61, 48), 15.6], [...P(61, 43), 13.6]], { f: 0.6 }); });
    K.form('hair', rock({ cut: [6, 4], k: 0.4 }), (L) => L.slab(T([[48, 65], [62, 67.4], [76, 65], [76.6, 69.6], [62, 72.2], [47.4, 69.6]]), 1.6, 1.6, { sharp: true }));
    // 胸口的洞：像一座小火爐，火從裡面往上舔
    { const [x, y] = P(60, 54), r = 7 + lit * 0.6; K.part('hair', { soft: 2, drop: 0 }, (L) => L.poly([[x - r - 3, y - 2], [x - r * 0.8, y - r * 0.6], [x - r * 0.7, y - r - 1.6], [x - 1, y - r - 2], [x + 1.4, y - r - 5], [x + r * 0.7, y - r - 1], [x + r + 1, y - 3], [x + r + 4, y + 1.6], [x + r * 0.8, y + r * 0.6], [x + r * 0.5, y + r + 1.6], [x - 1.6, y + r + 0.6], [x - r * 0.9, y + r + 1]], 1));
      K.part('hot', N0, (L) => { L.blob([[x - r, y - 1], [x - r * 0.5, y - r * 0.9], [x + r * 0.4, y - r], [x + r, y], [x + r * 0.6, y + r], [x - r * 0.4, y + r]], (u, v) => (v > y + r * 0.36 ? 3 : v > y - r * 0.2 ? 2 : 1), 3); for (const [a, h, w, o] of [[-4.2, 7, 3.4, 0.5], [-2, 10, 4.4, 0.2], [4.2, 8, 3.4, 0.8], [2.4, 10.6, 4.4, 0.55], [0, 13.6 + lit * 3, 5.6, 0]]) L.flame(x + a, y + r * 0.9, w, h, S(1, o) * 0.05, ph * 3 + o, 5); }); }
    // 岩漿從裂縫裡流下來
    K.part('hot', N0, (L) => { const c = 1 + Math.round(lit * 1.5), R = (a) => { L.line(T(a), (i) => Math.max(1, c - (i >> 2))); }; R([[52, 58], [50, 62], [51, 67], [48, 73], [49, 80], [47, 87]]); R([[67, 48], [71, 45], [72, 41]]); R([[63, 62], [66, 68], [64, 75], [67, 82], [66, 90]]); R([[66, 68], [70, 71], [71, 76]]); R([[54, 48], [50, 45], [49, 41]]); });
    // 領口一圈厚厚的圍巾
    K.form('robe', rock({ cut: [5, 5], k: 1 }), (L) => { L.tube([[...P(45, 44), 5], [...P(52, 38.6), 5], [...P(61, 37), 5.4], [...P(70, 38.6), 5], [...P(78, 44), 5]], { f: 0.7 }); L.tube([[...P(51.6, 36), 2.8], [...P(59, 38.6), 3.6], [...P(67.6, 35.6), 2.8]], { z: 3 }); });
    // 手和劍：平常按在身前；蓄力把劍扛到肩膀後面，另一隻手捏著劍指往前指；出手從頭頂劈下來
    const up = q.pose === 'atk' ? cl(W / 0.6) : 0, hx = mix(mix(mix(53, 84, W), 27, A), 43, up) + dx, hy = mix(mix(mix(69, 47, W), 64, A), 41, up) + dy * 0.6, sa = up > 0.5 ? 2.62 : mix(mix(0, -2.5, W), 1.26, A), aim = q.pose === 'wind' ? cl(W) : 0;
    const arm = (s, h, amb, side, l1, l2, E, k) => { const e = k ? seg(E[0], E[1], k) : knee(s[0], s[1], h[0], h[1], l1, l2, side), b = seg(e, h, 0.8); K.form('robe', rock({ amb, uv: 7, cut: [7, 6], tex: (u) => (Math.abs(u - 13) < 0.6 || Math.abs(u - 17) < 0.6 || Math.abs(u - 21) < 0.6 ? -0.34 : 0) }), (L) => L.tube([[s[0], s[1], 5.8], [e[0], e[1], 5.4], [...seg(e, h, 0.62), 4.6]])); K.form('stone', rock({ amb, uv: 6, cut: [5, 5], tex: (u) => (u < 1.2 ? 0.2 : 0) }), (L) => L.tube([[...seg(e, h, 0.5), 5.2], [b[0], b[1], 4]])); };
    const fh = [mix(hx - 1, 20 + dx, aim), mix(hy + 2, 55 + dy, aim)];
    if (aim > 0.3) K.form('stone', rock({ k: 0.8, cut: [3.4, 4], tilt: 0.1, crack: 0, amb: -0.06 }), (L) => { L.ball(fh[0] - 1, fh[1], 4, 3.4, 0.2); L.ball(fh[0] - 2.4, fh[1] + 2, 2.6, 1.8, 0.3, { id: 3 }); L.tube([[fh[0] - 3, fh[1] - 2, 1.4], [fh[0] - 13, fh[1] - 5.4, 1]], { id: 1 }); L.tube([[fh[0] - 3, fh[1] + 0.2, 1.4], [fh[0] - 12.4, fh[1] - 2.2, 1]], { id: 2 }); });
    arm(P(44.6, 47), fh, -0.16, A > 0.4 || W > 0.4 ? -1 : 1, 15, 17);
    K.at(hx, hy, sa, () => {
      K.form('stone', rock({ cut: [5, 8], tilt: 0.18, k: 0.4, tex: (u, v) => (Math.abs(u - 6) < 0.6 ? -0.4 : Math.abs(u - 7) < 0.6 ? 0.3 : 0) }), (L) => L.slab([[-5.6, 5], [5.6, 5], [5.4, 22], [4.6, 24], [5.2, 27], [5, 41], [0, 49], [-5, 41], [-5, 33], [-4, 31], [-5.2, 28]], 4.6, 2.8, { sharp: true }));
      K.part('hot', N0, (L) => { const c = 1 + Math.round(lit * 1.3 + W); L.line([[0.6, 10], [-1, 14], [1, 19], [-0.6, 24], [0.6, 30], [-0.4, 36]], c); L.line([[1, 19], [3, 21]], Math.max(1, c - 1)); L.line([[-0.6, 24], [-3, 26]], Math.max(1, c - 1)); });
      K.form('hair', rock({ cut: [5, 4], k: 0.6 }), (L) => { L.tube([[-9.4, 4.6, 1.8], [-4, 4, 2.4], [4, 4, 2.4], [9.4, 4.6, 1.8]]); L.tube([[0, 3, 2.2], [0, -12, 2]]); L.ball(0, -14, 3.6, 2.8, 0); });
    });
    arm(P(78.4, 47), [hx + 1, hy - 4], 0.02, A > 0.4 ? 1 : -1, 18, 20, [P(80, 65), P(92, 62)], up ? 0 : cl(W));
    K.form('stone', rock({ k: 0.8, cut: [3.4, 4], tilt: 0.16, crack: 0, amb: 0.06, tex: (u, v) => (v > -0.2 && Math.abs(((u + 1) * 2.1) % 1 - 0.5) > 0.42 ? -0.4 : 0) }), (L) => { L.ball(hx - 0.4, hy + 1.4, 4.6, 3.2, sa); L.ball(hx, hy - 3.8, 4.8, 3.3, sa); });
    // 披膊：四排石片貼著手臂垂下來，一排比一排寬；右邊那塊碎了一角，晶從裡面長出來
    const cape = (x, y, s, amb, a) => { const [X, Y] = P(x, y); K.at(X, Y, a + tw, () => { for (let i = 3; i >= 0; i--) { const w = 6 + i * 0.9, t = i * 5.6, o = s * i * 1.5, cut = s > 0 && !i; K.form('stone', rock({ amb, cut: [60, 60], tilt: 0, crack: 0, drop: 1, tex: (u, v) => { const c = (u / 4.3 + 0.18) % 1; return c < 0.2 ? -0.5 : Math.abs(v - 0.1) < 0.2 && Math.abs(c - 0.6) < 0.14 ? 0.24 : hash(Math.floor(u / 4.3), i, 5 + s) > 0.8 ? -0.16 : 0; } }), (L) => L.slab([[o - w + 0.6, t - 1], ...(cut ? [[o + 1, t - 1.6], [o + 3.4, t + 1.6]] : [[o + w - 0.6, t - 1]]), [o + w, t + 6.8], [o, t + 7.8], [o - w, t + 6.8]], 1.8, 2, { sharp: true })); } }); };
    cape(44, 41, -1, 0, 0.1 + W * 0.14 - A * 0.2); cape(79.4, 41.4, 1, -0.05, -0.1 - W * 0.24 + A * 0.5);
    K.part('gem', { drop: 1, soft: 2 }, (L) => { const [x, y] = P(83, 42); for (const [a, h, w] of [[1.24, 10, 4], [0.1, 11, 3.8], [0.9, 17, 4.8], [0.46, 15, 4.6]]) L.rot(x, y, a + tw, () => L.shard(x, y + 2, h, w, 3)); });
    const nk = P(59, 34); K.at(nk[0], nk[1], tw * 0.5 - 0.1 + q.hd * 0.3 - W * 0.05 + A * 0.1, () => D.head(K, q, S, lit, N0));
    // 肩膀和手肘掉下來的碎石
    K.part('stone', { drop: 0, soft: 2 }, (L) => { for (let i = 0; i < 6; i++) { const u = (q.t * 2 + hash(i, 1, 7)) % 1, x = [28, 41, 97, 88, 23, 101][i] + dx * 0.5, y = [58, 70, 62, 84, 74, 92][i], z = 1 - u * 0.5; if (!idle || u > 0.8) continue; L.poly([[x - 1.3 * z, y + u * u * 44], [x + 1.1 * z, y - 1 + u * u * 44], [x + 0.4 * z, y + 1.5 * z + u * u * 44]], 4); } });
  },
  // 頭：髮髻偏在一邊，臉上裂了一道縫，眼睛閉著
  head(K, q, S, lit, N0) {
    K.form('stone', { amb: -0.2 }, (L) => L.tube([[0.8, 2, 3.4], [0.6, -3, 3.4]]));
    K.form('hair', { k: 1, tex: (u, v, id) => (id === 1 && Math.abs(((v + 1) * 3.2 + u) % 1 - 0.5) > 0.36 ? -0.24 : 0) }, (L) => { L.ball(1.2, -9, 6, 6, 0, { id: 1 }); L.ball(3, -5.4, 4, 4.4, 0); });
    K.form('stone', { k: 1, amb: 0.1, th: [-0.2, 0.14, 0.5, 0.8] }, (L) => { L.ball(-1, -6.6, 4.9, 6, 0.05, {}); L.ball(-1.6, -2.4, 3.4, 3.2, 0, {}); L.tube([[-4.6, -7.4, 0.9], [-5.6, -4.8, 1]]); L.ball(4, -6, 1.2, 2, 0.1, { z: 2 }); });
    K.part('stone', N0, (L) => L.stamp(-1.2, -5, ['  555544  ', ' 55555544 ', '2256522244', '5556555543', q.W > 0.3 || q.A > 0.2 ? '4456444443' : '1156411143', '5556455443', '5566455543', '4566345443', ' 41111144 ', ' 15555414 ', '  542443  ', '   4144   ', '    11    '], { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 }));
    if (q.W > 0.3 || q.A > 0.2) K.part('hot', N0, (L) => L.stamp(-1.2, -5, ['          ', '          ', '          ', '          ', 'aa   aaa  ', '          ', '          ', '          ', '          ', '          ', '          ', '          ', '          '], { a: 4 }));
    K.part('hot', N0, (L) => { const c = 1 + Math.round(lit * 1.3); L.line([[2, -11], [1.2, -9], [2.2, -6], [1.4, -4]], c); });
    // 額上的帶子、髮髻
    K.form('hair', { k: 0.6, amb: 0.08, tex: (u, v) => (Math.abs(((u + v + 2) * 2) % 1 - 0.5) > 0.38 ? -0.24 : 0) }, (L) => L.ball(3.4, -16.4, 3.4, 3.2, 0.2)); K.form('robe', { k: 0.3, amb: 0.16 }, (L) => L.tube([[1, -13.9, 1.1], [5.2, -13.2, 1.1]])); K.form('robe', { k: 0.3, amb: 0.1 }, (L) => L.tube([[-5.4, -11.4, 0.9], [-1, -12.4, 1], [4, -11.2, 1], [6.4, -8.8, 0.9]]));
  },
};
// ---- 熔骨礦屍：死在礦坑深處的礦工。戴著破斗笠、穿著舊短褐，肩膀和手臂長出礦石，提著一盞還亮著的燈籠，拖著鶴嘴鋤往前走 ----
//  礦脈屍王：斗笠上長滿了金色的礦石，肩上的礦也多了一倍
Ink248.D.oreghoul = {
  w: 68, rig: { k: 'zombie' }, aura: '#d8a070', rim: 0.24,
  pal: {
    skin: ['#15100f', '#2e2421', '#4c3f38', '#70604f', '#98866a', '#c2b08e', '#ece0c4'],
    coat: ['#0d1018', '#1c2330', '#2f3a4a', '#485768', '#687a88', '#94a5ac', '#ccd8d6'],
    sash: ['#1c0a0a', '#3e1614', '#66261e', '#8e3a2a', '#b4573c', '#d88258', '#f4bc90'],
    straw: ['#1a1008', '#3c2812', '#66471e', '#946c30', '#be9248', '#e2bc70', '#fae8b0'],
    wood: ['#180d08', '#341e12', '#563620', '#7c5230', '#a47444', '#cca066', '#f0d09c'],
    iron: ['#101016', '#24242e', '#3e3e4a', '#5e5e6a', '#86868e', '#b6b4b4', '#eeeae4'],
    ore: ['#3a0e06', '#7a2208', '#c04a10', '#f0802a', '#ffb050', '#ffe0a0', '#fffff0'],
    lamp: Object.assign(['#3a1408', '#a84a18', '#e88830', '#ffc058', '#ffe494', '#fff8d8', '#ffffff'], { raw: 1 }),
  },
  el: { aura: '#c080ff', pal: { coat: ['#0e0a16', '#211830', '#372a4a', '#524268', '#74628a', '#a08eb4', '#d8ccE4'], ore: ['#4a2606', '#8a5208', '#c88a14', '#f0bc34', '#ffe070', '#fff6b8', '#ffffff'], sash: ['#2a1a06', '#5a3c0e', '#8c641a', '#bc902e', '#e2bc54', '#f8e090', '#fffbe0'] } },
  draw(K, q) {
    const { mix, knee, lock, TW } = Ink248, { W, A, H } = q, D = Ink248.D.oreghoul, el = q.el, S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), br = S(1), fl = 0.5 + 0.5 * Math.sin(q.t * TW * 3 + 1) * Math.cos(q.t * TW * 2);
    const dx = q.mx * 1.4 - A * 5 + H * 3 + W * 2 + S(1, 0.2) * 0.5, dy = br * 0.35 + W * 0.6, lean = (q.ln || 0) * 0.6 - 0.02 - A * 0.16 + W * 0.1 + H * 0.12 + br * 0.008, top = (fn) => K.mov(dx, dy, () => K.rot(33, 48, lean, fn));
    const fold = (k, o) => (u, v, id, x, y) => { const s = Math.sin(x * 0.9 + y * k + o); return s > 0.86 ? -0.22 : s < -0.9 ? 0.14 : 0; };
    const glow = { rim: ['lamp', -1, 0.15, 0.8, 1] };   // 燈籠照在朝左的那一面
    // 腿：褲管捲到小腿，腳上纏著布
    const leg = (x0, y0, x1, y1, amb) => { const k = knee(x0, y0, x1, y1, 11.4, 11.4, 1), c = (a) => [mix(k[0], x1, a), mix(k[1], y1, a)], [a, b] = c(0.26); K.form('skin', { amb: amb, k: 0.8 }, (L) => { L.tube([[k[0], k[1], 1.7], [...c(0.35), 1.75], [x1, y1, 1]]); L.tube([[x1 + 1.2, y1 + 0.6, 1.3], [x1 - 1.6, y1 + 0.9, 1.3], [x1 - 4.8, y1 + 1.6, 0.8]]); }); K.part('skin', { drop: 0, out: false }, (L) => { L.line([[x1 - 3, y1 + 2], [x1 - 4.4, y1 + 2.2]], 1); L.line([[x1 - 1, y1 + 0.2], [x1 - 1, y1 + 1.6]], 2); }); K.form('coat', { amb: amb - 0.1, k: 1, tex: fold(0.2, 1) }, (L) => L.tube([[x0, y0, 3.5], [(x0 + k[0]) / 2, (y0 + k[1]) / 2, 3.2], [k[0], k[1], 2.7], [a, b, 2.7]])); K.part('coat', { drop: 0, soft: 2 }, (L) => L.poly([[a - 2.8, b - 1], [a + 2.8, b - 1], [a + 2.8, b + 3.4], [a + 1.2, b + 1], [a + 0.2, b + 4.6], [a - 1.2, b + 1.2], [a - 2.9, b + 2.8]], (u) => (u < a - 0.6 ? 3 : 1))); };
    leg(31.6 + dx, 44 + dy, 23.6 - q.lf * 3 - A * 4, 64.6, -0.26);
    // 拿燈籠的那隻手（畫面左邊）
    let sf, sn; top(() => { sf = K.pos(26.4, 25); sn = K.pos(37.4, 25.4); });
    const hl = [mix(mix(14, 18, W), 20, A) + dx * 0.9 - H * 2, mix(mix(32, 35, W), 40, A) + dy + S(1, 0.3) * 0.6], ek = knee(sf[0], sf[1], hl[0], hl[1], 9.6, 9.6, 1);
    K.form('skin', Object.assign({ amb: -0.1, k: 0.8 }, glow), (L) => { L.tube([[...ek, 1.9], [...hl, 1.5]]); L.ball(hl[0] - 0.8, hl[1] + 0.2, 1.9, 1.7, 0); });
    D.lantern(K, q, hl[0] - 1, hl[1], fl, S);
    K.form('coat', Object.assign({ amb: -0.14, k: 1, tex: fold(0.5, 2) }, glow), (L) => L.tube([[...sf, 2.9], [(sf[0] + ek[0]) / 2, (sf[1] + ek[1]) / 2 + 0.4, 2.8], [ek[0] - 0.6, ek[1] + 0.4, 3]])); K.part('coat', { drop: 0, soft: 2, tone: -1 }, (L) => { const [x, y] = ek; L.poly([[x - 3.2, y - 1], [x + 2.4, y + 1], [x + 3.2, y + 7 + S(1, 0.4) * 0.6], [x + 1.6, y + 4], [x + 0.4, y + 10 + S(1, 0.5) * 0.8], [x - 1, y + 5], [x - 2.4, y + 6.6]], (u, v) => (v > y + 4 ? 2 : 3)); });
    leg(34.6 + dx, 44 + dy, 38 + q.lb * 3 + W * 2, 64.8, -0.02);
    top(() => {
      // 背後披散的頭髮
      K.part('skin', { drop: 0, soft: 2, tone: -2 }, (L) => { for (const [x, y, a, l, r] of [[33, 18, 1.25, 17, 1.8], [35, 17, 1.05, 15, 1.7], [31, 20, 1.4, 14, 1.6]]) lock(L, x, y, a, l, r, 0.1, q.t + x * 0.1, [3, 3, 2, 2], 0.3); });
      // 短褐：交領、腰間一條舊布帶、下襬破成一條一條
      const sw = S(1, 0.15) * 0.9; K.part('coat', { drop: 1, soft: 2 }, (L) => L.poly([[28, 39], [38, 39], [41 + sw, 46], [42.6 + sw, 55], [40.4 + sw, 50.6], [38.6 + sw, 57], [36.8 + sw, 51], [35 + sw, 54.4], [33 + sw, 49.6], [30.6 + sw, 55], [29 + sw, 49.4], [26.6 + sw, 52.6], [26.6, 45]], (u, v) => { const s = Math.sin(u * 1.1 + v * 0.06); return s > 0.55 ? 2 : s > -0.5 ? 3 : v > 50 ? 2 : 4; }));
      K.form('coat', Object.assign({ k: 2, tex: fold(0.34, 0) }, glow), (L) => { L.tube([[31.6, 25.4, 5.4], [31.8, 31, 5.6], [32.8, 38.6, 4.6], [33, 42, 4.8]], { f: 0.8 }); L.tube([[26.4, 25.4, 2.9], [31.8, 22.8, 2.8], [37.6, 25.4, 3.1]]); });
      K.part('skin', { drop: 0, out: false }, (L) => { L.poly([[27, 22], [34, 22], [34, 28], [31.4, 34.6], [28.4, 29]], 1); for (const y of [24.4, 26.8, 29.2, 31.4]) L.line([[28 + (y - 24) * 0.2, y], [30.6, y + 0.9], [33.8 - (y - 24) * 0.26, y]], 4); });
      K.part('ore', { drop: 0, out: false }, (L) => { const c = 2 + Math.round(fl * 2 + W * 1.4); L.line([[29.4, 26.4], [32, 26.4]], c); L.line([[29.8, 28.8], [32, 28.8]], c + 1); L.dot(31, 31, c); });
      K.part('coat', { drop: 0, out: false }, (L) => { L.line([[26.8, 22], [28.4, 29], [32.6, 37.4]], 5); L.line([[34.4, 22], [33.8, 28], [31.4, 34.8]], 2); });
      K.part('sash', { drop: 1, soft: true }, (L) => { L.poly([[27.8, 37.8], [38, 37.2], [38.2, 40.4], [27.8, 41]], (u, v) => (v < 38.6 ? 4 : v < 39.8 ? 3 : 2)); L.poly([[29, 40], [31.2, 40], [30.8 + sw, 50], [28.8 + sw, 48.4]], (u) => (u < 30 ? 4 : 3)); });
      // 肩膀上長出來的礦石
      const Z = el ? 1.34 : 1; K.part('ore', { drop: 1, soft: 2 }, (L) => { for (const [x, y, h, w, a] of [[37.6, 24, 6.4, 2.6, 0.06], [40.6, 26, 7.6, 2.8, 0.95], [39.4, 24.4, 10, 3, 0.48], ...(el ? [[41, 28.6, 6.4, 2.4, 1.36], [38.4, 23.6, 12, 3, 0.24]] : [])]) L.rot(x, y, a, () => L.shard(x, y, h * Z, w * Z, 3)); });
      K.at(28.6 + q.hd * -2, 17.6 - q.hd, q.hd * 0.5 + A * -0.1 + W * 0.08 + H * 0.14 + S(1, 0.35) * 0.03, () => D.head(K, q, fl, S, el));
    });
    // 拖著鶴嘴鋤的那隻手（畫面右邊）
    const hp = [mix(mix(43, 46, W), 18, A) + dx, mix(mix(43, 12, W), 41, A) + dy], ep = knee(sn[0], sn[1], hp[0], hp[1], 10.2, 10.2, W > 0.4 ? 1 : -1), pa = mix(mix(0.66, -1.9, W), -3.5, A);
    D.pick(K, hp[0], hp[1], pa);
    K.form('skin', { k: 0.6 }, (L) => { L.tube([[...ep, 1.8], [...hp, 1.2]]); L.ball(hp[0], hp[1] + 0.4, 1.9, 1.7, 0); }); K.part('ore', { drop: 0, soft: 2 }, (L) => { const a = Math.atan2(hp[1] - ep[1], hp[0] - ep[0]); for (const [u, h, t] of [[0.35, 4.6, 0.5], [0.6, 3.6, 0.3], ...(el ? [[0.15, 5.6, 0.7]] : [])]) { const x = mix(ep[0], hp[0], u), y = mix(ep[1], hp[1], u); L.rot(x, y, a + Math.PI - t, () => L.shard(x, y - 1, h, 2.2, 3)); } });
    K.form('coat', { k: 1, tex: fold(0.5, 3) }, (L) => L.tube([[...sn, 3.2], [(sn[0] + ep[0]) / 2 + 0.3, (sn[1] + ep[1]) / 2, 3], [...ep, 2.9]])); K.part('coat', { drop: 1, soft: 2 }, (L) => { const a = Math.atan2(hp[1] - ep[1], hp[0] - ep[0]) - Math.PI / 2; K.at(ep[0], ep[1], a * 0.6, () => L.poly([[-3, -1], [3, -1], [3.6, 6], [1.8, 3.2], [0.8, 8 + S(1, 0.6) * 0.6], [-0.6, 4], [-2, 6.4], [-2.9, 3]], (u, v) => (v > 3.4 ? 2 : u < -1 ? 4 : 3))); });
  },
  // 頭：斗笠壓得低低的，眼睛在陰影裡是兩點火光，下半張臉乾得只剩皮包骨
  head(K, q, fl, S, el) {
    const { lock } = Ink248;
    K.form('skin', { k: 1, amb: -0.06 }, (L) => { L.ball(-0.4, -2.6, 5, 5, 0, { id: 1 }); L.tube([[1.4, 1, 2.8], [-2.4, 3, 2.1], [-4, 3.2, 1.6]], { k: 1.2 }); });
    K.part('skin', { drop: 0, out: false }, (L) => L.stamp(-1.2, 1, ['2221222221', '3o1341o321', '4oo45oo321', '4434543321', ' 43o343321', ' 4344332 1', ' 31111132 ', '  433321  '], { o: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 }));
    K.part('ore', { drop: 0, out: false }, (L) => { if (q.H > 0.4) return; const c = fl > 0.3 ? 5 : 4; L.stamp(-1.2, 1, ['          ', '          ', ' e   e    ', '          ', '          ', '          ', '          ', '          '], { e: c }); });
    K.part('skin', { drop: 0, soft: 2, tone: -2 }, (L) => { lock(L, 1.4, -3, 1.5, 13, 1.2, 0.2, q.t + 0.1, [4, 3, 3, 2], 0.3); });
    // 斗笠：一圈一圈的竹篾，邊緣破了一塊
    K.rot(0, -5, -0.07, () => K.mov(0, -1.4, () => {
      K.part('straw', { drop: 1, soft: true }, (L) => { L.poly([[-14.6, -4.4], [-7.6, -10.4], [-1, -15], [1, -15.2], [7, -11], [14, -5], [11.6, -3.6], [9.8, -4.6], [7.4, -3], [0, -2.6], [-7.6, -3.2]], (u, v) => { const a = u / Math.max(1.6, v + 15.4), r = Math.hypot(u, (v + 15.4) * 1.4), e = v > -4.4 + Math.abs(u) * 0.01, k = a < -0.62 ? 5 : a < -0.1 ? 4 : a < 0.5 ? 3 : 2; return e ? 1 : Math.max(1, k - (r % 4.2 < 1.1 ? 1 : 0)); }); });
      if (el) K.part('ore', { drop: 1, soft: 2 }, (L) => { for (const [x, y, h, w, a] of [[9.6, -7.4, 6.4, 2.6, 0.9], [3, -12, 8, 2.8, 0.2], [7.4, -9, 9.6, 3, 0.62], [5, -9.4, 5.4, 2.6, 0.34], [-5.4, -9.4, 4.6, 2.2, -0.5]]) L.rot(x, y, a, () => L.shard(x, y + 1.6, h, w, 3)); });
    }));
  },
  // 燈籠：一根彎彎的短竹竿挑著，紙破了一角，火光一跳一跳
  lantern(K, q, x, y, fl, S) {
    const sw = S(1, 0.55) * 0.16 + q.A * 0.5 - q.W * 0.3; K.part('wood', { drop: 0, soft: 2 }, (L) => L.limb([[x + 3.6, y + 1.8, 0.8], [x - 2, y - 2, 0.8], [x - 6.6, y - 3.8, 0.7]], 4));
    K.at(x - 6.6, y - 3.6, sw, () => { K.part('wood', { drop: 0, out: false }, (L) => L.line([[0, 0], [0, 3]], 2)); K.part('lamp', { drop: 0, outc: 'wood', soft: 2 }, (L) => L.ell(0, 8.4, 4.6, 5, (s, t) => { const d = Math.hypot(s * 1.05, t - 0.2); return Math.abs(t) > 0.93 ? 1 : (Math.round(s * 4.6) % 3 === 0 && d > 0.5) ? 2 : d < 0.3 + fl * 0.16 ? 5 : d < 0.66 ? 4 : d < 0.9 ? 3 : 2; })); K.part('wood', { drop: 0, soft: 2 }, (L) => { L.poly([[-2.4, 2.6], [2.4, 2.6], [2.8, 4.2], [-2.8, 4.2]], 3); L.poly([[-2.4, 12.6], [2.4, 12.6], [2, 14], [-2, 14]], 2); }); K.part('sash', { drop: 0, out: false }, (L) => L.line([[0, 14], [S(1, 0.3) * 0.7, 17], [S(1, 0.2) * 1.4, 19.6]], 4)); });
  },
  // 鶴嘴鋤：(x,y) 是手握的地方，a 是柄的方向
  pick(K, x, y, a) { K.at(x, y, a, () => { K.part('wood', { drop: 1, soft: 2 }, (L) => L.limb([[-7, 0, 1], [20, 0, 1.15]], (t, d) => (d < -0.1 ? 4 : 2))); K.part('iron', { drop: 1, soft: 2 }, (L) => { L.limb(Ink248.sm([[16.4, -12, 0.5], [19.4, -6, 1.3], [20.2, 0, 1.9], [19.2, 5, 1.5], [16.8, 9, 0.9]], 4), (t, d) => (d > 0.2 ? 5 : d > -0.4 ? 3 : 2)); }); K.part('sash', { drop: 0, out: false }, (L) => { L.line([[17.4, -1.2], [17.4, 1]], 3); L.line([[18.4, -1.2], [18.4, 1]], 2); }); }); },
};
// 身體從岩漿裡冒出來的那一道：泡在裡面的擦掉、靠近的地方映得發紅、旁邊一圈一圈的紋和浮著的殼。spots：[[x, 半寬]…]
Ink248.melt = (K, q, y, spots, map, o = {}) => {
  const { TW } = Ink248, t = q.t, wave = (u) => Math.sin(u * 0.21 + TW * t) * 0.9 + Math.sin(u * 0.09 - TW * t) * 0.9, hot = o.ramp || 'hot';
  K.wipe((u, v) => v > y + 2 + wave(u), y - 1); K.light(map, (u, v, i) => v > y - 14 && i > 0 && (i < 3 || v > y - 5) && (v > y - 9 || (Math.round(u) + Math.round(v)) % 2 === 0), y - 15);
  K.part(hot, { out: false, drop: 0 }, (L) => { for (const [x, r] of spots) L.fill(x - r - 9, y - 4, x + r + 9, y + 8, (u, v, X, Y) => { const e = Math.abs(u - x) / r, d = v - (y - 0.6 + wave(u)); if (d < 0 || d > 7) return 0; if (e < 1.02) return d < 1 ? 5 : d < 2.4 ? 4 : d < 4 - e ? 3 : 0; const k = e + d * 0.05; if (d < 1.2) return k < 1.18 ? 4 : k < 1.36 && (X & 3) ? 3 : 0; return d > 3 && d < 4 && e < 1.5 && e > 1.12 && ((X + 1) & 3) ? 3 : 0; }); });
};
// ---- 首領：熔岩石魔。岩漿裹著黑曜石，在深淵底下一層一層堆成的巨人：駝著背、頭壓得很低，背上立著一排玄武岩柱，兩隻長手撐在岩漿裡；胸口的石頭裂開，裡面一團地火一明一暗，光順著石縫往外走 ----
Ink248.D.lavagolem = {
  w: 124, rig: { k: 'heavy', root: 1 }, aura: '#ff8030', rim: 0.24,
  pal: {
    rock: ['#0e0a0b', '#21191b', '#392d2e', '#574642', '#7b665c', '#a88d7a', '#e4cfb0'],
    deep: ['#0b080a', '#181315', '#282023', '#3d3234', '#564846', '#7b6a61', '#b39d86'],
    obs: ['#08070e', '#15121f', '#282238', '#433a58', '#6a6084', '#a89dc6', '#f6f2ff'],
    hot: ['#1c0806', '#4e150a', '#8a2a0e', '#c44c14', '#ee7c24', '#ffb048', '#ffe6a8'],
    lava: Object.assign(['#4a0e06', '#a42408', '#e4520c', '#ff8e1e', '#ffc440', '#fff0a0', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    const { mix, TW, knee } = Ink248, { W, A, H } = q, D = Ink248.D.lavagolem, idle = q.pose === 'idle' || q.pose === 'wind', S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), base = 108;
    const dx = q.mx * 1.5 - A * 8 + H * 4 + W * 2, dy = -S(1) * 1.2 - W + A * 3 + H * 2, lean = W * 0.06 - A * 0.12 + H * 0.06 + (q.ln || 0) * 0.3, body = (fn) => K.mov(dx, dy, () => K.rot(70, 112, lean, fn));
    const C = D.fire(K, q, idle, body);   // K.tag：這一段叫什麼，倒下碎掉的時候要知道哪一塊是哪裡的石頭
    K.tag = 'back'; body(() => D.back(K, q, C, S));
    // 遠的手（畫面左邊）：平常拳頭按在岩漿上，蓄力舉過頭頂，出手砸下去
    const far = [mix(mix(13, 7, W), -4, A) + dx * 0.4, mix(mix(99, 24, W), 98, A) + (idle ? S(1, 0.3) * 0.5 : 0)];
    let sf, sn; body(() => { sf = K.pos(29, 58); sn = K.pos(108, 60); });
    K.tag = 'far'; D.arm(K, q, C, sf, knee(sf[0], sf[1], far[0], far[1], 24, 25, W > 0.3 && !A ? -1 : 1), far, 0.96, -0.08, -1, true);
    K.tag = 'torso'; body(() => D.torso(K, q, C, S));
    // 近的手：撐在岩漿裡，手腕以下看不到
    K.tag = 'near'; D.arm(K, q, C, sn, [120 + dx * 0.8 + W - A * 3, 88 + dy], [113 + dx * 0.5, 116 + dy * 0.3], 1.1, -0.1, 1, false);
    K.tag = 'shoulder'; body(() => D.shoulders(K, q, C, S));
    const hx = 45 + q.hd * -4 - A * 3 + W * 3, hy = 35 + q.hd * -2 + A * 5 - W * 1.5 + S(1, 0.86) * 0.5, ha = -0.04 + q.hd * 0.4 + W * 0.14 - A * 0.12 + H * 0.16;
    K.tag = 'neck'; body(() => { D.neck(K, q, C, hx, hy, ha); K.tag = 'head'; K.at(hx, hy, ha, () => D.head(K, q, C, S)); }); K.tag = '';
    if (A > 0.3) D.splash(K, far, base, A);
    Ink248.melt(K, q, base, [[70, 44], [far[0], A > 0.4 || W > 0.3 ? 0.1 : 12], [116 + dx * 0.5, 12]], { rock: 'hot', deep: 'hot', obs: 'hot' }, { ramp: 'lava' });
  },
  // 圖鑑裡的全身：從岩漿裡走上來站著的樣子。腰上掛著一排石板，像石像的裙甲
  full: { form: 'lava61', w: 150, draw(K, q) {
    const D = Ink248.D.lavagolem, S = () => 0, { cun } = Ink248; K.mov(8, 4, () => {
      const C = D.fire(K, q, true, (fn) => fn()), P = (n, pts, o = {}) => { const ys = pts.map((a) => a[1]), h = (Math.max(...ys) - Math.min(...ys)) / 2, sd = Math.round(pts[0][0]); K.form(n, D.st(C, Object.assign({ seed: sd, tex: (u, v) => cun(u, (v + 1) * h, 6.4, sd) }, o)), (L) => L.slab(pts, o.R || 3.4, o.hgt || 4, { sharp: true })); };
      D.back(K, q, C, S);
      D.leg(K, q, C, [56, 103], [44, 126], [45, 146], 1.34, -0.14);
      D.arm(K, q, C, [29, 58], [14, 80], [13, 103], 0.96, -0.08, -1, true);
      D.leg(K, q, C, [87, 104], [95, 128], [92, 149], 1.46, -0.02);
      // 腰和裙甲
      P('deep', [[43, 98], [97, 97], [101, 108], [95, 117], [84, 113], [72, 118], [58, 113], [46, 117], [40, 107]], { amb: -0.06 });
      D.torso(K, q, C, S);
      for (const [x, y, w, h, a, t] of [[46, 101, 7, 22, 0.1, -0.12], [95, 100, 7.4, 24, -0.1, -0.1], [58, 103, 7.4, 24, 0.04, -0.04], [83, 103, 7.6, 25, -0.04, -0.02], [70.6, 104, 8.4, 30, 0, 0.06]]) K.rot(x, y, a, () => P('rock', [[x - w * 0.86, y], [x + w * 0.86, y - 0.6], [x + w, y + h * 0.5], [x + w * 0.9, y + h - 3], [x + w * 0.1, y + h], [x - w * 0.9, y + h - 2.4], [x - w, y + h * 0.4]], { amb: t, cut: [7, 9], R: 2.4, hgt: 3 }));
      D.arm(K, q, C, [108, 60], [122, 84], [117, 108], 1.08, -0.04, 1, true);
      D.shoulders(K, q, C, S);
      D.neck(K, q, C, 45, 35, -0.04); K.at(45, 35, -0.04, () => D.head(K, q, C, S));
    });
  } },
  // 一條腿：s 大腿根、k 膝、a 腳踝。膝蓋露出岩漿、蓋著一塊石頭，腳掌是一大塊扁石頭，前面三根石趾
  leg(K, q, C, s, k, a, z, amb) {
    const D = Ink248.D.lavagolem, sd = Math.round(s[0]), P = (n, pts, o = {}) => K.form(n, D.st(C, Object.assign({ amb, cut: [7, 8], tilt: 0.28, seed: sd + (o.sd || 0) }, o)), (L) => L.slab(pts, o.R || 3.4, o.hgt || 4.4, { sharp: true }));
    const seg = (p, t, fn) => { const l = Math.hypot(t[0] - p[0], t[1] - p[1]) / 24, m = (A) => A.map(([x, y]) => [x * z, y * l]); K.at(p[0], p[1], Math.atan2(t[1] - p[1], t[0] - p[0]) - Math.PI / 2, () => fn(m)); };
    seg(s, k, (m) => { P('deep', m([[-4, -6], [7, -6], [11, 3], [10, 13], [8, 22], [0, 25], [-4, 20]])); P('rock', m([[-9, -5], [-1, -8], [6, -3], [6, 8], [4.6, 19], [0, 24], [-7, 23], [-10.6, 12], [-11.6, 2]]), { sd: 1, hgt: 5.4 }); });
    K.part('lava', { drop: 0, outc: 'rock' }, (L) => L.ell(k[0], k[1], 7 * z, 6 * z, (u, v, x, y) => Math.max(1, Math.min(4, C.lv(x, y) + 1))));
    P('rock', [[a[0] + 11 * z, a[1] + 9], [a[0] + 10 * z, a[1] + 1], [a[0] + 4 * z, a[1] - 4], [a[0] - 8 * z, a[1] - 2], [a[0] - 14 * z, a[1] + 3], [a[0] - 16 * z, a[1] + 9.6]], { sd: 5, R: 3 });
    for (const [i, x] of [-7, -12.6, -18].entries()) P('rock', [[a[0] + (x - 2.6) * z, a[1] + 10.4], [a[0] + (x - 2) * z, a[1] + 5.4 + i * 0.3], [a[0] + (x + 1.4) * z, a[1] + 4.6 + i * 0.3], [a[0] + (x + 3) * z, a[1] + 10.4]], { sd: 6 + i, R: 1.6, hgt: 2.4, crack: 0, amb: amb + 0.1 });
    seg(k, a, (m) => { P('deep', m([[-3, -2], [5, -3], [8.6, 5], [8, 16], [7, 25], [-2, 25]]), { sd: 3 }); P('rock', m([[-7, -2], [0, -4], [4, 1], [4.6, 10], [3.6, 24], [-6, 25], [-8.6, 15], [-9.6, 5]]), { sd: 4, amb: amb + 0.04 }); });
    P('rock', [[k[0] - 7 * z, k[1] - 3], [k[0] - 2 * z, k[1] - 7.4], [k[0] + 4 * z, k[1] - 6], [k[0] + 5 * z, k[1] + 1], [k[0] + 1 * z, k[1] + 6], [k[0] - 5 * z, k[1] + 5]], { sd: 9, R: 2.6, hgt: 4, amb: amb + 0.08, crack: 0.1 });
  },
  // 心口的火：pw 多旺；lv(x, y) 畫布上這一格的石縫有多亮（離心口越遠越暗，光一圈一圈往外走），0 是沒有光、只是一道裂縫
  fire(K, q, idle, body) {
    const { cl, TW } = Ink248, { W, A, H } = q; let c; body(() => { c = [K.X(63, 76), K.Y(63, 76)]; }); const k = K.k, ft = idle ? q.t : q.fr * 0.08, beat = (d) => (idle ? Math.max(0, Math.sin(TW * (q.t * 2 - d / 58))) * 1.5 : 0.7) + W * 1.3 + A * 1.3 - H * 0.7;
    return { ft, pw: cl((idle ? Math.max(0, Math.sin(TW * (q.t * 2 - 0.04))) ** 2 * 0.6 : 0.4) + W * 0.8 + A * 0.7 - H * 0.3), lv: (x, y) => { const d = Math.hypot(x - c[0], y - c[1]) / k, g = 2.9 - d / 16 + beat(d); return g < 0.6 ? 0 : Math.min(5, Math.round(g)); } };
  },
  // 石頭的質感：一面一面的鑿面，裂開的接縫裡看得到岩漿
  st(C, o) { return Object.assign({ cut: [8, 9], tilt: 0.24, crack: 0.26, k: 0, th: [-0.12, 0.26, 0.6, 0.86], rim: ['hot', 0.1, 1, 0.84, 2], vein: C.lv }, o); },
  // 背上：兩座尖尖的石峰，前面一叢一叢細細的玄武岩柱，高高低低的；中間插著幾片黑曜石，縫裡有火往上竄
  back(K, q, C, S) {
    const { hash, cun } = Ink248, D = Ink248.D.lavagolem, up = (i) => S(1, i * 0.17) * 0.5 + q.W * 1.6;
    const peak = (pts, amb) => { const ys = pts.map((a) => a[1]), h = (Math.max(...ys) - Math.min(...ys)) / 2, sd = Math.round(pts[0][0]); K.form('rock', D.st(C, { amb, cut: [6, 12], tilt: 0.36, crack: 0.14, seed: sd, tex: (u, v) => cun(u, (v + 1) * h, 6.4, sd) }), (L) => L.slab(pts, 5, 5, { sharp: true })); };
    const obs = (L0) => K.part('obs', { drop: 1, soft: 2 }, (L) => { for (const [x, y, h, w, a] of L0) L.rot(x, y, a, () => L.shard(x, y + 2, h + q.W * 2, w, 2)); });
    // 一根柱子：六角的平頂，左面亮右面暗，攔腰裂成一節一節
    const col = (x, y, h, w, a, i, t) => { const r = w / 2, top = y - h - up(i), cut = hash(i, 4, 1) < 0.3 ? 2.4 : 0; K.part('rock', { soft: true, drop: 1, tone: t }, (L) => L.rot(x, y, a, () => L.poly([[x - r, top + 1.4 + cut], [x - r * 0.4, top + cut], [x + r * 0.6, top], [x + r, top + 1], [x + r, y + 7], [x - r, y + 7]], (u, v) => { const g = (u - x) / r, e = v - top - cut * (0.5 - g * 0.5), j = (((e - 4 - hash(i, 1, 3) * 7) % 10) + 10) % 10; return e < 2.2 ? (g < 0.5 ? 5 : 4) : e > 6 && j < 0.9 ? (g < 0.3 ? 2 : 1) : g < -0.3 ? 4 : g < 0.34 ? 3 : 2; }))); };
    peak([[65, 50], [66, 36], [69.6, 31], [71, 21], [74.4, 17], [77, 6], [79.4, 13], [82, 16], [84, 26], [88.6, 32], [91, 50]], -0.2); peak([[86, 52], [88, 38], [91.6, 34], [93, 26], [97, 17], [99, 25], [102.6, 28], [104, 36], [110, 42], [115, 62]], -0.16);
    obs([[68.6, 42, 24, 5, -0.14], [88, 40, 30, 5.4, 0.2], [107, 52, 22, 5, 0.66]]);
    K.part('lava', { drop: 0, out: false }, (L) => { for (const [x, y, w, h, o] of [[73, 36, 4, 9, 0], [86, 33, 5, 11, 0.4], [98.6, 39, 4, 9, 0.7]]) L.flame(x, y, w, h * (0.7 + C.pw * 0.5), 0.16, C.ft * 2 + o, 3); });
    const yb = (x) => 46 + Math.max(0, x - 88) ** 1.5 * 0.16, grow = (t, L0) => L0.forEach(([x, h], i) => col(x, yb(x), h, 4.8, (x - 76) * 0.011, i + t * 20 + 40, t));
    grow(-1, [[69.6, 14], [74, 19], [78.4, 15], [82.8, 21], [87.4, 17], [91.8, 22], [96.4, 16], [101, 19], [105.6, 12]]); grow(0, [[71.6, 7], [76, 10], [80.4, 8], [85, 13], [89.6, 9], [94, 12], [98.6, 8]]);
  },
  // 身子：底下是一整片岩漿，一塊一塊的石頭浮在上面，中間只留細細的縫
  torso(K, q, C, S) {
    const { sm } = Ink248, D = Ink248.D.lavagolem;
    K.part('lava', { drop: 2, outc: 'rock' }, (L) => L.poly(sm([[35, 56], [46, 46], [60, 40], [76, 39], [94, 42], [106, 54], [107, 72], [102, 88], [97, 114], [42, 114], [39, 96], [34, 78]], 4, true), (u, v, x, y) => Math.max(0, Math.min(3, C.lv(x, y) - 1)) || K.c('hot', 1)));
    const P = (n, pts, o = {}) => K.form(n, D.st(C, Object.assign({ seed: Math.round(pts[0][0] * 3 + pts[0][1]) }, o)), (L) => L.slab(pts, o.R || 3, o.hgt || 3.4, { sharp: true }));
    // 腰：直直的石柱
    P('deep', [[42, 99], [52, 96], [55.4, 103], [55, 114], [42, 114]]); P('deep', [[57, 102.6], [68, 103], [68.6, 114], [56.6, 114]]); P('deep', [[70, 103.2], [80.6, 101], [83, 114], [70, 114]]); P('deep', [[82, 98.4], [99, 96.6], [100.4, 114], [84.6, 114]]);
    // 肋、肚子
    P('deep', [[37.6, 82.4], [49, 80.4], [53, 88], [52, 94.6], [43.4, 97.4], [39.4, 91]]); P('rock', [[75.4, 83], [82, 81.6], [92, 80], [104, 75.4], [103, 88], [99, 95], [85, 97], [79.6, 91], [73.6, 87]], { amb: -0.12 });
    P('deep', [[53.4, 92], [55, 88], [60, 88], [70, 88.6], [77.6, 92.6], [80.4, 99.4], [69.6, 101.6], [57, 101]], { amb: 0.06 });
    // 後頸連到肩膀的兩塊
    P('deep', [[50, 46], [60, 38.4], [72, 37.4], [80, 41], [78.4, 50], [67, 55], [56, 53]], { R: 4, hgt: 4 }); P('rock', [[79, 39.4], [92, 40.4], [103, 48], [100, 55], [88, 51.4], [79.4, 50.4]], { amb: -0.06 });
    // 胸口兩塊大石，中間裂開的洞就是心口
    P('rock', [[33.4, 56], [43, 49.6], [53, 52], [58.4, 56.6], [57, 64], [52.6, 69], [51, 79], [42, 81.4], [35, 76], [31.6, 66]], { R: 4.4, hgt: 5, amb: -0.06 });
    P('rock', [[68.4, 57], [77, 52.4], [88, 53], [100, 56.6], [106.4, 64], [103.4, 74], [91, 78.6], [80, 80], [74, 72], [70.4, 65]], { R: 5, hgt: 6, amb: -0.02 });
    P('deep', [[59.4, 56], [67, 57.4], [69, 64], [64.4, 65.6], [58.6, 64]], { amb: 0.04 });
    D.heart(K, q, C, 62.4, 76);
    // 刻在胸前石頭上的三個古字，平常暗暗的，蓄力的時候亮起來
    K.part('lava', { out: false, drop: 0 }, (L) => { const c = Math.min(5, Math.round(C.pw * 1.4 + q.W * 2.4 + q.A * 2)), G = [['  o  ', 'o o o', 'ooooo'], ['ooooo', '  o  ', ' o o ', 'o   o'], ['o o o', ' ooo ', '  o  ', 'ooooo']]; G.forEach((g, i) => L.stamp(87 - i * 0.4, 58.6 + i * 6.6, g, { o: c })); });
  },
  // 心口：石頭崩開的洞，裡面的地火往上舔
  heart(K, q, C, x, y) {
    const { TW } = Ink248, N0 = { drop: 0, out: false }, r = 9 + C.pw, ft = C.ft, Z = (a, k) => a.map(([u, v]) => [x + u * r * k, y + v * r * k]), E = [[-1.06, -0.42], [-0.66, -0.7], [-0.6, -1.12], [-0.1, -0.98], [0.3, -1.26], [0.62, -0.84], [1.1, -0.6], [0.94, -0.06], [1.16, 0.4], [0.66, 0.66], [0.5, 1.1], [0, 0.94], [-0.46, 1.14], [-0.7, 0.64], [-1.14, 0.42], [-0.92, 0]];
    K.part('deep', { soft: 2, drop: 1 }, (L) => L.poly(Z(E, 1.2), (u, v) => ((u - x) * 0.6 + v - y > r * 0.5 ? 3 : 1)));
    K.part('lava', N0, (L) => { L.poly(Z(E, 1), (u, v) => { const a = Math.atan2(v - y, u - x), d = Math.hypot((u - x) / r, (v - y) / r) * (1 + 0.09 * Math.sin(a * 3 + ft * TW * 2) + 0.07 * Math.sin(a * 5 - ft * TW * 2)) - C.pw * 0.1; return d > 0.9 ? 1 : d > 0.76 ? 2 : d > 0.56 ? 3 : d > 0.34 ? 4 : d > 0.16 ? 5 : 6; }); for (const [o, w, h] of [[-4, 4, 7], [3.8, 4, 7.6], [0, 6, 11]]) L.flame(x + o, y + 4, w, h * (0.8 + C.pw * 0.5), 0.08 * Math.sin(ft * TW * 2 + o), ft * 2 + o * 0.2, 6); });
  },
  // 肩膀：疊在一起的山石，近的那邊比較大
  shoulders(K, q, C, S) {
    const D = Ink248.D.lavagolem, { cun } = Ink248, P = (n, pts, o = {}) => { const ys = pts.map((a) => a[1]), h = (Math.max(...ys) - Math.min(...ys)) / 2, sd = Math.round(pts[0][0]); K.form(n, D.st(C, Object.assign({ cut: [8, 11], tilt: 0.28, crack: 0.18, seed: sd, tex: (u, v) => cun(u, (v + 1) * h, 6.4, sd) }, o)), (L) => L.slab(pts, o.R || 4, o.hgt || 4.6, { sharp: true })); };
    K.part('obs', { drop: 1, soft: 2 }, (L) => { for (const [x, y, h, w, a] of [[21, 48, 12, 4.4, -0.5], [28, 44, 15, 5, -0.2], [116, 42, 14, 5, 0.34], [123, 50, 11, 4.4, 0.74]]) L.rot(x, y, a, () => L.shard(x, y + 2, h, w, 2)); });
    P('rock', [[14, 66], [15.6, 56], [21, 48], [30, 46], [38, 51], [40.6, 60], [35, 69], [25, 73], [17, 72]], { amb: -0.08 }); P('rock', [[19, 54], [23, 43.6], [31, 40.6], [38.6, 44.6], [40, 51.6], [32, 55], [25, 56.6]], { amb: 0.02, R: 3 });
    P('rock', [[93, 59], [95, 49], [104, 43], [115, 45], [124, 53], [126, 64], [121, 72], [108, 74], [97, 68]], { amb: -0.02, R: 5, hgt: 6 }); P('rock', [[96, 50], [100, 41], [109, 37], [118, 41], [122, 49], [115, 55], [104, 56]], { amb: 0.04, R: 3.4 });
  },
  // 脖子：從肩背往前接到後腦的一截粗石頭，六塊疊在一起，上面受光、下面暗，石頭中間露出岩漿。頭轉到哪裡就跟到哪裡
  neck(K, q, C, hx, hy, ha) {
    const { mix } = Ink248, D = Ink248.D.lavagolem, c = Math.cos(ha), s = Math.sin(ha), at = (x, y) => [hx + x * c - y * s, hy + x * s + y * c], B = [[90, 41], [77, 61]], T = [at(6, -12), at(-3, 14)];
    // t 從肩背（0）到後腦（1），k 從上緣（0）到下緣（1）
    const P = (t, k) => { const x = mix(mix(B[0][0], T[0][0], t), mix(B[1][0], T[1][0], t), k), y = mix(mix(B[0][1], T[0][1], t), mix(B[1][1], T[1][1], t), k); return [x, y + Math.sin(Math.PI * t) * (k * 5 - 2.4)]; };
    K.part('lava', { drop: 1, outc: 'rock' }, (L) => L.poly([P(0.05, 0.06), P(0.5, 0.05), P(1, 0.05), P(1, 0.9), P(0.5, 0.94), P(0.05, 0.9)], (u, v, x, y) => Math.max(0, Math.min(2, C.lv(x, y) - 1)) || K.c('hot', 1)));
    [['deep', -0.1, [[0.02, 0.5], [0.18, 0.46], [0.3, 0.56], [0.33, 0.8], [0.24, 1], [0.02, 0.98]]], ['deep', -0.14, [[0.37, 0.58], [0.56, 0.5], [0.68, 0.6], [0.66, 0.9], [0.5, 1.02], [0.3, 1], [0.37, 0.8]]], ['deep', -0.16, [[0.73, 0.54], [1.02, 0.5], [1.02, 1], [0.72, 0.98], [0.7, 0.8]]],
      ['rock', 0.04, [[0, 0.02], [0.14, -0.03], [0.3, 0], [0.36, 0.2], [0.32, 0.48], [0.18, 0.4], [0.02, 0.44]]], ['rock', 0.06, [[0.34, 0], [0.5, -0.05], [0.66, -0.01], [0.71, 0.24], [0.66, 0.52], [0.54, 0.42], [0.37, 0.5], [0.4, 0.22]]], ['rock', 0, [[0.7, 0], [0.86, -0.04], [1.04, 0], [1.04, 0.46], [0.74, 0.48], [0.75, 0.22]]],
    ].forEach(([n, amb, A], i) => K.form(n, D.st(C, { amb, cut: [7, 7], tilt: 0.24, crack: 0.1, seed: 31 + i * 7 }), (L) => L.slab(A.map(([t, k]) => P(t, k)), 3, 4, { sharp: true })));
  },
  // 手臂：s 肩、e 肘、h 手腕，z 大小，O 哪一邊是外側（−1 左、1 右）。上臂、前臂各是兩塊有稜有角的石頭，手肘露出岩漿；fist 要不要畫拳頭
  arm(K, q, C, s, e, h, z, amb, O, fist) {
    const D = Ink248.D.lavagolem, a0 = Math.atan2(e[1] - s[1], e[0] - s[0]) - Math.PI / 2, a1 = Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.PI / 2, l0 = Math.hypot(e[0] - s[0], e[1] - s[1]) / 24, l1 = Math.hypot(h[0] - e[0], h[1] - e[1]) / 25, sd = fist ? 3 : 8, m = (a, l) => a.map(([x, y]) => [x * z * -O, y * l * (y > 0 && y < 25 ? 1 : 1)]);
    const P = (n, pts, l, o = {}) => K.form(n, D.st(C, Object.assign({ amb, cut: [7, 8], tilt: 0.28, seed: sd + (o.sd || 0) }, o)), (L) => L.slab(m(pts, l), o.R || 3.4, o.hgt || 4, { sharp: true }));
    K.at(s[0], s[1], a0, () => { P('deep', [[-3, -6], [6, -5], [9, 4], [7.4, 13], [8, 20], [3, 24], [-2, 22]], l0, {}); P('rock', [[-8, -4], [0, -7], [4, 0], [3, 11], [4.4, 19], [-1, 23.4], [-6.4, 21], [-9, 12], [-9.6, 3]], l0, { sd: 1, amb: amb + 0.02 }); });
    K.part('lava', { drop: 0, outc: 'rock' }, (L) => L.ell(e[0], e[1], 6 * z, 6 * z, (u, v, x, y) => Math.max(1, Math.min(4, C.lv(x, y) + 1))));
    K.at(e[0], e[1], a1, () => {
      // 前臂外側的黑曜石刺
      K.part('obs', { drop: 1, soft: 2 }, (L) => { for (const [x, y, hh, w, t] of [[-9, 4, 12, 4.4, 0.5], [-10.4, 10, 11, 4.2, 0.72], [-9.4, 16, 8, 3.6, 0.9]]) L.rot(x * z * -O, y * l1, -t * -O, () => L.shard(x * z * -O, y * l1 + 2, hh * z, w * z, 2)); });
      P('deep', [[-2, -4], [5, -4.6], [9.6, 2], [10.4, 10], [8, 18], [7, 24.4], [-1, 24.6]], l1, { sd: 2 }); P('rock', [[-8, -2], [-2, -6], [4, -3], [4.6, 6], [3, 14], [3.6, 23], [-5, 24.6], [-8, 18.6], [-11.4, 11], [-10.6, 3]], l1, { sd: 4, amb: amb + 0.04, hgt: 5 });
    });
    if (!fist) return;
    // 拳頭：手背一塊石頭，四根粗粗的石指往下扣，拇指收在旁邊
    const fl = h[1] < e[1] ? 0.62 : 1;   // 舉起來是握緊的拳頭，按在地上手指比較長
    K.at(h[0], h[1], a1 * (fl < 1 ? 1 : 0.7), () => {
      const F = (pts, o) => P('rock', pts, z, Object.assign({ cut: [5, 6], crack: 0.1, tilt: 0.16, R: 1.8, hgt: 2.4 }, o));
      F([[7, -3], [11, 0], [11.6, 5], [8, 8.4], [4.6, 5]], { sd: 6, amb: amb - 0.1 });
      for (const [i, x] of [6, 2, -2, -6].entries()) F([[x - 2, 0], [x + 1.8, -0.6], [x + 2.2, 5 * fl], [x + 1.5, (10 - (i === 3 ? 1 : 0)) * fl], [x - 1.4, (10.4 - (i === 3 ? 1 : 0)) * fl], [x - 2.2, 5 * fl]], { sd: 7 + i, amb: amb + 0.02 });
      F([[-8.6, -3], [-5, -7.4], [3, -8], [8.6, -4.6], [9, 1.4], [0, 2.4], [-8.6, 1.8]], { sd: 5, amb: amb + 0.1, R: 2.6, hgt: 3.4 });
    });
  },
  // 頭：額頭像一片石簷，眼睛在簷下的陰影裡；直直的鼻梁、抿著的嘴，下巴垂著長長一排石鐘乳；兩支黑曜石的長角往後掠
  head(K, q, C, S) {
    const { sm, cl } = Ink248, D = Ink248.D.lavagolem, { W, A, H } = q, N0 = { out: false, drop: 0 }, st = (o) => D.st(C, Object.assign({ crack: 0, vein: 0, cut: [6, 6], tilt: 0.18, amb: 0.06 }, o)), shut = H > 0.4, open = cl(W + A);
    const horn = (pts, amb) => K.form('obs', { k: 0, amb, spec: 0.97, th: [-0.1, 0.28, 0.62, 0.84], rim: ['hot', 0.2, 1, 0.86, 2], tex: (u, v) => (u < 22 && u % 4 < 1 ? -0.34 : u < 22 && u % 4 < 2 ? 0.1 : 0) }, (L) => L.tube(sm(pts, 6)));
    horn([[-4, -10, 3.2], [-8, -16, 2.9], [-9, -24, 2.3], [-5.4, -31, 1.5], [1, -36, 0.4]], -0.1);
    // 石鐘乳的鬍子：中間最長，尖端掛著岩漿
    const drip = [[9.6, 9, 9, 3.2], [-9, 9, 8, 2.8], [6.6, 12, 14, 3.4], [-6, 12, 13, 3.2], [3, 14, 18, 3.6], [-2.6, 14, 20, 3.8]];
    K.part('rock', { drop: 2, soft: 2 }, (L) => { for (const [x, y, l, w] of drip) L.poly([[x - w / 2, y - 2], [x + w / 2, y - 2], [x + w * 0.34, y + l * 0.45], [x + 0.4, y + l], [x - 0.4, y + l], [x - w * 0.36, y + l * 0.5]], (u, v) => (u < x - w * 0.16 ? 5 : u < x + w * 0.16 ? 4 : 2)); });
    K.part('lava', N0, (L) => { for (const [x, y, l] of drip.slice(3)) L.dot(x, y + l, 3); });
    K.form('rock', st({}), (L) => L.slab([[-9.6, -7], [-5, -13], [3, -14.6], [10, -11], [13, -3], [11.6, 7], [6, 13], [-2.6, 14.4], [-8.6, 10], [-10.4, 1]], 6, 6, { sharp: true }));
    // 下巴：一塊往前伸的石頭
    K.form('rock', st({ cut: [6, 5], amb: 0 }), (L) => L.slab([[-10.4, 8.6], [-5, 9.6], [3, 9.6], [9, 8], [11, 9.6], [7, 14], [0, 16], [-7, 14.4]], 2.6, 3, { sharp: true }));
    K.part('deep', N0, (L) => { L.line([[-9.6, 9], [-5, 8.2], [1, 8.2], [5, 9], [8, 10.4]], 0); });
    K.part('lava', N0, (L) => { const c = Math.round(0.8 + C.pw * 1.6 + open * 2); L.line([[-6, 8.2], [1, 8.2]], Math.min(4, c)); if (open > 0.4) { L.line([[-8, 9], [3, 9]], 3); L.line([[-6, 8.2], [1, 8.2]], 5); } });
    // 顴骨
    K.form('rock', st({ cut: [5, 4], amb: 0.1 }), (L) => L.slab([[1.6, 2], [7, 0.4], [11.6, 2], [10, 6.4], [5, 7.6], [2, 5.6]], 2, 2.4, { sharp: true })); K.form('rock', st({ cut: [5, 4], amb: 0.04 }), (L) => L.slab([[-10.4, 1.6], [-8, 1.4], [-7.6, 5.4], [-9.4, 7]], 1.4, 1.6, { sharp: true }));
    // 眼窩、眼睛
    K.part('deep', N0, (L) => { L.poly([[-11, -3.6], [-6.6, -3.6], [-7, 0], [-10, 1]], 0); L.poly([[-2.6, -3.8], [9, -4.6], [7.4, -1], [2, 1], [-2, 0]], 0); });
    if (!shut) K.part('lava', N0, (L) => { const c = 4 + (open > 0.4 ? 1 : 0); L.line([[-10, -1.6], [-7.6, -0.8]], c); L.line([[-0.8, -0.8], [2, -1.2], [6, -2.4]], c); L.line([[0, 0], [2.6, -0.4]], 2); L.dot(-8.6, 0, 2); L.dot(1.4, -1.2, 5); if (open > 0.4) L.line([[0, -2], [4, -2.8]], 4); });
    // 鼻梁：從額頭直直下來的一道石稜
    K.form('rock', st({ cut: [60, 60], tilt: 0, amb: 0.14, th: [-0.1, 0.24, 0.5, 0.78] }), (L) => L.slab([[-5.8, -5], [-3, -5], [-2, 0], [-1, 5], [-3.6, 6.8], [-7.6, 6.4], [-8.4, 4.6], [-6.8, 0]], 2.2, 3, { sharp: true }));
    // 額頭的石簷：兩道粗眉往兩邊挑起來，正中間一道火印
    K.form('rock', st({ cut: [6, 6], amb: 0.16 }), (L) => L.slab([[-13, -7.4], [-9, -9], [-4.6, -7], [0, -8.4], [8, -10.6], [14.6, -10.6], [13, -6.4], [7, -4.4], [1, -2.8], [-3, -2], [-6, -2], [-11.6, -3.6]], 2.4, 4.4, { sharp: true }));
    K.part('lava', N0, (L) => { const c = Math.min(5, Math.round(2 + C.pw * 2 + open)); L.line([[-3.6, -12.6], [-3.6, -8.6]], c); L.dot(-4.6, -10.4, c - 1); L.dot(-2.6, -10.4, c - 1); L.dot(-3.6, -9.4, 5); });
    horn([[7, -10, 3.9], [11, -17, 3.5], [13.4, -25, 2.8], [19, -32, 1.8], [27, -36, 0.4]], 0.06);
  },
  // 拳頭砸進岩漿，濺起來的浪
  splash(K, f, y, A) { const { lock, hash } = Ink248; K.part('lava', { drop: 0, soft: 2 }, (L) => { for (const [x, a, l, r] of [[-12, -2.3, 20, 3.4], [-7, -1.95, 30, 4], [9, -0.95, 24, 3.6], [14, -0.6, 16, 3], [-2, -1.7, 24, 3.6], [5, -1.3, 30, 4]]) lock(L, f[0] + x - 2, y + 3, a, l * A, r, a < -1.57 ? -0.9 : 0.9, x * 0.1, [5, 4, 3, 2], 0.2); }); K.part('lava', { drop: 0, out: false }, (L) => { for (let i = 0; i < 22; i++) { const a = -0.3 - hash(i, 1, 5) * 2.5, r = 16 + hash(i, 2, 5) * 26 * A, x = f[0] - 2 + Math.cos(a) * r, v = y - 4 + Math.sin(a) * r; L.dot(x, v, 3 + (i % 3)); if (i % 3 === 0) { L.dot(x + 1, v, 4); L.dot(x, v + 1, 3); } } }); },
  // 身邊：岩漿裡往上竄的火星，腳邊的岩漿冒泡、破掉，肩膀上偶爾落下一顆碎石
  fx(F, t, back) {
    if (back) { F.motes(36, 0, 130, 104, -28, 0.34, ['#ff7a20', '#ffc040', '#ff4a10'], { sway: 7, big: 5 }); return; }
    F.motes(16, -5, 114, 104, 0, 0.42, ['#ffe890', '#ff9a30'], { seed: 40, sway: 6, big: 7 });
    for (let i = 0; i < 5; i++) { const q = t * 0.6 + i * 0.27, u = q % 1, x = [14, 42, 110, 74, 92][i] + F.hash(i + Math.floor(q)) * 9, y = 106;
      if (u < 0.6) { const r = 0.6 + u * 3.4; F.puff(x, y - r, r, '#ff8a20'); F.puff(x - 0.4, y - r - 0.5, r * 0.55, '#ffd060'); F.dot(x - 1, y - r * 1.5, '#fff0a0'); }
      else { const v = (u - 0.6) / 0.4; for (const [s, h] of [[-1, 6], [-0.45, 9], [0.5, 8], [1, 5]]) F.dot(x + s * (2 + v * 7), y - 4 - Math.sin(v * Math.PI) * h, v < 0.5 ? '#ffe890' : '#ff9a30', 1.1 - v); F.line(x - 2 - v * 4, y, x + 2 + v * 4, y, '#ffb030', 1 - v); } }
    for (let i = 0; i < 3; i++) { const u = (t * 0.33 + i * 0.37) % 1; if (u < 0.6) { const v = u / 0.6, x = [30, 96, 70][i] + v * [-6, 7, 3][i], y = [52, 46, 60][i] + v * v * 52; F.glyph(x, y, i & 1 ? ['12', '23'] : ['.1', '12', '23'], { 1: '#a88d7a', 2: '#574642', 3: '#21191b' }, v < 0.9 ? 1 : 0.5); } }
  },
};
// ---- 首領：燼心地龍。盤在地心熔爐裡的老龍，身子又細又長，一圈一圈從岩漿裡游出來又沉下去 ----
//  心在胸口的腹甲後面發亮，跳一下，光就沿著鱗片的縫往兩頭流出去
Ink248.D.emberwyrm = {
  w: 144, rig: { k: 'serpent', boss: 1 }, aura: '#ffb060', rim: 0.2,
  pal: {
    hide: ['#1c0610', '#3e0c1c', '#6c1624', '#9e2826', '#ce4c2e', '#f08448', '#ffd090'],
    pale: ['#2a0f0c', '#6c3420', '#a8642e', '#d49a4a', '#f0c878', '#ffe8b0', '#fffbe4'],
    mane: ['#5a1a0e', '#a83e14', '#e67824', '#ffb44c', '#ffe09a', '#fff8dc', '#ffffff'],
    hide2: ['#16050e', '#2e0a18', '#4c1220', '#701c24', '#942e2a', '#b85034', '#dc8450'],   // 後面那幾圈身子：暗一階，前面的頭才跳得出來
    pale2: ['#1e0c0c', '#4a261c', '#744424', '#986432', '#ba8a48', '#d8b06c', '#f0d8a0'],
    mane2: ['#4a1410', '#8a2e12', '#c25a1c', '#e68a30', '#f6b860', '#ffe0a0', '#ffffff'],
    horn: ['#1e1612', '#5a4a3c', '#948068', '#c4b292', '#e6d8b8', '#faf2dc', '#ffffff'],
    hot: Object.assign(['#5a0c04', '#b02808', '#f0640c', '#ff9a20', '#ffcc48', '#fff0a0', '#ffffff'], { raw: 1 }),
    eye: Object.assign(['#160406', '#5a2408', '#c07814', '#ffc838', '#fff0a0', '#ffffff', '#ffffff'], { raw: 1 }),
    maw: Object.assign(['#1c0408', '#4a0e14', '#8c2a2a', '#c8584c', '#f0a088', '#fff4e0', '#ffffff'], { raw: 1 }),
  },
  draw(K, q) {
    const { cl, sm, mix, chain, along, scales, lock, TW } = Ink248, { W, A, H } = q, D = Ink248.D.emberwyrm, idle = q.pose === 'idle' || q.pose === 'wind', S = (n, o = 0) => Math.sin(TW * (n * q.t + o)), base = 126;
    const Z = q.end, beat = Z ? 0 : idle ? Math.max(0, S(2)) ** 3 : 0.6, glow = Z ? Z.glow : cl(beat * 0.8 + W * 0.7 + A * 0.6 - H * 0.4);   // Z：倒下的時候（v249end）身子、頭、爪子在哪裡，都由那邊算好給過來
    // 身體那條線：從右邊的岩漿裡出來、往左繞一個彎、再往右繞一個彎、最後把頭探到前面來
    const mixP = (a, b, k) => a.map((p, i) => p.map((v, j) => mix(v, b[i][j], k)));
    const R = [13.4, 13.4, 13, 12.6, 12, 11.4, 10.8, 10.2, 9.6, 9], body = (...a) => R.map((r, i) => [a[i * 2], a[i * 2 + 1], r]);
    let P = body(124, 152, 96, 136, 66, 119, 52, 98, 64, 80, 94, 71, 112, 57, 108, 39, 88, 31, 68, 39);
    P = mixP(P, body(124, 152, 98, 136, 70, 119, 59, 98, 72, 79, 102, 69, 120, 54, 116, 36, 97, 27, 78, 34), W);
    P = mixP(P, body(124, 152, 96, 136, 66, 119, 54, 100, 66, 82, 94, 72, 106, 58, 97, 43, 76, 37, 54, 43), A);
    P = mixP(P, body(124, 152, 98, 136, 71, 118, 62, 97, 75, 78, 105, 68, 122, 53, 118, 35, 100, 27, 82, 35), H * 0.8);
    if (Z) P = Z.P;
    P = P.map(([x, y, r], i) => [x + S(1, -i * 0.11) * (i ? 0.5 + i * 0.26 : 0), y + S(1, 0.25 - i * 0.13) * (i ? 0.4 + i * 0.18 : 0), r + (i === 2 ? beat * 0.6 : 0)]);
    const N = sm(P, 7), e = N[N.length - 1], e0 = N[N.length - 6], ea = Math.atan2(e0[1] - e[1], e0[0] - e[0]);
    let uH = 0; for (let i = 0; i < 15; i++) uH += Math.hypot(N[i + 1][0] - N[i][0], N[i + 1][1] - N[i][1]);   // 心在第幾格長的地方
    // 鱗、腹甲、心跳的光。side：肚子在哪一側；uh：心在第幾格長的地方；far：後面那幾圈，光從前面一路傳過來，只剩鱗片的縫在亮
    const coat = (side, uh, sz, far, du = 0) => ({   // du：身子沿著自己盤的圈滑過去幾格
      mat: (u, v, id) => (!id && v * side > (far ? 0.46 : 0.4) ? (far ? 'pale2' : 'pale') : null),
      tex: (u, v, id, x, y, l) => {
        const s = v * side, d = far ? u + 120 : Math.abs(u - uh); if (Z) { u += du; const k = 1 - Math.abs(d - Z.run) / 30; if (!id && k > 0) { const g = s > (far ? 0.46 : 0.4) ? ((u / 5.6) % 1 < 0.24 ? -1 : 1) : scales(u, Math.asin(cl(v, -1, 1)) * 13, sz * 1.3, 0.26); if (g < 0) return K.c('hot', k > 0.72 ? 5 : k > 0.4 ? 4 : 3); if (k > 0.5) return K.c('hot', k > 0.8 ? 3 : 2); } }   // 最後一下心跳：光從胸口往兩頭跑出去，鱗片的縫先亮
        if (!id && s > (far ? 0.46 : 0.4)) { const b = (u / 5.6) % 1, k = far ? 0 : cl(1 - d / (15 + glow * 11)) * (0.55 + glow * 0.6); if (k > 0.14) return K.c('hot', b < 0.24 ? 1 + Math.round(k * 2) : k > 1.02 ? 6 : Math.min(5, 2 + Math.round(k * 3.6))); return (b < 0.24 ? -0.5 : b < 0.5 ? 0.12 : 0) + 0.06; }
        // 心跳的光傳過去：近的身子鱗縫亮一下，後面那幾圈整段微微亮起來
        const g = scales(u, Math.asin(cl(v, -1, 1)) * 13, sz * 1.3, 0.26), w = ((d / 130 - q.t * 2) % 1 + 1) % 1, on = !id && d < 420 && w > 0.9, up = on ? Math.sin((w - 0.9) * 10 * Math.PI) * (far ? 0.3 : 0.2) : 0;
        if (!far && g < 0) { if (d < 16 + glow * 8 && s > 0.06) return K.c('hot', d < 9 ? 3 : 2); if (on && w > 0.94) return K.c('hot', d < 60 ? 3 : 2); } return l < 0.06 || l > 0.94 ? up : (far ? g * 0.8 : g) + up;
      },
    });
    const ridge = (L, B, from, to, n, h, sd, wd = 0.2, ph = 0) => { for (let i = 0; i < n; i++) { const u = mix(from, to, i / (n - 1)), [x, y, r, a] = along(B, u), m = a + sd * Math.PI / 2, k = h * (0.8 + 0.3 * Math.sin(i * 2.1)) * (1 - 0.4 * i / n); lock(L, x + Math.cos(m) * (r - 2.4), y + Math.sin(m) * (r - 2.4), m + sd * 0.55, k, k * wd, sd * 1.1, q.t * 2 - i * 0.09 + ph, [5, 4, 3, 2], 0.3); } };
    const rim = ['hot', -0.15, 1, 0.84, 2];
    // 後面盤成一大圈的身子：從左邊的岩漿裡拱起來，繞過頭頂，從畫面上面出去，再從右邊落回岩漿裡
    if (Z) Z.coils(K, coat); else { const sway = (o) => ([x, y, r], i) => [x + S(1, o - i * 0.1) * 1.5 + W * 1.5, y + S(1, o + 0.2 - i * 0.1) * 1.7, r], rim2 = ['hot', -0.15, 1, 0.9, 1];
      const G = sm([[22, 154, 12], [5, 127, 12.2], [-5, 99, 12.2], [-4, 69, 12], [9, 40, 11.8], [32, 16, 11.6], [62, -6, 11.4], [96, -24, 11.2], [132, -38, 11], [172, -50, 11]].map(sway(0.6)), 4); K.part('mane2', { drop: 0, soft: 2 }, (L) => ridge(L, G, 0.1, 0.94, 27, 27, -1, 0.13)); K.form('hide2', Object.assign({ rim: rim2 }, coat(1, 0, 5.2, 1)), (L) => L.tube(G));
      const C = sm([[104, 156, 11], [108, 128, 11], [119, 105, 10.8], [136, 96, 10.6], [152, 108, 10.2], [160, 150, 10]].map(sway(0.3)), 4); K.part('mane2', { drop: 0, soft: 2 }, (L) => ridge(L, C, 0.18, 0.8, 14, 23, -1, 0.14)); K.form('hide2', Object.assign({ rim: rim2, amb: 0.06 }, coat(1, 0, 5.2, 1)), (L) => L.tube(C)); }
    // 遠的那隻爪子：往前按著
    D.claw(K, ...(Z ? Z.far : [[66 + W * 5, 92], [mix(mix(42, 46, W), 26, A), mix(mix(104, 94, W), 92, A)], [mix(mix(24, 30, W), -2, A), mix(mix(106, 74, W), 88, A) + S(1, 0.3)], 0.1 - W * 0.8 - A * 0.3]), -0.12, 1.12);
    // 背鬃和身體
    K.part('mane', { drop: 0, soft: 2 }, (L) => ridge(L, N, 0.96, 0.2, 32, 27, 1, 0.16));
    K.form('hide', Object.assign({ rim }, coat(-1, uH, 5.2)), (L) => { L.tube(N); L.ball(...(Z ? Z.near[0] : [74 + W * 6 - A * 2, 81 + W]), 12.4, 10.4, -0.5, { z: 4.2, id: 1 }); });
    // 近的那隻爪子：半抬著
    D.claw(K, ...(Z ? Z.near : [[72 + W * 6 - A * 5, 84 + W], [mix(mix(50, 62, W), 38, A), mix(mix(97, 100, W), 98, A)], [mix(mix(27, 42, W), 2, A), mix(mix(81, 74, W), 98, A) + S(1, 0.6) * 1.4], -0.3 - W * 0.5 + A * 0.3]), 0, 1.26);
    K.at(e[0], e[1], Z ? Z.nod : ea * 0.7 + q.hd * 0.6 + W * 0.1 - A * 0.12 + H * 0.16 + S(1, 0.15) * 0.03, () => K.scl(0, 0, 1.34, 1.34, () => D.head(K, q, Z ? Z.open : cl(A * 1 + W * 0.14 + H * 0.3), glow, S)));
    Ink248.melt(K, q, base, Z ? Z.spots(N) : [[80, 26], [110, 14], [156, 13], [5, 16]], { hide: 'hot', pale: 'hot', mane: 'hot', hide2: 'hot', pale2: 'hot', mane2: 'hot' });
  },
  // 圖鑑裡的全身：整條身子都離開岩漿，彎成一個長長的 S，四隻爪子，尾巴尖上一團火。身子是會翻的，肚子在胸口那裡轉到前面來，看得到心的光
  full: { form: 'emberwyrm', w: 150, draw(K, q) {
    const { cl, sm, mix, along, scales, lock } = Ink248, D = Ink248.D.emberwyrm, S = () => 0; q.full = 1;
    const N = sm([[176, 93, 1.4], [166, 95, 2.8], [157, 103, 4.4], [145, 121, 6.2], [123, 138, 7.8], [97, 147, 9.2], [68, 151, 10.4], [41, 148, 11.6], [25, 134, 12.4], [29, 115, 13], [50, 102, 13.4], [77, 96, 13.6], [102, 89, 13.2], [119, 74, 12.4], [120, 54, 11.4], [105, 39, 10.6], [83, 36, 9.8], [62, 44, 9.2]], 7);
    const U = [0]; for (let i = 1; i < N.length; i++) U.push(U[i - 1] + Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1])); const at = (k) => U[Math.round(k * 7)], len = U[U.length - 1];
    // 肚子朝哪裡：−1.3 在前進方向的左邊、0 正對著我們、1.3 在右邊
    const sw = (u, c, w) => { const t = cl((u - c) / w + 0.5); return t * t * (3 - 2 * t) * 2 - 1; }, phi = (u) => 1.3 * (u < at(9.6) ? sw(u, at(7.4), 46) : -sw(u, at(12.1), 62)), uH = at(11.3), rim = ['hot', -0.15, 1, 0.84, 2];
    const coat = {
      mat: (u, v, id) => (!id && Math.abs(Math.asin(cl(v, -1, 1)) - phi(u)) < 0.86 ? 'pale' : null),
      tex: (u, v, id, x, y, l) => {
        const a = Math.asin(cl(v, -1, 1)), p = phi(u), d = Math.abs(u - uH);
        if (!id && Math.abs(a - p) < 0.86) { const b = (u / 5.6) % 1, k = cl(1 - d / 22) * (1.05 - Math.abs(a - p) * 0.5); if (k > 0.14) return K.c('hot', b < 0.24 ? 1 + Math.round(k * 2) : k > 0.94 ? 6 : Math.min(5, 2 + Math.round(k * 3.6))); return (b < 0.24 ? -0.5 : b < 0.5 ? 0.12 : 0) + 0.06; }
        const g = scales(u, a * 13, 6.7, 0.26); if (g < 0 && d < 20 && Math.abs(a - p) < 1.5) return K.c('hot', d < 10 ? 3 : 2); return l < 0.06 || l > 0.94 ? 0 : g;
      },
    };
    // 背鬃：跟肚子永遠在相反的兩邊，翻身的地方轉到後面去，看不到
    const ridge = (L, from, to, n, h) => { for (let i = 0; i < n; i++) { const k = mix(from, to, i / (n - 1)), [x, y, R, a] = along(N, k), f = k * (N.length - 1), u = mix(U[Math.floor(f)], U[Math.ceil(f)], f % 1), s = -Math.sin(phi(u)), m = a + Math.PI / 2, sd = s < 0 ? -1 : 1, z = h * Math.abs(s) * (0.8 + 0.3 * Math.sin(i * 2.1)) * cl(R / 10, 0.4, 1); if (Math.abs(s) < 0.3) continue; lock(L, x + Math.cos(m) * (R - 2.4) * s, y + Math.sin(m) * (R - 2.4) * s, (sd > 0 ? m : m + Math.PI) + sd * 0.55, z, z * 0.17, sd * 1.1, -i * 0.09, [5, 4, 3, 2], 0.3); } };
    // 遠的兩條腿：後腿踩在地上，前爪往右上方張開
    D.claw(K, [84, 148], [98, 162], [86, 172], 0.06, -0.14, 1.06); D.claw(K, [118, 62], [138, 66], [150, 50], 0.1, -0.12, 1.1, -1);
    K.part('mane', { drop: 0, soft: 2 }, (L) => ridge(L, 0.97, 0.06, 60, 25));
    // 尾巴尖上的火
    K.part('mane', { drop: 0, soft: 2 }, (L) => { const [x, y] = N[2]; for (const [a, l, w, b] of [[0.7, 13, 2.6, -1], [-2.1, 15, 2.8, 1], [0.3, 19, 3, -1], [-1.6, 21, 3.2, 1], [-0.1, 25, 3.6, -1.1], [-1, 27, 3.8, 0.7], [-0.5, 31, 4.2, -0.6]]) lock(L, x, y, a, l, w, b, a * 0.3, [6, 5, 4, 2], 0.4); });
    K.form('hide', Object.assign({ rim }, coat), (L) => { L.tube(N); L.ball(111, 82, 12, 10, -0.7, { z: 3.6, id: 1 }); L.ball(58, 148, 12, 9, 0.1, { z: 3, id: 1 }); });
    // 近的兩條腿：後腿撐著身子，前爪往前按
    D.claw(K, [57, 149], [50, 167], [34, 174], 0.02, 0, 1.24); D.claw(K, [109, 86], [113, 112], [93, 121], 0.04, 0, 1.24);
    const e = N[N.length - 1], e0 = N[N.length - 6]; K.at(e[0], e[1], Math.atan2(e0[1] - e[1], e0[0] - e[0]) * 0.7, () => K.scl(0, 0, 1.34, 1.34, () => D.head(K, q, 0, 0.5, S)));
  } },
  // 出手那幾格：從嘴裡噴出去的一道火，嘴邊細、越遠越寬，邊上一條一條的火舌
  breath(K, q, A) {
    const { lock, hash, TW } = Ink248, f = q.fr * 0.19, [X, Y] = K.pos(-20, 6 + A * 2), a = 2.58, c = Math.cos(a), s = Math.sin(a), l = 90 * A, m = K.m, mid = (u) => Math.sin(u * 5 - f * TW) * 3 * u, rad = (u) => (2.2 + 10 * Math.pow(u, 0.75)) * (0.5 + A * 0.5); K.m = K.m0;
    K.part('hot', { drop: 0, out: false }, (L) => {
      for (const [u, sd, n] of [[0.9, 1, 26], [0.92, -1, 28], [0.74, -1, 26], [0.7, 1, 24], [0.52, -1, 22], [0.48, 1, 18]]) { const v = mid(u) + sd * rad(u) * 0.5; lock(L, X + c * l * u - s * v, Y + s * l * u + c * v, a + sd * 0.34, n * A, 5.4, -sd * 0.9, f + u, [3, 2, 2, 1], 0.5); }
      L.fill(X - 100, Y - 24, X + 8, Y + 84, (x, y) => {
        const u = ((x - X) * c + (y - Y) * s) / l; if (u < 0 || u > 1.06) return 0;
        const v = ((y - Y) * c - (x - X) * s - mid(u)) / rad(u), e = Math.abs(v), g = Math.sin(u * 15 + v * 2.4 - f * 9) * 0.1 + Math.sin(u * 7 - v * 3.6 - f * 6) * 0.1, tip = u > 0.72 ? (u - 0.72) * 2.6 : 0;
        if (e + tip + g > 1) return 0; const k = e * 0.74 + u * 0.5 + g + tip * 0.5; return k < 0.24 ? 6 : k < 0.48 ? 5 : k < 0.74 ? 4 : k < 1 ? 3 : 2;
      });
      for (let i = 0; i < 18; i++) { const u = 0.4 + hash(i, 1, 9) * 0.75, b = a + (hash(i, 2, 9) - 0.5) * 0.8, x = X + Math.cos(b) * l * u, y = Y + Math.sin(b) * l * u; L.dot(x, y, 3 + (i % 3)); if (i % 3 === 0) L.dot(x + 1, y, 4); }
    }); K.m = m;
  },
  // 一隻龍爪：s 肩、e 肘、h 手腕、a 手掌歪多少、f 爪子朝哪邊（−1 朝右）
  claw(K, s, e, h, a, amb, z, f = 1) {
    const { scales, lock } = Ink248, t = K.qt * 2;
    K.part('mane', { drop: 0, soft: 2, tone: amb ? -1 : 0 }, (L) => { for (const [o, l] of [[0.9, 11], [0.5, 15], [0.1, 12]]) lock(L, e[0], e[1] + 1, o, l, 2.2, -0.7, t + o, [5, 4, 3, 2]); });
    K.form('hide', { amb, k: 2, rim: ['hot', -0.15, 1, 0.84, 2], tex: (u, v) => scales(u, v * 4, 3.4, 0.16) }, (L) => L.tube([[s[0], s[1], 6 * z, 2], [(s[0] * 0.45 + e[0] * 0.55), (s[1] * 0.45 + e[1] * 0.55) + 1, 5 * z, 4], [e[0], e[1], 3.9 * z, 5], [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2, 3.2 * z, 5], [h[0], h[1], 2.5 * z, 5]]));
    // 掌心往下，三趾往前彎、一趾往後，爪尖細細長長的
    K.at(h[0], h[1], a, () => K.scl(0, 0, z * 1.06 * f, z * 1.06, () => {
      const z = 1, F = [[[0, -1], [-6, -4.6], [-11, -2.4], [-13.4, 2.6]], [[-0.6, 0.6], [-6, -0.4], [-10, 2.8], [-11, 8]], [[0, 2], [-3.4, 3], [-5.6, 7], [-5.2, 12]], [[1, 1.6], [4, 4], [4.4, 8], [2, 11.4]]];
      for (const f of F.slice().reverse()) { K.form('hide', { amb, k: 0.5 }, (L) => L.tube([[f[0][0], f[0][1], 2.3 * z], [f[1][0], f[1][1], 1.9 * z], [f[2][0], f[2][1], 1.3 * z]])); K.part('horn', { soft: 2, drop: 0, tone: amb ? -1 : 0 }, (L) => { const [x0, y0] = f[2], [x1, y1] = f[3], dx = x1 - x0, dy = y1 - y0; L.limb([[x0, y0, 1.25 * z], [x0 + dx * 0.5 - dy * 0.1, y0 + dy * 0.5 + dx * 0.1, 0.9 * z], [x1, y1, 0.35]], (u, d) => (d > 0.2 ? 3 : 5)); }); }
      K.form('hide', { amb, k: 1, out: false, drop: 0 }, (L) => L.ball(-0.4, 0.2, 3.4 * z, 2.9 * z, 0));
    }));
  },
  // 頭：修長的吻、微微上翹的鼻子、壓低的眉骨、往後掃的鹿角；嘴是閉著的，嘴角往下
  head(K, q, open, glow, S) {
    const { lock, TW, sm, scales, chain } = Ink248, t = q.t, ph = t * 2, blink = q.H > 0.4 || (q.pose === 'idle' && t > 0.72 && t < 0.78), D = Ink248.D.emberwyrm, N0 = { out: false, drop: 0 }, M0 = { drop: 0, soft: 2 }, rim = ['hot', -0.1, 1, 0.88, 2], FL = [5, 4, 3, 2];
    const antler = (dx, dy, tone, z = 1) => K.mov(dx, dy, () => K.at(-7, -8, 0.14, () => K.scl(0, 0, z, z, () => K.form('horn', { k: 0.5, amb: tone, tex: (u, v) => (v > -0.3 && v < 0.5 && u % 6 < 1.4 ? -0.16 : 0) }, (L) => { L.tube(sm([[0, 1, 2.5], [2.4, -5, 2], [8, -10, 1.7], [15, -12.6, 1.4], [23, -14.4, 1.1], [32, -19.6, 0.4]], 4)); L.tube(sm([[1.6, -3.4, 1.5], [-3, -8.6, 1.1], [-4.4, -15, 0.4]], 3)); L.tube(sm([[7.4, -9.6, 1.5], [7, -16, 1.1], [11.6, -22, 0.4]], 3)); L.tube(sm([[17.6, -13, 1.2], [25, -11.4, 0.9], [33, -8, 0.4]], 3)); }))));
    antler(-5, 0.4, -0.34, 0.92);
    // 遠的那一根鬚
    const whisk = (x, y, a, len, ph, c, bd = 0.05) => K.part('mane', M0, (L) => { const P = chain(x, y, a, 24, len / 24, (u) => bd + 0.17 * Math.cos(TW * (ph - u * 1.2)) * (0.25 + u)).map(([X, Y], i) => [X, Y, Math.max(0.42, 0.92 * (1 - i / 22))]); L.limb(P, (k) => (k < 0.3 ? c : k < 0.7 ? c - 1 : c - 2)); });
    if (q.full) whisk(-35, -1.6, -2.9, 30, 0.42, 4, 0.1); else whisk(-35, -1.6, 2.9, 40, ph * 0.5 + 0.4, 4);
    // 頸邊的鬃毛：一束一束長長地往後飄，中間的最長
    K.part('mane', M0, (L) => { for (const i of [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6]) { const u = i / 12, k = Math.sin(Math.PI * (0.12 + u * 0.8)), sd = u < 0.45 ? 1 : -1; lock(L, 1 + 4 * k, -10 + u * 20, -0.78 + u * 2.3, (20 + 19 * k) * (i % 2 ? 0.86 : 1.06), 2.3 + k * 0.8, sd * (0.95 - k * 0.5), ph * 0.5 - i * 0.07, FL, 0.4); } });
    // 下顎
    const jaw = open * 0.52;
    if (open > 0.12) K.part('maw', N0, (L) => { L.poly([[-4, 2], [-36, 1], [-30, 4 + open * 15], [-6, 9 + open * 3]], (u, v) => (v < 3 ? 0 : v < 5 + open * 4 ? 1 : 2)); });
    K.form('hide', { k: 1.6, rim, mat: (u, v, id) => (id === 1 && v < 0.05 ? 'pale' : null), tex: (u, v, id) => (id === 1 && v < 0.05 && u % 4 < 0.9 ? -0.34 : 0) }, (L) => L.rot(-4, 4, -jaw, () => { L.tube([[-1, 5.4, 4.8], [-10, 7.6, 3.8], [-20, 7.4, 2.8], [-29, 5.8, 2.2], [-33.4, 4.5, 1.6]], { id: 1 }); }));
    K.part('mane', M0, (L) => L.rot(-4, 4, -jaw, () => { for (const [x, y, a, l, r] of [[-29.6, 7, 1.75, 9, 1.3], [-13, 10.4, 0.95, 15, 1.6], [-26.6, 8.4, 1.5, 15, 1.6], [-17.6, 10, 1.1, 18, 1.8], [-22.4, 9.4, 1.3, 20, 1.9]]) lock(L, x, y, a, l, r, -0.7, ph * 0.5 + x * 0.06, [4, 4, 3, 2], 0.5); }));
    if (open > 0.3) K.part('maw', N0, (L) => { L.rot(-4, 4, -jaw, () => { for (const x of [-31, -26, -21]) L.poly([[x - 1.3, 4.4], [x, 0.4], [x + 1.3, 4.4]], 5); L.limb([[-10, 4, 1.6], [-20, 2.6, 1.6], [-28, 3, 0.8]], 3); }); });
    if (q.A > 0.3) D.breath(K, q, q.A);
    // 腮邊的骨刺，四片往後張
    K.form('hide', { k: 0.3, rim, tex: (u, v) => (v < -0.1 && v > -0.5 ? 0.2 : 0) }, (L) => { [[-1, 10, 0.86, 12], [1.4, 6.6, 0.5, 15], [2.6, 2, 0.14, 16], [1.6, -3, -0.2, 14]].forEach(([x, y, a, l], i) => { const A = a + S(1, i * 0.1) * 0.04, c = Math.cos(A), s = Math.sin(A); L.tube([[x - c * 4, y - s * 4, 3.1], [x + c * l * 0.4, y + s * l * 0.4 + 0.5, 2.3], [x + c * l, y + s * l - 0.6, 0.4]], { id: i + 1 }); }); });
    // 頭骨、吻、鼻頭、鼻翼、鼻樑、眉骨、顴骨
    K.form('hide', { k: 2.2, rim, tex: (u, v, id) => (id === 2 ? scales(u * 9 + 30, v * 9, 3.6, 0.18) : id === 0 && v > -0.5 && v < 0.3 && u < 15 ? scales(u, v * 7, 3.6, 0.18) : 0) }, (L) => {
      L.ball(-5, -1, 9.4, 9, 0, { id: 2 }); L.tube([[-6, -1.4, 7.6], [-14, -1.8, 6.2], [-22, -1, 4.7], [-29, -0.8, 4], [-35, -0.6, 3.6], [-38, 0.6, 2.4]], { id: 0 });
      L.ball(-35.8, -3.9, 3.7, 2.8, 0.34, { z: 1.8, id: 1 }); L.ball(-31.8, -2.2, 2.4, 1.7, 0.2, { z: 3, id: 1, k: 0.8 }); L.tube([[-31, -4.9, 0.9], [-26, -5.5, 1.2], [-21, -6.4, 1.5]], { z: 3, id: 1, k: 1 });
      L.tube([[-22.6, -4.6, 1.2], [-17.6, -6.8, 2.4], [-10, -8.4, 2.9], [-3, -9.8, 2.2], [3.6, -13.4, 0.8]], { z: 5.8, id: 1, k: 0.9 }); L.tube([[-19, 2.4, 1.2], [-12, 3.4, 2.4], [-4, 2.2, 2.6]], { z: 3.6, id: 1, k: 1 }); L.ball(-6, 5.4, 5.4, 4.2, 0.2, { z: 2.6, id: 2 });
    });
    // 耳朵
    K.part('hide', { soft: true, drop: 1 }, (L) => L.blob([[-1, -6], [6, -11], [16, -12 + S(2) * 0.5], [10, -6.4], [3, -3]], (u, v) => (v > -7.4 - (u - 5) * 0.3 ? 2 : 4), 4));
    antler(0, 0, 0);
    // 眉毛蓋過角根，往後飄
    K.part('mane', M0, (L) => { for (const [x, y, a, l, r, o] of [[-9, -9.4, -0.34, 21, 1.5, 0.1], [-13.6, -8.6, -0.5, 19, 1.6, 0], [-18, -7.2, -0.72, 14, 1.5, 0.2]]) lock(L, x, y, a, l, r, 0.55, ph * 0.5 + o, [5, 5, 4, 3], 0.3); });
    // 嘴縫（嘴角往下收）、鼻孔、吻上兩道皺、獠牙
    K.part('hide', N0, (L) => { if (open < 0.12) { const P = sm([[-38.4, 2.2], [-35, 4], [-29, 3.2], [-22, 3.4], [-16, 5], [-11.4, 8.4]], 4); L.line(P.map(([x, y]) => [x, y - 0.8]), 4, true); L.line(P, 0, false); } L.line([[-38, -2.6], [-36.4, -3.8], [-34.8, -3]], 0); L.dot(-34.8, -2.2, 0); L.line([[-30, -4], [-27.4, -2.2], [-27, 0]], 1, true); L.line([[-26, -4.4], [-23.6, -2.4], [-23.4, 0]], 1, true); });
    K.part('maw', N0, (L) => { L.poly([[-33, 3], [-31.8, 7.4], [-30, 3]], 5); L.poly([[-25, 3], [-24.2, 5.4], [-23, 3]], 5); if (open > 0.3) for (const x of [-27.6, -20]) L.poly([[x - 1.2, 2.6], [x, 6], [x + 1.2, 2.6]], 5); });
    // 眼睛：細長、往鼻子那頭斜下去，眼尾拖一道火光
    K.part('eye', N0, (L) => { if (blink) L.line([[-19, -1.6], [-15, -1.2], [-10.6, -3.2]], 0); else L.stamp(-14.6, -2.9, ['      ooo', '  ooooyyo', 'ooykwyyo ', ' oykyyo  ', '  obbo   '], { o: 0, y: 3, w: 5, k: 0, b: 2 }); });
    if (!blink) K.part('hot', N0, (L) => { L.line([[-9.6, -3.8], [-7, -5]], 4); L.line([[-7, -5], [-3.4, -6]], 3); });
    if (q.full) whisk(-34.6, 0.6, 2.5, 46, 0.1, 5, -0.085); else whisk(-34.6, 0.6, 2.62, 46, ph * 0.5, 5);
  },
  // 身邊：岩漿裡往上竄的火星，嘴邊一口一口吐出來的熱煙
  fx(F, t, back) {
    if (back) { F.motes(34, 0, 150, 122, -28, 0.36, ['#ff7418', '#ffcc3c', '#c83010'], { sway: 8, big: 5 }); return; }
    F.motes(16, -6, 120, 122, 12, 0.44, ['#ffe24a', '#ff9a30'], { seed: 50, sway: 6, big: 7 });
    const u = (t * 0.4) % 1; for (let i = 0; i < 9; i++) { const v = u * 1.6 - i * 0.07; if (v > 0 && v < 1) F.puff(14 - v * 30, 50 - v * 18 + Math.sin(v * 7 + i * 1.9) * (1 + v * 4), 0.7 + v * 3.4 * (0.6 + F.hash(i) * 0.5), v < 0.3 ? '#ffb848' : v < 0.5 ? '#c86028' : '#6a3a30', 0.7 - v * 0.6); }
  },
};

;
// ===== [v248sisui] 司歲的新造型：碎裂的面具、胸口的沙漏、往兩邊飄的長斗篷 =====
// 用途：2027-01-02 作者挑的「纖細版」。身體、斗篷、四周的碎玻璃都在這一段，三個型態各一張
// ---- 司歲：沙漏的守護靈。瘦長的魔王：帶角的兜帽、碎裂的面具、身體就是一座沙漏，長袍暗紫，腰間垂著一長條歲簿 ----
//  ・座標：x 以身體中線為 0，y 由上往下，頭頂 −12、地面 133；一格＝背景的一格（136 格高）
//  ・手臂、長杖、頭各自有自己的轉動（at），蓄力、出手、受傷、倒下都是把關節轉過去再重畫
//  ・往兩邊飄的斗篷和身後的黑霧很大，畫在隊伍後面（behind），其他的是身體（body）
//  ・第三型態「逆時之相」：面具掉了一半，裡面是空的、只剩一團青火；杖頭的燈碎了；時輪接成一整圈倒著轉；砂往上流
const Sisui248 = (() => {
  const TW = Math.PI * 2, RD = Math.PI / 180;
  const RAMP = {
    gold: ['0', '#2e1a0c', '1', '#5c3812', '2', '#8e5e22', '3', '#c8923a', '4', '#f0c860', '5', '#fff4bc'],
    robe: ['A', '#0e0a1a', 'B', '#1e1734', 'C', '#322850', 'D', '#4a3d70', 'E', '#6a5a98', 'F', '#9a8ac8'],
    bone: ['M', '#4c3e48', 'N', '#8e7e80', 'O', '#c4b4a4', 'P', '#e8dcc4', 'Q', '#fdf7e6'],
    brz: ['α', '#170e18', 'β', '#3a2530', 'γ', '#644636', 'δ', '#94703e', 'ε', '#c89e54', 'ζ', '#f8e2a4'],
    horn: ['η', '#1c100e', 'θ', '#3c2420', 'ι', '#68483a', 'κ', '#967054', 'λ', '#c8a47c', 'μ', '#f6e2bc'],
    glas: ['ν', '#24406a', 'ξ', '#4c7ca8', 'ο', '#86b8d8', 'π', '#c4e6f4', 'ρ', '#f6ffff'],
    sand: ['σ', '#6c4018', 'τ', '#a87028', 'υ', '#d8a848', 'φ', '#f4d888', 'χ', '#fff6d0'],
    plat: ['ā', '#150c18', 'ē', '#33213a', 'ī', '#5c4242', 'ō', '#946e3e', 'ū', '#d0a24e', 'ȳ', '#ffeeb0'],
    warm: ['¢', '#1a1020', '£', '#35213a', '¤', '#4c3452', '¥', '#70506a', '§', '#a87e74', '¶', '#f0c890'],
    red: ['6', '#3c1018', '7', '#6e2024', '8', '#a83a34', '9', '#e0745c'],
  };
  const IX = {}, PALX = {};
  for (const k in RAMP) { const r = RAMP[k], n = r.length / 2, L = []; for (let i = 0; i < n; i++) { L.push(r[i * 2]); PALX[r[i * 2]] = r[i * 2 + 1]; } L.forEach((c, i) => { IX[c] = [L, i]; }); }
  Object.assign(PALX, { '@': '#ffe070', '*': '#ffffff', '+': '#bfe0f0', '=': '#6c94bc', '~': '#38557c', '#': '#0a0614' });
  // 第三型態：金屬變成青白色、布更深更冷、砂會發光
  const TO3 = { gold: ['#16123c', '#2c3c80', '#4676b8', '#78bce0', '#b8f0ff', '#ffffff'], robe: ['#06040f', '#100c26', '#1c1742', '#2e2c68', '#4a58a4', '#84a8e8'], brz: ['#0a0818', '#1a1a38', '#2c3660', '#44608e', '#6ea4c4', '#d0f6ff'], plat: ['#08060f', '#16142e', '#28305a', '#446494', '#74b0d4', '#d8faff'], sand: ['#1a4a80', '#2c86c0', '#62ccec', '#b4f4ff', '#ffffff'], warm: ['#0a0e24', '#14244a', '#1e3a6a', '#2c5a90', '#4c92c4', '#a4ecff'], horn: ['#0c0814', '#221a30', '#3c3450', '#605c7c', '#98a0bc', '#e4f4ff'] }, PAL3 = Object.assign({}, PALX);
  for (const k in TO3) TO3[k].forEach((c, i) => { PAL3[RAMP[k][i * 2]] = c; });
  Object.assign(PAL3, { '@': '#7ff0ff', '#': '#04020c' });
  let NOW = PALX;   // 現在用哪一份顏色
  const up = (c, d) => { const r = IX[c]; return r ? r[0][Math.max(0, Math.min(r[0].length - 1, r[1] + d))] : c; };
  const X0 = 160, Y0 = 60, WW = 320, HH = 220;   // 暫存的一層：x −160～159、y −60～159
  // ---- 關節：把接下來畫的東西繞 (px,py) 轉 a、再移 (dx,dy) ----
  let TF = null;
  const mul = (A, B) => (A ? [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]] : B);
  const pt = (x, y) => (TF ? [TF[0] * x + TF[2] * y + TF[4], TF[1] * x + TF[3] * y + TF[5]] : [x, y]);
  const tf = (M, fn) => { const o = TF; TF = mul(TF, M); try { fn(); } finally { TF = o; } };
  const at = (px, py, a, dx, dy, fn) => { const c = Math.cos(a), s = Math.sin(a); tf([c, s, -s, c, px - c * px + s * py + dx, py - s * px - c * py + dy], fn); };
  const spin = (x, y, px, py, a) => { const c = Math.cos(a), s = Math.sin(a), u = x - px, w = y - py; return [px + u * c - w * s, py + u * s + w * c]; };
  // 一塊東西：先畫在自己的一層上，左上的邊亮一階、右下的邊暗一階，外面描一圈深色，再蓋到身上
  const g = new Array(WW * HH).fill(null);   // 大家共用一張，畫完只清用到的那一塊
  const part = (P, o, fn) => {
    let bx0 = WW, by0 = HH, bx1 = -1, by1 = -1;
    const raw = (x, y, c) => { x = Math.floor(x) + X0; y = Math.floor(y) + Y0; if (c && x >= 0 && y >= 0 && x < WW && y < HH) { g[y * WW + x] = c; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } }, at0 = (x, y) => (x < 0 || y < 0 || x >= WW || y >= HH ? null : g[y * WW + x]);
    const put = (x, y, c) => { if (TF) { const q = pt(x, y); raw(q[0], q[1], c); } else raw(x, y, c); };
    const L = { put, get: (x, y) => { const q = pt(x, y); return at0(Math.floor(q[0]) + X0, Math.floor(q[1]) + Y0); },
      fill(x0, y0, x1, y1, f) {
        if (!TF) { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { const c = f(x + 0.5, y + 0.5); if (c) raw(x, y, c); } return L; }
        const Q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => pt(x, y)), xs = Q.map((q) => q[0]), ys = Q.map((q) => q[1]), D = TF[0] * TF[3] - TF[1] * TF[2] || 1e-6;
        for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { const a = x + 0.5 - TF[4], b = y + 0.5 - TF[5], c = f((a * TF[3] - b * TF[2]) / D, (b * TF[0] - a * TF[1]) / D); if (c) raw(x, y, c); } return L; },
      // 一列一列找出形狀的左右邊，只算裡面的格子
      poly(pts, f) {
        const fs = typeof f === 'string', n = pts.length, q = TF ? pts.map((p) => pt(p[0], p[1])) : pts, M = TF || [1, 0, 0, 1, 0, 0], D = M[0] * M[3] - M[1] * M[2] || 1e-6, X = []; let y0 = 1e9, y1 = -1e9; for (const p of q) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
        for (let y = Math.max(-Y0, Math.floor(y0)); y <= Math.min(HH - Y0 - 1, y1); y++) {
          const Y = y + 0.5; X.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) if ((q[i][1] > Y) !== (q[j][1] > Y)) X.push((q[j][0] - q[i][0]) * (Y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]); X.sort((a, c) => a - c);
          for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.ceil(X[k] - 0.5); x + 0.5 < X[k + 1]; x++) { let c = f; if (!fs) { if (TF) { const a = x + 0.5 - M[4], e = Y - M[5]; c = f((a * M[3] - e * M[2]) / D, (e * M[0] - a * M[1]) / D); } else c = f(x + 0.5, Y); } if (c) raw(x, y, c); }
        }
        return L;
      },
      disc(cx, cy, r, f, ry) { ry = ry || r; return L.fill(cx - r - 1, cy - ry - 1, cx + r + 1, cy + ry + 1, (x, y) => (Math.hypot((x - cx) / r, (y - cy) / ry) <= 1 ? (typeof f === 'string' ? f : f(x - cx, y - cy)) : null)); },
      line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w <= 1) put(x, y, c); else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x - w / 2 + 0.5 + a, y - w / 2 + 0.5 + b, c); } return L; },
      curve(x0, y0, cx, cy, x1, y1, c, w = 1) { const n = Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) * 1.4); for (let i = 0; i <= n; i++) { const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1, k = typeof w === 'function' ? w(t) : w; if (k <= 1) put(x, y, c); else L.disc(x, y, k / 2, c); } return L; },
      rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === 'string' ? c : c(i, j)); return L; },
      rows(x, y, R) { const w = R[0].length / 2, h = R.length / 2, q = pt(x + w, y + h), a = Math.round(q[0] - w), b = Math.round(q[1] - h); R.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') raw(a + i, b + j, s[i]); }); return L; } };   // rows：一格一格點好的圖不轉，只跟著移
    fn(L);
    const F = P.fine, out = [];
    for (let y = Math.max(0, by0 - 1); y <= Math.min(HH - 1, by1 + 1); y++) for (let x = Math.max(0, bx0 - 1); x <= Math.min(WW - 1, bx1 + 1); x++) {
      let c = g[y * WW + x];
      if (c) { if (o.rim !== false) { const a = !at0(x, y - 1) || !at0(x - 1, y), b = !at0(x, y + 1) || !at0(x + 1, y); if (a && !b) c = up(c, 1); else if (b && !a) c = up(c, -1); } out.push(x, y, c); }
      else if (o.out !== false) { const q = at0(x, y + 1) || at0(x + 1, y) || at0(x - 1, y) || at0(x, y - 1); if (q) out.push(x, y, o.out || (IX[q] ? IX[q][0][0] : '#')); }
    }
    for (let i = 0; i < out.length; i += 3) F(out[i] - X0, out[i + 1] - Y0, out[i + 2]);
    for (let y = by0; y <= by1; y++) g.fill(null, y * WW + bx0, y * WW + bx1 + 1);
  };
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const qb = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c;
  // 折線變成順的邊：一串控制點之間用 Catmull–Rom 接起來
  const smooth = (pts, n = 8, closed) => { const o = [], N = pts.length, at = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]); for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push([0, 1].map((q) => b[q] + 0.5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + t * (3 * (b[q] - c[q]) + d[q] - a[q]))))); } if (!closed) o.push(pts[N - 1]); return o; };
  const hash = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 7, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // 褶子：F 是一串 [x0,y0,cx,cy,x1,y1,寬]；褶溝暗、左邊一條亮。回傳要加減幾階
  const folds = (F) => { const C = F.map(([x0, y0, cx, cy, x1, y1, w]) => { const m = new Map(), n = Math.ceil((Math.abs(y1 - y0) + Math.abs(x1 - x0)) * 2); for (let i = 0; i <= n; i++) { const t = i / n; m.set(Math.floor(qb(y0, cy, y1, t)), [qb(x0, cx, x1, t), t]); } return [m, w]; }); return (x, y) => { let d = 0; for (const [m, w] of C) { const q = m.get(Math.floor(y)); if (!q) continue; const e = x - q[0], k = w * Math.sin(Math.PI * Math.min(1, 0.15 + q[1] * 0.85)); if (e >= 0 && e < k) d = Math.min(d, -1 - (e < k * 0.4 && w > 3 ? 1 : 0)); else if (e < 0 && e >= -1.1 - w * 0.12 && !d) d = 1; } return d; }; };


  // ======== 斗篷：兩邊各一片薄布，上下緣照作者畫的四條線走，尾端撕成幾片 ========
  // 一片布：sd 往哪邊，top／bot 是上下緣（離身體幾格 → 高度），tat 是尾端撕開的每一片〔從幾成, 到幾成, 尖端在幾成, 尖端離身體幾格, 上面的裂口到哪, 下面的裂口到哪〕
  const curveY = (pts) => { const C = smooth(pts, 12), m = []; C.push(pts[pts.length - 1]); let k = 1; for (let d = 0; d <= 170; d++) { while (k < C.length - 1 && C[k][0] < d) k++; const a = C[k - 1], b = C[k], q = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0] || 1))); m.push(a[1] + (b[1] - a[1]) * q); } return m; };
  const ease = (q) => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
  const sheet = (P, T, o, sc = 1) => part(P, { rim: false }, (L) => {   // sc：縮短成幾成（圖鑑用）
    const top = o._t || (o._t = curveY(o.top)), bot = o._b || (o._b = curveY(o.bot)), dMax = Math.max(...o.tat.map((q) => q[3])), base = o.tone || 'C';
    for (let d = o.top[0][0]; d <= dMax; d++) {
      const th = d * 0.066 - TW * T + o.ph * TW, grow = ease((d - 16) / 100), y0 = top[d] + o.amp * grow * Math.sin(th) + o.amp * 0.3 * grow * Math.sin(th * 2 + 1), y1 = bot[d] + o.amp * 0.34 * grow * Math.sin(th - 0.9), H = y1 - y0;
      for (let y = Math.floor(y0); y <= y1; y++) {
        const w = (y + 0.5 - y0) / H; if (w < 0 || w > 1) continue;
        let i = 0; while (i < o.tat.length - 1 && w > o.tat[i][1]) i++;
        const [w0, w1, wt, tip, r0, r1] = o.tat[i], dn = w > wt, c = dn ? (w - wt) / (w1 - wt || 1e-6) : (wt - w) / (wt - w0 || 1e-6), root = dn ? r1 : r0;
        if (d >= tip) continue;
        // 撕開的邊：一段一段的小破口，尖的那頭朝著風去的方向
        const per = dn ? 13 : 19, q = d / per + i * 0.37 + (dn ? 0 : 0.5), fr = q - Math.floor(q), rag = (dn ? 0.34 : 0.14) * (0.5 + hash(Math.floor(q), i, o.id)) * (1 - fr) * ease((d - root + 14) / 20);
        const lim = d <= root ? 9 : Math.pow((tip - d) / (tip - root), 0.95); if (c + rag > lim && d > root - 10) continue;
        // 明暗：整片布順著波浪一段亮一段暗，再加幾條順著風的褶子（fo 每一條：在幾成的地方、亮邊多寬、從哪到哪）
        const lg = Math.cos(th + w * 2.1 + 0.5); let k = lg > 0.35 ? 1 : lg < -0.66 ? -1 : 0;
        for (let j = 0; j < o.fo.length; j++) {
          const [wf, lw, a, z] = o.fo[j], wj = wf + 0.035 * Math.sin(d * 0.05 + j * 2.1) + 0.012 * Math.sin(th + j), e = (w - wj) * H, gw = Math.min(1, (d - 6) / 46);
          if (d < a || d > z) continue; if (e >= 0 && e < 1.05) k = d < 54 ? -2 : -1; else if (e >= 1.05 && e < 1.05 + 1 + lw * gw) k = Math.max(k, 0) + 1; else if (e < 0 && e > -lw * 0.8 * gw) k = Math.min(k, 0) - 1;
        }
        if (d > 62 && k < -1) k = -1; const et = y - y0, eb = Math.min(y1 - y, (lim - c - rag) * (dn ? w1 - wt : 9) * H); if (et < 1.1) k = 2; else if (et < 2.1) k = Math.max(k, 1); else if (eb < 1.2) k = Math.min(k, -1); else if (!dn && d > root && (lim - c - rag) * (wt - w0) * H < 1.15) k = 1;
        L.put(o.sd < 0 ? -Math.floor(d * sc) - 1 : Math.floor(d * sc), y, up(base, k));
      }
    }
  });
  const LT = [[8, 72], [10, 80], [12, 90], [15, 99], [22, 107], [32, 112], [43, 111], [54, 106], [66, 97.5], [79, 88.5], [97, 80.5], [117, 77], [136, 80], [153, 85]], LB = [[8, 98], [12, 106], [16, 114], [24, 123.6], [33, 128], [42, 130], [59, 129.6], [79, 128.4], [94, 130.6], [153, 132]];
  const RT = [[8, 72], [10, 80], [13, 90], [21, 99], [33, 105], [48, 107], [63, 102], [81, 98.6], [100, 100], [120, 106]], RB = [[8, 96], [12, 106], [16, 113], [23, 119.6], [38, 125.6], [56, 128.6], [79, 130.8], [120, 132]];
  const CLOAK = [
    { id: 11, sd: -1, ph: 0.18, amp: 4, tone: 'B', fo: [[0.16, 1, 12, 110], [0.5, 1.4, 14, 100], [0.8, 1, 16, 90]], top: LT.map(([d, y]) => [d, y + (d > 30 ? 3 : 0)]), bot: LB,
      tat: [[0, 0.21, 0.12, 128, 106, 96], [0.21, 0.37, 0.28, 110, 96, 90], [0.37, 0.57, 0.5, 103, 90, 82], [0.57, 0.74, 0.66, 95, 82, 78], [0.74, 1, 0.88, 91, 78, 74]] },
    { id: 12, sd: 1, ph: 0.55, amp: 3.4, tone: 'B', fo: [[0.2, 1, 12, 90], [0.56, 1.4, 14, 80]], top: RT.map(([d, y]) => [d, y + (d > 30 ? 3 : 0)]), bot: RB, tat: [[0, 0.34, 0.2, 104, 88, 74], [0.34, 0.62, 0.5, 86, 74, 66], [0.62, 1, 0.8, 82, 66, 64]] },
    { id: 13, sd: -1, ph: 0, amp: 5, top: LT, bot: LB, fo: [[0.07, 1.6, 30, 146], [0.17, 0.8, 11, 104], [0.27, 2.6, 20, 112], [0.4, 1, 10, 96], [0.49, 2.2, 34, 94], [0.61, 0.8, 12, 86], [0.7, 2.4, 24, 84], [0.82, 0.8, 14, 78], [0.91, 1.4, 30, 96]],
      tat: [[0, 0.15, 0.06, 153, 118, 102], [0.15, 0.27, 0.2, 119, 102, 97], [0.27, 0.42, 0.35, 107, 97, 82], [0.42, 0.5, 0.46, 96, 82, 86], [0.5, 0.66, 0.58, 104, 86, 74], [0.66, 0.76, 0.72, 86, 74, 78], [0.76, 0.89, 0.83, 95, 78, 72], [0.89, 1, 0.96, 106, 72, 80]] },
    { id: 14, sd: 1, ph: 0.37, amp: 4, top: RT, bot: RB, fo: [[0.1, 1.5, 26, 110], [0.24, 0.8, 11, 80], [0.38, 2.2, 20, 96], [0.53, 0.9, 12, 66], [0.63, 1.9, 28, 78], [0.78, 0.8, 13, 62], [0.9, 1.4, 26, 92]],
      tat: [[0, 0.2, 0.08, 120, 96, 86], [0.2, 0.38, 0.3, 102, 86, 72], [0.38, 0.52, 0.46, 79, 72, 66], [0.52, 0.72, 0.62, 92, 66, 60], [0.72, 0.84, 0.78, 76, 60, 66], [0.84, 1, 0.95, 101, 66, 76]] },
  ];
  // 布的尾巴散成砂：尖端附近和再過去一點，零零星星的金點
  const dust = (T, put) => { for (const o of CLOAK.slice(2)) for (const [i, q] of o.tat.entries()) { const d0 = q[3], th = d0 * 0.066 - TW * T + o.ph * TW, g0 = ease((d0 - 16) / 100), y0 = o._t[d0] + o.amp * g0 * Math.sin(th) + o.amp * 0.3 * g0 * Math.sin(th * 2 + 1), y1 = o._b[d0] + o.amp * 0.34 * g0 * Math.sin(th - 0.9), y = y0 + (y1 - y0) * q[2];
    for (let j = 0; j < 7; j++) { const u = (hash(j, i, o.id) + T) % 1, d = d0 - 9 + u * 24, yy = y + (hash(j, i + 9, o.id) - 0.5) * (4 + u * 9) - u * 3; if (u < 0.92) put(o.sd < 0 ? -d - 1 : d, yy, u < 0.45 ? 'φ' : u < 0.7 ? 'υ' : '2'); } } };
  // 斗篷從肩膀後面垂下來的那一段，到腰邊收進去再飄開
  const capeBack = (P, T) => part(P, {}, (L) => {
    const a = Math.sin(TW * T) * 0.6, R = smooth([[16, 24], [24, 36], [26 + a, 52], [23 + a, 70], [18, 86], [17, 98]], 6), Lf = smooth([[-17, 98], [-18, 86], [-23 - a, 70], [-26 - a, 52], [-24, 36], [-16, 24]], 6), fo = folds([[-18, 30, -22, 56, -14, 94, 2], [18, 30, 22, 56, 14, 94, 2], [-13, 50, -15, 70, -11, 96, 2], [13, 50, 15, 70, 11, 96, 2]]);
    L.poly([...R, ...Lf], (x, y) => up('B', fo(x, y)));
  });


  // ---- 時輪：細細的一圈，斷成幾截，各自慢慢浮動 ----
  const WC = [1, 27], WR = 40, WT = 6;
  // 起、迄（度，正上方是 0，順著轉）、往外移幾格、節拍、芒〔在幾度, 多長〕
  const SEG = [[294, 337, -0.5, -0.3, 0.0, []], [23, 99, 0.5, -0.3, 0.15, [[46, 11], [90, 12]]], [104, 131, 3, 2, 0.6, [[118, 11]]]];
  const SEG3 = [[0, 360, 0, 0, 0, Array.from({ length: 12 }, (_, i) => [i * 30, i % 3 ? 5 : 13])]];   // 第三型態：接成一整圈
  // o：rot 轉多少度、out 往外散開幾格、fall 往下掉幾格、lit 亮起來、whole 一整圈
  const ring = (P, v, o) => (o.whole ? SEG3 : SEG).forEach(([a0, a1, ox, oy, ph, ray], si) => {
    const sx = Math.sign(ox), dx = ox + v(ph) * 0.6 * sx + sx * o.out * (1 + si * 0.5), dy = WC[1] + oy + v(ph + 0.2) * 0.7 + o.fall * (1 + si * 0.35) - o.out * (si ? -0.3 : 0.6), R = WR + (o.whole ? 3 : 0), lit = o.lit;
    part(P, { rim: false, out: '0' }, (L) => {
      let u0 = 99, v0 = 99, u1 = -99, v1 = -99; for (let a = a0 - 1; a <= a1 + 1; a++) for (const r of [R - WT - 2, R + 15]) { const q = (a + o.rot) * RD, u = Math.sin(q) * r, w = -Math.cos(q) * r; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, w); v1 = Math.max(v1, w); }   // 只看這一截碰得到的範圍
      L.fill(dx + u0 - 1, dy + v0 - 1, dx + u1 + 1, dy + v1 + 1, (X, Y) => {
        const x = X - dx, y = Y - dy, r = Math.sqrt(x * x + y * y); if (r < R - WT - 1 || r > R + 14) return null;
        const aa = Math.atan2(y, x) / RD + 90, a = ((aa - o.rot) % 360 + 720) % 360, e = o.whole ? 99 : Math.min(a - a0, a1 - a) * r * RD;   // e：離斷口幾格
        if (a < a0 || a > a1) return null;
        for (const [z, l] of ray) { const s = (r - R) / l, q = ((a - z + 540) % 360) - 180; if (s >= -0.1 && s < 1 && Math.abs(q) * RD * r < 2.7 * (1 - s)) return q < 0 ? '5' : '3'; }   // 往外伸的芒
        if (r > R || r < R - WT) return null;
        if (e - hash(Math.floor(r * 0.8), si, 9) * 2.6 < 0) return null;   // 斷口是鋸齒
        if (!o.whole && si === 1 && Math.abs(a - 63 - Math.sin(r * 1.7) * 1.1) * RD * r < 0.7) return '0';   // 長的那一截中間裂一道
        const li = Math.cos((aa + 720) % 360 * RD - 5.6), k = r - (R - WT), q = a % 30, w = 1.2 / (RD * r);
        if (k > WT - 1.05) return lit || li > -0.1 ? '5' : '4'; if (k > WT - 2.05) return li > 0.2 ? '4' : '3';   // 外圈
        if (k < 1.05) return li > -0.2 ? '4' : '3';   // 內圈的細邊
        if (q < w * 2) return q < w ? '0' : '5'; if (q % 7.5 < w) return '0'; return li > -0.1 ? '3' : '2';   // 鐘面上刻進去的刻度；每三十度一道深的、旁邊一道反光
      });
    });
  });
  // ---- 長袍：中間這一截很窄，下襬一條一條往兩邊帶 ----
  const robe = (P, v, W) => {
    part(P, {}, (L) => {
      const R = smooth([[9.6, 67], [10.6, 80], [11.8, 94], [13.8, 107], [17.4, 117.6], [23, 125], [33, 130.6]], 6), H = [[25, 130.6], [20, 133.4], [16, 131.4], [11, 134], [7, 132], [2, 134.2], [-3, 132], [-8, 134.2], [-12, 131.8], [-17, 133.6], [-21, 131], [-27, 131]], Lf = smooth([[-35, 130.4], [-24, 125], [-17.6, 117.4], [-13.8, 107], [-11.8, 94], [-10.6, 80], [-9.6, 67]], 6);
      const fo = folds([[-8, 90, -10, 112, -24, 130, 4], [-3, 96, -5, 116, -10, 133, 3], [2, 96, 2, 116, 4, 133, 3], [8, 90, 10, 112, 24, 130, 4]]);
      L.poly([...R, ...H, ...Lf], (x, y) => up('B', fo(x, y) + (y > 121 + 5 * Math.sin(x * 0.42 + 0.6) + Math.abs(x) * 0.1 ? 1 : 0)));
    });
    const s = v(0.3) * 1.4 - W * 3, q = v(0.55) * 1.4 + W * 3;
    const panel = (pts, F) => part(P, {}, (L) => { const fo = folds(F); L.poly(pts, (x, y) => up('C', fo(x, y) + (y < 72 ? -1 : 0))); });
    panel([...smooth([[-10, 67], [-10.8, 79], [-12, 92], [-15, 105]], 5), [-22 + s, 120], [-15.4, 111], [-16.4 + s * 0.6, 127], [-11, 110], [-9.4 + s * 0.6, 124], [-6.6, 108], [-5.4 + s * 0.4, 117], [-3, 101], [-2, 88], [-1.6, 67]], [[-8, 69, -8.6, 90, -13, 116, 2], [-4.6, 69, -5.4, 88, -8, 112, 2]]);
    panel([[1.6, 67], [2.2, 88], [3.4, 100], [6.4 + q * 0.4, 114], [7.4, 106], [11 + q * 0.6, 125], [12, 109], [17 + q * 0.6, 128], [15.8, 111], [23 + q, 122], ...smooth([[15, 105], [12, 92], [10.8, 79], [10, 67]], 5)], [[4.6, 69, 5.4, 88, 8.6, 112, 2], [8, 69, 8.8, 90, 14, 116, 2]]);
  };
  // ---- 歲簿：腰下垂著窄窄的一長條紙，過去的日子用硃砂劃掉了。end 垂到哪（變身以後一頁一頁飛走，只剩上面一截） ----
  const ledger = (P, t, end, sway) => {
    const pz = (y) => (Math.sin((y - 70) * 0.07 - t * TW) * 1.8 + sway * (y - 74) * 0.1) * Math.min(1, Math.max(0, y - 74) / 34);
    part(P, { rim: false, out: 'A' }, (L) => {
      L.fill(-16, 71, 16, end + 6, (x, y) => { const q = x + 3 - pz(y), tip = end + (q < 2 ? 2 : q > 4 ? -2.4 : 0); return q < 0 || q >= 6 || y > tip ? null : q >= 5 ? 'M' : q < 1 ? 'P' : y < 74.6 ? 'N' : 'O'; });
      for (let k = 0; k < 9; k++) { const y0 = 76 + k * 4.3, o = pz(y0) - 1; if (y0 > end - 4) break; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (hash(k * 3 + i, j, 41) > 0.4 || (i === 1 && j === 1)) L.put(i - 1 + o + 0.5, y0 + j, 'N'); if (k < 6 && k % 2 === 0) for (let i = -2; i < 3; i++) L.put(i + o + 0.5, y0 + 1.6 - i * 0.3, i > 1 ? '9' : '8'); }
    });
  };
  // ---- 袖子：袖口撕成一條一條，也跟著往兩邊飄 ----
  // 袖口往外張開的一片布：out、inn 是外緣和內緣（根、彎的地方、尾端），tat 是尾端撕開的每一片（寫法跟斗篷一樣，遠近用 0～1）
  const fan = (L, o, b, v) => {
    const N = 46, O = [], I = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, f = ([a, c, e]) => [qb(a[0], c[0], e[0], t), qb(a[1], c[1], e[1], t)], p = f(o.out), q = f(o.inn), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, m = o.amp * t * t * v(o.ph - t * 0.6), n = o.amp * 0.7 * t * t * v(o.ph - t * 0.6 - 0.14);
      O.push([p[0] + ux * m, p[1] + uy * m + b]); I.push([q[0] + ux * n, q[1] + uy * n + b]);
    }
    for (let i = 0; i < N; i++) {
      const A = O[i], D = I[i], dx = D[0] - A[0], dy = D[1] - A[1], W = Math.hypot(dx, dy), t = (i + 0.5) / N;
      L.poly([A, O[i + 1], I[i + 1], D], (x, y) => {
        const w = ((x - A[0]) * dx + (y - A[1]) * dy) / (W * W); if (w < 0 || w > 1) return null;
        let j = 0; while (j < o.tat.length - 1 && w > o.tat[j][1]) j++;
        const [w0, w1, wt, tip, r0, r1] = o.tat[j], dn = w > wt, c = dn ? (w - wt) / (w1 - wt || 1e-6) : (wt - w) / (wt - w0 || 1e-6), root = dn ? r1 : r0; if (t >= tip) return null;
        const q = t * 5.3 + j * 0.37 + (dn ? 0 : 0.5), fr = q - Math.floor(q), rag = 0.3 * (0.4 + hash(Math.floor(q), j, o.id)) * (1 - fr) * ease((t - root + 0.1) / 0.16), lim = t <= root ? 9 : Math.pow((tip - t) / (tip - root), 1.2); if (c + rag > lim) return null;
        let k = 0; for (const [wf, lw] of o.fo) { const e = (w - wf - 0.03 * Math.sin(t * 7 + wf * 9)) * W; if (e >= 0 && e < 1.05 + lw * 0.5) k = Math.min(k, -1) - (e < 1 && t < 0.5 ? 1 : 0); else if (e < 0 && e > -1.1 - lw * 0.3) k = Math.max(k, 0) + 1; }
        return up(o.tone || 'C', k);
      });
    }
  };
  const SL = { id: 21, amp: 6, ph: 0.1, out: [[-33.4, 42], [-31.6, 64], [-56, 82]], inn: [[-17, 52], [-16, 82], [-33, 107]], fo: [[0.16, 1], [0.38, 2], [0.66, 1.4], [0.86, 1]], tat: [[0, 0.2, 0.1, 0.76, 0.6, 0.48], [0.2, 0.44, 0.27, 1, 0.48, 0.56], [0.44, 0.66, 0.54, 0.86, 0.56, 0.46], [0.66, 0.86, 0.73, 0.98, 0.46, 0.6], [0.86, 1, 0.93, 0.8, 0.6, 0.7]] };
  const SR = { id: 22, amp: 6, ph: 0.35, out: [[25, 46], [28, 66], [56, 79]], inn: [[17, 54], [17, 84], [35, 107]], fo: [[0.14, 1], [0.34, 1.4], [0.58, 2], [0.82, 1]], tat: [[0, 0.24, 0.12, 0.82, 0.66, 0.5], [0.24, 0.42, 0.3, 0.98, 0.5, 0.58], [0.42, 0.68, 0.52, 0.9, 0.58, 0.46], [0.68, 0.88, 0.75, 1, 0.46, 0.6], [0.88, 1, 0.94, 0.8, 0.6, 0.7]] };
  const back = (o) => ({ ...o, id: o.id + 10, tone: 'B', ph: o.ph + 0.3, out: [o.out[0], [o.out[1][0], o.out[1][1] + 4], [o.out[2][0] * 0.9, o.out[2][1] + 7]], tat: o.tat.map(([a, c, m, tip, r0, r1]) => [a, c, a + c - m, 0.62 + (tip * 7.7 % 0.34), r0 - 0.1, r1 - 0.1]) });   // 裡面那一層：暗一階、破的地方錯開
  const SL2 = back(SL), SR2 = back(SR);
  // 手臂抬起來的時候，袖口的布根部跟著手轉，越往尾端轉得越少（布會垂著）
  const SHL = [-13, 30], SHR = [13, 30], hang = (o, [px, py], a) => (a ? { ...o, out: o.out.map(([x, y], i) => spin(x, y, px, py, a * [1, 0.74, 0.5][i])), inn: o.inn.map(([x, y], i) => spin(x, y, px, py, a * [1, 0.74, 0.5][i])) } : o);
  const sleeveL = (P, b, v, a) => {   // 握著長杖的那一隻
    part(P, {}, (L) => fan(L, hang(SL2, SHL, a), b, v));
    part(P, {}, (L) => {
      fan(L, hang(SL, SHL, a), b, v);
      at(...SHL, a, 0, b, () => {
        const pts = [...smooth([[-9, 25], [-16, 24.6], [-21, 29], [-25, 35], [-33, 38.4]], 6), ...smooth([[-33, 38.4], [-34, 41], [-33.4, 46], [-31, 52], [-24, 57], [-17, 58]], 6), ...smooth([[-17, 58], [-14, 47], [-10.6, 36], [-9, 25]], 6)];
        const fo = folds([[-14, 28, -17, 44, -21, 62, 3], [-22, 36, -27, 46, -28.6, 60, 3.4]]); L.poly(pts, (x, y) => up('C', fo(x, y)));
      });
    });
  };
  const sleeveR = (P, b, v, a) => {   // 空著的那一隻：手從袖口伸出來
    part(P, {}, (L) => fan(L, hang(SR2, SHR, a), b, v));
    part(P, {}, (L) => {
      fan(L, hang(SR, SHR, a), b, v);
      at(...SHR, a, 0, b, () => {
        const pts = [...smooth([[9, 25], [16, 24.6], [20.8, 29], [23.4, 38], [25.4, 50], [26.6, 57]], 6), [22, 62], [17.6, 62], ...smooth([[17.6, 62], [15, 52], [12, 40], [9, 25]], 6)];
        const fo = folds([[14, 28, 17, 44, 20, 64, 3], [20, 34, 22, 48, 23.6, 62, 3]]); L.poly(pts, (x, y) => up('C', fo(x, y)));
      });
    });
    at(...SHR, a, 0, b, () => part(P, { rim: false, out: false }, (L) => { L.disc(20, 62, 3.6, (x, y) => (y < -0.8 ? 'E' : 'A'), 2); }));
  };
  // ---- 兜帽：尖頂、窄臉，脖子邊堆著幾圈布 ----
  const hood = (P) => {
    part(P, {}, (L) => {
      const R = smooth([[0, -5], [3.4, -3.8], [6.8, -0.8], [9.2, 4], [10.2, 9.6], [9.8, 14.6], [10.6, 18], [14, 21.6], [16.4, 26]], 6);
      const fo = folds([[2.4, -3, 7.4, 2, 8.8, 15, 1.6], [-4.6, -2.4, -8.8, 5, -9, 16, 1.6], [-13, 21, 0, 27.4, 13, 21, 1.6], [-10.6, 17.6, 0, 24.6, 10.6, 17.6, 1.6]]);
      L.poly([...R, [0, 30], ...R.slice().reverse().map(([x, y]) => [-x, y])], (x, y) => up('C', fo(x, y)));
    });
    part(P, { rim: false, out: false }, (L) => { L.disc(0, 7.6, 8.4, (x, y) => { const r = Math.hypot(x / 8.4, y / 11.6); return r > 0.91 ? (x + y * 0.5 < 0 ? 'F' : 'E') : r > 0.82 ? 'B' : '#'; }, 11.6); });
  };
  const cowl = (P) => part(P, { rim: false, out: false }, (L) => { for (const [y, c] of [[20.6, 'A'], [19.8, 'E'], [16.6, 'A'], [15.8, 'D']]) { const x = y > 19 ? 11.4 : 10.4; L.curve(-x, y - 5, 0, y + 5, x - 0.5, y - 5, c); } });
  // ---- 雙角：一節一節的，往外彎再往上收。big 第三型態的角更長，往上分開 ----
  const horn = (P, d, big) => part(P, { out: 'η', rim: false }, (L) => {
    const N = big ? 190 : 130, cb = (a, p, c, e, q) => (1 - q) ** 3 * a + 3 * q * (1 - q) ** 2 * p + 3 * q * q * (1 - q) * c + q ** 3 * e, X = big ? [7.4, 18, 24, 17] : [7.4, 15.5, 18.4, 11.2], Y = big ? [3, 4, -7, -20] : [3, 3, -4.6, -11.4];
    for (let i = 0; i <= N; i++) { const q = i / N, x = cb(...X, q) * d, y = cb(...Y, q), r = (4.6 * Math.pow(1 - q, 0.6) + 0.9) / 2, g0 = Math.pow(q, 0.9) * (big ? 12 : 8.5), e = g0 % 1;
      L.disc(x, y, r, (u, w) => { const k = (-u * 0.8 - w * 0.6) / r; if (q > 0.84) return k > -0.1 ? 'μ' : 'λ'; if (e < 0.3) return k > 0.2 ? 'ι' : 'θ'; return k > 0.35 ? (e > 0.65 ? 'μ' : 'λ') : k > -0.35 ? 'κ' : 'ι'; }); }
  });
  // ---- 浮在頭上的小金冠 ----
  const crown = (P, b) => part(P, { rim: false, out: '0' }, (L) => { L.rows(-5, -12 + b, ['    55    ', '5   44   4', '4  5883  3', '44 4444 33', ' 44444333 ']); });
  // ---- 碎裂的面具：沒有嘴，兩個圓圓的眼洞裡是金色的火，最亮的那一點在左下（看著隊伍） ----
  const MASK = [
    '     OOO#     ',
    '   OPPPP##O   ',
    '  OQQPPPM#PO  ',
    ' OQQQPPPP##PO ',
    ' OQQPPPPPM##N ',
    'OPQQPPPPPP#MPN',
    'OPPPPPPPPM##PN',
    'OMMNPPPPPPNMMN',
    'M###MNPPNM###M',
    'M#@@##PP##@@#M',
    'M@@@@#PN#@@@@M',
    'M**@@#PN#**@@M',
    'M#*@#MQNM#*@#N',
    'OM##MPQNPM##MN',
    ' OPNPPQNPPN#P ',
    ' OP#PPPPPPP#M ',
    ' PP##PPPPPM#O ',
    '  OP#MPPPP#O  ',
    '  OPP#PPPPMN  ',
    '   OPMPPPPN   ',
    '    OPPPPN    ',
    '     ONNN     '];
  // 第三型態：右半張掉了，裡面是空的，只剩一團火
  const MASK3 = [
    '     OOO      ',
    '   OPPPN      ',
    '  OQQPPPM     ',
    ' OQQQPPPPM    ',
    ' OQQPPPPM     ',
    'OPQQPPPPPM    ',
    'OPPPPPPPN  *  ',
    'OMMNPPPPM     ',
    'M###MNPPPM    ',
    'M#@@##PPM     ',
    'M@@@@#PNM     ',
    'M**@@#PPPM    ',
    'M#*@#MQNM     ',
    'OM##MPQNPM    ',
    ' OPNPPQNM     ',
    ' OP#PPPPPM  * ',
    ' PP##PPPM     ',
    '  OP#MPPPM    ',
    '  OPP#PPM     ',
    '   OPMPPPM    ',
    '    OPPPM     ',
    '     ONN      '];
  // st：0 平常、1 眼睛亮起來、2 挨打（眼火縮成一條線）、3 火滅了
  const mask = (P, y0, st, up3) => part(P, { rim: false, out: false }, (L) => {
    const M = up3 ? MASK3 : MASK; L.rows(-7, y0, st >= 2 ? M.map((r, j) => r.replace(/[@*]/g, (c, i) => (j > 8 && j < 13 ? '#' : c))) : M);
    if (st === 1) for (const x of up3 ? [-6] : [-6, 2]) L.rows(x - 1, y0 + 8, ['  44  ', ' @@@@ ', '4@@@@4', '4**@@4', ' **@@ ', '  44  ']);
    if (st === 2) for (const x of up3 ? [-6] : [-6, 2]) L.rows(x - 1, y0 + 10, ['4@**@4', ' 4@@4 ']);
    if (up3 && st < 3) L.rows(1, y0 + 4, st === 1 ? ['     4 ', '   4 54', '  45@4 ', ' 4@@@54', '4@@**@4', '4@***@5', '4@@**@4', ' 4@@@4 ', '  444  '] : ['       ', '    4  ', '   45  ', '  4@@4 ', ' 4@**@ ', ' 4@**@4', '  @@@4 ', '   44  ', '       ']);
  });
  // ---- 肩甲：三層裂開的暗銅片，像收起來的翅膀，縫裡長出沙漏的碎玻璃 ----
  const shoulder = (P, d) => {
    const M = (pts) => pts.map(([x, y]) => [x * d, y]);
    const cry = (ax, ay, bx, by, w) => part(P, { rim: false, out: 'ν' }, (L) => { const l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l; L.fill(Math.min(ax * d, bx * d) - w, Math.min(ay, by) - 1, Math.max(ax * d, bx * d) + w, Math.max(ay, by) + 1, (x, y) => { const X = x * d - ax, Y = y - ay, s = X * ux + Y * uy, c = X * -uy + Y * ux, h = w / 2 * Math.min(1, (l - s) / (w * 1.1)); if (s < 0 || s > l || Math.abs(c) > h) return null; const q = c * d; return q < -h * 0.3 ? 'ρ' : q < h * 0.35 ? 'π' : 'ο'; }); });
    // 一層甲片：上緣一道很亮的反光，中間亮轉暗，下緣又透一點光；rib 是從脖子往外的凹線
    const plate = (pts, [c5, c4, c3, c2, c1], ribs) => part(P, { out: 'ā', rim: false }, (L) => {
      const p = M(pts), on = (x, y) => inPoly(p, x, y);
      L.poly(p, (x, y) => { if (!on(x, y - 1)) return c5; if (!on(x, y - 2)) return c4; if (!on(x, y + 1)) return c1; if (!on(x, y + 2)) return c3; return on(x, y - 4.2) ? c2 : c3; });
      for (const [x0, y0, x1, y1] of ribs) { const n = 24; for (let i = 0; i <= n; i++) { const x = (x0 + (x1 - x0) * i / n) * d, y = y0 + (y1 - y0) * i / n; if (L.get(x, y)) { L.put(x, y, c1); const q = L.get(x, y + 1); if (q && q !== c1 && on(x, y + 2)) L.put(x, y + 1, c4); } } }
    });
    cry(16, 21, 23.6, 6.6, 4.4); cry(13, 20, 14.4, 9.6, 3.4); cry(21, 23, 30, 13.4, 3.4);
    plate([[11.4, 28], [17, 27], [22.6, 29.8], [28.4, 38.6], [23, 36.6], [21, 40], [17, 34.6], [12, 34]], ['ū', 'ō', 'ī', 'ē', 'ē'], [[14, 29.6, 21.4, 37]]);
    plate([[10.2, 24], [16.4, 22.6], [23, 24.4], [31, 31.4], [25, 30.8], [23.4, 34], [19.4, 30.2], [10.8, 29.4]], ['ȳ', 'ū', 'ō', 'ī', 'ē'], [[12.6, 26, 23, 31.4]]);
    plate([[8.8, 20.6], [13.6, 16.8], [19.6, 16.6], [26, 19.2], [33, 22.8], [27, 23.8], [24, 26.6], [18.8, 24.6], [9.6, 25.2]], ['ȳ', 'ū', 'ū', 'ō', 'ī'], [[11, 21.6, 24, 22.6], [14, 23.4, 20, 23.8]]);
    part(P, { rim: false, out: false }, (L) => { for (const [x, y, c] of [[21.4, 17.8, 'ā'], [20.6, 18.8, 'ā'], [21.4, 19.8, 'ā'], [21.4, 20.8, 'ā'], [20.6, 21.8, 'ā'], [21.4, 22.8, 'ā'], [22.4, 18.8, 'ȳ'], [22.4, 20.4, 'ȳ']]) L.put(x * d, y, c); });   // 一道裂痕
  };
  // ---- 身體就是一座沙漏。o：lit 光多亮（0～1）、flow 砂往上流、crack 裂得更開 ----
  const CY = 48, glassW = (k) => 1.3 + 7.5 * Math.sin(Math.PI * 0.6 * Math.pow(Math.min(1, k / 18.6), 1.15));
  const torso = (P, t, v, o) => {
    const cy = CY;
    part(P, { rim: false, out: 'ν' }, (L) => {
      L.fill(-10, cy - 19, 10, cy + 19, (x, y) => {
        const k = Math.abs(y - cy), w = glassW(k), ax = Math.abs(x); if (ax > w || k > 19) return null; if (ax > w - 1.05) return x < 0 ? 'π' : 'ξ';
        const g0 = Math.hypot(x, (y - cy) * 0.9), n = x / w, Y = o.flow ? cy - (y - cy) : y;   // 倒著流：上下對調
        if (Y < cy) { const top = cy - 9 + x * 0.16 + Math.sin(x * 0.6) * 0.6; if (Y > top) return Y < top + 1.2 ? 'χ' : n > 0.45 ? 'τ' : n > -0.2 ? 'υ' : 'φ'; }
        else { const top = cy + 10.6 + ax * 0.34; if (Y > top) return Y < top + 1.2 ? 'χ' : n > 0.5 ? 'τ' : n > -0.1 ? 'υ' : 'φ'; if (ax < 0.9) return Math.floor(Y + t * 40) % 3 ? 'φ' : 'χ'; }
        if (g0 < 5) return 'χ'; if (g0 < 7) return 'φ';
        return n < -0.62 ? 'ρ' : n < -0.3 ? 'π' : n < 0.35 ? 'ο' : 'ξ';
      });
      // 上面的玻璃破了一個大口，剩下幾片尖的
      L.fill(-8, cy - 19, 8, cy - 10, (x, y) => { const e = cy - 17 + Math.abs(((x * 0.95 + 20) % 4.4) - 2.2) * 2.4 - Math.abs(x) * 0.1; return x > -4.4 && x < 7 && y < e ? (y > e - 1.2 ? 'ρ' : o.flow ? 'φ' : 'B') : null; });
      const C = [[[7, 65], [4.6, 61], [6, 57], [4, 54]], [[4.6, 61], [1.4, 63]], [[-6, 35], [-3.6, 39], [-5, 42]]]; if (o.crack) C.push([[-7, 58], [-3, 56], [-4, 52], [1, 50]], [[-3, 56], [-1, 61], [-4, 65]], [[6, 38], [2, 41], [4, 45]]);
      for (const c of C) for (let i = 0; i + 1 < c.length; i++) L.line(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], 'ρ');
    });
    for (const d of [-1, 1]) part(P, { rim: false, out: 'α' }, (L) => { L.fill(d * 10.5 - 2, cy - 19, d * 10.5 + 2, cy + 19, (x, y) => { const q = x - d * 10.5, k = y - cy, r = Math.abs(k) < 1.6 || Math.abs(Math.abs(k) - 15) < 1.1; if (Math.abs(q) > (r ? 2 : 1)) return null; return r ? (q < -0.5 ? 'ζ' : q < 1 ? 'ε' : 'γ') : q < 0 ? 'ε' : 'γ'; }); });
    // 上下兩塊銅蓋：看得出是圓的
    for (const u of [0, 1]) part(P, { out: 'α', rim: false }, (L) => { L.fill(-13, cy + (u ? 16 : -27), 13, cy + (u ? 27 : -16), (x, y) => { const a = 1.9 * (1 - (x / 12.6) * (x / 12.6)), y0 = cy + (u ? 18.2 + a : -18.4 - a - 4.4), q = y - y0; if (Math.abs(x) > 12.2 || q < 0 || q > 4.6) return null; if (q < 1) return 'ζ'; if (q > 3.6) return 'β'; const k = ((Math.floor(x + 100)) % 5); return q > 1.5 && q < 3.4 && (k === 0 || (k < 3 && q > 2.5)) ? 'γ' : x > 6 ? 'δ' : 'ε'; }); });
    // 腰身那一點光
    const s = (1 + v(0.1) * 0.16 + o.lit * 0.6) * (o.dim || 1), c0 = pt(0, cy), qx = Math.round(c0[0]), qy = Math.round(c0[1]), Z = (x, y, c) => P.fine(qx + x, qy + y, c);
    for (const [dx, dy, n] of [[1, 0, 15], [-1, 0, 15], [0, 1, 11], [0, -1, 11], [1, 1, 5], [-1, 1, 5], [1, -1, 5], [-1, -1, 5]]) { const m = Math.round(n * s); for (let i = 0; i <= m; i++) { const c = i < m * 0.45 ? '*' : i < m * 0.75 ? '5' : '4'; Z(dx * i, dy * i, c); if (i < m * 0.3) { Z(dx * i + (dy ? 1 : 0), dy * i + (dx && !dy ? 1 : 0), '5'); Z(dx * i - (dy ? 1 : 0), dy * i - (dx && !dy ? 1 : 0), '5'); } } }
    const r = o.lit > 0.4 ? 3 : 2; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) < r + 2) Z(x, y, '*');
  };
  // ---- 長杖：細細一根，頂上一彎月亮，月亮裡掛著更漏燈 ----
  const SX = (y) => -31 - (133 - y) * 0.106;
  const pole = (P, y0, y1) => {
    part(P, { rim: false, out: 'η' }, (L) => { L.fill(-46, y0, -29, y1, (x, y) => { const q = x - SX(y); return q < -1 || q >= 1 ? null : q < 0 ? 'λ' : Math.floor(y / 6) % 3 ? 'κ' : 'ι'; }); });
    for (const y of [11, 35, 56, 130]) if (y > y0 && y < y1) part(P, { rim: false, out: '0' }, (L) => { const x = SX(y); L.fill(x - 3, y, x + 3, y + 2, (a, b) => (Math.abs(a - x) > 2 ? null : b - y < 1 ? '5' : a - x < 1 ? '3' : '2')); });
  };
  const moon = (P, v, o) => {   // 杖頭。o：lit 燈亮起來、broke 燈碎了
    const mx = SX(2) - 1, my = 0.6;
    part(P, { rim: false, out: '0' }, (L) => { L.fill(mx - 11, my - 11, mx + 11, my + 11, (x, y) => { const u = x - mx, w = y - my, r = Math.hypot(u, w), q = Math.hypot(u - 2.7, w + 3); if (r > 9.6 || q < 8) return null; return r > 8.6 ? (u + w > 3 ? '2' : '3') : q < 8.9 ? '5' : '4'; }); });
    const s = Math.round(v(0.15) * 0.7), LX = Math.round(mx + 1.6) - 2;
    if (o.broke) { part(P, { rim: false, out: 'ν' }, (L) => { L.rows(LX - 4 + s, my - 12, ['  ρ      ', ' ρπ    ρ ', '  ο   ρπ ', '       ο ']); }); part(P, { rim: false, out: '0' }, (L) => { L.rows(LX - 2, my - 7, o.lit > 0.4 ? ['   4    ', '  45  4 ', ' 4@@454 ', ' @@**@4 ', '4@***@5 ', '4@@**@4 ', ' 4@@@4  '] : ['        ', '   4    ', '  4@ 4  ', '  @@@4  ', ' 4@**@  ', ' 4@**@4 ', '  4@@4  ']); }); return; }   // 碎了：只剩一團火，幾片玻璃浮在旁邊
    part(P, { rim: false, out: '0' }, (L) => { L.rows(LX + s, my - 5, ['4443', ' +* ', ' ** ', ' φφ ', '4443']); });
    if (o.lit > 0.4) { const c = pt(mx + 1.6, my - 3), x = Math.round(c[0]), y = Math.round(c[1]), n = o.lit > 0.9 ? 7 : 4; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i <= n; i++) P.fine(x + dx * i, y + dy * i, i < n * 0.5 ? '*' : i < n * 0.8 ? '5' : '4'); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2], [1, -2], [-1, -2]]) P.fine(x + a, y + b, Math.abs(a) + Math.abs(b) > 2 ? '5' : '*'); }
  };
  // ---- 骨頭手 ----
  const FIST = ['  OPPN ', ' PQPPPN', 'PPPPPPN', 'MMMMPPN', 'PQPMPPN', 'NMMMPPN', 'PQPMPN ', 'NMMMPN ', 'PQPMN  ', ' MMN   '];
  const HANG = ['   PPN   ', '   OPN   ', '  OPPN   ', '  PPPPN  ', ' OPQPPPN ', ' PPQPPPPN', 'OPMPPPPPN', 'PN PNPPNP', 'PN PN PNP', 'O  PN PNO', 'P  PN PNP', 'N  ON PNP', '   PN ONO', '   PN PNP', '   O  PNN', '   P  PN ', '   N  O  ', '      P  ', '      N  '];
  const handL = (P) => { part(P, { rim: false, out: 'M' }, (L) => { L.fill(-38, 41, -31, 45, (x, y) => (y < 42 ? 'P' : y < 43 ? 'N' : y < 44 ? null : 'P')); }); part(P, { rim: false, out: 'M' }, (L) => { L.rows(-44, 37, FIST); }); };
  const handR = (P) => part(P, { rim: false, out: 'A' }, (L) => { L.rows(15, 62, HANG); });
  // 張開的手：(x,y) 手腕，a 朝哪裡，sp 手指張多開，cu 每一節往裡彎多少
  const claw = (P, x, y, a, sp, cu) => part(P, { rim: false, out: 'M' }, (L) => {
    const ca = Math.cos(a), sa = Math.sin(a), at2 = (u, w) => [x + ca * u - sa * w, y + sa * u + ca * w];
    L.poly([at2(-1, -1.8), at2(3, -3.6), at2(7, -4), at2(8, 0), at2(7, 4), at2(3, 3.4), at2(-1, 1.8)], (u, w) => ((u - x) * sa - (w - y) * ca > 1 ? 'P' : 'O'));
    const bone = (u, w, q, ls, c) => { let [X, Y] = at2(u, w); ls.forEach((l, j) => { const X1 = X + Math.cos(q) * l, Y1 = Y + Math.sin(q) * l; L.line(X, Y, X1, Y1, j === ls.length - 1 ? 'N' : 'P', j === ls.length - 1 ? 1 : 2); L.put(X, Y, 'Q'); X = X1; Y = Y1; q += c; }); };
    [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => bone(7.4, k * 2.3, a + k * sp, [[5, 4, 3.4], [6, 4.8, 4], [5.8, 4.6, 3.8], [4.6, 3.6, 3]][i], cu * (i > 1 ? 1 : -1) * (k > 0 ? -1 : 1) * 0.6 + cu * 0.4)); bone(1.6, 3.4, a + 1.15, [4.4, 3.6], -0.5);
  });
  // ---- 出手：長杖劈下去的軌跡，是半面鐘 ----
  const slash = (P, hx, hy, a1, k) => {
    const span = 1.7 * k, R1 = 60, C = ['2', '3', '4', '5', '*'];
    part(P, { rim: false, out: false }, (L) => { L.fill(hx - 74, hy - 74, hx + 74, hy + 74, (x, y) => {
      const u = x - hx, w = y - hy, r = Math.hypot(u, w); if (r < 26 || r > 72) return null; let d = Math.atan2(w, u) - a1; d = ((d % TW) + TW) % TW; if (d > span) return null;
      const t = d / span, th = 22 * Math.pow(1 - t, 1.4) * Math.min(1, k + 0.2), s = (R1 - r) / (th || 1e-6);
      if (r > R1) { const q = ((Math.atan2(w, u) / RD % 15) + 15) % 15; return t < 0.8 && r > R1 + 2 && r < R1 + (Math.round((Math.atan2(w, u) / RD + 360) / 15) % 2 ? 5 : 9) * (1 - t) && Math.min(q, 15 - q) * RD * r < 0.8 ? (t < 0.4 ? '5' : '4') : null; }   // 鐘面上的刻度
      if (s > 1) return null; const n = (1 - s) * 4.6 - t * 1.6 + (B4[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] / 16 - 0.5) * 0.9; return n < 0.2 ? null : C[Math.max(0, Math.min(4, Math.floor(n)))];
    }); });
  };
  const WARM = { C: ['¤', 15], D: ['¥', 22], E: ['§', 25], F: ['§', 27] }, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const glowOn = (P, x0, y0, k) => ({ fine(x, y, c) { const w = WARM[c]; if (w && Math.hypot(Math.floor(x) + 0.5 - x0, (Math.floor(y) - y0) * 0.72) < w[1] * k) c = w[0]; P.fine(x, y, c); } });   // 腰身那一點光照在袍子上：亮的褶子離光近就變暖，暗的地方不動

  // ---- 整個人 ----
  // ph：第幾型態。T 圖鑑、劇情用的靜止圖（斗篷縮短一起畫進來）。q.bare：只畫身體，不畫長杖、歲簿、面具（倒下的時候那三樣自己掉）
  const keeper = (P, q, ph, T) => {
    const { t, W, A, D } = q, H = D ? 1 - D * 0.4 : q.H, up3 = ph >= 3, v = (k) => Math.sin(TW * (t + k)), lit = Math.max(W, A), rise = -Math.round(W * 3);
    if (T) { for (const o of CLOAK.slice(0, 2)) sheet(P, 0.1, o, 0.46); capeBack(P, 0.1); for (const o of CLOAK.slice(2)) sheet(P, 0.1, o, 0.46); }
    const aL = W * 0.3 - A * 0.16 - H * 0.14, aR = -W * 0.98 - A * 0.34 - H * 0.42, aS = -W * 0.16 - A * 1.2 + H * 0.12, head = W * 0.03 - A * 0.05 + H * 0.15;
    const hL = spin(-38, 42, ...SHL, aL), dx = hL[0] + 38, dy = hL[1] - 42, rod = (fn) => at(-38, 42, aS, dx, dy + rise, fn);
    const staff = () => { if (q.bare) return; if (D) { at(-38, 42, -0.3 - D * 1.1, dx - D * 8, dy + D * 62, () => { pole(P, 9, 66); moon(P, v, { lit: 0, broke: up3 || D > 0.5 }); }); at(-34, 100, D * 1.2, D * 6, D * 24, () => pole(P, 68, 134)); } else rod(() => { pole(P, 9, 134); moon(P, v, { lit, broke: up3 }); }); };
    // 倒下：袍子塌下去，上半身跟著往下沉
    const sy = 1 - D * 0.42, whole = (fn) => at(0, 133, H * 0.055 - A * 0.05 + W * 0.02, H * 2 - A * 3, 0, () => tf([1 + D * 0.1, 0, 0, sy, 0, 133 * (1 - sy)], fn));
    whole(() => {
      ring(P, v, { rot: up3 ? -t * 30 - W * 20 + A * 30 : -W * 12 + A * 18 + H * 6, out: W * 2.4 + H * 3.4 + D * 10, fall: D * 34, lit: lit > 0.3, whole: up3 && !D });
      const c = pt(0, CY + rise), Q = glowOn(P, c[0], c[1], 1 + lit * 0.25 - D * 0.5);
      sleeveR(Q, rise, v, aR); if (A > 0.3) staff();
      robe(Q, v, W + A * 0.6); if (!q.bare) ledger(P, t, ph >= 2 ? 93 : 115, H * 1.4 - A * 1.2 + W * 0.6);
      at(...SHR, aR, 0, rise, () => { if (W > 0.3) claw(P, 20, 63, Math.PI / 2 - 0.5, 0.3, 0.34); else if (A > 0.3 || H > 0.3) claw(P, 20, 63, Math.PI / 2, 0.34, 0.16); else handR(P); });
      sleeveL(Q, rise, v, aL); if (!(A > 0.3)) staff(); at(-38, 42, 0, dx, dy + rise, () => handL(P));
      at(0, 26, head, H * 1.4 - A * 2, rise, () => { hood(P); for (const d of [-1, 1]) horn(P, d, up3); if (!up3) crown(P, Math.round(v(0.35) * 0.6) - Math.round(H * 2)); cowl(P); if (!q.bare) at(0, 8, 0, 0, D * 26, () => mask(P, -3, D > 0.4 ? 3 : H > 0.3 ? 2 : lit > 0.3 ? 1 : 0, up3)); });
      at(0, 0, 0, 0, rise + 1, () => { for (const d of [-1, 1]) shoulder(P, d); });
      at(0, 0, 0, 0, rise, () => torso(P, t, v, { lit, flow: up3, crack: H > 0.3 || up3, dim: 1 - D * 0.7 - H * 0.25 }));
      if (W > 0.3) { const p = spin(20, 63, ...SHR, aR), m = pt(p[0] + 7, p[1] + rise - 8); for (let i = 0; i < 54; i++) { const a = i * 0.46 + t * TW * 2, r = (2 + i * 0.2) * W, X = m[0] + Math.cos(a) * r, Y = m[1] - i * 0.42 * W + Math.sin(a) * r * 0.36; P.fine(X, Y, i % 4 === 0 ? 'χ' : i % 3 ? 'υ' : 'φ'); if (i % 5 === 0) P.fine(X + 1, Y, 'φ'); } }   // 手心上捲起來的砂
      if (H > 0.3 && !D) for (let i = 0; i < 13; i++) { const a = -2.5 + hash(i, 1, 5) * 3.4, r = 12 + hash(i, 2, 5) * 24 * H, c2 = pt(Math.cos(a) * r, CY + Math.sin(a) * r * 0.9); for (const [x, y, k] of [[0, 0, 'ρ'], [1, 0, 'π'], [0, 1, 'ο'], [-1, 1, 'ξ']].slice(0, i % 3 ? 2 : 4)) P.fine(c2[0] + x, c2[1] + y, k); }   // 胸口的玻璃又崩了幾片
    });
    if (A > 0.3 && q.cut > 0) { const h = [-38 + dx - 3, 42 + dy], c = spin(-44.9, 1, -38, 42, aS); slash(P, h[0], h[1], Math.atan2(c[1] - 42, c[0] + 38), q.cut); }
  };

  // ---- 變成一張圖。倒下的時候從上面開始化成砂 ----
  const colors = (pal) => { const o = {}; for (const k in pal) { const n = parseInt(pal[k].slice(1), 16); o[k] = (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; } return o; }, CP = colors(PALX), CP3 = colors(PAL3), GLOW = 128 * 0x1000000 + 0xc0446a, GLOW3 = 128 * 0x1000000 + 0xe08a3c;   // 身體外面那一圈很淡的光
  const body = (w, q, ph) => {
    const pad = Math.max(16, Math.round(Ink248.PAD * w / 24)), s = w + pad * 2, k = w / 136, N = 136 + 148, cell = new Array(N * N), C = ph >= 3 ? CP3 : CP, px = new Uint32Array(s * s);
    q.cut = q.pose !== 'atk' ? 0 : q.fr ? [0, 0.7, 1, 1, 0.7, 0.35, 0, 0, 0][q.fr] : 1;
    keeper({ fine(x, y, c) { x = Math.floor(x) + 68 + 74; y = Math.floor(y) + 74; if (x >= 0 && y >= 0 && x < N && y < N) cell[y * N + x] = c; } }, q, ph, q.pose === 'idle' && q.still);
    const near = (x) => Math.floor((x - pad + 0.5) / k) + 74, at1 = (x, y) => { x = near(x); y = near(y); return x < 0 || y < 0 || x >= N || y >= N ? undefined : cell[y * N + x]; }, o1 = 74 - pad, one = k === 1 && o1 > 0;   // one：一格對一格，不用換算
    const g1 = ph >= 3 ? GLOW3 : GLOW, D = q.D;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const i = one ? (y + o1) * N + x + o1 : 0, c = one ? cell[i] : at1(x, y);
      if (!c) { if (!D && (one ? cell[i - 1] || cell[i + 1] || cell[i - N] || cell[i + N] : at1(x - 1, y) || at1(x + 1, y) || at1(x, y - 1) || at1(x, y + 1))) px[y * s + x] = g1; continue; }
      if (D) { const h = hash(x >> 1, y >> 1, 77), e = D * 1.5 - (y - pad) / w * 0.5 - 0.12; if (h < e - 0.2) continue; if (h < e) { px[y * s + x] = C[h * 97 % 1 < 0.5 ? 'υ' : 'φ']; continue; } }
      px[y * s + x] = C[c];
    }
    return { px, s, pad };
  };

  // ======== 畫在隊伍後面的兩層：黑霧和斗篷 ========
  // 把一格一格的顏色變成圖，外面加一圈很淡的光（跟身體那一圈一樣）
  const bake = (x0, y0, w, h, pal, glow, draw) => {
    const cell = new Array(w * h).fill(null), c = document.createElement('canvas'), at2 = (x, y) => x >= 0 && y >= 0 && x < w && y < h && cell[y * w + x]; c.width = w; c.height = h;
    draw({ fine(x, y, L) { x = Math.floor(x) - x0; y = Math.floor(y) - y0; if (x >= 0 && y >= 0 && x < w && y < h) cell[y * w + x] = L; } });
    const g2 = c.getContext('2d'), I = g2.createImageData(w, h), px = new Uint32Array(I.data.buffer);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const L = cell[y * w + x]; if (L) px[y * w + x] = pal[L]; else if (at2(x - 1, y) || at2(x + 1, y) || at2(x, y - 1) || at2(x, y + 1)) px[y * w + x] = glow; }
    g2.putImageData(I, 0, 0); return c;
  };
  const NC = 36, cloakC = [[], []], CK = [-158, 20, 284, 118];
  const cloakAt = (n, up3) => { const S = cloakC[up3 ? 1 : 0]; if (S[n]) return S[n]; const pal = up3 ? PAL3 : PALX, c = bake(...CK, up3 ? CP3 : CP, up3 ? GLOW3 : GLOW, (P) => { for (const o of CLOAK.slice(0, 2)) sheet(P, n / NC, o); capeBack(P, n / NC); for (const o of CLOAK.slice(2)) sheet(P, n / NC, o); }), q = c.getContext('2d'); dust(n / NC, (x, y, k) => { q.fillStyle = pal[k]; q.fillRect(Math.round(x) - CK[0], Math.round(y) - CK[1], 1, 1); }); return (S[n] = c); };
  const NF = 24, GW = 130, GH = 160, GX = 65, GY = 20, fog = [];
  const vn = (x, y, py, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy), m = (q) => ((q % py) + py) % py, h = (a, b) => hash(a, m(b), s); return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - w) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * w; };
  const fogAt = (n) => {   // 像日蝕一樣把門裡的光吃掉；邊上一條一條往上竄
    if (fog[n]) return fog[n];
    const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g2 = c.getContext('2d'), I = g2.createImageData(GW, GH), C = [[10, 6, 22], [18, 11, 40], [32, 20, 66]], sc = n / NF;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = i - GX + 0.5, y = j - GY + 0.5; if (y > 133 || y < -13) continue;
      const q = vn(x / 10 + 40, y / 16 + sc * 10, 10, 3) * 0.7 + vn(x / 5 + 90, y / 8 + sc * 20, 20, 5) * 0.3 - 0.5, r = Math.hypot(x, y - 25);
      const W = y < 50 ? 46 : y < 74 ? 46 - (y - 50) * 0.25 : y < 112 ? 40 : 30;
      const e = Math.max((53 - r) / 12, y > 25 ? (W - Math.abs(x)) / 10 : -9) + q * 2.4 + (B4[(j & 3) * 4 + (i & 3)] / 16 - 0.5) * 0.3;
      if (e <= 0) continue; const k = C[e > 1 ? 0 : e > 0.45 ? 1 : 2], o = (j * GW + i) * 4; I.data[o] = k[0]; I.data[o + 1] = k[1]; I.data[o + 2] = k[2]; I.data[o + 3] = e > 1 ? 222 : e > 0.45 ? 200 : 170;
    }
    g2.putImageData(I, 0, 0); return (fog[n] = c);
  };
  // 斗篷尾巴被風扯下來的小碎布，一邊飛一邊翻
  const SCR = [['EED', ' CB'], ['DE ', 'BCD'], ['ED', 'CB', ' B'], ['DEE', 'BC '], ['E', 'D', 'B']];
  const shreds = (g2, cx, y0, t, pal) => {
    for (let i = 0; i < 11; i++) {
      const L = i % 3 !== 2, q = t * (0.11 + hash(i, 1, 3) * 0.07) + hash(i, 2, 3), u = q - Math.floor(q); if (u > 0.9) continue;
      const x = L ? -104 - hash(i, 3, 3) * 26 - u * 62 : 80 + u * 50, y = (L ? 84 + hash(i, 4, 3) * 22 : 100 + hash(i, 4, 3) * 16) - u * 16 + Math.sin(u * 9 + i) * 3, R = SCR[(i + Math.floor(t * 4 + i)) % SCR.length];
      R.forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ' && (u < 0.6 || (m + j) % 2)) { g2.fillStyle = pal[r[m]]; g2.fillRect(cx + Math.round(x) + m, y0 + Math.round(y) + j, 1, 1); } });
    }
  };
  // 一格第一次用到才畫；慢的裝置兩格之間留空檔，還沒畫到的先用最近的一格
  const pace = { next: 0 }, pick = (have, n, N, make) => { if (have[n]) return make(n); const t0 = performance.now(); if (t0 < pace.next) for (let d = 1; d < N; d++) { if (have[(n + N - d) % N]) return make((n + N - d) % N); } const c = make(n), t1 = performance.now(); pace.next = t1 + (t1 - t0) * 4; return c; };
  // (cx,y0) 身體中線、頭頂那一列；up3 第三型態
  const behind = (g2, cx, y0, t, up3) => {
    const n = Math.floor(t / 3.6 * NC) % NC, m = Math.floor(t / 3.6 * NF) % NF;
    g2.drawImage(pick(fog, m, NF, fogAt), cx - GX, y0 - GY);
    g2.drawImage(pick(cloakC[up3 ? 1 : 0], n, NC, (i) => cloakAt(i, up3)), cx + CK[0], y0 + CK[1]); shreds(g2, cx, y0, t, up3 ? PAL3 : PALX);
  };

  // ======== 浮在四周的碎玻璃、金屑、眼火（一格就是一格，跟身體一樣細） ========
  const SH = [['  1 ', ' 12 ', '123 ', '23  '], [' 1  ', ' 12 ', ' 123', '  23'], [' 12', '123', '23 '], ['1 ', '12', '23', ' 3']];
  const DRIFT = [[-30, -8, 1, 0.1], [-56, 22, 2, 0.5], [44, 0, 0, 0.3], [52, 12, 2, 0.7], [51, 44, 1, 0.9], [36, -11, 3, 0.2], [-54, 50, 3, 0.8]], SPK = [[-24, -12, 0.2], [20, -12, 0.5], [49, 30, 0.1], [-52, 34, 0.7], [44, 56, 0.4], [46, -6, 0.65]];
  const PAGE = [['PPPPN', 'PNNPN', 'PPPPN', 'PNNPN', 'PPPPN', ' ONNN'], ['  PPN', ' PNPN', 'PPPN ', 'PNPN ', 'OPN  '], ['PP ', 'PNP', 'PPP', 'NNP', ' PN'], [' P', 'PN', 'PP', 'PN', 'N ']];   // 飛起來的歲簿，一頁一頁
  const fx = (g2, x, y, w, t, layer, ph, still) => {
    const cx = Math.round(x + w / 2), y0 = Math.round(y), up3 = ph >= 3, pal = up3 ? PAL3 : PALX, dot = (u, v, c) => { g2.fillStyle = c; g2.fillRect(cx + Math.round(u), y0 + Math.round(v), 1, 1); }, front = layer === 'front';
    for (const [i, [u, v, k, p]] of DRIFT.entries()) { if ((i % 2 === 0) !== front) continue; const a = (t * 0.16 + p) * TW, X = u + Math.sin(a) * 1.6, Y = v + Math.cos(a * 1.3) * 2; SH[k].forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ') dot(X + m, Y + j, r[m] === '1' ? '#f6ffff' : r[m] === '2' ? '#a4d4ec' : '#4c7ca8'); }); }
    // 變身以後：歲簿的紙一頁一頁繞著身體轉
    if (ph >= 2) for (let i = 0; i < 12; i++) { const a = (t * (up3 ? -0.17 : 0.13) + i / 12) * TW, z = Math.sin(a), X = Math.cos(a) * (50 + (i % 3) * 7), Y = 78 + z * 15 + ((i * 37) % 60) - 42 + Math.sin(t * 1.7 + i) * 2; if ((z > 0) !== front) continue; const R = PAGE[(Math.floor(t * 3 + i * 1.3)) % PAGE.length]; R.forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ') dot(X + m, Y + j, z > 0 ? pal[r[m]] : pal[r[m] === 'P' ? 'O' : r[m] === 'N' ? 'M' : 'N']); }); if (i % 4 === 0) { dot(X + 2, Y + 2, '#a83a34'); dot(X + 1, Y + 3, '#a83a34'); } }
    if (!front) for (let i = 0; i < 16; i++) { const q = t * (0.16 + hash(i, 1, 8) * 0.14) + hash(i, 2, 8), u = q - Math.floor(q), X = (hash(i, 3, 8) - 0.5) * 104 + Math.sin(u * 6 + i) * 3, Y = 126 - u * 96; if (u < 0.94) { dot(X, Y, up3 ? (u < 0.3 ? '#b8f0ff' : u < 0.65 ? '#4aa0e0' : '#244a8a') : u < 0.3 ? '#c8a8ff' : u < 0.65 ? '#8a5ce0' : '#4c2f92'); if (i % 4 === 0 && u < 0.5) dot(X, Y + 1, up3 ? '#2c78c0' : '#6a44c0'); } }   // 從斗篷底下往上飄的火星
    if (!front) return;
    const E = up3 ? ['#b8f8ff', '#3aa0d8', '#1c4478'] : ['#ffe070', '#c8923a', '#6c4428'];
    if (still) for (const d of up3 ? [-1] : [-1, 1]) for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i / 4 + (d > 0 ? 0.13 : 0)) % 1; dot(d * (7 + u * 4) - (d < 0 ? 0 : 1), 6 - u * 6 + Math.sin(t * 5 + i) * 0.5, u < 0.35 ? E[0] : u < 0.7 ? E[1] : E[2]); }   // 眼睛的火往外竄（站著的時候才對得準）
    SPK.forEach(([u, v, p]) => { const a = (t * 0.5 + p) % 1, X = u, Y = v - a * 6; if (a < 0.8) { dot(X, Y, a < 0.5 ? pal[5] : pal[3]); if (a > 0.15 && a < 0.4) { dot(X - 1, Y, pal[4]); dot(X + 1, Y, pal[4]); dot(X, Y - 1, pal[4]); dot(X, Y + 1, pal[4]); } } });
    if (up3) for (let i = 0; i < 26; i++) { const a = (t * 0.42 + i / 26) % 1, X = Math.sin(i * 7 + a * 5) * (2 + a * 12) * (i % 2 ? 1 : -1); dot(X, 24 - a * 52, a < 0.3 ? '#ffffff' : a < 0.65 ? pal['φ'] : pal['τ']); }   // 砂從破掉的那一頭往上流
    else for (let i = 0; i < 9; i++) { const a = (t * 0.45 + i / 9) % 1; dot(7 + a * 3 + Math.sin(i * 7) * 1.2, 61 + a * a * 72, i % 3 ? '#d8a848' : '#fff6d0'); }   // 從玻璃裂縫漏下來的砂
  };
  // kit：一塊一塊的零件，倒下的那一段（v249end）拿去一塊一塊放掉
  return { body, behind, fx, PALX, PAL3, kit: { part, at, tf, pt, spin, IX, keeper, capeBack, sheet, CLOAK, SHL, ledger, pole, moon, MASK, MASK3, CP, CP3, SH, PAGE } };
})();
// 第幾型態看造型的名字：fin_keeper 平常、fin_keeper2 歲簿散開、fin_keeper3 逆時之相
Ink248.D.sisui = { w: 136, rig: { k: 'float', big: 1 }, aura: '#6a44c0', own: (w, q, form) => Sisui248.body(w, q, +String(form || '').slice(-1) || 1) };
// 三個造型的名字要登記過，戰場那幾層才認得；真的畫都走 MonArt.fine
for (const f of ['fin_keeper', 'fin_keeper2', 'fin_keeper3']) MON_DRAW[f] = () => { };
// 隊伍後面：斗篷和黑霧（explore.js 的 foeBack 叫它）
BOSS57.back = { sisui: (g, cx, y0, t) => Sisui248.behind(g, cx, y0, t, BOSS57.phase('sisui') >= 3) };
// 身邊：碎玻璃、歲簿的紙、砂。站著不動的時候才畫眼睛往外竄的火，倒下的時候跟著身體一起淡掉
BOSS57.fx.sisui = (g, x, y, w, t, layer) => {
  const r = Explore.run, b = r && r.battle, A = Explore.anim, a = !r || b || r.encounter || r.showFoe ? 1 : U.clamp((A.enemyDie || 0) / EX_DIE_FADE, 0, 1);
  if (a <= 0) return;
  g.save();
  try { g.globalAlpha *= a; Sisui248.fx(g, x, y, w, t, layer, BOSS57.phase('sisui'), a === 1 && !(b && (b.charging || Move191.frame(b, true)))); } finally { g.restore(); }
};

// ===== [v249end] 首領倒下：每一隻照自己是什麼東西倒下 =====
// 用途：2027-01-02 作者要王倒下有特殊動作：熔岩石魔整個碎掉、燼心地龍沉進岩漿、司歲胸口的沙漏爆出強光，整個人散成沙
//  ・add(代號, o)：t 演幾秒、text 第幾秒跳出「擊敗」、quick 按快轉打完的時候從第幾秒開始演、shake [[第幾秒, 多大力]…]、
//      heap 倒下以後留下來的那一堆算哪一層背景的一部分（同一輪之後再來也看得到）、pal 身體的顏色、mist 煙和灰（半透明的那一張）的顏色、
//      own 照身體的座標畫、raw 自己填每一格（E.B 隊伍後面、E.F 隊伍前面）、*prep(E) 先準備（yield 的地方可以停下來，下次再接著做）、draw(E, t) 畫第 t 秒
//  ・每一張都是照「第幾秒」直接算出來的，跟上一張沒有關係，所以跳過、兩倍速、慢的裝置少畫幾張都不會亂
//  ・E.after 是倒下以後的話已經講完了（石堆裡的火心被拿走了、之後再來的時候）
//  ・begin(b) 打倒的那一刻開始演（explore.js 的 win、battle-08 的 RP66.endPlay）；warm(代號) 戰鬥中的空檔先準備（art-08 的 Move191.warm 叫的），ready(b) 收尾的慢動作裡把還沒準備完的做完；left() 離跳出「擊敗」還有幾秒；
//      when(x) 第 x 秒換成從現在起算幾秒，已經過去的是負的（audio-03 的 DEATH94.BOSS 照這個排聲音）；skip(end) 點畫面跳過；back(g)、front(g) 是 Explore.draw 叫的；heap(g, 樓層, t) 是那一層的背景叫的；
//      lie(g, 代號, 型態, t) 畫早就落定的樣子，之後的劇情回到那裡的時候用
//  ・倒下的樣子要接得上後面的劇情：石魔留下一大堆焦黑的石頭；司歲的長杖斷成兩截，面具、只劃到一半的歲簿留在地上
//  ・沒有登記的首領還是原本的淡出，等牠那一張地圖重畫的時候再一起補
const End249 = (() => {
  const { Ink, hash, cl, mix, ease, TW } = Ink248, { floor, round, min, max, abs, sin, cos, hypot, sqrt } = Math, W = 320, H = 180;
  const T = {}, made = {};
  const seg = (t, a, b) => cl((t - a) / (b - a)), out = (k) => 1 - (1 - cl(k)) ** 3;
  // 一格的編號（可以超出畫面一點）
  const key = (x, y) => (y + 128) * 1024 + x + 256, kx = (k) => (k & 1023) - 256, ky = (k) => (k >> 10) - 128;
  // ---- 把身體拆開：畫一次，記下每一塊的格子。回傳 [{ tag 哪一段, name 色階, a: 格子 → 顏色 }…]，座標是畫面上的 ----
  const apart = (E, pose, fr) => {
    const L = [], pad = max(16, round(Ink248.PAD * E.w / 24)), s = E.w + pad * 2;
    Ink248.paint(E.id, E.w, pose, fr, false, E.form, (name, o, n, tag) => { const a = new Map(); for (let i = 0; i < n; i += 2) a.set(key(o[i] % s + E.x0 - pad, floor(o[i] / s) + E.y0 - pad), o[i + 1]); L.push({ tag, name, a }); });
    return L;
  };
  const N4 = [1, -1, 1024, -1024];
  // 照 f(x, y) 的回答分成幾份；連在一起的各算一塊；敲成 n 塊（邊是不規則的）
  const sort = (a, f) => { const m = new Map(); for (const [k, v] of a) { const g = f(kx(k), ky(k), v); let q = m.get(g); if (!q) m.set(g, q = new Map()); q.set(k, v); } return [...m.values()]; };
  const lumps = (a) => { const L = [], seen = new Set(); for (const k0 of a.keys()) { if (seen.has(k0)) continue; const q = new Map(), st = [k0]; seen.add(k0); while (st.length) { const k = st.pop(); q.set(k, a.get(k)); for (const d of [1, -1, 1024, -1024, 1025, -1025, 1023, -1023]) if (a.has(k + d) && !seen.has(k + d)) { seen.add(k + d); st.push(k + d); } } L.push(q); } return L; };
  const smash = (a, n, sd) => {
    const K = [...a.keys()], S = [K[floor(hash(n, sd, 1) * K.length)]]; while (S.length < n) { let b = 0, bk = K[0]; for (const k of K) { const d = Math.min(...S.map((q) => hypot(kx(k) - kx(q), ky(k) - ky(q)))) * (0.75 + hash(k, sd, 2) * 0.25); if (d > b) { b = d; bk = k; } } S.push(bk); }
    return sort(a, (x, y) => { let b = 1e9, j = 0; S.forEach((q, i) => { const d = hypot(x - kx(q), y - ky(q)) + hash(x >> 2, y >> 2, sd + i) * 2.4; if (d < b) { b = d; j = i; } }); return j; });
  };
  // ---- 一塊東西：x、y 中心，c 每一格 [dx, dy, 顏色, 離裂開的邊第幾圈（1 最外面、2 第二圈、0 是原本露在外面的）] ----
  const NA = 24;
  const piece = (a, solid, o) => {
    let sx = 0, sy = 0; for (const k of a.keys()) { sx += kx(k); sy += ky(k); } const x = round(sx / a.size), y = round(sy / a.size), c = [], e = new Map(); let r = 0;
    for (const k of a.keys()) if (N4.some((d) => !a.has(k + d) && solid(k + d))) e.set(k, 1); for (const k of [...e.keys()]) for (const d of N4) if (a.has(k + d) && !e.has(k + d)) e.set(k + d, 2);
    for (const [k, v] of a) { const u = kx(k) - x, w = ky(k) - y; c.push(u, w, v, e.get(k) || 0); r = max(r, abs(u), abs(w)); }
    const S = r * 2 + 1, ix = new Int32Array(S * S).fill(-1); for (let i = 0; i < c.length; i += 4) ix[(c[i + 1] + r) * S + c[i] + r] = i;
    return Object.assign({ x, y, c, r, n: a.size, rt: [], at: (u, w) => (abs(u) > r || abs(w) > r ? -1 : ix[(w + r) * S + u + r]) }, o);
  };
  // 轉到第 j 個角度（一圈 24 格）的樣子：位置轉過去，邊上照原本的光重新打亮打暗
  const turned = (p, j) => {
    j = ((j % NA) + NA) % NA; if (p.rt[j]) return p.rt[j];
    const a = j / NA * TW, c = cos(a), s = sin(a), R = ceilR(p.r * (j % 6 ? 1.42 : 1)) + 1, S = R * 2 + 1, q = new Uint16Array(S * S), e = new Uint8Array(S * S), o = [];
    for (let y = 1 - R; y < R; y++) for (let x = 1 - R; x < R; x++) { const k = p.at(round(x * c + y * s), round(y * c - x * s)); if (k >= 0) { const i = (y + R) * S + x + R; q[i] = p.c[k + 2]; e[i] = p.c[k + 3]; } }
    for (let y = 1 - R; y < R; y++) for (let x = 1 - R; x < R; x++) { const i = (y + R) * S + x + R; let v = q[i]; if (!v) continue; if (j && q[i - 1] !== v && q[i + 1] !== v && q[i - S] !== v && q[i + S] !== v && q[i - 1] && q[i - 1] === q[i + 1]) v = q[i - 1];
      if (v >> 4 !== 5 && (j || e[i])) { const up = !q[i - S] || !q[i - 1], dn = !q[i + S] || !q[i + 1]; if (up !== dn) v = (v & ~15) | max(1, min(5, (v & 15) + (up ? 1 : -1))); } o.push(x, y, v, e[i]); }
    const B = [99, -99, 99, -99], top = new Map(), bot = new Map(); for (let i = 0; i < o.length; i += 4) { const x = o[i], y = o[i + 1]; B[0] = min(B[0], x); B[1] = max(B[1], x); B[2] = min(B[2], y); B[3] = max(B[3], y); top.set(x, min(top.has(x) ? top.get(x) : 99, y)); bot.set(x, max(bot.has(x) ? bot.get(x) : -99, y)); }
    return (p.rt[j] = { c: o, b: B, top, bot });
  };
  const ceilR = (v) => Math.ceil(v);
  // 畫一塊石頭。heat 裂開的邊還多燙（1 剛裂開、0 涼了）
  const stone = (K, p, x, y, j, heat, o = {}) => {
    const c = turned(p, round(j)).c, X = round(x), Y = round(y), lv = heat * 5.4, hot = K.id.hot * 16, lava = K.id.lava * 16;
    return K.part('rock', o, (L) => { for (let i = 0; i < c.length; i += 4) { let v = c[i + 2]; const e = c[i + 3]; if (e && heat > 0.02) { const h = round(lv - (e - 1) * 2.8 - ((c[i] * 3 + c[i + 1] * 5) & 7) * 0.14); if (h > 2) v = lava + min(5, h); else if (h > 0) v = hot + h + 2; } L.put(X + c[i], Y + c[i + 1], v); } });
  };
  // 畫一塊身上拆下來的東西，顏色照原本的（不管是哪一種色階）。j 轉到第幾個角度（一圈 24 格），tone 整塊亮暗加減幾階
  const chunk = (K, p, x, y, j = 0, tone = 0) => { const c = turned(p, round(j)).c, X = round(x), Y = round(y); return K.part(p.name || Object.keys(K.id)[0], { out: false, drop: 0 }, (L) => { for (let i = 0; i < c.length; i += 4) { const v = c[i + 2], n = v & 15; L.put(X + c[i], Y + c[i + 1], tone ? (v & ~15) | max(n ? 1 : 0, min(6, n + tone)) : v); } }); };
  // 把已經畫在 K 上的身體一格一格拆掉（化成光點、煙、沙、花瓣……）。when(x, y, a, b) 這一格第幾秒離開（Infinity 不走）；go(e, x, y, a, b, v) 離開 e 秒以後在哪裡，回傳 [x, y, 顏色]（顏色不寫就是原本的），不回傳就是不見了。
  //   x、y 是畫面上的格子，a、b 是這一格自己的兩個亂數（每一張都一樣）。behind：這些格子畫在身體後面
  const drift = (K, t, when, go, behind) => {
    const g = K.g, G0 = drift.b || (drift.b = new Uint16Array(W * H)), Q = []; G0.set(g); g.fill(0);
    for (let i = 0; i < G0.length; i++) { const v = G0[i]; if (!v) continue; const x = i % W, y = (i / W) | 0, a = hash(x, y, 71), b = hash(x, y, 72), e = t - when(x, y, a, b); if (e < 0) { g[i] = v; continue; } const q = go(e, x, y, a, b, v); if (!q) continue; const X = floor(q[0]), Y = floor(q[1]); if (X >= 0 && Y >= 0 && X < W && Y < H) Q.push(Y * W + X, q[2] || v); }
    for (let i = 0; i < Q.length; i += 2) if (!behind || !g[Q[i]]) g[Q[i]] = Q[i + 1];
  };
  // ---- 煙：list 是 [x, y, 半徑]，靠近的會融成一團，光從左上來 ----
  const smoke = (M, name, list, amb = 0) => { const L0 = list.filter((p) => p[2] > 0.9); if (L0.length) M.form(name, { k: 3, out: false, drop: 0, shade: false, amb }, (L) => { for (const [x, y, r] of L0) L.ball(x, y, r, r * 0.84, 0, { f: 0.9 }); }); };
  // 一縷煙：從 (x,y) 往上 h 格，u 走到幾成（0 剛冒出來、1 散掉），sd 每一縷彎得不一樣
  const wisp = (M, name, x, y, h, u, sd) => { const P = [], n = 16; for (let i = 0; i <= n; i++) { const v = i / n, w = u * 0.7 + v * 0.42; if (w > 1) break; P.push([x + sin(w * (7 + sd) + sd * 2.1) * (0.6 + w * 3.4) + w * w * 9, y - h * w, max(0.2, (0.5 + w * 2.2) * sin(Math.PI * min(1, v * 0.96 + 0.04)) * (1 - w))]); } if (P.length > 3) M.form(name, { k: 0, out: false, drop: 0, shade: false }, (L) => L.tube(P, { f: 0.7 })); };
  // ---- 顏色 ----
  const abgr = (h, a = 255) => { const v = parseInt(h.slice(1), 16); return (a * 0x1000000 + ((v & 255) << 16 | (v & 0xff00) | v >> 16)) >>> 0; }, mixc = (a, b, k) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = (s) => round(mix(p >> s & 255, q >> s & 255, k)); return '#' + ((1 << 24) | f(16) << 16 | f(8) << 8 | f(0)).toString(16).slice(1); };
  const paintTo = (K, tab) => { const n = Object.keys(tab); K.C = K.C || new Uint32Array(K.cols.length * 16); for (const a of n) { const [cols, al] = Array.isArray(tab[a][0]) ? tab[a] : [tab[a], 255]; cols.forEach((c, i) => { K.C[K.id[a] * 16 + i] = abgr(c, al); }); } };
  const pixels = (K) => { const px = K.px || (K.px = new Uint32Array(W * H)), G = K.g, C = K.C; for (let i = 0; i < px.length; i++) px[i] = G[i] ? C[G[i]] : 0; return px; };
  // ---- 準備：get 拿一份（同一隻同一個型態只做一次），work 做 ms 毫秒就先停 ----
  const get = (id, form, L) => {
    const k = id + '|' + form; if (made[k]) return made[k];
    const d = T[id], w = L.w, E = made[k] = { id, form, w, d, x0: L.x - w / 2, y0: L.foot - w, D: {}, ok: false };
    if (d.raw) { E.F = new Uint32Array(W * H); E.B = new Uint32Array(W * H); } else { E.K = d.own ? new Ink(W, H, E.x0, E.y0, 1, d.pal) : new Ink(W, H, 0, 0, 1, d.pal); E.M = new Ink(W, H, 0, 0, 1, d.mist); }
    E.gen = d.prep(E); return E;
  };
  const work = (E, ms) => { const t0 = performance.now(); while (!E.ok) { if (E.gen.next().done) { E.ok = true; E.gen = null; } else if (performance.now() - t0 > ms) return false; } return true; };
  // 第 t 秒的兩張圖（ABGR，一張一個畫面大）。raw 的第一張在隊伍後面，其他的兩張都在前面
  const frame = (E, t) => { work(E, 1e9); if (E.F) { E.F.fill(0); E.B.fill(0); E.d.draw(E, t); return [E.B, E.F]; } E.K.g.fill(0); E.M.g.fill(0); E.d.draw(E, t); return [pixels(E.K), pixels(E.M)]; };

  // ---- 接到戰鬥畫面 ----
  const PICS = [], REST = 120; let cur = null, old = null, shown = null;
  const endForm = (id) => { const o = BOSS57.T[id]; return o.forms ? o.forms[o.forms.length - 1] : o.form; };   // 會換型態的首領，倒下的時候都是最後那個型態
  const formOf = (b) => { const o = BOSS57.T[b.id]; return (o.forms && o.forms[(b.ph113 ? b.ph113.n : 1) - 1]) || o.form; };
  const sec = (c) => (api.at != null ? api.at : (performance.now() - c.t0) / 1000 * c.rate), jump = (c, s) => { if (sec(c) < s) c.t0 = performance.now() - s * 1000 / c.rate; c.n = 0; };
  const on = () => { const c = cur, r = Explore.run; if (c && (c.r !== r || r.battle || r.encounter || r.showFoe || Explore.floorDef() !== c.f)) cur = null; return !!cur; };
  // 畫到畫紙上。一秒最多三十張，慢的裝置再少一點（花在這裡的時間不超過四成）
  const paint = (c, t, gap) => {
    const a = performance.now(); if (shown === c && a < c.n && api.at == null) return;
    if (UI.dlg) c.talk = true; c.E.after = c === old || (!!c.talk && !UI.dlg);   // 倒下以後的話講完了沒有
    frame(c.E, t).forEach((px, i) => { const s = PICS[i] || (PICS[i] = (() => { const q = PX.canvas(W, H), g = q.getContext('2d'), m = g.createImageData(W, H); return { c: q, g, m, v: new Uint32Array(m.data.buffer) }; })()); s.v.set(px); s.g.putImageData(s.m, 0, 0); });
    shown = c; c.n = a + max(gap, (performance.now() - a) * 2.5);
  };
  // 震動的時候把最外面一排往外拉長，邊緣才不會露出來
  const lay = (g, i) => { const c = PICS[i].c; g.drawImage(c, 0, 0); if (Explore.shake > 0) { g.drawImage(c, 0, 0, 1, H, -8, 0, 8, H); g.drawImage(c, W - 1, 0, 1, H, W, 0, 8, H); g.drawImage(c, 0, 0, W, 1, 0, -6, W, 6); g.drawImage(c, 0, H - 1, W, 1, 0, H, W, 6); } };
  const here = (id) => { const r = Explore.run, A = Explore.anim; return !!r && !!((r.battle && r.battle.id === id) || (r.encounter && r.encounter.spec && r.encounter.spec.id === id) || r.showFoe === id || (A.dying && A.dying.id === id && A.enemyDie > 0)); };
  const live = (b) => !!(b && T[b.id] && b.boss && Explore.run && !Explore.run.arena && !Explore.headless && typeof document !== 'undefined');
  const api = { T, made, key, kx, ky, apart, sort, lumps, smash, piece, turned, stone, chunk, drift, smoke, wisp, abgr, mixc, paintTo, pixels, seg, out, frame, on, NA, W, H, Ink,
    at: null,   // 測試用：固定停在第幾秒
    add(id, o) { T[id] = o; },
    make(id, form, L) { const E = get(id, form, L); work(E, 1e9); return E; },
    // 戰鬥中趁空檔準備，身體的每一格都畫好以後才輪到。做一小段，停三倍的時間
    warm(id) {
      const b = Explore.run && Explore.run.battle; if (!b || b.id !== id || !live(b)) return;
      const E = get(id, endForm(id), BOSS57.get(id)), a = performance.now(); if (E.ok || a < (E.next || 0)) return;
      try { work(E, 4); const z = performance.now(); E.next = z + (z - a) * 3; } catch (e) { E.next = Infinity; Dbg.err(e, '首領倒下：準備'); }
    },
    // 慢動作的時候把還沒準備完的做完，一次只做一小段，畫面不會卡住
    ready(b) { if (!live(b)) return; const go = () => { try { if (!work(get(b.id, formOf(b), BOSS57.get(b.id)), 8)) setTimeout(go, 16); } catch (e) { Dbg.err(e, '首領倒下：準備'); } }; go(); },
    begin(b) {
      cur = null; if (!live(b)) return;
      const r = Explore.run, d = T[b.id], rate = r.fast ? 1.6 : 1 / Fin79.spd();
      try { cur = { E: api.make(b.id, formOf(b), BOSS57.get(b.id)), d, r, f: Explore.floorDef(), rate, t0: performance.now() - (r.fast ? d.quick : 0) * 1000 / rate, n: 0, hit: 0, rest: false }; } catch (e) { cur = null; Dbg.err(e, '首領倒下'); }
    },
    left() { return on() ? max(0, (cur.d.text - sec(cur)) / cur.rate) : 0; },
    when(x) { return on() ? (x - sec(cur)) / cur.rate : x; },
    rest() { return on() ? max(0, (cur.d.t - sec(cur)) / cur.rate) : 0; },
    skip(end) { if (on()) { jump(cur, end ? cur.d.t : cur.d.text); Death94.hush(); } },
    // 隊伍後面那一層。演完以後（rest）剩下來的東西整個退到隊伍後面；算背景的那種交給 heap 畫
    back(g) {
      if (!on()) return false;
      const c = cur; if (Explore.cam.pan && !c.rest) { jump(c, c.d.t); c.rest = true; }
      try { if (!c.rest) { paint(c, sec(c), 1000 / 30 - 4); if (c.d.raw) lay(g, 0); } else if (c.d.heap !== c.f.id) { paint(c, max(c.d.t, sec(c)), REST); lay(g, 0); lay(g, 1); } } catch (e) { cur = null; Dbg.err(e, '首領倒下'); }
      return true;
    },
    // 隊伍前面那一層，代替原本淡掉的首領
    front(g) {
      const c = cur, d = c.d, t = sec(c), id = c.E.id, L = BOSS57.get(id), fx = !d.raw && Explore.anim.enemyDie > 0 && BOSS57.fx[id], A = Explore.monAnchor;
      if (A) A.t = performance.now();   // 臨終的那一句還掛在原本頭上的位置
      if (c.rest) return;
      if (fx) fx(g, L.x - L.w / 2, L.foot - L.w, L.w, Explore.t, 'back');
      if (!d.raw) lay(g, 0); lay(g, 1);
      if (fx) fx(g, L.x - L.w / 2, L.foot - L.w, L.w, Explore.t, 'front');
      while (c.hit < d.shake.length && t >= d.shake[c.hit][0]) { const [s, k] = d.shake[c.hit++]; if (t < s + 0.3) Explore.shake = max(Explore.shake, k); }
      if (t >= d.t) c.rest = true;
    },
    // 留在那一層的東西（熔岩石魔的石堆、司歲的沙堆）。剛倒下的還燙著；之後再來的時候早就涼透了，牠又站起來的時候先不畫
    heap(g, fid, t) {
      if (on()) { if (cur.rest && cur.d.heap === fid) { paint(cur, max(cur.d.t, sec(cur)), REST); lay(g, 0); lay(g, 1); } return; }
      const id = Object.keys(T).find((k) => T[k].heap === fid); if (!id || !G.dungeon.bosses[id] || here(id)) return;
      api.lie(g, id, endForm(id), t);
    },
    // 早就倒下、什麼都落定了的樣子（準備的時候一次只做一小段）
    lie(g, id, form, t) {
      if (!old || old.E.id !== id || old.E.form !== form) old = { E: get(id, form, BOSS57.get(id)), n: 0 };
      if (!work(old.E, 8)) return;
      paint(old, 1000 + t, REST); lay(g, 0); lay(g, 1);
    },
  };
  return api;
})();
// ---- 熔岩石魔：那一道劍光把牠斜斜劈開，石縫從切口往外一條一條亮起來；胸口的地火一炸，石頭全垮下來，最後一顆頭砸在石堆上裂成幾塊 ----
//  碎掉的每一塊就是身上本來的石頭（Ink.part 一塊一塊記下來的），大塊的再敲成幾塊。掉下來疊成一堆，慢慢涼成焦黑的石頭，留在原地
(() => {
  const { hash, mix, ease, TW } = Ink248, { floor, round, min, max, abs, sin, cos, hypot, sqrt } = Math, { kx, ky, seg, out } = End249, P0 = Ink248.D.lavagolem.pal;
  const HIT = [254, 94], DX = cos(-0.4), DY = sin(-0.4);   // 劍光的角度跟 Fin79 劈開畫面的那一道一樣
  const BOOM = 0.5, HEAD = 0.84, CALM = 2.6, G = 380, BASE = [131, 135, 139], HOT = { rock: 'hot', deep: 'hot', obs: 'hot' };   // 第幾秒炸開、頭開始掉、全部落定；G 掉多快；BASE 石堆三排的水位（後、中、前）
  const side = (x, y) => (x - HIT[0]) * -DY + (y - HIT[1]) * DX;   // 離切口幾格，正的在下面
  const CHAR = ['#0a0708', '#1a1415', '#2e2627', '#463b3a', '#655754', '#8c7a70', '#b6a494'];   // 涼掉以後的焦黑色
  End249.add('lavagolem', {
    t: 3.4, text: 1.8, quick: 0.42, heap: 'q5', shake: [[BOOM, 0.4], [1.24, 0.3]],
    pal: P0, mist: { dust: ['#3a1c12', '#5e2f1c', '#8a4a2a', '#b46c3e', '#d69458', '#f0bc7c', '#ffe0ac'], ash: ['#2a2224', '#4a4042', '#6a5e5e', '#8c7e7c', '#b0a29c', '#d0c4bc', '#eee4da'] },
    *prep(E) {
      const { apart, sort, lumps, smash, piece } = End249, L = apart(E, 'die', 200), all = new Map(), B = [], D = E.D = { B }; for (const p of L) if (p.tag) for (const [k, v] of p.a) all.set(k, v); yield;
      const solid = (k) => all.has(k), mid = (a) => { let x = 0, y = 0; for (const k of a.keys()) { x += kx(k); y += ky(k); } return [x / a.size, y / a.size]; };
      const put = (a, tag) => { for (const q of sort(a, (x, y) => side(x, y) > 0)) if (q.size > 13) B.push(piece(q, solid, { tag, up: side(...mid(q)) <= 0 })); };   // 切口經過的石頭從中間劈成兩半
      const H = D.heart = mid(L.filter((p) => p.tag === 'torso' && p.name === 'lava')[1].a), head = new Map(), fist = new Map(); let nf = 0, at = 0;   // 心口的火在哪裡
      for (const p of L) {
        if (!p.tag || (p.name === 'lava' && p.tag !== 'head')) continue; yield;
        if (p.tag === 'torso' && p.name === 'deep') { const [x, y] = mid(p.a); if (hypot(x - H[0], y - H[1]) < 4) continue; }   // 心口那一塊是洞，不是石頭
        if (p.tag === 'head') { if (p.name === 'obs') { B.push(piece(p.a, solid, { tag: 'horn', up: true, back: !head.size })); continue; } for (const [k, v] of p.a) head.set(k, v); at = at || B.length; continue; }
        if (p.tag === 'far' && p.name === 'rock' && ++nf > 2) { for (const [k, v] of p.a) fist.set(k, v); continue; }   // 拳頭整個一起掉
        if (p.name === 'obs') lumps(p.a).forEach((a) => put(a, p.tag)); else if (p.a.size > 300) smash(p.a, round(p.a.size / 170), p.a.size).forEach((a) => put(a, p.tag)); else put(p.a, p.tag);
      }
      B.push(piece(fist, solid, { tag: 'fist', up: false })); B.splice(at, 0, ...smash(head, 3, 5).map((a) => piece(a, solid, { tag: 'face', up: true })));
      D.fire = [...all.keys()].filter((k) => ky(k) < 137 && [1, -1, 1024, -1024].every((d) => all.has(k + d))); yield; yield* this.fall(E); this.bits(E);
    },
    // 每一塊什麼時候開始掉（d）、掉多久（T）、停在哪裡（x1, y1）、轉到哪個角度（j1）、疊在第幾排（z）。疊不下的掉進岩漿沉下去（sink）
    *fall(E) {
      const { turned } = End249, { B } = E.D, WAIT = { torso: 0, far: 0.05, near: 0.08, fist: 0.1, back: 0.1, shoulder: 0.1, neck: 0.18 }, top = BASE.map((b) => new Float32Array(400).fill(b + 3));
      const env = (x, z) => { const u = (x - 250) / (x < 250 ? 52 : 62); return BASE[z] + 2 - [46, 36, 20][z] * max(0, 1 - abs(u) ** 1.5) - 3 * hash(floor(x / 9), z, 8); };   // 石堆的輪廓：中間最高，右邊拖得長一點
      B.forEach((p, i) => { p.i = i; p.head = p.tag === 'face' || p.tag === 'horn'; p.d = p.head ? 9 : BOOM + WAIT[p.tag] + (1 - p.y / 150) * 0.14 + hash(i, 1, 21) * 0.08; });
      for (const p of B.slice().sort((a, b) => a.d - b.d)) {
        const q = (n) => hash(p.i, n, 33), horn = p.tag === 'horn', face = p.tag === 'face', long = horn || (p.tag === 'back' && p.n < 180), z = p.z = horn ? (p.back ? 0 : 1) : face ? 1 : q(1) < 0.4 ? 0 : q(1) < 0.75 || p.n > 260 ? 1 : 2;
        const j = p.j1 = round(face ? (q(2) - 0.5) * 3 : horn ? (p.back ? -2 : 1.6) : long ? (q(2) < 0.5 ? -1 : 1) * (2 + q(3) * 3.4) : (q(2) - 0.5) * 9), R = turned(p, j), want = horn ? (p.back ? 224 : 246) : face ? 236 + (q(4) - 0.5) * 26 : mix(p.x, 250, 0.22) + (p.x - 250) * 0.16 + (q(4) - 0.5) * 26;
        let best = 1e9, bx = 0, by = 0, over = 0;
        for (let n = -12; n <= 12; n++) { const x = round(want + n * 2.4); if (x < 190 || x > 312) continue; let y = 999, a = 0; for (const [u, b] of R.bot) { const g = top[z][x + u + 40] - b; y = min(y, g); a += g; } y = round(mix(y, a / R.bot.size, 0.45) + min(3, (R.b[3] - R.b[2]) * 0.1)); const o = max(0, env(x, z) - y - R.b[2]), c = o * 3 + abs(n) * 0.35 - y * 0.5; if (c < best) { best = c; bx = x; by = y; over = o; } }
        if (p.tag === 'fist' || (over > 9 && !long && !face)) { p.sink = true; bx = round(p.tag === 'fist' ? p.x - 3 : p.x < 236 ? max(176 + q(6) * 14, p.x - 8 - q(5) * 22) : min(312 - q(6) * 12, p.x + 6 + q(5) * 20)); by = BASE[z] + 2; } else for (const [u, b] of R.top) top[z][bx + u + 40] = min(top[z][bx + u + 40], by + b + 1);
        Object.assign(p, { x1: bx, y1: by, T: sqrt(2 * max(4, by - p.y) / G), hop: p.tag === 'torso' ? 6 + q(7) * 9 : 2 + q(7) * 6 }); p.land = p.d + p.T; yield;
      }
      // 頭一整顆掉，砸到石堆才裂開，各自滾到旁邊
      const dy = max(12, Math.min(...top[1].slice(250, 280)) - 74), TT = sqrt(2 * dy / G); E.D.hit = HEAD + TT;
      for (const p of B) if (p.head) Object.assign(p, { d: HEAD, T: TT, mx: p.x - 6, my: p.y + dy, land: HEAD + TT + 0.24 + hash(p.i, 9, 2) * 0.1 });
    },
    // 濺出來的岩漿、碎石（drop：[第幾秒, x, y, 往右多快, 往下多快, 大小, 是不是石頭]）和揚起來的灰（dust：[第幾秒, x, y, 半徑]）
    bits(E) {
      const { B, fire, heart: H } = E.D, A = E.D.drop = [], U = E.D.dust = [], puff = (d, x, y, r, n) => { for (let i = 0; i < 4; i++) U.push([d + i * 0.03, x + (hash(i, n, 11) - 0.5) * r * 2.6, y - hash(i, n, 12) * r * 0.9 * (i && 1), r * (i ? 0.45 + hash(i, n, 13) * 0.4 : 1)]); };   // 一團灰是幾顆大小不一樣的球
      for (let i = 0; i < 90; i++) { const k = fire[floor(hash(i, 1, 3) * fire.length)], x = kx(k), y = ky(k), a = Math.atan2(y - H[1], x - H[0]) + (hash(i, 2, 3) - 0.5) * 0.7, v = 40 + hash(i, 3, 3) * 130; A.push([BOOM + hash(i, 4, 3) * 0.1, x, y, cos(a) * v, sin(a) * v * 0.8 - 54, 1 + (hash(i, 5, 3) < 0.35), hash(i, 6, 3) < 0.34]); }
      for (const p of B) if (p.sink || p.y1 > 122) for (let i = 0, m = p.sink ? 7 : p.n > 120 ? 2 : 1; i < m; i++) { const a = -0.5 - hash(i, p.i, 4) * 2.1, v = 30 + hash(i, p.i, 5) * (p.sink ? 80 : 46); A.push([p.land, p.x1 + (hash(i, p.i, 6) - 0.5) * p.r * 1.4, BASE[p.z] - 1, cos(a) * v, sin(a) * v, 1 + (hash(i, p.i, 7) < 0.3), false]); }
      for (let i = 0; i < 16; i++) { const u = hash(i, 2, 6); puff(BOOM + 0.05 + u * 0.7, 206 + (i * 41 % 96), 134 - hash(i, 3, 6) * 7 - u * 12, 5 + hash(i, 4, 6) * 5, i); }
      for (let i = 0; i < 4; i++) puff(E.D.hit + hash(i, 1, 7) * 0.06, 222 + i * 14, 100 + abs(i - 1.5) * 5, 4 + hash(i, 2, 7) * 3, i + 40);
    },
    draw(E, t) {
      const { stone, smoke, wisp, paintTo, mixc, seg } = End249, { K, M, D } = E, { B, heart: H } = D, q = { t: (t / 2.4) % 1, pose: 'idle' }, tone = round(seg(t, 1, 3.2) * 12), lava = (fn) => K.part('lava', { out: false, drop: 0 }, fn);
      if (D.tone !== tone) { D.tone = tone; const k = tone / 12 * 0.72; paintTo(K, Object.assign({}, P0, { rock: P0.rock.map((c, i) => mixc(c, CHAR[i], k)), deep: P0.deep.map((c, i) => mixc(c, CHAR[max(0, i - 1)], k)) })); paintTo(M, { dust: [this.mist.dust, 150], ash: [this.mist.ash, 110] }); }
      // 切口上面那一半順著斜面往下滑，石頭一塊一塊往外鬆開，越抖越厲害
      const sl = 6 * ease(seg(t, 0.05, 0.42)), sp = 2.6 * ease(seg(t, 0.12, BOOM)), sh = seg(t, 0.1, BOOM) * 2.3;
      const pos = (p) => {
        const gx = p.head ? 228 : p.x, gy = p.head ? 62 : p.y, l = hypot(gx - H[0], gy - H[1]) || 1, jig = (n) => (t < p.d ? round((hash(floor(t * 24), p.head ? 99 : p.i, n) - 0.5) * sh) : 0), e = t - p.d;
        const x0 = p.x + (p.up ? -DX * sl : DX * sl * 0.3) + (gx - H[0]) / l * sp + jig(1), y0 = p.y + (p.up ? -DY * sl : 0) + (gy - H[1]) / l * sp * (p.up ? 1 : 0.4) + jig(2); if (e <= 0) return [x0, y0, 0];
        if (p.head) { if (e < p.T) { const k = e / p.T; return [mix(x0, p.mx, k), mix(y0, p.my, k * k), 0]; } const k = min(1, (e - p.T) / (p.land - p.d - p.T)); return [mix(p.mx, p.x1, k), mix(p.my, p.y1, k * k) - 28 * k * (1 - k), p.j1 * k]; }
        const k = min(1, e / p.T), b = (e - p.T) / 0.16; if (k < 1) return [mix(x0, p.x1, out(k * 0.9) / out(0.9)), mix(y0, p.y1, k * k) - p.hop * 4 * k * (1 - k), p.j1 * ease(k)];
        return p.sink ? [p.x1, p.y1 + max(0, e - p.T - 0.1) * 13, p.j1 + min(1, e - p.T) * 1.2] : [p.x1, p.y1 - (b < 1 ? 8 * b * (1 - b) : 0), p.j1];
      };
      const heat = (p) => { const a = abs(side(p.x, p.y)) / 220; return t < p.d ? 0.1 + 0.5 * seg(t, 0.04 + a, 0.34 + a) : 0.8 * max(0, 1 - (t - p.d) / (1 + hash(p.i, 1, 2) * 0.5)); };
      // 身體裡的岩漿：從石縫裡透出來，切口最亮；一炸就散了
      const gone = seg(t, BOOM + 0.02, BOOM + 0.16), lit = seg(t, 0, BOOM); if (gone < 1) lava((L) => { const ox = round(-DX * sl * 0.5), oy = round(-DY * sl * 0.5); for (const k of D.fire) { const x = kx(k), y = ky(k); if (gone > 0 && hash(x >> 1, y >> 1, 9) < gone * 1.1) continue; const a = abs(side(x, y)), h = hypot(x - H[0], y - H[1]); L.put(x + ox, y + oy, max(1, min(6, round(1.6 + lit * 3.2 - min(a / 9, h / 11) + (a < 1 + lit * 2 ? 2 : 0) + (h < 9 + lit * 4 ? 1.6 : 0))))); } });
      if (t > BOOM + 0.5) { const f = (1 - seg(t, 1.6, 3.4) * 0.66) * (1 - seg(t, 20, 60)), h = 34 * seg(t, BOOM + 0.5, 1.5); lava((L) => L.poly([[204, 137], [222, 136 - h * 0.6], [240, 136 - h], [258, 136 - h * 0.94], [280, 136 - h * 0.5], [300, 137]], (x, y) => max(1, min(4, round(f * (4.4 - (136 - y) / 15) + sin(t * 2 + x * 0.3) * 0.5))))); }   // 石堆裡還沒熄的火
      // 已經落定的照前後三排，還在掉的照身上原本的順序蓋在上面。全部落定以後只畫一次，之後直接拿來用
      if (t >= CALM && D.still) { const S = D.still, g = K.g; for (let i = 0; i < g.length; i++) if (S[i]) g[i] = S[i]; }
      else {
        const keep = t >= CALM ? K.g.slice() : null; if (keep) K.g.fill(0);
        for (const z of [0, 1, 2]) { let n = 0; for (const p of B) if (p.z === z && t >= p.land) { const [x, y, j] = pos(p); if (p.sink && y - p.r > BASE[z] + 3) continue; n++; stone(K, p, x, y, j, keep ? 0 : heat(p)); } if (n) K.wipe((u, v) => v > BASE[z] + 2 + sin(u * 0.21 + TW * q.t) * 0.9, BASE[z] - 2); }
        for (const p of B) if (t < p.land) stone(K, p, ...pos(p), heat(p), t < BOOM ? { drop: 0, soft: 2 } : {});
        if (keep) { D.still = K.g.slice(); for (let i = 0; i < keep.length; i++) if (!K.g[i]) K.g[i] = keep[i]; }
      }
      // 石堆中間那團火心還在跳：兩下、停一下，旁邊的石頭跟著亮。後面的話講完就是拿走了，不再畫
      if (t > 1.45 && !E.after) {
        const b = (t * 0.9) % 1, beat = max(0, 1 - b / 0.2) + 0.65 * max(0, 1 - abs(b - 0.3) / 0.14), k = ease(seg(t, 1.45, 2)), cx = 243, cy = 117, r = (4 + beat) * k, R = (9 + beat * 4) * k, rock = K.id.rock, deep = K.id.deep;
        K.part('hot', { out: false, drop: 0 }, (L) => L.fill(cx - R, cy - R, cx + R, cy + R, (x, y) => { const v = K.g[floor(y) * K.w + floor(x)], d = hypot(x - cx, y - cy); if (d > R || (v >> 4 !== rock && v >> 4 !== deep)) return 0; const n = (v & 15) * 0.6 + 2.2 * (1 - d / R); return n > 2.4 || d < R * 0.5 ? max(1, min(4, round(n - 0.4))) : 0; }));
        lava((L) => L.fill(cx - 8, cy - 8, cx + 8, cy + 8, (x, y) => { const d = hypot((x - cx) * 0.86, y - cy) + (hash(floor(x), floor(y), 7) - 0.5) * 0.9; return d > r || (x - cx) * 0.45 + (y - cy) > 2.8 + beat * 0.3 || (y - cy) * 0.6 - (x - cx) > 4.2 ? 0 : d > r * 0.8 ? 2 : d > r * 0.58 ? 3 : d > r * 0.38 ? 4 : d > r * (0.2 - beat * 0.06) ? 5 : 6; }));
      }
      Ink248.melt(K, q, t < BOOM + 0.15 ? 134 : 138, t < BOOM + 0.15 ? [[240, 46], [192, 12], [300, 14]] : [[250, 46 + 10 * seg(t, 1, 1.5)]], HOT, { ramp: 'lava' });
      // 炸開的那一下：一顆有尖角的火球，從中間散掉
      const f = seg(t, BOOM - 0.03, BOOM + 0.17); if (f > 0 && f < 1) lava((L) => { const R = 10 + 34 * out(f), hole = seg(f, 0.3, 1); L.fill(H[0] - R * 1.5, H[1] - R * 1.5, H[0] + R * 1.5, 138, (x, y) => { const u = x - H[0], v = (y - H[1]) * 1.1, a = Math.atan2(v, u), n = ((a / TW * 15) % 1 + 1) % 1, s = floor(((a / TW) + 1) * 15) % 15, spike = (1 - abs(n * 2 - 1)) ** 1.6 * (0.18 + 0.4 * hash(s, 1, 4)), d = hypot(u, v) / R; return d > 0.84 + spike || d < hole * (0.84 + spike * 1.2) ? 0 : d > 0.8 + spike * 0.5 ? 4 : d > 0.62 ? 5 : 6; }); });
      // 濺出來的岩漿和碎石
      lava((L) => { for (const [d, x, y, vx, vy, s, rock] of D.drop) { const e = t - d; if (e <= 0 || e > 1.3) continue; const X = floor(x + vx * e), Y = floor(y + vy * e + 160 * e * e); if (Y > 139) continue; const c = rock ? K.c('rock', e < 0.2 ? 4 : 3) : max(2, round(5.4 - e * 3)), c2 = rock ? K.c('rock', 1) : max(1, c - 1); L.put(X, Y, c); if (s > 1) { L.put(X + 1, Y, c); L.put(X, Y + 1, c2); L.put(X + 1, Y + 1, c2); } } });
      // 揚起來的灰，落定以後石縫裡一縷一縷的白煙
      smoke(M, 'dust', D.dust.map(([d, x, y, r]) => { const e = (t - d) / 0.9; return e <= 0 || e >= 1 ? [0, 0, 0] : [x + (x - 250) * 0.22 * out(e), y - 16 * out(e), r * (e < 0.2 ? 0.4 + e * 3 : 1 - ((e - 0.2) / 0.8) ** 2)]; }));
      if (t > 1.6 && t < 120) for (const [i, [x, y]] of [[224, 104], [246, 94], [270, 104], [290, 122]].entries()) { const u = (t * 0.26 + i * 0.29) % 1; if (t - u / 0.26 > 1.5) wisp(M, 'ash', x, y, 50, u, i); }
    },
  });
})();
// ---- 燼心地龍：挨了最後一下，抬頭長嘯，胸口最後一次心跳的光往兩頭跑出去；後面那一大圈身子沿著自己盤的彎滑進岩漿，
//      前面的身子一節一節沉下去，頭慢慢低下來、閉上眼睛、躺在岩漿上，兩支角最後沒入。岩漿底下還有一團光，又跳了兩下才熄 ----
(() => {
  const { hash, cl, mix, ease, sm, lock, TW } = Ink248, { floor, round, min, max, abs, sin, cos, hypot, atan2, PI } = Math, D0 = Ink248.D.emberwyrm, P0 = D0.pal, BASE = 126;
  // 前面那段身子的十個點：第幾秒 → [點…, 頭抬多高, 嘴張多大]。時間中間用順的曲線接起來
  const R = [13.4, 13.4, 13, 12.6, 12, 11.4, 10.8, 10.2, 9.6, 9], KEY = [
    [0, [124, 152, 96, 136, 66, 119, 52, 98, 64, 80, 94, 71, 112, 57, 108, 39, 88, 31, 68, 39, -0.27, 0.1]],
    [0.12, [124, 152, 99, 136, 73, 118, 65, 97, 78, 77, 107, 67, 125, 51, 122, 32, 105, 24, 87, 33, -0.05, 0.5]],
    [0.5, [124, 153, 99, 138, 72, 122, 62, 101, 73, 81, 98, 66, 116, 50, 118, 32, 105, 20, 88, 23, 0.6, 1]],
    [0.95, [125, 158, 101, 146, 75, 131, 64, 112, 71, 91, 92, 74, 110, 58, 114, 41, 103, 28, 86, 29, 0.44, 0.8]],
    [1.4, [127, 172, 106, 160, 84, 147, 73, 130, 78, 110, 94, 92, 105, 76, 102, 59, 88, 51, 71, 55, 0.08, 0.26]],
    [1.85, [129, 188, 114, 176, 98, 164, 89, 149, 91, 131, 100, 114, 102, 97, 91, 85, 75, 84, 58, 91, -0.16, 0.06]],
    [2.25, [130, 206, 120, 194, 108, 183, 102, 169, 103, 152, 104, 135, 96, 120, 82, 111, 66, 109, 50, 113, -0.05, 0]],
    [2.6, [130, 219, 121, 207, 110, 196, 104, 182, 105, 165, 105, 148, 96, 133, 82, 123, 66, 121, 50, 124, 0.03, 0]],
    [3.3, [130, 264, 122, 252, 112, 241, 106, 227, 107, 210, 106, 193, 97, 179, 82, 170, 66, 168, 50, 172, 0.1, 0]],
  ], ARM = [   // 兩隻前爪：[近的手肘, 手腕, 掌心歪多少, 遠的手肘, 手腕, 歪多少]，從肩膀算起
    [0, [-22, 13, -45, -3, -0.3, -24, 12, -42, 14, 0.1]], [0.5, [-25, 2, -44, -20, -0.8, -25, 0, -44, -14, -0.5]], [1.2, [-19, 15, -35, 24, 0.5, -20, 13, -35, 24, 0.5]], [1.8, [-15, -10, -28, -25, -0.9, -17, -10, -29, -23, -0.8]], [3.3, [-12, -12, -22, -28, -1, -14, -12, -24, -26, -0.9]],
  ];
  const at = (KF, t) => { let i = 0; while (i < KF.length - 2 && t > KF[i + 1][0]) i++; const [t0, a] = KF[i], [t1, b] = KF[i + 1], h = t1 - t0, k = cl((t - t0) / h), p = KF[i - 1], n = KF[i + 2], k2 = k * k, k3 = k2 * k; return a.map((v, j) => { const m0 = p ? (b[j] - p[1][j]) / (t1 - p[0]) * h : 0, m1 = n ? (n[1][j] - v) / (n[0] - t0) * h : 0; return (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[j] + (k3 - k2) * m1; }); };
  // 一條曲線，可以問「從頭算起第幾格長的地方」在哪裡、多粗、朝哪邊
  const arc = (P) => { const U = [0]; for (let i = 1; i < P.length; i++) U.push(U[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { len: U[U.length - 1], at(s) { let i = 0; while (i < P.length - 2 && U[i + 1] < s) i++; const a = P[i], b = P[i + 1], k = (s - U[i]) / (U[i + 1] - U[i] || 1); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k), atan2(b[1] - a[1], b[0] - a[0])]; } }; };
  const cross = (P, o) => { for (let i = 1; i < P.length; i++) { const [x0, y0, r0] = P[i - 1], [x1, y1] = P[i]; if ((y0 > BASE) !== (y1 > BASE)) o.push([mix(x0, x1, (BASE - y0) / (y1 - y0)), r0 * 1.3 + 2]); } return o; };
  End249.add('emberwyrm', {
    t: 3.9, text: 2.5, quick: 0.5, own: true, shake: [[0.5, 0.5], [1.5, 0.3]],
    pal: Object.assign({}, P0), mist: { ash: ['#2a1c1a', '#4c3630', '#705046', '#956e5e', '#b88f7a', '#d6b49c', '#f0dac4'] },
    *prep(E) {
      const B = E.D.bub = [], M = E.D.emb = [];
      for (let i = 0; i < 46; i++) { const u = hash(i, 1, 41); B.push([0.9 + u * 2.5, mix(8, 150, hash(i, 2, 41)) * (1 - u * 0.25) + u * 6, BASE + 1 + hash(i, 3, 41) * 10, 1.6 + hash(i, 4, 41) * 3.2]); }
      for (let i = 0; i < 90; i++) M.push([0.15 + hash(i, 1, 42) * 2.5, hash(i, 2, 42), hash(i, 3, 42), hash(i, 4, 42)]);
    },
    draw(E, t) {
      t *= 1.08;
      const { seg, out, wisp, paintTo, mixc } = End249, { K, M, D } = E, hot = (fn) => K.part('hot', { out: false, drop: 0 }, fn);
      // 光從身上退掉：鱗片越來越暗，像燒完的炭
      const tone = round(ease(seg(t, 0.55, 2.3)) * 14); if (D.tone !== tone) { D.tone = tone; const k = tone / 14, tab = Object.assign({}, P0); for (const [n, c, a] of [['hide', '#1c1216', 0.5], ['hide2', '#150d12', 0.5], ['pale', '#3a2620', 0.42], ['pale2', '#281a18', 0.45], ['mane', '#5a3a2c', 0.5], ['mane2', '#3c241e', 0.55]]) tab[n] = P0[n].map((v) => mixc(v, c, k * a)); paintTo(K, tab); paintTo(M, { ash: [this.mist.ash, 120] }); }
      const v = at(KEY, t), P = R.map((r, i) => [v[i * 2], v[i * 2 + 1], r]), N = sm(P, 7), s = N[30], sh = [s[0] - 1.5, s[1] + 5], a = at(ARM, t), q = { t: (t / 1.6) % 1, pose: 'die', fr: 0, W: 0, A: 0, H: (t > 0.02 && t < 0.16) || t > 1.5 ? 1 : 0, D: 0, hd: 0 }, spots = [];
      // 後面那一大圈：尾巴從上面甩過來，順著身子盤的彎滑進左邊的岩漿；右邊那一圈跟著軟下去
      const du = 250 * seg(t, 0.42, 1.72) ** 1.55, sag = ease(seg(t, 0.55, 1.8)), dc = ease(seg(t, 0.75, 1.95)), coils = (K, coat) => {
        const S = (o) => sin(TW * (q.t + o)), rim = ['hot', -0.15, 1, 0.9, 1], tuft = (L, A, s, len, h, sd, w) => { const [x, y, r, a] = A.at(s), m = a + sd * PI / 2; lock(L, x + cos(m) * (r - 2.4), y + sin(m) * (r - 2.4), m + sd * 0.55 - min(0.5, du / 300), h, h * w, sd * 1.1, q.t * 2 - s * 0.01, [5, 4, 3, 2], 0.3); };
        const G = [[22, 154, 12], [5, 127, 12.2], [-5, 99, 12.2], [-4, 69, 12], [9, 40, 11.8], [32, 16, 11.6], [62, -6, 11.4], [96, -24, 11.2], [132, -38, 11]].map(([x, y, r], i) => [x + S(0.6 - i * 0.1) * 1.5 + sag * i * 1.4, y + S(0.8 - i * 0.1) * 1.7 + sag * sag * min(i, 6) * 11, r]), A = arc(sm(G, 4)), cut = min(A.len, 262 - du);
        if (cut > 14) { const T = []; for (let u = 0; u <= cut; u += min(6, max(2, cut - u))) { const [x, y, r] = A.at(u), k = cl((cut - u) / 96); T.push([x, y, max(0.9, r * k ** 0.72)]); if (u >= cut) break; } const [x, y, , a] = A.at(cut);
          K.part('mane2', { drop: 0, soft: 2 }, (L) => { for (let u = 11.4 - (du % 11.4); u < cut - 6; u += 11.4) tuft(L, A, u, cut, 24 * (0.8 + 0.3 * sin((u + du) * 0.19)) * cl((cut - u) / 90 + 0.3), -1, 0.13); });
          if (cut < A.len - 2) { const z = 1.15 - 0.5 * seg(t, 1.1, 1.75); K.part('hot', { drop: 0, soft: 2 }, (L) => { for (const [b, l, w, c] of [[1, 13, 2, -1.2], [-1.05, 14, 2, 1.2], [0.66, 21, 2.3, -1], [-0.7, 23, 2.4, 1], [0.34, 30, 2.6, -0.9], [-0.36, 32, 2.6, 0.9], [0.02, 40, 2.9, -0.7]]) lock(L, x, y, a + b * 0.8, l * z, w * z, c, q.t * 2 + b * 0.4, [5, 4, 3, 1], 0.5); }); }
          K.form('hide2', Object.assign({ rim }, coat(1, 0, 5.2, 1, du)), (L) => L.tube(T)); cross(T, spots); }
        const C = sm([[104, 156, 11], [108, 128, 11], [119, 105, 10.8], [136, 96, 10.6], [152, 108, 10.2], [160, 150, 10]].map(([x, y, r], i) => [x + S(0.3 - i * 0.1) * 1.5, y + S(0.5 - i * 0.1) * 1.7 + dc * 46, r * (1 - dc * 0.12)]), 4), B = arc(C); if (dc < 1) { K.part('mane2', { drop: 0, soft: 2 }, (L) => { for (let u = 24 - (dc * 50) % 9; u < B.len * 0.8; u += 9) tuft(L, B, u, B.len, 21, -1, 0.14); }); K.form('hide2', Object.assign({ rim, amb: 0.06 }, coat(1, 0, 5.2, 1, dc * 50)), (L) => L.tube(C)); cross(C, spots); }
      };
      // 岩漿底下的那團光：沉得越深越小，跳兩下就熄了
      const under = seg(t, 2.5, 2.9), pulse = max(0, sin(PI * seg(t, 2.95, 3.2))) * 0.3 + max(0, sin(PI * seg(t, 3.5, 3.85))) * 0.2, g = under * (1 - seg(t, 2.95, 4.1)) + under * pulse;
      if (t < 3.3) { q.end = { P, glow: t < 0.5 ? 0.5 + 0.5 * seg(t, 0, 0.2) : max(0, 1 - seg(t, 0.7, 1.9)) * (0.75 + 0.25 * sin(t * 17)), run: t < 0.12 ? -99 : (t - 0.12) * 560, coils, near: [sh, [sh[0] + a[0], sh[1] + a[1]], [sh[0] + a[2], sh[1] + a[3]], a[4]], far: [[sh[0] - 7, sh[1] + 10], [sh[0] - 7 + a[5], sh[1] + 10 + a[6]], [sh[0] - 7 + a[7], sh[1] + 10 + a[8]], a[9]], nod: v[20], open: cl(v[21]), spots: (N) => { const o = cross(N, spots); if (t > 2.1) { const k = seg(t, 2.1, 2.4) * (1 - seg(t, 2.95, 3.3)); if (k > 0.1) o.push([v[18] - 14, 34 * k]); } return o; } }; D0.draw(K, q); }
      // 劍光劈過的那一道
      const cutk = 1 - seg(t, 0.15, 0.6); if (cutk > 0) hot((L) => { for (let i = 0; i < K.g.length; i++) { if (!K.g[i]) continue; const x = i % K.w - E.x0, y = floor(i / K.w) - E.y0, d = abs((x - 72) * 0.389 + (y - 72) * 0.921); if (d < 2.6 * cutk) L.put(i % K.w, floor(i / K.w), d < 1.1 * cutk ? 6 : d < 1.8 * cutk ? 5 : 4); } });
      // 身子沉下去，岩漿往上湧：沉下去的地方鼓起來，一圈一圈往外推
      const sink = [[16, 1.1, 1.75, 30], [132, 1.3, 1.9, 24], [92, 1.5, 2.5, 34], [52, 2.3, 3.1, 40]], W2 = (x) => { let h = 0; for (const [cx, t0, t1, w] of sink) { const k = sin(PI * seg(t, t0, t1 + 0.35)); if (k > 0) h += k * 4.6 * Math.exp(-(((x - cx) / w) ** 2)) * (0.8 + 0.2 * sin(x * 0.5 + t * 9)); } return h; };
      if (t > 1.05 && t < 3.6) hot((L) => { for (let X = 0; X < K.w; X++) { const x = X - E.x0, h = W2(x); if (h < 0.7) continue; const y0 = BASE + 0.4 - h + sin(x * 0.21 + TW * q.t) * 0.8; for (let y = round(y0); y <= BASE + 2; y++) { const d = y - y0; L.put(X, y + E.y0, d < 0.9 ? 5 : d < 2.2 ? 4 : hash((X + round(t * 14)) >> 3, y, 5) < 0.3 ? 4 : hash((X + round(t * 9)) >> 2, y, 8) < 0.24 ? 2 : 3); } } });
      hot((L) => { for (const [i, [cx, t0, t1]] of sink.entries()) for (let n = 0; n < 4; n++) { const e = (t - t0 - 0.12 - n * 0.3) / 1.25; if (e <= 0 || e >= 1) continue; const rx = 12 + 62 * out(e), ry = rx * 0.15; for (let j = 0, m = round(rx * 5); j < m; j++) { const a = j / m * TW, x = cx + cos(a) * rx, y = BASE + 2 + sin(a) * ry; if (y < BASE - 2 || y > BASE + 13 || hash(floor(a * 9 + i), n, i) < 0.18 + e * 0.75) continue; if (y < BASE && K.g[(floor(y) + E.y0) * K.w + floor(x) + E.x0]) continue; L.put(floor(x) + E.x0, floor(y) + E.y0, e < 0.5 ? 5 : 4); if (sin(a) > 0) L.put(floor(x) + E.x0, floor(y) + 1 + E.y0, 2); } } });
      if (g > 0.03) hot((L) => { const rx = 4 + 30 * g, ry = 1 + 5 * g, cx = 62, cy = BASE + 6.5; L.fill(cx - rx * 1.3, cy - ry * 1.3, cx + rx * 1.3, cy + ry * 1.3, (x, y, X, Y) => { const d = hypot((x - cx) / rx, (y - cy) / ry) + (hash(X >> 2, Y, 3) - 0.5) * 0.34 + sin(x * 0.5 + t * 5 + Y) * 0.06; return d > 1 ? 0 : d > 0.66 ? ((X >> 1) + Y & 1 ? 4 : 0) : d > 0.3 - pulse * 0.5 ? (d > 0.5 && (X + Y & 1) ? 4 : 5) : 6; }); });
      // 冒泡、濺起來的岩漿、往上飄的餘燼、最後一口氣
      hot((L) => { for (const [d, x, y, r] of D.bub) { const e = (t - d) / 0.55; if (e <= 0 || e > 1.5) continue; if (e < 1) { const q = r * out(e); L.ell(x, y - q * 0.4, q, q * 0.86, (s, v) => (s * s + v * v > 0.66 ? 5 : s + v < -0.5 ? 6 : s + v < 0.35 ? 4 : 3)); } else for (const o of [-1, 0, 1]) L.dot(x + o * r * (e - 0.6) * 2.4, y - r * (1.2 + (e - 1) * (o ? 4 : 7)), e < 1.25 ? 5 : 4); } });
      hot((L) => { for (const [i, [cx, t0]] of sink.entries()) for (let n = 0; n < 16; n++) { const e = t - t0 - 0.05 - hash(n, i, 6) * 0.5; if (e <= 0 || e > 0.8) continue; const a = -PI / 2 + (hash(n, i, 7) - 0.5) * 1.5, v = 46 + hash(n, i, 8) * 62, x = cx + (hash(n, i, 9) - 0.5) * 26 + cos(a) * v * e, y = BASE + sin(a) * v * e + 150 * e * e; if (y > BASE + 4) continue; const c = max(2, round(5.5 - e * 3)); L.dot(x, y, c); if (hash(n, i, 5) < 0.4) { L.dot(x + 1, y, c); L.dot(x, y + 1, max(1, c - 1)); } } });
      hot((L) => { for (const [d, a, b, c] of D.emb) { const e = (t - d) / (1.1 + c * 0.8); if (e <= 0 || e >= 1) continue; const s = N[floor(mix(8, N.length - 1, a))], x = s[0] + (b - 0.5) * 30 + sin(e * 6 + c * 9) * 4, y = min(s[1], BASE - 2) - 6 - e * (34 + b * 40); L.dot(x, y, e < 0.3 ? 5 : e < 0.6 ? 4 : e < 0.85 ? 3 : 2); if (c > 0.62 && e < 0.6) { L.dot(x + 1, y, 4); L.dot(x, y + 1, 3); } } });
      if (t > 2.4) for (const [i, x] of [34, 50, 64, 80].entries()) { const u = (t - 2.4 - i * 0.13) / 1.5; if (u > 0 && u < 1) wisp(M, 'ash', E.x0 + x, E.y0 + BASE - 2, 58, u, i); }
    },
  });
})();
// ---- 司歲：時間先停了一下，胸口的沙漏裂開；光從裂縫裡一道一道射出來，越來越多，最後整個爆開；
//      光退掉以後，站在那裡的已經是一座沙像，從頭頂開始垮下來，被風捲走。地上只剩一堆沙、斷成兩截的長杖、面具，和只劃到一半的歲簿（2027-01-02 作者要的） ----
//  身體只畫一次，之後每一格都是一粒沙，自己算掉到哪裡。三個型態共用：第三型態的光是青的，爆開以後才變回金色的沙
(() => {
  const S = Sisui248.kit, { part, at, tf, pt, SH, PAGE, IX } = S, { hash, cl, mix, ease, TW } = Ink248, { PI, sin, cos, floor, round, min, max, abs, sqrt, atan2, hypot } = Math, { seg, out, abgr } = End249, W = 320, H = 180;
  const CRACK = 0.1, RAY = 0.42, BOOM = 1.14, SAND = 1.34, CALM = 3.6, GR = 133, SANDS = ['σ', 'τ', 'υ', 'φ', 'χ'], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const drop = (t, t0, d, g = 430) => { const k = (t - t0) / sqrt(2 * d / g); return k <= 0 ? 0 : k < 1 ? d * k * k : d; }, lands = (t0, d, g = 430) => t0 + sqrt(2 * d / g), hop = (t, t1, T, h) => { const k = (t - t1) / T; return k <= 0 || k >= 1 ? 0 : -h * 4 * k * (1 - k); };
  // 面具：自己會轉，所以一格一格照原圖去找
  const grid = (P, R, x, y, a, o) => at(x, y, a, 0, 0, () => part(P, o || { rim: false, out: 'M' }, (L) => { const w = R[0].length / 2, h = R.length / 2; L.fill(x - w, y - h, x + w, y + h, (u, v) => { const r = R[floor(v - y + h)], c = r && r[floor(u - x + w)]; return c && c !== ' ' ? c : null; }); }));
  // 攤開的歲簿：四折，每一折三行字，過去的日子用硃砂劃掉。最後一折只劃到一半
  const book = (P, x, y, k, lift) => part(P, { rim: false, out: 'A' }, (L) => { const n = 4, pw = 11.5 * k; for (let i = 0; i < n; i++) { const X = x + i * pw, s = i % 2 ? 1 : -1, yy = (u) => y + (s > 0 ? u : 1 - u) * 2.6 - (i === n - 1 ? lift * u * u : 0); L.fill(X, y - 4 - abs(lift), X + pw, y + 12, (a, b) => { const u = (a - X) / pw, v = b - yy(u); return u < 0 || u >= 1 || v < 0 || v >= 8 ? null : v < 1 ? 'Q' : v >= 7 ? 'M' : s > 0 ? 'O' : 'P'; });
    if (k > 0.8) for (let c = 0; c < 3; c++) { const u = 0.2 + c * 0.3, a = X + u * pw, b = yy(u); for (const r of [2, 3, 5]) if (hash(c, r, i) > 0.25) L.put(a, b + r, s > 0 ? 'M' : 'N'); const e = i < n - 1 || c === 0 ? 7 : c === 1 ? 4 : 0; for (let r = 1; r < e; r++) L.put(a + (r > 3 ? 1 : 0), b + r, r % 3 === 1 ? '9' : '8'); } } });
  // 沙堆：在 x 那裡有多高（p 堆起來幾成）
  const dune = (x, p) => { const a = (x - 4) / 66, b = (x + 20) / 30, c = (x - 34) / 34, q = (u) => max(0, 1 - u * u) ** 1.35; return p * (20 * q(a) + 5 * q(b) + 4 * q(c)); };
  End249.add('sisui', {
    t: 4, text: 2.45, quick: 1.1, raw: true, heap: 'jl5', shake: [[RAY, 0.3], [BOOM, 0.7]],
    *prep(E) {
      const ph = E.ph = +String(E.form || '').slice(-1) || 1, up3 = ph >= 3, D = E.D, T = D.T = 0.13, cx = D.cx = E.x0 + E.w / 2, y0 = E.y0, C = up3 ? S.CP3 : S.CP, G = S.CP; D.up3 = up3;
      // 身體和斗篷各畫一次，記下每一格：[畫面上哪一格, x, y, 顏色, 變成沙以後第幾階, 三個亂數]
      const take = (draw) => { const A = new Array(W * H), N = []; draw({ fine(x, y, c) { const X = floor(x) + cx, Y = floor(y) + y0; if (X >= 0 && Y >= 0 && X < W && Y < H) A[Y * W + X] = c; } }); for (let i = 0; i < A.length; i++) { const c = A[i]; if (!c) continue; const r = IX[c], k = r ? r[1] / (r[0].length - 1) : c === '#' ? 0 : 1, x = i % W, y = floor(i / W); N.push({ i, x, y, c: C[c], s: min(4, floor(k * 3.4 + 0.5 + hash(x, y, 70) * 0.9)), a: hash(x, y, 71), b: hash(x, y, 72), d: hash(x, y, 73) }); } return N; };
      D.body = take((P) => S.keeper(P, { t: T, W: 0, A: 0, H: 1, D: 0, cut: 0, pose: 'die', fr: 0, bare: true }, ph, false)); yield;
      D.cape = take((P) => { for (const o of S.CLOAK.slice(0, 2)) S.sheet(P, T, o); S.capeBack(P, T); for (const o of S.CLOAK.slice(2)) S.sheet(P, T, o); }); yield;
      D.glass = take((P) => at(0, 133, 0.055, 2, 0, () => part(P, { rim: false, out: false }, (L) => L.fill(-10, 29, 10, 67, (x, y) => { const k = abs(y - 48); return abs(x) < 0.4 + 7.5 * sin(PI * 0.6 * min(1, k / 18.6) ** 1.15) ? '*' : null; }))));
      D.on = new Uint8Array(W * H); for (const q of D.body) D.on[q.i] = 1;
      // 沙像從上面開始垮，斗篷從兩邊的尾巴開始散
      yield;
      for (const q of D.body) q.r = SAND + 0.1 + 0.72 * cl((q.y - y0 + 14) / 150) ** 1.15 + (hash(q.x >> 2, q.y >> 2, 74) - 0.5) * 0.22 + q.a * 0.07;
      for (const q of D.cape) q.r = SAND - 0.04 + 0.62 * (1 - cl(abs(q.x - cx) / 150)) + (hash(q.x >> 2, q.y >> 1, 75) - 0.5) * 0.24 + q.a * 0.06;
      // 受傷往後仰的姿勢裡，胸口、臉、腰、長杖在哪裡
      const a = -0.14, h = S.spin(-38, 42, ...S.SHL, a); D.rod = [h[0] + 38, h[1] - 42]; at(0, 133, 0.055, 2, 0, () => { D.c = pt(0, 48); D.belt = pt(0, 74); at(0, 26, 0.15, 1.4, 0, () => { D.face = pt(0, 8); }); });
      // 光：十九道，先三道一道一道來，後面越來越密。每一格先算好在胸口的哪個方向、多遠
      yield;
      const ox = cx + D.c[0], oy = y0 + D.c[1]; D.o = [ox, oy]; D.ang = new Uint16Array(W * H); D.far = new Float32Array(W * H); for (let i = 0; i < W * H; i++) { const x = i % W + 0.5 - ox, y = floor(i / W) + 0.5 - oy; D.ang[i] = floor((atan2(y, x) / TW + 1) * 1440) % 1440; D.far[i] = hypot(x, y); }
      yield;
      D.ray = []; for (let i = 0; i < 19; i++) D.ray.push([(i * 0.382 + 0.56) % 1 * TW + (hash(i, 1, 76) - 0.5) * 0.3, 0.03 + hash(i, 2, 76) * 0.075, RAY + (i < 3 ? i * 0.11 : 0.3 + (i - 3) * 0.021), (hash(i, 3, 76) - 0.5) * 0.3]);
      // 身上的裂縫：從胸口往外，一節一節歪歪扭扭
      D.cr = []; for (let i = 0; i < 13; i++) { let a = (i + hash(i, 1, 77) * 0.7) / 13 * TW, x = ox, y = oy, l = 0; const L = []; for (let j = 0; j < 26; j++) { const n = 3 + hash(i, j, 78) * 4; a += (hash(i, j, 79) - 0.5) * 1.3; for (let k = 0; k < n; k++) { x += cos(a); y += sin(a); L.push([round(x), round(y), l++]); } a += (((i + 0.35) / 13 * TW - a + PI * 5) % TW - PI) * 0.35; } D.cr.push(L); }
      // 碎玻璃：本來浮在四周的幾片，加上胸口崩出來的
      D.gl = [[-30, -8, 1], [-56, 22, 2], [44, 0, 0], [52, 12, 2], [51, 44, 1], [36, -11, 3], [-54, 50, 3]].map(([u, v, k]) => [u, v, u * 1.1, -20, k, BOOM]); for (let i = 0; i < 30; i++) { const a = -PI * (0.02 + 0.96 * hash(i, 1, 60)), v = 50 + hash(i, 2, 60) * 120, q = i < 12 ? RAY : BOOM; D.gl.push([D.c[0] + (hash(i, 3, 60) - 0.5) * 15, D.c[1] + (hash(i, 4, 60) - 0.5) * 30, cos(a) * v, sin(a) * v * 0.9, i % 5, q]); }
      // 顏色：K 暗下去的身體（五階）、SD 沙、LT 光
      const dark = (v, k) => { const f = (s, z) => round(mix(v >>> s & 255, z, k)); return ((255 << 24) | f(16, 26) << 16 | f(8, 6) << 8 | f(0, 12)) >>> 0; }; D.dk = Array.from({ length: 6 }, (_, k) => new Map()); for (const q of [...D.body, ...D.cape]) D.dk.forEach((m, k) => { if (!m.has(q.c)) m.set(q.c, dark(q.c, k * 0.13)); });
      D.sd = SANDS.map((c) => G[c]); D.lt = (up3 ? ['#2c78c0', '#5cc8f0', '#b8f4ff', '#ffffff'] : ['#c87a20', '#f4b840', '#ffec9c', '#ffffff']).map((c) => abgr(c)); D.lg = ['#c87a20', '#f4b840', '#ffec9c', '#ffffff'].map((c) => abgr(c)); D.C = C; D.G = G;
    },
    draw(E, t) {
      const { D, F, B, y0 } = E, { cx, up3 } = D, [ox, oy] = D.o, P0 = (C) => ({ fine(x, y, c) { const X = floor(x) + cx, Y = floor(y) + y0; if (X >= 0 && Y >= 0 && X < W && Y < H && C[c]) F[Y * W + X] = C[c]; } }), P = P0(D.C), dot = (x, y, c) => P0(D.G).fine(x, y, c), px = (x, y, v) => { x = floor(x); y = floor(y); if (x >= 0 && y >= 0 && x < W && y < H) F[y * W + x] = v; };
      if (t >= CALM && D.still) { F.set(D.still); return this.live(E, t, dot); }
      const sand = t >= BOOM + 0.1, LT = sand ? D.lg : D.lt, SD = D.sd;
      // ---- 四周暗下來，只剩胸口的光 ----
      const dim = round(150 * ease(seg(t, 0.06, 0.4)) * (1 - ease(seg(t, BOOM + 0.2, BOOM + 0.8)))); if (dim > 4) { const v = ((dim << 24) | 0x1a060c) >>> 0; F.fill(v); }
      if (!sand) {
        const k = round(5 * ease(seg(t, 0.1, 0.9))), T = D.dk[k], j = t > RAY ? round((hash(floor(t * 26), 1, 80) - 0.5) * 2.6 * seg(t, RAY, BOOM)) : 0; for (const q of D.cape) B[q.i] = T.get(q.c); for (const q of D.body) { const x = q.x + j; if (x >= 0 && x < W) F[q.y * W + x] = T.get(q.c); }
        // 沙漏從細細的腰身開始，往上往下亮滿整座玻璃；裂縫再從胸口爬滿全身
        { const k = 26 * ease(seg(t, 0.04, RAY)); for (const q of D.glass) { const d = k - abs(q.y - oy); if (d > 0 && q.x + j < W) F[q.i + j] = LT[d > 7 ? 3 : d > 3 ? 2 : 1]; } }
        const len = 96 * out(seg(t, CRACK, BOOM - 0.1)) * (0.4 + 0.6 * seg(t, CRACK, 0.9)), w = seg(t, 0.6, BOOM); for (const L of D.cr) for (const [x, y, l] of L) { if (l > len) break; const i = y * W + x; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || !D.on[i]) continue; F[i + j] = l > len - 9 ? LT[2] : LT[3]; if (w > 0.15 && hash(x >> 1, y >> 1, 81) < w && D.on[i + 1]) F[i + 1 + j] = LT[1]; if (w > 0.6 && D.on[i + W]) F[i + W + j] = LT[2]; }
      } else {
        // ---- 沙像：先燙得發白，再涼成金色的沙，從頭頂垮下來。一半掉下去堆成一堆，一半被風捲走 ----
        const heat = 2.4 * (1 - seg(t, BOOM + 0.12, SAND + 0.22)), p = D.p = out(seg(t, SAND + 0.3, 2.75)) , tone = (q, k) => SD[max(0, min(4, round(q.s + k)))];
        const grain = (q, back) => {
          const e = t - q.r, A = back ? B : F; if (e < 0) { A[q.i] = heat > 1.4 && q.a < 0.3 ? 0xffffffff : tone(q, heat); return; }
          if (q.b < (back ? 0.62 : 0.5)) {   // 被風捲走：一層一層像綢子一樣往右上方飄
            const L = 0.55 + q.d * 0.75, u = e / L; if (u >= 1 || (u > 0.45 && q.a < (u - 0.45) * 1.9) || (back && q.a > 0.72)) return; const wv = sin(q.y * 0.07 + q.x * 0.025 - e * 5.5), x = q.x + e * 26 + e * e * 96 * (0.7 + q.d * 0.6) + wv * 5 * u, y = q.y - e * 12 - e * e * (54 + q.a * 40) + wv * 9 * u + sin(q.x * 0.12 + e * 3) * 2; if (x < 0 || y < 0 || x >= W || y >= H) return; A[floor(y) * W + floor(x)] = tone(q, u < 0.3 ? 1 : u > 0.7 ? -1 : 0);
          } else {   // 掉下去
            const v = 24 + q.a * 20, y = q.y + v * e + 190 * e * e, x = q.x + (q.x - cx) * 0.16 * e + e * 10, g = y0 + GR - (back ? -1 : dune(x - cx, p)) + 1; if (y >= g || x < 0 || x >= W || y < 0) return; const i = floor(y) * W + floor(x), c = tone(q, 0.4); A[i] = c; if (e > 0.18 && i > W && q.d < 0.5) A[i - W] = tone(q, -0.6);
          } };
        for (const q of D.cape) grain(q, true); for (const q of D.body) grain(q, false);
        // 沙堆：迎光的坡亮、背光的坡暗，上面幾道彎彎的風紋
        if (p > 0.03) { const hot = 1 - seg(t, 1.9, 3.3), RP = [[-46, 30, 3, 5], [-34, 48, 7, 7], [-12, 52, 12, 9], [2, 58, 8, 6], [16, 50, 13, 8], [-52, 16, 1.6, 3]]; for (let x = -64; x <= 72; x++) { const h = dune(x, p), sl = dune(x + 2, p) - dune(x - 2, p); if (h < 0.6) continue; const yt = GR - h, base = sl > 0.9 ? 3 : sl < -0.9 ? 1 : 2; for (let y = floor(yt); y <= GR + 1; y++) { const d = y - yt; let n = d < 1 ? 4 : d < 2.4 ? max(3, base) : d > h - 2 ? max(1, base - 1) : base; for (const [x0, l, hh, bow] of RP) { const u = (x - x0) / l; if (u <= 0 || u >= 1 || hh * p > h - 2.5) continue; const q = y - (GR - hh * p - bow * 0.35 * sin(PI * u) + u * 2); if (q >= 0 && q < 1) n = max(0, base - 1); else if (q >= -1 && q < 0) n = min(4, base + 1); } if (hot > 0.3 && hash(x >> 1, y >> 1, 83) < hot * 0.22) n = min(4, n + 1); px(x + cx, y + y0, SD[n]); } } }
      }
      // ---- 長杖：第一道光射出來的時候從中間斷開。上半截連著月亮往左倒，下半截歪歪地插在沙堆裡 ----
      if (t < BOOM || t > BOOM + 0.1) {
        const d = 62, q = drop(t, RAY + 0.04, d, 300), k = cl(q / d), b = lands(RAY + 0.04, d, 300), k2 = ease(seg(t, RAY + 0.05, 1)), base = (k, fn) => at(0, 133, 0.055 * (1 - k), 2 * (1 - k), 0, () => at(-38, 42, 0.12 * (1 - k), D.rod[0] * (1 - k), D.rod[1] * (1 - k), fn)), v0 = () => 0;
        base(k2, () => at(-31.3, 133, -0.1 * k2, 3 * k2, 0, () => { S.pole(P, 68, 128); if (t > RAY) part(P, { rim: false, out: false }, (L) => { const x = -31 - (133 - 68) * 0.106; L.put(x - 1, 66, 'μ'); L.put(x - 1, 67, 'λ'); L.put(x, 67, 'κ'); }); }));
        base(k, () => at(-38, 66, -1.47 * k ** 1.3 - 0.05 * sin(PI * seg(t, b, b + 0.2)), 8 * k, q + hop(t, b, 0.2, 3), () => { S.pole(P, 9, 66); S.moon(P, v0, { lit: t < b ? 0.5 * (1 - k) : 0, broke: up3 || t > b }); }));
      }
      // ---- 歲簿：爆開的時候從腰上飛起來，落到地上一折一折攤開 ----
      if (t < BOOM) { at(0, 133, 0.055, 2, 0, () => S.ledger(P, D.T, E.ph >= 2 ? 93 : 115, 1.4)); }
      else { const e = t - BOOM, T = 0.95, u = min(1, e / T), b = BOOM + T, x = mix(D.belt[0], 14, u), y = mix(D.belt[1] + 14, 126, u) - 58 * 4 * u * (1 - u) * 0.62, k = out(seg(t, b - 0.1, b + 0.45)); if (e > 0.1) { if (u < 1) at(x, y, sin(e * 7) * 0.5 + e * 1.2, 0, 0, () => book(P, x - 9, y - 4, 0.4 + 0.1 * sin(e * 22), 3)); else book(P, 14 + 4 * k, 127.5, max(0.42, k), 2.5 * (1 - k)); } }
      // ---- 面具：先留在臉上，眼洞裡全是光；爆開以後翻著掉下來，彈一下，斜斜靠在長杖旁邊（沙堆前面要留給後面那場戲裡的拾光和海若站） ----
      { const M0 = up3 ? S.MASK3 : S.MASK; if (t < BOOM) grid(P, M0.map((r, j) => (j > 7 && j < 14 && t > RAY ? r.replace(/#@|@#/g, (c) => c.replace('#', '@')).replace(/@/g, '*') : r)), D.face[0], D.face[1], 0);
        else if (t > BOOM + 0.1) { const t1 = BOOM, u0 = 60, h = 113 - D.face[1], T = (u0 + sqrt(u0 * u0 + 2 * 400 * h)) / 400, e = t - t1, u = min(1, e / T), b = t1 + T, k2 = seg(t, b, b + 0.34), y = u < 1 ? D.face[1] - u0 * e + 200 * e * e : 113 + 8 * k2 + hop(t, b, 0.34, 15), M = M0.map((r) => r.replace(/[@*]/g, (c, i) => (i > 9 && up3 ? ' ' : '#'))); grid(P, M, mix(mix(D.face[0], -20, u), -47, k2), y, 0.15 - 6.1 * u - 0.66 * k2); } }
      // 沙堆前面薄薄一層，把長杖、面具的底埋起來
      if (sand && D.p > 0.3) for (let x = -50; x < 30; x++) { const h = dune(x, D.p) * 0.3 + 1.6 * sin(x * 0.19) - 1.5; for (let y = floor(GR - h); y <= GR + 1; y++) if (h > 0.5) px(x + cx, y + y0, SD[y - (GR - h) < 1 ? 4 : y - (GR - h) < 3 ? 3 : 2]); }
      // ---- 光 ----
      const s0 = seg(t, CRACK, RAY), R0 = (2 + 3 * s0 + 21 * ease(seg(t, RAY - 0.04, BOOM))) * (1 + 0.1 * sin(t * 40)), bang = t < BOOM ? 0 : 320 * out((t - BOOM) / 0.16), fade = seg(t, BOOM + 0.17, BOOM + 0.5);
      if (t < BOOM + 0.1) {
        const s = D.lut || (D.lut = new Float32Array(1440)), l = D.reach || (D.reach = new Float32Array(1440)); s.fill(0); l.fill(0);
        for (const [i, [a0, w0, t0, tw]] of D.ray.entries()) { const e = t - t0; if (e <= 0) continue; const w = w0 * (0.5 + 0.5 * out(e / 0.3)) * (1 + 0.16 * sin(t * 31 + i * 2)), a = a0 + tw * e, r = 330 * out(e / 0.2), n = Math.ceil(w / TW * 1440); for (let j = -n; j <= n; j++) { const b = ((round(a / TW * 1440) + j) % 1440 + 1440) % 1440, v = (1 - abs(j) / (n + 1)) ** 0.7 * (0.84 + 0.16 * hash(b >> 1, i, 82)); if (v > s[b]) { s[b] = v; l[b] = r; } } }
        for (let i = 0; i < W * H; i++) { const b = D.ang[i], r = D.far[i], v0 = s[b]; let v = v0 && r < l[b] ? v0 * (1.3 - 0.45 * min(1, r / 260)) * min(1, r / 9 + 0.5) : 0; const c = 1.5 - r / R0; if (c > v) v = c; if (v < 0.16) continue; const d = B4[(floor(i / W) & 3) * 4 + (i & 3)] / 16; if (v > 0.8 + d * 0.06) F[i] = LT[3]; else if (v > 0.56 + d * 0.08) F[i] = LT[2]; else if (v > 0.34 + d * 0.08) F[i] = LT[1]; else if (v > 0.18 + d * 0.22) F[i] = LT[0]; }
        // 沙漏正中央的十字光
        const n = (10 + 44 * s0 * (0.6 + 0.4 * seg(t, RAY, BOOM))) * (1 + 0.1 * sin(t * 47)); for (let i = 0; i < n; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 0.7], [0, -0.7]]) { const X = ox + dx * i, Y = oy + dy * i; px(X, Y, i < n * 0.7 ? LT[3] : LT[2]); if (i < n * 0.5) { px(X + (dy ? 1 : 0), Y + (dx ? 1 : 0), LT[3]); px(X - (dy ? 1 : 0), Y - (dx ? 1 : 0), LT[2]); } }
      }
      // 整個爆開：白光從胸口衝出去蓋住整個畫面，再一圈一圈收回沙像身上，從白的變成金的
      if (bang && fade < 1) {
        const lite = (v, k, c) => { const a = v >>> 24, n = a + (255 - a) * k, m = a * (1 - k), q = m + 255 * k || 1, f = (s) => round(((v >>> s & 255) * m + (c >>> s & 255) * 255 * k) / q); return ((round(n) << 24) | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };
        for (let i = 0; i < W * H; i++) {
          const q = (D.ang[i] / 1440 * 34) % 1, r = D.far[i] / (0.82 + 0.3 * (1 - abs(q * 2 - 1)) ** 1.5); if (fade <= 0) { if (r <= bang) F[i] = r > bang * 0.9 ? LT[1] : r > bang * 0.8 ? LT[2] : 0xffffffff; continue; }
          const k = r < 150 * (1 - fade) ? 1 : r < 420 * (1 - fade) ** 1.4 ? 0.62 : 0.3 * (1 - fade); F[i] = lite(F[i], k * (1 - fade * 0.7), fade < 0.35 ? 0xffffffff : LT[2]);
        }
      }
      // 貼著地面往兩邊掃出去的沙：一把一把的沙粒，越遠越散
      { const e = (t - BOOM - 0.1) / 0.8; if (t > BOOM + 0.24 && e < 1) for (let i = 0; i < 520; i++) { const d = i % 2 ? 1 : -1, z = hash(i, 1, 84), w = hash(i >> 4, 2, 84), u = e * (1.1 + 0.3 * z); if (u >= 1) continue; const q = out(u), x = cx + 5 + d * (14 + (60 + 120 * w + 40 * z) * q), h = (3 + 15 * hash(i, 3, 84) ** 2) * (0.3 + 1.2 * sin(PI * min(1, u + 0.1))) * (0.5 + w); px(x, y0 + GR + 2 - h, SD[u < 0.3 ? 4 : u < 0.6 ? 3 : 2]); if (u < 0.55 && z < 0.5) px(x - d, y0 + GR + 2 - h, SD[2]); } }
      // ---- 碎玻璃：跟著光飛出去，落在地上 ----
      const g0 = P0(D.C); if (t < BOOM + 0.03 || t > BOOM + 0.24) for (const [i, [x, y, vx, vy, k, t0]] of D.gl.entries()) { const e = t - t0; if (e < 0) { if (i < 7) SH[k].forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ') g0.fine(x + m, y + j, r[m] === '1' ? 'ρ' : r[m] === '2' ? 'ο' : 'ξ'); }); continue; } const gy = GR + (i * 7 % 5) - 1, h = gy - y, T = (-vy + sqrt(vy * vy + 640 * h)) / 320, q = min(e, T), b = seg(e, T, T + 0.18), X = x + vx * 0.62 * (q + 0.12 * b), Y = e < T ? y + vy * q + 160 * q * q : gy - 2.4 * 4 * b * (1 - b), R2 = SH[(k + (e < T ? floor(e * 14) : 0)) % SH.length]; if (e > T && X > 12 && X < 66) continue; if (i > 20 && e > T) { g0.fine(X, Y, 'π'); g0.fine(X + 1, Y, 'ξ'); continue; } R2.forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ' && (e < T || j < 2)) g0.fine(X + m, Y + j - (e < T ? 2 : 1), r[m] === '1' ? 'ρ' : r[m] === '2' ? 'ο' : 'ξ'); }); }
      // ---- 變身以後繞著身體飛的紙：被光吹開，一張一張飄下來 ----
      if (E.ph >= 2 && (t < BOOM + 0.03 || t > BOOM + 0.24)) for (let i = 0; i < 12; i++) { const a = (D.T * (up3 ? -0.17 : 0.13) + i / 12) * TW, X = cos(a) * (50 + (i % 3) * 7), Y = 78 + sin(a) * 15 + ((i * 37) % 60) - 42, e = max(0, t - RAY - 0.3), gy = GR + (i % 4), T = (gy - Y) / (58 + hash(i, 1, 64) * 24), q = min(e, T), x = X * (1 + 0.5 * out(q)) + sin(q * 5 + i) * 7 * cl(q * 2), y = Y + (gy - Y) * (q / T) + cos(q * 10 + i * 2) * 2 * (e < T ? 1 : 0), R2 = e < T ? PAGE[floor(e * 8 + i * 1.3) % PAGE.length] : [['PPPPP ', ' PNPNP', ' OOOOO'], [' PPPPO', 'PNPNO ', 'OOOO  ']][i % 2]; R2.forEach((r, j) => { for (let m = 0; m < r.length; m++) if (r[m] !== ' ') dot(x + m - 2, y + j - 2, r[m]); }); if (i % 4 === 0) { dot(x, y - 1, '8'); dot(x + 1, y - 1, '8'); } }
      if (t >= CALM) D.still = F.slice(); this.live(E, t, dot);
    },
    // 落定以後還在動的：沙被風一點一點帶走，碎玻璃偶爾閃一下
    live(E, t, dot) {
      const e = t - SAND - 0.9; if (e < 0) return; for (let i = 0; i < 46; i++) { const T = 1.2 + hash(i, 2, 86) * 1.3, n = e / T + hash(i, 1, 86), u = n - floor(n); if (n < 1 && e < 0.6) continue; const x = (hash(i, 3, 86) - 0.5) * 96 + 4, X = x + u * u * (30 + hash(i, 4, 86) * 50) + sin(u * 9 + i) * 2, y = GR - dune(x, 1) - u * (8 + hash(i, 5, 86) * 34); dot(X, y, u < 0.3 ? 'χ' : u < 0.6 ? 'φ' : u < 0.85 ? 'υ' : 'τ'); }
      for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i * 0.2) % 1; if (u > 0.16) continue; const x = [-52, 72, -30, 1, 66][i], y = GR - [2, 1, 6, 22, 2][i], m = u < 0.08 ? 2 : 1; for (let j = -m; j <= m; j++) { dot(x + j, y, j ? 'ρ' : '*'); dot(x, y + j, j ? 'ρ' : '*'); } }
    },
  });
})();
// ---- 之後還看得到的：臘月初十只剩拾光一個人的那一場，長杖、面具、歲簿還留在沙漏前面（ui-06 的演出表擺 p:sisui249） ----
if (typeof document !== 'undefined') {
  Village141.props198.sisui249 = (g, x, y, t) => End249.lie(g, 'sisui', 'fin_keeper3', t);
  Stage140.look('p:sisui249', { prop197: 'sisui249', skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
}
