// ============================================================
//  v88：三周目深層樓層（打贏原本的尾王才通得過、隱藏王前面那十層）換成新的妖物
//  ・十層各換成兩種新妖物，一共二十種（DEEP88.M）。等級比原本那一層最高的妖物再高 2～4 級，
//    生命、攻擊也比原本的深層妖物高一些（數值寫在每一隻的 hp／atk／def）
//  ・每一隻都有自己的名字、圖鑑說明、屬性、招式和掉落；只在三周目出現，三周目以前圖鑑看不到
//  ・外觀：借原本某種妖物的身形（ref），換一套顏色，再疊上自己的特徵（角、晶刺、光環、飄帶、浮劍……）。
//    疊圖掛在 MonArt.DETAIL43[身形] 上，只畫這二十隻；攻擊、受傷姿勢時照身體重心的位移一起挪
//  ・舊的深層妖物還留在牠們原本的樓層，只是不再出現在深層
//  ・數值改動寫在 docs/三周目深層妖物-2026-12-13.md
// ============================================================
const DEEP88 = {
  // 新妖物的等級：原本那一層最高等級＋這個數（第一種、第二種）
  LV: [2, 4],
  // 體型：原本身形的大小再乘這個數
  SIZE: 1.1,
  // 每層換上的妖物（照順序）
  FLOOR: {
    quarry: ['veindrake', 'magmacolossus'], tomb: ['soullamp', 'letheguard'], fox: ['snowfox', 'frostmoth'],
    mech: ['armillspider', 'goldkite'], sword: ['abysssword', 'ninesword'], star: ['starcarp', 'starsteed'],
    hulao: ['ghostarmor', 'bonedrum'], xia: ['jadecrane', 'jadeblossom'], guixu: ['abyssjiao', 'abysscrab'], jing: ['mirrormask', 'shardwraith'],
  },
  // ref：借誰的身形；el：屬性；sk：招式 [名字, 1＝群體]；art：疊在身上的特徵（座標是 24 格的設計座標）
  M: {
    // ---------- 地心熔爐 ----------
    veindrake: {
      ref: 'lavalizard', name: '焚脈龍蜥', tags: ['beast', 'fire'], hp: 1.2, atk: 1.15, def: 1.05, drop: ['firepepper', 0.15], el: 'huo', sk: ['熔脈吐息', 1],
      info: '鱗片黑得像燒過的炭，鱗縫裡流著岩漿。背上的晶刺一亮，四周的石頭都跟著發燙。',
      pal: { o: '#120406', a: '#3a1e22', b: '#1e0c10', e: '#fff7a0', w: '#ff9a40', q: '#ff7a1a', r: '#ff4030', 1: '#ffd060', 2: '#ff6a1a', 3: '#6a3428' },
      art(p, f) {
        p.l(3.5, 14.2, 6.5, 11.2, '3', 1.1); p.l(5.2, 14.4, 8.6, 12, '3', 0.9);
        p.d(6.3, 11, '1'); p.d(8.4, 11.8, '1');
        [[7, 3], [10, 4.2], [13, 4.8], [16, 4], [19, 3]].forEach(([x, h]) => { p.t(x - 1.1, 14.6, x + 1.1, 14.6, x + 0.7, 14.6 - h, '2'); p.t(x - 0.3, 14.6, x + 0.5, 14.6, x + 0.7, 14.6 - h + 0.6, '1', true); });
        p.l(4, 16.2, 9, 17, '1', 0.6, true); p.l(9, 17, 14, 16.4, '1', 0.6, true); p.l(14, 16.4, 20, 17.6, '1', 0.6, true);
        if (f) p.d(21.5, 10.5, '1');
      },
    },
    magmacolossus: {
      ref: 'crystalgolem', name: '熔晶巨像', tags: ['stone', 'fire'], hp: 1.3, atk: 1.05, def: 1.4, el: 'tu', sk: ['熔晶崩擊', 1],
      info: '熔爐裡的岩漿冷了又熱、熱了又冷，最後自己站了起來。胸口那團火從來沒有熄過。',
      pal: { o: '#140806', a: '#4a3030', b: '#2a1818', A: '#5a3a34', c: '#ff7a30', e: '#fff0a0', w: '#ffc080', 1: '#ffb040', 2: '#ff5a1a', 3: '#fff0b0' },
      art(p, f) {
        p.t(8.5, 8.5, 10.7, 8.5, 9.3, 3.6, '2'); p.t(11.2, 7.2, 13.6, 7.2, 12.3, 1.6, '1'); p.t(14, 7.6, 16.2, 7.6, 15.6, 3.4, '2');
        p.t(18, 11.2, 20.2, 11.2, 19.8, 6.6, '2'); p.t(19.8, 12.4, 21.8, 12.4, 22, 8.4, '1');
        p.e(15.5, 15.6, 2.1, 2, '2', true); p.e(15.5, 15.6, 1.1, 1.1, '3', true);
        p.l(11, 17.5, 12.6, 20.5, '2', 0.6, true); p.l(18, 18, 19.5, 21, '2', 0.6, true); p.l(5, 15, 5.8, 18, '2', 0.5, true);
        p.e(4.6, 20.2, 1.5, 1.2, '1', true);
        p.d(10 + f, 23.2, '2');
      },
    },
    // ---------- 黃泉渡口 ----------
    soullamp: {
      ref: 'wraith', name: '渡魂燈姬', tags: ['undead', 'spirit'], hp: 1.15, atk: 1.15, def: 1, drop: ['ginseng', 0.12], el: 'mo', sk: ['引魂燈火', 0],
      info: '提著燈在黃泉渡口等人的女鬼。她說燈是替迷路的人點的，可是跟著燈走的人都沒有回來。',
      pal: { o: '#0a0c08', h: '#1c1a14', w: '#f4f0d8', e: '#40ffb0', r: '#3a6a50', a: '#d8d4b0', b: '#a8a080', 1: '#ffd860', 2: '#6a4a28', 3: '#9affd0', 4: '#c03030' },
      art(p, f) {
        p.back(() => { p.c(13.5, 4, 17.5, 8, 16.5, 15, 1.3, 'b'); });
        p.r(9.4, 2.6, 4.6, 0.9, 'w'); p.d(11.5, 1.8, '4');
        p.l(6.6, 13, 3.6, 7, '2', 0.8);
        p.l(3.6, 7, 3.6, 8.4, '2', 0.4);
        p.e(3.6, 10.2, 1.6, 1.9, '1', true); p.r(2.3, 8.2, 2.6, 0.6, '2'); p.r(2.3, 11.9, 2.6, 0.6, '2');
        p.l(3.6, 12.6, 3.6, 14.2, '4', 0.5);
        p.e(19, 6 + f * 0.6, 0.8, 1.2, '3', true); p.e(20, 12 - f * 0.6, 0.7, 1, '3', true); p.e(5, 18 + f * 0.6, 0.8, 1.1, '3', true);
      },
    },
    letheguard: {
      ref: 'skeleton', name: '忘川骨卒', tags: ['undead'], hp: 1.2, atk: 1.1, def: 1.15, el: 'shui', sk: ['忘川鎖魂', 0],
      info: '戴著斗笠的骨頭兵，在渡口來回巡著。身上纏的鐵鍊是從忘川裡撈上來的，還在滴水。',
      pal: { o: '#060c0c', w: '#a8c8c0', e: '#40ffd0', k: '#2a3a3a', y: '#d0d8e0', r: '#1a3a3a', g: '#2a6a5a', j: '#3a2a1a', 1: '#6a5a30', 2: '#9a8a50', 3: '#6af0d0', 4: '#4a5a5a' },
      art(p, f) {
        p.back(() => { p.e(12, 22.6, 5, 0.9, '3', true); });
        p.t(6.6, 6.4, 16.4, 6.4, 11.5, 2.2, '1'); p.l(6.6, 6.4, 16.4, 6.4, '2', 0.6);
        for (let i = 0; i <= 5; i++) p.e(10 + i, 10 + i * 1.2, 0.5, 0.5, '4');
        p.d(16.2, 17.4 + f, '3');
      },
    },
    // ---------- 千狐雪境 ----------
    snowfox: {
      ref: 'wildfox', name: '雪魄靈狐', tags: ['beast'], hp: 1.15, atk: 1.2, def: 1, drop: ['osmanthus', 0.15], el: 'xian', sk: ['雪魄冰嵐', 1],
      info: '在千狐雪境裡修了很久的狐狸，長出了三條尾巴。牠走過的地方，雪會自己結成冰花。',
      pal: { o: '#1a2a40', a: '#eef6ff', b: '#b8cce8', e: '#40c8ff', w: '#ffffff', m: '#3a2a48', 1: '#a8e0ff', 2: '#d8f0ff', 3: '#6ab0e8' },
      art(p, f) {
        p.back(() => {
          p.c(19, 13, 22.5, 9, 23.5, 3.5, 2, 'b'); p.e(23.5, 3.2, 1.2, 1.2, 'w');
          p.c(19, 14.5, 24, 14.5, 26.5, 9.5, 1.9, 'b'); p.e(26.5, 9.2, 1.2, 1.2, 'w');
        });
        p.t(3.6, 10.6, 5.6, 10.6, 4.4, 7.6, '1'); p.d(4.4, 8.6, 'w');
        p.e(8.5, 22.2, 1.5, 0.6, '2', true); p.e(17.5, 22.2, 1.5, 0.6, '2', true);
        p.d(1 + f, 6, '1'); p.d(13, 8 - f, 'w'); p.d(24, 18 + f, '1');
      },
    },
    frostmoth: {
      ref: 'starmoth', name: '凝霜蛾', tags: ['beast'], hp: 1.15, atk: 1.1, def: 1.05, drop: ['lingzhi', 0.1], el: 'shui', sk: ['凝霜鱗粉', 1],
      info: '翅膀像冰片一樣透明的大蛾子。牠一搧翅膀，空中就落下細細的霜。',
      pal: { o: '#0a1828', a: '#a8d8f8', b: '#6898c8', c: '#ffffff', e: '#0a1828', w: '#ffffff', y: '#e0f4ff', 1: '#c8f0ff', 2: '#60c8ff' },
      art(p, f) {
        p.t(-0.4, 5.2, 1.6, 6.6, -1.6, 2.4, '1'); p.t(22.4, 6.6, 24.4, 5.2, 25.6, 2.4, '1');
        p.t(4.2, 17, 6.2, 17.6, 3, 20.6, '1'); p.t(17.8, 17.6, 19.8, 17, 21, 20.6, '1');
        p.e(4.8, 8.2, 1.5, 1.2, '2', true); p.e(19.2, 8.2, 1.5, 1.2, '2', true);
        p.e(8, 1.8, 0.8, 0.8, '1', true); p.e(15.6, 2.4, 0.8, 0.8, '1', true);
        p.d(9, 21 + f, '2'); p.d(14, 22 - f, 'w'); p.d(12, 20 + f, '2'); p.d(16.5, 21, '2');
      },
    },
    // ---------- 天樞機巢 ----------
    armillspider: {
      ref: 'gearspider', name: '璇璣蛛', tags: ['stone'], hp: 1.2, atk: 1.1, def: 1.3, el: 'tu', sk: ['璇璣絲網', 1],
      info: '背上架著一座渾天儀的機關蜘蛛。據說是偃師照著星圖做的，每一隻腳都對著一顆星。',
      pal: { o: '#141008', a: '#b89040', b: '#7a5a22', c: '#ffe8a0', e: '#40ffe0', w: '#fff0c0', 1: '#e8c860', 2: '#60ffe0', 3: '#fff8d0' },
      art(p, f) {
        p.ring(15, 8.2, 5.6, 1.8, '1', 0.6); p.ring(15, 8.2, 5.2, 1.6, '1', 0.5, false, 0.6);
        p.l(15, 4.6, 15, 10.4, '1', 0.5);
        p.e(15, 8.2, 1.3, 1.3, '2', true); p.d(15, 8.2, '3');
        p.d(10 + f * 2, 6.4, '3');
        [[1, 22], [9, 22], [18, 22], [23, 22]].forEach(([x, y]) => p.d(x, y, '2'));
      },
    },
    goldkite: {
      ref: 'mechbird', name: '金翎機鳶', tags: ['stone'], hp: 1.15, atk: 1.15, def: 1.1, el: 'jin', sk: ['金翎飛刃', 1],
      info: '用金箔和機簧做成的大鳶，翅膀一張就嗡嗡作響。尾巴上拖著兩條很長的飄帶。',
      pal: { o: '#1a1206', a: '#e0b850', b: '#9a7020', c: '#fff0b0', e: '#40e0ff', w: '#fff8e0', y: '#fff8e0', 1: '#ffe080', 2: '#40e0ff', 3: '#8a6420' },
      art(p, f) {
        p.back(() => { p.c(20, 14, 25, 16 + f, 28, 21, 0.9, '1'); p.c(20, 15, 24, 19 - f, 25, 24, 0.8, '2'); });
        p.e(12.5, 13, 1.9, 1.9, '3'); p.e(12.5, 13, 0.8, 0.8, '2', true);
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * 0.5; p.d(12.5 + Math.cos(a) * 2.3, 13 + Math.sin(a) * 2.3, '3'); }
        p.l(7, 9.4, 5.6, 6.4, '1', 0.6); p.l(8.2, 9.4, 8.6, 6.6, '2', 0.6);
        p.d(7.2, 10.2, '2');
      },
    },
    // ---------- 斷劍天淵 ----------
    abysssword: {
      ref: 'shadowblade', name: '天淵劍魄', tags: ['spirit'], hp: 1.15, atk: 1.25, def: 1, drop: ['ginseng', 0.12], el: 'wu', sk: ['天淵一劍', 0],
      info: '在天淵裡練劍練到忘了自己是誰的劍客。背後浮著幾把斷劍，都是打輸他的人留下的。',
      pal: { o: '#06081a', a: '#2a3058', b: '#161a34', c: '#a0c0ff', e: '#c8e8ff', y: '#5a6aa8', w: '#ffffff', 1: '#d8ecff', 2: '#7aa8ff', 3: '#ffe080' },
      art(p, f) {
        p.back(() => {
          [-118, -96, -74, -52].forEach((deg, i) => {
            const a = deg * Math.PI / 180, cx = 16, cy = 14 + ((i + f) % 2) * 0.5, c = Math.cos(a), s = Math.sin(a);
            p.l(cx + c * 4.6, cy + s * 4.6, cx + c * 12, cy + s * 12, '1', 0.9);
            p.l(cx + c * 4.4 - s * 1.2, cy + s * 4.4 + c * 1.2, cx + c * 4.4 + s * 1.2, cy + s * 4.4 - c * 1.2, '3', 0.6);
            p.l(cx + c * 2.6, cy + s * 2.6, cx + c * 4.2, cy + s * 4.2, '2', 0.6);
          });
          p.c(17, 10, 21, 8, 24, 11 + f, 1, 'y');
        });
        p.d(2, 5, '1');
      },
    },
    ninesword: {
      ref: 'swordwisp', name: '九鋒劍靈', tags: ['spirit'], hp: 1.1, atk: 1.2, def: 1.05, el: 'jin', sk: ['九劍穿雲', 1],
      info: '九把劍纏在一起變成的劍靈。誰也說不清哪一把才是本體。',
      pal: { o: '#0a1420', a: '#c8e0ff', b: '#7a9ad8', c: '#ffe080', e: '#0a1420', w: '#ffffff', 1: '#e8f4ff', 2: '#80c8ff', 3: '#ffd060' },
      art(p, f) {
        p.back(() => {
          p.ring(12.5, 10, 4.6, 4.6, '2', 0.4, true);
          for (let i = 0; i < 8; i++) {
            const a = (i * 45 + 22.5 + f * 8) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
            p.l(12.5 + c * 5.4, 10 + s * 5.4, 12.5 + c * 9.6, 10 + s * 9.6, '1', 0.7);
            p.l(12.5 + c * 5.4 - s * 0.9, 10 + s * 5.4 + c * 0.9, 12.5 + c * 5.4 + s * 0.9, 10 + s * 5.4 - c * 0.9, '3', 0.5);
          }
        });
      },
    },
    // ---------- 天河斷岸 ----------
    starcarp: {
      ref: 'xiacarp', name: '天河星鯉', tags: ['beast'], hp: 1.25, atk: 1.1, def: 1.05, drop: ['osmanthus', 0.15], el: 'shui', sk: ['星河倒灌', 1],
      info: '從天河游下來的鯉魚，身上的斑點是星星。牠游過的地方會留下一條發亮的水痕。',
      pal: { o: '#060a20', a: '#2a3a90', b: '#1a2468', c: '#80e0ff', e: '#fff080', w: '#c8d8ff', y: '#a0f0ff', m: '#0a0a20', n: '#8070e0', v: '#c8b8ff', 1: '#ffffff', 2: '#ffe8a0', 3: '#a0f0ff' },
      art(p, f) {
        p.back(() => { p.c(22, 12, 26, 10, 28, 6 + f, 1.1, 'c'); p.c(22, 16, 27, 18, 29, 21 - f, 1.1, 'c'); });
        [[8, 12, '1'], [11, 13, '2'], [14, 12, '1'], [17, 14, '2'], [12, 15, '1'], [19, 12, '1']].forEach(([x, y, c]) => p.d(x, y, c));
        p.c(4, 14, 1, 16, 0, 19, 0.5, '3'); p.c(5, 14.5, 3, 18, 4, 20.5, 0.5, '3');
        p.d(28, 6 + f, '1'); p.d(29, 21 - f, '1');
      },
    },
    starsteed: {
      ref: 'warhorse', name: '踏星天駒', tags: ['beast'], hp: 1.3, atk: 1.15, def: 1, drop: ['lingzhi', 0.1], el: 'xian', sk: ['踏星衝陣', 0],
      info: '在天河岸邊吃星光長大的馬，額頭上長了一支角。牠跑起來的時候，腳下踩的是雲。',
      pal: { o: '#080a1e', a: '#2a3478', b: '#161c48', e: '#ffe080', w: '#c8d8ff', m: '#0a0a20', k: '#a0c8ff', j: '#5a6ab0', r: '#3a4aa8', q: '#ffffff', 1: '#d8f0ff', 2: '#ffe8a0', 3: '#ffffff' },
      art(p, f) {
        p.back(() => {
          for (let i = 0; i < 5; i++) { const x = 5 + i * 1.3, y = 3 + i * 1.2; p.t(x - 0.8, y + 0.6, x + 0.8, y + 0.6, x + 1.8, y - 1.8 - (i + f) % 2 * 0.4, '1'); }
          p.c(22, 10, 26, 12, 27, 17 + f, 1.4, '1');
        });
        p.t(2.4, 3.6, 3.9, 3.4, 0.8, -1, '2');
        p.e(7, 21.8, 2.2, 0.9, '3', true); p.e(19.5, 21.8, 2.2, 0.9, '3', true);
        p.d(12, 10, '3'); p.d(16, 12, '3'); p.d(19, 9.5, '2');
      },
    },
    // ---------- 萬骨古陣 ----------
    ghostarmor: {
      ref: 'tombguard', name: '鬼甲陣卒', tags: ['undead'], hp: 1.25, atk: 1.1, def: 1.3, el: 'mo', sk: ['鬼甲斬', 0],
      info: '萬骨古陣裡穿著鐵甲的陰兵，盔頂燒著綠色的鬼火。甲裡面早就沒有身體了。',
      pal: { o: '#060a08', a: '#3a4040', b: '#22282a', c: '#5a6a6a', e: '#60ff90', y: '#2a5a3a', r: '#2a6a4a', w: '#a8c0b0', 1: '#60ff90', 2: '#2a8a5a', 3: '#8a9a9a' },
      art(p, f) {
        p.back(() => {
          p.e(12, 22.6, 4.6, 0.8, '2', true);
          p.e(12, 2.6, 1.6, 1.1, '1', true);
          p.t(10.6, 2.8, 12, 2.8, 10.8 + f * 0.4, -0.6, '1', true); p.t(11.4, 2.6, 13, 2.6, 12.4, -1.8 + f * 0.4, '1', true); p.t(12.4, 2.8, 13.6, 2.8, 14 - f * 0.4, 0, '1', true);
          p.d(12.3, 1.4, '2');
        });
        p.t(7.6, 9.6, 10, 9.6, 7, 7, '3'); p.t(14.6, 9.6, 17, 9.6, 17.6, 7, '3');
      },
    },
    bonedrum: {
      ref: 'wardrum', name: '攝魂骨鼓', tags: ['undead'], hp: 1.4, atk: 1.05, def: 1.1, el: 'mo', sk: ['攝魂鼓聲', 1],
      info: '用古陣裡的骨頭拼成的戰鼓，鼓面上長出了一張臉。鼓聲一響，地底下的骨頭都跟著動。',
      pal: { o: '#0a0806', a: '#d8ccb0', b: '#5a4a3a', c: '#7a2a2a', w: '#e8e0c8', e: '#60ff90', h: '#e8e0c8', r: '#3a3028', y: '#4a3a2a', 1: '#f0e8d0', 2: '#60ff90', 3: '#2a201a' },
      art(p, f) {
        p.e(12.5, 12.8, 2.5, 2.2, '1'); p.d(11.4, 12.3, '2'); p.d(13.4, 12.3, '2'); p.r(11.4, 13.8, 2.2, 0.6, '3');
        p.t(8, 9, 9.2, 9, 8.6, 6, '1'); p.t(12, 9, 13.2, 9, 12.6, 5.4, '1'); p.t(16, 9, 17.2, 9, 16.6, 6, '1');
        p.e(10.5, 4.4 + f * 0.6, 0.8, 1.2, '2', true); p.e(15, 3.4 - f * 0.6, 0.8, 1.2, '2', true);
        p.l(9, 17, 9, 19, '1', 0.5); p.l(16, 17, 16, 19.4, '1', 0.5);
      },
    },
    // ---------- 九霄瑤闕 ----------
    jadecrane: {
      ref: 'xiacrane', name: '瑤池玉鶴', tags: ['beast'], hp: 1.2, atk: 1.15, def: 1.05, drop: ['xiaegg', 0.12], el: 'xian', sk: ['瑤池清唳', 1],
      info: '在瑤池邊守了幾百年的白鶴，羽毛透著玉色。脖子上繫著一條不知道是誰送的絲帶。',
      pal: { o: '#0a2a20', a: '#f0fff8', b: '#b8e8d0', c: '#40d8a0', e: '#102018', w: '#ffffff', y: '#e8c860', n: '#2a8a6a', q: '#a0f0d0', 1: '#80f0c0', 2: '#ffe8a0', 3: '#c8fff0' },
      art(p, f) {
        p.c(9, 10, 7, 15, 10, 18 + f, 0.7, '1'); p.c(10, 10.6, 12, 16, 9, 20 - f, 0.6, '3');
        p.l(3, 7, 1, 4.4, '2', 0.5); p.l(3.6, 7, 2.6, 3.8, '2', 0.5); p.l(4.2, 7.2, 4.4, 4.2, '1', 0.5);
        p.d(1, 4.2, '1'); p.d(4.4, 4, '2');
      },
    },
    jadeblossom: {
      ref: 'peachspirit', name: '瓊花樹靈', tags: ['plant'], hp: 1.3, atk: 1.05, def: 1.2, drop: ['xiapeach', 0.12], el: 'mu', sk: ['瓊花亂墜', 1],
      info: '瑤闕裡開滿白色瓊花的老樹。花瓣落下來會變成小小的玉片。',
      pal: { o: '#2a3a38', a: '#d4f0e2', b: '#8a9a98', e: '#60ffd0', w: '#ffffff', r: '#60c8a0', m: '#1a2a28', y: '#b8f0d8', 1: '#ffffff', 2: '#80f0c8', 3: '#ffe8a0' },
      art(p, f) {
        p.back(() => { p.l(10, 23, 6, 24, 'b', 0.8); p.l(14, 23, 19, 24.2, 'b', 0.8); });
        [6, 9, 16, 19].forEach((x, i) => { p.l(x, 11, x, 14 + (i % 2), '2', 0.4); p.e(x, 14.8 + (i % 2), 0.9, 1.1, '1', true); });
        [[8, 6], [13, 4], [17, 8], [11, 9]].forEach(([x, y]) => p.d(x, y, '3'));
        p.d(2, 6 + f, '1'); p.d(22, 9 - f, '1'); p.d(21, 3, '2'); p.d(3, 12 + f, '2');
      },
    },
    // ---------- 海眼之底 ----------
    abyssjiao: {
      ref: 'deepeel', name: '淵鱗螭', tags: ['beast'], hp: 1.25, atk: 1.2, def: 1.05, drop: ['dragonkelp', 0.12], el: 'shui', sk: ['淵鱗絞殺', 0],
      info: '住在海眼最深處的螭，頭後面張著一圈鰭。牠游起來沒有聲音，等看見的時候，牠已經在身邊了。',
      pal: { o: '#020608', a: '#183038', b: '#0a1a20', c: '#ffd060', e: '#ffe060', w: '#a8e8e0', m: '#2a0810', n: '#3a8a8a', 1: '#60e0d0', 2: '#ffe080', 3: '#a8fff0' },
      art(p, f) {
        p.back(() => {
          [[10, 3], [12, 3.6], [13.6, 5.6], [14.2, 8.4]].forEach(([x, y]) => p.l(8.5, 8, x, y, '1', 0.7));
          p.c(10, 3, 13, 3.8, 14.2, 8.4, 0.6, '1');
        });
        p.c(2, 9, 0, 11, 1, 14 + f, 0.4, '3'); p.c(3, 9.6, 2, 13, 4, 15 - f, 0.4, '3');
        p.t(11, 8.4, 13, 9.4, 13.4, 6.4, '1'); p.t(14.4, 10.4, 16.4, 11.8, 17.6, 8.8, '1'); p.t(17.6, 13.2, 19.4, 14.8, 21.2, 12.2, '1');
      },
    },
    abysscrab: {
      ref: 'xiacrab', name: '礁背玄蟹', tags: ['beast', 'stone'], hp: 1.25, atk: 1.1, def: 1.4, drop: ['guibei', 0.12], el: 'tu', sk: ['碎礁巨鉗', 0],
      info: '背上長滿珊瑚的老螃蟹，殼硬得像礁石。有人以為牠是石頭，坐上去歇腳，就再也沒有站起來。',
      pal: { o: '#04080e', a: '#1a3a5a', A: '#22486a', b: '#0e2236', c: '#60f0e0', e: '#ffe060', w: '#c8f0ff', m: '#2a0a10', 1: '#e85a6a', 2: '#60f0e0', 3: '#8aa0b0' },
      art(p, f) {
        p.l(13.5, 13.6, 13, 9.6, '1', 0.8); p.l(13.1, 10.6, 11.8, 8.8, '1', 0.6); p.l(13.3, 11, 14.8, 9, '1', 0.6);
        p.l(16.5, 13.6, 17.4, 10.6, '1', 0.7); p.l(17.2, 11.2, 18.6, 10, '1', 0.5);
        p.t(5, 14.6, 6.6, 14.6, 5, 12.4, '3'); p.t(19, 14, 20.6, 14, 21.6, 11.8, '3');
        p.e(1.2, 9.6, 2.8, 2.2, 'A'); p.t(-1.6, 8.2, 1, 8.6, -2.6, 5.2 + f * 0.4, 'a');
        p.d(9, 15.6, '2'); p.d(13, 16.6, '2'); p.d(17, 15.6, '2');
      },
    },
    // ---------- 無鏡之境 ----------
    mirrormask: {
      ref: 'maskshade', name: '照影伶', tags: ['spirit'], hp: 1.2, atk: 1.2, def: 1.1, drop: ['jinghua', 0.12], el: 'wu', sk: ['照影換面', 0],
      info: '臉是一面鏡子的戲子。站在他面前，會看到自己的臉在對自己笑。',
      pal: { o: '#0a0a14', r: '#c8c8e0', c: '#5a4a8a', a: '#e8eef8', e: '#8080b0', b: '#2a2440', w: '#ffffff', h: '#a090e0', 1: '#d8e4ff', 2: '#ffffff', 3: '#7a6ab8' },
      art(p, f) {
        p.e(11.5, 5, 2.4, 2.6, '1'); p.l(10.4, 4, 11.4, 3.2, '2', 0.4, true); p.l(12, 6.5, 13, 5.7, '2', 0.4, true);
        p.back(() => { p.c(5, 12.5, 1, 15, 2, 20 + f, 1, 'w'); });
        [[4, 4 + f * 0.5], [19.5, 7 - f * 0.5], [20.5, 15 + f * 0.5]].forEach(([x, y]) => { p.e(x, y, 1.3, 1.5, '3'); p.d(x - 0.5, y - 0.3, 'o'); p.d(x + 0.5, y - 0.3, 'o'); });
      },
    },
    shardwraith: {
      ref: 'mirrorimp', name: '裂鏡魅', tags: ['spirit'], hp: 1.2, atk: 1.15, def: 1.15, drop: ['shuiyue', 0.12], el: 'mo', sk: ['裂鏡千刃', 1],
      info: '無鏡之境裡碎掉的鏡子，碎片自己拼了回來，中間多了一隻眼睛。',
      pal: { o: '#08060e', a: '#3a3450', c: '#c8b8ff', e: '#a890ff', w: '#e8e0ff', 1: '#ffffff', 2: '#d040ff', 3: '#e8d8ff' },
      art(p, f) {
        p.l(9, 7, 12.5, 10.5, '1', 0.4, true); p.l(12.5, 10.5, 10, 14, '1', 0.4, true); p.l(12.5, 10.5, 17, 9, '1', 0.4, true); p.l(12.5, 10.5, 15, 14.5, '1', 0.4, true);
        p.e(12.5, 10.5, 1.7, 1.2, '2', true); p.d(12.5, 10.5, 'o');
        const u = f * 0.5;
        p.t(3, 6 - u, 5, 7 - u, 3.5, 9 - u, '3'); p.t(21, 5 + u, 22.5, 8 + u, 20, 7.5 + u, '3'); p.t(2, 15 + u, 4, 13.5 + u, 4, 16.5 + u, '3'); p.t(21.5, 14 - u, 23, 16.5 - u, 20.5, 16 - u, '3');
      },
    },
  },

  // ---------- 畫圖 ----------
  // 身體所有格子的重心（格子座標）
  cen(P) {
    let sx = 0, sy = 0, n = 0;
    const S = P.S, g = P.g;
    for (let i = 0; i < g.length; i++) if (g[i]) { sx += i % S; sy += (i / S) | 0; n++; }
    return n ? [sx / n, sy / n] : [0, 0];
  },
  // 站好不動時的重心（同一隻、同大小、同一格動畫只算一次）
  idle: new Map(),
  idleCen(P, form, f, d, id) {
    const key = id + ':' + P.S + ':' + f;
    if (DEEP88.idle.has(key)) return DEEP88.idle.get(key);
    const size = Math.round(P.k * 24), m = Math.round((P.S - size) / 2);
    const Q = new MonPix(size);
    Q.S = P.S; Q.g = new Array(Q.S * Q.S).fill(null);
    const put0 = MonPix.prototype.put;
    Q.put = function (x, y, L, ns) { return put0.call(this, x + m, y + m, L, ns); };
    Q.setPose('idle', f);
    MON_DRAW[form](Q, f, d);
    const c = DEEP88.cen(Q);
    DEEP88.idle.set(key, c);
    return c;
  },
  // 畫筆：座標加上位移；back() 裡畫的東西只填空格，會在身體後面
  pen(P, ox, oy) {
    const m = Math.round((P.S - P.k * 24) / 2);
    const p = {
      e: (x, y, rx, ry, L, ns) => P.e(x + ox, y + oy, rx, ry, L, ns),
      r: (x, y, w, h, L, ns) => P.r(x + ox, y + oy, w, h, L, ns),
      l: (x1, y1, x2, y2, L, t, ns) => P.l(x1 + ox, y1 + oy, x2 + ox, y2 + oy, L, t, ns),
      t: (x1, y1, x2, y2, x3, y3, L, ns) => P.t(x1 + ox, y1 + oy, x2 + ox, y2 + oy, x3 + ox, y3 + oy, L, ns),
      d: (x, y, L) => P.r(x + ox - 0.5, y + oy - 0.5, 1, 1, L, true),
      c: (x0, y0, cx, cy, x1, y1, t, L, ns) => P.curve(x0 + ox, y0 + oy, cx + ox, cy + oy, x1 + ox, y1 + oy, t, L, ns),
      // rot：整個環轉幾度（弧度）
      ring(cx, cy, rx, ry, L, t, ns, rot = 0) {
        const n = 24, cr = Math.cos(rot), sr = Math.sin(rot);
        const at = (a) => { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * cr - y * sr, cy + x * sr + y * cr]; };
        for (let i = 0; i < n; i++) {
          const [x0, y0] = at(i / n * Math.PI * 2), [x1, y1] = at((i + 1) / n * Math.PI * 2);
          p.l(x0, y0, x1, y1, L, t, ns);
        }
      },
      back(fn) {
        const own = P.put;
        P.put = function (x, y, L, ns) { if (P.at(x + m, y + m)) return; return own.call(this, x, y, L, ns); };
        try { fn(); } finally { P.put = own; }
      },
    };
    return p;
  },
  hooked: {},
  // 掛在某種身形的細節疊圖上：只畫 DEEP88 的妖物，其他照舊
  hook(form) {
    const D = MonArt.DETAIL43;
    if (!D || DEEP88.hooked[form]) return;
    const prev = D[form];
    DEEP88.hooked[form] = true;
    // 有些身形照妖物代號畫不同的樣子（例如植物分藤、竹、桃樹）：畫身體時交給參照的那一隻，顏色照舊用自己的
    const draw0 = MON_DRAW[form];
    if (draw0) MON_DRAW[form] = function (P, f, d) {
      if (d && d.deep88 && ENEMIES[d.ref88]) { const a = Array.prototype.slice.call(arguments); a[2] = ENEMIES[d.ref88]; return draw0.apply(this, a); }
      return draw0.apply(this, arguments);
    };
    D[form] = function (P, f, id, d) {
      const A = DEEP88.M[id];
      const pose = P._pose || 'idle';
      const c1 = A && pose !== 'idle' ? DEEP88.cen(P) : null;
      const r = prev ? prev.apply(this, arguments) : undefined;
      if (!A || !A.art) return r;
      let ox = 0, oy = 0;
      if (c1) {
        const c0 = DEEP88.idleCen(P, form, f, d, id);
        ox = (c1[0] - c0[0]) / P.k; oy = (c1[1] - c0[1]) / P.k;
      }
      P._pose = 'idle';
      try { A.art(DEEP88.pen(P, ox, oy), f || 0); } finally { P._pose = pose; }
      return r;
    };
  },
};

