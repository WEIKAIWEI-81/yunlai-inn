// ============================================================
//  v46 跨周目的情誼
//  ・曾經接受過心意事件（成為戀人、知己、師徒、家人）的夥伴：
//    下一輪加入時好感直接是 90，30／60／90 的羈絆事件不再發生，好感到 95 就是心意事件
//  ・心意事件開頭多兩句話：對方說不出為什麼，就是覺得認識你很久了（拾光本來就記得，不加）
//  ・做完過的專屬支線，下一輪算完成，不用再解，也不會再發一次獎勵
//  ・燕無歸「茶約」、瑤光「星願」做完過的，下一輪不用再做，專屬事件隔天就能談成為戀人
//  紀錄跟著通關紀錄走（carry.heart46／mq46／hq46），只增不減
//  （載入順序：… → v46duel → v46bond）
// ============================================================
const BOND46_AFF = 90;
const BOND46_LINES = {
  yan: [['yan', '……有件事，我想不通。'], ['yan', '我活了三百年，信得過的人用一隻手就數得完。可是對你，我從第一天就信得過。我自己也不知道為什麼。']],
  yaoguang: [['yaoguang', '{P}，我第一次看到你的時候，就覺得這個人我找了很久。'], ['yaoguang', '明明我們才剛認識。我也不知道為什麼，就是覺得你很親近。']],
};

const Bond46 = {
  had(id) { return !!(typeof G !== 'undefined' && G && G.heart46 && G.heart46[id]); },
  questDone(id) { return !!(typeof G !== 'undefined' && G && G.mq46 && G.mq46[id]); },
  heartQuestDone(id) { return !!(typeof G !== 'undefined' && G && G.hq46 && G.hq46[id]); },
  // 這一輪心意事件有了結果的人
  nowHeart(g) { const s = new Set(); if (g.partner) s.add(g.partner); for (const id in (g.family || {})) if (g.family[id]) s.add(id); for (const id in (g.confidant || {})) if (g.confidant[id]) s.add(id); s.delete('player'); return [...s]; },
  nowQuest() { return typeof MATE_QUESTS === 'undefined' ? [] : Object.keys(MATE_QUESTS).filter(id => MateQuest.has(id) && MateQuest.done(id)); },
  nowHeartQuest(g) { const f = (g.dungeon && g.dungeon.flags) || {}, out = []; if (f.yanTeaDone || (g.hq46 && g.hq46.yan)) out.push('yan'); if (f.yaoDuel || (g.hq46 && g.hq46.yaoguang)) out.push('yaoguang'); return out; },
  // 夥伴在客棧了：好感補到 90、羈絆事件算看過（每人每輪只做一次）
  sync(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g || !g.heart46 || !g.companions) return [];
    g.b46 = g.b46 || {};
    const out = [];
    for (const id in g.heart46) {
      const c = g.companions[id];
      if (!c || id === 'player' || g.b46[id]) continue;
      g.b46[id] = true;
      if ((c.aff || 0) < BOND46_AFF) c.aff = BOND46_AFF;
      if ((c.bonds || 0) < 3) { Bond46.keep(g, id, c.bonds || 0); c.bonds = 3; }
      out.push(id);
    }
    return out;
  },
  // 跳過的羈絆事件：事件教的拿手菜系、菜、道具照樣有（能力、名聲、食材不再給）
  keep(g, id, from) {
    const be = typeof BOND_EVENTS !== 'undefined' && BOND_EVENTS[id], c = g.companions[id];
    if (!be) return;
    for (let i = from; i < 3 && i < be.length; i++) {
      const rw = be[i].reward || {};
      if (rw.spec) { c.specExtra = c.specExtra || []; if (!c.specExtra.includes(rw.spec)) c.specExtra.push(rw.spec); }
      try { if (typeof G !== 'undefined' && g === G) { if (rw.recipe && RECIPE[rw.recipe]) State.learn(rw.recipe); if (rw.tool && TOOLS[rw.tool] && !(G.tools || []).includes(rw.tool)) State.gainTool(rw.tool); } } catch (e) { }
    }
  },
  // 專屬支線：上一輪做完的直接算完成
  syncQuests(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g || !g.mq46 || typeof MATE_QUESTS === 'undefined') return;
    g.mq = g.mq || {};
    for (const id in g.mq46) { const q = MATE_QUESTS[id]; if (q && q.steps && (g.mq[id] || 0) < q.steps.length) g.mq[id] = q.steps.length; }
  },
  lines(id) {
    if (id === 'shiguang') return [];
    const fam = typeof ROMANCE !== 'undefined' && ROMANCE[id] && ROMANCE[id].family;   // 家人、師徒這一類，說法不帶曖昧
    return (BOND46_LINES[id] || [[id, '有一件事，我一直想不通。'], [id, fam ? '我們認識明明沒有多久，我卻覺得已經認識你很久了。我也不知道為什麼，看到你就覺得親近。' : '我們認識明明沒有多久，我卻覺得已經認識你很久了。我也不知道為什麼，對你有一種莫名的好感。']]).map(l => [...l]);
  },
};

