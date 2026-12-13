// ============================================================
//  v94：每隻妖物倒下時的聲音
//  ・一般妖物倒下時，除了原本的叫聲（v41voice 的「倒下」），再照身體的材質接一段倒地或散掉的聲音：
//    野獸倒地、鳥拍幾下翅膀掉下來、蟲殼碎裂、石像崩成碎石、晶石碎片叮叮響、機關的齒輪越轉越慢、
//    鬼魂散掉、火靈熄滅、殭屍軟倒、骷髏頭滾開、樹精的枝葉折斷落下……
//    （種類照叫聲分在 DEATH94.KIND，個別指定在 DEATH94.ID，聲音在 DEATH94.FX；體型照 SIZE58，大隻的比較沉）
//  ・二十七隻頭目各有一段自己的死亡音效（DEATH94.BOSS），例如殭屍王倒下時王冠掉在地上彈幾下、打轉停住；
//    無名劍魄的劍斷掉，劍鳴慢慢散掉；偃甲巨像的齒輪越轉越慢，整座垮下來；沉淵古鯨一邊沉一邊冒大氣泡
//  ・時機跟著「ko」事件走：招式打中、對手倒下的那一刻；打王時是最後一擊慢動作結束、畫面劈開的那一下。
//    原本 Explore.mon(…,'die') 那條路也會叫一次，招式還沒打中就先響、又跟 ko 那一聲重複，現在只留 ko 那一條
//  ・倒下的聲音走自己的出口，同一刻聲音再多也不會被跳過（一招打倒一大群時最多疊三隻）
//  ・音量用離線算圖量過（DEATH94.KV／BV），一般妖物跟原本的叫聲差不多大，頭目大一些
//  ・比武的對手是人，照舊；靜音、音效關閉、無頭模擬不出聲，也不碰戰鬥結果
//  ・包 Voice41.say（只攔 'die'）
// ============================================================

const DEATH94 = {
  // 照叫聲種類（Voice41.voiceOf）挑倒下的聲音
  KIND: {
    squeak: 'small', rabbit: 'small', bat: 'bat',
    bark: 'beast', fox: 'beast', ninefox: 'beast', tanuki: 'beast', howl: 'beast', roar: 'beast', neigh: 'horse',
    caw: 'bird', screech: 'bird', hoot: 'bird', crane: 'bird', phoenix: 'bird',
    bug: 'shell', scorp: 'shell', moth: 'moth', hiss: 'lizard', crab: 'crab',
    bloop: 'fish', eel: 'eel', whale: 'eel',
    rumble: 'stone', gear: 'mech', clock: 'clock', bell: 'bell', drum: 'drum', mask: 'mask', glass: 'shard',
    flame: 'snuff', ghostfire: 'ghostfire', shimmer: 'sparkle', wail: 'ghost', ferry: 'ghost', demon: 'ghost', wind: 'cloud', sand: 'sand',
    groan: 'zombie', rattle: 'skull', creak: 'plant', blade: 'blade', shout: 'armor',
  },
  // 個別指定（叫聲一樣、身體材質不一樣的）
  ID: {
    lavalizard: 'firelizard', veindrake: 'firelizard', hazenewt: 'firelizard',
    crystalgolem: 'crystal', jadegolem: 'crystal', meteorgolem: 'lava', magmacolossus: 'lava', icegolem: 'ice',
    echopuppet: 'wood', puppet: 'wood', ghostarmor: 'armor',
    swirljelly: 'jelly', boneknight: 'armorbone', oldsoldier: 'armorbone', abysssword: 'blade',
  },
  // 各種聲音的音量（docs/死亡音效-工具/measure.js 離線算圖量過）：
  // 一般妖物的倒地聲調到 −23～−28 dB（材質聲本來就細的，像碎片、骷髏頭滾動，照尖峰收住），頭目整段調到 −15～−18 dB
  KV: {
    small: 1.35, bat: 1.72, beast: 0.7, horse: 0.71, bird: 1.66, shell: 2.95, moth: 3.16, lizard: 0.94, firelizard: 0.92, crab: 2.92,
    fish: 2.26, eel: 0.79, jelly: 1.95, stone: 0.73, crystal: 0.99, lava: 0.72, ice: 1, wood: 1.27, mech: 1.27, clock: 0.91,
    bell: 1.76, drum: 0.68, mask: 3.0, shard: 2.45, snuff: 4.73, ghostfire: 4.03, sparkle: 2.54, ghost: 5.37, cloud: 2.69, sand: 2.04,
    zombie: 0.86, skull: 1.55, armorbone: 1.8, plant: 1.3, blade: 2.92, armor: 0.83,
  },
  BV: {
    lavagolem: 1.05, zombieking: 1.17, blackfox: 2.21, colossus: 0.92, swordsoul: 2.45, skywolf: 1.36, halberdsoul: 1.32, xiadragon: 1.53,
    yandemon: 1.14, guiao: 1.16, qianhui: 2.79, emberwyrm: 1.16, ferrylord: 1.74, frostfox: 1.55, tianshu: 3.47, skyblade: 1.58,
    meteorhound: 1.5, wargeneral: 1.53, luanbird: 1.07, deepwhale: 1.58, wuxiang: 1.07, bellsoul: 0.98,
    shazuo: 2.34, shaci: 2.19, shalai: 2.19, sisui: 4.42, shisuilong: 2.29,
  },
  FX: null,
  BOSS: null,
};

