// ============================================================
//  v100quest：支線的下一步提示、羈絆事件跟支線的先後、接回夥伴的信、被困過的夥伴自己加入時的台詞
//  ・支線做完一步，接著演一小段劇情，由支線裡的人把下一步往哪裡走講出來（台詞在 js/v100hint.js 的 HINT100_SCENE）
//    說話的人還沒加入客棧就換備用的版本；都沒有的話，退回劇情頁「○」那一行的句子（少掌櫃心裡想的口氣）
//    任務卡上的支線：夜探事件、救人加入之後當場演；其他（早上劇情、營業、打倒頭目）隔天早上演
//    夥伴專屬支線、共同支線：夜裡那段對話一結束就演
//    已經提示過的步驟記在 G.story.hint100，不會重複；保留下來的支線（v85keep）不提示
//  ・羈絆事件：支線已經做到後面時，換成不會講錯的台詞（孫婆婆、劍無歸、白墨的好感 90，墨羽、阿牛、姜鐵兒、玄塵、鐵山的好感 30，沈硯的好感 90）
//    夜裡同時有支線和比較早的羈絆事件可以演時，先演羈絆事件（包 MateQuest.mark）
//    姜鐵兒專屬支線拿出爹的鐵砧錘時，已經撿到祖傳鍛鎚的話多說一句兩把錘子的分別
//  ・二周目以後，祕境裡等著接回的夥伴過了二十天還沒接回來：早上收到一封署名「作者」的信（一輪一次）
//  ・二周目以後，一周目被妖物困住的姜鐵兒、玄塵、墨羽自己找上門時，會說最近覺得自己變強了
// ============================================================

// ---------- 支線的下一步提示 ----------
// 小劇情的台詞表（js/v100hint.js 填）：鍵是「支線id:步驟」「mq:夥伴id:步驟」「ens:代號:步驟」，步驟是接下來要做的那一步
//   { lines: [[說話的人, 台詞], ...], alt: [...] }：lines 裡有人還沒加入客棧就改用 alt；都不行就用一句內心話
const HINT100_SCENE = {};
function HS100(o) { Object.assign(HINT100_SCENE, o); }
const Hint100 = {
  H() { const S = Story.st(); if (!S.hint100) { S.hint100 = {}; Hint100.mark(); return null; } return S.hint100; },
  // 任務卡上的支線：還沒做完的第一步（照劇情頁的排法，看不到的步驟不算）
  pending(q) {
    if (!q.started() || Story.questState(q) !== 'active') return -1;
    for (let j = 0; j < q.steps.length; j++) {
      const s = q.steps[j];
      if (s.show && !s.show() && !s.done()) continue;
      if (!s.done()) return j;
    }
    return -1;
  },
  quests() {
    if (typeof QUESTS === 'undefined' || typeof Veil === 'undefined') return [];
    return QUESTS.filter(q => Veil.on(q) && !(typeof Keep85 !== 'undefined' && Keep85.has && Keep85.has(q.id)));
  },
  // 目前的進度全部記成看過（第一次用、舊存檔）
  mark() { const H = Story.st().hint100; for (const q of Hint100.quests()) { const j = Hint100.pending(q); if (j >= 0) H[q.id + ':' + j] = 1; } },
  txt(t) { return typeof Mask !== 'undefined' && Mask.t ? Mask.t(t) : t; },
  lines(name, text) { return [['narr', `【支線・${name}】`], ['player', `（${Hint100.txt(text)}）`]]; },
  // 說話的人都在場嗎（少掌櫃、旁白不算）：祕境裡要在這一趟的隊伍裡，客棧裡要已經加入
  cast(L, party) { return L.every(l => l && (l[0] === 'player' || l[0] === 'narr' || (party ? party.includes(l[0]) : !!(G && G.companions && G.companions[l[0]])))); },
  pick(key, party) {
    const S = HINT100_SCENE[key];
    if (S) for (const L of [S.lines, S.alt]) {
      if (Array.isArray(L) && L.length && Hint100.cast(L, party)) return L.map(l => [l[0], Hint100.txt(l[1])].concat(l.slice(2)));
    }
    return null;
  },
  // 這一步的小劇情；沒有寫、或說話的人不在，就用 fallback
  scene(key, fallback) { return Hint100.pick(key) || fallback; },
  // 現在在祕境裡嗎：在的話回傳這一趟的隊伍
  party() {
    const r = typeof Explore !== 'undefined' ? Explore.run : null;
    if (!r || !(typeof Game !== 'undefined' && Game.phase === 'explore')) return null;
    return Array.isArray(r.party) ? r.party.map(m => (m && typeof m === 'object' ? m.id : m)) : [];
  },
  // 新走到的步驟：回傳要演的台詞
  check() {
    if (typeof G === 'undefined' || !G || !G.story) return [];
    const H = Hint100.H(); if (!H) return [];
    const out = [], party = Hint100.party();
    for (const q of Hint100.quests()) {
      const j = Hint100.pending(q); if (j < 0) continue;
      const k = q.id + ':' + j;
      if (H[k]) continue;
      if (j === 0) { H[k] = 1; continue; }   // 開頭那一步由劇情本身交代
      const L = Hint100.pick(k, party);
      if (!L && party && HINT100_SCENE[k]) continue;   // 祕境裡說話的人沒跟來：留到早上在客棧演
      H[k] = 1;
      out.push(...(L || Hint100.lines(q.name, Veil.text(q, q.steps[j]))));
    }
    return out;
  },
  // 探索中：演完再往下
  after(next) {
    let L = [];
    try { L = Hint100.check(); } catch (e) { if (typeof console !== 'undefined') console.warn('v100quest', e); }
    if (!L.length || (typeof Explore !== 'undefined' && Explore.headless)) return next();
    if (typeof Explore !== 'undefined' && Explore.say) return Explore.say(L, next);
    return UI.dialog(L, next);
  },
};
if (typeof window !== 'undefined') window.Hint100 = Hint100;

