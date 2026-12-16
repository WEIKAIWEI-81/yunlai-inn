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
    squeak: [0.76, 2.63, 0.98, 0.38, 3.5, 1.53],  gear: [2.78, 3.17, 3.15, 1.88, 3.5, 3.21],  clock: [2.12, 3.43, 2.11, 1.69, 3.5, 3.5],  bat: [3.5, 3.5, 2.19, 0.97, 3.5, 3.5],
    caw: [0.45, 0.93, 0.54, 0.75, 0, 0.51],  screech: [0.27, 0.25, 0.32, 0.51, 3.5, 0.38],  hoot: [1.32, 2.4, 3.5, 1.92, 0, 1.36],  crane: [0.36, 0.29, 0.26, 0.6, 3.5, 0.5],
    phoenix: [0.63, 1.3, 1.31, 1.04, 3.5, 0.57],  bark: [0.7, 0.81, 3.16, 0.38, 1.5, 0.7],  fox: [0.81, 0.63, 3.5, 0.52, 0, 0.49],  ninefox: [0.27, 0.65, 0.5, 0.39, 3.5, 0.22],
    howl: [0.27, 0.61, 0.36, 0.23, 0, 0.26],  roar: [0.39, 0.44, 0.58, 0.34, 1.54, 0.47],  whale: [0.25, 0.67, 0.34, 0.76, 1.61, 1.09],  bloop: [3.11, 3.36, 3.5, 2.9, 3.5, 2.77],
    eel: [1.15, 3.5, 0.83, 1.26, 3.5, 1.17],  crab: [3.5, 2.93, 3.5, 3.5, 3.5, 3.09],  bug: [3.5, 3.5, 3.5, 3.5, 3.5, 3.5],  scorp: [3.5, 3.5, 3.5, 3.5, 3.5, 3.5],
    moth: [3.5, 3.5, 3.5, 3.5, 3.5, 3.5],  hiss: [2.46, 2.37, 3.5, 1.06, 3.5, 2.44],  rumble: [0.74, 1.12, 3.5, 0.45, 3.5, 0.77],  wail: [1.08, 1.58, 3.5, 0.23, 0.58, 0.69],
    ghostfire: [1.62, 3.5, 2.21, 3.5, 3.5, 0.96],  flame: [2.33, 3.5, 3.5, 2.93, 3.5, 2.02],  shimmer: [1.94, 3.5, 3.5, 1.96, 3.5, 1.9],  groan: [0.7, 1.82, 1.82, 0.72, 1.92, 0.81],
    rattle: [3.5, 3.5, 3.5, 1.68, 3.5, 3.5],  creak: [3.49, 3.5, 3.5, 0.88, 3.5, 3.5],  wind: [1.83, 3.5, 2.29, 3.5, 3.5, 3.5],  drum: [0.3, 0.33, 1.93, 0.34, 0.88, 0.32],
    bell: [0.41, 1.09, 2.19, 0.59, 3.37, 2.3],  blade: [1.75, 3.5, 3.5, 1.64, 3.5, 2.69],  demon: [1.49, 2.56, 2.23, 0.89, 0, 1.59],  shout: [1.48, 2.69, 2.11, 1.29, 0, 1.63],
    neigh: [0.23, 1.31, 0.4, 0.38, 3.5, 0.23],  rabbit: [1.35, 2.38, 1.24, 0.61, 3.5, 1.44],  tanuki: [0.77, 1.72, 0.98, 1, 2.86, 0.85],  glass: [3.5, 3.5, 3.5, 2.68, 3.5, 3.5],
    mask: [2.14, 3.5, 3.5, 2.44, 3.5, 2.77],  ferry: [0.45, 3.5, 2.95, 0.99, 3.5, 0.72],  sand: [1.66, 3.5, 2.18, 1.47, 3.5, 1.72],
  },
  stVol: { claw: 3.5, bite: 2.38, slam: 0.87, sting: 3.5, spit: 3.5, spell: 3.5, slash: 3.5, sweep: 2.69, peck: 3.5, rush: 1, tail: 1.33, vine: 2.64, wave: 1.8, breath: 3.5, sword: 3.17, beam: 3.5 },
  mechVol: { absorb: 2.8, reshell: 2.08, tideHi: 1.3, tideLo: 2.03, clones: 3.49, gear: 3.5, focus: 2.48, charm: 3.09, fizzle: 2.86, stun: 3.32, reflect: 2.82 },
  aoeVol: { fire: 0.74, meteor: 0.41, miasma: 2.64, spirit: 3.32, water: 1.25, stone: 0.65, shock: 1.15, sound: 0.3, sand: 3.5 },
  pulseVol: { rewind: 3.5, stasis: 2.64, flip: 2.17, dune: 3.5, bell: 0.47, pressure: 0.4, voidmirror: 1.08, nirvana: 0.84, warcry: 0.29, meteor: 0.4, soulferry: 0.33, regret: 0.29, illusion: 3.5, gearcore: 2.93, swordwill: 2.2, magma: 0.95, abyss: 0.59, tide: 2.19, evade: 3.5, regen: 2.45, enrage: 0.32 },
  statusVol: { poison: 3.41, weak: 3.5, seal: 3.5 },
  // 同一隻妖物同一種聲音，最快多久響一次（毫秒）
  gap: { cry: 1400, atk: 220, hurt: 500, die: 300, state: 1800, charge: 900 },
  evIx: { cry: 0, atk: 1, hurt: 2, die: 3, state: 4, charge: 5 },
};

// ============================================================
//  合成
// ============================================================
const Voice41 = {
  last: {}, lastN: 0, recent: [], atkQ: [], koQ: [], lead: null, hitWho: null, cried: {}, dead: {}, stateR: 0, uidN: 0,

  live() { return typeof Explore !== 'undefined' && !Explore.headless && typeof Sfx !== 'undefined' && Sfx.on && typeof Synth !== 'undefined'; },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1; },
  rand() { return Math.random(); },   // 只給聲音用（v66 重播不會拿它去算戰鬥）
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
      if (++Voice41.lastN > 400) { Voice41.last = {}; Voice41.lastN = 0; }   // 每隻妖物的鍵都不一樣，太多就整個清掉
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

