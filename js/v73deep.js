// ============================================================
//  v73 三周目的隱藏頭目（深層）要怎麼去（2026-12-13，說明見 docs/v73-三周目隱藏王開啟.md）
//  ・十座祕境的深層，原本三周目走到王房那一層就能往下走
//  ・現在要兩件事都做到，往下的路才會開
//      一、聽過那個深層的傳聞（住客夜談、夜市、田地翻土，和其他祕境傳聞同一套）
//      二、這一輪打倒了前一個王房的頭目（深層的上一層）
//  ・還沒聽過傳聞時，深層的名字是「？？？」；聽過以後才看得到名字
//  ・這一輪已經下去過、或已經打倒深層頭目的舊存檔，照舊開著
//  ・雲海天闕照原本的條件（傳聞、三隻深層頭目、名聲）
//  （載入順序：… → heaven → … → v72boss → v73deep）
// ============================================================

const DEEP73 = {
  // 每個深層的傳聞
  RUMOR: {
    quarry: 'r_deep_quarry', tomb: 'r_deep_tomb', fox: 'r_deep_fox', mech: 'r_deep_mech', sword: 'r_deep_sword',
    star: 'r_deep_star', hulao: 'r_deep_hulao', xia: 'r_deep_xia', guixu: 'r_deep_guixu', jing: 'r_deep_jing',
  },
  // 前一個王房的頭目（深層的上一層）
  GUARD: {
    quarry: 'lavagolem', tomb: 'zombieking', fox: 'blackfox', mech: 'colossus', sword: 'swordsoul',
    star: 'skywolf', hulao: 'halberdsoul', xia: 'xiadragon', guixu: 'guiao', jing: 'qianhui',
  },
  // 聽過傳聞、打倒王房頭目時，戰鬥結束後的那一句
  OPEN: {
    quarry: '熔岩石魔倒下的地方，岩漿慢慢退開，露出一條往下的石縫。底下傳來一下一下的聲音，像心跳。',
    tomb: '殭屍王的棺材翻倒在一邊，底下露出往下的石階，隱約聽得到水聲。',
    fox: '祭壇後面的雪地上，多了一條雪白的小路。',
    mech: '偃甲巨像倒下時壓開了工坊的地板，底下傳來齒輪轉動的聲音。',
    sword: '劍心崖的裂縫裡吹上來一陣冷風，斷劍的嗡鳴聲從底下傳上來。',
    star: '天狼星獸退開以後，台頂出現了一道往上的石階，一直通到星星裡。',
    hulao: '白門樓的後門開了，外面是一片古戰場，遠處有一面破鼓在響。',
    xia: '流霞蛟王沉下去以後，瑤池的水靜了下來，倒影裡的宮闕看得清清楚楚。',
    guixu: '玄溟巨鰲離開了漩渦口，海水往下一沉，露出一條通往海眼深處的路。',
    jing: '千悔魘散去以後，巨鏡的鏡面變得像水一樣，伸手就能穿過去。',
  },
  NAME_HIDDEN: '？？？',
  DESC_HIDDEN: '再往下的地方，什麼也看不清楚。',
  WHY_UNHEARD: '再往下只有一片漆黑，看不出還有路。',
  WHY_GUARD: '傳聞裡說的路就在這下面，可是這一層的主人還守著。',
  c3() { return typeof Heaven !== 'undefined' ? Heaven.n() >= 3 : ((typeof G !== 'undefined' && G && G.cycle) || 1) >= 3; },
  rids() { return Object.values(DEEP73.RUMOR); },
  heard(a) { return typeof Secrets !== 'undefined' && typeof G !== 'undefined' && !!G && Secrets.heard(DEEP73.RUMOR[a]); },
  idx(a) { const A = DUNGEONS[a]; return A && A.floors && typeof DEEP !== 'undefined' ? A.floors.indexOf(DEEP[a]) : -1; },
  // 這一輪已經下去過，或已經打倒深層頭目（舊存檔照舊開著）
  been(a) {
    if (typeof G === 'undefined' || !G || !G.dungeon) return false;
    const B = G.dungeon.bosses || {}, i = DEEP73.idx(a);
    return !!(B[DEEP_BOSS[a]] || (i >= 0 && ((G.dungeon.reach || {})[a] || 0) > i));
  },
  open(a) {
    if (!DEEP73.RUMOR[a] || typeof G === 'undefined' || !G || !G.dungeon || !DEEP73.c3()) return false;
    if (DEEP73.been(a)) return true;
    return DEEP73.heard(a) && !!(G.dungeon.bosses || {})[DEEP73.GUARD[a]];
  },
  why(a) { return DEEP73.heard(a) ? DEEP73.WHY_GUARD : DEEP73.WHY_UNHEARD; },
  realName(a) { return DEEP73.base[a] ? DEEP73.base[a].name : ''; },
  base: {},
  // 剛開的深層：每一輪只說一次（fromBoss：打倒王房頭目當下說的那一句）
  note(a, fromBoss) {
    if (!DEEP73.open(a)) return null;
    G.story = G.story || {}; G.story.mapOpen = G.story.mapOpen || {};
    const key = 'deep:' + a;
    if (G.story.mapOpen[key] != null) return null;
    G.story.mapOpen[key] = G.day;
    if (DEEP73.been(a)) return null;   // 已經下去過的不用再說
    const nm = `「${DEEP73.realName(a)}」`;
    return fromBoss ? `${DEEP73.OPEN[a]}（往下的路開了：${nm}）` : `${DUNGEONS[a].name}往下的路開了：${nm}`;
  },
};

