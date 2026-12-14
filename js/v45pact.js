// ============================================================
//  v45pact：劍無歸、瑤光——專屬事件和戀人事件分開
//   ・專屬事件（PACT）：好感 100 的那一晚（v103 以前是 95）。劍無歸收徒、教「劍氣縱橫」；瑤光成為知己、教「星輝垂護」。
//       不必做任務，一周目就有。
//   ・「茶約」「星願」（劍心魔、天璇的對決）照舊是二周目起的任務，是通往戀人的那一條，強度不變。
//   ・戀人事件（PACT_LOVE）：二周目起，專屬事件過了、任務也做完之後，晚上找對方聊才會出現（當時沒有別的戀人）。
//       答應 → 戀人；不答應 → 維持師徒／知己。只問一次。
//   ・拿掉的：好感 95 時任務沒做完會被擋下來的那一段（先拜師／先當知己／繼續等）。
//   （載入順序：… → v45love → v45teach → v45pact）
// ============================================================

// ---------- 專屬事件 ----------
const PACT = {
  yan: {
    lines: [
      ['narr', '夜裡，你端著茶到後院。劍無歸正在練劍，看見你，收了劍，把那柄無名斷劍橫放在石桌上。'],
      ['yan', '我在孤峰上待了三百年。來向我求劍的人不少，可是我一個也沒有收。'],
      ['yan', '他們要的是劍仙的名號。你跟他們不一樣，你心裡想的只有把這間店守好。'],
      ['yan', '我那位故人也是這樣。他菜刀拿得比誰都穩，可是一輩子都沒想過要贏過誰。'],
      ['yan', '劍是拿來護住東西的。這個道理我想了三百年才想通，你卻從一開始就懂了。'],
      ['narr', '劍無歸把斷劍推到你面前。'],
      ['yan', '你收下它，就是我的弟子了。叫我一聲師父吧。'],
      ['player', '師父。'],
      ['yan', '……嗯。既然拜了師，先立第一條門規：往後再讓我聽見「老前輩」三個字，後院的柴就歸你一個人劈。'],
      ['yan', '既然你是我的弟子，總得會一招像樣的劍法。你看好了，這一式叫「劍氣縱橫」，我只演一遍。'],
      ['narr', '劍氣掃過整個後院。院子裡的落葉全被掃到了牆邊，石桌上那杯茶連一圈波紋也沒有。'],
    ],
    // 二周目起，「茶約」還沒做完
    quest: [['yan', '茶約是另一件事。等那壺茶泡成了，我再跟你說。']],
    tail: [['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +50）']],
    c1tail: [['narr', '（初次結緣的這一輪，只能成為師徒。等到下周目重逢，劍無歸才會提起一個三百年前的約定。）']],
    done() { G.family = G.family || {}; G.family.yan = true; const R = ROMANCE.yan; if (R && R.gift) R.gift(); },
    note: '師徒【劍無歸】',
  },
  yaoguang: {
    lines: [
      ['narr', '夜裡，瑤光拉著你爬上屋頂，指著北斗的方向。'],
      ['yaoguang', '{P}，你看，勺柄最尾端的那個位置，以前是我。'],
      ['yaoguang', '在天上的時候，我每天照著一樣的路轉圈圈。天樞姊姊只盯著皇帝發脾氣，天璇姊姊整天算著誰家欠因果，從來沒人問過我「今天過得好不好、晚飯想吃什麼」。'],
      ['yaoguang', '來到這裡以後，你每天都問。我一開始不知道要怎麼回答，後來才發現，我每天都有事情想告訴你。'],
      ['player', '往後也可以每天說。'],
      ['yaoguang', '嗯！鎮上的人說，這樣的人叫「知己」。'],
      ['narr', '瑤光攤開手掌，掌心浮起一點很小的星光，輕輕按在你的胸口。'],
      ['yaoguang', '這是星宮護身的法子，叫「星輝垂護」。本來只能教給同一片天上的人。'],
      ['yaoguang', '現在我住在這裡，這裡就是我的天。往後你出門，它會替我看著你。'],
    ],
    quest: [['yaoguang', '還有一句話，要等心願完成了才能說。你要等我。']],
    c1: [
      ['yaoguang', '天上的姊姊們說，這一世，墜下來的星星還不能說「喜歡」。'],
      ['yaoguang', '所以有一句話，我留到下一次再說。到時候，我一定先找到你。'],
    ],
    tail: [['narr', '瑤光成了你最信賴的知己。']],
    c1tail: [['narr', '（初次結緣的這一輪，只能成為知己。等到下周目重逢，瑤光才會說起天上的一條規矩。）']],
    done() { G.confidant = G.confidant || {}; G.confidant.yaoguang = true; },
    note: '知己【瑤光】',
  },
};

