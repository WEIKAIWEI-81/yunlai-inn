// ============================================================
//  v42c：隊員各自的體力
//  ・原本全隊共用「綜合體力」；現在每個人各有自己的體力條（出門時各自的體力）
//  ・敵人的攻擊打在被挑中的那一個人身上；體力歸零就倒下，這場戰鬥不能出手
//  ・全隊都倒下才算輸、被送回客棧；打贏後倒下的人被扶起來，只剩一點體力
//  ・回復技能、藥品：補在還站著、傷得最重的人身上（總量和以前一樣）
//  ・新的主動技能「type: 'revive'」、新的藥品「還陽散」讓倒下的人站起來；九轉還魂丹也會讓倒下的人站起來
//  ・舊程式還在用 r.pool／r.pool0：改成算出來的值（全隊還站著的人的體力總和）；
//    寫入 r.pool 時：扣血打在 r.aim（剛被敵人挑中的人、或正在出手的人）身上，沒有就按各人剩下的體力分攤；加血就補給受傷的人
//  （載入順序：… → v42menu → v42hp；無頭模擬也要載入）
// ============================================================

const HP42 = {
  RISE: 0.1,          // 打贏後倒下的人被扶起來，戰鬥體力回到一成
  ids(r) { return (r && r.party) || []; },
  ensure(r) {
    if (!r.hp) return;
    for (const id of HP42.ids(r)) if (r.hpMax[id] == null) {   // 半路加入的人
      const m = Math.max(1, Math.round((G.companions[id] && G.companions[id].stamina) || State.maxSta(id)));
      r.hpMax[id] = m; r.hp[id] = m;
    }
  },
  down(r, id) { return !!(r && r.down && r.down[id]); },
  alive(r) { return HP42.ids(r).filter(id => !HP42.down(r, id)); },
  sum(r) { HP42.ensure(r); let s = 0; for (const id of HP42.ids(r)) if (!HP42.down(r, id)) s += Math.max(0, r.hp[id] || 0); return s; },
  sumMax(r) { HP42.ensure(r); let s = 0; for (const id of HP42.ids(r)) s += r.hpMax[id] || 0; return s; },
  ratio(r, id) { return r.hpMax[id] > 0 ? Math.max(0, r.hp[id]) / r.hpMax[id] : 0; },
  // 還站著的人裡，體力比例最低的
  lowest(r) { const a = HP42.alive(r); return a.length ? Math.min(...a.map(id => HP42.ratio(r, id))) : 0; },

  init(r) {
    if (!r || r.hp) return;
    const p = typeof r.pool === 'number' ? r.pool : 0, p0 = r.pool0 || 0;
    const f = p0 > 0 ? Math.max(0, Math.min(1, p / p0)) : 1;
    r.hp = {}; r.hpMax = {}; r.down = {}; r.aim = null;
    for (const id of HP42.ids(r)) {
      // v44：體力上限採角色真實上限 State.maxSta(id)，出發時剩餘體力只影響初始血量，避免低體力進場後血量上限鎖死在 1 補不回來
      const cap = Math.max(1, Math.round(State.maxSta(id)));
      const cur0 = (r.start && r.start[id] != null) ? Math.round(r.start[id]) : cap;
      r.hpMax[id] = cap;
      r.hp[id] = Math.max(1, Math.min(cap, Math.round(cur0 * f)));
    }
    delete r.pool; delete r.pool0;
    Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
    Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
  },
  set(r, v) {
    v = +v; if (!isFinite(v)) return;
    const d = v - HP42.sum(r);
    if (Math.abs(d) < 1e-9) return;
    if (d > 0) return void HP42.healSplit(r, d);
    const t = r.aim;
    if (t && r.hp[t] != null && !HP42.down(r, t)) HP42.hurt(r, t, -d);
    else HP42.hurtSplit(r, -d);
  },
  hurt(r, id, n) {
    if (HP42.down(r, id) || !(n > 0)) return;
    r.hp[id] -= n;
    if (r.hp[id] <= 0.0001) HP42.knock(r, id);
  },
  // 沒有特定對象的消耗（走路、陷阱、毒霧）：依各人剩下的體力分攤
  hurtSplit(r, n) {
    const a = HP42.alive(r), tot = a.reduce((s, id) => s + Math.max(0, r.hp[id]), 0);
    if (!a.length || !(n > 0)) return;
    if (n >= tot - 0.0001) { for (const id of a) { r.hp[id] = 0; HP42.knock(r, id, true); } return; }
    for (const id of a) r.hp[id] -= n * Math.max(0, r.hp[id]) / tot;
  },
  // 回復：補給還站著、有缺的人，依缺的多寡分配；回傳實際補了多少
  healSplit(r, n) {
    let left = n, out = 0;
    for (let k = 0; k < 4 && left > 0.0001; k++) {
      const a = HP42.alive(r).filter(id => r.hp[id] < r.hpMax[id] - 0.0001);
      const miss = a.reduce((s, id) => s + (r.hpMax[id] - r.hp[id]), 0);
      if (!a.length || miss <= 0) break;
      if (left >= miss) { for (const id of a) r.hp[id] = r.hpMax[id]; out += miss; left -= miss; break; }
      for (const id of a) { const g = left * (r.hpMax[id] - r.hp[id]) / miss; r.hp[id] += g; out += g; }
      left = 0;
    }
    return out;
  },
  knock(r, id, quiet) {
    if (HP42.down(r, id)) return;
    r.hp[id] = 0; r.down[id] = true; r.lastKO = id;
    const b = r.battle;
    if (b) { if (b.defend) delete b.defend[id]; if (b.guard === id) b.guard = null; if (b.charm) delete b.charm[id]; }
    if (r.aim === id) r.aim = null;
    if (!quiet && HP42.alive(r).length) {
      (r.koq = r.koq || []).push(id);   // 「誰倒下了」排在這一擊的紀錄後面
      if (Explore.emit) Explore.emit('down', { id });
    }
  },
  revive(r, id, pct) {
    if (!HP42.down(r, id)) return 0;
    r.down[id] = false;
    r.hp[id] = Math.max(1, Math.round(r.hpMax[id] * pct));
    if (!Explore.headless) { Explore.anim.revive = { id, t: 0.6 }; Explore.float(id, '起', '#ffe080'); }
    if (Explore.emit) Explore.emit('revive', { id });
    return Math.round(r.hp[id]);
  },
  // 打贏（或撤出戰鬥）後，倒下的人被扶起來
  rise(r) {
    if (!r || !r.hp) return;
    const ds = HP42.ids(r).filter(id => HP42.down(r, id));
    if (!ds.length || !HP42.alive(r).length) return;
    for (const id of ds) { r.down[id] = false; r.hp[id] = Math.max(1, Math.round(r.hpMax[id] * HP42.RISE)); }
    Explore.log(`${ds.map(id => State.name(id)).join('、')}被扶了起來，還能勉強走路，只是生命所剩不多。`, 'dim');
  },
  pick(r) { const a = HP42.alive(r); return U.pick(a.length ? a : HP42.ids(r)); },
  // 探索畫面上方：每個人一條體力
  barHTML(r) {
    const rows = HP42.ids(r).map(id => {
      const dn = HP42.down(r, id), v = Math.max(0, Math.round(r.hp[id] || 0)), m = r.hpMax[id] || 1, pc = v / m;
      return `<span class="hp42 ${dn ? 'dn' : pc < 0.3 ? 'low' : ''}" title="${U.esc(State.name(id))}：${dn ? '倒下了' : `生命 ${v} / ${m}`}"><img class="pt" src="${portraitURL(LOOKS[id], 2)}" alt="">${dn ? '<b class="dn">倒下</b>' : `${UI.bar(v, m, pc < 0.3 ? 'red' : 'green')}<b>${v}</b>`}</span>`;
    }).join('');
    return `<div class="ex-pool hp42-row"><span>生命</span>${rows}</div>`;
  },
  flush(r) {
    if (!r || !r.koq || !r.koq.length || HP42._fl) return;
    HP42._fl = true;
    const q = r.koq; r.koq = [];
    try { for (const id of q) HP42.log0.call(Explore, `${State.name(id)}倒下了！`, 'bad'); } finally { HP42._fl = false; }
  },
  // 誰倒下了、還能不能救（自動戰鬥用）
  fallen(r) { return HP42.ids(r).filter(id => HP42.down(r, id)); },

  // ---------- 單體、全體回復 ----------
  ONE: 1.3,   // 單體回復技能：補給一個人，量比較多
  ALL: 0.6,   // 全體回復技能：每個人各補這麼多
  // 還站著的人裡傷得最重的（比例最低；一樣低就看缺得多的）
  mostHurt(r) {
    const a = HP42.alive(r); if (!a.length) return null;
    return a.slice().sort((x, y) => (HP42.ratio(r, x) - HP42.ratio(r, y)) || ((r.hpMax[y] - r.hp[y]) - (r.hpMax[x] - r.hp[x])))[0];
  },
  healOne(r, id, n) {
    if (!id || HP42.down(r, id) || !(n > 0)) return 0;
    const g = Math.max(0, Math.min(n, r.hpMax[id] - r.hp[id]));
    r.hp[id] += g;
    return Math.round(g);
  },
  healEach(r, n) { return HP42.alive(r).map(id => ({ id, n: HP42.healOne(r, id, n) })); },
  healText(got) {
    const g = got.filter(x => x.n > 0);
    return g.length ? g.map(x => `${State.name(x.id)}生命 +${x.n}`).join('、') : '可是大家的生命都是滿的';
  },
  floats(got) { for (const x of got) if (x.n > 0) Explore.float(x.id, '+' + x.n, '#60ff80'); },
  // 回復技能是單體還是全體（技能上有標記就照標記，沒有就看名字，再沒有就當全體）
  KIND: { '野炊': 'all', '藥膳': 'one', '銀針回春': 'one', '薑母茶': 'all', '潮聲': 'all', '桂花糖水': 'one', '光陰回溯': 'all', '甘露齋湯': 'one', '昨日重現': 'all' },
  healKind(s) { return s.one ? 'one' : s.all ? 'all' : HP42.KIND[s.name] || 'all'; },
  isAllPot(p) { return !!(p && p.heal && (p.all || p.heal >= 999)); },
  validTarget(r, t) { return t && r.party.includes(t) && !HP42.down(r, t) ? t : null; },
  // 回復技能出手
  healSkill(id, s, raw, plan) {
    const r = Explore.run, name = State.name(id);
    // 外出組合的「療傷招式 +X%」（v37team 的 Combo）：每個人有各自的生命以後，療傷都走這裡，不經過 Explore.heal
    if (typeof Combo !== 'undefined' && Combo.heal && Combo.fx) { const fx = Combo.fx(r); if (fx && fx.heal) raw = raw * (1 + fx.heal); }
    if (HP42.healKind(s) === 'one') {
      const t = HP42.validTarget(r, plan && plan.target) || HP42.mostHurt(r);
      const n = HP42.healOne(r, t, Math.round(raw * HP42.ONE));
      if (t) Explore.float(t, '+' + n, '#60ff80');
      Explore.cast(id, s, ['party']);
      Explore.emit('heal', { id });
      Explore.log(t ? `${name}使出「${s.name}」，${State.name(t)}生命 +${n}。` : `${name}使出「${s.name}」。`, 'good');
      return n;
    }
    const got = HP42.healEach(r, Math.round(raw * HP42.ALL));
    HP42.floats(got);
    Explore.cast(id, s, ['party']);
    Explore.emit('heal', { id });
    Explore.log(`${name}使出「${s.name}」，${HP42.healText(got)}。`, 'good');
    return got.reduce((a, x) => a + x.n, 0);
  },
  // 回復藥：單體的給傷得最重的人，全體的分給每個人
  potionHeal(id, k, target, tail) {
    const r = Explore.run, p = POTIONS[k], name = State.name(id);
    const amt = p.heal >= 999 ? 99999 : Math.round(p.heal * (Explore.fx('potion') || 1));
    if (HP42.isAllPot(p)) {
      const got = HP42.healEach(r, amt);
      HP42.floats(got);
      Explore.cast(id, { vfx: 'potion' }, ['party'], true);
      Explore.log(p.heal >= 999 ? `${name}拿出「${p.name}」，大家的生命全滿了。${tail}` : `${name}拿出「${p.name}」分給大家，${HP42.healText(got)}。${tail}`, 'good');
      return got.reduce((a, x) => a + x.n, 0);
    }
    const t = HP42.validTarget(r, target) || HP42.mostHurt(r);
    const n = HP42.healOne(r, t, amt);
    if (t) Explore.float(t, '+' + n, '#60ff80');
    Explore.cast(id, { vfx: 'potion' }, ['party'], true);
    Explore.log(t === id ? `${name}趁隙服下「${p.name}」，生命 +${n}。${tail}` : `${name}把「${p.name}」遞給${State.name(t)}，${State.name(t)}生命 +${n}。${tail}`, 'good');
    return n;
  },
  // 自動戰鬥挑哪一種回復藥：兩個人以上需要補就先用全體的，否則挑剛好夠補傷得最重那個人的單體藥
  pickPotion(r, th) {
    const have = (k) => (G.potions[k] || 0) > 0;
    const keys = (typeof POTION_ORDER !== 'undefined' ? POTION_ORDER : Object.keys(POTIONS)).filter(k => POTIONS[k] && POTIONS[k].heal && POTIONS[k].heal < 999 && have(k));
    const mul = Explore.fx('potion') || 1, val = (k) => POTIONS[k].heal * mul;
    const ones = keys.filter(k => !POTIONS[k].all).sort((a, b) => val(a) - val(b));
    const alls = keys.filter(k => POTIONS[k].all).sort((a, b) => val(a) - val(b));
    const a = HP42.alive(r), lo = HP42.mostHurt(r);
    if (!lo) return null;
    if (HP42.ratio(r, lo) < 0.15 && have('elixir') && !ones.length && !alls.length) return 'elixir';
    const need = (id) => r.hpMax[id] - r.hp[id];
    const hurt = a.filter(id => HP42.ratio(r, id) < Math.max(th, 0.5));
    // 不太浪費的那一顆：補得不超過缺口太多的裡面挑最大的；全都太大就挑最小的
    const fit = (list, d) => { const ok = list.filter(k => val(k) <= d * 1.3); return ok.length ? ok[ok.length - 1] : list[0]; };
    if (hurt.length >= 2 && alls.length) return fit(alls, hurt.reduce((s, id) => s + need(id), 0) / hurt.length);
    if (ones.length) return fit(ones, need(lo));
    if (alls.length) return fit(alls, need(lo));
    return have('elixir') && HP42.ratio(r, lo) < 0.3 ? 'elixir' : null;
  },
};

