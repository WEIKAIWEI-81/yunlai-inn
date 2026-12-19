// 戰鬥第 5 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v39floors、v39bal

;
// ===== [v39floors.js] 祕境補一層，頭目至少在第四層 =====
// ============================================================
//  v39：每個祕境的頭目至少在第 4 層
//  ・只有三層的祕境，在頭目那一層前面補一層：
//    偃師地宮「千機水閘」、孤峰劍冢「洗劍池」、摘星台「天河棧道」、虎牢古關「甕城」、
//    流霞仙島「飛霞瀑」、歸墟海眼「鯨骨迴廊」、鏡淵「回影戲台」、雲海天闕「漏刻長廊」
//  ・每層一隻新妖物（圖鑑、造型、掉落）＋那一帶原本的妖物
//  ・任務提示的「第幾層」跟著改；舊存檔走過頭目那一層的，到過的層數 +1（只做一次）
//  （載入順序：… → v38icons → v39floors → v39bal → …；一周目祕境的等級照 v39bal 的表，這裡補的那層差距是 0）
// ============================================================

// ---------- 新妖物 ----------
Object.assign(ENEMIES, {
  gearspider:  { name: '千足機蛛', spr: 'bug',    L: 54,  tags: ['stone'], def: 1.15, atk: 1.05, pal: { o: '#140c04', a: '#9a7240', b: '#5a4024', c: '#d8b060', e: '#40e8f8', w: '#e8d8b0' } },
  swordcrow:   { name: '斷劍寒鴉', spr: 'bird',   L: 68,  tags: ['beast', 'spirit'], atk: 1.15, hp: 0.85, pal: { o: '#04060a', a: '#2a2e3a', b: '#161a24', c: '#5a6474', e: '#d8ecff', w: '#3e4452', y: '#b8c0cc', h: '#8a6a3a' } },
  starmoth:    { name: '星砂蛾',   spr: 'bat',    L: 68,  tags: ['spirit', 'beast'], hp: 0.9, drop: ['osmanthus', 0.15], pal: { o: '#0a0820', a: '#5a5ab8', b: '#34347a', c: '#f0e080', e: '#1a1040', w: '#ffffff', y: '#c8c0e8' } },
  wardrum:     { name: '催陣鼓魂', spr: 'soldier', L: 84, tags: ['undead'], hp: 1.25, atk: 0.95, pal: { o: '#140606', a: '#8a1e14', b: '#4a2a18', c: '#e0b040', e: '#ff3020', w: '#d8c8a0', h: '#a8d8a0', r: '#c02a1a', y: '#6a4a2a' } },
  xiacarp:     { name: '躍瀑金鯉', spr: 'dog',    L: 86,  tags: ['beast', 'spirit'], atk: 1.1, drop: ['goldcarp', 0.15], pal: { o: '#2a0e08', a: '#f0a030', b: '#c86a18', c: '#ff6a7a', e: '#1a0808', w: '#fff0d0', y: '#ffd870' } },
  deepeel:     { name: '吞舟海鰻', spr: 'lizard', L: 119, tags: ['beast'], atk: 1.1, hp: 1.1, drop: ['dragonkelp', 0.12], pal: { o: '#02060a', a: '#1e3a48', b: '#0e2028', c: '#60f0d0', e: '#fff060', w: '#c8e8f0' } },
  maskshade:   { name: '無面伶影', spr: 'ghost',  L: 132, tags: ['spirit'], def: 1.1, drop: ['jinghua', 0.12], pal: { o: '#0a0610', a: '#f0ecf4', b: '#2a1a3a', c: '#6a3a8a', e: '#3a1a3a', h: '#c8b8d0', r: '#c83a5a', w: '#e8e0f0' } },
  clockturtle: { name: '負漏玄龜', spr: 'golem',  L: 198, tags: ['stone', 'spirit'], c3: true, _v31: true, def: 1.25, hp: 1.1, atk: 0.9, drop: ['cloudtea', 0.15], pal: { o: '#0a0c08', a: '#4a6a5a', b: '#2a3a30', c: '#c89a48', e: '#ffe8a0', w: '#a0d8ff' } },
});
if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes('clockturtle')) C3_ENEMIES.push('clockturtle');
if (typeof BESTIARY_INFO !== 'undefined') Object.assign(BESTIARY_INFO, {
  gearspider: '偃師做來檢修水車的機關蜘蛛，八條腿各帶一把小鉗子。看到不認得的零件，就會把它拆下來。',
  swordcrow: '在劍冢築巢的寒鴉，巢是用劍穗和斷劍片搭的。牠們把每一個上山的人，都當成來搶劍的。',
  starmoth: '追著星光飛的大蛾，翅膀上的粉是碎掉的星砂。撲到誰身上，誰就眼前一片白，使不上力。',
  wardrum: '一面破了皮的戰鼓。鼓聲一響，四周的亡兵就跟著往前衝。鼓邊那一雙握著鼓槌的手，沒有身子。',
  xiacarp: '逆著飛霞瀑往上跳的金鯉。傳說跳上瑤池的那一條會化成蛟，所以牠們不讓任何東西擋在前面。',
  deepeel: '住在鯨骨裡的大海鰻，身子能把整條迴廊繞一圈。那頭巨鯨的骨頭，就是牠一口一口啃乾淨的。',
  maskshade: '戲台上的影子，戴著一張沒有五官的面具。牠演的是誰，面具上就會慢慢長出誰的臉。',
  clockturtle: '背著一只銅漏壺的老龜，一步一滴，替天闕記著日子。牠走得很慢，可是從來沒有記錯過一天。',
});
if (typeof ENEMY_STATUS !== 'undefined') Object.assign(ENEMY_STATUS, { starmoth: 'weak', maskshade: 'seal' });