(function () {
  if (typeof Story === 'undefined') return;
  // 早上：劇情播完以後，接著演新走到的步驟
  //   早上的劇情裡可能有選擇（例如留不留孫婆婆），選完才知道走到哪一步，所以先放一個記號，整串播完才算
  const t0 = Story.today;
  Story.today = function () {
    const out = t0.apply(this, arguments);
    if (Array.isArray(out)) out.push({ hint100: true, lines: [] });
    return out;
  };
  if (typeof UI !== 'undefined' && UI.dialogChain) {
    const dc0 = UI.dialogChain;
    UI.dialogChain = function (list, onDone) {
      if (!Array.isArray(list) || !list.some(e => e && e.hint100)) return dc0.apply(this, arguments);
      const rest = list.filter(e => !(e && e.hint100));
      return dc0.call(this, rest, function () {
        const args = arguments, self = this, end = () => onDone && onDone.apply(self, args);
        let L = [];
        try { L = Hint100.check(); } catch (e) { if (typeof console !== 'undefined') console.warn('v100quest', e); }
        if (L.length) return UI.dialog(L, end);
        return end();
      });
    };
  }
  if (typeof State !== 'undefined' && State.load) {
    const ld0 = State.load;
    State.load = function () {
      const out = ld0.apply(this, arguments);
      try { if (out && out.story && !out.story.hint100) { const G0 = G; G = out; try { Hint100.H(); } finally { G = G0; } } } catch (e) { }
      return out;
    };
  }
  if (typeof Explore === 'undefined') return;
  // 夜探事件：結果視窗關掉以後（後面接著要打的話，等打完、回到下一個事件或早上再演）
  const se0 = Explore.showEvent;
  Explore.showEvent = function (ev, done) {
    return se0.call(this, ev, function () {
      const args = arguments, self = this;
      const r = Explore.run;
      if (!r || r.pendingFight || r.restAgain) return done.apply(self, args);
      Hint100.after(() => done.apply(self, args));
    });
  };
  // 救人加入以後
  const rc0 = Explore.recruit;
  Explore.recruit = function (id, next) {
    return rc0.call(this, id, function () { const args = arguments, self = this; Hint100.after(() => next && next.apply(self, args)); });
  };
})();

