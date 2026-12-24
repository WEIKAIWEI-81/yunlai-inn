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
    chat: ['打烊了，還有這麼多事。我以前，只管夜裡。', '天闕上沒有碗筷的聲音。這裡好吵。我喜歡。', '天亮以後的客棧，我還看不習慣。太亮了。誰臉上有顆痣，都看得見。', '半夜一醒，就想起來報更。這個，怕是改不掉。', '少掌櫃，這句我練了好幾天。「明天見」。……說出來了。'],
  },
});
COMPANION_ORDER.push(...C3_MATES);
Object.assign(OUTING_TALK, {
  zhongwan: ['夜路比雲階好走。有石子，有坑，每一步都不一樣。', '從天上看，這條路就是一根細線。走起來，這麼長。', '有妖物，交給我。它們怕鐘聲。'],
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
    { lines: [['narr', '打烊後，鍾晚站在大堂中央，看著大家擦桌子、收碗、掃地。掃帚掃到腳邊，她就讓開一步。'], ['zhongwan', '客人都走了。擦得這麼乾淨，給誰看？'], ['player', '明天還要用啊。'], ['zhongwan', '……明天。'],
      ['narr', '她拿起一塊抹布，學大家的樣子，一張桌子一張桌子地擦，連桌腿也不放過。旁邊的人已經擦完三張了。'], ['zhongwan', '我第一次，替「明天」做準備。在天闕，更夫只管今晚。明天的事，沒有人問。']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '夜深了，屋頂上傳來很輕的一聲鈴響。鍾晚坐在屋脊上，手裡捏著那枚銅鈴。'], ['zhongwan', '少掌櫃，吵醒你了？我在報更。三更了。'],
      ['zhongwan', '在天闕，我每一夜都這樣報。仙人都睡了，我敲得很輕，走路也踮著腳。'], ['zhongwan', '報了那麼久，天闕上從來沒有人應我一聲。我想，是他們睡得好。'],
      ['player', '我就是聽到鈴聲才上來的。客棧裡的人睡得淺，妳剛才一報更，樓下就有人翻身，床板嘎吱一聲。'], ['zhongwan', '有人翻身？……那我下回走到他窗子外面，敲小聲一點。'], ['player', '往後三更到了，妳照樣報。吵醒了誰，我替妳去跟他說。'],
      ['narr', '鍾晚低頭看了看銅鈴，又敲了一下。這一下，比剛才響。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '一早，客棧大門上多了一枚小銅鈴。風一過，叮的一聲。'], ['zhongwan', '這枚銅鈴，是從天闕帶下來的，用我那口小鐘的鐘舌碎片做的。我把它掛到門上了。'],
      ['zhongwan', '在天闕，怕吵醒仙人，我不敢讓它響得太大聲。在這裡，客人來一個，它就響一聲。'], ['narr', '門開了，第一位客人走進來。銅鈴「叮」的一聲。'],
      ['zhongwan', '……客官裡面請。'], ['narr', '她抿了抿嘴，對著門口又小聲說了一遍。'], ['narr', '沒幾天，整條商道都在傳，「雲來客棧的門鈴是從天上來的」。']], reward: { rep: 200 } },
  ],
});
Object.assign(ROMANCE, {
  zhongwan: {
    ask: [['narr', '雪夜，打了烊。鍾晚站在門口，拿指尖碰了碰那枚銅鈴。'], ['zhongwan', '我在天闕報更，一夜接一夜，報了多久，數不清了。從來只管今晚，沒想過明天。'],
      ['zhongwan', '現在會想了。想跟一個人一起，走到很後面、很後面的日子。'], ['zhongwan', '少掌櫃……以後的每一個明天，我想陪你一起過。行嗎？']],
    yes: [['zhongwan', '……嗯。那以後每天打烊，我們一起搖鈴。'], ['narr', '她伸手搖了一下銅鈴。鈴聲都停了，她的手指還在抖。']],
    no: [['zhongwan', '沒關係。這句話說出口了，就很好。'], ['zhongwan', '我還是這間客棧的更夫。以後每一夜，我替少掌櫃報更，報到天亮。']],
  },
});
Object.assign(EPILOGUES, {
  zhongwan: '雲來客棧門口多了一枚小銅鈴，客人推門的時候會「叮」地響一聲。聽久了，鎮上的人路過，說不定也要伸手推一下門，就為了聽那一聲。',
});
Object.assign(EPI_TIERS, {
  zhongwan: { low: '說不定哪天早上，門口的銅鈴就不見了。到時候雲海上也許會傳來一聲鐘響，敲得很輕。她學會了說「再見」，總要說一聲的。',
    mid: '鍾晚往後大概還是早上替客棧開門，晚上替客棧關門。她說以前只見過關了門的街，現在才知道賣豆腐的天沒亮就來了。',
    love: '鍾晚說她不回天闕了。往後每天打烊，你們應該都會一起在門口搖那枚銅鈴。她說，再見說完了，一轉頭，你還在旁邊。' },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  zhongwan: { market: '這麼多人，這麼多燈……從天闕往下看，只有針尖大的一點亮。', river: '河水不會倒著流。我以前怕這個。現在覺得，很好。',
    quarry: '石頭也記日子。一層一層的，跟鐘樓上的刻痕一樣。', tomb: '他們的日子停下來了。……我替他們搖一下鈴吧。',
    fox: '狐仙也活得很久。她們說再見，也會怕嗎？', mech: '這些機關人，抬手，放下，抬手，放下。跟以前的我一樣。',
    sword: '每一柄劍，都停在它主人最後的那一天。', star: '在天闕，星星就在手邊。從這裡看，比較漂亮。',
    hulao: '這裡的時間很重。一千年前的那一天，還沒有過去。', xia: '晚霞，一天就完了。……我以前，一次都沒有看完過。',
    guixu: '歸墟吞掉時光，我的鐘把時光倒回去。……我們做的事，都不太好。', jing: '鏡子裡的我，還在雲上撞鐘。……我已經下來了喔。',
    yunque: '……我回來了。這一次，我知道怎麼下去。' },
});

