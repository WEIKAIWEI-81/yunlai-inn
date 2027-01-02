// 用途：魄：技能升級的材料
// v20：「魄」——妖物倒下後留下的一縷魂魄精華。收集起來可以把技能從 Lv1 練到 Lv5，等級越高越強。
//   ・取得：夜探打倒妖物（小兵、精英、頭目），比武、城鎮不掉；二周目以後、三周目新祕境掉得更多
//   ・用途：夥計卡、夜裡的夥伴卡、少掌櫃技能表上的「⬆」按鈕
//   ・繼承：魄與技能等級都會帶到下一輪
const SOUL = {
  name: '魄',
  max: 5,
  cost: [0, 10, 20, 40, 80],              // cost[L]：從 Lv L 升到 L+1 要幾個魄（全滿共 150）
  drop: { normal: [1, 2], add: 0.5, elite: [4, 7], boss: [15, 25], ng: 1.25, c3: 1.5, mul: 1.5 },   // v52：打怪拿到的魄整體 ×1.2｜v70：加了第四招，再 ×1.25（共 ×1.5）
  act: 0.08,     // 主動攻擊：每級倍率 +8%（Lv5 ×1.32）
  heal: 0.12,    // 回復：每級 +12%
  gain: 1.25,    // v70：打怪以外拿到的魄（任務、寶箱、劇情）×1.25
  pas: 0.15,     // 被動：每級效果 +15%（Lv5 ×1.6）
  guard: 0.06,   // 護體：每級再少受 6% 傷害、反擊 +0.1
  stun: 0.05,    // 定身：對頭目成功率每級 +5%
};
// 越小越好的倍率（受傷、遇伏、走路耗力）
const SOUL_LOWER = { ambush: 1, moveLess: 1, duelWard: 1, ward: 1 };

