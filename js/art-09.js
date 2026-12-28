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
    茶: '0887ff08800007018c6231fc020124222', 帥: '2087884bf4a97a94297a94a94a97ab408', 石: '7ff0200200200400fe1826820820820fe', 場: '27e24227e74227f2202ff225249791026', 房: '0203fe2023fe2202ff22023e24248250c',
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
  // 2026-12-28：石頭有風化的紋理、缺角和裂縫，碑座是整塊石頭；刻的字還在原來的位置
  stele(g, x, y, day, snow, season = 1) {
    const P = BG43, st = P.rampOf(day ? '#8c9ba0' : '#46556a'), bs = P.rampOf(day ? '#87908e' : '#3e4a5c'), sn = snow ? P.snowPal(day) : null, ms = day ? ['#4c6e40', '#76974e', '#a4be6a'] : ['#1a322e', '#2a483c', '#3c6050'], N = P.vnoise, H = P.hash;
    const R = (k, a, b, w, h) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h || 1); }, dot = (a, b, t, p) => R(P.pick(p, t, x + a, y + b), a, b, 1);
    g.save(); g.globalAlpha = day ? 0.3 : 0.44; for (const [a, b, w] of [[-19, -2, 44], [-17, -1, 48], [-14, 0, 44], [-8, 1, 34]]) R('#14201e', a, b, w); g.restore();   // 地上的影子
    // 碑座：上面一層、正面、右面
    for (let b = -8; b < 0; b++) for (let a = -18; a < 19; a++) { const side = a > 11 - (b < -6 ? 1 : 0), n = (N(a * 0.3, b * 0.5, 4) - 0.5) * 0.36; if ((b === -8 && (a < -16 || a > 16)) || (b === -1 && a < -17)) continue; let t = b < -6 ? 0.82 + n * 0.5 : (side ? 0.24 : 0.52) + n; if (b === -6) t += side ? 0.06 : 0.2; if (b === -1) t -= 0.26; if (a === -18) t += 0.16; if (a === 11 && b >= -6) t = 0.12; dot(a, b, t, bs); }
    // 碑身：正面十八格寬、右面六格寬，頂上兩角磨圓了
    for (let b = -31; b < -6; b++) for (let a = -13; a < 13; a++) {
      const top = b + 31, cut = top === 0 ? 3 : top === 1 ? 1 : 0; if (a < -13 + cut || a > 12 - cut) continue;
      const side = a > 5, n = (N(a * 0.16 + 3, b * 0.12, 7) - 0.5) * 0.4 + (N(a * 0.5, b * 0.4, 9) - 0.5) * 0.26 + (H(a, b, 3) > 0.93 ? -0.2 : 0); let t = (side ? 0.22 : 0.6) + n * (side ? 0.6 : 0.8) - top * 0.004;
      if (a === -13 + cut) t = 0.9; else if (a === -12 + cut) t += 0.12; if (top === cut && a < 6) t = 0.92; else if (top === cut) t = 0.5; if (a === 5) t += 0.14; if (a === 6) t = 0.08; if (a === 12 - cut) t = 0.1; if (b === -7) t -= 0.2; dot(a, b, t, st);
    }
    // 刻的字：一個字 3×3，三直排；右面的字歪歪斜斜
    const G = [['#.#', '.#.', '#.#'], ['###', '.#.', '###'], ['.#.', '###', '.#.'], ['##.', '#.#', '##.'], ['###', '#.#', '#.#'], ['.##', '##.', '.##']], ink = day ? '#46545e' : '#1a2434', cut = day ? '#c6d2d2' : '#6c7e94', ink2 = day ? '#26313a' : '#0e1522';
    const put = (k, a, b, w) => G[k % 6].forEach((s, j) => { for (let i = 0; i < w; i++) if (s[i] === '#') { R(ink, a + i, b + j, 1); if (G[k % 6][j + 1] && G[k % 6][j + 1][i] === '#') R(ink, a + i, b + j + 1, 1); else R(cut, a + i, b + j + 1, 1); } });
    for (let c = 0; c < 3; c++) for (let r = 0; r < (c === 0 ? 3 : 4); r++) put(c * 5 + r * 2 + 1, 2 - c * 5, -26 + r * 5, 3);
    for (let r = 0; r < 5; r++) { R(ink2, 8 + (r % 2), -26 + r * 4, 2); R(ink2, 9, -25 + r * 4, 1 + (r % 2)); R(st[3], 10 + (r % 2), -25 + r * 4, 1); }
    // 缺角、裂縫
    R(st[0], 3, -31, 2); R(st[1], 2, -30, 3); R(st[5], 1, -31, 1);
    for (const [a, b] of [[-4, -30], [-4, -29], [-5, -28], [-5, -27], [-6, -26], [-6, -25], [-5, -24]]) { R(st[0], a, b, 1); R(st[5], a + 1, b, 1); }
    // 青苔（或是積雪），碑腳的草
    const moss = (a, b, w) => { for (let i = 0; i < w; i++) R(ms[H(a + i, b, 6) > 0.66 ? 2 : H(a + i, b, 8) > 0.4 ? 1 : 0], a + i, b, 1, 1 + (H(a + i, b, 5) > 0.6 ? 1 : 0)); };
    if (!sn) for (const q of [[-13, -9, 7], [-13, -10, 4], [-12, -12, 2], [-18, -8, 8], [0, -8, 6], [7, -9, 5], [13, -8, 5], [5, -31, 6], [-13, -21, 2], [-13, -20, 1], [10, -14, 2]]) moss(...q);
    else { for (const [a, b, w, k] of [[-11, -34, 19, 4], [-13, -33, 25, 4], [-13, -32, 25, 3], [-13, -31, 8, 2], [0, -31, 5, 2], [-19, -10, 6, 4], [-19, -9, 7, 3], [13, -10, 6, 4], [12, -9, 8, 3], [-10, -9, 5, 3]]) R(sn[k], a, b, w); }
    const gp = P.bankPal(snow ? 3 : season, day, false), tuft = [[-22, 7], [-20, 5], [-18, 8], [-15, 4], [14, 5], [17, 8], [19, 6], [21, 9], [23, 5]];
    for (const [a, h] of tuft) for (let k = 0; k < h; k++) { const u = k / h; R(sn && u > 0.72 ? sn[4] : gp[u > 0.72 ? 4 : u > 0.4 ? 3 : 1], a + Math.round((a < 0 ? -1 : 1) * u * u * 2), -k, 1); }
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
      if (name === '擂鼓點兵' || name === '鼓聲喚守') { near([x - 26, y - 46, x + 26, 180], (g) => {   // 立著的大鼓，兩支鼓槌輪流敲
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
// 有些頭目倒下以後，對話會說那個地方變了樣子（巨劍斷成兩截、齒輪停住、劍意落回地上、雷雲散開、岩漿退下去……），背景要跟著變。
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
    q7: { b: 'emberwyrm', re: /一次比一次淺/, dur: 4, back: true }, gx5: { b: 'deepwhale', re: /第一次照到了海底/, dur: 3, back: true }, jy5: { b: 'wuxiang', re: /鏡子碎了一地/, dur: 0.6, back: true },
    w5: { b: 'luanbird', re: /都跟著亮了一下/, dur: 5, back: true }, w4: { b: 'luanbird', re: /都跟著亮了一下/, dur: 1, back: true },   // 鸞鳥倒下以後，瑤闕裡外的黃昏終於過去了
    g8: { b: 'ferrylord', re: /那邊只看得見一片光/, dur: 2.5, back: true }, f7: { b: 'frostfox', re: /一棵接一棵碎掉了/, dur: 0.8, back: true },
    w5g: { b: 'luanbird', re: /抱著琵琶，朝你們深深鞠了一躬/, dur: 1 },   // 圓口邊上的人影
    yq1: { b: 'bellsoul', re: /雷雲一層一層散開/, dur: 2, back: true }, yq2b: { b: 'bellsoul', re: /雷雲一層一層散開/, dur: 2, back: true },   // 雲階和漏刻長廊看到的是同一片雷雲，跟著雷閣一起散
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
  // 破鼓、帥帳、帥旗、灶坑的畫法在 v235kit（P.warDrum、P.marshalTent、P.marshalFlag、P.coldPit）
  const h5 = (g, R) => {
    const P = BG43, fire = P.pool([[148, 138, 48, 0.9], [254, 138, 48, 0.9]]), far = P.pool([[148, 138, 60, 0.5]]);
    P.ditherGrad(g, 0, 128, ['#120306', '#2e080c', '#581414', '#943024']); P.stars(g, R, 16, 50, '#ffc8b0');
    P.redMoon(g, 276, 30, 14, { seed: 4 }); P.cloud(g, 40, 22, 84, 15, '#782622', '#4a1414', '#280a0c'); P.cloud(g, 236, 50, 60, 8, '#5c1c1a', '#3a1010', '#24080a');
    P.peaks(g, R, 126, 46, '#30100f', { lit: '#642824', dark: '#160709', mist: '#963226', mistH: 18, mistA: 0.44, count: 5 });
    // 遠處塌了的寨牆
    const FAR = ['#170b0c', '#2c1613', '#47271f', '#64392c', '#84523c', '#aa7250'], MUD = ['#200f0b', '#381c12', '#54301c', '#724628', '#926038', '#b48050'], top = (s) => (x) => 104 + Math.max(0, P.vnoise(x * 0.055, 3, s) - 0.56) * 60 + (P.vnoise(x * 0.2, 1, s) - 0.5) * 2;
    for (const [x0, x1, s] of [[0, 52, 8], [280, 320, 21]]) { const t = top(s); P.merlons(g, x0 + 2, x1, t, { seed: s, skip: 0.3, pal: FAR }); P.rammed(g, x0, 100, x1, 129, { seed: s, bw: 10, bh: 5, wear: 0.44, pal: FAR, mud: MUD, inside: (x, y) => y > t(x), tone: (x, y) => (y - t(x) < 1.5 ? 0.32 : -0.02 - (y - 104) * 0.005) }); }
    P.dryEarth(g, 126, { seed: 14, hz: 78, pal: ['#170a0a', '#281311', '#3c1f19', '#542d22', '#70402e', '#92583e'], rut: (x, y) => 1.2 - Math.abs(x - 200) / (30 + (y - 126) * 1.6), tone: (x, y) => -0.02 - Math.max(0, 134 - y) * 0.012, fire: (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 148), Math.abs(x - 254)), (y - 154) * 2.2) / 62) ** 1.4 * 0.62 });
    P.litter(g, 134, 180, 76, { pal: ['#1a0c0a', '#33180f', '#523019', '#734a28', '#9a6c42'], spal: ['#170a0a', '#281311', '#3c1f19', '#542d22', '#70402e', '#92583e'], seed: 15, hz: 78, stone: 0.62 });
    for (const [rx, ry, q] of [[122, 15, '#6c1c14'], [117, 14, '#a83420']]) P.pxRing(g, 160, 160, rx, ry, 0, q);   // 古陣的陣紋從帳子底下穿過去
    P.flag(g, 14, 76, 140, 22, 22, '#8e2016', 1, true); P.flag(g, 306, 78, 140, 20, 22, '#7a1c14', -1, true); P.polearm(g, 300, 140, 30, 3, 1);
    // 左邊石臺上的破鼓
    P.drumBase(g, 72, 114, [[29, 11], [37, 11]], { seed: 5, fire: far }); P.warDrum(g, 72, 91, 22, { yb: 116, seed: 7, fire: far });
    P.marshalTent(g, { fire }); P.marshalFlag(g, 136, 16, 142, { fire });
    P.coldPit(g, 300, 154, -1); P.coldPit(g, 26, 157, 1);
    for (const [x, y, d] of [[112, 163, 1], [206, 168, -1], [240, 176, 1], [36, 175, 1]]) P.skullAt(g, x, y, d); for (const [x, y, l, k] of [[190, 163, 8, 0.3], [284, 172, 9, -0.3], [118, 176, 8, 0.2], [66, 177, 9, -0.2], [222, 177, 8, 0.4], [198, 171, 7, -0.4]]) P.warBone(g, x, y, l, k);   // 骨頭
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
    P.armilSet(g, 'x5', 236, 47, 21);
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
  const h5far = (s, { R, paint, ramp, hash }) => {
    paint(s, 164, 104, 238, 128, (x, y) => (y >= 113 - Math.cos((x - 201) / 37 * Math.PI / 2) * 4 + hash(x >> 1, 2) * 1.5 ? ramp(['#8a4830', '#6c3224', '#542418', '#3e1812'], (y - 106) / 26 + (hash(x >> 1, y) - 0.5) * 0.4, x, y) : null));
    for (let i = 0; i < 3; i++) for (let x = 182 - i * 2; x < 228 + i * 2; x++) { R(s, x, 113 + i * 2, 1, 1, hash(x >> 1, i) > 0.3 ? '#b48c68' : '#98704e'); R(s, x, 114 + i * 2, 1, 1, (x + i * 3) % 7 ? '#6a4636' : '#42281e'); }
    // 帳子照中軍帳那張圖縮小：每一格取那一塊裡最接近平均的顏色
    const P = BG43, c = PX.canvas(320, 180), q = c.getContext('2d', { willReadFrequently: true }), X0 = 116, Y0 = 30, kx = 0.3, ky = 0.42;
    P.marshalTent(q, { fire: P.pool([[148, 138, 90, 0.8], [254, 138, 90, 0.8]]) }); const d = q.getImageData(0, 0, 320, 180).data;
    for (let y = 0; y < 47; y++) for (let x = 0; x < 52; x++) {
      const L = [], m = [0, 0, 0]; let all = 0; for (let v = Math.floor(Y0 + y / ky); v < Math.ceil(Y0 + (y + 1) / ky); v++) for (let u = Math.floor(X0 + x / kx); u < Math.ceil(X0 + (x + 1) / kx); u++) { all++; const o = (v * 320 + u) * 4; if (d[o + 3] < 200) continue; const a = [d[o], d[o + 1], d[o + 2]]; L.push(a); for (let e = 0; e < 3; e++) m[e] += a[e]; }
      if (L.length < all * 0.45) continue; const n = L.length, off = (a) => a.reduce((t, w, e) => t + Math.abs(w - m[e] / n), 0), b = L.reduce((w, a) => (off(a) < off(w) ? a : w)); R(s, 180 + x, 68 + y, 1, 1, P.shade(`#${b.map((w) => w.toString(16).padStart(2, '0')).join('')}`, 0.08));
    }
    // 大鼓：石臺、紅漆架子、兩頭的銅獸頭、釘一圈銅釘的鼓身，鼓皮上的太極，右下角一道裂口
    for (let i = 0; i < 2; i++) for (let x = 167 - i * 2; x < 190 + i * 2; x++) for (let k = 0; k < 3; k++) R(s, x, 112 + i * 3 + k, 1, 1, k === 0 ? '#c49c7c' : k === 2 ? '#32201c' : (x + i * 2) % 5 < 2 ? '#94705c' : '#5c4034');
    for (const x of [166, 187]) for (let y = 80; y < 112; y++) { const k = (y - 80) % 9 === 0; R(s, x, y, 1, 1, k ? '#f0c860' : '#b85336'); R(s, x + 1, y, 1, 1, k ? '#a87c30' : '#8f3322'); R(s, x + 2, y, 1, 1, '#3c120d'); }
    R(s, 164, 79, 28, 1, '#ec9860'); R(s, 164, 80, 28, 1, '#8f3322'); R(s, 164, 81, 28, 1, '#3c120d'); for (const [x, f] of [[162, 1], [190, -1]]) { R(s, x, 77, 4, 3, '#d8a840'); R(s, x, 77, 4, 1, '#ffe29a'); R(s, f > 0 ? x - 1 : x + 4, 78, 1, 2, '#a87c30'); R(s, x + 1, 75, 1, 2, '#f0c860'); R(s, x + 2, 78, 1, 1, '#3c120d'); }
    paint(s, 166, 83, 190, 112, (x, y) => {
      const a = x + 0.5 - 178, b = (y + 0.5 - 97) / 1.18, r = Math.hypot(a, b); if (r > 11.4) return null; if (r > 10.4) return '#1c0807'; if (r > 8.4) return Math.floor(Math.atan2(b, a) * 3 + 20) % 2 && r < 9.8 ? '#f0c860' : a + b < 0 ? '#b85336' : '#651f16';
      const yin = r < 4.7 && (Math.hypot(a, b + 2.3) < 2.35 || (a > 0 && Math.hypot(a, b - 2.3) >= 2.35)); if (yin) return a + b < 0 ? '#b0402a' : '#8f3322'; if (a > 3 && b > 3 && Math.abs(a - b + (hash(y, 3) - 0.5) * 2) < 0.9) return '#3a2216';
      return r > 7.4 ? '#977050' : r > 4.7 && r < 5.4 ? '#bf9a70' : a + b < -5 ? '#fff0c8' : a + b < 4 ? '#f0d8a8' : '#d8b888';
    });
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
  // 每根釘子的圖只畫一次。寫了 snowy 的（青丘）冬天另外畫一份：各個畫法的第二個參數 win 是 true，就把雪畫上去
  const winter = () => Village141.season() === 3;
  const layers = (k) => {
    const o = NAILS[k], win = (o.snowy && winter()) || undefined, key = win ? k + '@snow' : k;
    if (made[key]) return made[key];
    const w = o.cover ? wipeSet(o.cover, o.face) : null;
    let b2 = null;   // 第二張背景等到真的要用才畫，鏡頭轉過去的時候才不會頓一下
    return (made[key] = { back: paper((g) => o.back(g, win)), get back2() { return o.back2 ? b2 || (b2 = paper(o.back2)) : null; }, shaft: paper((g) => { o.shaft(g, win); if (w) g.drawImage(w.side, 0, 0); }), base: paper((g) => o.base(g, win)), front: o.front ? paper((g) => o.front(g, win)) : null, wipe: w, seam: null });
  };
  // 一根釘子在這一刻的樣子：s 0 歪著～1 插好；tilt 每 100 格往旁邊偏幾格、lift 被頂起來幾格
  const show = (k, g, t, s) => {
    const o = NAILS[k], S = layers(k), prog = (name, dur) => (o[name] ? Nail212.prog(k + ':' + name, o[name], dur, t) : -1);
    const near = Nail212.T[k].reach, w = near == null || near >= 1 ? Math.max(0, prog('wipe', 1.3)) : 0, after = s >= 1 ? Math.max(0, prog('after', o.afterDur || 1.4)) : 0, q = { w, after, s }; lastAfter = after;
    g.drawImage(S.back, 0, 0);
    if (after > 0 && !o.fill && S.back2) { g.save(); try { g.globalAlpha = after; g.drawImage(S.back2, 0, 0); } finally { g.restore(); } }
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
    const B = P(), T = B.tombSet, R = exRand('nail-yin-bg'), L = [[48, 130, dim ? 34 : 70], [296, 130, dim ? 34 : 70]], lm = T.glow(L);
    T.hall(g, L);
    // 牆上的青銅饕餮臉
    { const x0 = 112, y0 = 38; g.save(); g.globalAlpha = 0.6; for (let y = 30; y < 92; y++) for (let x = 102; x < 183; x++) { const d = Math.max(Math.abs(x - 142) / 40, Math.abs(y - 61) / 31); if (d < 1 && (1 - d) * 26 > BY[y & 3][x & 3]) dot(g, x, y, '#0c0607'); } g.restore();
      TAOTIE.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const x = x0 + i * 2, y = y0 + j * 2, up = !TAOTIE[j - 1] || TAOTIE[j - 1][i] === '.', dn = !TAOTIE[j + 1] || TAOTIE[j + 1][i] === '.', v = 2.2 - i * 0.03 + (B.vnoise(i * 0.4, j * 0.4, 5) - 0.5) * 2.6; if (r[i] === 'O') { rr(g, x, y, 2, 2, dim ? '#2c6352' : '#6cffa8'); continue; } rr(g, x + 1, y + 2, 2, 1, '#060304'); for (let a = 0; a < 2; a++) { dot(g, x + a, y, tone(VERD, v + (up ? 1.4 : 0), x + a, y)); dot(g, x + a, y + 1, tone(VERD, v - (dn ? 1.3 : 0.2), x + a, y + 1)); } } }); }
    T.beam(g); T.floor(g, 143, lm);
    // 兩根盤龍柱、蜘蛛網
    for (const x of [22, 300]) T.column(g, x, 24, 142, 17, lm, x);
    g.save(); g.globalAlpha = 0.34; for (const [x, y, s] of [[32, 30, 1], [290, 30, -1]]) for (let k = 0; k < 5; k++) { line(x, y, x + s * (8 + k * 6), y + 30 - k * 6, (a, b, i) => { if (i % 2) dot(g, a, b, '#b8b0a8'); }); if (k) line(x + s * (4 + k * 3), y + 15 - k * 3, x + s * (1 + k * 3), y + 18 - k * 3 + 4, (a, b) => dot(g, a, b, '#b8b0a8')); } g.restore();
    // 巨棺的背面：石臺、棺身、銅箍；尾端緊挨著石柱，石臺從左邊一路磨過來，地上留著拖痕
    T.steps(g, [[68, 214, 134, 5], [58, 222, 141, 6]], lm); T.coffin(g, 141, 134, { s: 1.32, back: true });
    for (const [y, a, b] of [[151, 6, 190], [155, 14, 206], [160, 4, 182]]) for (let x = a; x < b; x++) if (B.hash(x >> 2, y, 5) > 0.24) { dot(g, x, y, '#5a5466'); dot(g, x, y + 1, '#100f16'); }
    // 牆角堆著的陪葬、散在地上的骨頭
    T.gold(g, 78, 152, 20, 6, 5, lm); T.chest(g, 66, 153, 0.95, true, 7, lm); T.chest(g, 8, 152, 1, false, 4, lm); T.chest(g, 318, 152, 1, true, 10, lm);
    for (const [x, y, w] of [[274, 164, 9], [286, 169, 7], [98, 168, 8]]) { rr(g, x, y, w, 1, '#c8bca0'); dot(g, x - 1, y - 1, '#e4dcc4'); dot(g, x + w, y + 1, '#a09478'); rr(g, x, y + 1, w, 1, '#0a0706'); }
    // 兩座銅鼎（綠火在 live 裡畫）
    for (const x of [48, 296]) { B.ditherGlow(g, x, 128, dim ? 14 : 30, '#40e884', dim ? 0.22 : 0.42); T.bowl(g, x, 155, 0.95, ['#170d08', '#38240f', '#61421c', '#8f6830', '#c09a50', '#f0d890'], x); }
    for (let i = 0; i < 40; i++) { const x = R0(R() * 320), y = 146 + R0(R() * 33); if (R() < 0.5) dot(g, x, y, '#74cc94'); else dot(g, x, y, '#2b2933'); }   // 地上的銅綠、碎漆
    B.haze(g, 146, 168, '#4c9c78', dim ? 0.08 : 0.16, { seed: 5 });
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
  // 冬天（win）的雪：顏色跟 art-04 的青丘祭壇同一套，雪往上堆、不蓋掉底下的東西
  const FS = () => P().foxSet, SN5 = (win) => (win ? FS().snow.f5 : null);
  const foxShaft = (g, win) => {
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
    petals(g, 53, 4, 13, 18, 7, true, FOXS); for (let i = 0; i < 38; i++) dot(g, CX - 19 + i, 57, i % 5 === 2 ? GOLD[i < 22 ? 5 : 2] : GOLD[i < 22 ? 3 : 1]); rr(g, CX - 16, 58, 32, 1, FOXS[0]); if (win) { const sn = SN5(win); FS().snowLip(g, CX - 19, CX + 19, 57, sn, 3, (x) => Math.abs(x - CX) < 9); FS().icicles(g, CX - 18, CX + 17, () => 58, sn, { seed: 9, p: 0.3, len: 3 }); }   // 蓮瓣兩邊的雪和冰柱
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
  const foxBase = (g, win) => {
    shadow(g, 28, 162, win ? 0.34 : 0.6);
    ring(g, true, ['#2a1a4a', '#5c4494', '#b890ff', '#f4e8ff'], 32, 159);
    slab(g, 150, 38, 6, FOXS); slab(g, 151, 38, 2.4, FOXS); petals(g, 152, 5, 19, 16, 7, true, FOXS); for (let i = 0; i < 34; i++) dot(g, CX - 17 + i, 157, GOLD[i < 4 ? 3 : i < 13 ? 4 : i < 22 ? 2 : 1]);
    slab(g, 158, 44, 6, FOXS); for (let y = 159; y < 163; y++) slab(g, y, 44, 3 - (y - 159) * 0.5, FOXS); slab(g, 163, 44, 0, FOXS);
    for (let x = CX - 19; x < CX + 18; x += 7) { rr(g, x, 160, 4, 1, FOXS[1]); dot(g, x + 1, 161, FOXS[5]); }
    g.save(); try { g.globalAlpha = 0.45; rr(g, CX - 16, 149, 32, 1, '#08040e'); } finally { g.restore(); }
    if (win) { const sn = SN5(win); FS().snowLip(g, CX - 22, CX + 22, 158, sn, 5, (x) => Math.abs(x - CX) < 13); FS().snowLip(g, CX - 19, CX + 19, 150, sn, 8, (x) => Math.abs(x - CX) < 16); FS().icicles(g, CX - 21, CX + 20, () => 159, sn, { seed: 4, p: 0.24, len: 2, skip: (x) => Math.abs(x - CX) < 12 }); }   // 石座兩邊積著雪，中間被柱子裡的狐火烘乾了
    ring(g, false, ['#2a1a4a', '#5c4494', '#b890ff', '#f4e8ff'], 32, 159);
  };
  // 樹根：圓的，上面被狐尾磨得發亮
  const root = (g, pts, w0, w1, lit = 0.5) => { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; } let at = 0;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(seg[i - 1] * 1.5); for (let k = 0; k <= n; k++) { const s = (at + seg[i - 1] * k / n) / L, r = (w0 + (w1 - w0) * s) / 2, x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) { if (dx * dx + dy * dy > r * r) continue; const X = R0(x + dx), Y = R0(y + dy), v = 2.2 - (dy + dx * 0.45) / Math.max(1, r) * 1.7 + (P().vnoise((X + Y) * 0.35, (Y - X) * 0.12, 9) - 0.5) * 1.8; dot(g, X, Y, flat(['#140c12', '#2a1a1e', '#4a2f2c', '#6e4a3e', '#96705a', '#c8a488'], v + (dy < -r * 0.5 ? lit : 0))); } } at += seg[i - 1]; } };
  const snowRoot = (g, sn, pts, w0, w1, lit) => FS().capped(g, sn, { x0: 200, y0: 120, d: 2.4, seed: pts[0][0] }, (c) => root(c, pts, w0, w1, lit));   // 冬天：每一條樹根自己積自己的雪
  const LANTERN = [[172, 38], [201, 27], [214, 58], [280, 52], [307, 36], [142, 26]];
  const foxBack = (g, win) => {
    const B = P(), R = exRand('nail-qiu-bg'), sn = SN5(win), F = FS();
    B.ditherGrad(g, 0, 138, ['#0e0620', '#201242', '#38205e', '#523274']);
    B.milkyWay(g, R, 0, 20, 220, 70, 20, '#6a4ca4', '#e8d8ff'); B.stars(g, R, 90, 110, '#e8d8ff', '#ffe8c0');
    B.peaks(g, R, 134, 26, '#201438', { lit: '#3e2a62', dark: '#120a24', mist: '#8e6eb4', mistH: 14, mistA: 0.36, count: 4, snow: sn && '#7a68a8' });
    B.cloudSea(g, R, 140, 16, '#644888', '#3c285a', '#201438');
    // 祭壇的石板一圈一圈鋪到這一頭，圓心在畫面左邊外面；遠遠近近幾根老石柱，柱頭點著狐火
    F.terrace(g, -52, 0, sn);
    for (const [x, y, h] of [[28, 152, 36], [66, 147, 24], [104, 150, 30], [140, 146, 20]]) F.pillar(g, x, y, h, sn);
    F.capped(g, sn, { x0: 157, x1: 172, y0: 132, d: 2, seed: 6 }, (c) => B.stoneLantern(c, 164, 156, '#7a7294'));
    // 神木：粗壯的樹幹佔住右邊，樹冠蓋到頭頂
    const bark = ['#120a12', '#26161c', '#402728', '#5e3e36', '#80594a', '#a87e66'];
    for (let y = 0; y < 158; y++) { const k = y / 158, l = R0(279 - Math.pow(k, 5) * 26 + Math.sin(y * 0.06) * 3 + (B.vnoise(y * 0.16, 2, 6) - 0.5) * 4), r = 320; for (let x = l; x < r; x++) { const u = (x - l) / 44, w = (x + Math.sin(y * 0.05) * 5 + B.vnoise(x * 0.08, y * 0.045, 3) * 9) / 6.2, f = w - Math.floor(w); let v = 3.4 - u * 2.3 + (f < 0.16 ? -2.1 : f < 0.34 ? 0.9 : f > 0.8 ? -0.7 : 0.1) + (B.vnoise(x * 0.3, y * 0.07, 7) - 0.5) * 2; if (x === l) v = 4.6; const kn = Math.hypot((x - 301) / 7, (y - 72) / 10); if (kn < 1) v = kn < 0.55 ? 0.3 : kn < 0.8 ? 1 : 3.9 - u; dot(g, x, y, tone(bark, v, x, y)); } }
    // 冬天：雪一塊一塊黏在樹幹迎風的那一面，樹皮的縫裡也卡著一點
    if (sn) for (let y = 14; y < 156; y++) { const l = R0(279 - Math.pow(y / 158, 5) * 26 + Math.sin(y * 0.06) * 3 + (B.vnoise(y * 0.16, 2, 6) - 0.5) * 4), n = R0((B.vnoise(y * 0.055, 1, 31) - 0.4) * 16 + (B.vnoise(y * 0.36, 2, 31) - 0.5) * 3); for (let k = 0; k < n; k++) dot(g, l + k, y, k === n - 1 ? sn[1] : k < n * 0.5 ? sn[4] : sn[3]); }
    // 樹幹上綁了好幾圈的紅繩，垂著白紙條
    for (const [y, d] of [[101, 3], [106, 4], [112, 3]]) for (let x = 272; x < 320; x++) { const l = 279 - Math.pow(y / 158, 5) * 26 + Math.sin(y * 0.06) * 3 - 1, u = (x - l) / (320 - l); if (u < 0) continue; const Y = R0(y + Math.sin(u * 2.4) * d); dot(g, x, Y, u < 0.2 ? '#f4705c' : (x + Y) % 4 < 1 ? '#8c2024' : '#cc3834'); dot(g, x, Y + 1, (x + Y) % 4 < 1 ? '#6c1820' : '#a83430'); dot(g, x, Y + 2, '#541412'); if (sn && B.vnoise(x * 0.22, y, 7) > 0.52) { dot(g, x, Y, sn[3]); dot(g, x, Y - 1, sn[4]); } }
    for (const x of [283, 297, 311]) for (let k = 0; k < 10; k++) { const s = k > 3 ? (k % 4 < 2 ? 1 : 0) : 0; rr(g, x + s, 117 + k, 4, 1, k % 3 ? '#f0e8f8' : '#b0a4c4'); dot(g, x + s + 3, 117 + k, '#b8a8d0'); }
    F.capped(g, sn, { x0: 150, x1: 286, d: 2, seed: 3 }, (c) => { B.limb(c, [[290, 40], [256, 22], [204, 12], [150, 8]], 9, 3, '#4a302c'); B.limb(c, [[236, 18], [214, 30]], 3, 1, '#4a302c'); });
    F.leafSnow(g, [[134, 6, 26, 10], [170, 2, 30, 12], [206, 6, 28, 11], [246, 0, 34, 14], [288, 8, 36, 17], [312, 20, 20, 13]], ['#101f2c', '#18323a', '#24484a', '#38685c', '#5a8c74'], 3, sn);
    F.leafSnow(g, [[150, 0, 24, 8], [190, -2, 26, 10], [230, 0, 26, 9], [272, 0, 30, 13], [306, 6, 24, 12]], ['#152a34', '#204244', '#2e5c52', '#4a8068', '#80b08c'], 5, sn);
    // 後面的樹根
    snowRoot(g, sn, [[288, 138], [262, 143], [236, 146], [208, 150]], 10, 4, 0.3); snowRoot(g, sn, [[300, 150], [276, 156], [262, 152]], 12, 6, 0.2);
  };
  nail('f5', { boss: 'blackfox', snowy: true, face: [230, 63, 22, 46], top: 22, lift: 18, tilt: -13,
    look: /往神木的樹根底下看去/, wipe: /把紅繩一圈一圈解開/, push: /把它扶正，再壓回樹根底下/, sink: /石柱順著樹根的縫，一寸一寸沉回地裡/, after: /神木上的燈籠晃了一下/, afterDur: 2,
    shaft: foxShaft, base: foxBase, back: foxBack, bits: ['#a84a3e', '#d2806a', '#702622'], get dust() { return winter() ? ['#f0ecff', '#c4bae4', '#8a7ea4'] : ['#8a7ea4', '#5a4e78', '#4a3a34']; },   // 壓到底揚起來的灰，冬天是雪
    front: (g, win) => { const sn = SN5(win); snowRoot(g, sn, [[320, 160], [286, 163], [262, 160], [240, 163], [214, 170]], 13, 4, 0.9); snowRoot(g, sn, [[277, 152], [262, 153], [252, 158]], 7, 3, 0.7); snowRoot(g, sn, [[212, 158], [220, 156], [228, 158]], 3, 5, 0.8); if (!sn) for (const [x, y] of [[286, 158], [250, 157], [232, 160]]) rr(g, x, y, 5, 1, '#f0d8c0');
      // 兩隻小石狐：一隻坐在石墩上，一隻坐在樹根上
      const L = CX - 44, Rx = CX + 27; for (let i = -1; i < 14; i++) dot(g, Rx + i, 158, '#1a0e14');
      // 冬天：左邊那一隻頭上的狐火把腳邊的雪烤化了，露出一圈石板，才不會白的疊在白的上面
      if (sn) for (let y = 158; y < 174; y++) for (let x = L - 12; x < L + 25; x++) { const N = P().vnoise, q = Math.hypot((x + 0.5 - L - 6) / 15, (y + 0.5 - 166) / 5.6) + (N(x * 0.22, y * 0.4, 13) - 0.5) * 0.5; if (q < 1) dot(g, x, y, q > 0.86 ? sn[1] : flat(['#1c142c', '#2a203e', '#3a2e50', '#4b3e62'], 1.4 + (N(x * 0.2, y * 0.5, 14) - 0.5) * 3)); }
      FS().capped(g, sn, { x0: L, x1: L + 12, y0: 140, d: 1.4, seed: 5 }, (c) => stamp(c, FOXSIT, L, 149, sn ? FOXS.map((k) => P().shade(k, -0.24)) : FOXS, { r: '#d8402e', b: '#2a1438', k: '#1a0c1c' })); FS().capped(g, sn, { x0: Rx, x1: Rx + 12, y0: 134, d: 1.4, seed: 6 }, (c) => stamp(c, FOXSIT.map((r) => r.split('').reverse().join('')), Rx, 142, FOXS.map((c) => P().shade(c, sn ? -0.3 : -0.16)), { r: '#c83828', b: '#2a1438', k: '#1a0c1c' }));
      rr(g, L - 1, 165, 14, 1, FOXS[5]); rr(g, L - 1, 166, 14, 3, FOXS[3]); rr(g, L - 1, 169, 14, 1, FOXS[0]); if (sn) { FS().snowLip(g, L - 1, L + 13, 165, sn, 9, (x) => x > L + 1 && x < L + 11); FS().icicles(g, L - 1, L + 12, () => 166, sn, { seed: 7, p: 0.3, len: 2 }); } },
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.f5.face; rr(g, fx, fy, fw, fh, '#2a0a0c'); for (let i = 0; i < 12; i++) rope(g, fy - 3 + i * 4, 32, i % 2 ? 1.4 : -1.2); for (let i = 0; i < 7; i++) rope(g, fy - 4 + i * 7, 32, i % 2 ? 5 : -5); wish(g, fx + 2, fy + 12); wish(g, fx + 12, fy + 26, 1); bell(g, fx + 15, fy + 9); bell(g, fx + 5, fy + 32); },
    lamps: () => LANTERN.map(([x, y]) => ({ x, y, c: '#ff8060', r: 9 })),
    live: (g, t, q, layer) => {
      const win = winter(), a = q.after > 0 && q.after < 1 ? 7 * (1 - q.after) * Math.sin(q.after * 16) : 0;
      if (!layer) { for (const [i, [x, y]] of LANTERN.entries()) { const dx = R0(a * (0.8 + (i % 3) * 0.2) + Math.sin(t * 1.1 + i * 2) * 0.7); line(x, 4, x + dx, y - 5, (X, Y) => dot(g, X, Y, '#7a2a26')); P().lantern(g, x + dx, y, '#f05a40', true); if (win) { rr(g, x + dx - 2, y - 5, 5, 1, '#d0c8ea'); rr(g, x + dx - 1, y - 6, 1, 1, '#e8e2fa'); rr(g, x + dx + 1, y - 6, 1, 1, '#e8e2fa'); } } return; }   // 冬天燈頂壓著一點雪
      for (const [x, d, y0] of [[CX - 40, 0, 145], [CX + 35, 2, 138]]) { const n = Math.floor(t * 8 + d) % 4, y = y0 + R0(Math.sin(t * 2 + d)); P().ditherGlow(g, x, y - 3, 8, '#8cd4ff', 0.34); rr(g, x - 1, y - 4, 3, 5, '#5cacf0'); rr(g, x, y - 6 - (n & 1), 1, 6, '#b4e4ff'); rr(g, x, y - 2, 1, 2, '#ffffff'); }
      if (win) for (let i = 0; i < 16; i++) { const ph = (t * (0.07 + (i % 4) * 0.012) + i * 0.377) % 1, x = (i * 83) % 320 + Math.sin(t * 0.9 + i * 2) * 5 - ph * 14; g.save(); g.globalAlpha = Math.min(1, ph * 8, (1 - ph) * 6) * 0.85; dot(g, R0(x), R0(6 + ph * 160), i % 3 ? '#d8d2f0' : '#ffffff'); g.restore(); }   // 冬天飄的是雪
      else for (let i = 0; i < 7; i++) { const ph = (t * 0.09 + i / 7) % 1, x = 30 + (i * 47) % 270 + Math.sin(t + i) * 8, y = 150 - ph * 90; g.save(); g.globalAlpha = Math.sin(ph * Math.PI) * 0.7; dot(g, R0(x), R0(y), '#ffe0a8'); g.restore(); }
    },
    seam: (g) => { for (let y = 0; y < 180; y++) { const a = R0(9 + Math.sin(y * 0.05) * 3 - Math.pow(y / 180, 6) * 8), b = R0(47 + Math.sin(y * 0.043 + 2) * 3 + Math.pow(y / 180, 6) * 8); for (let x = a; x < b; x++) { const u = (x - a) / (b - a); let v = 2.6 - u * 2 + Math.sin((x + Math.sin(y * 0.06) * 4) * 0.8) * 0.9 + (P().vnoise(x * 0.3, y * 0.06, 3) - 0.5) * 2; if (x === a) v = 3.6; if (x === b - 1) v = 2.4; dot(g, x, y, tone(['#08050c', '#160d16', '#2a1a22', '#40292c', '#5c4038'], v, x, y)); } } if (winter()) { const sn = SN5(true); for (let y = 0; y < 180; y++) { const a = R0(9 + Math.sin(y * 0.05) * 3 - Math.pow(y / 180, 6) * 8), n = R0((P().vnoise(y * 0.05, 1, 41) - 0.38) * 16 + (P().vnoise(y * 0.34, 2, 41) - 0.5) * 3); for (let k = 0; k < n; k++) dot(g, a + k, y, k === n - 1 ? sn[1] : k < n * 0.5 ? sn[4] : sn[3]); } } rr(g, 9, 70, 40, 5, '#7c2422'); rr(g, 9, 70, 40, 1, '#c05444'); rr(g, 9, 74, 40, 1, '#340c0c'); } });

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
    const B = P(), R = exRand('nail-jian-bg'), pal = ['#0e1424', '#1b263c', '#2c3b56', '#435673', '#647b9b', '#9ab0cb'], SN5 = ['#4a5d80', '#697fa3', '#8fa5c5', '#b4c6dd', '#dce8f6'];
    B.ditherGrad(g, 0, 134, ['#080c1c', '#141e3c', '#24365c', '#4c6892']); B.stars(g, R, 84, 98, '#d4e2ff', '#fff0c8');
    B.cloud(g, 150, 30, 74, 12, '#6c86b0', '#465e86', '#2c4064'); B.cloud(g, 268, 62, 60, 10, '#6c86b0', '#465e86', '#2c4064');
    B.peaks(g, R, 132, 40, '#32486c', { lit: '#5c7ca8', dark: '#1c2c48', snow: '#d0deef', mist: '#b8cae0', mistH: 16, mistA: 0.5, sharp: 1.6, count: 4 });
    B.cloudSea(g, R, 138, 30, '#e4ecf6', '#a4b6d0', '#5a6e92'); B.cloudSea(g, R, 166, 30, '#ccd8ea', '#8296b8', '#425478');
    // 左邊往上的山道：積雪的坡，露出幾塊岩頭，中間一階一階的石板
    const hill = (x) => 98 + Math.pow(Math.max(0, x) / 178, 1.7) * 44 + (B.vnoise(x * 0.07, 4, 6) - 0.5) * 7, mid = (y) => 40 + (y - 98) * 1.5 + Math.sin((y - 98) * 0.13) * 9, wd = (y) => 6 + (y - 98) * 0.2;
    for (const [x, h, k] of [[10, 30, 0.2], [58, 22, 0.34], [84, 26, 0.28], [124, 18, 0.4]]) B.snowPine(g, x, R0(hill(x)) + 3, h, { seed: x, dim: ['#6c86a8', k] });
    B.snowfield(g, 84, 152, SN5, { seed: 24, hz: 48, inside: (x, y) => x < 206 && y > hill(x), path: (x, y) => Math.max(0, Math.min(1.1, (1.2 - Math.abs(x - mid(y)) / wd(y)) * 3)) }); for (let x = 0; x < 206; x++) dot(g, x, Math.ceil(hill(x)), '#f0f6fe');
    for (const [x0, x1, y0, y1, s] of [[0, 44, 118, 138, 24], [84, 142, 118, 136, 9], [150, 200, 130, 146, 5]]) B.crag(g, { x0, x1, y0, y1, pal, seed: s, cw: 10, ch: 9, snow: '#e4eef8', snowH: 3, inside: (x, y) => { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); return y > y0 + 4 + u * u * 13 + (B.vnoise(x * 0.1, 3, s) - 0.5) * 12 && y < y1 - Math.abs(u) * 5; } });
    for (let k = 0; k < 13; k++) { const v = k / 12, y = R0(101 + Math.pow(v, 1.15) * 42), w = wd(y); for (let i = -R0(w); i < w; i++) { const x = R0(mid(y) + i), a = B.vnoise(x * 0.16, k * 1.7, 12); if (a < 0.26) continue; dot(g, x, y - 1, SN5[a > 0.55 ? 3 : 4]); for (let j = 0; j < 2 + (v > 0.6 ? 1 : 0); j++) dot(g, x, y + j, tone(pal, 4 - j * 1.1 + (B.hash((x + k * 5) >> 2, k, 3) - 0.5) * 1.6, x, y + j)); dot(g, x, y + 2 + (v > 0.6 ? 1 : 0), SN5[0]); } }
    // 山道旁的古劍：位置跟 OLDSW 一樣（說完話以後會一把一把亮起來）
    const old = ([x, y, h, d], i) => { rr(g, x, y, 6, 1, SN5[0]); B.oldSword(g, x, y, h, { a: Math.atan2(d, h), w: h * 0.13, seed: i * 7 + 4, rust: [0.4, 0.6, 0.5, 0.3, 0.7][i % 5], snow: SN5, tassel: i % 3 === 2 ? ['#a83a34', R0(h * 0.44), 1] : i % 3 ? null : ['#5a7494', R0(h * 0.4), 1] }); };
    OLDSW.slice(0, 6).forEach(old);
    // 崖頂的雪地，右邊就是懸崖
    const top = paper((c) => { B.snowfield(c, 130, 180, SN5, { seed: 21, hz: 52, inside: (x, y) => y > 141 + (B.vnoise(x * 0.05, 3, 21) - 0.5) * 6 - Math.max(0, 1 - Math.abs(x - 30) / 90) * 5 }); for (const [x, y, w, h] of [[14, 160, 24, 13], [186, 146, 14, 7], [112, 148, 12, 6], [198, 172, 16, 8]]) B.snowRock(c, x, y, w, h, x + 3); }), edge = (y) => R0(283 + (y - 138) * 0.62 + (B.vnoise(y * 0.3, 3, 5) - 0.5) * 9);
    for (let y = 130; y < 180; y++) { const e = edge(y); g.drawImage(top, 0, y, e, 1, 0, y, e, 1); }
    for (let y = 137; y < 180; y++) { const e = edge(y); for (let x = e; x < 320; x++) { const d = 1 - (x - e) / 46; if (d * 13 > BY[y & 3][x & 3]) dot(g, x, y, d > 0.55 ? '#24344e' : '#3c5070'); } }   // 崖外的雲海壓暗，看得出底下是空的
    for (let y = 139; y < 180; y++) { const e = edge(y), n = 3 + R0(B.vnoise(y * 0.35, 6, 2) * 5); rr(g, e - 3, y, 3, 1, '#ffffff'); for (let k = 0; k < n; k++) dot(g, e + k, y, pal[k < 1 ? 5 : k < 3 ? 3 : 1]); if (y % 5 === 0) rr(g, e - 5, y, 3, 1, '#a4b8d2'); }   // 崖邊：雪簷下面露出一圈石頭，再過去就是雲海
    // 往懸崖那邊裂開的縫
    for (const s of ['ddrrdrrrdrrrdrrrrdrr', 'drrddrrrdrr']) { let a = 262, b = s.length > 12 ? 158 : 152; for (const c of s) { if (c === 'r') a++; else b++; dot(g, a, b, '#26344c'); dot(g, a, b + 1, '#e8f0fa'); } }
    OLDSW.slice(6).forEach((s, i) => old(s, i + 6));
    B.snowPine(g, 8, 146, 58, { seed: 5 });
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
    const B = P(), R = exRand('nail-xing-bg'), AX = 84;   // 渾天儀在畫面的哪裡
    B.ditherGrad(g, 0, 140, ['#060416', '#0f0c30', '#1c1650', '#2e2468', '#463684']); B.stars(g, R, 130, 116, '#dcd4ff', '#fff0b8');
    B.galaxy(g, [-10, 70, 330, 4], 30, 128, { seed: 12, pal: ['#1f1a56', '#2e2672', '#443a92', '#6254b2', '#8c7ccc', '#bfaee4', '#f2e8fc'], star: 1.3 });
    B.range(g, 122, 34, { seed: 9, c: '#3a2f72', lit: '#7264b0', dark: '#1e1848', mist: '#8a80c0', haze: 0.3, foot: 0.7, list: [[30, 24, 32], [138, 26, 32], [186, 40, 44], [228, 24, 40], [300, 32, 38]] });
    B.cloudSea(g, R, 113, 15, '#b6ace0', '#7c74b6', '#4c448a'); B.cloudSea(g, R, 134, 24, '#8078ba', '#50488e', '#2a245c'); B.cloudSea(g, R, 162, 22, '#6e66aa', '#443c80', '#241e52');
    B.starTerrace(g, AX); B.arcRail(g, AX);
    // 圓墩靠石柱這一角被震塌了：先留一份沒有圓墩的台面，再照一條歪歪的斷口把右前角挖掉，露出裡面的粗石頭
    const bare = paper((c) => c.drawImage(g.canvas, 0, 0)), J = ['#2c284e', '#48426e', '#6a648e', '#908ab0', '#b8b2d2', '#dcd8ee'];
    B.starPlinth(g, AX); const cut = (y) => AX + 47 - (y - 140) * 1.1 + (B.vnoise(y * 0.5, 2, 3) - 0.5) * 9;
    for (let y = 137; y < 161; y++) { const e = R0(cut(y)); g.drawImage(bare, e, y, 170 - e, 1, e, y, 170 - e, 1); for (let x = e - 5; x < e; x++) if (y < 158) dot(g, x, y, tone(J, x === e - 5 ? 5.4 : 2.6 - (x - e + 5) * 0.5 + (B.vnoise(x * 0.5, y * 0.5, 8) - 0.5) * 2.4, x, y)); }
    B.ditherGlow(g, AX, 88, 54, '#ffe4a0', 0.3); B.armilSet(g, 'nx3', AX, 88, 40, { foot: 146 });
    // 滾下來的碎塊，還有一路裂到石柱腳下的縫
    for (const s of ['rrdrrrdrrrrdrrrrdrrrrrdrrrrdrrrrrrdrrrrdrrrrdrrrrrrrdrrrrrrrr', 'rrrdrrrrrrdrrrrrrrrdrrrrrr']) { let a = s.length > 40 ? 134 : 164, b = s.length > 40 ? 149 : 158; for (const c of s) { if (c === 'r') a += 1.4; else b++; dot(g, R0(a), b, '#1e1a40'); dot(g, R0(a) + 1, b, '#1e1a40'); dot(g, R0(a), b + 1, '#a8a2d0'); } }
    for (const [x, y, w, h] of [[126, 156, 9, 6], [139, 154, 13, 8], [154, 151, 8, 5], [148, 162, 10, 6], [168, 156, 9, 5], [186, 160, 7, 4], [132, 164, 7, 4], [176, 150, 5, 3], [297, 160, 9, 10], [304, 171, 8, 6]]) B.boulder(g, x, y, w, h, '#b6b0d4', { flat: true, top: 0.24 });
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
    lamps: () => [{ x: 84, y: 88, c: '#fff0a0', r: 24 }],
    live: (g, t, q, layer) => {
      if (layer) return;
      if (flowT == null || t < flowT || t - flowT > 1) flowT = t; flow += (t - flowT) * (0.075 - 0.058 * q.after); flowT = t;   // 銀河：先是流得很急，插好以後慢下來；渾天儀跟著它轉
      P().armilTurn(g, 'nx3', flow * 8);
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
    const B = P(), R = exRand('nail-yao-bg'), J = B.rampOf('#c9c1e2');
    B.ditherGrad(g, 0, 124, ['#0c0824', '#18113c', '#291e56', '#433474', '#6a5296']);
    B.galaxy(g, [-30, 92, 190, -18], 24, 112, { seed: 21, pal: ['#1c1442', '#2a1f5a', '#3e3074', '#574690', '#7a68b0', '#a898d2', '#e0d4f4'], a: 0.75, star: 0.8 }); B.stars(g, R, 104, 90, '#f0e8ff', '#ffeec8');
    B.peaks(g, R, 120, 24, '#3a2c66', { lit: '#6a58a0', dark: '#20163e', mist: '#c8b8e4', mistH: 12, mistA: 0.5, count: 6 });
    B.cloudSea(g, R, 120, 24, '#cfc3ea', '#9385bd', '#5b4d8c');
    // 雲上的宮闕：中間一座兩層的大殿，兩邊各一座樓
    const hall = (cx, y, w, h, c) => { rr(g, cx - (w >> 1), y - h, w, h, '#beb4d8'); for (let x = cx - (w >> 1); x <= cx + (w >> 1); x += 8) { rr(g, x - 1, y - h, 3, h, '#ece6f8'); rr(g, x + 1, y - h, 1, h, '#8c80b4'); } for (let x = cx - (w >> 1) + 3; x < cx + (w >> 1) - 3; x += 8) { rr(g, x, y - h + 3, 4, h - 3, '#ffe0a0'); rr(g, x, y - h + 3, 4, 1, '#b8804c'); rr(g, x + 1, y - h + 5, 1, h - 5, '#c89858'); } B.roof(g, cx, y - h, w + 18, 14, { c }); };
    B.ditherGlow(g, 106, 100, 60, '#ffd8a0', 0.16);
    for (const [cx, y, w, h] of [[44, 118, 26, 14], [166, 119, 26, 14]]) hall(cx, y, w, h, '#5a6ca4');
    rr(g, 66, 116, 80, 4, '#d6cee8'); rr(g, 66, 116, 80, 1, '#f8f4ff'); rr(g, 66, 119, 80, 1, '#8c80b4'); hall(106, 116, 52, 16, '#6476b0'); hall(106, 86, 32, 11, '#6476b0');
    B.cloud(g, 6, 112, 70, 13, '#e6dcf6', '#b0a2d4', '#7466a4'); B.cloud(g, 130, 114, 84, 12, '#e6dcf6', '#b0a2d4', '#7466a4'); B.cloud(g, 236, 108, 90, 16, '#e6dcf6', '#b0a2d4', '#7466a4');
    // 池子對岸：白玉欄杆、一塊一塊的收邊石
    B.railing(g, 0, 134, 319, 134, '#e6dff6', { gap: 26, h: 11 });
    for (let y = 134; y < 139; y++) for (let x = 0; x < 320; x++) dot(g, x, y, y === 134 ? '#f8f4ff' : y === 138 ? J[1] : (x + 12) % 38 === 0 ? J[1] : B.pick(J, 0.8 - (y - 134) * 0.07 + (B.vnoise(x * 0.12, y * 0.4, 7) - 0.5) * 0.3, x, y));
  };
  const poolDry = (g) => {
    const B = P(), WALL = B.rampOf('#7d76a4'), BED = ['#1c1a40', '#302c5a', '#474272', '#625c8e', '#827ba8', '#a69ec6']; jadeSky(g);
    // 退了水的池子：對岸的池壁一塊一塊的石頭、一道一道水痕，池底的濕沙、卵石、一窪一窪還映著天光的水
    for (let y = 139; y < 180; y++) for (let x = 0; x < 320; x++) {
      const v = B.vnoise(x * 0.05, y * 0.24, 5) + (B.vnoise(x * 0.2, y * 0.3, 6) - 0.5) * 0.4, wx = (x - CX) / ((y - 112) / 68), f = ((y - 147) * 0.34 + B.vnoise(wx * 0.02, y * 0.05, 9) * 5) % 1;
      dot(g, x, y, y < 147 ? B.pick(WALL, (x + (y < 143 ? 0 : 13)) % 26 === 0 || y === 143 ? 0.12 : 0.72 - (y - 139) * 0.05 - (y === 141 || y === 145 ? 0.16 : 0) + (B.vnoise(x * 0.2, y * 0.6, 4) - 0.5) * 0.3, x, y) : B.pick(BED, 0.44 + (v - 0.5) * 0.5 + (f < 0.22 ? 0.13 : f > 0.8 ? -0.12 : 0) - (y < 149 ? 0.2 : 0) - (y - 147) * 0.004, x, y));
    }
    rr(g, 0, 147, 320, 1, '#0e0c2a');
    for (const [x, y, w] of [[16, 153, 46], [96, 151, 58], [182, 155, 26], [286, 153, 40], [60, 176, 50], [250, 176, 46]]) for (let j = -2; j <= 2; j++) { const hw = w / 2 * Math.sqrt(1 - j * j / 7); rr(g, R0(x + w / 2 - hw), y + j, R0(hw * 2), 1, j === -2 ? '#c4bcf0' : j < 1 ? '#3a3480' : '#2a2566'); if (!j) rr(g, R0(x + w * 0.3), y, R0(w * 0.24), 1, '#c8c0f4'); dot(g, R0(x + w * 0.7), y + 1, '#eceaff'); }
    for (let i = 0; i < 70; i++) { const x = R0(B.hash(i, 1, 3) * 318), y = 150 + R0(B.hash(i, 2, 3) * 28), w = 2 + R0(B.hash(i, 3, 3) * 3); rr(g, x, y, w, 1, ['#a8a0cc', '#c8b8d8', '#8c84b4'][i % 3]); rr(g, x, y + 1, w, 1, '#141030'); }
    for (const [x, y] of [[40, 158], [132, 158], [300, 162], [88, 160]]) { for (const d of [-3, 0, 3]) line(x, y, x + d, y - 6 - (d ? 0 : 2), (a, b) => dot(g, a, b, WEED[2])); }
    steps(g);
  };
  const poolFull = (g) => {
    const B = P(), Y = Village141.art.yao, W = ['#090826', '#100e34', '#191646', '#26215c', '#372f76', '#4a4090']; jadeSky(g); const src = paper(jadeSky);
    // 漲滿了的池水：很深、一道波紋都沒有。欄杆、宮闕、星空整個翻過來，越近越暗
    for (let y = 139; y < 180; y++) for (let x = 0; x < 320; x++) dot(g, x, y, B.pick(W, 0.74 - (y - 139) / 41 * 0.5 + (B.vnoise(x * 0.014, y * 0.05, 4) - 0.5) * 0.3, x, y));
    for (let y = 141; y < 180; y++) { const sy = 138 - (y - 139) * 1.86; g.save(); try { g.globalAlpha = 0.8 - (y - 139) * 0.006; g.drawImage(src, 0, R0(sy), 320, 1, 0, y, 320, 1); g.globalAlpha = 0.16 + (y - 139) * 0.004; rr(g, 0, y, 320, 1, '#1c1850'); } finally { g.restore(); } }
    rr(g, 0, 139, 320, 1, '#131034'); rr(g, 0, 140, 320, 1, '#544e82');
    for (let i = 0; i < 34; i++) { const x = R0(B.hash(i, 5, 7) * 318), y = 146 + R0(B.hash(i, 6, 7) * 32), k = B.hash(i, 7, 7); g.save(); try { g.globalAlpha = 0.4 + k * 0.5; dot(g, x, y, k > 0.6 ? '#eef0ff' : '#a8b0f4'); } finally { g.restore(); } }
    for (const [x, y, s] of [[28, 152, 5], [126, 155, 5], [300, 156, 6], [172, 148, 3]]) { Y.lotus(g, B, x, y, s, 1); Y.lotus(g, B, x + 14, y + 4, s - 1, 0); }
    steps(g);
  };
  nail('w3', { boss: 'xiadragon', face: [230, 65, 22, 43], top: 22, lift: 17, tilt: -14, dur: 2.4, to: 206,
    look: /往池子正中央看去/, wipe: /把纏在上頭的水草扯開/, push: /踩著池底的石頭走過去/, sink: /石柱一寸一寸沉回池底/, after: /池水從四面八方漲了回來/, afterDur: 2.6, fill: true,
    shaft: jadeShaft, base: jadeBase, back: poolDry, back2: poolFull, bits: ['#287050', '#4a9a6c', '#88ce94'], dust: ['#cdeeff', '#9cd8f4', '#ffffff'],
    cover: (g) => { const [fx, fy, fw, fh] = NAILS.w3.face; rr(g, fx, fy, fw, fh, WEED[0]); for (let i = 0; i < 19; i++) { const x0 = fx - 4 + i * 1.7, y0 = fy - 5 + (i * 7) % 6, n = fh + 2 + (i * 11) % (i < 7 ? 5 : 13); for (let k = 0; k < n; k++) { const x = R0(x0 + Math.sin(k * 0.17 + i * 1.9) * 2.2), w = k < n - 5 ? 2 : 1; for (let a = 0; a < w; a++) dot(g, x + a, y0 + k, flat(WEED, 2.2 + Math.sin(k * 0.35 + i) * 0.9 + (a ? -1 : 0.7) - (x - CX) * 0.05)); if (k % 6 === i % 6) { dot(g, x - 1, y0 + k, WEED[3]); dot(g, x + 2, y0 + k - 1, WEED[2]); } } } },
    live: (g, t, q, layer) => {
      const e = q.after, S = layers('w3'), top = R0(182 - 43 * e * (2 - e));
      if (!layer) {
        if (e > 0) { g.drawImage(S.back2, 0, top, 320, 180 - top, 0, top, 320, 180 - top); if (e < 1) { rr(g, 0, top, 320, 1, '#ffffff'); rr(g, 0, top + 1, 320, 1, '#c8c0f8'); for (let i = 0; i < 26; i++) rr(g, (i * 47 + R0(t * 60)) % 320, top - 1 - (i % 2), 3, 1, '#ece8ff'); } }
        return;
      }
      if (e > 0) {   // 水漫過石座
        g.save(); try { const y0 = Math.max(160, top); g.globalAlpha = 0.7; if (y0 < 180) g.drawImage(S.back2, 180, y0, 124, 180 - y0, 180, y0, 124, 180 - y0); if (y0 < 168) rr(g, CX - 25, y0, 50, 1, '#d8d0ff'); for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i / 3) % 1; g.globalAlpha = (1 - ph) * 0.8 * e; for (let a = 0; a < 6.28; a += 0.08) { const s = Math.sin(a); if (s < 0) continue; dot(g, R0(CX + Math.cos(a) * (24 + ph * 30)), R0(162 + s * (4 + ph * 7)), '#d8d0ff'); } } } finally { g.restore(); }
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
//  ・cold：冬天多一張雪景（檔名接 -w），在戶外或看得到門外的 17 組都有，由 Cg233 看季節換；sea: 1 是四季各一張（-s 春、-u 夏、秋天是原本那張、-w 冬），現在只有艾山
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
        if (S.cold) winter(o, t, S);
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
  // 花瓣：跟落葉一樣的寫法，瓣小、落得慢，翻面的時候剩一點
  const PT = [[[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1]], [[1, 0], [0, 1], [1, 1]]];
  const petals = (o, t, a, k0 = 0) => { for (let k = 0; k < a.n; k++) { const s = a.sec * (0.8 + hs(k, k0 + 5) * 0.5), u = t / s + hs(k, k0 + 1), v = mod(u, 1), id = k + Math.floor(u) * 13; if (v > 0.95) continue; const x = a.x + hs(id, k0 + 2) * a.w + Math.sin(v * 11 + k) * 5 + v * a.drift, y = a.y + hs(id, k0 + 3) * a.h + v * a.fall, c = a.c[k % a.c.length]; PT[Math.floor(t * 2.6 + k) % PT.length].forEach(([p, q], j) => dot(o, x + p, y + q, j === 1 ? c.map((z) => z * 0.84) : c)); } };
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
      if (S.cold) winter(o, t, S); else { leaves(o, t, { needle: 1, x: 4, y: 10, w: 100, h: 34, fall: 130, n: 6, sec: 8, drift: 14, c: [[126, 104, 60], [96, 116, 74], [150, 120, 66]] }); leaves(o, t, { needle: 1, x: 236, y: 12, w: 66, h: 30, fall: 96, n: 4, sec: 8, drift: -10, c: [[126, 104, 60], [96, 116, 74]] }, 20); }
      const b = on('bird'); if (b >= 0 && b < 7) for (let k = 0; k < 6; k++) { const u = b - 0.3 - k * 0.22; if (u < 0) continue; const x = 262 - u * (34 + hs(k, 8) * 8) - k * 3, y = 34 - Math.sin(Math.min(1, u / 2) * 1.57) * (18 + hs(k, 9) * 10) + hs(k, 7) * 8, f = Math.floor(t * 8 + k) % 2; if (x < 0) continue; const c = [52, 60, 66]; if (f) { dot(o, x - 2, y - 1, c); dot(o, x - 1, y, c); dot(o, x, y, c); dot(o, x + 1, y, c); dot(o, x + 2, y - 1, c); } else { dot(o, x - 1, y, c); dot(o, x, y, c); dot(o, x + 1, y, c); dot(o, x - 2, y + 1, c); dot(o, x + 2, y + 1, c); } } } };

  // 傍晚的門口：粥鍋和碗的熱氣、灶裡的炭火、燈籠
  CG.mo = {
    sex: 1,
    prep(S) { const f = S.f; S.pot = f ? 147 : 150; S.fire = maskOf(S.base, (x, y, r, g, b) => y > 152 && y < 166 && x > 124 && x < 174 && r > 150 && r > b + 70); S.lamps = [[45, 60, 11], [72, 55, 11], [112, 48, 15], [253, 25, 24], [189, 67, 12]]; },
    draw(S, t, o) { o.set(S.base); S.lamps.forEach(([x, y, r], k) => lampG(o, t, x, y, r, k * 2.3, 0.85));
      for (let i = 0; i < N; i++) if (S.fire[i]) { const x = i % W, v = wob(t * 1.1, Math.floor(x / 4) * 1.3); add(o, i, [90, 50, 10], v - 0.45); } glow(o, S.pot, 160, 24, [80, 34, 6], 0.25 + 0.3 * wob(t, 9), null);
      for (let k = 0; k < 4; k++) { const v = mod(t * 0.45 + hs(k, 61), 1); if (v < 0.8) dot(o, S.pot - 16 + hs(k + Math.floor(t * 0.45 + hs(k, 61)) * 5, 62) * 34, 158 - v * 12, [255, 190, 90], 1 - v); }
      steam(o, t, S.pot, 137, 40, 26, 12, 3, 0.62); steam(o, t, S.pot === 147 ? 172 : 176, 101, 20, 8, 5, 9, 0.5); if (S.cold) winter(o, t, S); } };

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
      motes(o, t, 100, 112, 320, 176, 10, S.cold ? [246, 250, 253] : [250, 234, 196], 4);
      if (wd) for (let k = 0; k < (S.cold ? 60 : 40); k++) { const v = mod(hs(k, 22) + t * (0.12 + hs(k, 21) * 0.1), 1), x = -10 + v * 345, y = 128 + hs(k, 23) * 46 - Math.sin(v * 9 + k) * 3, a = wd * (0.35 + 0.65 * hs(k, 25)); if (!(x > 186 && x < 248 && y < 168)) { dot(o, x, y, S.cold ? (k % 3 ? [244, 248, 251] : [204, 217, 230]) : k % 3 ? [236, 218, 180] : [206, 182, 136], a); if (k % 2) dot(o, x - 1, y, S.cold ? [226, 235, 243] : [224, 204, 164], a * 0.6); if (S.cold) for (let e = 1; e < 6; e++) dot(o, x - e, y + (e > 3 ? 1 : 0), [232, 240, 246], a * (0.7 - e * 0.1)); } } if (S.cold) winter(o, t, S); } };

  // 打鐵棚的早晨：光柱裡的灰塵、爐子剩下的火星、一道光從劍柄走到劍尖
  CG.tie = {
    prep(S) { S.lit = maskOf(S.base, (x, y, r, g, b, l) => l > 172 && y > 56 && y < 130 && !(x > 150 && x < 204)); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 112 && l > 134 && r > b + 40 && !(x > 134 && x < 205)); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t);
      motes(o, t, 28, 56, 128, 168, 26, [255, 244, 210], 2); motes(o, t, 206, 60, 316, 168, 20, [255, 244, 210], 9); wave(o, t, S.gnd, 112, 180, [12, 9, 3], 0.03, 0.05, 0.4, 0.62);
      const g = on('gleam'), u = g >= 0 && g < 1.6 ? g / 1.6 : mod(t, 5) < 1.4 ? mod(t, 5) / 1.4 : -1, big = g >= 0 && g < 1.6; if (u >= 0) { const x = 150 + ease(u) * 98; for (let k = -5; k <= 5; k++) { const X = x + k; if (X > 148 && X < 248) for (let y = 107; y < 112; y++) dot(o, X, y, [255, 255, 250], (1 - Math.abs(k) / 6) * (big ? 0.95 : 0.6)); } if (u > 0.9 || (g >= 1.6 && g < 2.3)) { const R = big ? 5 : 3; for (let k = -R; k <= R; k++) { dot(o, 246 + k, 108, [255, 255, 236], 1 - Math.abs(k) / (R + 1)); dot(o, 246, 108 + k, [255, 255, 236], 1 - Math.abs(k) / (R + 1)); } } }
      for (let k = 0; k < 4; k++) { const v = mod(t * 0.3 + hs(k, 51), 1); if (v < 0.7) dot(o, 200 + hs(k + Math.floor(t * 0.3 + hs(k, 51)) * 7, 52) * 18, 102 - v * 26, [255, 160, 70], 0.9 - v); } if (S.cold) winter(o, t, S); } };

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
      for (let k = 0; k < 9; k++) { const v = mod(hs(k, 31) + t * (0.05 + hs(k, 32) * 0.04), 1), x = -6 + v * 332, y = 78 + hs(k, 33) * 78 + Math.sin(v * 14 + k) * 5; dot(o, x, y, S.cold ? [248, 251, 253] : [252, 244, 214], 0.95); if (k % 2) dot(o, x + 1, y - 1, S.cold ? [214, 226, 238] : [232, 214, 160], 0.8); } if (S.cold) winter(o, t, S); } };

  // 清早的鎮口：霧一層一層飄過去；最後一句日頭出來，霧慢慢散、地上有了光
  CG.jinling = {
    GIRL: [[121, 118], [122, 100], [130, 90], [142, 88], [148, 98], [152, 118], [154, 138], [152, 172], [122, 172], [124, 134]],
    prep(S) { S.bg = maskOf(S.base, (x, y) => !inP(this.GIRL, x, y)); S.road = maskOf(S.base, (x, y, r, g, b, l) => y > 122 && l > 150 && r > b + 24 && !inP(this.GIRL, x, y)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 86 && l > 190); },
    draw(S, t, o) { o.set(S.base); const s = onC(S, t)('sun'), a = s >= 0 ? 1 - 0.85 * ease(s / 5) : 1;
      fog(o, t, 74, 132, 0.85 * a, 4.5, 0, S.bg, [230, 234, 226]); fog(o, t, 104, 160, 0.62 * a, -3.2, 2.4, S.bg, [226, 230, 220]); fog(o, t, 138, 180, 0.5 * a, 6, 4.1, null, [232, 234, 224]);
      if (s >= 0) { const v = ease((s - 0.8) / 4.5); tint(o, S.sky, [18, 10, -8], v * 0.9); tint(o, S.road, [26, 18, 2], v * 0.9); }
      const w = Math.sin(t * 0.9) * 1.4; [[126, 79], [195, 79]].forEach(([x, y], k) => glow(o, x + w * 0.4, y, 8, [70, 24, 10], 0.3 + 0.25 * wob(t * 0.7, k), null)); if (S.cold) winter(o, t, S); } };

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

  // 橋頭的空院子，四季各一張：春天飄花瓣、夏天樹蔭裡幾隻螢火蟲、秋天落葉、冬天枝上的雪；夕陽在水面上晃；說到「我到家了」，光從西邊照進院子
  CG.aishan = {
    sea: 1,
    LEG: [[54, 122], [54, 138], [58, 140], [58, 147], [60, 149], [60, 158], [58, 163], [58, 171], [70, 171], [70, 149], [73, 145], [73, 137], [76, 137], [77, 143], [79, 148], [78, 163], [84, 166], [92, 168], [98, 166], [98, 161], [90, 158], [87, 154], [87, 148], [90, 146], [91, 141], [95, 138], [97, 130], [95, 122]],   // 外袍下襬和兩隻腳
    BUG: [[24, 150, 16, 9], [116, 140, 14, 7], [172, 122, 18, 6], [148, 160, 20, 6], [286, 144, 14, 8], [212, 112, 12, 9], [304, 162, 10, 7]],   // 螢火蟲：中間點、往左右和上下各飄幾格
    prep(S) { if (S.sea === 2) clean(S, [[130, 9, 8, 9, 10, 0], [133, 29, 9, 5, 0, 5], [108, 50, 7, 9, 8, 0], [130, 68, 12, 9, 13, 0], [301, 64, 9, 11, -12, 0]]); else S.cl = S.base; S.water = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && y < 130 && x > 30 && x < 146 && l > 138 && r > b + 30 && !(x > 54 && x < 98)); S.stone = maskOf(S.base, (x, y, r, g, b, l) => y > 124 && l > 112 && r > b + 28 && !inP(this.LEG, x, y)); S.wall = maskOf(S.base, (x, y, r, g, b, l) => x > 210 && y > 68 && y < 128 && l > 150 && r > b + 24); },
    draw(S, t, o) { o.set(S.cl); const h = onC(S, t)('home');
      wave(o, t, S.water, 98, 130, [38, 28, 8], 0.3, 0.9, 2.2, 0.6); wave(o, t, S.stone, 124, 180, [12, 8, 2], 0.045, 0.06, 0.5, 0.66);
      if (S.cold) winter(o, t, S);
      else if (S.sea === 0) { const c = [[255, 234, 228], [240, 178, 180], [250, 208, 202], [222, 142, 150]]; petals(o, t, { x: 106, y: 14, w: 100, h: 44, fall: 122, n: 14, sec: 9, drift: -26, c }); petals(o, t, { x: 252, y: 18, w: 60, h: 44, fall: 112, n: 6, sec: 9, drift: -18, c }, 30); }
      else if (S.sea === 1) this.BUG.forEach(([x, y, a, b], k) => { const v = Math.sin(t * (1.1 + hs(k, 61) * 0.5) + k * 2.4), X = x + Math.sin(t * 0.42 + k * 1.7) * a + Math.sin(t * 0.9 + k) * 2, Y = y + Math.sin(t * 0.55 + k * 2.9) * b; if (v < -0.1) return; const q = cl((v + 0.1) * 1.6); glow(o, X, Y, 7, [44, 62, 8], q * 0.9, null); dot(o, X, Y, [244, 255, 170], q); for (const e of [-1, 1]) { dot(o, X + e, Y, [206, 236, 96], q * 0.6); dot(o, X, Y + e, [206, 236, 96], q * 0.6); } });
      else { leaves(o, t, { x: 100, y: 8, w: 120, h: 52, fall: 124, n: 7, sec: 8, drift: -22, c: [[196, 120, 50], [170, 94, 40], [214, 150, 66]] }); leaves(o, t, { x: 236, y: 10, w: 70, h: 40, fall: 130, n: 3, sec: 9, drift: -16, c: [[196, 120, 50], [170, 94, 40]] }, 30); }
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
      steam(o, t, 153, 78, 16, 9, a ? 5 : 3, 17, 0.42, [226, 222, 214]); if (S.cold) winter(o, t, S); } };

  // 天快亮的門口：手指上的水一滴一滴落下去，對面的窗子一盞一盞暗，屋頂後面的天光變亮
  CG.xueshou = {
    WIN: [[62, 78, 70, 82, 4], [116, 128, 69, 80, 8.5], [152, 162, 69, 79, 13]],
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 58 && l > (y > 33 ? 104 : 70) && !(x > 300 && r > b + 30) && !(x > 206 && x < 238 && y > 50)); S.eave = maskOf(S.base, (x, y, r, g, b) => x > 268 && y < 50 && r > b + 10); },
    draw(S, t, o) { o.set(S.base); const T = since(S, t), a = ease(T / 22); for (let y = 0; y < 58; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.sky[i]) { const q = Math.floor(cl((y - 40 + 26 * a) / 18) * (0.2 + 1.3 * a) * 3 + bay(x, y)) / 3; if (q > 0) add(o, i, [26, 16, 2], Math.min(q, 2)); } }
      this.WIN.forEach(([x0, x1, y0, y1, at], k) => { const u = cl((T - at) / 0.5); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x, j = i * 4; if (S.base[j] > S.base[j + 2] + 26 && lum(S.base, i) > 74) { if (u > bay(x, y)) { const l = lum(S.base, i); mix(o, i, [l * 0.24, l * 0.28, l * 0.4], 1); } else add(o, i, [30, 18, 4], wob(t * 0.6, k * 3) - 0.5); } } });
      lampG(o, t, 318, 10, 44, 2, 0.8, WARM, S.eave);
      [[188.5, 164, 0, 1.9], [239, 160, 0.8, 2.3]].forEach(([x, y, ph, sec], k) => { const v = mod(t + ph, sec); if (v < 0.9) { const g = v / 0.9; dot(o, x, y, [214, 232, 244], g); if (g > 0.6) dot(o, x, y + 1, [240, 250, 255], g); } else { const u = (v - 0.9) / 0.42, yy = y + 1 + u * u * 24; if (yy < 179) { dot(o, x, yy, [244, 252, 255]); dot(o, x, yy - 1, [186, 210, 228], 0.8); dot(o, x, yy - 2, [150, 176, 200], 0.4); } } }); if (S.cold) winter(o, t, S); } };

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
      if (p >= 0 && p < 2.4) for (const h of [0, 0.8]) { const u = (p - h) / 0.9; if (u < 0 || u > 1) continue; for (let k = 0; k < 12; k++) dot(o, 250 + (hs(k, 81) - 0.4) * 34 * ease(u), 161 - Math.sin(u * 3.14) * hs(k, 82) * 7 + 2, k % 4 ? (S.cold ? [214, 224, 236] : [176, 162, 140]) : [255, 226, 150], (1 - u) * 0.9); } if (S.cold) winter(o, t, S); } };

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
      glow(o, 291, 18, 30, [26, 34, 52], 0.42 + 0.12 * Math.sin(t * 0.8), S.moon); if (S.cold) winter(o, t, S); } };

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
      twinkle(o, t, S.st); if (S.cold) winter(o, t, S); } };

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
        for (let y = -20; y < s.h + 24; y++) for (let x = 0; x < s.w; x++) { const q = (y - bd) * -up; let j; if (q > half) j = at(x, half + (q - half) / (z > 0 ? z : 0.16)); else { j = at(x, q); if (z < 0 && q < -half) { const w = at(x, half + (-q - half) / -z); if (w >= 0) j = w; } } if (j >= 0) dot(o, x0 + x + dx, y0 + y + dy, [s.px[j * 3], s.px[j * 3 + 1], s.px[j * 3 + 2]]); } }); if (S.cold) winter(o, t, S); } };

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
    const [bx, by, s, bw = 1] = V.br || [], u = mod(t + 1.2, 4.4); if (V.br && u < 2.6) for (let n = 0; n < 4; n++) { const v = u - n * 0.22; if (v < 0) continue; const a = Math.sin(Math.PI * cl(v / 2)) * (0.72 - v * 0.14), r = 1.1 + v * 1.9, x = bx + s * (1.5 + v * 5.4), y = by - v * 2.6 + (hs(n, 95) - 0.5) * 3; for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) { const d = Math.hypot(xx, yy * 1.3) / r; if (d < 1 && a * (1.15 - d) > bay(x + xx, y + yy)) dot(o, x + xx, y + yy, bw > 1 ? [250, 252, 253] : [222, 230, 238], 0.26 * bw); } }
    S.ice.forEach(([x, y], k) => { const v = Math.sin(t * (0.8 + hs(k, 96)) + k * 2.6); if (v > 0.86) { dot(o, x, y, [255, 255, 255]); if (v > 0.965) for (const e of [-1, 1]) { dot(o, x + e, y, [244, 250, 255], 0.6); dot(o, x, y + e, [244, 250, 255], 0.6); } } }); };
  // 雪面上會閃的點：R 是人的範圍（霜光不會點到衣服上）；d 是藍要比紅多多少才算雪，傍晚粉橘色的雪給負的
  const iceOf = (S, n, y0, R = [], d = 8) => { const L = [], P = S.base; for (let k = 0; k < 4000 && L.length < n; k++) { const x = 2 + Math.floor(hs(k, 97) * (W - 4)), y = y0 + Math.floor(hs(k, 98) * (H - 3 - y0)), i = (y * W + x) * 4, l = lum(P, y * W + x); if (P[i + 2] > P[i] + d && l > 150 && l < 228 && !R.some((p) => inP(p, x, y)) && L.every(([a, c]) => Math.hypot(a - x, c - y) > 9)) L.push([x, y]); } return L; };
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
  // 2026-12-29 再補 13 組，加上艾山的冬天。雪沒有蓋到人，原本的分法多半還能用，只有雪會被認錯的那幾塊重分
  CG.shan.cold = { prep(S) { CG.shan.prep(S); S.cold = { sec: 11, sift: [[106, 34, 14], [132, 40, 70], [152, 37, 66]], br: null }; S.ice = iceOf(S, 24, 92, [CG.shan.MAN]); } };
  CG.mo.cold = { prep(S) { CG.mo.prep(S); S.cold = { sec: 11, sift: [[40, 28, 18], [92, 36, 76], [22, 80, 26]], br: null }; S.ice = iceOf(S, 22, 100, [[[112, 180], [112, 128], [160, 78], [206, 78], [206, 180]]], -24); } };
  CG.lubu.cold = { prep(S) { CG.lubu.prep(S); S.cold = { sec: 12, sift: [[54, 32, 96], [162, 20, 42], [308, 104, 24]], br: null }; S.ice = iceOf(S, 20, 80, [[[172, 180], [172, 90], [204, 48], [280, 48], [280, 128], [262, 170], [262, 180]]]); } };
  CG.xueshou.cold = { prep(S) { CG.xueshou.prep(S); S.cold = { sec: 12, sift: [[66, 64, 30], [168, 62, 26], [298, 16, 160]], br: null }; S.ice = iceOf(S, 24, 84, [[[180, 180], [186, 90], [206, 48], [238, 48], [252, 110], [252, 180]]]);
    S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 58 && l > (y > 33 ? 104 : 70) && (y < 36 || b - r < 33) && !(x > 300 && r > b + 30)); S.eave = maskOf(S.base, (x, y, r, g, b, l) => x > 268 && y < 50 && (r > b + 10 || (l > 128 && y < 34))); } };
  CG.huiming.cold = { prep(S) { CG.huiming.prep(S); S.cold = { sec: 12, sift: [[126, 74, 28], [208, 76, 26]], br: [152, 56, -1] }; S.ice = iceOf(S, 10, 100, [[[0, 0], [118, 0], [118, 180], [0, 180]], [[222, 0], [320, 0], [320, 180], [222, 180]], [[126, 180], [132, 84], [150, 36], [166, 36], [188, 84], [190, 180]]]); } };
  CG.mohui.cold = { prep(S) { CG.mohui.prep(S); S.cold = { sec: 12, sift: [[290, 64, 34], [306, 62, 36], [264, 20, 100]], br: [91, 75, 1] }; S.ice = iceOf(S, 20, 76, [[[56, 180], [56, 60], [96, 50], [130, 104], [132, 180]], [[130, 122], [130, 56], [198, 56], [198, 122]]]); } };
  CG.tie.cold = { prep(S) { CG.tie.prep(S); S.cold = { sec: 11, sift: [[64, 48, 62], [5, 22, 90], [250, 42, 64]], br: [176, 86, -1] }; S.ice = iceOf(S, 18, 30, [[[134, 180], [134, 58], [204, 58], [256, 104], [256, 114], [204, 180]]]); } };
  CG.jinling.cold = { prep(S) { CG.jinling.prep(S); S.cold = { sec: 11, sift: [[58, 60, 34], [204, 64, 54], [24, 72, 28]], br: [141, 104, 1, 1.8] }; S.ice = iceOf(S, 22, 110, [CG.jinling.GIRL]);
    const G = [[120, 126], [120, 114], [128, 102], [130, 92], [138, 88], [145, 94], [146, 104], [150, 118], [153, 128], [153, 135], [148, 137], [148, 147], [151, 150], [151, 165], [146, 173], [124, 173], [122, 162], [126, 148], [128, 136]]; S.bg = maskOf(S.base, (x, y) => !inP(G, x, y));   // 日頭出來，路和雪地一起亮
    S.road = maskOf(S.base, (x, y, r, g, b, l) => y > 104 && !inP(G, x, y) && ((y > 122 && l > 150 && r > b + 24) || (l > 186 && Math.abs(r - b) < 18 && b >= g - 4))); } };
  CG.hailao.cold = { prep(S) { CG.hailao.prep(S); S.cold = { sec: 11, sift: [[20, 86, 20], [276, 113, 18], [147, 88, 32]], br: [110, 68, 1, 1.6] }; S.ice = iceOf(S, 24, 100, [[[42, 166], [42, 36], [140, 26], [140, 166]]]);
    S.wat = maskOf(S.base, (x, y, r, g, b, l) => x > 200 && y > 90 && y < 124 && l > 128 && r < g + 16 && (b < g + 2 || g > r + 22));   // 船上和棧橋上的雪不跟著水閃
    // 三隻鳥照輪廓修一次，旁邊的蘆葦尖和天空的碎點留在原地，不跟著飛走
    [[2, [[163.5, 54.5], [166.5, 54.5], [167.5, 57.5], [170.5, 57.5], [171.5, 59.5], [174, 60.5], [176.5, 62.5], [177.5, 65], [178.5, 67.5], [179, 66], [180.5, 63.5], [181.5, 61.5], [182.5, 59.5], [183.5, 57.5], [185.5, 56.5], [188, 56.5], [188, 64], [187, 66], [186, 68.5], [189, 68.5], [191, 70], [191, 72], [188.5, 73], [186, 74], [184.5, 75.5], [184, 77], [181.5, 78], [179.5, 79.5], [179.5, 83], [173.5, 83], [173, 81.2], [168.5, 81.2], [168.5, 78], [169.5, 75.5], [174, 74.8], [172, 71], [170, 68], [168.5, 66], [166.5, 65], [165.5, 61], [163.5, 59]]],
      [8, [[140.5, 42.5], [143, 42.5], [144, 43.5], [145.5, 42.5], [148.5, 42.5], [149.5, 45.5], [153, 45.5], [153, 46.5], [155, 44.5], [157.5, 46], [158.5, 47.2], [158, 49], [152.5, 49.5], [146.5, 49.7], [147.5, 47], [145.5, 46], [142.5, 45.5], [140.5, 44]]], [14, [[149, 82], [183, 82], [183, 109.5], [149, 109.5]]]].forEach(([n, G]) => { const s = S.bird[n], [x0, y0] = CG.hailao.BIRD[n]; for (let k = 0; k < s.m.length; k++) { const x = x0 + k % s.w, y = y0 + ((k / s.w) | 0), i = (y * W + x) * 4; if (s.m[k] && !inP(G, x, y)) { s.m[k] = 0; for (let e = 0; e < 3; e++) S.cl[i + e] = S.base[i + e]; } } }); } };
  CG.xuan.cold = { prep(S) { CG.xuan.prep(S); S.cold = { sec: 11, sift: [], br: [137, 58, 1, 1.8] }; S.ice = iceOf(S, 26, 78, [CG.xuan.MAN]);
    const G = [[24, 162], [58, 142], [84, 112], [88, 70], [108, 52], [140, 52], [146, 90], [152, 104], [180, 108], [186, 112], [186, 118], [179, 119], [178, 124], [172, 132], [156, 132], [158, 142], [158, 152], [150, 162], [122, 178], [60, 176]];   // 碗邊的枯草也一起亮
    S.grass = maskOf(S.base, (x, y, r, g, b) => y > 74 && g > b + 24 && r > 70 && r < g + 46 && !inP(G, x, y) && !inP([[206, 160], [214, 106], [226, 102], [246, 112], [242, 160]], x, y)); } };
  CG.qing.cold = { prep(S) { CG.qing.prep(S); S.cold = { sec: 11, sift: [[31, 36, 72], [226, 44, 52], [304, 40, 90], [184, 42, 54]], br: [104, 53, 1, 1.8] }; S.ice = iceOf(S, 26, 90, [[[58, 180], [58, 28], [118, 28], [118, 180]]]);
    S.val = maskOf(S.base, (x, y, r, g, b, l) => x < (y < 96 ? 156 : 138) && y > 56 && y < 112 && b > r - 4 && l > 92 && !(g > r + 24 && g > b + 8) && !inP([[76, 60], [100, 56], [106, 76], [109, 96], [111, 112], [68, 112], [69, 92], [73, 74]], x, y)); } };
  CG.qiushui.cold = { prep(S) { CG.qiushui.prep(S); S.cold = { sec: 12, sift: [[60, 14, 62], [34, 38, 44], [274, 16, 52]], br: [186, 40, 1] }; S.ice = iceOf(S, 14, 76, [[[118, 134], [118, 60], [200, 20], [200, 134]]]); S.st = S.st.filter(([x]) => x > 110); } };   // 柳條上的霜不是星星
  // 胡九娘：遠山和屋脊上的雪比較亮，分背景的時候會被當成尾巴的邊，所以先換成一個暗色去分，分完再放回去；尾巴後面補到那個暗色的地方，照同一列最近的雪
  CG.jiu.cold = { prep(S) { const P = S.base, Q = S.base = P.slice(), M = maskOf(P, (x, y, r, g, b) => y > 69 && y < 107 && near(r, g, b, [[76, 103, 134], [61, 91, 127], [133, 153, 176], [153, 171, 192], [171, 187, 206], [188, 203, 219]], 3)), D = [38, 58, 86]; for (let i = 0; i < N; i++) if (M[i]) mix(Q, i, D, 1);
    CG.jiu.prep(S); S.base = P; const B = S.bg, ok = (i) => M[i] && !S.tail[i] && !S.man[i], put = (i, j) => mix(B, i, [P[j * 4], P[j * 4 + 1], P[j * 4 + 2]], 1);
    for (let i = 70 * W; i < 107 * W; i++) if (ok(i)) put(i, i); else if (D.every((c, k) => B[i * 4 + k] === c)) for (let d = 1; d < 60; d++) { const j = [i - d, i + d].find(ok); if (j) { put(i, j); break; } }
    S.cold = { sec: 11, sift: [], br: [177, 51, -1, 1.8] }; S.ice = iceOf(S, 24, 106).filter(([x, y]) => !S.tail[y * W + x] && !S.man[y * W + x]); } };
  CG.aishan.cold = { prep(S) { CG.aishan.prep(S); S.cold = { sec: 11, sift: [[150, 46, 72], [230, 44, 72], [186, 52, 34], [292, 62, 58]], br: [81, 55, 1, 1.6] }; S.ice = iceOf(S, 24, 90, [[[50, 176], [50, 30], [108, 30], [108, 176]]], -40);
    S.water = maskOf(S.base, (x, y, r, g, b, l) => y > 98 && y < 118 && x > 30 && x < 146 && l > 138 && r > b + 50 && !(x > 54 && x < 98)); S.wall = maskOf(S.base, (x, y, r, g, b, l) => x > 210 && y > 68 && y < 120 && l > 150 && r > b + 24);
    S.stone = maskOf(S.base, (x, y, r, g, b, l) => y > 124 && !inP(CG.aishan.LEG, x, y) && ((l > 170 && r > b - 4) || (l > 112 && r > b + 28))); } };   // 雪地跟石板一起被照亮

  // 載一張圖：k 是上面 CG 的名字；f 是女主角（sex: 1 的那幾張男女主角各一張，檔名後面接 -f、-m）；cold 是冬天（有寫 cold 的那幾張換成雪景，檔名後面接 -w）
  // 寫了 sea: 1 的圖照 State.season() 接檔名：春 -s、夏 -u、秋天不接、冬 -w；S.sea 是 0～3，沒寫 sea 的圖只分冬天（3）和其他（2）
  const SEA = ['-s', '-u', '', '-w'];
  const load = async (k, f, cold) => {
    const im = new Image(), D = CG[k], sea = cold ? 3 : D.sea ? State.season() : 2, C = sea === 3 && D.cold;
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('讀不到 CG ' + k)); im.src = 'img/cg/' + k + (D.sex ? (f ? '-f' : '-m') : '') + (C || D.sea ? SEA[sea] : '') + '.png'; });
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    const S = { k, f: !!f, sea, base: g.getImageData(0, 0, W, H).data, cue: {}, stars: D.stars || [], out: g.createImageData(W, H), last: -1, shake: 0 };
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
// 用途：小人演的背景要跟 CG 的季節、時辰接得上。跟遊戲原本那一張用同一個畫法，只固定季節，人的站位不變
//  ・moyu_snow 墨羽在山腳守了一夜；ye_fall 艾山去橋頭葉家（秋天）；creek_lamp 秋水的船（右邊那盞燈原本沒點，Village141.lamp233 變成 1 以後亮起來）
//  ・yao_pool 雲頂瑤池：自己一張圖（2026-12-28 重畫），池面沒有波紋、映著六顆星，站在池邊的人有倒影
if (typeof document !== 'undefined') (() => {
  const H = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const same = (id, to) => { Stage140.MAP[to] = 1; if (Stage140.SPOT[id]) Stage140.SPOT[to] = Stage140.SPOT[id]; if (Village141.live[id]) Village141.live[to] = Village141.live[id]; };
  // 墨羽守夜的那一夜：跟平常同一間舊屋，固定畫成下過大雪（2026-12-28：art-08 的 moyuHut 自己會積雪，不再拿綠的圖改顏色）
  Village141.paint('moyu_snow', '山腳的舊屋', (g, R, day) => Village141.own('moyu_hut')(g, exRand('moyu_hut'), day, { season: 3, snow: true }));
  same('moyu_hut', 'moyu_snow');
  // 橋頭葉家的秋天：跟 ye_home 同一個畫法，季節固定是秋天（艾山第一次去就是秋天）
  Village141.paint('ye_fall', '橋頭葉家', (g, R, day) => Village141.own('ye_home')(g, exRand('ye_home'), day, Object.assign({}, Village141.look(2)))); same('ye_home', 'ye_fall');
  // 秋水的船：右邊那盞舊燈先不點（跟 creek_boat 同一個畫法，加 lampOff），點亮以後由 live 慢慢換成兩盞都亮的那一張，對岸的蘆葦也跟著照亮
  Village141.paint('creek_lamp', '桃溪上', (g, R, day, o) => Village141.art.creekBoat(g, exRand('creek_boat'), false, Object.assign({}, o, { lampOff: 1 })));
  same('creek_boat', 'creek_lamp');
  Village141.lamp233 = 0;
  let lit233 = null;   // 點亮的時間
  Village141.live.creek_lamp = { back(g, t) {
    if (!Village141.lamp233) { lit233 = null; return; }
    if (lit233 == null || t < lit233) lit233 = t;
    const u = Math.min(1, (t - lit233) / 1.4), { lamps, lampY } = Village141.art.creekLamps, x = lamps[1];
    g.save();
    try {
      g.globalAlpha = u * u * (3 - 2 * u); g.drawImage(Village141.bg('creek_boat@night'), 0, 0);
      Village141.art.boatLamp(g, x, lampY, true, false);
      g.fillStyle = '#ffc060'; for (const r of [7, 11, 15]) { g.globalAlpha = u * (0.07 + 0.02 * Math.sin(t * 4 + r)); for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); g.fillRect(x - w, lampY + 5 + dy, w * 2 + 1, 1); } }
      for (let k = 0; k < 6; k++) { g.globalAlpha = u * 0.4; g.fillStyle = k % 2 ? '#ffc870' : '#fff0b0'; g.fillRect(Math.round(x - 2 + Math.sin(t * 2 + k) * 2), 169 + k * 2, 4, 1); }
    } finally { g.restore(); }
  } };
  // 雲頂瑤池（2026-12-28 重畫，不再拿祕境那張改顏色）：人間最高、離天最近的地方，山頭都在雲海底下。
  //   左邊是白玉平台，池邊斜斜往左下走，右下是很深的水，一道波紋都沒有。天上的北斗和池裡的倒影都只有六顆：
  //   勺柄最後那一顆（瑤光自己）是空的，位置就在池邊前面。池邊那條線 yaoEdge(x)，人站在線的左上邊
  const YAO = [[196, 143], [213, 148], [231, 151], [239, 165], [267, 161], [262, 147]], yaoEdge = (x) => (x >= 182 ? 127 : 127 + (182 - x) * 0.4775), yaoLip = (x) => 4 + (yaoEdge(x) - 127) * 0.055;
  const yaoStar = (g, x, y, a, big) => { const p = (dx, dy, c, k) => { g.globalAlpha = a * k; g.fillStyle = c; g.fillRect(x + dx, y + dy, 1, 1); }; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { p(dx, dy, '#c8d6ff', 0.9); p(dx * 2, dy * 2, '#8c9cf0', 0.55); if (big) p(dx * 3, dy * 3, '#7484e0', 0.35); } for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) p(dx, dy, '#7c8ce4', 0.42); p(0, 0, '#ffffff', 1); g.globalAlpha = 1; };
  // 夜空：銀河、月亮、北斗（少了一顆）、雲底下露出來的山頭、雲海
  const yaoSky = (g, R, P) => {
    P.ditherGrad(g, 0, 116, ['#0c0824', '#18113c', '#291e56', '#433474', '#6a5296']);
    P.milkyWay(g, R, -20, 96, 190, -14, 26, '#6a58b4', '#d8ccff');
    for (let i = 0; i < 150; i++) { const x = Math.floor(R() * 320), y = Math.floor(R() * 86), k = R(), near = YAO.some(([a, b]) => Math.hypot(a - x, 210 - b * 1.2 - y) < 9); g.globalAlpha = near ? 0.35 : 0.4 + k * 0.6; g.fillStyle = k > 0.8 ? '#ffeec8' : k > 0.5 ? '#f4eeff' : '#a89cdc'; g.fillRect(x, y, 1, 1); if (k > 0.95 && !near) { g.globalAlpha = 0.4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1;
    P.moon(g, 298, 28, 12, '#fff8ec', '#ffe4f8', '#3c2a6c');
    for (const [x, y] of YAO) { const yy = Math.round(210 - y * 1.2); P.ditherGlow(g, x, yy, 8, '#a8b4ff', 0.34); yaoStar(g, x, yy, 1, 1); }
    P.peaks(g, R, 112, 17, '#3a2c66', { lit: '#6a58a0', dark: '#20163e', mist: '#c8b8e4', mistH: 9, mistA: 0.5, count: 7 });
    P.cloudSea(g, R, 108, 21, '#cfc3ea', '#9385bd', '#5b4d8c');
  };
  // 白玉平台：一塊一塊磨平的白玉，映著一點月光。縫往亭子的方向收（跟池邊那條線同一個方向）
  const yaoFloor = (g, P) => {
    const N = P.vnoise, J = P.rampOf('#b0a7cf'), E = P.rampOf('#c9c1e2'), F = P.rampOf('#7d76a4');
    for (let y = 116; y < 180; y++) for (let x = 0; x < 320; x++) {
      const e = yaoEdge(x), f = yaoLip(x); if (y >= e + f) continue; let c;
      const k = (y - 104) / 76, wx = (x - 230) / k, z = 1 / k;
      if (y >= e) { const v = (y - e) / f, j = Math.abs(((x >= 182 ? wx : z * 60) / 17 + 90) % 1 - 0.5) > 0.5 - 0.07; c = v < 0.22 ? E[3] : v > 0.8 ? F[0] : j ? F[1] : P.pick(F, 0.62 - v * 0.3 + (N(x * 0.3, y * 0.6, 4) - 0.5) * 0.3, x, y); }
      else if (wx > -174 && y >= 123) {   // 池邊的收邊石
        const d = x >= 182 ? (127 - y) / 4 : (-159 - wx) / 15, w = x >= 182 ? wx / 34 : z * 1.9, j = (w + 60) % 1 < (x >= 182 ? 0.05 : 0.07 * z * 0.4);
        c = y >= e - 1 ? '#f8f4ff' : j ? E[1] : d > 0.36 && d < 0.5 ? E[2] : P.pick(E, 0.72 + (N(x * 0.12, y * 0.3, 7) - 0.5) * 0.3 - d * 0.14, x, y);
      } else {
        const row = Math.floor(z / 0.4), fz = z / 0.4 - row, u = (wx + 3559) / 40 + (row & 1) * 0.5, b = Math.floor(u), fx = u - b, need = Math.max(1, Math.abs(x - 230) / (y - 104)), dx = fx * 40 * k / need, dz = fz * 0.4 * k * k * 76;   // dx、dz：離兩條縫幾格
        let t = 0.6 + (H(b, row, 5) - 0.5) * 0.24 + (N(wx * 0.03 + z, z * 3, 8) - 0.5) * 0.3 - Math.max(0, y - 150) * 0.005; const s = (fx * 0.9 + fz * 0.6 + H(b, row, 9)) % 1; if (s > 0.4 && s < 0.6) t += 0.13;   // 磨亮的地方反光
        if (y < 121) t += 0.1; else if (dx < 1 || dz < 1) t = 0.2; else if (dx < 2 || dz > 0.4 * k * k * 76 - 1) t += 0.18; c = P.pick(J, t, x, y);
      }
      g.fillStyle = c; g.fillRect(x, y, 1, 1);
    }
  };
  // 左邊的蟠桃樹：種在青瓷大缸裡，花瓣落在石板上
  const yaoPeach = (g, P) => {
    const V = P.rampOf('#5f8f96'), px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    g.fillStyle = 'rgba(28,18,60,0.4)'; for (let j = -4; j <= 4; j++) { const w = Math.round(30 * Math.sqrt(1 - j * j / 20)); g.fillRect(26 - w, 155 + j, w * 2, 1); }   // 影子
    for (let q = -15; q <= 15; q++) for (let j = -2; j <= 2; j++) if ((q / 15.5) ** 2 + (j / 2.6) ** 2 < 1) px(16 + q, 139 + j, j < 0 ? '#1c1226' : '#33223a');   // 缸裡的土
    P.bough(g, 16, 141, 92, '#5c2e4c', { seed: 4, leaf: ['#3a2148', '#653a64', '#965a86', '#c684aa', '#e8bcd2'], depth: 4, size: 14, w: 7, spread: 1.05 });
    for (let y = 139; y < 157; y++) for (let q = -18; q <= 18; q++) {
      const v = (y - 139) / 18, w = v < 0.17 ? 18 : 16.6 - Math.pow(v, 2.2) * 6.4 + (v > 0.9 ? 1.6 : 0); if (Math.abs(q) > w) continue; if (y < 141 && Math.abs(q) < 15 - (y - 139) * 5) continue;
      let t = 0.6 - q / w * 0.4 + (v < 0.17 ? 0.22 : 0) - v * 0.12 + (P.vnoise(q * 0.3, y * 0.4, 6) - 0.5) * 0.2; if (v >= 0.17 && v < 0.24) t = 0.06; else if (v > 0.9) t -= 0.16;
      const u = Math.asin(q / w) * 3.1 + 9.4, a = u % 1.9 - 0.95, b = (v - 0.56) * 4.4, r = Math.hypot(a, b); if (v > 0.28 && v < 0.86 && (Math.abs(r - 0.62) < 0.13 || r < 0.2)) t += 0.34;   // 缸身上一朵一朵的捲雲
      px(16 + q, y, P.pick(V, t, q + 40, y));
    }
    for (let i = 0; i < 44; i++) { const a = H(i, 1, 3), x = Math.round(-4 + a * 116 * (0.4 + H(i, 3, 3) * 0.6)), y = Math.round(124 + H(i, 2, 3) * 52); if (y >= yaoEdge(x) - 3 || (Math.abs(x - 16) < 19 && y < 158)) continue; px(x, y, i % 3 ? '#e0a0c0' : '#f6d0e2'); if (i & 1) px(x + 1, y, '#a8689a'); }
  };
  // 池水：很深、沒有波紋。靠邊看得到水底下的石階，一級一級暗下去
  const yaoWater = (g, P) => {
    const N = P.vnoise, W = ['#05041a', '#090826', '#100e34', '#191646', '#26215c', '#372f76'], im = g.getImageData(0, 0, 320, 180).data;
    for (let x = 68; x < 320; x++) {
      const w0 = Math.ceil(yaoEdge(x) + yaoLip(x)), side = Math.max(0, Math.min(1, (214 - x) / 34));
      for (let y = Math.max(0, w0); y < 180; y++) {
        const d = y - w0, k = (y - 104) / 76, s = d / (0.35 + k * 0.65); let c = P.pick(W, 0.74 - (y - 131) / 49 * 0.62 + (N(x * 0.014, y * 0.05, 4) - 0.5) * 0.3, x, y);
        const st = s < 8 ? 0 : s < 20 ? 0.44 : s < 25 ? 0.26 : s < 38 ? 0.24 : s < 43 ? 0.13 : s < 58 ? 0.11 : 0; if (st && side) c = P.mix(c, s < 9.4 || (s > 25 && s < 26.2) || (s > 43 && s < 44) ? '#8c88d4' : '#524e9c', st * side * (0.8 + (N(x * 0.1, y * 0.2, 6) - 0.5) * 0.6));   // 水裡的石階
        if (x >= 176) { const sy = Math.round(121 - (y - 121) * 1.45), q = 0.62 * Math.pow(Math.max(0, 1 - d / 27), 1.1), i = (sy * 320 + x) * 4; if (q > 0 && sy > 0) c = P.mix(c, P.mix('rgb'.length ? '#' + [im[i], im[i + 1], im[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('') : c, '#1c1850', 0.42), q); }   // 亭子和雲的倒影，往下就沉到黑裡
        if (d < 1) c = '#131034'; else if (d < yaoLip(x)) c = P.mix(c, d < 2 ? '#544e82' : '#6a639a', 0.42);
        g.fillStyle = c; g.fillRect(x, y, 1, 1);
      }
    }
  };
  // 池角的仙蓮：貼著水面的葉子、合著的白蓮，發一點微光
  const yaoLotus = (g, P, x, y, s, open) => {
    const r = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
    r(-s - 2, 1, s * 2 + 4, 1, '#1e5a5e'); r(-s - 1, 0, s * 2 + 2, 1, '#2f7f78'); r(-s, 0, s, 1, '#4ea692'); r(-s - 1, 2, s * 2 + 2, 1, '#0c2a3a'); r(s, 0, 1, 1, '#0c1030');
    if (!open) return; P.ditherGlow(g, x, y - 3, 9, '#ffb8e4', 0.34); r(-3, -2, 7, 2, '#e4a8d8'); r(-4, -3, 2, 2, '#f4cdea'); r(3, -3, 2, 2, '#c888c4'); r(-2, -5, 5, 4, '#fbe6f8'); r(1, -4, 2, 3, '#e0b0e0'); r(0, -6, 1, 2, '#ffffff'); r(0, -2, 1, 1, '#ffe9a0');
  };
  Village141.art.yao = { stars: YAO, star: yaoStar, lotus: yaoLotus };   // 祕境的 w3 是同一個地方，用同一組星星和仙蓮
  Village141.paint('yao_pool', '雲頂瑤池', (g) => {
    const P = window.BG43, R = exRand('yao_pool');
    yaoSky(g, R, P); yaoFloor(g, P);
    P.railing(g, 0, 117, 186, 117, '#e6dff6', { gap: 17, h: 11 }); P.railing(g, 268, 117, 322, 117, '#e6dff6', { gap: 17, h: 11 });
    P.pavilion(g, 228, 119, '#ece8f4', '#6476aa');
    yaoPeach(g, P);
    yaoWater(g, P);
    for (const [x, y] of YAO) { P.ditherGlow(g, x, y, 7, '#7c8cff', 0.3); yaoStar(g, x, y, 0.9); }
    yaoLotus(g, P, 300, 139, 4, 1); yaoLotus(g, P, 312, 142, 3, 0); yaoLotus(g, P, 288, 143, 3, 0); yaoLotus(g, P, 308, 172, 6, 1); yaoLotus(g, P, 292, 176, 4, 0);
  });
  // 會動的：六顆星輕輕地閃（水面不動）；站在池邊、跪在池邊的人，倒影清清楚楚映在水裡
  let yaoMir = null;
  Village141.live.yao_pool = {
    back(g, t) {
      YAO.forEach(([x, y], i) => yaoStar(g, x, y, 0.45 + 0.45 * Math.sin(t * 1.4 + i * 1.9), 1));
      for (const e of Stage140.S.ents) {
        const x = Math.round(e.x), d = yaoEdge(x) - e.y; if (e.gone || !e.look || d < 0 || d > 15) continue;
        if (!yaoMir) { yaoMir = document.createElement('canvas'); yaoMir.width = 40; yaoMir.height = 40; } const q = yaoMir.getContext('2d'), k = Object.create(e); k.x = 20; k.y = 34;
        q.clearRect(0, 0, 40, 40); q.save(); try { Sim.drawEntity(q, k, 1380); q.globalAlpha = 0.4; q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#231d5e'; q.fillRect(0, 0, 40, 40); } finally { q.restore(); }
        const y0 = Math.round(e.y + yaoLip(x) * 2); g.save(); try { g.beginPath(); for (let i = -14; i < 14; i++) g.rect(x + i, Math.ceil(yaoEdge(x + i) + yaoLip(x + i)) + 1, 1, 40); g.clip(); g.globalAlpha = 0.62; g.translate(x - 20, y0 + 34); g.scale(1, -1); g.drawImage(yaoMir, 0, 0); } finally { g.restore(); }
      }
    },
  };
  Stage140.MAP.yao_pool = 1;
})();

// ===== [v235kit] 背景共用畫法補充：木棧道、水面倒影、烏篷船、瓦房、攤棚、枯樹、積雪 =====
// 用途：作者 2026-12-28「目前的繪製品質仍然有高有低。把整體品質統一，調整成更諧和」。這些畫法加在 art-04 的 BG43 裡，art-04、art-07、art-08 的地圖畫的時候叫用
//  ・木頭、瓦、白牆都不是單色方塊：每一片板子、每一壟瓦深淺不同，有接縫、木紋、水漬；光一律從左上來
//  ・水邊的東西用 onWater 畫，倒影是把真的畫好的東西倒過來晃一晃，不另外畫一塊深色
//  ・冬天的版本由各張圖的畫法自己帶 snow，屋頂、船篷、地面各自積雪，不再整張圖漂白
//  ・2026-12-29 補摘星台、流霞仙島：渾天儀（armil、armilSet、armilTurn）、刻星圖的圓台和欄杆（starTerrace、arcRail、starPlinth、slopeRail）、浮雕御道（royalRamp）、星燈（lampStar、starCage）、沙灘和大貝殼（beach、giantShell、seaGift、driftwood）、碎石板小徑（crazyPath）、仙芝（lingzhi）、缸裡的蟠桃（vatPeach）、白玉石板（jadeSlab）
//  ・2026-12-29 補水晶石窟、瓊花苑、百工蜂巢、素影林：照在石頭上的色光（tintLight）、水晶柱和遠處的水晶叢（prism、crystalTuft）、石窟的地面和水窪（caveFloor、puddle）、有厚度的銅蜂巢、滴下來的蜜、蜜罐、澆花壺（honeyComb、honeyDrip、honeyPot、wateringCan）、葉團、樹皮、瓊花樹（leafClumps、barkLimb、bloomTree、qiong）、白鶴（crane）、裂了的花盆（crackPot）
(function () {
  if (typeof document === 'undefined' || !window.BG43) return;
  const P = window.BG43, R0 = Math.round, H = P.hash, N = P.vnoise, sh = P.shade, cl = P.clamp;
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const ramp = (c, k = 1) => [sh(c, -0.52 * k), sh(c, -0.32 * k), sh(c, -0.15 * k), c, sh(c, 0.14 * k), sh(c, 0.32 * k)];
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];   // 4×4 有序網點
  const pick = (pal, t, x, y) => pal[cl(Math.floor(t * pal.length + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8), 0, pal.length - 1)];
  const SNOW = { day: ['#8fa3c0', '#b3c4da', '#d2deec', '#e8eff7', '#f8fbff'], night: ['#34425f', '#4a5b7c', '#657a9c', '#8399b8', '#a6bad4'] };
  P.snowPal = (day) => (day ? SNOW.day : SNOW.night);

  // ---------- 木棧道 ----------
  // 板子從遠處的消失點往人這邊散開，一片一片深淺不同，有接頭、釘子、木紋；y0 是靠水那一邊。o.snow 給積雪的五個顏色
  P.deck = (g, y0, c, o = {}) => {
    const { y1 = 180, x0 = 0, x1 = 320, vx = 160, hz = y0 - 74, bw = 17, seed = 3, tone, snow, lip = true, inside } = o, pal = ramp(c);
    for (let y = y0; y < y1; y++) {
      const k = (y - hz) / (180 - hz), z0 = 2.6 / k;
      for (let x = x0; x < x1; x++) {
        if (inside && !inside(x, y)) continue;
        const wx = (x - vx) / k + 4000, b = Math.floor(wx / bw), fx = (wx - b * bw) * k, w = bw * k, q = H(b, 1, seed);
        const z = z0 + q * 2.3, piece = Math.floor(z), dz = (z - piece) / (2.6 / (k * k * (180 - hz)));   // dz：離接頭幾格
        let t = 0.5 + (H(b, piece, seed + 2) - 0.5) * 0.3 + (N(wx * 0.75, z * 2.2, seed + 4) - 0.5) * 0.34 + (N(x * 0.02, y * 0.05, seed + 6) - 0.5) * 0.2;
        if (fx < 1) t = 0.02; else if (fx < 2) t += 0.16; else if (fx > w - 1.3) t -= 0.14;
        if (dz < 1) t = 0.06; else if (dz < 2) t += 0.12;
        const nail = dz > 2.2 && dz < 3.3 && (Math.abs(fx - w * 0.24) < 0.6 || Math.abs(fx - w * 0.76) < 0.6); if (nail) t = 0.12;
        if (H(b, piece, seed + 7) > 0.8) { const kx = w * 0.55, d = Math.hypot((fx - kx), (z - piece - 0.55) * 26); if (d < 1.2) t = 0.14; else if (d < 2.6) t -= 0.1; }   // 樹節
        if (tone) t += tone(x, y);
        let col = pick(pal, t, x, y);
        if (snow) { const s = N(x * 0.035, y * 0.11, seed + 11) * 0.62 + N(x * 0.12, y * 0.3, seed + 12) * 0.3 + (y < y0 + 8 ? (8 - (y - y0)) * 0.03 : 0); if (s > 0.36 && fx >= 1.4) col = pick(snow, cl((s - 0.36) * 2.6 + 0.3, 0, 0.99), x, y); }
        dot(g, x, y, col);
      }
    }
    if (lip) {   // 靠水的一根粗木，上面受光，靠人這一面比較暗
      const lp = ramp(sh(c, -0.06));
      for (let x = x0; x < x1; x++) {
        const n = N(x * 0.16, 2, seed + 9), joint = (x + seed * 13) % 74 === 0;
        dot(g, x, y0, joint ? lp[0] : n > 0.7 ? lp[4] : lp[5]); dot(g, x, y0 + 1, joint ? lp[0] : n > 0.35 ? lp[4] : lp[3]); dot(g, x, y0 + 2, joint ? lp[0] : n > 0.6 ? lp[2] : lp[1]); dot(g, x, y0 + 3, lp[0]);
        g.fillStyle = 'rgba(10,8,14,0.26)'; g.fillRect(x, y0 + 4, 1, 1);
        if (snow && n > 0.18) { dot(g, x, y0 - 1, n > 0.6 ? snow[4] : snow[3]); dot(g, x, y0, snow[4]); if (n > 0.45) dot(g, x, y0 + 1, snow[2]); }
      }
      for (let x = x0 + 9 + (seed * 13) % 74; x < x1; x += 74) for (const d of [-16, -2]) if (x + d > x0) { rr(g, x + d, y0 + 1, 2, 1, lp[0]); dot(g, x + d, y0 + 1, '#c8b890'); }
    }
  };

  // ---------- 水 ----------
  // 水面：近岸深、遠處淡，一段一段橫的水紋（近的長、遠的短）；lit 有值就是日頭或月亮在水上拖出來的碎光 { x, c, w }
  P.lake = (g, R, y0, y1, far, near, o = {}) => {
    const { mid = P.mix(far, near, 0.5), lit, seed = 5, n = 1 } = o, h = y1 - y0;
    P.ditherGrad(g, y0, y1, [far, mid, near, sh(near, -0.14)]);
    for (let y = y0 + 1; y < y1; y++) {
      const d = (y - y0) / h, cnt = R0((9 - d * 3) * n), len = 2 + d * 13;
      for (let i = 0; i < cnt; i++) {
        const x = H(i, y, seed) * 344 - 12, w = Math.max(1, len * (0.35 + H(i, y, seed + 1) * 0.9)), up = H(i, y, seed + 2) < 0.52;
        const base = P.mix(far, near, d); rr(g, x, y, w, 1, sh(base, up ? 0.12 + 0.1 * d : -0.16)); if (up && w > 5) rr(g, x + w * 0.3, y, w * 0.4, 1, sh(base, 0.26));
      }
    }
    if (lit && !P.wet) for (let y = y0; y < y1; y++) {
      const d = (y - y0) / h, sp = (lit.w || 7) * (0.7 + d * 1.5), cnt = 2 + R0(d * 2);
      for (let i = 0; i < cnt; i++) { const x = lit.x + (H(i, y, seed + 31) + H(i, y, seed + 32) - 1) * sp, w = 1 + H(i, y, seed + 33) * (2 + d * 6); g.save(); g.globalAlpha = 0.34 + 0.4 * H(i, y, seed + 34) * (1 - d * 0.5); rr(g, x - w / 2, y, w, 1, lit.c); g.restore(); }
    }
  };
  // 把水線上面已經畫好的景倒映到水裡：h 倒影多高、a 近岸多清楚、tint 水色、ta 混多少水色
  P.flip = (g, y0, h, o = {}) => {
    const { a = 0.7, amp = 1.4, tint = '#3c6482', ta = 0.35, x0 = 0, x1 = 320, step = 1, seed = 2 } = o, T = P.hex(tint);
    const im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d);
    for (let k = 0; k < h && y0 + k < 180; k++) {
      const sy = y0 - 1 - Math.floor(k * step); if (sy < 0) break;
      const f = k / h, fade = a * Math.pow(1 - f, 0.8), off = R0(Math.sin(k * 1.15 + seed) * amp * (0.3 + f) + Math.sin(k * 0.43 + seed * 2) * amp * 0.6 * f);
      for (let x = x0; x < x1; x++) {
        if (H(x >> 2, k, seed + 3) < f * 0.42) continue;   // 越往下水紋切得越碎
        const sx = cl(x + off, 0, 319), i = (sy * 320 + sx) * 4, j = ((y0 + k) * 320 + x) * 4;
        for (let c = 0; c < 3; c++) d[j + c] = d[j + c] * (1 - fade) + (s[i + c] * (1 - ta) + T[c] * ta) * fade;
      }
    }
    g.putImageData(im, 0, 0);
  };
  // 浮在水上的東西連倒影一起畫：draw(紙) 畫在透明的紙上，水線以下是倒過來晃一晃的那一份
  P.onWater = (g, y, draw, o = {}) => {
    const { h = 20, a = 0.62, amp = 1.3, tint = '#22384e', ta = 0.42, seed = 1 } = o, T = P.hex(tint);
    const c = PX.canvas(320, 180), q = c.getContext('2d'); draw(q);
    const s = q.getImageData(0, 0, 320, 180).data, im = g.getImageData(0, 0, 320, 180), d = im.data;
    for (let k = 0; k < h && y + k < 180; k++) {
      const sy = y - 1 - k; if (sy < 0) break;
      const f = k / h, fade = a * (1 - f * 0.8), off = R0(Math.sin(k * 1.3 + seed) * amp * (0.35 + f));
      for (let x = 0; x < 320; x++) {
        const sx = x + off; if (sx < 0 || sx > 319) continue;
        const i = (sy * 320 + sx) * 4; if (s[i + 3] < 120 || H(x >> 2, k, seed + 5) < f * 0.5) continue;
        const j = ((y + k) * 320 + x) * 4; for (let m = 0; m < 3; m++) d[j + m] = d[j + m] * (1 - fade) + (s[i + m] * (1 - ta) + T[m] * ta) * fade;
      }
    }
    g.putImageData(im, 0, 0); g.drawImage(c, 0, 0);
  };
  // 水裡的木樁（上面的東西畫完再叫）：每根有水線、苔、倒影
  P.pile = (g, x, y0, y1, w, c, o = {}) => {
    const pal = ramp(c);
    for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const wet = y > y1 - 6; dot(g, x + i, y, pick(pal, (i === 0 ? 0.78 : i < w * 0.6 ? 0.5 : 0.16) + (N(i, y * 0.5, x) - 0.5) * 0.3 - (wet ? 0.22 : 0), x + i, y)); }
    if (o.moss) for (let i = 0; i < w; i++) if (H(x + i, 3, 1) > 0.35) rr(g, x + i, y1 - 5 - R0(H(x + i, 4, 1) * 2), 1, 2, o.moss);
    if (o.foam) { rr(g, x - 2, y1, w + 4, 1, o.foam); rr(g, x - 1, y1 + 2, w + 1, 1, o.foam); }
  };

  // ---------- 烏篷船（側面）：x 船中、y 吃水線、w 船長、dir 1 船頭朝右 ----------
  P.sampan = (g, x, y, w, o = {}) => {
    const { c = '#7a5634', mat = '#5a4c34', dir = 1, snow, lit, seed = 1, cover = true, pole = true, hull = 0.12 } = o, hw = Math.round(w / 2), hh = R0(w * hull) + 2, pal = ramp(c), mp = ramp(mat);
    const top = (u) => y - hh - Math.pow(Math.abs(u), 2.6) * hh * (u * dir > 0 ? 1.15 : 0.85), bot = (u) => y + 1 - Math.pow(Math.abs(u), 3) * hh * 1.25;
    // 對面那一側的船舷和船艙裡面
    for (let dx = -hw + 4; dx <= hw - 4; dx++) { const u = dx / hw, t = R0(top(u)); rr(g, x + dx, t - 2, 1, 3, pal[0]); dot(g, x + dx, t - 3, pal[H(dx, 1, seed) > 0.4 ? 3 : 2]); }
    if (cover) {   // 竹篾編的篷：三節套在一起，兩頭開口
      const cw = R0(w * 0.46), ch = R0(w * 0.17) + 3, cx = x - dir * R0(w * 0.05), base = y - hh + 1;
      for (let dx = -(cw >> 1); dx <= cw >> 1; dx++) {
        const u = dx / (cw / 2), sec = Math.min(2, Math.floor((u + 1) * 1.5)), fs = (u + 1) * 1.5 - sec, k = Math.pow(1 - Math.pow(Math.abs(u), 5), 0.5), lift = sec === 1 ? 1 : 0, t = R0(base - ch * k - lift);
        for (let yy = t; yy < base; yy++) {
          const v = (yy - t) / ch, weave = ((dx + yy * 2) & 3) === 0 ? 0.13 : ((dx - yy + 400) & 3) === 0 ? -0.1 : 0;
          let q = 0.7 - v * 0.52 + weave - u * 0.05 + (H(dx, yy, seed) - 0.5) * 0.12; if (yy === t) q = 0.92; if (fs < 0.05 || fs > 0.96) q -= 0.3; else if (fs < 0.12) q += 0.16;
          dot(g, x - x + cx + dx, yy, pick(mp, q, cx + dx, yy));
        }
        if (snow && k > 0.25) { const n = 2 + R0(N(dx * 0.2, 1, seed) * 2.4); for (let i = -1; i < n; i++) dot(g, cx + dx, t + i, i < 0 ? snow[4] : i < n - 1 ? snow[3] : snow[1]); }
      }
      // 朝船頭的開口：黑的（夜裡點燈就是暖的）
      const ox = cx + dir * (cw >> 1); for (let i = 0; i < 3; i++) { const hgt = R0(ch * [0.42, 0.62, 0.78][i]); rr(g, ox - dir * i, base - hgt, 1, hgt, lit ? ['#ffd890', '#f0a850', '#a86030'][i] : [mp[1], '#1c1612', '#120e0c'][i]); }
    }
    // 船身：木板順著船舷彎，兩頭翹
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / hw, t = R0(top(u)), b = R0(bot(u));
      for (let yy = t; yy <= Math.max(t + 1, b); yy++) {
        const v = (yy - t) / Math.max(1, b - t); let q = 0.66 - v * 0.42 - u * 0.06 + (N(dx * 0.22, yy * 0.9, seed) - 0.5) * 0.3;
        if (yy === t) q = 0.96; else if (yy === t + 1) q = 0.7; else if (Math.abs(v - 0.42) < 0.09 || Math.abs(v - 0.74) < 0.07) q = 0.12; if (yy >= y - 1) q -= 0.22;
        if ((dx + 200) % 17 === 0 && v > 0.12) q -= 0.16;
        dot(g, x + dx, yy, pick(pal, q, x + dx, yy));
      }
      if (snow && Math.abs(u) > 0.5 && N(dx * 0.3, 7, seed) > 0.3) dot(g, x + dx, t - 1, snow[4]);
    }
    for (const s of [-1, 1]) { const ex = x + s * hw, ey = R0(top(1)); rr(g, ex - (s > 0 ? 1 : 0), ey - 2, 2, 3, pal[s * dir > 0 ? 4 : 3]); }
    if (pole) {   // 船尾的櫓、靠在篷上的竹篙
      const sx = x - dir * (hw - 8), sy = R0(top(0.8)); P.limb(g, [[sx + dir * 5, sy - 9], [sx - dir * 1, sy - 1], [sx - dir * 10, y + 3]], 1, 2, sh(c, 0.12));
      P.limb(g, [[x + dir * (hw - 12), y - hh - 1], [x - dir * R0(w * 0.18), y - hh - R0(w * 0.2) - 6]], 1, 1, '#9a8850');
    }
  };

  // ---------- 房子 ----------
  // 瓦屋面（正面看）：x0～x1 是簷口兩端、yr 屋脊、ye 簷口；一壟一壟的瓦，簷口有瓦當和滴水
  P.tiles = (g, x0, x1, yr, ye, c, o = {}) => {
    const { inset = 6, curl = 2, snow, seed = 1, pitch = 4, ridge = true, dir = 0, moss } = o, pal = ramp(c, 1.15), W = x1 - x0;
    for (let y = yr; y <= ye; y++) {
      const t = (y - yr) / Math.max(1, ye - yr), k = Math.pow(1 - t, 1.25), xa = x0 + inset * k * (dir > 0 ? 0 : 1), xb = x1 - inset * k * (dir < 0 ? 0 : 1);
      for (let x = Math.ceil(xa); x < xb; x++) {
        if (x < 0 || x > 319) continue;
        const wx = (x - xa) / (xb - xa) * W, b = Math.floor(wx / pitch), f = (wx - b * pitch) / pitch, row = Math.floor((ye - y) / 3), course = (ye - y) % 3;
        let q = f < 0.25 ? 0.74 : f < 0.5 ? 0.56 : f < 0.75 ? 0.3 : 0.12; if (course === 0) q -= 0.13; else if (course === 2) q += 0.04;
        q += (H(b, row, seed) - 0.5) * 0.2 + (N(x * 0.06, y * 0.12, seed) - 0.5) * 0.26 - (wx / W - 0.4) * 0.12;
        let col = pick(pal, q, x, y); if (moss && f > 0.5 && N(x * 0.09, y * 0.2, seed + 3) > 0.68) col = moss;
        if (y === ye) col = f < 0.5 ? pal[4] : pal[0];
        if (snow) { const n = N(x * 0.07, 3, seed + 5), lim = 0.62 + n * 0.5; if (t < lim - 0.12 || (t < lim && f < 0.5)) col = pick(snow, 0.86 - t * 0.3 + (f < 0.5 ? 0.08 : -0.12) + (n - 0.5) * 0.2, x, y); else if (y >= ye - 1 && N(x * 0.2, 5, seed) > 0.4) col = snow[y === ye ? 2 : 4]; }
        dot(g, x, y, col);
      }
    }
    for (let x = Math.ceil(x0); x < x1; x++) { const f = ((x - x0) % pitch) / pitch; if (f >= 0.5) dot(g, x, ye + 1, f < 0.75 ? pal[3] : pal[1]); }   // 滴水
    if (ridge) {
      const a = R0(x0 + inset * (dir > 0 ? 0 : 1)) - 1, b = R0(x1 - inset * (dir < 0 ? 0 : 1)) + 1;
      rr(g, a, yr - 1, b - a, 2, pal[1]); rr(g, a, yr - 2, b - a, 1, snow ? snow[4] : pal[5]); rr(g, a, yr, b - a, 1, pal[0]);
      if (snow) rr(g, a + 1, yr - 3, b - a - 2, 1, snow[4]);
      for (const [s, e] of [[-1, a], [1, b - 1]]) for (let i = 0; i < curl + 2; i++) { const q = i / (curl + 1); rr(g, e + s * i, yr - 2 - R0(q * q * curl), 1, 2, i > curl ? pal[5] : pal[2]); if (snow) dot(g, e + s * i, yr - 3 - R0(q * q * curl), snow[4]); }
    }
  };
  // 白灰牆：大片的斑駁、牆腳返潮、簷下的影子；brick 給顏色就露幾塊磚
  P.plaster = (g, x0, y0, x1, y1, c, o = {}) => {
    const { seed = 1, eave = 4, damp = 6, dampC = '#7c8674', brick, inside } = o, pal = [sh(c, -0.34), sh(c, -0.2), sh(c, -0.1), c, sh(c, 0.12), sh(c, 0.24)], bp = brick ? ramp(brick) : null;
    const wetP = new Map(pal.map((v) => [v, Array.from({ length: 9 }, (_, k) => P.mix(v, dampC, 0.28 + 0.3 * k / 8))]));   // 返潮的顏色先調好，不用一格算一次
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      if (inside && !inside(x, y)) continue;
      const u = (x - x0) / Math.max(1, x1 - x0); let q = 0.72 - u * 0.12 + (N(x * 0.06, y * 0.08, seed) - 0.5) * 0.36 + (N(x * 0.3, y * 0.05, seed + 1) - 0.5) * 0.18;
      if (y < y0 + eave) q -= 0.42 * (1 - (y - y0) / eave) + 0.08; if (x === x0) q += 0.2; if (x >= x1 - 1) q -= 0.3;
      let col = pick(pal, q, x, y); const up = y1 - y, wet = damp * (0.5 + N(x * 0.16, 1, seed + 2));
      if (up < wet) col = wetP.get(col)[R0(8 * (1 - up / wet))];
      if (bp && N(x * 0.09, y * 0.12, seed + 7) > 0.69 && y > y0 + eave) { const row = (y - y0) >> 2, bx = (x + (row & 1) * 4) & 7; col = (y - y0) % 4 === 0 || bx === 0 ? bp[1] : bp[3 + (H(row, (x + (row & 1) * 4) >> 3, seed) > 0.5 ? 1 : 0)]; }
      dot(g, x, y, col);
    }
  };
  // 木板牆（直的一片一片）；horiz: 1 是橫釘的板子
  P.planks = (g, x0, y0, x1, y1, c, o = {}) => {
    const { bw = 6, seed = 1, eave = 3, horiz, inside, tone } = o, pal = ramp(c);
    for (let y = Math.max(0, y0); y < Math.min(180, y1); y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      if (inside && !inside(x, y)) continue;
      const a = horiz ? y - y0 : x - x0, l = horiz ? x : y, b = Math.floor(a / bw), f = a - b * bw;
      let q = 0.5 + (H(b, 1, seed) - 0.5) * 0.36 + (N(a * 0.8, l * 0.07, seed) - 0.5) * 0.4; if (f === 0) q = 0.03; else if (f === 1) q += 0.16; else if (f === bw - 1) q -= 0.12;
      if (y < y0 + eave) q -= 0.36; if (tone) q += tone(x, y); if (H(b, l >> 4, seed + 4) > 0.86 && Math.abs((l & 15) - 7) < 2 && Math.abs(f - bw / 2) < 1.2) q -= 0.3;
      dot(g, x, y, pick(pal, q, x, y));
    }
  };
  // 格子窗：k 'grid' 方格、'ice' 冰裂紋、'bar' 直櫺；paper 窗紙的顏色，lit 是裡面點了燈
  P.lattice = (g, x, y, w, h, o = {}) => {
    const { c = '#5a3a24', paper = '#d8cba6', lit, k = 'grid' } = o, hi = sh(c, 0.25), lo = sh(c, -0.4), pp = lit ? '#ffd488' : paper;
    rr(g, x - 1, y - 1, w + 2, h + 2, lo); rr(g, x - 1, y - 1, w + 2, 1, hi); rr(g, x - 1, y - 1, 1, h + 2, c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = lit ? Math.hypot((i - w / 2) / w, (j - h * 0.6) / h) : 0; dot(g, x + i, y + j, lit ? (d < 0.24 ? '#fff0b8' : d < 0.45 ? pp : '#e09a48') : j === 0 ? sh(pp, -0.3) : H(x + i, y + j, 2) > 0.85 ? sh(pp, -0.1) : pp); }
    g.fillStyle = lit ? sh(c, -0.1) : c;
    if (k === 'bar') for (let i = 1; i < w; i += 2) g.fillRect(x + i, y, 1, h);
    else if (k === 'ice') { for (let i = 0; i < Math.max(w, h) * 2; i += 5) { BGX.line(g, x + Math.max(0, i - h), y + Math.min(h - 1, i), x + Math.min(w - 1, i), y + Math.max(0, i - w), lit ? sh(c, -0.1) : c); } g.fillRect(x, y + (h >> 1), w, 1); }
    else { for (let i = 3; i < w; i += 4) g.fillRect(x + i, y, 1, h); for (let j = 3; j < h; j += 4) g.fillRect(x, y + j, w, 1); }
    rr(g, x - 2, y + h + 1, w + 4, 1, hi); rr(g, x - 2, y + h + 2, w + 4, 1, lo);   // 窗台
  };
  // 兩扇門：o.open 0～1 開多大、o.lit 裡面有光、o.inner 門裡面幾階暗色（沒給就是黑的）、o.gods 貼門神（春聯紅）、o.step 門前石階幾級
  P.doors = (g, x, y, w, h, c, o = {}) => {
    const { open = 0, lit, gods, step = 0, stone = '#8a867c', seed = 1, ring = '#d8a848', inner } = o, pal = ramp(c), hw = w >> 1;
    rr(g, x - 3, y - 3, w + 6, 3, pal[1]); rr(g, x - 3, y - 3, w + 6, 1, pal[4]); rr(g, x - 3, y, 3, h, pal[2]); rr(g, x - 3, y, 1, h, pal[4]); rr(g, x + w, y, 3, h, pal[1]); rr(g, x + w, y, 1, h, pal[0]);
    rr(g, x, y, w, h, lit ? '#c07a38' : '#15110f'); if (inner && !lit) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(g, x + i, y + j, pick(inner, 0.2 + j / h * 0.6 + (N(i * 0.5, j * 0.2, seed) - 0.5) * 0.3, x + i, y + j)); if (lit) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.abs(i - hw) / w + (h - j) / h * 0.5; dot(g, x + i, y + j, pick(['#8a4a24', '#c07a38', '#eeb060', '#ffdc98'], 1 - d, x + i, y + j)); }
    const lw = Math.max(2, R0(hw * (1 - open * 0.72)));
    for (const s of [0, 1]) {
      const dx = s ? x + w - lw : x;
      for (let j = 0; j < h; j++) for (let i = 0; i < lw; i++) { let q = 0.52 - (s ? 0.12 : 0) + (N(i * 0.9, j * 0.09, seed + s) - 0.5) * 0.4 - (j < 3 ? 0.24 : 0); if (i === 0) q += 0.2; if (i === lw - 1) q -= 0.26; if (j === (h >> 1) || j === (h >> 1) + 1) q -= 0.2; if (j > h - 3) q -= 0.16; dot(g, dx + i, y + j, pick(pal, q, dx + i, y + j)); }
      if (gods && lw > 4) { const gx = dx + (lw >> 1) - 2; rr(g, gx, y + R0(h * 0.22), 5, R0(h * 0.32), '#c83a2c'); rr(g, gx + 1, y + R0(h * 0.22) + 2, 3, R0(h * 0.32) - 4, '#f0c060'); }
      rr(g, s ? dx + 1 : dx + lw - 2, y + R0(h * 0.55), 1, 2, ring);
    }
    rr(g, x - 1, y + h - 1, w + 2, 2, pal[0]);
    for (let i = 0; i < step; i++) { const k = 4 + i * 4; rr(g, x - k, y + h + 1 + i * 3, w + k * 2, 3, sh(stone, -0.08 * i)); rr(g, x - k, y + h + 1 + i * 3, w + k * 2, 1, sh(stone, 0.24)); rr(g, x - k, y + h + 3 + i * 3, w + k * 2, 1, sh(stone, -0.4)); }
  };
  // 牆腳的石頭（一塊一塊疊的）
  P.plinth = (g, x0, y0, x1, y1, c, seed = 1) => P.crag(g, { x0, x1, y0, y1, inside: (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1, pal: ramp(c), cw: 8, ch: 5, skew: 0, seed, rim: 0.3 });

  // 隔著水看過去的對岸：樹、幾戶瓦房（夜裡有兩三戶點燈）、一座小塔，y 是水邊那條線
  P.farShore = (g, y, o = {}) => {
    const { day = true, snow, season = 1, seed = 4, houses = [], tower, x0 = -6, x1 = 326, leaf } = o;
    const lf = leaf || (day ? (snow ? ['#5c6c74', '#7e909a', '#a6b6c2', '#ccd8e2', '#f0f5fa'] : season === 2 ? ['#4a4a34', '#6a6440', '#8e8248', '#b0a058', '#d0c47c'] : ['#2a4e40', '#3a6848', '#528656', '#74a666', '#9ec482']) : (snow ? ['#1c2838', '#2a3a4e', '#40546c', '#5c7490', '#8098b4'] : ['#0c181e', '#122628', '#1a3432', '#26463c', '#345a4a']));
    const back = [], front = [];
    for (let x = x0, i = 0; x < x1; i++) { const r = 4 + H(i, 1, seed) * 5; back.push([x, y - 5 - r * 0.7, r * 1.15, r]); x += r * (1 + H(i, 2, seed) * 0.8); }
    P.foliage(g, back, lf.map((c) => P.mix(c, day ? '#a8c0c4' : '#22344c', 0.26)), seed);
    const ac = snow ? null : season === 0 ? (day ? ['#b8607e', '#d88aa0', '#f0aabc', '#fccad6', '#ffe6ec'] : ['#3a2840', '#503450', '#6a4664', '#8a5e7c', '#a87a94']) : season === 2 ? (day ? ['#8a3e20', '#b85a28', '#d87c34', '#f0a04c', '#ffc878'] : ['#2c1e22', '#402a28', '#5a3a30', '#74503a', '#8e6a4a']) : null;   // 春天夾幾棵桃花、秋天夾幾棵楓樹
    if (ac) for (let i = 0; i < 9; i++) { const x = 14 + i * 37 + H(i, 7, seed) * 22, r = 4 + H(i, 8, seed) * 3; P.foliage(g, [[x - r * 0.7, y - 4 - r * 0.6, r, r * 0.8], [x + r * 0.6, y - 5 - r * 0.7, r * 0.9, r * 0.8], [x, y - 6 - r, r, r * 0.8]], ac, seed + i); }
    if (tower != null) { const c = day ? '#a88a78' : '#1c1e2c', r = day ? '#5a5a6a' : '#141622'; for (let k = 0; k < 4; k++) { const w = 9 - k * 2, yy = y - 6 - k * 6; rr(g, tower - (w >> 1), yy - 4, w, 5, c); rr(g, tower - (w >> 1), yy - 4, 1, 5, sh(c, 0.24)); rr(g, tower - (w >> 1) - 2, yy - 5, w + 4, 1, r); rr(g, tower - (w >> 1) - 1, yy - 6, w + 2, 1, snow ? snow[4] : sh(r, 0.24)); if (!day && k === 1) rr(g, tower, yy - 3, 1, 2, '#f0b858'); } rr(g, tower, y - 34, 1, 5, r); }
    houses.forEach(([hx, w, h], i) => {
      const wc = day ? ['#e2d8c6', '#d6c8b0', '#c8b8a4'][i % 3] : '#2c2a3a', tc = day ? '#50566a' : '#171a26', by = y + 1;
      P.plaster(g, hx, by - h, hx + w, by, wc, { eave: 2, damp: 2, seed: i + 2 }); P.tiles(g, hx - 2, hx + w + 2, by - h - 5, by - h, tc, { inset: 3, pitch: 3, curl: 1, seed: i, snow });
      const lit = !day && i % 2 === 0; rr(g, hx + 3, by - h + 3, 3, 3, lit ? '#f4bc60' : day ? '#5a4a3e' : '#14121c'); rr(g, hx + w - 6, by - h + 3, 3, h - 4, day ? '#6a4a34' : '#14121c'); if (lit) P.ditherGlow(g, hx + 4, by - h + 5, 8, '#ffb860', 0.3);
    });
    for (let x = x0, i = 0; x < x1; i++) { const r = 2.5 + H(i, 3, seed) * 2.6; if (!houses.some(([hx, w]) => x > hx + 1 && x < hx + w - 1) || H(i, 5, seed) > 0.7) front.push([x, y - r * 0.5, r * 1.6, r]); x += r * (1.4 + H(i, 4, seed)); }
    P.foliage(g, front, lf, seed + 3);
    const e = day ? (snow ? snow[3] : '#a89a78') : (snow ? snow[1] : '#2a2c30'); for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) { const n = N(x * 0.12, 1, seed); rr(g, x, y - (n > 0.55 ? 1 : 0), 1, n > 0.55 ? 2 : 1, H(x, 2, seed) > 0.7 ? sh(e, -0.24) : e); }
  };

  // ---------- 攤棚 ----------
  // x 中心、y 攤腳、w 寬；棚頂看得到斜的布面和前面垂下來的花邊，檯面看得到上面一層；goods(g, x0, x1, 檯面 y) 自己畫
  P.stall = (g, x, y, w, o = {}) => {
    const { roof = '#b8483a', roof2 = '#e8dcc0', cloth = '#d8c49a', wood = '#6a4a2c', h = 36, goods, sag = 2, stripe = 5, depth = 9, snow, top = 5, seed = 1 } = o, hw = w >> 1, y0 = y - h, a = ramp(roof), b = ramp(roof2), wp = ramp(wood);
    // 後面兩根柱子、前面兩根
    for (const s of [-1, 1]) { rr(g, x + s * (hw - 6), y0 + depth, 1, h - depth - 14, wp[0]); }
    // 檯子：上面一層、前面的桌布有皺褶
    const cy = y - 15;
    for (let j = 0; j < top; j++) { const e = R0((top - j) * 0.8); rr(g, x - hw + e + 1, cy + j, w - e * 2 - 2, 1, wp[j === 0 ? 5 : 4]); }
    if (goods) goods(g, x - hw + 5, x + hw - 5, cy + top - 1);
    const cp = ramp(cloth); for (let i = -hw + 1; i < hw - 1; i++) { const f = Math.sin(i * 0.62 + seed) * 0.5 + N(i * 0.3, 1, seed) - 0.5, len = 10 + R0(Math.sin(i * 0.62 + seed) * 0.6); for (let j = 0; j < len; j++) dot(g, x + i, cy + top + j, pick(cp, 0.62 + f * 0.36 - j * 0.02 - (j < 1 ? 0.3 : 0), x + i, cy + top + j)); }
    rr(g, x - hw, cy + top - 1, w, 1, wp[5]);
    // 斜的布面（往人這邊垂），一條一條的布；last 記每一直排畫到哪裡，中間垂下去的地方才不會漏一格
    const last = [];
    for (let j = 0; j < depth; j++) {
      const t = j / depth, e = R0((1 - t) * 5), yy = y0 + j;
      for (let i = -hw - 3 + e; i < hw + 3 - e; i++) { const u = (i + hw + 3 - e) / (w + 6 - e * 2), st = Math.floor(u * R0(w / stripe)) & 1, dy = R0(Math.sin(u * Math.PI) * sag * t); let q = 0.72 - t * 0.24 - u * 0.12 + (N(i * 0.2, j * 0.4, seed) - 0.5) * 0.26; if (j === 0) q = 0.95; let col = pick(st ? b : a, q, x + i, yy); if (snow && t < 0.66 + N(i * 0.14, 2, seed) * 0.34) col = pick(snow, 0.9 - t * 0.3 - u * 0.1, x + i, yy); for (let m = last[i + hw + 3] || yy + dy; m <= yy + dy; m++) dot(g, x + i, m, col); last[i + hw + 3] = yy + dy + 1; }
    }
    for (let i = -hw - 3; i < hw + 3; i++) { const u = (i + hw + 3) / (w + 6), st = Math.floor(u * R0(w / stripe)) & 1, ph = (u * R0(w / stripe)) % 1, len = 4 + R0(Math.sin(ph * Math.PI) * 2), dy = R0(Math.sin(u * Math.PI) * sag); for (let m = last[i + hw + 3] || 999; m < y0 + depth + dy; m++) dot(g, x + i, m, pick(st ? b : a, 0.4 - u * 0.1, x + i, m)); for (let j = 0; j < len; j++) dot(g, x + i, y0 + depth + dy + j, pick(st ? b : a, 0.42 - u * 0.1 - (j === 0 ? 0.2 : 0) + (j === len - 1 ? 0.1 : 0), x + i, y0 + depth + j)); }
    for (const s of [-1, 1]) { const px = x + s * hw - (s > 0 ? 1 : 0); rr(g, px, y0 + depth + 2, 2, h - depth - 2, wp[2]); rr(g, px, y0 + depth + 2, 1, h - depth - 2, wp[4]); rr(g, px - 1, y - 1, 4, 1, 'rgba(8,6,12,0.3)'); }
    g.fillStyle = 'rgba(8,6,12,0.24)'; g.fillRect(x - hw, y, w + 2, 2);
  };
  // 竹簍、竹筐：r 半徑；裡面的東西由 fill(g, x, y, r) 畫
  P.basket = (g, x, y, r, c = '#b8944e', o = {}) => {
    const pal = ramp(c), h = o.h || R0(r * 1.1);
    for (let j = 0; j < h; j++) { const e = R0(r - j * 0.18 * (o.taper || 1)); for (let i = -e; i <= e; i++) { const wv = ((i + (j >> 1) * 2 + 40) >> 1) & 1; dot(g, x + i, y - h + j, pick(pal, 0.62 - i / r * 0.24 + (wv ? 0.12 : -0.1) - (j & 1 ? 0.08 : 0) - (j > h - 2 ? 0.25 : 0), x + i, y - h + j)); } }
    const ry = Math.max(1, R0(r * 0.32)); for (let j = -ry; j <= ry; j++) { const e = R0(r * Math.sqrt(1 - j * j / (ry * ry + 0.01))); rr(g, x - e, y - h + j, e * 2 + 1, 1, pal[1]); if (j === -ry || j === ry) rr(g, x - e, y - h + j, e * 2 + 1, 1, pal[j < 0 ? 3 : 5]); else { dot(g, x - e, y - h + j, pal[4]); dot(g, x + e, y - h + j, pal[2]); } }
    if (o.fill) o.fill(g, x, y - h, r - 1);
  };
  // 陶甕：封口的紅布、草繩
  P.jar = (g, x, y, r, c = '#7a4a34', o = {}) => {
    const pal = ramp(c), h = o.h || R0(r * 2.3);
    for (let j = 0; j < h; j++) { const t = j / h, e = Math.max(2, R0(r * Math.sqrt(Math.max(0.12, 1 - Math.pow((t - 0.42) / 0.66, 2))))); for (let i = -e; i <= e; i++) { let q = 0.6 - i / r * 0.34 + (N(i * 0.4, j * 0.5, x) - 0.5) * 0.2 - (t > 0.86 ? 0.2 : 0); if (i === -R0(e * 0.5) && t > 0.15 && t < 0.6) q = 0.95; dot(g, x + i, y - h + j, pick(pal, q, x + i, y - h + j)); } }
    const n = Math.max(2, R0(r * 0.6)); if (o.red !== false) { rr(g, x - n - 1, y - h - 2, n * 2 + 3, 3, '#a8301f'); rr(g, x - n, y - h - 3, n * 2 + 1, 1, '#d85a40'); rr(g, x - n - 1, y - h + 1, n * 2 + 3, 1, '#c8a868'); } else { rr(g, x - n, y - h - 1, n * 2 + 1, 2, pal[4]); rr(g, x - n + 1, y - h - 1, n * 2 - 1, 1, pal[0]); }
    g.fillStyle = 'rgba(8,6,12,0.28)'; g.fillRect(x - r, y, r * 2 + 3, 1);
  };
  // 木箱：看得到正面、上面和右邊的側面；rope 綁繩子
  P.crate = (g, x, y, w, h, c = '#a07a48', o = {}) => {
    const pal = ramp(c), d = o.d || 4, seed = o.seed || x, sk = Math.max(2, R0(d * 0.8)), at = (j) => R0((j / d) * sk);
    for (let j = 0; j < d; j++) { const yy = y - h - 1 - j, e = at(j + 1); for (let i = 0; i < w; i++) dot(g, x + i + e, yy, pick(pal, 0.86 - j * 0.03 + (N(i * 0.25, j, seed) - 0.5) * 0.24 - (j === d >> 1 ? 0.22 : 0), x + i, yy)); }
    for (let i = 0; i < sk; i++) { const up = R0((i + 1) / sk * d); for (let k = 0; k < h; k++) dot(g, x + w + i, y - h + k - up + (k === 0 ? 0 : 0), pick(pal, 0.2 + (N(i, k * 0.4, seed + 1) - 0.5) * 0.2 - (k % Math.max(3, R0(h / 3)) === 0 ? 0.16 : 0), x + w + i, y - h + k)); }
    P.planks(g, x, y - h, x + w, y, c, { bw: Math.max(3, R0(h / 3)), horiz: 1, seed, eave: 0 });
    rr(g, x, y - h, w, 1, pal[5]); rr(g, x, y - h, 1, h, pal[4]); rr(g, x + w - 1, y - h, 1, h, pal[1]); rr(g, x, y - 1, w, 1, pal[0]);
    if (o.rope) { const m = x + (w >> 1); rr(g, m, y - h, 1, h, '#d8c090'); rr(g, m + 1, y - h, 1, h, pal[0]); for (let j = 0; j < d; j++) dot(g, m + at(j + 1), y - h - 1 - j, '#ecd8a8'); }
    if (o.snow) for (let j = -1; j <= d; j++) { const yy = y - h - 1 - Math.min(d, Math.max(0, j)) - (j === d ? 0 : 0), e = at(Math.max(0, j) + 1); for (let i = 0; i < w; i++) if (j >= 0 || H(x + i, 3, seed) > 0.4) dot(g, x + i + Math.min(sk, e), yy + (j < 0 ? 1 : 0), o.snow[j < 0 ? 2 : (i + j) % 5 ? 4 : 3]); }
    g.fillStyle = 'rgba(8,6,12,0.26)'; g.fillRect(x + 1, y, w + sk, 1);
  };

  // ---------- 樹 ----------
  // 有枝幹的樹：o.leaf 給五個顏色（由暗到亮）就長葉子或開花，沒有就是枯枝；o.snow 積雪；回傳枝頭的位置
  P.bough = (g, x, y, h, c, o = {}) => {
    const { seed = 1, leaf, snow, lean = 0, w = Math.max(2, h * 0.08), spread = 1, depth = 4, size = h * 0.13, drop = 0 } = o, tips = []; let n = seed * 17;
    const rnd = () => H(++n, seed, 77), segs = [];
    const go = (px, py, a, len, wd, d) => {
      const mx = px + Math.cos(a) * len * 0.5 + (rnd() - 0.5) * len * 0.22, my = py + Math.sin(a) * len * 0.5 + (rnd() - 0.5) * len * 0.12, a2 = a + (rnd() - 0.5) * 0.36, ex = px + Math.cos(a2) * len, ey = py + Math.sin(a2) * len;
      segs.push([[px, py], [mx, my], [ex, ey], wd, Math.max(1, wd * 0.66)]); tips.push([ex, ey, d]);
      if (d <= 0) return;
      const k = d > 2 ? 2 + (rnd() > 0.45 ? 1 : 0) : 2;
      for (let i = 0; i < k; i++) { const s = k === 1 ? 0 : (i / (k - 1)) * 2 - 1, b = a2 + s * (0.46 + rnd() * 0.3) * spread + (rnd() - 0.5) * 0.2; go(ex, ey, b + (Math.sin(b) > 0.1 ? -0.3 : 0), len * (0.62 + rnd() * 0.2), Math.max(1, wd * 0.62), d - 1); }
      if (rnd() > 0.5) go(mx, my, a2 + (rnd() > 0.5 ? 1 : -1) * (0.8 + rnd() * 0.4) * spread, len * 0.5, Math.max(1, wd * 0.4), Math.min(1, d - 1));
    };
    go(x, y, -Math.PI / 2 + lean, h * 0.4, w, depth);
    for (const s of segs) P.limb(g, [s[0], s[1], s[2]], s[3], s[4], c);
    if (snow) for (const s of segs) for (const [p, q] of [[s[0], s[1]], [s[1], s[2]]]) { const L = Math.max(1, Math.ceil(Math.abs(q[0] - p[0]))); if (Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]) * 2.2) continue; for (let i = 0; i <= L; i++) { const xx = R0(p[0] + (q[0] - p[0]) * i / L), yy = R0(p[1] + (q[1] - p[1]) * i / L - s[3] / 2); if (H(xx, yy, seed) > 0.16) dot(g, xx, yy - 1, snow[4]); if (s[3] > 2) dot(g, xx, yy, snow[3]); } }
    if (leaf) { const bl = tips.filter((t) => t[2] <= 1).map(([a, b]) => [a, b + drop, size * (0.8 + rnd() * 0.6), size * (0.55 + rnd() * 0.4)]); bl.sort((p, q) => p[1] - q[1]); P.foliage(g, bl, leaf, seed); for (const s of segs) if (s[3] > 1.4 && H(R0(s[0][0]), R0(s[0][1]), 5) > 0.4) P.limb(g, [s[0], s[1]], Math.max(1, s[3] * 0.7), 1, sh(c, -0.1)); }
    return tips;
  };
  // 桃、柳、楓、松的四季葉色：kind 'peach'、'green'、'maple'；season 0 春 1 夏 2 秋 3 冬；冬天回傳 null（枯枝）
  P.leafPal = (kind, season, day) => {
    const T = { peach: ['#f2a0b8', '#5c9a52', '#b89a4a', null], green: ['#7cb45a', '#4a8a4a', '#8a9048', null], maple: ['#7ab05a', '#4c8a46', '#d0682e', null], osmanthus: ['#5a9450', '#4a8448', '#6a8a3a', '#4e7a48'] }[kind] || ['#6aa050', '#4a8a4a', '#a88a3a', null];
    const c = T[season]; if (!c) return null; const m = day ? c : P.mix(c, '#141c34', 0.62);
    return [sh(m, -0.46), sh(m, -0.26), sh(m, -0.08), sh(m, 0.12), sh(m, 0.34)];
  };
  // 垂柳：枝條往下垂，snow 是冬天的枯枝
  P.weep = (g, x, y, h, o = {}) => {
    const { seed = 1, c = '#5a4630', leaf = ['#2e5a34', '#4a8042', '#7ab054', '#a8d070'], n = 34, len = h * 0.62, lean = 0, snow, w = Math.max(3, h * 0.07) } = o;
    const tips = P.bough(g, x, y, h * 0.8, c, { seed, lean, spread: 1.15, depth: 3, w, snow });
    for (let i = 0; i < n; i++) {
      const t = tips[Math.floor(H(i, 1, seed) * tips.length)]; if (t[1] > y - h * 0.32) continue;
      const L = len * (0.45 + H(i, 2, seed) * 0.6), sw = (H(i, 3, seed) - 0.5) * 9, x0 = t[0] + (H(i, 4, seed) - 0.5) * 10;
      for (let k = 0; k < L; k++) { const u = k / L, xx = R0(x0 + sw * Math.sin(u * 1.6)), yy = R0(t[1] + k); if (yy > y - 3) break; if (snow) { if (k % 2 === 0) dot(g, xx, yy, k % 6 ? sh(c, 0.12) : snow[3]); continue; } const q = cl(0.3 + H(xx, yy, seed) * 0.5 + (1 - u) * 0.2, 0, 0.99); dot(g, xx, yy, leaf[Math.floor(q * leaf.length)]); if (k % 3 === (i % 3)) dot(g, xx + (i & 1 ? 1 : -1), yy, leaf[Math.floor(q * leaf.length * 0.8)]); }
    }
  };

  // ---------- 雪地 ----------
  // 高高低低的雪：一道一道緩坡，迎光面亮、背光面藍；path 給函式就在那裡踩出一條深一點的路
  P.snowfield = (g, y0, y1, pal, o = {}) => {
    const { seed = 3, x0 = 0, x1 = 320, inside, path, hz = y0 - 40 } = o;
    const hgt = (x, y) => { const k = (y - hz) / (180 - hz), wx = (x - 160) / k, z = 60 / k; return N(wx * 0.03, z * 0.13, seed) * 1 + N(wx * 0.08, z * 0.3, seed + 1) * 0.4; };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (inside && !inside(x, y)) continue;
      const a = hgt(x, y), sl = (a - hgt(x - 2, y - 1)) * 5; let t = 0.68 + sl - (a < 0.45 ? 0.1 : 0) + (y - y0) / (y1 - y0) * 0.1;
      if (path) { const p = path(x, y); if (p > 0) t -= 0.28 * p + (H(x >> 1, y >> 1, seed) > 0.7 ? 0.16 * p : 0); }
      if (H(x, y, seed + 4) > 0.988) t = 0.99;
      dot(g, x, y, pick(pal, t, x, y));
    }
  };

  // ---------- 鎮上的房子、街道、院子（m1）----------
  // 自己算的畫紙：這一包的畫法都是一格一格點上去的，直接寫進記憶體比瀏覽器的 fillRect 快好幾倍，畫完再變成真的畫布
  //  只認得畫法用到的那幾樣：fillStyle、fillRect、globalAlpha、save／restore、translate、scale（左右翻）、drawImage、getImageData、putImageData
  const INK = new Map();
  const ink = (v) => {
    let q = INK.get(v); if (q) return q; let c = [0, 0, 0, 255];
    if (v[0] === '#') { const h = v.length < 6 ? v.slice(1).replace(/./g, '$&$&') : v.slice(1), n = parseInt(h.slice(0, 6), 16); c = [n >> 16 & 255, n >> 8 & 255, n & 255, h.length > 6 ? parseInt(h.slice(6, 8), 16) : 255]; }
    else { const m = /\(([^)]+)\)/.exec(v); if (m) { const t = m[1].split(',').map(Number); c = [t[0], t[1], t[2], t.length > 3 ? t[3] * 255 : 255]; } }
    q = { r: c[0], g: c[1], b: c[2], a: c[3], u: ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0 }; INK.set(v, q); return q;
  };
  class Paper {
    constructor(w = 320, h = 180) { this.width = w; this.height = h; this.d = new Uint8ClampedArray(w * h * 4); this.u = new Uint32Array(this.d.buffer); this.globalAlpha = 1; this.tx = 0; this.ty = 0; this.sx = 1; this.st = []; this.fillStyle = '#000000'; }
    set fillStyle(v) { if (v !== this.f) { this.f = v; this.c = ink(v); } } get fillStyle() { return this.f; }
    getContext() { return this; }
    save() { this.st.push([this.f, this.globalAlpha, this.tx, this.ty, this.sx]); }
    restore() { const q = this.st.pop(); if (q) { this.fillStyle = q[0]; this.globalAlpha = q[1]; this.tx = q[2]; this.ty = q[3]; this.sx = q[4]; } }
    translate(x, y) { this.tx += x * this.sx; this.ty += y; }
    scale(x) { if (x < 0) this.sx = -this.sx; }
    mix(i, r, g, b, a) { const d = this.d, p = i * 4, k = a / 255, da = d[p + 3] / 255 * (1 - k), o = k + da; if (o <= 0) return; d[p] = (r * k + d[p] * da) / o; d[p + 1] = (g * k + d[p + 1] * da) / o; d[p + 2] = (b * k + d[p + 2] * da) / o; d[p + 3] = o * 255; }
    fillRect(x, y, w, h) {
      if (this.sx < 0) x = this.tx - x - w; else x += this.tx; y += this.ty;
      const W = this.width, x0 = Math.max(0, R0(x)), x1 = Math.min(W, R0(x + w)), y0 = Math.max(0, R0(y)), y1 = Math.min(this.height, R0(y + h)), c = this.c, a = c.a * this.globalAlpha;
      if (a >= 254.5) { const u = this.u, v = c.u; for (let j = y0; j < y1; j++) for (let i = j * W + x0, e = j * W + x1; i < e; i++) u[i] = v; } else if (a > 0) for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) this.mix(j * W + i, c.r, c.g, c.b, a);
    }
    getImageData(x, y, w, h) { const o = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) { const p = ((y + j) * this.width + x) * 4; o.set(this.d.subarray(p, p + w * 4), j * w * 4); } return { width: w, height: h, data: o }; }
    putImageData(m, x, y) { for (let j = 0; j < m.height; j++) this.d.set(m.data.subarray(j * m.width * 4, (j + 1) * m.width * 4), ((y + j) * this.width + x) * 4); }
    drawImage(s, ...a) {
      const S = s instanceof Paper ? s.d : s.getContext('2d').getImageData(0, 0, s.width, s.height).data, sw = s.width;
      const [ax, ay, aw, ah, x, y, w, h] = a.length > 4 ? a : [0, 0, s.width, s.height, a[0], a[1], a[2] || s.width, a[3] || s.height], k = this.globalAlpha;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const X = R0(this.sx < 0 ? this.tx - x - i - 1 : this.tx + x + i), Y = R0(this.ty + y + j); if (X < 0 || Y < 0 || X >= this.width || Y >= this.height) continue;
        const p = ((ay + Math.floor(j * ah / h)) * sw + ax + Math.floor(i * aw / w)) * 4, q = S[p + 3] * k; if (q > 0) this.mix(Y * this.width + X, S[p], S[p + 1], S[p + 2], q);
      }
    }
    canvas() { const c = PX.canvas(this.width, this.height); c.getContext('2d').putImageData(new ImageData(this.d, this.width, this.height), 0, 0); return c; }
  }
  // 一張透明的畫紙：遠、中、近分開畫，夜裡才好一層一層打光；paste 把幾張照順序貼到畫布上
  P.sheet = (paint) => { const q = new Paper(); if (paint) paint(q); return q; };
  P.paste = (g, ...L) => { if (g instanceof Paper) { for (const q of L) g.drawImage(q, 0, 0); return; } const b = L.length > 1 ? new Paper() : L[0]; if (L.length > 1) for (const q of L) b.drawImage(q, 0, 0); g.drawImage(b.canvas(), 0, 0); };
  // 夜裡的光：照白天的顏色把東西畫好，再整張壓成月光的藍，燈旁邊一圈一圈亮回來（分階加網點，不是平滑漸層）
  //  o.amb 月光的顏色（越亮的顏色夜裡越亮）、o.lamps [[x, y, 半徑, 亮度, 顏色]…]
  P.nightfall = (g, o = {}) => {
    const { amb = '#4a5684', lamps = [], y0 = 0, y1 = 180, steps = 6, sat = 0.72 } = o, h = y1 - y0, [ar, ag, ab] = P.hex(amb).map((v) => v / 255);
    const lr = new Float32Array(320 * h), lg = new Float32Array(320 * h), lb = new Float32Array(320 * h), im = g instanceof Paper && y0 === 0 && y1 === 180 ? null : g.getImageData(0, y0, 320, h), d = im ? im.data : g.d;
    for (const [x, y, r, a = 1, c = '#ffb464'] of lamps) {   // 每盞燈只算自己照得到的那一塊
      const [cr, cg, cb] = P.hex(c).map((v) => v / 255 * a), xa = Math.max(0, Math.ceil(x - r)), xb = Math.min(319, Math.floor(x + r));
      for (let yy = Math.max(y0, Math.ceil(y - r / 1.2)); yy < Math.min(y1, y + r / 1.2); yy++) for (let xx = xa; xx <= xb; xx++) { const dx = xx - x, dy = (yy - y) * 1.2, D = dx * dx + dy * dy; if (D >= r * r) continue; const f = 1 - Math.sqrt(D) / r, w = f * (0.55 + 0.45 * f), i = (yy - y0) * 320 + xx; lr[i] += w * cr; lg[i] += w * cg; lb[i] += w * cb; }
    }
    for (let i = 0, n = 320 * h; i < n; i++) {
      const p = i * 4; if (!d[p + 3]) continue;
      const r = d[p], gg = d[p + 1], b = d[p + 2], m = r * 0.3 + gg * 0.55 + b * 0.15, a = lr[i], q = lg[i], e = lb[i], top = a > q ? a : q; let k = 0;
      if (top > 0) k = Math.floor((top > 1.1 ? 1.1 : top) * steps + BAY[((Math.floor(i / 320) + y0) & 3) * 4 + (i & 3)] / 16) / steps / top * 0.92;
      d[p] = (m + (r - m) * sat) * ar + r * a * k; d[p + 1] = (m + (gg - m) * sat) * ag + gg * q * k; d[p + 2] = (m + (b - m) * sat) * ab + b * e * k;
    }
    if (im) g.putImageData(im, 0, y0);
  };
  // 站在後面的人（兩頭身，就是遊戲裡的小人）：flip 朝左、cut 只畫上面幾格（櫃台後面、坐著）
  P.folk = (g, x, y, look, o = {}) => {
    let s = null; try { s = getCharSprite(Object.assign({ skin: '#f0c8a0', hair: '#2b2230', style: ['short'], cloth: '#6a6a6a' }, look)).idle; } catch (e) { Dbg.err(e, 'v235kit folk'); }
    if (!s) return; const w = s.width, h = o.cut || s.height, px = R0(x - w / 2), py = R0(y - s.height);
    if (!o.cut) rr(g, x - 5, y - 1, 11, 2, 'rgba(8,6,12,0.28)');
    g.save(); try { if (o.flip) { g.translate(px * 2 + w, 0); g.scale(-1, 1); } g.drawImage(s, 0, 0, w, h, px, py, w, h); } finally { g.restore(); }
  };
  // 石板街：大小不一的青石板往遠處縮，接縫長草，worn(x, y) 回傳 0～1 是被人走亮的地方，雪只剩兩邊
  P.street = (g, y0, c, o = {}) => {
    const { y1 = 180, vx = 160, hz = y0 - 42, rowH = 12, bw = 34, seed = 5, snow, moss, tone, inside, worn } = o, pal = ramp(c, 0.8), near = 180 - hz, K = near * near / rowH;
    const jit = (n, r) => n + (H(n, r, seed + 1) - 0.5) * 0.5;
    for (let y = y0; y < y1; y++) {
      const d = y - hz, s = d / near, row = Math.floor(K / d), hgt = d * d / K, far = hgt < 3.4, e1 = Math.floor(K / Math.max(1, d - 1)) !== row, e2 = !e1 && Math.floor(K / Math.max(1, d - 2)) !== row, e3 = Math.floor(K / (d + 1)) !== row, off = H(row, 3, seed) * 3 + 200;
      for (let x = 0; x < 320; x++) {
        if (inside && !inside(x, y)) continue;
        const u = (x - vx) / (s * bw) + off; let i = Math.floor(u); if (u < jit(i, row)) i--; else if (u >= jit(i + 1, row)) i++;
        const l = (u - jit(i, row)) * s * bw, r = (jit(i + 1, row) - u) * s * bw, q = H(i, row, seed + 2), w = worn ? worn(x, y) : 0;
        let t = 0.48 + (q - 0.5) * 0.36 + (N(x * 0.34 / (0.5 + s), K / d * 5, seed + 3) - 0.5) * 0.3 + (N(x * 0.02, y * 0.05, seed + 4) - 0.5) * 0.24 + w * 0.13, joint = false;
        if (e1 || l < 1) { joint = true; t = far ? t - 0.2 : 0.05 + w * 0.12; } else if ((e2 || l < 2) && !far) t += 0.17; else if ((e3 || r < 1.2) && !far) t -= 0.14;
        if (!joint && H(i, row, seed + 5) > 0.82 && Math.abs(l - r * 0.7 - (H(x, y, 3) > 0.7 ? 1 : 0)) < 0.8) t -= 0.26;   // 裂痕
        if (tone) t += tone(x, y);
        let col = pick(pal, t, x, y);
        if (moss && joint && !far && w < 0.5 && H(x >> 1, y, seed + 6) > 0.62) col = moss;
        if (snow) { const n = N(x * 0.03, y * 0.09, seed + 11) * 0.6 + N(x * 0.12, y * 0.28, seed + 12) * 0.32 - w * 0.34 - (joint ? 0.06 : 0); if (n > 0.3) col = pick(snow, cl((n - 0.3) * 2.3 + 0.34, 0, 0.99), x, y); }
        dot(g, x, y, col);
      }
    }
  };
  // 四季的草色（由暗到亮五色）；冬天是枯草
  P.grassPal = (season, day = true) => { const m = ['#6a9a48', '#4e8a44', '#a08a48', '#8a7a58'][season] || '#5a8a44', c = day ? m : P.mix(m, '#141c34', 0.6); return [sh(c, -0.42), sh(c, -0.24), sh(c, -0.06), sh(c, 0.16), sh(c, 0.36)]; };
  // 一叢草：n 根，往兩邊散開；snow 是壓在草根的雪
  P.tuft = (g, x, y, h, pal, seed = 1, snow) => {
    const n = 3 + Math.floor(H(x, y, seed) * 3); for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2), len = Math.max(1, R0(h * (0.55 + H(x + i, y, seed + 1) * 0.6))); for (let k = 0; k < len; k++) dot(g, R0(x + s * (0.8 + k / Math.max(2, h) * 0.9)), y - k, pal[cl(1 + R0(k / len * 3) + (i & 1), 0, 4)]); }
    if (snow) rr(g, x - 2, y, 5, 1, snow[3]);
  };
  // 泥土地：road(x, y) 回傳 0～1 是人車走出來的路（壓實、比較亮，ruts 是兩道車轍離路中間多遠），lawn(x, y) 回傳 0～1 是長草的地方
  //  drop 是落在地上的花瓣、葉子 [顏色…]
  P.earth = (g, y0, c, o = {}) => {
    const { y1 = 180, x0 = 0, x1 = 320, vx = 160, hz = y0 - 46, seed = 4, road, roadC = sh(c, 0.14), rut, lawn, grass, snow, inside, tone, stones = 18, stoneC = '#8f897e', drop, dropN = 40, tufts = 46 } = o;
    const pal = ramp(c, 0.8), rp = ramp(roadC, 0.7), near = 180 - hz, wild = (x, y, a, b) => (lawn && grass ? lawn(x, y) + (a - 0.5) * 0.7 + (b - 0.5) * 0.7 : 0);
    if (snow) P.snowfield(g, y0, y1, snow, { seed, x0, x1, inside, hz, path: road ? (x, y) => cl(road(x, y) * 1.1, 0, 1) : null });
    for (let y = y0; y < y1; y++) {
      const k = (y - hz) / near, z = 40 / k;
      for (let x = x0; x < x1; x++) {
        if (inside && !inside(x, y)) continue;
        const wx = (x - vx) / k, a = N(wx * 0.045, z * 0.34, seed), b = N(wx * 0.17, z * 1.2, seed + 1), h = H(x, y, seed + 2), rv = road ? road(x, y) + (b - 0.5) * 0.44 + (a - 0.5) * 0.3 : 0, on = rv > 0.42;
        let t = 0.5 + (a - 0.5) * 0.44 + (b - 0.5) * 0.34, p = pal;
        if (h > 0.984) t += 0.28; else if (h < 0.022) t -= 0.28;
        if (on) { p = rp; t = 0.5 + (a - 0.5) * 0.24 + (b - 0.5) * 0.34 + (h > 0.99 ? 0.3 : h < 0.02 ? -0.3 : 0) + (rv < 0.52 ? -0.14 : 0); if (rut) { const m = rut(x, y); if (m) t += m < 0 ? -0.3 * -m : 0.2 * m; } }
        if (tone) t += tone(x, y);
        if (snow) { if (on && N(wx * 0.07, z * 0.7, seed + 8) + (rut && rut(x, y) < -0.4 ? 0.22 : 0) > 0.6) dot(g, x, y, pick(p, t - 0.12, x, y)); continue; }
        if (!on && wild(x, y, a, b) > 0.5) { p = grass; t = 0.3 + H(x, (y + (x & 1)) >> 1, seed + 3) * 0.42 + (a - 0.5) * 0.4 + (tone ? tone(x, y) : 0); }
        dot(g, x, y, pick(p, t, x, y));
      }
    }
    const ok = (x, y) => x > x0 && x < x1 && (!inside || inside(x, y));
    for (let i = 0; i < stones; i++) { const x = R0(x0 + H(i, 1, seed + 20) * (x1 - x0)), y = R0(y0 + 5 + Math.pow(H(i, 2, seed + 20), 0.8) * (y1 - y0 - 8)), w = 2 + R0((y - y0) / (y1 - y0) * 2 + H(i, 3, seed)); if (!ok(x, y) || (road && road(x, y) > 0.72)) continue; const s = ramp(stoneC, 0.8); rr(g, x, y + 1, w + 1, 1, sh(c, -0.42)); rr(g, x, y, w, 1, s[2]); rr(g, x, y - 1, Math.max(1, w - 1), 1, snow ? snow[4] : s[4]); if (w > 3) dot(g, x + w - 1, y, s[1]); }
    if (grass) for (let i = 0; i < tufts; i++) { const x = R0(x0 + H(i, 4, seed + 21) * (x1 - x0)), y = R0(y0 + 3 + Math.pow(H(i, 5, seed + 21), 0.75) * (y1 - y0 - 4)), v = lawn ? lawn(x, y) : 0.4; if (!ok(x, y) || v < 0.3 || (road && road(x, y) > 0.5)) continue; P.tuft(g, x, y, 2 + (y - y0) / (y1 - y0) * 4, grass, seed + i, snow); }
    if (drop && !snow) for (let i = 0; i < dropN; i++) { const x = R0(x0 + H(i, 6, seed + 22) * (x1 - x0)), y = R0(y0 + 2 + H(i, 7, seed + 22) * (y1 - y0 - 4)); if (ok(x, y)) rr(g, x, y, y > y0 + (y1 - y0) * 0.4 ? 2 : 1, 1, drop[i % drop.length]); }
  };
  // 布幌子：掛在橫桿上的一長條布，有皺褶、下襬剪成燕尾；glyph 是 Glyph201 的一個字
  P.clothSign = (g, x, y, w, h, c, o = {}) => {
    const { ink = '#f6ead0', glyph, seed = 1, band, tail = 3, snow } = o, pal = ramp(c), hw = w >> 1;
    rr(g, x - hw - 2, y - 2, w + 4, 1, '#4a3018'); rr(g, x - hw - 2, y - 1, w + 4, 1, '#2a1a10'); if (snow) rr(g, x - hw - 1, y - 3, w + 2, 1, snow[4]);
    for (let i = 0; i < w; i++) { const e = Math.abs(i - (w - 1) / 2) / (w / 2), len = h - R0((1 - e) * tail) + R0(Math.sin(i * 0.9 + seed) * 0.6); for (let j = 0; j < len; j++) { let q = 0.6 + Math.sin(i * 0.95 + j * 0.05 + seed) * 0.17 - j / h * 0.12 + (N(i * 0.4, j * 0.2, seed) - 0.5) * 0.2; if (j === 0) q -= 0.2; if (i === 0) q += 0.18; if (i === w - 1) q -= 0.24; if (band && (j === 2 || j === len - 3)) { dot(g, x - hw + i, y + j, band); continue; } dot(g, x - hw + i, y + j, pick(pal, q, x + i, y + j)); } }
    if (glyph) Glyph201.text(g, glyph, x - 5, y + R0((h - tail - 11) / 2) + 1, ink);
  };
  // 鎮上的房子（正面）：x0～x1 牆的兩邊、y1 牆腳、low 一樓高、up 二樓高（0 是平房）、rf 屋頂高；upper／lower(g, 每一間的左右邊界, 上緣, 下緣) 自己畫門窗
  P.townHouse = (g, x0, x1, y1, o = {}) => {
    const { low = 32, up = 26, rf = 18, wall = '#d8cbb2', wall2 = wall, beam = '#6a4628', tile = '#4c5262', stone = '#8c877c', snow, seed = 1, skirt = 7, bays = 3, upper, lower, brick, dir = 0, over = 6, inset = 8, curl = 3, foot = 5, plank, moss, cap } = o;
    const yS = y1 - low, yU = yS - up, W = x1 - x0, edge = []; for (let i = 0; i <= bays; i++) edge.push(R0(x0 + W * i / bays));
    const face = (ya, yb, c, sd) => { if (plank) P.planks(g, x0, ya, x1, yb, plank, { bw: 5, seed: sd, eave: 5 }); else P.plaster(g, x0, ya, x1, yb, c, { seed: sd, eave: 5, damp: yb === y1 ? 7 : 0, brick }); };
    const posts = (ya, yb, sd) => { for (const e of edge) P.planks(g, Math.min(e, x1 - 3) - (e > x0 && e < x1 ? 1 : 0), ya, Math.min(e, x1 - 3) + 3 - (e > x0 && e < x1 ? 1 : 0), yb, beam, { bw: 3, seed: sd + e, eave: 5 }); };
    if (up) { face(yU, yS, wall2, seed); P.planks(g, x0, yU, x1, yU + 3, beam, { bw: 3, horiz: 1, seed, eave: 0 }); P.planks(g, x0, yS - skirt - 1, x1, yS - skirt + 2, beam, { bw: 3, horiz: 1, seed: seed + 1, eave: 0 }); posts(yU, yS, seed + 4); if (upper) upper(g, edge, yU + 3, yS - skirt); }
    face(yS, y1, wall, seed + 2); if (foot) P.plinth(g, x0, y1 - foot, x1, y1 + 1, stone, seed); posts(yS, y1, seed + 5); if (lower) lower(g, edge, yS + 2, y1);
    if (up) P.tiles(g, x0 - over + 2, x1 + over - 2, yS - skirt, yS + 1, tile, { inset: 5, curl: 1, snow, seed: seed + 3, dir, moss });
    const top = up ? yU : yS; P.tiles(g, x0 - over, x1 + over, top - rf, top + 2, tile, { inset, curl, snow, seed: seed + 6, dir, moss });
    if (cap) for (const s of [0, 1]) {   // 馬頭牆：兩邊高起來的白牆，頂上蓋一小排瓦
      const cx = s ? x1 - 2 : x0 - 4, ty = top - rf - 6;
      P.plaster(g, cx, ty + 3, cx + 6, top + 3, wall, { seed: seed + s, eave: 2, damp: 0 });
      rr(g, cx - 2, ty + 2, 10, 1, sh(tile, -0.4)); rr(g, cx - 2, ty + 1, 10, 1, tile); rr(g, cx - 1, ty, 8, 1, snow ? snow[4] : sh(tile, 0.3)); rr(g, cx - 3, ty, 2, 1, sh(tile, 0.24)); rr(g, cx + 7, ty, 2, 1, sh(tile, 0.1));
    }
  };
  // 照字串畫小東西：一個字母一個顏色，'.' 是空的；flip 左右反過來
  P.rows = (g, x, y, rows, pal, flip) => { x = R0(x); y = R0(y); rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) dot(g, x + (flip ? r.length - 1 - i : i), y + j, c); } }); };
  // 圓滾滾的東西（果子、包子、瓜）：左上亮、右下暗
  P.ball = (g, x, y, r, c, o = {}) => {
    const pal = ramp(c), ry = o.ry || r;
    for (let j = -ry; j <= ry; j++) for (let i = -r; i <= r; i++) { const d = i * i / (r * r + r * 0.6) + j * j / (ry * ry + ry * 0.6); if (d > 1) continue; let t = 0.62 - (i / r) * 0.24 - (j / ry) * 0.3 - (d > 0.74 ? 0.12 : 0); if (o.rib && ((i + 40) % o.rib === 0)) t -= 0.22; dot(g, R0(x) + i, R0(y) + j, pal[cl(Math.floor(t * 6), 0, 5)]); }
    if (r > 1) dot(g, R0(x) - Math.max(1, r >> 1), R0(y) - Math.max(1, ry >> 1), pal[5]);
  };
  // 一堆圓的東西疊成小山：底下 n 個，往上一排少一個
  P.pyramid = (g, x, y, n, r, c, o = {}) => { const step = r * 2 + (o.gap || 0); for (let k = 0; k < Math.min(n, o.rows || 3); k++) for (let i = 0; i < n - k; i++) P.ball(g, x + (i - (n - k - 1) / 2) * step, y - r - k * (r * 1.7), r, Array.isArray(c) ? c[(i + k * 2) % c.length] : c, o); };
  // 掛一串燈籠：day 是白天（不點），L 收燈光；回傳每一盞的位置
  P.lampString = (g, x0, y0, x1, y1, sag, cols, o = {}) => {
    const { day, n = 8, L, r = 8, snow } = o, at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag], pts = [];
    for (let i = 0, m = Math.abs(x1 - x0) * 1.5; i <= m; i++) { const [x, y] = at(i / m); dot(g, R0(x), R0(y), day ? '#6e5638' : '#2a1a10'); }
    for (let i = 1; i < n; i++) { const [x, y] = at(i / n); pts.push([R0(x), R0(y) + 6, cols[i % cols.length]]); }
    for (const [x, y, c] of pts) { P.lantern(g, x, y, c, day ? 'off' : true); if (snow) rr(g, x - 2, y - 5, 5, 1, snow[4]); if (!day && L) L.push({ x, y, c: '#ffb060', r }); }
    return pts;
  };
  // 積雪：每一直排最上面那一格蓋上雪（d 是厚度）。樹、石頭、棚頂、牌坊畫完以後叫，下面被遮住的東西不會有雪
  P.snowOn = (g, pal, o = {}) => {
    const { x0 = 0, x1 = 320, y0 = 0, y1 = 180, d = 2, seed = 1, keep = 0 } = o, im = g.getImageData(0, 0, 320, 180).data;
    for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) for (let y = y0; y < y1; y++) {
      if (im[(y * 320 + x) * 4 + 3] < 130) continue;
      const n = N(x * 0.18, y * 0.05, seed); if (n < keep) break; const h = Math.max(1, R0(d * (0.55 + n * 0.9)));
      for (let k = 0; k < h; k++) if (y + k < y1 && im[((y + k) * 320 + x) * 4 + 3] > 130) dot(g, x, y + k, k === h - 1 && h > 1 ? pal[2] : pal[k === 0 ? 4 : 3]);
      break;
    }
  };
  // 茅草頂：一束一束往下垂的稻草，簷口參差不齊
  P.thatch = (g, x0, x1, yr, ye, c, o = {}) => {
    const { inset = 5, seed = 1, snow } = o, pal = ramp(c);
    for (let x = x0; x < x1; x++) {
      const u = (x - x0) / (x1 - x0), side = Math.min(1, Math.min(x - x0, x1 - 1 - x) / inset), top = R0(yr + (1 - side) * (ye - yr) * 0.8), bot = ye + R0(H(x, 1, seed) * 3) - (x % 4 === 0 ? 1 : 0);
      for (let y = top; y < bot; y++) { const v = (y - top) / Math.max(1, bot - top), lay = Math.floor((y - yr) / 4), e = (y - yr) & 3; let q = 0.66 - v * 0.24 - u * 0.1 + (H(x, lay, seed) - 0.5) * 0.46 + (e === 0 ? 0.14 : e === 3 ? -0.16 : 0); if (y === top) q = 0.92; if (y > ye) q -= 0.16; let col = pick(pal, q, x, y); if (snow && v < 0.42 + N(x * 0.12, 2, seed) * 0.4) col = pick(snow, 0.92 - v * 0.4, x, y); dot(g, x, y, col); }
    }
  };
  // 橫的木桌、長凳：桌面看得到一點上面，桌腳有明暗；x 左邊、y 桌面高、w 寬、h 桌腳長
  P.bench = (g, x, y, w, h, c, o = {}) => {
    const pal = ramp(c), d = o.d || 2; rr(g, x + 1, y + h + d, w, 1, 'rgba(8,6,12,0.28)');
    for (const px of [x + (o.leg || 2), x + w - (o.leg || 2) - 2]) { rr(g, px, y + d, 2, h, pal[2]); rr(g, px, y + d, 1, h, pal[4]); rr(g, px + 1, y + d, 1, h, pal[1]); }
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) dot(g, x + i, y + j, pick(pal, 0.86 - i / w * 0.2 + (N(i * 0.2, j, x) - 0.5) * 0.3, x + i, y + j)); rr(g, x, y + d, w, 1, pal[1]); rr(g, x, y, w, 1, pal[5]);
  };
  // 天：照季節、日夜換顏色。o.h 畫到多低、o.sun／o.moon 位置（沒給就不畫）、o.cl 雲 [[x, y, 寬, 高]…]
  P.air = (g, R, day, ss, sn, o = {}) => {
    const h = o.h || 110, m = o.moon;
    if (!day) { P.ditherGrad(g, 0, h, ['#0a0f28', '#141b40', '#222c56', '#38406a']); P.stars(g, R, 54, h - 40, '#d8d8ff', '#ffe4a8'); if (m) { P.ditherGlow(g, m[0], m[1], 26, '#b8c4f0', 0.3); P.moon(g, m[0], m[1], m[2] || 8, '#f8f2dc', '#e0dcc8', '#18204a'); } for (const [x, y, w, hh] of o.cl || []) { g.save(); g.globalAlpha = 0.5; P.cloud(g, x, y, w, hh, '#4a5480', '#363e68', '#28305a'); g.restore(); } return; }
    P.ditherGrad(g, 0, h, sn ? ['#8c9eb4', '#a8b8c8', '#c8d2da', '#e8e8e4'] : [['#6ea6d4', '#94c2e2', '#c0dcea', '#f0e8dc'], ['#4688c8', '#70aede', '#a6d2ea', '#e2ecdc'], ['#4c86c0', '#7eb0d8', '#bcd8e2', '#f6e8c8']][ss] || ['#5c94cc', '#80b6e0', '#b8d8ea', '#e4e8d6']);
    if (o.sun && !sn) { P.ditherGlow(g, o.sun[0], o.sun[1], 26, '#fff4c8', 0.45); BGX.disc(g, o.sun[0], o.sun[1], 8, '#fff9de'); }
    const c = sn ? ['#dfe6ee', '#c6d0dc', '#a8b6c6'] : ss === 2 ? ['#fffaf0', '#f4ecdc', '#d4d4d4'] : ['#ffffff', '#eaf2f8', '#c4d6e4']; for (const [x, y, w, hh] of o.cl || []) P.cloud(g, x, y, w, hh, c[0], c[1], c[2]);
  };
  // ---------- 水邊：彎的岸、草坡、蘆葦、四季的柳樹、石堤、河邊的房子 ----------
  // 白天的顏色換成夜裡的：往深藍靠，亮的地方留一點月光
  P.nightTone = (c, k = 0.64) => P.mix(sh(c, -0.12), '#101b3a', k);
  // 草地五個顏色（由暗到亮）；下雪是積雪的顏色
  P.bankPal = (season, day, snow) => {
    if (snow) return P.snowPal(day);
    const T = [['#345a3c', '#467442', '#5f924a', '#80b058', '#aace74'], ['#244a34', '#33663c', '#478244', '#649e50', '#8ebc64'], ['#574a2e', '#766638', '#978242', '#b69c52', '#d4be76'], ['#4e483a', '#686048', '#857a5a', '#a2976e', '#beb28c']][season];
    return day ? T : T.map((c) => P.nightTone(c, 0.66));
  };
  // 柳葉五個顏色；冬天沒有葉子（回傳 null）
  P.willowPal = (season, day) => {
    const T = [['#3a6a38', '#548a42', '#74aa50', '#9ac868', '#c6e08c'], ['#1e4a32', '#2d653a', '#438346', '#62a056', '#90c276'], ['#5c5228', '#7e7030', '#a2903e', '#c4ae52', '#e2ce7a'], null][season];
    return !T ? null : day ? T : T.map((c, i) => P.mix(P.nightTone(c, 0.62), '#5f86a4', i === 4 ? 0.22 : 0));
  };
  // 水線不是平的岸：每一直排照自己的水線 yAt(x) 倒映下來
  P.flipAt = (g, yAt, h, o = {}) => {
    const { a = 0.7, amp = 1.4, tint = '#3c6482', ta = 0.35, x0 = 0, x1 = 320, y1 = 180, seed = 2, sq = 1 } = o, T = P.hex(tint);   // sq 大於 1：把比較高的景壓扁了映下來
    const im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d), Y = [];
    for (let x = 0; x < 320; x++) Y[x] = R0(yAt(x));
    for (let x = x0; x < x1; x++) {
      const hh = typeof h === 'function' ? h(x) : h;
      for (let k = 0; k < hh && Y[x] + k < y1; k++) {
        const yy = Y[x] + k, f = k / hh; if (yy < 0 || H(x >> 2, yy, seed + 3) < f * 0.42) continue;
        const fade = a * Math.pow(1 - f, 0.8), sx = cl(x + R0(Math.sin(yy * 1.15 + seed) * amp * (0.3 + f) + Math.sin(yy * 0.43 + seed * 2) * amp * 0.6 * f), 0, 319), sy = Y[sx] - 1 - R0(k * sq); if (sy < 0) continue;
        const i = (sy * 320 + sx) * 4, j = (yy * 320 + x) * 4;
        for (let c = 0; c < 3; c++) d[j + c] = d[j + c] * (1 - fade) + (s[i + c] * (1 - ta) + T[c] * ta) * fade;
      }
    }
    g.putImageData(im, 0, 0);
  };
  // 草坡、草地：top(x)、bot(x) 是上下兩條邊。遠的草短、近的草長；春夏有小花、秋天有落葉、下雪蓋雪只露幾根枯草
  P.bankGrass = (g, top, bot, o = {}) => {
    const { season = 1, day = true, snow, seed = 3, hz = 84, x0 = 0, x1 = 320, n = 1, soil = true, bloom = 1, tone, skip } = o;
    const sn = snow ? P.snowPal(day) : null, pal = o.pal || P.bankPal(season, day, snow), dry = (day ? ['#6e6450', '#94866a', '#bcae8c'] : ['#28303f', '#3a4456', '#566074']), nt = day ? (c) => c : (c) => P.nightTone(c, 0.56);
    const T = [], Bt = []; for (let x = 0; x < 320; x++) { T[x] = R0(top(x)); Bt[x] = R0(bot(x)); }
    let y0 = 180, y1 = 0; for (let x = x0; x < x1; x++) { y0 = Math.min(y0, T[x]); y1 = Math.max(y1, Bt[x]); }
    y0 = Math.max(0, y0); y1 = Math.min(180, y1);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (y < T[x] || y >= Bt[x]) continue;
      const k = Math.max(0.12, (y - hz) / (180 - hz)), wx = (x - 160) / k, z = 40 / k;
      let t = 0.47 + (N(wx * 0.035 + 50, z * 0.12, seed) - 0.5) * 0.62 + (N(x * 0.11, y * 0.3, seed + 1) - 0.5) * 0.36 + (y - T[x] < 2 ? 0.16 : 0);
      if (sn) t = 0.72 + (N(wx * 0.03 + 50, z * 0.13, seed) - N(wx * 0.03 + 49.9, z * 0.13 - 0.2, seed)) * 3 + (N(x * 0.08, y * 0.2, seed + 2) - 0.5) * 0.24;
      if (tone) t += tone(x, y);
      dot(g, x, y, pick(pal, t, x, y));
    }
    // 一叢一叢的草，由遠到近
    for (let y = y0 + 1; y < y1 + 1; y += 1) {
      const k = Math.max(0.1, (y - hz) / (180 - hz)), gap = (5 + k * 11) / n, len = 1.5 + k * 5.5;
      for (let i = 0, x = x0 - gap * H(y, 1, seed); x < x1; x += gap * (0.6 + H(i, y, seed + 2) * 0.9), i++) {
        const xx = R0(x); if (xx < 0 || xx > 319 || y <= T[xx] || y > Bt[xx] || (skip && skip(xx, y))) continue;
        const q = H(xx, y, seed + 4); if (q > (sn ? 0.16 : 0.44) * Math.min(1, 1.6 / Math.sqrt(k * 6 + 0.6))) continue;
        const m = sn ? 2 : 2 + R0(k * 3), L0 = len * (0.6 + H(xx, y, seed + 5) * 0.7);
        for (let b = 0; b < m; b++) {
          const lean = (b - (m - 1) / 2) * 0.42 + (H(xx + b, y, seed + 6) - 0.4) * 0.4, L = Math.max(1, R0(L0 * (1 - Math.abs(b - (m - 1) / 2) / (m + 1)))), bx = xx + R0((b - (m - 1) / 2) * (0.8 + k));
          for (let j = 0; j < L; j++) { const u = j / L, px = R0(bx + lean * j * u * 1.5); dot(g, px, y - j, sn ? (u > 0.7 && b === 0 ? sn[4] : dry[u > 0.5 ? 2 : u > 0.2 ? 1 : 0]) : pal[u > 0.72 ? 4 : u > 0.4 ? 3 : u > 0.15 ? 2 : 0]); }
        }
        const z = H(xx, y, seed + 8);
        if (!sn && bloom && z > 1 - 0.12 * bloom && k > 0.16) {
          const c = season === 0 ? [['#ffd0dc', '#f6e27a'], ['#ffffff', '#f2c84a'], ['#d8b8f0', '#fff0a0']] : season === 1 ? [['#ffffff', '#f2c84a'], ['#f0d860', '#c88a2a'], ['#c8a0e8', '#fff0a0']] : season === 2 ? [['#f0a040', '#c85a24'], ['#d85a2c', '#8e3018']] : null;
          if (c) { const q2 = c[Math.floor(H(xx, y, seed + 9) * c.length)], fy = season === 2 ? y : y - R0(L0) - 1; if (k > 0.45 && season !== 2) { rr(g, xx - 1, fy, 3, 1, nt(q2[0])); dot(g, xx, fy - 1, nt(q2[0])); dot(g, xx, fy + 1, nt(q2[0])); dot(g, xx, fy, nt(q2[1])); } else if (season === 2) { rr(g, xx - 1, fy, k > 0.4 ? 3 : 2, 1, nt(q2[0])); if (k > 0.4) dot(g, xx + 1, fy + 1, nt(q2[1])); } else dot(g, xx, fy, nt(q2[0])); }
        }
      }
    }
    if (soil) {   // 靠水的那一邊：泥土的斷面、幾塊石頭
      const e = day ? (sn ? '#8a8478' : '#7e6646') : '#252632', ep = ramp(e), st = ramp(day ? '#9a968c' : '#3c4456');
      for (let x = x0; x < x1; x++) { const b = Bt[x]; if (b <= T[x] || b > 181) continue; const h = 2 + R0(N(x * 0.09, 3, seed) * 2.4); for (let j = 0; j < h; j++) dot(g, x, b - h + j, pick(ep, 0.62 - j / h * 0.5 + (N(x * 0.3, j, seed) - 0.5) * 0.5, x, b + j)); if (sn) { dot(g, x, b - h, sn[4]); if (N(x * 0.2, 5, seed) > 0.4) dot(g, x, b - h + 1, sn[2]); } }
      for (let i = 0; i < (x1 - x0) / 9; i++) { const x = R0(x0 + H(i, 21, seed) * (x1 - x0)), b = Bt[cl(x, 0, 319)], k = Math.max(0.12, (b - hz) / (180 - hz)), w = 2 + R0(H(i, 22, seed) * 7 * (k + 0.2)), h = Math.max(1, R0(w * 0.55)); if (b > 180 || b <= T[cl(x, 0, 319)]) continue; for (let j = 0; j < h; j++) { const ww = R0(w * Math.sqrt(1 - Math.pow(1 - (j + 1) / h, 2) * 0.8)); for (let q = 0; q < ww; q++) dot(g, x - (ww >> 1) + q, b - h + j, pick(st, 0.86 - j / h * 0.5 - q / ww * 0.36, x + q, b + j)); } if (sn) rr(g, x - (w >> 1) + 1, b - h - 1, Math.max(1, w - 2), 1, sn[4]); }
    }
  };
  // 蘆葦：一根一根，葉子往旁邊彎，頂上有穗。glow(x, y) 回傳 0～1，旁邊有燈時染成暖色
  P.reedBed = (g, x0, x1, yAt, o = {}) => {
    const { season = 1, day = true, snow, h = 22, n = R0((x1 - x0) / 2), seed = 5, glow, deep = 3, plume = 1 } = o, sn = snow ? P.snowPal(day) : null;
    const C = o.stalk || (season === 3 || snow ? ['#5e503a', '#847252', '#ae9a70', '#d2c294'] : season === 2 ? ['#6a562e', '#94793a', '#c0a04e', '#e4cc80'] : season === 0 ? ['#386438', '#528644', '#78aa54', '#a6cc74'] : ['#2a5434', '#3c723e', '#58924c', '#84b464']);
    const tp = (c, x, y) => (day || glow ? tn(c, x, y) : P.mix(c, '#7f97cc', season === 2 ? 0.4 : 0.62));   // 穗子在月光下比較亮
    const PL = season === 0 ? null : season === 1 ? ['#7a6a52', '#a48c6c', '#ccb48c'] : ['#a08a6a', '#ceb890', '#f0e4c6'], tn = (c, x, y) => { let q = day ? c : P.nightTone(c, 0.6); if (glow) { const w = glow(x, y); if (w > 0.03) q = P.mix(q, P.mix(c, '#ffb858', 0.4), Math.min(0.92, w)); } return q; };
    for (let i = 0; i < n; i++) {
      const r = i / n, x = x0 + H(i, 1, seed) * (x1 - x0), xc = cl(R0(x), 0, 319), yb = yAt(xc) + r * deep, L = h * (0.55 + H(i, 3, seed) * 0.6), wind = 0.1 + (H(i, 4, seed) - 0.5) * 0.34, tone = H(i, 5, seed);
      const px = (k) => x + wind * k * (0.4 + k / L * 0.8);
      for (let k = 0; k < L; k++) { const xx = R0(px(k)), yy = R0(yb - k); dot(g, xx, yy, tn(C[cl(Math.floor(tone * 2 + k / L * 1.7), 0, 3)], xx, yy)); }
      const m = 2 + Math.floor(H(i, 6, seed) * 2.4);
      for (let b = 0; b < m; b++) {   // 葉子
        const k0 = L * (0.16 + b * 0.22 + H(i, 7 + b, seed) * 0.1), s = (b + i) & 1 ? 1 : -1, W = h * (0.24 + H(i, 11 + b, seed) * 0.2);
        for (let j = 1; j < W; j++) { const u = j / W, xx = R0(px(k0) + s * j * 0.8), yy = R0(yb - k0 - j * 1.1 + u * u * W * 1.1); dot(g, xx, yy, tn(C[cl(Math.floor(1 + tone + (1 - u) * 1.3), 0, 3)], xx, yy)); if (sn && u > 0.36 && u < 0.7 && H(i, b, seed + 31) > 0.62) dot(g, xx, yy - 1, sn[4]); }
      }
      if (PL && H(i, 15, seed) > 0.36) {   // 穗子，順著風垂下來
        const tx = px(L), ty = yb - L, s = wind >= 0 ? 1 : -1, l = (4 + H(i, 16, seed) * 4 * h / 22) * plume;
        for (let j = 0; j < l; j++) { const u = j / l, xx = R0(tx + s * j * 0.7), yy = R0(ty - 2 + u * u * 4), w = u < 0.25 || u > 0.8 ? 1 : 2; for (let q = 0; q < w; q++) dot(g, xx, yy + q, tp(PL[q ? 0 : u < 0.6 ? 2 : 1], xx, yy)); if (sn && u < 0.7) dot(g, xx, yy - 1, sn[4]); }
      }
    }
  };
  // 四季的柳樹：彎的老幹、傘一樣的樹冠、長短不一垂下來的柳條（冬天只剩枝子）。lean 往哪邊斜（1 右、-1 左），drop 柳條最低垂到哪裡
  P.riverWillow = (g, x, y, h, o = {}) => {
    const { season = 1, day = true, snow, seed = 1, lean = 1, drop = y + 2, n = R0(h * 1.05), wide = 1 } = o, sn = snow ? P.snowPal(day) : null, leaf = snow ? null : P.willowPal(season, day);
    const bark = day ? '#5e4836' : '#241f28', rnd = (i, k) => H(i, k, seed), s = lean, tw = Math.max(3, h * 0.085);
    const tx = x + s * h * 0.17, ty = y - h * 0.62, W = h * 0.62 * wide;   // 樹冠中心
    for (const d of [-1, 1]) P.limb(g, [[x + d * tw * 0.4, y - 3], [x + d * tw * 1.2, y]], tw * 0.6, 1, bark);
    P.limb(g, [[x, y], [x - s * h * 0.03, y - h * 0.2], [x + s * h * 0.05, y - h * 0.42], [tx, ty]], tw, tw * 0.62, bark);
    const arms = [[-0.62, -0.02], [0.66, 0.0], [-0.34, -0.17], [0.4, -0.19], [0.14, -0.25]], tips = [];
    arms.forEach(([dx, dy], i) => { const ex = tx + dx * W, ey = ty + dy * h; P.limb(g, [[tx - s * h * 0.03, ty + h * 0.07 * (1 - Math.abs(dx))], [tx + dx * W * 0.5, ty + dy * h * 0.7 - h * 0.06], [ex, ey]], tw * 0.5, 1, bark); tips.push([ex, ey]); if (sn) for (let k = 0; k <= 12; k++) { const u = k / 12, xx = R0(tx + (ex - tx) * u), yy = R0(ty + (ey - ty) * u - h * 0.05 * Math.sin(u * Math.PI)); if (Math.abs(ey - ty) < Math.abs(ex - tx) * 1.2 && H(xx, yy, seed) > 0.25) rr(g, xx, yy - 2, 2, 1, sn[4]); } });
    if (leaf) P.foliage(g, [[-0.78, 0.02, 0.3, 0.1], [0.8, 0.03, 0.3, 0.1], [-0.42, -0.1, 0.4, 0.13], [0.46, -0.1, 0.4, 0.12], [0.02, -0.17, 0.44, 0.13], [-0.16, -0.05, 0.4, 0.1], [0.26, -0.03, 0.36, 0.09]].map(([a, b, c, d]) => [tx + a * W, ty + b * h - h * 0.05, c * W, d * h]), leaf, seed);
    const nt = sn ? (day ? '#6a5848' : '#2c2a36') : season === 3 ? (day ? '#7a6650' : '#2c2a36') : null;
    for (let i = 0; i < n; i++) {
      if (nt && i % 5 < 2) continue;   // 葉子掉光了，看起來稀一點
      const u = i / (n - 1), a = (u * 2 - 1), arch = Math.sqrt(Math.max(0, 1 - a * a)), front = i % 3 === 0, sx = tx + a * W * 1.06 + (rnd(i, 1) - 0.5) * 3, sy = ty - h * 0.02 - arch * h * 0.13 + (rnd(i, 2) - 0.3) * 5;
      const full = drop - sy, len = full * (0.42 + Math.pow(rnd(i, 3), 0.8) * 0.62) * (0.8 + arch * 0.2), wind = 0.0022 + rnd(i, 4) * 0.002, ph = rnd(i, 5) * 6;
      for (let k = 0; k < len; k++) {
        const xx = R0(sx + Math.sin(k * 0.13 + ph) * 1.3 + k * k * wind * 0.9), yy = R0(sy + k), v = k / len; if (yy >= 180) break;
        if (nt) { if (v > 0.7 && (k & 1)) continue; dot(g, xx, yy, sn && k < 9 && k % 3 === i % 3 ? sn[4] : v < 0.35 ? sh(nt, -0.14) : i % 2 ? nt : sh(nt, 0.14)); continue; }
        if (v > 0.86 && ((k + i) & 1)) continue;
        dot(g, xx, yy, leaf[front ? (k % 6 === 0 ? 4 : 3) : i % 3 === 1 ? 2 : 1]);
        if (k > 3 && k % 5 === i % 5) dot(g, xx + ((k + i) & 2 ? 1 : -1), yy, leaf[front ? 3 : 1]);
      }
    }
  };
  // 石砌的河堤：一排一排條石，最上面是壓頂石，靠水的幾排潮濕、長青苔。steps [[x, 寬]…] 在那裡開一道下到水邊的石階
  P.quayWall = (g, x0, x1, y0, y1, c, o = {}) => {
    const { day = true, snow, seed = 4, rh = 5, bw = 14, steps = [], moss = day ? '#5e7a4a' : '#1e3230', cap = 3 } = o, pal = ramp(c), sn = snow ? P.snowPal(day) : null;
    for (let y = y0; y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      const j = y - y0 - cap, row = Math.floor(j / rh), fy = j - row * rh; let t;
      if (j < 0) { const w = bw * 1.7, b = Math.floor((x + seed * 5) / w), fx = x + seed * 5 - b * w; t = (y === y0 ? 0.92 : 0.7) + (H(b, 1, seed) - 0.5) * 0.2 - (fx < 1 ? 0.5 : 0) - (y === y0 + cap - 1 ? 0.42 : 0); } else {
        const sft = H(row, 2, seed) * bw, b = Math.floor((x + sft) / bw), jx = (H(b, row, seed + 3) - 0.5) * bw * 0.5, b2 = x + sft - b * bw < bw / 2 + jx ? b * 2 : b * 2 + 1, e = Math.abs(x + sft - b * bw - bw / 2 - jx);
        t = 0.5 + (H(b2, row, seed) - 0.5) * 0.34 + (N(x * 0.2, y * 0.3, seed) - 0.5) * 0.26; if (fy === 0) t += 0.16; if (fy >= rh - 1) t = 0.1; if (e < 0.6 || x + sft - b * bw < 1) t = 0.1; if (j < 2) t -= 0.24;
        const wet = (y - y0) / (y1 - y0); if (wet > 0.55) t -= (wet - 0.55) * 0.5;
      }
      let col = pick(pal, t, x, y); if (j > 0 && N(x * 0.12, y * 0.22, seed + 6) > 0.66 - (y - y0) / (y1 - y0) * 0.16 && t > 0.15) col = P.mix(col, moss, 0.6);
      if (sn && (y === y0 || (y === y0 + 1 && N(x * 0.2, 1, seed) > 0.4))) col = sn[y === y0 ? 4 : 3];
      dot(g, x, y, col);
    }
    for (const [sx, w] of steps) for (let i = 0, y = y0; y < y1; i++, y += 3) { const e = Math.min(4, i); rr(g, sx - e, y, w + e * 2, 3, sh(c, 0.02 - i * 0.05)); rr(g, sx - e, y, w + e * 2, 1, sn ? sn[4] : sh(c, 0.3 - i * 0.05)); rr(g, sx - e, y + 2, w + e * 2, 1, sh(c, -0.42)); }
  };
  // 河邊的房子（正面）：x 左邊、y 牆腳、w 寬、h 牆高。wall 'plaster' 白牆／'planks' 木板牆，two 有二樓，gable 兩邊是馬頭牆，lit 點了燈，shop 樓下是店面
  P.riverHouse = (g, x, y, w, h, o = {}) => {
    const { day = true, snow, lit = !day, wall = 'plaster', c = wall === 'plaster' ? '#e2d8c4' : '#8a6444', tile = '#4e5466', two = h > 24, gable, shop, seed = 1, rh = R0(5 + h * 0.18), lamp, awning } = o;
    const sn = snow ? P.snowPal(day) : null, nt = (q, k) => (day ? q : P.nightTone(q, k)), wc = nt(c, 0.7), tc = nt(tile, 0.7), bc = nt('#6a4a30', 0.7), bp = ramp(bc), win = nt('#cbbd98', 0.72), top = y - h;
    if (wall === 'plaster') P.plaster(g, x, top, x + w, y, wc, { seed, eave: 3, damp: 4, dampC: nt('#7c8674', 0.6), brick: seed % 3 === 0 ? nt('#a8745a', 0.7) : null }); else P.planks(g, x, top, x + w, y, wc, { bw: 4, seed, eave: 3 });
    const col = (cx, a, b) => { rr(g, cx, a, 2, b - a, bp[2]); rr(g, cx, a, 1, b - a, bp[4]); }, beam = (yy) => { rr(g, x, yy, w, 2, bp[2]); rr(g, x, yy, w, 1, bp[4]); rr(g, x, yy + 2, w, 1, bp[0]); };
    const mid = two ? R0(top + h * 0.5) : top; col(x, top, y); col(x + w - 2, top, y);
    if (two) {   // 二樓一排格子窗
      const n = Math.max(1, Math.floor((w - 6) / 11)), gw = (w - 4) / n, wh = Math.max(4, R0(h * 0.5) - 8); beam(mid);
      for (let i = 0; i < n; i++) { const wx = R0(x + 2 + gw * i + (gw - 7) / 2), on = lit && H(i, seed, 6) > 0.34; P.lattice(g, wx, top + 4, 7, wh, { c: bc, paper: win, lit: on, k: H(i, seed, 7) > 0.6 ? 'bar' : 'grid' }); if (on) P.ditherGlow(g, wx + 3, top + 6, 10, '#ffb860', 0.26); }
    }
    // 一樓：門和窗，或是一整排門板拆下來的店面
    const a = mid + (two ? 3 : 4), dh = y - a - 1, dw = Math.max(6, R0(dh * 0.62)), dx = x + R0((w - dw) * (0.28 + H(seed, 3, 1) * 0.44));
    if (shop) { const sx = x + 4, sw = w - 8; rr(g, sx, a, sw, y - a, lit ? '#c07a38' : nt('#2a1e18', 0.5)); if (lit) for (let j = 0; j < y - a; j++) for (let i = 0; i < sw; i++) dot(g, sx + i, a + j, pick(['#7a4222', '#b87038', '#eeb060', '#ffdc98'], 1 - Math.abs(i - sw / 2) / sw - j / (y - a) * 0.3, sx + i, a + j)); rr(g, sx, a, sw, 1, bp[0]); rr(g, sx, y - 6, sw, 1, bp[5]); rr(g, sx, y - 5, sw, 5, bp[2]); for (let i = 3; i < sw; i += 6) rr(g, sx + i, y - 5, 1, 5, bp[1]); for (let i = 0; i < sw - 4; i += 5) { const q = nt(['#c8803a', '#8aa848', '#d8c890', '#b8483a'][Math.floor(H(i, seed, 9) * 4)], 0.4); rr(g, sx + 1 + i, y - 8, 4, 2, q); rr(g, sx + 1 + i, y - 8, 3, 1, sh(q, 0.3)); } if (lit) P.ditherGlow(g, x + w / 2, y - 6, w * 0.6, '#ffb050', 0.3); } else {
      P.doors(g, dx, a + 2, dw, dh - 1, nt('#7a4a2e', 0.66), { lit: 0, seed, ring: nt('#d8a848', 0.4) });
      const wx = dx - x > w / 2 ? x + 5 : x + w - 12, on = lit && H(seed, 4, 2) > 0.3; if (Math.abs(wx - dx) > 9) { P.lattice(g, wx, a + 3, 7, Math.max(4, dh >> 1), { c: bc, paper: win, lit: on }); if (on) P.ditherGlow(g, wx + 3, a + 6, 12, '#ffb860', 0.3); }
    }
    if (two && awning !== false) { P.tiles(g, x - 2, x + w + 2, mid - 1, mid + 3, tc, { inset: 2, curl: 1, pitch: 3, seed: seed + 4, snow: sn, ridge: false }); }
    P.tiles(g, x - 3, x + w + 3, top - rh, top, tc, { inset: gable ? 0 : 4, curl: gable ? 0 : 2, pitch: 4, seed, snow: sn });
    if (gable) for (const s of [0, 1]) for (let i = 0; i < 2; i++) { const gw = 5 - i * 2 + 1, gx = s ? x + w + 2 - gw : x - 3, gy = top - rh + 2 - (1 - i) * -3 - 4 + (i ? -3 : 0); rr(g, gx, gy, gw, top - gy + 3, s ? sh(wc, -0.2) : sh(wc, 0.06)); rr(g, gx - 1, gy - 1, gw + 2, 2, sh(tc, -0.2)); rr(g, gx - 1, gy - 2, gw + 2, 1, sn ? sn[4] : sh(tc, 0.3)); }
    if (lamp) { const lx = dx + dw + 5, ly = a + 1; rr(g, lx, ly - 1, 1, 2, bp[0]); rr(g, lx - 1, ly + 1, 3, 4, day ? '#c8382a' : '#f07038'); rr(g, lx - 1, ly + 1, 1, 4, day ? '#f07858' : '#ffd080'); if (!day) P.ditherGlow(g, lx, ly + 3, 11, '#ff9a48', 0.4); }
  };
  // 燈照在東西上：原本的顏色跟著變亮變暖，木紋、草葉都還看得到（不是蓋一層點點）。r 照多遠、k 多亮、sq 上下壓扁多少、inside(x, y) 限定範圍
  P.lampLight = (g, x, y, r, o = {}) => {
    const { c = '#ffb050', k = 1, sq = 1, inside } = o, C = P.hex(c), x0 = Math.max(0, R0(x - r)), y0 = Math.max(0, R0(y - r / sq)), w = Math.min(320, R0(x + r)) - x0, h = Math.min(180, R0(y + r / sq)) - y0; if (w < 1 || h < 1) return;
    const im = g.getImageData(x0, y0, w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const q = Math.hypot(x0 + i - x, (y0 + j - y) * sq) / r; if (q >= 1) continue; const p = (j * w + i) * 4; if (d[p + 3] < 200 || (inside && !inside(x0 + i, y0 + j))) continue;
      const hi = Math.max(d[p], d[p + 1], d[p + 2]) / 255, f = Math.floor(Math.pow(1 - q, 1.4) * 7 + BAY[((y0 + j) & 3) * 4 + ((x0 + i) & 3)] / 16) / 7 * k * Math.pow(1 - hi, 0.6); if (f <= 0) continue;   // 本來就亮的（燈、月光）不再加，才不會過曝
      for (let m = 0; m < 3; m++) d[p + m] = Math.min(255, d[p + m] * (1 + f * 1.7 * C[m] / 255) + C[m] * f * 0.11);
    }
    g.putImageData(im, x0, y0);
  };
  // 走出來的土路：mid(x) 路的中間、half(x) 半寬。邊緣跟草地一點一點混在一起，中間兩道車轍，下雪的時候露出踩過的泥
  P.trail = (g, mid, half, o = {}) => {
    const { day = true, snow, seed = 3, c = '#b8986a', x0 = 0, x1 = 320 } = o, pal = ramp(day ? (snow ? '#a89c8c' : c) : P.nightTone(c, 0.66)), st = ramp(day ? '#a49c8c' : '#4a5264');
    for (let x = x0; x < x1; x++) {
      const m = mid(x), hw = half(x);
      for (let y = Math.max(0, R0(m - hw - 3)); y < Math.min(180, m + hw + 3); y++) {
        const v = (y - m) / hw, e = 1 - Math.abs(v) + (N(x * 0.16, y * 0.5, seed) - 0.5) * 0.7 + (snow ? -0.42 + (N(x * 0.05, y * 0.2, seed + 9) - 0.5) * 0.7 : 0); if (e < BAY[(y & 3) * 4 + (x & 3)] / 16 * 0.36) continue;
        const rut = Math.min(Math.abs(v + 0.4), Math.abs(v - 0.42)); let t = 0.56 + (N(x * 0.07, y * 0.3, seed + 1) - 0.5) * 0.5 + (N(x * 0.4, y * 0.7, seed + 2) - 0.5) * 0.22; if (rut < 0.13) t -= 0.24; else if (rut < 0.24) t += 0.12; dot(g, x, y, pick(pal, t, x, y));
      }
    }
    for (let i = 0; i < (x1 - x0) / 7; i++) { const x = R0(x0 + H(i, 1, seed) * (x1 - x0)), y = R0(mid(x) + (H(i, 2, seed) - 0.5) * half(x) * 1.7), w = 1 + R0(H(i, 3, seed) * 2.4); rr(g, x, y, w, 1, snow && w > 2 ? snow[4] : st[4]); rr(g, x, y + 1, w, 1, st[1]); }   // 小石子
  };
  // 有厚度的形狀（木雕、布、毛）：pts 外形的點，自動接成圓滑的線（點的第三個數字寫 1 就是尖角）。朝左上的邊亮、朝右下的邊暗
  // r 邊緣多厚、k 明暗差多少、base 中間多亮、line 右下描一圈暗線；tex(x, y, 亮度, 離邊緣多遠) 可以加紋路，回傳數字就換成那個亮度、回傳顏色就直接畫那個顏色
  P.reliefShape = (g, pts, pal, o = {}) => {
    const { r = 5, k = 0.42, base = 0.5, tex, line = 1 } = o, Q = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2.4));
      const t1 = b[2] ? [(c[0] - b[0]) * 0.5, (c[1] - b[1]) * 0.5] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], t2 = c[2] ? [(c[0] - b[0]) * 0.5, (c[1] - b[1]) * 0.5] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
      for (let j = 0; j < m; j++) { const u = j / m, u2 = u * u, u3 = u2 * u, h1 = 2 * u3 - 3 * u2 + 1, h2 = u3 - 2 * u2 + u, h3 = 3 * u2 - 2 * u3, h4 = u3 - u2; Q.push([b[0] * h1 + t1[0] * h2 + c[0] * h3 + t2[0] * h4, b[1] * h1 + t1[1] * h2 + c[1] * h3 + t2[1] * h4]); }
    }
    const N2 = Q.length; let y0 = 1e9, y1 = -1e9; for (const q of Q) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(179, Math.ceil(y1)); y++) {
      const X = [], yc = y + 0.5; for (let i = 0; i < N2; i++) { const a = Q[i], b = Q[(i + 1) % N2]; if ((a[1] <= yc) !== (b[1] <= yc)) X.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b);
      for (let s = 0; s + 1 < X.length; s += 2) for (let x = Math.max(0, Math.ceil(X[s] - 0.5)); x + 0.5 < X[s + 1] && x < 320; x++) {
        let bd = 1e9, bx = 0, by = 0; for (let i = 0; i < N2; i++) { const a = Q[i], b = Q[(i + 1) % N2], ex = b[0] - a[0], ey = b[1] - a[1], u = cl(((x + 0.5 - a[0]) * ex + (yc - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = x + 0.5 - a[0] - ex * u, dy = yc - a[1] - ey * u, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; bx = dx; by = dy; } }
        const D = Math.sqrt(bd) || 0.01, st = Math.max(0, 1 - D / r), li = st * (0.55 * bx + 0.83 * by) / D; let t = base + k * li; if (line && D < 1 && li < -0.2) t = 0.02; if (tex) { const q = tex(x, y, t, D); if (typeof q === 'string') { dot(g, x, y, q); continue; } t = q; } dot(g, x, y, pick(pal, t, x, y));
      }
    }
  };
  // 石板地：一塊一塊大小不一的石板，越近越大，邊緣磨圓了，縫裡長一點草
  P.flagstones = (g, y0, c, o = {}) => {
    const { y1 = 180, x0 = 0, x1 = 320, vx = 160, hz = y0 - 60, tw = 30, th = 0.36, seed = 4, moss, snow, inside, tone } = o, pal = ramp(c);
    for (let y = y0; y < y1; y++) {
      const k = (y - hz) / (180 - hz), z = 1 / k / th * 1.0, row = Math.floor(z), fz = (z - row) / (1 / (k * k * (180 - hz)) / th);   // fz：離後面那條縫幾格
      for (let x = x0; x < x1; x++) {
        if (inside && !inside(x, y)) continue;
        const wx = (x - vx) / k + 5000 + H(row, 3, seed) * tw, b0 = Math.floor(wx / tw), j = (H(b0, row, seed + 1) - 0.5) * tw * 0.44, b = wx - b0 * tw < tw / 2 + j ? b0 * 2 : b0 * 2 + 1, e0 = Math.min(Math.abs(wx - b0 * tw - tw / 2 - j), wx - b0 * tw, tw - wx + b0 * tw) * k, left = Math.min(wx - b0 * tw - tw / 2 - j > 0 ? wx - b0 * tw - tw / 2 - j : 99, wx - b0 * tw) * k;
        let t = 0.54 + (H(b, row, seed + 2) - 0.5) * 0.3 + (N(wx * 0.12, z * 5, seed + 3) - 0.5) * 0.36 + (N(x * 0.4, y * 0.6, seed + 4) - 0.5) * 0.16; const gap = e0 < 0.7 || fz < 1;
        if (gap) t = 0.08; else if (left < 1.8) t += 0.14; else if (fz < 2) t -= 0.12; if (z - row > 0.9 && !gap) t += 0.12; if (tone) t += tone(x, y);
        let col = pick(pal, t, x, y); if (gap && moss && N(x * 0.13, y * 0.4, seed + 6) > 0.56) col = moss;
        if (snow) { const q = N(x * 0.035, y * 0.11, seed + 11) * 0.62 + N(x * 0.12, y * 0.3, seed + 12) * 0.3; if (q > 0.36 && !gap) col = pick(snow, cl((q - 0.36) * 2.6 + 0.3, 0, 0.99), x, y); }
        dot(g, x, y, col);
      }
    }
  };
  // 對岸的一排：後面的樹叢、河邊的房子、柳樹、石堤（堤頂 y、厚 wh）。houses [[x, 寬, 高, 設定]…]、willows [[x, 高, seed]…]
  P.townRow = (g, y, o = {}) => {
    const { day = true, snow, season = 1, houses = [], willows = [], wh = 7, wall = day ? '#a49a8c' : '#343c52', bush = 1, steps = [], seed = 3 } = o, S = { day, snow, season }, sn = snow ? P.snowPal(day) : null;
    const lf = sn ? (day ? ['#5c6c74', '#7e909a', '#a6b6c2', '#ccd8e2', '#f0f5fa'] : ['#1c2838', '#2a3a4e', '#40546c', '#5c7490', '#8098b4']) : P.leafPal('green', season, day) || P.bankPal(season, day);
    if (bush) for (let i = 0; i < 15; i++) { const x = i * 23 + H(i, 1, seed) * 14, r = 9 + H(i, 2, seed) * 7; P.foliage(g, [[x, y - 8 - r * 0.5, r * 1.2, r]], lf.map((c) => P.mix(c, day ? '#a8c0c4' : '#1c2c48', 0.3)), seed + i); }
    houses.forEach(([x, w, h, k]) => P.riverHouse(g, x, y + 1, w, h, { ...S, ...k }));
    willows.forEach(([x, h, sd]) => P.riverWillow(g, x, y + 2, h, { ...S, seed: sd, lean: sd & 1 ? 1 : -1, drop: y + 1 }));
    P.quayWall(g, 0, 320, y, y + wh, wall, { day, snow: sn, seed, rh: 4, bw: 12, cap: 2, steps });
  };
  // 一座拱起來的石橋（遠遠的、從旁邊看）：x0～x1、橋腳水線 y、中間拱多高 rise
  P.humpBridge = (g, x0, x1, y, rise, c, o = {}) => {
    const { day = true, snow, seed = 5, rail = 7 } = o, pal = ramp(c), hp = ramp(sh(c, 0.12)), sn = snow ? P.snowPal(day) : null, W = x1 - x0, cx = (x0 + x1) / 2, a = W * 0.29, b = rise + 1, top = (x) => y - 5 - rise * Math.pow(Math.sin(cl((x - x0) / W, 0, 1) * Math.PI), 0.9);
    for (let x = x0; x <= x1; x++) {
      const t0 = R0(top(x));
      for (let yy = t0; yy < y; yy++) {
        const q = Math.hypot((x + 0.5 - cx) / a, (y - yy - 0.5) / b); if (q < 1) { const un = Math.hypot((x + 0.5 - cx - 3) / a, (y - yy - 0.5) / b); if (un > 1) dot(g, x, yy, pal[0]); continue; }
        const ring = Math.hypot((x + 0.5 - cx) / (a + 3), (y - yy - 0.5) / (b + 3)) < 1, row = (yy - t0) >> 2, bx = Math.floor((x + (row & 1) * 5) / 10); let t = 0.5 + (H(bx, row, seed) - 0.5) * 0.3 + (N(x * 0.2, yy * 0.3, seed) - 0.5) * 0.24 - (x - x0) / W * 0.12; if ((yy - t0) % 4 === 3 || (x + (row & 1) * 5) % 10 === 0) t -= 0.3;
        if (ring) { const th = Math.atan2((y - yy) / b, (x - cx) / a) / Math.PI * 13; t = 0.66 + (H(Math.floor(th), 2, seed) - 0.5) * 0.3 - (th - Math.floor(th) < 0.2 ? 0.44 : 0); } if (yy === t0) t = 0.95; else if (yy === t0 + 1) t = 0.62; else if (yy === t0 + 2) t = 0.2; dot(g, x, yy, pick(ring ? hp : pal, t, x, yy));
      }
      if (sn && N(x * 0.2, 2, seed) > 0.2) dot(g, x, t0 - 1, sn[4]);
      dot(g, x, t0 - rail, pal[4]); dot(g, x, t0 - rail + 1, pal[2]); dot(g, x, t0 - 2, pal[2]); const m = (x - x0) % 9; if (m > 2 && m < 8) for (let k = 3; k < rail - 1; k++) if (m === 3 || m === 7 || k === rail - 2) dot(g, x, t0 - k, pal[1]); if (sn) dot(g, x, t0 - rail - 1, sn[4]);
    }
    for (let x = x0; x <= x1; x += 9) { const t0 = R0(top(x)); for (let k = 0; k < rail + 2; k++) { dot(g, x, t0 - k, pal[4]); dot(g, x + 1, t0 - k, pal[1]); } dot(g, x, t0 - rail - 2, pal[5]); dot(g, x + 1, t0 - rail - 2, pal[3]); if (sn) rr(g, x, t0 - rail - 3, 2, 1, sn[4]); }
  };
  // 下到水邊的石階：中間 x、最下面一級 y0、每一級高 sh2、共 n 級；越近越寬
  P.waterSteps = (g, x, y0, n, w0, dw, sh2, c, o = {}) => {
    const { day = true, snow, seed = 2 } = o, pal = ramp(c), sn = snow ? P.snowPal(day) : null, ms = day ? '#6a8450' : '#223a36';
    for (let i = 0; i < n; i++) { const w = w0 + i * dw, y = y0 + i * sh2, xa = R0(x - w / 2); for (let j = 0; j < sh2; j++) for (let k = 0; k < w; k++) { const X = xa + k, tread = j < sh2 - 2, bl = Math.floor((k + i * 7) / 17); let t = tread ? 0.76 + (H(bl, i, seed) - 0.5) * 0.24 + (N(X * 0.16, (y + j) * 0.5, seed) - 0.5) * 0.3 : 0.24; if (j === 0) t += 0.14; if ((k + i * 7) % 17 === 0) t -= 0.36; if (k === 0) t += 0.1; if (k >= w - 2) t -= 0.2; let col = pick(pal, t, X, y + j); if (!tread && N(X * 0.2, y, seed + 4) > 0.6) col = ms; if (sn && tread && N(X * 0.09, (y + j) * 0.4, seed + 7) > 0.42) col = pick(sn, 0.7 + N(X * 0.2, y, 3) * 0.3, X, y + j); dot(g, X, y + j, col); } }
  };
  // 彎彎的小溪：水順著兩條岸線流。ya(x) 上岸、yb(x) 下岸的水線；c6 由暗到亮六色；bed 靠近腳邊水淺，看得到溪底的石頭；lit 月光 {x, c, w}
  P.brook = (g, ya, yb, c6, o = {}) => {
    const { seed = 5, x0 = 0, x1 = 320, bed = '#9aa090', n = 1, amp = 1, lit } = o, bp = bed ? ramp(P.mix(bed, c6[2], 0.42)) : null, A = [], Bt = []; for (let x = 0; x < 320; x++) { A[x] = R0(ya(x)); Bt[x] = R0(yb(x)); }
    for (let x = x0; x < x1; x++) {
      const a = A[x], h = Math.max(1, Bt[x] - a);
      for (let y = a; y < Bt[x]; y++) {
        const u = (y - a) / h; let t = 0.46 + ((N(x * 0.03 + u * 2.2, u * 5, seed) - 0.5) * 0.62 + (N(x * 0.1, u * h * 0.7, seed + 1) - 0.5) * 0.46) * amp + (u - 0.5) * 0.1; if (y - a < 4) t -= 0.28 - (y - a) * 0.07;
        let c = pick(c6, t, x, y);
        if (bp && u > 0.56) { const cw = 5 + u * 4, row = Math.floor((y - a) / 2.4), cx = Math.floor((x + H(row, 3, seed) * 9) / cw), q = H(cx, row, seed + 5), fx = (x + H(row, 3, seed) * 9) / cw - cx, fy = (y - a) / 2.4 - row; if (q > 1.18 - u * 0.72 && fx > 0.14 && fx < 0.9) c = pick(bp, 0.5 + (q - 0.7) * 0.7 - fy * 0.34 - fx * 0.2 + (t - 0.46) * 0.6, x, y); }
        dot(g, x, y, c);
      }
    }
    for (let i = 0; i < (x1 - x0) * 0.5 * n; i++) {   // 順著水流的長波紋
      const u = 0.06 + H(i, 1, seed) * 0.9, x = R0(x0 + H(i, 2, seed) * (x1 - x0)), l = 3 + H(i, 3, seed) * 13 * (0.5 + u), up = H(i, 4, seed) < 0.62; for (let k = 0; k < l; k++) { const xx = x + k; if (xx < x0 || xx >= x1) break; dot(g, xx, A[xx] + (Bt[xx] - A[xx]) * u + Math.sin(k * 0.34 + i) * 0.5, up ? c6[k > l * 0.28 && k < l * 0.7 ? 5 : 4] : c6[1]); }
    }
    if (lit) for (let x = Math.max(0, lit.x - 40); x < Math.min(320, lit.x + 40); x++) for (let y = A[x]; y < Bt[x]; y++) { const u = (y - A[x]) / (Bt[x] - A[x]), sp = lit.w * (0.6 + u * 0.7), d = Math.abs(x - lit.x + Math.sin(y * 1.7) * 2) / sp; if (d < 1 && H((x + (y & 1) * 2) >> 2, y, seed + 9) > 0.3 + d * 0.6) dot(g, x, y, d < 0.45 ? lit.c : P.mix(lit.c, c6[3], 0.4)); }
    for (let x = x0; x < x1; x++) { if (N(x * 0.16, 4, seed) > 0.4) dot(g, x, A[x], c6[4]); if (N(x * 0.12, 9, seed) > 0.36) dot(g, x, Bt[x] - 1, c6[5]); }   // 貼著岸的一道水光
  };
  // 一叢艾草：一枝一枝直直的，羽毛一樣的葉子往兩邊斜上去，翻過來的那一面灰白
  const MUG = ['....a....', '...bab...', '...a.b...', '..bscb...', '.ab.s.ba.', '...bsb...', '..bcscb..', 'aab.s.baa', '...bsb...', '.bbcscbb.', 'aa..s..aa', '..bbsbb..', '.bccsccb.', 'ab..s..ba', '..bcscb..', '....s....', '....s....'];
  P.mugwort = (g, x, y, h, o = {}) => {
    const { day = true, seed = 3 } = o, nt = (c) => (day ? c : P.nightTone(c, 0.56)), C = [['#4a6e4c', '#33523c', '#26402f', '#24392a'], ['#cfe0c2', '#7fa874', '#4e7650', '#3a5238'], ['#eef6e2', '#96bd86', '#5e8a58', '#46603e']].map((q) => q.map(nt)), dk = nt('#1e3a28');
    g.save(); g.globalAlpha = 0.34; rr(g, x - h * 0.62, y, h * 1.3, 2, dk); g.restore();
    [[-0.34, 0, 0.92], [0.36, 0, 0.9], [0.02, 0, 1.06], [-0.6, 1, 0.74], [0.6, 1, 0.76], [-0.2, 2, 0.9], [0.24, 2, 0.84]].forEach(([dx, k, q], i) => {   // 後面的暗、前面的亮
      const H0 = R0(h * q * (0.94 + H(i, x, seed) * 0.12)), px = R0(x + dx * h * 0.72), lean = dx * 0.24 + (H(i, x, seed + 1) - 0.5) * 0.12, w0 = cl(h / 15, 0.8, 1.15);
      for (let j = 0; j < H0; j++) { const row = MUG[Math.min(16, Math.floor(j / H0 * 17))], yy = y - H0 + 1 + j + (k > 1 ? 1 : 0), cx = px + lean * (H0 - j); for (let c = 0; c < 9; c++) { const ch = row[c]; if (ch === '.') { if (k && c > 1 && c < 7 && j > 3 && j < H0 - 3) dot(g, cx + (c - 4) * w0, yy, dk); continue; } dot(g, cx + (c - 4) * w0, yy, C[k]['abcs'.indexOf(ch)]); } }
    });
  };
  // 河灘：大大小小的鵝卵石鋪滿，越近越大；靠水那一邊是濕的。top(x) 是水邊
  P.shingle = (g, top, o = {}) => {
    const { day = true, snow, seed = 5, hz = 100, c = '#a4947e', y1 = 180 } = o, sn = snow ? P.snowPal(day) : null, nt = (q) => (day ? q : P.nightTone(q, 0.6)), sand = ramp(nt(c)), st = ['#9a948c', '#b8aa98', '#867a70', '#a8a4a0', '#c4b496', '#8a8c98'].map((q) => ramp(nt(q))), T = []; let y0 = y1; for (let x = 0; x < 320; x++) { T[x] = R0(top(x)); y0 = Math.min(y0, T[x]); }
    for (let x = 0; x < 320; x++) for (let y = T[x]; y < y1; y++) dot(g, x, y, pick(sand, 0.36 + (N(x * 0.3, y * 0.6, seed) - 0.5) * 0.4 + (N(x * 0.03, y * 0.1, seed + 1) - 0.5) * 0.4 - (y - T[x] < 5 ? 0.2 - (y - T[x]) * 0.04 : 0), x, y));
    let i = 0; for (let y = y0; y < y1 + 4;) {
      const k = Math.max(0.08, (y - hz) / (180 - hz)), w0 = 1.3 + k * 5.6;
      for (let x = -4; x < 326; x += w0 * (1 + H(i, 1, seed) * 1.1), i++) {
        const yy = y + H(i, 2, seed) * w0 * 0.5, w = w0 * (0.5 + H(i, 3, seed) * 0.72), h = Math.max(0.6, w * (0.46 + H(i, 4, seed) * 0.2)), xx = cl(R0(x), 0, 319); if (yy - h < T[xx] + 1 || H(i, 5, seed) > 0.9) continue;
        const wet = yy - T[xx] < 6, p = st[Math.floor(H(i, 6, seed) * 6)];
        rr(g, x - w + 1, yy + h, w * 2, 1, sand[0]);
        for (let j = -R0(h); j <= R0(h); j++) { const ww = w * Math.sqrt(Math.max(0, 1 - Math.pow(j / (h + 0.5), 2))); for (let q = -R0(ww); q <= R0(ww); q++) { let t = 0.6 - q / w * 0.2 - j / h * 0.3 + (N((x + q) * 0.4, (yy + j) * 0.6, seed + 7) - 0.5) * 0.3 - (wet ? 0.22 : 0); if (wet && j === -R0(h) && q < 0) t = 0.96; dot(g, x + q, yy + j, sn && !wet && j < h * (N(x * 0.05, yy * 0.1, seed + 8) - 0.3) * 1.6 ? sn[j < 0 ? 4 : 3] : pick(p, t, R0(x + q), R0(yy + j))); } }
      }
      y += Math.max(1, w0 * 0.5);
    }
  };

  // ---------- 圓條狀的東西、海底（歸墟海眼那幾張用，別張也可以拿去用） ----------
  // 圓條（骨頭、珊瑚枝、管子）：pts 一串點、rad(u) 粗細的一半；col(t, u, v, x, y, l) 給顏色，t 是照過光的明暗 0～1、u 從頭到尾 0～1、v 橫著量 -1～1、l 從頭量過來幾格；回傳空的就不畫
  const TV = new Float32Array(57600), TI = new Int16Array(57600).fill(-1);
  P.tube = (g, pts, rad, col) => {
    const S = [], hit = []; let l = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], d = Math.hypot(bx - ax, by - ay) || 1e-6, n = Math.max(1, Math.ceil(d / 0.6));
      for (let j = 0; j < n + (i + 2 === pts.length ? 1 : 0); j++) S.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n, (bx - ax) / d, (by - ay) / d, l + d * j / n]);
      l += d;
    }
    for (let i = 0; i < S.length; i++) {
      const [cx, cy, tx, ty, m] = S[i], r = rad(m / l), e = r + 1; if (r <= 0 || cx < -e || cx > 320 + e || cy < -e || cy > 180 + e) continue;
      for (let y = Math.max(0, Math.floor(cy - e)); y <= Math.min(179, cy + e); y++) for (let x = Math.max(0, Math.floor(cx - e)); x <= Math.min(319, cx + e); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy; if (Math.abs(dx * tx + dy * ty) > 0.85) continue;
        const v = (dy * tx - dx * ty) / r, k = y * 320 + x; if (v > 1 || v < -1) continue;
        if (TI[k] < 0) hit.push(k); else if (Math.abs(TV[k]) <= Math.abs(v)) continue;
        TI[k] = i; TV[k] = v;
      }
    }
    for (const k of hit) {
      const s = S[TI[k]], v = TV[k], x = k % 320, y = (k - x) / 320; TI[k] = -1;
      const t = 0.12 + Math.max(0, s[3] * v * 0.5 - s[2] * v * 0.66 + Math.sqrt(1 - v * v) * 0.56) * 0.92, c = col(t, s[4] / l, v, x, y, s[4]);
      if (c) dot(g, x, y, c);
    }
  };
  // 海底的沙地：水推出來的沙紋，近的寬、遠的密；net 是水面的光網落在沙上有多亮、fog 是遠處那一邊融進去的水色
  P.seaBed = (g, y0, c, o = {}) => {
    const { y1 = 180, hz = y0 - 26, seed = 3, net = 0.5, tone, fog, inside } = o, pal = ramp(c, 1.1);
    for (let y = y0; y < y1; y++) {
      const k = (y - hz) / (180 - hz), z = 34 / k, far = 1 - (y - y0) / 7;
      for (let x = 0; x < 320; x++) {
        if (inside && !inside(x, y)) continue;
        const wx = (x - 160) / k, p = z * 0.17 + N(wx * 0.016, z * 0.05, seed) * 3.4 + N(wx * 0.06, z * 0.16, seed + 1) * 0.7, f = p - Math.floor(p);
        let t = 0.46 + (f < 0.22 ? 0.17 : f < 0.5 ? 0.04 : f > 0.8 ? -0.17 : -0.05) + (N(wx * 0.03, z * 0.09, seed + 2) - 0.5) * 0.4 + (H(x, y, seed + 3) - 0.5) * 0.1;
        const r = 1 - Math.abs(2 * N(wx * 0.045, z * 0.12, seed + 5) - 1); if (r > 0.86) t += net * (r - 0.86) * 2.6;
        const s = H(x, y, seed + 6); if (s > 0.9965) t = 0.97; else if (s < 0.003) t = 0.04;
        if (tone) t += tone(x, y);
        dot(g, x, y, fog && far > 0 && far * 16 > BAY[(y & 3) * 4 + (x & 3)] + 3 ? fog : pick(pal, cl(t, 0, 0.99), x, y));
      }
    }
  };
  // 水面照下來的光柱：每一道 [上端的 x, 寬, 往右斜多少, 照到多深]，越深越淡
  P.seaRays = (g, list, c = '#7ce0dc', a = 0.16) => {
    g.save();
    try {
      g.fillStyle = c;
      for (const [x0, w, sl, y1, y0 = 0] of list) for (let y = y0; y < y1; y++) {
        const q = (y - y0) / (y1 - y0), cx = x0 + y * sl, hw = w * (0.55 + q * 0.75); g.globalAlpha = a * (1 - q * 0.7);
        for (let x = Math.max(0, R0(cx - hw)); x <= Math.min(319, cx + hw); x++) if ((1 - Math.abs(x - cx) / hw) * 1.7 * (1.1 - q) * 16 > BAY[(y & 3) * 4 + (x & 3)]) g.fillRect(x, y, 1, 1);
      }
    } finally { g.restore(); }
  };
  // 珊瑚：kind 'horn' 鹿角（一節一節分岔，枝頭圓、顏色淡）、'fan' 海扇（張開的一片細網）、'brain' 腦紋（圓圓一團、彎彎曲曲的溝）、'tube' 管狀（一叢開口的管子）；s 大小、y 是根
  P.seaCoral = (g, kind, x, y, s, c, seed = 1) => {
    const pal = ramp(c); let n = seed * 31; const rnd = () => H(++n, seed, 91), tone = (t, u, v, px, py) => pick(pal, cl(t * 0.95 + (H(px, py, seed) - 0.5) * 0.12, 0, 0.99), px, py);
    if (kind === 'horn') {
      const go = (px, py, a, len, w, d) => {
        const mx = px + Math.cos(a) * len * 0.5 + (rnd() - 0.5) * 1.6, ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len, w1 = Math.max(0.9, w * 0.8);
        P.tube(g, [[px, py], [mx, (py + ey) / 2], [ex, ey]], (u) => w + (w1 - w) * u, tone);
        if (d <= 0) { const e = R0(ex), b = R0(ey); rr(g, e - 1, b - 1, 2, 2, pal[5]); dot(g, e - 1, b - 1, sh(c, 0.62)); return; }
        const k = rnd() > 0.55 ? 3 : 2; for (let i = 0; i < k; i++) go(ex, ey, a + ((i / (k - 1)) * 2 - 1) * (0.42 + rnd() * 0.24) + (rnd() - 0.5) * 0.2 + (Math.cos(a) > 0.5 ? -0.2 : Math.cos(a) < -0.5 ? 0.2 : 0), len * (0.68 + rnd() * 0.22), w1, d - 1);
      };
      const m = s > 12 ? 3 : 2; for (let i = 0; i < m; i++) go(x + (i - (m - 1) / 2) * s * 0.16, y, -Math.PI / 2 + (i - (m - 1) / 2) * 0.5 + (rnd() - 0.5) * 0.2, s * 0.36, Math.max(1.1, s * 0.085), s > 9 ? 2 : 1);
    } else if (kind === 'fan') {
      const st = Math.max(2, R0(s * 0.2)), by = y - st; rr(g, x - 1, by - 1, 2, st + 2, pal[1]); rr(g, x - 1, by - 1, 1, st + 2, pal[3]);
      for (let j = 0; j <= s * 1.15; j++) for (let i = -Math.ceil(s); i <= s; i++) {
        const r = Math.hypot(i, j), a = Math.atan2(i, j), lim = s * (0.9 + (N(a * 3.2 + 9, seed, 3) - 0.5) * 0.36) * Math.cos(a * 0.5); if (Math.abs(a) > 1.12 || r > lim) continue;
        const sway = (N(r * 0.2, seed, 7) - 0.5) * 0.5, b = r < s * 0.36 ? 2.4 : r < s * 0.68 ? 4.8 : 8.6, f = Math.abs(((a + sway + 3) * b) % 1 - 0.5), edge = lim - r < 1.3, vein = f > 0.5 - 0.62 * b / Math.max(3, r), net = ((i + j * 2 + 99) % 3) === 0; if (!vein && !edge && !net) continue;
        dot(g, x + i, by - j, pick(pal, cl((vein ? 0.5 : edge ? 0.62 : 0.2) + r / s * 0.24 - i / s * 0.16, 0, 0.99), x + i, by - j));
      }
    } else if (kind === 'brain') {
      const h = s * 0.72; for (let j = 0; j < h; j++) { const e = s * Math.sqrt(1 - (j / h) * (j / h)); for (let i = -Math.floor(e); i <= e; i++) { const u = i / s, v = j / h, z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), w = Math.sin(N((x + i) * 0.17, (y - j) * 0.2, seed) * 21 + i * 0.22); let t = 0.2 + v * 0.42 - u * 0.3 + z * 0.24; if (w < -0.25) t -= 0.3; else if (w > 0.7) t += 0.14; if (j < 1) t = 0.04; dot(g, R0(x + i), R0(y - j), pick(pal, cl(t, 0, 0.99), R0(x + i), R0(y - j))); } }
    } else {
      const m = 3 + R0(rnd() * 2), L = []; for (let i = 0; i < m; i++) L.push([(i - (m - 1) / 2) * s * 0.3 + (rnd() - 0.5) * 2, s * (0.5 + rnd() * 0.5), (rnd() - 0.5) * s * 0.3]);
      L.sort((a, b) => b[1] - a[1]);
      for (const [dx, h, ln] of L) { const w = Math.max(1.3, s * 0.13), tx = x + dx + ln, ty = y - h; P.tube(g, [[x + dx * 0.6, y], [x + dx + ln * 0.4, y - h * 0.5], [tx, ty]], (u) => w * (0.8 + 0.3 * u), tone); const e = Math.ceil(w); rr(g, tx - e, ty - 1, e * 2 + 1, 2, pal[5]); rr(g, tx - e + 1, ty - 1, e * 2 - 1, 1, pal[0]); }
    }
    g.fillStyle = 'rgba(4,14,20,0.35)'; g.fillRect(R0(x - s * 0.4), y + 1, R0(s * 0.9), 1);
  };
  // 海帶：一根彎彎的莖，兩邊輪流長葉片；down 是從上面垂下來的，tip 有值就是會發光的（葉尖用這個顏色）
  P.seaKelp = (g, x, y, h, o = {}) => {
    const { c = '#2a7a68', seed = 1, down, amp = 3, leaf = 7, step = 4, tip } = o, pal = ramp(c), dir = down ? 1 : -1, at = (k) => x + (Math.sin(k * 0.1 + seed * 1.7) - Math.sin(seed * 1.7)) * amp * (0.4 + k / h * 0.6);
    for (let k = 0; k < h; k += step) {
      const side = (Math.floor(k / step) + seed) % 2 ? 1 : -1, q = k / h, L = leaf * (0.55 + Math.sin(Math.min(1, q * 1.25 + 0.15) * Math.PI) * 0.6) * (0.8 + H(k, seed, 5) * 0.4), px = at(k), py = y + dir * k;
      for (let j = 0; j < L; j++) {
        const f = j / L, lx = R0(px + side * (0.6 + j * 0.86)), ly = R0(py + dir * (j * 0.5 + f * f * 2.4)), w = Math.sin(Math.min(1, f + 0.16) * Math.PI) > 0.62 && leaf > 5 ? 2 : 1;
        for (let m = 0; m < w; m++) dot(g, lx, ly + m, tip && f > 0.72 ? tip : pick(pal, cl(0.34 + f * 0.34 + (m ? -0.24 : 0.12) - side * 0.08, 0, 0.99), lx, ly + m));
      }
    }
    for (let k = 0; k < h; k++) dot(g, R0(at(k)), R0(y + dir * k), k % 5 === 0 ? pal[4] : pal[2]);
    if (tip) rr(g, at(h), y + dir * h, 1, 2, tip);
  };
  // 垂藻：從骨頭、石簷底下垂下來的一排藻絲，長短不一，一節一節鼓起來的小泡，末端的泡會亮；w 多寬、h 最長多長
  P.seaHang = (g, x, y, w, h, o = {}) => {
    const { c = '#2f9a80', tip = '#c8ffe8', seed = 1, sway = 1.6, gap = 2 } = o, pal = ramp(c), n = Math.max(1, R0(w / gap));
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, len = h * (0.4 + 0.6 * H(i, seed, 41)) * (1 - u * u * 0.35), px = x + u * w / 2, lit = H(i, seed, 42) * 0.24 - u * 0.1;
      for (let k = 0; k < len; k++) { const q = k / len, X = R0(px + Math.sin(k * 0.22 + seed + i * 0.5) * sway * q), Y = R0(y + k), bead = (k + i * 3) % 6; if (Y > 179) break; dot(g, X, Y, bead === 0 ? pal[4] : pal[cl(R0(1 + q * 2 + lit * 3), 0, 4)]); if (bead < 2 && q > 0.2) dot(g, X + (i & 1 ? 1 : -1), Y, bead ? pal[1] : pal[3]); }
      if (tip) { const X = R0(px + Math.sin(len * 0.22 + seed + i * 0.5) * sway), Y = R0(y + len); dot(g, X, Y, tip); if (H(i, seed, 43) > 0.45) { dot(g, X, Y + 1, tip); dot(g, X + 1, Y, pal[5]); dot(g, X - 1, Y, pal[4]); } }
    }
  };

  // ---------- 石板地 ----------
  // 跟 paving、terrace 同一種排法，多了石頭的紋路、裂縫、磨亮的邊、縫裡的青苔；y1 小於 180 就是石台，前面露出一截磚
  P.slabs = (g, y0, c, o = {}) => {
    const { hz = y0 - 44, vx = 160, rowH = 14, tileW = 48, y1 = 180, seed = 5, moss, crack = 0.2, tone, inside, rough = 1 } = o, pal = ramp(c, 0.9), mp = moss ? ramp(moss) : null, near = 180 - hz, K = near * near / rowH;
    for (let y = Math.max(0, y0); y < y1; y++) {
      const d = y + 0.5 - hz, s = d / near, kr = K / d, row = Math.floor(kr), step = K / (d * d), far = (row + 1 - kr) / step, close = (kr - row) / step;
      for (let x = 0; x < 320; x++) {
        if (inside && !inside(x, y)) continue;
        const wx = (x - vx) / s, tx = wx / tileW + (row & 1) * 0.5 + 100, k = Math.floor(tx), w = tileW * s, fx = (tx - k) * w, h = H(k, row, seed);
        let t = 0.52 + (h - 0.5) * 0.26 + ((N(wx * 0.1, kr * 2.4 + 5, seed) - 0.5) * 0.34 + (N(wx * 0.5, kr * 7, seed + 1) - 0.5) * 0.16 + (H(x, y, seed) - 0.5) * 0.08) * rough;
        const joint = close < 1 || fx < 1; if (joint) t = 0.1; else if (far < 1 || fx < 2) t += 0.18; else if (close < 2 || fx > w - 1.4) t -= 0.12;
        if (!joint && H(k, row, seed + 3) > 1 - crack) { const q = (kr - row), cx = w * (0.3 + 0.4 * h) + (N(q * 5, k + row, seed + 4) - 0.5) * w * 0.4; if (Math.abs(fx - cx) < 0.6) t -= 0.34; else if (fx - cx > 0 && fx - cx < 1.6) t += 0.1; }
        if (tone) t += tone(x, y);
        if (mp && (close < 1.6 || fx < 1.8 || h > 0.86) && N(x * 0.07, y * 0.16, seed + 5) + (H(x, y, seed + 6) - 0.5) * 0.3 > 0.6) { dot(g, x, y, pick(mp, cl(t * 0.8 + 0.1, 0, 0.99), x, y)); continue; }
        dot(g, x, y, pick(pal, cl(t, 0, 0.99), x, y));
      }
    }
    if (y1 < 180) { rr(g, 0, y1, 320, 1, sh(c, 0.3)); P.bricks(g, 0, y1 + 1, 320, 180, sh(c, -0.3), { bw: 22, bh: 6, seed: 3 }); rr(g, 0, y1 + 1, 320, 1, sh(c, -0.44)); }
  };

  // ---------- 時光祕境 ----------
  // 遠處的一扇門：x 左邊、y 門腳、h 門高、c 門的顏色、lit 門縫裡的光。小的只有一道縫；大的看得到兩片門板、門環、縫裡的天色，旁邊會暈開
  P.farDoor = (g, x, y, h, c, lit) => {
    const big = h > 18, w = R0(h * (big ? 0.62 : 0.5)), pal = ramp(c), m = x + w / 2, rh = Math.max(2, R0(h * 0.16)), ov = Math.max(2, h * 0.13), sl = big ? Math.max(3, R0(w * 0.26)) : 1, sx = x + (w >> 1), px = (a, b, t) => { a = R0(a); b = R0(b); dot(g, a, b, pick(pal, cl(t, 0, 0.99), a, b)); };
    for (let yy = y - h; yy < y; yy++) for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i); px(x + i, yy, yy < y - h + 2 ? 0.86 : e < (big ? 2 : 1) ? (i < w / 2 ? 0.8 : 0.6) : big && e === 2 ? 0.06 : 0.36 + (H(x + i, yy >> 2, 3) - 0.5) * 0.16 - (big && (yy - y + h) % 7 === 4 ? 0.14 : 0)); }
    for (let j = 0; j < rh; j++) { const eave = j === rh - 1, hw = eave ? w / 2 + ov : w / 2 - 1 + j * 0.8; for (let i = -hw; i < hw; i++) px(m + i, y - h - rh + 1 + j, eave ? 0.62 : big && R0(m + i) % 3 === 0 ? 0.6 : 0.94); }
    if (h > 14) for (const d of [-1, 1]) rr(g, R0(m + d * (w / 2 + ov) - (d > 0 ? 1 : 0)), y - h - 1, 1, 1, pal[4]);
    if (big) rr(g, x - 1, y - 1, w + 2, 2, pal[4]);
    if (!lit) return;
    const y0 = y - h + 3, a = sx - (sl >> 1), sky = [ramp(lit)[2], lit, sh(lit, 0.45), lit, ramp(lit)[3]];
    if (!big) { rr(g, a, y0, sl, h - 4, lit); return; }
    for (let yy = y0; yy < y - 1; yy++) for (let i = 0; i < sl; i++) dot(g, a + i, yy, i === 0 || i === sl - 1 ? sh(lit, 0.2) : yy < y0 + h * 0.3 ? '#a8c0dc' : pick(sky, cl((yy - y0) / h, 0, 0.99), a + i, yy));
    for (const d of [a - 3, a + sl + 1]) rr(g, d, y - R0(h * 0.45), 2, 2, '#e0b050'); P.ditherGlow(g, sx, y - (h >> 1), R0(h * 0.5), lit, 0.32);
  };

  // ---------- 山野：草坡、松樹、石頭、石階、遠處的房子、銀河（山上和郊外的地圖用） ----------
  // 草一年四季的顏色（冬天沒有雪的地方是枯草）
  P.grassC = (season) => ['#86a850', '#5e9048', '#b0944e', '#948a66'][season || 0];
  // 同一個顏色在白天和夜裡的六色（由暗到亮）：夜裡整個偏深藍，亮的地方是月光的冷色，不是把白天壓暗；k 是夜裡混多少藍
  P.tone6 = (c, day, k = 0.7) => { if (day) return ramp(c); const m = P.mix(c, '#0e1838', k); return [sh(m, -0.44), sh(m, -0.24), sh(m, -0.1), P.mix(m, '#5a76a8', 0.07), P.mix(m, '#7a98c8', 0.17), P.mix(m, '#a2bce4', 0.29)]; };
  P.leaf5 = (kind, season, day) => { const c = P.leafPal(kind, season, true); if (!c) return null; if (day) return c; const t = P.tone6(c[2], false, 0.68); return [t[0], t[1], t[3], t[4], t[5]]; };
  const six = (c, k) => (Array.isArray(c) ? c : ramp(c, k));
  // 草坡：top(x) 是坡頂那條線，草一排一排往人這邊長（近的高、遠的短），一塊亮一塊暗；path(x, y) 給 0～1，越大越像踩出來的泥土，rough 是泥土深淺的對比
  P.hillGrass = (g, top, y1, c, o = {}) => {
    const { x0 = 0, x1 = 320, seed = 3, path, dirt = '#a48c62', tone, step0 = 2.4, step1 = 6.5, len0 = 2.2, len1 = 7, cover = 0.4, rim = 0.2, rough = 0.6 } = o, pal = six(c), dp = six(dirt), T = [];
    let mn = 180; for (let x = 0; x < 320; x++) { T[x] = R0(top(x)); if (x >= x0 && x < x1) mn = Math.min(mn, T[x]); }
    const lit = (x, y) => (N(x * 0.028, y * 0.06, seed) - 0.5) * 0.46 + (tone ? tone(x, y) : 0);
    const bare = (x, y) => { if (!path) return false; const p = path(x, y); return p > 0 && p + (N(x * 0.3, y * 0.5, seed + 8) - 0.5) * 0.6 > 0.45; };
    for (let x = x0; x < x1; x++) for (let y = Math.max(0, T[x]); y < y1; y++) {
      if (bare(x, y)) { const v = N(x * 0.06, y * 0.24, seed + 6); dot(g, x, y, H(x >> 1, y, seed + 7) > 0.965 ? dp[5] : pick(dp, 0.5 + (v - 0.5) * rough + lit(x, y) * 0.5 + (bare(x, y - 2) ? 0 : -0.2), x, y)); } else dot(g, x, y, pick(pal, 0.36 + lit(x, y) + (N(x * 0.16, y * 0.3, seed + 1) - 0.5) * 0.24, x, y));
    }
    const D = y1 - mn;
    for (let d = 0, r = 0; d < D + 8; r++) {
      const u = Math.min(1, d / D), len = len0 + (len1 - len0) * u;
      for (let x = x0; x < x1; x++) {
        const y = T[x] + R0(d + (H(x >> 1, r, seed + 2) - 0.5) * 2.4 * (0.5 + u)); if (y >= y1 + 4) continue;
        const m = N(x * (0.12 - u * 0.05), y * 0.16, seed + 3); if (m < cover && d > 1) continue;
        if (path && (bare(x, y) || bare(x, y - 1))) continue;
        const h = Math.max(1, R0(len * (0.35 + H(x, r, seed + 4) * 0.9) * (0.55 + m * 0.7))), ln = H(x, r, seed + 5) > 0.5 ? 1 : 0, b = lit(x, y);
        for (let k = 0; k < h; k++) { const yy = y - k; if (yy < 0 || yy >= y1) continue; const f = k / Math.max(1, h - 1); dot(g, x + (f > 0.6 ? ln : 0), yy, pick(pal, 0.2 + f * 0.56 + b + (d < 2 ? rim : 0), x, yy)); }
      }
      d += step0 + (step1 - step0) * u;
    }
  };
  // 一叢草：葉子從中間往兩邊彎；tip 給顏色就在尖上結穗或開花
  P.bladeTuft = (g, x, y, h, c, o = {}) => {
    const { n = 7, seed = R0(x * 3 + y), tip, snow } = o, pal = six(c);
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n - 1) - 0.5) * 2, L = h * (0.55 + H(i, 1, seed) * 0.5) * (1 - Math.abs(a) * 0.25), bx = x + a * n * 0.32; let ex = x, ey = y;
      for (let k = 0; k < L; k++) { const f = k / L; ex = R0(bx + a * f * f * h * 0.5); ey = R0(y - k + f * f * Math.abs(a) * h * 0.28); dot(g, ex, ey, pick(pal, 0.14 + f * 0.7 - a * 0.1, ex, ey)); }
      if (tip && H(i, 2, seed) > 0.45) { dot(g, ex, ey - 1, tip); dot(g, ex, ey, sh(tip, -0.2)); if (h > 11) { dot(g, ex, ey - 2, sh(tip, 0.2)); dot(g, ex + 1, ey - 1, sh(tip, -0.15)); } }
      if (snow && H(i, 3, seed) > 0.4) dot(g, ex, ey - 1, snow[4]);
    }
  };
  // 杉樹、松樹：一層一層往下垂的枝條，左邊受光，每一棵疏密不同；o.snow 積雪
  P.tierPine = (g, x, y, h, o = {}) => {
    const { seed = R0(x * 7 + h), c = '#3f6e50', trunk = '#5a4230', snow, w = h * 0.23, lean = 0, bare = 0.13, n = Math.max(3, R0(h / 7)) } = o, pal = six(c, 1.1), body = h * (1 - bare), gap = body / n;
    P.limb(g, [[x, y], [x + lean * h, y - h * 0.95]], Math.max(1, h * 0.055), 1, trunk);
    for (let i = n - 1; i >= 0; i--) {
      const hw = Math.max(1, w * Math.pow((i + 0.75) / n, 0.82) * (0.8 + 0.38 * H(i, 1, seed))), yt = y - h + gap * (i * 0.98) - (i ? gap * 0.3 : 0), th = gap * (1.5 + 0.3 * H(i, 2, seed)), cx = x + lean * (y - yt) + (H(i, 3, seed) - 0.5) * hw * 0.24;
      for (let dx = -Math.ceil(hw); dx <= hw; dx++) {
        const a = Math.abs(dx) / hw, xx = R0(cx + dx); if (a > 1 || xx < 0 || xx > 319) continue;
        const ya = R0(yt + (i ? 0 : 0) + a * a * th * 0.42 + a * th * 0.3 + (H(dx >> 1, i, seed + 4) - 0.5) * 1.2), yb = R0(yt + th * (0.8 + 0.3 * a) - H(dx, i, seed + 5) * th * 0.42 * (0.4 + a));
        for (let yy = ya; yy <= yb; yy++) { if (yy < 0 || yy > 179) continue; const v = (yy - ya) / Math.max(1, yb - ya); let t = 0.68 - v * 0.5 - dx / hw * 0.17 - (i ? (1 - a) * 0.16 * (1 - v) : 0) + ((dx + yy) & 1 ? 0.06 : -0.06) + (H(xx, yy, seed) - 0.5) * 0.2; if (yy === ya) t += 0.12; dot(g, xx, yy, pick(pal, t, xx, yy)); }
        if (snow && a < 0.97) { const m = 1 + R0((0.6 + H(dx >> 1, i, seed + 6)) * Math.min(2, h * 0.026) * (1 - a * 0.4)); for (let k = 0; k < m && ya + k <= yb; k++) if (H(xx, i, seed + 7) > 0.12) dot(g, xx, ya + k, k === 0 ? snow[dx < 0 ? 4 : 3] : snow[2]); }
      }
    }
  };
  // 老松：彎彎的樹幹，橫著長的枝子上托著一片一片平平的針葉（像雲）；dir 往哪一邊伸、pads 可以自己排 [[x, y, 橫半徑, 高]…]
  P.oldPine = (g, x, y, h, o = {}) => {
    const { seed = R0(x + h), dir = 1, lean = 0.3, c = '#3f6e4c', trunk = '#6e4e38', snow, w = Math.max(3, h * 0.085), size = 1 } = o, pal = six(c, 1.1), at = (u) => { const s = Math.sin(u * 5.2 + seed) * h * 0.045; return [x + dir * lean * h * Math.pow(u, 1.15) + s * u, y - h * 0.93 * u]; };
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(at(i / 8)); P.limb(g, pts, w, Math.max(1, w * 0.3), trunk);
    for (let i = 0; i < 3; i++) P.limb(g, [[x + (i - 1) * w * 0.4, y - 3], [x + (i - 1) * w * 1.1, y + 1]], Math.max(1, w * 0.4), 1, trunk);   // 露出來的根
    let pads = o.pads;
    if (!pads) {
      pads = []; const list = [[0.46, 1, 0.42], [0.58, -1, 0.3], [0.7, 1, 0.34], [0.8, -1, 0.27], [0.9, 1, 0.22]];
      for (const [u, s, l] of list) { const [bx, by] = at(u), L = h * l * (0.85 + 0.3 * H(R0(u * 100), 1, seed)), ex = bx + dir * s * L, ey = by - h * (0.02 + 0.05 * H(R0(u * 100), 2, seed)); P.limb(g, [[bx, by], [bx + dir * s * L * 0.5, by + h * 0.012], [ex, ey]], Math.max(1, w * 0.45), 1, trunk); pads.push([ex, ey, h * (0.17 + 0.06 * H(R0(u * 100), 3, seed)) * size, h * 0.085 * size]); pads.push([bx + dir * s * L * 0.42, by - h * 0.03, h * 0.12 * size, h * 0.065 * size]); }
      const [tx, ty] = at(1); pads.push([tx - dir * h * 0.02, ty + h * 0.02, h * 0.2 * size, h * 0.1 * size]);
    }
    pads.sort((a, b) => a[1] - b[1]);
    pads.forEach(([px, py, rx, ry], i) => {
      for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
        const a = dx / rx, xx = R0(px + dx); if (Math.abs(a) > 1 || xx < 0 || xx > 319) continue;
        const up = ry * Math.pow(1 - a * a, 0.55) * (0.72 + 0.62 * N(dx * 0.32 + 40, i * 3, seed)), base = R0(py + a * a * ry * 0.28 + (H(dx, i, seed) > 0.6 ? 1 : 0)), yt = R0(py - up);
        for (let yy = yt; yy <= base; yy++) { if (yy < 0 || yy > 179) continue; const v = (yy - yt) / Math.max(1, base - yt); let t = 0.84 - v * 0.66 - a * 0.12 + (((dx * 2 + yy * 3 + i) % 5 + 5) % 5 === 0 ? -0.16 : 0) + (N(dx * 0.5, yy * 0.6, seed + i) - 0.5) * 0.3; if (yy === yt) t += 0.08; dot(g, xx, yy, pick(pal, t, xx, yy)); }
        if (snow && Math.abs(a) < 0.96) { const m = 1 + R0(H(dx >> 1, i, seed + 9) * Math.max(1, ry * 0.3)); for (let k = -1; k < m; k++) if (yt + k >= 0) dot(g, xx, yt + k, k < 1 ? snow[4] : snow[2]); }
      }
    });
    return pads;
  };
  // 石頭：有稜有角的一塊，x 中心、y 石頭腳；o.moss 頂上長苔、o.snow 積雪
  P.boulder = (g, x, y, w, h, c, o = {}) => {
    const { seed = R0(x + y * 3), snow, moss, flat = 0, foot, top = 0 } = o, hw = w / 2, T = [], pal = six(c, 1.05);
    for (let dx = -Math.ceil(hw); dx <= hw; dx++) { const a = Math.abs(dx) / hw; T[dx + 400] = a > 1 ? -1 : h * Math.pow(Math.max(0, 1 - Math.pow(a, 2.4 + flat)), 0.62) * (0.78 + 0.34 * N(dx * 0.17 + 9, 1, seed)); }
    g.fillStyle = 'rgba(8,8,16,0.28)'; g.fillRect(R0(x - hw + 1), y, R0(w), 2); g.fillRect(R0(x - hw + 5), y + 2, R0(w - 4), 1);
    P.crag(g, { x0: x - hw - 1, x1: x + hw + 2, y0: y - h * 1.2 - 2, y1: y + 1, inside: (xx, yy) => { const t = T[R0(xx - x) + 400]; return t > 0 && yy > y - t && yy <= y; }, pal, cw: Math.max(5, w * 0.27), ch: Math.max(4, h * 0.62), skew: 0.22, seed, rim: 0.3, tone: (xx, yy) => -(yy - (y - h)) / h * 0.2 - (xx - x) / w * 0.12 });
    for (let dx = -Math.ceil(hw); dx <= hw; dx++) { const t = T[dx + 400]; if (!(t > 1)) continue; const xx = R0(x + dx), yt = R0(y - t) + 1; if (snow) { const m = 1 + R0(N(dx * 0.25, 2, seed) * Math.min(4, h * 0.26)); dot(g, xx, yt - 2, snow[1]); for (let k = -1; k < m; k++) dot(g, xx, yt + k, k < 1 ? snow[4] : snow[k > m - 2 ? 1 : 3]); } else if (moss) { const m = R0((N(dx * 0.22, 3, seed) - 0.36) * h * 0.5); for (let k = 0; k < m; k++) dot(g, xx, yt + k, k === 0 ? sh(moss, 0.24) : H(xx, k, seed) > 0.4 ? moss : sh(moss, -0.24)); } }
    if (top) for (let dx = -Math.ceil(hw); dx <= hw; dx++) { const t = T[dx + 400], a = Math.abs(dx) / hw; if (!(t > 2)) continue; const xx = R0(x + dx), yt = R0(y - t) + 1, n = Math.max(1, R0(top * Math.pow(1 - a * a, 0.5) + (N(dx * 0.2, 5, seed) - 0.5) * 1.6)); for (let k = 0; k < n; k++) dot(g, xx, yt + k, snow ? pick(snow, 0.86 + (N(dx * 0.16, k * 0.5, seed) - 0.5) * 0.4, xx, yt + k) : k === n - 1 ? pal[2] : pick(pal, 0.86 - a * 0.1 + (N(dx * 0.16, k * 0.5, seed) - 0.5) * 0.44, xx, yt + k)); }   // 平的頂面
    if (foot) for (let i = 0; i < w / 6; i++) P.bladeTuft(g, R0(x - hw + 2 + i * 6 + H(i, 1, seed) * 3), y + 2, 4 + H(i, 2, seed) * 3, foot, { n: 4, seed: seed + i, snow });
  };
  // 山壁：一根一根突出來的石稜（左邊受光、右邊背光），石面切成大小稜面，中間橫著幾道凸出來的石階；o.cap 石階上長草、o.snow 積雪
  //   inside(x, y) 是山壁的範圍、bw 石稜多寬、lh 石階隔多高、cw／ch 稜面大小、skew 往右斜多少、k 明暗對比、bare 越大石階越少
  P.bluff = (g, o) => {
    const { x0 = 0, x1 = 320, y0 = 0, y1 = 180, inside, pal, bw = 32, lh = 28, cw = 13, ch = 19, skew = 0.2, seed = 1, rim = 0.36, tone, snow, snowH = 3, cap, crack = 0.014, wave = 0.8, k = 1.24, bare = 0.36 } = o, top = new Int16Array(320).fill(-1);
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(180, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(320, x1); x++) {
      if (!inside(x, y)) { top[x] = -1; continue; }
      if (top[x] < 0) top[x] = y;
      const up = y - top[x], wob = (N(y * 0.05, x * 0.014, seed) - 0.5) * wave, u = x / bw + wob + skew * y / bw + 40, iu = Math.floor(u), f = u - iu, rg = 0.36 + H(iu, 1, seed) * 0.26;
      let t = f < rg ? 0.03 + 0.12 * (f / rg) : -0.17 * Math.min(1, (f - rg) * 5) + 0.1 * (f - rg);
      const cu = (x + skew * 2 * y) / cw + wob * 1.4, cv = y / ch + iu * 0.37, a0 = Math.floor(cu), b0 = Math.floor(cv); let f1 = 9, f2 = 9, id = 0, px = 0, py = 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const pu = a0 + a + 0.12 + 0.76 * H(a0 + a, b0 + b, seed + 11), pv = b0 + b + 0.12 + 0.76 * H(a0 + a, b0 + b, seed + 12), d = Math.abs(cu - pu) + Math.abs(cv - pv) * 0.9; if (d < f1) { f2 = f1; f1 = d; id = H(a0 + a, b0 + b, seed + 13); px = pu; py = pv; } else if (d < f2) f2 = d; }
      t += (id - 0.5) * 0.36 - (cu - px) * 0.1 - (cv - py) * 0.1; if (f2 - f1 < 0.07 && id < 0.5) t -= 0.16;
      const v = y / lh + H(iu, 2, seed) + (N(x * 0.08, iu, seed + 3) - 0.5) * 0.6 - (f - 0.5) * 0.2, iv = Math.floor(v), d = (v - iv) * lh, led = H(iu, iv, seed + 4) > bare;
      if (led) { if (d < 1.5) t += 0.3; else if (d < 2.5) t += 0.1; else if (d < 6) t -= 0.22 * (1 - (d - 2.5) / 3.5); }
      if (Math.abs(N(x * 0.09 + y * 0.03, y * 0.05, seed + 5) - 0.5) < crack) t -= 0.26;
      t = 0.5 + t * k + (H(x, y, seed + 6) - 0.5) * 0.08;
      if (up === 0) t += rim; else if (up < 3) t += rim * 0.4; if (!inside(x - 1, y)) t += rim * 0.6; else if (!inside(x + 1, y)) t -= rim * 0.5;
      if (tone) t += tone(x, y);
      let c = pick(pal, t, x, y); const n = N(x * 0.3, 1, seed);
      if (snow) { if (up < snowH + R0(n * 3) - 1) c = up > snowH - 1 ? snow[2] : up ? snow[3] : snow[4]; else if (led && d < 2.2 + n * 1.6) c = d < 1.2 ? snow[4] : snow[3]; } else if (cap) { if (up < 1 + R0(n * 3)) c = up ? cap : sh(cap, 0.22); else if (led && d < 1 + n * 1.8 && N(x * 0.09, iv, seed + 7) > 0.46) c = d < 1 ? sh(cap, 0.18) : cap; }
      dot(g, x, y, c);
    }
  };
  // 石板地：一塊一塊照遠近排的石板，每塊深淺不同、邊上磨亮；o.moss 縫裡長苔、o.snow 積雪（o.path 是掃出來的路，0～1）
  P.stoneFloor = (g, y0, c, o = {}) => {
    const { y1 = 180, x0 = 0, x1 = 320, hz = y0 - 44, vx = 160, rowH = 12, tileW = 44, seed = 5, moss, tone, inside, snow, path, jo = 0.34 } = o, pal = six(c), near = 180 - hz, K = near * near / rowH, rowOf = (y) => Math.floor(K / (y - hz));
    for (let y = R0(y0); y < y1; y++) {
      const s = (y - hz) / near, row = rowOf(y), up = y > y0 && rowOf(y - 1) !== row, up2 = !up && rowOf(y - 2) !== row, dn = rowOf(y + 1) !== row, soft = Math.min(1, s * 1.7);
      for (let x = x0; x < x1; x++) {
        if (inside && !inside(x, y)) continue;
        const u = (x - vx) / s / tileW + (row & 1) * 0.5 + H(row, 7, seed) * 0.24 + 100, k = Math.floor(u), px = (u - k) * tileW * s, q = H(k, row, seed), m = N(x * 0.09, y * 0.16, seed + 3); let t = 0.55 + (q - 0.5) * 0.24 + (N(x * 0.13, y * 0.3, seed + 1) - 0.5) * 0.26 + (H(x, y, seed + 2) - 0.5) * 0.07;
        const joint = px < 1 || up; if (joint) t -= jo * soft; else if (px < 2 || up2) t += 0.13 * soft; else if (dn) t -= 0.07; if (q > 0.86 && Math.abs(N(x * 0.12, y * 0.2, seed + 4) - 0.5) < 0.03) t -= 0.22; if (tone) t += tone(x, y);
        let col = pick(pal, t, x, y); if (moss && m > 0.57 && (joint || px < 2.4 || (m > 0.76 && H(x >> 1, y, seed + 5) > 0.5))) col = sh(moss, joint ? -0.22 : (H(x, y, 9) - 0.5) * 0.24);
        if (snow) { const w = path ? path(x, y) : 0, e = w + (m - 0.5) * 0.5; if (e < 0.42) col = pick(snow, 0.76 + (N(x * 0.045, y * 0.17, seed + 6) - 0.5) * 0.9 - (joint ? 0.12 : 0), x, y); else if (e < 0.5) col = snow[1]; }
        dot(g, x, y, col);
      }
    }
  };
  // 圓柱、望柱：左亮右暗，帶一點紋路；x 是左邊那一格、w 幾格寬，o.flat 是方柱
  P.post = (g, x, y0, y1, w, c, o = {}) => {
    const { seed = R0(x * 3 + y0), grain = 0.24, flat, tone } = o, pal = six(c); x = R0(x); y0 = R0(y0); y1 = R0(y1);
    for (let i = 0; i < w; i++) { const a = w > 1 ? i / (w - 1) : 0.4, s = flat ? (i === 0 ? 0.92 : a > 0.78 ? 0.2 : 0.58) : 0.2 + 0.74 * Math.sqrt(Math.max(0, 1 - Math.pow((a - 0.3) / 0.76, 2))); for (let y = y0; y < y1; y++) dot(g, x + i, y, pick(pal, s + (N(i * 0.6 + x, y * 0.16, seed) - 0.5) * grain + (tone ? tone(x + i, y) : 0), x + i, y)); }
  };
  // 石欄杆：一根一根的望柱，柱子中間是扶手、花瓶一樣的撐子和刻了框的欄板；(x0, y0)→(x1, y1) 是欄杆腳
  P.balus = (g, x0, y0, x1, y1, c, o = {}) => {
    const { gap = 24, h = 14, w = 5, seed = 5, snow, moss, off = 0 } = o, pal = six(c), at = (x) => R0(y0 + (y1 - y0) * (x - x0) / (x1 - x0)), bar = Math.max(3, R0(h * 0.44));
    for (let x = Math.max(0, x0); x <= Math.min(319, x1); x++) {
      const b = at(x), d = ((x - x0 + off) % gap + gap) % gap, c2 = Math.abs(d - (gap + w) / 2), n = (N(x * 0.21, 2, seed) - 0.5) * 0.26;
      for (let k = 0; k < h; k++) {
        let t = -9; if (k === h - 1) t = 0.94; else if (k === h - 2) t = 0.62; else if (k === h - 3) t = 0.26; else if (k < 2) t = k ? 0.66 : 0.24; else if (k <= bar) { t = 0.56; const e = (gap - w) / 2 - c2; if (k === bar) t = 0.86; else if (e > 1.5 && k > 2 && k < bar - 0) t = e < 2.6 || k === bar - 1 ? 0.24 : k === 3 ? 0.74 : 0.46; } else if (c2 < 1.4 || Math.abs(c2 - gap * 0.27) < 0.9) t = c2 < 0.6 ? 0.8 : 0.44;
        if (t > -1) { let col = pick(pal, t + n + (N(x * 0.3, k * 0.5, seed + 1) - 0.5) * 0.16, x, b - k); if (moss && k < bar && N(x * 0.12, k * 0.3, seed + 4) > 0.66) col = sh(moss, -0.1 + (H(x, k, 3) - 0.5) * 0.3); dot(g, x, b - k, col); }
      }
      if (snow) { dot(g, x, b - h, snow[4]); if (N(x * 0.2, 5, seed) > 0.4) dot(g, x, b - h - 1, snow[4]); }
    }
    for (let x = x0 - off; x <= x1; x += gap) { if (x < x0 - w || x < -w || x > 320) continue; const b = at(Math.max(x0, Math.min(x1, x + 2))); P.post(g, x, b - h - 2, b + 2, w, pal, { seed: x + 50, flat: true }); for (let k = 0; k < 4; k++) { const q = [w - 2, w, w, w - 2][k]; P.post(g, x + (w - q) / 2, b - h - 6 + k, b - h - 5 + k, q, pal, { seed: x, tone: () => 0.12 - k * 0.05 }); } if (snow) rr(g, x, b - h - 7, w, 2, snow[4]); }
  };
  // 石燈籠：寶珠、翹角的笠頂、燈室、刻環的柱子、兩層底座；x 中心、y 腳，o.lit 點著燈
  P.lampStone = (g, x, y, c, o = {}) => {
    const { lit, snow, moss, seed = x } = o, pal = six(c), row = (w, yy, t) => { for (let i = -w; i <= w; i++) dot(g, x + i, yy, pick(pal, t - i / (w + 1) * 0.24 + (N((x + i) * 0.5, yy * 0.4, seed) - 0.5) * 0.26, x + i, yy)); };
    rr(g, x - 7, y, 15, 2, 'rgba(8,8,16,0.3)'); row(6, y - 1, 0.3); row(6, y - 2, 0.7); row(5, y - 3, 0.46); row(4, y - 4, 0.8);
    for (let k = 0; k < 8; k++) row(k === 3 || k === 4 ? 3 : 2, y - 5 - k, k === 3 ? 0.36 : k === 4 ? 0.8 : 0.56); row(3, y - 13, 0.3); row(5, y - 14, 0.5); row(5, y - 15, 0.84);
    for (let k = 0; k < 6; k++) row(4, y - 16 - k, k === 5 ? 0.24 : 0.58); rr(g, x - 2, y - 20, 5, 4, lit ? '#ffd884' : pal[0]); if (lit) { rr(g, x - 1, y - 19, 3, 2, '#fff6d4'); rr(g, x, y - 20, 1, 4, '#d8963c'); } else rr(g, x, y - 20, 1, 4, pal[2]);
    row(8, y - 22, 0.34); row(7, y - 23, 0.66); row(5, y - 24, 0.78); row(3, y - 25, 0.86); row(1, y - 26, 0.6); row(1, y - 27, 0.9); row(0, y - 28, 0.9); for (const d of [-8, 8]) { dot(g, x + d, y - 23, pal[4]); dot(g, x + d + Math.sign(d), y - 24, pal[4]); }
    if (snow) { for (const [w, k] of [[7, 24], [5, 25], [3, 26]]) rr(g, x - w, y - k, w * 2 + 1, 1, snow[4]); rr(g, x - 1, y - 29, 3, 2, snow[4]); rr(g, x - 5, y - 16, 2, 1, snow[4]); } else if (moss) for (let i = 0; i < 9; i++) dot(g, x - 6 + R0(H(i, 1, seed) * 12), y - 1 - R0(H(i, 2, seed) * 3) - (i % 3 === 0 ? 21 : 0), i % 2 ? moss : sh(moss, 0.2));
  };
  // 老樹幹：樹皮是一道一道直的裂紋，底下的根往兩邊撐開；cx 中心、y 樹腳、w 樹身寬、h 高（可以高過畫面）；o.moss 向光那一面長苔、o.lean 往右斜多少
  P.oldTrunk = (g, cx, y, w, h, c, o = {}) => {
    const { seed = 1, moss, snow, lean = 0, flare = 1 } = o, pal = six(c);
    for (let yy = Math.max(0, R0(y - h)); yy <= y + 3; yy++) {
      const d = Math.max(0, y - yy), m = cx + lean * d + Math.sin(yy * 0.05 + seed) * w * 0.07, f = flare * w * 0.8 * Math.exp(-d / (w * 0.4)), hw = w / 2 * (1 - d / h * 0.16);
      for (let x = Math.max(0, Math.floor(m - hw - f)); x <= Math.min(319, m + hw + f); x++) {
        const a = (x - m) / (hw + f); if (yy > y - 1 && N(x * 0.28, 1, seed) < 0.36 + (yy - y) * 0.12) continue;
        const q = (x - m) / (1 + f / hw * 0.7) + Math.sin(yy * 0.08 + seed) * 1.2, gr = N(q * 0.36, yy * 0.04, seed + 1); let t = 0.2 + 0.6 * Math.sqrt(Math.max(0, 1 - Math.pow((a + 0.3) / 1.32, 2))) + (gr - 0.5) * 0.66 + (N(x * 0.5, yy * 0.24, seed + 2) - 0.5) * 0.22;
        if (Math.abs(gr - 0.5) < 0.04) t -= 0.26; if (a < -0.9) t += 0.14; else if (a > 0.84) t -= 0.16;
        if (d < w * 0.6) { const n = 1 - d / (w * 0.6); t += (Math.sin(a * 8 + seed * 2 + d * 0.12) * 0.2 - 0.2) * n; }   // 樹腳：一條一條的根，貼地的地方比較暗
        let col = pick(pal, t, x, yy); if (moss && a < 0.3) { const mo = N(x * 0.17, yy * 0.06, seed + 5) + (N(x * 0.6, yy * 0.5, seed + 6) - 0.5) * 0.34 - 0.54 - a * 0.16 - Math.min(0.2, d / 260); if (mo > 0 && H(x, yy, seed + 9) < 0.45 + mo * 5) col = sh(moss, cl((t - 0.66) * 0.9, -0.5, 0.2)); }
        if (snow && a < -0.5 - N(yy * 0.3, 2, seed + 7) * 0.5 + (N(3, yy * 0.07, seed + 8) - 0.5) * 0.5) col = snow[a < -0.86 ? 4 : 2]; dot(g, x, yy, col);
      }
    }
  };
  // 一段橫躺的木頭：右邊那一頭看得到年輪；x0～x1、y 是木頭底、r 粗細的一半
  P.fallen = (g, x0, x1, y, r, c, o = {}) => {
    const { seed = 2, moss, snow } = o, pal = six(c); rr(g, x0 + 3, y, x1 - x0, 2, 'rgba(6,8,16,0.34)');
    for (let x = x0; x < x1; x++) for (let k = 0; k < r * 2; k++) { const v = k / (r * 2 - 1), e = x < x0 + 3 ? (H(k, 1, seed) * 3) : 0; if (x - x0 < e) continue; const gr = N(x * 0.05, k * 0.8, seed); let t = 0.86 - v * 0.7 + (gr - 0.5) * 0.5 + (N(x * 0.4, k, seed + 2) - 0.5) * 0.16; if (Math.abs(gr - 0.5) < 0.05) t -= 0.2; let col = pick(pal, t, x, y - r * 2 + k); if (moss && v < 0.62 && N(x * 0.12, k * 0.3, seed + 4) > 0.42 + v * 0.3) col = sh(moss, 0.24 - v * 0.7); if (snow && v < 0.34 + (N(x * 0.14, 2, seed) - 0.5) * 0.4) col = snow[k === 0 ? 2 : v < 0.24 ? 4 : 3]; dot(g, x, y - r * 2 + k, col); }
    for (let yy = -r; yy <= r; yy++) for (let xx = -r * 0.6; xx <= r * 0.6; xx++) { const d = Math.sqrt(xx * xx / 0.36 + yy * yy); if (d > r + 0.2) continue; dot(g, x1 + xx, y - r + yy, d > r - 1 ? pal[1] : pal[(R0(d) & 1) + 3 + (d < 1 ? -1 : 0)]); }
  };
  // 往上走的石階：上面窄、下面寬，每一階看得到踏面和立面，石頭一塊一塊的；cx 可以給函式（彎的石階）
  P.stairs = (g, cx, y0, y1, w0, w1, c, o = {}) => {
    const { seed = 4, snow, moss, h0 = 2.4, h1 = 5.4, worn = 0.12, side } = o, pal = six(c), at = typeof cx === 'function' ? cx : () => cx, out = [];
    for (let y = y0, r = 0; y < y1; r++) {
      const u = (y - y0) / (y1 - y0), hs = Math.max(2, R0(h0 + (h1 - h0) * u)), tr = Math.max(1, R0(hs * 0.46)), hw = (w0 + (w1 - w0) * u) / 2, m = at(y), xa = R0(m - hw), xb = R0(m + hw), bw = 9 + u * 17; out.push([y, xa, xb, hs]);
      for (let k = 0; k < hs && y + k < y1; k++) for (let x = Math.max(0, xa); x < Math.min(320, xb); x++) {
        const f = (x - xa) / bw + (r & 1) * 0.5 + H(r, 9, seed) * 0.3, b = Math.floor(f), jx = (f - b) * bw, a = (x - m) / hw, q = (H(r, b, seed) - 0.5) * 0.2 + (N(x * 0.14, (y + k) * 0.5, seed + 1) - 0.5) * 0.24 - a * 0.07; let t = k < tr ? 0.76 + q - Math.exp(-a * a * 9) * worn : 0.36 + q; if (k === tr - 1) t = 0.95 + q * 0.4; if (k === hs - 1) t -= 0.24; if (jx < 1) t -= 0.3;
        let col = pick(pal, t, x, y + k); if (moss && Math.abs(a) > 0.4 && N(x * 0.16, r * 0.7, seed + 5) > 1.16 - Math.abs(a) * 0.5 - (k === tr ? 0.1 : 0) && H(x, y + k, seed + 6) > 0.2) col = sh(moss, (k < tr ? -0.08 : -0.34) + (H(x, y + k, 4) - 0.5) * 0.2);
        if (snow && k < tr) { const s = N(x * 0.08, r, seed + 7) + Math.abs(a) * 0.35; if (s > 0.42) col = pick(snow, 0.94 - a * 0.1 - (k === 0 && tr > 1 ? 0.24 : 0), x, y + k); } else if (snow && k === tr && H(x, r, seed + 8) > 0.55) col = snow[3];
        dot(g, x, y + k, col);
      }
      if (side) side(y, xa, xb, hs, u, r);
      y += hs;
    }
    return out;
  };
  // 遠處的小房子：x 左、y 牆腳、w 寬、h 牆高；o.lit 點著燈
  P.hut = (g, x, y, w, h, o = {}) => {
    const { day = true, snow, lit, seed = R0(x + y), tile = day ? '#535a6e' : '#181c2c', rh = Math.max(2, R0(w * 0.32)) } = o, wall = o.wall || (day ? ['#e0d6c2', '#d2c4aa', '#c4b49c'][seed % 3] : '#2c2c40');
    P.plaster(g, x, y - h, x + w, y, wall, { eave: 2, damp: 2, seed }); P.tiles(g, x - 2, x + w + 2, y - h - rh, y - h, tile, { inset: Math.max(1, R0(w * 0.22)), pitch: 3, curl: 1, seed, snow });
    const ww = w > 9 ? 3 : 2, wh = Math.max(2, Math.min(3, h - 2)), on = '#ffc866', off = day ? '#5c4a3c' : '#12121e'; rr(g, x + 2, y - h + 2, ww, wh, lit ? on : off); if (w > 8) rr(g, x + w - 2 - ww, y - h + 2, ww, h - 2, day ? '#74503a' : lit ? '#a86a34' : '#12121e'); if (w > 13) rr(g, x + (w >> 1) - 1, y - h + 2, ww, wh, lit ? '#f0a848' : off);
    if (lit) P.ditherGlow(g, x + 3, y - h + 3, 7, '#ffb860', 0.3);
  };
  // 茅草頂：一層疊一層的草束，簷口長短不齊，屋脊壓著竹條；x0～x1 是簷口兩端、yr 屋脊、ye 簷口、inset 屋脊比簷口縮進去多少
  P.thatchRoof = (g, x0, x1, yr, ye, c, o = {}) => {
    const { inset = 24, seed = 1, snow, courses = 4, ridge = '#6a5434' } = o, pal = six(c), W = x1 - x0;
    for (let y = yr; y <= ye + 4; y++) {
      const v = Math.min(1, (y - yr) / (ye - yr)), k = Math.pow(1 - v, 1.12), xa = x0 + inset * k - (H(y, 1, seed) > 0.6 ? 1 : 0), xb = x1 - inset * k + (H(y, 2, seed) > 0.6 ? 1 : 0);
      for (let x = Math.ceil(xa); x < xb; x++) {
        if (x < 0 || x > 319) continue; const u = (x - xa) / (xb - xa), s = Math.floor(u * W);
        if (y > ye && H(x, 3, seed) < (y - ye) * 0.24) continue;   // 垂下來長短不一的草
        const cf = v * courses + (H(s, 4, seed) - 0.5) * 0.22 + N(u * 7, 1, seed) * 0.3, ci = Math.floor(cf), f = cf - ci;
        let t = 0.56 + (H(s, ci, seed + 5) - 0.5) * 0.42 + (N(s * 0.07, y * 0.14, seed) - 0.5) * 0.36 - (u - 0.4) * 0.22; if (f < 0.14) t -= 0.34; else if (f > 0.72) t += 0.13; if (y > ye) t -= 0.24; if (y < yr + 2) t += 0.12;
        let col = pick(pal, t, x, y);
        if (snow) { const lim = 0.66 + N(u * 9, 7, seed) * 0.42; if (v < lim - 0.07) col = pick(snow, 0.88 - v * 0.16 - (u - 0.4) * 0.16 + (N(s * 0.09, y * 0.1, seed + 8) - 0.5) * 0.36, x, y); else if (v < lim) col = snow[1]; else if (y > ye && H(x, 9, seed) > 0.72) col = snow[4]; }
        dot(g, x, y, col);
      }
    }
    if (snow) { for (let x = Math.ceil(x0 + inset); x < x1 - inset; x++) { dot(g, x, yr - 1, snow[4]); if (N(x * 0.15, 2, seed) > 0.4) dot(g, x, yr - 2, snow[4]); } }
    else if (ridge) { const rp = six(ridge); for (let x = Math.ceil(x0 + inset - 2); x < x1 - inset + 2; x++) { dot(g, x, yr - 1, rp[4]); dot(g, x, yr, rp[2]); dot(g, x, yr + 1, rp[0]); } for (let x = x0 + inset + 3; x < x1 - inset; x += 11) { BGX.line(g, x - 3, yr + 5, x + 1, yr - 3, rp[1]); BGX.line(g, x + 4, yr + 5, x, yr - 3, rp[3]); } }
  };
  // 原木疊的牆：一根一根圓的，兩頭露出年輪
  P.logs = (g, x0, y0, x1, y1, c, o = {}) => {
    const { seed = 1, lh = 5, ends = true, tone } = o, pal = six(c);
    for (let y = y0; y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
      const r = Math.floor((y - y0) / lh), f = (y - y0) % lh; let t = [0.8, 0.66, 0.5, 0.34, 0.06, 0.06][Math.min(5, R0(f * 4 / (lh - 1)))] + (N(x * 0.09, r * 5 + f * 0.3, seed) - 0.5) * 0.4 + (H(r, 1, seed) - 0.5) * 0.14; if (H((x + r * 7) >> 4, r, seed + 2) > 0.82 && Math.hypot(((x + r * 7) & 15) - 8, (f - 2) * 1.4) < 1.6) t -= 0.3; if (tone) t += tone(x, y); dot(g, x, y, pick(pal, t, x, y));
    }
    if (ends) for (let y = y0, r = 0; y + lh <= y1 + 1; y += lh, r++) for (const s of [0, 1]) { const ex = s ? x1 - 1 + (r & 1) : x0 - 3 - (r & 1); for (let j = 0; j < lh - 1; j++) for (let i = 0; i < 4; i++) { const d = Math.hypot(i - 1.5, j - (lh - 2) / 2); dot(g, ex + i, y + j, d > 1.9 ? pal[0] : d > 1.1 ? pal[3] : pal[5]); } }
  };
  // 遠山：一座一座前後疊著，高的在後面比較淡，每一座的山腳都沒進霧裡；y 山腳、amp 最高多高、snow 積雪的顏色、trees 山脊上長著樹、foot 霧從多高開始、list 自己指定每一座 [中心 x, 高, 半寬]
  P.range = (g, y, amp, o = {}) => {
    const { seed = 1, n = 6, c = '#7a9aae', lit = sh(c, 0.24), dark = sh(c, -0.26), mist = '#e8e8de', snow, trees, wide = 1, haze = 0.34, foot = 0.6, x0 = -24, x1 = 344, sharp = 1.12, min = 0.4, list } = o, L = [], lv = [0, 0.28, 0.56, 0.82];
    if (list) list.forEach(([cx, h, w], i) => L.push([cx, h, w, i])); else for (let i = 0; i < n; i++) { const h = amp * (min + (1 - min) * H(i, 1, seed)); L.push([x0 + (x1 - x0) * (i + 0.15 + H(i, 2, seed) * 0.7) / n, h, h * (1.3 + H(i, 3, seed) * 0.9) * wide, i]); }
    L.sort((a, b) => b[1] - a[1]);
    L.forEach(([cx, h, w, i], r) => {
      const hz = haze * (1 - r / L.length), pal = [dark, P.mix(c, dark, 0.5), c, P.mix(c, lit, 0.5), lit].map((q) => P.mix(q, mist, hz)), M = lv.map((k) => pal.map((q) => P.mix(q, mist, k))), S = snow ? lv.map((k) => [P.mix(snow, c, 0.5), P.mix(snow, c, 0.24), snow].map((q) => P.mix(P.mix(q, mist, hz * 0.5), mist, k))) : null, sd = seed * 13 + i, T = [];
      const hgt = (x) => { const d = Math.abs(x - cx) / w; return d >= 1 ? -1 : h * Math.pow(1 - d, sharp) + ((N(x * 0.09, 1, sd) - 0.5) * 0.26 + (N(x * 0.3, 2, sd) - 0.5) * 0.09) * h * Math.min(1, (1 - d) * 2.4); };
      for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(320, cx + w); x++) {
        const hh = hgt(x); if (hh < 1) continue; const ty = R0(y - hh); T[x] = ty; const slope = hgt(x + 2) - hgt(x - 2), sl = snow ? Math.max(2, (hh - h * 0.36) * 0.62 + (N(x * 0.3, 3, sd) - 0.5) * h * 0.2) : 0;
        for (let yy = Math.max(0, ty); yy < y; yy++) {
          const dep = yy - (y - h), ridge = cx + (N(dep * 0.08, i, sd) - 0.5) * w * 0.34 + dep * 0.1 * (i & 1 ? 1 : -1), side = x - ridge, s = cl(side / 5, -1, 1), dir = side < 0 ? 1 : -1, st = N((x + dir * dep * 0.62) * 0.2, dep * 0.07 + i * 7, sd + 3), up = yy - ty;
          let t = 0.52 - s * 0.2 + (st - 0.5) * 0.72; if (st > 0.44 && st < 0.5 && side > 0) t -= 0.14; if (up === 0) t += slope >= -0.2 ? 0.36 : 0.06; else if (up === 1 && slope > 0) t += 0.14;
          const m = Math.pow(cl((yy - (y - h * foot)) / (h * foot), 0, 1), 1.5), by = BAY[(yy & 3) * 4 + (x & 3)] / 16, lvI = Math.min(3, Math.floor(m * 3.4 + by * 0.9));
          let col = M[lvI][cl(Math.floor(t * 5 + (by - 0.47) * 0.9), 0, 4)]; if (snow && up < sl) col = S[lvI][t > 0.46 ? 2 : t > 0.28 ? 1 : 0]; dot(g, x, yy, col);
        }
      }
      if (trees) { const a = P.mix(sh(c, -0.34), mist, hz * 0.7), b = P.mix(sh(c, -0.14), mist, hz * 0.7); for (let x = Math.max(4, R0(cx - w)); x < Math.min(316, cx + w); x += 3 + R0(H(x, 5, sd) * 6)) { const ty = T[x]; if (ty == null || y - ty < h * 0.3 || H(x, 6, sd) < 0.35) continue; const q = 3 + R0(H(x, 7, sd) * 3); for (let k = 0; k < q; k++) { const e = Math.min(2, (k * 0.7) | 0); rr(g, x - e, ty - q + k + 1, e * 2 + 1, 1, snow && k < q - 1 ? P.mix(snow, a, 0.18 + k * 0.16) : a); if (!snow) dot(g, x - e, ty - q + k + 1, b); } } }
    });
  };
  // 銀河：一條寬窄不一的光帶，中間有暗的縫，line 是中心線的兩頭 [x0, y0, x1, y1]、w 半寬、y1 畫到多低
  P.galaxy = (g, line, w, y1, o = {}) => {
    const { seed = 5, pal = ['#18244e', '#223266', '#33427e', '#4c5698', '#7272b0', '#a094c4', '#d6c6da'], a = 1, star = 1 } = o, [ax, ay, bx, by] = line, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    g.save();
    for (let y = 0; y < y1; y++) for (let x = 0; x < 320; x++) {
      const px = x - ax, py = y - ay, s = (px * ux + py * uy) / L, d = -px * uy + py * ux + (N(s * 4.6 + 3, 1, seed) - 0.5) * w * 0.9, ww = w * (0.66 + 0.7 * N(s * 3.2 + 7, 2, seed)), e = d / ww, b = Math.exp(-e * e * 1.5); if (b < 0.05) continue;
      const n = N(x * 0.05, y * 0.06, seed) * 0.46 + N(x * 0.13, y * 0.15, seed + 1) * 0.32 + N(x * 0.32, y * 0.34, seed + 2) * 0.22, lane = Math.exp(-Math.pow((d - (N(s * 7, 3, seed) - 0.5) * ww * 0.8) / (ww * 0.24), 2)) * cl((N(s * 6 + 1, 4, seed) - 0.26) * 2, 0, 1);
      const v = b * (0.2 + 1.05 * n) * (1 - lane * 0.7), k = (v - 0.1) * 1.24; if (k > 0 && k * 7 > BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.1) { g.globalAlpha = a * Math.min(1, 0.45 + k); dot(g, x, y, pick(pal, k, x, y)); }
      const q = H(x, y, seed + 9); if (q > 1 - 0.055 * b * star * (0.3 + n)) { g.globalAlpha = a; dot(g, x, y, q > 1 - 0.018 * b ? '#ffffff' : H(x, y, seed + 10) > 0.7 ? '#ffe6c0' : '#c4ccf4'); }
    }
    g.restore();
  };
  // ---------- 石雕 ----------
  // 用一塊一塊鼓起來的石頭疊成一尊石像，算出每一格的高低再由左上打光，所以同一份石像大的小的、遠的近的都能用
  //   parts：['e', 中心x, y, 半寬, 半高, 底高, 鼓多高]、['c', x0, y0, 粗0, x1, y1, 粗1, 底高]、['p', [[x,y]…], 底高, 圓角, 鼓的倍數]、['b', x0, y0, x1, y1, 底高, 斜角]，最後可以多一個 { tex } 花紋
  //   座標是原尺寸，腳底中央 0,0，往上是負的；rot 歪多少（弧度，正的往右倒）、only(x, y) 只畫哪裡。cuts 缺角 [x, y, 半徑]、lines 刻痕 [[x,y]…, 多深]、moss 青苔多少、dim [霧的顏色, 多淡]、warm(x, y) 火光多強
  const segD = (u, v, ax, ay, bx, by) => { const ex = bx - ax, ey = by - ay, k = cl(((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); return [Math.hypot(u - ax - ex * k, v - ay - ey * k), k]; };
  const polyD = (pts, u, v) => { let d = 1e9, c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; d = Math.min(d, segD(u, v, ax, ay, bx, by)[0]); if ((ay > v) !== (by > v) && u < (bx - ax) * (v - ay) / (by - ay) + ax) c = !c; } return c ? d : -d; };
  const zOf = (p, u, v) => {
    if (p[0] === 'e') { const q = 1 - ((u - p[1]) / p[3]) ** 2 - ((v - p[2]) / p[4]) ** 2; return q <= 0 ? null : p[5] + p[6] * Math.sqrt(q); }
    if (p[0] === 'c') { const [d, k] = segD(u, v, p[1], p[2], p[4], p[5]), r = p[3] + (p[6] - p[3]) * k; return d >= r ? null : p[7] + Math.sqrt(r * r - d * d); }
    if (p[0] === 'b') { const d = Math.min(u - p[1], p[3] - u, v - p[2], p[4] - v); return d < 0 ? null : p[5] - Math.max(0, p[6] - d); }
    const d = polyD(p[1], u, v); if (d <= 0) return null; const r = p[3] || 1, k = 1 - Math.min(1, d / r); return p[2] + r * (p[4] == null ? 1 : p[4]) * Math.sqrt(1 - k * k);
  };
  const WARM = ['#2a1712', '#4c2a1c', '#74432a', '#a0643a', '#cc9054', '#f0c080'], MOSSP = ['#1a2422', '#28362e', '#3c4a3a', '#566448', '#74805c'];
  P.sculpt = (g, x, y, s, parts, pal, o = {}) => {
    const { flip = 1, rot = 0, seed = 1, moss = 0, cuts = [], lines = [], dim, warm, only, snow, light = 1, shade: sd = 0.06 } = o;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const ext = (a, b, r) => { x0 = Math.min(x0, a - r); x1 = Math.max(x1, a + r); y0 = Math.min(y0, b - r); y1 = Math.max(y1, b + r); };
    for (const p of parts) { if (p[0] === 'e') { ext(p[1], p[2], 0); ext(p[1] - p[3], p[2] - p[4], 0); ext(p[1] + p[3], p[2] + p[4], 0); } else if (p[0] === 'c') { ext(p[1], p[2], p[3]); ext(p[4], p[5], p[6]); } else if (p[0] === 'b') { ext(p[1], p[2], 0); ext(p[3], p[4], 0); } else for (const q of p[1]) ext(q[0], q[1], 0); }
    if (flip < 0) [x0, x1] = [-x1, -x0];
    const ca = Math.cos(rot), sa = Math.sin(rot); if (rot) { const Q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b]) => [a * ca - b * sa, a * sa + b * ca]); x0 = Math.min(...Q.map((q) => q[0])); x1 = Math.max(...Q.map((q) => q[0])); y0 = Math.min(...Q.map((q) => q[1])); y1 = Math.max(...Q.map((q) => q[1])); }
    const W = Math.ceil((x1 - x0) * s) + 4, HH = Math.ceil((y1 - y0) * s) + 4, bx = Math.floor(x0 * s) - 1, by = Math.floor(y0 * s) - 1;
    const back = (i, j) => { const a = (bx + i + 0.5) / s, b = (by + j + 0.5) / s; return [(a * ca + b * sa) * flip, b * ca - a * sa]; };   // 畫面上的一格換回石像自己的座標
    const Z = new Float32Array(W * HH).fill(-99), I = new Int16Array(W * HH).fill(-1), at = (i, j) => (i < 0 || j < 0 || i >= W || j >= HH ? -99 : Z[j * W + i]);
    // 每一塊只算它自己的範圍（一尊石像有幾十塊，全部都算會太慢）
    const box = (p) => p[0] === 'e' ? [p[1] - p[3], p[2] - p[4], p[1] + p[3], p[2] + p[4]] : p[0] === 'c' ? [Math.min(p[1] - p[3], p[4] - p[6]), Math.min(p[2] - p[3], p[5] - p[6]), Math.max(p[1] + p[3], p[4] + p[6]), Math.max(p[2] + p[3], p[5] + p[6])] : p[0] === 'b' ? p.slice(1, 5) : [Math.min(...p[1].map((q) => q[0])), Math.min(...p[1].map((q) => q[1])), Math.max(...p[1].map((q) => q[0])), Math.max(...p[1].map((q) => q[1]))];
    for (let k = 0; k < parts.length; k++) {
      const [a0, b0, a1, b1] = box(parts[k]), C = [[a0, b0], [a1, b0], [a0, b1], [a1, b1]].map(([a, b]) => [((a * flip) * ca - b * sa) * s, ((a * flip) * sa + b * ca) * s]), i0 = Math.max(0, Math.floor(Math.min(...C.map((q) => q[0]))) - bx - 1), i1 = Math.min(W, Math.ceil(Math.max(...C.map((q) => q[0]))) - bx + 1), j0 = Math.max(0, Math.floor(Math.min(...C.map((q) => q[1]))) - by - 1), j1 = Math.min(HH, Math.ceil(Math.max(...C.map((q) => q[1]))) - by + 1);
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const [u, v] = back(i, j), z = zOf(parts[k], u, v); if (z != null && z > Z[j * W + i]) { Z[j * W + i] = z; I[j * W + i] = k; } }
    }
    for (const [cx, cy, cr] of cuts) for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) { if (I[j * W + i] < 0) continue; const [u, v] = back(i, j), d = Math.hypot(u - cx, v - cy); if (d < cr * 1.33 && d < cr * (0.72 + N(u * 0.7, v * 0.7, seed + 3) * 0.6)) { Z[j * W + i] = -99; I[j * W + i] = -1; } }
    const LB = lines.map((L) => { const q = L.filter((a) => a.length); return [Math.min(...q.map((a) => a[0])) - 2 - 2 / s, Math.min(...q.map((a) => a[1])) - 2 - 2 / s, Math.max(...q.map((a) => a[0])) + 2 + 2 / s, Math.max(...q.map((a) => a[1])) + 2 + 2 / s]; });
    const P6 = dim ? pal.map((c) => P.mix(c, dim[0], dim[1])) : pal, M6 = dim ? MOSSP.map((c) => P.mix(c, dim[0], dim[1])) : MOSSP;
    for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) {
      const z = Z[j * W + i]; if (z < -90) continue;
      const [u, v] = back(i, j), l = at(i - 1, j), r = at(i + 1, j), t0 = at(i, j - 1), b0 = at(i, j + 1), lim = 3 / s;
      const gx = ((r < -90 ? z - 3 : cl(r, z - lim, z + lim)) - (l < -90 ? z - 3 : cl(l, z - lim, z + lim))) * s / 2, gy = ((b0 < -90 ? z - 2 : cl(b0, z - lim, z + lim)) - (t0 < -90 ? z - 3 : cl(t0, z - lim, z + lim))) * s / 2, n = 1 / Math.sqrt(gx * gx + gy * gy + 1);
      let t = sd + 0.76 * light * Math.max(0, (gx * 0.56 + gy * 0.6 + 0.6) * n), ao = 0;
      for (let k = 1; k < 5; k++) if (at(i - k, j - k) * s - z * s > k * 1.15) { t -= 0.17; break; }                    // 上面那塊凸出來，影子落在這裡
      for (const [a, b, k] of [[-1, 0, 1], [1, 0, 1], [0, -1, 1.3], [0, 1, 0.8], [-1, -1, 0.7], [1, -1, 0.6]]) { const q = at(i + a, j + b); if (q > z + 1.1 / s) ao += k * Math.min(1, (q - z) * s * 0.3); }
      t -= Math.min(0.34, ao * 0.17); if (l < -90 || t0 < -90) t += 0.1; if (r < -90) t -= 0.14;                       // 兩塊石頭交界的縫是暗的
      t += (N(u * 0.3, v * 0.3, seed) - 0.5) * 0.24 + (H(bx + i, by + j, seed + 1) - 0.5) * 0.08; if (H(bx + i, by + j, seed + 2) > 0.975) t -= 0.16;
      const st = N(u * 0.5, v * 0.09, seed + 5); if (st > 0.66) t -= (st - 0.66) * 1.1;                                // 雨水留下的一條條水痕
      const ex = parts[I[j * W + i]]; const last = ex[ex.length - 1]; if (last && last.tex) t += last.tex(u, v); if (last && last.add) t += last.add;
      for (let n0 = 0; n0 < lines.length; n0++) { const L = lines[n0], bb = LB[n0]; if (u < bb[0] || v < bb[1] || u > bb[2] || v > bb[3]) continue; const dp = typeof L[L.length - 1] === 'number' ? L[L.length - 1] : 0.26; for (let q = 1; q < L.length && L[q].length; q++) { const [d] = segD(u, v, L[q - 1][0], L[q - 1][1], L[q][0], L[q][1]); if (d < 0.5 / Math.min(1, s) * 0.95) t -= dp; else if (segD(u - 1 / s * flip, v - 1 / s, L[q - 1][0], L[q - 1][1], L[q][0], L[q][1])[0] < 0.5 / s) t += 0.1; } }
      const px = x + bx + i, py = y + by + j; if (only && !only(px, py)) continue; const ms = moss > 0 ? N(u * 0.22, v * 0.22, seed + 7) + (gy > 0.4 ? 0.2 : 0) + (v > -9 ? 0.12 : v < -38 ? -0.16 : 0) : 0;
      let c = moss > 0 && ms > 1 - moss * 0.6 && H(px, py, seed + 8) > 0.22 ? pick(M6, t, px, py) : pick(P6, t, px, py);
      if (warm) { const w = Math.floor(cl(warm(px, py), 0, 1) * 4 + (BAY[(py & 3) * 4 + (px & 3)] + 0.5) / 16) / 4; if (w > 0) c = P.mix(c, pick(WARM, t, px, py), w * 0.8); }
      if (snow && (t0 < z - 1.6 / s || at(i, j - 2) < z - 1.6 / s) && H(px, py, seed + 9) > 0.12) c = pick(snow, t0 < z - 1.6 / s ? 0.95 : 0.62, px, py);   // 朝上的面積雪
      dot(g, px, py, c);
    }
  };
  // 魚鱗甲的花紋：一排一排錯開的半圓
  const scaleTex = (k) => (u, v) => { const q = v / k, j = Math.floor(q), a = ((u / k + (j & 1) * 0.5) % 1 + 1) % 1 - 0.5, d = (q - j) - (1 - a * a * 3); return d > -0.16 && d < 0.2 ? -0.24 : q - j < 0.3 ? 0.05 : 0; };
  // 石翁仲。kind：'general' 按劍的武將、'official' 捧笏的文官、'horse' 石馬。h 是整尊高幾格（連石座），腳底 y
  const GUARDS = {
    general: { h: 62, parts: [
      ['p', [[-9, -42], [9, -42], [12.6, -9], [-12.6, -9]], 0, 5, 0.5], ['e', -5, -10.4, 4.4, 3, 4, 4], ['e', 5, -10.4, 4.4, 3, 4, 4],
      ['p', [[-8, -29], [8, -29], [10.6, -12], [-10.6, -12]], 2, 9, 0.5], ['p', [[-9.4, -28.5], [-2, -28.5], [-2.8, -15.4], [-11.6, -13.8]], 6, 5, 0.7, { tex: scaleTex(3) }], ['p', [[9.4, -28.5], [2, -28.5], [2.8, -15.4], [11.6, -13.8]], 6, 5, 0.7, { tex: scaleTex(3) }],
      ['p', [[-8.8, -43], [8.8, -43], [8.2, -28], [-8.2, -28]], 4, 9, 0.8], ['e', -4.3, -37.4, 4.2, 4.4, 10, 3.4], ['e', 4.3, -37.4, 4.2, 4.4, 10, 3.4], ['p', [[-9.4, -30.8], [9.4, -30.8], [9.8, -27.2], [-9.8, -27.2]], 10, 1.8, 1],
      ['c', -11, -39, 4.4, -12.4, -31.6, 3.8, 5], ['c', 11, -39, 4.4, 12.4, -31.6, 3.8, 5], ['e', -11, -40.6, 5.6, 5.4, 7, 6], ['e', 11, -40.6, 5.6, 5.4, 7, 6],
      ['b', -2, -26, 2, -9.4, 15, 1, { add: 0.12 }], ['p', [[-5.6, -27], [0, -28.4], [5.6, -27], [4.8, -24.2], [-4.8, -24.2]], 15, 1.2, 1], ['c', -12, -31.4, 3.7, -3, -29, 3, 10], ['c', 12, -31.4, 3.7, 3, -29, 3, 10], ['e', 0, -30, 4.4, 3.2, 14.5, 4, { add: 0.08 }],
      ['p', [[-7, -44], [7, -44], [5, -39.8], [0, -37.6], [-5, -39.8]], 10, 2, 0.9], ['p', [[-5.8, -52], [5.8, -52], [6.2, -46.6], [4, -41.4], [-4, -41.4], [-6.2, -46.6]], 10.6, 6, 0.6, { add: 0.08 }],
      ['p', [[-9.4, -51.6], [-6, -51.6], [-5.8, -45], [-7.4, -41], [-11, -42.4]], 11, 2.6, 1], ['p', [[9.4, -51.6], [6, -51.6], [5.8, -45], [7.4, -41], [11, -42.4]], 11, 2.6, 1], ['p', [[-8, -51], [-7.4, -55.4], [-4, -59.4], [4, -59.4], [7.4, -55.4], [8, -51]], 11, 7.4, 0.8],
      ['b', -9.4, -53, 9.4, -50.8, 17.4, 1], ['e', 0, -55, 2.6, 2.4, 16.4, 3], ['c', 0, -59, 1.7, 0, -62, 0.9, 12], ['p', [[-1, -49], [1, -49], [1.6, -45.4], [-1.6, -45.4]], 14, 1.4, 1.4], ['p', [[-4, -44.8], [4, -44.8], [2.8, -40], [0, -36.8], [-2.8, -40]], 14, 1.8, 1],
      ['b', -14, -9.6, 14, -7, 12, 1], ['b', -13, -7, 13, -1.4, 10, 0.6], ['b', -15, -2.4, 15, 0, 13, 1]],
      lines: [[[-4.8, -48.6], [-2.4, -48], 0.5], [[2.4, -48], [4.8, -48.6], 0.5], [[-2.6, -44], [2.6, -44], 0.3], [[-3, -24], [-3, -10.4], 0.4], [[3, -24], [3, -10.4], 0.4], [[-9, -5.6], [-5, -3.6], [-1, -5.6], [3, -3.6], [7, -5.6], [11, -3.6]], [[-1.6, -42], [-1.2, -39]], [[1.6, -42], [1.2, -39]], [[-14, -38.4], [-8, -37.6], 0.18], [[14, -38.4], [8, -37.6], 0.18]] },
    official: { h: 57, parts: [
      ['p', [[-7, -39], [7, -39], [9.4, -9], [-9.4, -9]], 2, 9, 0.7], ['e', -3.6, -9.8, 3.8, 2, 8, 3], ['e', 3.6, -9.8, 3.8, 2, 8, 3], ['p', [[-7.4, -39.6], [7.4, -39.6], [7, -27], [-7, -27]], 4, 7, 0.8],
      ['p', [[-9.4, -38], [-5.6, -38.6], [-1, -30.6], [-1.2, -16], [-6.6, -14], [-10.6, -20]], 8, 4.4, 0.8], ['p', [[9.4, -38], [5.6, -38.6], [1, -30.6], [1.2, -16], [6.6, -14], [10.6, -20]], 8, 4.4, 0.8],
      ['b', -1.7, -43, 1.7, -28.6, 16, 1], ['e', 0, -29.8, 3.4, 2.6, 14.6, 3.4], ['p', [[-5, -48], [5, -48], [5.2, -43], [3.2, -38.4], [-3.2, -38.4], [-5.2, -43]], 9, 5, 0.7], ['p', [[-5.4, -48], [-4.6, -52.4], [-6, -57], [0, -58], [6, -57], [4.6, -52.4], [5.4, -48]], 9, 3, 0.8], ['b', -6, -49.6, 6, -47.6, 14, 1], ['e', 0, -44, 1.3, 2.2, 12.6, 2.4], ['p', [[-3, -41], [3, -41], [1.8, -36.4], [0, -33.8], [-1.8, -36.4]], 12, 1.6, 1],
      ['b', -12.4, -9, 12.4, -6.6, 12, 1], ['b', -11.4, -6.6, 11.4, -1.4, 10, 0.6], ['b', -13, -2.4, 13, 0, 13, 1]],
      lines: [[[-4, -45.6], [-2, -45.1]], [[2, -45.1], [4, -45.6]], [[-2.2, -42], [-2.2, -29]], [[2.2, -42], [2.2, -29]], [[-3.4, -26], [-4.6, -17]], [[-6.2, -29], [-8, -19]], [[3.4, -26], [4.6, -17]], [[6.2, -29], [8, -19]], [[0, -27], [0, -11]], [[-3.4, -56.6], [-3.4, -49]], [[0, -56.6], [0, -49]], [[3.4, -56.6], [3.4, -49]]] },
    horse: { h: 45, parts: [
      ['c', -13, -23, 2.6, -14.6, -11, 2.2, -1], ['c', 9, -22, 2.8, 8.4, -11, 2.2, -1], ['c', -16.8, -29, 2.4, -20, -16, 1.8, 3], ['p', [[-15, -24], [13, -24], [12, -8], [-14, -8]], -4, 3, 0.3],
      ['e', -10.6, -26.6, 8.8, 8.2, 2, 8], ['c', -9, -27, 7, 8, -27, 6.6, 2.4], ['e', 9.4, -27, 7.2, 7.6, 2.6, 7], ['c', 11, -29, 5.8, 17.4, -38.6, 3.8, 4], ['c', 17.4, -39, 3.8, 24.4, -33.6, 2.5, 4.4], ['e', 18, -36.8, 3.4, 3.2, 6.4, 3], ['p', [[14.6, -41.6], [16, -45.4], [17.6, -41.4]], 7, 1.2, 1], ['p', [[18, -42], [19.8, -45], [20.4, -41]], 5, 1.2, 1],
      ['p', [[7.4, -33], [11.4, -40.6], [14.6, -42.6], [16, -40], [12, -35], [9.8, -31]], 8, 1.6, 1], ['c', -13.4, -22, 3.6, -11.6, -9.6, 2.4, 6], ['c', 11.6, -22, 3.2, 12, -9.6, 2.3, 6], ['e', -11.4, -9.6, 3, 1.8, 8, 2], ['e', 12.4, -9.6, 3, 1.8, 8, 2],
      ['p', [[-6.6, -34.4], [5.6, -34.4], [6.8, -20], [-7.8, -20]], 10, 1.6, 0.8], ['p', [[-5.4, -34], [4.6, -34], [4, -27.4], [-4.8, -27.4]], 12.4, 1.6, 0.8], ['p', [[-7, -35], [-6.4, -38.4], [-3.8, -36], [2.4, -35.8], [4.8, -39], [6.4, -35]], 9, 1.8, 1],
      ['b', -20, -8.6, 18, -6, 12, 1], ['b', -19, -6, 17, -1.4, 10, 0.6], ['b', -21, -2.4, 19, 0, 13, 1]],
      lines: [[[7, -31], [15, -29.4]], [[8, -23], [15.4, -25]], [[-8, -30], [-17, -28]], [[19, -36], [21.4, -31.6]], [[23, -35.4], [24.4, -32.4]], [[17.8, -38.6], [19, -38.6]], [[-6.4, -22.4], [5.6, -22.4]], [[9.8, -37], [12.8, -36]], [[8.6, -34.6], [11.4, -33.4]]] },
  };
  P.guard = (g, kind, x, y, h, c, o = {}) => {
    const K = GUARDS[kind], s = h / K.h, pal = Array.isArray(c) ? c : [sh(c, -0.62), sh(c, -0.4), sh(c, -0.18), c, sh(c, 0.2), sh(c, 0.44)];
    P.sculpt(g, x, y, s, K.parts, pal, Object.assign({ lines: K.lines }, o));
  };
  // ---------- 墳 ----------
  // 墓碑：'round' 圓頭碑、'cap' 有碑帽的、'slab' 平頭石板、'broken' 斷了上半截。h 是碑高，lean 歪多少，刻的字早就磨平了，只剩幾道淺痕
  const SCRATCH = [[[-2.6, -21], [-2.6, -17], 0.16], [[-2.6, -14], [-2.6, -10], 0.13], [[0.2, -22], [0.2, -18.6], 0.18], [[0.2, -16], [0.2, -9], 0.14], [[2.8, -20], [2.8, -15], 0.13], [[2.8, -12], [2.8, -9], 0.12]];
  const GRAVES = {
    round: { h: 30, parts: [['p', [[-7, -4], [-7, -23], [-5.6, -27], [-2.6, -29.6], [2.6, -29.6], [5.6, -27], [7, -23], [7, -4]], 2, 1.8, 1], ['p', [[-5, -7], [-5, -22], [-3.4, -25.4], [3.4, -25.4], [5, -22], [5, -7]], 3, 0.6, 0.4], ['b', -9.4, -4.6, 9.4, 0, 5, 1.4]], lines: SCRATCH },
    cap: { h: 32, parts: [['b', -6.4, -25, 6.4, -4, 2.4, 1.4], ['b', -4.4, -23, 4.4, -7, 3, 0.4], ['p', [[-9.6, -25], [-8.4, -27.4], [-3.4, -30.4], [3.4, -30.4], [8.4, -27.4], [9.6, -25], [8.2, -23.8], [-8.2, -23.8]], 4, 2.4, 1], ['c', 0, -30, 1.4, 0, -32, 1, 3], ['b', -9.6, -4.8, 9.6, 0, 6, 1.4]], lines: [...SCRATCH, [[-6, -28], [-7, -25]], [[-2, -29.6], [-2.4, -25]], [[2, -29.6], [2.4, -25]], [[6, -28], [7, -25]]] },
    slab: { h: 28, parts: [['p', [[-6, -4], [-5.6, -26.6], [-4, -28], [3.6, -27.4], [5.8, -25.4], [6.2, -4]], 2, 2, 1], ['b', -8, -4, 8, 0, 5, 1.6]], lines: SCRATCH.map((l) => l.map((q) => (typeof q === 'number' ? q : [q[0], q[1] - 1]))) },
    broken: { h: 18, parts: [['p', [[-6.6, -4], [-6.6, -12], [-4, -14], [-2, -11.6], [1, -16.6], [4, -17.8], [6.6, -15], [6.6, -4]], 2, 1.6, 1], ['b', -8.6, -4.4, 8.6, 0, 5, 1.4]], lines: [[[-2.6, -9], [-2.6, -6], 0.14], [[0.4, -12], [0.4, -7], 0.16], [[3, -13], [3, -8], 0.13]] },
  };
  P.grave = (g, kind, x, y, h, c, o = {}) => { const K = GRAVES[kind] || GRAVES.round, pal = Array.isArray(c) ? c : [sh(c, -0.62), sh(c, -0.4), sh(c, -0.18), c, sh(c, 0.2), sh(c, 0.44)]; P.sculpt(g, x, y, h / K.h, K.parts, pal, Object.assign({ lines: K.lines, moss: 0.3, seed: x * 3 + y }, o, { rot: o.lean || 0 })); };
  // 墳包：一堆土，頂上長草，迎光那邊亮；ring 給石頭顏色就在底下圍一圈石頭；lx 光從哪邊來（-1 左、1 右）。pal 由暗到亮五個顏色
  P.barrow = (g, x, y, w, h, pal, o = {}) => {
    const { seed = 1, ring, grass = 1, lean = 0.06, bump = 0.3, only, snow, lx = -1 } = o, top = (i) => { const u = (i / w) - lean, e = 1 - Math.pow(Math.abs(u) * 2, 2.3); return e <= 0 ? 0 : h * Math.pow(e, 0.62) * (0.92 + (N(i * 0.16, 1, seed) - 0.5) * bump); };
    for (let i = -Math.ceil(w * 0.6); i <= w * 0.6; i++) { const m = top(i); if (m < 1) continue; const sl = (top(i + 2) - top(i - 2)) * -lx;
      for (let j = 0; j < m; j++) { const px = R0(x + i), py = R0(y) - 1 - j; if (only && !only(px, py)) continue; const e = m - j; let t = 0.4 + sl * 0.055 + (N(i * 0.13, j * 0.2, seed + 2) - 0.5) * 0.42 + (j / h) * 0.16; if (e < 2) t += 0.2; if (j < 2) t -= 0.18; if (N(i * 0.4, j * 0.24, seed + 3) > 0.7) t += 0.16; let c = pick(pal, cl(t, 0, 0.99), px, py); if (snow && e < 2 + h * 0.34 * N(i * 0.12, 5, seed) + (sl > 0 ? 1.4 : 0)) c = pick(snow, 0.86 - (sl < 0 ? 0.3 : 0), px, py); dot(g, px, py, c); }
      if (grass && !snow && H(i, 5, seed) > 0.46) { const L = 1 + R0(H(i, 6, seed) * 2.6), k = H(i, 7, seed) > 0.5 ? 1 : -1; for (let q = 0; q < L; q++) { const px = R0(x + i + (q > 1 ? k : 0)), py = R0(y - m) - q; if (!only || only(px, py)) dot(g, px, py, pal[H(i, 8, seed) > 0.6 ? 4 : 3]); } } }
    if (ring) { const sp = [sh(ring, -0.5), sh(ring, -0.24), ring, sh(ring, 0.26)]; for (let i = -w * 0.54; i < w * 0.6;) { const bw = 4 + R0(H(R0(i), 3, seed) * 4), bh = 3 + R0(H(R0(i), 4, seed) * 2), dy = R0(Math.sqrt(Math.max(0, 1 - (i / (w * 0.6)) ** 2)) * 2); for (let a = 0; a < bw - 1; a++) for (let b = 0; b < bh; b++) { const px = R0(x + i + a), py = R0(y) + dy - bh + b; if (!only || only(px, py)) dot(g, px, py, sp[cl(R0(2.4 - b * 0.7 - a * 0.16 + H(px, py, seed) * 0.7), 0, 3)]); } i += bw; } }
  };
  // ---------- 老枯樹 ----------
  // 彎來彎去的老樹：樹皮有一條條的裂、樹根扒著地，越往外越細，細枝是暗的剪影。pal 由暗到亮五個顏色
  //   w 樹幹多粗、bend 多彎、lx 光從哪邊來、roots 幾條根、hollow [離地多高, 半寬, 半高, 左右偏多少] 樹洞、snow 積雪的顏色、moss 樹皮上的青苔
  //   limbs 自己指定的粗枝 [[[x, y]…], 頭多粗, 尾多粗, 尾巴再長幾層細枝]；回傳枝頭 [[x, y, 第幾層]…]
  P.deadwood = (g, x, y, h, pal, o = {}) => {
    const { seed = 1, lean = 0, w = h * 0.1, spread = 1, depth = 4, bend = 1, lx = -1, roots = 4, hollow, snow, moss = 0, first = 0.42, only, limbs = [], fork = 0.5 } = o, tips = []; let n = seed * 131;
    const rnd = () => H(++n, seed, 91), put = (a, b, c) => { if (!only || only(a, b)) dot(g, a, b, c); };
    // 一小段樹幹：看離中線多遠決定明暗
    const seg = (ax, ay, bx, by, wa, wb, s0) => {
      const ex = bx - ax, ey = by - ay, L = Math.hypot(ex, ey) || 1, nx = -ey / L, ny = ex / L, lit = nx * lx * 0.72 - ny * 0.7, m = Math.max(wa, wb) / 2 + 1;
      if (m < 1.9) { const k = Math.ceil(L); for (let i = 0; i <= k; i++) { const X = R0(ax + ex * i / k), Y = R0(ay + ey * i / k); put(X, Y, pal[Math.abs(ey) < Math.abs(ex) * 0.8 && H(X, Y, seed) > 0.62 ? 2 : 1]); if (Math.max(wa, wb) > 1.3) put(X, Y + 1, pal[0]); if (snow && Math.abs(ex) > Math.abs(ey) * 0.5 && H(X, 1, seed) > 0.2) put(X, Y - 1, snow[4]); } return; }
      for (let j = Math.floor(Math.min(ay, by) - m); j <= Math.max(ay, by) + m; j++) for (let i = Math.floor(Math.min(ax, bx) - m); i <= Math.max(ax, bx) + m; i++) {
        const u = i + 0.5 - ax, v = j + 0.5 - ay, k = cl((u * ex + v * ey) / (L * L), 0, 1), c = u * nx + v * ny, d = Math.hypot(u - ex * k, v - ey * k), r = (wa + (wb - wa) * k) / 2; if (d > r) continue;
        const q = c / (r + 0.4), sl = s0 + k * L, bark = N(c * 0.7 + 20, sl * 0.11, seed); let t = 0.42 + q * lit * 0.46 + (N(c * 0.4 + 9, sl * 0.2, seed + 1) - 0.5) * 0.34; if (bark > 0.63) t -= 0.26; else if (bark > 0.56) t += 0.12; if (r - d < 1) t += q * lit > 0 ? 0.16 : -0.2;
        let col = pick(pal, t, i, j); if (moss && N(i * 0.16, j * 0.16, seed + 4) + (q * lit > 0 ? 0.08 : 0) > 1 - moss * 0.6 && H(i, j, 3) > 0.2) col = pick(['#141f1e', '#22322a', '#354a34', '#4e6642', '#748a56'], t, i, j); if (snow && -c * ny + (Math.abs(ny) < 0.35 ? -9 : 0) > 0 && r - d < 1.6 + H(i >> 1, 2, seed)) col = pick(snow, 0.9, i, j); put(i, j, col);
      }
    };
    const grow = (px, py, a, len, wd, d, s0) => {
      const N0 = Math.max(2, R0(len / 4)), bias = (rnd() - 0.5) * 0.24 * bend, kids = []; let cx = px, cy = py, ang = a, cw = wd; const W1 = d ? Math.max(1, wd * 0.62) : 0.8;
      for (let i = 0; i < N0; i++) { ang += bias + (rnd() - 0.5) * 0.5 * bend * (wd > 6 ? 0.5 : 1); if (Math.sin(ang) > 0.35) ang -= Math.cos(ang) > 0 ? 0.3 : -0.3; const st = len / N0, X = cx + Math.cos(ang) * st, Y = cy + Math.sin(ang) * st, w2 = wd + (W1 - wd) * (i + 1) / N0; seg(cx, cy, X, Y, cw, w2, s0 + i * st); cx = X; cy = Y; cw = w2; if (d && i > N0 * 0.34 && i < N0 - 1 && rnd() > fork) kids.push([cx, cy, ang + (rnd() > 0.5 ? 1 : -1) * (0.6 + rnd() * 0.7) * spread, len * (0.4 + rnd() * 0.3), cw * (0.4 + rnd() * 0.16), d - 1]); }
      tips.push([cx, cy, d]);
      if (d) { const k = 2 + (rnd() > 0.6 ? 1 : 0); for (let i = 0; i < k; i++) kids.push([cx, cy, ang + ((i / (k - 1)) * 2 - 1) * (0.4 + rnd() * 0.34) * spread + (rnd() - 0.5) * 0.24, len * (0.62 + rnd() * 0.22), cw * (0.72 + rnd() * 0.16), d - 1]); }
      for (const q of kids) grow(...q, s0 + len);
    };
    // 樹根：從樹幹底下鼓出來，扒著地往兩邊爬；中間的短、兩邊的長
    const rootAt = (i) => { const s = roots > 1 ? (i / (roots - 1)) * 2 - 1 : 0, L = w * (0.7 + rnd() * 0.8) * (0.5 + Math.abs(s) * 0.7), dn = 1.6 * (1 - Math.abs(s)); let ax = x + s * w * 0.3, ay = y - w * 0.62, aw = w * 0.4; for (let k = 1; k <= 5; k++) { const u = k / 5, X = x + s * w * 0.3 + s * L * u + (rnd() - 0.5) * w * 0.1, Y = y - w * 0.62 * Math.pow(1 - u, 2.2) + dn * u, ww = Math.max(1, w * 0.4 * (1 - u * 0.86)); seg(ax, ay, X, Y, aw, ww, i * 9 + k * 4); ax = X; ay = Y; aw = ww; } };
    if (first) for (let i = 0; i < roots; i++) rootAt(i);
    if (first) grow(x, y, -Math.PI / 2 + lean, h * first, w, depth, 0);   // first 給 0：樹幹自己用 limbs 畫
    for (const [pts, a, b, more = 0] of limbs) { const m = pts.length - 1; for (let i = 0; i < m; i++) seg(...pts[i], ...pts[i + 1], a + (b - a) * i / m, a + (b - a) * (i + 1) / m, i * 14); const [ex, ey] = pts[m], [qx, qy] = pts[m - 1]; if (more) grow(ex, ey, Math.atan2(ey - qy, ex - qx), h * 0.13, b, more, 40); }
    if (!first) for (const i of [...Array(roots).keys()].sort((p, q) => Math.abs(q * 2 - roots + 1) - Math.abs(p * 2 - roots + 1))) rootAt(i);
    if (hollow) { const [hy, rx, ry, ox = 0] = hollow, hx = x + ox + Math.sin(lean) * hy; for (let j = -Math.ceil(ry) - 1; j <= ry + 1; j++) for (let i = -Math.ceil(rx) - 1; i <= rx + 1; i++) { const q = Math.hypot(i / rx, j / ry) + (H(i, j, seed) - 0.5) * 0.12, X = R0(hx + i), Y = R0(y - hy + j); if (q < 0.86) put(X, Y, q < 0.6 ? '#050608' : pal[0]); else if (q < 1.24) put(X, Y, pal[(i * lx > 0) === (j > 0) ? 3 : j > 0 ? 4 : 1]); } }
    return tips;
  };
  // ---------- 插在地上的舊劍 ----------
  // x, y 是劍插進地裡的那一點，len 是露在外面多長，a 往哪邊歪（弧度，正的往右），w 劍身多寬，哪個角度都畫得準
  //   kind：'jian' 直劍、'dao' 單刃彎刀、'stump' 只剩半截劍身、'tip' 劍尖朝上的斷刃；rust 鏽多少 0～1、tassel [顏色, 多長, 往哪邊飄]、snow 積雪的五色、dim [霧的顏色, 多淡]、steel 自己指定劍身六色
  const STEEL = ['#171d2c', '#33405a', '#586a88', '#8799b4', '#bccbdf', '#f2f8ff'], RUST = ['#1c1212', '#38231e', '#5c3c2e', '#855b42', '#ac8160', '#d4b08c'], BRASS = ['#23180e', '#4c3518', '#7a5828', '#a88040', '#d2ac62', '#f6e0a4'];
  P.oldSword = (g, x, y, len, o = {}) => {
    const { a = 0, w = 3, kind = 'jian', rust = 0.4, tassel, snow, seed = 1, dim, steel = STEEL, brass = BRASS, cord = ['#2a1a1a', '#5c3a34', '#8a6050'], hole = true } = o, sa = Math.sin(a), ca = Math.cos(a), hw = Math.max(0.55, w / 2), f = (c) => (dim ? P.mix(c, dim[0], dim[1]) : c), S = steel.map(f), RU = RUST.map(f), B = brass.map(f), C = cord.map(f);
    const bare = kind === 'stump' || kind === 'tip', gt = bare ? 0 : Math.max(1, w * 0.55), gl = bare ? 0 : Math.max(3, len * 0.2), pr = bare ? 0 : Math.max(0.8, w * 0.42), bl = len - gt - gl - pr * 2, gw = bare ? 0 : Math.max(1.7, w * (1.05 + H(seed, 3) * 0.5) + 0.6), bow = kind === 'dao' ? len * 0.09 * (H(seed, 4) > 0.5 ? 1 : -1) : 0, style = H(seed, 5);
    const m = gw + Math.abs(bow) + 3, xs = [x - m, x + sa * len - m, x + m, x + sa * len + m], x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(y - ca * len - m), y1 = Math.ceil(y + 1);
    if (hole) { P.shadow(g, x + 2 + w * 0.4, y, 2 + w, 1 + w * 0.14, 0.7, dim ? f('#0a0e1a') : '#0a0e1a'); if (snow) for (let i = -Math.ceil(w); i <= w; i++) if (H(x + i, y, seed) > 0.3) dot(g, R0(x + i), R0(y), f(snow[3])); }
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i + 0.5 - x, dy = y - j - 0.5, s = dx * sa + dy * ca, q0 = s / len; if (s < -0.4 || s > len + 0.6) continue; let c = dx * ca - dy * sa; if (bow) c -= bow * (q0 * q0 - q0) * 4 * 0.5; let t, pal;
      if (s < bl || bare) {   // 劍身：中間一道脊，左邊亮右邊暗，邊上缺口、鏽斑
        let h2 = hw; if (kind === 'tip') h2 = hw * Math.min(1, (len - s) / (w * 1.5 + 2)) + 0.12; if (kind === 'stump' && s > len - w * 1.2 && s > len - w * 1.2 * (0.3 + H(R0(c * 1.4), 7, seed))) continue; if (Math.abs(c) > h2) continue; if (w > 2.4 && Math.abs(c) > h2 - 1 && N(s * 0.42, c > 0 ? 3 : 9, seed) > 0.76) continue;
        const u = c / hw; t = w < 2.4 ? (c < 0 ? 0.76 : 0.42) : kind === 'dao' ? 0.66 - u * 0.3 : u < -0.12 ? 0.64 + (Math.abs(c) > h2 - 1 ? 0.24 : 0) : u < 0.16 && w > 3.4 ? 0.9 : 0.36 - (Math.abs(c) > h2 - 1 ? 0.14 : 0);
        t += (N(s * 0.22, c * 0.3 + 5, seed + 1) - 0.5) * 0.34; pal = N(s * 0.17 + 3, c * 0.42 + 7, seed + 2) + (1 - Math.min(1, s / len * 2)) * 0.12 > 1 - rust * 0.8 ? RU : S; if (s < 2) t -= 0.16;
      } else if (s < bl + gt) { if (Math.abs(c) > gw) continue; pal = N(c * 0.5, 2, seed) > 0.72 ? RU : B; t = 0.68 - c / gw * 0.34 + (s > bl + gt - 1 ? 0.12 : 0); }
      else if (style > 0.42 && s < bl + gt + Math.max(1, w * 0.4) && Math.abs(c) > gw - Math.max(1, w * 0.34) && Math.abs(c) <= gw) { pal = B; t = c < 0 ? 0.7 : 0.4; }   // 護手兩端往上翹
      else if (s < bl + gt + gl) { if (Math.abs(c) > Math.max(0.6, hw * 0.62)) continue; const k = Math.floor((s - bl - gt + c * 0.7) / 1.3); dot(g, i, j, k & 1 ? C[0] : C[c < 0 ? 2 : 1]); continue; }
      else { const e = s - (bl + gt + gl + pr); if (e * e + c * c > (pr + 0.4) ** 2) continue; pal = B; t = 0.6 - c / pr * 0.24 + e / pr * 0.1; }
      dot(g, i, j, pick(pal, t, i, j));
    }
    const at = (s, c) => [x + s * sa + c * ca, y - s * ca + c * sa];
    if (snow && !bare) { for (let c = -gw; c <= gw; c += 0.8) if (Math.abs(c) > hw * 0.6 && H(R0(c), 8, seed) > 0.25) { const [u, v] = at(bl + gt, c); dot(g, Math.floor(u), Math.floor(v) - 1, f(snow[4])); if (w > 3.4) dot(g, Math.floor(u), Math.floor(v) - 2, f(snow[4])); } const [u, v] = at(len, 0); for (let i = -Math.floor(pr); i <= pr; i++) dot(g, Math.floor(u) + i, Math.floor(v) - 1, f(snow[4])); }
    if (tassel && !bare) { const [col, L, dir] = tassel, T = [sh(col, -0.36), col, sh(col, 0.24)].map(f); let [u, v] = at(len - pr, 0); for (let k = 0; k < L; k++) { const p = k / L; u += dir * (0.75 - p * 0.3) + Math.sin(k * 0.8 + seed) * 0.24; v += 0.34 + p * 0.5; const n = p < 0.4 ? 1 : w > 3 ? 3 : 2; for (let i = 0; i < n; i++) dot(g, R0(u), R0(v) + i, T[(k + i) % 3 === 0 ? 0 : i ? 1 : 2]); } }
  };
  // ---------- 殘霧、影子、長明燈 ----------
  // 貼著地飄的霧：濃淡照雜訊走，不是一條一條的；a 最濃多少，lift 上緣有多參差，thin(x, y) 可以讓某些地方淡一點
  P.haze = (g, y0, y1, c, a = 0.5, o = {}) => {
    const { seed = 1, x0 = 0, x1 = 320, sx = 0.02, sy = 0.09, thin, peak = 0.62 } = o, m = P.mix(c, c, 0), h = y1 - y0;
    for (let y = y0; y < y1; y++) { const u = (y - y0) / h, e = u < peak ? Math.sin(u / peak * Math.PI / 2) : Math.cos((u - peak) / (1 - peak) * Math.PI / 2);
      for (let x = x0; x < x1; x++) { const n = N(x * sx, y * sy, seed) * 0.66 + N(x * sx * 2.7, y * sy * 2.2, seed + 1) * 0.34; let d = (e * 1.5 - 0.62 + (n - 0.5) * 1.7) * a; if (thin) d *= thin(x, y); if (d <= 0.02) continue;
        const q = Math.floor(Math.min(1, d) * 6 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 6; if (q <= 0) continue; g.globalAlpha = q; dot(g, x, y, m); } }
    g.globalAlpha = 1;
  };
  // 地上的影子：網點邊的橢圓
  P.shadow = (g, x, y, rx, ry, a = 0.5, c = '#08070d') => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const d = 1 - (i / rx) ** 2 - (j / ry) ** 2; if (d <= 0) continue; const q = Math.floor(Math.min(1, d * 1.7) * a * 4 + (BAY[((y + j) & 3) * 4 + ((x + i) & 3)] + 0.5) / 16) / 4; if (q > 0) { g.globalAlpha = q; dot(g, R0(x + i), R0(y + j), c); } } g.globalAlpha = 1; };
  // 長明燈：石頭燈柱、銅油盞、一點火。h 是到盞口的高度，回傳火苗的位置
  P.everLamp = (g, x, y, h, c, o = {}) => {
    const s = h / 30, pal = Array.isArray(c) ? c : [sh(c, -0.62), sh(c, -0.4), sh(c, -0.18), c, sh(c, 0.2), sh(c, 0.44)], br = o.brass || ['#2a1c10', '#4c3418', '#7a5626', '#a87c38', '#d8ac58', '#f6dc98'], f = o.fire || ['#a83c14', '#f08a28', '#ffd070', '#fff6d0'];
    P.sculpt(g, x, y, s, [['b', -6.5, -3, 6.5, 0, 5, 1], ['b', -5, -6, 5, -3, 4, 1.2], ['c', 0, -6, 2.4, 0, -14, 1.7, 3], ['e', 0, -14, 3.4, 2, 3, 3], ['c', 0, -16, 1.8, 0, -25, 2.1, 3]], pal, { seed: o.seed || 3, warm: o.warm, dim: o.dim });
    P.sculpt(g, x, y, s, [['p', [[-7, -30], [7, -30], [4.6, -25.4], [-4.6, -25.4]], 5, 4, 0.8], ['b', -7.6, -30.6, 7.6, -29, 8, 0.8]], br, { seed: 5, dim: o.dim });
    const fh = Math.max(3, R0(6 * s + 1)), yy = R0(y - h) - 1; if (o.unlit) return [x, yy]; for (let j = 0; j < fh; j++) { const q = j / fh, w = Math.max(0, R0((1 - q) * (1.6 * s + 0.6))); for (let i = -w; i <= w; i++) dot(g, x + i, yy - j, q < 0.35 && !i ? f[3] : Math.abs(i) < w || q < 0.3 ? f[2] : f[1]); } dot(g, x, yy - fh, f[1]); dot(g, x, yy + 1, f[0]);
    return [x, yy - 2];
  };
  // ---------- 雪松、雪石 ----------
  const PINE5 = ['#0c1820', '#16292e', '#223e3e', '#34584f', '#4f7a66'], PSNOW = ['#4a5c7e', '#6c82a4', '#93a9c8', '#bfd0e4', '#f0f6fe'], SROCK = ['#0e1424', '#1b263c', '#2c3b56', '#435673', '#647b9b', '#9ab0cb'];
  // 雪松：一層一層往下垂的枝，每一層上面壓著雪、底下是暗的。load 雪壓多重、dim [霧的顏色, 多淡]、pal 松葉五色、sn 雪五色
  P.snowPine = (g, x, y, h, o = {}) => {
    const { seed = 1, pal = PINE5, sn = PSNOW, dim, lean = 0, load = 0.55 } = o, f = (c) => (dim ? P.mix(c, dim[0], dim[1]) : c), G = pal.map(f), S = sn.map(f), n = Math.max(4, R0(h / 8)), tw = Math.max(1, R0(h * 0.045));
    for (let j = 0; j < h * 0.2; j++) for (let i = 0; i < tw; i++) dot(g, R0(x - tw / 2 + i), y - j, f(i ? '#1c1a22' : '#4a3c38'));
    for (let k = n - 1; k >= 0; k--) {
      const u = (k + 1) / n, y1 = y - h * (1 - u) * 0.88 - h * 0.1, th = h / n * 1.75, w1 = h * 0.23 * Math.pow(u, 0.86) * (0.88 + H(k, 1, seed) * 0.26), cx = x + lean * (y - y1);
      for (let j = 0; j < th; j++) { const v = j / th, Y = R0(y1 - th + j), w = w1 * Math.pow(v, 0.72); for (let i = -Math.ceil(w1); i <= w1; i++) {
        const q = i / (w1 || 1), e = w + (H(i + k * 9, k, seed) - 0.5) * 2.2 - Math.abs(i), X = R0(cx + i), YY = R0(Y + Math.abs(q) * th * 0.22); if (e < 0 || (v > 0.7 && H(i + 60, k, seed + 1) < (v - 0.7) * 2.6)) continue;
        const sv = v - Math.abs(q) * 0.1 + (N(X * 0.4, k * 3, seed + 3) - 0.5) * 0.5;
        if (sv < load * 0.9 + (q < 0 ? 0.08 : -0.08) && H(X, YY, seed + 4) > 0.06) dot(g, X, YY, pick(S, 0.74 - q * 0.3 - v * 0.4, X, YY)); else dot(g, X, YY, pick(G, 0.5 - q * 0.26 - (v - 0.4) * 0.5 + (H(X, YY, seed + 2) - 0.5) * 0.4, X, YY));
      } }
    }
  };
  // 雪地邊上的石頭，頂上一頂雪帽
  P.snowRock = (g, x, y, w, h, seed = 1, pal = SROCK, sn = PSNOW) => { P.shadow(g, x + 2, y, w * 0.56, 2, 0.5); const q = (n) => H(seed, n, 71); P.sculpt(g, x, y, 1, [['p', [[-w * 0.5, 0], [-w * (0.42 + q(1) * 0.08), -h * (0.4 + q(2) * 0.3)], [-w * (0.1 + q(3) * 0.2), -h], [w * (0.12 + q(4) * 0.18), -h * (0.8 + q(5) * 0.2)], [w * 0.44, -h * (0.3 + q(6) * 0.3)], [w * 0.5, 0]], 0, Math.min(w, h) * 0.5, 0.9]], pal, { seed, snow: sn, lines: [[[-w * 0.1, -h * 0.8], [w * (0.02 + q(7) * 0.1), -h * 0.3], 0.24]] }); };
  // ---------- 結冰的水面 ----------
  // y0 以上的景倒過來照在冰上，越近越看得進冰裡（深藍）；edge(x) 是近岸，stretch 倒影壓扁多少，frost 霜花多少
  P.iceMirror = (g, y0, edge, o = {}) => {
    const { seed = 4, hz = y0 - 14, deep = '#23407a', pale = '#bcd6f4', stretch = 1.5, frost = 0.36, clear = 0.8 } = o, D = P.hex(deep), A = P.hex(pale), im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d);
    for (let y = y0; y < 180; y++) {
      const k = (y - hz) / (180 - hz), sy = cl(y0 - 1 - R0((y - y0) * stretch), 0, 179), f = cl((y - y0) / 38, 0, 1);
      for (let x = 0; x < 320; x++) {
        if (y >= edge(x)) continue;
        const a = (x - 160) / k, b = 60 / k, n = N(a * 0.02, b * 0.11, seed) * 0.8 + N(a * 0.09, b * 0.46, seed + 1) * 0.2, by = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16, i = (sy * 320 + x) * 4, j = (y * 320 + x) * 4;
        const w = Math.floor((0.24 * (1 - f) + (n > 1 - frost ? 0.42 + (n - 1 + frost) * 1.5 : 0)) * 5 + by * 0.8) / 5, st = H(R0(a * 0.2), y, seed + 2) > 0.975 ? 0.16 : 0;
        for (let c = 0; c < 3; c++) { const v = s[i + c] * clear + D[c] * (1 - clear); d[j + c] = v + (A[c] - v) * Math.min(0.9, w + st); }
        d[j + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
  };
  // 冰上的裂痕：一道一道白的，底下壓一條暗的，會分岔；越遠越短
  P.iceCracks = (g, y0, edge, o = {}) => {
    const { seed = 3, n = 8, hz = y0 - 14, c = '#eef7ff', dark = '#1c3468' } = o; let q = seed * 50; const rnd = () => H(++q, seed, 61);
    const seg = (x, y, X, Y, bold) => { const m = Math.max(1, Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)))); for (let i = 0; i <= m; i++) { const a = R0(x + (X - x) * i / m), b = R0(y + (Y - y) * i / m); if (b <= y0 || b >= edge(a) - 1) continue; g.globalAlpha = 0.45; dot(g, a, b + 1, dark); g.globalAlpha = bold ? 0.95 : 0.55; dot(g, a, b, c); } g.globalAlpha = 1; };
    const run = (x, y, a, len, bold) => { while (len > 0 && y > y0 && y < 176) { const k = (y - hz) / (180 - hz), st = (7 + rnd() * 13) * (k + 0.22), X = x + Math.cos(a) * st, Y = y + Math.sin(a) * st * 0.4; seg(x, y, X, Y, bold && rnd() > 0.15); if (rnd() > 0.62) run(X, Y, a + (rnd() > 0.5 ? 1 : -1) * (0.7 + rnd() * 0.6), len * 0.34, false); x = X; y = Y; a += (rnd() - 0.5) * 1.1; len -= st; } };
    for (let i = 0; i < n; i++) run((i + rnd()) * 320 / n, y0 + 4 + rnd() * 26, rnd() * 0.9 - 0.45 + (rnd() > 0.5 ? Math.PI : 0), 30 + rnd() * 60, true);
  };
  // ---------- 地下河 ----------
  // 洞裡上下連在一起的石柱：兩頭粗中間細；far [霧的顏色, 融進霧裡多少]
  P.stonePillar = (g, cx, w, top, bot, pal, o = {}) => { const { seed = 1, far, rim = 0.4 } = o; P.crag(g, { x0: Math.max(0, R0(cx - w * 3)), x1: Math.min(320, R0(cx + w * 3)), y0: top, y1: bot, seed, cw: 6, ch: 15, rim, pal: far ? pal.map((c) => P.mix(c, far[0], far[1])) : pal, inside: (x, y) => { const u = (y - top) / (bot - top), r = w * (0.8 + Math.pow(Math.abs(u - 0.56) * 2, 3) * 1.6) + (N(y * 0.09, cx, seed) - 0.5) * w * 0.7; return Math.abs(x + 0.5 - cx - (N(y * 0.05, 3, seed) - 0.5) * 5) < r; } }); };
  // 濕沙、卵石的水邊：edge(x) 是水線，n 幾顆石頭，foam 水邊那一道光的顏色
  P.pebbleShore = (g, edge, o = {}) => {
    const { sand = ['#0f181a', '#1b2728', '#2b3937', '#40504b', '#5d6f68', '#869a90'], n = 150, seed = 41, hz = 92, foam = ['#a8dccc', '#4c9484'], stones = [['#121c1f', '#223033', '#37484a', '#546866', '#7a908a', '#a8bcb2'], ['#171a22', '#292e38', '#40464f', '#5e666c', '#848e90', '#b0bab8']], big = 4.4 } = o, L = [];
    for (let x = 0; x < 320; x++) { const s = edge(x); for (let y = Math.floor(s) - 3; y < 180; y++) { const d = y - s, k = (y - hz) / (180 - hz); if (d < 0) { if (foam && d > -2.4 && H(x >> 2, y, 7) > 0.35) dot(g, x, y, d > -1.2 ? foam[0] : foam[1]); continue; } let t = 0.46 + (N(x / k * 0.05, 60 / k, 9) - 0.5) * 0.6 + (N(x * 0.32, y * 0.5, 10) - 0.5) * 0.28 + d * 0.004; if (d < 5) t -= 0.22 - d * 0.03; if (d < 1) t = 0.08; if (H(x, y, 11) > 0.97) t += 0.3; dot(g, x, y, pick(sand, t, x, y)); } }
    for (let i = 0; i < n; i++) { const x = H(i, 1, seed) * 326 - 3, y = edge(x) + 2 + Math.pow(H(i, 2, seed), 1.2) * 27; L.push([x, y, (1.2 + Math.pow(H(i, 3, seed), 2.4) * big) * (y - hz) / 78, i]); } L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r, i] of L) P.sculpt(g, R0(x), R0(y), 1, [['e', 0, -r * 0.42, r, r * 0.6, 0, r]], stones[i % 3 ? 0 : 1], { seed: i, shade: 0.02 });
  };
  // 從洞頂垂下來的樹根：[[x, 從哪裡垂, 多長, 多粗]…]，越往下越細，旁邊再分出細鬚
  P.hangRoots = (g, L, pal, seed = 1) => { for (const [x0, y0, len, w0] of L) { let x = x0; const kids = []; for (let k = 0; k < len; k++) { const u = k / len, w = Math.max(1, R0(w0 * (1 - u * 0.85))); x += (N(k * 0.12, x0, seed) - 0.5) * 1.1; for (let i = 0; i < w; i++) dot(g, R0(x) + i, y0 + k, pal[w === 1 ? 1 + (H(k, x0, 3) > 0.7 ? 1 : 0) : i === 0 ? (k % 5 ? 3 : 4) : i === w - 1 ? 0 : 1 + (H(k, i, 4) > 0.5 ? 1 : 0)]); if (H(k, x0, seed) > 0.9) kids.push([x, y0 + k, (len - k) * (0.2 + H(k, x0, seed + 1) * 0.5), H(k, x0, seed + 2) > 0.5 ? 1 : -1]); } for (const [a, b, l, d] of kids) { let X = a; for (let k = 0; k < l; k++) { X += d * Math.max(0, 0.7 - k * 0.06) + (N(k * 0.2, b, seed) - 0.5) * 0.7; dot(g, R0(X), R0(b + k), pal[k > l - 3 ? 0 : 1]); } } } };
  // 彼岸花：沒有葉子的細莖，頂上一圈往外翻的花瓣；n 0 遠的小點、1 中、2 近
  P.spiderLily = (g, x, y, n = 1, o = {}) => {
    const { c = ['#6e1424', '#b02432', '#e2483e', '#ffa080'], stem = '#2c6650', h = [3, 6, 11][n], lean = 0 } = o, T = [['r.r', '.R.'], ['r..r..r', '.R.r.R.', '..RhR..', 'd..h..d'], ['r....r....r', '.r.r.r.r.r.', '.R..RrR..R.', '..RR.h.RR..', '...RhhhR...', 'dd..RhR..dd', '....d.d....']][n], M = { d: c[0], R: c[1], r: c[2], h: c[3] };
    for (let k = 0; k < h; k++) dot(g, R0(x + lean * k / h), y - k, k > h - 3 ? '#3f8264' : stem); const X = R0(x + lean) - (T[0].length >> 1), Y = y - h - T.length + 1; T.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (M[r[i]]) dot(g, X + i, Y + j, M[r[i]]); });
  };
  // ---------- 地面 ----------
  const GRASS5 = ['#11171d', '#1a2428', '#263432', '#37473f', '#516153'], DIRT5 = ['#191a22', '#282830', '#3a383e', '#504c50', '#6e6866'], PEBBLE6 = ['#1b1a23', '#2c2a35', '#424049', '#5b5864', '#777383', '#989498'], EARTH6 = ['#1c0f0c', '#311c14', '#4a2d1e', '#66432c', '#87603f', '#ab8258'];
  // 草地：近的草大、遠的草小，深淺一片一片；path(x, y) 給 0～1 就是踩出來的土路，pal 草五色、dirt 土五色，hz 地平線
  P.grassland = (g, y0, y1, inside, o = {}) => {
    const { pal = GRASS5, dirt = DIRT5, seed = 3, path, hz = 96, tone } = o;
    for (let y = y0; y < y1; y++) { const k = Math.max(0.2, (y - hz) / (180 - hz)); for (let x = 0; x < 320; x++) { if (inside && !inside(x, y)) continue;
      const wx = (x - 160) / k, wz = 90 / k; let t = 0.4 + (N(wx * 0.05, wz * 0.09, seed) - 0.5) * 0.7 + (N(wx * 0.2, wz * 0.34, seed + 1) - 0.5) * 0.36 + (y - y0) / (y1 - y0 + 1) * 0.1, p = path ? path(x, y) : 0; if (tone) t += tone(x, y);
      const w = H(Math.floor(wx * 0.55), Math.floor(wz * 0.8), seed + 2); if (w > 0.86) t += 0.2; else if (w < 0.1) t -= 0.14;
      if (p > 0.02 && p > (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 * 0.8 + 0.1) { let q = 0.5 + (N(wx * 0.14, wz * 0.3, seed + 5) - 0.5) * 0.6; if (H(x >> 1, y, seed + 6) > 0.94) q += 0.3; dot(g, x, y, pick(dirt, q + (tone ? tone(x, y) : 0), x, y)); } else dot(g, x, y, pick(pal, t, x, y)); } }
  };
  // 散在地上的小草、小石子：近的大、遠的小；skip(x, y) 不長的地方
  P.litter = (g, y0, y1, n, o = {}) => { const { pal = GRASS5, seed = 4, hz = 74, skip, stone = 0.2, spal = PEBBLE6 } = o; for (let i = 0; i < n; i++) { const x = H(i, 1, seed) * 320, y = y0 + Math.pow(H(i, 2, seed), 0.8) * (y1 - y0); if (skip && skip(x, y)) continue; const k = (y - hz) / (180 - hz); if (H(i, 3, seed) < stone) { const w = Math.max(1, Math.round((1 + H(i, 4, seed) * 3) * k)), a = Math.round(x), b = Math.round(y); g.fillStyle = spal[1]; g.fillRect(a, b, w + 1, 1); g.fillStyle = spal[3]; g.fillRect(a, b - 1, w, 1); g.fillStyle = spal[4]; g.fillRect(a, b - 1, 1, 1); } else P.tufts(g, [[x, y, 2 + Math.floor(H(i, 5, seed) * 4 * k), 2 + H(i, 6, seed) * 5 * k]], pal, i); } };
  // 一叢一叢的荒草：葉子往兩邊彎，根部暗、葉尖亮
  P.tufts = (g, L, pal = GRASS5, seed = 1) => { for (const [x, y, n, h] of L) for (let i = 0; i < n; i++) { const a = (H(x + i, y, seed) - 0.5) * 1.5, len = h * (0.55 + H(x, y + i, seed + 1) * 0.6), ox = (H(i, x, seed + 2) - 0.5) * n * 0.9; for (let k = 0; k < len; k++) { const q = k / len; dot(g, Math.round(x + ox + Math.sin(a) * k * (0.4 + q * 0.7)), Math.round(y - k * (1 - Math.abs(a) * 0.16 * q)), pal[Math.min(4, 1 + Math.floor(q * 3.6 + (a < 0 ? 0.4 : 0)))]); } } };
  // 荒原的乾土：有裂縫、車轍、小石頭；rut(x, y) 給 0～1 就是踩出來、車輪輾出來的路
  P.dryEarth = (g, y0, o = {}) => {
    const { seed = 5, hz = 84, inside, rut, tone, pal = EARTH6, fire: fr, hot = ['#2a0f0a', '#4e1c10', '#7c3118', '#a84c22', '#d47834', '#f8b45c'] } = o;
    for (let y = y0; y < 180; y++) { const k = Math.max(0.16, (y - hz) / (180 - hz)); for (let x = 0; x < 320; x++) { if (inside && !inside(x, y)) continue; const a = (x - 160) / k, b = 90 / k, u = a / 15 + 60, v = b / 3.4, iu = Math.floor(u), iv = Math.floor(v); let d1 = 9, d2 = 9, id = 0;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const p = iu + i + 0.15 + H(iu + i, iv + j, seed) * 0.7, q = iv + j + 0.15 + H(iu + i, iv + j, seed + 1) * 0.7, d = Math.hypot(u - p, v - q); if (d < d1) { d2 = d1; d1 = d; id = (iu + i) * 7 + (iv + j) * 13; } else if (d < d2) d2 = d; }
      const r = rut ? Math.max(0, Math.min(1, rut(x, y))) : 0, w = N(a * 0.02, b * 0.07, seed + 2); let t = 0.42 + (w - 0.5) * 0.56 + (H(id, 1, seed) - 0.5) * 0.08 + (N(a * 0.14, b * 0.5, seed + 3) - 0.5) * 0.26 + (H(x, y, seed + 4) - 0.5) * 0.06 + r * 0.2;
      const e = d2 - d1, cr = Math.max(0, N(a * 0.03 + 7, b * 0.09, seed + 8) - 0.46) * 0.5; if (e < cr * (1 - r * 1.4) && k > 0.3) t -= 0.26; else if (e < cr * 2 * (1 - r * 1.4)) t += 0.06; if (r > 0.1 && Math.abs(N(a * 0.13, b * 0.05, seed + 6) - 0.5) < 0.05) t -= 0.16; if (tone) t += tone(x, y); { const c = pick(pal, cl(t, 0, 0.99), x, y), q = fr ? Math.floor(Math.min(1, fr(x, y)) * 5 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 5 : 0; dot(g, x, y, q > 0 ? P.mix(c, pick(hot, cl(t, 0, 0.99), x, y), q) : c); } } }
  };
  // ---------- 白狐 ----------
  // kind：walk 走過去、sit 坐著、look 低頭看、big 近處坐著、sleep 蜷著睡；(x, y) 是左下角，flip 臉朝左，mirror 冰上的倒影多濃，pal 換顏色
  const FOX5 = { w: '#f6faff', s: '#b4c8e6', d: '#6f88b6', k: '#26304e', e: '#8ea6cc' }, FOXES = {
    walk: ['.......e.e.', 'ws.....www.', '.wws.wwwwkd', '..wwwwwwww.', '...wwwwws..', '...w.s.w.s.'],
    run0: ['..........e.e.', 'ww.......wwww.', '.wwwswwwwwwkwd', '...wwwwwwwww..', '..wwwwwwwsw...', '.ws.......ws..', 'w...........w.'],
    run1: ['.........e.e..', '.ws.....wwww..', '..wwwwwwwwkwd.', '...wwwwwwww...', '....wwwwws....', '.....wsws.....', '....w...w.....'],
    sit: ['...e.e.', '...www.', '...wkwd', '..www..', '.wwws..', 'swwws..', 'wwwww..'],
    look: ['.........e.e.', '........wwsw.', '........wwwws', '.......wwwkwd', '......wwwwww.', '.....wwwwws..', '....wwwwws...', 's..wwwwwws...', 'ws.wwwwsws...', '.wwwwwws.ws..', '..swwwww.ww..'],
    big: ['.........e..e..', '.........we.we.', '........wwwwww.', '........wwwkwwd', '........wwwwwwk', '.ww......wwwss.', 'wwww.....wwws..', 'wwwws...wwwws..', 'wwwws..wwwwws..', '.wwws.wwwwwws..', '.wwwswwwwwsws..', '..wwwwwwwwsws..', '...wwwwwwwsww..', '....sswwwssww..'],
    sleep: ['.......e..e....', '....wwwwwwww...', '..wwwsswwwwwww.', '.wwwwwwwsswwwws', '.wwwwwwwwwssws.', 'wwkkwwwwwwwwsws', 'dwwwwwwwwwwwwss', '.sswwwwwwwwsss.'] };
  P.whiteFox = (g, kind, x, y, o = {}) => { const { flip, mirror, pal = FOX5 } = o, rows = FOXES[kind], h = rows.length; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (!c) continue; const X = flip ? x + r.length - 1 - i : x + i; if (mirror) { g.globalAlpha = mirror * (0.4 + 0.6 * (j + 1) / h); dot(g, X, y + h - 1 - j, c); g.globalAlpha = 1; } dot(g, X, y - h + j, c); } }); };
  // 雪地上一串狐狸腳印：每一串 [起點 x, y, 彎過去的地方 x, y, 終點 x, y, 幾步]
  P.pawPrints = (g, L, c = '#7690be', hi = '#f4f9ff') => { for (const [x0, y0, cx, cy, x1, y1, n] of L) for (let i = 0; i < n; i++) { const t = i / (n - 1), u = 1 - t, X = R0(u * u * x0 + 2 * u * t * cx + t * t * x1), Y = R0(u * u * y0 + 2 * u * t * cy + t * t * y1) + (i & 1); for (let q = 0; q < 2; q++) { dot(g, X + (i & 1) * 2 + q, Y, c); dot(g, X + (i & 1) * 2 + q, Y + 1, hi); } } };
  // ---------- 摘星台、流霞仙島（m7）----------
  {
  // 青銅鎏金的渾天儀：每一圈都是有寬有厚的銅環。一格一格算看過去最先碰到哪一圈的哪一面，所以前後遮得對，也看得到環的側面和刻度。
  //   外面三圈（地平、子午、赤道）不動；裡面的黃道圈（星銀色）、四遊環和窺管繞著斜的極軸轉，phi 是轉到哪裡（弧度）。r 是子午圈的半徑
  const GILT = ['#21131c', '#46291e', '#785026', '#ae7a32', '#dca94a', '#f7da8c', '#fffae0'], SILV = ['#161a46', '#2c3c86', '#4e68be', '#7e9ce8', '#b8ccff', '#f2f7ff'], PATIN = ['#14202c', '#1e3c42', '#2f635e', '#4c8c7c', '#7cb8a0', '#b8e0c8'];
  const v3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }, vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vm = (a, k, b, q) => [a[0] * k + b[0] * q, a[1] * k + b[1] * q, a[2] * k + b[2] * q];
  const ARM = (() => {
    const E = 0.25, ce = Math.cos(E), se = Math.sin(E), view = (X, Y, Z) => [X, Y * ce - Z * se, Z * ce + Y * se], ps = 0.46, lat = 0.62;
    const up = view(0, 1, 0), d = view(Math.cos(ps), 0, Math.sin(ps)), mer = view(-Math.sin(ps), 0, Math.cos(ps)), pole = vm(d, Math.cos(lat), up, Math.sin(lat));
    return { up, mer, pole, b: vx(pole, mer), L: v3(-0.52, 0.66, 0.55), HV: v3(-0.52, 0.66, 1.55), E: se };
  })();
  const armCast = (B, r, rings, rods, ball) => {
    const { W, Z, T, M } = B, c = W / 2, { L, HV } = ARM;
    const lit = (nx, ny, nz) => { const a = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), h = Math.max(0, nx * HV[0] + ny * HV[1] + nz * HV[2]); return 0.16 + 0.5 * a + 0.5 * Math.pow(h, 14); };
    for (const o of rings) {
      const n = o.n[2] < 0 ? o.n.map((q) => -q) : o.n, [nx, ny, nz] = n, u = v3(...vx(Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)), w = vx(n, u), k1 = 1 - nz * nz, ro2 = o.ro * o.ro, ri2 = o.ri * o.ri, e = Math.ceil(o.ro + 2), face = lit(nx, ny, nz), num = o.tick || Math.round(TAU * o.ro / 3.3);
      for (let j = Math.max(0, Math.floor(c - e)); j < Math.min(W, c + e); j++) for (let i = Math.max(0, Math.floor(c - e)); i < Math.min(W, c + e); i++) {
        const x = i + 0.5 - c, y = c - j - 0.5, a = nx * x + ny * y, q = x * x + y * y; let z = -1e9, kind = 0, hh = 0;
        if (nz > 0.02) { const zz = (o.h - a) / nz, p2 = q + zz * zz - o.h * o.h; if (p2 <= ro2 && p2 >= ri2) { z = zz; hh = o.h; } }
        if (k1 > 1e-4) for (const [R2, sg, kd] of [[ro2, 1, 1], [ri2, -1, 2]]) { const D = a * nz * a * nz - k1 * (q - a * a - R2); if (D < 0) continue; const zz = (a * nz + sg * Math.sqrt(D)) / k1, h = a + nz * zz; if (Math.abs(h) <= o.h && zz > z) { z = zz; kind = kd; hh = h; } }
        const id = j * W + i; if (z <= Z[id]) continue;
        const px = x - hh * nx, py = y - hh * ny, pz = z - hh * nz, p = Math.sqrt(px * px + py * py + pz * pz) || 1, an = Math.atan2(px * w[0] + py * w[1] + pz * w[2], px * u[0] + py * u[1] + pz * u[2]), f = ((an / TAU * num) % 1 + 1) % 1, tk = Math.floor((an / TAU + 1) * num);
        let t, m = o.m || 0; const sheen = (px * -0.62 + py * 0.78) / p;
        if (kind === 0) { t = face + (sheen > 0 ? Math.pow(sheen, 4) * 0.34 : Math.pow(-sheen, 6) * 0.16); if (o.ro - p < 0.9) t += 0.2; else if (p - o.ri < 0.8) t -= 0.16; else if (f < 0.36 && (o.ro - p < (o.ro - o.ri) * 0.62 || tk % 6 === 0)) t -= 0.34; }
        else { const s = kind === 1 ? 1 / p : -1 / p; t = lit(px * s, py * s, pz * s) + (kind === 2 ? 0.2 : 0) + (sheen > 0 ? Math.pow(sheen, 5) * 0.2 : 0); const hv = hh * (ny >= 0 ? 1 : -1); if (o.h - hv < 0.95) t += 0.2; else if (hv + o.h < 0.9) t -= 0.18; else if (o.twin ? Math.abs(hh) < o.h * 0.3 : f < 0.4) t -= 0.36; }
        if (!m && o.rust && N(an * 5 + o.ro, hh * 0.3 + p * 0.12, 7) > 0.7 && t < 0.52) m = 2;
        Z[id] = z; T[id] = t; M[id] = m;
      }
    }
    for (const o of rods) {
      const [sx, sy, sz] = o.s, k1 = 1 - sz * sz; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
        const x = i + 0.5 - c, y = c - j - 0.5, a = x * sx + y * sy, D = a * sz * a * sz - k1 * (x * x + y * y - a * a - o.q * o.q); if (D < 0 || k1 < 1e-4) continue;
        const z = (a * sz + Math.sqrt(D)) / k1, l = a + sz * z, id = j * W + i, al = Math.abs(l); if (al < o.l0 || al > o.l1 || z <= Z[id]) continue;
        let t = lit((x - l * sx) / o.q, (y - l * sy) / o.q, (z - l * sz) / o.q); if (o.band && (al > o.l1 - 1.6 || Math.abs(al - o.l1 * 0.5) < 0.8)) t += 0.22; Z[id] = z; T[id] = t; M[id] = o.m || 0;
      }
    }
    if (ball) for (let j = Math.floor(c - ball); j < c + ball; j++) for (let i = Math.floor(c - ball); i < c + ball; i++) { const x = i + 0.5 - c, y = c - j - 0.5, q = ball * ball - x * x - y * y; if (q < 0) continue; const z = Math.sqrt(q), id = j * W + i; if (z > Z[id]) { Z[id] = z; T[id] = 0.62 + 0.5 * lit(x / ball, y / ball, z / ball); M[id] = 3; } }
  };
  const TAU = Math.PI * 2, ARMS = {}, PEARL = ['#c87c34', '#f0b850', '#ffe08c', '#fff4c4', '#ffffff'], rgb = (c) => { const q = parseInt(c.slice(1), 16); return ((255 << 24) | ((q & 255) << 16) | (q & 0xff00) | (q >> 16)) >>> 0; };
  const ARMP = [GILT, SILV, PATIN, PEARL].map((p) => p.map(rgb));
  // 渾天儀的環（不含座子），回傳一張小畫布，中心在正中間。r 一樣的共用同一張，要留著就自己複製
  const armil = (r, phi) => {
    let q = ARMS[r];
    if (!q) {
      const W = 2 * Math.ceil(r * 1.12 + 3), B = { W, Z: new Float32Array(W * W).fill(-1e8), T: new Float32Array(W * W), M: new Uint8Array(W * W) }, w = (k, m) => Math.max(m, r * k);
      armCast(B, r, [
        { n: ARM.up, ro: r * 1.1, ri: r * 1.1 - w(0.12, 2.2), h: w(0.045, 1.1), rust: 1 },
        { n: ARM.mer, ro: r, ri: r - w(0.1, 2), h: w(0.058, 1.1), twin: r > 24, rust: 1 },
        { n: ARM.pole, ro: r * 0.9, ri: r * 0.9 - w(0.066, 1.5), h: w(0.034, 0.8), rust: 1 }], [{ s: ARM.pole, q: w(0.032, 0.8), l0: r * 0.68, l1: r * 1.05 }], 0);
      const cv = PX.canvas(W, W); q = ARMS[r] = { W, B, cv, w, Z: new Float32Array(W * W), T: new Float32Array(W * W), M: new Uint8Array(W * W), g: cv.getContext('2d') }; q.im = q.g.createImageData(W, W); q.u = new Uint32Array(q.im.data.buffer);
    }
    if (q.phi === phi) return q.cv; q.phi = phi;
    const { W, w, Z, T, M, u } = q; Z.set(q.B.Z); T.set(q.B.T); M.set(q.B.M);
    const spin = (a) => vm(ARM.mer, Math.cos(a), ARM.b, Math.sin(a)), ecl = vm(ARM.pole, 0.915, spin(phi), 0.404), n4 = spin(0.95 - phi), tube = v3(...vm(vx(n4, ARM.pole), 0.86, ARM.pole, 0.5));
    armCast({ W, Z, T, M }, r, [
      { n: ecl, ro: r * 0.8, ri: r * 0.8 - w(0.07, 1.5), h: w(0.032, 0.8), m: 1 },
      { n: n4, ro: r * 0.68, ri: r * 0.68 - w(0.075, 1.5), h: w(0.05, 0.9), twin: r > 24 }], [{ s: tube, q: w(0.042, 0.8), l0: 0, l1: r * 0.62, band: r > 24 }], w(0.1, 2.2));
    u.fill(0);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i;
      if (Z[k] < -1e7) { if ((i && Z[k - 1] > -1e7) || (i < W - 1 && Z[k + 1] > -1e7) || (j && Z[k - W] > -1e7) || (j < W - 1 && Z[k + W] > -1e7)) u[k] = 0x9c180a0a; continue; }
      let t = T[k]; const z = Z[k]; if (i > 1 && j > 1 && (Z[k - W - 1] > z + 2.4 || Z[k - 2 * W - 2] > z + 3.4)) t -= 0.2; else if (i && j && i < W - 1 && j < W - 1 && (Z[k + 1] > z + 2.4 || Z[k + W] > z + 2.4 || Z[k - 1] > z + 2.4)) t -= 0.12;
      const p = ARMP[M[k]]; u[k] = p[cl(Math.floor(t * p.length + (BAY[(j & 3) * 4 + (i & 3)] / 16 - 0.47) * 0.8), 0, p.length - 1)];
    }
    q.g.putImageData(q.im, 0, 0); return q.cv;
  };
  P.armil = (g, cx, cy, r, phi = 0.6) => { const c = armil(r, phi); g.drawImage(c, R0(cx - c.width / 2), R0(cy - c.height / 2)); };
  // 渾天儀的銅座：兩條龍盤在前面的角上、用頭頂住地平圈，中間一朵雲托著子午圈，底下是刻回紋的銅臺。(cx, cy) 跟環一樣，foot 是銅臺前緣踩在石頭上的高度
  //   back 是環後面的兩根銅柱，其餘的畫在環的前面
  const BRONZE = ['#130e1c', '#291d28', '#48332c', '#6c4c32', '#967042', '#c69c58', '#f0d490'];
  const DHEAD = ['..6...................', '..56....6.............', '...55...56............', '6...554..554....55....', '56...5555445544..665..', '.55.44555554455545565.', '..5444545e2544444455..', '6..43444222444433333..', '.5.44333444433322111..', '..544333332110606060..', '6..43332210000000.....', '.54.43332206060600....', '...5.4333444433321....', '..5...44333332211.....', '.......43..32.........', '........4....3........'];
  const seat = (g, cx, cy, r, foot, back) => {
    const k = r / 40, rim = cy + r * 1.1 * ARM.E * 0.74 + r * 0.045 + 1;
    if (back) { const pal = BRONZE.map((c) => P.mix(c, '#1c1646', 0.4)), y1 = foot - 12 * k, y0 = cy - r * 0.2; for (const s of [-1, 1]) for (let y = R0(y0); y < y1; y++) { const u = (y - y0) / (y1 - y0), w = (1.6 + 1.6 * Math.pow(Math.abs(u - 0.5) * 2, 3)) * k, x0 = cx + s * (25 + 2 * u) * k; for (let x = R0(x0 - w); x <= x0 + w; x++) dot(g, x, y, pick(pal, 0.5 - (x - x0) / (w + 0.5) * 0.3 + ((y % 6) < 1 ? 0.2 : 0), x, y)); } return; }
    const dragon = (s) => {
      const Hh = foot - 5 * k - rim, X = (a) => cx + s * (31 + a) * k, Y = (b) => foot - 5 * k - Hh * b, K = [[-17, 0.05], [-6, -0.02], [6, 0.06], [10, 0.22], [3, 0.38], [-6, 0.5], [-6, 0.66], [0, 0.78]], pts = [];
      for (let i = 0; i + 1 < K.length; i++) { const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], e = K[Math.min(K.length - 1, i + 2)]; for (let j = 0; j < 6; j++) { const u = j / 6, h = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + e[n]) * u * u * u); pts.push([X(h(0)), Y(h(1))]); } }
      const R = (u) => 4 * k * (0.22 + 0.78 * Math.min(1, u * 2.2)) * (u > 0.8 ? 1 - (u - 0.8) * 0.8 : 1);
      // 背鰭，再疊上身體：一片一片的鱗，肚子那一邊是橫紋
      for (let i = 6; i + 1 < pts.length; i += 2) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l * s, ny = -(bx - ax) / l * s, q = R(i / pts.length); for (let j = 0; j < 3; j++) dot(g, R0(ax - nx * (q + j * 0.8) - 0.5), R0(ay - ny * (q + j * 0.8) - 0.5), GILT[j ? 4 : 2]); }
      P.tube(g, pts, R, (t, u, v, x, y, l) => { const j = Math.floor(l / 2.2), q = l / 2.2 - j, a = ((v * 1.9 + (j & 1) * 0.5 + 8) % 1) - 0.5; return pick(GILT, t * 0.82 + (v * s > 0.5 ? (j & 1 ? 0.14 : -0.16) : q < 0.3 + Math.abs(a) * 0.5 ? -0.24 : 0.05), x, y); });
      if (r < 30) { rr(g, X(0) - 3, Y(0.94), 6, 4, GILT[4]); rr(g, X(0) - 3, Y(0.94), 6, 1, GILT[6]); return; }
      DHEAD.forEach((q, j) => { for (let i = 0; i < q.length; i++) { const c = q[i]; if (c === '.') continue; dot(g, R0(X(1) + s * (i - 9)), R0(Y(1.02) + j), c === 'e' ? '#b8321e' : GILT[cl(+c - (s > 0 && i > 8 && +c > 2 ? 1 : 0), 0, 6)]); } });
    };
    // 銅臺：上面看得到一點，正面一圈回紋，底下四隻腳
    const hw = 47 * k, y1 = foot - 7 * k, y0 = foot - 14 * k, FR = ['####.', '...#.', '##.#.', '#..#.'], fh = R0(6 * k);
    for (let y = R0(y0); y < y1; y++) { const u = (y - y0) / (y1 - y0), w = hw * (0.77 + 0.23 * u); for (let x = R0(cx - w); x <= cx + w; x++) { const a = (x - cx) / w, e = Math.min(u, (1 - Math.abs(a)) * 7), v = N(x * 0.14, y * 0.5, 3); dot(g, x, y, e < 0.16 ? pick(GILT, 0.7 - a * 0.16, x, y) : v > 0.68 ? pick(PATIN, 0.44 - a * 0.1, x, y) : pick(BRONZE, 0.5 - a * 0.14 + (v - 0.5) * 0.34 - (e < 0.34 ? 0.2 : 0), x, y)); } }
    for (let j = 0; j <= fh; j++) for (let x = R0(cx - hw); x <= cx + hw; x++) { const a = (x - cx) / hw, y = R0(y1) + j, i = Math.abs(x - cx) | 0; if (j === 0 || j === fh - 1) { dot(g, x, y, pick(GILT, (j ? 0.5 : 0.76) - a * 0.16, x, y)); continue; } let t = j === fh ? 0.1 : 0.4 - a * 0.14 + (N(x * 0.12, y * 0.3, 5) - 0.5) * 0.2; const f = r > 30 && j < fh - 1 && FR[(j - 1) & 3][i % 5] === '#'; dot(g, x, y, f ? pick(GILT, t + 0.12, x, y) : N(x * 0.13, y * 0.4, 8) > 0.66 ? pick(PATIN, t - 0.1, x, y) : pick(BRONZE, t - (r > 30 ? 0.16 : 0), x, y)); }
    for (const a of [-1, -0.36, 0.36, 1]) for (let j = 0; j < 4 * k; j++) { const w = (j < 2 ? 5 : 4 - j * 0.4) * k, x0 = cx + a * (hw - 3 * k); for (let x = R0(x0 - w); x <= x0 + w; x++) dot(g, x, R0(foot - 2 * k + j), pick(BRONZE, 0.74 - (x - x0) / w * 0.3 - j * 0.09, x, R0(foot + j))); }
    // 雲柱：一朵一朵往上疊的雲頭
    { const yb = foot - 8 * k, yt = cy + r * 0.97, puff = (x0, y, q, d) => { for (let b = -Math.ceil(q); b <= q; b++) for (let a = -Math.ceil(q); a <= q; a++) { const e = Math.hypot(a, b * 1.15) / q; if (e > 1) continue; const th = Math.atan2(b, a), sp = (e * 2.2 + th / TAU + 4) % 1; dot(g, R0(x0 + a), R0(y + b), pick(GILT, 0.5 - (a * 0.5 + b * 0.8) / q * 0.3 + d + (sp < 0.3 && q > 3 ? -0.22 : 0), R0(x0 + a), R0(y + b))); } };
      for (const [a, b, q, d] of [[-8, 0.5, 4.6, -0.08], [8, 0.5, 4.6, -0.14], [-4.5, 0.12, 4.4, 0], [4.5, 0.12, 4.4, -0.06], [-13, 0.86, 3.8, 0], [13, 0.86, 3.8, -0.08], [0, 0.56, 5, 0.04]]) puff(cx + a * k, yt + (yb - yt) * b, q * k, d); }
    for (const s of [-1, 1]) dragon(s);
  };
  // 外面描一圈深色的邊，疊在後面的東西上才分得開
  const edged = (paint, c = [16, 8, 24], a = 170) => { const q = PX.canvas(320, 180), g = q.getContext('2d'); paint(g); const im = g.getImageData(0, 0, 320, 180), d = im.data, on = new Uint8Array(57600); for (let i = 0; i < 57600; i++) on[i] = d[i * 4 + 3] > 200 ? 1 : 0; for (let i = 0; i < 57600; i++) { if (on[i]) continue; const x = i % 320; if ((x && on[i - 1]) || (x < 319 && on[i + 1]) || (i >= 320 && on[i - 320]) || (i < 57280 && on[i + 320])) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = a; } } g.putImageData(im, 0, 0); return q; };
  // 把一整座渾天儀（環＋銅座）擺進背景，並記住後面的樣子；會動的那一層用 armilTurn(g, id, 轉到哪裡, 夾在中間要畫的東西) 貼回去再轉。foot 不給就是懸在半空、沒有座子
  //   貼回去的只有環那一塊方形，所以背景裡會蓋到環的東西要在 armilSet 之前畫好；中間要畫的東西（流星）會在環的後面
  const SET = {};
  P.armilSet = (g, id, cx, cy, r, o = {}) => {
    const q = SET[id] = { cx, cy, r, back: PX.canvas(320, 180), front: null, ok: false }; if (o.foot) g.drawImage(edged((c) => seat(c, cx, cy, r, o.foot, true), [16, 10, 40], 120), 0, 0);
    q.back.getContext('2d').drawImage(g.canvas, 0, 0); if (o.foot) q.front = edged((c) => seat(c, cx, cy, r, o.foot, false)); P.armil(g, cx, cy, r); if (q.front) g.drawImage(q.front, 0, 0);
  };
  P.armilTurn = (g, id, a, between) => {
    const q = SET[id]; if (!q) return; if (!q.ok) { q.ok = true; if (Explore.bg[id]) ArtBg.polish(q.back, id); }   // 背景畫好以後會蓋一層暗角，這裡跟著蓋才接得起來
    const e = Math.ceil(q.r * 1.12 + 4), x = q.cx - e, y = Math.max(0, q.cy - e), h = Math.min(180, q.cy + e) - y; g.drawImage(q.back, x, y, e * 2, h, x, y, e * 2, h); if (between) between();
    P.armil(g, q.cx, q.cy, q.r, Math.round((0.6 + a) * 60) / 60); if (q.front) g.drawImage(q.front, 0, 0);
  };
  // ---- 摘星台的圓形高台 ----
  // 照真的遠近算的一塊圓石台：地平線 y=88，圓心在 (cx, 143.8)，後緣 y=124，前緣在畫面外面。u 往右、v 往人這邊，都以半徑為 1；s 是墊高多少（1 貼地）
  const TER = { hz: 88, zc: 1 / 55.8, R: 1 / 36 - 1 / 55.8, k: 345 * (1 / 36 - 1 / 55.8) };
  const terAt = (cx, u, v, s = 1) => { const q = 1 / (TER.zc - v * TER.R); return [cx + u * TER.k * q, TER.hz + s * q, q]; };
  const terUV = (cx, x, y, s = 1) => { const Z = s / (y + 0.5 - TER.hz); return [(x + 0.5 - cx) * Z / TER.k, (TER.zc - Z) / TER.R]; };
  // 圓邊在第 x 欄的位置（far 後緣，不然是前緣），回傳離地平線幾格
  const terRim = (cx, x, rho, far) => { const q = (x + 0.5 - cx) / 345, a = 1 + q * q, r = rho * TER.R, D = TER.zc * TER.zc - a * (TER.zc * TER.zc - r * r); return D < 0 ? null : a / (TER.zc + (far ? 1 : -1) * Math.sqrt(D)); };
  // 二十八宿的寬窄（古度），台面上的分界線照這個排
  const LODGE = (() => { const w = [12, 9, 16, 5, 6, 18, 11, 25, 7, 11, 9, 16, 17, 9, 16, 12, 15, 11, 17, 11, 34, 16, 7, 18, 18, 17], n = w.reduce((a, b) => a + b, 0); let q = 0; return w.map((v) => (q += v) / n); })();
  const DIPPER = [[-0.2, 0.42], [-0.125, 0.485], [-0.052, 0.468], [0.022, 0.5], [0.05, 0.6], [0.2, 0.575], [0.178, 0.46]];
  // 台面：外圈白玉、裡面青石鋪成星圖——內規、赤道、外規三個同心圓，一圈偏一點的黃道，二十八宿的分界，鑲金的星官；渾天儀前面是北斗七星。回傳那些星在畫面上的位置
  P.starTerrace = (g, cx, o = {}) => {
    const { seed = 7, jade = '#bab5d8', slate = '#605d9a', glow = '#ffdf9c' } = o, J = ramp(jade), B = ramp(slate, 1.1), W = 321, y0 = 123, n = 58, rho = new Float32Array(W * n), th = new Float32Array(W * n), ec = new Float32Array(W * n);
    for (let j = 0; j < n; j++) for (let x = 0; x < W; x++) { const [u, v] = terUV(cx, x, y0 + j), i = j * W + x; rho[i] = Math.hypot(u, v); th[i] = (Math.atan2(u, v) / TAU + 1) % 1; ec[i] = Math.hypot(u - 0.1, v + 0.13); }
    const RING = [0.42, 0.54, 0.66, 0.78, 0.9, 0.935], CUT = [10, 30, 36, 44, 52, 1, 60], ringOf = (r) => { let q = 0; while (q < 6 && r > RING[q]) q++; return q; }, lod = (a) => { let q = 0; while (a > LODGE[q]) q++; return q; };
    const GI = ['#3a2838', '#6e4c3a', '#a87c40', '#dcb258', '#fff0b4'];
    for (let j = 0; j < n - 1; j++) for (let x = 0; x < 320; x++) {
      const i = j * W + x, y = y0 + j, r = rho[i]; if (r > 1) continue; const rr2 = [rho[i + 1], rho[i + W]], q = ringOf(r), a = th[i], slab = Math.floor(a * CUT[q] + (q & 1) * 0.5), wrap = (b) => (Math.abs(b - a) > 0.5 ? a : b), hit = (R) => rr2.some((b) => (b - R) * (r - R) <= 0);
      const near = cl((y - 128) / 46, 0, 1), v = (N(x * 0.055, y * 0.2, seed) - 0.5) * 0.34 + (H(x, y, seed) - 0.5) * 0.1 + (H(q, slab, seed) - 0.5) * 0.2;
      const joint = ringOf(rr2[0]) !== q || ringOf(rr2[1]) !== q || Math.floor(wrap(th[i + 1]) * CUT[q] + (q & 1) * 0.5) !== slab || Math.floor(wrap(th[i + W]) * CUT[q] + (q & 1) * 0.5) !== slab;
      const sheen = Math.max(0, N(x * 0.014, y * 0.17, seed + 3) - 0.6) * 0.7;   // 磨亮的石頭上那幾道天光
      let col;
      if (q === 5) col = pick(GI, 0.5 + v * 0.7 - (Math.floor(a * 180) & 1 ? 0.24 : -0.12), x, y);          // 最外面一圈刻度
      else if (q === 6) col = pick(J, 0.66 + v * 0.8 - (joint ? 0.3 : 0) + sheen * 0.6 + (r > 0.985 ? 0.2 : 0) - near * 0.06, x, y);
      else {
        col = pick(B, 0.6 + v - (joint ? 0.26 : 0) + sheen - near * 0.12, x, y);
        const line = hit(0.42) || hit(0.66) ? 0.2 : (ec[i + 1] - 0.6) * (ec[i] - 0.6) <= 0 || (ec[i + W] - 0.6) * (ec[i] - 0.6) <= 0 ? 0.06 : r > 0.42 && (lod(wrap(th[i + 1])) !== lod(a) || lod(wrap(th[i + W])) !== lod(a)) ? -0.1 : null;
        if (line !== null && N(x * 0.3, y * 0.6, seed + 6) > 0.22) col = pick(GI, 0.52 + line + v * 0.6 + sheen, x, y);
      }
      const w = cl(1 - (r - 0.3) / 0.36, 0, 1) * 0.34; if (w > 0) col = P.mix(col, glow, Math.floor(w * 8 + BAY[(y & 3) * 4 + (x & 3)] / 16) / 8 * 0.62);   // 星珠照下來的光
      dot(g, x, y, col);
    }
    // 星官：一小群一小群的星，用細金線連起來
    const dots = [], join = (a, b, c) => { const m = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let k = 1; k < m; k++) { const x = R0(a[0] + (b[0] - a[0]) * k / m), y = R0(a[1] + (b[1] - a[1]) * k / m); if (H(x, y, 3) > 0.14) dot(g, x, y, c); } };
    const star = (p, big) => { const x = R0(p[0]), y = R0(p[1]); if (y < 127 || y > 178 || x < 1 || x > 318) return; const f = p[2] > 58; if (big) { rr(g, x - 3, y, 7, 1, '#8a6238'); rr(g, x - 2, y - 1, 5, 3, '#8a6238'); rr(g, x - 2, y, 5, 1, '#f6d880'); rr(g, x - 1, y - 1, 3, 3, '#f6d880'); rr(g, x - 1, y, 3, 1, '#fffbe6'); } else if (f) { rr(g, x - 1, y, 3, 1, '#e4bc68'); dot(g, x, y, '#fff6d4'); dot(g, x, y - 1, '#b88c48'); } else dot(g, x, y, '#ffe8a8'); dots.push([x, y, big ? 2 : f ? 1 : 0]); };
    for (let k = 0; k < 26; k += 1) {
      if (H(k, 9, seed) < 0.4) continue; const a0 = k ? LODGE[k - 1] : 0, a1 = LODGE[k], m = a1 - a0 > 0.03 ? 4 + Math.floor(H(k, 1, seed) * 3) : 3, pts = []; let r = 0.48 + H(k, 2, seed) * 0.12;
      for (let j = 0; j < m; j++) { const a = (a0 + (a1 - a0) * (0.16 + 0.68 * H(k, j + 3, seed))) * TAU, u = Math.sin(a) * r, v = Math.cos(a) * r; if (!(v > 0.3 && Math.abs(u) < 0.34)) pts.push(terAt(cx, u, v)); r += 0.05 + H(k, j + 11, seed) * 0.09; if (r > 0.87) break; }
      for (let j = 0; j + 1 < pts.length; j++) join(pts[j], pts[j + 1], '#9a86a0'); for (const q of pts) star(q);
    }
    if (o.dipper !== false) { const pts = DIPPER.map(([u, v]) => terAt(cx, u, v)); for (let j = 0; j < 6; j++) join(pts[j], pts[j + 1], '#e8c478'); join(pts[6], pts[3], '#e8c478'); for (const q of pts) star(q, true); }
    return dots;
  };
  // 白玉欄杆的一直條（x 那一欄、b 腳在哪裡、h 多高、f 在兩根望柱之間的哪裡 0～1）和一根望柱；圓台、石階、棧道的欄杆都用這兩個拼
  const railStrip = (g, x, b, h, f, pal, seed) => {
    const e = Math.min(f, 1 - f), m = N(x * 0.21, 3, seed), bar = R0(h * 0.5), cloud = Math.abs(f - 0.5);
    for (let k = 0; k < h; k++) {
      let t = -9; if (k === h - 1) t = 0.96; else if (k === h - 2) t = 0.64; else if (k === h - 3) t = 0.24; else if (k < 2) t = k ? 0.68 : 0.2;
      else if (k === bar) t = 0.9; else if (k < bar) { const z = (k - 1.5) / (bar - 2); t = e < 0.2 || k === bar - 1 ? (e < 0.2 && e > 0.16 ? 0.26 : 0.56) : 0.36; if (h > 14 && e >= 0.2 && k < bar - 1) { const w = Math.hypot(cloud * 3.4, (z - 0.5) * 1.5); t = w < 0.34 ? 0.84 : w < 0.62 ? 0.3 : w < 0.86 ? 0.7 : 0.4; } }
      else if (cloud < 0.075 || Math.abs(e - 0.25) < 0.04) t = f < 0.5 ? 0.8 : 0.42;
      if (t > -1) dot(g, x, b - k, pick(pal, t + (m - 0.5) * 0.22 + (N(x * 0.3, k * 0.5, seed + 1) - 0.5) * 0.14, x, b - k));
    }
  };
  const railPost = (g, x, y, h, pal, seed) => {
    const w = R0(h * 0.32) + 1, x0 = R0(x - w / 2), b = R0(y), hd = Math.max(3, R0(h * 0.36)); P.post(g, x0, b - h - 2, b + 2, w, pal, { seed, flat: true }); rr(g, x0 - 1, b - h - 3, w + 2, 1, pal[4]); rr(g, x0 - 1, b - h - 2, w + 2, 1, pal[1]);
    for (let k = 0; k < hd; k++) { const z = k / (hd - 1), q = R0(w * (z < 0.2 ? 0.7 : z < 0.75 ? 1 : 0.6) + 0.4); for (let j = 0; j < q; j++) dot(g, x0 + R0((w - q) / 2) + j, b - h - 4 - k, pick(pal, 0.86 - j / q * 0.56 + (k & 1 ? -0.12 : 0.06), x0 + j, b - k)); }
  };
  // 一段斜的白玉欄杆：a、b 是兩頭 [x, 腳的 y, 多高]，n 格；遠的那一頭矮、近的高，望柱的間隔也跟著變寬。回傳每一根望柱 [x, y, 高]，由遠到近
  P.slopeRail = (g, a, b, n, c = '#c4c0de', seed = 6) => {
    const pal = ramp(c), r = b[2] / a[2], at = (u) => { const w = u / (u + (1 - u) * r); return a.map((q, i) => q + (b[i] - q) * w); }, m = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 3), far = a[2] <= b[2]; let lx = 999;
    for (let i = 0; i <= m; i++) { const u = far ? i / m : 1 - i / m, [x, y, h] = at(u), X = Math.floor(x), f = u * n; if (X !== lx && X >= 0 && X < 320) railStrip(g, X, R0(y), R0(h), f - Math.floor(f), pal, seed); lx = X; }
    const out = []; for (let i = 0; i <= n; i++) { const [x, y, h] = at((far ? i : n - i) / n); out.push([R0(x), R0(y), R0(h)]); if (x > -5 && x < 325) railPost(g, x, y, R0(h), pal, seed + i * 7); } return out;
  };
  // 沿著圓台邊的白玉欄杆：越靠近人越高。從正後方往兩邊畫，畫到 o.to 那個角度為止（弧度，預設到圓台的左右兩側）
  P.arcRail = (g, cx, c = '#c4c0de', o = {}) => {
    const { rho = 0.965, n = 46, seed = 4, to = 1.64 } = o, pal = ramp(c), post = (i, d) => { const a = i / n * TAU, [x, y, q] = terAt(cx, d * Math.sin(a) * rho, -Math.cos(a) * rho); if (x > -4 && x < 324) railPost(g, x, y, R0(q * 0.36), pal, i + 50); };
    for (const d of [-1, 1]) { let lx = 999, li = 0; for (let a = 0; a < to; a += 0.002) { const [x, y, q] = terAt(cx, d * Math.sin(a) * rho, -Math.cos(a) * rho), X = Math.floor(x), f = a / TAU * n, i = Math.floor(f); if (i !== li) { li = i; post(i, d); lx = 999; } if (X === lx && a < 1.35) continue; lx = X; if (X >= 0 && X < 320) railStrip(g, X, R0(y), R0(q * 0.36), d > 0 ? f - i : 1 - f + i, pal, seed); } }
    post(0, 1);
  };
  // 御道：嵌在石階正中間的一整塊斜石板，淺浮雕一條往上爬的龍，四周是雲頭，邊上留一道框；y0 上、y1 下、w0 w1 上下多寬。先排出每一格多高，再由左上打光
  const DFACE = ['.3...........3.', '..3...2.2...3..', '..33.33433.33..', '.3.3344544333.3', '3.334455544333.', '.33401454104333', '..3444555444 3.'.replace(' ', '.'), '.33.445554433..', '3..34055504433.', '.33.3444443..33', '3..33.444.33..3', '....3..4..3....'], DCLOUD = ['..222...', '.2...22.', '2..2...2', '2.2.22.2', '2..2..2.', '.22..2..', '...22...'], DCLAW = ['3.3.3', '33333', '.333.', '..3..'];
  P.royalRamp = (g, cx, y0, y1, w0, w1, c) => {
    const pal = ramp(c), n = y1 - y0, W = w1 + 6, hm = new Float32Array(W * (n + 2)), m = W >> 1, half = (j) => (w0 + (w1 - w0) * j / n) / 2, put = (x, j, h) => { x = R0(x) + m; j = R0(j); if (x > 0 && x < W && j >= 0 && j < n && Math.abs(x - m + 0.5) < half(j) - 2) hm[j * W + x] = Math.max(hm[j * W + x], h); };
    const ph = (j) => j * 0.155 - 0.9, body = (j) => Math.sin(ph(j)) * (half(j) - 6);
    for (const [u, j] of [[-0.62, 19], [0.6, 23], [0.62, 36], [-0.62, 33], [-0.6, 47], [0.3, 48], [0.66, 12]]) DCLOUD.forEach((q, b) => { for (let i = 0; i < 8; i++) if (q[i] !== '.') put(u * half(j) + (u > 0 ? 4 - i : i - 4), j + b - 3, 0.9); });
    for (let j = 10; j < n - 3; j += 0.2) { const r = 3.6 * Math.min(1, (n - 2 - j) / 11 + 0.24) * (0.8 + 0.2 * j / n), x = body(j), dx = body(j + 0.5) - body(j - 0.5), l = Math.hypot(dx, 1); for (let k = -r; k <= r; k += 0.4) put(x + k / l, j - k * dx / l * 0.8, 1.3 + 1.7 * Math.sqrt(1 - (k / r) ** 2) - ((Math.floor(j * l / 1.7) + (Math.abs(k) > r * 0.5 ? 1 : 0)) & 1 ? 1.1 : 0)); }
    for (const [j, d] of [[20, 1], [31, -1], [41, 1]]) DCLAW.forEach((q, b) => { for (let i = 0; i < 5; i++) if (q[i] !== '.') put(body(j) + d * 7 + i - 2, j + b - 2, 1.6); });
    DFACE.forEach((q, b) => { for (let i = 0; i < 15; i++) if (q[i] !== '.') { const x = R0(i - 7) + m, j = b + 3; if (Math.abs(x - m + 0.5) < half(j) - 1) hm[j * W + x] = 1 + +q[i] * 0.55; } });
    for (let j = 0; j < n; j++) for (let i = 1; i < W - 1; i++) {
      const x = cx - m + i, u = Math.abs(i - m + 0.5), hw = half(j); if (u > hw) continue; const y = y0 + j, a = j * W + i, h = hm[a], up = j ? hm[a - W] : h, lf = hm[a - 1], gr = (h - lf) * 0.6 + (h - up) * 0.7;
      const back = Math.max(up, lf, j && i > 1 ? hm[a - W - 1] : h) - h, edge = Math.max(h - hm[a + 1], h - hm[a + W]); let t = (h > 0 ? 0.36 + h * 0.13 : 0.3) + cl(gr, -1.2, 1.2) * 0.2 - (back > 0.7 ? 0.24 : 0) - (edge > 0.7 ? 0.12 : 0) + (N(x * 0.2, y * 0.2, 3) - 0.5) * 0.12; if (hw - u < 1) t = i < m ? 0.96 : 0.16; else if (hw - u < 2) t = 0.66; else if (hw - u < 3) t = i < m ? 0.18 : 0.8; dot(g, x, y, pick(pal, t, x, y));
    }
  };
  // 渾天儀腳下的白玉圓墩：上面一圈鑲金，側面一瓣一瓣的仰蓮
  P.starPlinth = (g, cx, c = '#c6c1e2', o = {}) => {
    const { rho = 0.35, s = 0.9, shade = 1 } = o, pal = ramp(c), hw = Math.ceil(rho * TER.k * 58);
    g.save(); try { for (let y = 134; y < 163; y++) for (let x = cx - hw - 12; x < cx + hw + 14; x++) { const [u, v] = terUV(cx + 5, x, y - 2), q = Math.hypot(u, v) - rho; if (q < 0.06 && (0.06 - q) / 0.1 > BAY[(y & 3) * 4 + (x & 3)] / 16) { g.globalAlpha = 0.34 * shade; dot(g, x, y, '#0c0a26'); } } } finally { g.restore(); }
    for (let x = cx - hw - 2; x <= cx + hw + 2; x++) {
      const q = terRim(cx, x, rho, false); if (!q) continue; const y1 = R0(TER.hz + q), yt = R0(TER.hz + q * s), a = (x - cx) / hw, an = Math.asin(cl(a, -1, 1)) / Math.PI * 21, f = Math.abs(((an % 1) + 1) % 1 - 0.5) * 2;
      for (let y = yt; y <= y1; y++) { const z = (y - yt) / Math.max(1, y1 - yt); let t = 0.6 - a * 0.26; if (y === yt) t += 0.32; else if (y === yt + 1) t -= 0.22; else if (y === y1) t -= 0.4; else t += f > 0.82 - (z - 0.5) * 0.3 ? -0.3 : f < 0.4 ? 0.12 - z * 0.2 : -0.04 - z * 0.16; dot(g, x, y, pick(pal, t + (N(x * 0.2, y * 0.4, 6) - 0.5) * 0.16, x, y)); }
    }
    for (let y = 126; y < 156; y++) for (let x = cx - hw - 2; x <= cx + hw + 2; x++) { const [u, v] = terUV(cx, x, y, s), r = Math.hypot(u, v); if (r > rho) continue; const e = r / rho, a = Math.atan2(u, v) / TAU * 16, jt = Math.abs(((a % 1) + 1) % 1 - 0.5) > 0.47 && e > 0.74; dot(g, x, y, e > 0.8 && e < 0.86 ? pick(['#6e4c3a', '#a87c40', '#dcb258', '#fff0b4'], 0.6 + (N(x * 0.2, y, 4) - 0.5) * 0.5 - a * 0.01, x, y) : pick(pal, 0.68 - u * 0.5 + (N(x * 0.09, y * 0.3, 8) - 0.5) * 0.3 + (e > 0.95 ? 0.2 : 0) - (jt ? 0.26 : 0), x, y)); }
  };
  // 天河岸的收邊：沿著 edge(x) 一道白玉石，每 27 格一條接縫；缺口（gap）露出碎掉的斷面。裡面的青石上嵌兩三個星官
  P.starBank = (g, edge, gap, c = '#bab5d8') => {
    const J = ramp(c), LINE = [[[20, 160], [38, 154], [60, 158], [76, 152]], [[120, 170], [142, 164], [150, 156], [172, 160], [184, 153]], [[262, 166], [280, 160], [300, 164], [312, 156]]];
    for (let x = 0; x < 320; x++) { const y0 = Math.round(edge(x)), q = gap(x); for (let k = 0; k < (q ? 5 : 7); k++) { const y = y0 + k, v = (N(x * 0.09, y * 0.3, 3) - 0.5) * 0.3; if (q) { dot(g, x, y, k === 0 ? pick(J, 0.94 + v, x, y) : pick(J, 0.5 + v * 2 - k * 0.1 - (H(x >> 1, y, 5) > 0.7 ? 0.2 : 0), x, y)); continue; } const s = (x - 160) * (y - 88) / 56 + 700; dot(g, x, y, k === 0 ? pick(J, 0.96, x, y) : k === 6 ? pick(J, 0.12, x, y) : pick(J, 0.68 + v - (Math.abs(s % 27) < 1 ? 0.34 : 0) + (k === 1 ? 0.1 : 0), x, y)); } }
    for (const L of LINE) { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], m = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k < m; k++) if (H(k, i, 4) > 0.16) dot(g, R0(a[0] + (b[0] - a[0]) * k / m), R0(a[1] + (b[1] - a[1]) * k / m), '#b08a58'); } for (const [x, y] of L) { rr(g, x - 1, y, 3, 1, '#e4bc68'); dot(g, x, y, '#fff6d4'); dot(g, x, y - 1, '#b88c48'); } }
  };
  // 星光石燈：石燈籠的樣子跟 lampStone 一樣，燈室裡關著一點星光（藍白色的四芒星），光也是冷的。燈心在 y-18
  P.lampStar = (g, x, y, c, o = {}) => {
    P.ditherGlow(g, x, y - 18, o.r || 16, '#6c94f4', o.a || 0.3); P.lampStone(g, x, y, c, o); rr(g, x - 3, y - 20, 7, 4, '#16205a'); rr(g, x - 2, y - 20, 5, 4, '#3c5ec0'); rr(g, x - 2, y - 18, 5, 1, '#bcd8ff'); rr(g, x, y - 20, 1, 4, '#bcd8ff'); rr(g, x - 1, y - 19, 3, 2, '#e8f4ff'); dot(g, x, y - 19, '#ffffff'); dot(g, x, y - 18, '#ffffff');
  };
  // 掛在望柱頭上的星光小燈：銅框、六角的紗罩，裡面一點星光；(x, y) 是燈心
  P.starCage = (g, x, y) => {
    P.ditherGlow(g, x, y, 15, '#6c94f4', 0.34); rr(g, x - 2, y - 6, 5, 1, GILT[3]); rr(g, x - 3, y - 5, 7, 1, GILT[4]); rr(g, x - 4, y - 4, 9, 1, GILT[2]); rr(g, x, y - 8, 1, 2, GILT[4]);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.abs(i) + Math.abs(j); dot(g, x + i, y + j, Math.abs(i) === 3 ? GILT[i < 0 ? 4 : 2] : d === 0 ? '#ffffff' : i === 0 || j === 0 ? '#dcecff' : d < 3 ? '#8cb4ff' : '#3c5ec0'); }
    rr(g, x - 4, y + 4, 9, 1, GILT[4]); rr(g, x - 3, y + 5, 7, 1, GILT[2]); rr(g, x - 1, y + 6, 3, 2, GILT[1]);
  };
  // ---- 流霞仙島 ----
  // 沙灘：shore(x) 是水邊那條線；底下一段是浪剛退下去的濕沙，照得出天上的霞光（mir 是倒影的亮色、glow(x) 哪裡特別亮），留著幾道泡沫印；再來是風吹出沙紋的乾沙
  P.beach = (g, shore, c, o = {}) => {
    const { wet = '#a86a7e', mir = ['#c88490', '#e6a49c', '#fac4b0', '#ffe4d0'], glow = () => 0, seed = 3, hz = 112, foam = '#fff4ee' } = o, pal = ramp(c, 0.8), W = ramp(wet, 0.8);
    for (let x = 0; x < 320; x++) {
      const s0 = shore(x), e = s0 + 9 + 4 * Math.sin(x * 0.034 + 1.2) + 3 * Math.sin(x * 0.089 + 4) + 2 * (N(x * 0.11, 3, seed) - 0.5), e2 = s0 + 4 + 2.4 * Math.sin(x * 0.047 + 3) + 1.4 * Math.sin(x * 0.12);
      for (let y = Math.max(0, R0(s0)); y < 180; y++) {
        const d = y - s0;
        if (y < R0(e)) {
          const k = d / (e - s0), ref = N(x * 0.016, y * 0.34, seed + 4) * 0.7 + N(x * 0.07, y * 0.8, seed + 5) * 0.3 + glow(x) * (0.5 - k * 0.3) - k * 0.24, v = ref - 0.36 + (BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
          dot(g, x, y, v > 0 ? mir[cl(Math.floor(v * 9), 0, 3)] : pick(W, 0.62 + v * 1.5 + k * 0.3, x, y)); continue;
        }
        const kk = (y - hz) / (180 - hz), z = 30 / kk, wx = (x - 160) / kk, p = z * 0.2 + N(wx * 0.013, z * 0.05, seed) * 4 + N(wx * 0.05, z * 0.13, seed + 1) * 0.9, f = p - Math.floor(p), am = 0.4 + 0.9 * N(wx * 0.012, z * 0.03, seed + 8);   // 風吹出來的沙紋，有的地方深有的地方平
        let t = 0.56 + (f < 0.2 ? 0.17 : f < 0.45 ? 0.06 : f > 0.8 ? -0.2 : -0.04) * am + (N(wx * 0.03, z * 0.08, seed + 2) - 0.5) * 0.36 + (H(x, y, seed + 3) - 0.5) * 0.08 - (y - e < 2 ? 0.26 : y - e < 6 ? 0.1 : 0) - Math.max(0, y - 160) * 0.004;
        const q = H(x, y, seed + 6); if (q > 0.996) t = 0.98; else if (q < 0.004) t = 0.06; dot(g, x, y, pick(pal, cl(t, 0, 0.99), x, y));
      }
      // 泡沫：水邊一道厚的、裡面一道碎的，濕沙最外緣再一道快乾掉的
      const n = N(x * 0.24, 1, seed + 9); rr(g, x, s0 - 1, 1, n > 0.42 ? 2 : 1, foam); if (n > 0.6) dot(g, x, R0(s0) + 1, '#e8c0c4'); if (H(x >> 1, 4, seed) > 0.4) dot(g, x, R0(e2), foam); if (H(x >> 1, 5, seed) > 0.72) dot(g, x, R0(e2) + 1, '#f0ccc8'); if (H(x >> 1, 6, seed) > 0.55) dot(g, x, R0(e) - 1, '#f0ccc0');
    }
  };
  // 霞光巨貝：比水缸還大的一隻閉著的貝殼（像硨磲），上下兩片都是一道一道厚厚的稜，波浪一樣的殼口對在一起，留了一條縫，粉色的光從縫裡漏出來。x 中心、y 埋在沙裡的底、r 半寬
  P.giantShell = (g, x, y, r, o = {}) => {
    const { n = 5, lip = ['#b03c74', '#ffffff', '#ffb0d8', '#d85c94'], sand = ['#a87868', '#c89684', '#e0b096'] } = o, h1 = r * 0.84, h2 = r * 0.52, ym = R0(y - h2), C = ['#4a2038', '#7c3c5c', '#b0627e', '#da90a2', '#f2bcbc', '#fcdcd0', '#fff8ee'];
    const fold = (q) => Math.cos(((q + 1) / 2 * n - 0.5) * TAU);   // 1 是稜的正中間、-1 是兩條稜中間的溝
    P.shadow(g, x + 4, y + 1, r + 6, 5, 0.42, '#4a2040'); P.ditherGlow(g, x, ym, R0(r * 1.7), '#ff9cc4', 0.3);
    for (let j = -Math.ceil(h1) - 3; j <= h2 + 1; j++) for (let i = -r; i < r; i++) {
      const u = (i + 0.5) / r, e = Math.pow(Math.abs(u), 4), lp = fold(u) * 3 * (1 - e) - 1 + e * 2, gap = 3.6 * (1 - e * 1.1), up = j < lp;
      if (!up && j < lp + gap) { const k = (j - lp) / gap; dot(g, x + i, ym + j, lip[k < 0.28 ? 0 : k < 0.56 ? 1 : k < 0.84 ? 2 : 3]); continue; }
      const d = up ? lp - j : j - lp - gap, H1 = up ? h1 + lp : h2 - lp - gap + 1, v = d / H1; if (v > 1) continue;
      const w = up ? Math.sqrt(1 - Math.pow(v, 1.9)) * (1 - v * 0.1) : 1 - 0.3 * v * v; if (Math.abs(u) > w) continue;
      const q = cl(u / w, -1, 1), ph = (q + 1) / 2 * n, f = ph - Math.floor(ph) - 0.5, gro = 0.5 - Math.abs(f), ring = Math.abs(((v * (up ? 4.4 : 2.6) + fold(q) * 0.16 * (1 - v)) % 1 + 1) % 1 - 0.5) > 0.4;
      if (d < 1.2) { dot(g, x + i, ym + j, C[up ? 6 : 5]); continue; }
      let t = (up ? 0.68 - v * 0.34 : 0.48 - v * 0.2) - Math.sin(f * TAU) * 0.17 - q * 0.13 - (gro < 0.1 ? 0.26 : gro < 0.18 ? 0.1 : 0) - (ring ? 0.13 : 0) + (N((x + i) * 0.2, (ym + j) * 0.3, 4) - 0.5) * 0.12 - (w - Math.abs(u) < 0.05 ? 0.16 : 0);
      if (!up && j > h2 - 3 + (N((x + i) * 0.22, 2, 5) - 0.5) * 5 - e * 4) { dot(g, x + i, ym + j, sand[cl(Math.floor(1.9 - u * 1.3 + (H(x + i, j, 3) - 0.5)), 0, 2)]); continue; }
      dot(g, x + i, ym + j, pick(C, t, x + i, ym + j));
    }
    g.save(); try { g.globalAlpha = 0.55; for (let i = -r - 8; i < r + 8; i++) { const e = 1 - Math.abs(i) / (r + 8); for (let j = 0; j < 6; j++) if (e * (1 - j / 6) * 1.5 > BAY[((y + j) & 3) * 4 + ((x + i) & 3)] / 16 + 0.3) dot(g, x + i, y + 1 + j, '#ffbcd0'); } } finally { g.restore(); }   // 落在沙上的光
  };
  // 沙灘上的小東西：star 海星、fan 扇貝、conch 海螺、crab 小螃蟹
  const SEAGIFT = {
    star: ['.....a.....', '....abc....', '....abc....', 'aaabbbcccc.', '.abbdbbcc..', '..abbbbc...', '..abbbcc...', '.abbccbcc..', '.abc...bc..', '.b......c..'], fan: ['...aa...', '..abbc..', '.abacbc.', 'ababcbcc', 'abacbcbc', '.bacbcc.', '..cbcc..', '..dbbd..'],
    conch: ['......a...', '.....abc..', '....abbc..', '...aabbcc.', '..abbbccc.', '.abbeebcc.', 'abbeeedcc.', 'abbeedccc.', '.abbedcc..', '..abccc...', '...cc.....'], crab: ['c.......c', 'cb.....bc', '.b.d.d.b.', '..bbbbb..', '.baabbbc.', 'b.bbbbb.c', '.c.c.c.c.']
  };
  P.seaGift = (g, kind, x, y, pal, flip) => { const r = SEAGIFT[kind]; rr(g, x + 1, y + r.length - 1, r[0].length - 1, 1, 'rgba(80,36,60,0.35)'); P.rows(g, x, y, r, pal, flip); };
  // 沖上岸的漂流木：一根彎彎的、泡白了的木頭，斷枝往上翹；pts 從粗的那一頭開始
  P.driftwood = (g, pts, w, c = '#b49a94', o = {}) => {
    const pal = ramp(c), draw = (p, a, b) => P.tube(g, p, (u) => a + (b - a) * u, (t, u, v, x, y, l) => { const q = N(l * 0.09, v * 2.4 + 4, 6); return pick(pal, t * 0.94 + (q - 0.5) * 0.5 - (Math.abs(q - 0.5) < 0.05 ? 0.24 : 0), x, y); });
    for (const [q, a, b] of o.limbs || []) draw(q, a, b); draw(pts, w, w * 0.42); const [ex, ey] = pts[0]; for (let j = -R0(w); j <= w; j++) for (let i = -R0(w * 0.6); i <= w * 0.6; i++) { const d = Math.hypot(i / 0.6, j); if (d <= w) dot(g, R0(ex + i), R0(ey + j), pal[d > w - 1 ? 2 : (R0(d) & 1) + 3]); }
  };
  // 碎石板小徑：一塊一塊不規則的石板，近的大、遠的小，邊緣是一整塊石頭的邊，石縫留著原本的草地；mid(y) 路中間、wide(y) 半寬
  P.crazyPath = (g, y0, mid, wide, c, o = {}) => {
    const { hz = 88, size = 13, seed = 6, y1 = 180, gap = 0.13, dark = '#3c4a44' } = o, pal = ramp(c);
    for (let y = y0; y < y1; y++) {
      const k = (y - hz) / (180 - hz), m = mid(y), w = wide(y), v = 150 / k / size, iv = Math.floor(v);
      for (let x = Math.max(0, R0(m - w - 6)); x < Math.min(320, m + w + 6); x++) {
        const u = (x + 0.5 - m) / k / size + 50, iu = Math.floor(u); let d1 = 9, d2 = 9, cu = 0, cv = 0, id = 0;
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const a = iu + i + 0.5 + (H(iu + i, iv + j, seed) - 0.5) * 0.76, b = iv + j + 0.5 + (H(iu + i, iv + j, seed + 1) - 0.5) * 0.76, d = Math.hypot(u - a, v - b); if (d < d1) { d2 = d1; d1 = d; cu = a; cv = b; id = (iu + i) * 7 + (iv + j) * 31; } else if (d < d2) d2 = d; }
        if (Math.abs(cu - 50) * k * size > w - 2) continue; const e = d2 - d1; if (e < gap * (0.8 + 0.5 / k)) { if (e > gap * 0.5 && v < cv) dot(g, x, y, dark); continue; }
        const t = 0.56 + (H(id, 2, seed) - 0.5) * 0.26 + (N(u * 2.4, v * 3, seed + 2) - 0.5) * 0.3 + (H(x, y, seed + 3) - 0.5) * 0.1 + (e < gap + 0.2 ? (v > cv ? 0.18 : -0.16) + (u < cu ? 0.06 : -0.06) : 0); dot(g, x, y, pick(pal, t, x, y));
      }
    }
  };
  // 會發光的仙芝：菇傘像如意頭，一圈一圈的紋，傘緣和傘底亮著光。L 是一朵一朵的 [左右, 上下, 多高, 傘多寬, 往哪邊歪]
  P.lingzhi = (g, x, y, L, o = {}) => {
    const { pal = ['#0b2f40', '#14586a', '#1f8a8c', '#3cc4a6', '#98f2ca', '#f2fff6'], glow = '#80ffd0', a = 0.36 } = o;
    for (const [dx, dy, h, w] of L) P.ditherGlow(g, x + dx, y + dy - h, R0(w * 1.1 + 4), glow, a);
    for (const [dx, dy, h, w, ln = 0] of L) {
      const bx = x + dx, by = y + dy, cx = R0(bx + ln), cy = R0(by - h), sw = Math.max(1, R0(w / 6)), hw = w / 2, hh = Math.max(1.5, w * 0.27);
      for (let k = 0; k <= h; k++) { const u = k / h, sx = R0(bx + ln * Math.pow(u, 1.6) - sw / 2); for (let i = 0; i < sw + (k < 2 ? 1 : 0); i++) dot(g, sx + i, by - k, pal[cl(R0(1.6 + u * 2.4 - i * 1.3), 0, 5)]); }
      for (let j = -Math.ceil(hh); j <= Math.ceil(hh); j++) for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const u = (i + 0.5) / hw, v = j / hh, q = u * u + v * v; if (q > 1) continue;
        if (v > 0.5 || (v > 0 && q > 0.7)) { dot(g, cx + i, cy + j, pal[v > 0.72 && q < 0.86 ? 4 : 5]); continue; }
        const b = Math.sqrt(u * u + (v + 0.5) * (v + 0.5)); dot(g, cx + i, cy + j, pick(pal, 0.4 - u * 0.16 - v * 0.14 + (Math.floor(b * w * 0.3) & 1 ? 0.15 : 0) + (q > 0.74 ? 0.14 : 0), cx + i, cy + j));
      }
      if (w > 6) rr(g, cx - R0(hw * 0.5), cy - R0(hh * 0.6), Math.max(1, R0(w * 0.16)), 1, pal[5]);
    }
  };
  // 青瓷大缸裡種的蟠桃（跟 yao_pool 池邊那一缸一樣的缸、一樣的花）：x 中心、y 缸底、r 缸口半寬、h 樹多高
  P.vatPeach = (g, x, y, r, h, o = {}) => {
    const { seed = 4, spread = 1.05, leaf = ['#3a2148', '#653a64', '#965a86', '#c684aa', '#e8bcd2'], bark = '#5c2e4c' } = o, V = ramp('#5f8f96'), H0 = R0(r), top = y - H0;
    P.shadow(g, x + r * 0.6, y - 1, r * 1.5, Math.max(2, r * 0.22), 0.4, '#1c123c');
    const ly = Math.max(1, r * 0.14); for (let j = -Math.ceil(ly); j <= ly; j++) { const w = R0((r - 2) * Math.sqrt(Math.max(0, 1 - (j / (ly + 0.6)) ** 2))); rr(g, x - w, top + j, w * 2, 1, j < 0 ? '#1c1226' : '#33223a'); }
    P.bough(g, x, top + 2, h, bark, { seed, leaf, depth: 4, size: h * 0.152, w: Math.max(2, h * 0.076), spread });
    for (let j = 0; j < H0; j++) for (let q = -Math.ceil(r); q <= r; q++) {
      const v = j / H0, w = v < 0.17 ? r : r * 0.92 - Math.pow(v, 2.2) * r * 0.36 + (v > 0.9 ? r * 0.09 : 0); if (Math.abs(q) > w || (j < ly && Math.abs(q) < r - 3 - j * 5)) continue;
      let t = 0.6 - q / w * 0.4 + (v < 0.17 ? 0.22 : 0) - v * 0.12 + (N(q * 0.3, j * 0.4, 6) - 0.5) * 0.2; if (v >= 0.17 && v < 0.24) t = 0.06; else if (v > 0.9) t -= 0.16;
      const u = Math.asin(cl(q / w, -1, 1)) * 3.1 + 9.4, a = u % 1.9 - 0.95, b = (v - 0.56) * 4.4, e = Math.hypot(a, b); if (v > 0.28 && v < 0.86 && (Math.abs(e - 0.62) < 0.13 || e < 0.2)) t += 0.34;
      dot(g, x + q, top + j, pick(V, t, q + 40, j));
    }
  };
  // 磨平的白玉石板：回傳這一格的明暗（0～1），縫往遠處收，磨亮的地方有一道反光；vy 地平線、cx 縫往哪裡收、s 石板多大
  P.jadeSlab = (x, y, vy, cx = 160, s = 1) => {
    const k = (y - vy) / 76 / s, wx = (x - cx) / k, z = 1 / k, row = Math.floor(z / 0.4), fz = z / 0.4 - row, u = (wx + 3520) / 40 + (row & 1) * 0.5, b = Math.floor(u), fx = u - b, dx = fx * 40 * k / Math.max(1, Math.abs(x - cx) / (y - vy)), h = 0.4 * k * k * 76 * s, dz = fz * h, q = (fx * 0.9 + fz * 0.6 + H(b, row, 9)) % 1;   // dx、dz：離兩條縫幾格
    return dx < 1 || dz < 1 ? 0.2 : 0.6 + (H(b, row, 5) - 0.5) * 0.24 + (N(wx * 0.03 + z, z * 3, 8) - 0.5) * 0.3 + (q > 0.4 && q < 0.6 ? 0.13 : 0) + (dx < 2 || dz > h - 1 ? 0.18 : 0);
  };
  }
  // ---------- 偃師地宮：鉚釘銅板、會下陷的石板、有厚度的齒輪、銅人俑 ----------
  //   偃師地宮、虎牢古關最深兩層、後山礦坑的圖用這一段。常數只在這裡用，整段包在大括號裡，免得跟別段同名
  {
  // 青銅、銅綠、地宮石頭由暗到亮各六階；CY 是青色靈燈照到的顏色、WM 是火光照到的顏色
  const BRZ = ['#1b110c', '#322013', '#50371f', '#77572f', '#a88249', '#e2bf74'], VERD = ['#122c29', '#1e453d', '#2f6455', '#478670', '#70ae94', '#aedcbe'], YST = ['#15100e', '#282019', '#3d3127', '#574839', '#77654f', '#a2906f'];
  const BRZ_CY = ['#0e2226', '#1a3d44', '#2e666c', '#549a9c', '#92d4d2', '#e0fffa'], BRZ_WM = ['#2c150a', '#552c12', '#8c521f', '#c88438', '#f4bc5e', '#ffeeb0'], YST_CY = ['#0d1a1e', '#182f35', '#294e54', '#467a7e', '#7ab4b4', '#cdf6f0'], YST_WM = ['#26130b', '#472711', '#76451b', '#ac6e30', '#e0a452', '#ffe4a2'];
  const MOSS6 = ['#101f1a', '#1c3328', '#2c4c36', '#426a46', '#648c5a', '#94b47c'];
  Object.assign(P, { BRZ, VERD, YST });
  // 同樣兩個顏色、同樣比例只混一次（一張圖要混好幾萬次，混過的記起來）
  const MIXED = new Map(), mixq = (a, b, k) => { const id = a + b + k; let c = MIXED.get(id); if (!c) MIXED.set(id, c = P.mix(a, b, k)); return c; };
  // 照到燈光的地方換成另一組顏色，分五階用網點接起來：cool(x, y)、warm(x, y) 給 0～1
  const two = (c, t, x, y, k, pal) => { const q = Math.floor(cl(k, 0, 1) * 5 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 5; return q > 0 ? mixq(c, pick(pal, t + q * 0.12, x, y), q * 0.86) : c; };
  // 一圈一圈往外暗的光：L [[x, y, 半徑, 強度]…]，給 cool、warm 用
  P.pool = (L) => (x, y) => { let m = 0; for (const [a, b, r, k = 1] of L) { const d = 1 - Math.hypot(x - a, y - b) / r; if (d > 0) m = Math.max(m, k * d * (0.4 + d * 0.6)); } return m; };
  // 鉚釘銅板牆：一塊一塊寬窄不同的銅板錯開釘上去，四邊有斜角和鉚釘，板面有敲打的起伏、刮痕，板縫往下流的地方長銅綠
  //   bw、bh 一塊多大，verd 銅綠多少，tone(x, y) 加減明暗，inside 範圍
  P.bronzeWall = (g, x0, y0, x1, y1, o = {}) => {
    const { bw = 38, bh = 22, seed = 1, pal = BRZ, verd = 0.5, tone, cool, warm, inside, step = 8 } = o, cut = (r, b) => R0(b * bw + (r & 1) * bw * 0.5 + (H(b, r, seed) - 0.5) * bw * 0.36);
    for (let y = y0; y < y1; y++) {
      const r = Math.floor((y - y0) / bh), c = (y - y0) - r * bh, h = Math.min(bh, y1 - y0 - r * bh); let b = Math.floor((x0 - bw) / bw), xa = cut(r, b), xb = cut(r, b + 1), old = 1e9, q = 0, cutsAt = [];
      for (let x = x0; x < x1; x++) {
        while (x >= xb) { b++; xa = xb; xb = cut(r, b + 1); } if (inside && !inside(x, y)) continue;
        const a = x - xa, w = xb - xa; if (b !== old) { old = b; q = H(b, r, seed + 1); cutsAt = [0, 1].filter((i) => H(b, r, seed + 11 + i) >= 0.5).map((i) => [6 + H(b, r, seed + 13 + i) * (w - 18), (H(b, r, seed + 15 + i) - 0.5) * 1.5, 7 + H(b, r, seed + 17 + i) * 13, 5 + H(b, r, seed + 19 + i) * (h - 10)]); }   // 這一塊板子的亂數只算一次
        let t = 0.42 + (q - 0.5) * 0.18 + (N(x * 0.13, y * 0.15, seed + 2) - 0.5) * 0.34 + (N(x * 0.05, y * 0.9, seed + 3) - 0.5) * 0.14 + (0.5 - c / h) * 0.1, v = 0;
        if (a === 0 || c === 0) t = 0.02;
        else {
          if (a === 1 || c === 1) t += 0.26; else if (a === w - 1 || c === h - 1) t -= 0.26; else if (a === 2 || c === 2) t += 0.06;
          // 刮痕：每塊板子一兩道斜的，旁邊壓一條暗的
          for (const [sx, sl, L, top] of cutsAt) { const d = a - sx; if (d < 0 || d > L) continue; const e = c - R0(top + d * sl); if (e === 0) t += 0.28; else if (e === 1) t -= 0.16; }
          // 鉚釘：上下兩排，板子高的話左右再補一顆
          const n = Math.max(1, Math.floor((w - 9) / step)), s = (w - 9) / n, i = Math.round((a - 4) / s), rx = R0(4 + i * s), da = a - rx; let dc = 99; if (i >= 0 && i <= n) { dc = c < h / 2 ? c - 4 : c - (h - 5); if (bh > 17 && (i === 0 || i === n) && Math.abs(c - (h >> 1)) < 4) dc = c - (h >> 1); }
          if (da >= 0 && da < 3 && dc >= 0 && dc < 3) t = da + dc === 0 ? 0.98 : da < 2 && dc < 2 ? (da + dc === 1 ? 0.72 : 0.4) : t - 0.3;
          v = N(x * 0.12, y * 0.045, seed + 5) * 0.62 + N(x * 0.45, y * 0.07, seed + 6) * 0.34 + (c < 7 ? 0.1 * (1 - c / 7) : 0) + (dc > 2 && dc < 9 && Math.abs(da - 0.5) < 1.6 ? 0.12 : 0) - (1 - verd * 0.62);
        }
        if (tone) t += tone(x, y); let col = v > 0.03 || (v > -0.02 && (x + y) & 1) ? pick(VERD, t * 0.92, x, y) : pick(pal, t, x, y);
        if (cool) col = two(col, t, x, y, cool(x, y), BRZ_CY); if (warm) col = two(col, t, x, y, warm(x, y), BRZ_WM); dot(g, x, y, col);
      }
    }
  };
  // 橫的青銅飾帶：上下兩條凸起的邊，中間一格一格的回紋（高 11 格）
  const FRET = ['11111110', '10000010', '10111010', '10101010', '10100010', '10111110', '10000000'];
  P.bronzeBand = (g, x0, x1, y, o = {}) => {
    const { seed = 1, tone, cool, warm, verd = 0.4 } = o, up = (i, j) => (j < 0 || j > 6 ? 1 : +FRET[j][((i % 8) + 8) % 8]);
    for (let j = 0; j < 11; j++) for (let x = x0; x < x1; x++) {
      const Y = y + j; let t; if (j === 0 || j === 9) t = 0.86; else if (j === 1 || j === 10) t = j === 1 ? 0.5 : 0.1; else { const k = j - 2, u = up(x, k); t = u ? 0.6 + (up(x - 1, k) && up(x, k - 1) ? 0 : 0.18) : 0.14 + (up(x - 1, k) || up(x, k - 1) ? -0.1 : 0.06); }
      t += (N(x * 0.09, Y * 0.3, seed) - 0.5) * 0.36 + (tone ? tone(x, Y) : 0); const v = N(x * 0.07, Y * 0.12, seed + 2) + (H(x, Y, seed) - 0.5) * 0.1 > 1 - verd * 0.62; let c = pick(v ? VERD : BRZ, t, x, Y);
      if (cool) c = two(c, t, x, Y, cool(x, Y), BRZ_CY); if (warm) c = two(c, t, x, Y, warm(x, Y), BRZ_WM); dot(g, x, Y, c);
    }
  };
  // 牆上嵌齒輪的圓槽：L [[x, y, 半徑]…] 連成一片，裡面是暗的，邊上一圈凸起的銅框
  P.gearWell = (g, L, o = {}) => {
    const { seed = 1, rim = 3, tone, cool, warm, y1 = 180 } = o; let a0 = 320, a1 = 0, b0 = 180, b1 = 0; for (const [x, y, r] of L) { a0 = Math.min(a0, x - r - 5); a1 = Math.max(a1, x + r + 6); b0 = Math.min(b0, y - r - 5); b1 = Math.max(b1, y + r + 6); }
    const sd = (x, y) => { let m = 99; for (const [a, b, r] of L) m = Math.min(m, Math.hypot(x - a, y - b) - r); return m; };
    for (let y = Math.max(0, b0); y < Math.min(y1, b1); y++) for (let x = Math.max(0, a0); x < Math.min(320, a1); x++) {
      const d = sd(x, y); if (d >= rim + 1.4) continue; const gx = sd(x + 1, y) - sd(x - 1, y), gy = sd(x, y + 1) - sd(x, y - 1), l = -(gx * 0.62 + gy * 0.78) / 2; let t;
      if (d >= rim) { if (l < 0) dot(g, x, y, pick(BRZ, 0.08, x, y)); continue; }                                    // 銅框落在牆上的影子
      if (d >= 0) t = 0.5 + (d > rim * 0.5 ? l : -l) * 0.4 + (N(x * 0.2, y * 0.2, seed) - 0.5) * 0.3;
      else { t = 0.13 + (N(x * 0.1, y * 0.1, seed + 1) - 0.5) * 0.14 + (d > -3 ? (l > 0 ? -0.12 : 0.16) : 0); }     // 槽裡：左上那一邊是影子，右下照到一點光
      if (tone) t += tone(x, y); let c = pick(d >= 0 && N(x * 0.14, y * 0.1, seed + 2) > 0.68 ? VERD : BRZ, t, x, y); if (cool) c = two(c, t, x, y, cool(x, y) * (d < 0 ? 0.6 : 1), BRZ_CY); if (warm) c = two(c, t, x, y, warm(x, y) * (d < 0 ? 0.6 : 1), BRZ_WM); dot(g, x, y, c);
    }
  };
  // 有厚度、有油光的齒輪（P.gear 的 o.fat）：先畫往右下退的側面，再畫正面。反光固定在左上和右下兩道，不跟著轉，看起來像抹了油
  P.fatGear = (g, cx, cy, rad, col, o = {}) => {
    const T = o.teeth || Math.max(8, Math.min(28, R0(rad * 0.72))), tl = o.toothLen || Math.max(2, R0(rad * 0.19)), sp = o.spokes != null ? o.spokes : rad >= 24 ? 6 : rad >= 14 ? 5 : 4, a0 = o.rot || 0, D = o.depth || cl(R0(rad * 0.12) + 1, 2, 5), solid = o.holes === 'solid' || (!o.holes && rad < 9), holes = o.holes === 'holes';
    const hc = P.hex(col), hk = cl((hc[0] + hc[1] + hc[2]) / 420, 0.4, 1), pal = [P.mix('#140c08', col, 0.2), P.mix('#150d09', col, 0.42), P.mix('#170e0a', col, 0.7), col, P.mix(col, '#ffdc90', 0.36 * hk), P.mix(col, '#fff4cc', 0.74 * hk)], TAU = Math.PI * 2, rimW = Math.max(2.4, rad * 0.24), ri = rad - rimW, hub = Math.max(2.6, rad * (rad >= 24 ? 0.25 : 0.32)), out = rad + tl, ta = TAU / T, sa = sp ? TAU / sp : 99, hw = Math.max(1.3, rad * 0.095), mid = rad >= 26 ? (ri + hub) * 0.53 : 0;
    // o.fresh：畫在全新的小圖上（會轉的齒輪，art-08 的 gears），像素一次寫進去，比一點一點塗快很多
    const im = o.fresh ? g.createImageData(g.canvas.width, g.canvas.height) : null, px = im && new Uint32Array(im.data.buffer), ink = {};
    const put = im ? (g, x, y, c) => { if (x < im.width && y < im.height) px[y * im.width + x] = ink[c] || (ink[c] = 0xff000000 | parseInt(c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3), 16)); } : dot;
    // 這一格是齒輪的哪裡：0 沒有、1 齒、2 輪緣、3 輻條、4 中間那一圈、5 軸心
    const part = (dx, dy) => {
      const d = Math.sqrt(dx * dx + dy * dy); if (d > out) return 0; const a = (((Math.atan2(dy, dx) - a0) % TAU) + TAU) % TAU;
      if (d > rad) { const p = Math.abs((a % ta) / ta - 0.5), f = (d - rad) / tl; return p <= 0.27 - f * 0.08 ? 1 : 0; }
      if (d >= ri) return 2; if (!sp && !solid) return 0; if (d <= hub) return 5; if (solid) return 3; if (mid && Math.abs(d - mid) <= 1.9) return 4;
      if (holes) { const hr = rad * 0.17, hd = (ri + hub) * 0.5; for (let i = 0; i < (sp || 6); i++) { const q = a0 + i / (sp || 6) * TAU; if (Math.hypot(dx - Math.cos(q) * hd, dy - Math.sin(q) * hd) < hr) return 0; } return 3; }
      const s = ((a + sa * 0.5) % sa) - sa * 0.5; return Math.abs(Math.sin(s)) * d <= hw * (1.25 - 0.35 * d / ri) ? 3 : 0;
    };
    const R1 = Math.ceil(out), box = (f) => { for (let y = Math.max(0, cy - R1); y <= Math.min(179, cy + R1 + D + 3); y++) for (let x = Math.max(0, cx - R1); x <= Math.min(319, cx + R1 + D + 3); x++) f(x, y, x - cx, y - cy); };
    const S2 = R1 + D + 6, M = new Int8Array((S2 * 2 + 1) ** 2).fill(-1), at = (dx, dy) => { const k = (dy + S2) * (S2 * 2 + 1) + dx + S2; return M[k] < 0 ? (M[k] = part(dx, dy)) : M[k]; };
    const FACE = o.shadow === false ? 0 : 1;
    if (FACE) { if (im) ink['#080504'] = 0x6b040508; else { g.save(); g.globalAlpha = 0.42; } box((x, y, dx, dy) => { const e = D + 2; if (at(dx - e, dy - e) && !at(dx, dy)) put(g, x, y, '#080504'); }); if (im) delete ink['#080504']; else g.restore(); }
    const ca = Math.cos(-a0), sn = Math.sin(-a0);
    box((x, y, dx, dy) => {
      const p = at(dx, dy), d = Math.sqrt(dx * dx + dy * dy) || 0.01, l = (-dx * 0.62 - dy * 0.78) / d;
      if (!p) { for (let k = 1; k <= D; k++) if (at(dx - k, dy - k)) { put(g, x, y, k === D ? pal[0] : pick(pal, 0.2 + (k === 1 ? 0.1 : 0) + (at(dx - k - 1, dy - k + 1) ? 0 : 0.12), x, y)); return; } return; }   // 側面
      const a = Math.atan2(dy, dx), shine = Math.pow(Math.abs(Math.cos(a + 2.24)), 7), u = dx * ca - dy * sn, v = dx * sn + dy * ca; let t;   // u, v 是跟著齒輪轉的座標，油垢和銅綠畫在上面
      if (p === 1) { const f = (d - rad) / tl, q = ((a - a0) % ta + ta) % ta / ta - 0.5; t = 0.46 + l * 0.2 + (f > 0.66 ? 0.12 + l * 0.2 : 0) + (at(dx - 1, dy) && at(dx, dy - 1) ? 0 : 0.24) - (at(dx + 1, dy) && at(dx, dy + 1) ? 0 : 0.16) + q * 0; }
      else if (p === 2) { const q = (d - ri) / rimW; t = q > 0.76 ? 0.52 + l * 0.42 : q < 0.2 ? 0.4 - l * 0.34 : 0.42 + shine * 0.44 + l * 0.08; if (rad >= 18 && Math.abs(q - 0.5) < 0.12) t -= 0.24; }
      else if (p === 4) { const q = d - mid; t = 0.44 + (q > 0.6 ? l : q < -0.6 ? -l : 0) * 0.36 + shine * 0.26; }
      else if (p === 3) { if (solid || holes) t = 0.36 + shine * 0.3 + l * 0.06; else { const s = (((a - a0) % sa + sa * 1.5) % sa) - sa * 0.5, th = a - s, n = s > 0 ? [-Math.sin(th), Math.cos(th)] : [Math.sin(th), -Math.cos(th)], e = Math.min(1, Math.abs(Math.sin(s)) * d / hw); t = 0.46 + (-n[0] * 0.62 - n[1] * 0.78) * 0.4 * e; } if (d < hub + 2) t -= 0.16; }
      else { const q = d / hub; t = 0.42 + l * 0.46 * q + (q < 0.5 ? 0.16 : 0); if (q > 0.52 && q < 0.68) t = 0.16; if (o.core && q < 0.52) { put(g, x, y, q < 0.24 ? '#f0ffff' : l > 0.2 ? '#b4fbff' : o.core); return; } if (q < 0.2) t = 0.06; }
      if (!o.calm) { const grime = N(u * 0.16 + 40, v * 0.16 + 40, 7); if (grime > 0.6) t -= (grime - 0.6) * 0.9; t += (N(u * 0.5 + 40, v * 0.5 + 40, 8) - 0.5) * 0.14; }
      put(g, x, y, pick(o.verdigris && (p === 3 || p === 2 && d < ri + 2.4 || p === 1) && N(u * 0.19 + 70, v * 0.19 + 70, 9) > 0.6 ? VERD : pal, cl(t, 0, 0.99), x, y));
    });
    if (rad >= 12) { const n = Math.max(6, Math.min(16, R0(rad * 0.42))), rr2 = ri + rimW * 0.5; for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) / n * TAU, X = R0(cx + Math.cos(a) * rr2), Y = R0(cy + Math.sin(a) * rr2); put(g, X + 1, Y + 1, pal[0]); put(g, X, Y, pal[5]); } }
    if (im) g.putImageData(im, 0, 0);
  };
  // 平躺在地上的齒輪：壓扁成橢圓，往下露出一點厚度；r 半徑、rot 轉多少、half 只剩幾成（斷掉的）
  P.flatGear = (g, x, y, r, col, o = {}) => {
    const { teeth = Math.max(8, R0(r * 1.1)), spokes = 4, rot = 0, sq = 0.44, depth = Math.max(1, R0(r * 0.16)), half = 1, seed = 1, inlaid } = o, TAU = Math.PI * 2, pal = [P.mix('#140c08', col, 0.2), P.mix('#150d09', col, 0.45), P.mix('#170e0a', col, 0.72), col, P.mix(col, '#ffdc90', 0.36), P.mix(col, '#fff4cc', 0.74)], ta = TAU / teeth, sa = TAU / spokes;
    const at = (dx, dy) => { const v = dy / sq, d = Math.hypot(dx, v), a = (((Math.atan2(v, dx) - rot) % TAU) + TAU) % TAU; if (half < 1 && a > TAU * (half + (H(Math.floor(d), 3, seed) - 0.5) * 0.06)) return 0; if (d > r * 1.2) return 0; if (d > r) return Math.abs((a % ta) / ta - 0.5) < 0.26 ? 1 : 0; if (d > r * 0.68) return 2; if (d < r * 0.3) return d < r * 0.12 ? 0 : 4; const s = ((a + sa * 0.5) % sa) - sa * 0.5; return Math.abs(Math.sin(s)) * d < Math.max(1.1, r * 0.13) ? 3 : 0; };
    const n = Math.ceil(r * 1.25), m = Math.ceil(n * sq) + depth + 2; if (!inlaid) P.shadow(g, x + 2, y + depth + 1, r * 1.3, r * 1.3 * sq, 0.55);
    for (let j = -m; j <= m; j++) for (let i = -n; i <= n; i++) { const X = R0(x + i), Y = R0(y + j), p = at(i, j); if (X < 0 || X > 319 || Y < 0 || Y > 179) continue; if (inlaid) { const v = j / sq, d = Math.hypot(i, v); if (!p) { if (at(i - 1, j) || at(i, j - 1) || at(i + 1, j) || at(i, j + 1)) dot(g, X, Y, '#140e0b'); continue; } const lit = at(i - 1, j) && at(i, j - 1) ? 0 : 0.26; dot(g, X, Y, pick(N(X * 0.08, Y * 0.2, seed + 3) > 0.66 ? VERD : pal, cl((Math.abs(d / r - 0.84) < 0.035 || Math.abs(d / r - 0.2) < 0.03 ? 0.1 : 0.5) + lit + (N(X * 0.12, Y * 0.3, seed) - 0.5) * 0.3, 0, 0.99), X, Y)); continue; } if (!p) { for (let k = 1; k <= depth; k++) if (at(i, j - k)) { dot(g, X, Y, pick(pal, k === depth ? 0.05 : 0.24, X, Y)); break; } continue; } let t = 0.52 - (i / r) * 0.16 - (j / sq / r) * 0.12 + (N(i * 0.5 + 30, j * 0.9 + 30, seed) - 0.5) * 0.4 + (at(i - 1, j) && at(i, j - 1) ? 0 : 0.2) - (at(i, j + 1) ? 0 : 0.06); if (p === 3) t -= 0.12; dot(g, X, Y, pick(N(i * 0.3 + 50, j * 0.6 + 50, seed + 1) > 0.66 ? VERD : pal, cl(t, 0, 0.99), X, Y)); }
  };
  // 圓柱面的明暗：v 0～1 從受光的那一邊到背光的那一邊，亮光只有細細一道
  const tube = (v) => 0.1 + 0.42 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.3) / 0.76, 2))) + 0.32 * Math.exp(-Math.pow((v - 0.26) / 0.1, 2)) - Math.max(0, v - 0.55) * 0.5;
  // 圓的銅管：上面一道亮光、下面暗，隔一段一個凸起的接頭（四顆螺栓）；valve 是紅色的手輪在哪裡
  P.brassPipe = (g, x0, y0, x1, y1, w, o = {}) => {
    const { seed = 1, step = 40, off = 14, valve, pal = BRZ, verd = 0.3, cool, warm, tone } = o, hor = Math.abs(x1 - x0) >= Math.abs(y1 - y0), a0 = hor ? Math.min(x0, x1) : Math.min(y0, y1), a1 = hor ? Math.max(x0, x1) : Math.max(y0, y1), c0 = (hor ? y0 : x0) - (w >> 1);
    const put = (a, b, t, pl) => { const x = hor ? a : c0 + b, y = hor ? c0 + b : a; if (x < 0 || x > 319 || y < 0) return; if (tone) t += tone(x, y); let c = pick(pl, cl(pl === VERD ? t * 0.8 : t, 0, 0.99), x, y); if (cool) c = two(c, t, x, y, cool(x, y), BRZ_CY); if (warm) c = two(c, t, x, y, warm(x, y), BRZ_WM); dot(g, x, y, c); };
    g.save(); g.globalAlpha = 0.45; for (let a = a0; a < a1; a++) for (let b = 0; b < 3; b++) { const x = hor ? a : c0 + w + b, y = hor ? c0 + w + b : a; if (b < 2 || (a & 1)) dot(g, x, y, '#080504'); } g.restore();
    for (let a = a0; a < a1; a++) {
      const j = (((a - a0 - off) % step) + step) % step, fl = j < 5, e = fl ? 1 : 0, W = w + e * 2;
      for (let b = 0; b < W; b++) { const v = (b + 0.5) / W; let t = tube(v) + (N(a * 0.12, b * 0.6, seed) - 0.5) * 0.3; if (fl) { if (j === 0) t += 0.2; if (j === 4) t -= 0.26; if (j === 2 && (b === 1 || b === W - 2)) t = 0.95; } else if (j === 5 || j === step - 1) t -= 0.22;
        put(a, b - e, t, N(a * 0.09, b * 0.3, seed + 3) + (j < 9 ? 0.08 : 0) > 1 - verd * 0.6 ? VERD : pal); }
    }
    if (valve != null) { const X = hor ? valve : x0, Y = hor ? c0 - 4 : valve; rr(g, X - 1, Y + 1, 3, 4, BRZ[2]); rr(g, X - 1, Y + 1, 1, 4, BRZ[4]); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j), sp = Math.abs(i) < 1 || Math.abs(j) < 1; if (d > 5.3 || (d < 3.4 && !sp)) continue; dot(g, X + i, Y + j, d < 1.5 ? BRZ[5] : pick(['#2c0c0a', '#5c1a14', '#983024', '#cc5038', '#f09070'], cl(0.55 - (i + j) * 0.09, 0, 0.99), X + i, Y + j)); } }
  };
  // 會下陷的石板地：照透視一塊一塊鋪開；sunk(列, 欄) 給陷下去多深（0 沒有），看得到旁邊那塊石板的側面，縫裡透出光
  //   列從最近的 0 往裡數，欄 0 在正中間偏右；hz 視平線、tw 一塊多寬、th 一塊多深、inlay(列, 欄) 1 嵌銅圈 2 嵌齒輪紋、rail(列) 這一列後緣嵌一條銅軌
  P.sinkFloor = (g, y0, o = {}) => {
    const { y1 = 180, hz = 56, vx = 160, tw = 46, th = 0.15, seed = 5, pal = YST, sunk = () => 0, inlay = () => 0, rail = () => 0, glow = ['#1c6a74', '#48d4e0', '#d8ffff'], tone, cool, warm, wet = 0, moss = 0, inside, z0 = 0.97 } = o, C = 180 - hz;
    const jit = (r, b) => (H(b, r, seed) - 0.5) * tw * 0.22 + (r & 1 ? tw * 0.5 : 0);
    const find = (z, wx) => { const r = Math.floor((z - z0) / th); let b = Math.floor((wx - (r & 1 ? tw * 0.5 : 0)) / tw); if (wx < b * tw + jit(r, b)) b--; else if (wx >= (b + 1) * tw + jit(r, b + 1)) b++; return [r, b, b * tw + jit(r, b), (b + 1) * tw + jit(r, b + 1)]; };
    const top = (x, y, z, wx, r, b, xa, xb, low) => {   // 石板的上面
      const k = 1 / z, el = (wx - xa) * k, er = (xb - wx) * k, en = (z - z0 - r * th) * C * k * k, ef = ((r + 1) * th + z0 - z) * C * k * k, e = Math.min(el, er, ef, en), u = (wx - (xa + xb) / 2) / (xb - xa) * 2, v = ((z - z0) / th - r) * 2 - 1;
      let t = 0.5 + (H(b, r, seed + 2) - 0.5) * 0.2 + (N(wx * 0.07, z * 7, seed + 3) - 0.5) * 0.42 + (N(wx * 0.3, z * 28, seed + 4) - 0.5) * 0.2 + (H(x, y, seed + 5) - 0.5) * 0.06, bz = null;
      const wear = N(wx * 0.16, z * 13, seed + 6) * 1.1; if (e < 0.8) t = low ? -1 : 0.04; else if (el < 1.6 + wear || ef < 1.3) t += 0.16; else if (er < 1.8 || en < 1.6) t -= 0.2;
      const cr = Math.abs(N(wx * 0.055 + b * 3, z * 5, seed + 7) - 0.5); if (H(b, r, seed + 8) > 0.55 && cr < 0.012 && e > 1) t -= 0.3;   // 裂痕
      const il = inlay(r, b); if (il === 3 && e > 1) { const q = Math.min(el, er, ef, en), s = ((wx - xa) / 5.2) % 1; bz = q < 3 ? 0.7 - q * 0.12 : s < 0.42 ? 0.66 - s * 0.6 : -1; } else if (il && e > 1) { const q = Math.hypot(u * 1.02, v), a = Math.atan2(v, u); if (Math.abs(q - 0.7) < 0.075 || (il === 2 && q > 0.36 && q < 0.5) || (il === 2 && q >= 0.5 && q < 0.6 && Math.cos(a * 10) > 0)) { bz = 0.62 - (u + v) * 0.12 + (N(wx * 0.2, z * 20, seed) - 0.5) * 0.4; } else if (Math.abs(q - 0.82) < 0.04) t -= 0.2; }
      if (rail(r) && ef < 2.6 && !low) bz = ef < 1 ? 0.2 : ef < 1.8 ? 0.6 : 0.88;
      return [t, bz, e];
    };
    for (let y = y0; y < y1; y++) {
      const z = C / (y + 0.5 - hz);
      for (let x = 0; x < 320; x++) {
        if (inside && !inside(x, y)) continue; const wx = (x + 0.5 - vx) * z, [r, b, xa, xb] = find(z, wx), D = sunk(r, b); let t, bz = null, lt = 0, col;
        if (D) {
          const m = 1 + D / C, z2 = z * m, w2 = wx * m, far = (r + 1) * th + z0;
          if (z2 < far && w2 >= xa && w2 < xb) { const q = top(x, y, z2, w2, r, b, xa, xb, 1); t = q[0]; bz = q[1]; const e = q[2]; if (t < 0) { lt = 3; t = 0.6; } else { t -= 0.13; lt = Math.max(0, 1 - e / 6.5) * 0.8; } }
          else { const f1 = (far / z - 1) * C / D, f2 = w2 < xa ? (xa / wx - 1) * C / D : w2 >= xb ? (xb / wx - 1) * C / D : 9, f = Math.min(f1, f2); t = (f1 < f2 ? 0.44 : wx < 0 ? 0.52 : 0.26) + (N(x * 0.3, y * 0.5, seed + 9) - 0.5) * 0.26 - f * 0.12; if (f < 0.16) t += 0.22; lt = Math.pow(cl(f, 0, 1), 1.6) * 1.1; }
        } else { const q = top(x, y, z, wx, r, b, xa, xb, 0); t = q[0]; bz = q[1]; }
        if (bz === -1) { dot(g, x, y, pick(['#0c2230', '#143c50', '#1f5a72', '#3c8aa4', '#8cd4e4'], N(x * 0.09, y * 0.3, seed + 15) * 0.9, x, y)); continue; }   // 格柵底下的水
        if (tone) t += tone(x, y);
        if (lt >= 3) { dot(g, x, y, H(x >> 1, y, seed) > 0.3 ? glow[2] : glow[1]); continue; }
        col = bz != null ? pick(N(x * 0.1, y * 0.2, seed + 1) > 0.66 ? VERD : BRZ, cl(bz + (tone ? tone(x, y) : 0), 0, 0.99), x, y) : pick(pal, cl(t, 0, 0.99), x, y);
        if (moss && bz == null) { const m = N(x * 0.06, y * 0.2, seed + 16) * 0.7 + N(x * 0.3, y * 0.5, seed + 17) * 0.3 + (t < 0.1 ? 0.16 : 0); if (m > 1 - moss * 0.6 && H(x, y, seed + 18) > 0.2) col = pick(MOSS6, cl(t * 0.9 + 0.06, 0, 0.99), x, y); }
        if (wet && bz == null) { const w = N(x * 0.03, y * 0.14, seed + 12) * 0.7 + N(x * 0.11, y * 0.4, seed + 13) * 0.3; if (w > 1 - wet) col = mixq(col, w > 1.06 - wet && H(x >> 2, y, seed) > 0.72 ? '#9cd8dc' : '#1c3a40', 0.5); }
        if (cool) col = two(col, bz != null ? bz : t, x, y, cool(x, y), bz != null ? BRZ_CY : YST_CY); if (warm) col = two(col, bz != null ? bz : t, x, y, warm(x, y), bz != null ? BRZ_WM : YST_WM);
        if (lt > 0) { const q = Math.floor(lt * 4 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 4; if (q > 0) col = mixq(col, q > 0.8 ? glow[1] : glow[0], Math.min(0.85, q * 0.8)); }
        dot(g, x, y, col);
      }
    }
  };
  // 銅人俑：偃師造的青銅武士，關節是一顆一顆的圓軸，胸口嵌一顆靈核。h 整尊多高（連石座），halberd 拿長戟、不然按著劍；flip -1 面向另一邊
  const lame = (u, v) => { const q = v / 3.2, j = Math.floor(q), a = ((u / 2.6 + (j & 1) * 0.5) % 1 + 1) % 1; return q - j < 0.2 ? -0.24 : a < 0.16 ? -0.16 : q - j < 0.42 ? 0.1 : 0; };
  const BMAN = [
    ['c', -5, -20, 3.1, -5.2, -10, 3.6, 4], ['c', 5, -20, 3.1, 5.2, -10, 3.6, 4], ['e', -5.4, -10, 4.6, 3, 7, 4], ['e', 5.4, -10, 4.6, 3, 7, 4], ['e', -5, -20, 3.4, 3.2, 8, 3], ['e', 5, -20, 3.4, 3.2, 8, 3],
    ['p', [[-8.6, -34], [8.6, -34], [11.8, -20.4], [-11.8, -20.4]], 5, 8, 0.6, { tex: lame }], ['b', -2.6, -33, 2.6, -17, 13.4, 1.2, { add: 0.06 }],
    ['p', [[-9.6, -50], [9.6, -50], [8.2, -33], [-8.2, -33]], 4, 9, 0.9], ['p', [[-8.6, -49], [-1.4, -48], [-1.4, -39.6], [-7.6, -39]], 10.4, 2.2, 1], ['p', [[8.6, -49], [1.4, -48], [1.4, -39.6], [7.6, -39]], 10.4, 2.2, 1], ['e', 0, -43, 3.8, 3.8, 12.4, 2.4], ['p', [[-9, -36], [9, -36], [9.4, -32.4], [-9.4, -32.4]], 11.4, 1.8, 1], ['e', 0, -34, 2.8, 2.4, 12.6, 2.4],
    ['e', -12, -47, 5.4, 5.2, 7, 6.4], ['e', 12, -47, 5.4, 5.2, 7, 6.4], ['p', [[-17, -46], [-8, -47], [-8.6, -41], [-16.4, -40]], 11, 1.8, 1], ['p', [[17, -46], [8, -47], [8.6, -41], [16.4, -40]], 11, 1.8, 1],
    ['p', [[-6, -51], [6, -51], [4.6, -46.8], [-4.6, -46.8]], 11, 2, 1], ['p', [[-5.4, -60], [5.4, -60], [5.8, -54], [3.6, -49], [-3.6, -49], [-5.8, -54]], 11, 5, 0.7, { add: 0.06 }], ['p', [[-9.4, -60], [-5.6, -60], [-5.2, -53], [-7.4, -48.6], [-10.6, -50.4]], 11.4, 2.4, 1], ['p', [[9.4, -60], [5.6, -60], [5.2, -53], [7.4, -48.6], [10.6, -50.4]], 11.4, 2.4, 1],
    ['p', [[-8, -59.4], [-7.4, -64], [-3.8, -68], [3.8, -68], [7.4, -64], [8, -59.4]], 11, 7, 0.8], ['b', -9, -61.4, 9, -59, 17.4, 1], ['e', 0, -63, 2.6, 2.6, 16.6, 3], ['c', 0, -68, 1.6, 0, -73, 0.7, 12], ['p', [[-9, -62], [-14, -68], [-11, -60]], 9, 1.4, 1], ['p', [[9, -62], [14, -68], [11, -60]], 9, 1.4, 1],
    ['b', -13.6, -8, 13.6, -5.6, 13, 1], ['b', -12.4, -5.6, 12.4, -2, 10, 0.6], ['b', -15, -2.6, 15, 0, 14, 1]];
  const BM_L = [[[-4.6, -56], [-2, -55.4], 0.5], [[2, -55.4], [4.6, -56], 0.5], [[0, -55], [0, -52.6], 0.3], [[-2.4, -51], [2.4, -51], 0.4], [[-7, -46], [-3, -44.6], 0.24], [[7, -46], [3, -44.6], 0.24], [[-9, -4.4], [-5, -3], [-1, -4.4], [3, -3], [7, -4.4], [10, -3], 0.2], [[-1, -29], [1, -29], 0.3], [[-1, -25], [1, -25], 0.3]];
  const BM_H = [['c', -13, -44, 3, -14.8, -37, 2.7, 7], ['e', -14.8, -36.6, 3.2, 3.2, 9, 3], ['c', -14.6, -36, 2.7, -12, -29.6, 2.4, 9], ['e', -12, -28.6, 2.6, 2.6, 11, 2.4], ['c', 13, -44, 3, 15.6, -38, 2.7, 7], ['e', 15.8, -37.6, 3.2, 3.2, 9, 3], ['c', 15.8, -38, 2.7, 17.4, -45, 2.4, 11], ['e', 17.6, -46, 2.8, 2.8, 13, 2.4], ['c', 18.4, -78, 0.9, 18.4, -2, 0.9, 12.6], ['p', [[16.8, -77], [18.4, -88], [20, -77]], 13, 1, 1, { add: 0.24 }], ['p', [[19.4, -79], [25, -83], [26, -75], [24.6, -68], [19.4, -72]], 13, 1.2, 1, { add: 0.2 }], ['p', [[14, -79], [17.4, -76.4], [17.4, -73.6], [15, -73]], 12.6, 1, 1, { add: 0.14 }], ['e', 18.4, -66.6, 2, 1.6, 13.4, 1.4, { add: 0.1 }]];
  const BM_S = [['c', -13, -44, 3, -14.4, -37, 2.7, 7], ['e', -14.4, -36.6, 3.2, 3.2, 9, 3], ['c', -14.2, -36, 2.7, -4, -30, 2.5, 13], ['c', 13, -44, 3, 14.4, -37, 2.7, 7], ['e', 14.4, -36.6, 3.2, 3.2, 9, 3], ['c', 14.2, -36, 2.7, 4, -30, 2.5, 13], ['e', 0, -30.4, 4.2, 3, 16, 3], ['b', -1.8, -28, 1.8, -9, 17, 1, { add: 0.18 }], ['p', [[-5.4, -28.6], [0, -30], [5.4, -28.6], [4.6, -26], [-4.6, -26]], 17, 1.2, 1, { add: 0.1 }]];
  // 同一尊雕像一次畫好好幾種底色：of(x, y) 說這一格用哪一組顏色（銅、銅綠、映到火光的銅）；接在 P.sculpt 的零件後面用
  const mixPal = (of, o) => { const d = of(0, 0).slice(); let cur = null; return [d, { ...o, only: (x, y) => { const p = of(x, y); if (p !== cur) { cur = p; for (let i = 0; i < p.length; i++) d[i] = p[i]; } return true; } }]; };
  P.bronzeMan = (g, x, y, h, o = {}) => {
    const { halberd, seed = 1, flip = 1, verd = 0.4, dim, cool, warm, glow = 1, core = '#58ecf8' } = o, s = h / 73, parts = [...BMAN, ...(halberd ? BM_H : BM_S)], A = { lines: BM_L, seed, flip, dim, shade: 0.04 };
    P.shadow(g, x + 2, y, 17 * s, 3 * s, 0.6);
    const dm = (pal) => (dim ? pal.map((c) => P.mix(c, dim[0], dim[1])) : pal), [C0, C1, C2, C3] = [BRZ, VERD, BRZ_CY, BRZ_WM].map(dm), k4 = (a, b) => (BAY[(b & 3) * 4 + (a & 3)] + 0.5) / 16;
    P.sculpt(g, x, y, s, parts, ...mixPal((a, b) => (warm && k4(a, b) < warm(a, b) ? C3 : cool && k4(a, b) < cool(a, b) ? C2 : verd && N((a - x) / s * 0.13 + 30, (b - y) / s * 0.075 + 60, seed + 3) * 0.7 + N((a - x) / s * 0.5 + 30, (b - y) / s * 0.2 + 60, seed + 4) * 0.3 > 1 - verd * 0.95 ? C1 : C0), { ...A, dim: null }));
    if (glow) { const X = R0(x), Y = R0(y - 43 * s), n = Math.max(1, R0(1.6 * s)); P.ditherGlow(g, X, Y, R0(8 * s), core, 0.36); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (Math.hypot(i, j) <= n + 0.3) dot(g, X + i, Y + j, Math.hypot(i, j) < n * 0.6 ? '#f0ffff' : core); for (const e of [-1, 1]) rr(g, x + e * 3 * s - (e < 0 ? 1 : 0), y - 55.4 * s, Math.max(1, R0(1.8 * s)), 1, core); }
  };
  // 拱龕：cx 中間、ys 拱心的高度、w 裡面半寬、y1 底；外面一圈一塊一塊的銅拱券，裡面是牆後面暗暗的機關
  P.mechNiche = (g, cx, ys, w, y1, o = {}) => {
    const { seed = 1, rim = 7, cool, n = 11, stone, moss = 0 } = o, A = stone ? YST : BRZ, ACY = stone ? YST_CY : BRZ_CY, sd = (x, y) => (y >= ys ? Math.abs(x + 0.5 - cx) : Math.hypot(x + 0.5 - cx, y + 0.5 - ys)) - w;
    for (let y = Math.max(0, ys - w - rim - 1); y < y1; y++) for (let x = Math.max(0, Math.floor(cx - w - rim - 2)); x < Math.min(320, cx + w + rim + 3); x++) {
      const d = sd(x, y), left = x + 0.5 < cx; if (d >= rim + (left ? 0 : 1.6)) continue; let t, pal = A;
      if (d >= rim) { dot(g, x, y, A[0]); continue; }
      if (d >= 0) {   // 拱券：上半圈照角度切、下面照高度切，每一塊有自己的深淺和斜角
        const s = y < ys ? (Math.atan2(y + 0.5 - ys, x + 0.5 - cx) + Math.PI) / Math.PI * n : (left ? -1 : n + 1) - Math.floor((y - ys) / 11) * (left ? 1 : -1) - ((y - ys) % 11) / 11 * (left ? 1 : -1), k = Math.floor(s), f = s - k, e = Math.min(f, 1 - f) * (y < ys ? (w + d) * Math.PI / n : 11);
        t = 0.5 + (H(k, 3, seed) - 0.5) * 0.22 + (N(x * 0.2, y * 0.2, seed) - 0.5) * 0.36; const out = y < ys ? (-(x - cx) * 0.6 - (y - ys) * 0.8) / (w + d) : left ? 0.6 : -0.6; if (e < 0.8) t = 0.1; else if (d < 1.2) t -= out * 0.4; else if (d > rim - 1.4) t += out * 0.42; else if (!stone && Math.abs(d - rim * 0.5) < 0.7 && e > 2 && e < 3.2) t = 0.94;
        if (stone ? N(x * 0.12, y * 0.12, seed + 2) > 1 - moss * 0.6 : N(x * 0.1, y * 0.07, seed + 2) > 0.62) pal = stone ? MOSS6 : VERD;
      } else {        // 裡面：左上是影子，右邊的側壁照到一點，後面的銅板隱約看得到
        const side = !left && d > -4 && y >= ys - 4; t = side ? 0.3 + (N(x * 0.3, y * 0.12, seed) - 0.5) * 0.3 : 0.14 + ((Math.floor(y / 13) * 7 + x) % 17 === 0 || y % 13 === 0 ? -0.1 : 0) + (N(x * 0.12, y * 0.12, seed + 1) - 0.5) * 0.16 - (left && d > -6 ? 0.1 : 0) - (y < ys ? 0.05 : 0); if (side && d < -3) t = 0.02; }
      if (d < 0 && y > y1 - 22) { const q = (y - y1 + 22) / 22; if (H(x, y, seed) < q * 0.28) t += 0.12; }
      let c = pick(pal, cl(t, 0, 0.99), x, y); if (cool && d >= 0) c = two(c, t, x, y, cool(x, y), ACY); dot(g, x, y, c);
    }
  };
  // 牆上的靈燈：銅托架、六角燈罩、裡面一顆青色的光
  P.mechLamp = (g, x, y, o = {}) => {
    const { c = '#34d0e4', hi = '#e8ffff', glow = '#48e8f8', r = 26 } = o; P.ditherGlow(g, x, y, r, glow, 0.36);
    P.rows(g, x - 5, y - 15, ['....abb....', '...abbbc...', '....dbd....', '.....b.....', '..aabbbcc..', '.abbbbbbbc.', 'ddddddddddd', '..aGGGGGc..', '.aGGWWWGGc.', '.bGWWWWWGc.', '.bGWWWWWGd.', '.bGGWWWGGd.', '..bGGGGGd..', '.dbbbbbbcd.', '..dbbbbcd..', '....dbd....', '.....d.....'], { a: BRZ[5], b: BRZ[4], c: BRZ[3], d: BRZ[1], G: c, W: hi });
  };
  // 銅柱：圓的，一段一段箍著回紋的銅環
  P.mechPost = (g, x, y0, y1, w, o = {}) => {
    const { seed = 1, ring = 34, tone, warm, cool, verd = 0.5, base = 6, eyes } = o;
    for (let y = y0; y < y1; y++) {
      const b = y >= y1 - base, j = (y - y0 + 12) % ring, rg = !b && j < 9, e = b ? 2 + (y > y1 - 3 ? 1 : 0) : rg ? 1 : 0, W = w + e * 2;
      for (let i = 0; i < W; i++) { const X = x - e + i; if (X < 0 || X > 319) continue; const u = (i + 0.5) / W, v = u; let t = tube(v) + (N(X * 0.25, y * 0.16, seed) - 0.5) * 0.3;
        if (rg) { const k = j - 1; t += j === 0 ? 0.2 : j === 8 ? -0.34 : k >= 0 && k < 7 ? (+FRET[k][(i + 2) % 8] ? 0.1 : -0.3) : 0; } else if (j === 9 || j === 10) t -= 0.26; else if (Math.abs(((i + 1) % 5) - 2) > 1.4) t -= 0.12; if (b && (y === y1 - base || y === y1 - 3)) t += 0.24; if (y === y1 - 1) t -= 0.3; if (tone) t += tone(X, y);
        const gr = N(X * 0.16, y * 0.06, seed + 3) > 1 - verd * 0.6; let c = pick(gr ? VERD : BRZ, cl(gr ? t * 0.8 : t, 0, 0.99), X, y); if (cool) c = two(c, t, X, y, cool(X, y), BRZ_CY); if (warm) c = two(c, t, X, y, warm(X, y), BRZ_WM); if (eyes && rg && j === 4 && Math.abs(u - 0.5) < 0.24) c = Math.abs(u - 0.5) < 0.1 ? '#e4ffff' : eyes; dot(g, X, y, c); }
    }
  };
  // 掛在鐵鍊底下的銅錘
  P.plumb = (g, x, y) => P.rows(g, x - 4, y, ['...aba...', '...d.d...', '..abbbc..', '.abbbbbc.', '.dddddcd.', '.abbbbcd.', '.abbbccd.', '..abbcd..', '..abbcd..', '...acd...', '....d....'], { a: BRZ[5], b: BRZ[3], c: BRZ[2], d: BRZ[0] });
  // 站在會轉的齒輪前面的東西：畫在另一張透明的圖上再貼回來，art-08 轉完齒輪以後照這一張的形狀再蓋一次
  P.gearFront = (g, id, paint) => { const c = PX.canvas(320, 180); paint(c.getContext('2d')); (Explore.gearFront = Explore.gearFront || {})[id] = c; g.drawImage(c, 0, 0); };
  // 地宮的石牆：大塊鑿平的條石，邊角磨圓、有鑿痕和水漬；bw、bh 一塊多大，moss 青苔多少，damp(x, y) 濕的地方更暗、有一點反光
  P.hewnWall = (g, x0, y0, x1, y1, o = {}) => {
    const { bw = 34, bh = 17, seed = 1, pal = YST, moss = 0, damp, tone, warm, cool, inside, cy = YST_CY } = o, cut = (r, b) => R0(b * bw + (r & 1) * bw * 0.5 + (H(b, r, seed) - 0.5) * bw * 0.44);
    for (let y = y0; y < y1; y++) {
      const r = Math.floor((y - y0) / bh), c = (y - y0) - r * bh, h = Math.min(bh, y1 - y0 - r * bh); let b = Math.floor((x0 - bw) / bw), xa = cut(r, b), xb = cut(r, b + 1), old = 1e9, own = 0, split = false;
      for (let x = x0; x < x1; x++) {
        while (x >= xb) { b++; xa = xb; xb = cut(r, b + 1); } if (inside && !inside(x, y)) continue; if (b !== old) { old = b; own = (H(b, r, seed + 1) - 0.5) * 0.24; split = H(b, r, seed + 7) > 0.6; }   // 這一塊石頭的亂數只算一次
        const a = x - xa, w = xb - xa, e = Math.min(a, w - 1 - a, c, h - 1 - c), nk = N(x * 0.3, y * 0.3, seed + 4), cor = Math.min(a, w - 1 - a) + Math.min(c, h - 1 - c); let t = 0.46 + own + (N(x * 0.08, y * 0.1, seed + 2) - 0.5) * 0.44 + (nk - 0.5) * 0.22;
        if (a === 0 || c === 0 || (cor < 3 && nk > 0.56)) t = 0.03; else if (a === 1 || c === 1) t += 0.22; else if (a === w - 1 || c === h - 1) t -= 0.24; else { if (N(x * 0.5 + y * 0.4, y * 0.14 - x * 0.1, seed + 5) > 0.74) t -= 0.13; if (split && Math.abs(N(x * 0.06, y * 0.09, seed + 6) - 0.5) < 0.014) t -= 0.3; }
        const st = N(x * 0.22, y * 0.02, seed + 8); if (st > 0.62) t -= (st - 0.62) * 0.8; if (tone) t += tone(x, y); const dp = damp ? damp(x, y) : 0; if (dp > 0) t -= dp * 0.14;
        let col = pick(pal, cl(t, 0, 0.99), x, y); if (dp > 0.3 && H(x >> 1, y, seed + 9) > 0.997 - dp * 0.012 && e > 1) col = '#6c9894';
        if (moss) { const m = N(x * 0.09, y * 0.12, seed + 10) * 0.7 + N(x * 0.35, y * 0.4, seed + 11) * 0.3 + (e < 2 ? 0.08 : 0) + (dp > 0 ? dp * 0.12 : 0); if (m > 1 - moss * 0.6 && (H(x, y, seed + 12) > 0.18)) col = pick(MOSS6, cl(t, 0, 0.99), x, y); }
        if (cool) col = two(col, t, x, y, cool(x, y), cy); if (warm) col = two(col, t, x, y, warm(x, y), YST_WM); dot(g, x, y, col);
      }
    }
  };
  // 三隻腳的銅火盆：(x, y) 是腳底中間，火在 y - 18；o.s 放大
  P.mechBrazier = (g, x, y, o = {}) => {
    const { seed = 1, warm = () => 0.35 } = o; P.shadow(g, x + 1, y, 12, 3, 0.6); P.ditherGlow(g, x, y - 18, 30, '#ff9a40', 0.3);
    P.sculpt(g, x, y, 1, [['c', -7, -9, 1.7, -8.6, -1, 1.4, 4], ['c', 7, -9, 1.7, 8.6, -1, 1.4, 4], ['c', 0, -8, 1.8, 0, -0.6, 1.5, 7], ['p', [[-10, -13], [10, -13], [8, -8], [4, -5.6], [-4, -5.6], [-8, -8]], 5, 6, 0.8, { tex: (u, v) => (v < -9 && v > -12 ? (Math.floor(u / 1.6 + 40) & 1 ? 0.12 : -0.2) : 0) }], ['b', -11.4, -15, 11.4, -12.6, 12, 1], ['e', -11, -11, 2, 2.4, 9, 1.4], ['e', 11, -11, 2, 2.4, 9, 1.4]], BRZ, { seed, warm: null });
    for (let i = -9; i <= 9; i++) { dot(g, x + i, y - 15, H(i, 1, seed) > 0.4 ? '#ffb648' : '#c8581c'); if (Math.abs(i) < 8) dot(g, x + i, y - 16, H(i, 2, seed) > 0.5 ? '#ffe08a' : '#ee7a24'); }
    P.fire(g, x, y - 15, 13, 16); void warm;
  };
  // 架在牆上的石渠：y 是渠口的高度。從斜上方看下去，遠的那條石沿、流動的水、近的石沿、刻水紋的渠身，底下一個一個石托；右端接一個銅嘴
  P.aqueduct = (g, x0, x1, y, o = {}) => {
    const { seed = 1, cool } = o, WA = ['#123c54', '#1d5a78', '#2f82a4', '#5cb0cc', '#a4e2f2', '#eefcff'];
    P.hewnWall(g, x0, y + 9, x1 - 8, y + 20, { seed, bw: 30, bh: 11, moss: 0.4, cool, tone: (x, Y) => 0.12 - Math.max(0, Y - y - 15) * 0.05 });
    for (let x = x0; x < x1 - 8; x++) {
      const w = Math.sin(x * 0.42) * 1.6; for (const k of [0, 3]) { const Y = R0(y + 13 + k + w * 0.5); dot(g, x, Y, YST[1]); dot(g, x, Y + 1, YST[4]); }   // 渠身刻的水紋
      for (let j = 0; j < 3; j++) dot(g, x, y + j, pick(YST, 0.72 - j * 0.24 + (N(x * 0.2, j, seed) - 0.5) * 0.4 - ((x + 7) % 26 === 0 ? 0.5 : 0), x, y + j));
      for (let j = 3; j < 7; j++) { const q = N(x * 0.05, j * 0.9, seed + 2) * 0.7 + N(x * 0.18, j * 1.3, seed + 3) * 0.3; dot(g, x, y + j, pick(WA, 0.2 + q * 0.66 + (j === 3 ? -0.2 : 0), x, y + j)); }
      for (let j = 7; j < 10; j++) dot(g, x, y + j, pick(H(x >> 2, 3, seed) > 0.72 ? MOSS6 : YST, 0.96 - (j - 7) * 0.26 + (N(x * 0.2, j, seed + 4) - 0.5) * 0.34 - ((x + 15) % 26 === 0 ? 0.6 : 0), x, y + j));
      for (let j = 0; j < 5; j++) if ((j + x) % 2 || j < 3) { g.save(); g.globalAlpha = 0.5 - j * 0.08; dot(g, x, y + 20 + j, '#070606'); g.restore(); }
    }
    for (const x of [6, 58, 110]) if (x < x1 - 20) for (let j = 0; j < 13; j++) { const w = 12 - Math.max(0, j - 4) * 0.9; for (let i = 0; i < w; i++) dot(g, x + R0((12 - w) / 2) + i, y + 20 + j, pick(YST, (i < 1 ? 0.8 : i > w - 2 ? 0.14 : 0.5 - j * 0.02) + (j === 0 ? 0.2 : j === 5 ? -0.3 : 0) + (N(i * 0.5, j * 0.5, x) - 0.5) * 0.3, x + i, y + 20 + j)); }
    // 銅嘴：一隻張著嘴的螭首，水從嘴裡翻出來
    const X = x1 - 9; P.sculpt(g, X, y + 20, 1, [['p', [[-13, -19], [-4, -24], [3, -23], [9, -19], [14, -18], [16, -15], [13, -13], [4, -12], [1, -9], [4, -5], [11, -4], [10, -1], [2, 1], [-13, 0]], 3, 6, 0.8], ['e', 0, -19, 3.2, 2.6, 8, 3], ['c', -3, -23, 2, -12, -30, 1, 7], ['c', -5, -19, 2, -13, -23, 1.2, 7], ['e', 13.6, -17, 2.2, 1.8, 6, 2.4], ['p', [[-8, -16], [-3, -13], [-4, -6], [-9, -3], [-12, -8]], 7, 2, 1], ['e', -9, -9.6, 2.4, 3, 9, 2]], BRZ, { seed: 3, lines: [[[-1, -19], [1.6, -19], 0.7], [[4, -13], [13, -14.4], 0.3], [[-12, -13], [-7, -11], 0.24], [[-12, -4], [-6, -5], 0.24]] }); for (const [i, j] of [[0, 0], [1, 0]]) dot(g, X + i, y + 1 + j, '#a8fbff'); for (const [i, j] of [[5, 9], [8, 8], [11, 8], [5, 14], [8, 15]]) dot(g, X + i, y + j, BRZ[5]);
  };
  // 水閘：兩根銅柱夾一片柵門，鐵鍊往上吊著，門升起一半
  P.sluice = (g, cx, y0, y1) => {
    P.chain(g, cx - 3, 0, y0 + 4, '#7a6850'); P.chain(g, cx + 3, 0, y0 + 4, '#6a5a46');
    for (let y = y0; y < y1 - 7; y++) for (let x = cx - 7; x < cx + 8; x++) { const i = x - cx + 7, j = y - y0; let t = j < 3 ? 0.8 - j * 0.2 : i % 4 === 0 ? 0.76 : i % 4 === 1 ? 0.5 : i % 4 === 2 ? 0.28 : 0.03; if (j === 10 || j === 11) t = j === 10 ? 0.8 : 0.3; dot(g, x, y, pick(N(x * 0.3, y * 0.1, 3) > 0.64 ? VERD : BRZ, t, x, y)); }
    for (const x of [cx - 11, cx + 8]) P.mechPost(g, x, y0 - 6, y1 + 1, 4, { seed: x, ring: 60, base: 3 });
  };
  // 石沿：一塊一塊的長條石，上面磨亮，近水的那一面長青苔。near 是靠近我們這一邊（只看得到上面）
  P.kerbStone = (g, y, h, o = {}) => {
    const { seed = 1, bw = 30, moss = 0.3, wet, near, cool, inside } = o; for (let x = 0; x < 320; x++) { if (inside && !inside(x)) continue; const a = (x + R0(H(Math.floor(x / bw), 1, seed) * 6)) % bw; for (let j = 0; j < h; j++) { const Y = y + j; let t = near ? 0.62 - (j === h - 1 ? 0.5 : 0) + (j === 0 ? 0.24 : 0) : j < 3 ? 0.88 - j * 0.14 : 0.36 - (j - 3) * 0.06; t += (N(x * 0.14, Y * 0.5, seed) - 0.5) * 0.4; if (a === 0) t = 0.05; else if (a === 1) t += 0.12; const m = N(x * 0.1, Y * 0.3, seed + 2) + (j > 2 ? 0.1 : -0.04) > 1 - moss * 0.6; let c = pick(m ? MOSS6 : YST, cl(t, 0, 0.99), x, Y); if (wet && !m && H(x >> 1, Y, seed) > 0.93) c = '#8cc4c4'; if (cool) c = two(c, t, x, Y, cool(x, Y), YST_CY); dot(g, x, Y, c); } }
  };
  // ---------- 偃師工坊的東西 ----------
  const WOOD6 = ['#1a100a', '#301e12', '#4a301c', '#694628', '#8c633a', '#b88c56'], IRON6 = ['#101216', '#22262c', '#3a4048', '#5a626c', '#87909c', '#ccd6e0'], PAPER6 = ['#4c3b26', '#766040', '#9c8558', '#b9a274', '#d2be90', '#e8dab4'];
  // 把一組石像零件挪位置（零件的寫法見 P.sculpt）
  const shiftP = (L, dx, dy) => L.map((p) => { const q = p.slice(); if (q[0] === 'e') { q[1] += dx; q[2] += dy; } else if (q[0] === 'c') { q[1] += dx; q[2] += dy; q[4] += dx; q[5] += dy; } else if (q[0] === 'b') { q[1] += dx; q[3] += dx; q[2] += dy; q[4] += dy; } else q[1] = q[1].map(([a, b]) => [a + dx, b + dy]); return q; });
  const BM_HEAD = shiftP(BMAN.slice(19, 29), 0, 49);
  // 零件：'head' 銅人的頭、'hand' 一隻手、'arm' 前臂、'coil' 彈簧、'jar' 油罐、'rolls' 一捆圖紙、'box' 木盒
  P.mechPart = (g, kind, x, y, s = 1, o = {}) => {
    const { seed = R0(x * 3 + y), flip = 1 } = o, A = { seed, flip, shade: 0.04 };
    if (kind === 'head') { P.sculpt(g, x, y, s, BM_HEAD, BRZ, { ...A, lines: [[[-4.6, -7], [-2, -6.4], 0.5], [[2, -6.4], [4.6, -7], 0.5], [[-2.4, -2], [2.4, -2], 0.4]] }); if (o.lit) for (const e of [-1, 1]) dot(g, R0(x + e * 3 * s), R0(y - 6.4 * s), '#58ecf8'); }
    else if (kind === 'arm') P.sculpt(g, x, y, s, [['e', -9, -4, 3.6, 3.6, 4, 3], ['c', -7, -4, 2.8, 4, -3.6, 2.4, 4], ['e', 5, -3.6, 2.6, 2.6, 5, 2], ['c', 7, -4, 1.6, 12, -5, 1, 4], ['c', 7, -2.6, 1.6, 12.6, -2.4, 1, 4], ['c', 6.4, -5, 1.4, 8, -8, 0.9, 5]], BRZ, A);
    else if (kind === 'hand') P.sculpt(g, x, y, s, [['c', 0, 0, 2.6, 0, -8, 2.4, 4], ['e', 0, -9.6, 3.6, 3.4, 5, 2.4], ['c', -2.6, -11, 1.1, -4, -17, 0.8, 5], ['c', -0.6, -12, 1.1, -0.8, -18.6, 0.8, 5], ['c', 1.4, -11.6, 1.1, 2.4, -17.6, 0.8, 5], ['c', 3, -9, 1.1, 6, -12.4, 0.8, 5]], BRZ, A);
    else if (kind === 'coil') for (let j = 0; j < 9 * s; j++) { const w = R0(3 * s); for (let i = -w; i <= w; i++) dot(g, R0(x + i), R0(y - 1 - j), pick(IRON6, (j + (i >> 1)) % 3 === 0 ? 0.86 - i / w * 0.2 : (j + (i >> 1)) % 3 === 1 ? 0.4 : 0.08, R0(x + i), j)); }
    else if (kind === 'jar') P.sculpt(g, x, y, s, [['e', 0, -5, 5, 5, 0, 5], ['b', -2.6, -12, 2.6, -8.6, 3, 1], ['b', -3.6, -13, 3.6, -11.4, 4, 0.6]], ['#1c100c', '#38201a', '#5a3426', '#7e4c34', '#a86e48', '#dca878'], A);
    else if (kind === 'rolls') for (const [i, j] of [[-4, 0], [1, 0], [6, 0], [-2, -4], [3, -4], [1, -8]]) { const X = R0(x + i * s), Y = R0(y - 3 + j * s); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const d = Math.hypot(a, b); if (d < 2.6) dot(g, X + a, Y + b, d < 0.8 ? PAPER6[0] : d < 1.6 ? PAPER6[4] : pick(PAPER6, 0.6 - (a + b) * 0.12, X + a, Y + b)); } }
    else if (kind === 'box') { const w = R0(6 * s), h = R0(8 * s); for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) dot(g, R0(x) + i, R0(y) - 1 - j, pick(WOOD6, (j === h - 1 ? 0.9 : j === h - 3 ? 0.12 : 0.5 - i / w * 0.16) + (N(i * 0.2, j * 0.9, seed) - 0.5) * 0.4, i + 30, j)); rr(g, x - 1, y - h * 0.55, 2, 2, BRZ[4]); }
  };
  // 釘在牆上的圖紙：舊紙有摺痕和油漬，畫著齒輪、銅人、木鳶、水車、靈核、機關手；下緣捲起來
  P.planSheet = (g, x, y, w, h, kind, o = {}) => {
    const { seed = kind + 1, warm, cool } = o, ink = '#4a3725', ink2 = '#7a6242';
    g.save(); g.globalAlpha = 0.45; for (let j = 2; j < h + 3; j++) dot(g, x + w, y + j, '#080504'), dot(g, x + w + 1, y + j, '#080504'); for (let i = 3; i < w + 2; i++) { dot(g, x + i, y + h, '#080504'); dot(g, x + i, y + h + 1, '#080504'); } g.restore();
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j; if ((i === 0 || i === w - 1 || j === 0) && H(i, j, seed) > 0.72) continue; let t = 0.66 + (N(X * 0.1, Y * 0.12, seed) - 0.5) * 0.44 + (0.5 - i / w) * 0.14 - (i === w - 1 || j === 0 ? 0.16 : 0); if (i === R0(w / 2) || j === R0(h * 0.5)) t -= 0.12; else if (i === R0(w / 2) + 1) t += 0.08; if (j > h - 4) t = [0.4, 0.86, 0.5][j - h + 3] + (N(X * 0.2, 3, seed) - 0.5) * 0.2; const st = Math.hypot(i - w * H(1, 2, seed), (j - h * H(2, 2, seed)) * 1.2); if (st < 5) t -= 0.18 - st * 0.02;
      let c = pick(PAPER6, cl(t, 0, 0.99), X, Y); if (warm) { const k = warm(X, Y); if (k > 0) c = mixq(c, '#f8b45c', Math.floor(k * 5 + bay4(X, Y)) / 5 * 0.5); } if (cool) { const k = cool(X, Y); if (k > 0) c = mixq(c, '#8ce4e8', Math.floor(k * 5 + bay4(X, Y)) / 5 * 0.45); } dot(g, X, Y, c);
    }
    const cx = x + (w >> 1), cy = y + R0(h * 0.46), L = (a, b, c, d, k = ink) => BGX.line(g, cx + a, cy + b, cx + c, cy + d, k, 1), C = (a, b, r, k = ink, sq = 1) => P.pxRing(g, cx + a, cy + b, r, r * sq, 0, k), T = (a, b, r, n) => { for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2; dot(g, R0(cx + a + Math.cos(q) * (r + 1)), R0(cy + b + Math.sin(q) * (r + 1)), ink); } };
    if (kind === 0) { C(-4, 1, 6); T(-4, 1, 6, 14); C(-4, 1, 2); L(-4, -5, -4, 7, ink2); L(-10, 1, 2, 1, ink2); C(6, -4, 3); T(6, -4, 3, 8); dot(g, cx + 6, cy - 4, ink); }
    else if (kind === 1) { C(0, -6, 2); L(0, -4, 0, 3); L(-4, -2, 4, -2); L(-4, -2, -7, 3); L(4, -2, 7, -6); L(0, 3, -3, 9); L(0, 3, 3, 9); for (const [a, b] of [[-4, -2], [4, -2], [0, 3], [-6, 1], [5, -4], [-2, 6], [2, 6]]) dot(g, cx + a, cy + b, '#a83428'); C(0, 0, 9, ink2, 1); }
    else if (kind === 2) { L(-10, 3, -2, -4); L(-2, -4, 0, 0); L(0, 0, 2, -4); L(2, -4, 10, 3); L(-10, 3, -4, 1); L(10, 3, 4, 1); L(0, -6, 0, 6); L(0, 6, -3, 8); L(0, 6, 3, 8); L(-7, 1, -5, 2, ink2); L(7, 1, 5, 2, ink2); }
    else if (kind === 3) { C(0, 1, 8); C(0, 1, 5); for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2; L(0, 1, R0(Math.cos(q) * 8), R0(1 + Math.sin(q) * 8), i % 2 ? ink2 : ink); } C(0, 1, 1); }
    else if (kind === 4) { P.pxRing(g, cx, cy + 1, 10, 4, 0.4, ink); P.pxRing(g, cx, cy + 1, 10, 4, -0.4, ink); P.pxRing(g, cx, cy + 1, 4, 9, 0, ink2); C(0, 1, 2, '#2f7f8a'); }
    else { L(-2, 9, -2, 2); L(3, 9, 3, 2); for (const [a, b, c, d] of [[-3, 2, -6, -6], [-1, 1, -2, -8], [1, 1, 2, -8], [3, 2, 6, -5], [4, 4, 9, 0]]) { L(a, b, c, d); dot(g, cx + R0((a + c) / 2), cy + R0((b + d) / 2), '#a83428'); } L(-4, 3, 4, 3, ink2); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < h * 0.4; j++) if (H(i, j, seed + 5) > 0.35) dot(g, x + w - 4 - i * 2 + (kind % 2 ? -(w - 9) + i * 0 : 0), y + 3 + j, ink2);   // 旁邊一行行的小字（只是墨點）
    rr(g, x + w - 6, y + h - 7, 2, 2, '#b03428'); for (const i of [2, w - 3]) { dot(g, x + i, y + 1, BRZ[5]); dot(g, x + i + 1, y + 2, BRZ[0]); }
  };
  const bay4 = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // 牆上的層板：x0～x1，y 是板面；底下兩個銅托
  P.wallShelf = (g, x0, x1, y, o = {}) => {
    const { seed = 1, warm, cool } = o; for (let x = x0; x < x1; x++) for (let j = 0; j < 4; j++) { let t = [0.92, 0.6, 0.44, 0.14][j] + (N(x * 0.09, j, seed) - 0.5) * 0.4; let c = pick(WOOD6, cl(t, 0, 0.99), x, y + j); if (warm) c = two(c, t, x, y + j, warm(x, y + j), YST_WM); if (cool) c = two(c, t, x, y + j, cool(x, y + j), YST_CY); dot(g, x, y + j, c); }
    g.save(); g.globalAlpha = 0.5; for (let x = x0 + 1; x < x1 + 2; x++) for (let j = 0; j < 4; j++) if (j < 2 || (x + j) & 1) dot(g, x, y + 4 + j, '#070504'); g.restore();
    for (const x of [x0 + 5, x1 - 8]) for (let j = 0; j < 7; j++) for (let i = 0; i < 4 - (j >> 1); i++) dot(g, x + i, y + 4 + j, i === 0 ? BRZ[4] : BRZ[2]);
  };
  // 掛工具的木條：錘子、鉗子、鋸子、鑿子、曲尺
  const TOOLS = { hammer: ['..w..', '..W..', '..w..', '..W..', '..w..', '..W..', '..w..', '..W..', '..w..', '..W..', '.iIi.', 'aIIIb', 'aIIIb', '.bbb.'], tongs: ['.i.i.', '.i.i.', '.I.b.', '.I.b.', '.I.b.', '.I.b.', '.IIb.', '..Ib.', '..a..', '.IIb.', '.I.b.', 'I...b', 'I...b', '.I.b.', '.i.b.'], saw: ['WWWWWWW', 'w.....w', 'w.....w', 'WaaaaaW', 'w..W..w', 'w..W..w', 'w..W..w', 'WWWWWWW', 'I.....b', 'IIIIIIb', '.b.b.b.'], chisel: ['.w.', '.W.', '.w.', '.W.', '.a.', '.I.', '.I.', '.I.', '.I.', '.I.', '.b.'], square: ['i......', 'I......', 'I......', 'I......', 'I......', 'I......', 'I......', 'I......', 'I......', 'IIIIIIi', 'bbbbbbb'] };
  P.toolRack = (g, x0, y, L, o = {}) => {
    const { warm } = o, pal = { w: WOOD6[3], W: WOOD6[4], i: IRON6[4], I: IRON6[3], a: IRON6[5], b: IRON6[1] }; let x = x0 + 3; const xs = []; for (const k of L) { xs.push(x); x += TOOLS[k][0].length + 3; }
    for (let X = x0; X < x; X++) for (let j = 0; j < 3; j++) { const t = [0.86, 0.54, 0.16][j] + (N(X * 0.1, j, 5) - 0.5) * 0.4; let c = pick(WOOD6, t, X, y + j); if (warm) c = two(c, t, X, y + j, warm(X, y + j), YST_WM); dot(g, X, y + j, c); }
    L.forEach((k, i) => { const m = TOOLS[k][0].length >> 1; g.save(); g.globalAlpha = 0.45; P.rows(g, xs[i] + 2, y + 4, TOOLS[k].map((r) => r.replace(/[^.]/g, 'k')), { k: '#080504' }); g.restore(); P.rows(g, xs[i], y + 3, TOOLS[k], pal); dot(g, xs[i] + m, y + 1, BRZ[5]); dot(g, xs[i] + m, y + 2, BRZ[3]); });
  };
  // 工作台：厚木板的檯面、一排抽屜、粗桌腳；(x0, x1) 左右、y 檯面、y1 地面
  P.workBench = (g, x0, x1, y, y1, o = {}) => {
    const { seed = 1, warm, cool } = o, put = (x, Y, t, pal = WOOD6) => { let c = pick(pal, cl(t, 0, 0.99), x, Y); if (warm) c = two(c, t, x, Y, warm(x, Y), YST_WM); if (cool) c = two(c, t, x, Y, cool(x, Y), YST_CY); dot(g, x, Y, c); };
    P.shadow(g, (x0 + x1) / 2 + 3, y1, (x1 - x0) / 2 + 6, 4, 0.6);
    for (let x = x0 + 4; x < x1 - 4; x++) for (let Y = y + 8; Y < y1 - 3; Y++) { const a = x - x0 - 4, w = (x1 - x0 - 8) / 3, i = Math.floor(a / w), f = a - i * w, j = Y - y - 8; if (j < 13) { let t = 0.4 + (N(x * 0.06, Y * 0.8, seed + i) - 0.5) * 0.4 + (H(i, 2, seed) - 0.5) * 0.12; if (f < 1 || j === 0 || j === 12) t = 0.04; else if (f < 2 || j === 1) t += 0.24; else if (f > w - 2 || j === 11) t -= 0.2; put(x, Y, t); } else put(x, Y, 0.1 + (N(x * 0.1, Y * 0.1, seed) - 0.5) * 0.1); }
    for (let i = 0; i < 3; i++) { const X = R0(x0 + 4 + (i + 0.5) * (x1 - x0 - 8) / 3); for (let k = -3; k <= 3; k++) { dot(g, X + k, y + 14 + (Math.abs(k) < 3 ? 1 : 0), Math.abs(k) === 3 ? BRZ[5] : BRZ[4]); dot(g, X + k, y + 16, BRZ[0]); } }
    for (const x of [x0 + 1, x1 - 9]) for (let Y = y + 7; Y < y1; Y++) for (let i = 0; i < 8; i++) put(x + i, Y, tube((i + 0.5) / 8) + (N(i * 0.8, Y * 0.08, x) - 0.5) * 0.4 + (Y > y1 - 4 ? -0.1 : 0));
    for (let x = x0 - 2; x < x1 + 2; x++) for (let j = 0; j < 8; j++) { let t = j < 4 ? 0.72 - j * 0.03 + (N(x * 0.05, j * 1.4, seed + 4) - 0.5) * 0.5 : [0.94, 0.5, 0.36, 0.08][j - 4] + (N(x * 0.07, j, seed + 5) - 0.5) * 0.3; if (j < 4 && H(x >> 1, j, seed + 6) > 0.94) t -= 0.3; if (j === 5 && (x - x0) % 27 === 4) t = 0.95; put(x, y + j, t); }
  };
  // 躺在工作台上、做到一半的機關人：頭朝左，胸口的甲片打開、齒輪和靈核露在外面，一隻手用鐵鍊吊著，一條腿還只有骨架。(x, y) 檯面上的正中間
  const HM = [
    ['b', -44, -4, -29, 0, 0, 1], ['c', -31, -9, 3, -26, -9, 3, 5], ['p', [[-43.6, -13], [-41, -17], [-36, -17.6], [-32.6, -14], [-32, -8], [-34, -4.4], [-40, -4], [-43.6, -7.4]], 5, 6, 0.8, { add: 0.05 }], ['p', [[-39.4, -17], [-38, -20], [-36.4, -17]], 8, 1, 1], ['e', -38, -8.6, 2.6, 2.6, 10, 1.6],
    ['p', [[-27, -17], [-9, -16], [-5, -13], [-5, -3], [-27, -2]], 4, 7, 0.8], ['e', -4, -8.6, 4.4, 5, 6, 3.4], ['p', [[-3, -15], [9, -14.6], [11, -2.4], [-3, -2.4]], 5, 6, 0.7, { tex: lame }],
    ['c', 10, -8, 4, 23, -8, 3.4, 5], ['e', 24, -8, 4, 4, 7, 3.6], ['c', 25, -8, 3.2, 37, -7, 2.8, 5], ['p', [[36, -3], [36, -8], [38, -16], [42, -16.4], [42.4, -3]], 6, 2.6, 1],
    ['e', -23, -8, 5.2, 5.2, 9, 5], ['c', -21, -7, 3, -10, -4.6, 2.7, 11], ['e', -9, -4.6, 3, 3, 12, 2.4], ['c', -8, -4.6, 2.6, 3, -3.4, 2.2, 12], ['e', 5, -3.4, 2.8, 2.4, 12, 2]];
  const HM_L = [[[-41.4, -14.6], [-39.6, -15.4], 0.6], [[-35.4, -17], [-34.6, -14.8], 0.5], [[-33, -13], [-36, -5], 0.24], [[-25, -15], [-25, -4], 0.24], [[-8, -14], [-8, -4], 0.24]];
  P.halfMan = (g, x, y, o = {}) => {
    const { warm, seed = 3, s = 1 } = o, A = { seed, lines: HM_L, shade: 0.1, light: 1.1 }, X = (a) => R0(x + a * s), Y = (b) => R0(y + b * s);
    const bar = (a, b, c, d, w = 1) => { BGX.line(g, X(a), Y(b) + 1, X(c), Y(d) + 1, IRON6[0], w + 1); BGX.line(g, X(a), Y(b), X(c), Y(d), IRON6[4], w); };
    bar(12, -11, 22, -25, 2); bar(14, -9, 24, -23, 1); bar(24, -24, 34, -6, 2); bar(27, -24, 36, -7, 1); for (const [a, b, r] of [[11, -11, 3], [23, -25, 3.6], [35, -5, 2.6]]) P.sculpt(g, X(a), Y(b), s, [['e', 0, 0, r, r, 2, r]], BRZ, { seed: r });   // 還沒包上甲片的那條腿：兩根鐵骨和圓軸
    P.sculpt(g, x, y, s, HM, ...mixPal((a, b) => (warm && bay4(a, b) < warm(a, b) ? BRZ_WM : N(a * 0.13 + 40, b * 0.1 + 40, 8) > 0.76 ? VERD : BRZ), A));
    // 打開的胸口：裡面的小齒輪、靈核，翻起來的甲片
    const cx = X(-16), cy = Y(-12); for (let j = -5; j <= 4; j++) for (let i = -8; i <= 7; i++) if ((i / 8) ** 2 + (j / 5) ** 2 < 1) dot(g, cx + i, cy + j, j < -2 ? '#120b08' : '#1d130d');
    P.fatGear(g, cx - 3, cy, 3, '#d8aa58', { teeth: 7, toothLen: 1, holes: 'solid', shadow: false, depth: 1, calm: true }); P.ditherGlow(g, cx + 4, cy, 10, '#58ecf8', 0.5); for (const [i, j, c] of [[0, 0, '#ffffff'], [1, 0, '#d8ffff'], [0, 1, '#d8ffff'], [-1, 0, '#58ecf8'], [0, -1, '#58ecf8'], [2, 0, '#58ecf8'], [1, 1, '#58ecf8'], [1, -1, '#58ecf8'], [0, 2, '#2aa4b4']]) dot(g, cx + 3 + i, cy + j, c);
    P.sculpt(g, X(-10), Y(-16), s, [['p', [[-9, 0], [-7, -9], [3, -10], [4, -1]], 0, 2.4, 1]], BRZ, { seed: 5, rot: 0.16, shade: 0.12, lines: [[[-6, -2], [-4, -8], 0.2], [[0, -2], [1, -8], 0.2]] });
    // 用鐵鍊吊起來的那隻手；眼睛那一點光是暗的
    P.sculpt(g, x, y, s, [['c', -24, -12, 2.8, -28, -25, 2.5, 4], ['e', -28.4, -26.6, 3.4, 3.4, 5, 3], ['c', -28, -28, 2.6, -21, -38, 2.2, 5], ['e', -20, -40, 3, 2.8, 6, 2], ['c', -19, -41.6, 1, -16, -45.6, 0.8, 6], ['c', -20.6, -42, 1, -20, -47, 0.8, 6], ['c', -18, -39.6, 1, -13.6, -41, 0.8, 6]], BRZ, { seed: 6, shade: 0.12, light: 1.1 }); rr(g, X(-41), Y(-15), 2, 1, '#2f8d9c');
  };
  // 屋頂的木樑：y 樑的上緣、h 多厚，每隔一段箍一圈銅皮
  P.mechBeam = (g, y, h, o = {}) => {
    const { seed = 1, gap = 76, warm } = o; for (let Y = 0; Y < y + h; Y++) for (let x = 0; x < 320; x++) { let t, pal = WOOD6; if (Y < y) { t = 0.2 + (N(x * 0.05, Y * 0.8, seed) - 0.5) * 0.3 - (x % 23 === 0 ? 0.2 : 0) - (Y > y - 3 ? 0.12 : 0); } else { const j = Y - y, v = j / h; t = (j === 0 ? 0.9 : j === 1 ? 0.7 : 0.56 - v * 0.3) + (N(x * 0.03, Y * 1.1, seed + 1) - 0.5) * 0.44; if (j > h - 2) t = 0.04; if (N(x * 0.05, Y * 0.6, seed + 2) > 0.78) t -= 0.16; if ((x + 4) % gap < 9) { pal = BRZ; const k = (x + 4) % gap; t = (j === 0 ? 0.95 : 0.6 - v * 0.34) + (k === 0 ? 0.2 : k === 8 ? -0.3 : 0) + (N(x * 0.3, Y * 0.3, seed) - 0.5) * 0.3; if ((k === 2 || k === 6) && (j === 3 || j === h - 4)) t = 0.97; } }
      let c = pick(pal, cl(t, 0, 0.99), x, Y); if (warm) c = two(c, t, x, Y, warm(x, Y), YST_WM); dot(g, x, Y, c); }
    g.save(); g.globalAlpha = 0.5; for (let x = 0; x < 320; x++) for (let j = 0; j < 5; j++) if (j < 3 || (x + j) & 1) dot(g, x, y + h + j, '#070504'); g.restore();
  };
  // 粗木柱：圓的，直木紋，上下各一圈銅箍
  P.mechTimber = (g, x, y0, y1, w, o = {}) => {
    const { seed = x, rings = [], warm, cool } = o; for (let Y = y0; Y < y1; Y++) { const rg = rings.find((r) => Y >= r && Y < r + 6), e = rg != null ? 1 : 0, W = w + e * 2; for (let i = 0; i < W; i++) { const X = x - e + i; if (X < 0 || X > 319) continue; const v = (i + 0.5) / W; let t = tube(v) * 0.94 + (N(i * 0.75, Y * 0.045, seed) - 0.5) * 0.5; if (rg != null) t += (Y === rg ? 0.24 : Y === rg + 5 ? -0.34 : 0) - (N(i * 0.75, Y * 0.045, seed) - 0.5) * 0.3; if (Y > y1 - 3) t -= 0.2; let c = pick(rg != null ? BRZ : WOOD6, cl(t, 0, 0.99), X, Y); if (warm) c = two(c, t, X, Y, warm(X, Y), YST_WM); if (cool) c = two(c, t, X, Y, cool(X, Y), YST_CY); dot(g, X, Y, c); } }
  };
  // 工坊的大爐：耐火磚砌的爐身箍著銅條，爐口是一張獸嘴，兩隻眼睛透著火光，上面坩堝口的火往上竄。(cx, y) 爐底中央；爐口在 cx-16～cx+15、y-29～y-9
  const BRICK6 = ['#1c0e0a', '#371b12', '#59301f', '#7e472c', '#a96840', '#dfa468'];
  P.beastForge = (g, cx, y, o = {}) => {
    const { seed = 2 } = o, br = (u, v) => { const r = Math.floor((v + 80) / 4.6), a = (((u + 60) / 9 + (r & 1) * 0.5) % 1 + 1) % 1, f = ((v + 80) / 4.6) % 1; return a < 0.12 || f < 0.2 ? -0.26 : (H(Math.floor((u + 60) / 9 + (r & 1) * 0.5), r, 5) - 0.5) * 0.24; };
    P.shadow(g, cx + 3, y + 1, 48, 5, 0.6); P.ditherGlow(g, cx, y - 24, 56, '#ff7a28', 0.42); P.ditherGlow(g, cx, y - 66, 34, '#ff8a30', 0.4);
    P.fire(g, cx, y - 62, 34, 26);
    P.sculpt(g, cx, y, 1, [['b', -44, -9, 44, 0, 2, 1.6, { tex: (u) => (Math.abs(((u + 60) % 15) - 0.5) < 0.6 ? -0.3 : 0) }], ['p', [[-36, -8], [-39, -26], [-35, -44], [-25, -56], [25, -56], [35, -44], [39, -26], [36, -8]], 0, 20, 0.85, { tex: br }]], BRICK6, { seed, warm: (a, b) => cl(1 - Math.hypot(a - cx, (b - y + 18) * 1.2) / 40, 0, 1) * 0.9 });
    P.sculpt(g, cx, y, 1, [['b', -28, -62, 28, -55, 17, 2.4], ['b', -25, -65, 25, -61, 14, 1.4], ['e', -30, -58, 3.4, 3.4, 14, 3], ['e', 30, -58, 3.4, 3.4, 14, 3],                       // 坩堝口的銅圈
      ['p', [[-35, -47], [-30, -47], [-33.6, -26], [-30.6, -9], [-35.6, -9], [-38.6, -26]], 12, 1.4, 1], ['p', [[35, -47], [30, -47], [33.6, -26], [30.6, -9], [35.6, -9], [38.6, -26]], 12, 1.4, 1],     // 兩邊的銅條
      ['p', [[-20, -31], [-22, -42], [-14, -48], [-5, -46], [0, -50], [5, -46], [14, -48], [22, -42], [20, -31]], 17, 6, 0.8], ['p', [[-22, -33], [-17, -33], [-17, -9], [-23, -9]], 18, 2.2, 1], ['p', [[22, -33], [17, -33], [17, -9], [23, -9]], 18, 2.2, 1], ['b', -23, -10, 23, -6.4, 20, 1.4],      // 獸面和爐口的銅框
      ['e', 0, -35, 5.4, 4, 21, 4], ['e', -4, -33.6, 2.2, 1.8, 23, 2], ['e', 4, -33.6, 2.2, 1.8, 23, 2], ['p', [[-18, -44], [-8, -41], [-7, -38.6], [-17, -40.6]], 23, 1.4, 1], ['p', [[18, -44], [8, -41], [7, -38.6], [17, -40.6]], 23, 1.4, 1],
      ['c', -17, -46, 2.6, -27, -54, 2, 17], ['c', -27, -54, 2, -26, -61, 0.9, 18], ['c', 17, -46, 2.6, 27, -54, 2, 17], ['c', 27, -54, 2, 26, -61, 0.9, 18]], BRZ, { seed: 4, warm: (a, b) => cl(1 - Math.hypot(a - cx, (b - y + 18) * 1.1) / 30, 0, 1) * 0.8 });
    for (let j = 0; j < 21; j++) for (let i = -16; i <= 15; i++) { if (j < 3 && Math.abs(i + 0.5) > 13 + j) continue; const q = Math.hypot(i / 17, (j - 20) / 22); dot(g, cx + i, y - 29 + j, pick(['#5c1a0a', '#a83a10', '#e8701c', '#ffb040', '#ffe490'], cl(0.86 - q * 0.9, 0, 0.99), cx + i, y + j)); }
    for (const s of [-1, 1]) { for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) dot(g, cx + s * (12 - i) - (s < 0 ? 1 : 0), y - 40 + j, j === 0 ? '#ffe490' : i < 2 ? '#ff7a24' : '#ffb848'); }
    for (const i of [-14, -9, -4, 1, 6, 11]) for (let j = 0; j < 5; j++) for (let k = j >> 1; k < 4 - (j >> 1); k++) dot(g, cx + i + k, y - 29 + j, pick(BRZ, 0.92 - j * 0.12, i + k, j));   // 上排牙齒
    P.fire(g, cx, y - 9, 26, 15); for (let i = -14; i < 14; i++) if (H(i, 5, seed) > 0.3) dot(g, cx + i, y - 10, H(i, 6, seed) > 0.5 ? '#ffd878' : '#ff8a2c');
  };
  // 風箱：釘了鐵角的木箱，右邊一根推桿，左邊銅管接到爐子
  P.windBox = (g, x, y, w, h, o = {}) => {
    const { warm } = o; P.shadow(g, x + w / 2, y, w * 0.6, 2, 0.6); for (let j = 0; j < 4; j++) for (let i = -9; i < 1; i++) dot(g, x + i, y - 12 + j, pick(BRZ, tube((j + 0.5) / 4), x + i, j));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.floor(j / 6), f = j % 6, X = x + i, Y = y - h + j; let t = 0.5 + (H(r, 2, 7) - 0.5) * 0.2 + (N(X * 0.06, Y * 0.9, 8) - 0.5) * 0.44 - i / w * 0.12; if (f === 0 && j) t = 0.05; else if (f === 1) t += 0.16; if (j === 0) t = 0.95; let pal = WOOD6; if ((i < 4 || i > w - 5) && (j < 4 || j > h - 5)) { pal = IRON6; t = 0.62 - i / w * 0.2 + (i === 1 && j === 1 ? 0.3 : 0); } if (i === w - 1) t -= 0.24; let c = pick(pal, cl(t, 0, 0.99), X, Y); if (warm) c = two(c, t, X, Y, warm(X, Y), YST_WM); dot(g, X, Y, c); }
    P.fatGear(g, x + (w >> 1), y - (h >> 1), 6, '#b88c48', { teeth: 8, holes: 'solid', depth: 1, calm: true }); for (let i = -2; i < 7; i++) { dot(g, x + w - 3 + i, y - h - 4, WOOD6[4]); dot(g, x + w - 3 + i, y - h - 3, WOOD6[2]); } rr(g, x + w - 6, y - h - 5, 2, 6, BRZ[3]);
  };
  // 鐵砧：坐在一截樹墩上，上面擱著錘子和一塊燒紅的銅
  P.anvil = (g, x, y) => { P.shadow(g, x + 1, y, 12, 2.4, 0.6); P.sculpt(g, x, y, 1, [['b', -8, -10, 8, 0, 0, 2, { tex: (u) => Math.sin(u * 2.4) * 0.12 }]], WOOD6, { seed: 2 }); for (let i = -8; i < 9; i++) dot(g, x + i, y - 8, IRON6[2]);
    P.sculpt(g, x, y, 1, [['p', [[-5, -10], [5, -10], [4, -13], [6, -15], [-6, -15], [-4, -13]], 3, 2, 1], ['b', -9, -19, 8, -14.6, 6, 1.4], ['p', [[8, -18.8], [15, -18.4], [8, -15]], 5, 1.6, 1]], IRON6, { seed: 3 }); for (let i = 0; i < 6; i++) { dot(g, x - 5 + i, y - 20, i < 3 ? '#ffd070' : '#ff8a30'); dot(g, x - 5 + i, y - 19, '#c84a18'); } BGX.line(g, x + 3, y - 20, x + 13, y - 23, WOOD6[4], 1); rr(g, x + 1, y - 23, 3, 4, IRON6[4]); rr(g, x + 1, y - 23, 3, 1, IRON6[5]); };
  // 托著靈核的銅座：三根獸爪往上彎，中間一塊青晶往上照
  P.coreStand = (g, x, y, top) => { P.shadow(g, x + 1, y, 20, 3, 0.6); P.sculpt(g, x, y, 1, [['b', -19, -4, 19, 0, 4, 1.4], ['b', -15, -8, 15, -4, 6, 1.4], ['c', -13, -8, 2.2, -11, -17, 1.8, 7], ['c', -11, -17, 1.8, -5.4, -21, 1, 7], ['c', 13, -8, 2.2, 11, -17, 1.8, 7], ['c', 11, -17, 1.8, 5.4, -21, 1, 7], ['p', [[-7, -8], [7, -8], [5, -14], [-5, -14]], 8, 2.4, 1], ['e', 0, -8, 3, 2.6, 10, 2]], BRZ, { seed: 6, lines: [[[-12, -2], [-6, -2], 0.3], [[-2, -2], [3, -2], 0.3], [[7, -2], [12, -2], 0.3]] });
    for (let Y = top; Y < y - 14; Y++) { const k = (Y - top) / (y - 14 - top), w = 2 + (1 - k) * 5; for (let i = -Math.ceil(w); i <= w; i++) if (bay4(x + i, Y) < 0.2 + k * 0.5) dot(g, x + i, Y, '#3fb4c4'); } for (let j = 0; j < 7; j++) { const w = j < 3 ? j : 3; for (let i = -w; i <= w; i++) dot(g, x + i, y - 20 + j, i < 0 ? '#d8ffff' : i === 0 ? '#7ff0f8' : '#2fa8bc'); } };
  // 桌上的油燈：銅座、燈罩裡一點黃光；光在 y - 9
  P.mechLantern = (g, x, y) => { P.ditherGlow(g, x, y - 9, 22, '#ffc060', 0.42); P.rows(g, x - 4, y - 17, ['...ab....', '..abbc...', '.abbbbc..', '..YYYY...', '.YWWWYY..', '.YWWWYY..', '.YYWWYY..', '..YYYY...', '..bbcc...', '...bc....', '..abcd...', '.abbccd..', 'aabbbccdd'], { a: BRZ[5], b: BRZ[4], c: BRZ[3], d: BRZ[1], Y: '#ffbe54', W: '#fff4cc' }); };
  // 刨下來的木屑：L [[x, y, 散開半寬, 半高]…]，n 一堆幾片
  P.shavings = (g, L, seed = 1) => { L.forEach(([x, y, w, h], k) => { for (let i = 0; i < w * 1.6; i++) { const a = H(i, k, seed) * 6.28, d = Math.sqrt(H(i, k + 9, seed)), X = R0(x + Math.cos(a) * d * w), Y = R0(y + Math.sin(a) * d * h), q = H(i, k, seed + 3), c = ['#6e4c2c', '#9a7044', '#c49a64', '#e4c690'][Math.floor(H(i, k, seed + 4) * 4)]; dot(g, X + 1, Y + 1, '#140d09'); if (q < 0.5) { dot(g, X, Y, c); dot(g, X + 1, Y, c); } else if (q < 0.82) { dot(g, X, Y, c); dot(g, X + 1, Y - 1, c); dot(g, X + 2, Y, P.mix(c, '#2a1a10', 0.4)); } else { dot(g, X, Y, c); dot(g, X, Y - 1, c); dot(g, X + 1, Y - 2, c); dot(g, X + 2, Y - 1, P.mix(c, '#2a1a10', 0.4)); } } }); };
  // 靠在地上的大齒輪（前景角落用）、裝滿零件的木箱
  P.leanGear = (g, x, y, r, c, o = {}) => { P.shadow(g, x + 2, y, r * 1.1, 3, 0.62); P.gear(g, x, y - r - 1, r, c, { teeth: 12, spokes: 4, rot: 0.3, fat: true, ...o }); };
  P.partsBox = (g, x, y, w, h, o = {}) => {
    const { warm, seed = 5 } = o; P.shadow(g, x + w / 2 + 2, y, w * 0.62, 3, 0.62);
    for (let j = 0; j < 6; j++) for (let i = 1; i < w - 1; i++) dot(g, x + i, y - h + j - 2, '#120b08');
    P.fatGear(g, x + 7, y - h - 2, 6, '#b08444', { teeth: 9, holes: 'solid', depth: 1, calm: true, shadow: false }); P.mechPart(g, 'hand', x + w - 13, y - h + 5, 0.9, { seed }); P.mechPart(g, 'coil', x + w - 5, y - h + 3, 0.9);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y - h + j, r = Math.floor(j / 5), f = j % 5; let t = 0.56 + (H(r, 3, seed) - 0.5) * 0.2 + (N(X * 0.07, Y * 0.9, seed) - 0.5) * 0.46 - i / w * 0.18; if (f === 4) t = 0.06; else if (f === 0) t += 0.18; if (j === 0) t = 0.92; let pal = WOOD6; if (i < 3 || i > w - 4) { t += i === 0 ? 0.26 : i === w - 1 ? -0.34 : 0.04; if (j % 7 === 3 && (i === 1 || i === w - 2)) { pal = IRON6; t = 0.9; } } let c = pick(pal, cl(t, 0, 0.99), X, Y); if (warm) c = two(c, t, X, Y, warm(X, Y), YST_WM); dot(g, X, Y, c); }
  };
  // ---------- 天樞機巢、天樞中樞（y4、y5 是同一個地方）----------
  // 靈導管：直的銅管，管壁上一節一節透出青光；x 是中線，lit(y) 這一節亮不亮
  P.lightPipe = (g, x, y0, y1, w, o = {}) => {
    const { lit = () => 1 } = o; P.brassPipe(g, x, y0, x, y1, w, { step: 28, off: 3, ...o });
    for (let y = y0 + 9; y < y1 - 8; y += 14) { const on = lit(y); for (let j = 0; j < 7; j++) for (let i = -1; i < 2; i++) dot(g, x + i, y + j, j === 0 || j === 6 ? BRZ[0] : on ? (i === 0 ? '#d8ffff' : i < 0 ? '#48f0ff' : '#1f9cb0') : i < 1 ? '#17282c' : '#0e1a1e'); if (on) P.ditherGlow(g, x, y + 3, 7, '#48f0ff', 0.3); }
  };
  // 機巢深處：暗處一片銅板牆、四個比人還高的暗齒輪、鐵鍊、兩邊的靈導管、中間兩截橫管；id 給前面那一層用，dead 是核不見以後
  P.hiveBack = (g, id, o = {}) => {
    const { cool, dead } = o, dk = (x, y) => -0.3 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.06 + (dead ? -0.02 : 0);
    P.bronzeWall(g, 0, 0, 320, 147, { seed: 61, bw: 44, bh: 26, verd: 0.4, tone: dk, cool });
    for (const x of [58, 104, 210, 256]) P.mechPost(g, x, 0, 146, 6, { seed: x, ring: 52, tone: (a, b) => dk(a, b) + 0.06, cool });
    P.gear(g, 28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1, fat: true });
    P.gear(g, 292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35, fat: true });
    P.gear(g, 100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2, fat: true });
    P.gear(g, 224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45, fat: true });
    P.gearFront(g, id + 'mid', (q) => {
      for (const x of [74, 114, 206, 246]) P.chain(q, x, 0, 146, '#6a5842');
      P.brassPipe(q, 0, 56, 108, 56, 6, { step: 30, off: 24, seed: 4, cool }); P.brassPipe(q, 212, 56, 320, 56, 6, { step: 30, off: 10, seed: 5, cool, tone: () => (dead ? -0.14 : 0) });
      P.lightPipe(q, 18, 0, 146, 9, { seed: 6 }); P.lightPipe(q, 302, 0, 146, 9, { seed: 7, lit: (y) => !dead, tone: () => (dead ? -0.14 : 0) });
    });
  };
  // 祭台地板：後緣一道雷紋銅檻、石板嵌銅軌，軌上一段一段的青光
  P.hiveFloor = (g, o = {}) => {
    const { cool, seed = 31, band = 135, dead } = o; P.bronzeBand(g, 0, 320, band, { seed: 14, tone: () => -0.06, cool }); for (let x = 0; x < 320; x++) { dot(g, x, band + 11, '#0c0806'); }
    P.sinkFloor(g, band + 12, { hz: 58, tw: 50, th: 0.15, seed, rail: (r) => r < 2, inlay: (r, b) => (r === 1 && Math.abs(b) === 2 ? 2 : 0), sunk: (r, b) => (r === 0 && b === -3 ? 5 : r === 2 && b === 3 && !dead ? 5 : 0), cool, tone: (x, y) => -0.02 - Math.max(0, band + 18 - y) * 0.02 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1 });
    for (const [z, w, st] of [[0.97 + 0.15, 11, 30], [0.97 + 0.3, 9, 26]]) { const y = R0(58 + 122 / z); for (let k = -6; k < 7; k++) { const x = 160 + k * st - (w >> 1); if (dead && k > 1 && k % 2) continue; for (let i = 0; i < w; i++) { dot(g, x + i, y, i === 0 || i === w - 1 ? '#1f9cb0' : '#7af4ff'); if ((i + k) & 1) dot(g, x + i, y + 1, '#1c6a74'); } } }
  };
  // 圓台：一圈一圈的石板面，銅邊、嵌銅環、一圈靈紋；側面是銅板，一格一格透著光。(cx, cy) 檯面中心，rx、ry 半徑，h 多高
  P.roundDais = (g, cx, cy, rx, ry, h, o = {}) => {
    const { seed = 1, runes = 14, cool, warm, glow = ['#1c6a74', '#48e8f8', '#d8ffff'] } = o, put = (x, y, pal, t, cy6, wm6) => { let c = pick(pal, cl(t, 0, 0.99), x, y); if (cool) c = two(c, t, x, y, cool(x, y), cy6); if (warm) c = two(c, t, x, y, warm(x, y), wm6); dot(g, x, y, c); };
    P.shadow(g, cx + 4, cy + h + 2, rx + 10, ry + 3, 0.62);
    for (let y = cy - ry; y <= cy + ry + h + 1; y++) for (let x = cx - rx; x < cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = Math.hypot(u, v), a = Math.atan2(v, u);
      if (d <= 1) {
        const e = (1 - d) * Math.hypot(rx * Math.cos(a), ry * Math.sin(a)), n = d > 0.56 ? 16 : 8, w = ((a / Math.PI / 2 + 1) * n + (d > 0.56 ? 0.5 : 0)) % 1, i = Math.floor(((a / Math.PI / 2 + 1) * n + (d > 0.56 ? 0.5 : 0)) % n);
        if (e < 1.8) { put(x, y, BRZ, 0.66 - u * 0.16 - v * 0.2 + (e < 0.8 ? 0.2 : -0.1), BRZ_CY, BRZ_WM); continue; }
        if (Math.abs(d - 0.79) < 0.055) { const q = ((a / Math.PI / 2 + 1) * runes) % 1; if (q > 0.3 && q < 0.7) dot(g, x, y, q > 0.42 && q < 0.58 ? glow[2] : glow[1]); else put(x, y, BRZ, 0.46 - u * 0.12 + (d < 0.78 ? 0.16 : 0), BRZ_CY, BRZ_WM); continue; }
        if (Math.abs(d - 0.56) < 0.03 || Math.abs(d - 0.2) < 0.04) { put(x, y, BRZ, 0.6 - u * 0.14, BRZ_CY, BRZ_WM); continue; }
        let t = 0.58 + (H(i, d > 0.56 ? 1 : 2, seed) - 0.5) * 0.2 + (N(x * 0.12, y * 0.4, seed) - 0.5) * 0.44 - u * 0.06; if (w * Math.PI * 2 / n * d * rx < 1.1 && d > 0.24) t = 0.08; else if (w * Math.PI * 2 / n * d * rx < 2.2) t += 0.12; put(x, y, YST, t, YST_CY, YST_WM);
      } else {
        if (Math.abs(u) >= 1) continue; const j = y - (cy + Math.sqrt(1 - u * u) * ry); if (j < 0 || j > h) continue; const s = Math.asin(u) / Math.PI + 0.5, q = (s * 13) % 1; let t = 0.62 - s * 0.36 + (N(x * 0.2, y * 0.5, seed) - 0.5) * 0.3;
        if (j < 1.4) t += 0.26; else if (j > h - 1.2) t = 0.1; else if (q < 0.12) t -= 0.36; else if (q > 0.36 && q < 0.72 && j > h * 0.34 && j < h * 0.8) { dot(g, x, y, q < 0.5 ? glow[1] : '#1f9cb0'); continue; } put(x, y, BRZ, t, BRZ_CY, BRZ_WM);
      }
    }
  };
  // 拆空的核心座：一圈大銅齒框、六根往裡伸的銅爪，裡面黑洞洞的，斷掉的導管垂下來冒火花
  P.emptySeat = (g, cx, cy, r) => {
    const ri = r * 0.76; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d < ri) dot(g, cx + x, cy + y, pick(['#050404', '#0c0908', '#17100c', '#231810'], cl(0.2 + d / ri * 0.5 + (x + y) / r * 0.24 + (N(x * 0.2 + 9, y * 0.2 + 9, 4) - 0.5) * 0.4, 0, 0.99), cx + x, cy + y)); }
    for (const [a, len, c] of [[-2.05, 22, '#5a452c'], [-1.36, 33, '#6a5234'], [-1.7, 16, '#4a3824'], [-1.02, 15, '#5a452c']]) { const x0 = cx + Math.cos(a) * ri, y0 = cy + Math.sin(a) * ri + 1; for (let i = 0; i < len; i++) { const X = R0(x0 + Math.sin(i * 0.22 + a * 3) * 2 + (cx - x0) * i / len * 0.3), Y = R0(y0 + i); dot(g, X, Y, P.mix(c, '#ffffff', 0.14)); dot(g, X + 1, Y, c); dot(g, X + 2, Y, '#120c08'); if (i > len - 3) { dot(g, X, Y, BRZ[4]); dot(g, X + 1, Y, BRZ[2]); } if (i === len - 1) { dot(g, X, Y + 1, '#d8ffff'); dot(g, X + 1, Y + 2, '#48f0ff'); dot(g, X - 1, Y + 3, '#1f9cb0'); } } }
    P.gear(g, cx, cy, r, '#5e4728', { teeth: 20, toothLen: 4, spokes: 0, rot: 0.06, fat: true, verdigris: true });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.36, X = cx + Math.cos(a) * ri, Y = cy + Math.sin(a) * ri; P.sculpt(g, X, Y, 1, [['c', 0, 0, 3.6, -Math.cos(a) * 6, -Math.sin(a) * 6, 1.4, 4], ['e', 0, 0, 3, 3, 6, 2.4]], BRZ, { seed: i, shade: 0.2, light: 0.86 }); }
  };
  // ---------- 偃師地宮的大門、礦坑的木架 ----------
  // 一扇銅門：map(x, y) 說這一格在門板上的哪裡 [u 橫 0～1, v 直 0～1]，直的、歪的、躺著的都用同一片花紋。side 1 半個齒輪在右緣、0 在左緣；dent 撞凹的地方 [u, v, 橫半徑, 直半徑, 深]
  P.bronzeLeaf = (g, x0, y0, x1, y1, map, o = {}) => {
    const { seed = 1, side = 1, dent, cool, warm, tone, verd = 0.4, W = 40, L = 94 } = o, gx = side ? W : 0, gy = L * 0.45, TAU = Math.PI * 2;
    const K = Math.min(1, W / 40), fr = 4.4 * Math.max(0.75, K);
    const hgt = (u, v) => {
      const a = u * W, b = v * L, e = Math.min(a, W - a, b, L - b); let h = 0;
      if (e < fr) { h = 2.2; const k = (b < fr || b > L - fr ? a : b) % 8.5 - 4.2, q = Math.hypot(k, e - fr * 0.52); if (q < 1.6) h += 1.5 * Math.sqrt(1 - q * q / 2.6); }
      else if (e < fr + 1.6) h = -0.8;                                                                  // 銅框裡面一圈凹槽
      else {
        const dx = (a - gx) / K, dy = (b - gy) / K, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
        if (d < 6.5) h = 3 - d * 0.1; else if (d < 17) h = Math.abs(Math.sin(an * 2 + Math.PI / 4 * 0)) * d < 3 || Math.abs(Math.cos(an)) * d < 2.4 ? 1.8 : -1.4; else if (d < 24.5) h = 2.2 + (d > 18.4 && d < 19.8 ? -1 : 0); else if (d < 29 && Math.cos(an * 12) > -0.1) h = 1.8;                 // 半個大齒輪：軸心、輻條、輪緣、齒
        else if (b > L * 0.8 && b < L * 0.92 || b < L * 0.11 + 5 && b > 8 * K + 1) { const m = b < L * 0.5 ? (b - 8 * K - 1) / (L * 0.11 + 4 - 8 * K) : (b - L * 0.8) / (L * 0.12), s = ((a - 5) / 10 % 1 + 1) % 1, r = Math.max(Math.abs(s - 0.5) * 2, Math.abs(m - 0.5) * 2); h = r > 0.66 && r < 0.96 || r < 0.32 ? 1.5 : -0.4; }
      }
      if (dent) { const q = ((u - dent[0]) / dent[2]) ** 2 + ((v - dent[1]) / dent[3]) ** 2; if (q < 1) h -= (dent[4] || 5) * (1 - q); } return h;
    };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const m = map(x, y); if (!m) continue; const [u, v] = m, h = hgt(u, v), mx = map(x - 1, y), my = map(x, y - 1), l = (mx ? h - hgt(mx[0], mx[1]) : 1.4) * 0.62 + (my ? h - hgt(my[0], my[1]) : 1.4) * 0.78, n = N(u * W * 0.13 + seed, v * L * 0.13, seed), ro = map(x + 1, y), dn = map(x, y + 1);
      let t = 0.44 + cl(l * 0.22, -0.34, 0.44) + cl(h, -1.6, 2.4) * 0.055 - (dent && h < -2 ? 0.1 : 0) + (n - 0.5) * 0.3 + (N(u * W * 0.6, v * L * 0.12, seed + 1) - 0.5) * 0.2; if (!ro || !dn) t -= 0.3; if (tone) t += tone(x, y);
      const vd = verd && N(u * W * 0.1 + 30, v * L * 0.09 + 30, seed + 2) + (h < 0.5 ? 0.1 : -0.05) > 1.02 - verd * 0.8; let c = pick(vd ? VERD : BRZ, cl(t, 0, 0.99), x, y); if (cool) c = two(c, t, x, y, cool(x, y), BRZ_CY); if (warm) c = two(c, t, x, y, warm(x, y), BRZ_WM); dot(g, x, y, c);
    }
  };
  // 門裡面往深處收的迴廊：石地、銅板牆、一道一道銅肋，盡頭一點青光。(x0, y0, x1, y1) 門洞，(cx, cy) 消失點
  P.mechPassage = (g, x0, y0, x1, y1, cx, cy, o = {}) => {
    const { seed = 4 } = o; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const u = (x + 0.5 - cx) / (x < cx ? cx - x0 : x1 - cx), v = (y + 0.5 - cy) / (y < cy ? cy - y0 : y1 - cy), m = Math.max(Math.abs(u), Math.abs(v)), z = 1 / m; if (m < 0.17) { const q = m / 0.17; dot(g, x, y, pick(['#0a1a20', '#123440', '#1f6070', '#3ca4b4', '#9ceef4', '#f0ffff'], cl(0.95 - q * 0.9, 0, 0.99), x, y)); continue; }
      const wall = Math.abs(u) >= Math.abs(v), rib = (z * 1.05) % 1, f = 1 - Math.min(1, (z - 1) / 4.6); let t, pal = YST;
      if (rib < 0.15) { pal = BRZ; t = 0.4 + (rib < 0.05 ? 0.3 : 0) - (rib > 0.11 ? 0.26 : 0) + (u < 0 || v > 0 ? 0.06 : -0.06); }
      else if (wall) { pal = BRZ; const s = v / m * 2.6, r = Math.floor(s), k = s - r; t = 0.3 + (k < 0.1 ? -0.24 : k < 0.2 ? 0.14 : 0) + (N(z * 3, s * 1.4, seed) - 0.5) * 0.4 + (u < 0 ? 0.02 : 0.08); }
      else { const s = u / m * 3.2 + (Math.floor(z * 2.1) & 1) * 0.5, k = ((s % 1) + 1) % 1; t = (v > 0 ? 0.42 : 0.16) + (k < 0.08 || (z * 2.1) % 1 < 0.1 ? -0.26 : 0) + (N(s * 2, z * 6, seed) - 0.5) * 0.3; }
      t = t * (0.36 + f * 0.5) - 0.02; let c = pick(pal, cl(t, 0, 0.99), x, y); const cy6 = cl((z - 1.6) / 4.4, 0, 1) * 0.95; c = two(c, t + cy6 * 0.34, x, y, cy6, wall || rib < 0.15 ? BRZ_CY : YST_CY); dot(g, x, y, c);
    }
  };
  // 礦坑的木架：兩根圓木柱、上面一根橫木、斜撐、鐵扒釘和麻繩。cx 正中、w 兩根柱子的距離、y0 橫木、y1 地面；warm 映到的燈光
  const MINE6 = ['#150e0a', '#2a1c12', '#443020', '#634732', '#86654a', '#b8946c'];
  P.mineFrame = (g, cx, w, y0, y1, o = {}) => {
    const { seed = 1, r = 4, warm, tone = 0, lean = 1, pal = MINE6, brace = 1, over = 10, plain } = o, h = y1 - y0, a = w / 2, s1 = (H(seed, 1, 3) - 0.5) * 3 * lean, s2 = (H(seed, 2, 3) - 0.5) * 3 * lean, sg = (H(seed, 3, 3) - 0.5) * 2.4;
    const vt = (k) => (u, v) => { const q = N(u * 0.9 + k * 9 + 50, v * 0.05 + 50, seed + k) - 0.5; return q * 0.42 + (Math.abs(q) < 0.03 ? -0.22 : 0) + (N(u * 0.2 + 50, v * 0.12 + 50, seed + 4) > 0.72 ? -0.14 : 0); }, ht = (u, v) => { const q = N(u * 0.05 + 50, v * 0.9 + 50, seed + 7) - 0.5; return q * 0.42 + (Math.abs(q) < 0.03 ? -0.22 : 0); };
    P.shadow(g, cx - a + 2, y1, r + 6, 2.4, 0.6); P.shadow(g, cx + a + 2, y1, r + 6, 2.4, 0.6);
    const L = [['c', -a + s1, 0, r + 0.5, -a, -h + 2, r, 3, { tex: vt(1) }], ['c', a + s2, 0, r + 0.5, a, -h + 2, r, 3, { tex: vt(2) }]]; if (brace) L.push(['c', -a + 1, -h + 27, r * 0.55, -a + 21, -h + 5, r * 0.55, 6, { tex: ht }], ['c', a - 1, -h + 27, r * 0.55, a - 21, -h + 5, r * 0.55, 6, { tex: ht }]);
    L.push(['c', -a - over, -h + sg, r + 0.6, a + over, -h - sg, r + 0.6, 8, { tex: ht }]); const A = { seed, light: 1 + tone, shade: 0.06 }; const WM6 = ['#24120a', '#4a2814', '#744220', '#a26634', '#d09450', '#ffd894']; P.sculpt(g, cx, y1, 1, L, ...mixPal((x, y) => (warm && bay4(x, y) < warm(x, y) ? WM6 : pal), A));
    if (plain) return;   // 坑道深處的小撐架不畫這些
    // 橫木兩頭的年輪、鐵扒釘、綁在接頭上的麻繩
    for (const s of [-1, 1]) { const X = R0(cx + s * (a + over)), Y = R0(y0 + (s < 0 ? sg : -sg)); if (s > 0) for (let j = -4; j <= 4; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(i / 2.4, j / 4.6); if (d < 1) dot(g, X + i, Y + j, pick(pal, d > 0.82 ? 0.2 : d < 0.24 ? 0.3 : Math.floor(d * 5) & 1 ? 0.62 : 0.8, X + i, Y + j)); }
      const px = R0(cx + s * a); for (let j = 0; j < 11; j++) { const c = IRON6[j === 0 || j === 10 ? 4 : 3]; dot(g, px - 2, Y + j - 1, c); dot(g, px - 1, Y + j - 1, IRON6[1]); } for (let i = -2; i < 1; i++) { dot(g, px + i, Y - 1, IRON6[4]); dot(g, px + i, Y + 9, IRON6[4]); }
      for (let j = 0; j < 5; j++) for (let i = -r - 1; i <= r + 1; i++) dot(g, px + i, Y + 14 + j, pick(['#2c2014', '#5a4428', '#8a6c40', '#b8985c'], cl(0.62 - i / r * 0.24 + ((i + j * 2) % 3 === 0 ? -0.34 : 0.1), 0, 0.99), px + i, j)); }
  };
  // 地宮的石燈：方座、銅角、燈窗；lit 有沒有亮。y 是腳
  P.palaceLamp = (g, x, y, lit) => {
    if (lit) P.ditherGlow(g, x, y - 24, 30, '#66dce4', 0.44); P.shadow(g, x + 2, y, 11, 3, 0.6);
    P.sculpt(g, x, y, 1, [['b', -8, -4, 8, 0, 4, 1.4], ['p', [[-5, -4], [5, -4], [3.6, -15], [-3.6, -15]], 2, 3, 1], ['b', -7, -18, 7, -14.6, 5, 1.2], ['b', -6, -30, 6, -18, 4, 1.4], ['p', [[-9, -29], [9, -29], [5, -34], [-5, -34]], 6, 2, 1], ['b', -3, -37, 3, -33.6, 5, 1.2]], YST, { seed: x, moss: 0.3 }); P.sculpt(g, x, y, 1, [['b', -8, -30.4, 8, -28.6, 9, 0.8], ['e', 0, -38, 2, 2, 7, 2]], BRZ, { seed: 2 });
    for (let j = 0; j < 9; j++) for (let i = -4; i < 4; i++) dot(g, x + i, y - 27 + j, lit ? (i === -1 || i === 0) && j > 1 && j < 7 ? '#ffffff' : Math.abs(i + 0.5) > 3 || j === 0 || j === 8 ? '#3cb4c0' : '#8ff0ee' : pick(['#0a0a0c', '#16171a', '#24262a'], 0.6 - i * 0.1, i + 8, j)); for (let j = 0; j < 9; j++) { dot(g, x - 5, y - 27 + j, BRZ[4]); dot(g, x + 4, y - 27 + j, BRZ[2]); if (j < 8) dot(g, x - 1, y - 27 + j, lit ? '#d8ffff' : BRZ[2]); }
  };
  // 虎牢關的紅漆城門：一扇，木板有木紋和刮痕，鐵條、一排排銅門釘、獸面銅環。side 0 左扇、1 右扇
  const RED6 = ['#1c0806', '#3a110c', '#5e2016', '#843324', '#a85238', '#d89468'];
  P.redLeaf = (g, x0, y0, x1, y1, side, o = {}) => {
    const { seed = side + 1, glow } = o, w = x1 - x0, h = y1 - y0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const a = x - x0, n = Math.floor(a / 9), f = a % 9; let t = 0.5 + (H(n, side, seed) - 0.5) * 0.18 + (N(x * 0.7, y * 0.05, seed) - 0.5) * 0.5 + (N(x * 0.12, y * 0.1, seed + 1) - 0.5) * 0.3 - side * 0.05; if (f === 0) t = 0.04; else if (f === 1) t += 0.2; else if (f === 8) t -= 0.16; if (y - y0 < 4) t -= 0.26 - (y - y0) * 0.05; if (y > y1 - 10) t -= (y - y1 + 10) * 0.018; const wr = N(x * 0.5, y * 0.08, seed + 2) > 0.76; let c = pick(wr ? MINE6 : RED6, cl(t, 0, 0.99), x, y); if (glow) c = two(c, t, x, y, glow(x, y), ['#54180c', '#84301a', '#b4502a', '#dc7c44', '#f8b470', '#ffe8b0']); dot(g, x, y, c); }
    for (const y of [2, 30, 60, h - 9]) for (let j = 0; j < 7; j++) for (let a = 0; a < w; a++) { const x = x0 + a, Y = y0 + y + j, k = (a + 4) % 8; let t = [0.86, 0.56, 0.5, 0.46, 0.4, 0.26, 0.04][j] + (N(x * 0.16, Y * 0.4, seed + 4) - 0.5) * 0.4; if (j > 1 && j < 5 && k < 3) t = k === 0 && j === 2 ? 0.99 : k === 2 || j === 4 ? 0.1 : 0.72; dot(g, x, Y, pick(IRON6, cl(t, 0, 0.99), x, Y)); }
    for (const y of [15, 23, 43, 52, 73]) for (let a = 6; a < w - 3; a += 10) P.sculpt(g, x0 + a, y0 + y, 1, [['e', 0, 0, 2.4, 2.4, 0, 2.4]], BRZ, { seed: a, light: 1.2 });
    const rx = side ? x0 + 11 : x1 - 11, ry = y0 + 70; P.sculpt(g, rx, ry, 1, [['e', 0, 0, 5.4, 5.6, 2, 4], ['e', -2.6, -2.4, 1.6, 1.4, 6, 1.6], ['e', 2.6, -2.4, 1.6, 1.4, 6, 1.6], ['e', 0, 1, 2.2, 1.8, 6.4, 2], ['c', -4, -4.6, 1.2, -5.6, -7.4, 0.7, 4], ['c', 4, -4.6, 1.2, 5.6, -7.4, 0.7, 4]], BRZ, { seed: 3, light: 1.14 }); P.rows(g, rx - 4, ry + 4, ['..kkkkk..', '.kk...kk.', 'kk.....kk', 'k.......k', 'k.......k', 'kk.....kk', '.kk...kk.', '..kkkkk..'], { k: '#22100a' }); P.rows(g, rx - 5, ry + 3, ['..aaaaa..', '.aa...ab.', 'aa.....bb', 'a.......b', 'a.......b', 'ab.....bb', '.ab...bb.', '..bbbbb..'], { a: BRZ[5], b: BRZ[3] }); for (const [i, j] of [[-3, -3], [2, -3]]) dot(g, rx + i, ry + j, '#1a0e08');
  };
  // ---------- 虎牢古關最深兩層：血月、望樓、列著陣勢的空鎧甲、破鼓、帥帳 ----------
  const LACQ = ['#1c0807', '#3c120d', '#651f16', '#8f3322', '#b85336', '#ec9860'], HIDE = ['#3a2216', '#6a4630', '#977050', '#bf9a70', '#dfc294', '#f8e6bc'], BST = ['#190d0c', '#32201c', '#4f352d', '#705044', '#94705c', '#c49c7c'], HOT6 = ['#34150b', '#6c2c10', '#a85018', '#dc8430', '#f8b858', '#ffe8b0'], CLOTH6 = ['#2c1613', '#563529', '#835c46', '#ab8062', '#d0a884', '#f4d8ae'];
  const firePal = (pal, fire, o) => mixPal((x, y) => (bay4(x, y) < fire(x, y) ? HOT6 : pal), o);
  // 血月：坑坑疤疤的月面、幾條薄雲從前面飄過去
  P.redMoon = (g, x, y, r, o = {}) => {
    if (P.wet) return P.rainSky(g, { x, y, rad: r, c: '#f69a70' });
    const { seed = 2 } = o, C = ['#5a1a16', '#8c3224', '#bc4c32', '#e27048', '#f69a70', '#ffcca4'], K = [[-0.3, -0.34, 0.2], [0.34, 0.1, 0.26], [-0.1, 0.42, 0.18], [0.1, -0.56, 0.12], [-0.6, 0.12, 0.14], [0.52, -0.38, 0.12], [0.24, 0.62, 0.1]];
    P.ditherGlow(g, x, y, r * 2.7, '#a83420', 0.36); P.ditherGlow(g, x, y, r * 1.6, '#e0583a', 0.42);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = i / r, v = j / r, d = u * u + v * v; if (d > 1) continue; let t = 0.72 - (u + v) * 0.16 - d * d * 0.24; const m = N(u * 2.1 + 9, v * 2.1 + 9, seed) * 0.7 + N(u * 6 + 9, v * 6 + 9, seed + 1) * 0.3; if (m > 0.54) t -= 0.24; t += (N(u * 9 + 20, v * 9 + 20, seed + 2) - 0.5) * 0.2; for (const [a, b, q] of K) { const e = Math.hypot(u - a, v - b) / q; if (e < 1) t += e > 0.72 ? ((u - a) + (v - b) > 0 ? 0.16 : -0.06) : -0.13; } dot(g, x + i, y + j, pick(C, cl(t, 0, 0.99), x + i, y + j)); }
    for (const [dy, w, x0] of [[r * 0.36, r * 2.6, -r * 1.7], [r * 0.62, r * 1.9, -r * 0.4], [-r * 0.1, r * 1.1, r * 0.3]]) for (let i = 0; i < w; i++) { const k = Math.sin(i / w * Math.PI), h = Math.max(1, R0(k * 2.6 * N(i * 0.1, dy + 9, seed))); for (let j = 0; j < h; j++) if (k > 0.24 || (i + j) & 1) dot(g, R0(x + x0 + i), R0(y + dy + j), j === 0 ? '#7c2a24' : '#4c1614'); }
  };
  // 遠處的木頭望樓：四根柱子、交叉的斜撐、圍欄、瓦頂；(x, y) 腳底中央
  P.watchTower = (g, x, y, s = 1, o = {}) => {
    const { seed = 1, broken, fire = () => 0 } = o, W = ['#140908', '#2a1512', '#45261d', '#663b2b', '#8c5842', '#b88062'], tile = (u) => (Math.abs(((u / 3) % 1 + 1) % 1 - 0.5) < 0.2 ? -0.2 : 0.06), A = { seed, shade: 0.04 };
    P.shadow(g, x + 3, y, 18 * s, 3, 0.5);
    P.sculpt(g, x, y, s, [['c', -5, 0, 1, -4, -34, 1, 0], ['c', 6, 0, 1, 5, -34, 1, 0], ['c', -11, 0, 1.7, -8, -36, 1.5, 3], ['c', 11, 0, 1.7, 8, -36, 1.5, 3], ['c', -10.6, -4, 1, 8.6, -20, 1, 4], ['c', 10.6, -4, 1, -8.6, -20, 1, 4], ['c', -9.4, -20, 1, 8, -34, 1, 4], ['b', -10, -21, 10, -19, 4.4, 0.8],
      ['b', -14, -38, 14, -34.6, 5, 1], ['c', -13, -38, 1, -13, -46, 1, 5], ['c', 13, -38, 1, 13, -46, 1, 5], ['b', -13, -45, 13, -43.4, 5.4, 0.7], ['c', -9, -38, 1.3, -9, -55, 1.3, 3], ['c', 9, -38, 1.3, 9, -55, 1.3, 3], ['c', -4, -38, 0.7, -4, -44, 0.7, 5], ['c', 4, -38, 0.7, 4, -44, 0.7, 5]], ...firePal(W, fire, A));
    P.sculpt(g, x, y, s, [['p', broken ? [[-19, -52], [6, -53], [10, -56], [8, -62], [-7, -64], [-12, -58]] : [[-19, -52], [19, -52], [12, -58], [7, -64], [-7, -64], [-12, -58]], 4, 5, 0.7, { tex: tile }], ['c', -8, -64.6, 1.3, 8, -64.6, 1.3, 9], ['c', -18, -52.6, 1.1, -21.4, -55, 0.8, 9]].concat(broken ? [] : [['c', 18, -52.6, 1.1, 21.4, -55, 0.8, 9]]), ...firePal(['#160b10', '#2b1a22', '#442c34', '#614248', '#86605e', '#b48a7c'], fire, A));
  };
  // 一列空鎧甲：人早就不在了，鎧甲還撐在木樁上，按原來的陣勢排著。L [[x, 腳底 y, 長矛偏哪邊]…]
  const ARMOR = ['.....h.....', '....HhH....', '...HHhhh...', '..HHHhhhh..', '...HkkkH...', '...hkkkh...', '..SSrrrss..', '.SSAAAaass.', '.SAaAaAaas.', '.sAAAAAaas.', '..AaAaAaa..', '..rrgrrrr..', '..AAaAaaa..', '.AaAaAaaaa.', '.AAaAaAaaa.', '.a.aA.aa.a.', '....PP.....', '....Pp.....', '....Pp.....'];
  P.emptyArmor = (g, L, o = {}) => {
    const { dim = 0, fire = () => 0, seed = 1 } = o, m = (c) => (dim ? P.mix(c, '#2a100e', dim) : c), C = { h: '#574a4a', H: '#96857c', k: '#0c0505', S: '#8a7a70', s: '#4a3c3a', A: '#8a4430', a: '#532720', r: '#7a5626', g: '#d8a848', P: '#6c4830', p: '#3a2216' }, C2 = {}; for (const k in C) C2[k] = m(C[k]);
    L.forEach(([x, y, d], i) => {
      const lean = H(i, 3, seed) < 0.3 ? 1 : 0; P.shadow(g, x + 2, y, 7, 2, 0.5); const px = x + d * 7; for (let j = 0; j < 33; j++) { const X = px + (H(i, 5, seed) > 0.6 ? R0(j * 0.06 * d) : 0), Y = y - j; if (j > 27) { const w = j > 31 ? 0 : 1; for (let k = -w; k <= w; k++) dot(g, X + k, Y, m(k < 0 ? '#f0e4dc' : k ? '#6c6468' : '#b8acaa')); } else if (j > 24) { dot(g, X - 1, Y, m('#c83c28')); dot(g, X, Y, m('#8c2018')); dot(g, X + 1, Y, m('#5c1410')); } else { dot(g, X, Y, m('#8a5c3c')); dot(g, X + 1, Y, m('#2c1610')); } }
      P.rows(g, x - 5 + lean, y - 19, ARMOR, C2, d < 0); if (fire) for (let j = 0; j < 19; j++) for (let k = 0; k < 11; k++) { const q = d < 0 ? ARMOR[j][10 - k] : ARMOR[j][k]; if (q === '.' || q === 'k') continue; const X = x - 5 + lean + k, Y = y - 19 + j; if (bay4(X, Y) < fire(X, Y) * 0.8) dot(g, X, Y, P.mix(C2[q], '#ff9a48', 0.5)); }
    });
  };
  // 兩層的石臺：正面刻一排雲紋，邊角缺了幾塊。cx 中間、y0 檯面、[[半寬, 高]…]
  P.drumBase = (g, cx, y0, L, o = {}) => {
    const { seed = 3, fire = () => 0 } = o; let y = y0; P.shadow(g, cx + 5, y0 + L.reduce((a, q) => a + q[1], 0) + 1, L[L.length - 1][0] + 6, 4, 0.66);
    L.forEach(([w, h], k) => { for (let j = 0; j < h; j++) for (let x = cx - w; x < cx + w; x++) {
      const e = Math.min(x - cx + w, cx + w - 1 - x), Y = y + j; if (e < 3 && H(x >> 1, Y >> 1, seed + k) > 0.8) continue; let t;
      if (j < 2) t = (j ? 0.68 : 0.92) + (N(x * 0.2, k, seed) - 0.5) * 0.4; else if (j === 2) t = 0.1; else { const bw = 20, u = (((x - cx + (k & 1) * bw / 2) % bw) + bw) % bw - bw / 2, v = Y - (y + 2 + (h - 2) / 2), d = Math.hypot(u, v * 1.3), a = Math.atan2(v, u); t = 0.42 + (N(x * 0.16, Y * 0.2, seed) - 0.5) * 0.36 - j / h * 0.1; if (Math.abs(u) > bw / 2 - 1) t = 0.1; else if (d < 8) t += Math.sin(d * 1.5 + a) > 0.1 ? 0.14 : -0.16; if (j === h - 1) t -= 0.24; } t -= (x - cx) / w * 0.08 + (e < 1 && x > cx ? 0.2 : 0);
      const f = fire(x, Y); dot(g, x, Y, pick(bay4(x, Y) < f ? HOT6 : BST, cl(t, 0, 0.99), x, Y)); } y += h; });
  };
  // 夔牛大鼓：紅漆鼓身釘一圈銅釘，鼓皮發黃、太極磨掉了一些，右下角裂開一道口子；架子兩頭是銅獸頭。(cx, cy) 鼓面中心、r 半徑、yb 架子腳
  const DRAKE = [['p', [[-13, -10], [-10, -19], [-4, -24], [3, -23], [9, -19], [14, -18], [16, -15], [13, -13], [4, -12], [1, -9], [4, -5], [11, -4], [10, -1], [2, 1], [-10, 1]], 3, 6, 0.8], ['e', 0, -19, 3.2, 2.6, 8, 3], ['c', -3, -23, 2, -12, -30, 1, 7], ['c', -5, -19, 2, -13, -23, 1.2, 7], ['e', 13.6, -17, 2.2, 1.8, 6, 2.4]];
  P.warDrum = (g, cx, cy, r, o = {}) => {
    const { yb = cy + r + 2, seed = 3, fire = () => 0 } = o, a = r + 6, q = r / 26, A = { seed, shade: 0.04 };
    P.ditherGlow(g, cx, cy, r * 1.5, '#ff6a3a', 0.22);
    P.sculpt(g, cx, cy, 1, [['b', -a - 5, yb - cy - 4, -a + 6, yb - cy, 2, 1.2], ['b', a - 6, yb - cy - 4, a + 5, yb - cy, 2, 1.2], ['c', -a, yb - cy - 3, 3.4 * q, -a + 1, -r - 5, 3 * q, 3], ['c', a, yb - cy - 3, 3.4 * q, a - 1, -r - 5, 3 * q, 3], ['c', -a - 5, -r - 5, 2.9 * q, a + 5, -r - 5, 2.9 * q, 5], ['b', -a, r - 1, a, r + 2.4, 1, 1], ['c', -a, r * 0.2, 1.8, -r * 0.86, r * 0.7, 1.5, 4], ['c', -r * 0.86, r * 0.7, 1.5, -a + 1, r * 0.96, 1.5, 4], ['c', a, r * 0.2, 1.8, r * 0.86, r * 0.7, 1.5, 4], ['c', r * 0.86, r * 0.7, 1.5, a - 1, r * 0.96, 1.5, 4]], ...firePal(LACQ, fire, A));
    const B = []; for (const s of [-1, 1]) for (const b of [-r * 0.62, r * 0.05, r * 0.8]) B.push(['b', s * a - 4 * q, b, s * a + 4 * q, b + 3, 7, 1]); for (const u of [-0.42, 0, 0.42]) B.push(['b', u * a * 1.4 - 2, -r - 8.4, u * a * 1.4 + 2, -r - 1.8, 9, 0.8]); P.sculpt(g, cx, cy, 1, B, ...firePal(BRZ, fire, A)); for (const s of [-1, 1]) P.sculpt(g, cx + s * (a + 5), cy - r - 1, 0.46 * q + 0.04, DRAKE, BRZ, { seed: 3, flip: s, light: 1.16, lines: [[[-1, -19], [1.6, -19], 0.7]] });
    for (let j = -r - 1; j <= r + 5; j++) for (let i = -r - 1; i <= r + 7; i++) {
      const x = cx + i, y = cy + j, d = Math.hypot(i, j), d1 = Math.hypot(i - 5 * q, j - 3 * q); if (d > r) { if (d1 <= r) { const t = 0.34 - (d - r) * 0.05 + (N(x * 0.2, y * 0.2, seed) - 0.5) * 0.2 + (j > 0 ? fire(x, y) * 0.3 : 0); dot(g, x, y, pick(d1 > r - 1.6 ? BRZ : LACQ, cl(t, 0, 0.99), x, y)); } continue; }
      const l = (-i - j) / (d + 0.01) / 1.414, an = Math.atan2(j, i), rs = r * 0.8; let t, pal = LACQ;
      if (d > rs) { const f = (d - rs) / (r - rs); t = f > 0.8 ? 0.42 + l * 0.4 : f < 0.16 ? 0.08 : 0.5 + l * 0.18 + (N(x * 0.24, y * 0.24, seed + 1) - 0.5) * 0.3; }
      else {
        pal = HIDE; const n = N(x * 0.1, y * 0.1, seed + 2), k = i / r, m = j / r; t = 0.76 - (k + m) * 0.1 + (n - 0.5) * 0.4 + (N(x * 0.4, y * 0.34, seed + 3) - 0.5) * 0.16; if (rs - d < 2.6) t -= 0.28 - (rs - d) * 0.06; if (n > 0.68) t -= 0.12;
        const c = r * 0.42, wear = N(x * 0.3, y * 0.3, seed + 4) > 0.77; if (Math.abs(d - r * 0.6) < 0.6 && !wear) { pal = LACQ; t = 0.5; } else if (Math.abs(d - r * 0.68) < 0.7 && Math.cos(an * 16) > 0.5) { pal = LACQ; t = 0.55; }
        else if (d < c && !wear) { const up = Math.hypot(i, j + c / 2), dn = Math.hypot(i, j - c / 2), dk = dn < c / 2 ? dn > 1.7 * q : up < c / 2 ? up <= 1.7 * q : i > 0; pal = LACQ; t = (dk ? 0.24 : 0.66) + (N(x * 0.5, y * 0.5, seed + 5) - 0.5) * 0.3 + l * 0.04; }
        // 裂開的口子：黑洞洞的，下緣翻起一片
        const p0 = 0.16, L = 0.62, u = ((k - p0) * 0.62 + (m - 0.1) * 0.78) / L, v = (k - p0) * 0.78 - (m - 0.1) * 0.62, w = u > 0 && u < 1 ? (0.025 + Math.sin(u * Math.PI) * 0.075) * (0.7 + N(u * 7, 4, seed + 6) * 0.7) : 0; if (w && Math.abs(v) < w) { pal = LACQ; t = v > w * 0.4 ? 0.22 : 0.02; } else if (w && v < 0 && v > -w - 0.04) { pal = HIDE; t = 0.99; } else if (w && v > 0 && v < w + 0.05) { pal = HIDE; t = 0.2; } else if (u > -0.6 && u < 0 && Math.abs(v - Math.sin(u * 14) * 0.04) < 0.024 || u > 0.3 && u < 0.5 && v < 0 && v > -0.34 && Math.abs(u - 0.36 + v * 0.3) < 0.024) { pal = HIDE; t = 0.1; }
      }
      if (bay4(x, y) < fire(x, y) * (j > -r * 0.2 ? 0.9 : 0.4)) pal = pal === HIDE ? ['#5a2c16', '#96542a', '#cc8444', '#f0b468', '#ffd890', '#fff4d0'] : HOT6; dot(g, x, y, pick(pal, cl(t, 0, 0.99), x, y));
    }
    const n = R0(r * 1.05); for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, X = R0(cx + Math.cos(an) * r * 0.905 - 0.5), Y = R0(cy + Math.sin(an) * r * 0.905 - 0.5); dot(g, X + 1, Y + 1, '#2a120a'); dot(g, X + 1, Y, BRZ[4]); dot(g, X, Y + 1, BRZ[3]); dot(g, X, Y, '#fff0b8'); }
  };
  // 帥帳的帳頂、帳牆：粗布一片一片縫起來，順著繩子往下垂，補過的地方看得到針腳；簷下一圈紅底鋸齒邊
  const tentCloth = (g, fire, seed) => {
    const put = (x, y, pal, t) => dot(g, x, y, pick(bay4(x, y) < fire(x, y) ? (pal === CLOTH6 ? ['#4c2412', '#8c4c26', '#c47c40', '#eeac60', '#ffd488', '#fff2c4'] : HOT6) : pal, cl(t, 0, 0.99), x, y));
    // 兩邊的帳牆：直的褶子、一條一條的縫線，下緣沾了泥
    for (const [a, b, s] of [[130, 160, 1], [240, 270, -1]]) for (let y = 88; y < 141; y++) { const w = R0((y - 88) * 0.06); for (let x = a - (s > 0 ? w : 0); x < b + (s < 0 ? w : 0); x++) {
      const f = Math.sin(x * 0.74 + N(x * 0.09, y * 0.03, seed) * 3.4), n = N(x * 0.24, y * 0.06, seed + 1), e = (y - 88) / 53; let t = 0.46 + f * 0.2 + (n - 0.5) * 0.34 + (N(x * 0.6, y * 0.6, seed + 2) - 0.5) * 0.12 - (s < 0 ? 0.08 : 0) - (y < 97 ? 0.26 - (y - 88) * 0.026 : 0); if (y === 112 || y === 113) t += y === 112 ? -0.2 : 0.1; if ((y === 111 || y === 114) && x % 4 < 2) t -= 0.16; const mud = e * 1.1 + (N(x * 0.12, y * 0.12, seed + 3) - 0.5) * 0.7; if (mud > 0.94) t -= (mud - 0.94) * 1.1 + 0.06; put(x, y, CLOTH6, t); } }
    // 帳頂
    for (let x = 122; x < 279; x++) {
      const d = Math.max(0, Math.abs(x - 200) - 25) / 53, top = R0(44 + 41 * Math.pow(d, 0.74) - Math.pow(d, 6) * 3), bot = R0(89 - Math.sin((x - 122) / 156 * Math.PI) * 1.5 - Math.pow(d, 6) * 3), z = (x - 122) % 8, dn = z < 4 ? z : 7 - z;
      for (let y = top; y < bot; y++) {
        const v = (y - top) / Math.max(1, bot - top), sx = 200 + (x - 200) * (0.36 + 0.64 * (1 - (y - 44) / 45 * 0.62)), q = ((sx / 11) % 1 + 1) % 1, e = Math.abs(q - 0.5);
        let t = 0.58 + (x < 200 ? 0.06 - d * 0.08 : -0.08 - d * 0.14) + (0.5 - q) * 0.2 + (N(sx * 0.2, y * 0.06, seed + 4) - 0.5) * 0.4 + (N(x * 0.5, y * 0.5, seed + 5) - 0.5) * 0.14 - v * 0.08 + Math.sin(y * 0.55 + sx * 0.12) * 0.05 * v; if (e < 0.05) t = 0.12; else if (e < 0.12 && y % 4 < 2) t -= 0.2; if (y - top < 2) t += 0.26; if (y > bot - 3) t -= 0.2; const st = N(x * 0.07, y * 0.1, seed + 6); if (st > 0.66) t -= (st - 0.66) * 1.2; put(x, y, CLOTH6, t);
      }
      for (let j = 0; j < 5 + dn; j++) put(x, bot + 1 + j, LACQ, 0.52 - (x < 200 ? 0 : 0.08) - j * 0.03 + Math.sin(x * 0.8) * 0.12 + (j === 0 ? -0.2 : 0)); put(x, bot, BRZ, 0.74 + (x & 1) * 0.12); put(x, bot + 5 + dn, BRZ, z === 3 || z === 4 ? 0.98 : 0.66); if (z === 3) { put(x, bot + 3, BRZ, 0.9); put(x, bot + 9, BRZ, 0.6); put(x, bot + 10, LACQ, 0.8); } if (bot < 95) { g.save(); g.globalAlpha = 0.4; if ((x < 160 || x > 240)) { dot(g, x, bot + 7 + dn, '#0c0505'); dot(g, x, bot + 8 + dn, '#0c0505'); } g.restore(); }
    }
    for (const [x, y, w, h] of [[149, 72, 9, 7], [235, 64, 8, 6], [213, 78, 7, 5], [170, 60, 6, 5]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i, j, h - 1 - j); put(x + i, y + j, CLOTH6, e === 0 ? ((i + j) % 2 ? 0.1 : 0.62) : 0.5 - i / w * 0.1 + (N(x + i * 0.3, y + j * 0.3, 3) - 0.5) * 0.24); }
    P.sculpt(g, 200, 43, 1, [['c', -28, 0, 2.2, 28, 0, 2.2, 3]], WOOD6, { seed: 2, light: 1.1 }); P.sculpt(g, 200, 43, 1, [['e', -29, 0, 3, 3.4, 4, 3], ['e', 29, 0, 3, 3.4, 4, 3], ['p', [[-30.6, -2], [-29, -9], [-27.4, -2]], 4, 1.4, 1], ['p', [[30.6, -2], [29, -9], [27.4, -2]], 4, 1.4, 1], ['b', -9, -3, -6, 3, 5, 1], ['b', 6, -3, 9, 3, 5, 1]], BRZ, { seed: 2, light: 1.2 });
  };
  // 帳子裡面：關防圖、空的兵器架、唯一一張椅子、鋪紅布的帥案（案上什麼都沒有）、空的令箭筒、修兵器的小爐子、一疊樹皮
  const tentInside = (g, fire, seed) => {
    const put = (x, y, pal, t) => dot(g, x, y, pick(bay4(x, y) < fire(x, y) * 0.7 ? HOT6 : pal, cl(t, 0, 0.99), x, y)), box = (x0, y0, x1, y1, pal, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const t = f(x, y); if (t != null) put(x, y, pal, t); } };
    box(160, 90, 240, 140, LACQ, (x, y) => 0.06 + (y - 90) / 50 * 0.16 + Math.sin(x * 0.52 + 1) * 0.07 + (N(x * 0.16, y * 0.08, seed) - 0.5) * 0.24);
    box(160, 128, 240, 140, LACQ, (x, y) => { const w = 28 + (y - 128) * 1.2, d = Math.abs(x + 0.5 - 200); return d > w ? null : d > w - 2 || y === 128 ? 0.9 : (R0(d) + y * 2) % 9 < 2 ? 0.62 : 0.4 + (N(x * 0.3, y * 0.4, 4) - 0.5) * 0.3; });   // 地毯
    // 關防圖：山、河、兩個紅點
    box(172, 95, 197, 97, WOOD6, (x, y) => (y === 95 ? 0.9 : 0.4)); box(173, 97, 196, 114, PAPER6, (x, y) => 0.6 + (N(x * 0.2, y * 0.2, 6) - 0.5) * 0.5 - (x - 173) / 23 * 0.14 - (y > 111 ? 0.2 : 0)); box(172, 113, 197, 115, WOOD6, (x, y) => (y === 113 ? 0.8 : 0.3)); for (const [x, y] of [[176, 105], [181, 102], [186, 105]]) { BGX.line(g, x - 3, y + 2, x, y - 2, '#6c4c2c', 1); BGX.line(g, x, y - 2, x + 3, y + 2, '#6c4c2c', 1); } BGX.line(g, 175, 110, 184, 108, '#4c7488', 1); BGX.line(g, 184, 108, 193, 109, '#4c7488', 1); rr(g, 190, 101, 2, 2, '#c03424'); rr(g, 178, 107, 2, 1, '#c03424');
    // 空的兵器架
    box(207, 100, 236, 103, WOOD6, (x, y) => 0.8 - (y - 100) * 0.28 + (N(x * 0.2, y, 5) - 0.5) * 0.3); box(207, 113, 236, 116, WOOD6, (x, y) => 0.7 - (y - 113) * 0.26 + (N(x * 0.2, y, 6) - 0.5) * 0.3); for (const x of [208, 232]) box(x, 95, x + 3, 126, WOOD6, (a, y) => 0.74 - (a - x) * 0.24); for (const x of [214, 219, 224, 229]) { rr(g, x, 99, 2, 2, '#1a0b0a'); rr(g, x, 112, 2, 2, '#1a0b0a'); }
    // 椅子：高背，中間一塊雕花
    P.sculpt(g, 200, 128, 1, [['p', [[-9, 0], [-9, -24], [-6, -29], [6, -29], [9, -24], [9, 0]], 0, 2.6, 1], ['b', -10.6, -27, -8, 0, 2, 1], ['b', 8, -27, 10.6, 0, 2, 1], ['p', [[-5, -9], [-5, -20], [0, -24], [5, -20], [5, -9]], 2.4, 1.6, 1, { tex: (u, v) => (Math.sin(Math.hypot(u, v + 15) * 1.7 + Math.atan2(v + 15, u) * 2) > 0 ? 0.16 : -0.24) }]], LACQ, { seed: 3, light: 1.1 }); P.sculpt(g, 200, 128, 1, [['e', -9.3, -28.6, 2, 2.2, 4, 2], ['e', 9.3, -28.6, 2, 2.2, 4, 2], ['e', 0, -29.6, 3, 1.6, 4, 2]], BRZ, { seed: 3, light: 1.2 });
    // 帥案：木頭檯面刻著一道一道的痕，五道一組；紅布垂下來，金線繡一圈雲、下緣金穗
    for (let j = 0; j < 7; j++) box(175 - j, 120 + j, 225 + j, 121 + j, WOOD6, (x, y) => (j === 0 ? 0.95 : 0.76 - j * 0.02) + (N(x * 0.06, y * 1.3, 7) - 0.5) * 0.4); box(169, 127, 231, 129, WOOD6, (x, y) => (y === 127 ? 0.9 : 0.24));
    box(171, 129, 229, 140, LACQ, (x, y) => (y > 137 ? null : 0.56 + Math.sin(x * 0.6) * 0.16 - (y - 129) * 0.02)); box(171, 137, 229, 140, BRZ, (x, y) => (y === 137 ? 0.86 : x & 1 ? 0.66 - (y - 138) * 0.2 : 0.2)); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, k = 4.6 + Math.sin(a * 3) * 1.2; dot(g, R0(200 + Math.cos(a) * k * 1.3 - 0.5), R0(133 + Math.sin(a) * k * 0.7 - 0.5), BRZ[i % 3 ? 4 : 5]); } for (const x of [178, 222]) for (const [i, j] of [[0, 0], [1, -1], [2, 0], [1, 1]]) dot(g, x + i - 1, 133 + j, BRZ[4]);
    for (const [x, y] of [[177, 123], [186, 122]]) { for (let i = 0; i < 4; i++) { dot(g, x + i * 2, y, WOOD6[0]); dot(g, x + i * 2, y + 1, WOOD6[1]); dot(g, x + i * 2 + 1, y, WOOD6[5]); } BGX.line(g, x - 1, y + 1, x + 7, y, WOOD6[0], 1); }
    P.sculpt(g, 215, 124, 1, [['b', -4, -12, 4, 0, 3, 3]], WOOD6, { seed: 5, light: 1.1 }); for (let i = -3; i < 3; i++) { dot(g, 215 + i, 112, '#120807'); dot(g, 215 + i, 113, i < 0 ? '#120807' : '#2a1610'); } for (const y of [115, 121]) for (let i = -4; i < 4; i++) dot(g, 215 + i, y, BRZ[i < 0 ? 5 : 3]);   // 空的令箭筒
    P.sculpt(g, 166, 140, 1, [['b', -6, -12, 6, 0, 2, 2], ['b', -7, -13, 7, -11, 4, 1]], BST, { seed: 6 }); rr(g, 164, 133, 5, 7, '#120807'); rr(g, 165, 138, 3, 1, '#5c1c10'); rr(g, 166, 104, 1, 12, WOOD6[4]); P.sculpt(g, 166, 118, 1, [['b', -4, -4, 4, 0, 2, 1.2]], IRON6, { seed: 1 });
    for (const [x, y, w] of [[228, 137, 12], [229, 133, 11], [231, 129, 9]]) for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) put(x + i, y + j, WOOD6, [0.86, 0.6, 0.4, 0.06][j] + (H(i, j, x) - 0.5) * 0.4);   // 一疊樹皮
    // 撩起來、用金帶綁住的帳簾
    for (const s of [-1, 1]) for (let y = 91; y < 141; y++) { const k = y < 117 ? 1 - Math.pow((y - 91) / 26, 0.8) * 0.7 : 0.3 + (y - 117) / 24 * 0.18, w = R0(19 * k), x0 = s < 0 ? 159 : 241 - w; for (let i = 0; i < w; i++) { const f = Math.sin((s < 0 ? i : w - i) * (y < 117 ? 1 / k * 0.8 : 1.3) + 0.6); put(x0 + i, y, y > 115 && y < 119 ? BRZ : LACQ, y > 115 && y < 119 ? 0.8 - Math.abs(y - 117) * 0.16 - i / w * 0.2 : 0.5 + f * 0.24 + (N(x0 + i * 0.4, y * 0.08, 9) - 0.5) * 0.2); } if (y === 117) for (let j = 0; j < 7; j++) { const x = s < 0 ? 159 + (w >> 1) : 241 - (w >> 1); dot(g, x, 119 + j, BRZ[j < 2 ? 5 : 4]); dot(g, x + 1, 119 + j, BRZ[2]); } }
  };
  P.marshalTent = (g, o = {}) => {
    const { fire = () => 0, seed = 6 } = o; P.shadow(g, 206, 142, 88, 5, 0.6);
    for (const [x0, y0, x1, y1] of [[126, 90, 106, 143], [134, 92, 118, 139], [274, 90, 295, 143], [266, 92, 284, 139]]) { const n = Math.abs(y1 - y0); for (let i = 0; i < n; i++) { const x = R0(x0 + (x1 - x0) * i / n), y = y0 + i; dot(g, x + 1, y, '#1c0e0b'); dot(g, x, y, i % 3 ? '#9c7450' : '#d0a878'); } P.shadow(g, x1 + 2, y1 + 1, 4, 1.4, 0.6); P.sculpt(g, x1, y1 + 2, 1, [['c', 0, 0, 1.4, x1 < 200 ? -2 : 2, -8, 1.7, 2]], WOOD6, { seed: x1 }); }
    tentInside(g, fire, seed); tentCloth(g, fire, seed);
  };
  // 帥旗：旗桿和一折一折的旗面，中間一個「帥」字，金線滾邊，下緣磨破了幾個口
  P.marshalFlag = (g, x, y0, y1, o = {}) => {
    const { fire = () => 0 } = o; for (let y = y0; y < y1; y++) for (let i = 0; i < 3; i++) dot(g, x + i, y, pick(bay4(x + i, y) < fire(x + i, y) ? HOT6 : WOOD6, [0.86, 0.6, 0.16][i] + (N(i, y * 0.1, 2) - 0.5) * 0.3, x + i, y)); P.sculpt(g, x + 1.5, y0, 1, [['e', 0, 0, 2.6, 2.4, 2, 2], ['p', [[-2, -2], [0, -10], [2, -2]], 2, 1.4, 1]], BRZ, { seed: 1, light: 1.2 }); for (let j = 0; j < 5; j++) for (let i = -1; i < 4; i++) dot(g, x + i, y0 + 3 + j, pick(LACQ, 0.9 - i * 0.12 - (j === 4 ? 0.3 : 0) + ((i + j) & 1) * 0.1, i + 2, j));
    const W = 31, wv = (i) => R0(Math.sin(i * 0.3 + 1) * 1.5 * (i / W)); for (let i = 0; i < W; i++) { const k = Math.cos(i * 0.34 + 1), hh = 26 - (i > 23 ? R0(H(i >> 1, 4) * 8) : 0) - (H(i >> 1, 6) > 0.8 ? 2 : 0); for (let j = 0; j < hh; j++) { const X = x - 1 - i, Y = y0 + 5 + j + wv(i), e = Math.min(j, hh - 1 - j, i > W - 2 ? 0 : 9); if (j > 8 && N(i * 0.4, j * 0.4, 12) > 0.86) continue; if (e < 2) dot(g, X, Y, pick(BRZ, e ? 0.8 + k * 0.12 : 0.4, X, Y)); else dot(g, X, Y, pick(LACQ, 0.52 + k * 0.24 + (N(i * 0.3, j * 0.2, 5) - 0.5) * 0.26 - j / hh * 0.08, X, Y)); } }
    const b = Glyph201.bits('帥'); if (b) for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) if (b[j] >> (10 - i) & 1) { const px = x - 21 + i, q = wv(x - 1 - px); dot(g, px + 1, y0 + 13 + j + q, '#4a1610'); } if (b) for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) if (b[j] >> (10 - i) & 1) { const px = x - 21 + i, q = wv(x - 1 - px); dot(g, px, y0 + 12 + j + q, j < 5 ? '#fff0b8' : '#e8bc58'); }
  };
  // 早就熄了的灶坑：一圈燻黑的石頭、冷掉的灰和沒燒完的柴，旁邊翻倒一口空鐵鍋。s 1 鍋在右邊、-1 在左邊
  P.coldPit = (g, x, y, s = 1) => {
    P.shadow(g, x, y + 2, 17, 5, 0.5); for (let j = -5; j <= 5; j++) for (let i = -14; i <= 14; i++) { const d = Math.hypot(i / 14, j / 5); if (d < 1) dot(g, x + i, y + j, pick(['#0c0706', '#1c1412', '#342a27', '#574a45', '#80706a', '#aa9890'], cl(0.62 - d * 0.5 + (N(x + i * 0.4, y + j * 0.9, 3) - 0.5) * 0.7, 0, 0.99), x + i, y + j)); }
    for (const [a, b, c, d] of [[-7, 1, 5, -3], [-2, -3, 8, 2]]) { BGX.line(g, x + a, y + b + 1, x + c, y + d + 1, '#0c0605', 1); BGX.line(g, x + a, y + b, x + c, y + d, '#4a3428', 1); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.2, X = x + Math.cos(a) * 15, Y = y + Math.sin(a) * 5.4, w = 3.2 + H(i, 1, x) * 1.6; P.sculpt(g, X, Y, 1, [['e', 0, -1.4, w, 2.6 + H(i, 2, x), 0, 2.6]], ['#150d0b', '#2c201c', '#483831', '#69554b', '#8f7a6c', '#bba594'], { seed: i + 1 }); }
    const q = x + s * 27; P.shadow(g, q + 1, y + 4, 11, 2.6, 0.6); P.sculpt(g, q, y + 4, 1, [['e', 0, -5, 9, 5.4, 0, 6], ['c', -8 * s, -8, 1, -11 * s, -5, 1, 3], ['e', 8 * s, -5, 3, 6, 5, 1]], ['#0e0c0d', '#1e1b1d', '#343032', '#504a4b', '#746c6a', '#a89c96'], { seed: 4 }); for (let j = -5; j <= 5; j++) for (let i = -2; i <= 2; i++) if ((i / 2.6) ** 2 + (j / 5.4) ** 2 < 1) dot(g, R0(q + 9 * s + i), y - 1 + j, i * s < 0 ? '#2a2426' : '#0a0607');
  };
  // ---------- 後山礦坑：礦脈、鐵軌、礦車、靠著牆的工具 ----------
  // 岩壁裡的一小條礦脈：斜斜一串碎晶，kind 0 金、1 鐵藍、2 銅綠；靠燈的亮一點
  P.oreVein = (g, x, y, n, kind, o = {}) => {
    const { seed = x, lit = () => 0.4 } = o, C = [['#2c1a0a', '#6a4416', '#a8752a', '#e0b050', '#fff0b0'], ['#10181e', '#2c3c48', '#52697a', '#88a6b6', '#dcf4fa'], ['#0c1e1a', '#1e4438', '#38745e', '#5cb090', '#c4f8e0']][kind], d = H(seed, 1, 5) > 0.5 ? 1 : -1, L = []; let a = x, b = y;
    for (let i = 0; i < n; i++) { L.push([R0(a), R0(b), (H(i, 4, seed) > 0.62 ? 2.3 : 1.3) * (0.7 + Math.sin((i + 0.5) / n * Math.PI) * 0.5)]); a += 1.4 + H(i, 2, seed) * 4; b += d * (H(i, 3, seed) - 0.3) * 3.4; }
    for (const k of [1.3, 0]) for (const [X, Y, r] of L) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = Math.abs(i) * 0.9 + Math.abs(j) * 1.1 + (H(X + i, Y + j, 6) - 0.5) * 0.8; if (q > r + k) continue; const l = lit(X, Y); dot(g, X + i, Y + j, k ? C[0] : C[Math.max(1, Math.min(4, R0(2.2 - (i + j) * 0.8 + l * 0.9)))]); }
  };
  // 橫著過去的鐵軌：枕木往消失點 vx 斜一點，鐵軌上緣磨得發亮，釘子、鐵鏽、中間的碎石
  P.mineTrack = (g, y0, y1, o = {}) => {
    const { seed = 3, vx = 160, warm } = o, tie = ['#1a110a', '#352316', '#523823', '#735337', '#967250', '#bf9a72'], put = (x, y, pal, t) => { let c = pick(pal, cl(t, 0, 0.99), x, y); if (warm) c = two(c, t, x, y, warm(x, y), ['#24120a', '#4a2814', '#744220', '#a26634', '#d09450', '#ffd894']); dot(g, x, y, c); };
    for (let i = -2; i < 30; i++) { const X = i * 11.5 + (H(i, 1, seed) - 0.5) * 2, w = 6 + (H(i, 2, seed) > 0.7 ? 1 : 0), sk = (X - vx) * 0.0055; for (let y = y0 - 3; y < y1 + 6; y++) for (let k = 0; k < w; k++) { const x = R0(X + (y - y0) * sk + k); if (x < 0 || x > 319) continue; const e = y - y0 + 3, n = N(k * 0.9 + i * 7, y * 0.16, seed) - 0.5; let t = e === 0 ? 0.86 : y >= y1 + 4 ? 0.14 : 0.52 + n * 0.6 + (k === 0 ? 0.18 : k === w - 1 ? -0.26 : 0); if (H(i, 3, seed) > 0.82 && k > 2 && e < 7) t -= 0.3; put(x, y, tie, t); } for (let k = 0; k < w + 1; k++) { const x = R0(X + (y1 + 6 - y0) * sk + k) + 1; dot(g, x, y1 + 6, '#0e0806'); } }
    for (const y of [y0, y1]) for (let x = 0; x < 320; x++) { const r = N(x * 0.08, y, seed + 2) > 0.58; for (let j = 0; j < 4; j++) { const t = [0.8, 0.5, 0.32, 0.04][j] - (N(x * 0.05, 2, seed + 3) - 0.5) * 0.4; put(x, y + j - 1, r && j ? ['#1c0e0a', '#3a1e12', '#5e3420', '#84502e', '#a87244', '#c89a68'] : IRON6, t); } if (x % 80 === 37) { dot(g, x, y - 1, '#14161a'); dot(g, x, y, '#14161a'); dot(g, x, y + 1, '#14161a'); } }
    for (let i = -2; i < 30; i++) for (const y of [y0, y1]) { const x = R0(i * 11.5 + (H(i, 1, seed) - 0.5) * 2 + 1); dot(g, x, y + 2, IRON6[4]); dot(g, x + 4, y + 2, IRON6[3]); dot(g, x, y + 3, '#0e0806'); }
  };
  // 礦車：包鐵條的木車斗，裡面的石頭只裝了一半，夾著幾顆金礦；(x, y) 輪子底
  P.oreCart = (g, x, y, o = {}) => {
    const { warm = () => 0, seed = 4 } = o, WM = ['#24120a', '#4a2814', '#744220', '#a26634', '#d09450', '#ffd894'], CW = ['#160d09', '#2c1c12', '#483020', '#684832', '#8c6848', '#b89468'], pl = (u, v) => { const f = (((v + 40) % 5.4) + 5.4) % 5.4; return (f < 0.9 ? -0.3 : f < 1.9 ? 0.12 : 0) + (N(u * 0.12 + 40, v * 0.9 + 40, seed) - 0.5) * 0.36; }, by = (pal, A) => mixPal((a, b) => (bay4(a, b) < warm(a, b) ? WM : pal), A);
    P.shadow(g, x + 3, y, 27, 4, 0.66);
    for (const s of [-1, 1]) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j) < 4.4) dot(g, x + s * 10 + 3 + i, y - 6 + j, '#15161a');   // 後面那一對輪子
    for (let j = 0; j < 7; j++) for (let i = -19 + (6 - j >> 1); i < 20 + (6 - j >> 1); i++) dot(g, x + i, y - 31 + j, pick(['#0c0705', '#1c120c', '#302014', '#473020'], j < 1 ? 0.95 : 0.6 - j * 0.09 - (i + 19) / 80, x + i, j));   // 車斗裡面，後緣亮一條
    for (const [a, b, r, q] of [[-9.6, -33.6, 4.4, 0], [-14, -28, 5.2, 0], [-4.6, -28.6, 5, 1], [2.6, -26.4, 3.8, 0], [-17, -30.6, 3, 1], [7.4, -25.4, 2.8, 1]]) P.sculpt(g, x + a, y + b + 1, 1, [['p', [[-r, 1], [-r * 0.8, -r * 0.7], [-r * 0.1, -r], [r * 0.8, -r * 0.6], [r, 1.6], [0, r * 0.7]], 0, r * 0.7, 1]], q ? ['#1e1814', '#3c322a', '#5e5044', '#857462', '#ac9a84', '#d8c8b0'] : ['#14181e', '#2a323c', '#465260', '#687888', '#94a4b2', '#ccd8e0'], { seed: r * 7, light: 1.1 }); for (const [a, b] of [[-14, -29], [-9, -34], [-4, -30], [-17, -31], [3, -27], [-11, -31]]) { dot(g, x + a, y + b, '#fff0a8'); dot(g, x + a + 1, y + b, '#e0a83c'); dot(g, x + a, y + b + 1, '#a87024'); }
    P.sculpt(g, x, y, 1, [['p', [[-20, -25], [20, -25], [16, -8], [-16, -8]], 0, 1.6, 1, { tex: pl }], ['b', -14, -9, 14, -6.4, 1, 1]], ...by(CW, { seed }));
    P.sculpt(g, x, y, 1, [['b', -21, -26.4, 21, -24, 3, 1], ['p', [[-18.6, -25], [-15.4, -25], [-13, -8], [-15.6, -8]], 2, 0.8, 1], ['p', [[18.6, -25], [15.4, -25], [13, -8], [15.6, -8]], 2, 0.8, 1], ['b', -1.6, -25, 1.6, -8, 2, 0.8], ['b', 15, -13.4, 22, -11, 1, 0.8], ['e', 23, -12.2, 2, 2.4, 1, 1.4]], ...by(IRON6, { seed: 2, light: 0.72 })); for (const [a, b] of [[-17, -22], [-15.6, -15], [-14.4, -10], [0, -22], [0, -15], [0, -10], [17, -22], [15.6, -15], [14.4, -10]]) { dot(g, R0(x + a), y + b, IRON6[5]); dot(g, R0(x + a), y + b + 1, IRON6[0]); }
    for (const s of [-1, 1]) { const X = x + s * 10, Y = y - 5; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j), a = Math.atan2(j, i); if (d > 5.4) continue; if (d > 3.6 || d < 1.7 || Math.abs(Math.sin(a * 2 + 0.4)) * d < 1) dot(g, X + i, Y + j, pick(IRON6, cl(0.52 - (i + j) / (d + 0.1) * 0.22 + (d < 1.7 ? 0.12 : 0), 0, 0.99), X + i, Y + j)); else dot(g, X + i, Y + j, '#120c0a'); } }
  };
  // 靠牆的工具：十字鎬、鏟子。(x, y) 柄尾、h 多長、往右歪多少
  P.pitTool = (g, kind, x, y, h, lean, o = {}) => {
    const { warm = () => 0 } = o; for (let i = 0; i < h + 2; i++) { const X = R0(x + lean * i / h), Y = y - i; dot(g, X + 2, Y + 1, '#0a0605'); dot(g, X, Y, pick(WOOD6, 0.8 + warm(X, Y) * 0.2, X, Y)); dot(g, X + 1, Y, WOOD6[2]); } const X = R0(x + lean), Y = y - h;
    if (kind === 'pick') P.sculpt(g, X, Y + 2, 1, [['c', 0, 0, 1.8, -8, 2.6, 0.7, 2], ['c', 0, 0, 1.8, 8, 1.4, 0.7, 2], ['b', -2, -2.4, 2.4, 2.4, 3, 1]], IRON6, { seed: 3, light: 1.3 }); else P.sculpt(g, X, Y, 1, [['p', [[-3.6, 0], [4, 0], [3.6, -8], [0.4, -11], [-3, -8]], 0, 2, 1]], IRON6, { seed: 4, light: 1.3 });
  };
  // ---------- 地心熔爐：比樓還高的古銅丹爐 ----------
  // 三隻獸足、雲雷紋的爐身，正面一張饕餮，張開的大嘴就是爐口；爐蓋上一圈雲形的洞，全都透著火光。(cx, y) 腳底中央，高 96
  const FURN = ['#120b13', '#261a26', '#403038', '#634d4c', '#907567', '#ccae8a'], FMAGMA = ['#4a0f08', '#8a200b', '#cc4210', '#f47a1e', '#ffb83c', '#fff0a8'], FURM = [0.36, 0.72].map((k) => FURN.map((c, i) => P.mix(c, HOT6[i], k)));
  const both = (L) => [...L, ...L.map((p) => { const q = p.slice(); if (q[0] === 'e') q[1] = -q[1]; else if (q[0] === 'c') { q[1] = -q[1]; q[4] = -q[4]; } else if (q[0] === 'b') { q[1] = -p[3]; q[3] = -p[1]; } else q[1] = q[1].map(([a, b]) => [-a, b]); return q; })];
  // 饕餮的臉：鼻子在 (0, 0)，左右對稱；縮成 0.86 倍貼在爐肚上
  const TAOTIE = [['e', 0, 0, 6.4, 4.4, 30, 4], ['p', [[0, -18], [4.4, -12], [0, -6], [-4.4, -12]], 27, 2, 1], ...both([['e', -4.6, 1.2, 2.8, 2.3, 32, 2.2], ['e', -13, -5.4, 6, 5.2, 24, 4], ['c', -5, -8.8, 2.2, -21, -12.4, 1.6, 28],
    ['c', -8, -12, 2.8, -21, -17.4, 2.5, 26], ['c', -21, -17.4, 2.5, -29, -12.4, 2.1, 22], ['c', -29, -12.4, 2.1, -26, -7, 1.3, 22],                          // 往外捲的角
    ['c', -4, 3, 2.4, -14, 1.6, 2.5, 28], ['c', -14.4, 1.6, 2.6, -17, 9.6, 2.5, 26], ['c', -17, 9.6, 2.5, -12, 18, 2.5, 26], ['c', -12, 18, 2.5, 0, 19.6, 2.7, 28],   // 嘴唇一圈
    ['c', -22, -1.4, 2.2, -31, 1.6, 2, 21], ['c', -31, 1.6, 2, -31, 8.6, 1.8, 19.4], ['c', -31, 8.6, 1.8, -25, 9.6, 1.4, 22]])].map((p) => { const k = 0.86, q = p.slice(); if (q[0] === 'p') q[1] = q[1].map(([a, b]) => [a * k, b * k]); else { const n = q[0] === 'e' ? 5 : 7; for (let i = 1; i < n; i++) q[i] *= k; } return q; });
  P.earthFurnace = (g, cx, y, o = {}) => {
    const { seed = 3, light = () => 0 } = o, inB = (u, v, k = 1) => Math.pow(u / 36, 2) + Math.pow((v + 43) / 27, 2) < k;
    // 斜方格裡一顆一顆的乳釘，跟著爐身的弧度，越靠邊越密；爐肚上下各一道凸起的弦紋
    const belly = (u, v) => { if (v > -20) return -0.04; if (v > -23) return v > -22 ? -0.2 : 0.22; if (v < -63) return 0; if (v < -60) return v < -61 ? 0.2 : -0.18; const w = 36 * Math.sqrt(Math.max(0.04, 1 - Math.pow((v + 43) / 27, 2))), a = Math.asin(cl(u / w, -1, 1)) * 34 + 200, r = Math.floor((v + 60) / 4.6), q = (((a + (r & 1) * 4.6) % 9.2) + 9.2) % 9.2 - 4.6, h = (v + 60) - r * 4.6 - 2.3, d = Math.hypot(q, h * 1.1); return d < 2 ? (q + h < -0.4 ? 0.3 : q + h > 1.2 ? -0.16 : 0.1) : d < 2.9 ? -0.22 : 0.02; };
    const lid = (u, v) => (v > -73.4 ? 0 : v > -74.6 ? -0.24 : (Math.abs(((u / Math.sqrt(Math.max(0.05, 1 - Math.pow((v + 71) / 17, 2))) + 60) % 9) - 4.5) < 0.6 ? -0.16 : 0));
    const parts = [['e', 0, -43, 36, 27, 0, 27, { tex: belly }], ['p', [[-26, -71], [26, -71], [30, -58], [-30, -58]], 2, 12, 1], ['c', -30, -69.4, 3.6, 30, -69.4, 3.6, 20], ['p', [[-27, -70], [-25, -77], [-18, -82], [-8, -85], [8, -85], [18, -82], [25, -77], [27, -70]], 8, 14, 0.9, { tex: lid }], ['b', -6, -88, 6, -84, 22, 1.4], ['e', 0, -91.4, 4.4, 4.4, 24, 4.4],
      ['c', 0, -17, 6, 0, -8, 4.6, 24], ['e', 0, -3.4, 6.8, 3.8, 26, 3], ['e', 0, -1.4, 2, 1.8, 30, 1.6], ['e', 0, -14, 4.6, 3.6, 30, 3],                  // 中間那隻獸足
      ...both([['c', -25, -23, 7.4, -30, -11, 5, 14], ['c', -30, -11, 5, -28.4, -3.6, 4.2, 14], ['e', -29, -3, 6.8, 3.7, 17, 3], ['e', -33.4, -1.6, 2, 1.8, 19, 1.6], ['e', -29, -1.2, 2, 1.8, 20, 1.6], ['e', -24.8, -1.6, 2, 1.8, 19, 1.6], ['e', -27.6, -22, 5.4, 4, 21, 3], ['e', -4.4, -1.8, 2, 1.8, 29, 1.6],
        ['c', -29, -70, 2.8, -34, -80, 2.6, 6], ['c', -34, -80, 2.6, -32, -87, 2.4, 6], ['c', -32, -87, 2.4, -26, -86, 2.2, 6], ['c', -26, -86, 2.2, -24.4, -72, 2.2, 6]]), ...shiftP(TAOTIE, 0, -44)];   // 往外撇的爐耳、饕餮
    const hot = (a, b) => { const u = a - cx, v = b - y; return Math.max(cl(1 - Math.hypot(u * 0.9, v + 33) / 24, 0, 1), cl((v + 24) / 26, 0, 1) * 0.7, cl((Math.abs(u) - 25) / 15, 0, 1) * 0.62 * (v < -20 ? 1 : 0.6), v < -68 ? cl(1 - Math.abs(v + 78) / 9, 0, 1) * 0.36 : 0, light(a, b)); };
    P.sculpt(g, cx, y, 1, parts, ...mixPal((a, b) => { const k = Math.floor(cl(hot(a, b) * 1.2, 0, 0.99) * 3 + bay4(a, b)); return k < 1 ? FURN : k > 2 ? HOT6 : FURM[k - 1]; }, { seed, light: 1.06 }));
    // 爐頸一圈回紋
    const KEY = ['111111.', '1....1.', '1.11.1.', '1.1..1.', '1.1111.']; for (let i = -27; i <= 27; i++) for (let j = 0; j < 7; j++) { const a = Math.asin(i / 30) * 26 + 70, e = 0.66 - (i + 27) / 54 * 0.34, r = j - 1; dot(g, cx + i, y - 66 + j, pick(FURN, j === 0 ? e + 0.16 : j === 6 ? 0.08 : KEY[r][Math.floor(a) % 7] === '1' ? e : 0.1, cx + i, y + j)); }
    // 爐口：裡面越往下越亮，上下兩排獠牙，火從牙縫裡竄出來
    for (let j = 0; j < 12; j++) { const hw = j < 5 ? 10.4 + j * 0.5 : 12.8 - (j - 5) * 0.66; for (let i = -Math.floor(hw); i <= Math.floor(hw); i++) dot(g, cx + i, y - 40 + j, pick(FMAGMA, cl(1.02 - Math.hypot(i / 15, (j - 12) / 13) * 0.9 + (H(i, j, 4) - 0.5) * 0.1, 0, 0.99), cx + i, y + j)); }
    P.fire(g, cx, y - 29, 18, 9, ['#d8440e', '#ff8a24', '#ffc850', '#fff4b8']);
    for (const [i, w, h] of [[-10, 3, 6], [-6, 2, 3], [-3, 2, 3], [2, 2, 3], [5, 2, 3], [8, 3, 6]]) for (let k = 0; k < h; k++) for (let a = 0; a < w; a++) if (a >= (k * w / h) / 2 - 0.3 && a < w - (k * w / h) / 2 + 0.3) dot(g, cx + i + a, y - 40 + k, a === 0 ? '#ffe8b0' : k > h - 3 ? '#e08a3c' : '#c4a684');
    for (const i of [-8, -4, 4, 8]) for (let k = 0; k < 3; k++) dot(g, cx + i, y - 29 - k, k > 1 ? '#ffd890' : '#8a4c28');
    // 兩隻眼睛、額上的菱形、爐蓋的雲洞、寶珠
    for (const s of [-1, 1]) for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i / 3.2, j / 2.3); if (d < 1.02) dot(g, cx + s * 11 + i, y - 48 + j, i === 0 && Math.abs(j) < 2 ? '#7c2408' : d < 0.5 ? '#fff4b8' : d < 0.8 ? '#ffc048' : '#e8641c'); }
    for (const [a, b] of [[0, -56], [-1, -55], [0, -55], [1, -55], [0, -54], [0, -53]]) dot(g, cx + a, y + b, b === -55 && a === 0 ? '#fff4b8' : '#ff9a30');
    for (const [a, b, w] of [[-19, -76, 4], [-10, -78, 5], [0, -79, 6], [10, -78, 5], [19, -76, 4]]) for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) { if (j === 0 && (i === 0 || i === w - 1)) continue; if (j === 3 && i !== w >> 1 && i !== (w >> 1) - 1) continue; dot(g, cx + a - (w >> 1) + i, y + b + j, j === 0 ? '#ff8a24' : (i + j) % 3 ? '#ffc850' : '#fff4b8'); }
    dot(g, cx - 1, y - 93, '#fff4b8'); dot(g, cx - 2, y - 92, '#ffd070'); dot(g, cx, y - 92, '#ffd070');
    // 燒裂的地方：爐身幾道細縫透著紅光
    for (const [a, b, d, n] of [[-29, -36, 0.7, 11], [25, -33, -0.6, 9], [31, -53, -0.2, 6], [-33, -52, 0.1, 6], [12, -24, 0.7, 6], [-9, -23, -0.4, 5]]) { let X = a, Y = b; for (let k = 0; k < n; k++) { const e = k === 0 || k === n - 1; if (inB(X, Y, 0.94)) { dot(g, R0(cx + X) - 1, y + R0(Y), '#5c1408'); dot(g, R0(cx + X), y + R0(Y), e ? '#c84818' : k % 3 === 1 ? '#fff0a0' : '#ff9a34'); } X += d + (H(k, a, seed) - 0.5) * 1.6; Y += 1; } }
    P.ditherGlow(g, cx, y - 34, 20, '#ffb040', 0.2); P.ditherGlow(g, cx, y - 77, 26, '#ff9030', 0.2);
  };
  }
  // ---------- 水晶石窟、瓊花苑、百工蜂巢、素影林 ----------
  //   後山礦坑 q4、流霞仙島 w4b、偃師地宮 y4b、鏡淵 jy4b 用這一段。水晶和色光、銅蜂巢和蜜罐、一團一團的葉子和樹皮、瓊花、白鶴，別張也可以拿去用
  {
  const BZ = P.BRZ;
  // 照在石頭上的色光：L [[x, y, 橫半徑, 直半徑, 顏色, 多強]…]。照原本的明暗染上那個顏色，本來就亮的地方更亮，分六階用網點接起來；透明的地方不動，only(x, y) 只照哪裡
  P.tintLight = (g, L, o = {}) => {
    const { y0 = 0, y1 = 180, only, gain = 1.9, base = 0.14 } = o, im = g.getImageData(0, y0, 320, y1 - y0), d = im.data, n = 320 * (y1 - y0), A = new Float32Array(n * 4);   // A 每一格收到多少紅、綠、藍、總共多強
    for (const [lx, ly, rx, ry, c, k = 1] of L) {
      const [r, gg, b] = P.hex(c); for (let y = Math.max(y0, Math.ceil(ly - ry)); y < Math.min(y1, ly + ry); y++) for (let x = Math.max(0, Math.ceil(lx - rx)); x < Math.min(320, lx + rx); x++) {
        const a = (x - lx) / rx, e = (y - ly) / ry, q = a * a + e * e; if (q >= 1) continue; const v = 1 - Math.sqrt(q), w = k * v * (0.4 + 0.6 * v), i = ((y - y0) * 320 + x) * 4; A[i] += r * w; A[i + 1] += gg * w; A[i + 2] += b * w; A[i + 3] += w;
      }
    }
    for (let i = 0; i < n * 4; i += 4) {
      const m = A[i + 3]; if (m < 0.02 || d[i + 3] < 200) continue; const x = (i >> 2) % 320, y = Math.floor(i / 1280) + y0; if (only && !only(x, y)) continue;
      const q = Math.floor(Math.min(1, m) * 6 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 6 * 0.86; if (q <= 0) continue; const s = (base + (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255 * gain) / m;
      for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - q) + Math.min(255, A[i + j] * s) * q;
    }
    g.putImageData(im, 0, y0);
  };
  // 一根水晶柱：(x, y) 根部、a 往哪邊歪（弧度，0 朝上、π 朝下）、len 多長、w 多粗；左面亮、中間、右面暗，尖端斜斜削掉一塊，pal 由暗到亮六色
  P.prism = (g, x, y, a, len, w, pal, o = {}) => {
    const dx = Math.sin(a), dy = -Math.cos(a), tip = Math.min(len * 0.42, w * 1.25), ex = x + dx * len, ey = y + dy * len, m = w / 2 + 1, side = dy < 0 ? 1 : -1, { sunk = 2 } = o;
    for (let j = Math.floor(Math.min(y, ey) - m); j <= Math.max(y, ey) + m; j++) for (let i = Math.floor(Math.min(x, ex) - m); i <= Math.max(x, ex) + m; i++) {
      const u = (i + 0.5 - x) * dx + (j + 0.5 - y) * dy, v = ((i + 0.5 - x) * -dy + (j + 0.5 - y) * dx) * side; if (u < 0 || u > len || i < 0 || i > 319 || j < 0 || j > 179) continue;
      const k = u > len - tip ? (len - u) / tip : 1, l = -w / 2 * Math.min(1, k * 1.25), r = w / 2 * k; if (v < l || v > r) continue; const e = (v - l) / Math.max(1, r - l);
      let t = w < 2.4 ? (e < 0.55 ? 0.72 : 0.3) : e < 0.36 ? 0.7 : e < 0.7 ? 0.5 : 0.22; if (u > len - tip) t += 0.16; if (w >= 4 && Math.abs(e - 0.38) < 0.6 / w) t = 0.94; if (((i * 2 + j + R0(x)) % 9 + 9) % 9 === 0 && w >= 3) t += 0.14; if (u < sunk) t -= 0.3; t -= (1 - u / len) * 0.14;
      dot(g, i, j, pick(pal, cl(t, 0, 0.99), i, j));
    }
  };
  // 遠處的一小叢水晶：一根主晶，兩旁往外斜的幾根；fog 是融進去的暗處顏色、dim 融幾成（越遠越暗），a 整叢往哪邊歪（π 就是倒掛的）、fan 張多開
  P.crystalTuft = (g, x, y, h, c, o = {}) => {
    const { dim = 0, fog = '#2a1850', a = 0, n = 5, fan = 1, seed = R0(x * 3 + h) } = o, f = (k) => P.mix(sh(c, k), fog, dim), pal = [f(-0.6), f(-0.38), f(-0.1), f(0.16), f(0.46), f(0.8)], w = Math.max(2.2, h * 0.27), up = Math.cos(a) > 0 ? 1 : -1, L = [];
    for (let i = 0; i < n; i++) { const s = (i + (H(9, 1, seed) > 0.5 ? 1 : 0)) & 1 ? 1 : -1, k = (i + 1) >> 1; L.push(i ? [x + s * k * w * (0.66 + H(i, 1, seed) * 0.3), a + s * up * fan * (0.16 + k * 0.17 + H(i, 2, seed) * 0.2), h * (0.9 - k * 0.2 - H(i, 3, seed) * 0.26), w * (0.9 - k * 0.12)] : [x, a + (H(0, 2, seed) - 0.5) * 0.2, h, w]); }
    for (const q of L.reverse()) P.prism(g, q[0], y + (q[0] === x ? 0 : up), q[1], q[2], Math.max(1.9, q[3]), pal);
  };
  // 石窟的地面：高高低低、踩舊了的石頭，近的大、遠的小。光從後面來，每一塊朝裡的那一邊亮、朝外的那一邊暗，裂縫有的深、有的只剩一道淺痕；hz 地平線、sx sy 一塊多大
  P.caveFloor = (g, y0, pal, o = {}) => {
    const { hz = 100, sx = 30, sy = 5.4, seed = 7, tone } = o;
    for (let y = y0; y < 180; y++) {
      const s = (y - hz) / (180 - hz), v = sy / s, b0 = Math.floor(v);
      for (let x = 0; x < 320; x++) {
        const wob = (N(x * 0.05, y * 0.1, seed + 4) - 0.5) * 0.9, u = (x - 160) / (sx * s) + 60 + wob, a0 = Math.floor(u); let f1 = 9, f2 = 9, id = 0, pu = 0, pv = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = a0 + a + 0.1 + 0.8 * H(a0 + a, b0 + b, seed), q = b0 + b + 0.1 + 0.8 * H(a0 + a, b0 + b, seed + 1), d = Math.hypot(u - p, (v - q) * 0.9); if (d < f1) { f2 = f1; f1 = d; pu = p; pv = q; id = H(a0 + a, b0 + b, seed + 2); } else if (d < f2) f2 = d; }
        const e = f2 - f1, open = N(x * 0.045, y * 0.12, seed + 3), w = Math.max(0, open - 0.34) * 0.2, far = v - pv; let t = 0.42 + (id - 0.5) * 0.24 + far * 0.2 - (u - pu) * 0.1 + (N(x * 0.09 / s, y * 0.32 / s, seed + 5) - 0.5) * 0.42 + (N(x * 0.3, y * 0.6, seed + 7) - 0.5) * 0.16 + (H(x, y, seed + 6) - 0.5) * 0.06;
        if (e < w) t = t * 0.35 - 0.02; else if (e < w + 0.13) t += far > 0 ? 0.16 : -0.1;
        if (tone) t += tone(x, y); dot(g, x, y, pick(pal, cl(t, 0, 0.99), x, y));
      }
    }
  };
  // 石頭地上的一窪水：邊緣不整齊，水面映著後面的東西（src 是還沒畫水之前的整張畫面、foot 是那些東西站的高度、sq 壓扁多少）；pal [水邊的暗線, 水深處, 水淺處, 水邊的亮線]
  P.puddle = (g, src, x, y, rx, ry, pal, o = {}) => {
    const { foot = y - ry - 8, sq = 1.5, seed = 3, a = 0.62, amp = 1.2 } = o, s = src.data, D = pal.map((c) => P.hex(c)), im = g.getImageData(0, 0, 320, 180), d = im.data;
    const inn = (i, j) => { const u = (i - x) / rx, v = (j - y) / ry; return 1 - u * u - v * v + (N(i * 0.1, j * 0.35, seed) - 0.5) * 0.5; }, put = (i, j, c, k = 1) => { const q = (j * 320 + i) * 4; for (let m = 0; m < 3; m++) d[q + m] = d[q + m] * (1 - k) + c[m] * k; };
    for (let j = Math.max(1, Math.floor(y - ry * 1.3)); j <= Math.min(178, y + ry * 1.3); j++) for (let i = Math.max(1, Math.floor(x - rx * 1.3)); i <= Math.min(318, x + rx * 1.3); i++) {
      const k = inn(i, j); if (k < 0) { if (inn(i, j - 1) >= 0) put(i, j, D[3], H(i >> 2, j, seed) > 0.3 ? 0.9 : 0.4); else if (inn(i, j + 1) >= 0) put(i, j, D[0], 0.8); continue; }
      const deep = Math.min(1, k * 1.7), wv = N(i * 0.09, j * 0.8, seed + 2), sx = cl(i + R0(Math.sin(j * 1.9 + seed) * amp), 0, 319), sy = cl(R0(foot - (j - foot) * sq), 0, 179), q = (sy * 320 + sx) * 4, lum = (s[q] + s[q + 1] + s[q + 2]) / 765, kk = a * (0.3 + Math.min(1, lum * 1.8) * 0.7);
      const c = [0, 1, 2].map((m) => { const b = D[1][m] * deep + D[2][m] * (1 - deep); return b * (1 - kk) + s[q + m] * kk; }); put(i, j, wv > 0.78 && k > 0.1 ? c.map((v) => Math.min(255, v * 1.3 + 12)) : c);
    }
    g.putImageData(im, 0, 0);
  };
  // 銅蜂巢：尖頭朝上的六角格，半徑 8。has(欄, 列) 有沒有這一格、kind(欄, 列) 0 空的、1 裝滿蜜、2 封了銅蓋。
  //   每一格的壁都有厚度：裡面照 (vx, vy) 這個消失點往中間縮，露出一截內壁，左上那幾面在影子裡、右下那幾面朝光；蜜面有一彎反光和底下透出來的亮。整片巢有側面、落在牆上的影子
  P.honeyComb = (g, has, kind, o = {}) => {
    const { vx = 160, vy = 84, y1 = 136, x0 = 60, x1 = 262, seed = 5 } = o, S = 8, RH = S * 1.732, M = new Float32Array(57600).fill(99), C = new Int16Array(57600), W = new Uint8Array(57600);
    const COMB = ['#2a1206', '#6a3c12', '#9c6420', '#c88e34', '#eec064', '#fff0b0'], HONEY = ['#7c3806', '#b8640a', '#e8961a', '#ffc440', '#ffe486', '#fffbe0'], CAP = ['#3a1e0e', '#5e3618', '#845024', '#a86e34', '#cc9450', '#f2cc88'], HOLE = ['#0e0604', '#1c0c08', '#341a0e', '#5a3016', '#8a5420', '#b87c30'];
    const hex = (dx, dy) => Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dy) * 0.866);
    for (let y = 0; y < y1; y++) for (let x = x0; x < x1; x++) { const r = R0((y - 4) / RH), k = y * 320 + x; for (let i = r - 1; i <= r + 1; i++) { const c = R0(x / (S * 2) - (i & 1) / 2), m = hex(x + 0.5 - (c + (i & 1) / 2) * S * 2, y + 0.5 - 4 - i * RH); if (m < M[k]) { M[k] = m; C[k] = (i + 4) * 64 + c; W[k] = has(c, i) ? 1 : 0; } } }
    const on = (x, y) => (x < x0 || y < 0 || y >= y1 ? 0 : W[y * 320 + x]);
    for (let y = 0; y < y1 + 12; y++) for (let x = x0; x < Math.min(320, x1 + 12); x++) {
      const k = y * 320 + x; if (y < y1 && x < x1 && W[k]) continue; let d = 0; for (let q = 1; q < 11 && !d; q++) if (on(R0(x - q * 0.62), R0(y - q))) d = q; if (!d) continue;
      if (d < 6) dot(g, x, y, pick(COMB, [0, 0.42, 0.3, 0.2, 0.12, 0.04][d] + ((x * 2 + y) % 5 === 0 ? 0.1 : 0) + (N(x * 0.3, y * 0.2, seed) - 0.5) * 0.16, x, y));          // 巢的側面
      else if (BAY[(y & 3) * 4 + (x & 3)] < (11 - d) * 3) dot(g, x, y, '#0c0604');                                                                                        // 落在牆上的影子
    }
    for (let y = 0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * 320 + x; if (!W[i]) continue; const r = Math.floor(C[i] / 64) - 4, c = C[i] - (r + 4) * 64, cx = (c + (r & 1) / 2) * S * 2, cy = 4 + r * RH, dx = x + 0.5 - cx, dy = y + 0.5 - cy, m = M[i], k = kind(c, r), up = -(dx + dy) / S, far = Math.hypot((x - 160) / 150, (y - 56) / 120), li = 0.16 - far * 0.34;
      if (m > 6.3) {   // 格子壁的頂面：靠右下的邊迎著光，靠左上的邊落進格子裡
        const t = (m > 7.2 ? 0.54 : up > 0.1 ? 0.34 : up < -0.1 ? 0.9 : 0.6) + li + (N(x * 0.24, y * 0.24, seed + 1) - 0.5) * 0.26; dot(g, x, y, N(x * 0.1, y * 0.08, seed + 2) * 0.74 + far * 0.34 > 0.82 ? pick(P.VERD, t * 0.7, x, y) : pick(COMB, cl(t, 0, 0.99), x, y)); continue;
      }
      const bx = dx - cl((vx - cx) * 0.024, -1.9, 1.9), by = dy - cl((vy - cy) * 0.026, -1.7, 1.9), m2 = hex(bx, by), rb = k === 1 ? 5.5 : k === 2 ? 5.7 : 4.5;
      if (m2 > rb) { dot(g, x, y, pick(k === 1 ? HONEY : k === 2 ? CAP : HOLE, cl((up > 0.12 ? 0.1 : up < -0.12 ? (k ? 0.56 : 0.8) : 0.34) + li * 0.6, 0, 0.99), x, y)); continue; }
      if (k === 1) {
        const e = rb - m2, hl = Math.hypot((bx + 1.9) * 0.8 + (by + 2.4) * 0.5, (by + 2.6) * 1.1 - (bx + 1.9) * 0.55); let t = 0.4 + (bx * 0.4 + by) * 0.032 + (H(c, r, 3) - 0.5) * 0.2; if (e < 1) t -= up > 0 ? 0.3 : 0.1; else if (e < 2 && up < -0.25) t += 0.2; if (hl < 1.25) t = 0.99; else if (hl < 2.2) t += 0.12;
        dot(g, x, y, pick(HONEY, cl(t + li * 0.7, 0, 0.99), x, y));
      } else if (k === 2) {
        const d = Math.hypot(bx, by); let t = 0.54 + up * 0.3 + (N(x * 0.5, y * 0.5, seed + 3) - 0.5) * 0.18; if (rb - m2 < 0.9) t -= 0.26; if (d < 1.2) t = up > -0.05 ? 0.96 : 0.5; else if (d < 2.3) t = 0.16; else if (d > 3.3 && d < 4.2) t += up > 0 ? -0.2 : 0.22; dot(g, x, y, pick(CAP, cl(t + li * 0.6, 0, 0.99), x, y));
      } else dot(g, x, y, pick(HOLE, cl(0.14 - up * 0.2 + li * 0.4, 0, 0.5), x, y));
    }
  };
  // 一滴往下流的蜜：從 (x, y) 流下來 l 格，左邊透亮、末端鼓起來一滴
  P.honeyDrip = (g, x, y, l) => { for (let j = 0; j < l; j++) { const w = j < 2 ? 3 : 2; for (let i = 0; i < w; i++) dot(g, x + i - (w > 2 ? 1 : 0), y + j, i === 0 ? '#ffe486' : i === 1 ? '#f0a428' : '#b8640a'); } P.rows(g, x - 1, y + l, ['aab.', 'wbbd', 'abbd', '.dd.'], { w: '#fffbe0', a: '#ffe486', b: '#f0a428', d: '#b8640a' }); };
  // 接蜜的陶罐：肚子圓圓的、口沿一圈，蜜滿出來沿著罐身往下流；(x, y) 罐底中間
  P.honeyPot = (g, x, y, o = {}) => {
    const { c = '#a0622c', r = 8, h = 13 } = o, pal = ['#3a1c10', '#5e3218', '#844c22', c, '#c8883c', '#eec078'];
    P.shadow(g, x + 2, y, r + 3, 2, 0.6);
    for (let j = 0; j < h; j++) { const t = j / h, e = R0(r * Math.sqrt(Math.max(0.3, 1 - Math.pow((t - 0.42) / 0.78, 2)))); for (let i = -e; i <= e; i++) { const u = i / e; let q = 0.66 - Math.pow(Math.abs(u + 0.36), 1.4) * 0.62 + (N(i * 0.4, j * 0.5, x) - 0.5) * 0.16 - (t > 0.84 ? 0.2 : 0); if (u > 0.86) q += 0.14; if (j === 7) q -= 0.2; else if (j === 8) q += 0.1; if (Math.abs(u + 0.5) < 0.13 && t > 0.2 && t < 0.5) q = 0.96; dot(g, x + i, y - h + j, pick(pal, cl(q, 0, 0.99), x + i, y - h + j)); } }
    P.rows(g, x - 7, y - h - 4, ['...aaaaaaaaa...', '.aahhhhhhhhhba.', 'abhhwwwwhhhhhbd', '.abbhhhhhhhhbd.', '..dbbbbbbbbbd..'], { a: '#f6d498', b: pal[3], d: pal[1], h: '#f4a828', w: '#fff0b0' });
    for (const [i, l] of [[-4, 7], [0, 4], [4, 9]]) for (let j = -1; j < l; j++) { dot(g, x + i, y - h + j, j === l - 1 ? '#fff6cc' : '#ffc848'); if (j < l - 1) dot(g, x + i + 1, y - h + j, '#d88410'); }
  };
  // 澆花的銅壺：圓肚子、長嘴巴、嘴上一個蓮蓬頭，壺嘴朝左；(x, y) 壺底左邊
  P.wateringCan = (g, x, y) => { P.shadow(g, x + 13, y, 11, 2, 0.6); P.rows(g, x, y - 16, ['.............aaaa....', '...........aa....bb..', '..........a........b.', 'gf.......aabbbbbb...c', 'hgf.....aaabbbbbccc.c', 'ghgf....ddddddddddd.c', '.fgb....aabbbbbbbccdc', '..fab...vabbbbbbbccd.', '...eab..vvabbbbbbccd.', '....eabbavabbbbbvccd.', '.....eabbbbbbbbvvccd.', '......eebbbbbbbvcccd.', '........abbbbbbbbccd.', '........ddddddddddd..', '........abbbbbbbccd..', '.........eeeeeeeee...'], { a: BZ[5], b: BZ[4], c: BZ[3], d: BZ[1], e: BZ[0], f: BZ[2], g: BZ[4], h: BZ[5], v: P.VERD[3] }); };
  // 一朵瓊花：外面一圈大白花、中間一團淡金的小花，(x, y) 花心；k 0 小、1 中、2 大，under 給顏色就在底下墊一層葉子的影子
  const QIONG = [['.W.W.', 'WWoWw', '.oyo.', 'WwoWs', '.w.s.'], ['.WW.WW..', '.WWsWWw.', 'WsoyosWw', 'WWyYyoWw', '.soyyos.', '.WWsWws.', '..w..s..'], ['..WW..WW..', '.WWWssWWw.', '.sWWooWWs.', 'WWsoyYosWw', 'WWoyYyyoWw', '.ssoyyoss.', '.WWsoosWw.', '.WWwssWws.', '..ws..ss..']], QPAL = { W: '#ffffff', w: '#e0e9f4', s: '#a8bfcc', o: '#cfdca4', y: '#f0dc98', Y: '#fffbe0' };
  P.qiong = (g, x, y, k = 1, under) => { const r = QIONG[k], a = R0(x) - (r[0].length >> 1), b = R0(y) - (r.length >> 1); if (under) r.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] !== '.') { dot(g, a + i, b + j + 1, under); dot(g, a + i + 1, b + j + 1, under); } }); P.rows(g, a, b, r, QPAL); };
  // 一團一團的葉子：L [[x, y, 橫半徑, 直半徑]…]，後面的在前面。每一團先鋪一層暗的，再一片一片疊上去，朝左上的那些亮、壓在底下的暗；pal 由暗到亮五色，dens 疊多密（遠的可以少一點）
  let leafTmp = null; const abgr = (c) => { const [r, gg, b] = P.hex(c); return (255 << 24 | b << 16 | gg << 8 | r) >>> 0; };
  P.leafClumps = (g, L, pal, seed = 1, dens = 1.5) => {
    let x0 = 320, x1 = 0, y0 = 180, y1 = 0; for (const [x, y, p, q] of L) { x0 = Math.min(x0, x - p - 3); x1 = Math.max(x1, x + p + 4); y0 = Math.min(y0, y - q - 3); y1 = Math.max(y1, y + q + 4); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); const w = Math.min(320, Math.ceil(x1)) - x0, h = Math.min(180, Math.ceil(y1)) - y0; if (w < 1 || h < 1) return;
    const im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer), C = pal.map(abgr), put = (x, y, k) => { x -= x0; y -= y0; if (x >= 0 && y >= 0 && x < w && y < h) D[y * w + x] = C[k]; };
    L.forEach(([x, y, rx, ry], z) => {
      const s = seed + z, E = [], S = [], n = R0(rx * ry * dens); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832 - 3.1416; E.push(0.9 + (N(Math.cos(a) * 2.4 + 9, Math.sin(a) * 2.4 + 9, s) - 0.5) * 0.34); }
      for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const u = i / rx, v = j / ry, d = Math.hypot(u, v); if (d < 1.07 && (d < 0.73 || d < E[R0((Math.atan2(v, u) + 3.1416) / 6.2832 * 48)])) put(R0(x + i), R0(y + j), v > 0.2 || H(x + i, y + j, s) > 0.4 ? 0 : 1); }
      for (let i = 0; i < n; i++) { const a = H(i, 1, s) * 6.283, d = Math.sqrt(H(i, 2, s)) * 1.02, u = Math.cos(a) * d, v = Math.sin(a) * d; S.push([R0(x + u * rx), R0(y + v * ry), 0.55 - v * 0.44 - u * 0.22 + (H(i, 3, s) - 0.5) * 0.3, u + (H(i, 4, s) - 0.5) * 0.8 > 0 ? 1 : -1]); }
      S.sort((p, q) => p[2] - q[2]); for (const [X, Y, t, e] of S) { const k = cl(Math.floor(t * 5), 0, 4); put(X, Y + 1, Math.max(0, k - 2)); put(X + e, Y + 1, Math.max(0, k - 1)); put(X, Y, k); put(X - e, Y, k); if (k > 2) put(X - e, Y - 1, k - 1); }
    });
    leafTmp = leafTmp || PX.canvas(320, 180); leafTmp.getContext('2d').putImageData(im, 0, 0); g.drawImage(leafTmp, 0, 0, w, h, x0, y0, w, h);
  };
  const smooth = (p, n = 6) => { const out = []; for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); out.push([f(0), f(1)]); } } out.push(p[p.length - 1]); return out; };
  // 彎彎的樹幹或樹枝：pts 一串點（會接成順的曲線），粗細的一半從 a 到 b，樹皮是一道一道順著長的裂紋；pal 由暗到亮六色。birch 是白樺那種樹皮：一段一段的橫紋、像眼睛的節疤
  P.barkLimb = (g, pts, a, b, pal, seed = 1, birch) => P.tube(g, smooth(pts), (u) => a + (b - a) * u, (t, u, v, i, j, l) => {
    if (birch) {
      const r = a + (b - a) * u, k = Math.floor(l / 2.3), c = H(k, 2, seed) * 1.7 - 0.85, w = 0.16 + H(k, 3, seed) * 0.46, e = Math.floor(l / 17), ex = (H(e, 4, seed) - 0.6) * 0.8, ey = (e + 0.3 + H(e, 5, seed) * 0.4) * 17, d = Math.hypot((v - ex) * r / 1.7, (l - ey) / 1.15); let q = t * 0.8 + 0.16 + (N(v * 2 + 5, l * 0.12, seed) - 0.5) * 0.3;
      if (r > 1.5 && H(k, 1, seed) > 0.56 && Math.abs(v - c) < w) q -= 0.26; if (r > 3 && H(e, 6, seed) > 0.3 && d < 1.9) q = d < 0.8 ? 0.02 : d < 1.4 ? q + 0.2 : q - 0.24; return pick(pal, cl(q, 0, 0.99), i, j);
    }
    const q = N(v * 2.3 + 7, l * 0.09, seed), r = N(v * 4 + 3, l * 0.3, seed + 1); return pick(pal, cl(t * 0.9 + 0.02 + (q - 0.5) * 0.44 + (r - 0.5) * 0.24 - (Math.abs(q - 0.5) < 0.05 ? 0.26 : 0), 0, 0.99), i, j); });
  // 瓊花樹：(x, y) 樹腳，crown 樹冠中間、T 一團一團的葉子 [[左右, 上下, 橫半徑, 直半徑]…]（後面的在前面），wood 樹幹樹枝 [[點…], 頭多粗, 尾多粗]；開 n 朵花，花都開在葉團朝光的那一面，彼此讓開
  P.bloomTree = (g, x, y, o) => {
    const { seed = 1, bark = '#7a6456', birch, n = 18, leaf = ['#16423e', '#235c4c', '#3a7e58', '#68a26a', '#b0d094'], cx, cy, T, wood, back = [] } = o, B = Array.isArray(bark) ? bark : ramp(bark), dim = o.dim || leaf.map((c) => P.mix(sh(c, -0.12), '#34566e', 0.3)), C = T.map(([a, b, p, q]) => [cx + a, cy + b, p, q]);
    P.leafClumps(g, back.map(([a, b, p, q]) => [cx + a, cy + b, p, q]), dim, seed * 31);
    for (const [pts, a, b] of wood) P.barkLimb(g, pts.map(([i, j]) => [x + i, y + j]), a, b, B, seed + R0(a * 7), birch);
    P.leafClumps(g, C, leaf, seed * 17);
    const F = []; for (let i = 0; i < 500 && F.length < n; i++) { const m = i % C.length, q = C[m], a = H(i, 5, seed) * 6.283, d = Math.sqrt(H(i, 6, seed)) * 0.74, fx = R0(q[0] - q[2] * 0.1 + Math.cos(a) * q[2] * d), fy = R0(q[1] - q[3] * 0.24 + Math.sin(a) * q[3] * d), k = H(i, 7, seed) > 0.56 ? 2 : H(i, 7, seed) > 0.2 ? 1 : 0; if (C.some((r, z) => z > m && ((fx - r[0]) / r[2]) ** 2 + ((fy - r[1]) / r[3]) ** 2 < 0.8) || F.some((f) => Math.abs(f[0] - fx) < 5 + (k + f[2]) * 1.4 && Math.abs(f[1] - fy) < 4 + (k + f[2]) * 1.2)) continue; F.push([fx, fy, k]); }
    F.sort((a, b) => a[1] - b[1]); for (const [a, b, k] of F) P.qiong(g, a, b, k, leaf[0]);
    for (let i = 0; i < n * 2; i++) { const q = C[i % C.length], a = R0(q[0] + (H(i, 8, seed) - 0.5) * q[2] * 1.5), b = R0(q[1] + (H(i, 9, seed) - 0.6) * q[3] * 1.3); if (F.some((f) => Math.abs(f[0] - a) < 7 && Math.abs(f[1] - b) < 6)) continue; dot(g, a, b, '#f4f8e4'); dot(g, a + 1, b, '#d4e2b8'); dot(g, a, b + 1, leaf[1]); }   // 還沒開的花苞
    return F;
  };
  // 白鶴：頭頂紅、喉嚨和脖子黑、後頸白，黑色的飛羽垂下來蓋住尾巴。kind 'stand' 抬著頭單腳站、'feed' 彎下脖子啄地上的東西；(x, y) 腳站的地方，d 1 朝右、-1 朝左
  const CRANE = { stand: [15, ['..................rrr.........', '.................WRrrr........', '.................WWrekb.......', '.................WWWkkbbbb....', '................WWwkkk........', '................WWkkk.........', '................WWkk..........', '................wkkk..........', '................kkd...........', '................kkkd..........', '.................kkk..........', '.................kkkd.........', '..................kkkW........', '.......WWWWWW.....kkkWW.......', '.....WWWWWWWWWWWWWkkkWWW......', '...wWWWWWWWWWWWWWWWkkWWWW.....', '..wWWWWwwWWWWWWWWWWWWWWWw.....', '.kwWWWWWwwwWWWWwwWWWWWWWw.....', '.kkkwwWWWWwwwwWWWwwWWWWWw.....', 'kkdkkkwwWWWWWWwwWWWWWWWwg.....', 'kkkkdkkkkwwWWWWWWWWWWWwwg.....', 'kdkkkkdkkkkwwwWWWWWWwwwg......', 'k.kdkkkkkdkkggwwwwwwwgg.......', '..k.kkkkkkk..gggwwwggg........', '....k.kk.k.....gwgwg..........', '...............gg.gg..........', '...............Ll..Ll.........', '...............Ll...Ll........', '...............Ll....LL.......', '...............LL...Ll........', '...............LL..Ll.........', '...............Ll.LL..........', '...............Ll.L.L.........', '...............Ll.............', '...............Ll.............', '...............Ll.............', '..............LLLL............']],
    feed: [18, ['........WWWWWW....................', '......WWWWWWWWWWW.................', '....wWWWWWWWWWWWWWWW..............', '...kwWWWwwwWWWWWWWWWWkkk..........', '..kkkwWWWWwwwwWWWWWWWkkkkk........', '.kkdkkwwWWWWWWwwwWWWWWkkdkkk......', '.kkkkdkkwwWWWWWWWWWWWWWwkkkkk.....', 'kkdkkkkdkkwwwWWWWWWWWWw..kkdkk....', 'kkkkkdkkkkkgwwwWWWWWwwg....kkkk...', 'k.kkkkkkdkkgggwwwwwwgg.....kkkk...', '..k.kkk.kk...ggwwggg........kkkw..', '.....k.........gg.gg........kkWW..', '...............Ll..L........kkWW..', '...............Ll..L........kkWW..', '...............Ll..L........kkWW..', '...............LL..L........kkWW..', '...............Ll..LL.......kkWW..', '...............Ll..L.......kkwWr..', '...............Ll..L.......kkerR..', '...............Ll..L......bbkkrr..', '...............Ll..L......bb.kr...', '...............Ll..L.....bb.......', '..............LLLL.LLL...b........']] }, CPAL = { W: '#ffffff', w: '#dde5f3', g: '#a9b6d2', k: '#20242f', d: '#4a5268', r: '#d42f2a', R: '#ff7c5e', b: '#a89a68', e: '#ffd878', L: '#2c313e', l: '#5a6278' };
  P.crane = (g, x, y, d = 1, kind = 'stand', sh0 = '#1e3c34') => { const [cx, r] = CRANE[kind], w = r[0].length; P.shadow(g, x + 2, y, 13, 2, 0.55, sh0); P.rows(g, d > 0 ? x - cx : x - w + 1 + cx, y - r.length + 1, r, CPAL, d < 0); };
  // 裂了一道的青瓷花盆，盆裡一層土；(x, y) 盆底左邊
  P.crackPot = (g, x, y) => P.rows(g, x, y - 13, ['.tttttteettttt..', 'aattttttteettbbc', 'abbbbbbbbbbbbbcc', '.dddddddddddddd.', '.abbbbbkbbbbbcd.', '.abbbbkkbbbbbcd.', '.abwbbbkbbwbccd.', '..abwwbkkwwbcd..', '..abbbbbkbbbcd..', '...abbbbkkbcd...', '...abbbbbkbcd...', '....ddddddddd...', '....abbbbbccd...', '.....ddddddd....'], { a: '#d8f0e6', b: '#92c4b8', c: '#6a9c9c', d: '#47707c', w: '#e8f6ee', k: '#2c4654', t: '#5a4438', e: '#7a6050' });
  }
  P.rampOf = ramp; P.pick = pick;
})();

// ===== [v235shanqi] 鐵山、陸小七成為戀人以後用到的畫面 =====
// 用途：作者 2026-12-28「陸小七跟鐵山，加入戀人結局」
//  ・bridge_under 三孔橋底下的橋洞：小七以前下雨時躲著數銅板的地方。從洞裡往外看，一圈一圈的石拱、洞外的溪和對岸
//  ・小道具：碟子搭的鵲橋（saucers）、竹籃和借來的老母雞（hen）、石頭上的銅板（cointwo）
(function () {
  if (typeof document === 'undefined' || typeof Stage140 === 'undefined' || typeof Village141 === 'undefined' || !Village141.kit197 || !window.BG43 || !window.BG43.pick) return;
  const P = window.BG43, H = P.hash, N = P.vnoise, pick = P.pick, sh = P.shade, R0 = Math.round, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { rr, ell, hs, mod, smoke, glow } = Village141.kit196, { F, since, ease, PROP } = Village141.kit197;
  const dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };

  // ---------- 橋洞 ----------
  const CX = 160, CY = 126, RX = 112, RY = 98, WY = 134;   // 洞口：中心、半寬、半高；WY 是腳下石板靠水的邊
  const far = (x, y) => (y > CY ? Math.abs(x - CX) / RX : Math.hypot((x - CX) / RX, (y - CY) / RY));   // 1 是洞口的邊，越大越靠近自己
  const under = (g, R) => {
    // 洞外：初七的夜空、對岸點著燈的人家、溪水
    P.ditherGrad(g, 0, 100, ['#0a1230', '#142250', '#22366a', '#3a5284']);
    P.milkyWay(g, R, 70, 20, 270, 74, 26); P.milkyWay(g, R, 70, 20, 270, 74, 12, '#a8b4f0', '#ffffff'); P.stars(g, R, 90, 88, '#d8e0ff', '#ffe8b8');
    P.ditherGlow(g, 212, 58, 26, '#ffeebc', 0.34);
    for (let dy = -8; dy <= 8; dy++) { const w = Math.sqrt(66 - dy * dy); for (let dx = -R0(w); dx <= R0(w); dx++) dot(g, 210 + dx, 58 + dy, dx < -1 ? '#22305c' : dx < 1 ? '#c8bc94' : dx > w - 2 ? '#ece0b0' : '#fff6d6'); }
    P.peaks(g, R, 96, 22, '#1c2a50', { lit: '#34467a', dark: '#141e3c', mist: '#5064a0', mistH: 9, mistA: 0.32, count: 4 });
    P.farShore(g, 102, { day: false, season: 1, seed: 6, houses: [[84, 22, 13], [118, 18, 11], [150, 24, 14], [196, 20, 12], [226, 18, 11]], tower: 178 });
    P.lake(g, R, 102, WY + 2, '#2c4478', '#101c40', { seed: 8, lit: { x: 212, c: '#ffeebc', w: 8 } });
    P.flip(g, 102, 15, { a: 0.55, tint: '#1c3060', ta: 0.4, amp: 1.2, seed: 3 });
    // 石拱：一圈一圈往自己這邊靠近，每一圈的石頭互相錯開；洞口那一圈照得到外面的光
    const pal = ['#0c0f1a', '#151a2a', '#20273a', '#2d364c', '#3e4a64', '#56658a', '#7888b0'], step = Math.log(1.17);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
      const s = far(x, y); if (s < 1) { if (y >= WY) continue; continue; }
      if (y >= WY && s < 1 + (y - WY) * 0.0135) continue;   // 地面另外畫
      const v = Math.log(s) / step, ring = Math.floor(v), fv = v - ring, a = y > CY ? (x < CX ? PI + (y - CY) / (RY * 1.25) * -1 : (y - CY) / (RY * 1.25)) : Math.atan2((CY - y) / RY, (x - CX) / RX) * (1);
      const n = 11, u = (a / PI) * n + (ring & 1) * 0.5 + 40, b = Math.floor(u), fu = u - b, px = RX * s * PI / n;
      let q = 0.62 - v * 0.105 + (H(b, ring, 5) - 0.5) * 0.2 + (N(x * 0.13, y * 0.13, 3) - 0.5) * 0.26 + (N(x * 0.035, y * 0.035, 9) - 0.5) * 0.18;
      const gapV = 1.1 / (s * RX * step), gapU = 1.1 / px;
      if (fv < gapV || fu < gapU) q = 0.06; else if (fv < gapV * 2.2) q += 0.2; else if (fv > 1 - gapV * 1.3) q -= 0.14; else if (fu < gapU * 2.1) q += 0.07;
      if (ring === 0 && fv < 0.34) q += 0.2 * (1 - fv / 0.34);
      let c = pick(pal, q, x, y);
      if (y > CY - 26 && N(x * 0.09, y * 0.16, 14) > 0.66 && q > 0.1) c = P.mix(c, '#2c5a4a', 0.5);   // 牆腳的青苔
      dot(g, x, y, c);
    }
    // 洞頂垂下來的蕨
    for (let i = 0; i < 26; i++) { const a = PI * (0.16 + 0.68 * H(i, 1, 21)), x = CX + cos(a) * RX, y = CY - sin(a) * RY, n = 4 + R0(H(i, 2, 21) * 9); for (let k = 0; k < n; k++) { dot(g, R0(x + sin(k * 0.5 + i) * 1.2), R0(y + k), k < 2 ? '#1c3c34' : '#2e5e48'); if (k % 2) dot(g, R0(x + (k % 4 < 2 ? 1 : -1) + sin(k * 0.5 + i) * 1.2), R0(y + k), '#4a8060'); } }
    // 腳下的石板：往洞外收小，靠水的邊亮一點、濕濕的
    const fp = ['#10131e', '#1b2030', '#283046', '#36415c', '#485674', '#64749a'];
    for (let y = WY; y < 180; y++) {
      const k = (y - 96) / (180 - 96), z = 3.2 / k, row = Math.floor(z * 1.9), fz = z * 1.9 - row, half = RX * (1 + (y - WY) * 0.0135);
      for (let x = Math.max(0, Math.ceil(CX - half)); x < Math.min(320, CX + half); x++) {
        const wx = (x - CX) / k + 2000 + (row & 1) * 21, col = Math.floor(wx / 42), fx = (wx - col * 42) * k, w = 42 * k;
        let q = 0.5 + (H(col, row, 31) - 0.5) * 0.26 + (N(wx * 0.12, z * 3, 32) - 0.5) * 0.34 - (y - WY) * 0.003 - Math.max(0, Math.abs(x - CX) / half - 0.72) * 0.9;
        if (fx < 1 || fz > 0.93) q = 0.05; else if (fx < 2 || fz > 0.8) q += 0.12; else if (fx > w - 1.4) q -= 0.1;
        if (y < WY + 7 && N(x * 0.05, y * 0.4, 33) > 0.42) q += 0.2;
        let c = pick(fp, q, x, y); if (N(x * 0.07, y * 0.2, 34) > 0.7 && q > 0.1) c = P.mix(c, '#2c5a4a', 0.45);
        dot(g, x, y, c);
      }
    }
    for (let x = R0(CX - RX); x < CX + RX; x++) { const n = N(x * 0.15, 1, 36); dot(g, x, WY - 1, n > 0.6 ? '#c8d8f8' : '#8ea4d4'); dot(g, x, WY, '#6c7ea6'); dot(g, x, WY + 1, '#1a2032'); }
    // 左邊牆上：用石頭刻的記號，五條一組（數到第幾枚）
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r === 2 ? 1 : 0); k++) { const x = 10 + k * 11 + r, y = 111 + r * 9; for (let i = 0; i < 4; i++) { rr(g, x + i * 2, y, 1, 5, '#6a7a9e'); dot(g, x + i * 2, y, '#8a9ac0'); } BGX.line(g, x - 1, y + 4, x + 7, y + 1, '#8494b8', 1); }
    // 正中間一塊坐得暖暖的平石頭；右邊一捆墊著睡的乾草、一只缺角的碗
    const st = ['#1c1f2e', '#33384c', '#4e556e', '#6c7692', '#8e9ab8', '#b2bfdc'];
    ell(g, 162, 164, 29, 5, 'rgba(4,6,14,0.6)');
    for (let j = 0; j < 9; j++) { const w = 23 - Math.pow(j / 8, 3) * 4; for (let i = -R0(w); i <= w; i++) dot(g, 160 + i, 154 + j, pick(st, (j > 7 ? 0.1 : 0.46 - j * 0.03) - i / w * 0.16 + (N((160 + i) * 0.2, j * 0.3, 41) - 0.5) * 0.36, 160 + i, 154 + j)); }
    for (let dy = -4; dy <= 4; dy++) { const w = 23 * Math.sqrt(1 - dy * dy / 20); for (let i = -R0(w); i <= w; i++) dot(g, 160 + i, 153 + dy, dy === R0(4 * Math.sqrt(Math.max(0, 1 - (i * i) / 540))) ? st[5] : pick(st, 0.78 - i / w * 0.1 + (N((160 + i) * 0.14, dy * 0.3, 42) - 0.5) * 0.34, 160 + i, 153 + dy)); }
    for (let i = 0; i < 130; i++) { const u = H(i, 1, 51), x = 262 + u * 44, y = 158 + H(i, 2, 51) * 11 - Math.abs(u - 0.5) * 6; BGX.line(g, R0(x), R0(y), R0(x + 5 + H(i, 3, 51) * 5), R0(y - 2 + H(i, 4, 51) * 4), ['#4a4230', '#6a5e40', '#8a7a50', '#a89660'][i % 4], 1); }
    rr(g, 246, 166, 9, 1, '#a8b0c4'); rr(g, 247, 167, 7, 2, '#68728e'); rr(g, 248, 169, 5, 1, '#3a4258'); dot(g, 252, 166, '#1b2030'); dot(g, 253, 166, '#1b2030');
  };
  Village141.paint('bridge_under', '三孔橋的橋洞', under); Stage140.MAP.bridge_under = 1;
  Stage140.SPOT.bridge_under = Object.assign({}, Stage140.SPOT.glade, { door: { x: -16, y: 168 } });
  if (typeof Amb180 !== 'undefined') Amb180.STAGE.bridge_under = 'river';
  Village141.live.bridge_under = {
    back(g, t) {
      // 水面上漂過去的燈
      for (let i = 0; i < 6; i++) { const x = mod(hs(i, 6) * 260 - t * (2.2 + (i % 3) * 0.7), 260) + 30, y = 111 + (i % 3) * 7, f = 0.75 + 0.25 * sin(t * 5 + i); if (far(x, y) > 0.97) continue; glow(g, x, y, 7, '#ff9a4a', 0.4 * f); rr(g, x - 2, y, 5, 1, '#8a2a20'); rr(g, x - 1, y - 2, 3, 2, ['#e8502e', '#f0a030', '#e8708a'][i % 3]); dot(g, R0(x), R0(y - 2), '#ffe8a0'); }
      // 水光映在石拱底下，一條一條晃
      for (let i = 0; i < 34; i++) {
        const a = PI * (0.12 + 0.76 * hs(i, 3)) + sin(t * 0.5 + i) * 0.03, s = 1.05 + hs(i, 4) * 0.42 + sin(t * 0.8 + i * 1.7) * 0.02, b = Math.max(0, sin(t * 1.5 + i * 2.3)); if (b < 0.1) continue;
        const x = CX + cos(a) * RX * s, y = CY - sin(a) * RY * s; g.globalAlpha = 0.24 * b; const w = 3 + hs(i, 5) * 6; rr(g, x - w / 2, y + sin(t + i) * 1.2, w, 1, '#a8c4f8'); rr(g, x - w / 2 + 2, y + 1 + sin(t + i) * 1.2, w * 0.6, 1, '#7898d8');
      } g.globalAlpha = 1;
    },
    // 橋上有人走過：洞頂掉一點灰
    front(g, t) { const s = since('steps', t); if (s < 0 || s > 3.2) return; for (let i = 0; i < 22; i++) { const u = s - hs(i, 7) * 1.4; if (u < 0 || u > 1.5) continue; g.globalAlpha = 0.7 * (1 - u / 1.5); rr(g, 96 + hs(i, 8) * 128 + sin(u * 4 + i) * 2, 32 + hs(i, 9) * 8 + u * u * 46, 1, 1, '#c8d0e4'); } g.globalAlpha = 1; },
  };

  // ---------- 小道具 ----------
  Object.assign(PROP, {
    // 石頭上的銅板：一堆；split 以後分成兩堆，右邊多一點
    cointwo(g, x, y, t) {
      const s = since('split', t), u = s < 0 ? 0 : ease(s / 0.7), c = (px, py) => { rr(g, px - 2, py, 5, 2, '#8a5a18'); rr(g, px - 2, py - 1, 5, 2, '#e8b848'); rr(g, px - 1, py - 1, 2, 1, '#ffe890'); dot(g, R0(px), R0(py), '#7a4a10'); };
      if (since('pour', t) < 0) return;
      for (const [n, d] of [[7, -9], [11, 9]]) for (let i = 0; i < n; i++) { const r = i < n * 0.5 ? 0 : i < n * 0.8 ? 1 : 2, k = i - (r === 0 ? 0 : r === 1 ? Math.ceil(n * 0.5) : Math.ceil(n * 0.8)); c(x + d * (0.35 + u * 0.65) + (k * 4 - (n * (r ? 0.16 : 0.24)) * 4) + (r % 2), y - r * 2); }
    },
    // 碟子搭的鵲橋：兩根竹竿，左邊花生、右邊紅棗；span 以後開始搭，close 補上正中間那一個，花生滾過去
    saucers(g, x, y, t) {
      const a = since('span', t), k = since('close', t), n = 11, W = 34, top = (u) => y - 46 - sin((u + 1) / 2 * PI) * 12;
      for (const d of [-W, W]) { rr(g, x + d - 6, y, 13, 2, 'rgba(0,0,0,0.3)'); for (let j = 0; j < 46; j++) rr(g, x + d - 1, y - 46 + j, 3, 1, j % 9 === 0 ? '#5a4a22' : '#a89048'); rr(g, x + d - 1, y - 46, 1, 46, '#d8c478'); rr(g, x + d - 4, y - 1, 9, 2, '#6a4a2c'); }
      if (a >= 0) for (let i = 0; i < n; i++) {
        const m = Math.abs(i - (n - 1) / 2), born = ((n - 1) / 2 - m) * 0.42; if (i === (n - 1) / 2 ? k < 0 : a < born) continue;
        const u = i / (n - 1) * 2 - 1, px = R0(x + u * W), py = R0(top(u) + (k < 0 ? sin(t * 5 + i) * 0.6 : 0)); rr(g, px - 4, py, 9, 1, '#f8f4ea'); rr(g, px - 3, py + 1, 7, 1, '#4a78c0'); rr(g, px - 2, py + 2, 5, 1, '#b8b4a8');
      }
      const r = k < 0 ? 0 : Math.min(1, Math.max(0, k - 0.7) / 1.5), pu = -1 + r * 1.78, py = top(pu) - 3;   // 花生
      rr(g, x + pu * W - 2, py, 5, 3, '#c8904a'); rr(g, x + pu * W - 2, py, 5, 1, '#f0c888'); dot(g, R0(x + pu * W), R0(py + 1), '#8a5a28');
      rr(g, x + W - 1, y - 49, 4, 4, '#a82a1c'); rr(g, x + W - 1, y - 49, 2, 1, '#f07858');
      if (r >= 1) { const q = k - 2.2; if (q < 1.2) for (let i = 0; i < 9; i++) { const b = i / 9 * PI * 2, d = 4 + q * 13; g.globalAlpha = Math.max(0, 1 - q / 1.2); rr(g, x + W - 3 + cos(b) * d, y - 48 + sin(b) * d, 2, 2, i % 2 ? '#fff0a0' : '#ff9ab0'); } g.globalAlpha = 1; }
    },
    // 竹籃：蓋著紅布 → open 掀開，老母雞探頭 → walk 跳出來走一圈，籃底一顆蛋 → 回來蹲下打瞌睡
    hen(g, x, y, t) {
      const o = since('open', t), w = since('walk', t), nap = since('nap', t);
      const bird = (px, py, d, step, sit) => {
        px = R0(px); py = R0(py); const b = step ? Math.abs(sin(t * 9)) * 1.4 : sit ? 0 : sin(t * 2.2) > 0.7 ? 1 : 0; py -= R0(step ? b : 0);
        if (!sit) for (const q of [-1, 2]) rr(g, px + q + (step ? sin(t * 9 + q) * 1.6 : 0), py - 2, 1, 3, '#d89030');
        for (let j = 0; j < 7; j++) { const e = [4, 6, 7, 7, 6, 5, 3][j]; rr(g, px - e, py - 9 + j + (sit ? 2 : 0), e * 2, 1, j < 2 ? '#c88a50' : j < 5 ? '#a8683a' : '#7a4626'); }
        rr(g, px - d * 7 - (d > 0 ? 2 : 0), py - 13 + (sit ? 2 : 0), 3, 6, '#5a3420'); rr(g, px - d * 2 - 2, py - 7 + (sit ? 2 : 0), 5, 2, '#d8a468');
        const hx = px + d * 6, hy = py - 13 + (sit ? 5 : b); rr(g, hx - 2, hy, 4, 5, '#c88a50'); rr(g, hx - 1, hy - 2, 3, 2, '#e03a2a'); rr(g, hx + (d > 0 ? 2 : -3), hy + 2, 2, 1, '#f0b040'); rr(g, hx + (d > 0 ? 1 : -1), hy + 4, 1, 2, '#e03a2a'); dot(g, hx + (d > 0 ? 1 : -1), R0(hy + 1), sit ? '#8a5a34' : '#1a1210');
      };
      rr(g, x - 11, y, 23, 2, 'rgba(0,0,0,0.3)');
      if (w >= 0) { const L = [[0, 0], [16, 4], [52, 8], [30, 12], [22, 10]], u = Math.min(3.999, w / 1.2), i = Math.floor(u), f = u - i, A = L[i], B = L[i + 1], done = w >= 4.8; if (nap < 0 || !done) bird(x + A[0] + (B[0] - A[0]) * f, y + A[1] + (B[1] - A[1]) * f - (i === 0 ? sin(f * PI) * 12 : 0), done ? -1 : B[0] >= A[0] ? 1 : -1, !done, false); else { bird(x + 22, y + 10, -1, false, true); g.globalAlpha = 0.8; const z = mod(t * 0.6, 1); rr(g, x + 12 - z * 4, y - 8 - z * 9, 3, 1, '#e8f0ff'); rr(g, x + 13 - z * 4, y - 7 - z * 9, 1, 1, '#e8f0ff'); rr(g, x + 12 - z * 4, y - 6 - z * 9, 3, 1, '#e8f0ff'); g.globalAlpha = 1; } }
      else if (o >= 0) bird(x, y - 5 + (o < 0.4 ? 5 * (1 - o / 0.4) : 0), sin(t * 1.3) > 0 ? 1 : -1, false, false);
      P.basket(g, x, y, 10, '#b8944e', { h: 9, fill: w >= 0 ? (q, a, b) => { ell(q, a, b, 8, 2, '#4a3a20'); ell(q, a + 1, b, 3, 2, '#f8ecd8'); rr(q, a, b - 1, 2, 1, '#ffffff'); } : o >= 0 ? null : undefined });
      if (o < 0) { for (let j = 0; j < 9; j++) { const e = 11 - (j < 3 ? 3 - j : 0) + (j > 6 ? 1 : 0); rr(g, x - e, y - 16 + j, e * 2 + 1, 1, j < 2 ? '#f07058' : j < 6 ? '#d84030' : '#a82a20'); } if (sin(t * 3.1) > 0.8) rr(g, x - 3, y - 18, 7, 2, '#f07058'); }
      else if (o < 0.8) { g.globalAlpha = 1 - o / 0.8; for (let j = 0; j < 7; j++) rr(g, x - 9 - o * 26 + sin(j + o * 9) * 2, y - 22 - o * 18 + j, 18, 1, j < 2 ? '#f07058' : '#d84030'); g.globalAlpha = 1; }
    },
  });
  for (const k of ['cointwo', 'saucers', 'hen']) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();
