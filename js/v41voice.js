// ============================================================
//  v41：妖物的叫聲、出招聲、頭目特性與妖物技能的音效
//  ・每種妖物有自己的聲音：出場、出手、受傷、倒下，有些平時也會出聲
//    （老鼠吱吱叫、機關卡卡響、骨頭喀啦喀啦、鬼魂嗚咽、火焰劈啪、水泡咕嚕……）
//  ・出手的聲音照攻擊動作（v39mfx 的 16 種）來配：抓、咬、撞、螫、噴、術、斬、啄……
//  ・頭目特性發作、召喚小兵、中毒／虛弱／封氣、被定住、反震、蓄力被打散也各有聲音
//  ・全部用 WebAudio 即時合成；靜音、音效關閉、無頭模擬時不出聲，也不影響戰鬥結果
//  （載入順序：… → v39mfx → v25sfx → v41voice → v29ios）
// ============================================================

// ---------- 每隻妖物用哪一種聲音 ----------
const VOICE41 = {
  // 個別指定（外形相同但聲音不同的，例如機關鼠不是活老鼠）
  id: {
    rat: 'squeak', cograt: 'gear', puppet: 'gear', mechbird: 'gear', colossus: 'gear', gearspider: 'gear',
    owl: 'hoot', thunderroc: 'screech', swordcrow: 'caw', xiacrane: 'crane', luanbird: 'phoenix',
    beetle: 'bug', scorpion: 'scorp', starmoth: 'moth',
    lizard: 'hiss', cavelord: 'hiss', lavalizard: 'hiss',
    crystalgolem: 'rumble', lavagolem: 'rumble', tombguard: 'rumble', meteorgolem: 'rumble', jadegolem: 'rumble', echopuppet: 'rumble', guiao: 'rumble',
    chimepuppet: 'bell', bellsoul: 'bell',
    emberling: 'flame', foxfire: 'flame', wisp: 'ghostfire', ghostfire: 'ghostfire', xiawisp: 'shimmer',
    wilddog: 'bark', ghoul: 'bark', skywolf: 'howl', meteorhound: 'howl',
    wildfox: 'fox', redfox: 'fox', foxguard: 'fox', starfox: 'fox', xiafox: 'fox', blackfox: 'ninefox', frostfox: 'ninefox',
    zombie: 'groan', horde: 'groan', zgeneral: 'groan', zombieking: 'groan',
    skeleton: 'rattle', boneknight: 'rattle', swordslave: 'rattle', oldsoldier: 'rattle', wreckbone: 'rattle',
    wraith: 'wail', mist: 'wail', phantom: 'wail', swordghost: 'wail', jiaoghost: 'wail', regretwisp: 'wail', banneret: 'wail',
    vine: 'creak', bamboospirit: 'creak', peachspirit: 'creak',
    tanuki: 'tanuki', jaderabbit: 'rabbit', warhorse: 'neigh', xiacrab: 'crab',
    swordwisp: 'blade', swordsoul: 'blade', skyblade: 'blade', yandemon: 'demon',
    halberdsoul: 'shout', wargeneral: 'shout', skyguard: 'shout', shadowblade: 'shout',
    xiadragon: 'roar', emberwyrm: 'roar', deepwhale: 'whale', deepeel: 'eel',
    swirljelly: 'bloop', lanternfish: 'bloop', xiacarp: 'bloop',
    mirrorimp: 'glass', qianhui: 'glass', wuxiang: 'glass',
    cloudspirit: 'wind', wardrum: 'drum', maskshade: 'mask', ferrylord: 'ferry',
    tianshu: 'clock', clockturtle: 'clock',
    shazuo: 'sand', shaci: 'sand', shalai: 'sand', sisui: 'sand',
  },
  // 同一種聲音裡的變化
  sub: {
    ghoul: 'growl', horde: 'crowd', zombieking: 'big', zgeneral: 'big',
    cavelord: 'big', lavalizard: 'fire', foxfire: 'fox',
    crystalgolem: 'crystal', jadegolem: 'crystal', lavagolem: 'lava', meteorgolem: 'lava', echopuppet: 'echo', guiao: 'water',
    chimepuppet: 'small', mechbird: 'bird', gearspider: 'spider', colossus: 'big', cograt: 'small',
    mist: 'mist', jiaoghost: 'water', swordghost: 'blade', banneret: 'flag', regretwisp: 'soft',
    bamboospirit: 'bamboo', peachspirit: 'peach',
    swordslave: 'chain', wreckbone: 'water', boneknight: 'armor', oldsoldier: 'armor',
    skyblade: 'wheel', swordwisp: 'small', frostfox: 'ice', blackfox: 'fire',
    xiadragon: 'water', emberwyrm: 'fire', meteorhound: 'meteor', thunderroc: 'thunder', swordcrow: 'blade',
    xiacarp: 'carp', lanternfish: 'angler', swirljelly: 'jelly',
    qianhui: 'wail', wuxiang: 'void', tianshu: 'astro', sisui: 'keeper',
    halberdsoul: 'armor', wargeneral: 'undead', skyguard: 'armor', shadowblade: 'soft',
  },
  // 沒有個別指定時，看外形
  form: {
    rat: 'squeak', bat: 'bat', bug: 'bug', lizard: 'hiss', golem: 'rumble', scorpion: 'scorp', wisp: 'flame', dog: 'bark', plant: 'creak',
    bird: 'screech', zombie: 'groan', skeleton: 'rattle', ghost: 'wail', soldier: 'shout', king: 'groan', tanuki: 'tanuki', fox: 'fox',
    ninetail: 'ninefox', snowqueen: 'ninefox', swordwisp: 'blade', swordsman: 'blade', bladewheel: 'blade', rabbit: 'rabbit', horse: 'neigh',
    general: 'shout', headless: 'shout', crab: 'crab', crane: 'crane', dragon: 'roar', emberwyrm: 'roar', heartdemon: 'demon',
    jelly: 'bloop', angler: 'bloop', carp: 'bloop', eel: 'eel', turtle: 'rumble', shard: 'glass', mirror: 'glass', voidmirror: 'glass',
    cloud: 'wind', ferry: 'ferry', astrolabe: 'clock', clockturtle: 'clock', tiangou: 'howl', phoenix: 'phoenix', whale: 'whale',
    bell: 'bell', spider: 'gear', crow: 'caw', moth: 'moth', drum: 'drum', mask: 'mask',
    fin_past: 'sand', fin_now: 'sand', fin_next: 'sand', fin_keeper: 'sand',
  },
  tag: [['human', 'shout'], ['fire', 'flame'], ['stone', 'rumble'], ['undead', 'groan'], ['plant', 'creak'], ['spirit', 'wail'], ['beast', 'bark']],
  // 各種聲音的音量（離線算圖量過，把每一種調到差不多大）：出場、出手、受傷、倒下、平時、蓄力
  vol: {
    squeak: [1.4, 3.09, 1.88, 1.57, 0.98, 1.7],  gear: [2.46, 2.6, 1.21, 0.91, 2.62, 2.13],  clock: [1.64, 2.68, 1.49, 1.76, 1.27, 2.57],  bat: [2.83, 3.5, 2.58, 2.25, 3.5, 2.86],
    caw: [0.35, 0.54, 0.24, 0.28, 0, 0.28],  screech: [0.2, 0.19, 0.26, 0.25, 0.96, 0.21],  hoot: [0.65, 0.75, 1.07, 0.88, 0, 0.66],  crane: [0.19, 0.16, 0.19, 0.3, 2.8, 0.24],
    phoenix: [1.88, 2.24, 1.69, 1.57, 1.84, 1.88],  bark: [0.36, 0.29, 1.03, 0.68, 0.22, 0.37],  fox: [0.22, 0.26, 0.91, 0.28, 0, 0.2],  ninefox: [0.16, 0.16, 0.35, 0.16, 1.73, 0.15],
    howl: [0.25, 0.29, 0.25, 0.43, 0, 0.25],  roar: [0.29, 0.24, 0.37, 0.29, 1.36, 0.28],  whale: [0.37, 0.58, 0.31, 0.39, 0.4, 0.41],  bloop: [1.73, 2.46, 2.41, 2.65, 1.52, 1.88],
    eel: [0.47, 2.08, 0.32, 0.52, 1.67, 0.48],  crab: [3.5, 2.81, 2.58, 2.78, 2.45, 2.09],  bug: [3.5, 3.03, 3.27, 3.32, 3.44, 3.5],  scorp: [1.2, 3.5, 0.94, 1.2, 3.5, 1.2],
    moth: [2.42, 1.38, 2.88, 2.42, 1.81, 2.47],  hiss: [2, 1.12, 3.28, 0.65, 1.84, 2],  rumble: [0.61, 0.67, 2.54, 0.34, 2.33, 0.62],  wail: [0.62, 1.97, 2.59, 0.86, 0.57, 0.62],
    ghostfire: [1.65, 3.5, 1.26, 2.14, 3.5, 1.61],  flame: [2.07, 2.11, 1.83, 2.81, 2.28, 2.05],  shimmer: [2.03, 2.92, 2.65, 2.42, 2.45, 2.03],  groan: [0.35, 0.54, 0.51, 0.39, 0.25, 0.39],
    rattle: [1.76, 2.56, 2.59, 0.79, 2.25, 1.93],  creak: [3.5, 3.5, 1.82, 0.52, 3.04, 3.5],  wind: [2.37, 2.63, 2.06, 2.9, 2.92, 1.96],  drum: [0.28, 0.33, 1.21, 0.31, 0.35, 0.16],
    bell: [0.74, 1.34, 2.39, 0.86, 0.67, 1.02],  blade: [2.1, 2.19, 2.58, 1.41, 1.75, 1.43],  demon: [0.48, 0.66, 0.63, 0.46, 0, 0.52],  shout: [0.48, 0.58, 0.59, 0.48, 0, 0.49],
    neigh: [0.17, 0.83, 0.16, 0.25, 0.47, 0.17],  rabbit: [1.07, 2.03, 3.5, 2.81, 0.8, 1.1],  tanuki: [0.62, 1.21, 0.43, 0.42, 0.78, 0.63],  glass: [1.85, 2.14, 1.82, 1.8, 2.72, 3.15],
    mask: [0.74, 1.95, 1.59, 0.88, 1.23, 0.68],  ferry: [1.27, 1.97, 2.22, 1.14, 1.79, 1.23],  sand: [1.08, 2.42, 1.01, 1.13, 1.9, 1.02],
  },
  stVol: { claw: 1.7, bite: 1.34, slam: 0.4, sting: 3.11, spit: 3.18, spell: 1.81, slash: 2.54, sweep: 0.9, peck: 1.71, rush: 0.4, tail: 0.89, vine: 2.6, wave: 0.52, breath: 1.36, sword: 2.28, beam: 1.67 },
  mechVol: { absorb: 1.23, reshell: 0.73, tideHi: 0.42, tideLo: 2.05, clones: 1.87, gear: 2.07, focus: 1.6, charm: 2.05, fizzle: 0.92, stun: 3.11, reflect: 2.95 },
  aoeVol: { fire: 0.52, meteor: 0.31, miasma: 1.39, spirit: 2.17, water: 0.6, stone: 0.48, shock: 1.52, sound: 0.23, sand: 1.14 },
  pulseVol: { rewind: 2.43, stasis: 2.1, flip: 1.8, dune: 1.02, bell: 0.82, pressure: 0.32, voidmirror: 1.14, nirvana: 1.17, warcry: 0.2, meteor: 0.29, soulferry: 0.86, regret: 1.07, illusion: 2.17, gearcore: 2.43, swordwill: 1.7, magma: 1.29, abyss: 0.43, tide: 1.84, evade: 2.74, regen: 1.22, enrage: 0.25 },
  statusVol: { poison: 1.43, weak: 2.22, seal: 2.0 },
  // 同一隻妖物同一種聲音，最快多久響一次（毫秒）
  gap: { cry: 1400, atk: 220, hurt: 500, die: 300, state: 1800, charge: 900 },
  evIx: { cry: 0, atk: 1, hurt: 2, die: 3, state: 4, charge: 5 },
};

