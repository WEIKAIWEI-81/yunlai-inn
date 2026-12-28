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
    帥: '2087884bf4a97a94297a94a94a97ab408', 石: '7ff0200200200400fe1826820820820fe', 場: '27e24227e74227f2202ff225249791026', 房: '0203fe2023fe2202ff22023e24248250c',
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

// ===== [v212nail] 另外五根鎮脈釘（陰墓、青丘、劍心、摘星、瑤池）的造型，和打倒頭目以後把它壓回去的畫面 =====
// 用途：2026-12-26 作者要求「鎮脈釘的其餘場景也都加上對應的鎮脈釘壓回劇情，並設計更符合該場景的鎮脈釘」
// - 做法跟熔岩深淵的「地火」一樣：鏡頭轉到同一層的另一頭，才看得到歪著、冒青氣的石柱（鏡頭在 art-08 的 Nail212，台詞在 story-07 的 SAGA212）
// - 跟著台詞演四件事：撥開遮住字的東西（wipe）、大家走過去（push）、一寸一寸壓回去（sink）、那個地方起了什麼變化（after）
// - 每根釘子分三張圖：shaft 柱身（連同平常埋在地裡的那一截，歪著的時候一列一列錯開）、base 石座、cover 遮住字的東西
//   陰墓 將軍墳堂 g6：古墓的神道柱，頂上蹲著辟邪，銅綠箍、鐵鍊、黃符；字被青苔蓋住；壓回去以後兩盆綠火變小
//   青丘 青丘祭壇 f5：九條狐尾捧著月亮，朱紅碑心；字被褪色的紅繩纏住；神木的樹根抱著柱腳；燈籠晃一下
//   劍心 劍心崖 j3：一把倒插的石劍，滿身劍痕；字被雪蓋住；往崖外歪，大家拉著鐵鍊把它拉回來；古劍一把一把亮起來
//   摘星 摘星台 x3：深藍石頭嵌金線，頂上一架小渾天儀，柱身嵌北斗七星，壓下去時一顆一顆亮；字被石粉蓋住；銀河流得慢一點
//   瑤池 雲頂瑤池 w3：白玉華表，蓮苞含珠、兩片雲板、蛟龍盤柱；字被水草纏住；先是水退露出池底，壓回去以後水漲滿，映出宮闕
(function () {
  if (typeof Nail212 === 'undefined') return;
  const P = () => window.BG43, R0 = Math.round, CX = 241, FOOT = 150, DEEP = 22;
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const mix = (a, b, k) => P().mix(a, b, Math.max(0, Math.min(1, k)));
  const tone = (pal, v, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v + 0.25 + (BY[y & 3][x & 3] + 0.5) / 32)))];
  const flat = (pal, v) => pal[Math.max(0, Math.min(pal.length - 1, Math.round(v)))];
  const paper = (fn) => { const c = PX.canvas(320, 180); fn(c.getContext('2d')); return c; };
  const line = (x0, y0, x1, y1, fn) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) fn(R0(x0 + (x1 - x0) * i / n), R0(y0 + (y1 - y0) * i / n), i); };
  // 用字元排出來的小圖：數字是 pal 的第幾階，其他字母查 more
  const stamp = (g, rows, x0, y0, pal, more = {}) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const k = r[i]; if (k === '.' || k === ' ') continue; const c = more[k] || pal[+k]; if (c) dot(g, x0 + i, y0 + j, c); } });

  // 同上，外面先描一圈深色的邊
  const stampEdge = (g, rows, x0, y0, pal, more, edge) => { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { rr(g, x0 + i - 1, y0 + j, 3, 1, edge); rr(g, x0 + i, y0 + j - 1, 1, 3, edge); } }); stamp(g, rows, x0, y0, pal, more); };

  // ---------- 十個小篆 ----------
  const GLYPH = {
    yin: ['#####.......##......', '##..##.....####.....', '##..##....##..##....', '#####....##....##...', '##..##..##......##..', '##..##.##..###...##.', '#####.......###.....', '##..##..##########..', '##..##..........##..', '#####..........##...', '##............##....', '##......##########..', '##......##########..', '##..................', '##.....############.', '##.....############.', '##.........##.......', '##........##...##...', '##.......##.....##..', '##.......#########..'],
    mu: ['.##.##.##..##.##.##.', '.##.##.##..##.##.##.', '..######....######..', '....##........##....', '...##############...', '...##..........##...', '...##############...', '...##..........##...', '...##############...', '.........##.........', '.##################.', '.......##..##.......', '.....###....###.....', '.#####..####..#####.', '.##......##......##.', '.........##.........', '....############....', '.........##.........', '.........##.........', '.##################.'],
    qing: ['.........##.........', '...##....##....##...', '...##....##....##...', '...##############...', '.........##.........', '.........##.........', '..################..', '.........##.........', '.........##.........', '.##################.', '....................', '...##############...', '...##..........##...', '...##..######..##...', '...##..........##...', '...##..######..##...', '...##..........##...', '..##...........##...', '.###..........###...'],
    qiu: ['.............####...', '........#######.....', '....######..........', '....##..............', '....##..............', '....##..............', '....##..............', '....##############..', '....##############..', '....##.......##.....', '....##.......##.....', '....##.......##.....', '....##.......##.....', '....##.......##.....', '....##.......##.....', '....##.......##.....', '.##################.', '.##################.'],
    jian: ['.....##..........##.', '....####.........##.', '...##..##....##..##.', '..##....##...##..##.', '.##......##..##..##.', '##.######.#..##..##.', '.............##..##.', '#####.#####..##..##.', '##.##.##.##..##..##.', '##.##.##.##..##..##.', '#####.#####..##..##.', '..##....##...##..##.', '..##....##...##..##.', '..##....##.......##.', '.####..####......##.', '##.##.##..##.....##.', '##..#.##..##.##..##.', '#...###....#..####..'],
    xin: ['........##..........', '........###.........', '.........###........', '....##....##........', '....##.........##...', '....##.........###..', '.##.##..........##..', '.##.##..........###.', '.##.##...........##.', '.##.##..............', '##..##..........##..', '##..##..........##..', '##..###.........##..', '.....###.......###..', '......###########...', '.......#########....'],
    zhai: ['...##........##.....', '...##........##.....', '...##..############.', '######...##....##...', '######....##..##....', '...##..############.', '...##..##........##.', '...##..##...##...##.', '...###.##.######.##.', '.####..##...##...##.', '###.#..##...##...##.', '...##..##.######.##.', '...##..##.##..##.##.', '...##..##.##..##.##.', '...##..##.######.##.', '...##..##........##.', '...##..##........##.', '.####..##......####.'],
    xing: ['....############....', '....##........##....', '....##........##....', '....############....', '....##........##....', '....##........##....', '....############....', '....................', '...##....##.........', '...##....##.........', '..################..', '..##.....##.........', '.##......##.........', '...##############...', '.........##.........', '.........##.........', '.........##.........', '.##################.'],
    yao: ['........##########..', '######..##..##..##..', '######..##..##..##..', '..##...##...##..##..', '..##................', '..##.....##.........', '..##....###########.', '######..##...##.....', '######.......##.....', '..##...############.', '..##...############.', '..##.........##.....', '..##.....##..##..##.', '..##.....##..##..##.', '..##.....##..##..##.', '######...##..##..##.', '######...##########.'],
    chi: ['...##.......##....##', '...##.......##....##', '##.##.##.##.##.##.##', '##.##.##.##.##.##.##', '.#.##.#..##.##.##.##', '...##....##.##.##.##', '...##....##.##.##.##', '...##....###.##.###.', '...##....#########..', '...##....##.#####...', '...##....##..##.....', '.#.##.#..##..##.....', '##.##.##.##..##.....', '##.##.##.##......##.', '...##....##......##.', '...##....##......##.', '...##....###....###.', '...##.....########..'],
  };
  // 把字刻進碑心：C = { hi, hi2 受光面上下兩色, lo, lo2 背光面, dark 刻痕暗邊, rim 刻痕亮邊, halo: [近, 遠], worn 磨掉的地方 }
  const cut = (g, rows, x0, y0, face, C, R) => {
    const [fx, fy, fw, fh] = face, on = (i, j) => !!rows[j] && rows[j][i] === '#';
    for (let j = -3; j < rows.length + 3; j++) for (let i = -3; i < 23; i++) {
      const x = x0 + i, y = y0 + j; if (x < fx || y < fy || x >= fx + fw || y >= fy + fh) continue;
      if (on(i, j)) {
        const f = j / rows.length, lit = on(i - 1, j) && on(i, j - 1) || !on(i + 1, j) && on(i - 1, j) || !on(i, j + 1) && on(i, j - 1);
        dot(g, x, y, R() < 0.05 ? C.worn : lit ? mix(C.hi, C.hi2, f) : mix(C.lo, C.lo2, f)); continue;
      }
      if (on(i + 1, j) || on(i, j + 1)) dot(g, x, y, C.dark);
      else if (on(i - 1, j) || on(i, j - 1)) dot(g, x, y, C.rim);
      else { let d = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (on(i + a, j + b)) d = Math.min(d, Math.hypot(a, b)); if (d < 4 && (4 - d) * 4 > BY[y & 3][x & 3]) dot(g, x, y, d < 2.3 ? C.halo[0] : C.halo[1]); }
    }
  };
  // 碑心：外框左上亮、右下暗，裡面往下凹
  const plate = (g, [fx, fy, fw, fh], pal, bg) => {
    rr(g, fx - 2, fy - 2, fw + 4, fh + 4, pal[0]);
    rr(g, fx - 1, fy - 1, fw + 2, fh + 2, pal[1]); rr(g, fx - 1, fy - 1, fw + 1, 1, pal[4]); rr(g, fx - 1, fy - 1, 1, fh + 1, pal[3]);
    rr(g, fx, fy, fw, fh, bg[1]); rr(g, fx, fy, fw, 2, bg[0]); rr(g, fx, fy, 1, fh, bg[0]); rr(g, fx + fw - 1, fy + 2, 1, fh - 2, bg[2]); rr(g, fx + 1, fy + fh - 1, fw - 1, 1, bg[2]);
    for (const [x, y, sx, sy] of [[fx, fy, 1, 1], [fx + fw - 1, fy, -1, 1], [fx, fy + fh - 1, 1, -1], [fx + fw - 1, fy + fh - 1, -1, -1]]) { dot(g, x, y, pal[3]); dot(g, x + sx, y, pal[2]); dot(g, x, y + sy, pal[2]); }
  };
  // 箍：左邊亮、右邊暗。kind：rivet 鉚釘、fret 回紋、wave 水波、key 刻度
  const BAND = { fret: ['####.', '#..#.', '#.##.', '#....'], wave: ['.##..', '#..#.', '#...#', '.....'], key: ['#.#.#', '#...#', '#...#', '#.#.#'] };
  const band = (g, y, h, w, pal, kind = 'rivet', cx = CX) => {
    const top = pal.length - 1;
    for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) {
      const u = i / (w - 1); let v = top * 0.52 + 1.4 * Math.exp(-Math.pow((u - 0.24) / 0.17, 2)) - Math.max(0, u - 0.5) * 2.4;
      if (k === 0) v += 0.9; else if (k === h - 1) v -= 1.5;
      else if (kind === 'rivet') v += i % 5 !== 2 ? -0.4 : k === (h >> 1) ? 1.6 : k === (h >> 1) + 1 ? -1.6 : -0.4;
      else v -= BAND[kind][(k - 1) % 4][i % 5] !== '#' ? 1.7 : 0;
      dot(g, cx - (w >> 1) + i, y + k, flat(pal, v));
    }
  };
  const slab = (g, y, w, v, pal, cx = CX) => { for (let i = 0; i < w; i++) dot(g, cx - (w >> 1) + i, y, tone(pal, v - i / w * 2.4, cx + i, y)); };
  // 蓮瓣：up 仰蓮、否則覆蓮（跟「地火」的石座同一種畫法）
  const petals = (g, y0, h, r0, r1, n, up, pal, cx = CX) => {
    for (let k = 0; k < h; k++) {
      const r = r0 + (r1 - r0) * k / (h - 1), tip = up ? k : h - 1 - k, ph = (x) => (Math.asin(Math.max(-1, Math.min(1, x / r))) / Math.PI + 0.5) * n;
      for (let i = -Math.floor(r); i <= Math.floor(r); i++) {
        const a = ph(i), c = a - Math.floor(a), seam = Math.floor(a) !== Math.floor(ph(i + 1)) || (tip === 0 && Math.abs(c - 0.5) > 0.26);
        dot(g, R0(cx - 0.5 + i), y0 + k, flat(pal, seam ? 0 : 3.6 - i / r * 1.7 + (tip === 0 ? 1.5 : tip === 1 && Math.abs(c - 0.5) > 0.2 ? 0.9 : 0) - (tip > 1 ? 0.8 : 0) - (c > 0.6 ? 0.6 : 0)));
      }
    }
  };
  // 一節一節的鐵鍊
  const chain = (g, x0, y0, x1, y1, pal) => line(x0, y0, x1, y1, (x, y, i) => { const m = i % 5, flatWay = Math.abs(x1 - x0) > Math.abs(y1 - y0); if (m < 2) dot(g, x, y, pal[1]); else { const [ax, ay] = flatWay ? [0, 1] : [1, 0]; dot(g, x - ax, y - ay, pal[3]); dot(g, x + ax, y + ay, pal[1]); dot(g, x, y, m === 3 ? pal[0] : pal[2]); } });
  // 石座往前落在地上的影子
  const shadow = (g, hw0, y0 = 160, a = 0.6) => { g.save(); try { g.globalAlpha = a; for (let y = y0; y < y0 + 14; y++) { const k = (y - y0) / 14, hw = hw0 + k * 6; for (let x = R0(CX - hw); x < CX + hw; x++) if ((1 - k) * 20 * Math.min(1, (hw - Math.abs(x - CX)) / 5) > BY[y & 3][x & 3]) dot(g, x, y, '#05040a'); } } finally { g.restore(); } };
  // 地上的陣紋：外圈一道、裡圈一段一段的；back 是後半圈
  const ring = (g, back, c, rx0 = 31, y = 159) => {
    for (const [rx, ry, n, on] of [[rx0, 6, 240, () => true], [rx0 - 4, 4.6, 200, (a) => a % 10 < 6]]) for (let a = 0; a < n; a++) {
      const th = a / n * Math.PI * 2, s = Math.sin(th); if ((s < 0) !== back || !on(a)) continue;
      dot(g, R0(CX - 0.5 + Math.cos(th) * rx), R0(y + s * ry), back ? (rx === rx0 ? c[1] : c[0]) : rx === rx0 ? (a % 30 < 4 ? c[3] : c[2]) : c[1]);
    }
  };
  // 遮住字的東西：照 paint 畫好以後，分成 12 格由上往下撥開（只有碑心那一塊會被撥掉，旁邊的留在柱身上）
  const wipeSet = (paint, [fx, fy, fw, fh]) => {
    const full = paper(paint), side = paper((g) => { g.drawImage(full, 0, 0); g.clearRect(fx, fy, fw, fh); }), N = 12;
    const d = full.getContext('2d').getImageData(fx, fy, fw, fh), list = [];
    for (let f = 0; f < N; f++) list.push(paper((g) => {
      const im = g.createImageData(fw, fh);
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const i = (y * fw + x) * 4; if (y / fh * 0.72 + P().vnoise(x * 0.3, y * 0.3, 7) * 0.28 < f / N) continue; for (let c = 0; c < 4; c++) im.data[i + c] = d.data[i + c]; }
      g.putImageData(im, fx, fy);
    }));
    return { side, list, N };
  };
  const NAILS = {}, made = {};
  // 每根釘子的圖只畫一次
  const layers = (k) => {
    if (made[k]) return made[k];
    const o = NAILS[k], w = o.cover ? wipeSet(o.cover, o.face) : null;
    return (made[k] = { back: paper(o.back), back2: o.back2 ? paper(o.back2) : null, shaft: paper((g) => { o.shaft(g); if (w) g.drawImage(w.side, 0, 0); }), base: paper(o.base), front: o.front ? paper(o.front) : null, wipe: w, seam: null });
  };
  // 一根釘子在這一刻的樣子：s 0 歪著～1 插好；tilt 每 100 格往旁邊偏幾格、lift 被頂起來幾格
  const show = (k, g, t, s) => {
    const o = NAILS[k], S = layers(k), prog = (name, dur) => (o[name] ? Nail212.prog(k + ':' + name, o[name], dur, t) : -1);
    const near = Nail212.T[k].reach, w = near == null || near >= 1 ? Math.max(0, prog('wipe', 1.3)) : 0, after = s >= 1 ? Math.max(0, prog('after', o.afterDur || 1.4)) : 0, q = { w, after, s }; lastAfter = after;
    g.drawImage(S.back, 0, 0);
    if (S.back2 && after > 0 && !o.fill) { g.save(); try { g.globalAlpha = after; g.drawImage(S.back2, 0, 0); } finally { g.restore(); } }
    if (o.live) o.live(g, t, q, 0);
    const e = s < 1 ? s * s * (3 - 2 * s) : 1, lift = R0(o.lift * (1 - e)), tilt = o.tilt * (1 - e), jig = s > 0 && s < 1 ? R0(Math.sin(t * 26) * 0.6) : 0, X = (y) => R0(tilt * (FOOT - y) / 100) + jig;
    const rows = (c) => { for (let y = Math.max(0, o.top - lift); y < FOOT; y++) g.drawImage(c, 180, y + lift, 120, 1, 180 + X(y), y, 120, 1); };
    rows(S.shaft);
    if (S.wipe && w < 1) rows(S.wipe.list[Math.min(S.wipe.N - 1, Math.floor(w * S.wipe.N))]);
    if (o.lit) o.lit(g, t, q, X, lift);
    // 碑心的字一明一暗；插好以後亮一點
    { const [fx, fy, fw, fh] = o.face, a = (0.1 + 0.1 * Math.sin(t * 2.2)) * (0.4 + 0.6 * w) + (s >= 1 ? 0.06 : 0);
      if (w >= 1) { g.save(); try { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, a); for (let y = fy - lift; y < fy + fh - lift; y++) if (y < FOOT) g.drawImage(S.shaft, fx, y + lift, fw, 1, fx + X(y), y, fw, 1); } finally { g.restore(); } }
      if (w > 0 && w < 1) for (let i = 0; i < 12; i++) {   // 撥下來的碎屑
        const ph = (w * 2.4 + i * 0.37) % 1, y = fy - lift + w * fh * 0.9 + ph * 26; if (y > FOOT + 6) continue;
        g.save(); g.globalAlpha = 1 - ph * 0.7; dot(g, R0(fx + (i * 7 + 3) % fw + X(y) + Math.sin(ph * 6 + i) * 2), R0(y), o.bits[i % o.bits.length]); g.restore();
      } }
    g.drawImage(S.base, 0, 0);
    // 柱腳的縫冒出來的淡青色的氣（六根都是同一條仙脈，顏色一樣）
    if (s < 1) {
      const a = 1 - s; g.save();
      try {
        g.globalAlpha = 0.7 * a; rr(g, CX - 14, FOOT, 28, 1, '#8ff0e0');
        for (let i = 0; i < 11; i++) { const ph = (t * 0.55 + i / 11) % 1, x = CX - 14 + ((i * 9) % 28) + R0(Math.sin(t * 2 + i) * 2), y = FOOT - R0(ph * (30 + (i % 3) * 8)); g.globalAlpha = (1 - ph) * 0.65 * a; rr(g, x, y, 1, 2, '#a8fff0'); }
      } finally { g.restore(); }
    }
    if (S.front) g.drawImage(S.front, 0, 0);
    if (o.live) o.live(g, t, q, 1);
    // 插到底那一下，柱腳兩邊揚起來的灰
    if (s >= 1) { const d = prog('sink', (o.dur || 1.8) + 0.9), u = d < 0 ? 1 : (d * ((o.dur || 1.8) + 0.9) - (o.dur || 1.8)) / 0.9;
      if (u > 0 && u < 1) { g.save(); try { for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, r = 18 + u * (14 + (i * 7) % 26), y = 161 - Math.sin(u * Math.PI) * (3 + (i * 5) % 9); g.globalAlpha = (1 - u) * 0.8; rr(g, R0(CX + sd * r), R0(y), 2, 1, o.dust[i % o.dust.length]); } } finally { g.restore(); } } }
  };
  let lastAfter = 0;   // 正在演的這一根，那個地方變化到哪裡（綠火的光跟著變小）
  const nail = (id, o) => { NAILS[id] = o; Nail212.add(id, { boss: o.boss, look: o.look, sink: o.sink, dur: o.dur, push: o.wipe ? new RegExp(o.wipe.source + '|' + o.push.source) : o.push, wipe: o.wipe, after: o.after, to: o.to || 208, pull: o.pull, pullBy: o.pullBy || 0, haul: o.haul || 0, lamps: o.lamps || (() => []), thud: true, hold: true, far: (g, t, s) => show(id, g, t, s), seam: () => { const S = layers(id); return S.seam || (S.seam = PX.canvas(56, 180), o.seam(S.seam.getContext('2d')), S.seam); } }); };

  // ---------- 陰墓：將軍墳堂後面的神道柱 ----------
  const TOMB = ['#060a0a', '#0f1819', '#1b2a2a', '#2c4140', '#43605a', '#66867c', '#98b6a6'], VERD = ['#0a1a17', '#173a32', '#2c6352', '#4a9078', '#82c4a2', '#d0f0d8'], MOSS = ['#0e2014', '#1b3a20', '#2f5c2e', '#4c8240', '#7cae58'];
  const BIXIE = [   // 辟邪：蹲坐，回頭看著來人，背上收著翅膀
    '......66.6..............', '.....5445545............', '....544443445...55......', '...5444443345..5445.....', '..54G44433445.544332....', '.544444333345544332.....', '.533443332344543321..4..', '..6.6433332343332.1.543.', '....5443322333221...4.32', '...544433323322222....32', '...5443332222332222..32.', '...543.4322233443221.32.', '...443.443.2344332213.2.', '..5443.443..34332221332.', '..543.5443..3433222132..', '.5543.543..54333222121..', '.4443.4443.443333222211.', '.3222.3222.322222111110.'];
  const mossy = (g, x, y, k) => { const v = P().vnoise(x * 0.35, y * 0.3, 11) * 2.4 + P().hash(x, y, 4) * 1.2 + k; dot(g, x, y, flat(MOSS, v)); };
  // 一片青苔：越靠邊越稀，下緣垂下幾條
  const mossPatch = (g, cx, cy, rx, ry, seed) => {
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (P().vnoise(x * 0.4, y * 0.4, seed) - 0.5) * 0.9; if (d < 0.86) mossy(g, x, y, (cy - y) / ry * 0.7 + 0.5); }
    for (let i = 0; i < rx / 1.6; i++) { const x = R0(cx - rx * 0.7 + P().hash(i, seed, 1) * rx * 1.4), n = 2 + R0(P().hash(i, seed, 2) * 6); for (let k = 0; k < n; k++) dot(g, x, cy + R0(ry * 0.6) + k, MOSS[k > n - 2 ? 3 : 1]); }
  };
  const tombShaft = (g) => {
    const R = exRand('nail-yin'), face = NAILS.g6.face;
    // 瓜稜柱身：一條一條凹下去的稜，左前方受光
    for (let y = 50; y < FOOT + DEEP; y++) {
      const w = y < 58 ? 28 : 30, x0 = CX - (w >> 1), buried = y >= FOOT;
      for (let i = 0; i < w; i++) {
        const u = (i + 0.5) / w * 2 - 1, th = (Math.asin(u) / Math.PI + 0.5) * 10, fr = th - Math.floor(th);
        let v = 3.7 - Math.pow(Math.abs(u + 0.42), 1.5) * 2.2 + (fr < 0.16 ? -2 : fr < 0.36 ? -0.5 : fr > 0.8 ? 1.1 : 0.3) + (R() - 0.5) * 0.7 + (P().vnoise(i * 0.2, y * 0.11, 3) - 0.5) * 1.6;
        if (y < 62) v -= (62 - y) * 0.16; if (y > 104 && y < 116) v -= (116 - y) * 0.12; if (buried) v = v * 0.7 + (R() - 0.5);
        dot(g, x0 + i, y, tone(TOMB, v, x0 + i, y));
      }
      dot(g, x0, y, mix(TOMB[3], '#3cc878', 0.28 + 0.16 * Math.sin(y * 0.3)));   // 後面的綠火照出來的邊
      dot(g, x0 + w - 1, y, mix(TOMB[1], '#3cc878', 0.42 + 0.16 * Math.sin(y * 0.24 + 1)));
    }
    for (const [x, y, s] of [[232, 118, 'dddrddl'], [250, 128, 'ddlddrd'], [236, 138, 'ddrddd'], [246, 154, 'dlddrdd']]) { let a = x, b = y; for (const c of s) { if (c === 'r') a++; else if (c === 'l') a--; b++; dot(g, a, b, TOMB[0]); dot(g, a + 1, b, TOMB[5]); } }
    // 頂上：覆蓮托著一塊圓盤，辟邪蹲在上面
    petals(g, 46, 5, 14, 18, 7, false, TOMB);
    for (let i = 0; i < 40; i++) { dot(g, CX - 20 + i, 44, flat(TOMB, 6.2 - i * 0.07)); dot(g, CX - 20 + i, 45, flat(TOMB, 4 - i * 0.06)); dot(g, CX - 19 + Math.min(i, 37), 46, flat(TOMB, 2.4 - i * 0.05)); }
    rr(g, CX - 15, 51, 30, 1, TOMB[0]);
    stamp(g, BIXIE, CX - 13, 26, TOMB, { G: '#9cffc0' }); dot(g, CX - 10, 30, '#3cc878'); dot(g, CX - 9, 29, '#3cc878');
    // 石額：方方正正往前凸出來的一塊，四邊刻著小雲頭，碑心刻「陰墓」
    const [fx, fy, fw, fh] = face;
    for (let y = fy - 6; y < fy + fh + 5; y++) for (let x = fx - 5; x < fx + fw + 5; x++) { const l = x - (fx - 5), t = y - (fy - 6), r = fx + fw + 4 - x, b = fy + fh + 4 - y; let v = 3.8 - l * 0.04 + (R() - 0.5) * 0.7 + (P().vnoise(x * 0.2, y * 0.2, 6) - 0.5) * 1.2; if (!l || !t) v = 6; else if (!r || !b) v = 0.4; else if (r === 1 || b === 1) v = 1.6; dot(g, x, y, tone(TOMB, v, x, y)); }
    for (const [x, y] of [[fx - 4, fy - 5], [fx + fw, fy - 5], [fx - 4, fy + fh + 1], [fx + fw, fy + fh + 1]]) { dot(g, x, y, TOMB[1]); dot(g, x + 1, y, TOMB[1]); dot(g, x + 2, y + 1, TOMB[1]); dot(g, x, y + 2, TOMB[1]); dot(g, x + 1, y + 1, TOMB[6]); }
    for (let x = fx + 2; x < fx + fw - 2; x += 5) { rr(g, x, fy - 4, 3, 1, TOMB[1]); dot(g, x + 1, fy - 3, TOMB[1]); rr(g, x, fy + fh + 2, 3, 1, TOMB[1]); dot(g, x + 1, fy + fh + 1, TOMB[5]); }
    plate(g, face, VERD, ['#020605', '#07110f', '#1c3a30']);
    const C = { hi: '#e2ffe4', hi2: '#a4f4bc', lo: '#5cc488', lo2: '#2f9464', worn: '#2c6a4c', dark: '#010403', rim: '#1f6a48', halo: ['#0f3a28', '#0b241b'] };
    cut(g, GLYPH.yin, fx + 1, fy + 2, face, C, R); cut(g, GLYPH.mu, fx + 1, fy + 24, face, C, R);
    // 銅綠箍、交叉的鐵鍊、鎮著的黃符
    band(g, 109, 6, 34, VERD, 'fret'); band(g, 143, 5, 34, VERD, 'rivet');
    const IRON = ['#0a0c0e', '#23292c', '#4c5659', '#8c9a98'];
    chain(g, CX - 14, 116, CX + 13, 141, IRON); chain(g, CX + 13, 116, CX - 14, 141, IRON);
    for (let j = 0; j < 24; j++) { const x = CX - 5 + (j > 15 ? 1 : 0); rr(g, x + 1, 117 + j, 10, 1, TOMB[0]); rr(g, x, 116 + j, 10, 1, j % 7 === 6 ? '#c08c34' : '#e0b04c'); dot(g, x, 116 + j, '#f6d886'); dot(g, x + 9, 116 + j, '#a06c24'); }
    stamp(g, ['..######..', '....##....', '.########.', '.#..##..#.', '.#.####.#.', '...#..#...', '.######.#.', '......#.#.', '.####.#.#.', '.#..#.###.', '.#.##.....', '.#.######.', '.#......#.', '.######.#.', '....##....', '.########.', '....##....', '..#.##.#..', '.#..##..#.', '....##....'], CX - 5, 118, [], { '#': '#a4281c' });
    dot(g, CX - 5, 139, TOMB[1]); dot(g, CX - 4, 139, TOMB[1]); dot(g, CX + 5, 138, TOMB[1]); dot(g, CX + 5, 139, TOMB[1]);   // 符紙缺了角
    // 青苔（擦不掉的那些）
    mossPatch(g, CX + 12, 100, 4, 9, 3); mossPatch(g, CX - 13, 134, 4, 7, 5); mossPatch(g, CX + 9, 147, 6, 4, 8); mossPatch(g, CX - 9, 46, 6, 2, 9);
  };
  const tombBase = (g) => {
    shadow(g, 30, 163);
    ring(g, true, ['#0c2c20', '#17583c', '#3cc878', '#c8ffd8'], 33, 160);
    // 方座：上面一圈盤著兩條螭，頭在正面碰在一起，中間一顆珠子
    slab(g, 150, 40, 5.8, TOMB); slab(g, 151, 40, 2.4, TOMB);
    for (let y = 152; y < 159; y++) for (let i = 0; i < 42; i++) { const x = CX - 21 + i, u = i / 41 * 2 - 1, a = i * 0.62 + (y - 152) * 0.9, sc = Math.sin(a) + Math.cos((y - 152) * 1.8 - i * 0.3) * 0.4; dot(g, x, y, tone(TOMB, 2.9 - u * 1.5 + sc * 1.1 - (y === 152 ? 1.2 : 0) - (y === 158 ? 1 : 0), x, y)); }
    for (const s of [-1, 1]) stamp(g, s < 0 ? ['..55555..', '.5454445.', '544V44445', '4444444.6', '.3333336.', '..222222.'] : ['..44444..', '.4343334.', '3333V3334', '5.3333333', '.52222222', '.111111..'], s < 0 ? CX - 12 : CX + 3, 152, TOMB, { V: '#b8ffd0' });
    rr(g, CX - 2, 153, 4, 4, VERD[4]); dot(g, CX - 2, 153, VERD[3]); dot(g, CX + 1, 156, VERD[1]); dot(g, CX - 1, 153, '#f4fff4'); dot(g, CX + 1, 153, VERD[2]); dot(g, CX - 2, 156, VERD[2]);
    slab(g, 159, 48, 6, TOMB); for (let y = 160; y < 164; y++) slab(g, y, 48, 3 - (y - 160) * 0.5, TOMB); slab(g, 164, 48, 0, TOMB);
    for (let x = CX - 22; x < CX + 20; x += 6) { rr(g, x, 161, 4, 1, TOMB[1]); dot(g, x, 162, TOMB[1]); dot(g, x + 2, 162, TOMB[5]); }
    mossPatch(g, CX - 20, 160, 5, 3, 21); mossPatch(g, CX + 17, 162, 6, 3, 22);
    g.save(); try { g.globalAlpha = 0.5; rr(g, CX - 16, 149, 32, 1, '#020404'); g.globalAlpha = 0.25; rr(g, CX - 16, 148, 32, 1, '#020404'); } finally { g.restore(); }
    ring(g, false, ['#0c2c20', '#17583c', '#3cc878', '#c8ffd8'], 33, 160);
  };
  // 巨棺後面：最裡面那堵牆，一張青銅饕餮臉；棺材從背面看，銅箍一圈一圈；地上有拖過的痕跡
  const TAOTIE = ['....##..................##....', '..####..................####..', '.###......................###.', '.##...####..........####...##.', '.##..######........######..##.', '.########.##..##..##.########.', '..######..###.##.###..######..', '....##.....########.....##....', '..########..######..########..', '.###....###..####..###....###.', '.##.####.##..####..##.####.##.', '.##.#OO#.##..####..##.#OO#.##.', '.##.####.##.######.##.####.##.', '.###....###.######.###....###.', '..########.###..###.########..', '......###..##.##.##..###......', '...##......########......##...', '..####.##..........##.####....', '..##.######################...', '..##..##.##.##..##.##.##..##..', '...##..#..#..#..#..#..#..##...', '....###................###....'];
  const tombBack = (dim) => (g) => {
    const B = P(), R = exRand('nail-yin-bg');
    B.ditherGrad(g, 0, 140, ['#070405', '#120809', '#1c0e10', '#241214']);
    B.bricks(g, 0, 14, 320, 141, '#33201f', { bw: 26, bh: 13, seed: 16, tone: (x, y) => -Math.abs(x - 170) * 0.0011 - (y < 40 ? (40 - y) * 0.004 : 0) + 0.02 });
    rr(g, 0, 0, 320, 14, '#150a0a'); rr(g, 0, 12, 320, 2, '#5c4a26'); for (let x = 2; x < 320; x += 20) { rr(g, x, 4, 12, 8, '#331612'); rr(g, x, 4, 12, 1, '#54261c'); } B.dougong(g, 0, 320, 14, '#203430');
    // 牆上的青銅饕餮臉
    { const x0 = 112, y0 = 30; g.save(); g.globalAlpha = 0.55; for (let y = 24; y < 84; y++) for (let x = 104; x < 181; x++) { const d = Math.max(Math.abs(x - 142) / 38, Math.abs(y - 54) / 30); if (d < 1 && (1 - d) * 26 > BY[y & 3][x & 3]) dot(g, x, y, '#0c0607'); } g.restore();
      TAOTIE.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const x = x0 + i * 2, y = y0 + j * 2, up = !TAOTIE[j - 1] || TAOTIE[j - 1][i] === '.', dn = !TAOTIE[j + 1] || TAOTIE[j + 1][i] === '.', v = 2.2 - i * 0.03 + (R() - 0.5) * 0.8; if (r[i] === 'O') { rr(g, x, y, 2, 2, dim ? '#2c6352' : '#6cffa8'); continue; } rr(g, x + 1, y + 2, 2, 1, '#060304'); for (let a = 0; a < 2; a++) { dot(g, x + a, y, flat(VERD, v + (up ? 1.4 : 0))); dot(g, x + a, y + 1, flat(VERD, v - (dn ? 1.3 : 0.2))); } } }); }
    // 兩根殿柱、斷掉的旗桿、蜘蛛網
    B.column(g, 16, 18, 142, 16, '#5c1e1a', { dragon: '#8c6828', stone: '#544a42' }); B.column(g, 286, 18, 142, 16, '#5c1e1a', { dragon: '#8c6828', stone: '#544a42' });
    g.save(); g.globalAlpha = 0.3; for (const [x, y, s] of [[34, 20, 1], [284, 20, -1]]) for (let k = 0; k < 5; k++) { line(x, y, x + s * (8 + k * 6), y + 30 - k * 6, (a, b, i) => { if (i % 2) dot(g, a, b, '#b8b0a8'); }); if (k) line(x + s * (4 + k * 3), y + 15 - k * 3, x + s * (1 + k * 3), y + 18 - k * 3 + 4, (a, b) => dot(g, a, b, '#b8b0a8')); } g.restore();
    // 地面
    B.ditherGrad(g, 140, 180, ['#1a1413', '#14100f', '#0c0a09']); B.paving(g, 141, '#1e1816', { hz: 92, rowH: 16, tileW: 60, line: '#0a0706', hi: '#2c2420', seed: 12, moss: '#1e3420' });
    // 巨棺的背面：石臺、棺身、棺蓋、銅箍；尾端緊挨著石柱
    B.bricks(g, 66, 134, 212, 146, '#443a32', { bw: 16, bh: 6, seed: 5 }); rr(g, 64, 133, 150, 1, '#7a6a58'); rr(g, 66, 146, 146, 1, '#080505');
    for (let y = 92; y < 133; y++) for (let x = 76; x < 206; x++) {
      const lid = y < 105, a = lid ? 74 + (y < 95 ? (95 - y) : 0) : 78, b = lid ? 208 - (y < 95 ? (95 - y) : 0) : 204; if (x < a || x >= b) continue;
      let v = lid ? 3.5 - (y - 92) * 0.18 : 2.5 - (y - 105) * 0.045; v += (B.vnoise(x * 0.09, y * 0.22, 5) - 0.5) * 2 - (x - 140) * 0.006; if (y === 92) v = 5; if (y === 104 || y === 105) v = 0.3;
      if (!lid) { const q = (x - 78) % 21, r = y - 110; if (r >= 0 && r < 17 && q > 3 && q < 18) { if (q === 4 || q === 17 || r === 0 || r === 16) v -= 1.5; else if ((q === 7 || q === 14 || r === 4 || r === 12) && q > 6 && q < 15 && r > 3 && r < 13) v += 1.1; } }
      dot(g, x, y, tone(VERD, v, x, y));
    }
    for (const x of [82, 118, 156, 194]) { rr(g, x, 92, 6, 41, '#4a3414'); rr(g, x, 92, 5, 41, '#8c6a2e'); rr(g, x, 92, 1, 41, '#d0a452'); for (let y = 96; y < 132; y += 7) { rr(g, x + 2, y, 2, 2, '#e0bc6c'); dot(g, x + 3, y + 1, '#3a2810'); } }
    // 拖痕：石臺從左邊一路磨過來
    for (const [y, a, b] of [[149, 20, 188], [152, 8, 196], [156, 26, 176]]) for (let x = a; x < b; x++) if (B.hash(x >> 2, y, 5) > 0.24) { dot(g, x, y, '#3a302a'); dot(g, x, y + 1, '#0a0706'); }
    // 牆角堆著的陪葬
    BGX.chest(g, 40, 150, '#5a3a1c'); for (const [x, y, w] of [[272, 158, 9], [284, 163, 7], [58, 160, 6]]) { rr(g, x, y, w, 1, '#c8bca0'); dot(g, x - 1, y - 1, '#e4dcc4'); dot(g, x + w, y + 1, '#a09478'); rr(g, x, y + 1, w, 1, '#0a0706'); }
    // 兩盆綠火（畫火在 live）
    for (const x of [48, 296]) { B.ditherGlow(g, x, 122, dim ? 13 : 30, '#24c068', dim ? 0.2 : 0.42); const c = '#4c4034'; rr(g, x - 7, 141, 15, 4, B.shade(c, -0.5)); rr(g, x - 8, 140, 17, 2, c); rr(g, x - 8, 140, 9, 1, B.shade(c, 0.35)); rr(g, x - 5, 144, 11, 2, c); for (const d of [-6, 0, 5]) rr(g, x + d, 145, 2, 7, B.shade(c, -0.3)); rr(g, x - 1, 142, 3, 1, '#b08a3c'); }
  };
  nail('g6', { boss: 'zombieking', face: [230, 60, 22, 46], top: 22, lift: 18, tilt: -15,
    look: /往青銅巨棺的後面看去/, wipe: /把青苔一把一把抹掉/, push: /把它從棺材邊推開/, sink: /石柱離開棺材，一寸一寸沉回地裡/, after: /四周的綠火暗了下去/,
    shaft: tombShaft, base: tombBase, back: tombBack(false), back2: tombBack(true), bits: ['#2f5c2e', '#4c8240', '#1b3a20'], dust: ['#6a625a', '#46403a', '#8a8074'],
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.g6.face; for (let y = fy - 4; y < fy + fh + 5; y++) for (let x = fx - 4; x < fx + fw + 4; x++) { const inn = x >= fx && x < fx + fw && y >= fy && y < fy + fh, v = P().vnoise(x * 0.32, y * 0.28, 17); if (inn ? v < 0.93 : v > 0.62) mossy(g, x, y, 0.6 + (v - 0.5)); } for (let i = 0; i < 9; i++) { const x = fx + 1 + i * 2 + (i % 3), n = 3 + (i * 5) % 7; for (let k = 0; k < n; k++) dot(g, x, fy + fh + 3 + k, MOSS[k > n - 2 ? 4 : 2]); } },
    lamps: () => [48, 296].map((x) => ({ x, y: 132, c: '#40ff88', r: Math.round(18 - lastAfter * 11) })),
    live: (g, t, q, layer) => {
      if (layer) return;
      const k = 1 - q.after * 0.68, F = ['#0c6a3c', '#24c068', '#6cff9c', '#e4ffe8'];
      for (const [x, d] of [[48, 0], [296, 2]]) { const n = Math.floor(t * 9 + d) % 4; P().fire(g, x + [0, 1, 0, -1][n], 141, 12 * (0.55 + k * 0.45), (17 + [0, 2, 1, 3][n]) * k, F); if (k > 0.6) for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i * 0.33 + d) % 1; g.save(); g.globalAlpha = 1 - ph; dot(g, R0(x + Math.sin(ph * 7 + i * 2) * 4), R0(126 - ph * 26), '#9cffc0'); g.restore(); } }
    },
    seam: (g) => { for (let y = 0; y < 180; y++) for (let i = 0; i < 34; i++) { const u = i / 33, x = 11 + i; let c = P().mix('#4c1814', '#120606', Math.min(1, Math.abs(u - 0.3) * 1.5)); if (i < 1) c = '#2c7a50'; if (i > 32) c = '#1c5438'; dot(g, x, y, c); }
      for (let y = 0; y < 180; y++) { const a = Math.sin(y * 0.085), b = Math.cos(y * 0.085); if (b > -0.3) for (let k = -3; k < 4; k++) dot(g, R0(28 + a * 14) + k, y, k === -3 ? '#4a3410' : (y + k * 2) % 6 < 2 ? '#d0a040' : '#8a6424'); }
      for (const y of [18, 150]) { rr(g, 9, y, 38, 8, '#6a4c1c'); rr(g, 9, y, 38, 1, '#d8b05c'); rr(g, 9, y + 7, 38, 1, '#241806'); for (let x = 13; x < 46; x += 6) { rr(g, x, y + 3, 2, 2, '#e8c878'); } } } });

  // ---------- 青丘：神木樹根底下的狐柱 ----------
  const FOXS = ['#120c20', '#261c3c', '#42355f', '#66588b', '#9081b3', '#beb2d9', '#eee8fa'], GOLD = ['#38220c', '#6a451a', '#a37630', '#d6a548', '#f8da80', '#fff6cc'], ROPE = ['#30100f', '#702622', '#a84a3e', '#d2806a', '#eeb49c'];
  const FOXFACE = ['5.........4', '56.......54', '5r6.....5r4', '56655555544', '56bb555bb44', '.565b5b544.', '..5665544..', '...56k43...', '....534....'];
  const FOXSIT = [   // 石座兩邊的小石狐（臉朝左；右邊那一隻左右翻過來）
    '.5...5......', '.56.55......', '.5r5r54.....', '5665544.....', '6b55b43.....', '.655443.....', '..6k433...4.', '...55433.454', '..565443.545', '..5654433454', '..6554433354', '..65.5433343', '..65.5433332', '..65.443333.', '.565.544332.', '5555555433..'];
  // 纏在柱身上的一圈繩子：兩頭高、中間低，一股一股的
  const rope = (g, y, w, slope = 0, th = 3, cx = CX) => { for (let i = 0; i < w; i++) { const u = i / (w - 1) * 2 - 1, yy = R0(y + (1 - u * u) * 2 + slope * u); for (let k = 0; k < th; k++) dot(g, cx - (w >> 1) + i, yy + k, flat(ROPE, 2.5 - u * 0.9 + (k === 0 ? 0.9 : k === th - 1 ? -1.4 : 0) + ((i + k * 2) % 4 < 1 ? -1.3 : 0))); dot(g, cx - (w >> 1) + i, yy + th, FOXS[0]); } };
  const bell = (g, x, y) => { rr(g, x + 1, y - 2, 1, 2, ROPE[2]); rr(g, x, y, 3, 1, GOLD[4]); rr(g, x - 1, y + 1, 5, 2, GOLD[3]); dot(g, x - 1, y + 1, GOLD[5]); dot(g, x + 3, y + 2, GOLD[1]); rr(g, x, y + 3, 3, 1, GOLD[2]); dot(g, x + 1, y + 3, GOLD[0]); };
  const wish = (g, x, y, d = 0) => { rr(g, x + 3, y - 3, 1, 3, ROPE[2]); rr(g, x + 1, y - 1, 5, 1, '#e0b888'); rr(g, x, y, 7, 7, d ? '#a87a4c' : '#c89a68'); rr(g, x, y, 1, 7, '#ecca9c'); rr(g, x + 6, y + 1, 1, 6, '#6c4828'); rr(g, x, y + 7, 7, 1, '#3c2414'); rr(g, x + 2, y + 2, 3, 1, '#4a2c1c'); rr(g, x + 3, y + 2, 1, 4, '#4a2c1c'); dot(g, x + 1, y + 4, '#4a2c1c'); dot(g, x + 5, y + 4, '#4a2c1c'); };
  const foxShaft = (g) => {
    const R = exRand('nail-qiu'), face = NAILS.f5.face, B = P();
    // 六角柱：看得到三個面，左面受光
    for (let y = 56; y < FOOT + DEEP; y++) {
      const w = 30, x0 = CX - 15, buried = y >= FOOT;
      for (let i = 0; i < w; i++) {
        let v = i < 7 ? 5.2 - i * 0.06 : i < 23 ? 3.8 - (i - 7) * 0.05 : 1.7;
        if (i === 7) v = 5.9; if (i === 22) v = 1.1; if (i === 0) v -= 0.8;
        v += (R() - 0.5) * 0.5 + (B.vnoise(i * 0.22, y * 0.13, 4) - 0.5) * 1.3; if (y < 66) v -= (66 - y) * 0.18; if (y > 116 && y < 124) v -= (124 - y) * 0.16; if (buried) v = v * 0.72 + (R() - 0.5);
        dot(g, x0 + i, y, tone(FOXS, v, x0 + i, y));
      }
      dot(g, x0 + w - 1, y, mix(FOXS[2], '#78c4ff', 0.4 + 0.2 * Math.sin(y * 0.2)));
    }
    // 九條尾巴往上散開，外側的在後面
    B.ditherGlow(g, CX, 38, 24, '#9c8cff', 0.34);
    for (const k of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) {
      const pts = []; let x = CX - 0.5 + k * 0.8, y = 53, a = k * 0.27; const L = 27 - Math.abs(k) * 0.9;
      for (let i = 0; i <= L; i++) { const s = i / L; pts.push([x, y, 1.1 + 2.7 * Math.sin(Math.PI * Math.pow(s, 0.9) * 0.93), s]); a += k * 0.0105 * (1 + s * 1.6); x += Math.sin(a); y -= Math.cos(a); }
      for (const grow of [1, 0]) for (const [px, py, r, s] of pts) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy), rad = r + grow * 0.9; if (d > rad) continue; const X = R0(px + dx), Y = R0(py + dy);
        if (grow) { dot(g, X, Y, FOXS[0]); continue; }
        const lit = -(dx * 0.8 + dy * 0.5) / Math.max(1, r); dot(g, X, Y, s > 0.8 ? mix('#8cc8ff', '#f4fcff', (s - 0.8) * 4 + lit * 0.5) : tone(FOXS, 4 + lit * 1.8 - Math.abs(k) * 0.12 - (s < 0.3 ? 1 : 0), X, Y));
      }
    }
    // 月亮和狐臉
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y); if (d < 8.6) dot(g, CX + x, 45 + y, d > 7.4 ? GOLD[x + y < 0 ? 4 : 1] : tone(['#8c6c8c', '#c8a8a8', '#ecd8b4', '#fff4d0'], 2.6 - (x + y) * 0.12, x + 40, y + 40)); }
    stamp(g, FOXFACE, CX - 5, 41, FOXS, { r: '#d8402e', b: '#2a1438', k: '#1a0c1c' });
    // 柱頭
    petals(g, 53, 4, 13, 18, 7, true, FOXS); for (let i = 0; i < 38; i++) dot(g, CX - 19 + i, 57, i % 5 === 2 ? GOLD[i < 22 ? 5 : 2] : GOLD[i < 22 ? 3 : 1]); rr(g, CX - 16, 58, 32, 1, FOXS[0]);
    // 碑心「青丘」
    plate(g, face, GOLD, ['#2a0608', '#5c1214', '#8e2822']);
    const C = { hi: '#ffffff', hi2: '#d4f0ff', lo: '#8cccf4', lo2: '#5a98e0', worn: '#a06a86', dark: '#210306', rim: '#b04a40', halo: ['#7c2230', '#6a181c'] };
    cut(g, GLYPH.qing, face[0] + 1, face[1] + 3, face, C, R); cut(g, GLYPH.qiu, face[0] + 1, face[1] + 25, face, C, R);
    band(g, 112, 6, 34, GOLD, 'fret'); band(g, 143, 5, 34, GOLD, 'rivet');
    // 狐火浮雕
    for (const [cx, by, h] of [[CX, 140, 18], [CX - 11, 140, 11], [CX + 11, 140, 11]]) for (let j = 0; j < h; j++) { const s = j / h, hw = h * 0.3 * Math.sin(Math.PI * Math.pow(1 - s, 0.7)) * (1 - s * 0.35), sw = Math.sin(s * 4 + cx) * h * 0.1; for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) { const e = Math.abs(x) / (hw + 0.5); if (e > 1) continue; dot(g, R0(cx + x + sw), by - j, e > 0.72 ? FOXS[x < 0 ? 6 : 1] : e < 0.35 && s < 0.5 ? '#cdeaff' : mix('#5a78c8', '#a4d4ff', 1 - s)); } }
    // 褪色的紅繩、鈴鐺、祈願的木牌
    rope(g, 118, 34, -1.6); rope(g, 126, 34, 1.4); rope(g, 134, 34, -1);
    for (const [x, y, n] of [[CX - 17, 121, 13], [CX + 15, 128, 11], [CX - 3, 138, 7]]) for (let k = 0; k < n; k++) dot(g, x + (k > n - 4 ? (k % 2) : 0), y + k, ROPE[k % 3 ? 2 : 1]);
    wish(g, CX - 21, 131); wish(g, CX + 14, 122, 1); bell(g, CX + 5, 130); bell(g, CX - 9, 123);
  };
  const foxBase = (g) => {
    shadow(g, 28, 162);
    ring(g, true, ['#2a1a4a', '#5c4494', '#b890ff', '#f4e8ff'], 32, 159);
    slab(g, 150, 38, 6, FOXS); slab(g, 151, 38, 2.4, FOXS); petals(g, 152, 5, 19, 16, 7, true, FOXS); for (let i = 0; i < 34; i++) dot(g, CX - 17 + i, 157, GOLD[i < 4 ? 3 : i < 13 ? 4 : i < 22 ? 2 : 1]);
    slab(g, 158, 44, 6, FOXS); for (let y = 159; y < 163; y++) slab(g, y, 44, 3 - (y - 159) * 0.5, FOXS); slab(g, 163, 44, 0, FOXS);
    for (let x = CX - 19; x < CX + 18; x += 7) { rr(g, x, 160, 4, 1, FOXS[1]); dot(g, x + 1, 161, FOXS[5]); }
    g.save(); try { g.globalAlpha = 0.45; rr(g, CX - 16, 149, 32, 1, '#08040e'); } finally { g.restore(); }
    ring(g, false, ['#2a1a4a', '#5c4494', '#b890ff', '#f4e8ff'], 32, 159);
  };
  // 樹根：圓的，上面被狐尾磨得發亮
  const root = (g, pts, w0, w1, lit = 0.5) => { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; } let at = 0;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(seg[i - 1] * 1.5); for (let k = 0; k <= n; k++) { const s = (at + seg[i - 1] * k / n) / L, r = (w0 + (w1 - w0) * s) / 2, x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) { if (dx * dx + dy * dy > r * r) continue; const X = R0(x + dx), Y = R0(y + dy), v = 2.2 - (dy + dx * 0.45) / Math.max(1, r) * 1.7 + (P().vnoise((X + Y) * 0.35, (Y - X) * 0.12, 9) - 0.5) * 1.8; dot(g, X, Y, flat(['#140c12', '#2a1a1e', '#4a2f2c', '#6e4a3e', '#96705a', '#c8a488'], v + (dy < -r * 0.5 ? lit : 0))); } } at += seg[i - 1]; } };
  const LANTERN = [[172, 38], [201, 27], [214, 58], [280, 52], [307, 36], [142, 26]];
  const foxBack = (g) => {
    const B = P(), R = exRand('nail-qiu-bg');
    B.ditherGrad(g, 0, 138, ['#0e0620', '#201242', '#38205e', '#523274']);
    B.milkyWay(g, R, 0, 20, 220, 70, 20, '#6a4ca4', '#e8d8ff'); B.stars(g, R, 90, 110, '#e8d8ff', '#ffe8c0');
    B.peaks(g, R, 134, 26, '#201438', { lit: '#3e2a62', dark: '#120a24', mist: '#8e6eb4', mistH: 14, mistA: 0.36, count: 4 });
    B.cloudSea(g, R, 140, 16, '#644888', '#3c285a', '#201438');
    B.ground(g, 140, '#261e38', '#382e4e', R, 90, 'stone');
    // 遠遠近近的老石柱，柱頭點著狐火
    for (const [x, y, h] of [[26, 146, 34], [62, 143, 22], [98, 145, 28], [138, 143, 18]]) { B.column(g, x - 3, y - h, y, 7, '#5c5674', { dragon: '#8c84a8', stone: '#746c90' }); rr(g, x - 3, y - h + 6, 7, 2, '#a83430'); B.ditherGlow(g, x, y - h - 3, 9, '#9ce0ff', 0.36); rr(g, x - 1, y - h - 4, 2, 3, '#d8f4ff'); }
    B.stoneLantern(g, 160, 154, '#6a6284');
    // 神木：粗壯的樹幹佔住右邊，樹冠蓋到頭頂
    const bark = ['#120a12', '#26161c', '#402728', '#5e3e36', '#80594a', '#a87e66'];
    for (let y = 0; y < 158; y++) { const k = y / 158, l = R0(279 - Math.pow(k, 5) * 26 + Math.sin(y * 0.06) * 3), r = 320; for (let x = l; x < r; x++) { const u = (x - l) / 44; let v = 3.2 - u * 2.2 + Math.sin((x + Math.sin(y * 0.05) * 5) * 0.9) * 0.9 + (B.vnoise(x * 0.3, y * 0.07, 7) - 0.5) * 2.4; if (x === l) v = 4.6; dot(g, x, y, tone(bark, v, x, y)); } }
    rr(g, 276, 104, 44, 5, '#a83430'); rr(g, 276, 104, 44, 1, '#e87860'); rr(g, 276, 108, 44, 1, '#541412'); for (const x of [284, 298, 311]) for (let k = 0; k < 9; k++) rr(g, x + (k > 3 ? (k % 4 < 2 ? 1 : 0) : 0), 109 + k, 4, 1, k % 3 ? '#e8e0f0' : '#b0a4c4');
    B.limb(g, [[290, 40], [256, 22], [204, 12], [150, 8]], 9, 3, '#4a302c'); B.limb(g, [[236, 18], [214, 30]], 3, 1, '#4a302c');
    B.foliage(g, [[134, 6, 26, 10], [170, 2, 30, 12], [206, 6, 28, 11], [246, 0, 34, 14], [288, 8, 36, 17], [312, 20, 20, 13]], ['#101f2c', '#18323a', '#24484a', '#38685c', '#5a8c74'], 3);
    B.foliage(g, [[150, 0, 24, 8], [190, -2, 26, 10], [230, 0, 26, 9], [272, 0, 30, 13], [306, 6, 24, 12]], ['#152a34', '#204244', '#2e5c52', '#4a8068', '#80b08c'], 5);
    // 後面的樹根
    root(g, [[288, 138], [262, 143], [236, 146], [208, 150]], 10, 4, 0.3); root(g, [[300, 150], [276, 156], [262, 152]], 12, 6, 0.2);
    for (let i = 0; i < 26; i++) { const x = R0(R() * 260), y = 146 + R0(R() * 30); rr(g, x, y - 2, 1, 2, '#3e5c50'); dot(g, x + 1, y - 1, '#2c443e'); }
  };
  nail('f5', { boss: 'blackfox', face: [230, 63, 22, 46], top: 22, lift: 18, tilt: -13,
    look: /往神木的樹根底下看去/, wipe: /把紅繩一圈一圈解開/, push: /把它扶正，再壓回樹根底下/, sink: /石柱順著樹根的縫，一寸一寸沉回地裡/, after: /神木上的燈籠晃了一下/, afterDur: 2,
    shaft: foxShaft, base: foxBase, back: foxBack, bits: ['#a84a3e', '#d2806a', '#702622'], dust: ['#8a7ea4', '#5a4e78', '#4a3a34'],
    front: (g) => { root(g, [[320, 160], [286, 163], [262, 160], [240, 163], [214, 170]], 13, 4, 0.9); root(g, [[277, 152], [262, 153], [252, 158]], 7, 3, 0.7); root(g, [[212, 158], [220, 156], [228, 158]], 3, 5, 0.8); for (const [x, y] of [[286, 158], [250, 157], [232, 160]]) rr(g, x, y, 5, 1, '#f0d8c0');
      // 兩隻小石狐：一隻坐在石墩上，一隻坐在樹根上
      const L = CX - 44, Rx = CX + 27; for (let i = -1; i < 14; i++) dot(g, Rx + i, 158, '#1a0e14');
      stamp(g, FOXSIT, L, 149, FOXS, { r: '#d8402e', b: '#2a1438', k: '#1a0c1c' }); stamp(g, FOXSIT.map((r) => r.split('').reverse().join('')), Rx, 142, FOXS.map((c) => P().shade(c, -0.16)), { r: '#c83828', b: '#2a1438', k: '#1a0c1c' });
      rr(g, L - 1, 165, 14, 1, FOXS[5]); rr(g, L - 1, 166, 14, 3, FOXS[3]); rr(g, L - 1, 169, 14, 1, FOXS[0]); },
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.f5.face; rr(g, fx, fy, fw, fh, '#2a0a0c'); for (let i = 0; i < 12; i++) rope(g, fy - 3 + i * 4, 32, i % 2 ? 1.4 : -1.2); for (let i = 0; i < 7; i++) rope(g, fy - 4 + i * 7, 32, i % 2 ? 5 : -5); wish(g, fx + 2, fy + 12); wish(g, fx + 12, fy + 26, 1); bell(g, fx + 15, fy + 9); bell(g, fx + 5, fy + 32); },
    lamps: () => LANTERN.map(([x, y]) => ({ x, y, c: '#ff8060', r: 9 })),
    live: (g, t, q, layer) => {
      const a = q.after > 0 && q.after < 1 ? 7 * (1 - q.after) * Math.sin(q.after * 16) : 0;
      if (!layer) { for (const [i, [x, y]] of LANTERN.entries()) { const dx = R0(a * (0.8 + (i % 3) * 0.2) + Math.sin(t * 1.1 + i * 2) * 0.7); line(x, 4, x + dx, y - 5, (X, Y) => dot(g, X, Y, '#7a2a26')); P().lantern(g, x + dx, y, '#f05a40', true); } return; }
      for (const [x, d, y0] of [[CX - 40, 0, 145], [CX + 35, 2, 138]]) { const n = Math.floor(t * 8 + d) % 4, y = y0 + R0(Math.sin(t * 2 + d)); P().ditherGlow(g, x, y - 3, 8, '#8cd4ff', 0.34); rr(g, x - 1, y - 4, 3, 5, '#5cacf0'); rr(g, x, y - 6 - (n & 1), 1, 6, '#b4e4ff'); rr(g, x, y - 2, 1, 2, '#ffffff'); }
      for (let i = 0; i < 7; i++) { const ph = (t * 0.09 + i / 7) % 1, x = 30 + (i * 47) % 270 + Math.sin(t + i) * 8, y = 150 - ph * 90; g.save(); g.globalAlpha = Math.sin(ph * Math.PI) * 0.7; dot(g, R0(x), R0(y), '#ffe0a8'); g.restore(); }
    },
    seam: (g) => { for (let y = 0; y < 180; y++) { const a = R0(9 + Math.sin(y * 0.05) * 3 - Math.pow(y / 180, 6) * 8), b = R0(47 + Math.sin(y * 0.043 + 2) * 3 + Math.pow(y / 180, 6) * 8); for (let x = a; x < b; x++) { const u = (x - a) / (b - a); let v = 2.6 - u * 2 + Math.sin((x + Math.sin(y * 0.06) * 4) * 0.8) * 0.9 + (P().vnoise(x * 0.3, y * 0.06, 3) - 0.5) * 2; if (x === a) v = 3.6; if (x === b - 1) v = 2.4; dot(g, x, y, tone(['#08050c', '#160d16', '#2a1a22', '#40292c', '#5c4038'], v, x, y)); } } rr(g, 9, 70, 40, 5, '#7c2422'); rr(g, 9, 70, 40, 1, '#c05444'); rr(g, 9, 74, 40, 1, '#340c0c'); } });

  // ---------- 劍心：倒插在崖邊的石劍 ----------
  const STEEL = ['#080c18', '#172036', '#2a3953', '#465a78', '#6c83a3', '#9cb1cb', '#e0ebf8'], SNOW = ['#7c90ae', '#a4b6d0', '#c8d6e8', '#e6eff8', '#ffffff'], IRONC = ['#0a0c12', '#262c38', '#525c6c', '#98a4b4'];
  const snowOn = (g, x0, x1, y, h, seed) => { for (let x = x0; x < x1; x++) { const e = Math.min(1, Math.min(x - x0, x1 - 1 - x) / 3 + 0.35), n = Math.max(1, R0(h * e * (0.7 + P().vnoise(x * 0.35, 2, seed) * 0.7))); for (let k = 0; k < n; k++) dot(g, x, y - k, SNOW[k === n - 1 ? 4 : k > n / 2 ? 3 : 2]); if (P().hash(x, seed, 3) > 0.72) dot(g, x, y + 1, SNOW[1]); } };
  const swordShaft = (g) => {
    const R = exRand('nail-jian'), face = NAILS.j3.face, B = P();
    // 劍身：兩邊是刃，中間起脊；刃口被削出一個一個缺角
    const chip = [[72, 1, -1], [73, 2, -1], [74, 1, -1], [96, 1, 1], [97, 2, 1], [98, 3, 1], [99, 1, 1], [117, 2, -1], [118, 3, -1], [119, 1, -1], [127, 1, 1], [128, 2, 1], [138, 2, -1], [139, 1, -1], [135, 1, 1]];
    for (let y = 62; y < FOOT + DEEP; y++) {
      const w = 30, x0 = CX - 15, buried = y >= FOOT, cL = (chip.find((c) => c[0] === y && c[2] < 0) || [0, 0])[1], cR = (chip.find((c) => c[0] === y && c[2] > 0) || [0, 0])[1];
      for (let i = cL; i < w - cR; i++) {
        let v = i < 5 ? 5.3 - i * 0.12 : i < 15 ? 4.1 - (i - 5) * 0.06 : i < 25 ? 2.7 - (i - 15) * 0.05 : 1.5; if (i === 14) v = 5.8; if (i === 15) v = 1.2; if (i === 5) v = 2.6; if (i === 24) v = 0.8; if (i === cL) v = 6.4; if (i === w - 1 - cR) v = 3.6;
        v += (R() - 0.5) * 0.5 + (B.vnoise(i * 0.25, y * 0.1, 8) - 0.5) * 1.5; if (y < 72) v -= (72 - y) * 0.2; if (buried) v = v * 0.7 + (R() - 0.5);
        dot(g, x0 + i, y, tone(STEEL, v, x0 + i, y));
      }
    }
    // 一劍疊著一劍的劍痕
    for (const [x, y, n, sl] of [[227, 114, 24, 0.34], [229, 121, 26, -0.42], [226, 126, 20, 0.62], [236, 118, 20, 0.86], [228, 137, 26, -0.24], [231, 141, 22, 0.3], [226, 133, 14, -0.9], [240, 146, 15, -0.7], [228, 154, 24, 0.4], [230, 166, 22, -0.4], [227, 109, 12, 0.5]]) for (let i = 0; i < n; i++) { const yy = R0(y + i * sl), xx = x + i; if (xx < 227 || xx > 254 || yy < 64) continue; const th = i > 3 && i < n - 4 ? 1 : 0; dot(g, xx, yy, STEEL[0]); if (th) dot(g, xx, yy + 1, i % 6 === 2 ? '#5cc0f0' : STEEL[0]); dot(g, xx, yy + 1 + th, STEEL[xx < CX ? 6 : 4]); }
    // 碑心「劍心」：開在劍脊上的一道槽
    plate(g, face, STEEL.slice(1).map((c, i) => (i > 2 ? c : STEEL[i])), ['#030814', '#0a1830', '#2a4a70']);
    const C = { hi: '#ffffff', hi2: '#d0f4ff', lo: '#78ccf6', lo2: '#3e94d8', worn: '#3a6a94', dark: '#02050c', rim: '#2a5e8c', halo: ['#15385c', '#0f2846'] };
    cut(g, GLYPH.jian, face[0] + 1, face[1] + 3, face, C, R); cut(g, GLYPH.xin, face[0] + 1, face[1] + 24, face, C, R);
    // 劍格：中間一張獸面，兩端雲頭往下捲
    for (let i = -25; i <= 25; i++) { const a = Math.abs(i) / 25, d = R0(a * a * 5), h = a > 0.86 ? 8 : 7 - R0(a * 2); for (let k = 0; k < h; k++) { let v = 4.4 - i * 0.05 + (k === 0 ? 1.6 : k === h - 1 ? -2.6 : -k * 0.25) + (R() - 0.5) * 0.5; if (a > 0.72 && k > 1 && k < h - 1 && (R0(a * 25) + k) % 3 === 0) v -= 2; dot(g, CX + i, 54 + d + k, tone(STEEL, v, CX + i, k)); } }
    for (const s of [-1, 1]) { const x = CX + s * 25; for (const [dx, dy, v] of [[0, 8, 4], [0, 9, 3], [s, 7, 4], [s, 8, 3], [s, 9, 2], [-s, 9, 3], [-s, 10, 2], [s, 6, 5], [s * 2, 7, 3]]) dot(g, x + dx, 54 + 4 + dy - 3, STEEL[Math.max(0, v - (s > 0 ? 1 : 0))]); }
    stamp(g, ['..5.........4..', '.565.55555.443.', '556655555554433', '.5bb5.555.4bb3.', '.5bwb55554bwb3.', '..5555654443...', '...54444433....', '....w.44.w.....'], CX - 7, 52, STEEL, { b: '#0a1424', w: '#a8ecff' });
    rr(g, CX - 14, 62, 28, 1, STEEL[0]);
    // 劍柄：纏著皮繩；劍首是一個環
    for (let y = 36; y < 53; y++) for (let i = -5; i < 6; i++) { const wrap = (y + i + 20) % 5; dot(g, CX + i, y, i === -5 || i === 5 ? STEEL[i < 0 ? 3 : 0] : flat(['#1a0e12', '#38201e', '#5e3a30', '#8a5c48', '#b48868'], 2.6 - i * 0.28 + (wrap === 0 ? -1.8 : wrap === 1 ? 1.1 : 0))); }
    band(g, 34, 3, 15, GOLD); band(g, 49, 3, 15, GOLD);
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y); if (d > 7.7 || d < 3.7) continue; dot(g, CX + x, 26 + y, tone(STEEL, 3.6 - (x * 0.7 + y * 0.9) * 0.34 - (Math.abs(d - 5.7) > 1.4 ? 1.1 : -0.4), x + 40, y + 40)); }
    // 積雪：劍首、劍格上面
    snowOn(g, CX - 5, CX + 6, 19, 2, 3); snowOn(g, CX - 25, CX - 8, 57, 4, 4); snowOn(g, CX + 9, CX + 25, 57, 3, 5); for (let i = -24; i < -8; i++) dot(g, CX + i, 58, SNOW[1]);
    // 套在劍格上的鐵鍊（一頭斷了，垂下來那一段在 lit 裡畫）
    for (let k = 0; k < 9; k++) { rr(g, CX - 21, 54 + k, 4, 1, IRONC[k % 3 === 2 ? 0 : 1]); rr(g, CX - 20, 54 + k, 1, 1, IRONC[k % 3 === 0 ? 3 : 2]); }
  };
  const swordBase = (g) => {
    const B = P(); shadow(g, 30, 162, 0.35);
    ring(g, true, ['#16304c', '#2e6898', '#7cd0ff', '#ffffff'], 34, 159);
    B.crag(g, { x0: 208, x1: 276, y0: 146, y1: 168, seed: 33, cw: 9, ch: 8, rim: 0.5, pal: ['#0c1220', '#1c2638', '#303e56', '#4a5c78', '#6c82a0', '#a8bcd4'], inside: (x, y) => { const u = Math.abs(x - CX) / 31, h = 150 + (B.vnoise(x * 0.28, 1, 4) - 0.5) * 5 - (u > 0.5 && u < 0.78 ? 3 : 0); return u < 1 && y > h + Math.pow(u, 4) * 9 && y < 166 - Math.pow(u, 3) * 5; } });
    for (const [a, b, y, h] of [[213, 226, 150, 3], [256, 269, 150, 3], [222, 236, 156, 2], [246, 260, 157, 2]]) snowOn(g, a, b, y, h, a);
    for (const [x, y, s] of [[229, 152, 'dldldd'], [252, 152, 'drdrdd'], [240, 153, 'ddrdd']]) { let a = x, b = y; for (const c of s) { if (c === 'r') a++; else if (c === 'l') a--; else b++; dot(g, a, b, '#050812'); } }
    ring(g, false, ['#16304c', '#2e6898', '#7cd0ff', '#ffffff'], 34, 159);
  };
  // 山道上斜插的古劍：[x, 地面 y, 高, 斜多少]
  const OLDSW = [[24, 112, 13, -2], [48, 118, 14, 3], [70, 108, 12, 2], [94, 122, 16, -3], [30, 134, 18, 3], [118, 131, 17, 2], [66, 139, 20, -4], [142, 140, 21, 4], [176, 143, 19, -3]];
  const swordBack = (g) => {
    const B = P(), R = exRand('nail-jian-bg'), pal = ['#141a28', '#222a3c', '#364056', '#4e5c76', '#6c7e9a', '#a4b8d2'];
    B.ditherGrad(g, 0, 134, ['#080c1c', '#141e3c', '#24365c', '#4c6892']); B.stars(g, R, 84, 98, '#d4e2ff', '#fff0c8');
    B.cloud(g, 150, 30, 74, 12, '#6c86b0', '#465e86', '#2c4064'); B.cloud(g, 268, 62, 60, 10, '#6c86b0', '#465e86', '#2c4064');
    B.peaks(g, R, 132, 40, '#32486c', { lit: '#5c7ca8', dark: '#1c2c48', snow: '#d0deef', mist: '#b8cae0', mistH: 16, mistA: 0.5, sharp: 1.6, count: 4 });
    B.cloudSea(g, R, 138, 30, '#e4ecf6', '#a4b6d0', '#5a6e92'); B.cloudSea(g, R, 166, 30, '#ccd8ea', '#8296b8', '#425478');
    // 左邊往上的山道
    const hill = (x) => 98 + Math.pow(Math.max(0, x) / 178, 1.7) * 44 + (B.vnoise(x * 0.07, 4, 6) - 0.5) * 9;
    B.crag(g, { x0: 0, x1: 196, y0: 84, y1: 150, pal, seed: 24, cw: 13, ch: 12, snow: '#dce8f4', snowH: 5, inside: (x, y) => y > hill(x) });
    for (let k = 0; k < 7; k++) { const y = 113 + k * 4.2, x = 40 + Math.sin(k * 0.9) * 26 + k * 9, w = 15 + k * 4; for (let i = 0; i < w; i++) for (let j = 0; j < 5; j++) dot(g, R0(x + i), R0(y + j), j === 4 ? '#4e5c76' : j === 3 ? '#8c9eb8' : i < 2 || i > w - 3 ? '#a4b8d2' : j ? '#c8d6e8' : '#f0f6fe'); }
    for (const [x, y, h, d] of OLDSW.slice(0, 6)) B.sword(g, x, y, h, x % 3 ? '#8c9cb4' : '#b0c0d6', d);
    // 崖頂的雪地，右邊就是懸崖
    const top = paper((c) => { B.bank(c, 140, ['#5c6c88', '#8496b4', '#aabcd4', '#c8d6e8', '#f0f6fe'], { seed: 27, amp: 5, stones: 18 }); }), edge = (y) => R0(283 + (y - 138) * 0.62 + (B.vnoise(y * 0.3, 3, 5) - 0.5) * 9);
    for (let y = 136; y < 180; y++) { const e = edge(y); g.drawImage(top, 0, y, e, 1, 0, y, e, 1); }
    for (let y = 137; y < 180; y++) { const e = edge(y); for (let x = e; x < 320; x++) { const d = 1 - (x - e) / 46; if (d * 13 > BY[y & 3][x & 3]) dot(g, x, y, d > 0.55 ? '#24344e' : '#3c5070'); } }   // 崖外的雲海壓暗，看得出底下是空的
    for (let y = 139; y < 180; y++) { const e = edge(y), n = 3 + R0(B.vnoise(y * 0.35, 6, 2) * 5); rr(g, e - 3, y, 3, 1, '#ffffff'); for (let k = 0; k < n; k++) dot(g, e + k, y, pal[k < 1 ? 4 : k < 3 ? 2 : 0]); if (y % 5 === 0) rr(g, e - 5, y, 3, 1, '#a4b8d2'); }   // 崖邊：雪簷下面露出一圈石頭，再過去就是雲海
    // 往懸崖那邊裂開的縫
    for (const s of ['ddrrdrrrdrrrdrrrrdrr', 'drrddrrrdrr']) { let a = 262, b = s.length > 12 ? 158 : 152; for (const c of s) { if (c === 'r') a++; else b++; dot(g, a, b, '#26344c'); dot(g, a, b + 1, '#e8f0fa'); } }
    for (const [x, y, h, d] of OLDSW.slice(6)) { B.sword(g, x, y, h, '#a4b4cc', d); snowOn(g, x - 4, x + 5, y + 1, 2, x); }
    B.pine(g, 8, 144, 44, '#24424a');
  };
  nail('j3', { boss: 'swordsoul', face: [230, 66, 22, 44], top: 16, lift: 13, tilt: 16, to: 206, pullBy: -26, haul: -12, dur: 2.2,
    look: /往巨劍後面的崖邊看去/, wipe: /把結在上頭的冰雪拍掉/, push: /拉住這條鐵鍊/, pull: /拉住這條鐵鍊/, sink: /一寸一寸從崖邊拉了回來/, after: /山道上斜插的古劍，齊齊嗡了一聲/, afterDur: 2.4,
    shaft: swordShaft, base: swordBase, back: swordBack, bits: ['#ffffff', '#c8d6e8', '#e6eff8'], dust: ['#f0f6fe', '#c8d6e8', '#8496b4'],
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.j3.face; for (let y = fy - 3; y < fy + fh + 5; y++) for (let x = fx - 4; x < fx + fw + 4; x++) { const inn = x >= fx && x < fx + fw && y >= fy && y < fy + fh, v = P().vnoise(x * 0.3, y * 0.24, 13), e = P().vnoise(x * 0.5, y * 0.4, 14); if (inn || e > 0.62) dot(g, x, y, tone(SNOW, 1.2 + v * 3 - (x - CX) * 0.05, x, y)); } for (let i = 0; i < 8; i++) { const x = fx + 1 + i * 3, n = 2 + (i * 5) % 6; for (let k = 0; k < n; k++) dot(g, x, fy + fh + 3 + k, SNOW[k === n - 1 ? 4 : 2]); } },
    lit: (g, t, q, X, lift) => {
      // 紅色的劍穗，被崖上的風吹得橫過來
      const tx = CX + 6 + X(26 - lift), ty = 27 - lift;
      for (let i = 0; i < 36; i++) { const u = i / 35, y = R0(ty + u * 7 + Math.sin(i * 0.28 - t * 7) * (1 + u * 3)), h = i < 4 ? 1 : i < 8 ? 4 : R0(3 + u * 2); rr(g, tx + i, y, 1, h, i >= 4 && i < 8 ? '#d6a548' : i % 5 < 2 ? '#8e2a2a' : '#b83a34'); dot(g, tx + i, y, i >= 4 && i < 8 ? '#f8da80' : '#e0604c'); }
      // 鐵鍊：平常垂在地上；大家拉著的時候繃得直直的
      const ax = CX - 19 + X(62 - lift), ay = 62 - lift, o = Nail212.T.j3;
      if (o.held && q.s < 1) { const hx = o.hand - 3, hy = 151, sag = q.s > 0 ? 0 : 5; let px = ax, py = ay; for (let i = 1; i <= 8; i++) { const u = i / 8, nx = ax + (hx - ax) * u, ny = ay + (hy - ay) * u + Math.sin(u * Math.PI) * sag; chain(g, px, py, nx, ny, IRONC); px = nx; py = ny; } }
      else { chain(g, ax, ay, ax - 3, 158, IRONC); chain(g, ax - 3, 159, ax - 17, 161, IRONC); chain(g, ax - 17, 161, ax - 26, 159, IRONC); }
    },
    live: (g, t, q, layer) => {
      if (!layer) {   // 古劍一把一把亮起來
        const e = q.after * 2.4;
        if (e > 0) OLDSW.forEach(([x, y, h, d], i) => { const u = (e - i * 0.16) / 0.7; if (u <= 0 || u >= 1) return; const a = Math.sin(u * Math.PI); g.save(); try { g.globalAlpha = a; line(x, y - 1, x + d, y - h, (X, Y) => { dot(g, X, Y, '#e8fbff'); }); P().ditherGlow(g, x + d, y - h * 0.6, 9, '#8cdcff', 0.5 * a); const k = R0(3 * a); rr(g, x + d - k, y - h, k * 2 + 1, 1, '#ffffff'); rr(g, x + d, y - h - k, 1, k * 2 + 1, '#ffffff'); } finally { g.restore(); } });
        return;
      }
      g.save(); try { for (let i = 0; i < 34; i++) { const sp = 0.5 + (i % 5) * 0.16, x = (i * 53 + t * 90 * sp) % 340 - 10, y = (i * 37 + t * 16 * sp + Math.sin(t * 2 + i) * 4) % 176; g.globalAlpha = 0.35 + (i % 3) * 0.2; rr(g, R0(x), R0(y), i % 4 ? 1 : 3, 1, '#f4faff'); } } finally { g.restore(); }
    },
    seam: (g) => { const B = P(); B.crag(g, { x0: 0, x1: 56, y0: 0, y1: 180, seed: 41, cw: 12, ch: 20, rim: 0.35, pal: ['#080b14', '#10172a', '#1a2438', '#28364e', '#3c4e6a', '#6c84a4'], inside: (x, y) => x > 9 + Math.sin(y * 0.07) * 4 + (B.vnoise(y * 0.2, 1, 3) - 0.5) * 6 && x < 47 + Math.sin(y * 0.06 + 2) * 4 + (B.vnoise(y * 0.2, 5, 3) - 0.5) * 6 }); for (const [y, a, b] of [[34, 14, 34], [78, 24, 46], [121, 11, 30], [158, 18, 44]]) snowOn(g, a, b, y, 4, y); } });

  // ---------- 摘星：渾天儀底座下面的星柱 ----------
  const NIGHT = ['#04051a', '#0c1138', '#19215c', '#2b3a86', '#475ab0', '#7a8cd4', '#c0ccf8'], CLOUDJ = ['#34305a', '#5a5688', '#8884b2', '#b4b0d2', '#dad8ec', '#f8f6ff'], DUSTP = ['#4c4a62', '#6e6c84', '#9492a6', '#bab8c8', '#dedce6'];
  const DIPPER = [[250, 118], [253, 126], [245, 129], [241, 121], [235, 125], [231, 132], [232, 140]];   // 北斗七星，由斗口到斗柄
  const starShaft = (g) => {
    const R = exRand('nail-xing'), face = NAILS.x3.face, B = P();
    for (let y = 56; y < FOOT + DEEP; y++) {
      const w = 30, x0 = CX - 15, buried = y >= FOOT;
      for (let i = 0; i < w; i++) {
        let v = i < 7 ? 4.6 : i < 23 ? 3.1 - (i - 7) * 0.05 : 1.3; if (i === 7) v = 5.6; if (i === 22) v = 0.6; if (i === 0) v = 3.6;
        v += (R() - 0.5) * 0.5 + (B.vnoise(i * 0.2, y * 0.12, 12) - 0.5) * 1.3; if (y < 64) v -= (64 - y) * 0.2; if (y > 114 && y < 120) v -= (120 - y) * 0.2; if (buried) v = v * 0.7 + (R() - 0.5);
        dot(g, x0 + i, y, tone(NIGHT, v, x0 + i, y));
      }
      dot(g, x0 + w - 1, y, mix(NIGHT[2], '#a8a0e8', 0.4 + 0.2 * Math.sin(y * 0.2)));
      if (!buried) for (const x of [x0 + 7, x0 + 22]) dot(g, x, y, GOLD[x < CX ? 4 : 1]);   // 稜線嵌金
    }
    for (let i = 0; i < 46; i++) { const x = CX - 14 + Math.floor(R() * 28), y = 112 + Math.floor(R() * 58); dot(g, x, y, R() < 0.3 ? '#e8ecff' : '#6a7ac8'); }   // 石頭裡的星沙
    // 刻度盤：一圈細細的刻度，下面用雲頭托著
    for (let y = -4; y <= 4; y++) for (let x = -24; x <= 24; x++) { const d = Math.hypot(x / 24, y / 4.2); if (d > 1) continue; const a = Math.atan2(y / 4.2, x / 24), tk = Math.floor((a + Math.PI) / Math.PI * 24 + 0.5) % 2; dot(g, CX + x, 51 + y, d > 0.86 ? GOLD[y > 1 ? (x < 6 ? 4 : 2) : 3] : d > 0.62 ? (tk ? GOLD[x < 6 ? 4 : 2] : NIGHT[1]) : d > 0.54 ? GOLD[2] : NIGHT[y < 0 ? 2 : 3]); }
    for (let x = -24; x <= 24; x++) { const y = 51 + R0(4.2 * Math.sqrt(Math.max(0, 1 - x * x / 576))); rr(g, CX + x, y, 1, 3, GOLD[x < -14 ? 3 : x < 2 ? 4 : x < 14 ? 2 : 1]); dot(g, CX + x, y + 3, GOLD[0]); if (x % 4 === 0) dot(g, CX + x, y + 1, GOLD[0]); }
    petals(g, 58, 4, 19, 15, 7, true, NIGHT); rr(g, CX - 14, 62, 28, 1, NIGHT[0]);
    // 托著渾天儀的兩條小銅龍
    for (const s of [-1, 1]) { for (const [dx, y, w, v] of [[10, 48, 3, 3], [11, 46, 3, 3], [12, 44, 3, 4], [12, 42, 3, 3], [11, 40, 3, 4], [13, 39, 3, 4], [14, 38, 2, 5]]) { rr(g, s < 0 ? CX - dx - w + 1 : CX + dx, y, w, 2, GOLD[Math.max(1, v - (s > 0 ? 1 : 0))]); } } rr(g, CX - 1, 44, 3, 4, GOLD[3]); rr(g, CX - 4, 47, 9, 2, GOLD[2]); rr(g, CX - 4, 47, 5, 1, GOLD[4]);
    // 碑心「摘星」：夜空一樣的底，零零落落幾顆星
    plate(g, face, GOLD, ['#02030f', '#090d32', '#2a347e']); for (let i = 0; i < 16; i++) dot(g, face[0] + 1 + Math.floor(R() * 20), face[1] + 2 + Math.floor(R() * 40), i % 3 ? '#3a4690' : '#8c9ae0');
    const C = { hi: '#fffff4', hi2: '#ffec9c', lo: '#f4c654', lo2: '#cc8f2e', worn: '#8c7a52', dark: '#010108', rim: '#6c5c62', halo: ['#2c2c5e', '#181c4e'] };
    cut(g, GLYPH.zhai, face[0] + 1, face[1] + 3, face, C, R); cut(g, GLYPH.xing, face[0] + 1, face[1] + 24, face, C, R);
    band(g, 110, 5, 34, GOLD, 'key'); band(g, 143, 5, 34, GOLD, 'rivet');
    // 北斗七星：先把星和連線嵌好（還沒亮）
    for (let i = 1; i < 7; i++) line(...DIPPER[i - 1], ...DIPPER[i], (x, y) => dot(g, x, y, GOLD[1])); line(...DIPPER[3], ...DIPPER[0], (x, y) => dot(g, x, y, GOLD[1]));
    for (const [x, y] of DIPPER) { rr(g, x - 1, y - 1, 3, 3, GOLD[1]); dot(g, x, y, GOLD[3]); dot(g, x - 1, y - 1, GOLD[2]); }
  };
  const starBase = (g) => {
    shadow(g, 32, 163, 0.4);
    ring(g, true, ['#4a3a1c', '#96702c', '#f0c860', '#fffbe0'], 35, 160);
    slab(g, 150, 38, 6, NIGHT); slab(g, 151, 38, 2.2, NIGHT); petals(g, 152, 4, 20, 17, 7, true, NIGHT); for (let i = 0; i < 36; i++) dot(g, CX - 18 + i, 156, GOLD[i < 4 ? 3 : i < 14 ? 4 : i < 24 ? 2 : 1]);
    for (const [y0, w] of [[157, 44], [161, 52]]) { slab(g, y0, w, 6, NIGHT); for (let y = y0 + 1; y < y0 + 4; y++) slab(g, y, w, 3 - (y - y0) * 0.4, NIGHT); for (let x = CX - (w >> 1) + 3; x < CX + (w >> 1) - 3; x += 6) { rr(g, x, y0 + 1, 3, 1, GOLD[x < CX ? 3 : 1]); dot(g, x + 1, y0 + 2, GOLD[x < CX ? 4 : 2]); } }
    slab(g, 165, 52, 0, NIGHT);
    for (const [x, y] of [[CX - 16, 157], [CX - 11, 156], [CX - 6, 157]]) for (let k = 0; k < 8; k++) { dot(g, x + R0(k * 0.4), y + k, '#02030c'); dot(g, x + 1 + R0(k * 0.4), y + k, NIGHT[6]); }   // 星獸的爪痕
    g.save(); try { g.globalAlpha = 0.5; rr(g, CX - 16, 149, 32, 1, '#02020c'); } finally { g.restore(); }
    ring(g, false, ['#4a3a1c', '#96702c', '#f0c860', '#fffbe0'], 35, 160);
  };
  const starBack = (g) => {
    const B = P(), R = exRand('nail-xing-bg');
    B.ditherGrad(g, 0, 146, ['#050314', '#120e36', '#261c58', '#3e2e78']);
    B.milkyWay(g, R, 0, 66, 320, 8, 30, '#7068c8', '#efeaff'); B.milkyWay(g, R, 0, 62, 320, 12, 16, '#8c84dc', '#ffffff'); B.stars(g, R, 150, 128, '#e8e0ff', '#fff0b8');
    B.peaks(g, R, 142, 24, '#241c4c', { lit: '#44387c', dark: '#141030', mist: '#a6a0d8', mistH: 14, mistA: 0.45, count: 5 });
    B.cloudSea(g, R, 146, 36, '#dad6ee', '#9894c2', '#4a467a');
    B.railing(g, 0, 138, 319, 138, '#dcd8ee', { gap: 20, h: 12 });
    B.terrace(g, 138, '#b6b0d0', { hz: 88, y1: 175, rowH: 16, tileW: 60, seed: 9 });
    // 大渾天儀：在左邊，靠石柱這一角的底座被震開了
    for (const s of [-1, 1]) { B.limb(g, [[78 + s * 30, 140], [78 + s * 26, 129], [78 + s * 33, 118], [78 + s * 28, 108]], 6, 3, '#a8803c'); rr(g, 78 + s * 29 - 2, 105, 6, 3, '#f0cc70'); }
    B.ditherGlow(g, 78, 88, 52, '#ffe898', 0.34); LGX.armillary(g, 78, 88, 40, '#e0bc62');
    rr(g, 62, 131, 32, 5, '#8a6a34'); rr(g, 62, 131, 32, 1, '#e8c870'); rr(g, 48, 136, 60, 7, '#5c4422'); rr(g, 48, 136, 60, 1, '#d8b458'); rr(g, 48, 142, 60, 1, '#2c1e0e'); for (let x = 52; x < 104; x += 7) { rr(g, x, 138, 4, 1, '#a07c3c'); rr(g, x, 140, 4, 1, '#3a2a14'); }
    for (let x = 36; x < 122; x++) for (let y = 143; y < 151; y++) { const top = y === 143; dot(g, x, y, top ? '#f4f2ff' : tone(['#5a5688', '#7c78a6', '#9e9ac0', '#c0bcd8'], 2.4 - (x - 36) * 0.012 + (B.vnoise(x * 0.2, y * 0.3, 4) - 0.5) * 1.6 - (y > 148 ? 1 : 0), x, y)); }
    // 震開的那一角：斷口、翻起來的石板、碎塊，一路裂到石柱腳下
    for (let y = 136; y < 152; y++) { const e = R0(112 - (y - 136) * 0.9 + (B.vnoise(y * 0.6, 2, 3) - 0.5) * 6); for (let x = e; x < 124; x++) dot(g, x, y, y < 144 ? tone(['#a8a2c6', '#c2bcda', '#dcd8ec'], 1 + B.vnoise(x * 0.3, y * 0.3, 2) * 1.4, x, y) : B.mix('#b6b0d0', '#8c86ae', B.vnoise(x * 0.3, y * 0.4, 8))); rr(g, e - 1, y, 2, 1, '#2c2648'); }
    B.railing(g, 104, 138, 128, 138, '#dcd8ee', { gap: 20, h: 12 });
    for (const [x, y, w, h] of [[114, 150, 11, 6], [128, 146, 7, 4], [131, 157, 13, 7], [150, 150, 8, 5], [104, 156, 8, 5], [168, 148, 6, 4], [184, 156, 9, 5]]) { rr(g, x + 1, y + h, w, 1, '#4c4672'); for (let j = 0; j < h; j++) for (let i = 0; i < w - (j ? 0 : 2); i++) dot(g, x + i + (j ? 0 : 1), y + j, flat(CLOUDJ, 4.4 - i * 0.16 - j * 0.35 + (j === 0 ? 1 : 0) - (i > w - 3 ? 1.2 : 0))); }
    for (const s of ['rrdrrrdrrrrdrrrrdrrrrrdrrrrdrrrrrrdrrrrdrrrrdrrrrrrrdrrrrrrrr', 'rrrdrrrrrrdrrrrrrrrdrrrrrr']) { let a = s.length > 40 ? 122 : 158, b = s.length > 40 ? 149 : 158; for (const c of s) { if (c === 'r') a += 1.55; else b++; dot(g, R0(a), b, '#3c3660'); dot(g, R0(a) + 1, b, '#3c3660'); dot(g, R0(a), b + 1, '#e4e0f4'); } }
    g.save(); try { g.globalAlpha = 0.6; for (let a = 0; a < 6.28; a += 0.03) rr(g, R0(CX + Math.cos(a) * 62), R0(160 + Math.sin(a) * 12), 1, 1, '#b8882c'); } finally { g.restore(); }   // 台面的金色星盤
  };
  let flow = 0, flowT = null;
  nail('x3', { boss: 'skywolf', face: [230, 64, 22, 43], top: 20, lift: 16, tilt: -15, dur: 2.4,
    look: /往塌掉的那一角看去/, wipe: /把上頭的石粉吹掉/, push: /先把它推正/, sink: /石柱一寸一寸沉回台基裡/, after: /頭頂的銀河流得慢了一點/, afterDur: 1.6,
    shaft: starShaft, base: starBase, back: starBack, bits: ['#dedce6', '#bab8c8', '#9492a6'], dust: ['#e4e0f0', '#b4b0cc', '#8a7a70'],
    front: (g) => { for (const [x, y, w, h] of [[202, 166, 13, 6], [276, 165, 15, 7], [216, 169, 9, 3], [266, 169, 8, 3]]) P().mound(g, x, y, w, h, '#6a5a58'); for (const [x, y] of [[196, 162], [208, 159], [286, 160], [272, 163], [292, 166], [190, 168]]) { rr(g, x, y, 3, 2, '#c2bcda'); rr(g, x, y + 2, 3, 1, '#4c4672'); } },
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.x3.face; for (let y = fy - 3; y < fy + fh + 4; y++) for (let x = fx - 4; x < fx + fw + 4; x++) { const inn = x >= fx && x < fx + fw && y >= fy && y < fy + fh, v = P().vnoise(x * 0.26, y * 0.26, 23), e = P().hash(x, y, 6); if (inn || e < 0.34) dot(g, x, y, tone(DUSTP, 0.8 + v * 3 + (e - 0.5) * 0.9 - (x - CX) * 0.04, x, y)); } },
    lit: (g, t, q, X, lift) => {
      // 柱頂的小渾天儀：子午環慢慢轉
      const y0 = 33 - lift, x0 = CX + X(y0), r = 12, B = P();
      B.ditherGlow(g, x0, y0, 17, '#ffe898', 0.36); const m = Math.cos(t * 0.7) * r, n = Math.cos(t * 0.7 + 1.6) * r;
      B.pxRing(g, x0, y0, Math.abs(n), r, 0, GOLD[1]); B.pxRing(g, x0, y0, r, 4, -0.42, '#7a90e0'); B.pxRing(g, x0, y0, Math.abs(m), r, 0, GOLD[3]); B.pxRing(g, x0, y0, r, 3.4, 0, GOLD[3]); B.pxRing(g, x0, y0, r, r, 0, GOLD[4]); B.pxRing(g, x0, y0, r + 1, r + 1, 0, GOLD[2]);
      rr(g, x0 - 1, y0 - 3, 3, 7, '#fff0a8'); rr(g, x0 - 3, y0 - 1, 7, 3, '#fff0a8'); rr(g, x0 - 1, y0 - 1, 3, 3, '#ffffff'); dot(g, x0, y0 - r - 2, GOLD[5]);
      // 北斗：壓下去的時候一顆一顆亮
      const k = q.s >= 1 ? 7 : Math.floor(q.s * 7.6);
      for (let i = 0; i < k; i++) { const [sx, sy] = DIPPER[i], y = sy - lift, x = sx + X(y); if (i) { const [px, py] = DIPPER[i - 1]; line(px + X(py - lift), py - lift, x, y, (a, b) => dot(g, a, b, '#ffe890')); } if (i === 3) { const [px, py] = DIPPER[0]; line(px + X(py - lift), py - lift, x, y, (a, b) => dot(g, a, b, '#ffe890')); } }
      for (let i = 0; i < k; i++) { const [sx, sy] = DIPPER[i], y = sy - lift, x = sx + X(y), tw = Math.sin(t * 3 + i * 1.7) > 0.3 ? 1 : 0; g.save(); g.globalAlpha = 0.5; rr(g, x - 2 - tw, y, 5 + tw * 2, 1, '#fff0a0'); rr(g, x, y - 2 - tw, 1, 5 + tw * 2, '#fff0a0'); g.restore(); rr(g, x - 1, y - 1, 3, 3, '#ffe890'); dot(g, x, y, '#ffffff'); }
    },
    lamps: () => [{ x: 78, y: 88, c: '#fff0a0', r: 24 }],
    live: (g, t, q, layer) => {
      if (layer) return;
      if (flowT == null || t < flowT || t - flowT > 1) flowT = t; flow += (t - flowT) * (0.075 - 0.058 * q.after); flowT = t;   // 銀河：先是流得很急，插好以後慢下來
      g.save(); try { for (let i = 0; i < 90; i++) { const h = P().hash(i, 3, 9), ph = (flow * (0.7 + h * 0.6) + i / 90 + h) % 1, x = 330 - ph * 340, o = (P().hash(i, 5, 2) + P().hash(i, 6, 2) - 1) * 24, y = 8 + ph * 58 + Math.sin(ph * 5) * 6 + o, a = 1 - Math.abs(o) / 26, len = R0(5 - 4 * q.after); g.globalAlpha = a * 0.8; rr(g, R0(x), R0(y), Math.max(1, i % 3 ? len >> 1 : len), 1, i % 4 ? '#c8c4ff' : '#ffffff'); } } finally { g.restore(); }
    },
    seam: (g) => { const J = CLOUDJ; for (let y = 0; y < 180; y++) for (let i = 0; i < 32; i++) { const u = i / 31, fl = Math.sin(Math.asin(u * 2 - 1) * 7) * 0.5; dot(g, 12 + i, y, tone(J.map((c) => P().mix(c, '#1a1640', 0.5)), 4 - Math.abs(u - 0.28) * 4.6 + fl, i, y)); } for (const y of [22, 146]) { rr(g, 9, y, 38, 9, GOLD[2]); rr(g, 9, y, 38, 1, GOLD[4]); rr(g, 9, y + 8, 38, 1, GOLD[0]); for (let x = 12; x < 46; x += 5) rr(g, x, y + 3, 2, 3, GOLD[x < 28 ? 4 : 1]); } } });

  // ---------- 瑤池：池底的白玉華表 ----------
  const JADE = ['#2c2856', '#565290', '#8682b6', '#b2b0d6', '#d8d8f0', '#f2f2fc', '#ffffff'], PINK = ['#4a1636', '#8c3462', '#cc6490', '#f29cb8', '#ffd6e2'], CORAL = ['#5a1428', '#a8304a', '#e0586c', '#ff9c98'], WEED = ['#0a2622', '#144638', '#287050', '#4a9a6c', '#88ce94'];
  const LOTUS = ['........6........', '.......656.......', '......66555......', '......66554......', '...5.6655544.4...', '..66.6655444.54..', '..665.665543.544.', '.5665.665443.5443', '.5666..6544..5443', '5.6665.6543.5544.', '66.6655.54.55443.', '666.66555455443.4', '.666.6655544433.4', '.5665.665544433.4', '..5665.66554433..', '...5665.655443...', '....566555443....', '......55443......'];
  // 蛟頭（作者 2026-12-26 要求換設計，原本是側面）：從正面看過來，跟流霞蛟王一樣是粉臉、金眼、奶油色的角、紫色的鰭。只排左半邊（最後一欄是正中間），右半邊翻過來、離中間遠一點的地方暗一階
  const DRAGON_HALF = ['.c.................', '.dcb....c..........', '..dcb..cd.........o', 'cc.dcb.cdb.......no', '.dccdcbdb.......nno', '...ccdcdb......0nmo', '.....ccdcb.00..0mno', '......bcdb0444003mn', '.x.....b04444400334', 'vwx..x.034444440034', '.vwx.wx030004444034', 'x.vwxvw030YY0004434', 'wx.uvwv0300YYGK0334', '.vwx.uv03330GGK0222', '..uvwx.033443000334', 'x..uvw.033444333222', 'wx...uv023340444334', '.vwxx..022304444444', '..uvwx..02304004444', '...vw...01230KK3433', '.....mn..0122333322', '....mno..0111222111', '...mno...00TRRTRRRR', '..mno.....0TRRRRSSS', '..mn......0TRRRSSSS', '..mn.......0TRTRSSS', '...m.......03T3TRTR', '............0333333', '.............002222', '............m.0nono', '...............nmno', '................mno', '.................mn', '..................m'];
  const DRAGON_C = { a: '#6a4a3a', b: '#b08c6c', c: '#ecd4a4', d: '#fff8e4', u: '#3c1c5c', v: '#7848ac', w: '#ae84dc', x: '#dcc6fc', m: '#8c7cc0', n: '#cfc0f0', o: '#ffffff', G: '#f0b030', Y: '#fff09a', K: '#1a0410', T: '#ffffff', R: '#38041c', S: '#e0586c' };
  const DRAGON_DIM = { d: 'c', c: 'b', x: 'w', w: 'v', v: 'u', o: 'n', n: 'm', 4: '3', 3: '2', 2: '1', Y: 'G' };
  const DRAGON = DRAGON_HALF.map((r) => r + [...r.slice(0, -1)].reverse().map((k, i) => (i > 3 && DRAGON_DIM[k]) || k).join(''));
  // 盤在柱身上的蛟身：從右邊繞到左邊的一段，背上一排鰭，肚子是淺色的橫鱗
  const coil = (g, y, w, slope, th) => { for (let i = 0; i < w; i++) { const u = i / (w - 1) * 2 - 1, y0 = R0(y + (1 - u * u) * 3 + slope * u); for (let k = 0; k < th; k++) { const f = k / (th - 1), sc = ((i + (k % 4 < 2 ? 0 : 2)) % 4 === 0) || k % 2 === 0 && (i + k) % 4 === 1; dot(g, CX - (w >> 1) + i, y0 + k, f > 0.72 ? (i % 3 ? PINK[4] : PINK[3]) : flat(PINK, 3.2 - u * 1.1 - f * 0.9 + (k === 0 ? 0.8 : 0) - (sc && k ? 1 : 0))); } dot(g, CX - (w >> 1) + i, y0 + th, JADE[1]); if (i % 4 < 3 && i > 1 && i < w - 2) rr(g, CX - (w >> 1) + i, y0 - (i % 4 === 1 ? 2 : 1), 1, i % 4 === 1 ? 2 : 1, i % 4 === 1 ? PINK[4] : PINK[1]); } };
  const jadeShaft = (g) => {
    const R = exRand('nail-yao'), face = NAILS.w3.face, B = P();
    for (let y = 52; y < FOOT + DEEP; y++) {
      const w = 30, x0 = CX - 15, buried = y >= FOOT;
      for (let i = 0; i < w; i++) {
        const u = (i + 0.5) / w * 2 - 1; let v = 5.4 - Math.pow(Math.abs(u + 0.38), 1.45) * 3 + (B.vnoise(i * 0.12, y * 0.07, 14) - 0.5) * 1.5 + (R() - 0.5) * 0.3;
        if (Math.abs(B.vnoise(i * 0.1 + 3, y * 0.05, 15) - 0.5) < 0.035) v -= 0.9;   // 玉的紋理
        if (y < 64) v -= (64 - y) * 0.16; if (y > 113 && y < 119) v -= (119 - y) * 0.2; if (buried) v -= 1.1 + (y - FOOT) * 0.03;
        dot(g, x0 + i, y, tone(JADE, v, x0 + i, y));
      }
      dot(g, x0 + w - 1, y, mix(JADE[2], '#7cd8f0', 0.45 + 0.2 * Math.sin(y * 0.22)));
      if (buried && y % 6 === 0) for (let i = 2; i < 28; i++) if (B.hash(i, y, 2) > 0.4) dot(g, x0 + i, y, '#7cb0b8');   // 平常泡在水裡的水線
    }
    // 兩片雲板：左邊大、右邊小，雲頭往上捲
    const cloud = (s, n, y) => { for (let i = 0; i < n; i++) { const x = s < 0 ? CX - 15 - i : CX + 14 + i, h = i < 3 ? 7 : i < n - 7 ? 6 : 5, d = i > n - 8 ? -R0((i - n + 8) * 0.4) : 0; for (let k = 0; k < h; k++) dot(g, x, y + d + k, flat(JADE, (s < 0 ? 5.2 : 3.6) - k * 0.55 + (k === 0 ? 1 : 0) - (k === h - 1 ? 1.4 : 0))); }
      const cx = s < 0 ? CX - 15 - n + 3 : CX + 14 + n - 3, cy = y - 3; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const r = Math.hypot(a, b); if (r > 5.2) continue; const th = Math.atan2(b, a * -s), sp = (r - (th + Math.PI) / (2 * Math.PI) * 2.6 + 6) % 2.6; dot(g, cx + a, cy + b, flat(JADE, (s < 0 ? 5 : 3.8) - (a + b) * 0.16 - (sp < 0.9 ? 2.6 : 0))); }
      for (const q of [6, 12]) if (q < n - 6) { const x = s < 0 ? CX - 15 - q : CX + 14 + q; rr(g, x - 1, y + 6, 3, 2, JADE[s < 0 ? 3 : 2]); dot(g, x, y + 8, JADE[2]); } };
    cloud(-1, 22, 54); cloud(1, 17, 56);
    // 承露盤和含珠的蓮苞
    petals(g, 44, 5, 16, 11, 7, true, JADE); for (let i = 0; i < 36; i++) { dot(g, CX - 18 + i, 42, flat(JADE, 7 - i * 0.07)); dot(g, CX - 18 + i, 43, GOLD[i < 6 ? 3 : i < 16 ? 4 : i < 26 ? 2 : 1]); } rr(g, CX - 11, 49, 22, 3, JADE[2]); rr(g, CX - 11, 49, 10, 3, JADE[4]); rr(g, CX - 13, 51, 26, 1, JADE[1]);
    stamp(g, LOTUS, CX - 9, 24, JADE); for (const [x, y] of [[CX - 1, 24], [CX - 8, 30], [CX + 6, 29], [CX - 9, 33], [CX + 7, 33]]) { dot(g, x, y, PINK[3]); dot(g, x, y + 1, PINK[4]); }
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x, y) < 4.3) dot(g, CX - 1 + x, 33 + y, flat(['#a87a9c', '#e0b0c8', '#ffe0ec', '#ffffff'], 2.4 - (x + y) * 0.42)); B.ditherGlow(g, CX - 1, 33, 13, '#ffc8e4', 0.3);
    // 碑心「瑤池」
    plate(g, face, GOLD, ['#02181e', '#083c48', '#2a8890']);
    const C = { hi: '#ffffff', hi2: '#ffeaf4', lo: '#f8c0d8', lo2: '#dc90b6', worn: '#5a9aa0', dark: '#011014', rim: '#2e8a94', halo: ['#14626e', '#0e4e5a'] };
    cut(g, GLYPH.yao, face[0] + 1, face[1] + 3, face, C, R); cut(g, GLYPH.chi, face[0] + 1, face[1] + 23, face, C, R);
    band(g, 111, 5, 34, GOLD, 'wave');
    coil(g, 153, 36, 4, 8); coil(g, 140, 36, 4, 8); coil(g, 127, 36, 4, 8);   // 最下面那一圈平常在石座底下，歪著的時候才看得到
    stampEdge(g, DRAGON, CX - 19, 115, PINK, DRAGON_C, PINK[0]);
    for (const d of [-1, 1]) for (let k = 0; k < 24; k++) { const x = CX - 1 + d * R0(10 + 13 * Math.sin(Math.min(1, k / 15) * 1.57) - (k > 17 ? (k - 17) * 0.7 : 0)), y = 133 + R0(k < 5 ? -k * 0.3 : (k - 5) * 0.78); dot(g, x, y + 1, PINK[1]); dot(g, x, y, k > 20 || d > 0 ? PINK[2] : PINK[3]); }   // 龍鬚
  };
  const coral = (g, x, y, h, s, d = 0) => { const grow = (x0, y0, a, l, w) => { if (l < 2) return; let px = x0, py = y0; for (let i = 0; i < l; i++) { px += Math.sin(a); py -= Math.cos(a); for (let k = 0; k < w; k++) dot(g, R0(px) + k, R0(py), CORAL[Math.max(0, (k === 0 ? 2 : 1) + (i > l - 3 ? 1 : 0) - d)]); } grow(px, py, a - 0.55, l * 0.62, Math.max(1, w - 1)); grow(px, py, a + 0.5, l * 0.6, Math.max(1, w - 1)); }; grow(x, y, s, h, 3); };
  const jadeBase = (g) => {
    shadow(g, 30, 163, 0.35);
    ring(g, true, ['#1c5a70', '#3a94b0', '#9cecff', '#ffffff'], 35, 160);
    slab(g, 150, 38, 6.6, JADE); slab(g, 151, 38, 3.4, JADE); petals(g, 152, 5, 21, 17, 7, true, JADE); for (let i = 0; i < 36; i++) dot(g, CX - 18 + i, 157, GOLD[i < 4 ? 3 : i < 14 ? 4 : i < 24 ? 2 : 1]);
    petals(g, 158, 6, 20, 26, 9, false, JADE.map((c, i) => P().mix(c, PINK[Math.min(4, i)], 0.36))); slab(g, 164, 54, 5.4, JADE); slab(g, 165, 54, 2.4, JADE); slab(g, 166, 54, 0.4, JADE);
    g.save(); try { g.globalAlpha = 0.4; rr(g, CX - 16, 149, 32, 1, '#241c4a'); } finally { g.restore(); }
    ring(g, false, ['#1c5a70', '#3a94b0', '#9cecff', '#ffffff'], 35, 160);
    coral(g, 204, 166, 8, -0.2); coral(g, 276, 167, 9, 0.24, 0); coral(g, 283, 169, 6, 0.4, 1);
    for (const [x, y] of [[212, 168], [268, 170]]) { rr(g, x, y, 6, 1, '#ffe8d8'); rr(g, x - 1, y + 1, 8, 2, '#f0c0b0'); for (let i = 0; i < 8; i += 2) dot(g, x - 1 + i, y + 2, '#a86a6c'); rr(g, x, y + 3, 6, 1, '#4a3050'); }
  };
  const STEPS = [[-6, 168, 34], [34, 165, 30], [70, 168, 34], [110, 165, 32], [148, 168, 32], [184, 166, 24]];   // 池底高起來的踏石
  const steps = (g) => { for (const [x, y, w] of STEPS) { for (let j = 0; j < 7; j++) { const m = j < 1 || j > 5 ? 2 : j < 2 ? 1 : 0; for (let i = m; i < w - m; i++) dot(g, x + i, y + j, j > 4 ? JADE[j === 6 ? 0 : 1] : tone(JADE, 4.6 - i / w * 1.4 - j * 0.12 + (j === 0 ? 1.4 : 0) + (P().vnoise((x + i) * 0.2, y + j * 0.5, 6) - 0.5) * 1.4, x + i, y + j)); } } };
  const jadeSky = (g) => {
    const B = P(), R = exRand('nail-yao-bg');
    B.ditherGrad(g, 0, 128, ['#100a28', '#22184c', '#3c2a6c', '#62448a']); B.stars(g, R, 104, 96, '#f0e8ff', '#ffeec8');
    B.peaks(g, R, 124, 26, '#34245a', { lit: '#5e448a', dark: '#20143c', mist: '#d8c4ec', mistH: 14, mistA: 0.45, count: 5 });
    B.cloudSea(g, R, 122, 24, '#f4ecf8', '#d0c0e4', '#8e7ab0');
    // 雲上的宮闕：中間一座兩層的大殿，兩邊各一座樓
    const hall = (cx, y, w, h, c) => { rr(g, cx - (w >> 1), y - h, w, h, '#d6cee8'); for (let x = cx - (w >> 1); x <= cx + (w >> 1); x += 8) { rr(g, x - 1, y - h, 3, h, '#f4f0fc'); rr(g, x + 1, y - h, 1, h, '#9c90c0'); } for (let x = cx - (w >> 1) + 3; x < cx + (w >> 1) - 3; x += 8) { rr(g, x, y - h + 3, 4, h - 3, '#ffe0a0'); rr(g, x, y - h + 3, 4, 1, '#b8804c'); rr(g, x + 1, y - h + 5, 1, h - 5, '#c89858'); } B.roof(g, cx, y - h, w + 18, 14, { c }); };
    for (const [cx, y, w, h] of [[44, 118, 26, 14], [166, 119, 26, 14]]) hall(cx, y, w, h, '#5a6ca4');
    rr(g, 66, 116, 80, 4, '#ece6f6'); rr(g, 66, 116, 80, 1, '#ffffff'); rr(g, 66, 119, 80, 1, '#a498c8'); hall(106, 116, 52, 16, '#6476b0'); hall(106, 86, 32, 11, '#6476b0');
    B.cloud(g, 6, 112, 70, 13, '#ffffff', '#e4d8f0', '#b4a4d0'); B.cloud(g, 130, 114, 84, 12, '#ffffff', '#e4d8f0', '#b4a4d0'); B.cloud(g, 236, 108, 90, 16, '#ffffff', '#e4d8f0', '#b4a4d0');
    // 池子對岸的白玉欄杆
    rr(g, 0, 134, 320, 5, '#e4def0'); rr(g, 0, 134, 320, 1, '#ffffff'); rr(g, 0, 138, 320, 1, '#8c80b4'); B.railing(g, 0, 134, 319, 134, '#ece8f6', { gap: 26, h: 11 });
  };
  const poolDry = (g) => {
    const B = P(); jadeSky(g);
    // 退了水的池子：對岸的池壁一道一道水痕，池底的濕沙、卵石、一窪一窪的水
    for (let y = 139; y < 180; y++) for (let x = 0; x < 320; x++) { const wall = y < 147, v = B.vnoise(x * 0.05, y * 0.24, 5) + (B.vnoise(x * 0.2, y * 0.3, 6) - 0.5) * 0.4; dot(g, x, y, wall ? tone(['#4a5a86', '#6a7ca6', '#8c9cc0', '#b0bcd8'], 3.2 - (y - 139) * 0.34 - (y % 3 === 0 ? 0.9 : 0) - (x % 24 === 0 ? 1 : 0), x, y) : tone(['#243a56', '#35506c', '#4a6a82', '#658698', '#88a6ae'], 1.4 + v * 2.2 - (y - 147) * 0.024, x, y)); }
    rr(g, 0, 147, 320, 1, '#22304c');
    for (const [x, y, w] of [[16, 153, 46], [96, 151, 58], [182, 155, 26], [286, 153, 40], [60, 176, 50], [250, 176, 46]]) for (let j = -2; j <= 2; j++) { const hw = w / 2 * Math.sqrt(1 - j * j / 7); rr(g, R0(x + w / 2 - hw), y + j, R0(hw * 2), 1, j === -2 ? '#cdeeff' : j < 1 ? '#7cb4e0' : '#5a90c4'); if (!j) rr(g, R0(x + w * 0.3), y, R0(w * 0.24), 1, '#e8f8ff'); }
    for (let i = 0; i < 54; i++) { const x = R0(B.hash(i, 1, 3) * 318), y = 150 + R0(B.hash(i, 2, 3) * 28), w = 2 + R0(B.hash(i, 3, 3) * 3); rr(g, x, y, w, 1, ['#a8bcc4', '#c8b8d0', '#8ca4b4'][i % 3]); rr(g, x, y + 1, w, 1, '#1c2c44'); }
    for (const [x, y] of [[40, 158], [132, 158], [300, 162], [88, 160]]) { for (const d of [-3, 0, 3]) line(x, y, x + d, y - 6 - (d ? 0 : 2), (a, b) => dot(g, a, b, WEED[2])); }
    steps(g);
  };
  const poolFull = (g) => {
    const B = P(); jadeSky(g); const src = paper(jadeSky);
    B.ditherGrad(g, 139, 180, ['#8ac4ee', '#6aa4dc', '#4a7ebc', '#3a66a4']);
    // 倒影：欄杆、宮闕、星空整個翻過來，越近越暗、一行一行有一點晃
    for (let y = 139; y < 180; y++) { const sy = 138 - (y - 139) * 1.86; g.save(); try { for (const [d, a] of [[0, 0.86 - (y - 139) * 0.004], [-1, 0.45]]) { g.globalAlpha = a; g.drawImage(src, 0, R0(sy) + d, 320, 1, y % 9 === 4 ? 1 : 0, y, 320, 1); } g.globalAlpha = 0.2 + (y - 139) * 0.004; rr(g, 0, y, 320, 1, '#5a9ae0'); } finally { g.restore(); } }
    rr(g, 0, 139, 320, 1, '#dff4ff');
    for (let i = 0; i < 40; i++) { const x = R0(B.hash(i, 5, 7) * 300), y = 142 + R0(B.hash(i, 6, 7) * 36), w = 5 + R0((y - 140) * 0.35 * B.hash(i, 7, 7)); g.save(); g.globalAlpha = 0.55; rr(g, x, y, w, 1, i % 3 ? '#cdeaff' : '#ffffff'); g.restore(); }
    for (const [x, y] of [[26, 152], [120, 154], [300, 156], [170, 148]]) { rr(g, x - 6, y + 1, 13, 1, '#1c4a58'); rr(g, x - 5, y, 11, 1, '#3c9478'); rr(g, x - 3, y - 1, 7, 1, '#64bc94'); B.ditherGlow(g, x, y - 4, 8, '#ffd0ec', 0.36); for (const [a, b, w, c] of [[-3, -3, 7, '#f29cb8'], [-2, -5, 5, '#ffd6e2'], [-1, -6, 3, '#ffffff']]) rr(g, x + a, y + b, w, 2, c); dot(g, x, y - 4, '#ffe890'); }
    steps(g);
  };
  nail('w3', { boss: 'xiadragon', face: [230, 65, 22, 43], top: 22, lift: 17, tilt: -14, dur: 2.4, to: 206,
    look: /往池子正中央看去/, wipe: /把纏在上頭的水草扯開/, push: /踩著池底的石頭走過去/, sink: /石柱一寸一寸沉回池底/, after: /池水從四面八方漲了回來/, afterDur: 2.6, fill: true,
    shaft: jadeShaft, base: jadeBase, back: poolDry, back2: poolFull, bits: ['#287050', '#4a9a6c', '#88ce94'], dust: ['#cdeeff', '#9cd8f4', '#ffffff'],
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.w3.face; rr(g, fx, fy, fw, fh, WEED[0]); for (let i = 0; i < 19; i++) { const x0 = fx - 4 + i * 1.7, y0 = fy - 5 + (i * 7) % 6, n = fh + 2 + (i * 11) % (i < 7 ? 5 : 13); for (let k = 0; k < n; k++) { const x = R0(x0 + Math.sin(k * 0.17 + i * 1.9) * 2.2), w = k < n - 5 ? 2 : 1; for (let a = 0; a < w; a++) dot(g, x + a, y0 + k, flat(WEED, 2.2 + Math.sin(k * 0.35 + i) * 0.9 + (a ? -1 : 0.7) - (x - CX) * 0.05)); if (k % 6 === i % 6) { dot(g, x - 1, y0 + k, WEED[3]); dot(g, x + 2, y0 + k - 1, WEED[2]); } } } },
    live: (g, t, q, layer) => {
      const e = q.after, S = layers('w3'), top = R0(182 - 43 * e * (2 - e));
      if (!layer) {
        if (e > 0) { g.drawImage(S.back2, 0, top, 320, 180 - top, 0, top, 320, 180 - top); if (e < 1) { rr(g, 0, top, 320, 1, '#ffffff'); rr(g, 0, top + 1, 320, 1, '#bfe6ff'); for (let i = 0; i < 26; i++) rr(g, (i * 47 + R0(t * 60)) % 320, top - 1 - (i % 2), 3, 1, '#e8f8ff'); } }
        return;
      }
      if (e > 0) {   // 水漫過石座
        g.save(); try { const y0 = Math.max(160, top); g.globalAlpha = 0.7; if (y0 < 180) g.drawImage(S.back2, 180, y0, 124, 180 - y0, 180, y0, 124, 180 - y0); if (y0 < 168) rr(g, CX - 25, y0, 50, 1, '#e8f8ff'); for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.globalAlpha = (1 - ph) * 0.8 * e; for (let a = 0; a < 6.28; a += 0.08) { const s = Math.sin(a); if (s < 0) continue; dot(g, R0(CX + Math.cos(a) * (24 + ph * 30)), R0(162 + s * (4 + ph * 7)), '#e8f8ff'); } } } finally { g.restore(); }
      }
    },
    seam: (g) => { for (let y = 0; y < 180; y++) for (let i = 0; i < 32; i++) { const u = i / 31; dot(g, 12 + i, y, tone(JADE.map((c) => P().mix(c, '#2a1c54', 0.42)), 5.6 - Math.abs(u - 0.28) * 5.4 + (P().vnoise(i * 0.12, y * 0.05, 4) - 0.5) * 1.2, i, y)); } for (const y of [20, 148]) { rr(g, 9, y, 38, 8, JADE[3]); rr(g, 9, y, 38, 1, JADE[6]); rr(g, 9, y + 7, 38, 1, JADE[0]); rr(g, 9, y + 3, 38, 2, GOLD[2]); rr(g, 9, y + 3, 18, 1, GOLD[4]); } for (let y = 40; y < 140; y++) { const b = Math.cos(y * 0.075); if (b > -0.2) for (let k = -3; k < 4; k++) dot(g, R0(28 + Math.sin(y * 0.075) * 13) + k, y, flat(PINK.map((c) => P().mix(c, '#2a1c54', 0.35)), 2.6 - k * 0.4 - ((y + k) % 4 === 0 ? 1 : 0))); } } });
})();

