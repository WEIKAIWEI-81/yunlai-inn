// ============================================================
//  v32：夜晚的規矩與幾個系統調整
//  ・每個人有自己的作息（LIFE，見 v32life.js）：睡著了就不能聊天、請吃飯、切磋
//    住客、訪客子時就睡；夥伴醒著的話，最晚聊到 02:00
//  ・夜歸的體力：21:00 就寢回復 100%，02:00 回來只回復 30%，中間照比例
//  ・閒聊改成三選一，有加好感也有扣好感的回答（CHAT_TOPICS_A／B）
//  ・好感扣分先扣情誼（金色愛心），不會一口氣把情誼歸零
//  ・菜系改成兩個字：舊存檔的菜系名稱自動換掉
// ============================================================
const REST32 = { full: 1, last: 0.3, relicLast: 0.65, span: NIGHT_OUT_END - NIGHT_START };

const Life = {
  of(id) { return typeof LIFE !== 'undefined' ? LIFE[id] || null : null; },
  hourAt(min) { return Math.floor(min / 60) % 24; },
  // 某個時刻（一天中的分鐘數，可超過 24:00）睡著了沒
  asleep(id, min) {
    const L = Life.of(id); if (!L || !L.sleep) return false;
    const h = Life.hourAt(min == null ? State.nightNow() : min), [s, w] = L.sleep;
    return s < w ? (h >= s && h < w) : (h >= s || h < w);
  },
  hh(h) { return String(h).padStart(2, '0') + ':00'; },
  tag(id) {
    const L = Life.of(id); if (!L) return '';
    const tip = L.why ? ` title="${U.esc(L.why)}"` : '';
    if (!L.sleep) return `<span class="c32-zz off"${tip}>不用睡</span>`;
    if (Life.asleep(id)) return `<span class="c32-zz"${tip}>睡著了・${Life.hh(L.sleep[1])} 醒</span>`;
    return `<span class="c32-zz off"${tip}>${Life.hh(L.sleep[0])} 睡</span>`;
  },
  // 今晚還醒著的時段（給夜晚卡片的說明用）
  awakeNow(id) { return !Life.asleep(id); },
  // 現在睡著、但 02:00 前會醒，醒來還來得及做一件事：要等幾分鐘（不行就回傳 -1）
  waitMin(id) {
    const L = Life.of(id); if (!L || !L.sleep || !Life.asleep(id) || G.nightAP < 1) return -1;
    const now = State.nightNow(), w = L.sleep[1] * 60, at = w >= now ? w : w + 24 * 60;
    return at + NIGHT_AP_MIN <= NIGHT_OUT_END ? at - now : -1;
  },
};

const Rest32 = {
  // t：就寢時刻離 21:00 幾分鐘
  frac(t) {
    const relic = typeof Fabao !== 'undefined' && Fabao.has && Fabao.has('guiyun');
    const last = relic ? REST32.relicLast : REST32.last;
    const k = Math.max(0, Math.min(1, (t || 0) / REST32.span));
    return REST32.full - (REST32.full - last) * k;
  },
};

