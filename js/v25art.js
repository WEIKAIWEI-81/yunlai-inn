// 用途：妖物形狀畫法重繪與頭像場景
// ============================================================
//  v25：像素美術更新（怪物重繪、頭像、場景潤飾）
//  ・怪物：改用「形狀＋自動描邊＋自動明暗」的畫法（設計座標 24×24，面向左），
//    依畫面上的大小產生貼圖（一般 24、精英 32、頭目 40、頭目的小兵 16；畫面上一律放大 2 倍，
//    和夥伴的像素一樣大）。每種怪物兩格動畫（呼吸、火焰、尾巴）。
//    沿用各怪物原本的調色盤（ENEMIES[id].pal），所以其他檔案新增的怪物也會自動套用。
//  ・頭目各有專屬造型（MON_FORM）：蛟、鰲、鏡主、鐘靈、鸞鳥、九尾狐、劍魄、鬼將…
//  ・祕境背景：加上暗角、地面霧氣與頂光（包裝 Explore.bgFor，不動各層的畫法）
//  （載入順序：… v25balance → v25art → bgm → synth → v25sfx → ui → main）
// ============================================================

// ---------- 形狀畫布 ----------
class MonPix {
  constructor(S) { this.S = S; this.k = S / 24; this.g = new Array(S * S).fill(null); }
  at(x, y) { return x < 0 || y < 0 || x >= this.S || y >= this.S ? null : this.g[y * this.S + x]; }
  put(x, y, L, ns) { if (x < 0 || y < 0 || x >= this.S || y >= this.S) return; this.g[y * this.S + x] = L === '.' ? null : { L, ns: !!ns }; }
  // 橢圓
  e(cx, cy, rx, ry, L, ns) {
    const k = this.k; rx = Math.max(rx, 0.5 / k); ry = Math.max(ry, 0.5 / k);
    for (let y = Math.floor((cy - ry) * k) - 1; y <= Math.ceil((cy + ry) * k) + 1; y++) for (let x = Math.floor((cx - rx) * k) - 1; x <= Math.ceil((cx + rx) * k) + 1; x++) {
      const dx = ((x + 0.5) / k - cx) / rx, dy = ((y + 0.5) / k - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.put(x, y, L, ns);
    }
    return this;
  }
  r(x, y, w, h, L, ns) {
    const k = this.k, x0 = Math.round(x * k), y0 = Math.round(y * k), x1 = Math.max(x0 + 1, Math.round((x + w) * k)), y1 = Math.max(y0 + 1, Math.round((y + h) * k));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.put(i, j, L, ns);
    return this;
  }
  // 線（t：粗細）
  l(x1, y1, x2, y2, L, t = 1, ns) {
    const k = this.k, hw = Math.max(t / 2, 0.52 / k);
    const minx = Math.floor((Math.min(x1, x2) - hw) * k) - 1, maxx = Math.ceil((Math.max(x1, x2) + hw) * k) + 1, miny = Math.floor((Math.min(y1, y2) - hw) * k) - 1, maxy = Math.ceil((Math.max(y1, y2) + hw) * k) + 1;
    const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1e-6;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const px = (x + 0.5) / k, py = (y + 0.5) / k;
      const u = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
      const ex = px - (x1 + dx * u), ey = py - (y1 + dy * u);
      if (ex * ex + ey * ey <= hw * hw) this.put(x, y, L, ns);
    }
    return this;
  }
  // 三角形
  t(x1, y1, x2, y2, x3, y3, L, ns) {
    const k = this.k, sg = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = Math.floor(Math.min(y1, y2, y3) * k); y <= Math.ceil(Math.max(y1, y2, y3) * k); y++) for (let x = Math.floor(Math.min(x1, x2, x3) * k); x <= Math.ceil(Math.max(x1, x2, x3) * k); x++) {
      const px = (x + 0.5) / k, py = (y + 0.5) / k;
      const a = sg(px, py, x1, y1, x2, y2), b = sg(px, py, x2, y2, x3, y3), c = sg(px, py, x3, y3, x1, y1);
      if (!((a < 0 || b < 0 || c < 0) && (a > 0 || b > 0 || c > 0))) this.put(x, y, L, ns);
    }
    return this;
  }
  // 細節點（至少 1 像素，不上明暗）
  d(x, y, L, w = 1, h = 1) {
    const k = this.k, x0 = Math.floor(x * k), y0 = Math.floor(y * k), ww = Math.max(1, Math.round(w * k)), hh = Math.max(1, Math.round(h * k));
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) this.put(x0 + i, y0 + j, L, true);
    return this;
  }
  // 照字串點圖：一個字母一點，'.' 不畫（v201：小圖示要畫得準的時候用）
  dots(rows, x0 = 0, y0 = 0) { rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') this.put(x0 + i, y0 + j, s[i], true); }); return this; }
  // 火焰／靈氣：一團往上收尖的光（c 外焰、L 內焰）
  flame(cx, by, w, h, L, c, f = 0) {
    this.e(cx, by - h * 0.32, w / 2, h * 0.34, c);
    this.t(cx - w * 0.45, by - h * 0.4, cx + w * 0.45, by - h * 0.4, cx - 0.8 + 1.6 * f, by - h, c);
    this.t(cx + w * 0.1, by - h * 0.5, cx + w * 0.5, by - h * 0.35, cx + w * 0.5 + 0.6 - 1.1 * f, by - h * 0.8, c);
    if (L) this.e(cx, by - h * 0.26, w * 0.28, h * 0.22, L, true);
    return this;
  }
  render(pal) {
    const S = this.S, c = PX.canvas(S, S), g = c.getContext('2d');
    const col = (L) => pal[L] || MonArt.derive(pal, L);
    const filled = (x, y) => !!this.at(x, y);
    // 描邊
    const out = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (this.at(x, y)) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) out.push([x, y]);
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = this.at(x, y); if (!p) continue;
      let hex = col(p.L);
      if (!p.ns && hex) {
        const hi = !filled(x, y - 1) || !filled(x - 1, y - 1) || !filled(x - 1, y), lo = !filled(x, y + 1) || !filled(x + 1, y + 1) || !filled(x + 1, y);
        const up = this.at(x, y - 1), dn = this.at(x, y + 1);
        if (hi && !lo) hex = PX.shade(hex, 0.3);
        else if (lo && !hi) hex = PX.shade(hex, -0.3);
        else if (!hi && !lo) {
          if (S >= 24 && (!filled(x, y + 2) || !filled(x + 2, y + 2))) hex = PX.shade(hex, -0.14);
          else if (up && up.L !== p.L && !up.ns && dn && dn.L === p.L) hex = PX.shade(hex, -0.12);   // 被上面的部位遮住的陰影
        }
      }
      g.fillStyle = hex || '#ff00ff'; g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = pal.o || '#14101a';
    for (const [x, y] of out) g.fillRect(x, y, 1, 1);
    return c;
  }
}