// ---------- 藥品：還陽散；九轉還魂丹也能讓人站起來 ----------
if (typeof POTIONS !== 'undefined') {
  POTIONS.revive = { name: '還陽散', revive: 0.4, price: 260, desc: '讓一位倒下的隊友站起來，生命回到四成' };
  if (POTIONS.elixir) { POTIONS.elixir.reviveAll = true; POTIONS.elixir.all = true; POTIONS.elixir.desc = '全隊生命全滿，倒下的人也會站起來'; }
  // 單體、全體的回復藥
  if (POTIONS.salve) POTIONS.salve.desc = '一位隊友生命 +35';
  if (POTIONS.pill) POTIONS.pill.desc = '一位隊友生命 +80';
  Object.assign(POTIONS, {
    xuming: { name: '續命丹',   heal: 180, price: 320, desc: '一位隊友生命 +180' },
    ganlin: { name: '甘霖散',   heal: 25,  price: 90,  all: true, desc: '全隊每人生命 +25' },
    yulu:   { name: '春風玉露', heal: 60,  price: 250, all: true, desc: '全隊每人生命 +60' },
  });
  if (typeof POTION_ORDER !== 'undefined') {
    for (const k of ['xuming', 'ganlin', 'yulu', 'revive']) { const i = POTION_ORDER.indexOf(k); if (i >= 0) POTION_ORDER.splice(i, 1); }
    POTION_ORDER.splice(Math.max(0, POTION_ORDER.indexOf('elixir')), 0, 'xuming', 'ganlin', 'yulu', 'revive');
  }
}

