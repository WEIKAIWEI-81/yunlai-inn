// 畫面第 9 包：art-08.js 超過 600 KB 以後，新的畫面段落從這一包開始放（2026-12-24 起）。
// 每一段開頭有「// ===== [段名] 用途 =====」，可以直接搜尋 [段名]，或用 node tools/where.js --section 段名。

;
// ===== [v201art] 匾額上的真字、客棧擺設的小圖、燈光 =====
// 用途：2026-12-24 美術精查。原本匾額上是幾個金色方塊、有些裝潢買了畫面上看不到、凳子長凳只有一塊色塊，都補成看得懂的圖
//  ・Glyph201：11×11 的字（遊戲字型 Cubic 11 的點陣，一列三個十六進位字）。plaque() 照字數畫一塊匾；要加字就往 F 裡加
//  ・Pic201(名稱, 寬, 高, 畫法)：畫好一次存著，之後只貼圖。大堂每一格都整張重畫，擺設一定要走這裡，不然會變慢
//  ・Lamp201：畫燈籠的時候記下位置，等整間店入夜變暗以後（drawAmbient）才把光畫上去，燈才會亮。光是一格一格的圓暈
//  ・Hard201／Fx201：招式特效、登場、收尾特寫的平滑線條改成一格一格（explore.js 的 drawFx 叫它），和刀光用的筆
//  ・Ult201：頭目招式裡的東西（岩石、重錘、船槳、鯨、火鳳、屍霧……），art-07.js 的 DRAW_ULT 叫它畫
//  ・Env201：頭目場地的環境動畫（岩漿柱、火光、能量柱、怨靈、閃電、霧）
//  ・Entry201：頭目登場用的煙、霧、閃電、圓環。glow() 是一般的光暈，soft() 是燈籠、火堆那種往外很快變暗的光，節日和劇情場景也用
//  ・After201：打倒頭目以後背景跟著變（巨劍斷成兩截、齒輪停住、劍落回地上、雷雲散開）
//  ・Lair201：深層頭目的地盤（斷劍之底、中軍帳、斷岸盡頭）和它們的遠景、劍心崖斷掉的巨劍
//  ・Inn201：大堂和二樓的擺設。sprites.js 的 drawInnBackground、drawTable，ascend.js 的 drawInnUpstairs 叫它畫
const Glyph201 = {
  F: {
    雲: '3fe0207ff5294a50203fe0007ff1043fa', 來: '0207ff0201241242aa4210701ac623020', 客: '0207ff4855492300cc7031fc1041041fc',
    棧: '1211ff7241191673243ff5225141191e7', 明: '03f7a14a14bf7a14a14bf7a1021041187', 鏡: '18827f41279213f7e213e5a253e1147e7',
    高: '0207ff0880f80007ff4014f94894f9403', 懸: '3df24a3d424925f7ea2894a009228147c', 雅: '7d22922bf2a42ff7a40a41bf2a44a41bf',
    座: '0103ff2442442aa3112102ff4104101ff', 仙: '10810820824964924924924924924927f', 樓: '10817f7491ff14937f34957f52213c1c3',
    酒: '07f41421407f45525506704117f24147f', 桃: '1141557b61141143163b55545141251c7', 溪: '0fd49124a0244492ff0082ff2144224c1',
    村: '1021027bf10210232231258250210210e', 貨: '09311c7111ff1041fc1041fc1041fc603', 粥: '7271a91717274fc4247271711a9121626',
    棚: '1771557d5177155355355577555155155', 青: '0207ff0201fc0207ff1041fc1041fc104', 崖: '2213ff0003ff2102fe2102fe4104101ff',
    觀: '15f7f155f77129f3f169f3ea28a2923e3', 嵐: '4217ff2023fe2222fa2aa2fa2255fd401', 迎: '21816704944924904975916b10828047f',
    星: '1fc1041fc1041fc1203fe4201fc0207ff', 階: '74457754464457750857f54167f44147f', 黃: '0883fe0880f80007ff1241fc1241fc603',
    泉: '0401fc1041fc1041fc0227b40a8124663', 丘: '00c1f01001001fe1081081081081087ff', 說: '79e0027a107f7a202203e7944944a57c7',
    書: '0203fe0227ff0223fe0207ff1041041fc', 流: '0104ff2220424fd201054254254495493', 年: '1001ff2104101fe1101107ff010010010',
    白: '0200403fe2022022023fe2022022023fe', 門: '7df4517df4517df401401401401401403', 瑤: '01f76922627822073f24827f20874907f',
    闕: '7df4517df4517df4917dd5295497d5523', 雷: '3fe0207ff5294a50203fe2223fe2223fe', 閣: '7df4517df4517ff4895714895fd4894fb',
    帥: '2087884bf4a97a94297a94a94a97ab408', 石: '7ff0200200200400fe1826820820820fe', 場: '27e24227e74227f2202ff225249791026',
  },
  bits(ch) { const s = Glyph201.F[ch]; if (!s) return null; const o = []; for (let i = 0; i < 33; i += 3) o.push(parseInt(s.substr(i, 3), 16)); return o; },
  // 一排字（o.v 直排）。ink 給兩個顏色就上亮下暗；o.gap 字跟字的距離
  text(g, str, x, y, ink, o) {
    o = o || {}; const gap = o.gap == null ? 1 : o.gap, two = Array.isArray(ink);
    [...str].forEach((ch, k) => {
      const b = Glyph201.bits(ch); if (!b) return;
      const x0 = o.v ? x : x + k * (11 + gap), y0 = o.v ? y + k * (11 + gap) : y;
      for (let j = 0; j < 11; j++) { g.fillStyle = two ? ink[j < 5 ? 0 : 1] : ink; for (let i = 0; i < 11; i++) if (b[j] >> (10 - i) & 1) g.fillRect(x0 + i, y0 + j, 1, 1); }
    });
  },
  size(str, o) { o = o || {}; const n = [...str].length, gap = o.gap == null ? 1 : o.gap, L = n * 11 + (n - 1) * gap, p = o.pad == null ? 2 : o.pad; return o.v ? { w: 11 + p * 2 + 2, h: L + p * 2 + 2 } : { w: L + p * 2 + 4, h: 11 + p * 2 }; },
  // 匾：cx 中心、y 上緣。o.bg 底色、o.gold 框、o.ink 字、o.red 兩角繫紅綢
  plaque(g, cx, y, str, o) {
    o = o || {};
    const s = Glyph201.size(str, o), x = Math.round(cx - s.w / 2), bg = o.bg || '#1e100a', gd = o.gold || ['#ffe08a', '#d8a83c', '#8e6420'], R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    y = Math.round(y);
    if (!o.flat) R('rgba(16,8,4,0.34)', x + 1, y + 1, s.w, s.h);
    R(gd[1], x, y, s.w, s.h); R(gd[0], x, y, s.w, 1); R(gd[0], x, y, 1, s.h); R(gd[2], x, y + s.h - 1, s.w, 1); R(gd[2], x + s.w - 1, y, 1, s.h);
    R(bg, x + 1, y + 1, s.w - 2, s.h - 2);
    if (o.red) for (const [a, d] of [[x - 1, 1], [x + s.w - 1, -1]]) { R('#d83a2c', a, y - 1, 3, 3); R('#a81e1c', a + (d > 0 ? 0 : 1), y + 2, 2, 6); R('#d83a2c', a + (d > 0 ? 0 : 2), y + 2, 1, 7); }
    Glyph201.text(g, str, x + (s.w - (o.v ? 11 : s.w - 4 - (o.pad == null ? 2 : o.pad) * 2)) / 2 | 0, y + (o.v ? (o.pad == null ? 2 : o.pad) + 1 : (s.h - 11) / 2), o.ink || ['#ffeeb0', '#f0c456'], o);
    return { x, y, w: s.w, h: s.h };
  },
};

const Pic201 = (() => {
  const C = {};
  return (key, w, h, fn) => {
    let c = C[key]; if (c) return c;
    c = C[key] = PX.canvas(w, h); const g = c.getContext('2d', { willReadFrequently: true });   // 放在一般記憶體：特效描邊那一遍也畫在一般記憶體上，放在顯示卡的話每貼一次都要搬回來
    fn((col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g);
    return c;
  };
})();

// ---------- 燈光：一格一格的圓暈（四階，邊緣用棋盤點過渡，不用平滑漸層） ----------
const Lamp201 = {
  L: [],
  // rgb '255,180,80'、a 最亮的地方多不透明
  halo(rx, ry, rgb, a) {
    return Pic201(`halo|${rx}|${ry}|${rgb}|${a}`, rx * 2 + 1, ry * 2 + 1, (R) => {
      const B = [0, 0.5, 0.75, 0.25];   // 2×2 點陣門檻
      for (let y = 0; y <= ry * 2; y++) for (let x = 0; x <= rx * 2; x++) {
        const d = Math.hypot((x - rx) / (rx + 0.5), (y - ry) / (ry + 0.5)); if (d >= 1) continue;
        const v = (1 - d) * 4, k = Math.floor(v + B[(x & 1) + (y & 1) * 2] * 0.9);
        if (k > 0) R(`rgba(${rgb},${(a * Math.min(4, k) / 4).toFixed(3)})`, x, y, 1, 1);
      }
    });
  },
  draw(g, x, y, rx, ry, rgb, a) { g.drawImage(Lamp201.halo(rx, ry, rgb, a), Math.round(x) - rx, Math.round(y) - ry); },
  // 畫燈的地方呼叫：x, y 是燈的中心。k：big 宮燈、sm 小燈、jade 琉璃燈；fl 落在地上的光有多高（0 沒有）
  add(x, y, k, fl) { if (x >= SCENE.F2) x -= SCENE.F2; if (Lamp201.L.length < 40) Lamp201.L.push([Math.round(x), Math.round(y), k, fl || 0]); },
  // 天色變暗以後才畫（drawAmbient 最後呼叫）；白天只清掉名單。
  // 燈的位置不會變，整間店的光合成一張存著（燭火一閃一閃分三張輪流），每一格只貼一次
  C: new Map(),
  flush(g, min) {
    const L = Lamp201.L; if (!L.length) return; Lamp201.L = [];
    if (min <= 17 * 60 && min >= 7 * 60) return;
    const k0 = min > 18 * 60 || min < 6 * 60 ? 1 : 0.55, fk = Math.floor(ANIM.t * 5) % 3, key = k0 + '|' + fk + '|' + L.join('|');
    let c = Lamp201.C.get(key);
    if (!c) {
      if (Lamp201.C.size > 11) Lamp201.C.clear();
      c = document.createElement('canvas'); c.width = 320; c.height = 180; const b = c.getContext('2d');
      for (const [x, y, k, fl] of L) {
        const rgb = k === 'jade' ? '150,240,220' : '255,184,92'; b.globalAlpha = k0 * (0.92 + ((fk + x) % 3) * 0.04);
        if (fl) Lamp201.draw(b, x, y + fl, 26, 9, rgb, 0.16);
        if (k === 'sm') Lamp201.draw(b, x, y, 5, 5, rgb, 0.34);
        else { Lamp201.draw(b, x, y, 17, 15, rgb, 0.3); b.fillStyle = k === 'jade' ? '#d8fff4' : '#ffe9a0'; b.fillRect(x - 1, y - 2, 3, 4); }
      }
      Lamp201.C.set(key, c);
    }
    g.globalAlpha = 1; g.drawImage(c, 0, 0);
  },
};

// ---------- 大堂和二樓的擺設 ----------
const Inn201 = {
  // 圓木凳：x, y 是凳面左上角（6×4 的位置跟以前一樣）；五級起鋪紅墊子
  stool(g, x, y, lv) {
    const red = lv >= 5;
    g.drawImage(Pic201('stool' + red, 8, 7, (R) => {
      const [hi, c, lo, leg] = red ? ['#e06a52', '#b8382c', '#7e1e1a', '#3a120c'] : ['#c0905e', '#9a6c42', '#6c4628', '#332013'];
      R('rgba(24,10,4,0.24)', 1, 5, 7, 2);
      R(leg, 1, 3, 1, 3); R(leg, 6, 3, 1, 3); R(leg, 3, 4, 2, 2);
      R(lo, 0, 1, 8, 2); R(lo, 1, 3, 6, 1); R(c, 1, 0, 6, 2); R(c, 0, 1, 8, 1); R(hi, 2, 0, 4, 1); R(hi, 1, 1, 2, 1);
      if (red) R('#e0b048', 1, 3, 6, 1);
    }), Math.round(x) - 1, Math.round(y) - 1);
  },
  // 候客長凳：直的一條，靠左牆；五級起有坐墊
  bench(g, lv) {
    const red = lv >= 5, wood = lv >= 3;
    g.drawImage(Pic201('bench' + red + wood, 10, 61, (R) => {
      R('rgba(20,8,4,0.2)', 8, 4, 2, 55); R('rgba(20,8,4,0.2)', 2, 59, 7, 2);
      R('#2e1a10', 1, 56, 2, 4); R('#2e1a10', 5, 56, 2, 4); R('#4a2c18', 1, 57, 1, 2);
      R('#3a2214', 0, 0, 8, 57); R('#8e6240', 1, 1, 6, 53); R('#ae7e54', 1, 1, 1, 53); R('#6e482c', 6, 1, 1, 53); R('#734c2e', 4, 1, 1, 53);
      for (const y of [1, 18, 36, 53]) { R('#5a3820', 1, y, 6, 1); R('#a97a50', 1, y + 1, 6, 1); }
      R('#5a3820', 1, 54, 6, 2);
      if (red) for (const [y, h] of [[4, 12], [21, 13], [39, 12]]) { R('#7e1e1a', 1, y, 6, h); R('#b8302a', 1, y, 5, h - 1); R('#d8503e', 1, y, 1, h - 1); R('#e0b048', 1, y, 6, 1); R('#e0b048', 1, y + h - 1, 6, 1); }
    }), 3, 104);
  },
  // 出菜櫃台：檯面看得到木紋，五個出菜口各一塊托盤墊
  pass(g, lv) {
    const gold = lv >= 5;
    g.drawImage(Pic201('pass' + gold, 12, 106, (R) => {
      const [e, c, hi, lo] = gold ? ['#3a140c', '#8a4428', '#b8683e', '#5e2616'] : ['#33200f', '#8a5e3c', '#b0824e', '#5c3a20'];
      R(e, 1, 0, 10, 104); R(c, 2, 1, 8, 97); R(hi, 2, 1, 1, 97); R(hi, 2, 1, 8, 1); R(lo, 9, 1, 1, 97);
      for (let y = 6; y < 96; y += 7) { R(lo, 4 + (y * 5) % 4, y, 1, 3); R(hi, 3 + (y * 3) % 5, y + 3, 1, 2); }
      for (let i = 0; i < 5; i++) { const y = 13 + i * 16; R('#3e2414', 2, y, 8, 7); R(gold ? '#c8983c' : '#a07a4a', 3, y, 6, 6); R('#5e3c22', 4, y + 1, 4, 4); R(gold ? '#8a5a2a' : '#7a5636', 4, y + 1, 4, 1); }
      R(lo, 2, 98, 8, 5); R(hi, 2, 98, 8, 1); R(e, 5, 100, 2, 3); if (gold) R('#e0b048', 2, 99, 8, 1);
    }), 233, 49);
  },
  // 灶台：磚砌的灶身、圓鍋、灶口。x, y 是 SCENE.stoves 的位置；火和蒸氣照舊由呼叫的人畫
  stove(g, x, y, lv) {
    const two = lv >= 4, gold = lv >= 5;
    g.drawImage(Pic201('stove' + two + gold, 22, 23, (R) => {
      const [b, bh, bl, top, th] = two ? ['#7a5442', '#94694f', '#553628', '#a5744e', '#c08e64'] : ['#6a4836', '#84604a', '#48301f', '#92643f', '#ae7e54'];
      R('rgba(20,10,6,0.25)', 1, 21, 20, 2);
      R('#26150c', 0, 0, 21, 21); R(top, 1, 1, 19, 9); R(th, 1, 1, 19, 1); R(th, 1, 1, 1, 9);
      R(b, 1, 10, 19, 10); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const bx = 1 + i * 4 + (r % 2) * 2 - (r % 2 ? 2 : 0); R(bh, Math.max(1, bx), 10 + r * 3, 3, 1); R(bl, Math.max(1, Math.min(19, bx + 3)), 10 + r * 3, 1, 3); } R(bl, 1, 12, 19, 1); R(bl, 1, 15, 19, 1); R(bl, 1, 18, 19, 1);
      // 鍋：鍋沿一圈亮、裡面黑、左上反光，兩邊有耳
      const rim = gold ? '#d89250' : '#8a8c94', rh = gold ? '#f8c888' : '#c0c4cc';
      R('#17181c', 4, 2, 13, 7); R('#17181c', 3, 3, 15, 5); R(rim, 5, 2, 11, 1); R(rim, 3, 4, 1, 2); R(rim, 17, 4, 1, 2); R(rim, 4, 3, 1, 1); R(rim, 16, 3, 1, 1); R(rim, 4, 6, 1, 1); R(rim, 16, 6, 1, 1); R(rim, 5, 7, 11, 1); R(rh, 5, 2, 5, 1);
      R('#26272e', 5, 3, 11, 4); R('#3c3e48', 6, 3, 5, 1); R('#4e515c', 6, 4, 2, 1); R('#26150c', 1, 4, 2, 2); R('#26150c', 18, 4, 2, 2);
      // 灶口
      R(bl, 4, 11, 13, 9); R('#a08468', 4, 11, 13, 1); R('#1c0c08', 5, 12, 11, 8); R('#1c0c08', 6, 11, 9, 1); R('#3a1a10', 6, 18, 9, 2);
      if (gold) R('#e0b048', 1, 9, 19, 1);
    }), x - 10, y - 9);
  },
  // 還沒開的灶：冷灶，木蓋蓋著，旁邊堆柴
  coldStove(g, x, y) {
    g.drawImage(Pic201('cold', 22, 22, (R) => {
      R('rgba(20,10,6,0.22)', 1, 20, 20, 2);
      R('#33291f', 1, 2, 19, 18); R('#6f6357', 2, 3, 17, 7); R('#85786a', 2, 3, 17, 1);
      R('#574b40', 2, 10, 17, 9); for (let r = 0; r < 3; r++) { R('#6c5f52', 2, 10 + r * 3, 17, 1); for (let i = 0; i < 4; i++) R('#3e342b', 5 + i * 4 - (r % 2) * 2, 10 + r * 3, 1, 3); R('#3e342b', 2, 12 + r * 3, 17, 1); }
      // 木蓋
      R('#3a2616', 4, 3, 13, 6); R('#3a2616', 3, 4, 15, 4); R('#94683e', 5, 3, 11, 5); R('#94683e', 4, 4, 13, 3); R('#b4865a', 5, 3, 9, 1); R('#6e4a2a', 8, 4, 1, 4); R('#6e4a2a', 12, 4, 1, 4); R('#3a2616', 9, 5, 3, 2); R('#c09a68', 9, 5, 3, 1);
      // 灶口塞著柴
      R('#1e1610', 5, 12, 11, 7); for (const [a, b] of [[6, 16], [9, 16], [12, 16], [7, 13], [11, 13]]) { R('#7a5230', a, b, 3, 3); R('#c8a070', a, b, 2, 2); R('#8e6840', a + 1, b + 1, 1, 1); }
    }), x - 10, y - 8);
  },
  // 一級牆角的蜘蛛網（從牆角拉出三條絲，中間三圈，垂一隻小蜘蛛）
  web(g) {
    g.drawImage(Pic201('web', 20, 18, (R) => {
      const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) R(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
      const c = 'rgba(232,224,210,0.5)', d = 'rgba(232,224,210,0.3)';
      line(0, 0, 14, 0, c); line(0, 0, 0, 14, c); line(1, 1, 10, 10, c);
      for (const n of [4, 8, 12]) { const m = Math.round(n * 0.58); line(n, 1, m + 1, m - 1, d); line(m - 1, m + 1, 1, n, d); }
      line(16, 0, 16, 7, d); R('#1a120e', 15, 8, 3, 3); R('#3a2a20', 16, 8, 1, 1); for (const [x, y] of [[14, 7], [18, 7], [14, 11], [18, 11]]) R('#1a120e', x, y, 1, 1);
    }), 0, 3);
  },
};

// ===== [v201art] 買了裝潢才有的擺設：金字招牌、說書台、雅座包廂的門簾、帳房書架、祖師爺神龕 =====
Object.assign(Inn201, {
  // 金字招牌：五級以後掛在二樓迴廊的欄杆前面，站在樓上的客人會被招牌擋住下半身
  goldSign(g, n) {
    g.drawImage(Pic201('goldsign' + n, 63, 23, (R, c) => {
      for (const x of [12, 50]) { R('#5a4420', x, 0, 1, 4); R('#d8a83c', x, 1, 1, 1); }   // 掛鉤
      if (n >= 2) { R('#8e6420', 2, 2, 59, 19); R('#ffe08a', 2, 2, 59, 1); R('#ffe08a', 2, 2, 1, 19); R('#6a4614', 2, 20, 59, 1); R('#6a4614', 60, 2, 1, 19); }
      Glyph201.plaque(c, 31.5, 4, '雲來客棧', { bg: n >= 2 ? '#3a0c0a' : '#22120a', ink: ['#fff0b4', '#f4c24a'], flat: n >= 2 });
      if (n >= 2) {   // 紅綢：中間一朵、兩邊垂下來
        for (const [x, d] of [[1, 1], [58, -1]]) { R('#a81e1c', x, 1, 4, 13); R('#d83a2c', x, 1, 2, 12); R('#f06a50', x + (d > 0 ? 0 : 1), 2, 1, 8); R('#e0b048', x, 14, 4, 1); R('#e0b048', x, 15, 1, 2); R('#e0b048', x + 3, 15, 1, 2); }
        R('#a81e1c', 27, 0, 9, 5); R('#d83a2c', 28, 0, 7, 4); R('#f06a50', 29, 1, 2, 1); R('#8a1614', 31, 1, 1, 3);
      } else R('rgba(16,8,4,0.3)', 4, 19, 56, 2);
    }), 107, 7);
  },
  // 說書台：鋪紅桌布的書案，案上醒木、摺扇、茶盞；第二級後面多一扇屏風、台面鋪紅毯
  teller(g, n, lv) {
    const cx = lv >= 4 ? 150 : 142, y = lv >= 4 ? 30 : 29;
    g.drawImage(Pic201('teller' + n, 40, 25, (R, c) => {
      R('rgba(20,8,4,0.24)', 1, 23, 39, 2);
      if (n >= 2) {   // 三摺屏風
        for (const [x, w] of [[3, 10], [13, 14], [27, 10]]) { R('#3a1c10', x, 0, w, 16); R('#7a4424', x, 0, w, 1); R('#e8dcc0', x + 1, 2, w - 2, 13); R('#9ab4a8', x + 1, 10, w - 2, 5); R('#6c8c82', x + 2, 12, w - 4, 3); R('#c89c44', x, 0, 1, 1); R('#c89c44', x + w - 1, 0, 1, 1); }
        R('#d84a68', 5, 5, 2, 2); R('#d84a68', 8, 7, 1, 1); R('#4a2c1c', 6, 7, 1, 3); R('#5a8a6a', 31, 5, 1, 8); R('#5a8a6a', 33, 4, 1, 9); R('#7ab08a', 32, 6, 1, 1); R('#7ab08a', 34, 7, 1, 1);
      } else {        // 後面一張官帽椅
        R('#3a1c10', 15, 0, 10, 8); R('#6e3c20', 16, 1, 8, 6); R('#8a5230', 16, 1, 8, 1); R('#3a1c10', 14, 0, 12, 1); R('#3a1c10', 19, 2, 2, 5);
      }
      // 台座
      R('#2e180c', 0, 17, 40, 7); R('#9a6a3e', 1, 17, 38, 3); R('#b8844e', 1, 17, 38, 1); R('#6a4022', 1, 20, 38, 3); R('#4a2a16', 1, 20, 38, 1);
      if (n >= 2) { R('#8e1e1a', 3, 17, 34, 3); R('#b8302a', 4, 17, 32, 2); R('#e0b048', 1, 22, 38, 1); for (let x = 4; x < 37; x += 5) R('#e0b048', x, 21, 2, 1); }
      else for (let x = 5; x < 37; x += 6) R('#855632', x, 21, 3, 1);
      // 書案：紅桌布正面一個「書」字
      R('#2a0e0a', 9, 4, 22, 17); R('#7a4424', 10, 4, 20, 3); R('#a4683c', 10, 4, 20, 1);
      R('#8e1e1a', 10, 7, 20, 13); R('#b02a24', 10, 7, 20, 11); R('#c84438', 10, 7, 20, 1); R('#8e1e1a', 12, 8, 1, 11); R('#8e1e1a', 27, 8, 1, 11);
      Glyph201.text(c, '書', 14, 8, ['#ffe08a', '#e8b84a']);
      R('#e0b048', 10, 19, 20, 1); for (let x = 10; x < 30; x += 2) R('#e0b048', x, 20, 1, 1);
      // 醒木、摺扇、茶盞
      R('#2e180c', 11, 3, 4, 2); R('#6e3c20', 11, 3, 4, 1);
      R('#f4ecd6', 17, 2, 5, 1); R('#e4d4b0', 18, 3, 3, 1); R('#8a5230', 19, 4, 1, 1); R('#d84a68', 18, 2, 1, 1);
      R('#f4f4f0', 25, 2, 4, 2); R('#4a76c4', 26, 3, 2, 1); R('#c8ccd4', 26, 4, 2, 1);
    }), cx - 20, y);
  },
  // 雅座包廂：牆上的門洞掛珠簾，裡頭點著燈。四級起在迴廊底下，只看得到門的下半截
  vip(g, n, lv) {
    const low = lv >= 4, H = low ? 15 : 35, Wd = low ? 17 : 14;
    g.drawImage(Pic201('vip' + n + low, Wd, H, (R) => {
      const top = low ? 1 : 6;
      R(n >= 2 ? '#8a2a1e' : '#4a2414', 0, 0, Wd, H); R(n >= 2 ? '#c0503a' : '#7a4426', 0, 0, 1, H); R(n >= 2 ? '#e0b048' : '#7a4426', 0, 0, Wd, 1);
      R('#1c0c08', 2, top, Wd - 4, H - top); R('#4a2412', 3, top + 2, Wd - 6, H - top - 2); R('#7a4420', 4, H - 6, Wd - 8, 6); R('#ffd27a', (Wd >> 1) - 1, H - 9, 3, 3); R('#fff0b8', Wd >> 1, H - 8, 1, 1);
      if (!low) { R('#22120a', 2, 1, Wd - 4, 4); R('#e0b048', 3, 2, Wd - 6, 2); R('#a02a2a', 5, 2, Wd - 10, 2); }
      // 珠簾：一串一串，兩邊長中間短，像被撥開一條縫
      const A = n >= 2 ? ['#d8fff4', '#5ab8a0', '#2e8a78'] : ['#ffe8a8', '#d8a848', '#9a6c24'];
      for (let x = 2, k = 0; x < Wd - 2; x += 2, k++) {
        const e = Math.abs(x - (Wd - 1) / 2) / (Wd / 2), L = Math.round((H - top) * (0.52 + 0.42 * e)) - 1;
        for (let y = 0; y < L; y++) R(y % 3 === 2 ? A[2] : (y + k) % 3 ? A[1] : A[0], x, top + y, 1, 1);
        R(n >= 2 ? '#d83a2c' : A[0], x, top + L, 1, 1);
      }
      R(n >= 2 ? '#e0b048' : '#c89c44', 2, top, Wd - 4, 1);
    }), low ? 45 : 46, low ? 30 : 9);
  },
  // 帳房書齋：一排線裝書、卷軸、帳冊、算盤。二、三級是靠牆的高書架，四級起是迴廊底下的矮櫃
  study(g, n, lv) {
    const low = lv >= 4, Wd = low ? 21 : 15, H = low ? 17 : 38;
    g.drawImage(Pic201('study' + n + low, Wd, H, (R) => {
      const fr = n >= 2 ? ['#5a1c12', '#9a4228', '#c0643e'] : ['#33200f', '#7a5030', '#a07044'];
      R('rgba(20,8,4,0.22)', 1, H - 1, Wd - 1, 1); R(fr[0], 0, 0, Wd, H - 1); R(fr[1], 1, 1, Wd - 2, H - 3); R(fr[2], 0, 0, Wd, 1); R(n >= 2 ? '#e0b048' : fr[2], 1, 1, Wd - 2, 1);
      const B = [['#3a5a8a', '#5a7eb0'], ['#7a3028', '#a44a3c'], ['#3e6a58', '#5e8e78'], ['#8a6a34', '#b08c4c'], ['#4a3e6a', '#6c5e90']];
      const pile = (x, y, w, k) => { for (let i = 0; i < k; i++) { const c = B[(x + y + i * 2) % 5]; R(c[0], x, y - i * 2, w, 1); R('#efe6cc', x, y - i * 2 - 1, w, 1); R(c[1], x, y - i * 2 - 1, 1, 1); } };
      const up = (x, y, h, k) => { for (let i = 0; i < k; i++) { const c = B[(x + i) % 5]; R(c[0], x + i * 2, y - h + 1, 2, h); R(c[1], x + i * 2, y - h + 1, 1, h); R('#efe6cc', x + i * 2, y - h + 3, 2, 1); } };
      const roll = (x, y) => { R('#efe6cc', x, y - 1, 3, 2); R('#c8b888', x + 1, y - 1, 1, 1); R('#8a3a28', x, y + 1, 1, 1); };
      const rows = low ? [[8, 0], [15, 1]] : [[9, 0], [17, 1], [25, 2], [33, 3]];
      for (const [y, k] of rows) {
        R('#1e120a', 1, y - (low ? 5 : 6), Wd - 2, low ? 6 : 7); R(fr[2], 1, y + 1, Wd - 2, 1);
        if (k === 0) { up(2, y, 5, 3); pile(9, y, 5, 2); if (low) { roll(15, y - 1); roll(16, y - 3); } }
        else if (k === 1) { pile(2, y, 6, 2); up(9, y, 5, 2); if (low) { R('#5a3820', 14, y - 3, 5, 4); R('#e8c070', 15, y - 2, 3, 1); R('#c83a2a', 15, y - 1, 1, 1); R('#c83a2a', 17, y - 1, 1, 1); } }
        else if (k === 2) { roll(2, y - 1); roll(5, y - 1); roll(3, y - 3); up(9, y, 5, 2); }
        else { pile(2, y, 5, 3); R('#5a3820', 8, y - 3, 5, 4); R('#e8c070', 9, y - 2, 3, 1); R('#c83a2a', 9, y - 1, 1, 1); R('#c83a2a', 11, y - 1, 1, 1); }
      }

    }), low ? 172 : 197, low ? 28 : 4);
    if (n >= 2 && !low) g.drawImage(Pic201('studyVase', 5, 6, (R) => { R('#eef2f8', 1, 1, 3, 5); R('#cfd8e6', 3, 1, 1, 5); R('#2f58a8', 1, 3, 3, 1); R('#eef2f8', 0, 2, 5, 3); R('#2f58a8', 0, 3, 2, 1); R('#4e8e44', 2, 0, 1, 1); }), 202, -1);
  },
  // 祖師爺神龕：廚房牆上的紅漆小龕，供著祖師爺；燭火會晃、香煙往上飄
  shrine(g, n) {
    const x0 = 290, y0 = 2;
    g.drawImage(Pic201('shrine' + n, 27, 36, (R) => {
      const gd = n >= 2;
      R('rgba(16,6,2,0.3)', 1, 34, 26, 2);
      // 簷頂
      R('#2a1a1e', 2, 0, 23, 2); R(gd ? '#d8a83c' : '#4a3a42', 3, 0, 21, 1); R('#2a1a1e', 0, 2, 27, 2); R(gd ? '#e8bc50' : '#5e4a54', 1, 2, 25, 1); R('#e0b048', 0, 1, 1, 2); R('#e0b048', 26, 1, 1, 2);
      for (let x = 4; x < 24; x += 3) R(gd ? '#a87a24' : '#33242c', x, 1, 1, 2);
      // 龕身
      R('#3a0e0a', 2, 4, 23, 26); R('#8e221a', 3, 4, 21, 25); R('#b83a2a', 3, 4, 1, 25); R('#b83a2a', 23, 4, 1, 25);
      R('#e0b048', 5, 5, 17, 1); R('#1a0a08', 5, 6, 17, 18); R('#4a1c10', 6, 7, 15, 16); R('#6a2e16', 7, 9, 13, 14);
      R('#e0b048', 5, 6, 1, 18); R('#e0b048', 21, 6, 1, 18);
      // 祖師爺（白鬍子、官帽、紅袍）
      R('#1e1420', 11, 9, 5, 2); R('#1e1420', 9, 10, 9, 1); R('#e8bc94', 11, 11, 5, 3); R('#2a1a14', 12, 12, 1, 1); R('#2a1a14', 14, 12, 1, 1);
      R('#f4f0e8', 11, 14, 5, 2); R('#f4f0e8', 12, 16, 3, 2); R('#d8482e', 9, 15, 2, 7); R('#d8482e', 16, 15, 2, 7); R('#c0361f', 10, 16, 7, 7); R('#f4f0e8', 12, 16, 3, 2); R('#e0b048', 10, 19, 7, 1); R('#8e221a', 8, 18, 1, 5); R('#8e221a', 18, 18, 1, 5);
      // 供桌
      R('#3a0e0a', 1, 24, 25, 7); R('#a4502e', 2, 24, 23, 2); R('#cc7a48', 2, 24, 23, 1); R('#8e221a', 2, 26, 23, 4); R('#e0b048', 2, 29, 23, 1); for (let x = 4; x < 24; x += 4) R('#e0b048', x, 27, 2, 1);
      R('#3a0e0a', 3, 31, 2, 3); R('#3a0e0a', 22, 31, 2, 3);
      // 香爐、燭台
      R('#8a6a2c', 11, 21, 5, 3); R('#d8b050', 11, 21, 5, 1); R('#5a441c', 12, 24, 3, 1);
      for (const x of [6, 20]) { R('#e0b048', x - 1, 23, 3, 1); R('#d83a2c', x, 19, 1, 4); }
      if (gd) { R('#e8842a', 8, 22, 2, 2); R('#f4a848', 8, 22, 1, 1); R('#d8482e', 17, 22, 2, 2); R('#f07a5a', 17, 22, 1, 1); for (const x of [3, 22]) { R('#d83a2c', x, 5, 2, 8); R('#f06a50', x, 5, 1, 7); R('#e0b048', x, 13, 2, 1); } }
    }), x0, y0);
    const k = Math.floor(ANIM.t * 5);   // 燭火、香煙
    for (const [x, d] of [[6, 0], [20, 1]]) { g.fillStyle = '#ff9a30'; g.fillRect(x0 + x, y0 + 17, 1, 2); g.fillStyle = '#fff0a0'; g.fillRect(x0 + x + ((k + d) % 3 === 0 ? 1 : 0), y0 + 17 - ((k + d) % 2), 1, 1); }
    for (let i = 0; i < 4; i++) { const p = (k * 0.5 + i * 3) % 12; g.fillStyle = `rgba(226,222,232,${(0.6 - p * 0.045).toFixed(2)})`; g.fillRect(x0 + 13 + Math.round(Math.sin(p * 0.9 + i) * 1.4), y0 + 20 - Math.floor(p), 1, 1); }
  },
  // 屋裡買了裝潢才有的東西，一次畫完（drawInnBackground 呼叫）
  decor(g, lv, d) {
    const L = (id) => DecorLv.lvOf(d[id], id);
    if (d.study) Inn201.study(g, L('study'), lv);
    if (d.vip) Inn201.vip(g, L('vip'), lv);
    if (d.shrine) Inn201.shrine(g, L('shrine'));
    if (d.storyteller) Inn201.teller(g, L('storyteller'), lv);
  },
});

