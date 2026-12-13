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
  const now = (n, dl) => { try { if (live()) Sfx.play(n, dl || 0); } catch (e) { } };
  // 招式造成的效果：走 emit，讓 v38fx 壓到打中那一刻再響
  const say = (n, dl) => { try { if (live() && E.emit) E.emit('sfx80', { n, delay: dl || 0 }); } catch (e) { } };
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
  const im0 = E.impact;
  if (im0) E.impact = function (o) {
    const out = im0.apply(this, arguments);
    try { if (o && o.foe && !o.counter && live()) { const k = defKind(); if (k) now(k, 0.09); } } catch (e) { }
    return out;
  };

  // 借力反擊
  const he0 = E.hitEnemy;
  if (he0) E.hitEnemy = function (raw, crit, id, o) {
    let k = null;
    try {
      const r = E.run, b = r && r.battle;
      if (o && o.counter && b && live()) {
        if (b.cover && b.cover.by === id) k = 'd80_ctr_cover';
        else if (b.guard === id) k = ctrSnd(b.guardName);
      }
    } catch (e) { }
    const out = he0.apply(this, arguments);
    if (k && out >= 0) now(k, k === 'd80_ctr_cover' ? 0.32 : 0.2);   // 阿牛那一頂排在護體反擊後面
    return out;
  };

  // 中毒、弱化落在敵人身上的那一刻
  if (typeof Res65 !== 'undefined' && Res65.afterSkill) {
    const as0 = Res65.afterSkill;
    Res65.afterSkill = function (s, list) {
      const L0 = Array.isArray(list) ? list.map(x => x ? [x.psn65, !!x.wk65] : null) : [];
      const out = as0.apply(this, arguments);
      try {
        if (live() && Array.isArray(list)) {
          let p = false, w = false;
          list.forEach((x, i) => { const b0 = L0[i]; if (!x || !b0) return; if (x.psn65 && x.psn65 !== b0[0]) p = true; if (x.wk65 && !b0[1]) w = true; });
          if (p) say('s80_poison', 0.04);
          if (w) say('s80_weak', p ? 0.2 : 0.04);
        }
      } catch (e) { }
      return out;
    };
  }

  // 只有戰鬥記錄看得出來的效果
  const LOG80 = [
    [/的藥力慢慢發散/, 's80_regen', 0.05],
    [/早一步察覺動靜/, 's80_first', 0.05],
    [/亂了陣腳/, 's80_rout', 0.1],
    [/雷火震得.+手腳發麻/, 's80_weak', 0.15],
    [/在旁邊搧風點火/, 'a80_fan', 0.05],
  ];
  const lg0 = E.log;
  if (lg0) E.log = function (text) {
    const out = lg0.apply(this, arguments);
    try { if (typeof text === 'string' && live()) for (const [re, n, dl] of LOG80) if (re.test(text)) { say(n, dl); break; } } catch (e) { }
    return out;
  };

  // 事件 → 聲音（包在 v41voice 外面、v38fx 裡面）
  const oe = Sfx.onEmit;
  // Explore.emit 被好幾個模組各包一層，同一個事件會進來好幾次：同一份 data 只處理一次
  Sfx.onEmit = function (ev, data) {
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
    } catch (e) { }
    return oe.apply(this, arguments);
  };

  // ============================================================
  //  特效裡補聲音（只在畫面上跑，不碰戰鬥）
  // ============================================================
  const wrapFx = (k, fn) => {
    const f0 = typeof VFX !== 'undefined' && VFX[k];
    if (!f0 || f0._v80) return;
    const w = function (g, e, p) { try { fn(e, p, true); } catch (err) { } const out = f0.apply(this, arguments); try { fn(e, p, false); } catch (err) { } return out; };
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
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', bindWind);

  if (typeof window !== 'undefined') window.SFX80 = { defKind, LOG80 };
})();
