// ============================================================
//  v25：戰鬥——出手順序、真氣、節奏與打擊感
//  ・出手順序：每回合把我方每個人、敵方每個單位依「迅捷」排好輪流出手（explore.js 的 round／turnStep）
//    飾品 Gear.order(id) = 'first' 絕對先手、'last' 絕對後手
//  ・矯健 = 閃避（敵人挑中的那個人閃過，這一下不扣綜合體力）；會心看洞察（Explore.critRate，由 stats 模組提供）
//  ・真氣：每人各自一條（r.qi[id]），主動技能耗真氣、不再扣綜合體力；普攻回 4%，每次探索行動回 10%
//    回氣藥（POTIONS[k].qi）：硬仗裡自動吞，沒在打的時候可以手動用
//  ・節奏：每個行動一拍——前搖 → 命中頓點（hit-stop）→ 數字彈跳；會心／重擊白閃加震動、擊倒慢動作
//    快轉（r.fast）與無頭（Explore.headless）時同步跑完，邏輯完全一樣
//  ・Explore.emit(ev, data)：給音效模組的事件（swing cast hit dodge guard heal buff stun break enemyAtk charge ko win lose lvup qiOut potion）
//  stats 模組的 Qi／Gear／Martial.eff().spd 還沒載入時都有備援
// ============================================================

const BATTLE_PACE = {            // 毫秒（節奏 ×2 時減半）
  windupAtk: 170, windupSkill: 360, attack: 400, skill: 560, potion: 420, defend: 320, idle: 320,
  enemy: 520, heavy: 900, add: 380, round: 260, crit: 160, ko: 380,
};
const FOE_SPD = { bat: 1.3, bird: 1.3, fox: 1.25, wisp: 1.2, rat: 1.2, dog: 1.15, ghost: 1.1, bug: 1.05, tanuki: 1.05, soldier: 1, lizard: 0.95, skeleton: 0.9, plant: 0.75, zombie: 0.7, golem: 0.65 };
const QI_REGEN = { attack: 0.04, tick: 0.10 };
const DODGE_CAP = 0.4;

