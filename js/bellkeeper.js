// ============================================================
//  v21：三周目傳說夥伴「鍾晚」——雲海天闕的守鐘人
//  ・三周目登上雲海天闕、打倒「無始鐘靈」的隔天早上上門（客棧要有空房），晚上去找她交談
//  ・客棧升到第五級「天下名樓」才願意加入
//  ・戰鬥系：晨鐘（術法＋定身，頭目也比較容易被震住）、光陰回溯（回復）、無始（減傷＋少遇伏）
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
    name: '鍾晚', title: '天闕守鐘人', lv: 106, c3: true, attr: { cook: 42, speed: 72, charm: 80, str: 58 }, salary: 220, likes: ['清', '醇'], spec: { cu: ['仙膳'], cat: ['茶酒'] },
    bio: '雲海天闕上的守鐘人，腰間掛著一枚小小的銅鈴。她守著那口「一響就重新開張」的大鐘，看過每一輪的第一天，卻從來沒看過任何一年的最後一天。鐘停了之後，她第一次走下雲階，想看看「明天」長什麼樣子。',
    chat: ['……原來打烊之後，還有這麼多事要做。我以前只看過開門。', '天闕上聽不到碗筷的聲音。這裡好吵——我很喜歡。', '每一輪的正月初一，你都站在門口擦招牌。你自己大概不記得了。', '鐘不響了，我的耳朵還不習慣。半夜醒來，總覺得少了一聲「噹」。', '少掌櫃，「明天見」這三個字，我練習了好久。……明天見。'],
  },
});
COMPANION_ORDER.push(...C3_MATES);
Object.assign(OUTING_TALK, {
  zhongwan: ['夜路比雲階好走。至少，每一步都不一樣。', '從天上看，這條路只是一條細線。原來走起來這麼長。', '有妖物的話，我搖一下鈴——它們都很怕鐘聲。'],
});
Object.assign(EX_ROLES, {
  zhongwan: { skill: { name: '晨鐘', type: 'mag', mul: 1.4, stun: true, bossStun: 1.3, stunText: '被鐘聲震得動彈不得', cost: 9, desc: '術法 ×1.4，鐘聲震住敵人，下回合無法行動' }, passive: '', tags: ['spirit'] },
});
Object.assign(CHAR_SKILLS, {
  zhongwan: { school: 'fight', skills: [
    { name: '晨鐘', kind: 'active', lv: 1, type: 'mag', mul: 1.4, stun: true, bossStun: 1.3, stunText: '被鐘聲震得動彈不得', stunFail: '撐過了鐘聲', cost: 9, vfx: 'bell', desc: '術法 ×1.4，鐘聲震住敵人，下回合無法行動（頭目也比較容易被震住）' },
    { name: '光陰回溯', kind: 'active', rk: 'aff', req: SKQ.aff('zhongwan', 60), reqText: '鍾晚好感 60（願意替大家把時光倒回一點點）', type: 'heal', base: 24, k: 'charm', mul: 0.42, once: true, vfx: 'tea', desc: '把剛才受的傷倒回一點點：回復體力（每場一次）' },
    { name: '無始', kind: 'passive', rk: 'aff', req: SKQ.bond('zhongwan', 3), reqText: '鍾晚好感 90 的羈絆事件（門口的銅鈴）', fx: { ward: { all: 0.9 }, ambush: 0.5 }, desc: '全隊受到的傷害 -10%；遭到埋伏的機率減半' },
  ] },
});
Object.assign(BOND_EVENTS, {
  zhongwan: [
    { lines: [['narr', '打烊後，鍾晚站在大堂中央，看著大家擦桌子、收碗、掃地。'], ['zhongwan', '客人都走了，為什麼還要擦得這麼乾淨？'], ['player', '因為明天還要用啊。'], ['zhongwan', '……明天。'],
      ['narr', '她拿起一塊抹布，學著大家的樣子，一張桌子一張桌子地擦。擦得很慢，很仔細。'], ['zhongwan', '這是我第一次，替「明天」做準備。']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '深夜，鍾晚坐在屋頂上，手裡轉著那枚銅鈴。'], ['zhongwan', '少掌櫃，你打倒的那個鐘靈……其實是我的一個願望。'],
      ['zhongwan', '很久以前，我在天闕上送走了一位又一位客人。每一次說再見，我都好難過。'], ['zhongwan', '所以我許了一個願：要是日子可以重來，就不用說再見了。……鐘靈，就是從那個願望裡長出來的。'],
      ['player', '所以每一輪重新開張……'], ['zhongwan', '是我的錯。對不起，讓你過了那麼多次同一年。'], ['player', '不用道歉。每一次，我都多認識了一些人。'],
      ['narr', '鍾晚愣了很久，然後輕輕搖了一下銅鈴。那一聲很清脆，一點也不難過。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '一早，客棧大門上多了一枚小小的銅鈴，風一吹就輕輕地響。'], ['zhongwan', '這是那口大鐘上掉下來的一小塊。我把它熔了，打成一枚鈴。'],
      ['zhongwan', '以前，鐘只在「重來」的時候響。現在，我想讓它在「有人來」的時候響。'], ['narr', '門開了，第一位客人走進來。銅鈴「叮」的一聲。'],
      ['zhongwan', '……歡迎光臨。原來，鐘聲也可以是這個意思。'], ['narr', '「雲來客棧的門鈴，是從天上來的」——這件事，很快就傳遍了整條商道。']], reward: { rep: 200 } },
  ],
});
Object.assign(ROMANCE, {
  zhongwan: {
    ask: [['narr', '雪夜打烊後，鍾晚站在門口，伸手輕輕碰了一下那枚銅鈴。'], ['zhongwan', '我守了很久很久的鐘，看過很多很多個「第一天」。'],
      ['zhongwan', '可是我最想看的，是跟一個人一起，走到很後面、很後面的日子。'], ['zhongwan', '少掌櫃……往後的每一個明天，可以讓我陪你一起過嗎？']],
    yes: [['zhongwan', '……嗯。那以後，每年最後一夜，我們一起搖鈴。'], ['narr', '銅鈴響了一聲。這一次，是為了「開始」——一個不會重來的開始。']],
    no: [['zhongwan', '……沒關係。能說出口，我就已經很高興了。'], ['zhongwan', '那我就當這間客棧的守鐘人吧——替你們，守著每一個明天。']],
  },
});
Object.assign(EPILOGUES, {
  zhongwan: '雲來客棧門口掛著一枚小銅鈴。客人推門的時候，它會「叮」地響一聲——鎮上的人都說，那是全天下最好聽的「歡迎光臨」。',
});
Object.assign(EPI_TIERS, {
  zhongwan: { low: '某天早上，門口的銅鈴不見了。雲海上隱約傳來一聲很輕的鐘響——像是有人在很遠的地方，說了一聲「再見」。',
    mid: '鍾晚每天早上替客棧開門，晚上替客棧關門。她說，以前她只看得到開門；現在能看到關門，才算是看完了一整天。',
    love: '鍾晚再也沒有回到天闕。每年的最後一夜，你們都會一起站在門口，搖響那枚小銅鈴，送走這一年，迎來下一年。她說，原來說再見一點也不可怕——因為說完再見，你還在身邊。' },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  zhongwan: { market: '這麼多人、這麼多燈……從天闕往下看，這裡只是一點點亮光。', river: '河水不會倒著流。我以前很怕這件事，現在覺得很好。',
    quarry: '石頭裡也有時間的味道。一層一層的，像鐘樓上的刻痕。', tomb: '他們的日子停下來了。……我替他們搖一下鈴吧。',
    fox: '狐仙也活得很久。不知道她們，會不會也怕說再見。', mech: '這些機關人一直重複同一個動作——跟以前的我一樣。',
    sword: '每一柄劍，都停在它主人最後的那一天。', star: '在天闕上，星星就在手邊。可是從這裡看，比較漂亮。',
    hulao: '這裡的時間很重，像是一千年前的那一天，一直沒有過去。', xia: '晚霞是一天的結束。我以前，從來沒有看完過一次晚霞。',
    guixu: '歸墟吞掉時光，我的鐘把時光倒回去。……我們做的事，都不太好。', jing: '鏡子裡的我，還在雲上撞鐘。……我已經下來了喔。',
    yunque: '……我回來了。不過這一次，我知道怎麼下去。' },
});

