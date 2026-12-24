// 聲音第 3 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v80sfx、v94death、v118roar、v159hop、v180snd、v180sfx、v180inn、v180amb

;
// ===== [v80sfx.js] 技能效果與被動的音效補齊 =====
// ============================================================
//  v80：技能效果的音效補齊
//  ・護體擋下攻擊：金鐘罩「噹」一聲、鐵鍋護身「鏘」一聲、其他護體是真氣護盾的悶響；
//    鐵肩硬扛替人擋刀是肩膀硬吃的悶響；醍醐灌頂的減傷是一聲清磬；擺出防禦架勢時是兵器架住的聲音
//  ・借力反擊：鐵鍋掄回去敲一下、金鐘罩回一拳、阿牛借力一頂，其他是一記快招
//  ・敵人中毒、被弱化的那一刻，毒每回合發作，藥膳每回合回血，各有聲音
//  ・十面埋伏讓敵人亂了陣腳、搶先出手、雷火震麻手腳、隊友倒下
//  ・開戰時被動技亮起、被動減傷的護盾閃一下
//  ・放蜂改成真的蜂群嗡嗡聲＋叮螫；庖丁解牛補上描筋骨與最後的金光；
//    十面埋伏補上琵琶掃弦、槍影升起、一排槍尖扎進去；報平安的起手改成提燈打更
//  ・比武：對面擂鼓、搧風點火、倒酒、拔刀出鞘
//  ・招式造成的效果（中毒、弱化、亂陣、雷火）用 Explore.emit('sfx80') 送出，
//    跟其他命中音一樣等招式打中才響（v38fx 會把事件壓到打中那一刻）
//  ・掛鉤裡不用 Math.random（v66 重播在戰鬥邏輯裡用種子亂數）；聲音本身的隨機在 Sfx.play 裡面，不影響重播
//  （載入順序：放在 v25sfx、v41voice、v74fx 之後；DOMContentLoaded 之前包好 Sfx.onEmit，才會排在 v38fx 的裡面）
// ============================================================