// ---------- 新妖物的造型 ----------
if (typeof MON_DRAW !== 'undefined') Object.assign(MON_DRAW, {
  // 機關蛛：背上嵌著一枚齒輪，八條銅腿
  spider(P, f) {
    const s = f ? 0.8 : 0;
    for (let i = 0; i < 4; i++) {
      const kx = 7 - i * 1.7, ky = 10 + i * 0.6 + (i % 2 ? s : -s) * 0.5;
      P.l(10 + i * 1.2, 15.5, kx, ky, 'b', 0.9).l(kx, ky, 5.4 - i * 1.5, 22.8, 'b', 0.8);
      const kx2 = 17 + i * 1.7, ky2 = 9.4 + i * 0.6 + (i % 2 ? -s : s) * 0.5;
      P.l(14 + i * 1.2, 15, kx2, ky2, 'b', 0.9).l(kx2, ky2, 18.6 + i * 1.4, 22.8, 'b', 0.8);
    }
    P.e(16.5, 13.4, 5.6, 4.4, 'a').e(9.6, 15, 3.8, 3.2, 'a');
    P.l(12.8, 11.4, 12.8, 16.8, 'b', 0.6);
    P.e(16.8, 13, 2.4, 2.4, 'c');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.d(16.8 + Math.cos(a) * 3.1 - 0.4, 13 + Math.sin(a) * 3.1 - 0.4, 'c', 0.9, 0.9); }
    P.e(16.8, 13, 1, 1, 'b');
    P.l(6.6, 16.4, 4.4, 18.2, 'w', 0.7).l(4.4, 18.2, 5.2, 19.2, 'w', 0.6).l(7.8, 17.2, 6.6, 19.4, 'w', 0.7);
    P.d(7.2, 14.2, 'e', 1.1, 1.1).d(8.8, 13.6, 'e', 1.1, 1.1).d(7.8, 15.6, 'e', 0.8, 0.8);
    P.d(13.6, 11, 'w', 0.8, 0.8).d(20, 11.6, 'w', 0.8, 0.8).d(19.4, 15.8, 'w', 0.8, 0.8);
  },
  // 寒鴉：鐵灰色的長喙、半張的翅膀，爪下抓著一截斷劍
  crow(P, f) {
    const w = f ? 1.6 : 0;
    P.t(15.6, 14, 23.4, 15.4 + w * 0.3, 22.6, 19.2, 'b').t(15.6, 15.2, 22.2, 20.2, 20.2, 21.4, 'b');
    P.e(12.8, 14.8, 6.2, 4.4, 'a');
    P.t(10.4, 12.4, 20.4, 4 + w, 18.4, 14.6, 'b').l(11.4, 12.2, 19.8, 4.6 + w, 'a', 0.8);
    for (let k = 0; k < 3; k++) P.l(13.4 + k * 1.8, 12.4 + k * 0.6, 19.2 + k * 0.4, 6.4 + w + k * 2.2, 'c', 0.4, true);
    P.e(7, 10.8, 3.4, 3.2, 'a').e(8.6, 13, 2.4, 1.6, 'a');
    P.t(4.2, 9.8, 4.4, 12.2, 0.4, 11.6, 'y').l(4, 11, 1, 11.5, 'b', 0.4, true);
    P.e(6.6, 9.9, 1.1, 1.1, 'c').d(6.2, 9.5, 'e', 1, 1);
    P.l(11.4, 18.6, 10.8, 21.4, 'y', 0.7).l(14.4, 18.6, 14.6, 21.4, 'y', 0.7);
    P.l(5.4, 22.4, 17.2, 21.8, 'y', 1.1).l(5.4, 22.4, 4.2, 22.6, 'w', 0.8).r(17, 20.8, 1.2, 2.6, 'h').r(18.2, 21.4, 2.2, 1, 'h');
  },
  // 戰鼓魂：鼓皮破口裡的一雙眼，兩隻沒有身子的手握著鼓槌
  drum(P, f) {
    const s = f ? 1 : 0;
    P.l(8.2, 17, 5, 23.2, 'y', 1.3).l(15.8, 17, 19, 23.2, 'y', 1.3).l(6.2, 21.2, 17.8, 21.2, 'y', 0.8);
    P.e(12, 11.6, 7.6, 7.2, 'a');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P.d(12 + Math.cos(a) * 6.6 - 0.4, 11.6 + Math.sin(a) * 6.3 - 0.4, 'c', 0.9, 0.9); }
    P.e(12, 11.6, 5.2, 5, 'w');
    P.l(10, 8.6, 12.6, 12, 'o', 0.7, true).l(12.6, 12, 11.2, 15, 'o', 0.7, true).l(12.6, 12, 14.8, 11, 'o', 0.6, true);
    P.d(10.2, 11, 'e', 1.2, 1.1).d(13.8, 12.6, 'e', 1.2, 1.1);
    P.l(7, 17, 6.4, 20 + s * 0.5, 'r', 0.8).l(17, 17, 17.6, 20 - s * 0.5, 'r', 0.8);
    const ly = 4.2 + s * 1.4, ry = 5.6 - s * 1.4;
    P.e(3, ly, 1.7, 1.5, 'h').l(3.8, ly + 0.8, 7.6, 8.6 - s, 'b', 0.9).e(7.8, 8.8 - s, 0.9, 0.9, 'r');
    P.e(21, ry, 1.7, 1.5, 'h').l(20.2, ry + 0.8, 16.4, 7.6 + s, 'b', 0.9).e(16.2, 7.8 + s, 0.9, 0.9, 'r');
    P.l(1.8, ly + 1.4, 0.8, ly + 3, 'h', 0.6, true).l(22.2, ry + 1.4, 23.2, ry + 3, 'h', 0.6, true);
  },
  // 金鯉：弓身往上躍，尾鰭張開，底下濺著水花
  carp(P, f) {
    const s = f ? 0.8 : 0;
    P.t(17.6, 12.4, 23.6, 6.4 - s, 22.6, 12.8, 'c').t(17.6, 13.6, 22.8, 13.4, 23.2, 19.4 + s, 'c');
    P.l(18.6, 13, 22.4, 8.4 - s, 'C', 0.5, true).l(18.6, 13.2, 22.4, 18 + s, 'C', 0.5, true);
    P.e(11.6, 12.6, 7.4, 4.8, 'a').e(17.2, 13, 2.6, 2.4, 'a').e(5.8, 11.8, 3.6, 3.4, 'a');
    P.e(11, 14.8, 5.6, 1.9, 'w');
    for (const [x, y] of [[9, 10.8], [11.4, 10.4], [13.8, 10.8], [16, 11.6], [10.2, 12.8], [12.6, 12.6], [15, 13.2]]) P.d(x, y, 'b', 1, 0.8);
    P.t(7.6, 8.6, 12.6, 5.4 - s, 16.4, 9.2, 'c');
    P.t(8.6, 15.2, 9.8, 19.4 + s, 12.4, 15.6, 'c');
    P.e(4.8, 11, 1.2, 1.2, 'w').d(4.4, 10.6, 'e', 1, 1);
    P.d(2.4, 12.6, 'o', 1, 0.8);
    P.l(2.8, 13.2, 0.8, 16 + s, 'y', 0.5, true).l(4, 13.6, 2.8, 17.2 + s, 'y', 0.5, true);
    P.d(3, 20.4 - s, 'w', 1, 1).d(7.6, 22.2, 'w', 1.2, 0.8).d(13.4, 21 + s, 'w', 1, 1).d(18.6, 22.4, 'w', 0.8, 0.8).d(10.4, 19.2, 'w', 0.6, 0.6);
  },
  // 伶影：戲冠、白面具、長長的水袖
  mask(P, f) {
    const s = f ? 0.8 : 0;
    P.t(7.2, 12.4, 16.8, 12.4, 12 + (f ? 0.8 : -0.8), 23.2, 'b');
    P.l(12, 13, 12 + (f ? 0.5 : -0.5), 21.6, 'c', 0.6, true);
    P.l(7.6, 13, 3.4, 15.6 + s, 'w', 1.8).l(3.4, 15.6 + s, 1.6, 21.4, 'w', 1.5).l(1.6, 21.4, 2.6, 23, 'w', 1.1);
    P.l(16.4, 13, 20.6, 15 - s, 'w', 1.8).l(20.6, 15 - s, 22.4, 20.4, 'w', 1.5).l(22.4, 20.4, 21.4, 22.4, 'w', 1.1);
    P.r(8.4, 11.6, 7.2, 1.6, 'r');
    P.e(12, 3.8, 6.2, 2.2, 'c').r(6.6, 3.8, 10.8, 1.6, 'c');
    P.e(5.6, 3.6, 1.5, 1.5, 'r').e(18.4, 3.6, 1.5, 1.5, 'r').e(12, 1.4, 1.4, 1.3, 'r');
    P.l(5.6, 5, 4.8, 9 + s, 'r', 0.5, true).l(18.4, 5, 19.2, 9 - s, 'r', 0.5, true);
    P.e(12, 8.2, 4.4, 4.2, 'a');
    P.l(9.4, 7, 11, 6.7, 'h', 0.5, true).l(13, 6.7, 14.6, 7, 'h', 0.5, true).l(10.8, 10.6, 13.2, 10.6, 'h', 0.5, true);
    P.d(9.8, 8, 'e', 1.2, 0.6).d(13.2, 8, 'e', 1.2, 0.6);
  },
  // 海鰻：盤起來的長身、腹側一排冷光、張開的大嘴
  eel(P, f) {
    const s = f ? 0.8 : 0;
    const pts = [[23, 21.6], [20, 21.2], [17.4, 19.4], [16.2, 16.4], [17, 13.2 + s * 0.4], [16.4, 10.2], [13.8, 8.4 - s * 0.3], [10.6, 8.2], [8, 9.2]];
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; P.l(x0, y0, x1, y1, 'a', 1.2 + i * 0.42); }
    for (let i = 1; i < pts.length - 1; i += 2) { const [x, y] = pts[i]; P.t(x - 1, y - 1.6 - i * 0.15, x + 1, y - 1.6 - i * 0.15, x + 0.4, y - 3 - i * 0.2 - (i % 4 === 1 ? s : 0), 'b'); }
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; P.d(x - 0.3, y + 0.2, 'c', 0.9, 0.9); }
    P.e(6.4, 10, 3.8, 2.8, 'a');
    P.t(1.4, 11, 7.6, 10.8, 3, 9.4 - s * 0.4, 'a');
    P.t(1.6, 12.4, 8, 11.8, 3.4, 14.4 + s, 'b');
    P.t(1.6, 11.4, 6.8, 11.2, 2.2, 12.8 + s * 0.6, 'o', true);
    for (const x of [2.4, 3.8, 5.2]) { P.d(x, 11, 'w', 0.6, 0.9); P.d(x + 0.5, 12.2 + s * 0.4, 'w', 0.6, 0.8); }
    P.d(6.2, 9, 'e', 1.3, 1.2).d(6.4, 8.8, 'w', 0.5, 0.5);
  },
  // 星砂蛾：寬大的翅膀、羽狀觸角、翅上兩顆星紋
  moth(P, f) {
    const w = f ? 1.4 : 0;
    P.e(7.4, 15.6 + w * 0.3, 4.4, 3.8 - w * 0.3, 'b').e(16.6, 15.6 + w * 0.3, 4.4, 3.8 - w * 0.3, 'b');
    P.t(5, 17, 8, 18, 4.6, 22 - w, 'b').t(19, 17, 16, 18, 19.4, 22 - w, 'b');
    P.e(6.4, 9.4 + w * 0.5, 5.8, 4.8 - w * 0.6, 'a').e(17.6, 9.4 + w * 0.5, 5.8, 4.8 - w * 0.6, 'a');
    P.e(5.8, 9.2 + w * 0.5, 1.8, 1.6, 'c').e(18.2, 9.2 + w * 0.5, 1.8, 1.6, 'c').d(5.4, 8.8 + w * 0.5, 'w', 0.9, 0.9).d(17.8, 8.8 + w * 0.5, 'w', 0.9, 0.9);
    for (const [x, y] of [[3, 7.4], [8.8, 6.6], [2.4, 11], [21, 7.4], [15.2, 6.6], [21.6, 11], [7, 15.4], [17, 15.4]]) P.d(x, y + (y < 12 ? w * 0.5 : 0), 'w', 0.7, 0.7);
    P.e(12, 13.6, 1.9, 5.8, 'y').e(12, 7.6, 2.2, 2, 'y');
    for (let k = 0; k < 4; k++) P.l(10.4, 11.6 + k * 2, 13.6, 11.6 + k * 2, 'b', 0.4, true);
    P.l(11.2, 6.2, 8.4, 1.4, 'y', 0.6).l(12.8, 6.2, 15.6, 1.4, 'y', 0.6);
    for (let k = 0; k < 3; k++) P.d(10.6 - k * 0.9, 4.6 - k * 1.1, 'y', 0.6, 0.6).d(13.2 + k * 0.9, 4.6 - k * 1.1, 'y', 0.6, 0.6);
    P.d(10.8, 7.2, 'e', 1, 1).d(12.4, 7.2, 'e', 1, 1);
    P.d(5, 21.6 - w, 'w', 0.6, 0.6).d(12, 22.6, 'c', 0.7, 0.7).d(19.2, 21 + w, 'w', 0.6, 0.6);
  },
  // 負漏玄龜：龜背上馱著一只滴水的銅漏壺
  clockturtle(P, f, d) {
    if (MON_DRAW.turtle) MON_DRAW.turtle(P, f, d);
    P.r(11, 3.4, 7, 6.4, 'c').r(10.4, 2.6, 8.2, 1.4, 'C').r(11.6, 9.4, 5.8, 1, 'b');
    for (const y of [4.8, 6.4, 8]) P.l(12, y, 13.6, y, 'b', 0.4, true);
    P.l(17.8, 6, 20.4, 6.6, 'c', 0.8).d(20.2, 7.6 + (f ? 1.2 : 0), 'w', 0.7, 1);
    P.l(14.4, 0.4, 14.4, 2.6, 'C', 0.6);
  },
});
if (typeof MON_FORM !== 'undefined') Object.assign(MON_FORM, { gearspider: 'spider', swordcrow: 'crow', wardrum: 'drum', xiacarp: 'carp', maskshade: 'mask', deepeel: 'eel', starmoth: 'moth', clockturtle: 'clockturtle' });
(function () {
  if (typeof MonArt === 'undefined') return;
  const FLY = ['moth', 'mask'], fl0 = Layers.below('MonArt.flying', 'v39floors', MonArt);
  Layers.add('MonArt.flying', 'v39floors', function (id) { return FLY.includes(MonArt.formOf(id)) || fl0.apply(this, arguments); }, MonArt);
  if (typeof Explore !== 'undefined' && Explore.monFlying) { const ef0 = Layers.below('Explore.monFlying', 'v39floors', Explore); Layers.add('Explore.monFlying', 'v39floors', function (id) { return FLY.includes(MonArt.formOf(id)) || ef0.apply(this, arguments); }, Explore); }
})();