// ---------- 好感度結局「晚鐘」 ----------
Object.assign(HEART_ENDINGS, {
  zhongwan: { name: '晚鐘',
    lines: [['narr', '臘月最後一夜，客棧打烊了。鍾晚站在門口，手裡握著那枚銅鈴。'], ['zhongwan', '少掌櫃，以前天闕的鐘，只在一年開始的時候響。'],
      ['zhongwan', '我想讓它在一年結束的時候，也響一次。'], ['narr', '「叮——」銅鈴的聲音傳得很遠，很遠。'],
      ['zhongwan', '……今年辛苦了。原來一年結束的聲音，是這個樣子的。'], ['zhongwan', '一點也不可怕。因為明天，真的會來。']],
    love: [['narr', '鈴聲停了，鍾晚卻沒有放開你的手。'], ['zhongwan', '少掌櫃，我守了那麼久的鐘，從來沒有許過第二個願望。'],
      ['player', '那現在想許什麼？'], ['zhongwan', '……想要很多很多個「最後一夜」。每一個，都跟你一起過。'],
      ['player', '那我們就一年一年地搖下去。'], ['narr', '雪落在銅鈴上，發出細細的聲響。像是天上那口大鐘，也輕輕地應了一聲。']] },
});
(function () {
  const H = HEART_ENDINGS.zhongwan;
  const e = { id: 'h_zhongwan', cat: 'heart', cid: 'zhongwan', name: H.name, icon: '♥', desc: '',
    hint: `三周目：${COMPANIONS.zhongwan.name}（打倒無始鐘靈後上門）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions.zhongwan && G.companions.zhongwan.aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
})();

// ---------- 上門與加入 ----------
Object.assign(LEGENDS, {
  zhongwan: { arrive: 1, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '鐘停的隔天早上，桃溪鎮起了一層薄薄的雲霧。客棧門口站著一位穿著月白長衫的女子，腰間掛著一枚小銅鈴。'],
      ['zhongwan', '……早。這是我第一次，在「第二天」跟你說早安。'], ['player', '你是……？'],
      ['zhongwan', '雲海天闕的守鐘人，鍾晚。那口鐘，是我守的。每一輪的第一天，我都在雲上看著你開門。'],
      ['zhongwan', '鐘停了，我不知道接下來要做什麼。可以讓我住幾天嗎？我想看看一年的「後面」。'], ['narr', '守鐘人鍾晚住了下來。晚上可以去和她談談。']],
    yes: [['zhongwan', '這幾天，我看了好多次打烊。每一次，大家都說「明天見」。'], ['zhongwan', '在天闕上，沒有人跟我說過明天見。因為對我來說，明天永遠是同一個第一天。'],
      ['zhongwan', '讓我留下來吧。我想每天都聽一次「明天見」——然後真的看到明天。'], ['narr', '天闕守鐘人鍾晚加入了！']],
    no: [['zhongwan', '這裡很好。可是從天上看，這間客棧的燈……還太小了，一下子就被雲遮住。'], ['zhongwan', '等它成了「天下名樓」，燈亮到雲上也看得見——我就留下來。']] },
});
const Bell = {
  // 三周目、鐘靈倒下、還沒加入：排進「隔天早上上門」（舊存檔已經打倒鐘靈的，也會補上）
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
  // 鐘靈倒下 → 隔天早上上門
  const B = ENEMIES.bellsoul;
  if (B && B.reward) {
    const r0 = B.reward;
    B.reward = function () {
      const out = r0.apply(this, arguments);
      if (typeof Legends !== 'undefined' && G && !G.companions.zhongwan) Legends.schedule('zhongwan');
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '下雲階的時候，鐘樓的窗口邊好像站著一個人，朝你們輕輕揮了揮手。');
      return out;
    };
  }
  if (typeof BOSS_LOOT !== 'undefined' && BOSS_LOOT.bellsoul) { const l0 = BOSS_LOOT.bellsoul; BOSS_LOOT.bellsoul = () => [...l0(), '隔天早上：天闕守鐘人上門']; }
  // 她看了你好幾輪：加入時好感從 50 起跳
  const t0 = Legends.talk;
  Legends.talk = function (id) { const had = !!G.companions[id]; const out = t0.call(Legends, id); if (id === 'zhongwan' && !had && G.companions.zhongwan) G.companions.zhongwan.aff = Math.max(G.companions.zhongwan.aff, 50); return out; };
  // 一、二周目請不到她：「滿堂紅」不算她
  if (typeof Endings !== 'undefined') {
    const m0 = Endings.mateIds;
    Endings.mateIds = function () { const out = m0.call(this); return typeof Heaven !== 'undefined' && Heaven.n() >= 3 ? out : out.filter(id => !C3_MATES.includes(id)); };
  }
})();

// ---------- 支線：天闕守鐘人（三周目） ----------
QUESTS.push({
  id: 'c3_zw', kind: 'side', name: '天闕守鐘人・鍾晚', cast: [], c3: true, reward: '三周目傳說夥伴「鍾晚」',
  teaser: '（三周目限定）雲海之上，有人一直在等鐘停。',
  desc: '雲海天闕的鐘，每一輪都會響。可是守著那口鐘的，真的只有鐘靈嗎？',
  started: () => (typeof Heaven === 'undefined' || Heaven.n() >= 3) && Secrets.heard('r_yunque'),
  result: () => G.companions.zhongwan ? '加入' : null,
  steps: [
    { text: '聽到雲海天闕的傳聞', done: () => Secrets.heard('r_yunque') },
    { text: '打倒「無始鐘樓」的無始鐘靈', done: () => Story.boss('bellsoul') || !!G.companions.zhongwan, hint: '夜間祕境「雲海天闕」第 3 層；要先打倒幾座祕境「深層」的頭目才上得去' },
    { text: '等待守鐘人上門', done: () => Legends.visiting('zhongwan') || !!G.companions.zhongwan, hint: '打倒鐘靈的隔天早上；客棧要有空房' },
    { text: '邀請鍾晚加入', done: () => !!G.companions.zhongwan, hint: '晚上找她交談；客棧要升到第五級「天下名樓」' },
  ],
});
QUEST.c3_zw = QUESTS[QUESTS.length - 1];
if (typeof SIDE_VEIL !== 'undefined') Object.assign(SIDE_VEIL, {
  c3_zw: ['有個雲遊的道士說，雲海上有一口鐘。', '鐘樓頂上，有個不肯讓大家說再見的東西。', '鐘停了的那個早上，會有人來敲門。', '她想要一間燈亮到雲上也看得見的客棧。'],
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
