// 用途：表演職位、表演系夥伴與表演台
// ============================================================
//  v21：表演型夥伴
//  ・新的經營能力「才藝」、新的職位「表演」（客棧第四級起；四級 1 人、五級起 2 人，可以選一樓或二樓）
//  ・表演中：同一層樓的客人等菜更有耐心（不容易拍桌走人），一樓的表演也讓排隊的人沉得住氣；
//    表演系技能另有滿意度、小費加成；蓋了「戲台」的話，表演效果再 +25%
//  ・二周目的海若改成表演系（她原本的範圍術法、全隊減傷，和別人重複最多）
//  ・v22：一周目的說書人柳如煙也改成表演系（原本的櫃檯口才和莫回重複）；莫回改回原本的櫃檯幻術師
//  ・三周目新傳說表演夥伴「顧曲」（九霄樂師）：打倒瑤闕深層的九霄鸞鳥後上門；戰鬥時會奏「破陣樂」替全隊加力
//  （載入順序：… → bellkeeper → martial → stage → achieve → ui → main）
// ============================================================

const SHOW = {
  lv: 4,                      // 第幾級起可以表演
  max: (lv) => lv >= 5 ? 2 : lv >= 4 ? 1 : 0,
  artK: 0.25,                 // 才藝 100 ＝ 耐心 +25%
  cap: 0.5,                   // 一層樓最多 +50%
  stageBonus: 1.25,           // 有蓋戲台
  pos1: [{ x: 146, y: 144 }, { x: 160, y: 144 }],
  pos2: [{ x: 1044, y: 128 }, { x: 1058, y: 128 }],
};
ATTRS.art = '才藝';
JOBS.perform = { name: '表演', attr: 'art', stamina: 20, desc: '在表演台上唱曲、變戲法：同一層樓的客人等菜更有耐心，不容易拍桌走人（客棧第四級起・表演系夥伴）' };
JOB_ORDER.splice(JOB_ORDER.indexOf('farm'), 0, 'perform');
SCHOOL_NAME.show = '表演派';

// 才藝：表演系的人特別高，其他人照口才估一個
const ART_BASE = { haire: 84, mohui: 60, ruyan: 82, tiangu: 38, jiu: 56, yaoguang: 58, sunpo: 40, mo: 34, lubu: 30, guqu: 98, zhongwan: 52 };
const Stage = {
  artOf(id) { const d = COMPANIONS[id]; if (!d) return 20; return ART_BASE[id] != null ? ART_BASE[id] : Math.round((d.attr.charm || 20) * 0.4 + 8); },
  ensure() {
    if (typeof G === 'undefined' || !G || !G.companions) return;
    for (const id in G.companions) { const c = G.companions[id]; if (c && c.attr && c.attr.art == null) c.attr.art = Stage.artOf(id); }
  },
  can(id) { return typeof Skills !== 'undefined' && Skills.school(id) === 'show'; },
  on() { return typeof G !== 'undefined' && G && G.innLevel >= SHOW.lv; },
  anyOn(floor) {
    if (!Stage.on()) return false;
    return State.joined().some(id => State.available(id) && G.companions[id].job === 'perform' && ((G.companions[id].floor === 2 && State.has2F()) ? 2 : 1) === floor);
  },
  // 表演系技能的加成
  showOf(id) {
    const o = { calm: 0, sat: 0, tip: 0 };
    if (typeof Skills === 'undefined') return o;
    for (const s of Skills.learned(id)) if (s.show) for (const k in o) o[k] += s.show[k] || 0;
    return o;
  },
  // 一位表演者的效果
  power(id, fat) {
    const a = State.effAttr(id, 'perform').art || 0, sh = Stage.showOf(id);
    const mul = (G.decor && G.decor.stage ? SHOW.stageBonus : 1) * (fat == null ? 1 : fat);
    return { calm: (a / 100 * SHOW.artK + sh.calm) * mul, sat: sh.sat * mul, tip: sh.tip * mul };
  },
  // 夥計頁的提示
  hint() {
    if (!Stage.on()) return '';
    const ps = State.joined().filter(id => Stage.can(id));
    if (!ps.length) return '';
    const on = ps.filter(id => G.companions[id].job === 'perform');
    if (!on.length) return `<p class="hint">🎭 ${ps.map(id => State.name(id)).join('、')}是表演系：排到「表演」，客人等菜會更有耐心（最多 ${SHOW.max(G.innLevel)} 人）。</p>`;
    const f = (fl) => { let c = 0; for (const id of on) if (((G.companions[id].floor === 2 && State.has2F()) ? 2 : 1) === fl) c += Stage.power(id, State.fatigue(id)).calm; return Math.round(Math.min(SHOW.cap, c) * 100); };
    return `<p class="hint">🎭 表演中：一樓客人耐心 +${f(1)}%${State.has2F() ? `・二樓 +${f(2)}%` : ''}${G.decor && G.decor.stage ? '（戲台加成）' : ''}。</p>`;
  },
};

