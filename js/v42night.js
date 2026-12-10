// ============================================================
//  v42c：夜晚也能看劇情頁、結算音樂只留給結局
//  ・夜晚畫面最上面多一排「夜晚／劇情」分頁；劇情頁和早上的一樣，「就寢」按鈕一直留著
//    每天晚上一開始回到「夜晚」分頁
//  ・每天營業後的結算畫面照常放客棧的曲子；「結算音樂」改在年底結局與最終結局播放
//  （載入順序：… → main → v42time → v42m → v42night）
// ============================================================

const Night42 = {
  tab: 'night', day: null,
  ok() { return typeof Story !== 'undefined' && (!Story.unlocked || Story.unlocked('story')); },
  icon(k) { return typeof I38 !== 'undefined' && I38.has && I38.has(k) ? I38.img(k, 16, 'tab38') : ''; },
  // 夜晚畫面畫好之後：加上分頁列，選了「劇情」就把夜晚的內容收起來、換成劇情頁
  decorate() {
    const np = document.querySelector('#panel .night-panel');
    if (!np || np.querySelector(':scope > .nt42')) return;
    if (Night42.day !== G.day) { Night42.day = G.day; Night42.tab = 'night'; }
    if (!Night42.ok()) { Night42.tab = 'night'; return; }
    const story = Night42.tab === 'story', S = Story.st();
    if (story) S.news = 0;
    const bar = document.createElement('div');
    bar.className = 'tabs nt42';
    bar.innerHTML = `<button class="tab ${story ? '' : 'on'}" data-act="nt42" data-tab="night">${Night42.icon('dec:lantern')}夜晚</button>`
      + `<button class="tab ${story ? 'on' : ''}" data-act="nt42" data-tab="story">${Night42.icon('tab:story')}劇情${!story && S.news ? '<i class="badge">!</i>' : ''}</button>`;
    np.insertBefore(bar, np.firstChild);
    np.classList.toggle('story42', story);
    if (!story) return;
    const box = document.createElement('div');
    box.className = 'ns42';
    box.innerHTML = UI.tabStory();
    np.insertBefore(box, np.querySelector(':scope > .actions'));
  },
  // 劇情頁上的按鈕改了內容（例如領取收集獎勵），夜晚就只重畫劇情這一塊
  refresh() {
    const box = document.querySelector('#panel .night-panel > .ns42');
    if (box) box.innerHTML = UI.tabStory();
  },
  pick(tab) {
    if (tab === 'story' && !Night42.ok()) return;
    Night42.tab = tab === 'story' ? 'story' : 'night';
    Night42.day = G.day;
    UI.renderNight();
    const np = document.querySelector('#panel .night-panel'); if (np) np.scrollTop = 0;
    if (typeof Mob42 !== 'undefined' && Mob42.tabTop) setTimeout(Mob42.tabTop, 0);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const install = () => {
    if (typeof UI === 'undefined' || !UI.renderNight || UI.renderNight._n42) return;
    const rn0 = UI.renderNight;
    UI.renderNight = function () {
      const out = rn0.apply(this, arguments);
      try { Night42.decorate(); } catch (e) { }
      return out;
    };
    UI.renderNight._n42 = true;
    const tb0 = UI.renderTabBody;
    UI.renderTabBody = function () {
      if (typeof Game !== 'undefined' && Game.phase === 'night' && !document.getElementById('tab-body')) { try { Night42.refresh(); } catch (e) { } return; }
      return tb0.apply(this, arguments);
    };
    const act0 = UI.act;
    UI.act = function (a, ds) {
      if (a === 'nt42') { Night42.pick(ds.tab); return; }
      return act0.apply(this, arguments);
    };
  };
  // 其他檔案有些等到 load 才包夜晚畫面，這裡排在它們之後
  window.addEventListener('load', () => setTimeout(install, 0));
})();

// ---------------- 音樂：每天的結算照常放客棧曲，結局才放結算音樂 ----------------
(function () {
  if (typeof BGM === 'undefined' || !BGM.scene) return;
  const sc0 = BGM.scene;
  BGM.scene = function () {
    const s = sc0.apply(this, arguments);
    if (typeof Game === 'undefined' || typeof G === 'undefined' || !G || BGM.held) return s;
    if (Game.phase === 'ending') return 'settle';
    if (s === 'settle') return 'inn';
    return s;
  };
})();