// ---------- 傳聞 ----------
// month：三周目最早幾月會聽到（一個月 10 天）｜src：住客夜談、夜市（田地翻土也算夜市）
Object.assign(MAP_RUMORS, {
  r_deep_quarry: { month: 1, c3: true, src: ['lodger', 'market'], text: '後山礦坑的老礦工說，熔岩深淵底下還有一層「地心熔爐」。他年輕的時候趴在深淵邊上，聽過地底傳來一下一下的聲音，像心跳。可是熔岩石魔一直守在深淵口，到現在也沒有人下去過。' },
  r_deep_tomb: { month: 1, c3: true, src: ['lodger', 'market'], text: '一個抬棺的腳夫說，荒山古墓的將軍墳堂底下有一條地下河，河邊停著一艘掛青燈的渡船，老一輩叫那裡「黃泉渡口」。往下的石階就壓在殭屍王的棺材底下，牠不倒，誰也下不去。' },
  r_deep_fox: { month: 2, c3: true, src: ['lodger', 'market'], text: '山裡的獵戶說，青丘祭壇後面有一條雪白的小路，通往終年下雪的「千狐雪境」。那條路平常看不見，只有玄尾妖狐不在祭壇上的時候才會露出來。' },
  r_deep_mech: { month: 2, c3: true, src: ['lodger', 'market'], text: '鎮上修鐘的師傅說，他在偃師地宮的工坊裡貼著地板聽過齒輪轉動的聲音，底下應該還有一層，偃師的手記裡叫它「天樞機巢」。入口的機關門歸偃甲巨像看守，巨像不倒，門就不會開。' },
  r_deep_sword: { month: 3, c3: true, src: ['lodger', 'market'], text: '一個斷了劍的劍客說，孤峰劍冢的劍心崖有一道裂縫，底下是「斷劍天淵」，天下斷掉的劍最後都落到那裡。他想下去找自己的劍，可是無名劍魄守在崖邊，他連靠近都做不到。' },
  r_deep_star: { month: 3, c3: true, src: ['lodger', 'market'], text: '看星象的老先生說，摘星台頂上還有一段路，通到天河邊的「天河斷岸」，流星就是從那裡掉下來的。天狼星獸守在台頂，只有把牠打退的人，才看得見往上的石階。' },
  r_deep_hulao: { month: 4, c3: true, src: ['lodger', 'market'], text: '北原來的牧馬人說，白門樓背後是一片古戰場，叫「萬骨古陣」，夜裡常聽見破鼓自己響。只是畫戟戰魂守在樓上，沒有人能從白門樓走過去。' },
  r_deep_xia: { month: 4, c3: true, src: ['lodger', 'market'], text: '跑船的人說，流霞仙島的瑤池倒映著一座雲上的宮闕，踩著倒影就能走進「九霄瑤闕」。可是池邊盤著流霞蛟王，倒影只有在牠沉下去以後才看得清楚。' },
  r_deep_guixu: { month: 5, c3: true, src: ['lodger', 'market'], text: '老漁夫說，歸墟海眼的燈塔底下，漩渦的最深處叫「海眼之底」，那裡的海水重得像鐵。玄溟巨鰲一直伏在漩渦口，牠一動，整片海就跟著轉，沒有船能靠近。' },
  r_deep_jing: { month: 5, c3: true, src: ['lodger', 'market'], text: '一個雲遊的僧人說，鏡淵千悔之間那面巨鏡後面還有地方，叫「無鏡之境」，在那裡連自己的影子都看不見。只是千悔魘守在鏡子前面，想過去的人都被困在自己的後悔裡。' },
});
if (MAP_RUMORS.r_yunque) MAP_RUMORS.r_yunque.c3 = true;