(function () {
  if (typeof Explore === 'undefined' || typeof Sfx === 'undefined' || !Sfx.lib || !Sfx.nz) return;
  const E = Explore;

  // ============================================================
  //  音效庫
  // ============================================================
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble, notes = Sfx.notes;
  const I = () => Synth.inst, hz = (m) => Synth.hz(m);
  const rnd = (a, b) => a + Math.random() * (b - a);   // 只在 Sfx.play 裡面跑

  // —— 護體、防禦擋下攻擊 ——
  L.d80_bell = (t, d) => { clang(d, t, 262, 1.1, 0.16, 0.5, [1, 2.0, 2.42, 3.9, 5.1]); thump(d, t, 96, 46, 0.22, 0.3); nz(d, t, 0.05, { f0: 1800, q: 1.2, v: 0.14, a: 0.001, kind: 'pink' }); };            // 金鐘被打中：沉沉一聲「噹」，鐘身嗡嗡響
  L.d80_wok = (t, d) => { clang(d, t, 610, 0.48, 0.17, 0.3, [1, 2.31, 3.72, 5.18]); thump(d, t, 180, 80, 0.09, 0.3); nz(d, t, 0.03, { type: 'highpass', f0: 3000, v: 0.16, a: 0.0008, kind: 'white' }); };   // 鍋底挨一下：「鏘」
  L.d80_guard = (t, d) => { tone(d, t, 0.34, { type: 'hollow', f0: 330, f1: 220, v: 0.1, wet: 0.45 }); clang(d, t, 1100, 0.32, 0.12, 0.4, [1, 2.0, 3.01]); thump(d, t, 140, 60, 0.12, 0.38); };          // 真氣護盾挨打
  L.d80_cover = (t, d) => { thump(d, t, 92, 34, 0.34, 0.6); nz(d, t, 0.18, { type: 'lowpass', f0: 700, f1: 160, v: 0.34, a: 0.002, kind: 'brown' }); tone(d, t + 0.03, 0.22, { type: 'glottal', f0: 128, f1: 96, v: 0.13, lp: 650, drive: 'soft' }); };   // 肩膀硬吃：悶響＋一聲「嗯」
  L.d80_zen = (t, d) => { I().bell(t, 84, 1.0, 0.45, d); tone(d, t, 0.6, { type: 'hollow', f0: hz(60), v: 0.05, wet: 0.6, a: 0.12 }); thump(d, t, 150, 70, 0.08, 0.18); };                   // 心定：一聲清磬，力道散掉
  L.d80_block = (t, d) => { modal(d, t, [[420, 9, 1.1], [1060, 11, 0.7]], 0.5, 0.1, 0.004); thump(d, t, 150, 70, 0.12, 0.42); nz(d, t, 0.06, { f0: 1500, q: 1.2, v: 0.14, a: 0.001, kind: 'pink' }); };   // 兵器架住

  // —— 借力反擊 ——
  L.d80_ctr = (t, d) => { whoosh(d, t, 0.1, 700, 3600, 0.22, 1.6); thump(d, t + 0.08, 170, 70, 0.1, 0.36); nz(d, t + 0.08, 0.05, { f0: 1600, q: 1.1, v: 0.2, a: 0.001, kind: 'pink' }); };
  L.d80_ctr_wok = (t, d) => { whoosh(d, t, 0.12, 400, 1800, 0.2, 1.1); clang(d, t + 0.1, 470, 0.5, 0.14, 0.3, [1, 2.3, 3.7, 5.2]); thump(d, t + 0.1, 200, 90, 0.08, 0.24); };      // 掄鍋敲回去：「咚鏘」
  L.d80_ctr_fist = (t, d) => { whoosh(d, t, 0.09, 300, 1100, 0.24, 0.9); thump(d, t + 0.07, 150, 52, 0.16, 0.5); nz(d, t + 0.07, 0.06, { type: 'bandpass', f0: 900, q: 1.2, v: 0.24, a: 0.001, kind: 'pink' }); };   // 回一拳
  L.d80_ctr_cover = (t, d) => { whoosh(d, t, 0.16, 200, 900, 0.24, 0.8); thump(d, t + 0.12, 110, 36, 0.3, 0.3); nz(d, t + 0.12, 0.2, { type: 'lowpass', f0: 600, f1: 150, v: 0.16, a: 0.003, kind: 'brown' }); };   // 借力一頂

  // —— 被動技 ——
  L.d80_ward = (t, d) => { tone(d, t, 0.32, { type: 'hollow', f0: 880, f1: 660, v: 0.05, wet: 0.55 }); [2093, 2637].forEach((f, i) => tone(d, t + i * 0.03, 0.4, { type: 'sine', f0: f, v: 0.035, wet: 0.6 })); };   // 護盾一閃
  L.d80_aura_ward = (t, d) => { tone(d, t, 0.7, { type: 'hollow', f0: 196, f1: 294, v: 0.08, wet: 0.55, a: 0.2 }); notes(d, t + 0.08, 'bell', [72, 79], 0.1, 0.4); };
  L.d80_aura_crit = (t, d) => { [96, 100, 103].forEach((m, i) => tone(d, t + i * 0.05, 0.5, { type: 'sine', f0: hz(m), v: 0.07, wet: 0.6 })); nz(d, t, 0.4, { type: 'highpass', f0: 4200, v: 0.04, a: 0.1, kind: 'grain' }); };
  L.d80_aura_duel = (t, d) => { I().taiko(t, 0.34, d); I().taiko(t + 0.12, 0.22, d); };

  // —— 狀態、每回合的效果 ——
  L.s80_poison = (t, d) => { nz(d, t, 0.32, { type: 'bandpass', f0: 3400, f1: 2200, q: 1.2, v: 0.22, a: 0.02, kind: 'pink' }); for (let i = 0; i < 5; i++) bubble(d, t + 0.05 + i * 0.055, rnd(260, 520), 0.16); };   // 毒滲進去：嘶一聲、冒泡
  L.s80_weak = (t, d) => { tone(d, t, 0.5, { type: 'hollow', f0: 520, f1: 170, v: 0.17, wet: 0.35 }); nz(d, t, 0.45, { f0: 1300, f1: 300, q: 1.6, v: 0.24, a: 0.03, kind: 'pink' }); };          // 力氣洩掉
  L.s80_psn_tick = (t, d) => { for (let i = 0; i < 4; i++) bubble(d, t + i * 0.06, rnd(220, 420), 0.11, 0.2); nz(d, t + 0.04, 0.3, { type: 'highpass', f0: 3000, v: 0.08, a: 0.03, kind: 'crackle' }); };   // 毒發：咕嘟冒泡＋滋滋
  L.s80_regen = (t, d) => { notes(d, t, 'zheng', [72, 76], 0.09, 0.15); for (let i = 0; i < 3; i++) bubble(d, t + 0.05 + i * 0.08, rnd(420, 720), 0.05, 0.25); };                  // 藥力發散
  L.s80_down = (t, d) => { whoosh(d, t, 0.22, 900, 260, 0.12, 1); thump(d, t + 0.16, 96, 34, 0.36, 0.22); nz(d, t + 0.16, 0.25, { type: 'lowpass', f0: 600, f1: 120, v: 0.13, a: 0.004, kind: 'brown' }); tone(d, t + 0.3, 0.5, { type: 'hollow', f0: 330, f1: 196, v: 0.06, wet: 0.4 }); };   // 隊友倒地
  L.s80_first = (t, d) => { whoosh(d, t, 0.12, 900, 4200, 0.3, 2); whoosh(d, t + 0.09, 0.12, 1100, 4800, 0.27, 2); I().bangzi(t + 0.2, 0.9, d); };   // 搶先一步：兩道疾風＋一聲梆子
  L.s80_rout = (t, d) => { notes(d, t, 'pipa', [74, 70, 67, 62], 0.05, 0.2); I().taiko(t + 0.2, 0.2, d); if (I().nao) I().nao(t + 0.2, 0.15, d); };   // 亂了陣腳

  // —— 招式特效補聲 ——
  L.x80_bees = (t, d) => {   // 一群蜜蜂：幾隻各自嗡嗡，翅膀抖動、忽高忽低
    for (let i = 0; i < 5; i++) {
      const f = 190 + i * 23 + rnd(-8, 8), st = t + i * 0.06, du = 1.05 - i * 0.05;
      tone(d, st, du, { type: 'sawtooth', f0: f, f1: f * rnd(0.94, 1.08), v: 0.05, a: 0.14, lp: 1400 + i * 120, fm: [0.13 + i * 0.02, 0.05, 0.6], jit: [0.03, 3.5], wet: 0.2 });
    }
    nz(d, t, 1.0, { f0: 600, f1: 900, q: 3, v: 0.04, a: 0.2, kind: 'pink', jit: [120, 3] });
  };
  L.x80_sting = (t, d) => { for (let i = 0; i < 6; i++) { const x = t + i * 0.04 + rnd(0, 0.02); nz(d, x, 0.018, { type: 'highpass', f0: 4200, v: 0.22, a: 0.0006, kind: 'white' }); tone(d, x, 0.05, { type: 'sine', f0: rnd(2600, 3400), f1: 1800, v: 0.03 }); } };   // 一陣亂叮
  L.x80_trace = (t, d) => { tone(d, t, 0.5, { type: 'sine', f0: 1760, f1: 2640, v: 0.035, wet: 0.5, a: 0.1 }); nz(d, t, 0.45, { type: 'highpass', f0: 5000, v: 0.04, a: 0.12, kind: 'grain' }); };   // 金線描出筋骨
  L.x80_goldcut = (t, d) => { clang(d, t, 1568, 0.7, 0.09, 0.55, [1, 2.0, 3.01]); thump(d, t, 120, 44, 0.24, 0.42); nz(d, t, 0.12, { type: 'lowpass', f0: 1200, f1: 300, v: 0.22, a: 0.002, kind: 'pink' }); };   // 筋骨分開＋金光一響
  L.x80_pipa = (t, d) => { const i = I(); [55, 62, 67, 71].forEach((m, k) => i.pipa(t + k * 0.025, m, 0.5, 0.26, d)); for (let k = 0; k < 6; k++) i.pipa(t + 0.2 + k * 0.045, 74, 0.12, 0.17, d); };   // 琵琶掃弦＋輪指
  L.x80_spearrise = (t, d) => { for (let i = 0; i < 4; i++) whoosh(d, t + i * 0.05, 0.12, 500, 2400, 0.1, 1.6); clang(d, t + 0.2, 2200, 0.22, 0.04, 0.4, [1, 1.5, 2.76]); };   // 槍影一根根立起
  L.x80_spears = (t, d) => { for (let i = 0; i < 5; i++) whoosh(d, t + i * 0.022, 0.07, 1200, 5200, 0.12, 2.4); thump(d, t + 0.08, 120, 40, 0.3, 0.3); nz(d, t + 0.08, 0.16, { type: 'lowpass', f0: 1400, f1: 260, v: 0.17, a: 0.002, kind: 'pink' }); clang(d, t + 0.08, 1800, 0.3, 0.05, 0.32, [1, 2.4]); };   // 一排槍尖一起扎進去
  L.wu80_watch = (t, d) => { I().bangzi(t, 1.6, d); tone(d, t + 0.05, 0.5, { type: 'hollow', f0: 196, f1: 262, v: 0.09, wet: 0.5, a: 0.15 }); };   // 打更人舉起梆子、提燈

  // —— 比武：對面的人 ——
  L.a80_drum = (t, d) => { const i = I(); i.taiko(t, 0.3, d); i.taiko(t + 0.15, 0.22, d); i.taiko(t + 0.3, 0.34, d); };   // 擂鼓
  L.a80_fan = (t, d) => { whoosh(d, t, 0.18, 600, 2000, 0.3, 1.1); whoosh(d, t + 0.17, 0.18, 500, 1800, 0.27, 1.1); nz(d, t + 0.18, 0.5, { f0: 400, f1: 1400, q: 0.8, v: 0.26, a: 0.14, kind: 'brown', jit: [120, 0.5] }); nz(d, t + 0.22, 0.4, { type: 'highpass', f0: 2600, v: 0.12, a: 0.05, kind: 'crackle' }); };   // 搧兩下，火苗竄起來
  L.a80_wine = (t, d) => { if (L.x_pour) L.x_pour(t, d); tone(d, t + 0.45, 0.18, { type: 'glottal', f0: 150, f1: 110, v: 0.08, lp: 600 }); notes(d, t + 0.55, 'bell', [79, 84], 0.08, 0.35); };   // 倒酒、咕嘟一口

  Object.assign(Sfx.GAP, {
    d80_bell: 110, d80_wok: 110, d80_guard: 110, d80_cover: 110, d80_zen: 160, d80_block: 110,
    d80_ward: 300, s80_psn_tick: 160, s80_regen: 300, s80_poison: 150, s80_weak: 150, s80_down: 200,
  });

  // ============================================================
  //  掛上去
  // ============================================================
  const live = () => !!(!E.headless && E.run && !E.run.fast && Sfx.on);
  const now = (n, dl) => { try { if (live()) Sfx.play(n, dl || 0); } catch (e) { Dbg.err(e); } };
  // 招式造成的效果：走 emit，讓 v38fx 壓到打中那一刻再響
  const say = (n, dl) => { try { if (live() && E.emit) E.emit('sfx80', { n, delay: dl || 0 }); } catch (e) { Dbg.err(e); } };
  const once = (e, k, fn) => { if (e && e.fired && !e.fired[k]) { e.fired[k] = true; fn(); } };
  const at = (e, p, t, n, dl) => { if (p >= t) once(e, '♪80' + n + '@' + t, () => now(n, dl)); };

  const guardSnd = (nm) => /金鐘/.test(nm || '') ? 'd80_bell' : /鍋/.test(nm || '') ? 'd80_wok' : 'd80_guard';
  const ctrSnd = (nm) => /金鐘/.test(nm || '') ? 'd80_ctr_fist' : /鍋/.test(nm || '') ? 'd80_ctr_wok' : 'd80_ctr';
  // 這一下被什麼擋住：替人擋＞護體＞定心＞防禦架勢
  const defKind = () => {
    const r = E.run, b = r && r.battle;
    if (!b) return null;
    const sweep = typeof MSK42 !== 'undefined' && !!MSK42.buf;
    if (!sweep && typeof SK68 !== 'undefined' && r.hp && SK68.coverOn(r, b)) return 'd80_cover';
    if (b.guard) return guardSnd(b.guardName);
    if (typeof SK68 !== 'undefined' && SK68.zenOn && SK68.zenOn(b)) return 'd80_zen';
    if (b.defend && Object.keys(b.defend).length) return 'd80_block';
    return null;
  };

  // 我方挨打：擋下的聲音
  const im0 = Layers.below('Explore.impact', 'v80sfx', E);
  if (im0) Layers.add('Explore.impact', 'v80sfx', function (o) {
    const out = im0.apply(this, arguments);
    try { if (o && o.foe && !o.counter && live()) { const k = defKind(); if (k) now(k, 0.09); } } catch (e) { Dbg.err(e); }
    return out;
  }, E);

  // 借力反擊
  const he0 = Layers.below('Explore.hitEnemy', 'v80sfx', E);
  if (he0) Layers.add('Explore.hitEnemy', 'v80sfx', function (raw, crit, id, o) {
    let k = null;
    try {
      const r = E.run, b = r && r.battle;
      if (o && o.counter && b && live()) {
        if (b.cover && b.cover.by === id) k = 'd80_ctr_cover';
        else if (b.guard === id) k = ctrSnd(b.guardName);
      }
    } catch (e) { Dbg.err(e); }
    const out = he0.apply(this, arguments);
    if (k && out >= 0) now(k, k === 'd80_ctr_cover' ? 0.32 : 0.2);   // 阿牛那一頂排在護體反擊後面
    return out;
  }, E);

  // 中毒、弱化落在敵人身上的那一刻
  if (typeof Res65 !== 'undefined' && Res65.afterSkill) {
    const as0 = Layers.below('Res65.afterSkill', 'v80sfx', Res65);
    Layers.add('Res65.afterSkill', 'v80sfx', function (s, list) {
      const L0 = Array.isArray(list) ? list.map(x => x ? [x.psn65, !!x.wk65] : null) : [];
      const out = as0.apply(this, arguments);
      try {
        if (live() && Array.isArray(list)) {
          let p = false, w = false;
          list.forEach((x, i) => { const b0 = L0[i]; if (!x || !b0) return; if (x.psn65 && x.psn65 !== b0[0]) p = true; if (x.wk65 && !b0[1]) w = true; });
          if (p) say('s80_poison', 0.04);
          if (w) say('s80_weak', p ? 0.2 : 0.04);
        }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Res65);
  }

  // 只有戰鬥記錄看得出來的效果
  const LOG80 = [
    [/的藥力慢慢發散/, 's80_regen', 0.05],
    [/早一步察覺動靜/, 's80_first', 0.05],
    [/亂了陣腳/, 's80_rout', 0.1],
    [/雷火震得.+手腳發麻/, 's80_weak', 0.15],
    [/在旁邊搧風點火/, 'a80_fan', 0.05],
  ];
  const lg0 = Layers.below('Explore.log', 'v80sfx', E);
  if (lg0) Layers.add('Explore.log', 'v80sfx', function (text) {
    const out = lg0.apply(this, arguments);
    try { if (typeof text === 'string' && live()) for (const [re, n, dl] of LOG80) if (re.test(text)) { say(n, dl); break; } } catch (e) { Dbg.err(e); }
    return out;
  }, E);

  // 事件 → 聲音（包在 v41voice 外面、v38fx 裡面）
  const oe = Layers.below('Sfx.onEmit', 'v80sfx', Sfx);
  // Explore.emit 被好幾個模組各包一層，同一個事件會進來好幾次：同一份 data 只處理一次
  Layers.add('Sfx.onEmit', 'v80sfx', function (ev, data) {
    data = data || {};
    const r = E.run;
    const own = ev === 'sfx80' || ev === 'down' || (r && r.arena && data.foe && (ev === 'buff' || ev === 'heal'));
    if (data._v80) { if (own) return; return oe.apply(this, arguments); }
    try {
      data._v80 = true;
      const dl = +data.delay || 0;
      if (ev === 'sfx80') { if (live() && data.n) Sfx.play(data.n, dl); return; }
      if (ev === 'down') { if (live()) Sfx.play('s80_down', dl + 0.14); return; }
      if (own) { if (live()) Sfx.play(ev === 'buff' ? 'a80_drum' : 'a80_wine', dl); return; }   // 比武：對面擂起戰鼓／替人倒酒
      if (ev === 'enemyAtk' && r && r.arena && data.add && data.heavy && live()) Sfx.play('wu_blade', 0);   // 比武：對面拔刀出鞘
    } catch (e) { Dbg.err(e); }
    return oe.apply(this, arguments);
  }, Sfx);

  // ============================================================
  //  特效裡補聲音（只在畫面上跑，不碰戰鬥）
  // ============================================================
  const wrapFx = (k, fn) => {
    const f0 = typeof VFX !== 'undefined' && VFX[k];
    if (!f0 || f0._v80) return;
    const w = function (g, e, p) { try { fn(e, p, true); } catch (err) { Dbg.err(err); } const out = f0.apply(this, arguments); try { fn(e, p, false); } catch (err) { Dbg.err(err); } return out; };
    w._v80 = true; VFX[k] = w;
  };
  const mute = (e, key) => { if (e && e.fired) e.fired[key] = true; };   // 把原本那一聲先標成響過

  const fxHooks = () => {
    const IMP = E.fxImp || {};
    // 放蜂：蜂箱打開 → 蜂群嗡嗡飛過去 → 圍著亂叮（原本的劍氣嗡鳴拿掉）
    wrapFx('fangfeng74', (e, p, pre) => {
      if (pre) { mute(e, '♪x_hum@0.14'); return; }
      at(e, p, 0.1, 'x80_bees');
      at(e, p, (IMP.fangfeng74 || 0.55) - 0.03, 'x80_sting');
    });
    // 庖丁解牛：先描出筋骨，三刀之後金光一閃
    wrapFx('paoding74', (e, p, pre) => {
      if (pre) return;
      at(e, p, 0.04, 'x80_trace');
      at(e, p, IMP.paoding74 || 0.62, 'x80_goldcut');
    });
    // 十面埋伏：琵琶掃弦 → 槍影升起 → 一排槍尖扎進去（原本的箭射木靶聲拿掉）
    wrapFx('shimian74', (e, p, pre) => {
      const imp = IMP.shimian74 || 0.6;
      if (pre) { mute(e, '♪x_thunkmany@' + (imp - 0.04)); return; }
      at(e, p, 0.1, 'x80_pipa');
      at(e, p, 0.2, 'x80_spearrise');
      at(e, p, imp - 0.04, 'x80_spears');
    });
    // 敵人毒發：冒綠泡的同時咕嘟作響
    wrapFx('psn74', (e, p, pre) => { if (!pre) at(e, p, 0.05, 's80_psn_tick'); });
    // 被動減傷的藍色護盾
    wrapFx('ward', (e, p, pre) => { if (!pre) at(e, p, 0.02, 'd80_ward'); });
    // 開戰時被動技亮起：減傷是藍光、會心是金光、比武是紅光
    wrapFx('aura', (e, p, pre) => {
      if (pre) return;
      const c = String(e.col || '');
      at(e, p, 0.02, c === '#ff7040' ? 'd80_aura_duel' : c === '#70b8ff' ? 'd80_aura_ward' : 'd80_aura_crit');
    });
  };
  fxHooks();

  // 起手音對照（v52bell 在 load 時會再寫一次，所以 load 之後再蓋一次）
  const bindWind = () => {
    fxHooks();
    if (typeof SFX_VFX !== 'undefined') SFX_VFX.baoping = 'wu80_watch';
  };
  bindWind();
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(bindWind);

  if (typeof window !== 'undefined') window.SFX80 = { defKind, LOG80 };
})();

;
// ===== [v94death.js] 每隻妖物倒下的聲音：一般妖物在原本的倒下叫聲（v41voice）後面接一段照身體材質的倒地或散掉的聲音（野獸倒地、石… =====
// 用途：每隻妖物倒下的聲音：一般妖物在原本的倒下叫聲（v41voice）後面接一段照身體材質的倒地或散掉的聲音（野獸倒地、石像崩成碎石、機關齒輪越轉越慢、鬼魂散掉、火靈熄滅、骷髏頭滾開……；種類照叫聲分在 `DEATH94.KIND`，個別指定在 `DEATH94.ID`，聲音在 `DEATH94.FX`，體型照 `SIZE58`）；27 隻頭目各有一段自己的死亡音效（`DEATH94.BOSS`，例如殭屍王的王冠掉地彈幾下、無名劍魄斷劍的鳴聲久久不散）；音量表 `DEATH94.KV`／`BV` 用 docs/死亡音效-工具/measure.js 離線量過。只跟著 ko 事件響（打王時是最後一擊劈開那一下），Explore.mon(…,'die') 那條路不再出聲；走自己的出口不會被擠掉；比武照舊。包 `Voice41.say`（只攔 'die'）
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
    lavalizard: 'firelizard', veindrake: 'snuff', hazenewt: 'firelizard',   // v119：地心火蓮倒下是火熄掉的聲音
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
    // 玄霜木后：一聲淒厲的尖嘯，身上的冰裂開碎了一地，寒風慢慢停下來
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
      setTimeout(() => { try { g.disconnect(); } catch (e) { Dbg.err(e); } }, (keep + dl) * 1000 + 500);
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
  const s0 = Layers.below('Voice41.say', 'v94death', Voice41);
  Layers.add('Voice41.say', 'v94death', function (x, ev) {
    if (ev !== 'die') return s0.apply(this, arguments);
    try {
      const r = typeof Explore !== 'undefined' ? Explore.run : null;
      const id = typeof x === 'string' ? x : x && x.id, d = Death94.def(id);
      if (!id || (r && r.arena) || d.arena || d.look) return s0.apply(this, arguments);   // 比武的對手是人：照舊
      // Explore.mon(…,'die') 那條路傳的是代號：ko 事件會在招式打中時帶著正確的時機再來一次，這裡不出聲
      if (typeof x === 'string' && typeof Sfx !== 'undefined' && Sfx.emitSeen) return false;
      return Death94.die(x, arguments[2]);
    } catch (e) { return s0.apply(this, arguments); }
  }, Voice41);
})();

