// ============================================================
//  v25：戰鬥音效（需求 39）——全部用 WebAudio 即時合成，沒有音檔
//  ・Sfx.play(名稱, 延遲秒)：兵器揮擊、術法、命中、閃避、受擊、蓄力、倒下、勝敗、升級、提示音、料理評分
//  ・掛接：Explore.emit(ev, data)（battle 模組在每個行動點呼叫）→ 音效；
//          Explore.cast(id, s, targets)（還沒有 emit 時的備援：依招式特效與兵器類別選音效）；
//          synth.js 原本靠 Explore.log 文字判斷的那一套留作備援，emit 出現過就不再重複響
//  ・音量、靜音沿用 BGM 的設定；另有獨立的「音效」開關（存在 yunlai_bgm 的 sfx 欄位）
//  （載入順序：… → bgm → synth → v25sfx → ui → main）
// ============================================================

const Sfx = {
  on: true, bus: null, last: {}, recent: [], quietUntil: 0,
  emitSeen: false, emitAct: false,     // 收到過 emit／收到過 swing 或 cast（之後 cast 包裝不再自己出聲）
  GAP: { hit_light: 55, hit_heavy: 70, hit_crit: 70, hurt: 80, drum: 60, dodge: 80, dodge_foe: 80, ko: 80, enemy_charge: 400, fanfare: 400, win: 500, boss_ko: 500, lose: 500, levelup: 300, boss_in: 600 },

  now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); },
  ready() {
    if (!Sfx.on || typeof Synth === 'undefined' || !Synth.ok() || Synth.level() <= 0) return false;
    if (typeof BGM !== 'undefined' && (!BGM.unlocked || BGM.hidden)) return false;
    if (!Synth.init()) return false;
    Synth.resume();
    if (!Sfx.bus) {
      const C = Synth.ctx;
      const lim = C.createDynamicsCompressor();   // 總音量保護：很多音效疊在一起也不會爆
      lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.12;
      lim.connect(Synth.sfxBus);
      Sfx.bus = C.createGain(); Sfx.bus.gain.value = 0.85; Sfx.bus.connect(lim);
    }
    return true;
  },
  has(name) { return !!Sfx.lib[name]; },
  // 播一個音效。delay：幾秒後才響（配合特效的錯開）
  play(name, delay) {
    const fn = Sfx.lib[name];
    if (!fn) return false;
    try {
      if (!Sfx.ready()) return false;
      const now = Sfx.now();
      if (now < Sfx.quietUntil) return false;
      const gap = Sfx.GAP[name] || 40;                                  // 同名音效 40ms 內不重複
      const key = name + '@' + Math.round((delay || 0) * 20);
      if (Sfx.last[key] && now - Sfx.last[key] < gap) return false;
      Sfx.last[key] = now;
      // 短時間內疊太多聲音：後面的自動小聲一點
      Sfx.recent = Sfx.recent.filter(x => now - x < 140);
      const n = Sfx.recent.length; Sfx.recent.push(now);
      if (n >= 8) return false;
      const C = Synth.ctx, g = C.createGain();
      g.gain.value = 1 / Math.sqrt(1 + n * 0.6);
      g.connect(Sfx.bus);
      fn(C.currentTime + 0.012 + Math.max(0, delay || 0), g);
      setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 4000 + (delay || 0) * 1000);
      return true;
    } catch (e) { return false; }
  },

  // ---------- 合成用的小零件 ----------
  // 濾波雜訊（支援 pink/brown/crackle/grain/white、自然掃頻、飽和與抖動）
  nz(d, t, dur, o) {
    const S = Synth, g = S.bus(d, o.wet || 0);
    const out = o.drive ? S.drive(o.drive, g) : g;
    const f = S.filt(o.type || 'bandpass', Math.max(20, o.f0 || 1000), o.q || 1, out);
    if (o.f1) { f.frequency.setValueAtTime(Math.max(20, o.f0 || 1000), t); f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + (o.sw || dur)); }
    if (o.jit && S.jitter) S.jitter(f.frequency, t, dur, o.jit[0], o.jit[1]);
    const a = Math.min(o.a || 0.004, dur * 0.9), v = o.v || 0.3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const kind = o.kind || (o.type === 'highpass' ? 'white' : (o.type === 'lowpass' || (o.f0 && o.f0 < 2000)) ? 'pink' : 'white');
    S.noiseSrc(t, dur, f, o.rate, kind);
    return f;
  },
  // 單一振盪器（支援自訂生物波形、滑音、FM、飽和與自然抖動）
  tone(d, t, dur, o) {
    const S = Synth, C = S.ctx, g = S.bus(d, o.wet || 0);
    const a = Math.min(o.a || 0.003, dur * 0.9), v = o.v || 0.3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let dest = g;
    if (o.lp) dest = S.filt('lowpass', o.lp, 0.7, dest);
    if (o.hp) dest = S.filt('highpass', o.hp, 0.7, dest);
    if (o.drive) dest = S.drive(o.drive, dest);
    const f0 = Math.max(12, o.f0 || 220);
    const osc = S.osc(o.type || 'sine', f0, t, t + dur, dest, o.det);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(12, o.f1), t + (o.sw || dur));
    if (o.fm) {
      const m = C.createOscillator(), mg = C.createGain(), idx = f0 * o.fm[1];
      m.frequency.setValueAtTime(Math.max(1, f0 * o.fm[0]), t);
      mg.gain.setValueAtTime(idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * (o.fm[2] != null ? o.fm[2] : 0.05)), t + dur);
      m.connect(mg); mg.connect(osc.frequency); m.start(t); m.stop(t + dur + 0.05);
    }
    if (o.jit && S.jitter) S.jitter(osc.frequency, t, dur, f0 * o.jit[0], o.jit[1]);
    return osc;
  },
  // 物理模態共振：用極短脈衝激發一組窄頻共振峰，模擬木頭、石頭、骨頭、玻璃、鐵器撞擊
  modal(d, t, modes, v, wet, excDur, kind) {
    const S = Synth, C = S.ctx, out = S.bus(d, wet || 0), ed = excDur || 0.004, nyq = C.sampleRate * 0.5;
    const exc = C.createGain();
    exc.gain.setValueAtTime(0.0001, t); exc.gain.linearRampToValueAtTime(v || 0.3, t + Math.min(0.0008, ed * 0.3)); exc.gain.exponentialRampToValueAtTime(0.0001, t + ed);
    S.noiseSrc(t, ed + 0.01, exc, 1, kind || 'white');
    for (const [f, q, g] of modes) {
      const ff = Math.max(40, Math.min(14000, f)), qq = q || 14;
      const comp = Math.min(11, Math.sqrt(nyq / Math.max(35, ff / qq)) * 0.56);
      const bp = S.filt('bandpass', ff, qq, S.gn((g || 1) * comp, out));
      exc.connect(bp);
    }
  },
  // 金屬聲：敲擊瞬態＋微失諧拍頻泛音，聽起來像真正的鋼刃或青銅器
  clang(d, t, f, dur, v, wet, ratios) {
    const rs = ratios || [1, 2.76, 5.4, 8.93];
    Sfx.nz(d, t, 0.012, { f0: Math.min(9000, f * 2.2), q: 4.5, v: v * 0.9, a: 0.0006, kind: 'white' });
    rs.forEach((r, i) => {
      const fd = dur / (1 + i * 0.58), vv = v / (1 + i * 0.82);
      Sfx.tone(d, t, fd, { type: 'sine', f0: f * r, v: vv, wet: wet || 0 });
      if (i < 2) Sfx.tone(d, t, fd * 0.92, { type: 'sine', f0: f * r * (1.0038 + i * 0.002), v: vv * 0.48, wet: wet || 0 });
    });
  },
  // 雙層破空風聲：厚實粉紅風體＋清脆高頻渦流嘯聲
  whoosh(d, t, dur, f0, f1, v, q) {
    const hi = Math.max(f0, f1) > 2600;
    Sfx.nz(d, t, dur, { f0, f1, v: v * (hi ? 1.15 : 0.95), q: Math.max(0.7, (q || 1.4) * 0.72), a: dur * 0.3, kind: hi ? 'white' : 'pink' });
    Sfx.nz(d, t + dur * 0.04, dur * 0.88, { f0: f0 * 1.42, f1: f1 * 1.12, v: v * (hi ? 0.58 : 0.48), q: (q || 1.4) * 1.65, a: dur * 0.32, kind: 'pink' });
  },
  // 厚實物理悶響：軟飽和低頻墜落＋短促接觸拍擊
  thump(d, t, f0, f1, dur, v) {
    Sfx.tone(d, t, dur, { f0, f1, v: v * 0.9, type: 'sine', drive: 'soft' });
    Sfx.nz(d, t, Math.min(0.045, dur * 0.35), { type: 'lowpass', f0: Math.min(1400, f0 * 5), f1: Math.max(120, f1 * 2.2), v: v * 0.42, a: 0.001, kind: 'pink' });
  },
  // 真實水泡（Minnaert 共振：短促上滑正弦＋微小破泡瞬態）
  bubble(d, t, f, v, wet) {
    const du = Math.max(0.028, Math.min(0.068, 22 / Math.max(120, f)));
    Sfx.tone(d, t, du, { f0: f, f1: f * 1.88, sw: du * 0.85, v: v || 0.14, a: 0.0025, wet: wet || 0.12 });
    Sfx.nz(d, t, 0.006, { f0: Math.min(7000, f * 2.8), q: 5, v: (v || 0.14) * 0.35, a: 0.0006, kind: 'white' });
  },
  notes(d, t, inst, list, step, v) { list.forEach((m, i) => Synth.inst[inst](t + i * step, m, step * 1.6, v || 1, d)); },

  lib: {},
};

