// ============================================================
//  v38：原本只有色塊、單字徽章或共用圖示的東西，都補上自己的點陣圖示
//  ・藥品（傷藥／回氣 6 種＋配藥 13 種）、戰鬥狀態、法寶、古玩、擺設、後悔寶物、踢館道具、
//    縮地符、迴光果種子、魄、藏寶圖、祕境寶物、沙漏之外的三粒砂與仙勺、支線的菜、古玩童的貨
//  ・介面：分頁、頂欄的季節／天氣／節日、戰法、出手順序的妖物、解鎖提示、技能鎖、外出地點
//  畫法沿用 ItemIcon（16×16、24 格座標、自動描邊與明暗）；key 都是 ICON38 裡的名字
// ============================================================
const ICON38 = {};
const I38 = {
  BASE: { o: '#1c1420', r: '#e04848', g: '#58b04a', u: '#4a8ce0', y: '#f4cc48', k: '#2e2430', z: '#fbf6ea', p: '#f08ab0', n: '#9a6438', s: '#f6d3b3', m: '#9aa2ac', f: '#f08a34' },
  has(k) { return !!ICON38[k]; },
  // [a 主色, b 副色, e 點綴, 其他字母]
  pal(p) {
    const [a, b, e, x] = p || [], sh = (c, t) => PX.shade(c, t);
    return Object.assign({}, I38.BASE, { a, A: sh(a, -0.35), b: b || sh(a, 0.3), w: sh(a, 0.6), e: e || '#ffffff' }, x || {});
  },
  canvas(k) {
    const D = ICON38[k], ck = 'ii38:' + k;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    let c;
    if (D.canvas) c = D.canvas();
    else {
      const P = new MonPix(16);
      if (typeof D.d === 'string') (ICON_T[D.d] || ICON_T.box)(P, D.v || 0); else D.d(P);
      c = P.render(I38.pal(D.p));
      if (D.fx && typeof document !== 'undefined') D.fx(c.getContext('2d'));
    }
    PX.cache.set(ck, c);
    return c;
  },
  img(k, size = 20, cls = '') {
    if (typeof document === 'undefined' || !ICON38[k] || typeof ItemIcon === 'undefined') return '';
    return `<img class="pxicon ii i38 ${cls}" src="${ItemIcon.url(k, 2)}" width="${size}" height="${size}" alt="">`;
  },
};