(function () {
  if (typeof Secrets === 'undefined' || typeof DEEP === 'undefined') return;

  // 三周目以前聽不到深層的傳聞
  const hear0 = Secrets.hear;
  Secrets.hear = function (rid) {
    if (MAP_RUMORS[rid] && MAP_RUMORS[rid].c3 && !DEEP73.c3()) return null;
    return hear0.call(this, rid);
  };
  const give0 = Secrets.giveRumor;
  Secrets.giveRumor = function (src) {
    if (typeof G === 'undefined' || !G || DEEP73.c3()) return give0.call(this, src);
    G.mapRumors = G.mapRumors || {};
    const tmp = DEEP73.rids().filter(k => !G.mapRumors[k]);
    tmp.forEach(k => { G.mapRumors[k] = -1; });
    try { return give0.call(this, src); } finally { tmp.forEach(k => { delete G.mapRumors[k]; }); }
  };

  // 深層和深層頭目地盤（v39dish 接在深層後面的那一層）的名字、介紹：聽過傳聞或已經開了才看得到
  const hide = (a, f) => {
    if (!f || f._v73) return null;
    f._v73 = true;
    const B = { name: f.name, desc: f.desc };
    const shown = () => DEEP73.heard(a) || DEEP73.open(a);
    Object.defineProperty(f, 'name', { get() { return shown() ? B.name : DEEP73.NAME_HIDDEN; }, set(v) { B.name = v; }, enumerable: true, configurable: true });
    Object.defineProperty(f, 'desc', { get() { return shown() ? B.desc : DEEP73.DESC_HIDDEN; }, set(v) { B.desc = v; }, enumerable: true, configurable: true });
    return B;
  };
  const fid = {};   // 樓層 id → 樓層
  for (const a in DEEP73.RUMOR) {
    const B = hide(a, DEEP[a]); if (B) DEEP73.base[a] = B;
    const lair = typeof Dish39 !== 'undefined' && Dish39.DEEPL ? Dish39.DEEPL[a] : null;
    hide(a, lair);
    for (const f of [DEEP[a], lair]) if (f && f.id) fid[f.id] = f;
  }

  // 圖鑑的出沒地點會把樓層名字存起來：深層的名字照現在的樣子重新填
  if (typeof Bestiary !== 'undefined' && Bestiary.where) {
    const wh0 = Bestiary.where;
    Bestiary.where = function () {
      const L = wh0.apply(this, arguments) || [];
      return L.map(w => w && fid[w.floor] ? Object.assign({}, w, { name: fid[w.floor].name }) : w);
    };
  }

  // 往下走：深層還沒開就擋住
  if (typeof Explore !== 'undefined' && Explore.deeperState) {
    const ds0 = Explore.deeperState;
    Explore.deeperState = function (r = Explore.run) {
      if (typeof Heaven !== 'undefined') Heaven.sync();
      const a = r && r.areaId, next = r && r.area && r.area.floors ? r.area.floors[r.fi + 1] : null;
      if (next && a && !r.arena && DEEP[a] === next && !DEEP73.open(a)) {
        return { ok: false, why: DEEP73.why(a), cost: Explore.moveCost(next, r), next };
      }
      return ds0.apply(this, arguments);
    };
  }

  // 打倒王房頭目：聽過傳聞的話，當下就說路開了
  for (const a in DEEP73.GUARD) {
    const id = DEEP73.GUARD[a], e = ENEMIES[id];
    if (!e || e._v73) continue;
    e._v73 = true;
    const r0 = e.reward;
    e.reward = function (x) {
      const L = r0 ? (r0.apply(this, arguments) || []) : [];
      const t = DEEP73.note(a, true);
      return t ? [...L, t] : L;
    };
  }

  // 先打倒頭目、後聽到傳聞：下一次解鎖提示時說路開了
  if (typeof Story !== 'undefined' && Story.unlockNotes) {
    const un0 = Story.unlockNotes;
    Story.unlockNotes = function () {
      const out = un0.apply(this, arguments) || [];
      if (typeof G === 'undefined' || !G || !DEEP73.c3()) return out;
      for (const a in DEEP73.GUARD) {
        const t = DEEP73.note(a, false);
        if (!t) continue;
        out.push({ kind: 'map', text: t });
        if (typeof Journal !== 'undefined' && Journal.add) Journal.add('📜', t);
      }
      return out;
    };
  }
})();
