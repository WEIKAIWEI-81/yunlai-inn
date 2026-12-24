// 用途：連續遇怪時戰鬥曲晚播：一般戰鬥的四首打完不丟（包 `BGM.drop`）、開打當下換曲（包 `Explore.startBattle`、`Explore.encounter`）、戰鬥曲淡入改在 audio-01 的 BGM.play（v128）、進祕境先載入這裡的戰鬥曲（包 `Explore.begin`）
// ============================================================
//  v100bgm：連續遇怪時，戰鬥曲很晚才開始放
//  ・原因：戰鬥曲每一場都從頭放，打完淡出以後整個丟掉（BGM.drop 拿掉 src），下一場要重新下載、重新解碼約 4MB 的 mp3；
//    再加上場景每 0.4 秒才檢查一次、淡入要 1.2 秒，連續遇怪時常常要等好幾秒才聽得到
//  ・一般戰鬥的四首（一般戰鬥、BOSS 戰、最終BOSS與隱藏BOSS、異種戰鬥）打完不丟，暫停放著，下一場直接從頭放
//    頭目各自的曲子、結算、七夕這些久久才放一次的照舊丟掉，不佔記憶體
//  ・開打的那一刻就換曲（包 Explore.startBattle、Explore.encounter），不用等下一次檢查
//  ・戰鬥曲淡入改成 0.3 秒（淡出照舊 1.2 秒）。v128：改成先淡出再淡入，長度寫在 audio-01 的 BGM_FADE_QUICK，這裡的換算拿掉
//  ・進祕境時先載入這個祕境的一般戰鬥曲和異種戰鬥曲（只有放 mp3 的時候）
//  （載入順序：放在 bgm、v33music、v58bgm、v86elite、v87entry 之後）
// ============================================================
const BGM100 = {
  KEEP: ['battle', 'battle2', 'battle3', 'elite86'],   // 打完不丟的曲子
  fast(k) { return typeof BGM_FIGHT !== 'undefined' ? BGM_FIGHT.test(String(k)) : BGM100.KEEP.includes(k) || k === 'boss' || k === 'finalboss' || /^b_/.test(String(k)); },
  // 照現在的祕境，這一趟會用到的一般戰鬥曲
  keysFor(r) {
    const out = [];
    try {
      const t = typeof BGM58 !== 'undefined' && r ? BGM58.tier(r) : 1;
      out.push((typeof BGM_TIER_KEY !== 'undefined' && BGM_TIER_KEY[t]) || 'battle');
    } catch (e) { out.push('battle'); }
    if (typeof BGM_TRACKS !== 'undefined' && BGM_TRACKS.elite86) out.push('elite86');
    return out;
  },
  // 先載入（不出聲）：只有放 mp3、沒有靜音、檔案沒缺的時候
  preload(keys) {
    if (typeof BGM === 'undefined' || !BGM.ready || BGM.silent()) return;
    for (const k of keys) {
      if (!BGM_TRACKS[k] || BGM.syn(k) || BGM.missing[k] || BGM.audio[k]) continue;
      try { BGM.el(k); } catch (e) { Dbg.err(e); }
    }
  },
  now() { try { if (typeof BGM !== 'undefined' && BGM.ready) BGM.update(); } catch (e) { Dbg.err(e); } },
};

(function () {
  if (typeof BGM === 'undefined') return;

  // 頂端列重畫之後把控制鈕放回去（v200：原本在 BGM.init 裡直接換掉 UI.renderTop，把它的分層切成兩段）
  const rt0 = Layers.below('UI.renderTop', 'bgm', UI);
  Layers.add('UI.renderTop', 'bgm', function () { const out = rt0.apply(this, arguments); if (BGM.began) BGM.mount(); return out; }, UI);

  // 一般戰鬥曲打完不丟
  const dr0 = Layers.below('BGM.drop', 'v100bgm', BGM);
  Layers.add('BGM.drop', 'v100bgm', function (k) {
    if (BGM100.KEEP.includes(k)) return;
    return dr0.apply(this, arguments);
  }, BGM);

  // 開打的那一刻就換曲
  if (typeof Explore !== 'undefined') {
    for (const fn of ['startBattle', 'encounter']) {
      Layers.wrap(Explore, 'Explore', fn, 'v100bgm/now', (f0) => function () {
        const out = f0.apply(this, arguments);
        BGM100.now();
        return out;
      });
    }
    // 進祕境：先載入這裡的一般戰鬥曲
    const bg0 = Layers.below('Explore.begin', 'v100bgm', Explore);
    if (typeof bg0 === 'function') {
      Layers.add('Explore.begin', 'v100bgm', function () {
        const out = bg0.apply(this, arguments);
        try { if (Explore.run) BGM100.preload(BGM100.keysFor(Explore.run)); } catch (e) { Dbg.err(e); }
        return out;
      }, Explore);
    }
  }
})();
