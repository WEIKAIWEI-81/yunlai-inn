// ============================================================
//  v39 妖物、頭目出手的動作與招式特效
//  ・普攻：前搖（身子往後縮、爪尖閃光、嘴邊聚氣……）→ 出手（往前一撲、身體拉長）→ 打在隊伍身上的特效
//    招式看怪物的造型（MonArt.formOf）：爪、咬、撞地、螫、吐、術法、斬、橫掃、啄、衝撞、甩尾、藤蔓、波、吐息、飛劍、光束；
//    沒列到的造型看屬性（火→吐、靈→術法、屍→爪、石→撞地、木→藤蔓、獸→爪），所以新加的妖物也會自動套上
//  ・頭目：蓄力時身體發抖、發紅，四周的氣往身上收；放出重擊時整個畫面閃白、震動，招式放大（撞地、波、橫掃、甩尾、吐息會掃過全隊）
//    頭目特性發作時看戰鬥裡實際的變化挑特效：回合結束的全隊傷害（噴發、浪潮、光柱、鐘聲、落石、流星、沙暴、屍氣）、
//    回復、甲殼重新凝固／被敲碎、漲潮退潮、分身、齒輪、凝聚劍意、狂怒、魅惑、反震、召喚小兵、被定住、蓄力被打散
//  ・妖物讓隊員中毒、虛弱、封氣時，那個人身上冒出對應的小特效（中毒發作也有）
//  ・小兵一樣有前搖與出手（頭目的小兵比較小，特效也小一號）
//  ・只動畫面：不改傷害、不改出手順序與節奏——前搖放在上一個人出手後本來就有的空檔裡；無頭模擬、快轉不會跑到這裡
//  （載入順序：… → v39pose → v39mfx）
// ============================================================
const MFX39 = {
  // 造型 → 普攻招式
  form: {
    rat: 'bite', rabbit: 'rush', bat: 'bite', bug: 'sting', scorpion: 'sting', crab: 'claw', lizard: 'bite', dragon: 'tail',
    whale: 'wave', angler: 'bite', golem: 'slam', turtle: 'slam', wisp: 'spell', jelly: 'sting', shard: 'spell', swordwisp: 'sword',
    cloud: 'spell', dog: 'bite', horse: 'rush', plant: 'vine', bird: 'peck', crane: 'peck', phoenix: 'breath', zombie: 'claw',
    king: 'claw', skeleton: 'slash', ghost: 'spell', ferry: 'spell', mirror: 'beam', bell: 'wave', soldier: 'slash',
    swordsman: 'slash', general: 'sweep', fox: 'claw', ninetail: 'claw', tanuki: 'claw', emberwyrm: 'breath', snowqueen: 'spell',
    astrolabe: 'beam', bladewheel: 'sword', tiangou: 'bite', headless: 'sweep', voidmirror: 'beam', heartdemon: 'slash',
    fin_past: 'spell', fin_now: 'beam', fin_next: 'sword', fin_keeper: 'sweep',
  },
  // 沒列到的造型：依屬性（依序比對）
  tagOrder: ['fire', 'plant', 'undead', 'stone', 'spirit', 'beast'],
  tag: { fire: 'spit', plant: 'vine', undead: 'claw', stone: 'slam', spirit: 'spell', beast: 'claw' },
  // 每種招式的特效長度（秒，跟著戰鬥節奏 ×2 一起變快）
  life: { claw: 0.45, bite: 0.5, slam: 0.55, sting: 0.5, spit: 0.55, spell: 0.55, slash: 0.45, sweep: 0.5, peck: 0.5, rush: 0.45, tail: 0.55, vine: 0.6, wave: 0.6, breath: 0.65, sword: 0.6, beam: 0.55 },
  // 前搖會往上提一下的招式、嘴邊聚氣的招式、頭目重擊時會掃過全隊的招式
  lift: { slam: 1, peck: 1, tail: 1 },
  ranged: { spit: 1, spell: 1, breath: 1, beam: 1, wave: 1 },
  wide: { slam: 1, wave: 1, sweep: 1, tail: 1 },
  // 頭目特性：顏色、回合結束時全隊傷害的樣子
  mech: {
    armor: ['#ff8030', 'fire'], magma: ['#ff6020', 'fire'], nirvana: ['#ff9040', 'fire'], meteor: ['#ffd060', 'meteor'],
    regen: ['#90ff60', 'miasma'], soulferry: ['#40ffc0', 'spirit'], regret: ['#ff5080', 'spirit'], voidmirror: ['#c8c8e8', 'spirit'],
    rewind: ['#d0c0ff', 'spirit'], stasis: ['#a0e8ff', 'spirit'], flip: ['#ffffff', 'spirit'], evade: ['#c060ff', 'spirit'],
    illusion: ['#c8ecff', 'spirit'], plate: ['#e0a050', 'stone'], gearcore: ['#f0c060', 'stone'], abyss: ['#40d0c0', 'water'],
    tide: ['#60a0ff', 'water'], pressure: ['#3a90d0', 'water'], reflect: ['#c0e0ff', 'shock'], swordwill: ['#e0f4ff', 'shock'],
    double: ['#a8c8ff', 'shock'], enrage: ['#ff3020', 'shock'], warcry: ['#ff4020', 'sound'], bell: ['#ffb040', 'sound'],
    dune: ['#e0c080', 'sand'],
  },
  mlife: {
    aoe: 1.25, absorb: 0.95, reshell: 0.85, shatter: 0.75, tideHi: 1.1, tideLo: 1.05, clones: 0.95, gear: 0.85, focus: 0.9, charm: 0.95,
    rage: 0.85, pulse: 0.8, summon: 0.95, charge: 0.9, fizzle: 0.65, stun: 0.9, fheal: 0.85, fbuff: 0.75, reflect: 0.5, status: 0.8,
  },
};