// 夥伴專屬支線、共同支線：那段對話一結束就演下一步
(function () {
  if (typeof window === 'undefined') return;
  window.addEventListener('load', () => {
    if (typeof MateQuest !== 'undefined' && MateQuest.play && typeof Hint39 !== 'undefined') {
      const p0 = MateQuest.play;
      MateQuest.play = function (id, after) {
        return p0.call(this, id, function () {
          const args = arguments, self = this, go = () => after && after.apply(self, args);
          try {
            const q = MATE_QUESTS[id], n = MateQuest.n(id), s = MateQuest.step(id);
            if (q && s && !MateQuest.done(id)) return UI.dialog(Hint100.scene('mq:' + id + ':' + n, Hint100.lines(q.title, Hint39.next(id, n, s))), go);
          } catch (e) { console.warn('v100quest', e); }
          go();
        });
      };
    }
    if (typeof Ens !== 'undefined' && Ens.play && typeof ENSEMBLES !== 'undefined') {
      const e0 = Ens.play;
      Ens.play = function (k, after) {
        return e0.call(this, k, function () {
          const args = arguments, self = this, go = () => after && after.apply(self, args);
          try {
            const e = ENSEMBLES[k], n = Ens.n(k), s = e && e.steps[n];
            if (s) { const h = (typeof HINT39_ENS !== 'undefined' && HINT39_ENS[k + '.' + n]) || Hint39.strip(s.hint); const L = Hint100.scene('ens:' + k + ':' + n, h ? Hint100.lines(e.name, h) : null); if (L) return UI.dialog(L, go); }
          } catch (e) { console.warn('v100quest', e); }
          go();
        });
      };
    }
  });
})();