// ===== [v118roar] 頭目變身時的憤怒吼叫 =====
// 用途：頭目進入第二、第三階段的演出裡，爆氣那一下發出憤怒吼叫（Roar118.play，由 battle-11 的 PH113.roar 呼叫）。用 WebAudio 合成，不用 mp3
// ============================================================
//  v118：頭目變身的吼叫（2026-12-16 使用者追加）
//  ・先從喉嚨深處壓出一段低吼，接著用頭目自己的叫聲（v41voice 的 cry）放大、壓低、拉長吼出來，
//    底下墊一層胸腔共鳴的低頻、一陣往外衝的氣浪，最後地面跟著震一下
//  ・叫聲種類照 Voice41.voiceOf（龍吼、狼嚎、將軍的喊聲、機關的轟鳴……各自不同），第三階段再低一點、再大聲一點
//  ・走 Voice41.play 那條音效線：靜音、音效音量、總音量保護都一樣；無頭模擬不出聲，也不碰戰鬥結果
// ============================================================
const Roar118 = {
  VOL: 1.25,     // 整段音量
  play(b, delay) {
    if (!b || typeof Voice41 === 'undefined' || !Voice41.live() || !Voice41.lib) return false;
    const id = b.id, k = Voice41.voiceOf(id), V = Voice41.lib.VOX[k];
    const n = (b.ph113 && b.ph113.n) || 2, deep = n >= 3 ? 0.9 : 1;
    const o = Voice41.opt(id, b);
    o.p *= 0.84 * deep; o.s = 1.9 * (n >= 3 ? 1.15 : 1); o.one = false; o.charge = true;
    const row = VOICE41.vol[k], vol = (row && row[0]) || 1;
    const heard = Voice41.play('roar118:' + Voice41.uid(b) + ':' + n, delay || 0, 1500, (t, d) => {
      const nz = (...a) => Sfx.nz(...a), thump = (...a) => Sfx.thump(...a), tone = (...a) => Sfx.tone(...a);
      // 低吼：喉嚨裡壓著的低頻和粗糙的氣聲，慢慢變大
      tone(d, t, 0.5, { f0: 46 * deep, f1: 58 * deep, v: 0.22, a: 0.35, drive: 'soft' });
      nz(d, t, 0.5, { type: 'bandpass', f0: 220 * deep, f1: 420 * deep, q: 1.1, v: 0.18, a: 0.4, kind: 'brown', drive: 'soft' });
      // 吼出來：頭目自己的叫聲放大、拉長
      const t1 = t + 0.36;
      if (V && V.cry) { try { V.cry(t1, Synth.gn(Math.min(2.6, vol * 1.15), d), o); } catch (e) { Dbg.err(e); } }
      // 胸腔共鳴和往外衝的氣浪
      tone(d, t1, 1.3, { f0: 62 * deep, f1: 38 * deep, v: 0.3, a: 0.05, drive: 'soft' });
      nz(d, t1, 1.2, { type: 'bandpass', f0: 700 * deep, f1: 260 * deep, q: 0.8, v: 0.24, a: 0.06, kind: 'brown', wet: 0.4, drive: 'soft' });
      nz(d, t1 + 0.05, 0.9, { type: 'lowpass', f0: 2400, f1: 300, v: 0.14, a: 0.03, kind: 'pink', wet: 0.3 });
      // 地面跟著震一下
      thump(d, t1 + 0.04, 70 * deep, 30, 0.7, 0.5);
    }, Roar118.VOL);
    if (heard) setTimeout(() => Snd180.lower(0.45, 1600), (delay || 0) * 1000);   // v180：吼的時候音樂讓開（音效音量是 0、沒有吼聲的時候不用）
    return heard;
  },
};

// ===== [v159hop] 劇情演出裡從屋頂跳下來、跳上屋頂的聲音：輕輕一躍的衣袂風聲、落地很輕的一聲 =====
// 用途：作者 2026-12-20「胡九娘從屋頂跳下來時，希望可以有跳躍的輕盈感，然後配上音效」。art-07 的 Stage140 在屋頂和地面之間移動時播
//  ・hop_light：起跳，往上掠的短風聲加一點衣袖翻動
//  ・land_soft：落地，很輕的一聲腳尖點地，加一點塵土沙沙聲
(function () {
  const L = Sfx.lib;
  L.hop_light = (t, d) => {
    Sfx.whoosh(d, t, 0.22, 700, 3600, 0.16, 1.6);
    Sfx.nz(d, t + 0.05, 0.16, { type: 'bandpass', f0: 2400, f1: 4200, q: 2.2, v: 0.05, a: 0.03, kind: 'pink' });
    Sfx.tone(d, t + 0.02, 0.18, { type: 'sine', f0: 880, f1: 1320, v: 0.025 });
  };
  L.land_soft = (t, d) => {
    Sfx.thump(d, t, 240, 120, 0.08, 0.12);
    Sfx.nz(d, t + 0.01, 0.2, { type: 'highpass', f0: 3200, f1: 2200, v: 0.035, a: 0.02, kind: 'grain' });
  };
})();

// ===== [v180snd] 音效總管：同時響幾個、跳過劇情時安靜、大場面時音樂讓一點 =====
// 用途：作者 2026-12-22「檢視目前遊戲中所有音效程式，是否還有可以加強、調整的地方」。Sfx.play、Voice41.play、Synth.sfx（audio-01、audio-02）都來問這裡
//  ・quiet()：按「跳過劇情」的時候一律不出聲，免得一瞬間把整段的聲音放完
//  ・slot()：照聲音真正會響的時間數（招式會先排好後面幾下打擊的聲音，照叫的時間數會誤擋）。0.14 秒內最多 8 個、0.9 秒內最多 26 個；
//    頭目登場、勝負、升級這些重要的一定會響
//  ・out()：每個音效的出口，乾聲進 Sfx.bus，回音走自己的線，兩條一樣大小聲
//  ・duck()：頭目登場、頭目倒下、變身吼叫的時候背景音樂壓低一點再回來（音樂正在換曲就不動它）
const Snd180 = {
  MUST: { boss_in: 1, boss_ko: 1, win: 1, lose: 1, levelup: 1, fanfare: 1, dish_learn: 1, reveal: 1 },
  DUCK: { boss_in: [0.5, 1300], boss_ko: [0.35, 1500] },
  quiet() { return typeof Skip143 !== 'undefined' && !!Skip143.on; },
  // 回傳這個時間附近已經有幾個聲音（給外面算要小聲多少）；太多了回傳 -1
  slot(now, delay, name) {
    const at = now + Math.max(0, delay || 0) * 1000, must = !!Snd180.MUST[name];
    const L = Sfx.recent = Sfx.recent.filter((x) => x > now - 900);
    let n = 0, m = 0;
    for (const x of L) { const d = Math.abs(x - at); if (d < 140) n++; if (d < 900) m++; }
    if (!must && (n >= 8 || m >= 26)) return -1;
    L.push(at);
    return n;
  },
  out(v) {
    const C = Synth.ctx, g = C.createGain(), w = C.createGain();
    g.gain.value = v; w.gain.value = Math.min(1, v);
    g.connect(Sfx.bus); w.connect(Synth.verb); g._wet = w;
    return g;
  },
  off(g) { try { g.disconnect(); if (g._wet) g._wet.disconnect(); } catch (e) { Dbg.err(e, 'v180snd'); } },
  duck(name, delay) {
    const D = Snd180.DUCK[name]; if (!D) return;
    if (delay > 0.05) setTimeout(() => Snd180.lower(D[0], D[1]), delay * 1000); else Snd180.lower(D[0], D[1]);
  },
  // 音樂降到 k 倍，ms 毫秒後慢慢回來
  lower(k, ms) {
    try {
      if (typeof BGM === 'undefined' || BGM.silent() || BGM.hidden || !BGM.cur) return;
      const key = BGM.cur;
      if (BGM.syn(key)) {
        if (!Synth.ctx || !Synth.music) return;
        const t = Synth.ctx.currentTime, L = Synth.level() * 0.8, p = Synth.music.gain;
        p.cancelScheduledValues(t); p.setTargetAtTime(L * k, t, 0.05); p.setTargetAtTime(L, t + ms / 1000, 0.35);
        return;
      }
      const a = BGM.audio[key];
      if (!a || a.paused || BGM.fades.some((f) => f.a === a)) return;
      BGM.fadeTo(a, BGM.level() * k, null, 140);
      setTimeout(() => { if (BGM.cur === key && BGM.audio[key] === a && !a.paused && !BGM.silent() && !BGM.fades.some((f) => f.a === a)) BGM.fadeTo(a, BGM.level(), null, 1000); }, ms);
    } catch (e) { Dbg.err(e, 'v180snd'); }
  },
};

// ===== [v180sfx] 補上原本沒有聲音的招式、通知和劇情動作 =====
// 用途：作者 2026-12-22「遊戲中的所有相關動畫、表現、特效、動作等，如果有需添加音效的地方，請調整」。沿用原本音效庫的小零件和音色
//  ・原本招式叫了名字、音效庫裡卻沒有的：spell_ice 冰霜、spell_light 光、x_bell 醍醐灌頂的鐘、x_metal 招牌菜出鍋
//  ・dish_learn 學會新菜和新藥方、deny 按了不能做的事
//  ・劇情演出（art-07 的 Stage140）：fly_up 御劍、kneel_down 跪下、appear 現身、vanish 淡去、flash_soft 白光、wok_toss 甩鍋、prop_* 拿出東西
//  ・客棧裡的動作：act_harvest 收成、act_plant 播種、act_sleep 吹燈睡覺
(function () {
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble, notes = Sfx.notes;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // —— 招式 ——
  L.spell_ice = (t, d) => {   // 寒氣湧出來，冰一片一片結上去，最後凍住「喀」一聲
    nz(d, t, 0.6, { type: 'bandpass', f0: 900, f1: 3400, q: 0.8, v: 0.24, a: 0.2, kind: 'pink', wet: 0.2 });
    nz(d, t + 0.06, 0.5, { type: 'highpass', f0: 4200, v: 0.16, a: 0.06, kind: 'crackle' });
    for (let i = 0; i < 7; i++) { const f = 2400 + i * 330 + rnd(-90, 90); modal(d, t + 0.1 + i * 0.045, [[f, 34, 1], [f * 1.52, 30, 0.6]], 0.2, 0.45, 0.003); }
    thump(d, t + 0.42, 190, 62, 0.2, 0.36);
    modal(d, t + 0.42, [[1500, 14, 1.2], [3300, 18, 0.9], [5600, 16, 0.5]], 0.34, 0.35, 0.004);
  };
  L.spell_light = (t, d) => {   // 光聚起來再亮開：往上滑的空靈音，中間一聲清亮的磬
    [[660, 990], [990, 1485], [1320, 1980]].forEach(([a, b], i) => tone(d, t + i * 0.05, 0.62, { type: 'hollow', f0: a, f1: b, v: 0.085 - i * 0.018, wet: 0.55, a: 0.2 }));
    nz(d, t, 0.5, { type: 'bandpass', f0: 1800, f1: 6800, q: 1.2, v: 0.13, a: 0.32, kind: 'pink' });
    clang(d, t + 0.32, 1568, 0.75, 0.085, 0.55, [1, 2.0, 3.01]);
    nz(d, t + 0.32, 0.4, { type: 'highpass', f0: 5600, v: 0.06, a: 0.01, kind: 'grain' });
  };
  L.x_bell = (t, d) => {   // 大鐘一響，後面拖著低低的餘音
    clang(d, t, 294, 2.0, 0.2, 0.6, [1, 2.0, 2.76, 4.07, 5.4]);
    thump(d, t, 150, 72, 0.22, 0.3);
    tone(d, t + 0.02, 1.7, { type: 'hollow', f0: 147, v: 0.09, a: 0.05, wet: 0.5 });
  };
  L.x_metal = (t, d) => { clang(d, t, 620, 0.34, 0.12, 0.25, [1, 2.28, 3.65, 5.1]); nz(d, t + 0.02, 0.4, { type: 'highpass', f0: 3600, v: 0.12, a: 0.02, kind: 'grain' }); };

  // —— 通知、按鈕 ——
  L.dish_learn = (t, d) => {   // 掀鍋蓋，熱氣冒出來，接一小段箏
    clang(d, t, 880, 0.32, 0.09, 0.25, [1, 2.1, 3.7]);
    nz(d, t + 0.05, 0.7, { type: 'highpass', f0: 2600, f1: 5200, v: 0.1, a: 0.12, kind: 'white' });
    notes(d, t + 0.16, 'zheng', [67, 72, 76, 79, 84], 0.075, 0.9);
    Synth.inst.bell(t + 0.56, 88, 1.1, 0.8, d);
  };
  L.deny = (t, d) => { modal(d, t, [[420, 14, 1.1], [980, 12, 0.5]], 0.2, 0.08, 0.004); modal(d, t + 0.1, [[350, 14, 1.1], [820, 12, 0.5]], 0.2, 0.08, 0.004); };

  // —— 劇情演出的動作 ——
  L.fly_up = (t, d) => { tone(d, t, 0.9, { type: 'hollow', f0: 420, f1: 1180, v: 0.06, a: 0.2, wet: 0.5 }); whoosh(d, t + 0.06, 0.75, 520, 3600, 0.24, 1.2); clang(d, t + 0.04, 2350, 0.5, 0.04, 0.5, [1, 1.5, 2.76]); };
  L.kneel_down = (t, d) => { nz(d, t, 0.2, { type: 'bandpass', f0: 1500, f1: 700, q: 0.9, v: 0.1, a: 0.06, kind: 'pink' }); thump(d, t + 0.16, 150, 70, 0.12, 0.3); };
  L.appear = (t, d) => { tone(d, t, 1.0, { type: 'hollow', f0: 392, f1: 587, v: 0.07, a: 0.35, wet: 0.6 }); tone(d, t + 0.12, 0.95, { type: 'hollow', f0: 784, f1: 880, v: 0.035, a: 0.35, wet: 0.6 }); nz(d, t, 0.9, { type: 'bandpass', f0: 700, f1: 2600, q: 1.2, v: 0.07, a: 0.4, kind: 'pink', wet: 0.3 }); };
  L.vanish = (t, d) => { tone(d, t, 1.0, { type: 'hollow', f0: 587, f1: 330, v: 0.06, a: 0.08, wet: 0.6 }); nz(d, t, 1.0, { type: 'bandpass', f0: 2600, f1: 600, q: 1.2, v: 0.07, a: 0.12, kind: 'pink', wet: 0.3 }); };
  L.flash_soft = (t, d) => { nz(d, t, 0.6, { type: 'bandpass', f0: 1200, f1: 5200, q: 0.9, v: 0.12, a: 0.05, sw: 0.2, kind: 'pink', wet: 0.3 }); [880, 1320, 1760].forEach((f, i) => tone(d, t + i * 0.02, 0.8 - i * 0.12, { type: 'hollow', f0: f, v: 0.06 - i * 0.012, a: 0.02, wet: 0.6 })); };
  L.wok_toss = (t, d) => { clang(d, t, 520, 0.16, 0.055, 0.12, [1, 2.28, 3.65]); nz(d, t + 0.03, 0.34, { type: 'highpass', f0: 3000, v: 0.11, a: 0.05, kind: 'grain' }); nz(d, t + 0.03, 0.3, { type: 'bandpass', f0: 3800, q: 0.6, v: 0.09, a: 0.04, kind: 'white' }); };
  L.prop_paper = (t, d) => { nz(d, t, 0.13, { type: 'bandpass', f0: 3000, f1: 4600, q: 1.1, v: 0.16, a: 0.03, kind: 'grain' }); nz(d, t + 0.12, 0.1, { type: 'bandpass', f0: 4200, f1: 2600, q: 1.1, v: 0.12, a: 0.02, kind: 'grain' }); };
  L.prop_cup = (t, d) => { modal(d, t, [[1850, 30, 1], [3300, 28, 0.6], [5100, 20, 0.3]], 0.24, 0.2, 0.003); thump(d, t, 260, 150, 0.04, 0.1); };
  L.prop_jar = (t, d) => { modal(d, t, [[430, 16, 1.2], [960, 16, 0.6]], 0.26, 0.15, 0.005); for (let i = 0; i < 2; i++) bubble(d, t + 0.1 + i * 0.09, rnd(300, 420), 0.09, 0.12); };
  L.prop_coin = (t, d) => { [0, 0.06, 0.11].forEach((k, i) => clang(d, t + k, 2500 + i * 340, 0.2, 0.045, 0.25, [1, 1.51, 2.4])); };
  L.prop_blade = (t, d) => { nz(d, t, 0.2, { type: 'bandpass', f0: 2600, f1: 6200, q: 2.4, v: 0.13, a: 0.08, kind: 'white' }); clang(d, t + 0.14, 2350, 0.45, 0.065, 0.4, [1, 1.5, 2.24]); };
  L.prop_wood = (t, d) => { modal(d, t, [[520, 14, 1.2], [1180, 14, 0.7], [2300, 10, 0.3]], 0.26, 0.12, 0.004); thump(d, t, 200, 110, 0.06, 0.16); };
  L.prop_cloth = (t, d) => { nz(d, t, 0.22, { type: 'bandpass', f0: 1200, f1: 700, q: 0.9, v: 0.13, a: 0.05, kind: 'pink' }); thump(d, t + 0.1, 170, 90, 0.08, 0.14); };

  // —— 客棧裡的動作 ——
  L.act_harvest = (t, d) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.11, 0.12, { type: 'bandpass', f0: rnd(2200, 3400), f1: 1500, q: 0.9, v: 0.15, a: 0.02, kind: 'grain' }); modal(d, t + 0.32, [[640, 9, 1], [1500, 9, 0.4]], 0.14, 0.08, 0.005); };
  L.act_plant = (t, d) => { [0, 0.18].forEach((k) => { nz(d, t + k, 0.12, { type: 'lowpass', f0: 1500, f1: 500, v: 0.2, a: 0.01, kind: 'grain' }); thump(d, t + k, 150, 80, 0.07, 0.18); }); };
  L.act_sleep = (t, d) => { nz(d, t, 0.32, { type: 'bandpass', f0: 1100, f1: 500, q: 0.8, v: 0.12, a: 0.08, kind: 'pink' }); clang(d, t + 0.36, 392, 1.5, 0.05, 0.6, [1, 2.0, 2.76]); };

  Object.assign(Sfx.GAP, { deny: 200, dish_learn: 500, appear: 500, vanish: 500, flash_soft: 400, fly_up: 400, kneel_down: 200 });
})();
// 量過以後（docs/音效總檢視-工具）把太小聲、太大聲的調到跟其他音效差不多
Snd180.amp = (T) => { for (const k in T) { const f = Sfx.lib[k], v = T[k]; Sfx.lib[k] = (t, d) => { const g = Synth.gn(v, d); g._wet = d._wet; f(t, g); }; } };
Snd180.amp({ deny: 2.8, prop_paper: 5, act_harvest: 5, x_bell: 0.6, dish_learn: 0.75 });
const Act180 = {
  // 劇情裡拿出來的東西 → 聲音
  PROP: { paper: 'prop_paper', talisman: 'prop_paper', book: 'prop_paper', coin: 'prop_coin', token: 'prop_wood', cup: 'prop_cup', bowl: 'prop_cup', wine: 'prop_jar', jar: 'prop_jar',
    blade: 'prop_blade', arrow: 'prop_wood', hammer: 'prop_wood', pole: 'prop_wood', lamp: 'prop_cloth', bundle: 'prop_cloth', flower: 'prop_cloth', herb: 'prop_cloth', fruit: 'prop_cloth',
    candy: 'prop_wood', sugar: 'prop_wood', brush: 'prop_wood', comb: 'prop_wood', shoe: 'prop_cloth', shell: 'prop_cup', mirror: 'prop_coin', leaf: 'prop_cloth', melon: 'prop_cloth', needle: 'prop_coin' },
  prop(k) { return Act180.PROP[k] || 'pickup'; },
  // 按鈕 → 聲音（沒有列的照原本的點擊聲）
  BTN: { harvest: 'act_harvest', harvestAll: 'act_harvest', plant: 'act_plant', sleep: 'act_sleep' },
};