// ---------- 音效庫 ----------
(function () {
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, modal = Sfx.modal, whoosh = Sfx.whoosh, thump = Sfx.thump, bubble = Sfx.bubble, notes = Sfx.notes;
  const I = () => Synth.inst;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // —— 兵器揮擊 ——
  L.swing_sword = (t, d) => { whoosh(d, t, 0.16, 950, 5400, 0.3, 2.2); nz(d, t + 0.09, 0.035, { f0: 4200, q: 3.5, v: 0.14, a: 0.002, kind: 'white' }); clang(d, t + 0.11, 2150, 0.36, 0.095, 0.38, [1, 1.5, 2.76, 4.1]); };                       // 銳利劍鳴
  L.swing_blade = (t, d) => { whoosh(d, t, 0.21, 340, 2100, 0.38, 1.0); nz(d, t + 0.06, 0.14, { type: 'lowpass', f0: 520, f1: 160, v: 0.26, a: 0.03, kind: 'brown' }); thump(d, t + 0.12, 185, 65, 0.15, 0.3); clang(d, t + 0.13, 880, 0.22, 0.065, 0.22); };      // 厚重刀風
  L.swing_bow = (t, d) => { modal(d, t, [[340, 10, 1.2], [820, 12, 0.7]], 0.25, 0.15, 0.006); tone(d, t, 0.19, { type: 'glottal', f0: 215, f1: 145, v: 0.28, lp: 1400, drive: 'soft' }); whoosh(d, t + 0.025, 0.2, 2400, 5800, 0.22, 3.2); };  // 弓弦震＋箭破風
  L.swing_dart = (t, d) => { whoosh(d, t, 0.09, 3400, 7400, 0.2, 4.2); whoosh(d, t + 0.055, 0.09, 3800, 7800, 0.16, 4.2); clang(d, t + 0.12, 3400, 0.12, 0.045, 0.2); };
  L.swing_fist = (t, d) => { whoosh(d, t, 0.09, 280, 960, 0.25, 0.9); thump(d, t + 0.055, 165, 58, 0.15, 0.5); nz(d, t + 0.055, 0.055, { type: 'bandpass', f0: 950, q: 1.2, v: 0.26, a: 0.001, kind: 'pink' }); };   // 勁風＋拳沉
  L.swing_heavy = (t, d) => { whoosh(d, t, 0.26, 150, 680, 0.36, 0.8); nz(d, t + 0.04, 0.22, { type: 'lowpass', f0: 360, v: 0.3, a: 0.08, kind: 'brown' }); thump(d, t + 0.2, 118, 34, 0.38, 0.62); nz(d, t + 0.2, 0.16, { type: 'lowpass', f0: 450, v: 0.36, kind: 'brown' }); };   // 錘、棍
  L.swing_charm = (t, d) => { modal(d, t, [[2400, 4, 1], [4800, 5, 0.8]], 0.24, 0.1, 0.012, 'pink'); nz(d, t, 0.1, { type: 'bandpass', f0: 3600, q: 1.6, v: 0.16, a: 0.002, kind: 'pink' }); tone(d, t + 0.03, 0.38, { type: 'hollow', f0: 880, f1: 1320, v: 0.12, wet: 0.45, fm: [3.01, 0.7, 0.1] }); };  // 符紙脆抖＋靈韻
  L.swing_bell = (t, d) => { clang(d, t, 1320, 0.72, 0.13, 0.55, [1, 2.0, 2.76, 4.1, 5.4]); clang(d, t + 0.09, 1760, 0.52, 0.075, 0.55, [1, 2.0, 2.76]); };
  L.swing_fan = (t, d) => { modal(d, t, [[1200, 14, 1], [2700, 12, 0.7]], 0.24, 0.12, 0.005); whoosh(d, t + 0.01, 0.15, 1100, 3500, 0.22, 1.5); whoosh(d, t + 0.11, 0.18, 750, 2500, 0.22, 1.2); tone(d, t + 0.1, 0.28, { type: 'hollow', f0: 660, f1: 990, v: 0.06, wet: 0.4 }); };
  L.swing_orb = (t, d) => { tone(d, t, 0.52, { type: 'hollow', f0: 220, f1: 660, v: 0.14, wet: 0.5, fm: [1.5, 1.2, 0.2], a: 0.12 }); clang(d, t + 0.24, 1320, 0.44, 0.06, 0.55, [1, 2.01, 3.0]); };

  // —— 術法、武技（依特效） ——
  L.spell_fire = (t, d) => {
    nz(d, t, 0.55, { type: 'lowpass', f0: 420, f1: 1100, sw: 0.22, v: 0.36, a: 0.08, kind: 'brown', jit: [140, 0.45] });
    nz(d, t + 0.02, 0.5, { type: 'bandpass', f0: 550, f1: 2400, q: 0.75, v: 0.32, a: 0.12, sw: 0.28, kind: 'pink', jit: [260, 0.6] });
    nz(d, t + 0.04, 0.46, { type: 'highpass', f0: 2600, v: 0.24, a: 0.04, kind: 'crackle' });
    thump(d, t + 0.18, 125, 44, 0.28, 0.32);
  };
  L.spell_wok = (t, d) => {
    clang(d, t, 480, 0.3, 0.12, 0.22, [1, 2.28, 3.65, 5.1]);
    nz(d, t + 0.02, 0.38, { type: 'highpass', f0: 3600, v: 0.2, a: 0.01, kind: 'grain' });
    nz(d, t + 0.03, 0.34, { type: 'highpass', f0: 2800, v: 0.22, a: 0.02, kind: 'crackle' });
    L.spell_fire(t + 0.05, d);
  };   // 鑄鐵鍋敲＋熱油滋啦＋猛火鍋氣
  L.spell_foxfire = (t, d) => {
    nz(d, t, 0.56, { f0: 700, f1: 2800, q: 2.4, v: 0.22, a: 0.18, kind: 'pink', jit: [320, 0.7] });
    nz(d, t + 0.06, 0.45, { type: 'highpass', f0: 3200, v: 0.14, a: 0.05, kind: 'crackle' });
    tone(d, t, 0.62, { type: 'hollow', f0: 520, f1: 1040, v: 0.1, wet: 0.55, a: 0.14, jit: [0.02, 0.6] });
    tone(d, t + 0.2, 0.42, { type: 'hollow', f0: 1560, f1: 1170, v: 0.055, wet: 0.55 });
  };
  L.spell_thunder = (t, d) => {
    nz(d, t, 0.055, { type: 'highpass', f0: 2400, v: 0.48, a: 0.0008, kind: 'crackle', drive: 'fierce' });
    nz(d, t, 0.08, { type: 'bandpass', f0: 1800, q: 0.7, v: 0.44, a: 0.001, kind: 'white', drive: 'soft' });
    thump(d, t + 0.02, 105, 28, 0.55, 0.54);
    nz(d, t + 0.03, 0.85, { type: 'lowpass', f0: 1200, f1: 85, v: 0.52, a: 0.01, wet: 0.4, kind: 'brown', jit: [110, 0.35] });
    nz(d, t + 0.16, 0.06, { type: 'highpass', f0: 2800, v: 0.24, a: 0.001, kind: 'crackle' });
    nz(d, t + 0.24, 0.65, { type: 'lowpass', f0: 520, f1: 75, v: 0.32, a: 0.06, wet: 0.45, kind: 'brown' });
  };
  L.spell_vine = (t, d) => {
    for (let i = 0; i < 4; i++) {
      whoosh(d, t + i * 0.055, 0.09, 520 + i * 220, 2600 + i * 350, 0.18, 2.2);
      modal(d, t + i * 0.055 + 0.03, [[580 + i * 160, 10, 1], [1450 + i * 240, 12, 0.6]], 0.18, 0.12, 0.005);
    }
    nz(d, t + 0.02, 0.35, { type: 'bandpass', f0: 3600, q: 1.0, v: 0.16, a: 0.04, kind: 'grain' });
    tone(d, t + 0.22, 0.2, { type: 'glottal', f0: 165, f1: 85, v: 0.18, lp: 700 });
  };   // 藤蔓抽鞭＋葉片沙沙＋木質勒緊
  L.spell_star = (t, d) => { [88, 93, 96, 100, 103].forEach((m, i) => clang(d, t + i * 0.055, Synth.hz(m), 0.48, 0.055, 0.6, [1, 2.0, 3.01])); nz(d, t + 0.08, 0.42, { type: 'highpass', f0: 5200, v: 0.06, a: 0.1, kind: 'grain' }); };
  L.spell_starfall = (t, d) => { [103, 100, 96, 93, 88, 84].forEach((m, i) => clang(d, t + i * 0.05, Synth.hz(m), 0.42, 0.055, 0.6, [1, 2.0, 3.01])); whoosh(d, t + 0.1, 0.4, 4200, 480, 0.24, 1.5); thump(d, t + 0.42, 140, 44, 0.34, 0.42); };
  L.spell_water = (t, d) => {
    nz(d, t, 0.62, { type: 'lowpass', f0: 280, f1: 2200, v: 0.34, a: 0.26, sw: 0.36, kind: 'brown', wet: 0.22 });
    nz(d, t + 0.22, 0.48, { type: 'bandpass', f0: 1600, f1: 650, q: 0.85, v: 0.28, a: 0.04, kind: 'pink', wet: 0.28 });
    nz(d, t + 0.3, 0.36, { type: 'highpass', f0: 3200, v: 0.14, a: 0.02, kind: 'grain' });
    for (let i = 0; i < 9; i++) bubble(d, t + 0.18 + Math.random() * 0.38, rnd(360, 1300), rnd(0.05, 0.11));
  };   // 浪湧＋碎浪＋水泡群
  L.spell_qi = (t, d) => { for (let i = 0; i < 5; i++) { whoosh(d, t + i * 0.072, 0.12, 1600 + i * 320, 6200, 0.16, 2.8); clang(d, t + i * 0.072 + 0.06, 2100 + i * 240, 0.22, 0.045, 0.4, [1, 1.5, 2.76]); } clang(d, t + 0.42, 2500, 0.44, 0.095, 0.48, [1, 1.5, 2.76]); };          // 萬劍齊發
  L.spell_onesword = (t, d) => { tone(d, t, 0.34, { type: 'hollow', f0: 300, f1: 2400, v: 0.11, wet: 0.45, a: 0.25 }); whoosh(d, t + 0.29, 0.15, 1400, 7000, 0.4, 2.4); clang(d, t + 0.4, 2750, 0.65, 0.15, 0.55, [1, 1.5, 2.76, 4.1]); thump(d, t + 0.4, 118, 42, 0.32, 0.38); };   // 蓄勢→一劍
  L.spell_talisman = (t, d) => { modal(d, t, [[2400, 4, 1], [4800, 5, 0.8]], 0.22, 0.1, 0.01, 'pink'); clang(d, t + 0.05, 990, 0.22, 0.08, 0.35, [1, 2.0, 3.0]); tone(d, t + 0.16, 0.5, { type: 'hollow', f0: 660, f1: 1980, v: 0.12, wet: 0.55, fm: [2.5, 0.8, 0.1] }); nz(d, t + 0.28, 0.28, { f0: 2000, f1: 5200, q: 2, v: 0.14, a: 0.05, kind: 'pink' }); };
  L.spell_arrowrain = (t, d) => {
    tone(d, t, 0.16, { type: 'glottal', f0: 220, f1: 145, v: 0.24, lp: 1300 });
    for (let i = 0; i < 6; i++) whoosh(d, t + 0.07 + i * 0.055, 0.1, 2400 + (i % 3) * 700, 6400, 0.13, 3.6);
    for (let i = 0; i < 4; i++) { modal(d, t + 0.32 + i * 0.06, [[360, 8, 1.2], [920, 12, 0.9], [2100, 10, 0.5]], 0.26, 0.15, 0.005); thump(d, t + 0.32 + i * 0.06, 220, 95, 0.055, 0.22); }
  };
  L.spell_meteor = (t, d) => {
    whoosh(d, t, 0.5, 4200, 240, 0.34, 1.2);
    nz(d, t, 0.5, { type: 'lowpass', f0: 900, f1: 180, v: 0.28, a: 0.18, kind: 'brown' });
    nz(d, t + 0.06, 0.42, { type: 'highpass', f0: 2400, v: 0.18, a: 0.05, kind: 'crackle' });
    thump(d, t + 0.48, 98, 26, 0.56, 0.68);
    nz(d, t + 0.48, 0.55, { type: 'lowpass', f0: 950, f1: 100, v: 0.48, wet: 0.38, kind: 'brown', drive: 'soft' });
    for (let i = 0; i < 6; i++) modal(d, t + 0.52 + Math.random() * 0.28, [[520 + i * 110, 10, 1], [1280 + i * 150, 12, 0.6]], 0.16, 0.2, 0.004);
  };
  L.spell_gavel = (t, d) => { modal(d, t, [[620, 16, 1.3], [1480, 18, 1.1], [2950, 14, 0.7]], 0.52, 0.24, 0.004); thump(d, t, 280, 130, 0.06, 0.34); modal(d, t + 0.14, [[590, 16, 1.1], [1380, 18, 0.9], [2800, 14, 0.5]], 0.36, 0.22, 0.004); };   // 硬木驚堂木雙拍
  L.spell_chain = (t, d) => { for (let i = 0; i < 7; i++) { modal(d, t + i * 0.036, [[1450 + (i % 3) * 320, 22, 1], [3850 + (i % 2) * 600, 20, 0.8], [6200, 16, 0.5]], 0.2, 0.22, 0.003); } whoosh(d, t, 0.24, 700, 2400, 0.16, 1.4); };
  L.spell_needle = (t, d) => { whoosh(d, t, 0.065, 5200, 9200, 0.14, 5.5); clang(d, t + 0.055, 3680, 0.22, 0.055, 0.4, [1, 2.74]); };
  L.spell_steam = (t, d) => { nz(d, t, 0.62, { type: 'highpass', f0: 2400, f1: 5200, v: 0.22, a: 0.08, kind: 'white' }); nz(d, t, 0.54, { f0: 1100, f1: 1700, q: 0.8, v: 0.16, a: 0.12, kind: 'pink', jit: [180, 0.7] }); };
  L.spell_cloud = (t, d) => { whoosh(d, t, 0.34, 480, 2200, 0.24, 0.9); tone(d, t + 0.05, 0.42, { type: 'hollow', f0: 392, f1: 587, v: 0.075, wet: 0.55, a: 0.1 }); whoosh(d, t + 0.24, 0.14, 1400, 5200, 0.26, 2); };
  L.spell_halberd = (t, d) => { whoosh(d, t, 0.3, 190, 1450, 0.4, 0.9); nz(d, t + 0.06, 0.24, { type: 'lowpass', f0: 420, v: 0.26, a: 0.08, kind: 'brown' }); clang(d, t + 0.24, 680, 0.52, 0.15, 0.42, [1, 2.2, 3.6, 5.3]); thump(d, t + 0.24, 108, 34, 0.42, 0.56); };
  L.spell_scimitar = (t, d) => { for (let i = 0; i < 3; i++) whoosh(d, t + i * 0.11, 0.14, 700 + i * 250, 3800, 0.26, 1.8); clang(d, t + 0.34, 1720, 0.32, 0.09, 0.34); };          // 彎刀旋舞
  L.spell_knife = (t, d) => { for (let i = 0; i < 3; i++) { modal(d, t + i * 0.068, [[680, 14, 1], [1950, 14, 0.9], [3600, 10, 0.6]], 0.32, 0.12, 0.003); thump(d, t + i * 0.068, 280, 130, 0.04, 0.2); } whoosh(d, t + 0.2, 0.1, 2200, 6200, 0.2, 3); };   // 快刀切砧
  L.spell_hammer = (t, d) => { L.swing_heavy(t, d); clang(d, t + 0.2, 410, 0.52, 0.14, 0.35, [1, 2.3, 4.2]); };

  // —— 命中 ——
  L.hit_light = (t, d) => {
    nz(d, t, 0.022, { type: 'bandpass', f0: 2600, q: 1.3, v: 0.34, a: 0.0007, kind: 'white' });
    nz(d, t, 0.085, { f0: 1350, f1: 600, q: 1.0, v: 0.3, a: 0.001, kind: 'pink' });
    thump(d, t, 230, 86, 0.11, 0.34);
  };
  L.hit_heavy = (t, d) => {
    nz(d, t, 0.028, { type: 'highpass', f0: 2600, v: 0.28, a: 0.0007, kind: 'white', drive: 'soft' });
    nz(d, t, 0.16, { type: 'lowpass', f0: 1450, f1: 240, v: 0.48, a: 0.001, kind: 'pink', drive: 'soft' });
    thump(d, t, 165, 42, 0.28, 0.64);
    nz(d, t + 0.01, 0.18, { type: 'lowpass', f0: 360, v: 0.3, a: 0.004, kind: 'brown' });
  };
  L.hit_crit = (t, d) => { L.hit_heavy(t, d); clang(d, t + 0.014, 2580, 0.52, 0.13, 0.52, [1, 1.5, 2.24, 3.02]); nz(d, t, 0.22, { type: 'highpass', f0: 4600, v: 0.12, a: 0.001, kind: 'crackle' }); };
  L.block = (t, d) => { clang(d, t, 660, 0.34, 0.2, 0.3, [1, 2.1, 3.3, 4.9]); nz(d, t, 0.055, { f0: 2400, q: 1.2, v: 0.24, a: 0.0008, kind: 'white' }); thump(d, t, 145, 72, 0.13, 0.34); };
  L.guard = (t, d) => { tone(d, t, 0.62, { type: 'hollow', f0: 196, f1: 294, v: 0.16, wet: 0.52, a: 0.16 }); clang(d, t + 0.14, 880, 0.65, 0.1, 0.55, [1, 2.0, 3.01]); nz(d, t, 0.42, { f0: 600, f1: 2400, q: 2, v: 0.11, a: 0.2, kind: 'pink' }); };   // 金鐘罩起
  L.reflect = (t, d) => { clang(d, t, 1420, 0.28, 0.14, 0.35); tone(d, t + 0.03, 0.26, { type: 'hollow', f0: 1760, f1: 440, v: 0.14, wet: 0.35 }); nz(d, t + 0.04, 0.14, { f0: 3000, f1: 800, q: 2, v: 0.16, kind: 'pink' }); };
  L.armor_break = (t, d) => {
    thump(d, t, 145, 36, 0.32, 0.58);
    nz(d, t, 0.18, { type: 'bandpass', f0: 2200, f1: 500, q: 0.9, v: 0.36, a: 0.001, kind: 'crackle', drive: 'soft' });
    for (let i = 0; i < 7; i++) modal(d, t + 0.015 + i * 0.032, [[640 + ((i * 491) % 1600), 12, 1], [1800 + ((i * 733) % 2400), 14, 0.7]], 0.26, 0.2, 0.004);
    nz(d, t, 0.32, { type: 'lowpass', f0: 1800, f1: 220, v: 0.34, kind: 'brown' });
  };   // 甲殼碎裂
  L.mirror_break = (t, d) => {
    nz(d, t, 0.03, { type: 'highpass', f0: 3600, v: 0.36, a: 0.0006, kind: 'white' });
    nz(d, t + 0.01, 0.26, { type: 'highpass', f0: 4600, v: 0.26, a: 0.001, kind: 'crackle' });
    for (let i = 0; i < 11; i++) {
      const bf = 2800 + ((i * 887) % 4400);
      modal(d, t + 0.01 + i * 0.025 + Math.random() * 0.015, [[bf, 28, 1], [bf * 1.47, 26, 0.7], [Math.min(11500, bf * 2.13), 22, 0.4]], 0.22, 0.42, 0.003);
    }
  };   // 碎鏡
  L.stun = (t, d) => { tone(d, t, 0.52, { type: 'hollow', f0: 1180, f1: 295, v: 0.16, wet: 0.45, jit: [0.035, 0.8] }); clang(d, t, 990, 0.52, 0.095, 0.5, [1, 2.4]); nz(d, t + 0.08, 0.22, { f0: 1800, f1: 480, q: 3, v: 0.1, kind: 'pink' }); };
  L.buff = (t, d) => { [72, 76, 79, 84].forEach((m, i) => tone(d, t + i * 0.06, 0.42, { type: 'hollow', f0: Synth.hz(m), v: 0.11, wet: 0.45 })); nz(d, t, 0.45, { f0: 800, f1: 4200, q: 2, v: 0.1, a: 0.28, kind: 'pink' }); };
  L.heal = (t, d) => { [76, 79, 84, 88].forEach((m, i) => clang(d, t + i * 0.07, Synth.hz(m), 0.52, 0.075, 0.55, [1, 2.0])); nz(d, t, 0.5, { type: 'highpass', f0: 4800, v: 0.045, a: 0.2, kind: 'grain' }); };
  L.potion = (t, d) => {
    modal(d, t, [[780, 12, 1.2], [1900, 10, 0.5]], 0.24, 0.1, 0.004);
    for (let i = 0; i < 3; i++) {
      const x = t + 0.045 + i * 0.095;
      bubble(d, x, 290 + i * 48, 0.18, 0.15);
      bubble(d, x + 0.028, 430 + i * 62, 0.12, 0.15);
      nz(d, x, 0.06, { f0: 680 + i * 90, q: 3.5, v: 0.14, a: 0.008, kind: 'pink' });
    }
    clang(d, t + 0.34, Synth.hz(84), 0.45, 0.06, 0.5, [1, 2.0]);
  };   // 拔塞＋咕嚕咕嚕喝藥
  // —— 閃避 ——
  L.dodge = (t, d) => { whoosh(d, t, 0.14, 1600, 5000, 0.32, 2.0); nz(d, t + 0.01, 0.11, { f0: 2400, f1: 4400, q: 1.4, v: 0.14, a: 0.02, kind: 'white' }); };
  L.dodge_foe = (t, d) => { whoosh(d, t, 0.18, 2500, 650, 0.36, 1.6); };

  // —— 敵方、勝敗 ——
  L.hurt = (t, d) => {
    thump(d, t, 162, 46, 0.24, 0.54);
    nz(d, t, 0.025, { type: 'bandpass', f0: 1900, q: 1.2, v: 0.3, a: 0.0008, kind: 'white' });
    nz(d, t, 0.12, { type: 'lowpass', f0: 880, f1: 240, v: 0.34, a: 0.001, kind: 'pink', drive: 'soft' });
    tone(d, t, 0.12, { type: 'glottal', f0: 140, f1: 72, v: 0.12, lp: 600, drive: 'soft' });
  };
  L.enemy_atk = (t, d) => { whoosh(d, t, 0.14, 460, 1750, 0.34, 1.0); };
  L.enemy_charge = (t, d) => {
    tone(d, t, 0.92, { type: 'rasp', f0: 54, f1: 148, v: 0.22, lp: 460, a: 0.72, wet: 0.28, drive: 'soft', jit: [0.04, 0.7] });
    nz(d, t, 0.92, { type: 'lowpass', f0: 140, f1: 520, v: 0.3, a: 0.72, kind: 'brown', wet: 0.25 });
    nz(d, t, 0.92, { f0: 220, f1: 1650, q: 2.6, v: 0.22, a: 0.76, kind: 'pink', jit: [180, 0.6] });
  };   // 壓迫感漸強的蓄力低鳴
  L.enemy_heavy = (t, d) => {
    whoosh(d, t, 0.14, 280, 1350, 0.3, 0.8);
    thump(d, t + 0.1, 118, 26, 0.62, 0.72);
    nz(d, t + 0.1, 0.45, { type: 'lowpass', f0: 1400, f1: 110, v: 0.5, wet: 0.34, a: 0.001, kind: 'brown', drive: 'soft' });
    modal(d, t + 0.1, [[260, 8, 1.1], [620, 10, 0.7], [1350, 12, 0.4]], 0.26, 0.3, 0.008);
  };
  L.ko = (t, d) => {
    nz(d, t, 0.26, { type: 'bandpass', f0: 950, f1: 240, q: 1.1, v: 0.26, a: 0.015, kind: 'pink' });
    thump(d, t + 0.14, 105, 36, 0.26, 0.46);
    nz(d, t + 0.14, 0.22, { type: 'lowpass', f0: 620, f1: 140, v: 0.32, a: 0.006, kind: 'brown' });
  };
  L.boss_in = (t, d) => { const i = I(); i.gong(t, 1, d); i.taiko(t, 1, d); i.taiko(t + 0.22, 0.8, d); i.taiko(t + 0.44, 1, d); tone(d, t, 1.25, { type: 'rasp', f0: 49, f1: 65, v: 0.16, lp: 280, a: 0.45, drive: 'soft' }); nz(d, t, 1.1, { type: 'lowpass', f0: 200, v: 0.24, a: 0.35, kind: 'brown' }); };
  L.boss_ko = (t, d) => { L.ko(t, d); nz(d, t + 0.2, 1.15, { type: 'lowpass', f0: 1800, f1: 75, v: 0.42, wet: 0.45, a: 0.02, kind: 'brown', drive: 'soft' }); thump(d, t + 0.2, 82, 24, 1.05, 0.62); const i = I(); i.gong(t + 0.5, 0.8, d); notes(d, t + 0.9, 'zheng', [67, 72, 76, 79, 84], 0.09, 1); i.cymbal(t + 1.35, 0.7, d); };
  L.win = (t, d) => { notes(d, t, 'zheng', [72, 76, 79, 84], 0.085, 1); const i = I(); i.bell(t + 0.34, 88, 1, 0.8, d); i.cymbal(t + 0.34, 0.6, d); i.taiko(t, 0.6, d); };
  L.lose = (t, d) => { notes(d, t, 'xiao', [72, 70, 67, 63], 0.22, 1); thump(d, t + 0.7, 80, 40, 0.6, 0.3); };
  L.levelup = (t, d) => { notes(d, t, 'zheng', [67, 69, 72, 74, 76, 79], 0.055, 1); I().bell(t + 0.36, 84, 1, 0.9, d); nz(d, t, 0.5, { f0: 800, f1: 5200, q: 2, v: 0.08, a: 0.35, kind: 'pink' }); };
  L.qi_out = (t, d) => { nz(d, t, 0.36, { type: 'bandpass', f0: 2400, f1: 520, q: 1.4, v: 0.2, a: 0.015, kind: 'pink' }); tone(d, t, 0.32, { type: 'hollow', f0: 310, f1: 125, v: 0.16, wet: 0.22 }); };   // 洩氣聲

  // —— 提示音、料理踢館 ——
  L.fanfare = (t, d) => { const i = I(); i.gong(t, 0.5, d); notes(d, t + 0.05, 'zheng', [60, 67, 72, 76, 79, 84, 88], 0.06, 1); i.bell(t + 0.5, 91, 1.2, 1, d); i.bell(t + 0.62, 96, 1.2, 0.7, d); i.cymbal(t + 0.5, 0.5, d); nz(d, t + 0.05, 0.7, { f0: 600, f1: 6000, q: 2, v: 0.1, a: 0.5, kind: 'pink' }); };
  L.drum = (t, d) => { I().wood(t, 0.5, d, true); thump(d, t, 150, 78, 0.09, 0.24); };
  L.drumroll = (t, d) => { for (let i = 0; i < 12; i++) { const k = i / 12, x = t + i * 0.075 * (1 - k * 0.35); thump(d, x, 132 + (i % 2) * 8, 68, 0.09, 0.14 + k * 0.3); nz(d, x, 0.035, { type: 'bandpass', f0: 1100, q: 1.5, v: 0.1 + k * 0.15, a: 0.001, kind: 'pink' }); } };
  L.reveal = (t, d) => { const i = I(); i.cymbal(t, 0.6, d); i.taiko(t, 0.9, d); notes(d, t + 0.02, 'bell', [79, 84, 91], 0.07, 0.7); };
  L.score_good = (t, d) => { const i = I(); i.taiko(t, 1, d); notes(d, t + 0.03, 'zheng', [76, 79, 84, 88], 0.06, 1); i.cymbal(t + 0.2, 0.5, d); };
  L.score_ok = (t, d) => { I().taiko(t, 0.8, d); notes(d, t + 0.03, 'bell', [76, 79], 0.08, 0.6); };
  L.score_bad = (t, d) => { I().taiko(t, 0.7, d); notes(d, t + 0.05, 'pipa', [63, 60], 0.13, 0.7); };
})();