// ---------- 羈絆事件：支線做到後面了，台詞跟著改 ----------
(function () {
  if (typeof BOND_EVENTS === 'undefined' || typeof Order35 === 'undefined') return;
  const mq = (id) => (typeof MateQuest !== 'undefined' ? MateQuest.n(id) : 0);
  const erf = (k) => typeof ER !== 'undefined' && !!ER.f(k);
  const flag = (k) => !!(G && G.dungeon && G.dungeon.flags && G.dungeon.flags[k]);
  const boss = (id) => !!(G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses[id]);
  const back = (id) => typeof R52 !== 'undefined' && R52.joined52 && R52.joined52(id);   // 二周目以後自己找上門的（沒有被困過）
  const ev = (id, i) => BOND_EVENTS[id] && BOND_EVENTS[id][i];
  const cp = (id, i) => { const e = ev(id, i); return e && Array.isArray(e.lines) ? e.lines.map(l => [...l]) : null; };
  // 照句子開頭換掉一句（劇情工具增刪別句也不會換錯）
  const swap = (L, head, to) => L.map(l => (String(l[1]).startsWith(head) ? [l[0], to] : l));
  const has = (L, head) => !!(L && L.some(l => String(l[1]).startsWith(head)));
  const first = (id, i, alts) => { const e = ev(id, i); if (e) e.alt = alts.concat(e.alt || []); };   // 放在原本的換法前面

  // 孫婆婆（好感 90）：老茶館的招牌已經找回來、甚至掛回去了
  const sp = cp('sunpo', 2);
  if (has(sp, '茶館收起來以後')) {
    const end = sp.filter(l => String(l[1]).startsWith('對了，婆婆還有一道'));
    first('sunpo', 2, [
      { when: () => erf('spSignHung'), lines: [sp[0],
        ['sunpo', '招牌掛回去了，這把壺也該跟著回去。老婆子以前天天拿它沏茶，沏了四十年。'],
        ['sunpo', '就放在側門那邊吧，客人來了，一樣拿它沏。'], ...end] },
      { when: () => erf('spSign'), lines: [sp[0],
        ['sunpo', '招牌是找回來了，可老婆子還沒想好要掛在哪裡。這把壺倒是一直跟著我。'],
        ['sunpo', '就先放在大堂吧，拿來給客人沏茶。收在房裡的話，它只會積灰。'], ...end] },
    ]);
  }

  // 劍無歸（好感 90）：茶約那段已經說過擺茶攤的故人；心魔、歸來茶也可能已經了結
  const yn = cp('yan', 2);
  if (has(yn, '三百年前，我有一位知己') && typeof Hearts !== 'undefined') {
    const mid = [
      ['yan', '那位擺茶攤的故人，一直說總有一天要開一間客棧，讓天下的劍客都有個地方歇腳。'],
      ['yan', '客棧他到最後也沒有開成。我封完劍冢的門出來的時候，他已經老死了。'],
      ['yan', '我不想再看見任何人老去，所以又回到劍冢，一待就是三百年。'],
    ];
    first('yan', 2, [
      { when: () => Hearts.f('yanTeaDone'), lines: [...mid,
        ['yan', '那壺歸來茶，他欠了我三百年，最後是你替他泡的。'],
        ['yan', '……這間客棧，跟他說的一模一樣。我不會再回劍冢了。']] },
      { when: () => Hearts.f('yanDemon'), lines: [...mid,
        ['yan', '劍心崖上那個東西，是我自己留下來的。斬掉以後，心裡反倒空了一塊。'],
        ['yan', '……可是這間客棧，跟他說的一模一樣。所以，我下山來了。']] },
      { when: () => Hearts.st('yan').start != null, lines: [...mid,
        ['yan', '……可是這間客棧，跟他說的一模一樣。'], ['yan', '所以，我下山來了。']] },
    ]);
  }

  // 白墨（好感 90）：已經考上舉人了
  const mo = cp('mo', 2);
  if (has(mo, '在下決定了，以後不再去考了。')) first('mo', 2, [{ when: () => flag('moExamDone'),
    lines: swap(mo, '在下決定了，以後不再去考了。', '在下決定了，舉人的名分留著，會試就不去考了。') }]);

  // 墨羽（好感 30）：小時候放走的白狼，已經又見到了
  const my = cp('moyu', 0);
  if (has(my, '小時候，我在山上放走過一頭白色的小狼')) first('moyu', 0, [{ when: () => erf('myWolf'),
    lines: swap(my, '小時候，我在山上放走過一頭白色的小狼', '小時候放走的那頭白狼，前陣子又見到了。……牠還記得我。') }]);

  // 阿牛（好感 30）：給娘的第一封信，是少掌櫃替他寫的
  const an = cp('aniu', 0);
  if (has(an, '少、少掌櫃……俺想給俺娘寫信')) first('aniu', 0, [{ when: () => erf('anLetter'),
    lines: swap(an, '少、少掌櫃……俺想給俺娘寫信', '少、少掌櫃……上回給俺娘的信，是你替俺寫的。這回俺想自己寫，可是俺不識字。') }]);

  // 沈硯（好感 90）：弟弟已經找到、安葬了；娘也可能已經搬來
  const sy = cp('shenyan', 2);
  const syH = '弟弟是在這附近的山裡不見的。';
  if (has(sy, syH)) first('shenyan', 2, [
    { when: () => mq('shenyan') >= 4, lines: swap(sy, syH, '弟弟葬在這附近的山上，娘也搬來鎮上了。我哪裡都不想去。') },
    { when: () => boss('zombieking') && flag('letterRead'), lines: swap(sy, syH, '弟弟葬在這附近的山上。所以我不想離這裡太遠。') },
  ]);

  // 姜鐵兒（好感 30）：無鋒劍已經打完；二周目以後沒有被困在暗河
  const te = cp('tie', 0);
  if (has(te, '我爹是鑄劍師')) {
    first('tie', 0, [{ when: () => mq('tie') >= 4, lines: [te[0], te[1],
      ['tie', '我爹那把沒打完的劍，總算打完了。原來它根本不缺什麼隕鐵。'],
      ['tie', '想想我當初還跑進礦坑裡找，真是傻。'],
      ['player', '不傻。不去找的話，也不會想通。'],
      ['tie', '……嗯！那我再打一把，這回是給客棧的。']] }]);
    if (has(te, '所以我才會跑進礦坑裡找')) Order35.bond('tie', 0, [{ when: () => back('tie'),
      lines: swap(te, '所以我才會跑進礦坑裡找', '所以我才會跑進礦坑裡找。這回運氣好，沒被什麼東西堵在裡面。') }]);
  }

  // 玄塵（好感 30）：傳音符已經畫成一張；二周目以後沒有在亂葬崗撐三天三夜
  const xu = cp('xuan', 0);
  const xA = '說是寫信，其實是畫一道傳音符。', xB = '{妳|你}在亂葬崗撐了三天三夜。';
  if (has(xu, xA)) first('xuan', 0, [{ when: () => mq('xuan') >= 2 || back('xuan'), get lines() {
    let L = xu;
    if (mq('xuan') >= 2) L = swap(L, xA, '說是寫信，其實是畫一道傳音符。上回那張一筆都沒歪，師父還回了話。貧道想再畫一張，結果又歪了。');
    if (back('xuan')) L = swap(L, xB, '{妳|你}一個人就敢進古墓捉妖。要是真的笨，是不敢去的。');
    return L;
  } }]);

  // 鐵山（好感 30）：老周的事，專屬支線已經全說了
  const sh = cp('shan', 0);
  if (has(sh, '俺當年走鏢的時候，丟了一個兄弟。')) first('shan', 0, [{ when: () => mq('shan') >= 1,
    lines: sh.filter(l => !String(l[1]).startsWith('他把杯裡的酒喝完')).concat([['narr', '他把杯裡的酒喝完，又倒了一杯，推到你面前。']]) }]);
})();

