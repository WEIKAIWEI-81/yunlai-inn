// ============================================================
//  v52retalt：二周目以後，金鈴、沈硯、胡九娘提早回到客棧時，主線那幾段改用「人已經在店裡」的版本
//  ・金鈴：二月金大福來買地（多兩句）、三月踢館（換開場）、踢館隔天、六月初四深夜
//  ・沈硯：二月初八接下古墓的案子
//  ・胡九娘：四月初六想起舊匾額
//  ・三月踢館時金鈴站在金鼎樓那一邊，那一天不能排她當我方的廚師
//  台詞在劇情修改台的「主線」群組裡（新・二周目以後…），作者改稿後照抄回來
//  （載入順序：放在 v52return 之後；只在 G.ret52 開著、而且那個人是用新方式回來的時候才換）
// ============================================================

const R52_ALT = {
  // 二月初三：金大福來買地。阿蓮那幾句前面，多金鈴兩句
  m1_start: {
    id: 'jinling', after: '呵呵，{年輕人|小姑娘}，話先別說得太滿。這一年還長得很呢。',
    add: [
      ['narr', '等金大福的轎子走遠了，金鈴才從灶房裡探出頭來，臉色很難看。'],
      ['jinling', '……那個人是我爹。他要是知道我天天在這裡幫忙，一定會氣瘋的。你們千萬別跟他說。'],
    ],
  },
  // 三月踢館：開場
  duel3: [
    ['narr', '踢館這天一大早，金鈴就不見了。'],
    ['narr', '快到中午的時候，金鼎樓的轎子停在門口。金鈴從轎子上下來，身上穿的是金鼎樓的廚衣。'],
  ],
  duel3Intro: '我爹後來還是知道我天天往這裡跑了。今天他硬是要我替金鼎樓來踢館。比完以後我還是會回來幫忙，所以你們不准手下留情。',
  // 踢館的隔天
  m1_duel: {
    id: 'jinling',
    lines: (win) => [
      ['narr', '踢館的隔天早上，金鈴跟平常一樣來上工，可是她一直站在灶房門口，沒有走進去。'],
      win ? ['jinling', '……昨天輸了，我爹一整晚都沒有跟我說話。不過我今天想問的不是這件事。'] : ['jinling', '昨天是金鼎樓贏了，可是我一點都高興不起來。……我有一件事想問。'],
      ['jinling', '妳用的刀法，是林家的「游龍片」吧？我在這裡看妳切了兩個多月的菜，昨天在台上才想起來，我是在哪裡見過這套刀法。'],
      ['jinling', '我爹的書房裡有一本冊子，畫的就是這套刀法。他說，林家十二年前就絕後了……'],
      ['lian', '……我就是林家的人。'],
      ['narr', '金鈴什麼也沒說。那天她第一次沒有做完工就走了，走到門口的時候，又回頭看了阿蓮一眼。'],
    ],
  },
  // 六月初四深夜
  m1_join: {
    id: 'jinling',
    lines: () => [
      ['narr', '六月初四的下午，金鈴說家裡有事，回了金鼎樓一趟。到了深夜，有人用力拍著客棧的後門。'],
      ['narr', '門一開，金鈴跌了進來，髮髻散亂，懷裡死死抱著一本泛黃的帳冊。'],
      ['jinling', '……這是我從我爹的密室裡偷出來的。'],
      ['jinling', '十二年前，林老御廚做的那道壽宴菜……是我爹買通了幫廚，在湯裡下了藥。貴人吃了中毒，林家就被抄了。御膳房的差事也就這樣落到了金鼎樓手裡。'],
      ['lian', '……爺爺……'],
      ['jinling', '我在這裡跟妳一起做了快半年的菜，現在卻不知道該怎麼面對妳。金鼎樓那塊金字招牌……是偷來的。'],
      ['lian', '……下藥的不是妳。這本帳，是妳抱著跑來的。'],
      ['jinling', '我以後不回金鼎樓了，連家裡也不回去了。我要用自己的手，做一道乾乾淨淨的菜。'],
      ['narr', '獲得證據「金家舊帳」。'],
    ],
  },
  // 二月初八：沈硯接下古墓的案子
  m2_start: {
    id: 'shenyan',
    lines: () => [
      ['narr', '二月初八一早，沈硯從縣衙回來，把一張告示拍在櫃檯上。'],
      ['shenyan', '荒山古墓那一帶，三個月內失蹤了五個樵夫。縣衙剛剛把這個案子交給我。'],
      ['shenyan', '我奉命留在桃溪鎮查案。以後我能跑堂的時間會少一點，夜裡也常常要出門。'],
      ['player', '反正{妳|你}天天都在這裡吃麵。查案需要客棧幫忙的話，{妳|你}儘管開口。'],
      ['shenyan', '……嗯。夜裡如果有人看見荒山那邊有綠色的火光，請立刻告訴我。'],
    ],
  },
  // 四月初六：胡九娘想起舊匾額
  m3_start: {
    id: 'jiu',
    lines: () => [
      ['narr', '四月初六，天黑以後。胡九娘沒有坐在大堂喝酒，而是一個人站在門口，望著那塊「客似雲來」的舊匾額。'],
      ['player', '九娘，外面風大，妳站在這裡做什麼？'],
      ['jiu', '呵，小掌櫃，我在狐林跟你說過，你身上的麵湯味，我好像在哪裡聞過。'],
      ['jiu', '今天我總算想起來了。很久以前，我也在這塊匾額底下站過。那時候的客棧跟現在差不多，一點都沒變呢。'],
      ['player', '（很久以前？她以前來過這裡嗎？）'],
      ['jiu', '小掌櫃，以後讓我搬到靠窗的那一間房吧。我記得那一間的窗戶，晚上看得到月亮。'],
      ['narr', '她又望著那塊舊匾額，看了很久。'],
    ],
  },
};