// ===== [v201art] 門前和後院買了裝潢才有的東西：迎客招牌、石獅、石燈籠、假山、溫泉 =====
//  art-05 的 paintFront、paintRest 畫背景時叫（背景有快取，裝潢變了 Yard201.key 會跟著變，背景才會重畫）；溫泉的熱氣、假山的水每格畫
const Yard201 = {
  key() { const d = (typeof G !== 'undefined' && G && G.decor) || {}; return ['sign', 'stonelamp', 'stonelion', 'rockery', 'hotspring'].map((k) => DecorLv.lvOf(d[k], k)).join(''); },
  lv(e, i) { return e.dec ? +e.dec[i] || 0 : 0; },
  // 一個字一點的圖；flip 左右相反
  pix(g, rows, pal, x, y, flip) { rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c) { g.fillStyle = c; g.fillRect(x + (flip ? s.length - 1 - i : i), y + j, 1, 1); } } }); },
  noise(x, y, k) { let n = Math.imul(x + 311, 374761393) ^ Math.imul(y + 97, 668265263) ^ Math.imul((k || 0) + 13, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; },
  // 石獅：捲毛大頭、張嘴、一隻腳踩繡球，坐在石座上。x 中間、y 石座底；n 0 五級以後本來就有的、1 買的（頸上繫紅綢）、2 鎏金
  LION: [
    '....KKKKKKKK.....',
    '..KKhmKhmKhmKK...',
    '.KhmhhmhhmhhmhK..',
    '.KmhKmhhhhmKhmlK.',
    'KhmKhhhhhhhhKhmK.',
    'KmhKhKKhhKKhKmlK.',
    'KhmKheehheehKhlK.',
    'KmhKhhhmmhhhKmlK.',
    '.KhKmhKKKKhmKhK..',
    '.KmhKrrrrrrKmlK..',
    '..KhKwrrrrwKhK...',
    '..KmhKKKKKKhlK...',
    '..KsssssssssdK...',
    '.KhhmsgGgsmmllK..',
    '.KhhmmgGgmmmllK..',
    'KhhmmmmmmmmmlllK.',
    'KhmKhhmmmKKKKllK.',
    'KhmKhhmmKoOoxKlK.',
    'KhmKhhmmKOoooKlK.',
    'KhhKhhmlKxoOoKlK.',
    '.KKKhhmlKKKKKKKK.',
    '...KKKKKK........',
  ],
  lion(g, x, y, facing, n) {
    x = Math.round(x); y = Math.round(y); const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    const gd = n >= 2, pal = { K: '#4c4840', h: '#dcd8ca', m: '#b6b1a2', l: '#8c877a', e: '#2a2620', r: '#9c3a30', w: '#f4f0e4', o: '#c8c3b4', O: '#8c877a', x: '#6a665a', s: '#b6b1a2', d: '#8c877a', g: '#b6b1a2', G: '#8c877a' };
    if (n >= 1) Object.assign(pal, { s: '#d23a2c', d: '#9c241c', g: '#e8b84a', G: '#fff0b0', o: '#e8583e', O: '#f0c050', x: '#a8281e' });
    R('rgba(20,14,10,0.3)', -9, -1, 19, 2);
    // 石座：上下兩層，中間束腰
    R('#4c4840', -8, -7, 17, 7); R('#b6b1a2', -7, -6, 15, 2); R('#dcd8ca', -7, -6, 15, 1); R('#8c877a', -6, -4, 13, 2); R('#b6b1a2', -7, -2, 15, 1); R('#dcd8ca', -7, -2, 5, 1);
    if (gd) { R('#e8b84a', -6, -4, 13, 1); R('#a87824', -6, -3, 13, 1); } else for (let k = -5; k < 7; k += 3) R('#6a665a', k, -4, 1, 2);
    Yard201.pix(g, Yard201.LION, pal, x - 8, y - 28, facing < 0);
  },
  // 迎客招牌：立在門邊的直式木牌；第二級黑底金字、包金邊、繫紅綢
  board(g, x, y, n) {
    x = Math.round(x); y = Math.round(y); const gd = n >= 2, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    R('rgba(20,12,8,0.3)', -9, -1, 19, 2);
    R('#3a2214', -8, -4, 17, 3); R('#8a5c36', -7, -4, 15, 2); R('#b07e4c', -7, -4, 15, 1); R('#3a2214', -7, -8, 2, 5); R('#3a2214', 6, -8, 2, 5);   // 底座
    R(gd ? '#8e6420' : '#4a2c18', -8, -33, 17, 28); R(gd ? '#f0c456' : '#a87448', -8, -33, 17, 1); R(gd ? '#f0c456' : '#a87448', -8, -33, 1, 28);
    R(gd ? '#1c100c' : '#7a4c2a', -7, -32, 15, 26); if (!gd) { R('#8e5c36', -7, -32, 15, 1); R('#6a4024', -7, -20, 15, 1); R('#6a4024', 4, -31, 1, 24); }
    Glyph201.text(g, '迎客', x - 5, y - 31, gd ? ['#ffeaa0', '#f0c04c'] : ['#fff4d8', '#f0dcae'], { v: true, gap: 2 });
    // 小屋簷
    R('#2a1c1e', -11, -36, 23, 2); R('#2a1c1e', -8, -34, 17, 1); R(gd ? '#c8962e' : '#54424a', -10, -37, 21, 2); R(gd ? '#f4d070' : '#74606a', -8, -38, 17, 1); R('#2a1c1e', -7, -39, 15, 1); R(gd ? '#f4d070' : '#74606a', -11, -37, 1, 1); R(gd ? '#f4d070' : '#74606a', 11, -37, 1, 1);
    if (gd) for (const a of [-10, 9]) { R('#a81e1c', a, -34, 2, 9); R('#e04434', a, -34, 1, 8); R('#e8b84a', a, -25, 2, 1); }
  },
  // 第二級的石燈籠：兩層簷，鎏金寶頂
  lamp2(g, x, y, lit) {
    x = Math.round(x); y = Math.round(y); const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    const c = '#a09e94', hi = '#ccc9bd', lo = '#6e6b63', dp = '#4a4842';
    R('rgba(20,16,12,0.26)', -7, 0, 15, 2); R(dp, -6, -3, 13, 3); R(c, -5, -3, 11, 2); R(hi, -5, -3, 11, 1); R(dp, -4, -5, 9, 2); R(c, -3, -5, 7, 2); R(hi, -3, -5, 2, 2);
    R(dp, -2, -12, 5, 7); R(c, -1, -12, 3, 7); R(hi, -1, -12, 1, 7); R('#e0b048', -2, -9, 5, 1);
    R(dp, -5, -14, 11, 2); R(hi, -4, -14, 9, 1); R(dp, -4, -21, 9, 7); R(c, -3, -20, 7, 6); R(lit ? '#ffd878' : '#5a584f', -2, -19, 5, 4); if (lit) R('#fffbe4', -1, -18, 3, 2); R(dp, 0, -19, 1, 4);
    R(dp, -8, -22, 17, 1); R(lo, -7, -23, 15, 1); R(hi, -5, -24, 11, 1); R(c, -5, -23, 11, 1); R(dp, -8, -23, 1, 1); R(dp, 8, -23, 1, 1);
    R(dp, -3, -27, 7, 3); R(lit ? '#ffd878' : '#5a584f', -2, -27, 5, 2); R(dp, 0, -27, 1, 2); R(dp, -6, -28, 13, 1); R(hi, -4, -29, 9, 1); R(c, -3, -30, 7, 1); R('#e0b048', -1, -32, 3, 2); R('#fff0b0', 0, -33, 1, 2);
  },
  // 門前：石燈籠在兩旁、石獅在門兩邊、招牌在右手邊。dx、dw 門的左緣和寬；stone 是 art-05 的石燈籠
  front(g, e, dx, dw, GY, lit, meta, stone) {
    const [sg, lm, ln] = [0, 1, 2].map((i) => Yard201.lv(e, i)), y = GY + (e.lv >= 3 ? 5 : 3);
    if (lm && e.lv >= 2) for (const x of e.lv >= 5 ? [93, 227] : [95, 225]) { if (lm >= 2) Yard201.lamp2(g, x, y, lit); else stone(g, x, y, lit); meta.lamps.push({ x, y: y - 16, c: '#ffd074', rad: 13 }); }
    if (ln || e.lv >= 5) { Yard201.lion(g, dx - 17, GY + 6, 1, ln); Yard201.lion(g, dx + dw + 16, GY + 6, -1, ln); }
    if (sg) Yard201.board(g, e.lv >= 2 ? dx + dw + 35 : 114, GY + (e.lv >= 2 ? 5 : 2), sg);   // 一級的店面窄，放在最左邊才不會擋到匾
  },
  // 假山：高高低低的太湖石，石上有洞、苔、小松；水從石縫流下來（後面有池塘就流進池塘）。cx 中間、by 底
  rockery(g, cx, by, n, season) {
    const N = Yard201.noise, half = 27, H = (d) => 6 * Math.exp(-(d ** 2) / 420) + Math.max(4, 20 * Math.exp(-((d + 5) ** 2) / 46) + 12 * Math.exp(-((d - 13) ** 2) / 50) + 10 * Math.exp(-((d + 19) ** 2) / 34) + 9 * Math.exp(-((d - 23) ** 2) / 26));
    const pal = season === 3 ? ['#4a5058', '#6a727a', '#8a939a', '#aab2b6', '#cfd6d8'] : ['#44463e', '#62655a', '#838678', '#a5a796', '#cac9b6'];
    const top = {}, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R('rgba(20,16,10,0.28)', cx - half - 1, by, half * 2 + 3, 2);
    for (let d = -half; d <= half; d++) { const edge = Math.min(1, (half + 1 - Math.abs(d)) / 4); top[d] = Math.round(H(d) * edge + (N(d >> 1, 3) - 0.5) * 4); }
    const HOLE = [[-7, 14, 1, 3], [-3, 8, 2, 2], [12, 9, 2, 2], [-18, 7, 2, 2], [19, 5, 1, 1], [-11, 5, 1, 2]];
    for (let d = -half; d <= half; d++) for (let k = 0; k < Math.max(2, top[d]); k++) {
      const x = cx + d, y = by - 1 - k, t = Math.max(2, top[d]);
      if (k === t - 1 || Math.abs(d) === half) { R(k > t - 2 && (top[d - 1] || 0) < t ? pal[3] : '#34362f', x, y, 1, 1); continue; }
      const sl = (top[Math.min(half, d + 2)] - top[Math.max(-half, d - 2)]) / 4;   // 左邊的坡迎光
      let v = 0.5 + Math.max(-0.34, Math.min(0.34, sl * 0.16)) + (N(x >> 1, y >> 1, 5) - 0.5) * 0.55 + (N((x + y) >> 2, y >> 2, 8) - 0.5) * 0.4 - (1 - k / t) * 0.14;
      const h = HOLE.find(([hx, hy, rx, ry]) => ((d - hx) / (rx + 0.6)) ** 2 + ((k - hy) / (ry + 0.6)) ** 2 <= 1); if (h) { R(((d - h[0]) + (k - h[1])) > h[2] ? pal[1] : '#22241e', x, y, 1, 1); continue; }
      R(pal[v > 0.86 ? 4 : v > 0.64 ? 3 : v > 0.42 ? 2 : v > 0.2 ? 1 : 0], x, y, 1, 1);
    }
    // 石頂的雪或青苔
    for (let d = -half + 1; d < half; d++) { const y = by - Math.max(2, top[d]); if (season === 3) { R('#f2f7fa', cx + d, y, 1, 1 + (N(d, 9) > 0.45 ? 1 : 0)); } else if (N(d >> 1, 7) > 0.5) { R('#4e7e40', cx + d, y, 1, 1); if (N(d, 8) > 0.5) R('#74a855', cx + d, y, 1, 1); } }
    // 小松：從左邊的石縫斜出來
    R('#4a2e1c', cx - 15, by - 20, 2, 9); R('#6e4a2e', cx - 15, by - 20, 1, 8); R('#4a2e1c', cx - 18, by - 22, 4, 2); for (const [a, b, w] of [[-24, -23, 9], [-21, -26, 9], [-14, -20, 5]]) { R('#1e4428', cx + a, by + b + 1, w, 1); R(season === 3 ? '#8aa89c' : '#3a7a42', cx + a, by + b, w, 1); R(season === 3 ? '#f2f7fa' : '#62a858', cx + a + 1, by + b - 1, w - 3, 1); }
    // 石縫流水的石槽（水每格畫）
    R('#22241e', cx + 3, by - 13, 5, 2); for (let k = 0; k < 12; k++) { R(season === 3 ? '#d4e8f2' : '#3a5f74', cx + 4, by - 12 + k, 2, 1); if (season === 3 && k % 3) R('#ffffff', cx + 4, by - 12 + k, 1, 1); }   // 冬天結成冰
    if (n >= 2) {   // 第二級：山頂一座小亭、石邊多幾叢花
      const x = cx + 14, y = by - top[13] + 2; R('#2a1a16', x - 5, y - 1, 11, 2); R('#a89e8c', x - 5, y - 1, 11, 1); for (const a of [-4, 3]) { R('#8e2a1e', x + a, y - 8, 2, 7); R('#c4503a', x + a, y - 8, 1, 7); } R('#2a1a16', x - 1, y - 4, 3, 3); R('#d8b070', x - 1, y - 5, 3, 1);
      R('#16363a', x - 8, y - 9, 17, 2); R('#2e7a76', x - 7, y - 10, 15, 1); R('#48a89c', x - 5, y - 11, 11, 1); R('#2e7a76', x - 3, y - 12, 7, 1); R('#e8b84a', x, y - 14, 1, 2); R('#e8b84a', x - 9, y - 10, 1, 1); R('#e8b84a', x + 9, y - 10, 1, 1);
      if (season !== 3) for (const [a, b, c] of [[-24, -3, '#f090b0'], [-21, -2, '#f8d0dc'], [18, -3, '#f0c850'], [21, -2, '#f090b0'], [24, -3, '#f8e8a0'], [-8, -2, '#f0c850']]) { R('#3a7a42', cx + a - 1, by + b + 1, 4, 2); R(c, cx + a, by + b, 2, 1); R(c, cx + a + 1, by + b - 1, 1, 1); }
    }
  },
  // 溫泉：石頭圍起來的湯池，左邊竹管引水，池邊有木桶、手巾；第二級加竹籬和燈籠
  spring(g, cx, cy, n, season, lit, meta) {
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, N = Yard201.noise;
    const ov = (rx, ry, c, dy) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2)); R(c, cx - w, cy + y + (dy || 0), w * 2 + 1, 1); } };
    if (n >= 2) {   // 竹籬
      for (let x = cx - 29; x <= cx + 29; x += 3) { const h = 13 + (N(x, 4) > 0.5 ? 1 : 0); R('#5f6a34', x, cy - 9 - h, 2, h); R(N(x, 6) > 0.5 ? '#a8b060' : '#8f9a4c', x, cy - 9 - h, 1, h); R('#4a5228', x, cy - 9 - h + 6, 2, 1); }
      R('#6a4a28', cx - 30, cy - 19, 61, 1); R('#8e6a3c', cx - 30, cy - 13, 61, 1);
      for (const a of [-25, 25]) { R('#3a2418', cx + a, cy - 24, 1, 3); R('#e8b84a', cx + a - 2, cy - 21, 5, 1); R('#c82a22', cx + a - 2, cy - 20, 5, 5); R('#f0584a', cx + a - 1, cy - 19, 3, 3); if (lit) R('#ffe9a0', cx + a, cy - 19, 1, 3); R('#e8b84a', cx + a - 2, cy - 15, 5, 1); meta.lamps.push({ x: cx + a, y: cy - 18, c: '#ffb860', rad: 9 }); }
    }
    ov(28, 11, 'rgba(24,18,12,0.24)', 2); ov(27, 10, '#5a584f'); ov(25, 8, '#2f7f80'); ov(24, 7, '#54aeaa', 1); ov(20, 5, '#80cfc6', 1); ov(12, 2, '#b4ece0', 0);
    for (let d = -23; d <= 23; d++) R('#1f5f62', cx + d, cy - Math.round(8 * Math.sqrt(1 - (d / 26) ** 2)), 1, 2);   // 靠裡面那一側的池壁
    // 石頭：一塊一塊圍一圈
    const S = season === 3 ? ['#646c74', '#939ca2', '#c4ccd0', '#f2f7fa'] : ['#4e4c44', '#7e7b6e', '#a8a592', '#cfccb8'];
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + 0.12, x = Math.round(cx + Math.cos(a) * 27), y = Math.round(cy + Math.sin(a) * 10), w = 5 + Math.round(N(i, 2) * 3), h = 4 + Math.round(N(i, 5) * 2); if (Math.sin(a) < -0.96) continue;
      R('rgba(20,14,8,0.25)', x - (w >> 1), y + 2, w + 1, 1); R(S[0], x - (w >> 1), y + 2 - h, w, h); R(S[1], x - (w >> 1), y + 2 - h, w - 1, h - 1); R(S[2], x - (w >> 1) + 1, y + 2 - h, w - 3, 2); R(S[3], x - (w >> 1) + 1, y + 2 - h, 2, 1); if (season !== 3 && N(i, 7) > 0.6) R('#5a8a48', x - (w >> 1) + 1, y, 3, 1); }
    // 竹管
    R('#6a4a28', cx - 27, cy - 13, 2, 11); R('#8e6a3c', cx - 27, cy - 13, 1, 11); R('#5f6a34', cx - 30, cy - 12, 13, 2); R('#a8b060', cx - 30, cy - 12, 13, 1); R('#4a5228', cx - 24, cy - 12, 1, 2);
    // 木桶和手巾
    R('#4a2c18', cx + 18, cy + 5, 7, 6); R('#a8764a', cx + 19, cy + 5, 5, 5); R('#c8966a', cx + 19, cy + 5, 1, 5); R('#5a3820', cx + 18, cy + 7, 7, 1); R('#7fd0c8', cx + 19, cy + 4, 5, 1); R('#4a2c18', cx + 18, cy + 4, 1, 1); R('#4a2c18', cx + 24, cy + 4, 1, 1);
    R('#f4f0e6', cx + 5, cy + 9, 6, 2); R('#d8d2c2', cx + 5, cy + 11, 6, 1); R('#d0605a', cx + 9, cy + 9, 1, 2);
    meta.spring = { x: cx, y: cy };
  },
  // 每格畫的：溫泉的熱氣和竹管的水、假山流下來的水（同色的一次畫完，只換透明度）
  live(g, meta, t, season) {
    if (!meta.spring && !(meta.fall && season !== 3)) return;
    const k = Math.floor(t * 8), al = g.globalAlpha, col = (c) => { g.fillStyle = c; }, bx = (x, y, w, h) => g.fillRect(x, y, w, h);
    if (meta.spring) {
      const { x, y } = meta.spring;
      col('#a8e4dc'); bx(x - 18, y - 10, 1, 9); col('#ffffff'); for (let i = (3 - k % 3) % 3; i < 9; i += 3) bx(x - 18, y - 10 + i, 1, 1);
      bx(x - 20 + (k % 2), y - 1, 2, 1); col('#d8fff8'); bx(x - 17 - (k % 2), y, 2, 1);
      col('#ecfffa'); for (let i = 0; i < 4; i++) { const q = (t * 0.25 + i / 4) % 1; g.globalAlpha = al * 0.5 * (1 - q); bx(x - 14 + i * 9 - Math.round(q * 3), y + (i % 3) - 1, 4 + Math.round(q * 4), 1); }
      col('#f4f8fa');
      for (let i = 0; i < 9; i++) {   // 熱氣：一團一團往上飄、慢慢散開
        const q = (t * 0.16 + i * 0.111) % 1, sx = Math.round(x - 20 + ((i * 17) % 41) + Math.sin(t * 0.7 + i) * 3), sy = Math.round(y - 1 - q * 20), w = 3 + Math.round(q * 5);
        g.globalAlpha = al * Math.sin(q * Math.PI) * 0.5; bx(sx, sy, w, 2); bx(sx + 1, sy - 1, w - 2, 1); bx(sx + 1, sy + 2, Math.max(1, w - 3), 1);
      }
      g.globalAlpha = al;
    }
    if (meta.fall && season !== 3) {
      const { x, y, h } = meta.fall; col('#a8d8ec'); bx(x, y, 1, h); col('#78b8d8'); bx(x + 1, y, 1, h);
      col('#ffffff'); for (let i = (4 - k % 4) % 4; i < h; i += 4) bx(x, y + i, 1, 1); for (let i = (6 - k % 4) % 4; i < h; i += 4) bx(x + 1, y + i, 1, 1);
      bx(x - 1 - (k % 2), y + h, 2, 1); col('#d8f0fa'); bx(x + 2 + (k % 2), y + h, 2, 1);
    }
  },
};

// ===== [v201art] 劇情外景用的：溪邊的界碑、菊花 =====
const Scene201 = {
  // 菊花：一朵 5×5 的圓花球，左上亮、右下暗（重陽的山頂、巷尾小屋門口）
  mum(g, x, y, c, hi, lo) {
    x = Math.round(x); y = Math.round(y); const R = (k, a, b, w, h) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h || 1); };
    R(c, -1, -2, 3); R(c, -2, -1, 5, 3); R(c, -1, 2, 3); R(hi, -1, -2, 2); R(hi, -2, -1, 1, 2); R(hi, 0, 0, 1); R(hi, 1, -1, 1); R(lo, 2, 1, 1); R(lo, 0, 2, 2); R(lo, 1, 1, 1); R(lo, -1, 1, 1);
  },
  // 界碑：齊腰高的青石，三面都刻了字（正面、右面看得到）。x 中間、y 碑座底
  stele(g, x, y, day, snow) {
    const C = day ? ['#38434a', '#66757c', '#8d9ca1', '#aebbbd', '#cfdad9'] : ['#141a24', '#2a333f', '#3c4854', '#4e5c68', '#66747e'], ink = day ? '#4d5c64' : '#1c242e';
    const R = (k, a, b, w, h) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h || 1); };
    R(day ? 'rgba(20,30,18,0.26)' : 'rgba(0,0,0,0.38)', -20, -1, 43, 3);
    R(C[0], -18, -6, 38, 6); R(C[2], -17, -6, 28, 4); R(C[3], -17, -6, 28, 1); R(C[1], 11, -6, 8, 5); R(C[1], -17, -2, 28, 1);   // 碑座
    // 碑身：正面和右面
    R(C[0], -13, -28, 26, 23); R(C[0], -11, -30, 21, 2); R(C[2], -12, -28, 18, 22); R(C[2], -10, -29, 16, 1); R(C[1], 6, -28, 6, 22); R(C[1], 6, -29, 4, 1); R(C[3], -12, -28, 1, 21); R(C[3], -10, -29, 15, 1); R(C[4], -10, -29, 6, 1); R(C[4], -12, -28, 1, 7); R(C[0], 6, -28, 1, 22);
    // 刻的字：一個字 3×3，三直排；右面的字歪歪斜斜
    const G = [['#.#', '.#.', '#.#'], ['###', '.#.', '###'], ['.#.', '###', '.#.'], ['##.', '#.#', '##.'], ['###', '#.#', '#.#'], ['.##', '##.', '.##']];
    const put = (k, a, b, w) => G[k % 6].forEach((s, j) => { for (let i = 0; i < w; i++) if (s[i] === '#') { R(ink, a + i, b + j, 1); R(C[3], a + i, b + j + 1, 1); if (G[k % 6][j + 1] && G[k % 6][j + 1][i] === '#') R(ink, a + i, b + j + 1, 1); } });
    for (let c = 0; c < 3; c++) for (let r = 0; r < (c === 0 ? 3 : 4); r++) put(c * 5 + r * 2 + 1, 2 - c * 5, -26 + r * 5, 3);
    for (let r = 0; r < 5; r++) { R(day ? '#3a464e' : '#141a24', 8 + (r % 2), -26 + r * 4, 2); R(day ? '#3a464e' : '#141a24', 9, -25 + r * 4, 1 + (r % 2)); }
    // 裂紋、青苔
    R(C[1], -4, -29, 1, 2); R(C[1], -5, -27, 1, 1); R(C[1], -5, -26, 1, 2);
    if (!snow) for (const [a, b, w] of [[-12, -8, 5], [-11, -9, 3], [-17, -6, 6], [1, -6, 5], [9, -7, 4], [4, -30, 5], [-13, -20, 1]]) R(day ? '#5f8a4c' : '#24382a', a, b, w);
    else { R('#f2f6fa', -12, -32, 23, 3); R('#ffffff', -10, -33, 17, 1); R('#c4d2e0', -12, -29, 9, 1); R('#f2f6fa', -18, -8, 6, 2); R('#f2f6fa', 13, -8, 7, 2); }
    // 碑腳的草
    for (const [a, h] of [[-19, 6], [-17, 4], [-15, 7], [14, 5], [17, 8], [19, 5], [21, 6]]) { R(snow ? '#b8c8c0' : day ? '#4e7a3c' : '#16261a', a, 1 - h, 1, h); R(snow ? '#eef4f6' : day ? '#8ab25a' : '#26402c', a, 1 - h, 1, 2); }
  },
};

// ===== [v201art] 招式特效：線條對齊格子、刀光的筆觸 =====
// 早期的招式用畫布的平滑線條和旋轉畫，邊緣是半透明的，跟後來一格一格的特效放在一起看得出差別（12-21 的報告記下、當時沒做的那一項）。
// Explore.drawFx 畫一招的時候改叫 Hard201.run：那段期間 stroke、fill 和轉了角度的 fillRect 都改成一格一格填，各招的畫法一行都不用改。
const Hard201 = (() => {
  if (typeof CanvasRenderingContext2D === 'undefined') return { run: (g, f, e, p) => f(g, e, p) };
  const N = CanvasRenderingContext2D.prototype, W = 320, H = 180, TAU = Math.PI * 2, mask = new Uint8Array(W * H), rows = Array.from({ length: H }, () => []);
  let on = false, base = null, inv = null, path = [], cur = null, now = null, mx = null, held = null, deep = 0, at = 0;   // base 畫布原本的變形、inv 它的反矩陣、now 這一筆的變形，都是六個數字；deep 存了幾層
  const start = (x, y) => { cur = { p: [x, y], z: false }; path.push(cur); };
  const to = (x, y) => { if (cur) cur.p.push(x, y); else start(x, y); };
  // 記下來的點換到 320×180 的格子上（扣掉畫面震動那一層位移）。畫布的變形沒有動過就沿用上一次算的，不用每畫一塊都重讀
  const six = (m) => [m.a, m.b, m.c, m.d, m.e, m.f];
  const rel = (g) => { if (!mx) { const [a, b, c, d, e, f] = now = six(g.getTransform()), v = inv; mx = [v[0] * a + v[2] * b, v[1] * a + v[3] * b, v[0] * c + v[2] * d, v[1] * c + v[3] * d, v[0] * e + v[2] * f + v[4], v[1] * e + v[3] * f + v[5]]; } return mx; };
  const flat = (m) => m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 && m[4] === 0 && m[5] === 0;
  const grid = (m, p) => { const o = new Array(p.length); for (let i = 0; i < p.length; i += 2) { o[i] = m[0] * p[i] + m[2] * p[i + 1] + m[4]; o[i + 1] = m[1] * p[i] + m[3] * p[i + 1] + m[5]; } return o; };
  const area = (g, m, polys) => { if (flat(m)) return fillPoly(g, polys); const o = now; N.setTransform.call(g, ...base); try { fillPoly(g, polys); } finally { N.setTransform.call(g, ...o); } };
  const curve = (cx, cy, rx, ry, rot, a0, a1, ccw) => {
    let d = a1 - a0; if (Math.abs(d) >= TAU) d = ccw ? -TAU : TAU; else if (!ccw && d < 0) d += TAU; else if (ccw && d > 0) d -= TAU;
    const n = Math.max(8, Math.min(200, Math.ceil(Math.abs(d) * Math.max(rx, ry) * 1.2))), c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; to(cx + x * c - y * s, cy + x * s + y * c); }
  };
  // 多邊形：格子的中心在裡面就填滿。每條邊只走一遍，把跟各列的交點（位置、方向）記到那一列
  const fillPoly = (g, polys) => {
    let y0 = H, y1 = -1, n = 0;
    for (const p of polys) for (let i = 0, k = p.length; i < k; i += 2) {
      const j = i + 2 === k ? 0 : i + 2, a = p[i + 1], b = p[j + 1]; if (!(a < b || a > b)) continue; const d = a < b ? 1 : -1, x = p[i], w = p[j] - x, h = b - a;
      for (let y = Math.max(0, Math.ceil((d > 0 ? a : b) - 0.5)), e = Math.min(H, Math.ceil((d > 0 ? b : a) - 0.5)); y < e; y++) { rows[y].push(x + w * (y + 0.5 - a) / h, d); if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    for (let y = y0; y <= y1; y++) {
      const X = rows[y], k = X.length;
      for (let i = 2; i < k; i += 2) { const v = X[i], d = X[i + 1]; let j = i - 2; while (j >= 0 && X[j] > v) { X[j + 2] = X[j]; X[j + 3] = X[j + 1]; j -= 2; } X[j + 2] = v; X[j + 3] = d; }   // 由左到右排好
      for (let i = 0, w = 0; i < k - 2; i += 2) { w += X[i + 1]; if (!w) continue; const a = Math.max(0, Math.ceil(X[i] - 0.5)), b = Math.min(W, Math.ceil(X[i + 2] - 0.5)); if (b > a) { N.fillRect.call(g, a, y, b - a, 1); n++; } }
      X.length = 0;
    }
    if (!n && polys.length && polys[0].length > 4) N.fillRect.call(g, Math.round(polys[0][0]), Math.round(polys[0][1]), 1, 1);   // 太小的東西至少留一格
  };
  // 橫跨畫面、兩頭伸到外面很遠的線，先裁到畫面附近再一步一步走
  const near = (a, b, c, d) => {
    if (Math.min(a, b, c, d) > -40 && Math.max(a, b, c, d) < 360) return [a, b, c, d]; let u = 0, v = 1; const x = c - a, y = d - b;
    for (const [p, q] of [[-x, a + 40], [x, W + 40 - a], [-y, b + 40], [y, H + 40 - b]]) { if (!p) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) { if (r > u) u = r; } else if (r < v) v = r; }
    return u > v ? null : [a + x * u, b + y * u, a + x * v, b + y * v];
  };
  // 很粗的線（六格以上）：沿著線的兩側圍成一塊再填滿，頭尾照原本是圓的還是平的。用方筆頭蓋的話，斜的地方會變粗、頭尾會變成方的
  const thick = (g, m, w, cap) => {
    const L = [], h = w / 2;
    for (const c of path) {
      const q = c.p.length < 4 ? [] : grid(m, c.p), P = []; if (c.z && q.length) q.push(q[0], q[1]);
      for (let i = 0; i < q.length; i += 2) { const l = P[P.length - 1]; if (!l || Math.hypot(q[i] - l[0], q[i + 1] - l[1]) > 0.01) P.push([q[i], q[i + 1]]); }
      const loop = P.length > 3 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 0.01; if (loop) P.pop(); const n = P.length; if (n < 2) continue;
      const D = P.map((p, i) => { const r = P[(i + 1) % n], d = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [(r[0] - p[0]) / d, (r[1] - p[1]) / d]; });   // 每一段的方向
      const A = [], B = [];
      P.forEach((p, i) => { const a = D[loop || i ? (i + n - 1) % n : 0], b = D[loop || i < n - 1 ? i : n - 2], x = -a[1] - b[1], y = a[0] + b[0], l = Math.hypot(x, y) || 1, k = h * Math.min(2, 2 / l) / l; A.push(p[0] + x * k, p[1] + y * k); B.push([p[0] - x * k, p[1] - y * k]); });
      const back = B.reverse().flat(); if (loop) { L.push(A, back); continue; }
      const tip = (p, d, s) => { const o = []; if (cap === 'round') for (let k = 1; k < 10; k++) { const u = k * Math.PI / 10, x = Math.cos(u) * h * s, y = Math.sin(u) * h * s; o.push(p[0] - d[1] * x + d[0] * y, p[1] + d[0] * x + d[1] * y); } return o; };
      L.push([...A, ...tip(P[n - 1], D[n - 2], 1), ...back, ...tip(P[0], D[0], -1)]);
    }
    if (L.length) area(g, m, L);
  };
  const T = {
    beginPath() { if (on) { path = []; cur = null; } N.beginPath.call(this); },
    moveTo(x, y) { if (on) start(x, y); N.moveTo.call(this, x, y); },
    lineTo(x, y) { if (on) to(x, y); N.lineTo.call(this, x, y); },
    closePath() { if (on && cur) { const q = cur.p; cur.z = true; start(q[0], q[1]); } N.closePath.call(this); },
    rect(x, y, w, h) { if (on) { start(x, y); to(x + w, y); to(x + w, y + h); to(x, y + h); cur.z = true; start(x, y); } N.rect.call(this, x, y, w, h); },
    arc(x, y, r, a0, a1, ccw) { if (on) curve(x, y, r, r, 0, a0, a1, ccw); N.arc.call(this, x, y, r, a0, a1, !!ccw); },
    ellipse(x, y, rx, ry, rot, a0, a1, ccw) { if (on) curve(x, y, rx, ry, rot, a0, a1, ccw); N.ellipse.call(this, x, y, rx, ry, rot, a0, a1, !!ccw); },
    quadraticCurveTo(a, b, x, y) { if (on) { if (!cur) start(a, b); const q = cur.p, x0 = q[q.length - 2], y0 = q[q.length - 1]; for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; to(u * u * x0 + 2 * u * t * a + t * t * x, u * u * y0 + 2 * u * t * b + t * t * y); } } N.quadraticCurveTo.call(this, a, b, x, y); },
    bezierCurveTo(a, b, c, d, x, y) { if (on) { if (!cur) start(a, b); const q = cur.p, x0 = q[q.length - 2], y0 = q[q.length - 1]; for (let i = 1; i <= 16; i++) { const t = i / 16, u = 1 - t; to(u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * x, u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * y); } } N.bezierCurveTo.call(this, a, b, c, d, x, y); },
    stroke(o) {
      if (!on || o || this.getLineDash().length) return o ? N.stroke.call(this, o) : N.stroke.call(this);
      const m = rel(this), s = Math.max(1, Math.min(24, Math.round(this.lineWidth * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))))), off = s >> 1; let x0 = W, x1 = -1, y0 = H, y1 = -1;
      if (s > 5) { N.save.call(this); this.fillStyle = this.strokeStyle; try { thick(this, m, s, this.lineCap); } finally { N.restore.call(this); } return; }
      // 方形的筆頭：第一下整塊蓋上去，之後每走一步只補新露出來的那一排和那一欄
      const dot = (x, y, dx, dy) => {
        const a = Math.max(0, x - off), b = Math.min(W, x - off + s), c = Math.max(0, y - off), d = Math.min(H, y - off + s); if (a >= b || c >= d) return;
        if (a < x0) x0 = a; if (b > x1 + 1) x1 = b - 1; if (c < y0) y0 = c; if (d > y1 + 1) y1 = d - 1;
        if (!dx && !dy) { for (let j = c; j < d; j++) mask.fill(1, j * W + a, j * W + b); return; }
        if (dx) { const i = dx > 0 ? x - off + s - 1 : x - off; if (i >= 0 && i < W) for (let j = c; j < d; j++) mask[j * W + i] = 1; }
        if (dy) { const j = dy > 0 ? y - off + s - 1 : y - off; if (j >= 0 && j < H) mask.fill(1, j * W + a, j * W + b); }
      };
      for (const c of path) {
        if (c.p.length < 4) continue;
        const q = grid(m, c.p); if (c.z) q.push(q[0], q[1]); let px = NaN, py = NaN;
        for (let i = 2; i < q.length; i += 2) {
          const v = near(q[i - 2], q[i - 1], q[i], q[i + 1]); if (!v) continue;
          let x = Math.round(v[0]), y = Math.round(v[1]), lim = 700; const ex = Math.round(v[2]), ey = Math.round(v[3]), dx = Math.abs(ex - x), dy = Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1; let er = dx - dy;
          if (x !== px || y !== py) dot(x, y, 0, 0);
          for (;;) { if ((x === ex && y === ey) || !--lim) break; const e2 = er * 2; let mx = 0, my = 0; if (e2 > -dy) { er -= dy; x += mx = sx; } if (e2 < dx) { er += dx; y += my = sy; } dot(x, y, mx, my); }
          px = x; py = y;
        }
      }
      if (x1 < 0) return;
      N.save.call(this); N.setTransform.call(this, ...base); this.fillStyle = this.strokeStyle;
      for (let j = y0; j <= y1; j++) for (let i = x0, k = j * W + x0; i <= x1; i++, k++) if (mask[k]) { let n = 0; while (i + n <= x1 && mask[k + n]) mask[k + n++] = 0; N.fillRect.call(this, i, j, n, 1); i += n; k += n; }
      N.restore.call(this);
    },
    fill(o) {
      if (!on || (o && typeof o === 'object')) return o ? N.fill.call(this, o) : N.fill.call(this);
      const m = rel(this), L = path.filter((c) => c.p.length > 4).map((c) => grid(m, c.p)); if (L.length) area(this, m, L);
    },
    strokeRect(x, y, w, h) { if (!on) return N.strokeRect.call(this, x, y, w, h); const p = path, c = cur; path = []; start(x, y); to(x + w, y); to(x + w, y + h); to(x, y + h); cur.z = true; try { this.stroke(); } finally { path = p; cur = c; } },
    save() { N.save.call(this); deep++; },
    rotate(a) { N.rotate.call(this, a); mx = null; if (on && this.fillRect !== turned) { held = Object.prototype.hasOwnProperty.call(this, 'fillRect') ? this.fillRect : null; this.fillRect = turned; at = deep; } },
    restore() { N.restore.call(this); mx = null; if (--deep < at) free(this); },   // 回到還沒轉的那一層
  };
  for (const k of ['translate', 'scale', 'transform', 'setTransform', 'resetTransform']) T[k] = function () { mx = null; return N[k].apply(this, arguments); };
  // 轉角度的時候才換掉 fillRect。血條那一層（art-06 的 v62bar）也會換它，所以用完要還成原來的那一個
  const free = (g) => { if (g.fillRect !== turned) return; if (held) g.fillRect = held; else delete g.fillRect; held = null; };
  // 轉了角度的方塊（刀、錘子、齒輪）
  function turned(x, y, w, h) {
    const m = rel(this); if (!on || (Math.abs(m[1]) < 1e-6 && Math.abs(m[2]) < 1e-6)) return (held || N.fillRect).call(this, x, y, w, h);
    const k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; if (w * k < 1) { x -= (1 / k - w) / 2; w = 1 / k; } if (h * k < 1) { y -= (1 / k - h) / 2; h = 1 / k; }   // 不到一格寬的補成一格，才不會斷掉
    const q = grid(m, [x, y, x + w, y, x + w, y + h, x, y + h]); area(this, m, [q]);
  }
  return {
    run(g, f, e, p) {
      if (!g.hard201) { Object.assign(g, T); g.hard201 = true; }
      // 血條那一層（art-06 的 v62bar）包住了 fillRect，每畫一塊都要先看顏色。特效裡沒有血條：先請它把手上的畫完，這段期間直接畫，畫完再還給它
      const bar = Object.prototype.hasOwnProperty.call(g, 'fillRect') && g.fillRect !== turned ? g.fillRect : null; if (bar) { bar.call(g, 0, 0, 0, 0); delete g.fillRect; }
      const b0 = base, i0 = inv, on0 = on, [a, b, c, d, h, k] = base = six(g.getTransform()), q = a * d - b * c || 1; inv = [d / q, -b / q, -c / q, a / q, (c * k - d * h) / q, (b * h - a * k) / q]; on = true; path = []; cur = mx = null;
      try { return f(g, e, p); } finally { base = b0; inv = i0; on = on0; mx = null; free(g); if (bar) g.fillRect = bar; }
    },
  };
})();
// 刀光用的筆：中間寬、兩頭尖。各招原本的線留著，只拿來加粗加亮
const Fx201 = {
  m: null,
  // 沿著一串點畫，每一點的粗細 w(u)。先記在格子上再一條一條填：同一格只畫一次，半透明才不會疊出斑點，也比一格一格填快
  run(g, n, at, w, c, a) {
    if (a <= 0.004) return; const m = Fx201.m || (Fx201.m = new Uint8Array(57600)); let x0 = 320, x1 = -1, y0 = 180, y1 = -1;
    for (let i = 0; i <= n; i++) {
      const s = Math.round(w(i / n)); if (s < 1) continue; const [x, y] = at(i / n), o = s >> 1, X = Math.round(x) - o, Y = Math.round(y) - o;
      for (let r = Math.max(Y, 0), e = Math.min(Y + s - 1, 179); r <= e; r++) {
        const d = s > 3 && (r === Y || r === Y + s - 1) ? 1 : 0, p = Math.max(0, X + d), q = Math.min(319, X + s - 1 - d); if (q < p) continue;   // 粗的筆四個角不畫
        m.fill(1, r * 320 + p, r * 320 + q + 1); if (p < x0) x0 = p; if (q > x1) x1 = q; if (r < y0) y0 = r; if (r > y1) y1 = r;
      }
    }
    if (x1 < 0) return; g.globalAlpha = Math.min(1, a); g.fillStyle = c;
    for (let y = y0; y <= y1; y++) for (let x = x0, k = y * 320 + x0; x <= x1; x++, k++) if (m[k]) { let q = 0; while (x + q <= x1 && m[k + q]) m[k + q++] = 0; g.fillRect(x, y, q, 1); x += q; k += q; }
  },
  // 一刀：從 (x1,y1) 到 (x2,y2)，w 最寬幾格，c 刀光、hi 中間的亮芯
  cut(g, x1, y1, x2, y2, w, c, a = 1, hi = '#ffffff') {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))), at = (u) => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u], f = (u) => Math.pow(Math.sin(u * Math.PI), 0.75);
    Fx201.run(g, n, at, (u) => Math.max(0.5, w * f(u)), c, a); if (hi) Fx201.run(g, n, at, (u) => w * 0.42 * f(u), hi, a);
  },
  // 一道弧：a0 到 a1，tail 為 true 時只有尾巴（a0）是尖的，刀頭在 a1
  arc(g, x, y, rx, ry, a0, a1, w, c, a = 1, hi = '#ffffff', tail = false) {
    const n = Math.max(6, Math.min(240, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.3))), at = (u) => { const q = a0 + (a1 - a0) * u; return [x + Math.cos(q) * rx, y + Math.sin(q) * ry]; }, f = (u) => tail ? Math.pow(u, 0.7) : Math.pow(Math.sin(u * Math.PI), 0.7);
    Fx201.run(g, n, at, (u) => Math.max(0.5, w * f(u)), c, a); if (hi) Fx201.run(g, n, at, (u) => w * 0.42 * f(u), hi, a);
  },
  // 一口鐘（金鐘罩、止水鐘意、晨鐘）：by 是鐘口。直身圓肩、鐘口外翻，兩道箍、一排排鐘乳、撞鐘的圓座、頂上的鐘鈕
  bell(g, cx, by, w, h, body, hi, rim, a = 1) {
    if (a <= 0) return;
    const P = (x, y, ww, hh, c, al) => { g.globalAlpha = Math.max(0, Math.min(1, al)); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(ww)), Math.max(1, Math.round(hh))); };
    const H = Math.round(h), y0 = Math.round(by) - H, half = (u) => w / 2 * (u < 0.1 ? 1 - u * 1.2 : u < 0.72 ? 0.88 - (u - 0.1) * 0.16 : 0.78 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.72) / 0.29, 2)))), yy = (u) => y0 + H * (1 - u); cx = Math.round(cx);
    for (let i = 0; i < H; i++) { const u = (H - i - 0.5) / H, r = Math.max(1, Math.round(half(u))), d = Math.round(r * 0.34); P(cx - r, y0 + i, r * 2 - d, 1, body, a); P(cx + r - d, y0 + i, d, 1, u < 0.08 ? rim : body, a); P(cx + r - d, y0 + i, d, 1, rim, a * 0.45); }
    P(cx - half(0.03), yy(0.07), half(0.03) * 2, H * 0.07, rim, a);
    const k = Math.max(1, Math.round(w * 0.05)), t = Math.round(half(1) + w * 0.06);
    P(cx - t, y0 - k * 3, t * 2, k, rim, a); P(cx - t, y0 - k * 2, k, k * 2, rim, a); P(cx + t - k, y0 - k * 2, k, k * 2, rim, a);   // 鐘鈕
    if (w < 14) return;
    for (const u of [0.42, 0.76]) { const r = half(u); P(cx - r, yy(u), r * 2, H > 34 ? 2 : 1, rim, a * 0.9); }
    P(cx - half(0.44), yy(0.44) - 1, half(0.44) * 2, 1, hi, a * 0.35);
    const n = w >= 30 ? 6 : 4, s = w >= 30 ? 2 : 1; for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const u = 0.7 - r * 0.09, x = cx + (i - (n - 1) / 2) * half(u) * 1.72 / n; P(x - s / 2, yy(u), s, s, i < n * 0.6 ? hi : rim, a * 0.85); if (s > 1) P(x - s / 2, yy(u) + s, s, 1, rim, a * 0.8); }   // 鐘乳
    const q = Math.max(2, Math.round(w * 0.1)); for (let j = -q; j <= q; j++) { const r = Math.round(Math.sqrt(q * q - j * j + 1)); P(cx - r, yy(0.25) + j, r * 2 + 1, 1, rim, a * 0.75); } P(cx - 1, yy(0.25) - 1, 2, 2, hi, a * 0.8);   // 撞鐘的圓座
    P(cx - half(0.5) * 0.74, yy(0.86), Math.max(1, w / 16), H * 0.72, hi, a * 0.6);   // 左邊的亮光
  },
};