(function () {
  // —— 菜系名稱：舊存檔 ——
  const CU_OLD = /(烈陽|赤霞|南溟|煙水|鼎嶽|蓬海|雲澤|蒼嶺|沙海)饌/g;
  const mg0 = State.migrate;
  State.migrate = function (g) {
    const gg = g || G;
    try {
      if (gg) {
        const s = JSON.stringify(gg);
        if (CU_OLD.test(s)) { CU_OLD.lastIndex = 0; const n = JSON.parse(s.replace(CU_OLD, '$1')); for (const k of Object.keys(gg)) delete gg[k]; Object.assign(gg, n); }
        CU_OLD.lastIndex = 0;
      }
    } catch (e) { }
    return mg0.apply(this, arguments);
  };

  // —— 好感扣分先扣情誼 ——
  const aa0 = Aff.add;
  Aff.add = function (c, n) {
    if (c && n < 0 && c.affx > 0) { const take = Math.min(c.affx, -n); c.affx -= take; n += take; if (!n) return; }
    return aa0.call(this, c, n);
  };

  // —— 夜歸的體力 ——
  const fin0 = Explore.finish;
  Explore.finish = function () {
    const r = Explore.run, was = r && !r.over;
    const out = fin0.apply(this, arguments);
    if (was && r && !r.arena && r.party) { G.backAt = G.backAt || {}; for (const id of r.party) G.backAt[id] = G.nightMin || 0; }
    return out;
  };
  if (typeof Fabao !== 'undefined' && Fabao.restBack) {
    const ad0 = State.advanceDay;
    State.advanceDay = function () {
      const tired = (G.exploredTonight || []).filter(id => G.companions[id]);
      const back = Object.assign({}, G.backAt || {}), bed = G.nightMin || 0;
      const rb0 = Fabao.restBack;
      Fabao.restBack = () => 0;   // 舊的固定比例不算了，下面照時間算
      let notes;
      try { notes = ad0.apply(this, arguments); } finally { Fabao.restBack = rb0; }
      G.backAt = {};
      const groups = {};
      for (const id of tired) {
        const t = id === 'player' ? Math.max(back[id] || 0, bed) : (back[id] != null ? back[id] : bed);
        const f = Rest32.frac(t);
        State.restore(id, Math.round(18 * State.maxSta(id) / 100 * f));
        const key = `${State.hm(NIGHT_START + t)}|${Math.round(f * 100)}`;
        (groups[key] = groups[key] || []).push(State.name(id));
      }
      if (Array.isArray(notes)) {
        const i = notes.findIndex(n => /昨晚出門探索/.test(n));
        const txt = Object.keys(groups).map(k => { const [hm, p] = k.split('|'); return `${groups[k].join('、')}昨晚 ${hm} 才睡，體力只回復了 ${p}%。`; });
        if (i >= 0) notes.splice(i, 1, ...txt); else notes.push(...txt);
      }
      return notes;
    };
  }
})();

// ---------- 食材傳聞：一次只聽到一半 ----------
const Rumor32 = {
  ings(rid) { return RECIPE[rid] ? Object.keys(RECIPE[rid].ing) : []; },
  known(r) { const all = Rumor32.ings(r.rid); return r.known ? r.known.filter(k => all.includes(k)) : all; },
  full(r) { return Rumor32.known(r).length >= Rumor32.ings(r.rid).length; },
  listText(r) {
    if (!r.known || !RECIPE[r.rid]) return r.text;
    const all = Rumor32.ings(r.rid), kn = Rumor32.known(r);
    return `『${RECIPE[r.rid].name}』的食材有${kn.map(k => INGREDIENTS[k].name).concat(Array(all.length - kn.length).fill('???')).join('、')}`;
  },
  names(ks) { return ks.map(k => INGREDIENTS[k].name).join('、'); },
  // 第一次聽到：說到一半就忘了
  say(r) {
    const d = RECIPE[r.rid], kn = Rumor32.names(Rumor32.known(r));
    if (Rumor32.full(r)) return `『${d.name}』要用${kn}，一樣都不能少。`;
    return U.pick([
      `說到這個『${d.name}』的食材呀，有${kn}……咦？還有啥來著？`,
      `『${d.name}』？我只記得要放${kn}，剩下的……想不起來了。`,
      `${CUISINES[d.cuisine] ? CUISINES[d.cuisine].region : '外地'}有道『${d.name}』，裡頭有${kn}，還有……算了，下回再說。`,
      `『${d.name}』嘛，${kn}是一定要的。其他的？那家掌櫃不肯講。`,
    ]);
  },
  // 又聽到同一道菜：多想起一樣
  more(r, k) {
    const d = RECIPE[r.rid], nm = INGREDIENTS[k].name;
    return Rumor32.full(r) ? `上回說的『${d.name}』，最後一樣是${nm}！這下全想起來了。` : U.pick([
      `上回說的『${d.name}』，我想起來了——還要放${nm}！`,
      `對了，『${d.name}』裡還有${nm}。別的嘛……還是想不起來。`,
    ]);
  },
};
(function () {
  const mr0 = State.makeRumor;
  State.makeRumor = function () {
    const part = (G.rumors || []).filter(r => r.known && RECIPE[r.rid] && !G.recipes[r.rid] && !Rumor32.full(r));
    const reveal = () => {
      const r = U.pick(part), left = Rumor32.ings(r.rid).filter(k => !r.known.includes(k)), k = U.pick(left);
      r.known.push(k); r.text = Rumor32.more(r, k);
      return r;
    };
    if (part.length && Math.random() < 0.4) return reveal();
    const ru = mr0.apply(this, arguments);
    if (!ru) return part.length ? reveal() : null;
    const all = Rumor32.ings(ru.rid);
    ru.known = U.shuffle ? U.shuffle(all.slice()).slice(0, Math.max(1, Math.floor(all.length / 2))) : all.slice(0, Math.max(1, Math.floor(all.length / 2)));
    ru.text = Rumor32.say(ru);
    return ru;
  };
})();