// ============================================================
//  合成
// ============================================================
const Voice41 = {
  last: {}, recent: [], atkQ: [], koQ: [], lead: null, hitWho: null, cried: {}, dead: {}, stateR: 0, uidN: 0,

  live() { return typeof Explore !== 'undefined' && !Explore.headless && typeof Sfx !== 'undefined' && Sfx.on && typeof Synth !== 'undefined'; },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1; },
  uid(x) { if (!x || typeof x !== 'object') return String(x); if (!x._v41) x._v41 = ++Voice41.uidN; return x.id + '#' + x._v41; },
  hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; },

  voiceOf(id) {
    const d = (typeof ENEMIES !== 'undefined' && ENEMIES[id]) || {};
    if (d.look || d.arena) return 'shout';
    if (VOICE41.id[id]) return VOICE41.id[id];
    const f = typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(id) : d.spr;
    if (VOICE41.form[f]) return VOICE41.form[f];
    if (VOICE41.form[d.spr]) return VOICE41.form[d.spr];
    const tg = d.tags || [];
    for (const [t, k] of VOICE41.tag) if (tg.includes(t)) return k;
    return 'bark';
  },
  // 音高、體型：頭目低沉又大聲，精英稍低，小兵稍高；同種妖物每隻音高略有不同
  opt(id, x, extra) {
    const d = (typeof ENEMIES !== 'undefined' && ENEMIES[id]) || {};
    const boss = !!(d.boss || (x && x.boss)), elite = !!(x && x.elite), add = !!(x && typeof x === 'object' && x.id && Explore.run && Explore.run.battle && x !== Explore.run.battle && !x.boss);
    let p = 0.9 + Voice41.hash(id) * 0.22, s = 1;
    if (boss) { p *= 0.8; s = 1.5; } else if (elite) { p *= 0.92; s = 1.15; } else if (add) { p *= 1.04; s = 0.9; }
    const nm = (d.name || (x && x.name) || '');
    const fem = /娘|妹|姑|翩翩|仙子|夫人|婆|嬸|姐|女|后/.test(nm), kid = /一粒|兒$/.test(nm);
    return Object.assign({ p, s, v: 1, sub: VOICE41.sub[id] || '', boss, elite, add, fem, kid, name: nm,
      fire: (d.tags || []).includes('fire'), undead: (d.tags || []).includes('undead') }, extra || {});
  },
  // 播放：跟 Sfx.play 同一條音效線（靜音、音量、總音量保護都一樣）
  play(key, delay, gap, fn, vol) {
    try {
      if (!Voice41.live() || !Sfx.ready()) return false;
      const now = Sfx.now();
      if (now < Sfx.quietUntil) return false;
      if (Voice41.last[key] && now - Voice41.last[key] < gap) return false;
      Voice41.recent = Voice41.recent.filter(x => now - x < 320);
      if (Voice41.recent.length >= 4) return false;        // 叫聲太密就跳過，不要一團吵
      Sfx.recent = Sfx.recent.filter(x => now - x < 140);
      const n = Sfx.recent.length;
      if (n >= 8) return false;
      Voice41.last[key] = now; Voice41.recent.push(now); Sfx.recent.push(now);
      const C = Synth.ctx, g = C.createGain();
      g.gain.value = (vol == null ? 1 : vol) / Math.sqrt(1 + n * 0.6);
      g.connect(Sfx.bus);
      const dl = Math.max(0, delay || 0);
      fn(C.currentTime + 0.012 + dl, g);
      setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 5000 + dl * 1000);
      return true;
    } catch (e) { return false; }
  },
  // 某隻妖物出聲：ev＝cry 出場／atk 出手喊聲／hurt 受傷／die 倒下／state 平時的聲響／charge 蓄力
  say(x, ev, delay, extra) {
    const id = typeof x === 'string' ? x : x && x.id;
    if (!id || !Voice41.live()) return false;
    const k = Voice41.voiceOf(id), V = Voice41.lib && Voice41.lib.VOX[k];
    if (!V) return false;
    const o = Voice41.opt(id, typeof x === 'object' ? x : null, extra);
    const f = Voice41.pick(V, ev);
    if (!f) return false;
    const row = VOICE41.vol[k], vol = (row && row[VOICE41.evIx[ev]] || 1) * (o.add ? 0.8 : 1) * (o.boss ? 1.15 : 1);
    return Voice41.play(k + ':' + ev + ':' + Voice41.uid(x), delay, VOICE41.gap[ev] || 300, (t, d) => f(t, d, o), vol);
  },
  pick(V, ev) {
    if (V[ev]) return V[ev];
    if (ev === 'state') return null;
    if (ev === 'charge') return (t, d, o) => (V.cry)(t, d, Object.assign({}, o, { s: o.s * 1.25, p: o.p * 0.9, charge: true }));
    if (ev === 'atk') return (t, d, o) => V.cry(t, d, Object.assign({}, o, { one: true, p: o.p * 1.05 }));
    if (ev === 'hurt') return (t, d, o) => V.cry(t, d, Object.assign({}, o, { one: true, p: o.p * 1.22, s: o.s * 0.8 }));
    if (ev === 'die') return (t, d, o) => V.cry(t, d, Object.assign({}, o, { one: true, p: o.p * 0.78, slow: true }));
    return V.cry;
  },
  // 出手：照攻擊動作配聲音，再加上妖物自己的喊聲
  attack(x, heavy, i) {
    if (!x || !Voice41.live()) return;
    const id = x.id, st = typeof Mfx39 !== 'undefined' && Mfx39.style ? Mfx39.style(x) : 'claw';
    const o = Voice41.opt(id, x);
    if (heavy) o.s *= 1.35;
    const dl = (i || 0) * 0.14 / Voice41.spd();
    const S = Voice41.lib && Voice41.lib.STYLE; if (!S) return;
    const f = S[st] || S.claw;
    Voice41.play('hit:' + Voice41.uid(x) + ':' + (i || 0), dl, 60, (t, d) => f(t, d, o), (VOICE41.stVol[st] || 1) * (o.add ? 0.8 : 1) * (heavy ? 1.15 : 1));
    if (heavy || Math.random() < (x.boss ? 0.5 : 0.4)) Voice41.say(x, 'atk', Math.max(0, dl - 0.04));
  },
};