// ---------- 對應表 ----------
// 兵器類別 → 揮擊音
const SFX_KIND = { 劍: 'swing_sword', 刀: 'swing_blade', 弓: 'swing_bow', 鏢: 'swing_dart', 拳: 'swing_fist', 錘: 'swing_heavy', 棍: 'swing_heavy', 符: 'swing_charm', 鈴: 'swing_bell', 扇: 'swing_fan', 珠: 'swing_orb' };
// 招式特效（explore.js 的 VFX 表）→ 音效
const SFX_VFX = {
  slash: 'swing_sword', cloud: 'spell_cloud', swords: 'spell_qi', oneSword: 'spell_onesword', knife: 'spell_knife', scimitar: 'spell_scimitar', halberd: 'spell_halberd',
  fist: 'swing_fist', chain: 'spell_chain', fire: 'spell_fire', wokfire: 'spell_wok', foxfire: 'spell_foxfire', foxstorm: 'spell_foxfire',
  thunder: 'spell_thunder', thunderstorm: 'spell_thunder', vine: 'spell_vine', talisman: 'spell_talisman', gavel: 'spell_gavel',
  stars: 'spell_star', starfall: 'spell_starfall', steam: 'spell_steam', hammer: 'spell_hammer', meteor: 'spell_meteor',
  arrow: 'swing_bow', arrowrain: 'spell_arrowrain', needle: 'spell_needle',
  soup: 'heal', tea: 'heal', needleheal: 'heal', potion: 'potion', snack: 'heal',
  guard: 'guard', wok: 'block', aura: 'buff', ward: 'block', critstar: 'hit_crit', bell: 'swing_bell',
  water: 'spell_water', tide: 'spell_water', wave: 'spell_water',
};
const SFX_TYPE = { heal: 'heal', guard: 'guard', buff: 'buff', mag: 'spell_talisman', atk: 'swing_sword' };
// 舊名稱（synth.js 的 Synth.sfx）→ 新音效
const SFX_ALIAS = { hit: 'hit_light', crit: 'hit_crit', hurt: 'hurt', heal: 'heal', charge: 'enemy_charge', kill: 'ko', win: 'win', lose: 'lose', levelup: 'levelup', boss: 'boss_in', learn: 'fanfare' };
// 靠戰鬥記錄文字判斷的備援：emit 出現過之後，這些就不再由記錄觸發
const SFX_LOG_BATTLE = { hit: 1, crit: 1, skill: 1, hurt: 1, heal: 1, kill: 1, charge: 1, win: 1, lose: 1, levelup: 1 };