// ============================================================
//  狀態與共用小工具
// ============================================================
const Mfx39 = {
  wind: new Map(),       // 前搖：出手的人 → { t0, d, kind, st, b }（以真實時間計，跟節奏的空檔對齊）
  strk: new Map(),       // 出手那一下身體拉長
  alive: new Map(),      // 小兵上一格還在不在（看有沒有新召喚出來的）
  bat: null, cur: null, cap: null, raw: false, n: 0, brewDrop: 0,
  silC: typeof WeakMap !== 'undefined' ? new WeakMap() : null,
  now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1; },
  live(r = Explore.run) { return !!(r && !Explore.headless && typeof document !== 'undefined' && !r.fast); },
  hex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
  lum(c) { const v = Mfx39.hex(c); return v ? (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255 : 0; },
  dim(c, k) { const v = Mfx39.hex(c); return v ? '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x * k))).toString(16).padStart(2, '0')).join('') : c; },
  seed() { Mfx39.n = (Mfx39.n + 1) % 997; return Mfx39.n * 7.31; },
  // 招式：怪物資料可以用 atk39 指定；沒有就看造型，再沒有看屬性
  style(x) {
    const d = (x && ENEMIES[x.id]) || {};
    if (d.look) return 'slash';
    if (d.atk39 && MFX39.life[d.atk39]) return d.atk39;
    const f = typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(x.id) : d.spr;
    if (MFX39.form[f]) return MFX39.form[f];
    const tg = d.tags || x.tags || [];
    for (const t of MFX39.tagOrder) if (tg.includes(t)) return MFX39.tag[t];
    return 'claw';
  },
  // 特效顏色 [亮, 主, 暗]
  cols(x, st) {
    const d = (x && ENEMIES[x.id]) || {}, tg = d.tags || (x && x.tags) || [];
    if (d.look) return ['#ffffff', '#c8dcf0', '#5a6678'];
    const e = d.pal && d.pal.e, ok = e && Mfx39.lum(e) > 0.45 ? e : null;
    if (tg.includes('fire')) return ['#fff0a0', '#ff8a20', '#c02810'];
    if (st === 'sting') return ['#f0d0ff', '#b060e0', '#502070'];
    if (tg.includes('undead')) return ['#e8ffc0', ok || '#90e060', '#4a2c5a'];
    if (tg.includes('plant')) return ['#e8ffb0', '#70c840', '#2a6020'];
    if (tg.includes('spirit') || tg.includes('ghost') || tg.includes('sprite')) { const c = ok || '#90e0ff'; return ['#ffffff', c, Mfx39.dim(c, 0.45)]; }
    if (tg.includes('stone') || tg.includes('machine')) return ['#f4ecdc', '#b8a890', '#5a4a3a'];
    return ['#ffffff', '#ffd0b8', '#c83030'];
  },
  mc(b) { const m = b && MFX39.mech[b.mech]; return m ? m[0] : Mfx39.cols(b)[1]; },
  aoeKind(b) {
    const m = MFX39.mech[b.mech]; if (m) return m[1];
    const tg = (ENEMIES[b.id] && ENEMIES[b.id].tags) || b.tags || [];
    return tg.includes('fire') ? 'fire' : (tg.includes('stone') || tg.includes('machine')) ? 'stone' : tg.includes('undead') ? 'miasma' : (tg.includes('spirit') || tg.includes('ghost') || tg.includes('sprite')) ? 'spirit' : 'shock';
  },
  // 位置：中心、高度、嘴（朝左）、頭頂、腳底
  pos(x) {
    const r = Explore.run, b = r && (r.battle || Explore.lastFoes), d = ENEMIES[x.id] || {};
    const L57 = x === b && d.boss && !d.look && typeof BOSS57 !== 'undefined' ? BOSS57.get(x.id) : null;   // v57：頭目各自的大小
    const p = Explore.foePos(x), fly = ['bat', 'wisp', 'ghost', 'bird'].includes(d.spr) && !(L57 && L57.ground);
    const h = p.h, y = p.y - (fly ? 10 : 0);
    const o = { x: p.x, y, h, S: Math.max(0.6, Math.min(1.8, h / 48)), fx: p.x - h * 0.34, fy: y - h * 0.08, top: y - h / 2, feet: x === b ? 166 : Explore.addFoot ? Explore.addFoot(b && b.boss) : 162 };
    if (L57 && L57.mouth) { o.fx = L57.mouth[0]; o.fy = L57.mouth[1]; }
    if (L57) o.top = L57.top;
    return o;
  },
  charmed(b) { return Object.keys(b.charm || {}).filter(k => b.charm[k]); },
  push(e) {
    if (!Explore.sfx) return;
    Explore.sfx.push(e);
    if (Explore.sfx.length > 24) Explore.sfx.shift();
  },
  pop(e, t, n) { FX.once(e, 'pop', () => { if (!e.miss) Explore.burst(t.x, t.y, Math.max(3, Math.round(n * e.S)), [e.C[0], '#ffffff', e.C[1]], 45 * e.S, 0.35); }); },
  // 只剩外框的同色剪影（發紅、閃白、分身用）
  sil(img, col) {
    if (!Mfx39.silC || !img || !img.width || typeof document === 'undefined') return null;
    let m = Mfx39.silC.get(img); if (!m) { m = {}; Mfx39.silC.set(img, m); }
    if (m[col]) return m[col];
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return (m[col] = c);
  },

  // ---------- 前搖：上一個人出手後的空檔裡，看下一個要出手的是不是妖物 ----------
  predict(ms) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !b.order || r.over) return;
    let i = b.oi + 1;
    while (i < b.order.length && b.order[i].x && b.order[i].x !== b && !(b.order[i].x.hp > 0 && !b.order[i].x.fled)) i++;
    const u = b.order[i]; if (!u || u.id || !u.x) return;
    const x = u.x; if (x.stun) return;
    let kind = 'atk';
    if (x === b) { if (b.charging) kind = 'heavy'; else if (b.boss && b.round % 3 === 0) kind = 'charge'; }
    const W = Math.min(kind === 'atk' ? 230 : 320, Math.round(ms * 0.6));
    if (W < 60) return;
    Mfx39.wind.set(x, { t0: Mfx39.now() + ms - W, d: W, kind, st: Mfx39.style(x), b });
  },
  // 身體的位移、伸縮、染色
  tf(x, now) {
    const r = Explore.run, b = r && r.battle;
    let ox = 0, oy = 0, sx = 1, sy = 1, tint = null, ta = 0, on = false;
    const w = Mfx39.wind.get(x);
    if (w) {
      if (w.b !== b || now > w.t0 + w.d + 150) Mfx39.wind.delete(x);
      else if (now >= w.t0) {
        const k = Math.min(1, (now - w.t0) / w.d), e = 1 - (1 - k) * (1 - k), big = w.kind !== 'atk', S = Mfx39.pos(x).S;
        ox += Math.round(e * (big ? 6 : 4) * S);
        if (MFX39.lift[w.st]) oy -= Math.round(e * 3 * S);
        sx *= 1 - 0.07 * e; sy *= 1 + (w.kind === 'charge' ? 0.1 : 0.06) * e;
        if (w.kind === 'heavy') { tint = '#ff3020'; ta = 0.15 + 0.3 * e; ox += Math.round(Math.sin(now * 0.09)); }
        on = true;
      }
    }
    const s = Mfx39.strk.get(x);
    if (s) {
      const k = (now - s.t0) / s.d;
      if (k >= 1) Mfx39.strk.delete(x);
      else { const q = Math.sin(Math.max(0, k) * Math.PI); sx *= 1 + 0.1 * q; sy *= 1 - 0.07 * q; if (s.heavy) { tint = '#ffffff'; ta = Math.max(ta, 0.45 * (1 - k)); } on = true; }
    }
    if (b && x === b && b.charging) {
      const t = Explore.t || 0, pl = 0.5 + 0.5 * Math.sin(t * 9);
      ox += Math.round(Math.sin(t * 53)); sy *= 1 + 0.025 * pl;
      if (!tint) { tint = '#ff2a10'; ta = 0.14 + 0.12 * pl; }
      on = true;
    }
    return on ? { ox, oy, sx, sy, tint, ta } : null;
  },

  // ---------- 出手：打在隊伍身上 ----------
  strike(x, id, heavy, miss, i) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !Explore.sfx || !r.party.includes(id)) return;
    Mfx39.wind.delete(x);
    const big = !!(heavy && x === b), boss = !!(x === b && b.boss);
    Mfx39.strk.set(x, { t0: Mfx39.now() + (i || 0) * 140 / Mfx39.spd(), d: 190 / Mfx39.spd(), heavy: big });
    const P = Mfx39.pos(x), st = Mfx39.style(x), C = Mfx39.cols(x, st), m = Explore.memPos(id);
    const S = Math.min(2.2, P.S * (big ? 1.4 : 1));
    const tp = miss ? { x: Math.max(20, m.x - 12), y: m.y - 5 } : { x: m.x, y: m.y - 2 };
    const from = st === 'sting' ? { x: P.x - P.h * 0.12, y: Math.max(18, P.top + 3) } : st === 'sword' ? { x: P.x - P.h * 0.1, y: Math.max(20, P.top - 2) } : { x: P.fx, y: P.fy };
    Mfx39.push({ k: 'm39', ty: 'hit', st, t: 0, d: (i || 0) * 0.14, life: (MFX39.life[st] || 0.5) * (big ? 1.55 : 1.12), from, to: [tp], tp,
      party: r.party.map(p => Explore.memPos(p)), S, C, heavy: big, boss, miss: !!miss, seed: Mfx39.seed(), fired: {} });
    if (big) Explore.shake = Math.max(Explore.shake || 0, boss ? 0.6 : 0.45);
  },
  // ---------- 頭目特性、召喚、定身……（at：在誰身上；to：落在哪個隊員身上） ----------
  mechFx(b, kind, o = {}) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !Explore.sfx || !b) return;
    const x = o.at || b, P = Mfx39.pos(x);
    Mfx39.push({ k: 'm39', ty: 'mech', kind, sub: o.sub, t: 0, d: o.d || 0, life: MFX39.mlife[kind] || 0.8, from: { x: P.x, y: P.y }, to: [], P,
      party: r.party.map(p => Explore.memPos(p)), mem: o.to != null && r.party.includes(o.to) ? Explore.memPos(o.to) : null,
      c: o.c || Mfx39.mc(b), id: x.id, seed: Mfx39.seed(), fired: {} });
    if (kind === 'aoe') Explore.shake = Math.max(Explore.shake || 0, 0.4);
  },
  snap(r, b) {
    return { hp: b.hp, pool: r.pool, broken: !!b.broken, tide: b.mech === 'tide' && Explore.tideHigh ? Explore.tideHigh(b) : null,
      clones: b.clones == null ? 3 : b.clones, gears: b.gears == null ? 4 : b.gears, focus: !!b.focus, rage: b.rage || 0, charm: Mfx39.charmed(b) };
  },
  // 回合結束：看頭目身上實際起了什麼變化
  diff(r, b, s0, logs) {
    if (!r || r.battle !== b) return;
    const L = [];
    if (r.pool < s0.pool - Mfx39.brewDrop) L.push(['aoe', { sub: Mfx39.aoeKind(b) }]);   // 中毒發作扣的不算
    if (b.hp > s0.hp) L.push(['absorb']);
    if (s0.broken && !b.broken) L.push(['reshell']);
    if (s0.tide != null && Explore.tideHigh(b) !== s0.tide) L.push([Explore.tideHigh(b) ? 'tideHi' : 'tideLo']);
    if ((b.clones == null ? 3 : b.clones) > s0.clones) L.push(['clones']);
    if ((b.gears == null ? 4 : b.gears) > s0.gears) L.push(['gear']);
    if (!s0.focus && b.focus) L.push(['focus']);
    if ((b.rage || 0) > s0.rage && (b.rage || 0) % 3 === 0) L.push(['rage']);
    Mfx39.charmed(b).filter(k => !s0.charm.includes(k)).forEach(k => L.push(['charm', { to: k }]));
    if (!L.length && logs.some(l => l[1] === 'boss')) L.push(['pulse']);
    if (!L.length && b.boss && logs.some(l => l[1] === 'good')) L.push(['fizzle']);
    L.forEach(([k, o], j) => Mfx39.mechFx(b, k, Object.assign({ d: j * 0.22 }, o || {})));
  },
  // 新召喚出來（或站起來）的小兵
  track(b) {
    if (Mfx39.bat !== b) {
      Mfx39.bat = b; Mfx39.wind.clear(); Mfx39.strk.clear(); Mfx39.alive = new Map();
      for (const a of b.adds || []) Mfx39.alive.set(a, a.hp > 0 && !a.fled);
      return;
    }
    for (const a of b.adds || []) {
      const al = a.hp > 0 && !a.fled, pv = Mfx39.alive.get(a);
      if (al && pv !== true) Mfx39.mechFx(b, 'summon', { at: a });
      Mfx39.alive.set(a, al);
    }
  },
  // 畫身體時：哪一張圖是哪一隻（看大小和位置）
  which(b, id, dx, dw) {
    const d = ENEMIES[id]; if (!d || d.look) return null;
    const cx = dx + dw / 2 - Math.round((Explore.anim.enemyIn || 0) * 80);
    let best = null, bd = 40;
    const L57 = d.boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(id) : null;   // v57：頭目的大小、位置各不相同
    if (b.id === id && dw === (L57 ? L57.w : d.boss ? 80 : Explore.foeW(id, b.elite))) { const k = Math.abs(cx - (L57 ? L57.x : 240)); if (k < bd) { bd = k; best = b; } }
    if (dw === Explore.addW(id, b.boss)) for (const a of b.adds || []) if (a.id === id && a.hp > 0) { const k = Math.abs(cx - Explore.addX(a)); if (k < bd) { bd = k; best = a; } }
    return best;
  },
  paint(g, di0, args, tf) {
    const a = Array.prototype.slice.call(args);
    const dx = a[5], dy = a[6], dw = a[7], dh = a[8];
    const nw = Math.max(1, Math.round(dw * tf.sx)), nh = Math.max(1, Math.round(dh * tf.sy));
    const nx = Math.round(dx + dw / 2 - nw / 2 + tf.ox), ny = Math.round(dy + dh - nh + tf.oy);
    a[5] = nx; a[6] = ny; a[7] = nw; a[8] = nh;
    const out = di0.apply(g, a);
    if (tf.tint && tf.ta > 0 && g.globalCompositeOperation === 'source-over') {
      const s = Mfx39.sil(a[0], tf.tint);
      if (s) { const ga = g.globalAlpha; g.globalAlpha = ga * Math.min(1, tf.ta); di0.call(g, s, 0, 0, s.width, s.height, nx, ny, nw, nh); g.globalAlpha = ga; }
    }
    return out;
  },

  // ---------- 前搖時的預兆、蓄力中的氣（座標收在 320×180 畫面內不剪裁） ----------
  tele(g, x, w, k, tf) {
    if (w.kind === 'charge') return;
    const P = Mfx39.pos(x), st = w.st, C = Mfx39.cols(x, st), big = w.kind === 'heavy', S = Math.min(2.0, P.S * (big ? 1.3 : 1));
    const ox = tf ? tf.ox : 0, oy = tf ? tf.oy : 0;
    const fx = Math.max(12, Math.min(308, P.fx + ox)), fy = Math.max(18, Math.min(168, P.fy + oy));
    if (big) FX.glow(g, P.x + ox, P.y, Math.min(54, P.h * 0.5), '#ff2a10', 0.38 * k);
    if (MFX39.ranged[st]) {
      const rr = (1 + 3 * k) * S, q = Math.max(1, Math.round(rr * 0.7));
      FX.glow(g, fx, fy, rr * 2.5, C[1], 0.65 * k);
      g.globalAlpha = k; g.fillStyle = '#ffffff'; g.fillRect(Math.round(fx - q / 2), Math.round(fy - q / 2), q, q);
      for (let j = 0; j < 5; j++) { const an = j * 1.2566 + k * 3, R = (1 - k) * 13 * S + 2; g.globalAlpha = k * 0.85; g.fillStyle = C[1]; g.fillRect(Math.round(fx + Math.cos(an) * R), Math.round(fy + Math.sin(an) * R), 1, 1); }
      if (st === 'spell' || st === 'beam') FX.ring(g, Math.min(286, P.x + ox), Math.min(168, P.feet + 1), Math.min(44, P.h * 0.42) * (0.6 + 0.4 * k), 1.2, C[1], 0.65 * k, 0.28);
    } else if (st === 'slam' || st === 'tail' || st === 'rush') {
      for (let j = 0; j < 6; j++) { const q = (k * 1.6 + j * 0.17) % 1; g.globalAlpha = (1 - q) * k; g.fillStyle = j % 2 ? '#d8ccb8' : C[1]; g.fillRect(Math.max(6, Math.min(312, Math.round(P.x + ox - P.h * 0.35 + j * P.h * 0.14))), Math.round(Math.min(172, P.feet) - q * 8 * S), 2, 2); }
      FX.star(g, st === 'rush' ? fx + 2 : Math.max(14, P.x + ox - P.h * 0.24), Math.max(18, st === 'rush' ? fy - 2 : P.top + P.h * 0.3 + oy), (1.5 + 3 * k) * S, '#ffffff', k, 4);
    } else if (st === 'sting') FX.star(g, Math.max(14, P.x - P.h * 0.12 + ox), Math.max(18, P.top + 3 + oy), (1.5 + 2.5 * k) * S, C[0], k, 4);
    else if (st === 'sword') {
      const baseY = Math.max(24, P.top - 2);
      for (let j = 0; j < 3; j++) { const x0 = Math.max(18, Math.min(308, P.x + ox + (j - 1) * 8 * S)), y0 = Math.max(16, baseY - j * 3 * S - k * 2); FX.line(g, x0, y0, x0 - 4 * S, y0 + 5 * S, 1.4, '#ffffff', k); FX.line(g, x0 + 1.5 * S, y0 - 2 * S, x0, y0, 1, C[1], k); }
    }
    else if (st === 'vine') FX.glow(g, P.x + ox, Math.min(168, P.feet), Math.min(36, P.h * 0.38), C[1], 0.45 * k);
    else FX.star(g, fx + 2, Math.max(18, P.top + P.h * 0.2 + oy), (1.5 + 3 * k) * S, '#ffffff', k, 4);
  },
  chargeAura(g, b) {
    const P = Mfx39.pos(b), t = Explore.t || 0, c = '#ff3a20';
    const maxR = Math.min(P.h * 0.72, P.y - 16, 174 - P.y, 312 - P.x + 28, 62);
    FX.glow(g, P.x, Math.min(166, P.feet - 3), Math.min(48, P.h * 0.46), c, 0.26 + 0.09 * Math.sin(t * 8));
    for (let j = 0; j < 16; j++) {
      const u = t * 0.9 + j / 16, ph = u - Math.floor(u), an = j * 2.39996 + Math.floor(u) * 1.7, R = Math.max(8, maxR) * (1.0 - 0.82 * ph);
      const px = Math.round(P.x + Math.cos(an) * R), py = Math.round(P.y + Math.sin(an) * R * 0.78);
      if (px < 4 || px > 316 || py < 12 || py > 176) continue;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.9; g.fillStyle = j % 4 ? '#ff7050' : '#ffffff';
      g.fillRect(px, py, 2, 2);
    }
    const ph = (t * 1.3) % 1;
    FX.ring(g, P.x, P.y, Math.max(8, maxR * 0.85) * (1 - ph) + 3, 1.5, c, 0.58 * ph, 0.82);
  },
  layer(g) {
    const r = Explore.run, b = r && r.battle;
    if (!b) return;
    const now = Mfx39.now();
    g.save();
    try {
      for (const [x, w] of Mfx39.wind) {
        if (w.b !== b || now < w.t0 || (x !== b && !(x.hp > 0))) continue;
        Mfx39.tele(g, x, w, Math.min(1, (now - w.t0) / w.d), Mfx39.tf(x, now));
      }
      if (b.charging) Mfx39.chargeAura(g, b);
    } finally { g.restore(); }
  },
  // 特效佇列的畫法（VFX.m39）
  fx(g, e, p) {
    if (e.ty === 'mech') { const f = MK39[e.kind]; return (f && f(g, e, p)) || {}; }
    const f = MD39[e.st] || MD39.claw;
    const T = e.heavy && MFX39.wide[e.st] ? (e.subs || (e.subs = e.party.map(m => Object.assign({}, e, { tp: { x: m.x, y: m.y - 2 }, to: [m], fired: {}, subs: null })))) : [e];
    for (const s of T) { g.save(); try { f(g, s, p); } finally { g.restore(); } }
    return e.heavy ? Mfx39.heavyX(g, e, p) : {};
  },
  // 頭目重擊：出手處爆光、地面反光震波、全畫面閃白（嚴格收在畫面內絕不切底／切左）
  heavyX(g, e, p) {
    const t = e.tp, S = Math.min(2.0, e.S), C = e.C, q = FX.seg(p, 0.05, 0.72), a = 1 - q, o = FX.seg(p, 0, 0.4);
    if (o < 1) FX.glow(g, Math.max(12, Math.min(308, e.from.x)), Math.max(18, Math.min(168, e.from.y)), Math.min(26, 9 * S) * (1 - o * 0.5), C[1], 0.65 * (1 - o));
    const rxMax = Math.min(t.x - 4, 316 - t.x, 54 * S), rx = 8 + q * Math.max(18, rxMax - 8);
    const sy = Math.min(0.24, 12 / Math.max(1, rx));
    FX.glow(g, t.x, 165, Math.min(28, 12 + q * 16), C[1], 0.34 * a);
    FX.ring(g, t.x, 165, rx, 2.8 * a + 0.5, C[1], a, sy);
    FX.ring(g, t.x, t.y, 6 + q * Math.min(34, 18 * S), 2 * a + 0.5, '#ffffff', a * 0.82);
    FX.once(e, 'hv', () => {
      if (!e.miss) Explore.burst(t.x, t.y, 22, ['#ffffff', C[0], C[1], C[2]], 85, 0.6);
      Explore.burst(t.x, 164, 10, ['#d8ccb8', C[2]], 48, 0.6, 80, 2);
    });
    return { flash: p < 0.08 ? 0.32 * (1 - p / 0.08) : 0, dark: p < 0.3 ? 0.18 * (1 - p / 0.3) : 0 };
  },
};

