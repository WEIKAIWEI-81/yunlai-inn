// 用途：三周目夥伴鍾晚的資料與劇情
// ============================================================
//  v21：三周目傳說夥伴「鍾晚」——雲海天闕的更夫（v52 改稿：天闕是仙人搬走後的空城，她不知道）
//  ・三周目登上雲海天闕、打倒「雷閣舊主」（敵人 id 仍是 bellsoul）的隔天早上上門（客棧要有空房），晚上去找她交談
//  ・客棧升到第五級「天下名樓」才願意加入
//  ・戰鬥系：晨鐘（術法＋定身，頭目也比較容易被震住）、報平安（回復）、巡更（減傷＋少遇伏）（v52 改名，見 v52bell.js）
//  ・有羈絆事件、告白、好感度結局「晚鐘」
//  ・不算進原本的收集冊（二周目的全收集維持原樣），收在「萬象之卷」（見 achieve.js）
//  （載入順序：… → heaven → rivals → tiers → bellkeeper → achieve → ui → main）
// ============================================================

const C3_MATES = ['zhongwan'];

Object.assign(LOOKS, {
  zhongwan: { skin: '#f6e6d6', hair: '#3a2a3a', style: ['long'], acc: '#e8b84a', cloth: '#f2e8d0', clothS: '#cbb88e', accent: '#c8861a', pants: '#7a5a3a' },
});
Object.assign(COMPANIONS, {
  zhongwan: {
    name: '鍾晚', title: '天闕更夫', lv: 106, c3: true, attr: { cook: 42, speed: 72, charm: 80, str: 58 }, salary: 220, likes: ['清', '醇'], spec: { cu: ['仙膳'], cat: ['茶酒'] },
    bio: '雲海天闕上的更夫，腰間掛著一枚小小的銅鈴。她每晚提著一口小鐘在雲階上巡夜報更，怕吵醒睡著的仙人，總是敲得很輕。雷閣舊主倒下以後，她第一次走下雲階，想看看報更聲底下的人間，也想替仙人找一道好吃的菜帶回去。',
    chat: ['打烊了，還有這麼多事要做。我以前只管夜裡，都不知道。', '天闕上聽不到碗筷的聲音。這裡好吵，可是我喜歡。', '天亮以後的客棧，我還看不習慣。太亮了，誰的臉上有一顆痣，都看得見。', '我半夜一醒，就想爬起來報更。這個習慣大概改不掉了。', '少掌櫃，這句話我練了好幾天。「明天見」。……我說出來了。'],
  },
});
COMPANION_ORDER.push(...C3_MATES);
Object.assign(OUTING_TALK, {
  zhongwan: ['我喜歡走這裡的夜路。有石子，有坑，每一步踩起來都不一樣。雲階的每一級都一樣。', '從天上看，這條路只有一根線那麼細。原來走起來這麼長。', '有妖物的話，就交給我。它們怕鐘聲。'],
});
Object.assign(EX_ROLES, {
  zhongwan: { skill: { name: '晨鐘', type: 'mag', mul: 1.4, stun: true, bossStun: 1.3, stunText: '被鐘聲震得動彈不得', cost: 9, desc: '術法 ×1.4，鐘聲震住敵人，下回合無法行動' }, passive: '', tags: ['spirit'] },
});
Object.assign(CHAR_SKILLS, {
  zhongwan: { school: 'fight', skills: [
    { name: '晨鐘', kind: 'active', lv: 1, type: 'mag', mul: 1.4, stun: true, bossStun: 1.3, stunText: '被鐘聲震得動彈不得', stunFail: '撐過了鐘聲', cost: 9, vfx: 'bell', desc: '術法 ×1.4，鐘聲震住敵人，下回合無法行動（頭目也比較容易被震住）' },
    { name: '報平安', kind: 'active', rk: 'aff', req: SKQ.aff('zhongwan', 60), reqText: '鍾晚好感 60（願意替大家報一聲平安）', type: 'heal', base: 24, k: 'charm', mul: 0.42, once: true, vfx: 'tea', desc: '輕輕敲一下小鐘，替大家報一聲平安，回復生命（每場一次）' },
    { name: '巡更', kind: 'passive', rk: 'aff', req: SKQ.bond('zhongwan', 3), reqText: '鍾晚好感 90 的羈絆事件（門口的銅鈴）', fx: { ward: { all: 0.9 }, ambush: 0.5 }, desc: '全隊受到的傷害 -10%；比較不容易遭到埋伏' },
  ] },
});
Object.assign(BOND_EVENTS, {
  zhongwan: [
    { lines: [['narr', '打烊後，鍾晚站在大堂中央，看著大家擦桌子、收碗、掃地。掃帚掃到腳邊，她就讓開一步。'], ['zhongwan', '客人都走了，桌子為什麼還要擦得這麼乾淨？'], ['player', '因為明天還要用啊。'], ['zhongwan', '……明天。'],
      ['narr', '她拿起一塊抹布，學著大家的樣子擦起桌子。她擦得很仔細，連桌腿也不放過。旁邊的人已經擦完三張了，她才擦好一張。'], ['zhongwan', '我第一次替「明天」做準備。在天闕，更夫只管今天晚上，明天的事從來沒有人問。']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '夜深了，屋頂上傳來很輕的一聲鈴響。鍾晚坐在屋脊上，手裡捏著那枚銅鈴。'], ['zhongwan', '少掌櫃，吵醒你了？我在報更，現在是三更。'],
      ['zhongwan', '在天闕的時候，我每天夜裡都這樣報。仙人都睡了，所以我敲得很輕，走路也踮著腳。'], ['zhongwan', '我報了那麼久，天闕上從來沒有人應我一聲。我想，那是因為他們睡得很好。'],
      ['player', '我就是聽到鈴聲才上來的。客棧裡的人都睡得淺，妳剛才一報更，樓下就有人翻了個身，床板還嘎吱響了一聲。'], ['zhongwan', '有人翻身？……那我下次走到他的窗子外面，就敲小聲一點。'], ['player', '以後到了三更，妳照樣報。要是吵醒了誰，我替妳去跟他說。'],
      ['narr', '鍾晚低頭看了看銅鈴，又敲了一下。這一下比剛才響。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '夜裡，客棧大門上多了一枚小銅鈴。風一過，叮的一聲。'], ['zhongwan', '這枚銅鈴是我從天闕帶下來的，是用我那口小鐘的鐘舌碎片做的。我把它掛到門上了。'],
      ['zhongwan', '在天闕的時候，我怕吵醒仙人，不敢讓它響得太大聲。在這裡，每來一位客人，它就響一聲。'], ['narr', '門開了，一位趕夜路的客人走進來投宿。銅鈴「叮」的一聲。'],
      ['zhongwan', '……客官裡面請。'], ['narr', '她抿了抿嘴，對著門口又小聲說了一遍。'], ['narr', '那位客人是跑商的。沒幾天，整條商道都在傳「雲來客棧的門鈴是從天上來的」。']], reward: { rep: 200 } },
  ],
});
Object.assign(ROMANCE, {
  zhongwan: {
    ask: [['narr', '下雪的晚上，客棧打烊了。鍾晚站在門口，拿指尖碰了碰那枚銅鈴。'], ['zhongwan', '我在天闕報更，一夜接一夜，報了多久都數不清了。那時候我只管今晚，沒想過明天。'],
      ['zhongwan', '現在我會想了。我想跟一個人一起，走到很後面、很後面的日子。'], ['zhongwan', '第一次這樣想的時候，我有點怕。我怕哪天醒來，你也跟仙人一樣，已經搬走了。'], ['zhongwan', '少掌櫃……以後的每一個明天，我想陪你一起過。可以嗎？']],
    yes: [['zhongwan', '……嗯。那以後每天打烊的時候，我們一起搖鈴。'], ['narr', '她伸手搖了一下銅鈴，搖完才發現，自己的手在發抖。']],
    no: [['zhongwan', '沒關係。這句話說出口了，我就已經很高興了。'], ['zhongwan', '我還是這間客棧的更夫。以後每天夜裡，我替少掌櫃報更，報到天亮。']],
  },
});
Object.assign(EPILOGUES, {
  zhongwan: '雲來客棧門口多了一枚小銅鈴，客人推門的時候會「叮」地響一聲。聽久了，鎮上的人路過說不定也要伸手推一下門，就為了聽那一聲。',
});
Object.assign(EPI_TIERS, {
  zhongwan: { low: '說不定哪天早上起來，門口的銅鈴不見了。到時候，雲海上也許會傳來一聲鐘響，敲得很輕。她已經學會說「再見」了，走的時候，總會跟大家說一聲吧。',
    mid: '鍾晚以後大概還是早上替客棧開門，晚上替客棧關門。她說，她以前只看過關了門的街道，現在才知道，賣豆腐的人天還沒亮就來了。',
    love: '鍾晚說，她不回天闕了。以後每天打烊的時候，你們應該都會一起在門口搖那枚銅鈴。她說，跟客人說完再見，一轉頭，你還在她旁邊。' },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  zhongwan: { market: '這麼多人，這麼多燈……從天闕往下看，這裡只有針尖那麼大的一點亮。', river: '河水自己會往前流，不用有人替它添水。天闕的漏壺，以前要我每天晚上去添。',
    quarry: '石頭也會記日子。一層一層疊上去，跟我牆上畫的正字一樣。', tomb: '他們的日子停在這裡了。……我替他們報一聲平安吧。',
    fox: '狐仙也活得很久。她們跟人說再見的時候，也會怕嗎？', mech: '這些機關人抬手、放下，再抬手、再放下，每天都做一樣的事。跟以前的我一樣。',
    sword: '每一把劍，都停在主人不再用它的那一天。', star: '在天闕，星星就在旁邊，看久了不覺得特別。從這裡看，反而比較漂亮。',
    hulao: '這裡好像還停在一千年前的那一天，到現在還沒有過完。', xia: '晚霞是天黑以前才有的，那時候我都還在睡覺。……我以前從來沒有看過。',
    guixu: '歸墟會吞掉時光。……我報了那麼多年的更，不知道是不是也被它吞掉了。', jing: '鏡子裡的我，還在雲階上一個人報更。……我已經下來了喔。',
    yunque: '……我回來了。這一次，我知道要怎麼下去了。' },
});