// ---------- 職位：名額與資格 ----------
(function () {
  const jm0 = Layers.below('State.jobMax', 'stage', State);
  Layers.add('State.jobMax', 'stage', function (job) { if (job === 'perform') return SHOW.max(G.innLevel); return jm0.apply(this, arguments); }, State);
  const sj0 = Layers.below('State.setJob', 'stage', State);
  Layers.add('State.setJob', 'stage', function (id, job) { if (job === 'perform' && !Stage.can(id)) return false; return sj0.apply(this, arguments); }, State);
  const ac0 = Layers.below('State.addCompanion', 'stage', State);
  if (ac0) Layers.add('State.addCompanion', 'stage', function (g, id) { const out = ac0.apply(this, arguments); const c = g && g.companions && g.companions[id]; if (c && c.attr && c.attr.art == null) c.attr.art = Stage.artOf(id); return out; }, State);
  // 技能等級：表演加成跟著變強
  if (typeof Soul !== 'undefined') {
    const sc0 = Layers.below('Soul.scale', 'stage', Soul);
    Layers.add('Soul.scale', 'stage', function (s, L) {
      const o = sc0.apply(this, arguments);
      const f = L - 1;
      if (s.show) { o.show = {}; for (const k in s.show) o.show[k] = s.show[k] * (1 + SOUL.pas * f); }
      if (s.type === 'buff' && s.amt) o.amt = s.amt * (1 + 0.1 * f);
      return o;
    }, Soul);
    const gt0 = Layers.below('Soul.gainText', 'stage', Soul);
    Layers.add('Soul.gainText', 'stage', function (s, L) { if (s.type === 'buff') return `加力 +${Math.round(10 * (L - 1))}%`; return gt0.apply(this, arguments); }, Soul);
  }
})();