// ---------- 聲音 ----------
(function () {
  if (typeof Sfx === 'undefined' || typeof Synth === 'undefined') return;
  const nz = (...a) => Sfx.nz(...a), tone = (...a) => Sfx.tone(...a), thump = (...a) => Sfx.thump(...a), whoosh = (...a) => Sfx.whoosh(...a);
  const modal = (...a) => Sfx.modal(...a), bubble = (...a) => Sfx.bubble(...a), clang = (...a) => Sfx.clang(...a);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const I = () => Synth.inst;

  // ——— 小零件 ———
  // 身體摔在地上：低沉的悶響、一點塵土
  const fall = (d, t, s, v) => {
    thump(d, t, 125 / s, 36 / s, 0.24 + 0.12 * s, v);
    nz(d, t, 0.22 + 0.14 * s, { type: 'lowpass', f0: 900 / s, f1: 120, v: v * 0.5, a: 0.002, kind: 'brown', wet: 0.2 });
    nz(d, t + 0.02, 0.28, { type: 'bandpass', f0: 1700, q: 0.8, v: v * 0.12, a: 0.01, kind: 'grain' });
  };
  // 最後吐出的一口氣
  const breath = (d, t, dur, f, v) => nz(d, t, dur, { type: 'bandpass', f0: f, f1: f * 0.45, q: 1.3, v, a: dur * 0.18, kind: 'pink' });
  // 拍一下翅膀
  const flap = (d, t, v, f) => { nz(d, t, 0.085, { type: 'bandpass', f0: 380 * f, f1: 1500 * f, q: 0.9, v, a: 0.025, kind: 'pink' }); thump(d, t + 0.02, 230 * f, 140 * f, 0.05, v * 0.25); };
  // 碎裂的脆響
  const crack = (d, t, v, f) => { f = f || 1; nz(d, t, 0.07, { type: 'highpass', f0: 1800 * f, v, a: 0.0008, kind: 'crackle' }); nz(d, t, 0.045, { type: 'bandpass', f0: 1100 * f, q: 0.8, v: v * 0.7, a: 0.0008, kind: 'white' }); };
  // 石塊、晶片、木頭、骨頭、金屬、小零件撞到地上（共振的激發很短，各乘上一個倍數，讓同樣的 v 聽起來差不多大）
  const stone = (d, t, f, v) => { modal(d, t, [[f, 7, 1], [f * 2.31, 9, 0.55], [f * 3.9, 11, 0.3]], v * 1.6, 0.12, 0.004, 'pink'); thump(d, t, f * 0.3, f * 0.12, 0.09, v * 0.5); };
  const tink = (d, t, f, v, wet) => modal(d, t, [[f, 60, 1], [f * 2.71, 70, 0.5], [f * 5.1, 80, 0.25]], v * 10, wet == null ? 0.4 : wet, 0.0015, 'white');
  const wood = (d, t, f, v) => modal(d, t, [[f, 12, 1], [f * 2.57, 14, 0.5], [f * 4.2, 16, 0.2]], v * 4, 0.12, 0.003, 'pink');
  const bone = (d, t, f, v) => modal(d, t, [[f, 16, 1], [f * 1.93, 14, 0.5], [f * 3.4, 18, 0.3]], v * 6, 0.1, 0.002, 'white');
  const metal = (d, t, f, v, dur) => clang(d, t, f, dur || 0.3, v, 0.3, [1, 2.76, 5.4]);
  const tick = (d, t, f, v) => modal(d, t, [[f, 30, 1], [f * 1.8, 40, 0.5]], v * 7, 0.1, 0.0015, 'white');
  // 嘶聲、蒸氣
  const hiss = (d, t, dur, v, f) => nz(d, t, dur, { type: 'highpass', f0: f || 3000, f1: (f || 3000) * 1.5, v, a: dur * 0.08, kind: 'white' });
  // 濕軟的一聲
  const squish = (d, t, v) => { nz(d, t, 0.22, { type: 'lowpass', f0: 1100, f1: 180, v, a: 0.003, kind: 'brown' }); bubble(d, t + 0.03, 170, v * 0.5, 0.1); };
  // 水花
  const splash = (d, t, v, s) => {
    s = s || 1;
    nz(d, t, 0.32 * s, { type: 'lowpass', f0: 2600 / Math.sqrt(s), f1: 380, v, a: 0.003, kind: 'pink', wet: 0.25 });
    nz(d, t + 0.01, 0.3 * s, { type: 'highpass', f0: 3000, v: v * 0.4, a: 0.004, kind: 'grain' });
    for (let i = 0; i < 6; i++) bubble(d, t + 0.05 + rnd(0, 0.35 * s), rnd(300, 900) / s, v * 0.3);
  };
  // 倒著長大的聲音（像被吸走），最後一下收掉
  const rev = (d, t, dur, f0, f1, v, kind) => nz(d, t, dur, { type: 'bandpass', f0, f1, q: 1.1, v, a: dur * 0.9, kind: kind || 'pink', wet: 0.3 });
  // 清亮的一聲
  const ping = (d, t, f, v, dur, wet) => {
    const w = wet == null ? 0.5 : wet;
    tone(d, t, dur, { type: 'sine', f0: f, v, a: 0.002, wet: w });
    tone(d, t, dur * 0.6, { type: 'sine', f0: f * 2.01, v: v * 0.3, a: 0.002, wet: w });
  };
  // 彈簧彈一下
  const spring = (d, t, f, v) => tone(d, t, 0.55, { type: 'triangle', f0: f, f1: f * 0.8, v, a: 0.003, fm: [24 / f, 0.16, 0.02] });
  // 一串間隔越拉越長（grow 是負的就越來越快）的聲音，回傳最後一聲之後的時間
  const slowing = (t, n, gap0, grow, fn) => { let x = t; for (let i = 0; i < n; i++) { fn(x, i); x += Math.max(0.012, gap0 + i * grow); } return x; };
  // 原本的倒下叫聲（v41voice），照它自己的音量表
  const cry = (k, t, d, o, over) => {
    const V = typeof Voice41 !== 'undefined' && Voice41.lib && Voice41.lib.VOX[k];
    if (!V) return;
    const f = Voice41.pick(V, 'die'), row = VOICE41.vol[k];
    if (f) f(t, Synth.gn(((row && row[3]) || 1) * 1.15, d), Object.assign({}, o, over || {}));
  };
  const S = (o) => lim((o.s || 1) * (o.sz || 1), 0.6, 2.2), P = (o) => o.p || 1;

  // ——— 一般妖物：倒地或散掉的聲音 ———
  const FX = {
    // 小動物：輕輕一摔
    small(t, d, o) { const s = S(o); thump(d, t + 0.06, 280 / s, 120 / s, 0.12, 0.32); nz(d, t + 0.07, 0.14, { type: 'bandpass', f0: 2400, q: 0.9, v: 0.07, a: 0.004, kind: 'grain' }); },
    // 蝙蝠：亂拍幾下，越拍越沒力，掉下來
    bat(t, d, o) { const x = slowing(t, 5, 0.05, 0.015, (x, i) => flap(d, x, 0.16 * (1 - i * 0.16), 1.5)); thump(d, x + 0.08, 300, 140, 0.1, 0.26); },
    // 野獸：吐出最後一口氣，身子沉沉倒下
    beast(t, d, o) { const s = S(o); breath(d, t, 0.42, 950 * P(o), 0.1); fall(d, t + 0.26, s, 0.48); nz(d, t + 0.3, 0.3, { type: 'bandpass', f0: 900, q: 0.7, v: 0.05, a: 0.05, kind: 'grain' }); },
    // 馬：噴一口鼻息，重重側倒，馬蹄在地上蹬兩下
    horse(t, d, o) {
      const s = S(o) * 1.2;
      nz(d, t, 0.3, { type: 'bandpass', f0: 1300, f1: 520, q: 1.1, v: 0.16, a: 0.01, kind: 'pink' });
      fall(d, t + 0.28, s, 0.55);
      [0.55, 0.72, 0.95].forEach((x, i) => wood(d, t + x, 360 + i * 30, 0.2 * (1 - i * 0.25)));
      breath(d, t + 1.05, 0.5, 700, 0.07);
    },
    // 鳥：拍幾下翅膀，羽毛沙沙落下，輕輕落地
    bird(t, d, o) {
      const s = S(o);
      [0, 0.09, 0.2, 0.36].forEach((x, i) => flap(d, t + x, 0.17 * (1 - i * 0.18), 1.1 / Math.sqrt(s)));
      nz(d, t + 0.1, 0.7, { type: 'highpass', f0: 4200, f1: 2600, v: 0.05, a: 0.1, kind: 'grain' });
      thump(d, t + 0.5, 210 / s, 90 / s, 0.14, 0.3);
    },
    // 蟲、蠍：殼碎掉，腳抽動幾下
    shell(t, d, o) {
      modal(d, t, [[2100, 9, 1], [3900, 11, 0.6], [5600, 12, 0.3]], 0.28, 0.1, 0.004, 'white'); crack(d, t, 0.22, 1.4);
      slowing(t + 0.18, 6, 0.06, 0.03, (x, i) => tick(d, x, 4200 * rnd(0.9, 1.1), 0.09 * (1 - i * 0.13)));
    },
    // 蛾：翅膀越拍越慢，鱗粉灑下來
    moth(t, d, o) {
      slowing(t, 6, 0.05, 0.022, (x, i) => flap(d, x, 0.08 * (1 - i * 0.13), 2.4));
      nz(d, t + 0.1, 0.9, { type: 'highpass', f0: 5200, f1: 2600, v: 0.05, a: 0.15, kind: 'grain', rate: 0.7 });
      thump(d, t + 0.62, 340, 180, 0.07, 0.14);
    },
    // 蜥蜴：身體拍在地上，尾巴甩兩下，嘶一口氣
    lizard(t, d, o) {
      const s = S(o);
      thump(d, t + 0.04, 150 / s, 46 / s, 0.24, 0.45); nz(d, t + 0.04, 0.035, { type: 'bandpass', f0: 1300, q: 0.9, v: 0.22, a: 0.0008, kind: 'white' });
      [0.3, 0.47].forEach((x, i) => { nz(d, t + x, 0.05, { type: 'bandpass', f0: 1500, q: 1, v: 0.14 * (1 - i * 0.4), a: 0.001, kind: 'white' }); thump(d, t + x, 190, 80, 0.08, 0.16 * (1 - i * 0.4)); });
      hiss(d, t + 0.18, 0.7, 0.07, 2800);
    },
    // 火蜥蜴：倒下之後身上的火滋滋熄掉
    firelizard(t, d, o) { FX.lizard(t, d, o); hiss(d, t + 0.3, 1.0, 0.1, 2400); nz(d, t + 0.3, 0.9, { type: 'highpass', f0: 2600, v: 0.06, a: 0.05, kind: 'crackle' }); },
    // 蟹：殼裂開，腳喀喀抽動，冒幾個泡
    crab(t, d, o) {
      crack(d, t, 0.25, 1.2); modal(d, t, [[1700, 12, 1], [3100, 14, 0.6]], 0.26, 0.1, 0.003, 'white');
      slowing(t + 0.15, 5, 0.07, 0.03, (x, i) => tick(d, x, 2600 * rnd(0.9, 1.1), 0.1 * (1 - i * 0.15)));
      for (let i = 0; i < 4; i++) bubble(d, t + 0.5 + i * 0.09, rnd(500, 1000), 0.06);
    },
    // 魚：在地上拍兩三下，冒泡
    fish(t, d, o) {
      const s = S(o);
      [0.05, 0.27, 0.44].forEach((x, i) => { nz(d, t + x, 0.07, { type: 'lowpass', f0: 1800, f1: 500, v: 0.2 * (1 - i * 0.3), a: 0.001, kind: 'pink' }); thump(d, t + x, 230 / s, 100 / s, 0.08, 0.18 * (1 - i * 0.3)); });
      for (let i = 0; i < 6; i++) bubble(d, t + 0.5 + i * 0.08, rnd(380, 900) / s, 0.07);
    },
    // 鰻、螭：長長的身子重重拍下，滑一段，濺起水花
    eel(t, d, o) {
      const s = S(o);
      thump(d, t + 0.05, 110 / s, 34 / s, 0.35, 0.45); nz(d, t + 0.05, 0.05, { type: 'bandpass', f0: 1100, q: 0.9, v: 0.2, a: 0.001, kind: 'white' });
      nz(d, t + 0.12, 0.55, { type: 'bandpass', f0: 650, f1: 280, q: 1.2, v: 0.08, a: 0.1, kind: 'brown' });
      splash(d, t + 0.3, 0.22, s);
    },
    // 水母：洩了氣一樣癟下去
    jelly(t, d, o) { nz(d, t, 0.5, { type: 'lowpass', f0: 750, f1: 140, v: 0.24, a: 0.02, kind: 'brown' }); for (let i = 0; i < 5; i++) bubble(d, t + 0.08 + i * 0.07, 600 - i * 70, 0.1); squish(d, t + 0.45, 0.14); },
    // 石像：裂開，碎石嘩啦啦崩下來
    stone(t, d, o) {
      const s = S(o);
      crack(d, t, 0.25, 0.9); thump(d, t + 0.12, 90 / s, 28 / s, 0.5, 0.45);
      for (let i = 0, n = Math.round(8 + 4 * s); i < n; i++) stone(d, t + 0.08 + rnd(0, 0.7), rnd(280, 900) / s, 0.18 * rnd(0.5, 1));
      nz(d, t + 0.1, 0.9, { type: 'lowpass', f0: 600, f1: 120, v: 0.18, a: 0.02, kind: 'brown', wet: 0.25 });
    },
    // 晶石、玉像：裂開，碎片叮叮噹噹散一地
    crystal(t, d, o) {
      const s = S(o);
      crack(d, t, 0.28, 1.3); thump(d, t + 0.1, 100 / s, 32 / s, 0.4, 0.35);
      for (let i = 0; i < 9; i++) tink(d, t + 0.1 + rnd(0, 0.75), rnd(2400, 6200), 0.07 * rnd(0.5, 1));
      for (let i = 0; i < 4; i++) stone(d, t + 0.1 + rnd(0, 0.5), rnd(500, 1000), 0.12);
    },
    // 熔岩石：崩成碎石，岩漿滋滋冷掉、咕嘟冒泡
    lava(t, d, o) { FX.stone(t, d, o); hiss(d, t + 0.2, 1.1, 0.09, 2400); for (let i = 0; i < 6; i++) bubble(d, t + 0.25 + i * 0.13 + rnd(0, 0.05), rnd(70, 150), 0.16, 0.25); },
    // 冰像：一聲脆裂，冰塊碎了一地、滑開
    ice(t, d, o) {
      const s = S(o);
      nz(d, t, 0.06, { type: 'highpass', f0: 3200, v: 0.32, a: 0.0006, kind: 'crackle' }); thump(d, t + 0.08, 100 / s, 32 / s, 0.4, 0.35);
      for (let i = 0; i < 11; i++) tink(d, t + 0.06 + rnd(0, 0.7), rnd(3000, 8000), 0.06 * rnd(0.5, 1), 0.5);
      nz(d, t + 0.4, 0.45, { type: 'highpass', f0: 6000, f1: 3000, v: 0.05, a: 0.05, kind: 'white' });
    },
    // 木頭傀儡：關節吱嘎一聲，整個散掉
    wood(t, d, o) {
      const s = S(o);
      nz(d, t, 0.42, { type: 'bandpass', f0: 520, q: 9, v: 0.18, a: 0.05, kind: 'pink', jit: [120, 1.4] });
      for (let i = 0; i < 7; i++) wood(d, t + 0.3 + rnd(0, 0.55), rnd(380, 1100) / Math.sqrt(s), 0.2 * rnd(0.5, 1));
      thump(d, t + 0.35, 140 / s, 50 / s, 0.25, 0.32);
    },
    // 機關：彈簧彈一下，齒輪越轉越慢停住，零件掉一地
    mech(t, d, o) {
      spring(d, t, 320 * P(o), 0.08);
      const x = slowing(t + 0.05, 10, 0.035, 0.012, (x, i) => tick(d, x, (3300 - i * 70) * P(o), 0.13 * (1 - i * 0.07)));
      for (let i = 0; i < 4; i++) metal(d, x + rnd(0, 0.25), rnd(1400, 2600), 0.04, 0.18);
      thump(d, x, 160, 60, 0.15, 0.25);
    },
    // 漏刻龜：滴答越走越慢，停住，殼咚一聲
    clock(t, d, o) { const x = slowing(t, 6, 0.12, 0.06, (x, i) => tick(d, x, i % 2 ? 1900 : 2300, 0.12 * (1 - i * 0.1))); thump(d, x + 0.05, 110, 40, 0.3, 0.38); ping(d, x + 0.1, 1568, 0.03, 0.9); },
    // 鐘傀儡：裂開，掉在地上悶悶一聲，滾一圈
    bell(t, d, o) { crack(d, t + 0.25, 0.14, 1.2); clang(d, t + 0.5, 410 * P(o), 0.25, 0.1, 0.2, [1, 2.3, 3.7]); slowing(t + 0.65, 6, 0.08, -0.008, (x, i) => tick(d, x, 1500, 0.08 * (1 - i * 0.14))); },
    // 鼓魂：鼓皮撕破，最後空空的一聲，鼓槌掉地
    drum(t, d, o) { nz(d, t + 0.2, 0.28, { type: 'bandpass', f0: 1800, f1: 600, q: 1.1, v: 0.18, a: 0.01, kind: 'crackle' }); tone(d, t + 0.45, 0.4, { type: 'sine', f0: 95, f1: 48, v: 0.28, drive: 'soft' }); [0.6, 0.75].forEach((x, i) => wood(d, t + x, 900 - i * 90, 0.14)); },
    // 面具：掉在地上，像錢幣一樣轉著轉著停下來
    mask(t, d, o) { wood(d, t + 0.05, 820, 0.26); wood(d, t + 0.22, 860, 0.16); slowing(t + 0.34, 12, 0.11, -0.008, (x, i) => wood(d, x, 900 + (i % 2) * 120, 0.12 * (1 - i * 0.06))); },
    // 碎鏡：最後幾片碎片落定
    shard(t, d, o) { for (let i = 0; i < 5; i++) tink(d, t + 0.55 + i * 0.12 + rnd(0, 0.06), rnd(3000, 6000), 0.045 * (1 - i * 0.12), 0.55); nz(d, t + 0.5, 0.35, { type: 'highpass', f0: 5500, v: 0.035, a: 0.03, kind: 'grain' }); },
    // 火靈：噗一聲熄掉，冒一縷煙，餘燼啪啪兩下
    snuff(t, d, o) {
      nz(d, t, 0.36, { type: 'bandpass', f0: 1700, f1: 240, q: 1.0, v: 0.22, a: 0.008, kind: 'pink' }); hiss(d, t + 0.05, 0.35, 0.06, 3200);
      for (let i = 0; i < 3; i++) nz(d, t + 0.25 + i * 0.13 + rnd(0, 0.05), 0.03, { type: 'highpass', f0: 2500, v: 0.12, a: 0.0006, kind: 'crackle' });
      nz(d, t + 0.3, 0.6, { type: 'bandpass', f0: 300, f1: 900, q: 1.2, v: 0.04, a: 0.2, kind: 'pink' });
    },
    // 鬼火、魂燈：熄掉之後一縷魂往上飄走
    ghostfire(t, d, o) { FX.snuff(t, d, o); tone(d, t + 0.2, 0.9, { type: 'hollow', f0: 620 * P(o), f1: 1400 * P(o), v: 0.05, a: 0.2, wet: 0.65, jit: [0.02, 0.8] }); },
    // 精魄：光點往上散開
    sparkle(t, d, o) { [84, 88, 91, 93, 96, 100].forEach((m, i) => ping(d, t + 0.1 + i * 0.075, Synth.hz(m) * P(o), 0.035 * (1 - i * 0.08), 0.6, 0.7)); whoosh(d, t, 0.6, 500, 2600, 0.05, 1.2); },
    // 鬼魂：像被吸進去一樣散掉，留下一點迴音
    ghost(t, d, o) { rev(d, t, 0.55, 500, 2400, 0.12); whoosh(d, t + 0.5, 0.8, 900, 3200, 0.06, 1.1); tone(d, t + 0.52, 0.9, { type: 'hollow', f0: 1700 * P(o), f1: 2500 * P(o), v: 0.025, a: 0.04, wet: 0.8 }); },
    // 雲靈：一陣風散開
    cloud(t, d, o) { whoosh(d, t, 0.9, 1000, 220, 0.12, 0.9); nz(d, t + 0.2, 0.7, { type: 'highpass', f0: 3200, v: 0.04, a: 0.2, kind: 'white' }); },
    // 沙：崩成沙，嘩嘩流下
    sand(t, d, o) { nz(d, t, 1.2, { type: 'highpass', f0: 2800, v: 0.1, a: 0.1, kind: 'grain', rate: 0.6 }); for (let i = 0; i < 4; i++) thump(d, t + 0.1 + i * 0.16, rnd(160, 240), 80, 0.08, 0.14); },
    // 殭屍：軟軟地垮下去，骨頭喀一聲，肚子裡最後一口濁氣
    zombie(t, d, o) { const s = S(o); squish(d, t, 0.26); bone(d, t + 0.05, 900, 0.18); fall(d, t + 0.14, s, 0.42); nz(d, t + 0.45, 0.6, { type: 'bandpass', f0: 380, f1: 240, q: 1.5, v: 0.07, a: 0.1, kind: 'brown' }); },
    // 骷髏：散掉之後頭骨滾開，晃幾下停住
    skull(t, d, o) { slowing(t + 0.75, 8, 0.07, 0.012, (x, i) => bone(d, x, i % 2 ? 980 : 1150, 0.13 * (1 - i * 0.1))); },
    // 披甲的骷髏：再加上頭盔噹啷掉地
    armorbone(t, d, o) { FX.skull(t, d, o); [0.4, 0.56, 0.66].forEach((x, i) => metal(d, t + x, 1250 + i * 15, 0.08 * (1 - i * 0.3), 0.3)); },
    // 樹精、藤妖：枝條折斷，葉子沙沙落下，樹身倒地
    plant(t, d, o) {
      const s = S(o);
      [0, 0.12, 0.21].forEach((x, i) => crack(d, t + x, 0.14 * (1 - i * 0.2), 0.7));
      nz(d, t + 0.1, 1.0, { type: 'bandpass', f0: 3600, f1: 1800, q: 0.9, v: 0.08, a: 0.15, kind: 'grain' });
      thump(d, t + 0.55, 110 / s, 40 / s, 0.3, 0.3);
    },
    // 劍魂：斷劍的碎片落在地上
    blade(t, d, o) { [0.55, 0.7, 0.8, 0.95].forEach((x, i) => clang(d, t + x, rnd(2600, 3800), 0.22, 0.045 * (1 - i * 0.15), 0.3, [1, 2.7, 4.9])); nz(d, t + 0.95, 0.2, { type: 'highpass', f0: 5000, v: 0.03, a: 0.01, kind: 'white' }); },
    // 披甲的人形：連人帶甲倒下，兵器脫手彈兩下
    armor(t, d, o) { const s = S(o); fall(d, t + 0.18, s, 0.42); metal(d, t + 0.2, 420, 0.1, 0.35); [0.42, 0.58, 0.67].forEach((x, i) => metal(d, t + x, 1450 + i * 20, 0.08 * (1 - i * 0.3), 0.3)); },
  };

  // ——— 頭目：每隻一段自己的死亡音效 ———
  const B = {
    // 熔岩石魔：裂開崩成一堆碎石，岩漿冷掉冒出長長的蒸氣，咕嘟幾下，冷下來的石頭細細地響
    lavagolem(t, d, o) {
      cry('rumble', t, d, o, { p: o.p * 0.85 });
      crack(d, t + 0.05, 0.4, 0.8); thump(d, t + 0.08, 70, 24, 0.9, 0.6);
      for (let i = 0; i < 16; i++) stone(d, t + 0.15 + i * 0.07 + rnd(0, 0.05), rnd(220, 700), 0.2 * (1 - i / 22));
      nz(d, t + 0.2, 1.4, { type: 'lowpass', f0: 500, f1: 90, v: 0.26, a: 0.05, kind: 'brown', wet: 0.4 });
      hiss(d, t + 0.3, 1.9, 0.12, 2600);
      for (let i = 0; i < 8; i++) bubble(d, t + 0.3 + i * 0.12 + rnd(0, 0.05), rnd(70, 140), 0.18 * (1 - i / 10), 0.25);
      for (let i = 0; i < 5; i++) tink(d, t + 1.5 + i * 0.2 + rnd(0, 0.08), rnd(1800, 3200), 0.04, 0.3);
    },
    // 殭屍王：拖得很長的斷氣低吼，膝蓋一軟整個倒下；王冠掉在地上彈幾下，打著轉停住
    zombieking(t, d, o) {
      cry('groan', t, d, o, { p: o.p * 0.9 });
      thump(d, t + 0.8, 120, 40, 0.3, 0.38);
      thump(d, t + 1.1, 78, 24, 0.75, 0.62); nz(d, t + 1.1, 0.6, { type: 'lowpass', f0: 900, f1: 120, v: 0.32, a: 0.003, kind: 'brown', wet: 0.3 }); squish(d, t + 1.12, 0.2);
      [1.28, 1.52, 1.69, 1.8].forEach((x, i) => clang(d, t + x, 1650 * (1 + i * 0.006), 0.5 - i * 0.08, 0.12 * (1 - i * 0.22), 0.4, [1, 2.4, 3.9, 5.6]));
      slowing(t + 1.88, 12, 0.07, -0.0045, (x, i) => clang(d, x, 1650, 0.08, 0.035 * (1 - i * 0.06), 0.2, [1, 2.4]));
    },
    // 玄尾妖狐：一聲尖嘯，九條尾巴上的黑火一條一條熄掉，妖氣散去
    blackfox(t, d, o) {
      cry('ninefox', t, d, o);
      for (let i = 0; i < 9; i++) {
        const x = t + 0.3 + i * 0.1;
        nz(d, x, 0.16, { type: 'bandpass', f0: 1500 - i * 90, f1: 260, q: 1.1, v: 0.12 * (1 - i * 0.06), a: 0.01, kind: 'pink' });
        nz(d, x + 0.02, 0.04, { type: 'highpass', f0: 2600, v: 0.05, a: 0.0006, kind: 'crackle' });
      }
      tone(d, t + 0.35, 1.8, { type: 'hollow', f0: 880 * o.p, f1: 220 * o.p, v: 0.05, a: 0.4, wet: 0.7, jit: [0.02, 0.6] });
      fall(d, t + 1.25, 1.1, 0.32);
      whoosh(d, t + 1.5, 0.9, 400, 2400, 0.07, 1.2);
    },
    // 偃甲巨像：齒輪越轉越慢、洩氣，整座垮下來，零件砸了一地，最後一根彈簧彈一下
    colossus(t, d, o) {
      cry('gear', t, d, o);
      slowing(t, 16, 0.035, 0.0062, (x, i) => tick(d, x, 2900 - i * 60, 0.15 * (1 - i / 24)));
      hiss(d, t + 0.15, 1.0, 0.1, 2200);
      tone(d, t + 0.2, 1.0, { type: 'rasp', f0: 70, f1: 40, v: 0.11, lp: 500, drive: 'soft', jit: [0.04, 1.2] });
      thump(d, t + 1.3, 62, 20, 1.0, 0.68); nz(d, t + 1.3, 0.9, { type: 'lowpass', f0: 1200, f1: 100, v: 0.36, a: 0.003, kind: 'brown', wet: 0.4 });
      for (let i = 0; i < 12; i++) { const x = t + 1.32 + rnd(0, 0.7); if (i % 2) metal(d, x, rnd(500, 1600), 0.055, 0.25); else wood(d, x, rnd(300, 800), 0.2); }
      spring(d, t + 2.15, 300, 0.09);
    },
    // 無名劍魄：劍身喀一聲斷開，斷劍的鳴聲久久不散，碎片落地，一陣風把劍魄吹散，最後一聲輕鈴
    swordsoul(t, d, o) {
      crack(d, t, 0.3, 1.4); clang(d, t, 2300, 0.6, 0.1, 0.4, [1, 1.47, 2.83, 4.6]);
      tone(d, t + 0.02, 2.4, { type: 'sine', f0: 1180, v: 0.11, a: 0.01, wet: 0.6 });
      tone(d, t + 0.02, 2.2, { type: 'sine', f0: 1186, v: 0.08, a: 0.01, wet: 0.6 });
      tone(d, t + 0.02, 1.6, { type: 'sine', f0: 2950, v: 0.022, a: 0.01, wet: 0.6 });
      [0.42, 0.6, 0.71, 0.86].forEach((x, i) => clang(d, t + x, rnd(2600, 3600), 0.25, 0.05 * (1 - i * 0.15), 0.35, [1, 2.7, 4.9]));
      whoosh(d, t + 0.5, 1.4, 1600, 300, 0.07, 1.0);
      I().bell(t + 1.55, 93, 1.4, 0.35, d);
    },
    // 天狼星獸：拉得很長的最後一聲狼嚎，星光一點一點散落，巨大的身子倒下
    skywolf(t, d, o) {
      cry('howl', t, d, o);
      tone(d, t + 0.6, 1.6, { type: 'hollow', f0: 300 * o.p, f1: 150 * o.p, v: 0.05, a: 0.2, wet: 0.7 });
      [100, 98, 95, 93, 91, 88, 86, 83, 81, 79].forEach((m, i) => ping(d, t + 0.45 + i * 0.11, Synth.hz(m), 0.032 * (1 - i * 0.05), 0.9, 0.7));
      fall(d, t + 1.0, 1.6, 0.55);
      nz(d, t + 0.9, 1.6, { type: 'highpass', f0: 5200, f1: 3000, v: 0.045, a: 0.3, kind: 'grain', rate: 0.7, wet: 0.5 });
    },
    // 畫戟戰魂：戟杵在地上，盔甲散落，戟整枝倒下彈一下，戰魂散去，遠處最後一聲戰鼓
    halberdsoul(t, d, o) {
      cry('shout', t, d, o);
      clang(d, t + 0.45, 520, 0.6, 0.14, 0.35, [1, 2.2, 3.7, 5.3]); thump(d, t + 0.45, 110, 40, 0.25, 0.38);
      fall(d, t + 0.62, 1.4, 0.48);
      for (let i = 0; i < 6; i++) metal(d, t + 0.6 + i * 0.07 + rnd(0, 0.04), rnd(700, 1500), 0.05, 0.18);
      clang(d, t + 0.9, 430, 0.8, 0.12, 0.35, [1, 2.2, 3.7]); clang(d, t + 1.02, 445, 0.4, 0.055, 0.3, [1, 2.2]);
      whoosh(d, t + 1.1, 1.3, 300, 1500, 0.07, 1.0);
      I().taiko(t + 1.6, 0.45, d);
      nz(d, t + 1.6, 1.2, { type: 'lowpass', f0: 300, f1: 120, v: 0.1, a: 0.2, kind: 'brown', wet: 0.5 });
    },
    // 流霞蛟王：嘶吼著吐出最後一口氣，盤著的身子一圈一圈垮下，砸進水裡，粉色的霧散掉
    xiadragon(t, d, o) {
      cry('roar', t, d, o);
      hiss(d, t + 0.15, 1.0, 0.09, 2400);
      [0.55, 0.8, 1.0].forEach((x, i) => { thump(d, t + x, 95 - i * 10, 30, 0.4, 0.42 - i * 0.08); nz(d, t + x, 0.2, { type: 'lowpass', f0: 1200, f1: 300, v: 0.16, a: 0.002, kind: 'pink' }); });
      splash(d, t + 1.12, 0.42, 1.6);
      whoosh(d, t + 1.35, 1.3, 1800, 500, 0.06, 0.9);
    },
    // 劍心魔：扭曲的慘叫，黑氣往裡一收再炸開，手上的劍一把把掉下，心跳慢慢停下來
    yandemon(t, d, o) {
      cry('demon', t, d, o);
      rev(d, t + 0.1, 0.7, 300, 3000, 0.16);
      thump(d, t + 0.8, 70, 22, 0.8, 0.58); nz(d, t + 0.8, 0.7, { type: 'lowpass', f0: 1000, f1: 90, v: 0.3, a: 0.003, kind: 'brown', wet: 0.4 });
      [0.95, 1.12, 1.22].forEach((x) => clang(d, t + x, rnd(1500, 2200), 0.3, 0.055, 0.3, [1, 2.7, 4.6]));
      const hb = (x, v) => { thump(d, x, 62, 38, 0.16, v); thump(d, x + 0.17, 56, 35, 0.2, v * 0.75); };
      hb(t + 1.3, 0.42); hb(t + 1.95, 0.28); thump(d, t + 2.65, 58, 36, 0.2, 0.16);
    },
    // 玄溟巨鰲：低沉的一聲長鳴，背殼裂開，整隻沉進水裡，大氣泡一串串往上冒
    guiao(t, d, o) {
      cry('rumble', t, d, o, { p: o.p * 0.8 });
      tone(d, t, 1.2, { type: 'rasp', f0: 72, f1: 40, v: 0.13, lp: 420, a: 0.1, drive: 'soft', wet: 0.3 });
      crack(d, t + 0.3, 0.42, 0.7); thump(d, t + 0.32, 60, 22, 0.8, 0.58);
      for (let i = 0; i < 4; i++) stone(d, t + 0.34 + i * 0.08, rnd(250, 500), 0.16);
      splash(d, t + 0.9, 0.45, 1.8);
      for (let i = 0; i < 10; i++) bubble(d, t + 1.0 + i * 0.15 + rnd(0, 0.08), rnd(60, 130), 0.2 * (1 - i / 14), 0.35);
      nz(d, t + 0.9, 1.8, { type: 'lowpass', f0: 200, f1: 60, v: 0.22, a: 0.2, kind: 'brown', wet: 0.4 });
    },
    // 千悔魘：好幾個聲音一起低語、慢慢淡掉，鏡面碎開，像被吸回去一樣收掉，最後一聲細細的叮
    qianhui(t, d, o) {
      for (let i = 0; i < 5; i++) {
        const x = t + i * 0.09, f = rnd(380, 820) * o.p;
        tone(d, x, 0.85, { type: 'hollow', f0: f, f1: f * 0.55, v: 0.1, a: 0.08, wet: 0.7, jit: [0.03, 1] });
        nz(d, x, 0.6, { type: 'bandpass', f0: rnd(900, 1800), q: 6, v: 0.09, a: 0.1, kind: 'pink' });
      }
      cry('glass', t + 0.55, Synth.gn(0.3, d), o);   // 鏡子碎裂的瞬間很尖，壓低一點
      rev(d, t + 0.95, 0.8, 2000, 300, 0.26);
      tink(d, t + 2.0, 4200, 0.055, 0.7);
    },
    // 燼心地龍：垂死的龍吼，身上的火被大團蒸氣蓋掉，沉進岩漿裡咕嘟幾聲，餘燼慢慢滅掉
    emberwyrm(t, d, o) {
      cry('roar', t, d, o);
      nz(d, t + 0.3, 1.6, { type: 'bandpass', f0: 600, f1: 200, q: 0.8, v: 0.16, a: 0.05, kind: 'brown', jit: [150, 0.5] });
      hiss(d, t + 0.35, 2.0, 0.14, 2000);
      thump(d, t + 0.9, 66, 22, 0.9, 0.58);
      for (let i = 0; i < 7; i++) bubble(d, t + 0.95 + i * 0.12 + rnd(0, 0.05), rnd(60, 120), 0.18 * (1 - i / 9), 0.25);
      for (let i = 0; i < 10; i++) nz(d, t + 1.0 + i * 0.14 + rnd(0, 0.05), 0.04, { type: 'highpass', f0: 2600, v: 0.06 * (1 - i / 12), a: 0.0006, kind: 'crackle' });
    },
    // 冥河擺渡人：空洞的長嘆，船槳掉在船板上，燈籠碎掉熄滅，遠處一聲鐘，河水輕輕拍著
    ferrylord(t, d, o) {
      cry('ferry', t, d, o);
      wood(d, t + 0.45, 520, 0.28); wood(d, t + 0.6, 560, 0.14);
      for (let i = 0; i < 4; i++) tink(d, t + 0.85 + i * 0.05, rnd(3000, 5500), 0.05, 0.4);
      nz(d, t + 0.88, 0.3, { type: 'bandpass', f0: 1500, f1: 260, q: 1, v: 0.1, a: 0.008, kind: 'pink' });
      I().bell(t + 1.05, 55, 2.0, 0.5, d);
      [1.5, 1.95, 2.4].forEach((x, i) => nz(d, t + x, 0.3, { type: 'lowpass', f0: 900, f1: 300, v: 0.07 * (1 - i * 0.25), a: 0.08, kind: 'pink', wet: 0.3 }));
    },
    // 霜尾狐后：一聲淒厲的尖嘯，身上的冰裂開碎了一地，寒風慢慢停下來
    frostfox(t, d, o) {
      cry('ninefox', t, d, o);
      nz(d, t + 0.1, 2.1, { type: 'bandpass', f0: 900, f1: 420, q: 3, v: 0.07, a: 0.3, kind: 'pink', jit: [200, 0.9], wet: 0.4 });
      nz(d, t + 0.4, 0.06, { type: 'highpass', f0: 3200, v: 0.3, a: 0.0006, kind: 'crackle' });
      for (let i = 0; i < 12; i++) tink(d, t + 0.42 + i * 0.06 + rnd(0, 0.04), rnd(3200, 7600), 0.05 * (1 - i / 16), 0.5);
      nz(d, t + 1.2, 1.2, { type: 'highpass', f0: 5000, v: 0.035, a: 0.3, kind: 'white' });
    },
    // 萬機天樞：星環越轉越慢，滴答聲停住，一圈圈環掉下來，最後兩聲鐘
    tianshu(t, d, o) {
      tone(d, t, 1.8, { type: 'reed', f0: 220, f1: 55, v: 0.055, lp: 1200, a: 0.02 });
      slowing(t, 22, 0.03, 0.006, (x, i) => nz(d, x, 0.04, { type: 'bandpass', f0: 1600 - i * 30, q: 3, v: 0.1 * (1 - i / 30), a: 0.004, kind: 'white' }));
      slowing(t + 0.3, 6, 0.12, 0.05, (x, i) => tick(d, x, i % 2 ? 1900 : 2300, 0.12 * (1 - i * 0.1)));
      for (let i = 0; i < 6; i++) metal(d, t + 1.25 + i * 0.09 + rnd(0, 0.05), rnd(600, 1300), 0.055, 0.3);
      I().bell(t + 1.75, 84, 1.6, 0.32, d); I().bell(t + 1.78, 79, 1.6, 0.26, d);
    },
    // 天劍遺鋒：劍輪越轉越慢，一把把劍掉下來插了一地，最後一聲劍鳴
    skyblade(t, d, o) {
      slowing(t, 20, 0.03, 0.007, (x, i) => nz(d, x, 0.05, { type: 'bandpass', f0: 2400, q: 2, v: 0.11 * (1 - i / 26), a: 0.01, kind: 'pink' }));
      cry('blade', t, d, o);
      for (let i = 0; i < 9; i++) clang(d, t + 0.95 + i * 0.08 + rnd(0, 0.04), rnd(1800, 3200), 0.3, 0.055, 0.3, [1, 2.7, 4.9]);
      tone(d, t + 1.8, 2.0, { type: 'sine', f0: 1320, v: 0.055, a: 0.005, wet: 0.6 }); tone(d, t + 1.8, 1.8, { type: 'sine', f0: 1327, v: 0.04, a: 0.005, wet: 0.6 });
    },
    // 隕星天狗：一聲嚎叫，撕開的異空間被拉回去、啪地合上，身子摔下來，幾顆碎星墜落
    meteorhound(t, d, o) {
      cry('howl', t, d, o);
      rev(d, t + 0.3, 0.7, 400, 4500, 0.14, 'white');
      tone(d, t + 1.0, 0.09, { type: 'sine', f0: 1800, f1: 4200, v: 0.06 }); thump(d, t + 1.0, 140, 60, 0.15, 0.2);
      fall(d, t + 0.9, 1.5, 0.48);
      [1.2, 1.42, 1.66].forEach((x, i) => { whoosh(d, t + x, 0.25, 4000, 800, 0.05, 1.4); thump(d, t + x + 0.24, 120, 50, 0.15, 0.16 * (1 - i * 0.25)); });
    },
    // 破陣鬼將：沒有頭的身子悶吼著倒下，盔甲散一地，軍旗倒下、旗面撲撲作響，陰兵的哀聲慢慢遠去
    wargeneral(t, d, o) {
      cry('shout', t, d, o);
      thump(d, t + 0.55, 80, 26, 0.6, 0.52);
      for (let i = 0; i < 8; i++) metal(d, t + 0.57 + rnd(0, 0.45), rnd(600, 1500), 0.05, 0.22);
      nz(d, t + 0.9, 0.45, { type: 'bandpass', f0: 420, q: 10, v: 0.14, a: 0.05, kind: 'pink', jit: [100, 1.4] });
      for (let i = 0; i < 5; i++) flap(d, t + 1.0 + i * 0.07, 0.1 * (1 - i * 0.12), 0.8);
      wood(d, t + 1.35, 300, 0.3); thump(d, t + 1.35, 110, 40, 0.25, 0.32);
      [220, 277, 330].forEach((f) => tone(d, t + 1.2, 1.5, { type: 'hollow', f0: f, f1: f * 0.6, v: 0.025, a: 0.3, wet: 0.8 }));
    },
    // 九霄鸞鳥：哀鳴著往下墜的一段鳥歌，身上的火羽慢慢燒盡，一團火往上散開，一聲清鈴
    luanbird(t, d, o) {
      cry('phoenix', t, d, o);
      [0.2, 0.34, 0.52].forEach((x, i) => flap(d, t + x, 0.14 * (1 - i * 0.25), 0.9));
      [91, 88, 86, 84, 81, 79, 76].forEach((m, i) => I().dizi(t + 0.35 + i * 0.16, m, 0.3, 0.45, d));
      nz(d, t + 0.5, 1.6, { type: 'highpass', f0: 2600, v: 0.055, a: 0.1, kind: 'crackle' });
      nz(d, t + 0.5, 1.4, { type: 'lowpass', f0: 500, f1: 150, v: 0.11, a: 0.1, kind: 'brown' });
      whoosh(d, t + 1.6, 0.8, 300, 2000, 0.05, 1.2);
      I().bell(t + 1.95, 96, 1.4, 0.25, d);
    },
    // 沉淵古鯨：長長的鯨歌一路往下沉，巨大的身子沉進深海，大氣泡一顆顆冒上來，遠遠最後一聲
    deepwhale(t, d, o) {
      cry('whale', t, d, o);
      nz(d, t + 0.5, 2.3, { type: 'lowpass', f0: 160, f1: 45, v: 0.28, a: 0.4, kind: 'brown', wet: 0.4 });
      for (let i = 0; i < 9; i++) bubble(d, t + 0.9 + i * 0.17 + rnd(0, 0.06), rnd(60, 110), 0.2 * (1 - i / 12), 0.35);
      tone(d, t + 1.9, 0.9, { type: 'hollow', f0: 520, f1: 300, v: 0.028, a: 0.2, wet: 0.85 });
    },
    // 無相鏡主：四周的聲音往鏡心一收，虛空塌下去悶響一聲，鏡面碎開，嗡聲沉到聽不見
    wuxiang(t, d, o) {
      rev(d, t, 0.75, 1500, 9000, 0.16, 'white');
      thump(d, t + 0.75, 55, 20, 0.9, 0.62);
      cry('glass', t + 0.75, Synth.gn(0.3, d), o);
      tone(d, t + 0.8, 1.9, { type: 'hollow', f0: 220, f1: 28, v: 0.09, a: 0.02, wet: 0.5 });
      for (let i = 0; i < 7; i++) tink(d, t + 1.3 + i * 0.1 + rnd(0, 0.05), rnd(2600, 6000), 0.04 * (1 - i / 10), 0.6);
    },
    // 雷閣舊主：最後一聲吼，一道雷落下，閣上的古鐘裂著響了最後一次，身上的電弧啪啪幾下熄掉
    bellsoul(t, d, o) {
      cry('roar', t, d, o);
      if (Sfx.lib.spell_thunder) Sfx.lib.spell_thunder(t + 0.15, d);
      clang(d, t + 0.5, 196, 2.6, 0.14, 0.6, [1, 2.08, 2.97, 4.2, 5.43]);
      tone(d, t + 0.5, 1.2, { type: 'rasp', f0: 196, v: 0.035, lp: 900, a: 0.01, jit: [0.01, 3] });
      slowing(t + 0.7, 12, 0.08, 0.02, (x, i) => nz(d, x, 0.04, { type: 'highpass', f0: 2400, v: 0.08 * (1 - i / 14), a: 0.0006, kind: 'crackle' }));
    },
    // 砂衛・昨日：崩成沙，聲音倒著收回去，叮一聲
    shazuo(t, d, o) { cry('sand', t, d, o); FX.sand(t + 0.05, d, o); rev(d, t + 0.3, 0.9, 600, 3000, 0.09); I().bell(t + 1.2, 84, 1.4, 0.3, d); },
    // 砂衛・此刻：崩成沙，滴答五聲停住，叮一聲
    shaci(t, d, o) { cry('sand', t, d, o); FX.sand(t + 0.05, d, o); for (let i = 0; i < 5; i++) tick(d, t + 0.2 + i * 0.25, 2100, 0.1); I().bell(t + 1.6, 81, 1.4, 0.3, d); },
    // 砂衛・來日：崩成沙，一陣往前推的風，三聲往上走的鈴
    shalai(t, d, o) { cry('sand', t, d, o); FX.sand(t + 0.05, d, o); whoosh(d, t + 0.3, 0.8, 300, 3000, 0.07, 1.2); [79, 84, 88].forEach((m, i) => I().bell(t + 1.0 + i * 0.15, m, 1.2, 0.26, d)); },
    // 司歲：沙漏碎開，沙子流了好久，滴答聲停住，時間停下來一樣低低嗡著，一聲深沉的鐘
    sisui(t, d, o) {
      if (Sfx.lib.mirror_break) Sfx.lib.mirror_break(t, Synth.gn(0.3, d));
      for (let i = 0; i < 6; i++) tink(d, t + 0.1 + i * 0.07, rnd(2600, 6000), 0.05, 0.5);
      nz(d, t + 0.1, 2.4, { type: 'highpass', f0: 2800, v: 0.12, a: 0.1, kind: 'grain', rate: 0.6 });
      nz(d, t + 0.2, 2.0, { type: 'bandpass', f0: 1200, q: 1, v: 0.05, a: 0.15, kind: 'grain' });
      slowing(t + 0.2, 6, 0.14, 0.06, (x, i) => tick(d, x, 2000, 0.1 * (1 - i * 0.1)));
      tone(d, t + 0.3, 2.2, { type: 'hollow', f0: 110, f1: 55, v: 0.08, a: 0.3, wet: 0.6 });
      I().bell(t + 1.4, 60, 2.0, 0.45, d);
    },
    // 蝕歲龍：垂死的龍吼，時間倒捲回去，身子一塊塊崩成沙石，一串鐘聲往下落
    shisuilong(t, d, o) {
      cry('roar', t, d, o, { p: o.p * 0.88 });
      rev(d, t + 0.4, 1.0, 300, 2500, 0.12);
      for (let i = 0; i < 10; i++) stone(d, t + 0.6 + rnd(0, 0.9), rnd(260, 700), 0.14);
      nz(d, t + 0.6, 1.5, { type: 'highpass', f0: 2800, v: 0.09, a: 0.1, kind: 'grain', rate: 0.6 });
      [88, 84, 81, 76, 72].forEach((m, i) => I().bell(t + 1.3 + i * 0.18, m, 1.2, 0.26, d));
    },
  };

  DEATH94.FX = FX;
  DEATH94.BOSS = B;
  DEATH94.cry = cry;
})();