// ===== [v180inn] 營業時的聲音：客人進門、下鍋、上菜、結帳、洗碗、吊籃、打烊 =====
// 用途：作者 2026-12-22「所有相關動畫、表現、特效、動作等，如果有需添加音效的地方，請調整」。sim.js 和 inn-06 在畫面做那個動作的時候叫 InnSnd.cue
//  ・聲音都做得小；同一種隔一陣子才會再響（GAP），不管哪一種，兩聲之間至少隔 0.18 秒，客人多的時候也不會吵成一團
//  ・下鍋照菜的種類：炒菜滋啦、湯倒水、蒸的冒蒸氣、烤的劈啪、茶倒進杯子、點心揉麵
//  ・翻炒、切菜、碗筷聲、雨聲這些一直有的，跟祕境的環境音放在一起（下面 v180amb 的 inn、rain）
const InnSnd = {
  GAP: { inn_door: 2600, inn_fry: 1700, inn_soup: 1700, inn_steam: 1700, inn_grill: 1700, inn_tea: 1700, inn_dough: 1700, inn_plate: 1000, inn_serve: 1300, inn_coin: 1300, inn_clear: 1600, inn_lift: 2600, inn_burn: 800, inn_spill: 800, inn_close: 3000 },
  COOK: { 炒菜: 'inn_fry', 飯麵: 'inn_fry', 燒烤: 'inn_grill', 湯羹: 'inn_soup', 蒸燉: 'inn_steam', 茶酒: 'inn_tea', 甜品: 'inn_dough', 點心: 'inn_dough' },
  last: {}, at: 0,
  cue(name) {
    try {
      if (typeof document === 'undefined' || Explore.headless || !Sfx.has(name)) return false;
      const now = Sfx.now();
      if (now - InnSnd.at < 180 || now - (InnSnd.last[name] ?? -1e9) < (InnSnd.GAP[name] || 1000)) return false;
      if (!Sfx.play(name)) return false;
      InnSnd.at = InnSnd.last[name] = now;
      return true;
    } catch (e) { Dbg.err(e, 'v180inn'); return false; }
  },
  cook(rid) { const r = RECIPE[rid]; return InnSnd.cue(InnSnd.COOK[r && r.cat] || 'inn_fry'); },
};
(function () {
  const L = Sfx.lib, nz = Sfx.nz, clang = Sfx.clang, modal = Sfx.modal, thump = Sfx.thump, bubble = Sfx.bubble;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pour = (d, t, dur, f, v) => { nz(d, t, dur, { type: 'bandpass', f0: f, f1: f * 1.5, q: 1.2, v, a: 0.04, kind: 'pink' }); for (let i = 0; i < Math.round(dur * 12); i++) bubble(d, t + rnd(0.02, dur), rnd(420, 900) * (0.8 + i * 0.05), v * 0.7, 0.08); };
  L.inn_door = (t, d) => { modal(d, t, [[310, 10, 1.1], [760, 10, 0.4]], 0.1, 0.12, 0.006); [2093, 2637].forEach((f, i) => clang(d, t + 0.08 + i * 0.13, f, 0.5, 0.018, 0.4, [1, 2.76])); };   // 門一推，簷下的小鈴響兩聲
  L.inn_fry = (t, d) => { nz(d, t, 0.62, { type: 'highpass', f0: 3000, f1: 2400, v: 0.1, a: 0.015, kind: 'white' }); nz(d, t + 0.02, 0.55, { type: 'highpass', f0: 2600, v: 0.1, a: 0.02, kind: 'crackle' }); clang(d, t, 540, 0.14, 0.03, 0.1, [1, 2.28, 3.65]); };
  L.inn_soup = (t, d) => { pour(d, t, 0.45, 640, 0.08); for (let i = 0; i < 5; i++) bubble(d, t + 0.5 + i * rnd(0.05, 0.09), rnd(260, 480), 0.06, 0.08); };
  L.inn_steam = (t, d) => { modal(d, t, [[460, 12, 1.1], [1050, 10, 0.5]], 0.12, 0.08, 0.005); nz(d, t + 0.05, 0.7, { type: 'highpass', f0: 2400, f1: 4600, v: 0.07, a: 0.15, kind: 'white' }); };
  L.inn_grill = (t, d) => { nz(d, t, 0.6, { type: 'highpass', f0: 2000, v: 0.13, a: 0.03, kind: 'crackle' }); nz(d, t, 0.5, { type: 'lowpass', f0: 500, f1: 900, v: 0.09, a: 0.12, kind: 'pink' }); };
  L.inn_tea = (t, d) => { pour(d, t, 0.55, 980, 0.06); modal(d, t + 0.62, [[1950, 28, 1], [3500, 24, 0.5]], 0.08, 0.12, 0.003); };
  L.inn_dough = (t, d) => { [0, 0.2].forEach((k) => { thump(d, t + k, 150, 88, 0.09, 0.13); nz(d, t + k, 0.08, { type: 'lowpass', f0: 900, v: 0.06, a: 0.005, kind: 'pink' }); }); };
  L.inn_plate = (t, d) => { modal(d, t, [[1350, 24, 1], [2700, 24, 0.7], [4300, 18, 0.35]], 0.11, 0.12, 0.003); thump(d, t, 210, 120, 0.04, 0.07); };   // 盤子放上出菜台
  L.inn_serve = (t, d) => { modal(d, t, [[1080, 20, 1], [2250, 20, 0.6]], 0.1, 0.1, 0.004); modal(d, t + 0.13, [[1620, 24, 0.8], [3150, 20, 0.4]], 0.07, 0.1, 0.003); };
  L.inn_coin = (t, d) => { [0, 0.07, 0.12, 0.2].forEach((k, i) => clang(d, t + k, 2350 + (i * 487) % 900, 0.16, 0.022, 0.18, [1, 1.51, 2.4])); };
  L.inn_clear = (t, d) => { for (let i = 0; i < 4; i++) modal(d, t + i * 0.09 + rnd(0, 0.03), [[1250 + i * 210, 20, 1], [2600 + i * 260, 18, 0.5]], 0.07, 0.1, 0.003); };   // 碗盤疊起來
  L.inn_wash = (t, d) => { nz(d, t, 0.3, { type: 'bandpass', f0: 900, f1: 1900, q: 0.8, v: 0.07, a: 0.08, kind: 'pink' }); for (let i = 0; i < 3; i++) bubble(d, t + rnd(0.02, 0.3), rnd(500, 1100), 0.05, 0.08); if (Math.random() < 0.5) modal(d, t + 0.28, [[1500, 22, 1], [2900, 20, 0.5]], 0.06, 0.1, 0.003); };
  L.inn_lift = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.1, [[680 + (i % 2) * 90, 14, 1], [1500, 12, 0.4]], 0.075, 0.1, 0.004); nz(d, t, 0.6, { type: 'bandpass', f0: 520, f1: 760, q: 3, v: 0.04, a: 0.1, kind: 'pink' }); };   // 滑輪喀喀轉
  L.inn_burn = (t, d) => { nz(d, t, 0.9, { type: 'highpass', f0: 1800, f1: 3800, v: 0.17, a: 0.01, kind: 'white' }); nz(d, t, 0.7, { type: 'highpass', f0: 2200, v: 0.17, a: 0.01, kind: 'crackle' }); thump(d, t, 160, 70, 0.16, 0.24); };
  L.inn_spill = (t, d) => { thump(d, t, 190, 80, 0.12, 0.26); modal(d, t, [[380, 10, 1.2], [860, 10, 0.6]], 0.2, 0.12, 0.006); nz(d, t + 0.04, 0.45, { type: 'bandpass', f0: 1800, f1: 700, q: 0.7, v: 0.17, a: 0.01, kind: 'pink' }); for (let i = 0; i < 7; i++) bubble(d, t + rnd(0.08, 0.5), rnd(420, 1300), 0.07, 0.1); };
  L.inn_close = (t, d) => { [0, 0.34].forEach((k) => { modal(d, t + k, [[260, 9, 1.3], [610, 10, 0.7], [1300, 8, 0.3]], 0.26, 0.2, 0.008); thump(d, t + k, 130, 62, 0.13, 0.22); }); clang(d, t + 0.75, 440, 1.6, 0.05, 0.55, [1, 2.0, 2.76]); };   // 上門板，敲一下收工的磬
  Snd180.amp({ inn_serve: 3, inn_clear: 3, inn_lift: 2.6, inn_plate: 1.6 });
})();