// ============================================================
//  普攻招式的畫法（e.tp 打中的位置、e.from 出手處、e.S 大小、e.C 顏色）
// ============================================================
const MD39 = {
  claw(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, L = Math.min(20, 11 * S);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const q = FX.seg(p, k * 0.05, k * 0.05 + 0.28), a = 1 - FX.seg(p, 0.35, 0.95);
      if (q <= 0 || a <= 0) continue;
      const ox = (k - 1) * 4.2 * S, x1 = t.x + ox + L * 0.55, y1 = Math.max(14, t.y - L), x2 = t.x + ox - L * 0.55, y2 = Math.min(174, t.y + L * 0.85);
      const xe = FX.lerp(x1, x2, q), ye = FX.lerp(y1, y2, q);
      FX.line(g, x1, y1, xe, ye, 3.0 * S * a + 0.8, C[1], 0.55 * a);
      FX.line(g, x1, y1, xe, ye, 1.2 * S * a + 0.4, '#ffffff', a);
    }
    if (p > 0.12 && p < 0.45) FX.glow(g, t.x, t.y, 12 * S * (1 - p), C[1], 0.38);
    g.restore();
    if (p > 0.12) Mfx39.pop(e, t, 6);
  },
  bite(g, e, p) {
    const t = e.tp, S = Math.min(1.8, e.S), C = e.C, w = Math.min(16, 9 * S), close = FX.seg(p, 0, 0.26), a = 1 - FX.seg(p, 0.5, 1);
    if (a <= 0) return;
    const maxGap = Math.min(11 * S, 174 - t.y - 3.5 * S);
    const gap = (1 - close * close) * Math.max(5, maxGap) + 1.5 * S;
    g.globalAlpha = a * 0.72; g.fillStyle = C[2];
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(t.x, Math.min(176, t.y + s * (gap + 2.2 * S)), w + 1.4 * S, 2.4 * S, 0, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = a; g.fillStyle = '#ffffff';
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
      const x0 = t.x - w + j * (w / 2), y0 = Math.min(174, t.y + s * gap);
      g.beginPath(); g.moveTo(x0, y0 + s * 1.4 * S); g.lineTo(x0 + w / 2, y0 + s * 1.4 * S); g.lineTo(x0 + w / 4, y0 - s * 2.8 * S); g.closePath(); g.fill();
    }
    if (close >= 1) { FX.glow(g, t.x, t.y, 10 * S * a, C[1], 0.4 * a); Mfx39.pop(e, t, 7); }
  },
  slam(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, fy = 165, q = FX.seg(p, 0, 0.62), a = 1 - q;
    const rx = Math.min(t.x - 4, 4 + q * 22 * S), sy = Math.min(0.28, 12 / Math.max(1, rx));
    FX.glow(g, t.x, fy, Math.min(26, 8 + q * 14 * S), C[1], 0.32 * a);
    FX.ring(g, t.x, fy, rx, 2.5 * a + 0.5, C[1], a, sy);
    FX.ring(g, t.x, fy, rx * 0.6, 1.2, '#ffffff', a * 0.85, sy);
    const s = FX.seg(p, 0, 0.14), sa = 1 - FX.seg(p, 0.12, 0.38);
    if (sa > 0) FX.star(g, t.x, t.y, Math.min(16, (5 + 7 * s) * S), '#ffffff', sa, 4);
    FX.once(e, 'dust', () => Explore.burst(t.x, fy - 1, Math.round(8 * S), [C[1], C[2], '#d8ccb8'], 38 * S, 0.5, 70, 2));
    if (p > 0.04) Mfx39.pop(e, t, 4);
  },
  sting(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.16), a = 1 - FX.seg(p, 0.22, 0.6);
    const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), q0 = Math.max(0, q - 0.12);
    if (a > 0) {
      FX.line(g, f.x, f.y, x, y, 1.2 * S * a + 0.3, C[1], 0.6 * a);
      FX.line(g, FX.lerp(f.x, t.x, q0), FX.lerp(f.y, t.y, q0), x, y, 1.6 * S, '#ffffff', a);
    }
    if (q < 1) return;
    if (!e.miss) for (let j = 0; j < 4; j++) {
      const d = FX.seg(p, 0.18 + j * 0.07, 0.75 + j * 0.05); if (d <= 0 || d >= 1) continue;
      g.globalAlpha = 1 - d; g.fillStyle = j % 2 ? C[1] : C[2];
      g.fillRect(Math.round(t.x - 6 + j * 4), Math.round(t.y + d * 14), 2, 2 + Math.round(S));
    }
    Mfx39.pop(e, t, 5);
  },
  spit(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.24);
    if (q < 1) {
      for (let j = 3; j >= 0; j--) {
        const o = FX.fly(e, t, Math.max(0, q - j * 0.07)), rr = Math.max(1, Math.round((3 - j * 0.6) * S));
        g.globalAlpha = j ? 0.5 - j * 0.12 : 1; g.fillStyle = j ? C[1] : C[0];
        g.fillRect(Math.round(o.x - rr / 2), Math.round(o.y - rr / 2), rr, rr);
      }
      const o = FX.fly(e, t, q); FX.glow(g, o.x, o.y, 5 * S, C[1], 0.5);
      return;
    }
    const s = FX.seg(p, 0.24, 0.8), a = 1 - s;
    if (a > 0) FX.ring(g, t.x, t.y, 3 + s * 12 * S, 2 * a + 0.4, C[1], a, 0.8);
    FX.once(e, 'spl', () => { if (!e.miss) Explore.burst(t.x, t.y, Math.round(9 * S), [C[0], C[1], C[2]], 50 * S, 0.5, 90, 2); });
  },
  spell(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.22);
    if (q < 1) {
      const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), q0 = Math.max(0, q - 0.25), rr = Math.max(2, Math.round(2.4 * S));
      FX.line(g, FX.lerp(f.x, t.x, q0), FX.lerp(f.y, t.y, q0), x, y, 2.2 * S, C[1], 0.45);
      FX.glow(g, x, y, 7 * S, C[1], 0.7);
      g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - rr / 2), Math.round(y - rr / 2), rr, rr);
      return;
    }
    const s = FX.seg(p, 0.22, 0.85), a = 1 - s;
    if (a <= 0) return;
    FX.glow(g, t.x, t.y, (6 + 8 * a) * S, C[1], 0.6 * a);
    FX.ring(g, t.x, t.y, 3 + s * 15 * S, 1.6 * a + 0.4, C[1], a);
    for (let j = 0; j < 6; j++) {
      const an = j * Math.PI / 3 + e.seed, r0 = 3 + s * 8 * S, r1 = r0 + 5 * S * a;
      FX.line(g, t.x + Math.cos(an) * r0, t.y + Math.sin(an) * r0, t.x + Math.cos(an) * r1, t.y + Math.sin(an) * r1, 1, '#ffffff', a);
    }
    Mfx39.pop(e, t, 6);
  },
  slash(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 12 * S, q = FX.seg(p, 0, 0.22), a = 1 - FX.seg(p, 0.3, 0.85);
    if (a <= 0) return;
    const a0 = -1.0, a1 = FX.lerp(a0, 2.4, q);
    g.lineCap = 'round';
    g.globalAlpha = 0.45 * a; g.strokeStyle = C[1]; g.lineWidth = 4.5 * S * a + 0.6; g.beginPath(); g.arc(t.x, t.y, R, a0, a1); g.stroke();
    g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4 * S * a + 0.4; g.beginPath(); g.arc(t.x, t.y, R, a0, a1); g.stroke();
    if (q > 0.6) Mfx39.pop(e, t, 6);
  },
  sweep(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 17 * S, q = FX.seg(p, 0, 0.26), a = 1 - FX.seg(p, 0.32, 0.9);
    if (a <= 0) return;
    const a0 = -0.6, a1 = FX.lerp(a0, 3.6, q), cy = t.y + 3 * S;
    g.lineCap = 'round';
    g.globalAlpha = 0.45 * a; g.strokeStyle = C[1]; g.lineWidth = 5 * S * a + 0.6; g.beginPath(); g.ellipse(t.x, cy, R, R * 0.42, 0, a0, a1); g.stroke();
    g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 1.6 * S * a + 0.4; g.beginPath(); g.ellipse(t.x, cy, R, R * 0.42, 0, a0, a1); g.stroke();
    if (q > 0.5) Mfx39.pop(e, t, 7);
  },
  peck(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, sx = t.x + 16 * S, sy = t.y - 24 * S, q = FX.seg(p, 0, 0.18), a = 1 - FX.seg(p, 0.2, 0.6);
    const x = FX.lerp(sx, t.x, q), y = FX.lerp(sy, t.y, q), q0 = Math.max(0, q - 0.3);
    if (a > 0) {
      FX.line(g, sx, sy, x, y, 2.2 * S * a + 0.4, C[1], 0.5 * a);
      FX.line(g, FX.lerp(sx, t.x, q0), FX.lerp(sy, t.y, q0), x, y, S + 0.4, '#ffffff', a);
    }
    if (q < 1) return;
    const s = FX.seg(p, 0.18, 0.4); if (s < 1) FX.star(g, t.x, t.y, (4 + 5 * s) * S, '#ffffff', 1 - s, 4);
    for (let j = 0; j < 3; j++) {
      const d = FX.seg(p, 0.2 + j * 0.06, 1); if (d <= 0 || d >= 1) continue;
      g.globalAlpha = 1 - d; g.fillStyle = j % 2 ? C[1] : '#ffffff';
      g.fillRect(Math.round(t.x - 6 + j * 6 + Math.sin(d * 9 + j) * 3), Math.round(t.y - 4 + d * 16), 3, 1);
    }
    Mfx39.pop(e, t, 5);
  },
  rush(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.2), a = 1 - FX.seg(p, 0.2, 0.6), x = FX.lerp(f.x, t.x + 6, q);
    if (a > 0) for (let j = 0; j < 4; j++) {
      const y = t.y - 7 * S + j * 4.5 * S, x0 = Math.min(f.x + 10, x + (14 + j * 7) * S);
      FX.line(g, x0, y, x, y, 1, j % 2 ? C[1] : '#ffffff', a * 0.8);
    }
    if (q < 1) return;
    const s = FX.seg(p, 0.2, 0.45); if (s < 1) FX.star(g, t.x, t.y, (5 + 6 * s) * S, '#ffffff', 1 - s, 4);
    Mfx39.pop(e, t, 6);
  },
  tail(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 15 * S, q = FX.seg(p, 0, 0.3), a = 1 - FX.seg(p, 0.35, 0.9), cx = t.x + 6 * S, cy = t.y - 2 * S;
    if (a <= 0) return;
    const a0 = -2.6, a1 = FX.lerp(a0, 1.2, q);
    g.lineCap = 'round';
    g.globalAlpha = 0.6 * a; g.strokeStyle = C[2]; g.lineWidth = 6 * S * a + 1; g.beginPath(); g.ellipse(cx, cy, R, R * 0.7, 0, a0, a1); g.stroke();
    g.globalAlpha = a; g.strokeStyle = C[1]; g.lineWidth = 2 * S * a + 0.5; g.beginPath(); g.ellipse(cx, cy, R, R * 0.7, 0, a0, a1); g.stroke();
    if (q > 0.7) { Mfx39.pop(e, t, 6); FX.once(e, 'dust', () => Explore.burst(t.x, 164, Math.round(6 * S), ['#d8ccb8', C[1]], 30 * S, 0.45, 60, 2)); }
  },
  vine(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.3), a = 1 - FX.seg(p, 0.5, 1);
    if (a <= 0 || q <= 0) return;
    for (let j = 0; j < 3; j++) {
      const bx = t.x + (j - 1) * 7 * S, top = 166 - q * (24 + (j % 2) * 6) * S;
      g.globalAlpha = a; g.strokeStyle = j === 1 ? C[1] : C[2]; g.lineWidth = 2 * S; g.beginPath();
      for (let y = 166, k = 0; y >= top; y -= 3, k++) { const x = bx + Math.sin(k * 0.9 + j * 2) * 2.5 * S; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
      g.fillStyle = C[0];
      for (let y = 163, k = 0; y > top + 2; y -= 6, k++) g.fillRect(Math.round(bx + (k % 2 ? 2 : -3) * S), Math.round(y), 1 + Math.round(S * 0.6), 1);
    }
    if (q >= 1) Mfx39.pop(e, t, 6);
  },
  wave(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C;
    g.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const q = FX.seg(p, j * 0.08, j * 0.08 + 0.32); if (q <= 0 || q >= 1) continue;
      const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), rr = (3 + 7 * q) * S;
      g.globalAlpha = 1 - q * 0.4; g.strokeStyle = j ? C[1] : '#ffffff'; g.lineWidth = 1.6 * S;
      g.beginPath(); g.arc(x + rr * 0.3, y, rr, Math.PI * 0.65, Math.PI * 1.35); g.stroke();
    }
    const s = FX.seg(p, 0.3, 0.8);
    if (s > 0 && s < 1) FX.ring(g, t.x, t.y, 4 + s * 14 * S, 1.6 * (1 - s) + 0.4, C[1], 1 - s, 0.9);
    if (p > 0.3) Mfx39.pop(e, t, 5);
  },
  breath(g, e, p) {
    const f = e.from, S = Math.min(1.9, e.S), C = e.C, T = e.heavy ? e.party.map(m => ({ x: m.x, y: m.y - 2 })) : [e.tp];
    g.globalCompositeOperation = 'lighter';
    FX.glow(g, f.x, f.y, 10 * S * (1 - p * 0.5), C[1], 0.55 * (1 - p * 0.6));
    for (const t of T) for (let j = 0; j < 18; j++) {
      const q = FX.seg(p, j * 0.016, j * 0.016 + 0.36); if (q <= 0 || q >= 1) continue;
      const sp = Math.sin(j * 12.9898 + e.seed), x = FX.lerp(f.x, t.x, q), y = Math.max(14, Math.min(174, FX.lerp(f.y, t.y, q) + sp * q * 7 * S)), rr = Math.max(1, Math.round((1.6 + q * 2.4) * S));
      g.globalAlpha = 0.88 * (1 - q * 0.55); g.fillStyle = C[j % 3];
      g.fillRect(Math.round(x - rr / 2), Math.round(y - rr / 2), rr, rr);
      if (j % 3 === 0) { g.globalAlpha = 0.45 * (1 - q); g.fillStyle = C[0]; g.fillRect(Math.round(x - rr), Math.round(y - rr), rr * 2, rr * 2); }
    }
    if (p > 0.3) T.forEach((t, j) => { FX.glow(g, t.x, 165, 14 * (1 - p), C[1], 0.25); FX.once(e, 'b' + j, () => { if (!e.miss) Explore.burst(t.x, t.y, Math.round(7 * S), [C[0], C[1], C[2]], 45 * S, 0.45); }); });
  },
  sword(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.8, e.S), C = e.C;
    for (let j = 0; j < 3; j++) {
      const q = FX.seg(p, j * 0.07, j * 0.07 + 0.24); if (q <= 0) continue;
      const sx = Math.max(16, Math.min(308, f.x + (j - 1) * 8 * S)), sy = Math.max(16, f.y - j * 3 * S), tx = t.x + (j - 1) * 4, ty = t.y + (j - 1) * 3;
      if (q < 1) {
        const x = FX.lerp(sx, tx, q), y = FX.lerp(sy, ty, q), an = Math.atan2(ty - sy, tx - sx), L = 7 * S, c = Math.cos(an), s = Math.sin(an);
        FX.line(g, x - c * L * 2.2, y - s * L * 2.2, x - c * L, y - s * L, 1.3 * S, C[1], 0.42);
        FX.line(g, x - c * L, y - s * L, x, y, 1.6 * S, '#ffffff', 1);
        FX.line(g, x - c * L - s * 2 * S, y - s * L + c * 2 * S, x - c * L + s * 2 * S, y - s * L - c * 2 * S, 1, C[1], 1);
      } else FX.once(e, 'w' + j, () => { if (!e.miss) Explore.burst(tx, ty, 5, ['#ffffff', C[1]], 42 * S, 0.35); });
    }
  },
  beam(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.9, e.S), C = e.C, on = FX.seg(p, 0, 0.06), a = 1 - FX.seg(p, 0.34, 0.62);
    if (a > 0) {
      const fl = 0.82 + 0.18 * Math.sin(p * 90), x = FX.lerp(f.x, t.x, on), y = FX.lerp(f.y, t.y, on);
      g.save(); g.globalCompositeOperation = 'lighter';
      FX.glow(g, f.x, f.y, 8 * S * fl, C[1], 0.65 * a);
      FX.star(g, f.x, f.y, 5 * S * fl, '#ffffff', a * 0.9, 4);
      FX.line(g, f.x, f.y, x, y, 4.4 * S * a * fl + 0.8, C[1], 0.55 * a);
      FX.line(g, f.x, f.y, x, y, 1.5 * S * a + 0.5, '#ffffff', a);
      if (on >= 1) FX.star(g, t.x, t.y, 6 * S * fl, '#ffffff', a * 0.85, 4);
      g.restore();
    }
    if (on < 1) return;
    const s = FX.seg(p, 0.05, 0.65); if (s < 1) FX.ring(g, t.x, t.y, 3 + s * 13 * S, 1.5 * (1 - s) + 0.4, C[1], 1 - s);
    Mfx39.pop(e, t, 7);
  },
};