// ---------- 戀人事件（二周目起；專屬事件過了、「茶約」「星願」也做完） ----------
const PACT_LOVE = {
  yan: {
    ask: [
      ['narr', '下雪的夜裡，劍無歸在後院泡了一壺茶。用的是那天剩下的雲頂仙茶。'],
      ['yan', '三百年前，有個人說要用這種茶替我泡一壺。可是他沒有等到我。'],
      ['yan', '我本來以為，我會一個人喝這壺茶，一直喝到天荒地老。'],
      ['yan', '……可是那壺歸來茶，最後是你泡成的。'],
      ['yan', '做師父的，本來不該對弟子說這種話，所以我只問一次。往後的茶，你願不願意都陪我一起喝？'],
    ],
    yesText: '「願意。」（成為戀人）', noText: '「師父。」（維持師徒）',
    yes: [['yan', '……傻子。我比你大三百歲。'], ['yan', '算了，反正你沏茶的手藝也就勉強及格，只好留在身邊慢慢調教了。往後的茶，就都歸你泡吧。'], ['narr', '雪落在兩隻茶杯裡，很快就化了。']],
    no: [['yan', '……也好。'], ['yan', '那我就還是你的師父。你叫的這一聲師父，我聽不膩。'], ['narr', '你們還是師徒。']],
    // 那一晚沒有下雪
    dry: [['下雪的夜裡，劍無歸在後院泡了一壺茶。', '夜裡，劍無歸在後院泡了一壺茶。'], ['雪落在兩隻茶杯裡，很快就化了。', '兩隻茶杯裡的茶，冒著一樣的熱氣。']],
    keep: 'family',
  },
  yaoguang: {
    ask: [
      ['narr', '流星雨的夜晚，瑤光拉著你爬上客棧的屋頂。'],
      ['yaoguang', '{P}，天上的姊姊們說，只要我願意，隨時可以回去。'],
      ['yaoguang', '可是我想留在這裡。留在……你身邊。'],
      ['yaoguang', '我偷翻了鎮上說書人的話本子，人間說喜歡一個人的時候，好像都是這樣講的：「我喜歡你」。……欸，是這樣嗎？我沒念反吧？'],
    ],
    yesText: '回應這份心意（成為戀人）', noText: '珍惜彼此，維持知己',
    yes: [['yaoguang', '……原來被人喜歡，臉會這麼燙。天上可沒有這種事。'], ['narr', '那一夜，瑤光在屋頂上一直笑，笑到流星雨都下完了。']],
    no: [['yaoguang', '……嗯，我懂了。人間的喜歡，有很多種。'], ['yaoguang', '那我還是你最好的朋友。每天晚上，我都會幫你看星星。'], ['narr', '你們還是知己。']],
    keep: 'confidant',
  },
};
if (typeof GenderText !== 'undefined') GenderText.add(PACT, PACT_LOVE);

const Pact45 = {
  ng() { return typeof Cycle === 'undefined' || Cycle.ng(); },
  canLove(id) { return typeof Cycle === 'undefined' || Cycle.met(id); },
  flag(k, v) { const F = G.dungeon.flags; if (v === undefined) return F['pact45' + k]; F['pact45' + k] = v; },
  // 專屬事件過了沒（改版前的拜師、知己也算）
  done(id) { return !!((G.family && G.family[id]) || (G.confidant && G.confidant[id])); },
  // 戀人的問題問過了沒
  asked(id) { return !!Pact45.flag('ask_' + id); },
  // 這一輪已經不可能成為戀人（少掌櫃另有戀人，或對方和別人湊成一對）
  taken(id) { return !!(G.partner && G.partner !== id) || !!(typeof Love32 !== 'undefined' && Love32.pairOf && Love32.pairOf(id)); },
  copy(a) { return (a || []).map(l => [...l]); },
  // 專屬事件（好感 100 的那一晚）
  event(id) {
    const P = PACT[id], canLove = Pact45.canLove(id);
    const lines = Pact45.copy(P.lines);
    if (!canLove) lines.push(...Pact45.copy(P.c1));
    else if (!Hearts.ready(id) && !Pact45.taken(id) && Hearts.st(id).start != null) lines.push(...Pact45.copy(P.quest));
    lines.push(...Pact45.copy(P.tail));
    if (!canLove) lines.push(...Pact45.copy(P.c1tail));
    return { lines, after: () => { P.done(); Pact45.flag('_' + id, G.day); }, note: P.note };
  },
  // 戀人事件現在會不會出現（需於先前周目已邀入隊，下周目重逢起才能成為戀人）
  loveReady(id) {
    if (typeof G === 'undefined' || !G || typeof HEART_Q === 'undefined' || !HEART_Q[id] || !PACT_LOVE[id] || !G.companions[id] || !Pact45.canLove(id)) return false;
    if (!Pact45.done(id) || !Hearts.ready(id) || Pact45.asked(id) || G.partner || Pact45.taken(id)) return false;
    const d = Pact45.flag('_' + id);
    if (d != null && G.day <= d) return false;          // 專屬事件的同一個晚上不問
    return G.companions[id].aff >= 100 && State.available(id);   // v103：95 → 100
  },
  love(id, after) {
    const L = PACT_LOVE[id], c = G.companions[id], n = State.name(id);
    const dry = L.dry && G.weather !== 'snow';
    const fix = (a) => Pact45.copy(a).map(l => { if (dry) for (const [from, to] of L.dry) if (typeof l[1] === 'string' && l[1].includes(from)) l[1] = l[1].replace(from, to); return l; });
    Pact45.flag('ask_' + id, true);
    const lines = fix(L.ask);
    lines[lines.length - 1] = [...lines[lines.length - 1], [
      C(L.yesText, () => {
        G.partner = id; c.aff = 100;
        if (G[L.keep]) delete G[L.keep][id];
        for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3);
        G.rep += 50;
        return [...fix(L.yes), ['narr', `你與${n}成為了戀人。（${n}全能力 +30、名聲 +50）`]];
      }),
      C(L.noText, () => fix(L.no)),
    ]];
    UI.dialog(lines, () => { UI.renderTop(); after && after(); });
  },
};