const MonArt = {
  // 調色盤沒有的字母：大寫＝亮一階、沒有就用相近的顏色
  derive(pal, L) {
    const low = L.toLowerCase();
    if (L !== low && pal[low]) return PX.shade(pal[low], 0.38);
    const alt = { b: 'a', c: 'e', w: 'c', y: 'c', h: 'a', s: 'w', r: 'b', t: 'e', a: 'w', e: 'c' }[low];
    if (alt && pal[alt]) return L === 'b' ? PX.shade(pal[alt], -0.3) : pal[alt];
    return '#c8c8d0';
  },
  formOf(id) { const d = ENEMIES[id]; return (d && (MON_FORM[id] || d.spr)) || 'rat'; },
  flying(id) { const f = MonArt.formOf(id); return ['bat', 'wisp', 'ghost', 'bird', 'jelly', 'shard', 'bell', 'mirror', 'phoenix', 'crane', 'swordwisp', 'ferry', 'cloud'].includes(f); },
  // 沒有新畫法的怪物用舊的小圖；MonArt.sprite 在 art-04（v43mon）
  old(id) { const d = ENEMIES[id]; return d && typeof ENEMY_SPR !== 'undefined' && ENEMY_SPR[d.spr] ? PX.fromRows(ENEMY_SPR[d.spr], d.pal) : PX.canvas(16, 16); },
  frame() { const t = typeof Explore !== 'undefined' && Explore.t ? Explore.t : 0; return Math.floor(t * 2.2) % 2; },
};

