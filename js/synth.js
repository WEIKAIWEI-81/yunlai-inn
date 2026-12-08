// ============================================================
//  v24：程式合成的背景音樂與音效（全部原創，瀏覽器即時合成，不需要任何音樂檔）
//  ・十七首場景曲：v28 起改成手寫的樂譜（js/v28score.js），這裡是合成引擎、基本樂器與音效
//    基本樂器：古箏、琵琶、笛子、簫、鐘、方波主旋律、墊音、木魚、大鼓、鑼……（其餘在 v28score.js）
//  ・找不到 mp3（例如線上版）時自動改放程式音樂；玩家用「載入音樂」選了 mp3 就放 mp3
//  ・音效：點擊、開門營業、出招、會心、受傷、回復、升級、學會技能、遇敵、頭目、勝利、撤退、拾取、成就……
//  ・音量、靜音跟背景音樂共用同一組控制
//  （載入順序：… → bgm → synth → v28score → v25sfx → ui → main）
// ============================================================

const Synth = {
  ctx: null, out: null, music: null, sfxBus: null, verb: null, noise: null,
  cur: null, track: null, pos: {}, timer: null, songs: {}, last: {},

  ok() { return typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext) && !(typeof Explore !== 'undefined' && Explore.headless); },
  level() { return typeof BGM !== 'undefined' ? BGM.level() : 0.25; },
  init() {
    if (Synth.ctx || !Synth.ok()) return !!Synth.ctx;
    try {
      const C = new (window.AudioContext || window.webkitAudioContext)();
      Synth.ctx = C;
      const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(C.destination);
      Synth.out = C.createGain(); Synth.out.connect(comp);
      Synth.music = C.createGain(); Synth.music.connect(Synth.out);
      Synth.sfxBus = C.createGain(); Synth.sfxBus.connect(Synth.out);
      // 雜訊（鼓、氣聲、鑼）
      const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Synth.noise = nb;
      // 殘響：用衰減的雜訊當作空間
      const len = Math.floor(C.sampleRate * 2.4), ir = C.createBuffer(2, len, C.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const cv = C.createConvolver(); cv.buffer = ir;
      Synth.verb = C.createGain(); Synth.verb.gain.value = 0.28; Synth.verb.connect(cv); cv.connect(Synth.out);
      Synth.vol();
    } catch (e) { Synth.ctx = null; }
    return !!Synth.ctx;
  },
  vol() {
    if (!Synth.ctx || !Synth.music) return;
    const L = Synth.level(), t = Synth.ctx.currentTime;
    Synth.music.gain.setTargetAtTime(L * 0.8, t, 0.05);
    Synth.sfxBus.gain.setTargetAtTime(Math.min(1, L * 1.1 + (L > 0 ? 0.05 : 0)), t, 0.05);
  },
  resume() { if (Synth.ctx && Synth.ctx.state === 'suspended') Synth.ctx.resume().catch(() => {}); },
  suspend() { if (Synth.ctx && Synth.ctx.state === 'running') Synth.ctx.suspend().catch(() => {}); },

  // ---------- 樂器 ----------
  hz(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  env(g, t, a, peak, dec, sus, rel, end) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * sus), t + a + dec);
    g.gain.setValueAtTime(Math.max(0.0001, peak * sus), end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
  },
  osc(type, f, t, stop, dest, detune) {
    const o = Synth.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(stop + 0.05); return o;
  },
  bus(dest, wet) {
    const g = Synth.ctx.createGain(); g.connect(dest);
    if (wet) { const s = Synth.ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(Synth.verb); }
    return g;
  },
  noiseSrc(t, dur, dest, rate) {
    const s = Synth.ctx.createBufferSource(); s.buffer = Synth.noise; if (rate) s.playbackRate.value = rate;
    s.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s;
  },
  filt(type, f, q, dest) { const b = Synth.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; b.connect(dest); return b; },

  inst: {
    // 古箏：撥弦，亮音很快收掉
    zheng(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.35), lp = S.filt('lowpass', 3200, 1, g);
      lp.frequency.setValueAtTime(3600, t); lp.frequency.exponentialRampToValueAtTime(700, t + 0.6);
      const end = t + Math.min(dur, 1.6);
      S.env(g, t, 0.004, 0.32 * v, 0.9, 0.15, 0.25, end);
      const o1 = S.osc('sawtooth', f, t, end + 0.3, lp), o2 = S.osc('triangle', f * 2, t, end + 0.3, lp, 4);
      o1.frequency.setValueAtTime(f * 1.012, t); o1.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      void o2;
    },
    // 琵琶：比古箏更脆、更短
    pipa(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.25), lp = S.filt('lowpass', 4200, 2, g);
      lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.25);
      const end = t + Math.min(dur, 0.7);
      S.env(g, t, 0.002, 0.3 * v, 0.35, 0.1, 0.15, end);
      S.osc('square', f, t, end + 0.2, lp); S.osc('sawtooth', f * 2.001, t, end + 0.2, lp);
    },
    // 笛子：明亮的氣音，帶顫音
    dizi(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.4), end = t + dur * 0.95;
      S.env(g, t, 0.04, 0.2 * v, 0.1, 0.8, 0.12, end);
      const o = S.osc('sine', f, t, end + 0.15, g), o2 = S.osc('triangle', f, t, end + 0.15, g);
      const lfo = S.ctx.createOscillator(), lg = S.ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(0.3, dur));
      lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(end + 0.2);
      const ng = S.ctx.createGain(); ng.gain.setValueAtTime(0.025 * v, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      S.noiseSrc(t, 0.12, S.filt('bandpass', f * 2, 3, ng)); ng.connect(g);
    },
    // 簫：低沉、柔和
    xiao(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m - 12), g = S.bus(dest, 0.5), end = t + dur * 0.95;
      S.env(g, t, 0.12, 0.24 * v, 0.2, 0.75, 0.25, end);
      const o = S.osc('sine', f, t, end + 0.3, g);
      const lfo = S.ctx.createOscillator(), lg = S.ctx.createGain(); lfo.frequency.value = 4.5; lg.gain.value = f * 0.006;
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(end + 0.3);
      const ng = S.ctx.createGain(); ng.gain.value = 0.02 * v; S.noiseSrc(t, dur, S.filt('bandpass', f * 3, 2, ng)); ng.connect(g);
    },
    // 鐘、鈴：非整數倍的泛音，長長的尾音
    bell(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m + 12), g = S.bus(dest, 0.6), end = t + 0.05;
      S.env(g, t, 0.002, 0.16 * v, 1.8, 0.01, 0.3, end + 1.8);
      S.osc('sine', f, t, t + 2.2, g); S.osc('sine', f * 2.76, t, t + 1.0, g); S.osc('sine', f * 5.4, t, t + 0.4, g);
    },
    // 戰鬥主旋律：方波
    lead(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.15), lp = S.filt('lowpass', 2600, 3, g), end = t + dur * 0.9;
      S.env(g, t, 0.01, 0.13 * v, 0.1, 0.7, 0.06, end);
      S.osc('square', f, t, end + 0.1, lp); S.osc('sawtooth', f, t, end + 0.1, lp, 7);
    },
    pad(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.6), lp = S.filt('lowpass', 900, 0.5, g), end = t + dur;
      S.env(g, t, 0.5, 0.06 * v, 0.3, 0.8, 0.6, end);
      S.osc('sawtooth', f, t, end + 0.7, lp, -8); S.osc('sawtooth', f, t, end + 0.7, lp, 8);
    },
    bassPluck(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest), end = t + Math.min(dur, 0.8);
      S.env(g, t, 0.005, 0.3 * v, 0.4, 0.3, 0.1, end);
      S.osc('triangle', f, t, end + 0.15, g);
    },
    bassDrone(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest, 0.2), end = t + dur;
      S.env(g, t, 0.3, 0.16 * v, 0.2, 0.9, 0.4, end);
      S.osc('sine', f, t, end + 0.5, g); S.osc('triangle', f * 2, t, end + 0.5, g, 3);
    },
    bassSynth(t, m, dur, v, dest) {
      const S = Synth, f = S.hz(m), g = S.bus(dest), lp = S.filt('lowpass', 700, 4, g), end = t + dur * 0.85;
      lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(400, t + 0.15);
      S.env(g, t, 0.005, 0.22 * v, 0.15, 0.5, 0.05, end);
      S.osc('sawtooth', f, t, end + 0.1, lp);
    },
    // ---- 打擊樂 ----
    kick(t, v, dest) {
      const S = Synth, g = S.bus(dest); g.gain.setValueAtTime(0.7 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      const o = S.osc('sine', 130, t, t + 0.32, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    },
    snare(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.15); g.gain.setValueAtTime(0.32 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      S.noiseSrc(t, 0.18, S.filt('bandpass', 1900, 0.8, g));
      const g2 = S.bus(dest); g2.gain.setValueAtTime(0.18 * v, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); S.osc('triangle', 190, t, t + 0.1, g2);
    },
    hat(t, v, dest) {
      const S = Synth, g = S.bus(dest); g.gain.setValueAtTime(0.09 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      S.noiseSrc(t, 0.06, S.filt('highpass', 7500, 0.7, g));
    },
    wood(t, v, dest, hi) {
      const S = Synth, g = S.bus(dest, 0.2); g.gain.setValueAtTime(0.22 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      S.osc('sine', hi ? 1250 : 820, t, t + 0.09, g); S.osc('triangle', hi ? 2100 : 1500, t, t + 0.03, g);
    },
    taiko(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.3); g.gain.setValueAtTime(0.75 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      const o = S.osc('sine', 95, t, t + 0.62, g); o.frequency.exponentialRampToValueAtTime(52, t + 0.3);
      const g2 = S.bus(dest); g2.gain.setValueAtTime(0.18 * v, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); S.noiseSrc(t, 0.14, S.filt('lowpass', 600, 1, g2));
    },
    cymbal(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.4); g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      S.noiseSrc(t, 0.75, S.filt('highpass', 4500, 0.5, g));
    },
    gong(t, v, dest) {
      const S = Synth, g = S.bus(dest, 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);
      [98, 147.5, 196.8, 263, 351].forEach((f, i) => { const o = S.osc('sine', f, t, t + 3.6, g); o.frequency.exponentialRampToValueAtTime(f * 0.985, t + 3); void i; });
      const g2 = S.bus(dest); g2.gain.setValueAtTime(0.1 * v, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); S.noiseSrc(t, 1.3, S.filt('bandpass', 700, 1, g2));
    },
  },

  // ---------- 作曲：把 v28score.js 的樂譜展開成一格一格（十六分音符）的事件 ----------
  rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; },
  warn: [],
  compose(key) {
    if (Synth.songs[key]) return Synth.songs[key];
    const T = typeof SYN_TRACKS !== 'undefined' && SYN_TRACKS[key]; if (!T) return null;
    const SEMI = [0, 2, 4, 5, 7, 9, 11], u = T.u || 2, ev = [], VEL = { x: 0.8, X: 1, o: 0.45 };
    const cnt = (s, c) => s.split(c).length - 1;
    const pitch = (acc, d, marks) => T.do + SEMI[d - 1] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + 12 * (cnt(marks, "'") - cnt(marks, ','));
    // 和弦：第一個音放在 do 下面，其餘往上疊
    const chord = (s) => { const tones = []; s.replace(/([#b]?)([1-7])/g, (_, a, d) => { let m = pitch(a, +d, ''); if (!tones.length) { while (m >= T.do) m -= 12; } else while (m <= tones[tones.length - 1]) m += 12; tones.push(m); }); return tones; };
    const tone = (c, i) => c[i % c.length] + 12 * Math.floor(i / c.length);
    let bar0 = 0;
    (T.S || []).forEach((sec, si) => {
      const chs = sec.ch.trim().split(/\s+/).map(chord), n = chs.length, s0 = bar0 * 16;
      // 旋律聲部
      for (const [inst, v, oct, str, det] of sec.m || []) str.split('|').forEach((bs, b) => {
        if (b >= n || !bs.trim()) return;
        let off = 0;
        for (const tok of bs.trim().split(/\s+/)) {
          const mt = /^([#b]?)([0-7])([',]*)([-./]*)$/.exec(tok);
          if (!mt) { Synth.warn.push(key + ' 段' + si + ' 第' + (b + 1) + '小節 ' + inst + '：看不懂「' + tok + '」'); continue; }
          let len = 1; for (const c of mt[4]) len = c === '/' ? len * 0.5 : c === '-' ? len + 1 : len + 0.5;
          len *= u;
          if (mt[2] !== '0' && off < 16) ev.push({ step: s0 + b * 16 + Math.floor(off), inst, m: pitch(mt[1], +mt[2], mt[3]) + 12 * oct + (det || 0), len, v: v * (off % 8 === 0 ? 1 : off % 4 === 0 ? 0.93 : 0.85) });
          off += len;
        }
        if (off !== 16) Synth.warn.push(key + ' 段' + si + ' 第' + (b + 1) + '小節 ' + inst + '：長度 ' + off + '（應該是 16）');
      });
      // 伴奏型
      for (const [inst, v, oct, pats, flag] of sec.a || []) {
        const P = pats.split('|');
        for (let b = 0; b < n; b++) {
          const p = P[b % P.length], c = chs[b];
          for (let s = 0; s < 16; s++) {
            const ch = p[s]; if (!ch || ch === '-') continue;
            let len = 1; while (s + len < 16 && p[s + len] === '-') len++;
            const step = s0 + b * 16 + s;
            if (flag === 'c') c.forEach(m => ev.push({ step, inst, m: m + 12 * oct, len, v }));
            else if (flag === 'b') { let r = c[0]; while (r >= 48) r -= 12; while (r < 36) r += 12; ev.push({ step, inst, m: r + (tone(c, +ch) - c[0]) + 12 * oct, len, v: v * (s % 8 ? 0.8 : 1) }); }
            else ev.push({ step, inst, m: tone(c, +ch) + 12 * oct, len, v: v * (s % 4 ? 0.85 : 1) });
          }
        }
      }
      // 鼓組（最後一小節換上過門）
      for (let b = 0; b < n; b++) {
        const D = (sec.f && b === n - 1) ? Object.assign({}, sec.d, sec.f) : (sec.d || {});
        for (const k in D) { const P = D[k].split('|'), p = P[b % P.length]; for (let s = 0; s < 16; s++) if (VEL[p[s]]) ev.push({ step: s0 + b * 16 + s, inst: k, d: 1, v: VEL[p[s]] }); }
      }
      (sec.hit || []).forEach(k => ev.push({ step: s0, inst: k, d: 1, v: k === 'gong' ? 0.5 : 0.9 }));   // 鑼本身很響，收一點
      bar0 += n;
    });
    // 環境音：整首平均撒開，位置帶一點亂數（每次都一樣）
    const total = bar0 * 16, R = Synth.rng(total + (T.bpm || 0));
    for (const [k, c, v] of T.fx || []) for (let i = 0; i < c; i++) ev.push({ step: Math.floor((i + R() * 0.8) * total / c), inst: k, d: 1, v });
    const steps = Array.from({ length: total }, () => []);
    for (const e of ev) { if (!Synth.inst[e.inst]) { Synth.warn.push(key + '：沒有「' + e.inst + '」這個樂器'); continue; } steps[e.step % total].push(e); }
    return (Synth.songs[key] = { T, steps, bars: bar0 });
  },
  playEv(e, T, t, sp, dest) {
    const f = Synth.inst[e.inst]; if (!f) return;
    return e.d ? f(t, e.v, dest) : f(t, e.m, e.len * sp, e.v, dest);
  },

  // ---------- 播放：排程器 ----------
  play(key) {
    if (typeof SYN_TRACKS === 'undefined') return;
    if (!SYN_TRACKS[key]) key = 'inn';
    if (!Synth.init()) return;
    Synth.resume();
    if (Synth.cur === key && Synth.track) return;
    const C = Synth.ctx, t = C.currentTime;
    if (Synth.track) { const old = Synth.track; Synth.pos[Synth.cur] = old.step; old.g.gain.setTargetAtTime(0.0001, t, 0.25); setTimeout(() => { try { old.g.disconnect(); } catch (e) { } }, 1500); }
    const song = Synth.compose(key); if (!song || !song.steps.length) return;
    const g = C.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(song.T.gain || 1, t + 0.8); g.connect(Synth.music);
    if (song.T.wet) { const w = C.createGain(); w.gain.value = song.T.wet; g.connect(w); w.connect(Synth.verb); }   // 這首多加的殘響（坑道、墓室、深海）
    const restart = typeof BGM_RESTART !== 'undefined' && BGM_RESTART.includes(key);
    Synth.track = { key, song, g, step: restart ? 0 : (Synth.pos[key] || 0) % song.steps.length, next: t + 0.12 };
    Synth.cur = key;
    if (!Synth.timer) Synth.timer = setInterval(Synth.tick, 25);
  },
  stop() {
    if (!Synth.track || !Synth.ctx) { Synth.cur = null; return; }
    const old = Synth.track, t = Synth.ctx.currentTime;
    Synth.pos[Synth.cur] = old.step;
    old.g.gain.setTargetAtTime(0.0001, t, 0.3);
    setTimeout(() => { try { old.g.disconnect(); } catch (e) { } }, 1500);
    Synth.track = null; Synth.cur = null;
  },
  tick() {
    const tr = Synth.track; if (!tr || !Synth.ctx) return;
    const C = Synth.ctx, T = tr.song.T, sp = 60 / T.bpm / 4;
    if (tr.next < C.currentTime - 0.5) tr.next = C.currentTime + 0.05;   // 分頁在背景太久：跳過
    while (tr.next < C.currentTime + 0.15) {
      const swing = (T.swing && tr.step % 2) ? sp * T.swing : 0;
      for (const e of tr.song.steps[tr.step]) { try { Synth.playEv(e, T, tr.next + swing, sp, tr.g); } catch (err) { } }
      tr.step = (tr.step + 1) % tr.song.steps.length;
      tr.next += sp;
    }
  },

  // ---------- 音效 ----------
  SFX_GAP: { hit: 70, crit: 70, hurt: 90, tick: 40, skill: 120, pickup: 80, kill: 80 },
  sfx(name) {
    if (!Synth.ok() || Synth.level() <= 0) return;
    if (typeof BGM !== 'undefined' && (!BGM.unlocked || BGM.hidden)) return;
    if (!Synth.init()) return;
    Synth.resume();
    const now = performance.now(), gap = Synth.SFX_GAP[name] || 150;
    if (Synth.last[name] && now - Synth.last[name] < gap) return;
    Synth.last[name] = now;
    const S = Synth, I = S.inst, t = S.ctx.currentTime + 0.01, d = S.sfxBus;
    const seq = (inst, notes, step, v) => notes.forEach((m, i) => I[inst](t + i * step, m, step * 1.6, v || 1, d));
    switch (name) {
      case 'tick': I.wood(t, 0.35, d, true); break;
      case 'open': I.bell(t, 91 - 12, 1, 0.9, d); I.bell(t + 0.16, 88 - 12, 1, 0.8, d); break;
      case 'coin': seq('bell', [84, 91], 0.07, 0.6); break;
      case 'hit': { const g = S.bus(d); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); S.noiseSrc(t, 0.12, S.filt('bandpass', 1300, 1, g)); const g2 = S.bus(d); g2.gain.setValueAtTime(0.3, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); const o = S.osc('sine', 260, t, t + 0.13, g2); o.frequency.exponentialRampToValueAtTime(90, t + 0.12); break; }
      case 'crit': { const g = S.bus(d, 0.3); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); S.noiseSrc(t, 0.16, S.filt('bandpass', 1600, 0.8, g)); const g2 = S.bus(d, 0.4); g2.gain.setValueAtTime(0.12, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); S.osc('square', 1760, t, t + 0.36, S.filt('lowpass', 4000, 1, g2)); S.osc('square', 2637, t + 0.03, t + 0.3, S.filt('lowpass', 5000, 1, g2)); break; }
      case 'skill': { const g = S.bus(d, 0.4), bp = S.filt('bandpass', 400, 2, g); bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(3200, t + 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); S.noiseSrc(t, 0.34, bp); I.zheng(t + 0.06, 79, 0.4, 0.8, d); break; }
      case 'hurt': { const g = S.bus(d); g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); const o = S.osc('sine', 160, t, t + 0.24, g); o.frequency.exponentialRampToValueAtTime(55, t + 0.2); S.noiseSrc(t, 0.12, S.filt('lowpass', 900, 1, g)); break; }
      case 'heal': seq('bell', [72, 76, 79, 84], 0.07, 0.7); break;
      case 'levelup': seq('zheng', [67, 69, 72, 74, 76, 79], 0.06, 1); I.bell(t + 0.38, 84, 1, 0.9, d); break;
      case 'learn': seq('bell', [76, 79, 84], 0.1, 0.8); break;
      case 'floor': I.gong(t, 0.35, d); break;
      case 'encounter': I.dizi(t, 69, 0.12, 0.9, d); I.dizi(t + 0.13, 75, 0.25, 0.9, d); I.taiko(t, 0.6, d); break;
      case 'boss': I.gong(t, 1, d); I.taiko(t, 1, d); I.taiko(t + 0.25, 0.8, d); I.taiko(t + 0.5, 1, d); break;
      case 'charge': { const g = S.bus(d, 0.3), bp = S.filt('bandpass', 200, 4, g); bp.frequency.setValueAtTime(200, t); bp.frequency.exponentialRampToValueAtTime(1800, t + 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); S.noiseSrc(t, 0.72, bp); break; }
      case 'kill': I.wood(t, 0.6, d); I.bell(t + 0.04, 84, 0.2, 0.4, d); break;
      case 'win': seq('zheng', [72, 76, 79, 84], 0.09, 1); I.bell(t + 0.36, 88, 1, 0.8, d); I.cymbal(t + 0.36, 0.7, d); break;
      case 'lose': seq('xiao', [72, 70, 67, 63], 0.22, 1); break;
      case 'pickup': seq('bell', [88, 93], 0.06, 0.55); break;
      case 'bad': seq('pipa', [62, 61], 0.12, 0.7); break;
      case 'event': I.bell(t, 79, 1, 0.6, d); break;
      case 'chime': seq('bell', [79, 84], 0.09, 0.6); break;
      case 'achv': seq('zheng', [72, 76, 79, 84, 88], 0.07, 1); I.bell(t + 0.35, 91, 1, 1, d); I.cymbal(t + 0.35, 0.5, d); break;
      case 'duel': I.gong(t, 0.7, d); I.taiko(t + 0.05, 0.8, d); break;
    }
  },
};

// ---------- 音效掛鉤 ----------
(function () {
  if (typeof Explore !== 'undefined' && Explore.log && !Explore.log._syn) {
    const l0 = Explore.log;
    Explore.log = function (text, cls) {
      const out = l0.apply(this, arguments);
      if (!Explore.headless && typeof text === 'string') {
        let s = null;
        if (/升到了 Lv/.test(text)) s = 'levelup';
        else if (/習得新技能/.test(text)) s = 'learn';
        else if (cls === 'floor') s = 'floor';
        else if (/【頭目戰】|【踢館・比武】/.test(text)) s = 'boss';
        else if (/擋住了去/.test(text)) s = 'encounter';
        else if (/擊退了/.test(text) && cls === 'good') s = 'win';
        else if (/倒下了！/.test(text)) s = 'kill';
        else if (/蓄力/.test(text)) s = 'charge';
        else if (/體力耗盡/.test(text)) s = 'lose';
        else if (cls === 'hurt') s = 'hurt';
        else if (/回復/.test(text) && cls === 'good') s = 'heal';
        else if (cls === 'skill') s = /會心/.test(text) ? 'crit' : 'skill';
        else if (/造成 \d+ 點傷害/.test(text)) s = /會心/.test(text) ? 'crit' : 'hit';
        else if (cls === 'loot') s = 'pickup';
        else if (cls === 'event') s = 'event';
        else if (cls === 'bad') s = 'bad';
        if (s) Synth.sfx(s, 'log');   // v25：'log' = 靠記錄文字判斷的備援（v25sfx.js 收到 Explore.emit 後會停用戰鬥類的）
      }
      return out;
    };
    Explore.log._syn = true;
  }
  if (typeof Achv !== 'undefined' && Achv.give) {
    const g0 = Achv.give;
    Achv.give = function () { const ok = g0.apply(this, arguments); if (ok) Synth.sfx('achv'); return ok; };
  }
})();
// 瀏覽器規定：要在點擊當下建立／喚醒音訊
if (typeof window !== 'undefined') ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { if (Synth.init()) { Synth.resume(); Synth.vol(); } }, { capture: true, passive: true }));
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const t0 = UI.toast;
  UI.toast = function (msg, cls) { const out = t0.apply(this, arguments); if (cls === 'good') Synth.sfx('chime'); return out; };
  const a0 = UI.act;
  UI.act = function (a) {
    if (a === 'open') Synth.sfx('open');
    else if (a === 'buy' || a === 'sell' || a === 'sellCurio' || a === 'upgrade') Synth.sfx('coin');
    else Synth.sfx('tick');
    return a0.apply(this, arguments);
  };
});
