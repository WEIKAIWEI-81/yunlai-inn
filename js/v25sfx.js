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
  // 濾波雜訊（可掃頻）：風聲、破空、火、碎裂
  nz(d, t, dur, o) {
    const S = Synth, g = S.bus(d, o.wet || 0), f = S.filt(o.type || 'bandpass', o.f0, o.q || 1, g);
    if (o.f1) { f.frequency.setValueAtTime(o.f0, t); f.frequency.exponentialRampToValueAtTime(o.f1, t + (o.sw || dur)); }
    const a = Math.min(o.a || 0.004, dur * 0.9), v = o.v || 0.3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    S.noiseSrc(t, dur, f, o.rate);
  },
  // 單一振盪器（可滑音、可 FM）：悶響、嗡鳴、鈴、弦
  tone(d, t, dur, o) {
    const S = Synth, C = S.ctx, g = S.bus(d, o.wet || 0);
    const a = Math.min(o.a || 0.003, dur * 0.9), v = o.v || 0.3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const dest = o.lp ? S.filt('lowpass', o.lp, 0.7, g) : g;
    const osc = S.osc(o.type || 'sine', o.f0, t, t + dur, dest, o.det);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(o.f1, t + (o.sw || dur));
    if (o.fm) {
      const m = C.createOscillator(), mg = C.createGain(), idx = o.f0 * o.fm[1];
      m.frequency.setValueAtTime(o.f0 * o.fm[0], t);
      mg.gain.setValueAtTime(idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * (o.fm[2] != null ? o.fm[2] : 0.05)), t + dur);
      m.connect(mg); mg.connect(osc.frequency); m.start(t); m.stop(t + dur + 0.05);
    }
    return osc;
  },
  // 金屬聲：幾個不成整數倍的泛音一起響
  clang(d, t, f, dur, v, wet, ratios) {
    (ratios || [1, 2.76, 5.4, 8.93]).forEach((r, i) => Sfx.tone(d, t, dur / (1 + i * 0.6), { type: i ? 'sine' : 'triangle', f0: f * r, v: v / (1 + i * 0.8), wet: wet || 0 }));
  },
  whoosh(d, t, dur, f0, f1, v, q) { Sfx.nz(d, t, dur, { f0, f1, v, q: q || 1.4, a: dur * 0.35 }); },
  thump(d, t, f0, f1, dur, v) { Sfx.tone(d, t, dur, { f0, f1, v, type: 'sine' }); },
  notes(d, t, inst, list, step, v) { list.forEach((m, i) => Synth.inst[inst](t + i * step, m, step * 1.6, v || 1, d)); },

  lib: {},
};