;
// ===== [v214seat] 坐姿：真的坐在椅子上，和盤腿坐在地上 =====
// 用途：作者 2026-12-26「『坐下』的動作請改進，讓人物是真的坐著，例如客棧裡跟坐在後院的這個椅子上。席地而坐則是另外的動作」。
//   以前劇情裡的坐下跟跪下是同一個姿勢（kneel），店裡的客人、夜裡圍著桌子的夥伴、後院歇著的人則是直直站在凳子上。
//   ・Seat214.draw(g, e, 座位, 做到幾成, 原本的畫法)：腰以下換成坐著的大腿、小腿、鞋，臉、頭髮、手上的動作照原本的畫法（眨眼、呼吸、吃飯、打算盤都在）。
//     原本的畫法（Idle55.draw、Life32.drawAct、Move191.upper）看到 Seat214.cur 就只畫胸口以上、不畫腳和影子、不自己翻面。
//   ・座位：{ x, y } 人的位置（跟站著一樣是腳底）、gy 鞋底在 y 下面幾點、h 大腿底下到鞋底幾點（椅子越高越大）、
//     k 坐法（'side' 側坐，腿朝 f 那一邊；'front' 正面坐；'floor' 盤腿坐在地上）、f 腿朝哪邊（1 右、-1 左）、
//     z 排前後用的 y（坐在桌子後面那一排的人要畫在凳子前面）、own 自己帶一張小凳子、hang 腳懸空（屋簷、船邊，沒有影子）。
//   ・誰會坐：店裡的客人（Seat214.of）、夜裡在桌邊的夥伴和後院石凳上的人（名單裡的 e.seat214）、劇情裡的 ['sit', 誰] 和 ['floor', 誰]（art-07 的 v140stage）。
//   ・新的場景有椅子：在 Seat214.PLACE 加一行，劇情裡的 ['sit', 誰] 就會自己找到。
const Seat214 = {
  cur: null,   // 正在畫哪一個座位上的人
  DUR: 0.32,   // 坐下來的過渡時間（秒）
  // 坐著也能做的招牌動作；其他的（練劍、打鐵、撒網……）要站起來
  SITS: { gobble: 1, pipa: 1, gavel: 1, brew: 1, abacus: 1, beads: 1, carve: 1, foxfire: 1, sprout: 1, mirror: 1, jar: 1, hourglass: 1, gear: 1, taste: 1, pound: 1, lantern: 1, bell: 1, juggle: 1, stir: 1, e_rice191: 1, e_pick191: 1, e_cup191: 1, g4polish: 1, mend: 1 },
  // 腰以下的樣子，字母跟人物圖一樣（charPalette），每排 18 個字（第 9 欄對準人物中心 x）。
  // 身體照原本的人物圖畫到第 13 列（保留胸口、手臂、長髮與腰帶），蓋在 lap0 上面，大腿、小腿和鞋照 Q 版二頭身比例接在腰下。
  LOW: {
    side: {
      lap0: '....kLcccccLLk....',
      lap1: '....kLccccLLck....',
      knee: '....kCCk..kPpk....',
      under: '....kCCk..kCck....',
      shin: '..........kPpk....',
      shoe: '..........oFFfo...',
      shoeUp: '..........oFfo....',
    },
    front: {
      lap0: '...kLLccccccLLk...',
      lap1: '...kLccCkkCccLk...',
      under: '....kCCk..kCCk....',
      shin: '.....kPk..kPk.....',
      shoe: '....oFfo..ofFo....',
    },
    low: [
      '...kLLccccccLLk...',
      '...kCCpk..kpCCk...',
      '....oFfo..ofFo....',
    ],
    edge: {
      0: ['....kLccccccLk....', '....kLLcCCcLLk....', '.....kPk..kPk.....', '.....oFo..oFo.....'],
      L: ['....kLccccccLk....', '....kLLcCCcLLk....', '.....oFo..kPk.....', '..........oFo.....'],
      R: ['....kLccccccLk....', '....kLLcCCcLLk....', '.....kPk..oFo.....', '.....oFo..........'],
    },
    floor: [
      '...kLLccccccLLk...',
      '...kCCcPppPcCCk...',
      '....kkofFFfokk....',
    ],
  },
  lowH(s) {
    if (s.k === 'floor' || s.k === 'low') return 3;
    if (s.k === 'edge') return 4;
    return Math.max(4, Math.min(6, s.h || 4));
  },
  low(look, id, k, h, swing) {
    const sw = swing || 0;
    const key = 'seat214:' + (id || '') + ':' + k + h + ':' + sw + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const L = Seat214.LOW[k] || Seat214.LOW.front;
    let rows;
    if (k === 'floor' || k === 'low') rows = L;
    else if (k === 'edge') rows = L[sw] || L[0];
    else {
      const H = Math.max(4, Math.min(6, h || 4));
      if (k === 'side') {
        rows = H <= 4
          ? [L.lap0, L.lap1, sw ? L.under : L.knee, sw ? L.shoeUp : L.shoe]
          : [L.lap0, L.lap1, L.under, ...Array(H - 4).fill(L.shin), sw ? L.shoeUp : L.shoe];
      } else {
        rows = H <= 4
          ? [L.lap0, L.lap1, L.shin, L.shoe]
          : [L.lap0, L.lap1, L.under, ...Array(H - 4).fill(L.shin), L.shoe];
        if (sw === 'L' || sw === 'R') {
          rows = rows.slice();
          const a = rows[rows.length - 2], b = rows[rows.length - 1];
          rows[rows.length - 2] = sw === 'L' ? '....oFfo' + a.slice(8) : a.slice(0, 10) + 'ofFo....';
          rows[rows.length - 1] = sw === 'L' ? '........' + b.slice(8) : b.slice(0, 10) + '........';
        }
      }
    }
    const c = PX.fromRows(rows.map((r) => r.slice(0, 18).padEnd(18, '.')), charPalette(look, id || undefined));
    PX.cache.set(key, c);
    return c;
  },
  // 上半身（第 0～13 列，第 13 列疊在 lap0 上）往下移幾點（跟站著比）
  dy(s) { return (s.gy || 0) + 5 - Seat214.lowH(s); },
  // 排前後用的 y
  z(e) { const s = e && (e.pose === 'sit' ? e.seat : Seat214.of(e)); return s && s.z != null ? s.z : e.y; },
  // 桌子 t 的第 k 個座位。左右兩張和八人圓桌斜側側坐、朝著桌子；上下的正面坐（桌子與凳子在 Sim.draw 分開排前後，上面那排的人下半身自然藏在桌面後面）
  table(t, k) {
    const q = Sim.seatPos(t, k); if (!q) return null;
    const side = k < 2 || (t.seats >= 8 && k >= 4), back = q.y < t.y;
    return { x: q.x, y: q.y, gy: back && t.seats < 8 ? 3 : 2, h: 4, k: side ? 'side' : 'front', f: q.x > t.x ? -1 : 1, t: 1 };
  },
  // 平常（不是演劇情的時候）這個人坐在哪裡；沒有坐著就是 null
  of(e) {
    if (!e || e.st140 || e.moving || (e.path && e.path.length) || (e.carry && e.carry.length)) return null;
    const h = e.seat214;
    if (h && Math.abs(e.x - h.x) < 1.5 && Math.abs(e.y - h.y) < 1.5) return h;
    const p = e.party, t = p && p.table;
    if (!t || (p.state !== 'ordering' && p.state !== 'waitFood' && p.state !== 'eating')) return null;
    const c = e._st214;
    if (c && c.t === t && c.x === e.x && c.y === e.y) return c.s;
    let s = null;
    for (let k = 0; k < t.seats && !s; k++) { const q = Sim.seatPos(t, k); if (q && Math.abs(q.x - e.x) < 3 && Math.abs(q.y - e.y) < 3) s = Seat214.table(t, k); }
    e._st214 = { t, x: e.x, y: e.y, s };
    return s;
  },
  // 背景裡畫好的椅子（桌子旁邊的不用寫）
  PLACE: {
    rest: () => (G && G.innLevel >= 2 ? [{ x: 268, y: 118, gy: 0, h: 5, k: 'side', f: 1 }, { x: 300, y: 118, gy: 0, h: 5, k: 'side', f: -1 }] : [{ x: 284, y: 112, gy: 0, h: 5, k: 'front' }]),
    autumn_peak: () => [[134, 157, 1], [142, 168, 1], [165, 172, 0], [188, 168, -1], [196, 157, -1]].map(([x, y, f]) => ({ x, y: y + 5, gy: 0, h: 5, k: f ? 'side' : 'front', f: f || 1 })),
    mk_gate: () => [{ x: 23, y: 166, gy: 1, h: 5, k: 'front' }, { x: 36, y: 166, gy: 1, h: 5, k: 'front' }, { x: 254, y: 156, gy: 0, h: 4, k: 'side', f: 1 }, { x: 298, y: 156, gy: 0, h: 4, k: 'side', f: -1 }],
  },
  // 搬進來的椅子：['put', 'p:stool', …] 這些道具，椅面高度與坐法
  PROP: {
    stool: { h: 5, k: 'side', free: 1 },
    g4stool: { h: 5, k: 'side', free: 1 },
    chair: { h: 6, gy: 1, k: 'front' },
    g4chair: { h: 6, gy: -1, k: 'side', f: 1 },
  },
  // 這個場景的每一個座位
  list(sc, ents) {
    const out = [];
    if (sc === 'f1' || sc === 'f2') { for (const t of Stage140.tablesNow()) if ((t.x >= SCENE.F2) === (sc === 'f2')) for (let k = 0; k < t.seats; k++) { const s = Seat214.table(t, k); if (s) out.push(s); } }
    else if (Seat214.PLACE[sc]) out.push(...Seat214.PLACE[sc]());
    for (const p of ents || []) {
      const m = !p.gone && typeof p.id === 'string' && /^p:([a-z0-9]+)/.exec(p.id);
      const cfg = m && (Seat214.PROP[m[1].replace(/_?\d+$/, '')] || Seat214.PROP[m[1]]);
      if (cfg) out.push(Object.assign({ x: Math.round(p.x), y: Math.round(p.y), gy: 0, z: p.y + 0.4 }, cfg));
    }
    return out;
  },
  // 離 (x, y) 最近、還沒有人坐的椅子
  near(sc, ents, e, x, y, r) {
    let b = null, bd = r;
    for (const s of Seat214.list(sc, ents)) {
      const d = Math.hypot(s.x - x, (s.y - y) * 1.2);
      const mine = Math.hypot(s.x - e.x, s.y - e.y) < 1.5;   // 劇情把這個人直接擺在這張椅子上：原本待命坐在這裡、還沒輪到的人不算
      if (d <= bd && !ents.some((q) => q !== e && !q.gone && !q.leaving && !(mine && q.home && !q.acted) && !(q.path && q.path.length) && q.pose === 'sit' && q.seat && q.seat.x === s.x && q.seat.y === s.y && Math.hypot(q.x - s.x, q.y - s.y) < 3)) { b = s; bd = d; }
    }
    return b;
  },
  // 胡九娘坐著時，身後露出的蓬鬆白狐尾（原本畫在第 14～15 列，坐下時補回身後並隨呼吸微擺）
  tail(g, look, tx, baseY, f, side, t, s) {
    const pal = charPalette(look, 'jiu'), wag = Math.sin(t * 2.4 + s * 6) > 0.55 ? -1 : 0;
    const dir = side ? -f : 1, ox = tx + dir * 4, oy = baseY - 5 + wag;
    const P = (c, dx, dy) => { g.fillStyle = c; g.fillRect(ox + dx * dir, oy + dy, 1, 1); };
    P(pal.j, 1, -1); P(pal.j, 2, -1); P(pal.j, 3, 0); P(pal.j, 3, 1); P(pal.j, 2, 2); P(pal.j, 1, 2);
    P(pal.w, 2, 0); P(pal.a, 1, 0); P(pal.a, 2, 1); P(pal.g, 1, 1);
  },
  // 坐著時的自然小動作：屋脊／船邊偶爾輕輕晃腳，焦急的客人輕點一下鞋尖
  footSwing(e, s, k) {
    if (k < 0.92) return 0;
    const t = typeof ANIM !== 'undefined' ? ANIM.t : (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
    const sd = typeof Idle55 !== 'undefined' ? Idle55.seed(e) : 0.37;
    if (s.hang && s.k === 'edge') {
      const ph = (t + sd * 9) % 3.6;
      if (ph < 0.45) return 'L';
      if (ph > 1.8 && ph < 2.25) return 'R';
      return 0;
    }
    if (e._i191 === 'fidget' && !s.hang && (s.k === 'front' || s.k === 'side')) {
      const ph = (t + sd * 9) % 3.6;
      if (ph < 0.16 || (ph > 0.34 && ph < 0.5)) return s.k === 'side' ? 'R' : (sd > 0.5 ? 'R' : 'L');
    }
    return 0;
  },
  // k：坐下去的動作做到幾成（0～1）；fn：照原本的畫法畫這個人（沒有給就畫不動的）
  draw(g, e, s, k, fn) {
    const R = Math.round, x = R(s.x), y0 = R(s.y), sole = y0 + (s.gy || 0), look = e.look, img = getCharSprite(look, e.id).idle;
    const f0 = s.f === -1 ? -1 : 1;
    const f = s.free ? (e.st140 ? (e.face === -1 ? -1 : 1) : e.flip ? -1 : f0) : f0;
    const face = e.st140 ? (e.face === -1 ? -1 : 1) : e.flip ? -1 : e.face ? (e.face < 0 ? -1 : 1) : f;
    const al = e.alpha != null && e.alpha < 1 ? Math.max(0, e.alpha) : 1;
    const tx = s.k === 'side' ? x - f : x;
    const flipAt = (px, d) => { if (d < 0) { g.translate(px * 2, 0); g.scale(-1, 1); } };
    // 自帶小凳子：對準臀部中心 tx，凳腳跟鞋底貼齊；剛坐下時淡入
    if (s.own) { g.globalAlpha = al * (k < 0.25 ? k / 0.25 : 1); Inn201.stool(g, tx - 3, sole - 4, 1); g.globalAlpha = 1; }
    // 第一段（k < 0.30）：屈膝下蹲準備坐下，腰身自然重疊不露縫
    if (k < 0.3) {
      const u = k / 0.3, sx = R(x + (tx - x) * u), py = R(y0 + (s.hang ? 0 : Math.min(1, s.gy || 0)) * u), drop = u > 0.35 ? 1 : 0;
      g.save();
      try {
        g.globalAlpha = al;
        if (!s.hang && !look.noshade) { g.fillStyle = 'rgba(0,0,0,0.24)'; g.fillRect(sx - 4, py - 1, 8, 2); }
        flipAt(sx, face);
        g.drawImage(img, 0, 13, 12, 5, sx - 6, py - 5 + drop, 12, 5 - drop);
        g.drawImage(img, 0, 0, 12, 14, sx - 6, py - 18 + drop, 12, 14);
      } finally { g.restore(); }
      return;
    }
    // 第二～四段：整體降到椅面（無縫）→ 輕微落座緩衝 → 坐穩開始日常動作
    const lift = k < 0.48 ? -1 : 0, settle = k >= 0.68 && k < 0.88 ? 1 : 0;
    const dy = Seat214.dy(s), low = Seat214.low(look, e.id, s.k, s.h, Seat214.footSwing(e, s, k));
    const upperY = y0 + dy + lift + settle, isJiu = e.id === 'jiu' || (look && look._cid === 'jiu');
    g.save();
    try {
      g.globalAlpha = al;
      if (!s.hang && !look.noshade) {
        g.fillStyle = 'rgba(0,0,0,0.22)';
        if (s.k === 'floor') g.fillRect(x - 6, sole - 1, 12, 2);
        else if (s.k === 'side') g.fillRect(x + (f > 0 ? -4 : -6), sole - 1, 10, 2);
        else g.fillRect(x - 5, sole - 1, 10, 2);
      }
      if (isJiu) { const t = typeof ANIM !== 'undefined' ? ANIM.t : 0; Seat214.tail(g, look, tx, upperY, f, s.k === 'side', t, typeof Idle55 !== 'undefined' ? Idle55.seed(e) : 0.3); }
      if (s.k === 'side') flipAt(x, f);
      g.drawImage(low, x - 9, sole - low.height + lift);
    } finally { g.restore(); }
    const X = e.x, Y = e.y;
    g.save();
    try {
      flipAt(tx, face);
      if (fn && k >= 0.9 && al === 1 && !e.bend) { e.x = tx; e.y = upperY; Seat214.cur = s; fn(); }
      else {   // 坐下途中、淡入淡出、點頭、行禮：保留胸口與腰帶（第 0～13 列）
        const b = Math.min(2, e.bend || 0), cut = e.bendHead ? 8 : 10, t = upperY - 18;
        g.globalAlpha = al;
        g.drawImage(img, 0, cut, 12, 14 - cut, tx - 6, t + cut, 12, 14 - cut);
        g.drawImage(img, 0, 0, 12, cut, tx - 6 + (b > 1 && !e.bendHead ? 1 : 0), t + b, 12, cut);
      }
    } finally { Seat214.cur = null; e.x = X; e.y = Y; g.restore(); }
  },
};
if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(() => {   // 排在 v44b（40 毫秒）後面、v140stage（500 毫秒）前面，跟分層表一致
  if (typeof Sim === 'undefined' || !Sim.drawEntity) return;
  const d0 = Layers.below('Sim.drawEntity', 'v214seat', Sim);
  Layers.add('Sim.drawEntity', 'v214seat', function (g, e) {
    if (Seat214.cur) return d0.apply(this, arguments);
    if (e && !e.st140 && (e.moving || (e.path && e.path.length))) { e._wasWalk214 = true; e._sit214T = 0; return d0.apply(this, arguments); }
    const s = Seat214.of(e);
    if (!s || typeof getCharSprite !== 'function' || (e.alpha != null && e.alpha <= 0)) return d0.apply(this, arguments);
    let k = 1;
    if (e.party && !e.seat214) {
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      if (e._wasWalk214) { e._sit214T = t; e._wasWalk214 = false; }
      if (e._sit214T) { k = Math.min(1, Math.max(0, (t - e._sit214T) / Seat214.DUR)); if (k >= 1) e._sit214T = 0; }
    }
    Seat214.draw(g, e, s, k, () => d0.apply(this, arguments));
  }, Sim);
}, 100));
// 坐著補網：漁網攤在腿上、拖到地上，竹梭子穿過去再拉緊。演出表寫 ['loop', 誰, 'mend']
if (typeof Life32 !== 'undefined' && Life32.ACTS) Life32.ACTS.mend = {
  P: 2.4,
  body(k) { return { hide: 'LR', hy: k > 0.1 && k < 0.8 ? 1 : 0 }; },
  front(d) {
    const R = Math.round, k = d.k, N = '#d8d0b0', M = '#a8a084';
    for (let y = -5; y <= 0; y++) { const x1 = y < -3 ? 9 : 10 + (y + 3) * 2; for (let x = y < -3 ? 1 : 4; x <= x1; x++) { const a = (x + y + 60) % 4 === 0, b = (x - y + 60) % 4 === 0; if (a || b) d.f(a && b ? '#f4eed4' : x > 9 ? M : N, x, y); } }
    for (const x of [8, 12, 16]) d.f('#b8643a', x, 0, 2, 1);
    d.arm('L', 2, -5);
    const u = k < 0.35 ? k / 0.35 : k < 0.5 ? 1 : k < 0.7 ? 1 - (k - 0.5) / 0.2 : 0, x = 5 + R(u * 3), y = -6 - R(k >= 0.5 && k < 0.9 ? 3 * Math.sin((k - 0.5) / 0.4 * Math.PI) : 0);
    if (y < -6) d.u('#f4eed4', x, y + 1, 1, -5 - y);
    d.arm('R', x, y); d.u('#8a5a2c', x + 1, y, 3, 1); d.u('#d0a060', x + 1, y - 1, 2, 1);
  },
};