// ---------- 支線裡「帶食材」改成「請吃一道菜」（QUEST_DISHES，見 v32qdish.js） ----------
(function () {
  if (typeof QUEST_DISHES === 'undefined' || typeof MATE_QUESTS === 'undefined' || typeof MateQuest === 'undefined') return;
  for (const key in QUEST_DISHES) {
    const [id, i] = key.split('.'), q = MATE_QUESTS[id], s = q && q.steps[+i], d = QUEST_DISHES[key];
    if (!s || !s.need || !s.need.item) continue;
    const same = Object.keys(d.ing).length === Object.keys(s.need.item).length && Object.keys(d.ing).every(k => s.need.item[k] === d.ing[k]);
    if (same) s.dish32 = d;
  }
  const nt0 = MateQuest.needText;
  MateQuest.needText = function (s) {
    if (!s || !s.dish32) return nt0.apply(this, arguments);
    const nd = s.need, p = [];
    for (const k in nd.item) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${nd.item[k]}`);
    const extra = [nd.stone ? `石材 ${nd.stone}` : '', nd.money ? `${nd.money} 文` : ''].filter(Boolean);
    return `請吃「${s.dish32.name}」（${p.join('、')}）${extra.length ? '、' + extra.join('、') : ''}`;
  };
  const adv0 = MateQuest.advance;
  MateQuest.advance = function (id) {
    const s = MateQuest.step(id), d = s && s.dish32;
    const r = adv0.apply(this, arguments);
    if (r && d) {
      if (d.serve) r.lines.unshift(['narr', d.serve]);
      const money = s.need.money ? `${s.need.money} 文` : '';
      r.need = money;
    }
    return r;
  };
})();

// ---------- 感情線：拾光、七夕、夥伴自己湊成一對（文字在 v32love.js） ----------
const Love32 = {
  pairOf(id) { return (G && G.couple32 && G.couple32[id]) || null; },
  free(id) { return !!(G.companions[id] && G.partner !== id && !(G.family && G.family[id]) && !(G.confidant && G.confidant[id]) && !Love32.pairOf(id)); },
  here(id) { return !!(G.companions[id] && State.available(id)); },
  dayNo(m, d) { return (m - 1) * DAYS_PER_MONTH + (d - 1); },
  // 劇情頁：已經湊成一對的夥伴
  pairsHTML() {
    const done = (G.love32 && G.love32.done) || {};
    const rows = (typeof COUPLES === 'undefined' ? [] : COUPLES).filter(cp => done[cp.tag]).map(cp => `<div class="pair32"><img class="pt" src="${portraitURL(LOOKS[cp.a], 3)}" alt="">♥<img class="pt" src="${portraitURL(LOOKS[cp.b], 3)}" alt=""><b>${State.name(cp.a)}・${State.name(cp.b)}</b><small>在一起了</small></div>`).join('');
    return rows ? `<div class="pairs32">${rows}</div>` : '';
  },
  // 今晚要播的感情戲（一晚最多一段）
  tonight() {
    if (!G) return null;
    const m = State.month(), d = State.dom();
    G.love32 = G.love32 || {};
    // 七夕
    const p = G.partner;
    if (m === 7 && d === 7 && p && typeof QIXI !== 'undefined' && QIXI[p] && Love32.here(p) && G.love32.qixi !== G.day) {
      return { lines: QIXI[p], after: () => { G.love32.qixi = G.day; Aff.add(G.companions[p], 8); UI.toast(`和${State.name(p)}過了七夕`, 'good'); } };
    }
    if (typeof COUPLES === 'undefined') return null;
    for (const cp of COUPLES) {
      const k = cp.tag;
      if ((G.love32.done || {})[k] || (G.love32.gone || {})[k]) continue;
      const both = Love32.here(cp.a) && Love32.here(cp.b);
      // 期限前玩家已經和其中一位在一起：這一對就不會成了
      if ((G.companions[cp.a] && !Love32.free(cp.a)) || (G.companions[cp.b] && !Love32.free(cp.b))) { (G.love32.gone = G.love32.gone || {})[k] = true; continue; }
      if (cp.hint && both && !(G.love32.hint || {})[k] && G.day >= Love32.dayNo(cp.hint.m, cp.hint.d) && G.day < Love32.dayNo(cp.by.m, cp.by.d))
        return { lines: cp.hint.lines, after: () => { (G.love32.hint = G.love32.hint || {})[k] = true; } };
      if (both && G.day >= Love32.dayNo(cp.by.m, cp.by.d))
        return { lines: cp.lines, after: () => {
          (G.love32.done = G.love32.done || {})[k] = true;
          G.couple32 = G.couple32 || {}; G.couple32[cp.a] = cp.b; G.couple32[cp.b] = cp.a;
          if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('♥', `${State.name(cp.a)}和${State.name(cp.b)}在一起了`);
          UI.toast(`${State.name(cp.a)}和${State.name(cp.b)}在一起了`, 'good');
        } };
    }
    return null;
  },
};
(function () {
  if (typeof Story === 'undefined' || !Story.heartEvent) return;
  // 拾光：戀人或家人
  if (typeof SHIGUANG_LOVE !== 'undefined') {
    if (typeof EPI_TIERS !== 'undefined' && EPI_TIERS.shiguang && SHIGUANG_LOVE.epi) EPI_TIERS.shiguang.love = SHIGUANG_LOVE.epi;
  }
  const he0 = Story.heartEvent;
  Story.heartEvent = function (id) {
    const other = typeof G !== 'undefined' && G ? Love32.pairOf(id) : null;
    if (other) return { lines: [[id, `少掌櫃，謝謝你。可是我心裡已經有${State.name(other)}了。`], ['narr', `${State.name(id)}成了你最信賴的知己。`]],
      after: () => { G.confidant = G.confidant || {}; G.confidant[id] = true; }, note: `知己【${State.name(id)}】` };
    if (id === 'shiguang' && typeof SHIGUANG_LOVE !== 'undefined' && !(G.partner && G.partner !== id)) {
      const c = G.companions[id], R = ROMANCE[id] || {};
      const lines = SHIGUANG_LOVE.ask.map(l => [...l]);
      lines[lines.length - 1] = [...lines[lines.length - 1], [
        C('回應這份心意（成為戀人）', () => { G.partner = id; c.aff = 100; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 50;
          return [...SHIGUANG_LOVE.yes, ['narr', `你與拾光成為了戀人。（拾光全能力 +3、名聲 +50）`]]; }),
        C('當彼此的家人', () => { G.family = G.family || {}; G.family[id] = true; if (R.gift) R.gift();
          return [...(SHIGUANG_LOVE.no || R.family || []), ['narr', '拾光成了你的家人。']]; }),
      ]];
      return { lines, note: '心意事件' };
    }
    return he0.apply(this, arguments);
  };
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  // 夜晚開始：七夕、夥伴湊成一對
  if (typeof Game !== 'undefined' && Game.toNight) {
    const tn0 = Game.toNight;
    Game.toNight = function () {
      const L = Love32.tonight(), self = this, args = arguments;
      if (L) return UI.dialog(L.lines, () => { try { L.after && L.after(); } catch (e) { } tn0.apply(self, args); });
      return tn0.apply(this, arguments);
    };
  }
  if (typeof UI === 'undefined') return;
  // 研發：買齊傳聞裡缺的食材
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a !== 'rumorBuy') return act0.apply(this, arguments);
    const lack = Ops.rumorNeed().filter(k => (G.stock[k] || 0) < 1);
    if (!lack.length) { UI.toast('材料都有了'); return; }
    const no = lack.filter(k => G.market.prices[k] == null), can = lack.filter(k => G.market.prices[k] != null);
    const cost = can.reduce((s, k) => s + G.market.prices[k], 0);
    if (can.length && G.money < cost) { UI.toast('銀兩不足！', 'bad'); return; }
    for (const k of can) State.buy(k, 1);
    if (no.length) UI.toast(`${Rumor32.names(no)}：食材無法購買!`, 'bad');
    else UI.toast(`買了${Rumor32.names(can)}，花了 ${cost} 文`, 'good');
    UI.renderTop(); UI.renderTabBody();
  };
  // 找夥伴做事的時候，用夥伴的作息判斷
  for (const k of ['nightChat', 'nightTreat', 'doTreat', 'nightTrain', 'doTrain']) {
    const f0 = UI[k]; if (!f0) continue;
    UI[k] = function (id) {
      if (id !== 'player' && typeof Life !== 'undefined' && Life.asleep(id)) {
        // 晚醒的夥伴（燕無歸 01:00、鍾晚 00:00 醒）：可以等到醒來再找
        const wm = k.startsWith('night') ? Life.waitMin(id) : -1;
        if (wm > 0) return UI.confirm(`${State.name(id)}要到 ${Life.hh(Life.of(id).sleep[1])} 才會醒。要等到那時候嗎？<br><small>等的這段時間就過去了</small>`, () => { State.spendNight(wm); UI[k](id); }, '等到那時');
        UI.toast(`${State.name(id)}已經睡了`); return;
      }
      const prev = State._mate; State._mate = id === 'player' ? null : id;
      try { return f0.apply(this, arguments); } finally { State._mate = prev; }
    };
  }
  // 少掌櫃的自修：住客睡了也能練到 02:00
  const tr0 = UI.doTrain;
  UI.doTrain = function (id) {
    if (id !== 'player') return tr0.apply(this, arguments);
    const ok0 = State.apOK; State.apOK = () => !State.nightOver();
    try { return tr0.apply(this, arguments); } finally { State.apOK = ok0; }
  };

});

const Chat32 = {
  run(id) {
    const T = Chat32.topics(id);
    if (!T) return false;
    UI.spendAP();
    const first = !G.chattedToday[id];
    G.chattedToday[id] = true;
    const tp = Chat32.pick(id, T);
    const lines = tp.say.map(l => l.slice());
    lines[lines.length - 1][2] = tp.opts.map(o => C(o.t, () => {
      const n = o.aff > 0 && !first ? 1 : o.aff;
      UI.addAff(id, n);
      return [...o.re, ['narr', `${State.name(id)}的好感 ${n >= 0 ? '+' : '−'}${Math.abs(n)}${first || o.aff < 0 ? '' : '（今天已經聊過了）'}`]];
    }));
    UI.dialog(lines, () => UI.checkBond(id, () => UI.renderNight()));
    return true;
  },
  topics(id) {
    const A = typeof CHAT_TOPICS_A !== 'undefined' ? CHAT_TOPICS_A : {}, B = typeof CHAT_TOPICS_B !== 'undefined' ? CHAT_TOPICS_B : {};
    const L = A[id] || B[id];
    return L && L.length ? L : null;
  },
  // 輪著聊，聊完一輪再從頭（會略過條件未達成的話題，例如提及尚未入隊夥伴的閒聊）
  pick(id, T) {
    G.chatSeen = G.chatSeen || {};
    let seen = G.chatSeen[id] || [];
    const ok = (i) => { const c = T[i] && T[i].cond; return !c || !!c(); };
    const avail = T.map((_, i) => i).filter(ok);
    const pool = avail.length ? avail : T.map((_, i) => i);
    let left = pool.filter(i => !seen.includes(i));
    if (!left.length) { seen = seen.filter(i => !pool.includes(i)); left = pool; }
    const i = U.pick(left);
    G.chatSeen[id] = seen.concat(i);
    return T[i];
  },
};