Object.assign(Explore, {
  hitStop: 0, slowmo: 0, flashT: 0, flashC: '255,255,255',
  emit(ev, data) { },
  sync(r = Explore.run) { return !!(Explore.headless || (r && r.fast)); },
  // 等一拍再做下一件事（期間換了場、打完了就作罷）
  beat(fn, ms) {
    const r = Explore.run;
    if (Explore.sync(r)) return fn();
    setTimeout(() => { if (Explore.run === r && r && !r.over) fn(); }, ms);
  },
  pace(kind, info, plan) {
    const k = (typeof G !== 'undefined' && G && G.exSpeed === 2) ? 0.5 : 1;
    const P = BATTLE_PACE;
    let ms;
    if (kind === 'windup') ms = plan && plan.kind === 'skill' ? P.windupSkill : plan && plan.kind === 'attack' ? P.windupAtk : 80;
    else if (kind === 'skill') {
      const s = plan && plan.skill, life = s ? (VFX_LIFE[s.vfx || VFX_DEFAULT[s.type] || 'slash'] || 0.7) : 0.7;
      ms = Math.max(P.skill, life * 780);
    } else ms = P[kind] != null ? P[kind] : 400;
    if (info && info.crit) ms += P.crit;
    if (info && info.ko) ms += P.ko;
    return Math.round(ms * k);
  },

  // ---------- 真氣 ----------
  qiBase(id) {
    if (typeof Qi !== 'undefined' && Qi.max) { const v = Qi.max(id); if (v > 0) return Math.round(v); }
    return 80 + State.lv(id);
  },
  qiState(r = Explore.run) {
    if (!r) return null;
    if (!r.qi) { r.qi = {}; r.qiMax = {}; }
    for (const id of r.party) if (r.qiMax[id] == null) { r.qiMax[id] = Explore.qiBase(id); r.qi[id] = r.qiMax[id]; }
    return r;
  },
  qiMax(id, r = Explore.run) { const q = Explore.qiState(r); return q ? q.qiMax[id] || 0 : Explore.qiBase(id); },
  qiLeft(id, r = Explore.run) { const q = Explore.qiState(r); return q ? q.qi[id] || 0 : Explore.qiBase(id); },
  qiCost(s) {
    if (!s || s.kind === 'passive') return 0;
    if (typeof Qi !== 'undefined' && Qi.cost) { const v = Qi.cost(s); if (v != null && v >= 0) return Math.round(v); }
    return typeof s.qi === 'number' ? s.qi : Math.round(5 + (s.cost || 0) * 1.5);
  },
  // id 為 null＝全隊；回傳實際增減的量（全隊時是總和）
  qiAdd(id, n, r = Explore.run) {
    const q = Explore.qiState(r); if (!q) return 0;
    let tot = 0;
    for (const k of (id ? [id] : r.party)) {
      const b0 = q.qi[k] || 0;
      q.qi[k] = Math.max(0, Math.min(q.qiMax[k], b0 + n));
      tot += q.qi[k] - b0;
    }
    return Math.round(tot);
  },
  qiPotions() { return Object.keys(POTIONS).filter(k => POTIONS[k].qi && (G.potions[k] || 0) > 0); },
  // 沒在戰鬥時手動用回氣藥：給真氣最少的人（全隊型的藥就全隊）
  useQiPotion(k) {
    const r = Explore.run, p = POTIONS[k];
    if (!r || r.over || r.battle || r.encounter || !p || !p.qi || !((G.potions[k] || 0) > 0)) return false;
    const low = [...r.party].sort((a, c) => Explore.qiLeft(a, r) / Explore.qiMax(a, r) - Explore.qiLeft(c, r) / Explore.qiMax(c, r))[0];
    if (!p.all && Explore.qiLeft(low, r) >= Explore.qiMax(low, r)) { if (!Explore.headless && typeof UI !== 'undefined') UI.toast('大家的真氣都是滿的', ''); return false; }
    G.potions[k]--;
    const n = Explore.qiAdd(p.all ? null : low, p.qi, r);
    Explore.emit('potion', { id: low, potion: k });
    Explore.float(low, '+' + n, '#80c0ff');
    Explore.log(`${p.all ? '大家' : State.name(low)}服下「${p.name}」，真氣回復 ${n}。（剩 ${G.potions[k]} 個）`, 'good');
    Explore.render();
    return true;
  },
  qiPotHTML(r) {
    const ks = Explore.qiPotions();
    if (!ks.length || !r || r.arena) return '';
    return `<div class="ex-qipot"><span>回氣</span>${ks.map(k => `<button class="fchip" data-act="ex" data-op="qipot" data-id="${k}" title="${U.esc(POTIONS[k].desc || '')}">${POTIONS[k].name} ×${G.potions[k]}</button>`).join('')}</div>`;
  },

  // ---------- 出手順序 ----------
  spdOf(id) {
    const e = typeof Martial !== 'undefined' ? Martial.eff(id) : null;
    const v = e ? (e.spd != null ? e.spd : e.agi) : (G.companions[id].attr.speed || 0);
    return Math.max(1, v || 0);
  },
  foeSpd(x) {
    const d = x.d || ENEMIES[x.id] || {}, P = lvPow(x.L || d.L || 1);
    const k = d.spd != null ? d.spd : (FOE_SPD[d.spr] || 1) * (d.boss ? 1.1 : 1);
    return (14 + P * 2.8) * k * (x.elite ? 1.1 : 1);
  },
  orderPin(id) { return typeof Gear !== 'undefined' && Gear.order ? Gear.order(id) : null; },
  // [{ id }（我方）｜{ x }（敵方單位）]，快的在前
  buildOrder(b, r = Explore.run) {
    const L = [];
    for (const id of r.party) { const p0 = Explore.orderPin(id), ac = p0 === 'first' && typeof Martial !== 'undefined' ? Martial.accOf(id) : null, pin = p0 === 'first' && b.round > 1 && !(Math.random() < ((ac && ac.firstP) || 0)) ? null : p0; L.push({ id, pin, v: Explore.spdOf(id) * U.rand(0.88, 1.12) }); }
    L.push({ x: b, v: Explore.foeSpd(b) * U.rand(0.88, 1.12) });
    for (const a of Explore.liveAdds(b)) L.push({ x: a, v: Explore.foeSpd(a) * U.rand(0.88, 1.12) });
    const rank = (u) => u.pin === 'first' ? 0 : u.pin === 'last' ? 2 : 1;
    L.sort((p, q) => rank(p) - rank(q) || q.v - p.v);
    return L;
  },
  orderHTML(b) {
    if (!b || !b.order || !b.order.length) return '';
    const cell = (u, i) => {
      const done = i < b.oi, cur = i === b.oi;
      if (u.id) return `<span class="eo me ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${u.pin || ''}" title="${U.esc(State.name(u.id))}${u.pin === 'first' ? '（飾品：先手）' : u.pin === 'last' ? '（飾品：後手）' : ''}"><img class="pt" src="${portraitURL(LOOKS[u.id], 2)}" alt="">${u.pin === 'first' ? '<i>先</i>' : u.pin === 'last' ? '<i>後</i>' : ''}</span>`;
      const dead = u.x !== b && !(u.x.hp > 0 && !u.x.fled);
      return `<span class="eo foe ${done || dead ? 'done' : ''} ${cur ? 'cur' : ''} ${u.x === b && b.boss ? 'boss' : ''}" title="${U.esc(u.x.name)}">${U.esc(u.x.name.replace(/^★/, '').slice(0, 2))}</span>`;
    };
    return `<div class="ex-order" title="這回合的出手順序（看迅捷）"><small>出手</small>${b.order.map(cell).join('<em>›</em>')}</div>`;
  },

  // ---------- 閃避 ----------
  dodgeOf(id) {
    if (typeof Explore.dodgeRate === 'function') return Math.max(0, Math.min(DODGE_CAP, Explore.dodgeRate(id)));
    const e = typeof Martial !== 'undefined' ? Martial.eff(id) : null;
    return Math.max(0, Math.min(DODGE_CAP, (e ? e.agi : G.companions[id].attr.speed) / 400));
  },
  dodged(id, heavy) {
    const r = Explore.run, b = r && r.battle;
    if (b && b.charm && b.charm[id]) return false;
    if (Math.random() >= Explore.dodgeOf(id) * (heavy ? 0.5 : 1)) return false;
    Explore.float(id, '閃', '#a0e0ff');
    Explore.emit('dodge', { id });
    if (!Explore.headless) { Explore.anim.dodge = { id, t: 0.3 }; }
    return true;
  },

  // ---------- 前搖與命中 ----------
  swingKind(id) {
    const w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null;
    if (w && w.kind) return w.kind;
    return typeof Martial !== 'undefined' && Martial.mainStat && Martial.mainStat(id) === 'ling' ? '符' : '拳';
  },
  windup(id, plan) {
    if (Explore.headless) return;
    const d = Explore.pace('windup', null, plan) / 1000;
    if (plan.kind === 'skill') {
      const s = plan.skill;
      Explore.anim.windup = { id, t: d, d };
      Explore.castSeq = 1;
      if (s.name) Explore.callout(id, s.name + '！');
      Explore._called = true;
      Explore.emit('cast', { id, vfx: s.vfx || VFX_DEFAULT[s.type] || 'slash', type: s.type, kind: Explore.swingKind(id), pre: true });
    } else if (plan.kind === 'attack') {
      Explore.anim.windup = { id, t: d, d };
      Explore.emit('swing', { id, kind: Explore.swingKind(id) });
    }
  },
  // 命中的頓點：o.crit 會心｜o.foe 我方挨打｜o.heavy 重擊｜o.ko 擊倒
  impact(o = {}) {
    Explore.emit('hit', { crit: !!o.crit, heavy: !!o.heavy, foe: !!o.foe, ko: !!o.ko, dmg: o.dmg || 0 });
    if (Explore.headless) return;
    const r = Explore.run;
    if (r && r.fast) return;
    if (o.counter) { Explore.hitStop = Math.max(Explore.hitStop, 0.03); return; }
    if (o.foe) {
      Explore.hitStop = Math.max(Explore.hitStop, o.heavy ? 0.14 : 0.05);
      if (o.heavy) { Explore.flashT = 0.3; Explore.flashC = '255,80,60'; Explore.shake = Math.max(Explore.shake, 0.45); }
      return;
    }
    Explore.hitStop = Math.max(Explore.hitStop, o.crit ? 0.12 : 0.055);
    if (o.crit) { Explore.flashT = 0.22; Explore.flashC = '255,255,240'; Explore.shake = Math.max(Explore.shake, 0.28); }
    else Explore.shake = Math.max(Explore.shake, 0.08);
    if (o.ko) Explore.slowmo = Math.max(Explore.slowmo, o.big ? 0.7 : 0.35);
  },
});