// ---------- 營業：表演者站上表演台 ----------
(function () {
  if (typeof Sim === 'undefined') return;
  const in0 = Layers.below('Sim.init', 'stage', Sim);
  Layers.add('Sim.init', 'stage', function () {
    Stage.ensure();
    const out = in0.apply(this, arguments);
    this.calm1 = this.calm2 = 0; this.perfSat1 = this.perfSat2 = 0; this.perfTip1 = this.perfTip2 = 0;
    this.stats.calmSaved = 0; this.stats.showSeen = 0;
    this.perfs = [];
    if (!Stage.on()) return out;
    let n1 = 0, n2 = 0;
    const max = SHOW.max(G.innLevel);
    for (const id of State.joined()) {
      if (this.perfs.length >= max) break;
      const c = G.companions[id];
      if (!State.available(id) || c.job !== 'perform' || !Stage.can(id)) continue;
      const fl = c.floor === 2 && State.has2F() ? 2 : 1;
      const home = fl === 2 ? SHOW.pos2[n2++ % 2] : SHOW.pos1[n1++ % 2];
      const fat = State.fatigue(id), pw = Stage.power(id, fat);
      const w = { kind: 'worker', id, name: State.name(id), job: 'perform', attr: State.effAttr(id, 'perform'), look: LOOKS[id], fat, path: [], task: null, bubble: 'note', bubbleT: 3, carry: [], phase: Math.random() * 10, home: { ...home }, x: home.x, y: home.y, speed: 14, floor: fl, perf: pw, done: 0 };
      if (fl === 2) w.floor = 3;   // 不要被當成二樓的跑堂（只在畫面上用 x 判斷樓層）
      this.workers.push(w); this.perfs.push(w);
      if (fl === 2) { this.calm2 += pw.calm; this.perfSat2 += pw.sat; this.perfTip2 += pw.tip; }
      else { this.calm1 += pw.calm; this.perfSat1 += pw.sat; this.perfTip1 += pw.tip; }
    }
    this.calm1 = Math.min(SHOW.cap, this.calm1); this.calm2 = Math.min(SHOW.cap, this.calm2);
    if (this.perfs.length) this.log(`🎭 ${this.perfs.map(w => w.name).join('、')}登上表演台，客人等菜的時候有好戲看了。`, 'sys');
    return out;
  }, Sim);
  const st0 = Layers.below('Sim.step', 'stage', Sim);
  Layers.add('Sim.step', 'stage', function (dt) {
    const out = st0.apply(this, arguments);
    if (this.perfs) for (const w of this.perfs) {
      if (w.bubbleT <= 0 && Math.random() < dt * 0.25) { w.bubble = 'note'; w.bubbleT = 2.5; }
      w.moving = false; w.phase += dt * 3;
      if (this.speechOn && Math.random() < dt * 0.1) Work147.say(this, w, 'show');   // v157：偶爾對客人說一句（各人的說法在 inn-06 的 v157show）
    }
    return out;
  }, Sim);
  const pl0 = Layers.below('Sim.payAndLeave', 'stage', Sim);
  Layers.add('Sim.payAndLeave', 'stage', function (p) {
    const out = pl0.apply(this, arguments);
    let seen = false;
    if (this.perfs) for (const w of this.perfs) if ((w.x >= SCENE.F2) === !!p.upstairs) { w.done = (w.done || 0) + 1; seen = true; }   // 表演者的經營經驗
    if (seen) this.stats.showSeen = (this.stats.showSeen || 0) + 1;   // 看過表演的客人（成就「繞樑三日」）
    return out;
  }, Sim);
})();

// ---------- 畫面：表演台 ----------
function drawShowStage(g, x0, y0) {
  g.fillStyle = '#5a3418'; g.fillRect(x0, y0 + 12, 48, 4);                      // 台前
  g.fillStyle = '#a0702c'; g.fillRect(x0, y0, 48, 12);                          // 台面
  g.fillStyle = '#b8843a'; for (let x = x0; x < x0 + 48; x += 6) g.fillRect(x, y0, 3, 12);
  g.fillStyle = '#b02a24'; g.fillRect(x0 + 2, y0 + 12, 44, 3);                  // 紅布
  g.fillStyle = '#e0b048'; for (let x = x0 + 4; x < x0 + 46; x += 8) g.fillRect(x, y0 + 13, 2, 1);
  g.fillStyle = '#3a2210'; g.fillRect(x0 - 1, y0 - 10, 2, 26); g.fillRect(x0 + 47, y0 - 10, 2, 26);   // 燈籠柱
  g.fillStyle = '#e04030'; g.fillRect(x0 - 2, y0 - 12, 4, 4); g.fillRect(x0 + 46, y0 - 12, 4, 4);
  g.fillStyle = '#ffd070'; g.fillRect(x0 - 1, y0 - 11, 2, 2); g.fillRect(x0 + 47, y0 - 11, 2, 2);
}
(function () {
  if (typeof drawInnBackground === 'function') {
    const b0 = drawInnBackground;
    drawInnBackground = function (g, opts) { const out = b0.apply(this, arguments); if ((opts.level || 1) >= SHOW.lv && Stage.anyOn(1)) drawShowStage(g, 129, 134); return out; };
  }
  if (typeof drawInnUpstairs === 'function') {
    const u0 = drawInnUpstairs;
    drawInnUpstairs = function (g, opts) { const out = u0.apply(this, arguments); if (Stage.anyOn(2)) drawShowStage(g, 27, 118); return out; };
  }
})();

