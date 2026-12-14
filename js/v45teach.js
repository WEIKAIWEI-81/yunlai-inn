// ============================================================
//  v45teach：親傳技能改成「心意事件那一晚」學會
//   ・原本：夥伴好感到 90 就自動學會。
//   ・現在：好感 100 的心意事件結束時（v103 以前是 95），對方把這一招教給你。結果是戀人、知己、結義（師徒、道友…）都會教。
//     當晚選了戀人，學到的直接是加強版（js/v45love.js）。
//   ・劍無歸、瑤光：好感 100 的專屬事件裡教（成為師徒／知己的那一晚），見 js/v45pact.js。
//   ・蘇嵐：心意事件之後接她親手教劍的對話（v52：教的是她自創的蘇嵐劍訣；離店時只留下劍穗，不傳招）。
//   ・舊存檔：改版前已經學會的，全部保留（記在 G.pskKeep）。
//   （載入順序：… → v44rebal → v45love → v45teach）
// ============================================================
const Teach45 = {
  old: {},      // 改版前的學會條件（只用來替舊存檔保留）
  how: {},      // 教的那一晚的旁白
  HOW: {        // 原本的說明不適合直接當旁白的幾位
    yan: '劍無歸把一式劍氣傳給了你',
    shiguang: '拾光把這些年看會的本事，一樣一樣說給你聽',
    zhongwan: '鍾晚把她報更的手法教給了你，鐘聲很輕，卻能讓人停下腳步',
  },
  // 這位夥伴教的技能
  of(id) { const out = []; for (const k in PLAYER_SKILLS) { const s = PLAYER_SKILLS[k]; if (s && s.mate === id && !s.self) out.push(k); } return out; },
  // 心意事件那一晚過了沒（戀人、知己、結義都算）
  night(id) {
    if (typeof G === 'undefined' || !G) return false;
    const c = G.companions && G.companions[id];
    if (c && c.bonds >= 4) return true;
    if (G.partner === id || (G.family && G.family[id]) || (G.confidant && G.confidant[id])) return true;
    return false;
  },
  // 舊存檔：第一次讀到時，把照舊條件已經學會的記下來
  keep(k) {
    if (typeof G === 'undefined' || !G || !G.companions || !G.companions.player) return false;
    if (!G.v45t) {
      const add = [];
      for (const o in Teach45.old) { try { if (Teach45.old[o]()) add.push(o); } catch (e) { } }
      G.pskKeep = [...new Set([...(G.pskKeep || []), ...add])];
      G.v45t = 1;
    }
    return !!(G.pskKeep && G.pskKeep.includes(k));
  },
  // 教的那一段：一句旁白，接「習得新招式」
  show(id, ks, after) {
    const n = State.name(id), lover = G.partner === id;
    const next = (i) => {
      if (i >= ks.length) return after && after();
      const k = ks[i], s = PLAYER_SKILLS[k];
      G.pskillSeen = G.pskillSeen || {}; G.pskillSeen[k] = true;
      if (lover && G.dungeon && G.dungeon.flags) G.dungeon.flags['lv45s_' + k] = true;   // 學到的已經是加強版，不必再提示一次
      const fin = () => next(i + 1);
      if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✨', `${n}把「${s.name}」教給了${State.name('player')}`);
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'skill', title: '習得新招式', name: s.name, sub: `${n}親手傳授`, desc: s.desc, who: 'player', icon: s.kind === 'active' ? '⚔' : '◆' }, fin);
      else { UI.toast(`少掌櫃學會了「${s.name}」`, 'good'); fin(); }
    };
    // 劍無歸、瑤光：專屬事件的對話裡已經教了（js/v45pact.js），不必再說一次
    if (typeof HEART_Q !== 'undefined' && HEART_Q[id]) return next(0);
    UI.dialog([['narr', `那一晚，${Teach45.how[id] || n + '把看家的本事教給了你'}。`]], () => next(0));
  },
};

(function () {
  if (typeof PLAYER_SKILLS === 'undefined') return;
  // ---------- 學會的條件 ----------
  for (const k in PLAYER_SKILLS) {
    const s = PLAYER_SKILLS[k];
    if (!s || !s.mate || s.self) continue;
    const id = s.mate, name = (typeof COMPANIONS !== 'undefined' && COMPANIONS[id] && COMPANIONS[id].name) || id;
    if (s.req) Teach45.old[k] = s.req;
    const m = /（([^）]+)）/.exec(s.reqText || '');
    Teach45.how[id] = Teach45.HOW[id] || (m && !/^或/.test(m[1]) ? m[1] : null);
    if (k === 'qinglan') {
      s.req = () => Teach45.keep(k) || !!(G.dungeon && G.dungeon.flags && G.dungeon.flags.qingSkill);
      s.reqText = '蘇嵐的心意事件之後親手傳授';
    } else {
      s.req = () => Teach45.keep(k) || Teach45.night(id);
      s.reqText = `${name}的心意事件（好感 100）`;
    }
  }
  // 新開的遊戲不必檢查舊條件
  if (typeof State !== 'undefined' && State.newGame) {
    const ng0 = State.newGame;
    State.newGame = function () { const g = ng0.apply(this, arguments); if (g) g.v45t = 1; return g; };
  }
  // 蘇嵐親手教劍的那一段：改成心意事件之後
  if (typeof MateQuest !== 'undefined' && MateQuest.teachReady) {
    MateQuest.teachReady = function (id) {
      if (id !== 'qing' || typeof G === 'undefined' || !G || !G.companions.qing || !State.available('qing')) return false;
      return Teach45.night('qing') && !G.dungeon.flags.qingSkill && !Teach45.keep('qinglan');
    };
  }

  // ---------- 心意事件結束時教 ----------
  const install = () => {
    if (typeof UI === 'undefined' || !UI.checkBond || UI.checkBond._t45) return;
    const cb0 = UI.checkBond;
    UI.checkBond = function (id, after) {
      let ks = [];
      try { ks = Teach45.of(id); } catch (e) { ks = []; }
      if (!ks.length) return cb0.apply(this, arguments);
      const had = ks.filter(k => { try { return Skills.pCan(k); } catch (e) { return true; } });
      return cb0.call(this, id, () => {
        try {
          if (id === 'qing' && MateQuest.teachReady('qing') && MateQuest.teach) return MateQuest.teach(after);
          const fresh = ks.filter(k => !had.includes(k) && Skills.pCan(k));
          if (fresh.length) return Teach45.show(id, fresh, after);
        } catch (e) { }
        return after && after();
      });
    };
    UI.checkBond._t45 = true;
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(install, 70));
  else install();
})();
