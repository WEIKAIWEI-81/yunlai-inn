// ============================================================================
//  v61：圖鑑用的頭目全身像
//  ・戰場上有十三隻頭目換了新造型（v57、v58），但圖鑑、擊倒卡、劇情頭像還是舊圖
//  ・全身像跟戰場造型可以不一樣（像燼心地龍：戰場上只從岩漿探出頭和爪，圖鑑畫整條龍）
//    戰場上沉在岩漿、海裡、雲霧裡的下半身，這裡補畫出來：腿、尾巴、腹甲、船底
//  ・太寬的（九條尾巴、鯨尾）整隻縮小一點，才不會被圖片邊緣切掉
//  ・只換 MonArt.sprite；戰場用 MonArt.poseSprite，照舊是 BOSS57.T 的造型
//  （載入順序：放在 v57boss.js、v57giant.js、v57beast.js、v58boss.js 後面）
// ============================================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof MonArt === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit || !BOSS57.kit2) return;
  const { tube } = BOSS57.kit;
  const { zoomed } = BOSS57.kit2;

  // ---------- 畫法工具 ----------
  // 戰場造型用的畫布外面再包一層：
  //  stopAtCut：畫到「把某條線以下清掉」（cutBelow）就停，後面的水面、雲邊、浪花都不畫
  //  skipUntil：在第一筆用這個顏色代號的筆畫之前，全部不畫（拿掉身後的裂口之類的背景）
  function filt(P, o = {}) {
    const S = P.S, g = P.g;
    let pend = -1, prev = null, stop = false, skip = !!o.skipUntil;
    const gp = new Proxy(g, {
      set(a, k, v) {
        const n = +k;
        if (Number.isNaN(n)) { a[k] = v; return true; }
        if (stop) return true;
        if (skip) { if (v && v.L === o.skipUntil) skip = false; else return true; }
        if (v === null) {
          // cutBelow 會從某一列的最左邊開始一格一格清：連著兩格、從第 0 格開始，就當作開始切了
          if (o.stopAtCut !== false && pend >= 0 && n === pend + 1 && pend % S === 0) { a[pend] = prev; stop = true; return true; }
          pend = n; prev = a[n]; a[n] = null; return true;
        }
        pend = -1; a[n] = v; return true;
      },
    });
    return new Proxy(P, { get(t, k) { return k === 'g' ? gp : t[k]; }, set(t, k, v, r) { return Reflect.set(t, k, v, r); } });
  }
  // 整隻縮小：以設計座標 (au, av) 為中心縮成 Z 倍
  function shrink(P, au, av, Z) {
    const Q = Object.create(P), k = P.k, ox = Math.round(au * k * (1 - Z)), oy = Math.round(av * k * (1 - Z));
    Q.k = k * Z;
    Q.put = function (x, y, L, ns) { return P.put.call(this, x + ox, y + oy, L, ns); };
    return Q;
  }
  // 清掉 v 這條線以下（x0～x1 之間）
  const clearBelow = (P, v, x0 = -30, x1 = 70) => P.r(x0, v, x1 - x0, 40, '.');
  // 整隻平移（設計座標）
  function shift(P, dx, dy) { const Q = Object.create(P), ox = Math.round(dx * P.k), oy = Math.round(dy * P.k); Q.put = function (x, y, L, ns) { return P.put.call(this, x + ox, y + oy, L, ns); }; return Q; }
  // 跳過某幾筆：pred(方法名, 參數) 回傳 true 就不畫
  function skipCalls(P, pred) {
    const Q = Object.create(P);
    for (const m of ['e', 't', 'l']) { const f0 = P[m]; Q[m] = function () { if (!pred(m, arguments)) f0.apply(this, arguments); return this; }; }
    return Q;
  }
  // 一排爪尖：從 (x, y) 往 a 的方向
  const claw = (P, x, y, a, len, L, w = 0.3) => { const dx = Math.cos(a), dy = Math.sin(a), px = -dy * w, py = dx * w; P.t(x - px, y - py, x + px, y + py, x + dx * len, y + dy * len, L); };
  const D2R = Math.PI / 180;

  // ====================================================================
  //  熔岩石魔：整個從岩漿裡站起來。兩條岩塊腿，遠側的手撐著地
  // ====================================================================
  function rockLeg(P, hip, knee, ank, L, L2) {
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(hip[0] + (knee[0] - hip[0]) * t, hip[1] + (knee[1] - hip[1]) * t, 2.2 - t * 0.2, 1.7, i % 2 ? L2 : L); }
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(knee[0] + (ank[0] - knee[0]) * t, knee[1] + (ank[1] - knee[1]) * t, 1.8 + t * 0.2, 1.5, i % 2 ? L : L2); }
    P.e(knee[0], knee[1], 1.7, 1.4, L2).d(knee[0] - 0.9, knee[1] - 0.8, 'h', 0.6, 0.4);
    // 腳：一塊扁平的大石頭，腳尖往前（左）
    P.e(ank[0] - 0.9, ank[1] + 0.9, 2.9, 1.1, L).e(ank[0] - 2.4, ank[1] + 0.7, 1.3, 0.9, L2).e(ank[0] + 0.6, ank[1] + 0.5, 1.2, 0.9, L2);
    // 岩塊之間透出來的岩漿
    for (const [A0, A1] of [[hip, knee], [knee, ank]]) for (const t of [0.34, 0.68]) P.d(A0[0] + (A1[0] - A0[0]) * t - 0.3, A0[1] + (A1[1] - A0[1]) * t - 0.3, 'c', 0.6, 0.6);
    P.l(knee[0] + 0.3, knee[1] - 1.0, knee[0] - 0.4, knee[1] + 1.2, 'c', 0.3, true);
    P.l(ank[0] - 3.0, ank[1] + 0.9, ank[0] + 0.8, ank[1] + 0.8, 'l', 0.3, true);
  }
  MON_DRAW.lava61 = function (P, f, d) {
    // 遠側的腿、撐地的拳頭（在身體後面）
    rockLeg(P, [17.4, 18.4], [18.8, 21.8], [18.8, 25.0], 'b', 'a');
    P.e(22.8, 20.8, 2.4, 2.0, 'a').e(22.0, 20.2, 1.3, 1.1, 'k').e(23.8, 21.4, 1.2, 1.0, 'k').l(22.2, 19.6, 23.6, 21.8, 'c', 0.3, true);
    MON_DRAW.lava57(shift(filt(P), 0, -1.2), f, d);
    // 近側的腿
    rockLeg(P, [10.8, 18.6], [9.6, 22.0], [9.4, 25.2], 'a', 'k');
    // 腳邊滴下來的岩漿
    for (const [x, y] of [[12.6, 26.4], [20.6, 26.2], [6.4, 26.6]]) P.e(x, y, 0.9, 0.35, 'l', true);
    P.d(13.4, 25.4 - (f ? 0.4 : 0), 'm', 0.5, 0.5).d(5.8, 25.6 - (f ? 0.3 : 0), 'm', 0.4, 0.4);
  };

  // ====================================================================
  //  玄溟巨鰲：整座殼浮出海面，用四條粗腿站著。殼底是一圈腹甲，後面一截短尾
  // ====================================================================
  function stump(P, top, knee, foot, w, L, L2) {
    P.l(top[0], top[1], knee[0], knee[1], L, w).l(knee[0], knee[1], foot[0], foot[1], L, w * 0.92);
    P.e(foot[0] - 0.3, foot[1] + 0.2, w * 0.82, w * 0.34, L);
    // 腿上的鱗、爪
    for (const t of [0.3, 0.65]) P.d(top[0] + (knee[0] - top[0]) * t - 0.3, top[1] + (knee[1] - top[1]) * t, L2, 0.6, 0.45);
    P.d(knee[0] - 0.2, knee[1] + 0.8, L2, 0.6, 0.45);
    for (let i = 0; i < 3; i++) { const x = foot[0] - w * 0.75 + i * w * 0.45; P.t(x - 0.3, foot[1] + 0.3, x + 0.3, foot[1] + 0.3, x - 0.5, foot[1] + 0.95, 'k'); }
  }
  MON_DRAW.turtle61 = function (P, f, d) {
    // 遠側的兩條腿（在殼後面）
    stump(P, [14.6, 17.6], [13.8, 20.6], [13.4, 23.4], 2.4, 'b', 'c');
    stump(P, [24.6, 17.6], [25.6, 20.6], [25.4, 23.4], 2.5, 'b', 'c');
    // 戰場的造型往上抬，拿掉拍水的前鰭
    const flip = (m, a) => (m === 't' && a[0] === 11.4 && a[1] === 18.2) || (m === 'e' && a[0] === 8.2 && a[1] === 20.4) || (m === 'l' && a[0] === 10.6 && a[1] === 19.4) || (m === 't' && a[6] === 'k' && a[1] >= 20.9 && a[0] < 7.5);
    MON_DRAW.turtle57(skipCalls(shift(filt(P), 0, -2.0), flip), f, d);
    // 殼的下半邊換成扁平的腹甲
    clearBelow(P, 19.2, 7.0, 31.6);
    P.r(7.8, 18.9, 22.4, 0.9, 'b').e(8.0, 19.3, 0.8, 0.5, 'b').e(30.0, 19.2, 0.8, 0.5, 'b');
    for (let x = 10.2; x < 30; x += 2.6) P.l(x, 19.0, x, 19.7, 'c', 0.25, true);
    // 短尾
    P.t(29.6, 17.6, 30.4, 19.0, 33.6, 19.6, 'h');
    // 近側的兩條腿
    stump(P, [10.8, 18.2], [9.4, 21.0], [9.0, 23.8], 2.8, 'h', 'k');
    stump(P, [27.2, 18.2], [28.4, 21.0], [28.0, 23.8], 2.9, 'h', 'k');
    // 殼縫裡流下來的水
    for (const [x, y] of [[12.2, 19.8], [20.4, 20.2], [24.0, 19.8]]) P.d(x, y + (f ? 0.3 : 0), 't', 0.45, 0.45);
  };

  // ====================================================================
  //  沉淵古鯨：整條鯨。身體後面拖著長長的尾巴，往上翹起，尾鰭張開
  // ====================================================================
  MON_DRAW.whale61 = function (P0, f, d) {
    const Z = 0.72, P = shrink(P0, (12 - 28 * Z) / (1 - Z), (12 - 9.6 * Z) / (1 - Z), Z), wf = f ? 1 : 0;
    // 尾巴（在身體後面）
    const TQ = [32.0, 12.8, 45.4, 18.2, 49.6, 6.6 - wf * 0.4];
    tube(P, ...TQ, 4.8, 1.2, 'a', 28);
    for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.1, p = BOSS57.kit.onQ(...TQ, t), r = 4.8 - 3.6 * t; P.l(p.x - p.nx * r * 0.85, p.y - p.ny * r * 0.85, p.x + p.nx * r * 0.85, p.y + p.ny * r * 0.85, 'b', 0.3, true); }
    for (let i = 0; i < 6; i++) { const t = 0.32 + i * 0.1, p = BOSS57.kit.onQ(...TQ, t), r = 4.8 - 3.6 * t; P.d(p.x + p.nx * r * 0.5, p.y + p.ny * r * 0.5, 'q', 0.5, 0.5); }
    P.curve(36.0, 16.6, 44.0, 20.6, 48.6, 9.6, 0.5, 'h', true, 14);
    // 尾鰭：左右兩片
    const tx = TQ[4], ty = TQ[5];
    for (const s of [-1, 1]) {
      P.t(tx, ty + 0.8, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 1.2, ty - 1.0, 'a');
      P.t(tx, ty + 0.8, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 4.4, ty + 0.6, 'a');
      P.t(tx + s * 3.6, ty + 0.4, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 5.2, ty + 0.2, 'b');
      P.l(tx + s * 0.6, ty - 0.6, tx + s * 6.8, ty - 2.8 - wf * 0.3, 'q', 0.32, true);
    }
    P.e(tx, ty + 0.2, 1.4, 1.1, 'a');
    MON_DRAW.whale57(filt(P), f, d);
    // 下顎底下的腹褶，接到身體
    P.e(22.8, 18.6, 5.2, 2.0, 'a');
    for (let i = 0; i < 4; i++) P.l(18.6 + i * 2.0, 18.4 + i * 0.1, 21.4 + i * 2.0, 19.8 - i * 0.2, 'b', 0.3);
    P.l(20.0, 20.2, 27.0, 18.6, 'q', 0.25, true);
    // 近側的胸鰭再畫一次，蓋在腹褶前面
    P.t(22.2, 21.6, 26.8, 20.6, 18.4, 13.8, 'b').t(23.2, 21.2, 26.8, 20.4, 20.4, 14.8, 'a');
    P.l(23.8, 20.4, 19.6, 15.2, 'q', 0.38, true).l(25.2, 20.2, 21.8, 16.4, 'q', 0.3, true);
  };

  // ====================================================================
  //  九霄鸞鳥：站著的全身。翅膀張開，兩條細長的金腿
  // ====================================================================
  MON_DRAW.luan61 = function (P0, f, d) {
    const P = shrink(P0, 15, 26, 0.8);   // 翅膀很高，整隻縮小才放得下
    // 遠側的腿（在身體後面）
    P.l(17.6, 19.6, 18.8, 27.4, 'n', 0.55);
    MON_DRAW.luan57(filt(P), f, d);
    for (const [x, y, ax, ay, L] of [[17.6, 19.6, 18.8, 27.4, 'k'], [15.2, 19.8, 14.4, 27.6, 'y']]) {
      P.e(x, y + 0.4, 1.3, 1.6, 'a');                      // 腿上的羽毛
      P.l(x, y + 1.6, ax, ay, L, 0.55);
      for (const t of [0.35, 0.6, 0.85]) P.d(x + (ax - x) * t - 0.2, y + 1.6 + (ay - y - 1.6) * t, 'r', 0.4, 0.25);
      // 三根趾頭往前，一根往後
      for (const a of [172, 150, 128]) { const r = a * D2R, kx = ax + Math.cos(r) * 1.4, ky = ay + Math.sin(r) * 0.5 + 0.3; P.l(ax, ay, kx, ky, L, 0.4); claw(P, kx, ky, r + 0.6, 0.6, 'r', 0.18); }
      P.l(ax, ay, ax + 1.0, ay + 0.2, L, 0.38); claw(P, ax + 1.0, ay + 0.2, 20 * D2R, 0.5, 'r', 0.16);
    }
  };

  // ====================================================================
  //  犬科的全身（站著）：胸、腰、臀三段身體，四條長腿
  //  後腳是「大腿往前、小腿往後、腳掌往下」的反折
  // ====================================================================
  const { canineHead, fluff } = BOSS57.kit2;
  function leg3(P, a, k, p, w0, w1, L, foot, footL) {
    P.l(a[0], a[1], k[0], k[1], L, w0).l(k[0], k[1], p[0], p[1], L, w1);
    P.e(p[0] - 0.35, p[1] + 0.1, foot, foot * 0.48, footL || L);
  }
  function hind(P, hip, kn, hk, paw, w, L, foot, footL) {
    P.e((hip[0] + kn[0]) / 2 + 0.3, (hip[1] + kn[1]) / 2, w * 1.75, w * 2.0, L);   // 大腿
    P.l(hip[0], hip[1], kn[0], kn[1], L, w * 1.5).l(kn[0], kn[1], hk[0], hk[1], L, w).l(hk[0], hk[1], paw[0], paw[1], L, w * 0.78);
    P.e(paw[0] - 0.35, paw[1] + 0.1, foot, foot * 0.48, footL || L);
  }
  const toes = (P, x, y, L, n = 3, gap = 0.75, len = 0.7) => { for (let i = 0; i < n; i++) { const tx = x - 0.9 - i * gap; P.t(tx - 0.22, y, tx + 0.22, y, tx - 0.35, y + len, L); } };

  // ====================================================================
  //  天狼星獸：站著的大狼。脖子一圈豎起的鬃毛，尾巴往上捲，身上連著一串星
  // ====================================================================
  MON_DRAW.wolf61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    fluff(P, 21.6, 11.0 + b, 27.6, 9.2, 25.2, 2.0 - wf * 0.4, 2.3, 'a', 'k', 0.8);
    // 遠側的腳
    leg3(P, [11.6, 14.4], [12.2, 18.6], [11.4, 22.9], 1.5, 1.1, 'b', 1.25);
    hind(P, [20.6, 12.8], [19.2, 16.6], [21.6, 19.6], [21.0, 22.9], 1.15, 'b', 1.2);
    // 身體：寬胸、收起來的腰、結實的臀
    P.e(10.6, 12.2 + b, 3.6, 3.7, 'a').e(15.2, 12.0 + b, 4.8, 2.4, 'a').e(20.2, 11.8 + b, 3.1, 2.8, 'a');
    P.curve(12.2, 15.2 + b, 15.4, 14.0 + b, 18.4, 14.4 + b, 0.45, 'm', true, 10);
    // 身上的星座
    const S = [[14.2, 10.8], [16.6, 11.6], [19.0, 10.4], [20.6, 12.4], [17.4, 13.2], [22.2, 10.6]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5]]) P.l(S[i][0], S[i][1] + b, S[j][0], S[j][1] + b, 'v', 0.22, true);
    for (const [x, y] of S) P.d(x - 0.3, y - 0.3 + b, 'q', 0.6, 0.6);
    // 近側的腳
    hind(P, [20.2, 13.0], [18.6, 16.8], [21.0, 19.8], [20.2, 23.0], 1.3, 'a', 1.35);
    P.l(19.4, 14.0, 18.8, 16.4, 'v', 0.22, true).d(19.1, 13.7, 'q', 0.55, 0.55);
    toes(P, 20.2, 23.2, 'k');
    leg3(P, [10.2, 14.6], [9.8, 18.8], [8.8, 22.9], 1.75, 1.25, 'a', 1.4);
    toes(P, 8.8, 23.2, 'k');
    // 胸前的白毛、頸上一圈豎起的鬃毛
    P.e(8.8, 13.8 + b, 2.2, 3.0, 'k');
    for (const [x, y] of [[7.8, 16.4], [9.4, 16.8], [7.2, 15.0]]) P.t(x - 0.6, y - 0.9, x + 0.6, y - 0.9, x - 0.1, y + 0.7, 'k');
    P.e(11.0, 10.8 + b, 3.4, 3.6, 'a');
    for (let i = 0; i < 7; i++) { const a = (-160 + i * 22) * D2R, x = 11.6 + Math.cos(a) * 3.0, y = 10.6 + b + Math.sin(a) * 3.3; P.t(x - Math.sin(a) * 0.8, y + Math.cos(a) * 0.8, x + Math.sin(a) * 0.8, y - Math.cos(a) * 0.8, x + Math.cos(a) * 1.9 + 0.7, y + Math.sin(a) * 1.9 - 0.3, i % 2 ? 'b' : 'a'); }
    // 脖子、頭
    tube(P, 10.4, 11.4 + b, 9.0, 8.6 + b, 6.4, 7.8 + b, 2.9, 2.2, 'a', 12);
    canineHead(P, 5.4, 7.6 + b, 1.32, 0, 0.15, {
      fur: 'a', lite: 'k', dark: 'b', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', sn: 3.5, sw: 1.15, ear: 0.85,
      extra: (T) => { const c = T(-0.9, -2.0); P.l(c[0] - 1.1, c[1], c[0] + 1.1, c[1], 'q', 0.35, true).l(c[0], c[1] - 1.1, c[0], c[1] + 1.1, 'q', 0.35, true).e(c[0], c[1], 0.45, 0.45, 'q', true); },
    });
    for (const [x, y] of [[26.4, 5.6], [3.0, 3.0], [24.0, 15.6]]) P.d(x, y - wf * 0.4, 'k', 0.4, 0.4);
  };

  // ====================================================================
  //  霜尾狐后：站著的白狐，九條尾巴在身後開成扇，頭上一頂冰晶冠
  // ====================================================================
  MON_DRAW.frost61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.2 : 0, R = [20.4, 11.6 + b];
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const a = (-128 + i * 15.5 + wf * 2) * D2R, dx = Math.cos(a), dy = Math.sin(a), len = 10.4 + (i % 2) * 1.0, sg = i < 4 ? -1 : i > 4 ? 1 : 0;
      const x1 = R[0] + dx * len, y1 = R[1] + dy * len, cx = R[0] + dx * len * 0.55 - dy * len * 0.16 * sg, cy = R[1] + dy * len * 0.55 + dx * len * 0.16 * sg;
      fluff(P, R[0], R[1], cx, cy, x1, y1, 1.75, i % 2 ? 'h' : 'a', 'k', 0.72, 18);
    }
    // 遠側的腳
    leg3(P, [11.6, 14.6], [12.2, 18.8], [11.6, 22.9], 1.2, 0.85, 'h', 1.0);
    hind(P, [19.8, 13.2], [18.6, 16.8], [20.8, 19.8], [20.2, 22.9], 0.95, 'h', 1.0);
    // 身體：細長
    P.e(10.8, 13.0 + b, 2.9, 3.0, 'a').e(15.0, 13.0 + b, 4.6, 2.1, 'a').e(19.4, 12.8 + b, 2.6, 2.4, 'a');
    P.curve(12.0, 15.0 + b, 15.0, 14.2 + b, 18.0, 14.8 + b, 0.4, 'h', true, 10);
    // 近側的腳：白色，腳尖淡藍
    hind(P, [19.4, 13.4], [18.0, 17.0], [20.2, 20.0], [19.6, 23.0], 1.05, 'a', 1.1, 'w');
    P.l(20.2, 20.4, 19.6, 22.6, 'k', 0.5, true);
    leg3(P, [10.4, 15.0], [10.0, 19.0], [9.2, 23.0], 1.35, 0.95, 'a', 1.15, 'w');
    P.l(10.0, 19.4, 9.2, 22.6, 'k', 0.5, true);
    // 胸前的毛
    P.e(9.0, 13.6 + b, 2.4, 3.0, 'w');
    for (const [x, y] of [[7.8, 16.0], [9.4, 16.6], [6.8, 14.4]]) P.t(x - 0.7, y - 1.0, x + 0.7, y - 1.0, x - 0.2, y + 0.7, 'w');
    // 脖子、頭
    tube(P, 10.4, 12.2 + b, 9.4, 9.6 + b, 7.0, 8.6 + b, 2.3, 1.8, 'a', 12);
    P.t(9.0, 8.8 + b, 11.6, 10.2 + b, 9.4, 12.0 + b, 'w');
    canineHead(P, 6.0, 8.4 + b, 1.2, 0, 0.05, {
      fur: 'a', lite: 'w', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 'w', nose: 'n', mark: 'n', sn: 3.9, sw: 0.9, ear: 1.1,
      extra: (T, tri, ln, el) => {
        tri(T, [-0.9, -1.9], [-0.3, -1.95], [-0.6, -3.6], 'k'); tri(T, [-0.2, -2.0], [0.6, -2.05], [0.2, -4.4], 'k'); tri(T, [0.5, -2.0], [1.1, -1.95], [0.85, -3.4], 'k');
        el(T, [0.2, -2.3], 0.35, 0.35, 'q', true);
      },
    });
    // 冰晶
    for (const [x, y] of [[3.0, 4.0], [26.0, 20.0], [2.0, 14.0], [14.4, 4.4]]) { const yy = y - wf * 0.5; P.l(x - 0.6, yy, x + 0.6, yy, 'q', 0.25, true).l(x, yy - 0.6, x, yy + 0.6, 'q', 0.25, true); }
  };

  // ====================================================================
  //  玄尾妖狐：壓低肩膀、隨時要撲出來的黑狐，五條煙一樣的尾巴往上竄，身邊飄著狐火
  // ====================================================================
  MON_DRAW.black61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.2 : 0;
    for (const [x, y, s] of [[2.2, 4.4, 1.4], [25.6, 3.0, 1.5], [14.6, 2.6, 1.2]]) P.flame(x, y + s - wf * 0.4, s, s * 1.8, 'k', 'q', f);
    // 五條尾巴
    const R = [20.4, 12.4 + b];
    for (let i = 0; i < 5; i++) {
      const a = (-118 + i * 19) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, len = 9.6 + (i % 2) * 1.4, ph = i * 1.3 + wf * 0.6, n = 22;
      for (let k = 0; k <= n; k++) {
        const t = k / n, w = Math.sin(t * Math.PI * 1.6 + ph) * 1.0 * t, r = 1.35 * (t < 0.3 ? 0.6 + 0.4 * t / 0.3 : Math.max(0.15, 1 - Math.pow((t - 0.3) / 0.7, 1.4)));
        P.e(R[0] + dx * len * t + px * w, R[1] + dy * len * t + py * w, r, r * 0.9, t > 0.7 ? 'w' : i % 2 ? 'h' : 'a');
      }
      const tx = R[0] + dx * len + px * Math.sin(Math.PI * 1.6 + ph), ty = R[1] + dy * len + py * Math.sin(Math.PI * 1.6 + ph);
      P.e(tx, ty, 0.45, 0.45, 'q', true);
    }
    // 遠側的腳
    leg3(P, [11.4, 14.4], [12.4, 18.6], [11.2, 22.9], 1.2, 0.85, 'h', 1.0);
    hind(P, [20.0, 13.6], [18.6, 17.2], [21.0, 20.0], [20.4, 22.9], 0.95, 'h', 1.0);
    // 身體：肩膀拱起
    P.e(11.6, 12.4 + b, 3.2, 3.2, 'a').e(15.6, 13.4 + b, 4.4, 2.2, 'a').e(19.6, 13.2 + b, 2.6, 2.5, 'a');
    for (let i = 0; i < 6; i++) { const x = 9.8 + i * 1.6, y = 9.4 + Math.abs(i - 1.2) * 0.45 + b; P.t(x - 0.7, y + 0.7, x + 0.7, y + 0.7, x + 0.8, y - 1.0 - (i % 2) * 0.5, 'h'); }
    // 近側的腳（黑襪子）
    hind(P, [19.6, 13.8], [18.0, 17.4], [20.4, 20.2], [19.8, 23.0], 1.05, 'a', 1.1, 'h');
    leg3(P, [10.6, 14.6], [9.4, 18.6], [8.0, 23.0], 1.35, 0.95, 'a', 1.15, 'h');
    for (const [x, y] of [[8.0, 23.1], [19.8, 23.1]]) toes(P, x, y, 't', 3, 0.7, 0.6);
    // 脖子、頭：低低地往前探
    tube(P, 10.8, 12.0 + b, 9.0, 10.8 + b, 6.4, 10.6 + b, 2.3, 1.8, 'a', 12);
    canineHead(P, 5.0, 10.4 + b, 1.2, 0.12, 0.3, { fur: 'a', lite: 'm', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', mark: 'n', ruff: 'h', sn: 3.6, ear: 1.15 });
    for (const [x, y] of [[4.0, 23.4], [14.0, 23.6], [24.0, 23.4]]) P.e(x + wf * 0.4, y - wf * 0.2, 1.2, 0.4, 'm', true);
  };

  // ====================================================================
  //  隕星天狗：站著的黑色天狗，背上一排黑曜石刺，脖子燒著星焰鬃毛，背上飄著被咬碎的金月
  // ====================================================================
  MON_DRAW.hound61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    // 被咬碎的金月
    P.e(19.6, 3.4, 2.6, 2.6, 'q', true).e(19.6, 3.4, 2.1, 2.1, 'm');
    P.e(19.0, 4.1, 0.9, 0.7, 'n').e(20.2, 2.6, 0.5, 0.4, 'n');
    P.e(21.6, 2.2, 1.3, 1.3, '.').e(22.2, 4.0, 1.0, 1.0, '.').e(21.0, 0.9, 0.8, 0.8, '.');
    for (const [x, y] of [[22.6, 1.0], [23.2, 3.0], [21.6, 5.4]]) P.d(x, y - wf * 0.4, 'q', 0.5, 0.5);
    // 星焰尾巴
    tube(P, 21.8, 11.6 + b, 25.2, 10.6, 27.0, 6.4 - wf * 0.4, 1.3, 0.45, 'a', 14);
    for (let i = 0; i < 6; i++) { const x = 22.2 + i * 0.85, y = 11.2 - i * 0.9 - wf * 0.06 * i, L2 = 3.2 + (i % 2) * 1.3; P.t(x - 0.5, y + 0.6, x + 0.5, y - 0.6, x + L2 * 0.8, y - L2 * 0.6, i % 2 ? 'v' : 'q', true); P.t(x - 0.2, y + 0.2, x + 0.2, y - 0.2, x + L2 * 0.5, y - L2 * 0.4, 'k', true); }
    // 遠側的腳
    leg3(P, [11.8, 14.4], [12.6, 18.6], [11.6, 22.9], 1.55, 1.15, 'b', 1.3);
    hind(P, [20.6, 12.8], [19.2, 16.6], [21.8, 19.6], [21.2, 22.9], 1.2, 'b', 1.25);
    // 身體
    P.e(11.0, 12.0 + b, 3.7, 3.7, 'b').e(15.6, 12.2 + b, 4.8, 2.6, 'b').e(20.2, 11.8 + b, 3.0, 2.9, 'b');
    for (let i = 0; i < 5; i++) { const x = 12.6 + i * 2.0, y = 9.0 + i * 0.25 + b; P.t(x - 0.9, y + 1.0, x + 0.9, y + 0.8, x + 1.5, y - 2.0 - (i % 2) * 0.8, 'a'); P.l(x, y + 0.6, x + 1.1, y - 1.3 - (i % 2) * 0.6, 'v', 0.32, true); }
    for (const [x, y] of [[14.6, 11.2], [17.6, 12.0], [20.2, 13.0], [16.0, 13.6]]) P.d(x, y + b, 'k', 0.45, 0.45);
    // 近側的腳：星炎利爪
    hind(P, [20.2, 13.0], [18.6, 16.8], [21.2, 19.8], [20.4, 23.0], 1.35, 'a', 1.4);
    P.l(19.4, 13.8, 18.8, 16.4, 'q', 0.3, true);
    leg3(P, [10.4, 14.4], [9.8, 18.8], [8.6, 22.9], 1.85, 1.3, 'a', 1.5);
    P.l(10.2, 15.4, 9.6, 18.4, 'q', 0.3, true);
    for (const [x, y] of [[8.6, 23.0], [20.4, 23.1]]) for (let i = 0; i < 3; i++) { const tx = x - 1.0 - i * 0.8; P.t(tx - 0.25, y - 0.1, tx + 0.25, y - 0.1, tx - 0.9, y + 0.6, 'q', true); }
    // 肩甲
    P.e(11.2, 11.4 + b, 3.0, 3.0, 'a');
    P.t(9.6, 9.0 + b, 13.6, 9.6 + b, 15.0, 6.6 + b, 'h');
    P.l(10.4, 10.4 + b, 14.0, 8.0 + b, 'q', 0.38, true);
    // 星焰鬃毛：往後飛
    for (let i = 0; i < 7; i++) {
      const x = 10.6 - i * 0.6, y = 7.8 + i * 0.6 + b, L2 = 4.2 + (i % 2) * 1.6 + wf * 0.5;
      P.t(x - 0.6, y - 0.9, x + 0.6, y + 0.9, x + L2, y - 1.7 - (i % 2) * 0.8, i % 2 ? 'v' : 'q', true);
      P.t(x - 0.25, y - 0.35, x + 0.25, y + 0.35, x + L2 * 0.65, y - 0.9, 'k', true);
    }
    // 脖子、頭
    tube(P, 10.6, 11.0 + b, 8.8, 8.2 + b, 6.4, 7.6 + b, 2.6, 1.9, 'a', 12);
    canineHead(P, 5.4, 7.4 + b, 1.3, 0.06, 0.4, {
      fur: 'a', lite: 'h', dark: 'b', inner: 'v', eye: 'e', mouth: 'r', fang: 't', nose: 'o', ruff: 'h', jawL: 'h', sn: 4.1, sw: 0.88, ear: 1.2, glow: 'q',
      extra: (T, tri, ln, el) => {
        ln(T, [-3.6, -0.5], [-1.3, -1.2], 'w', 0.25, true);
        tri(T, [-2.7, -1.3], [-0.2, -2.2], [0.5, -1.4], 'b');
        tri(T, [-2.4, -0.75], [-0.5, -1.55], [-0.9, -0.55], 'o', true);
        tri(T, [-2.2, -0.82], [-0.65, -1.42], [-1.05, -0.68], 'e', true);
        el(T, [-1.8, -0.95], 0.22, 0.22, 'k', true);
        ln(T, [-0.55, -1.35], [1.9, -2.2], 'q', 0.34, true);
        tri(T, [0.4, 0.3], [2.2, 0.1], [3.6, 1.4], 'h');
        tri(T, [0.5, -1.7], [2.0, -1.2], [4.1, -3.9], 'h');
        ln(T, [1.2, -1.6], [3.6, -3.4], 'v', 0.3, true);
      },
    });
    for (const [x, y] of [[2.0, 4.0], [26.4, 17.0], [6.8, 1.2]]) P.l(x, y - wf * 0.4, x + 1.6, y - 1.1 - wf * 0.4, 'q', 0.32, true).d(x - 0.2, y - 0.2 - wf * 0.4, 'k', 0.5, 0.5);
  };

  // ====================================================================
  //  流霞蛟王：盤成三圈的巨蛇，脖子高高昂起，頭上一根獨角
  // ====================================================================
  function coil61(P, cx, cy, rx, ry, r, front) {
    const n = 28, pt = (a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    for (let i = 0; i <= n; i++) { const [x, y] = pt((front ? 0 : Math.PI) + Math.PI * i / n); P.e(x, y, r, r * 0.92, 'a'); }
    if (!front) { for (let i = 2; i < n; i += 4) { const [x, y] = pt(Math.PI + Math.PI * i / n); P.d(x - 0.2, y - r * 0.5, 'w', 0.4, 0.4); } return; }
    // 肚子的淺色鱗、鱗片的縫、肚子下緣的暗線
    for (let i = 0; i <= n; i++) { const [x, y] = pt(Math.PI * i / n); P.e(x, y + r * 0.48, r * 0.62, r * 0.36, 'h'); }
    for (let i = 1; i < n; i += 2) { const [x, y] = pt(Math.PI * i / n); P.l(x, y + r * 0.2, x, y + r * 0.8, 'b', 0.25, true); }
    for (let i = 0; i < n; i++) { const [x0, y0] = pt(Math.PI * i / n), [x1, y1] = pt(Math.PI * (i + 1) / n); P.l(x0, y0 + r * 0.86, x1, y1 + r * 0.86, 'b', 0.4, true); }
    // 背上的菱形花紋
    for (let i = 1; i < 10; i += 2) { const [x, y] = pt(Math.PI * i / 10), yy = y - r * 0.32; P.t(x - 0.75, yy, x + 0.75, yy, x, yy - 0.6, 'b').t(x - 0.75, yy, x + 0.75, yy, x, yy + 0.5, 'b'); P.d(x - 0.2, yy - 0.2, 'w', 0.4, 0.4); }
  }
  MON_DRAW.snake61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.3 : 0, hx = 7.4, hy = 4.4 + b;
    // 尾巴：從最下面一圈伸出來，尾尖往上勾
    tube(P, 7.0, 22.0, 2.6, 23.6, 1.4, 20.4 - wf * 0.3, 1.5, 0.35, 'a', 14);
    P.curve(6.4, 22.9, 3.0, 23.8, 1.8, 21.6, 0.35, 'h', true, 8);
    coil61(P, 14.2, 21.0, 7.8, 2.4, 2.2, false); coil61(P, 14.2, 21.0, 7.8, 2.4, 2.2, true);
    coil61(P, 14.8, 17.2, 6.2, 2.0, 2.0, false); coil61(P, 14.8, 17.2, 6.2, 2.0, 2.0, true);
    coil61(P, 15.4, 13.8, 4.6, 1.6, 1.8, false); coil61(P, 15.4, 13.8, 4.6, 1.6, 1.8, true);
    // 脖子：從最上面一圈的後面昂起來，彎成 S
    const NECK = [hx + 1.4, hy + 1.0, 21.6, 5.0, 19.0, 13.2];
    tube(P, ...NECK, 1.5, 2.0, 'a', 22);
    BOSS57.kit.wyrmBelly(P, NECK, 8, 1.5, 2.0, 0.18, 0.92, true);
    for (let i = 0; i < 5; i++) {
      const t = 0.16 + i * 0.16, p = BOSS57.kit.onQ(...NECK, t), r = 1.5 + 0.5 * t;
      P.l(p.x - p.nx * r * 0.95, p.y - p.ny * r * 0.95, p.x + p.nx * r * 0.2, p.y + p.ny * r * 0.2, 'f', 0.7);
      P.d(p.x - p.nx * r * 0.4 - 0.2, p.y - p.ny * r * 0.4 - 0.2, 'k', 0.45, 0.45);
    }
    BOSS57.kit2.snakeHead(P, hx, hy, 1.0, 0.05, f ? 0.35 : 0.12, { tongue: !!f });
  };

  // ====================================================================
  //  冥河擺渡人：整條船。船底下幾道水紋
  // ====================================================================
  MON_DRAW.ferry61 = function (P, f, d) {
    MON_DRAW.ferry57(filt(P), f, d);
    for (let x = 1.4, i = 0; x <= 27; x += 2.7, i++) P.e(x + (f ? 0.4 : 0), 23.5 + (i % 2) * 0.25, 1.1, 0.28, 'w', true);
  };

  // ====================================================================
  //  蝕歲龍：連那座沙漏一起畫（戰場上沙漏在背景裡）
  // ====================================================================
  const HGC = { G: '#e4eef8', S: '#eea82c', F: '#7a5220', P: '#9a7034', J: '#f0cc6c' };
  for (const T of [typeof ENEMIES !== 'undefined' ? ENEMIES : null, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : null]) if (T && T.shisuilong && T.shisuilong.pal) Object.assign(T.shisuilong.pal, HGC);
  MON_DRAW.hour61 = function (P, f, d) {
    MON_DRAW.hour57(P, f, d);
    const L = BOSS57.T.shisuilong || {}, H = typeof HG58 !== 'undefined' ? HG58 : null;
    if (!H) return;
    const s2 = (L.s || 80) * 2, x0 = (L.x || 246) - s2 / 2, y0 = (L.foot || 180) - s2, kk = s2 / 24;
    const m = Math.round((P.S - P.k * 24) / 2), px1 = kk / P.k;   // 一格是戰場上的幾個像素
    for (let py = 0; py < P.S; py++) for (let px = 0; px < P.S; px++) {
      const i = py * P.S + px; if (P.g[i]) continue;   // 龍身在沙漏前面的地方不動
      const x = x0 + ((px + 0.5 - m) / P.k) * kk, y = y0 + ((py + 0.5 - m) / P.k) * kk, yi = Math.floor(y);
      let C = null;
      if (y >= H.Y0 && y < H.Y1) {
        const hw = H.hw(yi), dx = Math.abs(x - H.X);
        if (dx <= hw + px1 * 0.6) C = dx > hw - px1 * 0.4 ? 'F' : (dx < px1 * 0.5 && yi >= H.YM && yi < 120) || (yi < H.YM ? yi > 64 : yi > 120) ? 'S' : 'G';
        for (const p of H.posts) if (x >= p - px1 * 0.3 && x < p + 3 + px1 * 0.3) C = x < p + 1 ? 'J' : 'P';
      } else if (x >= H.P0 && x < H.P1 && ((y >= H.Y0 - 6 && y < H.Y0) || (y >= H.Y1 && y < H.Y1 + 6))) C = y < H.Y0 - 4.5 || (y >= H.Y1 && y < H.Y1 + 1.5) ? 'J' : 'F';
      if (C) P.g[i] = { L: C, ns: true };
    }
  };

  // ---------- 掛上去 ----------
  const FORMS = {
    colossus: 'colossus57', tianshu: 'orrery57', skyblade: 'blade57',
    lavagolem: 'lava61', guiao: 'turtle61', deepwhale: 'whale61', luanbird: 'luan61',
    frostfox: 'frost61', blackfox: 'black61', skywolf: 'wolf61', meteorhound: 'hound61',
    ferrylord: 'ferry61', shisuilong: 'hour61', xiadragon: 'snake61',
  };
  if (typeof MonFx43 !== 'undefined') {
    MonFx43.noHalo = MonFx43.noHalo || {};
    for (const k in FORMS) MonFx43.noHalo[FORMS[k]] = 1;
    MonFx43.noHalo.snakefull57 = 1; MonFx43.noHalo.emberwyrm = 1;   // 蛟王、地龍的圖鑑全身也跟戰場一樣不加光環
  }
  if (MonArt.MAT43) {
    const M = MonArt.MAT43;
    if (M.stone) Object.assign(M.stone, { lava61: 1, turtle61: 1 });
    if (M.scale) Object.assign(M.scale, { whale61: 1, hour61: 1, snake61: 1 });
    if (M.feather) M.feather.luan61 = 1;
    if (M.fur) Object.assign(M.fur, { frost61: 1, black61: 1, wolf61: 1, hound61: 1 });
  }
  BOSS57.DEX61 = FORMS;
  const sp0 = MonArt._sp61 || MonArt.sprite;
  MonArt._sp61 = sp0;
  MonArt.sprite = function (id) {
    const fm = FORMS[id];
    if (!fm || !MON_DRAW[fm] || typeof MON_FORM === 'undefined') return sp0.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(MON_FORM, id), f0 = MON_FORM[id];
    MON_FORM[id] = fm;
    try { return sp0.apply(this, arguments); } finally { if (had) MON_FORM[id] = f0; else delete MON_FORM[id]; }
  };
})();