if (typeof POTION_TIER !== 'undefined') Object.assign(POTION_TIER, { revive: 3, xuming: 3, ganlin: 1, yulu: 2 });
// 還陽散的小圖示：紅色藥包、金色繩結
if (typeof ICON38 !== 'undefined' && !ICON38['pot:revive']) ICON38['pot:revive'] = { d: (P) => {
  P.e(12, 17, 7.8, 5, 'a').r(4.2, 11.5, 15.6, 5.5, 'a'); P.t(5, 12, 19, 12, 12, 7.5, 'a');
  P.t(8.5, 7.8, 15.5, 7.8, 12, 3, 'a').t(6.6, 7.6, 10.5, 8, 7.6, 3.2, 'a').t(13.5, 8, 17.4, 7.6, 16.4, 3.2, 'a');
  P.r(7.6, 7.4, 8.8, 1.7, 'e', true); P.e(12, 16, 3.6, 3, 'e'); P.d(10.4, 14.6, 'w', 2.6, 1.4);
}, p: ['#d04038', null, '#f2c440'] };
// 續命丹：金紅色的大丹丸｜甘霖散：藍色藥包、水滴｜春風玉露：青瓷小瓶
if (typeof ICON38 !== 'undefined') {
  if (!ICON38['pot:xuming']) ICON38['pot:xuming'] = { d: (P) => {
    P.e(12, 13.6, 7.4, 7.4, 'e').e(12, 13.6, 6.2, 6.2, 'a'); P.e(12, 13.6, 3.4, 3.4, 'b', true); P.d(8.6, 10, 'w', 2.2, 2.2);
  }, p: ['#e05a2a', '#f8d860', '#8a2a10'] };
  if (!ICON38['pot:ganlin']) ICON38['pot:ganlin'] = { d: (P) => {
    P.e(12, 17, 7.8, 5, 'a').r(4.2, 11.5, 15.6, 5.5, 'a'); P.t(5, 12, 19, 12, 12, 7.5, 'a'); P.r(7.6, 7.4, 8.8, 1.7, 'e', true);
    P.e(12, 16.2, 2.6, 2.6, 'b').t(9.8, 15.4, 14.2, 15.4, 12, 11.6, 'b');
  }, p: ['#4a8ad0', '#e8f6ff', '#f2c440'] };
  if (!ICON38['pot:yulu']) ICON38['pot:yulu'] = { d: (P) => {
    P.e(12, 16.4, 6.6, 5.6, 'a').r(10, 7, 4, 6, 'a'); P.r(9, 5.6, 6, 2.2, 'b'); P.r(10.4, 3, 3.2, 2.8, 'e'); P.d(8.4, 14, 'w', 1.8, 3.4);
  }, p: ['#6ac8a8', '#e8fff4', '#c05040'] };
}