(function () {
  if (typeof Cycle === 'undefined') return;
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'bonds'); if (it) it.desc = '上一輪加入過的夥伴，重新加入時好感 +15；接受過心意事件的夥伴好感從 90 開始，做完的專屬支線不用再解；打倒過頭目的傳說祕境免名聲門檻，地圖一定找得到'; }
  // ---------- 通關時記下來 ----------
  const rec0 = Cycle.recordClear;
  Cycle.recordClear = function () {
    const uni = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    let h = [], q = [], hq = [];
    try { h = uni(Object.keys(G.heart46 || {}), Bond46.nowHeart(G)); q = uni(Object.keys(G.mq46 || {}), Bond46.nowQuest()); hq = uni(Object.keys(G.hq46 || {}), Bond46.nowHeartQuest(G)); } catch (e) { }
    const r = rec0.apply(this, arguments);
    if (r && r.carry) { r.carry.heart46 = h; r.carry.mq46 = q; r.carry.hq46 = hq; try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
    return r;
  };
  // ---------- 新的一輪 ----------
  const ap0 = Cycle.apply;
  Cycle.apply = function (g, rec) {
    const out = ap0.apply(this, arguments), C = (rec && rec.carry) || {};
    if (g) {
      const obj = (a) => Object.fromEntries((a || []).map(id => [id, true]));
      g.heart46 = obj(C.heart46); g.mq46 = obj(C.mq46); g.hq46 = obj(C.hq46); g.b46 = {};
      Bond46.syncQuests(g); Bond46.sync(g);
    }
    return out;
  };
})();

(function () {
  const install = () => {
  if (typeof State === 'undefined') return;
  // ---------- 加入的時候 ----------
  const tell = (ids) => { for (const id of ids) { const t = `${State.name(id)}第一眼看到你，就覺得很親近。（好感 ${BOND46_AFF}）`; try { if (typeof UI !== 'undefined' && UI.toast) UI.toast(t, 'good'); } catch (e) { } } };
  const add0 = State.addCompanion;
  State.addCompanion = function (g, id) { const r = add0.apply(this, arguments); try { const n = Bond46.sync(g); if (g === G) tell(n); } catch (e) { } return r; };
  if (typeof Legends !== 'undefined' && Legends.talk) { const t0 = Legends.talk; Legends.talk = function (id) { const had = !!(G && G.companions[id]); const r = t0.apply(this, arguments); try { const n = Bond46.sync(G), c = G.companions[id]; if (!had && c && Bond46.had(id)) { if ((c.aff || 0) < BOND46_AFF) c.aff = BOND46_AFF; if (!n.includes(id)) n.push(id); } tell([...new Set(n)]); } catch (e) { } return r; }; }
  if (typeof Game !== 'undefined' && Game.beginDay) { const b0 = Game.beginDay; Game.beginDay = function () { try { Bond46.syncQuests(G); tell(Bond46.sync(G)); } catch (e) { } return b0.apply(this, arguments); }; }
  if (typeof UI !== 'undefined' && UI.renderNight) { const n0 = UI.renderNight; UI.renderNight = function () { try { Bond46.sync(G); } catch (e) { } return n0.apply(this, arguments); }; }

  // ---------- 心意事件：開頭多兩句 ----------
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Story.heartEvent;
    Story.heartEvent = function (id) {
      const hv = he0.apply(this, arguments);
      if (!hv || !hv.lines || !Bond46.had(id) || (G.b46said && G.b46said[id])) return hv;
      const pre = Bond46.lines(id);
      if (!pre.length) return hv;
      G.b46said = G.b46said || {}; G.b46said[id] = true;
      return Object.assign({}, hv, { lines: [...pre, ...hv.lines] });
    };
  }

  // ---------- 茶約、星願：做完過的不用再做 ----------
  if (typeof Hearts !== 'undefined') {
    const rd0 = Hearts.ready;
    Hearts.ready = function (id) { return Bond46.heartQuestDone(id) || rd0.apply(this, arguments); };
    const on0 = Hearts.on;
    Hearts.on = function (id) { return !Bond46.heartQuestDone(id) && on0.apply(this, arguments); };
    if (typeof STORY_DAYS !== 'undefined') for (const [eid, id] of [['h_yan_start', 'yan'], ['h_yao_start', 'yaoguang'], ['h_yan_tea', 'yan']]) {
      const ev = STORY_DAYS.find(e => e.id === eid); if (!ev) continue;
      const c0 = ev.cond; ev.cond = function () { return !Bond46.heartQuestDone(id) && c0.apply(this, arguments); };
    }
    if (typeof QUESTS !== 'undefined') for (const q of QUESTS) {
      const id = q.id === 'h_yan' ? 'yan' : q.id === 'h_yao' ? 'yaoguang' : null;
      if (!id || !q.result) continue;
      const r0 = q.result;
      q.result = function () { const r = r0.apply(this, arguments); return r || (Bond46.heartQuestDone(id) ? '上一輪已經完成' : r); };
    }
  }
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(install, 90));
  else install();
})();