// ---------- 掛接 ----------
(function () {
  // 技能喊招已經在前搖時喊過了，出手時不再喊一次
  const c0 = Explore.cast;
  Explore.cast = function (id, s, targets, quiet) {
    const called = Explore._called; Explore._called = false;
    if (!quiet && s && s.name && !called) Explore.emit('cast', { id, vfx: s.vfx || VFX_DEFAULT[s.type] || 'slash', type: s.type });
    return c0.call(this, id, s, targets, quiet || called);
  };
  // 每次探索行動（半個時辰）回一點真氣
  const t0 = Explore.tick;
  Explore.tick = function () {
    const out = t0.apply(this, arguments);
    const r = Explore.run;
    if (r && !r.arena) for (const id of r.party) Explore.qiAdd(id, Math.max(1, Math.round(Explore.qiMax(id, r) * QI_REGEN.tick)), r);
    return out;
  };
  // 升級音效
  const g0 = Explore.giveExp;
  Explore.giveExp = function (n, ids) {
    const r = Explore.run, cnt = () => r ? r.party.reduce((s, id) => s + ((r.ups[id] || []).length), 0) : 0;
    const c = cnt(), out = g0.apply(this, arguments);
    if (cnt() > c) Explore.emit('lvup', {});
    return out;
  };
  // 頓點、慢動作、白閃
  const u0 = Explore.update;
  Explore.update = function (dt) {
    if (Explore.flashT > 0) Explore.flashT = Math.max(0, Explore.flashT - dt);
    if (Explore.anim && Explore.anim.dodge) { Explore.anim.dodge.t -= dt; if (Explore.anim.dodge.t <= 0) Explore.anim.dodge = null; }
    if (Explore.hitStop > 0) { Explore.hitStop -= dt; dt *= 0.04; }
    else if (Explore.slowmo > 0) { Explore.slowmo -= dt; dt *= 0.3; }
    return u0.call(this, dt);
  };
  const d0 = Explore.draw;
  Explore.draw = function (g) {
    const out = d0.apply(this, arguments);
    const r = Explore.run;
    if (r && Explore.anim && Explore.anim.dodge) {   // 閃避的殘影
      const dg = Explore.anim.dodge, i = r.party.indexOf(dg.id);
      if (i >= 0 && typeof getCharSprite === 'function') {
        const spr = getCharSprite(LOOKS[dg.id]), k = dg.t / 0.3;
        g.save(); g.globalAlpha = 0.45 * k; g.globalCompositeOperation = 'lighter';
        g.drawImage(spr.idle, 0, 0, 12, 18, Explore.px(i) - Math.round((1 - k) * 14), 166 - 36, 24, 36);
        g.restore();
      }
    }
    if (Explore.flashT > 0) { g.fillStyle = `rgba(${Explore.flashC},${Math.min(0.55, Explore.flashT * 2.2)})`; g.fillRect(0, 0, 320, 180); }
    return out;
  };
})();
