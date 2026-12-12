// ============================================================================
//  v62：幾隻頭目在戰場上往上移
//  ・雷閣舊主是雷獸，浮在半空中，上下輕輕飄，小兵比較不會擋到牠的身體
//  ・玄溟巨鰲整座往上浮一點，血條往下放一點（不然會頂到畫面最上面）
//  ・隕星天狗往上移一點，血條往下、往右移到背上，不擋住臉
//  ・燼心地龍往上移，身體從岩漿河裡冒出來，不是泡在岸邊的地上
//  ・up：往上移幾格（畫面像素），bar：血條的高度（不填就照頭頂），bob：上下飄的幅度
//    cx：血條（和受擊位置）的中心，bw：血條的寬
// ============================================================================
(function () {
  if (typeof BOSS57 === 'undefined' || !BOSS57.T || !BOSS57.get) return;
  const LIFT = {
    bellsoul: { up: 18, bar: 16, bob: 3 },
    guiao: { up: 14, bar: 30 },
    meteorhound: { up: 14, bar: 46, cx: 280, bw: 60 },
    emberwyrm: { up: 12, bar: 19 },   // v65：身體從背景的岩漿河裡冒出來（岩漿面落在岩漿河裡），血條留在原處
  };
  for (const id in LIFT) {
    const T = BOSS57.T[id], o = LIFT[id];
    if (!T || T._up62) continue;
    T._up62 = o.up;
    T.foot = (T.foot != null ? T.foot : 166) - o.up;
    if (T.hit) T.hit = [o.cx != null ? o.cx : T.hit[0], T.hit[1] - o.up, T.hit[2]];
    if (o.bw) T.bar = o.bw;
    if (T.mouth) T.mouth = [T.mouth[0], T.mouth[1] - o.up];
    if (o.bar != null) T.top = o.bar + 8;   // 血條畫在 top 上面 8 格
    else if (T.top != null) T.top -= o.up;
  }
  BOSS57._c = {};
  // 浮在空中的：每一幀上下飄一點（血條不跟著動）
  const get0 = BOSS57._get62 || BOSS57.get;
  BOSS57._get62 = get0;
  BOSS57.get = function (id) {
    const L = get0.apply(this, arguments), o = LIFT[id];
    if (!L || !o || !o.bob) return L;
    const dy = Math.round(Math.sin(performance.now() / 1000 * 2.4) * o.bob);
    return Object.assign({}, L, { foot: L.foot + dy, cy: L.cy + dy, mouth: L.mouth ? [L.mouth[0], L.mouth[1] + dy] : L.mouth, floatDy62: dy });
  };
  BOSS57.LIFT62 = LIFT;
})();