Object.assign(Sfx, {
  weaponKind(id) {
    try { const c = G && G.companions && G.companions[id], w = c && c.weapon && typeof WEAPONS !== 'undefined' && WEAPONS[c.weapon]; return w ? w.kind : null; } catch (e) { return null; }
  },
  // 一招該配什麼聲音：有專屬特效用特效的；普通的物理招式用手上兵器的揮擊聲
  forSkill(id, s) {
    s = s || {};
    const kind = Sfx.weaponKind(id);
    if (s.vfx && SFX_VFX[s.vfx] && !(s.vfx === 'slash' && kind)) return SFX_VFX[s.vfx];
    if (s.type === 'atk' || s.vfx === 'slash' || (!s.type && !s.vfx)) return (kind && SFX_KIND[kind]) || 'swing_sword';
    if (s.type === 'mag' && kind && /符|鈴|扇|珠/.test(kind) && !s.vfx) return SFX_KIND[kind];
    return SFX_TYPE[s.type] || 'swing_sword';
  },
  // battle 模組的事件 → 音效
  onEmit(ev, data) {
    data = data || {};
    const dl = +data.delay || 0, P = (n) => Sfx.play(n, dl);
    switch (ev) {
      case 'swing': P(SFX_KIND[data.kind] || SFX_KIND[Sfx.weaponKind(data.id)] || 'swing_sword'); break;
      case 'cast': P(SFX_VFX[data.vfx] || (data.skill && Sfx.forSkill(data.id, data.skill)) || SFX_TYPE[data.type] || 'spell_talisman'); break;
      case 'hit': P(data.crit ? 'hit_crit' : data.heavy ? 'hit_heavy' : data.side === 'party' || data.target === 'party' ? 'hurt' : 'hit_light'); break;
      case 'dodge': P(data.foe || data.by === 'enemy' || data.side === 'enemy' ? 'dodge_foe' : 'dodge'); break;
      case 'guard': P(data.block || data.hit ? 'block' : 'guard'); break;
      case 'reflect': P('reflect'); break;
      case 'heal': P('heal'); break;
      case 'buff': P('buff'); break;
      case 'stun': P('stun'); break;
      case 'break': P(data.mirror || data.kind === 'mirror' ? 'mirror_break' : 'armor_break'); break;
      case 'enemyAtk': P(data.heavy ? 'enemy_heavy' : 'enemy_atk'); if (data.dmg !== 0 && !data.miss) Sfx.play('hurt', dl + (data.heavy ? 0.12 : 0.08)); break;
      case 'charge': P('enemy_charge'); break;
      case 'ko': P(data.boss ? 'boss_ko' : 'ko'); break;
      case 'bossIn': P('boss_in'); break;
      case 'win': if (!data.boss) P('win'); else if (!Sfx.last['boss_ko@0'] || Sfx.now() - Sfx.last['boss_ko@0'] > 1500) P('boss_ko'); break;
      case 'lose': P('lose'); break;
      case 'lvup': P('levelup'); break;
      case 'qiOut': P('qi_out'); break;
      case 'potion': P('potion'); break;
    }
  },
  setOn(v) {
    Sfx.on = !!v;
    try { const s = JSON.parse(localStorage.getItem('yunlai_bgm') || 'null') || {}; s.sfx = Sfx.on; if (typeof BGM !== 'undefined') { s.vol = BGM.vol; s.muted = BGM.muted; s.syn = !!BGM.preferSyn; } localStorage.setItem('yunlai_bgm', JSON.stringify(s)); } catch (e) { }
    Sfx.paint();
    if (Sfx.on) Sfx.play('drum');
  },
  paint() {
    const b = Sfx.btn; if (!b) return;
    b.classList.toggle('off', !Sfx.on);
    b.title = Sfx.on ? '音效：開（點一下關掉）' : '音效：關（點一下打開）';
    b.setAttribute('aria-pressed', Sfx.on ? 'false' : 'true');
  },
  // 音效開關：放在音樂控制鈕旁邊
  mountBtn() {
    if (typeof document === 'undefined' || typeof BGM === 'undefined' || !BGM.ui || !BGM.ui.w) return;
    if (BGM.ui.w.querySelector('.sfx-btn')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sfx-btn'; b.setAttribute('aria-label', '音效'); b.textContent = '音效';
    b.addEventListener('click', (e) => { e.stopPropagation(); if (BGM.unlock) BGM.unlock(); Sfx.setOn(!Sfx.on); });
    const after = BGM.ui.w.querySelector('.bgm-vol') || BGM.ui.w.querySelector('.bgm-btn');   // 音效鈕接在音樂鈕後面
    if (after && after.nextSibling) BGM.ui.w.insertBefore(b, after.nextSibling); else BGM.ui.w.appendChild(b);
    Sfx.btn = b; Sfx.paint();
  },
});

// ---------- 掛接 ----------
(function () {
  // 設定：讀回音效開關；BGM 存檔時把 sfx 欄位一起寫回去
  try { const s = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('yunlai_bgm')) || 'null'); if (s && s.sfx === false) Sfx.on = false; } catch (e) { }
  if (typeof BGM !== 'undefined') {
    if (BGM.save) {
      BGM.save = function () { try { localStorage.setItem('yunlai_bgm', JSON.stringify({ vol: BGM.vol, muted: BGM.muted, syn: !!BGM.preferSyn, sfx: Sfx.on })); } catch (e) { } };   // v42c：連 MIDI 的選擇一起存
    }
    if (BGM.build) { const b0 = BGM.build; BGM.build = function () { const w = b0.apply(this, arguments); Sfx.mountBtn(); return w; }; }
    if (BGM.mount) { const m0 = BGM.mount; BGM.mount = function () { const out = m0.apply(this, arguments); Sfx.mountBtn(); return out; }; }
  }

  // 舊的 Synth.sfx：關掉音效時全部安靜；有新版的名稱改用新版；戰鬥記錄的備援在 emit 出現後停用
  if (typeof Synth !== 'undefined' && Synth.sfx && !Synth.sfx._v25) {
    const s0 = Synth.sfx;
    Synth.sfx = function (name, src) {
      if (!Sfx.on) return;
      if (src === 'log' && Sfx.emitSeen && SFX_LOG_BATTLE[name]) return;
      if (src === 'log' && name === 'skill' && Sfx.castAt && Sfx.now() - Sfx.castAt < 400) return;   // 招式的聲音已經由 cast 出過了
      const k = Sfx.lib[name] ? name : SFX_ALIAS[name];
      if (k && Sfx.lib[k]) { Sfx.play(k); return; }
      return s0.call(this, name);
    };
    Synth.sfx._v25 = true;
  }

  if (typeof Explore !== 'undefined') {
    // Explore.emit：battle 模組在每個行動點呼叫（還沒有就先給一個空的）
    const wrapEmit = (fn) => {
      const w = function (ev, data) {
        let out;
        try { out = fn ? fn.apply(this, arguments) : undefined; } finally {
          if (!Explore.headless) { Sfx.emitSeen = true; if (ev === 'swing' || ev === 'cast') Sfx.emitAct = true; try { Sfx.onEmit(ev, data); } catch (e) { } }
        }
        return out;
      };
      w._sfx = true; w._inner = fn;
      return w;
    };
    let cur = wrapEmit(typeof Explore.emit === 'function' ? Explore.emit : null);
    // 別的模組（載入順序在後、或之後才指定）換掉 Explore.emit 時，仍然保留音效
    try {
      Object.defineProperty(Explore, 'emit', { configurable: true, enumerable: true, get() { return cur; }, set(fn) { cur = fn && fn._sfx ? fn : wrapEmit(typeof fn === 'function' ? fn : null); } });
    } catch (e) { Explore.emit = cur; }

    // Explore.cast：還沒收到 swing／cast 事件時，由這裡依招式特效與兵器類別出聲
    if (Explore.cast && !Explore.cast._sfx) {
      const c0 = Explore.cast;
      Explore.cast = function (id, s, targets, quiet) {
        const delay = (Explore.castSeq || 0) * 0.22;   // 跟特效的錯開時間一致
        const out = c0.apply(this, arguments);
        if (!Explore.headless && !Sfx.emitAct) { try { if (Sfx.play(Sfx.forSkill(id, s), delay)) Sfx.castAt = Sfx.now(); } catch (e) { } }
        return out;
      };
      Explore.cast._sfx = true;
    }
    // 備援（沒有 emit 時）：閃避、定身、破甲、碎鏡、護體這些舊的記錄判斷聽不出來的，補上
    if (Explore.log) {
      const l1 = Explore.log;
      Explore.log = function (text, cls) {
        const out = l1.apply(this, arguments);
        if (!Explore.headless && !Sfx.emitSeen && typeof text === 'string') {
          let s = null;
          if (/閃了過去/.test(text)) s = 'dodge_foe';
          else if (/甲殼被敲碎|銅甲被拆|防禦被擊碎/.test(text)) s = 'armor_break';
          else if (/鏡壁.*(碎|裂)|擊碎了.*鏡/.test(text)) s = 'mirror_break';
          else if (/被定住了|被纏住了/.test(text)) s = 'stun';
          else if (/蓄力重擊/.test(text)) s = 'enemy_heavy';
          else if (/擋下大半|防禦減傷/.test(text)) s = 'block';
          else if (/服下「/.test(text)) s = 'potion';
          if (s) Sfx.play(s, s === 'armor_break' || s === 'stun' ? 0.08 : 0);
        }
        return out;
      };
    }
  }

  // 特別的提示框（學會新招式／新菜…）：出現時響一聲
  const hookFanfare = () => {
    if (typeof Fanfare === 'undefined' || !Fanfare.show || Fanfare.show._sfx) return;
    const f0 = Fanfare.show;
    Fanfare.show = function () { try { Sfx.play('fanfare'); } catch (e) { } return f0.apply(this, arguments); };
    Fanfare.show._sfx = true;
  };
  hookFanfare();

  // 料理踢館：評分過程的鼓點與揭曉（看評分畫面上的變化出聲；按「跳過」時安靜）
  const hookDuel = () => {
    if (typeof Duel === 'undefined' || typeof document === 'undefined' || Duel._sfx) return;
    Duel._sfx = true;
    const seen = new WeakSet();
    const scan = () => {
      const root = document.querySelector('.dshow'); if (!root) return;
      const once = (el, key, fn) => { if (!el) return; let m = el._sfxSeen; if (!m) m = el._sfxSeen = {}; if (!m[key]) { m[key] = 1; fn(); } };
      root.querySelectorAll('.ds-side').forEach(el => {
        if (el.classList.contains('cooking')) once(el, 'cook', () => Sfx.play('drumroll'));
        if (el.classList.contains('reveal')) once(el, 'rev', () => Sfx.play('reveal'));
        if (el.classList.contains('win')) once(el, 'win', () => Sfx.play('win'));
        const sc = el.querySelector('.ds-score');
        if (sc && sc.classList.contains('done')) once(sc, 'done', () => Sfx.play(sc.className.match(/great|good|perfect|god|top/) ? 'score_good' : sc.className.match(/bad|poor|low|worst/) ? 'score_bad' : 'score_ok'));
      });
      root.querySelectorAll('.ds-parts .pp').forEach(el => { if (!seen.has(el)) { seen.add(el); Sfx.play(el.classList.contains('neg') ? 'score_bad' : 'drum'); } });
    };
    if (typeof MutationObserver !== 'undefined') {
      const host = document.getElementById('modal') || document.body;
      new MutationObserver(scan).observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    }
    if (Duel.skipShow) { const k0 = Duel.skipShow; Duel.skipShow = function () { Sfx.quietUntil = Sfx.now() + 150; return k0.apply(this, arguments); }; }
    if (Duel.showFinal) {
      const f0 = Duel.showFinal;
      Duel.showFinal = function () {
        const out = f0.apply(this, arguments);
        Sfx.play('drumroll'); Sfx.play(this.won ? 'fanfare' : 'lose', 1.35);
        return out;
      };
    }
  };

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { hookFanfare(); hookDuel(); Sfx.mountBtn(); });
})();