(function () {
  // —— 小工具 ——
  const def = (k, d, p, fx, v) => { ICON38[k] = { d, p, fx, v }; };
  const T = (n) => n;   // 直接用 ItemIcon 的現成圖形
  const glint = (pts, big, col) => (g) => { g.fillStyle = col || '#fff8c0'; for (const [x, y] of pts) { g.fillRect(x, y, 1, 1); if (big) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } };
  // 已經畫上去的像素裡，符合條件的換成另一個字母
  const recolor = (P, L, test, ns) => { const S = P.S, k = P.k; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = P.g[y * S + x]; if (q && test((x + 0.5) / k, (y + 0.5) / k, q)) P.g[y * S + x] = { L, ns: !!ns }; } return P; };
  const pill = (P, cy = 13, r = 7.5) => { P.e(12, cy, r, r, 'a'); P.d(12 - r * 0.58, cy - r * 0.62, 'w', 2.6, 2.6); return P; };
  // 紙包的藥散：a＝藥粉顏色
  const pack = (P) => {
    P.e(12, 17, 7.8, 5, 'z').r(4.2, 11.5, 15.6, 5.5, 'z');
    P.t(5, 12, 19, 12, 12, 7.5, 'z');
    P.t(8.5, 7.8, 15.5, 7.8, 12, 3, 'z').t(6.6, 7.6, 10.5, 8, 7.6, 3.2, 'z').t(13.5, 8, 17.4, 7.6, 16.4, 3.2, 'z');
    P.r(7.6, 7.4, 8.8, 1.7, 'e', true);
    P.e(12, 16, 4.6, 3.4, 'a');
    return P;
  };
  const sheet = (P) => P.r(3.2, 4.6, 17.6, 14.8, 'a');
  const vial = (P) => { P.r(8, 7, 8, 13.4, 'a'); P.e(12, 20, 4, 1.7, 'a'); P.r(8.7, 12.4, 6.6, 8.2, 'b'); P.e(12, 20.2, 3.3, 1.2, 'b'); P.r(9, 3.4, 6, 3.8, 'n'); P.d(8.6, 8.2, 'w', 1.2, 3.6); return P; };
  const cloud = (P, y, L) => { P.e(8, y, 4.8, 3.6, L).e(14.5, y - 1.2, 5.6, 4.6, L).e(12, y + 1.6, 8.6, 3, L); return P; };

  // ---------- 藥品 ----------
  def('pot:salve', (P) => { P.e(12, 16.5, 7.6, 5.4, 'a').r(4.4, 11, 15.2, 5.6, 'a'); P.r(5.4, 7.4, 13.2, 3.8, 'b'); P.r(10, 4.4, 4, 3, 'b'); P.r(8.4, 12, 7.2, 5.6, 'e'); P.d(11, 13, 'z', 2, 3.6); }, ['#eadfc4', '#8a5a30', '#d04030']);
  def('pot:pill', (P) => { P.e(7, 16.6, 5, 5, 'a'); P.e(17, 16.6, 6.6, 6.6, '.').e(17, 16.6, 5, 5, 'a'); P.e(12, 8, 6.6, 6.6, '.').e(12, 8, 5, 5, 'a'); P.d(4.8, 14, 'w', 2, 2).d(14.8, 14, 'w', 2, 2).d(9.8, 5.4, 'w', 2, 2); }, ['#f0b030']);
  def('pot:elixir', (P) => { pill(P, 12.6, 8); P.e(12.6, 13, 4.8, 4.8, 'b', true).e(12.6, 13, 3, 3, 'a', true).d(12.4, 12, 'e', 2.4, 2.4); }, ['#9a6ae0', '#e0ccff', '#fff4b0'], glint([[1, 2], [14, 1], [14, 14]], false, '#f4e8ff'));
  def('pot:qipill', (P) => { pill(P, 13, 7.5); P.e(14, 15.6, 3.6, 1.9, 'b', true).e(10.4, 16.2, 2.4, 1.5, 'b', true).e(16.6, 11.2, 1.8, 1.2, 'b', true); }, ['#4aa0e0', '#e8f6ff']);
  def('pot:qidew', (P) => { P.e(12, 20.6, 9.4, 2, 'b'); P.e(12, 14.4, 6.2, 6.2, 'a').t(6.1, 13, 17.9, 13, 12, 2.4, 'a'); P.d(8.4, 11.6, 'w', 2, 4.2); }, ['#70d0e8', '#58b04a']);
  def('pot:qielixir', (P) => { P.e(12, 16.6, 7, 5.4, 'a').r(9.4, 7, 5.2, 6, 'a'); P.r(8.2, 5.6, 7.6, 2.4, 'b'); P.r(10, 2.2, 4, 3.4, 'e'); P.d(7.8, 14, 'w', 2, 3.6); }, ['#58d0b8', '#2a8a78', '#d04040'], glint([[14, 2]], false));
  def('pot:jiedu', (P) => { pack(P); P.d(10.4, 15, 'w', 3.2, 1.5); }, ['#58b060']);
  def('pot:qingxin', (P) => { pill(P, 13, 7.5); P.e(12.6, 14.4, 3.8, 2.2, 'b', true).l(12.6, 14.4, 15.4, 12.2, 'w', 0.8, true); }, ['#a6e4b8', '#3e9a5a']);
  def('pot:dali', (P) => { pack(P); P.d(11, 14.6, 'w', 2, 2); }, ['#e8742c']);
  def('pot:longhu', (P) => { pill(P, 13, 7.6); recolor(P, 'b', (x, y) => x + 2.6 * Math.sin((y - 13) / 2.6) > 12.4); P.d(8.4, 9, 'w', 2, 2).d(14.8, 15, 'A', 2, 2); }, ['#e04838', '#f2c440']);
  def('pot:lieyang', (P) => { P.flame(12, 11, 11, 10.5, 'y', 'e'); pill(P, 15.6, 6.6); }, ['#e03a28', null, '#ff9a30', { y: '#ffe070' }]);
  def('pot:tiangang', (P) => { pill(P, 13, 7.6); P.l(12, 8.2, 12, 17.8, 'e', 1.5, true).l(7.2, 13, 16.8, 13, 'e', 1.5, true).d(11.2, 12.2, 'z', 1.5, 1.5); }, ['#f0c040', null, '#d03030'], glint([[1, 2], [14, 14]], false));
  def('pot:hushen', (P) => { pack(P); P.d(10.6, 14.4, 'w', 2.8, 1.4).d(11.4, 15.6, 'w', 1.4, 1.4); }, ['#4a7ad0']);
  def('pot:jingang', (P) => { pack(P); P.t(12, 13, 14.4, 16, 9.6, 16, 'w', true).t(9.6, 16, 14.4, 16, 12, 18.6, 'w', true); }, ['#8a9ab0']);
  def('pot:xuangui', (P) => {
    pill(P, 13, 7.8);
    const H = [[12, 9.4], [15.2, 11.2], [15.2, 14.8], [12, 16.6], [8.8, 14.8], [8.8, 11.2]];
    for (let i = 0; i < 6; i++) { const [x1, y1] = H[i], [x2, y2] = H[(i + 1) % 6]; P.l(x1, y1, x2, y2, 'b', 0.9, true); P.l(x1, y1, 12 + (x1 - 12) * 2.1, 13 + (y1 - 13) * 2.1, 'b', 0.9, true); }
  }, ['#2a7a70', '#a8ecd6']);
  def('pot:jinshen', (P) => { P.l(2.6, 3.4, 5.6, 6.4, 'e', 1.4).l(21.4, 3.4, 18.4, 6.4, 'e', 1.4).l(2.6, 22.6, 5.6, 19.6, 'e', 1.4).l(21.4, 22.6, 18.4, 19.6, 'e', 1.4); pill(P, 13, 7.2); P.e(12, 13.6, 3.2, 3.2, 'b', true).d(11.4, 12.6, 'e', 1.4, 1.4); }, ['#f4c040', '#c88a20', '#fff0a0'], glint([[14, 1], [1, 1]], false, '#fffbe0'));
  def('pot:xingshen', (P) => { pill(P, 13, 7.6); P.l(13.6, 7.6, 10.2, 13, 'e', 1.5, true).l(10.2, 13, 14, 13, 'e', 1.5, true).l(14, 13, 10.6, 18.4, 'e', 1.5, true); }, ['#ecd442', null, '#e05a20']);
  def('pot:baicao', (P) => { pill(P, 15.4, 6.8); P.l(12, 9, 12, 3.6, 'b', 1.3).e(7.8, 6.4, 3.2, 1.7, 'b').e(16.2, 6.4, 3.2, 1.7, 'b').l(8.5, 7, 11.4, 9.2, 'b', 1).l(15.5, 7, 12.6, 9.2, 'b', 1); }, ['#eef6e2', '#4aa048']);
  def('pot:taiyi', (P) => { pill(P, 11.6, 7.2); P.e(6.6, 19, 4.2, 2.6, 'z').e(12, 20, 4.8, 2.6, 'z').e(17.4, 19, 4.2, 2.6, 'z'); P.d(12.6, 12.6, 'e', 2, 2); }, ['#f2a830', null, '#fff2b0', { z: '#f4f8ff' }], glint([[1, 3], [14, 2], [15, 9]], true, '#fff8c8'));
  // v48：增加戰鬥體力上限的丹藥
  def('pot:zhuanggu', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#b8763c', null, '#fff0d0']);
  def('pot:peiyuan', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#c8503c', null, '#ffe6c8']);
  def('pot:xisui', (P) => { pill(P, 13, 7.6); P.e(10.4, 11.8, 2.1, 2.1, 'e', true).e(13.8, 11.8, 2.1, 2.1, 'e', true).t(8.4, 12.6, 15.8, 12.6, 12.1, 17, 'e', true); }, ['#e0b848', null, '#c03028'], glint([[1, 2], [14, 3]], false));
  // v48：探索時回復體力的藥
  def('pot:xingjun', (P) => { pack(P); P.d(9.6, 14.2, 'w', 1.6, 3).d(12.6, 14.2, 'w', 1.6, 3); }, ['#6a9a3c']);
  def('pot:jianbu', (P) => { pill(P, 13, 7.6); P.d(9, 11.6, 'b', 2, 4, true).d(13, 11.6, 'b', 2, 4, true).d(9, 15, 'b', 3.4, 1.4, true).d(13, 15, 'b', 3.4, 1.4, true); }, ['#7ab84a', '#f4ffe0']);
  def('pot:shenxing', (P) => { pill(P, 13, 7.6); P.l(7.4, 11, 13, 11, 'b', 1.2, true).l(9, 13.4, 16, 13.4, 'b', 1.2, true).l(7.4, 15.8, 13, 15.8, 'b', 1.2, true); }, ['#3ea08a', '#e0fff4']);
  def('pot:unk', (P) => { pill(P, 13, 7.6); P.l(9.6, 10.4, 11.4, 8.8, 'z', 1.5, true).l(11.4, 8.8, 13.8, 9.4, 'z', 1.5, true).l(13.8, 9.4, 14, 11.4, 'z', 1.5, true).l(14, 11.4, 12, 13.2, 'z', 1.5, true).d(11.4, 13.2, 'z', 1.5, 2).d(11.4, 16.4, 'z', 1.5, 1.5); }, ['#a8a090']);

  // ---------- 戰鬥狀態 ----------
  def('st:poison', (P) => { P.e(12, 15, 6.8, 6.6, 'a').t(5.6, 13.4, 18.4, 13.4, 12, 3, 'a'); P.d(8.6, 13.6, 'k', 2.4, 2.4).d(13.6, 13.6, 'k', 2.4, 2.4).d(11, 17.6, 'k', 2, 1.4); P.e(19.6, 5.6, 2.4, 2.4, 'b').e(4.8, 6.6, 1.7, 1.7, 'b'); }, ['#62c048', '#b0e890']);
  def('st:weak', (P) => { P.r(9.2, 2.4, 5.6, 10, 'a').t(3.4, 11.4, 20.6, 11.4, 12, 21.4, 'a'); P.d(10.4, 4, 'w', 1.6, 6); P.e(19.6, 4, 1.8, 2.4, 'b').e(4.4, 5, 1.5, 2, 'b'); }, ['#9a6ad0', '#8ac8f0']);
  def('st:seal', (P) => { P.r(7, 2.4, 10, 19.4, 'a'); P.l(8.4, 5.4, 15.6, 12.6, 'e', 1.6, true).l(15.6, 5.4, 8.4, 12.6, 'e', 1.6, true); P.r(9.6, 15.4, 4.8, 4, 'e', true); P.d(11, 16.6, 'a', 2, 1.6); }, ['#f0d060', null, '#d03030']);
  const star4 = (P, x, y, r, L) => P.t(x, y - r, x + r * 0.42, y, x - r * 0.42, y, L).t(x, y + r, x + r * 0.42, y, x - r * 0.42, y, L).t(x - r, y, x, y - r * 0.42, x, y + r * 0.42, L).t(x + r, y, x, y - r * 0.42, x, y + r * 0.42, L);
  def('st:stun', (P) => { P.e(12, 19, 10, 3.6, 'b').e(12, 19, 7.2, 1.8, '.'); star4(P, 6.4, 7, 5.6, 'a'); star4(P, 17.6, 9.6, 4.8, 'a'); }, ['#f4cc40', '#f0a030']);

  // ---------- 法寶、後悔寶物、踢館道具、縮地符…… ----------
  def('f38:xugeng', T('censer'), ['#c08a40', '#e8c070', '#ff7a30'], glint([[14, 2]], false));
  def('f38:wangyan', T('cup'), ['#eef2f6', '#6a94d0', '#a8d0a0'], glint([[14, 2]], false));
  def('f38:guiyun', (P) => { P.r(2.4, 18.6, 18.4, 2.6, 'b'); P.e(11, 15.4, 8.6, 4.6, 'a'); P.e(19, 14.8, 3.4, 3.8, 'a'); P.e(20.4, 11, 2.4, 2.4, 'b').e(19, 10.2, 1.2, 1.2, 'a', true); P.e(8.4, 12.2, 4.6, 1.6, 'k'); P.d(9.6, 15.6, 'b', 2.2, 1.4).d(13.4, 16.4, 'b', 2.2, 1.4).d(11.6, 17.4, 'b', 1.4, 1.2); }, ['#dce6ff', '#7a98e0', '#fff4b0'], glint([[1, 3], [14, 1]], true, '#fff4b0'));
  def('r38:pill', T('pill'), ['#a03048', '#3a1828', '#f0d070'], glint([[14, 2]], false, '#ffd0e0'));
  def('r38:glass', T('hourglass'), ['#e8c050', '#70d8f0', '#ffffff'], glint([[14, 2]], false));
  def('r38:mirror', T('mirror'), ['#c8c0e8', '#8a70c8', '#f0e8ff'], glint([[14, 2]], true, '#f4ecff'));
  def('k38:spice', T('pouch'), ['#c84030', '#f0c050', '#f6e0b0']);
  def('k38:plate', (P) => { P.e(12, 13, 10, 8, 'z'); P.e(12, 13, 7, 5.4, 'b', true).e(12, 13, 5.6, 4.2, 'z', true); P.d(11, 12, 'b', 2, 2).d(6.4, 8.6, 'b', 1.5, 1.5).d(16.8, 16.4, 'b', 1.5, 1.5); }, ['#f4f6fa', '#3a6ac8'], null);
  def('k38:tonic', T('teapot'), ['#8ab878', '#e8e0c8', '#ffffff']);
  def('warp38', (P) => { P.r(7.4, 2.4, 9.2, 19.4, 'a'); P.e(12, 11, 3.2, 3.2, 'e', true).e(12, 11, 1.8, 1.8, 'a', true).d(11.4, 10.4, 'e', 1.4, 1.4); P.l(9.4, 15.6, 14.6, 15.6, 'e', 1, true).l(12, 14, 12, 19.6, 'e', 1, true).l(9.4, 5.4, 14.6, 5.4, 'e', 1, true); }, ['#f2d36b', null, '#b02a20']);
  def('seed38', T('seed'), ['#f0c040', '#8a5a20', '#fff4a0'], glint([[1, 2], [14, 1], [13, 13]], true, '#fff4b0'));
  def('po38', T('soul'), ['#8ac4f0', '#e8f6ff', '#ffffff']);
  def('tmap38', (P) => { sheet(P); P.e(3.2, 12, 1.8, 7.4, 'b').e(20.8, 12, 1.8, 7.4, 'b'); P.d(5.6, 15.6, 'n', 1.4, 1.4).d(8.2, 14.2, 'n', 1.4, 1.4).d(10.8, 12.8, 'n', 1.4, 1.4); P.l(13.6, 7.8, 18.4, 12.6, 'e', 1.6, true).l(18.4, 7.8, 13.6, 12.6, 'e', 1.6, true); }, ['#e8d0a0', '#c8a870', '#d83030']);
  // 沙漏之外：三粒砂＋仙勺
  def('key38:k1', vial, ['#e4f2fa', '#e8a040'], glint([[13, 3]], false));
  def('key38:k2', vial, ['#e4f2fa', '#e8ecf4'], glint([[13, 3]], false));
  def('key38:k3', vial, ['#e4f2fa', '#7ac8f0'], glint([[13, 3]], false));
  def('key38:k4', T('ladle'), ['#f0c850', '#fff0b0', '#ffffff'], glint([[1, 2], [14, 1]], true, '#fff8c8'));
  // 祕境寶物（劇情旗標）
  def('sec:mapMech', (P) => { sheet(P); P.e(12, 12, 4.4, 4.4, 'z', true).e(12, 12, 2.4, 2.4, 'a', true); P.d(11.2, 5.8, 'z', 1.5, 1.5).d(11.2, 16.8, 'z', 1.5, 1.5).d(5.8, 11.2, 'z', 1.5, 1.5).d(16.8, 11.2, 'z', 1.5, 1.5); }, ['#4a78c0']);
  def('sec:mapSword', (P) => { sheet(P); P.t(13, 19.6, 21, 19.6, 21, 11, '.'); P.l(6.6, 16.4, 15, 8, 'k', 1.3, true).l(6, 12.8, 9.6, 16.4, 'k', 1, true); }, ['#c8b898']);
  def('sec:mapStar', (P) => { sheet(P); P.l(6.4, 15, 10, 9.6, 'z', 0.7, true).l(10, 9.6, 15, 12.4, 'z', 0.7, true).l(15, 12.4, 17.6, 7.4, 'z', 0.7, true); P.d(5.6, 14.4, 'y', 1.6, 1.6).d(9.4, 8.8, 'y', 1.6, 1.6).d(14.4, 11.6, 'y', 1.6, 1.6).d(17, 6.6, 'y', 1.6, 1.6); }, ['#2a3a78']);
  def('sec:mapHulao', (P) => { sheet(P); P.r(7.6, 9, 8.8, 7.4, 'n', true); P.d(10.6, 12, 'k', 2.8, 4.4); P.l(6.6, 8.6, 17.4, 8.6, 'e', 1.4, true); }, ['#e0c890', null, '#c03028']);
  def('sec:mapIsle', (P) => { sheet(P); P.l(5, 15.6, 7.6, 14, 'u', 1, true).l(7.6, 14, 10, 15.6, 'u', 1, true).l(10, 15.6, 12.6, 14, 'u', 1, true); P.e(15.4, 10, 3.6, 2.2, 'g', true); P.d(14.6, 7, 'n', 1.4, 2); }, ['#d8bc88']);
  def('sec:mechCore', (P) => { P.r(10.4, 1.6, 3.2, 4, 'a').r(10.4, 18.4, 3.2, 4, 'a').r(1.6, 10.4, 4, 3.2, 'a').r(18.4, 10.4, 4, 3.2, 'a'); P.l(5, 5, 19, 19, 'a', 3).l(19, 5, 5, 19, 'a', 3); P.e(12, 12, 7.4, 7.4, 'a'); P.e(12, 12, 3.8, 3.8, 'e', true).d(11, 11, 'z', 1.5, 1.5); }, ['#b88a48', null, '#5ae0f0'], glint([[14, 2]], false));
  def('sec:swordRelic', T('broken'), ['#c8d0dc', '#8a6a48', '#e0e8f0']);
  def('sec:starStone', T('crystal'), ['#8ab0f0', '#e0ecff', '#fff4a0'], glint([[1, 3], [14, 2], [13, 13]], true, '#ffffff'));
  def('sec:halberd', T('halberd'), ['#d8dce4', '#c03030', '#f0c040'], glint([[14, 2]], false));

  // ---------- 古玩（29 件） ----------
  const CUR = {
    oldcoin: ['coin', '#b89a50', '#6a6a30', '#d8c070'], sword: ['broken', '#a88a70', '#6a4028', '#c05030'], jadepend: ['pendant', '#6ad0a0', '#d04040', '#e8fff0'],
    statue: ['statue', '#aaa69e', '#7a766e', '#d8c070'], bronze: ['mirror', '#c09048', '#6aa088', '#f0e0b0'], inkstone: ['inkstone', '#4a4e5a', '#24242e', '#8a9aa8'],
    hairpin: ['hairpin', '#f0c050', '#e05050', '#70c0ff'], scrollart: ['scroll', '#efe2c0', '#8a4a2a', '#c03030'], vase: ['vase', '#f4f6fa', '#3a6ac8', '#3a6ac8'],
    foxjade: ['tail', '#f2f6ea', '#e08a40', '#d04040'], pearl: ['orb', '#e8eeff', '#c0a050', '#ffffff'], crystal: ['crystal', '#c8a8ff', '#8a6ad8', '#ffffff'],
    meteor: ['ore', '#5a5e70', '#9aa0c0', '#ff8a40'], tiger: ['tally', '#c0a040', '#7a6020', '#e8d080'], luban: ['lock', '#c89a5a', '#8a5a30', '#e8c890'],
    chessjade: ['gostone', '#eef4ea', '#2a2a30', '#9ad0b0'], windchime: ['bell', '#7aa88a', '#c0a050', '#e0f0e0'], lacquer: ['box', '#b02a2a', '#1c1c22', '#e8b840'],
    swordtassel: ['cord', '#d04040', '#e8b840', '#f6e0a0'], oldmenu: ['paper', '#e8d6a0', '#a03030', '#7a5a30'], foxmask: ['mask', '#f6f2ea', '#d04040', '#f0c040'],
    sundial: ['dial', '#b0a890', '#5a5040', '#e8dcc0'], tideshell: ['shell', '#f8d8c8', '#e09a8a', '#ffffff'], herbgourd: ['gourd', '#d8a040', '#c04040', '#6ab060'],
    inkpaint: ['picture', '#f2ead8', '#2a2a30', '#e090a0'], mechbird: ['bird', '#c08a50', '#8a5a30', '#5ad0ff'], soulbell: ['bell', '#7a5aa8', '#c0a050', '#c080ff'],
    starplate: ['disc', '#b88a40', '#3a3a70', '#fff0a0'], coral: ['coral', '#e04a4a', '#f08a80', '#ffd0c8'],
  };
  for (const k in CUR) { const [f, a, b, e] = CUR[k]; def('c38:' + k, f, [a, b, e], ['pearl', 'crystal', 'meteor', 'soulbell', 'starplate'].includes(k) ? glint([[14, 2]], false) : null); }

  // ---------- 客棧擺設（16 樣） ----------
  // 直式招牌：木框、底板、三個字
  const vsign = (P, L) => { P.r(6.4, 1.6, 11.2, 20.8, 'a'); P.r(8.2, 3.4, 7.6, 17.2, 'b'); for (const y of [4.6, 10.2, 15.8]) P.d(9.4, y, L, 5, 1).d(11.2, y + 1, L, 1.4, 2.6).d(9.4, y + 3.4, L, 5, 1); return P; };
  def('dec:sign', (P) => { vsign(P, 'z'); }, ['#a86c3c', '#5a3418', null, { z: '#f4e4c0' }]);
  def('dec:goldsign', (P) => { vsign(P, 'y'); P.d(4.4, 18, 'e', 1.6, 4).d(18, 18, 'e', 1.6, 4); }, ['#e8b840', '#1e1a24', '#d03030', { y: '#f8d860' }], glint([[1, 3], [14, 2]], true, '#fff8c8'));
  def('dec:plant', (P) => { P.r(6.4, 16.4, 11.2, 5.4, 'b'); P.r(5.4, 15.6, 13.2, 1.8, 'b'); P.l(12, 16, 10.4, 10.4, 'n', 1.8).l(10.6, 11.6, 15.6, 9, 'n', 1.2); P.e(9, 8.6, 5.4, 3.4, 'a').e(16.4, 7.4, 4.6, 3, 'a').e(12.4, 5, 4, 2.6, 'a'); }, ['#4a9a4a', '#5a6a8a']);
  def('dec:lantern', T('lantern'), ['#e04030', '#f0c040', '#fff0a0']);
  def('dec:stonelamp', (P) => { P.d(10.6, 1.6, 'a', 2.8, 2); P.t(4.6, 8.6, 19.4, 8.6, 12, 3.4, 'a'); P.r(7.6, 8.6, 8.8, 5.6, 'a'); P.d(9.8, 9.8, 'e', 4.4, 3.2); P.r(10.4, 14.2, 3.2, 4.6, 'a'); P.r(7.4, 18.6, 9.2, 3.2, 'a'); }, ['#a8a49a', null, '#ffc850']);
  def('dec:stonelion', (P) => { P.e(12, 17.4, 7.4, 4.8, 'a'); P.e(12, 9.6, 7.4, 6.8, 'b'); P.e(12, 10.4, 4.8, 4.6, 'a'); P.d(9.6, 9, 'k', 1.6, 1.6).d(13, 9, 'k', 1.6, 1.6).d(10.8, 12.2, 'k', 2.4, 1.2); P.e(17.4, 20.4, 2.6, 1.8, 'b'); P.r(4.6, 21, 14.8, 1.6, 'b'); }, ['#b4b0a6', '#8a8478']);
  def('dec:painting', (P) => { P.r(5.6, 3, 12.8, 18, 'z'); P.r(4, 2, 16, 1.8, 'n').r(4, 20.4, 16, 1.8, 'n'); P.t(6.6, 17.4, 10.6, 8.4, 14.6, 17.4, 'a', true).t(11, 17.4, 14.6, 11, 17.6, 17.4, 'b', true); P.d(14.6, 6, 'e', 2, 2); }, ['#4a7a6a', '#6a9ac0', '#d04040']);
  def('dec:screen', (P) => { P.r(2.6, 4, 5.6, 16, 'a').r(9.2, 4, 5.6, 16, 'a').r(15.8, 4, 5.6, 16, 'a'); P.r(3.6, 5.4, 3.6, 13, 'z', true).r(10.2, 5.4, 3.6, 13, 'z', true).r(16.8, 5.4, 3.6, 13, 'z', true); P.d(4.4, 8, 'e', 1.6, 1.6).d(11, 12, 'e', 1.6, 1.6).d(17.6, 9, 'e', 1.6, 1.6).d(11.4, 7, 'g', 1.4, 1.4).d(4.6, 14, 'g', 1.4, 1.4); }, ['#8a3a2a', null, '#f08ab0']);
  def('dec:study', (P) => { P.r(2.6, 13.6, 18.8, 3, 'a'); P.r(4, 16.4, 2.4, 5.4, 'A').r(17.6, 16.4, 2.4, 5.4, 'A'); P.r(4.6, 7.4, 3.4, 6.2, 'e').r(8, 8.6, 3, 5, 'g').r(11, 6.6, 3.2, 7, 'u'); P.r(15, 10, 6, 3.6, 'b'); P.d(15.8, 10.6, 'k', 1, 1).d(17.6, 10.6, 'k', 1, 1).d(19.4, 10.6, 'k', 1, 1); }, ['#8a5a30', '#c89a5a', '#c04040']);
  def('dec:shrine', (P) => { P.t(2.4, 8.4, 21.6, 8.4, 12, 2.4, 'b'); P.r(4.6, 8.4, 14.8, 12.6, 'a'); P.r(7.6, 10.4, 8.8, 8.6, 'k'); P.e(12, 15, 2.6, 3.6, 'y'); P.d(11.2, 11.4, 'y', 1.6, 1.6); P.r(3.4, 20.4, 17.2, 2, 'b'); }, ['#7a3a22', '#c03028']);
  def('dec:storyteller', (P) => { P.r(2.4, 12.6, 19.2, 3.4, 'a'); P.r(4, 15.6, 2.6, 6.2, 'A').r(17.4, 15.6, 2.6, 6.2, 'A'); P.r(5, 9.6, 4.6, 3, 'b'); P.t(12, 12.4, 13, 5, 21.4, 7.6, 'z').t(12, 12.4, 21.4, 7.6, 20, 12, 'z'); P.l(12, 12.4, 17, 6.4, 'n', 0.6, true).l(12, 12.4, 20.6, 9.6, 'n', 0.6, true); }, ['#a0603a', '#5a3018']);
  def('dec:vip', (P) => { P.r(3, 3, 18, 2.4, 'b'); P.r(3.6, 5.4, 16.8, 16.4, 'k'); P.t(3.6, 5.4, 11, 5.4, 3.6, 18, 'a').t(13, 5.4, 20.4, 5.4, 20.4, 18, 'a'); P.e(12, 16.6, 4, 1.6, 'n'); P.r(11.2, 17.4, 1.6, 4, 'n'); P.d(11, 9, 'y', 2, 2.4); }, ['#c03040', '#e8b840']);
  def('dec:rockery', (P) => { P.e(12, 20.4, 10, 2.6, 'u'); P.e(8.4, 13, 4.6, 7.4, 'a').e(15.4, 14.6, 4.4, 5.8, 'a').e(11.4, 6.6, 3.2, 3.4, 'a'); P.d(7.4, 11, 'k', 2, 2).d(15, 13.6, 'k', 1.6, 2).d(9.4, 16, 'k', 1.4, 1.4); P.e(19.4, 7.6, 2.6, 2, 'g').l(19, 9, 18.4, 13, 'n', 0.9); }, ['#9aa0a8', null, '#ffffff', { u: '#6ab0e0' }]);
  def('dec:lift', (P) => { P.e(12, 3, 3, 2.2, 'm'); P.l(12, 4, 12, 9.6, 'n', 1); P.l(12, 9.4, 6.2, 12.4, 'n', 0.8, true).l(12, 9.4, 17.8, 12.4, 'n', 0.8, true); P.r(5.4, 12, 13.2, 8.8, 'a'); P.l(5.4, 15, 18.6, 15, 'b', 0.8, true).l(5.4, 17.8, 18.6, 17.8, 'b', 0.8, true).l(9.6, 12, 9.6, 20.8, 'b', 0.8, true).l(14.4, 12, 14.4, 20.8, 'b', 0.8, true); }, ['#d0a060', '#8a5a30']);
  def('dec:stage', (P) => { P.t(1.4, 8, 22.6, 8, 12, 2.4, 'b'); P.r(3.6, 8, 2.4, 12, 'b').r(18, 8, 2.4, 12, 'b'); P.r(6, 8.6, 12, 4, 'a').t(6, 12.4, 9.6, 12.4, 6, 18, 'a').t(14.4, 12.4, 18, 12.4, 18, 18, 'a'); P.r(1.8, 19.6, 20.4, 2.6, 'n'); }, ['#d04040', '#7a2a1a']);
  def('dec:hotspring', (P) => { P.e(12, 16.4, 9.4, 4.6, 'u'); P.e(3.4, 15, 2.6, 2.4, 'm').e(20.6, 15.8, 2.6, 2.4, 'm').e(12, 20.6, 3.2, 1.8, 'm'); P.d(8, 14.6, 'w', 2.6, 1).d(13, 16.4, 'w', 3, 1); }, ['#6ab8e0', null, '#ffffff', { u: '#70c4e8', w: '#d8f2ff' }],
    (g) => { g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y] of [[5, 1], [4, 2], [5, 3], [4, 4], [5, 5], [8, 0], [9, 1], [8, 2], [9, 3], [8, 4], [9, 5], [11, 2], [12, 3], [11, 4], [12, 5]]) g.fillRect(x, y, 1, 1); });

  // ---------- 介面：分頁、戰法、解鎖、技能鎖 ----------
  def('tab:menu', (P) => { P.l(13.6, 2.4, 20.4, 10.4, 'n', 1.2).l(16, 2, 21.8, 9.4, 'n', 1.2); P.e(12, 12.4, 8.2, 4.2, 'z'); P.e(12, 14.6, 9.4, 6.4, 'a'); P.r(0, 0, 24, 13.4, '.'); P.e(12, 12.6, 8.4, 3.6, 'z'); P.l(13.6, 2.4, 18, 7.6, 'n', 1.2).l(16, 2, 19.6, 6.6, 'n', 1.2); P.r(9, 19.6, 6, 2.2, 'a'); P.d(8, 15.4, 'e', 8, 1.2); }, ['#c84838', null, '#f0c040']);
  def('tab:market', T('basket'), ['#c8964a', '#e04848', '#58b04a']);
  def('tab:staff', T('people'), ['#4a7ac8', '#e8c8a0', '#c04040']);
  def('tab:farm', T('sprout'), ['#58b04a', '#9a6438', '#a8e070']);
  def('tab:explore', (P) => { P.t(0.8, 20.6, 9, 5.6, 17.2, 20.6, 'a').t(8.4, 20.6, 16.4, 8.6, 23.4, 20.6, 'b'); P.t(7.2, 8.8, 9, 5.6, 10.8, 8.8, 'z', true); P.t(15, 11.2, 16.4, 8.6, 17.8, 11.2, 'z', true); P.d(18.4, 2.6, 'y', 3, 3); }, ['#5a9a5a', '#4a7aa8']);
  def('tab:research', T('stove'), ['#b8603a', '#5a3020', '#ffb030']);
  def('tab:inn', T('house'), ['#c04030', '#e8d8b8', '#f0c040']);
  def('tab:story', T('book'), ['#6a4ab0', '#f0e0c0', '#f0c040']);
  def('tac:balanced', (P) => { P.e(12, 12, 9.2, 9.2, 'z'); recolor(P, 'k', (x, y) => { const up = (x - 12) ** 2 + (y - 7.4) ** 2 < 4.6 ** 2, dn = (x - 12) ** 2 + (y - 16.6) ** 2 < 4.6 ** 2; return dn || (x > 12 && !up); }, true); P.e(12, 7.4, 1.6, 1.6, 'k', true).e(12, 16.6, 1.6, 1.6, 'z', true); }, ['#e8e0d0'], null);
  def('tac:assault', T('swords'), ['#e8eef6', '#e0a030', '#e04020', { A: '#7a3020' }]);
  def('tac:guard', T('shield'), ['#4a7ac0', '#e8b840', '#ffffff']);
  def('tac:break', T('bolt'), ['#f0d040', '#e07020', '#ffffff']);
  def('ul:main', T('scroll'), ['#e8d6a8', '#b02a20', '#f0c040']);
  def('ul:side', T('tome'), ['#4a7ac8', '#f0e0c0', '#f0c040']);
  def('ul:map', T('map'), ['#d8c090', '#6a4aa0', '#d03030']);
  def('ul:new', T('sparkle'), ['#f4cc48', '#fff4b0', '#ffffff']);
  def('ui:lock', T('lock'), ['#a0a4ac', '#6a6e78', '#e8b840']);

  // ---------- 頂欄：季節、天氣、節日 ----------
  def('ss:0', (P) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.e(12 + 5.6 * Math.cos(a), 12 + 5.6 * Math.sin(a), 3.8, 3.8, 'a'); } P.e(12, 12, 2.6, 2.6, 'b', true); P.d(11.4, 11.4, 'e', 1.4, 1.4); }, ['#f4a0c0', '#f0d050', '#e05a80']);
  def('ss:1', (P) => { P.e(12, 19.4, 10, 3, 'b'); P.e(12, 10.4, 3.2, 6.6, 'a').e(7, 13, 3.2, 4.8, 'a').e(17, 13, 3.2, 4.8, 'a'); P.d(11.4, 6.4, 'w', 1.4, 3); }, ['#f590b0', '#4aa050']);
  def('ss:2', (P) => { P.t(12, 1.6, 7.4, 12, 16.6, 12, 'a').t(2.4, 7.4, 12, 12.4, 8, 17.4, 'a').t(21.6, 7.4, 12, 12.4, 16, 17.4, 'a').t(12, 8.4, 6.4, 17, 17.6, 17, 'a'); P.l(12, 14, 12, 22.4, 'b', 1.3); P.l(12, 5, 12, 15, 'A', 0.6, true); }, ['#e8602c', '#8a4a20']);
  def('ss:3', (P) => { P.l(12, 2, 12, 22, 'a', 1.6).l(3.4, 7, 20.6, 17, 'a', 1.6).l(3.4, 17, 20.6, 7, 'a', 1.6); P.l(9.6, 3.4, 12, 5.6, 'a', 1.2).l(14.4, 3.4, 12, 5.6, 'a', 1.2).l(9.6, 20.6, 12, 18.4, 'a', 1.2).l(14.4, 20.6, 12, 18.4, 'a', 1.2); P.e(12, 12, 2.2, 2.2, 'w'); }, ['#a8d4ff']);
  def('wx:sunny', T('sun'), ['#f4b830', '#ffe070', '#ffffff']);
  def('wx:cloudy', (P) => { cloud(P, 11.6, 'a'); P.d(7, 9, 'w', 3, 1.4); }, ['#b8c0cc']);
  def('wx:rain', (P) => { cloud(P, 8.6, 'a'); P.l(7, 15.4, 5.6, 19.6, 'b', 1.3).l(12.4, 15.4, 11, 19.6, 'b', 1.3).l(17.6, 15.4, 16.2, 19.6, 'b', 1.3).l(9.8, 19.6, 8.8, 22.4, 'b', 1.2).l(15, 19.6, 14, 22.4, 'b', 1.2); }, ['#a0acbc', '#4a8ce0']);
  def('wx:snow', (P) => { cloud(P, 8.6, 'a'); P.d(5.6, 16.4, 'z', 1.6, 1.6).d(11.4, 15.4, 'z', 1.6, 1.6).d(17, 16.6, 'z', 1.6, 1.6).d(8.4, 20.4, 'z', 1.6, 1.6).d(14.2, 20, 'z', 1.6, 1.6); }, ['#c4ccd8', null, null, { z: '#ffffff' }]);
  def('fest:1-5', T('lantern'), ['#e83a2a', '#f0c040', '#fff0a0']);
  def('fest:3-3', (P) => { P.t(12, 2, 4, 10, 20, 10, 'a').t(4, 10, 20, 10, 12, 17.4, 'a'); P.l(12, 2.6, 12, 16.6, 'b', 0.7, true).l(4.6, 10, 19.4, 10, 'b', 0.7, true); P.l(12, 17.4, 13.6, 20, 'e', 1).l(13.6, 20, 12, 22.6, 'e', 1); P.d(14, 19.4, 'e', 1.6, 1.4); }, ['#5ab0e0', '#e8f4ff', '#e04848']);
  def('fest:5-5', (P) => { P.t(12, 2.6, 2.8, 20.6, 21.2, 20.6, 'a'); P.l(12, 2.6, 8.6, 20.6, 'b', 0.8, true).l(12, 2.6, 15.6, 20.6, 'b', 0.8, true); P.l(5.4, 15, 18.6, 15, 'e', 1.4, true); }, ['#5aa048', '#3a7a30', '#e8d6a0']);
  def('fest:7-7', (P) => { P.e(12, 20.4, 10.4, 6.6, 'a').e(12, 21.4, 7.4, 4.2, '.').r(0, 20.4, 24, 4, '.'); star4(P, 5.6, 6, 4.4, 'b'); star4(P, 18.4, 6, 4.4, 'e'); P.d(11, 10, 'z', 2, 2); }, ['#c8a0e0', '#f590b0', '#80b8f0']);
  def('fest:8-10', (P) => { P.e(12, 12.4, 9.6, 9.4, 'a'); P.e(12, 12.4, 6.6, 6.4, 'b', true); P.e(12, 12.4, 3.4, 3.2, 'a', true); P.d(11, 11.4, 'A', 2, 2); }, ['#d8984a', '#ecbc6c']);
  def('fest:9-9', (P) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; P.l(12, 12, 12 + 8.6 * Math.cos(a), 12 + 8.6 * Math.sin(a), 'a', 2.6); } P.e(12, 12, 3.2, 3.2, 'b'); }, ['#f4c430', '#e07a20']);
  def('fest:12-8', (P) => { P.e(12, 13.4, 9.6, 7.4, 'b'); P.r(0, 0, 24, 12.6, '.'); P.e(12, 12.6, 9, 2.8, 'a'); P.d(8.6, 11.6, 'e', 1.6, 1.6).d(13, 12.4, 'e', 1.6, 1.6).d(15.6, 11.2, 'n', 1.6, 1.6).d(10.6, 13, 'y', 1.4, 1.4); P.r(9, 20, 6, 2, 'b'); P.l(8, 3, 7.4, 8, 'z', 1, true).l(13, 2, 12.4, 8, 'z', 1, true); }, ['#ead8b4', '#c04a3a', '#8a2a2a']);

  // ---------- 古玩童的貨、外出地點 ----------
  def('kid:rare', T('basket'), ['#b8884a', '#d04848', '#f0c040']);
  def('kid:tool', T('tools'), ['#a0a8b4', '#9a6438', '#f0c040']);
  def('kid:weapon3', T('sword'), ['#7fd0b0', '#d8b060', '#ff5a5a'], null, 1);
  def('kid:weapon4', T('sword'), ['#c0a0f4', '#f2d070', '#5ad0ff'], glint([[14, 2]], false), 1);
  def('kid:trinket', T('pendant'), ['#6ad0a0', '#e8b840', '#ffffff']);
  def('kid:recipe', T('tome'), ['#a03a2a', '#f0e0c0', '#f0c040']);
  // 夜裡的祕境
  def('ar:market', T('cart'), ['#c08a50', '#e04848', '#f0c040']);
  def('ar:river', T('wave'), ['#4a9ae0', '#c8ecff', '#ffffff']);
  def('ar:quarry', T('ore'), ['#9a9488', '#c8c0b0', '#f0c040']);
  def('ar:tomb', (P) => { P.e(12, 7.6, 5.6, 3.8, 'a').r(6.4, 7.6, 11.2, 12, 'a'); P.r(3.4, 19, 17.2, 3, 'b'); P.l(9.6, 10.6, 14.4, 10.6, 'k', 0.9, true).l(12, 9, 12, 16, 'k', 0.9, true); P.e(4.4, 17.4, 2, 1.6, 'g').e(19.6, 17.6, 2, 1.4, 'g'); }, ['#9a9aa4', '#6a6a72']);
  def('ar:fox', T('fox'), ['#f0a050', '#fff4e0', '#e04848']);
  def('ar:mech', T('gear'), ['#b88a48', '#6a5030', '#5ad0ff']);
  def('ar:sword', T('swords'), ['#c8d0dc', '#8a6a48', '#6ad0ff']);
  def('ar:star', T('star8'), ['#f4cc48', '#fff4b0', '#ffffff'], glint([[1, 2], [14, 13]], false));
  def('ar:hulao', T('tower'), ['#a87a50', '#c03028', '#f0c040']);
  def('ar:xia', T('island'), ['#f0a0b0', '#58b04a', '#fff0a0']);
  def('ar:guixu', T('swirl'), ['#2a5aa8', '#7ac0f0', '#ffffff']);
  def('ar:jing', T('mirror'), ['#c8d4e8', '#6a7ab0', '#ffffff'], glint([[14, 2]], false));
  // 白天的採集地
  def('lc:bamboo', (P) => { for (const [x, h] of [[6, 2], [12, 4.4], [17.6, 1.6]]) { P.r(x - 1.6, h, 3.2, 21 - h, 'a'); for (let y = h + 4; y < 20; y += 5) P.r(x - 2, y, 4, 1, 'A'); } P.e(9.4, 6, 2.6, 1.2, 'b').e(15, 9, 2.6, 1.2, 'b').e(20.6, 5, 2.4, 1.1, 'b'); }, ['#6ab04a', '#3e8a3a']);
  def('lc:creek', (P) => { P.r(1.6, 3, 20.8, 18.4, 'g'); P.l(9, 2, 11, 8, 'a', 4.6).l(11, 8, 14.4, 13.6, 'a', 4.6).l(14.4, 13.6, 12.6, 21.8, 'a', 4.6); P.e(5, 16.6, 2.6, 2, 'm').e(19, 6, 2.4, 1.8, 'm').e(19.4, 18.6, 2, 1.6, 'm'); P.d(10, 6, 'w', 1.4, 1.4).d(13.4, 12.6, 'w', 1.4, 1.4).d(12.6, 18.6, 'w', 1.4, 1.4); }, ['#5ab8e8', null, null, { g: '#6aa850', m: '#9aa0a0' }]);
  def('lc:mist', T('fog'), ['#b8c4cc', '#e0e8ee', '#ffffff']);
  def('lc:fire', T('volcano'), ['#8a5a48', '#ff7a30', '#ffe070']);
  def('lc:snow', (P) => { P.t(0.8, 20.6, 9, 4.6, 17.2, 20.6, 'a').t(8.4, 20.6, 16.4, 7.6, 23.4, 20.6, 'a'); P.t(6.4, 9.4, 9, 4.6, 11.6, 9.4, 'z').t(14.4, 11.4, 16.4, 7.6, 18.4, 11.4, 'z'); P.d(3, 4, 'z', 1.4, 1.4).d(20, 3, 'z', 1.4, 1.4); }, ['#7a8ab0', null, null, { z: '#ffffff' }]);
  def('lc:cave', (P) => { P.e(12, 14, 10.4, 9.6, 'a'); P.r(0, 20.6, 24, 4, '.'); P.e(12, 16.4, 5, 6.4, 'k'); P.r(6, 20.6, 12, 2, '.'); P.d(5, 9, 'b', 2, 2).d(17, 7.6, 'b', 2, 2); P.d(11, 17, 'e', 2, 2); }, ['#8a7a68', '#a89a88', '#7ae0f0']);
  def('lc:north', T('flag'), ['#c03028', '#8a6438', '#f0c040']);
  def('lc:isle', T('island'), ['#e8d090', '#58b04a', '#4a8ce0']);
  def('lc:xia', T('peach'), ['#f8a8b8', '#58b04a', '#ffffff']);
  // 支線的「請吃一道菜」：照菜名猜盤子的樣子、照第一樣食材上色
  const QD_COL = { tofu: '#f4efe0', rice: '#f6f2e8', wine: '#f0dca0', tea: '#a8c868', fish: '#d0d8e0', pork: '#e8a090', chicken: '#f0d0a0', veg: '#78c050', mushroom: '#a87a50', egg: '#f8d860', peach: '#f8a8b0', osmanthus: '#f0c040', honey: '#f0b040', lotus: '#f0c0c8', shrimp: '#f08a60', duck: '#c87a48', beef: '#a8503a', lamb: '#c8806a', crab: '#e8603a', redbean: '#a04040', dates: '#b03a2a', ginseng: '#e8c890', bamboo: '#d8d890', flour: '#f4ecd8', glutinous: '#f8f4ec', sugar: '#fff0f0' };
  I38.qdCat = (name) => /粥|羹|湯/.test(name) ? '湯羹' : /酒|茶|飲/.test(name) ? '茶酒' : /飯|麵/.test(name) ? '飯麵' : /糕|餅|團|包|餃|酥|點/.test(name) ? '點心' : /燉|蒸|煲/.test(name) ? '蒸燉' : /烤|燒|串/.test(name) ? '燒烤' : /甜|蜜|糖/.test(name) ? '甜品' : '炒菜';
  I38.qd = (key) => {
    if (typeof QUEST_DISHES === 'undefined' || !QUEST_DISHES[key]) return null;
    const k = 'qd:' + key;
    if (!ICON38[k]) {
      const d = QUEST_DISHES[key], cat = I38.qdCat(d.name), first = Object.keys(d.ing || {})[0];
      ICON38[k] = { canvas: () => {
        const col = QD_COL[first] || ['#e8a060', '#d0c060', '#a0c060', '#e07a7a'][d.name.length % 4];
        return PX.fromRows(DISH_ROWS[cat] || DISH_ROWS['炒菜'], { f: col, F: PX.shade(col, -0.25), o: cat === '燒烤' ? '#6a4020' : '#3a2418', b: cat === '湯羹' ? '#5a7ab0' : cat === '蒸燉' ? '#8a4a2a' : '#a0603a', w: '#f8f4ec', s: '#c8d0d8', y: '#f0c040' });
      } };
    }
    return k;
  };

  // 接上 ItemIcon：ICON38 裡有的 key 用這裡的畫法
  if (typeof ItemIcon !== 'undefined') {
    const c0 = ItemIcon.canvas;
    ItemIcon.canvas = function (key) { return ICON38[key] ? I38.canvas(key) : c0.apply(this, arguments); };
  }
})();