// ===== [v233cgfx] 劇情 CG 的動態特效：33 段各自的光、火、熱氣、水、雪、鏡子裡的人影 =====
// 用途：作者 2026-12-28「把試播過的 33 段放進遊戲」。圖在 img/cg/（320×180 的像素圖），特效也一格一格畫，用同樣的網點，不用平滑的光
//  ・每張圖寫在 CG 裡：prep 先把圖分好（尾巴、天空、月亮、燈籠……），draw 每秒畫 12 張；sex: 1 是男女主角各一張
//  ・特效零件：glow 一圈光、flame 狐火、wick 燈火、steam 熱氣、ripple 讓畫好的熱氣和旗子晃、leaves 落葉松針、motes 光裡的灰塵、fog 霧、wave 草浪水光、tears 眼淚、twinkle 星星、tint 整片變亮
//  ・cold: 冬天的後院有積雪，槐伯、青苗、阿蓮各多一張雪景（檔名接 -w），由 Cg233 看季節換
//  ・劇情演到某一句時給一個記號（S.cue.名稱 = 開始的時間），特效照著變。哪一句給哪個記號寫在 ui-07.js 的 Cg233.T
const CGFX = (() => {
  const W = 320, H = 180, N = W * H, FPS = 12;
  const B8 = (() => { const f = (n) => n === 1 ? [[0]] : (() => { const a = f(n / 2), m = n / 2, o = []; for (let y = 0; y < n; y++) { o.push([]); for (let x = 0; x < n; x++) o[y].push(4 * a[y % m][x % m] + [[0, 2], [3, 1]][(y / m) | 0][(x / m) | 0]); } return o; })(); const b = f(8), r = new Float32Array(64); for (let i = 0; i < 64; i++) r[i] = (b[i >> 3][i & 7] + 0.5) / 64; return r; })();
  const bay = (x, y) => B8[(y & 7) * 8 + (x & 7)], cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
  const hs = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, mod = (a, b) => ((a % b) + b) % b;
  const wob = (t, i) => 0.5 + 0.5 * (0.6 * Math.sin(t * 2.3 + i * 1.7) + 0.4 * Math.sin(t * 5.1 + i * 4.1));   // 火光的忽明忽暗
  const mix = (o, i, c, a) => { i *= 4; o[i] += (c[0] - o[i]) * a; o[i + 1] += (c[1] - o[i + 1]) * a; o[i + 2] += (c[2] - o[i + 2]) * a; };
  const add = (o, i, c, a) => { i *= 4; o[i] += c[0] * a; o[i + 1] += c[1] * a; o[i + 2] += c[2] * a; };
  const dot = (o, x, y, c, a = 1) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) mix(o, y * W + x, c, a); };
  // 一圈光：分四階，階和階之間用網點過渡
  const glow = (o, cx, cy, r, c, s, ok) => { for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) { const d = Math.hypot(x - cx, y - cy) / r; if (d >= 1) continue; const i = y * W + x; if (ok && !ok[i]) continue; const q = Math.floor(s * (1 - d) * 4 + bay(x, y)) / 4; if (q > 0) add(o, i, c, q); } };
  // 小火苗：三張輪流
  const FL = [['..1..', '..1..', '.121.', '.121.', '12321', '12321', '.232.', '..1..'], ['.....', '.1...', '.12..', '.121.', '12321', '12321', '.232.', '..1..'], ['...1.', '...1.', '..21.', '.121.', '12321', '12321', '.232.', '..1..']];
  const FS = [['.1.', '.2.', '121', '232', '.2.'], ['1..', '12.', '121', '232', '.2.'], ['..1', '.21', '121', '232', '.2.']];
  const FC = { 1: [74, 118, 220], 2: [142, 200, 255], 3: [246, 252, 255] };
  const flame = (o, x, y, t, big, a, seed) => { const F = (big ? FL : FS)[Math.floor(t * 7 + seed * 1.7) % 3], w = F[0].length, h = F.length; for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) { const c = F[j][k]; if (c !== '.' && a > bay(k + seed * 3, j)) dot(o, x - (w >> 1) + k, y - h + 1 + j, FC[c]); } };
  const lum = (p, i) => p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11;
  // 沿著折線走
  const walk = (R, f) => { let L = 0; const T = []; for (let k = 0; k < R.length - 1; k++) { const [a, b] = R[k], [c, d] = R[k + 1], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let j = 0; j < n; j++) T.push([a + (c - a) * j / n, b + (d - b) * j / n]); } L = T.length; T.forEach(([x, y], i) => f(Math.round(x), Math.round(y), i / L)); };

  const CG = {
    jiu: {
      C: [186, 112],   // 尾巴的根
      TIP: [[91, 130], [87, 86], [101, 54], [146, 27], [236, 21], [275, 50], [288, 88], [272, 139]],   // 八條尾巴的尖，左下數到右下
      prep(S) {
        const P = S.base, C = this.C, soft = new Uint8Array(N);
        const box = (x, y) => (x > 166 && x < 213 && y < 78);   // 頭和頭髮不算尾巴
        for (let y = 18; y < 152; y++) for (let x = 80; x < 300; x++) { const i = y * W + x, r = P[i * 4], g = P[i * 4 + 1], b = P[i * 4 + 2], l = lum(P, i); if (l > (y > 104 ? 150 : 128) && b - r < 30 && r - b < 14 && !box(x, y) && !(x > 160 && x < 206 && y > 76)) soft[i] = 1; }
        const tail = new Uint8Array(N), st = []; for (let i = 0; i < N; i++) if (soft[i] && !tail[i]) { const R = [i]; tail[i] = 1; for (let k = 0; k < R.length; k++) for (const d of [1, -1, W, -W]) { const j = R[k] + d; if (soft[j] && !tail[j]) { tail[j] = 1; R.push(j); } } if (R.length < 60) for (const j of R) tail[j] = 2; }
        for (let i = 0; i < N; i++) if (tail[i] === 2) tail[i] = 0;
        const red = (i) => P[i * 4] > P[i * 4 + 2] + 34 && P[i * 4] > P[i * 4 + 1] + 26, moonish = (i) => P[i * 4] > 205 && P[i * 4 + 1] > 185 && P[i * 4 + 2] < 180 && P[i * 4 + 2] > 100;
        const grow = (m) => { const o = m.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!m[i] && (m[i - 1] || m[i + 1] || m[i - W] || m[i + W])) o[i] = 1; } return o; };
        const disc = (x, y) => Math.hypot(x - 157, y - 40), pmoon = (i) => P[i * 4] > 226 && P[i * 4 + 1] > 206 && P[i * 4 + 2] < 176, psky = (i) => P[i * 4 + 2] > P[i * 4] + 12 && lum(P, i) < 84;
        const g1 = grow(tail), g2 = grow(g1), man = new Uint8Array(N);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (tail[i]) continue;
          if (red(i) && !moonish(i) && x > 108 && x < 246 && (y > 74 || x > 156)) man[i] = 1; if (box(x, y) && !pmoon(i) && !(psky(i) && !g1[i - 1]) && disc(x, y) < 60) man[i] = 1;
          if (x > 156 && x < 226 && y > 74 && y < 112) man[i] = 1; if (x > 146 && x < 168 && y > 58 && y < 90 && !pmoon(i) && !g1[i]) man[i] = 1; if (x > 148 && x < 160 && y > 60 && y < 90 && red(i)) man[i] = 1; }
        // 尾巴後面的背景：天空照同一列遠處的顏色、月亮是一整片；山和瓦從外面往裡補
        const bg = P.slice(), known = new Uint8Array(N), copy = (j, i) => { for (let k = 0; k < 3; k++) bg[j * 4 + k] = P[i * 4 + k]; }; let Q = [];
        for (let y = 0; y < 72; y++) for (let x = 0; x < W; x++) { const i = y * W + x; known[i] = 1; if (man[i] || (!g2[i] && (psky(i) || pmoon(i)))) continue; if (disc(x, y) < 32.6) copy(i, 22 * W + 157); else { for (let d = 0; d < 60; d++) { const c = mod(x + (x < 157 ? -90 : 80) + d * (d & 1 ? 1 : -1), W), j = y * W + c; if (psky(j) && !g2[j] && !man[j]) { copy(i, j); break; } } } }
        for (let i = 72 * W; i < N; i++) if (!g2[i] && !man[i] && !pmoon(i) && (i > 104 * W || psky(i))) { known[i] = 1; Q.push(i); }
        for (let x = 0; x < W; x++) if (psky(71 * W + x)) Q.push(71 * W + x);
        while (Q.length) { const R = []; for (const i of Q) { const x = i % W; for (const d of [x < W - 1 ? 1 : 0, x > 0 ? -1 : 0, W, -W]) { const j = i + d; if (d && j >= 0 && j < N && !known[j]) { known[j] = 1; for (let k = 0; k < 3; k++) bg[j * 4 + k] = bg[i * 4 + k]; R.push(j); } } } Q = R; }
        // 尾巴的深色邊跟著尾巴動
        for (let i = 0; i < N; i++) if (g1[i] && !tail[i] && !man[i]) { const d = Math.abs(P[i * 4] - bg[i * 4]) + Math.abs(P[i * 4 + 1] - bg[i * 4 + 1]) + Math.abs(P[i * 4 + 2] - bg[i * 4 + 2]); if (d > 26 && !pmoon(i)) tail[i] = 1; }
        const sky = new Uint8Array(N), moon = new Uint8Array(N); let nm = 0;
        for (let y = 0; y < 106; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (man[i]) continue; if (bg[i * 4] > 160 && bg[i * 4 + 2] < 200 && Math.hypot(x - 157, y - 40) < 37) { moon[i] = 1; nm++; } else if (bg[i * 4 + 2] > bg[i * 4] + 14) sky[i] = 1; }
        const ro = new Float32Array(N), th = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ro[y * W + x] = Math.hypot(x - C[0], y - C[1]); th[y * W + x] = Math.atan2(x - C[0], C[1] - y); }
        Object.assign(S, { tail, man, bg, sky, moon, nm, ro, th, amp: 1, cov: 0 });
      },
      draw(S, t, o) {
        const { base: P, tail, man, bg, sky, moon, ro, th } = S, q = S.cue, on = (k) => q[k] !== undefined ? t - q[k] : -1;
        // 尾巴擺多大：第一句掃得大一點，被叫到的時候停一下
        const goal = on('ninth') >= 0 ? 0.45 : on('count') >= 0 ? 0.6 : on('seen') >= 0 ? (on('seen') < 1.1 ? 0.12 : 0.8) : 1.5; S.amp += (goal - S.amp) * 0.12; S.ph = (S.ph || 0) + (S.amp > 1 ? 2.2 : 1.5) / FPS;
        // 薄雲：遮到月亮的時候整張圖暗一點
        const cs = on('away') >= 0 ? 1 : 0, CL = [[mod(30 + t * 3.1, 460) - 70, 26, 34, 5], [mod(250 + t * 2.3, 480) - 80, 47, 42, 4], [mod(390 + t * 3.8, 520) - 100, 14, 30, 4]];
        if (cs) CL.push([60 + (t - q.away) * 11, 40, 62, 15]);
        const cloud = (x, y) => { let m = 0; for (const [cx, cy, a, b] of CL) for (let k = -1; k < 2; k++) { const X = (x - cx - k * a * 0.62) / (a * (k ? 0.55 : 0.75)), Y = (y - cy - (k ? 1.5 : 0) + Math.sin(x * 0.3) * 0.7) / (b * (k ? 0.7 : 1)); m = Math.max(m, 1 - X * X - Y * Y); } return m; };
        let hit = 0; const pulse = 0.62 + 0.14 * Math.sin(t * 0.8), dim = 1 - 0.2 * S.cov;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let src = man[i] ? P : bg; for (let k = 0; k < 3; k++) o[i * 4 + k] = src[i * 4 + k]; o[i * 4 + 3] = 255;
          if (sky[i] || moon[i]) {
            if (sky[i]) { const d = Math.hypot(x - 157, y - 40) - 33, v = d < 46 ? (1 - Math.max(0, d) / 46) * pulse * (1 - 0.55 * S.cov) : 0, n = Math.floor(v * 4 + bay(x, y)) / 4; if (n > 0) add(o, i, [64, 58, 34], n); }
            const c = cloud(x, y); if (c > 0 && c * 1.6 > bay(x, y)) { if (moon[i]) { hit++; mix(o, i, [128, 122, 124], c > 0.4 ? 0.62 : 0.36); } else mix(o, i, [66, 84, 118], c > 0.4 ? 0.5 : 0.3); }
          }
          // 瓦上的月光慢慢流過去
          if (y > 106 && !man[i] && !tail[i]) { const l = lum(P, i); if (l > 104 && Math.sin(x * 0.045 + y * 0.03 - t * 0.7) * 0.5 + 0.5 > 0.55 + bay(x, y) * 0.4) add(o, i, [16, 19, 24], 1); }
          // 尾巴：離根越遠擺得越多，每條慢半拍
          if (!man[i] && ro[i] < 132) { const r = ro[i], A = S.amp * 3.4 * Math.pow(r / 110, 1.8), d = A * Math.sin(S.ph - r * 0.022 + th[i] * 1.5), sx = Math.round(x - Math.cos(th[i]) * d), sy = Math.round(y - Math.sin(th[i]) * d), j = sy * W + sx; if (Math.abs(d) < 0.5 && !moon[i] && !sky[i]) { o[i * 4] = P[i * 4]; o[i * 4 + 1] = P[i * 4 + 1]; o[i * 4 + 2] = P[i * 4 + 2]; } else if (sx >= 0 && sy >= 0 && sx < W && sy < H && tail[j]) { o[i * 4] = P[j * 4]; o[i * 4 + 1] = P[j * 4 + 1]; o[i * 4 + 2] = P[j * 4 + 2]; } }
        }
        S.cov += (cl(hit / S.nm) - S.cov) * 0.15;
        if (S.cov > 0.02) for (let i = 0; i < N; i++) if (!moon[i]) { o[i * 4] *= dim - 0.05 * S.cov; o[i * 4 + 1] *= dim; o[i * 4 + 2] *= dim + 0.06 * S.cov; }
        // 星星一明一暗
        S.stars.forEach(([x, y, b], k) => { const i = y * W + x, v = Math.sin(t * (0.9 + hs(k, 3)) + k * 2.1); if (tail[i] || man[i] || cloud(x, y) > 0.2) return; mix(o, i, v > 0.3 ? [214, 226, 240] : v > -0.4 ? [140, 160, 190] : [70, 92, 130], 1); if (b && v > 0.86) for (const d of [1, -1, W, -W]) mix(o, i + d, [120, 142, 180], 0.6); });
        // 眨眼
        const bt = mod(t, 4.6); if (bt < 0.17 || (on('seen') >= 0 && on('seen') > 0.5 && on('seen') < 0.7)) { const s = [246, 218, 196], k = [70, 34, 40]; for (let x = 187; x < 191; x++) { dot(o, x, 39, s); dot(o, x, 41, s); dot(o, x, 40, k); } for (let x = 178; x < 182; x++) { dot(o, x, 42, s); dot(o, x, 44, s); dot(o, x, 43, k); } }
        // 狐火：平常三朵繞著飄；數尾巴的時候尾巴尖一朵一朵亮；問到少的那條，聚成一條影子又散掉
        const ct = on('count'), nt = on('ninth'), put = (x, y, big, a, s) => { glow(o, x, y - 2, big ? 21 : 13, [26, 52, 104], 0.85 * a * (0.8 + 0.2 * wob(t * 1.6, s))); flame(o, x, y, t, big, a, s); };
        const free = ct >= 0 ? 1 - ease(ct / 0.6) : 1, back = nt >= 0 ? ease((nt - 3.6) / 1) : 0, fa = Math.max(free, back);
        if (fa > 0.02) [[66, 104, 9, 5, 0], [300, 74, 7, 6, 2], [118, 158, 10, 3, 4]].forEach(([x, y, a, b, s], k) => put(x + Math.sin(t * 0.55 + s) * a, y + Math.sin(t * 0.9 + s * 1.3) * b, true, fa, k));
        if (ct >= 0) this.TIP.forEach(([x, y], k) => { const a = ease((ct - 0.35 - k * 0.3) / 0.25) * (nt >= 0 ? 1 - ease(nt / 0.7) : 1); if (a <= 0.02) return; const r = Math.hypot(x - 186, y - 112), T = Math.atan2(x - 186, 112 - y), d = S.amp * 3.4 * Math.pow(r / 110, 1.8) * Math.sin(S.ph - r * 0.022 + T * 1.5); put(x + Math.cos(T) * d, y + Math.sin(T) * d + 1, false, a, k + 5); const u = (ct - 0.35 - k * 0.3) / 0.5; if (u > 0 && u < 1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(o, x + dx * (3 + u * 5), y - 2 + dy * (3 + u * 5), [200, 228, 255], 1 - u); });
        if (nt >= 0 && nt < 4.4) { const u = ease(nt / 1.5), f = 1 - ease((nt - 2.6) / 1.5), G = [[211, 74], [209, 57], [213, 41], [217, 25], [211, 5]];   // 第九條：本來該在的地方
          for (let s = 0; s <= 160; s++) { const p = s / 160; if (p > u) break; const k = Math.min(3, Math.floor(p * 4)), v = p * 4 - k, cx = G[k][0] + (G[k + 1][0] - G[k][0]) * v, cy = G[k][1] + (G[k + 1][1] - G[k][1]) * v; if (Math.round(cy) === S.gy) continue; S.gy = Math.round(cy); const w = 8 * Math.pow(Math.sin(Math.PI * (0.2 + 0.8 * p)), 0.9);
            for (let dx = -8; dx <= 8; dx++) { const x = Math.round(cx + dx + Math.sin(t * 2 + p * 4) * 1.5 * p), y = Math.round(cy); if (x < 0 || x >= W || y < 0) continue; const i = y * W + x; if (man[i] || tail[i] || Math.abs(dx) > w) continue; const e = 1 - Math.abs(dx) / (w + 1); if ((0.35 + e) * f > bay(x, y + Math.floor(t * 5))) mix(o, i, e > 0.62 ? [186, 220, 255] : e > 0.3 ? [120, 170, 244] : [70, 112, 200], 0.72); } }
          if (nt > 2.4) for (let k = 0; k < 14; k++) { const v = (nt - 2.4 - hs(k, 5) * 0.6) / 1.4; if (v > 0 && v < 1) dot(o, 200 + hs(k, 6) * 22 + Math.sin(t * 3 + k) * 2, 50 - hs(k, 7) * 40 - v * 16, [160, 206, 255], 1 - v); }
          if (u >= 1 && f > 0.05) put(208 + Math.sin(t * 2 + 4) * 1.5, 8, false, f, 20); }
      },
      stars: [[14, 11, 1], [30, 16, 0], [86, 12, 0], [96, 6, 1], [29, 43, 0], [106, 31, 0], [259, 12, 0], [295, 25, 1], [280, 9, 0], [307, 40, 0], [216, 35, 0]],
    },
  };

  // —— 共用的零件 ——
  const inP = (R, x, y) => { let k = false; for (let a = 0, b = R.length - 1; a < R.length; b = a++) if ((R[a][1] > y) !== (R[b][1] > y) && x < (R[b][0] - R[a][0]) * (y - R[a][1]) / (R[b][1] - R[a][1]) + R[a][0]) k = !k; return k; };
  const maskOf = (P, f) => { const m = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (f(x, y, P[i * 4], P[i * 4 + 1], P[i * 4 + 2], lum(P, i))) m[i] = 1; } return m; };
  // 把底圖上原本畫死的小東西（飄在半空的葉子）用旁邊的顏色蓋掉，再另外畫會動的：[左, 上, 寬, 高, 從右邊幾格拿顏色, 從下面幾格拿]
  const clean = (S, R) => { S.cl = S.base.slice(); for (const [x0, y0, w, h, dx, dy] of R) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const i = (y * W + x) * 4, j = ((y + (dy || 0)) * W + x + (dx || 0)) * 4; for (let k = 0; k < 3; k++) S.cl[i + k] = S.base[j + k]; } return S.cl; };
  const WARM = [96, 50, 14];
  const lampG = (o, t, x, y, r, k, s = 1, c = WARM, ok = null) => glow(o, x, y, r, c, (0.3 + 0.42 * wob(t * 0.8, k)) * s, ok);
  // 油燈、燭火的火苗：三張輪流
  const FW = { 1: [240, 150, 60], 2: [255, 214, 120], 3: [255, 250, 220] };
  const wick = (o, x, y, t, k) => { const F = FS[Math.floor(t * 6 + k) % 3]; for (let j = 0; j < 5; j++) for (let a = 0; a < 3; a++) { const c = F[j][a]; if (c !== '.') dot(o, x - 1 + a, y - 4 + j, FW[c]); } };
  // 熱氣：從 y 往上飄 h 高，越高越散
  const steam = (o, t, x, y, h, w, n, k, a = 0.55, c = [238, 240, 236]) => { for (let i = 0; i < n; i++) { const v = mod(hs(i, k) + t * (0.13 + hs(i, k + 1) * 0.07), 1), px = x + (hs(i, k + 2) - 0.5) * w * 0.5 + Math.sin(v * 6 + i * 2 + t * 0.6) * w * 0.35 * (0.3 + v), py = y - v * h, r = 1 + v * 2.6, q = Math.sin(Math.PI * Math.min(1, v * 1.25 + 0.05)) * a; for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) { const d = Math.hypot(xx, yy) / r; if (d < 1 && q * (1.3 - d) > bay(px + xx, py + yy)) dot(o, px + xx, py + yy, c, 0.42); } } };
  // 圖上原本就畫好的熱氣、旗子：一列一列左右挪
  const ripple = (o, P, x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) { const d = Math.round(f(y)); if (d) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4, j = (y * W + cl(x - d, x0, x1 - 1)) * 4; o[i] = P[j]; o[i + 1] = P[j + 1]; o[i + 2] = P[j + 2]; } } };
  // 落葉、松針：a 是 { x, y, w, h 出現的範圍, fall 落多遠, n 幾片, sec 幾秒落完, drift 飄多遠, c 顏色 }
  const LF = [[[0, 0], [1, 0], [2, 1]], [[0, 0], [1, 1]], [[0, 0], [0, 1], [1, 2]], [[0, 1], [1, 0]]], NEEDLE = [[[0, 0], [1, 1], [2, 2]], [[0, 0], [1, 0], [2, 0]], [[0, 2], [1, 1], [2, 0]]];
  const leaves = (o, t, a, k0 = 0) => { for (let k = 0; k < a.n; k++) { const s = a.sec * (0.8 + hs(k, k0 + 5) * 0.5), u = t / s + hs(k, k0 + 1), v = mod(u, 1), id = k + Math.floor(u) * 13, x = a.x + hs(id, k0 + 2) * a.w + Math.sin(v * 9 + k) * 4 + v * a.drift, y = a.y + hs(id, k0 + 3) * a.h + v * a.fall, F = (a.needle ? NEEDLE : LF), f = F[Math.floor(t * 3 + k) % F.length], c = a.c[k % a.c.length]; if (v > 0.94) continue; f.forEach(([p, q], j) => dot(o, x + p, y + q, j ? c : c.map((z) => z * 0.72))); } };
  // 光裡面的灰塵
  const motes = (o, t, x0, y0, x1, y1, n, c, k0 = 0, ok) => { for (let k = 0; k < n; k++) { const x = x0 + mod(hs(k, k0 + 1) * (x1 - x0) + t * (1 + hs(k, k0 + 2) * 2) + Math.sin(t * 0.7 + k) * 3, x1 - x0), y = y1 - mod(hs(k, k0 + 3) * (y1 - y0) + t * (1.2 + hs(k, k0 + 4) * 1.8), y1 - y0), v = 0.5 + 0.5 * Math.sin(t * (0.8 + hs(k, k0 + 5)) + k * 1.9), i = Math.round(y) * W + Math.round(x); if (v > 0.35 && (!ok || ok[i])) dot(o, x, y, c, v * 0.85); } };
  // 一層一層橫著飄的霧
  const fog = (o, t, y0, y1, a, sp, k, ok, c = [226, 230, 224]) => { for (let y = y0; y < y1; y++) { const e = Math.sin(Math.PI * (y - y0) / (y1 - y0)); for (let x = 0; x < W; x++) { const i = y * W + x; if (ok && !ok[i]) continue; const X = x - t * sp, n = 0.5 + 0.28 * Math.sin(X * 0.031 + y * 0.11 + k) + 0.22 * Math.sin(X * 0.073 - y * 0.06 + k * 2.3), q = Math.floor(n * e * a * 4 + bay(x, y) * 0.9) / 4; if (q > 0) mix(o, i, c, Math.min(0.75, q * 0.6)); } } };
  // 亮光一波一波掃過去（草浪、水面）
  const wave = (o, t, ok, y0, y1, c, kx, ky, sp, th = 0.62) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (ok[i] && Math.sin(x * kx + y * ky - t * sp + Math.sin(x * 0.05) * 1.3) * 0.5 + 0.5 > th + bay(x, y) * 0.3) add(o, i, c, 1); } };
  // 眼淚：從臉頰滑下去；[x, y, 滑多長, 幾秒一滴, 錯開]
  const tears = (o, t, L) => L.forEach(([x, y, len, sec, ph]) => { const v = mod(t + ph, sec) / 0.9; if (v < 1) { const yy = y + v * v * len; dot(o, x, yy, [226, 244, 250]); dot(o, x, yy - 1, [176, 212, 226], 0.8); } });
  const twinkle = (o, t, L, ok) => L.forEach(([x, y], k) => { const v = Math.sin(t * (0.9 + hs(k, 3)) + k * 2.1); if (!ok || ok[y * W + x]) mix(o, y * W + x, v > 0.3 ? [214, 226, 240] : v > -0.4 ? [130, 150, 186] : [66, 88, 126], 1); });
  const onC = (S, t) => (k) => S.cue[k] !== undefined ? t - S.cue[k] : -1;
  const tint = (o, ok, c, a) => { if (a > 0.01) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (ok && !ok[i]) continue; const q = Math.floor(a * 4 + bay(x, y)) / 4; if (q > 0) add(o, i, c, q); } };

  // 天還沒亮的井邊：油燈的光一跳一跳，刀口有一道光跟著磨刀來回走；她說「現在換我磨了」，牆外的天慢慢亮起來
  CG.lian = {
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b) => y < 48 && (x > 196 || x < 100) && r + g + b > 170 && (b > r + 4 || (x > 206 && y > 26 && r > b + 6 && r > 120))); S.wall = wallOf(S, [[8, 48, 84, 92], [147, 60, 160, 88], [286, 58, 316, 88]], LWALL, 30, 108); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t);
      lampG(o, t, 199, 149, 46, 0, 0.9); glow(o, 199, 149, 12, [70, 60, 30], 0.4 + 0.4 * wob(t, 3), null);
      const st = mod(t, 1.5) / 1.5, u = st < 0.5 ? st * 2 : 2 - st * 2;   // 推過去、拉回來
      for (let k = -2; k <= 2; k++) { const x = 150 + u * 26 + k; dot(o, x, 147, [255, 255, 246], 1 - Math.abs(k) * 0.28); if (!k) { dot(o, x, 146, [255, 255, 246], 0.8); dot(o, x, 148, [255, 236, 190], 0.7); } }
      if (S.cold) winter(o, t, S); else leaves(o, t, { x: 214, y: 30, w: 40, h: 30, fall: 70, n: 2, sec: 9, drift: 8, c: [[86, 122, 74], [104, 138, 80]] });
      for (let k = 0; k < 3; k++) { const v = mod(t * 0.5 + k * 0.33, 1); if (v < 0.5) for (const d of [-1, 1]) dot(o, 238 + d * v * 18, 139, [150, 176, 190], 0.7 * (1 - v * 2)); }   // 水桶裡的水紋
      const d = on('dawn'); if (d >= 0) { const a = ease(d / 4); tint(o, S.sky, [46, 26, 6], a * 0.9); tint(o, S.wall, [24, 15, 4], a * 0.8); } } };

  // 山門外：松針一根一根落，山谷的霧慢慢走；聽到早課的吆喝聲，一群鳥飛過去
  CG.qing = {
    sex: 1,
    prep(S) { S.val = maskOf(S.base, (x, y, r, g, b, l) => x < 172 && y > 56 && y < 112 && b > r - 4 && l > 92 && !(x > 60 && x < 116)); S.sun = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && l > 128 && r > b + 18 && !(x > 60 && x < 118)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 80 && l > 176); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t);
      fog(o, t, 56, 112, 0.95, 3.2, 1, S.val, [222, 232, 224]); wave(o, t, S.sun, 98, 180, [16, 13, 4], 0.05, 0.07, 0.55, 0.6);
      leaves(o, t, { needle: 1, x: 4, y: 10, w: 100, h: 34, fall: 130, n: 6, sec: 8, drift: 14, c: [[126, 104, 60], [96, 116, 74], [150, 120, 66]] }); leaves(o, t, { needle: 1, x: 236, y: 12, w: 66, h: 30, fall: 96, n: 4, sec: 8, drift: -10, c: [[126, 104, 60], [96, 116, 74]] }, 20);
      const b = on('bird'); if (b >= 0 && b < 7) for (let k = 0; k < 6; k++) { const u = b - 0.3 - k * 0.22; if (u < 0) continue; const x = 262 - u * (34 + hs(k, 8) * 8) - k * 3, y = 34 - Math.sin(Math.min(1, u / 2) * 1.57) * (18 + hs(k, 9) * 10) + hs(k, 7) * 8, f = Math.floor(t * 8 + k) % 2; if (x < 0) continue; const c = [52, 60, 66]; if (f) { dot(o, x - 2, y - 1, c); dot(o, x - 1, y, c); dot(o, x, y, c); dot(o, x + 1, y, c); dot(o, x + 2, y - 1, c); } else { dot(o, x - 1, y, c); dot(o, x, y, c); dot(o, x + 1, y, c); dot(o, x - 2, y + 1, c); dot(o, x + 2, y + 1, c); } } } };

  // 傍晚的門口：粥鍋和碗的熱氣、灶裡的炭火、燈籠
  CG.mo = {
    sex: 1,
    prep(S) { const f = S.f; S.pot = f ? 147 : 150; S.fire = maskOf(S.base, (x, y, r, g, b) => y > 152 && y < 166 && x > 124 && x < 174 && r > 150 && r > b + 70); S.lamps = [[45, 60, 11], [72, 55, 11], [112, 48, 15], [253, 25, 24], [189, 67, 12]]; },
    draw(S, t, o) { o.set(S.base); S.lamps.forEach(([x, y, r], k) => lampG(o, t, x, y, r, k * 2.3, 0.85));
      for (let i = 0; i < N; i++) if (S.fire[i]) { const x = i % W, v = wob(t * 1.1, Math.floor(x / 4) * 1.3); add(o, i, [90, 50, 10], v - 0.45); } glow(o, S.pot, 160, 24, [80, 34, 6], 0.25 + 0.3 * wob(t, 9), null);
      for (let k = 0; k < 4; k++) { const v = mod(t * 0.45 + hs(k, 61), 1); if (v < 0.8) dot(o, S.pot - 16 + hs(k + Math.floor(t * 0.45 + hs(k, 61)) * 5, 62) * 34, 158 - v * 12, [255, 190, 90], 1 - v); }
      steam(o, t, S.pot, 137, 40, 26, 12, 3, 0.62); steam(o, t, S.pot === 147 ? 172 : 176, 101, 20, 8, 5, 9, 0.5); } };

  // 夜裡的老桃樹：月暈、星星、落葉；鈴響的時候一圈一圈散開；說到桃兒許願，樹根下飄起一點一點的金光
  CG.miao = {
    prep(S) { clean(S, [[122, 15, 9, 9, 12, 0], [186, 29, 10, 9, 12, 0], [112, 83, 11, 10, -14, 0], [188, 79, 10, 10, 14, 0]]); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 66 && b > r + 24 && l < 80); S.stars = [[92, 12], [104, 34], [98, 22], [186, 14], [198, 30], [246, 8], [262, 16], [238, 24], [276, 6], [210, 6], [86, 40]].filter(([x, y]) => S.sky[y * W + x]); },
    draw(S, t, o) { o.set(S.cl); const on = onC(S, t);
      glow(o, 224, 13, 30, [40, 50, 58], 0.62 + 0.14 * Math.sin(t * 0.8), S.sky); twinkle(o, t, S.stars, S.sky);
      if (S.cold) winter(o, t, S); else leaves(o, t, { x: 108, y: 6, w: 96, h: 14, fall: 140, n: 5, sec: 9, drift: 16, c: [[150, 156, 78], [116, 146, 84], [172, 150, 82]] });
      const b = on('bell'), r = b >= 0 ? mod(b, 5) : -1; if (r >= 0 && r < 2.6) for (let q = 0; q < 3; q++) { const u = (r - q * 0.4) / 1.6; if (u <= 0 || u >= 1) continue; const R = 5 + u * 26, n = Math.floor(R * 5); for (let k = 0; k < n; k++) { const a = k / n * 6.283, x = 162 + Math.cos(a) * R, y = 106 + Math.sin(a) * R * 0.8; if ((1 - u) * 0.75 > bay(x, y)) dot(o, x, y, [236, 224, 150], 0.75); } }
      if (b >= 0) { const v = 0.5 + 0.5 * Math.sin(t * 2.2); dot(o, 160, 102, [240, 250, 214], 0.4 + 0.6 * v); dot(o, 161, 103, [214, 236, 180], 0.7 * v); }
      const w = on('wish'); if (w >= 0) { const a = ease(w / 1.6); glow(o, 152, 128, 58, [52, 44, 12], a * (0.42 + 0.1 * Math.sin(t * 1.3)), null); for (let k = 0; k < 30; k++) { const v = mod(hs(k, 71) + t * (0.07 + hs(k, 72) * 0.06), 1), x = 104 + hs(k, 73) * 100 + Math.sin(t * 0.9 + k) * 4, y = 158 - v * 130, s = Math.sin(v * Math.PI) * a; if (s > 0.2 + bay(k, 5) * 0.4) { dot(o, x, y, k % 3 ? [250, 216, 128] : [255, 246, 206]); if (k % 4 === 0) dot(o, x, y - 1, [226, 176, 92], 0.7); } } } } };

  // 清早的門口：旗子飄、少年回頭揮手、鐵山的肩膀一抽一抽；說到「老周啊」，風把地上的灰捲起來
  CG.shan = {
    MAN: [[187, 128], [186, 112], [194, 104], [199, 92], [208, 86], [218, 92], [224, 98], [238, 104], [244, 122], [244, 132]],
    prep(S) { S.man = maskOf(S.base, (x, y) => inP(this.MAN, x, y)); S.flag = maskOf(S.base, (x, y, r, g, b) => x > 73 && x < 84 && y > 33 && y < 67 && r > b + 34 && r < 222 && g < 170); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 120 && l > 120); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), wd = on('wind') >= 0 ? ease(on('wind') / 1.5) : 0;
      for (let y = 34; y < 67; y++) { for (let x = 74; x < 85; x++) if (S.flag[y * W + x]) { const j = (y * W + 68) * 4, i = (y * W + x) * 4; for (let k = 0; k < 3; k++) o[i + k] = P[j + k]; } for (let x = 73; x < 84; x++) if (S.flag[y * W + x]) { const d = Math.round(Math.sin(t * (3 + wd * 1.5) + y * 0.28) * (0.8 + wd * 1.3) * (x - 72) / 8 + wd * 0.8), c = y * W + x; for (const e of [0, 1]) { const i = (c + d + e) * 4; if (e && S.flag[c + 1]) continue; o[i] = P[c * 4]; o[i + 1] = P[c * 4 + 1]; o[i + 2] = P[c * 4 + 2]; } } }
      const w = on('wave'); if (w >= 0 && w < 6 && Math.floor(w * 3) % 2) for (let y = 85; y < 93; y++) { for (let x = 35; x < 42; x++) { const i = (y * W + x) * 4, j = (y * W + (x < 41 ? x + 1 : 44)) * 4; for (let k = 0; k < 3; k++) o[i + k] = P[j + k]; } }
      const sb = mod(t, 2.7), dn = sb < 0.17 || (sb > 0.34 && sb < 0.5) || (sb > 0.7 && sb < 0.86) ? 1 : 0; if (dn) for (let y = 132; y > 86; y--) for (let x = 184; x < 246; x++) { const i = y * W + x; if (S.man[i] && S.man[i - W]) for (let k = 0; k < 3; k++) o[i * 4 + k] = P[(i - W) * 4 + k]; }
      motes(o, t, 100, 112, 320, 176, 10, [250, 234, 196], 4);
      if (wd) for (let k = 0; k < 40; k++) { const v = mod(hs(k, 22) + t * (0.12 + hs(k, 21) * 0.1), 1), x = -10 + v * 345, y = 128 + hs(k, 23) * 46 - Math.sin(v * 9 + k) * 3, a = wd * (0.35 + 0.65 * hs(k, 25)); if (!(x > 186 && x < 248 && y < 168)) { dot(o, x, y, k % 3 ? [236, 218, 180] : [206, 182, 136], a); if (k % 2) dot(o, x - 1, y, [224, 204, 164], a * 0.6); } } } };

  // 打鐵棚的早晨：光柱裡的灰塵、爐子剩下的火星、一道光從劍柄走到劍尖
  CG.tie = {
    prep(S) { S.lit = maskOf(S.base, (x, y, r, g, b, l) => l > 172 && y > 56 && y < 130 && !(x > 150 && x < 204)); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 112 && l > 134 && r > b + 40 && !(x > 134 && x < 205)); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t);
      motes(o, t, 28, 56, 128, 168, 26, [255, 244, 210], 2); motes(o, t, 206, 60, 316, 168, 20, [255, 244, 210], 9); wave(o, t, S.gnd, 112, 180, [12, 9, 3], 0.03, 0.05, 0.4, 0.62);
      const g = on('gleam'), u = g >= 0 && g < 1.6 ? g / 1.6 : mod(t, 5) < 1.4 ? mod(t, 5) / 1.4 : -1, big = g >= 0 && g < 1.6; if (u >= 0) { const x = 150 + ease(u) * 98; for (let k = -5; k <= 5; k++) { const X = x + k; if (X > 148 && X < 248) for (let y = 107; y < 112; y++) dot(o, X, y, [255, 255, 250], (1 - Math.abs(k) / 6) * (big ? 0.95 : 0.6)); } if (u > 0.9 || (g >= 1.6 && g < 2.3)) { const R = big ? 5 : 3; for (let k = -R; k <= R; k++) { dot(o, 246 + k, 108, [255, 255, 236], 1 - Math.abs(k) / (R + 1)); dot(o, 246, 108 + k, [255, 255, 236], 1 - Math.abs(k) / (R + 1)); } } }
      for (let k = 0; k < 4; k++) { const v = mod(t * 0.3 + hs(k, 51), 1); if (v < 0.7) dot(o, 200 + hs(k + Math.floor(t * 0.3 + hs(k, 51)) * 7, 52) * 18, 102 - v * 26, [255, 160, 70], 0.9 - v); } } };

  // 晴天的荒坡：雲慢慢走、草浪一波一波、碗上的熱氣、飄過去的草籽
  CG.xuan = {
    sex: 1,
    MAN: [[24, 162], [58, 142], [84, 112], [88, 70], [108, 52], [140, 52], [148, 90], [186, 110], [182, 130], [160, 134], [160, 160], [122, 178], [60, 176]],
    prep(S) { const P = S.base, x0 = 100, x1 = 152; S.grass = maskOf(P, (x, y, r, g, b) => y > 74 && g > b + 24 && r > 70 && r < g + 46 && !inP(this.MAN, x, y) && !inP([[206, 160], [214, 106], [226, 102], [246, 112], [242, 160]], x, y));
      // 天空：每一列自己的底色是出現最多的那個顏色，其他偏白的是雲
      S.sky = new Uint8Array(N); S.cloud = new Int32Array(N).fill(-1); S.row = []; for (let y = 0; y < 60; y++) { const C = new Map(); for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (P[i + 2] > P[i] + 30) { const k = (P[i] >> 2) * 4096 + (P[i + 1] >> 2) * 64 + (P[i + 2] >> 2); const v = C.get(k) || [0, i]; v[0]++; C.set(k, v); } } let best = [0, 0]; for (const v of C.values()) if (v[0] > best[0]) best = v; S.row.push([P[best[1]], P[best[1] + 1], P[best[1] + 2]]); }
      for (let y = 0; y < 58; y++) for (let x = 0; x < W; x++) { const i = y * W + x, r = P[i * 4], g = P[i * 4 + 1], b = P[i * 4 + 2]; const skyish = b > r - 4 && g > 150 && r > 120 && !(x > 96 && x < 156 && y > 8 && !(b > r + 26)); if (!skyish) continue; S.sky[i] = 1; if (r > S.row[y][0] + 14 && r > 186) S.cloud[i] = 1; }
      for (let i = 0; i < 58 * W; i++) if (S.cloud[i] === 1 && !([1, -1, W, -W].filter((d) => S.cloud[i + d] === 1).length > 1)) S.cloud[i] = -1; },
    draw(S, t, o) { const P = S.base; o.set(P); const d = t * 1.1;
      for (let y = 0; y < 58; y++) { const sh = Math.floor(d * (y < 34 ? 1 : 1.35)); for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.sky[i]) continue; if (S.cloud[i] === 1) { let j = i, n = 0; while (S.cloud[j] === 1 && n < 90) { n++; j = y * W + mod(x + n * 2, W); if (!S.sky[j]) continue; } const c = S.row[y]; o[i * 4] = c[0]; o[i * 4 + 1] = c[1]; o[i * 4 + 2] = c[2]; } const j = y * W + mod(x - sh, W); if (S.cloud[j] === 1) { o[i * 4] = P[j * 4]; o[i * 4 + 1] = P[j * 4 + 1]; o[i * 4 + 2] = P[j * 4 + 2]; } } }
      wave(o, t, S.grass, 74, 180, [26, 24, 8], 0.052, 0.03, 1.5, 0.6); ripple(o, P, 157, 74, 175, 106, (y) => Math.sin(t * 1.8 + y * 0.22) * 1.6); steam(o, t, 166, 108, 34, 10, 7, 5, 0.6);
      for (let k = 0; k < 9; k++) { const v = mod(hs(k, 31) + t * (0.05 + hs(k, 32) * 0.04), 1), x = -6 + v * 332, y = 78 + hs(k, 33) * 78 + Math.sin(v * 14 + k) * 5; dot(o, x, y, [252, 244, 214], 0.95); if (k % 2) dot(o, x + 1, y - 1, [232, 214, 160], 0.8); } } };

  // 清早的鎮口：霧一層一層飄過去；最後一句日頭出來，霧慢慢散、地上有了光
  CG.jinling = {
    GIRL: [[121, 118], [122, 100], [130, 90], [142, 88], [148, 98], [152, 118], [154, 138], [152, 172], [122, 172], [124, 134]],
    prep(S) { S.bg = maskOf(S.base, (x, y) => !inP(this.GIRL, x, y)); S.road = maskOf(S.base, (x, y, r, g, b, l) => y > 122 && l > 150 && r > b + 24 && !inP(this.GIRL, x, y)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 86 && l > 190); },
    draw(S, t, o) { o.set(S.base); const s = onC(S, t)('sun'), a = s >= 0 ? 1 - 0.85 * ease(s / 5) : 1;
      fog(o, t, 74, 132, 0.85 * a, 4.5, 0, S.bg, [230, 234, 226]); fog(o, t, 104, 160, 0.62 * a, -3.2, 2.4, S.bg, [226, 230, 220]); fog(o, t, 138, 180, 0.5 * a, 6, 4.1, null, [232, 234, 224]);
      if (s >= 0) { const v = ease((s - 0.8) / 4.5); tint(o, S.sky, [18, 10, -8], v * 0.9); tint(o, S.road, [26, 18, 2], v * 0.9); }
      const w = Math.sin(t * 0.9) * 1.4; [[126, 79], [195, 79]].forEach(([x, y], k) => glow(o, x + w * 0.4, y, 8, [70, 24, 10], 0.3 + 0.25 * wob(t * 0.7, k), null)); } };

  // 沈家老屋：桌上的油燈，整面牆的光跟著一晃一晃；門外是夜
  CG.shenyan = {
    sex: 1,
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b) => r > b + 22 && r > 66); S.door = maskOf(S.base, (x, y, r, g, b) => x > 251 && x < 300 && y > 18 && y < 74 && b > r + 14); },
    draw(S, t, o) { o.set(S.base); const v = wob(t * 0.62, 2) - 0.5; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.warm[i]) continue; const d = 1 - Math.hypot(x - 182, y - 82) / 175; if (d <= 0) continue; const q = Math.floor(Math.abs(v) * d * 5 + bay(x, y) * 0.9) / 4; if (q > 0) add(o, i, v > 0 ? [30, 20, 6] : [-26, -18, -8], q); }
      lampG(o, t, 182, 80, 34, 1, 0.7); wick(o, 182, 84, t, 1); twinkle(o, t, [[262, 26], [274, 34], [288, 24], [282, 44], [266, 48], [295, 38]], S.door); motes(o, t, 150, 40, 222, 88, 6, [246, 206, 130], 3);
      for (let k = 0; k < 5; k++) { const u = mod(hs(k, 81) + t * 0.11, 1); if (Math.sin(u * 3.14) * 0.6 > bay(k, 2)) dot(o, 182 + Math.sin(u * 7 + k) * 3, 74 - u * 26, [120, 104, 84], 0.45); } } };

  // 說書的台：兩盞燈籠、燈下的灰塵；她停住的時候全場暗下來，只剩她身上的光，醒木一拍又全亮
  CG.ruyan = {
    prep(S) { S.dark = maskOf(S.base, (x, y, r, g, b, l) => l > 14); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), cp = on('clap'), h = on('hush') >= 0 ? ease(on('hush') / 1.8) * (cp >= 0 ? 1 - ease(cp / 0.15) : 1) : 0, fl = cp >= 0 && cp < 0.9 ? 1 - cp / 0.9 : 0;
      [[84, 28], [224, 25]].forEach(([x, y], k) => { lampG(o, t, x, y, 44, k * 2.1, (1 - 0.8 * h) * 0.8 + fl * 0.8); });
      if (h > 0.01) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.hypot((x - 161) / 1.15, y - 96), q = h * cl((d - 34) / 46) * 0.62; if (q > 0.02) { const v = 1 - Math.floor(q * 5 + bay(x, y)) / 5; o[i * 4] *= v; o[i * 4 + 1] *= v; o[i * 4 + 2] *= v; } }
      motes(o, t, 60, 30, 262, 128, 22 - Math.floor(h * 10), [255, 206, 130], 6); if (h > 0.4) motes(o, t, 134, 60, 190, 104, 7, [255, 238, 200], 16);
      if (fl > 0) { tint(o, S.dark, [30, 18, 6], fl * 0.7); for (let k = 0; k < 8; k++) { const a = -0.3 - k * 0.36, R = 6 + (1 - fl) * 16; dot(o, 150 + Math.cos(a) * R, 99 + Math.sin(a) * R, [255, 236, 180], fl); } }
      S.shake = cp >= 0.05 && cp < 0.3 ? (Math.floor(t * FPS) % 2 ? 1 : -1) : 0; } };

  // 橋頭的空院子：落葉、夕陽在水面上晃；說到「我到家了」，光從西邊照進院子
  CG.aishan = {
    prep(S) { clean(S, [[130, 9, 8, 9, 10, 0], [133, 29, 9, 5, 0, 5], [108, 50, 7, 9, 8, 0], [130, 68, 12, 9, 13, 0], [301, 64, 9, 11, -12, 0]]); S.water = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && y < 130 && x > 30 && x < 146 && l > 138 && r > b + 30 && !(x > 54 && x < 98)); S.stone = maskOf(S.base, (x, y, r, g, b, l) => y > 124 && l > 112 && r > b + 28 && !(x > 54 && x < 100 && y < 172)); S.wall = maskOf(S.base, (x, y, r, g, b, l) => x > 210 && y > 68 && y < 128 && l > 150 && r > b + 24); },
    draw(S, t, o) { o.set(S.cl); const h = onC(S, t)('home');
      wave(o, t, S.water, 98, 130, [38, 28, 8], 0.3, 0.9, 2.2, 0.6); wave(o, t, S.stone, 124, 180, [12, 8, 2], 0.045, 0.06, 0.5, 0.66);
      leaves(o, t, { x: 100, y: 8, w: 120, h: 52, fall: 124, n: 7, sec: 8, drift: -22, c: [[196, 120, 50], [170, 94, 40], [214, 150, 66]] }); leaves(o, t, { x: 236, y: 10, w: 70, h: 40, fall: 130, n: 3, sec: 9, drift: -16, c: [[196, 120, 50], [170, 94, 40]] }, 30);
      if (h >= 0) { const a = ease(h / 3); tint(o, S.stone, [30, 18, 2], a * 0.75); tint(o, S.wall, [20, 12, 0], a * 0.7); motes(o, t, 100, 30, 300, 160, Math.round(18 * a), [255, 226, 150], 8); } } };

  // 燈下讀信：油燈一跳一跳、眼淚一滴一滴、碗裡的水晃了一下
  CG.baizhi = {
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b) => r > b + 16 && r > 50 && y > 96); },
    draw(S, t, o) { o.set(S.base); const v = wob(t * 0.62, 5) - 0.5; for (let y = 96; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.warm[i]) continue; const d = 1 - Math.hypot(x - 76, y - 130) / 130; if (d > 0) { const q = Math.floor(Math.abs(v) * d * 5 + bay(x, y) * 0.9) / 4; if (q > 0) add(o, i, v > 0 ? [28, 16, 5] : [-22, -14, -6], q); } }
      lampG(o, t, 76, 129, 40, 5, 0.75); wick(o, 76, 133, t, 5); tears(o, t, [[143, 63, 18, 2.6, 0], [168, 64, 20, 3.3, 1.4]]);
      for (let k = 0; k < 2; k++) { const u = mod(t + k * 1.7, 3.3); if (u > 1.2 && u < 1.7) dot(o, 156 + k * 6, 86 + (u - 1.2) * 30, [216, 236, 244]); }
      const g = mod(t * 0.35, 1); for (let k = 0; k < 9; k++) if (Math.abs(g * 9 - k) < 0.5) { dot(o, 104 + k * 6, 158 - k * 1.2, [246, 250, 250]); dot(o, 104 + k * 6, 157 - k * 1.2, [220, 230, 232], 0.7); }   // 銀針一根一根閃
      for (let k = 0; k < 6; k++) { const u = mod(hs(k, 81) + t * 0.1, 1); if (Math.sin(u * 3.14) * 0.6 > bay(k, 2)) dot(o, 76 + Math.sin(u * 7 + k) * 4, 124 - u * 34, [112, 100, 92], 0.45); } } };

  // 雪後的山腳：風把屋頂和樹上的雪粉吹下來，雪地一閃一閃，他呼出來的白氣；最後一句日頭照到雪地上
  CG.moyu = {
    MAN: [[80, 172], [84, 120], [82, 92], [86, 60], [92, 46], [106, 46], [112, 62], [116, 84], [114, 118], [116, 168]],
    prep(S) { S.snow = maskOf(S.base, (x, y, r, g, b, l) => y > 86 && l > 178 && !inP(this.MAN, x, y) && !(x > 128 && x < 156 && y > 124 && y < 146)); S.hill = maskOf(S.base, (x, y, r, g, b, l) => x > 150 && y > 36 && y < 124 && l > 150); S.pt = []; for (let k = 0; k < 400 && S.pt.length < 46; k++) { const x = Math.floor(hs(k, 91) * W), y = 92 + Math.floor(hs(k, 92) * 86); if (S.snow[y * W + x]) S.pt.push([x, y]); } },
    draw(S, t, o) { o.set(S.base); const s = onC(S, t)('sun'), gu = Math.pow(Math.max(0, Math.sin(t * 0.5)), 2);
      if (s >= 0) { const a = ease(s / 6); for (let y = 36; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.snow[i] && !S.hill[i]) continue; const f = cl((a * 420 - (W - x) - (y - 60) * 0.5) / 60), q = Math.floor(f * 4 + bay(x, y) * 0.99) / 4; if (q > 0) add(o, i, [22, 10, -20], q); } glow(o, 300, 40, 90, [60, 42, 12], 0.55 * a, null); }
      S.pt.forEach(([x, y], k) => { const v = Math.sin(t * (1.1 + hs(k, 93)) + k * 2.4); if (v > 0.8 - (s >= 0 ? 0.2 : 0)) { dot(o, x, y, [255, 255, 252]); if (v > 0.96) for (const d of [-1, 1]) { dot(o, x + d, y, [255, 252, 238], 0.7); dot(o, x, y + d, [255, 252, 238], 0.7); } } });
      for (let k = 0; k < 34; k++) { const v = mod(hs(k, 41) + t * (0.12 + hs(k, 42) * 0.08), 1), r = k % 2, x0 = r ? 46 + hs(k, 43) * 104 : 130 + hs(k, 43) * 60, y0 = r ? 30 + hs(k, 44) * 34 : 10 + hs(k, 44) * 50, a = (0.3 + 0.7 * gu) * (1 - v); if (a > 0.12) dot(o, x0 + v * (30 + gu * 24), y0 + v * v * 46, [246, 250, 252], a); }
      const b = mod(t + 0.6, 4) / 1.8; if (b < 1) for (let k = 0; k < 9; k++) { const x = Math.round(103 + 1 + b * 11 + (hs(k, 45) - 0.3) * (2 + b * 5)), y = Math.round(64 - b * 4 + (hs(k, 46) - 0.5) * (1.5 + b * 5)); if ((1 - b) * 0.9 > bay(x, y) * 0.8) dot(o, x, y, [232, 240, 246], 0.6); } } };

  // 打烊後的大堂：燈籠、白飯的熱氣、阿牛的眼淚
  CG.aniu = {
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b) => r > b + 30); S.win = maskOf(S.base, (x, y, r, g, b) => y > 38 && y < 72 && b > r + 24); },
    draw(S, t, o) { o.set(S.base); lampG(o, t, 9, 23, 46, 1, 0.95); for (let y = 0; y < 100; y++) for (let x = 0; x < 130; x++) { const i = y * W + x, d = 1 - Math.hypot(x - 9, y - 23) / 130; if (S.warm[i] && d > 0 && Math.floor((wob(t * 0.6, 4) - 0.35) * d * 4 + bay(x, y) * 0.9) > 0) add(o, i, [16, 9, 3], 1); }
      ripple(o, S.base, 184, 98, 199, 114, (y) => Math.sin(t * 2 + y * 0.35) * 1.3); steam(o, t, 192, 112, 34, 16, 9, 7, 0.62); twinkle(o, t, [[138, 48], [152, 53], [168, 46], [250, 45], [282, 50], [274, 60], [146, 64]], S.win);
      tears(o, t, [[158, 76, 20, 1.7, 0], [169, 76, 18, 1.9, 0.8]]); for (let k = 0; k < 2; k++) { const u = mod(t * 1.1 + k * 0.5, 1); dot(o, 156 + k * 14 + (k ? 1 : -1) * u * 5, 74 + u * u * 12, [214, 238, 246], 1 - u * 0.7); } } };

  // 臘月初八門前：窗光、燈籠、兩邊屋角外面的細裂縫、門裡的光、白氣、雪粉；井水翻湧畫面震一下，門楣上的小匾亮起來
  CG.laba = {
    sex: 1,
    LAMP: [[9, 63], [45, 63], [206, 64], [275, 63], [311, 63]], RL: [[0, 34], [3, 33], [8, 31], [13, 29], [18, 26], [23, 24]], RR: [[299, 21], [304, 19], [311, 18], [315, 16], [319, 14]],
    prep(S) { const fig = (x, y) => (x > 58 && x < 124 && y > 22) || (x > 180 && x < 264 && y > 38); S.win = maskOf(S.base, (x, y, r, g, b) => y < 96 && r > 200 && g > 150 && b < 180 && r > b + 50 && !fig(x, y) && !(x > 126 && x < 194 && y > 50)); S.snow = maskOf(S.base, (x, y, r, g, b, l) => y > 116 && l > 124 && !(x > 58 && x < 124) && !(x > 180 && x < 264)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 48 && b > r + 14 && l < 110 && (x < 30 || x > 290)); S.word = maskOf(S.base, (x, y, r, g, b) => x > 147 && x < 173 && y > 66 && y < 73 && r > 84 && r > b + 34); S.big = maskOf(S.base, (x, y, r, g, b) => x > 129 && x < 191 && y > 53 && y < 66 && r > 190); S.step = maskOf(S.base, (x, y, r, g, b, l) => x > 116 && x < 210 && y > 110 && y < 172 && l > 90 && !(x < 124) && !(x > 180 && y > 112)); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), gust = Math.pow(Math.max(0, Math.sin(t * 0.55)), 2), wd = on('ward') >= 0 ? ease(on('ward') / 2.6) : 0;
      for (let i = 0; i < N; i++) if (S.win[i]) { const x = i % W, y = (i / W) | 0; add(o, i, [34, 26, 12], wob(t * 0.55, Math.floor(x / 37) + (y > 50 ? 9 : 0)) - 0.62); }
      this.LAMP.forEach(([x, y], k) => lampG(o, t, x, y, 14, k * 2.3, 0.9));
      // 門裡的光鋪到台階和雪地上；匾額亮起來以後更亮
      for (let y = 112; y < 172; y++) for (let x = 118; x < 208; x++) { const i = y * W + x, u = (y - 112) / 60, d = Math.abs(x - 160) / (20 + u * 34); if (d >= 1 || !S.step[i]) continue; const n = Math.floor((1 - d) * (1 - u * 0.8) * (0.45 + 0.2 * wob(t * 0.5, 40) + 0.9 * wd) * 4 + bay(x, y)) / 4; if (n > 0) add(o, i, [34, 12, -26], n); }
      // 裂縫：很細的一條，光沿著縫走，偶爾掉下幾點金粉
      [this.RL, this.RR].forEach((R, s) => { walk(R, (x, y, u) => { const run = Math.max(0, 1 - Math.abs(mod(t * 0.3 + s * 0.5, 1.6) - 0.2 - (s ? u : u)) * 5), b = 0.55 + 0.25 * Math.sin(t * 1.4 + u * 6 + s) + run * 0.8; if (b > 0.62) dot(o, x, y, b > 1 ? [255, 252, 232] : [248, 226, 160], cl(b - 0.2)); }); for (let k = 0; k < 4; k++) { const [x, y] = R[k + (R.length > 5 ? 1 : 0)]; glow(o, x, y, 11, [40, 30, 8], 0.34 + 0.12 * Math.sin(t * 1.2 + k + s), S.sky); }
        for (let k = 0; k < 5; k++) { const v = mod(hs(k + s * 9, 11) + t * 0.11, 1), [x0, y0] = R[k % R.length], x = x0 + Math.sin(t * 0.9 + k) * 2 + (s ? -v : v) * 3, y = y0 + 3 + v * 24; if (Math.sin(v * 3.14) > 0.3 && S.sky[Math.round(y) * W + Math.round(cl(x, 0, 319))]) dot(o, x, y, k % 2 ? [236, 200, 116] : [255, 244, 206], 0.9); } });
      // 風把屋簷和地上的雪粉捲起來
      for (let k = 0; k < 46; k++) { const sp = 34 + hs(k, 21) * 40, v = mod(hs(k, 22) + t * sp / 420, 1), x = -20 + v * 360, y = 142 + hs(k, 23) * 34 - Math.sin(v * 9 + k) * 2.4 - gust * 4 * hs(k, 24), a = gust * (0.35 + 0.65 * hs(k, 25)); if (a > 0.12) { dot(o, x, y, [236, 244, 252], a); if (k % 3 === 0) dot(o, x - 1, y, [214, 226, 242], a * 0.7); } }
      for (let k = 0; k < 18; k++) { const v = mod(hs(k, 31) + t * 0.32, 1), a = gust * (1 - v); if (a > 0.15) dot(o, 10 + hs(k, 32) * 300 + v * 16, 50 + v * v * 26, [230, 238, 248], a * 0.9); }
      for (const [x0, y0, dir, ph] of [[115, 44, 1, 0], [208, 55, -1, 1.7]]) { const v = mod(t + ph, 3.6) / 1.7; if (v < 1) for (let k = 0; k < 9; k++) { const x = Math.round(x0 + dir * (1 + v * 9 + (hs(k, 41) - 0.3) * (2 + v * 5))), y = Math.round(y0 - v * 3 + (hs(k, 42) - 0.5) * (1.5 + v * 5)); if ((1 - v) * 0.85 > bay(x, y) * 0.8) dot(o, x, y, [226, 234, 244], 0.55); } }
      // 門楣上的小匾「客似雲來」一筆一筆亮
      if (wd > 0) { const X = 147 + 27 * wd; for (let i = 0; i < N; i++) if (S.word[i] && i % W < X) mix(o, i, [255, 230, 150], 0.75 + 0.2 * Math.sin(t * 1.8)); glow(o, 147 + 13 * wd, 70, 44, [84, 48, 10], 0.75 * wd * (0.88 + 0.12 * Math.sin(t * 1.8)), null); for (let k = 0; k < 12; k++) { const v = mod(hs(k, 95) + t * 0.16, 1); dot(o, 148 + hs(k, 96) * 25, 74 - v * 26, k % 2 ? [255, 208, 128] : [255, 244, 208], wd * Math.sin(v * Math.PI)); } }
      const s = on('quake'); S.shake = s >= 0 && s < 1.6 ? (Math.floor(t * FPS) % 2 ? 1 : -1) * (s < 1 ? 1 : Math.floor(t * 4) % 2) : 0; } };

  // 把一塊東西從底圖上拿掉，用旁邊的顏色補起來
  const holeFill = (P, m) => { const b = P.slice(), kn = new Uint8Array(N); let Q = []; for (let i = 0; i < N; i++) if (!m[i]) { kn[i] = 1; Q.push(i); } while (Q.length) { const R = []; for (const i of Q) { const x = i % W; for (const d of [x < W - 1 ? 1 : 0, x > 0 ? -1 : 0, W, -W]) { const j = i + d; if (d && j >= 0 && j < N && !kn[j]) { kn[j] = 1; for (let k = 0; k < 3; k++) b[j * 4 + k] = b[i * 4 + k]; R.push(j); } } } Q = R; } return b; };
  // 找出畫在夜空裡的星星
  const starsOf = (P, ok) => { const R = []; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x, l = lum(P, i); if (l < 96 || !ok(x, y)) continue; if ([3, -3, 3 * W, -3 * W].every((d) => lum(P, i + d) < l - 46) && lum(P, i) >= Math.max(lum(P, i + 1), lum(P, i - 1), lum(P, i + W), lum(P, i - W))) R.push([x, y]); } return R; };
  // 圖換進來以後過了幾秒（t 是整頁的時鐘）
  const since = (S, t) => S.cue.in !== undefined ? Math.max(0, t - S.cue.in) : t;

  // 煮茶：每碗茶的熱氣、燭火；敬十七間茶館燭火抖一下，敬老伴時只剩她的臉是亮的
  CG.sunpo = {
    BOWL: [[100, 101, 7], [99, 113, 8], [163, 105, 7], [211, 114, 9], [223, 104, 7], [264, 111, 8], [88, 134, 9]],   // 最後一碗在鐵山手上
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 20 && l > 34); S.tea = maskOf(S.base, (x, y, r, g, b) => this.BOWL.slice(0, 6).some(([a, c]) => Math.abs(x - a) < 8 && y > c - 2 && y < c + 9) && r > 90 && r > g + 44); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), to = on('toast'), hi = on('him'), jit = to >= 0 && to < 2 ? 2 : 0, a = hi >= 0 ? ease(hi / 3.5) : 0;
      ripple(o, S.base, 184, 97, 193, 105, (y) => Math.sin(t * (jit ? 17 : 5) + y * 0.4) * (jit ? 2 : 0.9) * (105 - y) / 8);
      const v = jit ? 0.2 + 0.8 * Math.abs(Math.sin(t * 13)) : wob(t * 0.9, 2); glow(o, 188, 103, 78, [46, 26, 8], 0.16 + 0.34 * v, S.warm); glow(o, 188, 101, 12, [70, 48, 18], 0.3 + 0.4 * v, null);
      for (let i = 0; i < N; i++) if (S.tea[i] && Math.sin(t * 1.3 + (i % W) * 0.5) > 0.72) add(o, i, [60, 30, 18], 1);
      if (a) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 164) / 30, (y - 78) / 32), k = cl((d - 0.8) / 1.5) * a, q = 1 - Math.floor(k * 6 + bay(x, y) * 0.99) / 6 * 0.4, i = (y * W + x) * 4; if (q < 1) { o[i] *= q; o[i + 1] *= q; o[i + 2] *= q + (1 - q) * 0.12; } }
      this.BOWL.forEach(([x, y, w], k) => steam(o, t, x, y, 24, w, 4, 11 + k * 7, 0.5 * (1 - 0.55 * a), [214, 200, 188])); } };

  // 接住她的那一刻：兩幅紅袖晃一下才停；影子在屏風上跟著燈火動
  CG.hongxiao = {
    sex: 1,
    prep(S) { const pan = [[39, 74], [151, 194], [200, 239]]; S.scr = new Uint8Array(N); maskOf(S.base, (x, y, r, g, b, l) => { const p = pan.findIndex(([a, c]) => x >= a && x < c); if (p >= 0 && y > 30 && y < 116 && !(x < 176 && x > 74 && y > 70 && y < 97) && l > 74 && r >= g && r - b > 14 && r - b < 92 && r - g < 46) S.scr[y * W + x] = p + 1; return false; });
      S.slv = maskOf(S.base, (x, y, r, g, b) => r > 116 && r > g * 2.1 && r > b * 2 && ((x < 74 && y < 80) || (x > 236 && y < 78))); S.bg = holeFill(S.base, S.slv); S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 16 && l > 26); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('catch'), A = 0.9 + (c >= 0 ? 4.6 * Math.exp(-c * 1.5) : 0), w3 = c >= 0 ? 2.4 + 3 * Math.exp(-c) : 2;
      for (let y = 0; y < 82; y++) for (let x = 0; x < 314; x++) { if (x >= 74 && x <= 236) continue; const u = x < 74 ? (74 - x) / 74 : (x - 236) / 76, d = Math.round(A * u * u * Math.sin(t * w3 + u * 2.2 + (x < 74 ? 0 : 1.6))), i = y * W + x, j = i - d * W; if (j >= 0 && S.slv[j]) for (let k = 0; k < 3; k++) o[i * 4 + k] = P[j * 4 + k]; else if (S.slv[i]) { if (y - d < 0) continue; for (let k = 0; k < 3; k++) o[i * 4 + k] = S.bg[i * 4 + k]; } }
      const f = wob(t * 0.8, 5), s = (f - 0.5) * 5; for (let y = 31; y < 116; y++) for (let x = 39; x < 239; x++) { const i = y * W + x, p = S.scr[i]; if (!p) continue; const d = Math.round(s * (0.4 + (290 - x) / 360) + Math.sin(t * 3 + y * 0.05) * 0.5), j = i + d; if (d && S.scr[j] === p && x + d < W) for (let k = 0; k < 3; k++) o[i * 4 + k] = P[j * 4 + k]; if (Math.floor((f - 0.4) * 3 + bay(x, y)) > 0) add(o, i, [15, 10, 4], 1); }
      ripple(o, P, 287, 145, 296, 155, (y) => Math.sin(t * 5.4 + y * 0.4) * 1.5 * (155 - y) / 10); glow(o, 291, 151, 64, [54, 27, 8], 0.2 + 0.4 * f, S.warm); glow(o, 291, 150, 11, [76, 50, 18], 0.3 + 0.4 * f, null); } };

  // 七枚銅板：剛換圖時最上面那一枚亮一下，「出師了」時光從下往上閃過七枚
  CG.xiaoqi = {
    prep(S) { const C = [[133, 125.6], [138, 124.2], [146, 124.2], [151, 126], [153.6, 130], [153.6, 157], [150, 161.4], [145, 162.8], [138, 162.8], [133.4, 161], [131, 156], [129.4, 151], [128.6, 136], [131, 132], [131, 128]]; S.coin = maskOf(S.base, (x, y, r, g, b) => inP(C, x + 0.5, y + 0.5) && r > 104 && r > b + 40); S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 20 && l > 40 && Math.hypot(x - 228, (y - 116) * 1.3) < 130); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), k = on('stack'), d = on('done'), f = wob(t * 0.8, 3);
      ripple(o, S.base, 222, 104, 235, 121, (y) => Math.sin(t * 4.6 + y * 0.35) * 1.7 * (121 - y) / 16); glow(o, 228, 114, 86, [44, 24, 6], 0.15 + 0.42 * f, S.warm); glow(o, 228, 113, 15, [70, 48, 18], 0.3 + 0.35 * f, null);
      for (let i = 0; i < N; i++) if (S.coin[i]) { const x = i % W, y = (i / W) | 0; if (x > 138 && Math.floor((wob(t * 0.9, 7 + Math.floor((y - 124) / 5.4)) - 0.3) * (x - 134) / 18 * 3 + bay(x, y)) > 0) add(o, i, [34, 24, 8], 1); if (d >= 0) { const b = 164 - (d - 0.15) * 34, q = 1 - Math.abs(y - b) / 6; if (q > 0 && q + 0.25 > bay(x, y)) mix(o, i, [255, 246, 196], 0.85 * cl(q + 0.3)); else if (y > b) add(o, i, [20, 14, 4], 1 - cl((d - 1.5) / 3)); } }
      const star = (x, y, u) => { if (u < 0 || u > 1) return; const r = Math.round(7 * Math.sin(u * Math.PI)); for (let j = -r; j <= r; j++) { dot(o, x + j, y, [255, 252, 224], 1 - Math.abs(j) / (r + 1)); dot(o, x, y + j, [255, 252, 224], 1 - Math.abs(j) / (r + 1)); } };
      if (k >= 0) star(141, 126, (k - 0.35) / 0.9); if (d >= 0) star(141, 126, (d - 1.15) / 1.1); } };

  // 快天亮的院子：露水、地上的薄霧；「天就快亮了」牆頭那條天光慢慢變寬
  CG.laohuai = {
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 56 && l > 176 && x > 95 && !(x > 176 && x < 212 && r > g + 12)); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && !(x > 180 && x < 206 && y < 116) && !(x > 96 && x < 150 && y < 160 && !(r > g + 9 && r - b > 26 && r - b < 74 && l > 88 && l < 150))); S.wall = maskOf(S.base, (x, y, r, g, b, l) => y > 40 && y < 100 && l > 150 && x > 200);
      S.dew = []; for (let k = 0; k < 900 && S.dew.length < 60; k++) { const a = k % 3, x = Math.floor(a ? hs(k, 71) * W : 134 + hs(k, 71) * 44), y = Math.floor(a ? 140 + hs(k, 72) * 38 : 44 + hs(k, 72) * 56), i = (y * W + x) * 4, P = S.base; if (P[i + 1] > P[i] + 2 && P[i + 1] > P[i + 2] + 14) S.dew.push([x, y]); } },
    draw(S, t, o) { o.set(S.base); const d = onC(S, t)('dawn'), a = d >= 0 ? ease(d / 7) : 0, n = 1 - a;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = n * 0.24, j = i * 4; if (S.sky[i]) { const g = y - (44 - 38 * a) + (x - 200) * 0.05; if (a > 0 && g > 0) mix(o, i, g > 12 ? [255, 238, 190] : [250, 226, 184], Math.floor(cl(g / 14) * a * 4 + bay(x, y)) / 4 * 0.8); o[j] *= 1 - q * 1.15; o[j + 1] *= 1 - q; o[j + 2] *= 1 - q * 0.55; } else { o[j] *= 1 - q * 1.2; o[j + 1] *= 1 - q; o[j + 2] *= 1 - q * 0.6; if (a > 0.3 && S.wall[i] && Math.floor((a - 0.3) * 1.2 * cl((104 - y) / 50) * 3 + bay(x, y)) > 0) add(o, i, [16, 11, 0], 1); } }
      fog(o, t, 104, 152, 0.62, 2.2, 1, S.gnd, [206, 212, 208]); fog(o, t, 128, 178, 0.42, -1.5, 4, S.gnd, [206, 212, 208]); if (S.cold) winter(o, t, S);
      S.dew.forEach(([x, y], k) => { const v = Math.sin(t * (1 + hs(k, 73)) + k * 2.6); if (v > 0.76 - a * 0.2) { dot(o, x, y, [246, 252, 250]); if (v > 0.95) for (const e of [-1, 1]) { dot(o, x + e, y, [214, 236, 230], 0.6); dot(o, x, y + e, [214, 236, 230], 0.6); } } }); } };

  // 夜裡的廚房：紅豆沙的熱氣、灶火照在銅鍋上，她的肩膀每隔幾秒抖一下
  CG.tiangu = {
    prep(S) { S.fire = maskOf(S.base, (x, y, r, g, b) => ((x > 116 && x < 132 && y > 102 && y < 120) || (x > 158 && x < 180 && y > 126 && y < 154)) && r > 150 && r > b + 70); S.pot = maskOf(S.base, (x, y, r, g, b, l) => x > 170 && x < 224 && y > 84 && y < 108 && r > 130 && r > b + 58 && r > g + 38); S.brick = maskOf(S.base, (x, y, r, g, b) => y > 80 && r > b + 22); },
    draw(S, t, o) { const P = S.base; o.set(P); const u = mod(t + 1, 4.2), so = onC(S, t)('sob'), tw = (u < 0.17 || (u > 0.33 && u < 0.5) || (so >= 0 && so < 1.6 && mod(so, 0.42) < 0.17)); if (tw) for (let y = 37; y < 82; y++) for (let x = 134; x < 192; x++) { const i = (y * W + x) * 4, j = i + W * 4; if (y < 43 && x < 168 && P[j] < 110 && P[i] < 110) continue; o[i] = P[j]; o[i + 1] = P[j + 1]; o[i + 2] = P[j + 2]; }
      lampG(o, t, 112, 21, 34, 4, 0.8); for (let i = 0; i < N; i++) { const x = i % W; if (S.fire[i]) add(o, i, [80, 44, 10], wob(t * 1.2, Math.floor(x / 3) * 1.4) - 0.42); else if (S.pot[i] && Math.floor((wob(t, 20 + Math.floor(x / 9)) - 0.35) * 3 + bay(x, (i / W) | 0)) > 0) add(o, i, [40, 20, 4], 1); }
      glow(o, 170, 143, 40, [74, 32, 6], 0.2 + 0.42 * wob(t * 1.1, 8), S.brick); glow(o, 124, 112, 24, [70, 30, 6], 0.2 + 0.4 * wob(t * 1.1, 12), S.brick);
      for (let k = 0; k < 4; k++) { const v = mod(t * 0.6 + hs(k, 61), 1); dot(o, 166 + hs(k + Math.floor(t * 0.6 + hs(k, 61)) * 5, 62) * 9, 146 - v * 14, [255, 196, 96], 1 - v); }
      ripple(o, P, 58, 104, 96, 134, (y) => Math.sin(t * 2 + y * 0.28) * 1.6 * (136 - y) / 30); steam(o, t, 77, 134, 46, 32, 12, 7, 0.6, [240, 230, 214]); steam(o, t, 197, 88, 30, 24, 6, 31, 0.4, [240, 230, 214]); } };

  // 門口的慧明：月光從背後進來、薄霧；「大的給你」大堂的燈照到碗上
  CG.huiming = {
    prep(S) { S.out = S.out; S.dor = maskOf(S.base, (x, y, r, g, b) => x > 117 && x < 224 && y > 4 && y < 158 && b > r + 4); S.man = maskOf(S.base, (x, y, r, g, b) => x > 126 && x < 190 && y > 36 && y < 176 && r > b + 6); S.edge = maskOf(S.base, (x, y) => { const i = y * W + x; return S.man[i] && y < 130 && (S.dor[i + 1] || S.dor[i - 1] || S.dor[i + 2]); }); S.in = maskOf(S.base, (x, y, r, g, b) => (x < 117 || x > 223 || y > 156) && r > b + 12); },
    draw(S, t, o) { o.set(S.base); const f = onC(S, t)('father'), a = f >= 0 ? ease(f / 3) : 0, m = 0.6 + 0.2 * Math.sin(t * 0.7);
      fog(o, t, 86, 156, 0.8, 2.6, 2, S.dor, [150, 166, 206]); fog(o, t, 56, 108, 0.32, -1.6, 5, S.dor, [122, 138, 186]);
      for (let i = 0; i < N; i++) if (S.edge[i] && m > bay(i % W, (i / W) | 0) * 0.9) add(o, i, [26, 32, 52], 1);
      lampG(o, t, 39, 5, 52, 3, 0.8, WARM, S.in); if (a) { glow(o, 152, 84, 40, [78, 46, 14], 0.95 * a * (0.86 + 0.14 * wob(t, 5)), S.man); glow(o, 153, 82, 13, [70, 48, 20], 0.7 * a, null); }
      steam(o, t, 153, 78, 16, 9, a ? 5 : 3, 17, 0.42, [226, 222, 214]); } };

  // 天快亮的門口：手指上的水一滴一滴落下去，對面的窗子一盞一盞暗，屋頂後面的天光變亮
  CG.xueshou = {
    WIN: [[62, 78, 70, 82, 4], [116, 128, 69, 80, 8.5], [152, 162, 69, 79, 13]],
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 58 && l > (y > 33 ? 104 : 70) && !(x > 300 && r > b + 30) && !(x > 206 && x < 238 && y > 50)); S.eave = maskOf(S.base, (x, y, r, g, b) => x > 268 && y < 50 && r > b + 10); },
    draw(S, t, o) { o.set(S.base); const T = since(S, t), a = ease(T / 22); for (let y = 0; y < 58; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.sky[i]) { const q = Math.floor(cl((y - 40 + 26 * a) / 18) * (0.2 + 1.3 * a) * 3 + bay(x, y)) / 3; if (q > 0) add(o, i, [26, 16, 2], Math.min(q, 2)); } }
      this.WIN.forEach(([x0, x1, y0, y1, at], k) => { const u = cl((T - at) / 0.5); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x, j = i * 4; if (S.base[j] > S.base[j + 2] + 26 && lum(S.base, i) > 74) { if (u > bay(x, y)) { const l = lum(S.base, i); mix(o, i, [l * 0.24, l * 0.28, l * 0.4], 1); } else add(o, i, [30, 18, 4], wob(t * 0.6, k * 3) - 0.5); } } });
      lampG(o, t, 318, 10, 44, 2, 0.8, WARM, S.eave);
      [[188.5, 164, 0, 1.9], [239, 160, 0.8, 2.3]].forEach(([x, y, ph, sec], k) => { const v = mod(t + ph, sec); if (v < 0.9) { const g = v / 0.9; dot(o, x, y, [214, 232, 244], g); if (g > 0.6) dot(o, x, y + 1, [240, 250, 255], g); } else { const u = (v - 0.9) / 0.42, yy = y + 1 + u * u * 24; if (yy < 179) { dot(o, x, yy, [244, 252, 255]); dot(o, x, yy - 1, [186, 210, 228], 0.8); dot(o, x, yy - 2, [150, 176, 200], 0.4); } } }); } };

  // 第一場雪：細雪；壺口的白煙拉成一條細線往他那邊飄，「就是這個味道」時剛好飄到他面前
  CG.yan = {
    PATH: [[186, 94], [181, 87], [185, 77], [181, 67], [171, 61], [159, 61], [147, 57], [135, 51], [121, 48], [107, 46], [95, 42]],   // 從右邊石桌上的壺口飄到門前
    prep(S) { clean(S, [[172, 60, 26, 21, -28, 0], [172, 81, 21, 13, -28, 0]]); S.coal = maskOf(S.base, (x, y, r, g, b) => y > 106 && y < 113 && x > 191 && x < 217 && r > 150 && r > b + 70); S.warm = maskOf(S.base, (x, y, r, g, b) => r > b + 24); },
    draw(S, t, o) { o.set(S.cl); const s = onC(S, t)('scent'), u = s >= 0 ? cl(0.72 + s / 1.5 * 0.28) : 0.72 * ease(since(S, t) / 7);
      lampG(o, t, 110, 25, 34, 2, 0.5, [60, 28, 10]); for (let i = 0; i < N; i++) if (S.coal[i]) add(o, i, [80, 36, 6], wob(t * 1.1, (i % W) * 0.4) - 0.4);
      glow(o, 204, 110, 16, [50, 22, 6], 0.2 + 0.4 * wob(t * 1.1, 1), S.warm); steam(o, t, 218, 134, 15, 6, 4, 31, 0.7, [250, 250, 248]); steam(o, t, 248, 131, 15, 6, 4, 37, 0.7, [250, 250, 248]);
      if (!S.pt) { S.pt = []; walk(this.PATH, (x, y) => S.pt.push([x, y])); }
      for (let k = 0; k < 96; k++) { const v = mod(hs(k, 24) + t * 0.075, 1) * 1.02; if (v > u) continue; const [x, y] = S.pt[Math.min(S.pt.length - 1, Math.floor(v * S.pt.length))], X = Math.round(x + Math.sin(v * 8 - t * 1.1) * 2.6 * Math.sin(v * 3.14) + (hs(k, 25) - 0.5) * (1 + v * 3)), Y = Math.round(y + (hs(k, 26) - 0.5) * 3), r = 1.7 + v * 1.1, a = 0.95 * cl((u - v) * 9) * cl(v * 9 + 0.3); for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) { const d = Math.hypot(c, b) / r; if (d < 1 && a * (1.35 - d) > bay(X + c, Y + b)) dot(o, X + c, Y + b, [246, 248, 250], 0.42); } }
      if (s > 1.2) for (let k = 0; k < 6; k++) { const v = mod(hs(k, 14) + t * 0.3, 1), x = Math.round(98 - v * 9 + Math.sin(t + k) * 1.2), y = Math.round(43 - v * 3 + (hs(k, 15) - 0.5) * 5); if (Math.sin(v * 3.14) * 0.8 > bay(x, y)) dot(o, x, y, [240, 244, 246], 0.5); }
      for (let k = 0; k < (G.weather === 'snow' ? 74 : 0); k++) { const z = k % 3, v = mod(hs(k, 51) + t * (0.05 + z * 0.022), 1), x = mod(hs(k, 52) * W + Math.sin(t * 0.6 + k) * 5 - t * (2 + z * 2), W), y = v * H; dot(o, x, y, [250, 252, 255], 0.55 + z * 0.2); if (z === 2) dot(o, x + 1, y, [226, 234, 242], 0.6); } } };

  // 團圓飯：一桌熱氣；心核從淡淡的青光變成暖的橘色，光一圈一圈照到碗筷上
  CG.xiefu = {
    prep(S) { S.core = maskOf(S.base, (x, y, r, g, b, l) => Math.hypot(x - 168, y - 67) < 5 && l > 120); S.dish = maskOf(S.base, (x, y, r, g, b, l) => y > 90 && y < 136 && l > 96); S.warm = maskOf(S.base, (x, y, r, g, b) => r > b + 14); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('core'), a = c >= 0 ? ease(c / 1.2) : 0; [[23, 14], [135, 9], [240, 5]].forEach(([x, y], k) => lampG(o, t, x, y, 34, k * 2.3, 0.75));
      if (a < 1) { for (let i = 0; i < N; i++) if (S.core[i] && 1 - a > bay(i % W, (i / W) | 0)) { const l = lum(S.base, i); mix(o, i, [l * 0.5, l * 0.94, l * 0.95], 0.9); } glow(o, 168, 67, 17, [-20, 46, 60], (0.4 + 0.14 * Math.sin(t * 1.4)) * (1 - a), null); }
      if (a) { glow(o, 168, 67, 12 + 26 * a, [104, 54, 12], a * (0.62 + 0.12 * Math.sin(t * 2)), null); for (let i = 90 * W; i < 142 * W; i++) { const x = i % W, y = (i / W) | 0, d = Math.hypot(x - 168, (y - 67) * 1.5); if (S.dish[i] && d < c * 90 && Math.floor(0.6 * 3 * cl(1.25 - d / 220) + bay(x, y)) > 0) add(o, i, [22, 13, 0], 1); for (let k = 0; k < 4; k++) { const R = (c - k * 1.3) * 78, q = 1 - Math.abs(d - R) / 9; if (R > 20 && R < 260 && q > 0 && q * (S.dish[i] ? 1.2 : 0.5) > bay(x, y)) add(o, i, S.dish[i] ? [44, 30, 10] : [26, 12, 2], 1); } } }
      [[52, 101, 10], [92, 104, 10], [130, 105, 12], [177, 109, 13], [202, 111, 8], [228, 113, 13], [282, 117, 14]].forEach(([x, y, w], k) => steam(o, t, x, y, 27, w, 5, 13 + k * 7, 0.5)); } };

  // 門口騎著赤兔：天邊那道白光、馬鼻子的白氣、雉雞翎；選了這一扇門，客棧的燈亮一點
  CG.lubu = {
    LAMP: [[31, 46, 20], [156, 74, 11], [183, 79, 11], [206, 85, 9]],
    prep(S) { S.win = maskOf(S.base, (x, y, r, g, b) => x < 206 && r > 196 && g > 140 && r > b + 50 && !(x > 60 && x < 146 && y > 38 && y < 80)); S.far = maskOf(S.base, (x, y, r, g, b) => x > 252 && y > 112 && y < 130 && r > 170 && r > b + 60); S.sky = maskOf(S.base, (x, y, r, g, b) => y < 112 && x > 214 && b > r + 8); S.step = maskOf(S.base, (x, y, r, g, b, l) => y > 128 && x < 216 && l > 74); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), p = on('paw'), c = on('choose'), a = c >= 0 ? ease(c / 2) : 0, bl = mod(t, 3.7), fl = bl < 0.12 || (bl > 0.24 && bl < 0.5);
      for (let y = 15; y < 61; y++) { const e = Math.min(1, (y - 13) / 9, (62 - y) / 9), g = fl ? 1 : 0.55 + 0.25 * Math.sin(t * 2.2 + y * 0.2); dot(o, 275, y, [255, 255, 255], e * g); if (fl && e > 0.4) { dot(o, 274, y, [190, 214, 246], 0.7 * e); dot(o, 276, y, [190, 214, 246], 0.7 * e); } else if (g < 0.45) dot(o, 275, y, [120, 150, 194], 0.5); } glow(o, 275, 38, 30, [22, 34, 54], fl ? 0.7 : 0.24, S.sky);
      for (let i = 0; i < N; i++) if (S.win[i]) { const x = i % W, y = (i / W) | 0; add(o, i, [34, 26, 12], (wob(t * 0.5, Math.floor(x / 37) + (y > 60 ? 9 : 0)) - 0.62) + a * 0.9); }
      this.LAMP.forEach(([x, y, r], k) => lampG(o, t, x, y, r * (1 + 0.5 * a), k * 2.3, 0.8 + 0.7 * a)); if (a) for (let y = 128; y < 176; y++) for (let x = 0; x < 216; x++) { const i = y * W + x; if (S.step[i] && Math.floor(a * 1.1 * cl(1.2 - (y - 128) / 44) * 3 * cl((226 - x) / 60) + bay(x, y)) > 0) add(o, i, [20, 11, 0], 1); }
      const g = 0.6 + Math.pow(Math.max(0, Math.sin(t * 0.8)), 2); ripple(o, S.base, 207, 50, 221, 62, (y) => Math.sin(t * 3.4 + y * 0.4) * 1.3 * g * (63 - y) / 12);
      ripple(o, S.base, 236, 56, 254, 68, (y) => Math.sin(t * 2.2 + y * 0.35) * 1.4 * (69 - y) / 12); steam(o, t, 240, 66, 20, 7, 4, 7, 0.5); steam(o, t, 248, 66, 20, 7, 4, 17, 0.5);
      const b = mod(t + 0.4, 2.8) / 1.5; if (b < 1) for (let k = 0; k < 14; k++) { const x = Math.round(273 + b * 15 + (hs(k, 45) - 0.3) * (2 + b * 8)), y = Math.round(97 + b * 3 + (hs(k, 46) - 0.5) * (2 + b * 7)); if ((1 - b) > bay(x, y) * 0.8) dot(o, x, y, [226, 234, 244], 0.62); }
      if (p >= 0 && p < 2.4) for (const h of [0, 0.8]) { const u = (p - h) / 0.9; if (u < 0 || u > 1) continue; for (let k = 0; k < 12; k++) dot(o, 250 + (hs(k, 81) - 0.4) * 34 * ease(u), 161 - Math.sin(u * 3.14) * hs(k, 82) * 7 + 2, k % 4 ? [176, 162, 140] : [255, 226, 150], (1 - u) * 0.9); } } };

  // 抄名冊：小油燈；燈花爆兩回；「不算白等」時名冊從她手邊往外，一行一行亮過去
  CG.haire = {
    ROLL: [[163, 108], [198, 101], [216, 113], [220, 150], [233, 180], [181, 180], [176, 124], [160, 112]],
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 12 && l > 34); S.roll = maskOf(S.base, (x, y, r, g, b, l) => inP(this.ROLL, x, y) && l > 72); S.face = maskOf(S.base, (x, y, r, g, b, l) => x > 142 && x < 168 && y > 42 && y < 64 && l > 96); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), sp = on('spark'), nm = on('names'), pop = sp >= 0 ? Math.max(0, 1 - Math.abs(sp - 0.35) * 5, 1 - Math.abs(sp - 1.25) * 5) : 0, f = cl(wob(t * 0.8, 6) + pop);
      ripple(o, S.base, 109, 80, 118, 88, (y) => Math.sin(t * 5.2 + y * 0.5) * (1.1 + pop) * (88 - y) / 7); glow(o, 113, 84, 74, [48, 26, 8], 0.14 + 0.36 * f + pop * 0.3, S.warm); glow(o, 113, 83, 12, [76, 52, 20], 0.3 + 0.4 * f, null); for (let i = 0; i < N; i++) if (S.face[i] && Math.floor(f * 1.4 + bay(i % W, (i / W) | 0)) > 0) add(o, i, [14, 8, 2], 1);
      if (sp >= 0) [0.3, 1.2].forEach((h, n) => { for (let k = 0; k < 8; k++) { const u = (sp - h) / (0.5 + hs(k, 21 + n) * 0.4); if (u < 0 || u > 1) continue; const x = 113 + (hs(k, 23 + n) - 0.5) * 30 * u, y = 81 - u * (12 + hs(k, 25 + n) * 10) + u * u * 16; dot(o, x, y, k % 2 ? [255, 236, 170] : [255, 170, 70], 1 - u * 0.6); if (u < 0.5) dot(o, x + 1, y, [255, 200, 110], 0.6); } });
      if (nm >= 0) { const b = 100 + nm * 15; for (let y = 100; y < H; y++) for (let x = 158; x < 236; x++) { const i = y * W + x; if (!S.roll[i]) continue; const yy = y + (x - 190) * 0.12, d = b - yy; if (d < 0) continue; const q = d < 5 ? 1 : 0.42; if (q > bay(x, y) * 0.99) add(o, i, d < 5 ? [64, 50, 22] : [24, 17, 4], 1); } } } };

  // 銅鏡：一開始是黑的；掌心的裂痕亮起來又淡下去，白衣的人影才像水波一樣浮出來
  CG.mohui = {
    sex: 1,
    prep(S) { S.crk = maskOf(S.base, (x, y, r, g, b, l) => x > 109 && x < 124 && y > 107 && y < 119 && b >= r - 4 && l > 150); S.halo = maskOf(S.base, (x, y, r, g, b, l) => { const d = Math.hypot(x - 164, y - 89); return d > 31.5 && d < 48 && l > 128 && y < 92 && !(x > 172 && x < 181); }); S.hk = new Float32Array(N).fill(1); for (let i = 0; i < N; i++) if (S.halo[i]) S.hk[i] = Math.min(1, lum(S.base, ((i / W) | 0) * W + 232) / lum(S.base, i)); S.moon = maskOf(S.base, (x, y, r, g, b, l) => x > 262 && y < 60 && b > r + 10); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), pa = on('palm'), mi = on('mirror'), m = mi >= 0 ? ease(mi / 4) : 0, pg = pa >= 0 ? Math.sin(cl(pa / 3.4) * Math.PI) : 0;
      for (let y = 60; y < 118; y++) for (let x = 136; x < 192; x++) { const r = Math.hypot(x - 164, y - 89); if (r > 26.4) continue; const i = y * W + x, A = m > 0 ? 0.7 + (1 - m) * 5 : 0, d = A * Math.sin(r * 0.62 - t * 4.2), sx = Math.round(cl(x + (x - 164) / (r + 0.1) * d, 139, 189)), sy = Math.round(cl(y + (y - 89) / (r + 0.1) * d, 64, 114)), j = Math.hypot(sx - 164, sy - 89) < 26 ? sy * W + sx : i, sh = x - 164 + (y - 89) < -22 && x - 164 + (y - 89) > -29 ? 1 : 0; const see = m * 1.5 - (r / 26) * 0.45;
        if (see > bay(x, y)) mix(o, i, [P[j * 4], P[j * 4 + 1], P[j * 4 + 2]], 1); else mix(o, i, sh ? [44, 56, 76] : [18 + (y - 62) * 0.14, 24 + (y - 62) * 0.18, 38 + (y - 62) * 0.24], 1);
        if (mi >= 0 && mi < 5) for (let k = 0; k < 3; k++) if (Math.abs(r - (mi - k * 0.8) * 11) < 0.8 && mi > k * 0.8) add(o, i, [60, 76, 92], 1 - mi / 5.4); }
      if (m < 1) for (let i = 0; i < N; i++) if (S.halo[i] && 1 - m > bay(i % W, (i / W) | 0)) { o[i * 4] *= S.hk[i]; o[i * 4 + 1] *= S.hk[i]; o[i * 4 + 2] *= S.hk[i]; } if (m) glow(o, 164, 89, 52, [18, 26, 36], m * (0.5 + 0.1 * Math.sin(t * 1.3)), S.halo);
      for (let i = 0; i < N; i++) if (S.crk[i]) mix(o, i, pg > 0.05 ? [226, 244, 255] : [178, 150, 134], pg > 0.05 ? 0.4 + 0.6 * pg : pa >= 0 ? 0.5 : 0.85); if (pg > 0.02) { glow(o, 116, 113, 20, [54, 84, 124], 1.1 * pg, null); for (let k = 0; k < 6; k++) { const v = mod(hs(k, 33) + t * 0.5, 1); dot(o, 112 + hs(k, 34) * 9, 111 - v * 13, [200, 228, 255], pg * (1 - v)); } }
      glow(o, 291, 18, 30, [26, 34, 52], 0.42 + 0.12 * Math.sin(t * 0.8), S.moon); } };

  // 打烊前最後一曲：窗紙上的紅一點一點退；最高音落下時弦上閃一下，整張圖變成深藍
  CG.guqu = {
    prep(S) { const R = [[76, 131, 50, 84], [191, 241, 50, 84], [249, 306, 48, 85], [62, 206, 0, 21]]; S.win = maskOf(S.base, (x, y, r, g, b, l) => R.some(([a, c, d, e]) => x >= a && x < c && y >= d && y < e) && l > 74 && (r > g + 22 || b > g + 12) && Math.hypot(x - 117, y - 58) > 5 && Math.hypot(x - 204, y - 53) > 5 && !(x < 92 && y > 70)); S.flr = maskOf(S.base, (x, y, r, g, b) => ((x > 168 && x < 246 && y > 116 && y < 151) || (x > 92 && x < 114 && y > 108 && y < 120)) && r > 140 && r > g + 60); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), f = on('fade'), d = on('dusk'), a = Math.max(f >= 0 ? 0.72 * cl(f / 14) : 0, d >= 0 ? 0.72 + 0.28 * ease(d / 3) : 0), z = d >= 0 ? ease(d / 4) : 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, l = lum(S.base, i), B = bay(x, y); if (S.win[i]) { const k = Math.floor(cl(a * 1.15) * 6 + B * 0.99) / 6; mix(o, i, [24 + l * 0.1, 38 + l * 0.2, 80 + l * 0.34], Math.min(1, k)); } else { if (S.flr[i]) { const k = Math.floor(a * 6 + B * 0.99) / 6; mix(o, i, [100, 30, 42], Math.min(1, k)); } const l2 = lum(o, i), k = Math.floor((a * 0.35 + z * 0.4) * 8 + B * 0.98) / 8; mix(o, i, [l2 * 0.42, l2 * 0.54, l2 * 0.92], Math.min(0.75, k)); } }
      const s = d >= 0 ? d / 0.7 : -1; if (s >= 0 && s < 1) { walk([[84, 86], [75, 103], [66, 121]], (x, y, v) => { const q = 1 - Math.abs(v - s) * 3; if (q > 0) { dot(o, x, y, [255, 252, 232], q); dot(o, x + 1, y, [255, 240, 196], q * 0.6); } }); const x = 84 - s * 18, y = 86 + s * 35; for (let k = -5; k <= 5; k++) { dot(o, x + k, y, [255, 252, 232], 1 - Math.abs(k) / 6); dot(o, x, y + k, [255, 252, 232], 1 - Math.abs(k) / 6); } }
      if (d < 0) { const v = Math.floor(t * 5) % 2; walk([[83, 88], [75, 103], [67, 119]], (x, y, u) => { if (Math.sin(u * 9 + t * 8) > 0.86) dot(o, x + v, y, [246, 226, 190], 0.6); }); } } };

  // 渡口的兩盞燈：她手上那一盞從暗到亮，水面的光越照越遠，最後照到對岸的蘆葦
  CG.qiushui = {
    sex: 1,
    prep(S) { S.lamp = maskOf(S.base, (x, y) => Math.hypot(x - 206.8, y - 40.8) < 10); S.halo = maskOf(S.base, (x, y, r, g, b, l) => { const d = Math.hypot(x - 207, y - 41); return d >= 10 && d < 27 && d < Math.hypot(x - 231.5, y - 45.5) + 1 && !(x < 197 && y > 20) && !(y > 50 && x < 209); }); S.gold = maskOf(S.base, (x, y, r, g, b, l) => r > b + 8 && l > 40 && ((y > 104 && (x > 236 || (y > 146 && x > 178))) || (y > 76 && y < 110 && (x > 222 || x < 74)))); S.wat = maskOf(S.base, (x, y, r, g, b, l) => y > 108 && !inP([[56, 104], [240, 116], [232, 140], [214, 156], [150, 154], [100, 146], [70, 126]], x, y) && b > r - 6 && l > 34); S.st = starsOf(S.base, (x, y) => y < 60 && x > 74 && x < 262 && Math.hypot(x - 112, y - 19) > 9 && !(x > 158)).concat([[238, 7], [258, 13]]); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), c = on('light'), v = on('river'), a = c >= 0 ? cl((c - 0.5) / 0.35) * (c > 0.95 && c < 1.1 ? 0.5 : 1) : 0, R = 34 + (c >= 0 ? ease((c - 0.5) / 4) * 62 : 0) + (v >= 0 ? ease(v / 5) * 150 : 0);
      if (a < 1) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (!S.lamp[i] && !S.halo[i]) continue; if (a > bay(x, y)) continue; const l = lum(S.base, i), j = i * 4; if (S.lamp[i]) mix(o, i, [l * 0.38 + 8, l * 0.38 + 10, l * 0.42 + 14], 1); else if (o[j] > o[j + 2] + 24) mix(o, i, [l * 0.55, l * 0.52, l * 0.55], 1); else mix(o, i, [30, 48, 78], 0.62); }
      for (let i = 76 * W; i < N; i++) if (S.gold[i]) { const x = i % W, y = (i / W) | 0, d = Math.hypot(x - 218, (y - 112) * (y > 108 ? 1.5 : 1)), lit = cl((R - d) / 16), sh = Math.sin(y * 0.9 + Math.sin(t * 1.1 + y * 0.3) * 2 - t * 2.4 + x * 0.05); if (lit <= bay(x, y)) { const l = lum(S.base, i); mix(o, i, [l * 0.3, l * 0.4, l * 0.46], 0.92); } else if (y > 108 && sh > 0.45) add(o, i, [40, 30, 8], 1); else if (y > 108 && sh < -0.6) { o[i * 4] *= 0.72; o[i * 4 + 1] *= 0.76; o[i * 4 + 2] *= 0.9; } }
      wave(o, t, S.wat, 109, 180, [12, 18, 26], 0.05, 0.62, 1.1, 0.66); glow(o, 231, 45, 22, [66, 44, 14], 0.22 + 0.26 * wob(t * 0.6, 3), null); if (a) glow(o, 207, 41, 24 + (c < 2 ? (2 - c) * 6 : 0), [74, 50, 16], a * (0.26 + 0.28 * wob(t * 0.6, 8) + (c < 1.8 ? (1.8 - c) * 0.4 : 0)), null);
      twinkle(o, t, S.st); } };

  // 七塊木牌：水鳥拍著翅膀飛走，河面慢慢靜下來；蘆葦晃，水面有光，眼淚
  CG.hailao = {
    FRONT: [[150, 82], [159, 85], [165, 91], [169, 97], [172, 96], [180, 88], [183, 90], [179, 97], [181, 101], [174, 105], [168, 109], [164, 113], [154, 111], [154, 105], [162, 102], [156, 96], [151, 88]],
    // 每隻鳥：左、上、右、下、身體在第幾列、往右往上飛多快、慢幾秒
    BIRD: [[207, 8, 246, 51, 38, 26, 20, 0.1], [161, 19, 203, 47, 38, 24, 22, 0.4], [163, 54, 192, 84, 74, 28, 26, 0.2], [244, 38, 272, 58, 42, 22, 15, 0], [201, 56, 229, 73, 68, 20, 18, 0.6], [269, 10, 286, 25, 21, 14, 9, 0.3], [250, 21, 264, 30, 27, 9, 6, 0.8], [282, 31, 297, 39, 36, 9, 6, 1], [140, 42, 159, 51, 47, 11, 9, 0.7], [187, 45, 201, 54, 50, 8, 6, 1.2], [229, 55, 243, 63, 60, 8, 7, 1], [172, 52, 178, 56, 54, 6, 5, 1.4], [193, 63, 199, 67, 65, 6, 5, 1.5], [247, 65, 253, 69, 67, 6, 5, 1.2], [150, 83, 182, 112, 102, 30, 30, 0]],
    prep(S) { const P = S.base, B = this.BIRD, key = (i) => P[i * 4] * 65536 + P[i * 4 + 1] * 256 + P[i * 4 + 2], inB = (x, y) => B.some((b, k) => k < 14 && x >= b[0] - 1 && x < b[2] + 1 && y >= b[1] - 1 && y < b[3] + 1), row = [];
      for (let y = 0; y < 90; y++) { const s = new Set(); for (let x = 146; x < 318; x++) { const i = y * W + x; if (!inB(x, y) && lum(P, i) > 150 && (y < 52 || P[i * 4] > P[i * 4 + 2] + 4)) s.add(key(i)); } row.push(s); }
      S.cl = P.slice(); S.bird = B.map((b, n) => { const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h); let sky; if (n < 14) { sky = (x, y) => { const k = key(y * W + x); for (let d = -2; d <= 2; d++) if (y + d >= 0 && row[y + d].has(k)) return true; return y > 80 && P[(y * W + x) * 4 + 2] > P[(y * W + x) * 4] + 10 && lum(P, y * W + x) < 200; }; } else sky = (x, y) => { const i = (y * W + x) * 4; return !inP(this.FRONT, x, y) || !(P[i] > P[i + 1] + 28) && (P[i + 1] > P[i + 2] + 22 || (lum(P, y * W + x) < 96) || (P[i] > P[i + 2] + 26)); };
        const out = new Uint8Array(w * h), q = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((!x || !y || x === w - 1 || y === h - 1) && sky(x0 + x, y0 + y)) { out[y * w + x] = 1; q.push(y * w + x); } for (let k = 0; k < q.length; k++) { const x = q[k] % w, y = (q[k] / w) | 0; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + c; if (X >= 0 && Y >= 0 && X < w && Y < h && !out[Y * w + X] && sky(x0 + X, y0 + Y)) { out[Y * w + X] = 1; q.push(Y * w + X); } } }
        for (let k = 0; k < w * h; k++) m[k] = out[k] ? 0 : 1; const px = new Uint8Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = P[((y0 + y) * W + x0 + x) * 4 + k];
        return { m, px, w, h }; });
      // 鳥飛走以後露出來的天空、蘆葦：天空有幾階顏色，左右兩邊各看是第幾階，中間用網點接起來
      const all = new Uint8Array(N), cnt = new Map(); S.bird.forEach((s, n) => { const [x0, y0] = B[n]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.m[y * s.w + x]) for (let e = -1; e < 2; e++) for (let c = -1; c < 2; c++) all[(y0 + y + e) * W + x0 + x + c] = n === 14 ? 2 : 1; });
      for (let y = 0; y < 76; y++) for (let x = 146; x < 318; x++) { const i = y * W + x; if (!all[i] && lum(P, i) > 185 && (y < 52 || P[i * 4] > P[i * 4 + 2] + 4)) { const k = key(i), v = cnt.get(k) || [0, 0]; v[0]++; v[1] += y; cnt.set(k, v); } }
      const G = [...cnt].filter(([, v]) => v[0] > 150).sort((p, q) => p[1][1] / p[1][0] - q[1][1] / q[1][0]).map(([k]) => k), gi = new Map(G.map((k, n) => [k, n]));
      const side = (x, y, d) => { let s = 0, n = 0; for (let k = 0; k < 60 && n < 8; k++, x += d) { if (x < 124 || x >= W) break; const i = y * W + x, g = all[i] ? undefined : gi.get(key(i)); if (g !== undefined) { s += g; n++; } } return n > 2 ? s / n : -1; };
      for (let y = 0; y < 84; y++) for (let x = 124; x < W - 1; x++) { const i = y * W + x; if (all[i] !== 1) continue; let e = x; while (all[y * W + e] === 1) e++; const L = side(x - 1, y, -1), R = side(e, y, 1); for (let c = x; c < e; c++) { const j = y * W + c, u = (c - x + 1) / (e - x + 1), v = L < 0 ? R : R < 0 ? L : L + (R - L) * u; if (v >= 0 && y < 80) { const k = G[Math.min(G.length - 1, Math.floor(v + bay(c, y)))]; S.cl[j * 4] = k >> 16; S.cl[j * 4 + 1] = (k >> 8) & 255; S.cl[j * 4 + 2] = k & 255; } else { let q = e; while (q < 240 && !(P[(y * W + q) * 4 + 2] > P[(y * W + q) * 4] + 6)) q++; for (let k = 0; k < 3; k++) S.cl[j * 4 + k] = P[(y * W + q + ((c * 3) & 3)) * 4 + k]; } } x = e; }
      for (let i = 0; i < N; i++) if (all[i] === 2) { const x = i % W, y = (i / W) | 0, j = y * W + 139 + mod(x - 151 + (y >> 3) * 5, 12); for (let k = 0; k < 3; k++) S.cl[i * 4 + k] = P[j * 4 + k]; }
      S.wat = maskOf(P, (x, y, r, g, b, l) => x > 200 && y > 90 && y < 150 && l > 128 && !(r > g + 26)); S.reed = maskOf(P, (x, y, r, g, b) => (x < 58 && y > 36 && y < 108) || (x > 140 && x < 212 && y > 60 && y < 126)); },
    draw(S, t, o) { const C = S.cl; o.set(C); const c = onC(S, t)('birds'), g = 0.5 + 0.5 * Math.sin(t * 0.5);
      const sway = (x0, x1, y0, y1, ph) => { for (let y = y0; y < y1; y++) { const d = Math.round(Math.sin(t * 1.2 + y * 0.05 + ph) * (0.6 + g) * Math.pow((y1 - y) / (y1 - y0), 1.3) * 1.6); if (d) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4, j = (y * W + cl(x - d, x0, x1 - 1)) * 4; o[i] = C[j]; o[i + 1] = C[j + 1]; o[i + 2] = C[j + 2]; } } };
      sway(0, 42, 34, 106, 0); sway(140, 186, 54, 116, 1.4); wave(o, t, S.wat, 90, 150, [22, 18, 4], 0.09, 0.5, 1.3, 0.6);
      tears(o, t, [[112, 62, 22, 2.1, 0], [105, 63, 24, 2.6, 1.1]]);
      const go = c >= 0; this.BIRD.forEach((b, n) => { const s = S.bird[n], [x0, y0, , , by, vx, vy, dl] = b, u = go ? Math.max(0, c - dl) : 0, k = u * u / (u + 1.1), dx = Math.round(k * vx), dy = Math.round(-k * vy + Math.sin(t * 2 + n) * 0.8), far = n > 5 && n < 14, sp = far ? 6 : n === 0 ? 7 : 9, ph = Math.sin(t * sp + n * 1.9), z = go && u > 0 ? (ph > 0.3 ? 1 : ph > -0.3 ? 0.5 : -0.45) : (ph > -0.2 ? 1 : 0.6), bd = by - y0, half = far ? 1 : n ? 4 : 5, up = n === 3 ? -1 : 1; if (x0 + dx > W || y0 + s.h + dy + 8 < 0) return;
        const at = (x, q) => { const Y = Math.round(bd + q * -up); return Y >= 0 && Y < s.h && s.m[Y * s.w + x] ? Y * s.w + x : -1; };   // q：往翅膀那一邊幾格
        for (let y = -20; y < s.h + 24; y++) for (let x = 0; x < s.w; x++) { const q = (y - bd) * -up; let j; if (q > half) j = at(x, half + (q - half) / (z > 0 ? z : 0.16)); else { j = at(x, q); if (z < 0 && q < -half) { const w = at(x, half + (-q - half) / -z); if (w >= 0) j = w; } } if (j >= 0) dot(o, x0 + x + dx, y0 + y + dy, [s.px[j * 3], s.px[j * 3 + 1], s.px[j * 3 + 2]]); } }); } };

  // 仙池：水裡的星星、雲海；天璇說完話，水面起波紋，她的倒影晃散
  CG.yaoguang = {
    DIP: [[284, 114], [289, 134], [262, 140], [254, 122], [231, 116], [211, 109]],
    prep(S) { S.wat = maskOf(S.base, (x, y, r, g, b, l) => x < 181 ? y > 142 - x * 45 / 181 : y > 98); S.cloud = maskOf(S.base, (x, y, r, g, b, l) => y > 48 && y < 77 && l > 150 && !(x > 70 && x < 150) && !(x > 166 && x < 262 && y < 72)); S.st = starsOf(S.base, (x, y) => y < 54 && !(x > 88 && x < 160) && !(x > 164 && x < 264)); },
    draw(S, t, o) { const P = S.base; o.set(P); const r = onC(S, t)('ripple'), A = 0.5 + (r >= 0 ? 6 * ease(r / 3) : 0), k = r >= 0 ? ease((r - 1.8) / 4) : 0;
      for (let y = 100; y < 178; y++) for (let x = 66; x < 172; x++) { const i = y * W + x; if (!S.wat[i]) continue; const d = Math.round(A * Math.sin(y * 0.5 - t * (r >= 0 ? 4.6 : 1.6)) * cl((y - 98) / 20)), j = y * W + cl(x + d, 60, 176), src = S.wat[j] ? j : i, out = k * 1.05 > bay(x + ((t * 6) | 0), y), q = y * W + 184; mix(o, i, out ? [P[q * 4], P[q * 4 + 1], P[q * 4 + 2]] : [P[src * 4], P[src * 4 + 1], P[src * 4 + 2]], 1); }
      if (r >= 0) for (let y = 98; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.wat[i]) continue; const d = Math.hypot(x - 122, (y - 112) * 2.1); for (let n = 0; n < 6; n++) { const R = (r - n * 0.9) * 26; if (R > 2 && Math.abs(d - R) < 1.3 && 1.1 - R / 230 > bay(x, y)) add(o, i, [58, 66, 104], 1 - R / 260); } }
      fog(o, t, 48, 78, 0.9, 3.4, 1, S.cloud, [196, 190, 226]); wave(o, t, S.cloud, 48, 77, [14, 14, 10], 0.06, 0.16, 0.5, 0.62); twinkle(o, t, S.st);
      this.DIP.forEach(([x, y], n) => { const v = 0.5 + 0.5 * Math.sin(t * (1 + hs(n, 3)) + n * 2.1), w = r >= 0 ? Math.round(Math.sin(t * 4 + n) * 1.3) : 0; if (w) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const i = (y + b) * W + x + a, j = (y + b) * W + x + 6; mix(o, i, [P[j * 4], P[j * 4 + 1], P[j * 4 + 2]], 1); } } dot(o, x + w, y, v > 0.3 ? [250, 252, 255] : [150, 170, 214]); for (const e of [-1, 1]) { dot(o, x + w + e, y, [150, 172, 226], v * 0.8); dot(o, x + w, y + e, [150, 172, 226], v * 0.8); } if (v > 0.9) for (const e of [-2, 2]) { dot(o, x + w + e, y, [96, 116, 176], 0.6); dot(o, x + w, y + e, [96, 116, 176], 0.6); } });
      const g = mod(t * 0.22, 1); [[120, 31], [119, 28], [119, 25], [122, 21], [125, 18], [128, 16], [134, 13], [140, 12], [145, 13], [150, 16], [153, 21], [153, 26]].forEach(([x, y], n) => { const q = 1 - Math.abs(n / 11 - g * 1.4 + 0.2) * 5; if (q > 0) { dot(o, x, y, [255, 252, 226], q); dot(o, x + 1, y, [255, 236, 170], q * 0.6); } }); } };

  // 九霄雷閣的樓頂：雲海、從木架中間飄過去的薄雲、星星；「它會應我」時小鐘亮一圈光
  CG.zhongwan = {
    prep(S) { S.st = starsOf(S.base, (x, y) => y < 88 && Math.hypot(x - 48, y - 31) > 20 && !(x > 84 && x < 224 && y < 64 && !(x > 124 && x < 194 && y > 44))); S.cloud = maskOf(S.base, (x, y, r, g, b, l) => y > 56 && b > r + 6 && l > 74 && (x < 104 || x > 214) && !(y > 150 && x > 60 && x < 300)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 122 && b > r + 5 && !(x > 118 && x < 176 && y > 62)); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('hum'); fog(o, t, 78, 176, 0.75, 3.4, 1, S.cloud, [168, 184, 206]); fog(o, t, 96, 170, 0.6, 5.2, 6, S.cloud, [196, 208, 222]);
      for (let k = 0; k < 3; k++) { const cx = mod(k * 170 + t * (5 + k), 470) - 75, cy = 74 + k * 13, w = 52 + k * 10; for (let y = cy - 9; y < cy + 9; y++) for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(W, cx + w); x++) { const i = y * W + x, m = 1 - Math.hypot((x - cx) / w, (y - cy - Math.sin(x * 0.13 + k) * 2.4) / 8); if (S.sky[i] && m * 1.1 > bay(x, y)) mix(o, i, [120, 136, 164], m > 0.45 ? 0.42 : 0.26); } }
      twinkle(o, t, S.st); glow(o, 48, 31, 42, [26, 30, 46], 0.4 + 0.14 * Math.sin(t * 0.7), S.sky);
      if (c >= 0) { glow(o, 155, 95, 15, [84, 62, 20], 0.85 * Math.exp(-c * 0.45) * (0.8 + 0.2 * Math.sin(t * 9)), null); for (let n = 0; n < 3; n++) { const v = c - n * 0.55, R = 6 + v * 26; if (v < 0 || R > 74) continue; const q = 1 - R / 74; for (let a = 0; a < 200; a++) { const x = Math.round(155 + Math.cos(a * 0.0314) * R), y = Math.round(95 + Math.sin(a * 0.0314) * R); if (q * 1.15 > bay(x, y)) dot(o, x, y, [255, 232, 164], 0.4 + 0.5 * q); } } } } };

  // ---------- 冬天版：同一張圖的雪景。枝上的雪偶爾鬆下一小撮、嘴邊的白氣、雪面的霜光；其他特效跟原本那張一樣 ----------
  // 圖是 img/cg/名字-w.png；cold.prep 分好雪景的天空和牆，draw 用原本那一張的。S.cold：{ sift: [[x, y, 掉多深]…], sec: 隔幾秒, br: [嘴的 x, y, 往左 -1 往右 1] }
  const winter = (o, t, S) => { const V = S.cold;
    V.sift.forEach(([x, y, fall], k) => { const u = mod(t / V.sec + k / V.sift.length + hs(k, 91) * 0.1, 1) * V.sec, id = k + Math.floor(t / V.sec + k / V.sift.length + hs(k, 91) * 0.1) * 17; if (u < 3) for (let n = 0; n < 14; n++) { const v = u - hs(n + id * 9, 92) * 0.5, d = 8 * v + 13 * v * v; if (v < 0 || d > fall * (0.75 + hs(n, 93) * 0.25)) continue; const X = x + (hs(n + id * 9, 94) - 0.5) * (4 + v * 4), c = [214, 226, 238]; dot(o, X, y + d, c, 0.95 - v * 0.2); if (n < 4) { dot(o, X + 1, y + d, c, 0.9 - v * 0.3); dot(o, X, y + d - 1, c, 0.6 - v * 0.2); } } });
    const [bx, by, s] = V.br || [], u = mod(t + 1.2, 4.4); if (V.br && u < 2.6) for (let n = 0; n < 4; n++) { const v = u - n * 0.22; if (v < 0) continue; const a = Math.sin(Math.PI * cl(v / 2)) * (0.72 - v * 0.14), r = 1.1 + v * 1.9, x = bx + s * (1.5 + v * 5.4), y = by - v * 2.6 + (hs(n, 95) - 0.5) * 3; for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) { const d = Math.hypot(xx, yy * 1.3) / r; if (d < 1 && a * (1.15 - d) > bay(x + xx, y + yy)) dot(o, x + xx, y + yy, [222, 230, 238], 0.26); } }
    S.ice.forEach(([x, y], k) => { const v = Math.sin(t * (0.8 + hs(k, 96)) + k * 2.6); if (v > 0.86) { dot(o, x, y, [255, 255, 255]); if (v > 0.965) for (const e of [-1, 1]) { dot(o, x + e, y, [244, 250, 255], 0.6); dot(o, x, y + e, [244, 250, 255], 0.6); } } }); };
  const iceOf = (S, n, y0) => { const L = [], P = S.base; for (let k = 0; k < 4000 && L.length < n; k++) { const x = 2 + Math.floor(hs(k, 97) * (W - 4)), y = y0 + Math.floor(hs(k, 98) * (H - 3 - y0)), i = (y * W + x) * 4, l = lum(P, y * W + x); if (P[i + 2] > P[i] + 8 && l > 150 && l < 228 && L.every(([a, c]) => Math.hypot(a - x, c - y) > 9)) L.push([x, y]); } return L; };
  // 從一小塊牆取顏色，再從幾個點往外連過去：牆的範圍照圖走，不會在人旁邊留下直直的一刀
  const wallOf = (S, boxes, seeds, y0, y1) => { const P = S.base, C = new Map(), key = (i) => P[i * 4] << 16 | P[i * 4 + 1] << 8 | P[i * 4 + 2], m = new Uint8Array(N); for (const [a, c, d, e] of boxes) for (let y = c; y < e; y++) for (let x = a; x < d; x++) { const k = key(y * W + x); C.set(k, (C.get(k) || 0) + 1 / ((d - a) * (e - c))); }
    const ok = (i) => (C.get(key(i)) || 0) > 0.004, Q = seeds.map(([x, y]) => y * W + x); while (Q.length) { const i = Q.pop(), x = i % W, y = (i / W) | 0; if (m[i] || y < y0 || y >= y1 || !ok(i)) continue; m[i] = 1; if (x) Q.push(i - 1); if (x < W - 1) Q.push(i + 1); Q.push(i - W, i + W); } return m; };
  const LWALL = [[20, 60], [84, 80], [94, 50], [100, 46], [150, 62], [160, 60], [160, 84], [172, 79], [176, 80], [182, 70], [262, 74], [290, 64], [300, 80], [310, 60]];
  const near = (r, g, b, L, d = 7) => L.some((c) => Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b) < d);
  CG.lian.cold = { prep(S) { S.cold = { sec: 11, sift: [[272, 52, 62], [231, 14, 40], [217, 48, 44]], br: [141, 75, 1] }; S.ice = iceOf(S, 16, 92);
    S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 42 && (x > 184 || x < 100) && l < 178 && (near(r, g, b, [[64, 87, 117], [75, 97, 125], [91, 111, 132], [125, 133, 140], [129, 141, 153], [163, 162, 157], [185, 165, 140], [194, 178, 155], [210, 193, 171]], 9))); S.wall = wallOf(S, [[8, 48, 84, 92], [147, 60, 160, 88], [286, 58, 316, 88]], LWALL, 30, 108); } };
  CG.miao.cold = { prep(S) { S.cold = { sec: 12, sift: [[99, 18, 104], [212, 15, 128], [119, 11, 60]], br: null }; S.ice = iceOf(S, 26, 100); S.cl = S.base;
    S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 66 && b > r + 24 && l < 92); S.stars = [[92, 8], [66, 44], [76, 24], [186, 20], [198, 30], [246, 8], [262, 16], [244, 22], [276, 6], [210, 26], [86, 40]].filter(([x, y]) => S.sky[y * W + x]); } };
  CG.laohuai.cold = { prep(S) { S.cold = { sec: 10, sift: [[232, 26, 100], [146, 26, 96], [258, 5, 34]], br: [131, 93, 1] }; S.ice = iceOf(S, 30, 90); S.dew = [];
    S.sky = maskOf(S.base, (x, y, r, g, b) => y < 56 && x > 95 && near(r, g, b, [[187, 205, 216], [198, 208, 209], [211, 212, 203], [223, 217, 197], [235, 222, 189], [244, 226, 179]], 5)); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && !(x > 180 && x < 206 && y < 116) && !(x > 96 && x < 150 && y < 160 && !((r > g + 4 && r - b > 16 && r - b < 50 && l > 104 && l < 184) || (l > 190 && b > r)))); S.wall = maskOf(S.base, (x, y, r, g, b, l) => y > 40 && y < 100 && l > 150 && x > 200 && Math.abs(r - b) < 14); } };

  // 載一張圖：k 是上面 CG 的名字；f 是女主角（sex: 1 的那幾張男女主角各一張，檔名後面接 -f、-m）；cold 是冬天（有寫 cold 的那幾張換成雪景，檔名後面接 -w）
  const load = async (k, f, cold) => {
    const im = new Image(), D = CG[k], C = cold && D.cold;
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('讀不到 CG ' + k)); im.src = 'img/cg/' + k + (D.sex ? (f ? '-f' : '-m') : '') + (C ? '-w' : '') + '.png'; });
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const S = { k, f: !!f, base: g.getImageData(0, 0, W, H).data, cue: {}, stars: D.stars || [], out: g.createImageData(W, H), last: -1, shake: 0 };
    (C || D).prep(S); return S;
  };
  // show：0～1，用網點一格一格換進來；fx 關掉就只有圖
  const draw = (S, g, t, show = 1, fx = true) => {
    const f = Math.floor(t * FPS), o = S.out.data;
    if (f !== S.last || show < 1) {
      if (f !== S.last) { if (fx) CG[S.k].draw(S, f / FPS, o); else { o.set(S.base); S.shake = 0; } S.last = f; }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[(y * W + x) * 4 + 3] = show >= 1 || show > bay(x, y) ? 255 : 0;
      g.clearRect(0, 0, W, H); g.putImageData(S.out, 0, S.shake || 0);
    }
  };
  return { CG, load, draw, W, H };
})();
if (typeof window !== 'undefined') window.CGFX = CGFX;