// ===== [v201art] 頭目招式：補上看得出是什麼的圖（js/art-07.js 的 DRAW_ULT 叫它） =====
// 原本的光球、圈圈、裂紋、光柱都留著。有幾招只有一顆光球或幾條直線，跟招名對不上：巨像重錘看不到錘子、渡魂槳看不到槳、屍氣瀰漫沒有霧、鸞火焚天看不出是鳳
const Ult201 = (() => {
  const PI = Math.PI, GY = 166, fr = (v) => v - Math.floor(v), H = (i, s) => fr(Math.sin(i * 127.1 + (s || 1) * 311.7) * 43758.5453), CL = (v) => Math.max(0, Math.min(1, v));
  const P = (g, x, y, w, h, c, a = 1) => { if (a <= 0.004) return; g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  // 一顆實心的圓：大小和顏色一樣的只畫一次，之後貼圖（一團火球要二三十顆）
  const blob = (g, x, y, rx, ry, c, a) => { if (a <= 0.004 || rx < 0.4 || ry < 0.4) return; const R = Math.max(1, Math.round(rx)), S = Math.max(1, Math.round(ry)); if (S < 3) return FX.disc(g, x, y, R, S, c, a); g.globalAlpha = CL(a); g.drawImage(Pic201(`o|${R}|${S}|${c}`, R * 2 + 1, S * 2 + 1, (_, o) => FX.disc(o, R, S, R, S, c, 1)), Math.round(x) - R, Math.round(y) - S); };
  // 同一格要畫兩次（畫面一次、描邊一次）：先畫在自己的一張圖上，第二次直接貼。B 是畫得到的範圍 [左, 上, 右, 下]，只貼這一塊
  const O = {}, once = (g, name, key, B, fn) => { const o = O[name] || (O[name] = { c: PX.canvas(320, 180), k: '' }); if (o.k !== key) { o.k = key; const q = o.g || (o.g = o.c.getContext('2d', { willReadFrequently: true })); q.globalAlpha = 1; q.clearRect(0, 0, 320, 180); fn(q); } const x = Math.max(0, Math.floor(B[0])), y = Math.max(0, Math.floor(B[1])), w = Math.min(320, Math.ceil(B[2])) - x, h = Math.min(180, Math.ceil(B[3])) - y; if (w > 0 && h > 0) { g.globalAlpha = 1; g.drawImage(o.c, x, y, w, h, x, y, w, h); } };
  const blit = (g, pic, x, y, a) => { if (a <= 0.004) return; g.globalAlpha = CL(a); g.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y - pic.height / 2)); };
  const along = (K, x) => { for (let i = 1; i < K.length; i++) if (x <= K[i][0]) { const [a, b] = K[i - 1], [c, d] = K[i]; return b + (d - b) * (x - a) / (c - a); } return K[K.length - 1][1]; };
  const seam = (q, x0, y0, x1, y1, w, c) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) q(c, Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w); };
  // 一塊有稜角的石頭（拳頭的指節、手背用）。T 由暗到亮四階，o 描邊
  const block = (q, x, y, w, h, T, o) => {
    q(o, x + 1, y, w - 2, h); q(o, x, y + 1, w, h - 2); q(T[1], x + 1, y + 1, w - 2, h - 2);
    q(T[2], x + 1, y + 1, w - 3, Math.round((h - 2) * 0.55)); q(T[3], x + 2, y + 1, w - 5, 1); q(T[3], x + 1, y + 2, 1, Math.max(1, Math.round((h - 4) * 0.5))); q(T[0], x + 1, y + h - 2, w - 2, 1); q(T[0], x + w - 2, y + 2, 1, h - 3);
  };
  // 一根火羽：兩頭尖、中間寬，外層深、裡面亮
  const quill = (g, x0, y0, x1, y1, x2, y2, w, c1, c2, c3, a) => {
    const n = Math.max(6, Math.round(Math.hypot(x2 - x0, y2 - y0) * 1.2)), at = (u) => { const v = 1 - u; return [v * v * x0 + 2 * u * v * x1 + u * u * x2, v * v * y0 + 2 * u * v * y1 + u * u * y2]; }, f = (u) => Math.pow(Math.sin(PI * (0.1 + 0.88 * u)), 0.6);
    Fx201.run(g, n, at, (u) => Math.max(1, (w + 2) * f(u)), c2, 0.92 * a); Fx201.run(g, n, at, (u) => w * f(u), c1, a); Fx201.run(g, n, at, (u) => w * 0.4 * f(u), c3, a);
  };
  const LAVA = ['#3a1c16', '#5a3122', '#7c4830', '#a4684a'], SAND = ['#8a4c1c', '#c48434', '#e8bc64', '#fff2c0'];
  const pic = {
    // 熔岩石魔由上往下捶的石拳：四個指節朝下，縫裡透出熔岩
    lavafist: () => Pic201('ult-lavafist', 32, 32, (q) => {
      const o = '#160908'; block(q, 9, 0, 14, 12, LAVA, o); block(q, 3, 7, 26, 14, LAVA, o); for (let i = 0; i < 4; i++) block(q, 2 + i * 7, 17 + (i % 3 ? 1 : 0), 8, 13, LAVA, o); block(q, 0, 12, 8, 11, LAVA, o);
      for (const x of [9, 16, 23]) { seam(q, x, 20, x + 1, 28, 1, '#ff6820'); q('#ffe888', x, 22, 1, 3); }
      seam(q, 7, 9, 13, 14, 2, '#ff6820'); seam(q, 13, 14, 20, 11, 2, '#ff6820'); seam(q, 20, 11, 26, 15, 2, '#ff6820'); seam(q, 13, 14, 15, 3, 1, '#ff6820'); seam(q, 8, 10, 13, 14, 1, '#ffe888'); seam(q, 13, 14, 20, 11, 1, '#ffe888'); q('#ffffff', 12, 13, 2, 2);
    }),
    // 砂衛的砂拳：往左打的側面，指節朝左
    sandfist: () => Pic201('ult-sandfist', 34, 26, (q) => {
      const o = '#4a2410'; block(q, 22, 5, 12, 16, SAND, o); block(q, 9, 1, 16, 24, SAND, o); for (let i = 0; i < 4; i++) block(q, i % 3 ? 0 : 1, 1 + i * 6, 12, 7, SAND, o); block(q, 7, 12, 12, 8, SAND, o);
      for (let i = 0; i < 22; i++) q(i % 2 ? '#fff2c0' : '#8a4c1c', 10 + Math.floor(H(i, 3) * 22), 3 + Math.floor(H(i, 5) * 19), 1, 1);
    }),
    // 水凝成的鯨：往左衝，尾鰭翹起來
    whale: () => Pic201('ult-whale', 64, 30, (q) => {
      const T = [[0, 14], [2, 10], [6, 7], [13, 5], [24, 4], [33, 6], [40, 9], [45, 10], [49, 8], [53, 5], [56, 3]], B = [[0, 18], [3, 22], [9, 25], [18, 26], [28, 24], [36, 20], [42, 16], [47, 14], [50, 12], [54, 9], [56, 7]], o = '#081428';
      for (const [x0, y0, x1, y1] of [[53, 6, 45, 1], [55, 5, 62, 1]]) { seam(q, x0, y0, x1, y1, 5, o); seam(q, x0, y0, x1, y1, 3, '#2c5c9c'); seam(q, x0, y0 - 1, x1, y1 - 1, 1, '#7ab8ec'); }
      for (let x = 0; x <= 56; x++) { const t = Math.round(along(T, x)), b = Math.round(along(B, x)); q(o, x, t - 1, 1, b - t + 2); }
      q(o, 0, 14, 1, 5);
      for (let x = 1; x <= 55; x++) { const t = Math.round(along(T, x)), b = Math.round(along(B, x)), h = b - t, bel = x < 38 ? Math.round(h * (0.62 + x * 0.006)) : h; q('#2c5c9c', x, t, 1, h); q('#1e4478', x, t + Math.round(h * 0.45), 1, Math.max(1, Math.round(h * 0.3))); q('#7ab8ec', x, t, 1, x < 46 ? 2 : 1); if (bel < h) { q('#c4e4f8', x, t + bel, 1, h - bel); if (x % 3 === 1) q('#7ca8cc', x, t + bel, 1, h - bel); } }
      seam(q, 1, 18, 13, 19, 1, o); q(o, 11, 14, 3, 3); q('#ffffff', 11, 14, 1, 1);
      for (let i = 0; i < 6; i++) { q(o, 17 + i * 2, 22 + i, 9 - i, 2); q('#2c5c9c', 18 + i * 2, 22 + i, 6 - i, 1); }
      for (const [x, y] of [[18, 9], [25, 11], [31, 9], [37, 12], [22, 15], [43, 12]]) { q('#90f0ff', x, y, 1, 1); q('#ffffff', x + 1, y, 1, 1); }
    }),
  };
  const PIV = { hammer: [48, -24, 53, 250, 154], oar: [62, -34, 66, 256, 150] };   // 握的地方（跟目標的距離）、柄長、從幾度掄到幾度
  return {
    rock(g, x, y, r, sd, c1, c3, a) {
      const R = Math.max(3, Math.round(r));
      blit(g, Pic201(`rock|${R}|${sd % 9}|${c1}|${c3}`, R * 2 + 5, R * 2 + 5, (q) => {
        const n = R > 9 ? 9 : 7, c = R + 2, N = R * 2 + 5, V = [], F = [], s0 = (sd % 9) * 17 + 3;
        for (let i = 0; i < n; i++) { const t = (i + H(s0 + i, 3) * 0.55) * 2 * PI / n, d = R * (0.84 + 0.22 * H(s0 + i, 5)); V.push([c + 0.5 + Math.cos(t) * d, c + 0.5 + Math.sin(t) * d]); }
        for (let i = 0; i < 8; i++) F.push([c + (H(s0 + i, 7) - 0.5) * R * 1.8, c + (H(s0 + i, 11) - 0.5) * R * 1.8]);
        const S = []; for (let yy = 0; yy < N; yy++) { let p0 = 1e9, p1 = -1; for (let i = 0; i < n; i++) { const [x1, y1] = V[i], [x2, y2] = V[(i + 1) % n], m = yy + 0.5; if ((y1 <= m) === (y2 <= m)) continue; const X = x1 + (x2 - x1) * (m - y1) / (y2 - y1); p0 = Math.min(p0, X); p1 = Math.max(p1, X); } S.push(p1 < 0 ? null : [Math.round(p0), Math.round(p1)]); }
        S.forEach((s, yy) => { if (s) { q('#160908', s[0] - 1, yy, s[1] - s[0] + 2, 1); q('#160908', s[0], yy - 1, s[1] - s[0], 3); } });
        S.forEach((s, yy) => { if (s) for (let xx = s[0]; xx < s[1]; xx++) { let k = 0, m = 1e9; F.forEach(([fx, fy], i) => { const d = (fx - xx) * (fx - xx) + (fy - yy) * (fy - yy); if (d < m) { m = d; k = i; } }); const v = 1.9 - ((F[k][0] - c) * 0.6 + (F[k][1] - c) * 0.9) / R * 1.3 - ((xx - c) * 0.35 + (yy - c) * 0.6) / R; q(LAVA[Math.max(0, Math.min(3, Math.floor(v)))], xx, yy, 1, 1); } });
        const jx = c + (H(sd, 3) - 0.5) * R * 0.4, jy = c + (H(sd, 7) - 0.5) * R * 0.3, w = Math.max(1, Math.round(R * 0.16)), L = [[c - R * 0.68, c - R * 0.24, jx, jy], [jx, jy, c + R * 0.6, c + R * 0.48], [jx, jy, c + R * 0.36, c - R * 0.55]];
        for (const l of L) seam(q, ...l, w + 1, '#8a2c10'); for (const l of L) seam(q, ...l, w, c1); if (R > 5) for (const l of L) seam(q, ...l, Math.max(1, w - 2), c3); q('#ffffff', Math.round(jx) - 1, Math.round(jy) - 1, R > 7 ? 2 : 1, R > 7 ? 2 : 1);
        S.forEach((s, yy) => { if (s && yy > c + R * 0.35) { q(c1, s[0], yy, 1, 1); if (!S[yy + 1]) q(c1, s[0], yy, s[1] - s[0], 1); } });   // 往下掉，迎風的那一面燒紅
      }), x, y, a);
    },
    // 這一招的東西現在在哪裡（光球跟著它走）。u 0 起手、1 打到
    at(k, tx, ty, u) {
      const v = PIV[k]; if (v) { const an = (v[3] + (v[4] - v[3]) * u) * PI / 180; return [tx + v[0] + Math.cos(an) * v[2], ty + v[1] + Math.sin(an) * v[2]]; }
      return k === 'whale' ? [tx + 6 + (1 - u) * 160, ty - 4 - Math.sin(u * PI) * 16] : k === 'sand' ? [tx + 4 + (1 - u) * 96, ty - 4 - (1 - u) * 46] : [tx, ty - 60 * (1 - u)];
    },
    smash(g, k, tx, ty, u, a, c1, c3) {
      if (a <= 0.01) return; const [x, y] = Ult201.at(k, tx, ty, u);
      if (k === 'lava') return blit(g, pic.lavafist(), x, y - 4, a);
      if (k === 'sand') {   // 後面拖著倒流的金砂
        for (let i = 0; i < 26; i++) { const d = 12 + H(i, 71) * 64 * (1 - u * 0.4), s = (H(i, 73) - 0.5) * (8 + d * 0.3); P(g, x + d * 0.9 - s * 0.4, y - d * 0.42 + s, i % 4 ? 2 : 4, i % 4 ? 1 : 2, i % 3 ? c1 : c3, (1 - d / 84) * a); }
        return blit(g, pic.sandfist(), x, y, a);
      }
      if (k === 'whale') {   // 破浪：鼻頭堆著浪花，身後拖著水痕
        for (let i = 0; i < 12; i++) P(g, x + 14 + H(i, 75) * 46, y - 13 + i * 2.4, 12 + H(i, 77) * 26, i % 4 ? 1 : 2, i % 3 ? c1 : c3, 0.7 * a * (0.4 + 0.6 * u));
        blit(g, pic.whale(), x + 20, y, a * 0.96);
        for (let i = 0; i < 9; i++) { const an = PI * (0.55 + i * 0.11), r = 12 + (i % 3) * 3; FX.disc(g, x - 4 + Math.cos(an) * r * 0.6, y + 2 - Math.sin(an) * r * 0.9 + 6, 3 + i % 2, 2 + i % 2, i % 2 ? '#ffffff' : c3, 0.9 * a * u); }
        return;
      }
      const v = PIV[k]; if (!v) return; const an = (v[3] + (v[4] - v[3]) * u) * PI / 180, px = tx + v[0], py = ty + v[1];
      if (u < 1) Fx201.arc(g, px, py, v[2], v[2], an + Math.min(0.95, u * 1.7), an, k === 'oar' ? 15 : 20, c1, 0.42 * a, c3, true);   // 掄過去的弧光
      g.save();
      try {
        g.translate(px, py); g.rotate(an); const R = (x0, y0, w, h, c) => P(g, x0, y0, w, h, c, a);
        if (k === 'hammer') {   // 銅箍大錘，錘心跟巨像胸口一樣是青光
          R(2, -3, 46, 6, '#1c1008'); R(3, -2, 44, 4, '#6a4424'); R(3, 0, 44, 1, '#a87444'); for (const s of [10, 24, 38]) R(s, -3, 4, 6, '#d8a848');
          R(43, -17, 21, 34, '#1c1008'); R(44, -16, 19, 32, '#a87030'); R(44, 6, 19, 10, '#d8a448'); R(44, 13, 19, 3, '#ffe8a0'); R(44, -16, 19, 8, '#6c441c'); R(44, -16, 19, 3, '#fff0b8');
          R(44, 9, 19, 2, '#7a4c1c'); R(44, -11, 19, 2, '#e0b050'); for (const s of [46, 53, 60]) { R(s, 10, 1, 1, '#fff4c8'); R(s, -10, 1, 1, '#fff4c8'); }
          R(49, -4, 9, 9, '#10303c'); R(50, -3, 7, 7, '#38b0d0'); R(51, -2, 5, 5, '#90f4ff'); R(52, -1, 3, 3, '#ffffff');
        } else {   // 渡魂的長槳：槳葉泡過冥河，邊緣泛著青光
          R(0, -2, 56, 5, '#141a16'); R(1, -1, 54, 3, '#6a4c30'); R(1, 1, 54, 1, '#9c7448'); for (const s of [14, 34]) R(s, -2, 3, 5, '#c8b070');
          R(44, -4, 6, 9, '#0c2822'); R(49, -6, 32, 13, '#0c2822'); R(80, -5, 4, 11, '#0c2822'); R(83, -3, 2, 7, '#0c2822'); R(45, -3, 5, 7, c1); R(49, -5, 32, 11, c1); R(80, -4, 3, 9, c1); R(47, -2, 4, 5, '#5c4a34'); R(50, -4, 31, 9, '#3c6a58'); R(50, 0, 31, 4, '#5c9078'); R(80, -3, 2, 7, '#5c9078'); R(50, 0, 30, 1, '#1c443a'); R(52, 3, 27, 1, '#a0e0c4'); for (const s of [57, 65, 73]) { R(s, -3, 2, 2, c3); R(s + 1, -1, 1, 2, c3); }
        }
      } finally { g.restore(); }
      if (k === 'oar') { const q = 27, lx = px + Math.cos(an) * q, ly = py + Math.sin(an) * q; P(g, lx, ly + 2, 1, 5, '#141a16', a); P(g, lx - 3, ly + 7, 7, 9, '#0c2822', a); P(g, lx - 2, ly + 8, 5, 7, c1, a); P(g, lx - 1, ly + 9, 3, 4, '#ffffff', a); FX.glow(g, lx, ly + 11, 12, c1, 0.5 * a); }   // 槳上掛的幽燈
    },
    // 天狼叫下來的月亮：月海、左上亮右下暗
    moon(g, x, y, R, a) {
      const D = (dx, dy, r, c) => FX.disc(g, x + dx * R, y + dy * R, r * R, r * R * 0.92, c, a);
      for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)), k = Math.round(w * 0.3 * CL(0.7 + j / R)); if (k > 0) P(g, x + w - k, y + j, k + 1, 1, '#98aee4', 0.9 * a); }
      D(-0.34, -0.3, 0.24, '#bccaf0'); D(0.3, 0.12, 0.3, '#b0c0ea'); D(-0.16, 0.46, 0.2, '#bccaf0'); D(0.36, -0.5, 0.14, '#c4d2f4'); D(-0.62, 0.14, 0.12, '#c4d2f4'); D(-0.3, -0.34, 0.13, '#d8e2fa');
    },
    // 爆開的火球邊緣一團一團翻騰，裡面有往外射的光，不再是一個平平的圓
    boil(g, cx, cy, R, q, c1, c2, c3, a) {
      once(g, 'boil', [cx, cy, R, q, c1, a].join(), [cx - R * 1.15 - 16, cy - R - 50, cx + R * 1.15 + 16, cy + R + 6], (g) => {
      for (let k = 0; k < 7; k++) { const u = CL((q - 0.12 - H(k, 49) * 0.2) * 1.6), dx = (H(k, 51) - 0.5) * 1.5; if (u > 0) blob(g, cx + dx * R, cy - R * 0.8 * Math.sqrt(1 - dx * dx) - u * 34, 5 + u * 8, 4 + u * 6, c2, 0.6 * a * (1 - u)); }   // 煙從火球上緣後面冒出來：先畫煙再畫火，畫在火前面會像破洞
      for (let k = 0; k < 18; k++) { const an = k * PI / 9 + H(k, 41) * 0.3 + q * 0.6, w = R * (0.1 + 0.08 * H(k, 43)) * (1 + 0.25 * Math.sin(q * 24 + k)); blob(g, cx + Math.cos(an) * R * 0.86, cy + Math.sin(an) * R * 0.74, w + 1, w, k % 3 ? c1 : c3, 0.95 * a); }
      for (let k = 0; k < 13; k++) { const an = k * PI / 6.5 + H(k, 45) * 0.4 - q * 0.5, w = R * (0.07 + 0.06 * H(k, 47)); blob(g, cx + Math.cos(an) * R * 0.6, cy - 3 + Math.sin(an) * R * 0.5, w + 1, w, k % 2 ? c3 : c1, a); }
      });
      g.save(); try { g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 14; k++) { const an = k * PI / 7 + 0.2, r0 = R * (0.62 + 0.1 * (k % 2)), r1 = R * (1.08 + 0.3 * H(k, 53)); Fx201.cut(g, cx + Math.cos(an) * r0, cy + Math.sin(an) * r0 * 0.86, cx + Math.cos(an) * r1, cy + Math.sin(an) * r1 * 0.86, 3, c3, 0.55 * a, null); } } finally { g.restore(); }
    },
    // 朝左飛的火鳳：頭頸、冠羽、兩翼、拖長的尾羽。t 拍翅膀的相位
    phoenix(g, x, y, s, t, a, c1, c2, c3) {
      if (a <= 0.01) return; once(g, 'bird', [x, y, s, t, a, c1].join(), [x - 44 * s - 8, y - 62 * s - 8, x + 64 * s + 8, y + 40 * s + 8], (g) => { const e = 0.62 + 0.38 * Math.sin(t), wing = (ox, oy, k, A, B, C) => { for (let i = 0; i < 6; i++) { const an = -(16 + i * 19) * e * PI / 180 - 0.08, l = (24 + i * 4.4) * s * k, x0 = x + ox * s, y0 = y + oy * s, x2 = x0 + Math.cos(an) * l, y2 = y0 + Math.sin(an) * l; quill(g, x0, y0, x0 + Math.cos(an - 0.3) * l * 0.55, y0 + Math.sin(an - 0.3) * l * 0.55, x2, y2, 5 * s * k, A, B, C, a); } };
      for (let i = 0; i < 5; i++) { const w = Math.sin(t * 0.6 + i * 1.1) * 5 * s, y2 = y + (i - 2) * 9 * s + w; quill(g, x + 12 * s, y + 3 * s, x + 32 * s, y + (i - 2) * 6 * s - w, x + (52 - Math.abs(i - 2) * 5) * s, y2, 4 * s, c1, c2, c3, a); FX.disc(g, x + (52 - Math.abs(i - 2) * 5) * s, y2, 2.4 * s, 2 * s, c3, a); }
      wing(-1, -4, 0.82, c2, '#6c1008', c1);
      const run = (x0, y0, x1, y1, x2, y2, w0, w1, c) => Fx201.run(g, Math.round(26 * s), (u) => { const v = 1 - u; return [v * v * x0 + 2 * u * v * x1 + u * u * x2, v * v * y0 + 2 * u * v * y1 + u * u * y2]; }, (u) => (w0 + (w1 - w0) * u) * s, c, a);
      const N = [x - 2 * s, y, x - 13 * s, y - 1 * s, x - 15 * s, y - 12 * s];
      run(x + 18 * s, y + 4 * s, x + 8 * s, y + 5 * s, x - 5 * s, y - 1 * s, 5, 13, c2); run(...N, 10, 6, c2); run(x + 17 * s, y + 3 * s, x + 8 * s, y + 4 * s, x - 5 * s, y - 1 * s, 3, 10, c1); run(...N, 7, 4, c1); run(x + 12 * s, y + 4 * s, x + 4 * s, y + 5 * s, x - 6 * s, y, 1, 5, c3); run(...N, 3, 2, c3);
      const hx = x - 16 * s, hy = y - 14 * s; for (const [dx, dy] of [[7, -9], [10, -6], [11, -2]]) { FX.line(g, hx + 1, hy - 1, hx + dx * s, hy + dy * s, 1, c1, a); FX.disc(g, hx + dx * s, hy + dy * s, 1.4 * s, 1.4 * s, c3, a); }
      FX.disc(g, hx, hy, 4.6 * s, 4.2 * s, c2, a); FX.disc(g, hx, hy, 3.6 * s, 3.2 * s, c1, a); FX.disc(g, hx - 1, hy - 1, 2 * s, 1.6 * s, c3, a);
      Fx201.run(g, 10, (u) => [hx - (3 + u * 7) * s, hy + (0.5 + u * u * 3) * s], (u) => (3.4 - 2.6 * u) * s, '#fff8d8', a); P(g, hx - 2 * s, hy - 1 * s, 2, 2, '#38100c', a);
      wing(3, -3, 1, c1, c2, c3); FX.glow(g, x, y, 26 * s, c1, 0.42 * a); });
    },
    quill,
    // 貼著地面往隊伍滾過去的霧（屍氣、夢魘）。先把每一團的暗底鋪完再鋪亮的，才會連成一片，不會一片一片像葉子
    fog(g, bx, p, c1, c2, c3) {
      const env = CL(p / 0.12) * (1 - CL((p - 0.7) / 0.3)), L = []; if (env <= 0.01) return;
      once(g, 'fog', [bx, p, c1].join(), [Math.min(4, bx - 10) - 38, GY - 72, Math.max(184, bx - 10) + 38, 180], (g) => {
      for (let i = 0; i < 40; i++) { const k = CL(p * 2.6 - H(i, 51) * 0.55), e = 1 - (1 - k) * (1 - k); L.push([bx - 10 + (4 + H(i, 52) * 180 - bx) * e + Math.sin(p * 9 + i) * 3, GY + 2 - H(i, 53) * H(i, 55) * 54 - Math.sin(p * 7 + i * 1.7) * 2, (7 + H(i, 54) * 9) * (0.5 + 0.5 * e), H(i, 59)]); }
      const thin = (x) => x > 130 ? 1 : 0.45 + 0.55 * CL((x - 90) / 40);   // 滾到隊伍身上就淡一點，看得到人
      for (const [x, y, r] of L) blob(g, x, y + 2, r * 1.9, r * 0.75, c2, 0.2 * env * thin(x));
      for (const [x, y, r] of L) {   // 一格一格的薄紗：點的位置對齊整張畫面，疊在一起也不會糊成一塊
        const R = Math.round(r * 1.8), S = Math.round(r * 0.7), q = Pic201(`veil|${R}|${S}|${c1}`, R * 2 + 1, S * 2 + 1, (_, o) => { o.fillStyle = c1; for (let j = -S; j <= S; j++) { const w = Math.round(R * Math.sqrt(Math.max(0, 1 - j * j / (S * S + 0.3)))); for (let i = -w; i <= w; i++) if (!((i + j) & 1)) o.fillRect(R + i, S + j, 1, 1); } });
        let X = Math.round(x); const Y = Math.round(y); if ((X + Y) & 1) X++; g.globalAlpha = CL(0.4 * env * thin(x)); g.drawImage(q, X - R, Y - S);
      }
      for (const [x, y, r, h] of L) { P(g, x - r * 1.1, y - r * 0.4, r * (1 + h), 1, c3, 0.42 * env); P(g, x - r * 0.4 + h * 4, y - r * 0.1, r * (0.6 + h * 0.6), 1, c1, 0.6 * env); }
      for (let i = 0; i < 18; i++) { const u = fr(p * 1.6 + H(i, 57)), x = 12 + H(i, 58) * 170; P(g, x + Math.sin(u * 9 + i) * 3, GY - u * 46, i % 3 ? 2 : 3, i % 3 ? 2 : 3, i % 2 ? c1 : c3, 0.85 * Math.sin(u * PI) * env * CL(p * 3 - 0.4)); }
      });
    },
    // 一叢火：底寬頂尖、往旁邊擺，外紅內黃
    flame(g, x, y, w, h, t, c1, c2, c3, a) {
      if (h < 2 || a <= 0.01) return; const W = Math.round(w), S = Math.max(2, Math.round(h / 2) * 2), k = Math.round(fr(t / (2 * PI)) * 10) % 10, ox = W + Math.ceil(W * 0.7) + 2;
      const q = Pic201(`flame|${W}|${S}|${k}|${c1}|${c2}|${c3}`, ox * 2, S, (_, o) => { const row = (z, c, hh) => { const n = Math.round(S * hh); for (let j = 0; j < n; j++) { const v = j / n, r = W * z * Math.pow(1 - v, 0.75) * (0.8 + 0.4 * Math.sin(v * PI)), dx = Math.sin(k * PI / 5 + v * 3) * v * W * 0.7; P(o, ox + dx - r, S - 1 - j, r * 2, 1, c, 1); } }; row(1, c2, 1); row(0.68, c1, 0.78); row(0.34, c3, 0.5); });
      g.globalAlpha = CL(a); g.drawImage(q, Math.round(x) - ox, Math.round(y) - S + 1);
    },
    // 從地底伸上來抓人的手（殭屍王）
    hands(g, T, q, n, c1, c2, c3) {
      const env = Math.sin(q * PI);
      T.forEach((m, j) => { for (let i = 0; i < n; i++) {
        const k = i + j * 7, x = Math.round(m.x + (i - (n - 1) / 2) * (n > 2 ? 9 : 15) + (H(k, 61) - 0.5) * 3), h = Math.round((15 + H(k, 62) * 13) * CL(q * 4 - H(k, 63) * 0.6) * Math.min(1, env * 1.6)); if (h < 4) continue; const s = Math.round(Math.sin(q * 24 + k * 2) * 1.6), y = GY + 2 - h;
        P(g, x - 2, y + 4, 5, h - 4, c2, 1); P(g, x - 3 + s, y - 1, 8, 6, c2, 1); for (const f of [-3, 0, 3]) P(g, x + f + s, y - 5 + Math.abs(f) / 3, 3, 5, c2, 1);
        P(g, x - 1, y + 4, 3, h - 5, c1, 1); P(g, x - 2 + s, y, 6, 4, c1, 1); for (const f of [-3, 0, 3]) P(g, x + f + s + (f < 0 ? 1 : 0), y - 4 + Math.abs(f) / 3, 2, 4, c1, 1); P(g, x - 1, y + 5, 1, h - 7, c3, 0.8); P(g, x - 1 + s, y + 1, 3, 1, c3, 0.9);
      } });
    },
    // 召喚招：光柱裡各自的東西——戰旗、戰鼓、齒輪、飛鳥、流星、執念的火。x、y 召喚的地方
    call(g, name, sub, x, y, p, a, c1, c2, c3) {
      if (a <= 0.02) return; const up = 1 - Math.pow(1 - CL(p * 2.6), 2), k = '#140c10', near = (B, fn) => once(g, 'call', [name, x, y, p, a].join(), B, fn);
      if (name === '擂鼓點兵') { near([x - 26, y - 46, x + 26, 180], (g) => {   // 立著的大鼓，兩支鼓槌輪流敲
        const cy = y - 24, hit = Math.sin(p * 36), r = 12; for (const d of [-9, 8]) P(g, x + d, y - 13, 2, 14, '#5a3420', a);
        FX.disc(g, x, cy, r + 2, r + 2, k, a); FX.disc(g, x, cy, r + 1, r + 1, '#a02c20', a); FX.disc(g, x, cy, r - 2, r - 2, '#f0dcb0', a); FX.disc(g, x, cy, r - 6, r - 6, '#d8bc84', a); for (let i = 0; i < 10; i++) P(g, x + Math.cos(i * PI / 5) * r, cy + Math.sin(i * PI / 5) * r, 1, 1, '#ffd870', a);
        for (const d of [-1, 1]) { const w = d * hit > 0 ? 3 : 12; FX.line(g, x + d * 22, cy - 14, x + d * w, cy - (w > 3 ? 12 : 1), 2, '#c89058', a); FX.disc(g, x + d * w, cy - (w > 3 ? 12 : 1), 2, 2, '#ffe8c0', a); } if (Math.abs(hit) > 0.8) FX.ring(g, x, cy, r + 5, 1, c3, 0.8 * a); });
      } else if (sub === 'drum') { near([x - 26, y - 54, x + 6, 180], (g) => {   // 戰旗：召舊部的那面是破的
        const h = Math.round(46 * up), old = name === '召舊部'; P(g, x - 1, y - h, 3, h, k, a); P(g, x, y - h, 1, h, '#c89858', a); P(g, x - 1, y - h - 3, 3, 3, '#ffe08a', a);
        for (let i = 1; i <= 21; i++) { const dy = Math.round(Math.sin(p * 28 - i * 0.42) * (0.4 + i * 0.08)), hh = old && i > 15 ? 12 - (i * 7) % 6 : 14; P(g, x - i - 1, y - h + 1 + dy, 1, hh + 2, k, a); P(g, x - i, y - h + 2 + dy, 1, hh, i % 7 < 4 ? c1 : c2, a); if (i > 5 && i < 14) P(g, x - i, y - h + 6 + dy, 1, i % 2 ? 5 : 3, c3, a); if (old && (i === 9 || i === 16)) P(g, x - i, y - h + 9 + dy, 2, 3, k, a); } });
      } else if (sub === 'mech') { near([x - 24, y - 47, x + 23, y - 5], (g) => {   // 咬合的齒輪
        for (const [dx, dy, r, d] of [[-7, -30, 11, 1], [10, -19, 7, -1.6]]) { const t = p * 7 * d, n = r > 9 ? 10 : 7; for (let i = 0; i < n; i++) { const an = t + i * 2 * PI / n; FX.disc(g, x + dx + Math.cos(an) * r, y + dy + Math.sin(an) * r, 2.4, 2.4, k, a); } FX.disc(g, x + dx, y + dy, r, r, k, a); for (let i = 0; i < n; i++) { const an = t + i * 2 * PI / n; P(g, x + dx + Math.cos(an) * r - 1, y + dy + Math.sin(an) * r - 1, 3, 3, c1, a); } FX.disc(g, x + dx, y + dy, r - 1, r - 1, c1, a); FX.disc(g, x + dx, y + dy, r - 3, r - 3, c2, a); for (let i = 0; i < 4; i++) { const an = t + i * PI / 2; FX.line(g, x + dx, y + dy, x + dx + Math.cos(an) * (r - 2), y + dy + Math.sin(an) * (r - 2), 1, c3, a); } FX.disc(g, x + dx, y + dy, 2, 2, '#ffffff', a); } });
      } else if (name === '百鳥來朝') {   // 小鳥從四面八方飛過來
        for (let i = 0; i < 12; i++) {
          const u = CL(p * 1.5 - i * 0.055), e = 1 - (1 - u) * (1 - u), an = PI * (0.9 + H(i, 65) * 0.75), r = 150 * (1 - e) + 10 + H(i, 66) * 22, bx = Math.round(x + Math.cos(an) * r), by = Math.round(y - 34 + Math.sin(an) * r * 0.55 + Math.sin(p * 20 + i) * 2), up = Math.sin(p * 46 + i * 2) > 0 ? -1 : 1, c = i % 3 ? '#fff2c8' : c1, z = a * CL(u * 6);
          for (const [d, col] of [[1, k], [0, c]]) { P(g, bx - 3 - d, by - d, 8 + d * 2, 3 + d * 2, col, z); for (let j = 1; j <= 5; j++) P(g, bx - 1 + j * 0.5 - d, by + up * j - d, 4 - j * 0.5 + d * 2, 1 + d * 2, col, z); P(g, bx + 5 - d, by + 1 - d, 3 + d, 1 + d * 2, col, z); }
          P(g, bx - 2, by + 1, 6, 1, c2, z * 0.6); P(g, bx - 5, by + 1, 2, 1, '#e87020', z); P(g, bx - 2, by, 1, 1, '#30201c', z);
        }
      } else if (name === '悔念成形') {
        for (let i = 0; i < 5; i++) { const an = p * 6 + i * 2 * PI / 5, r = 26 - 14 * up; Ult201.flame(g, x + Math.cos(an) * r, y - 14 + Math.sin(an) * r * 0.4, 4, 13 + (i % 2) * 5, p * 24 + i, c1, c2, c3, a); }
      } else if (sub === 'star') {   // 星星一顆顆落下來
        for (let i = 0; i < 6; i++) { const u = CL(p * 2.4 - i * 0.16), sx = x + 40 - i * 13, x1 = sx + (x + (i - 2.5) * 7 - sx) * u, y1 = 14 + (y - 6 - 14) * u * u; if (u <= 0) continue; if (u < 1) FX.line(g, x1 + (sx - x) * 0.18 * (1 - u) + 4, y1 - 14, x1, y1, 2, c1, 0.8 * a); FX.star(g, x1, y1, u < 1 ? 5 : 3 + Math.sin(p * 30 + i) * 2, i % 2 ? c3 : '#ffffff', a, 4); }
      }
    },
    // 一根帶倒刺的荊棘：彎的、左邊亮右邊暗、外面一圈暗邊。h 高、bend 往哪邊彎
    thorn(g, x, h, w, bend, c1, c2, c3, a) {
      h = Math.round(h); if (h < 3 || a <= 0.004) return; const cx = (v) => x + bend * v * v, hw = (v) => Math.max(0.6, (1 - v) * w), barb = [];
      // 從 a0 到 a1 列，左右邊一樣的幾列合成一塊
      const strip = (c, a0, a1, L, W) => { if (a1 <= a0) return; g.fillStyle = c; let s0 = a0, l = Math.round(L(a0 / h)), n = Math.max(1, Math.round(W(a0 / h))); for (let d = a0 + 1; d <= a1; d++) { const l1 = d < a1 ? Math.round(L(d / h)) : NaN, n1 = d < a1 ? Math.max(1, Math.round(W(d / h))) : 0; if (l1 !== l || n1 !== n) { g.fillRect(l, GY - d + 1, n, d - s0); s0 = d; l = l1; n = n1; } } };
      for (let i = 1; i <= Math.floor(h / 10); i++) { const v = i * 10 / (h + 6); if (v < 0.86) barb.push([v, i % 2 ? -1 : 1]); }
      g.globalAlpha = CL(a); for (const [v, d] of barb) { const y = GY - v * h, x0 = cx(v) + d * hw(v); for (let k = 0; k < 5; k++) P(g, d > 0 ? x0 + k - 1 : x0 - k, y - k - 1, 2, 5 - k, '#1a0c10', a); }
      strip('#1a0c10', 0, h, (v) => cx(v) - hw(v) - 1, (v) => (hw(v) + 1) * 2);
      for (const [v, d] of barb) { const y = GY - v * h, x0 = cx(v) + d * (hw(v) - 1); for (let k = 0; k < 5; k++) P(g, d > 0 ? x0 + k : x0 - k, y - k, 1, Math.max(1, 3 - k), k > 2 ? '#ffffff' : d > 0 ? c1 : c3, a); }
      const tip = Math.max(0, h - 6), mid = Math.min(tip, Math.max(0, Math.floor((1 - 1.2 / w) * h))); g.globalAlpha = CL(a);
      strip(c1, 0, tip, (v) => cx(v) - hw(v), (v) => hw(v) * 2); strip('#ffffff', tip, h, (v) => cx(v) - hw(v), (v) => hw(v) * 2);
      strip(c2, 0, mid, (v) => cx(v) + hw(v) * 0.3, (v) => hw(v) * 0.7); strip(c3, 0, mid, (v) => cx(v) - hw(v), (v) => Math.max(1, hw(v) * 0.5));
    },
    // 噴上來或倒下來的柱子頂端：翻滾的一團，不要切得平平的
    crest(g, x, y, w, t, c1, c2, c3, a) {
      if (y < -18) return; const L = []; for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 2, r = w * (0.34 + H(i, 91) * 0.2); L.push([x + u * w * 0.72, y - (1 - u * u) * w * 0.5 + w * 0.3 + Math.sin(t + i * 2) * 2, r]); }
      for (const [X, Y, r] of L) blob(g, X, Y, r + 2, r + 2, c2, a);
      for (const [X, Y, r] of L) blob(g, X, Y, r, r, c1, a);
      for (const [X, Y, r] of L) blob(g, x + (X - x) * 0.6, Y + r * 0.5, r * 0.6, r * 0.6, c3, a);
      for (let i = 0; i < 12; i++) { const u = fr(t * 0.1 + H(i, 92)), d = (H(i, 93) - 0.5) * 2, z = i % 3 ? 2 : 3; P(g, x + d * w * (0.7 + u * 1.3), y - w * 0.3 - Math.sin(u * PI) * (12 + H(i, 94) * 12) + u * 12, z, z, i % 2 ? c1 : c3, a * (1 - u)); }
    },
    // 砂子堆在腳邊，越堆越高，右邊是暗面
    dune(g, x0, x1, q, c1, c2, c3) {
      const h = Math.round(26 * CL(q * 1.8)), a = CL(q * 6) * (1 - CL((q - 0.8) / 0.2)), W = Math.round(x1 - x0); if (h < 1 || a <= 0.01) return;
      const top = (x) => h * Math.pow(Math.sin(PI * Math.pow(x / W, 0.8)), 0.8) * (0.86 + 0.14 * Math.sin(x * 0.21 + 1)), cr = W * 0.42;
      const pic = Pic201(`dune|${W}|${h}|${c1}|${c2}|${c3}`, W, 34, (_, o) => { for (let x = 0; x < W; x++) {   // 稜線從頂上斜斜地往右下彎，右上是背光面
        const k = Math.round(top(x)), b = x < cr ? 99 : Math.round(h * 0.96 - (x - cr) * 0.42 - Math.sin((x - cr) * 0.12) * 2.5), y = 32 - k; if (k < 1) continue;
        P(o, x, y, 1, k + 1, c1, 1); if (b < k) P(o, x, y, 1, k - Math.max(0, b), c2, 1);
        P(o, x, y, 1, 1, c3, 1); if (b < k && b > 0) P(o, x, 32 - b, 1, 1, c3, 0.8); const r = (x * 3 + 5) % 9; if (k > r + 4 && (x * 7) % 5 < 3) P(o, x, y + r + 2, 1, 1, k - r - 2 > b ? c1 : c3, 0.7); } });
      g.globalAlpha = a; g.drawImage(pic, Math.round(x0), GY - 26);
      for (let i = 0; i < 16; i++) { const u = fr(q * 2.6 + H(i, 95)), x = W * (0.1 + 0.8 * H(i, 96)); P(g, x0 + x + u * 6, GY + 4 - top(x) + u * 6 - 2, 2, 1, i % 2 ? c3 : '#ffffff', a * (1 - u)); }
    },
    // 歲簿上的一頁名條，被硃砂一筆劃掉
    slip(g, x, y, p, hit) {
      const a = CL(p / 0.1) * (1 - CL((p - 0.74) / 0.2)), dy = Math.round((1 - CL(p / 0.16)) * -14); if (a <= 0.01) return; x = Math.round(x); y = Math.round(y) + dy;
      g.globalAlpha = a; g.drawImage(Pic201('slip', 16, 34, (R, o) => { R('#3a2412', 0, 0, 16, 34); R('#f2e2b4', 1, 1, 14, 32); R('#dcc68c', 13, 1, 2, 32); R('#b04028', 1, 1, 14, 2); R('#b04028', 1, 31, 14, 2); Glyph201.text(o, '流年', 2, 5, '#2c1c18', { v: true, gap: 2 }); }), x - 8, y - 1);
      const k = CL((p - hit + 0.16) / 0.16); if (k > 0) Fx201.run(g, 40, (u) => [x - 11 + 22 * k * u, y + 3 + 26 * k * u], (u) => 2 + 3 * Math.sin(u * PI), '#d82818', a);
    },
  };
})();