// ---------- 技能：讓倒下的隊友站起來 ----------
if (typeof PLAYER_SKILLS !== 'undefined') {
  // 慧明禪師好感 90 的回禮：一次讓倒下的人站起來，戰鬥體力回到七成
  PLAYER_SKILLS.rouse = { name: '醒神禪湯', kind: 'active', lv: 1, rk: 'aff', mate: 'huiming', req: SKQ.aff('huiming', 90), reqText: '慧明禪師好感 90（禪師親傳醒神方子）', type: 'revive', pct: 0.7, pctFix: true, once: true, cost: 4, vfx: 'soup', desc: '扶起倒下的隊友，灌一碗醒神禪湯，生命回到七成（每場一次）' };
  if (typeof PLAYER_FREE_AUTO !== 'undefined' && !PLAYER_FREE_AUTO.includes('rouse')) PLAYER_FREE_AUTO.push('rouse');
}
// 回復技能分成單體（補一個人，量多）和全體（每個人都補一些）
{
  const DESC = {
    '野炊': '就地煮一鍋熱湯，全隊回復生命（每場一次）',
    '藥膳': '端一碗藥膳給傷得最重的人，回復大量生命（每場一次）',
    '銀針回春': '金針過穴，替一位隊友回復大量生命（每場一次）',
    '薑母茶': '一大壺熱騰騰的薑母茶，全隊回復生命（每場一次）',
    '潮聲': '唱一段潮聲，全隊回復生命（每場一次；看才藝）',
    '桂花糖水': '一碗溫熱的桂花糖水，替一位隊友回復生命（每場一次）',
    '光陰回溯': '把大家剛才受的傷倒回一點點，全隊回復生命（每場一次）',
    '甘露齋湯': '一缽清湯，喝下去心就定了。替一位隊友回復生命（每場一次）',
    '昨日重現': '把大家剛才受的傷換回「昨天的樣子」，全隊回復生命（每場一次）',
  };
  const mark = (s) => { if (!s || s.type !== 'heal') return; const k = HP42.healKind(s); s[k === 'one' ? 'one' : 'all'] = true; if (DESC[s.name]) s.desc = DESC[s.name]; };
  HP42.markHeal = mark;
  if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) mark(PLAYER_SKILLS[k]);
  if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) for (const s of (CHAR_SKILLS[id] && CHAR_SKILLS[id].skills) || []) mark(s);   // 拾光的技能是藏起來的鍵
}
if (typeof CHAR_SKILLS !== 'undefined') {
  const add = (id, s) => { const d = CHAR_SKILLS[id]; if (!d || d.skills.some(x => x.name === s.name)) return; d.skills.push(s); d.max = Math.max(d.max || SKILL_MAX, d.skills.length); };
  add('baizhi', { name: '回魂針', kind: 'active', rk: 'aff', req: SKQ.aff('baizhi', 30), reqText: '白芷好感 30', type: 'revive', pct: 0.5, once: true, cost: 5, vfx: 'needleheal', desc: '金針刺穴，讓倒下的隊友站起來（每場一次）' });
  add('huiming', { name: '醍醐灌頂', kind: 'active', rk: 'aff', req: SKQ.aff('huiming', 60), reqText: '慧明禪師好感 60', type: 'revive', pct: 0.45, once: true, cost: 5, vfx: 'aura', desc: '一掌拍在背心，讓倒下的隊友醒過來（每場一次）' });
  add('lian', { name: '提神藥湯', kind: 'active', rk: 'aff', req: SKQ.aff('lian', 70), reqText: '阿蓮好感 70', type: 'revive', pct: 0.35, once: true, cost: 5, vfx: 'soup', desc: '一碗濃濃的藥湯，讓倒下的隊友站起來（每場一次）' });
}
// 魄練技能：救人的技能，練得越高，站起來時的體力越多
if (typeof Soul !== 'undefined' && Soul.scale) {
  const sc0 = Soul.scale;
  Soul.scale = function (s, L) { const o = sc0.apply(this, arguments); if (s && s.type === 'revive' && s.pct && !s.pctFix) o.pct = Math.min(0.8, s.pct + 0.07 * (L - 1)); return o; };
}