// 夜裡同時能演支線和比較早的羈絆事件：先演羈絆事件
(function () {
  if (typeof MateQuest === 'undefined' || !MateQuest.mark) return;
  const m0 = MateQuest.mark;
  MateQuest.mark = function (id) {
    const out = m0.apply(this, arguments);
    try {
      if (out !== 'quest' || id === 'qing') return out;
      const c = G.companions[id], th = [30, 60, 90][c.bonds], s = MateQuest.step(id);
      const sa = MateQuest.gateAff ? MateQuest.gateAff(id) : (s && s.aff) || 0;   // v108：用這一段的門檻（40／70）比
      if (th != null && c.aff >= th && typeof BOND_EVENTS !== 'undefined' && BOND_EVENTS[id] && BOND_EVENTS[id][c.bonds] && s && sa > th) return 'bond';
    } catch (e) { }
    return out;
  };
})();

// 姜鐵兒專屬支線最後一步（v26，好感 88）：已經在礦坑撿到祖傳鍛鎚的話，說明兩把錘子的分別
(function () {
  const st = typeof MQ26_STEPS !== 'undefined' && MQ26_STEPS.tie && MQ26_STEPS.tie[0];
  if (!st || !Array.isArray(st.lines)) return;
  const base = st.lines, i = base.findIndex(l => /鐵砧錘/.test(l[1]));
  if (i < 0) return;
  const extra = ['tie', '礦坑裡撿回來的那把祖傳鍛鎚，是開大料用的。這把小的是收尾用的，我爹兩把都離不開。'];
  Object.defineProperty(st, 'lines', {
    configurable: true, enumerable: true,
    get() { const has = typeof G !== 'undefined' && G && Array.isArray(G.tools) && G.tools.includes('forgehammer'); return has ? [...base.slice(0, i + 1), extra, ...base.slice(i + 1)] : base; },
  });
})();