// ---------- 好感度結局「晚鐘」 ----------
Object.assign(HEART_ENDINGS, {
  zhongwan: { name: '晚鐘',
    lines: [['narr', '十二月初十，客棧打烊了。鍾晚站在門口，手裡握著那枚銅鈴。'], ['zhongwan', '少掌櫃，在天闕的時候，我只報到五更，天亮以後的事就不歸我管了。'],
      ['zhongwan', '過了今晚，雲伯跟你約好的這一年就滿了。這一更，我來替客棧報。報完以後，我要留下來看明天。'], ['narr', '「叮——」'],
      ['zhongwan', '少掌櫃，今年辛苦你了。這一聲鈴有人聽見，真好。'], ['zhongwan', '我以前問過你，明天是什麼樣子。你說要早起買菜、卸門板。這些事，我現在都會了。']],
    love: [['narr', '鈴聲停了。鍾晚還握著你的手，沒有放開。'], ['zhongwan', '少掌櫃，我報了那麼多年的更，從來沒有替自己許過願，一次也沒有。'],
      ['player', '那現在就許一個吧。妳想要什麼？'], ['zhongwan', '我想要很多個今晚，很多很多個，每一個都跟你一起過。'],
      ['player', '那這枚鈴我們就天天搖，一直搖下去。'], ['narr', '雪落在銅鈴上，很輕地響了一聲，只有靠在一起的兩個人聽得見。']] },
});
(function () {
  const H = HEART_ENDINGS.zhongwan;
  const e = { id: 'h_zhongwan', cat: 'heart', cid: 'zhongwan', name: H.name, icon: '♥', desc: '',
    hint: `三周目：${COMPANIONS.zhongwan.name}（打倒雷閣舊主後上門）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions.zhongwan && G.companions.zhongwan.aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
})();

// ---------- 上門與加入 ----------
Object.assign(LEGENDS, {
  zhongwan: { arrive: 1, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '雷閣舊主倒下以後的一個早上，桃溪鎮起了一層薄霧。一位穿月白長衫、腰掛小銅鈴的女子踮著腳走進大堂。跨過門檻的時候，她還提著衣擺，怕弄出聲音來。'],
      ['zhongwan', '……早。（壓低聲音）請問昨天上天闕的那幾位客人，是住在這裡嗎？'], ['player', '妳不用這麼小聲，大白天的，大家都起來了……請問妳是？'],
      ['zhongwan', '啊，我習慣了。我叫鍾晚，是雲海天闕的更夫，每天晚上在雲階上巡夜報更。我怕吵醒睡著的仙人，走路、說話都不敢太大聲。雷閣舊主倒下以後，我才第一次有路可以下來。'],
      ['zhongwan', '我想看看雲底下的人間，再找一道好吃的菜，帶回去給睡著的仙人。能讓我住幾天嗎？'], ['narr', '更夫鍾晚住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['zhongwan', '這幾天打烊的時候，我都在旁邊看。每一次大家都說「明天見」。'], ['zhongwan', '在天闕上，沒有人跟我說過「明天見」。仙人都睡了，我巡完夜，就自己一個人回去。'],
      ['zhongwan', '仙人睡得很久，我晚一點回去報更，他們也不會發現。所以，讓我留下來吧。我想每天聽一次「明天見」，再親眼看到明天。'],
      ['player', '（我前幾天在天闕上，從那些屋子前面走過，沒有一間像是有人住的。……這件事，今天先別跟她說。）'], ['player', '那就從今天開始。鍾晚，明天見。'], ['narr', '天闕更夫鍾晚加入了！']],
    no: [['zhongwan', '這裡很好。可是我在雲階上巡夜的時候往下看，這間客棧的燈還太小，雲一飄過來就看不見了。'], ['zhongwan', '等它成了「天下名樓」，燈亮到連在雲上都看得見，我就留下來。']] },
});
const Bell = {
  // 三周目、雷閣舊主倒下、還沒加入：排進「隔天早上上門」（舊存檔已經打倒的，也會補上）
  due() {
    if (typeof G === 'undefined' || !G || G.companions.zhongwan || !(G.dungeon && G.dungeon.bosses.bellsoul)) return false;
    if (typeof Heaven !== 'undefined' && Heaven.n() < 3) return false;
    if (!G.story.arrive || G.story.arrive.zhongwan == null) Legends.schedule('zhongwan');
    return G.day >= G.story.arrive.zhongwan;
  },
};
STORY_DAYS.push({ id: 'legend_zhongwan',
  cond: () => Bell.due() && (Legends.roomOf('zhongwan') >= 0 || Legends.freeRoom() >= 0 || Legends.leavingRoom() >= 0),
  lines: () => LEGENDS.zhongwan.intro.map(l => [...l]),
  now: () => {
    G.visitors = G.visitors || [];
    if (!Legends.visiting('zhongwan')) G.visitors.push({ id: 'zhongwan', since: G.day });
    if (Legends.roomOf('zhongwan') >= 0) return;
    const i = Legends.freeRoom();
    if (i >= 0) { G.rooms[i].occ = 'L:zhongwan'; G.rooms[i].dirty = false; return; }
    const j = Legends.leavingRoom();
    if (j >= 0) G.rooms[j].hold = 'L:zhongwan';
  } });
(function () {
  // 雷閣舊主倒下 → 隔天早上上門
  const B = ENEMIES.bellsoul;
  if (B && B.reward) {
    const r0 = B.reward;
    B.reward = function () {
      const out = r0.apply(this, arguments);
      if (typeof Legends !== 'undefined' && G && !G.companions.zhongwan) Legends.schedule('zhongwan');
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '你們走下雲階的時候，身後一直有很輕的鈴聲。你們走，它就跟著走；你們停，它也跟著停。');
      return out;
    };
  }
  if (typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT.bellsoul) { const l0 = BOSS_LOOT.bellsoul; BOSS_LOOT.bellsoul = () => [...l0(), '隔天早上：天闕的更夫上門']; }
  // 她一路跟著你們走下雲階：加入時好感從 50 起跳
  const t0 = Layers.below('Legends.talk', 'bellkeeper', Legends);
  Layers.add('Legends.talk', 'bellkeeper', function (id) { const had = !!G.companions[id]; const out = t0.call(Legends, id); if (id === 'zhongwan' && !had && G.companions.zhongwan) G.companions.zhongwan.aff = Math.max(G.companions.zhongwan.aff, 50); return out; }, Legends);
  // 一、二周目請不到她：「滿堂紅」不算她
  if (typeof Endings !== 'undefined') {
    const m0 = Layers.below('Endings.mateIds', 'bellkeeper', Endings);
    Layers.add('Endings.mateIds', 'bellkeeper', function () { const out = m0.call(this); return typeof Heaven !== 'undefined' && Heaven.n() >= 3 ? out : out.filter(id => !C3_MATES.includes(id)); }, Endings);
  }
})();

// ---------- 支線：天闕更夫（三周目） ----------
QUESTS.push({
  id: 'c3_zw', kind: 'side', name: '天闕更夫・鍾晚', cast: [], c3: true, reward: '三周目傳說夥伴「鍾晚」',
  teaser: '（三周目限定）雲海之上，有人每晚替一座空城報更。',
  desc: '雲海天闕的仙人早就搬走了，雲階上卻每晚都有很輕的鐘聲。是誰還在那裡報更？',
  started: () => ((typeof Heaven === 'undefined' || Heaven.n() >= 3) && Secrets.heard('r_yunque')) || !!G.companions.zhongwan,
  result: () => G.companions.zhongwan ? '加入' : null,
  steps: [
    { text: '聽到雲海天闕的傳聞', done: () => Secrets.heard('r_yunque') || !!G.companions.zhongwan },
    { text: '打倒「望更樓」的雷閣舊主', done: () => Story.boss('bellsoul') || !!G.companions.zhongwan, hint: '夜間祕境「雲海天闕」第 3 層；要先打倒幾座祕境「底層」的頭目才上得去' },
    { text: '等待更夫上門', done: () => Legends.visiting('zhongwan') || !!G.companions.zhongwan, hint: '打倒雷閣舊主的隔天早上；客棧要有空房' },
    { text: '邀請鍾晚加入', done: () => !!G.companions.zhongwan, hint: '晚上找她交談；客棧要升到第五級「天下名樓」' },
  ],
});
QUEST.c3_zw = QUESTS[QUESTS.length - 1];
if (typeof SIDE_VEIL !== 'undefined') Object.assign(SIDE_VEIL, {
  c3_zw: ['有個雲遊的道士說，雲上有人在報更。', '鐘聲是從雲上那座望更樓傳出來的。一路往上走，去看看是誰在敲。', '雲上的雷聲停了以後，隔天早上會有人站在客棧門口。', '客棧的燈要亮到連雲上都看得見，她才肯留下來。'],
});

// ---------- 技能特效：鐘聲 ----------
if (typeof VFX !== 'undefined' && typeof FX !== 'undefined') {
  VFX_LIFE.bell = 0.85;
  VFX.bell = function (g, e, p) {
    for (const t of e.to) {
      for (let k = 0; k < 3; k++) {
        const q = FX.seg(p, k * 0.15, k * 0.15 + 0.6); if (q <= 0 || q >= 1) continue;
        FX.ring(g, t.x, t.y, 4 + q * 22, 2 * (1 - q) + 0.5, k % 2 ? '#fff4d0' : '#ffc850', 1 - q, 0.8);
      }
      FX.glow(g, t.x, t.y, 10, '#ffd070', 0.5 * (1 - p));
      FX.once(e, 'b' + t.x, () => Explore.burst(t.x, t.y, 8, ['#ffe8a0', '#ffffff'], 50, 0.4));
    }
    const m = e.from;
    g.globalAlpha = Math.max(0, 1 - p); g.fillStyle = '#e8b84a';
    g.fillRect(m.x - 2, m.y - 24, 5, 4); g.fillRect(m.x - 3, m.y - 20, 7, 2); g.fillStyle = '#7a5a1a'; g.fillRect(m.x, m.y - 18, 1, 1);
  };
}
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(LEGENDS, ROMANCE, BOND_EVENTS);
