// ============================================================
//  v100：異種的特別招式、等級和強度
//  ・每一種異種都有一招自己的招式（ELITE100.SK），代替同類原本的招式；出手的機會照 MSK42.P_ELITE
//    打中之後的效果：中毒、虛弱、封氣（用 v37brew 的狀態）、吸血、擺出守勢（一時很難打傷）、越打越兇、
//    叫同類來幫忙（一場一次）、回復生命
//  ・隨機遇到的異種（寶箱跳出來的也算），等級照這一層的樓層等級（ELITE100.LV_UP 可以往上加）；
//    同一層的一般妖物照舊。劇情精英戰、赤鱗蜥王和百屍陣的等級不變
//    v112（2026-12-16）：異種等級改成「這一層的樓層等級和這一層一般妖物（照周目調整後）的最高等級，取高的那個，再 +LV_UP」，
//    所以不會比同一帶的一般妖物低，地區越深越高，二三周目跟著一般妖物一起往上。
//    劇情精英戰（墨羽、蘇嵐、姜鐵兒、玄塵事件，赤鱗蜥王、百屍陣）也至少拉到這一層一般妖物的最高等級（不加 LV_UP、不乘強度倍率）
//  ・強度跟著等級差走：出門的人平均等級比異種低，牠就更強；高出越多，牠就越弱（ELITE100.CURVE，中間照線性）
//  ・圖鑑：打倒過的異種，「招式」那一行寫自己的招式
//  （載入順序：放在 v42skill、v49mskill、v86elite、v90mon 之後；等級在 load 後再包 Explore.lvSpec，排在最外面）
// ============================================================
const ELITE100 = {
  // [招式名, 1＝群體, 效果, 叫來的同類]
  SK: {
    rat: ['金牙碎鐵', 0, 'weak'],
    scorpion: ['七色晶毒', 0, 'poison'],
    wilddog: ['三目攝魂', 0, 'seal'],
    boneknight: ['陰骨劍氣', 1, 'weak'],
    wildfox: ['白眉吸元', 0, 'drain'],
    redfox: ['群狐聽令', 1, 'call'],
    foxguard: ['守壇不退', 0, 'shell'],
    puppet: ['玄鐵披身', 0, 'shell'],
    gearspider: ['吐出小蛛', 0, 'call'],
    swordghost: ['劍痴一劍', 0, 'rage'],
    swordcrow: ['寒鐵羽雨', 1, 'seal'],
    jaderabbit: ['搗藥回春', 0, 'mend'],
    starmoth: ['星砂迷眼', 1, 'weak'],
    warhorse: ['烈火奔蹄', 1, 'rage'],
    banneret: ['帥旗召兵', 0, 'call', 'oldsoldier'],
    xiacrane: ['千年吐納', 1, 'mend'],
    peachspirit: ['盤根吸髓', 0, 'drain'],
    xiacarp: ['鯉躍龍門', 0, 'rage'],
    jiaoghost: ['黑珠悲歌', 1, 'seal'],
    lanternfish: ['冥燈引魚', 0, 'call'],
    mirrorimp: ['千鏡照形', 1, 'weak'],
    regretwisp: ['執念噬心', 0, 'drain'],
    thunderroc: ['九天雷擊', 1, 'seal'],
    clockturtle: ['漏壺倒流', 0, 'mend'],
    oreghoul: ['礦石護體', 0, 'shell'],
    firesteed: ['冥火拉魂', 0, 'drain'],
    icegolem: ['凝冰為甲', 0, 'shell'],
    gearvine: ['鐵藤絞刺', 0, 'poison'],
    swordbamboo: ['萬刃齊落', 1, 'weak'],
    starbones: ['星圖封脈', 1, 'seal'],
    beaconfire: ['狼煙招兵', 1, 'call'],
    hazenewt: ['斷尾重生', 0, 'mend'],
    bloodcoral: ['血枝吸髓', 0, 'drain'],
    shadowhound: ['噬影', 0, 'seal'],
    cavelord: ['呼喚蜥群', 1, 'call', 'lizard'],
    horde: ['屍牆', 1, 'shell', 'zombie'],
  },
  DRAIN: 0.6,          // 吸血：打掉的生命有幾成回到自己身上
  SHELL: 0.5,          // 守勢：受到的傷害 ×0.5
  SHELL_T: 1,          // 守勢維持到第幾回合之後（這一回合＋下一回合）
  RAGE: 1.15, RAGE_MAX: 3,   // 越打越兇：每次攻擊 ×1.15，最多三次
  MEND: 0.12,          // 回復：最大生命的幾成
  CALL_LV: 4,          // 叫來的同類比自己低幾級
  LV_UP: 2,            // 異種等級 = max(樓層等級, 這一層一般妖物的最高等級) + LV_UP（v112：0 → 2）
  // 等級差（出門的人平均等級 − 異種等級）→ 強度倍率（生命、攻擊都乘）
  // 2026-12-14 用 19 種異種、3 份模擬存檔量過（滿體力、挑最好的兩人加少掌櫃）：
  // 低 10 級約一成、低 5 級約兩成、同級約五成、高 5 級約八成、高 10 級約九成五
  CURVE: [[-15, 1], [-10, 1], [-5, 1.26], [0, 1.36], [5, 1.36], [10, 1.17], [15, 1.05], [20, 1]],
};