// ---------- 好感度結局「晚鐘」 ----------
Object.assign(HEART_ENDINGS, {
  zhongwan: { name: '晚鐘',
    lines: [['narr', '十二月初十，客棧打烊了。鍾晚站在門口，手裡握著那枚銅鈴。'], ['zhongwan', '少掌櫃。在天闕，我只報到五更。天亮以後的事，不歸我管。'],
      ['zhongwan', '過了今晚，雲伯跟你約的這一年就滿了。這一更，我替客棧報。報完了，我留下來看明天。'], ['narr', '「叮——」'],
      ['zhongwan', '少掌櫃，今年，辛苦你了。這一聲鈴，有人聽見。真好。'], ['zhongwan', '我以前問過你，明天是什麼樣子。要早起，卸門板，買菜。我現在都會了。']],
    love: [['narr', '鈴聲停了。鍾晚還握著你的手，沒有放開。'], ['zhongwan', '少掌櫃，我報了那麼多年的更，沒替自己許過願。一次都沒有。'],
      ['player', '那現在許一個。想要什麼？'], ['zhongwan', '想要很多個今晚。很多很多個。每一個，都跟你一起過。'],
      ['player', '那這枚鈴，我們就天天搖，一直搖下去。'], ['narr', '雪落在銅鈴上，細細地響了一聲，只有挨著的兩個人聽見。']] },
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
    intro: [['narr', '雷閣舊主倒下之後的一個早上，桃溪鎮起了層薄霧。一位月白長衫、腰掛小銅鈴的女子踮著腳走進大堂，跨門檻時還提著衣擺，生怕蹭出聲響。'],
      ['zhongwan', '……早。（壓低聲音）請問昨天上天闕的那幾位客人，是住在這裡嗎？'], ['player', '妳不用這麼小聲，大白天的，大家都起來了……請問妳是？'],
      ['zhongwan', '啊，習慣了。我叫鍾晚，雲海天闕的更夫，每晚在雲階上巡夜報更。怕吵醒睡著的仙人，走路說話，都不敢大聲。雷閣舊主倒下，我才頭一回有路下樓。'],
      ['zhongwan', '我想看看，報更聲底下的人間。再找一道好吃的菜，帶回去給睡著的仙人。能讓我住幾天嗎？'], ['narr', '更夫鍾晚住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['zhongwan', '這幾天，我天天看打烊。每一次，大家都說「明天見」。'], ['zhongwan', '天闕上，沒有人跟我說過明天見。仙人都睡著，我巡完夜，就自己一個人回去。'],
      ['zhongwan', '仙人睡得很久，我晚一點回去報更，他們不會發現。讓我留下來吧。我想每天聽一次「明天見」，再親眼看到明天。'],
      ['player', '（我前幾天從那些屋子前面走過，沒有一間像有人住。……這話今天先別說。）'], ['player', '那就從今天開始。鍾晚，明天見。'], ['narr', '天闕更夫鍾晚加入了！']],
    no: [['zhongwan', '這裡很好。可是我在雲階上巡夜，往下看，這間客棧的燈還太小。雲一過，就看不見了。'], ['zhongwan', '等它成了「天下名樓」，燈亮到雲上也看得見，我就留下來。']] },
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
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '下雲階的時候，身後有很輕的鈴聲。你們走，它也走；你們停，它也停。');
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
  c3_zw: ['有個雲遊的道士說，雲上有人在報更。', '鐘聲是從雲上那座望更樓傳出來的。一路往上走，去看看是誰在敲。', '雷聲停了的那個早上，會有人站在門口。', '她想要一間燈亮到雲上也看得見的客棧。'],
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