// ---------- 接到畫面上 ----------
if (typeof window !== 'undefined') window.addEventListener('load', function () {
  if (typeof document === 'undefined' || typeof ItemIcon === 'undefined') return;
  const H = (k, s, c) => I38.img(k, s, c);
  const frag = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
  const EMO = /^[\u{1F000}-\u{1FFFF}☀-➿⬀-⯿️‍]+\s*/u;
  // 拿掉開頭的表情符號（還是文字，或已經被換成 img.emo）
  const dropLead = (el) => {
    const n = el.firstChild; if (!n) return;
    if (n.nodeType === 1 && n.matches('img.emo')) { n.remove(); const t = el.firstChild; if (t && t.nodeType === 3) t.nodeValue = t.nodeValue.replace(/^\s+/, ''); }
    else if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(EMO, '');
  };
  const pre = (el, html) => { if (html) el.insertBefore(frag(html), el.firstChild); };
  const txt = (el) => (el.textContent || '').trim();
  const altOf = (el) => { const i = el.querySelector('img.emo'); return (i && i.alt) || txt(el); };
  const by = (obj, f) => { const m = {}; for (const k in obj) m[f(obj[k], k)] = k; return m; };

  // —— 藥品 ——
  const potKey = (k) => ICON38['pot:' + k] ? 'pot:' + k : 'pot:unk';
  if (typeof UI !== 'undefined' && UI.potionIcon) {
    const pi0 = UI.potionIcon;
    UI.potionIcon = function (k) { return H(potKey(k), 24, 'pot38') || pi0.apply(this, arguments); };
  }
  const PNAME = () => (I38._pn = I38._pn || by(POTIONS, (p) => p.name));
  const potRe = () => (I38._pr = I38._pr || new RegExp(`(${Object.keys(PNAME()).sort((a, b) => b.length - a.length).join('|')})(?=×)`, 'g'));
  const potText = (el) => { el.innerHTML = el.innerHTML.replace(potRe(), (m) => H(potKey(PNAME()[m]), 16, 'in38') + m); };

  // —— 戰鬥狀態 ——
  if (typeof Brew !== 'undefined' && Brew.stLine && typeof BREW_STATUS !== 'undefined') {
    const sl0 = Brew.stLine;
    Brew.stLine = function () {
      let h = sl0.apply(this, arguments);
      if (h) for (const k in BREW_STATUS) h = h.split(` ${BREW_STATUS[k].name}（`).join(` ${H('st:' + k, 16, 'in38')}${BREW_STATUS[k].name}（`);
      return h;
    };
  }

  // —— 出手順序：妖物換成小圖 ——
  if (typeof Explore !== 'undefined' && Explore.orderHTML) {
    const oh0 = Explore.orderHTML;
    Explore.orderHTML = function (b) {
      const h = oh0.apply(this, arguments);
      if (!h || !b || !b.order || typeof Bestiary === 'undefined' || !Bestiary.sprite) return h;
      const foes = b.order.filter((u) => !u.id);
      let i = 0;
      return h.replace(/(<span class="eo foe[^>]*>)([^<]*)(<\/span>)/g, (m, a, t, c) => {
        const u = foes[i++], x = u && u.x, id = x && (x.id || (x.d && x.d.id));
        if (!id || !ENEMIES[id]) return m;
        try { return `${a}<img class="eo38" src="${Bestiary.sprite(id, 1)}" alt="${t}">${c}`; } catch (e) { return m; }
      });
    };
  }

  // —— 得到東西時跳出的大圖 ——
  if (typeof Fanfare !== 'undefined' && Fanfare.show) {
    const s0 = Fanfare.show;
    const big = (o) => {
      if (!o || !o.name || (typeof o.icon === 'string' && o.icon.charAt(0) === '<')) return null;
      if (typeof FABAO !== 'undefined') for (const k in FABAO) if (FABAO[k].name === o.name) return H('f38:' + k, 56, 'ff38');
      if (typeof RELICS !== 'undefined') for (const k in RELICS) if (RELICS[k].name === o.name) return H('r38:' + k, 56, 'ff38');
      if (o.kind === 'gear') {
        if (typeof WEAPONS !== 'undefined') for (const k in WEAPONS) if (WEAPONS[k].name === o.name) return ItemIcon.img('w:' + k, 56, 'ff38');
        if (typeof TRINKETS !== 'undefined') for (const k in TRINKETS) if (TRINKETS[k].name === o.name) return ItemIcon.img('t:' + k, 56, 'ff38');
      }
      return null;
    };
    Fanfare.show = function (o) { try { const ic = big(o); if (ic) arguments[0] = Object.assign({}, o, { icon: ic }); } catch (e) { } return s0.apply(this, arguments); };
  }

  // —— 其他：畫面一更新就補上圖示 ——
  const R = [];
  const rule = (sel, fn) => R.push([sel, fn]);
  rule('span.potion-ic', (el) => { const k = [...el.classList].find((c) => c !== 'potion-ic'); el.replaceWith(frag(H(potKey(k), 24, 'pot38'))); });
  rule('button[data-op="brew"], button[data-op="qipot"]', (el) => pre(el, H(potKey(el.dataset.id), 16, 'in38')));
  rule('button[data-op="tactic"]', (el) => pre(el, ICON38['tac:' + el.dataset.v] ? H('tac:' + el.dataset.v, 16, 'in38') : ''));
  rule('.fb-ic, .fb-chip i', (el) => {
    const t = txt(el); let k = null;
    if (typeof FABAO !== 'undefined') for (const x in FABAO) if (FABAO[x].icon === t) k = x;
    if (k) { el.innerHTML = H('f38:' + k, el.classList.contains('fb-ic') ? 28 : 16); el.classList.add('i38w'); }
  });
  rule('.relic-ico', (el) => {
    const t = altOf(el); let k = null;
    if (t === '符') k = 'warp38';
    else if (typeof RELICS !== 'undefined') for (const x in RELICS) if (RELICS[x].icon === t) k = 'r38:' + x;
    if (k) { el.removeAttribute('style'); el.innerHTML = H(k, 28); el.classList.add('i38w'); }
  });
  rule('.kit-ico', (el) => { const t = altOf(el); if (typeof DUEL_KIT !== 'undefined') for (const x in DUEL_KIT) if (DUEL_KIT[x].icon.replace(/️/g, '') === t.replace(/️/g, '')) { el.innerHTML = H('k38:' + x, 28); el.classList.add('i38w'); } });
  rule('.po-ic', (el) => { el.innerHTML = H('po38', 18); el.classList.add('i38w'); });
  rule('.ul-ic', (el) => { const k = { '主': 'ul:main', '支': 'ul:side', '境': 'ul:map' }[txt(el)] || 'ul:new'; el.innerHTML = H(k, 24); el.classList.add('i38w'); });
  rule('.c32-lock', (el) => { el.innerHTML = H('ui:lock', 14); el.classList.add('i38w'); });
  rule('.fin-key', (el) => {
    const L = [...el.parentNode.querySelectorAll('.fin-key')], e = typeof FINAL_KEYS !== 'undefined' && FINAL_KEYS[L.indexOf(el)];
    if (e) { dropLead(el); pre(el, H('key38:' + e.k, 16, 'in38')); }
  });
  rule('.sec-items .ex-chip', (el) => {
    const t = txt(el);
    if (t.includes('藏寶圖')) { dropLead(el); pre(el, H('tmap38', 16, 'in38')); return; }
    if (!I38._sec) { I38._sec = {}; for (const [f, n] of [['mapMech', '偃師機關圖'], ['mapSword', '劍冢殘圖'], ['mapStar', '星圖'], ['mapHulao', '虎牢關圖'], ['mapIsle', '舊海圖'], ['mechCore', '偃甲心核'], ['swordRelic', '無名斷劍'], ['starStone', '瑤光星石'], ['halberd', '方天畫戟']]) I38._sec[n] = 'sec:' + f; }
    if (I38._sec[t]) pre(el, H(I38._sec[t], 16, 'in38'));
  });
  rule('.ex-add small', (el) => { if (txt(el) === '定身') pre(el, H('st:stun', 14, 'in38')); });
  rule('#tabs .tab[data-tab]', (el) => { if (!el.classList.contains('locked') && ICON38['tab:' + el.dataset.tab]) pre(el, H('tab:' + el.dataset.tab, 16, 'tab38')); });
  rule('.tb-item.date span', (el) => {
    const t = txt(el);
    if (el.classList.contains('fest')) {
      if (typeof FESTIVALS !== 'undefined') for (const k in FESTIVALS) if (FESTIVALS[k].name === t && ICON38['fest:' + k]) pre(el, H('fest:' + k, 14, 'in38'));
      return;
    }
    const m = t.match(/^([春夏秋冬])・(.+)$/); if (!m) return;
    let wk = null; if (typeof WEATHERS !== 'undefined') for (const k in WEATHERS) if (WEATHERS[k].name === m[2]) wk = k;
    el.innerHTML = `${H('ss:' + '春夏秋冬'.indexOf(m[1]), 14, 'in38')}${m[1]}・${wk && ICON38['wx:' + wk] ? H('wx:' + wk, 14, 'in38') : ''}${m[2]}`;
  });
  rule('.q-steps small', (el) => {
    const m = txt(el).match(/^要準備：請吃「(.+?)」/); if (!m || typeof QUEST_DISHES === 'undefined') return;
    const key = Object.keys(QUEST_DISHES).find((k) => QUEST_DISHES[k].name === m[1]), ik = key && I38.qd(key);
    if (ik) el.innerHTML = el.innerHTML.replace('要準備：', '要準備：' + H(ik, 16, 'in38'));
  });
  // 古玩童：貨品一列一個圖示；付款用的古玩也帶圖
  const KID_IC = { warp: 'warp38', s_warp: 'warp38', pill: 'pot:pill', elixir: 'pot:elixir', qi: 'pot:qipill', rare: 'kid:rare', po: 'po38', s_po: 'po38', tmap: 'tmap38', s_map: 'tmap38', seed: 'seed38', regret: 'r38:pill', s_glass: 'r38:glass', tool: 'kid:tool', s_tool: 'kid:tool', weapon: 'kid:weapon3', s_weapon: 'kid:weapon4', trinket: 'kid:trinket', s_recipe: 'kid:recipe' };
  rule('.kid-modal .shop-list', (el) => {
    if (typeof Kid === 'undefined' || !Kid.offers) return;
    const offers = Kid.offers().filter((o) => Kid.def(o)), rows = el.querySelectorAll('.kid-item');
    rows.forEach((row, i) => {
      const o = offers[i]; if (!o) return;
      const h = o.t ? ItemIcon.img('t:' + o.t, 24) : o.k === 'stone' ? iconImg('stone', 24) : o.k === 's_herb' ? iconImg('ginseng', 24) : KID_IC[o.k] ? H(KID_IC[o.k], 24) : '';
      pre(row, h);
    });
  });
  rule('button[data-act="kidPay"]', (el) => { const id = typeof G !== 'undefined' && G && G.curios[+el.dataset.i]; if (id && ICON38['c38:' + id]) pre(el, H('c38:' + id, 16, 'in38')); });
  // 客棧頁：古玩、擺設
  rule('.shop-item', (el) => {
    const sell = el.querySelector('button[data-act="sellCurio"]');
    if (sell) {
      const id = G.curios[+sell.dataset.i], img = el.querySelector(':scope > img.pxicon');
      if (id && ICON38['c38:' + id]) { if (img) img.replaceWith(frag(H('c38:' + id, 24))); else pre(el, H('c38:' + id, 24)); }
      return;
    }
    if (typeof DECORS === 'undefined') return;
    const buy = el.querySelector('button[data-act="buyDecor"]');
    let id = buy && buy.dataset.id;
    if (!id && el.classList.contains('owned')) { const b = el.querySelector(':scope > div > b'), d = b && DECORS.find((x) => x.name === txt(b)); id = d && d.id; }
    if (id && ICON38['dec:' + id]) pre(el, H('dec:' + id, 24, 'dec38'));
  });
  // 圖鑑的掉落物
  rule('.bx-detail li.ok', (el) => {
    if (typeof Bestiary === 'undefined' || !Bestiary.sel || !ENEMIES[Bestiary.sel]) return;
    const t = txt(el), x = Bestiary.dropList(Bestiary.sel).find((d) => t.startsWith(d.name));
    if (!x) return;
    const k = x.k, h = k.startsWith('i:') ? iconImg(k.slice(2), 16, 'in38') : k === 'money' ? iconImg('coin', 16, 'in38') : k === 'stone' ? iconImg('stone', 16, 'in38') : k.startsWith('p:') ? H(potKey(k.slice(2)), 16, 'in38') : k === 'warp' ? H('warp38', 16, 'in38') : k === 'seed' ? H('seed38', 16, 'in38') : '';
    pre(el, h);
  });
  // 魄的去處：換物
  rule('button.po-good', (el) => { const k = { warp: 'warp38', elixir: 'pot:elixir', seed: 'seed38', pill: 'r38:pill' }[el.dataset.id]; if (k) { dropLead(el); pre(el, H(k, 18, 'in38')); } });
  // 出發設定：隨身藥品、縮地符
  rule('.p33-row', (el) => {
    const k = el.querySelector('.p33-k'), v = el.querySelector('.p33-v'); if (!k) return;
    if (txt(k) === '藥品' && v) potText(v);
    else if (typeof WARP !== 'undefined' && txt(k).startsWith(WARP.name)) pre(k, H('warp38', 16, 'in38'));
  });
  rule('.ex-pp-row.sub', (el) => { if (txt(el).startsWith('隨身藥品：')) potText(el); });
  // 外出：祕境與採集地
  rule('button.spot[data-op="area"]', (el) => { const k = 'ar:' + el.dataset.id, img = el.querySelector(':scope > img.pxicon'); if (img && ICON38[k]) img.replaceWith(frag(H(k, 32))); });
  rule('.loc', (el) => {
    const b = el.querySelector('[data-loc]'), main = el.querySelector(':scope > .loc-main'); if (!main) return;
    let id = b && b.dataset.loc;
    if (!id && typeof LOCATIONS !== 'undefined') { const nm = main.querySelector('b'), l = nm && LOCATIONS.find((x) => x.name === txt(nm)); id = l && l.id; }
    if (id && ICON38['lc:' + id]) pre(el, H('lc:' + id, 32, 'loc38'));
  });

  const ALL = R.map((r) => r[0]).join(',');
  const run = (el) => { if (el.__i38) return; el.__i38 = 1; for (const [s, fn] of R) if (el.matches(s)) { try { fn(el); } catch (e) { if (typeof console !== 'undefined') console.warn('v38icons', s, e); } return; } };
  const scan = (root) => {
    if (!root || root.nodeType !== 1 || root.tagName === 'IMG') return;
    if (root.matches(ALL)) run(root);
    root.querySelectorAll(ALL).forEach(run);
  };
  const mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) scan(n); });
  mo.observe(document.body, { childList: true, subtree: true });
  scan(document.body);
});