// ---------- 接回夥伴的信 ----------
const LETTER100 = { day: typeof SD === 'function' ? SD(3, 1) : 20 };
const Letter100 = {
  // 還在祕境裡等的人：[名字, 地方]（地方還去不了的不寫）
  waiting() {
    if (typeof R52 === 'undefined' || !R52.on()) return [];
    const P = R52.P(), out = [];
    const open = (a) => !(typeof Explore !== 'undefined' && Explore.unlocked) || !!(Explore.unlocked(a) || {}).ok;
    for (const id in P.night || {}) {
      const a = P.night[id];
      if (G.companions[id] || P.met[id] != null || !COMPANIONS[id] || !DUNGEONS[a] || !open(a) || (R52.lost && R52.lost(id))) continue;
      out.push([State.name(id), DUNGEONS[a].name]);
    }
    for (const id in P.story || {}) {
      if (G.companions[id] || !COMPANIONS[id] || typeof R52_STORY === 'undefined' || !R52_STORY[id]) continue;
      const a = R52_STORY[id][0], D = DUNGEONS[a]; if (!D || !open(a)) continue;
      if (R52.storyOK && !R52.storyOK(id)) continue;
      const f = R52.storyFloor ? R52.storyFloor(id) : -1, fl = D.floors && D.floors[f];
      out.push([State.name(id), fl ? `${D.name}的${fl.name}` : D.name]);
    }
    return out;
  },
  lines() {
    const W = Letter100.waiting();
    const by = new Map();   // 同一個地方的人寫在一起
    for (const [n, at] of W) by.set(at, (by.get(at) || []).concat(n));
    const list = [...by].map(([at, ns]) => `${ns.join('和')}在${at}`).join('，');
    const L = [
      ['narr', '一早開門，門縫裡夾著一封信。信封上只寫了「雲來客棧　少掌櫃　親啟」。'],
      ['narr', `信上的字很工整：「${list}。${W.length > 1 ? '他們' : '人'}還在原來的地方等你，別讓人等太久。」`],
      ['narr', '信的最後，署名只有兩個字：「作者」。'],
      ['player', '作者？……寫什麼的作者？'],
    ];
    if (G.companions.lian) L.push(
      ['lian', '鎮上會寫字的就那幾個，沒聽說有誰叫這個名字。'],
      ['lian', '該不會是哪個說書的，把咱們客棧寫進故事裡了吧？'],
      ['player', '那他最好把我寫得{英俊|漂亮}一點。']);
    else L.push(['narr', '你把信翻過來又翻過去，背面什麼都沒寫。']);
    L.push(['player', '（不管是誰，這個人好像知道得比我還清楚。）']);
    return L;
  },
};
if (typeof window !== 'undefined') window.Letter100 = Letter100;
if (typeof STORY_DAYS !== 'undefined') STORY_DAYS.push({
  id: 'r100_letter', day: LETTER100.day,
  cond: () => Letter100.waiting().length > 0,
  lines: () => Letter100.lines(),
  now: () => { const P = R52.P(); if (P) P.letter100 = G.day; },
});

// ---------- 一周目被妖物困住的人：這一輪自己找上門 ----------
const STRONG100 = {
  'nr-tie-1': [
    ['tie', '對了，說也奇怪。礦坑底下有條紅鱗大蜥蜴，我本來以為會被牠堵在暗河那邊出不來。'],
    ['tie', '結果我一錘子敲下去，牠就夾著尾巴跑了。我最近力氣好像變大了？'],
  ],
  'nr-xuan-1': [
    ['xuan', '說起來，古墓裡那群殭屍圍上來的時候，貧道一張符就把它們全定住了。'],
    ['xuan', '貧道的符從來沒這麼靈過。……雖然還是畫歪的。'],
  ],
  'nr-moyu-1': [
    ['moyu', '……林子裡那頭三隻眼的大狗，攔過我一次。'],
    ['moyu', '我只射了一箭，牠就跑了。我的箭，以前沒這麼準。'],
  ],
};
(function () {
  if (typeof R52 === 'undefined' || !R52.stay) return;
  const s0 = R52.stay;
  R52.stay = function (key) {
    const out = s0.apply(this, arguments);
    const add = STRONG100[key];
    return add ? out.concat(add.map(l => l.slice())) : out;
  };
})();