(function () {
  if (typeof Hearts === 'undefined' || typeof HEART_Q === 'undefined') return;

  // ---------- 任務有沒有結果：成為戀人、問過了，或是做完了但這一輪已經不可能成為戀人 ----------
  const over0 = Hearts.over;
  Hearts.over = function (id) {
    if (!HEART_Q[id] || !PACT[id]) return over0.apply(this, arguments);
    if (!Pact45.canLove(id)) return over0.apply(this, arguments);      // 初次取得的周目沒有這兩個戀愛任務
    return G.partner === id || Pact45.asked(id) || (Pact45.done(id) && Hearts.ready(id) && Pact45.taken(id));
  };

  // ---------- 好感 100：不再擋下來，直接是專屬事件 ----------
  Hearts.gate = function () { return null; };
  if (typeof Story !== 'undefined' && Story.heartEvent) {
    const he0 = Story.heartEvent;
    Story.heartEvent = function (id) {
      if (HEART_Q[id] && PACT[id] && !Pact45.done(id) && G.partner !== id) return Pact45.event(id);
      return he0.apply(this, arguments);
    };
  }

  // ---------- 戀人事件：走夜裡聊天的「有話想對你說」 ----------
  if (typeof MateQuest !== 'undefined') {
    const cr0 = MateQuest.confessReady;
    MateQuest.confessReady = function (id) { return Pact45.loveReady(id) || cr0.apply(this, arguments); };
    const cf0 = MateQuest.confess;
    MateQuest.confess = function (id, after) { if (Pact45.loveReady(id)) return Pact45.love(id, after); return cf0.apply(this, arguments); };
    const mk0 = MateQuest.mark;
    MateQuest.mark = function (id) {
      const m = mk0.apply(this, arguments);
      if (m != null || !HEART_Q[id] || !PACT[id]) return m;
      // 改版前被擋下來過的存檔：好感 100 的那一晚照樣有專屬事件
      const c = G && G.companions[id];
      if (!c || c.bonds !== 3 || Pact45.done(id) || !State.available(id)) return m;
      const gain = G.chattedToday && G.chattedToday[id] ? 1 : (typeof Aff42 !== 'undefined' ? Aff42.amt(3) : 3);
      return Math.min(100, c.aff + gain) >= 100 ? 'heart' : m;
    };
  }

  // ---------- 任務說明 ----------
  if (typeof QUEST !== 'undefined') {
    const fix = (qid, id, rel) => {
      const q = QUEST[qid]; if (!q) return;
      q.result = () => G.partner === id ? '戀人' : (Pact45.canLove(id) && Hearts.over(id)) ? rel : null;
      const last = q.steps[q.steps.length - 1];
      if (last) {
        last.text = `晚上找${COMPANIONS[id].name}聊聊`;
        last.done = () => G.partner === id || (Pact45.canLove(id) && Hearts.over(id));
        last.hint = `${COMPANIONS[id].name}的好感要有 100`;
      }
    };
    fix('h_yan', 'yan', '師徒');
    fix('h_yao', 'yaoguang', '知己');
    // 劍心魔的等級照實際的寫
    const st = QUEST.h_yan && QUEST.h_yan.steps[2];
    if (st && typeof ENEMIES !== 'undefined' && ENEMIES.yandemon) Object.defineProperty(st, 'hint', { enumerable: true, configurable: true, get() { return `劍無歸要同行。劍心魔 Lv${ENEMIES.yandemon.L}，每回合連擊兩次`; }, set() { } });
  }
})();