// ============================================================
//  表演系：二周目的海若、一周目的柳如煙（v22：莫回改回原本的櫃檯幻術師）
// ============================================================
Object.assign(COMPANIONS.haire.attr, { art: ART_BASE.haire });
Object.assign(COMPANIONS.ruyan.attr, { art: ART_BASE.ruyan });
COMPANIONS.haire.bio += '她在燈塔上唱的漁歌，能讓整條船在風浪裡安靜下來。到了客棧，她站上表演台，大堂也跟著靜了。';
COMPANIONS.ruyan.bio += '她也會站上表演台說書：說到緊要處，驚堂木一拍，整個大堂都屏住了氣，連跑堂都忘了上菜。';
Object.assign(EX_ROLES, {
  haire: { skill: { name: '潮聲', type: 'heal', base: 20, k: 'art', mul: 0.4, once: true, desc: '唱一段潮聲，回復生命（每場一次）' }, passive: '', tags: ['spirit'] },
});
const RUYAN_GAVEL = CHAR_SKILLS.ruyan.skills.find(s => s.name === '驚堂木');
Object.assign(CHAR_SKILLS, {
  haire: { school: 'show', skills: [
    { name: '漁火謠', kind: 'passive', lv: 1, show: { calm: 0.1 }, desc: '在表演台上唱東海的漁歌：同一層樓的客人等菜更有耐心' },
    { name: '潮聲', kind: 'active', rk: 'aff', req: SKQ.aff('haire', 30), reqText: '海若好感 30（願意在夜路上為大家唱歌）', type: 'heal', base: 20, k: 'art', mul: 0.4, once: true, vfx: 'tea', desc: '唱一段潮聲，回復生命（每場一次；看才藝）' },
    { name: '長明燈', kind: 'passive', rk: 'aff', req: SKQ.bond('haire', 2), reqText: '海若好感 60 的羈絆事件（燈塔的燈）', show: { calm: 0.06, sat: 3 }, fx: { snack: 8 }, desc: '表演台上點起長明燈：客人更有耐心、滿意度 +3；每場戰鬥後回復全隊生命的 4%' },
  ] },
  ruyan: { school: 'show', skills: [
    { name: '說書引客', kind: 'passive', lv: 1, show: { calm: 0.1 }, desc: '在表演台上說一段江湖奇聞：同一層樓的客人等菜更有耐心' },
    RUYAN_GAVEL,
    { name: '滿堂彩', kind: 'passive', rk: 'aff', req: SKQ.aff('ruyan', 70), reqText: '柳如煙好感 70', show: { calm: 0.06, sat: 3, tip: 0.05 }, bizExp: { all: 0.08 }, desc: '說到精彩處滿堂喝采：客人更有耐心、滿意度 +3、小費 +5%；全店經營經驗 +8%' },
  ] },
});

