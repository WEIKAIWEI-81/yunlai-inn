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
  L.d80_zen = (t, d) => { I().bell(t, U.pick([76, 79, 81]), 1.0, 0.45, d); tone(d, t, 0.6, { type: 'hollow', f0: hz(60), v: 0.05, wet: 0.6, a: 0.12 }); thump(d, t, 150, 70, 0.08, 0.18); };                   // 心定：一聲清磬，力道散掉
  L.d80_block = (t, d) => { modal(d, t, [[420, 9, 1.1], [1060, 11, 0.7]], 0.5, 0.1, 0.004); thump(d, t, 150, 70, 0.12, 0.42); nz(d, t, 0.06, { f0: 1500, q: 1.2, v: 0.14, a: 0.001, kind: 'pink' }); };   // 兵器架住

  // —— 借力反擊 ——
  L.d80_ctr = (t, d) => { whoosh(d, t, 0.1, 700, 3600, 0.22, 1.6); thump(d, t + 0.08, 170, 70, 0.1, 0.36); nz(d, t + 0.08, 0.05, { f0: 1600, q: 1.1, v: 0.2, a: 0.001, kind: 'pink' }); };
  L.d80_ctr_wok = (t, d) => { whoosh(d, t, 0.12, 400, 1800, 0.2, 1.1); clang(d, t + 0.1, 470, 0.5, 0.14, 0.3, [1, 2.3, 3.7, 5.2]); thump(d, t + 0.1, 200, 90, 0.08, 0.24); };      // 掄鍋敲回去：「咚鏘」
  L.d80_ctr_fist = (t, d) => { whoosh(d, t, 0.09, 300, 1100, 0.24, 0.9); thump(d, t + 0.07, 150, 52, 0.16, 0.5); nz(d, t + 0.07, 0.06, { type: 'bandpass', f0: 900, q: 1.2, v: 0.24, a: 0.001, kind: 'pink' }); };   // 回一拳
  L.d80_ctr_cover = (t, d) => { whoosh(d, t, 0.16, 200, 900, 0.24, 0.8); thump(d, t + 0.12, 110, 36, 0.3, 0.3); nz(d, t + 0.12, 0.2, { type: 'lowpass', f0: 600, f1: 150, v: 0.16, a: 0.003, kind: 'brown' }); };   // 借力一頂

  // —— 被動技 ——
  L.d80_ward = (t, d) => { tone(d, t, 0.32, { type: 'hollow', f0: 880, f1: 660, v: 0.05, wet: 0.55 }); [1480, 1970].forEach((f, i) => clang(d, t + i * 0.03, f, 0.5, 0.035, 0.6, [1, 2.0, 3.01])); };   // 護盾一閃
  L.d80_aura_ward = (t, d) => { tone(d, t, 0.7, { type: 'hollow', f0: 196, f1: 294, v: 0.08, wet: 0.55, a: 0.2 }); notes(d, t + 0.08, 'bell', U.pick([[72, 79], [67, 74], [69, 76]]), 0.1, 0.4); };
  L.d80_aura_crit = (t, d) => { U.pick([[88, 91, 96], [86, 91, 93], [84, 88, 93]]).forEach((m, i) => clang(d, t + i * 0.05, hz(m), 0.55, 0.05, 0.6, [1, 2.0, 3.01])); nz(d, t, 0.4, { type: 'highpass', f0: 4200, v: 0.04, a: 0.1, kind: 'grain' }); };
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
    [/^(?!.*破解).*亂了陣腳/, 's80_rout', 0.1],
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
    lavagolem: 0.62, zombieking: 1.17, blackfox: 2.21, colossus: 0.92, swordsoul: 2.45, skywolf: 1.36, halberdsoul: 1.32, xiadragon: 1.53,
    yandemon: 1.14, guiao: 1.16, qianhui: 2.79, emberwyrm: 0.88, ferrylord: 1.74, frostfox: 1.55, tianshu: 3.47, skyblade: 1.58,
    meteorhound: 1.5, wargeneral: 1.53, luanbird: 1.07, deepwhale: 1.58, wuxiang: 1.07, bellsoul: 0.98,
    shazuo: 2.34, shaci: 2.19, shalai: 2.19, sisui: 0.85, shisuilong: 2.29,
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
  const vox = (...a) => Sfx.part.vox(...a), VW = Sfx.part.VW;   // 嗓音（audio-02）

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

  // v249：有自己倒下動作的首領（art-12 的 End249），聲音照動作的第幾秒排，快轉、兩倍速都跟著走。
  //  at(第幾秒, t => …)：已經過去的就不響；from(從第幾秒, 到第幾秒, (t, 幾秒長) => …)：演到一半才開始的，從現在接著響；sub(音量)：分出來的小出口（回音跟著主出口走）
  const stage = (t, d) => ({
    at(x, fn) { const w = End249.when(x); if (w > -0.06) fn(t + Math.max(0, w)); },
    from(a, b, fn) { const p = Math.max(0, End249.when(a)), q = End249.when(b) - p; if (q > 0.08) fn(t + p, q); },
    flow(a, b, len, fn) { const k = Math.max(1, Math.round((b - a) / len * 2) - 1), n = (b - a) / (k + 1) * 2; for (let i = 0; i < k; i++) this.from(a + i * n / 2, a + i * n / 2 + n, (t, l) => fn(t, l, k > 1 ? i / (k - 1) : 0)); },   // 長的聲音（砂、水、風）分成一陣一陣疊著響，才不會後半段就沒了；fn 的第三個是第幾陣（0～1）
    sub(v) { const g = Synth.gn(v, d); g._wet = d._wet; return g; },
  });

  // ——— 頭目：每隻一段自己的死亡音效 ———
  const B = {
    // 熔岩石魔：石縫一條一條裂開，胸口的火一炸，大石頭一塊接一塊砸在地上，最後一顆頭砸在石堆上；岩漿冷掉冒出長長的蒸氣，冷下來的石頭細細地響
    lavagolem(t, d, o) {
      const { at, from } = stage(t, d);
      at(0, (t) => cry('rumble', t, d, o, { p: o.p * 0.85 }));
      from(0.04, 0.46, (t, n) => nz(d, t, n + 0.06, { type: 'bandpass', f0: 240, f1: 420, q: 0.9, v: 0.4, a: n * 0.7, kind: 'grain', rate: 0.5 }));   // 上半身順著切口磨著往下滑
      [0.05, 0.16, 0.25, 0.32, 0.38, 0.43].forEach((x, i) => at(x, (t) => crack(d, t, 0.24 + i * 0.06, 0.7 + i * 0.07)));
      at(0.5, (t) => { crack(d, t, 0.5, 0.6); thump(d, t, 92, 22, 0.8, 0.72); nz(d, t, 0.9, { type: 'lowpass', f0: 2200, f1: 110, v: 0.42, a: 0.003, kind: 'brown', wet: 0.4, drive: 'soft' }); });
      for (let i = 0; i < 18; i++) at(0.74 + i * 0.035 + rnd(0, 0.04), (t) => { const k = rnd(0, 1); stone(d, t, 150 + 480 * k, 0.58 - 0.3 * k); if (k < 0.35) thump(d, t, 88, 34, 0.2, 0.46); });
      [0.86, 1.02, 1.12].forEach((x) => at(x, (t) => splash(d, t, 0.22, 1.5)));   // 幾塊掉進岩漿
      at(1.24, (t) => { thump(d, t, 78, 26, 0.6, 0.78); crack(d, t, 0.5, 0.75); stone(d, t, 210, 0.5); });
      [1.42, 1.5, 1.62, 1.78].forEach((x, i) => at(x + rnd(0, 0.03), (t) => stone(d, t, 300 + i * 70, 0.3 - i * 0.05)));
      from(0.7, 1.9, (t, n) => nz(d, t, n, { type: 'lowpass', f0: 420, f1: 90, v: 0.3, a: 0.2, kind: 'brown', wet: 0.3 }));   // 一整堆慢慢壓實
      [0.95, 1.4, 1.9, 2.4, 2.85].forEach((x, i) => from(x, x + 0.95, (t, n) => hiss(d, t, n, 0.15 - i * 0.022, 2600 + i * 200)));
      for (let i = 0; i < 9; i++) at(1.2 + i * 0.2 + rnd(0, 0.07), (t) => bubble(d, t, rnd(70, 140), 0.22 * (1 - i / 12), 0.25));
      for (let i = 0; i < 7; i++) at(1.95 + i * 0.22 + rnd(0, 0.1), (t) => tink(d, t, rnd(1800, 3200), 0.06 * (1 - i * 0.09), 0.3));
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
    // 燼心地龍：仰起頭一聲垂死的龍吼，火順著裂縫燒遍全身；長長的身子一圈一圈滑下去，一段一段壓進岩漿裡；頭也沉下去以後咕嘟幾聲，底下那團火跳了兩下
    emberwyrm(t, d, o) {
      const { at, from, sub } = stage(t, d);
      at(0.1, (t) => cry('roar', t, d, o));
      from(0.12, 1.5, (t, n) => nz(d, t, n, { type: 'highpass', f0: 1900, v: 0.11, a: 0.12, kind: 'crackle' }));
      at(0.5, (t) => thump(d, t, 74, 26, 0.7, 0.55));
      from(0.45, 2.45, (t, n) => { nz(d, t, n, { type: 'bandpass', f0: 520, f1: 190, q: 0.8, v: 0.26, a: n * 0.3, kind: 'brown', jit: [150, 0.5] }); nz(d, t, n, { type: 'bandpass', f0: 1500, f1: 620, q: 1.1, v: 0.07, a: n * 0.35, kind: 'grain', rate: 0.6 }); });   // 鱗片磨著石頭
      [[1.06, 0.5], [1.24, 0.42], [1.5, 0.66], [2.16, 0.4]].forEach(([x, v]) => at(x, (t) => { thump(d, t, 70, 22, 0.85, v); nz(d, t, 0.7, { type: 'lowpass', f0: 1100, f1: 140, v: v * 0.62, a: 0.02, kind: 'brown', wet: 0.3 }); for (let i = 0; i < 4; i++) bubble(d, t + 0.1 + i * 0.09 + rnd(0, 0.04), rnd(60, 120), 0.16, 0.25); }));   // 一段身子壓進岩漿裡
      from(1.1, 3.3, (t, n) => hiss(d, t, n, 0.1, 2000));
      at(1.9, (t) => breath(d, t, 0.9, 420, 0.2));   // 最後一口氣
      for (let i = 0; i < 9; i++) at(2.3 + i * 0.13 + rnd(0, 0.06), (t) => bubble(d, t, rnd(60, 130), 0.19 * (1 - i / 12), 0.3));
      const h = sub(1); [[2.78, 1], [3.3, 0.66]].forEach(([x, v]) => at(x, (t) => { thump(h, t, 62, 34, 0.2, 0.5 * v); thump(h, t + 0.16, 52, 30, 0.24, 0.36 * v); }));   // 底下的火跳了兩下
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
    // 司歲：胸口的沙漏裂開，光一道一道射出來，越來越亮，整個爆開；接著是沙，流了好久。面具彈了兩下，歲簿攤開來，一聲深沉的鐘，滴答聲越走越慢，停住
    sisui(t, d, o) {
      const { at, from, sub } = stage(t, d);
      at(0.1, (t) => { crack(d, t, 0.3, 2); tink(d, t, 3600, 0.14, 0.5); });
      [0.19, 0.26, 0.32, 0.37].forEach((x, i) => at(x, (t) => tink(d, t, rnd(3000, 5200), 0.06 + i * 0.016, 0.4)));
      [0.42, 0.53, 0.64].forEach((x, i) => at(x, (t) => { whoosh(d, t, 0.3, 900 + i * 300, 4200 + i * 500, 0.2, 1.2); ping(d, t, 1046 * [1, 1.26, 1.5][i], 0.07, 0.7, 0.6); crack(d, t, 0.15, 1.8); }));   // 先射出三道
      at(0.47, (t) => { wood(d, t, 420, 0.36); crack(d, t, 0.24, 1); });   // 長杖斷成兩截
      from(0.42, 1.14, (t, n) => { tone(d, t, n + 0.05, { type: 'hollow', f0: 130, f1: 620, v: 0.2, a: n * 0.85, wet: 0.5 }); nz(d, t, n + 0.04, { type: 'bandpass', f0: 700, f1: 5200, q: 0.9, v: 0.32, a: n * 0.92, kind: 'pink', wet: 0.3 }); });   // 越來越亮
      at(1.1, (t) => metal(d, t, 620, 0.1, 0.5));   // 杖頭的月亮落地
      at(1.14, (t) => { thump(d, t, 96, 20, 1.1, 0.5); nz(d, t, 1.3, { type: 'lowpass', f0: 5200, f1: 130, v: 0.42, a: 0.002, kind: 'pink', wet: 0.6, drive: 'soft' }); if (Sfx.lib.mirror_break) Sfx.lib.mirror_break(t, sub(0.24)); I().bell(t, 84, 1.6, 0.34, d); });   // 爆開
      at(1.3, (t) => nz(d, t, 0.45, { type: 'bandpass', f0: 4200, f1: 500, q: 1, v: 0.24, a: 0.06, kind: 'pink', wet: 0.3 }));   // 光退回來
      [1.34, 1.66, 2, 2.36, 2.76, 3.2].forEach((x, i) => from(x, x + 0.95, (t, n) => { const k = 1 - i * 0.14; nz(d, t, n, { type: 'highpass', f0: 2600, v: 0.72 * k, a: n * 0.35, kind: 'grain', rate: 0.6 }); nz(d, t, n, { type: 'bandpass', f0: 1100, f1: 760, q: 0.9, v: 0.54 * k, a: n * 0.35, kind: 'grain' }); }));   // 整個人散成沙，一陣一陣地流
      for (let i = 0; i < 7; i++) at(1.55 + i * 0.11 + rnd(0, 0.06), (t) => tink(d, t, rnd(2600, 6000), 0.06, 0.5));   // 碎玻璃落地
      at(1.98, (t) => bone(d, t, 760, 0.3)); at(2.32, (t) => { bone(d, t, 880, 0.22); tink(d, t, 1900, 0.05, 0.3); });   // 面具
      [2.02, 2.1, 2.2, 2.32].forEach((x, i) => at(x, (t) => nz(d, t, 0.07, { type: 'bandpass', f0: 1500 + i * 260, q: 0.9, v: 0.24 - i * 0.04, a: 0.006, kind: 'pink' })));   // 歲簿一折一折攤開
      at(1.86, (t) => I().bell(t, 60, 2.0, 0.7, d));
      [2.5, 2.82, 3.24, 3.8].forEach((x, i) => at(x, (t) => tick(d, t, 2000, 0.16 * (1 - i * 0.14))));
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
  last: {}, lastN: 0, recent: [], now: null,   // now：最近一次倒下的聲音的出口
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
      const C = Synth.ctx, g = Snd180.out(vol), dl = Math.max(0, delay || 0);
      Death94.now = g;
      fn(C.currentTime + 0.012 + dl, g);
      Sfx.recent.push(now); Voice41.recent.push(now);   // 讓同一刻的其他聲音自己小聲一點
      setTimeout(() => Snd180.off(g), (keep + dl) * 1000 + 500);
      return true;
    } catch (e) { return false; }
  },
  // v249：點畫面跳過首領倒下的動作，還沒響完的聲音一起收掉
  hush() {
    const g = Death94.now, C = Synth.ctx; if (!g || !C) return;
    for (const q of [g, g._wet]) { q.gain.cancelScheduledValues(C.currentTime); q.gain.setTargetAtTime(0, C.currentTime, 0.05); }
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
    if (B) return Death94.play((t, g) => B(t, g, o), delay, DEATH94.BV[id] || 1, 6);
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
  MUST: { boss_in: 1, boss_ko: 1, boss_won: 1, win: 1, lose: 1, levelup: 1, fanfare: 1, dish_learn: 1, reveal: 1 },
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
    const ms = D[1] + (name === 'boss_ko' ? End249.left() * 1000 : 0);   // v249：首領自己的倒下動作演完、「擊敗」出來以後音樂才回來
    if (delay > 0.05) setTimeout(() => Snd180.lower(D[0], ms), delay * 1000); else Snd180.lower(D[0], ms);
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
Snd180.amp = (T) => { for (const k in T) { const f = Sfx.lib[k], v = T[k]; Sfx.lib[k] = (t, d) => { const g = Synth.gn(v, d); g._wet = d._wet; f(t, g); }; Sfx.lib[k].src = f.src || f; } };
Snd180.amp({ deny: 2.8, prop_paper: 5, act_harvest: 5, x_bell: 0.6, dish_learn: 0.75 });
const Act180 = {
  // 劇情裡拿出來的東西 → 聲音
  PROP: { paper: 'prop_paper', talisman: 'prop_paper', book: 'prop_paper', coin: 'prop_coin', token: 'prop_wood', cup: 'prop_cup', bowl: 'prop_cup', wine: 'prop_jar', jar: 'prop_jar',
    blade: 'prop_blade', whisk: 'prop_cloth', arrow: 'prop_wood', hammer: 'prop_wood', pole: 'prop_wood', lamp: 'prop_cloth', bundle: 'prop_cloth', flower: 'prop_cloth', herb: 'prop_cloth', fruit: 'prop_cloth',
    candy: 'prop_wood', sugar: 'prop_wood', brush: 'prop_wood', comb: 'prop_wood', shoe: 'prop_cloth', shell: 'prop_cup', mirror: 'prop_coin', leaf: 'prop_cloth', melon: 'prop_cloth', needle: 'prop_coin', bun: 'prop_cloth', plate: 'prop_cup', fur: 'prop_cloth', zbell: 'prop_coin' },
  prop(k) { return Act180.PROP[k] || 'prop_cloth'; },
  // v209：放一聲。環境音的單響（Amb180.EV）和音效庫都找得到，同名的先用環境音那一個；v 大小、dl 晚幾秒
  say(n, v, dl) {
    if (!n) return;
    if (!Amb180.EV[n]) Synth.sfx(n, dl, v); else if (dl) setTimeout(() => Amb180.cueOne(n, v), dl * 1000); else Amb180.cueOne(n, v);
  },
  // 按鈕 → 聲音（沒有列的照原本的點擊聲）
  // v209：'ui_' 開頭的只是翻頁、選項的輕響；其他的是那件事自己的聲音，後面不再加「叮」。做不做得成要等按完才知道的（冶煉、製藥、播種）寫在那一段程式裡
  BTN: { harvest: 'act_harvest', harvestAll: 'act_harvest', tab: 'ui_page', nt42: 'ui_page', dx128tab: 'ui_page', makeSub: 'ui_page', gearTab: 'ui_page', journal: 'ui_page', bestiary: 'ui_page', gallery: 'ui_page', dlgChoice: 'ui_choice', startNamed: 'ui_stamp',
    lodgerTalk: 'knock', visitorTalk: 'knock', treatDish: 'in_table', trainAttr: 'in_spar', equip: 'prop_wood', unequip: 'prop_wood', wpnSet: 'prop_blade', armSet: 'in_armor', accSet: 'in_jade', sendExp: 'in_pack', exp56use: 'potion', pill48use: 'potion', poBuy: 'in_jade', po101Cash: 'in_jade' },
  // 這件事有自己的聲音：記下時間，後面的「叮」和銅錢聲就不再加（free 看得到）；fail＝連「不行」的悶聲也不要
  did: -1e9, fail: false,
  done(n, v, dl, fail) { Act180.did = Sfx.now(); Act180.fail = !!fail; Act180.say(n, v, dl); },
  free(bad) { return Sfx.now() - Act180.did > 250 || (bad && !Act180.fail); },
  // 天亮、入夜：一天各一次。晴天雞叫和鳥叫，下雨是雨聲，下雪很安靜
  dawn() {
    const k = (G.cycle || 1) + ':' + G.day; if (Act180.dayK === k) return; Act180.dayK = k;
    Act180.say({ rain: 'day_rain', snow: 'day_snow' }[G.weather] || 'day_dawn', 1, 0.8);
  },
  dusk() { const k = (G.cycle || 1) + ':' + G.day; if (Act180.duskK === k) return; Act180.duskK = k; Act180.say('day_dusk', 1, 0.4); },   // 從外面回來會再進一次夜晚，更夫只敲一次
};

// ===== [v180inn] 營業時的聲音：客人進門、下鍋、上菜、結帳、洗碗、吊籃、打烊 =====
// 用途：作者 2026-12-22「所有相關動畫、表現、特效、動作等，如果有需添加音效的地方，請調整」。sim.js 和 inn-06 在畫面做那個動作的時候叫 InnSnd.cue
//  ・聲音都做得小；同一種隔一陣子才會再響（GAP），不管哪一種，兩聲之間至少隔 0.18 秒，客人多的時候也不會吵成一團
//  ・下鍋照菜的種類：炒菜滋啦、湯倒水、蒸的冒蒸氣、烤的劈啪、茶倒進杯子、點心揉麵
//  ・翻炒、切菜、碗筷聲、雨聲這些一直有的，跟祕境的環境音放在一起（下面 v180amb 的 inn、rain）
const InnSnd = {
  GAP: { in_stool: 3200, in_out: 4200, in_stairs: 5000, in_slam: 2500, in_huff: 3000, in_sweep: 9000, in_call: 14000, in_rattle: 6000, show_gavel: 2000, show_pipa: 2000, show_sing: 4000, show_sleeve: 1500, show_bowl: 400, show_spin: 2000, show_dart: 900, in_applause: 8000,
    inn_door: 2600, inn_fry: 1700, inn_soup: 1700, inn_steam: 1700, inn_grill: 1700, inn_tea: 1700, inn_dough: 1700, inn_plate: 1000, inn_serve: 1300, inn_coin: 1300, inn_clear: 1600, inn_lift: 2600, inn_burn: 800, inn_spill: 800, inn_close: 3000 },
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
  // v209：表演台上的人。照動作的拍點出聲（inn-01 的 Stage.props 每畫一格叫一次），但要隔幾輪才響一次，不然一整天聽下來會煩；停下來、沒在看那層樓就不響
  //  [聲音, 動作幾秒一輪, 這一輪的哪一刻, 每幾輪響一次]；陸小七每 10 秒換一套把戲
  SHOW: { ruyan: [['show_gavel', 5, 0.72, 2]], guqu: [['show_pipa', 1.6, 0.5, 7]], haire: [['show_sing', 4, 0.05, 4]], hongxiao: [['show_sleeve', 3, 0.42, 3]] },
  XQ: [['show_bowl', 2.86, 0.3, 1], ['show_spin', 5, 0.2, 1], ['show_dart', 1.6, 0.58, 1], ['show_bowl', 1.6, 0.05, 1]],
  beat: {},
  show(e, t) {
    if (!Sim.active || Sim.paused || !Sfx.on) return;
    const bow = e.act && !/^p1(57|61)_/.test(e.act), B = InnSnd.beat[e.id] || (InnSnd.beat[e.id] = {});
    if (bow) { if (!B.bow) InnSnd.cue('in_applause'); B.bow = true; return; }
    B.bow = false;
    for (const [s, P, at, every] of e.id === 'xiaoqi' ? [InnSnd.XQ[Show157.xq(t)]] : InnSnd.SHOW[e.id] || []) {
      const n = Math.floor(t / P - at), k = s + P; if (B[k] === n) continue;
      const first = B[k] == null; B[k] = n; if (!first && ((n % every) + every) % every === 0) InnSnd.cue(s);
    }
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
  LEVEL: 1.4,        // 偶爾響一下的聲音的大小（一直墊著的底看下面的 LOW）
  LOW: { inn: 0.83, out_front: 0.66, st_alley: 0.3, st_fog: 0.62, st_hill: 0.46, mk_dock: 0.67, q4: 0.36, g1: 0.52, g6: 0.66, f2: 0.7, f6b: 0.38, y3: 0.78, j2: 0.65, x4: 0.46, h2b: 0.6, w1: 0.56, w4b: 0.53, gx3: 0.73, jy5: 0.84, jl1: 0.45, rain: 0.94, out_farm: 0.66, st_yard: 0.52, st_creek: 0.64, st_peak: 0.77, river: 0.74, q5: 0.62, g2: 0.71, g7: 0.53, f3: 0.71, y4: 0.64, j2b: 0.51, x1: 0.88, x4b: 0.41, h3: 0.67, w2: 0.51, w5: 0.94, gx4: 0.43, jy2b: 0.6, jl2: 0.56, inn_day: 0.79, out_rest: 0.71, st_bake: 0.35, st_snow: 0.59, st_wood: 0.56, q1: 0.68, q6: 0.79, g3: 0.52, g7b: 0.68, f4: 0.54, y1: 0.33, y4b: 0.3, x2: 0.56, x5: 0.52, h4: 0.63, w2b: 0.83, gx1: 0.35, gx4b: 0.34, jy3: 0.46, jl3: 0.6, inn_night: 0.63, st_well: 0.31, st_race: 0.5, st_congee: 0.26, mk_gate: 0.31, q2: 0.32, q6b: 0.38, g4: 0.85, g8: 0.61, f5: 0.46, y2: 0.54, y5: 0.43, j4: 0.4, x2b: 0.6, h4b: 0.78, w3: 0.57, gx2: 0.41, gx5: 0.48, jy4: 0.6, yq2b: 0.52, jl4: 0.68, inn_up: 0.45, st_town: 0.27, st_boat: 0.47, st_house: 0.38, market: 0.62, q3: 0.81, q7: 0.52, g5: 0.44, f1: 0.5, f6: 0.77, y2b: 0.94, j4b: 0.59, x3: 0.41, h2: 0.8, h5: 0.76, w4: 0.77, gx2b: 0.31, jy1: 0.52, jy4b: 0.76, yq3: 0.93, jl5: 0.66 },           // v209b：一直墊著的底（風、水、火）每一處再乘幾倍。作者說更新後背後一直有雜聲、像風聲，所以全部降回 45y 的大小或更小；調的時候用 底聲.js 量
  UP: { inn: 0.85, st_bake: 0.79, q4: 1.65, y2b: 0.67, j2: 0.81, x1: 0.87, h4b: 0.6, yq2: 0.72, rain: 0.6, out_rest: 1, st_race: 0.62, st_house: 1.26, g8: 1.15, y3: 0.73, j2b: 1.35, x2: 1.14, h1: 0.6, h5: 0.6, w4b: 0.8, gx4: 1.41, jy3: 1.12, jl5: 0.68, inn_day: 0.8, st_well: 1.97, st_boat: 0.78, st_hill: 1.15, river: 0.74, q6: 0.72, g4: 0.86, f1: 0.85, j3: 0.68, h2: 0.6, w5: 0.81, gx4b: 1.77, yq3: 0.82, st_town: 1.27, st_fog: 0.72, q1: 0.78, q6b: 1.39, g5: 1.15, f2: 0.61, f7: 0.7, y4b: 2.14, x3: 1.4, h2b: 0.8, gx1: 1.69, gx5: 1.25, jy4b: 0.81, jl1: 1.15, inn_up: 1, st_alley: 1.75, st_creek: 0.81, st_wood: 0.76, q2: 1.88, g6: 0.74, f3: 0.76, y1: 1.93, y5: 1.3, j4b: 0.72, x4: 1.22, h3: 0.72, w2b: 0.6, gx2: 1.35, jy1: 1.15, jy5: 0.7, jl2: 0.87, out_front: 1, st_yard: 1.13, st_snow: 0.6, mk_gate: 1.2, q3: 0.75, g7: 1.39, j1: 0.77, j5: 0.67, x4b: 1.24, h4: 0.72, gx2b: 1.97, jy2: 0.6, yq1: 0.78 },            // v209：這一層另外再大或再小幾倍（量過以後讓每一層差不多大；鏡淵、終局迴廊本來就該安靜，只補一半）
  cur: null, id: null, at: null, last: {}, gap: {}, timer: 0, bufs: {},
  force: null,       // 試聽用：主控台打 Amb180.force = 'q5' 就一直放那一層，打 Amb180.force = null 恢復

  // ---------- 現在該放哪一種 ----------
  want() {
    if (typeof document === 'undefined' || Explore.headless || typeof G === 'undefined' || !G) return null;
    if (!Sfx.on || Set43.sfxLevel() <= 0 || !BGM.unlocked || BGM.hidden || Snd180.quiet()) return null;
    if (Amb180.force) return Amb180.SCENE[Amb180.force] ? Amb180.force : null;
    const ph = Game.phase, S = Stage140.S, hall = () => (Amb180.dark() ? 'inn_night' : 'inn_day');
    if (S.on && S.scene !== 'f1' && !(ph === 'explore' && Explore.run && Explore.run.battle)) { let k = Amb180.STAGE[S.scene] || S.scene; if (typeof k === 'function') k = k(); if (Amb180.SCENE[k]) return k; }
    if (ph === 'explore') {
      const r = Explore.run, f = r && !r.battle && !r.over && Explore.floorDef();
      return f && Amb180.SCENE[f.id] ? f.id : null;
    }
    if (BGM.ev) return null;                                   // 踢館、天子品評
    // v209：原本只有雨天才有聲音。白天、夜裡、樓上各一層；營業和準備的時候切到門前、後院、田地看，聲音跟著過去
    const V = S.on ? 'f1' : window.View45 ? View45.cur() : 'f1', out = { front: 'out_front', rest: 'out_rest', farm: 'out_farm', f2: 'inn_up' }[V];
    if (ph === 'business') return Sim.active ? out || 'inn' : S.on ? hall() : null;
    if (ph === 'prep') return out || hall();
    return ph === 'evening' || ph === 'night' || ph === 'ending' || (ph === 'intro' && S.on) ? hall() : null;
  },
  // v209：現在的天氣、是不是夜裡。演劇情的時候照那一場寫的（Fest197.set({ wx })、S.min），不看外面真正的天氣
  //   在祕境裡照那一層的天氣（雲海上面和仙島不跟著鎮上下雨，art-01 的 World.wx）
  wx() { const f = Game.phase === 'explore' && Explore.run && Explore.floorDef(); if (f) return World.wx(f.id); const sky = Stage140.sky(); if (sky) return sky.wx; return (!Fest197.on('floor') && Stage140.S.on && Fest197.on('wx')) || G.weather || 'sunny'; },
  dark() {
    const S = Stage140.S, ph = Game.phase, m = S.on && Number.isFinite(S.min) ? S.min : ph === 'business' ? Sim.t : ph === 'prep' ? 460 : 1260;
    return m < 330 || m >= 1110;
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
    const C = Synth.ctx, D = Amb180.SCENE[id], t = C.currentTime, lv = Amb180.LEVEL * (Amb180.UP[id] || 1);
    const A = { id, D, out: C.createGain(), wet: C.createGain(), loops: [], srcs: [], next: [] };
    A.out.gain.setValueAtTime(0, t); A.out.gain.setTargetAtTime(lv, t + 0.25, 0.9);
    A.wet.gain.setValueAtTime(0, t); A.wet.gain.setTargetAtTime((D.wet ?? 0.5) * lv, t + 0.25, 0.9);
    A.out.connect(Synth.sfxBus); A.wet.connect(Synth.verb);
    for (const [k, v, on] of D.bed || []) Amb180.BED[k](A, v * (Amb180.LOW[id] ?? 1), on || null);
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
      if (L.lull) {                                            // v209b：風吹一陣就停一段，停的時候完全沒有聲音
        if (t >= L.next) { L.up = !L.up; L.next = t + (L.up ? rnd(4, 8) : rnd(9, 22)); }
        L.g.gain.setTargetAtTime(L.up ? L.v * m * rnd(0.5, 1) : 0, t, L.up ? 1.5 : 1.9);
        if (L.f && L.up) L.f.frequency.setTargetAtTime(rnd(L.fr[0], L.fr[1]), t, 2.5);
        L.m = m; continue;
      }
      const T = rnd(L.T[0], L.T[1]);
      L.g.gain.setTargetAtTime(L.v * m * rnd(L.sw, 1), t, m === L.m ? T * 0.4 : 0.5);
      if (L.f) L.f.frequency.setTargetAtTime(rnd(L.fr[0], L.fr[1]), t, T * 0.45);
      L.m = m; L.next = t + T;
    }
    (A.D.ev || []).forEach((e, i) => {
      if (t < A.next[i]) return;
      const o = e[4] || {};
      A.next[i] = t + (o.every ? o.every() : rnd(e[2], e[3]));
      if ((o.day && Amb180.dark()) || (o.night && !Amb180.dark()) || (o.dry && /rain|snow/.test(Amb180.wx()))) return;   // v209：蟲和夜鳥晚上才叫、下雨下雪不叫
      if (o.on && !o.on()) { A.next[i] = t + 1 + Math.random(); return; }
      if (o.season && !o.season.includes(Village141.season())) return;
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
  // v209：改走自己的一條線。原本要那個地方有環境音才會響，客棧大堂寫好的十幾聲都沒出來；換場景的頭兩秒也會太小聲
  cueOne(k, v, x) {
    if (!Sfx.on || !Sfx.ready() || Snd180.quiet()) return;
    const C = Synth.ctx; let Q = Amb180.solo;
    if (!Q || Q.ctx !== C) { Q = Amb180.solo = { ctx: C, out: C.createGain(), wet: C.createGain() }; Q.out.gain.value = 1.2; Q.wet.gain.value = 0.5; Q.out.connect(Synth.sfxBus); Q.wet.connect(Synth.verb); }
    Amb180.one(Q, k, v ?? 1, x == null ? 0 : x / 160 - 1);
  },

  // ---------- 一直有的底 ----------
  // 接得起來的長雜訊：粉紅（風、水）、棕（低沉的隆隆聲）。頭尾 0.6 秒疊在一起，循環的地方沒有接縫
  buf(kind) {
    if (Amb180.bufs[kind] && Amb180.bufs[kind].sampleRate === Synth.ctx.sampleRate) return Amb180.bufs[kind];
    const C = Synth.ctx, sr = C.sampleRate, n = Math.floor(sr * 7), m = Math.floor(sr * 0.6), x = new Float32Array(n + m);
    let a = 0, b = 0, c = 0, y = 0, dc = 0;
    // v209：柴火的劈啪、沙粒也做成七秒（原本借音效的兩秒，聽久了會發現同一串一直重來）；劈啪有疏有密
    if (kind === 'crackle' || kind === 'grain') {
      const fire = kind === 'crackle', N = n + m, cnt = Math.floor((fire ? 26 : 820) * N / sr);
      for (let p = 0, at = Math.random() * N; p < cnt; p++) {
        if (!fire || Math.random() < 0.35) at = Math.random() * N; else at = (at + sr * (0.004 + Math.random() * 0.06)) % N;
        const i0 = Math.floor(at), len = fire ? 90 : 32, dec = fire ? 0.76 + Math.random() * 0.18 : 0.6 + Math.random() * 0.28;
        let e = (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.pow(Math.random(), fire ? 2.2 : 1) * 0.8);
        for (let k = 0; k < len && i0 + k < N; k++) { x[i0 + k] += e * (fire && k ? Math.random() * 0.65 + 0.35 : 1); e *= fire ? dec : -dec; }
      }
    } else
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
    g.gain.value = o.on || o.lull ? 0 : v * 0.7; g.connect(A.out); if (A.wet) g.connect(A.wet);
    const own = kind !== 'white';
    [[rate, -0.5], [rate * 1.37, 0.5]].forEach(([r, p]) => {
      const s = C.createBufferSource(); s.buffer = own ? Amb180.buf(kind) : Synth.noises[kind]; s.loop = true; s.playbackRate.value = r;
      if (C.createStereoPanner && !o.mono) { const pn = C.createStereoPanner(); pn.pan.value = p; s.connect(pn); pn.connect(fl); } else s.connect(fl);
      s.start(C.currentTime, Math.random() * (s.buffer.duration - 0.1)); A.srcs.push(s);
    });
    A.loops.push({ g, v, sw: o.sw ?? 0.45, T: o.T || [2.5, 7], f: o.fr ? fl : null, fr: o.fr, on: o.on || null, m: o.on ? -1 : 1, next: 0, lull: !!o.lull, up: Math.random() < 0.6 });
  },
  BED: {
    wind(A, v, on) { Amb180.loop(A, 'pink', 0.55, 'bandpass', 420, 0.7, v * 0.19, { fr: [240, 760], sw: 0.25, on, lull: 1 }); },                       // 山風
    high(A, v, on) { Amb180.loop(A, 'pink', 0.7, 'bandpass', 900, 1.6, v * 0.16, { fr: [560, 1500], sw: 0.15, T: [2, 6], on, lull: 1 }); Amb180.BED.wind(A, v * 0.6, on); },   // 高處的風，多一點呼嘯
    cave(A, v, on) { Amb180.loop(A, 'brown', 0.5, 'lowpass', 260, 0.7, v * 0.13, { fr: [170, 340], sw: 0.6, on }); Amb180.loop(A, 'pink', 0.4, 'bandpass', 330, 5, v * 0.13, { fr: [260, 420], sw: 0.2, on }); },   // 洞裡空空的迴響
    air(A, v, on) { Amb180.loop(A, 'pink', 0.45, 'bandpass', 620, 7, v * 0.32, { fr: [520, 760], sw: 0.15, T: [4, 9], on, lull: 1 }); },                    // 很靜的地方，一點點空氣聲
    leaf(A, v, on) { Amb180.loop(A, 'pink', 0.8, 'bandpass', 2100, 0.55, v * 0.17, { fr: [1500, 2900], sw: 0.12, T: [1.6, 5], on, lull: 1 }); },            // 樹葉、竹葉（v209：最上面那一段嘶嘶聲拿掉）
    snow(A, v, on) { Amb180.loop(A, 'pink', 0.4, 'bandpass', 330, 0.9, v * 0.24, { fr: [220, 480], sw: 0.3, T: [3, 9], on, lull: 1 }); },                  // v209：下雪天，風悶悶的，別的聲音都少了
    stream(A, v, on) { Amb180.loop(A, 'pink', 1, 'bandpass', 1000, 0.7, v * 0.12, { fr: [800, 1350], sw: 0.7, T: [0.8, 2.2], on }); Amb180.loop(A, 'pink', 0.6, 'bandpass', 380, 1, v * 0.1, { sw: 0.7, T: [1, 3], on }); },   // 流動的水
    fall(A, v, on) { Amb180.loop(A, 'pink', 0.9, 'lowpass', 2200, 0.4, v * 0.1, { fr: [1700, 2700], sw: 0.8, on }); Amb180.loop(A, 'brown', 0.8, 'lowpass', 420, 0.6, v * 0.08, { sw: 0.75, on }); },   // 瀑布
    lake(A, v, on) { Amb180.loop(A, 'pink', 0.45, 'lowpass', 520, 0.6, v * 0.17, { fr: [300, 800], sw: 0.2, T: [1.8, 4], on }); },               // 靜靜的水面拍岸
    deep(A, v, on) { Amb180.loop(A, 'brown', 0.42, 'lowpass', 330, 0.9, v * 0.16, { fr: [180, 420], sw: 0.45, T: [3, 8], on }); },               // 深水裡
    lava(A, v, on) { Amb180.loop(A, 'brown', 0.4, 'lowpass', 190, 0.8, v * 0.2, { fr: [120, 250], sw: 0.5, T: [1.6, 5], on }); Amb180.loop(A, 'brown', 0.9, 'bandpass', 430, 0.9, v * 0.12, { fr: [320, 560], sw: 0.3, T: [1, 3], on }); },   // 熔岩隆隆聲（多墊一層中頻，手機喇叭也聽得到）
    fire(A, v, on) { Amb180.loop(A, 'crackle', 0.7, 'bandpass', 1700, 0.45, v * 0.11, { fr: [1300, 2300], sw: 0.35, T: [0.6, 2], on }); Amb180.loop(A, 'pink', 0.5, 'lowpass', 460, 0.6, v * 0.11, { fr: [300, 620], sw: 0.4, T: [0.7, 2], on }); },   // 火盆、火把
    engine(A, v, on) { Amb180.loop(A, 'brown', 0.7, 'bandpass', 150, 2.4, v * 0.3, { fr: [130, 175], sw: 0.7, on }); Amb180.loop(A, 'pink', 0.35, 'bandpass', 540, 4, v * 0.12, { fr: [480, 600], sw: 0.4, on }); },   // 大機關在轉
    folk(A, v, on) { Amb180.loop(A, 'pink', 0.5, 'bandpass', 560, 1.5, v * 0.18, { fr: [420, 760], sw: 0.25, T: [0.5, 1.6], on }); Amb180.loop(A, 'pink', 0.7, 'bandpass', 1300, 2, v * 0.07, { fr: [1000, 1800], sw: 0.1, T: [0.4, 1.2], on }); },   // 遠遠一片人聲
    sand(A, v, on) { Amb180.loop(A, 'grain', 0.5, 'bandpass', 1050, 1, v * 0.33, { fr: [750, 1450], sw: 0.15, T: [1.5, 5], on }); },          // 沙子細細地刮過去
    rain(A, v, on) { Amb180.loop(A, 'pink', 0.9, 'bandpass', 1500, 0.4, v * 0.15, { fr: [1150, 1900], sw: 0.7, on }); Amb180.loop(A, 'grain', 0.7, 'bandpass', 2100, 0.6, v * 0.09, { sw: 0.5, on }); Amb180.loop(A, 'brown', 0.8, 'lowpass', 420, 0.6, v * 0.06, { sw: 0.6, on }); },   // v209：雨打在瓦上，低一點、厚一點
    pan(A, v, on) { Amb180.loop(A, 'pink', 0.95, 'bandpass', 3000, 0.7, v * 0.09, { fr: [2400, 3700], sw: 0.3, T: [0.5, 1.6], on }); Amb180.loop(A, 'crackle', 0.8, 'bandpass', 2300, 0.6, v * 0.1, { sw: 0.35, T: [0.5, 1.6], on }); },   // 鍋子裡的油
  },

  // ---------- 偶爾響一下的 ----------（[讓大小差不多的倍數, 做法]；倍數用 docs/音效總檢視-工具 量出來的）
  EV: {},

  // ---------- 每一層 ----------
  STAGE: { f2: 'inn_up', kitchen: 'inn_up', room: 'inn_up', front: 'out_front', farm: 'out_farm', rest: 'out_rest', sword_cliff: 'j3', mech_gate: 'y1', mech_gate2: 'y1', g3_creek: 'river', g3_room: 'st_house', xian_well: 'st_well', yamen: 'st_town', pawnshop: 'st_town', ye_home: 'river', sh_home: 'st_yard', moyu_hut: 'st_wood', cottage: 'st_yard',   // v209：這幾處畫的是院子，原本放的是屋裡的爐火聲
    creek_boat: 'river', arch_bridge: 'river', knoll: 'st_hill', xuan_grave: 'g1', qingya: 'st_peak', shanmen: 'st_peak', stele: 'st_creek', tianque: 'yq1', leige: 'yq2', rock_road: 'st_hill', glade: 'st_wood', lava: 'q5', hourglass_heart: 'jl5', rift_slope: 'st_hill', stele_snow: 'st_snow', creek_snow: 'st_snow', dock_snow: 'river',
    peach_bank: 'river', dragon_race: 'st_race', race_boat: 'st_boat', qiqiao: () => (Fest197.on('rain') && !Fest197.on('dry') ? 'rain' : 'st_town'), cake_shop: 'st_bake', moon_bank: 'river', autumn_peak: 'st_peak', laba_shed: 'st_congee',
    sg_path: 'st_snow', sg_rift: 'st_hill', sg_gate: 'st_town', sg_bridge: 'river',   // v238：拾光的兩條出遊
    alley_end: 'st_alley', osm_yard: 'st_yard', bell_fog: 'st_fog', muddy_creek: 'river', dragon_shed: 'river' },   // v196、v197：節日場景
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
  EV.page = [1.9, (t, d) => { const s = rnd(0.85, 1.15); nz(d, t, 0.24 * s, { type: 'bandpass', f0: 900 * s, f1: 1900 * s, v: 0.3, a: 0.09, kind: 'pink' }); nz(d, t + 0.27 * s, 0.12, { type: 'lowpass', f0: 1300, f1: 500, v: 0.26, a: 0.012, kind: 'pink' }); }];   // 翻一頁：紙慢慢掀過去，落下來
  // 火、熔岩、冰
  EV.lavablob = [0.68, (t, d) => { for (let i = int(1, 3), x = t; i > 0; i--) { tone(d, x, 0.2, { f0: rnd(70, 110), f1: rnd(150, 230), v: 0.34, a: 0.02 }); nz(d, x + 0.13, 0.22, { type: 'lowpass', f0: 700, f1: 240, v: 0.18, a: 0.01, kind: 'brown' }); x += rnd(0.22, 0.6); } }];
  EV.rumble = [0.37, (t, d) => { nz(d, t, 3.2, { type: 'lowpass', f0: 130, f1: 320, sw: 1.4, v: 0.5, a: 1.2, kind: 'brown' }); nz(d, t + 0.4, 2.2, { type: 'bandpass', f0: 380, q: 1, v: 0.14, a: 0.8, kind: 'brown' }); }];
  EV.torch = [1.7, (t, d) => { nz(d, t, 0.6, { type: 'lowpass', f0: 420, f1: 900, sw: 0.2, v: 0.2, a: 0.12, kind: 'pink' }); nz(d, t + 0.05, 0.5, { type: 'highpass', f0: 2400, v: 0.13, a: 0.05, kind: 'crackle' }); }];
  EV.icecrack = [1.2, (t, d) => { nz(d, t, 0.12, { type: 'highpass', f0: 2600, v: 0.18, a: 0.001, kind: 'crackle' }); modal(d, t, [[1150, 16, 1.1], [2700, 22, 0.8], [4700, 18, 0.4]], 0.26, 0.5, 0.004); thump(d, t, 150, 60, 0.16, 0.18); }];
  EV.crack = [4, (t, d) => I().crack(t, 1, d)];
  EV.glint = [1.3, (t, d) => { const N = [84, 86, 88, 91, 93, 96]; let x = t; for (let i = int(1, 3); i > 0; i--) { clang(d, x, Synth.hz(N[int(0, 5)]), rnd(1, 1.7), 0.05, 0.7, [1, 2.0, 3.01]); x += rnd(0.12, 0.45); } }];
  // 風、鈴、鐘、劍
  EV.gust = [1.2, (t, d) => { const T = rnd(2.6, 4.4); nz(d, t, T, { type: 'bandpass', f0: rnd(300, 420), f1: rnd(700, 1100), sw: T * 0.5, q: 1.4, v: 0.22, a: T * 0.45, kind: 'pink', wet: 0.2 }); }];
  EV.rustle = [2, (t, d) => { const T = rnd(1, 2); nz(d, t, T, { type: 'highpass', f0: 2400, f1: 3600, v: 0.1, a: T * 0.4, kind: 'pink' }); nz(d, t, T * 0.9, { type: 'bandpass', f0: 3600, q: 0.7, v: 0.07, a: T * 0.4, kind: 'grain' }); }];
  EV.chime = [1.7, (t, d) => { let x = t; for (let i = int(1, 3); i > 0; i--) { I().chime(x, 1, d); x += rnd(0.1, 0.5); } }];
  EV.stone = [0.49, (t, d) => clang(d, t, rnd(700, 860), 2.6, 0.1, 0.7, [1, 2.71, 5.1])];                                   // 遠遠一聲磬
  EV.bell = [0.27, (t, d) => { clang(d, t, 196, 3.6, 0.17, 0.7, [1, 2.0, 2.42, 3.02, 4.2]); tone(d, t, 3.2, { type: 'hollow', f0: 98, v: 0.09, a: 0.08, wet: 0.5 }); }];
  EV.shimmer = [2.6, (t, d) => I().shimmer(t, 1, d)];
  EV.swordhum = [1, (t, d) => { const f = [294, 330, 392, 440][int(0, 3)]; tone(d, t, 2.8, { type: 'hollow', f0: f, f1: f * 1.02, v: 0.09, a: 1.1, wet: 0.6 }); tone(d, t + 0.2, 2.4, { type: 'sine', f0: f * 4.02, v: 0.02, a: 1, wet: 0.7 }); }];
  EV.swordfly = [1.9, (t, d) => { whoosh(d, t, 1.1, 700, 3000, 0.13, 1.4); I().shimmer(t + 0.35, 0.9, d); }];
  EV.meteor = [2.7, (t, d) => { nz(d, t, 0.95, { type: 'bandpass', f0: 5200, f1: 1500, q: 1.6, v: 0.11, a: 0.18, kind: 'pink', wet: 0.4 }); clang(d, t + 0.1, Synth.hz(98), 0.9, 0.022, 0.8, [1, 2.0]); }];
  EV.thunder = [0.49, (t, d) => I().thunder(t + rnd(0.15, 0.5), 1, d)];
  EV.drum = [0.45, (t, d) => { const P = Math.random() < 0.5 ? [0, 0.7, 1.05] : [0, 0.5]; P.forEach((k) => { thump(d, t + k, 92, 44, 0.5, 0.4); nz(d, t + k, 0.18, { type: 'lowpass', f0: 420, v: 0.12, a: 0.004, kind: 'brown' }); }); }];
  EV.sand = [2.4, (t, d) => { let x = t; for (let i = int(2, 4); i > 0; i--) { const s = rnd(0.5, 1.1); nz(d, x, s, { type: 'bandpass', f0: rnd(1300, 1900), f1: rnd(600, 900), v: rnd(0.16, 0.3), a: s * 0.35, kind: 'grain', rate: 0.55 }); x += s * rnd(0.5, 0.9); } }];   // 沙子一小股一小股流下來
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
  // v209：補聲音時新做的，也放進來給各地方和走位表用（第一個數字由量測決定）
  const lib = (n, v) => [v, (t, d) => Sfx.lib[n](t, d)];
  Object.assign(EV, { broom: lib('in_sweep', 2), porridge: lib('st_growlbelly', 1.2), row: lib('st_row', 0.8), dragon: lib('st_dragon', 0.7), saw: lib('st_saw', 3), snoring: lib('st_snore', 2), dogs: lib('st_dog', 0.5), cat: lib('st_cat', 0.35), hoof: lib('st_hooves', 1.4), firecracker: [0.8, (t, d) => { for (let i = 0; i < 16; i++) { const x = t + i * rnd(0.05, 0.11); nz(d, x, 0.04, { type: 'bandpass', f0: rnd(600, 1300), q: 0.9, v: rnd(0.1, 0.3), a: 0.0008, kind: 'white' }); } }] });

  const far = { far: 1 }, warm = { season: [0, 1, 2] }, summer = { season: [1, 2], night: 1, dry: 1 }, frogs = { season: [0, 1], night: 1 };
  const rain = () => (Amb180.wx() === 'rain' ? 1 : 0), snow = () => (Amb180.wx() === 'snow' ? 1 : 0), calm = () => (snow() ? 0.4 : 1);
  const bird = { season: [0, 1, 2], day: 1, dry: 1, far: 1 }, nbird = { night: 1, dry: 1, far: 1 }, wet = { on: () => !!rain() };
  const diners = () => Stage140.S.ents.filter((e) => e.diner && !e.gone).length, crowdN = () => (Stage140.S.on && Stage140.S.crowd ? Stage140.S.crowd.n : 0);   // 演出來的客人、路人
  const feast = { on: () => diners() > 0 };
  const cooks = () => (Sim.workers || []).filter((w) => w.task && w.task.type === 'cook' && !w.path.length).length;
  const seated = () => (Sim.parties || []).reduce((n, p) => n + (p.table ? p.size : 0), 0);
  const eating = { on: () => !Sim.paused && (Sim.parties || []).some((p) => p.state === 'eating') };
  const cooking = { on: () => !Sim.paused && cooks() > 0 };
  const washing = { on: () => !Sim.paused && !!(Sim.dish && Sim.dish.washer && !Sim.dish.washer.path.length) };
  const paid = { on: () => !Sim.paused && !!Sim.deskHere() && seated() > 0 };
  Object.assign(Amb180.SCENE, {
    // —— 客棧 ——
    inn: { wet: 0.12, bed: [['rain', 0.45, rain]],
      ev: [['clink', 0.5, 3, 9, eating], ['chop', 0.4, 7, 18, cooking], ['toss', 0.5, 6, 15, cooking], ['dish', 0.55, 1.6, 4, washing], ['abacus', 0.35, 14, 34, paid]] },
    rain: { wet: 0.15, bed: [['rain', 0.7]], ev: [['drip', 0.5, 2, 6]] },
    // v209：還沒開門的早上（街上遠遠的人聲、鳥、掃地）、關門以後（爐火、蟲、更夫）、樓上
    inn_day: { wet: 0.15, bed: [['rain', 0.5, rain]],
      ev: [['songbird', 0.35, 9, 26, bird], ['steps', 0.7, 20, 50, far], ['broom', 0.8, 30, 75, { day: 1, dry: 1, far: 1 }], ['chime', 0.3, 26, 60, far], ['drip', 0.4, 2, 7, wet], ['clink', 0.5, 2, 7, feast]] },
    inn_night: { wet: 0.2, bed: [['rain', 0.5, rain]],
      ev: [['cricket', 0.35, 5, 16, Object.assign({ far: 1 }, summer)], ['frog', 0.3, 18, 44, Object.assign({ far: 1 }, frogs)], ['creak', 0.35, 20, 50], ['owl', 0.35, 45, 110, nbird], ['clapper', 0.35, 70, 160, { far: 1, night: 1 }], ['dogs', 0.3, 90, 220, { far: 1, night: 1 }], ['drip', 0.4, 2, 7, wet], ['clink', 0.5, 2, 7, feast]] },
    inn_up: { wet: 0.2, bed: [['rain', 0.7, rain]], ev: [['creak', 0.45, 10, 28], ['steps', 0.6, 22, 50, far], ['cricket', 0.28, 8, 22, Object.assign({ far: 1 }, summer)], ['songbird', 0.3, 14, 36, bird]] },
    // —— 劇情演出的外景 ——
    out_front: { wet: 0.3, bed: [['rain', 0.6, rain]], ev: [['cricket', 0.35, 6, 16, summer], ['chime', 0.4, 12, 30, far], ['songbird', 0.35, 8, 22, bird], ['steps', 0.45, 11, 28, { day: 1, far: 1 }]] },
    out_farm: { wet: 0.25, bed: [['rain', 0.6, rain]], ev: [['cricket', 0.4, 5, 14, summer], ['rustle', 0.3, 9, 22, { dry: 1 }], ['songbird', 0.4, 6, 18, bird], ['frog', 0.45, 10, 26, frogs]] },
    out_rest: { wet: 0.22, bed: [['stream', 0.3, () => ((G.decor.hotspring || G.decor.rockery) && !snow() ? 1 : 0)], ['rain', 0.6, rain]], ev: [['cricket', 0.4, 5, 14, summer], ['songbird', 0.4, 6, 18, bird], ['flag', 0.35, 14, 34, { day: 1, dry: 1 }], ['chop', 0.3, 40, 90, { day: 1, far: 1 }]] },
    st_well: { wet: 0.8, bed: [['cave', 0.7]], ev: [['drip', 0.8, 3, 8], ['glint', 0.4, 10, 24, far]] },
    st_town: { wet: 0.2, bed: [['folk', 0.6, () => (Amb180.dark() ? 0.3 : 1) + crowdN() / 6], ['wind', 0.3]], ev: [['steps', 0.45, 9, 24, far], ['songbird', 0.4, 14, 34, bird]] },
    // v209：節日和劇情裡原本借別處聲音的地方
    st_alley: { wet: 0.35, bed: [['wind', 0.45], ['folk', 0.3, () => (Amb180.dark() ? 0.2 : 1)]], ev: [['cricket', 0.5, 6, 16, summer], ['steps', 0.45, 13, 30, far], ['dogs', 0.35, 50, 120, { night: 1, far: 1 }], ['cat', 0.4, 40, 100, { night: 1, far: 1 }]] },
    st_yard: { wet: 0.25, bed: [['wind', 0.4], ['leaf', 0.3], ['rain', 0.6, rain], ['snow', 0.8, snow]], ev: [['songbird', 0.6, 6, 18, bird], ['cricket', 0.55, 5, 14, summer], ['creak', 0.3, 20, 46], ['rustle', 0.4, 11, 26, { dry: 1 }]] },
    st_bake: { wet: 0.15, bed: [['fire', 0.75], ['folk', 0.25]], ev: [['torch', 0.5, 7, 18], ['clunk', 0.25, 18, 40, far], ['creak', 0.3, 18, 40]] },
    st_race: { wet: 0.25, bed: [['folk', 1.5], ['lake', 0.6]], ev: [['crowd', 0.9, 4, 11], ['drum', 0.8, 3.5, 9, far], ['splash', 0.5, 6, 16], ['flag', 0.4, 9, 22]] },
    st_boat: { wet: 0.2, bed: [['stream', 0.8], ['folk', 0.8]], ev: [['row', 0.8, 1, 1, { every: () => 6.283 / (3 + 2.4 * (Fest196.pace || 1)) }], ['crowd', 0.7, 6, 14, far], ['splash', 0.4, 4, 11]] },   // 划一槳打一下鼓，快慢跟畫面上的船一樣（art-08 的 raceBack）
    st_fog: { wet: 0.7, bed: [['wind', 0.7], ['snow', 0.5]], ev: [['gust', 0.55, 9, 22], ['drip', 0.4, 8, 20, far]] },   // 重陽的濃霧：故事裡鐘還沒敲，這裡不放鐘
    st_creek: { wet: 0.4, bed: [['stream', 0.6], ['wind', 0.5]], ev: [['gust', 0.5, 11, 26], ['cricket', 0.5, 6, 16, summer], ['songbird', 0.45, 11, 28, bird]] },
    st_snow: { wet: 0.4, bed: [['snow', 1.2], ['stream', 0.12]], ev: [['gust', 0.45, 12, 30], ['drip', 0.3, 14, 34]] },
    st_congee: { wet: 0.2, bed: [['fire', 0.75], ['folk', 0.7], ['snow', 0.8, snow]], ev: [['porridge', 0.7, 1.6, 4.5], ['clink', 0.5, 4, 11], ['crowd', 0.35, 14, 32, far], ['gust', 0.35, 16, 36]] },
    st_house: { wet: 0.2, bed: [['air', 0.4], ['fire', 0.25]], ev: [['creak', 0.35, 14, 34]] },
    st_hill: { wet: 0.4, bed: [['wind', 0.7]], ev: [['gust', 0.6, 9, 22], ['cricket', 0.4, 9, 22, summer]] },
    st_peak: { wet: 0.6, bed: [['high', 0.7]], ev: [['gust', 0.6, 8, 20], ['bell', 0.4, 26, 60, far]] },
    st_wood: { wet: 0.35, bed: [['leaf', 0.7]], ev: [['rustle', 0.6, 6, 16], ['nightbird', 0.5, 14, 34, nbird], ['songbird', 0.5, 8, 22, bird], ['cricket', 0.45, 7, 18, summer]] },
    // —— 桃溪村內 ——
    mk_gate: { wet: 0.3, bed: [['wind', 0.35], ['leaf', 0.4], ['folk', 0.24, () => 1 + crowdN() / 1.5]], ev: [['dragon', 0.75, 2, 2, { every: () => 1.8, on: () => Stage140.S.on && Fest197.on('dragon') === 'run' }], ['songbird', 0.5, 9, 24, bird], ['nightbird', 0.6, 14, 34, nbird], ['cricket', 0.6, 5, 14, summer], ['rustle', 0.5, 9, 22]] },
    market: { wet: 0.15, bed: [['folk', 0.95], ['pan', 0.35]], ev: [['crowd', 0.7, 9, 22], ['clink', 0.45, 7, 18, far], ['chime', 0.35, 18, 40, far]] },
    mk_dock: { wet: 0.25, bed: [['lake', 0.95], ['folk', 0.12], ['rain', 0.45, rain]], ev: [['slosh', 0.7, 4, 11], ['creak', 0.45, 10, 24], ['rope', 0.4, 12, 28], ['splash', 0.5, 16, 38], ['songbird', 0.35, 14, 34, bird]] },
    river: { wet: 0.2, bed: [['stream', 0.8], ['leaf', 0.25]], ev: [['cricket', 0.7, 4, 12, summer], ['frog', 0.55, 8, 20, frogs], ['nightbird', 0.45, 22, 48, nbird], ['songbird', 0.5, 9, 24, bird]] },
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
    j1b: { wet: 0.6, bed: [['high', 0.85]], ev: [['chain', 0.6, 6, 15], ['shimmer', 0.65, 7, 18], ['creak', 0.5, 9, 22], ['gust', 0.8, 8, 20]] },
    j2: { wet: 0.5, bed: [['wind', 0.8]], ev: [['swordhum', 0.7, 9, 22], ['shimmer', 0.7, 9, 22], ['gust', 0.6, 11, 26]] },
    j2b: { wet: 0.7, bed: [['lake', 0.6], ['wind', 0.45]], ev: [['drip', 0.75, 4, 12], ['swordhum', 0.6, 12, 28, far], ['icecrack', 0.35, 26, 56, far]] },
    j3: { wet: 0.55, bed: [['high', 1]], ev: [['swordhum', 0.8, 8, 20], ['gust', 0.85, 7, 17], ['shimmer', 0.6, 13, 30]] },
    j4: { wet: 0.8, bed: [['high', 0.7], ['cave', 0.5]], ev: [['swordhum', 0.9, 7, 18], ['shimmer', 0.75, 9, 22], ['moan', 0.35, 26, 56, far]] },
    j4b: { wet: 0.4, bed: [['leaf', 0.9]], ev: [['bamboo', 0.7, 5, 14], ['rustle', 0.65, 7, 18], ['shimmer', 0.45, 16, 36, far]] },
    j5: { wet: 0.9, bed: [['wind', 0.85], ['cave', 0.6]], ev: [['swordhum', 1, 6, 15], ['bell', 0.35, 34, 70, far], ['shimmer', 0.7, 11, 26]] },
    // —— 摘星台 ——
    x1: { wet: 0.7, bed: [['high', 0.75]], ev: [['glint', 0.5, 11, 26, far], ['gust', 0.6, 11, 26]] },
    x1b: { wet: 0.85, bed: [['air', 0.6]], ev: [['glint', 0.55, 7, 18], ['tock', 0.45, 9, 22], ['creak', 0.35, 16, 36, far]] },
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
    jl5: { wet: 0.9, bed: [['sand', 1], ['air', 0.5]], ev: [['sand', 0.8, 6, 15], ['glint', 0.35, 14, 32], ['moan', 0.35, 26, 56, far]] },
  });
  // v235：露天的樓層下雨就聽得到雨聲；夏天的雷雨，古關上頭遠遠地打雷
  for (const id in WORLD_OUTDOOR) {
    const q = Amb180.SCENE[id], k = WORLD_OUTDOOR[id]; if (!q || !k.includes('r') || k.includes('c')) continue;
    if (!q.bed.some((b) => b[0] === 'rain')) q.bed.push(['rain', 0.45, rain]);
    if (/^h/.test(id)) q.ev.push(['thunder', 0.6, 9, 24, { season: [1], on: () => !!rain(), far: 1 }]);
  }

  if (typeof window !== 'undefined') window.Amb180 = Amb180;
  Boot.onLoad(() => {
    if (typeof document === 'undefined' || Amb180.timer) return;
    Amb180.timer = setInterval(Amb180.tick, 250);
  });
})();

// ===== [v209曲目] 合成曲各地各時候的版本：夜裡的客棧、摘星台、虎牢、二三周目的戰鬥、異種 =====
// 用途：作者 2026-12-25「把目前遊戲內的程式製作的音樂與音效清點，必要時可重置」。合成曲只有音樂鈕切到 MIDI、或 mp3 載不到的時候才放
//  ・原本夜裡的客棧放白天那首熱鬧的；摘星台借雲海天闕、虎牢借孤峰劍冢；一般戰鬥三級和異種全是同一首。這裡各有自己的編法
//  ・換配器、每一輪的變化在 audio-01 的 Synth.lap；哪裡換成哪一首在 Synth.ALT
(function () {
  if (typeof SYN_TRACKS === 'undefined') return;
  const T = SYN_TRACKS;
  // 拿一首來改：up 升幾個半音、fast 快幾倍、keep 只留哪幾段、m／a 把樂器換成 [樂器, 大小倍數, 八度]（給 null 就拿掉）、more 每段多加的伴奏、d 鑼鼓換掉或加上
  const remix = (key, o) => {
    const B = T[key], part = (list, map) => (list || []).map((x) => { if (!map || !(x[0] in map)) return x; const c = map[x[0]]; return c && [c[0], x[1] * c[1], x[2] + (c[2] || 0)].concat(x.slice(3)); }).filter(Boolean);
    return Object.assign({}, B, { do: B.do + (o.up || 0), bpm: Math.round(B.bpm * (o.fast || 1)) }, o.set, {
      S: B.S.filter((s, i) => !o.keep || o.keep.includes(i)).map((s, i) => Object.assign({}, s, { m: part(s.m, o.m), a: part(s.a, o.a).concat(i || !o.lead ? o.more || [] : []), d: Object.assign({}, s.d, o.d), hit: o.hit === null ? null : s.hit })),
    });
  };
  // 只有兩、三段的地點曲各加一段安靜的，一輪從四、五十秒變成一分多鐘。i 是插在第幾段
  const bridge = (key, i, sec) => T[key].S.splice(i, 0, sec);
  bridge('market', 1, { ch: '613 461 135 572 246 613 572 135',   // 夜市人少一點的那一頭：揚琴慢慢逛，二胡在後面
    m: [['yangqin', 0.85, 0, "3' 2' 1' 6 1'- 6-|6 5 6 1' 6---|5 3 5 6 1'- 2'-|2'--- 0 5 6 1'|2' 3' 2' 1' 6- 2'-|1' 6 5 3 6---|5 6 1' 2' 3' 2' 1' 6|5------ 0"], ['erhu', 0.4, -1, "|1'--- 6---||5'--- 2'---||3'--- 1'---||5'-------"]],
    a: [['pipa', 0.32, 1, '0---2---1---2---'], ['ruan', 0.7, 0, '0-------2-------', 'b']], d: { clap: 'x-------x-----o-', woodHi: '----o-------o---' } });
  bridge('river', 2, { ch: '613 461 135 572 613 461 572 135',   // 月亮上來，古琴問、簫在對岸答
    m: [['guqin', 0.85, 0, "6- 1'- 3'---|0--- 1'- 6-|5- 3- 5---|0--- 2'- 7-|6- 1'- 3'---|4'- 3'- 1'---|2'- 1'- 6- 5-|1'-------"], ['xiao', 0.5, 1, "|0--- 3'- 5'-||0--- 2'- 5-||0--- 6- 1'-||3-------"]],
    a: [['sheng', 0.2, 1, 'x---------------', 'c'], ['zheng', 0.3, 0, '0---------------|--------2---3---']] });
  bridge('quarry', 2, { ch: '613 461 246 3#57 613 461 572 613',   // 坑道最深的地方，只剩塤和滴水
    m: [['xun', 0.8, 0, "6,--- 1- 2-|4--- 3- 1-|2--- 1- 6,-|7,---- 0--|3--- 2- 1-|4--- 6- 4-|5-- 3 2---|6,-------"]],
    a: [['guqin', 0.45, 0, '0-------------1-|----------------'], ['qing', 0.25, 1, '----------------|----------3-----'], ['sub', 0.7, 0, '0---------------', 'b']], d: { taiko: 'o---------------|----------------', anvil: '----------------|----------------|------o---------|----------------' } });
  bridge('tomb', 2, { ch: '613 461 246 613 461 3#57 246 613',   // 神道上慢慢走：古琴一步一步，編鐘在後面
    m: [['guqin', 0.9, 0, "6,- 1- 3---|4- 3- 1---|2--- 4- 6-|3------ 0|6,- 4- 6---|#5- 7- 3'---|2'- 1'- 6- 4-|6-------"]],
    a: [['bianzhong', 0.42, 0, '0---------------|--------0-------'], ['choir', 0.22, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']], d: { taiko: 'o---------------|----------------', wood: '----------------|------------o---' } });
  bridge('fox', 2, { ch: '613 461 572 613 246 461 572 613',   // 狐火停下來，簫很遠，鋼片琴像星星
    m: [['xiao', 0.8, 1, "3'--- 2'- 1'-|6--- 1'- 2'-|5'--- 2'---|3'-------|2'--- 1'- 6-|1'--- 6- 4-|5- 6- 1'- 2'-|6-------"], ['celesta', 0.5, 1, "|0--- 6'/ 5'/ 3'/ 2'/ 1'-||0----- 3'/ 5'/ 6'||0--- 1''/ 6'/ 5'/ 3'/ 2'-||0----- 6' 3'"]],
    a: [['zheng', 0.3, 1, '0---2---3---2---'], ['sheng', 0.35, 1, 'x---------------', 'c']], d: { frame: 'o---------------' } });
  bridge('mech', 2, { ch: '26 15 26 52',   // 機關慢下來，只剩滴答和古箏
    m: [['zheng', 0.8, 0, "2/ 3/ 5/ 6/ 5- 3- 2-|1/ 2/ 3/ 5/ 3- 2- 1-|2/ 3/ 5/ 6/ 1'- 6- 5-|2-------"]],
    a: [['ruan', 0.6, 0, '0-------------1-', 'b'], ['sheng', 0.24, 1, 'x---------------', 'c']], d: { tick: 'o---o---o---o---', bangzi: '----------------|------------o---' } });
  bridge('sword', 1, { ch: '461 572 613 613 246 357 613 613',   // 雪地裡走著一個人：簫貼著地面，遠處有鼓
    m: [['xiao', 0.8, 1, "4'--- 3'- 1'-|2'--- 7- 5-|6-- 7 1'- 3'-|6------ 0|2'--- 4'- 6'-|3'--- 2'- 7-|1'-- 7 6- 3-|6-------"]],
    a: [['guqin', 0.5, -1, '0---2---3---2---|0-------2-------'], ['strings', 0.3, 0, 'x---------------', 'c']], d: { taiko: '----------------|o-----o---------' } });
  bridge('xia', 2, { ch: '461 135 246 135 461 357 246 572',   // 退潮：簫和古箏一人一句
    m: [['xiao', 0.8, 1, "1'--- 6- 4-|5--- 3---|2- 4- 6- 1'-|5-------|6- 1'- 2'- 1'-|7--- 5- 3-|2- 3- 5- 6-|5-------"], ['zheng', 0.5, 0, "|0--- 5/ 3/ 2/ 1/ 3-||0--- 1'/ 6/ 5/ 3/ 5-||0--- 7/ 5/ 3/ 2/ 3-||0--- 5/ 6/ 1'/ 2'/ 5'-"]],
    a: [['choir', 0.38, 1, 'x---------------', 'c'], ['celesta', 0.3, 2, '------3-------2-'], ['bassPluck', 0.6, 0, '0---------------', 'b']], d: { frame: 'o---------------' } });
  bridge('guixu', 1, { ch: '613 246 461 3#57 613 246 357 613',   // 打轉的水停下來，塤在很深的地方
    m: [['xun', 0.8, 0, "6--- 3---|4-- 3 2---|1--- 4- 6-|#5------ 0|6--- 1'- 7-|6- 4- 2---|7,-- 1 2- 3-|6,-------"]],
    a: [['sub', 0.9, 0, '0---------------', 'b'], ['choir', 0.3, 0, 'x---------------', 'c'], ['bianzhong', 0.38, 0, '0---------------|--------0-------']] });
  bridge('jing', 2, { ch: '613 246 135 135 613 461 613 613',   // 客棧的旋律一小節一小節倒著走回去
    m: [['fan', 0.85, 0, SYN_IM.slice().reverse().join('|')]],
    a: [['rev', 0.5, 1, '--------0-------|--------2-------'], ['huqin', 0.24, 0, 'x---------------', 'c'], ['sub', 0.6, 0, '0---------------', 'b']] });
  // 夜裡的客棧：打烊以後，同一個主題放慢，簫在樓上吹，古琴和泛音留很多空白，最後只剩幾個音
  T.inn_night = { bpm: 62, do: 62, close: 1, wet: 0.16, gain: 1.35, fx: [['chime', 4, 0.35]], S: [
    { ch: '15 63 26 15', m: [['guqin', 0.8, -1, "5- 6- 1'---|6--- 5---|3- 5- 2'---|1'-------"]], a: [['fan', 0.45, 0, '--------------0-|------0---------|----------1-----|----------------']] },
    { ch: '15 15 15 52 63 15 63 15', m: [['xiao', 0.85, 1, SYN_INN_A]], a: [['guqin', 0.5, -1, '0-------2-------|0-----------1---', 'b'], ['sheng', 0.22, 0, 'x---------------|----------------', 'c']] },
    { ch: '63 26 52 15', m: [['fan', 0.8, 0, "6--- 3---|2--- 6---|5--- 2'---|1'-------"]], a: [['guqin', 0.45, -1, '0---------------|0-------1-------', 'b']] },
    { ch: '52 63 15 52 63 15 26 15', m: [['erhu', 0.55, 0, "5--- 3- 2-|6--- 5---|3- 5- 1'- 6-|5-------|6- 1'- 2'- 1'-|5--- 3---|2- 3- 5- 6-|1'-------"]], a: [['yangqin', 0.22, 0, '0-----2-----3---|----2-------1---'], ['guqin', 0.45, -1, '0---------------', 'b']] },
    { ch: '15 15', m: [['guqin', 0.7, -1, "1'- 5- 3---|1-------"]], a: [['fan', 0.4, 1, '--------0-------|----------------']] },
  ] };
  // 摘星台：把雲海天闕抬高三度、放慢，笛子換成鋼片琴、古箏換成泛音，拿掉大鼓和齊奏那一段，像星圖慢慢轉
  T.star = remix('yunque', { up: 3, fast: 0.84, keep: [0, 1, 2, 4], hit: null, m: { dizi: ['celesta', 1.15, 0], zheng: ['yunluo', 0.7, 0], paixiao: ['fan', 1, 0] }, a: { zheng: ['celesta', 0.8, 1], huqin: ['choir', 1.1] },
    d: { taiko: '----------------' }, set: { wet: 0.34, gain: 1.75, fx: [['shimmer', 6, 0.7], ['chime', 9, 0.6]] } });
  // 虎牢：同一段蒼涼的調子降下來，古琴換成馬頭琴，城頭的大鼓一直在響，遠遠有號角
  T.hulao = remix('sword', { up: -2, fast: 1.14, m: { guqin: ['matouqin', 0.8, 1], xiao: ['erhu', 0.85, -1], erhu: ['horn', 0.9, -1] }, a: { guqin: ['ruan', 1.1, 0] }, more: [['horn', 0.22, -1, '----------------|0---------------']],
    d: { taiko: 'x-------o-----o-|x-------o---o-o-', tanggu: '----o-------o---' }, set: { wet: 0.12, fx: [['wind', 5, 0.8], ['sand', 7, 0.8]] } });
  // 二級的一般戰鬥（機關城、劍冢、摘星台、虎牢、仙島）：降小三度，馬頭琴領頭，加號角
  T.battle2 = remix('battle', { up: -3, fast: 1.05, m: { erhu: ['matouqin', 0.92, 1], dizi: ['paixiao', 1.05], suona: ['erhu', 0.8] }, more: [['horn', 0.26, -1, '0-------1-------']], d: { tanggu: 'x--x--x-x--x--x-', bangu: '--o---o-----o-oo' } });
  // 三級（海眼、鏡淵、天闕、深層）：再低一點、快一點，低沉的人聲墊底，排鼓一直滾
  T.battle3 = remix('battle', { up: -5, fast: 1.09, m: { erhu: ['suona', 0.62], suona: ['horn', 0.85], dizi: ['erhu', 0.8] }, more: [['darkChoir', 0.34, 1, 'x---------------', 'c']], d: { tanggu: 'x---x-x-x---x-x-', paigu: 'o-xo--x-o-xo-xx-', taiko: 'x-----x-x-------' } });
  // 異種：快、尖，琵琶搶在前面，小鑼和板鼓催著
  T.elite86 = remix('battle', { up: -2, fast: 1.13, m: { erhu: ['pipa', 1.1], dizi: ['suona', 0.6], suona: ['pipa', 1.15] }, more: [['stacc', 0.4, 0, '0-0-1-0-0-0-1-0-']], d: { bangu: 'x-ooo-oox-ooo-oo', sgong: '------------x---|----x-------x-x-' } });

  const area = () => (Explore.run && Explore.run.areaId) || '';
  Synth.ALT.inn = () => (Game.phase === 'evening' || Game.phase === 'night' ? 'inn_night' : null);
  Synth.ALT.yunque = () => (area() === 'star' ? 'star' : null);
  Synth.ALT.sword = () => (area() === 'hulao' ? 'hulao' : null);
})();

// ===== [v209音效] 重做常響的提示音，補上原本沒有聲音的客棧、劇情、祕境和頭目招式 =====
// 用途：作者 2026-12-25「讓人不會聽膩、不要刺耳、有沒有不符合會沒有加上音效的事件或特效或環境」
//  ・按鈕、銅錢、撿到東西這些一直響的，原本是固定兩個高音的「叮」，現在是木頭、銅錢、布包真的會有的聲音，每次的高低和節拍都不一樣
//  ・要改哪個聲音多大：Sfx.VOL（這一段最後面），是用 docs/音樂音效清點-工具-2026-12-25 量出來再調的
//  ・新聲音的名字：ui 介面、in_ 客棧、st_ 劇情演出、ex_ 祕境、bs_ 頭目招式。劇情的走位表直接寫 snd('st_dog') 就會響
(function () {
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble, notes = Sfx.notes;
  const { vox, VW, am, woodKnock, stoneClack, boneKnock, glassTink, splash, hum, fireRoar, crackle, stickSlip, grind, ratchet, clunk, thud, bellR } = Sfx.part;
  const I = () => Synth.inst, rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[int(0, a.length - 1)];
  const ev = (k, t, d) => Amb180.EV[k][1](t, d);
  // 銅錢：一枚一枚碰在一起；瓷碗：碰一下；腳步：f 越低越重，g 是踩在什麼上面（1 泥沙、0 木板）
  const coins = (d, t, n, v, gap) => { let x = t; for (let i = 0; i < n; i++) { const f = rnd(1450, 2250); modal(d, x, [[f, 110, 1], [f * 1.63, 90, 0.6], [f * 2.41, 60, 0.25]], v * rnd(0.6, 1), 0.12, 0.003); x += gap * rnd(0.5, 1.6); } return x; };
  const china = (d, t, f, v) => modal(d, t, [[f, 60, 1], [f * 2.32, 44, 0.45], [f * 3.9, 26, 0.18]], v, 0.18, 0.003);
  const step = (d, t, f, v, g) => { thump(d, t, f, f * 0.5, 0.09, v); if (g) nz(d, t + 0.01, 0.09, { type: 'bandpass', f0: 1300, q: 0.8, v: v * 0.4 * g, a: 0.012, kind: 'grain' }); else modal(d, t, [[f * 2.4, 9, 1], [f * 5.2, 9, 0.35]], v * 0.45, 0.1, 0.004); };
  const cloth = (d, t, v, l) => nz(d, t, l || 0.2, { type: 'bandpass', f0: 1100, f1: 650, q: 0.8, v, a: 0.05, kind: 'pink' });
  const pour = (d, t, dur, v) => { nz(d, t, dur, { type: 'bandpass', f0: 620, f1: 1150, q: 1.3, v, a: 0.05, kind: 'pink' }); for (let i = 0; i < dur * 13; i++) bubble(d, t + rnd(0.02, dur), rnd(420, 760) * (1 + i / 30), v * 0.65, 0.08); };
  const hammer = (d, t, v) => { modal(d, t, [[310, 11, 1.2], [760, 12, 0.7], [1700, 10, 0.25]], v, 0.15, 0.004); thump(d, t, 170, 80, 0.07, v * 0.7); };
  const pops = (d, t, dur, n, v) => { for (let i = 0; i < n; i++) { const x = t + dur * (i + rnd(-0.4, 0.4)) / n + 0.02; nz(d, x, 0.035, { type: 'bandpass', f0: rnd(700, 1500), q: 0.9, v: v * rnd(0.4, 1), a: 0.0008, kind: 'white', drive: 'soft' }); thump(d, x, 210, 90, 0.04, v * 0.4); } };   // 鞭炮
  const claps = (d, t, dur, n, v) => { for (let i = 0; i < n; i++) { const k = Math.sin((i + 1) / (n + 1) * Math.PI); nz(d, t + dur * Math.random(), 0.045, { type: 'bandpass', f0: rnd(850, 1650), q: 1.3, v: v * rnd(0.35, 0.9) * (0.5 + k * 0.5), a: 0.001, kind: 'pink' }); } };
  // 一群人一起出聲：n 個人，高低不同
  const crowd = (d, t, dur, n, v, F, F1) => { for (let i = 0; i < n; i++) { const f = i % 3 === 0 ? rnd(230, 330) : rnd(125, 200); vox(d, t + rnd(0, 0.16), dur * rnd(0.7, 1.05), { type: 'glottal', f0: f, fp: f * 1.22, pt: 0.3, f1: f * 0.9, F: F || VW.a, F1: F1 || VW.o, fs: i % 3 === 0 ? 1.15 : 1, br: 0.28, jit: 0.02, v: v * rnd(0.5, 1), a: 0.09, wet: 0.3, hold: 0.55 }); } };

  // —— 介面 ——
  L.tick = (t, d) => { const f = pick([640, 720, 810]); modal(d, t, [[f, 13, 1.1], [f * 2.35, 11, 0.3]], 0.16, 0.05, 0.004); };
  L.coin = (t, d) => { coins(d, t, int(3, 5), 0.15, 0.05); thump(d, t + 0.02, 230, 130, 0.05, 0.06); };
  L.pickup = (t, d) => { cloth(d, t, 0.09, 0.14); modal(d, t + 0.06, [[520, 12, 1], [1250, 10, 0.4]], 0.12, 0.06, 0.004); notes(d, t + 0.08, 'celesta', pick([[76, 81], [74, 79], [79, 84], [72, 79]]), 0.08, 0.5); };
  L.chime = (t, d) => notes(d, t, pick(['celesta', 'yunluo']), pick([[72, 79], [74, 81], [76, 79], [79, 76], [72, 76, 79]]), 0.09, 0.6);
  L.event = (t, d) => { I().bangzi(t, 0.35, d); notes(d, t + 0.05, 'qing', [pick([67, 69, 72, 74])], 0.1, 0.7); };
  L.learn = (t, d) => { ev('page', t, Synth.gn(0.4, d)); notes(d, t + 0.1, 'celesta', pick([[72, 76, 79], [74, 79, 81], [69, 74, 76]]), 0.1, 0.8); };
  L.floor = (t, d) => { const n = int(3, 4); for (let i = 0; i < n; i++) step(d, t + i * 0.27 * rnd(0.93, 1.07), rnd(112, 134), 0.2 * (1 - i * 0.14), 1); I().gong(t + 0.35, 0.16, d); };   // 走幾階石階，後面一聲很遠的鑼
  L.encounter = (t, d) => { const i = I(), k = int(0, 2); if (k === 0) { i.dizi(t, 69, 0.12, 0.6, d); i.dizi(t + 0.13, 75, 0.25, 0.6, d); } else if (k === 1) notes(d, t, 'pipa', [57, 63, 69, 63], 0.055, 0.7); else notes(d, t, 'dizi', [74, 68], 0.14, 0.6); i.taiko(t + (k === 1 ? 0.2 : 0), 0.6, d); if (Math.random() < 0.5) i.taiko(t + 0.22, 0.4, d); };
  L.bad = (t, d) => notes(d, t, 'pipa', pick([[62, 61], [60, 57], [64, 60], [59, 58]]), 0.13, 0.6);
  L.achv = (t, d) => { const i = I(); notes(d, t, 'zheng', pick([[72, 76, 79, 84, 88], [67, 72, 74, 79, 84], [69, 72, 76, 81, 84]]), 0.075, 1); i.bell(t + 0.38, 79, 1, 0.5, d); i.cymbal(t + 0.36, 0.35, d); };
  L.clatter = (t, d) => { thump(d, t, 210, 90, 0.07, 0.24); let x = t; for (let i = 0; i < 9; i++) { china(d, x, rnd(900, 2500), 0.24 * (1 - i * 0.07)); x += 0.02 + i * 0.014 * rnd(0.6, 1.5); } nz(d, t, 0.13, { type: 'bandpass', f0: 2300, f1: 1500, q: 0.7, v: 0.16, a: 0.001, kind: 'crackle' }); };   // 碗盤摔在地上，碎片彈開
  L.knock = (t, d) => { const n = int(2, 3), g = rnd(0.16, 0.22); for (let i = 0; i < n; i++) { modal(d, t + i * g, [[255, 11, 1.3], [590, 10, 0.8], [1180, 8, 0.3]], 0.36, 0.14, 0.005); thump(d, t + i * g, 150, 82, 0.06, 0.24); } };   // 指節敲在門板上
  L.duel = (t, d) => { I().gong(t, 0.6, d); I().taiko(t + 0.05, 0.7, d); };
  L.ui_page = (t, d) => { nz(d, t, 0.12, { type: 'bandpass', f0: 1900, f1: 3000, q: 0.8, v: 0.12, a: 0.03, kind: 'grain' }); nz(d, t + 0.08, 0.1, { type: 'bandpass', f0: 2600, f1: 1500, q: 0.8, v: 0.1, a: 0.02, kind: 'pink' }); };
  L.ui_choice = (t, d) => { modal(d, t, [[470, 16, 1.2], [1120, 14, 0.6]], 0.2, 0.1, 0.004); modal(d, t + 0.05, [[390, 14, 1]], 0.09, 0.1, 0.004); };   // 木牌翻過來
  L.ui_stamp = (t, d) => { cloth(d, t, 0.06, 0.1); thump(d, t + 0.1, 190, 86, 0.09, 0.34); modal(d, t + 0.1, [[340, 9, 1], [820, 9, 0.4]], 0.16, 0.06, 0.005); };
  L.ui_unlock = (t, d) => { clunk(d, t, { p: 1.5 }, 0.6); modal(d, t + 0.13, [[980, 40, 1], [2150, 34, 0.5]], 0.2, 0.2, 0.003); notes(d, t + 0.26, 'yunluo', pick([[67, 72, 79], [69, 76, 79], [67, 74, 76]]), 0.1, 0.8); I().taiko(t + 0.26, 0.35, d); };   // 鎖頭彈開
  L.ui_skill = (t, d) => { whoosh(d, t, 0.26, 400, 1700, 0.13, 1.2); notes(d, t + 0.1, 'zheng', pick([[67, 72, 76], [69, 74, 79], [64, 69, 74]]), 0.07, 0.6); };

  // —— 一天的時辰 ——
  const rooster = (d, t, v) => { const p = rnd(0.94, 1.06); [[0, 0.15, 470, 540], [0.2, 0.14, 560, 620], [0.4, 0.28, 640, 860], [0.67, 0.8, 850, 500]].forEach(([k, l, a, b], i) => vox(d, t + k, l, { type: 'rasp', f0: a * p, f1: b * p, F: [[880, 4, 3.6], [1650, 5, 2.2], [2700, 7, 0.5]], br: 0.12, jit: 0.02, hold: 0.62, v: v * (i > 2 ? 1 : 0.65), a: 0.025, wet: 0.45 })); };
  L.day_dawn = (t, d) => { rooster(d, t, 0.13); const x = t + 1.8; ev('songbird', x, Synth.gn(0.9, d)); ev('songbird', x + rnd(0.6, 1), Synth.gn(0.6, d)); };
  L.day_rain = (t, d) => { ev('gust', t, Synth.gn(0.7, d)); for (let i = 0; i < 4; i++) I().drip(t + 0.4 + i * rnd(0.22, 0.5), 0.6, d); };
  L.day_snow = (t, d) => { nz(d, t, 2.6, { type: 'bandpass', f0: 260, f1: 420, q: 1.6, v: 0.24, a: 1.1, kind: 'pink' }); thud(d, t + 1.5, 130, 0.16, 0.2); };   // 悶悶的風，屋簷掉下一塊雪
  L.day_dusk = (t, d) => { ev('clapper', t, d); I().gong(t + 1.15, 0.1, d); };   // 更夫：篤——篤篤

  // —— 客棧 ——
  L.in_out = (t, d) => { stickSlip(d, t, 0.22, { p: 0.7 }, 0.07); modal(d, t + 0.24, [[270, 10, 1.1], [640, 10, 0.4]], 0.14, 0.1, 0.006); };
  L.in_stool = (t, d) => { stickSlip(d, t, rnd(0.12, 0.2), { p: rnd(0.55, 0.8) }, 0.12); thump(d, t + 0.18, 170, 96, 0.05, 0.1); };
  L.in_stairs = (t, d) => { for (let i = 0; i < 4; i++) { step(d, t + i * 0.23 * rnd(0.92, 1.1), rnd(125, 150), 0.18, 0); if (i % 2) stickSlip(d, t + i * 0.23 + 0.03, 0.08, { p: 0.6 }, 0.07); } };
  L.in_slam = (t, d) => { thump(d, t, 190, 70, 0.12, 0.5); modal(d, t, [[330, 9, 1.2], [820, 9, 0.7]], 0.34, 0.12, 0.005); china(d, t + 0.03, rnd(1100, 1500), 0.16); china(d, t + 0.08, rnd(1500, 2100), 0.1); stickSlip(d, t + 0.3, 0.26, { p: 0.65 }, 0.16); };   // 拍桌子，碗跳起來，凳子往後推
  L.in_huff = (t, d) => { nz(d, t, 0.22, { type: 'lowpass', f0: 900, f1: 260, v: 0.24, a: 0.04, kind: 'pink' }); for (let i = 0; i < 4; i++) step(d, t + 0.16 + i * 0.17, 140, 0.2 * (1 - i * 0.2), 0); };
  L.in_gong = (t, d) => I().sgong(t, 0.5, d);
  L.in_spill = (t, d) => { const x = coins(d, t, 7, 0.17, 0.05); const f = rnd(1500, 1900); let g = 0.13, y = x; for (let i = 0; i < 9; i++) { modal(d, y, [[f, 90, 1], [f * 1.6, 70, 0.4]], 0.08 * (1 - i * 0.07), 0.12, 0.003); y += g; g *= 0.8; } };   // 銅錢撒了，最後一枚在桌上轉到停
  L.in_total = (t, d) => { let x = t; for (let i = int(6, 9); i > 0; i--) { I().abacus(x, 0.9, d); x += rnd(0.06, 0.15); } coins(d, x + 0.1, 4, 0.14, 0.06); };
  L.in_sweep = (t, d) => { [0, 0.42].forEach((k) => nz(d, t + k, 0.34, { type: 'bandpass', f0: rnd(1900, 2400), f1: 1200, q: 0.7, v: 0.16, a: 0.12, kind: 'grain' })); };
  L.in_applause = (t, d) => { claps(d, t, 1.4, 26, 0.12); if (Math.random() < 0.6) vox(d, t + rnd(0.1, 0.4), 0.38, { type: 'glottal', f0: rnd(170, 230), fp: 290, pt: 0.35, f1: 200, F: VW.a, F1: VW.o, br: 0.25, v: 0.12, a: 0.04, wet: 0.2 }); };
  L.in_goods = (t, d) => { coins(d, t, 3, 0.14, 0.05); cloth(d, t + 0.18, 0.12, 0.2); thump(d, t + 0.32, 150, 74, 0.1, 0.26); };
  L.in_set = (t, d) => { thump(d, t, 130, 62, 0.12, 0.36); modal(d, t, [[360, 10, 1.1], [860, 10, 0.5]], 0.2, 0.12, 0.005); };   // 家具放下
  L.in_build = (t, d) => { for (let i = 0; i < 2; i++) nz(d, t + i * 0.3, 0.26, { type: 'bandpass', f0: i ? 1000 : 1350, f1: i ? 1350 : 1000, q: 1.6, v: 0.2, a: 0.05, kind: 'grain', rate: 0.6 }); [0.7, 0.93, 1.14].forEach((k) => hammer(d, t + k, 0.32)); };   // 鋸兩下、敲三下
  L.in_upgrade = (t, d) => { hammer(d, t, 0.36); hammer(d, t + 0.26, 0.4); I().gong(t + 0.6, 0.35, d); pops(d, t + 0.62, 1.5, 26, 0.24); };   // 敲好招牌，鑼一響，放鞭炮
  L.in_forge = (t, d) => { [0, 0.34, 0.66].forEach((k, i) => { blow(d, t + k, [0.4, 0.44, 0.62][i], i > 1); clang(d, t + k, [560, 600, 640][i] * rnd(0.98, 1.02), 0.42, 0.13 + i * 0.02, 0.22, anvil); }); clang(d, t + 0.674, 880, 0.8, 0.07, 0.4, ring); nz(d, t + 1.02, 0.85, { type: 'bandpass', f0: 2300, f1: 1200, q: 0.6, v: 0.2, a: 0.03, kind: 'white' }); for (let i = 0; i < 5; i++) bubble(d, t + 1.1 + i * 0.09, rnd(260, 520), 0.08); };   // 三錘，淬水
  // v217：前兩錘跟打成的一樣，第三錘敲裂，嘶一聲冷掉（對著 Forge217.T 的時間）
  L.in_forgefail = (t, d) => { [0, 0.34].forEach((k, i) => { blow(d, t + k, 0.24 + i * 0.02); clang(d, t + k, rnd(560, 640), 0.42, 0.07 + i * 0.01, 0.22, anvil); }); t += 0.66; clang(d, t, 520, 0.2, 0.12, 0.15, [1, 2.3, 3.7]); thud(d, t + 0.02, 120, 0.3, 0.16); boneKnock(d, t + 0.04, 780, 0.2); coins(d, t + 0.2, 3, 0.1, 0.09); nz(d, t + 0.36, 0.5, { type: 'bandpass', f0: 1500, f1: 600, q: 0.7, v: 0.07, a: 0.03, kind: 'pink' }); };
  // v234：一錘一錘打（inn-06 的 Hand234）。作者 2026-12-29「打擊感希望再強一點、節奏感再強一點」：一錘是一個完整的聲音，悶的底（錘子和鐵砧的重量）加上鐵聲；連續敲得好，Hand234.snd 給 Sfx.semi，鐵聲一階一階往上
  //  in_hit0～3 天成、得手、平平、失手，in_last 最後一錘墊在底下的重響；in_beat 兩錘中間點著鐵砧打拍子（in_beatd 加一層鼓、in_beatw 半拍的木魚）；in_note／in_off／in_crown 敲完照拍子報每一錘
  //  in_good 用絕活、in_fan 拉風箱、in_quench／in_quenchbad 最後一錘加淬水
  const up = () => Math.pow(2, (Sfx.semi || 0) / 12), ring = [1, 2.0, 3.01, 4.2], anvil = [1, 2.3, 3.7, 5.2];
  const blow = (d, t, v, deep) => { thump(d, t, 168, 46, deep ? 0.21 : 0.13, v); modal(d, t, [[235, 7, 1.2], [520, 9, 0.8], [1150, 9, 0.35]], v * 0.8, 0.1, 0.006); nz(d, t, 0.03, { type: 'bandpass', f0: 2000, q: 0.7, v: v * 0.42, a: 0.0006, kind: 'white', drive: 'soft' }); };
  L.in_hit0 = (t, d) => { const p = up(); blow(d, t, 0.64, 1); clang(d, t, 600 * p, 0.42, 0.15, 0.22, anvil); clang(d, t + 0.014, 880 * p, 0.95, 0.1, 0.42, ring); clang(d, t + 0.08, 1320 * p, 0.6, 0.04, 0.4, [1, 2.0, 3.01]); };
  L.in_hit1 = (t, d) => { const p = up(); blow(d, t, 0.52); clang(d, t, 580 * p, 0.34, 0.14, 0.2, anvil); clang(d, t + 0.012, 784 * p, 0.46, 0.06, 0.3, [1, 2.0, 3.01]); };
  L.in_hit2 = (t, d) => { blow(d, t, 0.38); clang(d, t, rnd(480, 520), 0.2, 0.1, 0.14, [1, 2.3, 3.7]); };
  L.in_hit3 = (t, d) => { thud(d, t, 130, 0.36, 0.18); thump(d, t, 120, 46, 0.14, 0.32); boneKnock(d, t + 0.02, 560, 0.22); clang(d, t, 410, 0.17, 0.09, 0.1, [1, 1.7, 2.9]); };
  L.in_last = (t, d) => { thump(d, t, 104, 34, 0.42, 0.5); modal(d, t, [[150, 6, 1.4], [310, 8, 0.7]], 0.4, 0.2, 0.008); I().taiko(t, 0.7, d); I().gong(t + 0.03, 0.12, d); };
  L.in_beat = (t, d) => { const p = up(); modal(d, t, [[720 * p, 20, 1], [1690 * p, 16, 0.35]], 0.34, 0.12, 0.003); clang(d, t, 930 * p, 0.12, 0.045, 0.15, [1, 2.3]); };
  L.in_beatd = (t, d) => { L.in_beat(t, d); I().tanggu(t, 0.62, d); };
  L.in_beatw = (t, d) => woodKnock(d, t, 430, 0.5);
  L.in_note = (t, d) => { const p = up(); clang(d, t, 784 * p, 0.55, 0.075, 0.4, [1, 2.0, 3.01]); modal(d, t, [[392 * p, 14, 1]], 0.12, 0.2, 0.004); };
  L.in_off = (t, d) => { thud(d, t, 140, 0.24, 0.1); boneKnock(d, t, 480, 0.34); };
  L.in_crown = (t, d) => { notes(d, t, 'yunluo', [79, 84, 88, 91], 0.055, 0.8); I().gong(t, 0.22, d); I().taiko(t, 0.4, d); };
  for (const k of ['in_hit0', 'in_hit1', 'in_note', 'in_beat', 'in_beatd']) Sfx.tuned[k] = true;   // 有音高的，每次只差一點點
  L.in_good = (t, d) => { clang(d, t, rnd(700, 750), 0.5, 0.08, 0.3, [1, 2.0, 3.01, 4.2]); };
  L.in_fan = (t, d) => { for (let i = 0; i < 2; i++) nz(d, t + i * 0.3, 0.26, { type: 'bandpass', f0: 420, f1: 1100, q: 0.9, v: 0.2, a: 0.09, kind: 'pink' }); fireRoar(d, t + 0.2, 0.7, 0.2); };
  L.in_quench = (t, d) => { blow(d, t, 0.64, 1); clang(d, t, rnd(580, 620), 0.42, 0.16, 0.22, anvil); clang(d, t + 0.014, 880, 0.8, 0.07, 0.4, ring); nz(d, t + 0.46, 0.85, { type: 'bandpass', f0: 2300, f1: 1200, q: 0.6, v: 0.2, a: 0.03, kind: 'white' }); for (let i = 0; i < 5; i++) bubble(d, t + 0.54 + i * 0.09, rnd(260, 520), 0.08); };
  L.in_quenchbad = (t, d) => { clang(d, t, 520, 0.2, 0.12, 0.15, [1, 2.3, 3.7]); thud(d, t + 0.02, 120, 0.36, 0.18); boneKnock(d, t + 0.04, 780, 0.2); coins(d, t + 0.2, 3, 0.1, 0.09); nz(d, t + 0.46, 0.5, { type: 'bandpass', f0: 1500, f1: 600, q: 0.7, v: 0.07, a: 0.03, kind: 'pink' }); };
  L.in_furnace = (t, d) => { for (let i = 0; i < 4; i++) { stoneClack(d, t + i * 0.16, rnd(420, 640), 0.2); thump(d, t + i * 0.16, 130, 70, 0.07, 0.24); } fireRoar(d, t + 0.72, 1, 0.24); };
  L.in_brew = (t, d) => { for (let i = 0; i < 3; i++) { stoneClack(d, t + i * 0.27, rnd(620, 760), 0.17); nz(d, t + i * 0.27 + 0.04, 0.16, { type: 'bandpass', f0: 1100, q: 1, v: 0.11, a: 0.03, kind: 'grain' }); } pour(d, t + 0.9, 0.4, 0.08); modal(d, t + 1.4, [[640, 14, 1.2], [1500, 10, 0.4]], 0.16, 0.08, 0.004); };   // 搗藥、倒進瓶子、塞上
  L.in_cookfail = (t, d) => { thump(d, t, 180, 60, 0.18, 0.42); nz(d, t, 0.5, { type: 'lowpass', f0: 900, f1: 240, v: 0.26, a: 0.01, kind: 'brown' }); nz(d, t + 0.08, 0.8, { type: 'bandpass', f0: 1700, f1: 800, q: 0.7, v: 0.1, a: 0.08, kind: 'pink' }); bubble(d, t + 0.24, 210, 0.16); bubble(d, t + 0.46, 170, 0.12); };   // 「噗」，冒煙
  L.in_dig = (t, d) => { L.act_plant(t, d); clunk(d, t + 0.52, { p: 1.3 }, 0.6); };   // 鏟子碰到硬的東西
  L.in_pack = (t, d) => { cloth(d, t, 0.15, 0.24); modal(d, t + 0.2, [[820, 20, 1], [1900, 16, 0.4]], 0.09, 0.08, 0.004); for (let i = 0; i < 4; i++) step(d, t + 0.4 + i * 0.3, 128, 0.2 * (1 - i * 0.2), 1); };   // 背上包袱走遠
  L.in_table = (t, d) => { china(d, t, rnd(850, 1050), 0.18); thump(d, t, 200, 120, 0.05, 0.12); [0.2, 0.27].forEach((k) => modal(d, t + k, [[1350, 14, 1], [2700, 10, 0.3]], 0.09, 0.06, 0.003)); };   // 放碗、擺筷子
  L.in_spar = (t, d) => { let x = t; for (let i = 0; i < 3; i++) { whoosh(d, x, 0.09, 400, 1500, 0.12, 1.2); modal(d, x + 0.08, [[rnd(560, 760), 16, 1.2], [rnd(1300, 1700), 14, 0.6]], 0.3, 0.12, 0.004); x += rnd(0.22, 0.34); } };   // 木劍
  L.in_armor = (t, d) => { cloth(d, t, 0.13, 0.2); for (let i = 0; i < 4; i++) modal(d, t + 0.07 + i * 0.04 * rnd(0.7, 1.3), [[rnd(700, 1100), 26, 1], [rnd(1800, 2500), 22, 0.4]], 0.11, 0.1, 0.003); };
  L.in_jade = (t, d) => { modal(d, t, [[rnd(1050, 1300), 70, 1], [2700, 50, 0.35]], 0.13, 0.25, 0.003); modal(d, t + 0.09, [[rnd(1300, 1600), 60, 1]], 0.07, 0.25, 0.003); };
  L.in_rattle = (t, d) => { cloth(d, t, 0.1, 0.18); let x = t + 0.16; for (let i = 0; i < 7; i++) { thump(d, x, i % 2 ? 330 : 280, 190, 0.05, 0.16); modal(d, x, [[i % 2 ? 900 : 760, 12, 1]], 0.09, 0.08, 0.003); x += rnd(0.07, 0.1); } };   // 撥浪鼓
  L.in_banquet = (t, d) => { const i = I(); [0, 0.2, 0.3, 0.5].forEach((k) => i.taiko(t + k, 0.45, d)); [0, 0.3].forEach((k) => i.nao(t + k, 0.35, d)); i.luo(t + 0.5, 0.4, d); };
  L.in_call = (t, d) => { const f = rnd(150, 230); vox(d, t, 0.24, { type: 'glottal', f0: f, f1: f * 1.25, F: VW.e, F1: VW.a, br: 0.2, v: 0.16, a: 0.03, wet: 0.2 }); vox(d, t + 0.28, 0.6, { type: 'glottal', f0: f * 1.35, f1: f * 1.05, F: VW.a, F1: VW.o, br: 0.2, v: 0.16, a: 0.04, wet: 0.25, hold: 0.6, vib: [5, 0.012, 0.2] }); };   // 門口吆喝
  L.in_doorbang = (t, d) => { thump(d, t, 130, 44, 0.3, 0.7); modal(d, t, [[190, 8, 1.3], [450, 9, 0.9], [1050, 9, 0.4]], 0.6, 0.25, 0.008); modal(d, t + 0.26, [[230, 9, 1], [540, 9, 0.5]], 0.24, 0.2, 0.006); stickSlip(d, t + 0.34, 0.3, { p: 0.6 }, 0.1); };   // 門被撞開，彈回來

  // —— 表演台 ——
  L.show_gavel = (t, d) => { modal(d, t, [[430, 10, 1.3], [1050, 10, 0.9], [2300, 8, 0.4]], 0.5, 0.16, 0.004); thump(d, t, 230, 110, 0.05, 0.3); };
  L.show_pipa = (t, d) => { const P = pick([[69, 72, 74], [74, 72, 69, 67], [76, 74, 72], [67, 69, 74, 76], [62, 69, 74]]); notes(d, t, 'pipa', P, pick([0.16, 0.2, 0.12]), 0.55); };
  const SONG = [[69, 72, 74, 72], [74, 72, 69, 67], [67, 69, 72, 69], [76, 74, 72, 74]];
  L.show_sing = (t, d) => { let x = t; pick(SONG).forEach((m, i, a) => { const l = i === a.length - 1 ? 1.1 : rnd(0.42, 0.6), f = Synth.hz(m - 2); vox(d, x, l + 0.12, { type: 'glottal', f0: f, f1: f * (i % 2 ? 0.99 : 1.01), F: i % 2 ? VW.o : VW.a, F1: VW.u, fs: 1.15, br: 0.2, vib: [5.2, 0.013, 0.16], v: 0.13, a: 0.09, wet: 0.5, hold: 0.7 }); x += l; }); };
  L.show_sleeve = (t, d) => { whoosh(d, t, 0.42, 380, 1300, 0.16, 0.9); nz(d, t + 0.32, 0.2, { type: 'lowpass', f0: 900, f1: 300, v: 0.12, a: 0.02, kind: 'pink' }); I().bangu(t + 0.34, 0.25, d); };
  L.show_bowl = (t, d) => { china(d, t, rnd(880, 1200), 0.2); };
  L.show_spin = (t, d) => am(d, t, 0.9, { noise: 1, kind: 'pink', f: 900, rate: 11, rate1: 14, v: 0.14, a: 0.2 });
  L.show_dart = (t, d) => { whoosh(d, t, 0.13, 900, 2600, 0.17, 2); modal(d, t + 0.13, [[360, 12, 1.2], [930, 12, 0.7]], 0.32, 0.1, 0.004); thump(d, t + 0.13, 210, 100, 0.05, 0.2); };

  // —— 劇情演出：鳥獸、人聲 ——
  L.st_rooster = (t, d) => rooster(d, t, 0.16);
  const bark = (d, t, f, v) => vox(d, t, 0.15, { type: 'rasp', f0: f, fp: f * 1.55, pt: 0.3, f1: f * 0.75, F: VW.a, F1: VW.o, fs: 1.1, subh: 0.25, br: 0.35, puff: 0.12, jit: 0.04, v, a: 0.008, wet: 0.35, drive: 'soft' });
  L.st_dog = (t, d) => { let x = t; for (let i = 0; i < int(2, 3); i++) { bark(d, x, 225, 0.2); x += rnd(0.24, 0.34); } x = t + rnd(0.5, 0.8); for (let i = 0; i < int(2, 4); i++) { bark(d, x, 330, 0.08); x += rnd(0.2, 0.3); } };   // 近的一隻、遠的一隻
  L.st_cat = (t, d) => { const f = rnd(470, 560); vox(d, t, 0.62, { type: 'reed', f0: f, fp: f * 1.4, pt: 0.35, f1: f * 0.8, F: VW.i, F1: VW.a, fs: 1.2, ft: 0.5, br: 0.12, v: 0.12, a: 0.07, wet: 0.25, hold: 0.55 }); };
  L.st_horse = (t, d) => { Voice41.lib.VOX.neigh.cry(t, d, { p: rnd(0.92, 1.04), s: 1, v: 1, sub: '' }); };
  const hoof = (d, t, v) => { modal(d, t, [[rnd(560, 700), 13, 1.2], [rnd(1250, 1500), 11, 0.5]], v, 0.14, 0.004); thump(d, t, 160, 86, 0.05, v * 0.7); };
  L.st_hooves = (t, d) => { let x = t, g = 0.13; for (let i = 0; i < 12; i++) { hoof(d, x, 0.08 + 0.2 * Math.min(1, i / 7)); x += i % 4 === 3 ? g * 1.8 : g; if (i > 6) g *= 1.12; } };   // 由遠到近，勒住
  L.st_cart = (t, d) => { L.st_hooves(t, d); nz(d, t, 2.4, { type: 'lowpass', f0: 420, f1: 300, v: 0.24, a: 0.9, kind: 'brown' }); for (let i = 0; i < 5; i++) stickSlip(d, t + 0.3 + i * 0.42, 0.12, { p: 0.6 }, 0.07); };
  L.st_camel = (t, d) => { let x = t; for (let i = 0; i < 7; i++) { const f = i % 3 === 1 ? 560 : 430; modal(d, x, [[f, 46, 1.2], [f * 2.1, 40, 0.6], [f * 3.4, 30, 0.25]], rnd(0.14, 0.24), 0.3, 0.004); x += rnd(0.22, 0.42); } };
  L.st_baby = (t, d) => { let x = t; for (let i = 0; i < 3; i++) { const f = rnd(400, 450), l = rnd(0.55, 0.8); vox(d, x, l, { type: 'reed', f0: f, fp: f * 1.3, pt: 0.25, f1: f * 0.85, F: VW.a, F1: VW.e, fs: 1.25, br: 0.2, jit: 0.025, vib: [6, 0.02, 0.1], v: 0.12, a: 0.04, wet: 0.4, hold: 0.6 }); x += l + 0.12; nz(d, x, 0.16, { type: 'bandpass', f0: 1200, f1: 1700, q: 1.2, v: 0.05, a: 0.08, kind: 'pink' }); x += 0.2; } };
  L.st_sob = (t, d) => { let x = t; for (let i = 0; i < 4; i++) { const f = rnd(300, 360); vox(d, x, i % 2 ? 0.5 : 0.22, { type: 'hollow', f0: f, fp: f * 1.12, pt: 0.3, f1: f * 0.8, F: VW.u, F1: VW.o, fs: 1.1, br: 0.5, jit: 0.02, v: 0.1, a: 0.04, wet: 0.65 }); x += i % 2 ? 0.75 : 0.3; } };
  L.st_sniff = (t, d) => { [0, 0.24].forEach((k, i) => nz(d, t + k, 0.13 + i * 0.05, { type: 'bandpass', f0: 900, f1: 1500, q: 1.4, v: 0.1, a: 0.05, kind: 'pink' })); };
  L.st_snore = (t, d) => { am(d, t, 0.85, { type: 'rasp', f0: 62, f: 520, rate: 24, v: 0.16, a: 0.4 }); nz(d, t + 1.05, 0.6, { type: 'bandpass', f0: 800, f1: 500, q: 1.2, v: 0.07, a: 0.2, kind: 'pink' }); };
  L.cheer = (t, d) => { crowd(d, t, 1.2, 8, 0.1); claps(d, t + 0.25, 1.5, 24, 0.09); };
  L.st_laugh = (t, d) => { const f = rnd(150, 210); for (let i = 0; i < 5; i++) vox(d, t + i * 0.16, 0.12, { type: 'glottal', f0: f * (1.25 - i * 0.05), f1: f, F: VW.a, br: 0.45, puff: 0.08, v: 0.13 * (1 - i * 0.12), a: 0.01, wet: 0.2 }); };
  L.st_growlbelly = (t, d) => { for (let i = 0; i < 6; i++) bubble(d, t + i * 0.08 * rnd(0.7, 1.4), rnd(110, 190), 0.2); am(d, t, 0.6, { type: 'rasp', f0: 74, f1: 58, f: 420, rate: 17, v: 0.1, a: 0.1 }); };
  // —— 劇情演出：東西、動作 ——
  L.st_dragon = (t, d) => { const i = I(); [0, 0.18, 0.36, 0.45, 0.54, 0.9, 1.08, 1.26, 1.35, 1.44].forEach((k, n) => i.tanggu(t + k, n % 5 === 0 ? 0.7 : 0.45, d)); [0, 0.36, 0.9, 1.26].forEach((k) => i.nao(t + k, 0.3, d)); i.luo(t + 0.54, 0.35, d); i.luo(t + 1.44, 0.4, d); };   // 舞龍的鑼鼓
  L.st_row = (t, d) => { I().taiko(t, 0.5, d); stickSlip(d, t + 0.05, 0.14, { p: 0.7 }, 0.06); nz(d, t + 0.12, 0.42, { type: 'bandpass', f0: 520, f1: 1100, q: 0.8, v: 0.18, a: 0.1, kind: 'pink' }); for (let i = 0; i < 3; i++) bubble(d, t + rnd(0.25, 0.5), rnd(380, 700), 0.06, 0.1); };   // 鼓一下、划一槳
  L.st_sedan = (t, d) => { for (let i = 0; i < 4; i++) { stickSlip(d, t + i * 0.36, 0.16, { p: 0.75 }, 0.09); step(d, t + i * 0.36 + 0.1, 130, 0.14, 1); } thud(d, t + 1.55, 140, 0.26, 0.14); };
  L.st_woodfish = (t, d) => { [0, 0.52, 1.04].forEach((k) => modal(d, t + k, [[590, 26, 1.3], [1270, 18, 0.4]], 0.3, 0.3, 0.005)); };
  L.st_pour = (t, d) => { pour(d, t, 0.75, 0.09); china(d, t + 0.85, rnd(1300, 1600), 0.09); };
  L.st_write = (t, d) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.22 * rnd(0.85, 1.2), rnd(0.12, 0.22), { type: 'bandpass', f0: rnd(1500, 2100), f1: rnd(1100, 1500), q: 0.9, v: 0.09, a: 0.04, kind: 'grain' }); };
  L.st_erhu = (t, d) => notes(d, t, 'erhu', pick([[69, 72, 74, 69], [74, 72, 69, 67], [67, 69, 72, 74]]), 0.34, 0.5);
  L.st_yunlai = (t, d) => { const M = [69, 72, 74, 76, 74, 72, 69, 67], T = [0, 0.32, 0.64, 0.8, 1.12, 1.44, 1.76, 2.08]; M.forEach((m, i) => I().pipa(t + T[i], m, i === 7 ? 1.4 : 0.4, 0.6, d)); };   // 琵琶彈一句「雲來」
  L.st_leaf = (t, d) => { const f = rnd(980, 1120); tone(d, t, 0.34, { type: 'reed', f0: f, f1: f * 1.12, v: 0.05, lp: 2400, a: 0.03, jit: [0.02, 0.8] }); nz(d, t, 0.3, { type: 'bandpass', f0: f * 1.5, q: 2, v: 0.06, a: 0.03, kind: 'pink' }); };
  L.st_saw = (t, d) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.3, 0.26, { type: 'bandpass', f0: i % 2 ? 950 : 1300, f1: i % 2 ? 1300 : 950, q: 1.6, v: 0.22, a: 0.05, kind: 'grain', rate: 0.6 }); };
  L.st_leaves = (t, d) => { ev('rustle', t, Synth.gn(2.2, d)); thump(d, t, 170, 90, 0.07, 0.16); };
  L.st_rub = (t, d) => { [0, 0.2, 0.4].forEach((k, i) => nz(d, t + k, 0.17, { type: 'bandpass', f0: i % 2 ? 900 : 1300, q: 0.8, v: 0.12, a: 0.06, kind: 'pink' })); };
  L.st_stir = (t, d) => { [0, 0.34].forEach((k, i) => { stickSlip(d, t + k, 0.2, { p: 1.5 }, 0.035); nz(d, t + k, 0.24, { type: 'bandpass', f0: i ? 1500 : 1100, f1: i ? 1000 : 1600, q: 1.2, v: 0.07, a: 0.08, kind: 'pink' }); }); for (let i = 0; i < 4; i++) bubble(d, t + rnd(0.05, 0.6), rnd(260, 480), 0.06, 0.09); };   // 湯勺在鍋裡攪
  L.st_pan = (t, d) => { for (let i = 0; i < 3; i++) clang(d, t + i * rnd(0.15, 0.2), rnd(500, 620), 0.18, 0.07, 0.12, [1, 2.28, 3.65]); };   // 鍋鏟敲鍋邊
  L.open = (t, d) => { [0, 0.24].forEach((k) => { modal(d, t + k, [[rnd(250, 290), 9, 1.3], [640, 10, 0.7], [1300, 8, 0.25]], 0.24, 0.2, 0.008); thump(d, t + k, 130, 62, 0.11, 0.2); }); stickSlip(d, t + 0.52, 0.4, { p: 0.75 }, 0.08); clang(d, t + 0.95, pick([392, 440]), 1.5, 0.045, 0.5, [1, 2.0, 2.76]); notes(d, t + 1.0, 'celesta', pick([[72, 79], [74, 79], [76, 81]]), 0.14, 0.35); };   // 卸門板、推開門，門邊的磬響一聲
  L.skill = (t, d) => { whoosh(d, t, 0.32, 420, 1700, 0.18, 1.1); notes(d, t + 0.12, 'celesta', [pick([72, 74, 76])], 0.1, 0.4); };
  L.ex_lure = (t, d) => { china(d, t, 760, 0.16); thump(d, t, 170, 100, 0.06, 0.12); L.ex_growl(t + 1.1, Synth.gn(0.6, d)); };   // 盤子放到地上，遠處有東西低低地哼了一聲
  L.st_boom = (t, d) => { thump(d, t, 110, 40, 0.3, 0.34); nz(d, t, 0.4, { type: 'lowpass', f0: 420, f1: 130, v: 0.24, a: 0.01, kind: 'brown' }); };   // 輕輕一震
  L.st_floorboom = (t, d) => { thump(d, t, 140, 62, 0.16, 0.36); modal(d, t, [[210, 9, 1.2], [480, 9, 0.5]], 0.24, 0.12, 0.006); };
  L.st_well = (t, d) => { nz(d, t, 1.4, { type: 'lowpass', f0: 260, f1: 900, sw: 0.6, v: 0.34, a: 0.4, kind: 'brown', wet: 0.4 }); for (let i = 0; i < 10; i++) bubble(d, t + rnd(0.1, 1.1), rnd(180, 620), 0.12, 0.35); [0.2, 0.55, 0.85].forEach((k) => modal(d, t + k, [[240, 9, 1.2], [560, 9, 0.5]], 0.24, 0.4, 0.006)); };   // 井水翻上來，拍著井欄
  L.st_geyser = (t, d) => { L.st_well(t, d); nz(d, t + 0.1, 1.2, { type: 'bandpass', f0: 500, f1: 1700, sw: 0.4, q: 0.7, v: 0.3, a: 0.14, kind: 'pink', wet: 0.35 }); splash(d, t + 0.7, 0.3, 1.5); };
  L.st_skyrip = (t, d) => { nz(d, t, 2, { type: 'lowpass', f0: 130, f1: 420, sw: 1.2, v: 0.4, a: 0.8, kind: 'brown', wet: 0.4 }); tone(d, t + 0.2, 1.8, { type: 'hollow', f0: 110, f1: 147, v: 0.12, a: 0.7, wet: 0.6 }); modal(d, t + 0.05, [[300, 10, 1], [830, 12, 0.6], [1700, 12, 0.3]], 0.26, 0.5, 0.006); };   // 天裂開
  L.st_woodcrack = (t, d) => { modal(d, t, [[700, 10, 1.2], [1500, 10, 0.8], [2600, 8, 0.3]], 0.4, 0.16, 0.003); nz(d, t, 0.06, { type: 'bandpass', f0: 1700, q: 0.8, v: 0.22, a: 0.0008, kind: 'crackle' }); };
  L.st_sign = (t, d) => { ev('gust', t, Synth.gn(1.4, d)); for (let i = 0; i < 4; i++) { modal(d, t + 0.7 + i * rnd(0.26, 0.42), [[380, 12, 1.1], [900, 10, 0.5]], 0.2, 0.15, 0.005); } };   // 風把招牌吹得哐哐響
  L.st_bowstring = (t, d) => { tone(d, t, 1, { type: 'glottal', f0: 147, f1: 142, v: 0.24, lp: 900, a: 0.003, wet: 0.2 }); modal(d, t, [[290, 14, 1], [760, 12, 0.4]], 0.2, 0.1, 0.005); };
  L.st_spark = (t, d) => { nz(d, t, 0.05, { type: 'bandpass', f0: 2100, q: 0.9, v: 0.2, a: 0.001, kind: 'crackle' }); nz(d, t + 0.05, 0.4, { type: 'lowpass', f0: 420, f1: 900, sw: 0.16, v: 0.18, a: 0.07, kind: 'pink' }); };   // 點蠟燭
  L.st_blow = (t, d) => nz(d, t, 0.3, { type: 'bandpass', f0: 1000, f1: 520, q: 0.8, v: 0.14, a: 0.08, kind: 'pink' });
  L.st_ironflower = (t, d) => { clang(d, t, 620, 0.3, 0.1, 0.2, [1, 2.3, 3.7]); nz(d, t + 0.06, 1.3, { type: 'bandpass', f0: 2400, f1: 1400, q: 0.6, v: 0.16, a: 0.05, kind: 'crackle' }); for (let i = 0; i < 12; i++) nz(d, t + 0.1 + rnd(0, 1), 0.05, { type: 'bandpass', f0: rnd(1500, 2800), q: 2, v: rnd(0.05, 0.14), a: 0.002, kind: 'white' }); };   // 打鐵花
  L.st_snowstep = (t, d) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.5, 0.24, { type: 'bandpass', f0: 1500, f1: 700, q: 0.8, v: 0.2, a: 0.06, kind: 'grain', rate: 0.6 }); [1.7, 1.92].forEach((k) => { thump(d, t + k, 150, 78, 0.08, 0.3); cloth(d, t + k + 0.02, 0.08, 0.1); }); };   // 踩雪三步，在門口跺腳
  L.st_snowdrop = (t, d) => { nz(d, t + 0.05, 0.45, { type: 'bandpass', f0: 1300, f1: 800, q: 0.7, v: 0.13, a: 0.14, kind: 'grain', rate: 0.6 }); thump(d, t + 0.85, 150, 70, 0.1, 0.32); nz(d, t + 0.85, 0.24, { type: 'lowpass', f0: 1500, f1: 420, v: 0.26, a: 0.004, kind: 'pink' }); };   // 屋簷的雪滑下來，啪的一聲落地
  L.st_rewind = (t, d) => { const S = Synth, g = S.bus(d, 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 1.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.42); [196, 392, 541, 797].forEach((f, i) => S.osc('sine', f * 1.03, t, t + 1.45, S.gn(0.5 / (1 + i * 0.7), g))); for (let i = 0; i < 9; i++) modal(d, t + 1.35 - 1.3 / (1 + i * 0.45), [[i % 2 ? 1300 : 1050, 18, 1]], 0.12, 0.3, 0.003); thump(d, t + 1.42, 120, 50, 0.3, 0.34); };   // 鐘聲倒著回來
  L.st_bell3 = (t, d) => { [[0, 0.5], [0.55, 1.2], [1.5, 1.6]].forEach(([k, l]) => clang(d, t + k, 660, l, 0.1, 0.45, [1, 2.0, 2.76, 4.07])); };   // 先一短，再兩長
  L.st_joy = (t, d) => notes(d, t, 'yunluo', pick([[72, 74, 76], [74, 76, 79], [76, 74, 79]]), 0.13, 0.4);   // 頭上冒 ♪
  L.st_steps = (t, d) => { for (let i = 0; i < 3; i++) step(d, t + i * 0.2 * rnd(0.92, 1.1), rnd(130, 160), 0.16, 0); };
  L.st_run = (t, d) => { for (let i = 0; i < 6; i++) step(d, t + i * 0.13 * rnd(0.92, 1.1), rnd(130, 165), 0.2, 0.7); };
  L.st_collapse = (t, d) => { cloth(d, t, 0.16, 0.24); thump(d, t + 0.14, 130, 56, 0.18, 0.34); };
  L.st_feast = (t, d) => { for (let i = 0; i < 4; i++) china(d, t + rnd(0, 1.2), rnd(900, 1500), rnd(0.08, 0.15)); crowd(d, t, 0.9, 4, 0.05, VW.e, VW.a); };

  // —— 祕境 ——
  L.ex_search = (t, d) => { nz(d, t, 0.42, { type: 'bandpass', f0: rnd(1500, 2100), f1: rnd(1100, 1500), q: 0.7, v: 0.15, a: 0.12, kind: 'grain' }); let x = t + rnd(0.2, 0.34); for (let i = int(1, 3); i > 0; i--) { stoneClack(d, x, rnd(620, 1200), 0.1); x += rnd(0.08, 0.2); } };
  L.ex_none = (t, d) => { let x = t; for (let i = 0; i < 4; i++) { stoneClack(d, x, rnd(700, 1100), 0.11 * (1 - i * 0.2)); x += 0.09 + i * 0.05; } };
  L.ex_flee = (t, d) => { for (let i = 0; i < 7; i++) step(d, t + i * 0.12 * rnd(0.9, 1.1), rnd(125, 155), 0.22 * (1 - i * 0.1), 1); };
  L.ex_box = (t, d) => { stickSlip(d, t, 0.42, { p: 0.95 }, 0.14); modal(d, t + 0.46, [[260, 10, 1.2], [610, 10, 0.6]], 0.28, 0.14, 0.006); if (Math.random() < 0.7) coins(d, t + 0.6, 3, 0.08, 0.06); };
  L.ex_mimic = (t, d) => { stickSlip(d, t, 0.2, { p: 1 }, 0.14); boneKnock(d, t + 0.26, 760, 0.3); thump(d, t + 0.26, 170, 64, 0.12, 0.46); vox(d, t + 0.34, 0.4, { type: 'rasp', f0: 118, f1: 76, F: VW.a, F1: VW.o, subh: 0.4, br: 0.3, jit: 0.05, v: 0.22, a: 0.03, drive: 'soft' }); };
  L.ex_drink = (t, d) => { splash(d, t, 0.1, 0.5); for (let i = 0; i < 3; i++) { const x = t + 0.42 + i * 0.27; bubble(d, x, 250 + i * 25, 0.16); thump(d, x + 0.04, 190, 110, 0.06, 0.12); } };
  L.ex_fire = (t, d) => { [0, 0.24].forEach((k) => { stoneClack(d, t + k, 1250, 0.18); nz(d, t + k, 0.05, { type: 'bandpass', f0: 2200, q: 1, v: 0.14, a: 0.001, kind: 'crackle' }); }); fireRoar(d, t + 0.44, 1.1, 0.17); };
  L.ex_incense = (t, d) => { coins(d, t, 1, 0.2, 0.1); clang(d, t + 0.22, 740, 1.2, 0.05, 0.5, [1, 2.0, 2.76]); };
  L.ex_door = (t, d) => { grind(d, t, 1.1, { p: 0.9 }, 0.36); thud(d, t + 1.08, 80, 0.34, 0.3); };   // 石門磨著地開
  L.ex_mech = (t, d) => { ratchet(d, t, { p: 0.7, v: 0.8 }, 8, 0.07); clunk(d, t + 0.66, { p: 0.9 }, 1); };
  L.ex_ice = (t, d) => { ev('icecrack', t, Synth.gn(1.4, d)); for (let i = 0; i < 6; i++) glassTink(d, t + 0.08 + rnd(0, 0.4), rnd(1500, 3000), 0.045, 0.5); };
  L.ex_good = (t, d) => { modal(d, t, [[540, 16, 1]], 0.1, 0.2, 0.004); notes(d, t + 0.03, 'celesta', pick([[74, 76], [72, 76], [76, 81]]), 0.1, 0.55); };
  L.ex_dull = (t, d) => { thump(d, t, 130, 62, 0.2, 0.3); modal(d, t, [[300, 12, 1.1], [690, 10, 0.4]], 0.14, 0.25, 0.006); };
  L.ex_warp = (t, d) => { L.x_burnpaper ? L.x_burnpaper(t, d) : nz(d, t, 0.3, { type: 'bandpass', f0: 1700, q: 0.8, v: 0.12, a: 0.05, kind: 'crackle' }); nz(d, t + 0.2, 1, { type: 'bandpass', f0: 380, f1: 1500, sw: 0.7, q: 1.2, v: 0.26, a: 0.5, kind: 'pink', wet: 0.4 }); };
  L.ex_loot = (t, d) => { cloth(d, t, 0.16, 0.24); coins(d, t + 0.2, 6, 0.13, 0.05); modal(d, t + 0.42, [[430, 12, 1.1], [980, 10, 0.4]], 0.16, 0.08, 0.005); };
  L.ex_home = (t, d) => { L.in_out(t, d); thump(d, t + 0.62, 140, 66, 0.13, 0.32); cloth(d, t + 0.6, 0.1, 0.2); };
  const munch = (d, t, n, f, v) => { for (let i = 0; i < n; i++) nz(d, t + i * 0.24 * rnd(0.88, 1.15), 0.1, { type: 'bandpass', f0: f * rnd(0.8, 1.25), q: 0.8, v: v * rnd(0.7, 1), a: 0.012, kind: 'grain', rate: 0.6 }); };
  L.ex_eat = (t, d) => { munch(d, t, 4, 1500, 0.14); thump(d, t + 1.02, 180, 100, 0.07, 0.12); };
  L.ex_sitmeal = (t, d) => { fireRoar(d, t, 1.2, 0.1); china(d, t + 0.3, rnd(900, 1200), 0.13); munch(d, t + 0.7, 3, 1400, 0.1); china(d, t + 1.5, rnd(1000, 1400), 0.09); for (let i = 0; i < 6; i++) bubble(d, t + 0.4 + i * 0.16, rnd(220, 420), 0.07); };
  L.ex_feed = (t, d) => { china(d, t, 820, 0.18); thump(d, t, 170, 100, 0.06, 0.14); munch(d, t + 0.35, 5, 700, 0.3); for (let i = 0; i < 3; i++) step(d, t + 1.75 + i * 0.36, 96, 0.24 * (1 - i * 0.25), 1); };
  L.revive = (t, d) => { nz(d, t, 0.75, { type: 'bandpass', f0: 620, f1: 1500, q: 1.2, v: 0.2, a: 0.5, kind: 'pink' }); thump(d, t + 0.72, 80, 44, 0.14, 0.32); thump(d, t + 0.94, 76, 42, 0.16, 0.26); notes(d, t + 0.7, 'yunluo', [67, 72, 76], 0.12, 0.6); };   // 吸進一口氣，心又跳了
  L.ex_getup = (t, d) => { cloth(d, t, 0.14, 0.26); step(d, t + 0.3, 125, 0.18, 1); step(d, t + 0.5, 135, 0.15, 1); };
  L.ex_alldown = (t, d) => { for (let i = 0; i < 4; i++) { const x = t + i * 0.17 * rnd(0.9, 1.2); cloth(d, x, 0.12, 0.16); thump(d, x + 0.08, rnd(95, 125), 42, 0.2, 0.36); } };
  L.ex_doll = (t, d) => { L.st_woodcrack(t, d); L.revive(t + 0.25, d); };
  L.ex_ting = (t, d) => { modal(d, t, [[1450, 90, 1], [3350, 60, 0.3]], 0.26, 0.45, 0.003); whoosh(d, t + 0.02, 0.16, 1700, 700, 0.12, 1.6); };   // 打在鏡壁上，彈開
  L.ex_stance = (t, d) => { whoosh(d, t, 0.1, 500, 1500, 0.12, 1.2); clang(d, t + 0.09, 1150, 0.22, 0.09, 0.2, [1, 2.7, 4.3]); modal(d, t + 0.09, [[420, 10, 1]], 0.16, 0.08, 0.005); };   // 兵器往身前一橫
  L.ex_shell = (t, d) => { grind(d, t, 0.34, { p: 1.3 }, 0.24); clunk(d, t + 0.34, { p: 0.8 }, 0.8); };
  L.ex_growl = (t, d) => { vox(d, t, 0.8, { type: 'rasp', f0: 74, fp: 98, pt: 0.4, f1: 62, F: VW.o, F1: VW.a, subh: 0.45, br: 0.3, jit: 0.06, v: 0.26, a: 0.14, drive: 'soft' }); };
  L.ex_slurp = (t, d) => { nz(d, t, 0.42, { type: 'bandpass', f0: 1500, f1: 600, q: 1.8, v: 0.2, a: 0.22, kind: 'pink' }); bubble(d, t + 0.4, 240, 0.16); bubble(d, t + 0.48, 310, 0.12); };
  L.ex_platebreak = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.035 * rnd(0.6, 1.5), [[rnd(700, 1300), 24, 1], [rnd(1900, 2700), 20, 0.5]], 0.24 * (1 - i * 0.12), 0.18, 0.003); thump(d, t, 150, 64, 0.1, 0.3); };
  L.ex_grit = (t, d) => { vox(d, t, 0.34, { type: 'glottal', f0: 142, f1: 104, F: VW.u, br: 0.3, jit: 0.03, v: 0.24, a: 0.03, drive: 'soft' }); step(d, t + 0.22, 110, 0.24, 1); };
  L.ex_woodblock = (t, d) => { modal(d, t, [[300, 10, 1.3], [720, 11, 0.9], [1500, 9, 0.35]], 0.44, 0.12, 0.005); thump(d, t, 140, 66, 0.1, 0.32); };
  L.ex_woodfall = (t, d) => { for (let i = 0; i < 6; i++) modal(d, t + i * 0.075 * rnd(0.7, 1.5), [[rnd(260, 560), 12, 1.2], [rnd(800, 1400), 12, 0.6]], 0.34 * (1 - i * 0.1), 0.14, 0.005); };
  L.ex_dig = (t, d) => { L.act_plant(t, d); L.ex_box(t + 0.5, d); };
  L.ex_nightdrum = (t, d) => { [0, 0.7].forEach((k) => { thump(d, t + k, 100, 46, 0.45, 0.4); nz(d, t + k, 0.16, { type: 'lowpass', f0: 420, v: 0.12, a: 0.003, kind: 'brown' }); }); };   // 更鼓
  L.ex_ambush = (t, d) => { nz(d, t, 0.22, { type: 'bandpass', f0: 900, f1: 2100, q: 0.8, v: 0.24, a: 0.03, kind: 'grain' }); thump(d, t + 0.12, 150, 56, 0.16, 0.44); I().taiko(t + 0.16, 0.7, d); };
  // 頭目身上的東西壞掉
  L.ex_bellcrack = (t, d) => { clang(d, t, 233, 0.6, 0.16, 0.4, [1, 1.93, 2.51, 3.7, 5.2]); modal(d, t, [[620, 10, 1.1], [1500, 12, 0.6]], 0.4, 0.3, 0.004); };
  L.ex_geardrop = (t, d) => { clang(d, t, 470, 0.3, 0.12, 0.2, [1, 2.3, 3.9]); [0.2, 0.36, 0.47, 0.55].forEach((k, i) => modal(d, t + k, [[rnd(560, 760), 24, 1], [1700, 18, 0.4]], 0.26 * (1 - i * 0.18), 0.16, 0.004)); };
  L.ex_stormoff = (t, d) => { I().thunder(t, 0.5, d); nz(d, t + 0.3, 1.8, { type: 'lowpass', f0: 380, f1: 70, v: 0.3, a: 0.1, kind: 'brown', wet: 0.4 }); };
  L.ex_sandfall = (t, d) => { nz(d, t, 1.3, { type: 'bandpass', f0: 2100, f1: 900, q: 0.6, v: 0.26, a: 0.16, kind: 'grain', rate: 0.7 }); nz(d, t, 1.2, { type: 'lowpass', f0: 520, f1: 160, v: 0.24, a: 0.1, kind: 'brown' }); };
  L.ex_drumrip = (t, d) => { thump(d, t, 110, 40, 0.24, 0.44); nz(d, t + 0.02, 0.34, { type: 'bandpass', f0: 1300, f1: 500, q: 0.9, v: 0.32, a: 0.004, kind: 'crackle' }); };
  L.ex_stonefall = (t, d) => { modal(d, t, [[240, 9, 1.3], [560, 10, 0.8]], 0.5, 0.3, 0.007); thud(d, t + 0.5, 62, 0.6, 0.6); for (let i = 0; i < 6; i++) stoneClack(d, t + 0.55 + rnd(0, 0.6), rnd(460, 1000), 0.14); };

  // —— 頭目的招式 ——
  L.bs_bite = (t, d) => { whoosh(d, t, 0.1, 320, 1100, 0.2, 1); boneKnock(d, t + 0.08, 620, 0.42); thump(d, t + 0.08, 150, 52, 0.16, 0.62); boneKnock(d, t + 0.13, 940, 0.2); };   // 上下顎「喀」一聲合起來
  L.bs_claw = (t, d) => { for (let i = 0; i < 3; i++) nz(d, t + i * 0.035, 0.16, { type: 'bandpass', f0: 1300 + i * 220, f1: 2300, q: 1.1, v: 0.34, a: 0.01, kind: 'crackle' }); whoosh(d, t, 0.16, 380, 1900, 0.28, 1); thump(d, t + 0.1, 140, 60, 0.12, 0.36); };
  L.bs_thorn = (t, d) => { stickSlip(d, t, 0.3, { p: 0.7 }, 0.26); nz(d, t, 0.3, { type: 'lowpass', f0: 500, f1: 170, v: 0.36, a: 0.02, kind: 'brown' }); for (let i = 0; i < 4; i++) { whoosh(d, t + 0.12 + i * 0.05, 0.08, 500, 2300, 0.18, 1.8); boneKnock(d, t + 0.17 + i * 0.05, rnd(700, 1100), 0.18); } };
  L.bs_sandbreath = (t, d) => { nz(d, t, 1.2, { type: 'bandpass', f0: 1300, f1: 2600, q: 0.6, v: 0.4, a: 0.2, kind: 'grain', rate: 0.7 }); nz(d, t, 1.2, { type: 'lowpass', f0: 600, f1: 300, v: 0.34, a: 0.2, kind: 'brown', jit: [90, 0.6] }); };
  L.bs_troop = (t, d) => { for (let i = 0; i < 4; i++) { thump(d, t + i * 0.15, 105, 48, 0.1, 0.42); nz(d, t + i * 0.15, 0.07, { type: 'bandpass', f0: 1100, q: 0.8, v: 0.18, a: 0.003, kind: 'grain' }); } for (let i = 0; i < 4; i++) { whoosh(d, t + 0.6 + i * 0.03, 0.09, 600, 2700, 0.2, 1.8); thump(d, t + 0.69 + i * 0.03, 190, 80, 0.07, 0.24); } };   // 一隊兵踏步，長槍一起刺出來
  L.bs_wolf = (t, d) => { const V = Voice41.lib.VOX.howl; V.cry(t, d, { p: 0.72, s: 1.4, v: 1, sub: '', boss: true }); };
  L.bs_corpses = (t, d) => { for (let i = 0; i < 6; i++) vox(d, t + rnd(0, 0.35), rnd(0.8, 1.3), { type: 'rasp', f0: rnd(68, 112), f1: rnd(56, 74), F: VW.o, F1: VW.u, subh: 0.45, br: 0.4, jit: 0.05, v: 0.13, a: 0.16, wet: 0.35, drive: 'soft' }); };
  L.bs_miasma = (t, d) => { nz(d, t, 1.2, { type: 'bandpass', f0: 1500, f1: 700, q: 0.8, v: 0.3, a: 0.3, kind: 'pink', jit: [180, 0.5] }); for (let i = 0; i < 8; i++) bubble(d, t + 0.1 + i * 0.12, rnd(160, 420), 0.15); };
  L.bs_river = (t, d) => { nz(d, t, 1.5, { type: 'lowpass', f0: 320, f1: 900, sw: 0.8, v: 0.38, a: 0.5, kind: 'brown', wet: 0.3 }); splash(d, t + 0.5, 0.24, 1.5); vox(d, t + 0.2, 1.2, { type: 'hollow', f0: 294, fp: 392, pt: 0.4, f1: 233, F: VW.u, F1: VW.o, br: 0.5, vib: [4.8, 0.03, 0.15], v: 0.14, a: 0.2, wet: 0.8 }); };
  L.bs_stop = (t, d) => { for (let i = 0; i < 4; i++) modal(d, t + i * 0.13, [[i % 2 ? 1050 : 1350, 20, 1], [2700, 14, 0.3]], 0.26, 0.25, 0.004); thud(d, t + 0.54, 72, 0.5, 0.4); tone(d, t + 0.54, 1, { type: 'hollow', f0: 131, f1: 129, v: 0.13, a: 0.01, wet: 0.7 }); };   // 滴答滴答，突然停住
  L.bs_iceforest = (t, d) => { for (let i = 0; i < 5; i++) { modal(d, t + i * 0.1, [[rnd(700, 1000), 12, 1.1], [rnd(1900, 2700), 18, 0.6]], 0.34, 0.4, 0.004); thump(d, t + i * 0.1, 160, 70, 0.09, 0.26); } nz(d, t, 0.8, { type: 'bandpass', f0: 700, f1: 2000, q: 0.8, v: 0.18, a: 0.3, kind: 'pink', wet: 0.2 }); };
  L.bs_swords = (t, d) => { for (let i = 0; i < 6; i++) { clang(d, t + i * 0.07 * rnd(0.8, 1.25), rnd(1000, 1650), 0.4, 0.05, 0.4, [1, 2.7, 4.2]); whoosh(d, t + i * 0.07, 0.12, 600, 2400, 0.14, 1.6); } };
  L.bs_gulp = (t, d) => { nz(d, t, 0.7, { type: 'bandpass', f0: 1400, f1: 320, q: 1, v: 0.32, a: 0.45, kind: 'grain', rate: 0.7 }); tone(d, t + 0.66, 0.34, { f0: 128, f1: 52, v: 0.5, a: 0.02, drive: 'soft', wet: 0.3 }); bubble(d, t + 0.72, 130, 0.24); };
  L.bs_croak = (t, d) => { for (const [k, v] of [[0, 1], [0.34, 0.6]]) { for (let i = 0; i < 9; i++) tone(d, t + k + i * 0.027, 0.05, { type: 'sawtooth', f0: 150 + i * 5, f1: 122 + i * 4, v: 0.2 * v * (i < 2 ? 0.6 : 1), a: 0.004, drive: 'soft' }); tone(d, t + k, 0.3, { f0: 98, f1: 74, v: 0.34 * v, a: 0.02, drive: 'soft', wet: 0.3 }); nz(d, t + k, 0.26, { type: 'bandpass', f0: 640, f1: 440, q: 2.2, v: 0.2 * v, a: 0.02, kind: 'grain', rate: 0.8 }); } };   // 呱——呱，喉嚨一鼓一鼓的
  L.bs_bigdrum = (t, d) => { const i = I(); [0, 0.2, 0.36, 0.72].forEach((k, n) => i.taiko(t + k, n === 3 ? 0.9 : 0.6, d)); };
  L.bs_dolls = (t, d) => { ratchet(d, t, { p: 0.75, v: 0.9 }, 9, 0.06); for (let i = 0; i < 3; i++) clunk(d, t + 0.56 + i * 0.14, { p: 0.9 + i * 0.15 }, 0.8); };

  // —— 踢館 ——
  L.duel_lost = (t, d) => { I().gong(t, 0.4, d); thump(d, t + 0.02, 95, 48, 0.3, 0.4); };
  L.duel_tie = (t, d) => { I().sgong(t, 0.6, d); I().taiko(t + 0.02, 0.5, d); };

  Object.assign(Sfx.GAP, { x_foxcry: 6000, achv: 600, ui_unlock: 500, day_dawn: 3000, day_dusk: 3000, encounter: 400, floor: 700, ex_search: 250, ex_alldown: 1200, cheer: 900, st_steps: 260, st_run: 400, st_sniff: 900, st_joy: 900, st_boom: 200, st_feast: 1200, chime: 260, event: 250, ex_ting: 120, ex_stance: 200, revive: 300, ex_growl: 500 });
  // 量出來太大聲或太小聲的，在這裡調（數字是倍數）。重要的時刻約 -15～-18，常常會響的約 -30～-46
  // —— 頭目具名招式：畫法一樣、內容不一樣的，照招式的名字換（art-07 的 SND）——
  const B = Sfx.BOSS = {}, set = (k, m) => { for (const n in m) for (const x of n.split('、')) (B[x] = B[x] || {})[k] = m[n]; };
  set('sum', { '召舊部、揮旗聚兵、擂鼓點兵、鼓聲喚守': 'bs_bigdrum', 狐火喚靈: 'spell_foxfire', '劍冢迴響、劍林豎起、心魔分影': 'bs_swords', 星嚎喚群: 'bs_wolf', 流星化獸: 'spell_meteor', 悔念成形: 'x_ghost93', '霞浪捲鱗、鯨歌引魚': 'x_tide', 海眼漩渦: 'x_whirlpool93', 渡魂上岸: 'bs_river',
    '機匣吐偶、萬機開匣': 'bs_dolls', 冰樹叢生: 'bs_iceforest', 鏡中走出: 'x_mirror', '流砂聚形、凝砂成兵、砂中來客、吐出舊日': 'x_sand', 光陰回流: ['x_rewind', 'x_sand'],
    敲鞘喚猴: 'x_rustle', 收線: 'x_reel', 催場: 'drumroll', 影子市集: 'x_cloud', 催債: 'x_ghost93', 招月影: 'x_lotus', 叫來夢遊的: 'st_snore', 叫門: 'ex_grit' });   // 隱藏祕境八隻（v246）
  set('scl', { '巨鰲咬合、蛟牙、天狼噬、天狗吞月、吞日一咬': 'bs_bite', '燼心龍爪、王屍爪': 'bs_claw', 鎮宅雷爪: ['bs_claw', 'x_zap'] });
  set('sth', { '悔之刺、來日荊棘': 'bs_thorn' });
  set('mb', { '流砂倒捲、舊日砂息': 'bs_sandbreath' });
  set('bar', { 來日無多: 'bs_sandbreath', '鬼兵衝陣、鬼將點兵': 'bs_troop', 萬劍歸宗: 'bs_swords' });
  set('rum', { 砂丘崩塌: 'x_rumble' }); set('erupt', { 砂丘崩塌: 'ex_sandfall' });
  set('hw', { 無始鐘鳴: 'x_bigbell', 星嚎: 'bs_wolf', '屍氣瀰漫、千悔夢魘': 'bs_miasma' });
  set('sp', { 冥河引渡: 'bs_river', '屍王號令、萬屍朝王': 'bs_corpses' });
  set('sts', { 凝時砂暴: 'x_sand' });
  set('ssm', { 渡魂槳: ['x_boomdeep', 'x_splash'], 昨日之拳: ['x_boomdeep', 'x_sand'], 鐘杵: ['x_boomdeep', 'x_bigbell'], 巨鯨撞擊: ['x_boomdeep', 'x_tide'] });
  Object.assign(Sfx.VOL, {
    fanfare: 0.45, levelup: 0.45, score_good: 0.38, win: 0.56, boss_ko: 0.63, boss_won: 0.63, dish_learn: 0.5, achv: 0.32, reveal: 0.75, score_ok: 0.8,
    x_heal_warm: 0.35, x_heal_herb: 0.35, x_heal_chime: 0.55, wu_heal: 0.7, x_war: 0.63, wu_music: 0.63, x_tide: 0.7, x_dance: 0.7, swing_bell: 0.75, x_lotus: 0.8, d80_zen: 0.8,
    tick: 2.9, coin: 1.7, pickup: 0.35, chime: 0.42, event: 0.55, learn: 0.5, bad: 0.28, encounter: 0.65, floor: 2, knock: 1.5, clatter: 1.7, cheer: 0.7,
    ui_page: 2.3, ui_choice: 2.6, ui_skill: 0.26, ui_unlock: 0.7, day_dawn: 0.32, day_dusk: 2.2, day_rain: 1.2, day_snow: 1.4,
    in_out: 2.8, in_stool: 1.9, in_stairs: 1.6, in_spill: 2.4, in_sweep: 2.2, in_goods: 1.4, in_call: 0.45, in_forge: 0.5, in_hit0: 0.7, in_hit1: 0.65, in_hit2: 0.8, in_hit3: 0.95, in_last: 0.6, in_beat: 0.75, in_beatd: 0.7, in_beatw: 0.9, in_note: 0.55, in_off: 0.9, in_crown: 0.5, in_good: 0.6, in_fan: 1, in_quench: 0.5, in_brew: 1.8, in_dig: 1.6, in_spar: 1.3, in_armor: 1.8, in_table: 2.1, in_jade: 8, in_cookfail: 0.85, in_gong: 1.3, in_build: 1.2,
    show_gavel: 0.8, show_pipa: 0.22, show_sing: 0.2, show_bowl: 5, show_dart: 1.3, show_sleeve: 1.1,
    st_horse: 0.1, st_rooster: 0.4, st_yunlai: 0.4, st_erhu: 0.3, st_sob: 0.33, st_bell3: 0.5, st_cat: 0.4, st_baby: 0.5, st_joy: 0.4, st_dog: 0.7, st_leaves: 0.7, st_steps: 1.9, st_run: 1.5, st_woodfish: 1.9, st_camel: 2.5, st_snore: 2.2, st_saw: 4.8, st_write: 7, st_hooves: 1.6, st_sniff: 3.8, st_woodcrack: 1.8, st_rub: 1.7, st_boom: 1.3, st_leaf: 1.7,
    ex_good: 0.5, ex_search: 1.6, ex_none: 1.9, ex_flee: 1.8, ex_dig: 1.8, ex_feed: 3.5, ex_eat: 3.4, ex_box: 2.1, ex_ting: 3.2, ex_loot: 1.7, ex_woodfall: 2.4, ex_platebreak: 1.7, ex_ice: 1.5, ex_mech: 1.6, ex_shell: 1.6, ex_woodblock: 1.8, ex_dull: 1.3, ex_getup: 1.6, ex_doll: 0.8, ex_alldown: 1.5, ex_nightdrum: 1.3, ex_drumrip: 1.4, ex_sandfall: 1.4, ex_stonefall: 1.6, ex_grit: 1.2,
    bs_wolf: 0.24, bs_river: 0.5, bs_claw: 2.3, bs_thorn: 2.3, bs_troop: 1.9, bs_dolls: 2, bs_stop: 2.3, bs_sandbreath: 1.5, bs_miasma: 1.5, bs_corpses: 1.3, bs_iceforest: 1.6, bs_gulp: 1.6, bs_bite: 1.5,
    x_sand: 1, inn_plate: 1.7, w87_drone: 1.6, open: 0.8, skill: 0.6, st_pan: 0.6, st_stir: 1.3, ex_lure: 1.3,
    // 拿實際的 mp3 音樂比過（聽得到嗎.js），會被音樂整個蓋住的放大到剛好聽得到
    spell_vine: 1.5, dodge_foe: 1.2, enemy_atk: 1.2, lose: 1.9, d80_ctr: 1.3, x80_spearrise: 2.1, land_soft: 2.1, kneel_down: 1.3, prop_cup: 1.4, prop_wood: 2.5, prop_cloth: 2.3, act_plant: 1.3, inn_door: 1.4, inn_tea: 1.3,
    inn_dough: 1.9, inn_serve: 1.7, inn_coin: 1.2, inn_wash: 1.2, inn_lift: 1.2, in_pack: 1.3, show_spin: 1.4, st_growlbelly: 2, st_sedan: 1.3, st_spark: 1.5, st_blow: 2.2, st_feast: 1.2, ex_warp: 1.3, x_rockclack93: 1.5,
    wu_blade: 1.7, wu_heavy: 1.2, wu_sand: 1.4, wu_fire: 1.6, wu_bow: 1.2, x_tickback: 1.1, x_cloud: 1.3, x_jingle: 1.3, x_spin: 1.5, x_grab: 1.9, x_brush: 2.8, x_rustle: 1.7, x_rumble: 1.2, x_formation: 1.5,
    x_bowdraw: 1.5, x_lockon: 1.4,
  });
})();
// —— 劇情演出（art-07 的 Stage140、ui-06 的 Play140 叫這裡）——
//  ・一直做的動作（['loop', 誰, 動作]）照它的節拍出聲：[聲音, 節拍裡的哪幾刻, 前兩輪以後每幾輪才響一次, 大小]，不會一直響到煩
Object.assign(Act180, {
  LOOP: {
    gavel: ['show_gavel', [0.62], 3], pipa: ['show_pipa', [0.02], 4], p157_pipa: ['show_pipa', [0.02], 5], p157_sing: ['show_sing', [0.05], 3], ribbon: ['show_sleeve', [0.2, 0.7], 3], p157_dance: ['show_sleeve', [0.15, 0.6], 3],
    juggle: ['show_bowl', [0.3], 3], p157_juggle: ['show_bowl', [0.2, 0.7], 3], stir: ['st_stir', [0.3], 4, 0.8], taste: ['ex_slurp', [0.55], 3, 0.5], gobble: ['ex_eat', [0.1], 3, 0.8], spice: ['ex_search', [0.4], 3], abacus: ['abacus', [0.1], 3, 0.7],
    foxfire: ['ex_fire', [0.1], 4, 0.5], brew: ['in_brew', [0.3], 3, 0.8], pound: ['inn_dough', [0.55], 3, 0.9], chop: ['chop', [0.56], 3, 1], forge: ['anvil', [0.57], 3, 0.55], punch: ['swing_fist', [0.08, 0.38], 3, 0.5], k_wipe: ['st_rub', [0.2], 4, 0.6],
    carve: ['st_rub', [0.3], 3, 0.5], wok: ['inn_fry', [0.64], 3, 0.8], bell: ['bell', [0.3], 2, 0.5], k_grill: ['inn_grill', [0.1], 4, 0.8], k_sweet: ['st_stir', [0.3], 4, 0.7], k_dough: ['inn_dough', [0.5], 3, 0.8], net: ['splash', [0.3], 3, 0.5],
    g4grind: ['st_rub', [0.4], 3, 0.6], g4polish: ['st_rub', [0.3], 3, 0.6], g4cut: ['chop', [0.5], 5, 0.4], c_sweep: ['in_sweep', [0.3], 2], e_rice191: ['ex_eat', [0.1], 4, 0.7], e_pick191: ['prop_cup', [0.4], 3, 0.6], k_wok: ['inn_fry', [0.5], 3, 0.8], k_soup: ['inn_soup', [0.4], 4, 0.6], w_towel: ['prop_cloth', [0.4], 3, 0.6],
  },
  // 忽然現身、忽然不見：會法術的人和妖怪才有那種空靈的聲音；擺出來的東西照材質輕輕一聲；一般人從旁邊走出來不出聲
  MAGIC: /^(miao|heshi|xueshou|haire|xuan|shiguang|o:天璇|p:g1(ward|ring|fog|spill)|p:g4(rift|seven|fu))$/,
  STUFF: [[/^p:(bowls?|feast|g4(bowl|dish|cup)|g3_pot|supper)/, 'prop_cup'], [/^p:(chess|g1ladder|g4(ladder|chest|blocks|helm|ladle)|g3_owl|vat|tab)/, 'prop_wood'], [/^p:g4(clay|cake|purse|shoe)|^p:(umb|g3_shoes)/, 'prop_cloth'], [/^p:g4lamp/, 'st_spark'], [/^p:g4(bell|mirror)/, 'prop_coin'], [/^p:dog/, 'st_dog'], [/^p:g1dove/, 'songbird']],
  show(id, gone) {
    const s = String(id);
    if (Act180.MAGIC.test(s)) return gone ? 'vanish' : 'appear';
    if (gone || !/^p:/.test(s)) return '';
    const m = Act180.STUFF.find((x) => x[0].test(s)); return m ? m[1] : '';
  },
  // 畫面震動：輕的是東西落地、拍桌子的悶響，中等是地底傳來的震動，重的才是撞擊
  quake(sec, amp) { return amp >= 3 ? 'hit_heavy' : sec >= 0.8 || amp >= 1.6 ? 'rumble' : amp < 0.9 ? 'st_floorboom' : 'st_boom'; },
  FEEL: { '♪': 'st_joy', 淚: 'st_sniff', zz: 'st_snore' },

  // —— 旁白寫到聲音的句子 ——
  //  [句子, 聲音, 晚幾秒, 大小, 'q'＝這一句畫面震動時不要再放原本的震動聲]；一句對到第一條就停。每場演出顯示那一句的時候放一次，跳過劇情時不放
  LINE: [
    [/一寸一寸地?沉回(地裡|台基裡|池底)/, 'ex_door', 0.1, 1.2, 'q'], [/一寸一寸從崖邊拉了回來/, 'in_armor', 0.1, 1.3, 'q'], [/底座轟的一聲塌了一角/, 'ex_stonefall', 0.1, 1.2, 'q'], [/^山道上斜插的古劍，齊齊嗡了一聲/, 'bs_swords', 0.1, 0.7], [/^池水從四面八方漲了回來/, 'st_well', 0.1, 0.9, 'q'],   // v212：六根鎮脈釘壓回去
    [/那柄斷劍，忽然自己響了一聲/, 'swordhum', 0.1, 1.8],   // v231：劍無歸上門
    [/斷成兩截，斷口處/, 'ex_stonefall', 0.2, 1.2, 'q'], [/最後一個齒輪咔噠一聲停住/, 'ex_geardrop', 0.3, 1, 'q'], [/滿天劍意落回地面/, 'bs_swords', 0.1, 0.8], [/蜷在斷岸邊睡著了/, 'st_snore', 0.8, 1.2], [/戰鼓停了/, 'bs_bigdrum', 0, 0.5], [/一個接一個卸下了甲/, 'in_armor', 0.3, 1.2], [/雷雲一層一層散開/, 'ex_stormoff', 0.2],
    [/^深夜，後院喀啦喀啦地響/, 'st_rub', 0.2], [/泥殼「喀」地裂開/, 'st_woodcrack', 0.3], [/桌腳斷了/, 'st_woodcrack', 0.3, 1.4], [/大堂裡響起一片喝采|傳來一陣叫好|跟著整間大堂/, 'cheer', 0.3, 0.8],
    [/門軸吱呀一聲/, 'creak', 0.2, 1.4], [/「砰」的一聲，客棧的門/, 'in_doorbang', 0, 0.9], [/客棧大門差點被整扇撞飛/, 'in_doorbang', 0, 1.3, 'q'], [/「哐當」一聲把一把舊大刀拍在櫃檯上/, 'clatter', 0.7], [/傳來「匡啷」一聲/, 'clatter', 0.2, 1, 'q'],
    [/^夜裡有人敲門|^這時候信差敲了門|有人敲客棧的門|^她敲了三下門|重重敲了三下客棧的大門/, 'knock', 0.2, 1, 'q'], [/慧明禪師一邊敲|門外傳來木魚聲/, 'st_woodfish', 0.3], [/每天清早都是被木魚聲/, 'st_woodfish', 0.3, 0.7],
    [/狗叫成一片/, 'st_dog', 0.4], [/遠處的狗叫了兩聲/, 'st_dog', 0.8, 0.5], [/先是一聲貓叫|怪聲是一隻來偷吃糖渣的野貓|一隻橘貓從柴堆後面/, 'st_cat', 0.3], [/一隻小黃狗叼著巧果/, 'st_dog', 0.6, 0.7],
    [/一聲接一聲地嘶鳴|^赤兔又叫了一聲|赤兔正好叫了一聲|赤兔先掉了頭，朝著東邊叫了起來|赤兔對著它叫了一聲/, 'st_horse', 0.2], [/赤兔打了個響鼻|牠噴了口氣，沙子/, 'st_horse', 0.4, 0.5], [/門外忽然傳來車馬聲/, 'st_hooves', 0.1], [/一輛舊馬車停在客棧門口/, 'st_cart', 0.1], [/翻身上馬，繞著客棧跑|呂布在門口勒住了馬|^馬蹄聲往北邊遠了/, 'st_hooves', 0.1],
    [/駝鈴叮噹|傳來一陣駝鈴|小駝隊在客棧門前/, 'st_camel', 0.2], [/轎子停在門口/, 'st_sedan', 0.1],
    [/夜空裂開了一道淡金色的口子|天幕從裡面掀起了一角/, 'st_skyrip', 0, 1, 'q'], [/天上裂了一道口子|東邊的天上裂開一道細細的白/, 'st_skyrip', 0, 0.5, 'q'], [/地窖裡的井水翻湧不止|地窖裡的井水忽漲忽落|那就是天門。地窖的井水|地窖裡的水聲隆隆/, 'st_well', 0, 1, 'q'], [/井水轟的一聲漲起來|井水跟著往上衝了一截/, 'st_geyser', 0.1, 1, 'q'],
    [/腳下的石板底下響了一聲/, 'st_well', 0.2, 0.4, 'q'], [/「喀」地響了一聲|門軸「喀」的一聲卡了進去/, 'st_woodcrack', 0, 1.4, 'q'], [/碗盤碎了一地|一[摞疊]碗「嘩啦」一聲|碎了十二個碗/, 'clatter', 0, 1, 'q'],
    [/外頭梆子一響/, 'clapper', 0.4, 1.2], [/抓起梆子就敲/, 'clapper', 0.8, 1.3], [/還打著呼嚕/, 'st_snore', 0.3], [/二更都敲過了|三更都敲過了/, 'clapper', 0.2, 0.9],
    [/^他彈起了「雲來」/, 'st_yunlai', 0.3], [/大堂裡傳來琵琶聲|^那天晚上，琵琶聲響到很晚|響起一陣清亮的琵琶聲|^琵琶聲一響|^他彈起了一首新曲子|^他撥了第一個音|隨手撥了一下琵琶|撥了一下那根接回去的第四根弦|琵琶彈的是宮裡的譜|把宮裡的結尾彈了一遍/, 'show_pipa', 0.3], [/他用兩根手指把筋繃直/, 'st_bowstring', 1.1, 0.6], [/胡琴又響了起來/, 'st_erhu', 0.2],
    [/弓身「嗡」地一聲/, 'st_bowstring', 0.4], [/招牌晃得哐哐響/, 'st_sign', 0.1, 0.8], [/掉出一把小木劍/, 'prop_wood', 0.6, 1.6], [/肚子咕嚕一聲/, 'st_growlbelly', 0.1, 1.4, 'q'], [/關節響了兩聲/, 'ratchet', 0.4, 1, 'q'],
    [/^歡呼聲、碰杯聲、笑聲/, 'cheer', 0.2], [/油滴進炭裡滋滋響/, 'inn_grill', 0.3], [/灶膛裡的火劈啪一響/, 'ex_fire', 0.2, 0.8], [/叮叮噹噹的打鐵聲|^後院叮叮噹噹響個不停/, 'anvil', 0, 0.5], [/銅錢叮叮噹噹滾了一地/, 'prop_coin', 0.3, 1.4],
    [/鼓聲從上游一陣一陣傳過來/, 'drum', 0.4, 1.4], [/鑼聲一響，兩條船/, 'duel', 0], [/湯匙叮叮噹噹(直敲|一直敲到)碗邊/, 'clink', 0.4, 1.4], [/桂花嘩啦啦往下掉/, 'st_leaves', 0.3], [/腳底下「咚」/, 'st_floorboom', 0.3, 1.6],
    [/左邊的山溝裡傳來了哭聲/, 'st_sob', 0.5, 0.7], [/更夫家傳出了孩子的哭聲/, 'st_baby', 0.2], [/「哇」地一聲哭了出來|「哇」的一聲哭了出來|孩子「哇」地哭出聲來/, 'st_sob', 0.2], [/抱著阿蓮哭了|抱頭大哭/, 'st_sob', 0.4, 0.6],
    [/葉子「嗶」地響了/, 'st_leaf', 0.5], [/把竹哨放到嘴邊，吹了一聲/, 'st_leaf', 0.4], [/齒輪咬著齒輪/, 'ratchet', 0.2, 1.6], [/刀脫了手，噹啷一聲/, 'st_swordfall', 0.45], [/^二樓「咚」的一聲/, 'st_floorboom', 0, 1.8, 'q'], [/^樓梯咚咚咚一陣亂響/, 'st_run', 0, 1.6, 'q'], [/砧板咚咚咚地響/, 'chop', 0.2, 1.2],
    [/先一短，再兩長/, 'st_bell3', 0.2], [/鐵羽捲到半空中/, 'swordfly', 0.3], [/^千鏡妖碎了一地/, 'ex_ice', 0.1], [/^海若唱起了那首漁歌|^海若唱一句/, 'show_sing', 0.4], [/艾山唱了起來|艾山清清喉嚨，開口就唱/, 'show_sing', 0.5, 0.8], [/那碗甜湯(?!。).{0,12}結|「喀」的一聲，那碗甜湯/, 'icecrack', 0.2, 1.4],
    [/算盤珠子撥得噼啪響|算盤打得劈哩啪啦/, 'abacus', 0.2], [/^你拍著桌子，顧曲撥著/, 'show_gavel', 0.2], [/柳如煙醒木一拍|把醒木也帶來了/, 'show_gavel', 0.4, 1.3], [/外頭打雷了/, 'thunder', 0.2],
    [/踩得雪嘎吱嘎吱響/, 'st_snowstep', 0.2], [/^門外沒有聲音。屋簷上滑下來一團雪/, 'st_snowdrop', 0], [/^白鶴叫了一聲/, 'crane', 0.2], [/^燈芯「噗」的一聲滅了/, 'st_blow', 0.2], [/門楣下的銅鈴|銅鈴「叮」的一聲|風一過，叮的一聲|風一吹，叮鈴|^風吹過來，銅鈴響了一聲|門楣上的銅鈴響了一聲|^銅鈴響了一聲/, 'chime', 0.3, 0.7], [/山道兩旁的舊劍在風裡叮叮作響/, 'swordfly', 0.3, 0.8],
    [/林子深處(傳來)?遠遠的?一聲狼嚎/, 'bs_wolf', 0.3, 0.2], [/貓頭鷹又叫了三聲/, 'owl', 0.2, 1.2], [/雨點就劈劈啪啪打了下來/, 'thunder', 0, 0.4], [/鍋鏟噹噹噹敲了十幾下/, 'st_pan', 0.1, 1.2, 'q'], [/木勺就敲/, 'prop_wood', 0.4], [/^「啪」的一聲，桌上的茶盞/, 'show_gavel', 0, 1.4],
    [/盔甲嘩啦(一聲)?散了一地/, 'st_armordown', 0.38], [/鐵藤喀啦喀啦/, 'rope', 0.2, 1.4], [/有人(把房門拍得震天響|砰砰地拍)/, 'knock', 0, 1.2, 'q'], [/嘿嘿笑|笑得趴倒|全笑了/, 'st_laugh', 0.3],
  ],
  // —— 祕境和戰鬥的紀錄 ——
  //  [句子, 聲音, 晚幾秒, 大小]；對到這裡的就不再放原本照類別的聲音。只用音效庫的名字（戰鬥重播的亂數不能動）
  LOG: [
    [/^(你們仔細搜索了附近|翻開碎石與落葉|沿著小路往裡走，找到)/, 'ex_search'], [/^沒找到什麼值錢的東西/, 'ex_none', 0.5], [/^你們來到了這一層的某個地方/, 'st_steps'],
    [/青煙一捲，腳下的路縮成了一步/, 'ex_warp'], [/^黑暗中有東西撲了過來/, 'ex_ambush'], [/再一個時辰就得回去/, 'ex_nightdrum', 0.2, 0.8], [/夜已深，再不回去/, 'ex_nightdrum', 0.2, 1.2], [/^照著藏寶圖上的記號/, 'ex_dig', 0.3],
    [/^大家圍著坐下來，把『/, 'ex_sitmeal', 0.2], [/^大家邊走邊分著吃了/, 'ex_eat', 0.1], [/^(大家)?服下「/, 'potion'], [/擺在地上，香味慢慢散開/, 'ex_lure', 0.1], [/擺在地上，退開幾步/, 'ex_feed', 0.1], [/看都不看一眼，還是擋在路中間/, 'ex_growl', 0.2, 0.7],
    [/被扶了起來，還能勉強走路/, 'ex_getup', 0.5], [/喀的一聲裂成兩半/, 'st_woodcrack', 0, 1.6], [/最後一個人也倒下了/, 'ex_alldown', 0.2], [/^(生命見底，再也撐不住|腳下一軟)/, 's80_down', 0.3], [/被魅惑了，這回合只是呆站著/, 'ex_dull', 0, 0.7],
    [/鏡壁被一箭射穿/, 'mirror_break', 0.1], [/的冰樹全碎了/, 'ex_ice', 0.15, 1.2], [/^鐘罩(被這一擊震碎|撐不住，碎)了/, 'ex_bellcrack', 0.1], [/的齒輪被敲掉了/, 'ex_geardrop', 0.15], [/^這一擊把雷雲打散了/, 'ex_stormoff', 0.1], [/^這一擊把砂丘打散了/, 'ex_sandfall', 0.1], [/^鼓面被震破了一角/, 'ex_drumrip', 0.1],
    [/吞下了一天。/, 'bs_gulp'], [/周身凝起一層護體罡氣/, 'guard', 0.6], [/身上的護體罡氣散了/, 'vanish'], [/擺出守勢，一時很難打傷/, 'ex_shell', 0.3], [/越打越兇了/, 'ex_growl', 0.3], [/吸走了一口元氣/, 'ex_slurp', 0.3], [/的傷勢好了一些，生命回復/, 's80_regen', 0.3],
    [/點傷害，護甲碎了。$/, 'ex_platebreak', 0.15], [/咬牙撐住，留下一口氣|穩住了氣息！$/, 'ex_grit', 0.2], [/的木甲傀儡被打散了/, 'ex_woodfall', 0.15], [/放出一具木甲傀儡/, 'bs_dolls', 0.2, 0.6],
  ],
  // 祕境事件選完以後的那一句（紀錄的類別是 result）：照寫的是什麼事配聲音，都對不到的再看是得是失
  RES: [
    [/裡面的東西就張開了嘴/, 'ex_mimic'], [/^箱子裡有|銅匣裡是|^匣(裡|子裡)(是|放著)|鐵箱拖出來|箱子(是拖)?出來了|木箱泡得發脹|一箱玄貝|把鐵盒包好|剛把錢匣抱起來|底下壓著個油紙包/, 'ex_box'],
    [/石門(轟然|轟隆)|撞出一個大洞/, 'ex_door', 1.3], [/碑後的暗格|碑後面藏著一個暗格|一塊鬆動的石頭|閘門都?(升過|一開)|整片滑開|把木板蓋回去/, 'ex_door'], [/機關喀地鬆開|齒輪|喀啦一聲裂開|轉軸|銅閥|絞盤|銅手臂|傀儡|機關鼠|機關，把他放|閘桿/, 'ex_mech'],
    [/鏡子碎了一地|倒影碎成|碎成了滿湖/, 'ex_ice'], [/一小塊一小塊地鑿|冰才化開/, 'ex_ice'], [/霧鐘就?「噹」|第五口鐘|跟著鐘聲|風鈴/, 'x_bell'], [/在四面城牆之間來回撞|把鼓槌|踩著鼓點|鑼鼓敲完/, 'drum'],
    [/銅錢落進香爐/, 'ex_incense'], [/青煙直直|香的煙慢慢升了起來|香煙卻直直|兩炷香的煙|恭恭敬敬地拜了三拜/, 'st_spark'],
    [/泉水很?甘甜|湖水(入口|是溫的|溫溫的)|壺口湊近泉眼|一口(喝)?下去，冰得|捧起泉水|茶淡得|封泥一揭|泥封一敲開|酒囊|倒了幾|用葉子一滴一滴|壺裡的茶/, 'ex_drink'], [/甜湯|包子是肉餡|麵煮得很好|這攤嚐一口|吃得一粒(米?[都也])?不剩|分著吃了|邊吃邊|三兩口吞了|叼著餅|嚐了一口/, 'ex_eat'],
    [/碑面就?浮出|捻訣|掐了個訣|往生咒|硃砂線|畫了一張符|對著符紙|掏出黃紙|整了整道袍/, 'spell_talisman'],
    [/火一旺|火一生|柴添了|添了好幾次柴|火塘燒起來|^火一燒起來|點亮|火光一亮|烤著雷火|架在雷火|煙一燻|火苗連?晃/, 'ex_fire'], [/(燈一熄|火苗就滅|芯剪掉)/, 'st_blow'],
    [/撥著琵琶|抱著琵琶/, 'show_pipa'], [/醒木一拍/, 'show_gavel'], [/哼起|哼到|哼了|唱|歌停了|歌聲停了/, 'show_sing'],
    [/一撈就|往水裡一撈|小漁網|撒網|借了一張網|網在半|上鉤|釣上|倒進你們的竹簍|簍子邊|水桶|流光了|水花全砸|丟回(浪|海)裡|下一道浪|三道浪|浪頭離|倒流的水|接水|划到湖心/, 'x_splash'],
    [/挖(了|到|起來|出)|野菜|幾根筍|連根種下|填回去|把土蓋回去|塞進去，青光|鑿到|慢慢鑿開/, 'act_plant'], [/搬了大半個時辰|石頭上一砸|橫樑/, 'ex_stonefall'], [/撬棍|劈了一堆柴/, 'st_woodcrack'],
    [/撈了滿滿一兜|落葉堆|見一樣撿一樣|看到什麼就撿什麼|摘下|雪蓮摘了|你們撿起來收好|撿到了|割了一大把|蓮蓬一摘|刮了一點蜜|刮進罐子|抖下幾顆/, 'act_harvest'],
    [/撥出來。蜂后|銅蜂/, 'ex_mech'], [/花貓/, 'st_cat'], [/黃狗/, 'st_dog'], [/戰馬|小紅馬|石馬/, 'st_horse', 0.5], [/劍雨|拔出了劍|把劍一柄|握住劍柄|請賜教|劍尖|拿掃帚當作?劍|兵器/, 'prop_blade'], [/小錘子|打鐵聲/, 'anvil_hit', 0.7],
    [/刻了/, 'st_rub'], [/帳冊|家書|紙上哪裡|工簿|水程簿|簿子裡|抄(了|完|下來|，)|海圖|殘卷|曆書|整疊紙|那張紙|，寫了/, 'prop_paper'], [/\d 文(、|）)|私房錢|碎銀|一把銅錢|新銅錢|銅錢(用麻繩|，沉|一枚)/, 'prop_coin'],
    [/^你們?(悄悄|輕手輕腳|躡手躡腳|放輕|踮著|貼著|沿著|從.{0,12}走(了)?過|繞|退|沒有坐下|不敢再出聲|摀著耳朵|背貼著)|退回去|退了(回來|出來)|走開了/, 'st_steps'],
    [/（(全隊)?體力 -[^、）]*）|好感 -/, 'ex_dull', 0.8], [/（.*(獲得|取得|學會|×|經驗 \+|名聲 \+|好感 \+|體力 \+|更容易找到|受到的傷害 -)/, 'ex_good'],
  ],
  // 回傳 true＝已經配好聲音，不用再照類別放
  log(text, cls) {
    try {
      const m = (cls === 'result' ? Act180.RES : Act180.LOG).find((x) => x[0].test(text));
      if (!m || Snd180.quiet()) return false;
      if (m[1] === 'ex_none') { setTimeout(() => { const r = Explore.run; if (r && !UI.dlg && !r.encounter && !r.battle && !Snd180.quiet()) Synth.sfx('ex_none'); }, 450); return true; }   // 接著就遇到事件的話，不用放「沒找到」
      if (cls === 'result') Synth.sfx(m[1], 0.05, m[2]); else Synth.sfx(m[1], m[2] || 0, m[3]);
      return true;
    } catch (e) { Dbg.err(e, 'v209log'); return false; }
  },
  // 坐下來吃的時候：爐火、碗筷、嚼東西的聲音，隔幾秒一下，收爐子就停
  meal(on) {
    const next = () => setTimeout(() => { if (!on()) return; if (!Snd180.quiet()) Synth.sfx(Act180.MEAL[Math.floor(Math.random() * Act180.MEAL.length)], 0, 0.6); next(); }, 2600 + Math.random() * 2600);
    next();
  },
  MEAL: ['ex_eat', 'prop_cup', 'inn_soup', 'ex_slurp', 'x_campfire', 'prop_cup'],

  // 顯示一句對話時叫一次（ui.js 的 renderDialog、ui-06 的 v140play）
  line(d) {
    try {
      if (!d || d.snd209 === d.i || Snd180.quiet() || !Sfx.on) return;
      d.snd209 = d.i; Act180.hush = false;
      const L = d.lines[d.i], s = Array.isArray(L) && L[0] === 'narr' && typeof L[1] === 'string' ? L[1] : '';
      if (!s) return;
      const m = Act180.LINE.find((x) => x[0].test(s)); if (!m) return;
      Act180.hush = m[4] === 'q'; Act180.say(m[1], m[3], m[2] || 0);
    } catch (e) { Dbg.err(e, 'v209line'); }
  },
});


// ===== [v221劇情曲] 感人、煽情、緊張的劇情從第一句就換曲子，演完換回來 =====
// 用途：作者 2026-12-28「這三首可以放進遊戲，依照適合的劇情切換（從該劇情開頭就可以換歌了）」
//  ・三首 mp3：BGM/感人劇情、BGM/煽情劇情、BGM/緊張劇情。告白、七夕、感情結局照舊放「七夕與感情結局用」（audio-01 的 v33music）
//  ・哪一場放哪一首：下面的 StoryBgm.T，寫那一場裡一小段一字不差的台詞（關鍵句）。改台詞要連這裡一起改，tools/check.js 會檢查關鍵句還在不在
//  ・中途才要換的：StoryBgm.TURN 寫 [從哪一句開始, 換成哪一首]，'' 是換回客棧原本的曲子
//  ・ui.js 的 UI.dialog 開場時叫 open、說完叫 close；接著還有下一段就等下一段決定，大家走完位才換回來，連著兩段同一首不會斷
//  ・祕境裡的劇情一律留在祕境的背景音（作者 2026-12-28：「在秘境的劇情都保持秘境背景音即可」）；感人的只留最重的（同一天：「感人的少一點」）
//  ・戰鬥中、踢館、比武、結局畫面不換；跳過劇情的時候不換，停在要選的地方才開始放
Object.assign(BGM_TRACKS, { st_sad: '感人劇情', st_allure: '煽情劇情', st_tense: '緊張劇情' });
BGM_RESTART.push('st_sad', 'st_allure', 'st_tense');
// 程式合成的音樂沒有這三首，借氣氛最近的：打烊後的客棧、桃溪河畔、荒山古墓
Object.assign(SYN_TRACKS, { st_sad: SYN_TRACKS.inn_night, st_allure: SYN_TRACKS.river, st_tense: SYN_TRACKS.tomb });

const StoryBgm = {
  key: null,   // 正在放的劇情曲
  t0: 0, tm: 0,
  // 這一場放哪一首；沒有就回傳 null
  find(lines) {
    if (!Array.isArray(lines)) return null;
    if (lines.song221) return lines.song221;
    if (lines.some((l) => l && l.bgm !== undefined)) return null;   // 自己指定了曲子的（告白、七夕、感情結局）
    const s = lines.map((l) => (Array.isArray(l) && typeof l[1] === 'string' ? l[1] : '')).join('\n');
    for (const k in StoryBgm.T) if (StoryBgm.T[k].some((p) => s.includes(p))) return k;
    return null;
  },
  // 這時候不換：出門探索的時候（一律留在祕境的背景音）、戰鬥中、踢館和品評、比武、結局
  no() {
    if (typeof G === 'undefined' || !G) return true;
    const r = Explore.run;
    return !!(r && (Game.phase === 'explore' || (!r.over && (r.battle || r.arena)))) || !!(BGM.ev && BGM.evDay === G.day) || Game.phase === 'ending';
  },
  set(k) {
    k = k || null;
    if (StoryBgm.key === k && (!k || BGM.held === k)) return;
    const own = !!StoryBgm.key && BGM.held === StoryBgm.key;   // 現在指定的曲子是這裡放的
    StoryBgm.key = k;
    if (k || own) BGM.hold(k);
  },
  // 說到第 d.i 句的時候該放哪一首：往回找最近一個換曲的地方，沒有就是這一場的曲子
  now(d) {
    for (let i = Math.min(d.i || 0, d.lines.length - 1); i >= 0; i--) {
      const l = d.lines[i], t = Array.isArray(l) && typeof l[1] === 'string' ? l[1] : '', x = t && StoryBgm.TURN.find((a) => t.includes(a[0]));
      if (x) return x[1] || null;
    }
    return d.song221 || null;
  },
  // 開場（走位進場之前）就換
  open(d) {
    try {
      clearInterval(StoryBgm.tm);
      d.song221 = StoryBgm.no() ? null : StoryBgm.find(d.lines);
      StoryBgm.set(Skip143.on || StoryBgm.no() ? null : StoryBgm.now(d));
    } catch (e) { Dbg.err(e, 'v221open'); }
  },
  // 每顯示一句叫一次。那一句自己指定的曲子（告白的 .bgm）還在放的時候不搶
  line(d) {
    try {
      if (!d || !Array.isArray(d.lines) || Skip143.on || StoryBgm.no() || (BGM.held && BGM.held !== StoryBgm.key)) return;
      StoryBgm.set(StoryBgm.now(d));
    } catch (e) { Dbg.err(e, 'v221line'); }
  },
  // 這一段說完：後面還接著一段就等它決定；大家走完位、回到平常的畫面才換回來
  close() {
    if (!StoryBgm.key) return;
    clearInterval(StoryBgm.tm); StoryBgm.t0 = Date.now();
    StoryBgm.tm = setInterval(() => {
      if (UI.telling() && !StoryBgm.no() && Date.now() - StoryBgm.t0 < 12000) return;
      clearInterval(StoryBgm.tm); StoryBgm.set(null);
    }, 300);
  },
  TURN: [
    ['整個桃溪鎮就被照醒了', 'st_tense'],   // 臘月初八，仙魔堵在門口（那天早上先補釘子的，從這一句開始）
    ['衛清商把劍收進了鞘裡', ''],   // 續了雲來之約，兩邊收手
    ['山裡的六根鎮脈釘，我都插緊了', 'st_sad'],   // 拿自己去壓井，守井一生
    ['三針下去，孩子「哇」地哭出聲來', ''],   // 白芷把孩子救回來了
    ['豈能丟下沒上完的菜', ''],   // 呂布決定不走了
  ],
  T: {
    // 感人：每位夥伴最多一場（胡九娘三場），再加主線的幾件大事
    //   劍無歸和瑤光之間的劇情（起衝突、送其中一位離開）不放，照客棧原本的音樂（作者 2026-12-31，v243）
    st_sad: [
      '叔父八月初一寄來的那封厚信封',   // 信裡說出親生父親是誰
      '最後一桌客人坐到燈油快見底了才走',   // 第一次聽見父親的聲音
      '沈硯從荒山回來，鞋底全是泥',   // 五個樵夫遺體送回家
      '盯著門上掛的那把小鐮刀',   // 沈大娘把墨羽認成兒子
      '秋水坐在後院補網。槐伯拄著鋤頭走過來',   // 兩家亡者的心結說開
      '海若推開門走了進來，頭髮還在滴水',   // 找到主人遺碗，記錄寫完
      '胡九娘坐在靠窗那桌，酒都沒開',   // 二十年前那碗麵的遺憾
      '那只沒人喝的酒杯，就擺在她身邊',   // 終於肯想念死去的哥哥
      '這天夜裡，胡九娘一個人坐在屋頂上',   // 想念哥哥，較短版本
      '跟上次一樣，袖口多了兩塊泥',   // 哥哥的冢立好，繫上舊紅繩
      '趕車的把一個舊包袱往櫃檯上一擱',   // 爹被帶走前留的話
      '大白天的，就是一片荒坡，野草長到膝蓋',   // 替娘上墳
      '這天晚上，沈大娘難得清醒',   // 母子說開抱著哭
      '手裡提著一只舊砂鍋',   // 母女重逢說開
      '少年在客棧住了好些天',   // 十一年的虧欠放下，哭
      '陪墨羽在舊屋後守了一夜',   // 養父捨命救人的真相
      '火光從背面透過來，塗黑的那一塊底下',   // 爹送不出去的劍
      '孫婆婆把夥計們一個個叫到大堂',   // 開茶餅敬丈夫
      '慧明禪師一個人出了門',   // 想起爹說的那句話
      '就走上了大堂的書台',   // 十二年後與師姊重逢
      '拇指來回蹭著一把小鋤頭',   // 孫女一家死於大水
      '用一口大鐵鍋燉了滿滿一鍋辣魚',   // 七碗湯祭七個弟兄
      '從燈塔的石縫裡取回名冊泡爛的頭幾頁',   // 想起本名與等娘
      '夜深了，甜姑還坐在灶前',   // 想起娘，放聲大哭
      '書箱裡滑出一本發黃的帳冊',   // 父親與四十一人餓死
      '白芷從古林採回了師父',   // 師父遺書，痛哭
      '秋水把那盞舊燈從船頭拿下來',   // 替哥哥點亮燈
      '表演台上只點了一盞燈',   // 替娘跳完最後一下
      '橋頭的葉家只剩一座空院子',   // 晚了十年，替娘回家
      '莫回請溫荷到大堂坐下',   // 鏡裡見亡祖母，落淚道別
      '門口有人在蹬鞋底的泥',   // 兩文錢帶出蘇嵐的身世
      '一早，驛站送來一個小布包',   // 亡父的墊肩布，捂臉聞味道
      '小七把紙條攤在燈下',   // 師父遺言與真相
      '都說這棵樹比誰的爺爺都老',   // 桃兒沒熬過那個冬天
      '那位常在那裡曬太陽的九十歲老翁',   // 桃兒沒熬過冬天
    ],
    // 煽情
    st_allure: [
      '門邊斜靠著一位美艷的女子',   // 入夜九娘現身，撩人的登場
      '月圓的夜裡，胡九娘坐在屋頂上',   // 月下屋頂看狐尾
      '小掌櫃，手給奴家。呵，抖什麼',   // 九娘在掌心點火
      '今晚月亮好，給你看一眼',   // 戀人夜裡看尾巴
      '今晚月亮好，給你看奴家原本的樣子',   // 戀人夜裡看狐狸的樣子
      '替奴家梳一下尾巴',   // 戀人替九娘梳尾巴
      '今晚月亮很亮，上屋頂去好不好',   // 紅綃約上屋頂跳舞
      '我教你三步。以後要是有人請我們喝喜酒',   // 紅綃貼身教舞步
      '順著領口壓平了',   // 紅綃替主角理衣領
    ],
    // 緊張
    st_tense: [
      '轎簾一掀，一個滿身綾羅的胖商人',   // 金大福上門逼賣，舊仇露面
      '門口同時進來了兩位客人',   // 仙魔兩邊雨夜在店裡對峙
      '靠門的兩桌客人忽然同時掀了桌子',   // 兩派弟子為殺父之仇拔刀劍
      '櫃檯上並排放著兩張帖子',   // 兩邊同一天要搶那口井
      '你爬上屋頂去收晾著的桌布',   // 屋頂上空出現天門裂痕
      '那道裂痕已經寬到白天也看得見',   // 縣志揭出臘月初八的災變
      '拍三下就停住，隔了一下子又是三下',   // 少年半夜帶傷來拍門
      '櫃檯上的更漏忽然停了一下',   // 蝕歲龍現形，只剩兩晚
      '紅衣的客人一個人站在門口',   // 魔教上門攤牌，兩難的選擇
      '有個人站在門邊。門閂還好好地插著',   // 天上來人，要收回仙脈
      '鎮東有個孩子發高燒，全身抽搐',   // 孩子命危，下針
      '東邊的天上裂開一道細細的白光',   // 白光來接，去留未定
      '白墨抄回來一本帳，沈硯帶回來一疊口供',   // 查出拿人命換時間
      '白衣的客人一個人站在門口',   // 得知仙脈真相和封脈壓力
      '櫃檯後面站著一個人。臉看不清',   // 深夜人影求救
    ],
    // 不是出門探索的時候演、但地點在祕境裡的：放那個祕境的曲子
    yunque: [
      '你陪鍾晚回到了雲海天闕',   // 空城報更，告別天闕
    ],
    sword: [
      '只見山頂的雲被劈開了三次',   // 呂布、劍無歸、瑤光又上了一次孤峰劍冢
    ],
    quarry: [
      '那根刻著「地火」的石柱從柱腳亮起',   // 守脈三人在熔岩深淵補符、埋桃核
      '那根釘子比上一次亮',   // 守脈三人又下去看
    ],
    mech: [
      '兩扇銅門，一扇歪在旁邊',   // 呂布去修地宮的大門
    ],
  },
};
if (typeof window !== 'undefined') window.StoryBgm = StoryBgm;

// ===== [v233laugh] 胡九娘在屋頂上的笑聲：作者選的真人錄音 =====
// 用途：作者 2026-12-28「改用這個但讓我可以調音高音細等」「就用這個」。sound/jiu-laugh.wav 是調好的定案，直接播
//  ・錄音要先載：演出表開場叫 Laugh233.load()，要笑的那一句叫 Laugh233.play()。載不到就不出聲
const Laugh233 = {
  buf: null, job: null, WET: 0.8, VOL: 0.5,
  load() {
    if (Laugh233.job) return Laugh233.job;
    return (Laugh233.job = fetch('sound/jiu-laugh.wav').then((r) => { if (!r.ok) throw new Error('讀不到笑聲'); return r.arrayBuffer(); })
      .then((b) => new OfflineAudioContext(1, 44100, 44100).decodeAudioData(b)).then((a) => { Laugh233.buf = a; })
      .catch((e) => { Laugh233.job = null; Dbg.err(e, 'v233laugh'); }));
  },
  play() { Laugh233.load().then(() => { if (Laugh233.buf) Act180.say('jiu_laugh', 1); }); },
};
Sfx.lib.jiu_laugh = (t, d) => {
  if (!Laugh233.buf) return;
  const o = Synth.bus(d, Laugh233.WET), s = Synth.ctx.createBufferSource();
  s.buffer = Laugh233.buf; o.gain.value = Laugh233.VOL; s.connect(o); s.start(t);
};

// ===== [v246mobsnd] 小怪有名字的招式：聲音跟著新的畫面 =====
// 用途：v246 把小怪和異種的招式重畫成看得出是哪一招（art-11 的 [v246mobfx]），聲音也照那個畫面補上
//  ・Voice41.attack 先找「種類」的 SKILL，沒有就用那個種類平常的出手聲（STYLE）；o.sub 是細分，跟畫面用的是同一個字
//  ・音量在 VOICE41.skVol：先找「種類:細分」，再找「種類」。數字是用 docs/音樂音效清點-工具-2026-12-25 的引擎量出來調到一樣大聲的
(function () {
  if (typeof Voice41 === 'undefined' || !Voice41.lib || !Sfx.part) return;
  const S = Voice41.lib.STYLE, K = Voice41.lib.SKILL, W = Sfx.whoosh, nz = Sfx.nz, clang = Sfx.clang, modal = Sfx.modal, thump = Sfx.thump, bubble = (d, t, f, v) => Sfx.bubble(d, t, f, v, 0.15);
  const { vox, VW, tn, woodKnock, stoneClack, boneKnock, glassTink, fireRoar, crackle, stickSlip, ratchet, thud, bellR, ping, hum, flap } = Sfx.part;
  const rnd = (a, b) => a + Math.random() * (b - a), times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const sand = (d, t, l, v) => nz(d, t, l, { type: 'bandpass', f0: 2300, f1: 1300, q: 0.7, v, a: l * 0.25, kind: 'grain' });
  const silk = (d, t, l, v) => nz(d, t, l, { type: 'bandpass', f0: 520, f1: 1500, q: 0.9, v, a: l * 0.35, kind: 'pink' });
  const crackers = (d, t, l, n, v) => times(n, (i) => { const x = t + l * (i + rnd(-0.3, 0.3)) / n + 0.02; nz(d, x, 0.035, { type: 'bandpass', f0: rnd(700, 1500), q: 0.9, v: v * rnd(0.5, 1), a: 0.0008, kind: 'white', drive: 'soft' }); thump(d, x, 210, 90, 0.05, v * 0.5); });
  const chain = (d, t, n, v) => times(n, (i) => modal(d, t + i * 0.05 * rnd(0.8, 1.2), [[rnd(1100, 1700), 20, 1], [rnd(2700, 3500), 18, 0.5]], v, 0.22, 0.003));

  const T = {
    tea(t, d) { nz(d, t, 0.16, { type: 'bandpass', f0: 1600, q: 0.8, v: 0.12, a: 0.03, kind: 'grain' }); W(d, t + 0.02, 0.18, 500, 1500, 0.12, 1.2); times(9, (i) => { woodKnock(d, t + 0.22 + i * 0.042 * rnd(0.7, 1.3), rnd(980, 1700), 0.13); }); nz(d, t + 0.3, 0.35, { type: 'bandpass', f0: 2600, q: 0.8, v: 0.06, a: 0.04, kind: 'grain' }); },
    sheath(t, d) { nz(d, t, 0.2, { type: 'bandpass', f0: 1900, f1: 4200, q: 1.6, v: 0.16, a: 0.12, kind: 'grain' }); clang(d, t + 0.14, 1480, 0.7, 0.07, 0.4, [1, 2.0, 3.01, 4.2]); W(d, t + 0.16, 0.14, 900, 3800, 0.24, 1.8); thud(d, t + 0.27, 150, 0.16, 0.2); },
    clamp(t, d) { W(d, t, 0.16, 380, 1200, 0.16, 1.2); [0, 0.03].forEach((k) => woodKnock(d, t + 0.19 + k, k ? 360 : 300, 0.4)); thud(d, t + 0.19, 120, 0.2, 0.26); nz(d, t + 0.33, 0.06, { type: 'bandpass', f0: 1700, q: 0.8, v: 0.2, a: 0.001, kind: 'pink' }); tn(d, t + 0.34, 0.45, { type: 'hollow', f0: 620, f1: 310, v: 0.06, a: 0.04, wet: 0.5 }); },
    gust(t, d) { nz(d, t, 0.34, { type: 'bandpass', f0: 420, f1: 1500, q: 1.3, v: 0.24, a: 0.16, kind: 'pink' }); nz(d, t + 0.24, 0.42, { type: 'bandpass', f0: 1500, f1: 520, q: 1.5, v: 0.24, a: 0.1, kind: 'pink' }); flap(d, t + 0.1, 3, 0.13, 0.12); },
    flock(t, d) { times(6, (i) => { const x = t + i * 0.07 * rnd(0.85, 1.15); nz(d, x, 0.12, { type: 'bandpass', f0: 700, f1: 2300, q: 1.5, v: 0.16, a: 0.03, kind: 'pink' }); nz(d, x + 0.08, 0.025, { type: 'bandpass', f0: rnd(1500, 2200), q: 1, v: 0.12, a: 0.001, kind: 'grain' }); }); W(d, t + 0.42, 0.24, 1700, 700, 0.14, 1.3); },
    crawl(t, d) { let x = t; times(13, (i) => { woodKnock(d, x, 560 + (i % 2) * 160, 0.09 + (i < 7 ? i : 13 - i) * 0.012); x += 0.042 * rnd(0.85, 1.15); }); nz(d, t, 0.6, { type: 'bandpass', f0: 800, f1: 1300, q: 0.9, v: 0.12, a: 0.2, kind: 'pink' }); thud(d, t + 0.24, 105, 0.3, 0.26); },
    three(t, d) { [0, 0.11, 0.23].forEach((k, i) => { W(d, t + k, 0.1, 620, 2700, 0.22, 1.7); clang(d, t + k + 0.07, [900, 980, 1100][i], 0.16, 0.06, 0.2, [1, 2.7, 4.3]); thump(d, t + k + 0.07, 190, 84, 0.08, 0.24); }); },
    gates(t, d) { [0, 0.09, 0.18, 0.27].forEach((k, i) => { W(d, t + k, 0.1, 560, 2500, 0.2, 1.7); woodKnock(d, t + k + 0.07, [780, 700, 840, 620][i], 0.16); }); thud(d, t + 0.36, 96, 0.34, 0.32); clang(d, t + 0.36, 760, 0.3, 0.07, 0.25, [1, 2.3, 3.7]); },
    sleeve(t, d) { silk(d, t, 0.3, 0.26); silk(d, t + 0.1, 0.34, 0.2); times(3, (i) => nz(d, t + 0.24 + i * 0.09, 0.1, { type: 'bandpass', f0: 900 + i * 200, q: 1, v: 0.16, a: 0.03, kind: 'pink' })); stickSlip(d, t + 0.42, 0.24, { p: 0.7 }, 0.08); },
    wake(t, d) { silk(d, t, 0.42, 0.26); vox(d, t + 0.06, 0.62, { type: 'hollow', f0: 523, fp: 659, pt: 0.4, f1: 587, F: VW.i, F1: VW.a, br: 0.25, vib: [5.4, 0.02, 0.2], v: 0.1, a: 0.1, wet: 0.7 }); silk(d, t + 0.46, 0.34, 0.2); },
    kick(t, d) { [0, 0.1, 0.2].forEach((k) => { nz(d, t + k, 0.13, { type: 'bandpass', f0: 1500, f1: 800, q: 0.9, v: 0.22, a: 0.02, kind: 'grain' }); thump(d, t + k, 150, 84, 0.05, 0.12); }); sand(d, t + 0.22, 0.6, 0.2); },
    sink(t, d) { nz(d, t, 0.85, { type: 'lowpass', f0: 420, f1: 150, v: 0.34, a: 0.16, kind: 'brown' }); sand(d, t + 0.05, 0.8, 0.2); times(4, (i) => bubble(d, t + 0.2 + i * 0.13 * rnd(0.8, 1.2), rnd(120, 210), 0.14)); },
    hot(t, d) { W(d, t, 0.1, 700, 2600, 0.2, 1.8); clang(d, t + 0.1, 1900, 0.2, 0.05, 0.3, [1, 2.76]); thump(d, t + 0.1, 210, 90, 0.07, 0.24); nz(d, t + 0.14, 0.6, { type: 'bandpass', f0: 2600, f1: 1500, q: 0.7, v: 0.16, a: 0.02, kind: 'white' }); crackle(d, t + 0.2, 0.4, 7, 0.12); },
    guide(t, d) { tn(d, t, 0.85, { type: 'hollow', f0: 440, f1: 523, v: 0.09, a: 0.16, wet: 0.65, vib: [4.6, 0.02, 0.12] }); bellR(d, t + 0.1, 587, 0.9, 0.06); nz(d, t + 0.16, 0.4, { type: 'bandpass', f0: 600, f1: 1200, q: 1.5, v: 0.14, a: 0.1, kind: 'pink', wet: 0.3 }); },
    roll(t, d) { times(3, (i) => { nz(d, t + i * 0.13, 0.06, { type: 'bandpass', f0: 2000, f1: 1200, q: 0.8, v: 0.16, a: 0.006, kind: 'grain' }); woodKnock(d, t + 0.07 + i * 0.13, 640 - i * 40, 0.2); }); bellR(d, t + 0.44, 196, 1.1, 0.1); },
    gulp(t, d) { nz(d, t, 0.3, { type: 'bandpass', f0: 260, f1: 1100, q: 1.2, v: 0.3, a: 0.2, kind: 'pink' }); tn(d, t + 0.3, 0.16, { type: 'sine', f0: 260, f1: 74, v: 0.34, a: 0.008 }); bubble(d, t + 0.34, 130, 0.26); bubble(d, t + 0.47, 96, 0.2); thud(d, t + 0.3, 92, 0.3, 0.3); },
    five(t, d) { nz(d, t, 0.62, { type: 'bandpass', f0: 380, f1: 1500, q: 1.6, v: 0.24, a: 0.3, kind: 'pink' }); tn(d, t + 0.04, 0.6, { type: 'hollow', f0: 220, f1: 494, v: 0.08, a: 0.2, wet: 0.4, vib: [8, 0.03, 0.08] }); times(6, (i) => bubble(d, t + 0.12 + i * 0.085, 260 + i * 60, 0.12)); tn(d, t + 0.66, 0.14, { type: 'sine', f0: 240, f1: 84, v: 0.26, a: 0.008 }); },
    heavy(t, d) { W(d, t, 0.2, 900, 240, 0.24, 1.2); thump(d, t + 0.18, 120, 36, 0.42, 0.62); thud(d, t + 0.18, 70, 0.55, 0.5); modal(d, t + 0.18, [[210, 8, 1.3], [470, 9, 0.8], [1050, 9, 0.35]], 0.42, 0.22, 0.006); times(6, () => stoneClack(d, t + 0.24 + Math.random() * 0.4, rnd(480, 1200), 0.12)); },
    herb(t, d) { [0.13, 0.36].forEach((k) => { thump(d, t + k, 170, 78, 0.09, 0.34); stoneClack(d, t + k, rnd(560, 720), 0.26); nz(d, t + k + 0.03, 0.14, { type: 'bandpass', f0: 1300, q: 0.9, v: 0.12, a: 0.03, kind: 'grain' }); }); times(3, (i) => ping(d, t + 0.44 + i * 0.09, Synth.hz(79 + i * 3), 0.05, 0.5, 0.6)); },
    drunk(t, d) { tn(d, t, 0.9, { type: 'hollow', f0: 392, f1: 330, v: 0.08, a: 0.14, wet: 0.5, vib: [3.2, 0.06, 0.05] }); times(5, (i) => bubble(d, t + 0.08 + i * 0.12 * rnd(0.8, 1.2), rnd(300, 560), 0.12)); nz(d, t, 0.7, { type: 'bandpass', f0: 700, f1: 1100, q: 1, v: 0.12, a: 0.24, kind: 'pink' }); times(3, (i) => ping(d, t + 0.3 + i * 0.13, Synth.hz([88, 86, 83][i]), 0.035, 0.4, 0.6)); },
    dream(t, d) { times(3, (i) => bubble(d, t + i * 0.06, 420 + i * 120, 0.14)); ping(d, t + 0.06, Synth.hz(84), 0.05, 0.5, 0.7); W(d, t + 0.14, 0.12, 260, 1100, 0.22, 1.2); thump(d, t + 0.25, 150, 52, 0.2, 0.56); nz(d, t + 0.25, 0.1, { type: 'lowpass', f0: 800, f1: 240, v: 0.24, a: 0.001, kind: 'brown' }); },
    earth(t, d) { [0, 0.13, 0.26].forEach((k) => nz(d, t + k, 0.13, { type: 'bandpass', f0: 900, f1: 480, q: 0.8, v: 0.26, a: 0.02, kind: 'grain' })); thud(d, t + 0.16, 84, 0.5, 0.42); times(6, () => stoneClack(d, t + 0.28 + Math.random() * 0.44, rnd(420, 900), 0.13)); },
    doze(t, d) { times(4, (i) => nz(d, t + i * 0.1, 0.24, { type: 'lowpass', f0: 900, f1: 320, v: 0.17, a: 0.05, kind: 'pink' })); tn(d, t + 0.1, 0.85, { type: 'hollow', f0: 440, f1: 294, v: 0.08, a: 0.14, wet: 0.65, vib: [3.6, 0.02, 0.2] }); times(2, (i) => ping(d, t + 0.3 + i * 0.22, Synth.hz(79 - i * 5), 0.045, 0.6, 0.7)); },
    string(t, d) { nz(d, t, 0.14, { type: 'bandpass', f0: 2600, q: 0.9, v: 0.1, a: 0.05, kind: 'white' }); crackers(d, t + 0.1, 0.66, 13, 0.34); },
    bloom(t, d) { [0.14, 0.28, 0.4, 0.53].forEach((k, i) => { thump(d, t + k, 150 - i * 8, 52, 0.17, 0.5); nz(d, t + k, 0.1, { type: 'bandpass', f0: 1000, f1: 500, q: 0.7, v: 0.3, a: 0.001, kind: 'white', drive: 'soft' }); crackle(d, t + k + 0.06, 0.3, 5, 0.12); }); },
    bar(t, d) { W(d, t, 0.18, 320, 1400, 0.26, 1.3); clang(d, t + 0.18, 420, 0.6, 0.13, 0.25, [1, 2.3, 3.7, 5.2]); thud(d, t + 0.18, 100, 0.26, 0.3); clang(d, t + 0.27, 860, 0.3, 0.05, 0.25, [1, 2.0, 3.01]); },
    doors(t, d) { stickSlip(d, t, 0.2, { p: 0.55 }, 0.16); thump(d, t + 0.21, 130, 42, 0.32, 0.64); modal(d, t + 0.21, [[185, 8, 1.3], [440, 9, 0.9], [1000, 9, 0.4]], 0.5, 0.24, 0.007); clang(d, t + 0.25, 700, 0.3, 0.06, 0.25, [1, 2.4, 3.9]); nz(d, t + 0.24, 0.4, { type: 'lowpass', f0: 700, f1: 200, v: 0.16, a: 0.02, kind: 'brown' }); },
    chainbreak(t, d) { chain(d, t, 5, 0.16); clang(d, t + 0.16, 620, 0.36, 0.14, 0.25, [1, 2.3, 3.7, 5.2]); thud(d, t + 0.16, 82, 0.42, 0.42); times(6, () => modal(d, t + 0.26 + Math.random() * 0.4, [[rnd(1200, 1900), 22, 1], [rnd(2700, 3500), 18, 0.4]], 0.12, 0.2, 0.003)); },
  };
  K.trick = (t, d, o) => (T[o.sub] || T.tea)(t, d, o);
  // 從天上落下來：刀、羽、琉璃、桂花
  K.rain = (t, d, o) => times(8, (i) => { const x = t + 0.08 + i * 0.062 * rnd(0.8, 1.2); if (o.sub === 'glass') { W(d, x, 0.08, 2200, 1200, 0.08, 1.8); glassTink(d, x + 0.07, rnd(1700, 3200), 0.07, 0.4); } else if (o.sub === 'osm') { nz(d, x, 0.06, { type: 'bandpass', f0: rnd(1500, 2300), q: 1, v: 0.11, a: 0.006, kind: 'grain' }); if (i % 2) ping(d, x, Synth.hz([76, 79, 81, 84][i >> 1]), 0.045, 0.4, 0.5); } else { W(d, x, 0.1, 2400, 800, 0.17, 1.8); if (o.sub === 'feather') nz(d, x + 0.07, 0.05, { type: 'bandpass', f0: rnd(1300, 1900), q: 1, v: 0.14, a: 0.002, kind: 'grain' }); else if (i % 2 === 0) clang(d, x + 0.07, rnd(1300, 1800), 0.2, 0.05, 0.25); } });
  // 星燈：一盞一盞亮起來
  K.lamp = (t, d, o) => { times(o.sub === 'hall' ? 5 : 2, (i) => { const x = t + i * 0.1; bellR(d, x, Synth.hz([67, 72, 74, 79, 81][i]), 0.9, 0.05); nz(d, x, 0.16, { type: 'bandpass', f0: 500, f1: 1300, q: 1.4, v: 0.12, a: 0.06, kind: 'pink' }); }); hum(d, t + 0.1, 0.7, 220, 0.1, 0.4); };
  // 照平常的出手聲，再加上那一招的東西
  const plus = (k, more) => { K[k] = (t, d, o) => { S[k](t, d, o); const f = more[o.sub]; if (f) f(t, d, o); }; };
  plus('bite', {
    stone(t, d) { times(5, (i) => stoneClack(d, t + 0.1 + i * 0.05 * rnd(0.7, 1.3), rnd(620, 1300), 0.16)); },
    gear(t, d) { ratchet(d, t, { p: 1, v: 1 }, 5, 0.04, 0.7); clang(d, t + 0.13, 780, 0.2, 0.07, 0.2, [1, 2.3, 3.7]); },
    reef(t, d) { [0.1, 0.2].forEach((k) => { boneKnock(d, t + k, rnd(700, 900), 0.26); stoneClack(d, t + k + 0.02, rnd(500, 800), 0.18); }); },
    pinc(t, d) { [0.1, 0.17].forEach((k) => boneKnock(d, t + k, rnd(820, 1050), 0.28)); },
    sea(t, d) { nz(d, t, 0.34, { type: 'bandpass', f0: 240, f1: 900, q: 1, v: 0.24, a: 0.2, kind: 'pink' }); thud(d, t + 0.2, 70, 0.4, 0.36); bubble(d, t + 0.34, 120, 0.2); },
    maw(t, d) { thud(d, t + 0.14, 66, 0.44, 0.4); bubble(d, t + 0.3, 110, 0.2); },
    shadow(t, d) { nz(d, t, 0.3, { type: 'bandpass', f0: 360, f1: 1200, q: 1.6, v: 0.16, a: 0.14, kind: 'pink', wet: 0.5 }); },
  });
  plus('claw', {
    star(t, d) { times(3, (i) => ping(d, t + 0.06 + i * 0.06, Synth.hz(86 + i * 3), 0.04, 0.35, 0.5)); },
    ghost(t, d) { vox(d, t, 0.5, { type: 'rasp', f0: 104, f1: 70, F: VW.o, F1: VW.u, br: 0.5, v: 0.1, a: 0.08, wet: 0.4 }); },
    morph(t, d) { nz(d, t, 0.14, { type: 'lowpass', f0: 1100, f1: 320, v: 0.18, a: 0.01, kind: 'pink' }); },
  });
  plus('rush', {
    shell(t, d) { thud(d, t + 0.14, 84, 0.36, 0.36); woodKnock(d, t + 0.14, 330, 0.34); },
    horn(t, d) { boneKnock(d, t + 0.14, 620, 0.34); thud(d, t + 0.14, 96, 0.3, 0.32); },
  });
  plus('peck', { dive(t, d) { W(d, t, 0.2, 1900, 620, 0.2, 1.5); flap(d, t + 0.24, 2, 0.08, 0.14); } });
  plus('slash', {
    bone(t, d) { [0.06, 0.16].forEach((k) => boneKnock(d, t + k, rnd(760, 1150), 0.24)); },
    chop(t, d) { woodKnock(d, t + 0.1, 420, 0.3); thud(d, t + 0.1, 130, 0.2, 0.2); ratchet(d, t, { p: 1, v: 1 }, 3, 0.04, 0.5); },
    shadow(t, d) { tn(d, t, 0.4, { type: 'hollow', f0: 520, f1: 180, v: 0.08, a: 0.02, wet: 0.5 }); },
    ghost(t, d) { tn(d, t, 0.5, { type: 'hollow', f0: 294, f1: 220, v: 0.08, a: 0.04, wet: 0.6 }); clang(d, t + 0.1, 640, 0.3, 0.06, 0.3, [1, 2.4, 3.9]); },
  });
  plus('sweep', {
    axe(t, d) { thud(d, t + 0.16, 88, 0.36, 0.38); stoneClack(d, t + 0.16, 560, 0.28); },
    flag(t, d) { nz(d, t + 0.04, 0.34, { type: 'lowpass', f0: 900, f1: 260, v: 0.3, a: 0.05, kind: 'pink' }); [0.1, 0.18].forEach((k) => nz(d, t + k, 0.03, { type: 'bandpass', f0: 800, q: 0.8, v: 0.22, a: 0.001, kind: 'pink' })); },
    ring(t, d) { bellR(d, t + 0.06, 659, 0.8, 0.05); clang(d, t + 0.12, 980, 0.5, 0.06, 0.35, [1, 2.0, 3.01]); },
    tail(t, d) { times(2, (i) => ping(d, t + 0.1 + i * 0.1, Synth.hz(83 + i * 4), 0.035, 0.4, 0.5)); },
  });
  plus('slam', { pestle(t, d) { thump(d, t + 0.14, 150, 62, 0.16, 0.4); stoneClack(d, t + 0.14, 600, 0.3); } });
  plus('vine', { whip(t, d) { W(d, t, 0.1, 900, 3200, 0.2, 1.9); nz(d, t + 0.1, 0.03, { type: 'bandpass', f0: 1900, q: 0.8, v: 0.28, a: 0.0006, kind: 'white', drive: 'soft' }); } });
  plus('sword', { pierce(t, d) { clang(d, t + 0.04, 1240, 0.7, 0.07, 0.4, [1, 2.0, 3.01, 4.2]); } });
  plus('spell', {
    mask(t, d) { times(3, (i) => { W(d, t + i * 0.1, 0.12, 500, 1600, 0.14, 1.5); woodKnock(d, t + 0.08 + i * 0.1, 520 + i * 90, 0.16); }); },
    phantom(t, d) { times(3, (i) => W(d, t + i * 0.11, 0.2, 1300, 3400, 0.11, 2)); tn(d, t, 0.6, { type: 'hollow', f0: 494, f1: 392, v: 0.07, a: 0.1, wet: 0.65 }); },
  });
  // 原本就有的種類，補上新的細分
  const old = Object.assign({}, K), add = (k, M) => { K[k] = (t, d, o) => (M[o.sub] || old[k])(t, d, o); };
  const hoofs = (d, t, v) => [0, 0.09, 0.19, 0.28].forEach((k, i) => { thump(d, t + k, i % 2 ? 150 : 128, 58, 0.11, v * (i > 1 ? 1 : 0.8)); woodKnock(d, t + k, i % 2 ? 520 : 440, v * 0.45); });
  add('rock', {
    hoof(t, d) { hoofs(d, t + 0.08, 0.5); thud(d, t + 0.27, 74, 0.4, 0.3); },
    firehoof(t, d) { hoofs(d, t + 0.08, 0.46); fireRoar(d, t + 0.16, 0.6, 0.22); },
    fist(t, d) { W(d, t, 0.13, 220, 820, 0.24, 1.2); thump(d, t + 0.13, 130, 44, 0.3, 0.6); nz(d, t + 0.13, 0.14, { type: 'lowpass', f0: 900, f1: 220, v: 0.3, a: 0.001, kind: 'brown' }); boneKnock(d, t + 0.14, 520, 0.2); },
    ice(t, d) { old.rock(t, d, { sub: '' }); times(5, () => glassTink(d, t + 0.14 + Math.random() * 0.34, rnd(1600, 2900), 0.06, 0.45)); },
    jade(t, d) { W(d, t, 0.13, 240, 820, 0.2, 1.2); thud(d, t + 0.13, 84, 0.46, 0.42); modal(d, t + 0.13, [[880, 40, 1], [2110, 30, 0.4]], 0.3, 0.5, 0.003); times(4, () => stoneClack(d, t + 0.2 + Math.random() * 0.34, rnd(700, 1400), 0.12)); },
    anchor(t, d) { chain(d, t, 5, 0.14); W(d, t + 0.02, 0.14, 240, 800, 0.22, 1.2); clang(d, t + 0.16, 460, 0.7, 0.15, 0.3, [1, 2.3, 3.7, 5.2]); thud(d, t + 0.16, 72, 0.5, 0.44); },
  });
  add('web', {
    coil(t, d) { stickSlip(d, t, 0.34, { p: 0.6 }, 0.2); nz(d, t, 0.6, { type: 'bandpass', f0: 620, f1: 1100, q: 0.8, v: 0.22, a: 0.2, kind: 'grain' }); thud(d, t + 0.3, 88, 0.34, 0.3); stickSlip(d, t + 0.36, 0.28, { p: 0.45 }, 0.22); },
    drain(t, d) { stickSlip(d, t, 0.26, { p: 0.9 }, 0.2); nz(d, t + 0.16, 0.56, { type: 'bandpass', f0: 320, f1: 1200, q: 1.5, v: 0.22, a: 0.26, kind: 'pink' }); times(5, (i) => bubble(d, t + 0.24 + i * 0.085, 200 + i * 45, 0.14)); },
    myce(t, d) { times(5, (i) => nz(d, t + i * 0.06, 0.09, { type: 'bandpass', f0: rnd(700, 1200), q: 1.2, v: 0.14, a: 0.02, kind: 'grain' })); times(4, () => bubble(d, t + 0.14 + Math.random() * 0.4, rnd(220, 420), 0.14)); stickSlip(d, t + 0.2, 0.24, { p: 1.1 }, 0.1); },
  });
  add('sound', {
    roar(t, d) { vox(d, t, 0.95, { type: 'rasp', f0: 168, fp: 300, pt: 0.35, f1: 190, F: VW.o, F1: VW.a, subh: 0.3, br: 0.25, jit: 0.03, v: 1.5, a: 0.1, hold: 0.55, wet: 0.5 }); },
    cry(t, d) { [0, 0.34].forEach((k, i) => vox(d, t + k, i ? 0.62 : 0.3, { type: 'reed', f0: i ? 830 : 700, fp: i ? 990 : 880, pt: 0.25, f1: i ? 620 : 740, F: VW.a, F1: VW.e, fs: 1.3, br: 0.2, jit: 0.02, vib: [7, 0.03, 0.1], v: i ? 1 : 0.7, a: 0.03, hold: 0.5, wet: 0.6 })); },
  });
  add('poison', {
    spore(t, d) { T.doze(t, d); },
    prism(t, d, o) { old.poison(t, d, o); times(4, (i) => glassTink(d, t + 0.1 + i * 0.1, rnd(1500, 2600), 0.05, 0.5)); },
  });
  add('flurry', {
    mask(t, d) { times(6, (i) => { const x = t + i * 0.065 * rnd(0.8, 1.25); W(d, x, 0.1, 700, 2300, 0.14, 1.7); woodKnock(d, x + 0.07, rnd(480, 760), 0.15); }); },
    broken(t, d) { times(6, (i) => { const x = t + i * 0.062 * rnd(0.8, 1.25); W(d, x, 0.1, 1000, 3000, 0.16, 1.8); clang(d, x + 0.07, rnd(900, 1400), 0.12, 0.055, 0.2, [1, 1.7, 2.9]); }); },
  });
  add('frost', { spike(t, d, o) { old.frost(t, d, o); times(3, (i) => modal(d, t + 0.16 + i * 0.07, [[rnd(700, 1000), 16, 1], [rnd(1700, 2300), 16, 0.5]], 0.2, 0.2, 0.004)); } });
  add('spear', { snap(t, d, o) { old.spear(t, d, o); clang(d, t + 0.22, 620, 0.18, 0.09, 0.2, [1, 1.7, 2.9]); }, blood(t, d, o) { old.spear(t, d, Object.assign({}, o, { sub: 'coral' })); times(5, (i) => bubble(d, t + 0.34 + i * 0.07, 180 + i * 40, 0.13)); } });
  // 擂台上的人：拿什麼就是什麼聲音。打一個人的大約在 0.18 秒打到，掃過全隊的從 0.33 秒起一個一個打到
  const body = (d, t, v = 0.5) => { thump(d, t, 150, 58, 0.13, v); nz(d, t, 0.06, { type: 'lowpass', f0: 1100, f1: 300, v: v * 0.5, a: 0.001, kind: 'brown' }); };
  const slosh = (d, t, n, v) => times(n, (i) => bubble(d, t + i * 0.05 * rnd(0.8, 1.3), rnd(240, 520), v)), sizzle = (d, t, l, v) => { nz(d, t, l, { type: 'bandpass', f0: 3600, f1: 2200, q: 0.6, v, a: 0.01, kind: 'white' }); crackle(d, t + 0.03, l * 0.8, 6, v * 0.9); };
  const gourdHit = (d, t, v) => { modal(d, t, [[310, 9, 1.2], [690, 9, 0.6], [1240, 10, 0.25]], v, 0.2, 0.004); thump(d, t, 180, 70, 0.1, v * 0.9); };
  const hits = (f) => [0.33, 0.4, 0.47].forEach(f);
  const MAN = {
    drunk(t, d) { [0.1, 0.2, 0.3, 0.42].forEach((k, i) => { W(d, t + k - 0.08, 0.09, 420, 1500 + i * 120, 0.16, 1.4); body(d, t + k, i === 3 ? 0.66 : 0.4); }); slosh(d, t + 0.12, 5, 0.12); },
    snow(t, d) { nz(d, t, 0.16, { type: 'bandpass', f0: 4200, q: 1.2, v: 0.05, a: 0.1, kind: 'grain' }); W(d, t + 0.12, 0.12, 1400, 5200, 0.3, 2.2); clang(d, t + 0.19, 1720, 0.9, 0.08, 0.45, [1, 2.0, 3.01, 4.2]); times(7, (i) => glassTink(d, t + 0.24 + i * 0.045 * rnd(0.7, 1.3), rnd(2300, 3900), 0.045, 0.5)); },
    gourdft(t, d) { W(d, t, 0.16, 300, 1000, 0.16, 1.2); gourdHit(d, t + 0.18, 0.5); slosh(d, t + 0.2, 4, 0.16); gourdHit(d, t + 0.42, 0.2); gourdHit(d, t + 0.56, 0.1); },
    ladle(t, d) { W(d, t + 0.02, 0.15, 500, 1900, 0.2, 1.4); modal(d, t + 0.18, [[620, 46, 1], [1490, 40, 0.55], [2710, 30, 0.3]], 0.5, 0.6, 0.002); thump(d, t + 0.18, 190, 80, 0.1, 0.4); sizzle(d, t + 0.24, 0.5, 0.13); },
    pfan(t, d) { [0.06, 0.27].forEach((k) => { nz(d, t + k, 0.22, { type: 'bandpass', f0: 360, f1: 1300, q: 1.1, v: 0.34, a: 0.09, kind: 'pink' }); nz(d, t + k + 0.1, 0.03, { type: 'bandpass', f0: 1100, q: 0.8, v: 0.26, a: 0.001, kind: 'pink' }); times(5, (i) => woodKnock(d, t + k + 0.14 + i * 0.02, rnd(1500, 2500), 0.06)); }); },
    hammer(t, d) { W(d, t + 0.02, 0.18, 260, 900, 0.26, 1.2); modal(d, t + 0.21, [[940, 70, 1], [2230, 60, 0.6], [3650, 44, 0.3]], 1.1, 1, 0.001); clang(d, t + 0.21, 940, 0.9, 0.12, 0.35, [1, 2.37, 3.88]); thud(d, t + 0.21, 74, 0.4, 0.34); crackle(d, t + 0.24, 0.5, 11, 0.3); times(4, () => stoneClack(d, t + 0.28 + Math.random() * 0.34, rnd(500, 1100), 0.1)); },
    bellows(t, d) { nz(d, t, 0.19, { type: 'bandpass', f0: 300, f1: 620, q: 0.9, v: 0.24, a: 0.05, kind: 'grain' }); woodKnock(d, t + 0.19, 260, 0.6); thud(d, t + 0.19, 92, 0.34, 0.34); nz(d, t + 0.24, 0.42, { type: 'bandpass', f0: 420, f1: 1500, q: 0.9, v: 0.6, a: 0.05, kind: 'pink' }); stickSlip(d, t + 0.5, 0.2, { p: 0.6 }, 0.1); },
    whip9(t, d) { chain(d, t, 4, 0.16); W(d, t + 0.05, 0.13, 900, 3600, 0.22, 1.9); nz(d, t + 0.18, 0.03, { type: 'bandpass', f0: 2100, q: 0.8, v: 0.34, a: 0.0006, kind: 'white', drive: 'soft' }); clang(d, t + 0.18, 1340, 0.3, 0.1, 0.3, [1, 2.3, 3.7]); chain(d, t + 0.34, 5, 0.11); },
    poker(t, d) { [0.13, 0.31].forEach((k) => { W(d, t + k - 0.09, 0.1, 520, 1900, 0.18, 1.5); woodKnock(d, t + k, 480, 0.26); body(d, t + k, 0.4); sizzle(d, t + k + 0.02, 0.26, 0.15); }); },
    oar(t, d) { W(d, t + 0.02, 0.18, 240, 900, 0.3, 1.1); woodKnock(d, t + 0.19, 230, 0.5); thud(d, t + 0.19, 84, 0.42, 0.5); nz(d, t + 0.2, 0.44, { type: 'bandpass', f0: 1300, f1: 520, q: 0.7, v: 0.32, a: 0.02, kind: 'pink' }); slosh(d, t + 0.26, 6, 0.14); },
    kick(t, d) { flap(d, t, 2, 0.06, 0.2); W(d, t + 0.02, 0.16, 360, 1700, 0.26, 1.3); body(d, t + 0.18, 0.74); nz(d, t + 0.18, 0.04, { type: 'bandpass', f0: 900, q: 0.8, v: 0.34, a: 0.0008, kind: 'white', drive: 'soft' }); nz(d, t + 0.3, 0.2, { type: 'bandpass', f0: 1100, f1: 600, q: 0.8, v: 0.1, a: 0.03, kind: 'grain' }); },
    palm(t, d) { tn(d, t, 0.3, { type: 'hollow', f0: 262, f1: 392, v: 0.1, a: 0.12, wet: 0.5 }); W(d, t + 0.06, 0.16, 300, 1100, 0.2, 1.2); thump(d, t + 0.22, 130, 46, 0.22, 0.6); bellR(d, t + 0.22, 523, 0.9, 0.06); hum(d, t + 0.24, 0.5, 196, 0.1, 0.4); },
    bfly(t, d) { times(5, (i) => { const x = t + 0.05 + i * 0.066; nz(d, x, 0.07, { type: 'bandpass', f0: 1500, f1: 3200, q: 1.5, v: 0.14, a: 0.02, kind: 'pink' }); W(d, x + 0.04, 0.05, 2400, 4600, 0.12, 2.2); ping(d, x + 0.07, Synth.hz([88, 91, 86, 93, 90][i]), 0.035, 0.3, 0.5); }); },
    saber(t, d) { [0.12, 0.28].forEach((k, i) => { W(d, t + k - 0.09, 0.11, 700 + i * 200, 3000, 0.26, 1.8); clang(d, t + k, 1180 - i * 190, 0.4, 0.09, 0.3, [1, 2.0, 3.01, 4.2]); body(d, t + k, 0.3); }); },
    phantom(t, d) { times(3, (i) => W(d, t + 0.03 + i * 0.045, 0.12, 800, 3200, 0.15, 1.9)); tn(d, t, 0.5, { type: 'hollow', f0: 466, f1: 311, v: 0.08, a: 0.04, wet: 0.6 }); clang(d, t + 0.19, 1060, 0.5, 0.09, 0.4, [1, 2.0, 3.01]); body(d, t + 0.19, 0.36); },
    butt(t, d) { W(d, t, 0.14, 260, 900, 0.22, 1.2); modal(d, t + 0.15, [[260, 9, 1.2], [590, 9, 0.7], [1900, 24, 0.2]], 0.5, 0.2, 0.003); thump(d, t + 0.15, 130, 46, 0.22, 0.66); nz(d, t + 0.2, 0.3, { type: 'bandpass', f0: 800, f1: 400, q: 0.8, v: 0.12, a: 0.03, kind: 'grain' }); },
    mallet(t, d) { [[0.18, 0.62], [0.385, 0.78]].forEach(([k, v], i) => { W(d, t + k - 0.1, 0.11, 300, 1000, 0.14, 1.2); thump(d, t + k, i ? 120 : 138, i ? 62 : 74, 0.42, v); tn(d, t + k, 0.55, { type: 'sine', f0: i ? 104 : 118, f1: i ? 72 : 84, v: 0.24, a: 0.004 }); nz(d, t + k, 0.05, { type: 'lowpass', f0: 1500, f1: 400, v: 0.3, a: 0.0008, kind: 'brown' }); }); },
    needle(t, d) { [0.1, 0.21, 0.31].forEach((k, i) => { W(d, t + k - 0.08, 0.08, 3000, 5200, 0.1, 2.6); ping(d, t + k, Synth.hz(95 + i * 2), 0.07, 0.35, 0.6); nz(d, t + k, 0.012, { type: 'bandpass', f0: 5200, q: 1.4, v: 0.2, a: 0.0005, kind: 'white' }); }); nz(d, t + 0.36, 0.44, { type: 'bandpass', f0: 2600, f1: 900, q: 1.6, v: 0.1, a: 0.04, kind: 'pink' }); },
    grab(t, d) { nz(d, t, 0.2, { type: 'bandpass', f0: 260, f1: 1000, q: 1.3, v: 0.3, a: 0.1, kind: 'pink' }); body(d, t + 0.18, 0.5); stickSlip(d, t + 0.2, 0.2, { p: 0.5 }, 0.2); W(d, t + 0.34, 0.12, 700, 2600, 0.26, 1.6); body(d, t + 0.4, 0.6); slosh(d, t + 0.42, 5, 0.14); },
    finger(t, d) { tn(d, t, 0.2, { type: 'hollow', f0: 330, f1: 660, v: 0.1, a: 0.06, wet: 0.5 }); nz(d, t + 0.16, 0.02, { type: 'bandpass', f0: 2600, q: 1, v: 0.24, a: 0.0006, kind: 'white' }); nz(d, t + 0.18, 0.5, { type: 'bandpass', f0: 380, f1: 1700, q: 1.8, v: 0.24, a: 0.34, kind: 'pink' }); times(6, (i) => bubble(d, t + 0.22 + i * 0.06, 260 + i * 50, 0.12)); tn(d, t + 0.18, 0.5, { type: 'hollow', f0: 196, f1: 147, v: 0.09, a: 0.08, wet: 0.5 }); },
    jab(t, d) { [0.12, 0.27].forEach((k) => { W(d, t + k - 0.08, 0.09, 420, 1500, 0.18, 1.4); body(d, t + k, 0.52); }); },
  };
  const SWP = {
    gourd(t, d) { times(3, (i) => W(d, t + i * 0.1, 0.14, 240 + i * 60, 760 + i * 160, 0.2, 1.2)); hits((k, i) => { gourdHit(d, t + k, 0.44 - i * 0.05); }); slosh(d, t + 0.34, 7, 0.14); },
    oil(t, d) { slosh(d, t, 3, 0.18); W(d, t + 0.04, 0.18, 420, 1500, 0.18, 1.3); [0.28, 0.34, 0.4, 0.46, 0.54].forEach((k) => nz(d, t + k, 0.05, { type: 'bandpass', f0: rnd(900, 1700), q: 1, v: 0.22, a: 0.001, kind: 'pink' })); sizzle(d, t + 0.3, 0.75, 0.17); },
    spark(t, d) { modal(d, t + 0.16, [[1040, 70, 1], [2460, 60, 0.6], [3900, 44, 0.3]], 0.9, 0.9, 0.001); clang(d, t + 0.16, 1040, 0.8, 0.1, 0.35, [1, 2.37, 3.88]); thud(d, t + 0.16, 80, 0.34, 0.2); crackle(d, t + 0.2, 0.3, 8, 0.3); crackers(d, t + 0.4, 0.36, 10, 0.3); crackle(d, t + 0.42, 0.5, 16, 0.44); },
    fwhip(t, d) { W(d, t, 0.3, 300, 1500, 0.24, 1.2); fireRoar(d, t + 0.06, 0.8, 0.26); chain(d, t + 0.1, 4, 0.1); hits((k) => nz(d, t + k, 0.03, { type: 'bandpass', f0: 1900, q: 0.8, v: 0.28, a: 0.0006, kind: 'white', drive: 'soft' })); crackle(d, t + 0.36, 0.5, 9, 0.16); },
    oar(t, d) { W(d, t, 0.34, 220, 800, 0.28, 1); nz(d, t + 0.04, 0.8, { type: 'bandpass', f0: 420, f1: 1400, q: 0.7, v: 0.32, a: 0.26, kind: 'pink' }); hits((k) => { woodKnock(d, t + k, 250, 0.26); thud(d, t + k, 100, 0.2, 0.24); }); slosh(d, t + 0.4, 8, 0.14); },
    tail(t, d) { silk(d, t, 0.5, 0.34); W(d, t + 0.1, 0.34, 320, 1100, 0.2, 1.1); hits((k, i) => { nz(d, t + k, 0.1, { type: 'lowpass', f0: 900, f1: 300, v: 0.34, a: 0.004, kind: 'pink' }); ping(d, t + k + 0.03, Synth.hz(83 + i * 4), 0.035, 0.5, 0.6); }); },
    scale(t, d) { flap(d, t, 5, 0.09, 0.08); times(14, (i) => ping(d, t + 0.16 + i * 0.05 * rnd(0.7, 1.3), Synth.hz([88, 91, 93, 95, 98, 100][(i * 5) % 6]), 0.03, 0.5, 0.8)); nz(d, t + 0.2, 0.7, { type: 'bandpass', f0: 5200, f1: 3200, q: 0.9, v: 0.06, a: 0.2, kind: 'grain' }); },
    sand(t, d) { nz(d, t, 0.95, { type: 'lowpass', f0: 300, f1: 900, v: 0.34, a: 0.34, kind: 'brown' }); sand(d, t + 0.04, 0.95, 0.3); hits((k) => thud(d, t + k, 90, 0.24, 0.22)); },
    spear(t, d) { W(d, t, 0.34, 380, 2400, 0.3, 1.4); hits((k, i) => { clang(d, t + k, 900 + i * 110, 0.26, 0.08, 0.25, [1, 2.3, 3.7]); body(d, t + k, 0.34); }); },
    knife(t, d) { clang(d, t, 2300, 0.4, 0.05, 0.3, [1, 2.0, 3.01]); W(d, t + 0.06, 0.28, 1600, 4800, 0.28, 2.2); hits((k) => { nz(d, t + k, 0.05, { type: 'bandpass', f0: 2400, f1: 900, q: 1, v: 0.28, a: 0.001, kind: 'pink' }); }); slosh(d, t + 0.44, 5, 0.1); },
    plain(t, d) { W(d, t, 0.36, 320, 2000, 0.32, 1.3); hits((k) => body(d, t + k, 0.44)); },
  };
  K.man = (t, d, o) => (MAN[o.sub] || MAN.jab)(t, d, o);
  K.mansw = (t, d, o) => (SWP[o.sub] || SWP.plain)(t, d, o);
  Object.assign(VOICE41.skVol, {
    'frost:spike': 1.95, 'flurry:leaf': 4.78, 'flurry:petal': 4.78, 'flurry:feather': 4.78, 'rain:feather': 4.68, 'flurry:mirror': 1.95, 'flurry:wing': 4.78,
    'flurry:broken': 1.33, 'rain:blade': 2, 'flurry:blade': 1.93, 'sword:pierce': 0.88, 'flame:wisp': 2.34, 'flame:fox': 2.34, 'rock:firehoof': 1.64, 'poison:spore': 1.7,
    'web:vine': 3.8, 'web:chain': 3.94, 'web:drain': 2.76, 'sound:drum': 1.63, 'sound:bell': 1.39, 'sand:star': 2.46, 'sand:time': 2.22, 'thunder:cloud': 1.78,
    'thunder:claw': 1.78, 'thunder:tent': 1.78, thunder: 1.78, 'spear:coral': 1.92, 'spear:blood': 1.92, 'slash:ghost': 1.13, 'rock:jade': 1.6, 'rock:anchor': 0.61,
    'bite:reef': 1.8, 'bite:gear': 1.52, 'sweep:axe': 2.39, 'sweep:ring': 1.16, 'sweep:tail': 2.06, 'sweep:flag': 1.99, 'flurry:mask': 4.52, 'spell:mask': 2.14,
    'spell:phantom': 1.72, 'trick:herb': 1.68, 'water:heal': 2.59, 'web:coil': 3.16, 'sound:cry': 0.06, 'claw:star': 1.75, 'bite:pinc': 1.72, 'trick:chainbreak': 0.74,
    'peck:dive': 1.94, 'web:myce': 3.16, 'vine:whip': 2.09, 'slash:chop': 1.27, 'spear:snap': 1.01, 'sound:roar': 0.13, lamp: 2.19, 'lamp:hall': 1.53, 'trick:tea': 4.79,
    'trick:sheath': 0.89, 'trick:clamp': 2.82, 'trick:gust': 2.69, 'trick:flock': 4.9, 'trick:crawl': 2.75, 'trick:three': 1.58, 'trick:gates': 1.3, 'trick:sleeve': 2.48,
    'trick:wake': 1.72, 'trick:kick': 8.51, 'trick:sink': 2.72, 'trick:hot': 1.62, 'rain:glass': 4.68, 'trick:guide': 1.35, 'trick:roll': 2.92, 'trick:gulp': 1.55,
    'trick:five': 1.97, 'trick:heavy': 1, 'rain:osm': 2.11, 'trick:drunk': 2.21, 'trick:dream': 1.29, 'trick:earth': 1.76, 'trick:doze': 1.7, 'trick:string': 1.66,
    'trick:bloom': 1.23, 'trick:bar': 0.78, 'trick:doors': 1.02, 'man:drunk': 1.41, 'mansw:gourd': 1.46, 'man:gourdft': 1.7, 'man:ladle': 1.8, 'mansw:oil': 1.8,
    'man:pfan': 2.51, 'man:hammer': 0.6, 'mansw:spark': 0.73, 'man:bellows': 1.64, 'mansw:fwhip': 1.62, 'man:poker': 1.66, 'man:oar': 1.36, 'mansw:oar': 1.55,
    'man:kick': 1.35, 'man:palm': 1.41, 'mansw:tail': 1.78, 'man:bfly': 2, 'mansw:scale': 1.55, 'mansw:sand': 1.74, 'man:butt': 1.32, 'man:needle': 1.5, 'man:grab': 1.45,
    'mansw:knife': 1.3, 'man:finger': 2.29, 'man:jab': 1.53, 'mansw:plain': 1.68,
  });
})();


// ===== [v246saysnd] 新劇情旁白寫到的聲音 =====
// 用途：隱藏祕境八段、夥伴新增的支線步驟、節日和重逢的場面，旁白寫到鑼聲、駝鈴、敲門、爆竹，那一句出現的時候就聽得到
//  ・做法跟 v209 一樣：[句子, 聲音, 晚幾秒, 大小, 'q'] 加在 Act180.LINE 的後面，前面已經有的句子不重複
//  ・打倒異種以後那三十場（art-11 的 v246eqdown）的聲音也在這裡，由畫面在動作做到的那一刻放，不看句子
//  ・新的聲音都是 st_ 開頭；音量量過，跟其他劇情聲音差不多大
(function () {
  if (typeof Act180 === 'undefined' || !Sfx.part) return;
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, thump = Sfx.thump, whoosh = Sfx.whoosh, bubble = Sfx.bubble;
  const { vox, VW, am, woodKnock, stoneClack, splash, stickSlip, grind, thud } = Sfx.part, I = () => Synth.inst;
  const rnd = (a, b) => a + Math.random() * (b - a), times = (n, f) => { for (let i = 0; i < n; i++) f(i); };
  const B32 = [0, 0.66, 1.32, 1.9, 2.14];   // 慢三下，快兩下

  // —— 水榭戲園、紙鳶雲原、蜃樓綠洲 ——
  L.st_beat32 = (t, d) => B32.forEach((k, i) => I().sgong(t + k, i > 2 ? 0.34 : 0.44, d));   // 拿灶房的鑼當板打
  L.st_tap32 = (t, d) => B32.forEach((k) => woodKnock(d, t + k, rnd(980, 1060), 0.34));   // 筷子敲在桌沿上
  L.st_troupe = (t, d) => { const i = I(); times(10, (n) => { const x = t + n * 0.24, v = 0.12 + n * 0.05; i.tanggu(x, v, d); if (n % 2) i.tanggu(x + 0.12, v * 0.6, d); if (n % 4 === 2) i.nao(x, v * 0.7, d); if (n % 4 === 0) i.luo(x, v * 0.6, d); }); };   // 鑼鼓聲越來越近
  L.st_gongslip = (t, d) => { const i = I(); [0, 0.2, 0.4].forEach((k) => i.tanggu(t + k, 0.5, d)); i.nao(t + 0.4, 0.3, d); i.tanggu(t + 1.02, 0.34, d); i.tanggu(t + 1.14, 0.3, d); };   // 漏了一拍
  L.st_pages = (t, d) => times(20, (i) => { const k = Math.sin((i + 1) / 21 * Math.PI); nz(d, t + i * 0.065 * rnd(0.8, 1.2), 0.1, { type: 'bandpass', f0: rnd(1500, 3000), f1: rnd(1100, 2200), q: 0.9, v: 0.07 + k * 0.15, a: 0.02, kind: 'grain' }); });   // 幾百張紙一起翻
  L.st_sheaths = (t, d) => { nz(d, t, 2, { type: 'bandpass', f0: 420, f1: 900, sw: 0.9, q: 0.9, v: 0.16, a: 0.7, kind: 'pink' }); times(26, () => { const k = Math.random(); woodKnock(d, t + 0.15 + k * 1.7, rnd(620, 1300), (0.06 + Math.sin(k * Math.PI) * 0.12) * rnd(0.5, 1)); }); };   // 滿山的木鞘被風吹得碰在一起
  L.st_string = (t, d) => { tone(d, t, 1.5, { type: 'glottal', f0: 98, f1: 96, v: 0.3, lp: 760, a: 0.004, wet: 0.3, jit: [0.01, 0.9] }); tone(d, t + 0.02, 1.1, { type: 'hollow', f0: 196, f1: 193, v: 0.12, a: 0.03, wet: 0.3 }); modal(d, t, [[240, 12, 1]], 0.16, 0.1, 0.006); };   // 九股線拉緊
  L.st_rack = (t, d) => [0, 0.34].forEach((k) => { clang(d, t + k, 980, 0.3, 0.1, 0.25, [1, 2.28, 3.65]); clang(d, t + k + rnd(0.012, 0.03), 1120, 0.28, 0.08, 0.25, [1, 2.28, 3.65]); });   // 兩個人一起敲鐵架
  L.st_citygate = (t, d) => { stickSlip(d, t, 1.3, { p: 0.42 }, 0.2); stickSlip(d, t + 0.1, 1.1, { p: 0.6 }, 0.09); thud(d, t + 1.36, 84, 0.5, 0.36); };
  // —— 子時鬼市、月宮藥圃、熊窩、寒村 ——
  L.st_drawers = (t, d) => { times(22, () => { const x = t + Math.random() * 1.5; woodKnock(d, x, rnd(420, 900), rnd(0.08, 0.2)); }); [0.2, 0.7, 1.2].forEach((k) => stickSlip(d, t + k, 0.14, { p: 0.8 }, 0.08)); };
  L.st_pestle = (t, d) => [0, 0.52, 1.04].forEach((k) => { thump(d, t + k, 170, 84, 0.1, 0.36); stoneClack(d, t + k, rnd(620, 700), 0.24); nz(d, t + k + 0.03, 0.16, { type: 'bandpass', f0: 1200, q: 0.9, v: 0.1, a: 0.03, kind: 'grain' }); });
  L.st_moonout = (t, d) => { L.st_growlbelly(t, d); const g = Synth.gn(0.9, d); [72, 76, 79, 84, 88].forEach((m, i) => clang(g, t + 0.9 + i * 0.13, Synth.hz(m), 1.4, 0.05, 0.6, [1, 2.0, 3.01])); };   // 肚子咕嚕響，再吐出一片亮光
  L.st_pole = (t, d) => { splash(d, t, 0.16, 0.8); let x = t + 0.9; [[784, 0.3], [880, 0.24], [1047, 0.5], [880, 0.3], [784, 0.7]].forEach(([f, l], i) => { tone(d, x, l, { type: 'sine', f0: f * 1.5, f1: f * 1.5 * (i === 4 ? 0.97 : 1.01), v: 0.07 * (1 - i * 0.13), a: 0.04, wet: 0.6, vib: [5.5, 0.008, 0.1] }); nz(d, x, l * 0.9, { type: 'bandpass', f0: f * 1.5, q: 4, v: 0.02, a: 0.04, kind: 'pink' }); x += l + 0.04; }); };   // 竹篙入水，口哨越吹越遠
  L.st_bigsnore = (t, d) => { am(d, t, 1.7, { type: 'rasp', f0: 44, f: 320, rate: 13, v: 0.3, a: 0.7 }); nz(d, t, 1.7, { type: 'lowpass', f0: 180, f1: 420, v: 0.34, a: 0.8, kind: 'brown' }); nz(d, t + 1.95, 1.2, { type: 'bandpass', f0: 520, f1: 240, q: 0.9, v: 0.2, a: 0.3, kind: 'pink' }); };   // 整座山在打呼
  L.st_cavedoor = (t, d) => { grind(d, t, 1.1, { p: 0.8 }, 0.34); thud(d, t + 1.1, 72, 0.5, 0.36); L.st_bigsnore(t + 1.5, Synth.gn(0.9, d)); };
  L.st_bearroar = (t, d) => { Voice41.lib.VOX.roar.cry(t, d, { p: 0.86, s: 1.3, v: 1, sub: '' }); times(9, () => { const k = rnd(0.6, 1.6); stoneClack(d, t + k, rnd(420, 950), 0.16); }); thud(d, t + 0.9, 66, 0.5, 0.3); };
  L.st_farsteps = (t, d) => [0, 0.86, 1.72].forEach((k) => { thump(d, t + k, 74, 36, 0.34, 0.6); nz(d, t + k + 0.02, 0.22, { type: 'lowpass', f0: 260, f1: 110, v: 0.24, a: 0.01, kind: 'brown', wet: 0.4 }); });   // 隔著冰聽到的腳步
  L.st_potcrack = (t, d) => { modal(d, t, [[560, 9, 1.3], [1320, 9, 0.9], [2500, 7, 0.4]], 0.5, 0.14, 0.003); [0.1, 0.19].forEach((k, i) => modal(d, t + k, [[i ? 820 : 640, 26, 1.1], [1900, 20, 0.5]], 0.24, 0.16, 0.004)); nz(d, t + 0.16, 0.7, { type: 'highpass', f0: 2300, f1: 4200, v: 0.1, a: 0.04, kind: 'white' }); };
  L.st_crackers = (t, d) => { times(34, (i) => { const x = t + i * 0.052 * rnd(0.7, 1.35); nz(d, x, 0.035, { type: 'bandpass', f0: rnd(700, 1600), q: 0.9, v: rnd(0.16, 0.4), a: 0.0008, kind: 'white', drive: 'soft' }); thump(d, x, 210, 90, 0.04, 0.12); }); };
  L.st_pop3 = (t, d) => [0, 0.55, 0.68].forEach((k) => { nz(d, t + k, 0.04, { type: 'bandpass', f0: rnd(800, 1300), q: 0.9, v: 0.36, a: 0.0008, kind: 'white', drive: 'soft' }); thump(d, t + k, 190, 84, 0.05, 0.2); });
  L.st_yearbell = (t, d) => { clang(d, t, 494, 2.9, 0.16, 0.55, [1, 2.0, 2.76, 4.07]); clang(d, t + 0.01, 497, 2.5, 0.08, 0.55, [1, 2.0, 2.76]); };   // 年獸脖子上的銅鈴，長長的一聲
  L.st_stoneknock = (t, d) => [0, 0.4, 0.8].forEach((k) => { stoneClack(d, t + k, 460, 0.34); thump(d, t + k, 150, 78, 0.08, 0.26); });
  // —— 其他場面 ——
  L.st_ting = (t, d) => { clang(d, t, 1480, 1.9, 0.11, 0.65, [1, 2.0, 2.76]); modal(d, t, [[1480, 60, 1], [3300, 40, 0.3]], 0.12, 0.4, 0.003); };   // 一聲清的，傳得很遠
  L.st_coins7 = (t, d) => times(7, (i) => modal(d, t + i * 0.2, [[1500 + i * 70, 110, 1], [(1500 + i * 70) * 1.63, 80, 0.5]], 0.18, 0.14, 0.003));   // 七枚銅板一枚一枚落回手裡
  L.st_scratch = (t, d) => times(4, (i) => stickSlip(d, t + i * 0.27, 0.19, { p: 2.1 }, 0.07));   // 鐵釘刻銅、手指搓銅板
  L.st_clap2 = (t, d) => [0, 0.24].forEach((k) => { nz(d, t + k, 0.05, { type: 'bandpass', f0: 1250, q: 1, v: 0.3, a: 0.001, kind: 'pink' }); thump(d, t + k, 260, 160, 0.03, 0.1); });
  L.st_fan = (t, d) => { times(7, (i) => woodKnock(d, t + i * 0.016, 1300 + i * 90, 0.12)); nz(d, t + 0.1, 0.07, { type: 'bandpass', f0: 1900, q: 0.9, v: 0.26, a: 0.002, kind: 'grain' }); };   // 啪地打開摺扇
  L.st_fantap = (t, d) => woodKnock(d, t, 760, 0.3);
  L.st_swish = (t, d) => whoosh(d, t, 0.2, 800, 3400, 0.24, 1.9);
  L.st_pfft = (t, d) => { am(d, t, 0.34, { noise: 1, kind: 'pink', f: 620, rate: 34, rate1: 22, v: 0.3, a: 0.02 }); };   // 葉子吹不響，只有「噗」
  L.st_bonk3 = (t, d) => [0, 0.36, 0.62].forEach((k) => { thump(d, t + k, 210, 110, 0.09, 0.3); bubble(d, t + k + 0.03, rnd(240, 320), 0.14); splash(d, t + k + 0.02, 0.06, 0.4); });   // 柚子撞進漁網
  L.st_flop = (t, d) => [0, 0.32, 0.64, 0.96].forEach((k) => { nz(d, t + k, 0.05, { type: 'bandpass', f0: 900, q: 1, v: 0.24, a: 0.002, kind: 'pink' }); thump(d, t + k, 230, 130, 0.04, 0.16); });   // 鞋子太大，走一步掉一步
  L.st_window = (t, d) => { thump(d, t, 170, 70, 0.14, 0.4); modal(d, t, [[300, 9, 1.2], [720, 9, 0.7]], 0.32, 0.14, 0.005); woodKnock(d, t + 0.14, 520, 0.2); };   // 窗子砰地打開
  L.st_farroar = (t, d) => { vox(d, t, 1.5, { type: 'rasp', f0: 92, fp: 118, pt: 0.3, f1: 66, F: VW.o, F1: VW.a, fs: 0.8, subh: 0.5, br: 0.5, jit: 0.05, v: 0.22, a: 0.25, wet: 0.95, drive: 'soft' }); nz(d, t + 0.1, 1.5, { type: 'lowpass', f0: 240, f1: 110, v: 0.24, a: 0.4, kind: 'brown', wet: 0.6 }); };   // 山那邊傳來的吼聲
  L.st_drop = (t, d) => I().drip(t, 0.9, d);

  // —— 打倒異種以後，夥伴過去拿東西（art-11 的三十場，動作做到那一下才響） ——
  const cloth = (d, t, v, l) => nz(d, t, l || 0.2, { type: 'bandpass', f0: 1100, f1: 650, q: 0.8, v, a: 0.05, kind: 'pink' });
  const metal = (d, t, f, v, n) => modal(d, t, [[f, n || 26, 1.1], [f * 2.3, 20, 0.5], [f * 3.9, 14, 0.2]], v, 0.18, 0.003);
  L.st_bodydown = (t, d) => { thump(d, t, 96, 38, 0.3, 0.6); thud(d, t + 0.02, 62, 0.42, 0.4); nz(d, t + 0.03, 0.6, { type: 'lowpass', f0: 640, f1: 160, v: 0.24, a: 0.01, kind: 'brown' }); thump(d, t + 0.34, 120, 58, 0.14, 0.2); };   // 大傢伙倒在地上，再彈一下
  L.st_treedown = (t, d) => { thud(d, t, 60, 0.52, 0.5); L.ex_woodfall(t + 0.04, Synth.gn(0.8, d)); nz(d, t + 0.1, 1.6, { type: 'bandpass', f0: 2600, f1: 1700, q: 0.6, v: 0.2, a: 0.2, kind: 'grain', rate: 0.6 }); };
  L.st_snap = (t, d) => { modal(d, t, [[1250, 12, 1.1], [2600, 10, 0.5]], 0.4, 0.07, 0.002); nz(d, t + 0.03, 0.24, { type: 'bandpass', f0: 3000, f1: 2200, q: 0.8, v: 0.14, a: 0.02, kind: 'grain' }); };   // 折下來、扯下來
  L.st_fireout = (t, d) => { nz(d, t, 1.5, { type: 'lowpass', f0: 820, f1: 150, v: 0.34, a: 0.05, kind: 'brown' }); times(9, (i) => nz(d, t + i * 0.15 * rnd(0.6, 1.3), 0.04, { type: 'bandpass', f0: rnd(1300, 2600), q: 1.6, v: rnd(0.08, 0.16), a: 0.001, kind: 'crackle' })); };   // 火矮下去
  L.st_gust = (t, d) => { nz(d, t, 1.1, { type: 'bandpass', f0: 320, f1: 720, sw: 0.5, q: 0.9, v: 0.3, a: 0.4, kind: 'pink', wet: 0.3 }); nz(d, t + 0.9, 0.3, { type: 'bandpass', f0: 1000, f1: 520, q: 0.8, v: 0.12, a: 0.08, kind: 'pink' }); };   // 一陣山風，把炭吹暗
  L.st_slice = (t, d) => [0, 0.26, 0.52].forEach((k, i) => nz(d, t + k, 0.2, { type: 'bandpass', f0: i % 2 ? 1500 : 2100, f1: i % 2 ? 2400 : 1400, q: 1.3, v: 0.2, a: 0.04, kind: 'grain', rate: 0.7 }));   // 刀子割過去
  L.st_icewince = (t, d) => { times(5, (i) => modal(d, t + i * 0.05 * rnd(0.6, 1.5), [[rnd(2400, 3800), 40, 1], [rnd(5200, 6400), 30, 0.4]], 0.16 * (1 - i * 0.13), 0.1, 0.003)); nz(d, t + 0.28, 0.24, { type: 'bandpass', f0: 2600, f1: 3400, q: 1.1, v: 0.1, a: 0.05, kind: 'white' }); metal(d, t + 0.02, 1480, 0.12); };   // 冰手，吸一口氣
  L.st_starlight = (t, d) => { const g = Synth.gn(0.6, d); [76, 81, 83, 88].forEach((m, i) => clang(g, t + i * 0.3, Synth.hz(m), 1.5, 0.05, 0.7, [1, 2.0])); };
  L.st_picks = (t, d) => times(4, (i) => metal(d, t + i * 0.5, 1500 + i * 140, 0.22, 34));   // 斷劍一截一截撿起來
  L.st_fishturn = (t, d) => { splash(d, t, 0.3, 0.6); splash(d, t + 0.5, 0.2, 0.7); nz(d, t, 1.4, { type: 'lowpass', f0: 900, f1: 240, sw: 0.4, v: 0.22, a: 0.06, kind: 'brown', wet: 0.3 }); times(9, () => bubble(d, t + rnd(0.6, 1.6), rnd(160, 420), 0.1, 0.3)); };
  L.st_featherfall = (t, d) => times(13, (i) => metal(d, t + i * 0.08 * rnd(0.6, 1.5), rnd(1100, 2100), 0.17 * (1 - i * 0.05), 30));   // 鐵羽、鐵藤一片一片落在地上
  L.st_wade = (t, d) => [0, 0.4, 0.8].forEach((k) => { splash(d, t + k, 0.12, 0.7); nz(d, t + k, 0.3, { type: 'lowpass', f0: 620, f1: 260, v: 0.16, a: 0.03, kind: 'brown' }); });
  L.st_tug = (t, d) => [0, 0.34, 0.62].forEach((k, i) => { stickSlip(d, t + k, 0.18, { p: 1.3 + i * 0.16 }, 0.1); tone(d, t + k + 0.14, 0.14, { type: 'hollow', f0: 150 + i * 22, v: 0.12, a: 0.004 }); });   // 用力扯一扯，很結實
  L.st_knifeout = (t, d) => { nz(d, t, 0.16, { type: 'lowpass', f0: 900, f1: 300, v: 0.26, a: 0.02, kind: 'pink' }); nz(d, t + 0.1, 0.36, { type: 'bandpass', f0: 2400, f1: 4600, q: 1.6, v: 0.14, a: 0.06, kind: 'grain' }); clang(d, t + 0.3, 1320, 1.1, 0.12, 0.45, [1, 2.0, 2.9]); };
  L.st_gearsack = (t, d) => { cloth(d, t, 0.2, 0.3); times(7, (i) => metal(d, t + 0.1 + i * 0.045 * rnd(0.6, 1.5), rnd(560, 1100), 0.22 * (1 - i * 0.09))); thump(d, t + 0.3, 150, 70, 0.12, 0.34); };
  L.st_crystalsplit = (t, d) => { times(3, (i) => stoneClack(d, t + i * 0.13, 1500 - i * 260, 0.2)); modal(d, t + 0.46, [[980, 16, 1.2], [2300, 20, 0.8], [4100, 16, 0.4]], 0.5, 0.2, 0.003); grind(d, t + 0.5, 0.5, { p: 1.3 }, 0.14); times(8, () => modal(d, t + rnd(0.5, 1.2), [[rnd(2600, 4400), 46, 1]], 0.12, 0.16, 0.003)); };
  L.st_toothpull = (t, d) => { [0, 0.3, 0.62, 0.95].forEach((k, i) => stickSlip(d, t + k, 0.22, { p: 1.1 + i * 0.12 }, 0.12)); bubble(d, t + 1.4, 320, 0.4); modal(d, t + 1.4, [[900, 14, 1], [2100, 12, 0.5]], 0.34, 0.1, 0.003); clang(d, t + 1.44, 1760, 0.8, 0.07, 0.35, [1, 2.4]); };   // 搖三下，啵的一聲
  L.st_fishpail = (t, d) => { splash(d, t, 0.2, 0.8); splash(d, t + 0.68, 0.28, 0.7); woodKnock(d, t + 0.68, 240, 0.44); thump(d, t + 0.68, 130, 60, 0.16, 0.34); [1.15, 1.32, 1.46].forEach((k) => woodKnock(d, t + k, rnd(260, 330), 0.18)); };
  L.st_swordfall = (t, d) => [[0, 1], [0.28, 0.5], [0.43, 0.28], [0.51, 0.16]].forEach(([k, v]) => { clang(d, t + k, rnd(1150, 1260), 0.8 * v + 0.15, 0.16 * v, 0.35, [1, 1.83, 2.9, 4.2]); stoneClack(d, t + k, 700, 0.2 * v); });   // 刀掉在石階上，彈了幾下
  L.st_armordown = (t, d) => { thud(d, t, 84, 0.42, 0.34); times(12, (i) => metal(d, t + i * 0.05 * rnd(0.7, 1.4), rnd(420, 900), 0.28 * (1 - i * 0.07))); clang(d, t + 0.03, 520, 0.5, 0.1, 0.3, [1, 1.9, 3.1]); nz(d, t, 0.3, { type: 'bandpass', f0: 1500, f1: 900, q: 0.7, v: 0.14, a: 0.002, kind: 'crackle' }); };
  L.st_yelp = (t, d) => { [[0, 720], [0.2, 660], [0.5, 840], [0.68, 760]].forEach(([k, f]) => vox(d, t + k, 0.14, { type: 'glottal', f0: f, fp: f * 1.22, pt: 0.3, f1: f * 0.7, F: VW.a, br: 0.2, v: 0.12, a: 0.01, wet: 0.35 })); times(8, (i) => thump(d, t + 0.1 + i * 0.1, 170, 90, 0.05, 0.12 * (1 - i * 0.1))); };   // 野狗夾著尾巴跑掉
  L.st_flagfall = (t, d) => { nz(d, t, 0.7, { type: 'bandpass', f0: 820, f1: 420, q: 0.7, v: 0.26, a: 0.12, kind: 'pink' }); [0.14, 0.3].forEach((k) => nz(d, t + k, 0.09, { type: 'bandpass', f0: 620, f1: 1300, q: 0.9, v: 0.16, a: 0.02, kind: 'pink' })); woodKnock(d, t + 0.56, 360, 0.3); thump(d, t + 0.56, 150, 80, 0.1, 0.24); };
  L.st_sandpour = (t, d) => { nz(d, t, 1.7, { type: 'bandpass', f0: 4400, f1: 3200, q: 0.8, v: 0.15, a: 0.25, kind: 'grain' }); times(7, (i) => clang(d, t + 0.2 + i * 0.2 * rnd(0.8, 1.2), Synth.hz([88, 91, 93, 95, 100][i % 5]), 0.5, 0.018, 0.6, [1, 2.0])); };   // 星砂倒進袋子裡
  L.st_tailsnap = (t, d) => { whoosh(d, t, 0.24, 500, 2200, 0.24, 1.2); modal(d, t + 0.2, [[640, 10, 1.2], [1500, 10, 0.8]], 0.44, 0.12, 0.003); thump(d, t + 0.7, 170, 76, 0.1, 0.36); nz(d, t + 1.2, 0.5, { type: 'bandpass', f0: 2600, f1: 1900, q: 0.7, v: 0.16, a: 0.08, kind: 'grain' }); };   // 尾巴斷了，啪地落地，花叢沙沙響
  L.st_veil = (t, d) => { nz(d, t, 1, { type: 'bandpass', f0: 420, f1: 980, sw: 0.45, q: 0.9, v: 0.2, a: 0.3, kind: 'pink', wet: 0.5 }); times(6, () => bubble(d, t + rnd(0.1, 1), rnd(380, 820), 0.07, 0.5)); };
  L.st_handdig = (t, d) => [0, 0.34, 0.68].forEach((k) => { nz(d, t + k, 0.24, { type: 'bandpass', f0: 1100, f1: 600, q: 0.7, v: 0.2, a: 0.05, kind: 'grain', rate: 0.6 }); thump(d, t + k + 0.04, 130, 74, 0.07, 0.14); });
  L.st_slab = (t, d) => { stickSlip(d, t, 0.46, { p: 0.66 }, 0.13); woodKnock(d, t + 0.5, 430, 0.26); bubble(d, t + 0.54, 260, 0.2, 0.2); };   // 一格蜜從巢裡抽出來
  L.st_poleout = (t, d) => { stickSlip(d, t, 0.44, { p: 0.5 }, 0.2); thud(d, t + 0.46, 92, 0.42, 0.3); times(5, () => stoneClack(d, t + rnd(0.5, 0.9), rnd(520, 980), 0.14)); whoosh(d, t + 0.62, 0.3, 300, 900, 0.18, 1); thump(d, t + 1, 140, 80, 0.08, 0.26); };
  L.st_nest = (t, d) => { times(11, (i) => metal(d, t + i * 0.07 * rnd(0.6, 1.5), rnd(700, 1500), 0.2 * (1 - i * 0.06))); times(6, (i) => modal(d, t + 0.2 + i * 0.09 * rnd(0.6, 1.5), [[rnd(1900, 2600), 90, 1], [rnd(3400, 4200), 60, 0.4]], 0.13, 0.14, 0.003)); };   // 銅塊銅錢滑下來
  L.st_lump = (t, d) => { metal(d, t, rnd(720, 860), 0.34); metal(d, t + 0.09, rnd(900, 1060), 0.16); thump(d, t, 190, 100, 0.05, 0.16); };
  L.st_knot = (t, d) => [0, 0.34].forEach((k) => { cloth(d, t + k, 0.18, 0.18); nz(d, t + k + 0.14, 0.06, { type: 'bandpass', f0: 1700, q: 1, v: 0.14, a: 0.004, kind: 'grain' }); });   // 布打兩個結
  L.st_scales = (t, d) => times(13, (i) => clang(d, t + i * 0.17, Synth.hz([72, 76, 79, 81, 84, 88, 91][i % 7]), 0.9, 0.035 + (i % 3) * 0.008, 0.65, [1, 2.0, 3.01]));   // 鱗片一片一片亮起來
  L.st_plucks = (t, d) => [0, 0.35].forEach((k, i) => { bubble(d, t + k, 420 + i * 70, 0.3, 0.2); modal(d, t + k, [[1700, 30, 1], [3900, 24, 0.4]], 0.16, 0.14, 0.003); });
  L.st_shard = (t, d) => { modal(d, t, [[rnd(2100, 2700), 60, 1], [rnd(4200, 5200), 40, 0.5]], 0.2, 0.2, 0.003); modal(d, t + 0.12, [[rnd(1700, 2100), 50, 1]], 0.1, 0.16, 0.003); };
  L.st_shardwrap = (t, d) => { times(6, (i) => L.st_shard(t + i * 0.16, d)); cloth(d, t + 0.9, 0.18, 0.3); };
  L.st_oildrip = (t, d) => { nz(d, t, 0.18, { type: 'bandpass', f0: 1800, f1: 1100, q: 1.3, v: 0.16, a: 0.03, kind: 'grain' }); times(7, (i) => bubble(d, t + 0.45 + i * 0.44, 620 + i * 46, 0.26, 0.3)); };   // 割開，一滴一滴接進竹筒，越接越滿
  L.st_cork = (t, d) => { stickSlip(d, t, 0.2, { p: 1.5 }, 0.1); woodKnock(d, t + 0.22, 620, 0.3); woodKnock(d, t + 0.62, 330, 0.16); };
  L.st_ghostfar = (t, d) => { nz(d, t, 1.4, { type: 'bandpass', f0: 1500, f1: 700, q: 0.6, v: 0.16, a: 0.3, kind: 'pink', wet: 0.5 }); vox(d, t + 2.3, 1.7, { type: 'hollow', f0: 440, fp: 520, pt: 0.35, f1: 380, F: VW.o, br: 0.5, v: 0.13, a: 0.4, wet: 0.98 }); };   // 霧散開，哭聲從很遠的地方傳回來
  L.st_sliver = (t, d) => [[0, 1], [0.16, 0.5], [0.26, 0.3]].forEach(([k, v]) => modal(d, t + k, [[2350, 80, 1], [4700, 60, 0.4], [6900, 40, 0.2]], 0.26 * v, 0.3, 0.003));
  L.st_rocdown = (t, d) => { thud(d, t, 50, 0.7, 0.6); stoneClack(d, t + 0.02, 380, 0.34); times(7, () => stoneClack(d, t + rnd(0.1, 0.7), rnd(600, 1300), 0.12)); I().thunder(t + 0.2, 0.34, d); times(10, (i) => nz(d, t + 0.2 + i * 0.16, 0.05, { type: 'bandpass', f0: rnd(2200, 4200), q: 1.4, v: 0.16 * (1 - i * 0.08), a: 0.001, kind: 'crackle' })); };
  L.st_flamein = (t, d) => { nz(d, t, 0.9, { type: 'bandpass', f0: 500, f1: 1100, sw: 0.7, q: 0.9, v: 0.2, a: 0.3, kind: 'pink' }); [0.1, 0.24, 0.38, 0.52].forEach((k) => nz(d, t + k, 0.08, { type: 'lowpass', f0: 700, v: 0.14, a: 0.02, kind: 'brown' })); [79, 86].forEach((m, i) => clang(d, t + 0.86 + i * 0.14, Synth.hz(m), 1.3, 0.05, 0.6, [1, 2.0, 2.76])); };   // 火自己飄進燈罩，亮起來
  L.st_sutra = (t, d) => [0, 0.42, 0.84, 1.26].forEach((k, i) => woodKnock(d, t + k, 520, 0.3 - i * 0.04));
  L.st_capcut = (t, d) => { L.st_slice(t, d); nz(d, t + 1.05, 0.2, { type: 'bandpass', f0: 1200, f1: 700, q: 0.9, v: 0.2, a: 0.02, kind: 'grain' }); thump(d, t + 1.12, 150, 76, 0.1, 0.4); bubble(d, t + 1.12, 210, 0.22, 0.1); };
  L.st_gearidle = (t, d) => times(13, (i) => metal(d, t + i * 0.13 + i * i * 0.011, rnd(1180, 1320), 0.13 * (1 - i * 0.05), 18));   // 齒輪空轉，越轉越慢
  L.st_pry = (t, d) => { stickSlip(d, t, 0.2, { p: 1.7 }, 0.14); metal(d, t + 0.2, rnd(880, 1020), 0.24); metal(d, t + 0.42, rnd(560, 680), 0.34); metal(d, t + 0.5, rnd(760, 900), 0.16); };   // 撬起來，鐵皮掉在地上

  Act180.LINE.push(
    // 甲 藏鋒茶谷、乙 紙鳶雲原
    [/滿山的鞘碰在一起，叩叩地響/, 'st_sheaths', 0.2], [/線只嗡了一聲/, 'st_string', 0.3], [/線嗡嗡地響/, 'st_sign', 0.1, 0.6], [/幾百張紙嘩啦啦地翻/, 'st_pages', 0.1], [/^屋頂上啪的一聲/, 'prop_wood', 0.1, 1.2],
    // 丙 水榭戲園、丁 蜃樓綠洲
    [/在桌沿上敲。慢三下，快兩下/, 'st_tap32', 0.3], [/拿灶房的鑼當板打/, 'st_beat32', 0.3], [/鑼鼓聲越來越近/, 'st_troupe', 0.2], [/班主的鑼鼓漏了一拍/, 'st_gongslip', 0.1], [/底下的影子全都站起來拍手/, 'in_applause', 0.9, 0.8],
    [/^駝鈴又響了，就在前面|^叮，叮，咚。領頭的商人/, 'st_camel', 0.1], [/一起敲了兩下鐵架/, 'st_rack', 0.3], [/^遠遠的城門嘎吱一聲/, 'st_citygate', 0.1], [/一路走，一路唱。唱到第三段/, 'show_sing', 0.3],
    // 戊 子時鬼市、己 月宮藥圃
    [/整面牆的抽屜喀噠喀噠響起來/, 'st_drawers', 0.3], [/巷口的王嬸就來敲門|沈硯沿路一家一家敲門/, 'knock', 0.2], [/^牠們把糖水倒進玉臼/, 'st_pestle', 0.3], [/^牠的肚子咕嚕咕嚕響了一陣/, 'st_moonout', 0.1], [/^船篙往水裡一撐，有人吹起口哨/, 'st_pole', 0.1],
    // 庚 大雪礦坑、辛 寒村
    [/牠站起來一吼，洞頂的石頭/, 'st_bearroar', 0.5, 1, 'q'], [/張開嘴巴，吼得地面都在抖/, 'st_bearroar', 0.4, 1, 'q'], [/鍋子在後面啪的一聲裂成兩半/, 'st_potcrack', 0.6], [/^轟隆，轟隆。整座山又打起呼來/, 'st_bigsnore', 0.1], [/^大雪下了一整夜，礦坑的那條岩縫/, 'st_farsteps', 0.5], [/^你們找到皮地圖上畫叉的地方/, 'st_cavedoor', 0.3, 1, 'q'],
    [/船板底下啪、啪啪響了幾聲/, 'st_pop3', 0.4], [/^血手廚魔伸手敲了敲。叩，叩/, 'st_stoneknock', 0.3], [/翻得嘩啦嘩啦響/, 'st_pages', 0.2, 0.5], [/脖子上的銅鈴響了(一聲|，長長的一聲)/, 'st_yearbell', 0.6], [/^劈哩啪啦，紅色的紙屑/, 'st_crackers', 0], [/^半夜裡，窗戶上啪的一聲/, 'st_pop3', 0, 0.5], [/門後面有人小聲說話，你一敲/, 'knock', 0.3],
    // 重逢的人（v244）、夥伴新增的步驟（v245）
    [/拿著茶壺叮叮噹噹敲了一陣|把兩隻手都拆下來重裝了一遍|^一早，灶房裡叮叮噹噹的/, 'anvil', 0.1, 0.35], [/^台子的另一頭傳來一聲低吼/, 'ex_growl', 0.1], [/它的頭「喀」的一聲轉了過來|一先一後往上拉，「喀」的一聲，卡住了/, 'ratchet', 0.3, 1.2], [/^「啪」的一聲，赤兔在城牆後面/, 'st_clap2', 0, 0.8], [/石頭就「喀」的一聲，裂成了兩半/, 'ex_stonefall', 0.6, 0.8],
    [/跳板被壓得吱吱響/, 'creak', 0.4], [/嘩啦啦滾出一堆大大小小的齒輪/, 'ex_geardrop', 2.1, 1.2], [/不知道是誰先開了頭，唱起艾山|那裡，對著那兩個發亮的字唱起歌來|^船娘坐在船頭，手搭著櫓|^船離了岸。海若接著唱/, 'show_sing', 0.3],
    [/^鐵釘吱吱地響|搓得吱吱響/, 'st_scratch', 0.1], [/^二十幾個人一起吼/, 'cheer', 0, 1.2], [/^七枚銅板一枚一枚落回小七手裡/, 'st_coins7', 0.1], [/錘子底下「叮」的一聲/, 'st_ting', 0.3], [/他手裡的劍斷成了幾截/, 'st_ting', 0.5], [/那碗甜湯上的冰喀喀地裂開/, 'ex_ice', 0.2, 0.6], [/往自己臉上啪啪拍了兩下/, 'st_clap2', 0.5], [/^咚、咚、咚。$/, 'st_stoneknock', 0.1],
    // 節日、平常的日子
    [/你敲得不快，可是每一下都很穩|把龍舟一步一步推進河裡。鼓聲一起/, 'bs_bigdrum', 0.2, 0.5], [/^你越敲越快。紅船/, 'drumroll', 0], [/外頭有人用拐杖敲了敲門檻/, 'knock', 0.4, 0.7], [/^你排在隊伍最後面，腳底下的震動|^粥一碗一碗遞了出去。山那邊又|^山那邊又吼了一聲/, 'st_farroar', 0.4], [/^老先生在旁邊用力拍手/, 'in_applause', 0.1, 0.6],
    [/啪的一聲，一滴雨掉進碗裡/, 'st_drop', 0.5], [/竹篙撲通一聲掉進了水/, 'splash', 0.8], [/咚、咚、咚，全都撞進了網子裡/, 'st_bonk3', 0.6], [/鼓起臉頰用力一吹，「噗」的一聲|每一片都只會「噗」/, 'st_pfft', 0.4], [/把柳葉放在嘴邊，吹得又響又亮/, 'st_leaf', 0.3], [/啪地打開摺扇/, 'st_fan', 0.4], [/摺扇啪地敲在你頭上|用摺扇敲了你一下|摺扇一合，往你額頭上敲了一下/, 'st_fantap', 0.4],
    [/啪嗒啪嗒地響/, 'st_flop', 0.5], [/一直在桌沿上敲。|手指輕輕敲著桌面/, 'st_tap32', 0.4, 0.4], [/^鑼聲一響，別人全衝了出去/, 'in_gong', 0], [/^台下的叫好聲差點把屋頂掀了|一起拍手叫好|愣了一下才一起拍手|孩子們一下子圍過來拍手/, 'cheer', 0.2, 0.9], [/^老先生哈哈大笑|他哈哈大笑，說明天再來/, 'st_laugh', 0.1],
    [/喀的一聲扣住了/, 'ex_woodblock', 0.6, 0.5], [/^她側過腰晃了晃。銅鈴叮的一聲/, 'x_jingle', 0.3, 0.4], [/鍾晚拿起她那口小鐘，提到你耳邊/, 'st_ting', 0.4, 0.5], [/窗外的樹上安靜了一下，有一隻鳥回了一聲/, 'songbird', 1, 0.8], [/凳子腳嘎吱響/, 'in_stool', 0.3, 1.3], [/^第二天一早，後院傳來一聲巨響/, 'ex_stonefall', 0, 0.9, 'q'], [/^話剛說完，青衫書生的肚子叫了一聲|縮著脖子直搓手，肚子咕嚕咕嚕叫/, 'st_growlbelly', 0.2],
    [/竹枝「咻」地響了一聲/, 'st_swish', 0.5], [/六把刀咻咻咻釘成一排/, 'show_dart', 0.3, 1], [/^那晚後院咚、咚地響到三更/, 'st_farsteps', 0.1, 0.7], [/^你拿湯勺在鍋邊敲了幾下/, 'st_pan', 0.2], [/^夜裡，艾山在後院烤羊肉，邊烤邊唱。屋裡的窗子砰地打開|^窗子又砰地關上/, 'st_window', 0.3], [/喀的一聲，差點把牙崩掉|碎瓷片在鞋底下喀的一響/, 'st_woodcrack', 0.5, 0.6],
    [/有人把門板敲得震天響/, 'knock', 0, 1.3, 'q'], [/把身上的鐵甲拍得匡噹響/, 'in_armor', 0.2, 1.3], [/兩面舊旗啪啪地響/, 'prop_cloth', 0.5, 1.2], [/還是伸手敲了兩下/, 'knock', 0.3, 0.8], [/天都亮了，雞也叫了/, 'st_rooster', 0.8, 0.6], [/舵輪咚一聲立在客棧後院/, 'st_floorboom', 0.4], [/蘆葦叢裡撲通兩聲/, 'splash', 0.1, 0.6], [/雪地裡傳來咯吱、咯吱的腳步聲/, 'st_snowstep', 0.6, 0.7],
    [/手裡的茶杯「噹」的一聲掉在桌上/, 'prop_cup', 0.8, 1.4], [/往案板上一敲，噹噹作響/, 'st_pan', 0.6, 0.8], [/一把青銅鑰匙噹啷掉在櫃檯上/, 'prop_coin', 0.6, 1.6], [/朝著那道光長長地叫了一聲/, 'bs_wolf', 0.5, 0.2],
  );
  Object.assign(Sfx.GAP, { st_troupe: 1500, st_bigsnore: 2500, st_bearroar: 1500, st_farroar: 2500, st_crackers: 1200 });
  Object.assign(Sfx.VOL, { st_beat32: 2.11, st_troupe: 1.23, st_gongslip: 1.48, st_pages: 6.38, st_string: 1.19, st_rack: 0.41, st_citygate: 1.15, st_drawers: 1.35, st_pestle: 1.2, st_moonout: 0.74, st_pole: 0.77, st_bigsnore: 1.11, st_bearroar: 0.51, st_farsteps: 1.19, st_potcrack: 1.08, st_crackers: 1.11, st_pop3: 1.29, st_yearbell: 0.31, st_stoneknock: 1.3, st_ting: 0.33, st_coins7: 3.76, st_scratch: 2.37, st_clap2: 2.24, st_fan: 1.07, st_fantap: 2.4, st_pfft: 2.24, st_bonk3: 1.17, st_flop: 2.04, st_window: 1.19, st_farroar: 0.64, st_drop: 1.38, st_treedown: 1.24, st_snap: 2.82, st_fireout: 0.79, st_gust: 0.88, st_slice: 4.84, st_icewince: 1.23, st_starlight: 0.9, st_picks: 1.3, st_fishturn: 0.79, st_featherfall: 2.14, st_wade: 0.79, st_tug: 1.76, st_knifeout: 0.33, st_gearsack: 1.53, st_crystalsplit: 1.35, st_toothpull: 0.7, st_fishpail: 0.94, st_swordfall: 0.33, st_armordown: 0.73, st_yelp: 0.27, st_sandpour: 0.93, st_tailsnap: 1.57, st_veil: 0.93, st_handdig: 2.95, st_slab: 1.3, st_poleout: 1.51, st_nest: 1.48, st_lump: 2.04, st_knot: 1.22, st_scales: 0.6, st_plucks: 0.71, st_shard: 5.13, st_shardwrap: 1.57, st_oildrip: 0.65, st_cork: 1.7, st_ghostfar: 0.14, st_sliver: 3.13, st_rocdown: 0.93, st_flamein: 0.59, st_sutra: 1.35, st_capcut: 1.33, st_gearidle: 2.63, st_pry: 1.88 });
})();