// ---------- 各種怪物的畫法（P：畫布、f：動畫格 0／1、d：怪物資料） ----------
const MON_DRAW = {
  // 鯨：巨大的身軀、背上有水柱與星斑
  whale(P, f) {
    P.t(18, 15, 23.6, 9.5 + f, 22, 16, 'a').t(18, 16, 23.6, 21 - f, 21.6, 15.6, 'a');
    P.e(11, 15.5, 10, 6.4, 'a').e(10, 18.6, 8, 2.8, 'w');
    P.l(4, 18, 10, 20.4, 'b', 0.6, true).l(5, 19.6, 9, 21, 'b', 0.6, true);
    P.t(11, 19.5, 14.5, 23, 15, 19.6, 'b');
    P.l(9, 9, 8.4, 5 - f, 'e', 0.8, true).l(8.4, 5 - f, 6.4, 3.4 - f, 'e', 0.7, true).l(8.4, 5 - f, 10.6, 3 - f, 'e', 0.7, true);
    for (const [x, y] of [[13, 11.6], [16, 13], [10, 12.6], [18, 16]]) P.d(x, y, 'e', 0.9, 0.9);
    P.d(4.4, 14.4, 'e', 1.5, 1.5).d(4.8, 14.6, 'o', 0.7, 0.7);
  },
  // 鏡主：無臉的長袍人影、背後一圈鏡輪
  mirror(P, f) {
    const s = f ? 0.6 : 0;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (f ? 0.2 : 0), x = 12 + Math.cos(a) * 9.4, y = 9.6 + Math.sin(a) * 7.6; P.t(x, y - 1.9, x - 1.5, y + 1.5, x + 1.5, y + 1.5, i % 2 ? 'b' : 'w'); P.d(x - 0.4, y - 0.2, 'e', 0.8, 0.8); }
    P.t(5.4, 23, 12, 7, 18.6, 23, 'a').t(8.6, 23, 12, 11, 15.4, 23, 'b').l(12, 12, 12, 23, 'r', 0.7);
    P.l(8.6, 13.6, 4, 16.6 + s, 'a', 2).l(15.4, 13.6, 20, 16.6 - s, 'a', 2);
    P.e(12, 7.6, 3.9, 4.1, 'h').e(12, 8, 2.7, 3, 'w').e(12, 8, 1.7, 2, 'r', true).d(11.4, 7, 'w', 0.8, 0.8);
    P.e(12, 16 + s, 2, 2, 'w').e(12, 16 + s, 1.1, 1.1, 'e', true);
  },
  // 鐘靈：一口懸空的古鐘，鐘口探出靈體，周圍聲波
  bell(P, f) {
    const s = f ? 0.8 : 0;
    P.l(3 - s, 9, 2 - s, 14, 'b', 0.6, true).l(21 + s, 9, 22 + s, 14, 'b', 0.6, true).l(0.8 - s, 7, 0.2 - s, 16, 'r', 0.5, true).l(23.2 + s, 7, 23.8 + s, 16, 'r', 0.5, true);
    P.e(12, 1.8, 1.8, 1.6, 'r').r(11, 2.6, 2, 1.6, 'r');
    P.e(12, 9, 6.6, 6, 'a').r(5.4, 9, 13.2, 7.6, 'a').r(4.4, 15.6, 15.2, 1.8, 'b');
    P.l(6, 7.4, 18, 7.4, 'r', 0.7).l(5.6, 12.4, 18.4, 12.4, 'r', 0.7);
    for (const x of [7.6, 10.4, 13.2, 16]) P.d(x, 9.4, 'h', 0.9, 0.9);
    P.d(11.2, 13.4, 'h', 1.8, 1.6);
    P.e(12, 19 + s, 3.6, 2.6, 'w').t(9, 19.6 + s, 15, 19.6 + s, 12 + (f ? 1 : -1), 23.6, 'w');
    P.d(10.4, 18.4 + s, 'e', 1.2, 1.3).d(13, 18.4 + s, 'e', 1.2, 1.3);
  },
};