// ===== [v233place] 劇情 CG 前後要用的背景：山腳舊屋的雪地、橋頭葉家的秋天、秋水船頭的兩盞燈、雲頂瑤池 =====
// 用途：小人演的背景要跟 CG 的季節、時辰接得上。拿遊戲原本那一張改顏色，人的站位不變
//  ・moyu_snow 墨羽在山腳守了一夜；ye_fall 艾山去橋頭葉家（秋天）；creek_lamp 秋水的船（右邊那盞燈原本沒點，Village141.lamp233 變成 1 以後亮起來）
//  ・yao_pool 祕境「雲頂瑤池」的背景搬到劇情舞台上，池面沒有波紋、映著六顆星
if (typeof document !== 'undefined') (() => {
  const H = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const same = (id, to) => { Stage140.MAP[to] = 1; if (Stage140.SPOT[id]) Stage140.SPOT[to] = Stage140.SPOT[id]; if (Village141.live[id]) Village141.live[to] = Village141.live[id]; };
  const recolor = (id, to, name, fn) => {
    Village141.paint(to, name, (g, R, day) => {
      g.drawImage(Village141.bg(id + '@' + (day ? 'day' : 'night')), 0, 0);
      const im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d);
      fn({
        day,
        at: (x, y) => { const i = (Math.max(0, Math.min(179, y)) * 320 + Math.max(0, Math.min(319, x))) * 4; return [s[i], s[i + 1], s[i + 2]]; },
        mix: (x, y, c, k) => { const i = (y * 320 + x) * 4; for (let j = 0; j < 3; j++) d[i + j] = s[i + j] * (1 - k) + c[j] * k; },
      });
      g.putImageData(im, 0, 0);
    });
    same(id, to);
  };
  recolor('moyu_hut', 'moyu_snow', '山腳的舊屋', ({ day, at, mix }) => {
    const W = day ? [238, 244, 250] : [134, 150, 184], green = ([r, g, b]) => g > r + 3 && g > b + 3;
    const roof = ([r, g, b]) => r > b + (day ? 30 : 8) && g > b + (day ? 12 : 0) && r >= g;
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
      const p = at(x, y), n = H(x, y, 5);
      if (x > 172 && x < 272 && y > 72 && y < 112 && roof(p)) {   // 屋頂上緣積雪
        let up = 1; while (up < 14 && roof(at(x, y - up))) up++;
        const lim = 7 + Math.round(Math.sin(x * 0.31) * 2 + Math.sin(x * 0.13) * 2);
        if (up < lim) mix(x, y, W, up < lim - 2 ? 0.94 : 0.62 + n * 0.2);
        continue;
      }
      if (x > 122 && x < 172 && y > 124 && y < 156 && !green(p)) continue;   // 屋前的石頭和上面的東西照舊
      if (y >= 132) { if (green(p) || p[0] > p[2] + 4) mix(x, y, W, (y < 135 ? 0.5 : 0.76) + n * 0.14); }
      else if (green(p)) { const up = [1, 2, 3].findIndex((k) => !green(at(x, y - k))); mix(x, y, W, up >= 0 && n > up * 0.24 ? 0.92 : n > 0.62 ? 0.5 : 0.2); }
    }
  });
  recolor('ye_home', 'ye_fall', '橋頭葉家', ({ day, at, mix }) => {   // 桃花換成秋天的葉子
    const C = day ? [[214, 140, 62], [186, 104, 48], [232, 176, 88]] : [[120, 82, 52], [98, 62, 46], [138, 102, 66]];
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const [r, g, b] = at(x, y); if (r > g + 24 && b > g + 4) { const l = (r + g + b) / 3; mix(x, y, C[l > (day ? 205 : 110) ? 2 : l > (day ? 160 : 80) ? 0 : 1], 0.94); } }
  });
  // 秋水的船：底圖把右邊那盞燈拿掉，點亮以後由 live 畫上去
  Village141.paint('creek_lamp', '桃溪上', (g) => {
    g.drawImage(Village141.bg('creek_boat@night'), 0, 0);
    const im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d);
    for (let y = 104; y < 178; y++) for (let x = 227; x < 250; x++) {
      const top = 152 - Math.pow(Math.max(0, (x - 166) / 74 - 0.7) / 0.3, 2) * 12;
      if ((x <= 240 && y >= top - 1 && y < 163) || (y === 120 && x < 233)) continue;   // 船身、掛燈的橫桿照舊
      const i = (y * 320 + x) * 4, j = (y * 320 + x + 26) * 4; for (let k = 0; k < 3; k++) d[i + k] = s[j + k];
    }
    g.putImageData(im, 0, 0);
  });
  same('creek_boat', 'creek_lamp');
  Village141.lamp233 = 0;
  Village141.live.creek_lamp = { back(g, t) {
    if (!Village141.lamp233) return;
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), y, w, h); };
    g.save();
    try {
      g.fillStyle = '#ffb060';
      for (const r of [6, 9, 12, 15, 18]) { g.globalAlpha = 0.06 + 0.012 * Math.sin(t * 4); for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy) * 1.1); g.fillRect(230 - w, 124 + dy, w * 2 + 1, 1); } }
      g.globalAlpha = 1; R(228, 121, 5, 7, '#d8402e'); R(229, 122, 3, 5, '#ffb060'); R(230, 123, 1, 3, '#fff0b0');
      g.globalAlpha = 0.4; for (let k = 0; k < 6; k++) R(228 + Math.sin(t * 2 + k) * 2, 164 + k * 2, 4, 1, k % 2 ? '#ff8858' : '#ffc870');
    } finally { g.restore(); }
  } };
  // 雲頂瑤池：池面照句子寫的，沒有波紋、很深的水，映著六顆星
  Village141.paint('yao_pool', '雲頂瑤池', (g) => {
    FLOOR_ART.w3(g, exRand('w3'));
    const m = g.getImageData(0, 130, 320, 50), d = m.data;
    for (let y = 0; y < 50; y++) {
      let a = -1, b = -1;
      for (let x = 0; x < 320; x++) { const i = (y * 320 + x) * 4; if (d[i + 2] > d[i] + 44 && d[i + 2] > d[i + 1] + 14) { if (a < 0) a = x; b = x; } }
      if (b - a < 20) continue;
      for (let x = a; x <= b; x++) { const i = (y * 320 + x) * 4; if (d[i + 1] > d[i + 2] && d[i + 1] > d[i] + 24) continue; const k = (y - 8) / 38; d[i] = 34 - k * 14; d[i + 1] = 38 - k * 14; d[i + 2] = 84 - k * 34; }
    }
    g.putImageData(m, 0, 130);
    for (const [x, y] of [[158, 146], [172, 149], [186, 153], [199, 151], [214, 161], [236, 157]]) { g.fillStyle = '#6f86bc'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = '#eef4ff'; g.fillRect(x, y, 1, 1); }
  });
  Stage140.MAP.yao_pool = 1;
})();