// ---------- 小零件 ----------
(function () {
  if (typeof Sfx === 'undefined' || typeof Synth === 'undefined') return;
  const nz = (...a) => Sfx.nz(...a), clang = (...a) => Sfx.clang(...a);
  const rnd = (a, b) => a + Math.random() * (b - a);
  // 單一振盪器（可兩段滑音、可顫音）
  const tn = (d, t, dur, o) => {
    const os = Sfx.tone(d, t, dur, o);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    if (o.vib) { const C = Synth.ctx, l = C.createOscillator(), lg = C.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.f0 * o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05); }
    return os;
  };
  // 嗓音：鋸齒波（或方波）經過幾個共振峰，聽起來像喉嚨發出的聲音
  const VW = {
    a: [[800, 5, 4], [1200, 6, 2.6], [2600, 8, 1]],
    o: [[500, 5, 4], [850, 6, 2.4], [2500, 8, 0.6]],
    u: [[350, 5, 4], [700, 6, 1.6], [2400, 8, 0.4]],
    e: [[550, 5, 4], [1800, 7, 2], [2500, 8, 1]],
    i: [[320, 5, 3], [2300, 7, 2.6], [3000, 8, 1.4]],
  };
  const vox = (d, t, dur, o) => {
    const S = Synth, C = S.ctx, out = S.bus(d, o.wet || 0);
    const v = o.v || 0.3, a = Math.min(o.a || 0.015, dur * 0.5);
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + a);
    out.gain.setValueAtTime(v, t + Math.max(a + 0.001, dur * (o.hold || 0.35)));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const mix = C.createGain();
    (o.F || VW.a).forEach(([f, q, g]) => {
      const gg = S.gn(g, out), bp = S.filt('bandpass', f * (o.fs || 1), q, gg);
      if (o.fs1) bp.frequency.exponentialRampToValueAtTime(f * (o.fs || 1) * o.fs1, t + dur);
      mix.connect(bp);
    });
    const os = S.osc(o.type || 'sawtooth', o.f0, t, t + dur, mix);
    if (o.fp) os.frequency.linearRampToValueAtTime(o.fp, t + dur * (o.pt || 0.3));
    if (o.f1) os.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    if (o.vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.f0 * o.vib[1]; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05); }
    if (o.br) { const ng = S.gn(o.br, mix); S.noiseSrc(t, dur, ng, o.brr); }
    return os;
  };
  // 忽大忽小的聲音：翅膀拍動、嗡嗡、呼嚕、機關運轉
  const am = (d, t, dur, o) => {
    const S = Synth, C = S.ctx, out = S.bus(d, o.wet || 0);
    const v = o.v || 0.2, a = Math.min(o.a || 0.02, dur * 0.5);
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + a); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = C.createGain(); g2.gain.value = 0.5; g2.connect(out);
    const l = C.createOscillator(), lg = C.createGain(); l.frequency.setValueAtTime(o.rate || 20, t); if (o.rate1) l.frequency.exponentialRampToValueAtTime(o.rate1, t + dur);
    lg.gain.value = 0.5 * (o.depth == null ? 0.9 : o.depth); l.connect(lg); lg.connect(g2.gain); l.start(t); l.stop(t + dur + 0.05);
    const f = S.filt(o.ft || 'lowpass', o.f || 1200, o.q || 0.8, g2);
    if (o.fs1) f.frequency.exponentialRampToValueAtTime((o.f || 1200) * o.fs1, t + dur);
    if (o.noise) S.noiseSrc(t, dur, f, o.nr);
    else { const os = S.osc(o.type || 'sawtooth', o.f0 || 120, t, t + dur, f); if (o.f1) os.frequency.exponentialRampToValueAtTime(o.f1, t + dur); }
  };
  // 喀一聲（骨頭、甲殼、機關齒）
  const click = (d, t, f, v, q) => { nz(d, t, 0.014, { f0: f, q: q || 7, v, a: 0.0008 }); };
  const knock = (d, t, f, v) => { tn(d, t, 0.05, { type: 'triangle', f0: f, f1: f * 0.78, v, a: 0.001 }); nz(d, t, 0.012, { f0: f * 2.1, q: 4, v: v * 0.6, a: 0.0008 }); };
  const thud = (d, t, f, v, dur) => { tn(d, t, dur || 0.3, { f0: f, f1: f * 0.4, v, a: 0.002 }); nz(d, t, (dur || 0.3) * 0.6, { type: 'lowpass', f0: 600, v: v * 0.5, a: 0.002 }); };
  const bubble = (d, t, f, v) => { tn(d, t, 0.06, { f0: f, f1: f * 2.3, sw: 0.05, v, a: 0.004 }); };
  const crackle = (d, t, dur, n, v) => { for (let i = 0; i < n; i++) nz(d, t + Math.random() * dur, 0.008, { type: 'highpass', f0: rnd(2500, 5500), v: v * rnd(0.4, 1), a: 0.0006 }); };
  const flap = (d, t, n, gap, v, f) => { for (let i = 0; i < n; i++) nz(d, t + i * gap, gap * 0.8, { type: 'lowpass', f0: f || 800, f1: (f || 800) * 0.5, v, a: gap * 0.3, rate: 0.6 }); };
  const ring = (d, t, f, dur, v, wet) => clang(d, t, f, dur, v, wet == null ? 0.5 : wet, [1, 1.5, 2.76, 4.1]);
  const bellR = (d, t, f, dur, v, wet) => clang(d, t, f, dur, v, wet == null ? 0.6 : wet, [1, 2.0, 2.4, 3.0, 4.2, 5.4]);
  const ping = (d, t, f, v, dur, wet) => tn(d, t, dur || 0.3, { f0: f, v, a: 0.002, wet: wet == null ? 0.5 : wet });
  const ratchet = (d, t, o, n, gap, acc) => {
    let x = t;
    for (let i = 0; i < n; i++) {
      click(d, x, rnd(2400, 4200), 0.3 * o.v, 9);
      tn(d, x, 0.02, { type: 'square', f0: rnd(900, 1300) * o.p, v: 0.035, lp: 2600, a: 0.001 });
      x += gap * rnd(0.8, 1.25) * (acc ? Math.pow(acc, i) : 1);
    }
    return x;
  };
  const clunk = (d, t, o, k) => { tn(d, t, 0.1, { type: 'square', f0: 110 * o.p, f1: 58 * o.p, v: 0.13 * (k || 1), lp: 520, a: 0.001 }); nz(d, t, 0.05, { type: 'lowpass', f0: 1300, v: 0.2 * (k || 1), a: 0.001 }); };
  const grind = (d, t, dur, o, v) => { nz(d, t, dur, { type: 'lowpass', f0: 460 * o.p, f1: 170 * o.p, v: v || 0.4, a: dur * 0.15, rate: 0.35 }); for (let i = 0; i < 7; i++) click(d, t + Math.random() * dur * 0.8, rnd(700, 1700), 0.1, 3); tn(d, t, dur, { f0: 52 * o.p, v: 0.22, a: dur * 0.2 }); };
  const splash = (d, t, v, k) => { nz(d, t, 0.45 * (k || 1), { type: 'lowpass', f0: 3600, f1: 500, v, a: 0.01, rate: 0.9 }); for (let i = 0; i < 4; i++) bubble(d, t + 0.05 + Math.random() * 0.25, rnd(400, 900), 0.07); };
  const hum = (d, t, dur, f, v, wet) => tn(d, t, dur, { f0: f, v, a: dur * 0.3, wet: wet == null ? 0.6 : wet, vib: [4, 0.012] });
  const fireRoar = (d, t, dur, v) => { nz(d, t, dur, { type: 'lowpass', f0: 900, f1: 500, v, a: dur * 0.2, rate: 0.6 }); crackle(d, t, dur * 0.9, 8, v * 0.9); };
  const one = (o, n) => (o.one ? 1 : n);
  const L = (o) => (o.slow ? 1.6 : 1) * (o.s > 1.3 ? 1.25 : 1);

  // ============================================================
  //  各種妖物的聲音
  // ============================================================
  const VOX = {
    // 老鼠：吱吱
    squeak: {
      cry(t, d, o) { for (let i = 0; i < one(o, 3); i++) { const f = 2700 * o.p * rnd(0.95, 1.08); tn(d, t + i * 0.09, 0.07 * L(o), { f0: f, f1: f * 1.25, sw: 0.035, f2: f * 0.9, v: 0.17, a: 0.004, fm: [2, 0.12, 1] }); } },
      atk(t, d, o) { tn(d, t, 0.07, { f0: 3000 * o.p, f1: 3600 * o.p, v: 0.17, a: 0.004 }); for (let i = 0; i < 4; i++) click(d, t + 0.06 + i * 0.028, 4200, 0.16, 6); },
      hurt(t, d, o) { tn(d, t, 0.17, { f0: 3500 * o.p, f1: 2500 * o.p, v: 0.18, a: 0.003, vib: [30, 0.05] }); },
      die(t, d, o) { tn(d, t, 0.45, { f0: 3100 * o.p, f1: 1100 * o.p, v: 0.16, a: 0.004, vib: [22, 0.04] }); },
      state(t, d, o) { for (let i = 0; i < 5; i++) nz(d, t + i * 0.05, 0.03, { type: 'highpass', f0: 3500, v: 0.07, a: 0.002 }); tn(d, t + 0.3, 0.06, { f0: 2800 * o.p, f1: 3300 * o.p, v: 0.1 }); },
    },
    // 機關：卡卡卡、喀噠、彈簧
    gear: {
      cry(t, d, o) {
        const k = o.sub === 'small' ? 0.7 : o.sub === 'big' ? 1.4 : 1;
        clunk(d, t, o, k);
        if (o.sub === 'spider') { for (let i = 0; i < 16; i++) click(d, t + 0.04 + i * 0.022, rnd(3000, 5000), 0.13, 6); }
        else if (o.sub === 'bird') { flap(d, t + 0.02, 3, 0.11, 0.16, 700); ratchet(d, t + 0.36, o, 4, 0.04); }
        else ratchet(d, t + 0.06, o, one(o, 7), 0.045);
        clang(d, t + 0.34, 520 * o.p, 0.28, 0.06 * k, 0.2, [1, 2.3, 3.9]);
        if (o.sub === 'big') { nz(d, t + 0.4, 0.5, { type: 'highpass', f0: 3000, v: 0.1, a: 0.05 }); clunk(d, t + 0.45, o, 1.5); }
      },
      atk(t, d, o) { clunk(d, t, o); tn(d, t + 0.03, 0.14, { type: 'triangle', f0: 230 * o.p, f1: 700 * o.p, v: 0.12, fm: [2.1, 1.2, 0.2] }); ratchet(d, t + 0.1, o, 3, 0.035); },
      hurt(t, d, o) { clang(d, t, 820 * o.p, 0.22, 0.09, 0.2, [1, 2.4, 3.7]); crackle(d, t + 0.02, 0.15, 6, 0.18); clunk(d, t + 0.05, o, 0.7); },
      die(t, d, o) {
        const x = ratchet(d, t, o, 8, 0.04, 1.28);
        tn(d, t, 0.9, { type: 'sawtooth', f0: 320 * o.p, f1: 40 * o.p, v: 0.07, lp: 900 });
        clang(d, x, 440 * o.p, 0.4, 0.08, 0.25, [1, 2.3, 3.9]); clunk(d, x + 0.05, o, 1.3); crackle(d, x, 0.3, 8, 0.15);
      },
      state(t, d, o) { for (let i = 0; i < 4; i++) click(d, t + i * 0.13, 3000, 0.16, 8); am(d, t, 0.6, { type: 'sawtooth', f0: 150 * o.p, f: 700, rate: 18, v: 0.05 }); },
    },
    // 時計、星盤：滴答＋鐘鳴
    clock: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 4); i++) knock(d, t + i * 0.2, (i % 2 ? 1350 : 1900) * o.p, 0.16);
        bellR(d, t + (o.one ? 0.15 : 0.82), (o.sub === 'astro' ? 784 : 1046) * o.p, 1.3 * L(o), 0.07);
        if (o.sub === 'astro') ratchet(d, t + 0.05, o, 4, 0.05);
      },
      atk(t, d, o) { ratchet(d, t, o, 3, 0.03); bellR(d, t + 0.1, 880 * o.p, 0.5, 0.06, 0.4); },
      die(t, d, o) { for (let i = 0; i < 5; i++) knock(d, t + i * (0.16 + i * 0.05), (i % 2 ? 1300 : 1800) * o.p * (1 - i * 0.05), 0.15); bellR(d, t + 1.1, 523 * o.p, 1.8, 0.07); },
      state(t, d, o) { knock(d, t, 1900 * o.p, 0.12); knock(d, t + 0.22, 1350 * o.p, 0.12); },
    },
    // 蝙蝠：極高的吱聲＋拍翅
    bat: {
      cry(t, d, o) { for (let i = 0; i < one(o, 3); i++) tn(d, t + i * 0.055, 0.035, { f0: 5200 * o.p, f1: 4100 * o.p, v: 0.11, a: 0.002 }); am(d, t, 0.32, { noise: true, f: 700, rate: 21, v: 0.13 }); },
      hurt(t, d, o) { tn(d, t, 0.18, { f0: 4400 * o.p, f1: 3200 * o.p, v: 0.13, fm: [1.5, 0.3, 1] }); },
      die(t, d, o) { tn(d, t, 0.4, { f0: 4200 * o.p, f1: 1400 * o.p, v: 0.12 }); am(d, t, 0.5, { noise: true, f: 600, rate: 20, rate1: 6, v: 0.1 }); },
      state(t, d, o) { am(d, t, 0.4, { noise: true, f: 650, rate: 20, v: 0.08 }); },
    },
    // 烏鴉：嘎嘎
    caw: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 2); i++) vox(d, t + i * 0.28, 0.21 * L(o), { type: 'square', f0: 380 * o.p, fp: 430 * o.p, pt: 0.2, f1: 320 * o.p, F: [[1100, 4, 4], [1700, 6, 3], [2700, 8, 1]], br: 0.3, v: 0.42, a: 0.01 });
        if (o.sub === 'blade') ring(d, t + 0.05, 2300 * o.p, 0.4, 0.05);
      },
      atk(t, d, o) { vox(d, t, 0.15, { type: 'square', f0: 450 * o.p, f1: 380 * o.p, F: [[1100, 4, 4], [1700, 6, 3], [2700, 8, 1]], br: 0.3, v: 0.4 }); flap(d, t, 2, 0.08, 0.12, 900); },
      die(t, d, o) { vox(d, t, 0.55, { type: 'square', f0: 420 * o.p, f1: 200 * o.p, F: [[1000, 4, 4], [1600, 6, 3], [2600, 8, 1]], br: 0.3, v: 0.38 }); },
    },
    // 大鳥：尖嘯
    screech: {
      cry(t, d, o) {
        vox(d, t, 0.5 * L(o), { f0: 1300 * o.p, fp: 1750 * o.p, pt: 0.25, f1: 950 * o.p, vib: [28, 0.025], F: [[1800, 3, 4], [3000, 5, 2]], br: 0.2, v: 0.32, wet: 0.25 });
        if (o.sub === 'thunder' && !o.one) nz(d, t + 0.3, 1.4, { type: 'lowpass', f0: 180, v: 0.3, a: 0.3, rate: 0.4, wet: 0.3 });
        flap(d, t + 0.05, one(o, 2), 0.14, 0.14, 650);
      },
      state(t, d, o) { if (o.sub === 'thunder') { nz(d, t, 1.2, { type: 'lowpass', f0: 160, v: 0.25, a: 0.4, rate: 0.4, wet: 0.3 }); crackle(d, t + 0.1, 0.2, 4, 0.08); } else flap(d, t, 3, 0.14, 0.1, 650); },
    },
    // 貓頭鷹：咕—咕咕
    hoot: {
      cry(t, d, o) {
        const H = (x, f, du) => { tn(d, x, du, { f0: f, f1: f * 0.92, v: 0.22, a: 0.05, lp: 900, wet: 0.35 }); nz(d, x, du, { f0: f, q: 3, v: 0.03, a: 0.04 }); };
        H(t, 420 * o.p, 0.34 * L(o)); if (!o.one) { H(t + 0.5, 390 * o.p, 0.16); H(t + 0.7, 380 * o.p, 0.26); }
      },
      hurt(t, d, o) { vox(d, t, 0.22, { f0: 900 * o.p, f1: 700 * o.p, F: VW.i, br: 0.4, v: 0.3 }); },
    },
    // 仙鶴：長鳴
    crane: {
      cry(t, d, o) { vox(d, t, 0.55 * L(o), { f0: 640 * o.p, fp: 830 * o.p, pt: 0.25, f1: 700 * o.p, F: [[900, 3, 4], [2100, 5, 2]], br: 0.1, v: 0.34, wet: 0.35 }); if (!o.one) vox(d, t + 0.62, 0.32, { f0: 700 * o.p, fp: 860 * o.p, pt: 0.3, f1: 760 * o.p, F: [[900, 3, 4], [2100, 5, 2]], br: 0.1, v: 0.28, wet: 0.35 }); },
      state(t, d, o) { flap(d, t, 2, 0.2, 0.08, 600); },
    },
    // 鸞鳥：一串清亮的鳴叫
    phoenix: {
      cry(t, d, o) {
        const M = [84, 86, 88, 91, 93];
        M.slice(0, one(o, 5)).forEach((m, i) => tn(d, t + i * 0.065, 0.12, { type: 'triangle', f0: Synth.hz(m) * o.p, v: 0.08, a: 0.004, wet: 0.5 }));
        tn(d, t + (o.one ? 0.06 : 0.34), 0.9 * L(o), { type: 'triangle', f0: Synth.hz(96) * o.p, f1: Synth.hz(93) * o.p, v: 0.09, a: 0.03, wet: 0.6, vib: [7, 0.018] });
        crackle(d, t, 0.6, 5, 0.08);
      },
      atk(t, d, o) { nz(d, t, 0.3, { f0: 500, f1: 2200, q: 1, v: 0.25, a: 0.1 }); crackle(d, t + 0.1, 0.25, 7, 0.14); tn(d, t, 0.25, { type: 'triangle', f0: Synth.hz(91) * o.p, f1: Synth.hz(96) * o.p, v: 0.08, wet: 0.4 }); },
      die(t, d, o) { [96, 93, 91, 88, 84, 81].forEach((m, i) => tn(d, t + i * 0.11, 0.2, { type: 'triangle', f0: Synth.hz(m) * o.p, v: 0.08, wet: 0.6 })); fireRoar(d, t + 0.2, 0.8, 0.18); },
      state(t, d, o) { crackle(d, t, 0.5, 6, 0.08); ping(d, t + 0.2, Synth.hz(91) * o.p, 0.04, 0.5, 0.6); },
    },
    // 狗：汪汪／低吼
    bark: {
      cry(t, d, o) {
        let x = t;
        if (o.sub === 'growl') { vox(d, t, 0.62 * L(o), { f0: 85 * o.p, vib: [24, 0.12], F: VW.o, fs: 0.7, br: 0.5, v: 0.45, a: 0.08, hold: 0.6 }); x = t + 0.55; if (o.one) return; }
        for (let i = 0; i < one(o, 2); i++) vox(d, x + i * 0.2, 0.13 * L(o), { f0: 330 * o.p, fp: 450 * o.p, pt: 0.25, f1: 230 * o.p, F: VW.a, fs: 0.9, br: 0.6, v: 0.5, a: 0.006, hold: 0.2 });
      },
      atk(t, d, o) { vox(d, t, 0.25, { f0: 95 * o.p, vib: [26, 0.14], F: VW.o, fs: 0.75, br: 0.55, v: 0.42, a: 0.02, hold: 0.5 }); vox(d, t + 0.18, 0.12, { f0: 360 * o.p, fp: 470 * o.p, pt: 0.25, f1: 250 * o.p, F: VW.a, fs: 0.9, br: 0.6, v: 0.48, a: 0.006 }); },
      hurt(t, d, o) { vox(d, t, 0.17, { f0: 900 * o.p, f1: 620 * o.p, F: VW.i, br: 0.3, v: 0.4 }); },
      die(t, d, o) { vox(d, t, 0.65, { f0: 820 * o.p, f1: 330 * o.p, vib: [8, 0.03], F: VW.u, fs: 1.3, br: 0.2, v: 0.34, a: 0.03 }); },
      state(t, d, o) { vox(d, t, 0.5, { f0: 80 * o.p, vib: [22, 0.12], F: VW.o, fs: 0.7, br: 0.5, v: 0.3, a: 0.1, hold: 0.6 }); },
    },
    // 狐狸：短促的嗷叫
    fox: {
      cry(t, d, o) { for (let i = 0; i < one(o, 3); i++) vox(d, t + i * 0.16, 0.15 * L(o), { f0: 760 * o.p, fp: 1200 * o.p, pt: 0.3, f1: 650 * o.p, F: VW.a, fs: 1.3, br: 0.3, v: 0.4, a: 0.008 }); },
      atk(t, d, o) { vox(d, t, 0.2, { f0: 180 * o.p, vib: [26, 0.12], F: VW.e, fs: 1.1, br: 0.5, v: 0.35, a: 0.01 }); vox(d, t + 0.15, 0.13, { f0: 820 * o.p, fp: 1250 * o.p, pt: 0.3, f1: 700 * o.p, F: VW.a, fs: 1.3, br: 0.3, v: 0.4 }); },
      hurt(t, d, o) { vox(d, t, 0.18, { f0: 1300 * o.p, f1: 900 * o.p, F: VW.i, br: 0.3, v: 0.38 }); },
      die(t, d, o) { vox(d, t, 0.75, { f0: 1100 * o.p, fp: 1300 * o.p, pt: 0.15, f1: 420 * o.p, vib: [7, 0.03], F: VW.a, fs: 1.2, br: 0.25, v: 0.36, wet: 0.3 }); },
    },
    // 妖狐頭目：拉長、帶回音的狐嘯，冰的帶冰晶聲，火的帶火聲
    ninefox: {
      cry(t, d, o) {
        const du = (o.one ? 0.4 : 0.95) * L(o);
        vox(d, t, du, { f0: 880 * o.p, fp: 1380 * o.p, pt: 0.2, f1: 680 * o.p, vib: [6, 0.03], F: VW.a, fs: 1.3, br: 0.25, v: 0.4, wet: 0.5, a: 0.02 });
        vox(d, t + 0.04, du, { f0: 1320 * o.p, fp: 2000 * o.p, pt: 0.2, f1: 1000 * o.p, vib: [6.5, 0.03], F: VW.i, br: 0.1, v: 0.12, wet: 0.6, a: 0.04 });
        if (o.sub === 'ice') for (let i = 0; i < 5; i++) ping(d, t + 0.1 + i * 0.09, rnd(2800, 4600), 0.04, 0.6, 0.7);
        else crackle(d, t, du, 8, 0.12);
      },
      atk(t, d, o) { vox(d, t, 0.22, { f0: 200 * o.p, vib: [24, 0.12], F: VW.e, fs: 1.1, br: 0.5, v: 0.35 }); vox(d, t + 0.16, 0.2, { f0: 900 * o.p, fp: 1350 * o.p, pt: 0.3, f1: 760 * o.p, F: VW.a, fs: 1.3, br: 0.25, v: 0.38, wet: 0.35 }); },
      die(t, d, o) { vox(d, t, 1.4, { f0: 1200 * o.p, fp: 1400 * o.p, pt: 0.1, f1: 300 * o.p, vib: [6, 0.04], F: VW.a, fs: 1.2, br: 0.2, v: 0.36, wet: 0.6 }); if (o.sub === 'ice') for (let i = 0; i < 6; i++) ping(d, t + i * 0.15, 4200 - i * 400, 0.04, 0.6, 0.7); },
      state(t, d, o) { if (o.sub === 'ice') { for (let i = 0; i < 3; i++) ping(d, t + i * 0.12, rnd(3000, 4800), 0.035, 0.6, 0.7); } else crackle(d, t, 0.5, 7, 0.09); },
    },
    // 狼、天狗：長嚎
    howl: {
      cry(t, d, o) {
        const du = (o.one ? 0.5 : 1.35) * L(o);
        vox(d, t, du, { f0: 360 * o.p, fp: 560 * o.p, pt: 0.3, f1: 400 * o.p, vib: [5, 0.015], F: VW.a, fs1: 0.65, br: 0.15, v: 0.4, wet: 0.5, a: 0.1, hold: 0.6 });
        if (o.sub === 'meteor' && !o.one) nz(d, t + 0.6, 0.8, { f0: 4000, f1: 400, q: 2, v: 0.12, a: 0.3, wet: 0.4 });
      },
      atk(t, d, o) { vox(d, t, 0.3, { f0: 100 * o.p, vib: [24, 0.12], F: VW.o, fs: 0.8, br: 0.55, v: 0.42, a: 0.02, hold: 0.5 }); vox(d, t + 0.22, 0.14, { f0: 300 * o.p, fp: 400 * o.p, pt: 0.25, f1: 220 * o.p, F: VW.a, fs: 0.9, br: 0.6, v: 0.45 }); },
      die(t, d, o) { vox(d, t, 1.1, { f0: 480 * o.p, f1: 200 * o.p, vib: [5, 0.02], F: VW.a, fs1: 0.6, br: 0.15, v: 0.36, wet: 0.5, a: 0.05 }); },
    },
    // 龍、地龍：低沉咆哮
    roar: {
      cry(t, d, o) {
        const du = (o.one ? 0.5 : 1.1) * L(o);
        vox(d, t, du, { f0: 105 * o.p, fp: 135 * o.p, pt: 0.25, f1: 68 * o.p, vib: [16, 0.08], F: VW.o, fs: 0.8, br: 0.7, v: 0.55, a: 0.08, wet: 0.3, hold: 0.5 });
        tn(d, t, du, { f0: 52 * o.p, f1: 40 * o.p, v: 0.25, a: 0.1 });
        if (o.sub === 'fire') fireRoar(d, t + 0.1, du * 0.8, 0.16);
        if (o.sub === 'water' && !o.one) splash(d, t + du * 0.7, 0.22);
      },
      hurt(t, d, o) { vox(d, t, 0.32, { f0: 140 * o.p, f1: 100 * o.p, vib: [20, 0.1], F: VW.e, fs: 0.8, br: 0.6, v: 0.5, a: 0.01 }); },
      die(t, d, o) { vox(d, t, 1.8, { f0: 120 * o.p, fp: 140 * o.p, pt: 0.1, f1: 38 * o.p, vib: [14, 0.09], F: VW.o, fs: 0.8, fs1: 0.7, br: 0.7, v: 0.5, a: 0.05, wet: 0.4, hold: 0.4 }); thud(d, t + 1.4, 60, 0.6, 0.6); },
      state(t, d, o) { if (o.sub === 'fire') { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.17, rnd(80, 160), 0.18); nz(d, t + 0.3, 0.4, { type: 'highpass', f0: 3000, v: 0.05, a: 0.1 }); } else if (o.sub === 'water') splash(d, t, 0.12, 0.8); else vox(d, t, 0.6, { f0: 70 * o.p, vib: [14, 0.1], F: VW.u, fs: 0.7, br: 0.5, v: 0.3, a: 0.15 }); },
    },
    // 古鯨：深海長鳴
    whale: {
      cry(t, d, o) { const du = (o.one ? 0.8 : 2.0) * L(o); tn(d, t, du, { f0: 150 * o.p, f1: 230 * o.p, sw: du * 0.4, f2: 120 * o.p, v: 0.32, a: du * 0.2, wet: 0.7, lp: 700, vib: [3, 0.02] }); tn(d, t, du, { type: 'triangle', f0: 300 * o.p, f1: 460 * o.p, sw: du * 0.4, v: 0.05, a: du * 0.25, wet: 0.7 }); },
      atk(t, d, o) { thud(d, t, 70, 0.5, 0.5); nz(d, t, 0.6, { type: 'lowpass', f0: 1200, f1: 300, v: 0.3, a: 0.05, rate: 0.7 }); },
      die(t, d, o) { tn(d, t, 2.6, { f0: 180 * o.p, f1: 70 * o.p, v: 0.3, a: 0.3, wet: 0.8, lp: 600, vib: [2.5, 0.02] }); for (let i = 0; i < 6; i++) bubble(d, t + 0.4 + i * 0.25, rnd(200, 500), 0.06); },
      state(t, d, o) { hum(d, t, 1.4, 90 * o.p, 0.12, 0.7); for (let i = 0; i < 3; i++) bubble(d, t + 0.3 + i * 0.2, rnd(250, 600), 0.05); },
    },
    // 水族：咕嚕咕嚕的水泡
    bloop: {
      cry(t, d, o) {
        if (o.sub === 'carp') { splash(d, t, 0.22); thud(d, t + 0.25, 150, 0.2, 0.12); }
        for (let i = 0; i < one(o, 5); i++) bubble(d, t + (o.sub === 'carp' ? 0.2 : 0) + Math.random() * 0.35, rnd(350, 800) * o.p, 0.16);
        if (o.sub === 'angler') hum(d, t, 0.9, 220 * o.p, 0.06, 0.6);
        if (o.sub === 'jelly' && !o.one) tn(d, t, 0.5, { f0: 300 * o.p, f1: 600 * o.p, v: 0.1, vib: [9, 0.08], wet: 0.4 });
      },
      atk(t, d, o) { splash(d, t, 0.18, 0.6); bubble(d, t + 0.05, 500 * o.p, 0.14); },
      hurt(t, d, o) { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.04, rnd(700, 1200) * o.p, 0.14); },
      die(t, d, o) { for (let i = 0; i < 6; i++) tn(d, t + i * 0.1, 0.08, { f0: (700 - i * 80) * o.p, f1: (700 - i * 80) * 1.6 * o.p, v: 0.12 }); },
      state(t, d, o) { for (let i = 0; i < 3; i++) bubble(d, t + Math.random() * 0.5, rnd(300, 700) * o.p, 0.09); },
    },
    // 海鰻：嘶聲＋水裡的咕嚕
    eel: {
      cry(t, d, o) { nz(d, t, 0.4, { type: 'highpass', f0: 3500, v: 0.14, a: 0.05 }); vox(d, t + 0.1, 0.55 * L(o), { f0: 90 * o.p, vib: [28, 0.25], F: VW.o, fs: 0.8, br: 0.5, v: 0.38, a: 0.05 }); for (let i = 0; i < 3; i++) bubble(d, t + 0.2 + i * 0.1, rnd(300, 600), 0.1); },
      atk(t, d, o) { nz(d, t, 0.22, { type: 'highpass', f0: 3200, v: 0.16, a: 0.02 }); splash(d, t + 0.08, 0.16, 0.6); },
      state(t, d, o) { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.15, rnd(250, 500), 0.08); },
    },
    // 蟹：喀喀夾鉗＋泡沫
    crab: {
      cry(t, d, o) {
        const C2 = (x, v) => { click(d, x, 2600 * o.p, v, 5); tn(d, x, 0.025, { type: 'square', f0: 1500 * o.p, f1: 900 * o.p, v: 0.05, lp: 3000, a: 0.001 }); };
        C2(t, 0.38); C2(t + 0.07, 0.34); if (!o.one) { C2(t + 0.3, 0.38); C2(t + 0.37, 0.34); }
        for (let i = 0; i < 6; i++) tn(d, t + 0.1 + Math.random() * 0.4, 0.02, { f0: rnd(1500, 3000), f1: rnd(3000, 4500), v: 0.04 });
      },
      atk(t, d, o) { click(d, t, 2400 * o.p, 0.45, 4); click(d, t + 0.05, 2800 * o.p, 0.45, 4); },
      hurt(t, d, o) { for (let i = 0; i < 4; i++) click(d, t + i * 0.03, rnd(1800, 3000), 0.25, 4); bubble(d, t + 0.1, 900, 0.08); },
      die(t, d, o) { for (let i = 0; i < 3; i++) click(d, t + i * 0.2, 2300, 0.3, 5); for (let i = 0; i < 6; i++) bubble(d, t + 0.4 + i * 0.08, rnd(600, 1400), 0.05); },
      state(t, d, o) { click(d, t, 2600 * o.p, 0.22, 5); click(d, t + 0.07, 2600 * o.p, 0.2, 5); },
    },
    // 甲蟲：嘰嘰的快速喀聲＋嗡嗡
    bug: {
      cry(t, d, o) { for (let i = 0; i < one(o, 12); i++) click(d, t + i * 0.022, rnd(3500, 5500), 0.2, 6); am(d, t, 0.38 * L(o), { type: 'sawtooth', f0: 130 * o.p, f: 900, rate: 40, v: 0.12 }); },
      atk(t, d, o) { for (let i = 0; i < 6; i++) click(d, t + i * 0.02, rnd(3500, 5500), 0.2, 6); click(d, t + 0.15, 1800, 0.3, 4); },
      die(t, d, o) { am(d, t, 0.6, { type: 'sawtooth', f0: 160 * o.p, f1: 50 * o.p, f: 900, rate: 40, rate1: 10, v: 0.12 }); for (let i = 0; i < 5; i++) click(d, t + i * (0.06 + i * 0.03), 4000, 0.15, 6); },
      state(t, d, o) { for (let i = 0; i < 6; i++) click(d, t + i * 0.03, rnd(3500, 5500), 0.12, 6); },
    },
    // 蠍子：喀喀＋嘶＋尾巴的沙沙聲
    scorp: {
      cry(t, d, o) { for (let i = 0; i < one(o, 8); i++) click(d, t + i * 0.03, rnd(3000, 5000), 0.2, 6); nz(d, t + 0.1, 0.35, { type: 'highpass', f0: 4000, v: 0.12, a: 0.05 }); if (!o.one) for (let i = 0; i < 10; i++) click(d, t + 0.4 + i * 0.018, 2000, 0.1, 5); },
      atk(t, d, o) { for (let i = 0; i < 4; i++) click(d, t + i * 0.025, 4000, 0.2, 6); },
      state(t, d, o) { for (let i = 0; i < 8; i++) click(d, t + i * 0.018, 2000, 0.08, 5); },
    },
    // 星砂蛾：拍翅＋細碎的星光聲
    moth: {
      cry(t, d, o) { am(d, t, 0.5 * L(o), { noise: true, f: 900, rate: 26, v: 0.14 }); for (let i = 0; i < one(o, 4); i++) ping(d, t + 0.05 + i * 0.09, rnd(3000, 5000), 0.045, 0.4, 0.6); },
      atk(t, d, o) { nz(d, t, 0.3, { type: 'highpass', f0: 2500, v: 0.12, a: 0.05 }); ping(d, t + 0.1, 4200, 0.05, 0.4, 0.6); },
      die(t, d, o) { for (let i = 0; i < 6; i++) ping(d, t + i * 0.08, 5000 - i * 450, 0.045, 0.4, 0.6); am(d, t, 0.6, { noise: true, f: 900, rate: 24, rate1: 6, v: 0.1 }); },
      state(t, d, o) { am(d, t, 0.4, { noise: true, f: 900, rate: 26, v: 0.08 }); ping(d, t + 0.2, rnd(3500, 5000), 0.03, 0.4, 0.6); },
    },
    // 蜥蜴：嘶——
    hiss: {
      cry(t, d, o) {
        nz(d, t, 0.45 * L(o), { f0: 4500, q: 0.9, v: 0.26, a: 0.06, rate: 0.9 }); tn(d, t, 0.03, { type: 'square', f0: 300 * o.p, v: 0.05, lp: 1500 });
        if (o.sub === 'big' && !o.one) vox(d, t + 0.35, 0.5, { f0: 72 * o.p, vib: [18, 0.1], F: VW.o, fs: 0.7, br: 0.6, v: 0.45, a: 0.06 });
        if (o.sub === 'fire') crackle(d, t, 0.5, 7, 0.12);
      },
      atk(t, d, o) { nz(d, t, 0.2, { f0: 4500, q: 0.9, v: 0.24, a: 0.02 }); tn(d, t + 0.12, 0.06, { f0: 180 * o.p, f1: 80 * o.p, v: 0.3 }); click(d, t + 0.13, 1200, 0.2, 2); },
      hurt(t, d, o) { nz(d, t, 0.14, { f0: 4800, q: 1, v: 0.22, a: 0.005 }); tn(d, t, 0.08, { f0: 1700 * o.p, f1: 1300 * o.p, v: 0.1 }); },
      die(t, d, o) { nz(d, t, 0.9, { f0: 4500, f1: 1800, q: 0.9, v: 0.24, a: 0.02 }); thud(d, t + 0.55, 90, 0.35, 0.3); },
      state(t, d, o) { if (o.sub === 'fire') crackle(d, t, 0.5, 6, 0.08); else nz(d, t, 0.3, { f0: 4500, q: 1, v: 0.1, a: 0.08 }); },
    },
    // 石頭：磨擦、碎石、低沉的隆隆聲
    rumble: {
      cry(t, d, o) {
        const du = (o.one ? 0.35 : 0.7) * L(o);
        grind(d, t, du, o);
        if (o.sub === 'crystal') for (let i = 0; i < 3; i++) ping(d, t + 0.1 + i * 0.13, rnd(2600, 3800), 0.06, 0.7, 0.6);
        if (o.sub === 'lava') { for (let i = 0; i < 3; i++) bubble(d, t + 0.1 + i * 0.15, rnd(80, 180), 0.2); nz(d, t + 0.3, 0.4, { type: 'highpass', f0: 3000, v: 0.06, a: 0.1 }); }
        if (o.sub === 'echo' && !o.one) { grind(d, t + 0.32, du * 0.7, o, 0.2); grind(d, t + 0.64, du * 0.5, o, 0.1); }
        if (o.sub === 'water' && !o.one) splash(d, t + du * 0.6, 0.2);
      },
      atk(t, d, o) { thud(d, t, 80 * o.p, 0.45, 0.35); grind(d, t + 0.03, 0.25, o, 0.25); },
      hurt(t, d, o) { nz(d, t, 0.08, { type: 'highpass', f0: 2000, v: 0.3, a: 0.001 }); for (let i = 0; i < 6; i++) click(d, t + 0.02 + Math.random() * 0.18, rnd(700, 1600), 0.12, 3); if (o.sub === 'crystal') ping(d, t, 3200, 0.06, 0.4); },
      die(t, d, o) {
        for (let i = 0; i < 18; i++) click(d, t + Math.random() * 0.9, rnd(500, 1500), 0.14, 3);
        nz(d, t, 0.9, { type: 'lowpass', f0: 800, f1: 150, v: 0.4, a: 0.05, rate: 0.4 }); thud(d, t + 0.5, 55, 0.6, 0.7);
        if (o.sub === 'crystal') for (let i = 0; i < 5; i++) ping(d, t + i * 0.1, rnd(2500, 4500), 0.05, 0.6, 0.6);
      },
      state(t, d, o) {
        if (o.sub === 'lava') { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.17, rnd(80, 160), 0.16); }
        else if (o.sub === 'crystal') ping(d, t, rnd(2600, 3600), 0.04, 0.8, 0.7);
        else for (let i = 0; i < 5; i++) click(d, t + i * 0.07 + Math.random() * 0.04, rnd(600, 1400), 0.09, 3);
      },
    },
    // 鬼魂：嗚——
    wail: {
      cry(t, d, o) {
        const du = (o.one ? 0.5 : 1.1) * L(o), soft = o.sub === 'mist' || o.sub === 'soft';
        tn(d, t, du, { f0: 500 * o.p, f1: 720 * o.p, sw: du * 0.35, f2: 420 * o.p, v: soft ? 0.12 : 0.2, a: du * 0.18, wet: 0.7, vib: [5.5, 0.035] });
        tn(d, t + 0.05, du, { f0: 749 * o.p, f1: 1080 * o.p, sw: du * 0.35, f2: 630 * o.p, v: 0.06, a: du * 0.2, wet: 0.7, vib: [6, 0.035] });
        nz(d, t, du, { f0: 1100, q: 2, v: soft ? 0.12 : 0.05, a: du * 0.25, wet: 0.5 });
        if (o.sub === 'water') for (let i = 0; i < 3; i++) tn(d, t + 0.2 + i * 0.22, 0.05, { f0: 1200, f1: 2400, v: 0.06 });
        if (o.sub === 'blade') ring(d, t + 0.1, 2000 * o.p, 0.5, 0.04);
        if (o.sub === 'flag' && !o.one) flap(d, t, 4, 0.1, 0.1, 500);
        if (o.sub === 'wail' && !o.one) for (let i = 0; i < 4; i++) ping(d, t + 0.2 + i * 0.12, rnd(2500, 4500), 0.03, 0.5, 0.7);
      },
      atk(t, d, o) { nz(d, t, 0.32, { f0: 800, f1: 2400, q: 2, v: 0.2, a: 0.1, wet: 0.4 }); tn(d, t + 0.05, 0.3, { f0: 700 * o.p, f1: 500 * o.p, v: 0.12, wet: 0.6, vib: [6, 0.04] }); },
      hurt(t, d, o) { tn(d, t, 0.28, { f0: 900 * o.p, f1: 1300 * o.p, v: 0.16, wet: 0.5, vib: [9, 0.05] }); },
      die(t, d, o) { tn(d, t, 1.6, { f0: 640 * o.p, f1: 180 * o.p, v: 0.2, a: 0.05, wet: 0.8, vib: [5, 0.04] }); nz(d, t, 1.4, { f0: 1500, f1: 300, q: 2, v: 0.06, a: 0.1, wet: 0.6 }); },
      state(t, d, o) { tn(d, t, 1.2, { f0: 330 * o.p, f1: 300 * o.p, v: 0.08, a: 0.4, wet: 0.8, vib: [4, 0.03] }); },
    },
    // 鬼火：火苗的呼呼聲＋幽幽的嗡鳴
    ghostfire: {
      cry(t, d, o) { for (let i = 0; i < one(o, 3); i++) nz(d, t + i * 0.12, 0.16, { f0: 700, q: 1, v: 0.15, a: 0.04 }); hum(d, t, 0.8 * L(o), 330 * o.p, 0.08); tn(d, t + 0.1, 0.5, { f0: 440 * o.p, f1: 600 * o.p, v: 0.06, wet: 0.7, vib: [5, 0.03] }); },
      atk(t, d, o) { nz(d, t, 0.25, { f0: 500, f1: 1800, q: 1.2, v: 0.22, a: 0.06 }); },
      die(t, d, o) { nz(d, t, 0.5, { f0: 1500, f1: 200, q: 1, v: 0.16, a: 0.01 }); hum(d, t, 0.8, 330 * o.p, 0.06); },
      state(t, d, o) { nz(d, t, 0.18, { f0: 700, q: 1, v: 0.08, a: 0.05 }); nz(d, t + 0.2, 0.18, { f0: 650, q: 1, v: 0.07, a: 0.05 }); },
    },
    // 火焰：劈啪＋呼呼
    flame: {
      cry(t, d, o) { crackle(d, t, 0.5, one(o, 10), 0.22); nz(d, t, 0.55 * L(o), { type: 'lowpass', f0: 900, v: 0.2, a: 0.12, rate: 0.6 }); if (o.sub === 'fox' && !o.one) vox(d, t + 0.32, 0.14, { f0: 900 * o.p, fp: 1300 * o.p, pt: 0.3, f1: 760 * o.p, F: VW.a, fs: 1.3, br: 0.3, v: 0.25 }); },
      atk(t, d, o) { nz(d, t, 0.25, { f0: 400, f1: 2000, q: 0.9, v: 0.26, a: 0.05 }); crackle(d, t + 0.05, 0.2, 6, 0.2); },
      hurt(t, d, o) { crackle(d, t, 0.12, 6, 0.24); },
      die(t, d, o) { crackle(d, t, 0.6, 8, 0.16); nz(d, t, 0.6, { type: 'lowpass', f0: 1500, f1: 120, v: 0.2, a: 0.01 }); },
      state(t, d, o) { crackle(d, t, 0.6, 7, 0.1); },
    },
    // 霞光精魄：輕輕的鈴聲
    shimmer: {
      cry(t, d, o) { [88, 91, 93, 96].slice(0, one(o, 4)).forEach((m, i) => ping(d, t + i * 0.08, Synth.hz(m) * o.p, 0.05, 0.5, 0.6)); nz(d, t, 0.5, { type: 'highpass', f0: 6000, v: 0.04, a: 0.1, wet: 0.5 }); },
      die(t, d, o) { [96, 93, 91, 88, 84].forEach((m, i) => ping(d, t + i * 0.1, Synth.hz(m) * o.p, 0.045, 0.6, 0.7)); },
      state(t, d, o) { ping(d, t, Synth.hz(91) * o.p, 0.03, 0.6, 0.7); },
    },
    // 屍體：低沉的呻吟
    groan: {
      cry(t, d, o) {
        const G1 = (x, p, du, v) => vox(d, x, du, { f0: 82 * p, fp: 95 * p, pt: 0.3, f1: 66 * p, F: VW.o, fs: 0.9, fs1: 0.8, br: 0.35, vib: [7, 0.05], v, a: 0.12, wet: o.s > 1.3 ? 0.35 : 0.2, hold: 0.5 });
        const du = (o.one ? 0.45 : 0.9) * L(o);
        G1(t, o.p, du, 0.48);
        if (o.sub === 'crowd' && !o.one) { G1(t + 0.15, o.p * 0.85, du, 0.36); G1(t + 0.32, o.p * 1.15, du * 0.9, 0.3); }
      },
      atk(t, d, o) { vox(d, t, 0.26, { f0: 100 * o.p, f1: 80 * o.p, F: VW.a, fs: 0.8, br: 0.4, v: 0.45, a: 0.02 }); nz(d, t + 0.05, 0.15, { f0: 600, f1: 1500, q: 1, v: 0.12, a: 0.05 }); },
      hurt(t, d, o) { vox(d, t, 0.2, { f0: 112 * o.p, f1: 90 * o.p, F: VW.e, fs: 0.8, br: 0.35, v: 0.45, a: 0.01 }); },
      die(t, d, o) { vox(d, t, 1.2, { f0: 95 * o.p, f1: 48 * o.p, F: VW.o, fs: 0.85, fs1: 0.7, br: 0.45, vib: [9, 0.08], v: 0.45, a: 0.05, wet: 0.3 }); thud(d, t + 0.9, 80, 0.4, 0.35); },
      state(t, d, o) { vox(d, t, 0.7, { f0: 75 * o.p, f1: 68 * o.p, F: VW.u, fs: 0.9, br: 0.35, vib: [6, 0.05], v: 0.3, a: 0.2, wet: 0.3 }); },
    },
    // 骷髏：骨頭喀啦喀啦
    rattle: {
      cry(t, d, o) {
        let x = t;
        for (let i = 0; i < one(o, 12); i++) { knock(d, x, rnd(900, 1700), 0.12); x += rnd(0.022, 0.05); }
        knock(d, x + 0.06, 600 * o.p, 0.2); knock(d, x + 0.14, 620 * o.p, 0.2);
        if (o.sub === 'chain') for (let i = 0; i < 3; i++) clang(d, t + 0.05 + i * 0.09, rnd(2200, 3000), 0.15, 0.04, 0.2, [1, 2.7]);
        if (o.sub === 'armor') clang(d, t, 700 * o.p, 0.25, 0.05, 0.2, [1, 2.4, 3.7]);
        if (o.sub === 'water' && !o.one) for (let i = 0; i < 3; i++) tn(d, t + 0.25 + i * 0.2, 0.05, { f0: 1100, f1: 2200, v: 0.06 });
      },
      atk(t, d, o) { for (let i = 0; i < 5; i++) knock(d, t + i * 0.03, rnd(900, 1700), 0.12); nz(d, t + 0.05, 0.15, { f0: 700, f1: 2200, q: 1.4, v: 0.16, a: 0.05 }); },
      hurt(t, d, o) { for (let i = 0; i < 5; i++) knock(d, t + i * 0.025, rnd(1000, 1800), 0.13); },
      die(t, d, o) { let x = t; for (let i = 0; i < 22; i++) { knock(d, x, (1800 - i * 50) * rnd(0.85, 1.1), 0.12); x += 0.02 + i * 0.004; } thud(d, x, 100, 0.35, 0.25); },
      state(t, d, o) { for (let i = 0; i < 4; i++) knock(d, t + i * 0.05, rnd(1000, 1600), 0.08); },
    },
    // 樹精、藤：木頭吱嘎＋葉子沙沙
    creak: {
      cry(t, d, o) {
        const S = Synth, du = (o.one ? 0.35 : 0.7) * L(o), g = S.bus(d, 0.2);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + du);
        const bp = S.filt('bandpass', 500 * o.p, 11, g); bp.frequency.exponentialRampToValueAtTime(950 * o.p, t + du);
        const os = S.osc('sawtooth', 36 * o.p, t, t + du, bp); os.frequency.linearRampToValueAtTime(58 * o.p, t + du);
        am(d, t, du, { noise: true, ft: 'highpass', f: 3500, rate: 14, v: 0.08 });
        if (o.sub === 'bamboo') [700, 820, 960].forEach((f, i) => tn(d, t + 0.1 + i * 0.12, 0.12, { f0: f * o.p, f1: f * 0.9 * o.p, v: 0.16, a: 0.002 }));
        if (o.sub === 'peach' && !o.one) ping(d, t + 0.3, Synth.hz(86) * o.p, 0.04, 0.8, 0.6);
      },
      atk(t, d, o) { nz(d, t, 0.2, { f0: 400, f1: 2400, q: 1.3, v: 0.22, a: 0.06 }); am(d, t + 0.05, 0.3, { noise: true, ft: 'highpass', f: 3500, rate: 16, v: 0.1 }); },
      hurt(t, d, o) { nz(d, t, 0.06, { type: 'highpass', f0: 1500, v: 0.32, a: 0.001 }); am(d, t, 0.25, { noise: true, ft: 'highpass', f: 3500, rate: 15, v: 0.08 }); },
      die(t, d, o) { VOX.creak.cry(t, d, Object.assign({}, o, { slow: true, one: false, sub: '' })); nz(d, t + 0.8, 0.6, { type: 'lowpass', f0: 2200, f1: 200, v: 0.35, a: 0.01 }); thud(d, t + 0.85, 70, 0.4, 0.4); },
      state(t, d, o) { am(d, t, 0.6, { noise: true, ft: 'highpass', f: 3800, rate: 12, v: 0.07 }); },
    },
    // 雲靈：風聲
    wind: {
      cry(t, d, o) { const du = (o.one ? 0.6 : 1.3) * L(o); nz(d, t, du, { f0: 300, f1: 1300, sw: du * 0.5, q: 3, v: 0.3, a: du * 0.35, wet: 0.5 }); tn(d, t + 0.1, du * 0.8, { f0: 900 * o.p, f1: 1300 * o.p, v: 0.03, a: 0.2, wet: 0.5, vib: [5, 0.02] }); },
      atk(t, d, o) { nz(d, t, 0.35, { f0: 300, f1: 2000, q: 1.5, v: 0.32, a: 0.1 }); },
      die(t, d, o) { nz(d, t, 1.6, { f0: 1200, f1: 200, q: 3, v: 0.28, a: 0.1, wet: 0.6 }); },
      state(t, d, o) { nz(d, t, 1.0, { f0: 500, f1: 800, q: 3, v: 0.12, a: 0.4, wet: 0.5 }); },
    },
    // 鼓魂：咚咚咚
    drum: {
      cry(t, d, o) { const T = Synth.inst.taiko; [0, 0.2, 0.36].slice(0, one(o, 3)).forEach((x, i) => T(t + x, 0.8 + i * 0.1, d)); },
      atk(t, d, o) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.1, 0.8, d); },
      hurt(t, d, o) { thud(d, t, 130, 0.4, 0.2); for (let i = 0; i < 4; i++) click(d, t + i * 0.02, 900, 0.12, 3); },
      die(t, d, o) { const T = Synth.inst.taiko; for (let i = 0; i < 6; i++) T(t + i * (0.1 + i * 0.04), 0.9 - i * 0.13, d); nz(d, t + 1.2, 0.2, { f0: 1200, q: 2, v: 0.2, a: 0.001 }); },
      state(t, d, o) { Synth.inst.taiko(t, 0.5, d); },
    },
    // 鐘：噹——
    bell: {
      cry(t, d, o) {
        if (o.sub === 'small') { bellR(d, t, 880 * o.p, 1.0 * L(o), 0.1); if (!o.one) grind(d, t + 0.2, 0.4, o, 0.2); return; }
        bellR(d, t, 196 * o.p, (o.one ? 1.2 : 2.6) * L(o), 0.22); tn(d, t, 2.4, { f0: 98 * o.p, v: 0.12, a: 0.02, wet: 0.5 });
      },
      atk(t, d, o) { bellR(d, t, (o.sub === 'small' ? 990 : 262) * o.p, 0.8, 0.14, 0.5); thud(d, t, 120, 0.3, 0.2); },
      hurt(t, d, o) { clang(d, t, 330 * o.p, 0.4, 0.12, 0.4, [1, 2.13, 2.97, 4.6]); nz(d, t, 0.1, { type: 'highpass', f0: 2500, v: 0.18, a: 0.001 }); },
      die(t, d, o) { bellR(d, t, (o.sub === 'small' ? 660 : 147) * o.p, 3.0, 0.2, 0.7); nz(d, t + 0.4, 0.3, { type: 'highpass', f0: 2000, v: 0.2, a: 0.001 }); },
      state(t, d, o) { hum(d, t, 1.4, (o.sub === 'small' ? 440 : 196) * o.p, 0.07); },
    },
    // 劍：鏗——
    blade: {
      cry(t, d, o) {
        ring(d, t, 1700 * o.p, 0.9 * L(o), o.sub === 'small' ? 0.08 : 0.12);
        nz(d, t, 0.4, { f0: 3200, f1: 4500, q: 6, v: 0.07, a: 0.1 });
        if (o.sub === 'wheel' && !o.one) { ring(d, t + 0.18, 1900 * o.p, 0.7, 0.1); ring(d, t + 0.33, 1500 * o.p, 0.7, 0.1); am(d, t, 0.9, { noise: true, f: 2500, ft: 'bandpass', q: 2, rate: 14, v: 0.1 }); }
        if (o.s > 1.3) hum(d, t, 1.2, 220 * o.p, 0.08);
      },
      atk(t, d, o) { ring(d, t + 0.05, 2000 * o.p, 0.4, 0.07); },
      hurt(t, d, o) { clang(d, t, 1400 * o.p, 0.3, 0.1, 0.3, [1, 1.41, 2.3, 3.3]); },
      die(t, d, o) { ring(d, t, 1600 * o.p, 1.6, 0.1, 0.7); for (let i = 0; i < 3; i++) clang(d, t + 0.6 + i * 0.12, rnd(1800, 2600), 0.2, 0.05, 0.3, [1, 2.7]); },
      state(t, d, o) { ring(d, t, 1700 * o.p, 0.9, 0.035, 0.7); },
    },
    // 劍心魔：低沉的冷笑
    demon: {
      cry(t, d, o) {
        [118, 128, 150].slice(0, one(o, 3)).forEach((f, i) => vox(d, t + i * 0.19, 0.15, { f0: f * o.p, f1: f * 0.85 * o.p, F: VW.a, fs: 0.9, br: 0.35, v: 0.42, a: 0.008, wet: 0.35 }));
        ring(d, t + 0.1, 1500 * o.p, 0.9, 0.06, 0.6);
      },
      atk(t, d, o) { vox(d, t, 0.18, { f0: 140 * o.p, f1: 110 * o.p, F: VW.a, fs: 0.9, br: 0.35, v: 0.42, wet: 0.3 }); },
      die(t, d, o) { vox(d, t, 1.0, { f0: 200 * o.p, f1: 70 * o.p, F: VW.a, fs: 0.9, br: 0.4, v: 0.42, wet: 0.5, vib: [7, 0.05] }); ring(d, t + 0.3, 1300, 1.2, 0.08, 0.7); },
    },
    // 人（將軍、守衛、比武對手）：喝！
    shout: {
      cry(t, d, o) {
        const b = o.kid ? 330 : o.fem ? 290 : 160, p = o.p * (o.undead ? 0.85 : 1);
        vox(d, t, 0.26 * L(o), { f0: b * p, fp: b * 1.22 * p, pt: 0.25, f1: b * 0.86 * p, F: VW.a, fs: o.fem || o.kid ? 1.12 : 1, br: 0.22, v: 0.48, a: 0.01, hold: 0.45, wet: o.undead ? 0.4 : 0.12 });
        if (o.sub === 'armor') clang(d, t + 0.02, 700 * o.p, 0.25, 0.05, 0.2, [1, 2.4, 3.7]);
        if (o.sub === 'undead' && !o.one) Synth.inst.taiko(t + 0.3, 0.8, d);
      },
      atk(t, d, o) { const b = o.kid ? 340 : o.fem ? 300 : 170; vox(d, t, 0.17, { f0: b * o.p, fp: b * 1.15 * o.p, pt: 0.3, f1: b * 0.9 * o.p, F: VW.a, fs: o.fem || o.kid ? 1.12 : 1, br: 0.25, v: 0.45, a: 0.008, wet: o.undead ? 0.35 : 0.1 }); },
      hurt(t, d, o) { const b = o.kid ? 360 : o.fem ? 320 : 180; vox(d, t, 0.18, { f0: b * o.p, f1: b * 0.8 * o.p, F: VW.e, fs: o.fem || o.kid ? 1.12 : 1, br: 0.3, v: 0.42, a: 0.006 }); },
      die(t, d, o) { const b = o.kid ? 330 : o.fem ? 290 : 160; vox(d, t, 0.7, { f0: b * 1.1 * o.p, f1: b * 0.6 * o.p, F: VW.a, fs: o.fem || o.kid ? 1.12 : 1, fs1: 0.85, br: 0.25, v: 0.42, a: 0.01, wet: o.undead ? 0.45 : 0.15, vib: [6, 0.02] }); },
    },
    // 戰馬：嘶鳴＋踏蹄
    neigh: {
      cry(t, d, o) { vox(d, t, 0.95 * (o.one ? 0.5 : 1) * L(o), { f0: 820 * o.p, fp: 1050 * o.p, pt: 0.15, f1: 480 * o.p, vib: [11, 0.07], F: [[1000, 3, 4], [2100, 5, 2]], br: 0.25, v: 0.36, a: 0.02, wet: o.undead ? 0.4 : 0.15 }); if (!o.one) { nz(d, t + 1.0, 0.15, { type: 'lowpass', f0: 700, v: 0.25, a: 0.01 }); thud(d, t + 1.1, 110, 0.35, 0.12); thud(d, t + 1.28, 100, 0.35, 0.12); } },
      atk(t, d, o) { for (let i = 0; i < 4; i++) thud(d, t + i * 0.07, 110, 0.32, 0.1); nz(d, t + 0.2, 0.12, { type: 'lowpass', f0: 800, v: 0.22, a: 0.01 }); },
      state(t, d, o) { nz(d, t, 0.18, { type: 'lowpass', f0: 700, v: 0.18, a: 0.02 }); thud(d, t + 0.3, 100, 0.25, 0.12); },
    },
    // 玉兔：細細的吱聲＋後腳拍地；平時在搗藥
    rabbit: {
      cry(t, d, o) { tn(d, t, 0.07, { f0: 1900 * o.p, f1: 2400 * o.p, v: 0.13, a: 0.004 }); if (!o.one) { thud(d, t + 0.16, 130, 0.32, 0.09); thud(d, t + 0.3, 130, 0.32, 0.09); } },
      atk(t, d, o) { thud(d, t, 140, 0.35, 0.09); tn(d, t + 0.05, 0.06, { f0: 2200 * o.p, f1: 2600 * o.p, v: 0.12 }); },
      hurt(t, d, o) { tn(d, t, 0.16, { f0: 2600 * o.p, f1: 1900 * o.p, v: 0.14, vib: [26, 0.04] }); },
      die(t, d, o) { tn(d, t, 0.45, { f0: 2400 * o.p, f1: 900 * o.p, v: 0.13, vib: [18, 0.03] }); },
      state(t, d, o) { knock(d, t, 520, 0.2); knock(d, t + 0.36, 500, 0.2); },
    },
    // 狸：拍肚皮咚咚＋咕咕笑
    tanuki: {
      cry(t, d, o) { tn(d, t, 0.2, { f0: 120 * o.p, f1: 70 * o.p, v: 0.42, a: 0.002 }); if (!o.one) tn(d, t + 0.2, 0.2, { f0: 120 * o.p, f1: 70 * o.p, v: 0.42, a: 0.002 }); for (let i = 0; i < one(o, 3); i++) vox(d, t + 0.42 + i * 0.1, 0.07, { f0: 380 * o.p, f1: 340 * o.p, F: VW.o, fs: 1.1, br: 0.2, v: 0.32 }); },
      atk(t, d, o) { tn(d, t, 0.2, { f0: 130 * o.p, f1: 70 * o.p, v: 0.42 }); nz(d, t + 0.1, 0.25, { type: 'lowpass', f0: 1500, f1: 400, v: 0.18, a: 0.02 }); },
      die(t, d, o) { nz(d, t, 0.45, { type: 'lowpass', f0: 2000, f1: 300, v: 0.25, a: 0.02 }); vox(d, t + 0.1, 0.5, { f0: 700 * o.p, f1: 330 * o.p, F: VW.u, fs: 1.3, br: 0.2, v: 0.3 }); },
      state(t, d, o) { tn(d, t, 0.2, { f0: 120 * o.p, f1: 70 * o.p, v: 0.3 }); },
    },
    // 鏡妖：玻璃叮叮，大的帶低低的嗚咽
    glass: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 6); i++) ping(d, t + Math.random() * 0.35, rnd(2600, 6000), 0.05, 0.3, 0.5);
        nz(d, t, 0.2, { type: 'highpass', f0: 6000, v: 0.05, a: 0.02 });
        if ((o.sub === 'wail' || o.sub === 'void') && !o.one) tn(d, t + 0.1, 1.2 * L(o), { f0: 330 * o.p, f1: 440 * o.p, sw: 0.4, f2: 280 * o.p, v: 0.09, a: 0.2, wet: o.sub === 'void' ? 0.85 : 0.7, vib: [5, 0.03] });
      },
      atk(t, d, o) { nz(d, t, 0.15, { type: 'highpass', f0: 4000, v: 0.14, a: 0.02 }); for (let i = 0; i < 3; i++) ping(d, t + 0.05 + i * 0.04, rnd(3000, 6000), 0.05, 0.25, 0.4); },
      hurt(t, d, o) { nz(d, t, 0.05, { type: 'highpass', f0: 3000, v: 0.3, a: 0.001 }); for (let i = 0; i < 3; i++) ping(d, t + i * 0.03, rnd(3000, 6000), 0.05, 0.3, 0.4); },
      die(t, d, o) { if (Sfx.lib.mirror_break) Sfx.lib.mirror_break(t, d); for (let i = 0; i < 8; i++) ping(d, t + 0.1 + i * 0.07, rnd(2500, 6500), 0.04, 0.4, 0.5); },
      state(t, d, o) { ping(d, t, rnd(3000, 5000), 0.03, 0.5, 0.7); },
    },
    // 無面伶影：戲腔的假聲＋梆子
    mask: {
      cry(t, d, o) { knock(d, t, 2400, 0.24); knock(d, t + 0.09, 2400, 0.22); vox(d, t + 0.15, (o.one ? 0.4 : 0.9) * L(o), { f0: 620 * o.p, fp: 950 * o.p, pt: 0.3, f1: 760 * o.p, vib: [6, 0.03], F: VW.i, br: 0.08, v: 0.32, a: 0.03, wet: 0.4, hold: 0.6 }); },
      atk(t, d, o) { knock(d, t, 2400, 0.24); knock(d, t + 0.08, 2400, 0.2); nz(d, t + 0.05, 0.22, { f0: 600, f1: 2000, q: 1.2, v: 0.15, a: 0.06 }); },
      hurt(t, d, o) { vox(d, t, 0.2, { f0: 1000 * o.p, f1: 800 * o.p, F: VW.i, br: 0.1, v: 0.3 }); },
      die(t, d, o) { vox(d, t, 0.9, { f0: 900 * o.p, f1: 380 * o.p, vib: [6, 0.03], F: VW.i, br: 0.08, v: 0.3, wet: 0.5 }); knock(d, t + 0.95, 2200, 0.22); },
      state(t, d, o) { knock(d, t, 2400, 0.18); knock(d, t + 0.09, 2400, 0.16); },
    },
    // 擺渡人：搖槳吱嘎、水聲、遠處的嗚咽
    ferry: {
      cry(t, d, o) { VOX.creak.cry(t, d, Object.assign({}, o, { one: true, sub: '' })); nz(d, t + 0.2, 0.5, { type: 'lowpass', f0: 900, v: 0.15, a: 0.15 }); nz(d, t + 0.75, 0.5, { type: 'lowpass', f0: 800, v: 0.12, a: 0.15 }); if (!o.one) tn(d, t + 0.3, 1.1 * L(o), { f0: 260 * o.p, f1: 330 * o.p, sw: 0.4, f2: 220 * o.p, v: 0.1, a: 0.2, wet: 0.75, vib: [5, 0.03] }); },
      atk(t, d, o) { nz(d, t, 0.25, { f0: 250, f1: 1200, q: 1, v: 0.25, a: 0.08 }); splash(d, t + 0.18, 0.15, 0.6); },
      die(t, d, o) { tn(d, t, 1.6, { f0: 330 * o.p, f1: 120 * o.p, v: 0.15, a: 0.05, wet: 0.8, vib: [5, 0.03] }); splash(d, t + 1.0, 0.2); },
      state(t, d, o) { nz(d, t, 0.6, { type: 'lowpass', f0: 800, v: 0.1, a: 0.2 }); },
    },
    // 砂衛、司歲：流砂沙沙＋低鳴＋滴答
    sand: {
      cry(t, d, o) {
        const du = (o.one ? 0.4 : 0.9) * L(o);
        nz(d, t, du, { type: 'highpass', f0: 5000, v: 0.1, a: du * 0.15, rate: 0.7 });
        for (let i = 0; i < 12; i++) click(d, t + Math.random() * du, rnd(5000, 8000), 0.05, 4);
        hum(d, t, du, 110 * o.p, 0.12, 0.5); knock(d, t + du * 0.8, 2000 * o.p, 0.12);
        if (o.sub === 'keeper' && !o.one) bellR(d, t + 0.3, 523 * o.p, 1.6, 0.07);
      },
      atk(t, d, o) { nz(d, t, 0.3, { f0: 2500, f1: 7000, q: 1, v: 0.2, a: 0.05, rate: 0.8 }); for (let i = 0; i < 6; i++) click(d, t + 0.05 + Math.random() * 0.2, rnd(5000, 8000), 0.06, 4); },
      die(t, d, o) { nz(d, t, 1.6, { type: 'highpass', f0: 5000, f1: 1500, v: 0.14, a: 0.05, rate: 0.6 }); tn(d, t, 1.6, { f0: 110 * o.p, f1: 55 * o.p, v: 0.12, a: 0.1, wet: 0.6 }); },
      state(t, d, o) { nz(d, t, 0.7, { type: 'highpass', f0: 5500, v: 0.06, a: 0.2, rate: 0.7 }); knock(d, t + 0.5, 2000 * o.p, 0.08); },
    },
  };
  VOX.squeak.charge = (t, d, o) => { for (let i = 0; i < 5; i++) tn(d, t + i * 0.07, 0.06, { f0: (2600 + i * 200) * o.p, f1: (3100 + i * 200) * o.p, v: 0.15 }); };
  VOX.gear.charge = (t, d, o) => { ratchet(d, t, o, 14, 0.06, 0.92); tn(d, t, 0.9, { type: 'sawtooth', f0: 60 * o.p, f1: 220 * o.p, v: 0.06, lp: 900, a: 0.6 }); };
  VOX.clock.charge = (t, d, o) => { for (let i = 0; i < 8; i++) knock(d, t + i * (0.14 - i * 0.01), (i % 2 ? 1350 : 1900) * o.p, 0.14); };
  VOX.bell.charge = (t, d, o) => { hum(d, t, 1.0, 196 * o.p, 0.12); tn(d, t, 1.0, { f0: 392 * o.p, f1: 588 * o.p, v: 0.05, a: 0.8, wet: 0.5 }); };
  VOX.drum.charge = (t, d, o) => { const T = Synth.inst.taiko; for (let i = 0; i < 6; i++) T(t + i * (0.18 - i * 0.022), 0.5 + i * 0.1, d); };
  VOX.blade.charge = (t, d, o) => { tn(d, t, 1.0, { f0: 600 * o.p, f1: 2400 * o.p, v: 0.06, a: 0.8, wet: 0.5 }); ring(d, t + 0.85, 2400 * o.p, 0.6, 0.08); };
  VOX.sand.charge = (t, d, o) => { nz(d, t, 1.0, { f0: 1500, f1: 7000, q: 1, v: 0.14, a: 0.8, rate: 0.7 }); hum(d, t, 1.0, 110 * o.p, 0.12); };
  VOX.glass.charge = (t, d, o) => { for (let i = 0; i < 8; i++) ping(d, t + i * 0.1, 2400 + i * 400, 0.04, 0.4, 0.6); };
  VOX.whale.charge = (t, d, o) => { tn(d, t, 1.1, { f0: 80 * o.p, f1: 200 * o.p, v: 0.3, a: 0.8, wet: 0.6, lp: 600 }); };
  VOX.wind.charge = (t, d, o) => { nz(d, t, 1.0, { f0: 200, f1: 2200, q: 2.5, v: 0.3, a: 0.85, wet: 0.4 }); };

  // ============================================================
  //  出手的聲音（跟著 v39mfx 的攻擊動作）
  // ============================================================
  const W = (d, t, dur, f0, f1, v, q) => Sfx.whoosh(d, t, dur, f0, f1, v, q);
  const STYLE = {
    claw(t, d, o) { for (let i = 0; i < 3; i++) nz(d, t + i * 0.05, 0.07, { type: 'highpass', f0: 2500, f1: 6000, v: 0.2 * o.s, a: 0.003 }); W(d, t, 0.1, 700, 2500, 0.12); },
    bite(t, d, o) { W(d, t, 0.08, 500, 1500, 0.1); tn(d, t + 0.06, 0.07, { f0: 190, f1: 80, v: 0.32 * o.s, a: 0.001 }); nz(d, t + 0.06, 0.06, { f0: 1300, q: 2, v: 0.24 * o.s, a: 0.001 }); tn(d, t + 0.14, 0.05, { f0: 160, f1: 70, v: 0.2 * o.s }); },
    slam(t, d, o) { W(d, t, 0.12, 250, 900, 0.16); thud(d, t + 0.1, 92 / Math.sqrt(o.s), 0.5 * o.s, 0.4); nz(d, t + 0.1, 0.3, { type: 'lowpass', f0: 900, f1: 200, v: 0.26 * o.s, a: 0.002 }); },
    sting(t, d, o) { tn(d, t, 0.07, { f0: 2400, f1: 3800, v: 0.07, a: 0.003 }); nz(d, t + 0.07, 0.025, { f0: 5200, q: 4, v: 0.26 * o.s, a: 0.0008 }); nz(d, t + 0.08, 0.12, { type: 'highpass', f0: 4000, v: 0.06 }); },
    spit(t, d, o) { nz(d, t, 0.12, { type: 'lowpass', f0: 1800, f1: 600, v: 0.18, a: 0.01, rate: 0.7 }); bubble(d, t + 0.05, 500, 0.08); nz(d, t + 0.18, 0.1, { f0: 900, q: 1.5, v: 0.24 * o.s, a: 0.002, rate: 0.8 }); bubble(d, t + 0.2, 700, 0.07); },
    spell(t, d, o) { tn(d, t, 0.3, { f0: 600, f1: 1250, v: 0.1, a: 0.02, fm: [3.5, 2, 0.1], wet: 0.4 }); for (let i = 0; i < 3; i++) ping(d, t + 0.12 + i * 0.05, rnd(2200, 3600), 0.05, 0.25, 0.4); nz(d, t + 0.22, 0.12, { f0: 2000, q: 1, v: 0.16 * o.s, a: 0.002 }); },
    slash(t, d, o) { W(d, t, 0.13, 1000, 4500, 0.24 * o.s, 2); clang(d, t + 0.1, 1500, 0.16, 0.06, 0.2, [1, 2.7, 4.3]); },
    sweep(t, d, o) { W(d, t, 0.28, 300, 1800, 0.28 * o.s, 1); thud(d, t + 0.2, 140, 0.25 * o.s, 0.15); },
    peck(t, d, o) { for (let i = 0; i < 3; i++) knock(d, t + i * 0.06, 1800, 0.22 * o.s); },
    rush(t, d, o) { for (let i = 0; i < 4; i++) thud(d, t + i * 0.055, 120, 0.18, 0.06); W(d, t + 0.05, 0.16, 300, 1400, 0.2); thud(d, t + 0.22, 85, 0.45 * o.s, 0.3); },
    tail(t, d, o) { W(d, t, 0.1, 600, 3000, 0.18, 1.5); nz(d, t + 0.1, 0.025, { type: 'highpass', f0: 2600, v: 0.45 * o.s, a: 0.0006 }); thud(d, t + 0.11, 150, 0.22 * o.s, 0.12); },
    vine(t, d, o) { W(d, t, 0.15, 400, 2600, 0.2, 1.4); am(d, t + 0.05, 0.3, { noise: true, ft: 'highpass', f: 3500, rate: 16, v: 0.1 }); nz(d, t + 0.16, 0.03, { type: 'highpass', f0: 2000, v: 0.3 * o.s, a: 0.0008 }); },
    wave(t, d, o) { tn(d, t, 0.3, { f0: 70, f1: 120, v: 0.2, a: 0.15 }); splash(d, t + 0.12, 0.3 * o.s, 1); },
    breath(t, d, o) { const fire = o.fire; nz(d, t, 0.6, { f0: fire ? 700 : 1500, f1: fire ? 1500 : 3000, q: 0.8, v: 0.28 * o.s, a: 0.1, rate: fire ? 0.7 : 1 }); if (fire) crackle(d, t + 0.1, 0.5, 10, 0.18); else for (let i = 0; i < 4; i++) ping(d, t + 0.1 + i * 0.1, rnd(2800, 4500), 0.035, 0.4, 0.5); },
    sword(t, d, o) { W(d, t, 0.15, 900, 5200, 0.26 * o.s, 2.2); clang(d, t + 0.11, 2100, 0.3, 0.09, 0.35, [1, 1.5, 2.76, 4.1]); },
    beam(t, d, o) { tn(d, t, 0.35, { type: 'sawtooth', f0: 1400, f1: 300, v: 0.07, lp: 3000, fm: [0.5, 2, 0.3] }); hum(d, t, 0.4, 220, 0.08, 0.3); nz(d, t + 0.28, 0.1, { f0: 1800, q: 1, v: 0.2 * o.s, a: 0.002 }); },
  };

  // ============================================================
  //  頭目特性、妖物技能
  // ============================================================
  const AOE = {
    fire(t, d) { nz(d, t, 0.9, { type: 'lowpass', f0: 600, f1: 2200, v: 0.38, a: 0.15, rate: 0.6, wet: 0.3 }); crackle(d, t + 0.1, 0.8, 16, 0.22); thud(d, t + 0.15, 70, 0.4, 0.5); },
    meteor(t, d) { tn(d, t, 0.6, { f0: 2200, f1: 500, v: 0.07, a: 0.1 }); nz(d, t, 0.6, { f0: 3000, f1: 600, q: 2, v: 0.15, a: 0.4 }); thud(d, t + 0.6, 55, 0.7, 0.8); nz(d, t + 0.6, 0.6, { type: 'lowpass', f0: 2500, f1: 200, v: 0.4, a: 0.002, wet: 0.4 }); },
    miasma(t, d) { nz(d, t, 1.0, { type: 'highpass', f0: 2500, f1: 1200, v: 0.16, a: 0.3, rate: 0.8 }); for (let i = 0; i < 6; i++) bubble(d, t + 0.1 + i * 0.12, rnd(200, 500), 0.12); },
    spirit(t, d) { nz(d, t, 0.8, { f0: 600, f1: 2600, q: 2, v: 0.26, a: 0.3, wet: 0.6 }); for (let i = 0; i < 4; i++) ping(d, t + 0.3 + i * 0.08, rnd(2000, 4000), 0.04, 0.6, 0.7); },
    water(t, d) { tn(d, t, 0.6, { f0: 60, f1: 130, v: 0.25, a: 0.3 }); splash(d, t + 0.35, 0.4, 1.4); },
    stone(t, d) { for (let i = 0; i < 16; i++) click(d, t + 0.2 + Math.random() * 0.8, rnd(500, 1500), 0.16, 3); nz(d, t, 1.0, { type: 'lowpass', f0: 500, f1: 150, v: 0.4, a: 0.1, rate: 0.4 }); thud(d, t + 0.25, 60, 0.5, 0.5); },
    shock(t, d) { nz(d, t, 0.06, { type: 'highpass', f0: 2000, v: 0.4, a: 0.0006 }); crackle(d, t, 0.25, 10, 0.25); nz(d, t + 0.05, 1.0, { type: 'lowpass', f0: 400, f1: 90, v: 0.4, a: 0.01, rate: 0.5, wet: 0.4 }); },
    sound(t, d) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.12, 1, d); Synth.inst.gong(t + 0.2, 0.9, d); nz(d, t + 0.2, 0.6, { f0: 300, f1: 1200, q: 1.5, v: 0.22, a: 0.05 }); },
    sand(t, d) { nz(d, t, 1.1, { f0: 2000, f1: 6000, q: 0.8, v: 0.28, a: 0.25, rate: 0.7 }); for (let i = 0; i < 14; i++) click(d, t + Math.random(), rnd(4000, 8000), 0.07, 4); },
  };
  const PULSE = {
    rewind(t, d) { for (let i = 0; i < 6; i++) knock(d, t + i * 0.09, (i % 2 ? 1900 : 1350), 0.14); const S = Synth, g = S.bus(d, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.66); S.noiseSrc(t, 0.7, S.filt('bandpass', 1500, 1.5, g)); },
    stasis(t, d) { tn(d, t, 1.2, { f0: 2093, v: 0.05, a: 0.02, wet: 0.7 }); tn(d, t, 1.2, { f0: 3136, v: 0.03, a: 0.05, wet: 0.7 }); for (let i = 0; i < 4; i++) ping(d, t + i * 0.12, 4000 + i * 300, 0.035, 0.5, 0.7); },
    flip(t, d) { nz(d, t, 0.25, { f0: 600, f1: 3500, q: 1.5, v: 0.22, a: 0.1 }); nz(d, t + 0.25, 0.25, { f0: 3500, f1: 600, q: 1.5, v: 0.22, a: 0.05 }); bellR(d, t + 0.2, 523, 1.2, 0.06); },
    dune(t, d) { AOE.sand(t, d); },
    bell(t, d) { bellR(d, t, 196, 2.4, 0.2); tn(d, t, 2.0, { f0: 98, v: 0.1, a: 0.02, wet: 0.5 }); },
    pressure(t, d) { tn(d, t, 1.2, { f0: 50, f1: 38, v: 0.4, a: 0.3, wet: 0.4 }); nz(d, t, 1.2, { type: 'lowpass', f0: 300, v: 0.25, a: 0.4, rate: 0.4 }); for (let i = 0; i < 4; i++) bubble(d, t + 0.4 + i * 0.15, rnd(150, 300), 0.1); },
    voidmirror(t, d) { for (let i = 0; i < 6; i++) ping(d, t + i * 0.07, rnd(2500, 6000), 0.045, 0.5, 0.8); tn(d, t, 1.0, { f0: 220, f1: 330, v: 0.1, a: 0.3, wet: 0.85 }); },
    nirvana(t, d) { fireRoar(d, t, 1.0, 0.28); [79, 84, 88, 91, 96].forEach((m, i) => tn(d, t + 0.2 + i * 0.1, 0.4, { type: 'triangle', f0: Synth.hz(m), v: 0.07, wet: 0.6 })); },
    warcry(t, d) { vox(d, t, 0.5, { f0: 140, fp: 180, pt: 0.25, f1: 120, F: VW.a, br: 0.3, v: 0.5, a: 0.02, wet: 0.4, hold: 0.6 }); AOE.sound(t + 0.3, d); },
    meteor(t, d) { AOE.meteor(t, d); },
    soulferry(t, d) { tn(d, t, 1.2, { f0: 300, f1: 520, sw: 0.5, f2: 260, v: 0.14, a: 0.2, wet: 0.8, vib: [5, 0.03] }); nz(d, t, 1.0, { type: 'lowpass', f0: 900, v: 0.12, a: 0.3 }); },
    regret(t, d) { tn(d, t, 1.2, { f0: 440, f1: 330, v: 0.14, a: 0.1, wet: 0.8, vib: [5, 0.04] }); for (let i = 0; i < 4; i++) ping(d, t + 0.2 + i * 0.15, 3000 - i * 300, 0.035, 0.5, 0.7); },
    illusion(t, d) { for (let i = 0; i < 3; i++) nz(d, t + i * 0.15, 0.25, { f0: 1500 + i * 600, f1: 4000, q: 2, v: 0.15, a: 0.08, wet: 0.5 }); for (let i = 0; i < 4; i++) ping(d, t + 0.1 + i * 0.1, rnd(3000, 5000), 0.035, 0.5, 0.7); },
    gearcore(t, d) { ratchet(d, t, { p: 1, v: 1 }, 10, 0.05, 0.94); clang(d, t + 0.5, 520, 0.4, 0.08, 0.3, [1, 2.3, 3.9]); },
    swordwill(t, d) { tn(d, t, 0.9, { f0: 500, f1: 2000, v: 0.06, a: 0.6, wet: 0.5 }); ring(d, t + 0.7, 2000, 0.8, 0.1); },
    magma(t, d) { for (let i = 0; i < 5; i++) bubble(d, t + i * 0.12, rnd(70, 160), 0.22); nz(d, t + 0.3, 0.6, { type: 'highpass', f0: 2500, v: 0.08, a: 0.1 }); thud(d, t, 60, 0.3, 0.5); },
    abyss(t, d) { tn(d, t, 1.0, { f0: 70, f1: 50, v: 0.3, a: 0.2, wet: 0.5 }); splash(d, t + 0.4, 0.25); },
    tide(t, d) { splash(d, t, 0.3, 1.3); },
    evade(t, d) { W(d, t, 0.2, 1200, 4500, 0.2, 2); W(d, t + 0.15, 0.2, 1000, 4000, 0.15, 2); },
    regen(t, d) { for (let i = 0; i < 5; i++) bubble(d, t + i * 0.1, rnd(250, 500), 0.12); tn(d, t, 0.6, { f0: 180, f1: 260, v: 0.1, a: 0.2, wet: 0.3 }); },
    enrage(t, d) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.14, 0.9, d); tn(d, t, 0.6, { type: 'sawtooth', f0: 80, f1: 140, v: 0.12, lp: 600, a: 0.2 }); },
  };
  const MECH = {
    aoe(t, d, b, o) { (AOE[o.sub] || AOE.shock)(t, d); },
    absorb(t, d) { const S = Synth, g = S.bus(d, 0.4); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.56); const f = S.filt('bandpass', 3000, 1.5, g); f.frequency.exponentialRampToValueAtTime(400, t + 0.55); S.noiseSrc(t, 0.6, f); tn(d, t + 0.1, 0.5, { f0: 300, f1: 700, v: 0.1, a: 0.3, wet: 0.4 }); },
    reshell(t, d, b) { const st = b && (b.tags || []).includes('stone'); if (st) grind(d, t, 0.5, { p: 1 }, 0.3); else ratchet(d, t, { p: 1, v: 1 }, 6, 0.05); clang(d, t + 0.45, 600, 0.3, 0.1, 0.25, [1, 2.4, 3.7]); thud(d, t + 0.45, 100, 0.3, 0.15); },
    tideHi(t, d) { tn(d, t, 0.8, { f0: 60, f1: 140, v: 0.25, a: 0.5 }); splash(d, t + 0.45, 0.32, 1.3); },
    tideLo(t, d) { nz(d, t, 0.9, { type: 'lowpass', f0: 2000, f1: 400, v: 0.2, a: 0.05 }); nz(d, t + 0.3, 0.9, { type: 'highpass', f0: 4000, v: 0.06, a: 0.3, wet: 0.6 }); },
    clones(t, d) { for (let i = 0; i < 3; i++) W(d, t + i * 0.12, 0.2, 1500, 4500, 0.16, 2); for (let i = 0; i < 3; i++) ping(d, t + 0.1 + i * 0.12, 3500 + i * 500, 0.04, 0.5, 0.7); },
    gear(t, d) { ratchet(d, t, { p: 1, v: 1 }, 12, 0.06, 0.9); tn(d, t + 0.4, 0.15, { type: 'triangle', f0: 300, f1: 900, v: 0.1, fm: [2.1, 1.2, 0.2] }); },
    focus(t, d) { tn(d, t, 0.8, { f0: 440, f1: 1760, v: 0.07, a: 0.6, wet: 0.5 }); ring(d, t + 0.7, 1760, 0.6, 0.08); },
    charm(t, d) { tn(d, t, 0.7, { type: 'triangle', f0: 660, f1: 1320, v: 0.08, a: 0.1, wet: 0.6, vib: [6, 0.03] }); for (let i = 0; i < 3; i++) ping(d, t + 0.2 + i * 0.1, Synth.hz(88 + i * 3), 0.04, 0.5, 0.6); },
    pulse(t, d, b) { const f = b && PULSE[b.mech]; if (f) f(t, d); else { tn(d, t, 0.7, { f0: 82, v: 0.25, a: 0.05, wet: 0.4 }); am(d, t, 0.7, { type: 'sine', f0: 164, f: 2000, rate: 9, v: 0.1 }); } },
    fizzle(t, d) { nz(d, t, 0.45, { f0: 2000, f1: 200, q: 1.5, v: 0.22, a: 0.01 }); thud(d, t + 0.2, 120, 0.25, 0.2); },
    stun(t, d) { for (let i = 0; i < 4; i++) tn(d, t + i * 0.13, 0.08, { f0: 2600 + (i % 2) * 500, f1: 3200 + (i % 2) * 500, v: 0.06, wet: 0.4 }); },
    reflect(t, d) { clang(d, t, 2400, 0.25, 0.08, 0.3, [1, 2.76]); W(d, t + 0.05, 0.2, 4000, 1200, 0.14, 2); },
    status(t, d, b, o) {
      if (o.sub === 'poison') { for (let i = 0; i < 4; i++) bubble(d, t + i * 0.07, rnd(250, 500), 0.12); nz(d, t + 0.1, 0.3, { type: 'highpass', f0: 3000, v: 0.07, a: 0.05 }); }
      else if (o.sub === 'weak') tn(d, t, 0.5, { f0: 600, f1: 200, v: 0.1, vib: [7, 0.06], wet: 0.3 });
      else if (o.sub === 'seal') { click(d, t, 1800, 0.3, 4); clang(d, t + 0.03, 900, 0.3, 0.06, 0.2, [1, 2.4]); tn(d, t + 0.1, 0.3, { f0: 800, f1: 400, v: 0.05 }); }
    },
  };

  // 各種聲音（試聽與測試也從這裡拿）
  Voice41.lib = { VOX, STYLE, MECH, AOE, PULSE };
})();

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined' || typeof Sfx === 'undefined') return;
  const V = Voice41, run = () => Explore.run;
  const lead = () => { const r = run(); return (r && r.battle) || Explore.lastFoes || V.lead; };

  // 出場、蓄力、受傷、逃走、倒下（Explore.mon 是妖物說話泡泡的入口，剛好是這些時刻）
  const mn0 = Explore.mon;
  if (mn0) Explore.mon = function (id, ev) {
    const out = mn0.apply(this, arguments);
    try {
      if (!V.live()) return out;
      const r = run(), b = r && r.battle, now = Sfx.now();
      if (ev === 'enc') {
        V.cried[id] = now; V.say(id, 'cry', 0.05);
        const ads = (r && r.encounter && r.encounter.spec && r.encounter.spec.adds) || [];
        ads.slice(0, 2).forEach((m, i) => { if (m && m.id && V.voiceOf(m.id) !== V.voiceOf(id)) V.say(m.id, 'cry', 0.4 + i * 0.3, { add: true, p: 1.04 }); });
      } else if (ev === 'start') {
        V.atkQ = []; V.koQ = []; V.lead = b; V.stateR = 0;
        const boss = b && b.boss;
        if (!V.cried[id] || now - V.cried[id] > 4000 || boss) { V.cried[id] = now; V.say(b || id, 'cry', boss ? 0.6 : 0.05); }
        if (b && boss) (b.adds || []).slice(0, 2).forEach((a, i) => V.say(a, 'cry', 1.3 + i * 0.3));
      } else if (ev === 'charge') V.say(b || id, 'charge', 0.05);
      else if (ev === 'hurt' || ev === 'low') V.say(b || id, 'hurt', 0.05);
      else if (ev === 'flee') V.say(id, 'hurt', 0.05);
      else if (ev === 'die') { if (!V.dead[id] || now - V.dead[id] > 1500) { V.dead[id] = now; V.say(id, 'die', 0.05); } }
    } catch (e) { }
    return out;
  };
  // 誰在出手（emit('enemyAtk') 就在裡面）
  const eh0 = Explore.enemyHit;
  if (eh0) Explore.enemyHit = function (heavy, mul, i) {
    try { const r = run(); if (V.live() && r && r.battle) { V.atkQ.push({ x: r.battle, heavy: !!heavy, i: i || 0 }); if (V.atkQ.length > 4) V.atkQ.shift(); } } catch (e) { }
    return eh0.apply(this, arguments);
  };
  const aa0 = Explore.addAttack;
  if (aa0) Explore.addAttack = function (a) {
    try { if (V.live() && a && !a.stun) { V.atkQ.push({ x: a, heavy: false, i: 0 }); if (V.atkQ.length > 4) V.atkQ.shift(); } } catch (e) { }
    return aa0.apply(this, arguments);
  };
  // 被打中的是誰（會心一擊時叫一聲）
  const he0 = Explore.hitEnemy;
  if (he0) Explore.hitEnemy = function () { try { const r = run(); if (r && r.battle) V.hitWho = r.battle; } catch (e) { } return he0.apply(this, arguments); };
  const ha0 = Explore.hitAdd;
  if (ha0) Explore.hitAdd = function (a) { V.hitWho = a; return ha0.apply(this, arguments); };
  // 小兵倒下（emit('ko', { add }) 就在裡面）
  const ad0 = Explore.addDown;
  if (ad0) Explore.addDown = function (a) {
    try { if (V.live() && a) { V.koQ.push(a); if (V.koQ.length > 6) V.koQ.shift(); } } catch (e) { }
    return ad0.apply(this, arguments);
  };
  // 每回合開始：偶爾聽見妖物平時的聲響（機關運轉、火苗、水泡、鬼魂低鳴……）
  const rd0 = Explore.round;
  if (rd0) Explore.round = function () {
    try {
      const r = run(), b = r && r.battle;
      if (b && V.live() && !r.fast && !r.over) {
        V.lead = b;
        if (b.round - V.stateR >= 2 && Math.random() < 0.45) {
          const xs = [b, ...(b.adds || []).filter(a => a.hp > 0 && !a.fled)].filter(x => { const vx = V.lib && V.lib.VOX[V.voiceOf(x.id)]; return vx && vx.state; });
          if (xs.length) { V.stateR = b.round; V.say(xs[Math.floor(Math.random() * xs.length)], 'state', 0.05); }
        }
      }
    } catch (e) { }
    return rd0.apply(this, arguments);
  };

  // 戰鬥事件 → 聲音。v38fx 會在招式打中之前先把事件壓住，等打中時才放出來，所以這裡排在它裡面
  const oe = Sfx.onEmit;
  Sfx.onEmit = function (ev, data) {
    data = data || {};
    if (data._v41 === 'own') return;             // 同一個事件被叫第二次（emit 包了兩層）
    if (data._v41) return oe.apply(this, arguments);
    data._v41 = 'seen';
    try {
      if (V.live()) {
        const dl = +data.delay || 0;
        if (ev === 'enemyAtk') {
          const q = V.atkQ.shift();
          if (q && q.x) {
            data._v41 = 'own';
            const heavy = q.heavy || !!data.heavy;
            V.attack(q.x, heavy, q.i);
            if (heavy) Sfx.play('enemy_heavy', dl + 0.06);
            if (data.dmg !== 0 && !data.miss) Sfx.play('hurt', dl + (heavy ? 0.14 : 0.1) + (q.i || 0) * 0.14 / V.spd());
            return;
          }
        } else if (ev === 'ko') {
          const out = oe.apply(this, arguments);
          const who = data.add ? V.koQ.shift() : lead();
          if (who) { V.dead[who.id] = Sfx.now(); V.say(who, 'die', dl + 0.04); }
          return out;
        } else if (ev === 'hit') {
          const out = oe.apply(this, arguments);
          if (!data.foe && !data.ko && (data.crit || data.heavy) && V.hitWho && Math.random() < 0.45) V.say(V.hitWho, 'hurt', dl + 0.04);
          return out;
        } else if (ev === 'break') {
          const out = oe.apply(this, arguments);
          const b = lead(); if (b) V.say(b, 'hurt', dl + 0.2);
          return out;
        }
      }
    } catch (e) { }
    return oe.apply(this, arguments);
  };

  // 頭目特性、召喚、定身、反震、中毒……：v39mfx 畫特效的同一個時刻出聲
  if (typeof Mfx39 !== 'undefined' && Mfx39.mechFx) {
    const mf0 = Mfx39.mechFx;
    const SKIP = { shatter: 1, charge: 1, fheal: 1, fbuff: 1 };   // 這幾個原本就有聲音
    Mfx39.mechFx = function (b, kind, o = {}) {
      const out = mf0.apply(this, arguments);
      try {
        const r = run();
        if (!V.live() || !Mfx39.live(r) || !b || SKIP[kind]) return out;
        const f = V.lib && V.lib.MECH[kind];
        const dl = (o.d || 0) / V.spd();
        const gv = kind === 'aoe' ? VOICE41.aoeVol[o.sub] : kind === 'pulse' ? VOICE41.pulseVol[b.mech] : kind === 'status' ? VOICE41.statusVol[o.sub] : VOICE41.mechVol[kind];
        if (f) V.play('mech:' + kind + ':' + (o.sub || ''), dl, kind === 'status' ? 150 : kind === 'absorb' ? 2000 : 400, (t, d) => f(t, d, b, o), (gv || 1) * (kind === 'absorb' ? 0.7 : 1));
        if (kind === 'summon' && o.at) V.say(o.at, 'cry', dl + 0.2);
        if (kind === 'summon') V.play('mech:summon', dl, 300, (t, d) => { Sfx.nz(d, t, 0.5, { f0: 300, f1: 2400, q: 2, v: 0.22, a: 0.3, wet: 0.5 }); }, 0.8);
        if (kind === 'rage' || kind === 'aoe') V.say(o.at || b, 'atk', dl);
        if (kind === 'stun') V.say(o.at || b, 'hurt', dl + 0.05);
      } catch (e) { }
      return out;
    };
  }
})();