const Elite100 = {
  sk(id) { const s = ELITE100.SK[id]; return s ? { name: s[0], aoe: !!s[1], kind: s[2], kin: s[3] || id } : null; },
  // 這隻有沒有自己的招式：異種出手（隨機遇到的、寶箱、劇情精英戰），或本身就是異種的赤鱗蜥王、百屍陣
  owns(x) {
    if (!x || x.boss || x.add || !ELITE100.SK[x.id]) return false;
    return !!(x.el86 || (typeof Elite86 !== 'undefined' && Elite86.isOwn && Elite86.isOwn(x.id)));
  },
  // 這一層異種的等級
  lv(r) {
    const f = typeof Explore !== 'undefined' && Explore.floorDef ? Explore.floorDef() : null;
    const L = f && Number(f.lv);
    if (!(Number.isFinite(L) && L > 0)) return null;
    return Math.max(1, Math.round(Math.max(L, Elite100.floorMax(f)) + ELITE100.LV_UP));
  },
  // v112：這一層一般妖物（不算頭目）照周目、季節調整之後的最高等級；不擲骰，重播時也一樣
  floorMax(f) {
    if (!f || !Array.isArray(f.enemies) || typeof Explore === 'undefined' || !Explore.lvSpec) return 0;
    const lead = Elite100.lead; Elite100.lead = false;   // 別讓 lvSpec 把這幾隻當成帶頭的異種
    let mx = 0;
    try {
      for (const e of f.enemies) {
        const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id];
        if (!d || d.boss || d.arena) continue;
        let m = Array.isArray(e) ? { id, L: e[1] } : { id };
        try { m = Explore.lvSpec(m) || m; } catch (er) { }
        const v = Number(m.L) || d.L || 0;
        if (v > mx) mx = v;
      }
    } finally { Elite100.lead = lead; }
    return mx;
  },
  // v112：劇情精英戰的等級至少到這一層一般妖物的最高等級
  story(b) { return !!(b && b.el86 && b.after && !b.boss && !b.add); },
  // 等級差的強度倍率
  mul(dl) {
    const C = ELITE100.CURVE;
    if (!C || !C.length) return 1;
    if (dl <= C[0][0]) return C[0][1];
    for (let i = 1; i < C.length; i++) if (dl <= C[i][0]) { const [x0, y0] = C[i - 1], [x1, y1] = C[i]; return y0 + (y1 - y0) * (dl - x0) / (x1 - x0); }
    return C[C.length - 1][1];
  },
  avgLv(r) {
    const ids = (r && r.party) || [];
    return ids.length ? ids.reduce((s, id) => s + State.lv(id), 0) / ids.length : 1;
  },
  // 隨機遇到、寶箱跳出來的異種（劇情精英戰、本身就是異種的不算）
  wild(b) { return !!(b && b.el86 && !b.boss && !b.after && typeof Elite86 !== 'undefined' && Elite86.isVar(b.id)); },
  // 開打前：等級對到這一層、強度跟著等級差
  setup(b, r) {
    if (!r || r.arena || b._e100) return;
    if (!Elite100.wild(b) && Elite100.story(b)) {   // v112：劇情精英戰只拉等級
      b._e100 = true;
      const f = Explore.floorDef ? Explore.floorDef() : null, L = Elite100.floorMax(f);
      if (L > (b.L || 0)) Elite100.relv(b, L);
      return;
    }
    if (!Elite100.wild(b)) return;
    b._e100 = true;
    const L = Elite100.lv(r);
    if (L && L !== b.L) Elite100.relv(b, L);
    const m = Elite100.mul(Elite100.avgLv(r) - b.L);
    if (m !== 1) { b.hpMax = Math.max(1, Math.round(b.hpMax * m)); b.hp = Math.max(1, Math.round(b.hp * m)); b.atk *= m; }
    b.m100 = m;
    if (typeof G !== 'undefined' && G && typeof Elite86 !== 'undefined') { const e = Elite86.rec(b.id); e.lv = Math.max(e.lv || 0, b.L || 0); }
  },
  // 換等級：生命、攻擊、防禦、經驗照等級的比例換算
  relv(b, L) {
    const P0 = lvPow(b.L), P1 = lvPow(L);
    const kh = (20 + 12 * P1) / (20 + 12 * P0), ka = (4 + 2.2 * P1) / (4 + 2.2 * P0), kd = P0 > 0 ? P1 / P0 : 1, ke = (8 + 5 * P1) / (8 + 5 * P0);
    b.hpMax = Math.max(1, Math.round(b.hpMax * kh)); b.hp = Math.max(1, Math.round(b.hp * kh));
    b.atk *= ka; b.def *= kd; b.exp = Math.round(b.exp * ke);
    b.L = L;
  },
  // 招式打完之後的效果：hits = [{ id, dmg }]（閃開的人不在裡面）
  after(b, sk, hits) {
    const r = Explore.run;
    if (!r || !b || !(b.hp > 0) || r.over) return;
    const kind = sk.kind100, dmg = hits.reduce((s, e) => s + (e.dmg || 0), 0);
    if (kind === 'poison' || kind === 'weak' || kind === 'seal') {
      if (r.brew && r.brew.immune) return;
      const st = typeof BREW_STATUS !== 'undefined' && BREW_STATUS[kind];
      if (!st) return;
      b.mst = b.mst || {};
      for (const e of hits) {
        if (!e.id || (r.down && r.down[e.id])) continue;
        const m = b.mst[e.id] = b.mst[e.id] || {}, fresh = !(m[kind] > 0);
        m[kind] = st.turns;
        if (fresh) Explore.log(`${State.name(e.id)}${st.hit}`, 'hurt');
      }
      return;
    }
    if (kind === 'drain') {
      const n = Math.min(b.hpMax - b.hp, Math.round(dmg * ELITE100.DRAIN));
      if (n > 0) { b.hp += n; Elite100.float('+' + n); Explore.log(`${b.name}吸走了一口元氣，生命回復 ${n}。`, 'hurt'); }
      return;
    }
    if (kind === 'mend') {
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * ELITE100.MEND));
      if (n > 0) { b.hp += n; Elite100.float('+' + n); Explore.log(`${b.name}的傷勢好了一些，生命回復 ${n}。`, 'hurt'); }
      return;
    }
    if (kind === 'shell') {
      const fresh = !(b.shell100 >= (b.round || 1));
      b.shell100 = (b.round || 1) + ELITE100.SHELL_T;
      if (fresh) Explore.log(`${b.name}擺出守勢，一時很難打傷。`, 'boss');
      return;
    }
    if (kind === 'rage') {
      if ((b.rage100 || 0) >= ELITE100.RAGE_MAX) return;
      b.rage100 = (b.rage100 || 0) + 1; b.atk *= ELITE100.RAGE;
      Explore.log(`${b.name}越打越兇了！`, 'boss');
      return;
    }
    if (kind === 'call') {
      if (b.call100 || Explore.liveAdds(b).length >= 2 || !ENEMIES[sk.kin100] || typeof EX_ADD === 'undefined') return;
      b.call100 = true;
      const used = new Set(Explore.liveAdds(b).map(x => x.slot)), slot = [0, 1, 2].find(i => !used.has(i));
      const a = Explore.mkFoe({ id: sk.kin100, L: Math.max(1, (b.L || 1) - ELITE100.CALL_LV) }, EX_ADD, slot == null ? b.adds.length : slot);
      const same = b.adds.filter(x => x.d && x.d.name === a.d.name).length;
      if (same) a.name = a.d.name + '・' + ('甲乙丙丁戊'[same] || '');
      a.call100 = true;
      b.adds.push(a);
      if (Explore.emit) Explore.emit('bossIn', { summon: true });
      Explore.log(`${b.name}叫來了${a.name}！`, 'boss');
      if (typeof Bestiary !== 'undefined' && Bestiary.seen) Bestiary.seen(a.id);
    }
  },
  float(t) { try { if (Explore.floatEnemy) Explore.floatEnemy(t, '#7ce070'); } catch (e) { } },
  // 圖鑑的「招式」一行
  row(id) {
    const s = Elite100.sk(id); if (!s) return '';
    const img = typeof MSKI49 !== 'undefined' && MSKI49.img ? MSKI49.img(s, id, 22) : '';
    return `<div class="bx-row mski49-row"><b>招式</b><span class="mski49-list"><span class="mski49-it">${img}${s.name}<small>（${s.aoe ? '群體' : '單體'}）</small></span></span></div>`;
  },
};
if (typeof window !== 'undefined') window.Elite100 = Elite100;

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof MSK42 === 'undefined') return;
  const E = Explore;

  // 招式：異種用自己的那一招
  const of0 = MSK42.of;
  MSK42.of = function (x) {
    if (Elite100.owns(x)) { const s = Elite100.sk(x.id); return [{ name: s.name, aoe: s.aoe, kind100: s.kind, kin100: s.kin }]; }
    return of0.apply(this, arguments);
  };
  const mk0 = MSK42.mk;
  MSK42.mk = function (s) {
    const out = mk0.apply(this, arguments);
    if (out && s && s.kind100) { out.kind100 = s.kind100; out.kin100 = s.kin100; }
    return out;
  };
  // 群體招：打完一輪再看誰挨打
  const sw0 = MSK42.sweep;
  MSK42.sweep = function (x, sk) {
    const out = sw0.apply(this, arguments);
    try {
      if (sk && sk.kind100 && x && x.hp > 0) {
        const hits = (sk.res || []).filter(e => !e.dodge).map(e => ({ id: e.id, dmg: e.dmg || 0 }));
        if (hits.length) Elite100.after(x, sk, hits);
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  };
  // 單體招
  const eh0 = E.enemyHit;
  E.enemyHit = function () {
    const r = E.run, b = r && r.battle, sk = b && b.sk42;
    if (!sk || !sk.kind100 || sk.aoe) return eh0.apply(this, arguments);
    const p0 = r.pool;
    const out = eh0.apply(this, arguments);
    try {
      const d = p0 - r.pool, t = E.anim && E.anim.hurt && E.anim.hurt.id;
      if (out !== false && d > 0 && b.hp > 0) Elite100.after(b, sk, [{ id: t && r.party.includes(t) ? t : null, dmg: d }]);
    } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  };
  // 守勢：受到的傷害減半
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw) {
    const r = E.run, b = r && r.battle;
    if (b && b.shell100 >= (b.round || 1) && Number.isFinite(raw) && raw > 0) {
      const args = [].slice.call(arguments); args[0] = raw * ELITE100.SHELL;
      return he0.apply(this, args);
    }
    return he0.apply(this, arguments);
  };

  // 開打前：等級、強度（v86 標上異種之後）
  const pa0 = E.passiveAuras;
  if (pa0) E.passiveAuras = function (b) {
    const out = pa0.apply(this, arguments);
    try { Elite100.setup(b, E.run); } catch (e) { if (typeof console !== 'undefined') console.warn('v100elite', e); }
    return out;
  };

  // 遇敵：帶頭的異種照樓層等級（遇敵畫面、紀錄上的等級就對了）
  const enc0 = E.encounter;
  E.encounter = function (spec, opts) {
    Elite100.lead = !!(opts && opts.el86);
    try { return enc0.apply(this, arguments); } finally { Elite100.lead = false; }
  };
  const hookLv = () => {
    if (E._lv100) return;
    E._lv100 = true;
    const lv0 = E.lvSpec;
    E.lvSpec = function (m) {
      m = lv0.apply(this, arguments);
      if (!Elite100.lead || !m || !ENEMIES[m.id] || ENEMIES[m.id].boss || typeof Elite86 === 'undefined' || !Elite86.isVar(m.id)) return m;
      Elite100.lead = false;   // 只有帶頭的那一隻
      const L = Elite100.lv(E.run);
      return L ? Object.assign({}, m, { L }) : m;
    };
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(hookLv, 800));
  else hookLv();
})();