// ===== [v201art] 祕境的環境動畫：岩漿柱、火光、能量柱、光束、怨靈、結霜、閃電、霧、燈火 =====
// 原本都是平頭的長方形，方形的火光疊在一起會看到一塊一塊的邊。出現的時間、位置、大小、顏色都沒有動，只換畫法。
// art-06.js 的 draw（b55…）和 edge、explore.js 和 art-05.js 的 fog、flash 叫它畫；圖都存著重複用，每一格只貼圖
const Env201 = (() => {
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], th = (x, y) => (B[(x & 3) + (y & 3) * 4] + 0.5) / 16;   // 4×4 點陣門檻
  const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const CL = (v) => Math.max(0, Math.min(1, v)), step = (v, k) => Math.max(k, Math.round(v / k) * k), rgb = (c) => c[0] !== '#' ? c.match(/[\d.]+/g).slice(0, 3).map(Number) : c.length < 7 ? [1, 2, 3].map((i) => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // 一點一點算出來的圖：fn(x, y) 給 [r, g, b, 0～1]，不給就是空的
  const make = (key, w, h, fn) => Pic201(key, w, h, (_, o) => {
    const D = o.createImageData(w, h), d = D.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (!c || c[3] <= 0) continue; const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(c[3] * 255); }
    o.putImageData(D, 0, 0);
  });
  // 一格一格的直線（電光用），th 是粗細
  const line = (g, x0, y0, x1, y1, w) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n) - (w >> 1), Math.round(y0 + (y1 - y0) * i / n), w, 1); };
  const LAVA = [[168, 44, 8], [226, 88, 20], [255, 154, 48], [255, 240, 160]];
  return {
    th, rgb, H,   // 點陣門檻 0～1（畫背景的光柱也用這一個）、顏色換成數字、固定的亂數
    // 岩漿柱：頂端翻成一團往兩邊掉，柱身一路往上湧，底下濺開。x, y 是岩漿河的水面，h 是現在噴多高
    jet(g, x, y, w, h, t, a = 1) {
      const f = Math.floor(t * 12) % 4, m = 7, W = (w + m) * 2 + 1, cx = w + m, cr = w + 4;
      const pic = make(`jet|${w}|${f}`, W, 160, (i, j) => {
        const d = i - cx, wave = Math.sin(j * 0.4 + f * 1.57) * 0.9 + Math.sin(j * 0.16 + (d < 0 ? 0 : 2)) * 0.8;
        const hw = j < cr ? Math.max((w + 2.4) * Math.sqrt(Math.max(0, 1 - Math.pow((j - cr * 0.55) / (cr * 0.6), 2))), j > cr * 0.5 ? w - 0.4 : 0) : w - 0.6 + wave, e = hw - Math.abs(d - Math.sin(j * 0.23 + f * 0.8) * 0.6);
        if (e < 0) {   // 從頂端往兩邊掉的岩漿
          const s = Math.abs(d) - w - 1, a = j - cr * 0.6; if (s < 0 || a < 0) return null;
          const k = (a + f * 2 + (d < 0 ? 0 : 5)) % 9; return Math.abs(s - Math.sqrt(a) * 1.15) < (a < 8 ? 1 : 0.6) && k < 6 && a < 22 + w ? LAVA[k < 2 ? 3 : k < 4 ? 2 : 1].concat(1) : null;
        }
        const core = Math.max(0.9, w / 3) + Math.sin(j * 0.5 - f * 1.57) * 0.7, z = Math.abs(d - Math.sin(j * 0.3 + f * 1.57) * 0.8);
        if (z < core && (j < cr || (j + f * 4) % 16 < 13)) return LAVA[3].concat(1);
        return (e < 1 ? LAVA[(j + f * 4 + (d < 0 ? 0 : 7)) % 13 < 3 ? 0 : 1] : e < 1.8 + (th(i, j + f) > 0.6 ? 1 : 0) ? LAVA[1] : LAVA[2]).concat(1);
      });
      const n = Math.min(158, h + 2); g.globalAlpha = 0.95 * a; g.drawImage(pic, 0, 0, W, n, x - cx, y - h, W, n);
    },
    // 柱腳：河面鼓起一圈、往兩邊翻開（art-07.js 的 jetBase 叫它畫）。k 0～1 是現在噴得多兇
    jetFoot(g, x, y, w, k, t) {
      const f = Math.floor(t * 12) % 3, sw = Math.round(w + 3 + 5 * k), lip = Math.round(2 + 3 * k), hw = sw + 7, up = 9, rx = step(sw * 2.4, 6);
      const glow = make(`jfg|${rx}`, rx * 2 + 1, 13, (i, j) => { const q = Math.floor((1 - Math.hypot((i - rx) / rx, (j - 6) / 6.5)) * 3 + th(i, j)); return q > 0 ? [255, 128, 32, Math.min(3, q) / 3] : null; });
      const pic = make(`jf|${w}|${sw}|${lip}|${f}`, hw * 2 + 1, up + 4, (i, j) => {
        const d = Math.abs(i - hw), top = up - (3 + k * 2) * Math.pow(CL(1 - d / (sw + 0.5)), 0.8);
        if (j > up) return d < sw + 1 - (j - up) * 3 && (i + f * 2 + j * 4) % 7 < 4 ? LAVA[j === up + 1 ? 3 : 2].concat(1) : null;   // 水面的亮紋
        if (d > sw - 2) { const u = (d - sw + 2) / 7, yy = up - 1 - (lip + 1.5) * Math.sin(u * Math.PI); return u <= 1 && Math.abs(j - yy) < (u < 0.7 ? 1 : 0.6) && (i + f) % 4 < 3 ? LAVA[u < 0.5 ? 3 : 2].concat(1) : null; }   // 往兩邊翻出去的岩漿
        return j < top ? null : LAVA[j - top < 1 ? 3 : 2].concat(1);
      });
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 * k; g.drawImage(glow, x - rx, y - 7); g.restore();
      g.globalAlpha = 0.95; g.drawImage(pic, x - hw, y - up); g.globalAlpha = 1;
    },
    // 噴發時把附近照亮：一圈一圈的圓暈。r 是原本方塊的半寬
    glow(g, x, y, r, a) {
      const k = Math.min(112, step(r * 1.8, 14)), v = Math.round(k * 0.7), pic = make(`glow|${k}`, k * 2 + 1, v * 2 + 1, (i, j) => { const d = Math.hypot((i - k) / k, (j - v) / v), q = Math.floor((1 - d) * 5 + th(i, j) * 0.95); return d < 1 && q > 0 ? [255, 112, 32, q / 5] : null; });
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a * 1.7); g.drawImage(pic, x - k, y - Math.round(r * 0.3) - v); g.restore();
    },
    // 能量柱（鬼火柱、劍柱、血煞柱、冰柱）：頂端收尖，兩側打散，裡面一道一道往上竄，腳下一圈光
    pillar(g, x, y, w, h, c1, c2, t, a) {
      const W = step(w, 2), f = Math.floor(t * 14) % 4, hw = W + 3, A = rgb(c1), C = rgb(c2);
      const pic = make(`pil|${c1}|${c2}|${W}|${f}`, hw * 2 + 1, 176, (i, j) => {
        const d = Math.abs(i - hw + Math.sin(j * 0.22 + f * 1.57) * (j < 30 ? 1.2 : 0.4)), u = Math.pow(CL(j / (W * 4 + 8)), 0.6), o = (W + 2.6) * u, e = 1 - d / (o || 1); if (o < 0.4 || e <= 0) return null;
        if (d <= Math.max(0.5, W * 0.42 * u)) return C.concat(1);
        const s = (j + f * 6 + Math.floor(H(i, 21) * 26)) % 26 < 6 && e > 0.25, q = Math.floor(e * 3.4 + th(i, j)); return q > 0 || s ? (s ? C : A).concat(s ? 0.5 : Math.min(3, q) / 3 * 0.78) : null;
      });
      const rx = W * 2 + 6, pool = make(`pool|${c1}|${rx}`, rx * 2 + 1, 9, (i, j) => { const e = 1 - Math.hypot((i - rx) / rx, (j - 4) / 4.5), q = Math.floor(e * 3 + th(i, j)); return q > 0 ? A.concat(Math.min(3, q) / 3) : null; });
      const n = Math.min(174, h);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(pic, 0, 0, hw * 2 + 1, n, x - hw, y - n, hw * 2 + 1, n); g.drawImage(pool, x - rx, y - 5); g.restore();
    },
    // 從天上照下來的一道光：兩側打散，落地的地方一圈亮
    beam(g, x, w, c, a) {
      const A = rgb(c), hw = w + 2, B1 = 170, pic = make(`beam|${c}|${w}`, hw * 2 + 1, B1, (i, j) => {
        const d = Math.abs(i - hw), k = CL((B1 - j) / 10), e = 1 - d / (hw + 0.5); if (d <= Math.max(1, w / 3)) return k > th(i, j) ? A.concat(1) : null;
        const q = Math.floor(e * 3.2 + th(i, j)); return q > 0 && k > th(i, j) ? A.concat(Math.min(3, q) / 3 * ((j * 3 + i * 7) % 41 < 9 ? 0.8 : 0.55)) : null;
      }), rx = w * 2 + 5, pool = make(`pool|${c}|${rx}`, rx * 2 + 1, 9, (i, j) => { const e = 1 - Math.hypot((i - rx) / rx, (j - 4) / 4.5), q = Math.floor(e * 3 + th(i, j)); return q > 0 ? A.concat(Math.min(3, q) / 3) : null; });
      g.globalAlpha = a; g.drawImage(pic, x - hw, 0); g.drawImage(pool, x - rx, B1 - 7);
    },
    // 掠過背景的怨靈：頭、兩個眼窩、張開的嘴，後面拖著破破爛爛的長尾。dir 1 往右飛
    wraith(g, x, y, dir, c, eye, t, a) {
      const f = Math.floor(t * 9) % 3, W = 34, A = rgb(c), E = rgb(eye), pic = make(`wra|${c}|${eye}|${dir}|${f}`, W, 19, (i0, j) => {
        const i = dir > 0 ? i0 : W - 1 - i0, hx = 25, hy = 8, hd = Math.hypot((i - hx) / 7, (j - hy) / 7), dark = (k) => [A[0] * k, A[1] * k, A[2] * k];
        if (i >= 26 && i <= 33 && (j === 14 + (i > 30 ? (i & 1) : 0) || (j === 15 && i < 29))) return A.concat(0.7);   // 往前抓的手
        const u = CL((hx - i) / hx), cy = hy + 1 + Math.sin(u * 5.5 + f * 2.1) * 2.6 * u, th2 = 6.4 * Math.pow(1 - u, 0.75) - (H(i, 31 + f) > 0.55 ? 1.6 * u : 0), tail = i <= hx && Math.abs(j - cy) < th2 && 1 - u * 0.85 > th(i, j) * 0.9;
        if (hd > 1 && !tail) return null;
        if (hd <= 1) {
          const ex = i - 23, ey = j - 6, ex2 = i - 28;
          if (ey >= 0 && ey < 3 && ((ex >= 0 && ex < 3) || (ex2 >= 0 && ex2 < 3))) return ey === 1 && (ex === 1 || ex === 2 || ex2 === 1 || ex2 === 2) ? E.concat(1) : [8, 14, 18, 0.9];
          if (i >= 25 && i <= 28 && j >= 11 && j <= 13 + (f === 1 ? 1 : 0)) return [8, 14, 18, 0.9];
          if (hd > 0.8 && j < 6) return [Math.min(255, A[0] + 70), Math.min(255, A[1] + 50), Math.min(255, A[2] + 60), 1];
        }
        return (j > hy + 3 && (i + j) % 3 === 0 ? dark(0.55) : A).concat(0.92 - u * 0.35);
      });
      g.globalAlpha = Math.min(1, a); g.drawImage(pic, x - (dir > 0 ? 20 : 8), y - 5);
    },
    // 畫面四角結霜：冰枝從角落往裡長
    frost(g, a) {
      const W = 46, D = 30, at = (sx, sy) => Pic201(`frost|${sx}|${sy}`, W, D, (R, o) => {
        const P = (c, al, x, y, w, h) => { x = Math.round(x); y = Math.round(y); o.globalAlpha = al; R(c, sx ? W - x - w : x, sy ? D - y - h : y, w, h); };
        for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { const e = 1 - Math.hypot(x / W, y / D) * 1.25; if (e > th(x, y)) P('#a8d8f0', 0.4, x, y, 1, 1); }
        [[0.12, 44], [0.42, 36], [0.8, 31], [1.25, 29]].forEach(([an, L], k) => { for (let i = 2; i < L; i++) {
          const x = Math.cos(an) * i, y = Math.sin(an) * i; P(i < L * 0.6 ? '#ffffff' : '#d8f6ff', 1 - i / L * 0.5, x, y, i < L * 0.35 ? 2 : 1, 1);
          if (i % 6 === (k * 2) % 6 && i > 5) for (const s of [-1, 1]) for (let j = 1; j < (L - i) * 0.32; j++) P('#d8f6ff', 0.85 - i / L * 0.4, x + Math.cos(an + s * 1.05) * j, y + Math.sin(an + s * 1.05) * j, 1, 1);
        } });
        o.globalAlpha = 1;
      });
      g.globalAlpha = Math.min(1, a); g.drawImage(at(0, 0), 0, 0); g.drawImage(at(1, 0), 320 - W, 0); g.drawImage(at(0, 1), 0, 180 - D); g.drawImage(at(1, 1), 320 - W, 180 - D);
    },
    // 閃電：一格一格的折線，外圈一層光，中途岔出兩小支。pts 是一節一節的 [x, y]
    bolt(g, pts, col, a, glow) {
      g.fillStyle = col; g.globalAlpha = a * 0.35; for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], glow);
      g.globalAlpha = a * 0.7; [1, 3].forEach((k, s) => { const p = pts[k]; if (!p) return; const d = s ? -1 : 1, q = [p[0] + d * 9, p[1] + 9]; line(g, p[0], p[1], q[0], q[1], 1); line(g, q[0], q[1], q[0] + d * 2, q[1] + 10, 1); });
      g.fillStyle = '#ffffff'; g.globalAlpha = a; for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i < pts.length * 0.6 ? 2 : 1);
    },
    // 樓層裡的燈火：原本是四圈平滑的同心圓，月亮和水面上會看到靶心。呼叫的人先設好 lighter 和透明度
    lamp(g, x, y, r, c) {
      const k = Math.max(3, Math.round(r)), A = rgb(c), pic = make(`lamp|${c}|${k}`, k * 2 + 1, k * 2 + 1, (i, j) => { const q = Math.floor((1 - Math.hypot(i - k, j - k) / (k + 0.5)) * 4.4 + th(i, j)); return q > 0 ? A.concat(Math.min(4, q) * 0.09) : null; });
      g.drawImage(pic, Math.round(x) - k, Math.round(y) - k);
    },
    // 頭目身後的光：原本是六層圓盤一條一條疊（每格五百多筆），改成一張存好的圓暈。R 最外圈、n 幾層、a 每一層多亮；呼叫的人先設好 lighter
    halo(g, x, y, R, n, c, a) {
      const k = Math.max(4, Math.round(R)), A = rgb(c), pic = make(`halo|${c}|${k}|${n}`, k * 2 + 1, k * 2 + 1, (i, j) => { const v = (1 - Math.hypot(i - k, j - k) / (k + 0.5)) * n, q = Math.floor(v + th(i, j)); return v > 0 && q > 0 ? A.concat(Math.min(n, q) / n) : null; });
      g.globalAlpha = Math.max(0, Math.min(1, a * n)); g.drawImage(pic, Math.round(x) - k, Math.round(y) - k);
    },
    // 半圈水波，一格一格；top 畫上半圈。顏色和透明度由呼叫的人先設好
    wave(g, cx, cy, rx, ry, top) {
      const n = Math.floor(rx), at = (d) => Math.round(cy + (top ? -1 : 1) * ry * Math.sqrt(Math.max(0, 1 - (d / rx) ** 2)));
      for (let d = -n; d < n; d += 2) { const a = at(d), b = at(d + 2), y = Math.min(a, b); g.fillRect(Math.round(cx + d), y, 2, Math.max(1, Math.abs(b - a))); }
    },
    // 燈塔掃過來的光：從 (x, y) 往外張開、越遠越淡，L 有正負（往左往右），up、dn 是尾端往上往下張多開
    sweep(g, x, y, L, up, dn) { const n = Math.ceil(Math.abs(L) / 3), al = g.globalAlpha; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = Math.round(y - up * u), b = Math.round(y + dn * u); g.globalAlpha = al * (u < 0.5 ? 1 : 2 - u * 2); g.fillRect(L > 0 ? x + i * 3 : x - 3 - i * 3, a, 3, Math.max(1, b - a)); } },
    // 一縷霧：中間厚、兩頭慢慢散掉。透明度由呼叫的人先設好
    fog(g, x, y, w, c) {
      const W = step(w, 10), A = rgb(c), V = [0.2, 0.42, 0.68, 1, 1, 1, 1, 1, 0.92, 0.62, 0.36, 0.16];
      g.drawImage(make(`fog|${c}|${W}`, W, 12, (i, j) => { const l = 3 + H(j, W) * 9 + Math.abs(j - 5) * 1.5, r = 3 + H(j, W + 5) * 12 + Math.abs(j - 6) * 1.7; return CL(Math.min(i - l, W - r - i) / 16) * V[j] > th(i, j) ? A.concat(1) : null; }), x, y - 3);
    },
  };
})();