const Soul = {
  _c: {},
  n() { return (G && G.po) || 0; },
  // v70：任務、寶箱、劇情給的魄 ×gain（raw = 已經算好的數量，例如打怪掉落）
  amt(n) { return Math.round(n * (SOUL.gain || 1)); },
  give(n, raw) { if (!G || !(n > 0)) return 0; if (!raw) n = Soul.amt(n); G.po = (G.po || 0) + n; return n; },
  lv(id, name) { return Math.max(1, Math.min(SOUL.max, (G && G.skLv && G.skLv[id] && G.skLv[id][name]) || 1)); },
  costOf(L) { return SOUL.cost[L] || 0; },
  // 能不能升：要先學會這個技能
  canUp(id, s) {
    const L = Soul.lv(id, s.name);
    if (L >= SOUL.max) return { ok: false, why: '已經練到頂了' };
    if (!Skills.ok(id, s)) return { ok: false, why: '還沒學會' };
    const c = Soul.costOf(L);
    if (Soul.n() < c) return { ok: false, why: `魄不夠（要 ${c}）`, cost: c };
    return { ok: true, cost: c };
  },
  up(id, name) {
    const s = Skills.list(id).find(x => x.name === name) || (id === 'player' && typeof PLAYER_SKILLS !== 'undefined' ? Object.values(PLAYER_SKILLS).find(x => x.name === name) : null);
    if (!s) return false;
    const q = Soul.canUp(id, s);
    if (!q.ok) return false;
    G.po -= q.cost;
    G.skLv = G.skLv || {};
    const m = G.skLv[id] || (G.skLv[id] = {});
    m[name] = Soul.lv(id, name) + 1;
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${State.name(id)}的「${name}」練到 Lv${m[name]}（花了 ${q.cost} 個魄）`);
    return m[name];
  },
  // ---------- 技能依等級變強：回傳同一個（快取的）加強版物件 ----------
  view(id, s) {
    if (!s) return s;
    const L = Soul.lv(id, s.name);
    if (L <= 1) return s;
    const box = Soul._c[id] || (Soul._c[id] = {});
    const hit = box[s.name];
    if (hit && hit.L === L && hit.base === s) return hit.obj;
    const obj = Soul.scale(s, L);
    box[s.name] = { L, base: s, obj };
    return obj;
  },
  scale(s, L) {
    const f = L - 1, o = Object.assign({}, s, { soulLv: L });
    if (s.kind === 'active') {
      if (s.type === 'heal') {
        const k = 1 + SOUL.heal * f;
        if (s.base != null) o.base = s.base * k;
        if (s.mul != null) o.mul = s.mul * k;
      } else if (s.type === 'guard') {
        o.gK = 1 - SOUL.guard * f; o.gC = 0.6 + 0.1 * f;
      } else {
        const k = 1 + SOUL.act * f;
        if (s.mul != null) o.mul = s.mul * k;
        if (s.converge) o.converge = s.converge * k;
        if (s.stun) o.bossStun = (s.bossStun || 1) * (1 + SOUL.stun * f);
      }
    } else {
      const k = 1 + SOUL.pas * f;
      const up = (v) => Math.max(Math.round(v * k), v + f);   // 整數效果：每升一級至少 +1（避免 4×1.3、3×1.15 四捨五入後等於沒升）
      if (s.biz) {
        o.biz = Object.assign({}, s.biz);
        if (s.biz.attr) { o.biz.attr = {}; for (const a in s.biz.attr) o.biz.attr[a] = up(s.biz.attr[a]); }
        for (const key in s.biz) if (typeof s.biz[key] === 'number') o.biz[key] = s.biz[key] * k;
      }
      if (s.duelCook) o.duelCook = Object.assign({}, s.duelCook, { n: up(s.duelCook.n) });
      if (s.bizExp) { o.bizExp = {}; for (const key in s.bizExp) o.bizExp[key] = typeof s.bizExp[key] === 'number' ? s.bizExp[key] * k : s.bizExp[key]; }
      if (s.fx) {
        o.fx = {};
        for (const key in s.fx) {
          const x = s.fx[key];
          if (typeof x === 'boolean') o.fx[key] = x;
          else if (typeof x === 'object') { o.fx[key] = {}; for (const t in x) o.fx[key][t] = Math.max(0.1, 1 - (1 - x[t]) * k); }
          else if (SOUL_LOWER[key]) o.fx[key] = Math.max(0.1, 1 - (1 - x) * k);
          else if (key === 'crit' || key === 'snack') o.fx[key] = key === 'crit' ? Math.round(x * k * 100) / 100 : up(x);
          else o.fx[key] = 1 + (x - 1) * k;
        }
      }
    }
    o.desc = (s.desc || '') + `〔Lv${L}：${Soul.gainText(s, L)}〕`;
    return o;
  },
  gainText(s, L) {
    const f = L - 1;
    if (s.kind === 'active') {
      if (s.type === 'heal') return `回復 +${Math.round(SOUL.heal * f * 100)}%`;
      if (s.type === 'guard') return `再少受 ${Math.round(SOUL.guard * f * 100)}% 傷害、反擊加強`;
      return `威力 +${Math.round(SOUL.act * f * 100)}%${s.stun ? `、定身頭目 +${Math.round(SOUL.stun * f * 100)}%` : ''}`;
    }
    return `效果 +${Math.round(SOUL.pas * f * 100)}%`;
  },
  // ---------- 掉落 ----------
  drop(b, isAdd) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b) return 0;
    let n;
    if (isAdd) n = Math.random() < SOUL.drop.add ? 1 : 0;
    else if (b.boss) n = U.randInt(SOUL.drop.boss[0], SOUL.drop.boss[1]);
    else if (b.elite) n = U.randInt(SOUL.drop.elite[0], SOUL.drop.elite[1]);
    else n = U.randInt(SOUL.drop.normal[0], SOUL.drop.normal[1]);
    if (!n) return 0;
    const ng = typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng();
    const c3 = !!(r.area && (r.area.c3 || (r.area.floors && r.area.floors[r.fi] && r.area.floors[r.fi].c3)));
    n = Math.round(n * (ng ? SOUL.drop.ng : 1) * (c3 ? SOUL.drop.c3 : 1));
    // v52：再乘上 mul；小數的部分照機率多給一個，平均下來剛好是原本的 1.2 倍（一般妖物只掉 1～2 個，直接四捨五入會看不出差別）
    const x = n * (SOUL.drop.mul || 1) * Explore.dropK(b, r);
    n = Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0);
    if (!n) return 0;
    Soul.give(n, true);
    r.gain.po = (r.gain.po || 0) + n;
    return n;
  },
  // ---------- 介面 ----------
  badge(id, s) {
    const L = s.soulLv || Soul.lv(id, s.name);
    return `<i class="sk-lv l${L}" title="技能等級 ${L}/5">Lv${L}</i>`;
  },
  btn(id, s) {
    if (!G) return '';
    const L = Soul.lv(id, s.name);
    if (L >= SOUL.max) return '<small class="sk-max">★ 已滿級</small>';
    if (!Skills.ok(id, s)) return '';
    const c = Soul.costOf(L), can = Soul.n() >= c;
    return `<button class="sk-up" data-act="skUp" data-id="${id}" data-name="${U.esc(s.name)}" ${can ? '' : 'disabled'} title="花 ${c} 個魄，升到 Lv${L + 1}（${Soul.gainText(s, L + 1)}）">⬆ Lv${L + 1}・${c} 魄</button>`;
  },
};

// ---------- 掛上技能系統 ----------
(function () {
  if (typeof Skills === 'undefined') return;
  const baseList = Layers.below('Skills.list', 'soul', Skills);
  Layers.add('Skills.list', 'soul', function (id) { return baseList.call(this, id).map(s => Soul.view(id, s)); }, Skills);
  // 技能條目：加上等級與升級按鈕
  Skills.html = function (id, compact) {
    const sc = Skills.school(id);
    const rows = Skills.list(id).map(s => {
      const ok = Skills.ok(id, s);
      const kind = s.kind === 'active' ? '主動' : '被動';
      const why = ok ? '' : `・🔒 ${RK_ICON[Skills.rkOf(s)]} ${U.esc(Skills.reqText(s))}`;
      const up = ok ? Soul.btn(id, s) : '';   // 夜裡的精簡卡片也能升級（打完回來就能花）
      return `<div class="sk ${ok ? '' : 'lock'} ${s.kind}"><b>${s.kind === 'active' ? '⚔' : '◆'} ${s.name}</b>${ok ? Soul.badge(id, s) : ''}<small>${kind}${why}</small>${compact ? '' : `<span>${s.desc}</span>`}${up}</div>`;
    }).join('');
    const sw = id === 'player' ? '<button class="job sk-sw" data-act="pskills">切換技能</button>' : '';
    return `<div class="sks">${sc ? `<span class="school ${sc}">${SCHOOL_NAME[sc]}</span>` : ''}${rows}${sw}</div>`;   // v156：少掌櫃沒有系別
  };
})();

// ---------- 介面掛鉤 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct('skUp', function (a, ds, el, next) {
    if (a !== 'skUp') return next();
    const L = Soul.up(ds.id, ds.name);
    if (!L) { UI.toast && UI.toast('魄或銀兩不夠，或還沒學會這個技能'); return; }
    Act180.done('ui_skill');
    UI.toast && UI.toast(`✨ ${State.name(ds.id)}的「${ds.name}」練到 Lv${L}！`);
    const inModal = el && el.closest && el.closest('.psk44-modal');   // 在少掌櫃的技能視窗裡按的：重開那個視窗，數字才會更新
    if (inModal && ds.id === 'player' && UI.playerSkills) UI.playerSkills();
    else if (Game.phase === 'explore' && Explore.sel && Explore.openMates) Explore.openMates(Explore.sel.area);
    else if (Game.phase === 'prep' && UI.renderTabBody) UI.renderTabBody();
    else if (Game.phase === 'night' && UI.renderNight) UI.renderNight();
    else UI.refreshView && UI.refreshView();
    UI.renderTop();   // v247：不管在哪裡升的，上面的銀兩和魄都馬上換成新的
  }, 'soul.js');
});