// ---------- 播放 ----------
const Death94 = {
  last: {}, lastN: 0, recent: [],
  live() { return typeof Voice41 !== 'undefined' && Voice41.live() && typeof Sfx !== 'undefined' && !!Sfx.ready && Sfx.ready(); },
  def(id) { return (typeof ENEMIES !== 'undefined' && ENEMIES[id]) || (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]) || {}; },
  kindOf(id) { return DEATH94.ID[id] || DEATH94.KIND[Voice41.voiceOf(id)] || 'beast'; },
  // 體型：照 SIZE58 的畫面大小，大隻的倒下比較沉
  size(id) {
    if (typeof SIZE58 === 'undefined') return 1;
    let n = SIZE58.byId && SIZE58.byId[id];
    if (!Number.isFinite(n)) { const f = typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(id) : null; n = f && SIZE58[f]; }
    return Number.isFinite(n) ? Math.max(0.7, Math.min(1.35, n / 62)) : 1;
  },
  // 走自己的出口：跟 Sfx.play 同一條音效線（靜音、音量、總音量保護都一樣），但不會因為同一刻太多聲音被跳過
  play(fn, delay, vol, keep) {
    try {
      if (!Death94.live()) return false;
      const now = Sfx.now();
      if (now < Sfx.quietUntil) return false;
      const C = Synth.ctx, g = C.createGain(), dl = Math.max(0, delay || 0);
      g.gain.value = vol;
      g.connect(Sfx.bus);
      fn(C.currentTime + 0.012 + dl, g);
      Sfx.recent.push(now); Voice41.recent.push(now);   // 讓同一刻的其他聲音自己小聲一點
      setTimeout(() => { try { g.disconnect(); } catch (e) { } }, (keep + dl) * 1000 + 500);
      return true;
    } catch (e) { return false; }
  },
  // 某隻妖物倒下
  die(x, delay) {
    const id = typeof x === 'string' ? x : x && x.id;
    if (!id || !Death94.live()) return false;
    const now = Sfx.now(), key = Voice41.uid(x);
    if (Death94.last[key] && now - Death94.last[key] < 1500) return false;   // 同一隻只響一次
    Death94.recent = Death94.recent.filter((v) => now - v < 250);
    if (Death94.recent.length >= 3) return false;                            // 一招打倒一大群：最多疊三隻
    if (++Death94.lastN > 300) { Death94.last = {}; Death94.lastN = 0; }
    Death94.last[key] = now; Death94.recent.push(now);
    const obj = typeof x === 'object' ? x : null, d = Death94.def(id);
    const o = Voice41.opt(id, obj);
    const lf = typeof Explore !== 'undefined' ? Explore.lastFoes : null;
    if (obj && lf && lf !== obj && (lf.adds || []).includes(obj)) { o.add = true; o.p *= 1.04; o.s *= 0.9; }   // 頭目、帶頭妖物身邊的小兵
    const boss = !!(d.boss || (obj && obj.boss));
    const B = boss && DEATH94.BOSS && DEATH94.BOSS[id];
    if (B) return Death94.play((t, g) => B(t, g, o), delay, DEATH94.BV[id] || 1, 4.5);
    const k = Death94.kindOf(id), K = DEATH94.FX && DEATH94.FX[k];
    o.sz = Death94.size(id);
    return Death94.play((t, g) => {
      DEATH94.cry(Voice41.voiceOf(id), t, Synth.gn(o.boss ? 1 : 1 / 1.15, g), o);   // 原本的倒下叫聲（cry 裡乘了頭目的 1.15）
      if (K) K(t + 0.08, Synth.gn(DEATH94.KV[k] || 1, g), o);
    }, delay, o.add ? 0.85 : 1, 3.5);
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Voice41 === 'undefined' || !Voice41.say) return;
  const s0 = Voice41.say;
  Voice41.say = function (x, ev) {
    if (ev !== 'die') return s0.apply(this, arguments);
    try {
      const r = typeof Explore !== 'undefined' ? Explore.run : null;
      const id = typeof x === 'string' ? x : x && x.id, d = Death94.def(id);
      if (!id || (r && r.arena) || d.arena || d.look) return s0.apply(this, arguments);   // 比武的對手是人：照舊
      // Explore.mon(…,'die') 那條路傳的是代號：ko 事件會在招式打中時帶著正確的時機再來一次，這裡不出聲
      if (typeof x === 'string' && typeof Sfx !== 'undefined' && Sfx.emitSeen) return false;
      return Death94.die(x, arguments[2]);
    } catch (e) { return s0.apply(this, arguments); }
  };
})();