// ---------- 新樓層 ----------
const FLOORS39 = {
  // 一周目祕境：等級照 v39bal 的表
  mech: { boss: 'boss_y3', lv: 54, f: { id: 'y2b', name: '千機水閘', nodes: 3,
    desc: '地底的暗河被引進地宮，推著一座三丈高的水車。整座地宮的齒輪，都是從這裡開始轉的。',
    loot: [{ k: 'stone', p: 1, n: [5, 9] }, { k: 'tool', p: 0.08 }, { k: 'curio', id: 'bronze', p: 0.12 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['gearspider', 54], ['puppet', 52], ['mechbird', 53]], special: {} } },
  sword: { boss: 'boss_j3', lv: 68, f: { id: 'j2b', name: '洗劍池', nodes: 3, ambush: 0.2,
    desc: '半山腰的一方寒潭。當年上山埋劍的人，都先在這裡把劍洗乾淨。潭水冷得發藍，水底沉著一層斷劍。',
    loot: [{ k: 'curio', id: 'sword', p: 0.25 }, { k: 'item', id: 'tea', p: 0.3, n: [1, 1] }, { k: 'money', p: 0.3, n: [40, 100] }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['swordcrow', 68], ['swordslave', 66], ['swordghost', 67]], special: {} } },
  star: { boss: 'boss_x3', lv: 68, f: { id: 'x2b', name: '天河棧道', nodes: 3,
    desc: '從星墜湖往上，一條白玉棧道貼著崖壁盤旋。腳下沒有地，只有一條慢慢流動的銀河。',
    loot: [{ k: 'item', id: 'osmanthus', p: 0.25, n: [1, 1] }, { k: 'item', id: 'spring', p: 0.3, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['starmoth', 68], ['jaderabbit', 65], ['meteorgolem', 66]], special: {} } },
  hulao: { boss: 'boss_h3', lv: 84, f: { id: 'h2b', name: '甕城', nodes: 3, ambush: 0.3,
    desc: '白門樓前的甕城，四面城牆圍成一口井。當年衝進來的兵，一個也沒能出去。牆頭上還架著沒拉開的弩。',
    loot: [{ k: 'curio', id: 'oldcoin', p: 0.25 }, { k: 'curio', id: 'sword', p: 0.15 }, { k: 'money', p: 0.4, n: [60, 140] }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 1] }],
    enemies: [['wardrum', 84], ['banneret', 82], ['oldsoldier', 81]], special: {} } },
  xia: { boss: 'boss_w3', lv: 86, f: { id: 'w2b', name: '飛霞瀑', nodes: 3,
    desc: '蟠桃林的盡頭，一道瀑布從雲上落下來，被晚霞染成金紅色。石階就鑿在瀑布旁邊，一路通往瑤池。',
    loot: [{ k: 'item', id: 'goldcarp', p: 0.2, n: [1, 1] }, { k: 'item', id: 'cloudtea', p: 0.2, n: [1, 1] }, { k: 'item', id: 'peach', p: 0.4, n: [1, 2] }, { k: 'tool', p: 0.08 }],
    enemies: [['xiacarp', 86], ['xiafox', 84], ['xiacrane', 83]], special: {} } },
  // 二、三周目祕境：等級夾在前後兩層中間
  guixu: { boss: 'boss_gx3', f: { id: 'gx2b', name: '鯨骨迴廊', nodes: 3,
    desc: '一頭不知死了多少年的巨鯨沉在這裡，肋骨像一道道拱門，一路排到燈塔底下。骨縫裡長滿了會發光的海藻。',
    loot: [{ k: 'item', id: 'dragonkelp', p: 0.25, n: [1, 1] }, { k: 'item', id: 'guibei', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'oldcoin', p: 0.2 }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
    enemies: [['deepeel', 1], ['swirljelly', 0], ['jiaoghost', -1]], special: {} } },
  jing: { boss: 'boss_jy3', f: { id: 'jy2b', name: '回影戲台', nodes: 3,
    desc: '倒影城的盡頭有一座戲台。台上的人影一遍又一遍演著同一齣戲，每一句台詞，都是某個人當年沒說出口的話。',
    loot: [{ k: 'item', id: 'jinghua', p: 0.25, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.15 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
    enemies: [['maskshade', 1], ['regretwisp', 0], ['shadowblade', -1]], special: {} } },
  yunque: { boss: 'boss_yq3', f: { id: 'yq2b', name: '漏刻長廊', nodes: 3, c3: true,
    desc: '雷閣到望更樓之間，是一條掛滿漏壺的長廊。大部分的漏壺早就乾了，壺底結著厚厚的水垢，只有幾只還在一滴一滴地滴，像是每天晚上都有人來添水。',
    loot: [{ k: 'item', id: 'cloudtea', p: 0.3, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'money', p: 0.3, n: [200, 400] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['clockturtle', 1], ['skyguard', 0], ['thunderroc', -1]], special: {} } },
};
const INS39 = {};   // 祕境 → 補上那一層的位置（＝原本頭目那一層的位置）
const Floors39 = {
  floorsOf(area) { return area === 'yunque' ? (typeof YUNQUE !== 'undefined' && YUNQUE ? YUNQUE.floors : null) : (DUNGEONS[area] && DUNGEONS[area].floors); },
  bossIndex(floors, ev) { return floors.findIndex((x) => Object.values(x.special || {}).includes(ev)); },
  // 舊存檔：走過原本頭目那一層的，層數往後挪一層
  fix(g) {
    if (!g || g._floors39) return g;
    const D = g.dungeon;
    if (D && D.reach) for (const a in INS39) if ((D.reach[a] || 0) > INS39[a]) D.reach[a] += 1;
    for (const t of [...(g.teams || []), ...(g.teamPrev || [])]) if (t && INS39[t.area] != null && t.fi >= INS39[t.area]) t.fi += 1;
    g._floors39 = 1;
    return g;
  },
};
(function () {
  const lvs = (f) => (f.enemies || []).map((e) => (Array.isArray(e) ? e[1] : (ENEMIES[e] || {}).L || 0));
  for (const area in FLOORS39) {
    const S = FLOORS39[area], fl = Floors39.floorsOf(area); if (!fl || fl.some((x) => x.id === S.f.id)) continue;
    const i = Floors39.bossIndex(fl, S.boss); if (i < 1) continue;
    const prev = fl[i - 1], boss = fl[i], f = Object.assign({}, S.f);
    f.cost = Math.round(((prev.cost || 0) + (boss.cost || 0)) / 2);
    if (S.lv) f.lv = S.lv;
    else {
      f.lv = Math.round((prev.lv + boss.lv) / 2);
      const p = lvs(prev), b = lvs(boss), base = Math.round(((p.length ? Math.max(...p) : prev.lv) + (b.length ? Math.min(...b) : boss.lv)) / 2);
      f.enemies = f.enemies.map(([id, d]) => [id, base + d]);
      const nid = f.enemies[0][0]; if (ENEMIES[nid]) ENEMIES[nid].L = f.enemies[0][1];
    }
    fl.splice(i, 0, f);
    INS39[area] = i;
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  if (typeof Explore !== 'undefined') Explore._bossFloor = null;

  // ---------- 任務提示：「某祕境」第 N 層 ----------
  const byName = {};
  for (const a in INS39) { const A = a === 'yunque' ? YUNQUE : DUNGEONS[a]; if (A) byName[A.name] = a; }
  const fixText = (s) => (typeof s !== 'string' ? s : s.replace(/「([^」]+)」第 (\d+) 層/g, (m, nm, n) => {
    const a = byName[nm]; return a && +n - 1 >= INS39[a] ? `「${nm}」第 ${+n + 1} 層` : m;
  }));
  if (typeof QUESTS !== 'undefined') for (const q of QUESTS) for (const st of q.steps || []) {
    for (const k of ['text', 'hint']) {
      // v153：寫成 getter 的（主線二玄塵那一步）不在載入時讀，包一層 getter，等玩的時候才算（以前在這裡讀，劇情檔還沒載完會記一筆錯）
      const dsc = Object.getOwnPropertyDescriptor(st, k);
      if (dsc && dsc.get) { Object.defineProperty(st, k, { get() { return fixText(dsc.get.call(this)); }, configurable: true, enumerable: true }); continue; }
      if (typeof st[k] === 'string') st[k] = fixText(st[k]);
      else if (typeof st[k] === 'function') { const f0 = st[k]; st[k] = function () { return fixText(f0.apply(this, arguments)); }; }
    }
  }
  // 九霄樂師：要走到流霞仙島頭目那一層才開始
  if (typeof QUEST !== 'undefined' && QUEST.c3_gq) QUEST.c3_gq.started = () => ((typeof Heaven === 'undefined' || Heaven.n() >= 3) &&
    ((G.dungeon.reach || {}).xia || 0) >= Floors39.bossIndex(DUNGEONS.xia.floors, 'boss_w3') + 1) || !!G.companions.guqu;

  // ---------- 存檔 ----------
  if (typeof State === 'undefined') return;
  const mg0 = Layers.below('State.migrate', 'v39floors', State);
  if (mg0) Layers.add('State.migrate', 'v39floors', function (g) { const out = mg0.apply(this, arguments); try { Floors39.fix(out || g); } catch (e) { Dbg.err(e); } return out; }, State);
  const ng0 = Layers.below('State.newGame', 'v39floors', State);
  if (ng0) Layers.add('State.newGame', 'v39floors', function () { const g = ng0.apply(this, arguments); if (g) g._floors39 = 1; return g; }, State);
})();

// ---------- 新樓層的背景 ----------
if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
  // 千機水閘：暗河從水道落下，推著一座大水車
  y2b(g, R) {
    BGX.vgrad(g, 0, 180, '#0e0a06', '#2a1e12');
    BGX.blocks(g, 0, 132, '#30220f');
    BGX.r(g, 0, 36, 150, 10, '#4a3420'); BGX.r(g, 0, 36, 150, 2, '#6a5030'); BGX.r(g, 0, 42, 146, 3, '#3a7a9a');
    for (let y = 46; y < 150; y += 2) BGX.r(g, 140, y, 9, 2, (y % 6) ? '#4a9ac0' : '#8ad0f0');
    const cx = 200, cy = 94;
    for (let a = 0; a < Math.PI * 2; a += 0.03) BGX.r(g, cx + Math.cos(a) * 44 - 1, cy + Math.sin(a) * 44 - 1, 3, 3, '#6a4a28');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; BGX.line(g, cx, cy, cx + Math.cos(a) * 43, cy + Math.sin(a) * 43, '#5a4024', 2); BGX.r(g, cx + Math.cos(a) * 47 - 4, cy + Math.sin(a) * 47 - 4, 8, 8, '#7a5a30'); }
    BGX.disc(g, cx, cy, 8, '#8a6a3a'); BGX.disc(g, cx, cy, 3, '#40e0f0');
    LGX.gear(g, 276, 40, 18, '#8a6a3a'); LGX.gear(g, 298, 80, 11, '#7a5a30'); LGX.gear(g, 60, 92, 14, '#7a5a30');
    LGX.pipe(g, 0, 130, 120, '#5a4428'); LGX.pipe(g, 250, 320, 118, '#5a4428');
    BGX.ground(g, 140, '#241a10', '#342616', R, 100);
    BGX.water(g, R, 150, 165, '#2a5a78'); BGX.r(g, 0, 149, 320, 1, '#6a5030'); BGX.r(g, 0, 165, 320, 2, '#4a3420');
    for (let i = 0; i < 14; i++) BGX.r(g, 130 + R() * 30, 146 + R() * 6, 2, 1, '#c8f0ff');
    BGX.lantern(g, 40, 70, '#40c8d8'); BGX.lantern(g, 100, 70, '#40c8d8');
    return { L: [{ x: 40, y: 70, c: '#60e0f0', r: 12 }, { x: 100, y: 70, c: '#60e0f0', r: 12 }, { x: cx, y: cy, c: '#40f0ff', r: 14 }], fx: ['drips', 'dust'] };
  },
  // 洗劍池：雪地上的寒潭，水裡插著斷劍
  j2b(g, R) {
    BGX.vgrad(g, 0, 120, '#0a1020', '#34465e'); BGX.stars(g, R, 60, 80); BGX.moon(g, 236, 28, 11);
    BGX.ridge(g, R, 96, 36, '#c8d2e0', 5, 0.5); BGX.ridge(g, R, 110, 22, '#26304a', 4, 0.6);
    BGX.ground(g, 116, '#bcc6d4', '#a0acbc', R, 140);
    for (let y = 128; y < 172; y++) { const t = (y - 150) / 22, w = Math.round(132 * Math.sqrt(Math.max(0, 1 - t * t))); BGX.r(g, 160 - w, y, w * 2, 1, y % 5 ? '#1a3a5a' : '#24507a'); }
    for (let k = 0; k < 7; k++) BGX.r(g, 230 - (12 - k * 2) / 2 + (k % 2 ? 2 : -2), 134 + k * 5, 12 - k * 1.4 + 6, 1, '#c8d8f0');
    for (let i = 0; i < 13; i++) LGX.sword(g, 60 + R() * 200, 142 + R() * 22, 5 + R() * 8, R() < 0.5 ? '#8a96a8' : '#6a7484');
    BGX.rock(g, 34, 152, 40, 20, '#6a7488'); BGX.rock(g, 292, 148, 44, 24, '#5a6478');
    BGX.pine(g, 18, 130, 46, '#1a2a2a'); BGX.pine(g, 306, 126, 52, '#1a2a2a');
    BGX.r(g, 150, 102, 20, 26, '#8a909c'); BGX.r(g, 150, 102, 20, 2, '#a8aeb8'); BGX.r(g, 156, 108, 8, 14, '#5a606c');
    return { L: [{ x: 230, y: 150, c: '#a0c0ff', r: 20 }], fx: ['fog', 'wispsBlue'] };
  },
  // 天河棧道：銀河從腳下流過，白玉棧道貼著崖壁往上
  x2b(g, R) {
    BGX.vgrad(g, 0, 180, '#06041a', '#221a50'); BGX.stars(g, R, 160, 180, '#e0d8ff');
    g.save(); g.globalAlpha = 0.14; for (let k = 0; k < 30; k++) BGX.disc(g, 330 - k * 12, k * 6.4, 20, '#a0a8ff'); g.restore();
    for (let i = 0; i < 900; i++) { const t = R(); BGX.r(g, 330 - t * 360 + (R() - 0.5) * 50, t * 190 + (R() - 0.5) * 30, 1, 1, R() < 0.3 ? '#ffffff' : R() < 0.5 ? '#c8d0ff' : '#8a90e0'); }
    for (let y = 0; y < 180; y++) { const w = 46 + Math.sin(y * 0.07) * 10 + (y > 110 ? (y - 110) * 0.5 : 0); BGX.r(g, 0, y, w, 1, BGX.mix('#1a1630', '#2e2850', y / 180)); }
    for (let k = 0; k < 10; k++) {
      const x = 60 + k * 24, y = 170 - k * 11;
      BGX.r(g, x, y, 30, 4, '#e8e8f4'); BGX.r(g, x, y + 4, 30, 2, '#9a98b8');
      BGX.r(g, x + 2, y - 8, 1, 8, '#c8c8dc'); BGX.r(g, x + 27, y - 8, 1, 8, '#c8c8dc'); BGX.r(g, x, y - 8, 30, 1, '#d8d8ec');
    }
    const L = [];
    for (const k of [1, 5, 8]) { const x = 74 + k * 24, y = 170 - k * 11; BGX.stoneLantern(g, x, y, '#c8c4d8'); L.push({ x, y: y - 14, c: '#a0c0ff', r: 10 }); }
    return { L, fx: ['sparkles'] };
  },
  // 甕城：四面高牆圍成的井，地上插滿箭
  h2b(g, R) {
    BGX.vgrad(g, 0, 100, '#1a0606', '#4a1a12'); BGX.moon(g, 160, 24, 10, '#f07050', '#f08060');
    BGX.r(g, 0, 50, 320, 80, '#3a2622'); for (let y = 56; y < 130; y += 8) BGX.r(g, 0, y, 320, 1, '#2a1a18');
    for (let x = 0; x < 320; x += 14) BGX.r(g, x, 44, 8, 6, '#3a2622');
    BGX.r(g, 140, 86, 40, 44, '#120808'); BGX.disc(g, 160, 86, 20, '#120808');
    for (let x = 0; x < 64; x++) { const top = 16 + x * 0.5, bot = 172 - x * 0.6; BGX.r(g, x, top, 1, bot - top, BGX.mix('#22140f', '#3a2622', x / 64)); }
    for (let x = 256; x < 320; x++) { const k = 320 - x, top = 16 + k * 0.5, bot = 172 - k * 0.6; BGX.r(g, x, top, 1, bot - top, BGX.mix('#22140f', '#3a2622', k / 64)); }
    for (const [x, y] of [[30, 60], [290, 60], [100, 40], [220, 40]]) { BGX.r(g, x - 6, y, 12, 2, '#6a4a2a'); BGX.r(g, x - 1, y - 3, 2, 8, '#4a3020'); }
    BGX.ground(g, 130, '#3a2a1a', '#4a3622', R, 140);
    for (let i = 0; i < 26; i++) { const x = 70 + R() * 180, y = 136 + R() * 40; BGX.line(g, x, y, x - 3, y - 9, '#5a4028'); BGX.r(g, x - 4, y - 11, 3, 2, '#c8b8a0'); }
    BGX.bones(g, R, 110, 160); BGX.skull(g, 210, 168);
    BGX.banner(g, 124, 56, 10, 26, '#7a1a10'); BGX.banner(g, 196, 56, 10, 26, '#7a1a10');
    BGX.torch(g, 118, 100); BGX.torch(g, 202, 100);
    return { L: [{ x: 118, y: 96, c: '#ff9040', r: 12, flame: true }, { x: 202, y: 96, c: '#ff9040', r: 12, flame: true }], fx: ['dust', 'fogRed'] };
  },
  // 飛霞瀑：雲上落下的金紅瀑布，旁邊鑿著石階
  w2b(g, R) {
    BGX.vgrad(g, 0, 120, '#2a1438', '#e8889a'); BGX.stars(g, R, 30, 50, '#ffe8f4');
    XGX.clouds(g, R, 26, 5, '#ffc0c8', 0.5);
    const cliff = (x, top) => { BGX.r(g, x, top, 1, 180 - top, '#5a3a4a'); BGX.r(g, x, top, 1, 2, '#7a5266'); };
    for (let x = 0; x < 128; x++) cliff(x, 36 + Math.sin(x * 0.09) * 6 + (128 - x) * 0.1);
    for (let x = 192; x < 320; x++) cliff(x, 26 + Math.cos(x * 0.08) * 6 + (x - 192) * 0.12);
    for (let i = 0; i < 40; i++) { const x = R() < 0.5 ? R() * 120 : 196 + R() * 124, y = 60 + R() * 110; BGX.r(g, x, y, 8 + R() * 14, 2, '#4a2e3e'); BGX.r(g, x, y - 1, 6 + R() * 8, 1, '#6a4658'); }
    BGX.r(g, 128, 0, 64, 150, '#f4a48c');
    for (let i = 0; i < 70; i++) { const x = 128 + Math.floor(R() * 64), y = R() * 150; BGX.r(g, x, y, 1, 10 + R() * 30, R() < 0.35 ? '#fff4e8' : '#ffc8b0'); }
    BGX.r(g, 128, 0, 2, 150, '#d88070'); BGX.r(g, 190, 0, 2, 150, '#d88070');
    for (let y = 140; y < 180; y++) { const t = (y - 160) / 20, w = Math.round(70 * Math.sqrt(Math.max(0, 1 - t * t))); BGX.r(g, 160 - w, y, w * 2, 1, y % 4 ? '#e0909a' : '#f0b0b0'); }
    for (let i = 0; i < 30; i++) BGX.r(g, 110 + R() * 100, 150 + R() * 24, 4 + R() * 8, 1, '#fff0f0');
    g.save(); g.globalAlpha = 0.55; for (let k = 0; k < 12; k++) BGX.disc(g, 124 + R() * 72, 144 + R() * 8, 7 + R() * 7, '#fff4f4'); g.restore();
    for (let k = 0; k < 10; k++) { const x = 204 + k * 11, y = 172 - k * 13; BGX.r(g, x, y, 18, 4, '#d8c8c0'); BGX.r(g, x, y + 4, 18, 2, '#8a6a70'); }
    XGX.peachTree(g, R, 38, 64, 40); XGX.peachTree(g, R, 92, 54, 30);
    return { L: [{ x: 160, y: 150, c: '#ffd0c0', r: 26 }], fx: ['petals', 'sparkles'] };
  },
  // 鯨骨迴廊：一道道肋骨拱門，骨縫裡發光的海藻
  gx2b(g, R) {
    BGX.vgrad(g, 0, 180, '#020c14', '#08303a');
    for (let i = 0; i < 12; i++) BGX.r(g, R() * 320, R() * 120, 1, 6 + R() * 10, '#12505a');
    BGX.glow(g, 160, 128, 24, '#fff0a0', 0.14);
    BGX.ground(g, 150, '#102a2e', '#1a3a3c', R, 100);
    const rib = (rx, ry, c, t) => { for (let a = Math.PI; a <= Math.PI * 2; a += 0.015) BGX.r(g, 160 + Math.cos(a) * rx, 150 + Math.sin(a) * ry, t, t, c); };
    for (let k = 0; k < 6; k++) { const s = 0.28 + k * 0.15; rib(170 * s, 136 * s, BGX.mix('#2a3a3a', '#d8d0b8', k / 5), k > 3 ? 4 : k > 1 ? 3 : 2); }
    for (let x = 0; x < 320; x += 10) { BGX.disc(g, x, 12, 5, '#c8c0a8'); BGX.r(g, x - 1, 3, 2, 6, '#a8a088'); }
    const L = [];
    for (let i = 0; i < 46; i++) { const x = R() * 320, y = 50 + R() * 100; BGX.r(g, x, y, 1, 2 + R() * 3, '#60f0c0'); if (i % 12 === 0) L.push({ x, y, c: '#60f0d0', r: 8 }); }
    L.push({ x: 160, y: 128, c: '#fff0a0', r: 16 });
    return { L, fx: ['wispsBlue', 'drips'] };
  },
  // 回影戲台：紅幕、破鏡，台上站著幾個影子
  jy2b(g, R) {
    BGX.vgrad(g, 0, 180, '#0c0616', '#2a1a3a');
    BGX.disc(g, 160, 66, 36, '#3a2a4a'); BGX.disc(g, 160, 66, 33, '#a8a0c8'); BGX.disc(g, 160, 66, 29, '#c8c4e0');
    AGX.crack(g, R, 160, 66, 5, 30, '#3a2a4a');
    BGX.r(g, 24, 12, 272, 10, '#3a1a14'); BGX.r(g, 24, 22, 272, 4, '#c8a050');
    for (let x = 34; x < 96; x++) { const bot = 104 + Math.sin(x * 0.5) * 3 - (x - 34) * 0.5; BGX.r(g, x, 26, 1, bot - 26, x % 5 ? '#8a1a2a' : '#6a1020'); }
    for (let x = 224; x < 286; x++) { const bot = 104 + Math.sin(x * 0.5) * 3 - (286 - x) * 0.5; BGX.r(g, x, 26, 1, bot - 26, x % 5 ? '#8a1a2a' : '#6a1020'); }
    BGX.pillar(g, 30, 122, 10, 100, '#6a1a1a'); BGX.pillar(g, 290, 122, 10, 100, '#6a1a1a');
    BGX.r(g, 20, 120, 280, 30, '#4a2a20'); BGX.r(g, 20, 120, 280, 3, '#7a4a30'); for (let x = 20; x < 300; x += 20) BGX.r(g, x, 123, 1, 27, '#3a2018');
    for (const [x, h] of [[118, 30], [160, 34], [204, 28]]) { BGX.disc(g, x, 120 - h, 5, '#140a1a'); for (let k = 0; k < h - 5; k++) BGX.r(g, x - 4 - k * 0.14, 120 - h + 5 + k, 8 + k * 0.28, 1, '#140a1a'); }
    BGX.ground(g, 150, '#1a1028', '#2a1a38', R, 80);
    BGX.lantern(g, 70, 36, '#d83a6a'); BGX.lantern(g, 250, 36, '#d83a6a');
    return { L: [{ x: 70, y: 36, c: '#ff80a0', r: 12 }, { x: 250, y: 36, c: '#ff80a0', r: 12 }, { x: 160, y: 66, c: '#d0c0ff', r: 26 }], fx: ['fogPurple', 'dust'] };
  },
  // 漏刻長廊：紅柱長廊，柱間掛著一串串滴水的銅漏壺
  yq2b(g, R) {
    BGX.vgrad(g, 0, 180, '#141230', '#6a5a80');
    BGX.glow(g, 160, 96, 60, '#ffe0a0', 0.1);
    for (let i = 0; i < 9; i++) HGX.cloud(g, R() * 320, 150 + R() * 26, 50 + R() * 50, i % 2 ? '#d8d0e8' : '#c0b8d8');
    BGX.r(g, 0, 132, 320, 10, '#e8e0d0'); BGX.r(g, 0, 142, 320, 3, '#a89880');
    for (const x of [20, 90, 160, 230, 300]) BGX.pillar(g, x, 132, 10, 110, '#b83a2a');
    BGX.r(g, 0, 12, 320, 10, '#3a2a20'); BGX.r(g, 0, 22, 320, 3, '#e0b048');
    const L = [];
    for (const x of [55, 125, 195, 265]) {
      BGX.r(g, x, 25, 1, 14, '#8a7a5a');
      BGX.r(g, x - 8, 39, 16, 10, '#b8883a'); BGX.r(g, x - 9, 39, 18, 2, '#e0b860'); BGX.r(g, x + 8, 44, 4, 1, '#b8883a');
      BGX.r(g, x - 1, 49, 1, 9, '#8a7a5a');
      BGX.r(g, x - 6, 58, 12, 9, '#a87830'); BGX.r(g, x - 7, 58, 14, 2, '#d8a850'); BGX.r(g, x + 6, 62, 3, 1, '#a87830');
      BGX.r(g, x - 7, 82, 14, 16, '#9a7030'); BGX.r(g, x - 8, 82, 16, 2, '#c89a48'); BGX.r(g, x - 1, 72, 2, 12, '#e8d8a8');
      for (const y of [47, 52, 68, 74]) BGX.r(g, x + (y < 60 ? 11 : 8), y, 1, 2, '#a0d8ff');
      L.push({ x, y: 88, c: '#ffe0a0', r: 9 });
    }
    return { L, fx: ['sparkles', 'drips'] };
  },
});

;
// ===== [v39bal.js] 周目帶錢減半、一周目祕境等級表 =====
// ============================================================
//  v39 平衡
//  ・周目繼承：銀兩帶一半，加上開店本錢 500 文（2026-12-14 改成全部帶過去）
//  （載入順序：… → v38icons → v39bal → v39cook → v39shop → v39hint → v39ui）
// ============================================================
const BAL39 = { moneyCarry: typeof process !== 'undefined' && process.env && process.env.MC39 ? +process.env.MC39 : 0.5 };   // 2026-12-14：試過全部繼承，使用者決定改回一半（魄商店另外可以換銀兩，見 v101cash.js）

// ---------- 周目繼承：銀兩（BAL39.moneyCarry 是帶過去的比例） ----------
(function () {
  const it = INHERIT.find(o => o.id === 'money');
  if (it) it.desc = BAL39.moneyCarry >= 1 ? '上一輪的銀兩全部帶過來，加上開店本錢' : '上一輪銀兩的一半，加上開店本錢';
  const cut = (rec) => {
    if (!rec || !rec.carry || rec._v39m) return rec;
    return Object.assign({}, rec, { _v39m: true, carry: Object.assign({}, rec.carry, { money: Math.floor(Math.max(0, rec.carry.money || 0) * BAL39.moneyCarry) }) });
  };
  const sum0 = Layers.below('Cycle.summaryHTML', 'v39bal', Cycle);
  Cycle.onApplyRec(cut, 'v39bal.js');
  Layers.add('Cycle.summaryHTML', 'v39bal', function (rec) { return sum0.call(this, cut(rec)); }, Cycle);
})();

// ---------- 一周目祕境的妖物等級拉開 ----------
// 礦坑 1～37、古墓 18～58、狐林 36～64、地宮 40～60、劍冢／摘星台 58～72、虎牢 68～92、流霞 72～92
// 每層的妖物照原本跟樓層的差距一起挪；頭目跟著墊高，保持比那一帶的妖物強
const LV39 = {
  floors: {
    tomb:  [18, 25, 32, 40, 48, 58],
    fox:   [36, 43, 50, 57, 64],
    mech:  [40, 47, 54, 60],   // v39：每個祕境的頭目至少在第 4 層（v39floors.js 在頭目前面補一層）
    sword: [58, 63, 68, 72],
    star:  [58, 63, 68, 72],
    hulao: [68, 76, 84, 92],
    xia:   [72, 79, 86, 92],
  },
  boss: { blackfox: 68, colossus: 64, swordsoul: 76, skywolf: 76, xiadragon: 96, halberdsoul: 99 },   // 2026-12-18：流霞蛟王 105 → 96、畫戟戰魂 105 → 99（作者決定；一周目上限 99）
  // 二周目起：一周目祕境的妖物（頭目、深層除外）再往上
  ng: { 2: 20, 3: 30 },
  c1areas: ['quarry', 'tomb', 'fox', 'mech', 'sword', 'star', 'hulao', 'xia'],
};
(function () {
  const B = typeof globalThis !== 'undefined' && globalThis.__LV39 ? Object.assign({}, LV39, globalThis.__LV39) : LV39;
  const minL = {};
  for (const area of LV39.c1areas) {
    const A = DUNGEONS[area]; if (!A) continue;
    A.floors.forEach((f, i) => {
      if (!f || f.c3) return;
      const to = B.floors[area] && B.floors[area][i];
      const k = to != null && !f._lv39 ? to - f.lv : 0;
      if (to != null && !f._lv39) { f._lv39 = f.lv; f.lv = to; }
      f.enemies = (f.enemies || []).map(e => {
        const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id]; if (!d) return e;
        const L = Math.max(1, (Array.isArray(e) ? e[1] : d.L) + k);
        if (!d.boss) minL[id] = Math.min(minL[id] || 999, L);
        return Array.isArray(e) ? [id, L].concat(e.slice(2)) : [id, L];
      });
    });
  }
  for (const id in minL) if (ENEMIES[id] && !ENEMIES[id].c3) ENEMIES[id].L = minL[id];   // 圖鑑上的等級：最早遇得到的那一層
  for (const id in B.boss) if (ENEMIES[id]) ENEMIES[id].L = B.boss[id];
})();

// 二周目起：一周目祕境的妖物再往上
(function () {
  if (typeof Explore === 'undefined' || !Explore.lvSpec) return;
  // （改包 Explore.lvSpec：遇敵時帶頭的、同夥，還有劇情引發的戰鬥都會經過這裡）
  const lv0 = Layers.below('Explore.lvSpec', 'v39bal', Explore);
  Layers.add('Explore.lvSpec', 'v39bal', function (m) {
    m = lv0.apply(this, arguments);
    const r = Explore.run, c = (typeof G !== 'undefined' && G && G.cycle) || 1;
    const k = c >= 2 && r && !r.arena && LV39.c1areas.includes(r.areaId) ? (LV39.ng[Math.min(3, c)] || 0) : 0;
    const f = r && r.area && r.area.floors && r.area.floors[r.fi];
    return k && !(f && f.c3) && m && ENEMIES[m.id] && !ENEMIES[m.id].boss ? Object.assign({}, m, { L: Math.max(1, (m.L || ENEMIES[m.id].L || 1) + k) }) : m;
  }, Explore);
})();