(function () {
  // ---------- 妖物資料 ----------
  for (const id in DEEP88.M) {
    if (ENEMIES[id]) { console.warn('v88：妖物代號重複', id); continue; }
    const A = DEEP88.M[id], R = ENEMIES[A.ref];
    if (!R) { console.warn('v88：找不到身形', A.ref); continue; }
    const form = MonArt.formOf(A.ref);
    A.form = form;
    ENEMIES[id] = {
      name: A.name, spr: R.spr, L: R.L, tags: A.tags.slice(), c3: true, deep88: true, ref88: A.ref, _v31: true,
      hp: A.hp, atk: A.atk, def: A.def, pal: Object.assign({}, R.pal || {}, A.pal),
    };
    if (A.drop && INGREDIENTS[A.drop[0]]) ENEMIES[id].drop = A.drop.slice();
    MON_FORM[id] = form;
    if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes(id)) C3_ENEMIES.push(id);
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = A.info;
    if (typeof SIZE58 !== 'undefined') {
      SIZE58.byId = SIZE58.byId || {};
      const base = SIZE58.byId[A.ref] || SIZE58[form] || 48;
      SIZE58.byId[id] = Math.round(base * DEEP88.SIZE / 2) * 2;
    }
    if (typeof EL56 !== 'undefined' && EL56.MON) EL56.MON[id] = A.el;
    if (typeof MSK42 !== 'undefined' && MSK42.T) MSK42.T[id] = [A.sk.slice()];
    if (typeof VOICE41 !== 'undefined' && VOICE41.id && VOICE41.id[A.ref]) VOICE41.id[id] = VOICE41.id[A.ref];
    DEEP88.hook(form);
  }

  // ---------- 深層樓層換上新妖物 ----------
  // 原本的等級已經被 v31levels 往上挪過（三周目 +LV31.c3），這裡照挪過的等級再往上加
  if (typeof DEEP !== 'undefined') {
    for (const a in DEEP88.FLOOR) {
      const F = DEEP[a];
      if (!F || !F.enemies || F._d88) continue;
      const lvs = F.enemies.map(e => Array.isArray(e) ? e[1] : (ENEMIES[e] ? ENEMIES[e].L : 0));
      const top = Math.max.apply(null, lvs);
      const list = DEEP88.FLOOR[a].filter(id => ENEMIES[id] && ENEMIES[id].deep88);
      if (!list.length) continue;
      F._d88 = true;
      F.enemies = list.map((id, i) => {
        const L = top + (DEEP88.LV[i] ?? DEEP88.LV[DEEP88.LV.length - 1]);
        ENEMIES[id].L = L;
        return [id, L];
      });
    }
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
})();