// ============================================================
//  頭目特性與其他動靜的畫法（e.P 頭目／小兵的位置、e.c 顏色、e.party 隊員位置、e.mem 落在哪個隊員身上）
// ============================================================
const MK39 = {
  aoe(g, e, p) {
    const c = e.c, T = e.party, P = e.P;
    switch (e.sub) {
      case 'fire':      // 腳下噴出岩漿柱
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.07, j * 0.07 + 0.55); if (q <= 0 || q >= 1) return;
          const h = Math.round(Math.sin(q * Math.PI) * 38);
          g.globalAlpha = 0.85; g.fillStyle = '#c02810'; g.fillRect(m.x - 5, 166 - h, 10, h);
          g.fillStyle = c; g.fillRect(m.x - 3, 166 - h, 6, h); g.fillStyle = '#fff0a0'; g.fillRect(m.x - 1, 166 - h, 2, h);
          FX.once(e, 'f' + j, () => Explore.burst(m.x, 160, 10, ['#fff0a0', '#ff8a20', '#c02810'], 60, 0.6, 50, 1));
        });
        break;
      case 'water': {   // 一道浪從右邊捲過全隊
        const q = FX.seg(p, 0, 0.75), x = FX.lerp(330, -40, q), a = 0.55 * (1 - FX.seg(p, 0.6, 1));
        g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(x + 40, 167);
        for (let k = 0; k <= 40; k += 4) g.lineTo(x + 40 - k, 136 + Math.sin(k * 0.25 + p * 12) * 3 - Math.sin(k / 40 * Math.PI) * 8);
        g.lineTo(x, 167); g.closePath(); g.fill();
        FX.line(g, x + 4, 130, x + 36, 130 + Math.sin(p * 12) * 2, 2, '#ffffff', a);
        T.forEach((m, j) => { if (x < m.x) FX.once(e, 'w' + j, () => Explore.burst(m.x, m.y, 8, ['#ffffff', c], 55, 0.5, 80, 1)); });
        break;
      }
      case 'spirit':    // 天上落下光柱
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.08, j * 0.08 + 0.45); if (q <= 0 || q >= 1) return;
          const a = 1 - q, w = Math.round(2 + 6 * a);
          g.globalAlpha = 0.5 * a; g.fillStyle = c; g.fillRect(Math.round(m.x - w / 2), 0, w, m.y + 16);
          g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(Math.round(m.x), 0, 1, m.y + 16);
          FX.ring(g, m.x, 165, 4 + q * 12, 1.2, c, a, 0.3);
          if (q > 0.2) FX.once(e, 's' + j, () => Explore.burst(m.x, m.y, 8, ['#ffffff', c], 50, 0.45));
        });
        break;
      case 'sound':     // 一圈圈聲浪從頭目身上擴散
        for (let k = 0; k < 3; k++) {
          const q = FX.seg(p, k * 0.12, k * 0.12 + 0.6); if (q <= 0 || q >= 1) continue;
          const R = 8 + q * 240;
          FX.ring(g, P.x, P.y, R, 2 * (1 - q) + 0.5, k ? c : '#ffffff', 0.8 * (1 - q), 0.55);
          if (!k) T.forEach((m, j) => { if (R > P.x - m.x) FX.once(e, 'r' + j, () => Explore.burst(m.x, m.y, 6, ['#ffffff', c], 40, 0.4)); });
        }
        break;
      case 'sand': {    // 沙暴橫掃
        const a = 1 - FX.seg(p, 0.7, 1);
        for (let k = 0; k < 36; k++) {
          const u = p * 1.4 + (k * 0.137) % 1, x = 330 - (u % 1.2) * 380, y = 126 + (k * 37) % 40;
          g.globalAlpha = a * 0.8; g.fillStyle = k % 2 ? '#e0c080' : '#a08040'; g.fillRect(Math.round(x), y, 6, 1);
        }
        break;
      }
      case 'stone':     // 頭頂落石
        T.forEach((m, j) => {
          for (let k = 0; k < 2; k++) {
            const q = FX.seg(p, j * 0.06 + k * 0.12, j * 0.06 + k * 0.12 + 0.3); if (q <= 0) continue;
            if (q >= 1) { FX.once(e, 'st' + j + k, () => Explore.burst(m.x - 4 + k * 8, m.y + 6, 6, ['#d8ccb8', '#8a7a6a'], 40, 0.45, 70, 2)); continue; }
            const x = Math.round(m.x - 6 + k * 8), y = Math.round(FX.lerp(-8, m.y + 4, q * q));
            g.globalAlpha = 1; g.fillStyle = '#6a5a4a'; g.fillRect(x, y, 6, 5); g.fillStyle = '#b8a898'; g.fillRect(x + 1, y, 3, 2);
          }
        });
        break;
      case 'meteor':    // 斜斜落下的流星
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.09, j * 0.09 + 0.3); if (q <= 0) return;
          if (q >= 1) { FX.once(e, 'm' + j, () => { Explore.burst(m.x, m.y, 12, ['#ffffff', '#ffd060', '#ff8020'], 60, 0.5); }); const s = FX.seg(p, j * 0.09 + 0.3, j * 0.09 + 0.6); if (s < 1) FX.ring(g, m.x, 165, 4 + s * 16, 1.5, c, 1 - s, 0.3); return; }
          const sx = m.x + 60, sy = -10, x = FX.lerp(sx, m.x, q), y = FX.lerp(sy, m.y, q);
          FX.line(g, FX.lerp(sx, m.x, Math.max(0, q - 0.35)), FX.lerp(sy, m.y, Math.max(0, q - 0.35)), x, y, 3, c, 0.6);
          FX.glow(g, x, y, 6, '#ffb040', 0.8); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
        });
        break;
      case 'miasma':    // 屍氣團團冒起
        T.forEach((m, j) => {
          for (let k = 0; k < 4; k++) {
            const q = FX.seg(p, j * 0.05 + k * 0.08, j * 0.05 + k * 0.08 + 0.7); if (q <= 0 || q >= 1) continue;
            g.globalAlpha = 0.4 * Math.sin(q * Math.PI); g.fillStyle = k % 2 ? c : '#503060';
            g.beginPath(); g.arc(m.x + (k - 1.5) * 6, m.y + 4 - q * 12, 3 + q * 8, 0, Math.PI * 2); g.fill();
          }
        });
        break;
      default: {        // 震波從頭目腳下推過來
        const q = FX.seg(p, 0, 0.6), R = 10 + q * 220;
        if (q < 1) { FX.ring(g, P.x, 165, R, 3 * (1 - q) + 0.5, c, 1 - q, 0.18); FX.ring(g, P.x, 165, R * 0.8, 1, '#ffffff', 0.7 * (1 - q), 0.18); }
        T.forEach((m, j) => { if (R > P.x - m.x) FX.once(e, 'd' + j, () => Explore.burst(m.x, 163, 6, ['#d8ccb8', c], 40, 0.45, 70, 2)); });
      }
    }
    return { flash: p < 0.12 ? 0.2 * (1 - p / 0.12) : 0 };
  },
  // 回復：四周的光點往身上收
  absorb(g, e, p) {
    const P = e.P, c = e.c;
    for (let j = 0; j < 18; j++) {
      const q = FX.seg(p, (j % 6) * 0.05, (j % 6) * 0.05 + 0.6); if (q <= 0 || q >= 1) continue;
      const an = j * 2.39996 + e.seed, R = (1 - q * q) * (30 + (j % 3) * 14) * P.S;
      g.globalAlpha = Math.sin(q * Math.PI); g.fillStyle = j % 3 ? c : '#ffffff';
      g.fillRect(Math.round(P.x + Math.cos(an) * R), Math.round(P.y + Math.sin(an) * R * 0.8), 2, 2);
    }
    const s = FX.seg(p, 0.55, 1); if (s > 0 && s < 1) FX.glow(g, P.x, P.y, P.h * 0.5 * (0.6 + 0.4 * Math.sin(s * Math.PI)), c, 0.45 * (1 - s));
  },
  // 甲殼重新凝固：碎片從四周飛回身上
  reshell(g, e, p) {
    const P = e.P, c = e.c, dk = Mfx39.dim(c, 0.55);
    for (let j = 0; j < 10; j++) {
      const q = FX.seg(p, j * 0.025, j * 0.025 + 0.45); if (q <= 0) continue;
      const an = j * Math.PI / 5 + e.seed, k = 1 - (1 - q) * (1 - q), R = FX.lerp(P.h * 0.9, P.h * 0.32, k);
      const a = q >= 1 ? 1 - FX.seg(p, 0.55, 0.8) : 1; if (a <= 0) continue;
      const x = Math.round(P.x + Math.cos(an) * R), y = Math.round(P.y + Math.sin(an) * R * 0.9);
      g.globalAlpha = a; g.fillStyle = dk; g.fillRect(x - 3, y - 2, 6, 4); g.fillStyle = c; g.fillRect(x - 2, y - 2, 4, 2);
    }
    const s = FX.seg(p, 0.45, 0.9); if (s > 0 && s < 1) FX.ring(g, P.x, P.y, P.h * (0.35 + 0.25 * s), 2 * (1 - s) + 0.5, c, 1 - s, 0.9);
    if (p > 0.45) FX.once(e, 'clk', () => Explore.burst(P.x, P.y, 12, ['#ffffff', c], 50, 0.4));
  },
  // 甲殼、防禦被敲碎：碎片往外噴
  shatter(g, e, p) {
    const P = e.P, c = e.c, q = FX.seg(p, 0, 0.8);
    for (let j = 0; j < 12; j++) {
      const an = j * 0.5236 + e.seed, v = (30 + (j % 3) * 12) * P.S, x = Math.round(P.x + Math.cos(an) * v * q), y = Math.round(P.y + Math.sin(an) * v * q + 40 * q * q);
      g.globalAlpha = 1 - q; g.fillStyle = j % 3 ? c : '#ffffff';
      g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 3, y + 1); g.lineTo(x - 1, y + 2); g.closePath(); g.fill();
    }
    FX.once(e, 'b', () => Explore.burst(P.x, P.y, 10, ['#ffffff', c], 60, 0.4));
    return { flash: p < 0.1 ? 0.15 * (1 - p / 0.1) : 0 };
  },
  // 漲潮：身前升起水幕
  tideHi(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.35), a = 1 - FX.seg(p, 0.6, 1), x0 = Math.round(P.x - P.h * 0.75), w = Math.round(P.h * 0.35);
    for (let x = x0; x < x0 + w; x += 2) {
      const hgt = Math.round(q * (P.h + 14) * (0.85 + 0.15 * Math.sin(x * 0.7 + p * 10)));
      g.globalAlpha = 0.35 * a; g.fillStyle = '#4a90e0'; g.fillRect(x, 166 - hgt, 2, hgt);
      g.globalAlpha = 0.8 * a; g.fillStyle = '#e0f4ff'; g.fillRect(x, 166 - hgt, 2, 1);
    }
    if (p > 0.3) FX.once(e, 'sp', () => Explore.burst(x0 + w / 2, 166 - P.h, 10, ['#ffffff', '#80c0ff'], 40, 0.6, 80, 1));
  },
  // 退潮：周身冒出霞霧
  tideLo(g, e, p) {
    const P = e.P;
    for (let j = 0; j < 10; j++) {
      const q = FX.seg(p, j * 0.04, j * 0.04 + 0.7); if (q <= 0 || q >= 1) continue;
      const an = j * 0.628 + e.seed, R = P.h * (0.3 + 0.4 * q);
      g.globalAlpha = 0.3 * Math.sin(q * Math.PI); g.fillStyle = j % 2 ? '#f0b0d8' : '#ffd8e8';
      g.beginPath(); g.arc(P.x + Math.cos(an) * R, P.y + Math.sin(an) * R * 0.6, 3 + 6 * q, 0, Math.PI * 2); g.fill();
    }
  },
  // 分身：身邊冒出三個殘影
  clones(g, e, p) {
    const P = e.P, sz = Math.round(P.h * 0.6);   // 殘影小一點、淡一點，不要蓋滿戰場
    let spr = null; try { spr = Explore.enemySprite(e.id, Math.round(P.h / 2)); } catch (x) { }
    if (!spr) return;
    const sil = Mfx39.sil(spr, '#a8d8ff');
    [[-P.h * 0.72, 3], [P.h * 0.62, -2], [P.h * 0.08, -P.h * 0.42]].forEach(([ox, oy], j) => {
      const q = FX.seg(p, j * 0.1, j * 0.1 + 0.35), a = Math.min(q, 1 - FX.seg(p, 0.7, 1)); if (a <= 0) return;
      const x = Math.round(P.x - sz / 2 + ox * 0.8), y = Math.round(P.y + P.h / 2 - sz + oy * 0.6);
      const qr = MonArt.padRect ? MonArt.padRect(spr, x, y, sz, sz) : [x, y, sz, sz];
      g.globalAlpha = 0.28 * a; g.drawImage(spr, 0, 0, spr.width, spr.height, qr[0], qr[1], qr[2], qr[3]);
      if (sil) { g.globalAlpha = 0.14 * a; g.drawImage(sil, 0, 0, sil.width, sil.height, qr[0], qr[1], qr[2], qr[3]); }
      if (q < 1) FX.ring(g, x + sz / 2, y + sz / 2, 4 + q * sz * 0.5, 1, '#e0f4ff', 1 - q);
    });
  },
  // 齒輪：從畫面外轉進身體
  gear(g, e, p) {
    const P = e.P, c = e.c, q = FX.seg(p, 0, 0.5), k = 1 - (1 - q) * (1 - q), a = 1 - FX.seg(p, 0.6, 0.85);
    if (a <= 0) return;
    const x = FX.lerp(330, P.x + P.h * 0.15, k), y = FX.lerp(P.y - P.h * 0.8, P.y - P.h * 0.1, k), R = 5 * P.S, rot = p * 14;
    g.globalAlpha = a; g.fillStyle = c;
    for (let j = 0; j < 8; j++) { const an = rot + j * Math.PI / 4; g.fillRect(Math.round(x + Math.cos(an) * R) - 1, Math.round(y + Math.sin(an) * R) - 1, 3, 3); }
    g.beginPath(); g.arc(x, y, R * 0.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y, R * 0.3, 0, Math.PI * 2); g.fill();
    if (q >= 1) FX.once(e, 'clk', () => Explore.burst(x, y, 12, ['#ffffff', '#ffe080', c], 55, 0.4));
  },
  // 凝聚劍意：小劍從四面往頭頂收攏（嚴格收在 HUD 下方，不飛出畫面上緣）
  focus(g, e, p) {
    const P = e.P, c = e.c, cx = Math.min(284, P.x), cy = Math.max(38, P.top - 2), a = 1 - FX.seg(p, 0.7, 1);
    const maxR = Math.min(34 * P.S, cy - 16, 312 - cx + 10);
    if (a > 0) for (let j = 0; j < 6; j++) {
      const q = FX.seg(p, j * 0.04, j * 0.04 + 0.5); if (q <= 0) continue;
      const an = j * Math.PI / 3 + e.seed, k = 1 - (1 - q) * (1 - q), R = FX.lerp(Math.max(16, maxR), 6, k), x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R * 0.48, c1 = Math.cos(an), s1 = Math.sin(an);
      FX.line(g, x, y, x + c1 * 6, y + s1 * 3.2, 1.5, '#ffffff', a);
      FX.line(g, x + c1 * 6, y + s1 * 3.2, x + c1 * 10, y + s1 * 5.4, 1.2, c, a * 0.75);
    }
    const s = FX.seg(p, 0.5, 0.9); if (s > 0 && s < 1) FX.star(g, cx, cy, 3 + s * 6, '#ffffff', 1 - s, 4);
  },
  // 魅惑、渡魂：隊員身上繞著紫光
  charm(g, e, p) {
    const m = e.mem; if (!m) return;
    const a = 1 - FX.seg(p, 0.75, 1);
    for (let j = 0; j < 10; j++) {
      const an = p * 9 + j * 0.628, R = (14 - p * 8) * (0.6 + 0.4 * (j % 2));
      g.globalAlpha = a * 0.9; g.fillStyle = j % 2 ? '#ff80c0' : (e.c || '#c060ff');
      g.fillRect(Math.round(m.x + Math.cos(an) * R), Math.round(m.y - 4 + Math.sin(an) * R * 0.5), 2, 2);
    }
    const h = FX.seg(p, 0.25, 1);
    if (h > 0 && h < 1) {
      const x = Math.round(m.x) - 2, y = Math.round(m.y - 20 - h * 10);
      g.globalAlpha = 1 - h; g.fillStyle = '#ff60a0';
      g.fillRect(x, y, 2, 1); g.fillRect(x + 3, y, 2, 1); g.fillRect(x - 1, y + 1, 7, 2); g.fillRect(x, y + 3, 5, 1); g.fillRect(x + 1, y + 4, 3, 1); g.fillRect(x + 2, y + 5, 1, 1);
    }
  },
  // 狂怒：腳下竄起火舌
  rage(g, e, p) {
    const P = e.P, c = e.c;
    for (let j = 0; j < 12; j++) {
      const q = FX.seg(p, (j % 4) * 0.08, (j % 4) * 0.08 + 0.5); if (q <= 0 || q >= 1) continue;
      const x = P.x - P.h * 0.45 + (j / 11) * P.h * 0.9, y = P.feet - q * P.h * 1.1;
      g.globalAlpha = 1 - q; g.fillStyle = j % 3 ? c : '#ffd060'; g.fillRect(Math.round(x), Math.round(y), 2, 4 + Math.round((1 - q) * 4));
    }
    const s = FX.seg(p, 0, 0.5); if (s < 1) FX.ring(g, P.x, P.y, P.h * (0.3 + 0.5 * s), 2 * (1 - s) + 0.5, c, 1 - s, 0.85);
  },
  // 其他特性發作：從身上盪開兩圈
  pulse(g, e, p) {
    const P = e.P, c = e.c;
    for (let k = 0; k < 2; k++) {
      const q = FX.seg(p, k * 0.15, k * 0.15 + 0.6); if (q <= 0 || q >= 1) continue;
      FX.ring(g, P.x, P.y, 6 + q * P.h * 1.1, 2.2 * (1 - q) + 0.4, k ? '#ffffff' : c, 1 - q, 0.8);
    }
    FX.once(e, 'b', () => Explore.burst(P.x, P.y, 10, ['#ffffff', c], 50, 0.5));
  },
  // 召喚：腳下的法陣＋光柱
  summon(g, e, p) {
    const P = e.P, c = e.c, fy = P.feet + 1, rx = P.h * 0.55, a = 1 - FX.seg(p, 0.65, 1), q = FX.seg(p, 0, 0.3);
    if (a <= 0) return;
    FX.ring(g, P.x, fy, rx * q, 1.5, c, a, 0.32);
    FX.ring(g, P.x, fy, rx * q * 0.65, 1, '#ffffff', a * 0.7, 0.32);
    for (let j = 0; j < 8; j++) {
      const an = p * 3 + j * Math.PI / 4;
      g.globalAlpha = a; g.fillStyle = j % 2 ? c : '#ffffff';
      g.fillRect(Math.round(P.x + Math.cos(an) * rx * q) - 1, Math.round(fy + Math.sin(an) * rx * q * 0.32) - 1, 2, 2);
    }
    const s = FX.seg(p, 0.15, 0.6);
    if (s > 0 && s < 1) { const w = Math.round(rx * 1.2 * (1 - s * 0.5)); g.globalAlpha = 0.45 * (1 - s); g.fillStyle = c; g.fillRect(Math.round(P.x - w / 2), Math.round(fy - P.h * 1.3), w, Math.round(P.h * 1.3)); }
    if (p > 0.3) FX.once(e, 'b', () => Explore.burst(P.x, P.y, 12, ['#ffffff', c], 45, 0.5));
  },
  // 開始蓄力：一圈紅光往身上收，再吼一聲盪開（半徑收在畫面內不剪裁）
  charge(g, e, p) {
    const P = e.P, c = '#ff3a20', q = FX.seg(p, 0, 0.55);
    const maxR = Math.min(P.h * 0.85, P.y - 14, 174 - P.y, 76);
    if (q < 1) FX.ring(g, P.x, P.y, FX.lerp(Math.max(24, maxR), Math.min(18, P.h * 0.25), q * q), 2.5 * q + 0.5, c, 0.9 * Math.sin(q * Math.PI) + 0.1, 0.78);
    const s = FX.seg(p, 0.5, 1);
    if (s > 0 && s < 1) { FX.ring(g, P.x, P.y, Math.min(24, P.h * 0.3) + s * Math.max(24, maxR * 0.95), 3 * (1 - s) + 0.5, '#ffffff', 1 - s, 0.7); FX.glow(g, P.x, P.y, Math.min(54, P.h * 0.55), c, 0.55 * (1 - s)); }
    if (p > 0.5) FX.once(e, 'roar', () => { Explore.shake = Math.max(Explore.shake || 0, 0.32); Explore.burst(P.x, P.y, 16, ['#ffffff', '#ff8060', c], 66, 0.5); });
    return { dark: 0.16 * Math.sin(Math.min(1, p / 0.6) * Math.PI) };
  },
  // 蓄起的力量、特性被打散
  fizzle(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.9);
    for (let j = 0; j < 14; j++) {
      const an = j * 0.4488 + e.seed, R = (6 + q * 28) * Math.min(1.5, P.S);
      const px = Math.round(P.x + Math.cos(an) * R), py = Math.round(P.y + Math.sin(an) * R * 0.75 - q * 5);
      if (px < 4 || px > 316 || py < 12 || py > 176) continue;
      g.globalAlpha = (1 - q) * 0.8; g.fillStyle = j % 2 ? '#a0a0a8' : '#e0d8d0';
      g.fillRect(px, py, 2, 2);
    }
  },
  // 被定住：頭上轉圈的星星（不蓋到頂端 HUD）
  stun(g, e, p) {
    const P = e.P, a = 1 - FX.seg(p, 0.75, 1), sy = Math.max(20, P.top - 10);
    for (let j = 0; j < 3; j++) { const an = p * 9 + j * 2.094; FX.star(g, P.x + Math.cos(an) * Math.min(18, 10 * P.S), sy + Math.sin(an) * 3, 3.4, '#ffe060', a * (0.65 + 0.35 * Math.sin(an)), 4); }
  },
  // 比武：對面的人回復、助陣
  fheal(g, e, p) {
    const P = e.P, a = 1 - FX.seg(p, 0.6, 1);
    FX.glow(g, P.x, P.y, P.h * 0.45, '#70ff90', 0.4 * a);
    for (let j = 0; j < 8; j++) {
      const q = FX.seg(p, j * 0.06, j * 0.06 + 0.6); if (q <= 0 || q >= 1) continue;
      g.globalAlpha = 1 - q; g.fillStyle = j % 2 ? '#b0ffc0' : '#ffffff';
      g.fillRect(Math.round(P.x - P.h * 0.3 + (j * 0.137 % 1) * P.h * 0.6), Math.round(P.y + P.h * 0.3 - q * P.h * 0.9), 2, 2);
    }
  },
  fbuff(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.6);
    if (q < 1) FX.ring(g, P.x, P.feet, P.h * (0.2 + 0.5 * q), 2 * (1 - q) + 0.5, '#ff6040', 1 - q, 0.35);
    for (let j = 0; j < 3; j++) {
      const s = FX.seg(p, j * 0.1, j * 0.1 + 0.6); if (s <= 0 || s >= 1) continue;
      const x = Math.round(P.x - 8 + j * 8), y = Math.round(P.y + 4 - s * 18);
      g.globalAlpha = 1 - s; g.fillStyle = '#ffb060'; g.fillRect(x, y, 1, 5); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 2, y + 2, 5, 1);
    }
  },
  // 隊員身上的異狀：中毒冒紫泡、虛弱灰氣往下沉、封氣一圈藍色封印
  status(g, e, p) {
    const m = e.mem; if (!m) return;
    const a = 1 - FX.seg(p, 0.7, 1);
    if (e.sub === 'seal') {
      const q = FX.seg(p, 0, 0.35);
      FX.ring(g, m.x, m.y - 2, 4 + q * 7, 1.4, '#70c8ff', a, 0.9);
      FX.line(g, m.x - 5 * q, m.y - 7 * q - 2, m.x + 5 * q, m.y + 7 * q - 2, 1, '#d8f0ff', a);
      FX.line(g, m.x + 5 * q, m.y - 7 * q - 2, m.x - 5 * q, m.y + 7 * q - 2, 1, '#d8f0ff', a);
      return;
    }
    const weak = e.sub === 'weak';
    for (let j = 0; j < 7; j++) {
      const q = FX.seg(p, j * 0.07, j * 0.07 + 0.55); if (q <= 0 || q >= 1) continue;
      const x = Math.round(m.x - 8 + (j * 0.37 % 1) * 16), y = Math.round(weak ? m.y - 12 + q * 16 : m.y + 6 - q * 20), s = weak ? 2 : 1 + (j % 3);
      g.globalAlpha = a * (1 - q * 0.5); g.fillStyle = weak ? (j % 2 ? '#8090a0' : '#c0c8d0') : (j % 2 ? '#a060e0' : '#d8a8ff');
      g.fillRect(x, y, s, s);
    }
  },
  // 反震：一道光從頭目身上彈回出手的人
  reflect(g, e, p) {
    const P = e.P, m = e.mem; if (!m) return;
    const q = FX.seg(p, 0, 0.45), x = FX.lerp(P.x - P.h * 0.3, m.x, q), y = FX.lerp(P.y, m.y - 2, q);
    if (q < 1) { FX.line(g, FX.lerp(P.x - P.h * 0.3, m.x, Math.max(0, q - 0.3)), FX.lerp(P.y, m.y - 2, Math.max(0, q - 0.3)), x, y, 2, e.c, 0.6); FX.star(g, x, y, 3, '#ffffff', 1, 4); }
    else FX.once(e, 'b', () => Explore.burst(m.x, m.y - 2, 6, ['#ffffff', e.c], 40, 0.35));
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  if (typeof VFX !== 'undefined') VFX.m39 = function (g, e, p) { Mfx39.raw = true; try { return Mfx39.fx(g, e, p); } catch (err) { return {}; } finally { Mfx39.raw = false; } };

  // 前搖：上一個人出手後要等一拍，下一個是妖物的話，在這一拍的最後一段做前搖（不改等待的長短）
  const bt0 = Explore.beat;
  if (bt0) Explore.beat = function (fn, ms) {
    try { if (typeof fn === 'function' && ms > 0 && Mfx39.live() && String(fn).indexOf('turnStep') >= 0) Mfx39.predict(ms); } catch (e) { }
    return bt0.apply(this, arguments);
  };
  // 誰在出手
  const eh0 = Explore.enemyHit;
  if (eh0) Explore.enemyHit = function (heavy, mul, i) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !r.battle) return eh0.apply(this, arguments);
    const prev = Mfx39.cur; Mfx39.cur = { x: r.battle, heavy: !!heavy, i: i || 0 };
    try { return eh0.apply(this, arguments); } finally { Mfx39.cur = prev; }
  };
  const aa0 = Explore.addAttack;
  if (aa0) Explore.addAttack = function (a) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !r.battle || !a) return aa0.apply(this, arguments);
    const st = !!a.stun, prev = Mfx39.cur; Mfx39.cur = { x: a };
    try { return aa0.apply(this, arguments); }
    finally { Mfx39.cur = prev; try { Mfx39.wind.delete(a); if (st && r.battle) Mfx39.mechFx(r.battle, 'stun', { at: a }); } catch (e) { } }
  };
  // 挑中目標（閃不閃得過）就是出手的那一刻
  const dg0 = Explore.dodged;
  if (dg0) Explore.dodged = function (id, heavy) {
    const out = dg0.apply(this, arguments);
    try { const c = Mfx39.cur; if (c && !c.done && Mfx39.live()) { c.done = true; Mfx39.strike(c.x, id, !!(heavy || c.heavy), !!out, c.i || 0); } } catch (e) { }
    return out;
  };
  // 主將這一下：被定住、開始蓄力、蓄力被打散、重擊後的魅惑
  const em1 = Explore.enemyMain;
  if (em1) Explore.enemyMain = function () {
    const r = Explore.run, b = r && r.battle;
    if (!Mfx39.live(r) || !b) return em1.apply(this, arguments);
    const st = !!b.stun, ch = !!b.charging, cm = Mfx39.charmed(b);
    const out = em1.apply(this, arguments);
    try {
      Mfx39.wind.delete(b);
      if (r.battle === b) {
        if (st) { Mfx39.mechFx(b, 'stun', { c: '#ffe060' }); if (ch) Mfx39.mechFx(b, 'fizzle', { d: 0.1 }); }
        Mfx39.charmed(b).filter(k => !cm.includes(k)).forEach((k, j) => Mfx39.mechFx(b, 'charm', { to: k, d: 0.12 + j * 0.1 }));
      }
    } catch (e) { }
    return out;
  };
  // 回合結束：頭目特性發作
  const lg0 = Explore.log;
  if (lg0) Explore.log = function (text, cls) { if (Mfx39.cap) Mfx39.cap.push([text, cls]); return lg0.apply(this, arguments); };
  const re0 = Explore.roundEnd;
  if (re0) Explore.roundEnd = function () {
    const r = Explore.run, b = r && r.battle;
    if (!Mfx39.live(r) || !b || r.over) return re0.apply(this, arguments);
    let s0 = null; try { s0 = Mfx39.snap(r, b); } catch (e) { }
    Mfx39.cap = []; Mfx39.brewDrop = 0;
    try { return re0.apply(this, arguments); }
    finally { const logs = Mfx39.cap || []; Mfx39.cap = null; try { if (s0) Mfx39.diff(r, b, s0, logs); } catch (e) { } }
  };
  // 反震：打頭目的人被彈回一道光
  const he0 = Explore.hitEnemy;
  if (he0) Explore.hitEnemy = function (raw, crit, id) {
    const out = he0.apply(this, arguments);
    try { const r = Explore.run, b = r && r.battle; if (b && b.lastReflect > 0 && Mfx39.live(r) && r.party.includes(id)) Mfx39.mechFx(b, 'reflect', { to: id }); } catch (e) { }
    return out;
  };
  // 妖物讓隊員中毒、虛弱、封氣；回合結束毒性發作
  if (typeof Brew !== 'undefined' && Brew.inflict && Brew.tick) {
    const bi0 = Brew.inflict;
    Brew.inflict = function (src, elite, r, b) {
      const st = typeof ENEMY_STATUS !== 'undefined' ? ENEMY_STATUS[src] : null, t = Explore.anim && Explore.anim.hurt && Explore.anim.hurt.id;
      const was = st && t && b && b.mst && b.mst[t] ? b.mst[t][st] || 0 : 0;
      const out = bi0.apply(this, arguments);
      try { if (st && t && b && Mfx39.live(r) && b.mst && b.mst[t] && (b.mst[t][st] || 0) > was) Mfx39.mechFx(b, 'status', { to: t, sub: st, d: 0.12 }); } catch (e) { }
      return out;
    };
    const bk0 = Brew.tick;
    Brew.tick = function (r, b) {
      const p0 = r ? r.pool : 0, ps = b && b.mst ? Object.keys(b.mst).filter(id => b.mst[id].poison > 0) : [];
      const out = bk0.apply(this, arguments);
      try { if (Mfx39.live(r) && b) { Mfx39.brewDrop += Math.max(0, p0 - r.pool); ps.forEach((id, j) => Mfx39.mechFx(b, 'status', { to: id, sub: 'poison', d: j * 0.08 })); } } catch (e) { }
      return out;
    };
  }
  // 蓄力、破甲、比武對手的回復與助陣
  const ev0 = Explore.emit;
  Explore.emit = function (ev, data) {
    const out = ev0 ? ev0.apply(this, arguments) : undefined;
    try {
      const r = Explore.run, b = r && r.battle, d = data || {};
      if (b && Mfx39.live(r)) {
        if (ev === 'charge') Mfx39.mechFx(b, 'charge');
        else if (ev === 'break') Mfx39.mechFx(b, 'shatter');
        else if (d.foe && (ev === 'heal' || ev === 'buff')) { const u = b.order && b.order[b.oi], x = u && u.x ? u.x : b; Mfx39.mechFx(b, ev === 'heal' ? 'fheal' : 'fbuff', { at: x }); }
      }
    } catch (e) { }
    return out;
  };
  // 預兆與蓄力的氣：畫在招式特效那一層的上面
  const df0 = Explore.drawFx;
  Explore.drawFx = function (g) {
    const out = df0 ? df0.apply(this, arguments) : undefined;
    if (Mfx39.live()) { Mfx39.raw = true; try { Mfx39.layer(g); } catch (e) { } finally { Mfx39.raw = false; } }
    return out;
  };
  // 畫身體：前搖往後縮、出手拉長、蓄力發抖發紅（只改這一張貼圖畫在哪、畫多大）
  const d0 = Explore.draw;
  if (!d0) return;
  Explore.draw = function (g) {
    const r = Explore.run, b = r && r.battle;
    if (!g || !b || !Mfx39.live(r)) return d0.apply(this, arguments);
    try { Mfx39.track(b); } catch (e) { }
    const now = Mfx39.now(), T = new Map();
    try { for (const x of [b, ...(b.adds || [])]) { if (x !== b && !(x.hp > 0)) continue; const t = Mfx39.tf(x, now); if (t) T.set(x, t); } } catch (e) { }
    if (!T.size || !Explore.enemySprite) return d0.apply(this, arguments);
    const es0 = Explore.enemySprite, tag = new Map(), own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    Explore.enemySprite = function (id) { const c = es0.apply(this, arguments); if (c) tag.set(c, id); return c; };
    g.drawImage = function (img) {
      if (!Mfx39.raw && arguments.length >= 9) {
        const id = tag.get(img);
        if (id !== undefined) {
          let tf = null;
          try { const u = MonArt.innerX ? MonArt.innerX(img, arguments[5], arguments[7]) : [arguments[5], arguments[7]]; const x = Mfx39.which(b, id, u[0], u[1]); tf = x && T.get(x); } catch (e) { }
          if (tf) return Mfx39.paint(g, di0, arguments, tf);
        }
      }
      return di0.apply(this, arguments);
    };
    try { return d0.apply(this, arguments); }
    finally {
      Explore.enemySprite = es0;
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
  };
})();