// ---------- 小零件（生物聲帶、物理模態、自然雜訊與粒子） ----------
(function () {
  if (typeof Sfx === 'undefined' || typeof Synth === 'undefined') return;
  const nz = (...a) => Sfx.nz(...a), clang = (...a) => Sfx.clang(...a), modal = (...a) => Sfx.modal(...a);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const jitF = (f) => Math.max(15, f * rnd(0.975, 1.025));

  // 單一振盪器（支援生物波形、兩段滑音、自然延遲顫音、喉嚨抖動與飽和）
  const tn = (d, t, dur, o) => {
    const os = Sfx.tone(d, t, dur, o);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(12, o.f2), t + dur);
    if (o.vib) {
      const C = Synth.ctx, l = C.createOscillator(), lg = C.createGain();
      l.frequency.value = o.vib[0] * rnd(0.94, 1.06);
      const del = Math.min(dur * 0.25, o.vib[2] != null ? o.vib[2] : 0.06);
      lg.gain.setValueAtTime(0.0001, t);
      lg.gain.linearRampToValueAtTime(o.f0 * o.vib[1], t + Math.max(0.02, del));
      l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    return os;
  };

  // 真實生物嗓音：自訂聲帶波（glottal/rasp/reed/hollow）＋副諧波喉音＋隨機抖動粗糙度＋非線性肉感飽和＋動態張嘴共振峰＋同聲道氣聲
  const VW = {
    a: [[760, 5.5, 4.0], [1220, 6.5, 2.5], [2550, 8.5, 0.9]],
    o: [[480, 5.5, 4.0], [860, 6.5, 2.3], [2400, 8.5, 0.55]],
    u: [[340, 5.5, 4.0], [680, 6.5, 1.6], [2350, 8.5, 0.35]],
    e: [[530, 5.5, 4.0], [1820, 7.0, 2.0], [2550, 8.5, 0.9]],
    i: [[310, 5.5, 3.2], [2280, 7.0, 2.5], [2980, 8.5, 1.2]],
  };
  const vox = (d, t, dur, o) => {
    const S = Synth, C = S.ctx, out = S.bus(d, o.wet || 0);
    const v = o.v || 0.3, a = Math.min(o.a || 0.015, dur * 0.48);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(v, t + a);
    out.gain.setValueAtTime(v, t + Math.max(a + 0.001, dur * (o.hold || 0.35)));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const mix = C.createGain();
    const body = o.drive ? S.drive(o.drive, mix) : mix;
    const F0 = o.F || VW.a, F1 = o.F1 || null, fs = o.fs || 1;
    F0.forEach(([f, q, g], idx) => {
      const gg = S.gn(g, out), fStart = Math.max(60, f * fs);
      const bp = S.filt('bandpass', fStart, q, gg);
      if (F1 && F1[idx]) {
        const fEnd = Math.max(60, F1[idx][0] * (o.fs1 ? fs * o.fs1 : fs));
        bp.frequency.setValueAtTime(fStart, t);
        bp.frequency.exponentialRampToValueAtTime(fEnd, t + dur * (o.ft || 0.85));
      } else if (o.fs1) {
        bp.frequency.setValueAtTime(fStart, t);
        bp.frequency.exponentialRampToValueAtTime(Math.max(60, fStart * o.fs1), t + dur);
      }
      mix.connect(bp);
    });

    const f0 = jitF(o.f0 || 180);
    const os = S.osc(o.type || 'glottal', f0, t, t + dur, body);
    const pt = dur * (o.pt || 0.28);
    if (o.fp) os.frequency.exponentialRampToValueAtTime(Math.max(15, o.fp * (f0 / (o.f0 || 180))), t + pt);
    if (o.f1) os.frequency.exponentialRampToValueAtTime(Math.max(15, o.f1 * (f0 / (o.f0 || 180))), t + dur);

    // 副諧波（假聲帶／喉嚨破裂感：咆哮、低吼、屍吟、烏鴉沙啞的關鍵）
    if (o.subh) {
      const sg = S.gn(o.subh, body);
      const os2 = S.osc(o.subType || 'rasp', Math.max(18, f0 * 0.503), t, t + dur, sg);
      if (o.fp) os2.frequency.exponentialRampToValueAtTime(Math.max(18, o.fp * 0.503), t + pt);
      if (o.f1) os2.frequency.exponentialRampToValueAtTime(Math.max(18, o.f1 * 0.503), t + dur);
      if (o.jit && S.jitter) S.jitter(os2.frequency, t, dur, f0 * o.jit * 0.6, o.jitr || 0.9);
    }
    // 喉嚨自然抖動（非週期隨機微震，真實粗糙嗓音）
    if (o.jit && S.jitter) S.jitter(os.frequency, t, dur, f0 * o.jit, o.jitr || 1);
    if (o.shim && S.jitter) S.jitter(mix.gain, t, dur, o.shim, o.jitr || 0.85);
    // 自然顫音（略微延遲進場，不像電子警笛）
    if (o.vib) {
      const l = C.createOscillator(), lg = C.createGain();
      l.frequency.value = o.vib[0] * rnd(0.95, 1.05);
      const vd = Math.min(dur * 0.28, o.vib[2] != null ? o.vib[2] : 0.08);
      lg.gain.setValueAtTime(0.0001, t);
      lg.gain.linearRampToValueAtTime(f0 * o.vib[1], t + Math.max(0.015, vd));
      l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    // 經過同聲道共振峰的氣息（粉紅雜訊更像真肺部氣流）
    if (o.br) {
      const ng = S.gn(o.br, mix);
      S.noiseSrc(t, dur, ng, o.brr || 1, 'pink');
    }
    // 額外起音爆破氣聲（汪、嘎、喝、嘶的發聲瞬間）
    if (o.puff) nz(d, t, Math.min(0.045, dur * 0.35), { f0: o.puffF || 1600, q: 1.4, v: o.puff, a: 0.002, kind: 'pink', wet: (o.wet || 0) * 0.5 });
    return os;
  };

  // 自然調幅（翅膀、嗡鳴、呼嚕）：加微抖動避免工整機器感
  const am = (d, t, dur, o) => {
    const S = Synth, C = S.ctx, out = S.bus(d, o.wet || 0);
    const v = o.v || 0.2, a = Math.min(o.a || 0.02, dur * 0.5);
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + a); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const g2 = C.createGain(); g2.gain.value = 0.52; g2.connect(out);
    const l = C.createOscillator(), lg = C.createGain();
    l.frequency.setValueAtTime((o.rate || 20) * rnd(0.94, 1.06), t);
    if (o.rate1) l.frequency.exponentialRampToValueAtTime(Math.max(1, o.rate1), t + dur);
    lg.gain.value = 0.48 * (o.depth == null ? 0.85 : o.depth);
    l.connect(lg); lg.connect(g2.gain); l.start(t); l.stop(t + dur + 0.05);
    const f = S.filt(o.ft || 'lowpass', o.f || 1200, o.q || 0.8, g2);
    if (o.fs1) f.frequency.exponentialRampToValueAtTime(Math.max(40, (o.f || 1200) * o.fs1), t + dur);
    if (o.noise) S.noiseSrc(t, dur, f, o.nr || 1, o.kind || 'pink');
    else { const os = S.osc(o.type || 'rasp', o.f0 || 120, t, t + dur, f); if (o.f1) os.frequency.exponentialRampToValueAtTime(Math.max(15, o.f1), t + dur); }
  };

  // 物理撞擊零件：甲殼、骨頭、硬木、石塊、黏滑木嘎吱、水花、火焰、鐘刃
  const click = (d, t, f, v, q) => { modal(d, t, [[f, q || 12, 1.0], [Math.min(11500, f * 1.72), (q || 12) * 0.85, 0.55]], v, 0.08, 0.0025); };
  const boneKnock = (d, t, f, v) => { modal(d, t, [[f, 18, 1.2], [f * 2.16, 16, 0.88], [Math.min(11000, f * 3.55), 12, 0.42]], v * 1.35, 0.16, 0.003); };
  const woodKnock = (d, t, f, v) => { modal(d, t, [[f, 20, 1.25], [f * 2.28, 18, 0.8], [Math.min(11000, f * 3.8), 14, 0.35]], v * 1.3, 0.18, 0.0035); };
  const stoneClack = (d, t, f, v) => { modal(d, t, [[f, 11, 1.2], [f * 1.84, 13, 0.9], [Math.min(10000, f * 3.15), 10, 0.45]], v * 1.3, 0.2, 0.004); };
  const knock = (d, t, f, v) => woodKnock(d, t, f, v);
  const thud = (d, t, f, v, dur) => { Sfx.thump(d, t, f, f * 0.38, dur || 0.3, v); nz(d, t, (dur || 0.3) * 0.58, { type: 'lowpass', f0: 540, v: v * 0.45, a: 0.002, kind: 'brown' }); };
  const bubble = (d, t, f, v) => Sfx.bubble(d, t, f, v, 0.15);
  const crackle = (d, t, dur, n, v) => {
    nz(d, t, dur, { type: 'highpass', f0: 2400, v: v * 0.85, a: 0.008, kind: 'crackle' });
    const k = Math.min(6, Math.max(2, Math.floor(n * 0.5)));
    for (let i = 0; i < k; i++) nz(d, t + Math.random() * dur, 0.006, { type: 'bandpass', f0: rnd(2600, 6200), q: 3.5, v: v * rnd(0.45, 1.0), a: 0.0005, kind: 'white' });
  };
  const flap = (d, t, n, gap, v, f) => {
    for (let i = 0; i < n; i++) {
      const x = t + i * gap * rnd(0.92, 1.08), ff = (f || 720) * rnd(0.9, 1.1);
      nz(d, x, gap * 0.78, { type: 'lowpass', f0: ff, f1: ff * 0.45, v: v * 1.05, a: gap * 0.26, kind: 'pink', rate: 0.7 });
      nz(d, x + gap * 0.08, gap * 0.5, { type: 'bandpass', f0: ff * 2.8, q: 1.4, v: v * 0.3, a: gap * 0.15, kind: 'grain' });
    }
  };
  // 黏滑摩擦木嘎吱（老樹、古藤、船槳）：不規則微脈衝群激發木腔共振峰
  const stickSlip = (d, t, dur, o, v) => {
    const p = o.p || 1, bf = 420 * p;
    let x = t, i = 0;
    while (x < t + dur - 0.02 && i < 28) {
      const u = (x - t) / Math.max(0.1, dur);
      const env = Math.sin(Math.min(1, u) * Math.PI);
      const ff = bf * (0.85 + 0.55 * u) * rnd(0.94, 1.06);
      modal(d, x, [[ff, 18, 1.1], [ff * 2.24, 16, 0.8], [ff * 3.85, 14, 0.38]], (v || 0.28) * (0.45 + 0.65 * env), 0.2, 0.0035);
      x += (0.015 + 0.026 * (1 - Math.sin(u * Math.PI) * 0.55)) * rnd(0.75, 1.35);
      i++;
    }
  };
  const ring = (d, t, f, dur, v, wet) => clang(d, t, f, dur, v, wet == null ? 0.5 : wet, [1, 1.5, 2.76, 4.1]);
  const bellR = (d, t, f, dur, v, wet) => {
    woodKnock(d, t, Math.min(2600, f * 2.2), v * 0.55);
    clang(d, t, f, dur, v, wet == null ? 0.62 : wet, [0.5, 1, 1.183, 2.0, 2.756, 4.1]);
  };
  const ping = (d, t, f, v, dur, wet) => {
    clang(d, t, f, dur || 0.32, v * 0.85, wet == null ? 0.55 : wet, [1, 2.01, 3.12]);
  };
  const glassTink = (d, t, f, v, wet) => {
    modal(d, t, [[f, 26, 1.15], [Math.min(11500, f * 1.48), 24, 0.78], [Math.min(12000, f * 2.17), 20, 0.45]], v * 2.8, wet == null ? 0.48 : wet, 0.003);
  };
  const ratchet = (d, t, o, n, gap, acc) => {
    let x = t;
    for (let i = 0; i < n; i++) {
      const f = rnd(2200, 3800) * (o.p || 1);
      modal(d, x, [[f, 22, 1.1], [Math.min(11000, f * 1.85), 18, 0.7], [f * 0.45, 14, 0.45]], 0.26 * (o.v || 1), 0.14, 0.0025);
      x += gap * rnd(0.84, 1.2) * (acc ? Math.pow(acc, i) : 1);
    }
    return x;
  };
  const clunk = (d, t, o, k) => {
    const kk = k || 1, p = o.p || 1;
    modal(d, t, [[240 * p, 12, 1.2], [580 * p, 14, 0.85], [1420 * p, 16, 0.55]], 0.34 * kk, 0.18, 0.005);
    Sfx.thump(d, t, 125 * p, 52 * p, 0.1, 0.24 * kk);
  };
  const grind = (d, t, dur, o, v) => {
    const p = o.p || 1, vv = v || 0.4;
    nz(d, t, dur, { type: 'lowpass', f0: 420 * p, f1: 150 * p, v: vv * 0.95, a: dur * 0.14, kind: 'brown', jit: [90, 0.5] });
    nz(d, t, dur, { type: 'bandpass', f0: 980 * p, f1: 420 * p, q: 0.9, v: vv * 0.42, a: dur * 0.12, kind: 'grain', rate: 0.55 });
    for (let i = 0; i < 6; i++) stoneClack(d, t + Math.random() * dur * 0.82, rnd(560, 1450) * p, 0.11 * vv / 0.4);
    tn(d, t, dur, { f0: 52 * p, f1: 42 * p, v: 0.2 * vv / 0.4, a: dur * 0.18, drive: 'soft' });
  };
  const splash = (d, t, v, k) => {
    const kk = k || 1;
    nz(d, t, 0.48 * kk, { type: 'lowpass', f0: 3200, f1: 460, v: v * 0.95, a: 0.008, kind: 'pink', wet: 0.22 });
    nz(d, t + 0.02, 0.36 * kk, { type: 'highpass', f0: 2600, v: v * 0.4, a: 0.012, kind: 'grain', wet: 0.2 });
    for (let i = 0; i < 6; i++) bubble(d, t + 0.04 + Math.random() * 0.3 * kk, rnd(360, 1180), rnd(0.05, 0.1));
  };
  const hum = (d, t, dur, f, v, wet) => tn(d, t, dur, { type: 'hollow', f0: f, v, a: dur * 0.28, wet: wet == null ? 0.6 : wet, vib: [4, 0.012, 0.12] });
  const fireRoar = (d, t, dur, v) => {
    nz(d, t, dur, { type: 'lowpass', f0: 680, f1: 380, v: v * 1.1, a: dur * 0.18, kind: 'brown', jit: [130, 0.5] });
    nz(d, t, dur * 0.92, { type: 'bandpass', f0: 1100, q: 0.8, v: v * 0.55, a: dur * 0.2, kind: 'pink', jit: [220, 0.6] });
    crackle(d, t, dur * 0.92, 8, v * 0.95);
  };
  const one = (o, n) => (o.one ? 1 : n);
  const L = (o) => (o.slow ? 1.6 : 1) * (o.s > 1.3 ? 1.25 : 1);

  // ============================================================
  //  各種妖物的聲音（43 類）
  // ============================================================
  const VOX = {
    // 老鼠：帶氣聲與微小顫抖的真實鼠吱（不再是純正弦嗶聲）
    squeak: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 3); i++) {
          const x = t + i * rnd(0.082, 0.105), f = 2550 * o.p * rnd(0.92, 1.1);
          vox(d, x, 0.068 * L(o), { type: 'glottal', f0: f, fp: f * 1.22, pt: 0.35, f1: f * 0.88, F: [[f * 1.05, 5, 3.2], [Math.min(10000, f * 2.05), 6, 1.2]], br: 0.38, jit: 0.035, jitr: 1.5, v: 0.24, a: 0.004, hold: 0.3 });
          nz(d, x, 0.03, { f0: 4600, q: 2.2, v: 0.06, a: 0.002, kind: 'pink' });
        }
      },
      atk(t, d, o) {
        const f = 2850 * o.p;
        vox(d, t, 0.075, { type: 'rasp', f0: f, fp: f * 1.24, pt: 0.4, f1: f * 0.96, F: [[f, 4.5, 3.2], [Math.min(10000, f * 1.9), 6, 1.2]], br: 0.45, jit: 0.045, v: 0.25, a: 0.003 });
        for (let i = 0; i < 4; i++) click(d, t + 0.055 + i * 0.026, rnd(3600, 4800), 0.15, 8);
      },
      hurt(t, d, o) {
        const f = 3300 * o.p;
        vox(d, t, 0.16, { type: 'rasp', f0: f, f1: f * 0.72, F: [[f * 0.95, 4.5, 3.2], [Math.min(10500, f * 1.8), 6, 1.0]], br: 0.42, jit: 0.055, jitr: 1.4, v: 0.26, a: 0.003 });
      },
      die(t, d, o) {
        const f = 2950 * o.p;
        vox(d, t, 0.44, { type: 'glottal', f0: f, f1: f * 0.38, F: [[2800, 5, 3.0], [5200, 6, 1.0]], fs1: 0.65, br: 0.4, jit: 0.045, v: 0.24, a: 0.004 });
      },
      state(t, d, o) {
        nz(d, t, 0.22, { f0: 3800, q: 1.2, v: 0.09, a: 0.02, kind: 'grain' });
        vox(d, t + 0.24, 0.055, { type: 'glottal', f0: 2700 * o.p, fp: 3150 * o.p, pt: 0.4, f1: 2550 * o.p, F: [[2900, 5, 2.8]], br: 0.35, jit: 0.03, v: 0.16, a: 0.004 });
      },
    },
    // 機關：青銅棘輪、彈簧張力、重鐵咬合、蒸氣洩壓
    gear: {
      cry(t, d, o) {
        const k = o.sub === 'small' ? 0.72 : o.sub === 'big' ? 1.38 : 1;
        clunk(d, t, o, k);
        if (o.sub === 'spider') { for (let i = 0; i < 14; i++) click(d, t + 0.035 + i * 0.024, rnd(2800, 4800) * o.p, 0.14, 14); }
        else if (o.sub === 'bird') { flap(d, t + 0.02, 3, 0.11, 0.16, 680); ratchet(d, t + 0.34, o, 4, 0.04); }
        else ratchet(d, t + 0.055, o, one(o, 7), 0.044);
        clang(d, t + 0.33, 520 * o.p, 0.3, 0.065 * k, 0.24, [1, 2.3, 3.9]);
        if (o.sub === 'big') { nz(d, t + 0.38, 0.48, { type: 'highpass', f0: 2600, v: 0.12, a: 0.04, kind: 'white' }); clunk(d, t + 0.44, o, 1.45); }
      },
      atk(t, d, o) { clunk(d, t, o); clang(d, t + 0.03, 420 * o.p, 0.16, 0.075, 0.2, [1, 2.4, 3.8]); ratchet(d, t + 0.09, o, 4, 0.032); },
      hurt(t, d, o) { clang(d, t, 820 * o.p, 0.24, 0.1, 0.24, [1, 2.4, 3.7]); crackle(d, t + 0.02, 0.16, 6, 0.18); clunk(d, t + 0.05, o, 0.75); },
      die(t, d, o) {
        const x = ratchet(d, t, o, 8, 0.04, 1.28);
        nz(d, t, 0.85, { f0: 1400, f1: 240, q: 1.8, v: 0.14, a: 0.04, kind: 'pink' });
        clang(d, x, 430 * o.p, 0.46, 0.09, 0.3, [1, 2.3, 3.9]); clunk(d, x + 0.05, o, 1.35); crackle(d, x, 0.32, 8, 0.16);
      },
      state(t, d, o) { ratchet(d, t, o, 4, 0.12); nz(d, t, 0.55, { type: 'bandpass', f0: 620 * o.p, q: 2.2, v: 0.06, a: 0.1, kind: 'pink' }); },
    },
    // 時計、星盤：清脆擒縱機構滴答＋青銅鐘鳴
    clock: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 4); i++) {
          const x = t + i * 0.2, f = (i % 2 ? 1320 : 1860) * o.p;
          woodKnock(d, x, f, 0.16); click(d, x, f * 2.1, 0.09, 18);
        }
        bellR(d, t + (o.one ? 0.15 : 0.82), (o.sub === 'astro' ? 784 : 1046) * o.p, 1.35 * L(o), 0.075);
        if (o.sub === 'astro') ratchet(d, t + 0.05, o, 4, 0.05);
      },
      atk(t, d, o) { ratchet(d, t, o, 3, 0.03); bellR(d, t + 0.1, 880 * o.p, 0.52, 0.065, 0.42); },
      die(t, d, o) { for (let i = 0; i < 5; i++) { const x = t + i * (0.16 + i * 0.05); woodKnock(d, x, (i % 2 ? 1280 : 1780) * o.p * (1 - i * 0.04), 0.15); } bellR(d, t + 1.1, 523 * o.p, 1.85, 0.075); },
      state(t, d, o) { woodKnock(d, t, 1860 * o.p, 0.12); click(d, t, 3900 * o.p, 0.06, 18); woodKnock(d, t + 0.22, 1320 * o.p, 0.12); },
    },
    // 蝙蝠：急促沙啞的回聲喀吱＋皮膜拍翅
    bat: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 4); i++) {
          const x = t + i * rnd(0.042, 0.058), f = 4300 * o.p * rnd(0.92, 1.08);
          click(d, x, f, 0.16, 12);
          vox(d, x, 0.032, { type: 'rasp', f0: f * 0.72, f1: f * 0.5, F: [[f, 5, 2.5]], br: 0.45, jit: 0.06, v: 0.14, a: 0.002 });
        }
        flap(d, t + 0.02, 4, 0.068, 0.12, 820);
      },
      hurt(t, d, o) {
        const f = 3800 * o.p;
        vox(d, t, 0.15, { type: 'rasp', f0: f, f1: f * 0.65, F: [[f, 4.5, 2.8]], br: 0.45, jit: 0.07, jitr: 1.5, v: 0.18, a: 0.002 });
      },
      die(t, d, o) {
        vox(d, t, 0.38, { type: 'rasp', f0: 3600 * o.p, f1: 1150 * o.p, F: [[3200, 5, 2.6]], fs1: 0.55, br: 0.42, jit: 0.06, v: 0.16, a: 0.003 });
        flap(d, t + 0.04, 4, 0.095, 0.09, 620);
      },
      state(t, d, o) { flap(d, t, 4, 0.072, 0.085, 760); click(d, t + 0.12, 4400 * o.p, 0.07, 12); },
    },
    // 烏鴉：沙啞鼻音「嘎——嘎！」（粗喉副諧波＋喙部起音＋抖動粗糙）
    caw: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 2); i++) {
          const x = t + i * rnd(0.26, 0.31);
          vox(d, x, 0.22 * L(o), { type: 'rasp', f0: 360 * o.p, fp: 425 * o.p, pt: 0.2, f1: 295 * o.p, F: [[1050, 4.2, 4.0], [1780, 5.5, 3.2], [2850, 7.5, 1.3]], F1: [[880, 4.2, 3.8], [1560, 5.5, 2.8], [2600, 7.5, 1.0]], subh: 0.45, drive: 'fierce', jit: 0.065, jitr: 1.3, shim: 0.35, br: 0.38, puff: 0.14, puffF: 2100, v: 0.36, a: 0.008, hold: 0.42, wet: 0.18 });
        }
        if (o.sub === 'blade') ring(d, t + 0.06, 2250 * o.p, 0.42, 0.055);
      },
      atk(t, d, o) {
        vox(d, t, 0.16, { type: 'rasp', f0: 420 * o.p, fp: 470 * o.p, pt: 0.2, f1: 330 * o.p, F: [[1100, 4.2, 4.0], [1820, 5.5, 3.2], [2900, 7.5, 1.2]], subh: 0.48, drive: 'fierce', jit: 0.07, br: 0.4, puff: 0.16, puffF: 2200, v: 0.36, a: 0.006 });
        flap(d, t + 0.02, 2, 0.085, 0.14, 880);
      },
      die(t, d, o) {
        vox(d, t, 0.56, { type: 'rasp', f0: 400 * o.p, f1: 185 * o.p, F: [[980, 4.2, 3.8], [1620, 5.5, 2.8], [2650, 7.5, 1.0]], fs1: 0.72, subh: 0.5, drive: 'soft', jit: 0.075, br: 0.45, v: 0.34, a: 0.01, wet: 0.22 });
      },
    },
    // 大鳥／雷翼鵬：高亢銳利的猛禽長嘯＋寬大羽翼拍風
    screech: {
      cry(t, d, o) {
        vox(d, t, 0.56 * L(o), { type: 'reed', f0: 1380 * o.p, fp: 1860 * o.p, pt: 0.22, f1: 1020 * o.p, F: [[1950, 3.8, 3.8], [3250, 5.2, 2.2], [4900, 6.5, 0.9]], fs1: 0.84, jit: 0.032, jitr: 1.25, vib: [18, 0.018, 0.08], br: 0.28, drive: 'soft', v: 0.3, a: 0.014, hold: 0.4, wet: 0.38 });
        if (o.sub === 'thunder' && !o.one) {
          nz(d, t + 0.24, 1.35, { type: 'lowpass', f0: 210, f1: 75, v: 0.34, a: 0.22, kind: 'brown', wet: 0.38 });
          crackle(d, t + 0.22, 0.22, 5, 0.14);
        }
        flap(d, t + 0.04, one(o, 2), 0.16, 0.18, 560);
      },
      state(t, d, o) {
        if (o.sub === 'thunder') { nz(d, t, 1.2, { type: 'lowpass', f0: 180, f1: 70, v: 0.26, a: 0.35, kind: 'brown', wet: 0.35 }); crackle(d, t + 0.1, 0.25, 4, 0.1); }
        else flap(d, t, 3, 0.15, 0.12, 580);
      },
    },
    // 貓頭鷹：溫潤中空的林間「咕——咕咕」
    hoot: {
      cry(t, d, o) {
        const H = (x, f, du) => {
          tn(d, x, du, { type: 'hollow', f0: f * 0.92, f1: f, sw: Math.min(0.055, du * 0.28), f2: f * 0.93, v: 0.22, a: 0.045, lp: 920, wet: 0.42, jit: [0.008, 0.5] });
          nz(d, x, du * 0.85, { f0: f * 1.1, q: 3.5, v: 0.055, a: 0.03, kind: 'pink', wet: 0.35 });
        };
        H(t, 415 * o.p, 0.34 * L(o));
        if (!o.one) { H(t + 0.48, 392 * o.p, 0.15); H(t + 0.68, 378 * o.p, 0.28); }
      },
      hurt(t, d, o) { vox(d, t, 0.22, { type: 'rasp', f0: 880 * o.p, f1: 640 * o.p, F: VW.i, br: 0.42, jit: 0.05, drive: 'soft', v: 0.28, a: 0.008 }); },
    },
    // 仙鶴：帶氣管滾喉起音的清越長鳴
    crane: {
      cry(t, d, o) {
        const C1 = (x, du, f0, fp, f1, vv) => {
          vox(d, x, du, { type: 'reed', f0: f0 * o.p, fp: fp * o.p, pt: 0.24, f1: f1 * o.p, F: [[960, 3.6, 3.8], [2180, 5.2, 2.4], [3600, 7, 0.8]], jit: 0.038, jitr: 1.15, vib: [14, 0.016, 0.06], br: 0.16, drive: 'soft', v: vv, a: 0.015, hold: 0.48, wet: 0.45 });
        };
        C1(t, 0.56 * L(o), 620, 840, 700, 0.3);
        if (!o.one) C1(t + 0.62, 0.34, 690, 870, 750, 0.24);
      },
      state(t, d, o) { flap(d, t, 2, 0.2, 0.1, 560); },
    },
    // 鸞鳥：婉轉清鳴＋鳳吟顫音＋火星細響（不再是生硬音階琶音）
    phoenix: {
      cry(t, d, o) {
        const p = o.p, du = (o.one ? 0.45 : 0.95) * L(o);
        vox(d, t, 0.24, { type: 'reed', f0: 1180 * p, fp: 1760 * p, pt: 0.5, f1: 1560 * p, F: [[1650, 3.8, 3.2], [3300, 5.5, 2.0]], br: 0.18, vib: [12, 0.022, 0.04], v: 0.22, a: 0.02, wet: 0.58 });
        if (!o.one) vox(d, t + 0.22, du, { type: 'reed', f0: 1560 * p, fp: 2100 * p, pt: 0.28, f1: 1680 * p, F: [[1800, 3.8, 3.2], [3550, 5.5, 2.0]], br: 0.16, vib: [8.5, 0.024, 0.1], v: 0.24, a: 0.03, hold: 0.52, wet: 0.65 });
        crackle(d, t, du * 0.8, 6, 0.1);
      },
      atk(t, d, o) {
        nz(d, t, 0.32, { f0: 520, f1: 2300, q: 1.0, v: 0.24, a: 0.08, kind: 'pink' });
        crackle(d, t + 0.08, 0.26, 7, 0.15);
        vox(d, t, 0.28, { type: 'reed', f0: 1480 * o.p, fp: 2020 * o.p, pt: 0.45, f1: 1760 * o.p, F: [[1850, 4, 3.0], [3600, 5.5, 1.8]], br: 0.2, v: 0.2, wet: 0.5 });
      },
      die(t, d, o) {
        vox(d, t, 1.15, { type: 'reed', f0: 1960 * o.p, fp: 2150 * o.p, pt: 0.12, f1: 880 * o.p, F: [[1750, 4, 3.2], [3200, 5.5, 1.8]], fs1: 0.62, br: 0.22, vib: [7, 0.03, 0.08], v: 0.22, wet: 0.68 });
        fireRoar(d, t + 0.18, 0.85, 0.2);
      },
      state(t, d, o) { crackle(d, t, 0.5, 6, 0.09); ping(d, t + 0.18, Synth.hz(91) * o.p, 0.04, 0.52, 0.62); },
    },
    // 野犬／屍煞犬：爆裂「汪！」＋深喉低吼（假聲帶副諧波＋喉腔粗糙飽和）
    bark: {
      cry(t, d, o) {
        let x = t;
        if (o.sub === 'growl') {
          vox(d, t, 0.64 * L(o), { type: 'rasp', f0: 78 * o.p, fp: 88 * o.p, pt: 0.35, f1: 68 * o.p, F: VW.o, fs: 0.72, subh: 0.65, drive: 'fierce', jit: 0.095, jitr: 1.0, shim: 0.38, br: 0.55, v: 0.42, a: 0.06, hold: 0.58, wet: 0.22 });
          x = t + 0.52; if (o.one) return;
        }
        for (let i = 0; i < one(o, 2); i++) {
          const bx = x + i * rnd(0.18, 0.22);
          vox(d, bx, 0.135 * L(o), { type: 'rasp', f0: 290 * o.p, fp: 430 * o.p, pt: 0.22, f1: 195 * o.p, F: VW.a, F1: VW.u, fs: 0.92, subh: 0.36, drive: 'fierce', jit: 0.055, br: 0.58, puff: 0.22, puffF: 1200, v: 0.44, a: 0.005, hold: 0.18, wet: 0.18 });
          Sfx.thump(d, bx, 150 * o.p, 72 * o.p, 0.08, 0.2);
        }
      },
      atk(t, d, o) {
        vox(d, t, 0.24, { type: 'rasp', f0: 88 * o.p, f1: 76 * o.p, F: VW.o, fs: 0.76, subh: 0.62, drive: 'fierce', jit: 0.09, shim: 0.36, br: 0.55, v: 0.38, a: 0.02, hold: 0.5 });
        vox(d, t + 0.17, 0.125, { type: 'rasp', f0: 325 * o.p, fp: 455 * o.p, pt: 0.22, f1: 215 * o.p, F: VW.a, F1: VW.o, fs: 0.92, subh: 0.38, drive: 'fierce', jit: 0.055, br: 0.6, puff: 0.2, puffF: 1300, v: 0.44, a: 0.005, hold: 0.18 });
      },
      hurt(t, d, o) { vox(d, t, 0.18, { type: 'glottal', f0: 860 * o.p, fp: 1020 * o.p, pt: 0.2, f1: 560 * o.p, F: VW.i, F1: VW.e, br: 0.36, jit: 0.045, drive: 'soft', v: 0.38, a: 0.005, wet: 0.18 }); },
      die(t, d, o) { vox(d, t, 0.68, { type: 'glottal', f0: 760 * o.p, f1: 280 * o.p, F: VW.e, F1: VW.u, fs: 1.15, br: 0.28, jit: 0.035, vib: [7, 0.025, 0.08], v: 0.34, a: 0.025, wet: 0.24 }); },
      state(t, d, o) { vox(d, t, 0.52, { type: 'rasp', f0: 74 * o.p, f1: 68 * o.p, F: VW.o, fs: 0.72, subh: 0.62, drive: 'soft', jit: 0.085, shim: 0.34, br: 0.52, v: 0.28, a: 0.09, hold: 0.56 }); },
    },
    // 狐狸：尖銳帶沙啞氣聲的短促狐吠
    fox: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 3); i++) {
          const x = t + i * rnd(0.15, 0.19);
          vox(d, x, 0.155 * L(o), { type: 'rasp', f0: 720 * o.p, fp: 1180 * o.p, pt: 0.28, f1: 610 * o.p, F: VW.e, F1: VW.a, fs: 1.22, drive: 'soft', jit: 0.045, jitr: 1.2, br: 0.38, puff: 0.12, puffF: 2000, v: 0.36, a: 0.007, hold: 0.25, wet: 0.24 });
        }
      },
      atk(t, d, o) {
        vox(d, t, 0.2, { type: 'rasp', f0: 175 * o.p, f1: 155 * o.p, F: VW.e, fs: 1.05, subh: 0.45, drive: 'fierce', jit: 0.085, br: 0.5, v: 0.32, a: 0.01 });
        vox(d, t + 0.14, 0.14, { type: 'rasp', f0: 780 * o.p, fp: 1240 * o.p, pt: 0.28, f1: 660 * o.p, F: VW.a, fs: 1.25, drive: 'soft', jit: 0.045, br: 0.36, v: 0.36, a: 0.006 });
      },
      hurt(t, d, o) { vox(d, t, 0.19, { type: 'rasp', f0: 1240 * o.p, fp: 1420 * o.p, pt: 0.18, f1: 820 * o.p, F: VW.i, br: 0.36, jit: 0.05, v: 0.34, a: 0.005 }); },
      die(t, d, o) { vox(d, t, 0.78, { type: 'glottal', f0: 1080 * o.p, fp: 1280 * o.p, pt: 0.14, f1: 380 * o.p, F: VW.a, F1: VW.u, fs: 1.18, vib: [7, 0.025, 0.1], jit: 0.035, br: 0.3, v: 0.34, wet: 0.35 }); },
    },
    // 妖狐頭目：空靈回音狐嘯＋冰晶／狐火粒子
    ninefox: {
      cry(t, d, o) {
        const du = (o.one ? 0.42 : 0.98) * L(o);
        vox(d, t, du, { type: 'glottal', f0: 840 * o.p, fp: 1360 * o.p, pt: 0.2, f1: 660 * o.p, F: VW.a, F1: VW.e, fs: 1.25, vib: [6.2, 0.024, 0.12], jit: 0.028, drive: 'soft', br: 0.32, v: 0.36, wet: 0.55, a: 0.02 });
        vox(d, t + 0.04, du, { type: 'hollow', f0: 1260 * o.p, fp: 1980 * o.p, pt: 0.2, f1: 990 * o.p, F: VW.i, vib: [6.5, 0.025, 0.14], br: 0.18, v: 0.12, wet: 0.65, a: 0.04 });
        if (o.sub === 'ice') for (let i = 0; i < 6; i++) glassTink(d, t + 0.08 + i * 0.09, rnd(3200, 5600), 0.055, 0.7);
        else crackle(d, t, du, 8, 0.14);
      },
      atk(t, d, o) {
        vox(d, t, 0.22, { type: 'rasp', f0: 190 * o.p, F: VW.e, fs: 1.05, subh: 0.45, drive: 'fierce', jit: 0.08, br: 0.5, v: 0.32 });
        vox(d, t + 0.16, 0.22, { type: 'glottal', f0: 880 * o.p, fp: 1340 * o.p, pt: 0.28, f1: 740 * o.p, F: VW.a, fs: 1.25, br: 0.3, jit: 0.03, v: 0.34, wet: 0.4 });
      },
      die(t, d, o) {
        vox(d, t, 1.45, { type: 'glottal', f0: 1180 * o.p, fp: 1380 * o.p, pt: 0.1, f1: 290 * o.p, F: VW.a, F1: VW.u, fs: 1.18, vib: [6, 0.032, 0.1], jit: 0.03, br: 0.28, v: 0.34, wet: 0.65 });
        if (o.sub === 'ice') for (let i = 0; i < 7; i++) glassTink(d, t + i * 0.14, 4800 - i * 420, 0.06, 0.72);
      },
      state(t, d, o) {
        if (o.sub === 'ice') for (let i = 0; i < 4; i++) glassTink(d, t + i * 0.11, rnd(3400, 5800), 0.045, 0.72);
        else crackle(d, t, 0.52, 7, 0.1);
      },
    },
    // 狼、天狗：山谷迴盪的蒼涼狼嚎（柔和氣息起音→圓潤開口→孤寂收尾）
    howl: {
      cry(t, d, o) {
        const du = (o.one ? 0.52 : 1.42) * L(o);
        vox(d, t, du, { type: 'glottal', f0: 320 * o.p, fp: 545 * o.p, pt: 0.28, f1: 375 * o.p, F: VW.o, F1: VW.u, fs: 0.92, fs1: 0.76, vib: [5.2, 0.015, 0.24], jit: 0.018, jitr: 0.7, br: 0.24, v: 0.38, wet: 0.62, a: 0.12, hold: 0.56 });
        if (o.sub === 'meteor' && !o.one) nz(d, t + 0.58, 0.82, { f0: 3600, f1: 360, q: 1.8, v: 0.14, a: 0.26, kind: 'pink', wet: 0.45 });
      },
      atk(t, d, o) {
        vox(d, t, 0.3, { type: 'rasp', f0: 94 * o.p, F: VW.o, fs: 0.78, subh: 0.6, drive: 'fierce', jit: 0.09, shim: 0.35, br: 0.55, v: 0.38, a: 0.02, hold: 0.5 });
        vox(d, t + 0.21, 0.145, { type: 'rasp', f0: 290 * o.p, fp: 410 * o.p, pt: 0.22, f1: 205 * o.p, F: VW.a, F1: VW.o, fs: 0.9, subh: 0.38, drive: 'fierce', jit: 0.06, br: 0.58, puff: 0.2, v: 0.42 });
      },
      die(t, d, o) { vox(d, t, 1.15, { type: 'glottal', f0: 460 * o.p, f1: 185 * o.p, F: VW.o, F1: VW.u, fs1: 0.68, vib: [5, 0.018, 0.12], jit: 0.022, br: 0.24, v: 0.34, wet: 0.58, a: 0.05 }); },
    },
    // 龍、地龍：震撼胸腔的巨獸咆哮（深胸共鳴＋猛烈假聲帶飽和＋喉腔噴氣＋火浪／水湧）
    roar: {
      cry(t, d, o) {
        const du = (o.one ? 0.54 : 1.18) * L(o);
        vox(d, t, du, { type: 'rasp', f0: 96 * o.p, fp: 132 * o.p, pt: 0.22, f1: 62 * o.p, F: VW.o, F1: VW.a, fs: 0.76, fs1: 1.12, subh: 0.72, drive: 'fierce', jit: 0.11, jitr: 0.9, shim: 0.42, br: 0.72, puff: 0.24, puffF: 900, v: 0.48, a: 0.06, wet: 0.42, hold: 0.48 });
        tn(d, t, du, { f0: 50 * o.p, f1: 36 * o.p, v: 0.28, a: 0.08, drive: 'soft' });
        nz(d, t + 0.04, du * 0.9, { type: 'bandpass', f0: 480 * o.p, f1: 920 * o.p, q: 0.9, v: 0.24, a: 0.12, kind: 'brown', wet: 0.35 });
        if (o.sub === 'fire') fireRoar(d, t + 0.1, du * 0.82, 0.18);
        if (o.sub === 'water' && !o.one) splash(d, t + du * 0.68, 0.24);
      },
      hurt(t, d, o) { vox(d, t, 0.34, { type: 'rasp', f0: 135 * o.p, fp: 158 * o.p, pt: 0.18, f1: 92 * o.p, F: VW.e, F1: VW.o, fs: 0.78, subh: 0.6, drive: 'fierce', jit: 0.1, br: 0.62, v: 0.44, a: 0.01, wet: 0.28 }); },
      die(t, d, o) {
        vox(d, t, 1.85, { type: 'rasp', f0: 112 * o.p, fp: 132 * o.p, pt: 0.1, f1: 36 * o.p, F: VW.o, F1: VW.u, fs: 0.78, fs1: 0.66, subh: 0.75, drive: 'fierce', jit: 0.11, shim: 0.42, br: 0.7, v: 0.46, a: 0.04, wet: 0.5, hold: 0.38 });
        thud(d, t + 1.4, 58, 0.62, 0.62);
      },
      state(t, d, o) {
        if (o.sub === 'fire') { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.17, rnd(85, 165), 0.18); nz(d, t + 0.26, 0.4, { type: 'highpass', f0: 2800, v: 0.06, a: 0.1, kind: 'white' }); }
        else if (o.sub === 'water') splash(d, t, 0.14, 0.8);
        else vox(d, t, 0.65, { type: 'rasp', f0: 66 * o.p, f1: 58 * o.p, F: VW.u, fs: 0.68, subh: 0.62, drive: 'soft', jit: 0.09, br: 0.52, v: 0.28, a: 0.14, wet: 0.35 });
      },
    },
    // 古鯨：深海迴盪的真實鯨歌（水下共振峰長吟＋深洋壓迫低鳴）
    whale: {
      cry(t, d, o) {
        const du = (o.one ? 0.85 : 2.1) * L(o);
        vox(d, t, du, { type: 'glottal', f0: 145 * o.p, fp: 235 * o.p, pt: 0.38, f1: 112 * o.p, F: [[220, 4.5, 4.0], [490, 5.5, 2.2], [920, 7, 0.6]], fs1: 0.72, subh: 0.28, vib: [2.8, 0.018, 0.25], jit: 0.014, jitr: 0.45, br: 0.12, v: 0.34, a: du * 0.18, hold: 0.48, wet: 0.78 });
        nz(d, t, du, { type: 'lowpass', f0: 220, v: 0.16, a: du * 0.25, kind: 'brown', wet: 0.55 });
      },
      atk(t, d, o) { thud(d, t, 68, 0.52, 0.52); nz(d, t, 0.62, { type: 'lowpass', f0: 1050, f1: 240, v: 0.32, a: 0.04, kind: 'brown', wet: 0.35 }); splash(d, t + 0.08, 0.22, 0.9); },
      die(t, d, o) {
        vox(d, t, 2.6, { type: 'glottal', f0: 175 * o.p, f1: 64 * o.p, F: [[240, 4.5, 3.8], [520, 5.5, 1.8]], fs1: 0.6, subh: 0.35, vib: [2.2, 0.02, 0.2], jit: 0.02, jitr: 0.4, br: 0.14, v: 0.32, a: 0.28, wet: 0.82 });
        for (let i = 0; i < 7; i++) bubble(d, t + 0.35 + i * 0.24, rnd(190, 480), 0.07);
      },
      state(t, d, o) { hum(d, t, 1.45, 86 * o.p, 0.13, 0.75); nz(d, t, 1.4, { type: 'lowpass', f0: 190, v: 0.1, a: 0.4, kind: 'brown' }); for (let i = 0; i < 4; i++) bubble(d, t + 0.25 + i * 0.2, rnd(240, 560), 0.06); },
    },
    // 水族：逼真水花＋Minnaert 泡泡群
    bloop: {
      cry(t, d, o) {
        if (o.sub === 'carp') { splash(d, t, 0.25); thud(d, t + 0.22, 142, 0.22, 0.12); }
        for (let i = 0; i < one(o, 7); i++) bubble(d, t + (o.sub === 'carp' ? 0.18 : 0) + Math.random() * 0.38, rnd(320, 960) * o.p, rnd(0.11, 0.18));
        if (o.sub === 'angler') hum(d, t, 0.9, 210 * o.p, 0.07, 0.65);
        if (o.sub === 'jelly' && !o.one) { nz(d, t, 0.45, { f0: 620, f1: 1400, q: 2.2, v: 0.12, a: 0.12, kind: 'pink', wet: 0.45 }); bubble(d, t + 0.14, 420 * o.p, 0.13); }
      },
      atk(t, d, o) { splash(d, t, 0.2, 0.65); bubble(d, t + 0.04, 480 * o.p, 0.14); bubble(d, t + 0.1, 720 * o.p, 0.11); },
      hurt(t, d, o) { for (let i = 0; i < 4; i++) bubble(d, t + i * 0.036, rnd(620, 1250) * o.p, 0.14); },
      die(t, d, o) { splash(d, t, 0.16, 0.8); for (let i = 0; i < 7; i++) bubble(d, t + i * 0.085, (720 - i * 68) * o.p, 0.12); },
      state(t, d, o) { for (let i = 0; i < 4; i++) bubble(d, t + Math.random() * 0.48, rnd(280, 740) * o.p, 0.09); },
    },
    // 海鰻：水下濕啞嘶聲＋深喉翻湧
    eel: {
      cry(t, d, o) {
        nz(d, t, 0.38, { type: 'bandpass', f0: 3600, q: 1.4, v: 0.16, a: 0.04, kind: 'pink' });
        vox(d, t + 0.08, 0.56 * L(o), { type: 'rasp', f0: 86 * o.p, f1: 72 * o.p, F: VW.o, fs: 0.78, subh: 0.58, drive: 'fierce', jit: 0.11, shim: 0.4, br: 0.55, v: 0.36, a: 0.04, wet: 0.28 });
        for (let i = 0; i < 4; i++) bubble(d, t + 0.16 + i * 0.09, rnd(280, 620), 0.1);
      },
      atk(t, d, o) { nz(d, t, 0.22, { type: 'bandpass', f0: 3400, q: 1.4, v: 0.18, a: 0.015, kind: 'pink' }); splash(d, t + 0.07, 0.18, 0.6); },
      state(t, d, o) { for (let i = 0; i < 4; i++) bubble(d, t + i * 0.13, rnd(240, 520), 0.085); },
    },
    // 蟹：堅硬甲殼雙鉗喀喀咬合＋泡沫微泡
    crab: {
      cry(t, d, o) {
        const C2 = (x, v) => { modal(d, x, [[1650 * o.p, 16, 1.2], [3100 * o.p, 18, 0.95], [5200, 14, 0.5]], v, 0.14, 0.0028); };
        C2(t, 0.42); C2(t + 0.068, 0.36); if (!o.one) { C2(t + 0.29, 0.42); C2(t + 0.36, 0.36); }
        for (let i = 0; i < 6; i++) bubble(d, t + 0.08 + Math.random() * 0.38, rnd(1100, 2200), 0.05);
      },
      atk(t, d, o) { modal(d, t, [[1550 * o.p, 15, 1.3], [3050 * o.p, 17, 1.0]], 0.46, 0.12, 0.003); modal(d, t + 0.05, [[1800 * o.p, 15, 1.3], [3400 * o.p, 17, 1.0]], 0.46, 0.12, 0.003); },
      hurt(t, d, o) { for (let i = 0; i < 4; i++) click(d, t + i * 0.028, rnd(1700, 3100), 0.26, 12); bubble(d, t + 0.1, 880, 0.09); },
      die(t, d, o) { for (let i = 0; i < 3; i++) modal(d, t + i * 0.19, [[1500, 15, 1.1], [2900, 16, 0.8]], 0.32, 0.15, 0.003); for (let i = 0; i < 6; i++) bubble(d, t + 0.38 + i * 0.075, rnd(620, 1450), 0.06); },
      state(t, d, o) { modal(d, t, [[1650 * o.p, 15, 1.2], [3100 * o.p, 16, 0.9]], 0.34, 0.12, 0.003); modal(d, t + 0.068, [[1750 * o.p, 15, 1.2], [3300 * o.p, 16, 0.9]], 0.3, 0.12, 0.003); },
    },
    // 甲蟲：甲殼摩擦鳴叫（stridulation）＋鞘翅振翅嗡鳴
    bug: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 12); i++) click(d, t + i * 0.021, rnd(3400, 5600) * o.p, 0.2, 16);
        am(d, t, 0.38 * L(o), { type: 'rasp', f0: 132 * o.p, f: 960, rate: 42, v: 0.13, depth: 0.72 });
      },
      atk(t, d, o) { for (let i = 0; i < 6; i++) click(d, t + i * 0.019, rnd(3400, 5600), 0.2, 16); click(d, t + 0.14, 1850, 0.32, 12); },
      die(t, d, o) { am(d, t, 0.6, { type: 'rasp', f0: 155 * o.p, f1: 48 * o.p, f: 920, rate: 40, rate1: 9, v: 0.13 }); for (let i = 0; i < 5; i++) click(d, t + i * (0.06 + i * 0.03), 3900, 0.16, 14); },
      state(t, d, o) { for (let i = 0; i < 6; i++) click(d, t + i * 0.028, rnd(3500, 5500), 0.13, 15); },
    },
    // 蠍子：硬殼喀喀＋毒嘶＋尾節沙沙作響
    scorp: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 8); i++) click(d, t + i * 0.028, rnd(3000, 5200), 0.2, 15);
        nz(d, t + 0.09, 0.35, { type: 'bandpass', f0: 4400, q: 1.5, v: 0.14, a: 0.04, kind: 'pink' });
        if (!o.one) nz(d, t + 0.38, 0.22, { type: 'bandpass', f0: 2600, q: 2.0, v: 0.16, a: 0.015, kind: 'grain' });
      },
      atk(t, d, o) { for (let i = 0; i < 4; i++) click(d, t + i * 0.024, rnd(3600, 4800), 0.22, 14); },
      state(t, d, o) { nz(d, t, 0.28, { type: 'bandpass', f0: 2400, q: 1.4, v: 0.26, a: 0.015, kind: 'grain' }); for (let i = 0; i < 4; i++) click(d, t + i * 0.045, rnd(2600, 4200), 0.16, 12); },
    },
    // 星砂蛾：天鵝絨般的柔軟拍翅＋細碎晶光
    moth: {
      cry(t, d, o) { am(d, t, 0.52 * L(o), { noise: true, kind: 'pink', f: 820, rate: 25, v: 0.15, depth: 0.75 }); for (let i = 0; i < one(o, 4); i++) glassTink(d, t + 0.05 + i * 0.09, rnd(3200, 5400), 0.06, 0.65); },
      atk(t, d, o) { nz(d, t, 0.3, { type: 'bandpass', f0: 2800, f1: 5200, q: 1.4, v: 0.14, a: 0.04, kind: 'grain' }); glassTink(d, t + 0.1, 4400, 0.07, 0.65); },
      die(t, d, o) { for (let i = 0; i < 6; i++) glassTink(d, t + i * 0.08, 5200 - i * 440, 0.06, 0.65); am(d, t, 0.6, { noise: true, kind: 'pink', f: 820, rate: 24, rate1: 6, v: 0.1 }); },
      state(t, d, o) { am(d, t, 0.42, { noise: true, kind: 'pink', f: 820, rate: 25, v: 0.09 }); glassTink(d, t + 0.18, rnd(3600, 5400), 0.045, 0.65); },
    },
    // 蜥蜴：雙口腔共振爬蟲嘶聲（2.2k + 4.8k 氣流）＋巨蜥低喉吼＋赤焰火星
    hiss: {
      cry(t, d, o) {
        const du = 0.48 * L(o);
        nz(d, t, du, { f0: 4600, f1: 3800, q: 1.3, v: 0.24, a: 0.04, kind: 'white', jit: [380, 0.9] });
        nz(d, t, du * 0.92, { f0: 2150 * o.p, q: 2.2, v: 0.18, a: 0.03, kind: 'pink' });
        nz(d, t, 0.04, { f0: 950 * o.p, q: 2, v: 0.16, a: 0.002, kind: 'pink' });
        if (o.sub === 'big' && !o.one) vox(d, t + 0.32, 0.54, { type: 'rasp', f0: 68 * o.p, f1: 56 * o.p, F: VW.o, fs: 0.68, subh: 0.68, drive: 'fierce', jit: 0.1, br: 0.6, v: 0.42, a: 0.05, wet: 0.28 });
        if (o.sub === 'fire') crackle(d, t, 0.5, 7, 0.14);
      },
      atk(t, d, o) {
        nz(d, t, 0.22, { f0: 4500, q: 1.2, v: 0.24, a: 0.015, kind: 'white' });
        nz(d, t, 0.2, { f0: 2100 * o.p, q: 2, v: 0.16, a: 0.015, kind: 'pink' });
        Sfx.thump(d, t + 0.11, 175 * o.p, 76 * o.p, 0.065, 0.3); click(d, t + 0.12, 1300, 0.22, 8);
      },
      hurt(t, d, o) { nz(d, t, 0.15, { f0: 4600, q: 1.2, v: 0.22, a: 0.004, kind: 'white' }); vox(d, t, 0.09, { type: 'rasp', f0: 1450 * o.p, f1: 980 * o.p, F: [[1800, 4, 2.8]], br: 0.4, jit: 0.06, v: 0.16, a: 0.003 }); },
      die(t, d, o) { nz(d, t, 0.92, { f0: 4400, f1: 1500, q: 1.1, v: 0.24, a: 0.02, kind: 'pink' }); thud(d, t + 0.55, 86, 0.36, 0.32); },
      state(t, d, o) { if (o.sub === 'fire') crackle(d, t, 0.5, 6, 0.1); else nz(d, t, 0.32, { f0: 4400, q: 1.3, v: 0.11, a: 0.07, kind: 'pink' }); },
    },
    // 石頭／傀儡／玄鰲：重岩磨擦＋碎石碰撞＋地震低鳴
    rumble: {
      cry(t, d, o) {
        const du = (o.one ? 0.38 : 0.74) * L(o);
        grind(d, t, du, o);
        if (o.sub === 'crystal') for (let i = 0; i < 4; i++) glassTink(d, t + 0.08 + i * 0.12, rnd(2800, 4600), 0.075, 0.65);
        if (o.sub === 'lava') { for (let i = 0; i < 4; i++) bubble(d, t + 0.08 + i * 0.14, rnd(75, 165), 0.22); nz(d, t + 0.26, 0.42, { type: 'highpass', f0: 2600, v: 0.07, a: 0.08, kind: 'white' }); }
        if (o.sub === 'echo' && !o.one) { grind(d, t + 0.32, du * 0.68, o, 0.2); grind(d, t + 0.64, du * 0.48, o, 0.1); }
        if (o.sub === 'water' && !o.one) splash(d, t + du * 0.58, 0.22);
      },
      atk(t, d, o) { thud(d, t, 78 * o.p, 0.46, 0.36); grind(d, t + 0.03, 0.26, o, 0.26); },
      hurt(t, d, o) { nz(d, t, 0.08, { type: 'highpass', f0: 1800, v: 0.28, a: 0.001, kind: 'crackle' }); for (let i = 0; i < 6; i++) stoneClack(d, t + 0.015 + Math.random() * 0.18, rnd(620, 1550), 0.14); if (o.sub === 'crystal') glassTink(d, t, 3400, 0.08, 0.5); },
      die(t, d, o) {
        for (let i = 0; i < 16; i++) stoneClack(d, t + Math.random() * 0.9, rnd(480, 1450), 0.16);
        nz(d, t, 0.95, { type: 'lowpass', f0: 760, f1: 120, v: 0.44, a: 0.04, kind: 'brown', drive: 'soft' }); thud(d, t + 0.5, 52, 0.62, 0.72);
        if (o.sub === 'crystal') for (let i = 0; i < 6; i++) glassTink(d, t + i * 0.09, rnd(2600, 4800), 0.065, 0.65);
      },
      state(t, d, o) {
        if (o.sub === 'lava') { for (let i = 0; i < 3; i++) bubble(d, t + i * 0.16, rnd(75, 155), 0.18); }
        else if (o.sub === 'crystal') glassTink(d, t, rnd(2800, 4200), 0.055, 0.7);
        else for (let i = 0; i < 5; i++) stoneClack(d, t + i * 0.07 + Math.random() * 0.04, rnd(560, 1350), 0.1);
      },
    },
    // 鬼魂：陰風嗚咽（共振氣息女聲／空洞幽吟，不再是純正弦飛碟音）
    wail: {
      cry(t, d, o) {
        const du = (o.one ? 0.55 : 1.18) * L(o), soft = o.sub === 'mist' || o.sub === 'soft';
        vox(d, t, du, { type: 'hollow', f0: 470 * o.p, fp: 690 * o.p, pt: 0.34, f1: 390 * o.p, F: VW.u, F1: VW.o, fs: 1.12, vib: [5.4, 0.028, 0.12], jit: 0.022, br: soft ? 0.9 : 0.52, v: soft ? 0.18 : 0.28, a: du * 0.2, hold: 0.45, wet: 0.78 });
        vox(d, t + 0.06, du * 0.95, { type: 'hollow', f0: 705 * o.p, fp: 1030 * o.p, pt: 0.34, f1: 585 * o.p, F: VW.i, vib: [5.9, 0.03, 0.16], br: 0.35, v: 0.08, a: du * 0.24, wet: 0.82 });
        nz(d, t, du, { f0: 980, f1: 1450, q: 2.2, v: soft ? 0.14 : 0.07, a: du * 0.26, kind: 'pink', wet: 0.62, jit: [160, 0.5] });
        if (o.sub === 'water') for (let i = 0; i < 3; i++) bubble(d, t + 0.18 + i * 0.22, rnd(850, 1450), 0.07);
        if (o.sub === 'blade') ring(d, t + 0.1, 2000 * o.p, 0.52, 0.045);
        if (o.sub === 'flag' && !o.one) flap(d, t, 4, 0.11, 0.12, 460);
        if (o.sub === 'wail' && !o.one) for (let i = 0; i < 4; i++) glassTink(d, t + 0.2 + i * 0.12, rnd(2600, 4800), 0.04, 0.72);
      },
      atk(t, d, o) { nz(d, t, 0.34, { f0: 760, f1: 2300, q: 1.8, v: 0.2, a: 0.08, kind: 'pink', wet: 0.48 }); vox(d, t + 0.04, 0.32, { type: 'hollow', f0: 680 * o.p, f1: 470 * o.p, F: VW.o, br: 0.55, vib: [6, 0.032, 0.06], v: 0.2, wet: 0.65 }); },
      hurt(t, d, o) { vox(d, t, 0.28, { type: 'hollow', f0: 880 * o.p, f1: 1260 * o.p, F: VW.i, br: 0.45, jit: 0.04, vib: [8.5, 0.04, 0.04], v: 0.24, wet: 0.58 }); },
      die(t, d, o) { vox(d, t, 1.65, { type: 'hollow', f0: 620 * o.p, f1: 175 * o.p, F: VW.o, F1: VW.u, br: 0.6, vib: [4.8, 0.032, 0.08], jit: 0.028, v: 0.26, a: 0.05, wet: 0.84 }); nz(d, t, 1.45, { f0: 1450, f1: 280, q: 2, v: 0.08, a: 0.1, kind: 'pink', wet: 0.65 }); },
      state(t, d, o) { vox(d, t, 1.25, { type: 'hollow', f0: 325 * o.p, f1: 290 * o.p, F: VW.u, br: 0.65, vib: [4, 0.025, 0.2], v: 0.14, a: 0.38, wet: 0.82 }); },
    },
    // 鬼火：幽焰呼呼搖曳＋空洞靈火低吟
    ghostfire: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 3); i++) nz(d, t + i * 0.12, 0.18, { f0: 680, f1: 1100, q: 1.1, v: 0.16, a: 0.04, kind: 'pink', jit: [160, 0.7] });
        crackle(d, t, 0.5, 5, 0.09);
        vox(d, t + 0.08, 0.68 * L(o), { type: 'hollow', f0: 380 * o.p, fp: 540 * o.p, pt: 0.4, f1: 340 * o.p, F: VW.u, br: 0.55, vib: [5, 0.025, 0.12], v: 0.15, a: 0.14, wet: 0.74 });
      },
      atk(t, d, o) { nz(d, t, 0.26, { f0: 480, f1: 1850, q: 1.1, v: 0.24, a: 0.05, kind: 'pink' }); crackle(d, t + 0.04, 0.2, 4, 0.11); },
      die(t, d, o) { nz(d, t, 0.52, { f0: 1450, f1: 200, q: 1, v: 0.18, a: 0.01, kind: 'pink' }); hum(d, t, 0.8, 320 * o.p, 0.065); },
      state(t, d, o) { nz(d, t, 0.2, { f0: 660, q: 1.1, v: 0.09, a: 0.05, kind: 'pink' }); crackle(d, t + 0.08, 0.3, 4, 0.07); },
    },
    // 火焰：猛火呼嘯＋真實木炭劈啪
    flame: {
      cry(t, d, o) {
        fireRoar(d, t, 0.58 * L(o), 0.22);
        if (o.sub === 'fox' && !o.one) vox(d, t + 0.3, 0.15, { type: 'rasp', f0: 860 * o.p, fp: 1280 * o.p, pt: 0.3, f1: 720 * o.p, F: VW.a, fs: 1.25, br: 0.35, jit: 0.04, v: 0.24 });
      },
      atk(t, d, o) { nz(d, t, 0.26, { f0: 380, f1: 1950, q: 0.85, v: 0.26, a: 0.04, kind: 'brown', jit: [180, 0.6] }); crackle(d, t + 0.04, 0.22, 6, 0.22); },
      hurt(t, d, o) { crackle(d, t, 0.14, 6, 0.26); nz(d, t, 0.12, { f0: 900, f1: 1800, q: 1, v: 0.14, a: 0.006, kind: 'pink' }); },
      die(t, d, o) { crackle(d, t, 0.62, 8, 0.18); nz(d, t, 0.62, { type: 'lowpass', f0: 1400, f1: 110, v: 0.24, a: 0.01, kind: 'brown' }); },
      state(t, d, o) { nz(d, t, 0.58, { type: 'lowpass', f0: 540, v: 0.11, a: 0.18, kind: 'brown', jit: [100, 0.5] }); crackle(d, t, 0.58, 7, 0.12); },
    },
    // 霞光精魄：清透風鈴晶響＋光塵細語
    shimmer: {
      cry(t, d, o) { [88, 91, 93, 96].slice(0, one(o, 4)).forEach((m, i) => ping(d, t + i * 0.08, Synth.hz(m) * o.p, 0.055, 0.55, 0.65)); nz(d, t, 0.52, { type: 'highpass', f0: 5400, v: 0.05, a: 0.12, kind: 'grain', wet: 0.55 }); },
      die(t, d, o) { [96, 93, 91, 88, 84].forEach((m, i) => ping(d, t + i * 0.1, Synth.hz(m) * o.p, 0.05, 0.65, 0.72)); },
      state(t, d, o) { ping(d, t, Synth.hz(91) * o.p, 0.035, 0.62, 0.72); },
    },
    // 屍體：喉嚨痰音滾動的低沉死靈呻吟
    groan: {
      cry(t, d, o) {
        const G1 = (x, p, du, v) => vox(d, x, du, { type: 'rasp', f0: 76 * p, fp: 90 * p, pt: 0.3, f1: 60 * p, F: VW.o, F1: VW.u, fs: 0.86, fs1: 0.78, subh: 0.68, drive: 'fierce', jit: 0.095, jitr: 0.75, shim: 0.42, br: 0.48, v, a: 0.1, wet: o.s > 1.3 ? 0.42 : 0.25, hold: 0.48 });
        const du = (o.one ? 0.48 : 0.94) * L(o);
        G1(t, o.p, du, 0.42);
        if (o.sub === 'crowd' && !o.one) { G1(t + 0.14, o.p * 0.84, du, 0.32); G1(t + 0.3, o.p * 1.14, du * 0.9, 0.28); }
      },
      atk(t, d, o) { vox(d, t, 0.28, { type: 'rasp', f0: 94 * o.p, f1: 72 * o.p, F: VW.a, F1: VW.o, fs: 0.78, subh: 0.6, drive: 'fierce', jit: 0.09, shim: 0.38, br: 0.48, v: 0.4, a: 0.018 }); nz(d, t + 0.04, 0.16, { f0: 560, f1: 1450, q: 1, v: 0.14, a: 0.04, kind: 'pink' }); },
      hurt(t, d, o) { vox(d, t, 0.22, { type: 'rasp', f0: 108 * o.p, f1: 82 * o.p, F: VW.e, fs: 0.8, subh: 0.55, drive: 'fierce', jit: 0.085, br: 0.44, v: 0.4, a: 0.01 }); },
      die(t, d, o) { vox(d, t, 1.25, { type: 'rasp', f0: 90 * o.p, f1: 42 * o.p, F: VW.o, F1: VW.u, fs: 0.84, fs1: 0.68, subh: 0.7, drive: 'soft', jit: 0.1, shim: 0.45, br: 0.54, v: 0.42, a: 0.04, wet: 0.35 }); thud(d, t + 0.92, 76, 0.42, 0.36); },
      state(t, d, o) { vox(d, t, 0.74, { type: 'rasp', f0: 70 * o.p, f1: 62 * o.p, F: VW.u, fs: 0.88, subh: 0.58, drive: 'soft', jit: 0.08, shim: 0.35, br: 0.46, v: 0.26, a: 0.18, wet: 0.34 }); },
    },
    // 骷髏：真實中空乾骨喀啦喀啦（物理模態骨音）
    rattle: {
      cry(t, d, o) {
        let x = t;
        for (let i = 0; i < one(o, 12); i++) { boneKnock(d, x, rnd(880, 1750) * o.p, 0.14); x += rnd(0.022, 0.048); }
        boneKnock(d, x + 0.055, 620 * o.p, 0.22); boneKnock(d, x + 0.135, 650 * o.p, 0.22);
        if (o.sub === 'chain') for (let i = 0; i < 4; i++) modal(d, t + 0.04 + i * 0.075, [[1850, 24, 1], [4100, 20, 0.75]], 0.16, 0.25, 0.003);
        if (o.sub === 'armor') clang(d, t, 680 * o.p, 0.26, 0.055, 0.24, [1, 2.4, 3.7]);
        if (o.sub === 'water' && !o.one) for (let i = 0; i < 3; i++) bubble(d, t + 0.24 + i * 0.2, rnd(850, 1450), 0.07);
      },
      atk(t, d, o) { for (let i = 0; i < 5; i++) boneKnock(d, t + i * 0.028, rnd(900, 1750), 0.14); nz(d, t + 0.04, 0.15, { f0: 680, f1: 2200, q: 1.4, v: 0.16, a: 0.04, kind: 'pink' }); },
      hurt(t, d, o) { for (let i = 0; i < 5; i++) boneKnock(d, t + i * 0.024, rnd(980, 1850), 0.15); },
      die(t, d, o) { let x = t; for (let i = 0; i < 20; i++) { boneKnock(d, x, (1750 - i * 48) * rnd(0.86, 1.12), 0.14); x += 0.02 + i * 0.004; } thud(d, x, 96, 0.36, 0.26); },
      state(t, d, o) { for (let i = 0; i < 4; i++) boneKnock(d, t + i * 0.05, rnd(950, 1650), 0.1); },
    },
    // 樹精、古藤：真實黏滑木質嘎吱＋枝葉沙沙＋中空竹敲
    creak: {
      cry(t, d, o) {
        const du = (o.one ? 0.36 : 0.74) * L(o);
        stickSlip(d, t, du, o, 0.34);
        nz(d, t, du, { type: 'bandpass', f0: 3600, q: 1.0, v: 0.13, a: 0.08, kind: 'grain', rate: 0.75 });
        if (o.sub === 'bamboo') [680, 820, 960].forEach((f, i) => woodKnock(d, t + 0.09 + i * 0.12, f * o.p, 0.22));
        if (o.sub === 'peach' && !o.one) ping(d, t + 0.3, Synth.hz(86) * o.p, 0.045, 0.85, 0.65);
      },
      atk(t, d, o) { Sfx.whoosh(d, t, 0.2, 420, 2400, 0.22, 1.3); nz(d, t + 0.04, 0.3, { type: 'bandpass', f0: 3600, q: 1.0, v: 0.14, a: 0.03, kind: 'grain' }); },
      hurt(t, d, o) { woodKnock(d, t, 560 * o.p, 0.32); nz(d, t, 0.08, { type: 'highpass', f0: 1600, v: 0.26, a: 0.001, kind: 'crackle' }); nz(d, t, 0.24, { type: 'bandpass', f0: 3600, q: 1.0, v: 0.11, a: 0.02, kind: 'grain' }); },
      die(t, d, o) { stickSlip(d, t, 1.05, o, 0.36); nz(d, t + 0.75, 0.62, { type: 'lowpass', f0: 2100, f1: 180, v: 0.36, a: 0.01, kind: 'brown' }); thud(d, t + 0.82, 68, 0.44, 0.42); },
      state(t, d, o) { nz(d, t, 0.62, { type: 'bandpass', f0: 3600, q: 0.9, v: 0.24, a: 0.1, kind: 'grain', rate: 0.72 }); },
    },
    // 雲靈：多層掠空山風（粉紅＋棕噪風嘯，帶微弱風哨共振）
    wind: {
      cry(t, d, o) {
        const du = (o.one ? 0.62 : 1.35) * L(o);
        nz(d, t, du, { f0: 280, f1: 1350, sw: du * 0.48, q: 2.8, v: 0.3, a: du * 0.32, kind: 'pink', wet: 0.55, jit: [180, 0.55] });
        nz(d, t + 0.06, du * 0.9, { f0: 880 * o.p, f1: 1450 * o.p, sw: du * 0.45, q: 7.5, v: 0.11, a: du * 0.3, kind: 'pink', wet: 0.6 });
        nz(d, t, du, { type: 'lowpass', f0: 260, v: 0.18, a: du * 0.35, kind: 'brown' });
      },
      atk(t, d, o) { Sfx.whoosh(d, t, 0.36, 300, 2100, 0.32, 1.4); },
      die(t, d, o) { nz(d, t, 1.6, { f0: 1250, f1: 180, q: 2.8, v: 0.28, a: 0.1, kind: 'pink', wet: 0.65 }); },
      state(t, d, o) { nz(d, t, 1.05, { f0: 480, f1: 860, q: 3.0, v: 0.14, a: 0.38, kind: 'pink', wet: 0.55, jit: [110, 0.45] }); },
    },
    // 鼓魂：厚實戰鼓咚咚
    drum: {
      cry(t, d, o) { const T = Synth.inst.taiko; [0, 0.2, 0.36].slice(0, one(o, 3)).forEach((x, i) => T(t + x, 0.8 + i * 0.1, d)); },
      atk(t, d, o) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.1, 0.8, d); },
      hurt(t, d, o) { thud(d, t, 128, 0.42, 0.22); for (let i = 0; i < 4; i++) woodKnock(d, t + i * 0.022, rnd(850, 1150), 0.14); },
      die(t, d, o) { const T = Synth.inst.taiko; for (let i = 0; i < 6; i++) T(t + i * (0.1 + i * 0.04), 0.9 - i * 0.13, d); nz(d, t + 1.2, 0.2, { f0: 1200, q: 2, v: 0.2, a: 0.001, kind: 'pink' }); },
      state(t, d, o) { Synth.inst.taiko(t, 0.5, d); },
    },
    // 鐘：莊嚴青銅古鐘（帶撞木悶響、低八度餘韻與雙音拍頻）
    bell: {
      cry(t, d, o) {
        if (o.sub === 'small') { bellR(d, t, 880 * o.p, 1.05 * L(o), 0.105); if (!o.one) grind(d, t + 0.2, 0.4, o, 0.2); return; }
        bellR(d, t, 196 * o.p, (o.one ? 1.25 : 2.7) * L(o), 0.22); tn(d, t, 2.5, { f0: 98 * o.p, v: 0.13, a: 0.02, wet: 0.55 });
      },
      atk(t, d, o) { bellR(d, t, (o.sub === 'small' ? 990 : 262) * o.p, 0.82, 0.14, 0.52); thud(d, t, 118, 0.3, 0.22); },
      hurt(t, d, o) { clang(d, t, 330 * o.p, 0.44, 0.125, 0.42, [1, 2.13, 2.97, 4.6]); nz(d, t, 0.1, { type: 'highpass', f0: 2400, v: 0.18, a: 0.001, kind: 'white' }); },
      die(t, d, o) { bellR(d, t, (o.sub === 'small' ? 660 : 147) * o.p, 3.0, 0.2, 0.72); nz(d, t + 0.35, 0.32, { type: 'highpass', f0: 1900, v: 0.2, a: 0.001, kind: 'crackle' }); },
      state(t, d, o) { hum(d, t, 1.4, (o.sub === 'small' ? 440 : 196) * o.p, 0.075); },
    },
    // 劍：清越龍吟鋼刃共鳴＋抽鞘刮擦
    blade: {
      cry(t, d, o) {
        nz(d, t, 0.09, { f0: 3600, f1: 5800, q: 4.5, v: 0.12, a: 0.015, kind: 'white' });
        ring(d, t + 0.02, 1700 * o.p, 0.95 * L(o), o.sub === 'small' ? 0.08 : 0.12);
        if (o.sub === 'wheel' && !o.one) { ring(d, t + 0.18, 1900 * o.p, 0.72, 0.1); ring(d, t + 0.33, 1500 * o.p, 0.72, 0.1); am(d, t, 0.9, { noise: true, kind: 'pink', f: 2400, ft: 'bandpass', q: 2, rate: 14, v: 0.11 }); }
        if (o.s > 1.3) hum(d, t, 1.25, 220 * o.p, 0.085);
      },
      atk(t, d, o) { ring(d, t + 0.04, 2000 * o.p, 0.42, 0.075); },
      hurt(t, d, o) { clang(d, t, 1400 * o.p, 0.32, 0.1, 0.34, [1, 1.41, 2.3, 3.3]); },
      die(t, d, o) { ring(d, t, 1600 * o.p, 1.65, 0.1, 0.72); for (let i = 0; i < 3; i++) clang(d, t + 0.58 + i * 0.12, rnd(1800, 2600), 0.22, 0.055, 0.35, [1, 2.7]); },
      state(t, d, o) { ring(d, t, 1700 * o.p, 0.92, 0.038, 0.72); },
    },
    // 劍心魔：低沉陰冷氣聲冷笑＋幽幽劍鳴
    demon: {
      cry(t, d, o) {
        [116, 128, 146].slice(0, one(o, 3)).forEach((f, i) => vox(d, t + i * 0.19, 0.16, { type: 'glottal', f0: f * o.p, f1: f * 0.84 * o.p, F: VW.a, F1: VW.e, fs: 0.9, subh: 0.32, drive: 'soft', jit: 0.04, br: 0.42, puff: 0.14, puffF: 1500, v: 0.4, a: 0.008, wet: 0.42 }));
        ring(d, t + 0.1, 1480 * o.p, 0.95, 0.06, 0.65);
      },
      atk(t, d, o) { vox(d, t, 0.19, { type: 'rasp', f0: 138 * o.p, f1: 106 * o.p, F: VW.a, fs: 0.9, subh: 0.38, drive: 'soft', jit: 0.05, br: 0.4, puff: 0.14, v: 0.4, wet: 0.35 }); },
      die(t, d, o) { vox(d, t, 1.05, { type: 'rasp', f0: 196 * o.p, f1: 68 * o.p, F: VW.a, F1: VW.o, fs: 0.9, subh: 0.45, drive: 'soft', jit: 0.055, vib: [6.5, 0.035, 0.1], br: 0.45, v: 0.4, wet: 0.55 }); ring(d, t + 0.3, 1300, 1.25, 0.08, 0.72); },
    },
    // 人（將軍、守衛、比武對手）：中氣十足的武林「喝！／哈！」（自然聲帶＋吐氣起音＋開口共振）
    shout: {
      cry(t, d, o) {
        const b = o.kid ? 325 : o.fem ? 285 : 158, p = o.p * (o.undead ? 0.84 : 1);
        vox(d, t, 0.27 * L(o), { type: o.undead ? 'rasp' : 'glottal', f0: b * p, fp: b * 1.22 * p, pt: 0.22, f1: b * 0.84 * p, F: VW.a, F1: VW.e, fs: o.fem || o.kid ? 1.14 : 0.98, subh: o.undead ? 0.48 : 0.12, drive: 'soft', jit: o.undead ? 0.06 : 0.025, br: 0.3, puff: 0.18, puffF: o.fem ? 2100 : 1400, v: 0.46, a: 0.008, hold: 0.42, wet: o.undead ? 0.45 : 0.18 });
        if (o.sub === 'armor') clang(d, t + 0.02, 700 * o.p, 0.26, 0.055, 0.22, [1, 2.4, 3.7]);
        if (o.sub === 'undead' && !o.one) Synth.inst.taiko(t + 0.3, 0.8, d);
      },
      atk(t, d, o) { const b = o.kid ? 335 : o.fem ? 295 : 168; vox(d, t, 0.18, { type: o.undead ? 'rasp' : 'glottal', f0: b * o.p, fp: b * 1.16 * o.p, pt: 0.26, f1: b * 0.88 * o.p, F: VW.a, fs: o.fem || o.kid ? 1.14 : 0.98, subh: o.undead ? 0.42 : 0.1, drive: 'soft', jit: 0.03, br: 0.32, puff: 0.16, v: 0.44, a: 0.006, wet: o.undead ? 0.38 : 0.14 }); },
      hurt(t, d, o) { const b = o.kid ? 355 : o.fem ? 315 : 178; vox(d, t, 0.18, { type: 'glottal', f0: b * o.p, f1: b * 0.78 * o.p, F: VW.e, F1: VW.o, fs: o.fem || o.kid ? 1.14 : 0.98, jit: 0.04, br: 0.36, puff: 0.14, v: 0.4, a: 0.006 }); },
      die(t, d, o) { const b = o.kid ? 325 : o.fem ? 285 : 158; vox(d, t, 0.72, { type: o.undead ? 'rasp' : 'glottal', f0: b * 1.08 * o.p, f1: b * 0.58 * o.p, F: VW.a, F1: VW.u, fs: o.fem || o.kid ? 1.14 : 0.98, fs1: 0.82, subh: o.undead ? 0.5 : 0.15, jit: 0.035, vib: [6, 0.02, 0.12], br: 0.34, v: 0.4, a: 0.01, wet: o.undead ? 0.48 : 0.2 }); },
    },
    // 戰馬：真實戰馬長嘶（高鼻音顫音滑落）＋濕潤打響鼻＋清脆硬蹄踏地
    neigh: {
      cry(t, d, o) {
        vox(d, t, 0.96 * (o.one ? 0.52 : 1) * L(o), { type: 'reed', f0: 780 * o.p, fp: 1060 * o.p, pt: 0.14, f1: 430 * o.p, vib: [15, 0.055, 0.08], jit: 0.035, jitr: 1.1, F: [[1020, 3.8, 3.8], [2180, 5.2, 2.2], [3500, 7, 0.9]], F1: [[680, 3.8, 3.6], [1480, 5.2, 1.8], [2600, 7, 0.6]], drive: 'soft', br: 0.32, v: 0.34, a: 0.018, wet: o.undead ? 0.45 : 0.2 });
        if (!o.one) {
          am(d, t + 0.96, 0.22, { noise: true, kind: 'pink', f: 680, rate: 26, v: 0.24, depth: 0.85 });
          thud(d, t + 1.12, 112, 0.32, 0.1); stoneClack(d, t + 1.12, 920, 0.22);
          thud(d, t + 1.29, 102, 0.32, 0.1); stoneClack(d, t + 1.29, 860, 0.2);
        }
      },
      atk(t, d, o) {
        for (let i = 0; i < 4; i++) { const x = t + i * 0.072; thud(d, x, 110, 0.3, 0.09); stoneClack(d, x, rnd(820, 1080), 0.2); }
        am(d, t + 0.2, 0.16, { noise: true, kind: 'pink', f: 760, rate: 26, v: 0.22, depth: 0.85 });
      },
      state(t, d, o) { am(d, t, 0.22, { noise: true, kind: 'pink', f: 660, rate: 25, v: 0.18, depth: 0.85 }); thud(d, t + 0.3, 102, 0.24, 0.1); stoneClack(d, t + 0.3, 880, 0.16); },
    },
    // 玉兔：輕柔氣息小吱＋後腳重踏＋石杵搗藥咚咚
    rabbit: {
      cry(t, d, o) {
        vox(d, t, 0.078, { type: 'glottal', f0: 1850 * o.p, fp: 2350 * o.p, pt: 0.45, f1: 2050 * o.p, F: [[2100, 4.5, 3.0], [3900, 6, 1.0]], br: 0.38, jit: 0.03, v: 0.2, a: 0.005 });
        if (!o.one) { thud(d, t + 0.16, 128, 0.34, 0.09); thud(d, t + 0.3, 126, 0.34, 0.09); }
      },
      atk(t, d, o) { thud(d, t, 138, 0.36, 0.09); vox(d, t + 0.05, 0.068, { type: 'glottal', f0: 2100 * o.p, fp: 2550 * o.p, pt: 0.45, f1: 2200 * o.p, F: [[2300, 4.5, 2.8]], br: 0.35, v: 0.18 }); },
      hurt(t, d, o) { vox(d, t, 0.17, { type: 'glottal', f0: 2500 * o.p, f1: 1750 * o.p, F: [[2400, 4.5, 3.0]], br: 0.38, jit: 0.045, v: 0.22, a: 0.004 }); },
      die(t, d, o) { vox(d, t, 0.45, { type: 'glottal', f0: 2300 * o.p, f1: 860 * o.p, F: [[2200, 5, 3.0]], fs1: 0.6, br: 0.35, jit: 0.035, v: 0.2, a: 0.005 }); },
      state(t, d, o) { stoneClack(d, t, 520, 0.22); thud(d, t, 145, 0.18, 0.07); stoneClack(d, t + 0.36, 500, 0.22); thud(d, t + 0.36, 140, 0.18, 0.07); },
    },
    // 狸：圓潤肚皮鼓咚咚＋俏皮氣聲咯咯笑
    tanuki: {
      cry(t, d, o) {
        Sfx.thump(d, t, 126 * o.p, 68 * o.p, 0.2, 0.42);
        if (!o.one) Sfx.thump(d, t + 0.2, 122 * o.p, 66 * o.p, 0.2, 0.42);
        for (let i = 0; i < one(o, 3); i++) vox(d, t + 0.41 + i * 0.095, 0.072, { type: 'glottal', f0: 370 * o.p, fp: 410 * o.p, pt: 0.3, f1: 325 * o.p, F: VW.o, fs: 1.12, br: 0.28, puff: 0.1, v: 0.32, a: 0.006 });
      },
      atk(t, d, o) { Sfx.thump(d, t, 132 * o.p, 68 * o.p, 0.2, 0.44); nz(d, t + 0.1, 0.25, { type: 'lowpass', f0: 1450, f1: 380, v: 0.2, a: 0.02, kind: 'pink' }); },
      die(t, d, o) { nz(d, t, 0.45, { type: 'lowpass', f0: 1900, f1: 280, v: 0.26, a: 0.02, kind: 'pink' }); vox(d, t + 0.1, 0.52, { type: 'glottal', f0: 680 * o.p, f1: 310 * o.p, F: VW.u, fs: 1.25, br: 0.28, v: 0.3 }); },
      state(t, d, o) { Sfx.thump(d, t, 122 * o.p, 68 * o.p, 0.2, 0.32); },
    },
    // 鏡妖：清脆薄玻璃碎響＋空幽酒杯共鳴
    glass: {
      cry(t, d, o) {
        for (let i = 0; i < one(o, 6); i++) glassTink(d, t + Math.random() * 0.36, rnd(2800, 6400), 0.065, 0.55);
        nz(d, t, 0.2, { type: 'highpass', f0: 5400, v: 0.06, a: 0.015, kind: 'crackle' });
        if ((o.sub === 'wail' || o.sub === 'void') && !o.one) vox(d, t + 0.1, 1.25 * L(o), { type: 'hollow', f0: 330 * o.p, fp: 440 * o.p, pt: 0.36, f1: 275 * o.p, F: VW.u, br: 0.4, vib: [5, 0.025, 0.14], v: 0.14, a: 0.2, wet: o.sub === 'void' ? 0.88 : 0.74 });
      },
      atk(t, d, o) { nz(d, t, 0.15, { type: 'highpass', f0: 3800, v: 0.15, a: 0.015, kind: 'crackle' }); for (let i = 0; i < 4; i++) glassTink(d, t + 0.04 + i * 0.038, rnd(3200, 6500), 0.065, 0.45); },
      hurt(t, d, o) { nz(d, t, 0.06, { type: 'highpass', f0: 3000, v: 0.34, a: 0.001, kind: 'crackle' }); for (let i = 0; i < 5; i++) glassTink(d, t + i * 0.026, rnd(3000, 6200), 0.12, 0.45); },
      die(t, d, o) { if (Sfx.lib.mirror_break) Sfx.lib.mirror_break(t, d); for (let i = 0; i < 8; i++) glassTink(d, t + 0.1 + i * 0.07, rnd(2600, 6800), 0.08, 0.55); },
      state(t, d, o) { glassTink(d, t, rnd(3200, 5600), 0.11, 0.72); glassTink(d, t + 0.11, rnd(3800, 6200), 0.08, 0.72); },
    },
    // 無面伶影：清脆花梨木梆子＋空靈幽怨京劇戲腔
    mask: {
      cry(t, d, o) {
        woodKnock(d, t, 2250, 0.26); woodKnock(d, t + 0.09, 2250, 0.23);
        vox(d, t + 0.15, (o.one ? 0.42 : 0.94) * L(o), { type: 'reed', f0: 610 * o.p, fp: 940 * o.p, pt: 0.3, f1: 745 * o.p, vib: [6.2, 0.026, 0.16], jit: 0.015, F: VW.i, F1: VW.e, br: 0.16, v: 0.28, a: 0.03, wet: 0.48, hold: 0.58 });
      },
      atk(t, d, o) { woodKnock(d, t, 2250, 0.26); woodKnock(d, t + 0.08, 2250, 0.22); Sfx.whoosh(d, t + 0.04, 0.22, 620, 2100, 0.16, 1.2); },
      hurt(t, d, o) { vox(d, t, 0.2, { type: 'reed', f0: 980 * o.p, f1: 760 * o.p, F: VW.i, br: 0.2, jit: 0.03, v: 0.26 }); },
      die(t, d, o) { vox(d, t, 0.94, { type: 'reed', f0: 880 * o.p, f1: 365 * o.p, vib: [5.8, 0.028, 0.12], F: VW.i, F1: VW.u, br: 0.2, v: 0.28, wet: 0.55 }); woodKnock(d, t + 0.95, 2100, 0.24); },
      state(t, d, o) { woodKnock(d, t, 2250, 0.2); woodKnock(d, t + 0.09, 2250, 0.18); },
    },
    // 擺渡人：實木搖槳黏滑嘎吱＋暗河水聲＋霧中低幽嗚咽
    ferry: {
      cry(t, d, o) {
        stickSlip(d, t, 0.42, o, 0.3);
        nz(d, t + 0.2, 0.52, { type: 'lowpass', f0: 860, f1: 360, v: 0.16, a: 0.12, kind: 'pink' });
        for (let i = 0; i < 3; i++) bubble(d, t + 0.28 + i * 0.14, rnd(320, 680), 0.06);
        if (!o.one) vox(d, t + 0.3, 1.15 * L(o), { type: 'hollow', f0: 255 * o.p, fp: 325 * o.p, pt: 0.38, f1: 215 * o.p, F: VW.u, br: 0.55, vib: [4.8, 0.025, 0.18], v: 0.16, a: 0.22, wet: 0.78 });
      },
      atk(t, d, o) { Sfx.whoosh(d, t, 0.25, 250, 1250, 0.25, 1); splash(d, t + 0.17, 0.18, 0.65); },
      die(t, d, o) { vox(d, t, 1.65, { type: 'hollow', f0: 320 * o.p, f1: 118 * o.p, F: VW.o, F1: VW.u, br: 0.55, vib: [4.8, 0.028, 0.12], v: 0.22, a: 0.05, wet: 0.82 }); splash(d, t + 0.98, 0.22); },
      state(t, d, o) { nz(d, t, 0.62, { type: 'lowpass', f0: 760, v: 0.12, a: 0.2, kind: 'pink' }); bubble(d, t + 0.24, 420, 0.05); },
    },
    // 砂衛、司歲：細密流砂顆粒＋遠古時空低鳴＋沙漏滴答
    sand: {
      cry(t, d, o) {
        const du = (o.one ? 0.42 : 0.94) * L(o);
        nz(d, t, du, { type: 'highpass', f0: 3600, v: 0.16, a: du * 0.14, kind: 'grain', rate: 0.72 });
        nz(d, t, du, { type: 'bandpass', f0: 2600, q: 1.0, v: 0.09, a: du * 0.16, kind: 'pink' });
        hum(d, t, du, 108 * o.p, 0.12, 0.55); woodKnock(d, t + du * 0.78, 1950 * o.p, 0.14);
        if (o.sub === 'keeper' && !o.one) bellR(d, t + 0.3, 523 * o.p, 1.65, 0.075);
      },
      atk(t, d, o) { nz(d, t, 0.32, { f0: 2400, f1: 6800, q: 1.0, v: 0.22, a: 0.04, kind: 'grain', rate: 0.85 }); nz(d, t, 0.28, { f0: 1800, f1: 4200, q: 1.2, v: 0.12, a: 0.04, kind: 'pink' }); },
      die(t, d, o) { nz(d, t, 1.6, { type: 'highpass', f0: 4200, f1: 1200, v: 0.18, a: 0.05, kind: 'grain', rate: 0.65 }); tn(d, t, 1.6, { type: 'hollow', f0: 108 * o.p, f1: 52 * o.p, v: 0.13, a: 0.1, wet: 0.65 }); },
      state(t, d, o) { nz(d, t, 0.72, { type: 'highpass', f0: 4200, v: 0.09, a: 0.18, kind: 'grain', rate: 0.7 }); woodKnock(d, t + 0.48, 1950 * o.p, 0.1); },
    },
  };
  VOX.squeak.charge = (t, d, o) => { for (let i = 0; i < 5; i++) { const f = (2500 + i * 210) * o.p; vox(d, t + i * 0.072, 0.06, { type: 'rasp', f0: f, fp: f * 1.2, pt: 0.4, f1: f * 0.95, F: [[f, 5, 2.8]], br: 0.35, jit: 0.04, v: 0.2 }); } };
  VOX.gear.charge = (t, d, o) => { ratchet(d, t, o, 14, 0.058, 0.92); nz(d, t, 0.92, { f0: 360 * o.p, f1: 1650 * o.p, q: 2.0, v: 0.14, a: 0.58, kind: 'pink' }); tn(d, t, 0.9, { type: 'rasp', f0: 58 * o.p, f1: 195 * o.p, v: 0.08, lp: 650, a: 0.6, drive: 'soft' }); };
  VOX.clock.charge = (t, d, o) => { for (let i = 0; i < 8; i++) woodKnock(d, t + i * (0.14 - i * 0.01), (i % 2 ? 1320 : 1860) * o.p, 0.15); };
  VOX.bell.charge = (t, d, o) => { hum(d, t, 1.0, 196 * o.p, 0.12); tn(d, t, 1.0, { type: 'hollow', f0: 392 * o.p, f1: 588 * o.p, v: 0.055, a: 0.78, wet: 0.55 }); };
  VOX.drum.charge = (t, d, o) => { const T = Synth.inst.taiko; for (let i = 0; i < 6; i++) T(t + i * (0.18 - i * 0.022), 0.5 + i * 0.1, d); };
  VOX.blade.charge = (t, d, o) => { tn(d, t, 1.0, { type: 'hollow', f0: 580 * o.p, f1: 2350 * o.p, v: 0.06, a: 0.78, wet: 0.55 }); ring(d, t + 0.85, 2350 * o.p, 0.62, 0.085); };
  VOX.sand.charge = (t, d, o) => { nz(d, t, 1.0, { f0: 1600, f1: 6800, q: 1.0, v: 0.18, a: 0.78, kind: 'grain', rate: 0.75 }); hum(d, t, 1.0, 108 * o.p, 0.12); };
  VOX.glass.charge = (t, d, o) => { for (let i = 0; i < 8; i++) glassTink(d, t + i * 0.1, 2600 + i * 420, 0.055, 0.62); };
  VOX.whale.charge = (t, d, o) => { vox(d, t, 1.15, { type: 'glottal', f0: 78 * o.p, f1: 195 * o.p, F: [[200, 4.5, 3.8], [460, 5.5, 1.8]], br: 0.15, v: 0.3, a: 0.75, wet: 0.68 }); };
  VOX.wind.charge = (t, d, o) => { nz(d, t, 1.0, { f0: 200, f1: 2200, q: 2.4, v: 0.3, a: 0.82, kind: 'pink', wet: 0.45, jit: [220, 0.6] }); };

  // ============================================================
  //  出手的聲音（跟著 v39mfx 的 16 種攻擊動作）
  // ============================================================
  const W = (d, t, dur, f0, f1, v, q) => Sfx.whoosh(d, t, dur, f0, f1, v, q);
  const STYLE = {
    claw(t, d, o) {
      W(d, t, 0.11, 720, 2800, 0.14 * o.s, 1.6);
      for (let i = 0; i < 3; i++) {
        nz(d, t + i * 0.044, 0.055, { type: 'bandpass', f0: 3200 + i * 500, f1: 6200, q: 1.6, v: 0.2 * o.s, a: 0.002, kind: 'white' });
        nz(d, t + i * 0.044, 0.025, { type: 'highpass', f0: 4200, v: 0.14 * o.s, a: 0.001, kind: 'crackle' });
      }
    },
    bite(t, d, o) {
      W(d, t, 0.08, 480, 1450, 0.11);
      boneKnock(d, t + 0.058, 1280, 0.24 * o.s);
      Sfx.thump(d, t + 0.058, 185, 74, 0.075, 0.34 * o.s);
      nz(d, t + 0.06, 0.06, { f0: 1350, q: 1.8, v: 0.24 * o.s, a: 0.001, kind: 'pink' });
      boneKnock(d, t + 0.135, 1120, 0.16 * o.s);
      Sfx.thump(d, t + 0.135, 155, 65, 0.055, 0.22 * o.s);
    },
    slam(t, d, o) { W(d, t, 0.12, 240, 860, 0.17); thud(d, t + 0.1, 90 / Math.sqrt(o.s), 0.52 * o.s, 0.42); nz(d, t + 0.1, 0.32, { type: 'lowpass', f0: 880, f1: 180, v: 0.3 * o.s, a: 0.002, kind: 'brown', drive: 'soft' }); },
    sting(t, d, o) { W(d, t, 0.07, 2600, 6800, 0.14, 3.2); click(d, t + 0.068, 4800, 0.28 * o.s, 10); nz(d, t + 0.075, 0.11, { type: 'highpass', f0: 4200, v: 0.08, kind: 'pink' }); },
    spit(t, d, o) { nz(d, t, 0.12, { type: 'lowpass', f0: 1750, f1: 580, v: 0.2, a: 0.01, kind: 'pink' }); bubble(d, t + 0.045, 480, 0.09); nz(d, t + 0.17, 0.11, { f0: 920, q: 1.5, v: 0.24 * o.s, a: 0.002, kind: 'pink' }); bubble(d, t + 0.19, 680, 0.09); bubble(d, t + 0.22, 920, 0.07); },
    spell(t, d, o) { tn(d, t, 0.32, { type: 'hollow', f0: 580, f1: 1240, v: 0.095, a: 0.02, fm: [2.5, 0.9, 0.1], wet: 0.45 }); for (let i = 0; i < 3; i++) glassTink(d, t + 0.11 + i * 0.05, rnd(2400, 3800), 0.06, 0.45); nz(d, t + 0.21, 0.13, { f0: 2000, q: 1.1, v: 0.16 * o.s, a: 0.002, kind: 'pink' }); },
    slash(t, d, o) { W(d, t, 0.13, 1000, 4600, 0.24 * o.s, 2); clang(d, t + 0.1, 1520, 0.18, 0.065, 0.24, [1, 2.7, 4.3]); },
    sweep(t, d, o) { W(d, t, 0.28, 280, 1750, 0.28 * o.s, 1); thud(d, t + 0.2, 138, 0.26 * o.s, 0.16); },
    peck(t, d, o) { for (let i = 0; i < 3; i++) woodKnock(d, t + i * 0.058, rnd(1650, 1950), 0.24 * o.s); },
    rush(t, d, o) { for (let i = 0; i < 4; i++) { thud(d, t + i * 0.055, 118, 0.19, 0.06); stoneClack(d, t + i * 0.055, rnd(720, 1020), 0.11); } W(d, t + 0.05, 0.16, 280, 1350, 0.2); thud(d, t + 0.22, 82, 0.48 * o.s, 0.32); },
    tail(t, d, o) { W(d, t, 0.1, 580, 3100, 0.2, 1.5); nz(d, t + 0.1, 0.022, { type: 'highpass', f0: 2500, v: 0.44 * o.s, a: 0.0006, kind: 'white', drive: 'soft' }); thud(d, t + 0.11, 148, 0.24 * o.s, 0.12); },
    vine(t, d, o) { W(d, t, 0.15, 380, 2600, 0.2, 1.4); nz(d, t + 0.04, 0.28, { type: 'bandpass', f0: 3600, q: 1.0, v: 0.14, a: 0.02, kind: 'grain' }); nz(d, t + 0.16, 0.026, { type: 'highpass', f0: 2100, v: 0.3 * o.s, a: 0.0008, kind: 'white' }); },
    wave(t, d, o) { nz(d, t, 0.32, { type: 'lowpass', f0: 260, f1: 680, v: 0.24, a: 0.14, kind: 'brown' }); splash(d, t + 0.11, 0.32 * o.s, 1); },
    breath(t, d, o) {
      const fire = o.fire;
      nz(d, t, 0.62, { f0: fire ? 650 : 1450, f1: fire ? 1450 : 3200, q: 0.85, v: 0.28 * o.s, a: 0.09, kind: fire ? 'brown' : 'pink', jit: [220, 0.65] });
      if (fire) crackle(d, t + 0.08, 0.52, 10, 0.2);
      else for (let i = 0; i < 5; i++) glassTink(d, t + 0.08 + i * 0.09, rnd(3000, 5200), 0.05, 0.55);
    },
    sword(t, d, o) { W(d, t, 0.15, 900, 5200, 0.26 * o.s, 2.2); clang(d, t + 0.11, 2100, 0.32, 0.09, 0.38, [1, 1.5, 2.76, 4.1]); },
    beam(t, d, o) { tn(d, t, 0.38, { type: 'reed', f0: 980, f1: 310, v: 0.075, lp: 2800, wet: 0.4, jit: [0.03, 0.9] }); hum(d, t, 0.42, 215, 0.085, 0.35); nz(d, t + 0.26, 0.12, { f0: 1850, q: 1.1, v: 0.22 * o.s, a: 0.002, kind: 'pink' }); },
  };

  // ============================================================
  //  頭目特性、妖物技能
  // ============================================================
  const AOE = {
    fire(t, d) { fireRoar(d, t, 0.95, 0.36); thud(d, t + 0.14, 68, 0.42, 0.52); },
    meteor(t, d) { nz(d, t, 0.6, { f0: 3200, f1: 540, q: 1.8, v: 0.18, a: 0.36, kind: 'pink' }); nz(d, t, 0.6, { type: 'lowpass', f0: 620, f1: 180, v: 0.24, a: 0.3, kind: 'brown' }); thud(d, t + 0.6, 54, 0.72, 0.82); nz(d, t + 0.6, 0.65, { type: 'lowpass', f0: 2200, f1: 160, v: 0.44, a: 0.002, wet: 0.42, kind: 'brown', drive: 'soft' }); for (let i = 0; i < 6; i++) stoneClack(d, t + 0.64 + Math.random() * 0.32, rnd(520, 1400), 0.16); },
    miasma(t, d) { nz(d, t, 1.0, { type: 'bandpass', f0: 2400, f1: 1100, q: 1.0, v: 0.18, a: 0.28, kind: 'pink', jit: [220, 0.55] }); for (let i = 0; i < 7; i++) bubble(d, t + 0.08 + i * 0.11, rnd(190, 480), 0.13); },
    spirit(t, d) { nz(d, t, 0.82, { f0: 580, f1: 2500, q: 2, v: 0.26, a: 0.28, kind: 'pink', wet: 0.62 }); for (let i = 0; i < 5; i++) ping(d, t + 0.28 + i * 0.075, rnd(2000, 4000), 0.045, 0.62, 0.72); },
    water(t, d) { nz(d, t, 0.6, { type: 'lowpass', f0: 260, f1: 720, v: 0.28, a: 0.28, kind: 'brown' }); splash(d, t + 0.32, 0.42, 1.45); },
    stone(t, d) { for (let i = 0; i < 14; i++) stoneClack(d, t + 0.18 + Math.random() * 0.82, rnd(460, 1450), 0.18); nz(d, t, 1.0, { type: 'lowpass', f0: 480, f1: 130, v: 0.42, a: 0.08, kind: 'brown' }); thud(d, t + 0.24, 58, 0.52, 0.52); },
    shock(t, d) { nz(d, t, 0.055, { type: 'highpass', f0: 2200, v: 0.42, a: 0.0006, kind: 'crackle', drive: 'fierce' }); crackle(d, t, 0.26, 10, 0.26); nz(d, t + 0.04, 1.05, { type: 'lowpass', f0: 420, f1: 82, v: 0.44, a: 0.01, kind: 'brown', wet: 0.45 }); },
    sound(t, d) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.12, 1, d); Synth.inst.gong(t + 0.2, 0.9, d); nz(d, t + 0.2, 0.62, { f0: 300, f1: 1200, q: 1.5, v: 0.22, a: 0.05, kind: 'pink' }); },
    sand(t, d) { nz(d, t, 1.1, { f0: 2200, f1: 6200, q: 0.85, v: 0.28, a: 0.22, kind: 'grain', rate: 0.72 }); nz(d, t, 1.05, { f0: 1400, f1: 3200, q: 0.9, v: 0.14, a: 0.25, kind: 'pink' }); },
  };
  const PULSE = {
    rewind(t, d) { for (let i = 0; i < 6; i++) woodKnock(d, t + i * 0.09, (i % 2 ? 1860 : 1320), 0.15); const S = Synth, g = S.bus(d, 0.52); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.66); S.noiseSrc(t, 0.7, S.filt('bandpass', 1450, 1.5, g), 1, 'pink'); },
    stasis(t, d) { ping(d, t, 2093, 0.05, 1.2, 0.72); ping(d, t + 0.04, 3136, 0.032, 1.1, 0.72); for (let i = 0; i < 4; i++) glassTink(d, t + i * 0.12, 4000 + i * 320, 0.045, 0.72); },
    flip(t, d) { nz(d, t, 0.25, { f0: 600, f1: 3500, q: 1.5, v: 0.22, a: 0.1, kind: 'pink' }); nz(d, t + 0.25, 0.25, { f0: 3500, f1: 600, q: 1.5, v: 0.22, a: 0.05, kind: 'pink' }); bellR(d, t + 0.2, 523, 1.25, 0.065); },
    dune(t, d) { AOE.sand(t, d); },
    bell(t, d) { bellR(d, t, 196, 2.45, 0.2); tn(d, t, 2.0, { f0: 98, v: 0.11, a: 0.02, wet: 0.55 }); },
    pressure(t, d) { tn(d, t, 1.2, { f0: 48, f1: 36, v: 0.42, a: 0.28, wet: 0.45, drive: 'soft' }); nz(d, t, 1.2, { type: 'lowpass', f0: 280, v: 0.28, a: 0.38, kind: 'brown' }); for (let i = 0; i < 5; i++) bubble(d, t + 0.36 + i * 0.14, rnd(150, 320), 0.11); },
    voidmirror(t, d) { for (let i = 0; i < 6; i++) glassTink(d, t + i * 0.07, rnd(2600, 6200), 0.055, 0.8); vox(d, t, 1.05, { type: 'hollow', f0: 220, f1: 330, F: VW.u, br: 0.45, v: 0.14, a: 0.3, wet: 0.86 }); },
    nirvana(t, d) { fireRoar(d, t, 1.05, 0.28); vox(d, t + 0.18, 0.9, { type: 'reed', f0: 1320, fp: 1960, pt: 0.4, f1: 1580, F: [[1800, 4, 3.0], [3400, 5.5, 1.8]], vib: [7.5, 0.024, 0.1], br: 0.18, v: 0.2, wet: 0.65 }); },
    warcry(t, d) { vox(d, t, 0.52, { type: 'rasp', f0: 136, fp: 180, pt: 0.24, f1: 112, F: VW.a, F1: VW.o, subh: 0.42, drive: 'soft', jit: 0.05, br: 0.36, puff: 0.2, v: 0.48, a: 0.018, wet: 0.45, hold: 0.58 }); AOE.sound(t + 0.28, d); },
    meteor(t, d) { AOE.meteor(t, d); },
    soulferry(t, d) { vox(d, t, 1.25, { type: 'hollow', f0: 295, fp: 510, pt: 0.42, f1: 255, F: VW.u, F1: VW.o, br: 0.55, vib: [5, 0.028, 0.15], v: 0.2, a: 0.2, wet: 0.82 }); nz(d, t, 1.0, { type: 'lowpass', f0: 860, v: 0.14, a: 0.28, kind: 'pink' }); },
    regret(t, d) { vox(d, t, 1.25, { type: 'hollow', f0: 435, f1: 315, F: VW.o, F1: VW.u, br: 0.5, vib: [4.8, 0.032, 0.12], v: 0.2, a: 0.1, wet: 0.82 }); for (let i = 0; i < 4; i++) glassTink(d, t + 0.2 + i * 0.15, 3200 - i * 320, 0.045, 0.72); },
    illusion(t, d) { for (let i = 0; i < 3; i++) nz(d, t + i * 0.15, 0.25, { f0: 1500 + i * 600, f1: 4000, q: 2, v: 0.15, a: 0.08, kind: 'pink', wet: 0.52 }); for (let i = 0; i < 4; i++) glassTink(d, t + 0.1 + i * 0.1, rnd(3200, 5400), 0.045, 0.72); },
    gearcore(t, d) { ratchet(d, t, { p: 1, v: 1 }, 10, 0.05, 0.94); clang(d, t + 0.5, 520, 0.42, 0.085, 0.34, [1, 2.3, 3.9]); },
    swordwill(t, d) { tn(d, t, 0.9, { type: 'hollow', f0: 500, f1: 2000, v: 0.06, a: 0.6, wet: 0.55 }); ring(d, t + 0.7, 2000, 0.82, 0.1); },
    magma(t, d) { for (let i = 0; i < 5; i++) bubble(d, t + i * 0.12, rnd(70, 160), 0.24); nz(d, t + 0.26, 0.62, { type: 'highpass', f0: 2400, v: 0.1, a: 0.08, kind: 'white' }); thud(d, t, 58, 0.32, 0.52); },
    abyss(t, d) { tn(d, t, 1.0, { f0: 68, f1: 46, v: 0.32, a: 0.2, wet: 0.55, drive: 'soft' }); splash(d, t + 0.38, 0.28); },
    tide(t, d) { splash(d, t, 0.32, 1.35); },
    evade(t, d) { W(d, t, 0.2, 1200, 4500, 0.2, 2); W(d, t + 0.15, 0.2, 1000, 4000, 0.15, 2); },
    regen(t, d) { for (let i = 0; i < 6; i++) bubble(d, t + i * 0.09, rnd(250, 520), 0.12); tn(d, t, 0.62, { type: 'hollow', f0: 180, f1: 265, v: 0.1, a: 0.2, wet: 0.35 }); },
    enrage(t, d) { const T = Synth.inst.taiko; T(t, 1, d); T(t + 0.14, 0.9, d); tn(d, t, 0.62, { type: 'rasp', f0: 76, f1: 138, v: 0.14, lp: 520, a: 0.18, drive: 'soft', jit: [0.05, 0.8] }); },
  };
  const MECH = {
    aoe(t, d, b, o) { (AOE[o.sub] || AOE.shock)(t, d); },
    absorb(t, d) { const S = Synth, g = S.bus(d, 0.45); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.56); const f = S.filt('bandpass', 2800, 1.5, g); f.frequency.exponentialRampToValueAtTime(380, t + 0.55); S.noiseSrc(t, 0.6, f, 1, 'pink'); tn(d, t + 0.1, 0.5, { type: 'hollow', f0: 300, f1: 680, v: 0.1, a: 0.3, wet: 0.45 }); },
    reshell(t, d, b) { const st = b && (b.tags || []).some(x => x === 'stone' || x === 'machine'); if (st) grind(d, t, 0.52, { p: 1 }, 0.32); else ratchet(d, t, { p: 1, v: 1 }, 6, 0.05); clang(d, t + 0.45, 600, 0.32, 0.1, 0.28, [1, 2.4, 3.7]); thud(d, t + 0.45, 100, 0.3, 0.15); },
    tideHi(t, d) { nz(d, t, 0.8, { type: 'lowpass', f0: 240, f1: 680, v: 0.26, a: 0.45, kind: 'brown' }); splash(d, t + 0.42, 0.34, 1.35); },
    tideLo(t, d) { nz(d, t, 0.9, { type: 'lowpass', f0: 1900, f1: 360, v: 0.22, a: 0.05, kind: 'pink' }); nz(d, t + 0.28, 0.9, { type: 'highpass', f0: 3600, v: 0.08, a: 0.28, kind: 'grain', wet: 0.6 }); },
    clones(t, d) { for (let i = 0; i < 3; i++) W(d, t + i * 0.12, 0.2, 1500, 4500, 0.16, 2); for (let i = 0; i < 3; i++) glassTink(d, t + 0.1 + i * 0.12, 3500 + i * 500, 0.05, 0.72); },
    gear(t, d) { ratchet(d, t, { p: 1, v: 1 }, 12, 0.058, 0.9); clang(d, t + 0.4, 520, 0.2, 0.08, 0.24, [1, 2.3, 3.8]); },
    focus(t, d) { tn(d, t, 0.8, { type: 'hollow', f0: 440, f1: 1760, v: 0.07, a: 0.58, wet: 0.55 }); ring(d, t + 0.7, 1760, 0.62, 0.085); },
    charm(t, d) { tn(d, t, 0.72, { type: 'hollow', f0: 660, f1: 1320, v: 0.085, a: 0.1, wet: 0.62, vib: [6, 0.025, 0.12] }); for (let i = 0; i < 3; i++) ping(d, t + 0.2 + i * 0.1, Synth.hz(88 + i * 3), 0.045, 0.52, 0.65); },
    pulse(t, d, b) { const f = b && PULSE[b.mech]; if (f) f(t, d); else { tn(d, t, 0.7, { type: 'hollow', f0: 82, v: 0.25, a: 0.05, wet: 0.45 }); am(d, t, 0.7, { type: 'hollow', f0: 164, f: 1800, rate: 9, v: 0.1 }); } },
    fizzle(t, d) { nz(d, t, 0.46, { f0: 2100, f1: 220, q: 1.4, v: 0.24, a: 0.01, kind: 'pink' }); thud(d, t + 0.2, 118, 0.26, 0.2); },
    stun(t, d) { for (let i = 0; i < 4; i++) ping(d, t + i * 0.12, 2400 + (i % 2) * 480, 0.045, 0.22, 0.48); },
    reflect(t, d) { clang(d, t, 2400, 0.28, 0.085, 0.34, [1, 2.76]); W(d, t + 0.05, 0.2, 4000, 1200, 0.15, 2); },
    status(t, d, b, o) {
      if (o.sub === 'poison') { for (let i = 0; i < 5; i++) bubble(d, t + i * 0.065, rnd(240, 520), 0.13); nz(d, t + 0.08, 0.32, { type: 'bandpass', f0: 3200, q: 1.4, v: 0.09, a: 0.04, kind: 'pink' }); }
      else if (o.sub === 'weak') { nz(d, t, 0.48, { f0: 1200, f1: 320, q: 1.8, v: 0.14, a: 0.04, kind: 'pink', wet: 0.35 }); tn(d, t, 0.5, { type: 'hollow', f0: 540, f1: 190, v: 0.09, vib: [6.5, 0.04, 0.08], wet: 0.35 }); }
      else if (o.sub === 'seal') { click(d, t, 1850, 0.3, 14); clang(d, t + 0.03, 900, 0.32, 0.065, 0.25, [1, 2.4]); tn(d, t + 0.1, 0.3, { type: 'hollow', f0: 780, f1: 380, v: 0.055 }); }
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
        if (b.round - V.stateR >= 2 && V.rand() < 0.45) {
          const xs = [b, ...(b.adds || []).filter(a => a.hp > 0 && !a.fled)].filter(x => { const vx = V.lib && V.lib.VOX[V.voiceOf(x.id)]; return vx && vx.state; });
          if (xs.length) { V.stateR = b.round; V.say(xs[Math.floor(V.rand() * xs.length)], 'state', 0.05); }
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