// ---------- 音效庫 ----------
(function () {
  const L = Sfx.lib, nz = Sfx.nz, tone = Sfx.tone, clang = Sfx.clang, whoosh = Sfx.whoosh, thump = Sfx.thump, notes = Sfx.notes;
  const I = () => Synth.inst;

  // —— 兵器揮擊 ——
  L.swing_sword = (t, d) => { whoosh(d, t, 0.16, 900, 5200, 0.3, 2.2); clang(d, t + 0.11, 2100, 0.34, 0.11, 0.35, [1, 1.5, 2.76, 4.1]); };                       // 咻—鏘
  L.swing_blade = (t, d) => { whoosh(d, t, 0.2, 380, 2200, 0.38, 1.1); thump(d, t + 0.12, 190, 70, 0.14, 0.3); clang(d, t + 0.13, 900, 0.2, 0.07, 0.2); };      // 厚重揮砍
  L.swing_bow = (t, d) => { tone(d, t, 0.2, { type: 'triangle', f0: 240, f1: 150, v: 0.3, fm: [2.01, 1.6] }); whoosh(d, t + 0.03, 0.22, 2600, 5600, 0.2, 3); };  // 弦響＋破風
  L.swing_dart = (t, d) => { whoosh(d, t, 0.1, 3200, 7000, 0.2, 4); whoosh(d, t + 0.06, 0.1, 3600, 7400, 0.16, 4); clang(d, t + 0.14, 3300, 0.12, 0.05, 0.2); };
  L.swing_fist = (t, d) => { whoosh(d, t, 0.09, 300, 900, 0.22, 0.8); thump(d, t + 0.06, 170, 62, 0.16, 0.5); nz(d, t + 0.06, 0.07, { type: 'lowpass', f0: 700, v: 0.3 }); };   // 悶響
  L.swing_heavy = (t, d) => { whoosh(d, t, 0.26, 160, 700, 0.35, 0.8); thump(d, t + 0.2, 120, 38, 0.36, 0.6); nz(d, t + 0.2, 0.16, { type: 'lowpass', f0: 420, v: 0.38 }); };   // 錘、棍
  L.swing_charm = (t, d) => { nz(d, t, 0.12, { type: 'highpass', f0: 3000, v: 0.14, a: 0.002 }); tone(d, t + 0.03, 0.38, { f0: 880, f1: 1320, v: 0.14, wet: 0.4, fm: [3.5, 1.2] }); };  // 符紙一抖
  L.swing_bell = (t, d) => { clang(d, t, 1320, 0.7, 0.14, 0.5, [1, 2.4, 3.9, 5.1]); clang(d, t + 0.09, 1760, 0.5, 0.08, 0.5, [1, 2.4]); };
  L.swing_fan = (t, d) => { whoosh(d, t, 0.14, 1200, 3600, 0.2, 1.6); whoosh(d, t + 0.1, 0.18, 800, 2600, 0.22, 1.2); tone(d, t + 0.1, 0.3, { f0: 660, f1: 990, v: 0.07, wet: 0.4 }); };
  L.swing_orb = (t, d) => { tone(d, t, 0.5, { f0: 220, f1: 660, v: 0.16, wet: 0.45, fm: [1.5, 2, 0.3], a: 0.12 }); tone(d, t + 0.25, 0.4, { f0: 1320, v: 0.08, wet: 0.5 }); };

  // —— 術法、武技（依特效） ——
  L.spell_fire = (t, d) => { nz(d, t, 0.5, { type: 'bandpass', f0: 300, f1: 2400, q: 0.7, v: 0.36, a: 0.14, sw: 0.3 }); nz(d, t + 0.05, 0.4, { type: 'lowpass', f0: 500, v: 0.26, a: 0.1 }); thump(d, t + 0.22, 130, 50, 0.25, 0.3); };
  L.spell_wok = (t, d) => { L.spell_fire(t + 0.04, d); clang(d, t, 520, 0.28, 0.12, 0.2, [1, 2.3, 3.7]); nz(d, t + 0.02, 0.3, { type: 'highpass', f0: 4200, v: 0.1, a: 0.01 }); };   // 鍋氣
  L.spell_foxfire = (t, d) => { nz(d, t, 0.55, { f0: 700, f1: 3000, q: 2.5, v: 0.22, a: 0.2 }); tone(d, t, 0.6, { f0: 520, f1: 1040, v: 0.1, wet: 0.5, fm: [1.007, 3, 0.5], a: 0.15 }); tone(d, t + 0.2, 0.4, { f0: 1560, f1: 1170, v: 0.06, wet: 0.5 }); };
  L.spell_thunder = (t, d) => { nz(d, t, 0.06, { type: 'highpass', f0: 2500, v: 0.5, a: 0.001 }); nz(d, t + 0.03, 0.7, { type: 'lowpass', f0: 1800, f1: 90, v: 0.5, a: 0.01, wet: 0.3 }); thump(d, t + 0.03, 110, 32, 0.55, 0.5); nz(d, t + 0.18, 0.05, { type: 'highpass', f0: 3000, v: 0.25, a: 0.001 }); };
  L.spell_vine = (t, d) => { for (let i = 0; i < 4; i++) nz(d, t + i * 0.055, 0.05, { f0: 500 + i * 260, q: 6, v: 0.26, a: 0.002 }); whoosh(d, t, 0.3, 240, 900, 0.18, 1); tone(d, t + 0.24, 0.18, { type: 'triangle', f0: 180, f1: 90, v: 0.2 }); };   // 藤蔓竄出、勒緊
  L.spell_star = (t, d) => { [88, 93, 96, 100, 103].forEach((m, i) => tone(d, t + i * 0.055, 0.45, { f0: Synth.hz(m), v: 0.09, wet: 0.55, fm: [3.01, 0.6] })); nz(d, t + 0.1, 0.4, { type: 'highpass', f0: 6000, v: 0.05, a: 0.1 }); };
  L.spell_starfall = (t, d) => { [103, 100, 96, 93, 88, 84].forEach((m, i) => tone(d, t + i * 0.05, 0.4, { f0: Synth.hz(m), v: 0.09, wet: 0.55, fm: [3.01, 0.6] })); whoosh(d, t + 0.1, 0.4, 4200, 500, 0.22, 1.5); thump(d, t + 0.42, 150, 50, 0.3, 0.38); };
  L.spell_water = (t, d) => { nz(d, t, 0.6, { type: 'lowpass', f0: 300, f1: 2400, v: 0.34, a: 0.3, sw: 0.4 }); nz(d, t + 0.34, 0.4, { type: 'highpass', f0: 2600, v: 0.16, a: 0.02 }); tone(d, t, 0.5, { f0: 300, f1: 140, v: 0.14, fm: [0.5, 2, 0.5] }); };   // 浪湧上來再碎開
  L.spell_qi = (t, d) => { for (let i = 0; i < 5; i++) whoosh(d, t + i * 0.075, 0.12, 1600 + i * 300, 6200, 0.17, 3); clang(d, t + 0.42, 2500, 0.4, 0.1, 0.45, [1, 1.5, 2.76]); };          // 萬劍齊發
  L.spell_onesword = (t, d) => { tone(d, t, 0.34, { f0: 300, f1: 2400, v: 0.12, wet: 0.4, a: 0.25, type: 'triangle' }); whoosh(d, t + 0.3, 0.14, 1400, 7000, 0.4, 2.5); clang(d, t + 0.4, 2800, 0.6, 0.16, 0.55, [1, 1.5, 2.76, 4.1]); thump(d, t + 0.4, 120, 45, 0.3, 0.35); };   // 蓄勢→一劍
  L.spell_talisman = (t, d) => { nz(d, t, 0.1, { type: 'highpass', f0: 3200, v: 0.16, a: 0.002 }); tone(d, t + 0.05, 0.14, { f0: 990, v: 0.14, wet: 0.3, fm: [2, 1] }); tone(d, t + 0.16, 0.5, { f0: 660, f1: 1980, v: 0.14, wet: 0.5, fm: [3.5, 1.5] }); nz(d, t + 0.3, 0.25, { f0: 2000, f1: 5000, q: 2, v: 0.14, a: 0.05 }); };
  L.spell_arrowrain = (t, d) => { tone(d, t, 0.16, { type: 'triangle', f0: 240, f1: 150, v: 0.26, fm: [2.01, 1.6] }); for (let i = 0; i < 6; i++) whoosh(d, t + 0.08 + i * 0.06, 0.1, 2400 + (i % 3) * 700, 6200, 0.13, 4); for (let i = 0; i < 3; i++) nz(d, t + 0.34 + i * 0.07, 0.04, { type: 'lowpass', f0: 1200, v: 0.24, a: 0.001 }); };
  L.spell_meteor = (t, d) => { whoosh(d, t, 0.5, 4800, 260, 0.34, 1.2); tone(d, t, 0.5, { type: 'sawtooth', f0: 900, f1: 80, v: 0.1, lp: 1400 }); thump(d, t + 0.48, 100, 30, 0.5, 0.65); nz(d, t + 0.48, 0.4, { type: 'lowpass', f0: 900, f1: 120, v: 0.45, wet: 0.3 }); };
  L.spell_gavel = (t, d) => { nz(d, t, 0.05, { f0: 1500, q: 3, v: 0.5, a: 0.001 }); tone(d, t, 0.14, { type: 'triangle', f0: 620, f1: 300, v: 0.4 }); nz(d, t + 0.14, 0.04, { f0: 1300, q: 3, v: 0.3, a: 0.001 }); };   // 驚堂木
  L.spell_chain = (t, d) => { for (let i = 0; i < 6; i++) clang(d, t + i * 0.04, 1500 + (i % 2) * 500, 0.07, 0.07, 0.15, [1, 2.9]); whoosh(d, t, 0.24, 700, 2400, 0.16, 1.5); };
  L.spell_needle = (t, d) => { whoosh(d, t, 0.07, 5200, 9000, 0.14, 6); tone(d, t + 0.06, 0.22, { f0: 3520, v: 0.08, wet: 0.4 }); };
  L.spell_steam = (t, d) => { nz(d, t, 0.6, { type: 'highpass', f0: 2600, f1: 5200, v: 0.22, a: 0.1 }); nz(d, t, 0.5, { f0: 900, q: 0.6, v: 0.12, a: 0.15 }); };
  L.spell_cloud = (t, d) => { whoosh(d, t, 0.34, 500, 2200, 0.24, 0.9); tone(d, t + 0.05, 0.4, { f0: 392, f1: 587, v: 0.08, wet: 0.5, a: 0.1 }); whoosh(d, t + 0.24, 0.14, 1400, 5200, 0.26, 2); };
  L.spell_halberd = (t, d) => { whoosh(d, t, 0.3, 200, 1500, 0.4, 0.9); clang(d, t + 0.24, 700, 0.5, 0.16, 0.4, [1, 2.2, 3.6, 5.3]); thump(d, t + 0.24, 110, 36, 0.4, 0.55); };
  L.spell_scimitar = (t, d) => { for (let i = 0; i < 3; i++) whoosh(d, t + i * 0.11, 0.14, 700 + i * 250, 3800, 0.26, 1.8); clang(d, t + 0.34, 1700, 0.3, 0.09, 0.3); };          // 彎刀旋舞
  L.spell_knife = (t, d) => { for (let i = 0; i < 3; i++) { nz(d, t + i * 0.07, 0.035, { f0: 2400, q: 4, v: 0.3, a: 0.001 }); tone(d, t + i * 0.07, 0.05, { type: 'triangle', f0: 500, f1: 260, v: 0.2 }); } whoosh(d, t + 0.2, 0.1, 2200, 6200, 0.2, 3); };   // 快刀
  L.spell_hammer = (t, d) => { L.swing_heavy(t, d); clang(d, t + 0.2, 420, 0.5, 0.14, 0.3, [1, 2.3, 4.2]); };

  // —— 命中 ——
  L.hit_light = (t, d) => { nz(d, t, 0.08, { f0: 1500, q: 1, v: 0.34, a: 0.001 }); thump(d, t, 240, 100, 0.1, 0.3); };
  L.hit_heavy = (t, d) => { nz(d, t, 0.14, { type: 'lowpass', f0: 1400, f1: 300, v: 0.5, a: 0.001 }); thump(d, t, 170, 46, 0.26, 0.6); nz(d, t, 0.03, { type: 'highpass', f0: 3000, v: 0.2, a: 0.001 }); };
  L.hit_crit = (t, d) => { L.hit_heavy(t, d); clang(d, t + 0.015, 2640, 0.5, 0.14, 0.5, [1, 1.5, 2.24, 3.02]); nz(d, t, 0.2, { type: 'highpass', f0: 5000, v: 0.12, a: 0.001 }); };   // 多一聲亮的金屬泛音
  L.block = (t, d) => { clang(d, t, 680, 0.3, 0.2, 0.25, [1, 2.1, 3.3, 4.9]); nz(d, t, 0.06, { f0: 2200, q: 1, v: 0.25, a: 0.001 }); thump(d, t, 150, 80, 0.12, 0.3); };
  L.guard = (t, d) => { tone(d, t, 0.6, { f0: 196, f1: 294, v: 0.16, wet: 0.5, a: 0.18, fm: [2, 1.2, 0.4] }); clang(d, t + 0.16, 880, 0.6, 0.1, 0.5, [1, 2, 3.01]); nz(d, t, 0.4, { f0: 600, f1: 2400, q: 2, v: 0.1, a: 0.2 }); };   // 金鐘罩起
  L.reflect = (t, d) => { clang(d, t, 1400, 0.25, 0.14, 0.3); tone(d, t + 0.03, 0.26, { type: 'triangle', f0: 1800, f1: 420, v: 0.16, wet: 0.3 }); nz(d, t + 0.05, 0.14, { f0: 3000, f1: 800, q: 2, v: 0.16 }); };
  L.armor_break = (t, d) => { thump(d, t, 150, 40, 0.3, 0.55); for (let i = 0; i < 6; i++) nz(d, t + 0.02 + i * 0.035, 0.07, { f0: 700 + ((i * 577) % 1900), q: 5, v: 0.24, a: 0.001 }); nz(d, t, 0.3, { type: 'lowpass', f0: 2600, f1: 300, v: 0.34 }); };   // 甲殼碎裂
  L.mirror_break = (t, d) => { for (let i = 0; i < 9; i++) clang(d, t + i * 0.028, 2600 + ((i * 911) % 3800), 0.18, 0.06, 0.4, [1, 2.7]); nz(d, t, 0.26, { type: 'highpass', f0: 5200, v: 0.26, a: 0.001 }); };   // 碎鏡
  L.stun = (t, d) => { tone(d, t, 0.5, { f0: 1320, f1: 330, v: 0.18, wet: 0.4, fm: [1.01, 4, 0.2] }); clang(d, t, 990, 0.5, 0.1, 0.5, [1, 2.4]); nz(d, t + 0.1, 0.2, { f0: 1800, f1: 500, q: 3, v: 0.1 }); };   // 定身：音一路沉下去
  L.buff = (t, d) => { [72, 76, 79, 84].forEach((m, i) => tone(d, t + i * 0.06, 0.4, { type: 'triangle', f0: Synth.hz(m), v: 0.12, wet: 0.4 })); nz(d, t, 0.45, { f0: 800, f1: 4200, q: 2, v: 0.1, a: 0.3 }); };
  L.heal = (t, d) => { [76, 79, 84, 88].forEach((m, i) => tone(d, t + i * 0.07, 0.5, { f0: Synth.hz(m), v: 0.12, wet: 0.5, fm: [2, 0.4] })); nz(d, t, 0.5, { type: 'highpass', f0: 5200, v: 0.04, a: 0.2 }); };
  L.potion = (t, d) => { for (let i = 0; i < 3; i++) tone(d, t + i * 0.09, 0.08, { f0: 300 + i * 60, f1: 620 + i * 80, v: 0.2 }); nz(d, t, 0.05, { f0: 2200, q: 4, v: 0.14, a: 0.001 }); tone(d, t + 0.3, 0.4, { f0: Synth.hz(84), v: 0.1, wet: 0.5 }); };   // 咕嚕咕嚕

  // —— 閃避 ——
  L.dodge = (t, d) => { whoosh(d, t, 0.14, 1800, 5200, 0.26, 2.4); tone(d, t + 0.02, 0.1, { f0: 900, f1: 1500, v: 0.05 }); };                // 我方閃過：輕、往上
  L.dodge_foe = (t, d) => { whoosh(d, t, 0.18, 2600, 700, 0.26, 1.8); };                                                                // 被敵人閃過：往下、撲空

  // —— 敵方、勝敗 ——
  L.hurt = (t, d) => { thump(d, t, 170, 52, 0.22, 0.5); nz(d, t, 0.1, { type: 'lowpass', f0: 900, v: 0.32, a: 0.001 }); tone(d, t, 0.12, { type: 'square', f0: 220, f1: 110, v: 0.07, lp: 900 }); };
  L.enemy_atk = (t, d) => { whoosh(d, t, 0.12, 500, 1600, 0.22, 1); };
  L.enemy_charge = (t, d) => { tone(d, t, 0.9, { type: 'sawtooth', f0: 55, f1: 165, v: 0.2, lp: 500, a: 0.75, wet: 0.2 }); nz(d, t, 0.9, { f0: 160, f1: 1500, q: 3, v: 0.22, a: 0.78 }); tone(d, t, 0.9, { f0: 110, f1: 330, v: 0.12, a: 0.75, fm: [0.5, 3, 1] }); };   // 漸強的低鳴
  L.enemy_heavy = (t, d) => { whoosh(d, t, 0.14, 300, 1400, 0.3, 0.8); thump(d, t + 0.1, 120, 28, 0.6, 0.7); nz(d, t + 0.1, 0.4, { type: 'lowpass', f0: 1600, f1: 120, v: 0.5, wet: 0.3, a: 0.001 }); clang(d, t + 0.1, 260, 0.4, 0.1, 0.3, [1, 2.4, 4.3]); };
  L.ko = (t, d) => { tone(d, t, 0.3, { type: 'triangle', f0: 420, f1: 70, v: 0.3 }); nz(d, t + 0.16, 0.2, { type: 'lowpass', f0: 700, f1: 150, v: 0.32, a: 0.01 }); thump(d, t + 0.2, 90, 40, 0.2, 0.36); };
  L.boss_in = (t, d) => { const i = I(); i.gong(t, 1, d); i.taiko(t, 1, d); i.taiko(t + 0.22, 0.8, d); i.taiko(t + 0.44, 1, d); tone(d, t, 1.2, { type: 'sawtooth', f0: 49, f1: 65, v: 0.14, lp: 300, a: 0.5 }); };
  L.boss_ko = (t, d) => { L.ko(t, d); nz(d, t + 0.2, 1.1, { type: 'lowpass', f0: 2000, f1: 80, v: 0.4, wet: 0.4, a: 0.02 }); thump(d, t + 0.2, 80, 24, 1, 0.6); const i = I(); i.gong(t + 0.5, 0.8, d); notes(d, t + 0.9, 'zheng', [67, 72, 76, 79, 84], 0.09, 1); i.cymbal(t + 1.35, 0.7, d); };
  L.win = (t, d) => { notes(d, t, 'zheng', [72, 76, 79, 84], 0.085, 1); const i = I(); i.bell(t + 0.34, 88, 1, 0.8, d); i.cymbal(t + 0.34, 0.6, d); i.taiko(t, 0.6, d); };
  L.lose = (t, d) => { notes(d, t, 'xiao', [72, 70, 67, 63], 0.22, 1); thump(d, t + 0.7, 80, 40, 0.6, 0.3); };
  L.levelup = (t, d) => { notes(d, t, 'zheng', [67, 69, 72, 74, 76, 79], 0.055, 1); I().bell(t + 0.36, 84, 1, 0.9, d); nz(d, t, 0.5, { f0: 800, f1: 5200, q: 2, v: 0.08, a: 0.35 }); };
  L.qi_out = (t, d) => { tone(d, t, 0.3, { type: 'triangle', f0: 330, f1: 150, v: 0.2, wet: 0.2 }); nz(d, t, 0.3, { type: 'highpass', f0: 2600, f1: 900, v: 0.1, a: 0.01 }); tone(d, t + 0.16, 0.16, { type: 'square', f0: 147, v: 0.06, lp: 600 }); };   // 氣洩掉了

  // —— 提示音、料理踢館 ——
  L.fanfare = (t, d) => { const i = I(); i.gong(t, 0.5, d); notes(d, t + 0.05, 'zheng', [60, 67, 72, 76, 79, 84, 88], 0.06, 1); i.bell(t + 0.5, 91, 1.2, 1, d); i.bell(t + 0.62, 96, 1.2, 0.7, d); i.cymbal(t + 0.5, 0.5, d); nz(d, t + 0.05, 0.7, { f0: 600, f1: 6000, q: 2, v: 0.1, a: 0.5 }); };
  L.drum = (t, d) => { I().wood(t, 0.5, d, true); thump(d, t, 150, 80, 0.08, 0.22); };
  L.drumroll = (t, d) => { for (let i = 0; i < 12; i++) { const k = i / 12; thump(d, t + i * 0.075 * (1 - k * 0.35), 130, 70, 0.09, 0.14 + k * 0.3); nz(d, t + i * 0.075 * (1 - k * 0.35), 0.04, { type: 'lowpass', f0: 600, v: 0.1 + k * 0.14, a: 0.001 }); } };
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
    try { const s = JSON.parse(localStorage.getItem('yunlai_bgm') || 'null') || {}; s.sfx = Sfx.on; if (typeof BGM !== 'undefined') { s.vol = BGM.vol; s.muted = BGM.muted; } localStorage.setItem('yunlai_bgm', JSON.stringify(s)); } catch (e) { }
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
    const vol = BGM.ui.w.querySelector('.bgm-vol');
    if (vol && vol.nextSibling) BGM.ui.w.insertBefore(b, vol.nextSibling); else BGM.ui.w.appendChild(b);
    Sfx.btn = b; Sfx.paint();
  },
});

// ---------- 掛接 ----------
(function () {
  // 設定：讀回音效開關；BGM 存檔時把 sfx 欄位一起寫回去
  try { const s = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('yunlai_bgm')) || 'null'); if (s && s.sfx === false) Sfx.on = false; } catch (e) { }
  if (typeof BGM !== 'undefined') {
    if (BGM.save) {
      BGM.save = function () { try { localStorage.setItem('yunlai_bgm', JSON.stringify({ vol: BGM.vol, muted: BGM.muted, sfx: Sfx.on })); } catch (e) { } };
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
