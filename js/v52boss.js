// ============================================================
//  v52：改過設定的頭目「雷閣舊主」與最終輪迴的新頭目「蝕歲龍」
//  ・雷閣舊主（敵人 id 沿用 bellsoul，存檔相容）：仙人留下看家的雷獸，背上一圈雷鼓。
//    特性「九霄雷鼓」：每隔幾回合擂一次鼓、落雷打全隊，鼓聲越響出手越重；受傷後躲進雷雲。
//  ・蝕歲龍（shisuilong）：專吃過去日子的古龍，盤在碎裂的沙漏上。只在第一次假結局之後出現。
//    特性「吞歲」：吃得很飽、能擋掉一部分傷害；每隔幾回合吞下一天，體力倒回去；半血時吐出舊日子。
//  ・兩隻都有四種姿勢的點陣圖（平時兩格、蓄力、出手、受創），各兩招（單體／群體）與招式圖示。
//  （載入順序：放在 v52saga、v52bell 之後；只用包一層的方式接上舊系統）
// ============================================================

const V52Boss = {
  dragonId: 'shisuilong',
  // 蝕歲龍要不要放進 ENEMIES：最終祕境開著、而且已經有過一次假結局
  dragonOn() {
    try {
      if (typeof G === 'undefined' || !G || !G.final) return false;
      if (typeof Final !== 'undefined' && Final.open && !Final.open()) return false;
      return (G.final.fake || 0) > 0;
    } catch (e) { return false; }
  },
  sync() {
    if (typeof ENEMIES === 'undefined' || typeof FINAL_ENEMIES === 'undefined') return false;
    const id = V52Boss.dragonId, on = V52Boss.dragonOn();
    if (on && !ENEMIES[id]) ENEMIES[id] = FINAL_ENEMIES[id];
    if (!on && ENEMIES[id] && !(typeof Explore !== 'undefined' && Explore.run && Explore.run.battle && Explore.run.battle.id === id)) delete ENEMIES[id];
    if (on) {
      if (typeof BESTIARY_WHERE !== 'undefined') BESTIARY_WHERE[id] = ['jl5'];
      if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = V52_DRAGON_INFO;
      if (typeof BOSS_LOOT !== 'undefined') BOSS_LOOT[id] = () => ['名聲 +500'];
      if (typeof MONSTER_TALK !== 'undefined') MONSTER_TALK[id] = V52_DRAGON_TALK;
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
    return on;
  },
};

// ---------------- 數值與說明 ----------------
const V52_DRAGON_INFO = '專吃「已經過去的日子」的龍，全身灰金色，鱗片像一張一張的曆紙，會跟著呼吸翻動。牠原本只有手指那麼長，躲在漏刻長廊的銅壺裡，守護靈還在的時候，一看到牠就會把牠趕走。守護靈倒了以後，牠順著漏出來的砂爬進沙漏之心，把一千多輪被翻掉的日子全吃了下去。每一輪重來，牠吃下去的日子也會跟著回來，所以牠永遠是吃飽的樣子。';
const V52_DRAGON_TALK = {
  enc: ['（蝕歲龍睜開一隻眼睛看了看你們，身上的鱗片翻過了一頁）'],
  start: ['（牠把沙漏抱得更緊了一點）', '（牠打了一個飽嗝，嘴邊漏下一縷細砂）'],
  hurt: ['（牠吐出一小撮砂，裡面夾著半張不知道哪一年的春聯）'],
  low: ['（牠把身子縮緊，鱗片一張一張闔了起來）'],
  charge: ['（牠張開嘴，長廊裡的日子一頁一頁飛了進去）'],
  die: ['（牠打了一個很長的飽嗝，慢慢鬆開了沙漏）'],
};
const V52_LEIGE_TALK = {
  enc: ['（雷雲裡傳出一聲低吼，柱子上纏著的閃電跟著亮了一下）'],
  start: ['（牠用尾巴把那盤沒下完的棋掃到身後，像是在護著什麼）', '（背上的雷鼓輕輕響了一聲）'],
  hurt: ['（牠甩了甩鬃毛，火花濺得滿地都是）'],
  low: ['（牠退到棋桌旁邊，還是不肯讓開）'],
  charge: ['（背上的雷鼓一面接一面亮了起來）'],
  die: ['（牠趴在棋桌旁邊，把頭擱在前爪上，好像終於可以睡了）'],
};

(function () {
  if (typeof ENEMIES === 'undefined') return;
  // —— 雷閣舊主：只改造型、配色、特性；名字與劇情文字由 v52bell／heaven.js 處理，數值不動 ——
  const B = ENEMIES.bellsoul;
  if (B) {
    B.mech = 'thunder';
    B.pal = { o: '#0c0a24', a: '#4c50a8', b: '#2a2a66', h: '#aea4ee', r: '#e0b040', c: '#8ad8ff', w: '#f4fbff', e: '#ffe040', y: '#fff4a8' };
  }
  if (typeof MONSTER_TALK !== 'undefined') MONSTER_TALK.bellsoul = V52_LEIGE_TALK;

  // —— 蝕歲龍：放進最終祕境的敵人表，跟著 Final.sync 一起接上／拿掉 ——
  if (typeof FINAL_ENEMIES !== 'undefined') {
    FINAL_ENEMIES.shisuilong = Object.assign(FINAL_ENEMIES.shisuilong || {}, {
      name: '蝕歲龍', spr: 'ghost', L: 186, tags: ['beast', 'spirit'], boss: true, fin: true, mech: 'devour', hp: 1.85, atk: 1.15,
      pal: { o: '#15120c', a: '#a49870', b: '#5f573e', h: '#d6b356', r: '#6e4a22', c: '#cfe6ee', y: '#f2cf72', w: '#fff8e6', e: '#ff7a2a', p: '#efe4c2' },
      reward: (x) => {
        if (typeof V52_DRAGON_REWARD === 'function') return V52_DRAGON_REWARD(x);
        x.rep(500);
        return [];
      },
    });
  }
  if (typeof FINAL_INFO !== 'undefined') FINAL_INFO.shisuilong = V52_DRAGON_INFO;
  // 注意：FINAL_INFO／FINAL_TALK 在 Final.sync 時整包貼進圖鑑；蝕歲龍要等假結局之後才進 ENEMIES，所以另外由 V52Boss.sync 處理
  if (typeof Final !== 'undefined' && Final.sync) {
    const s0 = Final.sync;
    Final.sync = function () {
      const out = s0.apply(this, arguments);
      try {
        // Final.sync 打開最終祕境時會把整張 FINAL_ENEMIES 貼進 ENEMIES；蝕歲龍另外判斷
        if (!V52Boss.dragonOn() && ENEMIES.shisuilong && !(Explore.run && Explore.run.battle && Explore.run.battle.id === 'shisuilong')) delete ENEMIES.shisuilong;
        V52Boss.sync();
      } catch (e) { }
      return out;
    };
  }
})();

// ---------------- 頭目特性 ----------------
if (typeof BOSS_MECH !== 'undefined') Object.assign(BOSS_MECH, {
  thunder: {
    name: '九霄雷鼓',
    tip: '雷閣舊主是仙人留下來看家的雷獸。牠每隔幾回合會擂響背上的雷鼓，落下雷擊打中全隊，鼓擂得越多，出手就越重。受了重傷，牠會躲進雷雲裡，有一陣子很難打傷。蓄力後的重擊會讓一名隊員麻得動不了。',
    hit: (b, dmg, o, brk) => {
      if (!b.cloud) return dmg;
      if (o.broken) { b.cloud = 0; Explore.log(`這一擊把雷雲打散了，${b.name}露了出來！`, 'good'); return dmg; }
      return dmg * (brk ? 0.7 : 0.5);
    },
    atkMul: (b) => 1 + 0.06 * (b.drums || 0),
    end: (b, stunned) => {
      if (b.cloud) { b.cloud--; if (!b.cloud) Explore.log(`雷雲散開了，${b.name}又站回了棋桌旁邊。`, 'dim'); }
      for (const [k, at] of [['c60', 0.6], ['c30', 0.3]]) {
        if (b[k] || b.hp > b.hpMax * at || b.hp <= 0) continue;
        b[k] = 1; b.cloud = 2;
        Explore.log(`${b.name}退進了雷雲裡，只看得見兩隻發亮的眼睛！`, 'boss');
        break;
      }
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了——背上的雷鼓這一回沒有響。`, 'good'); return; }
      b.drums = (b.drums || 0) + 1;
      C3M.burn(b, 0.35, `咚、咚、咚——第 ${b.drums} 通雷鼓。一道落雷劈在隊伍中間，全隊體力 -%n！`);
    },
    heavy: (b, r) => C3M.charm(b, r, '雷光一閃，%s渾身發麻——下回合無法行動！'),
    st: (b) => `⚡ 雷鼓 ${b.drums || 0} 通${b.cloud ? '・躲在雷雲裡' : ''}`,
  },
  devour: {
    name: '吞歲',
    tip: '蝕歲龍專吃過去的日子，身上的「飽足」會擋掉一部分傷害。每隔幾回合，牠會吞下一天，體力回到前兩回合的樣子，出手也跟著變重。體力剩一半時，牠會把吃下去的舊日子一口氣吐出來，重創全隊。蓄力後的重擊會吞掉一名隊員的這一刻，讓他下一回合不能行動。',
    hit: (b, dmg, o, brk) => {
      if (b.full == null) b.full = 3;
      if (o.broken && b.full > 0) { b.full--; Explore.log(`${b.name}被打得吐出了一天——飽足剩 ${b.full} 層。`, 'good'); }
      return dmg * (1 - 0.06 * b.full * (brk ? 0.75 : 1));
    },
    atkMul: (b) => 1 + 0.05 * (b.meals || 0),
    end: (b, stunned) => {
      if (b.full == null) b.full = 3;
      b.hist = b.hist || [];
      if (!b.spat && b.hp > 0 && b.hp <= b.hpMax * 0.5) {
        b.spat = true;
        C3M.burn(b, 0.8, '牠把吃下去的舊日子一口氣吐了出來。一千多輪的砂壓在大家身上，全隊體力 -%n！');
      }
      if (b.round % 4 === 0) {
        if (stunned) Explore.log(`${b.name}被定住了——這一口沒能吞下去。`, 'good');
        else {
          b.meals = (b.meals || 0) + 1; b.full = Math.min(3, b.full + 1);
          const back = b.hist.length >= 2 ? b.hist[b.hist.length - 2] : b.hp;
          const heal = Math.max(0, Math.min(Math.round(b.hpMax * 0.06), back - b.hp));
          if (heal > 0) b.hp = Math.min(b.hpMax, b.hp + heal);
          Explore.log(heal > 0 ? `${b.name}吞下了一天。牠的傷倒回了兩回合前的樣子，回復 ${heal} 點體力，出手更重了！` : `${b.name}吞下了一天，出手更重了！`, 'boss');
        }
      }
      b.hist.push(b.hp); if (b.hist.length > 4) b.hist.shift();
    },
    heavy: (b, r) => C3M.charm(b, r, '牠一口吞掉了%s的這一刻——下回合無法行動！'),
    st: (b) => `⏳ 飽足 ${b.full == null ? 3 : b.full} 層・吞了 ${b.meals || 0} 天${b.spat ? '・舊日已吐出' : ''}`,
  },
});

// ---------------- 招式、圖示、特效、聲音 ----------------
(function () {
  if (typeof MSK42 !== 'undefined') Object.assign(MSK42.T, {
    bellsoul: [['鎮宅雷爪', 0], ['九霄雷鼓', 1]],
    shisuilong: [['吞日一咬', 0], ['舊日砂息', 1]],
  });
  if (typeof MFX39 !== 'undefined') {
    Object.assign(MFX39.form, { leige: 'claw', shisuilong: 'breath' });
    if (MFX39.mech) Object.assign(MFX39.mech, { thunder: ['#a8d8ff', 'shock'], devour: ['#f2cf72', 'spirit'] });
  }
  if (typeof VOICE41 !== 'undefined') Object.assign(VOICE41.id, { bellsoul: 'roar', shisuilong: 'roar' });

  if (typeof ICON_T !== 'undefined') {
    const PI = Math.PI;
    Object.assign(ICON_T, {
      // 九霄雷鼓：一圈小鼓，中間劈下一道雷
      m_thunderdrums(P) {
        for (let i = 0; i < 6; i++) {
          const a = -PI / 2 + i * PI / 3, x = 12 + Math.cos(a) * 7.6, y = 12 + Math.sin(a) * 7.6;
          P.e(x, y, 2.4, 2.1, 'b').e(x, y, 1.4, 1.2, 'a', true);
        }
        P.l(13.6, 5.4, 10.4, 11.6, 'e', 1.8).l(10.4, 11.6, 14, 12.2, 'e', 1.8).l(14, 12.2, 10.6, 19.2, 'e', 1.8);
        P.l(13.6, 5.4, 10.6, 11.4, 'w', 0.7, true).l(14, 12.2, 11, 18.6, 'w', 0.7, true);
      },
      // 吞日一咬：張大的龍口，咬住一頁發亮的日子
      m_dayeater(P) {
        P.t(2.6, 9.4, 21.4, 3.4, 19, 11.4, 'a').t(2.6, 14.6, 21.4, 20.6, 19, 12.6, 'a');
        P.t(6, 10, 7.4, 12, 8.6, 10.2, 'w').t(10.6, 9.2, 12, 11.6, 13.4, 9, 'w').t(6.6, 14, 7.8, 12.2, 9.2, 14.4, 'w').t(11, 14.8, 12.4, 12.4, 13.6, 15.2, 'w');
        P.r(13.4, 8.8, 5, 6.4, 'e').r(14.4, 10, 3, 0.8, 'b', true).r(14.4, 12, 3, 0.8, 'b', true);
        P.d(18.4, 6, 'b', 1.6, 1.4);
      },
      // 舊日砂息：一道砂流裡夾著一頁頁的日子
      m_sandbreath(P) {
        P.t(20.6, 9, 20.6, 15, 3, 12, 'a');
        P.t(20.6, 6.4, 20.6, 17.6, 2, 12, 'b');
        P.t(20.6, 9, 20.6, 15, 3, 12, 'a');
        for (const [x, y] of [[7, 11], [11.4, 9.4], [14.6, 13.2], [9.6, 14.2]]) P.r(x, y, 2.4, 2, 'e').d(x + 0.5, y + 0.6, 'w', 1.2, 0.6);
        P.d(4, 6, 'a', 1.2, 1.2).d(5.6, 18, 'a', 1.2, 1.2).d(17, 4.4, 'a', 1, 1);
      },
    });
  }
  if (typeof MSKI49 !== 'undefined' && MSKI49.GLYPH) Object.assign(MSKI49.GLYPH, {
    鎮宅雷爪: ['m_voltclaw', 0, 'thunder'], 九霄雷鼓: ['m_thunderdrums', 0, 'thunder'],
    吞日一咬: ['m_dayeater', 0, ['#b4a676', '#5f573e', '#fff2b8']], 舊日砂息: ['m_sandbreath', 0, ['#ecca78', '#8a7c54', '#fff6d0']],
  });
})();

// ---------------- 點陣圖（設計座標 24×24、面向左；四種姿勢自己畫，不套 v43 的整體變形） ----------------
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof MON_FORM === 'undefined') return;
  const PI = Math.PI;
  MON_FORM.bellsoul = 'leige';
  MON_FORM.shisuilong = 'shisuilong';

  // 姿勢：v43 會在 P._pose 記下姿勢並把座標整體變形；這兩隻自己畫姿勢，畫的時候先關掉變形
  const posed = (fn) => function (P, f, d) {
    const pose = P._pose || 'idle';
    P._pose = 'idle';
    try { fn(P, f, pose, d); } finally { P._pose = pose; }
  };
  // 二次曲線上的點
  const qb = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  // 沿曲線排橢圓，畫成一條粗細漸變的身體
  const tube = (P, x0, y0, cx, cy, x1, y1, r0, r1, L, n = 22) => {
    for (let i = 0; i <= n; i++) { const t = i / n, r = r0 + (r1 - r0) * t; P.e(qb(x0, cx, x1, t), qb(y0, cy, y1, t), r, r * 0.92, L); }
  };
  const zig = (P, pts, L, w, ns) => { for (let i = 1; i < pts.length; i++) P.l(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], L, w, ns); };

  // ======== 雷閣舊主：蹲伏的雷獸，雲朵般的鬃毛、閃電形的角，背上一圈雷鼓 ========
  MON_DRAW.leige = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const dx = W ? 1.2 : A ? -1.6 : H ? 1.6 : 0, by = f && !W && !A && !H ? 0.4 : 0;
    // 頭的位置
    const hx = (W ? 6.8 : A ? 3.8 : H ? 7.6 : 5.4) + dx * (A ? 0 : 0.2), hy = W ? 8 : A ? 12 : H ? 8.6 : 10.2;
    // —— 背上的雷鼓環（身體後面）——
    const rot = H ? 0.22 : W ? -0.08 : 0, rcx = 16.6 + dx, rcy = 11.6 + by * 0.5 + (W ? -0.6 : 0);
    const drums = [];
    for (let i = 0; i < 5; i++) { const a = PI * (1.27 + i * 0.18) + rot; drums.push([rcx + Math.cos(a) * 7.2, rcy + Math.sin(a) * 7]); }
    for (let i = 1; i < drums.length; i++) P.l(drums[i - 1][0], drums[i - 1][1], drums[i][0], drums[i][1], 'r', 0.6);
    // —— 尾巴：雲朵一樣捲起來，尾尖是一道小閃電 ——
    const tw = f ? 0.6 : 0;
    P.l(21.2 + dx, 14 + by, 23.2 + dx, 11 - tw, 'a', 1.7).l(23.2 + dx, 11 - tw, 22.6 + dx, 8.6 - tw, 'a', 1.4);
    P.e(22.4 + dx, 8.2 - tw, 1.7, 1.5, 'h').e(23.8 + dx, 9.4 - tw, 1.2, 1.1, 'h');
    zig(P, [[23.4 + dx, 6.8 - tw], [24.6 + dx, 5.4 - tw], [23.6 + dx, 4.8 - tw], [24.8 + dx, 3.2 - tw]], 'w', 0.5, true);
    // —— 後腿 ——
    P.e(19.4 + dx, 17.4 + by, 2.8, 3.1, 'a').r(18.6 + dx, 18.6, 2.4, 3.4, 'b').e(18.6 + dx, 22, 2.2, 1, 'b');
    // —— 身體 ——
    P.e(15.4 + dx, 14.6 + by, 6.6, 4.6, 'a').e(15.6 + dx, 17.4 + by, 5, 1.7, 'A');
    P.e(11 + dx * 0.6, 14.4 + by, 3.8, 4.2, 'a');
    // 身上的閃電紋
    zig(P, [[14.2 + dx, 11.8 + by], [15.6 + dx, 13.8 + by], [14.6 + dx, 14.6 + by], [16.4 + dx, 16.6 + by]], 'c', 0.5, true);
    zig(P, [[18.4 + dx, 12.2 + by], [19.2 + dx, 13.8 + by], [18.6 + dx, 14.4 + by], [19.6 + dx, 15.8 + by]], 'c', 0.45, true);
    // —— 前腳 ——
    if (A) {
      // 撲出去：前爪往前伸
      P.l(9 + dx, 15.6, 2.4 + dx, 17.2, 'a', 2.2).e(1.6 + dx, 17.6, 1.6, 1.1, 'b');
      for (const [cx, cy] of [[0.2, 16.8], [0, 18.2], [0.6, 19.2]]) P.l(1.2 + dx, 17.6, cx + dx, cy, 'w', 0.4, true);
      P.r(11.6 + dx, 16.8, 2, 4.6, 'b').e(11.8 + dx, 21.6, 1.9, 1, 'b');
    } else if (W) {
      // 蓄力：一隻前腳抬起來
      P.l(9.4 + dx, 15.4, 7.6 + dx, 13.6, 'b', 2).e(7 + dx, 13.2, 1.5, 1.2, 'b');
      P.r(11.4 + dx, 17, 2, 4.6, 'b').e(11.4 + dx, 21.8, 2, 1, 'b');
    } else {
      P.r(8.2 + dx, 16.6 + by, 2.2, 5 - by, 'b').e(8 + dx, 21.8, 2.1, 1, 'b');
      P.r(11.6 + dx, 17 + by, 2, 4.6 - by, 'a').e(11.6 + dx, 21.8, 1.9, 1, 'b');
      P.d(6.6 + dx, 22, 'w', 0.6, 0.6).d(7.8 + dx, 22.2, 'w', 0.6, 0.6);
    }
    // —— 雲朵鬃毛（在頭的後面，不蓋住臉）——
    const mf = f ? 0.5 : 0;
    P.e(hx + 3.4, hy - 0.4, 3.6, 4.4, 'h').e(hx + 5.6, hy - 3.4 - mf, 2.2, 2, 'h').e(hx + 6, hy + 2.6, 2.2, 2.4, 'h').e(hx + 2.6, hy - 3.8 + mf, 2, 1.7, 'h').e(hx + 1.6, hy + 3.2, 1.8, 1.6, 'h');
    // —— 頭 ——
    P.e(hx + 0.4, hy, 3.7, 3.3, 'a');
    // 閃電形的角（從頭頂往右上長）
    zig(P, [[hx + 0.6, hy - 2.4], [hx + 1.2, hy - 4.6], [hx + 0.4, hy - 5.4], [hx + 1.8, hy - 7.8]], 'r', 1.1);
    zig(P, [[hx + 2, hy - 2.2], [hx + 3.4, hy - 4.2], [hx + 2.8, hy - 5], [hx + 4.4, hy - 7]], 'r', 0.9);
    if (A) {
      // 張嘴撲咬
      P.t(hx - 1.4, hy - 1.2, hx - 5.6, hy - 0.4, hx - 1.4, hy + 1, 'A');
      P.t(hx - 1.2, hy + 1.4, hx - 5, hy + 3.4, hx - 0.6, hy + 2.8, 'b');
      P.t(hx - 1.4, hy + 0.8, hx - 5, hy + 0.2, hx - 4.6, hy + 2.6, 'o', true);
      P.d(hx - 4.6, hy - 0.2, 'w', 0.5, 0.9).d(hx - 3, hy + 0.1, 'w', 0.5, 0.8).d(hx - 4, hy + 2, 'w', 0.5, 0.7);
      P.d(hx - 5.4, hy - 0.8, 'b', 0.8, 0.6);
    } else {
      // 寬寬的口鼻
      P.e(hx - 2.4, hy + 1, 2.4, 1.8, 'A').d(hx - 4.6, hy + 0.1, 'b', 1, 0.8);
      P.l(hx - 4.4, hy + 2.2, hx - 1, hy + 2.6, 'b', 0.5, true).d(hx - 3.4, hy + 2.4, 'w', 0.5, 0.7).d(hx - 1.8, hy + 2.6, 'w', 0.5, 0.6);
    }
    // 眉骨和眼睛
    P.l(hx - 1.6, hy - 1.8, hx + 0.6, hy - 1.4, 'b', 0.6, true);
    if (H) P.l(hx - 1.4, hy - 0.8, hx + 0.4, hy - 0.4, 'o', 0.6, true);
    else P.d(hx - 1.6, hy - 1.4, 'o', W ? 2.3 : 2, W ? 1.7 : 1.5).d(hx - 1.3, hy - 1.1, 'e', W ? 1.7 : 1.4, W ? 1.2 : 1);
    // 鬍鬚上的電光
    P.l(hx - 3.6, hy + 2.8, hx - 5.2 - mf, hy + 5.2, 'c', 0.45, true);
    // —— 雷鼓（畫在最上面）——
    drums.forEach(([x, y], i) => {
      const lit = W || (f ? i % 2 === 0 : i % 2 === 1);
      P.e(x, y, 2.1, 1.9, 'r').e(x, y, 1.35, 1.2, lit ? 'w' : 'c', true).d(x - 0.3, y - 0.3, lit ? 'y' : 'w', 0.5, 0.5);
    });
    // 蓄力：鼓和鼓之間牽起電弧；出手：一道雷從鼓環劈向前方
    if (W) for (let i = 1; i < drums.length; i++) { const [x0, y0] = drums[i - 1], [x1, y1] = drums[i], mx = (x0 + x1) / 2 + (i % 2 ? 0.8 : -0.8), my = (y0 + y1) / 2 - 1; zig(P, [[x0, y0], [mx, my], [x1, y1]], 'w', 0.45, true); }
    if (A) zig(P, [[drums[0][0], drums[0][1]], [drums[0][0] - 2.4, drums[0][1] + 1.6], [drums[0][0] - 1.6, drums[0][1] + 2.4], [drums[0][0] - 5, drums[0][1] + 4.6]], 'w', 0.7, true);
    // 四周的火花
    const sp = H ? [[3.6, 5.4], [21.4, 4.2], [12.2, 6.2], [5.2, 18.8]] : f ? [[2.4, 6.2], [20.6, 20.4], [13.4, 5.4]] : [[4.6, 4.4], [22.4, 18.6], [10.6, 5.8]];
    for (const [x, y] of sp) P.d(x + dx, y, 'y', 0.8, 0.8);
  });

  // ======== 蝕歲龍：灰金色的長龍盤住碎裂的沙漏腰身，身體裡閃著一頁頁吃下去的日子 ========
  MON_DRAW.shisuilong = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const s = f && !W && !A && !H ? 0.4 : 0;
    // —— 沙漏後面那一段身體（從右邊繞上去）——
    tube(P, 20.6, 13.2, 24, 8.4 - s, 19.6, 3, 1.9, 1.7, 'b');
    // —— 沙漏 ——
    P.r(9.8, 1.2, 9.4, 1.3, 'r').r(9.8, 21.4, 9.4, 1.3, 'r');
    P.l(10.6, 2.2, 10.6, 21.6, 'r', 0.8).l(18.4, 2.2, 18.4, 21.6, 'r', 0.8);
    P.t(11.2, 2.8, 17.8, 2.8, 14.5, 11.8, 'c').t(11.2, 21.2, 17.8, 21.2, 14.5, 12.2, 'c');
    P.t(12.6, 4.4, 16.4, 4.4, 14.5, 8.6, 'y');
    P.t(11.8, 21, 17.2, 21, 14.5, 16.6 - s, 'y');
    P.l(14.5, 12, 14.5, 16.8, 'y', 0.35, true);
    P.l(16.2, 3.6, 17, 6.6, 'w', 0.35, true).l(17, 6.6, 16.2, 8.4, 'w', 0.3, true).l(12, 15.4, 12.8, 18.6, 'w', 0.3, true);
    // —— 尾巴：在沙漏底座前面 ——
    tube(P, 23.4, 23.6, 16, 25.8, 8.4, 21.6, 0.5, 1.7, 'a');
    // —— 從左邊往上繞 ——
    tube(P, 8.4, 21.6, 5, 16.8, 8.8, 13, 1.7, 1.9, 'a');
    // —— 盤住沙漏的腰 ——
    tube(P, 8.8, 13, 14.5, 10.4 + s * 0.5, 20.6, 13.2, 1.9, 1.9, 'a');
    // —— 越過沙漏頂，往左接到脖子 ——
    tube(P, 19.6, 3, 14.6, -1.8, 9.8, 1.8, 1.7, 1.6, 'a');
    // 曆紙一樣的鱗片：沿著身體排，兩格之間輪流翻開
    const pageRow = (x0, y0, cx, cy, x1, y1, n, dy) => { for (let i = 1; i < n; i++) { const t = i / n, x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t) + dy; if ((i + (f ? 1 : 0)) % 2 || W) P.r(x - 0.6, y - 0.4, 1.2, 0.9, 'p').l(x - 0.6, y + 0.5, x + 0.6, y + 0.5, 'b', 0.3, true); else P.l(x - 0.6, y, x + 0.6, y - 0.3, 'p', 0.35, true); } };
    pageRow(8.8, 13, 14.5, 10.4 + s * 0.5, 20.6, 13.2, 8, -0.4);
    pageRow(8.4, 21.6, 5, 16.8, 8.8, 13, 5, 0);
    pageRow(19.6, 3, 14.6, -1.8, 9.8, 1.8, 6, 0.2);
    pageRow(23.4, 23.6, 16, 25.8, 8.4, 21.6, 6, -0.3);
    // 背鰭：左邊那一段的外側、頂上那一段的上緣
    for (let i = 1; i < 5; i++) { const t = i / 5, x = qb(8.4, 5, 8.8, t), y = qb(21.6, 16.8, 13, t); P.t(x - 1.4, y - 0.6, x - 1.4, y + 0.8, x - 3, y + 0.2 - (i % 2) * 0.5, 'h'); }
    for (let i = 1; i < 5; i++) { const t = i / 5, x = qb(19.6, 14.6, 9.8, t), y = qb(3, -1.8, 1.8, t); P.t(x - 0.8, y - 1.2, x + 0.8, y - 1.2, x + 0.3, y - 2.8 - (i % 2) * 0.5, 'h'); }
    // —— 脖子和頭 ——
    const hx = W ? 5.6 : A ? 2.6 : H ? 7 : 4.4, hy = W ? 3 : A ? 10.2 : H ? 3.8 : 6.6;
    tube(P, 9.8, 1.8, (9.8 + hx) / 2 + 2, (1.8 + hy) / 2 - 1.2, hx + 2.2, hy - 0.2, 1.6, 1.8, 'a', 12);
    // 頸後的鬃鰭
    P.t(hx + 2.2, hy - 1.2, hx + 6.4, hy - 0.4, hx + 3, hy + 1.8, 'h').t(hx + 3.4, hy + 0.6, hx + 6, hy + 2.4, hx + 2.8, hy + 2.6, 'h');
    // 鹿角
    P.l(hx + 1, hy - 2, hx + 3, hy - 5.8, 'h', 0.8).l(hx + 2, hy - 4, hx + 0.6, hy - 5.6, 'h', 0.6).l(hx + 2.4, hy - 1.6, hx + 5.2, hy - 4.6, 'h', 0.7).l(hx + 4, hy - 3.4, hx + 4.6, hy - 5.8, 'h', 0.5);
    // 頭
    P.e(hx + 0.6, hy, 3, 2.5, 'a');
    if (W) {
      // 仰起頭往上張嘴，把日子吸進去
      P.t(hx - 1.2, hy - 1, hx - 3.8, hy - 4.6, hx + 0.4, hy - 2, 'a');
      P.t(hx - 1.6, hy + 0.6, hx - 5.2, hy - 1.6, hx - 1, hy + 1.8, 'b');
      P.t(hx - 1.4, hy - 0.4, hx - 4, hy - 3.8, hx - 4.6, hy - 1.4, 'o', true);
      for (const [x, y] of [[-2.6, 2.4], [-1.4, 5.6], [-3, 8.8], [0, 0.4]]) P.r(x, y, 1.3, 1.1, 'w').d(x + 0.2, y + 0.3, 'y', 0.9, 0.3);
    } else if (A) {
      // 往前撲咬，嘴張得很大，吐出一道砂
      P.t(hx - 1, hy - 1, hx - 5.6, hy - 2, hx - 1.2, hy + 0.6, 'a');
      P.t(hx - 1, hy + 1, hx - 5, hy + 3.6, hx - 0.4, hy + 2.2, 'b');
      P.t(hx - 1.2, hy + 0.4, hx - 5.2, hy - 1, hx - 4.6, hy + 2.8, 'o', true);
      P.d(hx - 4.4, hy - 1.2, 'w', 0.5, 0.8).d(hx - 2.8, hy - 0.8, 'w', 0.5, 0.7).d(hx - 3.8, hy + 2.2, 'w', 0.5, 0.6);
      for (let i = 0; i < 8; i++) P.d(hx - 6 - i * 0.9, hy + 0.4 + Math.sin(i * 1.7) * 1.3, i % 3 ? 'y' : 'w', 0.8, 0.8);
    } else {
      // 長長的吻部
      P.e(hx - 2.4, hy + 0.7, 2.8, 1.5, 'a').e(hx - 2, hy + 1.8, 2.4, 0.7, 'b');
      P.d(hx - 4.8, hy + 0.1, 'o', 0.8, 0.6).d(hx - 3.6, hy + 1.4, 'w', 0.5, 0.6).d(hx - 2.2, hy + 1.6, 'w', 0.5, 0.5);
      if (H) P.r(hx - 6.6, hy + 2, 1.3, 1.1, 'w').d(hx - 6.4, hy + 2.3, 'y', 0.9, 0.3);
    }
    // 眉骨和眼睛
    P.l(hx - 1.4, hy - 1.6, hx + 0.8, hy - 1.4, 'h', 0.5, true);
    if (H) P.l(hx - 1.2, hy - 0.8, hx + 0.6, hy - 0.4, 'o', 0.55, true);
    else P.d(hx - 1, hy - 1, 'e', W || A ? 1.4 : 1.2, 0.9);
    // 長長的砂色鬍鬚
    const wv = f ? 0.8 : 0;
    if (!W) {
      P.l(hx - 4.2, hy + 1, hx - 6, hy + 3.8 + wv, 'y', 0.45, true).l(hx - 6, hy + 3.8 + wv, hx - 5.2, hy + 7, 'y', 0.4, true);
      P.l(hx - 3, hy + 1.8, hx - 3.4, hy + 5 - wv, 'y', 0.4, true).l(hx - 3.4, hy + 5 - wv, hx - 2.2, hy + 7.6, 'y', 0.35, true);
    } else {
      P.l(hx - 1.4, hy + 1.6, hx - 3.6, hy + 3.8, 'y', 0.45, true).l(hx - 3.6, hy + 3.8, hx - 3.2, hy + 6, 'y', 0.4, true);
    }
    // 漏出來的砂粒
    for (const [x, y] of (f ? [[21.6, 1.4], [3.4, 13.4], [23.2, 17.4]] : [[22.4, 2.4], [4.2, 12.6], [22.6, 18.4]])) P.d(x, y, 'y', 0.7, 0.7);
  });
})();
