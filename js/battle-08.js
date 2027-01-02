// 戰鬥第 8 包：原本的 18 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v52boss、v52loot、v55win、v55boss、v55talk、v56tune、v56elem、v56mob、v56exp、v65bal、v66replay、v68skill、v69fourth、v70skill、v71combo、v72boss、v73deep、v75desc

;
// ===== [v52boss.js] 雷閣舊主、蝕歲龍的頭目特性 =====
// ============================================================
//  v52：改過設定的頭目「雷閣舊主」與最終輪迴的新頭目「蝕歲龍」
//  ・雷閣舊主（敵人 id 沿用 bellsoul，存檔相容）：仙人留下看家的雷獸，背上一圈雷鼓。
//    特性「九霄雷鼓」：每隔幾回合擂一次鼓、落雷打全隊，鼓聲越響出手越重；受傷後躲進雷雲。
//  ・蝕歲龍（shisuilong）：專吃過去日子的古龍，盤在碎裂的沙漏上。只在第一次假結局之後出現。
//    特性「吞歲」：吃得很飽、能擋掉一部分傷害；每隔幾回合吞下一天，隊伍越佔上風咬得越大口；半血時吐出舊日子。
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
const V52_DRAGON_INFO = '專吃「已經過去的日子」的龍，全身灰金色，鱗片像曆紙一樣一張疊一張，會跟著呼吸翻動。牠原本只有手指那麼長，躲在漏刻長廊的銅壺裡，守護靈還在的時候，看見牠一次就趕牠一次。後來守護靈倒了，牠順著漏出來的砂爬進沙漏之心，把一千多輪翻掉的日子全吃了下去。每一輪重來，吃下去的日子也跟著回來，所以牠從來沒有餓過。';
const V52_DRAGON_TALK = {
  enc: ['（蝕歲龍睜開一隻眼睛，把你們一個一個看過去，身上的鱗片翻過了一頁）'],
  start: ['（牠把沙漏又盤緊了一圈）', '（牠打了個飽嗝，嘴邊漏下一縷細砂）'],
  hurt: ['（牠吐出一小撮砂，裡面夾著半張春聯，不知道是哪一年的）'],
  low: ['（牠身子一縮，鱗片一張一張闔了起來）'],
  charge: ['（牠張開嘴，長廊裡的日子一頁一頁飛了進去）'],
  die: ['（牠打了一個長長的飽嗝，鬆開了沙漏）'],
};
const V52_LEIGE_TALK = {
  enc: ['（雷雲裡傳出一聲低吼，柱子上纏著的閃電跟著亮了一下）'],
  start: ['（牠往後退了兩步，把望更樓的門擋在身後）', '（背上的雷鼓咚地響了一聲）'],
  hurt: ['（牠把鬃毛一甩，火花濺了一地）'],
  low: ['（牠退到石階上，前爪緊緊抓住石階，不肯讓開）'],
  charge: ['（背上的雷鼓一面接一面亮了起來）'],
  die: ['（背上的雷鼓一面接一面沒了聲音。牠低下頭，往旁邊讓開了）'],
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
    const s0 = Layers.below('Final.sync', 'v52boss', Final);
    Layers.add('Final.sync', 'v52boss', function () {
      const out = s0.apply(this, arguments);
      try {
        // Final.sync 打開最終祕境時會把整張 FINAL_ENEMIES 貼進 ENEMIES；蝕歲龍另外判斷
        if (!V52Boss.dragonOn() && ENEMIES.shisuilong && !(Explore.run && Explore.run.battle && Explore.run.battle.id === 'shisuilong')) delete ENEMIES.shisuilong;
        V52Boss.sync();
      } catch (e) { Dbg.err(e); }
      return out;
    }, Final);
  }
})();

// 蝕歲龍「吞歲」的數字（2026-12-23）：每 every 回合和每次變身時吞下一天；「上風」＝隊伍剩下的生命比例減掉牠剩下的比例
//   bite 咬隊伍的力道、back 傷倒回去的力道（都乘上風）、heal 每次一定倒回去的一點、rage 上風多加的出手力道；
//   cap 一回合受的傷超過生命上限的幾成以後，超過的部分只算 over
const DEVOUR53 = { every: 2, bite: 1.0, back: 0.05, heal: 0.02, rage: 2, cap: 0.14, over: 0.3 };
// ---------------- 頭目特性 ----------------
if (typeof BOSS_MECH !== 'undefined') Object.assign(BOSS_MECH, {
  thunder: {
    name: '九霄雷鼓',
    tip: '雷閣舊主是仙人留下來看家的雷獸。牠每隔幾回合會擂響背上的雷鼓，落下雷擊打中全隊，鼓擂得越多，出手就越重。受了重傷以後，牠會躲進雷雲裡，有一陣子很難打傷。蓄力後的重擊會讓一名隊員麻得動不了。',
    hit: (b, dmg, o, brk) => {
      if (!b.cloud) return dmg;
      if (o.broken) { b.cloud = 0; Explore.log(`這一擊把雷雲打散了，${b.name}露了出來！`, 'good'); return dmg; }
      return dmg * (brk ? 0.7 : 0.5);
    },
    atkMul: (b) => 1 + 0.06 * (b.drums || 0),
    end: (b, stunned) => {
      if (b.cloud) { b.cloud--; if (!b.cloud) Explore.log(`雷雲散開了，${b.name}又站回了石階上。`, 'dim'); }
      for (const [k, at] of [['c60', 0.6], ['c30', 0.3]]) {
        if (b[k] || b.hp > b.hpMax * at || b.hp <= 0) continue;
        b[k] = 1; b.cloud = 2;
        Explore.log(`${b.name}退進了雷雲裡，只看得見兩隻發亮的眼睛！`, 'boss');
        break;
      }
      if (b.round % 3 !== 0) return;
      if (stunned) { Explore.log(`${b.name}被定住了，背上的雷鼓這一回合沒有響。`, 'good'); return; }
      b.drums = (b.drums || 0) + 1;
      C3M.burn(b, 0.35, `第 ${b.drums} 通雷鼓響了，一道落雷劈在隊伍中間，全隊生命 -%n！`);
    },
    heavy: (b, r) => C3M.charm(b, r, '雷光一閃，%s渾身發麻，下回合不能行動！'),
    st: (b) => `⚡ 雷鼓 ${b.drums || 0} 通${b.cloud ? '・躲在雷雲裡' : ''}`,
  },
  // 2026-12-23 作者決定「技能組審視，能力調整」：打得越順的隊伍越難佔便宜，強隊的勝率壓到七成上下，數字都在 DEVOUR53
  devour: {
    name: '吞歲',
    tip: '蝕歲龍專吃過去的日子，身上的「飽足」會擋掉一部分傷害。一下子受了太多傷的時候，牠會把多出來的傷當成舊日子吞下去。每隔一回合，還有每次變身的時候，牠都會吞下一天。牠最愛吃順風順水的日子，大家越是佔上風，牠就咬得越大口，出手也越來越重。生命剩一半的時候，牠會把吃下去的舊日子一口氣吐出來，重創全隊。蓄力後的重擊會吞掉一名隊員的這一刻，讓那個人下一回合不能行動。',
    // 頭目還剩多少（1 → 0，把後面階段會補回來的生命一起算進去）
    left(b) {
      const n = (b.ph113 && b.ph113.n) || 1, H = PH113.HEAL[3], C = PH113.CUT[3];
      let s = 0, t = 0;
      for (let i = 0; i < 3; i++) {
        const top = i ? H[i - 1] : 1, low = C[i] || 0, up = Math.pow(PH113.UP, i), w = (top - low) * up;
        t += w;
        if (i + 1 > n) s += w; else if (i + 1 === n) s += Math.max(0, b.hp / b.hpMax - low) * up;
      }
      return { k: s / t, all: t / Math.pow(PH113.UP, n - 1) };
    },
    // 吞下一天：隊伍剩下的生命比牠多幾成，就照那個差距咬隊伍一口、把自己的傷倒回去一些
    eat(b, k) {
      const r = Explore.run, D = DEVOUR53, m = BOSS_MECH.devour.left(b);
      const lead = Math.max(0, Math.min(1, r.pool / Math.max(1, r.pool0)) - m.k);
      b.ate = (b.ate || 0) + 1; b.full = Math.min(3, b.full + 1);
      b.meals = (b.meals || 0) + k * (0.5 + D.rage * lead);
      const heal = Math.max(0, Math.min(b.hpMax - b.hp, Math.round(b.hpMax * k * (D.heal + lead * D.back * m.all))));
      if (heal > 0) { b.hp += heal; if (Explore.floatEnemy) Explore.floatEnemy('+' + heal, '#60ff80'); }
      const bite = Math.min(Math.round(r.pool0 * lead * D.bite * k), Math.max(0, Math.ceil(r.pool) - 1));
      if (bite > 0) { HP42.drain(r, bite); Explore.shake = Math.max(Explore.shake || 0, 0.5); }
      const big = lead > 0.15;
      Explore.log(`${b.name}吞下了一天。${big ? '大家正打得順手，這一口咬得特別大！' : ''}${bite > 0 ? `全隊生命 -${bite}，` : ''}${heal > 0 ? `牠的生命回復 ${heal} 點，` : ''}出手更重了！`, 'boss');
    },
    hit: (b, dmg, o, brk) => {
      if (b.full == null) b.full = 3;
      if (o.broken && b.full > 0) { b.full--; Explore.log(`${b.name}被打得吐出了一天，飽足剩 ${b.full} 層。`, 'good'); }
      let d = dmg * (1 - 0.06 * b.full * (brk ? 0.75 : 1));
      if (b.gulpR !== b.round) { b.gulpR = b.round; b.gulp = 0; }
      const room = Math.max(0, b.hpMax * DEVOUR53.cap - b.gulp);
      if (d > room) {
        d = room + (d - room) * DEVOUR53.over;
        if (!(b.round - b.gulpSaid < 3)) { b.gulpSaid = b.round; Explore.log(`一下子受了太多傷，${b.name}張開嘴，把多出來的傷當成舊日子吞了下去！`, 'boss'); }
      }
      b.gulp += d;
      return d;
    },
    atkMul: (b) => 1 + 0.05 * (b.meals || 0),
    end: (b, stunned) => {
      if (b.full == null) b.full = 3;
      if (!(b.hp > 0)) return;
      const ph = (b.ph113 && b.ph113.n) || 1, M = BOSS_MECH.devour;
      if (!b.spat && (ph > 1 || b.hp <= b.hpMax * 0.5)) {
        b.spat = true;
        C3M.burn(b, 0.8, '牠把吃下去的舊日子一口氣吐了出來。一千多輪的砂壓在大家身上，全隊生命 -%n！');
      }
      if (ph > (b.eatPh || 1)) { b.eatPh = ph; return M.eat(b, 1); }   // 剛變身：馬上吞一口，這一回合不再吞第二口
      if (b.round % DEVOUR53.every !== 0) return;
      if (stunned) Explore.log(`${b.name}被定住了，這一口只咬到一半。`, 'good');
      M.eat(b, stunned ? 0.5 : 1);
    },
    heavy: (b, r) => C3M.charm(b, r, '%s的這一刻被牠一口吞掉了，下回合不能行動！'),
    st: (b) => `⏳ 飽足 ${b.full == null ? 3 : b.full} 層・吞了 ${b.ate || 0} 天${b.spat ? '・舊日已吐出' : ''}`,
  },
});

// ---------------- 招式、圖示、特效、聲音 ----------------
(function () {
  if (typeof MSK42 !== 'undefined') Object.assign(MSK42.T, {
    bellsoul: [['鎮宅雷爪', 0], ['九霄雷鼓', 1]],
    shisuilong: [['吞日一咬', 0], ['舊日砂息', 1]],
  });
  if (typeof MFX39 !== 'undefined') {
    Object.assign(MFX39.form, { leige: 'thunder', shisuilong: 'breath' });
    if (MFX39.mech) Object.assign(MFX39.mech, { thunder: ['#ffec68', 'thunder'], devour: ['#ff5030', 'eclipse'] });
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
    鎮宅雷爪: ['m_voltclaw', 0, 'star'], 九霄雷鼓: ['m_thunderdrums', 0, 'thunder'],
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

;
// ===== [v52loot.js] 頭目首殺和喚回再打倒的掉落表（v84 裝備和古玩各縮成一行） =====
// ============================================================
//  v52：頭目第一次倒下的獎勵，照難度與樓層等級重新排過
//  v53 改：
//  ・兵器、飾品、防具：第一次打倒時七成機會掉「其中一件」（三類隨機挑一類，那一類先挑身上還沒有的）
//    用聚魄寶珠喚回再打倒，每次都有一成二的機會掉一件（以前只有小怪的掉率）
//  ・古玩：每隻頭目第一次倒下都給一件，照頭目的難度隨機挑——前面的頭目多半是便宜的，後面的頭目多半是貴的
//    （以前是每隻固定一件；殭屍王、玄尾妖狐、冥河擺渡人原本在劇情獎勵裡給的古玩也改成這一件）
//  ・丹藥、名聲、魄、劇情道具、菜譜都照舊
//  ・圖鑑的「首次擊敗」照表列出兵器、飾品、防具的階級與古玩
//  （載入順序：放在 v48gear、v52boss 之後；都用包一層的方式接）
// ============================================================

// 掉一件兵器／飾品／防具的機會：第一次打倒、喚回後再打倒
const LOOT52_RATE = { first: 0.7, again: 0.12 };
// 不會從頭目身上掉的古玩（有自己的支線）
const LOOT52_NOCURIO = ['meteor'];

// w 兵器、t 飾品、a 防具的階級（0 = 不掉）；c 舊的專屬古玩（v53 起改成照難度隨機，只留著對照）；p 額外丹藥
const LOOT52 = {
  // 一周目的主線頭目
  lavagolem:   { w: 3, t: 2, a: 2, c: 'crystal' },
  zombieking:  { w: 3, t: 3, a: 3 },
  blackfox:    { w: 3, t: 3, a: 3 },
  swordsoul:   { w: 3, t: 3, a: 3, c: 'swordtassel' },
  skywolf:     { w: 3, t: 3, a: 3, c: 'starplate' },
  colossus:    { w: 4, t: 3, a: 3, c: 'mechbird' },
  // 等級一百上下
  xiadragon:   { w: 4, t: 4, a: 3, c: 'coral' },
  yandemon:    { w: 4, t: 4, a: 3 },
  halberdsoul: { w: 4, t: 4, a: 3 },
  // 二周目的隱藏頭目
  guiao:       { w: 4, t: 4, a: 4, c: 'c52_aoshell' },
  qianhui:     { w: 4, t: 4, a: 4, c: 'c52_regret' },
  // 三周目的隱藏頭目（較好打的）
  tianshu:     { w: 5, t: 5, a: 4, c: 'c52_gear' },
  frostfox:    { w: 5, t: 5, a: 4, c: 'c52_frostpin' },
  meteorhound: { w: 5, t: 5, a: 4, c: 'c52_starstone' },
  wargeneral:  { w: 5, t: 5, a: 4, c: 'c52_tally' },
  emberwyrm:   { w: 5, t: 5, a: 4, c: 'c52_ember' },
  skyblade:    { w: 5, t: 5, a: 4, c: 'c52_blade' },
  luanbird:    { w: 5, t: 5, a: 4, c: 'c52_feather' },
  // 三周目的隱藏頭目（難打的）
  deepwhale:   { w: 5, t: 5, a: 5, c: 'c52_ambergris' },
  wuxiang:     { w: 5, t: 5, a: 5, c: 'c52_mask' },
  ferrylord:   { w: 5, t: 5, a: 5, c: 'c52_lamp' },
  bellsoul:    { w: 5, t: 5, a: 5, c: 'c52_chess' },
  // 最終祕境
  shazuo:      { w: 5, t: 5, a: 5, p: 'xisui' },
  shaci:       { w: 5, t: 5, a: 5, p: 'xisui' },
  shalai:      { w: 5, t: 5, a: 5, p: 'xisui' },
  sisui:       { w: 5, t: 5, a: 5, c: 'c52_ledger', p: 'xisui' },
  shisuilong:  { w: 5, t: 5, a: 5, c: 'c52_scale', p: 'xisui' },
};

// 後期頭目的專屬古玩（只此一件；可以拿去當鋪換錢）
if (typeof CURIOS !== 'undefined') Object.assign(CURIOS, {
  c52_aoshell:   { name: '巨鰲背甲片', value: 2400, unique: true },
  c52_regret:    { name: '千悔鏡片',   value: 2800, unique: true },
  c52_gear:      { name: '天樞齒輪',   value: 3200, unique: true },
  c52_frostpin:  { name: '玄霜冰簪',   value: 3200, unique: true },
  c52_starstone: { name: '天狗星石',   value: 3200, unique: true },
  c52_tally:     { name: '破陣兵符',   value: 3200, unique: true },
  c52_ember:     { name: '地龍燼鱗',   value: 3200, unique: true },
  c52_blade:     { name: '天劍殘鋒',   value: 3200, unique: true },
  c52_feather:   { name: '鸞鳥金羽',   value: 3200, unique: true },
  c52_ambergris: { name: '沉淵龍涎香', value: 4000, unique: true },
  c52_mask:      { name: '無相面具',   value: 4000, unique: true },
  c52_lamp:      { name: '冥河船燈',   value: 4000, unique: true },
  c52_chess:     { name: '雷閣棋子',   value: 4000, unique: true },
  c52_ledger:    { name: '歲簿殘頁',   value: 5000, unique: true },
  c52_scale:     { name: '曆紙龍鱗',   value: 6000, unique: true },
});
// 古玩的小圖：已有專屬圖示者保留，其餘沿用現成圖形換色
if (typeof ICON38 !== 'undefined') {
  const _c52 = {
    'c38:c52_aoshell':   { d: 'shell',   p: ['#4a8a8a', '#24504e', '#c8f0e8'] },
    'c38:c52_regret':    { d: 'mirror',  p: ['#9a7ac8', '#4a3a6a', '#f0e0ff'] },
    'c38:c52_gear':      { d: 'disc',    p: ['#c8a050', '#5a4a2a', '#9ad8ff'] },
    'c38:c52_frostpin':  { d: 'hairpin', p: ['#bfe6ff', '#5a8ac8', '#ffffff'] },
    'c38:c52_starstone': { d: 'crystal', p: ['#8a8ae8', '#3a3a8a', '#fff0a0'] },
    'c38:c52_tally':     { d: 'tally',   p: ['#b07a40', '#4a2a1a', '#e05040'] },
    'c38:c52_ember':     { d: 'ore',     p: ['#c84a2a', '#5a1a14', '#ffb040'] },
    'c38:c52_blade':     { d: 'broken',  p: ['#d8e4f0', '#6a7a8a', '#9ad8ff'] },
    'c38:c52_feather':   { d: 'tail',    p: ['#f0c050', '#d04a3a', '#fff4c0'] },
    'c38:c52_ambergris': { d: 'orb',     p: ['#b8a888', '#6a5a40', '#fff8e0'] },
    'c38:c52_mask':      { d: 'mask',    p: ['#d8dce8', '#5a5e70', '#c080ff'] },
    'c38:c52_lamp':      { d: 'lantern', p: ['#5ab890', '#1c3a30', '#c8ffe0'] },
    'c38:c52_chess':     { d: 'gostone', p: ['#e4e0ff', '#6a60c0', '#ffe040'] },
    'c38:c52_ledger':    { d: 'paper',   p: ['#e8dcb8', '#7a5a30', '#c03030'] },
    'c38:c52_scale':     { d: 'shell',   p: ['#a49870', '#5f573e', '#efe4c2'] },
  };
  for (const k in _c52) if (!ICON38[k]) ICON38[k] = _c52[k];
}

const Loot52 = {
  cat: 'w',        // 目前在挑哪一類：w 兵器、t 飾品、a 防具
  cur: null,       // 正在結算的頭目（第一次倒下，或喚回後再倒下）
  give: null,      // 這一次要掉哪一類（null = 不掉）
  ok(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    return !!(b && b.boss && LOOT52[b.id] && r && !r.arena && G.dungeon && G.dungeon.bosses);
  },
  first(b) { return Loot52.ok(b) && !G.dungeon.bosses[b.id]; },
  // 打倒過的頭目又出現：只有聚魄寶珠喚回的才會（比武場不算）
  again(b) { return Loot52.ok(b) && !!G.dungeon.bosses[b.id]; },
  // 古玩：照頭目的難度挑。越前面的頭目越容易挑到便宜的，越後面的越容易挑到貴的，但每一件都有機會
  // 最終祕境的頭目要等主線打開才放進 ENEMIES，所以也看 FINAL_ENEMIES，難度的尺才不會跟著變
  def(id) { return ENEMIES[id] || (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]) || null; },
  lv(id) { return (Loot52.def(id) || {}).L || 1; },
  curioWeights(id) {
    const own = G.curios || [];
    const P = Object.keys(CURIOS).filter(k => !LOOT52_NOCURIO.includes(k) && !(CURIOS[k].unique && own.includes(k)));
    if (!P.length) return [];
    const L = Object.keys(LOOT52).filter(k => Loot52.def(k)).map(Loot52.lv), lo = Math.min(...L), hi = Math.max(...L);
    const d = hi > lo ? Math.max(0, Math.min(1, (Loot52.lv(id) - lo) / (hi - lo))) : 0.5;
    const v = P.map(k => Math.log(Math.max(1, CURIOS[k].value || 1))), vl = Math.min(...v), vh = Math.max(...v);
    return P.map((k, i) => { const r = vh > vl ? (v[i] - vl) / (vh - vl) : 0.5; return [k, Math.exp(-Math.pow((r - d) / 0.2, 2)) + 0.012]; });
  },
  curio(id) { const W = Loot52.curioWeights(id); return W.length ? U.weighted(W) : null; },
  // 這一類、這一階可以掉的東西；先挑還沒有的，再挑只有一件的
  pool(cat, tier) {
    const src = cat === 'w' ? WEAPONS : cat === 't' ? TRINKETS : (typeof ARMORS !== 'undefined' ? ARMORS : {});
    const L = Object.values(src).filter(d => d.tier === tier && !d.only && !d.arenaOnly);
    if (!L.length) return [];
    const own = cat === 'w' ? (G.gear || []) : cat === 't' ? (G.trinkets || []) : (G.armors || []);
    const n = (d) => own.filter(x => x === d.id).length;
    for (const k of [0, 1]) { const M = L.filter(d => n(d) <= k); if (M.length) return M; }
    return L;
  },
  pick(cat, tier) { const L = Loot52.pool(cat, tier); return cat === 'w' ? Gear211.pickW(L) : L.length ? U.pick(L).id : null; },   // v211：兵器比較容易挑到有人會用的
  // 圖鑑裡「首次擊敗」多出來的幾行（名字裡不放頓號：內容清單用頓號切開）
  lines(id) {
    const T = LOOT52[id]; if (!T) return [];
    const out = [];
    const C = [['w', '兵器'], ['t', '飾品'], ['a', '防具']].filter(([k]) => T[k]);
    // v84：寫法精簡，不寫階級（作者 2026-12-13）
    if (C.length) out.push({ name: `${C.map(c => c[1]).join('・')}其中一件`, rate: '喚回來再打倒也可能掉', ic: 'gear', wide: 1 });
    out.push({ name: '古玩一件', rate: '首次擊敗', ic: 'curio' });
    if (T.p && typeof POTIONS !== 'undefined' && POTIONS[T.p]) out.push({ name: `丹藥「${POTIONS[T.p].name}」`, rate: '首次擊敗' });
    return out;
  },
};

(function () {
  if (typeof Armory === 'undefined' || typeof Gear === 'undefined') return;
  // 階級：照表（第一次倒下走 bossTier，喚回後再倒下走 tierFor）
  const tierNow = () => { const T = Loot52.cur && LOOT52[Loot52.cur]; return T ? T[Loot52.cat] || 0 : 0; };
  const bt0 = Layers.below('Armory.bossTier', 'v52loot', Armory), tf0 = Layers.below('Armory.tierFor', 'v52loot', Armory);
  Layers.add('Armory.bossTier', 'v52loot', function (id) { const t = Loot52.cur === id ? tierNow() : 0; return t || bt0.apply(this, arguments); }, Armory);
  Layers.add('Armory.tierFor', 'v52loot', function () { return tierNow() || tf0.apply(this, arguments); }, Armory);
  // 挑哪一件：只有輪到的那一類才挑，先挑沒有的
  const wrapPick = (obj, cat) => {
    if (!obj || !obj.pick) return;
    Layers.wrapAny(obj, 'pick', 'v52loot/pick', (p0) => function (tier) {
      if (Loot52.cur && Loot52.cat === cat) return Loot52.give === cat ? (Loot52.pick(cat, tier) || p0.apply(this, arguments)) : null;
      return p0.apply(this, arguments);
    });
  };
  wrapPick(Armory, 'w'); wrapPick(Gear, 't'); if (typeof Armor !== 'undefined') wrapPick(Armor, 'a');
  // 飾品、防具：結算時記下現在輪到哪一類
  const wrapDrop = (obj, cat) => {
    if (!obj || !obj.drop) return;
    const d0 = obj.drop;
    obj.drop = function (b) {
      if (!(Loot52.cur && b && b.id === Loot52.cur)) return d0.apply(this, arguments);
      const prev = Loot52.cat; Loot52.cat = cat;
      try { return d0.apply(this, arguments); } finally { Loot52.cat = prev; }
    };
  };
  wrapDrop(Gear, 't'); if (typeof Armor !== 'undefined') wrapDrop(Armor, 'a');
  // 掉率：結算時，輪到的那一類一定掉，其他兩類不掉
  const rates = () => ({ w: typeof WEAPON_DROP !== 'undefined' ? WEAPON_DROP : null, t: typeof TRINKET_DROP !== 'undefined' ? TRINKET_DROP : null, a: typeof ARMOR_DROP !== 'undefined' ? ARMOR_DROP : null });
  // 最外層：先決定掉不掉、掉哪一類，再補上古玩與丹藥
  const a0 = Layers.below('Armory.drop', 'v52loot', Armory);
  Layers.add('Armory.drop', 'v52loot', function (b) {
    const first = Loot52.first(b), again = !first && Loot52.again(b);
    if (!first && !again) return a0.apply(this, arguments);
    const T = LOOT52[b.id], cats = ['w', 't', 'a'].filter(k => T[k]);
    const hit = cats.length && Math.random() < (first ? LOOT52_RATE.first : LOOT52_RATE.again);
    const R = rates(), keep = {};
    Loot52.cur = b.id; Loot52.cat = 'w'; Loot52.give = hit ? U.pick(cats) : null;
    for (const k in R) if (R[k]) { keep[k] = { ...R[k] }; for (const f of ['normal', 'elite', 'boss']) if (f in R[k]) R[k][f] = Loot52.give === k ? 1 : 0; }
    let out;
    try { out = a0.apply(this, arguments); } finally {
      for (const k in keep) Object.assign(R[k], keep[k]);
      Loot52.cur = null; Loot52.cat = 'w'; Loot52.give = null;
    }
    if (!first) return out;
    const more = [];
    const c = Loot52.curio(b.id);
    if (c) { Explore.gCurio(c); more.push(`古玩「${CURIOS[c].name}」`); }
    if (T.p && typeof POTIONS !== 'undefined' && POTIONS[T.p]) { G.potions = G.potions || {}; G.potions[T.p] = (G.potions[T.p] || 0) + 1; more.push(`丹藥「${POTIONS[T.p].name}」`); }
    return [out, ...more].filter(Boolean).join('、') || null;
  }, Armory);
})();

// 圖鑑：「首次擊敗」列出兵器、飾品、防具的階級和古玩
(function () {
  if (typeof Bestiary === 'undefined' || !Bestiary.dropList) return;
  const l0 = Layers.below('Bestiary.dropList', 'v52loot', Bestiary);
  Layers.add('Bestiary.dropList', 'v52loot', function (id) {
    let out = l0.apply(this, arguments);
    const add = Loot52.lines(id);
    if (!add.length) return out;
    // 舊的「古玩」那幾行（殭屍王、玄尾妖狐、冥河擺渡人）拿掉，改成一行「古玩一件」
    out = out.filter(x => !(x.k === 'reward' && /^古玩/.test(x.name)));
    const at = out.findIndex(x => x.k === 'reward');
    const rows = add.filter(t => !out.some(x => x.name === t.name)).map(t => ({ k: 'reward', name: t.name, rate: t.rate, ic: t.ic, wide: t.wide }));
    out.splice(at < 0 ? out.length : at, 0, ...rows);
    return out;
  }, Bestiary);
})();

;
// ===== [v55win.js] 頭目擊敗卡、戰利品頁、生命取整數 =====
// ============================================================
//  v55：打倒頭目之後、探索事件的頭像、隊伍卡
//  ・頭目一倒下，右邊的頭目卡先改成倒下的樣子（生命 0、蓄力警告拿掉），
//    停一下讓畫面上的頭目倒地，再跳劇情對話
//  ・每次打倒頭目（第一次、用聚魄寶珠喚回再打、二周目再打）都跳「戰利品」頁：
//    這一場拿到的東西、經驗、升級
//  ・探索事件的頭像照文字裡誰在說話來放；沒人說話就不放；頭目現身的事件放頭目的圖
//  ・隊伍卡：經驗、生命、真氣三條的字和條排齊；技能改成一排小圖示，不換行
//  （載入順序：放在最後；都用包一層的方式接，接在其他人包好之後）
// ============================================================
const Win55 = {
  cur: null,        // 正在收尾的頭目戰：{ r, b, first, gain0, exp0, ups0, rep0, soul, relics, said, held }
  inWin: false,
  ev: null,         // 正在顯示的探索事件：{ boss }
  WAIT: 0.9,        // 頭目倒下後停多久才跳對話（秒）

  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  clone(o) { try { return JSON.parse(JSON.stringify(o || {})); } catch (e) { return {}; } },

  // ---------- 對手的卡改成倒下的樣子（頭目，還有打贏直接接對話的精英戰） ----------
  koCard(b) {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.ex-enemy').forEach((box) => {
      box.classList.add('ko55');
      box.querySelectorAll('.warn, .boss-mech').forEach((e) => e.remove());
      if (!box.querySelector('.ko55-tag')) box.insertAdjacentHTML('beforeend', '<div class="ko55-tag">倒下了</div>');
      // 頭目一倒，還活著的小兵都跑了：血條換成「逃走了」
      box.querySelectorAll('.ex-add:not(.down)').forEach((a) => {
        a.classList.add('fled55'); a.classList.remove('tg');
        a.querySelectorAll('.bar, small').forEach((e, i) => { if (i > 0 || e.classList.contains('bar')) e.remove(); });
        if (!a.querySelector('.fl55')) a.insertAdjacentHTML('beforeend', '<small class="fl55">逃走了</small>');
      });
    });
    document.querySelectorAll('.ex-turn').forEach((e) => { e.innerHTML = `⚔ 第 ${b.round || 1} 回合，${Win55.esc(b.name)}倒下了`; });
    document.querySelectorAll('.ex-order, .ex-acts').forEach((e) => { e.style.visibility = 'hidden'; });
  },
  // 停多久：按快轉打完的首領沒有「擊敗」那一段，等牠的倒下動作演到差不多（v249）
  wait() { return Fin79.cur ? Win55.WAIT : Math.max(Win55.WAIT, End249.left()); },
  // 停一下：擋住按鈕，點一下可以跳過
  block(sec, go) {
    if (typeof document === 'undefined') return go();
    const d = document.createElement('div');
    d.id = 'blk55';
    let done = false;
    const fire = () => { if (done) return; done = true; clearTimeout(t); d.remove(); go(); };
    d.addEventListener('click', fire);
    document.body.appendChild(d);
    const t = setTimeout(fire, sec * 1000);
  },

  // ---------- 這一場拿到什麼 ----------
  diff(W) {
    const r = W.r, g1 = r.gain || {}, g0 = W.gain0 || {}, out = [];
    const add = (o) => out.push(o);
    const IC = (k) => (typeof iconImg === 'function' ? ingImg(k, 30) : '');
    (W.relics || []).forEach((o) => { const f = Win55.find('fabao', o.name); add({ ic: (f && f.ic) || `<span class="lt55-fic">${o.icon || '✦'}</span>`, name: o.name, sub: o.title || '法寶', n: 1, rare: 1, tip: f ? f.tip : '' }); });
    // 後悔寶物
    (W.regrets || []).forEach(([id, n]) => { const e = Win55.entry('relic', id); if (e) add(Object.assign(e, { n })); });
    const cnt = (a1, a0) => { const m = {}; (a1 || []).forEach((k) => { m[k] = (m[k] || 0) + 1; }); (a0 || []).forEach((k) => { if (m[k]) m[k]--; }); return m; };
    const one = (kind, k, n) => { const e = Win55.entry(kind, k); if (e) add(Object.assign(e, { n })); };
    // 兵器、飾品、防具、道具、古玩
    for (const [k, n] of Object.entries(cnt(g1.gear, g0.gear))) if (n > 0) one('w', k, n);
    for (const [k, n] of Object.entries(cnt(g1.trinkets, g0.trinkets))) if (n > 0) one('t', k, n);
    for (const [k, n] of Object.entries(cnt(g1.armors, g0.armors))) if (n > 0) one('a', k, n);
    for (const [k, n] of Object.entries(cnt(g1.tools, g0.tools))) if (n > 0) one('tool', k, n);
    for (const [k, n] of Object.entries(cnt(g1.curios, g0.curios))) if (n > 0) one('curio', k, n);
    // 丹藥、食材
    // 丹藥直接比身上的數量（頭目第一次倒下送的丹藥不會記在這一趟的收穫裡）
    for (const [k, v] of Object.entries(G.potions || {})) { const n = v - ((W.pot0 || {})[k] || 0); if (n > 0) one('p', k, n); }
    for (const [k, v] of Object.entries(g1.items || {})) { const n = v - ((g0.items || {})[k] || 0); if (n > 0) one('i', k, n); }
    // 菜譜、種子、縮地符
    (g1.recipes || []).slice((g0.recipes || []).length).forEach((nm) => add({ ic: IC('scroll'), name: `菜譜「${nm}」`, sub: '學會了', n: 1, rare: 1, tip: '學會的新菜，回客棧就能在廚房做。' }));
    const sd = (g1.seeds || 0) - (g0.seeds || 0);
    if (sd > 0 && typeof FARM !== 'undefined') add({ ic: '', name: FARM.seedName.huiguang, sub: '種子', n: sd, tip: '可以種在田地裡。' });
    const wp = (g1.warp || 0) - (g0.warp || 0);
    if (wp > 0 && typeof WARP !== 'undefined') add({ ic: IC('scroll'), name: WARP.name, sub: '符', n: wp, tip: WARP.short || WARP.desc || '' });
    // 銅錢、石材、名聲、魄
    const mo = (g1.money || 0) - (g0.money || 0);
    if (mo > 0) add({ ic: typeof iconImg === 'function' ? iconImg('coin', 30) : '', name: `${U.n(mo)} 文`, sub: '銅錢', n: 1, tip: '銅錢。' });
    const st = (g1.stone || 0) - (g0.stone || 0);
    if (st > 0) add({ ic: typeof iconImg === 'function' ? iconImg('stone', 30) : '', name: `石材 ${st}`, sub: '石材', n: 1, tip: '擴建客棧、添置擺設要用的石材。' });
    const rep = G.rep - W.rep0;
    if (rep > 0) add({ ic: IC('star'), name: `名聲 +${rep}`, sub: '名聲', n: 1, tip: '客棧的名聲。名聲越響，上門的客人越多。' });
    if (W.soul > 0) add({ ic: '<span class="lt55-fic"><span class="po-ic">魄</span></span>', name: `魄 +${W.soul}`, sub: '練技能用', n: 1, tip: '打倒妖物留下的魄，可以練技能，也可以拿到魄商店換東西。' });
    // 其他（法寶已經列在最前面的就不重複）
    const rn = (W.relics || []).map((o) => o.name);
    (g1.other || []).slice((g0.other || []).length).forEach((t) => { if (!rn.some((n) => String(t).includes(n))) add({ ic: '', name: String(t), sub: '', n: 1 }); });
    return out;
  },

  // ---------- 戰利品頁 ----------
  pageHTML(W) {
    const r = W.r, b = W.b, E = Win55.esc;
    const pic = typeof Bestiary !== 'undefined' && Bestiary.sprite ? `<img class="lt55-boss" src="${Bestiary.sprite(b.id, 4)}" alt="">` : '';
    const list = Win55.diff(W);
    list.push(...Win55.extraFromLines(W, list));
    const cells = list.map((x) => `<div class="lt55-it ${x.rare ? 'rare' : ''}"${x.tip ? ` data-tip="${E(x.tip)}"` : ''}>${x.ic ? x.ic.replace(/ (title|data-tip)="[^"]*"/g, '') : '<i class="lt55-dot"></i>'}<div><b>${E(x.name)}${x.n > 1 ? `<em>×${x.n}</em>` : ''}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</div></div>`).join('')
      || '<p class="dim">這一場沒有拿到東西。</p>';
    const exp = r.party.map((id) => {
      const e = Math.round((r.exp[id] || 0) - (W.exp0[id] || 0));
      const u1 = (r.ups[id] || []), u0 = (W.ups0[id] || []), up = u1.length > u0.length ? u1[u1.length - 1] : 0;
      const pt = typeof portraitURL === 'function' && LOOKS[id] ? `<img class="pt small" src="${portraitURL(LOOKS[id], 2)}" alt="">` : '';
      return `<div class="lt55-ex">${pt}<span>${E(State.name(id))}</span><b>經驗 +${e}</b>${up ? `<em>升到 Lv ${up}</em>` : ''}</div>`;
    }).join('');
    return `<div class="lt55">
      <div class="lt55-head">${pic}<div><div class="lt55-tag">${W.first ? '首次擊敗' : '再次擊敗'}</div><h2>${E(b.name)}</h2><small>第 ${b.round || 1} 回合打倒</small></div></div>
      <h3>戰利品</h3><div class="lt55-grid">${cells}</div>
      <h3>經驗</h3><div class="lt55-exs">${exp}</div></div>`;
  },
  page(W, done) {
    if (typeof UI === 'undefined' || !UI.modal) { Win55.release(W); return done && done(); }
    Act180.say('ex_loot', 1, 0.1);
    UI.modal(Win55.pageHTML(W), [{ text: '收下 ▶', cls: 'primary', fn: () => { Win55.release(W); if (done) done(); } }], { noClose: true, wide: true, cls: 'lt55-box' });
  },
  // 頭目倒下到戰利品頁看完之前，成就、法寶大圖、小提示都先收著（用 v42fall 的那一套）
  hold(W) {
    if (typeof Fall42 === 'undefined') return;
    Fall42.hold++; W.held = true;
    W.safe = setTimeout(() => Win55.release(W), 120000);   // 萬一卡住，兩分鐘後照樣放出來
  },
  release(W) {
    if (!W || !W.held) return;
    W.held = false; clearTimeout(W.safe);
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 事件頭像：誰在說話 ----------
  speakerOf(text, boss) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || !text) return null;
    const names = r.party.map((id) => [id, State.name(id)]).filter(([, n]) => n);
    if (boss && ENEMIES[boss]) names.push(['@boss', ENEMIES[boss].name]);
    // 每一段「」：前面十個字、後面六個字裡出現的人就是說話的人
    const re = /「[^」]*」/g;
    let m;
    while ((m = re.exec(text))) {
      const a = Math.max(0, m.index - 10), z = m.index + m[0].length;
      const pre = text.slice(a, m.index), post = text.slice(z, z + 6);
      let best = null, bi = -1;
      for (const [id, n] of names) { const i = pre.lastIndexOf(n); if (i > bi) { bi = i; best = id; } }
      if (best) return best;
      for (const [id, n] of names) if (post.startsWith(n) || post.indexOf(n) >= 0 && post.indexOf(n) <= 1) return id;
    }
    return null;
  },
  evPic(html) {
    const ev = Win55.ev;
    const p = /<p>([\s\S]*?)<\/p>/.exec(html);
    const text = p ? p[1].replace(/<[^>]+>/g, '') : '';
    const sp = Win55.speakerOf(text, ev.boss);
    // 頭目事件：除非看得出是哪位隊友在說話，一律放頭目的圖（「上吧！」、頭目開口的那段也是）
    if (sp === '@boss' || (!sp && ev.boss)) return typeof Bestiary !== 'undefined' && Bestiary.sprite ? `<img class="ev-pt ev-mon" src="${Bestiary.sprite(ev.boss, 5)}" alt="">` : '';
    if (sp && LOOKS[sp] && typeof portraitURL === 'function') return `<img class="ev-pt" src="${portraitURL(LOOKS[sp], 5)}" alt="">`;
    return '';
  },

  // 整行只是「（獲得…）」這種收穫清單的，戰後對話不唸
  isLootLine(t) { return /^（(獲得|得到|頭目留下了|學會)[^）]*）[。！]?$/.test(String(t).trim()); },
  // 收起來的收穫行裡，戰利品頁沒列到的「名字」補成格子（例如鑰匙、證據這類不算道具的東西）
  extraFromLines(W, cells) {
    const have = cells.map((c) => c.name).join('|');
    const out = [];
    for (const t of W.lootLines || []) for (const m of String(t).matchAll(/「([^」]{1,12})」/g)) {
      const nm = m[1];
      if (have.includes(nm) || out.some((c) => c.name === nm)) continue;
      const e = Win55.byName(nm);   // 頭目第一次倒下直接送的道具、兵器……照名字查回原本的圖示和說明
      out.push(e ? Object.assign(e, { n: 1, rare: 1 }) : { ic: Win55.keyIc(nm), name: nm, sub: '寶物', n: 1, rare: 1, tip: Win55.KEYTIP[nm] || '收進行囊的物品。' });
    }
    return out;
  },
  // v162（作者 2026-12-20「無名斷劍怎麼沒有圖示」）：劇情裡拿到的東西用祕境寶物的圖示（art-03／art-05 的 sec:*，行囊裡也是這幾張）
  KEYIC: { '偃師機關圖': 'mapMech', '劍冢殘圖': 'mapSword', '星圖': 'mapStar', '虎牢關圖': 'mapHulao', '舊海圖': 'mapIsle', '流霞海圖': 'mapXia', '偃甲心核': 'mechCore', '無名斷劍': 'swordRelic', '瑤光星石': 'starStone', '方天畫戟': 'halberd' },
  keyIc(nm, size = 30, cls = '') {   // v162：探索收穫那一行也用（size 18）
    const k = Win55.KEYIC[nm];
    return (k && Win55.i38('sec:' + k, size, cls)) || (typeof ItemIcon !== 'undefined' && ItemIcon.emoji ? ItemIcon.emoji(/(圖|信|帳|譜|書|冊)$/.test(nm) ? '📜' : '🎁', size, cls) : '');
  },
  // 劇情裡拿到的東西（不算道具）：滑過去的一句話
  KEYTIP: {
    '偃師機關圖': '畫著偃師地宮機關的舊圖。', '劍冢殘圖': '孤峰劍冢的殘缺地圖。', '星圖': '摘星台一帶的星圖。', '虎牢關圖': '虎牢古關的地形圖。', '舊海圖': '標著海上航路的舊海圖。', '流霞海圖': '畫著去流霞仙島的航路，島頂寫著「瑤池」。',
    '偃甲心核': '偃甲巨像胸口的青色晶核，還微微發著光。', '無名斷劍': '劍冢裡留下的斷劍，劍身沒有刻名字。', '瑤光星石': '從摘星台帶回來的星石。', '方天畫戟': '畫戟戰魂留下的長戟。',
  },
  // 一格戰利品：圖示、名字、種類、滑過去的說明
  entry(kind, k) {
    const II = (key, cls) => (typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(key, 30, cls || '') : '');
    const tn = (t) => (typeof Tier !== 'undefined' && Tier.name ? Tier.name(t || 1) : '');
    const two = (a, b) => [a, b].filter(Boolean).join('\n');
    const pl = (s) => (typeof Gear105 !== 'undefined' && Gear105.plain ? Gear105.plain(s) : s);   // 裝備效果的小標籤換成文字
    try {
      switch (kind) {
        case 'w': { const d = typeof WEAPONS !== 'undefined' && WEAPONS[k]; if (!d) return null; return { ic: II('w:' + k, `wt${d.tier || 1}`), name: d.name, sub: '兵器', rare: 1, tip: two(`${tn(d.tier)}・${d.kind || '兵器'}`, typeof Armory !== 'undefined' && Armory.statText ? pl(Armory.statText(d)) : '') }; }
        case 't': { const d = typeof TRINKETS !== 'undefined' && TRINKETS[k]; if (!d) return null; return { ic: II('t:' + k, `wt${d.tier || 1}`), name: d.name, sub: '飾品', rare: 1, tip: two(`${tn(d.tier)}・飾品`, typeof Gear !== 'undefined' && Gear.statText ? pl(Gear.statText(d)) : '') }; }
        case 'a': { const d = typeof ARMORS !== 'undefined' && ARMORS[k]; if (!d) return null; return { ic: II('a:' + k, `wt${d.tier || 1}`), name: d.name, sub: '防具', rare: 1, tip: two(`${tn(d.tier)}・防具`, typeof Armor !== 'undefined' && Armor.statText ? pl(Armor.statText(d)) : '') }; }
        case 'tool': { const d = typeof TOOLS !== 'undefined' && TOOLS[k]; if (!d) return null; return { ic: typeof UI !== 'undefined' && UI.toolIcon ? UI.toolIcon(k, 30) : '', name: d.name, sub: '道具', rare: 1, tip: two('客棧用的道具', d.desc) }; }
        case 'curio': { const d = typeof CURIOS !== 'undefined' && CURIOS[k]; if (!d) return null; return { ic: Kid.icon(k, 30), name: d.name, sub: '古玩', rare: 1, tip: d.value ? `古玩，約值 ${U.n(d.value)} 文。` : '古玩。' }; }
        case 'p': { const d = typeof POTIONS !== 'undefined' && POTIONS[k]; if (!d) return null; return { ic: typeof UI !== 'undefined' && UI.potionIcon ? UI.potionIcon(k) : '', name: d.name, sub: '藥品', tip: d.desc || '' }; }
        case 'i': { const d = typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k]; if (!d) return null; return { ic: typeof iconImg === 'function' ? ingImg(k, 30) : '', name: d.name, sub: '食材', tip: `${d.rare ? '珍稀食材' : '食材'}${d.price ? `，市價約 ${U.n(d.price)} 文` : ''}。` }; }
        case 'fabao': { const d = typeof FABAO !== 'undefined' && FABAO[k]; if (!d) return null; return { ic: Win55.i38('f38:' + k) || `<span class="lt55-fic">${d.icon || '✦'}</span>`, name: d.name, sub: '法寶', rare: 1, tip: d.effect || d.desc || '' }; }
        case 'relic': { const d = typeof RELICS !== 'undefined' && RELICS[k]; if (!d) return null; return { ic: Win55.i38('r38:' + k) || `<span class="lt55-fic">${d.icon || '✦'}</span>`, name: d.name, sub: '後悔寶物', rare: 1, tip: d.desc || '' }; }
      }
    } catch (e) { Dbg.err(e); }
    return null;
  },
  TABLES: [['tool', 'TOOLS'], ['w', 'WEAPONS'], ['t', 'TRINKETS'], ['a', 'ARMORS'], ['curio', 'CURIOS'], ['p', 'POTIONS'], ['i', 'INGREDIENTS'], ['fabao', 'FABAO'], ['relic', 'RELICS']],
  byName(nm) {
    for (const [kind, tname] of Win55.TABLES) {
      let T; try { T = Function(`return typeof ${tname} !== 'undefined' ? ${tname} : null`)(); } catch (e) { T = null; }
      if (!T) continue;
      const k = Object.keys(T).find((x) => T[x] && T[x].name === nm);
      if (k) return Win55.entry(kind, k);
    }
    return null;
  },
  find(kind, nm) { return Win55.byName(nm); },
  i38(key, size = 30, cls = '') { try { return typeof I38 !== 'undefined' && I38.has(key) ? I38.img(key, size, cls) : ''; } catch (e) { Dbg.err(e, 'win55i38'); return ''; } },

  // ---------- 隊伍卡 ----------
  partyFix(html, r) {
    let out = html
      .replace(/<div class="sub">經驗 /g, '<div class="sub r55"><span class="l55">經驗</span>')
      .replace(/<div class="sub hp42-pm([^"]*)">(?:戰鬥體力|生命) /g, '<div class="sub hp42-pm$1 r55"><span class="l55">生命</span>')
      .replace(/<div class="sub ex-qi"( title="[^"]*")?>真氣 /g, (m, t) => `<div class="sub ex-qi r55"${t || ''}><span class="l55">真氣</span>`);
    // 技能：一排小圖示，名字放在滑鼠移上去（手機長按）的說明裡
    if (typeof SKI47 !== 'undefined' && typeof Skills !== 'undefined' && Skills.short && r && r.party) {
      let from = 0;
      for (const id of r.party) {
        const key = `<div class="sub">${Skills.short(id)}</div>`, i = out.indexOf(key, from);
        if (i < 0) continue;
        const row = `<div class="sk55">${Skills.list(id).map((s) => {
          const ok = Skills.ok(id, s), tip = SKI47.tip ? SKI47.tip(s, id, ok ? '' : '・還沒學會') : `${s.name}（${SKI47.label(s, id)}）${ok ? '' : '・還沒學會'}`;
          return SKI47.img(s, id, 18, ok ? '' : 'lock').replace(/ title="[^"]*"/, ` title="${U.esc(tip)}"`);
        }).join('')}</div>`;
        out = out.slice(0, i) + row + out.slice(i + key.length);
        from = i + row.length;
      }
    }
    // 卡片排法：頭像只占「名字、技能」兩列，三條數值用整張卡的寬度
    out = out.replace(/<div class="ex-pm([^"]*)">(\s*<img class="pt"[^>]*>\s*<div>)([\s\S]*?)(?=<div)/g,
      (m, c, head, top) => `<div class="ex-pm${c} c55">${head}<div class="hd55">${top.trim()}</div>`);
    return out;
  },
};

// ============================================================
//  生命（戰鬥用）的兩個小修正（遊戲規則，無頭模擬也要用，所以載入時就接上）
//  ・出門途中升級：生命上限當場跟著變大，多出來的那一截也補上
//    （以前要等下次出門才更新，面板寫 137，戰鬥裡還是 136）
//  ・沒有特定對象的消耗、分攤回復：照比例分完取整數，血量不會再出現 89.87 這種小數
// ============================================================
(function () {
  if (typeof HP42 === 'undefined' || typeof State === 'undefined') return;
  const live = (r) => r && !r.over && r.hp && r.hpMax;
  // —— 升級時提高上限 ——
  const gx0 = Layers.below('State.gainExp', 'v55win', State);
  Layers.add('State.gainExp', 'v55win', function (id) {
    const ups = gx0.apply(this, arguments);
    try {
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (ups && ups.length && live(r) && r.party.includes(id) && typeof HP48 !== 'undefined') {
        const cap = HP48.max(id), d = cap - (r.hpMax[id] || 0);
        if (d > 0) {
          r.hpMax[id] = cap;
          if (!HP42.down(r, id)) r.hp[id] = Math.min(cap, (r.hp[id] || 0) + d);
          if (r.hp0 && r.hp0[id] != null) r.hp0[id] += d;   // 回客棧時算傷勢用的起點也一起墊高，不算成養好的傷
        }
      }
    } catch (e) { Dbg.err(e); }
    return ups;
  }, State);
  // —— 血量取整數 ——
  const hurt0 = Layers.below('HP42.hurt', 'v55win', HP42);
  Layers.add('HP42.hurt', 'v55win', function (r, id, n) { return hurt0.call(this, r, id, Math.round(n)); }, HP42);
  const hs0 = Layers.below('HP42.hurtSplit', 'v55win', HP42);
  Layers.add('HP42.hurtSplit', 'v55win', function (r, n) {
    const a = HP42.alive(r), hp = a.map((id) => Math.max(0, r.hp[id] || 0)), tot = hp.reduce((x, y) => x + y, 0), want = Math.round(n);
    if (!a.length || !(want > 0)) return;
    if (want >= tot) return hs0.call(this, r, want);
    // 照比例分，先取整數，剩下的零頭給小數部分最大的人
    const raw = hp.map((v) => want * v / tot), cut = raw.map(Math.floor);
    let left = want - cut.reduce((x, y) => x + y, 0);
    raw.map((v, i) => [v - cut[i], i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => { if (left > 0) { cut[i]++; left--; } });
    a.forEach((id, i) => { r.hp[id] = Math.round(r.hp[id]) - cut[i]; if (r.hp[id] <= 0) HP42.knock(r, id, true); });
  }, HP42);
  const hl0 = Layers.below('HP42.healSplit', 'v55win', HP42);
  Layers.add('HP42.healSplit', 'v55win', function (r, n) {
    const a = HP42.alive(r), before = a.map((id) => r.hp[id]);
    hl0.call(this, r, n);
    let out = 0;
    a.forEach((id, i) => { r.hp[id] = Math.min(r.hpMax[id], Math.round(r.hp[id])); out += r.hp[id] - before[i]; });
    Fall42.healed(r, out);   // v247：取完整數才知道真的補了多少
    return Math.max(0, out);
  }, HP42);
  const ho0 = Layers.below('HP42.healOne', 'v55win', HP42);
  Layers.add('HP42.healOne', 'v55win', function (r, id, n) { return ho0.call(this, r, id, Math.round(n)); }, HP42);
})();

// ============================================================
//  掛上去（等其他檔案都包好再包最外層）
// ============================================================
if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(() => {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // —— 打倒頭目 ——
  const w0 = Layers.below('Explore.win', 'v55win', E);
  Layers.add('Explore.win', 'v55win', function () {
    const r = E.run, b = r && r.battle;
    if (!b || (!b.boss && !b.after) || r.arena || E.headless || typeof document === 'undefined') return w0.apply(this, arguments);
    // 對手的卡先改成倒下的樣子。b.after＝打贏直接接對話的精英戰（救姜鐵兒、玄塵、墨羽，劍冢），對話期間面板不會重畫，不改就停在「自動戰鬥中」
    b.hp = 0; b.charging = false; b.stun = false;
    const q = b.boss ? 1 : 0; Fall42.hold += q;   // v249：重畫的時候會順便檢查成就。首領正在倒下，先收著，跟其他通知一起等戰利品頁看完再跳
    try { E.render(); Win55.koCard(b); } catch (e) { Dbg.err(e); } finally { Fall42.hold -= q; }
    if (!b.boss) return w0.apply(this, arguments);
    const W = Win55.cur = {
      r, b, first: !G.dungeon.bosses[b.id], gain0: Win55.clone(r.gain), exp0: Object.assign({}, r.exp), ups0: Win55.clone(r.ups),
      rep0: G.rep, pot0: Object.assign({}, G.potions || {}), soul: 0, relics: [], regrets: [], lootLines: [], said: false,
    };
    Win55.hold(W);
    Win55.inWin = true;
    let out;
    try { out = w0.apply(this, arguments); } finally { Win55.inWin = false; }
    // 萬一沒有走到對話（不該發生）：照樣停一下再跳戰利品頁
    if (!W.said) { W.said = true; Win55.block(Win55.wait(), () => Win55.page(W, () => { Win55.cur = null; })); }
    return out;
  }, E);
  // 劇情對話之後接戰利品頁
  const say0 = Layers.below('Explore.say', 'v55win', E);
  Layers.add('Explore.say', 'v55win', function (lines, done) {
    const W = Win55.cur;
    if (Win55.inWin && W && !W.said) {
      W.said = true;
      const self = this;
      // 拿到什麼都列在戰利品頁，對話只留劇情；收起來的那幾行，頁面上沒列到的名字再補上去
      const keep = [];
      for (const l of lines || []) {
        const t = Array.isArray(l) ? l[l.length - 1] : l;
        if (typeof t === 'string' && Win55.isLootLine(t)) W.lootLines.push(t); else keep.push(l);
      }
      const after = () => Win55.page(W, () => { Win55.cur = null; if (done) done(); });
      Win55.block(Win55.wait(), () => (keep.length || (Saga52.pend && Saga52.pend.w === W) ? say0.call(self, keep, after) : after()));   // v245：只有接在後面的那一場（隱藏祕境的首領）也要演
      return;
    }
    return say0.apply(this, arguments);
  }, E);
  // 法寶：記下來列在戰利品頁
  if (typeof Fanfare !== 'undefined' && Fanfare.show) {
    const fs0 = Layers.below('Fanfare.show', 'v55win', Fanfare);
    // 打倒頭目時拿到的法寶、兵器都列在戰利品頁，不另外跳大框
    Layers.add('Fanfare.show', 'v55win', function (o) {
      if (Win55.cur && o && o.kind === 'relic') { Win55.cur.relics.push(o); return; }
      if (Win55.cur && Win55.inWin && o && o.kind === 'gear') return;
      return fs0.apply(this, arguments);
    }, Fanfare);
  }
  // 後悔寶物
  if (typeof Regret !== 'undefined' && Regret.give) {
    const rg0 = Layers.below('Regret.give', 'v55win', Regret);
    Layers.add('Regret.give', 'v55win', function (id, n) { if (Win55.inWin && Win55.cur) Win55.cur.regrets.push([id, n || 1]); return rg0.apply(this, arguments); }, Regret);
  }
  // 魄掉了多少
  if (typeof Soul !== 'undefined' && Soul.drop) {
    const sd0 = Layers.below('Soul.drop', 'v55win', Soul);
    Layers.add('Soul.drop', 'v55win', function () { const n = sd0.apply(this, arguments); if (Win55.inWin && Win55.cur && n > 0) Win55.cur.soul += n; return n; }, Soul);
  }

  // —— 探索事件的頭像 ——
  const ev0 = Layers.below('Explore.event', 'v55win', E);
  Layers.add('Explore.event', 'v55win', function (def) { Win55.evBoss = def && def.boss ? def.boss : null; try { return ev0.apply(this, arguments); } finally { Win55.evBoss = null; } }, E);
  const se0 = Layers.below('Explore.showEvent', 'v55win', E);
  Layers.add('Explore.showEvent', 'v55win', function (ev, done) {
    Win55.ev = { boss: Win55.evBoss || null };
    return se0.call(this, ev, function () { Win55.ev = null; return done.apply(this, arguments); });
  }, E);
  if (typeof UI !== 'undefined' && UI.modal) {
    const m0 = Layers.below('UI.modal', 'v55win', UI);
    Layers.add('UI.modal', 'v55win', function (html) {
      if (Win55.ev && typeof html === 'string' && html.startsWith('<div class="ev-wrap">')) {
        try {
          const pic = Win55.evPic(html);
          html = html.replace(/^<div class="ev-wrap">(<img class="ev-pt"[^>]*>)?/, `<div class="ev-wrap">${pic}`);
          arguments[0] = html;
        } catch (e) { Dbg.err(e); }
      }
      return m0.apply(this, arguments);
    }, UI);
  }

  // —— 隊伍卡 ——
  const ph0 = Layers.below('Explore.partyHTML', 'v55win', E);
  if (ph0) Layers.add('Explore.partyHTML', 'v55win', function (r) { const h = ph0.apply(this, arguments); try { return Win55.partyFix(h, r); } catch (e) { return h; } }, E);
}, 120));

// ============================================================
//  手機：遊戲畫面下面的訊息點開、收起時，整頁高度不變
//   收起時訊息排在畫面下面、佔一塊高度；點開時改成疊在畫面上，那一塊就空出來了，
//   所以點開時在畫面框的底下補回同樣的高度
// ============================================================
if (typeof window !== 'undefined') Boot.onLoad(() => {
  const f = document.getElementById('feed');
  if (!f || typeof MutationObserver === 'undefined') return;
  let h = 0;
  const inWrap = () => f.parentNode && f.parentNode.id === 'stage-wrap';
  const measure = () => {
    if (f.classList.contains('open') || !inWrap()) return;
    const cs = getComputedStyle(f);
    if (cs.position === 'absolute' || cs.display === 'none') { h = 0; return; }
    h = f.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
  };
  const apply = () => {
    const w = document.getElementById('stage-wrap');
    if (!w) return;
    if (f.classList.contains('open') && inWrap() && h > 0) {
      w.style.paddingBottom = '';
      const pb = parseFloat(getComputedStyle(w).paddingBottom) || 0;
      w.style.paddingBottom = (pb + h) + 'px';
    } else { w.style.paddingBottom = ''; measure(); }
  };
  new MutationObserver(apply).observe(f, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(measure).observe(f, { childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', () => { if (!f.classList.contains('open')) measure(); });
  measure();
});

;
// ===== [v55boss.js] 頭目帶小兵、戰鬥中召喚小兵 =====
// ============================================================
//  v55 頭目的小怪與召喚
//  ・每隻頭目開場都帶著兩隻跟牠有關的小怪
//  ・開場的小怪全倒之後，頭目輪到自己時有機會召喚新的小怪：血越少越常叫，但不會每次都叫
//  ・召喚不算一回合：先叫出小怪，頭目照樣出招；新叫出來的小怪這回合不動
//  ・召喚出來的小怪只掉魄，其他東西都不掉
//  ・v122（2026-12-16）：小兵各帶一種小能力（BOSS55.AB：幫頭目補血、助威、讓人中毒），用在 Explore.addAttack、enemyHit
// ============================================================
const BOSS55 = {
  // start：開場帶的兩隻｜call：召喚時從這裡挑｜sk：召喚的招式名
  T: {
    // —— 第一輪 ——
    lavagolem: { start: ['lavalizard', 'emberling'], call: ['emberling', 'lavalizard'], sk: '岩漿化生' },
    zombieking: { start: ['zgeneral', 'boneknight'], call: ['zombie', 'boneknight'], sk: '召舊部' },
    blackfox: { start: ['foxguard', 'foxfire'], call: ['foxfire', 'phantom'], sk: '狐火喚靈' },
    swordsoul: { start: ['swordslave', 'swordghost'], call: ['swordghost', 'swordwisp'], sk: '劍冢迴響' },
    skywolf: { start: ['starfox', 'meteorgolem'], call: ['starfox', 'starmoth'], sk: '星嚎喚群' },
    xiadragon: { start: ['xiacarp', 'xiacrane'], call: ['xiacarp', 'xiawisp'], sk: '霞浪捲鱗' },
    // —— 第二輪 ——
    colossus: { start: ['puppet', 'gearspider'], call: ['puppet', 'mechbird'], sk: '機匣吐偶' },
    halberdsoul: { start: ['warhorse', 'banneret'], call: ['oldsoldier', 'banneret'], sk: '揮旗聚兵' },
    yandemon: { start: ['swordwisp', 'shadowblade'], call: ['shadowblade', 'swordwisp'], sk: '心魔分影' },
    guiao: { start: ['deepeel', 'lanternfish'], call: ['jiaoghost', 'swirljelly'], sk: '海眼漩渦' },
    qianhui: { start: ['regretwisp', 'maskshade'], call: ['regretwisp', 'echopuppet'], sk: '悔念成形' },
    // —— 第三輪 ——
    emberwyrm: { start: ['lavalizard', 'crystalgolem'], call: ['emberling', 'lavalizard'], sk: '熔爐孵火' },
    ferrylord: { start: ['wraith', 'ghostfire'], call: ['wraith', 'ghoul'], sk: '渡魂上岸' },
    frostfox: { start: ['phantom', 'foxguard'], call: ['phantom', 'mist'], sk: '冰樹叢生' },   // v119：玄霜木后
    tianshu: { start: ['mechbird', 'gearspider'], call: ['gearspider', 'puppet'], sk: '萬機開匣' },
    skyblade: { start: ['swordcrow', 'swordslave'], call: ['swordghost', 'swordwisp'], sk: '劍林豎起' },
    meteorhound: { start: ['meteorgolem', 'starmoth'], call: ['meteorgolem', 'starfox'], sk: '流星化獸' },
    wargeneral: { start: ['wardrum', 'oldsoldier'], call: ['oldsoldier', 'banneret'], sk: '擂鼓點兵' },
    luanbird: { start: ['xiacrane', 'xiawisp'], call: ['xiacrane', 'thunderroc'], sk: '百鳥來朝' },
    deepwhale: { start: ['lanternfish', 'deepeel'], call: ['lanternfish', 'swirljelly'], sk: '鯨歌引魚' },
    wuxiang: { start: ['mirrorimp', 'echopuppet'], call: ['mirrorimp', 'maskshade'], sk: '鏡中走出' },
    bellsoul: { start: ['chimepuppet', 'skyguard'], call: ['chimepuppet', 'thunderroc'], sk: '鼓聲喚守' },
    // —— 沙漏之外 ——
    shazuo: { start: ['crystalgolem', 'scorpion'], call: ['scorpion', 'crystalgolem'], sk: '流砂聚形' },
    shaci: { start: ['mirrorimp', 'shadowblade'], call: ['shadowblade', 'maskshade'], sk: '凝砂成兵' },
    shalai: { start: ['foxguard', 'phantom'], call: ['phantom', 'foxfire'], sk: '砂中來客' },
    sisui: { start: ['regretwisp', 'clockturtle'], call: ['clockturtle', 'regretwisp'], sk: '光陰回流' },
    shisuilong: { start: ['regretwisp', 'clockturtle'], call: ['regretwisp', 'echopuppet'], sk: '吐出舊日' },
  },
  GAP: 2,          // 小怪比頭目低幾級（2026-12-23：頭目的等級改成跟建議等級一樣，6 → 2）
  P0: 0.08, P1: 0.34, PMAX: 0.38,   // 召喚機會：滿血 P0，每少一成血多 P1 的一成，最多 PMAX
  LOW: 0.25,       // 頭目血少於這個比例時，一次叫兩隻
  MAX: 4,          // 一場最多叫幾次
  curL: null,
  key(b) { const d = b && (b.d || ENEMIES[b.id]); return d && d.echo ? d.echo : b && b.id; },
  of(b) { return BOSS55.T[BOSS55.key(b)] || null; },
  lv(L) { return Math.max(1, Math.round((L || 1) - BOSS55.GAP)); },
  ok(id) { return typeof ENEMIES !== 'undefined' && ENEMIES[id] && !ENEMIES[id].boss; },
  chance(b) {
    const lost = 1 - Math.max(0, Math.min(1, b.hp / b.hpMax));
    return Math.min(BOSS55.PMAX, BOSS55.P0 + BOSS55.P1 * lost);
  },
  // 這回合要不要叫
  want(b, r) {
    if (!b || !b.boss || !r || r.arena || (b.d && b.d.arena) || r.over) return false;
    const T = BOSS55.of(b);
    if (!T || !b.s55 || b.stun || b.hp <= 0 || (b.n55 || 0) >= BOSS55.MAX) return false;
    if (Explore.liveAdds(b).length) return false;   // 開場的（或上一批叫出來的）還有活著的就不叫
    return Math.random() < BOSS55.chance(b);
  },
  summon(b, r) {
    const T = BOSS55.of(b); if (!T) return;
    const pool = T.call.filter(BOSS55.ok); if (!pool.length) return;
    const n = b.hp / b.hpMax < BOSS55.LOW ? 2 : 1;
    const L = BOSS55.lv(b.L), made = [];
    for (let i = 0; i < n; i++) {
      const a = Explore.mkFoe({ id: U.pick(pool), L }, EX_MINION, i);
      a.sum55 = true; a.born55 = b.round; a.hit = 0.45;
      b.adds.push(a); made.push(a);
    }
    // 同名的加上甲、乙（只看這一批）
    const cnt = {}; for (const a of made) cnt[a.d.name] = (cnt[a.d.name] || 0) + 1;
    const k = {}; for (const a of made) if (cnt[a.d.name] > 1) { k[a.d.name] = (k[a.d.name] || 0) + 1; a.name = a.d.name + '・' + '甲乙丙丁'[k[a.d.name] - 1]; }
    b.n55 = (b.n55 || 0) + 1;
    Explore.mon(b.id, 'summon');
    // 2026-12-19：播 art-07 v148pxfx 這一招的專屬召喚特效（ULT_BY_NAME 有召喚的招式名才播；只畫在頭目和小兵那一側，不打隊伍）
    if (typeof PXFX148 !== 'undefined' && PXFX148.fireSkill) PXFX148.fireSkill(b, { name: T.sk });
    if (Explore.emit) Explore.emit('bossIn', { summon: true });
    Explore.log(`${b.name}使出「${T.sk}」，叫出了${made.map(a => a.name).join('、')}！`, 'boss');
    if (typeof Bestiary !== 'undefined' && Bestiary.seen) for (const a of made) Bestiary.seen(a.id);
  },
  // v122（2026-12-16 使用者決定）：小兵是頭目的幫手，同一隻頭目的小兵帶同一種小能力
  //   heal：有時不出手，改幫頭目補一點生命（%s 是頭目的名字）
  //   cheer：有時不出手，改替頭目助威，頭目下一次出手重一點
  //   poison：打中人有時讓對方中毒（用夜探原本的中毒 BREW_STATUS.poison：解毒散解得掉、玄骨甲這類防具不會中）；[類型, 中毒的說法]
  //   （ENEMY_STATUS 裡有的種類，原本打中人就有機會讓人中毒、虛弱、封氣，這個照舊）
  AB: {
    lavagolem: ['heal', '把身上的岩漿潑到%s身上'],
    zombieking: ['poison', '中了屍毒！'],
    blackfox: ['heal', '把狐火送回%s身上'],
    swordsoul: ['cheer', '發出一聲劍鳴，替%s助威'],
    skywolf: ['cheer', '對著天空長嚎，替%s助威'],
    xiadragon: ['heal', '朝%s噴出一口霞霧'],
    colossus: ['heal', '爬到%s身上敲敲打打，補好了一處裂縫'],
    halberdsoul: ['cheer', '高聲吶喊，替%s助威'],
    yandemon: ['poison', '被魔氣侵入，中了毒！'],
    guiao: ['poison', '中了海毒！'],
    qianhui: ['heal', '把一縷悔念送回%s身上'],
    emberwyrm: ['poison', '吸進了火毒！'],
    ferrylord: ['poison', '中了陰毒！'],
    frostfox: ['poison', '中了寒毒！'],
    tianshu: ['heal', '鑽進%s的機匣，換上新的零件'],
    skyblade: ['cheer', '劍身嗡嗡作響，替%s助威'],
    meteorhound: ['cheer', '身上的星火亮了起來，替%s助威'],
    wargeneral: ['cheer', '擂響戰鼓，替%s助威'],
    luanbird: ['heal', '銜來一口霞露餵給%s'],
    deepwhale: ['heal', '貼著%s唱起低低的歌，替牠療傷'],
    wuxiang: ['cheer', '照出好幾個%s的影子，替牠壯聲勢'],
    bellsoul: ['cheer', '敲響一聲鐘，替%s助威'],
    shazuo: ['poison', '中了砂毒！'],
    shaci: ['cheer', '把砂凝成刀劍舉起來，替%s助威'],
    shalai: ['cheer', '揚起一陣砂，替%s助威'],
    sisui: ['heal', '把一段光陰倒轉回%s身上'],
    shisuilong: ['cheer', '在長廊裡來回打轉，替%s助威'],
  },
  AB_P: 0.3,      // heal、cheer：輪到小兵時改用能力的機會
  HEAL: 0.02,     // 補頭目最大生命的這麼多
  CHEER: 1.12,    // 頭目下一次出手的攻擊倍率（兩隻一起助威也不疊）
  POISON_P: 0.35, // 打中人時讓對方中毒的機會
  MAXUSE: 3,      // v122（使用者決定）：每隻小兵一場最多用幾次能力（補血、助威、讓人中毒都算；新叫出來的小兵重新算）。猛攻時隊伍不打小兵，沒有上限的話能力會用一整場
  ab(b) {
    const r = Explore.run;
    if (!b || !b.boss || !r || r.arena || (b.d && b.d.arena)) return null;
    return BOSS55.AB[BOSS55.key(b)] || null;
  },
  // 小兵輪到自己：回傳 true 就是這次用能力、不攻擊
  act(a, b) {
    const A = BOSS55.ab(b); if (!A || !a || !(b.hp > 0) || (a.ab55 || 0) >= BOSS55.MAXUSE) return false;
    if (A[0] === 'heal' && b.hp < b.hpMax && Math.random() < BOSS55.AB_P) {
      const n = Math.min(b.hpMax - b.hp, Math.max(1, Math.round(b.hpMax * BOSS55.HEAL)));
      b.hp += n; Explore.floatEnemy('+' + n, '#60ff80'); a.ab55 = (a.ab55 || 0) + 1;
      Explore.log(`${a.name}${A[1].replace('%s', b.name)}，${b.name}生命 +${n}。`, 'boss');
      return true;
    }
    if (A[0] === 'cheer' && !b.cheer55 && Math.random() < BOSS55.AB_P) {
      b.cheer55 = BOSS55.CHEER; Explore.floatEnemy('助威', '#ffb040'); a.ab55 = (a.ab55 || 0) + 1;
      Explore.log(`${a.name}${A[1].replace('%s', b.name)}，${b.name}下一次出手會更重！`, 'boss');
      return true;
    }
    return false;
  },
  // 小兵打中人以後
  hit(a, b, id) {
    const A = BOSS55.ab(b), r = Explore.run, st = typeof BREW_STATUS !== 'undefined' && BREW_STATUS.poison;
    if (!A || A[0] !== 'poison' || !a || !id || !r || !st || (r.brew && r.brew.immune) || (r.down && r.down[id]) || (a.ab55 || 0) >= BOSS55.MAXUSE) return;
    if (typeof SK68 !== 'undefined' && SK68.zenOn && SK68.zenOn(b)) return;   // 跟 Brew.inflict 一樣：靜心的時候不會中
    if (Math.random() >= BOSS55.POISON_P) return;
    b.mst = b.mst || {};
    const m = b.mst[id] = b.mst[id] || {}, fresh = !(m.poison > 0);
    m.poison = st.turns; a.ab55 = (a.ab55 || 0) + 1;
    if (fresh) Explore.log(`${State.name(id)}${A[1]}`, 'hurt');
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  if (typeof MONSTER_TALK_P !== 'undefined') MONSTER_TALK_P.summon = [1, 0];

  // 開場的兩隻小怪
  const mf0 = Layers.below('Explore.minionsFor', 'v55boss', E);
  Layers.add('Explore.minionsFor', 'v55boss', function (id) {
    const b0 = { id, d: ENEMIES[id] }, T = BOSS55.of(b0);
    if (!T) return mf0.apply(this, arguments);
    const L = BOSS55.lv(BOSS55.curL || (ENEMIES[id] && ENEMIES[id].L));
    return T.start.filter(BOSS55.ok).slice(0, 2).map((m) => ({ id: m, L }));
  }, E);
  const sb0 = Layers.below('Explore.startBattle', 'v55boss', E);
  Layers.add('Explore.startBattle', 'v55boss', function (spec, opts) {
    const s = typeof spec === 'string' ? { id: spec } : Array.isArray(spec) ? { id: spec[0], L: spec[1] } : spec || {};
    BOSS55.curL = s.L || (ENEMIES[s.id] && ENEMIES[s.id].L) || null;
    let out;
    try { out = sb0.apply(this, arguments); } finally { BOSS55.curL = null; }
    const b = E.run && E.run.battle;
    if (b && b.boss && b.adds && b.adds.length && BOSS55.of(b)) b.s55 = true;   // 開場有帶小怪，之後才會召喚
    return out;
  }, E);

  // 頭目輪到自己：先看要不要召喚，再照常出招（召喚不算一回合）
  const em0 = Layers.below('Explore.enemyMain', 'v55boss', E);
  Layers.add('Explore.enemyMain', 'v55boss', function () {
    const r = E.run, b = r && r.battle;
    try { if (!(b && b.twin124) && BOSS55.want(b, r)) BOSS55.summon(b, r); } catch (e) { Dbg.err(e); }   // v124：多出手的那一次（蝕歲龍、司歲）不召喚
    const out = em0.apply(this, arguments);
    if (b && b.cheerHit55) { b.cheer55 = 0; b.cheerHit55 = false; }   // v122：助威只算一次出手（連擊的兩下都算這一次）
    return out;
  }, E);

  // 召喚出來的小怪：只掉魄
  const ad0 = Layers.below('Explore.addDown', 'v55boss', E);
  Layers.add('Explore.addDown', 'v55boss', function (a) {
    if (!a || !a.sum55) return ad0.apply(this, arguments);
    const keep = { gItem: E.gItem, gMoney: E.gMoney, gStone: E.gStone, log: E.log };
    const bk = typeof Bestiary !== 'undefined' ? Bestiary.kill : null;
    E.gItem = E.gMoney = E.gStone = function () { };
    E.log = function (t, c) {
      if (c === 'loot') { const m = String(t).match(/魄 \+\d+/); if (!m) return; t = `戰利品：${m[0]}`; }
      return keep.log.apply(E, [t, c].concat([].slice.call(arguments, 2)));
    };
    if (bk) Bestiary.kill = function (x) { return bk.call(this, x, []); };
    try { return ad0.apply(this, arguments); }
    finally { E.gItem = keep.gItem; E.gMoney = keep.gMoney; E.gStone = keep.gStone; E.log = keep.log; if (bk) Bestiary.kill = bk; }
  }, E);

  // 招式表：頭目多一招「召喚」（圖鑑、戰鬥畫面看得到；蓄力不會輪到它）
  if (typeof MSK42 !== 'undefined') {
    const of0 = Layers.below('MSK42.of', 'v55boss', MSK42);
    Layers.add('MSK42.of', 'v55boss', function (x) {
      const L = of0.apply(this, arguments);
      if (!L || !x || !x.id) return L;
      const d = ENEMIES[x.id], T = d && d.boss ? BOSS55.T[d.echo || x.id] : null;
      return T ? L.concat([{ name: T.sk, aoe: false, call: true }]) : L;
    }, MSK42);
    MSK42.plan = function (b) {
      if (b.sk42plan) return b.sk42plan;
      const L = (MSK42.of(b) || []).filter((s) => !s.call); if (!L.length) return null;
      if (b.sk42n == null) b.sk42n = Math.floor(Math.random() * L.length);
      b.sk42plan = L[b.sk42n % L.length]; b.sk42n++;
      return b.sk42plan;
    };
    const kind = (s) => (s.call ? '召喚' : s.aoe ? '群體' : '單體');
    MSK42.row = function (id) {
      const L = MSK42.of({ id }); if (!L || !L.length) return '';
      const ic = (s) => (typeof MSKI49 !== 'undefined' ? MSKI49.img(s, id, 22) : '');
      return `<div class="bx-row mski49-row"><b>招式</b><span class="mski49-list">${L.map((s) => `<span class="mski49-it">${ic(s)}${s.name}<small>（${kind(s)}）</small></span>`).join('')}</span></div>`;
    };
  }
  if (typeof MSKI49 !== 'undefined') {
    MSKI49.label = function (s) { return `${s.name}（${s.call ? '召喚' : s.aoe ? '群體' : '單體'}）`; };
    for (const k in BOSS55.T) if (!MSKI49.GLYPH[BOSS55.T[k].sk]) MSKI49.GLYPH[BOSS55.T[k].sk] = ['m_horde'];
  }
})();

;
// ===== [v55talk.js] 每隻頭目各自的戰鬥台詞（v96 改成合乎頭目身分的口吻，使用者同意頭目說話可以不白話 =====
// ============================================================
//  v55 頭目的戰鬥台詞：每隻各寫一套，不再跟同外形的妖物共用
//  開場 start｜生命剩一半 hurt｜跨過四成、戰場變激烈 rage｜剩四分之一 low｜蓄力 charge
//  被定住 stun｜閃開 evade｜召喚小怪 summon｜倒下 die｜隊伍撤退 flee
//  v96：台詞改成合乎各頭目身分地位的口吻（使用者同意頭目說話可以不白話，用「吾、本座、本王、汝」這類稱呼）；
//    內容照各頭目在劇情裡的來歷，不另外編新設定；不說話的妖獸維持只寫動作，多一句顯出氣勢的描寫
//  v160：vs: { 夥伴: { 情境: [...] } }＝那位夥伴在隊伍裡時改說這一套（玄尾妖狐對胡九娘）；開場和倒下那句一定會說
// ============================================================
const TALK55 = {
  // 熔岩石魔：熔岩深淵之主，靠著地火那根鎮脈釘吸了很多年的地脈之力，說話慢、重
  lavagolem: {
    start: ['何人擾吾沉眠？', '熔岩深淵，乃吾寢宮。', '地火千年不熄，吾亦然。'],
    hurt: ['螻蟻之輩，竟能傷吾。', '黑曜之甲……裂了。'],
    rage: ['地火……盡聽吾號令！', '擾吾沉眠者，化為焦土！'],
    low: ['岩漿……冷了。', '吾只求一眠……'],
    charge: ['轟隆隆隆——！', '深淵之火，盡歸於吾！'],
    stun: ['吾身竟動彈不得。'], evade: ['……太慢。'],
    summon: ['岩漿之子，起！', '深淵眷屬，應吾之召。'],
    die: ['……冷了。'], flee: ['退下。莫再擾吾。'],
  },
  // 殭屍王：前朝鎮北將軍，三百年沒卸甲，寫好的家書一直沒有寄出去
  zombieking: {
    start: ['何人……擾本將軍長眠？', '北疆戰鼓又響了麼？傳本將軍將令！', '鎮北將軍在此，宵小退散！'],
    hurt: ['好！再來！', '這點傷比不得北疆的刀口。'],
    rage: ['三百年了，本將軍甲未卸、刀未收！', '北疆的雪，本將軍至今記得。此戰，不退！'],
    low: ['本將軍還不能倒……', '家書還沒寄出去……'],
    charge: ['全軍——衝鋒！', '擂鼓！隨本將軍殺過去！'],
    stun: ['這身老骨頭，不聽將令了。'], evade: ['哼，刀太慢。'],
    summon: ['舊部何在？隨本將軍出戰！', '弟兄們，起來——仗還沒打完！'],
    die: ['這身甲總算可以卸了。'], flee: ['臨陣脫逃……按軍法當斬。'],
  },
  // 玄尾妖狐：修行五百年的黑狐，胡九娘的哥哥，嫌修行太慢吃活物補道行，被封在青丘祭壇下二十年
  blackfox: {
    start: ['二十年了……又是人類。', '汝等身上有那隻白狐的味道。', '封了本座二十年，這筆帳總要有人來還。'],
    hurt: ['倒有幾分本事。', '人類的手還是一樣狠。'],
    rage: ['五百年道行，豈是一道封印關得住的！', '好——就讓汝等看看，青丘玄尾怎麼報仇。'],
    low: ['本座不甘心！', '又要被關回去了麼……'],
    charge: ['看清楚——這才是五百年妖狐的本事！', '狐火——把他們燒成灰！'],
    stun: ['可惡……尾巴動不了。'], evade: ['打不著呢。', '本座在這裡。'],
    summon: ['孩子們，來陪客人玩玩。', '狐火，替本座把人圍起來。'],
    die: ['……青丘的月亮，還是那麼亮啊。'], flee: ['逃吧，逃得越遠越好。'],
    // v160（作者 2026-12-20）：胡九娘在隊伍裡時說的話（同一窩出生的兄妹；二十年前封印牠的時候，九娘也在）
    vs: { jiu: {
      start: ['妹妹，汝身上全是人類的煙火味。', '二十年前替那幾個人類引路的，就是汝。', '同一窩出生，汝倒學會替人類看門了。'],
      hurt: ['這一下……是汝打的？', '汝還真捨得下手。'],
      rage: ['汝選了人類，本座選了青丘。今天就看誰選得對！', '當年封住本座的，也有汝一份！'],
      low: ['連汝也要把本座關回去麼……', '同一窩出生的，怎麼會走到這一步……'],
      charge: ['汝的狐火是本座教的，忘了麼！'],
      summon: ['孩子們，看清楚，那是汝等的姑姑。……一起上。'],
      die: ['（牠用狐族的話叫了她的小名，她有五百年沒聽過了）'],
    } },
  },
  // 無名劍魄：孤峰劍冢所有劍意的集合，沒有名字，話很少
  swordsoul: {
    start: ['持劍者，報上名來。', '此冢只葬劍，不葬人。拔劍。', '三百年了。取劍之人，是汝麼？'],
    hurt: ['好劍。', '這一劍有人教過汝。'],
    rage: ['冢中千劍，皆在看著。', '既如此，劍意盡出！'],
    low: ['原來吾也會敗。', '劍還不想停。', '守門的那人，也該歇一歇了。'],
    charge: ['看劍！', '此劍，乃劍冢第一位主人所留。'],
    stun: ['劍意斷了一瞬。'], evade: ['劍路太直。'],
    summon: ['冢中劍客，再出一次劍吧。', '尚有劍，未曾出鞘。'],
    die: ['替吾將劍帶出去吧。'], flee: ['劍心不定，回去再練。'],
    // v161（作者 2026-12-20）：蘇嵐在隊伍裡時（劍修的劍路，讓它想起守門的那人）
    vs: { qing: {
      start: ['汝的劍，跟守門的那小子一樣乾淨。拔劍吧。', '又是一個劍修。三百年前上山的那個，也是這樣看著吾。'],
      hurt: ['這一劍收得這麼穩，有人好好教過汝。'],
      low: ['守門的那人，也該歇一歇了。', '汝這一劍比他當年還要猶豫。倒也夠了。'],
      die: ['替吾將劍帶出去吧。守門的那人，就不必再守了。'],
    } },
  },
  // 天狼星獸：天狼星墜地化成的巨狼，守著瑤光星石，一直想回天上
  skywolf: {
    enc: ['（巨狼朝夜空長嚎，摘星台上的星星一顆接一顆亮了起來）'],
    start: ['凡人。此地離天最近，不是汝等該來的地方。', '吾乃天狼，星位就在天上。退下。', '這顆星石的光，是吾回天上的路。誰也別想拿走。'],
    hurt: ['有點意思。', '（牠甩掉身上的星屑，低吼了一聲）'],
    rage: ['天上回不去，地上也容不下吾麼！', '（摘星台的星光一下子全聚到牠身上）'],
    low: ['天……太遠了。', '（牠回頭望了一眼夜空）', '斗柄那顆星，還在等它的石頭……'],
    charge: ['（牠伏低身子，兩隻前爪透出星光）', '天狼——星落！'],
    stun: ['吾的腳動不了。'], evade: ['（牠一閃身，只留下一道星光）'],
    summon: ['（牠長嚎一聲，幾點星光落地，化成了小獸）', '星眷們，下來。'],
    die: ['終於能回天上了。'], flee: ['（牠望著你們離開，又仰頭去看夜空）'],
    // v164（作者 2026-12-20）：白墨在隊伍裡時（讀過舊書的人，知道摘星台是給誰走的）
    vs: { mo: {
      start: ['讀過書的凡人？那汝該知道，這座台子不是給人走的。', '汝的書上寫的星宮，就在吾的頭頂上。退下。'],
      low: ['汝讀過書，那就把星石交給該拿的人吧。', '天……太遠了。'],
    } },
  },
  // 流霞蛟王：盤踞雲頂瑤池的蛟，能呼風喚潮，把整座仙島當成自己的領地
  xiadragon: {
    enc: ['何人擾本王瑤池清夢？'],
    start: ['潮起——', '這座仙島是本王的領地。', '霞潮聽令。凡人，退下。'],
    hurt: ['有點本事。', '竟敢傷本王的鱗？'],
    rage: ['整座仙島的潮水，聽本王號令！', '以為瑤池只有這麼深麼？'],
    low: ['潮……退了。', '本王守這座島，守了多少年了……'],
    charge: ['海嘯，起！', '霞潮，翻天！'],
    stun: ['潮水停了？'], evade: ['水裡的東西抓得住麼？'],
    summon: ['瑤池水族，給本王上。', '浪裡的孩兒們，出來。'],
    die: ['本王……好久沒輸過了。'], flee: ['滾回岸上去吧。'],
  },
  // 偃甲巨像：偃師工坊的守衛，說話像機關報數
  colossus: {
    start: ['偃師工坊守衛，第零號。啟動。', '工坊重地。擅入者，誅。'],
    hurt: ['銅甲受損。啟動修復。', '銅甲第三層，破損。'],
    rage: ['損壞超過六成。解開全部機關。', '主人有令：工坊在，吾在。'],
    low: ['主人之令，無法完成……', '修復……來不及……'],
    charge: ['靈力充填，十成。', '全臂機關，展開。'],
    stun: ['關節卡死。無法動作。'], evade: ['預判完成。迴避。'],
    summon: ['機匣開啟。偃偶出列。', '工坊守衛，全員啟動。'],
    die: ['主人，您回來了麼？'], flee: ['入侵者退出。恢復待機。'],
  },
  // 畫戟戰魂：虎牢古關白門樓上的戰魂，手持月牙長戟
  halberdsoul: {
    start: ['來者何人！報上名來！', '吾之畫戟，久未飲血！', '白門樓上，誰敢與吾一戰！'],
    hurt: ['痛快！痛快！', '好！這才像樣！'],
    rage: ['虎牢關前，吾一戟擋過千軍！', '天下英雄，誰能擋吾一戟！'],
    low: ['哈哈哈……天下竟還有這等高手！', '白門樓上也是這般冷。'],
    charge: ['看吾畫戟——！', '橫掃千軍！'],
    stun: ['吾的手竟然在抖？'], evade: ['太慢！'],
    summon: ['舊部聽令，列陣！', '戰旗何在？兵來！'],
    die: ['……好。此戰吾輸得心服。'], flee: ['回來！與吾再戰三百回合！'],
  },
  // 劍心魔：劍無歸三百年前封進劍裡的心，說話對著劍無歸（男性，所以寫 {你}）
  yandemon: {
    enc: ['{你}終於帶人來了。'],
    start: ['三百年了，還想著那壺茶？', '放下吧。劍客不需要知己。'],
    hurt: ['{你}的劍鈍了。', '有人等{你}回去，所以{你}這一劍慢了。'],
    rage: ['我就是{你}不肯丟掉的那一半。', '殺了我，{你}也會少一塊。'],
    low: ['{你}已經不是一個人了……', '那壺茶，真有那麼重要？'],
    charge: ['一劍封山——', '這一劍連{你}自己也擋不住。'],
    stun: ['{你}什麼時候學會這一招的？'], evade: ['{你}的每一劍，我都看過。'],
    summon: ['{你}的猶豫，一個一個站起來了。', '這些影子都是{你}沒出的劍。'],
    die: ['去喝{你}的茶吧。'], flee: ['又要走了。跟三百年前一樣。'],
  },
  // 玄溟巨鰲：馱著歸墟海眼的巨鰲，一翻身東海就起大潮
  guiao: {
    enc: ['又有船掉進來了。'],
    start: ['海眼不可一日無主。', '別吵……東海還在吾背上。'],
    hurt: ['好久……沒這麼痛了。', '吾的殼被敲響了。'],
    rage: ['再吵下去，東海就要翻了。', '吾若翻身，四海皆起大潮。'],
    low: ['燈還亮著麼？', '吾若倒了，海眼誰來扛……'],
    charge: ['潮來了——！', '海眼，轉起來。'],
    stun: ['殼裡好重，動不了。'], evade: ['慢了。吾的殼，早合上了。'],
    summon: ['漩渦裡的，都上來吧。', '海底的鄰居們，幫吾一把。'],
    die: ['……背上輕了。'], flee: ['上岸去吧。莫再掉下來。'],
  },
  // 千悔魘：溫掌櫃幾百年的悔恨，在鏡淵深處長成的怪物，會倒轉時光
  qianhui: {
    enc: ['又來了一個後悔的人。'],
    start: ['再來一次吧。這次一定會更好。', '如果那時候……如果那時候……', '鏡淵深處，萬般悔恨皆歸於吾。'],
    hurt: ['不對、不對，重來——', '這一下早該躲開的。'],
    rage: ['那年要是把店門關上，就好了……', '倒回去！再倒回去一次！'],
    low: ['為什麼每一次都一樣……', '改了那麼多次……'],
    charge: ['把汝最後悔的事，拿出來看看。', '想起來了麼？那天說錯的那句話。'],
    stun: ['時光卡住了。'], evade: ['這一招吾後悔過一次。躲得開。'],
    summon: ['悔念啊，一個一個站起來。', '如果……如果……如果……'],
    die: ['往前走……也可以嗎？'], flee: ['走吧。汝以後會後悔的。'],
  },
  // 燼心地龍：盤在地心熔爐裡的地龍，後山礦坑的火都是牠的心跳
  emberwyrm: {
    enc: ['何人敢叩吾心？'],
    start: ['熔爐不可冷。', '後山之火皆是吾的心跳。', '地心之主在此。凡人，退下。'],
    hurt: ['燙麼？燙的是汝等。', '心跳亂了一拍。'],
    rage: ['熔爐若冷，礦坑便死！', '整座山的火，給吾燒起來！'],
    low: ['火要熄了麼……', '心跳越來越慢……'],
    charge: ['噴發——！', '地心之火，上來！'],
    stun: ['心停了一下。'], evade: ['熔岩裡的東西摸不著。'],
    summon: ['熔爐之火，孵出來吧。', '心跳一次便多一隻。'],
    die: ['地底下好安靜。'], flee: ['莫碰熔爐。'],
  },
  // 冥河擺渡人：黃泉渡口渡了幾千年亡魂的擺渡人，自己卻過不了河；客氣得陰森
  ferrylord: {
    enc: ['客官，要過河麼？'],
    start: ['船錢就用汝的魂來付吧。', '這條黃泉，老朽渡了幾千年。', '上了這條船，就沒有回頭的岸。'],
    hurt: ['這一船，好重……', '客官，船上請莫動手。'],
    rage: ['老朽渡人幾千年，可曾有誰渡過老朽！', '黃泉水漲上來了。'],
    low: ['對岸到底有什麼……', '老朽也想上岸看看……'],
    charge: ['上船吧。', '開船——'],
    stun: ['船槳卡住了。'], evade: ['船晃了一下，客官沒打著。'],
    summon: ['船上的客人們，起來幫個手。', '這一船的魂都上岸吧。'],
    die: ['……原來，不過河也可以。'], flee: ['客官慢走。下回一定要上船。'],
  },
  // 玄霜木后（v119，原本是霜尾狐后）：青丘雪境最老的樹，狐狸都走了以後很怕孤單
  frostfox: {
    enc: ['哪一棵才是本宮呢？'],
    start: ['猜錯了就永遠留在雪裡吧。', '青丘的雪下了這麼久，總算有客人來看了。', '此乃本宮的雪庭。見了本宮，還不跪下？'],
    hurt: ['猜中了一棵。', '本宮的冰樹少了一棵。'],
    rage: ['再猜一次吧。這一次雪會更大。', '汝等都想走，每個人都想走……'],
    low: ['雪要融了……', '別走，再陪本宮一會兒……'],
    charge: ['千枝——齊開。', '風雪，起。'],
    stun: ['凍住的怎會是本宮？'], evade: ['那是冰樹喔。'],
    summon: ['雪裡的本宮，再多長幾棵吧。', '雪蓮們，出來陪客人。'],
    die: ['好久沒有人陪本宮看雪了……'], flee: ['走吧。反正大家最後都會走。'],
  },
  // 萬機天樞：偃師最後一件作品，守著地宮等一個不會回來的主人
  tianshu: {
    enc: ['發現外人闖入。'],
    start: ['依照舊陣法，驅逐來犯者。主人，尚未歸來。', '地宮第一千零一號機關，運轉中。', '吾乃萬機天樞，地宮由吾鎮守。'],
    hurt: ['齒輪損壞……', '外殼破損。改由備用機關運轉。'],
    rage: ['主人有令：地宮不得落入外人之手。', '全陣解封。不計損耗。'],
    low: ['主人，您在何處……', '尚有三個齒輪在轉……'],
    charge: ['萬機……齊轉。', '天樞光柱，充能。'],
    stun: ['運轉中斷。重新校準。'], evade: ['推演完成。避開。'],
    summon: ['萬機匣，開。', '備用機關，出列。'],
    die: ['陣法已解。……主人，今日無客。'], flee: ['外客離去。恢復守衛。'],
  },
  // 天劍遺鋒：天下斷劍的劍意聚成的人影，沒有臉，幾乎不說話
  skyblade: {
    enc: ['（滿地斷劍一齊轉過劍尖，朝它低了下去）'],
    start: ['……（萬劍齊鳴）', '（插在地上的斷劍一起抖了一下，像在等它下令）'],
    hurt: ['……好劍。', '（一柄斷劍從人影身上掉了下來）'],
    rage: ['（滿地的斷劍一柄接一柄飛了起來）', '天下斷劍，皆歸吾鋒。'],
    low: ['（人影低頭看著手裡那半截劍）', '……'],
    charge: ['——萬劍朝宗。', '（天上的劍意一轉，全指向你們）'],
    stun: ['（劍意停在半空，一動也不動）'], evade: ['（人影一散，又在旁邊聚了起來）'],
    summon: ['（斷劍落地，化成一個個握劍的影子）', '……出鞘。'],
    die: ['此劍可以歸鞘了。'], flee: ['（劍林裡的嗡鳴聲越來越小，最後停了）'],
  },
  // 隕星天狗：專吃流星的巨犬，不說話
  meteorhound: {
    enc: ['嗷嗚——！（天河兩岸的星星一齊暗了一下）'],
    start: ['（牠舔了舔嘴邊的星火）', '（牠盯著你們，好像在看一顆好吃的流星）', '（牠一張嘴，半邊天的星光都往牠嘴裡流）'],
    hurt: ['嗚……', '（牠吐出一小顆碎星）'],
    rage: ['（牠仰頭一吸，天上的流星一顆接一顆往下掉）', '嗷嗚嗚——！'],
    low: ['嗷……', '（牠縮起尾巴，嘴邊的星火暗了）'],
    charge: ['（天上的星星在顫抖）', '（牠張大了嘴，天河的水跟著往這邊流）'],
    stun: ['（牠打了一個噴嚏，甩著頭動不了）'], evade: ['（牠一扭身叼著一顆星躲開了）'],
    summon: ['（牠吐出幾顆流星，落地就長出了腳）', '嗷！'],
    die: ['……嗚。（牠把最後一顆流星吐了出來）'], flee: ['（牠歪著頭看你們走遠，又去找流星吃了）'],
  },
  // 破陣鬼將：千年前那場大戰裡，最後一個沒聽到鳴金收兵的將軍
  wargeneral: {
    enc: ['來將通名！'],
    start: ['擂鼓！列陣！', '這一仗還沒打完。', '本將奉命死守此陣，一步不退！'],
    hurt: ['有點膽量！', '中軍未退，本將便不退！'],
    rage: ['陣還沒破！誰敢後退一步，斬！', '萬骨古陣的弟兄們，隨本將衝！'],
    low: ['援軍何在……', '傳令……傳令的人呢……'],
    charge: ['鋒矢陣——突擊！', '鬼兵，破陣！'],
    stun: ['戰馬怎麼不動了？'], evade: ['這等刀法本將見多了。'],
    summon: ['擂鼓！點兵！', '前排倒了，後排補上！'],
    die: ['鳴金……收兵。'], flee: ['逃兵……一律軍法處置。'],
  },
  // 九霄鸞鳥：九霄瑤闕的鸞鳥，千年浴火一次，不說話
  luanbird: {
    enc: ['（一聲清亮的鳴叫響遍九霄，天色變了）'],
    start: ['（霞火在牠的羽毛上流動）', '（牠展開翅膀，天色在白天和黃昏之間晃了一下）', '（雲裡的飛鳥一齊收起翅膀，朝牠低下了頭）'],
    hurt: ['（鸞鳥抖落一片火羽）', '（牠的鳴聲低了一些）'],
    rage: ['（火焰從翅膀根部燒起來，牠要浴火了）', '（天空一下子全紅了）'],
    low: ['（火焰從牠身上燒了起來）', '（牠的羽毛化成灰，又一根一根長回來）'],
    charge: ['（天空同時出現了太陽和月亮）', '（牠把火羽收攏到胸前）'],
    stun: ['（牠的翅膀僵在半空）'], evade: ['（牠一振翅，已經在雲上了）'],
    summon: ['（牠鳴叫一聲，遠方飛來了幾隻鳥）', '（百鳥聽到叫聲，都飛了過來）'],
    die: ['（牠低低地叫了一聲，朝你們低下了頭）'], flee: ['（牠目送你們下山，收起了翅膀）'],
  },
  // 沉淵古鯨：沉在歸墟最底下的古鯨，傳說海眼就是牠張開的嘴；話又少又慢
  deepwhale: {
    enc: ['（海水在震動）'],
    start: ['……小東西。', '這裡太深了。汝等不該來。', '汝等腳下的海眼，是吾的嘴。'],
    hurt: ['……癢。', '……嗯。'],
    rage: ['……都，沉下去吧。', '（整個海眼的水往下一壓）'],
    low: ['……燈，好亮。', '想浮上去……看一次……'],
    charge: ['……（整片海都在往下沉）', '……沉。'],
    stun: ['（牠慢慢眨了一下眼，一道浪都打過去了才睜開）'], evade: ['（牠往下一沉，躲開了）'],
    summon: ['……來。', '（牠低低地唱了一聲，深海裡的魚游了過來）'],
    die: ['……謝謝。'], flee: ['（牠沉回了黑暗裡）'],
  },
  // 無相鏡主：鏡淵最深處那面鏡子的主人，沒有自己的臉，只能借看著它的人的臉
  wuxiang: {
    enc: ['汝的臉借吾一用。'],
    start: ['沒有「如果」的人，長什麼樣子呢？', '讓吾看看汝選了什麼。', '鏡淵萬象皆是吾的臉。'],
    hurt: ['……為何汝不後悔？', '這張臉會痛。'],
    rage: ['把汝沒選的那些路，都還給汝。', '每一面鏡子裡的汝，都比汝後悔。'],
    low: ['原來這就是……', '鏡子要碎了……'],
    charge: ['看看汝沒有選的那條路。', '萬象鏡光。'],
    stun: ['鏡中的吾動不了。'], evade: ['汝打中的是鏡子。'],
    summon: ['從鏡子裡走出來吧。', '另一個汝來了。'],
    die: ['……謝謝汝的臉。很好看。'], flee: ['汝在怕什麼？怕看見另一個自己？'],
  },
  // 雷閣舊主：仙人搬走時留下看家的雷獸，把整座天闕當成自己的窩，不說話
  bellsoul: {
    enc: ['（雷雲裡傳出一聲低吼，柱子上纏著的閃電跟著亮了一下）'],
    start: ['（牠往後退了兩步，把望更樓的門擋在身後）', '（背上的雷鼓咚地響了一聲）', '（牠蹲在樓頂看著你們，一聲低吼，雷雲全壓了下來）'],
    hurt: ['（牠把鬃毛一甩，火花濺了一地）', '（一面雷鼓被打歪了，牠趕緊扶正）'],
    rage: ['（背上的雷鼓一起響了起來，整座望更樓都在晃）', '（牠吼了一聲，雷雲壓到了屋簷底下）'],
    low: ['（牠退到石階上，前爪緊緊抓住石階，不肯讓開）', '（牠護著身後那扇門，鬃毛上的電光越來越弱）'],
    charge: ['（背上的雷鼓一面接一面亮了起來）'],
    stun: ['（牠的鬃毛全豎了起來，身子卻動不了）'], evade: ['（牠一縮身躲進雷雲裡）'],
    summon: ['（牠敲了一下雷鼓，望更樓裡走出了守衛）', '（鼓聲一響，看家的傀儡都醒了）'],
    die: ['（背上的雷鼓一面接一面沒了聲音。牠低下頭，往旁邊讓開了）'], flee: ['（牠看著你們下樓，又走回門口趴了下來）'],
  },
  // 砂衛・昨日：司歲分出來的第一道砂，認為昨日已定
  shazuo: {
    enc: ['昨日已定，不得更改。'],
    start: ['汝等方才那一步，本衛看過一千次了。', '退回去。昨日如何，今日便如何。'],
    hurt: ['這一下昨日也挨過。', '昨日……沒有這一招。'],
    rage: ['昨日就是昨日，誰也改不得！', '砂——倒回去！'],
    low: ['日晷……怎麼往前走了……', '昨日，記不清了……'],
    charge: ['昨日——重現。'],
    stun: ['昨日的本衛，也停過一次。'], evade: ['這一招昨日便躲過了。'],
    summon: ['昨日之影，回來。', '昨日的模樣再來一遍。'],
    die: ['今日與昨日……並不相同。'], flee: ['退回去就對了。'],
  },
  // 砂衛・此刻：第二道砂，只要沒有下一刻，就不會有東西結束
  shaci: {
    enc: ['此刻即是全部。'],
    start: ['不必有下一刻。', '停下。'],
    hurt: ['……動了？', '此刻不該痛。'],
    rage: ['停下。全部停下。', '為何汝等一直在動？'],
    low: ['鐘擺在晃。不該晃的。', '砂在往下掉……'],
    charge: ['凝。'],
    stun: ['停住的是本衛？'], evade: ['此刻汝打不到。'],
    summon: ['砂凝成兵。', '此刻多幾個本衛。'],
    die: ['下一刻是這個樣子啊。'], flee: ['走了。下一刻也不過如此。'],
  },
  // 砂衛・來日：第三道砂，什麼都不急
  shalai: {
    enc: ['來日方長。不急。'],
    start: ['永遠不必急。', '慢慢來，反正還有明年。'],
    hurt: ['砂掉了，明日再堆回去。', '這點傷，留到明日再疼。'],
    rage: ['……再不急，就來不及了？', '砂丘要塌了，明日……明日……'],
    low: ['堆不起來了……', '明日也會用完的麼。'],
    charge: ['積砂成山。'],
    stun: ['等一下，明日再動。'], evade: ['這一下留到明日再挨。'],
    summon: ['明日的客人，今日先來吧。', '砂裡的，出來幫忙。'],
    die: ['原來，真的有「來日」啊。'], flee: ['不急，下回再來。'],
  },
  // 司歲：輪迴沙漏的守護靈，一千多年每年翻一次沙漏，像個一絲不苟的值官
  sisui: {
    enc: ['閒人止步。本靈當值，不見外客。'],
    start: ['子時未到，休得催促。', '妨礙當值者，記上一筆。', '輪迴沙漏，由本靈掌管。'],
    hurt: ['此舉不合規矩。', '本靈當值一千多年，未曾挨過這種打。'],
    rage: ['沙漏不能停。誤了時辰，誰擔得起？', '光陰——倒回去！'],
    low: [() => `${typeof finRounds === 'function' ? finRounds() : '一千多'}年來，頭一回有人打到這裡。`, '沙漏要翻不動了……'],
    charge: ['期滿——翻轉。'],
    stun: ['當值之中，身子竟不聽使喚。'], evade: ['時辰未到，打不著的。'],
    summon: ['光陰倒流，倒下的再站起來。', '逆流。'],
    die: ['本靈終於能交差歇息了麼？'], flee: ['退下便好。本靈繼續當值。'],
  },
  // 蝕歲龍：吃「過去的日子」的古龍，盤住整座沙漏，不說話
  shisuilong: {
    enc: ['（蝕歲龍睜開一隻眼睛，把你們一個一個看過去，身上的鱗片翻過了一頁）'],
    start: ['（牠把沙漏又盤緊了一圈）', '（牠打了個飽嗝，嘴邊漏下一縷細砂）', '（整座沙漏之心跟著牠的呼吸一明一暗）'],
    hurt: ['（牠吐出一小撮砂，裡面夾著半張春聯，不知道是哪一年的）', '（一片鱗片被打了下來，上面寫著某年某月）'],
    rage: ['（牠身上的鱗片一頁接一頁翻得飛快）', '（牠張開嘴，吐出一大片舊日子）'],
    low: ['（牠身子一縮，鱗片一張一張闔了起來）'],
    charge: ['（牠張開嘴，長廊裡的日子一頁一頁飛了進去）'],
    stun: ['（牠噎了一下，鱗片停住不動）'], evade: ['（牠把身子一捲，躲到沙漏後面）'],
    summon: ['（牠吐出一團舊日子，砂裡站起了幾個影子）'],
    die: ['（牠打了一個長長的飽嗝，鬆開了沙漏）'], flee: ['（牠又閉上了那隻眼睛）'],
  },
};
// v121（2026-12-16 使用者決定）：頭目戰打完第 30 回合還沒倒，頭目發狠時說的話（Explore.fury 用）
//  ・括號開頭的是動作（不說話的頭目），戰鬥紀錄會把開頭的「牠」換成頭目的名字
//  ・沒寫的頭目說「別再浪費時間了！」
const TALK55_FURY = {
  lavagolem: '吵夠了。吾要回去睡了！',
  zombieking: '拖拖拉拉！本將軍不陪汝等耗了！',
  blackfox: '本座沒耐性陪汝等玩了。',
  colossus: '戰鬥逾時。改為殲滅模式。',
  swordsoul: '劍不該拖。下一劍分勝負。',
  skywolf: '凡人，吾的耐性到此為止。',
  halberdsoul: '磨蹭什麼！吾的畫戟等不及了！',
  xiadragon: '潮要退了，本王沒空再陪汝等耗！',
  yandemon: '拖了三百年還不夠？現在就了結。',
  guiao: '夠了。東海還壓在吾背上。',
  qianhui: '不要再拖了。拖到最後又要後悔的。',
  emberwyrm: '熔爐等不了這麼久！給吾燒乾淨！',
  ferrylord: '船要開了，老朽不等人。',
  frostfox: '玩夠了。這場雪該把汝等埋起來了。',
  tianshu: '戰鬥時間超出預算。全陣強制運轉。',
  skyblade: '（萬劍齊鳴，一聲比一聲急）',
  meteorhound: '（牠不耐煩地甩甩尾巴，把天上的星火全吞了下去）',
  wargeneral: '拖到天亮，弟兄們就散了！全軍壓上！',
  luanbird: '（牠尖鳴一聲，翅膀上的霞火燒得比太陽還亮）',
  deepwhale: '……太久了。都，沉下去。',
  wuxiang: '猶豫這麼久，還沒選好麼？那吾替汝選。',
  bellsoul: '（牠一爪拍在石階上，背上的雷鼓一起炸響）',
  shazuo: '這一步本衛看過一千次了。不必再拖。',
  shaci: '夠了。此刻，就此結束。',
  shalai: '慢慢來？不，不能再慢慢來了！',
  sisui: '時辰到了，本靈不能再陪汝等耗。',
  shisuilong: '（牠不耐煩地張開大嘴，把長廊裡剩下的日子一口吞了下去）',
};
// 各情境說話的機會
const TALK55_P = { enc: 1, start: 1, hurt: 1, rage: 1, low: 1, charge: 0.85, stun: 0.9, evade: 0.7, summon: 1, die: 1, flee: 1 };

(function () {
  if (typeof Bestiary === 'undefined' || !Bestiary.line) return;
  if (typeof MONSTER_TALK_P !== 'undefined') { MONSTER_TALK_P.rage = [1, 0]; MONSTER_TALK_P.summon = [1, 0]; }
  const last = {};
  const ln0 = Layers.below('Bestiary.line', 'v55talk', Bestiary);
  Layers.add('Bestiary.line', 'v55talk', function (id, ev) {
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null, key = d && d.echo ? d.echo : id;
    const T = d && d.boss && !d.arena ? TALK55[key] : null;
    if (!T) return ln0.apply(this, arguments);
    // 一下子從四成以上掉到兩成五以下：先說被激怒的那句，快撐不住的那句留到下一次挨打
    const b = typeof Explore !== 'undefined' && Explore.run && Explore.run.battle;
    if (b && b.id === id) {
      if (ev === 'low' && !b.rageSaid55 && T.rage) { b.rageSaid55 = true; b.saidLow = false; ev = 'rage'; }
      else if (ev === 'rage') { if (b.rageSaid55) return null; b.rageSaid55 = true; }
    }
    // v160：某位夥伴在隊伍裡時另有一套（T.vs[夥伴]，例如玄尾妖狐對胡九娘）；那一套沒寫到的情境照平常的說
    const vk = T.vs && Explore.run && !Explore.run.arena && Object.keys(T.vs).find((k) => Explore.inParty(k));
    const V = vk ? T.vs[vk][ev] || (ev === 'enc' && T.vs[vk].start) : null;
    const L = V || T[ev] || (ev === 'start' && T.enc) || null;
    if (!L || !L.length || Math.random() >= (V && (ev === 'die' || ev === 'start' || ev === 'enc') ? 1 : TALK55_P[ev] != null ? TALK55_P[ev] : 1)) return null;   // 頭目不再借用同外形妖物的叫聲
    const lk = key + ev + (V ? vk : '');
    let pool = L.length > 1 ? L.filter((x) => x !== last[lk]) : L;
    let t = pool[Math.floor(Math.random() * pool.length)];
    last[lk] = t;
    if (typeof t === 'function') t = t();
    return { text: typeof Gender !== 'undefined' ? Gender.tx(t, 'npc') : t, talk: true };
  }, Bestiary);
})();

;
// ===== [v56tune.js] 部分技能倍率微調，說明文字跟著改 =====
// ============================================================
//  v56：技能倍率微調（加上屬性之後，讓各頭目的最佳隊伍多一點變化）
//  ・呂布、劍無歸、玄塵稍降；靠屬性吃飯的夥伴（水、木、土、雷、仙）稍升
//  ・說明文字裡的倍率跟著改
// ============================================================
const TUNE56 = {
  // 技能名：新的倍率
  MUL: {
    '方天畫戟': 2.1, '轅門射戟': 3.9,           // 呂布
    '無名一劍': 3.2, '萬劍歸宗': 1.8,           // 劍無歸（2026-12-13 使用者調整：無名一劍 3.3 → 3.2）
    '五雷正法': 1.5, '天罡雷陣': 1.0,           // 玄塵
    '照影': 2.8,                                 // 莫回（水）
    '左右開弓': 2.6, '翻江倒海': 1.6,           // 海老大（水）
    '符墨': 2.2,                                 // 白墨（水）
    '漁叉': 2.0,                                 // 秋水（水）
    '青嵐劍訣': 2.1, '流雲劍式': 2.6,           // 蘇嵐（木）
    '穿雲箭': 2.4, '連珠箭雨': 1.35,            // 墨羽（木）
    '藤蔓纏繞': 1.4, '驚堂木': 1.3,             // 青苗、柳如煙（木）
    '崩山拳': 2.2,                               // 鐵山（土）
    '過肩摔': 2.1,                               // 阿牛（土）
    '鐵尺鎖拿': 2.2,                             // 沈硯（土）
    '彎刀旋舞': 1.35,                            // 艾山（土）
    '金鈴快刀': 2.2,                             // 金鈴（雷）
    '晨鐘': 1.7,                                 // 鍾晚（仙）
    '血手印': 2.3,                               // 血手廚魔（魔）
  },
  // 只剩一個敵人時的倍率
  CONV: { '萬劍歸宗': 2.6 },                  // 2026-12-13 使用者調整：2.7 → 2.6

  apply() {
    if (typeof CHAR_SKILLS === 'undefined') return;
    for (const id in CHAR_SKILLS) for (const s of CHAR_SKILLS[id].skills || []) {
      const v = TUNE56.MUL[s.name];
      if (v == null || s.tune56) continue;
      const old = s.mul;
      s.mul = v; s.tune56 = old;
      // 說明裡第一個數值等於舊倍率的「×N」換成新倍率（2 和 2.0 都認得）
      const swap = (o, nv) => { const t = Number.isInteger(nv) ? nv.toFixed(1) : String(nv); let done = false; s.desc = s.desc.replace(/×(\d+(?:\.\d+)?)/g, (m, n) => (!done && Math.abs(parseFloat(n) - o) < 1e-9 ? (done = true, '×' + t) : m)); };
      if (typeof s.desc === 'string') swap(old, v);
      const cv = TUNE56.CONV[s.name];
      if (cv != null && s.converge) { const o2 = s.converge; s.converge = cv; if (typeof s.desc === 'string') swap(o2, cv); }
    }
  },
};
TUNE56.apply();

;
// ===== [v56elem.js] 屬性相剋的傷害、防具抗性、自動換招 =====
// ============================================================
//  v56：屬性——雷（五行裡的金）、木、水、火、土、仙、魔、無
//  ・相剋：雷剋木、木剋水、水剋火、火剋土、土剋雷，仙魔互剋，無屬性不受影響
//  ・妖物：每隻都有屬性和各屬性的抗性（被剋的屬性打 120%、同屬性 80%；頭目 150%／50%；個別妖物另外調）
//    v121：自己剋的屬性打進來也減一點，90%（頭目也是 90%；仙魔互剋的那一格本來就是弱點，不動）
//  ・普攻用兵器的屬性；技能用技能自己的屬性
//    兵器和技能同屬性：技能威力 +10%；兩者相剋（不論誰剋誰）：技能威力 -10%
//  ・防具：被剋防具屬性的屬性打到 120%，被同屬性打到 80%
//  ・比武（人對人）不算屬性
//  （載入順序：放在最後，包在其他人包好的函式外面）
// ============================================================
const EL56 = {
  KEYS: ['jin', 'mu', 'shui', 'huo', 'tu', 'xian', 'mo', 'wu'],
  NAME: { jin: '雷', mu: '木', shui: '水', huo: '火', tu: '土', xian: '仙', mo: '魔', wu: '無' },
  // 攻方 → 被剋的一方
  BEAT: { jin: 'mu', mu: 'shui', shui: 'huo', huo: 'tu', tu: 'jin', xian: 'mo', mo: 'xian' },
  K_WEAK: 120, K_SAME: 80,       // 妖物抗性的預設（%）
  K_BEAT: 90, BOSS_BEAT: 90,     // v121：被自己剋的屬性打（例如土被雷打）
  SYN_UP: 1.1, SYN_DOWN: 0.9,    // 兵器與技能
  ARM_WEAK: 1.2, ARM_SAME: 0.8,  // 防具

  // ---------- 妖物的屬性 ----------
  MON: {
    // v120（2026-12-16）：殭屍王→土、玄霜木后→木、蝕歲龍→無；一張地圖只有一種元素的，各換一隻：機關木鳶→木、赤色戰馬魂→火、吞舟海鰻→雷（寒髓雪蓮→木在 v88deep 的表）
    // 後山礦坑
    rat: 'tu', bat: 'mo', beetle: 'tu', lizard: 'tu', cavelizard: 'tu', cavelord: 'tu', crystalgolem: 'tu', scorpion: 'tu', lavalizard: 'huo', emberling: 'huo', lavagolem: 'huo',
    // 荒山古墓
    wisp: 'mo', wilddog: 'mu', vine: 'mu', owl: 'mo', zombie: 'mo', ghostfire: 'mo', skeleton: 'mo', ghoul: 'mo', wraith: 'mo', horde: 'mo', tombguard: 'tu', boneknight: 'mo', zgeneral: 'mo', zombieking: 'tu',
    // 狐仙古林
    tanuki: 'mu', wildfox: 'mu', bamboospirit: 'mu', mist: 'shui', foxfire: 'huo', redfox: 'huo', foxguard: 'mo', phantom: 'mo', blackfox: 'mo',
    // 偃師地宮
    cograt: 'jin', puppet: 'jin', mechbird: 'mu', colossus: 'jin', gearspider: 'jin', tianshu: 'jin',
    // 孤峰劍冢
    swordwisp: 'wu', swordghost: 'mo', swordslave: 'mo', swordsoul: 'wu', swordcrow: 'mo', skyblade: 'wu', yandemon: 'mo',
    // 摘星台
    starfox: 'xian', jaderabbit: 'xian', meteorgolem: 'huo', skywolf: 'xian', starmoth: 'xian', meteorhound: 'huo',
    // 虎牢古關
    oldsoldier: 'mo', warhorse: 'huo', banneret: 'mo', halberdsoul: 'mo', wardrum: 'mo', wargeneral: 'mo',
    // 流霞仙島
    xiacrab: 'shui', xiacrane: 'xian', peachspirit: 'mu', xiafox: 'xian', xiawisp: 'xian', jadegolem: 'tu', xiadragon: 'shui', xiacarp: 'shui', luanbird: 'huo',
    // 歸墟海眼
    wreckbone: 'shui', jiaoghost: 'shui', swirljelly: 'shui', lanternfish: 'shui', deepeel: 'jin', guiao: 'shui', deepwhale: 'shui',
    // 鏡淵
    mirrorimp: 'wu', shadowblade: 'mo', regretwisp: 'mo', echopuppet: 'wu', maskshade: 'wu', qianhui: 'mo', wuxiang: 'wu',
    // 雲海天闕
    cloudspirit: 'xian', thunderroc: 'jin', skyguard: 'xian', chimepuppet: 'jin', bellsoul: 'jin',
    // 三周目其他
    emberwyrm: 'huo', ferrylord: 'mo', frostfox: 'mu', clockturtle: 'tu',
    // 沙漏之外
    shazuo: 'tu', shaci: 'wu', shalai: 'mu', sisui: 'xian', shisuilong: 'wu',
  },
  // ---------- 個別妖物的抗性（蓋過預設；%） ----------
  // 頭目：被剋 150%、同屬性 50%
  BOSS_WEAK: 150, BOSS_SAME: 50,
  // 2026-12-23 作者「五項一起調」：二十二隻頭目的抗性重排（battle-10 的 VAR97.T 也有幾格）。帶某一位夥伴就幾乎必勝的屬性收回來，幾乎打不贏的屬性放寬。
  //   胡九娘的狐火無視防禦，頭目再怕火就場場贏，所以劍、鏡子、砂衛這幾隻不再怕火；改前改後在 docs/首領五項一起調-2026-12-23.md
  RES: {
    lavagolem: { shui: 130, huo: 60, wu: 90 },
    zombieking: { xian: 120, wu: 80 },   // v120：改成土（怕火是土本來的弱點），留一個怕仙的小弱點
    blackfox: { jin: 115, huo: 70, wu: 70 },
    colossus: { wu: 55 },
    swordsoul: { huo: 70, wu: 60, shui: 100, tu: 120, mo: 85 },
    skywolf: { wu: 80, mo: 100, xian: 65, tu: 100, mu: 110 },
    halberdsoul: { tu: 120, wu: 70, xian: 110, mo: 65, mu: 110 },
    xiadragon: { huo: 80, wu: 80 },
    yandemon: { wu: 60 },
    guiao: { huo: 70, tu: 120, wu: 50, mu: 130, shui: 75 },
    qianhui: { huo: 85, wu: 90, xian: 125, jin: 110, mo: 65 },
    emberwyrm: { base: 90, shui: 140, huo: 55, wu: 80, tu: 110 },
    ferrylord: { base: 90, jin: 85, shui: 100, wu: 70, mo: 70, mu: 100, tu: 85, xian: 130 },
    frostfox: { base: 90, jin: 165, huo: 70, wu: 80, mu: 75, shui: 100 },   // v120：改成木，最怕的從木換成雷
    tianshu: { base: 90, wu: 35, shui: 80, jin: 75, tu: 135, mu: 110 },
    skyblade: { base: 90, huo: 85, jin: 110, wu: 55, mo: 75, tu: 115, mu: 110, shui: 120 },
    meteorhound: { base: 90, shui: 120, wu: 80, huo: 70, mu: 110, tu: 110, jin: 100 },
    wargeneral: { base: 90, huo: 120, wu: 80, jin: 75, tu: 80, mo: 65, shui: 90 },
    luanbird: { base: 90, shui: 145, huo: 60, mo: 100, wu: 90, xian: 115, tu: 120, mu: 115 },
    deepwhale: { base: 90, mu: 150, jin: 120, wu: 80, shui: 85, tu: 110, xian: 100, huo: 100 },
    wuxiang: { huo: 85, shui: 100, jin: 90, mu: 110, tu: 100, xian: 100, mo: 85, wu: 20 },
    bellsoul: { base: 90, jin: 65, wu: 55, mo: 80, tu: 85, shui: 80, huo: 75, mu: 90, xian: 110 },
    shazuo: { wu: 45, huo: 85, tu: 75, mo: 65, jin: 110, shui: 90, mu: 90 },
    shaci: { xian: 80, mo: 75, wu: 45, huo: 60, shui: 85, tu: 90, jin: 115 },
    shalai: { wu: 50, mu: 85, shui: 90, jin: 140, huo: 75 },
    sisui: { wu: 50, mo: 100, xian: 80, tu: 115, shui: 85, huo: 90 },
    shisuilong: { wu: 60 },
    // 小兵
    mirrorimp: { wu: 50 }, echopuppet: { wu: 50 }, maskshade: { wu: 50 }, swordwisp: { wu: 60 },
  },

  // ---------- 技能的屬性（照技能名；回復、護身、增益類不算屬性） ----------
  SKILL: {
    // 雷
    '五雷正法': 'jin', '天罡雷陣': 'jin', '五雷定身符': 'jin', '定身符': 'jin', '金鈴快刀': 'jin',
    // 木
    '青嵐劍訣': 'mu', '流雲劍式': 'mu', '蘇嵐劍訣': 'mu', '藤蔓纏繞': 'mu', '穿雲箭': 'mu', '連珠箭雨': 'mu', '驚堂木': 'mu',
    // 水
    '符墨': 'shui', '照影': 'shui', '鏡照破綻': 'shui', '左右開弓': 'shui', '翻江倒海': 'shui', '破浪豪拳': 'shui', '漁叉': 'shui',
    // 火
    '狐火': 'huo', '狐火燎原': 'huo', '青丘狐火': 'huo', '隕鐵開天錘': 'huo', '蒸汽過載': 'huo', '駝鈴烈火炒': 'huo', '猛火快炒': 'huo',
    // 土
    '崩山拳': 'tu', '開山破甲錘': 'tu', '過肩摔': 'tu', '鐵尺鎖拿': 'tu', '彎刀旋舞': 'tu',
    // 仙
    '北斗落星': 'xian', '星河倒懸': 'xian', '百味歸一': 'xian', '晨鐘': 'xian', '止水鐘意': 'xian',
    // 魔
    '方天畫戟': 'mo', '轅門射戟': 'mo', '血手印': 'mo', '紅麴潑墨': 'mo', '血煞魔焰掌': 'mo',
    // 無
    '萬劍歸宗': 'wu', '無名一劍': 'wu', '破甲錘': 'wu', '劍氣縱橫': 'wu', '飛刀': 'wu', '菜刀快斬': 'wu', '見招拆招': 'wu',
  },
  // ---------- 兵器 ----------
  // 2026-12-26（作者）：凡品、良品的木太多，八件兵器換了屬性：這裡的開光符 peachcharm（仙），其他在 battle-11 的 GEAR211。防具留木，不然荒山古墓前兩層會變很難
  // 全部兵器加防具的比例（作者 2026-12-26）：無 20%、木火水土雷合起來 60%（各 21 件）、仙 10%、魔 10%。頭目大多耐無，所以無多放在凡品到珍品。加裝備或換屬性時照這個比例
  WEAPON: {
    ironsword: 'wu', pudao: 'wu', huntbow: 'mu', peachcharm: 'xian', bronzebell: 'xian',
    greensword: 'mu', gauntlet: 'tu', dateCharm: 'jin', ironbow: 'mu', shanhammer: 'tu',
    qiushui: 'shui', zidian: 'jin', xuanhammer: 'tu', meteordart: 'huo', jadefan: 'xian',
    hanguang: 'wu', jiuxiao: 'jin', zhenhai: 'shui', fengling: 'huo',
    taie: 'huo', hunyuan: 'xian', lingxiao: 'mu', zhenyue: 'tu',
    wuming: 'wu', guanhong: 'mo', xuanji: 'xian', jiaowei: 'mu', wanzhong: 'xian',
    qinglan: 'mu', songfeng: 'jin', jiuwei: 'huo', bailian: 'huo', chuanyun: 'mu', zhenlang: 'shui',
    lianwen: 'shui', tiechi: 'tu', zhenyuan: 'tu', xuanhu: 'mu', tiesuan: 'jin',
  },
  // ---------- 防具 ----------
  ARMOR: {
    copperring: 'wu', leather: 'mu', softarmor: 'mu', chainmail: 'jin', heartmirror: 'wu', scalemail: 'shui',
    cloudrobe: 'xian', tortoise: 'shui', coldiron: 'tu', silkguard: 'mu', jadeshroud: 'tu', mingwang: 'huo',
  },

  cur: null,   // 正在出手的人：{ id, s }
  note: null,  // 這一下的相剋（寫進戰鬥紀錄）
  inc: null,   // 正在挨打：{ el, t }

  // ---------- 查表 ----------
  on() { const r = typeof Explore !== 'undefined' && Explore.run; return !!(r && !r.arena); },
  monEl(id) {
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    if (!d || d.look || d.arena) return 'wu';
    if (EL56.MON[id]) return EL56.MON[id];
    if (d.echo && EL56.MON[d.echo]) return EL56.MON[d.echo];
    const T = d.tags || [];
    if (T.includes('fire')) return 'huo';
    if (T.includes('undead')) return 'mo';
    if (T.includes('plant')) return 'mu';
    if (T.includes('stone')) return 'tu';
    return 'wu';
  },
  res(id) {
    const el = EL56.monEl(id), R = {};
    for (const k of EL56.KEYS) R[k] = 100;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    const boss = !!(d && (d.boss || (d.echo && ENEMIES[d.echo] && ENEMIES[d.echo].boss)));
    if (el !== 'wu') {
      R[el] = boss ? EL56.BOSS_SAME : EL56.K_SAME;
      for (const a in EL56.BEAT) if (EL56.BEAT[a] === el) R[a] = boss ? EL56.BOSS_WEAK : EL56.K_WEAK;
      const bt = EL56.BEAT[el];   // v121：自己剋的屬性；仙魔互剋時那一格已經是弱點，照舊
      if (bt && R[bt] === 100) R[bt] = boss ? EL56.BOSS_BEAT : EL56.K_BEAT;
    }
    const o = EL56.RES[id] || (d && d.echo && EL56.RES[d.echo]);
    if (o && o.base) for (const k of EL56.KEYS) if (R[k] === 100) R[k] = o.base;   // 弱點以外的屬性都略有抵抗
    if (o) for (const k of EL56.KEYS) if (o[k] != null) R[k] = o[k];
    return R;
  },
  k(id, el) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; if (!d || d.look || d.arena) return 1; const v = EL56.res(id)[el || 'wu']; return v == null ? 1 : v / 100; },
  isDmg(s) { return !!(s && (s.type === 'atk' || s.type === 'mag')); },
  skillEl(s) { if (!s || !EL56.isDmg(s)) return null; return EL56.SKILL[s.name] || 'wu'; },
  weaponEl(cid) { const c = typeof G !== 'undefined' && G.companions && G.companions[cid]; return (c && c.weapon && EL56.WEAPON[c.weapon]) || 'wu'; },
  armorEl(cid) { const c = typeof G !== 'undefined' && G.companions && G.companions[cid]; return (c && c.arm && EL56.ARMOR[c.arm]) || 'wu'; },
  // 兵器與技能：同屬性 +10%、相剋 -10%
  syn(cid, s) {
    const w = EL56.weaponEl(cid), e = EL56.skillEl(s);
    if (!e || w === 'wu' || e === 'wu') return 1;
    if (w === e) return EL56.SYN_UP;
    if (EL56.BEAT[w] === e || EL56.BEAT[e] === w) return EL56.SYN_DOWN;
    return 1;
  },
  // 防具：被剋 120%、同屬性 80%
  armK(cid, el) {
    const a = EL56.armorEl(cid);
    if (!el || a === 'wu' || el === 'wu') return 1;
    if (EL56.BEAT[el] === a) return EL56.ARM_WEAK;
    if (el === a) return EL56.ARM_SAME;
    return 1;
  },
  // 這一下用什麼屬性打
  atkOf(id) {
    const c = EL56.cur;
    if (c && c.id === id && c.s && EL56.isDmg(c.s)) return { el: EL56.skillEl(c.s), syn: EL56.syn(id, c.s) };
    return { el: EL56.weaponEl(id), syn: 1 };
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const mark = (k, x, isAdd) => {
    // 戰鬥紀錄：主將那一下的相剋優先
    const nt = k <= 0.05 ? '幾乎沒有作用' : k >= 1.15 ? '剋制' : k <= 0.9 ? '被抵抗' : null;
    if (nt && (!isAdd || !EL56.note)) EL56.note = nt;
    if (E.headless) return;
    let t = null, c = null;
    if (k <= 0.05) { t = '無效'; c = '#b8c0d0'; }
    else if (k >= 1.15) { t = '剋'; c = '#ffb030'; }
    else if (k <= 0.9) { t = '抗'; c = '#9ab0d8'; }
    if (!t) return;
    if (isAdd) E.floaters.push({ x: E.addX(x) + 10, y: 98, text: t, color: c, t: 0 });
    else if (E.floatEnemy) E.floatEnemy(t, c);
  };

  // —— 出手的人和招式 ——
  const md0 = Layers.below('Explore.memberDo', 'v56elem', E);
  Layers.add('Explore.memberDo', 'v56elem', function (id, plan) {
    const keep = EL56.cur;
    EL56.cur = { id, s: plan && plan.kind === 'skill' ? plan.skill : null };
    EL56.note = null;
    try { return md0.apply(this, arguments); } finally { EL56.cur = keep; EL56.note = null; }
  }, E);
  // 「造成 N 點傷害」那一行後面註明相剋
  const lg0 = Layers.below('Explore.log', 'v56elem', E);
  Layers.add('Explore.log', 'v56elem', function (text, cls) {
    if (EL56.note && typeof text === 'string' && /點傷害/.test(text)) {
      const nt = EL56.note; EL56.note = null;
      text = text.replace(/點傷害(（會心！）)?/, (m) => `${m}（${nt}）`);
      arguments[0] = text;
    }
    return lg0.apply(this, arguments);
  }, E);

  // —— 打頭目／主要的敵人：抗性連防禦一起縮放，等於把扣完防禦的傷害乘上倍率 ——
  const he0 = Layers.below('Explore.hitEnemy', 'v56elem', E);
  Layers.add('Explore.hitEnemy', 'v56elem', function (raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b || r.arena) return he0.apply(this, arguments);
    const a = EL56.atkOf(id);
    let kE = EL56.k(b.id, a.el);
    if (b.ph113 && b.ph113.rs && kE < 1) kE = Math.max(0, kE - b.ph113.rs);   // v121：三周目起頭目進第二階段，原本抵抗的屬性再少吃一點（v113phase 的 PH113.RES_UP）
    const f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return he0.apply(this, arguments);
    const d0 = b.def;
    b.def = d0 * f;
    let out;
    try { out = he0.call(this, raw * f, crit, id, o); } finally { b.def = d0; }
    if (out >= 0) mark(kE, b, false);
    return out;
  }, E);
  const ha0 = Layers.below('Explore.hitAdd', 'v56elem', E);
  Layers.add('Explore.hitAdd', 'v56elem', function (x, raw, crit, id, o) {
    const r = E.run;
    if (!x || !r || r.arena) return ha0.apply(this, arguments);
    const a = EL56.atkOf(id), kE = EL56.k(x.id, a.el), f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return ha0.apply(this, arguments);
    const d0 = x.def;
    x.def = d0 * f;
    let out;
    try { out = ha0.call(this, x, raw * f, crit, id, o); } finally { x.def = d0; }
    mark(kE, x, true);
    return out;
  }, E);

  // —— 挨打：先決定打誰，算減傷時把防具的屬性算進去 ——
  const hitBy = (f0, who, sk) => function () {
    const r = E.run;
    if (!r || r.arena || !r.party) return f0.apply(this, arguments);
    const x = who(r); if (!x) return f0.apply(this, arguments);
    const s = sk(x);
    const H = typeof HP42 !== 'undefined' ? HP42 : null;
    let t = s && s.target ? s.target : null, swap = false, p0 = null;
    if (!t && r.hp && H && H.pick) { t = H.pick(r); p0 = H.pick; H.pick = () => t; swap = true; }
    const keep = EL56.inc;
    EL56.inc = t ? { el: EL56.monEl(x.id), t, x } : null;
    try { return f0.apply(this, arguments); }
    finally { EL56.inc = keep; if (swap) H.pick = p0; }
  };
  // 這一下真正打到誰：群體招會輪流換目標（v42skill 每打一個人就換 sk42.target），要看當下那一個人的防具
  const hitNow = (I) => { const s = I.x && I.x.sk42; return (s && s.aoe && s.target) || I.t; };
  const eh0 = Layers.below('Explore.enemyHit', 'v56elem/hitBy', E);
  Layers.add('Explore.enemyHit', 'v56elem/hitBy', hitBy(eh0, (r) => r.battle, (b) => b.sk42 || null), E);
  const aa0 = Layers.below('Explore.addAttack', 'v56elem', E);
  Layers.add('Explore.addAttack', 'v56elem', function (a) { return hitBy(aa0, () => a, (x) => x.sk42 || null).apply(this, arguments); }, E);
  const mi0 = Layers.below('Explore.mitigate', 'v56elem', E);
  Layers.add('Explore.mitigate', 'v56elem', function (dmg) {
    let out = mi0.apply(this, arguments);
    const I = EL56.inc;
    if (I && I.t) out *= EL56.armK(hitNow(I), I.el);
    return out;
  }, E);

  // —— 自動選招：選到的招式被抵抗得太多，就換成別的招式或普攻 ——
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const p = ap0.apply(this, arguments);
      try { return EL56.replan(id, b, r, p) || p; } catch (e) { return p; }
    };
  }
  EL56.replan = function (id, b, r, p) {
    if (!p || !b || !r || r.arena || p.kind !== 'skill' || !EL56.isDmg(p.skill)) return p;
    const s0 = p.skill;
    if (s0.stun || s0.broken || s0.shatter || s0.interrupt || s0.weak) return p;   // 這些是為了效果才出的招
    const live = E.liveAdds ? E.liveAdds(b) : [];
    const tg = E.aimMain ? (E.aimMain(p, b) ? b : E.target(b)) : b;
    const mir = (x) => (E.mirror ? E.mirror(x) : false);
    const f = (s) => EL56.k(tg.id, EL56.skillEl(s)) * EL56.syn(id, s);
    if (f(s0) >= 0.85) return p;
    const qi = E.qiLeft ? E.qiLeft(id, r) : 999;
    const val = (s) => {
      let m = (s.converge && !live.length ? s.converge : (s.mul || 1)) * f(s);
      if (s.aoe) m *= (mir(b) ? 0 : 1) + 0.8 * live.filter((a) => !mir(a)).length;
      return m;
    };
    let best = { p, v: val(s0) };
    for (const s of (Skills.actives(id) || [])) {
      if (!EL56.isDmg(s) || s === s0 || (s.once && b.used && b.used[id + ':' + s.name])) continue;
      if (E.qiCost && qi < E.qiCost(s)) continue;
      const v = val(s);
      if (v > best.v * 1.15) best = { p: { kind: 'skill', skill: s }, v };
    }
    const vb = EL56.k(tg.id, EL56.weaponEl(id));
    if (vb > best.v * 1.15) best = { p: { kind: 'attack' }, v: vb };
    return best.p;
  };
})();

;
// ===== [v56mob.js] 一般妖物的生命攻擊隨等級提高 =====
// ============================================================
//  v56：一般妖物的生命與攻擊隨等級提高
//  （中後期隊伍越來越強，一般妖物原本一兩下就倒；頭目和頭目身邊的小兵不在此列）
//  在 passiveAuras（開打前、排出手順序之前）調整，這時還沒有人出手
// ============================================================
const MOB56 = {
  FROM: 50, SPAN: 70,     // 從 Lv 50 開始，到 Lv 120 封頂
  HP: 0.021, ATK: 0.004,  // 每多一級：生命 +2.1%、攻擊 +0.4%
  mul(L) {
    const x = Math.max(0, Math.min(MOB56.SPAN, (L || 1) - MOB56.FROM));
    return { hp: 1 + MOB56.HP * x, atk: 1 + MOB56.ATK * x };
  },
  apply(x) {
    if (!x || x.mob56) return;
    const m = MOB56.mul(x.L);
    x.hpMax = Math.round(x.hpMax * m.hp); x.hp = Math.round(x.hp * m.hp); x.atk *= m.atk; x.mob56 = true;
  },
};
(function () {
  if (typeof Explore === 'undefined') return;
  const pa0 = Layers.below('Explore.passiveAuras', 'v56mob', Explore);
  Layers.add('Explore.passiveAuras', 'v56mob', function (b) {
    try {
      const r = Explore.run;
      if (b && !b.boss && !b.mob56 && r && !r.arena && !(b.d && b.d.arena)) {
        MOB56.apply(b);
        for (const a of b.adds || []) MOB56.apply(a);
      }
    } catch (e) { Dbg.err(e); }
    return pa0.apply(this, arguments);
  }, Explore);
})();

;
// ===== [v56exp.js] 悟道丹，吃了升一級，還有取得來源 =====
// ============================================================
//  v56：悟道丹（吃了得到經驗，讓夥伴升級快一點）
//  ・效果：服下的人得到「升一級所需」的經驗（畫面上寫「等級 +1」）；等級到頂的人不能吃
//  ・在夥計卡、夜裡的夥伴卡「生命」那一行的「服丹」打開，跟加生命上限的丹藥放在同一個視窗
//  ・來源（EXP56）：
//      頭目倒下（第一次或喚回再打都算）bossRate 的機會掉一顆
//      踢館：八、十、十一、十二月（季冬或御膳房總管）的對手各一顆；戰鬥系、經營系都算
//      節慶：元宵猜燈謎、重陽登高、臘八各一顆（每一輪各一次）
//        v150：元宵的燈謎併進桃溪村市集那一段（story-09 的 v149yuanxiao，頭獎就是悟道丹）；這裡的元宵燈謎只在市集那一段沒演的時候才演（cond）
//      魄商店：50 魄一顆，每一輪最多換 4 顆
//      （一輪全部拿到大約 12 顆；第一版約 17 顆，減了三成）
//  ・經營經驗 ×EXP56.biz（讓不常外出的人也能慢慢升級）
//  ・arena.js、duel.js 結算時看 reward.pill
//  （載入順序：放在 v48gear、v52loot 之後）
// ============================================================
const EXP56 = {
  id: 'wudao',
  bossRate: 0.1,
  shop: { cost: 50, per: 4 },
  duel: { 8: 1, 10: 1, 11: 1, 12: 1 },   // 月份：顆數
  emperor: 1,
  biz: 1.08,                              // 經營經驗的倍率
};

const Exp56 = {
  have() { return (typeof G !== 'undefined' && G && G.potions && G.potions[EXP56.id]) || 0; },
  add(n) { G.potions = G.potions || {}; G.potions[EXP56.id] = (G.potions[EXP56.id] || 0) + n; },
  // 給 n 顆，回傳收穫文字
  give(n) { n = n || 1; Exp56.add(n); return `丹藥「${POTIONS[EXP56.id].name}」×${n}`; },
  full(id) { return State.lv(id) >= State.maxLv(); },
  // 服丹視窗多一段
  section(id) {
    const p = POTIONS[EXP56.id], n = Exp56.have(), full = Exp56.full(id), c = G.companions[id];
    const lv = State.lv(id), pct = full ? 100 : Math.floor(((c && c.exp) || 0) / State.lvNeed(lv) * 100);
    const ic = typeof UI.potionIcon === 'function' ? UI.potionIcon(EXP56.id) : '';
    const badge = typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Tier.potion(EXP56.id)) : '';   // 這裡不放「↻ 會帶到下一輪」的記號
    return `<h3 class="exp56-h">經驗</h3>
      <p class="pill48-now">等級 <b>Lv ${lv}</b>　${full ? '已經到頂' : `經驗 <b>${pct}%</b>`}</p>
      <div class="shop-list pill48-list"><div class="shop-item potion-item pill48-row ${n ? '' : 'none'}">${ic}<div><b>${p.name}</b>${badge}<small>等級 +1・持有 ${n}</small></div>
        <button class="btn sm" data-act="exp56use" data-id="${id}" ${n > 0 && !full ? '' : 'disabled'}>${full ? '到頂' : '服用'}</button></div></div>`;
  },
};
if (typeof window !== 'undefined') window.Exp56 = Exp56;

// —— 丹藥本身 ——
if (typeof POTIONS !== 'undefined') POTIONS[EXP56.id] = { name: '悟道丹', tier: 3, exp56: true, desc: '一位夥伴的等級 +1' };

// —— 圖示：青玉色丹丸，中間一點金光 ——
(function () {
  if (typeof ICON38 === 'undefined' || typeof Icon51 === 'undefined' || !Icon51.renderSpec) return;
  const { star4, fxGlint, renderSpec } = Icon51;
  const spec = [(P) => {
    P.e(12, 12.8, 7.6, 7.6, 'a');
    P.e(12, 12.8, 5.2, 5.2, 'C', true);
    P.e(12, 12.8, 3.8, 3.8, 'a', true);
    star4(P, 12, 12.8, 3.4, 'y');
    P.d(7.6, 7.8, 'w', 2.2, 2.2);
  }, { a: '#62c8b8' }, fxGlint([[15, 1]], '#fff8c0')];
  ICON38['pot:' + EXP56.id] = { canvas: () => renderSpec(spec, 16) };
})();

// —— 踢館的獎勵 ——
(function () {
  if (typeof CHALLENGERS !== 'undefined') for (const m in EXP56.duel) { const ch = CHALLENGERS[m - 1]; if (ch && ch.reward) ch.reward.pill = EXP56.duel[m]; }
  if (typeof EMPEROR !== 'undefined' && EMPEROR.reward) EMPEROR.reward.pill = EXP56.emperor;
})();

// —— 經營經驗稍微多一點 ——
(function () {
  if (typeof State === 'undefined' || !State.bizXpMul || State.bizXpMul.exp56) return;
  const m0 = Layers.below('State.bizXpMul', 'v56exp', State);
  Layers.add('State.bizXpMul', 'v56exp', function () { return m0.apply(this, arguments) * EXP56.biz; }, State);
  State.bizXpMul.exp56 = true;
})();

// —— 頭目倒下：有機會掉一顆 ——
(function () {
  if (typeof Armory === 'undefined' || !Armory.drop) return;
  const d0 = Layers.below('Armory.drop', 'v56exp', Armory);
  Layers.add('Armory.drop', 'v56exp', function (b) {
    const out = d0.apply(this, arguments);
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!b || !b.boss || !r || r.arena || Math.random() >= EXP56.bossRate) return out;
    // v128：怪物圖鑑的掉落格記下悟道丹（原本只給東西、沒記，那一格永遠不會亮）
    try { if (typeof Bestiary !== 'undefined' && Bestiary.rec && ENEMIES[b.id]) { const e = Bestiary.rec(b.id); e.d = e.d || {}; e.d['p:' + EXP56.id] = (e.d['p:' + EXP56.id] || 0) + 1; } } catch (er) { Dbg.err(er); }
    return [out, Exp56.give(1).replace(/×1$/, '')].filter(Boolean).join('、');
  }, Armory);
  if (typeof Bestiary !== 'undefined' && Bestiary.dropList) {
    const l0 = Layers.below('Bestiary.dropList', 'v56exp', Bestiary);
    Layers.add('Bestiary.dropList', 'v56exp', function (id) {
      const out = l0.apply(this, arguments);
      if (ENEMIES[id] && ENEMIES[id].boss && !out.some(x => x.k === 'p:' + EXP56.id)) {
        const at = out.findIndex(x => x.k === 'reward');
        out.splice(at < 0 ? out.length : at, 0, { k: 'p:' + EXP56.id, name: POTIONS[EXP56.id].name, rate: Math.round(EXP56.bossRate * 100) + '%' });
      }
      return out;
    }, Bestiary);
  }
})();

// —— 魄商店 ——
(function () {
  if (typeof PO_SHOP === 'undefined' || PO_SHOP.goods.some(g => g.id === EXP56.id)) return;
  const at = PO_SHOP.goods.findIndex(g => g.id === 'pill');
  PO_SHOP.goods.splice(at < 0 ? PO_SHOP.goods.length : at, 0, {
    id: EXP56.id, cost: EXP56.shop.cost, per: EXP56.shop.per, name: () => POTIONS[EXP56.id].name,
    get icon() { return typeof I38 !== 'undefined' ? I38.img('pot:' + EXP56.id, 18, 'in38') : ''; },
    give: () => Exp56.add(1),
  });
})();

// —— 節慶（每一輪各一次） ——
(function () {
  if (typeof STORY_DAYS === 'undefined' || typeof State === 'undefined') return;
  const dayOf = (m, dd) => { for (let d = 1; d <= 120; d++) if (State.month(d) === m && State.dom(d) === dd) return d; return null; };
  const got = (n) => ['narr', `得到「悟道丹」×${n}（在夥伴卡上點「服丹」使用）`];
  const FEST = [
    // v196：重陽、臘八也一樣，story-11 的 Fest196 演過就不演
    // v150：市集那一段已經給過悟道丹（cookbook.js 記的 festPrize_tangyuan）就不演，免得猜兩次謎、拿兩次獎
    { id: 'exp56_lantern', m: 1, d: 5, n: 1, cond: () => !G.dungeon.flags.festPrize_tangyuan, lines: [
      ['narr', '元宵節，鎮上一早就掛滿了燈謎。藥鋪的掌櫃把頭獎擺在台上，說誰猜中最後一題就歸誰。'],
      ['narr', '最後一題寫著「千里相逢」，打一個字。台下猜了一圈，沒有一個人猜對。'],
      ['player', '「千」字底下疊一個「里」字……是「重」字吧？'],
      ['narr', '掌櫃一拍桌子，把頭獎遞了過來，是一顆用紅紙包著的丹藥。他說這叫悟道丹，是山上青崖觀託他代賣的，練功的人吃了，練起來會快一些。'],
    ] },
    { id: 'exp56_climb', m: 9, d: 9, n: 1, cond: () => !G.dungeon.flags.festPrize_chongyangcake, lines: [
      ['narr', '重陽這天，客棧的人照老規矩上山登高。山頂的青崖觀每年這天都敞開山門，請登高的人進去歇腳喝茶。'],
      ['narr', '觀裡的老道士瞧見你們身上的兵器，問了幾句外出打妖物的事，沒有多說什麼，轉身從丹房拿了一顆丹藥出來。'],
      ['narr', '老道士說：「這是悟道丹。常跟妖物交手的人，打過的仗身體都會記得。吃了它，就能更快變成自己的本事。山下不太平，你們多保重。」'],
    ] },
    { id: 'exp56_laba', m: 12, d: 8, n: 1, cond: () => !G.dungeon.flags.festPrize_labacongee, lines: [
      ['narr', '臘八一早，青崖觀的小道童提著籃子下山，給鎮上幾戶人家送臘八粥，客棧也有一罐。'],
      ['narr', '罐子底下壓著一個小紙包，裡面是一顆悟道丹。小道童一字一字背給你聽：「師父交代，今年在外頭辛苦的人，要多送一份。」'],
    ] },
  ];
  for (const f of FEST) {
    const D = dayOf(f.m, f.d); if (D == null) continue;
    STORY_DAYS.push({ id: f.id, day: D, until: D, cond: f.cond, lines: () => [...f.lines, got(f.n)], now: () => Exp56.add(f.n) });
  }
})();

// —— 服丹視窗、按鈕 ——
(function () {
  if (typeof window === 'undefined') return;
  Boot.onLoad(() => {
    if (typeof Pill48 === 'undefined' || typeof UI === 'undefined') return;
    const any0 = Layers.below('Pill48.any', 'v56exp', Pill48);
    Layers.add('Pill48.any', 'v56exp', function () { return any0.apply(this, arguments) || Exp56.have() > 0; }, Pill48);
    const m0 = Layers.below('Pill48.modal', 'v56exp', Pill48);
    Layers.add('Pill48.modal', 'v56exp', function (id) {
      const um = UI.modal;
      UI.modal = function (html) {
        UI.modal = um;
        const add = Exp56.section(id);
        html += add;   // 視窗底部不放說明文字
        return um.apply(this, [html, ...[].slice.call(arguments, 1)]);
      };
      try { return m0.apply(this, arguments); } finally { UI.modal = um; }
    }, Pill48);
    UI.onAct('exp56use', function (a, ds, _el, next) {
      if (a === 'exp56use') {
        const res = Exp56.use(ds.id);
        if (res && UI.toast) {
          const nm = State.name(ds.id);
          const sk = res.sk.length ? `，學會「${res.sk.map(s => s.name).join('」「')}」` : '';
          UI.toast(res.lv > res.lv0 ? `${nm}服下「悟道丹」，升到 Lv ${res.lv}${sk}` : `${nm}服下「悟道丹」，經驗 +${res.n}`, 'good');
          try { State.saveNow(); } catch (e) { console.error(e); }
          try { UI.refreshView(); } catch (e) { console.error(e); }
        }
        Pill48.modal(ds.id);
        return;
      }
      return next();
    }, 'v56exp.js');
  });
})();

;
// ===== [v65bal.js] 抗定身、中毒、弱化和頭目數值調整（v84 抗性分三段說法，圖鑑和戰鬥都只寫說法、不寫百分比：`Res65.parts… =====
// 用途：抗定身、中毒、弱化和頭目數值調整（v84 抗性分三段說法，圖鑑和戰鬥都只寫說法、不寫百分比：`Res65.partsOf`、`Res65.resHTML`）
// ============================================================
//  v65：戰鬥平衡（照 v63 戰鬥平衡報告，使用者 2026-12-12 決定的版本）
//  ・（v160 作者 2026-12-20 拿掉）晚加入的夥伴原本至少從 75 級開始，現在照各自的加入等級
//  ・瑤光護體：全隊減傷 15% → 12.5%
//  ・輔助型夥伴的回血：乘 0.4／0.45 → 0.5
//  ・堅守：提早補血 +10% → +20%
//  ・甘霖散：全隊各補 25 → 40
//  ・殭屍王生命 -8%（v71 再把生命、攻擊各 -3%）；冥河擺渡人生命、攻擊 +15%；終章五位頭目生命、攻擊 +20%
//  ・最挑隊伍的六隻頭目各多一個小弱點（120%）
//  ・敵人的抗定、抗毒（Res65）；抗定在 explore.js 的定身判斷裡用
//    （v84：抗性說法統一成三級「不會被定住／很難定住／有點難定住」，中毒、弱化同樣三級；圖鑑和戰鬥都只寫說法，不寫百分比）
//  ・悟道丹：不再直接升一級，改成固定經驗 +50；魄商店不限次數
// ============================================================
const BAL65 = {
  yaoWard: 0.875,                   // 瑤光護體：受到的傷害 ×0.875
  supportHeal: 0.5,                 // 輔助型夥伴的回血倍率
  supportHealers: { lian: '藥膳', baizhi: '銀針回春', sunpo: '薑母茶', haire: '潮聲', tiangu: '桂花糖水', huiming: '甘露齋湯' },
  guardHeal: 0.2,                   // 堅守提早補血
  ganlin: 40,                       // 甘霖散每人補多少
  wudaoExp: 50,                     // 悟道丹：固定給多少經驗
  boss: {                           // 頭目的生命、攻擊倍率（乘在原本的數字上）
    lavagolem: { hp: 1.05, atk: 1.05 },     // v71b：熔岩石魔生命、攻擊 +5%（加第四招後太早被打倒；+3% 不夠）
    zombieking: { hp: 0.892, atk: 0.97 },   // v71：再削弱 3%（生命 0.92 → 0.892，攻擊 ×0.97）
    ferrylord: { hp: 1.15, atk: 1.15 },
    shazuo: { hp: 1.2, atk: 1.2 }, shaci: { hp: 1.2, atk: 1.2 }, shalai: { hp: 1.2, atk: 1.2 },
    sisui: { hp: 1.2, atk: 1.2 }, shisuilong: { hp: 1.2, atk: 1.2 },
  },
  // 第二次微調：照「最早穩贏」那一組在 v65 的勝率（30 場）
  // 八成以上的王：攻擊 +5%、生命 +3%；四成以下的王：攻擊 -5%、生命 -3%；中間的不動（燼心地龍 77%、無相鏡主 60%）
  boss2up: ['lavagolem', 'zombieking', 'blackfox', 'colossus', 'swordsoul', 'skywolf', 'halberdsoul', 'xiadragon', 'yandemon', 'guiao', 'qianhui',
    'ferrylord', 'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'wargeneral', 'luanbird', 'deepwhale', 'bellsoul', 'shaci', 'shalai'],
  boss2down: ['shazuo', 'sisui', 'shisuilong'],
  boss2: { up: { hp: 1.03, atk: 1.05 }, down: { hp: 0.97, atk: 0.95 } },
  weak: {                           // 多一個小弱點（%）
    frostfox: { tu: 120 },          // 玄霜木后：土
    luanbird: { tu: 120 },          // 九霄鸞鳥：土（2026-12-23 以前是魔）
    shisuilong: { huo: 120 },       // 蝕歲龍：火
    skyblade: { shui: 120 },        // 天劍遺鋒：水
    ferrylord: { huo: 120 },        // 冥河擺渡人：火
    halberdsoul: { mu: 110 },       // 畫戟戰魂：木
  },
};

// ---------- 敵人的三種異常：定身、中毒、弱化 ----------
// 抗性是「這一下沒中」的機率（0～1）
// ・定身：頭目原本的定身機率再乘上 (1 - 抗定)；一般妖物、小兵原本一定定得住，現在照抗定擲一次
// ・中毒：之後三回合，每回合結束時扣一次血（看出招的人的力道），不看防禦
// ・弱化：到敵人下一次出手為止，攻擊 ×0.8、防禦 ×0.6
// ・比武（踢館）不用這三種抗性，也不會中毒、弱化
const Res65 = {
  // v158（使用者 2026-12-20，定身太強）：殭屍王 0 → 20%，再每隻王照原本的抗定加 10～25 個百分點，
  //   越好定的加越多：加多少 = 25 −（原本 − 15）× 0.3，四捨五入到 1%（天狼星獸 15% 加 25、蝕歲龍 65% 加 10）
  //   原本的表：熔岩石魔 0.3、殭屍王 0、玄尾妖狐 0.2、無名劍魄 0.2、天狼星獸 0.15、流霞蛟王 0.25、偃甲巨像 0.4、畫戟戰魂 0.3、劍心魔 0.3、
  //   玄溟巨鰲 0.4、千悔魘 0.25、燼心地龍 0.4、冥河擺渡人 0.2、玄霜木后 0.35、萬機天樞 0.5、天劍遺鋒 0.35、隕星天狗 0.35、破陣鬼將 0.3、
  //   九霄鸞鳥 0.35、沉淵古鯨 0.45、無相鏡主 0.4、雷閣舊主 0.4、三砂衛 0.5、司歲 0.6、蝕歲龍 0.55（battle-09 BOSS90 照司歲拉到 0.65）、表上沒有的頭目 0.3
  //   抗弱化原本照抗定 ×0.8 算，這次不跟著變：WEAK 寫死成原本的數字
  STUN: {
    lavagolem: 0.51, zombieking: 0.44, blackfox: 0.44, swordsoul: 0.44, skywolf: 0.4, xiadragon: 0.47,
    colossus: 0.58, halberdsoul: 0.51, yandemon: 0.51, guiao: 0.58, qianhui: 0.47,
    emberwyrm: 0.58, ferrylord: 0.44, frostfox: 0.54, tianshu: 0.65, skyblade: 0.54, meteorhound: 0.54,
    wargeneral: 0.51, luanbird: 0.54, deepwhale: 0.61, wuxiang: 0.58, bellsoul: 0.58,
    shazuo: 0.65, shaci: 0.65, shalai: 0.65, sisui: 0.72, shisuilong: 0.75,
  },
  STUN_TAG: { stone: 0.3 },               // 一般妖物：岩石類比較定不住
  STUN_BOSS: 0.51,                        // 表上沒有的頭目（v158：0.3 → 0.51）
  // v159（作者 2026-12-20：異種的定身抗性 +10～30%，照難度和種類）：異種（一般妖物的異種、整種都是異種的劇情妖物）比原本多抗一些
  //   等級：Lv 8 以下 +10%，到 Lv 60 以上 +22%（中間照比例）；種類再加：石頭、機關最難定住，亡者、鬼魂、火其次，野獸、水族、精怪、草木少一點；最多 +30%
  VAR_STUN: { lo: 0.1, span: 0.12, lv0: 8, lv1: 60, max: 0.3, tag: { stone: 0.08, machine: 0.08, undead: 0.06, ghost: 0.05, fire: 0.05, beast: 0.04, aquatic: 0.03, sprite: 0.03, plant: 0.02 } },
  POISON_TAG: { undead: 1, stone: 1, spirit: 1, fire: 0.5 },
  POISON_BOSS: 1, POISON_BOSS_BEAST: 0.5, // 頭目大多不會中毒，野獸類的頭目一半（身上是石頭、屍身的照樣不會中毒）
  POISON: { shisuilong: 1 },              // 個別頭目的抗毒
  // 個別頭目的抗弱（沒寫的照抗定 ×0.8）；v158 起寫死成 v158 以前的抗定 ×0.8，抗定加了也不跟著變
  WEAK: {
    lavagolem: 0.24, zombieking: 0, blackfox: 0.16, swordsoul: 0.16, skywolf: 0.12, xiadragon: 0.2,
    colossus: 0.32, halberdsoul: 0.24, yandemon: 0.24, guiao: 0.32, qianhui: 0.2,
    emberwyrm: 0.32, ferrylord: 0.16, frostfox: 0.28, tianshu: 0.4, skyblade: 0.28, meteorhound: 0.28,
    wargeneral: 0.24, luanbird: 0.28, deepwhale: 0.36, wuxiang: 0.32, bellsoul: 0.32,
    shazuo: 0.4, shaci: 0.4, shalai: 0.4, sisui: 0.48, shisuilong: 0.52,
  },
  WEAK_K: 0.8,
  WEAK_ATK: 0.8, WEAK_DEF: 0.6,           // 弱化時的攻擊、防禦
  PSN_N: 3,                               // 中毒幾回合
  PSN_BOSS_CAP: 0.02,                     // 頭目每回合最多扣生命上限的 2%
  idOf(b) { return b && (b.id || (b.d && b.d.id)); },
  def(b) { const id = Res65.idOf(b); return (typeof ENEMIES !== 'undefined' && id && ENEMIES[id]) || (b && b.d) || (typeof FINAL_ENEMIES !== 'undefined' && id && FINAL_ENEMIES[id]) || null; },
  tags(b) { const d = Res65.def(b); return (b && b.tags) || (d && d.tags) || []; },
  isBoss(b) { const d = Res65.def(b); return !!((b && b.boss) || (d && d.boss)); },
  arena() { return typeof Explore !== 'undefined' && Explore.run && Explore.run.arena; },
  key(b) { const d = Res65.def(b); return (d && d.echo) || Res65.idOf(b); },
  // v160（作者 2026-12-20）：一般妖物各自的抗性表 MOB160 [抗定, 抗毒, 抗弱]、異種另外的覆寫 VAR160 { stun, poison, weak }，
  //   資料在 battle-11 的 v160res。先看異種的覆寫（打的是異種時），再看妖物自己寫的 res65，再看表；都沒有回傳 null（照種類算）
  MOB160: {}, VAR160: {},
  own(b, k) {
    const id = Res65.idOf(b), d = Res65.def(b);
    const V = b && b.el86 && id && Res65.VAR160[id];
    if (V && V[k] != null) return V[k];
    if (d && d.res65 && d.res65[k] != null) return d.res65[k];
    const M = id && (Res65.MOB160[id] || Res65.MOB160[Res65.key(b)]), i = { stun: 0, poison: 1, weak: 2 }[k];   // 頭目的回聲照本尊
    return M && M[i] != null ? M[i] : null;
  },
  stun(b) {
    const own = Res65.own(b, 'stun');
    if (Res65.isBoss(b)) {
      if (own != null) return own;
      const k = Res65.key(b); return Res65.STUN[k] != null ? Res65.STUN[k] : Res65.STUN_BOSS;
    }
    let r = own;
    if (r == null) { r = 0; for (const t of Res65.tags(b)) r = Math.max(r, Res65.STUN_TAG[t] || 0); }
    if (r >= 1) return 1;   // 完全定不住的，異種也一樣
    return Math.min(0.9, r + Res65.varStun(b));   // 異種照舊再多抗一些
  },
  varStun(b) {
    const id = Res65.idOf(b);
    if (!b || !(b.el86 || (id && ELITE86.OWN[id]))) return 0;
    const V = Res65.VAR_STUN, L = Number.isFinite(b.L) ? b.L : 0;
    const k = Math.max(0, Math.min(1, (L - V.lv0) / (V.lv1 - V.lv0)));
    let t = 0; for (const g of Res65.tags(b)) t = Math.max(t, V.tag[g] || 0);
    return Math.min(V.max, Math.round((V.lo + V.span * k + t) * 100) / 100);
  },
  poison(b) {
    const own = Res65.own(b, 'poison');
    if (own != null) return own;
    const T = Res65.tags(b);
    if (Res65.isBoss(b)) {
      const k = Res65.key(b); if (Res65.POISON[k] != null) return Res65.POISON[k];
      return T.includes('beast') && !T.includes('stone') && !T.includes('undead') ? Res65.POISON_BOSS_BEAST : Res65.POISON_BOSS;
    }
    let r = 0; for (const t of T) r = Math.max(r, Res65.POISON_TAG[t] || 0);
    return r;
  },
  weak(b) {
    const own = Res65.own(b, 'weak');
    if (own != null) return own;
    if (!Res65.isBoss(b)) return 0;
    const k = Res65.key(b);
    return Res65.WEAK[k] != null ? Res65.WEAK[k] : Math.round(Res65.stun(b) * Res65.WEAK_K * 100) / 100;
  },
  roll(r) { return r <= 0 || (r < 1 && Math.random() >= r); },
  // v121：三周目起頭目進第二階段（v113phase 的 P.rs），定身、中毒、弱化判定時抗性再加上去（已經不會中招的照舊；圖鑑照原本的說法）
  up(b, v) { const P = b && b.ph113; return P && P.rs && v < 1 ? Math.min(1, v + P.rs) : v; },
  // 頭目：原本的定身機率要乘的倍率
  stunK(b) { return Res65.arena() ? 1 : Math.max(0, 1 - Res65.up(b, Res65.stun(b))); },
  // 一般妖物、小兵：這一下定不定得住
  stunOk(b) { return Res65.arena() || Res65.roll(Res65.up(b, Res65.stun(b))); },
  // 弱化中的攻擊、防禦倍率；小兵出手時順便把弱化用掉
  atkK(x, use) { const w = x && x.wk65; if (w && use) x.wk65 = null; return w ? Res65.WEAK_ATK : 1; },
  defK(x) { return x && x.wk65 ? Res65.WEAK_DEF : 1; },
  spent(b) { if (b) b.wk65 = null; },
  // 招式打中後：中毒、弱化
  afterSkill(s, list, id) {
    if (!s || !(s.psn65 || s.wk65) || Res65.arena() || typeof Explore === 'undefined') return;
    const r = Explore.run; if (!r || !r.battle) return;
    const got = { psn: [], wk: [], psnNo: [], wkNo: [] };
    for (const x of list) {
      if (!x || !(x.hp > 0)) continue;
      if (s.psn65) {
        if (Res65.roll(Res65.up(x, Res65.poison(x)))) {
          const base = id && G.companions[id] ? (s.type === 'mag' ? Explore.mag(id) : Explore.atk(id)) : 0;
          let n = Math.max(1, Math.round(base * (s.psn65.k || 0.25)));
          if (Res65.isBoss(x) && x.hpMax) n = Math.min(n, Math.max(1, Math.round(x.hpMax * Res65.PSN_BOSS_CAP)));
          x.psn65 = { n: Math.max(n, (x.psn65 && x.psn65.left > 0 ? x.psn65.n : 0)), left: s.psn65.rounds || Res65.PSN_N };
          got.psn.push(x.name); Res65.float(x, '中毒', '#80e060');
        } else got.psnNo.push(x.name);
      }
      if (s.wk65) {
        if (Res65.roll(Res65.up(x, Res65.weak(x)))) { x.wk65 = true; got.wk.push(x.name); Res65.float(x, '弱化', '#c090ff'); }
        else got.wkNo.push(x.name);
      }
    }
    const j = (a) => a.join('、');
    if (got.psn.length) Explore.log(`${j(got.psn)}中毒了。`, 'good');
    if (got.psnNo.length && !got.psn.length) Explore.log(`${j(got.psnNo)}沒有中毒。`, 'dim');
    if (got.wk.length) Explore.log(`${j(got.wk)}被弱化了，下一次出手和防備都會變弱。`, 'good');
    if (got.wkNo.length && !got.wk.length) Explore.log(`${j(got.wkNo)}沒有被弱化。`, 'dim');
  },
  float(x, text, color) {
    if (typeof Explore === 'undefined' || Explore.headless) return;
    const b = Explore.run && Explore.run.battle;
    try {
      if (x === b) Explore.floatEnemy(text, color);
      else if (Explore.addX) Explore.floaters.push({ x: Explore.addX(x), y: 100, text, color, t: 0 });
    } catch (e) { Dbg.err(e); }
  },
  // 回合結束：毒發。主將被毒倒了回傳 true
  tick(b, r) {
    if (!b) return false;
    for (const x of [b, ...(b.adds || [])]) {
      SK69.dotTick(b, x);   // 2026-12-30：招式留下的燒傷、螫傷、流血
      const p = x.psn65;
      if (!p || !(x.hp > 0) || x.fled) { if (p && !(x.hp > 0)) x.psn65 = null; continue; }
      const n = Math.min(x.hp, p.n);
      x.hp -= n; p.left--;
      if (x === b) Explore.floatEnemy('-' + n, '#80e060');
      else Res65.float(x, '-' + n, '#80e060');
      Explore.log(`${x.name}毒性發作，失去 ${n} 點生命${p.left > 0 ? '' : '，毒退了'}。`, 'good');
      if (p.left <= 0) x.psn65 = null;
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
    return b.hp <= 0;
  },
  // 血條旁的小標記：綠色毒滴＝中毒，紫色箭頭＝弱化，小火苗＝招式留下的燒傷、螫傷、流血（顏色看是哪一招），金色準星＝露出破綻
  draw(g, x, px, py) {
    if (!x || !(x.hp > 0)) return;
    let ox = px;
    if (x.psn65) {
      g.fillStyle = '#1a1010'; g.fillRect(ox + 1, py - 1, 3, 1); g.fillRect(ox, py, 5, 5);
      g.fillStyle = '#58c040'; g.fillRect(ox + 2, py - 1, 1, 1); g.fillRect(ox + 1, py, 3, 4);
      g.fillStyle = '#b8f090'; g.fillRect(ox + 1, py + 1, 1, 1);
      ox += 7;
    }
    if (x.wk65) {
      g.fillStyle = '#1a1010'; g.fillRect(ox, py - 1, 5, 6);
      g.fillStyle = '#b080f0'; g.fillRect(ox + 2, py, 1, 3); g.fillRect(ox + 1, py + 2, 3, 1); g.fillRect(ox + 2, py + 3, 1, 1);
      ox += 7;
    }
    const D = x.dot69;
    if (D) for (const id in D) {
      g.fillStyle = '#1a1010'; g.fillRect(ox + 1, py - 2, 3, 1); g.fillRect(ox, py - 1, 5, 6);
      g.fillStyle = D[id].c || '#ff9040'; g.fillRect(ox + 2, py - 1, 1, 2); g.fillRect(ox + 1, py + 1, 3, 3);
      g.fillStyle = '#fff0b0'; g.fillRect(ox + 2, py + 2, 1, 2);
      ox += 7;
    }
    if (x.mk105 && x.mk105.v) {
      g.fillStyle = '#1a1010'; g.fillRect(ox, py - 1, 5, 5);
      g.fillStyle = '#ffd860'; g.fillRect(ox + 2, py - 1, 1, 1); g.fillRect(ox + 2, py + 3, 1, 1); g.fillRect(ox, py + 1, 1, 1); g.fillRect(ox + 4, py + 1, 1, 1); g.fillRect(ox + 2, py + 1, 1, 1);
    }
  },
  // v84：抗性分三級（作者 2026-12-13）。圖鑑和戰鬥都只寫說法，不寫百分比
  //   2 完全不受影響（方塊打叉）｜1 很難（塗滿）｜0 有點難（框線）｜-1 沒有抗性
  TXT: { stun: ['有點難定住', '很難定住', '不會被定住'], poison: ['有點難中毒', '很難中毒', '不會中毒'], weak: ['有點難弱化', '很難弱化', '不會被弱化'] },
  tier(r) { return r >= 1 ? 2 : r >= 0.4 ? 1 : r > 0 ? 0 : -1; },
  // [種類, 方塊的字, 說法, 級別, 抗性]，照定身、中毒、弱化排
  partsOf(st, ps, wk) {
    const out = [];
    for (const [k, cls, ch, r] of [['stun', 'stun', '定', st], ['poison', 'psn', '毒', ps], ['weak', 'wk', '弱', wk]]) {
      const t = Res65.tier(r);
      if (t >= 0) out.push([cls, ch, Res65.TXT[k][t], t, r]);
    }
    return out;
  },
  // v160：el86 給 true 是看異種版本（圖鑑的異種頁），L 是異種出沒的樓層等級（沒給就照妖物本身的）
  of(id, el86, L) {
    const d = Res65.def({ id }); if (!d) return null;
    const x = { id, boss: !!d.boss, d, tags: d.tags || [], L: Number.isFinite(L) ? L : d.L, el86: !!el86 };
    return [Res65.stun(x), Res65.poison(x), Res65.weak(x)];
  },
  // v160：戰鬥中用實際的物件算（異種、等級、三周目頭目第二階段多出來的抗性都算進去）
  ofB(b) {
    if (!b || !Res65.def(b)) return null;
    return [Res65.up(b, Res65.stun(b)), Res65.up(b, Res65.poison(b)), Res65.up(b, Res65.weak(b))];
  },
  // 遇敵畫面還沒有戰鬥物件：照遇到的那一隻（等級、是不是異種）先湊一個
  ofSpec(id, L, el86) {
    const d = Res65.def({ id }); if (!d) return null;
    return Res65.ofB({ id, boss: !!d.boss, d, tags: d.tags || [], L: Number.isFinite(L) ? L : d.L, el86: !!el86 });
  },
  // 圖鑑上的描述（純文字）
  resText(id, el86, L) { const v = Res65.of(id, el86, L); return v ? Res65.partsOf(...v).map(p => p[2]).join('，') : ''; },
  // 圖鑑：方塊和說法（不寫百分比，百分比只寫在屬性那一列）
  resHTML(id, el86, L) {
    const v = Res65.of(id, el86, L); if (!v) return '';
    const LV = ['part', '', 'x65'];
    return Res65.partsOf(...v).map(([k, ch, t, lv]) => `<span class="res84"><i class="el56 st65c st65-${k} ${LV[lv]}">${ch}</i>${t}</span>`).join('');
  },
};
// 舊名稱
Res65.stunText = Res65.resText;

// ---------- 會讓敵人中毒、弱化的招式 ----------
const SKILL65 = {
  moyu: {
    '穿雲箭': { rename: '毒萃箭', psn65: { k: 0.4 }, desc: '攻擊 ×2.4，對野獸再 ×1.4；箭頭淬了毒，中箭的敵人會中毒' },
    '連珠箭雨': { mul: 1.3, psn65: { k: 0.25 }, desc: '攻擊 ×1.3，毒箭落向所有敵人，必定命中，中箭的會中毒' },
  },
  hailao: {
    '翻江倒海': { mul: 1.5, wk65: true, desc: '一拳掀起浪頭掃過全場：攻擊 ×1.5，敵人被浪打得站不穩（弱化）；對野獸再 ×1.25、對精靈水妖再 ×1.2' },
  },
  xueshou: {
    '血手印': { psn65: { k: 0.4 }, desc: '一掌按下去，五指印是紅的：攻擊 ×2.3，必定命中；掌上帶毒，被打中的敵人會中毒' },
    '紅麴潑墨': { mul: 1.4, wk65: true, desc: '掌風潑出一片紅霧：攻擊 ×1.4，打中所有敵人，敵人看不清楚（弱化）' },
  },
  yaoguang: {
    '星河倒懸': { wk65: true },   // 2026-12-13 使用者調整：倍率不變（×1.5），打中的敵人弱化一回合
  },
  shenyan: {
    '鐵尺鎖拿': { wk65: true, desc: '攻擊 ×2.2，對野獸殭屍再 ×1.3；鐵尺鎖住敵人手腕（弱化）；比武時鎖住對手手腕，下一招力道 -35%' },
  },
};
// 改名的招式：舊名 → 新名（舊存檔裡練過的等級、看過的招式跟著搬過去）
const RENAME65 = { moyu: { '穿雲箭': '毒萃箭' }, yaoguang: { '七星劍陣': '北斗落星' } };   // 瑤光的七星劍陣改成北斗落星，legends.js 直接用新名字

(function () {
  // —— 夥伴技能 ——
  const eachSkill = (id, fn) => {
    if (typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id]) for (const s of CHAR_SKILLS[id].skills || []) fn(s);
    if (typeof EX_ROLES !== 'undefined' && EX_ROLES[id] && EX_ROLES[id].skill) fn(EX_ROLES[id].skill);
  };
  eachSkill('yaoguang', (s) => {
    if (s.name !== '瑤光護體' || s.bal65) return;
    s.bal65 = true;
    if (s.fx && s.fx.ward) s.fx.ward.all = BAL65.yaoWard;
    if (typeof s.desc === 'string') s.desc = s.desc.replace(/-15%/, `-${Math.round((1 - BAL65.yaoWard) * 1000) / 10}%`);
  });
  for (const id in BAL65.supportHealers) eachSkill(id, (s) => {
    if (s.name !== BAL65.supportHealers[id] || s.type !== 'heal' || s.bal65) return;
    s.bal65 = s.mul; s.mul = Math.max(s.mul || 0, BAL65.supportHeal);
  });

  for (const id in SKILL65) for (const nm in SKILL65[id]) eachSkill(id, (s) => {
    if (s.name !== nm || s.sk65) return;
    const o = SKILL65[id][nm]; s.sk65 = true;
    if (o.mul != null && s.mul != null) s.mul = o.mul;
    if (o.psn65) s.psn65 = o.psn65;
    if (o.wk65) s.wk65 = o.wk65;
    if (o.desc && s.kind) s.desc = o.desc;
    if (o.rename) s.name = o.rename;   // 特效在 v38fx 載入時已經掛在招式上，改名不影響
  });
  // 改名後，用名字查的表也接上新名字
  for (const id in RENAME65) for (const a in RENAME65[id]) {
    const b = RENAME65[id][a];
    if (typeof EL56 !== 'undefined' && EL56.SKILL && EL56.SKILL[a] && !EL56.SKILL[b]) EL56.SKILL[b] = EL56.SKILL[a];
    if (typeof SKI47 !== 'undefined' && SKI47.GLYPH && SKI47.GLYPH[a] && !SKI47.GLYPH[b]) SKI47.GLYPH[b] = SKI47.GLYPH[a];
  }
  // 舊存檔：練過的等級、看過的招式改成新名字
  const migrate = (g) => {
    if (!g) return;
    for (const id in RENAME65) for (const a in RENAME65[id]) {
      const b = RENAME65[id][a];
      const L = g.skLv && g.skLv[id];
      if (L && L[a] != null) { L[b] = Math.max(L[b] || 0, L[a]); delete L[a]; }
      const S = g.skSeen && g.skSeen[id];
      if (Array.isArray(S) && S.includes(a)) { g.skSeen[id] = [...new Set(S.map(n => n === a ? b : n))]; }
    }
  };
  if (typeof State !== 'undefined' && State.load) {
    const ld0 = Layers.below('State.load', 'v65bal', State);
    Layers.add('State.load', 'v65bal', function () { const g = ld0.apply(this, arguments); try { migrate(g); } catch (e) { Dbg.err(e); } return g; }, State);
  }
  if (typeof Cycle !== 'undefined' && Cycle.carry) {
    const cr0 = Layers.below('Cycle.carry', 'v65bal', Cycle);
    Layers.add('Cycle.carry', 'v65bal', function () {
      const C = cr0.apply(this, arguments);
      try {
        if (C && C.comps) for (const id in RENAME65) if (C.comps[id] && Array.isArray(C.comps[id].sk)) C.comps[id].sk = C.comps[id].sk.map(n => RENAME65[id][n] || n);
        if (C && C.skLv) migrate({ skLv: C.skLv });
      } catch (e) { Dbg.err(e); }
      return C;
    }, Cycle);
  }
  try { if (typeof G !== 'undefined' && G) migrate(G); } catch (e) { Dbg.err(e); }

  // —— 戰法、藥 ——
  if (typeof TACTICS !== 'undefined' && TACTICS.guard) TACTICS.guard.heal = BAL65.guardHeal;
  if (typeof POTIONS !== 'undefined' && POTIONS.ganlin) { POTIONS.ganlin.heal = BAL65.ganlin; POTIONS.ganlin.desc = `全隊每人生命 +${BAL65.ganlin}`; }

  // —— 悟道丹：固定經驗 ——
  if (typeof Exp56 !== 'undefined' && typeof EXP56 !== 'undefined') {
    const E = BAL65.wudaoExp;
    Exp56.use = function (id) {
      const c = G.companions[id];
      if (!c || Exp56.have() < 1 || Exp56.full(id)) return null;
      const lv0 = State.lv(id);
      G.potions[EXP56.id] -= 1;
      State.gainExp(id, E);
      const lv = State.lv(id);
      const sk = typeof Skills !== 'undefined' && Skills.newAt ? Skills.newAt(id, lv0, lv) : [];
      return { n: E, lv0, lv, sk };
    };
    const sec0 = Layers.below('Exp56.section', 'v65bal', Exp56);
    Layers.add('Exp56.section', 'v65bal', function () { const h = sec0.apply(this, arguments); return typeof h === 'string' ? h.replace('等級 +1・持有', `經驗 +${E}・持有`) : h; }, Exp56);
    if (typeof POTIONS !== 'undefined' && POTIONS[EXP56.id]) POTIONS[EXP56.id].desc = `一位夥伴的經驗 +${E}`;
    // 魄商店：不限次數
    if (EXP56.shop) EXP56.shop.per = 0;
    if (typeof PO_SHOP !== 'undefined') for (const g of PO_SHOP.goods) if (g.id === EXP56.id) g.per = 0;
  }

  // —— 頭目 ——
  const tune = (e, m) => {
    if (!e || e._bal65) return; e._bal65 = true;
    if (m.hp) e.hp = Math.round((e.hp || 1) * m.hp * 1000) / 1000;
    if (m.atk) e.atk = Math.round((e.atk || 1) * m.atk * 1000) / 1000;
  };
  // 兩張表的倍率相乘，每隻王只乘一次
  const mul = {};
  for (const id in BAL65.boss) mul[id] = Object.assign({ hp: 1, atk: 1 }, BAL65.boss[id]);
  for (const [L, k] of [[BAL65.boss2up, 'up'], [BAL65.boss2down, 'down']]) for (const id of L) {
    const m = mul[id] || (mul[id] = { hp: 1, atk: 1 }), d = BAL65.boss2[k];
    m.hp *= d.hp; m.atk *= d.atk;
  }
  for (const id in mul) {
    const m = mul[id];
    if (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]) tune(FINAL_ENEMIES[id], m);
    if (typeof ENEMIES !== 'undefined' && ENEMIES[id]) tune(ENEMIES[id], m);
  }
  if (typeof EL56 !== 'undefined' && EL56.RES) for (const id in BAL65.weak) EL56.RES[id] = Object.assign(EL56.RES[id] || {}, BAL65.weak[id]);

  // —— 圖鑑：定身、中毒、弱化的難易 ——
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Layers.below('Bestiary.detail', 'v65bal', Bestiary);
    Layers.add('Bestiary.detail', 'v65bal', function (id) {
      const h = bd0.apply(this, arguments);
      try {
        const t = Res65.resHTML(id);
        if (!t || typeof h !== 'string' || !Bestiary.get(id)) return h;
        const at = '<div class="bx-row"><b>出沒</b>';
        return h.includes(at) ? h.replace(at, `<div class="bx-row res65"><b>抗性</b><span class="res84s">${t}</span></div>` + at) : h;
      } catch (e) { return h; }
    }, Bestiary);
  }
})();

// ---------- 戰鬥中的敵人卡：中毒、定身、弱化的抗性，放在「抗」屬性那一組的後面 ----------
// 一個字的小方塊：完全不受影響的打叉，抗得多的塗滿顏色，只抗一部分的只有框線；滑鼠停上去有圖鑑那樣的說明
// 屬性「無效」的也併進「抗」那一組，方塊上打叉
// v160：方塊照戰鬥中的那一隻算（異種多出來的定身抗性也看得到）；遇敵畫面照遇到的那一隻；同夥名字旁也有毒／定／弱方塊
Res65.parts = function (id, el86) { const v = Res65.of(id, el86); return v ? Res65.partsOf(...v) : []; };
Res65.partsB = function (b) { const v = Res65.ofB(b); return v ? Res65.partsOf(...v) : []; };
(function () {
  if (typeof Explore === 'undefined' || typeof document === 'undefined' || !Explore.render) return;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const LV = ['part', '', 'x65'];
  const chipsOf = (P) => P.map(([k, ch, tip, lv]) => `<i class="el56 st65c st65-${k} ${LV[lv]}" data-tip="${esc(tip)}">${ch}</i>`).join('');
  const specParts = (id, L, el86) => { const v = Res65.ofSpec(id, L, el86); return v ? Res65.partsOf(...v) : []; };
  // 同夥：戰鬥中是真的小兵物件；遇敵畫面是 { id, L, el86 } 這種說明
  const addParts = (a, live) => (live ? Res65.partsB(a) : specParts(a.id, a.L, a.el86));
  const rn0 = Layers.below('Explore.render', 'v65bal', Explore);
  Layers.add('Explore.render', 'v65bal', function () {
    const out = rn0.apply(this, arguments);
    try {
      const r = Explore.run; if (!r || r.arena) return out;
      const b = r.battle, en = !b && r.encounter ? r.encounter : null;
      const id = b ? b.id : en && en.spec ? en.spec.id : null;
      if (!id) return out;
      const P = b ? Res65.partsB(b.view110 && b.sel110 ? b.sel110 : b) : specParts(id, en.spec.L, !!(en.opts && en.opts.el86));   // 點了同夥來看（ui-06 Pick110）就照那一隻
      const chips = chipsOf(P);
      const adds = b ? (b.adds || []) : (en.spec.adds || []);
      document.querySelectorAll('.ex-enemy').forEach((box) => {
        // 同夥：名字旁的屬性方塊後面接毒／定／弱（倒下的不標）
        box.querySelectorAll('.ex-adds').forEach((wrap) => {
          [...wrap.querySelectorAll(':scope > .ex-add')].forEach((el, i) => {
            const a = adds[i];
            if (!a || el.classList.contains('down') || el.querySelector('.st160')) return;
            const h = chipsOf(addParts(a, !!b)); if (!h) return;
            const at = el.querySelector('.el56') || el.querySelector('small') || el.querySelector('b');
            if (at) at.insertAdjacentHTML('afterend', `<span class="rs56-g dn st79 st160">${h}</span>`);   // 那一格窄，不寫「抗」字（樣式跟比武的同伴一樣）
          });
        });
        let row = box.querySelector('.rs56-row');
        if (row && row.classList.contains('r65')) return;
        if (!row) {
          if (!P.length) return;
          const hp = box.querySelector(':scope > .ex-hp'), ad = box.querySelector('.ex-adds, .sub');
          if (hp) hp.insertAdjacentHTML('beforebegin', '<div class="rs56-row"></div>');
          else if (ad) ad.insertAdjacentHTML('beforebegin', '<div class="rs56-row"></div>');   // 遇敵畫面沒有生命條
          else return;
          row = box.querySelector('.rs56-row');
        }
        row.classList.add('r65');
        // 屬性「無效」：方塊打叉，搬進「抗」那一組
        let dn = row.querySelector('.rs56-g.dn');
        const zero = row.querySelector('.rs56-g.zero');
        if (zero) {
          const zs = [...zero.querySelectorAll('.el56')];
          zs.forEach((c) => { c.classList.add('x65'); c.setAttribute('data-tip', `${c.textContent}屬性的攻擊對它無效`); });
          if (dn) { zs.forEach((c) => dn.appendChild(c)); zero.remove(); }
          else { zero.classList.remove('zero'); zero.classList.add('dn'); const em = zero.querySelector('em'); if (em) em.textContent = '抗'; dn = zero; }
        }
        if (!chips) return;
        if (dn) dn.insertAdjacentHTML('beforeend', chips);
        else row.insertAdjacentHTML('beforeend', `<span class="rs56-g dn"><em>抗</em>${chips}</span>`);
      });
    } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
})();

;
// ===== [v66replay.js] 錄下頭目戰，在圖鑑裡重播 =====
// ============================================================
//  v66：頭目戰的紀錄與重播
//  ・每次打倒頭目，記下這一場的隊伍：誰上場、等級、兵器／防具／飾品、技能（這一場用了幾次）、
//    每個人打了多少傷害、擊倒／會心／回復／承受／閃避、戰法、回合、用藥
//    → localStorage「yunlai_bossrec_v1」，每隻頭目只留最近一次（key 是 yunlai_ 開頭，會跟著雲端存檔走）
//  ・重播要用的資料放在這台裝置的 IndexedDB（yunlai_replay66）：開打那一刻的存檔（壓縮過的 G）、
//    出發隊伍的狀態、亂數種子、每一拍的亂數狀態、每次出手後的生命，和中途換戰法、用藥的時間點
//  ・圖鑑裡點頭目：下面多一塊「最近一次擊敗」；按「播放這場戰鬥」就換上當時的存檔，
//    用同一套戰鬥程式重打一次。重播時不寫任何存檔；打完或按「結束重播」就換回原本的存檔
//  ・亂數：只有戰鬥邏輯（出手、敵人行動、回合）用種子亂數；畫面、音效、台詞照舊用一般亂數，
//    所以音效開關、快轉與否不影響結果。萬一還是對不上，每一拍把亂數、每次出手後把生命拉回紀錄的值
//  ・只在備料或夜裡（還沒出門）的時候能看
//  ・重播時不檢查成就，也不跳成就通知（存檔被擋住，成就記不下來）
//  ・重播時也不跳「怪物圖鑑裡有寶箱可以打開了」（打倒小兵時圖鑑數量會再跨過一次門檻）
//  ・v121（2026-12-16）：只顯示這一份進度打出來的紀錄。開新遊戲時存檔多一個代號 G.rp66L（State.newGame），
//    進下一輪照舊帶過去（Cycle.onRecord／onApply）；紀錄存的時候記下代號（lin），圖鑑只認代號相同的。
//    以前沒有代號的存檔和紀錄都算 'old'，所以舊存檔照常看得到以前的紀錄
//  （載入順序：放在最後；load 之後 400ms 才包，包在所有模組外層）
// ============================================================

// 種子亂數（mulberry32）
const RNG66 = {
  s: 0,
  next() {
    let t = (RNG66.s = (RNG66.s + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
};

// 重播資料：IndexedDB；打不開時只留在記憶體（重新整理就沒了）
const IDB66 = {
  NAME: 'yunlai_replay66', STORE: 'rp',
  mem: {},
  open() {
    if (IDB66.p) return IDB66.p;
    IDB66.p = new Promise((ok) => {
      try {
        if (typeof indexedDB === 'undefined') return ok(null);
        const q = indexedDB.open(IDB66.NAME, 1);
        q.onupgradeneeded = () => { try { q.result.createObjectStore(IDB66.STORE); } catch (e) { Dbg.err(e); } };
        q.onsuccess = () => ok(q.result);
        q.onerror = () => ok(null);
        q.onblocked = () => ok(null);
      } catch (e) { ok(null); }
    });
    return IDB66.p;
  },
  async put(k, v) {
    IDB66.mem[k] = v;
    const db = await IDB66.open();
    if (!db) return false;
    return new Promise((ok) => {
      try {
        const tx = db.transaction(IDB66.STORE, 'readwrite');
        tx.objectStore(IDB66.STORE).put(v, k);
        tx.oncomplete = () => ok(true);
        tx.onerror = tx.onabort = () => ok(false);
      } catch (e) { ok(false); }
    });
  },
  async get(k) {
    if (IDB66.mem[k]) return IDB66.mem[k];
    const db = await IDB66.open();
    if (!db) return null;
    return new Promise((ok) => {
      try {
        const q = db.transaction(IDB66.STORE, 'readonly').objectStore(IDB66.STORE).get(k);
        q.onsuccess = () => ok(q.result || null);
        q.onerror = () => ok(null);
      } catch (e) { ok(null); }
    });
  },
};

const RP66 = {
  KEY: 'yunlai_bossrec_v1',
  mode: null,          // 'rec' 錄製中｜'play' 重播中｜'done' 重播打完、還沒換回存檔
  lg: 0, vis: 0,       // 正在跑戰鬥邏輯／畫面音效的層數
  n: 0, ti: 0, fi: 0, ii: 0,
  cur: null,           // 錄製中的這一場
  P: null,             // 重播中的那一場
  sum: null,           // 重播中那一場的隊伍紀錄
  real: null,          // 重播前的 { G, phase }
  lock: false,         // 重播中：不寫存檔
  applying: false,     // 正在照紀錄換戰法、用藥
  useD: 0,
  stat: { drift: 0, fix: 0 },
  native: Math.random,
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  on() { return RP66.mode === 'rec' || RP66.mode === 'play'; },
  r1(x) { return Math.round((+x || 0) * 10) / 10; },
  specId(s) { return typeof s === 'string' ? s : Array.isArray(s) ? s[0] : s && s.id; },
  specObj(s) {
    if (typeof s === 'string') return { id: s };
    if (Array.isArray(s)) return { id: s[0], L: s[1] };
    try { return JSON.parse(JSON.stringify(s)); } catch (e) { return { id: s.id, L: s.L }; }
  },
  optsObj(o) {
    const out = {};
    for (const k in (o || {})) {
      if (k === 'loot' || k === 'after') continue;
      const v = o[k];
      if (v == null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') out[k] = v;
    }
    return out;
  },

  // ---------- 隊伍紀錄（localStorage） ----------
  all() { let o = null; try { o = JSON.parse(localStorage.getItem(RP66.KEY) || 'null'); } catch (e) { o = null; } return o && typeof o === 'object' ? o : {}; },
  // 這一份進度的代號（以前的存檔沒有，算 'old'）
  lin() { return (typeof G !== 'undefined' && G && G.rp66L) || 'old'; },
  get(id) { const o = RP66.all()[id]; return o && o.party && (o.lin || 'old') === RP66.lin() ? o : null; },
  save(id, s) { const o = RP66.all(); o[id] = s; try { localStorage.setItem(RP66.KEY, JSON.stringify(o)); } catch (e) { Dbg.err(e); } },

  // ---------- 隊伍狀態的複本 ----------
  runJSON(r) {
    const seen = new WeakSet(), skip = { area: 1, battle: 1, encounter: 1, log: 1, pendingFight: 1, came: 1 };
    return JSON.stringify(r, function (k, v) {
      if (this === r && skip[k]) return undefined;
      if (typeof v === 'function') return undefined;
      if (v && typeof v === 'object') {
        if (typeof Node !== 'undefined' && v instanceof Node) return undefined;
        if (seen.has(v)) return undefined;
        seen.add(v);
      }
      return v;
    });
  },
  mkRun(s) {
    let r; try { r = JSON.parse(s); } catch (e) { return null; }
    const area = r && typeof DUNGEONS !== 'undefined' ? DUNGEONS[r.areaId] : null;
    if (!area || !area.floors || !area.floors[r.fi]) return null;
    Object.assign(r, { area, battle: null, encounter: null, pendingFight: null, over: false, fast: false, log: [], came: null, rp66: true });
    if (r.hp && typeof HP42 !== 'undefined') {   // v42c：綜合體力是算出來的值
      delete r.pool; delete r.pool0;
      Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
      Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
    }
    return r;
  },

  // ---------- 錄製 ----------
  isBossFight(spec, r) {
    const id = RP66.specId(spec), d = id && typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    return !!(d && d.boss && !d.arena && r && !r.arena && !r.rp66 && !Explore.headless && typeof document !== 'undefined');
  },
  begin(r, spec, opts) {
    let gz;
    try { const g = Object.assign({}, G); delete g.journal; gz = Pack.zip(JSON.stringify(g)); } catch (e) { return; }
    const seed = (RP66.native.call(Math) * 4294967296) | 0;
    RP66.cur = {
      v: 1, id: RP66.specId(spec), seed, gz, run: RP66.runJSON(r), spec: RP66.specObj(spec), opts: RP66.optsObj(opts),
      T: [], F: [], I: [], tac0: G.tactic || 'balanced', used: {}, t0: Date.now(), r,
    };
    RP66.mode = 'rec';
    RP66.reset(seed);
  },
  reset(seed) { RP66.n = RP66.ti = RP66.fi = RP66.ii = 0; RNG66.s = seed | 0; RP66.stat = { drift: 0, fix: 0 }; },
  drop() { RP66.cur = null; if (RP66.mode === 'rec') RP66.mode = null; },
  used(id, name) { const u = RP66.cur.used[id] || (RP66.cur.used[id] = {}); u[name] = (u[name] || 0) + 1; },
  input(op, v) { if (RP66.mode === 'rec' && RP66.cur) RP66.cur.I.push({ k: RP66.n, op, v }); },
  // 打贏了：存隊伍紀錄與重播資料
  finish() {
    const C = RP66.cur, r = Explore.run, b = r && r.battle;
    RP66.mode = null; RP66.cur = null;
    if (!C || !b || r !== C.r || b.id !== C.id) return;
    try {
      const s = b.st42 || {};
      const N = (o, id) => Math.round((o || {})[id] || 0);
      const rid = Date.now().toString(36) + RP66.native.call(Math).toString(36).slice(2, 7);
      const f = r.area.floors[r.fi];
      const party = r.party.map((id) => {
        const c = G.companions[id] || {};
        let sk = [];
        try { sk = Skills.list(id).filter((x) => x && (id === 'player' || Skills.ok(id, x))).map((x) => [x.name, typeof Soul !== 'undefined' && Soul.lv ? Soul.lv(id, x.name) : 1]); } catch (e) { sk = []; }
        return {
          id, name: State.name(id), lv: State.lv(id), w: c.weapon || null, a: c.arm || null, t: c.acc || null, sk, used: C.used[id] || {},
          dealt: N(s.dealt, id), kills: N(s.kills, id), crit: N(s.crit, id), heal: N(s.heal, id), hitOn: N(s.hitOn, id), dodge: N(s.dodge, id),
          hp: r.hp ? Math.max(0, Math.round(r.hp[id] || 0)) : null, hpMax: r.hpMax ? Math.round(r.hpMax[id] || 0) : null, down: !!(r.down && r.down[id]),
        };
      });
      RP66.save(b.id, {
        v: 1, rid, lin: RP66.lin(), id: b.id, t: Date.now(), cycle: G.cycle || 1, day: G.day, date: State.dateStr(G.day), area: r.area.name, floor: f ? f.name : '', fi: r.fi,
        L: b.L, adds: (b.adds || []).map((a) => a.name), rounds: b.round || 1, potions: s.potions || 0, tac0: C.tac0, tac: G.tactic || 'balanced',
        secs: Math.round((Date.now() - C.t0) / 1000), party,
      });
      IDB66.put(b.id, { v: 1, rid, id: b.id, seed: C.seed, gz: C.gz, run: C.run, spec: C.spec, opts: C.opts, T: C.T, F: C.F, I: C.I, tac0: C.tac0 });
    } catch (e) { console.error(e); }
  },

  // ---------- 每一拍：亂數狀態 ----------
  check() {
    if (RP66.mode === 'rec') RP66.cur.T.push(RNG66.s);
    else if (RP66.mode === 'play') {
      const v = RP66.P.T[RP66.ti];
      if (v != null) { if (v !== RNG66.s) RP66.stat.drift++; RNG66.s = v; }
    }
    RP66.ti++;
  },
  // ---------- 每次出手後：雙方的生命 ----------
  fp() {
    const r = Explore.run, b = r && r.battle;
    if (!b) return 0;
    const f = RP66.r1;
    return [
      [f(b.hp), b.stun ? 1 : 0, b.charging ? 1 : 0],
      (b.adds || []).map((a) => [f(a.hp), a.fled ? 1 : 0, a.stun ? 1 : 0]),
      r.party.map((id) => [f(r.hp ? r.hp[id] : 0), r.down && r.down[id] ? 1 : 0, f(r.qi ? r.qi[id] : 0)]),
      f(r.pool),
    ];
  },
  fix(w) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !w) return;
    const [B, A, M, pool] = w;
    b.hp = B[0]; b.stun = !!B[1]; b.charging = !!B[2];
    (b.adds || []).forEach((a, i) => { const x = A[i]; if (!x) return; a.hp = x[0]; a.fled = !!x[1]; a.stun = !!x[2]; });
    r.party.forEach((id, i) => {
      const x = M[i]; if (!x) return;
      if (r.hp) { r.hp[id] = x[0]; if (r.down) { if (x[1]) r.down[id] = true; else delete r.down[id]; } }
      if (r.qi) r.qi[id] = x[2];
    });
    if (!r.hp) r.pool = pool;
  },
  after() {
    if (RP66.mode === 'rec') RP66.cur.F.push(RP66.fp());
    else if (RP66.mode === 'play') {
      const w = RP66.P.F[RP66.fi];
      if (w) { const h = RP66.fp(); if (h && JSON.stringify(h) !== JSON.stringify(w)) { RP66.stat.fix++; RP66.fix(w); } }
    }
    RP66.fi++;
  },
  // ---------- 中途換戰法、用藥 ----------
  feed() {
    const I = RP66.P.I || [];
    while (RP66.ii < I.length && I[RP66.ii].k <= RP66.n) RP66.apply(I[RP66.ii++]);
  },
  apply(x) {
    RP66.applying = true;
    try {
      if (x.op === 'tactic') Explore.act('tactic', { v: x.v });
      else if (x.op === 'bag' && typeof Bag39 !== 'undefined') Bag39.use(x.v);
      else if (x.op === 'brew' && typeof Brew !== 'undefined') Brew.use(x.v);
    } catch (e) { console.error(e); } finally { RP66.applying = false; }
  },
  // 戰鬥邏輯的一段（ck：這裡是一拍的開頭）
  call(f0, self, args, ck) {
    if (RP66.on()) {
      if (RP66.mode === 'play') RP66.feed();
      RP66.n++;
      if (ck) RP66.check();
    }
    RP66.lg++;
    try { return f0.apply(self, args); } finally { RP66.lg--; }
  },

  // ---------- 重播 ----------
  canNow() {
    if (typeof Game === 'undefined' || !G || RP66.mode || RP66.real) return false;
    if (!(Game.phase === 'prep' || Game.phase === 'night')) return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    const dl = document.getElementById('dialog');
    return !(dl && dl.classList.contains('show'));
  },
  async play(id) {
    const sum = RP66.get(id);
    if (!sum || RP66.mode || RP66.real) return;
    if (!RP66.canNow()) { UI.toast('現在不能看重播。等備料的時候，或夜裡還沒出門的時候再來。', 'bad'); return; }
    const pk = await IDB66.get(id);
    if (!pk || pk.rid !== sum.rid) { UI.toast('這台裝置上沒有這一場的重播', 'bad'); return; }
    if (!RP66.canNow()) return;
    let g = null;
    try { g = JSON.parse(Pack.unzip(pk.gz)); } catch (e) { g = null; }
    if (!g || !g.companions) { UI.toast('這一場的重播壞掉了，沒辦法播放', 'bad'); return; }
    g.journal = { days: {} };
    g.exSpeed = G.exSpeed;   // 節奏照現在的設定
    UI.closeModal();
    RP66.real = { G, phase: Game.phase };
    RP66.lock = true;
    G = g;   // eslint-disable-line no-global-assign
    RP66.syncG();
    const r = RP66.mkRun(pk.run);
    if (!r || !pk.spec || !ENEMIES[pk.spec.id]) { RP66.restore(); UI.toast('這一場的重播放不了，地圖或頭目對不上', 'bad'); return; }
    RP66.P = pk; RP66.sum = sum; RP66.mode = 'play';
    RP66.reset(pk.seed);
    RP66.clearFx();
    Explore.run = r;
    Game.phase = 'explore';
    document.body.classList.add('rp66');
    RP66.bar(sum);
    Explore.log(`—— 重播：第 ${sum.cycle} 周目・${sum.date} ——`, 'floor');
    try { Explore.render(); } catch (e) { console.error(e); }
    try { Explore.startBattle(pk.spec, Object.assign({}, pk.opts)); }
    catch (e) { console.error(e); RP66.stop(false); UI.toast('重播到一半出了錯，先停下來', 'bad'); }
  },
  syncG() {
    try { if (typeof Gender !== 'undefined' && Gender.apply) Gender.apply(G); } catch (e) { Dbg.err(e); }
    try { if (typeof Heaven !== 'undefined' && Heaven.sync) Heaven.sync(); } catch (e) { Dbg.err(e); }
  },
  restore() {
    const R = RP66.real; RP66.real = null;
    if (R) { G = R.G; Game.phase = R.phase; }   // eslint-disable-line no-global-assign
    RP66.syncG();
    RP66.lock = false;
  },
  clearFx() {
    const E = Explore;
    E.floaters = []; E.parts = []; E.anim = {}; E.speechQ = [];
    E.shake = 0; E.hitStop = 0; E.slowmo = 0; E.flashT = 0; E.fade = 1; E.lastFoes = null; E.castSeq = 0;
    if (Array.isArray(E.sparks)) E.sparks = [];
    if (Array.isArray(E.sfx)) E.sfx = [];
  },
  // 重播打完（won：照紀錄打贏了；false／null：對不上，提早停下）
  endPlay(won) {
    const r = Explore.run, b = r && r.battle;
    RP66.mode = 'done';
    if (r && b) {
      r.battle = null;
      Explore.lastFoes = b;
      if (won) {
        Explore.liveAdds(b).forEach((a) => { a.fled = true; });
        Explore.anim.enemyDie = EX_DIE_FADE;
        Explore.anim.dying = { id: b.id, elite: b.elite };
        End249.begin(b);
        try { Explore.emit('ko', { boss: b.boss }); Explore.emit('win', { boss: b.boss }); } catch (e) { Dbg.err(e); }
        try { Explore.mon(b.id, 'die'); } catch (e) { Dbg.err(e); }
        try { if (typeof Win55 !== 'undefined' && Win55.koCard) Win55.koCard(b); } catch (e) { Dbg.err(e); }
        const t = `擊退了${b.name}！`;
        Explore.log(t, 'good');
        const fl = document.querySelector('#feed .feed-log');
        if (fl) { fl.insertAdjacentHTML('beforeend', `<div class="exl good">${RP66.esc(t)}</div>`); const fd = document.getElementById('feed'); if (fd) fd.scrollTop = fd.scrollHeight; }
      }
    }
    clearTimeout(RP66.endT);
    RP66.endT = setTimeout(() => RP66.endCard(won, b), won ? Math.max(1600, End249.rest() * 1000 + 500) : 500);   // v249：等倒下的動作演完
  },
  endCard(won, b) {
    if (!RP66.real) return;
    const S = RP66.sum || {}, id = S.id;
    const nm = b ? b.name : ((ENEMIES[id] || {}).name || '');
    const msg = won ? `打到第 ${b ? b.round : S.rounds} 回合，擊退了${nm}。` : '這一場沒辦法照原樣重演，重播就停在這裡。';
    UI.modal(`<h2>重播結束</h2><p>${RP66.esc(msg)}</p>`, [
      { text: '再看一次', fn: () => { RP66.stop(false); RP66.play(id); } },
      { text: '返回圖鑑', cls: 'primary', fn: () => RP66.stop(true) },
    ], { noClose: true, cls: 'rp66-end' });
  },
  stop(reopen = true) {
    if (!RP66.real) return;
    const id = RP66.P && RP66.P.id;
    const r = Explore.run;
    if (r) { r.over = true; r.battle = null; }
    Explore.run = null;
    RP66.mode = null; RP66.P = null; RP66.sum = null;
    clearTimeout(RP66.endT);
    RP66.clearFx();
    if (UI.dlg) { UI.dlg = null; const dl = document.getElementById('dialog'); if (dl) { dl.classList.remove('show'); dl.innerHTML = ''; } }
    UI.closeModal();
    RP66.restore();
    document.body.classList.remove('rp66');
    const bar = document.getElementById('rp66bar'); if (bar) bar.remove();
    try { UI.refreshView(); } catch (e) { console.error(e); }
    try { if (Game.phase === 'prep' && UI.renderFeedPrep) UI.renderFeedPrep(); } catch (e) { Dbg.err(e); }
    if (reopen && id && typeof Bestiary !== 'undefined') Bestiary.open(id);
  },
  // 頂端列換成重播的標題
  bar(S) {
    let el = document.getElementById('rp66bar');
    if (!el) {
      el = document.createElement('div'); el.id = 'rp66bar';
      const top = document.getElementById('topbar');
      if (top && top.parentNode) top.parentNode.insertBefore(el, top); else document.body.prepend(el);
    }
    const nm = (ENEMIES[S.id] || {}).name || '';
    el.innerHTML = `<span class="rp66-tag">重播</span><span class="rp66-t"><b>${RP66.esc(nm)}</b><small>第 ${S.cycle} 周目・${RP66.esc(S.date)}・${RP66.esc(S.area)}${S.floor ? ' ' + RP66.esc(S.floor) : ''}</small></span><button class="btn sm" data-act="rp66stop">結束重播</button>`;
  },

  // ---------- 圖鑑 ----------
  html(id) {
    const S = RP66.get(id);
    if (!S) return '';
    const esc = RP66.esc;
    const total = S.party.reduce((a, m) => a + (m.dealt || 0), 0);
    const max = Math.max(1, ...S.party.map((m) => m.dealt || 0));
    const TN = (k) => (typeof TACTICS !== 'undefined' && TACTICS[k] ? TACTICS[k].name : k);
    const gearIc = (key, tip) => `<span class="rp66-gi" title="${esc(tip)}">${typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(key, 20, '') : esc(tip)}</span>`;
    const rows = S.party.map((m) => {
      const nm = G && G.companions && G.companions[m.id] ? State.name(m.id) : m.name;
      const pic = typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[m.id] ? `<img class="pt small" src="${portraitURL(LOOKS[m.id], 2)}" alt="">` : '';
      const gear = [['w', m.w, typeof WEAPONS !== 'undefined' ? WEAPONS : null, '兵器'], ['a', m.a, typeof ARMORS !== 'undefined' ? ARMORS : null, '防具'], ['t', m.t, typeof TRINKETS !== 'undefined' ? TRINKETS : null, '飾品']]
        .filter(([, k, T]) => k && T && T[k]).map(([p, k, T, label]) => gearIc(p + ':' + k, `${label}「${T[k].name}」`)).join('');
      const sk = (m.sk || []).map(([n0, lv]) => {
        const n = (typeof RENAME65 !== 'undefined' && RENAME65[m.id] && RENAME65[m.id][n0]) || n0;   // 舊紀錄裡改過名的招式
        const s = typeof SKI47 !== 'undefined' && SKI47.find ? SKI47.find(m.id, n) : null;
        const u = (m.used || {})[n0] || (m.used || {})[n] || 0;
        const ic = s ? SKI47.img(s, m.id, 22) : '';
        return `<span class="rp66-sk ${u ? 'used' : ''}" title="${esc(n)}${lv > 1 ? `（Lv ${lv}）` : ''}${u ? `，這一場用了 ${u} 次` : '，這一場沒用到'}">${ic || `<em>${esc(n)}</em>`}${u ? `<i>×${u}</i>` : ''}</span>`;
      }).join('');
      const d = m.dealt || 0, share = total ? Math.round(d / total * 100) : 0;
      const chips = [['擊倒', m.kills, 'kills'], ['會心', m.crit, 'crit'], ['回復', m.heal, 'heal'], ['承受', m.hitOn, 'hitOn'], ['閃避', m.dodge, 'dodge']]
        .filter((x) => x[1] > 0).map(([k, v, ic]) => `<span>${typeof Sum55 !== 'undefined' && Sum55.img ? Sum55.img(ic) : ''}${k} <b>${v}</b></span>`).join('');
      const hp = m.down ? '<span class="rp66-down">倒下</span>' : m.hp != null && m.hpMax ? `<span class="rp66-hp">生命 ${m.hp}/${m.hpMax}</span>` : '';
      return `<div class="bt42-m rp66-m">${pic}<div class="bt42-mb">
        <div class="bt42-l1"><b>${esc(nm)}<small class="rp66-lv">Lv ${m.lv}</small></b><span class="bt42-dmg">傷害 <b>${d}</b>${total ? `<small>${share}%</small>` : ''}</span></div>
        <div class="bt42-bar"><i style="width:${(d / max * 100).toFixed(1)}%"></i></div>
        <div class="rp66-kit">${gear ? `<span class="rp66-gear">${gear}</span>` : ''}<span class="rp66-sks">${sk}</span>${hp}</div>
        ${chips ? `<div class="bt42-chips">${chips}</div>` : ''}</div></div>`;
    }).join('');
    const tac = S.tac0 && S.tac && S.tac0 !== S.tac ? `戰法「${TN(S.tac0)}」，中途換成「${TN(S.tac)}」` : `戰法「${TN(S.tac || S.tac0)}」`;
    const foot = [tac, `打了 ${S.rounds} 回合`, S.potions ? `用了 ${S.potions} 次藥` : '沒有用藥'].join('・');
    const where = `第 ${S.cycle} 周目・${esc(S.date)}・${esc(S.area)}${S.floor ? ` ${esc(S.floor)}` : ''}`;
    const can = RP66.canNow();
    return `<div class="rp66" data-rp66="${esc(id)}">
      <div class="rp66-h"><b>最近一次擊敗</b><small>${where}</small></div>
      <div class="rp66-sub">頭目 Lv ${S.L}${S.adds && S.adds.length ? `，身邊帶著${esc(S.adds.join('、'))}` : ''}</div>
      <div class="bt42-ms rp66-ms">${rows}</div>
      <div class="rp66-foot">${foot}</div>
      <div class="rp66-btns"><button class="btn primary rp66-play" data-act="rp66play" data-id="${esc(id)}" ${can ? '' : 'disabled'}>▶ 播放這場戰鬥</button><small class="rp66-note">${can ? '' : '營業、外出的時候不能看重播。'}</small></div>
    </div>`;
  },
  // 這台裝置有沒有這一場的重播
  probe(id) {
    const el = document.querySelector(`.rp66[data-rp66="${id}"]`);
    const S = RP66.get(id);
    if (!el || !S) return;
    IDB66.get(id).then((pk) => {
      if (pk && pk.rid === S.rid) return;
      const btn = el.querySelector('.rp66-play'), note = el.querySelector('.rp66-note');
      if (btn) btn.disabled = true;
      if (note) note.textContent = '這台裝置上沒有這一場的重播。';
    });
  },
  sticky() {
    const w = document.getElementById('bx-detail-wrap');
    if (w) w.classList.toggle('rp66-static', !!w.querySelector('.rp66'));
  },
};

// 戰鬥邏輯裡用種子亂數，其他地方照舊
Math.random = function () {
  return (RP66.mode === 'rec' || RP66.mode === 'play') && RP66.lg > 0 && RP66.vis === 0 ? RNG66.next() : RP66.native.call(Math);
};

// 重播時不寫存檔
(function () {
  const S = typeof Storage !== 'undefined' && Storage.prototype;
  if (!S) return;
  const si0 = S.setItem, ri0 = S.removeItem;
  S.setItem = function (k) { if (RP66.lock && /^yunlai/.test(String(k))) return; return si0.apply(this, arguments); };
  S.removeItem = function (k) { if (RP66.lock && /^yunlai/.test(String(k))) return; return ri0.apply(this, arguments); };
})();

// ============================================================
//  掛上去（等其他模組都包好了再包，才會在最外層）
// ============================================================
RP66.install = function () {
  if (RP66.installed || typeof Explore === 'undefined') return;
  RP66.installed = true;
  const E = Explore;
  const wrap = (obj, k, mk) => { Layers.wrapAny(obj, k, 'v66replay/wrap', mk); };
  const visWrap = (f) => {
    if (typeof f !== 'function' || f._v66) return f;
    const w = function () { RP66.vis++; try { return f.apply(this, arguments); } finally { RP66.vis--; } };
    for (const k of Object.keys(f)) { try { w[k] = f[k]; } catch (e) { Dbg.err(e); } }
    w._v66 = true;
    return w;
  };

  // —— 畫面、音效：一律用一般亂數 ——
  // （say／dialog 不包：沒有台詞時會當場呼叫後續，後續可能是戰鬥邏輯）
  for (const k of ['windup', 'impact', 'render', 'cast', 'callout', 'float', 'floatEnemy', 'burst', 'hitSpark', 'wardFlash', 'passiveAuras', 'wallFloat', 'mon', 'spawnFx']) {
    Layers.wrap(E, 'Explore', k, 'v66replay/vis', visWrap);
  }
  if (typeof E.emit === 'function') { const w = visWrap(E.emit); w._sfx = true; E.emit = w; }   // v25sfx：帶 _sfx 的不會再被包一層
  if (typeof UI !== 'undefined') for (const k of ['toast', 'renderTop', 'modal']) Layers.wrap(UI, 'UI', k, 'v66replay/vis', visWrap);
  // 重播打完、等結束視窗的那一下：不要把探索的按鈕畫回來
  wrap(E, 'render', (f0) => function () { if (RP66.mode === 'done' && E.run && E.run.rp66) return; return f0.apply(this, arguments); });
  const visObj = (name) => {
    let o = null; try { o = Function(`return typeof ${name} !== 'undefined' ? ${name} : null`)(); } catch (e) { o = null; }
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch (e) { continue; } if (typeof v === 'function' && !v._v66) { try { o[k] = visWrap(v); } catch (e) { Dbg.err(e); } } }
  };
  ['Sfx', 'Synth', 'BGM', 'Voice41', 'Mfx39', 'Pose39', 'Move44'].forEach(visObj);   // Move44：刀光只在正常速度畫，不能吃種子亂數

  // —— 戰鬥邏輯：種子亂數；每一拍記亂數狀態、每次出手後記生命 ——
  const root = (k, ck, post) => wrap(E, k, (f0) => function () {
    const out = RP66.call(f0, this, arguments, ck);
    if (post && RP66.on()) RP66.after();
    return out;
  });
  wrap(E, 'startBattle', (f0) => function (spec, opts) {
    if (RP66.mode === 'rec') RP66.drop();
    if (!RP66.mode && RP66.isBossFight(spec, E.run)) RP66.begin(E.run, spec, opts || {});
    return RP66.call(f0, this, arguments, true);
  });
  root('round', true); root('turnStep', true); root('roundEnd', true); root('memberAct', false);
  root('enemyMain', false, true); root('addAttack', false, true);
  wrap(E, 'memberDo', (f0) => function (id, plan) {
    if (RP66.mode === 'rec' && plan && plan.kind === 'skill' && plan.skill && plan.skill.name) RP66.used(id, plan.skill.name);
    const out = RP66.call(f0, this, arguments, false);
    if (RP66.on()) RP66.after();
    return out;
  });
  for (const k of ['hitEnemy', 'hitAdd', 'enemyHit', 'dodged', 'buildOrder']) wrap(E, k, (f0) => function () {
    RP66.lg++;
    try { return f0.apply(this, arguments); } finally { RP66.lg--; }
  });
  // 打了三十回合還分不出勝負
  wrap(E, 'roundEnd', (f0) => function () {
    const r = E.run, out = f0.apply(this, arguments);
    if (r && !r.battle && !r.over) { if (RP66.mode === 'rec') RP66.drop(); else if (RP66.mode === 'play') RP66.endPlay(null); }
    return out;
  });
  // 打贏：錄製中就存起來；重播中就收尾
  wrap(E, 'win', (f0) => function () {
    if (RP66.mode === 'play') return RP66.endPlay(true);
    if (RP66.mode === 'done') return;
    if (RP66.mode === 'rec') RP66.finish();
    return f0.apply(this, arguments);
  });
  wrap(E, 'defeat', (f0) => function () {
    if (RP66.mode === 'play') return RP66.endPlay(false);
    if (RP66.mode === 'done') return;
    if (RP66.mode === 'rec') RP66.drop();
    return f0.apply(this, arguments);
  });
  wrap(E, 'finish', (f0) => function () {
    if (E.run && E.run.rp66) return;
    if (RP66.mode === 'rec') RP66.drop();
    return f0.apply(this, arguments);
  });
  wrap(E, 'close', (f0) => function () { if (E.run && E.run.rp66) return; return f0.apply(this, arguments); });
  // 成就：重播時 G 是錄的那一刻的存檔，存檔也被擋住，成就記不下來，同一個成就會每隔幾秒重跳一次。重播時不檢查、不給
  if (typeof Achv !== 'undefined') {
    wrap(Achv, 'check', (f0) => function () { if (RP66.real) return []; return f0.apply(this, arguments); });
    wrap(Achv, 'give', (f0) => function () { if (RP66.real) return false; return f0.apply(this, arguments); });
  }
  // 圖鑑寶箱：重播時打倒小兵，圖鑑數量會從錄的那一刻再跨過一次門檻，又跳「怪物圖鑑裡有寶箱可以打開了」。重播時不通知
  if (typeof Chest42 !== 'undefined') wrap(Chest42, 'notify', (f0) => function () { if (RP66.real) return; return f0.apply(this, arguments); });

  // —— 中途換戰法、用藥：錄下來；重播時照紀錄做，玩家不能動 ——
  const watching = () => (RP66.mode === 'play' || RP66.mode === 'done') && !RP66.applying && E.run && E.run.rp66;
  wrap(E, 'act', (f0) => function (op, ds) {
    if (watching()) {
      if (op === 'speed' || op === 'fast') return f0.apply(this, arguments);
      if (op === 'tactic') UI.toast('重播的時候不能換戰法', '');
      return;
    }
    if (RP66.mode === 'rec' && op === 'tactic' && E.run && E.run.battle && ds) RP66.input('tactic', ds.v);
    return f0.apply(this, arguments);
  });
  const useWrap = (obj, op) => wrap(obj, 'use', (f0) => function (k) {
    if (watching()) { UI.toast('重播的時候不能用藥', ''); return false; }
    const top = RP66.useD === 0, n = RP66.n;
    RP66.useD++;
    let out;
    try { out = f0.apply(this, arguments); } finally { RP66.useD--; }
    if (out && top && RP66.mode === 'rec' && RP66.cur && E.run && E.run.battle) RP66.cur.I.push({ k: n, op, v: k });
    return out;
  });
  if (typeof Bag39 !== 'undefined') useWrap(Bag39, 'bag');
  if (typeof Brew !== 'undefined') useWrap(Brew, 'brew');

  // —— 重播中不存檔 ——
  if (typeof State !== 'undefined') for (const k of ['save', 'write']) wrap(State, k, (f0) => function () { if (RP66.lock) return true; return f0.apply(this, arguments); });
  if (typeof Regret !== 'undefined') wrap(Regret, 'snap', (f0) => function () { if (RP66.lock) return; return f0.apply(this, arguments); });

  // —— 圖鑑：頭目下面放「最近一次擊敗」 ——
  if (typeof Bestiary !== 'undefined') {
    wrap(Bestiary, 'detail', (f0) => function (id) {
      const h = f0.apply(this, arguments);
      try {
        if (typeof h !== 'string' || !id || !ENEMIES[id] || !ENEMIES[id].boss) return h;
        const x = RP66.html(id);
        if (!x) return h;
        setTimeout(() => { RP66.probe(id); RP66.sticky(); }, 0);
        return h + x;
      } catch (e) { return h; }
    });
    for (const k of ['open', 'pick']) wrap(Bestiary, k, (f0) => function () { const out = f0.apply(this, arguments); RP66.sticky(); return out; });
  }

  // —— 按鈕 ——
  if (typeof UI !== 'undefined') wrap(UI, 'act', (f0) => function (a, ds) {
    if (a === 'rp66play') { RP66.play(ds && ds.id); return; }
    if (a === 'rp66stop') { RP66.stop(true); return; }
    return f0.apply(this, arguments);
  });
};

if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(RP66.install, 400));

// 進下一輪：這份進度的代號帶過去，前幾輪打出來的紀錄照樣看得到（以前的通關紀錄沒有代號，算 'old'）
if (typeof Cycle !== 'undefined') {
  Cycle.onRecord(function (r) { if (r && r.carry) r.carry.rp66L = RP66.lin(); }, 'v66replay.js');
  Cycle.onApply(function (g, rec) { if (g) g.rp66L = (rec && rec.carry && rec.carry.rp66L) || 'old'; }, 'v66replay.js');
}

;
// ===== [v68skill.js] 新技能類型，回血、回氣、淨化、掩護 =====
// ============================================================
//  v68：把太像的技能拉開（docs/v68-技能整理.md 第七節前五項）
//  ・補師三人各走一條路：
//      白芷：救人（銀針回春、回魂針，不動）
//      阿蓮：藥膳 → 之後三回合全隊每回合回血｜提神藥湯 → 全隊真氣回復三成
//      慧明：甘露齋湯 → 解除全隊異狀並回一點血（可以重複用）｜醍醐灌頂 → 三回合內全隊不陷入異狀、受到的傷害 -15%
//  ・鐵肩硬扛（阿牛）：不再和金鐘罩一樣。敵人蓄力要打單一個人時擋到前面，打向隊友的單體攻擊都由阿牛承受
//  ・驚堂木（柳如煙）：不再定身，改成壓低敵人下一次出手的力道
//  ・蒸汽過載（謝夫）：水屬性、無視防禦（不再破防）
//  ・過肩摔（阿牛）：頭目蓄力時有機會打散蓄的力
//  新的技能種類 type：regen 持續回血｜qi 全隊回氣｜cleanse 解除異狀｜zen 定心｜cover 替隊友擋
//  （載入順序：排在 index.html 最後）
// ============================================================

const SK68 = {
  REGEN_K: 0.35,     // 藥膳：每回合每人回 (基礎 + 廚藝 × 倍率) × 0.35
  REGEN_TURNS: 3,
  CLEANSE_K: 0.3,    // 甘露齋湯：解除異狀時每人回 (基礎 + 廚藝 × 倍率) × 0.3
  ZEN_TURNS: 3,      // 放的那一回合不算，之後三回合都有效（v194：以前少算一回合，首領每三回合一次的重擊剛好打在空檔）
  TYPES: { regen: 1, qi: 1, cleanse: 1, zen: 1, cover: 1 },
  run() { return typeof Explore !== 'undefined' ? Explore.run : null; },
  alive(r) { return r && r.hp && typeof HP42 !== 'undefined' ? HP42.alive(r) : (r ? r.party.slice() : []); },
  isDown(r, id) { return !!(r && r.hp && typeof HP42 !== 'undefined' && HP42.down(r, id)); },
  raw(id, s) { const c = G.companions[id]; return Math.round((s.base || 0) + ((c && c.attr && c.attr[s.k]) || 0) * (s.mul || 0)); },
  zenOn(b) { return !!(b && b.zen && b.round <= b.zen.until); },
  coverOn(r, b) {
    const cv = b && b.cover;
    if (!cv) return null;
    if (!r.party.includes(cv.by) || SK68.isDown(r, cv.by)) { b.cover = null; return null; }
    return cv;
  },
};

// ---------- 一、改技能的資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const find = (id, name) => { const d = CHAR_SKILLS[id]; return d && d.skills ? d.skills.find(x => x && x.name === name) : null; };
  const set = (id, name, patch, drop) => {
    const s = find(id, name); if (!s) return;
    for (const k of drop || []) delete s[k];
    Object.assign(s, patch);
    s.v68 = true;
  };
  // 阿蓮
  set('lian', '藥膳', {
    type: 'regen', base: 20, k: 'cook', mul: 0.5, once: true, cost: 6,
    desc: '燉一鍋藥膳讓大家慢慢喝，之後三回合，每回合全隊回復生命（每場一次）',
  }, ['one', 'all']);
  set('lian', '提神藥湯', {
    type: 'qi', amt: 0.3, once: true, cost: 3,
    desc: '一碗濃濃的提神藥湯分給大家，全隊真氣回復三成（每場一次）',
  }, ['pct', 'pctFix']);
  // 慧明
  set('huiming', '甘露齋湯', {
    type: 'cleanse', base: 20, k: 'cook', mul: 0.5, cost: 5,
    desc: '一缽清湯，喝下去心就定了。解除全隊的中毒、虛弱、封氣和魅惑，每個人再回復一點生命',
  }, ['one', 'all', 'once']);
  set('huiming', '醍醐灌頂', {
    type: 'zen', ward: 0.85, cost: 6,
    desc: '一掌拍在背心，讓大家心神清明。之後三回合，全隊不會陷入中毒、虛弱、封氣，受到的傷害 -15%，會心率也會提高',
  }, ['pct', 'pctFix', 'once']);
  // 阿牛
  set('aniu', '鐵肩硬扛', {
    type: 'cover', cut: 0.65, ctr: 0.8, cost: 4,
    desc: '敵人蓄力要打某一個人的時候自動施放：阿牛站到大家前面，打向隊友的單體攻擊都由他接下，他受到的傷害 -35%，還會反擊',
  }, ['gW', 'gK', 'gC']);
  set('aniu', '過肩摔', {
    type: 'atk', mul: 1.9, duelMul: 1.4, interrupt: 0.5, cost: 6,
    desc: '攻擊 ×1.9；頭目蓄力時抓住牠摔出去，有機會打散牠蓄的力；比武時再 ×1.4',
  });
  // 柳如煙
  set('ruyan', '驚堂木', {
    type: 'mag', mul: 1.4, weak: 0.65, cost: 5,
    desc: '術法 ×1.4，醒木一拍，把敵人嚇一跳，敵人下一次出手的力道 -35%',
  }, ['stun', 'bossStun', 'stunText', 'stunFail']);
  // 謝夫
  set('xiefu', '蒸汽過載', {
    type: 'atk', mul: 2.0, pierce: true, vs: { stone: 1.35 }, cost: 6,
    desc: '攻擊 ×2.0，蒸汽從甲殼縫隙灌進去，無視敵人的防禦；對石怪與機關再 ×1.35',
  }, ['broken']);
  if (typeof EL56 !== 'undefined' && EL56.SKILL) EL56.SKILL['蒸汽過載'] = 'shui';
  // 冒險隊的「能療傷」：持續回血、解除異狀也算
  if (typeof Delve !== 'undefined' && Delve.isHealer) {
    const ih0 = Layers.below('Delve.isHealer', 'v68skill', Delve);
    Layers.add('Delve.isHealer', 'v68skill', function (id) { return ih0.apply(this, arguments) || (typeof Skills !== 'undefined' && Skills.learned(id).some(s => s.type === 'regen' || s.type === 'cleanse')); }, Delve);
  }
})();

// ---------- 二、魄練技能：新種類怎麼變強 ----------
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Layers.below('Soul.scale', 'v68skill', Soul);
  Layers.add('Soul.scale', 'v68skill', function (s, L) {
    const o = sc0.apply(this, arguments), f = L - 1;
    if (!s || s.kind !== 'active' || !SK68.TYPES[s.type]) return o;
    const k = 1 + (typeof SOUL !== 'undefined' ? SOUL.heal : 0.12) * f;
    if (s.type === 'regen' || s.type === 'cleanse') { o.base = s.base * k; o.mul = s.mul * k; }
    else if (s.type === 'qi') o.amt = Math.min(0.5, (s.amt || 0.3) + 0.04 * f);
    else if (s.type === 'zen') o.ward = Math.max(0.7, (s.ward || 0.85) - 0.03 * f);
    else if (s.type === 'cover') { o.cut = (s.cut || 0.65) * (1 - (typeof SOUL !== 'undefined' ? SOUL.guard : 0.06) * f); o.ctr = (s.ctr || 0.8) + 0.1 * f; }
    return o;
  }, Soul);
  if (Soul.gainText) {
    const gt0 = Layers.below('Soul.gainText', 'v68skill', Soul);
    Layers.add('Soul.gainText', 'v68skill', function (s, L) {
      const f = L - 1;
      if (s && s.kind === 'active' && SK68.TYPES[s.type]) {
        if (s.type === 'regen' || s.type === 'cleanse') return `回復 +${Math.round((typeof SOUL !== 'undefined' ? SOUL.heal : 0.12) * f * 100)}%`;
        if (s.type === 'qi') return `回氣 +${Math.round(4 * f)}%`;
        if (s.type === 'zen') return `再少受 ${Math.round(3 * f)}% 傷害`;
        if (s.type === 'cover') return `再少受 ${Math.round((typeof SOUL !== 'undefined' ? SOUL.guard : 0.06) * f * 100)}% 傷害、反擊加強`;
      }
      return gt0.apply(this, arguments);
    }, Soul);
  }
}

// ---------- 三、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;

  // 出手：新種類的技能
  const md0 = Layers.below('Explore.memberDo', 'v68skill', Explore);
  Layers.add('Explore.memberDo', 'v68skill', function (id, plan) {
    const s = plan && plan.kind === 'skill' ? plan.skill : null;
    if (!s || !SK68.TYPES[s.type]) return md0.apply(this, arguments);
    const r = Explore.run, b = r.battle, name = State.name(id);
    const qc = Explore.qiCost ? Explore.qiCost(s) : 0;
    if (qc) { Explore.qiAdd(id, -qc, r); Explore.float(id, '-' + qc, '#80b0ff'); }
    Skills.spend(b, id, s);
    Explore.cast(id, s, ['party']);
    if (s.type === 'regen') {
      const n = Math.max(1, Math.round(SK68.raw(id, s) * SK68.REGEN_K));
      b.regen = { n, pct: s.pct || 0, left: SK68.REGEN_TURNS, name: s.name };   // pct：再加生命上限的幾成（2026-12-30）
      Explore.emit('heal', { id });
      Explore.log(`${name}使出「${s.name}」，之後三回合大家會慢慢回復生命。`, 'good');
    } else if (s.type === 'qi') {
      let tot = 0;
      for (const t of SK68.alive(r)) {
        const q = Explore.qiAdd(t, Math.round(Explore.qiMax(t, r) * (s.amt || 0.3)), r);
        if (q > 0) { tot += q; Explore.float(t, '+' + q, '#80c0ff'); }
      }
      Explore.emit('heal', { id });
      Explore.log(tot > 0 ? `${name}使出「${s.name}」，全隊真氣回復 ${tot}。` : `${name}使出「${s.name}」，可是大家的真氣都是滿的。`, 'good');
    } else if (s.type === 'cleanse') {
      const had = (typeof Brew !== 'undefined' && Brew.hasAny(b, ['poison', 'weak', 'seal'])) || Object.keys(b.charm || {}).length > 0;
      if (typeof Brew !== 'undefined') Brew.cure(b, ['poison', 'weak', 'seal']);
      b.charm = {};
      const n = Math.max(1, Math.round(SK68.raw(id, s) * SK68.CLEANSE_K));
      let healTxt = '';
      if (r.hp && typeof HP42 !== 'undefined') { const got = HP42.healEach(r, n); HP42.floats(got); if (got.some(x => x.n > 0)) healTxt = HP42.healText(got); }
      else { const g = Explore.heal(n * r.party.length); if (g > 0) healTxt = `大家的生命回復 ${g}`; }
      Explore.emit('heal', { id });
      Explore.log(`${name}使出「${s.name}」，${had ? '大家身上的異狀都解除了' : '大家的心定了下來'}${healTxt ? `，${healTxt}` : ''}。`, 'good');
    } else if (s.type === 'zen') {
      b.zen = { until: b.round + SK68.ZEN_TURNS, ward: s.ward || 0.85, crit: s.crit194 || 0, name: s.name };
      Explore.emit('buff', { id });
      Explore.log(`${name}使出「${s.name}」，大家心神清明。之後三回合不會陷入異狀，受到的傷害 -${Math.round((1 - b.zen.ward) * 100)}%${b.zen.crit ? '，更容易打出會心一擊' : ''}。`, 'good');
    } else if (s.type === 'cover') {
      b.cover = { by: id, cut: s.cut || 0.65, ctr: s.ctr || 0.8, name: s.name };
      Explore.emit('guard', { id, skill: true });
      Explore.log(`${name}使出「${s.name}」，站到大家前面，接下來打向隊友的攻擊都由${name}接下！`, 'good');
    }
    return { crit: false };
  }, Explore);

  // 替隊友擋：撐到阿牛自己下一次出手為止
  const ma0 = Layers.below('Explore.memberAct', 'v68skill', Explore);
  if (ma0) Layers.add('Explore.memberAct', 'v68skill', function (id) {
    const b = Explore.run && Explore.run.battle;
    if (b && b.cover && b.cover.by === id) b.cover = null;
    return ma0.apply(this, arguments);
  }, Explore);
  // 擋的時候：單體攻擊改打阿牛、傷害打折（群體招照常打每個人）
  const covered = (fn) => {
    const r = Explore.run, b = r && r.battle, cv = r && r.hp ? SK68.coverOn(r, b) : null;
    if (!cv || typeof HP42 === 'undefined') return { v: fn(), cv: null };
    const sweeping = () => typeof MSK42 !== 'undefined' && !!MSK42.buf;
    const m0 = Explore.mitigate, p0 = HP42.pick;
    Explore.mitigate = function () { const v = m0.apply(this, arguments); return sweeping() ? v : v * cv.cut; };
    HP42.pick = function () { return sweeping() ? p0.apply(this, arguments) : cv.by; };
    try { return { v: fn(), cv }; } finally { Explore.mitigate = m0; HP42.pick = p0; }
  };
  const eh0 = Layers.below('Explore.enemyHit', 'v68skill', Explore);
  if (eh0) Layers.add('Explore.enemyHit', 'v68skill', function (heavy, mul, i) {
    const r = Explore.run, b = r && r.battle;
    if (!b || (b.sk42 && b.sk42.aoe)) return eh0.apply(this, arguments);
    const args = arguments, self = this;
    const o = covered(() => eh0.apply(self, args));
    if (o.cv && o.v !== false && !i && b.hp > 0 && !r.over && !SK68.isDown(r, o.cv.by)) {
      const cd = Explore.hitEnemy(Explore.atk(o.cv.by) * o.cv.ctr, false, o.cv.by, { counter: true });
      if (cd >= 0) { Explore.floatEnemy(cd + '', '#ffe080'); Explore.log(`${State.name(o.cv.by)}頂住這一下，借力反擊，造成 ${cd} 點傷害！`, 'skill'); }
    }
    return o.v;
  }, Explore);
  const aa0 = Layers.below('Explore.addAttack', 'v68skill', Explore);
  if (aa0) Layers.add('Explore.addAttack', 'v68skill', function () { const args = arguments, self = this; return covered(() => aa0.apply(self, args)).v; }, Explore);

  // 定心：受到的傷害打折
  const mi0 = Layers.below('Explore.mitigate', 'v68skill', Explore);
  if (mi0) Layers.add('Explore.mitigate', 'v68skill', function (dmg, b) {
    const v = mi0.apply(this, arguments);
    return SK68.zenOn(b) ? v * b.zen.ward : v;
  }, Explore);
  // 定心：不會陷入異狀
  if (typeof Brew !== 'undefined' && Brew.inflict) {
    const in0 = Layers.below('Brew.inflict', 'v68skill', Brew);
    Layers.add('Brew.inflict', 'v68skill', function (src, elite, r, b) { if (SK68.zenOn(b)) return; return in0.apply(this, arguments); }, Brew);
  }

  // 藥膳：每回合結束時回血
  const re0 = Layers.below('Explore.roundEnd', 'v68skill', Explore);
  Layers.add('Explore.roundEnd', 'v68skill', function () {
    const r = Explore.run, b = r && r.battle;
    if (b && !r.over && b.regen && b.regen.left > 0 && b.hp > 0) {
      b.regen.left--;
      const nm = b.regen.name;
      if (r.hp && typeof HP42 !== 'undefined') {
        const got = HP42.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round(b.regen.n + (r.hpMax[t] || 0) * (b.regen.pct || 0))) }));
        HP42.floats(got);
        if (got.some(x => x.n > 0)) Explore.log(`「${nm}」的藥力慢慢發散，${HP42.healText(got)}。`, 'good');
      } else {
        const g = Explore.heal(b.regen.n * r.party.length);
        if (g > 0) Explore.log(`「${nm}」的藥力慢慢發散，大家的生命回復 ${g}。`, 'good');
      }
      if (b.regen.left <= 0) b.regen = null;
    }
    return re0.apply(this, arguments);
  }, Explore);

  // 戰鬥畫面：還在作用的效果
  const ph0 = Layers.below('Explore.partyHTML', 'v68skill', Explore);
  if (ph0) Layers.add('Explore.partyHTML', 'v68skill', function (r) {
    const h = ph0.apply(this, arguments), b = r && r.battle;
    if (!b || r.over) return h;
    const parts = [];
    if (b.regen && b.regen.left > 0) parts.push(`${b.regen.name}（剩 ${b.regen.left} 回合）`);
    if (SK68.zenOn(b)) parts.push(`${b.zen.name}（剩 ${Math.min(SK68.ZEN_TURNS, b.zen.until - b.round + 1)} 回合）`);
    const cv = r.hp ? SK68.coverOn(r, b) : null;
    if (cv) parts.push(`${State.name(cv.by)}擋在前面`);
    if (Martial.liftOn(b)) parts.push(`${b.lift194.name}（剩 ${Math.min(b.lift194.turns, b.lift194.until - b.round + 1)} 回合）`);
    return parts.length ? h + `<div class="ex-st ex-st68">${parts.join('・')}</div>` : h;
  }, Explore);
})();

// ---------- 四、自動戰鬥：什麼時候用新種類的技能 ----------
if (typeof autoPlan === 'function') {
  const ap0 = autoPlan;
  const thOf = (b) => {
    const T = typeof TACTICS !== 'undefined' && TACTICS[G.tactic] ? TACTICS[G.tactic] : { heal: 0 };
    return Math.max(0.15, Math.min(0.85, (G.healAt || 0.5) + (T.heal || 0))) + (b.charging ? 0.15 : 0);
  };
  const lowest = (r) => r.hp && typeof HP42 !== 'undefined' ? HP42.lowest(r) : r.pool / Math.max(1, r.pool0);
  const hard = (b, r) => !!(b.boss || b.elite || r.arena || (Explore.liveAdds && Explore.liveAdds(b).length >= 2));
  const statusFoe = (b) => typeof ENEMY_STATUS !== 'undefined' && [b, ...(b.adds || [])].some(x => x && x.hp > 0 && ENEMY_STATUS[x.id]);
  const needCleanse = (b, r) => {
    if (Object.keys(b.charm || {}).some(t => !SK68.isDown(r, t))) return true;
    if (!b.mst) return false;
    let poison = 0;
    for (const t of SK68.alive(r)) { const m = b.mst[t]; if (!m) continue; if (m.seal > 0 || m.weak > 0) return true; poison += m.poison || 0; }
    return poison >= 2;
  };
  // v194（作者 2026-12-23：慧明禪師加強）：醍醐灌頂可以重複用，硬仗裡效果過了就再放一次
  const wantZen = (b, r) => (b.boss || b.elite || r.arena) || (statusFoe(b) && b.round <= 3);
  // v194：潮聲唱完大家出手會變重，硬仗裡效果過了就再唱，但是留最後一次補血
  const wantSong = (id, s, b, r) => hard(b, r) && b.hp > 0 && !Martial.liftOn(b) && ((b.usedN || {})[id + ':' + s.name] || 0) < Skills.HEAL_TIMES - 1;
  const wantRegen = (b, r) => (hard(b, r) && (lowest(r) < 0.85 || b.charging)) || (Explore.hpLow && Explore.hpLow(r, thOf(b) + 0.1));
  const wantQi = (b, r) => {
    const a = SK68.alive(r); if (!a.length) return false;
    const rt = a.map(t => Explore.qiLeft(t, r) / Math.max(1, Explore.qiMax(t, r)));
    const low = rt.filter(x => x < 0.35).length, avg = rt.reduce((s, x) => s + x, 0) / rt.length;
    return low >= 2 || (hard(b, r) && low >= 1 && avg < 0.5);
  };
  autoPlan = function (id, b, r) {
    const plan = ap0.apply(this, arguments);
    if (!b || !r || r.over || !plan) return plan;
    if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }   // 封氣：放不出招式
    const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
    const mine = Skills.actives(id).filter(s => (SK68.TYPES[s.type] || s.lift) && (!s.once || !b.used[id + ':' + s.name]) && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
    if (!mine.length) return plan;
    const pick = (t) => mine.find(s => s.type === t);
    const P = plan.kind === 'potion' ? POTIONS[plan.potion] : null;
    // 有技能可用，就不吞解藥、回氣藥
    if (P && P.cure && pick('cleanse')) return { kind: 'skill', skill: pick('cleanse') };
    if (P && P.qi && !P.heal && pick('qi')) return { kind: 'skill', skill: pick('qi') };
    // 救人、補血優先
    const busy = (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'revive' || plan.skill.type === 'heal')) || (P && (P.revive || P.reviveAll || (P.heal && !P.qi)));
    if (busy) return plan;
    // 敵人蓄力要打單一個人：擋到前面
    const cv = pick('cover');
    if (cv && b.charging && b.hp > 0) { const nx = Explore.skillOf ? Explore.skillOf(b) : null; if (!(nx && nx.aoe)) return { kind: 'skill', skill: cv }; }
    // 蓄力時原本要護體、定身、打斷、削弱的，照舊
    if (b.charging && plan.kind === 'skill' && plan.skill && (plan.skill.type === 'guard' || plan.skill.stun || plan.skill.interrupt || plan.skill.weak)) return plan;
    if (pick('cleanse') && needCleanse(b, r)) return { kind: 'skill', skill: pick('cleanse') };
    if (pick('zen') && !(SK68.zenOn(b) && b.zen.until > b.round) && wantZen(b, r)) return { kind: 'skill', skill: pick('zen') };
    const song = mine.find(s => s.lift);
    if (song && wantSong(id, song, b, r)) return { kind: 'skill', skill: song };
    if (pick('regen') && !(b.regen && b.regen.left > 0) && wantRegen(b, r)) return { kind: 'skill', skill: pick('regen') };
    if (pick('qi') && wantQi(b, r)) return { kind: 'skill', skill: pick('qi') };
    return plan;
  };
}

;
// ===== [v69fourth.js] 每位夥伴的第四招和被動效果 =====
// ============================================================
//  v69：每位夥伴都有第四招（依目前戰力調整強弱），拾光改成能打能補
//  ・原本就有四招的不動：呂布、阿蓮、白芷、慧明
//  ・第四招都是「升到某一級學會」（rk 'lv'），強的招等級晚一點、弱的早一點
//  ・戰力排名高的（瑤光、劍無歸、鍾晚、玄塵）只多一點自身能力；排名低的給比較有用的招式
//  ・採集系（青苗、阿牛、秋水、槐伯、孫婆婆）補戰鬥裡沒有人做的事，多半是「有機會」發生的奇效
//  ・被動效果寫在 fx69（只算學會的人自己，不和別人的同類效果疊算）
//      self 自身戰鬥能力倍率｜hpUp 自身生命上限｜rage 低血加攻｜psnP 打中有機會中毒｜psnK 打中毒的敵人加傷（v194）｜echo 有機會追加一擊
//      drain 打中有機會替隊友回血｜snare 開場獸夾｜bossDmg 對頭目傷害｜puppet 開場傀儡擋傷｜hot 破防後全隊加傷
//      counter 被打中有機會反擊｜leech 傷害回自己的血｜qiStart 開場回氣｜feast 打倒敵人全隊回血
//      sweet 隊友危急時有機會馬上補血｜tea 每回合回一點血和氣｜lamp 隊友倒下時有機會喚醒
//  ・主動技能的新種類 type：critUp 全隊會心｜dodgeUp 全隊閃避｜rout 十面埋伏（削弱全體、打散蓄力）
//    攻擊招的附加效果寫在 sk69：net 群體定身機率｜exec 斬殺｜hits 多段｜drain 傷害分給隊友｜clean 回血時解除異狀
//  ・2026-12-30（作者：各人的倍率不要差太多，差別放在奇效上）sk69 再加這幾種，倍率和效果都寫在 battle-10 的 SK97.SET：
//      ramp { k, max, txt }        打同一個敵人越來越重：每打中一次多 k，最多疊 max 次
//      dot { k, n, on, tick, c }   打中以後 n 回合，每回合結束再扣那一下的 k 倍；頭目也有用，同一個人再打中就重新算
//      mark { v, txt }             打出破綻，隊友打牠多 v，到自己下一次出手為止（跟兵器「看準」共用 mk105；比武不算裝備的效果，所以比武在這一段自己加、自己清）
//      critK                       會心的時候再乘這個倍率（critEach：多段招每一段各自看會心；same：後面幾段也打同一個）
//      grudge { mul, txt }         上一次出手以後挨過打，這一下乘 mul
//      riposte { mul, txt }        自己的護體擋過頭目的攻擊，下一次使這招乘 mul
//      dodge { amt, turns }        補血招用：之後幾回合全隊比較容易閃開
//  ・開場的獸夾擲骰時，頭目戰重播（v66）要用種子亂數，重看時誰踩中才會和實際打的一樣
//  （載入順序：排在 js/v68skill.js 後面）
// ============================================================

const SK69 = {
  BY: {},                                   // id → 第四招
  TYPES: { critUp: 1, dodgeUp: 1, rout: 1 },
  run() { return typeof Explore !== 'undefined' ? Explore.run : null; },
  hpOn(r) { return !!(r && r.hp && typeof HP42 !== 'undefined'); },
  alive(r) { return SK69.hpOn(r) ? HP42.alive(r) : (r ? r.party.slice() : []); },
  isDown(r, id) { return SK69.hpOn(r) && HP42.down(r, id); },
  ratio(r, id) { return SK69.hpOn(r) ? HP42.ratio(r, id) : (r ? r.pool / Math.max(1, r.pool0) : 1); },
  // 學會了第四招的被動效果：回傳 fx69[key]（沒有就 null）
  own(id, key) {
    if (!id || id === 'player' || typeof G === 'undefined' || !G || !G.companions || !G.companions[id]) return null;
    const s = SK69.BY[id];
    if (!s || !s.fx69 || s.fx69[key] == null) return null;
    const d = typeof CHAR_SKILLS !== 'undefined' && CHAR_SKILLS[id];
    if (!d || (d.max || 3) < d.skills.indexOf(s) + 1 || !Skills.ok(id, s)) return null;
    const v = typeof Soul !== 'undefined' && Soul.view ? Soul.view(id, s) : s;   // 魄練過的數值
    return v && v.fx69 && v.fx69[key] != null ? v.fx69[key] : s.fx69[key];
  },
  // 魄練：被動效果每級變強（機率類有上限）
  soulFx(x, k) {
    const o = {}, up = (v) => 1 + (v - 1) * k, cap = (v, c) => Math.min(c, v * k);
    for (const key in x) {
      const v = x[key];
      if (key === 'self') { o.self = {}; for (const t in v) o.self[t] = up(v[t]); }
      else if (key === 'hpUp' || key === 'bossDmg' || key === 'hot' || key === 'psnK') o[key] = up(v);
      else if (key === 'rage') o.rage = { th: v.th, mul: up(v.mul) };
      else if (key === 'psnP') o.psnP = cap(v, 0.6);
      else if (key === 'echo' || key === 'counter') o[key] = Object.assign({}, v, { p: cap(v.p, 0.6) });
      else if (key === 'drain') o.drain = { p: cap(v.p, 0.6), k: v.k };
      else if (key === 'snare') o.snare = { p: cap(v.p, 0.7), boss: cap(v.boss, 0.3) };
      else if (key === 'sweet') o.sweet = { th: v.th, p: cap(v.p, 0.8) };
      else if (key === 'lamp') o.lamp = { p: cap(v.p, 0.9), pct: v.pct };
      else if (key === 'tea') o.tea = { hp: v.hp * k, qi: v.qi * k, clean: cap(v.clean, 0.5) };
      else if (key === 'qiStart') o.qiStart = cap(v, 0.5);
      else if (typeof v === 'number') o[key] = v * k;
      else o[key] = v;
    }
    return o;
  },
  // 這場戰鬥裡，有這個被動、而且還站著的隊員
  who(r, key) { return r ? r.party.filter(id => SK69.own(id, key) != null && !SK69.isDown(r, id)) : []; },
  heal(r, id, n) {
    n = Math.max(1, Math.round(n));
    if (SK69.hpOn(r)) { const g = HP42.healOne(r, id, n); if (g > 0) Explore.float(id, '+' + g, '#60ff80'); return g; }
    const g = Explore.heal(n); if (g > 0) Explore.float(id, '+' + g, '#60ff80'); return g;
  },
  mostHurt(r) { return SK69.hpOn(r) ? HP42.mostHurt(r) : (r ? r.party[0] : null); },
  foes(b) { return b ? [b, ...(Explore.liveAdds ? Explore.liveAdds(b) : [])].filter(x => x && x.hp > 0) : []; },
  critOn(b) { return b ? (b.crit69 ? b.crit69.amt : 0) + (SK68.zenOn(b) ? b.zen.crit || 0 : 0) : 0; },   // 點睛＋醍醐灌頂（v194）
  dodgeOn(b) { return b && b.dodge69 && b.round <= b.dodge69.until ? b.dodge69.amt : 0; },
  // 同一個敵人越打越重：記在敵人身上，每個人各算各的
  rampN(x, id, c) { return Math.min(c.max, (x && x.ramp69 && x.ramp69[id]) || 0); },
  rampUp(x, id, c) {
    const o = x.ramp69 || (x.ramp69 = {}), n = o[id] = (o[id] || 0) + 1;
    if (n === c.max && c.txt) (SK69.notes = SK69.notes || []).push([`${State.name(id)}${c.txt}`, 'good']);
  },
  // 打中以後接下來幾回合持續扣血（燒、螫、流血）：同一個人再打中就重新算，取比較重的那一下
  dotBy(x, id) { const p = x && x.dot69 && x.dot69[id]; return p && p.left > 0 ? p : null; },
  dotOn(x, id, dmg, c) {
    const old = SK69.dotBy(x, id), n = Math.max(1, Math.round(dmg * c.k));
    (x.dot69 = x.dot69 || {})[id] = { n: Math.max(n, old ? old.n : 0), left: c.n || 3, tick: c.tick, c: c.c };
    return !old;
  },
  dotTick(b, x) {
    const D = x && x.dot69; if (!D) return;
    for (const id of Object.keys(D)) {
      const p = D[id];
      if (!(x.hp > 0) || x.fled) { delete D[id]; continue; }
      const n = Math.min(x.hp, p.n);
      x.hp -= n; p.left--;
      if (x === b) Explore.floatEnemy('-' + n, p.c || '#ff9040'); else Res65.float(x, '-' + n, p.c || '#ff9040');
      Explore.log(`${x.name}${p.tick || '還在流血'}，失去 ${n} 點生命。`, 'good');
      if (p.left <= 0) delete D[id];
      if (x !== b && x.hp <= 0) Explore.addDown(x);
    }
  },
};

// ---------- 一、技能資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const add = (id, s) => {
    const d = CHAR_SKILLS[id];
    if (!d || !d.skills || d.skills.some(x => x && x.name === s.name)) return;
    Object.assign(s, { rk: 'lv', v69: true });
    if (!s.kind) s.kind = 'passive';
    d.skills.push(s);
    d.max = Math.max(d.max || (typeof SKILL_MAX !== 'undefined' ? SKILL_MAX : 3), d.skills.length);
    SK69.BY[id] = s;
  };
  // —— 戰力最強的四位：只多一點自身能力 ——
  add('yaoguang', { name: '星眸', lv: 70, fx69: { self: { per: 1.1 } }, desc: '看星象看久了，一眼就看得出破綻。瑤光自身的洞察 +10%' });
  add('yan', { name: '踏雪無痕', lv: 90, fx69: { self: { agi: 1.1 } }, desc: '腳步輕得踩在雪上都不留痕跡。劍無歸自身的矯健 +10%' });
  add('zhongwan', { name: '守更', lv: 168, fx69: { self: { def: 1.1 } }, desc: '每晚守更，守出一身硬骨頭。鍾晚自身的防禦 +10%' });
  add('xuan', { name: '步罡踏斗', lv: 40, fx69: { self: { spd: 1.1 } }, desc: '踩著七星的步法出手。玄塵自身的迅捷 +10%' });
  // —— 中上 ——
  add('hailao', { name: '壓艙酒', lv: 55, fx69: { rage: { th: 0.3, mul: 1.3 } }, desc: '喝一口壓艙酒，越挨打越兇。海老大生命不到三成時，攻擊 ×1.3' });
  add('jiu', { name: '狐火附骨', lv: 45, fx69: { psnP: 0.25 }, desc: '青丘狐火沾上身就甩不掉。胡九娘打中敵人時，有機會讓敵人中毒' });
  add('qing', { name: '劍隨身轉', lv: 35, fx69: { echo: { p: 0.2, mul: 0.6 } }, desc: '劍招收不住，常常順勢再補一劍。蘇嵐出手後，有機會再追加一次攻擊' });
  add('miao', { name: '寄生藤', lv: 28, fx69: { drain: { p: 0.25, k: 0.35 } }, desc: '藤蔓扎進敵人身上吸取生氣，分給傷得最重的隊友。青苗打中敵人時，有機會替那位隊友回復生命' });
  add('moyu', { name: '獸夾', lv: 38, fx69: { snare: { p: 0.3, boss: 0.12 } }, desc: '墨羽習慣先在路上埋好獸夾。戰鬥開始時，敵人有機會踩中獸夾，第一回合無法行動（頭目很少會中）' });
  // —— 中段 ——
  add('shenyan', { name: '追緝', lv: 40, fx69: { bossDmg: 1.1 }, desc: '盯上了就不放。沈硯對頭目的傷害 +10%' });   // v71：1.15 → 1.1
  add('xiefu', { name: '木甲傀儡', lv: 58, fx69: { puppet: 0.3 }, desc: '每場戰鬥開始時放出一具木甲傀儡，替全隊擋下開頭的一陣傷害，直到傀儡被打壞為止' });
  add('tie', { name: '趁熱打鐵', lv: 40, fx69: { hot: 1.12 }, desc: '敵人的防禦被擊碎時，姜鐵兒喊大家趁熱打鐵，全隊的傷害 +12%' });
  add('aniu', { name: '牛脾氣', lv: 32, fx69: { counter: { p: 0.3, mul: 0.9 } }, desc: '挨了打就一定要還手。阿牛被打中時，有機會立刻反擊' });
  add('mo', { name: '點睛', kind: 'active', type: 'critUp', amt: 0.10, once: true, cost: 4, lv: 30, vfx: 'talisman', desc: '在大家的兵器上各點一筆墨。這場戰鬥全隊的會心率 +10%（每場一次）' });   // 2026-12-17 使用者要求：會心率 +15% → +12%；2026-12-19 再改成 +10%
  add('mohui', { name: '萬象照影', kind: 'active', type: 'mag', mul: 1.5, aoe: true, sure: true, cost: 7, lv: 130, vfx: 'mirror', desc: '術法 ×1.5，鏡光照遍所有敵人，必定命中' });
  add('guqu', { name: '十面埋伏', kind: 'active', type: 'rout', wk69: 0.75, cut69: 0.6, cost: 5, lv: 162, vfx: 'wave', desc: '琵琶聲裡藏著千軍萬馬的殺聲，所有敵人下一次出手的力道 -25%，頭目蓄的力也有機會被打散' });
  add('xueshou', { name: '以血養刀', lv: 68, fx69: { leech: 0.2 }, desc: '打出去的血氣會流回掌心。血手廚魔造成傷害時，會回復一些自己的生命' });
  add('shan', { name: '老當益壯', lv: 30, fx69: { hpUp: 1.2 }, desc: '走鏢練出來的身子骨，到現在還是很硬朗。鐵山自身的生命上限 +20%' });
  // —— 戰力偏弱的：給比較有用的招 ——
  add('ruyan', { name: '開場白', lv: 40, fx69: { qiStart: 0.25 }, desc: '開打前先說一段開場白，聽得大家精神一振。每場戰鬥開始時，全隊真氣回復四分之一' });
  add('qiushui', { name: '拋網', kind: 'active', type: 'atk', mul: 1.0, aoe: true, cost: 6, lv: 40, vfx: 'wave', sk69: { net: { p: 0.35, boss: 0.12, text: '被漁網纏住了' } }, desc: '攻擊 ×1.0，一張大網撒向所有敵人，被網住的敵人下回合無法行動（頭目很難網住）' });
  add('jinling', { name: '庖丁解牛', kind: 'active', type: 'atk', mul: 2.0, cost: 6, lv: 50, vfx: 'knife', sk69: { exec: { th: 0.3, mul: 2 } }, desc: '攻擊 ×2.0，順著筋骨下刀。敵人生命不到三成時，傷害再 ×2' });
  // v166（作者 2026-12-20）：旋袖改成「情焰舞」，火屬性單體攻擊，倍率看紅綃對主角的好感加情誼（倍率和說明在 battle-11 [v166heart]）；第二次羈絆事件（好感 60）學會，劍器舞改成 42 級學會（story-08 BOND76、LV76）
  add('hongxiao', { name: '情焰舞', kind: 'active', type: 'atk', mul: 2.0, cost: 6, vfx: 'qingyan166r', desc: '紅袖燃起一紅一粉兩道火焰，打向一個敵人兩次' });
  add('aishan', { name: '烤全羊', lv: 45, fx69: { feast: 0.05 }, desc: '打倒一個敵人，就烤點肉分給大家。每打倒一個敵人，全隊回復一點生命' });
  add('xiaoqi', { name: '漫天花雨', kind: 'active', type: 'atk', mul: 2.4, sure: true, cost: 7, lv: 45, vfx: 'knife', sk69: { hits: 4 }, desc: '一口氣擲出四把飛刀，每把攻擊 ×0.6，隨機打向敵人，必定命中' });
  add('laohuai', { name: '放蜂', kind: 'active', type: 'atk', mul: 1.0, aoe: true, cost: 6, lv: 45, vfx: 'cloud', psn65: { k: 0.2 }, sk69: { net: { p: 0.15, boss: 0.04, text: '被蜂群叮得到處亂竄' } }, desc: '打開蜂箱放出一群蜜蜂，攻擊 ×1.0 打中所有敵人，被叮到的敵人會中毒，偶爾還會被叮得亂竄一回合' });
  add('tiangu', { name: '及時糖水', lv: 40, fx69: { sweet: { th: 0.3, p: 0.45 } }, desc: '看到有人快撐不住，甜姑會趕緊遞上一碗糖水。隊友生命不到三成時，甜姑有機會馬上替那位隊友回復生命，不必等到甜姑出手' });
  add('sunpo', { name: '陳年老茶', lv: 58, fx69: { tea: { hp: 0.03, qi: 0.04, clean: 0.15 } }, desc: '隨身帶著一壺陳年老茶。每回合結束時，全隊回復一點生命和真氣，偶爾還能解掉一個人身上的中毒或虛弱' });
  add('haire', { name: '歸航燈', lv: 126, fx69: { lamp: { p: 0.5, pct: 0.25 } }, desc: '就像替夜裡的船點一盞燈。隊友倒下時，海若有機會馬上用歌聲把人喚回來，回復四分之一的生命（每場一次）' });
  // —— 拾光：能打能補的萬用型 ——
  add('shiguang', { name: '光陰似箭', kind: 'active', type: 'mag', mul: 2.2, sure: true, cost: 7, lv: 176, vfx: 'starfall', sk69: { drain: 0.35 }, desc: '術法 ×2.2，必定命中。打出去的時光會流回傷得最重的隊友身上，替那位隊友回復生命' });
  {
    const d = CHAR_SKILLS.shiguang, f = (n) => d && d.skills.find(x => x && x.name === n);
    const ls = f('流沙'); if (ls) { ls.mul = 1.6; ls.desc = '腳下的地變成流沙：術法 ×1.6，敵人下回合無法行動（頭目也比較容易陷進去）'; }
    const zr = f('昨日重現'); if (zr) { zr.sk69 = { clean: true }; zr.desc = '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命，身上的中毒、虛弱、封氣和魅惑也一起消失（每場一次）'; }
    const tx = f('千年同心'); if (tx) tx.desc = '跑堂時口才 +100；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；遭到埋伏的機率減半';
  }
  // 屬性
  if (typeof EL56 !== 'undefined' && EL56.SKILL) Object.assign(EL56.SKILL, { 萬象照影: 'shui', 拋網: 'shui', 庖丁解牛: 'jin', 漫天花雨: 'wu', 放蜂: 'mu' });
  // 技能圖示：戰鬥用的被動算「戰鬥」
  if (typeof SKI47 !== 'undefined' && SKI47.cats) {
    const c0 = Layers.below('SKI47.cats', 'v69fourth', SKI47);
    Layers.add('SKI47.cats', 'v69fourth', function (s) { const l = c0.apply(this, arguments); return s && s.fx69 ? ['fight', ...l.filter(k => k !== 'fight')] : l; }, SKI47);
  }
})();

// ---------- 二、自身能力、生命上限 ----------
(function () {
  if (typeof Martial !== 'undefined' && Martial.eff999) {
    const e0 = Layers.below('Martial.eff999', 'v69fourth', Martial);
    Layers.add('Martial.eff999', 'v69fourth', function (id) {
      const o = e0.apply(this, arguments), m = SK69.own(id, 'self');
      if (m && o) for (const k in m) if (o[k] != null) o[k] = o[k] * m[k];
      return o;
    }, Martial);
  }
  if (typeof HP48 !== 'undefined' && HP48.max) {
    const h0 = Layers.below('HP48.max', 'v69fourth', HP48);
    Layers.add('HP48.max', 'v69fourth', function (id) { const v = h0.apply(this, arguments), m = SK69.own(id, 'hpUp'); return m ? Math.round(v * m) : v; }, HP48);
  }
})();

// ---------- 三、魄練：新種類怎麼變強 ----------
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Layers.below('Soul.scale', 'v69fourth', Soul);
  Layers.add('Soul.scale', 'v69fourth', function (s, L) {
    const o = sc0.apply(this, arguments), f = L - 1;
    if (s && s.fx69 && f > 0) o.fx69 = SK69.soulFx(s.fx69, 1 + (typeof SOUL !== 'undefined' ? SOUL.pas : 0.15) * f);
    if (!s || s.kind !== 'active' || !SK69.TYPES[s.type]) return o;
    if (s.type === 'critUp' || s.type === 'dodgeUp') o.amt = (s.amt || 0.15) + 0.02 * f;
    else if (s.type === 'rout') { o.wk69 = Math.max(0.6, (s.wk69 || 0.75) - 0.03 * f); o.cut69 = Math.min(0.9, (s.cut69 || 0.6) + 0.05 * f); }
    return o;
  }, Soul);
  if (Soul.gainText) {
    const gt0 = Layers.below('Soul.gainText', 'v69fourth', Soul);
    Layers.add('Soul.gainText', 'v69fourth', function (s, L) {
      const f = L - 1;
      if (s && s.kind === 'active' && SK69.TYPES[s.type]) {
        if (s.type === 'critUp') return `會心率再 +${2 * f}%`;
        if (s.type === 'dodgeUp') return `閃避率再 +${2 * f}%`;
        if (s.type === 'rout') return `力道再 -${3 * f}%、更容易打散蓄力`;
      }
      return gt0.apply(this, arguments);
    }, Soul);
  }
}

// ---------- 四、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  SK69.q = null;   // 這次出手觸發的效果，出手完再一起處理

  // 會心、閃避：主動技能的加成
  if (E.fx) {
    const fx0 = Layers.below('Explore.fx', 'v69fourth', E);
    Layers.add('Explore.fx', 'v69fourth', function (key, r) {
      const v = fx0.apply(this, arguments);
      if (key !== 'crit') return v;
      const rr = r || E.run, add = SK69.critOn(rr && rr.battle);
      return add ? (v || 0) + add : v;
    }, E);
  }
  if (E.dodgeOf) {
    const do0 = Layers.below('Explore.dodgeOf', 'v69fourth', E);
    Layers.add('Explore.dodgeOf', 'v69fourth', function (id) {
      const v = do0.apply(this, arguments), r = E.run, add = SK69.dodgeOn(r && r.battle);
      return add ? Math.min(Math.max(typeof DODGE_CAP !== 'undefined' ? DODGE_CAP : 0.4, v) + 0.05, v + add) : v;
    }, E);
  }

  // 打中敵人：傷害加成，順便記下觸發的效果
  const boost = (raw, id, x, b, o, crit) => {
    if (!id || (o && o.counter)) return raw;
    const r = E.run;
    let m = 1;
    const rg = SK69.own(id, 'rage'); if (rg && SK69.hpOn(r) && SK69.ratio(r, id) < rg.th) m *= rg.mul;
    const bd = SK69.own(id, 'bossDmg'); if (bd && x === b && b.boss) m *= bd;
    if (b && b.broken && b.hot69) m *= b.hot69;
    const pk = SK69.own(id, 'psnK'); if (pk && ((x.psn65 && x.psn65.left > 0) || SK69.dotBy(x, id))) m *= pk;   // 狐火附骨：敵人身上有毒、還黏著狐火，燒得更旺
    const q = SK69.q; if (q && q.exec && x.hpMax && x.hp / x.hpMax < q.exec.th) { m *= q.exec.mul; q.execHit = true; }
    const sx = q && q.id === id ? q.sx : null;   // 這一招自己的附加效果
    if (sx) {
      if (sx.ramp) m *= 1 + sx.ramp.k * SK69.rampN(x, id, sx.ramp);
      if (sx.critK && crit) m *= sx.critK;
      if (sx.grudge && b.hurt69 && b.hurt69[id]) { m *= sx.grudge.mul; q.grudge = true; }
      if (sx.riposte && b.held69 && b.held69[id]) { m *= sx.riposte.mul; q.riposte = true; }
    }
    if (r.arena && x.mk105 && x.mk105.v) m *= 1 + x.mk105.v;   // 比武時兵器那一層（v105gear）沒有開，招式打出的破綻在這裡加
    return raw * m;
  };
  const after = (dmg, id, x, o) => {
    const q = SK69.q;
    if (!q || !id || id !== q.id || dmg <= 0 || (o && o.counter)) return;
    if (q.sx && q.sx.ramp) SK69.rampUp(x, id, q.sx.ramp);
    if (q.extra) return;
    q.hits.push({ x, dmg });
  };
  const he0 = Layers.below('Explore.hitEnemy', 'v69fourth', E);
  Layers.add('Explore.hitEnemy', 'v69fourth', function (raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b) return he0.apply(this, arguments);
    const a = Array.from(arguments); a[0] = boost(raw, id, b, b, o, crit);
    const dmg = he0.apply(this, a);
    after(dmg, id, b, o);
    return dmg;
  }, E);
  const ha0 = Layers.below('Explore.hitAdd', 'v69fourth', E);
  Layers.add('Explore.hitAdd', 'v69fourth', function (x, raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b) return ha0.apply(this, arguments);
    const a = Array.from(arguments); a[1] = boost(raw, id, x, b, o, crit);
    const dmg = ha0.apply(this, a);
    after(dmg, id, x, o);
    return dmg;
  }, E);

  // 出手後追加的一擊（追擊、多段）
  const extraHit = (id, x, raw, sure, crit) => {
    const r = E.run, b = r.battle, q = SK69.q;
    if (q) q.extra = true;
    try {
      if (x === b) return E.hitEnemy(raw, !!crit, id, { sure: !!sure });
      const d = E.hitAdd(x, raw, !!crit, id, {});
      if (x.hp <= 0) E.addDown(x);
      return d;
    } finally { if (q) q.extra = false; }
  };
  const pickFoe = (b) => { const l = SK69.foes(b); return l.length ? U.pick(l) : null; };

  // 出手完：處理這次觸發的被動和招式附加效果
  const settle = (id, plan, info) => {
    const r = E.run, b = r && r.battle, q = SK69.q;
    if (!b || r.over || !q) return;
    const name = State.name(id), s = plan && plan.kind === 'skill' ? plan.skill : null, x69 = (s && s.sk69) || {};
    const hits = q.hits;
    // 多段：剩下的飛刀
    if (x69.hits > 1 && hits.length) {
      const per = (s.type === 'mag' ? E.mag(id) : E.atk(id)) * (s.mul / x69.hits), out = [];
      let rb = 0;   // 後面這幾把被震回來多少
      for (let k = 1; k < x69.hits; k++) {
        const t = SK69.isDown(r, id) ? null : x69.same && hits[0].x.hp > 0 ? hits[0].x : pickFoe(b); if (!t) break;   // v200：自己被震倒了，剩下的就丟不出去
        const cr = !!x69.critEach && Math.random() < E.critP(id);
        const d = extraHit(id, t, per * (cr ? 1.6 : 1), s.sure, cr);
        if (t === b) rb += b.lastReflect || 0;
        out.push(d < 0 ? `${t.name}閃開` : `${t.name} ${d}${cr ? '（會心）' : ''}`);
        if (b.hp <= 0) break;
      }
      if (out.length) E.log(`${x69.hitTxt || `又有 ${out.length} 把飛刀射中`}：${out.join('、')}${rb ? `，${(b.d.mechInfo && b.d.mechInfo.refl) || '被劍意反震'}（${name}生命 -${rb}）` : ''}。`, 'skill');
    }
    if (q.execHit) E.log(`${name}的刀順著筋骨切進要害，這一刀格外深！`, 'skill');
    // 群體定身機率（拋網、放蜂）
    if (x69.net && hits.length) {
      const got = [];
      for (const t of SK69.foes(b)) {
        if (!hits.some(h => h.x === t)) continue;
        if (t === b) {
          if (E.stunImmune && E.stunImmune(b)) continue;
          const p = b.boss ? x69.net.boss * (typeof Res65 !== 'undefined' ? Res65.stunK(b) : 1) : x69.net.p;
          if (Math.random() < p && (b.boss || typeof Res65 === 'undefined' || Res65.stunOk(b))) { b.stun = true; if (E.stunWary(b)) b.stunImm = Infinity; got.push(b.name); E.emit('stun', {}); }
        } else if (!E.stunImmune(t) && Math.random() < x69.net.p && (typeof Res65 === 'undefined' || Res65.stunOk(t))) { t.stun = true; got.push(t.name); E.emit('stun', { add: true }); }
      }
      if (got.length) E.log(`${got.join('、')}${x69.net.text || '被纏住了'}，下回合不能行動！`, 'good');
    }
    // v70：群體招順便敲碎主將的防禦（隕鐵開天錘）
    if (x69.breakMain && hits.some(h => h.x === b) && b.hp > 0 && !b.broken) {
      b.broken = true; b.brokenAt = b.round; E.emit('break', {});
      const t = b.d && b.d.mechInfo && b.d.mechInfo.brk ? b.d.mechInfo.brk.replace(/^，/, '') : b.mech === 'armor' ? '熔岩甲殼被敲碎了' : b.mech === 'plate' ? '銅甲被拆了下來' : `${b.name}的防禦被擊碎了`;
      E.log(`${t}！`, 'good');
    }
    // v70：震波打到旁邊的敵人（開山破甲錘）
    if (x69.splash && hits.length) {
      const per = (s.type === 'mag' ? E.mag(id) : E.atk(id)) * (s.mul || 1) * x69.splash, out = [];
      for (const t of SK69.foes(b)) { if (hits.some(h => h.x === t)) continue; const d = extraHit(id, t, per, false); out.push(d < 0 ? `${t.name}閃開` : `${t.name} ${d}`); if (b.hp <= 0) break; }
      if (out.length) E.log(`${x69.splashTxt || '震波掃到旁邊'}：${out.join('、')}。`, 'skill');
    }
    // v70：定不住頭目時讓牠下一招變弱（五雷定身符）
    if (x69.fallWeak && hits.some(h => h.x === b) && b.boss && !b.stun && b.hp > 0 && !(b.weak > 0 && b.weak <= x69.fallWeak)) {
      b.weak = Math.min(b.weak || 1, x69.fallWeak);
      E.log(`雷火震得${b.name}手腳發麻，下一次出手的力道 -${Math.round((1 - x69.fallWeak) * 100)}%。`, 'good');
    }
    // v70：打中後回氣（破浪豪拳）
    if (x69.qiBack && hits.length && E.qiAdd && E.qiMax) {
      const g = E.qiAdd(id, Math.round(E.qiMax(id, r) * x69.qiBack), r);
      if (g > 0) E.float(id, '+' + g, '#80c0ff');
    }
    // 招式附帶：把傷害分給傷得最重的隊友
    if (x69.drain && hits.length) {
      const t = SK69.mostHurt(r), tot = hits.reduce((a, h) => a + h.dmg, 0);
      if (t && SK69.ratio(r, t) < 1) { const g = SK69.heal(r, t, tot * x69.drain); if (g > 0) E.log(`流回來的時光落在${State.name(t)}身上，生命 +${g}。`, 'good'); }
    }
    // 2026-12-30：打中以後持續扣血、打出破綻
    if ((x69.dot || x69.mark) && hits.length) {
      const per = new Map(), fresh = [];
      for (const h of hits) per.set(h.x, (per.get(h.x) || 0) + h.dmg);
      for (const [t, d] of per) {
        if (!(t.hp > 0)) continue;
        if (x69.dot && SK69.dotOn(t, id, d, x69.dot)) fresh.push(t.name);
        if (x69.mark && !(t.mk105 && t.mk105.v > x69.mark.v)) {
          t.mk105 = { v: x69.mark.v, by: id };
          if (!t.mk69) { t.mk69 = true; E.log(`${t.name}${x69.mark.txt || '露出了破綻'}。`, 'good'); }
        }
      }
      if (fresh.length && x69.dot.on) E.log(`${fresh.join('、')}${x69.dot.on}。`, 'good');
    }
    if (q.grudge) { b.hurt69[id] = false; if (x69.grudge.txt) E.log(`${name}${x69.grudge.txt}`, 'skill'); }
    if (q.riposte) { b.held69[id] = false; if (x69.riposte.txt) E.log(`${name}${x69.riposte.txt}`, 'skill'); }
    if (x69.dodge && s.type === 'heal') {
      b.dodge69 = { amt: x69.dodge.amt, until: b.round + x69.dodge.turns - 1, name: s.name };
      E.log('大家嘴裡甜甜的，腳步跟著輕快起來，比較容易閃開敵人的攻擊。', 'good');
    }
    // 招式附帶：解除異狀
    if (x69.clean) {
      const had = (typeof Brew !== 'undefined' && Brew.hasAny(b, ['poison', 'weak', 'seal'])) || Object.keys(b.charm || {}).length > 0;
      if (typeof Brew !== 'undefined') Brew.cure(b, ['poison', 'weak', 'seal']);
      b.charm = {};
      if (had) E.log('大家身上的異狀也跟著退掉，像沒發生過一樣。', 'good');
    }
    if (!hits.length || b.hp <= 0 && !E.liveAdds(b).length) return;
    // —— 學會的人自己的被動 ——
    const ps = SK69.own(id, 'psnP');
    if (ps && typeof Res65 !== 'undefined') {
      const tg = hits.map(h => h.x).filter((x, i, a) => x.hp > 0 && a.indexOf(x) === i && Math.random() < ps);
      if (tg.length) Res65.afterSkill({ type: 'mag', psn65: { k: 0.25 } }, tg, id);
    }
    const dr = SK69.own(id, 'drain');
    if (dr && Math.random() < dr.p) {
      const t = SK69.mostHurt(r), tot = hits.reduce((a, h) => a + h.dmg, 0);
      if (t && SK69.ratio(r, t) < 1) { const g = SK69.heal(r, t, tot * dr.k); if (g > 0) E.log(`${name}的藤蔓吸了敵人的生命力，分給${State.name(t)}，生命 +${g}。`, 'good'); }
    }
    const lc = SK69.own(id, 'leech');
    if (lc && SK69.ratio(r, id) < 1) {
      const tot = hits.reduce((a, h) => a + h.dmg, 0), g = SK69.heal(r, id, tot * lc);
      if (g > 0) E.log(`血氣流回${name}的掌心，生命 +${g}。`, 'good');
    }
    const ec = SK69.own(id, 'echo');
    if (ec && !SK69.isDown(r, id) && Math.random() < ec.p) {
      const last = hits[hits.length - 1].x, t = last && last.hp > 0 ? last : pickFoe(b);
      if (t) { const d = extraHit(id, t, E.atk(id) * ec.mul, false); E.log(d < 0 ? `${name}順勢再補一劍，被${t.name}閃開了。` : `${name}劍隨身轉，順勢再補一劍，${t.name}受到 ${d} 點傷害！`, 'skill'); }
    }
  };

  // 出手：新種類的主動技能
  const doType = (id, plan) => {
    const r = E.run, b = r.battle, s = plan.skill, name = State.name(id);
    const qc = E.qiCost ? E.qiCost(s) : 0;
    if (qc) { E.qiAdd(id, -qc, r); E.float(id, '-' + qc, '#80b0ff'); }
    if (s.once) b.used[id + ':' + s.name] = true;
    if (s.type === 'critUp') {
      E.cast(id, s, ['party']);
      b.crit69 = { amt: s.amt || 0.15, name: s.name };
      E.emit('buff', { id });
      E.log(`${name}使出「${s.name}」，大家的兵器上都多了一筆墨，這場戰鬥更容易打出會心一擊！`, 'good');
    } else if (s.type === 'dodgeUp') {
      E.cast(id, s, ['party']);
      b.dodge69 = { amt: s.amt || 0.15, until: b.round + (s.turns || 3) - 1, name: s.name };
      E.emit('buff', { id });
      E.log(`${name}使出「${s.name}」，紅袖翻飛，之後三回合大家更容易閃開攻擊。`, 'good');
    } else if (s.type === 'rout') {
      E.cast(id, s, SK69.foes(b));
      const w = s.wk69 || 0.75;
      if (b.hp > 0) b.weak = Math.min(b.weak || 1, w);
      for (const a of E.liveAdds(b)) a.wk69 = Math.min(a.wk69 || 1, w);
      let note = '';
      if (b.boss && b.charging && b.hp > 0) {
        b.stunTried = true;
        if (Math.random() < (s.cut69 || 0.6)) { b.charging = false; note = `，${b.name}蓄起的力量被殺聲打散了`; }
        else note = `，可是${b.name}還穩穩地蓄著力`;
      }
      E.emit('buff', { id });
      E.log(`${name}彈起「${s.name}」，殺聲四起，敵人下一次出手的力道 -${Math.round((1 - w) * 100)}%${note}！`, 'good');
    }
    return { crit: false };
  };

  const md0 = Layers.below('Explore.memberDo', 'v69fourth', E);
  Layers.add('Explore.memberDo', 'v69fourth', function (id, plan) {
    const s = plan && plan.kind === 'skill' ? plan.skill : null;
    const r = E.run, b = r && r.battle;
    if (b && r.arena) for (const x of [b, ...(b.adds || [])]) if (x && x.mk105 && x.mk105.by === id) delete x.mk105;   // 自己打出的破綻，輪到自己再出手就沒有了
    if (s && SK69.TYPES[s.type]) return doType(id, plan);
    if (!b || !plan || (plan.kind !== 'attack' && plan.kind !== 'skill')) return md0.apply(this, arguments);
    const keep = SK69.q;
    SK69.q = { id, hits: [], exec: s && s.sk69 && s.sk69.exec ? s.sk69.exec : null, sx: (s && s.sk69) || null };
    let args = arguments;
    // 多段：第一把照一般招式打，剩下的出手完再丟
    if (s && s.sk69 && s.sk69.hits > 1) { const one = Object.assign({}, s, { mul: s.mul / s.sk69.hits }); args = [id, Object.assign({}, plan, { skill: one })]; }
    let info;
    try {
      info = md0.apply(this, args);
      settle(id, plan, info);
    } finally { SK69.q = keep; }
    SK69.flush(r);
    if (info && b.hp <= 0) info.ko = true;
    return info;
  }, E);

  // 敵人出手前後：反擊、及時糖水、木甲傀儡、十面埋伏
  const snapHP = (r) => { const o = {}; if (SK69.hpOn(r)) for (const id of r.party) o[id] = r.hp[id]; return o; };
  const react = (r, b, foe, before) => {
    if (!b || r.over || !SK69.hpOn(r)) return;
    // 2026-12-30：挨過打（grudge）、護體擋過頭目的攻擊（riposte）
    for (const id of r.party) if (r.hp[id] < (before[id] || 0)) {
      (b.hurt69 = b.hurt69 || {})[id] = true;
      if (foe === b && b.guard) (b.held69 = b.held69 || {})[b.guard] = true;
    }
    // 牛脾氣：被打中有機會反擊
    for (const id of SK69.who(r, 'counter')) {
      if (!(r.hp[id] < (before[id] || 0)) || !(foe && foe.hp > 0)) continue;
      const c = SK69.own(id, 'counter');
      if (Math.random() >= c.p) continue;
      const d = foe === b ? E.hitEnemy(E.atk(id) * c.mul, false, id, { counter: true }) : E.hitAdd(foe, E.atk(id) * c.mul, false, id, { counter: true });
      if (d >= 0) { E.log(`${State.name(id)}脾氣上來，掄起拳頭還手，${foe.name}受到 ${d} 點傷害！`, 'skill'); }
      if (foe !== b && foe.hp <= 0) E.addDown(foe);
    }
    // 及時糖水：隊友危急時有機會馬上補一碗（每回合一次）
    for (const id of SK69.who(r, 'sweet')) {
      const c = SK69.own(id, 'sweet');
      if (b.sweet69 === b.round) break;
      const low = SK69.alive(r).filter(t => SK69.ratio(r, t) < c.th).sort((p, q) => SK69.ratio(r, p) - SK69.ratio(r, q))[0];
      if (!low || Math.random() >= c.p) continue;
      b.sweet69 = b.round;
      const at = G.companions[id].attr || {};
      const g = SK69.heal(r, low, (18 + (at.cook || 0) * 0.5) * (typeof HP42 !== 'undefined' ? HP42.ONE : 1.3));
      if (g > 0) E.log(`${State.name(id)}趕緊遞上一碗糖水，${State.name(low)}生命 +${g}。`, 'good');
    }
  };
  // v200：頭目蓄殺招、放殺招的那幾手不會走到這一層，由 v72boss 叫這裡補（fn 回傳 undefined 表示這一手照舊，不用補）
  SK69.foeTurn = (r, b, fn) => {
    const before = snapHP(r), v = fn();
    if (v !== undefined) { react(r, b, b, before); SK69.flush(r); }
    return v;
  };
  const em0 = Layers.below('Explore.enemyMain', 'v69fourth', E);
  if (em0) Layers.add('Explore.enemyMain', 'v69fourth', function () {
    const r = E.run, b = r && r.battle, before = snapHP(r);
    const v = em0.apply(this, arguments);
    react(r, b, b, before);
    SK69.flush(r);
    return v;
  }, E);
  const aa0 = Layers.below('Explore.addAttack', 'v69fourth', E);
  if (aa0) Layers.add('Explore.addAttack', 'v69fourth', function (a) {
    const r = E.run, b = r && r.battle, before = snapHP(r);
    let v;
    if (a && a.wk69 && a.wk69 < 1 && !a.stun) {   // 十面埋伏：這一次出手變弱
      const w = a.wk69, m0 = E.mitigate;
      a.wk69 = null;
      E.mitigate = function () { return m0.apply(this, arguments) * w; };
      try { v = aa0.apply(this, arguments); } finally { E.mitigate = m0; }
    } else v = aa0.apply(this, arguments);
    react(r, b, a, before);
    SK69.flush(r);
    return v;
  }, E);

  // 木甲傀儡：替全隊擋傷害，打壞為止
  const mi0 = Layers.below('Explore.mitigate', 'v69fourth', E);
  if (mi0) Layers.add('Explore.mitigate', 'v69fourth', function (dmg, b) {
    let v = mi0.apply(this, arguments);
    const p = b && b.pup69;
    if (p) { p.last = 0; p.lastNote = null; }
    if (p && p.hp > 0 && v > 0) {
      const cut = Math.min(p.hp, v * 0.7);   // 傀儡擋得住大半，剩下的照樣打到人
      p.hp -= cut; v -= cut; p.last = cut;
      if (p.hp <= 0.5) { p.hp = 0; p.lastNote = `${State.name(p.by)}的木甲傀儡被打散了。`; (SK69.notes = SK69.notes || []).push(p.lastNote); }
    }
    return v;
  }, E);
  // 這一下被閃開了：傷害是先算好才挑人、判定閃避的，傀儡剛才替這一下擋掉的要還回去
  const dg0 = Layers.below('Explore.dodged', 'v69fourth', E);
  if (dg0) Layers.add('Explore.dodged', 'v69fourth', function () {
    const out = dg0.apply(this, arguments);
    const b = E.run && E.run.battle, p = b && b.pup69;
    if (out && p && p.last > 0) {
      p.hp += p.last;
      if (p.lastNote && SK69.notes) { const i = SK69.notes.lastIndexOf(p.lastNote); if (i >= 0) SK69.notes.splice(i, 1); }
    }
    if (p) { p.last = 0; p.lastNote = null; }
    return out;
  }, E);

  // 開打：獸夾、開場白、木甲傀儡、趁熱打鐵（startBattle 排出手順序之前會呼叫 passiveAuras）
  SK69.open = function (b) {
    const r = E.run;
    if (!b || !r || r.over || r.battle !== b || b.open69) return;
    b.open69 = true;
    // 獸夾
    const sn = SK69.who(r, 'snare')[0];
    if (sn && !r.arena) {
      const c = SK69.own(sn, 'snare'), got = [];
      if (b.boss) { if (Math.random() < c.boss * (typeof Res65 !== 'undefined' ? Res65.stunK(b) : 1)) { b.stun = true; got.push(b.name); } }
      else if (Math.random() < c.p && (typeof Res65 === 'undefined' || Res65.stunOk(b))) { b.stun = true; got.push(b.name); }
      for (const a of E.liveAdds(b)) if (Math.random() < c.p && (typeof Res65 === 'undefined' || Res65.stunOk(a))) { a.stun = true; got.push(a.name); }
      if (got.length) E.log(`${got.join('、')}一腳踩中${State.name(sn)}埋好的獸夾，第一回合不能行動！`, 'good');
    }
    // 開場白
    const ry = SK69.who(r, 'qiStart')[0];
    if (ry && E.qiAdd && E.qiMax) {
      const k = SK69.own(ry, 'qiStart');
      let tot = 0;
      for (const t of SK69.alive(r)) tot += E.qiAdd(t, Math.round(E.qiMax(t, r) * k), r) || 0;
      if (tot > 0) E.log(`${State.name(ry)}先說了一段開場白，大家精神一振，全隊真氣回復 ${tot}。`, 'good');
    }
    // 木甲傀儡
    const pu = SK69.who(r, 'puppet')[0];
    if (pu) {
      const k = SK69.own(pu, 'puppet'), mx = SK69.hpOn(r) ? (r.hpMax[pu] || 0) : (typeof HP48 !== 'undefined' ? HP48.max(pu) : 100);
      b.pup69 = { by: pu, hp: Math.max(1, Math.round(mx * k)) };
      E.log(`${State.name(pu)}放出一具木甲傀儡，擋在大家前面。`, 'good');
    }
    // 趁熱打鐵
    const tb = SK69.who(r, 'hot')[0];
    if (tb) { b.hot69 = SK69.own(tb, 'hot'); b.hot69by = tb; }
  };
  const pa0 = Layers.below('Explore.passiveAuras', 'v69fourth', E);
  Layers.add('Explore.passiveAuras', 'v69fourth', function (b) {
    // 獸夾要擲骰，是戰鬥邏輯。頭目戰重播（v66）把 passiveAuras 當成畫面（RP66.vis），裡面的 Math.random 不會錄下來，
    // 同一場重播每次誰踩中都不一樣。開場這一段把 vis 暫時歸零，錄的時候和播的時候都用種子亂數
    const R = typeof RP66 !== 'undefined' ? RP66 : null, vis = R ? R.vis : 0;
    if (R) R.vis = 0;
    try { SK69.open(b); } catch (e) { if (typeof console !== 'undefined') console.warn('v69 open', e); } finally { if (R) R.vis = vis; }
    return pa0 ? pa0.apply(this, arguments) : undefined;
  }, E);

  // 隊友倒下：歸航燈
  if (typeof HP42 !== 'undefined' && HP42.knock) {
    const kn0 = Layers.below('HP42.knock', 'v69fourth', HP42);
    Layers.add('HP42.knock', 'v69fourth', function (r, id, quiet) {
      const was = HP42.down(r, id);
      const v = kn0.apply(this, arguments);
      const b = r && r.battle;
      if (!was && b && !r.over && HP42.down(r, id)) (r.lamp69 = r.lamp69 || []).push(id);
      return v;
    }, HP42);
  }
  // 倒下的人要不要喚回來、傀儡打壞的提示
  SK69.flush = function (r) {
    const b = r && r.battle;
    if (SK69.notes && SK69.notes.length) { const n = SK69.notes; SK69.notes = []; if (b) for (const t of n) E.log(Array.isArray(t) ? t[0] : t, Array.isArray(t) ? t[1] : 'dim'); }
    if (!r || !r.lamp69 || !r.lamp69.length) return;
    const q = r.lamp69; r.lamp69 = [];
    if (!b || r.over || b.lamp69 || !SK69.hpOn(r)) return;
    if (typeof HP42.flush === 'function') HP42.flush(r);
    for (const t of q) {
      if (!HP42.down(r, t)) continue;
      const hz = SK69.who(r, 'lamp').find(x => x !== t);
      if (!hz) break;
      const c = SK69.own(hz, 'lamp');
      b.lamp69 = true;   // 每場一次（不管成不成）
      if (Math.random() >= c.p) break;
      const n = HP42.revive(r, t, c.pct);
      if (n > 0) E.log(`${State.name(hz)}唱起歸航的歌，${State.name(t)}聽見歌聲，又站了起來（生命 ${n}）！`, 'good');
      break;
    }
  };

  // 打倒敵人：烤全羊
  const ad0 = Layers.below('Explore.addDown', 'v69fourth', E);
  if (ad0) Layers.add('Explore.addDown', 'v69fourth', function (a) {
    const v = ad0.apply(this, arguments);
    SK69.onKill(a);
    return v;
  }, E);
  SK69.onKill = function (x) {
    const r = E.run, b = r && r.battle;
    if (!b || r.over || !x || x.feast69) return;
    x.feast69 = true;
    const ai = SK69.who(r, 'feast')[0];
    if (!ai || !SK69.hpOn(r)) return;
    const k = SK69.own(ai, 'feast');
    const got = SK69.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round((r.hpMax[t] || 0) * k)) }));
    HP42.floats(got);
    if (got.some(g => g.n > 0)) E.log(`${State.name(ai)}烤了點肉分給大家，${HP42.healText(got)}。`, 'good');
  };
  if (E.win) {
    const w0 = Layers.below('Explore.win', 'v69fourth', E);
    Layers.add('Explore.win', 'v69fourth', function () {
      const r = E.run, b = r && r.battle;
      // 主將倒下也算打倒一個敵人（探索途中生命會帶到下一場）
      if (b && b.hp <= 0) SK69.onKill(b);
      return w0.apply(this, arguments);
    }, E);
  }

  // 每回合結束：陳年老茶
  const re0 = Layers.below('Explore.roundEnd', 'v69fourth', E);
  Layers.add('Explore.roundEnd', 'v69fourth', function () {
    const r = E.run, b = r && r.battle;
    if (b && !r.over && b.hp > 0 && SK69.hpOn(r)) {
      const sp = SK69.who(r, 'tea')[0];
      if (sp) {
        const c = SK69.own(sp, 'tea'), nm = State.name(sp);
        const got = SK69.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.round((r.hpMax[t] || 0) * c.hp)) }));
        HP42.floats(got);
        let qi = 0;
        if (E.qiAdd && E.qiMax) for (const t of SK69.alive(r)) qi += E.qiAdd(t, Math.round(E.qiMax(t, r) * c.qi), r) || 0;
        const parts = [];
        if (got.some(g => g.n > 0)) parts.push(HP42.healText(got));
        if (qi > 0) parts.push(`真氣共回復 ${qi}`);
        let cured = '';
        if (typeof Brew !== 'undefined' && b.mst && Math.random() < c.clean) {
          const t = SK69.alive(r).find(t => b.mst[t] && (b.mst[t].poison > 0 || b.mst[t].weak > 0));
          if (t) { b.mst[t].poison = 0; b.mst[t].weak = 0; cured = `，${State.name(t)}身上的毒和虛弱也退了`; }
        }
        if (cured || ((parts.length) && !b.tea69)) { b.tea69 = true; E.log(`大家喝了${nm}的陳年老茶，${parts.join('，') || '精神好了一些'}${cured}。`, 'good'); }
      }
    }
    const v = re0.apply(this, arguments);
    SK69.flush(r);
    return v;
  }, E);

  // 戰鬥畫面：還在作用的效果
  const ph0 = Layers.below('Explore.partyHTML', 'v69fourth', E);
  if (ph0) Layers.add('Explore.partyHTML', 'v69fourth', function (r) {
    const h = ph0.apply(this, arguments), b = r && r.battle;
    if (!b || r.over) return h;
    const parts = [];
    if (b.crit69) parts.push(`${b.crit69.name}（會心 +${Math.round(b.crit69.amt * 100)}%）`);
    if (SK69.dodgeOn(b)) parts.push(`${b.dodge69.name}（剩 ${b.dodge69.until - b.round + 1} 回合）`);
    if (b.pup69 && b.pup69.hp > 0) parts.push('木甲傀儡擋在前面');
    if (b.hot69 && b.broken) parts.push('趁熱打鐵');
    return parts.length ? h + `<div class="ex-st ex-st68">${parts.join('・')}</div>` : h;
  }, E);
})();

// ---------- 五、自動戰鬥 ----------
if (typeof autoPlan === 'function') {
  const ap0 = autoPlan;
  const hard = (b, r) => !!(b.boss || b.elite || r.arena || (Explore.liveAdds && Explore.liveAdds(b).length >= 2));
  autoPlan = function (id, b, r) {
    const plan = ap0.apply(this, arguments);
    if (!b || !r || r.over || !plan) return plan;
    if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }
    const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
    // 庖丁解牛：要打的敵人快倒了，就換這一刀
    if (plan.kind === 'attack' || (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'atk' || plan.skill.type === 'mag') && !(b.charging && (plan.skill.stun || plan.skill.interrupt || plan.skill.weak)))) {
      const ex = Skills.actives(id).find(s => s.sk69 && s.sk69.exec && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
      const t = ex && Explore.target ? Explore.target(b) : null;
      if (ex && t && t.hpMax && t.hp / t.hpMax < ex.sk69.exec.th) return { kind: 'skill', skill: ex };
    }
    const mine = Skills.actives(id).filter(s => SK69.TYPES[s.type] && (!s.once || !b.used[id + ':' + s.name]) && qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
    if (!mine.length) return plan;
    const pick = (t) => mine.find(s => s.type === t);
    const P = plan.kind === 'potion' ? POTIONS[plan.potion] : null;
    const busy = (plan.kind === 'skill' && plan.skill && (plan.skill.type === 'revive' || plan.skill.type === 'heal' || plan.skill.type === 'guard' || plan.skill.type === 'cover' || plan.skill.type === 'cleanse')) || (P && (P.revive || P.reviveAll || P.heal || P.cure));
    if (busy) return plan;
    // 十面埋伏：頭目蓄力時先打散；小兵多的時候先壓一壓
    const rt = pick('rout');
    if (rt && b.charging && b.boss && !b.stunTried) return { kind: 'skill', skill: rt };
    if (b.charging && plan.kind === 'skill' && plan.skill && (plan.skill.stun || plan.skill.interrupt || plan.skill.weak)) return plan;
    if (rt && b.charging && !(b.weak < 1)) return { kind: 'skill', skill: rt };
    // 閃避加成（v166 起紅綃的旋袖改成情焰舞，目前沒有夥伴用這一型）：硬仗開頭或敵人蓄力時
    const dg = pick('dodgeUp');
    if (dg && !SK69.dodgeOn(b) && hard(b, r) && (b.round <= 2 || b.charging)) return { kind: 'skill', skill: dg };
    // 點睛：硬仗一開始就點
    const cu = pick('critUp');
    if (cu && !b.crit69 && hard(b, r) && b.round <= 3) return { kind: 'skill', skill: cu };
    if (rt && Explore.liveAdds(b).length >= 2 && b.round <= 2 && plan.kind !== 'skill') return { kind: 'skill', skill: rt };
    if (plan.kind === 'defend' && rt && !(b.weak < 1)) return { kind: 'skill', skill: rt };
    return plan;
  };
}

;
// ===== [v70skill.js] 技能分工，搶先、扶起、擒賊擒王 =====
// ============================================================
//  v70：docs/v68-技能整理.md 第七節 6～10 項
//  6. 同一人身上被取代的那招，各給自己的用途
//     破甲錘（姜鐵兒）→ 單體破防的主力（v70 ×1.7，v71 改成 ×1.5、真氣 6）｜隕鐵開天錘 → 群體（v71 ×1.2），順便擊碎主將的防禦
//     流雲劍式（蘇嵐）→ 群體必中｜方天畫戟（呂布）→ 群體橫掃
//  7. 遭埋伏減半只留劍無歸、沈硯（和少掌櫃學自沈硯的捕快慧眼）
//     警覺（蘇嵐）→ 開打第一回合全隊搶先出手｜巡更（鍾晚）→ 打完仗倒下的人站起來時生命比較多
//     獵人之眼（墨羽）→ 全隊會心率 +5%｜千年同心（拾光）→ 戰後回復全隊生命 2%（12-13 起 4%）
//  8. 比武受傷 -10% 只留天下無雙、血煞護體
//     擒賊擒王（沈硯）→ 頭目戰中每打倒一個小兵，頭目下一次出手變弱｜定海神樁拿掉比武減傷
//  9. 少掌櫃：猛火快炒（弱化）、客似雲來（每天多來幾組客人）、開山破甲錘（震到旁邊的敵人）、
//     五雷定身符（定不住頭目時讓牠下一招變弱）、破浪豪拳（打中後回氣）
// 10. 漁火謠：多一個小費 +4%
//  （載入順序：排在 js/v69fourth.js 後面；招式附加效果 sk69 由 v69fourth.js 處理）
// ============================================================

const SK70 = {
  RISE: 0.3,          // 巡更：打完仗倒下的人站起來時的生命
  KINGPIN: 0.7,       // 擒賊擒王：頭目下一次出手的力道
  PLAQUE: 0.06,       // 客似雲來：每天多來的客人（佔原本的比例，至少一組）
  // 隊上有人學會、帶著某個 fx70 效果
  party(r, key) {
    if (!r || typeof Skills === 'undefined') return null;
    for (const id of r.party || []) for (const s of Skills.learned(id)) if (s.fx70 && s.fx70[key] != null) return { id, v: s.fx70[key], s };
    return null;
  },
};

// ---------- 一、技能資料 ----------
(function () {
  if (typeof CHAR_SKILLS === 'undefined') return;
  const find = (id, name) => { const d = CHAR_SKILLS[id]; return d && d.skills ? d.skills.find(x => x && x.name === name) : null; };
  const set = (s, patch, drop) => { if (!s) return; for (const k of drop || []) delete s[k]; Object.assign(s, patch); s.v70 = true; };
  const fxSet = (s, add, drop) => { if (!s) return; s.fx = Object.assign({}, s.fx || {}); for (const k of drop || []) delete s.fx[k]; Object.assign(s.fx, add || {}); if (!Object.keys(s.fx).length) delete s.fx; };

  // —— 6. 同一人身上的取代 ——
  set(find('tie', '破甲錘'), { mul: 1.5, cost: 6, desc: '攻擊 ×1.5，一錘擊碎敵人的防禦；對石怪與機關再 ×1.35' });
  set(find('tie', '隕鐵開天錘'), { aoe: true, mul: 1.2, cost: 7, sk69: { breakMain: true }, desc: '攻擊 ×1.2，隕鐵大錘砸向地面，打中所有敵人，還會擊碎主將的防禦；對石怪與機關再 ×1.35' }, ['broken']);
  set(find('qing', '流雲劍式'), { aoe: true, mul: 1.3, cost: 7, desc: '攻擊 ×1.3，劍走流雲，掃過所有敵人，必定命中；比武時再 ×1.4' });
  set(find('lubu', '方天畫戟'), { aoe: true, mul: 1.4, cost: 9, desc: '攻擊 ×1.4，畫戟一掃，打中所有敵人；比武時再 ×1.5' }, ['qi']);

  // —— 7. 遭埋伏減半 ——
  const jj = find('qing', '警覺');
  if (jj) { set(jj, { fx70: { first: true }, desc: '蘇嵐一向比別人早一步察覺動靜。開打的第一回合，全隊都比敵人先出手' }); delete jj.fx; }
  const xg = find('zhongwan', '巡更'); fxSet(xg, null, ['ambush']); set(xg, { fx70: { rise: SK70.RISE }, desc: '全隊受到的傷害 -10%；打完以後，鍾晚會把倒下的隊友扶起來，生命回復到三成' });
  const lr = find('moyu', '獵人之眼'); fxSet(lr, { crit: 0.05 }, ['ambush']); set(lr, { desc: '打倒妖物更容易掉食材、全隊會心率 +5%；山林開路：冒險隊成功率 +8%、搜刮 +25%、經驗 +20%' });
  const tx = find('shiguang', '千年同心'); fxSet(tx, { snack: 8 }, ['ambush']); set(tx, { desc: '跑堂時口才 +100；料理踢館掌勺評分 +10；全隊受到的傷害 -12%；每場戰鬥後全隊回復 4% 生命' });

  // —— 8. 比武受傷 -10% ——
  const qz = find('shenyan', '擒賊擒王'); fxSet(qz, null, ['duelDmg', 'duelWard']); set(qz, { fx70: { kingpin: SK70.KINGPIN }, desc: '先收拾嘍囉，再對付頭目。頭目戰中每打倒一個小兵，頭目下一次出手的力道 -30%' });
  const dh = find('hailao', '定海神樁'); fxSet(dh, null, ['duelWard']); set(dh, { desc: '移動消耗體力 -12%、全隊會心率 +8%；船老大領航：冒險隊成功率 +8%、搜刮 +30%' });

  // —— 10. 漁火謠 ——
  const yh = find('haire', '漁火謠');
  if (yh) set(yh, { show: Object.assign({}, yh.show || {}, { tip: 0.04 }), desc: '在表演台上唱東海的漁歌：同一層樓的客人等菜更有耐心，小費 +4%' });

  // —— 9. 少掌櫃 ——
  if (typeof PLAYER_SKILLS !== 'undefined') {
    const P = PLAYER_SKILLS;
    set(P.p_fry, { wk65: true, desc: '把灶上的大火搬到陣前：術法 ×2.0，耗的真氣比別的招式少；被燒到的敵人會被弱化' });
    set(P.p_plaque, { plaque70: true, desc: '雲來子手札裡寫的待客之道：站櫃檯時口才 +40；全店經營經驗 +8%；少掌櫃站櫃檯的日子，每天多來幾組客人' });
    // v130：P.hammer 換成冶煉的「姜家鍛法」（battle-07 的 ALL_PSK），這裡原本的震波和說明拿掉
    set(P.charm, { sk69: { fallWeak: 0.75 }, desc: '術法 ×2.0（對殭屍鬼魅再 ×1.25），並有機會定住敵人，讓敵人下回合無法行動；定不住頭目時，雷火也會讓牠下一次出手的力道 -25%' });
    set(P.ps_hailao, { sk69: { qiBack: 0.08 }, desc: '一記破浪重拳打在要害上：攻擊 ×2.1，必定命中（對野獸再 ×1.35、精靈水妖再 ×1.2）；打中以後借著浪頭的力，回復一些真氣' });
  }
  // 技能圖示：fx70 的被動算「戰鬥」
  if (typeof SKI47 !== 'undefined' && SKI47.cats) {
    const c0 = Layers.below('SKI47.cats', 'v70skill', SKI47);
    Layers.add('SKI47.cats', 'v70skill', function (s) { const l = c0.apply(this, arguments); return s && s.fx70 ? ['fight', ...l.filter(k => k !== 'fight')] : l; }, SKI47);
  }
})();

// ---------- 二、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;

  // 警覺：第一回合全隊搶先
  const bo0 = Layers.below('Explore.buildOrder', 'v70skill', E);
  if (bo0) Layers.add('Explore.buildOrder', 'v70skill', function (b, r) {
    const L = bo0.apply(this, arguments), rr = r || E.run;
    if (!b || b.round !== 1) return L;
    const f = SK70.party(rr, 'first');
    if (!f || (typeof HP42 !== 'undefined' && rr.hp && HP42.down(rr, f.id))) return L;
    const me = L.filter(u => u.id && u.pin !== 'last'), rest = L.filter(u => !(u.id && u.pin !== 'last'));
    if (!b.first70) { b.first70 = true; E.log(`${State.name(f.id)}早一步察覺動靜，大家搶在敵人前面出手！`, 'good'); }
    return [...me, ...rest];
  }, E);

  // 擒賊擒王：頭目戰中打倒小兵，頭目下一招變弱
  const ad0 = Layers.below('Explore.addDown', 'v70skill', E);
  if (ad0) Layers.add('Explore.addDown', 'v70skill', function (a) {
    const v = ad0.apply(this, arguments);
    const r = E.run, b = r && r.battle;
    if (b && b.boss && !r.over && b.hp > 0) {
      const k = SK70.party(r, 'kingpin');
      if (k && !(typeof HP42 !== 'undefined' && r.hp && HP42.down(r, k.id))) {
        b.weak = Math.min(b.weak || 1, k.v);
        E.log(`嘍囉一倒，${b.name}亂了陣腳，下一次出手的力道 -${Math.round((1 - k.v) * 100)}%。`, 'good');
      }
    }
    return v;
  }, E);

  // 巡更：打完仗倒下的人站起來時生命比較多
  if (typeof HP42 !== 'undefined' && HP42.rise) {
    const ri0 = Layers.below('HP42.rise', 'v70skill', HP42);
    Layers.add('HP42.rise', 'v70skill', function (r) {
      const x = SK70.party(r, 'rise');
      if (!x || HP42.down(r, x.id)) return ri0.apply(this, arguments);
      const keep = HP42.RISE;
      HP42.RISE = Math.max(keep, x.v);
      try { return ri0.apply(this, arguments); } finally { HP42.RISE = keep; }
    }, HP42);
  }
})();

// ---------- 三、經營：客似雲來 ----------
(function () {
  if (typeof Sim === 'undefined' || !Sim.init) return;
  const in0 = Layers.below('Sim.init', 'v70skill', Sim);
  Layers.add('Sim.init', 'v70skill', function () {
    const out = in0.apply(this, arguments);
    try {
      const d = this.desk, pid = d && (d.id || d.cid);
      const on = pid === 'player' && typeof Skills !== 'undefined' && Skills.learned('player').some(s => s.plaque70);
      if (on && !this.bq && Array.isArray(this.arrivals) && this.sampleArrival) {   // 包場那天不接散客，不加人
        const n = Math.max(1, Math.round((this.expected || 0) * SK70.PLAQUE));
        for (let i = 0; i < n; i++) this.arrivals.push({ t: this.sampleArrival(OPEN_MIN, CLOSE_MIN - 30) });
        this.arrivals.sort((a, b) => a.t - b.t);
        this.expected = (this.expected || 0) + n;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v70 plaque', e); }
    return out;
  }, Sim);
})();

;
// ===== [v71combo.js] 外出組合的新效果，回血、回氣、多帶藥 =====
// ============================================================
//  v71 外出組合：效果的種類變多（2026-12-13，使用者：「外出組合能力稍微調整讓變化更豐富」）
//  ・原本的效果只有普攻、招式、對某類、對頭目、會心、減傷、療傷、經驗、搜刮、趕路十種，
//    而且光是「普攻 +6%」就有五個人。新增七種：
//      regen 每回合回血｜qi 開戰回氣｜first 第一回合搶先｜pot 頭目戰多一次藥
//      rise 戰後倒下的人站起來時生命比較多｜clean 有時解掉隊友的毒和虛弱｜money 銅錢
//  ・每個人一個人帶時的效果重新分配，盡量貼近身分；戰鬥偏弱的夥伴拿比較實用的效果，
//    最強的幾位（劍無歸、瑤光）的戰鬥加成稍微往下
//  ・特別的兩人組合：改了 8 組、新增 13 組，大多給平常很少上場的夥伴
//  ・沒特別寫的兩人組合照舊：兩人的效果加起來再 ×1.2（COMBO_MIX）
//  （載入順序：… → v37team → … → v45love → … → v70skill → v71combo）
// ============================================================

const CMB71 = {
  CAP: { regen: 0.03, qi: 0.15, clean: 0.5, rise: 0.4, pot: 1 },
  // 一個人帶時的效果（名稱不變）
  SOLO: {
    lian:     { heal: 0.08, regen: 0.01 },
    qing:     { atk: 0.04, crit: 0.02 },
    mo:       { exp: 0.05, boss: 0.02 },
    miao:     { loot: 0.04, regen: 0.015 },
    shan:     { move: 0.07, taken: 0.02 },
    jiu:      { vs: { spirit: 0.06 }, move: 0.04 },
    tie:      { vs: { stone: 0.06 } },
    xuan:     { vs: { undead: 0.06 } },
    jinling:  { crit: 0.03, heal: 0.04 },
    shenyan:  { boss: 0.04 },
    ruyan:    { loot: 0.04, money: 0.15 },
    aishan:   { atk: 0.05, move: 0.04 },
    yan:      { skill: 0.03, exp: 0.03 },
    xiefu:    { taken: 0.05 },
    lubu:     { atk: 0.07 },
    yaoguang: { qi: 0.08 },
    baizhi:   { heal: 0.08, clean: 0.25 },   // v71b：療傷 6% → 8%
    moyu:     { vs: { beast: 0.06 }, loot: 0.03 },
    aniu:     { taken: 0.02, pot: 1 },
    sunpo:    { exp: 0.03, regen: 0.015 },
    haire:    { move: 0.05, first: true },
    mohui:    { taken: 0.04 },
    tiangu:   { qi: 0.08, heal: 0.05 },      // v71b：療傷 3% → 5%
    hailao:   { atk: 0.06 },
    zhongwan: { exp: 0.05 },
    guqu:     { skill: 0.05 },
    hongxiao: { crit: 0.03, atk: 0.02 },
    xiaoqi:   { loot: 0.05, first: true },
    qiushui:  { move: 0.07, loot: 0.03 },
    laohuai:  { taken: 0.03, rise: 0.25 },
    huiming:  { vs: { undead: 0.05 }, clean: 0.2 },
    xueshou:  { atk: 0.06 },
    shiguang: { atk: 0.03, regen: 0.01, exp: 0.03 },
  },
  // 改效果的特別組合（名稱不變）
  PAIR_FX: {
    'lian+baizhi':   { heal: 0.15, regen: 0.025 },
    'sunpo+baizhi':  { heal: 0.12, clean: 0.4, regen: 0.015 },
    'miao+baizhi':   { heal: 0.1, regen: 0.02, loot: 0.1 },
    'jiu+sunpo':     { qi: 0.1, exp: 0.1 },
    'shan+aniu':     { taken: 0.08, pot: 1 },
    'hailao+haire':  { move: 0.15, taken: 0.05, first: true },
    'yan+yaoguang':  { skill: 0.1, boss: 0.04 },
    'miao+laohuai':  { loot: 0.12, regen: 0.02, rise: 0.3 },
  },
  // 新的特別組合
  PAIR_NEW: {
    'aniu+tiangu':     ['碼頭糖水', { pot: 1, qi: 0.1, taken: 0.04 }],
    'sunpo+tiangu':    ['灶邊閒話', { regen: 0.025, qi: 0.1 }],
    'baizhi+huiming':  ['懸壺拈花', { heal: 0.12, clean: 0.45, vs: { undead: 0.08 } }],
    'jiu+xiaoqi':      ['狐火飛刀', { crit: 0.05, first: true, loot: 0.1 }],
    'guqu+ruyan':      ['說唱江湖', { skill: 0.08, money: 0.25 }],
    'hongxiao+ruyan':  ['紅袖說書', { crit: 0.06, money: 0.2 }],
    'qiushui+haire':   ['漁火引路', { move: 0.2, first: true, loot: 0.08 }],
    'aniu+laohuai':    ['扎根扛鼎', { taken: 0.1, rise: 0.35 }],
    'xiefu+mohui':     ['機關鏡影', { taken: 0.12, qi: 0.06 }],
    'jinling+tiangu':  ['甜鹹雙絕', { qi: 0.1, heal: 0.12, crit: 0.03 }],
    'lian+tiangu':     ['糖水藥膳', { regen: 0.025, heal: 0.12 }],
    'moyu+jinling':    ['獵戶灶台', { vs: { beast: 0.12 }, crit: 0.04, loot: 0.08 }],
    'xueshou+jinling': ['正邪雙廚', { atk: 0.1, crit: 0.05 }],
  },
  // 帶著某個效果、還站著的組合成員（給「搶先」「扶起」的台詞用）
  who(r, key) {
    const c = r && r.combo; if (!c) return null;
    const ids = c.ids || [];
    const up = (id) => !(typeof HP42 !== 'undefined' && r.hp && HP42.down(r, id));
    const own = ids.find(id => up(id) && COMBO_SOLO[id] && COMBO_SOLO[id][2] && COMBO_SOLO[id][2][key] != null);
    return own || ids.find(up) || null;
  },
};

// ---------- 一、資料 ----------
(function () {
  if (typeof COMBO_SOLO === 'undefined') return;
  for (const id in CMB71.SOLO) if (COMBO_SOLO[id]) COMBO_SOLO[id][2] = CMB71.SOLO[id];
  for (const k in CMB71.PAIR_FX) { const p = COMBO_PAIR[k] || COMBO_PAIR[k.split('+').reverse().join('+')]; if (p) p[1] = CMB71.PAIR_FX[k]; }
  for (const k in CMB71.PAIR_NEW) COMBO_PAIR[k] = CMB71.PAIR_NEW[k];

  // 合併：搶先是有或沒有；藥品最多多一次，不乘 1.2；回血、回氣等有上限
  Combo.merge = function (list, k = 1) {
    const o = {};
    for (const fx of list) for (const x in fx || {}) {
      if (x === 'vs') { o.vs = o.vs || {}; for (const t in fx.vs) o.vs[t] = (o.vs[t] || 0) + fx.vs[t]; }
      else if (x === 'first') { if (fx.first) o.first = true; }
      else if (x === 'pot') o.pot = (o.pot || 0) + fx.pot;
      else o[x] = (o[x] || 0) + fx[x];
    }
    const r = (v) => Math.round(v * k * 1000) / 1000;
    for (const x in o) {
      if (x === 'vs') { for (const t in o.vs) o.vs[t] = r(o.vs[t]); }
      else if (x === 'first') continue;
      else if (x === 'pot') o.pot = Math.min(CMB71.CAP.pot, Math.round(o.pot));
      else o[x] = r(o[x]);
      if (CMB71.CAP[x] != null && x !== 'pot') o[x] = Math.min(CMB71.CAP[x], o[x]);
    }
    return o;
  };

  // 文字：舊的十種照舊，新的接在後面
  const tx0 = Layers.below('Combo.text', 'v71combo', Combo);
  Layers.add('Combo.text', 'v71combo', function (fx) {
    const p = (v) => Math.round(v * 100) + '%', out = [];
    const base = tx0.call(this, fx);
    if (base) out.push(base);
    if (fx.first) out.push('第一回合搶先出手');
    if (fx.regen) out.push(`每回合回復生命 ${p(fx.regen)}`);
    if (fx.qi) out.push(`開戰回復真氣 ${p(fx.qi)}`);
    if (fx.pot) out.push(`每場藥品 +${fx.pot} 次`);
    if (fx.rise) out.push(`戰後倒下的人回復到 ${p(fx.rise)} 生命`);
    if (fx.clean) out.push('有時解掉隊友的毒和虛弱');
    if (fx.money) out.push(`銅錢 +${p(fx.money)}`);
    return out.join('・');
  }, Combo);
})();

// ---------- 二、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof Combo === 'undefined') return;
  const E = Explore;

  // 頭目戰多一次藥、銅錢
  const f0 = Layers.below('Explore.fx', 'v71combo', E);
  Layers.add('Explore.fx', 'v71combo', function (key, r = E.run) {
    const v = f0.call(this, key, r);
    if (key !== 'potMore' && key !== 'money') return v;
    const fx = Combo.fx(r);
    if (!fx) return v;
    if (key === 'potMore' && fx.pot) return (v || 0) + fx.pot;
    if (key === 'money' && fx.money) return (v || 1) * (1 + fx.money);
    return v;
  }, E);

  // 搶先、扶起：接在 v70 的同一套上（隊上有人的技能已經有，就取比較好的）
  if (typeof SK70 !== 'undefined') {
    const pt0 = Layers.below('SK70.party', 'v71combo', SK70);
    Layers.add('SK70.party', 'v71combo', function (r, key) {
      const v = pt0.apply(this, arguments);
      if (key !== 'first' && key !== 'rise') return v;
      const fx = Combo.fx(r);
      if (!fx || !fx[key]) return v;
      if (key === 'first' && v) return v;
      if (key === 'rise' && v && v.v >= fx.rise) return v;
      const id = CMB71.who(r, key);
      return id ? { id, v: key === 'first' ? true : fx.rise, combo: true } : v;
    }, SK70);
  }

  // 開戰回復真氣
  const pa0 = Layers.below('Explore.passiveAuras', 'v71combo', E);
  if (pa0) Layers.add('Explore.passiveAuras', 'v71combo', function (b) {
    const out = pa0.apply(this, arguments);
    try {
      const r = E.run, fx = Combo.fx(r);
      if (fx && fx.qi && E.qiAdd && E.qiMax) {
        const ids = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party;
        for (const id of ids) { const n = Math.round(E.qiMax(id, r) * fx.qi); if (n > 0) E.qiAdd(id, n, r); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v71 qi', e); }
    return out;
  }, E);

  // 每回合結束：回血、解毒
  const re0 = Layers.below('Explore.roundEnd', 'v71combo', E);
  if (re0) Layers.add('Explore.roundEnd', 'v71combo', function () {
    const r = E.run, b = r && r.battle;
    try {
      const fx = Combo.fx(r);
      if (fx && b && !r.over && b.hp > 0 && typeof HP42 !== 'undefined' && r.hp) {
        if (fx.regen) {
          const got = HP42.alive(r).map(t => ({ id: t, n: HP42.healOne(r, t, Math.max(1, Math.round((r.hpMax[t] || 0) * fx.regen))) }));
          HP42.floats(got);
          if (!b.regen71 && got.some(g => g.n > 0)) { b.regen71 = true; E.log(`組合「${r.combo.name}」：大家每回合都會回復一點生命。`, 'good'); }
        }
        if (fx.clean && b.mst && Math.random() < fx.clean) {
          const t = HP42.alive(r).find(t => b.mst[t] && (b.mst[t].poison > 0 || b.mst[t].weak > 0));
          if (t) { b.mst[t].poison = 0; b.mst[t].weak = 0; E.log(`組合「${r.combo.name}」：${State.name(t)}身上的毒和虛弱退了。`, 'good'); }
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v71 round', e); }
    return re0.apply(this, arguments);
  }, E);
})();

;
// ===== [v72boss.js] 周目頭目等級、殺招、多周目獎勵 =====
// ============================================================
//  v72 多周目：一周目祕境變難、頭目殺招、獎勵（2026-12-13，構思見 docs/v72-二周目難度構思.md）
//  一、等級：搬到 battle-11 的 LV193（2026-12-23）
//  二、殺招（KILL72）
//    ・頭目在「本來該打的周目」的下一個周目起才有；生命第一次掉到一半以下時開始蓄勢
//      再下一個周目起（強化版）多一個效果，剩兩成時會再用一次
//    ・蓄勢期間頭目照常出手，蓄滿的那一次停手；定身沒有作用；做到破解的條件就被破解，之後兩回合受到的傷害 +10%
//    ・畫戟戰魂不蓄勢：倒下時站起來一次
//    ・自動戰鬥：「破招」蓄勢時一定先做破解的動作，「均衡」「堅守」一半機會，「猛攻」不管
//    ・遊戲裡的文字只寫頭目在做什麼，不寫怎麼破解
//  三、獎勵
//    ・有殺招的頭目：兵器、飾品、防具的階級每多一個周目 +1（最多到 5）
//    ・魄 ×1.5，這一場破解過殺招再打贏 ×2
//    ・強化版的頭目第一次倒下，培元丹換成洗髓丹
//  （載入順序：… → v70skill → v71combo → v72boss）
//  v113：這裡的 hitEnemy／enemyMain／memberDo 也替 v113phase 的變身階段（PH113）開了接點：
//    打中頭目的倍率與破解條件、生命歸零時變身、頭目回合先問 PH113.turn、蓄勢中打不斷；tryStart 在 v113 蓄勢時不開始
// ============================================================

// ---------- 一、等級 ----------
// 2026-12-23：二、三周目的樓層、妖物、頭目等級搬到 battle-11 的 LV193

// ---------- 二、殺招 ----------
const KILL72 = {
  HP: [0.5, 0.2],        // 第一次、強化版第二次開始蓄勢的生命比例
  VULN: 1.1, VULN_N: 2,  // 被破解後：受到的傷害、持續幾回合（v72 測試：+20% 讓破解後反而比沒有殺招好打）
  act: null,             // 這一手：{ aoe, done }
  ROLL: { break: 1, balanced: 0.5, guard: 0.5, assault: 0 },   // 自動戰鬥優先破解的機會
  T: {},
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  def(b) { return b && b.boss ? KILL72.T[b.id] || null : null; },
  onId(id) { const t = KILL72.T[id]; return !!t && KILL72.cyc() >= t.home + 1; },
  on(b, r) { return !!(KILL72.def(b) && r && !r.arena && !(b.d && b.d.arena) && KILL72.onId(b.id)); },
  strong(b) { const t = KILL72.def(b); return !!t && KILL72.cyc() >= t.home + 2; },
  k(b) { return b.k72 || (b.k72 = { n: 0, broke: false, cur: null }); },
  log(t, c) { Explore.log(t, c); },
  rec(id) { return typeof Bestiary !== 'undefined' && Bestiary.rec && G ? Bestiary.rec(id) : null; },
  // 這一次該不該開始蓄勢
  tryStart(b, r) {
    const t = KILL72.def(b); if (!t || t.revive || !KILL72.on(b, r) || r.over || !(b.hp > 0)) return;
    const k = KILL72.k(b); if (k.cur || b.charging) return;   // 正在蓄平常的重擊：等那一下打完再開始
    if (b.ph113 && b.ph113.cur) return;   // v113：變身後的殺招正在蓄
    const th = k.n === 0 ? KILL72.HP[0] : k.n === 1 && KILL72.strong(b) ? KILL72.HP[1] : -1;
    if (b.hp > b.hpMax * th) return;
    k.n++;
    k.cur = { left: t.rounds, held: 0, armed: false };
    // 剛被定住、還沒停手（stunImm 是 Infinity 佔位）時，那次定身會被殺招吃掉，結束後不該留下定身冷卻
    k.imm0 = Number.isFinite(b.stunImm) ? b.stunImm : 0; b.stunImm = 9999;
    b.charging = false; b.stun = false; b.sk42plan = null;
    const rc = KILL72.rec(b.id); if (rc) rc.k72 = 1;
    Explore.shake = Math.max(Explore.shake || 0, 0.5);
    Explore.mon(b.id, 'charge'); if (Explore.emit) Explore.emit('charge', {});
    KILL72.log(`【殺招】${b.name}開始蓄勢，準備使出「${t.name}」！${t.look}`, 'boss');
    if (t.start) t.start(b, r, k.cur, KILL72.strong(b));
  },
  end(b) {
    const k = KILL72.k(b), t = KILL72.def(b);
    if (k.cur && t && t.stop) t.stop(b, k.cur);
    k.cur = null; b.stunImm = k.imm0 || 0; b.charging = false;
  },
  // 破解了
  broke(b, r, quiet) {
    const k = KILL72.k(b), t = KILL72.def(b);
    if (!quiet) KILL72.log(`殺招「${t.name}」被破解了！${b.name}亂了陣腳，露出了破綻。`, 'good');
    k.broke = true; k.vuln = b.round + KILL72.VULN_N;
    const rc = KILL72.rec(b.id); if (rc) rc.k72b = 1;
    KILL72.end(b);
    if (Explore.emit) Explore.emit('stun', {});
  },
  check(b, r) {
    const k = b && b.k72, t = KILL72.def(b);
    if (k && k.cur && t && t.check && k.cur.armed && t.check(b, r, k.cur)) KILL72.broke(b, r);
  },
  // 頭目對隊伍出手：o = { name, aoe, mul, target, noGuard }
  strike(b, o) {
    const sk = { name: o.name, aoe: !!o.aoe, verb: o.verb || `使出殺招「${o.name}」`, mul: o.mul, target: o.target || null };
    const g0 = b.guard, s0 = b.sk42;
    if (o.noGuard) b.guard = null;
    b.sk42 = sk;
    try { return Explore.enemyHit(true, 1, 0); }
    finally { b.sk42 = s0; const r = Explore.run; if (o.noGuard && g0 && !(r && r.down && r.down[g0])) b.guard = g0; }
  },
  // 叫小兵補滿兩側
  summon(b, ids, flag) {
    const used = new Set(Explore.liveAdds(b).map(a => (a.slot || 0) % 2));
    const made = [];
    const L = typeof BOSS55 !== 'undefined' ? BOSS55.lv(b.L) : Math.max(1, b.L - 6);
    [0, 1].filter(s => !used.has(s)).forEach((s, i) => {
      const id = ids[i % ids.length]; if (!ENEMIES[id]) return;
      const a = Explore.mkFoe({ id, L }, EX_MINION, s);
      a.k72 = flag; a.sum55 = true; a.hit = 0.45; b.adds.push(a); made.push(a);   // sum55：跟平常召喚出來的小兵一樣只掉魄
    });
    const cnt = {}; for (const a of made) cnt[a.d.name] = (cnt[a.d.name] || 0) + 1;
    const n = {}; for (const a of made) if (cnt[a.d.name] > 1) { n[a.d.name] = (n[a.d.name] || 0) + 1; a.name = a.d.name + '・' + '甲乙'[n[a.d.name] - 1]; }
    if (typeof Bestiary !== 'undefined' && Bestiary.seen) for (const a of made) Bestiary.seen(a.id);
    return made;
  },
  alive(r) { return typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice(); },
};

// 八隻頭目
// home：本來該打的周目｜rounds：蓄勢幾次出手｜look：開始蓄勢時看得到的樣子｜desc：圖鑑上的描述（不寫破解方法）
// start/stop：蓄勢開始、結束｜pre：打中頭目之前（回傳倍率，-1 表示沒打到本體）｜post：打中之後｜check：破解了沒｜release：打出來｜tick：頭目每次蓄勢
// want：自動戰鬥蓄勢時優先用的招式
Object.assign(KILL72.T, {
  lavagolem: {
    home: 1, name: '熔核爆裂', aoe: true, rounds: 2, look: '熔岩甲殼越燒越紅。',
    desc: '熔岩甲殼越燒越紅，蓄勢之後炸開，燒向全隊，之後幾回合大家身上的火還會一直燒。',
    start(b) { if (b.mech === 'armor' && b.broken) { b.broken = false; KILL72.log(`${b.name}身上的熔岩甲殼重新凝固了。`, 'boss'); } },
    pre(b) { return b.broken ? 1 : 0.5; },
    check(b) { return !!b.broken; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 0.9 });
      KILL72.k(b).burn = 3;
      if (b.mech === 'armor') { b.broken = false; b.brokenAt = b.round; }
      if (strong && r.pool > 0 && b.hp > 0) { const m = KILL72.summon(b, ['lavalizard']); if (m.length) KILL72.log(`岩漿裡爬出了${m.map(a => a.name).join('、')}！`, 'boss'); }
    },
    want: (s) => !!(s.broken || (s.sk69 && s.sk69.breakMain)),
  },
  zombieking: {
    home: 1, name: '萬屍朝王', rounds: 2, look: '墓土翻動，四周的屍氣都往牠身上聚過去。',
    desc: '叫出行屍守在身邊，蓄勢之後把身邊還站著的小兵吸進身體，回復生命，也變得更耐打。',
    start(b) {
      for (const a of Explore.liveAdds(b)) a.k72 = 1;
      const m = KILL72.summon(b, ['zombie'], 1);
      if (m.length) KILL72.log(`${m.map(a => a.name).join('、')}爬到了${b.name}身邊。`, 'boss');
    },
    check(b) { return !b.adds.some(a => a.k72 && a.hp > 0 && !a.fled); },
    release(b, r, c, strong) {
      const L = b.adds.filter(a => a.k72 && a.hp > 0 && !a.fled), n = L.length;
      if (!n) return;
      for (const a of L) { a.hp = 0; a.fled = true; }
      const heal = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.1 * n));
      b.hp += heal; if (heal) Explore.floatEnemy('+' + heal, '#60ff80');
      const k = KILL72.k(b); k.sh = { k: Math.max(0.6, 1 - 0.2 * n), until: b.round + 3 };
      if (strong) b.atk *= 1 + 0.1 * n;
      KILL72.log(`【殺招】「${this.name}」！${b.name}把${L.map(a => a.name).join('、')}吸進了身體，生命 +${heal}，身上的屍氣更濃了${strong ? '，出手也更重' : ''}。`, 'boss');
    },
    want: (s) => !!s.aoe,
  },
  blackfox: {
    home: 1, name: '九尾千幻', rounds: 3, look: '九條尾巴散開，分出了兩個幻影。',
    desc: '分出兩個幻影，大家的攻擊常常打在幻影上；蓄勢之後魅惑兩個人，再補上一記重擊。',
    start(b, r, c) { c.ill = 2; },
    pre(b, r, c, o) {
      if (!(c.ill > 0)) return 1;
      const A = KILL72.act;
      if (A && A.aoe) { if (!A.done) { A.done = true; c.ill--; KILL72.log(`一個幻影被打散了${c.ill ? `，還剩 ${c.ill} 個` : ''}。`, 'good'); } return 1; }
      if (Math.random() < c.ill / (c.ill + 2)) { Explore.floatEnemy('幻', '#c8a8ff'); KILL72.ill = true; return -1; }
      return 1;
    },
    check(b, r, c) { return !(c.ill > 0); },
    tick(b, r, c, strong) {
      if (!strong || !(c.ill > 0)) return;
      for (let i = 0; i < c.ill && r.pool > 0 && b.hp > 0; i++) KILL72.strike(b, { name: '幻影', verb: '的幻影撲了上來', aoe: false, mul: 0.2 });
    },
    release(b, r) {
      const up = KILL72.alive(r);
      const pick = up.slice();
      for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }   // 公平洗牌
      pick.length = Math.min(2, pick.length);
      for (const t of pick) b.charm[t] = true;
      if (pick.length) KILL72.log(`【殺招】「${this.name}」！${pick.map(t => State.name(t)).join('、')}被魅惑了！`, 'boss');
      if (r.pool > 0 && b.hp > 0) KILL72.strike(b, { name: this.name, aoe: false, mul: 2.0 });
    },
    want: (s) => !!s.aoe,
  },
  colossus: {
    home: 2, name: '機關過載', aoe: true, rounds: 2, look: '全身噴出白色蒸汽，機關越轉越快。',
    desc: '全身噴出蒸汽，一層層裝上銅甲；蓄勢之後重擊全隊，自己也修好一些。',
    start(b, r, c) { c.dealt = 0; c.plate = 0; },
    tick(b, r, c) { c.plate++; },
    pre(b, r, c) { return Math.max(0.6, 1 - 0.1 * (c.plate || 0)); },
    post(b, r, c, dmg) { if (c.armed) c.dealt += dmg; },
    check(b, r, c) { return c.dealt >= b.hpMax * 0.25; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 1.0 });
      if (!(b.hp > 0)) return;   // v172：殺招打出去被護體反擊打倒了，就不再修復、小兵也不自爆（原本會把生命補回來變成沒倒）
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.15));
      b.hp += n; if (n) Explore.floatEnemy('+' + n, '#60ff80');
      KILL72.log(`${b.name}的機關喀喀作響，自己修好了一些（生命 +${n}）。`, 'boss');
      if (strong) for (const a of Explore.liveAdds(b)) {
        if (!(r.pool > 0) || !(b.hp > 0)) break;
        a.hp = 0; a.fled = true;
        KILL72.strike(b, { name: `${a.name}自爆`, verb: `身邊的${a.name}跟著炸開`, aoe: false, mul: 0.5 });
      }
    },
  },
  swordsoul: {
    home: 1, name: '劍冢埋鋒', rounds: 2, look: '全身的劍意暴漲，刀劍拳腳打上去，力道全被震了回來。',
    desc: '劍意暴漲的時候，刀劍拳腳打上去，力道全會被震回來；蓄勢之後，對隊伍裡最能打的人砍出一劍，護體也擋不住。',
    start(b, r, c) { c.mq = 0; },
    post(b, r, c, dmg, o, id) {
      if (o.mag || o.qi) { if (c.armed) c.mq++; return; }
      if (o.counter || !id || !(dmg > 0)) return;
      const back = Explore.backDmg(id, dmg * 0.7 * Explore.tactic().taken);
      HP42.recoil(Explore.run, id, back);
      Explore.float(id, '-' + back, '#ff8080');
    },
    check(b, r, c) { return c.mq >= 3; },
    pick(r) { return KILL72.alive(r).slice().sort((x, y) => (Explore.atk(y) || 0) - (Explore.atk(x) || 0))[0] || null; },
    release(b, r, c, strong) {
      const t = this.pick(r);
      if (!t) return;
      KILL72.strike(b, { name: this.name, aoe: false, mul: 2.5, target: t, noGuard: true });
      if (strong && !(r.down && r.down[t])) { b.mst = b.mst || {}; const m = b.mst[t] = b.mst[t] || {}; m.seal = 2; KILL72.log(`${State.name(t)}的經脈被劍意封住，放不出招式！`, 'hurt'); }
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
  skywolf: {
    home: 1, name: '天狼噬月', rounds: 2, look: '',
    desc: '盯上生命最少的人，蓄勢之後撲上去連咬好幾口。',
    start(b, r, c, strong) {
      const ratio = (x) => r.hp && typeof HP42 !== 'undefined' ? HP42.ratio(r, x) : 1;
      const up = KILL72.alive(r).sort((x, y) => ratio(x) - ratio(y));
      c.mark = up.slice(0, strong ? 2 : 1);
      KILL72.log(`${b.name}的眼睛盯住了${c.mark.map(t => State.name(t)).join('、')}，身子伏了下去。`, 'boss');
    },
    release(b, r, c) {
      let safe = 0, n = 0;
      for (const t of c.mark || []) {
        if (!(r.pool > 0) || (r.down && r.down[t])) continue;
        n++;
        const ok = (r.hp ? HP42.ratio(r, t) >= 0.7 : false) || !!b.guard;
        if (ok) safe++;
        const bites = ok ? 2 : 4;
        KILL72.log(ok ? `${b.name}撲向${State.name(t)}，${State.name(t)}站穩了腳步，沒讓牠一口接一口咬下去。` : `【殺招】「${this.name}」！${b.name}撲向${State.name(t)}，一口接著一口。`, ok ? 'good' : 'boss');
        let who = t;
        for (let i = 0; i < bites && r.pool > 0 && b.hp > 0; i++) {   // v172：被反擊打倒就不再咬
          if (r.down && r.down[who]) {   // 咬倒了：撲向下一個生命最少的人
            const nx = KILL72.alive(r).sort((x, y) => HP42.ratio(r, x) - HP42.ratio(r, y))[0];
            if (!nx) break;
            who = nx; KILL72.log(`${b.name}轉身撲向${State.name(who)}！`, 'boss');
          }
          KILL72.strike(b, { name: this.name, verb: i ? '又咬了一口' : '咬了下去', aoe: false, mul: 0.55, target: who });
        }
      }
      if (b.hp > 0 && n && safe === n) KILL72.broke(b, r);
    },
  },
  halberdsoul: {
    home: 2, name: '戰魂不滅', look: '',
    desc: '倒下以後會再站起來一次，攻擊也比之前更重。',
    revive(b, r, k, strong) {
      if (k.revived) return false;
      k.revived = true;
      const rc = KILL72.rec(b.id); if (rc) rc.k72 = 1;
      if (k.lastStun != null && b.round - k.lastStun <= 3) {
        KILL72.log(`${b.name}想撐著再站起來，可是身子還麻著，終於倒了下去。`, 'good');
        k.broke = true; if (rc) rc.k72b = 1;
        return false;
      }
      b.hp = Math.round(b.hpMax * 0.3); b.rage = (b.rage || 0) + 5;
      if (strong) b.stunImm = 9999;
      Explore.shake = Math.max(Explore.shake || 0, 0.6);
      KILL72.log(`【殺招】「${this.name}」！${b.name}倒下以後又站了起來，戰意比剛才更強${strong ? '，再也定不住了' : ''}！`, 'boss');
      return true;
    },
  },
  xiadragon: {
    home: 1, name: '大潮吞天', aoe: true, rounds: 3, look: '大潮從四面八方湧了上來。',
    desc: '大潮湧上來時，敵人搶在前面出手；潮水蓄得越久，最後打得越重。',
    start(b, r, c) { c.flood = true; c.mag = 0; },
    post(b, r, c, dmg, o) { if (o.mag && c.armed) c.mag += dmg; },
    check(b, r, c) { return c.mag >= b.hpMax * 0.12; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 0.6 * (1 + 0.2 * (c.held || 0)) });
      if (strong) { KILL72.k(b).slow = b.round + 2; KILL72.log('潮水拖住了大家的腳，接下來兩回合閃不開攻擊。', 'hurt'); }
    },
    want: (s) => s.type === 'mag',
  },
});

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const K = KILL72;

  // 頭目的回合：蓄勢、打出殺招
  const em0 = Layers.below('Explore.enemyMain', 'v72boss', E);
  // v200：這一層自己處理的那幾手（蓄勢、放殺招）不會走進下面幾層，那幾層的收尾在這裡補：
  //   傷害記在頭目名下（v42fall）、助威只算一次出手（v55boss）、反擊和糖水和歸航燈（v69fourth）
  const own = (r, b, fn) => {
    const s0 = Fall42.src; Fall42.src = b.name;
    try {
      const v = SK69.foeTurn(r, b, fn);
      if (v !== undefined && b.cheerHit55) { b.cheer55 = 0; b.cheerHit55 = false; }
      return v;
    } finally { Fall42.src = s0; }
  };
  Layers.add('Explore.enemyMain', 'v72boss', function () {
    const r = E.run, b = r && r.battle;
    if (b && b.twin124) return em0.apply(this, arguments);   // v124：蝕歲龍、司歲多出手的那一次只做普通攻擊，不算殺招的出手
    if (b && b.boss && typeof PH113 !== 'undefined') { const ph = own(r, b, () => PH113.turn(b, r)); if (ph !== undefined) return ph; }   // v113：變身後的殺招
    if (!b || !b.boss || !K.on(b, r)) return em0.apply(this, arguments);
    const k = K.k(b), t = K.def(b);
    if (b.stun) k.lastStun = b.round;
    K.tryStart(b, r);
    if (k.cur) K.check(b, r);
    if (k.cur) return own(r, b, () => {
      b.stun = false; b.charging = false;
      const c = k.cur;
      if (c.left > 0) {
        c.left--; c.held++;
        if (t.tick) t.tick(b, r, c, K.strong(b));
        K.log(c.left ? `${b.name}還在蓄勢，再蓄 ${c.left} 次就要使出「${t.name}」！` : `${b.name}的「${t.name}」蓄滿了，下一次出手就會打出來！`, 'boss');
        if (!c.left) { b.charging = true; b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); return false; }   // 蓄滿的這一次停手，和平常的蓄力一樣
        // 還在蓄勢：照常出手（一般攻擊，不會另外蓄力）
        b.hit56 = [];
        const n = b.mech === 'double' ? 2 : 1;
        for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) Explore.enemyHit(false, n > 1 ? 0.7 : 1, i);
        b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
        return false;
      }
      const strong = K.strong(b);
      K.end(b);
      Explore.shake = Math.max(Explore.shake || 0, 0.7);
      t.release.call(t, b, r, c, strong);
      b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
      return true;
    });
    return em0.apply(this, arguments);
  }, E);

  // 打中頭目：蓄勢時的減傷、被破解後的增傷、破解條件、開始蓄勢、畫戟戰魂站起來
  const he0 = Layers.below('Explore.hitEnemy', 'v72boss/kill', E);
  // v113：變身階段（倍率、破解條件、生命歸零時變身）包在殺招這一層外面，比這一層外面的都早知道頭目沒倒
  const hitK = function (raw, crit, id, o = {}) {
    const r = E.run, b = r && r.battle;
    if (!b || !b.boss || !K.on(b, r)) return he0.apply(this, arguments);
    const k = K.k(b), t = K.def(b), c = k.cur;
    let m = 1;
    if (k.vuln && b.round <= k.vuln) m *= K.VULN;
    if (k.sh && b.round <= k.sh.until) m *= k.sh.k;
    if (c && t.pre) { const p = t.pre(b, r, c, o, id); if (p === -1) return -1; m *= p; }
    const dmg = he0.call(this, raw * m, crit, id, o);
    if (dmg > 0 && c && k.cur === c && t.post) t.post(b, r, c, dmg, o, id);
    if (b.hp <= 0 && t.revive) t.revive(b, r, k, K.strong(b));
    else if (b.hp > 0) { K.check(b, r); K.tryStart(b, r); }
    return dmg;
  };
  Layers.add('Explore.hitEnemy', 'v72boss/kill', function (raw, crit, id, o = {}) {
    const r = E.run, b = r && r.battle;
    const P = b && b.boss && typeof PH113 !== 'undefined' && PH113.st(b, r) ? PH113 : null;
    if (!P) return hitK.apply(this, arguments);
    const m = P.pre(b, r, o, id);
    if (m === -1) return -1;
    const dmg = hitK.call(this, raw * m, crit, id, o);
    if (r.battle === b) { P.post(b, r, dmg, o, id); P.shift(b, r); }   // 掉到門檻（或歸零）就變身，PH113.shift 自己判斷
    return dmg;
  }, E);

  // 隊員出手：記下這一手是不是群體；出手完再看一次破解條件（破甲在傷害之後才標上）
  const md0 = Layers.below('Explore.memberDo', 'v72boss', E);
  Layers.add('Explore.memberDo', 'v72boss', function (id, plan) {
    const r = E.run, b = r && r.battle;
    const pc = b && b.ph113 && b.ph113.cur;   // v113：變身後的殺招一樣打不斷
    const c = (b && b.k72 && b.k72.cur) || pc;
    if (c) c.armed = true;
    const ch = !!(c && b.charging);
    if (ch) b.charging = false;   // 殺招打不斷
    const a0 = K.act;
    K.act = { aoe: !!(plan && plan.kind === 'skill' && plan.skill && plan.skill.aoe), done: false };
    try { return md0.apply(this, arguments); }
    finally {
      K.act = a0; K.ill = false;
      if (b && r.battle === b && b.k72 && b.k72.cur && b.hp > 0) { K.check(b, r); if (ch && b.k72.cur) b.charging = true; }
      else if (pc && b && r.battle === b && b.ph113 && b.ph113.cur === pc && b.hp > 0) { PH113.check(b, r); if (ch && b.ph113.cur) b.charging = true; }
    }
  }, E);

  // 毒死頭目時，畫戟戰魂也會站起來
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Layers.below('Res65.tick', 'v72boss', Res65);
    Layers.add('Res65.tick', 'v72boss', function (b, r) {
      const out = tk0.apply(this, arguments);
      if (out && b && b.hp <= 0 && K.on(b, r)) { const t = K.def(b); if (t.revive && t.revive(b, r, K.k(b), K.strong(b))) return false; }
      return out;
    }, Res65);
  }

  // 回合結束：灼燒；毒讓頭目掉到門檻以下也開始蓄勢
  const re0 = Layers.below('Explore.roundEnd', 'v72boss', E);
  Layers.add('Explore.roundEnd', 'v72boss', function () {
    const r = E.run, b = r && r.battle;
    try {
      const k = b && b.k72;
      if (k && k.burn > 0 && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        k.burn--;
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(Explore.foeDmg(r.hpMax[t] * 0.03)), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)}生命 -${n}`); Explore.float(t, '-' + n, '#ff8040'); }
        }
        if (got.length) K.log(`熔岩還黏在身上燒著，${got.join('、')}。`, 'hurt');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v72 burn', e); }
    return re0.apply(this, arguments);
  }, E);

  // 蓄滿時，「正在蓄力」那一行寫殺招的名字
  const so0 = Layers.below('Explore.skillOf', 'v72boss', E);
  if (so0) Layers.add('Explore.skillOf', 'v72boss', function (b) {
    const c = b && b.k72 && b.k72.cur, t = K.def(b);
    if (c && t && !c.left) return { name: t.name, aoe: !!t.aoe };
    return so0.apply(this, arguments);
  }, E);
  // 打在狐狸的幻影上：不寫「閃了過去」
  const lg0 = Layers.below('Explore.log', 'v72boss', E);
  Layers.add('Explore.log', 'v72boss', function (s) {
    if (K.ill && typeof s === 'string' && s.includes('閃了過去')) { K.ill = false; arguments[0] = s.replace(/卻被.+?閃了過去！/, '打中的卻是幻影！'); }
    return lg0.apply(this, arguments);
  }, E);

  // 大潮吞天：蓄勢時敵人先出手（潮水照常漲退；固定漲潮會讓術法隊白賺、刀劍隊吃太多虧）
  const bo0 = Layers.below('Explore.buildOrder', 'v72boss', E);
  if (bo0) Layers.add('Explore.buildOrder', 'v72boss', function (b) {
    const L = bo0.apply(this, arguments);
    if (!(b && b.k72 && b.k72.cur && b.k72.cur.flood)) return L;
    return [...L.filter(u => !u.id), ...L.filter(u => u.id)];
  }, E);
  // 強化版的潮水：兩回合閃不開
  const dg0 = Layers.below('Explore.dodged', 'v72boss', E);
  if (dg0) Layers.add('Explore.dodged', 'v72boss', function () {
    const r = E.run, b = r && r.battle;
    if (b && b.k72 && b.k72.slow && b.round <= b.k72.slow) return false;
    return dg0.apply(this, arguments);
  }, E);

  // 戰鬥畫面：蓄勢中
  const ms0 = Layers.below('Explore.mechStatus', 'v72boss', E);
  if (ms0) Layers.add('Explore.mechStatus', 'v72boss', function (b) {
    const h = ms0.apply(this, arguments) || '';
    const c = b && b.k72 && b.k72.cur, t = K.def(b);
    if (!c || !t || !c.left) return h;
    const more = c.ill > 0 ? `・幻影 ${c.ill} 個` : c.mark ? `・盯著${c.mark.map(x => State.name(x)).join('、')}` : '';
    return h + `<div class="warn k72">⚠ 殺招「${U.esc(t.name)}」蓄勢中，還要再蓄 ${c.left} 次${more}</div>`;
  }, E);

  // 出發前的頭目提示：這一輪有殺招（只說有，看過才寫樣子）
  const bt0 = Layers.below('Explore.bossTipHTML', 'v72boss', E);
  if (bt0) Layers.add('Explore.bossTipHTML', 'v72boss', function (id) {
    const h = bt0.apply(this, arguments);
    const t = K.T[id];
    if (!t || !K.onId(id)) return h;
    const rc = typeof Bestiary !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
    const name = (ENEMIES[id] || {}).name || '';
    return h + `<div class="boss-tip k72"><b>⚠ 殺招</b>${rc && rc.k72 ? `「${U.esc(t.name)}」：${t.desc}` : `這一輪的${name}被逼急了，會使出以前沒見過的殺招。`}</div>`;
  }, E);

  // 自動戰鬥：蓄勢時優先做破解的動作
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const plan = ap0.apply(this, arguments);
      const c = b && b.k72 && b.k72.cur, t = K.def(b);
      if (!c || !t || !t.want || !plan || r.over) return plan;
      if (plan.kind !== 'attack' && !(plan.kind === 'skill' && plan.skill && plan.skill.type !== 'heal')) return plan;   // 補血、吃藥、防禦照舊
      if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }
      if (plan.kind === 'skill' && t.want(plan.skill)) return plan;
      c.roll = c.roll || {};
      if (c.roll[id] == null || c.roll[id].n !== c.held) c.roll[id] = { n: c.held, go: Math.random() < (K.ROLL[G.tactic] != null ? K.ROLL[G.tactic] : 0.5) };
      if (!c.roll[id].go) return plan;
      const qi = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
      const L = Skills.actives(id).filter(s => s && t.want(s) && qi >= (Explore.qiCost ? Explore.qiCost(s) : 0));
      if (!L.length) return plan;
      L.sort((x, y) => (y.mul || 0) - (x.mul || 0));
      return { kind: 'skill', skill: L[0] };
    };
  }
})();

// 圖鑑：招式那一行下面加上殺招（看過才有）
(function () {
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = Layers.below('MSK42.row', 'v72boss', MSK42);
  Layers.add('MSK42.row', 'v72boss', function (id) {
    const h = rw0.apply(this, arguments), t = KILL72.T[id];
    const rc = t && typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
    if (!rc || !rc.k72) return h;
    return h + `<div class="bx-row k72"><b>殺招</b>${U.esc(t.name)}<small>（${['', '一', '二', '三', '四'][t.home + 1] || ''}周目起${rc.k72b ? '・破解過' : ''}）</small>：${t.desc}</div>`;
  }, MSK42);
})();

// ---------- 三、獎勵 ----------
(function () {
  const C = () => KILL72.cyc();
  const up = (id) => { const t = KILL72.T[id]; return t ? Math.max(0, Math.min(C(), 3) - t.home) : 0; };
  const bump = (T, n) => { const o = Object.assign({}, T); for (const k of ['w', 't', 'a']) if (o[k]) o[k] = Math.min(5, o[k] + n); return o; };

  if (typeof Armory !== 'undefined' && Armory.drop && typeof LOOT52 !== 'undefined') {
    const d0 = Layers.below('Armory.drop', 'v72boss', Armory);
    Layers.add('Armory.drop', 'v72boss', function (b) {
      const n = b && b.boss && LOOT52[b.id] ? up(b.id) : 0;
      const r = typeof Explore !== 'undefined' && Explore.run;
      const first = !!(b && b.boss && r && !r.arena && G.dungeon && G.dungeon.bosses && !G.dungeon.bosses[b.id]);
      if (!n) return d0.apply(this, arguments);
      const keep = LOOT52[b.id];
      LOOT52[b.id] = bump(keep, n);
      let out;
      try { out = d0.apply(this, arguments); } finally { LOOT52[b.id] = keep; }
      // 強化版的頭目第一次倒下：培元丹換成洗髓丹
      if (first && KILL72.strong(b) && typeof out === 'string' && out.includes('丹藥「培元丹」') && G.potions && G.potions.peiyuan > 0 && typeof POTIONS !== 'undefined' && POTIONS.xisui) {
        G.potions.peiyuan--; G.potions.xisui = (G.potions.xisui || 0) + 1;
        out = out.replace('丹藥「培元丹」', '丹藥「洗髓丹」');
      }
      return out;
    }, Armory);
  }
  // 圖鑑的「首次擊敗」照現在的周目寫階級
  if (typeof Loot52 !== 'undefined' && Loot52.lines && typeof LOOT52 !== 'undefined') {
    const ln0 = Layers.below('Loot52.lines', 'v72boss', Loot52);
    Layers.add('Loot52.lines', 'v72boss', function (id) {
      const n = LOOT52[id] ? up(id) : 0;
      if (!n) return ln0.apply(this, arguments);
      const keep = LOOT52[id]; LOOT52[id] = bump(keep, n);
      try { return ln0.apply(this, arguments); } finally { LOOT52[id] = keep; }
    }, Loot52);
  }
  // 魄：有殺招的頭目 ×1.5，破解過再打贏 ×2
  if (typeof Soul !== 'undefined' && Soul.drop && typeof SOUL !== 'undefined') {
    const sd0 = Layers.below('Soul.drop', 'v72boss', Soul);
    Layers.add('Soul.drop', 'v72boss', function (b, isAdd) {
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (isAdd || !b || !b.boss || !KILL72.on(b, r)) return sd0.apply(this, arguments);
      const keep = SOUL.drop.mul;
      SOUL.drop.mul = (keep || 1) * (b.k72 && b.k72.broke ? 2 : 1.5);
      try { return sd0.apply(this, arguments); } finally { SOUL.drop.mul = keep; }
    }, Soul);
  }
})();

;
// ===== [v73deep.js] 三周目深層的傳聞與開路條件 =====
// ============================================================
//  v73 三周目的隱藏頭目（深層）要怎麼去（2026-12-13，說明見 docs/v73-三周目隱藏王開啟.md）
//  ・十座祕境的深層，原本三周目走到王房那一層就能往下走
//  ・現在要兩件事都做到，往下的路才會開
//      一、知道那條路：v123 起改成三周目支線「祕境深入調查」回報過獵妖人（story-09 的 v123probe，Probe123.known），
//          十座一起知道；以前聽過的深層傳聞照舊算（舊存檔）。十條深層傳聞 r_deep_* 已經拿掉，聽不到了（原文在 docs/v73-三周目隱藏王開啟.md）
//      二、這一輪打倒了前一個王房的頭目（深層的上一層）
//  ・還不知道路時，深層的名字是「？？？」；知道以後才看得到名字
//  ・這一輪已經下去過、或已經打倒深層頭目的舊存檔，照舊開著
//  ・雲海天闕照原本的條件（傳聞、三隻深層頭目、名聲）
//  （載入順序：… → heaven → … → v72boss → v73deep）
// ============================================================

const DEEP73 = {
  // 每個深層的傳聞
  RUMOR: {
    quarry: 'r_deep_quarry', tomb: 'r_deep_tomb', fox: 'r_deep_fox', mech: 'r_deep_mech', sword: 'r_deep_sword',
    star: 'r_deep_star', hulao: 'r_deep_hulao', xia: 'r_deep_xia', guixu: 'r_deep_guixu', jing: 'r_deep_jing',
  },
  // 前一個王房的頭目（深層的上一層）
  GUARD: {
    quarry: 'lavagolem', tomb: 'zombieking', fox: 'blackfox', mech: 'colossus', sword: 'swordsoul',
    star: 'skywolf', hulao: 'halberdsoul', xia: 'xiadragon', guixu: 'guiao', jing: 'qianhui',
  },
  // 聽過傳聞、打倒王房頭目時，戰鬥結束後的那一句
  OPEN: {
    quarry: '熔岩石魔倒下的地方，岩漿慢慢退開，露出一條往下的石縫。底下傳來咚、咚的聲音，像心跳一樣。',
    tomb: '殭屍王的棺材翻倒在一邊，底下露出一道往下的石階，仔細聽，聽得到水聲。',
    fox: '祭壇後面的雪地上，多了一條雪白的小路。',
    mech: '偃甲巨像倒下的時候壓開了工坊的地板，底下傳來齒輪轉動的聲音，喀啦喀啦響個不停。',
    sword: '劍心崖的裂縫裡吹上來一陣冷風，還聽得到斷劍的嗡鳴聲從底下傳上來。',
    star: '天狼星獸退開以後，台頂多出了一道往上的石階，一直通到星星裡去。',
    hulao: '白門樓的後門開了，外面是一片古戰場，遠處有一面破鼓還在響。',
    xia: '流霞蛟王沉下去以後，瑤池的水面靜了下來，倒影裡的宮闕清清楚楚，連瓦片都數得清。',
    guixu: '玄溟巨鰲離開了漩渦口，海水往下一沉，露出一條通往海眼深處的路。',
    jing: '千悔魘散去以後，巨鏡的鏡面起了水紋，伸手就能穿過去。',
  },
  NAME_HIDDEN: '？？？',
  DESC_HIDDEN: '再往下的地方，什麼也看不清楚。',
  WHY_UNHEARD: '再往下只有一片漆黑，看不出還有路。',
  WHY_GUARD: '獵妖人說的路就在這下面，可是這一層的主人還守著。',
  WHY_SEEN: '那條多出來的路走不過去，一到路口就被擋了回來。',   // v123：找到路、還沒回報獵妖人
  c3() { return typeof Heaven !== 'undefined' ? Heaven.n() >= 3 : ((typeof G !== 'undefined' && G && G.cycle) || 1) >= 3; },
  // 知不知道這條路：祕境深入調查回報過獵妖人（v123），或以前聽過這個深層的傳聞
  heard(a) {
    if (typeof G === 'undefined' || !G) return false;
    if (typeof Probe123 !== 'undefined' && Probe123.known()) return true;
    return typeof Secrets !== 'undefined' && Secrets.heard(DEEP73.RUMOR[a]);
  },
  idx(a) { const A = DUNGEONS[a]; return A && A.floors && typeof DEEP !== 'undefined' ? A.floors.indexOf(DEEP[a]) : -1; },
  // 這一輪已經下去過，或已經打倒深層頭目（舊存檔照舊開著）
  been(a) {
    if (typeof G === 'undefined' || !G || !G.dungeon) return false;
    const B = G.dungeon.bosses || {}, i = DEEP73.idx(a);
    return !!(B[DEEP_BOSS[a]] || (i >= 0 && ((G.dungeon.reach || {})[a] || 0) > i));
  },
  open(a) {
    if (!DEEP73.RUMOR[a] || typeof G === 'undefined' || !G || !G.dungeon || !DEEP73.c3()) return false;
    if (DEEP73.been(a)) return true;
    return DEEP73.heard(a) && !!(G.dungeon.bosses || {})[DEEP73.GUARD[a]];
  },
  why(a) {
    if (DEEP73.heard(a)) return DEEP73.WHY_GUARD;
    const P = typeof G !== 'undefined' && G && G.probe123;
    return P && P.st === 2 && P.area === a ? DEEP73.WHY_SEEN : DEEP73.WHY_UNHEARD;
  },
  realName(a) { return DEEP73.base[a] ? DEEP73.base[a].name : ''; },
  base: {},
  // 剛開的深層：每一輪只說一次（fromBoss：打倒王房頭目當下說的那一句）
  note(a, fromBoss) {
    if (!DEEP73.open(a)) return null;
    G.story = G.story || {}; G.story.mapOpen = G.story.mapOpen || {};
    const key = 'deep:' + a;
    if (G.story.mapOpen[key] != null) return null;
    G.story.mapOpen[key] = G.day;
    if (DEEP73.been(a)) return null;   // 已經下去過的不用再說
    const nm = `「${DEEP73.realName(a)}」`;
    return fromBoss ? `${DEEP73.OPEN[a]}（往下的路開了：${nm}）` : `${DUNGEONS[a].name}往下的路開了：${nm}`;
  },
};

// ---------- 傳聞 ----------
// v123：十條深層傳聞（r_deep_*）拿掉了，改由支線「祕境深入調查」知道路（DEEP73.heard）。以前聽過的照舊記在 G.mapRumors。
if (MAP_RUMORS.r_yunque) MAP_RUMORS.r_yunque.c3 = true;

(function () {
  if (typeof Secrets === 'undefined' || typeof DEEP === 'undefined') return;

  // 三周目以前聽不到三周目的傳聞（雲海天闕、v109 的三周目環境傳聞）
  const hear0 = Layers.below('Secrets.hear', 'v73deep', Secrets);
  Layers.add('Secrets.hear', 'v73deep', function (rid) {
    if (MAP_RUMORS[rid] && MAP_RUMORS[rid].c3 && !DEEP73.c3()) return null;
    return hear0.call(this, rid);
  }, Secrets);

  // 深層和深層頭目地盤（v39dish 接在深層後面的那一層）的名字、介紹：聽過傳聞或已經開了才看得到
  const hide = (a, f) => {
    if (!f || f._v73) return null;
    f._v73 = true;
    const B = { name: f.name, desc: f.desc };
    const shown = () => DEEP73.heard(a) || DEEP73.open(a);
    Object.defineProperty(f, 'name', { get() { return shown() ? B.name : DEEP73.NAME_HIDDEN; }, set(v) { B.name = v; }, enumerable: true, configurable: true });
    Object.defineProperty(f, 'desc', { get() { return shown() ? B.desc : DEEP73.DESC_HIDDEN; }, set(v) { B.desc = v; }, enumerable: true, configurable: true });
    return B;
  };
  const fid = {};   // 樓層 id → 樓層
  for (const a in DEEP73.RUMOR) {
    const B = hide(a, DEEP[a]); if (B) DEEP73.base[a] = B;
    const lair = typeof Dish39 !== 'undefined' && Dish39.DEEPL ? Dish39.DEEPL[a] : null;
    hide(a, lair);
    for (const f of [DEEP[a], lair]) if (f && f.id) fid[f.id] = f;
  }

  // 圖鑑的出沒地點會把樓層名字存起來：深層的名字照現在的樣子重新填
  if (typeof Bestiary !== 'undefined' && Bestiary.where) {
    const wh0 = Layers.below('Bestiary.where', 'v73deep', Bestiary);
    Layers.add('Bestiary.where', 'v73deep', function () {
      const L = wh0.apply(this, arguments) || [];
      return L.map(w => w && fid[w.floor] ? Object.assign({}, w, { name: fid[w.floor].name }) : w);
    }, Bestiary);
  }

  // 往下走：深層還沒開就擋住
  if (typeof Explore !== 'undefined' && Explore.deeperState) {
    const ds0 = Layers.below('Explore.deeperState', 'v73deep', Explore);
    Layers.add('Explore.deeperState', 'v73deep', function (r = Explore.run) {
      if (typeof Heaven !== 'undefined') Heaven.sync();
      const a = r && r.areaId, next = r && r.area && r.area.floors ? r.area.floors[r.fi + 1] : null;
      if (next && a && !r.arena && DEEP[a] === next && !DEEP73.open(a)) {
        return { ok: false, why: DEEP73.why(a), cost: Explore.moveCost(next, r), next };
      }
      return ds0.apply(this, arguments);
    }, Explore);
  }

  // 打倒王房頭目：聽過傳聞的話，當下就說路開了
  for (const a in DEEP73.GUARD) {
    const id = DEEP73.GUARD[a], e = ENEMIES[id];
    if (!e || e._v73) continue;
    e._v73 = true;
    const r0 = e.reward;
    e.reward = function (x) {
      const L = r0 ? (r0.apply(this, arguments) || []) : [];
      const t = DEEP73.note(a, true);
      return t ? [...L, t] : L;
    };
  }

  // 先打倒頭目、後聽到傳聞：下一次解鎖提示時說路開了
  if (typeof Story !== 'undefined' && Story.unlockNotes) {
    const un0 = Layers.below('Story.unlockNotes', 'v73deep', Story);
    Layers.add('Story.unlockNotes', 'v73deep', function () {
      const out = un0.apply(this, arguments) || [];
      if (typeof G === 'undefined' || !G || !DEEP73.c3()) return out;
      for (const a in DEEP73.GUARD) {
        const t = DEEP73.note(a, false);
        if (!t) continue;
        out.push({ kind: 'map', text: t });
        if (typeof Journal !== 'undefined' && Journal.add) Journal.add('📜', t);
      }
      return out;
    }, Story);
  }
})();

;
// ===== [v75desc.js] 統一所有技能的說明文字 =====
// ============================================================
//  v75：所有技能的說明統一格式
//  ・攻擊：{短說明}，{單體／群體}{物理／術法}攻擊 ×N，{附加效果}。
//  ・回復：{短說明}，恢復{一名隊友／全場隊友}生命，{廚藝／口才／才藝}越高回得越多，{附加效果}。
//  ・其他主動、被動：{短說明}，{效果}。
//  ・短說明裡不放逗號：圖示上的簡短提示會跳過短說明，只顯示第一個逗號後面的效果
//  ・表裡是 [短說明, 效果]；鍵是「夥伴代號|技能名」，少掌櫃是 player
//  ・戀人教的招式，戀人在身邊時換成 DESC75_LOVE 的效果
// ============================================================
const DESC75 = {
  // —— 少掌櫃：主動 ——
  'player|野炊': ['就地架鍋煮一大鍋熱湯', '回復全場隊友生命，廚藝越高回得越多，每場限用三次'],
  'player|鐵鍋護身': ['舉起大鐵鍋擋在身前', '敵人蓄力時自動施放，受到的傷害 -30%（堅守時 -35%），有時還能趁勢反擊'],   // v101
  'player|蘇嵐劍訣': ['蘇嵐自己琢磨出來的一招', '單體物理攻擊 ×2.0，必定命中、必定會心'],
  'player|五雷定身符': ['貼一道符引下五道雷', '單體術法攻擊 ×2.0，對殭屍、鬼魅再 ×1.25，有機會讓敵人下回合無法行動；定不住頭目時，頭目下一次出手的力道 -25%'],
  'player|開山破甲錘': ['掄起大錘用力砸下去', '單體物理攻擊 ×1.75，擊碎敵人的防禦，震波還會打到旁邊的敵人，對岩石再 ×1.35、對機關再 ×1.15'],
  'player|血煞魔焰掌': ['掌心帶著紅麴烈焰', '單體物理攻擊 ×1.85，擊碎敵人的防禦，比武時再 ×1.25'],
  'player|劍氣縱橫': ['劍無歸親傳的劍氣', '群體物理攻擊 ×1.45，只剩一個敵人時 ×2.15，必定命中，不會被反震'],
  'player|駝鈴烈火炒': ['把滾燙的熱油連著大火潑向敵人', '群體術法攻擊 ×1.45，只剩一個敵人時 ×2.2'],
  'player|醒神禪湯': ['扶起倒下的人灌一碗禪湯', '讓一名倒下的隊友站起來，生命回到七成，每場限用一次'],
  'player|菜刀快斬': ['切菜練出來的快刀', '單體物理攻擊 ×1.7，頭目蓄力時出刀，有機會把牠蓄的力打散'],
  'player|猛火快炒': ['把灶裡的大火搬到戰場上', '單體術法攻擊 ×2.0，耗的真氣比別的招式少，被燒到的敵人會被弱化'],
  'player|溪谷烤魚': ['照隱士的手法烤一條魚', '回復一名隊友生命，廚藝越高回得越多，一場可以用好幾次'],
  'player|見招拆招': ['跟踢館的人過招學來的', '單體物理攻擊 ×2.0，必定命中，敵人下一次出手的力道 -30%'],
  'player|青丘狐火': ['燃起一簇青色狐火', '單體術法攻擊 ×2.2，無視敵人的防禦'],
  'player|潮聲長明': ['借東海漁歌的潮聲撫平傷痛', '回復全場隊友大量生命，口才越高回得越多，每場限用三次'],
  'player|鏡照破綻': ['一面鏡子照出對手的破綻', '單體術法攻擊 ×2.15，必定命中，無視敵人的防禦'],
  'player|破浪豪拳': ['一記破浪重拳打在要害上', '單體物理攻擊 ×2.1，必定命中，對野獸再 ×1.35、對精怪再 ×1.2，打中後回復一些真氣'],
  'player|止水鐘意': ['鐘聲的餘韻把敵人定住', '單體術法攻擊 ×2.0，常常讓敵人下回合無法行動，對頭目也容易生效'],
  'player|九霄破陣曲': ['琴弦一掃就像有千軍萬馬衝過來', '這場戰鬥全隊的傷害 +20%，每場限用一次'],
  // —— 少掌櫃：被動 ——
  'player|生意經': ['做生意的門道全記在心裡', '自己的經營經驗 +50%，全店經營經驗 +10%'],
  'player|精打細算': ['算盤打得比誰都快', '站櫃檯時口才 +60'],
  'player|算盤妙算': ['算盤一響就知道賺多少', '站櫃檯時口才 +80，全店經營經驗 +12%，每月自動多探聽一層踢館情報'],
  'player|鐵肩挑山': ['扁擔一挑就能上山', '移動消耗體力 -15%，清掃時體魄 +60，外出採集帶回的食材 +25%，冒險隊搜刮 +20%'],
  'player|獵鷹眼力': ['眼睛跟天上的老鷹一樣利', '全隊會心率 +14%，外出採集和冒險隊帶回的食材 +20%'],
  'player|無雙戰意': ['越打越有精神', '跑堂時身法 +90，比武時全隊傷害 +18%，全隊會心率 +8%'],
  'player|鐵布衫': ['練過一身硬功夫', '全隊受到的傷害 -10%，冒險隊成功率 +8%、體力消耗 -15%'],
  'player|捕快慧眼': ['跟捕快學來的眼光', '戰利品銅錢 ×1.4，找到寶物的機率 ×1.25，遭到埋伏的機率減半，冒險隊找到古玩的機率提升'],
  'player|掌櫃眼力': ['櫃檯站久了看人看貨都準', '全隊會心率 +6%，戰利品銅錢 ×1.2'],
  'player|當家底氣': ['當家當久了場面再亂也穩得住', '每場戰鬥可以多用 1 次藥品'],
  'player|客似雲來': ['雲來子手札裡寫的待客之道', '站櫃檯時口才 +40，全店經營經驗 +8%，少掌櫃站櫃檯的日子每天多來幾組客人'],
  'player|草木長青': ['田裡的東西都長得特別好', '作物成長 +25%，田園奇遇的機會提升，夜間探索採集的食材變多'],
  'player|金鼎刀法': ['御膳房的刀法', '掌勺時廚藝 +80、身法 +40，料理踢館掌勺評分 +12'],
  'player|驚堂說書': ['醒木一拍滿屋子都安靜下來', '站櫃檯時口才 +70，全店經營經驗 +8%，營業時菜錢額外 +5%'],
  'player|偃甲火候': ['用機關把火候算得剛剛好', '掌勺時廚藝 +100、身法 +60，冒險隊搜刮和礦產收穫 +20%'],
  'player|星輝垂護': ['星光替大家擋下傷害', '全隊受到的傷害 -12%，夜間探索得到的經驗 +15%'],
  'player|杏林妙手': ['把脈和開藥方都學會了', '藥品回復量 +35%，每場戰鬥後全隊回復 4% 生命，藥材成長 +30%'],
  'player|老茶醒神': ['喝一壺老茶精神就來了', '茶葉和藥材每次收成 +1，料理踢館做茶酒時評分 +15，全店經營經驗 +10%'],
  'player|蜜語迎客': ['幾句好話哄得客人合不攏嘴', '跑堂時口才 +80、身法 +50，料理踢館做甜品時評分 +12'],
  'player|紅袖添香': ['舞袖一揚滿屋子都是香氣', '營業時全店小費 +10%，全隊會心率 +8%'],
  'player|飛碗雜耍': ['碗拋上天也摔不破', '跑堂時身法 +70，全隊閃避率 +6%，移動消耗體力 -10%'],
  'player|撒網尋鮮': ['一網撒下去整艘船都是魚蝦', '外出採集的魚蝦蟹 +40%，不會受傷而歸，冒險隊搜刮 +20%'],
  'player|老農識土': ['抓一把土就知道該種什麼', '田園每次收成 +1，田園奇遇的機會加倍，更容易翻出古玩和藏寶圖'],
  'player|拾光同行': ['拾光一直跟在身邊', '全隊受到的傷害 -10%，料理踢館掌勺評分 +10，全店經營經驗 +15%'],

  // —— 阿蓮 ——
  'lian|藥膳': ['燉一鍋藥膳讓大家慢慢喝', '之後三回合每回合回復全場隊友生命，廚藝越高回得越多，身子越壯的人回得也越多，每場限用三次'],
  'lian|提神藥湯': ['一碗濃濃的提神藥湯', '全隊真氣回復三成，每場限用一次'],
  'lian|家傳刀工': ['從小在灶邊練出來的刀工', '掌勺時廚藝 +60'],
  'lian|林家刀譜': ['林家祖傳的刀譜', '掌勺時廚藝 +60、身法 +40，料理踢館掌勺評分 +8'],
  // —— 蘇嵐 ——
  'qing|青嵐劍訣': ['快到看不清的一劍', '單體物理攻擊 ×2.1，必定命中、必定會心，專門對付閃避率高的妖物'],
  'qing|流雲劍式': ['劍像流雲一樣掃過一整排敵人', '群體物理攻擊 ×1.3，必定命中，比武時再 ×1.4'],
  'qing|警覺': ['總比別人早一步察覺動靜', '開打的第一回合全隊比敵人先出手'],
  'qing|劍隨身轉': ['劍招收不住就順勢再補一劍', '蘇嵐出手後有機會再追加一次攻擊'],
  // —— 白墨 ——
  'mo|符墨': ['蘸墨寫一道鎮邪符', '單體術法攻擊 ×2.2，對殭屍、鬼魅再 ×1.5，敵人沾了一身墨，隊友打牠的傷害 +6%'],
  'mo|點睛': ['在大家的兵器上各點一筆墨', '這場戰鬥全隊會心率 +10%，每場限用一次'],
  'mo|能言善道': ['說起話來頭頭是道', '站櫃檯時口才 +60，教大家識字算帳，全店經營經驗 +15%'],
  'mo|文曲星照': ['讀書人的好運來了', '站櫃檯時口才再 +60，全店經營經驗再 +8%，白墨顧櫃檯時每月自動多探聽一層踢館情報'],
  // —— 青苗 ——
  'miao|藤蔓纏繞': ['地上冒出藤蔓纏住敵人', '單體術法攻擊 ×1.4，有機會讓敵人下回合無法行動'],
  'miao|草木知音': ['聽得懂花草在說什麼', '作物成長再 +30%，夜間探索採集的食材變多'],
  'miao|春風化雨': ['走過的田地都冒出新芽', '作物成長再 +20%，每場戰鬥後分果子給大家，全隊回復 5% 生命'],
  'miao|寄生藤': ['藤蔓會吸走敵人的生命力', '青苗打中敵人時，有機會替傷得最重的隊友回復生命'],
  // —— 鐵山 ——
  'shan|金鐘罩': ['渾身泛起金光硬接一招', '敵人蓄力時自動施放，受到的傷害 -55%（堅守時 -60%），並反擊'],
  'shan|崩山拳': ['年輕時在擂台上練出來的拳法', '單體物理攻擊 ×2.2，金鐘罩擋過頭目以後的下一拳再 ×1.5，對岩石再 ×1.2，比武時再 ×1.6'],
  'shan|腳力': ['走鏢走慣了的腳力', '移動消耗體力 -15%，冒險隊成功率 +12%、體力消耗 -20%'],
  'shan|老當益壯': ['年紀大了身體還是很硬朗', '鐵山自己的生命上限 +20%'],
  // —— 胡九娘 ——
  'jiu|狐火': ['青丘的真火', '單體術法攻擊 ×2.4，無視敵人的防禦，狐火黏在敵人身上，再燒三回合'],
  'jiu|狐火燎原': ['青色狐火燒成一片', '群體術法攻擊 ×1.3，狐火黏在敵人身上，再燒三回合'],
  'jiu|狐仙之眼': ['狐仙看得見埋在土裡的寶貝', '找到寶物的機率 ×1.5'],
  'jiu|狐火附骨': ['狐火沾上身就甩不掉', '胡九娘打中敵人時，有機會讓敵人中毒，敵人身上有毒或還燒著狐火時傷害 +10%'],
  // —— 姜鐵兒 ——
  'tie|破甲錘': ['一錘敲碎敵人的盔甲', '單體物理攻擊 ×1.5，擊碎敵人的防禦，對岩石再 ×1.35、對機關再 ×1.15'],
  'tie|隕鐵開天錘': ['隕鐵大錘往地上一砸', '群體物理攻擊 ×1.2，擊碎帶頭那個敵人的防禦，對岩石再 ×1.35、對機關再 ×1.15'],
  'tie|礦脈直覺': ['看一眼山壁就知道哪裡有礦', '挖到的石材 ×1.5，在西嶺礦場採集時每種礦石 +1～2，冒險隊搜刮 +20%、找到古玩的機率提升'],   // v170：礦場的礦石
  'tie|趁熱打鐵': ['打鐵要趁熱', '敵人的防禦被擊碎時，全隊傷害 +12%'],
  // —— 玄塵 ——
  'xuan|五雷正法': ['道門正宗的五雷法', '單體術法攻擊 ×1.5，對殭屍再 ×1.6、對鬼魅再 ×1.3'],
  'xuan|天罡雷陣': ['布下雷陣讓雷打遍全場', '群體術法攻擊 ×1.0，對殭屍再 ×1.5、對鬼魅再 ×1.25'],
  'xuan|鎮邪': ['邪物見了道袍都要退三步', '受到殭屍、鬼魅的傷害 -20%'],
  'xuan|步罡踏斗': ['踩著七星的步法出手', '玄塵自己的迅捷 +10%'],
  // —— 金鈴 ——
  'jinling|金鈴快刀': ['切菜的快刀拿來砍妖物', '單體物理攻擊 ×2.2，一直切同一個敵人會一刀比一刀重'],
  'jinling|庖丁解牛': ['順著筋骨下刀', '單體物理攻擊 ×2.0，對野獸再 ×1.3，敵人生命不到三成時傷害再 ×2'],
  'jinling|天才廚藝': ['天生就會做菜', '掌勺時廚藝 +80'],
  'jinling|御膳真傳': ['御膳房傳下來的手藝', '掌勺時廚藝 +40，料理踢館掌勺評分 +12'],
  // —— 沈硯 ——
  'shenyan|鐵尺鎖拿': ['鐵尺扣住敵人的手腕', '單體物理攻擊 ×2.2，對野獸、殭屍再 ×1.3，敵人會被弱化，比武時對手下一次出手的力道 -35%'],
  'shenyan|捕快直覺': ['辦案多年的直覺', '遭到埋伏的機率減半，戰利品銅錢 ×1.5，冒險隊成功率 +8%、銅錢 ×1.4、找到古玩的機率提升'],
  'shenyan|擒賊擒王': ['先收拾嘍囉再對付頭目', '頭目戰中每打倒一個小兵，頭目下一次出手的力道 -30%'],
  'shenyan|追緝': ['盯上了就不放', '沈硯對頭目的傷害 +10%'],
  // —— 柳如煙 ——
  'ruyan|驚堂木': ['醒木一拍把敵人嚇一跳', '單體術法攻擊 ×1.4，對鬼魅再 ×1.2，敵人下一次出手的力道 -30%'],
  'ruyan|說書引客': ['在表演台上說一段江湖奇聞', '同一層樓的客人等菜更有耐心'],
  'ruyan|滿堂彩': ['說名菜的來歷讓灶房的人聽得手癢', '表演時所有掌勺的人廚藝 +60，全店經營經驗 +8%'],
  'ruyan|開場白': ['開打前先說一段開場白', '每場戰鬥開始時全隊真氣回復四分之一'],
  // —— 艾珊 ——
  'aishan|彎刀旋舞': ['轉身一刀掃過周圍一整圈', '群體物理攻擊 ×1.35，只剩一個敵人時 ×2.25，對野獸再 ×1.2'],
  'aishan|炭火燒烤': ['沙海帶來的炭火手藝', '掌勺時廚藝 +50、身法 +50'],
  'aishan|駝鈴香料': ['駝隊從沙海帶來的香料', '掌勺時廚藝 +40，料理踢館做沙海菜或燒烤時評分 +15'],
  'aishan|烤全羊': ['打倒一個就烤點肉分給大家', '每打倒一個敵人，全隊回復一點生命'],
  // —— 劍無歸 ——
  'yan|萬劍歸宗': ['萬把劍從天上落下來', '群體物理攻擊 ×1.8，只剩一個敵人時 ×2.6，必定命中，打出會心時傷得更重，不會被反震，潮汐也擋不住'],
  'yan|無名一劍': ['只出一劍', '單體物理攻擊 ×3.2，必定命中，打出會心時傷得更重，不會被反震，潮汐也擋不住，比武時再 ×1.2'],
  'yan|劍心通明': ['心靜下來出劍就不會亂', '全隊會心率 +20%，幾乎不會遭到埋伏'],
  'yan|踏雪無痕': ['踩在雪上都不留腳印', '劍無歸自己的矯健 +10%'],
  // —— 偃師 ——
  'xiefu|蒸汽過載': ['蒸汽從甲殼縫隙灌進去', '單體物理攻擊 ×2.0，無視敵人的防禦，燙傷的地方再痛三回合，對機關再 ×1.35、對岩石再 ×1.15'],
  'xiefu|精密烹調': ['火候算到一絲不差', '掌勺時廚藝 +120、身法 +80'],
  'xiefu|偃師手記': ['偃師一筆一筆記下的菜譜', '掌勺時廚藝 +40，料理踢館掌勺評分 +10'],
  'xiefu|木甲傀儡': ['放出一具木甲傀儡擋在前面', '每場戰鬥開始時替全隊擋下開頭的一陣傷害，打壞為止'],
  // —— 呂布 ——
  'lubu|方天畫戟': ['畫戟一掃倒一片', '群體物理攻擊 ×1.4，比武時再 ×1.5'],
  'lubu|轅門射戟': ['一百五十步外一箭射中戟尖', '單體物理攻擊 ×3.9，必定命中，無視敵人的防禦，敵人下一次出手的力道 -25%，還能射碎鏡壁（這回合和下回合群體攻擊也打得到），比武時再 ×1.2'],
  'lubu|人中呂布': ['端盤子也端出名將的架勢', '跑堂時身法 +150、體魄 +100'],
  'lubu|天下無雙': ['擂台上找不到對手', '比武時全隊傷害 +20%、受到的傷害 -10%'],
  // —— 瑤光 ——
  'yaoguang|北斗落星': ['北斗七星化成流星砸下來', '單體術法攻擊 ×2.5'],
  'yaoguang|星河倒懸': ['整條星河倒下來', '群體術法攻擊 ×1.5，敵人會被弱化'],
  'yaoguang|瑤光護體': ['星光罩住全隊', '全隊受到的傷害 -12.5%'],
  'yaoguang|星眸': ['看星象看久了一眼就看出破綻', '瑤光自己的洞察 +10%'],
  // —— 白芷 ——
  'baizhi|銀針回春': ['用銀針扎進穴道', '回復一名隊友大量生命，口才越高回得越多，每場限用四次'],
  'baizhi|回魂針': ['一針扎在最要緊的穴道上', '讓一名倒下的隊友站起來，生命回到五成，每場限用一次'],
  'baizhi|妙手仁心': ['當大夫的看不得有人受傷', '藥品回復量 +30%，每場戰鬥後替大家包紮，全隊回復 4% 生命'],
  'baizhi|辨藥': ['聞一下就知道是什麼藥', '藥材成長 +40%，每次收成藥材 +1，外出不會受傷而歸'],
  // —— 墨羽 ——
  'moyu|毒萃箭': ['箭頭淬了毒', '單體物理攻擊 ×2.4，對野獸再 ×1.4，中箭的敵人會中毒'],
  'moyu|連珠箭雨': ['毒箭像雨一樣落下', '群體物理攻擊 ×1.3，對野獸再 ×1.2，必定命中，中箭的敵人會中毒'],
  'moyu|獵人之眼': ['在山裡長大的獵人眼光', '打倒妖物更容易掉食材，全隊會心率 +5%，冒險隊成功率 +8%、搜刮 +25%、經驗 +20%'],
  'moyu|獸夾': ['先在路上埋好獸夾', '戰鬥開始時敵人有機會踩中獸夾，第一回合無法行動，頭目很少會踩中'],
  // —— 阿牛 ——
  'aniu|鐵肩硬扛': ['站到大家前面', '敵人蓄力要打單一個人時自動施放，打向隊友的單體攻擊都由阿牛接下，阿牛受到的傷害 -35%，還會反擊'],
  'aniu|過肩摔': ['抓住敵人往後面一摔', '單體物理攻擊 ×1.9，挨過打以後的下一摔更重，頭目蓄力時有機會打散牠蓄的力，比武時再 ×1.4'],
  'aniu|扛把子': ['一個人扛三個人的貨', '清掃時體魄 +60，外出採集帶回的食材 +30%，在西嶺礦場採集時每種礦石 +1，冒險隊搜刮 +25%'],   // v170：礦場的礦石
  'aniu|牛脾氣': ['挨了打就一定要還手', '阿牛被打中時，有機會立刻反擊'],
  // —— 孫婆婆 ——
  'sunpo|薑母茶': ['一大壺熱騰騰的薑母茶', '回復全場隊友生命，廚藝越高回得越多，每場限用三次'],
  'sunpo|老茶婆': ['泡了一輩子的茶', '作物成長 +15%，茶葉收成 +2，全店經營經驗 +12%'],
  'sunpo|四十年茶經': ['四十年的泡茶心得', '茶葉和藥材每次收成 +1，料理踢館做茶酒時評分 +15'],
  'sunpo|陳年老茶': ['隨身帶著一壺陳年老茶', '每回合結束時全隊回復一點生命和真氣，偶爾還能解掉一個人身上的中毒或虛弱'],
  // —— 海若 ——
  'haire|潮聲': ['唱一段東海的潮聲', '回復全場隊友生命，才藝越高回得越多，之後三回合全隊傷害 +40%，每場限用三次'],
  'haire|漁火謠': ['在表演台上唱東海的漁歌', '同一層樓的客人等菜更有耐心，小費 +4%'],
  'haire|長明燈': ['點起長明燈連角落的灰塵都看得見', '表演時所有雜役體魄 +80，每場戰鬥後全隊回復 4% 生命'],
  'haire|歸航燈': ['替夜裡的船點一盞燈', '隊友倒下時，海若有機會馬上用歌聲把人喚回來，生命回到四分之一，每場限一次'],
  // —— 莫回 ——
  'mohui|照影': ['照出敵人的破綻', '單體術法攻擊 ×2.8，必定命中，敵人露出破綻，隊友打牠的傷害 +15%'],
  'mohui|萬象照影': ['鏡光照遍整個戰場', '群體術法攻擊 ×1.5，必定命中，敵人露出破綻，隊友打牠們的傷害 +8%'],
  'mohui|鏡花水月': ['一張嘴把客人說得心花怒放', '站櫃檯時口才 +120，全店經營經驗 +10%'],
  'mohui|別回頭': ['往前走就好', '每場戰鬥後全隊回復 5% 生命，全隊會心率 +10%，料理踢館掌勺評分 +8'],
  // —— 甜姑 ——
  'tiangu|桂花糖水': ['一碗溫熱的桂花糖水', '回復一名隊友生命，廚藝越高回得越多，之後三回合全隊比較容易閃開攻擊，每場限用四次'],
  'tiangu|十年糖水': ['賣了十年的糖水', '跑堂時口才 +60、身法 +40'],
  'tiangu|甜言蜜語': ['嘴巴比糖水還甜', '跑堂時口才 +100，料理踢館做甜品時評分 +14'],
  'tiangu|及時糖水': ['看到有人撐不住就遞上一碗', '隊友生命不到三成時，甜姑有機會馬上替那位隊友回復生命，不必等到甜姑出手'],
  // —— 海老大 ——
  'hailao|左右開弓': ['兩隻拳頭打得比划船還快', '單體物理攻擊 2 次，每次 ×1.25，必定命中，對野獸再 ×1.3、對精怪再 ×1.2'],
  'hailao|翻江倒海': ['一拳掀起浪頭', '群體物理攻擊 ×1.5，敵人會被弱化，對野獸再 ×1.25、對精怪再 ×1.2'],
  'hailao|定海神樁': ['站在船頭再大的風浪也吹不倒', '移動消耗體力 -12%，全隊會心率 +8%，冒險隊成功率 +8%、搜刮 +30%'],
  'hailao|壓艙酒': ['喝一口壓艙酒越打越兇', '海老大生命不到四成時攻擊 ×1.35'],
  // —— 鍾晚 ——
  'zhongwan|晨鐘': ['清早的鐘聲震得敵人全身發麻', '單體術法攻擊 ×1.7，對鬼魅再 ×1.2，常常讓敵人下回合無法行動，頭目有時候也會被震住'],
  'zhongwan|報平安': ['小鐘敲一下給大家報平安', '回復全場隊友生命，口才越高回得越多，每場限用三次'],
  'zhongwan|巡更': ['夜裡巡更從來不會漏掉一圈', '全隊受到的傷害 -10%，每場戰鬥後倒下的隊友會被扶起來，生命回到三成'],
  'zhongwan|守更': ['每晚守更守出一身硬骨頭', '鍾晚自己的防禦 +10%'],
  // —— 顧曲 ——
  'guqu|破陣樂': ['琵琶聲像千軍萬馬', '這場戰鬥全隊的傷害 +18%，每場限用一次'],
  'guqu|十面埋伏': ['琵琶聲裡藏著殺聲', '所有敵人下一次出手的力道 -25%，頭目蓄的力有機會被打散'],
  'guqu|霓裳一曲': ['彈一曲霓裳', '客人非常有耐心，滿意度 +3，小費 +5%'],
  'guqu|餘音繞樑': ['跑堂的跟著琵琶的拍子越跑越快', '表演時所有跑堂的人身法 +60，全隊會心率 +8%'],
  // —— 紅綃 ——
  'hongxiao|劍器舞': ['紅袖一甩大家都來了精神', '這場戰鬥全隊的傷害 +15%，每場限用一次'],
  'hongxiao|情焰舞': ['一紅一粉兩道火焰隨著心意越燒越旺', '打向一個敵人兩次，物理一次、術法一次，紅綃對你的好感越高越強'],   // v166：第二句在 battle-11 [v166heart] 補上倍率
  'hongxiao|胡旋舞': ['台上轉起紅裙', '同一層樓的客人更有耐心，滿意度 +2'],
  'hongxiao|一舞傾城': ['客人看舞看得開心結帳也特別爽快', '表演時站櫃檯的人口才 +100'],
  // —— 陸小七 ——
  'xiaoqi|飛刀': ['袖子裡藏著飛刀', '單體物理攻擊 ×1.4，對機關再 ×1.3，必定命中，敵人身上釘的刀越多打得越痛'],
  'xiaoqi|漫天花雨': ['一口氣擲出四把飛刀', '隨機物理攻擊 4 次，每次 ×0.6，對機關再 ×1.2，必定命中，敵人身上釘的刀越多打得越痛'],
  'xiaoqi|頂碗': ['頭上頂碗嘴裡吞火', '同一層樓的客人更有耐心，改派跑堂時身法 +60'],
  'xiaoqi|滿堂喝采': ['圍過來看熱鬧的人順便進來吃飯', '表演時每天多來幾組客人'],
  // —— 秋水 ——
  'qiushui|漁叉': ['捕魚的叉子也能拿來刺妖怪', '單體物理攻擊 ×2.0，對精怪再 ×1.25、對野獸再 ×1.2，倒鉤劃出的傷口再流血三回合'],
  'qiushui|拋網': ['一張大網撒出去', '群體物理攻擊 ×1.0，對野獸、精怪再 ×1.15，被網住的敵人下回合無法行動，頭目很難網住'],
  'qiushui|撒網': ['一網撒下去收穫滿滿', '外出採集帶回的食材 +15%，魚蝦蟹再 +50%，冒險隊搜刮 +20%'],
  'qiushui|看水色': ['看一眼水色就知道哪裡有魚', '外出不會受傷而歸，魚蝦蟹再 +50%'],
  // —— 槐伯 ——
  'laohuai|放蜂': ['打開蜂箱放出一群蜜蜂', '群體物理攻擊 ×1.0，對草木再 ×1.35，蜂群追著敵人再叮三回合，被叮的敵人會中毒，偶爾還會被叮得亂竄一回合'],
  'laohuai|嫁接': ['接枝接了幾十年', '作物成長 +15%，藥材成長 +40%'],
  'laohuai|老樹結果': ['老樹也能結出好果子', '每次收成 +1，田園奇遇的機會大幅提升，冒險隊搜刮 +15%'],
  'laohuai|蜂箱': ['田邊擺了幾個蜂箱', '做農活的日子有機會收到蜂蜜'],
  // —— 慧明 ——
  'huiming|甘露齋湯': ['一缽清湯喝下去心就定了', '解除全隊的中毒、虛弱、封氣和魅惑，每個人再回復一點生命'],
  'huiming|醍醐灌頂': ['一掌拍在背上讓人腦袋清醒過來', '之後三回合全隊不會中毒、虛弱、封氣，受到的傷害 -15%，會心率 +40%'],
  'huiming|以素仿葷': ['素菜做得比肉還像肉', '掌勺時廚藝 +70'],
  'huiming|一缽千家': ['托著缽走過千家門口', '跑堂時口才 +80，料理踢館掌勺評分 +8，受到亡者、鬼魅的傷害 -15%'],
  // —— 血手廚魔 ——
  'xueshou|血手印': ['一掌按下去留下紅手印', '單體物理攻擊 ×2.3，必定命中，被打中的敵人會中毒'],
  'xueshou|紅麴潑墨': ['掌風潑出一片紅霧', '群體物理攻擊 ×1.4，敵人會因為看不清楚而被弱化'],
  'xueshou|血煞護體': ['一身血煞氣誰都不敢靠近', '掌勺時廚藝 +70，料理踢館做炒菜時評分 +12，全隊受到的傷害 -8%，比武時再 -10%'],
  'xueshou|以血養刀': ['打出去的血氣流回掌心', '血手廚魔造成傷害時會回復一些自己的生命'],
  // —— 拾光 ——
  'shiguang|流沙': ['腳下的地變成流沙', '單體術法攻擊 ×1.6，常常讓敵人下回合無法行動，頭目有時候也會陷進去'],
  'shiguang|昨日重現': ['把傷口換回昨天的樣子', '回復全場隊友生命，口才越高回得越多，解除中毒、虛弱、封氣和魅惑，每場限用三次'],
  'shiguang|千年同心': ['替你記得每一件事', '跑堂時口才 +100，料理踢館掌勺評分 +10，全隊受到的傷害 -12%，每場戰鬥後全隊回復 4% 生命'],
  'shiguang|光陰似箭': ['打出去的時光會流回來', '單體術法攻擊 ×2.2，必定命中，傷得最重的隊友會回復一些生命'],
};

// 戀人在身邊時（少掌櫃的招式名 → 效果）
const DESC75_LOVE = {
  鐵鍋護身: '敵人蓄力時自動施放，受到的傷害 -38%（堅守時 -43%），有時還能趁勢反擊',   // v101
  蘇嵐劍訣: '單體物理攻擊 ×2.2，必定命中、必定會心',
  開山破甲錘: '單體物理攻擊 ×2，擊碎敵人的防禦，震波還會打到旁邊的敵人，對岩石再 ×1.35、對機關再 ×1.15',
  血煞魔焰掌: '單體物理攻擊 ×2.05，擊碎敵人的防禦，比武時再 ×1.25',
  劍氣縱橫: '群體物理攻擊 ×1.6，只剩一個敵人時 ×2.35，必定命中，不會被反震',
  駝鈴烈火炒: '群體術法攻擊 ×1.6，只剩一個敵人時 ×2.4',
  青丘狐火: '單體術法攻擊 ×2.4，無視敵人的防禦',
  鏡照破綻: '單體術法攻擊 ×2.35，必定命中，無視敵人的防禦',
  止水鐘意: '單體術法攻擊 ×2.2，常常讓敵人下回合無法行動，對頭目也容易生效',
  九霄破陣曲: '這場戰鬥全隊的傷害 +25%，每場限用一次',
  潮聲長明: '回復全場隊友更多生命，口才越高回得越多，每場限用三次',
  算盤妙算: '站櫃檯時口才 +100，全店經營經驗 +15%，每月自動多探聽一層踢館情報',
  獵鷹眼力: '全隊會心率 +18%，外出採集和冒險隊帶回的食材 +25%',
  捕快慧眼: '戰利品銅錢 ×1.5，找到寶物的機率 ×1.35，遭到埋伏的機率減半，冒險隊找到古玩的機率提升',
  金鼎刀法: '掌勺時廚藝 +100、身法 +50，料理踢館掌勺評分 +15',
  驚堂說書: '站櫃檯時口才 +90，全店經營經驗 +10%，營業時菜錢額外 +7%',
  星輝垂護: '全隊受到的傷害 -15%，夜間探索得到的經驗 +20%',
  杏林妙手: '藥品回復量 +45%，每場戰鬥後全隊回復 4% 生命，藥材成長 +40%',
  紅袖添香: '營業時全店小費 +13%，全隊會心率 +10%',
  撒網尋鮮: '外出採集的魚蝦蟹 +50%，不會受傷而歸，冒險隊搜刮 +25%',
  拾光同行: '全隊受到的傷害 -13%，料理踢館掌勺評分 +13，全店經營經驗 +18%',
};

const Desc75 = {
  text(f, e) { return `${f}，${e}。`; },
  // 一招技能套上新說明
  put(id, s) {
    if (!s || !s.name) return false;
    const row = DESC75[id + '|' + s.name]; if (!row) return false;
    const [f, e] = row;
    // 百味歸一：倍率跟著學會的親傳技能變，說明也跟著算
    if (id === 'player' && s.name === '百味歸一') {
      Object.defineProperty(s, 'desc', { configurable: true, enumerable: true, get() { return Desc75.text(row[0], row[1]); }, set() { } });
      return true;
    }
    const love = id === 'player' && s.love45 && DESC75_LOVE[s.name];
    if (love && typeof Love45 !== 'undefined') {
      let base = Desc75.text(f, e);
      const hi = Desc75.text(f, love);
      Object.defineProperty(s, 'desc', { configurable: true, enumerable: true, get() { return Love45.on(s) ? hi : base; }, set(v) { base = v; } });
      return true;
    }
    const d = Object.getOwnPropertyDescriptor(s, 'desc');
    if (d && d.get && !d.set) Object.defineProperty(s, 'desc', { configurable: true, enumerable: true, writable: true, value: Desc75.text(f, e) });
    else s.desc = Desc75.text(f, e);
    return true;
  },
  apply() {
    let n = 0;
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) if (Desc75.put('player', PLAYER_SKILLS[k])) n++;
    if (typeof CHAR_SKILLS !== 'undefined') {
      const ids = new Set(Object.keys(CHAR_SKILLS)); if (CHAR_SKILLS.shiguang) ids.add('shiguang');
      for (const id of ids) for (const s of ((CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || [])) if (Desc75.put(id, s)) n++;
    }
    Desc75.n = n;
    return n;
  },
};
// 百味歸一的倍率是算出來的，說明裡顯示現在的倍率
DESC75['player|百味歸一'] = ['把學來的本事融成一招', ''];
Object.defineProperty(DESC75['player|百味歸一'], 1, {
  get() { let m = 2; try { m = P44.feastMul(); } catch (e) { Dbg.err(e); } return `單體術法攻擊 ×2.0，每學會一招夥伴親傳的技能再 +0.02（現在 ×${m.toFixed(2)}）`; },
});
if (typeof window !== 'undefined') { window.DESC75 = DESC75; window.Desc75 = Desc75; }

Desc75.apply();
// 有些檔案等到 load 才補技能，這裡排在它們後面再套一次
if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => { try { Desc75.apply(); } catch (e) { console.error(e); } }, 20));

// 圖示上的簡短提示：跳過短說明，只顯示效果
if (typeof SKI47 !== 'undefined') {
  SKI47.brief = function (s) {
    if (!s) return '';
    let d = typeof s.desc === 'function' ? s.desc() : s.desc;
    d = String(d || '').replace(/<[^>]*>/g, '').replace(/〔[^〕]*〕/g, '').trim().replace(/。$/, '');
    const i = d.indexOf('，');
    if (i > 0 && i < d.length - 1) d = d.slice(i + 1);
    d = d.split('；')[0].replace(/[。，、：]$/, '');
    if (d.length > 38) { const cut = Math.max(d.lastIndexOf('，', 38), d.lastIndexOf('、', 38)); d = cut > 12 ? d.slice(0, cut) : d.slice(0, 38) + '…'; }
    return d;
  };
}
