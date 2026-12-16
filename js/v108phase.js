// ============================================================
//  v108：夥伴專屬劇情分清楚階段，同一個人一天只演一段
//  ・專屬支線分兩段：好感 40 開始第一段，第一段走完、好感 70 才開始第二段（門檻寫在 v25quests.js 的 MateQuest.gateAff）
//  ・同一位夥伴，一天最多演一段劇情：專屬支線的一步、羈絆事件、心意事件、補上的告白、蘇嵐教劍、共同支線，
//    演過一段，當天再找他聊就是普通閒聊；沒演完的留到之後的晚上（G.seg108[id] = 那一天）
//  ・共同支線：參與的人當天已經演過自己的劇情，就不演共同支線；演過共同支線的人，當天也不演自己的
//  ・劇情頁「夥伴的專屬支線」：步驟分成「第一段」「第二段」兩組，寫出還要等什麼（交情、過幾天）；
//    卡片底下列出跟這位夥伴有關的支線（任務卡上的），一個人的劇情看得出來是哪幾條
//  ・青苗專屬支線「去問槐伯」那一步：槐伯還不在客棧時不會卡住，改成少掌櫃自己去鎮上打聽（MQTask.absent 在 v27quests.js，台詞換成替代版）
//  ・艾山好感 90 的羈絆事件：二周目以後自己回來、這一輪駝隊沒來的版本（八月底以前的版本改在 story.js）
//  ・舊存檔：已經走完的步驟照算，不會倒退；G.seg108 沒有就當作今天還沒演過
//  （載入順序：放在 index.html 最後面；包裝都在 load 之後 120ms，排在 v45teach、v76bond、v100quest 外面）
// ============================================================
const Seg108 = {
  // 要去問的人還不在客棧時，劇情頁的下一步改用這句（MQTask.absent）
  ABSENT: { 'miao.2': '青苗想不起三百年前的事。去鎮上問問上了年紀的人吧。' },
  today(id) { return !!(typeof G !== 'undefined' && G && G.seg108 && G.seg108[id] === G.day); },
  mark(id) { if (typeof G === 'undefined' || !G || !id || id === 'player') return; G.seg108 = G.seg108 || {}; G.seg108[id] = G.day; },
  // 劇情頁：跟這位夥伴有關的支線（任務卡）
  related(id) {
    if (typeof QUESTS === 'undefined') return [];
    return QUESTS.filter(q => Array.isArray(q.cast) && q.cast.includes(id) && !q.heart).filter(q => { try { return q.started(); } catch (e) { return false; } });
  },
  relHTML(id) {
    const L = Seg108.related(id); if (!L.length) return '';
    const st = (q) => { try { const s = Story.questState(q); return s === 'done' ? '完成' : s === 'fail' ? '未竟' : '進行中'; } catch (e) { return ''; } };
    return `<div class="sub mq108-rel">也牽涉到：${L.map(q => `${U.esc(q.name)}（${st(q)}）`).join('、')}</div>`;
  },
  // 第 i 步現在卡在哪裡（只回傳給玩家看的一句話）
  wait(id) {
    const c = G.companions[id]; if (!c || MateQuest.done(id) || !MateQuest.started(id)) return '';
    if (c.aff < MateQuest.gateAff(id)) return MateQuest.phase(id) === 2 ? '第二段要等你們交情再深一些（好感 70）' : '要等你們再熟一些';
    if (!MateQuest.gapOK(id)) return '上一段剛說完，過幾天再找對方聊聊';
    return '';
  },
  mateHTML() {
    const ids = State.joined().filter((id) => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const H = typeof Hint39 !== 'undefined' ? Hint39 : null;
    const tx = (s) => (H ? H.tx(s) : U.esc(s));
    const cards = ids.map((id) => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id), sp = MateQuest.split(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${tx(q.teaser || '……')}</div>${Seg108.relHTML(id)}</div>`;
      const li = (s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(H ? H.base(id, i, s) : (s.hint || '……'))}</li>`;
        if (i === n) {
          const nd = H ? H.need(s) : '', ready = MateQuest.ready(id), w = Seg108.wait(id);
          const ok = s.task && typeof MQTask !== 'undefined' && MQTask.done(id) && !ready;
          const nx = (s.task && typeof MQTask !== 'undefined' && MQTask.absent && MQTask.absent(s.task) && Seg108.ABSENT[id + '.' + i]) || (H ? H.next(id, i, s) : (s.hint || '……'));
          return `<li><i>○</i>${tx(nx)}${w ? `<small>${U.esc(w)}</small>` : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${ok ? '<small>事情辦妥了</small>' : ''}${ready && !Seg108.today(id) ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      };
      const p1 = q.steps.slice(0, sp).map((s, i) => li(s, i)).join('');
      const p2 = q.steps.slice(sp).map((s, j) => li(s, j + sp)).join('');
      const head = (t, done) => `<li class="mq108-ph${done ? ' ok' : ''}">${t}</li>`;
      const steps = head('第一段', n >= sp) + p1 + (p2 ? head('第二段', fin) + (n < sp ? '<li class="dim"><i>・</i>第一段走完、交情再深一些才會開始</li>' : p2) : '');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : n < sp ? '第一段' : '第二段'}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${Seg108.relHTML(id)}${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter((id) => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・好感 40 開始第一段，第一段走完、好感 70 開始第二段；夜裡找夥伴閒聊。走完之前，心意事件只能成為知己</small></h3>${cards}`;
  },
  install() {
    if (Seg108._on || typeof MateQuest === 'undefined' || typeof UI === 'undefined') return;
    Seg108._on = true;
    // 今晚有沒有特別的事：當天演過了就沒有（蘇嵐三月的去留照舊，那是任務卡上的劇情）
    const mk0 = MateQuest.mark;
    MateQuest.mark = function (id) {
      const out = mk0.apply(this, arguments);
      if (out && out !== 'qing' && Seg108.today(id)) return null;
      return out;
    };
    // 專屬支線的一步、告白、教劍：演了就記下
    for (const k of ['play', 'confess']) {
      const f0 = MateQuest[k]; if (typeof f0 !== 'function') continue;
      MateQuest[k] = function (id) { Seg108.mark(id); return f0.apply(this, arguments); };
    }
    if (typeof MateQuest.teach === 'function') { const t0 = MateQuest.teach; MateQuest.teach = function () { Seg108.mark('qing'); return t0.apply(this, arguments); }; }
    // 羈絆事件、心意事件：今天演過這個人的劇情，就留到之後的晚上
    if (UI.checkBond) {
      const cb0 = UI.checkBond;
      UI.checkBond = function (id, after) {
        const c = G && G.companions && G.companions[id];
        if (!c || id === 'player') return cb0.apply(this, arguments);
        if (Seg108.today(id)) return after && after();
        const b0 = c.bonds, h0 = typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] ? JSON.stringify(Hearts.st(id) || {}) : '';
        return cb0.call(this, id, function () {
          try {
            const h1 = typeof Hearts !== 'undefined' && typeof HEART_Q !== 'undefined' && HEART_Q[id] ? JSON.stringify(Hearts.st(id) || {}) : '';
            if (c.bonds !== b0 || h1 !== h0) Seg108.mark(id);
          } catch (e) { }
          return after && after.apply(this, arguments);
        });
      };
    }
    // 共同支線
    if (typeof Ens !== 'undefined') {
      const r0 = Ens.ready;
      Ens.ready = function (k) { const e = ENSEMBLES[k]; if (e && e.cast.some(id => Seg108.today(id))) return false; return r0.apply(this, arguments); };
      const p0 = Ens.play;
      Ens.play = function (k) { const e = ENSEMBLES[k]; if (e) e.cast.forEach(id => Seg108.mark(id)); return p0.apply(this, arguments); };
    }
    // 劇情頁
    MateQuest.storyHTML = Seg108.mateHTML;
  },
};
if (typeof window !== 'undefined') window.Seg108 = Seg108;
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => Seg108.install(), 120));