const R52Alt = {
  // 這個人是不是用新方式提早回來、現在人在店裡
  early(id) {
    return !!(typeof R52 !== 'undefined' && R52.on() && G.companions[id] && R52.joined52(id));
  },
  // 三月踢館的對手是不是金鈴、而且她已經在店裡
  jinDuel(ch, sp) {
    if (sp || !ch || typeof State === 'undefined' || State.month() !== 3) return false;
    const nm = typeof COMPANIONS !== 'undefined' && COMPANIONS.jinling ? COMPANIONS.jinling.name : '金鈴';
    return ch.name === nm && R52Alt.early('jinling');
  },
};

// 早上的劇情：換成「人已經在店裡」的版本
(function () {
  if (typeof Story === 'undefined' || !Story.today) return;
  const td0 = Story.today;
  Story.today = function () {
    const out = td0.apply(this, arguments);
    try {
      if (!Array.isArray(out)) return out;
      for (const ev of out) {
        const A = ev && ev.id && R52_ALT[ev.id];
        if (!A || !Array.isArray(ev.lines) || !R52Alt.early(A.id)) continue;
        if (A.add) {
          const i = ev.lines.findIndex(l => Array.isArray(l) && l[1] === A.after);
          if (i >= 0) ev.lines.splice(i + 1, 0, ...A.add.map(l => l.slice()));
        } else if (A.lines) {
          ev.lines = A.lines(G.duelResults && G.duelResults[3] === 'win');
        }
      }
    } catch (e) { }
    return out;
  };
})();

// 三月踢館：換開場；那一天金鈴不能當我方的廚師
(function () {
  if (typeof Duel === 'undefined' || !Duel.start) return;
  const st0 = Duel.start;
  Duel.start = function (onDone, sp) {
    const m = State.month();
    const ch = sp || (m === 12 ? null : CHALLENGERS[m - 1]);
    if (!R52Alt.jinDuel(ch, sp) || typeof UI === 'undefined' || !UI.dialog) return st0.apply(this, arguments);
    const d0 = UI.dialog;
    let done = false;
    UI.dialog = function (lines, cb) {
      // 上門前的劇情（v31 併進同一個對話框）和「砰」那一句都換掉，只留下介紹評審之後的部分
      if (!done && Array.isArray(lines)) {
        const i = lines.findIndex(l => Array.isArray(l) && l[0] && typeof l[0] === 'object' && l[0].name === ch.name);
        if (i >= 0) { done = true; lines = [...R52_ALT.duel3.map(l => l.slice()), [lines[i][0], R52_ALT.duel3Intro], ...lines.slice(i + 1)]; }
      }
      return d0.apply(this, [lines, cb, ...Array.prototype.slice.call(arguments, 2)]);
    };
    try { return st0.apply(this, arguments); } finally { UI.dialog = d0; }
  };
  if (Duel.chefs) {
    const c0 = Duel.chefs;
    Duel.chefs = function () {
      const L = c0.apply(this, arguments);
      return R52Alt.jinDuel(this.ch, this.sp) ? L.filter(id => id !== 'jinling') : L;
    };
  }
})();

// 蘇嵐自己上門（不是來抵花瓶錢的）：支線「蘇嵐的去留」的說明和步驟改成這一輪的樣子
(function () {
  if (typeof QUESTS === 'undefined') return;
  const q = QUESTS.find(x => x.id === 's1'); if (!q || !q.steps) return;
  const early = () => R52Alt.early('qing');
  const desc0 = q.desc, teaser0 = q.teaser;
  Object.defineProperty(q, 'desc', { configurable: true, enumerable: true, get: () => early() ? '下山歷練的劍修蘇嵐，這一輪是自己跑進客棧來的。說是路過口渴，喝完茶卻再也沒有走。' : desc0, set() { } });
  Object.defineProperty(q, 'teaser', { configurable: true, enumerable: true, get: () => early() ? '蘇嵐說自己只是路過……' : teaser0, set() { } });
  const [s0, s1, s2] = q.steps;
  if (s0) { const t0 = s0.text; Object.defineProperty(s0, 'text', { configurable: true, enumerable: true, get: () => early() ? '一月初一：蘇嵐自己上門' : t0, set() { } }); }
  if (s1) { const sh = s1.show; s1.show = function () { return !early() && (sh ? sh.apply(this, arguments) : true); }; }
  if (s2) { const sh = s2.show; s2.show = function () { return !early() && (sh ? sh.apply(this, arguments) : true); }; }
})();