// ===== [v201art] 頭目登場：煙、光暈、閃電、烏雲、霧、砂丘、火柱、水泡、圓環 =====
// 登場的時間、位置、大小、顏色都照 art-07.js 的 P87 和各頭目的腳本，這裡只管怎麼畫：原本是平滑的圓、橢圓和漸層，放在一格一格的頭目旁邊看起來是糊的。
// 登場只有兩三秒，圖要在那幾格裡產生完，所以每一種都挑算得快的畫法：圖用整數顏色直接填，線、環、閃電一列只畫一塊
const Entry201 = (() => {
  const { th, rgb, H } = Env201, CL = (v) => Math.max(0, Math.min(1, v)), M = new Map(), TH = Array.from({ length: 16 }, (_, q) => th(q & 3, q >> 2)), sq = Math.sqrt;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], alpha = (c) => { const m = c[0] !== '#' && c.match(/[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
  const px = (c, a = 1) => (Math.round(a * 255) << 24 | Math.round(c[2]) << 16 | Math.round(c[1]) << 8 | Math.round(c[0])) >>> 0;   // 顏色和透明度併成一個整數
  // 登場的光暈大小一直在變，圖會很多張，所以另外存、只留最近用過的。fn(x, y) 給 px() 的整數，0 是空的
  const pic = (key, w, h, fn) => {
    let c = M.get(key); if (c) { M.delete(key); M.set(key, c); return c; }
    c = PX.canvas(w, h); const o = c.getContext('2d', { willReadFrequently: true }), D = o.createImageData(w, h), d = new Uint32Array(D.data.buffer);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++) d[i++] = fn(x, y);
    o.putImageData(D, 0, 0); M.set(key, c); if (M.size > 260) M.delete(M.keys().next().value);
    return c;
  };
  const near = (r) => Math.max(1, r < 14 ? Math.round(r) : r < 44 ? Math.round(r / 2) * 2 : Math.round(r / 4) * 4);
  // 橢圓形、由裡往外 n 階變淡的一片，邊緣打散
  const disc = (key, X, Y, n, A, boost = 1) => pic(key, X * 2 + 1, Y * 2 + 1, (() => { const P = [0]; for (let q = 1; q <= n; q++) P.push(px(A, q / n)); const u = 1 / (X + 0.5), v = 1 / (Y + 0.5), k = n * boost; return (i, j) => { const a = (i - X) * u, b = (j - Y) * v, d = (1 - sq(a * a + b * b)) * k; return d <= 0 ? 0 : P[Math.min(n, d + TH[i & 3 | (j & 3) << 2] | 0)]; }; })());
  const XA = new Int16Array(180), XB = new Int16Array(180), RUN = [];
  // 上下走的折線：先記下每一列從哪裡到哪裡，再把每一層（粗細、顏色、透明度）一列一塊畫上去
  const zig = (g, P, layers) => {
    XA.fill(999); XB.fill(-999); let y0 = 180, y1 = -1;
    for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); for (let k = 0; k <= n; k++) { const x = Math.round(ax + dx * k / n), y = Math.round(ay + dy * k / n); if (y < 0 || y > 179) continue; if (x < XA[y]) XA[y] = x; if (x > XB[y]) XB[y] = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    for (const [wf, c, a, st = 1] of layers) {   // st 幾列併成一塊：外圍的光用兩列，白芯一列
      if (a <= 0.004) continue; g.globalAlpha = Math.min(1, a); g.fillStyle = c;
      for (let y = y0; y <= y1; y += st) { let p = XA[y], q = XB[y]; if (st > 1 && y < y1) { p = Math.min(p, XA[y + 1]); q = Math.max(q, XB[y + 1]); } if (q >= p) { const w = Math.max(1, Math.round(wf((y - y0) / (y1 - y0 || 1)))); g.fillRect(p - (w >> 1), y, q - p + w, Math.min(st, y1 + 1 - y)); } }
    }
  };
  const FW = 162, FH = 92, F = new Float32Array(FW * FH), E = new Float32Array(FW * FH), FOG = new Map();
  return {
    // 一團煙：四五個圓疊成的，左上一道亮邊、右下一道暗邊，外緣打散。透明度和疊色由呼叫的人先設好
    puff(g, x, y, r, c, sd) {
      let R = Math.max(1, Math.round(r)); x = Math.round(x); y = Math.round(y); if (R > 6) R = R < 13 ? Math.round(R / 2) * 2 : R < 25 ? Math.round(R / 3) * 3 : Math.round(R / 4) * 4;   // 大的分級，少產生幾張圖
      if (R < 3) { g.fillStyle = c; g.fillRect(x - R, y - R + 1, R * 2 + 1, R * 2 - 1); g.fillRect(x - R + 1, y - R, R * 2 - 1, 1); g.fillRect(x - R + 1, y + R, R * 2 - 1, 1); return; }
      const k = (sd || 0) % 2, m = R + 1, W = m * 2 + 1, key = `puff|${c}|${R}|${k}`; let p = M.get(key);
      if (!p) {
        const A = rgb(c), S = new Uint8Array(W * W), d = Math.max(1, Math.round(R * 0.26)), lum = (A[0] * 0.3 + A[1] * 0.6 + A[2] * 0.1) / 255, hi = px(mix(A, [255, 255, 255], 0.05 + 0.2 * lum)), lo = px(mix(A, [0, 0, 0], 0.3)), md = px(A);
        const put = (bx, by, br) => { for (let j = Math.max(0, Math.ceil(m + by - br)); j <= Math.min(W - 1, m + by + br); j++) { const w = sq(br * br - (j - m - by) * (j - m - by)), a = Math.max(0, Math.ceil(m + bx - w)), b = Math.min(W - 1, Math.floor(m + bx + w)); if (b >= a) S.fill(1, j * W + a, j * W + b + 1); } };
        put(0, 0, R * 0.7); for (let i = 0; i < 5; i++) { const an = i * 1.257 + H(i, 61 + k) * 0.8, q = 0.4 + 0.14 * H(i, 63 + k); put(Math.cos(an) * R * (1 - q), Math.sin(an) * R * (1 - q), R * q); }
        const at = (i, j) => i >= 0 && j >= 0 && i < W && j < W && S[j * W + i] === 1;
        p = pic(key, W, W, (i, j) => { if (!S[j * W + i] || TH[i & 3 | (j & 3) << 2] > 0.55 && !(at(i - 1, j) && at(i + 1, j) && at(i, j - 1) && at(i, j + 1))) return 0; return !at(i - d, j - d) ? hi : !at(i + d, j + d) ? lo : md; });
      }
      g.drawImage(p, x - m, y - m);
    },
    // 光暈，中心 a 往外變淡（疊亮）
    glow(g, x, y, r, col, a) { const k = near(r), key = `glow|${col}|${k}`, o = g.globalCompositeOperation, ga = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = ga * Math.min(1, a); g.drawImage(M.get(key) || disc(key, k, k, 5, rgb(col)), Math.round(x) - k, Math.round(y) - k); g.globalCompositeOperation = o; g.globalAlpha = ga; },
    // 燈火的光：越往外掉得越快，光只聚在燈旁邊（節日和劇情場景的燈籠、火堆用）
    soft(g, x, y, r, col, a) {
      const k = near(r), key = `soft|${col}|${k}`, o = g.globalCompositeOperation, ga = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.globalAlpha = ga * Math.min(1, a);
      g.drawImage(M.get(key) || pic(key, k * 2 + 1, k * 2 + 1, (() => { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((q) => (q ? px(rgb(col), q / 8) : 0)), u = 1 / (k + 0.5); return (i, j) => { const p = (i - k) * u, q = (j - k) * u, d = 1 - sq(p * p + q * q); return d <= 0 ? 0 : P[Math.min(8, d * d * 8 + TH[i & 3 | (j & 3) << 2] | 0)]; }; })()), Math.round(x) - k, Math.round(y) - k); g.globalCompositeOperation = o; g.globalAlpha = ga;
    },
    // 地上的一灘：中間 c0、外圈 c1，邊緣散掉
    pool(g, cx, y, rx, ry, c0, c1, a) {
      const X = near(rx), Y = Math.max(1, Math.round(ry)), ga = g.globalAlpha, key = `pool|${c0}|${c1}|${X}|${Y}`; g.globalAlpha = ga * a;
      g.drawImage(M.get(key) || pic(key, X * 2 + 1, Y * 2 + 1, (() => {
        const A = rgb(c0), B = rgb(c1), a0 = alpha(c0), a1 = alpha(c1), P = [0, 1, 2, 3, 4].map((q) => px(mix(A, B, q / 4), a0 + (a1 - a0) * q / 4)), Q = [0, 1, 2, 3, 4].map((q) => px(B, a1 * q / 4)), u = 1 / (X + 0.5), v = 1 / (Y + 0.5);
        return (i, j) => { const p = (i - X) * u, q = (j - Y) * v, d = sq(p * p + q * q), t = TH[i & 3 | (j & 3) << 2]; return d >= 1 ? 0 : d < 0.62 ? P[Math.min(4, d * 6.45 + t | 0)] : Q[Math.min(4, (1 - d) * 10.5 + t | 0)]; };
      })()), Math.round(cx) - X, Math.round(y) - Y); g.globalAlpha = ga;
    },
    // 從天上照下來的一道光：兩側打散，中間一條白芯，落地的地方一圈亮
    beam(g, x, w, y0, y1, col, a) {
      const k = near(w), h = Math.min(180, Math.round(y1 - y0)), X = Math.round(x), rx = Math.max(4, Math.round(k * 1.25)), ry = Math.max(3, Math.round(k * 0.24)), c = Math.max(1, Math.round(k * 0.24));
      g.save(); try {
        g.globalCompositeOperation = 'lighter'; const a0 = g.globalAlpha, A = rgb(col); g.globalAlpha = a0 * Math.min(1, a);
        g.drawImage(pic(`beam|${col}|${k}`, k * 2 + 1, 180, (() => { const P = [0, 1, 2, 3, 4, 5].map((q) => (q ? px(A, q / 5 * 0.9) : 0)), Z = [0, 1, 2, 3, 4, 5].map((q) => (q ? px(A, q / 5) : 0)); return (i, j) => ((i * 5 + j) % 47 < 7 ? Z : P)[Math.min(5, (1 - Math.abs(i - k) / (k + 0.5)) * 5 + TH[i & 3 | (j & 3) << 2] | 0)]; })()), 0, 180 - h, k * 2 + 1, h, X - k, Math.round(y0), k * 2 + 1, h);
        g.drawImage(disc(`foot|${col}|${rx}|${ry}`, rx, ry, 3, A, 1.2), X - rx, Math.round(y1) - ry);
        g.globalAlpha = a0 * Math.min(1, a * 0.7); g.fillStyle = '#ffffff'; g.fillRect(X - (c >> 1), Math.round(y0), c, h);
      } finally { g.restore(); }
    },
    // 閃電：一格一格的折線，白芯外面兩層光，往下越來越細，中途岔出幾支。P 是一節一節的 [x, y]
    bolt(g, P, rnd, col, w, a) {
      const Q = [P[0]], long = Math.abs(P[P.length - 1][1] - P[0][1]) > 70, c = `rgb(${col})`, j = long ? 5 : 2;
      for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; Q.push([(x0 + x1) / 2 + (rnd() - 0.5) * j * 2, (y0 + y1) / 2 + (rnd() - 0.5) * j]); Q.push(P[i]); }
      const co = g.globalCompositeOperation, ga = g.globalAlpha; g.globalCompositeOperation = 'lighter';
      zig(g, Q, [[(u) => w * 3.4 * (1 - u * 0.35), c, 0.2 * a, 2], [(u) => w * 1.8 * (1 - u * 0.3) + 0.6, c, 0.5 * a, 2], [(u) => w * 0.95 * (1 - u * 0.35), '#ffffff', a]]);
      if (long) for (const [k, d, s] of w > 1.5 ? [[4, 1, 1], [2, -1, 0.8], [6, -1, 0.6]] : [[4, 1, 1]]) { const b = P[k], T = [b]; for (let i = 1; i < 5; i++) T.push([b[0] + d * (i * 4.5 + (rnd() - 0.5) * 5) * s, b[1] + (i * 7 + (rnd() - 0.5) * 4) * s]); zig(g, T, [[() => Math.max(2, w), c, 0.35 * a], [(u) => (u < 0.5 && w > 1.5 ? 2 : 1), '#ffffff', 0.8 * a]]); }
      g.globalCompositeOperation = co; g.globalAlpha = ga;
    },
    // 一圈環：一列兩塊，不會疊到。顏色和透明度由呼叫的人先設好；yMax 以下不畫
    ring(g, cx, cy, rx, ry, w, yMax = 180) {
      const W = Math.max(1, Math.round(w)), X1 = rx + W / 2, Y1 = ry + W / 2, X0 = X1 - W, Y0 = Y1 - W, X = Math.round(cx), Y = Math.round(cy), n = Math.floor(Y1);
      for (let j = Math.max(-n, -Y); j <= n && Y + j < yMax; j++) {
        const o = Math.round(X1 * sq(Math.max(0, 1 - j * j / (Y1 * Y1)))), p = Y0 > 0 ? 1 - j * j / (Y0 * Y0) : -1, i = p > 0 ? Math.min(o - 1, Math.round(X0 * sq(p))) : -1;
        if (i < 0) g.fillRect(X - o, Y + j, o * 2 + 1, 1); else { g.fillRect(X - o, Y + j, o - i, 1); g.fillRect(X + i + 1, Y + j, o - i, 1); }
      }
    },
    // 一條直線：同一列（或同一欄）的併成一塊，各塊不會疊到
    line(g, x0, y0, x1, y1, w) {
      w = Math.max(1, Math.round(w)); const o = w >> 1, ax = Math.round(x0), ay = Math.round(y0), dx = Math.round(x1) - ax, dy = Math.round(y1) - ay, X = Math.abs(dx), Y = Math.abs(dy), sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, n = Math.min(X, Y) + 1, L = Math.max(X, Y) + 1;
      for (let k = 0; k < n; k++) { const a = Math.round(k * L / n), b = Math.round((k + 1) * L / n) - 1; if (b < a) continue; if (X >= Y) g.fillRect(sx > 0 ? ax + a : ax - b, ay + k * sy - o, b - a + 1, w); else g.fillRect(ax + k * sx - o, sy > 0 ? ay + a : ay - b, w, b - a + 1); }
    },
    // 壓扁的圓上的一段弧。half 1 只畫前半圈、-1 只畫後半圈；layers 是 [[粗細, 顏色], …]，每一層走同一條線
    arc(g, cx, cy, rx, ry, a0, a1, half, layers) {
      const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 0.6)); let m = 0, on = false, sx = 0, lx = 0, ly = 0;
      for (let i = 0; i <= n; i++) {
        const an = a0 + (a1 - a0) * i / n, s = Math.sin(an), ok = !half || half > 0 === s >= 0, x = Math.round(cx + Math.cos(an) * rx), y = Math.round(cy + s * ry);
        if (on && (!ok || y !== ly)) { RUN[m++] = sx; RUN[m++] = lx; RUN[m++] = ly; if (ok) sx = x === lx ? x : x > lx ? lx + 1 : lx - 1; else on = false; }
        if (ok && !on) { on = true; sx = x; } if (ok) { lx = x; ly = y; }
      }
      if (on) { RUN[m++] = sx; RUN[m++] = lx; RUN[m++] = ly; }
      for (const [w, c] of layers) { const o = w >> 1; g.fillStyle = c; for (let i = 0; i < m; i += 3) { const a = RUN[i], b = RUN[i + 1]; g.fillRect(a < b ? a : b, RUN[i + 2] - o, (a < b ? b - a : a - b) + 1, w); } }
    },
    // 往中間捲進去的一條旋臂：a0 起的角度、turn 轉多少、shrink 縮到剩多少；粗細和透明度從 w0、al0 變到 w1、al1。沿著兩側圍成幾段填滿，越往裡越細越淡。
    // 顏色由呼叫的人先設好；要在 Hard201.run 裡面用，填出來才是一格一格的
    spiral(g, cx, cy, r, ry, a0, turn, shrink, w0, w1, al0, al1) {
      const n = 30, m = 6, P = []; for (let i = 0; i <= n; i++) { const v = i / n, an = a0 + v * turn, rr = r * (1 - v * shrink); P.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * ry]); }
      const E = P.map(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = (w0 + (w1 - w0) * i / n) / 2 / (Math.hypot(dx, dy) || 1); return [x - dy * k, y + dx * k, x + dy * k, y - dx * k]; }), ga = g.globalAlpha;
      for (let c = 0; c < m; c++) { const a = c * n / m, b = a + n / m; g.globalAlpha = ga * CL(al0 + (al1 - al0) * (c + 0.5) / m); g.beginPath(); g.moveTo(E[a][0], E[a][1]); for (let i = a + 1; i <= b; i++) g.lineTo(E[i][0], E[i][1]); for (let i = b; i >= a; i--) g.lineTo(E[i][2], E[i][3]); g.closePath(); g.fill(); }
      g.globalAlpha = ga;
    },
    // 烏雲：底下平、上面一球一球鼓起來，前面的球蓋住後面的。lit 0～1 是雲裡正在閃的電把它照多亮（從雲底往上亮）
    cloud(g, x, y, rx, ry, sd, a, lit) {
      const X = Math.round(rx), Y = Math.round(ry), W = X * 2 + 1, h = Math.round(Y * 2.5), base = h - 1, key = `cld|${X}|${Y}|${sd}`; let O = M.get(key), Z = M.get(key + 'L');
      if (!O || !Z) {
        const B = [], D = [[12, 12, 24], [22, 22, 42], [36, 37, 62], [60, 62, 94]].map((c) => px(c)), L = [[70, 78, 132], [104, 114, 176], [150, 162, 220], [214, 222, 255]].map((c) => px(c)), Q = new Float32Array(W * h).fill(-1), V = new Float32Array(W * h);
        for (const [n, up, z] of [[4, 0.62, 0.62], [5, 0.3, 0.5], [6, 0, 0.4]]) for (let i = 0; i < n; i++) { const u = ((i + 0.5 + (H(i, sd + n) - 0.5) * 0.7) / n * 2 - 1) * (1 - up * 0.45), br = Y * (z + 0.3 * H(i, sd + 73 + n)) * (1 - u * u * 0.35); B.push([X + u * (X - br), base - br * 0.55 - Y * up * 1.25 * (1 - u * u * 0.6), br]); }   // 後排在上先畫、前排在下後畫
        for (const [bx, by, br] of B) for (let j = Math.max(0, Math.ceil(by - br)); j <= Math.min(h - 1, by + br); j++) { const w = sq(br * br - (j - by) * (j - by)) / 0.86; for (let i = Math.max(0, Math.ceil(bx - w)), e = Math.min(W - 1, bx + w); i <= e; i++) { const p = (i - bx) * 0.86, k = j * W + i; Q[k] = 1 - sq(p * p + (j - by) * (j - by)) / br; V[k] = (j - by) / br; } }
        const shape = (T, pick) => (i, j) => { const k = j * W + i, q = Q[k], d = TH[i & 3 | (j & 3) << 2]; if (q < 0 || j > base - (H(i >> 2, sd + 5) > 0.5 ? 1 : 0) || q < 0.1 && d > 0.6 && (!j || Q[k - W] < 0)) return 0; return T[pick(q, V[k], (base - j) / h, d)]; };
        O = pic(key, W, h, shape(D, (q, v, u, d) => (v < -0.15 && q < 0.2 ? 3 : v < 0.1 && q < 0.42 + d * 0.12 ? 2 : u < 0.12 ? 0 : 1)));
        Z = pic(key + 'L', W, h, shape(L, (q, v, u, d) => Math.max(0, Math.min(3, Math.floor(3.4 - u * 5.4 + (d - 0.5) * 0.9 - (q < 0.14 ? 1 : 0))))));
      }
      x = Math.round(x) - X; y = Math.round(y) - h + Y; g.globalAlpha = CL(a); g.drawImage(O, x, y); if (lit > 0.05) { g.globalAlpha = CL(a * lit); g.drawImage(Z, x, y); } g.globalAlpha = 1;
    },
    // 壓在天頂的一整排雲底，左右接得起來。t 決定飄到哪裡
    ceiling(g, t, a, lit) {
      const W = 400, h = 34, o = Math.round(t * 9) % W; let A = M.get('ceil'), Z = M.get('ceilL');
      if (!A || !Z) {
        const T = new Int16Array(W).fill(8); for (let i = 0; i < 32; i++) { const bx = i * 12.5 + H(i, 91) * 8, by = H(i, 93) * 7 - 5, br = 13 + H(i, 95) * 11, w = Math.floor(br / 0.85); for (let d = -w; d <= w; d++) { const k = ((Math.round(bx) + d) % W + W) % W, y = Math.floor(by + sq(Math.max(0, br * br - d * d * 0.7225))); if (y > T[k]) T[k] = y; } }   // 每一欄垂到多低
        const shape = (P) => (i, j) => { const u = T[i] - j, d = TH[i & 3 | (j & 3) << 2]; return u < 0 || u < 1 && d > 0.5 ? 0 : P[u < 2 ? 2 : u < 6 + d * 2 ? 1 : 0]; };
        A = pic('ceil', W, h, shape([[10, 10, 20], [15, 15, 28], [20, 20, 36]].map((c) => px(c)))); Z = pic('ceilL', W, h, shape([[34, 38, 70], [58, 64, 110], [92, 100, 156]].map((c) => px(c))));
      }
      g.globalAlpha = CL(a); g.drawImage(A, -o, 0); g.drawImage(A, W - o, 0); if (lit > 0.05) { g.globalAlpha = CL(a * lit); g.drawImage(Z, -o, 0); g.drawImage(Z, W - o, 0); } g.globalAlpha = 1;
    },
    // 一大片霧：每團是 [x, y, 半寬, 半高, 濃度]，先算每一格疊起來多濃，再分成幾階畫。分開一團一團疊的話點陣會打架。
    // list 是給出這些團的函式；霧飄得慢，一秒重算十五次就夠，中間幾格沿用 id 那一張。rim [放大多少, 濃度乘多少, 顏色]：同樣這幾團，外面再罩一圈別的顏色
    mist(g, id, list, col, rim) {
      let M9 = FOG.get(id); if (!M9) { const c = PX.canvas(FW, FH), o = c.getContext('2d', { willReadFrequently: true }), D = o.createImageData(FW, FH); FOG.set(id, M9 = { c, o, D, d: new Uint32Array(D.data.buffer), at: -1, b: null }); }
      const show = () => { if (!M9.b) return; const [x, y, w, h] = M9.b, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(M9.c, x, y, w, h, x * 2 - 1, y * 2 - 1, w * 2, h * 2); g.imageSmoothingEnabled = sm; };
      const now = typeof ANIM !== 'undefined' ? Math.floor(ANIM.t * 15) : -2; if (now === M9.at) return show(); M9.at = now; M9.b = null; const L = list();
      F.fill(1); if (rim) E.fill(1); let n = 0, x0 = FW, x9 = 0, y0 = FH, y9 = 0; const z = rim ? rim[0] : 1, ea = rim ? rim[1] : 0;
      for (const [x, y, rx, ry, a] of L) {
        if (a <= 0.01 || rx < 1 || ry < 1) continue; const cx = x / 2 + 0.5, cy = y / 2 + 0.5, X = rx * z / 2, Y = ry * z / 2, a0 = Math.max(0, Math.ceil(cx - X)), a1 = Math.min(FW - 1, Math.floor(cx + X)), b0 = Math.max(0, Math.ceil(cy - Y)), b1 = Math.min(FH - 1, Math.floor(cy + Y)); if (a1 < a0 || b1 < b0) continue; n++;
        if (a0 < x0) x0 = a0; if (a1 > x9) x9 = a1; if (b0 < y0) y0 = b0; if (b1 > y9) y9 = b1; const ix = 1 / X;
        for (let j = b0; j <= b1; j++) {
          const v = (j - cy) / Y, vv = v * v, w = X * sq(Math.max(0, 1 - vv)); for (let i = Math.max(a0, Math.ceil(cx - w)), e = Math.min(a1, cx + w), k = j * FW + i; i <= e; i++, k++) {
            const u = (i - cx) * ix, d = sq(u * u + vv), q = d * z; if (q < 1) F[k] *= 1 - a * (q < 0.55 ? 1 - q * 0.727 : (1 - q) * 1.333); if (rim) E[k] *= 1 - a * ea * (d < 0.55 ? 1 - d * 0.727 : (1 - d) * 1.333);
          }
        }
      }
      if (!n) return; const A = rgb(col), B = rim && rgb(rim[2]), P = [], w = x9 - x0 + 1, h = y9 - y0 + 1;
      for (let q = 0; q <= 10; q++) for (let e = 0; e <= 10; e++) { const p = q / 10, r = (rim ? e / 10 : 0) * (1 - p), s = p + r; P.push(s > 0 ? px(rim ? mix(B, A, p / s) : A, s) : 0); }
      for (let j = y0; j <= y9; j++) for (let i = x0, k = j * FW + x0; i <= x9; i++, k++) { const t = TH[i & 3 | (j & 3) << 2], e = rim ? (1 - E[k]) * 10 + t | 0 : 0; M9.d[k] = P[((1 - F[k]) * 10 + t | 0) * 11 + e]; }
      M9.o.putImageData(M9.D, 0, 0, x0, y0, w, h); M9.b = [x0, y0, w, h]; show();
    },
    // 砂丘：受光的一面亮、背光的一面暗，坡上有風吹出來的砂紋，砂粒一直往下滑。高低的弧度跟原本一樣
    dune(g, cx, ft, w, h, a, t) {
      const n = Math.max(2, Math.round(w / 2)), T = new Array(n + 1).fill(0), S = [[0.5, -2], [0.28, h * 0.15], [0.2, h], [0, h]]; let px0 = n, pv = 0;
      for (let i = 0; i <= 48; i++) { const u = i / 48, v = 1 - u, b = [v * v * v, 3 * u * v * v, 3 * u * u * v, u * u * u], x = (S[0][0] * b[0] + S[1][0] * b[1] + S[2][0] * b[2]) * w, y = S[0][1] * b[0] + S[1][1] * b[1] + S[2][1] * b[2] + S[3][1] * b[3]; for (let k = Math.min(n, Math.floor(px0)); k >= x && k >= 0; k--) T[k] = pv + (y - pv) * (px0 - k) / (px0 - x || 1); px0 = x; pv = y; }
      T[0] = h; const X = Math.round(cx), Y = Math.round(ft) + 2, R = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }, ga = g.globalAlpha; g.globalAlpha = ga * a;
      for (let k = -n; k <= n; k++) {
        const top = Math.round(T[Math.abs(k)]) + 2; if (top < 1) continue; const x = X + k, y = Y - top, lee = k > Math.sin(top * 0.3) * 1.5, C = lee ? ['#e2bc7c', '#b88c50', '#94703c', '#745428'] : ['#fff2c4', '#f0d498', '#d8b070', '#a87e48'], b1 = Math.min(top, lee || k & 1 ? 2 : 3), ft3 = top > 12 ? Math.round(3 + Math.sin(k * 0.23) * 1.6 + H(k + 500, 9) * 1.6) : 0, b2 = Math.max(b1, Math.min(top - ft3, Math.round(top * (0.5 + 0.12 * Math.sin(k * 0.21)) + th(k + 400, 1) * 5)));
        R(C[0], x, y, 1, b1); if (b2 > b1) R(C[1], x, y + b1, 1, b2 - b1); if (top - ft3 > b2) R(C[2], x, y + b2, 1, top - ft3 - b2); if (ft3) R(C[3], x, Y - ft3, 1, ft3);
        for (let q = 8; q < top - 5; q += 7) if ((k + q * 9 + 4000) % 27 < 16) R(q > b2 ? C[3] : C[2], x, y + q + Math.round(Math.sin(k * 0.13 + q) * 1.8), 1, 1);   // 風吹出來的砂紋
      }
      for (let i = 0; i < 26; i++) { const u = (t * (0.7 + H(i, 81) * 0.7) + H(i, 83)) % 1, k = Math.round((i & 1 ? 1 : -1) * n * (0.06 + u * 0.8)), top = T[Math.abs(k)]; if (top > 3) R(i % 3 ? '#fff2c4' : '#c89a5c', X + k, Y - Math.round(top) - 2 + (i % 4), i % 5 ? 1 : 2, 1); }
      g.globalAlpha = ga;
    },
    // 噴上天的岩漿柱：跟熔岩河場地的岩漿柱同一種
    geyser(g, x, base, top, w, a) {
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0, X = Math.round(x), B = Math.round(base), h = Math.round(base - top), W = Math.max(2, Math.round(w / 2));
      g.save(); try { g.globalAlpha = 1; Env201.jet(g, X, B, W, h, t, a); if (h > 40) Env201.jetFoot(g, X, B, W, CL(Math.round(h / 22) / 5) * a, t); } finally { g.restore(); }
      Entry201.glow(g, X, top + 2, w * 1.6, '255,170,60', 0.7 * a); Entry201.glow(g, X, base - 4, w * 2.4, '255,110,30', 0.55 * a);
    },
    // 狐火：底圓頂尖、一直在竄
    foxfire(g, x, y, s, a) { Entry201.glow(g, x, y, 11, '120,90,255', 0.55 * a); Ult201.flame(g, x, y + s * 1.4, 4, s > 3.2 ? 16 : 14, performance.now() / 60 + x, '#8a74ff', '#4a30c8', '#ffffff', a); },
    // 水泡：一圈細邊，左上一點亮
    bub(g, x, y, r, c) { x = Math.round(x); y = Math.round(y); const R = Math.max(1, Math.round(r)), k = R * 2 - 1; g.fillStyle = c; g.fillRect(x - R + 1, y - R, k, 1); g.fillRect(x - R + 1, y + R, k, 1); g.fillRect(x - R, y - R + 1, 1, k); g.fillRect(x + R, y - R + 1, 1, k); if (R > 1) { g.fillStyle = '#ffffff'; g.fillRect(x - R + 1, y - R + 1, 1, 1); } },
    // 大沙漏：上下兩個玻璃球、兩塊木座、兩根柱子，砂在其中一邊，會整座翻過來
    hourglass(g, cx, cy, h, rot, col, a) {
      const w = h * 0.34, k = h / 2, R = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }, bulb = (s) => { g.beginPath(); g.moveTo(-w, -k * s); g.bezierCurveTo(-w * 1.05, -k * 0.4 * s, -3, -k * 0.34 * s, -2, 0); g.lineTo(2, 0); g.bezierCurveTo(3, -k * 0.34 * s, w * 1.05, -k * 0.4 * s, w, -k * s); g.closePath(); };
      g.save(); try {
        g.globalAlpha *= a; g.translate(cx, cy); g.rotate(rot);
        for (const s of [-1, 1]) { R('#6c4c1c', s * (w + 6) - 2, -k, 4, h); R(col, s * (w + 6) - 2, -k, 2, h); }
        g.fillStyle = 'rgba(190,220,250,0.34)'; bulb(1); g.fill(); bulb(-1); g.fill();
        g.fillStyle = '#e0a838'; g.beginPath(); g.moveTo(-w * 0.98, k); g.bezierCurveTo(-w * 1.02, k * 0.62, -w * 0.5, k * 0.5, 0, k * 0.4); g.bezierCurveTo(w * 0.5, k * 0.5, w * 1.02, k * 0.62, w * 0.98, k); g.closePath(); g.fill();
        g.fillStyle = '#ffdc84'; g.beginPath(); g.moveTo(-w * 0.8, k * 0.72); g.lineTo(0, k * 0.4); g.lineTo(w * 0.25, k * 0.5); g.lineTo(-w * 0.35, k * 0.74); g.closePath(); g.fill();
        R('#ffdc84', -1, -2, 2, k * 0.5);
        g.strokeStyle = '#f4f8ff'; g.lineWidth = 1; bulb(1); g.stroke(); bulb(-1); g.stroke();
        for (const s of [-1, 1]) { const y = s < 0 ? -k - 7 : k; R('#6c4c1c', -w - 11, y, w * 2 + 22, 7); R(col, -w - 11, y, w * 2 + 22, 3); R('#fff4c8', -w - 11, y, w * 2 + 22, 1); }
      } finally { g.restore(); }
    },
    // 大鏡子的鏡面：斜斜一道亮，由暗到亮再到暗，用點陣分階；外面一圈銀框、四角有鉚釘
    glass(g, x, y, w, h) { g.drawImage(pic(`glass|${w}|${h}`, w, h, (() => { const A = [42, 48, 72], B = [106, 120, 152], C = [26, 32, 52], P = Array.from({ length: 9 }, (_, q) => px(q < 4 ? mix(A, B, q / 4) : mix(B, C, q / 4 - 1))), s = 8 / (w * w + h * h); return (i, j) => P[Math.min(8, (i * w + j * h) * s + TH[i & 3 | (j & 3) << 2] | 0)]; })()), x, y); },
    frame(g, x, y, w, h) { const R = (c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(a, b, ww, hh); }, box = (c, d, k) => { R(c, x - d, y - d, w + d * 2, k); R(c, x - d, y + h + d - k, w + d * 2, k); R(c, x - d, y - d, k, h + d * 2); R(c, x + w + d - k, y - d, k, h + d * 2); }; box('#5c6684', 4, 1); box('#aab4d0', 3, 1); box('#e6ecfc', 2, 1); box('#8a94b0', 1, 1); for (const [a, b] of [[x - 5, y - 5], [x + w + 1, y - 5], [x - 5, y + h + 1], [x + w + 1, y + h + 1]]) { R('#5c6684', a, b, 4, 4); R('#e6ecfc', a + 1, b + 1, 2, 2); } },
    // 大風雪裡斜著飛的一片雪：三小段接起來
    flake(g, x, y, dx, dy, s) { const X = Math.round(x), Y = Math.round(y), k = Math.max(1, Math.round(dx / 3)), v = dy / 2; for (let i = 0; i < 3; i++) g.fillRect(X + i * k, Math.round(Y + v * i), k, s); },
  };
})();