// ===== [v180amb] 祕境環境音：每一層照背景配的聲音，加上客棧裡的爐火、碗筷和雨聲 =====
// 用途：作者 2026-12-22「秘境地圖是否需要有可以添加音效的地方，例如洞穴的水滴聲、熔岩隆隆聲、鳥叫聲等等」
//  ・每一層＝一到三條很小聲、一直有的底（BED：風、水、火、熔岩、機關……）加幾種偶爾響一下的聲音（EV：水滴、蝙蝠、鐘……）
//    底是兩條速度不同的雜訊疊起來，大小和音色慢慢隨機變，不會聽出重複；偶爾的聲音隔多久、多大聲、偏左偏右都是隨機的
//  ・每 0.25 秒看一次現在在哪裡（want），換樓層、開打、離開祕境就淡出，所以不會疊在一起，也不會停不掉
//  ・音量跟著「音效」：關掉音效、音量拉到 0、切到別的分頁、跳過劇情時都不響。無頭測試不會啟動
//  ・飛劍、仙鶴、流星、閃電、跳起來的魚：art-08 畫到牠們的時候叫 hit()，聲音跟畫面同時出現
//  ・音樂用程式合成（MIDI）的時候，曲子本身就帶著水滴、風鈴這些聲音，這裡就不再放同一種
//  ・要改哪一層：SCENE 裡一層一行。ev 的寫法是 [聲音, 大小, 最短隔幾秒, 最長隔幾秒, 選項]；選項 far＝遠遠的、season＝哪幾季才有（0 春～3 冬）、on＝什麼時候才有
const Amb180 = {
  LEVEL: 1,          // 整體大小
  cur: null, id: null, at: null, last: {}, gap: {}, timer: 0, bufs: {},
  force: null,       // 試聽用：主控台打 Amb180.force = 'q5' 就一直放那一層，打 Amb180.force = null 恢復

  // ---------- 現在該放哪一種 ----------
  want() {
    if (typeof document === 'undefined' || Explore.headless || typeof G === 'undefined' || !G) return null;
    if (!Sfx.on || Set43.sfxLevel() <= 0 || !BGM.unlocked || BGM.hidden || Snd180.quiet()) return null;
    if (Amb180.force) return Amb180.SCENE[Amb180.force] ? Amb180.force : null;
    const ph = Game.phase, S = Stage140.S;
    if (S.on && S.scene !== 'f1' && !(ph === 'explore' && Explore.run && Explore.run.battle)) { let k = Amb180.STAGE[S.scene] || S.scene; if (typeof k === 'function') k = k(); if (Amb180.SCENE[k]) return k; }
    if (ph === 'explore') {
      const r = Explore.run, f = r && !r.battle && !r.over && Explore.floorDef();
      return f && Amb180.SCENE[f.id] ? f.id : null;
    }
    if (BGM.ev) return null;                                   // 踢館、天子品評
    if (ph === 'business') return Sim.active ? 'inn' : null;
    return (ph === 'prep' || ph === 'evening' || ph === 'night') && G.weather === 'rain' ? 'rain' : null;
  },
  tick() {
    try {
      const id = Amb180.want();
      if (id !== Amb180.id) Amb180.swap(id);
      if (Amb180.cur) Amb180.run(Amb180.cur);
    } catch (e) { Dbg.err(e, 'v180amb'); Amb180.swap(null); }
  },
  swap(id) {
    if (Amb180.cur) Amb180.stop(Amb180.cur);
    Amb180.cur = null; Amb180.id = null;
    if (!id || !Sfx.ready()) return;
    Amb180.cur = Amb180.start(id); Amb180.id = id;
  },

  // ---------- 開始、停止 ----------
  start(id) {
    const C = Synth.ctx, D = Amb180.SCENE[id], t = C.currentTime;
    const A = { id, D, out: C.createGain(), wet: C.createGain(), loops: [], srcs: [], next: [] };
    A.out.gain.setValueAtTime(0, t); A.out.gain.setTargetAtTime(Amb180.LEVEL, t + 0.25, 0.9);
    A.wet.gain.setValueAtTime(0, t); A.wet.gain.setTargetAtTime((D.wet ?? 0.5) * Amb180.LEVEL, t + 0.25, 0.9);
    A.out.connect(Synth.sfxBus); A.wet.connect(Synth.verb);
    for (const [k, v, on] of D.bed || []) Amb180.BED[k](A, v, on || null);
    (D.ev || []).forEach((e, i) => { A.next[i] = t + 0.8 + Math.random() * e[3] * 0.7; });
    return A;
  },
  stop(A) {
    const t = Synth.ctx.currentTime;
    for (const g of [A.out, A.wet]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.setTargetAtTime(0, t, 0.3); }
    A.dead = true;
    setTimeout(() => {
      try { for (const s of A.srcs) { s.stop(); s.disconnect(); } A.out.disconnect(); A.wet.disconnect(); } catch (e) { Dbg.err(e, 'v180amb'); }
    }, 1900);
  },
  // 每 0.25 秒：底的大小慢慢變、時間到的聲音響一下
  run(A) {
    const t = Synth.ctx.currentTime, rnd = (a, b) => a + Math.random() * (b - a);
    for (const L of A.loops) {
      const m = L.on ? L.on() : 1;
      if (t < L.next && m === L.m) continue;
      const T = rnd(L.T[0], L.T[1]);
      L.g.gain.setTargetAtTime(L.v * m * rnd(L.sw, 1), t, m === L.m ? T * 0.4 : 0.5);
      if (L.f) L.f.frequency.setTargetAtTime(rnd(L.fr[0], L.fr[1]), t, T * 0.45);
      L.m = m; L.next = t + T;
    }
    (A.D.ev || []).forEach((e, i) => {
      if (t < A.next[i]) return;
      const o = e[4] || {};
      A.next[i] = t + rnd(e[2], e[3]);
      if (o.on && !o.on()) { A.next[i] = t + 1 + Math.random(); return; }
      if (o.season && !o.season.includes(State.season())) return;
      if (Amb180.inTune(e[0])) return;
      Amb180.one(A, e[0], e[1] * rnd(0.6, 1), rnd(-0.75, 0.75), o.far);
    });
  },
  // 程式合成的曲子裡已經有這種聲音
  inTune(k) {
    const key = BGM.cur; if (!key || BGM.silent() || !BGM.syn(key)) return false;
    const T = typeof SYN_TRACKS !== 'undefined' && SYN_TRACKS[key];
    return !!(T && T.fx && T.fx.some((x) => x[0] === k));
  },
  // 響一聲：v 大小、pan 左右、far 遠遠的（悶一點、回音多一點）
  one(A, k, v, pan, far) {
    const E = Amb180.EV[k]; if (!E || A.dead) return;
    const C = Synth.ctx, g = C.createGain(), w = C.createGain(), end = [];
    g.gain.value = v * E[0] * (far ? 0.75 : 1); w.gain.value = v * E[0] * (far ? 1.1 : 0.7);
    let to = A.out;
    if (C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; p.connect(to); to = p; end.push(p); }
    if (far) { const lp = Synth.filt('lowpass', 1100, 0.5, to); to = lp; end.push(lp); }
    g.connect(to); w.connect(A.wet); g._wet = w; end.push(g, w);
    E[1](C.currentTime + 0.03, g);
    setTimeout(() => { for (const n of end) { try { n.disconnect(); } catch (e) { Dbg.err(e, 'v180amb'); } } }, 9000);
  },
  // art-08 畫到會動的東西時叫這裡。key：第幾次出現（同一次只響一聲）；x：在畫面的哪裡（0～320）
  HIT: { sword: ['swordfly', 0.8, 9, 22], crane: ['crane', 0.55, 14, 34], bat: ['bat', 0.5, 12, 30], crow: ['crow', 0.4, 16, 40], meteor: ['meteor', 0.6, 8, 20], bolt: ['thunder', 0.9, 6, 13], fish: ['splash', 0.8, 5, 12] },
  hit(name, key, x) {
    const A = Amb180.cur, H = Amb180.HIT[name];
    if (!A || !H || Amb180.at !== A.id) return;              // 只認現在這一層（別層的背景可能正拿來當遠景畫）
    const now = Sfx.now(), who = name + ':' + String(key).split(':')[1];   // 同一層可能有兩群輪流飛，分開記
    if (Amb180.last[who] === key) return;
    Amb180.last[who] = key;
    if (now < (Amb180.gap[name] || 0)) return;
    Amb180.gap[name] = now + (H[2] + Math.random() * (H[3] - H[2])) * 1000;
    if (Amb180.inTune(H[0])) return;
    Amb180.one(A, H[0], H[1], Math.max(-0.8, Math.min(0.8, x == null ? 0 : x / 160 - 1)));
  },

  // 劇情演到那一下才響的聲音（v197：鐘聲、落水、拉開木門）：k 是 EV 裡的名字，x 在畫面的哪裡
  cueOne(k, v, x) { if (Amb180.cur && Sfx.ready() && !Snd180.quiet()) Amb180.one(Amb180.cur, k, v ?? 1, x == null ? 0 : x / 160 - 1); },

  // ---------- 一直有的底 ----------
  // 接得起來的長雜訊：粉紅（風、水）、棕（低沉的隆隆聲）。頭尾 0.6 秒疊在一起，循環的地方沒有接縫
  buf(kind) {
    if (Amb180.bufs[kind] && Amb180.bufs[kind].sampleRate === Synth.ctx.sampleRate) return Amb180.bufs[kind];
    const C = Synth.ctx, sr = C.sampleRate, n = Math.floor(sr * 7), m = Math.floor(sr * 0.6), x = new Float32Array(n + m);
    let a = 0, b = 0, c = 0, y = 0, dc = 0;
    for (let i = 0; i < n + m; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { y = 0.99 * y + w * 0.1; dc += 0.002 * (y - dc); x[i] = y - dc; }
      else { a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; x[i] = a + b + c + w * 0.1848; }
    }
    const out = C.createBuffer(1, n, sr), o = out.getChannelData(0);
    let sq = 0;
    for (let i = 0; i < n; i++) { const k = i < m ? i / m : 1; o[i] = i < m ? x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k) : x[i]; sq += o[i] * o[i]; }
    const g = 0.25 / Math.sqrt(sq / n);
    for (let i = 0; i < n; i++) o[i] *= g;
    return (Amb180.bufs[kind] = out);
  },
  // 加一條底：kind 雜訊種類、type/f/q 濾波、v 大小；o.fr 濾波頻率的變化範圍、o.sw 最小時剩幾成、o.T 幾秒變一次、o.on 現在要放幾成
  loop(A, kind, rate, type, f, q, v, o) {
    o = o || {};
    const C = Synth.ctx, g = C.createGain(), fl = Synth.filt(type, f, q, g);
    g.gain.value = o.on ? 0 : v * 0.7; g.connect(A.out); if (A.wet) g.connect(A.wet);
    const own = kind === 'pink' || kind === 'brown';
    [[rate, -0.5], [rate * 1.37, 0.5]].forEach(([r, p]) => {
      const s = C.createBufferSource(); s.buffer = own ? Amb180.buf(kind) : Synth.noises[kind]; s.loop = true; s.playbackRate.value = r;
      if (C.createStereoPanner && !o.mono) { const pn = C.createStereoPanner(); pn.pan.value = p; s.connect(pn); pn.connect(fl); } else s.connect(fl);
      s.start(C.currentTime, Math.random() * (s.buffer.duration - 0.1)); A.srcs.push(s);
    });
    A.loops.push({ g, v, sw: o.sw ?? 0.45, T: o.T || [2.5, 7], f: o.fr ? fl : null, fr: o.fr, on: o.on || null, m: o.on ? -1 : 1, next: 0 });
  },
  BED: {
    wind(A, v, on) { Amb180.loop(A, 'pink', 0.55, 'bandpass', 420, 0.7, v * 0.19, { fr: [240, 760], sw: 0.25, on }); },                       // 山風
    high(A, v, on) { Amb180.loop(A, 'pink', 0.7, 'bandpass', 900, 1.6, v * 0.16, { fr: [560, 1500], sw: 0.15, T: [2, 6], on }); Amb180.BED.wind(A, v * 0.6, on); },   // 高處的風，多一點呼嘯
    cave(A, v, on) { Amb180.loop(A, 'brown', 0.5, 'lowpass', 260, 0.7, v * 0.13, { fr: [170, 340], sw: 0.6, on }); Amb180.loop(A, 'pink', 0.4, 'bandpass', 330, 5, v * 0.13, { fr: [260, 420], sw: 0.2, on }); },   // 洞裡空空的迴響
    air(A, v, on) { Amb180.loop(A, 'pink', 0.45, 'bandpass', 620, 7, v * 0.32, { fr: [520, 760], sw: 0.15, T: [4, 9], on }); },                    // 很靜的地方，一點點空氣聲
    leaf(A, v, on) { Amb180.loop(A, 'pink', 0.9, 'highpass', 2600, 0.5, v * 0.13, { fr: [2100, 3600], sw: 0.12, T: [1.6, 5], on }); },            // 樹葉、竹葉
    stream(A, v, on) { Amb180.loop(A, 'pink', 1, 'bandpass', 1000, 0.7, v * 0.12, { fr: [800, 1350], sw: 0.7, T: [0.8, 2.2], on }); Amb180.loop(A, 'pink', 0.6, 'bandpass', 380, 1, v * 0.1, { sw: 0.7, T: [1, 3], on }); },   // 流動的水
    fall(A, v, on) { Amb180.loop(A, 'pink', 0.9, 'lowpass', 2200, 0.4, v * 0.1, { fr: [1700, 2700], sw: 0.8, on }); Amb180.loop(A, 'brown', 0.8, 'lowpass', 420, 0.6, v * 0.08, { sw: 0.75, on }); },   // 瀑布
    lake(A, v, on) { Amb180.loop(A, 'pink', 0.45, 'lowpass', 520, 0.6, v * 0.17, { fr: [300, 800], sw: 0.2, T: [1.8, 4], on }); },               // 靜靜的水面拍岸
    deep(A, v, on) { Amb180.loop(A, 'brown', 0.42, 'lowpass', 330, 0.9, v * 0.16, { fr: [180, 420], sw: 0.45, T: [3, 8], on }); },               // 深水裡
    lava(A, v, on) { Amb180.loop(A, 'brown', 0.4, 'lowpass', 190, 0.8, v * 0.2, { fr: [120, 250], sw: 0.5, T: [1.6, 5], on }); Amb180.loop(A, 'brown', 0.9, 'bandpass', 430, 0.9, v * 0.12, { fr: [320, 560], sw: 0.3, T: [1, 3], on }); },   // 熔岩隆隆聲（多墊一層中頻，手機喇叭也聽得到）
    fire(A, v, on) { Amb180.loop(A, 'crackle', 0.62, 'highpass', 1500, 0.5, v * 0.17, { sw: 0.4, T: [0.6, 2], on }); Amb180.loop(A, 'pink', 0.5, 'lowpass', 460, 0.6, v * 0.11, { fr: [300, 620], sw: 0.4, T: [0.7, 2], on }); },   // 火盆、火把
    engine(A, v, on) { Amb180.loop(A, 'brown', 0.7, 'bandpass', 150, 2.4, v * 0.3, { fr: [130, 175], sw: 0.7, on }); Amb180.loop(A, 'pink', 0.35, 'bandpass', 540, 4, v * 0.12, { fr: [480, 600], sw: 0.4, on }); },   // 大機關在轉
    folk(A, v, on) { Amb180.loop(A, 'pink', 0.5, 'bandpass', 560, 1.5, v * 0.18, { fr: [420, 760], sw: 0.25, T: [0.5, 1.6], on }); Amb180.loop(A, 'pink', 0.7, 'bandpass', 1300, 2, v * 0.07, { fr: [1000, 1800], sw: 0.1, T: [0.4, 1.2], on }); },   // 遠遠一片人聲
    sand(A, v, on) { Amb180.loop(A, 'grain', 0.55, 'bandpass', 3000, 0.7, v * 0.24, { fr: [2300, 3900], sw: 0.15, T: [1.5, 5], on }); },          // 沙子細細地刮過去
    rain(A, v, on) { Amb180.loop(A, 'pink', 1, 'highpass', 1500, 0.4, v * 0.12, { fr: [1200, 1900], sw: 0.75, on }); Amb180.loop(A, 'grain', 0.8, 'bandpass', 2600, 0.6, v * 0.06, { sw: 0.6, on }); },
    pan(A, v, on) { Amb180.loop(A, 'white', 0.8, 'highpass', 3400, 0.5, v * 0.04, { fr: [2900, 4400], sw: 0.35, T: [0.5, 1.6], on }); Amb180.loop(A, 'crackle', 0.9, 'highpass', 2600, 0.5, v * 0.07, { sw: 0.4, T: [0.5, 1.6], on }); },   // 鍋子裡的油
  },

  // ---------- 偶爾響一下的 ----------（[讓大小差不多的倍數, 做法]；倍數用 docs/音效總檢視-工具 量出來的）
  EV: {},

  // ---------- 每一層 ----------
  STAGE: { front: 'out_front', farm: 'out_farm', rest: 'out_farm', xian_well: 'st_well', yamen: 'st_town', pawnshop: 'st_town', ye_home: 'st_house', sh_home: 'st_house', moyu_hut: 'st_house', cottage: 'st_house',
    creek_boat: 'river', arch_bridge: 'river', knoll: 'st_hill', xuan_grave: 'g1', qingya: 'st_peak', shanmen: 'st_peak', stele: 'st_peak', tianque: 'yq1', leige: 'yq2', rock_road: 'st_hill', glade: 'st_wood', lava: 'q5', hourglass_heart: 'jl5', rift_slope: 'st_hill', stele_snow: 'st_peak', creek_snow: 'river', dock_snow: 'river',
    peach_bank: 'river', dragon_race: 'river', race_boat: 'river', qiqiao: () => (Fest197.on('rain') && !Fest197.on('dry') ? 'rain' : 'st_town'), cake_shop: 'st_house', moon_bank: 'river', autumn_peak: 'st_peak', laba_shed: 'out_front',
    alley_end: 'st_house', osm_yard: 'st_house', bell_fog: 'st_peak', muddy_creek: 'river', dragon_shed: 'river' },   // v196、v197：節日場景
  SCENE: {},
};
(function () {
  const nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble;
  const I = () => Synth.inst, rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.floor(rnd(a, b + 1));
  // 妖物叫聲庫裡的鳥獸，遠遠叫一聲
  const vox = (k, o) => (t, d) => { const V = Voice41.lib.VOX[k]; V.cry(t, d, Object.assign({ p: rnd(0.92, 1.08), s: 1, v: 1, sub: '' }, o || {})); };
  const EV = Amb180.EV;

  // 水
  EV.drip = [2.7, (t, d) => { I().drip(t, 1, d); if (Math.random() < 0.3) I().drip(t + rnd(0.25, 0.7), 0.6, d); }];
  EV.bubbles = [2, (t, d) => { let x = t; for (let i = int(4, 9); i > 0; i--) { bubble(d, x, rnd(260, 820), 0.12, 0.3); x += rnd(0.04, 0.16); } }];
  EV.splash = [1.9, (t, d) => { nz(d, t, 0.2, { type: 'bandpass', f0: 1500, f1: 620, q: 0.8, v: 0.16, a: 0.006, kind: 'pink' }); for (let i = 0; i < 5; i++) bubble(d, t + rnd(0.02, 0.25), rnd(420, 980), 0.1, 0.15); }];
  EV.wave = [1.4, (t, d) => I().wave(t, 1, d)];
  EV.slosh = [1.4, (t, d) => { nz(d, t, 1.1, { type: 'lowpass', f0: 380, f1: 760, v: 0.2, a: 0.45, kind: 'pink' }); for (let i = 0; i < 3; i++) bubble(d, t + rnd(0.4, 1), rnd(280, 560), 0.06, 0.15); }];
  EV.whirl = [1.4, (t, d) => { nz(d, t, 3.6, { type: 'bandpass', f0: 190, f1: 460, sw: 1.9, q: 1.6, v: 0.3, a: 1.6, kind: 'brown' }); }];
  // 石頭、木頭、鐵
  EV.pebble = [2, (t, d) => { let x = t; for (let i = int(2, 5); i > 0; i--) { modal(d, x, [[rnd(700, 1500), 12, 1], [rnd(1900, 3000), 12, 0.6]], rnd(0.12, 0.26), 0.3, 0.004); x += rnd(0.07, 0.22); } }];
  EV.dust = [6.7, (t, d) => nz(d, t, 0.9, { type: 'bandpass', f0: 3000, f1: 1500, q: 0.7, v: 0.12, a: 0.1, kind: 'grain' })];
  EV.creak = [10, (t, d) => I().creak(t, 1, d)];
  EV.rope = [2.6, (t, d) => { [0, rnd(0.45, 0.8)].forEach((k, i) => { const f = tone(d, t + k, 0.34, { type: 'rasp', f0: 62 + i * 8, f1: 78, v: 0.2, a: 0.1, lp: 900, hp: 380 }); return f; }); }];
  EV.chain = [4.5, (t, d) => { let x = t; for (let i = int(4, 8); i > 0; i--) { modal(d, x, [[rnd(1300, 1900), 22, 1], [rnd(3300, 4300), 20, 0.6]], rnd(0.08, 0.17), 0.3, 0.003); x += rnd(0.05, 0.16); } }];
  EV.ratchet = [2.5, (t, d) => { const n = int(4, 7), s = rnd(0.08, 0.12); for (let i = 0; i < n; i++) modal(d, t + i * s, [[760, 14, 1], [1980, 14, 0.7]], 0.13, 0.15, 0.003); modal(d, t + n * s + 0.05, [[330, 10, 1.3], [880, 12, 0.6]], 0.24, 0.25, 0.006); }];
  EV.clunk = [0.56, (t, d) => { thump(d, t, 105, 46, 0.26, 0.42); modal(d, t, [[210, 9, 1.2], [520, 12, 0.8], [1240, 14, 0.4]], 0.3, 0.4, 0.007); nz(d, t + 0.12, 0.6, { type: 'highpass', f0: 2600, v: 0.05, a: 0.08, kind: 'white' }); }];
  EV.tock = [5.1, (t, d) => { for (let i = 0; i < 4; i++) modal(d, t + i * 0.62, [[i % 2 ? 1500 : 1900, 18, 1], [3600, 12, 0.3]], 0.13, 0.2, 0.003); }];
  EV.anvil = [2, (t, d) => { const n = int(2, 4); for (let i = 0; i < n; i++) I().anvil(t + i * 0.62, 1, d); }];
  EV.gate = [2.9, (t, d) => { modal(d, t, [[168, 10, 1.2], [430, 14, 0.8], [1130, 18, 0.5]], 0.32, 0.45, 0.007); for (let i = 0; i < 3; i++) modal(d, t + 0.16 + i * 0.09, [[980 + i * 180, 18, 1], [2600, 16, 0.4]], 0.1, 0.3, 0.003); }];
  EV.bamboo = [2.8, (t, d) => { let x = t; for (let i = int(1, 3); i > 0; i--) { modal(d, x, [[rnd(470, 640), 20, 1.2], [rnd(1150, 1450), 16, 0.7], [2500, 10, 0.3]], 0.26, 0.3, 0.004); x += rnd(0.14, 0.42); } }];
  EV.clapper = [1.9, (t, d) => { [0, 0.55, 0.73].forEach((k) => modal(d, t + k, [[820, 22, 1.2], [2050, 16, 0.6]], 0.3, 0.55, 0.004)); }];   // 梆子「篤——篤篤」
  EV.flag = [1.6, (t, d) => { let x = t; for (let i = int(3, 6); i > 0; i--) { nz(d, x, 0.13, { type: 'lowpass', f0: rnd(500, 900), f1: 240, v: rnd(0.14, 0.26), a: 0.02, kind: 'pink' }); x += rnd(0.08, 0.2); } }];
  EV.clink = [4.7, (t, d) => { let x = t; for (let i = int(1, 3); i > 0; i--) { modal(d, x, [[rnd(1700, 2400), 28, 1], [rnd(3500, 4600), 24, 0.5]], 0.15, 0.2, 0.003); x += rnd(0.1, 0.32); } }];
  EV.chop = [1.2, (t, d) => { const n = int(4, 8), s = rnd(0.13, 0.17); for (let i = 0; i < n; i++) I().chop(t + i * s, 0.8, d); }];
  EV.toss = [1.6, (t, d) => Sfx.lib.wok_toss(t, d)];
  EV.dish = [4.4, (t, d) => Sfx.lib.inn_wash(t, d)];
  EV.abacus = [3.5, (t, d) => { let x = t; for (let i = int(3, 6); i > 0; i--) { I().abacus(x, 1, d); x += rnd(0.1, 0.2); } }];
  EV.page = [6.9, (t, d) => Sfx.lib.prop_paper(t, d)];
  // 火、熔岩、冰
  EV.lavablob = [0.68, (t, d) => { for (let i = int(1, 3), x = t; i > 0; i--) { tone(d, x, 0.2, { f0: rnd(70, 110), f1: rnd(150, 230), v: 0.34, a: 0.02 }); nz(d, x + 0.13, 0.22, { type: 'lowpass', f0: 700, f1: 240, v: 0.18, a: 0.01, kind: 'brown' }); x += rnd(0.22, 0.6); } }];
  EV.rumble = [0.37, (t, d) => { nz(d, t, 3.2, { type: 'lowpass', f0: 130, f1: 320, sw: 1.4, v: 0.5, a: 1.2, kind: 'brown' }); nz(d, t + 0.4, 2.2, { type: 'bandpass', f0: 380, q: 1, v: 0.14, a: 0.8, kind: 'brown' }); }];
  EV.torch = [1.7, (t, d) => { nz(d, t, 0.6, { type: 'lowpass', f0: 420, f1: 900, sw: 0.2, v: 0.2, a: 0.12, kind: 'pink' }); nz(d, t + 0.05, 0.5, { type: 'highpass', f0: 2400, v: 0.13, a: 0.05, kind: 'crackle' }); }];
  EV.icecrack = [1.2, (t, d) => { nz(d, t, 0.12, { type: 'highpass', f0: 2600, v: 0.18, a: 0.001, kind: 'crackle' }); modal(d, t, [[1150, 16, 1.1], [2700, 22, 0.8], [4700, 18, 0.4]], 0.26, 0.5, 0.004); thump(d, t, 150, 60, 0.16, 0.18); }];
  EV.crack = [4, (t, d) => I().crack(t, 1, d)];
  EV.glint = [1.3, (t, d) => { const N = [84, 86, 88, 91, 93, 96]; let x = t; for (let i = int(1, 3); i > 0; i--) { clang(d, x, Synth.hz(N[int(0, 5)]), rnd(1, 1.7), 0.05, 0.7, [1, 2.0, 3.01]); x += rnd(0.12, 0.45); } }];
  // 風、鈴、鐘、劍
  EV.gust = [2, (t, d) => { const T = rnd(2.6, 4.4); nz(d, t, T, { type: 'bandpass', f0: rnd(300, 420), f1: rnd(700, 1100), sw: T * 0.5, q: 1.4, v: 0.22, a: T * 0.45, kind: 'pink', wet: 0.2 }); }];
  EV.rustle = [3.2, (t, d) => { const T = rnd(1, 2); nz(d, t, T, { type: 'highpass', f0: 2400, f1: 3600, v: 0.1, a: T * 0.4, kind: 'pink' }); nz(d, t, T * 0.9, { type: 'bandpass', f0: 3600, q: 0.7, v: 0.07, a: T * 0.4, kind: 'grain' }); }];
  EV.chime = [1.7, (t, d) => { let x = t; for (let i = int(1, 3); i > 0; i--) { I().chime(x, 1, d); x += rnd(0.1, 0.5); } }];
  EV.stone = [0.49, (t, d) => clang(d, t, rnd(700, 860), 2.6, 0.1, 0.7, [1, 2.71, 5.1])];                                   // 遠遠一聲磬
  EV.bell = [0.27, (t, d) => { clang(d, t, 196, 3.6, 0.17, 0.7, [1, 2.0, 2.42, 3.02, 4.2]); tone(d, t, 3.2, { type: 'hollow', f0: 98, v: 0.09, a: 0.08, wet: 0.5 }); }];
  EV.shimmer = [2.6, (t, d) => I().shimmer(t, 1, d)];
  EV.swordhum = [1, (t, d) => { const f = [294, 330, 392, 440][int(0, 3)]; tone(d, t, 2.8, { type: 'hollow', f0: f, f1: f * 1.02, v: 0.09, a: 1.1, wet: 0.6 }); tone(d, t + 0.2, 2.4, { type: 'sine', f0: f * 4.02, v: 0.02, a: 1, wet: 0.7 }); }];
  EV.swordfly = [1.9, (t, d) => { whoosh(d, t, 1.1, 700, 3000, 0.13, 1.4); I().shimmer(t + 0.35, 0.9, d); }];
  EV.meteor = [2.7, (t, d) => { nz(d, t, 0.95, { type: 'bandpass', f0: 5200, f1: 1500, q: 1.6, v: 0.11, a: 0.18, kind: 'pink', wet: 0.4 }); clang(d, t + 0.1, Synth.hz(98), 0.9, 0.022, 0.8, [1, 2.0]); }];
  EV.thunder = [0.49, (t, d) => I().thunder(t + rnd(0.15, 0.5), 1, d)];
  EV.drum = [0.45, (t, d) => { const P = Math.random() < 0.5 ? [0, 0.7, 1.05] : [0, 0.5]; P.forEach((k) => { thump(d, t + k, 92, 44, 0.5, 0.4); nz(d, t + k, 0.18, { type: 'lowpass', f0: 420, v: 0.12, a: 0.004, kind: 'brown' }); }); }];
  EV.sand = [8, (t, d) => I().sand(t, 1, d)];
  EV.moan = [0.98, (t, d) => { const f = rnd(190, 240); tone(d, t, 2.7, { type: 'hollow', f0: f, f1: f * 0.76, v: 0.11, a: 0.9, wet: 0.7, jit: [0.012, 0.4] }); nz(d, t, 2.6, { type: 'bandpass', f0: f * 3.2, f1: f * 2.3, q: 6, v: 0.09, a: 0.9, kind: 'pink', wet: 0.4 }); }];
  EV.steps = [1.3, (t, d) => { const n = int(3, 6); for (let i = 0; i < n; i++) { const v = 0.24 * Math.sin((i + 1) / (n + 1) * Math.PI); thump(d, t + i * 0.56, 130, 66, 0.1, v); nz(d, t + i * 0.56 + 0.02, 0.08, { type: 'bandpass', f0: 1500, q: 0.8, v: v * 0.3, a: 0.01, kind: 'grain' }); } }];
  EV.buzz = [2, (t, d) => { tone(d, t, 1.5, { type: 'rasp', f0: rnd(104, 124), f1: rnd(112, 136), v: 0.11, a: 0.5, lp: 900, jit: [0.05, 0.6] }); }];
  // 鳥獸蟲魚
  EV.bat = [3.1, (t, d) => { let x = t; for (let i = int(5, 10); i > 0; i--) { const f = rnd(4600, 6400); tone(d, x, 0.022, { f0: f, f1: f * 0.7, v: 0.08, a: 0.002, wet: 0.25 }); x += rnd(0.03, 0.09); } nz(d, t, 0.4, { type: 'lowpass', f0: 700, v: 0.05, a: 0.1, kind: 'pink' }); }];
  EV.owl = [0.65, vox('hoot')];
  EV.crow = [0.19, vox('caw')];
  EV.crane = [0.13, vox('crane')];
  EV.fox = [0.39, (t, d) => vox('fox', Math.random() < 0.5 ? { one: true } : null)(t, d)];
  EV.nightbird = [1.4, (t, d) => { const f = rnd(1250, 1500); tone(d, t, 0.26, { type: 'hollow', f0: f, f1: f * 0.94, v: 0.1, a: 0.04, wet: 0.5 }); tone(d, t + 0.36, 0.42, { type: 'hollow', f0: f * 0.84, f1: f * 0.76, v: 0.1, a: 0.05, wet: 0.5 }); }];
  EV.songbird = [2.4, (t, d) => { let x = t; const b = rnd(2700, 3500); for (let i = int(3, 7); i > 0; i--) { const f = b * rnd(0.86, 1.25), l = rnd(0.05, 0.13); tone(d, x, l, { f0: f, f1: f * rnd(0.8, 1.3), v: 0.075, a: 0.012, wet: 0.3 }); x += l + rnd(0.03, 0.09); } }];
  EV.cricket = [5.5, (t, d) => { for (let i = int(1, 3), x = t; i > 0; i--) { I().cricket(x, 1, d); x += rnd(0.55, 0.8); } }];
  EV.frog = [4.8, (t, d) => { for (let i = int(2, 4), x = t; i > 0; i--) { for (let k = 0; k < 5; k++) tone(d, x + k * 0.034, 0.03, { type: 'rasp', f0: 175, f1: 205, v: 0.2, a: 0.004, lp: 1100, hp: 260 }); x += rnd(0.36, 0.6); } }];
  EV.whale = [1, (t, d) => I().whale(t, 1, d)];
  EV.crowd = [2.6, (t, d) => I().crowd(t, 1, d)];

  const far = { far: 1 }, warm = { season: [0, 1, 2] }, summer = { season: [1, 2] }, frogs = { season: [0, 1] };
  const cooks = () => (Sim.workers || []).filter((w) => w.task && w.task.type === 'cook' && !w.path.length).length;
  const seated = () => (Sim.parties || []).reduce((n, p) => n + (p.table ? p.size : 0), 0);
  const eating = { on: () => !Sim.paused && (Sim.parties || []).some((p) => p.state === 'eating') };
  const cooking = { on: () => !Sim.paused && cooks() > 0 };
  const washing = { on: () => !Sim.paused && !!(Sim.dish && Sim.dish.washer && !Sim.dish.washer.path.length) };
  const paid = { on: () => !Sim.paused && !!Sim.deskHere() && seated() > 0 };
  Object.assign(Amb180.SCENE, {
    // —— 客棧 ——
    inn: { wet: 0.12, bed: [['folk', 0.55, () => Math.min(1, seated() / 14)], ['fire', 0.3, () => (cooks() ? 1 : 0.35)], ['pan', 0.6, () => (Sim.paused ? 0 : Math.min(1, cooks() / 2))], ['rain', 0.55, () => (G.weather === 'rain' ? 1 : 0)]],
      ev: [['clink', 0.5, 3, 9, eating], ['chop', 0.4, 7, 18, cooking], ['toss', 0.5, 6, 15, cooking], ['dish', 0.55, 1.6, 4, washing], ['abacus', 0.35, 14, 34, paid]] },
    rain: { wet: 0.15, bed: [['rain', 0.7]], ev: [['drip', 0.5, 2, 6]] },
    // —— 劇情演出的外景 ——
    out_front: { wet: 0.3, bed: [['wind', 0.35], ['rain', 0.7, () => (G.weather === 'rain' ? 1 : 0)]], ev: [['cricket', 0.5, 6, 16, summer], ['chime', 0.4, 12, 30, far]] },
    out_farm: { wet: 0.25, bed: [['leaf', 0.4], ['rain', 0.7, () => (G.weather === 'rain' ? 1 : 0)]], ev: [['cricket', 0.55, 5, 14, summer], ['rustle', 0.4, 9, 22]] },
    st_well: { wet: 0.8, bed: [['cave', 0.7]], ev: [['drip', 0.8, 3, 8], ['glint', 0.4, 10, 24, far]] },
    st_town: { wet: 0.2, bed: [['folk', 0.35], ['wind', 0.25]], ev: [['steps', 0.4, 12, 28, far]] },
    st_house: { wet: 0.2, bed: [['air', 0.4], ['fire', 0.25]], ev: [['creak', 0.35, 14, 34]] },
    st_hill: { wet: 0.4, bed: [['wind', 0.7]], ev: [['gust', 0.6, 9, 22], ['cricket', 0.4, 9, 22, summer]] },
    st_peak: { wet: 0.6, bed: [['high', 0.7]], ev: [['gust', 0.6, 8, 20], ['bell', 0.4, 26, 60, far]] },
    st_wood: { wet: 0.35, bed: [['leaf', 0.7]], ev: [['rustle', 0.6, 6, 16], ['nightbird', 0.5, 14, 34, far]] },
    // —— 桃溪村內 ——
    mk_gate: { wet: 0.3, bed: [['wind', 0.35], ['leaf', 0.4], ['folk', 0.18]], ev: [['nightbird', 0.6, 14, 34, far], ['cricket', 0.6, 5, 14, summer], ['rustle', 0.5, 9, 22]] },
    market: { wet: 0.15, bed: [['folk', 0.95], ['pan', 0.35]], ev: [['crowd', 0.7, 9, 22], ['clink', 0.45, 7, 18, far], ['chime', 0.35, 18, 40, far]] },
    mk_dock: { wet: 0.25, bed: [['lake', 0.95], ['folk', 0.12]], ev: [['slosh', 0.7, 4, 11], ['creak', 0.45, 10, 24], ['rope', 0.4, 12, 28], ['splash', 0.5, 16, 38]] },
    river: { wet: 0.2, bed: [['stream', 0.8], ['leaf', 0.25]], ev: [['cricket', 0.7, 4, 12, summer], ['frog', 0.55, 8, 20, frogs], ['nightbird', 0.45, 22, 48, far]] },
    // —— 後山礦坑：越往下越熱 ——
    q1: { wet: 0.4, bed: [['wind', 0.85]], ev: [['rope', 0.6, 9, 22], ['gust', 0.6, 9, 22], ['pebble', 0.5, 14, 32, far]] },
    q2: { wet: 0.8, bed: [['cave', 0.95]], ev: [['pebble', 0.75, 8, 20], ['creak', 0.55, 13, 30], ['drip', 0.5, 7, 18, far], ['dust', 0.5, 14, 32]] },
    q3: { wet: 0.85, bed: [['stream', 0.7], ['cave', 0.6]], ev: [['drip', 0.95, 1.8, 6], ['drip', 0.6, 4, 11, far], ['splash', 0.35, 22, 50, far]] },
    q4: { wet: 1, bed: [['cave', 0.75]], ev: [['drip', 0.9, 3, 9], ['glint', 0.75, 6, 16], ['pebble', 0.4, 20, 44, far]] },
    q5: { wet: 0.45, bed: [['lava', 1], ['fire', 0.4]], ev: [['lavablob', 0.8, 2.5, 8], ['rumble', 0.8, 11, 26], ['pebble', 0.5, 16, 36, far]] },
    q6: { wet: 0.45, bed: [['lava', 1.15], ['fire', 0.65]], ev: [['lavablob', 0.85, 2.5, 7], ['rumble', 0.95, 9, 22], ['clunk', 0.45, 18, 40, far]] },
    q6b: { wet: 0.8, bed: [['lava', 0.75], ['cave', 0.4]], ev: [['glint', 0.7, 6, 16], ['lavablob', 0.6, 5, 14, far], ['pebble', 0.5, 14, 32]] },
    q7: { wet: 0.5, bed: [['lava', 1.25], ['engine', 0.35]], ev: [['rumble', 1, 8, 19], ['lavablob', 0.85, 3, 8], ['dust', 0.5, 13, 30]] },
    // —— 荒山古墓 ——
    g1: { wet: 0.35, bed: [['wind', 0.8]], ev: [['crow', 0.4, 15, 36, far], ['cricket', 0.4, 9, 24, summer], ['gust', 0.6, 9, 22]] },
    g2: { wet: 0.4, bed: [['wind', 0.7], ['leaf', 0.45]], ev: [['owl', 0.6, 12, 30], ['rustle', 0.6, 7, 18], ['creak', 0.35, 20, 44]] },
    g3: { wet: 0.4, bed: [['wind', 0.9]], ev: [['crow', 0.5, 13, 32], ['moan', 0.5, 20, 44, far], ['gust', 0.7, 8, 20]] },
    g4: { wet: 0.5, bed: [['wind', 0.85], ['cave', 0.3]], ev: [['crow', 0.45, 18, 42, far], ['pebble', 0.45, 14, 32], ['gust', 0.6, 10, 24]] },
    g5: { wet: 0.9, bed: [['cave', 0.85], ['fire', 0.4]], ev: [['steps', 0.6, 14, 34, far], ['dust', 0.6, 10, 24], ['torch', 0.6, 5, 14], ['drip', 0.4, 12, 28, far]] },
    g6: { wet: 0.85, bed: [['cave', 0.8], ['fire', 0.75]], ev: [['torch', 0.7, 4, 12], ['moan', 0.5, 20, 44, far], ['chain', 0.4, 18, 40, far]] },
    g7: { wet: 0.7, bed: [['lake', 0.85], ['cave', 0.55]], ev: [['slosh', 0.7, 5, 13], ['creak', 0.55, 11, 26], ['moan', 0.6, 14, 34, far]] },
    g7b: { wet: 0.75, bed: [['lake', 0.6], ['wind', 0.6]], ev: [['drip', 0.6, 5, 14], ['moan', 0.5, 18, 40, far], ['gust', 0.6, 10, 24]] },
    g8: { wet: 0.8, bed: [['lake', 0.7], ['cave', 0.8]], ev: [['moan', 0.75, 11, 26, far], ['slosh', 0.6, 7, 18], ['bell', 0.35, 34, 70, far]] },
    // —— 狐仙古林 ——
    f1: { wet: 0.35, bed: [['leaf', 0.65]], ev: [['cricket', 0.7, 4, 12, summer], ['nightbird', 0.65, 10, 26], ['fox', 0.35, 26, 56, far]] },
    f2: { wet: 0.35, bed: [['leaf', 0.95]], ev: [['bamboo', 0.65, 5, 14], ['rustle', 0.7, 6, 16], ['nightbird', 0.45, 18, 40, far]] },
    f3: { wet: 0.4, bed: [['stream', 0.75], ['leaf', 0.3]], ev: [['chime', 0.5, 11, 26, far], ['frog', 0.4, 15, 34, frogs], ['torch', 0.35, 14, 32, far]] },
    f4: { wet: 0.45, bed: [['leaf', 0.5], ['wind', 0.3]], ev: [['chime', 0.7, 6, 16], ['cricket', 0.55, 7, 18, summer], ['fox', 0.35, 28, 58, far]] },
    f5: { wet: 0.5, bed: [['wind', 0.45], ['fire', 0.45]], ev: [['chime', 0.8, 5, 14], ['torch', 0.5, 9, 22], ['stone', 0.4, 28, 60, far]] },
    f6: { wet: 0.45, bed: [['high', 0.85]], ev: [['gust', 0.85, 6, 16], ['chime', 0.55, 9, 22], ['fox', 0.3, 30, 62, far]] },
    f6b: { wet: 0.75, bed: [['high', 0.7], ['cave', 0.25]], ev: [['icecrack', 0.65, 8, 20], ['glint', 0.5, 11, 26], ['gust', 0.6, 9, 22]] },
    f7: { wet: 0.5, bed: [['high', 1]], ev: [['gust', 0.95, 6, 15], ['chime', 0.6, 9, 22], ['icecrack', 0.4, 20, 44, far]] },
    // —— 偃師地宮：都是機關，大小快慢不一樣 ——
    y1: { wet: 0.5, bed: [['engine', 0.6]], ev: [['ratchet', 0.75, 4, 12], ['chain', 0.5, 11, 26], ['tock', 0.45, 13, 30, far]] },
    y2: { wet: 0.6, bed: [['engine', 0.95], ['fire', 0.35]], ev: [['clunk', 0.75, 6, 15], ['ratchet', 0.55, 9, 22, far], ['torch', 0.45, 11, 26]] },
    y2b: { wet: 0.55, bed: [['fall', 0.8], ['engine', 0.4]], ev: [['slosh', 0.7, 2.5, 6], ['creak', 0.45, 11, 26], ['ratchet', 0.45, 13, 30]] },
    y3: { wet: 0.4, bed: [['fire', 0.8], ['engine', 0.4]], ev: [['anvil', 0.7, 8, 20], ['tock', 0.7, 6, 15], ['ratchet', 0.4, 16, 36]] },
    y4: { wet: 0.7, bed: [['engine', 1.15]], ev: [['clunk', 0.9, 5, 13], ['chain', 0.5, 13, 30], ['rumble', 0.5, 20, 44, far]] },
    y4b: { wet: 0.4, bed: [['engine', 0.55]], ev: [['buzz', 0.75, 3, 9], ['ratchet', 0.65, 7, 18], ['tock', 0.35, 18, 40, far]] },
    y5: { wet: 0.9, bed: [['engine', 0.85], ['cave', 0.4]], ev: [['clunk', 0.7, 10, 24, far], ['tock', 0.6, 9, 22], ['rumble', 0.55, 20, 44]] },
    // —— 孤峰劍冢 ——
    j1: { wet: 0.4, bed: [['high', 0.9]], ev: [['gust', 0.8, 7, 18], ['shimmer', 0.6, 11, 26, far]] },
    j2: { wet: 0.5, bed: [['wind', 0.8]], ev: [['swordhum', 0.7, 9, 22], ['shimmer', 0.7, 9, 22], ['gust', 0.6, 11, 26]] },
    j2b: { wet: 0.7, bed: [['lake', 0.6], ['wind', 0.45]], ev: [['drip', 0.75, 4, 12], ['swordhum', 0.6, 12, 28, far], ['icecrack', 0.35, 26, 56, far]] },
    j3: { wet: 0.55, bed: [['high', 1]], ev: [['swordhum', 0.8, 8, 20], ['gust', 0.85, 7, 17], ['shimmer', 0.6, 13, 30]] },
    j4: { wet: 0.8, bed: [['high', 0.7], ['cave', 0.5]], ev: [['swordhum', 0.9, 7, 18], ['shimmer', 0.75, 9, 22], ['moan', 0.35, 26, 56, far]] },
    j4b: { wet: 0.4, bed: [['leaf', 0.9]], ev: [['bamboo', 0.7, 5, 14], ['rustle', 0.65, 7, 18], ['shimmer', 0.45, 16, 36, far]] },
    j5: { wet: 0.9, bed: [['wind', 0.85], ['cave', 0.6]], ev: [['swordhum', 1, 6, 15], ['bell', 0.35, 34, 70, far], ['shimmer', 0.7, 11, 26]] },
    // —— 摘星台 ——
    x1: { wet: 0.7, bed: [['high', 0.75]], ev: [['glint', 0.5, 11, 26, far], ['gust', 0.6, 11, 26]] },
    x2: { wet: 0.7, bed: [['lake', 0.7], ['air', 0.4]], ev: [['glint', 0.65, 7, 18], ['slosh', 0.45, 11, 26]] },
    x2b: { wet: 1, bed: [['air', 0.85]], ev: [['glint', 0.85, 3, 9], ['shimmer', 0.5, 13, 30]] },
    x3: { wet: 0.6, bed: [['engine', 0.5], ['wind', 0.4]], ev: [['ratchet', 0.55, 6, 16], ['stone', 0.5, 20, 44], ['glint', 0.4, 13, 30, far]] },
    x4: { wet: 0.8, bed: [['engine', 0.65], ['high', 0.4]], ev: [['clunk', 0.5, 11, 26, far], ['glint', 0.65, 7, 18], ['stone', 0.45, 24, 52]] },
    x4b: { wet: 0.75, bed: [['stream', 0.35], ['air', 0.5]], ev: [['glint', 0.75, 5, 13], ['slosh', 0.35, 14, 32]] },
    x5: { wet: 1, bed: [['air', 0.8], ['engine', 0.55]], ev: [['stone', 0.6, 16, 36], ['glint', 0.7, 7, 17], ['rumble', 0.4, 28, 60, far]] },
    // —— 虎牢 ——
    h1: { wet: 0.3, bed: [['wind', 0.9], ['sand', 0.7]], ev: [['flag', 0.65, 7, 18], ['sand', 0.7, 8, 20], ['drum', 0.4, 26, 56, far]] },
    h2: { wet: 0.35, bed: [['fire', 0.85], ['wind', 0.65]], ev: [['torch', 0.7, 4, 12], ['flag', 0.55, 10, 24], ['drum', 0.45, 24, 52, far]] },
    h2b: { wet: 0.5, bed: [['fire', 0.6], ['wind', 0.6]], ev: [['gate', 0.6, 12, 28], ['chain', 0.55, 11, 26], ['sand', 0.5, 12, 28]] },
    h3: { wet: 0.35, bed: [['fire', 0.7], ['wind', 0.55]], ev: [['flag', 0.75, 5, 14], ['torch', 0.5, 8, 20], ['drum', 0.5, 20, 44, far]] },
    h4: { wet: 0.4, bed: [['wind', 0.75], ['fire', 0.6]], ev: [['drum', 0.7, 13, 28, far], ['crow', 0.4, 18, 42, far], ['flag', 0.6, 9, 22]] },
    h4b: { wet: 0.3, bed: [['sand', 0.8], ['wind', 0.7], ['fire', 0.4]], ev: [['creak', 0.65, 8, 20], ['sand', 0.6, 9, 22], ['flag', 0.4, 16, 36, far]] },
    h5: { wet: 0.5, bed: [['wind', 0.85], ['fire', 0.8]], ev: [['drum', 0.9, 9, 21, far], ['torch', 0.6, 7, 17], ['crow', 0.45, 17, 38, far]] },
    // —— 流霞仙島 ——
    w1: { wet: 0.25, bed: [['lake', 0.75]], ev: [['wave', 0.8, 4.5, 9], ['crane', 0.3, 32, 66, far]] },
    w2: { wet: 0.3, bed: [['leaf', 0.6], ['wind', 0.3]], ev: [['songbird', 0.6, 5, 14], ['rustle', 0.5, 10, 24], ['songbird', 0.45, 9, 22, far]] },
    w2b: { wet: 0.4, bed: [['fall', 1.1]], ev: [['songbird', 0.45, 11, 26, far], ['splash', 0.45, 12, 28]] },
    w3: { wet: 0.45, bed: [['lake', 0.5], ['leaf', 0.3]], ev: [['chime', 0.7, 7, 18], ['splash', 0.45, 13, 30], ['songbird', 0.4, 16, 36, far]] },
    w4: { wet: 0.6, bed: [['high', 0.7]], ev: [['stone', 0.65, 15, 34, far], ['chime', 0.5, 11, 26], ['gust', 0.55, 13, 30]] },
    w4b: { wet: 0.35, bed: [['leaf', 0.55]], ev: [['songbird', 0.65, 4, 12], ['songbird', 0.45, 8, 20, far], ['chime', 0.4, 18, 40]] },
    w5: { wet: 0.75, bed: [['high', 0.85]], ev: [['stone', 0.75, 13, 30], ['bell', 0.35, 34, 70, far], ['gust', 0.6, 11, 26]] },
    // —— 歸墟海眼 ——
    gx1: { wet: 0.6, bed: [['deep', 0.95]], ev: [['creak', 0.7, 8, 20], ['bubbles', 0.65, 6, 16], ['whale', 0.35, 30, 62, far]] },
    gx2: { wet: 0.55, bed: [['deep', 0.85], ['stream', 0.2]], ev: [['bubbles', 0.85, 2.2, 7], ['bubbles', 0.5, 5, 13, far]] },
    gx2b: { wet: 0.9, bed: [['deep', 1.05]], ev: [['whale', 0.8, 13, 30], ['bubbles', 0.5, 11, 26, far]] },
    gx3: { wet: 0.5, bed: [['deep', 0.7], ['lake', 0.6]], ev: [['whirl', 0.8, 6, 14], ['wave', 0.65, 7, 16], ['bubbles', 0.4, 14, 32]] },
    gx4: { wet: 0.7, bed: [['deep', 1.15]], ev: [['whirl', 0.95, 5, 12], ['rumble', 0.55, 16, 36, far], ['whale', 0.35, 32, 66, far]] },
    gx4b: { wet: 0.75, bed: [['deep', 0.95]], ev: [['chain', 0.75, 8, 20], ['whale', 0.6, 18, 42, far], ['bubbles', 0.6, 8, 20]] },
    gx5: { wet: 0.85, bed: [['deep', 1.2]], ev: [['whirl', 1, 5, 11], ['rumble', 0.7, 13, 30], ['whale', 0.55, 24, 52, far]] },
    // —— 鏡淵：很靜，聲音少 ——
    jy1: { wet: 1, bed: [['air', 0.7]], ev: [['crack', 0.6, 10, 24], ['glint', 0.5, 10, 24, far]] },
    jy2: { wet: 0.7, bed: [['wind', 0.65], ['air', 0.3]], ev: [['gust', 0.6, 10, 24], ['steps', 0.4, 22, 48, far], ['creak', 0.35, 24, 52, far]] },
    jy2b: { wet: 0.8, bed: [['air', 0.6]], ev: [['clapper', 0.55, 16, 36, far], ['creak', 0.55, 12, 28]] },
    jy3: { wet: 0.95, bed: [['air', 0.55], ['cave', 0.45]], ev: [['crack', 0.75, 7, 17], ['icecrack', 0.4, 17, 38, far], ['moan', 0.35, 26, 56, far]] },
    jy4: { wet: 1, bed: [['air', 0.75]], ev: [['drip', 0.7, 7, 19], ['glint', 0.55, 12, 28]] },
    jy4b: { wet: 0.6, bed: [['leaf', 0.3], ['air', 0.5]], ev: [['rustle', 0.4, 12, 28], ['glint', 0.35, 20, 44, far]] },
    jy5: { wet: 1, bed: [['air', 0.8], ['deep', 0.25]], ev: [['drip', 0.7, 9, 22], ['crack', 0.5, 17, 38, far], ['stone', 0.35, 30, 62, far]] },
    // —— 雲海天闕 ——
    yq1: { wet: 0.5, bed: [['high', 0.95]], ev: [['gust', 0.8, 7, 18], ['bell', 0.35, 34, 70, far]] },
    yq2: { wet: 0.6, bed: [['high', 0.9], ['deep', 0.35]], ev: [['gust', 0.8, 9, 22], ['rumble', 0.6, 15, 34, far]] },
    yq2b: { wet: 0.8, bed: [['wind', 0.45]], ev: [['drip', 0.95, 1.4, 2.2], ['tock', 0.4, 13, 30, far], ['chime', 0.35, 22, 48, far]] },
    yq3: { wet: 0.8, bed: [['high', 0.85]], ev: [['bell', 0.8, 20, 42], ['gust', 0.7, 9, 22]] },
    // —— 終局迴廊 ——
    jl1: { wet: 0.5, bed: [['wind', 0.55]], ev: [['creak', 0.55, 11, 26], ['chime', 0.5, 11, 26, far], ['gust', 0.5, 13, 30]] },
    jl2: { wet: 0.9, bed: [['folk', 0.4], ['air', 0.4]], ev: [['clink', 0.7, 4, 12, far], ['crowd', 0.5, 13, 30, far]] },
    jl3: { wet: 0.6, bed: [['air', 0.55]], ev: [['page', 0.75, 5, 14], ['creak', 0.45, 15, 34], ['tock', 0.35, 18, 40, far]] },
    jl4: { wet: 0.6, bed: [['air', 0.4], ['wind', 0.3]], ev: [['creak', 0.65, 10, 24], ['steps', 0.4, 24, 52, far], ['clink', 0.3, 26, 56, far]] },
    jl5: { wet: 0.9, bed: [['sand', 1], ['air', 0.5]], ev: [['sand', 0.8, 6, 15], ['glint', 0.5, 11, 26], ['moan', 0.35, 26, 56, far]] },
  });

  if (typeof window !== 'undefined') window.Amb180 = Amb180;
  Boot.onLoad(() => {
    if (typeof document === 'undefined' || Amb180.timer) return;
    Amb180.timer = setInterval(Amb180.tick, 250);
  });
})();
