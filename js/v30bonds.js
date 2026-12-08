// ============================================================
//  v30：每位夥伴只有一段專屬感情支線
//  ・已經有專屬戀愛支線的人（HEART_Q：燕無歸「茶約」、瑤光「星願」）不再另外有夥伴專屬支線
//  ・他們的專屬道具、身世，改在戀愛支線完成時得到
//  （載入順序：… → v27quests → v28cycle → v29rivals → v30bonds → …）
// ============================================================
const SOLO_STORY = {};     // id → { title, backstory, n }（拿掉的專屬支線留下來的身世）

(function () {
  if (typeof MATE_QUESTS === 'undefined' || typeof HEART_Q === 'undefined' || typeof Hearts === 'undefined') return;
  for (const id in HEART_Q) {
    const q = MATE_QUESTS[id]; if (!q) continue;
    SOLO_STORY[id] = { title: HEART_Q[id].name, backstory: q.backstory || [], n: (q.steps || []).length };
    delete MATE_QUESTS[id];
  }
  const solo = (id) => !!SOLO_STORY[id];
  const fin = (id) => !!(G && G.companions && G.companions[id] && (Hearts.ready(id) || Hearts.over(id)));

  // 專屬道具：戀愛支線完成時拿到（舊存檔已經走完舊支線的，照樣算）
  const Bonds30 = globalThis.Bonds30 = {
    sync(quiet) {
      if (typeof G === 'undefined' || !G || !G.companions || typeof Sig === 'undefined') return;
      for (const id in SOLO_STORY) {
        if (!G.companions[id] || (G.sig && G.sig[id])) continue;
        const old = G.mq && G.mq[id] >= SOLO_STORY[id].n;
        if (old || fin(id)) Sig.give(id, quiet || old);
      }
    },
  };
  if (typeof Sig !== 'undefined') {
    const row0 = Sig.rowHTML;
    Sig.rowHTML = function (id) { const h = row0.apply(this, arguments); return solo(id) ? h.replace('完成專屬支線取得', `完成「${SOLO_STORY[id].title}」取得`) : h; };
  }

  // 身世：戀愛支線完成後可以讀
  if (typeof MateQuest !== 'undefined') {
    const show0 = MateQuest.showStory, btn0 = MateQuest.btnHTML;
    MateQuest.showStory = function (id) {
      if (!solo(id)) return show0.apply(this, arguments);
      if (!fin(id)) return;
      const S = SOLO_STORY[id], tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
      UI.modal(`<div class="mq-story"><img class="pt" src="${portraitURL(LOOKS[id], 6)}" alt=""><h2>${U.esc(State.name(id))}的身世</h2><div class="mq-sub">${U.esc(COMPANIONS[id].title)}・「${U.esc(S.title)}」</div>${S.backstory.map(p => `<p>${tx(p)}</p>`).join('')}</div>`, [{ text: '闔上', cls: 'primary' }], { cls: 'mq-modal' });
    };
    MateQuest.btnHTML = function (id) {
      if (!solo(id)) return btn0.apply(this, arguments);
      if (typeof G === 'undefined' || !G || !G.companions[id] || !fin(id) || !SOLO_STORY[id].backstory.length) return '';
      return `<div class="mq-row"><button class="mq-btn" data-act="mqStory" data-id="${id}" title="「${U.esc(SOLO_STORY[id].title)}」已完成">📖 身世</button></div>`;
    };
  }

  if (typeof State !== 'undefined' && State.advanceDay) {
    const a0 = State.advanceDay;
    State.advanceDay = function () { const out = a0.apply(this, arguments); try { Bonds30.sync(); } catch (e) { } return out; };
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => {
    try { Bonds30.sync(true); } catch (e) { }
    if (typeof UI !== 'undefined' && UI.render) { const r0 = UI.render; UI.render = function () { try { Bonds30.sync(); } catch (e) { } return r0.apply(this, arguments); }; }
  });
})();
