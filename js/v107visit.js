// ============================================================
//  v107：特別的客人還沒談過話，就不能出門；跟他們談話不花行動點（2026-12-16 劇情問題第 2 項）
//  ・「特別的客人」＝夜裡上門、跟主線有關的人（Saga.guests：秦老、衛清商、殷照夜、鶴使），
//      和夜晚「來訪的人」裡還沒加入的夥伴（G.visitors：傳說夥伴、踢館輸了上門的對手、照劇情來的人）
//  ・按「出門」時，還有沒談過的特別客人 → 跳出「好像有特別的客人來了」，可以直接點名字去談；談完才出得了門
//      同一晚談過一次就算（G.v107 = { day, ids }，只記今晚）；鶴使第二次以後來（灶上還沒有好菜那段）不擋
//  ・跟來訪的夥伴談話（visitorTalk）不扣行動點、不花時間：談話那一下暫時把 UI.spendAP 換成什麼都不做、State.apOK 當成可以（try/finally 換回來）
//      主線客人（sagaTalk）不花行動點直接改在 v25saga.js 的 Saga.talk
//  ・夜晚畫面畫好以後，把這兩種「交談」按鈕的 disabled 拿掉（行動點用完了也能談）
//  （按鈕用 UI.onAct 登記；夜晚畫面在 load 之後才包一層 renderNight）
// ============================================================

const Visit107 = {
  st() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.v107 || G.v107.day !== G.day) G.v107 = { day: G.day, ids: [] };
    return G.v107;
  },
  mark(key) { const S = Visit107.st(); if (S && !S.ids.includes(key)) S.ids.push(key); },
  talked(key) { const S = Visit107.st(); return !!(S && S.ids.includes(key)); },
  // 今晚還沒談過的特別客人：[{ key, name, run }]
  pending() {
    const out = [];
    if (typeof G === 'undefined' || !G) return out;
    try {
      if (typeof Saga !== 'undefined' && Saga.guests) for (const g of Saga.guests()) {
        if (g.id === 'heshi' && Saga.f('stEnvoy') === 'talk') continue;   // 鶴使回來看灶上有沒有好菜，不擋
        const key = 'saga:' + g.id;
        if (Visit107.talked(key)) continue;
        const N = typeof NPCS !== 'undefined' && NPCS[g.npc];
        out.push({ key, name: N ? N.name : g.id, run: () => Saga.talk(g.id) });
      }
    } catch (e) { console.error(e); }
    try {
      for (const v of (G.visitors || [])) {
        if (!v || !v.id || G.companions[v.id] || typeof COMPANIONS === 'undefined' || !COMPANIONS[v.id]) continue;
        const key = 'vis:' + v.id;
        if (Visit107.talked(key)) continue;
        out.push({ key, name: COMPANIONS[v.id].name, run: () => Visit107.talkVisitor(v.id) });
      }
    } catch (e) { console.error(e); }
    return out;
  },
  // 跟來訪的夥伴談話：不扣行動點
  talkVisitor(id) {
    if (typeof G === 'undefined' || !G || G.companions[id]) return;
    Visit107.mark('vis:' + id);
    const sp0 = UI.spendAP, ok0 = State.apOK;
    UI.spendAP = function () { };
    State.apOK = function () { return true; };
    try { UI.talkVisitor(id); }
    finally { UI.spendAP = sp0; State.apOK = ok0; }
    try {
      if (typeof Journal !== 'undefined' && Journal.add && COMPANIONS[id]) Journal.add('🌟', `和來訪的${COMPANIONS[id].name}談話${G.companions[id] ? '，對方答應留下來了！' : ''}`);
    } catch (e) { }
  },
  // 出門前的提醒
  remind(L) {
    const names = L.map(p => `<b>${p.name}</b>`).join('、');
    UI.modal(`<h3>好像有特別的客人來了</h3><p>${names}在店裡等著。先去打個招呼，再出門吧。</p>`,
      [...L.map(p => ({ text: `去找${p.name}`, cls: 'primary', fn: () => p.run() })), { text: '等一下' }]);
  },
  // 夜晚畫面：交談按鈕不因為行動點用完而不能按
  unlock() {
    if (typeof document === 'undefined') return;
    const np = document.querySelector('#panel .night-panel');
    if (!np || !np.querySelectorAll) return;
    for (const b of np.querySelectorAll('[data-act="visitorTalk"],[data-act="sagaTalk"]')) b.disabled = false;
  },
};
if (typeof window !== 'undefined') window.Visit107 = Visit107;

(function () {
  if (typeof window === 'undefined' || typeof UI === 'undefined' || !UI.onAct) return;
  UI.onAct('outing', function (a, ds, el, next) {
    if (a === 'outing' && typeof Game !== 'undefined' && Game.phase === 'night') {
      const L = Visit107.pending();
      if (L.length) { Visit107.remind(L); return; }
    }
    return next();
  }, 'v107visit.js');
  UI.onAct('visitorTalk', function (a, ds, el, next) {
    if (a === 'visitorTalk') { Visit107.talkVisitor(ds.id); return; }
    return next();
  }, 'v107visit.js');
  const install = () => {
    if (!UI.renderNight || UI.renderNight._v107) return;
    const rn0 = UI.renderNight;
    UI.renderNight = function () {
      const out = rn0.apply(this, arguments);
      try { Visit107.unlock(); } catch (e) { console.error(e); }
      return out;
    };
    for (const k in rn0) if (!(k in UI.renderNight)) UI.renderNight[k] = rn0[k];
    UI.renderNight._v107 = true;
  };
  // 夜晚畫面有些檔案等到 load 之後才包（v65barter 在 load 後 5ms），這裡排在它們後面
  window.addEventListener('load', () => setTimeout(install, 30));
})();