// 青苗專屬支線「問問鎮上最老的人」：槐伯還沒來客棧時，不是槐伯指路，是少掌櫃自己在鎮上問到那位老翁
(function () {
  const st = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS.miao && MATE_QUESTS.miao.steps[2];
  if (!st || !Array.isArray(st.lines) || !/^槐伯說/.test(String(st.lines[0] && st.lines[0][1]))) return;
  const head = ['narr', '你在鎮上問了一圈，大家都說這棵樹比誰的爺爺都老，想打聽的話，得去問常在鎮口曬太陽的那位九十歲老翁。老翁聽到「桃兒」這兩個字，瞇著眼睛想了很久。'];
  st.alt = [{ when: () => typeof G !== 'undefined' && G && G.companions && !G.companions.laohuai, lines: [head, ...st.lines.slice(1)] }].concat(st.alt || []);
})();

// 艾山好感 90：二周目以後自己回來、這一輪沒有駝隊來借宿時，駝隊不在鎮上（九月以後的版本在 v35order.js，排在前面）
(function () {
  if (typeof Order35 === 'undefined' || !Order35.bond) return;
  Order35.bond('aishan', 2, [{ when: () => typeof R52 !== 'undefined' && R52.joined52 && R52.joined52('aishan') && !(G.dungeon.flags.spiceQuest), lines: [
    ['aishan', '今天有個西邊來的商人捎了一封信，是駝隊的領隊寫的。他問我，什麼時候回去。'],
    ['aishan', '我想了一整夜。……還是回信跟他說，不回去了。駝隊少了一個廚子，頂多就是大家瘦一圈。'],
    ['aishan', '在沙漠裡，找到有水的地方就該停下來。我已經找到了。'],
    ['narr', '艾山把回信交給商人，回到廚房生起了火。'],
  ] }]);
})();