// ===== [v201art] 頭目倒下以後背景跟著變：哪一層、唸到哪一句才變、變多久 =====
// 有四個頭目倒下以後，對話會說那個地方變了樣子（巨劍斷成兩截、齒輪停住、劍意落回地上、雷雲散開），背景要跟著變。
//   T 用樓層當鑰匙：b 哪個頭目、re 對話裡講到這件事的那一句（唸到才變）、dur 變的過程幾秒、back 用寶珠把頭目喚回來以後要不要變回原樣
//   on(樓層) 變了沒有（畫靜態背景用）；k(樓層, 時間) 0 還沒變、1 變好了，中間是正在變（畫會動的東西用）
//   fresh(樓層)：Explore.bgFor 每次先叫它，狀態變了就把存著的背景丟掉重畫
const After201 = (() => {
  const T = {
    j3: { b: 'swordsoul', re: /斷成兩截，斷口處/, dur: 1.1 },
    y5: { b: 'tianshu', re: /最後一個齒輪咔噠一聲停住/, dur: 2.2, back: true },
    j5: { b: 'skyblade', re: /滿天劍意落回地面/, dur: 1.4, back: true },
    x5: { b: 'meteorhound', re: /蜷在斷岸邊睡著了/, dur: 1.2, back: true }, x5r: { b: 'meteorhound', re: /天河又流了起來/, dur: 3, back: true },
    h5d: { b: 'wargeneral', re: /戰鼓停了/, dur: 0.3, back: true },
    h5: { b: 'wargeneral', re: /一個接一個卸下了甲/, dur: 2.6, back: true },
    yq2: { b: 'bellsoul', re: /雷雲一層一層散開/, dur: 2, back: true },
  }, t0 = {}, was = {}, seen = {};
  const at = (L, re) => Array.isArray(L) ? L.findIndex((l) => { const s = Array.isArray(l) ? l[l.length - 1] : l; return typeof s === 'string' && re.test(s); }) : -1;
  const k = (f, t) => {
    const o = T[f]; if (!o || typeof G === 'undefined' || !G || !G.dungeon) return 0;
    const d = typeof UI !== 'undefined' ? UI.dlg : null, i = d ? at(d.lines, o.re) : -1;
    if (i >= 0) {
      if (d.i < i) { t0[f] = null; return 0; }
      seen[f] = 1; if (t == null) return 1;
      if (t0[f] == null || t < t0[f]) t0[f] = t;
      return Math.min(1, (t - t0[f]) / o.dur);
    }
    t0[f] = null;
    // 剛打倒、對話還沒播到：先停在原本的樣子
    const W = typeof Win55 !== 'undefined' ? Win55.cur : null;
    if (W && W.first && W.b && W.b.id === o.b) { if (!seen[f]) return 0; } else seen[f] = 0;
    return (G.dungeon.bosses || {})[o.b] && !(o.back && typeof Orb39 !== 'undefined' && Orb39.on(o.b)) ? 1 : 0;
  };
  const on = (f) => k(f) > 0;
  // still：變好了、那段對話也關掉了（還在播的時候由會動的那一層來畫，播完才併進背景）；since：唸到那一句以後過了幾秒
  const still = (f) => { if (!on(f)) return false; const d = typeof UI !== 'undefined' ? UI.dlg : null; return !(d && at(d.lines, T[f].re) >= 0); };
  const since = (f, t) => { k(f, t); return t0[f] == null ? Infinity : t - t0[f]; };
  const fresh = (f) => { if (!T[f]) return; const s = on(f) ? (still(f) ? 2 : 1) : 0; if (was[f] != null && was[f] !== s) { delete Explore.bg[f]; if (typeof Warp49 !== 'undefined' && Warp49._th) Warp49._th.delete(f); } was[f] = s; };
  // 齒輪用的時間：唸到那一句以後越轉越慢，最後停在那裡
  const held = {};
  const slow = (f, t) => { const s = since(f, t), d = T[f].dur; if (s < Infinity) { const u = Math.max(0, Math.min(s, d)); held[f] = t - s + u - u * u / (2 * d); return held[f]; } if (!on(f)) { delete held[f]; return t; } return held[f] == null ? 0.6 : held[f]; };
  // 存起來重複用的小圖要分開存：變了以後鑰匙多一個加號
  const key = (f, s) => (on(f) ? s + '+' : s);
  // 纏在柱子上的閃電：一秒換九次，有時候斷一下，偶爾往旁邊岔出一小截
  const H = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const arc = (g, t, x, w, y0, y1, i) => {
    const n = Math.floor(t * 9 + i * 3.7), q = n * 1.31 + i * 17.3; if (H(q) > 0.78) return;
    const len = 20 + H(q + 1) * 16, y = y0 + H(q + 2) * (y1 - y0 - len), s = H(q + 3) < 0.5 ? 1 : -1; let px = null;
    for (let j = 0; j < len; j += 3) {
      const u = j / len, xx = Math.round(x + w / 2 - 1 + s * (u - 0.5) * (w + 4) + (H(q + j) - 0.5) * 4), yy = Math.round(y + j);
      if (px != null && Math.abs(xx - px) > 1) { g.fillStyle = '#c8dcff'; g.fillRect(Math.min(xx, px), yy, Math.abs(xx - px) + 1, 1); }
      g.fillStyle = '#7ca4ff'; g.fillRect(xx - 1, yy, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(xx, yy, 1, 3); px = xx;
    }
    if (H(q + 5) < 0.45) { const yy = Math.round(y + len * 0.5), d = H(q + 6) < 0.5 ? -1 : 1, bx = d < 0 ? x - 1 : x + w; g.fillStyle = '#c8dcff'; g.fillRect(d < 0 ? bx - 3 : bx, yy, 4, 1); g.fillRect(d < 0 ? bx - 5 : bx + 3, yy - 1, 3, 1); }
  };
  return { T, k, on, still, since, slow, key, fresh, arc };
})();

// ===== [v201art] 深層頭目的地盤：斷劍之底、中軍帳、斷岸盡頭，和劍心崖斷掉的巨劍 =====
// 三層原本借用上一層的圖（battle-06.js），跟說明對不起來。art-04.js 的背景表叫它畫，js/art-08.js 的 LIVE 叫 …live 畫會動的東西、FAR 叫 …far 畫遠景：
//   j5 斷劍之底：斷劍插在地上、劍尖全朝上方，看不到天；h5 中軍帳：帥帳裡一張空的帥案；x5 斷岸盡頭：天河斷了，水化成星光往下掉，岸邊一塊燒黑的大石滿是爪痕
const Lair201 = (() => {
  const r = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, now = (f) => After201.on(f), BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], TAU = Math.PI * 2;
  // 劍尖朝上的斷劍：x 中線、y 插進地裡的地方、h 露出來多高、w 多寬；tilt 尖端往右偏幾格、chip 刃口缺角、rune 劍脊上的字
  const blade = (g, x, y, h, w, o = {}) => {
    const B = BG43, c = o.c || '#8ca8cc', pal = [B.shade(c, -0.62), B.shade(c, -0.36), B.shade(c, -0.1), B.shade(c, 0.24), B.shade(c, o.hi != null ? o.hi : 0.72)], hw = w / 2, tip = w * 2, sd = o.seed || Math.round(x);
    // 缺角：一柄兩三處，每處三列，中間那列最深
    const cut = [], nk = o.chip ? (h > 80 ? 5 : 2) : 0; for (let i = 0; i < nk; i++) cut.push([Math.round(tip + (h - tip - 8) * ((i + 0.2 + B.hash(i, 2, sd) * 0.6) / nk)), (i + sd) % 2]);
    const dent = (j, s) => { for (const [q, e] of cut) if (e === s && Math.abs(j - q) < 2) return j === q && w > 6 ? 2 : 1; return 0; };
    for (let j = 0; j < h; j++) {
      const yy = y - h + j, m = Math.round(x + (o.tilt || 0) * (1 - j / h)), a = Math.min(hw, (j + 1) / tip * hw), l = Math.round(m - a) + dent(j, 0), e = Math.max(l + 1, Math.round(m + a) - dent(j, 1)), n = e - l;
      for (let xx = l; xx < e; xx++) {
        const u = xx - m; let k;
        if (w < 4) k = xx === l ? 4 : 1;
        else if (w < 5) k = xx === l ? 4 : xx === e - 1 && n > 2 ? 0 : u < 0 ? 3 : 1;
        else if (w < 8) k = xx === l ? 4 : u < 0 ? 3 : u === 0 && n > 2 ? 0 : xx === e - 1 ? 1 : 2;
        else k = xx === l ? 4 : xx === e - 1 ? 1 : u === 0 ? 0 : u === -1 ? 4 : u < 0 ? (BAY[yy & 3][xx & 3] < 5 + j / h * 8 ? 2 : 3) : BAY[yy & 3][xx & 3] < 6 ? 2 : 1;
        if (j > h - 5 && k > 1) k--; g.fillStyle = pal[k]; g.fillRect(xx, yy, 1, 1);
      }
      if (o.rune && j > tip + 4 && j < h - 16 && j % 11 < 7) { const q = j % 11; g.fillStyle = o.rune; if (q % 2 === 0) g.fillRect(m - 2, yy, 4, 1); else g.fillRect(m - (q === 3 ? 2 : 0), yy, 1, 1); }
    }
    // 根部擠開的碎石
    if (w > 3 && o.dirt !== false) { const d = o.dirt || '#4a5a7c', b = Math.round(hw) + 2; r(g, B.shade(d, -0.45), x - b - 1, y, b * 2 + 3, 1); for (let i = -b; i <= b; i += 2) { const q = 1 + Math.round(B.hash(i, 1, sd) * (w > 9 ? 3 : 1.6)); r(g, d, x + i, y - q, 2, q); r(g, B.shade(d, 0.35), x + i, y - q, 1, 1); } }
  };
  // 掉在地上的斷柄：握把、劍格、只剩一小截的劍身
  const hilt = (g, x, y, s, c = '#9ab0cc') => { r(g, '#0c1220', x - 7, y + 2, 16, 1); r(g, '#c89a44', s > 0 ? x - 8 : x + 7, y, 2, 2); r(g, '#5a3426', x - 6, y, 6 + (s > 0 ? 0 : 6), 2); r(g, '#8a5a3c', x - 6, y, 12, 1); r(g, '#c89a44', s > 0 ? x + 1 : x - 2, y - 2, 2, 6); r(g, '#ffe0a0', s > 0 ? x + 1 : x - 2, y - 2, 1, 3); r(g, c, s > 0 ? x + 3 : x - 7, y, 5, 2); r(g, '#e8f4ff', s > 0 ? x + 3 : x - 7, y, 4, 1); };
  // 浮在半空的斷劍：[x, y 劍柄那頭的底、長、傾斜, 落下來插在哪裡 x, y]。平常慢慢上下浮；天劍遺鋒倒下以後掉回地上，插成一片劍林
  const FLY = [[72, 62, 15, 2, 66, 140], [96, 44, 17, -2, 101, 146], [122, 74, 15, 1, 124, 141], [130, 38, 14, -1, 139, 150], [190, 40, 16, 1, 180, 149], [198, 72, 15, -2, 199, 141], [226, 46, 17, 2, 221, 147], [248, 66, 15, -1, 254, 140]];
  const fly = (g, i, x, y) => { const h = FLY[i][2]; g.drawImage(Pic201('j5fly' + i, 16, h + 10, (R, c) => BG43.sword(c, 7, h + 6, h, '#d8f0ff', FLY[i][3])), Math.round(x) - 7, Math.round(y) - h - 6); };

  const j5 = (g, R) => {
    const P = BG43, done = now('j5');
    P.ditherGrad(g, 0, 180, ['#070c1a', '#0e1a32', '#1a2e50', '#2c4a74']);
    P.ditherGlow(g, 160, 128, 88, '#3c6496', 0.5); P.ditherGlow(g, 160, 96, 46, '#5c9ccc', 0.34);
    // 遠處霧裡的一層層斷劍
    for (let i = 0; i < 26; i++) { const x = 66 + i * 7.6 + R() * 4, h = 16 + R() * 30; blade(g, x, 126 + R() * 6, h, 2 + Math.round(R()), { c: '#2c4870', hi: 0.2, tilt: (R() - 0.5) * 5, dirt: false }); }
    for (let i = 0; i < 15; i++) { const x = 70 + i * 12.6 + R() * 6, h = 22 + R() * 34; if (Math.abs(x - 160) < 13) continue; blade(g, x, 134 + R() * 3, h, 4, { c: '#4a719e', hi: 0.4, tilt: (R() - 0.5) * 6, dirt: false }); }
    // 兩邊的岩壁一路往上合起來，看不到天
    const pal = ['#04070f', '#0a1120', '#141e34', '#202e4a', '#34486c', '#6484ac'];
    const wl = (y, s) => 164 - 104 * Math.pow(Math.min(1, y / 138), 0.56) + (P.vnoise(y * 0.085, s, 7) - 0.5) * 24;
    P.crag(g, { x0: 0, x1: 176, y1: 146, pal, seed: 47, lightX: 1, cw: 16, ch: 25, rim: 0.42, inside: (x, y) => x < wl(y, 1), tone: (x, y) => -0.12 + x / 420 - Math.max(0, 40 - y) * 0.004 });
    P.crag(g, { x0: 144, x1: 320, y1: 146, pal, seed: 48, cw: 16, ch: 25, rim: 0.42, inside: (x, y) => 319 - x < wl(y, 4), tone: (x, y) => -0.12 + (319 - x) / 420 - Math.max(0, 40 - y) * 0.004 });
    // 岩壁上卡著的斷劍
    for (const [x, y, h, t] of [[38, 76, 15, 9], [70, 38, 12, 8], [276, 82, 16, -10], [246, 34, 12, -8]]) blade(g, x, y, h, 3, { c: '#6c88ac', tilt: t, dirt: false });
    // 地面：碎岩，中間一圈劍陣，正中一柄最大的斷劍
    P.bank(g, 137, ['#141c2e', '#222e46', '#34445f', '#4c6080', '#7c98bc'], { seed: 29, amp: 5, stones: 24 });
    for (const [x, y, h, w, t] of [[92, 141, 46, 4, -2], [112, 143, 33, 4, 1], [128, 141, 54, 4, -1], [190, 141, 50, 4, 1], [208, 143, 36, 4, -1], [230, 141, 56, 4, 2], [262, 142, 38, 4, 2], [54, 142, 42, 4, 2]]) blade(g, x, y, h, w, { c: '#86a2c8', tilt: t });
    P.ditherGlow(g, 160, 92, 40, '#78ccff', 0.4);
    P.pxRing(g, 160, 144, 34, 6, 0, '#4c94c0'); P.pxRing(g, 160, 144, 25, 4, 0, '#a0e0ff');
    blade(g, 160, 144, 112, 17, { c: '#a8c4e4', rune: '#58c8ff', chip: true, seed: 5, dirt: '#5c7092' });
    for (const [x, y, h, w, t] of [[11, 167, 84, 7, 2], [33, 160, 56, 5, -2], [290, 160, 60, 5, 2], [310, 168, 90, 7, -2]]) blade(g, x, y, h, w, { c: '#6a84aa', tilt: t, chip: w > 6, dirt: '#3c4a68' });
    for (const [x, y, s] of [[76, 155, 1], [140, 162, -1], [206, 158, 1], [268, 167, -1]]) hilt(g, x, y, s);
    if (done) for (const [, , h, t, x, y] of FLY) { r(g, '#1a2438', x - 3, y, 7, 1); P.sword(g, x, y, h, '#c8e0f4', t); }   // 落回地上的劍
    return { L: [{ x: 160, y: 92, c: '#a0e0ff', r: done ? 18 : 26 }], fx: done ? ['wisps'] : ['wisps', 'sparkles'] };
  };
  // 斷劍慢慢浮著；一陣風過來，插在地上的劍刃一柄接一柄閃一下（嗡嗡作響）。q 是頭目倒下以後落下來的進度
  const j5live = (g, t, wind) => {
    const q = After201.k('j5', t);
    if (q < 1) FLY.forEach(([x, y, , , X, Y], i) => { if (!q) { fly(g, i, x, y + Math.sin(t * 1.3 + i * 1.9) * 2.4); return; } const p = Math.max(0, Math.min(1, q * 1.6 - i * 0.08)), k = p * p; fly(g, i, x + (X - x) * k, y + (Y - y) * k); });
    if (q < 0.5) wind(g, t);
  };

  // ---------- 中軍帳 ----------
  // 立在台上的破鼓：紅漆鼓身、銅釘、鼓面一圈太極，右下破了一道
  const drum = (g, gx, gy, R0) => {
    const P = BG43, k = 26 / R0, n = Math.ceil(R0);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
      const X = x * k, Y = y * k, d = Math.hypot(X, Y); if (d > 25.5) continue; let q;
      if (d > 20) { q = P.shade('#9c2c20', X + Y < -8 ? 0.18 : X + Y > 14 ? -0.42 : -0.08); const a = Math.atan2(y, x); if (d > 21 && d < 23.6 && Math.abs(((a / (Math.PI / 10)) % 1 + 1) % 1 - 0.5) < 0.2) q = '#e8bc58'; if (d < 21.2) q = '#3a1410'; }
      else { const v = P.vnoise((x + 40) * 0.2, (y + 40) * 0.2, 3) - 0.5, z = 10.5; q = P.shade('#d8bc88', -0.02 - (X + Y) * 0.006 + v * 0.3); if (d < z) { const up = Math.hypot(X, Y + z / 2) < z / 2, dn = Math.hypot(X, Y - z / 2) < z / 2, dark = dn ? true : up ? false : X > 0; q = dark ? '#4a1812' : '#b03424'; } else if (d < z + 1.5) q = '#7a2418'; const c = Math.abs(X - Y * 0.7 + 1.5 + Math.sin(Y) * 0.9); if (Y > 2 && d < 19.5 && c < (Y - 1) * 0.2) q = c > (Y - 1) * 0.2 - 1.2 ? '#f4e0b4' : '#1c0a08'; }
      g.fillStyle = q; g.fillRect(gx + x, gy + y, 1, 1);
    }
  };
  // 帥旗：旗桿和一折一折的旗面，中間一個「帥」字
  const flag = (g, x, y0, y1) => {
    const P = BG43, c = '#8c2018'; r(g, '#3a2418', x, y0, 2, y1 - y0); r(g, '#7a5434', x, y0, 1, y1 - y0); r(g, '#d8a848', x - 1, y0 - 3, 4, 3); r(g, '#ffe8a8', x, y0 - 5, 1, 3); r(g, '#c83a28', x - 1, y0 + 1, 4, 2);
    for (let i = 0; i < 27; i++) { const wv = Math.round(Math.sin(i * 0.36 + 1) * 1.7 * (i / 27)), k = Math.cos(i * 0.36 + 1), hh = 23 - (i > 21 ? Math.round(P.hash(i >> 1, 4) * 7) : 0); for (let j = 0; j < hh; j++) { const e = j < 2 || j > hh - 3; r(g, e ? (j === 0 || j === hh - 1 ? '#8a6428' : '#c89a40') : P.shade(c, k > 0.4 ? 0.22 : k < -0.4 ? -0.26 : 0), x - 1 - i, y0 + 4 + j + wv, 1, 1); } }
    const b = Glyph201.bits('帥'); if (b) for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) if (b[j] >> (10 - i) & 1) { const px = x - 18 + i, wv = Math.round(Math.sin((x - 1 - px) * 0.36 + 1) * 1.7 * ((x - 1 - px) / 27)); r(g, j < 5 ? '#fff0b8' : '#e8bc58', px, y0 + 10 + j + wv, 1, 1); }
  };
  // 早就熄了的灶坑：一圈石頭、冷掉的灰、翻倒的空鍋
  const pit = (g, x, y, s) => { r(g, '#140c0a', x - 11, y - 2, 22, 5); r(g, '#4c4440', x - 8, y - 2, 16, 3); r(g, '#6c625c', x - 5, y - 2, 7, 1); for (const [a, b, w] of [[-13, -1, 4], [-10, 2, 5], [-4, 3, 5], [2, 3, 5], [8, 1, 5], [9, -3, 4], [-11, -4, 4]]) { r(g, '#4a3a34', x + a, y + b, w, 3); r(g, '#8a7468', x + a, y + b, w - 1, 1); } r(g, '#241814', x + s * 4 - 5, y - 4, 9, 1); r(g, '#3a2a22', x + s * 2 - 4, y - 5, 8, 1);
    const q = x + s * 17; r(g, '#1a1210', q - 6, y + 2, 13, 1); r(g, '#3c3634', q - 5, y - 4, 10, 6); r(g, '#5c5450', q - 5, y - 4, 10, 1); r(g, '#120c0c', q + (s > 0 ? 3 : -6), y - 5, 3, 8); r(g, '#7c726c', q + (s > 0 ? 6 : -7), y - 5, 1, 8); };

  const h5 = (g, R) => {
    const P = BG43, S = P.shade;
    P.ditherGrad(g, 0, 128, ['#120306', '#2e080c', '#581414', '#943024']);
    P.moon(g, 276, 30, 14, '#f06848', '#ff7850', '#3c0e10'); P.cloud(g, 40, 22, 84, 15, '#782622', '#4a1414', '#280a0c');
    P.peaks(g, R, 126, 46, '#30100f', { lit: '#642824', dark: '#160709', mist: '#963226', mistH: 18, mistA: 0.44, count: 5 });
    P.fortWall(g, 0, 40, 104, 128, '#3a1c18', { broken: 20, seed: 8 }); P.fortWall(g, 288, 320, 104, 128, '#3a1c18', { broken: 22, seed: 9 });
    P.ground(g, 126, '#2c1a16', '#3c241c', R, 150);
    for (const [rx, ry, q] of [[122, 15, '#6c1c14'], [117, 14, '#a83420']]) P.pxRing(g, 160, 160, rx, ry, 0, q);   // 古陣的陣紋從帳子底下穿過去
    P.flag(g, 14, 76, 140, 22, 22, '#8e2016', 1, true); P.flag(g, 306, 78, 140, 20, 22, '#7a1c14', -1, true); P.polearm(g, 298, 140, 30, 3, 1);
    // 左邊高台上的破鼓
    P.bricks(g, 44, 115, 100, 127, '#5a3c34', { bw: 12, bh: 5, seed: 3 }); r(g, '#8e685a', 42, 114, 60, 2); P.bricks(g, 36, 127, 108, 136, '#4a302a', { bw: 12, bh: 7, seed: 4 }); r(g, '#7a564a', 34, 126, 76, 2);
    for (const s of [-1, 1]) { P.limb(g, [[72 + s * 26, 114], [72 + s * 23, 98], [72 + s * 27, 76], [72 + s * 24, 66]], 5, 4, '#5e2c1c'); r(g, '#d8a848', 72 + s * 24 - 3, 62, 6, 4); r(g, '#ffe8a8', 72 + s * 24 - 1, 63, 1, 1); } P.limb(g, [[48, 69], [96, 69]], 4, 4, '#6e3420');
    P.ditherGlow(g, 72, 90, 30, '#ff6a3a', 0.2); drum(g, 72, 91, 22);
    // 帥帳：繩子和木樁、兩邊的帳牆
    for (const [x0, x1] of [[128, 112], [272, 290]]) { BGX.line(g, x0, 90, x1, 138, '#6c5040', 1); r(g, '#3a2418', x1 - 1, 134, 3, 6); r(g, '#8a6444', x1 - 1, 134, 1, 5); }
    const cloth = '#a4785a';
    for (let y = 88; y < 141; y++) for (const [a, b, s] of [[130, 160, 1], [240, 270, -1]]) { const o = Math.round((y - 88) * 0.05); for (let x = a - (s > 0 ? o : 0); x < b + (s < 0 ? o : 0); x++) { const f = Math.sin(x * 0.78 + s) * 0.24 + (P.vnoise(x * 0.2, y * 0.05, 6) - 0.5) * 0.3 - (y - 88) * 0.004 - (s < 0 ? 0.16 : 0); r(g, S(cloth, f - 0.16 - (BAY[y & 3][x & 3] / 16 - 0.5) * 0.08), x, y, 1, 1); } }
    r(g, '#24110e', 128, 140, 145, 2);
    // 帳子裡面
    for (let y = 90; y < 140; y++) r(g, P.mix('#1c0c0c', '#4c2a20', Math.pow((y - 90) / 50, 1.4)), 160, y, 80, 1);
    for (let y = 130; y < 140; y++) { const w = 30 + (y - 130) * 1.1; r(g, y < 132 || y > 138 ? '#b88840' : '#6c241c', 200 - w, y, w * 2, 1); }   // 地毯
    for (let x = 164; x < 238; x += 8) r(g, '#2c1612', x, 90, 1, 34);
    // 後面掛的關防圖
    r(g, '#5c3c24', 172, 96, 24, 1); r(g, '#b8945c', 173, 97, 22, 17); r(g, '#8c6a3c', 173, 113, 22, 1); for (const [x, y, w] of [[176, 104, 4], [180, 102, 4], [184, 104, 3]]) r(g, '#6c5030', x, y, w, 1); BGX.line(g, 175, 110, 192, 106, '#5c7c8c', 1); r(g, '#b02c20', 187, 101, 2, 2); r(g, '#b02c20', 178, 108, 1, 1);
    // 右邊的兵器架，上面是空的
    r(g, '#4c2a1c', 206, 100, 28, 2); r(g, '#4c2a1c', 206, 112, 28, 2); r(g, '#7a4a30', 206, 100, 28, 1); r(g, '#7a4a30', 206, 112, 28, 1); for (const x of [208, 230]) { r(g, '#4c2a1c', x, 96, 2, 28); r(g, '#7a4a30', x, 96, 1, 28); } for (const x of [214, 219, 224]) r(g, '#1c0c0c', x, 100, 2, 1);
    // 帳裡唯一的一張椅子
    r(g, '#3a1c12', 191, 102, 18, 26); r(g, '#7c4428', 192, 103, 16, 24); r(g, '#a8643c', 192, 103, 16, 1); r(g, '#4c2618', 195, 106, 10, 14); for (let i = 0; i < 4; i++) r(g, '#6c3a24', 196 + i * 2 + (i > 1 ? 1 : 0), 107, 1, 12); for (const x of [190, 208]) { r(g, '#d8a848', x, 100, 2, 3); r(g, '#8a5434', x, 103, 2, 24); }
    // 帥案：案上沒有令箭（令箭筒是空的），也沒有糧；桌角刻著一道一道的痕，五道一組
    r(g, '#1c0c0a', 170, 140, 61, 1); for (let j = 0; j < 6; j++) r(g, j === 0 ? '#d8a878' : j % 2 ? '#a87850' : '#b4845a', 175 - j, 121 + j, 50 + j * 2, 1); r(g, '#5c3420', 169, 127, 62, 2); r(g, '#8a5434', 169, 127, 62, 1);
    for (let y = 129; y < 140; y++) for (let x = 171; x < 229; x++) { const f = Math.sin(x * 0.62) * 0.14; r(g, y > 136 ? (y === 137 ? '#d8a848' : (x & 1) ? '#b8842c' : '#7c5420') : S('#8c2c20', f - (y - 129) * 0.012), x, y, 1, 1); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; r(g, '#d8a848', 199.5 + Math.cos(a) * 4, 132.5 + Math.sin(a) * 3, 1, 1); }
    for (const [x, y] of [[174, 124], [182, 123]]) { for (let i = 0; i < 4; i++) r(g, '#4c2818', x + i * 2 - (y - 121 > 2 ? 1 : 0), y, 1, 2); r(g, '#4c2818', x - 1, y + 1, 8, 0); r(g, '#6c3c24', x - 1, y, 8, 1); for (let i = 0; i < 4; i++) r(g, '#3a1c10', x + i * 2, y, 1, 2); }
    r(g, '#4c2818', 211, 113, 8, 11); r(g, '#8c5434', 211, 113, 3, 11); r(g, '#1c0c08', 212, 113, 6, 2); r(g, '#d8a848', 211, 116, 8, 1); r(g, '#d8a848', 211, 121, 8, 1);   // 空的令箭筒
    // 帳角：修兵器的小爐子、掛著的鎚子；另一角堆著樹皮
    r(g, '#4c403c', 161, 128, 11, 12); r(g, '#7c6c64', 161, 128, 11, 1); r(g, '#1a100e', 164, 133, 5, 7); r(g, '#8c8078', 162, 129, 3, 2); r(g, '#5c4c44', 168, 130, 3, 2); r(g, '#8a5a38', 166, 106, 1, 10); r(g, '#5c6470', 163, 115, 7, 4); r(g, '#98a4b4', 163, 115, 7, 1);
    for (const [x, y, w] of [[229, 137, 11], [230, 134, 10], [232, 131, 8], [231, 128, 7]]) { r(g, '#3a2418', x, y, w, 3); r(g, '#8a6444', x, y, w - 1, 1); r(g, '#5c4028', x + 1, y + 1, w - 3, 1); }
    // 兩邊撩起來綁住的帳簾
    for (const s of [-1, 1]) for (let y = 92; y < 140; y++) { const k = y < 117 ? 1 - Math.pow((y - 92) / 25, 0.8) * 0.72 : 0.28 + (y - 117) / 23 * 0.16, w = Math.round(17 * k), x0 = s < 0 ? 159 : 241 - w; for (let i = 0; i < w; i++) r(g, S('#8c3424', Math.sin((s < 0 ? i : w - i) * 1.25 + 0.6) * 0.3 - 0.06), x0 + i, y, 1, 1); if (y > 115 && y < 119) r(g, '#d8a848', x0, y, w + 1, 1); }
    // 帳頂：四面往下垂的布，縫線從屋脊散開；簷下一圈鋸齒邊
    for (let x = 122; x < 279; x++) {
      const d = Math.max(0, Math.abs(x - 200) - 25) / 53, top = Math.round(44 + 41 * Math.pow(d, 0.74) - Math.pow(d, 6) * 3), bot = Math.round(89 - Math.sin((x - 122) / 156 * Math.PI) * 1.5 - Math.pow(d, 6) * 3);
      for (let y = top; y < bot; y++) {
        const v = (y - top) / Math.max(1, bot - top), sx = 200 + (x - 200) * (0.36 + 0.64 * (1 - (y - 44) / 45 * 0.62)), seam = Math.abs(((sx / 11) % 1 + 1) % 1 - 0.5) < 0.06, f = (x < 200 ? 0.14 - d * 0.1 : -0.1 - d * 0.16) + (P.vnoise(sx * 0.16, y * 0.07, 9) - 0.5) * 0.3 - v * 0.12 + (y - top < 2 ? 0.3 : 0) - (seam ? 0.28 : 0) - (BAY[y & 3][x & 3] / 16 - 0.5) * 0.1;
        r(g, S(cloth, f), x, y, 1, 1);
      }
      const z = (x - 122) % 8; r(g, '#c89a40', x, bot, 1, 1); r(g, S('#8c2c20', x < 200 ? 0.08 : -0.12), x, bot + 1, 1, 4 + (z < 4 ? z : 7 - z)); r(g, '#d8a848', x, bot + 5 + (z < 4 ? z : 7 - z), 1, 1);
    }
    r(g, '#6c4a34', 173, 42, 55, 3); r(g, '#c89a6c', 173, 42, 55, 1); for (const x of [171, 227]) { r(g, '#d8a848', x, 38, 3, 7); r(g, '#ffe8a8', x, 38, 1, 3); }
    for (const [x, y, w] of [[150, 74, 7], [236, 66, 6], [214, 80, 5]]) { r(g, '#5c3c2c', x, y, w, 4); r(g, '#8a6048', x + 1, y + 1, w - 2, 2); }   // 補過的地方
    flag(g, 136, 16, 141);
    pit(g, 296, 151, -1); pit(g, 26, 156, 1);
    for (let i = 0; i < 5; i++) BGX.bones(g, R, 40 + R() * 240, 152 + R() * 22); for (let i = 0; i < 4; i++) BGX.skull(g, 60 + R() * 200, 154 + R() * 20);
    P.brazier(g, 148, 152); P.brazier(g, 254, 152);
    return { L: [{ x: 148, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 254, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 276, y: 30, c: '#ff6848', r: 17 }], fx: ['embers', 'fogRed'] };
  };
  // 帳外列陣的亡魂：半透明的影子拿著長槍站著；鼓一下一下地響。鬼將倒下以後鼓停了，他們往關外走，慢慢不見
  const GH = [[46, 141, 0], [58, 143, 1], [92, 142, 0], [104, 144, 1], [116, 141, 0], [280, 141, 1], [292, 143, 0], [304, 141, 1], [316, 143, 0], [4, 142, 1], [18, 143, 0]];
  const ghost = (k) => Pic201('h5gh' + k, 15, 36, (R) => {
    const a = '#e8a890', b = '#a86858', c = '#6c3c38'; R('#c8a088', 12, 2, 1, 33); R('#f8e8d8', 12, 0, 1, 3); R('#d85040', 11, 4, 3, 2);
    R(a, 5, 5, 4, 1); R(b, 4, 6, 6, 2); R(a, 6, 3, 2, 2); R(b, 4, 8, 6, 4); R('#fff0c0', 5, 9, 1, 1); R('#fff0c0', 8, 9, 1, 1); R(c, 3, 7, 1, 4); R(c, 10, 7, 1, 4);
    R(b, 2, 12, 10, 3); R(a, 2, 12, 4, 1); R(b, 3, 15, 8, 9); R(c, 3, 17, 8, 1); R(c, 3, 20, 8, 1); R(a, 3, 15, 2, 8); R(b, 11, 14, 2, 5); R(b, 1, 14, 2, k ? 8 : 6); R(c, 3, 24, 8, 2); R(b, 3, 26, 3, 8); R(b, 8, 26, 3, 8); R(c, 5, 26, 1, 8);
  });
  const h5live = (g, t, rings) => {
    const q = After201.k('h5', t); if (q >= 1) return;
    if (!After201.k('h5d', t)) rings(g, t);   // 台詞先說戰鼓停了，再說陰兵卸甲
    g.save(); GH.forEach(([x, y, k], i) => { const d = Math.max(0, Math.min(1, q * 1.5 - (i % 5) * 0.1)); if (d >= 1) return; g.globalAlpha = (0.3 + 0.08 * Math.sin(t * 1.4 + i * 1.7)) * (1 - d); g.drawImage(ghost(k), Math.round(x - 7 + d * (x < 160 ? -16 : 16)), Math.round(y - 35 + Math.sin(t * 0.9 + i) * 0.8)); }); g.restore();
  };

  // ---------- 斷岸盡頭 ----------
  // edge(x) 是腳下這片岸的後緣：左邊貼著河，往右一路崩下去，再過去就是空的
  const HH = (n) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
  const edge = (x) => { const u = Math.max(0, Math.min(1, (x - 138) / 46)), k = u * u * (3 - 2 * u); return Math.round(110 + k * 38 + (BG43.vnoise(x * 0.16, 2, 13) - 0.5) * (x < 130 ? 2 : 6)); };
  const RIV = ['#141e5c', '#22389a', '#3c62d0', '#78a4f8', '#c4dcff', '#ffffff'];
  // 河水：一絲一絲往右流的紋路
  const water = (P, x, y, h) => { const n = P.vnoise(x * 0.035, y * 0.55, 21) * 0.62 + P.vnoise(x * 0.12, y * 0.9, 22) * 0.38, e = Math.min(1, Math.min(h, 1 - h) * 5); return RIV[Math.max(0, Math.min(4, Math.floor((n * 1.1 - 0.08) * e * 5 + (BAY[y & 3][x & 3] / 16 - 0.47) * 0.9)))]; };
  const x5 = (g, R) => {
    const P = BG43, S = P.shade;
    P.ditherGrad(g, 0, 180, ['#040310', '#0c0826', '#1a1246', '#2a1c64', '#1a1040']);
    P.milkyWay(g, R, -10, 64, 330, 2, 22, '#4450a4', '#c8ccf8'); P.stars(g, R, 148, 170, '#dce4ff', '#ffe8a8');
    P.ditherGlow(g, 164, 118, 46, '#4c6cd8', 0.4);
    // 遠處的摘星台：渾天儀浮在小島上
    const pal = ['#120e2c', '#201a48', '#343066', '#4e4a88', '#7674b0', '#bcbce8'];
    P.ditherGlow(g, 236, 48, 32, '#a0c0ff', 0.3); P.isle(g, 208, 264, 76, 22, pal, { seed: 4, th: 5, cw: 7, ch: 9 }); P.railing(g, 210, 71, 262, 71, '#c4c0e4', { gap: 13, h: 5 });
    for (const [a, b, y, d, q] of [[180, 198, 60, 11, 5], [284, 312, 66, 16, 3], [286, 300, 30, 9, 6], [22, 58, 60, 18, 7]]) P.isle(g, a, b, y, d, pal, { seed: q, th: 4, cw: 7, ch: 9 });
    for (const [rx, ry, rot, c] of [[21, 21, 0, '#d8b25c'], [20, 7, 0.24, '#e8c874'], [7, 20, -0.2, '#b48c40'], [14, 14, 0, '#8ca8e8']]) { P.pxRing(g, 236, 48, rx, ry, rot, S(c, -0.4)); P.pxRing(g, 236, 47, rx, ry, rot, c); } BGX.disc(g, 236, 47, 3, '#ffe9a0'); r(g, '#ffffff', 235, 46, 2, 2);
    // 對岸的石頭、河面
    P.crag(g, { x0: 0, x1: 158, y0: 74, y1: 92, pal, seed: 12, cw: 9, ch: 8, rim: 0.5, inside: (x, y) => y >= 82 - Math.max(0, P.vnoise(x * 0.09, 3, 5) - 0.42) * 20 && x < 154 - (y - 80) * 0.4 });
    const end = (y) => 157 - (y - 84) * 0.28 + (P.hash(y >> 1, 3) - 0.5) * 4;
    for (let y = 85; y < 113; y++) for (let x = 0; x < end(y); x++) r(g, water(P, x, y, (y - 85) / 28), x, y, 1, 1);
    for (let i = 0; i < 46; i++) { const x = R() * 148, y = 88 + R() * 20; r(g, i % 5 ? '#ffffff' : '#ffe8a0', x, y, i % 7 ? 1 : 2, 1); }
    // 河床斷掉的地方：露出來的岩層，河水從這裡翻下去，掉一半就散成星光
    P.crag(g, { x0: 128, x1: 172, y0: 98, y1: 150, pal, seed: 15, cw: 8, ch: 10, rim: 0.5, inside: (x, y) => (y > 112 || x > end(y) - 3) && x < 162 - (y - 98) * 0.34 + (P.vnoise(y * 0.2, 1, 4) - 0.5) * 10 });
    for (let x = 140; x < 184; x++) { const u = (x - 140) / 44 + (P.hash(x, 8) - 0.5) * 0.05, y0 = Math.round(86 + Math.pow(Math.max(0, u - 0.3), 2) * 34 + (1 - Math.min(1, u * 3)) * 22), len = 40 + P.hash(x, 6) * 26; for (let y = y0; y < 152; y++) { const v = (y - y0) / len; if (v > 1) break; const n = P.vnoise(x * 0.6, y * 0.05, 31); if (BAY[y & 3][x & 3] / 16 > 1.05 - v * 1.15 - Math.max(0, u - 0.62) * 2.3) continue; if (v > 0.45 && P.hash(x, y >> 1, 9) > 1.25 - v) continue; r(g, RIV[Math.max(1, Math.min(5, Math.floor(5.2 - v * 2.6 - (1 - n) * 2.4)))], x, y, 1, 1); } }
    for (let i = 0; i < 54; i++) { const x = 142 + R() * 56, y = 122 + R() * 30, c = i % 4 ? '#c4dcff' : '#ffe8a0'; r(g, c, x, y, 1, 1); if (i % 6 === 0) { r(g, '#7894e8', x - 1, y, 3, 1); r(g, '#7894e8', x, y - 1, 1, 3); r(g, '#ffffff', x, y, 1, 1); } }
    // 腳下這片岸：紫灰色的岩地，後緣崩成一塊一塊
    const G5 = ['#241d48', '#332c5e', '#474078', '#625c9c', '#8c88c8', '#c8c6f0'];
    for (let x = 0; x < 320; x++) { const t0 = edge(x); for (let y = t0; y < 180; y++) { const k = (y - t0) / (180 - t0), v = 0.5 + (P.vnoise(x * 0.075 / (0.4 + k), y * 0.3, 17) - 0.5) * 0.72 + (P.vnoise(x * 0.3, y * 0.7, 18) - 0.5) * 0.3 + (BAY[y & 3][x & 3] - 7) * 0.014 - k * 0.14; r(g, y === t0 ? G5[5] : y === t0 + 1 ? G5[4] : y < t0 + 4 && v < 0.5 ? G5[1] : v > 0.74 ? G5[4] : v > 0.52 ? G5[3] : v > 0.34 ? G5[2] : v > 0.18 ? G5[1] : G5[0], x, y, 1, 1); } }
    for (let i = 0; i < 16; i++) { const x = R() * 320, y = 122 + R() * 54; if (y < edge(Math.round(x)) + 6) continue; r(g, '#8cacf8', x - 1, y, 3, 1); r(g, '#8cacf8', x, y - 1, 1, 3); r(g, i % 3 ? '#ffffff' : '#ffe8a0', x, y, 1, 1); }
    for (const [x, y, w, h] of [[22, 124, 13, 7], [66, 119, 8, 4], [104, 128, 10, 5], [150, 124, 9, 6], [166, 136, 11, 7], [178, 146, 7, 5], [232, 152, 9, 6], [288, 153, 12, 8], [304, 158, 7, 4], [128, 117, 7, 4]]) P.rock(g, x, y, w, h, '#6c66a8');
    for (let i = 0; i < 7; i++) { const x = 146 + i * 6 + R() * 3, y = edge(x) + 1; BGX.line(g, x, y, x - 3 - R() * 5, y + 5 + R() * 8, G5[0], 1); }   // 往岸裡裂進來的縫
    // 燒黑的大石：石縫裡還有沒退的紅光，上面一道一道爪痕
    for (let y = 146; y < 164; y++) for (let x = 162; x < 236; x++) { const d = Math.hypot((x - 199) / 36, (y - 155) / 8); if (d < 1 && BAY[y & 3][x & 3] / 16 < (1 - d) * 1.5) r(g, '#120c1c', x, y, 1, 1); }
    const bp = ['#0a070e', '#16101c', '#241b2c', '#372b40', '#544460', '#8a7a9a'];
    P.crag(g, { x0: 174, x1: 226, y0: 112, y1: 158, pal: bp, seed: 33, cw: 15, ch: 17, rim: 0.42, inside: (x, y) => { const u = (x - 199) / 24; return Math.abs(u) < 1 && y > 122 + Math.pow(Math.abs(u + 0.12), 2.3) * 30 + (P.vnoise(x * 0.22, 4, 8) - 0.5) * 5 && y < 157 - Math.pow(Math.abs(u), 6) * 5; } });
    for (const [x, y, n, s] of [[180, 146, 9, 1], [214, 150, 8, -1], [196, 153, 7, 1]]) for (let i = 0; i < n; i++) { const yy = y - Math.round(Math.abs(Math.sin(i * 1.3 + x)) * 3); r(g, '#8c2a14', x + i * s, yy, 1, 2); r(g, i % 3 ? '#ff7434' : '#ffc070', x + i * s, yy, 1, 1); }
    const claw = (x, y, n, len, dx, gap) => { for (let k = 0; k < n; k++) for (let i = 0; i < len; i++) { const u = i / len, w = u < 0.15 || u > 0.8 ? 1 : 2, X = x + k * gap + i * dx, Y = y + i + (k === 0 || k === n - 1 ? 2 : 0); r(g, '#050308', X, Y, w, 1); r(g, '#b4a4c4', X + w, Y, 1, 1); } };
    claw(186, 124, 4, 19, -0.28, 5); claw(208, 131, 3, 15, 0.3, 4);
    return { L: [{ x: 164, y: 104, c: '#a8c8ff', r: 24 }, { x: 236, y: 48, c: '#e0d8ff', r: 14 }, { x: 196, y: 150, c: '#ff7040', r: 7 }], fx: ['sparkles', 'lights'] };
  };
  // 天狗倒下以後，牠蜷在斷岸邊睡著了；河又流了起來，接著往對面流過去
  const hound = (f) => Pic201('x5dog' + f, 68, 36, (R) => {
    const E = [[49, 20.5, 12.5, 11.5 + f * 0.6], [36, 22, 14, 9 + f * 0.8], [26, 22, 8.5, 8.6], [44, 28.8, 10, 3], [19, 24, 6.5, 5.6], [12, 25, 7, 5], [5.5, 27, 5.4, 2.9], [16, 30.2, 12, 1.8]], own = (x, y) => { for (let i = E.length - 1; i >= 0; i--) { const e = E[i], u = (x + 0.5 - e[0]) / e[2], v = (y + 0.5 - e[1]) / e[3]; if (u * u + v * v < 1 && y < 32) return [i, u, v]; } return null; };
    const C = ['#0a0618', '#180e36', '#291854', '#402878', '#5e40a8', '#8868d8'];
    // 影子
    for (let y = 29; y < 35; y++) for (let x = 0; x < 68; x++) { const d = Math.hypot((x - 34) / 35, (y - 31) / 4); if (d < 1 && BAY[y & 3][x & 3] / 16 < (1 - d) * 2.2) R('#120c22', x, y, 1, 1); }
    // 尾巴從後面繞到前面
    for (let i = 0; i < 34; i++) { const u = i / 33, x = Math.round(60 + Math.sin(Math.min(1, u * 1.6) * 3) * 4 - Math.pow(Math.max(0, u - 0.25), 0.9) * 32), y = Math.round(17 + Math.min(1, u * 2.2) * 13); R('#0a0618', x - 1, y - 2, 4, 5); }
    for (let y = 1; y < 34; y++) for (let x = 0; x < 68; x++) {
      const q = own(x, y); if (!q) { if (own(x - 1, y) || own(x + 1, y) || own(x, y - 1) || own(x, y + 1)) R(y > 30 ? '#120c22' : '#8a58c8', x, y, 1, 1); continue; }
      const n = own(x + 1, y + 1), m = own(x - 1, y), up = own(x, y - 1), k = 2.1 - q[1] * 1.0 - q[2] * 2 + (BAY[y & 3][x & 3] / 16 - 0.5) * 0.7 + (up && up[0] < q[0] ? 1 : 0), dark = (n && n[0] > q[0]) || (m && m[0] > q[0]);
      R(C[dark ? 0 : Math.max(0, Math.min(5, Math.floor(k)))], x, y, 1, 1);
    }
    for (let i = 0; i < 34; i++) { const u = i / 33, x = Math.round(60 + Math.sin(Math.min(1, u * 1.6) * 3) * 4 - Math.pow(Math.max(0, u - 0.25), 0.9) * 32), y = Math.round(17 + Math.min(1, u * 2.2) * 13), e = u > 0.9; R(e ? '#d858ff' : '#291854', x, y - 1, 2, 3); R(e ? '#ffe8ff' : '#5e40a8', x, y - 1, 2, 1); }
    // 背上的鬃毛、身上的星點
    for (const [x, y] of [[23, 13], [28, 13], [33, 13], [38, 11], [43, 9]]) { const yy = y - f; R('#8a30b8', x, yy + 1, 3, 1); R('#d858ff', x + 1, yy - 1, 1, 3); R('#d858ff', x + 2, yy - 2, 1, 2); }
    const P9 = [[27, 18], [34, 17], [40, 20], [46, 14], [52, 17], [56, 23], [49, 23]]; for (let i = 0; i < P9.length; i++) R(i % 3 === 1 ? '#ffffff' : '#ffd858', P9[i][0], P9[i][1], 1, 1);
    // 兩隻耳朵、閉著的眼睛、鼻尖、金色的爪子
    for (const [x, y, h] of [[17, 12, 11], [11, 13, 9]]) for (let j = 0; j < h; j++) { const w = 1 + Math.floor(j * 0.52), l = x + 3 - Math.floor(j * 0.3); R('#8a58c8', l - 1, y + j, w + 2, 1); R('#180e36', l, y + j, w, 1); if (j > 2 && w > 2) R('#d858ff', l + 1, y + j, w - 2, 1); }
    R('#ffd858', 9, 24, 4, 1); R('#0a0618', 8, 23, 1, 1); R('#0a0618', 13, 23, 1, 1); R('#000006', 0, 25, 3, 2); R('#8a7ac0', 1, 25, 1, 1); R('#0a0618', 2, 28, 7, 1);
    for (const x of [5, 8, 11, 35, 38]) { R('#ffd858', x, 31, 2, 1); R('#fff4c0', x, 31, 1, 1); }
  });
  const ARC = (x) => 98 + Math.pow(Math.sin((x - 150) / 172 * 2.7), 1.4) * 21;
  const flow = () => Pic201('x5arc', 174, 48, (R) => { const P = BG43; for (let x = 0; x < 174; x++) { const m = ARC(x + 150) - 80, hw = 11.5 - x * 0.018; for (let y = Math.floor(m - hw); y <= m + hw; y++) { const h = (y - m + hw) / (hw * 2); if (y < 0 || y > 47) continue; const e = Math.min(h, 1 - h); if (e < 0.16 && BAY[y & 3][x & 3] / 16 > e * 6) continue; R(water(P, x + 150, y + 80, h), x, y, 1, 1); } } });
  const x5live = (g, t) => {
    const q = After201.k('x5', t), qr = After201.k('x5r', t);
    if (qr > 0) { const w = Math.round(174 * qr); g.save(); g.globalAlpha = 0.9; g.drawImage(flow(), 0, 0, w, 48, 150, 80, w, 48); g.restore(); }
    // 河面的亮紋往右流；到了斷口翻下去，掉著掉著散成星星
    const W = qr > 0 ? 150 + 170 * qr : 150;
    for (let i = 0; i < 22; i++) { const sp = 16 + HH(i) * 18, x = (HH(i * 3.1) * 330 + t * sp) % 330 - 8; if (x > W - 4) continue; const k = HH(i * 5.7), y = x < 150 ? 88 + k * 20 : ARC(x) - 8 + k * 16, l = 4 + HH(i * 2.3) * 7; r(g, i % 5 === 0 ? '#ffe8a0' : i % 2 ? '#ffffff' : '#a8c8ff', x, y, l, 1); }
    const n = Math.round(30 - qr * 18);
    for (let i = 0; i < n; i++) { const c = t * (0.42 + HH(i * 1.7) * 0.25) + HH(i * 4.3), p = c - Math.floor(c), s = HH(i * 9.1 + Math.floor(c) * 3.3), x = 146 + s * 32 + p * 9, y = 90 + s * 6 + p * p * 62; if (y > edge(Math.round(x)) - 1) continue; if (p < 0.5) { r(g, '#a8c8ff', x, y - 3, 1, 4); r(g, '#ffffff', x, y, 1, 2); } else if (p < 0.86) { r(g, '#8cacf8', x - 1, y, 3, 1); r(g, '#8cacf8', x, y - 1, 1, 3); r(g, i % 3 ? '#ffffff' : '#ffe8a0', x, y, 1, 1); } else r(g, '#7088d8', x, y, 1, 1); }
    // 渾天儀的環慢慢轉
    for (const [ax, ay, c] of [[Math.cos(t * 0.5), 1, '#ffe890'], [1, Math.sin(t * 0.37), '#f0c050']]) for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; r(g, c, 236 + Math.cos(a) * 17 * ax, 47 + Math.sin(a) * 17 * ay, 1, 1); }
    if (q > 0) { g.save(); g.globalAlpha = Math.min(1, q * 1.4); g.drawImage(hound(Math.sin(t * 1.5) > 0 ? 1 : 0), 236, 133); g.restore(); }
  };

  // ---------- 劍心崖：巨劍斷成兩截 ----------
  // 下半截還插在崖上（比人高），上半截連著劍柄倒在右邊的雪地上；斷口的地方躺著那柄沒有名字的短劍，對話播完就收走了
  const J3 = [0, 2, -1, 1, 3, 0, -2, 1, 2, -1, 0, 2, -1, 1], cut3 = (i) => 70 + Math.round(i * 0.8) + J3[i];   // 劍身第 i 欄斷在哪裡
  const whole3 = () => Pic201('j3whole', 90, 150, (R, g) => BG43.jian(g, 36, 6, 138, 14, { c: '#b4c8e0', rune: '#60c4ff', tassel: 34 }));
  const top3 = () => Pic201('j3top', 90, 96, (R, g) => { g.drawImage(whole3(), 0, 0, 90, 96, 0, 0, 90, 96); for (let i = 0; i < 14; i++) g.clearRect(29 + i, cut3(i), 1, 96); });
  const j3stump = (g) => { const c = whole3(); for (let i = 0; i < 14; i++) { const x = 119 + i, y = cut3(i); g.drawImage(c, x - 90, y, 1, 138 - y, x, y, 1, 138 - y); r(g, '#ffffff', x, y, 1, 1); r(g, '#a8d0ff', x, y + 1, 1, 1); } };
  const lie3 = () => Pic201('j3lie', 106, 34, (R) => {
    const Y = (x) => 12 + Math.round(x * 0.07), J = [5, 4, 1, 0, 2, 5, 1, 3, 0, 2, 3];
    for (let x = 2; x < 80; x++) for (let k = 0; k < 5; k++) if (BAY[(Y(x) + 5 + k) & 3][x & 3] / 16 < 1 - k * 0.22) R('#52688e', x + 1, Y(x) + 5 + k, 1, 1);
    for (let k = -5; k <= 5; k++) for (let x = J[k + 5]; x < 46; x++) { const y = Y(x) + k, d = BAY[y & 3][x & 3]; R(k === -5 ? '#2a3a54' : k === -4 ? '#ffffff' : k < 0 ? (d < 6 ? '#8fa6c6' : '#b0c4de') : k === 0 ? '#2e4058' : k < 4 ? (d < 6 ? '#7089ac' : '#5a7296') : k === 4 ? '#42567a' : '#1c2a40', x, y, 1, 1); if (x === J[k + 5]) R('#2a3a54', x - 1, y, 1, 1); if (x <= J[k + 5] + 1 && Math.abs(k) < 5) R('#f6fbff', x, y, 1, 1); }
    for (let i = 0; i < 4; i++) { const x = 6 + i * 10, y = Y(x + 2); R('#58b4e8', x, y - 1, 1, 3); R('#58b4e8', x + 2, y - 1, 1, 3); R('#58b4e8', x + 4, y - 1, 1, 3); R('#58b4e8', x, y, 5, 1); }
    // 劍格、劍柄、劍首，紅穗垂在雪上
    for (let j = -9; j <= 8; j++) { const x = 47 - Math.round(Math.pow(Math.abs(j) / 9, 2) * 3), y = Y(47) + j; R('#6e4c1c', x, y, 5, 1); R(j < 0 ? '#ecc674' : '#c89a44', x + 1, y, 3, 1); if (j === -9) R('#fff0b8', x, y, 4, 1); } R('#7ae0e8', 48, Y(48) - 1, 3, 2);
    for (let x = 51; x < 72; x++) { const y = Y(x); R('#2c1c18', x, y - 3, 1, 7); R((x & 3) < 2 ? '#7a4a34' : '#5a3426', x, y - 2, 1, 4); R((x & 3) < 2 ? '#94604a' : '#7a4a34', x, y - 2, 1, 1); if ((x & 3) === 0) R('#c89a44', x, y - 2, 1, 5); }
    { const y = Y(73); R('#6e4c1c', 72, y - 4, 6, 9); R('#c89a44', 72, y - 3, 5, 7); R('#f0d080', 72, y - 3, 5, 2); }
    for (let i = 0; i < 24; i++) { const x = 78 + i, y = Y(76) + Math.round(Math.sin(i * 0.34) * 2 + i * 0.16), h = i < 7 ? 1 : i < 10 ? 3 : 4; R('#6c84a8', x, y + h, 1, 1); R(i >= 7 && i < 10 ? '#c89a44' : '#8e2a2a', x, y, 1, h); if (i >= 10) R('#d0503e', x, y + (i % 2), 1, 2); }
    // 砸起來的雪，蓋住一點下緣
    for (const [a, w, h] of [[2, 19, 3], [30, 12, 2], [46, 24, 3]]) for (let i = 0; i < w; i++) { const q = Math.round(Math.sin((i + 0.5) / w * Math.PI) * h + HH(a + i) * 1.4 - 0.7), y = Y(a + i) + 8; R('#c8d6e8', a + i, y - q, 1, q + 1); R('#f6fbff', a + i, y - q, 1, 1); }
  });
  const j3lie = (g) => { g.drawImage(lie3(), 141, 127);   // 靠崖邊躺著，人站在它前面
    for (const [x, y, w] of [[137, 143, 2], [113, 141, 2], [116, 144, 1], [139, 150, 2], [134, 147, 1]]) { r(g, '#f6fbff', x, y, w, 1); r(g, '#7088a8', x, y + 1, w, 1); } };
  const j3live = (g, t) => {
    if (After201.still('j3')) return;   // 對話播完就併進背景了
    const s = After201.since('j3', t);
    if (s < 0.3) { const d = Math.floor(s * 30) % 2; g.drawImage(top3(), 90 + d, 0); for (let i = -4; i < 18; i++) if ((i + d) % 2 === 0) r(g, '#ffffff', 119 + i, 73 + i * 0.8, 2, 2); return; }
    if (s < 1) { const q = (s - 0.3) / 0.7, a = Math.round(q * q * 10) / 10 * Math.PI / 2; g.save(); try { g.imageSmoothingEnabled = false; g.translate(Math.round(126 + 16 * q), Math.round(78 + 60 * q * q)); g.rotate(a); g.drawImage(top3(), -36, -78); } finally { g.restore(); } return; }
    j3lie(g);
    // 砸在雪地上揚起的雪；斷口旁邊那柄短劍
    const u = (s - 1) / 0.9; if (u < 1) for (let i = 0; i < 34; i++) { const x = 140 + HH(i) * 84 + (HH(i * 2.3) - 0.5) * 26 * u, y = 144 - Math.sin(Math.min(1, u * 1.25) * Math.PI) * (6 + HH(i * 3.7) * 16), z = u < 0.4 ? 3 : u < 0.75 ? 2 : 1; r(g, i % 3 ? '#f6fbff' : '#c8d6e8', x, y, z, z); }
    const y = 153; r(g, '#52688e', 125, y + 2, 22, 2); r(g, '#1c2a40', 124, y - 1, 21, 4); r(g, '#1c2a40', 129, y - 3, 3, 8); r(g, '#5a3426', 125, y, 4, 2); r(g, '#94604a', 125, y, 4, 1); r(g, '#e8c070', 130, y - 2, 1, 6); r(g, '#ffffff', 131, y, 13, 1); r(g, '#9cc4f0', 131, y + 1, 12, 1); if (Math.sin(t * 2.6) > 0.3) { const x = 133 + Math.floor((t * 6) % 9); r(g, '#ffffff', x, y - 2, 1, 5); r(g, '#ffffff', x - 2, y, 5, 1); }
  };

  // ---------- 從前一層遠遠看過去的樣子（js/art-08.js 的 FAR，最後一個參數是它的小工具 FAR._） ----------
  // 糧倉看過去的中軍帳：帥帳、旁邊架著大鼓
  const h5far = (s, { R, paint, ramp, ell, hash }) => {
    paint(s, 164, 104, 238, 128, (x, y) => (y >= 113 - Math.cos((x - 201) / 37 * Math.PI / 2) * 4 + hash(x >> 1, 2) * 1.5 ? ramp(['#6c3024', '#4c2018', '#341410'], (y - 106) / 22, x, y) : null));
    for (let i = 0; i < 3; i++) R(s, 182 - i * 2, 113 + i * 2, 46 + i * 4, 2, i % 2 ? '#7a5648' : '#a07a64');
    R(s, 184, 100, 42, 14, '#6a5048'); for (let x = 184; x < 226; x++) R(s, x, 100, 1, 14, ['#a88870', '#8c705e', '#6a5048', '#8c705e'][(x >> 1) & 3]);
    R(s, 196, 101, 18, 13, '#24100e'); R(s, 199, 103, 6, 5, '#b89c60'); R(s, 206, 103, 5, 6, '#6a3c24'); R(s, 196, 108, 18, 1, '#e0b080'); R(s, 197, 109, 16, 4, '#a83028'); R(s, 197, 113, 16, 1, '#e8b848'); for (const [x, w] of [[194, 3], [213, 3]]) { R(s, x, 101, w, 13, '#b03428'); R(s, x, 101, 1, 13, '#e05c44'); R(s, x, 107, w, 1, '#e8b848'); }
    paint(s, 180, 74, 230, 98, (x, y) => { const d = x + 0.5 - 205, q = (y - 74) / 23, w = 7 + Math.pow(Math.max(0, q), 1.7) * 16; if (Math.abs(d) > w) return null; const u = d / w; return Math.abs(((u * 3.2 + 8.5) % 1) - 0.5) < 0.09 ? '#6a4c44' : ramp(['#d8ac84', '#b88c6c', '#94705c', '#70524a'], 0.12 + (u + 1) * 0.36 + q * 0.08, x, y); });
    R(s, 198, 72, 14, 2, '#7a4a34'); R(s, 197, 69, 2, 5, '#f0c860'); R(s, 211, 69, 2, 5, '#f0c860');
    R(s, 181, 97, 48, 1, '#f0c860'); R(s, 181, 98, 48, 3, '#a02c24'); for (let x = 181; x < 229; x += 4) { R(s, x, 101, 3, 1, '#a02c24'); R(s, x, 102, 2, 1, '#e8b848'); }
    R(s, 167, 112, 22, 2, '#a07a64'); R(s, 165, 114, 26, 4, '#7a5648'); for (const x of [167, 186]) { R(s, x, 80, 3, 32, '#4c2a1c'); R(s, x, 80, 1, 32, '#8a5034'); } R(s, 165, 79, 26, 3, '#6e3e28'); R(s, 165, 79, 26, 1, '#a8683c'); R(s, 165, 76, 3, 3, '#f0c860'); R(s, 188, 76, 3, 3, '#f0c860');
    paint(s, 170, 82, 186, 112, (x, y) => (BAY[y & 3][x & 3] < 7 ? '#8c2a20' : '#5c1814')); ell(s, 178, 97, 11, 13, '#3c100c'); ell(s, 178, 97, 10, 12, '#d89c40'); ell(s, 178, 97, 8.6, 10.4, '#f0e0bc'); ell(s, 178, 97, 4.4, 5.2, '#a82420'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R(s, 177.5 + Math.cos(a) * 9.4, 96.5 + Math.sin(a) * 11.4, 1, 1, '#5c1814'); } R(s, 179, 100, 1, 4, '#4c1814'); R(s, 180, 103, 2, 3, '#4c1814');
  };
  const SHUAI = ['..#....#..', '.#...#####', '####.#.#.#', '#..#.#.#.#', '####.#.#.#', '#....#.#.#', '####.#.#.#', '#..#...#..', '####...#..'];   // 遠處小旗子上的「帥」
  const h5farLive = (v, t, { R, flame, FIRE }) => {   // 帥旗、火盆；鼓還在響的時候旁邊有聲波
    R(v, 191, 64, 1, 50, '#8a6234'); R(v, 190, 61, 3, 3, '#f0c860');
    for (let i = 0; i < 13; i++) { const y = 65 + Math.round(Math.sin(i * 0.55 + t * 3) * (0.3 + i * 0.07)); R(v, 190 - i, y, 1, 11, i % 5 === 4 ? '#7c1c1c' : '#b02c24'); R(v, 190 - i, y, 1, 1, '#e8b848'); R(v, 190 - i, y + 10, 1, 1, '#e8b848'); if (i > 1 && i < 12) for (let j = 0; j < 9; j++) if (SHUAI[j][11 - i] === '#') R(v, 190 - i, y + 1 + j, 1, 1, '#ffe8a0'); }
    flame(v, 194, 118, t, FIRE); flame(v, 216, 118, t + 1, FIRE);
    if (!now('h5')) { const q = (t * 0.9) % 1, a = 12 + q * 8; if (q < 0.7) for (let i = 0; i < 30; i++) { const w = i / 30 * TAU; if ((i + Math.floor(t * 8)) % 3) R(v, 178 + Math.cos(w) * a, 97 + Math.sin(w) * a * 1.12, 1, 1, q < 0.35 ? '#ffb070' : '#c85038'); } }
  };
  // 天河渡口看過去的斷岸盡頭：左邊一段斷掉的河床，水流到盡頭化成星光往下掉；天狗倒下以後河又接到右邊去
  const x5far = (s, { paint, ramp, hash }) => {
    paint(s, 80, 98, 122, 118, (x, y) => { const e = 116 - (y - 102) * 0.6 + (hash(y >> 1, 5) - 0.5) * 3, b = 103 + 11 * Math.pow(Math.sin(Math.min(1, Math.max(0, (x - 82) / 34)) * Math.PI * 0.62), 0.7) - hash(x >> 1, 4) * 3; return y < 102 || x > e || x < 82 || y > Math.min(b, 114) ? null : y === 102 ? '#dcd4f8' : ramp(['#6c60a4', '#4a4080', '#2e285c'], (y - 102) / 11 + (x > 104 ? 0.15 : 0), x, y); });
    r(s, '#0c0812', 106, 95, 8, 7); r(s, '#0c0812', 108, 93, 4, 2); r(s, '#544060', 107, 95, 1, 5); r(s, '#544060', 108, 93, 3, 1); r(s, '#2c2034', 109, 95, 2, 6); r(s, '#ff7434', 110, 99, 2, 1);
  };
  const x5farLive = (v, t, o, { bay }) => {
    const on5 = now('x5r'), C = ['#3c62d0', '#78a4f8', '#c4dcff'];
    for (let x = 20; x < (on5 ? 236 : 117); x++) { const a = x < 116 ? Math.min(1, (x - 20) / 50) : Math.min(1, (236 - x) / 40), y = x < 116 ? 99 - (116 - x) * 0.06 : 99 + Math.sin((x - 116) / 120 * 2.6) * 7; for (let k = 0; k < 3; k++) if (bay(x, Math.round(y) + k) < a * o * 1.1) r(v, C[(Math.sin(x * 0.5 - t * 5 + k * 1.7) > 0.4 ? 2 : k === 1 ? 1 : 0)], x, y + k, 1, 1); }
    for (let i = 0; i < (on5 ? 5 : 14); i++) { const q = (t * (0.5 + HH(i) * 0.3) + HH(i * 3.3)) % 1, x = 116 + HH(i * 5.1) * 4 + q * 3, y = 100 + q * q * 17; r(v, q < 0.4 ? '#c4dcff' : i % 3 ? '#ffffff' : '#ffe8a0', x, y, 1, q < 0.4 ? 3 : 1); }
  };
  return { j5, j5live, h5, h5live, x5, x5live, j3stump, j3lie, j3live, h5far, h5farLive, x5far, x5farLive };
})();
if (typeof window !== 'undefined') Object.assign(window, { Glyph201, Pic201, Lamp201, Inn201, Yard201, Scene201, Hard201, Fx201, Ult201, Env201, Entry201, After201, Lair201 });
;
// ===== [v211icon] 新兵器、防具、飾品的圖示 =====
// 用途：battle-11 的 GEAR211 每一件一張圖（Icon51.WEAP／ARMOR／TRINK）；同一種兵器共用外形，形狀、配色、裝飾各自不同
//  ・24 格的畫布，斜拿的兵器從左下（4,20）往右上（20,4）
//  ・換了種類的舊兵器也在這裡：機蛛絲弩、松風拂塵、龍鬚拂塵照舊圖
// ============================================================
(function () {
  if (typeof Icon51 === 'undefined') return;
  const { PI, poly, arc, leaf, star4, fan, fxGlint, WEAP, ARMOR, TRINK } = Icon51;
  const path = (P, pts, L, t = 1.4, ns) => { for (let i = 1; i < pts.length; i++) P.l(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], L, t, ns); return P; };
  // ---------- 各種兵器的外形 ----------
  // 劍：w 劍身寬、g 劍格（'bar' 一字、'wing' 翹起來、'cloud' 圓的）、t 劍穗的顏色
  const sword = (o) => (P) => {
    P.l(8, 16, 20.6, 3.4, 'a', o.w || 2.4).l(9.4, 14.6, 20.6, 3.4, 'w', 0.7, true);
    if (o.g === 'wing') path(P, [[4.4, 13.6], [7.6, 13.6], [10.4, 16.4], [10.4, 19.6]], 'b', 1.8);
    else P.l(5.4, 12.8, 11.2, 18.6, 'b', 2.2);
    P.l(4.2, 19.8, 7.4, 16.6, 'd', 2.1).d(2.4, 20.4, 'b', 1.9, 1.9);
    if (o.t) P.l(3.8, 20.8, 6.6, 22.8, o.t, 1.4);
    if (o.x) o.x(P);
  };
  // 刀：b 刀身的點，h 刀柄的終點
  const blade = (pts, o = {}) => (P) => {
    const h = o.h || [7.6, 16.4];
    P.l(3.6, 20.4, h[0], h[1], 'd', 2.2);
    poly(P, pts, 'a');
    P.l(h[0] - 2, h[1] - 2, h[0] + 2, h[1] + 2, 'b', 1.8);
    if (o.x) o.x(P);
  };
  // 槍：槍桿、槍頭、紅纓
  const spear = (o = {}) => (P) => {
    P.l(2.8, 21.2, 15.6, 8.4, 'n', o.w || 1.7);
    if (o.x0) o.x0(P);
    leaf(P, 14.6, 9.4, 22, 2, o.lw || 2, 'a'); P.l(15.8, 8.2, 21, 3, 'w', 0.7, true);
    if (o.t) { P.e(13.6, 10.4, 2.3, 2.1, o.t); P.l(13, 11.2, 10.6, 15.2, o.t, 1.5).l(13.8, 11.4, 14.6, 15.6, o.t, 1.5); }
    if (o.x) o.x(P);
  };
  const rod = (o) => (P) => {
    P.l(3.8, 20.2, 20.2, 3.8, 'a', o.w || 2.8);
    if (o.x) o.x(P);
  };
  const bow = (o) => (P) => {   // 弩：弩身直放，弓臂橫在上面，弦往下拉
    P.r(10.6, 7, 2.8, 14.6, 'a').r(9.4, 18, 5.2, 3.8, 'a');
    path(P, [[2.6, 11.6], [5.4, 7.6], [12, 5.6], [18.6, 7.6], [21.4, 11.6]], 'b', o.t || 2);
    P.l(3, 11.6, 12, 14, o.s || 'w', 0.8, true).l(21, 11.6, 12, 14, o.s || 'w', 0.8, true);
    P.l(12, 13.6, 12, 3.4, 'n', 1.1, true).t(10.2, 4.4, 13.8, 4.4, 12, 0.8, 'm');
    if (o.x) o.x(P);
  };
  const lash = (pts, o = {}) => (P) => {
    path(P, pts, 'a', o.w || 1.9);
    P.l(3, 21, 7.4, 16.6, 'd', 2.6).d(2, 20.8, 'b', 2, 2).l(6, 15.2, 8.8, 18, 'b', 1.6);
    if (o.x) o.x(P);
  };
  const glove = (o) => (P) => {
    P.r(6.6, 15.6, 10.8, 5.4, 'b').r(6.6, 15.6, 10.8, 1.8, 'd');
    P.e(12.4, 10.6, 6.6, 5.4, 'a').e(5.4, 12.6, 2.4, 3.2, 'a');
    if (o.x) o.x(P);
  };
  const paper = (o) => (P) => {
    P.r(7, 2.8, 10, 18.6, 'a').r(7, 2.8, 10, 2, 'b', true);
    if (o.x) o.x(P);
  };
  const orb = (o) => (P) => {
    if (o.x0) o.x0(P);
    P.e(12, 11.6, o.r || 7.4, o.r || 7.4, 'a').e(13.6, 13.6, 4.6, 4.4, 'b', true).d(8.4, 7.4, 'w', 2.2, 2.2);
    if (o.x) o.x(P);
  };
  const brush = (o) => (P) => {
    P.l(20.6, 3.4, 10.4, 13.6, 'a', o.w || 2.2).l(20, 3.2, 11, 12.2, 'h', 0.6, true);
    P.l(11, 13, 9, 15, 'b', 3);
    P.t(7, 13.8, 10.4, 17.2, 3.4, 20.8, 'd'); P.e(8.4, 15.8, 2, 2, 'd');
    if (o.x) o.x(P);
  };
  const staff = (o) => (P) => {
    P.l(4.4, 21.4, 15.4, 8, 'a', o.w || 2.2);
    if (o.x) o.x(P);
  };
  const whisk = (o) => (P) => {
    P.l(4, 20.4, 11.6, 12.6, 'n', 2.2).d(2.6, 20.2, 'b', 2, 2).e(11.6, 12.6, 2, 2, 'b');
    P.t(11.6, 12.4, 13.4, 3.4, 21.6, 10.6, 'a').e(17, 7.4, 4.8, 4.4, 'a');
    P.l(12.6, 11.4, 18.6, 4.4, 'd', 0.9, true).l(13.6, 12, 21, 9.6, 'd', 0.9, true);
    if (o.x) o.x(P);
  };
  const qin = (o) => (P) => { WEAP.hanyuqin[0](P); if (o.x) o.x(P); };   // 跟寒玉琴同一個外形，換木色和裝飾
  const lamp = (o) => (P) => {
    P.l(12, 1.6, 12, 4.6, 'd', 1.4).r(8.8, 4.2, 6.4, 1.8, 'b');
    P.e(12, 11.4, o.w || 6, o.h || 5.8, 'a').e(12, 11.8, 3, 3.2, 'e', true);
    P.r(8.8, 16.6, 6.4, 1.8, 'b').l(12, 18, 12, 22, o.t || 'r', 1.6);
    if (o.x) o.x(P);
  };
  const disc = (o) => (P) => {
    P.l(12, 18, 12, 22.2, 'd', 2.6);
    P.e(12, 10.6, 8.4, 8.4, 'b').e(12, 10.6, 6.4, 6.4, 'a', true);
    P.l(8.6, 12.4, 13.4, 6.8, 'w', 1.5, true).l(11.6, 13.4, 15, 9.4, 'w', 0.8, true);
    if (o.x) o.x(P);
  };
  // 閃電：s 大小、L 顏色。inside 是畫在別的東西上面的細線；不是的話就畫成一塊實心的
  const bolt = (P, x, y, s = 1, L = 'y', inside = true) => inside
    ? path(P, [[x + 1.7 * s, y - 4.2 * s], [x - 1.5 * s, y - 0.3 * s], [x + 1.4 * s, y + 0.5 * s], [x - 1.5 * s, y + 4.4 * s]], L, 1.4 * s, true)
    : P.t(x + 2.6 * s, y - 5 * s, x - 3 * s, y + 0.9 * s, x + 1.2 * s, y + 0.9 * s, L).t(x - 2.4 * s, y + 5 * s, x + 3 * s, y - 0.9 * s, x - 1.2 * s, y - 0.9 * s, L);
  const flameUp = (P, x, y, s = 1) => { P.t(x - 2.4 * s, y, x + 2.4 * s, y, x + 0.4 * s, y - 6 * s, 'f', true).t(x - 1.2 * s, y, x + 1.2 * s, y, x, y - 3.4 * s, 'y', true); };

  Object.assign(WEAP, {
    // ---------- 劍、刀 ----------
    chixia: [sword({ w: 2.8, g: 'cloud', t: 'r', x: (P) => P.l(12, 12, 18.4, 5.6, 'e', 0.8, true) }), { a: '#e8745c', b: '#f0c050', d: '#7a2c28' }, fxGlint([[14, 2]], '#ffd8c0')],
    jinghong: [sword({ w: 2.8, g: 'wing', t: 'y', x: (P) => { P.l(9.4, 14, 19.6, 4, 'w', 0.8, true); bolt(P, 5.4, 6.2, 1.05, 'y', false); } }), { a: '#f4e27c', b: '#7c5cd0', d: '#3c2c78' }, fxGlint([[14, 1], [14, 12]], '#fffbd0', true)],
    liuyedao: [blade([[6.6, 14.6], [12, 6.8], [21.4, 2.2], [18.4, 10.6], [9.6, 17.6]], { x: (P) => P.l(9.6, 15.6, 19.2, 5.6, 'w', 1.1, true).l(8, 13.6, 13, 7.6, 'b', 1, true).e(18.6, 17.4, 2.4, 2.6, 'u').t(16.8, 16.4, 20.4, 16.4, 18.6, 12.4, 'u').d(17.6, 17, 'w', 1.4, 1.4) }), { a: '#a4d0e8', b: '#4c7ca0', d: '#5c4630' }],
    yanling: [blade([[6.8, 14], [12.6, 6.4], [18, 4.4], [21.6, 1.8], [20.2, 8.6], [10.2, 17.4]], { x: (P) => P.l(9.4, 15.8, 19, 7, 'w', 0.8, true).l(3.4, 20.8, 5.6, 22.8, 'r', 1.3) }), { a: '#b0bccc', b: '#d8a840', d: '#3a4a68' }],
    zhanma: [blade([[9, 11.4], [16.4, 2.6], [22, 2], [20.6, 7.4], [13, 15.4]], { h: [11, 13], x: (P) => P.l(12.4, 13.4, 20.4, 5, 'w', 0.8, true).d(2.6, 20.6, 'm', 2.2, 2.2).l(5.4, 16.6, 7.4, 18.6, 'y', 1.2, true) }), { a: '#8c98ac', b: '#c89040', d: '#7a4a28' }],
    minghong: [blade([[6.6, 13.8], [11, 8.4], [12.6, 9], [15.4, 4.6], [17, 5.4], [21.8, 1.8], [19.4, 8.8], [10.2, 17.6]], { x: (P) => { P.l(9.6, 15.6, 19, 6.2, 'w', 0.8, true).l(3.4, 20.8, 5.8, 22.8, 'v', 1.4); bolt(P, 18.6, 17, 1.05, 'y', false); } }), { a: '#f0cc60', b: '#6c4cb8', d: '#3c2468' }, fxGlint([[14, 1]], '#fffbd0', true)],
    yinxue: [blade([[6.6, 13.6], [13, 6], [21.4, 2.4], [18.4, 9.8], [10.4, 17.6]], { x: (P) => P.l(9.4, 14.6, 18.6, 5.4, 'r', 1.3, true).d(17, 12.4, 'r', 1.5, 2).d(14.4, 15.6, 'r', 1.3, 1.6) }), { a: '#6c5460', b: '#8c2428', d: '#2c2028' }, fxGlint([[13, 3]], '#ff9088')],
    longque: [blade([[6.2, 13.2], [13.6, 4.6], [22, 2], [20, 9.4], [10.8, 18]], { x: (P) => { flameUp(P, 9.4, 9.4, 0.9); flameUp(P, 13.6, 6, 0.8); P.l(10, 15.6, 19.6, 6, 'e', 0.9, true).l(9.4, 13.4, 16.4, 6, 'f', 1.1, true); P.e(3, 21, 2.4, 2.4, 'y').e(3, 21, 1, 1, '.'); P.t(2.6, 18.6, 6, 17, 3.4, 14.4, 'f'); } }), { a: '#d8402c', b: '#f4c848', d: '#5c1c1c' }, fxGlint([[13, 1], [2, 11]], '#ffe8a0', true)],
    // ---------- 槍、戟 ----------
    baila: [spear({ lw: 1.7, x: (P) => P.l(5, 19, 8, 16, 'w', 0.6, true).d(13, 9.8, 'm', 2, 2) }), { a: '#a8b0bc', n: '#e0cc9c' }],
    hongying: [spear({ t: 'r' }), { a: '#c0c8d4', n: '#8a5830' }],
    fenshui: [spear({ t: 'u', x: (P) => P.l(16, 5.2, 15.2, 9, 'a', 1.6).l(18.8, 8, 15, 8.8, 'a', 1.6) }), { a: '#88d0e0', n: '#2e5a78' }],
    liquan: [spear({ t: 'w', lw: 2.6, x: (P) => { arc(P, 12.6, 11.4, 5.4, PI * 0.1, PI * 0.75, 'c', 1.2, true); P.d(5, 18, 'y', 2, 2); } }), { a: '#d4f0ff', n: '#3c6ca8' }, fxGlint([[14, 1], [4, 9]], '#d8fcff', true)],
    huojian: [spear({ t: 'r', lw: 2.4, x: (P) => { P.t(13, 7.4, 17, 10.6, 21, 0.8, 'f', true).t(15, 7.6, 17, 9.4, 21.4, 2.4, 'e', true); P.d(8, 15, 'y', 2, 2).d(4, 19, 'y', 2, 2); } }), { a: '#f07c30', n: '#7a2420' }, fxGlint([[12, 1], [14, 5]], '#ffe890', true)],
    huagan: [spear({ x0: (P) => { for (const q of [5, 8, 11]) P.d(q, 23 - q, 'r', 1.6, 1.6); }, x: (P) => arc(P, 13.6, 5.6, 3.8, PI * 0.35, PI * 1.35, 'a', 1.9) }), { a: '#c4d0dc', n: '#d0a050' }],
    hutou: [spear({ w: 2, t: 'V', x: (P) => { arc(P, 13.4, 5.6, 4.2, PI * 0.35, PI * 1.35, 'a', 2.3); arc(P, 18.6, 10.6, 4.2, PI * 1.15, PI * 2.15, 'a', 2.3); P.e(14.6, 9.4, 2.6, 2.6, 'k').d(13.2, 8.2, 'r', 1.5, 1.5).d(15.2, 10.2, 'r', 1.5, 1.5); } }), { a: '#7c6c9c', n: '#2c2034' }, fxGlint([[14, 1]], '#ff9c9c')],
    // ---------- 棍、錘 ----------
    zaomu: [rod({ x: (P) => { flameUp(P, 18.4, 7, 1.15); P.l(5.4, 17.6, 12, 11, 'b', 0.8, true).d(8, 14, 'd', 1.6, 1.6).l(14.6, 9.4, 20.2, 3.8, 'k', 2.8).d(16, 7, 'f', 1.5, 1.5).d(18.8, 4.2, 'y', 1.6, 1.6); } }), { a: '#94623c', b: '#c08c58', d: '#5c3820' }],
    qimei: [rod({ w: 2.4, x: (P) => { P.l(10, 14, 14, 10, 'r', 2.4, true); P.l(3.6, 20.4, 5.2, 18.8, 'm', 2.8).l(18.8, 5.2, 20.4, 3.6, 'm', 2.8); } }), { a: '#d0b078' }],
    panlong: [rod({ w: 3.6, x: (P) => { path(P, [[7, 15], [9.6, 15.6], [10.4, 12.4], [13, 12.6], [13.4, 9.4], [16, 9]], 'N', 1.1, true); P.l(8, 14, 9.4, 12.6, 'h', 1.1, true).l(13.4, 8.6, 15, 7, 'h', 1.1, true); P.l(3.4, 20.6, 5.8, 18.2, 'Y', 4).l(18.2, 5.8, 20.6, 3.4, 'Y', 4); P.e(16.4, 19, 3, 2.4, 'h').l(15, 19.4, 17.6, 18.4, 'N', 1, true); } }), { a: '#94784e', h: '#c4a878' }],
    qingtian: [rod({ w: 4.4, x: (P) => { P.l(7, 15, 15, 7, 'h', 0.9, true); P.l(3.4, 20.6, 6.4, 17.6, 'y', 5).l(17.6, 6.4, 20.6, 3.4, 'y', 5); P.l(9.6, 11.4, 12.6, 14.4, 'y', 1.4, true); P.d(11, 10.4, 'r', 1.8, 1.8); } }), { a: '#80766c' }, fxGlint([[2, 2], [14, 13]], '#fff0b8', true)],
    datie: [(P) => { P.l(4.2, 20.8, 14.4, 10, 'n', 2); poly(P, [[9.6, 6.6], [13, 3.2], [21, 11.2], [17.6, 14.6]], 'a'); P.l(11.6, 5.8, 18.6, 12.8, 'm', 0.9, true); }, { a: '#5c6472' }],
    zhenlei: [(P) => {   // 兩個大錘頭交叉
      P.l(3.4, 21, 14, 9.6, 'n', 1.9).l(20.6, 21, 10, 9.6, 'n', 1.9);
      for (const x of [6.8, 17.2]) P.e(x, 7, 5.2, 4.8, 'a').l(x - 4, 7, x + 4, 7, 'b', 1.3, true).d(x - 2.4, 4, 'w', 1.8, 1.5);
      P.l(12, 3.4, 12, 8, 'k', 1, true).l(10.8, 5, 10.8, 5.4, 'w', 1, true);
    }, { a: '#a8b0bc', b: '#c89040' }, fxGlint([[7, 1], [8, 5]], '#ffffff', true)],
    // ---------- 弓、弩 ----------
    zhuyue: [(P) => {   // 弓身是一彎被咬掉一塊的黑月亮
      P.e(11, 12, 9.2, 9.6, 'a').e(7.4, 12, 8.4, 8.8, '.').d(18, 5.4, '.', 2.6, 2.4);
      P.l(9.4, 2.8, 9.4, 21.2, 'v', 0.9, true).l(6, 12, 21.6, 12, 'V', 1.2).t(20, 9.6, 23.2, 12, 20, 14.4, 'r');
      P.d(16.4, 17, 'v', 1.5, 1.5).d(17.6, 14.6, 'v', 1.5, 1.5);
    }, { a: '#3c2c4c' }, fxGlint([[13, 3], [3, 4]], '#d8a8ff', true)],
    shounu: [bow({ t: 1.6 }), { a: '#9c6c40', b: '#6c747e' }],
    liannu: [bow({ x: (P) => { flameUp(P, 12, 6.4, 1.05); P.r(8.6, 8.6, 6.8, 5, 'd').l(9.4, 10, 14.6, 10, 'y', 0.8, true).l(9.4, 12.2, 14.6, 12.2, 'f', 0.8, true); } }), { a: '#8c5034', b: '#cc5030', d: '#5c2a1c' }],
    shenbi: [bow({ t: 2.8, x: (P) => P.l(8.8, 21.4, 15.2, 21.4, 'm', 2).d(2, 11, 'y', 1.8, 1.8).d(20.2, 11, 'y', 1.8, 1.8) }), { a: '#4c4a58', b: '#a8763c' }],
    fuyuan: [bow({ t: 2.4, x: (P) => { leaf(P, 3.4, 10.6, 0.8, 5.4, 1.5, 'g'); leaf(P, 20.6, 10.6, 23.2, 5.4, 1.5, 'g'); leaf(P, 8.4, 6.8, 6, 2.4, 1.4, 'g'); leaf(P, 15.6, 6.8, 18, 2.4, 1.4, 'g'); P.e(12, 16.4, 1.6, 2.4, 'e', true).l(11, 9.4, 11, 13, 'b', 0.8, true); } }), { a: '#80582c', b: '#5c9448' }, fxGlint([[8, 1], [14, 11]], '#d8ffb8', true)],
    wanji: [bow({ t: 2.6, x: (P) => { path(P, [[4.6, 11.4], [12, 8.4], [19.4, 11.4]], 'v', 1.2, true); P.r(7, 12.4, 10, 9.4, 'd').r(7, 12.4, 10, 1.6, 'b', true); bolt(P, 12, 17.6, 0.85, 'e'); } }), { a: '#4c3c80', b: '#f0c048', d: '#3a2c6c' }, fxGlint([[8, 0], [1, 7], [14, 7]], '#fff0a8', true)],
    // ---------- 鞭 ----------
    mabian: [lash([[7, 17], [12, 11], [18, 9.4], [20.6, 12.4], [18.4, 16.4], [15, 15.4]], { w: 1.4 }), { a: '#8c5c34', b: '#c8a068', d: '#5c3a20' }],
    shepi: [lash([[7, 17], [8.4, 10], [13, 8.6], [15.4, 12.4], [19.4, 12], [20.6, 6.4], [17.4, 3.4]], { w: 2.1, x: (P) => { for (const [x, y] of [[8.4, 11], [12.6, 8.8], [15.4, 12], [19.6, 10]]) P.d(x - 0.6, y - 0.6, 'N', 1.4, 1.4); P.e(16.6, 3.6, 2.2, 1.8, 'a').d(15.4, 2.8, 'k', 1.2, 1.2).l(14.4, 4.2, 12.4, 4.6, 'r', 0.9); P.e(16.6, 20.4, 4.4, 1.7, 'b').e(20, 19.6, 2, 1.4, 'b'); } }), { a: '#d0a860', b: '#e8cc90', d: '#6c4828' }],
    jiujie: [(P) => { const L = [[7, 17], [7.6, 11], [11.4, 6.6], [16.6, 5.4], [20.4, 8.6], [19.4, 13.4], [15, 15.6]]; path(P, L, 'a', 2.2); for (const [x, y] of L) P.e(x, y, 1.5, 1.5, 'y'); P.l(15, 15.6, 12.6, 19.6, 'm', 2.4); P.l(3, 21, 6.4, 17.6, 'd', 2.6).l(3, 21, 2, 23, 'r', 1.4); }, { a: '#98a4b4', d: '#7a2c24' }],
    huoshe: [lash([[7, 17], [6.6, 10.6], [11, 7.6], [14, 11.6], [18, 11.4], [19.4, 6.4], [21.6, 3.6]], { w: 2.4, x: (P) => { flameUp(P, 11, 7.4, 0.8); flameUp(P, 18.4, 10.6, 0.8); P.l(7, 14, 10.8, 8.6, 'y', 0.8, true).l(14.4, 11.6, 18.4, 10.4, 'y', 0.8, true); } }), { a: '#d8481c', b: '#f4c848', d: '#4c1c18' }, fxGlint([[13, 2]], '#ffe8a0')],
    chanlong: [lash([[7, 17], [5.6, 10], [10, 5.6], [15, 7.6], [13.8, 12.4], [17.4, 15.6], [21, 11.6], [19.4, 6]], { w: 2.6, x: (P) => { P.l(6.6, 12, 10.4, 7, 'y', 0.9, true).l(14.6, 9, 14.8, 12.6, 'y', 0.9, true).l(18, 15, 20.4, 11.4, 'y', 0.9, true); P.e(18.8, 4.8, 2.6, 2.2, 'a').d(18, 4, 'e', 1.3, 1.3).l(20.4, 3, 22, 1.4, 'y', 1.2); flameUp(P, 10.4, 4.8, 0.7); } }), { a: '#dc4c24', b: '#f4c848', d: '#5c1c1c' }, fxGlint([[4, 3], [14, 12]], '#ffe8a0', true)],
    // ---------- 拳、鏢 ----------
    chanshou: [(P) => { P.r(7, 15, 9.6, 6, 'a').e(12.2, 10.4, 6.2, 5.2, 'a').e(5.8, 12.4, 2.2, 3, 's'); for (const y of [8.4, 11, 13.6, 16.6, 19]) P.l(6.8, y + 0.8, 17.4, y - 0.8, 'b', 0.8, true); P.l(16, 19.6, 20.6, 22, 'a', 1.6); }, { a: '#e8dcc0', b: '#a89468' }],
    lieshi: [glove({ x: (P) => { for (const x of [7.6, 11.2, 14.8]) P.r(x, 5, 2.8, 3.4, 'h', false); P.l(9, 11, 12, 13.4, 'd', 0.9, true).l(12, 13.4, 16, 11.4, 'd', 0.9, true); } }), { a: '#a08458', b: '#6c5434', d: '#4a3820' }],
    chiyan: [glove({ x: (P) => { flameUp(P, 8.4, 7.4, 0.9); flameUp(P, 12.4, 6.4, 1); flameUp(P, 16.4, 7.6, 0.8); P.e(12.4, 11.4, 2.2, 2, 'y', true); } }), { a: '#b83428', b: '#5c1c1c', d: '#f4c848' }, fxGlint([[12, 1]], '#ffe8a0')],
    fumo: [glove({ x: (P) => { for (const x of [7.6, 11.4, 15.2]) P.t(x, 7.4, x + 3, 7.4, x + 1.5, 1.4, 'e'); P.t(8.6, 9.6, 11.6, 11.4, 8.8, 12, 'r', true).t(16.8, 9.6, 13.8, 11.4, 16.6, 12, 'r', true); P.l(9.6, 14, 15.8, 14, 'e', 1.2, true).l(7, 18.8, 17, 18.8, 'v', 1.2, true); } }), { a: '#5c2036', b: '#2c1830', d: '#a43048', e: '#e4d4c4' }, fxGlint([[2, 3], [14, 13]], '#ff9cb0', true)],
    feihuang: [(P) => { P.e(8, 15.6, 4.8, 4, 'a').e(16.4, 16.6, 4, 3.4, 'b').e(13, 8.4, 4.4, 3.8, 'a').d(6, 13.6, 'w', 1.8, 1.3).d(11.4, 6.6, 'w', 1.8, 1.3).d(15, 15.2, 'w', 1.5, 1.2); }, { a: '#9c9488', b: '#746c64' }],
    liuyebiao: [(P) => { leaf(P, 3.4, 20.6, 13.6, 2.4, 3, 'a'); leaf(P, 10.6, 21.6, 21.8, 9.4, 3, 'a'); P.l(5.4, 17.4, 12.4, 5, 'w', 1, true).l(12.6, 19.6, 20.4, 11, 'w', 1, true); P.d(3.2, 19.4, 'v', 2.4, 2.4).d(10, 20.4, 'v', 2.4, 2.4); bolt(P, 5, 7, 1, 'y', false); }, { a: '#ecd058' }],
    tougu: [(P) => { for (const [x, y, s] of [[3.6, 5.6, 1], [8.6, 3, 1.1], [14, 6.6, 1]]) { P.l(x, y + 12, x + 6.4 * s, y, 'a', 1.7); P.l(x + 5 * s, y - 0.6, x + 8 * s, y + 1.6, 'b', 1.9); } P.d(3, 18.4, 'n', 1.8, 1.8).d(8, 15.8, 'n', 1.8, 1.8).d(13.4, 19, 'n', 1.8, 1.8); }, { a: '#8c98a8', b: '#d8e0ea' }, fxGlint([[2, 13]], '#ffffff')],
    mantian: [(P) => { for (const [x, y, r] of [[12, 11, 6.4], [5, 6, 3.6], [19, 5.6, 3.4], [5.4, 18.4, 3.4], [18.6, 18, 4]]) { P.t(x, y - r, x + r * 0.5, y, x - r * 0.5, y, 'a').t(x, y + r, x + r * 0.5, y, x - r * 0.5, y, 'a').t(x - r, y, x, y - r * 0.5, x, y + r * 0.5, 'a').t(x + r, y, x, y - r * 0.5, x, y + r * 0.5, 'a'); P.d(x - 0.8, y - 0.8, 'y', 1.8, 1.8); } }, { a: '#d4ecfa' }, fxGlint([[1, 1], [8, 2], [14, 9], [8, 14]], '#fffbe0', true)],
    // ---------- 符、扇 ----------
    xuanbing: [paper({ x: (P) => { star4(P, 12, 11, 5, 'u'); P.l(9, 8, 15, 14, 'u', 0.9, true).l(15, 8, 9, 14, 'u', 0.9, true).l(9, 18.4, 15, 18.4, 'u', 1.1, true); P.t(7, 21, 10, 21, 8.4, 23.2, 'c').t(13, 21, 17, 21, 15, 23.4, 'c'); } }), { a: '#d4f0fa', b: '#58a8d8' }, fxGlint([[2, 3]], '#e8fcff')],
    lihuo: [paper({ x: (P) => { flameUp(P, 12, 15.6, 1.35); P.l(9.4, 18, 14.6, 18, 'r', 1.1, true); P.t(14, 21.4, 17, 21.4, 17, 17.6, 'k', true).d(15, 19.4, 'f', 1.4, 1.4); } }), { a: '#f8d878', b: '#c83820' }, fxGlint([[13, 1]], '#ffe8a0')],
    wuyue: [paper({ x: (P) => { P.t(8, 12.4, 16, 12.4, 12, 6, 'G', true); P.t(7.4, 16, 11.6, 16, 9.4, 11, 'g', true).t(12.4, 16, 16.6, 16, 14.6, 11, 'g', true); P.l(8.6, 17.6, 15.4, 17.6, 'r', 1.1, true).l(12, 16.6, 12, 20, 'r', 1.1, true); P.r(5.8, 2, 12.4, 1.8, 'y').r(5.8, 20.6, 12.4, 1.8, 'y'); } }), { a: '#f0dca0', b: '#b88430' }, fxGlint([[1, 2], [14, 13]], '#fff4b8', true)],
    zhugu: [(P) => fan(P, [[6, 5, 'k'], [7, 4, 'k'], [7, 5, 'M'], [8, 5, 'k'], [9, 6, 'M'], [5, 6, 'M'], [3, 8, 'u'], [4, 7, 'u'], [5, 8, 'u'], [6, 7, 'c'], [7, 8, 'u'], [8, 7, 'u'], [9, 8, 'c'], [10, 7, 'u'], [11, 8, 'u'], [12, 7, 'u']]), { a: '#f6f4ea', b: '#c0ced4', t: '#8cb8d8', n: '#b89858', N: '#8a6c38', y: '#8a5a30', r: '#4a8ce0' }],
    tiegu: [(P) => fan(P, [[5, 7, 'k'], [6, 8, 'k'], [7, 6, 'k'], [8, 8, 'k'], [9, 7, 'k'], [10, 8, 'k']]), { a: '#8c98a8', b: '#5c6878', t: '#d8e0ea', n: '#4c5464', N: '#343c48', y: '#c89040', r: '#a83028' }],
    liuhuo: [(P) => fan(P, [[3, 7, 'e'], [4, 6, 'e'], [5, 6, 'e'], [6, 7, 'e'], [7, 7, 'e'], [8, 6, 'e'], [9, 5, 'e'], [10, 5, 'e'], [5, 9, 'N'], [6, 8, 'N'], [7, 8, 'N'], [8, 9, 'N'], [9, 8, 'N'], [10, 7, 'N'], [11, 7, 'N'], [6, 4, 'N'], [7, 5, 'N']]), { a: '#c89850', b: '#9c6c34', t: '#ecd49c', n: '#7a5028', N: '#7c5428', y: '#d8a848', r: '#a86830' }, fxGlint([[3, 2], [13, 3]], '#ffeec0')],
    shanhe: [(P) => fan(P, [[7, 4, 'r'], [8, 4, 'r'], [7, 5, 'r'], [8, 5, 'r'], [6, 5, 'e'], [9, 5, 'e'], [2, 8, 'u'], [3, 7, 'u'], [4, 7, 'c'], [5, 6, 'u'], [6, 7, 'u'], [7, 6, 'c'], [8, 7, 'u'], [9, 6, 'u'], [10, 7, 'c'], [11, 6, 'u'], [12, 7, 'u'], [13, 8, 'u'], [4, 8, 'U'], [5, 8, 'u'], [6, 8, 'U'], [7, 8, 'u'], [8, 8, 'U'], [9, 8, 'u'], [10, 8, 'U'], [11, 8, 'U'], [6, 9, 'U'], [7, 9, 'U'], [8, 9, 'U'], [9, 9, 'U']]), { a: '#e4f2f8', b: '#a8cce0', t: '#e8b848', n: '#8a5a28', N: '#5c3818', y: '#f4c848', r: '#e85038' }, fxGlint([[1, 5], [14, 2]], '#d8f6ff', true)],
    // ---------- 鈴、琴 ----------
    quchong: [(P) => {   // 小葫蘆做的鈴，上面留著一段藤和葉子
      path(P, [[17.6, 2.4], [13.6, 2], [12, 4.6]], 'G', 1.4); leaf(P, 13, 3.4, 20.4, 6.4, 1.7, 'g');
      P.e(12, 8, 3.8, 3.4, 'a').e(12, 14.6, 6.4, 5.4, 'a').l(8.6, 10.8, 15.4, 10.8, 'r', 1.3, true);
      P.l(8, 17.4, 16, 17.4, 'b', 1, true).d(8.4, 12, 'h', 1.6, 2.4); P.e(12, 21, 1.9, 1.7, 'y');
    }, { a: '#c4a850', b: '#7c8c34', h: '#f0dc90' }],
    zhenhun: [(P) => { P.r(10.8, 1.8, 2.4, 4.6, 'n').r(9.4, 5.8, 5.2, 1.8, 'y'); P.e(12, 11.8, 6.6, 5.4, 'a').r(5.4, 11.8, 13.2, 5, 'a').r(4.2, 16.4, 15.6, 2.2, 'y').e(12, 20, 2.2, 2, 'y'); P.r(10, 9, 4, 6.8, 'e', true).l(12, 10, 12, 14.8, 'r', 1, true).l(10.8, 12, 13.2, 12, 'r', 1, true); }, { a: '#d0e4f0' }, fxGlint([[13, 3]], '#fffce0')],
    jiuliu: [(P) => { P.e(9, 15.6, 5.8, 5.8, 'a').t(4.6, 13, 12.4, 19.4, 16.6, 6, 'a'); P.l(14.6, 9, 20, 3.4, 'n', 2.2).l(17.4, 3, 21.4, 6.6, 'd', 1.3); P.e(9.2, 15.4, 1.9, 1.9, 'k', true).l(7, 18, 19, 5, 'w', 0.7, true).l(20.4, 1.8, 18, 5.4, 'y', 1); }, { a: '#c09060', d: '#6c4424' }],
    wutong: [qin({}), { a: '#c08850', b: '#9c6434', d: '#5c3418', w: '#fff4d8', c: '#d8a868', h: '#e4bc84', U: '#5c3418', r: '#c84030', R: '#8a2820' }],
    lvqi: [qin({ x: (P) => { leaf(P, 4.4, 8, 9.4, 4.4, 1.7, 'g'); leaf(P, 15, 20, 20, 16.6, 1.7, 'g'); } }), { a: '#48a878', b: '#2c8058', d: '#184c34', w: '#f8f0b0', c: '#e0c060', h: '#8cdcac', U: '#b08830', r: '#e0c060', R: '#b08830' }, fxGlint([[13, 2], [2, 9]], '#c8ffd8')],
    haozhong: [qin({ x: (P) => { bolt(P, 5, 6.4, 1.05, 'y', false); bolt(P, 19.4, 17.4, 1.05, 'y', false); } }), { a: '#5448a0', b: '#3a2f78', d: '#1e1840', w: '#fff0a0', c: '#f4d048', h: '#9084dc', U: '#c8a030', r: '#f0c048', R: '#b07820' }, fxGlint([[14, 2], [2, 14]], '#fff4b8', true)],
    // ---------- 珠、筆 ----------
    munian: [(P) => {   // 一圈打火石珠子，頂上兩顆敲出火星
      for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 - PI / 2; P.e(12 + Math.cos(a) * 6.6, 13 + Math.sin(a) * 6.6, 2, 2, i % 3 ? 'a' : 'b'); }
      flameUp(P, 12, 6.8, 1.05); P.d(6.4, 2.6, 'f', 1.5, 1.5).d(17, 3.4, 'y', 1.5, 1.5);
    }, { a: '#8c4438', b: '#e0703c' }],
    hupo: [orb({ x: (P) => P.l(6, 9, 18, 7.8, 'h', 1.1, true).l(5, 12.4, 19, 11.6, 'N', 1.1, true).l(6, 15.6, 18, 15, 'h', 1.1, true).l(9, 18, 15, 18, 'N', 0.9, true) }), { a: '#ac8450', b: '#8c6438', h: '#dcc090' }],
    dingfeng: [orb({ x: (P) => { arc(P, 12, 11.6, 4.4, -PI * 0.2, PI * 1.1, 'r', 1.1, true); arc(P, 12.6, 11, 2, PI * 0.8, PI * 2, 'P', 1.1, true); P.r(8.4, 18.4, 7.2, 2, 'V').r(6.8, 20.2, 10.4, 1.8, 'k'); } }), { a: '#8c1830', b: '#541024' }, fxGlint([[14, 2]], '#ffa8b4')],
    bishui: [orb({ x: (P) => { P.e(13.4, 13.4, 4.4, 4.2, 'b', true); arc(P, 12, 11.4, 4.4, PI * 0.9, PI * 1.5, 'w', 1.2, true); P.r(8.4, 18.4, 7.2, 2, 'n').r(6.8, 20.2, 10.4, 1.8, 'N'); } }), { a: '#f0ece0', b: '#d4ccbc' }, fxGlint([[14, 2], [1, 6], [2, 1]], '#fffbe8', true)],
    langhao: [brush({ x: (P) => { P.l(12.6, 11.4, 16.2, 7.8, 'k', 1.1, true).l(17.4, 4.4, 19.8, 3.8, 'k', 1.2, true); bolt(P, 6.4, 6.6, 1.05, 'y', false); } }), { a: '#7a5a48', b: '#4a3430', d: '#5c4430', h: '#a8846c' }],
    zihao: [brush({ x: (P) => P.d(20, 2.4, 'y', 1.8, 1.8).l(12.4, 8.6, 14.8, 11, 'c', 1.1, true).l(15, 6, 17.4, 8.4, 'c', 1.1, true) }), { a: '#3c78bc', b: '#e0c070', d: '#1c3460', h: '#a0d0f0' }],
    dianjing: [brush({ x: (P) => { P.l(12.6, 7, 16, 11.4, 'y', 1.1, true); P.e(18, 18, 3.6, 2.2, 'w').e(18, 18, 1.4, 1.4, 'k', true); } }), { a: '#7c5a3c', b: '#f4c848', d: '#282030', h: '#b08c60' }, fxGlint([[12, 11]], '#fff4a0')],
    panguan: [brush({ w: 2.6, x: (P) => { P.l(13, 8, 15.4, 10.4, 'y', 1.2, true).d(20, 2.4, 'y', 2, 2); P.e(15.6, 19.4, 3, 2, 'w').e(19.4, 18.4, 2.6, 2.2, 'w').l(13.4, 20.8, 21, 20.8, 'c', 1.1, true); } }), { a: '#f2ecd8', b: '#f4c848', d: '#3c74a8', h: '#ffffff' }, fxGlint([[13, 7], [2, 3]], '#fffbd8', true)],
    chunqiu: [(P) => { P.r(3, 10, 14.6, 10.6, 'e').r(2, 9, 2.4, 12.6, 'n').r(16.4, 9, 2.4, 12.6, 'n'); for (const x of [6.4, 9.4, 12.4]) P.l(x, 12, x, 18.4, 'k', 0.9, true); P.l(21.4, 2.4, 13.8, 11, 'a', 2.4).l(14.2, 10.4, 12.8, 12, 'y', 2.8).t(11.2, 11.4, 13.8, 13.8, 9, 17, 'k'); }, { a: '#d8a83c' }, fxGlint([[14, 1], [1, 5]], '#fffbd0', true)],
    // ---------- 杖、拂塵、針 ----------
    tengzhang: [staff({ x: (P) => { arc(P, 17.6, 7.6, 3, -PI * 1.1, PI * 0.45, 'a', 2.2); leaf(P, 11, 13, 7.4, 10.8, 1.3, 'g'); } }), { a: '#9c7440' }],
    taomu: [staff({ x: (P) => { leaf(P, 15.6, 9.6, 9.6, 8, 1.8, 'g'); leaf(P, 18.6, 10.4, 22.6, 13.4, 1.6, 'g'); P.e(17, 6.6, 4.4, 4, 'p').t(14.2, 4.4, 19.8, 4.4, 17, 0.9, 'p').l(17.4, 2.6, 16.6, 9, 'P', 0.9, true).d(14.4, 5, 'w', 1.5, 1.7); P.l(12.2, 9.8, 14.2, 11.8, 'y', 1.3, true).d(6.4, 18, 'y', 1.8, 1.8); } }), { a: '#c09464' }],
    jiuzhu: [staff({ w: 2.6, x: (P) => { P.l(15.4, 8, 19.6, 2.8, 'a', 2.6); for (let i = 0; i < 6; i++) { const k = i / 5, x = 5.4 + k * 12.6, y = 20.2 - k * 15.4; P.l(x - 1.3, y - 1.1, x + 1.3, y + 1.1, 'b', 0.9, true); } leaf(P, 17, 6, 12, 3, 1.4, 'g'); leaf(P, 18, 5.4, 22.4, 7.8, 1.4, 'g'); } }), { a: '#80b050', b: '#3c6c2c' }],
    pangen: [staff({ w: 2.4, x: (P) => { P.e(16.8, 7, 5.6, 5, 'b').e(12.6, 9.4, 2.2, 2, 'b').e(20.8, 3.6, 1.9, 1.7, 'b'); P.l(13.4, 5.8, 17, 7.4, 'N', 1, true).l(17, 7.4, 16, 10.6, 'N', 1, true).l(17, 7.4, 20.6, 7.4, 'N', 1, true); P.d(14.6, 3.6, 'h', 1.6, 1.4).d(18.4, 9, 'h', 1.6, 1.4).d(17.4, 4.4, 'y', 1.3, 1.3); P.e(21, 14.4, 1.6, 1.4, 'b').e(16.6, 16.6, 1.3, 1.1, 'b'); } }), { a: '#6c4828', b: '#b07c40', h: '#dcb070' }, fxGlint([[14, 13]], '#ffe8b0')],
    jiuhuan: [staff({ x: (P) => { P.e(17, 6.4, 4.6, 4.8, 'y').e(17, 6.4, 2.6, 2.8, '.').l(17, 1, 17, 11, 'y', 1.4); P.e(12.2, 9.4, 1.6, 1.6, 'e').e(12.6, 4.4, 1.6, 1.6, 'e').e(21.6, 9, 1.6, 1.6, 'e').e(21.6, 4, 1.6, 1.6, 'e'); P.d(7, 17, 'y', 2, 2); } }), { a: '#8c5c34' }, fxGlint([[11, 0], [2, 6]], '#fff8c8', true)],
    zongmao: [whisk({}), { a: '#b08858', b: '#7c5428', d: '#805c34' }],
    zhuwei: [whisk({}), { a: '#e0c494', b: '#a87c3c', d: '#a88858' }],
    qingyu: [whisk({ x: (P) => P.l(4, 20.4, 11, 13.2, 'Y', 2).d(6, 17, 'n', 1.3, 1.3).d(8.6, 14.6, 'n', 1.3, 1.3) }), { a: '#ecd8a4', b: '#a87830', d: '#b8945c' }],
    yunzhan: [whisk({ x: (P) => { P.e(13.4, 5, 2.6, 2, 'w').e(20.6, 11.4, 2.4, 1.9, 'w').e(19.4, 3.4, 2.4, 1.9, 'w'); arc(P, 16, 7.4, 2, -PI * 0.2, PI * 1.1, 'y', 1, true); P.l(4, 20.4, 10.8, 13.4, 'W', 1.6); } }), { a: '#eaf4fc', b: '#f0c448', d: '#a4c8e4' }, fxGlint([[2, 4], [14, 10]], '#fffbe0', true)],
    taiqing: [whisk({ x: (P) => { P.l(4, 20.4, 10.8, 13.4, 'V', 2); path(P, [[14.4, 4.4], [16.4, 6.8], [14.8, 8], [18.6, 11]], 'y', 1.2, true); bolt(P, 18.6, 17.4, 1.05, 'y', false); P.e(11.6, 12.6, 1, 1, 'y', true); } }), { a: '#ffffff', b: '#8c64d8', d: '#c4b8f0' }, fxGlint([[13, 1], [3, 6]], '#fffbc0', true)],
    yinzhen: [(P) => { P.l(5, 19.4, 14, 3.4, 'a', 1.2).l(9.6, 20.6, 19.6, 5.4, 'a', 1.2); P.d(4, 19, 'k', 2, 2).d(8.8, 20.2, 'k', 2, 2).d(13.4, 3, 'w', 1.3, 1.3).d(19, 5, 'w', 1.3, 1.3); }, { a: '#c8d0dc' }],
    meihua: [(P) => { for (let i = 0; i < 5; i++) { const a = -PI * 0.86 + i * PI * 0.18; P.l(12, 20, 12 + Math.cos(a) * 15, 20 + Math.sin(a) * 15, 'a', 1.1); } for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 - PI / 2; P.e(12 + Math.cos(a) * 2.5, 18.6 + Math.sin(a) * 2.5, 1.8, 1.8, 'p'); } P.d(11.2, 17.8, 'y', 1.6, 1.6); }, { a: '#d0d4dc' }],
    fengwei: [(P) => { arc(P, 6.4, 6.4, 12.4, PI * 0.03, PI * 0.42, 'a', 1.6); P.t(18, 7.4, 20.8, 7.4, 19, 2, 'a'); P.e(8.4, 18.4, 2.7, 2.5, 'V').d(7.6, 17.6, 'r', 1.5, 1.5).l(6, 20.2, 2.8, 22.4, 'r', 1.1); P.e(8, 6.8, 3.6, 3.4, 'c').t(5, 8.6, 10.8, 8.6, 11.4, 13.4, 'c').d(5.8, 6, 'k', 1.6, 1.7).d(8.8, 6, 'k', 1.6, 1.7); }, { a: '#54406c' }],
    bingpo: [(P) => { P.l(4, 20.4, 17, 5, 'a', 3).t(14.6, 4.6, 18.6, 8, 21.6, 1.4, 'a').l(5, 18.6, 18, 3.6, 'w', 0.8, true); P.l(12, 21.4, 19.4, 13, 'b', 2.2).t(17.6, 12.6, 20.6, 15.4, 22.4, 10, 'b'); }, { a: '#78c8f4', b: '#a8e4fc' }, fxGlint([[2, 3], [5, 6], [14, 5]], '#8cdcff', true)],
    dujie: [(P) => { P.l(4.4, 19.6, 19.6, 4.4, 'a', 1.9).l(6, 18, 19, 5, 'e', 0.7, true).t(18, 4.4, 19.8, 6.2, 22.4, 1.6, 'e'); P.e(5, 19, 2.8, 2.8, 'a').e(5, 19, 1.2, 1.2, '.'); path(P, [[5, 19], [9, 21.4], [12, 16], [10, 11.6], [15.4, 12.6], [15, 7.4]], 'G', 1.1); leaf(P, 11, 18.6, 16.4, 20.6, 1.6, 'g'); leaf(P, 10, 11.6, 5.4, 9.4, 1.6, 'g'); leaf(P, 15.4, 12.4, 20.6, 13.4, 1.6, 'g'); }, { a: '#f0b83c' }, fxGlint([[14, 1], [10, 3]], '#e0ffb8', true)],
    // ---------- 燈、鏡 ----------
    zhudeng: [lamp({ x: (P) => { P.l(9, 6.4, 9, 16.4, 'b', 0.7, true).l(15, 6.4, 15, 16.4, 'b', 0.7, true).l(6.4, 11.4, 17.6, 11.4, 'b', 0.6, true); } }), { a: '#f4dca8', b: '#a88448', d: '#7c5c30' }],
    youzhi: [(P) => { P.l(4, 3.4, 15, 3.4, 'n', 1.5).l(14.4, 3.4, 14.4, 6.4, 'n', 1); P.t(7, 18.4, 21.4, 18.4, 14.4, 4.6, 'a').r(7, 17.4, 14.6, 2, 'b'); P.t(11.4, 16, 17.4, 16, 14.4, 7.8, 'h', true).t(13, 16, 15.8, 16, 14.4, 11.4, 'w', true).l(14.4, 6.6, 10.6, 17.4, 'b', 0.7, true).l(14.4, 6.6, 18.2, 17.4, 'b', 0.7, true); P.e(4.6, 12, 1.9, 1.9, 'h').t(3.2, 11.4, 6, 11.4, 5.2, 7.6, 'h').e(5, 19.6, 1.3, 1.5, 'h'); }, { a: '#3c5c50', b: '#241c30', n: '#3c2c44', h: '#6cf0a8' }],
    changming: [(P) => { P.t(8.4, 13.4, 15.6, 13.4, 12.4, 2.4, 'f').t(10, 13.4, 14, 13.4, 12, 6.4, 'e', true); P.e(12, 14.6, 8, 3, 'a').t(4.4, 15, 19.6, 15, 12, 20.4, 'a').r(8, 19.6, 8, 2.2, 'b').l(5, 14.4, 19, 14.4, 'y', 1, true); }, { a: '#b4542c', b: '#c89840' }, fxGlint([[7, 1]], '#fff8c0')],
    yinhun: [lamp({ t: 'v', x: (P) => { P.e(12, 11.4, 3.6, 3.8, 'c', true).e(12, 12, 1.8, 2.2, 'e', true); P.d(9.4, 9.4, 'k', 1.3, 1.3).d(13.4, 9.4, 'k', 1.3, 1.3); P.e(20.4, 5.4, 1.6, 1.9, 'c').e(3.6, 16.4, 1.4, 1.7, 'c'); } }), { a: '#2c6474', b: '#28243c', d: '#28243c' }, fxGlint([[14, 2], [2, 10]], '#a8ffe8', true)],
    wannian: [lamp({ w: 6.6, t: 'c', x: (P) => { P.e(12, 11.8, 2.2, 2.4, 'w', true); path(P, [[5, 19.4], [3.4, 13], [6, 7.6], [10, 9.6], [14, 12.6], [18, 10], [20.4, 5.4]], 'y', 1.9); P.e(20.4, 4.6, 2.2, 1.9, 'y').d(20, 3.8, 'r', 1.2, 1.2); P.e(20.6, 17.6, 1.5, 1.5, 'c').e(3.4, 6.4, 1.2, 1.2, 'c'); } }), { a: '#3c94dc', b: '#1c4888', d: '#f4c848', e: '#b4f4ff' }, fxGlint([[1, 3], [7, 7]], '#d8fcff', true)],
    tongjing: [disc({ x: (P) => { P.d(18, 4, '.', 2.6, 2.4); P.e(12.2, 10.4, 2.8, 3.4, 'W', true).t(9.6, 11, 14.8, 11, 10.6, 16, 'W', true).d(10.6, 9, 'k', 1.5, 1.7).d(13, 9, 'k', 1.5, 1.7); } }), { a: '#48385c', b: '#8c6c44', d: '#5c4430' }],
    linghua: [(P) => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P.e(12 + Math.cos(a) * 6.6, 11 + Math.sin(a) * 6.6, 2.9, 2.9, 'b'); } P.e(12, 11, 6.4, 6.4, 'a').l(8.8, 12.8, 13.4, 7.4, 'w', 1.5, true); P.l(12, 20, 12, 23, 'p', 1.8); }, { a: '#d0e0ec', b: '#c89cb4' }],
    zhaoyao: [(P) => { const O = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; O.push([12 + Math.cos(a) * 9.8, 11.6 + Math.sin(a) * 9.8]); } poly(P, O, 'b'); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P.l(12 + Math.cos(a - 0.2) * 7.7, 11.6 + Math.sin(a - 0.2) * 7.7, 12 + Math.cos(a + 0.2) * 7.7, 11.6 + Math.sin(a + 0.2) * 7.7, i % 2 ? 'k' : 'r', 1.1, true); } P.e(12, 11.6, 5, 5, 'a', true).l(9.6, 13.4, 13.4, 8.8, 'w', 1.4, true); }, { a: '#a8dcec', b: '#e4b448' }],
    shuiyue: [disc({ x: (P) => { P.e(12.6, 8.8, 3.2, 3.2, 'e', true); P.l(7.4, 13.4, 16.6, 13.4, 'c', 0.9, true).l(9, 15.2, 15, 15.2, 'c', 0.9, true); } }), { a: '#2c5ca0', b: '#c4d4e8', d: '#8ca4c8' }, fxGlint([[14, 2]], '#eaf6ff')],
    kunlun: [(P) => {   // 骨頭做的鏡框，鏡子裡有一隻眼睛看著你
      P.l(12, 17.4, 12, 22.6, 'M', 2.8); P.t(4.4, 6, 8.4, 3, 2, 0.6, 'b').t(19.6, 6, 15.6, 3, 22, 0.6, 'b');
      P.e(12, 10.8, 9, 8.6, 'b').e(12, 10.8, 6.6, 6.2, 'a', true);
      P.t(6.6, 10.8, 17.4, 10.8, 12, 6.8, 'p', true).t(6.6, 10.8, 17.4, 10.8, 12, 14.8, 'p', true).e(12, 10.8, 2.3, 2.5, 'r', true).l(12, 9.4, 12, 12.2, 'k', 1.1, true);
      for (const [x, y] of [[4.4, 15], [19.6, 15], [12, 2.6]]) P.d(x - 0.8, y - 0.8, 'r', 1.6, 1.6);
    }, { a: '#2c1840', b: '#b8a8b4', p: '#f0dce8' }, fxGlint([[1, 7], [14, 7], [8, 14]], '#e09cff', true)],
  });

  // ---------- 防具：短甲、道袍、披風、重鎧 ----------
  const vest = (P, trim = 'b') => { P.r(6, 5.4, 12, 13.4, 'a').t(6, 5.4, 2.4, 8.6, 6, 12, 'a').t(18, 5.4, 21.6, 8.6, 18, 12, 'a').e(12, 5.4, 3.2, 1.8, '.').r(5.4, 17.2, 13.2, 2.8, trim); return P; };
  const robe = (P, trim = 'b') => { poly(P, [[7.4, 4.4], [16.6, 4.4], [21.6, 11.4], [18.4, 13.4], [16.6, 10.4], [18.4, 20.6], [5.6, 20.6], [7.4, 10.4], [5.6, 13.4], [2.4, 11.4]], 'a'); P.l(9.4, 4.8, 13.6, 12.6, trim, 1.4, true).l(14.6, 4.8, 12, 9.6, trim, 1.3, true).r(6.6, 13, 10.8, 2.2, trim, true); return P; };
  // 披風：領口在上，下擺散開
  const cape = (P, trim = 'b') => { poly(P, [[8, 4], [16, 4], [19.4, 10], [21.6, 20.6], [15.6, 18.8], [12, 21.4], [8.4, 18.8], [2.4, 20.6], [4.6, 10]], 'a'); P.r(7.6, 3, 8.8, 2.8, trim).l(9.4, 8, 7.4, 18, 'd', 1, true).l(14.6, 8, 16.6, 18, 'd', 1, true).l(12, 7, 12, 20, 'd', 1, true); return P; };
  Object.assign(ARMOR, {
    jinzhuang: [(P) => { vest(P); P.l(9, 6, 14.6, 16.6, 'b', 1.3, true); P.r(6.4, 13.4, 11.2, 2, 'd', true).l(15, 15, 16.6, 19.6, 'd', 1.5); }, { a: '#8c96a4', b: '#5c6472', d: '#a83c30' }],
    tengjia: [(P) => { vest(P); for (const y of [7.6, 10.4, 13.2, 16]) for (let x = 6.8; x < 17; x += 2.8) P.l(x, y, x + 1.7, y + 1.4, 'b', 0.9, true); }, { a: '#c09a58', b: '#7c5c2c' }],
    mianpao: [(P) => { robe(P); P.r(13.4, 16.4, 3.4, 3, 'b', true).d(8, 17, 'b', 1.8, 1.8); }, { a: '#b8bcb8', b: '#6c7888' }],
    yexing: [(P) => { cape(P); P.e(12, 5, 4, 3.4, 'a').e(12, 5.8, 2.3, 2, 'k', true); }, { a: '#343448', b: '#4c4c68', d: '#1c1c28' }],
    baicao: [(P) => { robe(P); leaf(P, 7.4, 19, 9.6, 15.8, 1.2, 'e', true); leaf(P, 14, 19.4, 16.4, 16.2, 1.2, 'e', true); P.e(19, 14.8, 2.2, 2.4, 'n').r(18.2, 11.6, 1.7, 2, 'n'); }, { a: '#5c9c58', b: '#d8c080' }],
    chitong: [(P) => { vest(P); P.e(4.4, 8, 3, 2.8, 'b').e(19.6, 8, 3, 2.8, 'b').e(12, 11, 3.6, 3.4, 'y', true).e(12, 11, 1.8, 1.7, 'r', true); P.l(7, 15.4, 17, 15.4, 'b', 1.1, true); }, { a: '#c85c34', b: '#84301c' }],
    yunbao: [(P) => { vest(P); for (const [x, y] of [[7.6, 8.6], [11.4, 9.4], [15.6, 8.4], [9, 12.4], [13.6, 12.6], [7.8, 15.4], [16, 15]]) P.e(x, y, 1.3, 1.1, 'k', true); P.r(8.2, 4, 7.6, 2.2, 'w'); }, { a: '#d8a858', b: '#7c5028' }],
    yayu: [(P) => { cape(P); for (const [x, y] of [[7, 12], [10.6, 11], [14.4, 11], [17.4, 12], [6, 16.4], [9.8, 15.4], [14.6, 15.4], [18.4, 16.4]]) leaf(P, x, y - 2, x, y + 2.4, 0.9, 'b', true); P.d(11.2, 3.4, 'r', 1.8, 1.8); }, { a: '#34363c', b: '#6c7078', d: '#1c1c20' }],
    huohuan: [(P) => { cape(P, 'y'); for (const x of [5.4, 9.6, 14.4, 18.8]) flameUp(P, x, 20, 0.8); }, { a: '#c8402c', d: '#7c1c18' }, fxGlint([[13, 3]], '#ffe8a0')],
    leiwen: [(P) => { vest(P); P.e(4.4, 8, 3, 2.8, 'b').e(19.6, 8, 3, 2.8, 'b'); path(P, [[14, 6.6], [10, 11], [14, 12], [9.6, 17]], 'e', 1.5, true); }, { a: '#4c4c78', b: '#d8b040' }, fxGlint([[2, 2], [14, 6]], '#fffbc0', true)],
    suyue: [(P) => { robe(P); P.e(15, 17, 2.4, 2.4, 'e', true).e(14, 16.4, 2, 2, 'a', true); P.l(3.4, 11, 2, 18, 'b', 1.3).l(20.6, 11, 22, 18, 'b', 1.3); }, { a: '#e4e8f8', b: '#8c9cd8' }, fxGlint([[14, 2], [2, 4]], '#ffffff')],
    jiaoxiao: [(P) => { cape(P, 'y'); for (const [x, y] of [[8, 12], [15.6, 12], [11.8, 15.4], [6.6, 17], [17.2, 17]]) arc(P, x, y, 1.7, PI * 0.1, PI * 0.9, 'w', 0.9, true); P.d(11.2, 3.4, 'c', 1.8, 1.8); }, { a: '#4cb0c8', d: '#2c7898' }, fxGlint([[2, 3], [14, 3]], '#d8ffff', true)],
    jiuli: [(P) => { vest(P, 'y'); P.t(1.6, 8.4, 6.6, 8.4, 2.4, 2, 'b').t(17.4, 8.4, 22.4, 8.4, 21.6, 2, 'b'); P.e(12, 11.4, 3.4, 3, 'b', true).d(10, 10.4, 'r', 1.5, 1.5).d(12.8, 10.4, 'r', 1.5, 1.5).l(10.4, 13.4, 13.8, 13.4, 'r', 0.9, true).l(7, 7.6, 9.4, 15.4, 'k', 0.7, true); }, { a: '#5c3440', b: '#c8a478' }, fxGlint([[1, 1], [14, 1]], '#ffb0a0', true)],
    tianluo: [(P) => { vest(P, 'y'); path(P, [[6, 8], [12, 14], [18, 8]], 'w', 0.8, true); path(P, [[6, 12.6], [9, 15.6]], 'w', 0.8, true); path(P, [[18, 12.6], [15, 15.6]], 'w', 0.8, true); path(P, [[6, 15.6], [12, 9.6], [18, 15.6]], 'd', 0.8, true); P.e(12, 11.6, 1.7, 1.6, 'r', true); }, { a: '#94a0c0', d: '#5c688c' }, fxGlint([[2, 3], [13, 2]], '#fffbe0', true)],
  });

  // ---------- 飾品 ----------
  Object.assign(TRINK, {
    caoxie: [(P) => { P.e(8, 14.4, 3.6, 7, 'a').e(16.4, 12.4, 3.6, 7, 'a'); for (const [x, y] of [[8, 14.4], [16.4, 12.4]]) { for (const q of [-4, -1.4, 1.2, 3.8]) P.l(x - 2.6, y + q, x + 2.6, y + q, 'b', 0.8, true); P.l(x, y - 4.4, x - 2.6, y + 0.6, 'n', 1.1, true).l(x, y - 4.4, x + 2.6, y + 0.6, 'n', 1.1, true); } }, { a: '#dcc070', b: '#a88838' }],
    zhulou: [(P) => { arc(P, 12, 8.4, 6.4, -PI, 0, 'n', 1.6); poly(P, [[4.6, 8.4], [19.4, 8.4], [17, 21], [7, 21]], 'a'); for (const y of [11.4, 14.4, 17.4]) P.l(6, y, 18, y, 'b', 0.9, true); for (const x of [8.6, 12, 15.4]) P.l(x, 9, x, 20.4, 'b', 0.7, true); leaf(P, 8, 8.4, 5.4, 4.6, 1.3, 'g'); P.e(14.4, 7.4, 2, 1.8, 'r'); }, { a: '#cca058', b: '#8c6428' }],
    tongqian: [(P) => { P.l(12, 1.4, 12, 22.4, 'r', 1.3); for (const [x, y] of [[12, 5.6], [10.8, 11.4], [12.8, 17.2]]) P.e(x, y, 4.4, 3.3, 'a').r(x - 1.2, y - 1, 2.4, 2, '.'); P.l(12, 20, 9.6, 23, 'r', 1.2); }, { a: '#d8a038' }],
    luopan: [(P) => { P.e(12, 12, 9.2, 9.2, 'n').e(12, 12, 7.4, 7.4, 'a', true).e(12, 12, 4.6, 4.6, 'w', true); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P.d(12 + Math.cos(a) * 6 - 0.6, 12 + Math.sin(a) * 6 - 0.6, 'k', 1.2, 1.2); } P.l(12, 12, 15, 8.6, 'r', 1.4, true).l(12, 12, 9, 15.4, 'k', 1.2, true); }, { a: '#e0b050' }],
    shuinang: [(P) => { P.l(5, 4, 3, 13, 'n', 1.3).l(5, 4, 11, 4.4, 'n', 1.3); P.r(10.4, 2.6, 4, 4.4, 'n').e(12.4, 14, 7.4, 7.2, 'a').l(7, 17, 17, 18.6, 'b', 1, true).l(12.4, 7.4, 12.4, 12, 'b', 1, true).d(8.4, 10.4, 'S', 2.2, 2); }, { a: '#94582c', b: '#5c3418' }],
    niujiao: [(P) => { P.t(3.4, 14, 3.4, 22, 12, 19.4, 'a').t(3.4, 14, 12, 19.4, 13.4, 13.4, 'a').t(12, 19.4, 13.4, 13.4, 19.6, 9.4, 'a').t(13.4, 13.4, 19.6, 9.4, 18.4, 3, 'a'); P.l(18.6, 9, 19, 3, 'a', 2); P.l(3.4, 14, 3.4, 22, 'y', 2.2).l(12.4, 13.6, 12.6, 19, 'y', 1.6, true).l(18.6, 2.4, 20, 4, 'y', 1.8); P.l(5.6, 16.4, 11.4, 15.4, 'w', 0.9, true).d(7, 20.6, 'r', 1.6, 3); }, { a: '#c8b080' }],
    liulizhu: [(P) => { P.e(12, 12, 8, 8, 'a').t(5.4, 9, 12, 12, 7, 17.6, 'c', true).t(12, 12, 18.4, 9, 13, 4.6, 'p', true).t(12, 12, 18, 16, 11.4, 19.6, 'y', true).d(7.4, 6.6, 'w', 2.4, 2.4); }, { a: '#a890f0' }, fxGlint([[13, 2]], '#ffffff')],
    jiushu: [(P) => { poly(P, [[4, 5.4], [17, 3.4], [20, 18.4], [7, 20.6]], 'a'); P.l(6.6, 5.4, 9.4, 19.4, 'w', 1, true); poly(P, [[11, 6.6], [15.6, 6], [16.6, 11.4], [12, 12.2]], 'W', true); P.l(13.6, 7.4, 14.2, 11, 'k', 0.9, true); P.l(7, 20.6, 20, 18.4, 'W', 1.5); }, { a: '#4c6c94' }],
    xunbao: [(P) => { poly(P, [[3, 5.4], [18, 3.4], [21, 9], [18.6, 12], [21, 19], [5, 20.6]], 'a'); path(P, [[6.6, 16.4], [9, 12.4], [12, 14], [14.6, 9.4]], 'n', 1, true); P.l(13.4, 6.6, 17, 10, 'r', 1.4, true).l(17, 6.6, 13.4, 10, 'r', 1.4, true); P.t(7, 9.6, 10.4, 9.6, 8.6, 6.6, 'G', true); }, { a: '#e4cc90' }],
    jinchan: [(P) => { P.e(12, 14, 7.6, 5.4, 'a').e(12, 9, 5.4, 4, 'a').e(8.4, 6, 2, 2, 'a').e(15.6, 6, 2, 2, 'a').d(7.8, 5.4, 'r', 1.4, 1.4).d(15, 5.4, 'r', 1.4, 1.4); P.e(4.8, 18.6, 3, 1.8, 'b').e(19.2, 18.6, 3, 1.8, 'b'); P.e(12, 12.4, 2.5, 2.3, 'e').d(11.4, 11.8, 'k', 1.3, 1.3); for (const x of [8, 12, 16]) P.d(x - 0.6, 16.4, 'b', 1.3, 1.3); }, { a: '#e8b030', b: '#b07818' }, fxGlint([[13, 2]], '#fffbd0')],
    sinan: [(P) => { P.r(3, 12, 18, 9, 'b').r(5, 13.6, 14, 5.8, 'U', true).e(12, 16.4, 3.4, 2.2, 'm', true); P.e(9.6, 11, 5, 3.4, 'a').l(13, 9.6, 21, 4.4, 'a', 2.2).e(9.6, 10.6, 2.8, 1.6, 'w', true); }, { a: '#78d8a8', b: '#c89840' }, fxGlint([[14, 1], [2, 5]], '#e0ffe8', true)],
    yaonang: [(P) => { P.l(12, 1.8, 12, 6, 'r', 1.4).r(8.4, 5.4, 7.2, 2.4, 'y'); P.e(12, 14, 7, 6.6, 'a').l(8.6, 14.6, 12, 11, 'g', 1.2, true).l(12, 11, 15.4, 14.6, 'g', 1.2, true); P.e(12, 14.6, 1.9, 1.9, 'p', true).d(11.4, 14, 'y', 1.2, 1.2); P.l(9, 20, 8, 23, 'r', 1.1).l(15, 20, 16, 23, 'r', 1.1); }, { a: '#7c5ca8' }],
    quanshao: [(P) => { P.l(4, 3.4, 7.4, 9, 'r', 1.2).l(9.4, 3, 7.4, 9, 'r', 1.2); P.l(7, 10, 17.4, 14.6, 'a', 4.4).e(17.6, 15.4, 4, 3.8, 'a').e(17.6, 15.4, 1.7, 1.6, 'k', true).d(11, 10.4, 'k', 2, 1.4).l(6.6, 8.4, 14, 11.6, 'w', 0.7, true); }, { a: '#d8ccb0' }],
    yuanyang: [(P) => { P.l(12, 1.4, 12, 6, 'r', 1.4); P.e(12, 13, 8, 7.4, 'a').r(12.4, 5, 9, 17, '.'); path(P, [[12, 5.4], [11, 9], [12.8, 12.4], [10.8, 16], [12.2, 20.4]], 'b', 1.1); P.e(8.4, 11.4, 2.2, 1.9, 'w', true).d(7.4, 10.6, 'r', 1.2, 1.2).l(6, 15, 10, 16, 'w', 0.9, true); }, { a: '#58b090', b: '#286050' }],
    longlin: [(P) => { P.l(12, 1.2, 12, 4.4, 'y', 1.4); poly(P, [[12, 3.4], [19.6, 8], [18.6, 15.4], [12, 22.4], [5.4, 15.4], [4.4, 8]], 'a'); poly(P, [[12, 6.4], [16.6, 9.4], [15.8, 14.4], [12, 19], [8.2, 14.4], [7.4, 9.4]], 'b', true); P.l(12, 6.6, 12, 18.4, 'y', 1, true).d(7, 7.4, 'w', 1.8, 1.8); }, { a: '#2c7c68', b: '#58c098' }, fxGlint([[13, 2]], '#d0ffe8')],
    zhanqi: [(P) => { P.l(3.6, 3.6, 20.4, 3.6, 'n', 2); P.r(8.4, 3, 7.2, 5, 'a').e(12, 9.6, 3, 2.2, 'y'); for (const x of [8, 10.6, 13.2, 15.8]) P.l(12 + (x - 12) * 0.5, 11, x, 21.4, 'a', 1.5); for (const [x, y] of [[9, 15.4], [12, 17], [15, 15.4]]) P.d(x - 0.7, y - 0.7, 'y', 1.5, 1.5); }, { a: '#b02c28' }],
    guanxing: [(P) => { arc(P, 12, 6, 5, -PI, 0, 'y', 1.1); P.t(5.4, 12.6, 18.6, 12.6, 12, 22, 'a').t(5.4, 12.8, 18.6, 12.8, 12, 5.4, 'a'); for (const [x, y] of [[9, 11], [12, 9], [14.6, 12.4], [11.4, 15.4], [13, 18]]) P.d(x - 0.6, y - 0.6, 'e', 1.3, 1.3); P.l(9, 11, 12, 9, 'c', 0.6, true).l(12, 9, 14.6, 12.4, 'c', 0.6, true).l(14.6, 12.4, 11.4, 15.4, 'c', 0.6, true); }, { a: '#2c3478' }, fxGlint([[2, 3], [13, 13]], '#fff8c0')],
    xuanyuan: [(P) => { P.e(12, 14, 8, 7.4, 'a').e(12, 14.4, 4.8, 4.6, '.'); P.r(8, 3, 8, 6, 'y').r(9.8, 4.6, 4.4, 3, 'r', true); P.l(5.6, 16.4, 7.4, 19, 'w', 1, true); }, { a: '#c08838' }, fxGlint([[8, 1], [13, 5]], '#fff4b0', true)],
    kunlunyu: [(P) => { P.l(12, 1.2, 12, 5, 'r', 1.4); poly(P, [[12, 4], [18.6, 7.4], [19.6, 14], [14.4, 20.6], [8, 20], [4.4, 13], [6.6, 6.6]], 'a'); P.e(12.4, 13, 3.8, 3.8, 'f', true).e(12.4, 13, 1.9, 1.9, 'e', true).d(7.4, 7.6, 'w', 2, 2); }, { a: '#e0f4e8' }, fxGlint([[2, 3], [14, 3]], '#fff0c8', true)],
  });
})();