// ---------- 掛進探索、戰鬥 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  // 敵人每次攻擊都會先問「被挑中的人閃不閃得過」：記下來，等一下扣的血就算在他身上
  const dg0 = Explore.dodged;
  if (dg0) Explore.dodged = function (id) { const r = Explore.run; if (r && r.hp) r.aim = id; return dg0.apply(this, arguments); };

  // 救人：技能、藥品
  const doRevive = (id, plan) => {
    const r = Explore.run, b = r.battle, name = State.name(id);
    const fallen = HP42.fallen(r);
    if (plan.kind === 'potion') {
      const p = POTIONS[plan.potion];
      G.potions[plan.potion]--;
      b.potionUsed = true;
      if (b.potLeft != null) b.potLeft--;
      if (Explore.emit) Explore.emit('potion', { id, potion: plan.potion });
      const tail = `（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`;
      if (p.reviveAll) {
        const up = fallen.filter(t => HP42.revive(r, t, 1));
        const n = HP42.healSplit(r, 99999);
        if (Explore.cast) Explore.cast(id, { vfx: 'potion' }, ['party'], true);
        Explore.log(`${name}拿出「${p.name}」${up.length ? `，${up.map(State.name).join('、')}站了起來` : ''}，大家的生命全滿了。${tail}`, 'good');
        return { crit: false, n };
      }
      const t = plan.target && HP42.down(r, plan.target) ? plan.target : fallen[0];
      const v = t ? HP42.revive(r, t, p.revive) : 0;
      if (Explore.cast) Explore.cast(id, { vfx: 'potion' }, [t || 'party'], true);
      Explore.log(t ? `${name}把「${p.name}」餵給${State.name(t)}，${State.name(t)}站了起來。（生命 ${v}）${tail}` : `${name}拿出「${p.name}」，可是沒有人需要。${tail}`, 'good');
      return { crit: false };
    }
    const s = plan.skill;
    const qc = Explore.qiCost ? Explore.qiCost(s) : 0;
    if (qc) { Explore.qiAdd(id, -qc, r); Explore.float(id, '-' + qc, '#80b0ff'); }
    if (s.once) b.used[id + ':' + s.name] = true;
    const t = plan.target && HP42.down(r, plan.target) ? plan.target : fallen[0];
    const v = t ? HP42.revive(r, t, s.pct || 0.3) : 0;
    if (Explore.cast) Explore.cast(id, s, ['party']);
    if (Explore.emit) Explore.emit('heal', { id });
    Explore.log(t ? `${name}使出「${s.name}」，${State.name(t)}站了起來！（生命 ${v}）` : `${name}使出「${s.name}」。`, 'good');
    return { crit: false };
  };
  const md0 = Explore.memberDo;
  Explore.memberDo = function (id, plan) {
    const r = Explore.run;
    if (r && r.hp) r.aim = id;   // 出手時被反震、被鏡面照回來的傷害，算在出手的人身上
    try {
      if (r && r.hp && plan && ((plan.kind === 'potion' && POTIONS[plan.potion] && (POTIONS[plan.potion].revive || (POTIONS[plan.potion].reviveAll && HP42.fallen(r).length))) || (plan.kind === 'skill' && plan.skill && plan.skill.type === 'revive'))) return doRevive(id, plan);
      return md0.apply(this, arguments);
    } finally { if (r && r.hp) r.aim = null; }
  };

  // 自動戰鬥：有人倒下 → 先用救人的技能，再用還陽散（九轉還魂丹留到全隊都很危險時）
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {
      if (r && r.hp && b) {
        const fallen = HP42.fallen(r);
        if (fallen.length && b.hp > 0) {
          const all = Skills.actives(id).filter(s => s.type === 'revive' && (!s.once || !b.used[id + ':' + s.name]));
          const qiNow = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
          const sk = all.find(s => qiNow >= (Explore.qiCost ? Explore.qiCost(s) : 0));
          if (sk) return { kind: 'skill', skill: sk, target: fallen[0] };
          const potOK = !b.potionUsed && (b.potLeft == null || b.potLeft > 0);
          if (potOK && (G.potions.revive || 0) > 0) return { kind: 'potion', potion: 'revive', target: fallen[0] };
          if (potOK && (G.potions.elixir || 0) > 0 && HP42.lowest(r) < 0.35) return { kind: 'potion', potion: 'elixir' };
        }
      }
      let plan = ap0.apply(this, arguments);
      // 回復：單體、全體的技能和藥，挑合適的那一種
      if (r && r.hp && b && plan) {
        const T = typeof TACTICS !== 'undefined' && TACTICS[G.tactic] ? TACTICS[G.tactic] : { heal: 0 };
        const th = Math.max(0.15, Math.min(0.85, (G.healAt || 0.5) + (T.heal || 0))) + (b.charging ? 0.15 : 0);
        const potOK = !b.potionUsed && (b.potLeft == null || b.potLeft > 0);
        const isHealPot = plan.kind === 'potion' && POTIONS[plan.potion] && POTIONS[plan.potion].heal && !POTIONS[plan.potion].qi;
        if (plan.kind === 'skill' && plan.skill && plan.skill.type === 'heal') {
          // 同一個人有兩種回復技能時：兩個人以上需要補就用全體的
          const hs = Skills.actives(id).filter(s => s.type === 'heal' && (!s.once || !b.used[id + ':' + s.name]) && (Explore.qiLeft ? Explore.qiLeft(id, r) >= Explore.qiCost(s) : true));
          const many = HP42.alive(r).filter(t => HP42.ratio(r, t) < Math.max(th, 0.5)).length >= 2;
          const want = hs.find(s => HP42.healKind(s) === (many ? 'all' : 'one'));
          if (want) plan = { kind: 'skill', skill: want };
          if (HP42.healKind(plan.skill) === 'one') plan.target = HP42.mostHurt(r);
        } else if (isHealPot || (potOK && Explore.hpLow(r, th) && (plan.kind === 'attack' || plan.kind === 'defend' || (plan.kind === 'skill' && plan.skill && plan.skill.type !== 'guard' && !plan.skill.stun)))) {
          // v44：頭目戰僅剩最後 1 次用藥機會時，非瀕危（<25%）不浪費在輕傷補血，優先留給救人或關鍵續命
          const saveLast = b.boss && b.potLeft != null && b.potLeft <= 1 && HP42.lowest(r) >= 0.25 && ((G.potions.revive || 0) > 0 || (G.potions.elixir || 0) > 0);
          if (saveLast) {
            if (isHealPot) plan = b.charging ? { kind: 'defend' } : { kind: 'attack' };
          } else {
            // 原本的流程只認得金創藥、回春丹、九轉還魂丹；這裡改成依傷勢挑單體或全體的藥
            const k = potOK ? HP42.pickPotion(r, th) : null;
            if (k) plan = { kind: 'potion', potion: k, target: HP42.isAllPot(POTIONS[k]) ? null : HP42.mostHurt(r) };
          }
        }
      }
      return plan;
    };
  }
  // 下方的道具列：還陽散只在有人倒下時能用；九轉還魂丹有人倒下時一起救
  if (typeof Bag39 !== 'undefined') {
    const why0 = Bag39.why, use0 = Bag39.use;
    Bag39.why = function (it) {
      const r = Explore.run, p = it && it.pk && POTIONS[it.pk];
      if (r && r.hp && p && p.revive && !r.over && (G.potions[it.pk] || 0) > 0) {
        const b = r.battle;
        if (b && b.potLeft != null && b.potLeft <= 0) return '這場不能再用藥了';
        return HP42.fallen(r).length ? '' : '沒有人倒下';
      }
      // 回復藥：倒下的人補不到，還站著的人都滿了就不用
      if (r && r.hp && p && p.heal && !p.qi && !p.brew && !r.over && (G.potions[it.pk] || 0) > 0 && !(p.reviveAll && HP42.fallen(r).length)) {
        const b = r.battle;
        if (b && b.potLeft != null && b.potLeft <= 0) return '這場不能再用藥了';
        return HP42.alive(r).some(id => r.hp[id] < r.hpMax[id] - 0.5) ? '' : '大家的生命都是滿的';
      }
      return why0.apply(this, arguments);
    };
    Bag39.use = function (k) {
      const r = Explore.run, p = POTIONS[k];
      if (r && r.hp && p && (p.revive || (p.reviveAll && HP42.fallen(r).length))) {
        if (Bag39.why({ k: 'p:' + k, pk: k })) return false;
        const lead = r.party.find(id => !HP42.down(r, id)) || r.party[0];
        if (!r.battle) {   // 戰鬥外：直接救
          const fake = { potionUsed: false, potLeft: null };
          r.battle = fake;
          try { doRevive(lead, { kind: 'potion', potion: k }); } finally { if (r.battle === fake) r.battle = null; }
        } else doRevive(lead, { kind: 'potion', potion: k });
        if (!Explore.headless) Explore.render();
        return true;
      }
      if (r && r.hp && p && p.heal && !p.qi && !p.brew) {   // 回復藥：單體的給傷得最重的人
        if (Bag39.why({ k: 'p:' + k, pk: k })) return false;
        const b = r.battle, lead = r.party.find(id => !HP42.down(r, id)) || r.party[0];
        G.potions[k]--;
        if (b) { b.potionUsed = true; if (b.potLeft != null) b.potLeft--; }
        if (Explore.emit) Explore.emit('potion', { id: lead, potion: k });
        HP42.potionHeal(lead, k, null, `（剩 ${G.potions[k]} 個${b && b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`);
        if (!Explore.headless) Explore.render();
        return true;
      }
      return use0.apply(this, arguments);
    };
  }
  // 少掌櫃學會醒神湯時也說一聲
  if (typeof Skills !== 'undefined' && Skills.sweep) {
    const sw0 = Skills.sweep;
    Skills.sweep = function () {
      const out = sw0.apply(this, arguments);
      try {
        if (G && G.skSeen && typeof PLAYER_SKILLS !== 'undefined' && PLAYER_SKILLS.rouse && !G.skSeen.p42rouse && Skills.pCan('rouse')) {
          G.skSeen.p42rouse = true;
          out.push({ id: 'player', s: PLAYER_SKILLS.rouse });
          if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${State.name('player')}學會新技能「${PLAYER_SKILLS.rouse.name}」`);
        }
      } catch (e) { }
      return out;
    };
  }
  // 「誰倒下了」接在這一擊的紀錄後面
  HP42.log0 = Explore.log;
  Explore.log = function () { const out = HP42.log0.apply(this, arguments); HP42.flush(Explore.run); return out; };
  // 隊員欄：多一條自己的體力
  const ph0 = Explore.partyHTML;
  if (ph0) Explore.partyHTML = function (r) {
    const out = ph0.apply(this, arguments);
    if (!r || !r.hp) return out;
    let i = 0;
    return out.replace(/<div class="sub ex-qi"/g, (m) => {
      const id = r.party[i++]; if (!id) return m;
      const dn = HP42.down(r, id), v = Math.max(0, Math.round(r.hp[id] || 0)), mx = r.hpMax[id] || 1;
      return `<div class="sub hp42-pm ${dn ? 'dn' : v / mx < 0.3 ? 'low' : ''}">生命 ${dn ? '<b class="red">倒下了</b>' : `${UI.bar(v, mx, v / mx < 0.3 ? 'red' : 'green')}<small>${v}/${mx}</small>`}</div>` + m;
    });
  };
  // 補血門檻：還站著的人裡，只要有一個人掉到門檻以下就補
  Explore.hpLow = function (r, th) {
    if (!r || !r.hp) return r.pool < r.pool0 * th;
    const a = HP42.alive(r), m = a.reduce((s, id) => s + r.hpMax[id], 0);
    return HP42.lowest(r) < th || (m > 0 && HP42.sum(r) < m * th);   // 倒下的人另外救，不算在補血的門檻裡
  };
  // v44：個人體力條模式下的減傷平衡（修正減員時防禦稀釋、移除舊共用血池的 3 人 1.15 倍懲罰、單體頭目蓄力重擊對個人血條適度調校）
  const mit0 = Explore.mitigate;
  if (mit0) {
    Explore.mitigate = function (dmg, b, tags) {
      const r = Explore.run;
      if (!r || !r.hp || !b) return mit0.apply(this, arguments);
      let out = mit0.apply(this, arguments);
      // 修正舊版「三人同行挨打 ×1.15」係數（個人血條拆分後已各自吃招，不應再額外懲罰）
      if (r.party.length > 2) out /= 1.15;
      // 有人倒下時，防禦分母應看還站著的人數
      const aliveN = Math.max(1, HP42.alive(r).length);
      const nDef = Object.keys(b.defend || {}).length;
      if (aliveN < r.party.length && nDef > 0) {
        const k = G.tactic === 'guard' ? 0.6 : 0.45;
        const oldF = Math.max(0.1, 1 - k * nDef / r.party.length);
        const newF = Math.max(0.1, 1 - k * Math.min(nDef, aliveN) / aliveN);
        out *= newF / oldF;
      }
      // 頭目單體蓄力重擊原本按全隊血池設計，改為個人血條後調校為 0.78 倍，讓有防禦／高血量的非鐵鍋流派也能撐住反打
      // （重擊打出去之前「蓄力中」就已經關掉了，所以看的是這一下是不是重擊，不是 b.charging）
      if (b.boss && b.heavy42 && !(b.sk42 && b.sk42.aoe)) out *= (typeof MSK42 !== 'undefined' && MSK42.BOSS_ONE) || 0.78;
      return out;
    };
  }
  // 記下現在這一下是不是蓄力重擊，給上面的減傷看
  const eh0 = Explore.enemyHit;
  if (eh0) {
    Explore.enemyHit = function (heavy) {
      const r = Explore.run, b = r && r.battle;
      if (!b) return eh0.apply(this, arguments);
      const keep = b.heavy42;
      b.heavy42 = !!heavy;
      try { return eh0.apply(this, arguments); } finally { b.heavy42 = keep; }
    };
  }
})();

// ---------- 畫面：倒下的人躺在地上、每個人頭上一條小體力條（只在瀏覽器） ----------
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.addEventListener('load', () => setTimeout(() => {
    if (typeof Explore === 'undefined' || !Explore.draw || Explore.draw._hp42) return;
    // 倒下的人不擺招式姿勢
    if (typeof Pose39 !== 'undefined' && Pose39.state) { const st0 = Pose39.state; Pose39.state = function (id) { const r = Explore.run; if (r && r.hp && HP42.down(r, id)) return null; return st0.apply(this, arguments); }; }
    // 全隊倒下的演出：先倒下的人已經躺著，只演最後倒下的那一個
    const fall = typeof Fall42 !== 'undefined' && Fall42.cur !== undefined ? Fall42 : null;
    if (fall && fall.fallOf) {
      const fo0 = fall.fallOf;
      fall.fallOf = function (i) {
        const c = fall.cur, r = c && c.r;
        if (r && r.hp && r.party.length > 1 && r.lastKO && r.party[i] !== r.lastKO) return 0;
        return fo0.apply(this, arguments);
      };
    }
    const d0 = Explore.draw;
    Explore.draw = function (g) {
      const r = Explore.run;
      if (!r || !r.hp || !g || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined') return d0.apply(this, arguments);
      const inFall = !!(fall && fall.cur);
      const dn = HP42.fallen(r).filter(id => !(inFall && (id === r.lastKO || r.party.length < 2)));
      let out;
      if (dn.length) {
        const who = new Set(dn.map(id => LOOKS[id])), imgs = new Set();
        const gc0 = getCharSprite, own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
        getCharSprite = function (look) {   // eslint-disable-line no-global-assign
          const spr = gc0.apply(this, arguments);
          if (who.has(look) && spr) { imgs.add(spr.idle); imgs.add(spr.walk); if (spr.walk2) imgs.add(spr.walk2); }   // 走路有兩張圖（v43）
          return spr;
        };
        g.drawImage = function (img) {
          if (imgs.has(img) && arguments.length >= 9) {
            const [, sx, sy, sw, sh, dx, dy, dw, dh] = arguments;
            g.save();
            g.globalAlpha *= 0.8;
            g.translate(Math.round(dx - 6), Math.round(dy + dh));   // 躺在自己原本站的位置：頭朝左
            g.rotate(-Math.PI / 2);
            di0.call(g, img, sx, sy, sw, sh, 0, 0, dw, dh);
            g.restore();
            return;
          }
          return di0.apply(this, arguments);
        };
        try { out = d0.apply(this, arguments); }
        finally { getCharSprite = gc0; if (own) g.drawImage = di0; else delete g.drawImage; }   // eslint-disable-line no-global-assign
      } else out = d0.apply(this, arguments);
      // 頭上的小體力條
      if (!inFall && r.fi >= 0) try {   // 出發對話時還沒有人站在畫面上，不畫頭上的體力條
        g.save();
        const sx = g.canvas && g.canvas.width ? g.canvas.width / 320 : 1;
        g.setTransform(sx, 0, 0, sx, 0, 0);
        r.party.forEach((id, i) => {
          if (HP42.down(r, id)) return;
          const x = Explore.px(i) + 2, y = 124;
          const pc = Math.max(0, Math.min(1, r.hp[id] / (r.hpMax[id] || 1)));
          g.fillStyle = '#1a1010'; g.fillRect(x, y, 20, 3);
          g.fillStyle = '#3a2020'; g.fillRect(x + 1, y + 1, 18, 1);
          if (pc > 0) { g.fillStyle = pc < 0.3 ? '#e04040' : '#60c050'; g.fillRect(x + 1, y + 1, Math.max(1, Math.round(18 * pc)), 1); }
        });
        g.restore();
      } catch (e) { }
      return out;
    };
    Explore.draw._hp42 = true;
  }, 0));
})();