// ============================================================
//  三周目傳說表演夥伴：顧曲（九霄樂師）
// ============================================================
Object.assign(LOOKS, {
  guqu: { skin: '#f6e2d0', hair: '#1e1a2a', style: ['long'], acc: '#7ad0f0', cloth: '#3a4a8a', clothS: '#283468', accent: '#f0d070', pants: '#1e2448' },
});
Object.assign(COMPANIONS, {
  guqu: {
    name: '顧曲', title: '九霄樂師', lv: 108, c3: true, attr: { cook: 30, speed: 64, charm: 76, str: 40, art: 98 }, cb: { wu: 30, ling: 64, def: 38, agi: 66 },
    salary: 240, likes: ['甜', '清'], spec: { cu: ['仙膳'], cat: ['甜品'] },
    bio: '九霄瑤闕的樂師，懷裡抱著一把斷了一根弦的琵琶。三百年來，他每天傍晚都得替九霄鸞鳥奏同一首曲子，天空才會從白天變成黃昏。鸞鳥倒下之後，天上第一次沒有晚霞，他也第一次可以彈自己想彈的曲子。',
    chat: ['同一首曲子彈了三百年，手指都記住了。現在得教它們點新的。', '客人吃飯的聲音、碗筷的聲音、跑堂喊「上菜」的聲音……這是我聽過最好的合奏。', '斷掉的那根弦，我不打算接回去。少一根弦，曲子才會不一樣。', '少掌櫃，你打算盤的節奏很好。要不要考慮來打鼓？', '曲有誤，我會回頭看。不過在這裡，好像沒人在意彈錯。'],
  },
});
COMPANION_ORDER.push('guqu');
C3_MATES.push('guqu');
ART_BASE.guqu = 98;
Object.assign(OUTING_TALK, {
  guqu: ['夜裡的風聲，跟天上的不一樣。這裡的風，有泥土的味道。', '別怕，我替大家彈一段。妖物聽了，會忘記自己要做什麼。', '走慢一點。好的曲子，要配好的腳步。'],
});
Object.assign(EX_ROLES, {
  guqu: { skill: { name: '破陣樂', type: 'buff', amt: 0.18, cost: 8, once: true, desc: '這場戰鬥全隊出手 +18%（每場一次）' }, passive: '', tags: ['spirit'] },
});
Object.assign(CHAR_SKILLS, {
  guqu: { school: 'show', skills: [
    { name: '霓裳一曲', kind: 'passive', lv: 1, show: { calm: 0.16, sat: 3, tip: 0.05 }, desc: '在表演台上彈一曲霓裳：客人非常有耐心、滿意度 +3、小費 +5%' },
    { name: '破陣樂', kind: 'active', rk: 'aff', req: SKQ.aff('guqu', 50), reqText: '顧曲好感 50（願意為你們彈戰曲）', type: 'buff', amt: 0.18, cost: 8, once: true, vfx: 'aura', desc: '琵琶聲像千軍萬馬：這場戰鬥全隊出手 +18%（每場一次）' },
    { name: '餘音繞樑', kind: 'passive', rk: 'aff', req: SKQ.bond('guqu', 3), reqText: '顧曲好感 90 的羈絆事件（第一首新曲）', show: { calm: 0.1, sat: 2 }, fx: { crit: 0.08 }, desc: '曲子停了，客人還捨不得走：更有耐心、滿意度 +2；全隊會心率 +8%' },
  ] },
});
Object.assign(BOND_EVENTS, {
  guqu: [
    { lines: [['narr', '打烊後，大堂裡傳來一段琵琶聲，斷斷續續的，像是有人在試著彈一首沒聽過的曲子。'], ['guqu', '……啊，吵到你了？'], ['player', '這是什麼曲子？'],
      ['guqu', '還沒有名字。三百年來我只彈過一首曲子，現在想寫一首新的，才發現手指不聽話。'], ['guqu', '你今天在櫃檯哼的那段小調，我偷偷記下來了。可以借我用嗎？'],
      ['player', '拿去用吧。我自己都不記得哼了什麼。'],
      ['narr', '那天晚上，琵琶聲一直響到很晚。你的小調，被他彈成了一段很好聽的旋律。']], reward: { attr: ['art', 3] } },
    { lines: [['narr', '傍晚，顧曲一個人坐在屋頂上，望著西邊的天空。'], ['guqu', '人間的晚霞，每天都不一樣呢。'], ['guqu', '在天上，晚霞是我彈出來的。同一首曲子，同一片顏色，三百年都一樣。'],
      ['guqu', '我那時候以為，那就是最好看的黃昏。……可是人間的不一樣，明天會是什麼顏色，連我也猜不到。'], ['player', '那明天，我們一起來看。'],
      ['narr', '顧曲笑了，隨手撥了一下琵琶，撥錯了一個音。他也沒改。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '一早，顧曲把大家叫到大堂，抱著琵琶坐上了表演台。'], ['guqu', '新的曲子寫好了。這是三百年來的第一首。'], ['guqu', '曲名叫「雲來」。裡面有灶台的火聲、跑堂的腳步聲、客人的笑聲……還有你們每一個人。'],
      ['narr', '琵琶聲一響，大家都笑了：中間那一段，分明是灶房在剁菜。'], ['narr', '「雲來客棧有一首自己的曲子」，這件事很快就傳遍了整條商道。']], reward: { rep: 200 } },
  ],
});
Object.assign(ROMANCE, {
  guqu: {
    ask: [['narr', '打烊後，顧曲把琵琶放在膝上，卻遲遲沒有彈。'], ['guqu', '少掌櫃，三百年來，我的曲子都是彈給天看的。'], ['guqu', '可是這些日子，我寫的每一首新曲子，都只想彈給一個人聽。'], ['guqu', '……以後，可以讓我只為你彈嗎？']],
    yes: [['guqu', '……那這把琵琶，從今以後就是你的了。曲子也是。'], ['narr', '他彈了一首很短的曲子。曲名還沒有，他說要等你們一起過完很多個黃昏，再慢慢取。']],
    no: [['guqu', '……沒關係。知音難覓，能遇到你這樣一位，已經是三生有幸了。'], ['guqu', '那我就繼續為客棧彈琵琶吧。每一首，你都會是第一個聽的人。']],
  },
});
Object.assign(EPILOGUES, {
  guqu: '雲來客棧的表演台上，每天傍晚都會響起琵琶聲。鎮上的人說，聽過顧曲彈「雲來」的人，不管走多遠，都會想回來。',
});
Object.assign(EPI_TIERS, {
  guqu: { low: '某天傍晚，表演台上只留下一把斷了一根弦的琵琶。天邊的晚霞紅得特別久，像是有人在很高的地方，彈完了最後一曲。',
    mid: '顧曲每天傍晚都在表演台上彈琵琶。他說，人間的曲子不必彈得完美，彈錯了，客人會笑，那比天上的掌聲好聽多了。',
    love: '顧曲沒有再回九霄。他寫了很多新曲子，每一首的第一個聽眾都是你。每年的歲末雪夜，他都會彈一遍「雲來」，然後偷偷在最後加上一小段。那一段只有你聽得懂。' },
});
if (typeof FIRST_TALK !== 'undefined') Object.assign(FIRST_TALK, {
  guqu: { market: '這麼多聲音混在一起……叫賣聲、笑聲、鍋鏟聲。這才叫合奏。', river: '水聲是最好的節拍。我在天上，從來沒聽過河。',
    quarry: '敲石頭的聲音，跟敲鐘很像。只是沒那麼寂寞。', tomb: '他們生前也聽過曲子吧。……我替他們彈一段。',
    fox: '狐仙的笑聲，是三連音。很難學。', mech: '齒輪轉動的聲音，一拍不差。……太準了，反而不好聽。',
    sword: '劍鳴也是一種曲子。只是每一首，都太短了。', star: '星星不會唱歌。可是看著它們，曲子就自己來了。',
    hulao: '這裡的風裡，還有戰鼓的聲音。一千年了，還沒停。', xia: '……瑤闕的晚霞，終於散了。我沒有回頭看。',
    guixu: '海眼的聲音很低很低，像是誰在嘆氣。', jing: '鏡子裡的我，還在彈那首舊曲子。……我已經不彈了喔。',
    yunque: '雲海上一點聲音也沒有，安靜得像一首彈完的曲子。' },
});
Object.assign(HEART_ENDINGS, {
  guqu: { name: '知音',
    lines: [['narr', '十二月初十的夜裡，表演台上只點著一盞燈。顧曲抱著琵琶，等你打烊。'], ['guqu', '少掌櫃，這一年，我寫了二十七首新曲子。'],
      ['guqu', '每一首，都是在這間客棧裡寫的。灶台的火、跑堂的腳步、客人的笑……全都在裡面。'], ['narr', '他彈起了「雲來」。琵琶聲在空蕩蕩的大堂裡繞了一圈，又一圈。'],
      ['guqu', '天上的人聽我彈了三百年，沒有一個人聽懂。'], ['guqu', '你才聽了不到一年，就懂了。']],
    love: [['narr', '曲子彈完了，顧曲卻沒有放下琵琶，而是把它輕輕放進你懷裡。'], ['guqu', '第二十八首，我想跟你一起寫。'],
      ['player', '可是我不會彈琵琶啊。'], ['guqu', '沒關係。你只要在旁邊說說話、笑一笑，曲子就會自己來了。'],
      ['player', '那就從今天晚上開始吧。'], ['narr', '那一夜，表演台上的燈一直亮著。偶爾傳出一兩聲走了調的琵琶聲，接著是兩個人的笑聲。']] },
});
(function () {
  const H = HEART_ENDINGS.guqu;
  const e = { id: 'h_guqu', cat: 'heart', cid: 'guqu', name: H.name, icon: '♥', desc: '',
    hint: `三周目：${COMPANIONS.guqu.name}（打倒瑤闕底層的九霄鸞鳥後上門）在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions.guqu && G.companions.guqu.aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) };
  ENDINGS.push(e); ENDING[e.id] = e;
})();
Object.assign(LEGENDS, {
  guqu: { arrive: 1, need: () => G.innLevel >= SHOW.lv, needText: '客棧升到第四級「大客棧」（有地方擺表演台）',
    intro: [['narr', '一早，客棧門口響起一陣清亮的琵琶聲。一位抱著琵琶的青衣人站在晨光裡，琴面上居然少了一根弦。'],
      ['guqu', '早。請問這裡是……打倒九霄鸞鳥的人住的地方嗎？'], ['player', '……是我們。你是？'],
      ['guqu', '我是瑤闕的樂師，顧曲。這三百年來，我每天傍晚都得替那隻鸞鳥彈同一首曲子，整整十萬多遍，連這根琵琶弦都聽膩了，前天自己繃斷了。'], ['guqu', '鸞鳥倒下的那天，天上頭一回沒有晚霞。我終於不用再彈那首曲子了，可一時之間，倒也不知道接下來該彈什麼。'],
      ['guqu', '聽說人間的客棧每天都很吵。可以讓我住幾天，聽聽看嗎？'], ['narr', '九霄樂師顧曲住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['guqu', '這幾天，我把客棧的聲音全記下來了。'], ['guqu', '早上卸門板的聲音、中午的叫菜聲、晚上打烊時大家說的「明天見」……'],
      ['guqu', '我想把這些寫成曲子。讓我留下來吧。我可以在表演台上彈給客人聽，這樣你們忙不過來的時候，客人也不會等得不耐煩。'], ['narr', '九霄樂師顧曲加入了！']],
    no: [['guqu', '這裡很好聽。可是……客棧太小了，連擺一張表演台的地方都沒有。'], ['guqu', '等這裡成了「大客棧」，有個地方讓我坐下來彈琵琶，我就留下來。']] },
});
const Muse = {
  due() {
    if (typeof G === 'undefined' || !G || G.companions.guqu || !(G.dungeon && G.dungeon.bosses.luanbird)) return false;
    if (typeof Heaven !== 'undefined' && Heaven.n() < 3) return false;
    if (!G.story.arrive || G.story.arrive.guqu == null) Legends.schedule('guqu');
    return G.day >= G.story.arrive.guqu;
  },
};
STORY_DAYS.push({ id: 'legend_guqu',
  cond: () => Muse.due() && (Legends.roomOf('guqu') >= 0 || Legends.freeRoom() >= 0 || Legends.leavingRoom() >= 0),
  lines: () => LEGENDS.guqu.intro.map(l => [...l]),
  now: () => {
    G.visitors = G.visitors || [];
    if (!Legends.visiting('guqu')) G.visitors.push({ id: 'guqu', since: G.day });
    if (Legends.roomOf('guqu') >= 0) return;
    const i = Legends.freeRoom();
    if (i >= 0) { G.rooms[i].occ = 'L:guqu'; G.rooms[i].dirty = false; return; }
    const j = Legends.leavingRoom();
    if (j >= 0) G.rooms[j].hold = 'L:guqu';
  } });
(function () {
  const B = ENEMIES.luanbird;
  if (B && B.reward) {
    const r0 = B.reward;
    B.reward = function () {
      const out = r0.apply(this, arguments);
      if (typeof Legends !== 'undefined' && G && !G.companions.guqu) Legends.schedule('guqu');
      if (Array.isArray(out)) out.splice(Math.max(0, out.length - 1), 0, '瑤闕的屋頂上，好像有人抱著琵琶，朝你們深深鞠了一躬。');
      return out;
    };
  } else if (B) {
    B.reward = function () { if (typeof Legends !== 'undefined' && G && !G.companions.guqu) Legends.schedule('guqu'); return ['瑤闕的屋頂上，好像有人抱著琵琶，朝你們深深鞠了一躬。']; };
  }
  if (typeof BOSS_LOOT !== 'undefined') { const l0 = BOSS_LOOT.luanbird; BOSS_LOOT.luanbird = () => [...(l0 ? l0() : []), '隔天早上：九霄樂師上門']; }
  const t0 = Layers.below('Legends.talk', 'stage', Legends);
  Layers.add('Legends.talk', 'stage', function (id) { const had = !!G.companions[id]; const out = t0.call(Legends, id); if (id === 'guqu' && !had && G.companions.guqu) { G.companions.guqu.aff = Math.max(G.companions.guqu.aff, 45); if (G.innLevel >= SHOW.lv && State.jobCount('perform') < State.jobMax('perform')) G.companions.guqu.job = 'perform'; } return out; }, Legends);
})();
QUESTS.push({
  id: 'c3_gq', kind: 'side', name: '九霄樂師・顧曲', cast: [], c3: true, reward: '三周目傳說表演夥伴「顧曲」',
  teaser: '（三周目限定）瑤闕的黃昏，是有人彈出來的。',
  desc: '流霞仙島的深處，有一座永遠停在黃昏的瑤闕。每天傍晚，那裡都會響起同一首琵琶曲。',
  started: () => ((typeof Heaven === 'undefined' || Heaven.n() >= 3) && ((G.dungeon.reach || {}).xia || 0) >= 3) || !!G.companions.guqu,
  result: () => G.companions.guqu ? '加入' : null,
  steps: [
    { text: '打倒「瑤闕」底層的九霄鸞鳥', done: () => Story.boss('luanbird') || !!G.companions.guqu, hint: '三周目：夜間祕境「流霞仙島」第 6 層「瑤闕正殿」' },
    { text: '等待樂師上門', done: () => Legends.visiting('guqu') || !!G.companions.guqu, hint: '打倒鸞鳥的隔天早上；客棧要有空房' },
    { text: '邀請顧曲加入', done: () => !!G.companions.guqu, hint: '晚上找他交談；客棧要升到第四級「大客棧」' },
  ],
});
QUEST.c3_gq = QUESTS[QUESTS.length - 1];
if (typeof SIDE_VEIL !== 'undefined') Object.assign(SIDE_VEIL, {
  c3_gq: ['瑤闕上那隻鳥，每天黃昏都要聽同一首曲子。', '曲子停了的那個早上，會有琵琶聲來敲門。', '他想要一個能坐下來彈琵琶的地方。'],
});
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(LEGENDS, ROMANCE, BOND_EVENTS);

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  if (UI.renderTop) { const rt0 = Layers.below('UI.renderTop', 'stage', UI); Layers.add('UI.renderTop', 'stage', function () { Stage.ensure(); return rt0.apply(this, arguments); }, UI); }
  // 一鍵排班：表演系的人有空位就去表演（不會讓顧店人手變少）
  if (UI.autoJobs) {
    const aj0 = Layers.below('UI.autoJobs', 'stage', UI);
    Layers.add('UI.autoJobs', 'stage', function () {
      const out = aj0.apply(this, arguments);
      if (Stage.on()) for (const id of State.joined()) {
        if (!Stage.can(id) || !State.available(id) || G.companions[id].job === 'perform') continue;
        if (State.jobCount('perform') >= State.jobMax('perform')) break;
        const j0 = G.companions[id].job; G.companions[id].job = 'perform';
        if (State.staffShort()) G.companions[id].job = j0;
      }
      if (UI.renderTabBody) UI.renderTabBody();
      return out;
    }, UI);
  }
});