// 專屬造型（沒列的用 ENEMIES[id].spr 的通用造型）
const MON_FORM = {
  jaderabbit: 'rabbit', scorpion: 'scorpion', xiacrab: 'crab',
  xiadragon: 'dragon', emberwyrm: 'dragon', deepwhale: 'whale', lanternfish: 'angler',
  guiao: 'turtle', swirljelly: 'jelly', mirrorimp: 'shard', swordwisp: 'swordwisp', cloudspirit: 'cloud',
  warhorse: 'horse', xiacrane: 'crane', luanbird: 'phoenix',
  zombieking: 'king', ferrylord: 'ferry', wuxiang: 'mirror', qianhui: 'mirror', bellsoul: 'bell',
  swordsoul: 'swordsman', yandemon: 'swordsman', skyblade: 'swordsman', shadowblade: 'swordsman',
  halberdsoul: 'general', wargeneral: 'general',
  blackfox: 'ninetail', frostfox: 'ninetail',
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  Explore.monFlying = MonArt.flying;
  // 祕境背景：暗角、地面霧氣、頂光
  const bg0 = Layers.below('Explore.bgFor', 'v25art', Explore);
  Layers.add('Explore.bgFor', 'v25art', function (id) {
    const had = !!Explore.bg[id], out = bg0.apply(this, arguments);
    if (!had && out && out.c) { try { ArtBg.polish(out.c, id); } catch (e) { Dbg.err(e); } }
    return out;
  }, Explore);
})();

const ArtBg = {};   // polish（背景的暗角）在 art-04

// ============================================================
//  頭像：24×24 的半身像（比原本放大的小人多了眉眼、髮絲、衣領）
//  LOOKS 的格式不變：skin／hair／style[]／acc／cloth／clothS／accent
// ============================================================
const Portrait = {
  pal(look) {
    const skin = look.skin || '#f6d3b3', hair = look.hair || '#2b2230', cloth = look.cloth || '#6a6a6a';
    return {
      o: PX.shade(hair, -0.55), s: skin, n: PX.shade(skin, -0.2), h: hair, c: cloth, C: look.clothS || PX.shade(cloth, -0.25),
      b: look.accent || '#c8a050', a: look.acc || PX.shade(hair, 0.3), A: PX.shade(look.acc || PX.shade(hair, 0.3), -0.3),
      e: '#1c1418', w: '#ffffff', m: '#c8605a', k: PX.shade(skin, -0.12).replace(/^#(..)(..)(..)$/, (_, r, g, b) => '#' + Math.min(255, parseInt(r, 16) + 26).toString(16).padStart(2, '0') + g + b), y: '#f8d040',
    };
  },
};
// 取代 sprites.js 的 portraitURL（參數相同）
portraitURL = function (look, scale = 6, bg = null) {
  const key = 'pt25u:' + JSON.stringify(look) + scale + bg;
  if (PX.urlCache.has(key)) return PX.urlCache.get(key);
  const src = Portrait.canvas(look), k = Math.max(1, Math.round(14 * scale / 24));
  const c = PX.canvas(24 * k, 24 * k), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(src, 0, 0, 24, 24, 0, 0, c.width, c.height);
  const url = c.toDataURL();
  PX.urlCache.set(key, url);
  return url;
};
