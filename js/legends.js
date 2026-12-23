// 用途：祕境傳聞、地圖與四位傳說夥伴入夥
// ============================================================
//  雲來客棧 — 祕境與傳說夥伴（v6）
//  隱藏地圖要先聽到傳聞才知道解鎖條件；四位傳說夥伴要走完一連串任務才會加入
//  （載入順序：… → story → skills → legends → ui → main）
// ============================================================

// ---------------- 傳聞 ----------------
// month：最早幾月會聽到｜src：從哪裡聽到（lodger 住客、market 夜市、story 劇情）
const MAP_RUMORS = {
  r_fox:   { month: 4, src: ['fire'], text: '赤焰谷的採椒人說，最近又看到小狐狸成群跑進谷裡，叼了火鳳椒就往鎮北的林子跑。老人家說牠們是去點石燈籠的，到了五月，林子裡那條小徑會一盞一盞亮起來，走到盡頭就是狐仙的「青丘祭壇」。只是狐仙只放有名氣的人進去。' },   // v159：只從赤焰谷採集帶回來（Secrets.onExpedition），住客、夜市不再講
  r_cave:  { month: 3, src: ['lodger'], text: '雲霧嶺背面有座「仙人洞府」，古仙人留下的靈藥長滿了洞口。不過守洞的仙鶴很挑人，只讓名聲遠播的客棧派人進去。' },
  r_isle:  { month: 3, src: ['lodger', 'market'], text: '東海外有座霧中小島，人稱「蓬萊外島」，島上的金鯉一年四季都肥。據說只有拿著舊海圖的人才找得到航路。有人在桃溪河撿過漂來的海圖瓶。' },
  r_mech:  { month: 5, src: ['lodger', 'market'], text: '三百年前有位偃師在後山底下蓋了一座地宮，做出來的機關人會自己炒菜。' },
  r_sword: { month: 6, src: ['lodger', 'market'], text: '雲霧嶺最深處，有一座插滿古劍的「孤峰劍冢」。傳說有位白髮劍仙，三百年來一直待在山上。' },   // v161：多一句白髮劍仙
  r_lubu:  { month: 6, src: ['lodger', 'market'], text: '北邊的「北原古道」上，常有人看見一匹赤紅色的野馬，跑起來像一團火。古道盡頭是座廢棄的古關，牧馬人說關裡夜夜有人在練戟。' },
  r_star:  { month: 7, src: ['lodger', 'market'], text: '前些日子有顆流星落在雪頂峰後頭，雲霧散開，露出了一座「摘星台」。看星象的人說，從那天起，北斗斗柄最末那顆星就時亮時暗。' },
};

// ---------------- 隱藏地圖與解鎖條件 ----------------
const SECRETS = {
  area: {
    fox:   { rumor: 'r_fox',   conds: [{ text: '五月以後', ok: () => State.month() >= 5 }, { text: '名聲 1200', ok: () => G.rep >= 1200 }] },   // v159（作者 2026-12-20）：五月起、派人去赤焰谷採集帶回傳聞，名聲照舊要 1200
    mech:  { rumor: 'r_mech',  conds: [{ text: '取得「偃師機關圖」（夜間探索・水晶石窟）', ok: () => !!G.dungeon.flags.mapMech }] },
    sword: { rumor: 'r_sword', conds: [{ text: '取得「劍冢殘圖」（派夥伴到雲霧嶺採集）', ok: () => !!G.dungeon.flags.mapSword }, { text: '名聲 2600', ok: () => G.rep >= 2600 }] },
    star:  { rumor: 'r_star',  conds: [{ text: '取得「星圖」（派夥伴到雪頂峰採集）', ok: () => !!G.dungeon.flags.mapStar }, { text: '名聲 3200', ok: () => G.rep >= 3200 }] },
    hulao: { rumor: 'r_lubu',  conds: [{ text: '取得「虎牢關圖」（派夥伴到北原古道採集）', ok: () => !!G.dungeon.flags.mapHulao }, { text: '名聲 3800', ok: () => G.rep >= 3800 }] },
  },
  loc: {
    cave:  { rumor: 'r_cave',  conds: [{ text: '名聲 1200', ok: () => G.rep >= 1200 }] },
    isle:  { rumor: 'r_isle',  conds: [{ text: '取得「舊海圖」（夜間探索・桃溪河畔）', ok: () => !!G.dungeon.flags.mapIsle }, { text: '名聲 1000', ok: () => G.rep >= 1000 }] },
    north: { rumor: 'r_lubu',  conds: [{ text: '六月以後', ok: () => State.month() >= 6 }, { text: '名聲 1500', ok: () => G.rep >= 1500 }] },
  },
};
// 白天外出可能帶回的地圖：{ 採集地: { 需要的傳聞, 旗標, 名稱 } }
const LOC_MAPS = {
  mist:  { rumor: 'r_sword', flag: 'mapSword', name: '劍冢殘圖' },
  snow:  { rumor: 'r_star',  flag: 'mapStar',  name: '星圖' },
  north: { rumor: 'r_lubu',  flag: 'mapHulao', name: '虎牢關圖' },
};

const Secrets = {
  heard(rid) { return !!(G.mapRumors && G.mapRumors[rid]); },
  // v138：聽到傳聞的隔天以後（hear 記的本來就是聽到那天 +1），才找得到地圖
  heardBefore(rid) { const d = G.mapRumors && G.mapRumors[rid]; return !!d && (!Number.isFinite(d) || G.day >= d); },
  hear(rid) {
    if (!MAP_RUMORS[rid] || Secrets.heard(rid)) return null;
    G.mapRumors[rid] = G.day + 1;
    G.story.news = (G.story.news || 0) + 1;
    return MAP_RUMORS[rid].text;
  },
  def(kind, id) { return SECRETS[kind][id]; },
  name(kind, id) { return kind === 'area' ? DUNGEONS[id].name : LOCATIONS.find(l => l.id === id).name; },
  check(kind, id) {
    const d = Secrets.def(kind, id);
    if (!d) return { ok: true };
    if (!Secrets.heard(d.rumor)) return { ok: false, hidden: true, why: '？？？' };
    const miss = d.conds.find(c => !c.ok());
    return miss ? { ok: false, why: Secrets.vague(miss) } : { ok: true };
  },
  // v23：還沒達成的條件只給隱晦的說法
  vague(c) {
    const t = c.text || '';
    if (/名聲/.test(t)) return '名聲還不夠響亮';
    if (/月以後|月起/.test(t)) return '時候未到';
    const m = t.match(/「([^」]+)」/);
    if (/^取得/.test(t) && m) return `似乎少了「${m[1]}」`;
    if (/加入/.test(t)) return '似乎在等某個人';
    return '？？？';
  },
  // 還沒解鎖的隱藏地圖：聽到傳聞前全是「？？？」，聽到後條件才會亮起
  lockedHTML(kind, id, floors) {
    const d = Secrets.def(kind, id), heard = Secrets.heard(d.rumor);
    const conds = heard
      ? d.conds.map(c => `<li class="${c.ok() ? 'ok' : ''}">${c.ok() ? '✓ ' + c.text : '○ ' + Secrets.vague(c)}</li>`).join('')
      : d.conds.map(() => '<li>○ ？？？</li>').join('');
    const name = heard ? Secrets.name(kind, id) : '？？？';
    const desc = heard ? (kind === 'area' ? DUNGEONS[id].desc : LOCATIONS.find(l => l.id === id).desc) : '從沒聽說過的地方。也許哪天，會有人提起它……';
    const icon = heard ? iconImg(kind === 'area' ? DUNGEONS[id].icon : 'question', 32) : iconImg('question', 32);
    const body = `${icon}<div><b>${name}</b><span class="ex-chip sec">祕境</span><small>${desc}</small>
      <div class="sub">${heard && kind === 'area' ? `共 ${floors} 層・` : ''}解鎖條件：</div><ul class="sec-conds">${conds}</ul></div>`;
    return kind === 'area' ? `<div class="spot locked secret ${heard ? '' : 'unknown'}">${body}</div>` : `<div class="loc locked secret ${heard ? '' : 'unknown'}"><div class="loc-main sec-main">${body}</div></div>`;
  },
  // 住客、夜市給的傳聞：優先給祕境傳聞
  giveRumor(src) {
    const m = State.month();
    const pool = Object.keys(MAP_RUMORS).filter(k => !Secrets.heard(k) && MAP_RUMORS[k].src.includes(src) && m >= MAP_RUMORS[k].month);
    if (!pool.length) return null;
    const k = pool[0];
    Secrets.hear(k);
    return MAP_RUMORS[k].text;
  },
  // 白天外出帶回地圖
  onExpedition(who, loc, power) {
    // v159：第一次從赤焰谷回來，帶回狐仙古林的傳聞
    if (loc.id === 'fire' && Secrets.hear('r_fox')) return ['傳聞「狐仙古林」'];
    const mp = LOC_MAPS[loc.id];
    if (!mp || G.dungeon.flags[mp.flag] || !Secrets.heardBefore(mp.rumor)) return [];
    if (power < loc.req && Math.random() < 0.5) return [];
    G.dungeon.flags[mp.flag] = true;
    G.story.news = (G.story.news || 0) + 1;
    return [`祕境線索「${mp.name}」`];
  },
  // 剛滿足條件的祕境（給解鎖提示用）
  // v127（2026-12-17 使用者要求）：傳聞聽到了、那時候還沒開的，記在 G.story.mapWait；之後開了就標 early，提示改說「祕境「○○」開放了！」。
  //   荒山古墓不在 SECRETS 裡（二月或聽到鬼故事就開），也在這裡補；同名的（流霞仙島的祕境和採集地）只列一次
  newlyOpen() {
    Mine170.sync();   // v170：姜鐵兒在客棧，西嶺礦場的傳聞就算聽過了（inn-06 的 Mine170；舊存檔也在這裡補）
    G.story.mapOpen = G.story.mapOpen || {};
    G.story.mapWait = G.story.mapWait || {};
    const out = [], names = new Set();
    for (const kind of ['area', 'loc']) for (const id in SECRETS[kind]) {
      const key = kind + ':' + id;
      if (G.story.mapOpen[key] != null) continue;
      const c = Secrets.check(kind, id) || {};
      if (c.ok) {
        G.story.mapOpen[key] = G.day;
        const name = Secrets.name(kind, id);
        if (names.has(name)) continue;
        names.add(name);
        out.push({ kind, id, name, early: G.story.mapWait[key] != null });
      } else if (!c.hidden && G.story.mapWait[key] == null) G.story.mapWait[key] = G.day;
    }
    if (G.story.mapOpen['area:tomb'] == null && typeof Explore !== 'undefined' && DUNGEONS.tomb) {
      let u = null;
      try { u = Explore.unlocked('tomb'); } catch (e) { u = null; }
      if (u && u.ok) {
        G.story.mapOpen['area:tomb'] = G.day;
        if (!(((G.dungeon && G.dungeon.reach) || {}).tomb > 0)) out.push({ kind: 'area', id: 'tomb', name: DUNGEONS.tomb.name });   // 舊存檔已經去過的不跳
      }
    }
    return out;
  },
  items() {
    const f = G.dungeon.flags, out = [];
    for (const [k, n] of [['mapMech', '偃師機關圖'], ['mapSword', '劍冢殘圖'], ['mapStar', '星圖'], ['mapHulao', '虎牢關圖'], ['mapIsle', '舊海圖'], ['mechCore', '偃甲心核'], ['swordRelic', '無名斷劍'], ['starStone', '瑤光星石'], ['halberd', '方天畫戟']]) if (f[k]) out.push(n);
    return out;
  },
};

// 狐仙古林、仙人洞府改成要聽過傳聞才知道怎麼去
DUNGEONS.fox.secret = true;
LOCATIONS.find(l => l.id === 'cave').secret = true;
// 胡九娘來到客棧時，會順口提起青丘祭壇
(function () {
  const ev = STORY_DAYS.find(e => e.id === 'm3_start');
  if (!ev) return;
  const now0 = ev.now;
  // v159：她只提起小徑和燈籠，怎麼去要等夥伴從赤焰谷帶回傳聞（不再直接聽到傳聞）
  const lines0 = ev.lines;
  // v157（2026-12-19 使用者回報：她上樓以後又從門口走進來說這句）：這句放在她轉身上樓之前，上樓以後就不再說話
  ev.lines = function () {
    const L = lines0.apply(this, arguments).slice();
    const say = ['jiu', '對了，小掌櫃，鎮北林子裡有一條石燈籠小徑，走到盡頭就是青丘。那些燈籠，以前是小狐狸們從赤焰谷叼火鳳椒回來點的。這幾年燈都沒亮過，也不知道今年會不會亮。'];
    const up = L.findIndex((l) => l && l[0] === 'narr' && /她轉身往樓上走/.test(l[1]));
    if (up >= 0) L.splice(up, 0, say); else L.push(say);
    return L;
  };
})();

// ---------------- 新的白天採集地 ----------------
LOCATIONS.push(
  { id: 'north', name: '北原古道', days: 3, req: 60, month: 1, secret: true, desc: '北方的古驛道，荒草連天，常有野馬奔過。古道盡頭是一座廢棄的古關。',
    loot: [['beef', 2, 4, 1], ['lamb', 2, 4, 0.8], ['cumin', 1, 3, 0.5], ['pepper', 1, 2, 0.4]], tools: ['windboots', 'cloudboots'], toolChance: 0.15 },
  { id: 'isle', name: '蓬萊外島', days: 4, req: 55, month: 1, secret: true, desc: '東海霧中的小島，金鯉與螃蟹又大又肥，島上還有一口靈泉。',
    loot: [['goldcarp', 1, 2, 0.6], ['crab', 2, 4, 0.9], ['spring', 1, 2, 0.6], ['lotus', 1, 2, 0.4]], tools: ['jadesteamer', 'dustpearl', 'spiritsoil'], toolChance: 0.22 },
);

// ---------------- 祕境的妖物 ----------------
Object.assign(ENEMIES, {
  // 偃師地宮
  cograt:     { name: '機關鼠',   spr: 'rat',    L: 53, tags: ['stone'], def: 1.2, pal: { o: '#1a1410', a: '#a07840', b: '#6a4a28', e: '#40e0f0', w: '#d8c8a0' } },
  puppet:     { name: '偃甲傀儡', spr: 'soldier', L: 58, tags: ['stone'], def: 1.3, pal: { o: '#1a1208', a: '#a0784a', b: '#7a5830', c: '#d0a050', e: '#40e0f0', y: '#c8b090' } },
  mechbird:   { name: '機關木鳶', spr: 'bird',   L: 63, tags: ['stone'], pal: { o: '#1a1008', a: '#8a6a40', b: '#5a4028', c: '#c8a060', e: '#40e0f0', w: '#e8d8b0', y: '#f0b030' } },
  colossus:   { name: '偃甲巨像', spr: 'golem',  L: 78, tags: ['stone'], boss: true, mech: 'plate', def: 1.2, hp: 1.5, atk: 1.25, pal: { o: '#140c04', a: '#8a6a3a', b: '#5a4020', c: '#40e0f0', e: '#80ffff' },
    reward: (x) => { x.flag('mechCore', true); x.stone(40); x.rep(80); Legends.schedule('xiefu'); x.potion('pill', 2);
      return ['偃甲巨像的齒輪一個接一個停了下來，胸口的艙門「喀」地彈開。', '裡面躺著一顆還在微微發光的青色晶核，是「偃甲心核」。', '你把它收進懷裡。它溫溫的，像在跳動。', '（獲得「偃甲心核」、石材 +40、名聲 +80、回春丹 ×2）']; } },
  // 孤峰劍冢
  swordwisp:  { name: '劍魂',     spr: 'wisp',   L: 68, tags: ['spirit'], atk: 1.1, pal: { o: '#0a1420', a: '#a0c8f0', c: '#f0f8ff', e: '#0a1420', w: '#ffffff' } },
  swordghost: { name: '劍客亡魂', spr: 'ghost',  L: 78, tags: ['spirit'], pal: { o: '#0a0c18', h: '#2a3048', w: '#e0e8f8', e: '#60a0ff', r: '#3a5a9a', a: '#c8d0e8', b: '#98a8c8' } },
  swordslave: { name: '劍奴',     spr: 'skeleton', L: 84, tags: ['undead'], atk: 1.1, pal: { o: '#10141a', w: '#d8e0e8', e: '#60c0ff' } },
  swordsoul:  { name: '無名劍魄', spr: 'soldier', L: 94, tags: ['spirit'], boss: true, mech: 'reflect', atk: 1.1, pal: { o: '#0a0e18', a: '#c8d8f0', b: '#8aa0c8', c: '#f0f8ff', e: '#80c0ff', y: '#e0e8f8' },
    reward: (x) => { x.flag('swordRelic', true); x.rep(100); Legends.schedule('yan'); x.potion('pill', 2);
      return ['劍魄化作千萬點白光，落回崖上那柄巨劍之中。', '巨劍「錚」的一聲斷成兩截，斷口處，一柄沒有名字的短劍靜靜躺著。', '劍身上刻著一行小字：「劍在人在，劍歸人歸」。', '崖邊的積雪上有一行很淺的腳印，從崖頂一路往下，走進了劍冢深處。看起來，這裡一直有人在守著。', '（獲得「無名斷劍」、名聲 +100、回春丹 ×2）']; } },
  // 摘星台
  starfox:    { name: '星狐',     spr: 'fox',    L: 68, tags: ['spirit', 'beast'], pal: { o: '#0a0820', a: '#7a8aff', e: '#fff080', w: '#e0e8ff' } },
  jaderabbit: { name: '玉兔精',   spr: 'rat',    L: 73, tags: ['beast', 'spirit'], drop: ['osmanthus', 0.3], pal: { o: '#3a3a50', a: '#f0f0ff', b: '#c8c8e0', e: '#ff6080', w: '#ffffff' } },
  meteorgolem:{ name: '隕石傀儡', spr: 'golem',  L: 78, tags: ['stone', 'fire'], def: 1.3, pal: { o: '#100808', a: '#4a3a3a', b: '#2a2020', c: '#ff9040', e: '#ffe080' } },
  skywolf:    { name: '天狼星獸', spr: 'dog',    L: 94, tags: ['beast', 'spirit'], boss: true, mech: 'double', atk: 1.24, hp: 1.2, pal: { o: '#06061a', a: '#3a4a9a', b: '#22306a', e: '#f0f0ff', w: '#a0c0ff' },
    reward: (x) => { x.flag('starStone', true); x.rep(100); Legends.schedule('yaoguang'); x.potion('elixir', 1);
      return ['天狼星獸仰天長嘯，化作一道銀光，飛回了夜空。', '摘星台的正中央，留下一顆淡藍色的石頭，裡面像裝著一整片星空。', '渾天儀上嵌著北斗七星，斗柄最末端那一顆的位置是空的，凹槽的大小，跟這顆石頭差不多。', '這是「瑤光星石」。拿起它的那一刻，北斗七星裡好像有一顆暗了一下。', '（獲得「瑤光星石」、名聲 +100、九轉還魂丹 ×1）']; } },
  // 虎牢古關
  oldsoldier: { name: '古戰場亡兵', spr: 'skeleton', L: 84, tags: ['undead'], pal: { o: '#1a1408', w: '#e0d0a8', e: '#ff4020' } },
  warhorse:   { name: '赤色戰馬魂', spr: 'dog',    L: 89, tags: ['undead', 'beast'], hp: 1.2, pal: { o: '#1a0808', a: '#8a2a1a', b: '#5a1a10', e: '#ffd040', w: '#f0c0a0' } },
  banneret:   { name: '旗手亡魂', spr: 'soldier', L: 94, tags: ['undead'], def: 1.2, pal: { o: '#140a08', a: '#7a3a2a', b: '#5a2a1a', c: '#d0a040', e: '#ff4020', y: '#c8a888' } },
  halberdsoul:{ name: '畫戟戰魂', spr: 'soldier', L: 109, tags: ['spirit'], boss: true, mech: 'enrage', atk: 1.15, hp: 1.1, pal: { o: '#140404', a: '#b02a1a', b: '#7a1a10', c: '#f0c040', e: '#ff2020', y: '#ffd880' },
    reward: (x) => { x.flag('halberd', true); x.rep(120); Legends.schedule('lubu'); x.potion('elixir', 1);
      return ['戰魂舉起長戟，對著北方行了一個軍禮，然後慢慢散成了紅色的霧。', '城樓上只剩一柄長戟斜插在地上，戟頭雕著月牙，戟桿上纏著褪色的紅纓。', '你使盡吃奶的力氣才把它拔起來。這東西少說有八十斤……', '（獲得「方天畫戟」、名聲 +120、九轉還魂丹 ×1）']; } },
});

// ---------------- 祕境地圖 ----------------
Object.assign(DUNGEONS, {
  mech: { name: '偃師地宮', icon: 'scroll', secret: true, gain: '石材、道具、機關零件', desc: '後山礦坑底下，三百年前偃師蓋的地宮。齒輪聲日夜不停，機關人還在巡邏。', floors: [
    { id: 'y1', name: '機關迴廊', lv: 53, cost: 22, nodes: 3, desc: '銅牆上嵌滿大大小小的齒輪，每走一步，腳下的石板就「喀」地陷下半寸。',
      loot: [{ k: 'stone', p: 1, n: [4, 8] }, { k: 'money', p: 0.3, n: [30, 80] }, { k: 'tool', p: 0.05 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
      enemies: ['cograt', 'puppet'], special: { 2: 'y_blueprint' } },
    { id: 'y2', name: '齒輪大殿', lv: 63, cost: 26, nodes: 3, desc: '巨大的齒輪從天花板垂下，帶著整座大殿慢慢轉動，兩排銅人分立左右。',
      loot: [{ k: 'stone', p: 1, n: [6, 10] }, { k: 'tool', p: 0.07 }, { k: 'curio', id: 'bronze', p: 0.15 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 2] }],
      enemies: ['puppet', 'mechbird'], special: { 3: 'y_gearlock' } },
    { id: 'y3', name: '偃師工坊', lv: 73, cost: 30, nodes: 3, desc: '堆滿圖紙與零件的工坊，工作台上躺著做到一半的機關人，爐火竟然還燒著。',
      loot: [{ k: 'tool', p: 0.1 }, { k: 'stone', p: 1, n: [5, 9] }, { k: 'curio', id: 'inkstone', p: 0.15 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
      enemies: [['mechbird', 73], ['puppet', 73]], special: { 3: 'boss_y3' } },
  ] },
  sword: { name: '孤峰劍冢', icon: 'knife', secret: true, gain: '古劍、寶物、劍譜', desc: '雲霧嶺最深處的孤峰，峰頂插滿古劍。每一柄劍，都埋著一位劍客。', floors: [
    { id: 'j1', name: '劍冢山道', lv: 68, cost: 24, nodes: 3, desc: '積雪的山道兩旁，斜插著一柄又一柄生鏽的古劍，劍穗在風裡輕輕搖晃。', ambush: 0.3,
      loot: [{ k: 'curio', id: 'sword', p: 0.25 }, { k: 'money', p: 0.3, n: [30, 90] }, { k: 'item', id: 'tea', p: 0.4, n: [1, 2] }],
      enemies: ['swordwisp', ['swordghost', 68]], special: { 2: 'j_stele' } },
    { id: 'j2', name: '萬劍坑', lv: 78, cost: 28, nodes: 3, desc: '深不見底的大坑裡，密密麻麻插滿了劍。坑底的白霧中，偶爾傳來劍鳴聲。',
      loot: [{ k: 'curio', id: 'sword', p: 0.3 }, { k: 'curio', id: 'jadepend', p: 0.15 }, { k: 'tool', p: 0.06 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 1] }],
      enemies: ['swordghost', 'swordslave'], special: { 3: 'j_rain' } },
    { id: 'j3', name: '劍心崖', lv: 89, cost: 32, nodes: 3, desc: '雲海之上的斷崖，一柄比人還高的巨劍插在崖邊，劍身映著月光。',
      loot: [{ k: 'curio', id: 'scrollart', p: 0.15 }, { k: 'tool', p: 0.1 }, { k: 'item', id: 'ginseng', p: 0.1, n: [1, 1] }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
      enemies: [['swordslave', 89], ['swordghost', 89]], special: { 3: 'boss_j3' } },
  ] },
  star: { name: '摘星台', icon: 'star', secret: true, gain: '仙材、星石、稀世寶物', desc: '流星墜落後，雪頂峰後頭被雲霧遮住的古老高台。站在台上，星星近得伸手可及。', floors: [
    { id: 'x1', name: '觀星古道', lv: 68, cost: 24, nodes: 3, desc: '一級級白玉台階通往天際，兩旁的石燈籠裡，燒的竟然是星光。',
      loot: [{ k: 'item', id: 'osmanthus', p: 0.3, n: [1, 1] }, { k: 'item', id: 'lotus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.2 }],
      enemies: ['starfox', 'jaderabbit'], special: { 2: 'x_star' } },
    { id: 'x2', name: '星墜湖', lv: 78, cost: 28, nodes: 3, desc: '流星砸出的大坑積成了湖，湖面倒映的星星，比天上的還多。',
      loot: [{ k: 'item', id: 'spring', p: 0.4, n: [1, 2] }, { k: 'item', id: 'goldcarp', p: 0.1, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.25 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 1] }],
      enemies: ['jaderabbit', 'meteorgolem'], special: { 3: 'x_lake' } },
    { id: 'x3', name: '摘星台', lv: 89, cost: 32, nodes: 3, desc: '雲海之上的圓形高台，巨大的渾天儀慢慢轉動，銀河就從頭頂流過。',
      loot: [{ k: 'item', id: 'lingzhi', p: 0.2, n: [1, 1] }, { k: 'item', id: 'ginseng', p: 0.12, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }],
      enemies: [['meteorgolem', 89], ['starfox', 89]], special: { 3: 'boss_x3' } },
  ] },
  hulao: { name: '虎牢古關', icon: 'bang', secret: true, gain: '古兵器、寶物', desc: '北原古道盡頭的廢棄古關。一千多年前的戰場，到了夜裡，亡魂還在列陣。', floors: [
    { id: 'h1', name: '古關殘道', lv: 84, cost: 26, nodes: 3, desc: '血紅的月亮下，斷牆連綿，破碎的戰旗插在土裡，風一吹就嗚嗚作響。', ambush: 0.3,
      loot: [{ k: 'curio', id: 'oldcoin', p: 0.3 }, { k: 'curio', id: 'sword', p: 0.2 }, { k: 'money', p: 0.35, n: [40, 100] }],
      enemies: ['oldsoldier', 'warhorse'], special: { 2: 'h_banner' } },
    { id: 'h2', name: '烽火台', lv: 94, cost: 30, nodes: 3, desc: '高高的烽火台上，一千年前的烽火竟然還在燒，把整片荒原照得通紅。',
      loot: [{ k: 'curio', id: 'bronze', p: 0.2 }, { k: 'money', p: 0.4, n: [50, 120] }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 2] }],
      enemies: ['warhorse', 'banneret'], special: { 3: 'h_beacon' } },
    { id: 'h3', name: '白門樓', lv: 104, cost: 34, nodes: 3, desc: '古關最深處的城樓，城門上的匾額寫著「白門」兩字。樓上，有人在月下舞戟。',
      loot: [{ k: 'curio', id: 'tiger', p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'money', p: 0.4, n: [80, 200] }, { k: 'potion', id: 'pill', p: 0.1, n: [1, 1] }],
      enemies: [['banneret', 104], ['oldsoldier', 104]], special: { 3: 'boss_h3' } },
  ] },
});
EX_AREA_ORDER.push('mech', 'sword', 'star', 'hulao');

// ---------------- 祕境事件 ----------------
Object.assign(EX_EVENTS, {
  // 取得地圖
  q_mechmap: { floors: ['q4'], weight: 6, cond: (x) => Secrets.heardBefore('r_mech') && !x.flag('mapMech'), make: (x) => ({
    title: '晶壁裡的銅匣', text: '一面水晶牆裡，封著一個刻滿齒輪花紋的銅匣。仔細一看，水晶是後來才長上去的。',
    choices: [
      { text: '用力敲開水晶', fn: () => { x.flag('mapMech', true); x.stamina(-8); x.exp(30); return '你敲了半天，水晶終於裂開了。銅匣裡是一卷畫滿機關的圖紙，是「偃師機關圖」！圖上標著礦坑底下還有一層。（體力 -8、經驗 +30）'; } },
      { text: '讓懂行的人找機關', req: () => x.has('smith') || x.has('scholar'), reqText: '需要姜鐵兒、白墨或柳如煙同行',
        fn: () => { x.flag('mapMech', true); x.exp(40); return '「這裡有個暗扣。」夥伴輕輕一按，水晶牆就整片滑開了。銅匣裡是一卷「偃師機關圖」，圖上標著礦坑底下還有一層！（經驗 +40）'; } },
    ] }) },
  r_bottle: { floors: ['river'], weight: 6, cond: (x) => Secrets.heardBefore('r_isle') && !x.flag('mapIsle'), make: (x) => ({
    title: '漂流瓶', text: '月光下，一個封著蠟的瓷瓶順著溪水漂了過來，卡在你腳邊的石頭縫裡。',
    choices: [
      { text: '撿起來打開', fn: () => { x.flag('mapIsle', true); return '瓶子裡是一張泛黃的「舊海圖」，上頭用硃砂圈出東海外的一座小島，旁邊寫著「蓬萊」。'; } },
    ] }) },
  // 偃師地宮
  y_blueprint: { once: true, make: (x) => ({
    title: '偃師手記', text: '牆上釘著一張發黃的手記：「吾製百具偃甲，唯此一具辨得酸甜苦辣。取名『謝夫』，願它代吾謝過這人間煙火。」',
    choices: [
      { text: '把手記抄下來', fn: () => { x.exp(30); return '「謝夫」……諧的是什麼音？你想了半天還是沒想通，只好先把手記抄下來。（經驗 +30）'; } },
      { text: '讓白墨或柳如煙研究', req: () => x.has('scholar'), reqText: '需要白墨或柳如煙同行',
        fn: () => { x.exp(40); x.stone(10); return '「後面還有半頁，上面畫的是地宮的捷徑！」你們照著圖走，在路上撿到一堆現成的石料。（經驗 +40、石材 +10）'; } },
    ] }) },
  y_gearlock: { once: true, make: (x) => ({
    title: '齒輪鎖', text: '一扇銅門上嵌著九個大小不一的齒輪，門後隱約傳來寶物的光。',
    choices: [
      { text: '讓姜鐵兒動手', req: () => x.has('smith'), reqText: '需要姜鐵兒同行', fn: () => { x.exp(40); return `「這種鎖我爹做過！」姜鐵兒三兩下就讓齒輪全部咬上了。門後放著 ${x.tool()}。（經驗 +40）`; } },
      { text: '硬撬（體力 -20）', req: () => x.attr('str') >= 45, reqText: '需要體魄 ≥ 450 的人同行', fn: () => { x.stamina(-20); return `銅門被硬生生撬開了一條縫，你們擠進去，拿到了 ${x.treasure()}。（體力 -20）`; } },
      { text: '算了', fn: () => '你們記下這扇門，轉身離開。' },
    ] }) },
  boss_y3: { boss: 'colossus', cond: (x) => !x.boss('colossus'), make: bossEvent('colossus', '工坊最深處，一具三人高的銅製巨像慢慢站了起來，胸口的青色晶核亮得刺眼。「……入、侵、者。」') },
  // 孤峰劍冢
  j_stele: { once: true, make: (x) => ({
    title: '劍冢碑', text: '山道盡頭立著一塊殘碑，劍痕如刻：「此冢唯葬劍，不葬人。劍客已遠，劍意猶存。三百年後，自有取劍人來。——燕」',
    choices: [
      { text: '對石碑拜一拜', fn: () => { x.exp(30); x.stamina(10); return '一陣清風吹過，你覺得身子輕了不少。（經驗 +30、體力 +10）'; } },
      { text: '讓蘇嵐感受劍意', req: () => x.with('qing'), reqText: '需要蘇嵐同行', fn: () => { const c = x.G.companions.qing; c.attr.speed = Math.min(100, c.attr.speed + 3); x.exp(40); return '蘇嵐閉上眼，用指尖輕輕碰了碰碑文。「……好純粹的劍意。」（蘇嵐身法 +3、經驗 +40）'; } },
    ] }) },
  j_rain: { once: true, make: (x) => ({
    title: '劍雨', text: '坑底的劍突然一齊震動起來，「錚錚」作響。下一刻，成百上千柄劍騰空而起！',
    choices: [
      { text: '全力閃避（身法 ≥ 500）', req: () => x.attr('speed') >= 50, reqText: '需要身法 ≥ 500 的人同行', fn: () => { x.exp(50); return `你們在劍雨中左閃右避，竟然在坑底找到一處沒被劍雨碰過的角落，地上放著 ${x.treasure()}。（經驗 +50）`; } },
      { text: '讓鐵山擋住（金鐘罩）', req: () => x.with('shan'), reqText: '需要鐵山同行', fn: () => { x.stamina(-10); x.exp(40); return '「都躲到俺後面！」劍雨打在金光上叮噹作響。等劍雨停了，大家都沒事。（體力 -10、經驗 +40）'; } },
      { text: '趕快撤退（體力 -25）', fn: () => { x.stamina(-25); return '你們連滾帶爬地逃出劍雨的範圍，身上被劃了好幾道口子。（體力 -25）'; } },
    ] }) },
  boss_j3: { boss: 'swordsoul', cond: (x) => !x.boss('swordsoul'), make: bossEvent('swordsoul', '崖邊的巨劍浮了起來，劍光化成一個白衣人影。它沒有臉，只有一雙劍一般的眼睛。「……拔劍。」') },
  // 摘星台
  x_star: { once: true, make: (x) => ({
    title: '星光燈籠', text: '一盞石燈籠裡的星光突然熄了，燈籠旁邊，一隻小小的星狐縮成一團發抖。',
    choices: [
      { text: '把燈籠點亮', fn: () => { x.exp(30); x.item('osmanthus', 1); return '你用火摺子點亮燈籠，星狐蹭了蹭你的手，留下一枝月桂跑掉了。（經驗 +30、月桂 ×1）'; } },
      { text: '讓九娘跟牠說話', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { x.exp(40); return `「乖，不怕。」星狐叼來一件東西放在九娘腳邊：${x.treasure()}。（經驗 +40）`; } },
    ] }) },
  x_lake: { once: true, make: (x) => ({
    title: '湖中星影', text: '湖面上倒映著一個少女的身影，可是你回頭一看，身後什麼人也沒有。她似乎在湖裡對你笑了笑。',
    choices: [
      { text: '朝她揮揮手', fn: () => { x.exp(40); x.aff(5); return '少女的身影晃了晃，消失在星光裡。湖面上飄來很輕的一句：「……謝謝你。」（經驗 +40、同行夥伴好感 +5）'; } },
      { text: '捧一把湖水喝', fn: () => { x.stamina(30); return '湖水冰涼甘甜，一股暖流從喉嚨流到腳底。（體力 +30）'; } },
      { text: '朝湖裡丟一顆石子', fn: () => { x.aff(-3); return '倒影碎成一片。等水面平了，少女已經不見了。同行的夥伴看了你一眼：「……你這人，真不解風情。」（同行夥伴好感 -3）'; } },
    ] }) },
  boss_x3: { boss: 'skywolf', cond: (x) => !x.boss('skywolf'), make: bossEvent('skywolf', '渾天儀轟然停轉，夜空中的天狼星墜了下來，化作一頭渾身星光的巨狼。它擋在一顆淡藍色的石頭前，齜牙低吼。') },
  // 虎牢古關
  h_banner: { once: true, make: (x) => ({
    title: '殘破的帥旗', text: '斷牆下壓著一面殘破的帥旗，旗子上有一個斗大的「呂」字，還勉強看得出來。',
    choices: [
      { text: '把帥旗插回牆上', fn: () => { x.exp(40); x.rep(20); return '你把帥旗一插上去，遠處的亡魂軍陣就安靜了一下。（經驗 +40、名聲 +20）'; } },
      { text: '讓沈硯看看', req: () => x.with('shenyan'), reqText: '需要沈硯同行', fn: () => { x.exp(40); return `「這不是普通的旗……旗桿裡藏了東西。」沈硯從旗桿裡抽出 ${x.treasure()}。（經驗 +40）`; } },
    ] }) },
  h_beacon: { once: true, make: (x) => ({
    title: '千年烽火', text: '烽火台上的火盆燒了一千年，火焰裡隱約能看見當年的兵馬廝殺。',
    choices: [
      { text: '往火裡添一把柴', fn: () => { x.exp(50); x.stamina(15); return '火光一亮，亡魂們紛紛轉頭看向你們，然後……向你們行了一個軍禮。（經驗 +50、體力 +15）'; } },
      { text: '讓玄塵超渡亡魂', req: () => x.with('xuan'), reqText: '需要玄塵同行', fn: () => { x.exp(60); x.rep(30); return '玄塵唸起往生咒，烽火慢慢褪成了金色。「已經一千年了，他們都想回家。」（經驗 +60、名聲 +30）'; } },
    ] }) },
  boss_h3: { boss: 'halberdsoul', cond: (x) => !x.boss('halberdsoul'), make: bossEvent('halberdsoul', '城樓上舞戟的人影停了下來。那是一具穿著殘甲的戰魂，手裡的長戟纏著紅纓，月牙刃上寒光閃閃。它轉過身，戟尖指向你們。') },
});

// ---------------- 祕境背景 ----------------
const LGX = {
  gear(g, x, y, rad, c) {
    const d = BGX.dark(c, 0.3);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; BGX.r(g, x + Math.cos(a) * rad - 2, y + Math.sin(a) * rad - 2, 4, 4, c); }
    BGX.disc(g, x, y, rad - 1, c); BGX.disc(g, x, y, Math.max(2, rad * 0.55), d); BGX.disc(g, x, y, Math.max(1, rad * 0.22), c);
  },
  pipe(g, x0, x1, y, c) { BGX.r(g, x0, y, x1 - x0, 4, c); BGX.r(g, x0, y, x1 - x0, 1, BGX.light(c, 0.2)); for (let x = x0 + 10; x < x1; x += 30) BGX.r(g, x, y - 1, 3, 6, BGX.dark(c, 0.3)); },
  sword(g, x, y, h, c = '#a8b0b8') {
    BGX.r(g, x, y - h, 2, h, c); BGX.r(g, x + 2, y - h, 1, h, BGX.dark(c, 0.3)); BGX.r(g, x - 3, y - h - 1, 9, 2, '#6a5a3a');
    BGX.r(g, x, y - h - 6, 3, 5, '#4a3020'); BGX.r(g, x, y - h - 7, 3, 1, '#c8a050');
  },
  armillary(g, x, y, rad, c) {
    g.save(); g.strokeStyle = c; g.lineWidth = 1.5;
    for (const [rx, ry] of [[rad, rad * 0.35], [rad * 0.35, rad], [rad, rad]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.stroke(); }
    g.restore(); BGX.disc(g, x, y, 4, '#f0e8a0');
  },
  wall(g, R, y, c) { for (let x = 0; x < 320; x += 16) { const h = 34 + R() * 26 - (R() < 0.25 ? 18 : 0); BGX.r(g, x, y - h, 16, h, c); BGX.r(g, x, y - h, 16, 2, BGX.light(c, 0.12)); for (let k = y - h + 8; k < y; k += 8) BGX.r(g, x, k, 16, 1, BGX.dark(c, 0.25)); } },
};
Object.assign(FLOOR_ART, {
  y1(g, R) {
    BGX.vgrad(g, 0, 180, '#120c06', '#2a1c10');
    BGX.blocks(g, 0, 132, '#3a2a18');
    for (const [x, y, r] of [[40, 50, 16], [70, 80, 10], [250, 46, 20], [290, 92, 12], [160, 30, 9]]) LGX.gear(g, x, y, r, '#8a6a3a');
    LGX.pipe(g, 0, 320, 104, '#6a5030'); LGX.pipe(g, 100, 320, 20, '#5a4428');
    BGX.ground(g, 132, '#2a2014', '#3a2c1c', R, 120);
    for (let x = 0; x < 320; x += 24) BGX.r(g, x, 140 + (x % 48 ? 0 : 2), 22, 1, '#4a3820');
    BGX.lantern(g, 120, 70, '#40c8d8'); BGX.lantern(g, 210, 70, '#40c8d8');
    return { L: [{ x: 120, y: 70, c: '#60e0f0', r: 12 }, { x: 210, y: 70, c: '#60e0f0', r: 12 }], fx: ['dust'] };
  },
  y2(g, R) {
    BGX.vgrad(g, 0, 140, '#160e06', '#3a2814');
    LGX.gear(g, 160, 20, 46, '#7a5a30'); LGX.gear(g, 70, 40, 24, '#8a6a3a'); LGX.gear(g, 250, 40, 24, '#8a6a3a');
    for (const x of [20, 300]) BGX.pillar(g, x, 140, 16, 140, '#5a4020');
    BGX.ground(g, 140, '#2a1e10', '#3a2a18', R, 100);
    for (const x of [60, 100, 220, 260]) BGX.statue(g, x, 150, '#9a7a48');
    BGX.brazier(g, 140, 156, '#5a4a3a'); BGX.brazier(g, 180, 156, '#5a4a3a');
    return { L: [{ x: 140, y: 142, c: '#ffb050', r: 14, flame: true }, { x: 180, y: 142, c: '#ffb050', r: 14, flame: true }], fx: ['embers', 'dust'] };
  },
  y3(g, R) {
    BGX.vgrad(g, 0, 140, '#100a06', '#2a1a10');
    BGX.blocks(g, 0, 140, '#2e2014');
    for (let i = 0; i < 6; i++) BGX.r(g, 20 + i * 50, 30 + R() * 10, 30, 22, '#d8c8a0'), BGX.r(g, 24 + i * 50, 36 + R() * 8, 22, 1, '#6a5a3a');
    BGX.ground(g, 140, '#241a10', '#342616', R, 100);
    BGX.r(g, 40, 140, 80, 6, '#5a3a20'); BGX.r(g, 44, 146, 4, 20, '#3a2414'); BGX.r(g, 112, 146, 4, 20, '#3a2414');
    BGX.statue(g, 80, 140, '#8a7048');
    BGX.r(g, 220, 110, 50, 40, '#4a3020'); BGX.r(g, 226, 120, 38, 24, '#1a0c06'); BGX.r(g, 232, 130, 26, 12, '#ff8030');
    BGX.disc(g, 160, 96, 6, '#40e0f0');
    return { L: [{ x: 245, y: 136, c: '#ff9040', r: 16 }, { x: 160, y: 96, c: '#40f0ff', r: 20 }], fx: ['embers', 'sparkles'] };
  },
  j1(g, R) {
    BGX.vgrad(g, 0, 120, '#0e1424', '#3a4a62'); BGX.stars(g, R, 50, 70); BGX.moon(g, 260, 30, 10);
    BGX.ridge(g, R, 100, 40, '#d8e0ec', 5, 0.5); BGX.ridge(g, R, 112, 24, '#2a3448', 4, 0.6);
    BGX.ground(g, 124, '#c8d0dc', '#a8b4c4', R, 160);
    for (let i = 0; i < 14; i++) LGX.sword(g, 10 + i * 23 + R() * 6, 140 + R() * 34, 14 + R() * 10, R() < 0.5 ? '#9aa0a8' : '#8a7060');
    BGX.pine(g, 30, 140, 40, '#1a2a2a'); BGX.pine(g, 296, 136, 44, '#1a2a2a');
    return { L: [], fx: ['fog'] };
  },
  j2(g, R) {
    BGX.vgrad(g, 0, 180, '#0a0e18', '#1a2232');
    for (let y = 60; y < 180; y += 6) for (let i = 0; i < 10; i++) LGX.sword(g, R() * 320, y + R() * 6, 8 + (y - 60) / 8, BGX.mix('#4a5468', '#a8b0c0', (y - 60) / 120));
    g.save(); g.globalAlpha = 0.25; BGX.r(g, 0, 40, 320, 50, '#c8d4e8'); g.restore();
    return { L: [], fx: ['fogHeavy', 'wispsBlue'] };
  },
  j3(g, R) {
    BGX.vgrad(g, 0, 130, '#0c1020', '#3a4a6a'); BGX.stars(g, R, 70, 90); BGX.moon(g, 70, 34, 14);
    g.save(); g.globalAlpha = 0.85; for (let i = 0; i < 9; i++) BGX.disc(g, R() * 320, 136 + R() * 16, 14 + R() * 16, '#d0d8e8'); g.restore();
    for (let y = 130; y < 180; y++) BGX.r(g, 0, y, 200 - (y - 130) * 0.8, 1, BGX.mix('#3a3e4a', '#22252e', (y - 130) / 50));
    BGX.r(g, 120, 40, 8, 96, '#c8d0dc'); BGX.r(g, 128, 40, 4, 96, '#8a94a4'); BGX.r(g, 106, 36, 36, 6, '#6a5a3a'); BGX.r(g, 120, 14, 12, 22, '#3a2818'); BGX.disc(g, 126, 12, 5, '#c8a050');
    return { L: [{ x: 126, y: 80, c: '#c0d8ff', r: 26 }], fx: ['sparkles'] };
  },
  x1(g, R) {
    BGX.vgrad(g, 0, 140, '#0a0820', '#2a2458'); BGX.stars(g, R, 160, 140, '#e8e0ff');
    for (let i = 0; i < 9; i++) { const y = 176 - i * 9, w = 220 - i * 18; BGX.r(g, 160 - w / 2, y, w, 9, BGX.mix('#e8e8f0', '#9a98b8', i / 9)); BGX.r(g, 160 - w / 2, y, w, 1, '#ffffff'); }
    const L = [];
    for (const [x, y] of [[40, 160], [80, 140], [240, 140], [280, 160]]) { BGX.stoneLantern(g, x, y, '#c8c4d8'); L.push({ x, y: y - 14, c: '#a0c0ff', r: 10 }); }
    return { L, fx: ['sparkles'] };
  },
  x2(g, R) {
    BGX.vgrad(g, 0, 100, '#06061a', '#1a1a48'); BGX.stars(g, R, 120, 96, '#d8e0ff');
    BGX.ridge(g, R, 100, 20, '#e0e4f0', 4, 0.5);
    BGX.r(g, 0, 100, 320, 80, '#0a0c28');
    for (let i = 0; i < 160; i++) BGX.r(g, R() * 320, 104 + R() * 70, 1, 1, R() < 0.3 ? '#ffffff' : '#8a98ff');
    for (const [x, c] of [[60, '#7a8aff'], [150, '#a0f0ff'], [250, '#c0a0ff']]) BGX.crystal(g, x, 176, 18 + R() * 10, 7, c);
    return { L: [{ x: 150, y: 160, c: '#a0f0ff', r: 18 }], fx: ['sparkles', 'fireflies'] };
  },
  x3(g, R) {
    BGX.vgrad(g, 0, 140, '#08061a', '#30245a');
    g.save(); g.globalAlpha = 0.18; for (let i = 0; i < 260; i++) { const t = R(); BGX.r(g, t * 320, 20 + Math.sin(t * 6) * 18 + R() * 30, 2, 1, '#e8e0ff'); } g.restore();
    BGX.stars(g, R, 150, 130, '#e8e0ff');
    g.save(); g.globalAlpha = 0.9; for (let i = 0; i < 10; i++) BGX.disc(g, R() * 320, 150 + R() * 20, 14 + R() * 14, '#c8c8e0'); g.restore();
    for (let y = 140; y < 160; y++) { const w = 240 - (y - 140) * 2; BGX.r(g, 160 - w / 2, y, w, 1, '#d8d4e4'); }
    LGX.armillary(g, 160, 100, 34, '#e0c070');
    return { L: [{ x: 160, y: 100, c: '#fff0a0', r: 30 }], fx: ['sparkles'] };
  },
  h1(g, R) {
    BGX.vgrad(g, 0, 120, '#1a0606', '#5a2018'); BGX.moon(g, 240, 34, 13, '#f07050', '#f08060');
    LGX.wall(g, R, 124, '#3a2420');
    BGX.ground(g, 124, '#3a2a1a', '#4a3622', R, 160);
    for (const x of [50, 140, 210, 290]) BGX.banner(g, x, 100 + R() * 20, 10, 30, '#7a1a10');
    BGX.bones(g, R, 90, 160); BGX.bones(g, R, 250, 170); BGX.skull(g, 180, 166);
    return { L: [], fx: ['dust', 'fogRed'] };
  },
  h2(g, R) {
    BGX.vgrad(g, 0, 130, '#200808', '#6a2a14');
    BGX.r(g, 120, 40, 80, 100, '#5a3a28'); BGX.r(g, 116, 36, 88, 6, '#6a4a32'); for (let y = 50; y < 140; y += 10) BGX.r(g, 120, y, 80, 1, '#4a2e20');
    BGX.r(g, 140, 20, 40, 18, '#3a2418');
    BGX.ground(g, 140, '#3a2618', '#4a3220', R, 120);
    LGX.wall(g, R, 150, '#4a2e22');
    return { L: [{ x: 160, y: 18, c: '#ff8030', r: 30, flame: true, fc: '#ffb040' }], fx: ['embers'] };
  },
  h3(g, R) {
    BGX.vgrad(g, 0, 120, '#0e0608', '#3a1818'); BGX.stars(g, R, 30, 50); BGX.moon(g, 60, 28, 11, '#f0e8d0');
    BGX.r(g, 40, 70, 240, 70, '#4a3a34'); for (let y = 76; y < 140; y += 8) BGX.r(g, 40, y, 240, 1, '#3a2c28');
    BGX.r(g, 130, 96, 60, 44, '#1a1010'); BGX.r(g, 130, 96, 60, 4, '#2a1a18');
    BGX.r(g, 60, 40, 200, 30, '#6a2a1a'); BGX.r(g, 50, 34, 220, 8, '#3a1a14'); BGX.r(g, 140, 46, 40, 14, '#d8c080');
    BGX.ground(g, 140, '#2a2020', '#3a2c2a', R, 120);
    BGX.torch(g, 110, 120); BGX.torch(g, 210, 120);
    BGX.banner(g, 70, 74, 12, 40, '#8a1a10'); BGX.banner(g, 240, 74, 12, 40, '#8a1a10');
    return { L: [{ x: 110, y: 116, c: '#ff9040', r: 12, flame: true }, { x: 210, y: 116, c: '#ff9040', r: 12, flame: true }], fx: ['embers'] };
  },
});

// ---------------- 傳說夥伴 ----------------
HAIR_STYLES.plume = [[0, 0, 'a..........a'], [1, 0, '.a........a.'], [2, 1, 'a'], [2, 10, 'a']];
Object.assign(LOOKS, {
  yan:      { skin: '#f6dcc4', hair: '#eceef4', style: ['long'], acc: '#8aa0c8', cloth: '#e4e8f0', clothS: '#b8c0d0', accent: '#4a6a9a', pants: '#5a6478' },
  xiefu:    { skin: '#b8c0c8', hair: '#6a7480', style: ['hat'], acc: '#40e0f0', cloth: '#a07848', clothS: '#7a5830', accent: '#40e0f0', pants: '#4a3a28' },
  lubu:     { skin: '#e0b08a', hair: '#1a1418', style: ['topknot', 'plume'], acc: '#e04030', cloth: '#a02a2a', clothS: '#7a1a1a', accent: '#e0b040', pants: '#3a2a20' },
  yaoguang: { skin: '#f8e4d8', hair: '#3a3268', style: ['long', 'flower'], acc: '#f0e080', cloth: '#ece6fa', clothS: '#c4b8e8', accent: '#7a6ad0', pants: '#5a4a8a' },
});
Object.assign(COMPANIONS, {
  yan: {
    name: '劍無歸', title: '白髮劍仙', lv: 89, attr: { cook: 20, speed: 99, charm: 46, str: 98 }, salary: 300, likes: ['清', '醇'], spec: { cu: ['煙水'], cat: ['茶酒'] },
    bio: '鬚髮皆白、面容卻像二十多歲青年的劍客。三百年前一劍封住孤峰劍冢，從此下落不明。嗜茶如命，最討厭別人叫他「老前輩」。',
    chat: ['這茶，火候差了三息。……不過，還能喝。', '劍？我已經很久沒拔劍了。上次拔劍……大概是兩百年前吧。', '「老前輩」三個字，再讓我聽到一次，你就去後院劈柴。', '客棧熱鬧，挺好。劍冢太安靜了。', '你端盤子的手法，下盤不穩。來，我教你。'],
  },
  xiefu: {
    name: '謝夫', title: '偃甲廚師', lv: 47, attr: { cook: 92, speed: 70, charm: 12, str: 60 }, salary: 20, likes: ['鮮', '香'], spec: { cu: ['仙膳'], cat: ['炒菜', '蒸燉'] },
    bio: '三百年前偃師打造的機關人，胸口的「偃甲心核」一亮，就會開始做菜。說話一板一眼，月俸只要二十文，拿去買機油。名字是主人取的，據說是個「諧音」，誰也聽不懂。',
    chat: ['今日食材新鮮度：九成二。合格。', '火候：七分。翻鍋：三次。誤差：零。', '主人說過：「料理，是讓人幸福的機關。」謝夫，還在學習。', '少掌櫃的笑容，被記錄為：第四十七種「好吃」的表情。', '機油……不夠了。可以用香油代替嗎？'],
  },
  lubu: {
    name: '呂布', title: '跑堂（自稱）', lv: 94, attr: { cook: 8, speed: 96, charm: 34, str: 98 }, salary: 250, likes: ['醇', '辣'], spec: { cu: ['鼎嶽'], cat: ['燒烤'] },
    bio: '自稱「呂奉先」的魁梧男子，頭上插著兩根長長的雉雞翎，說自己是從一千多年前「迷路」過來的。端盤子快到看不見影子，只是常常連客人的桌子一起端走。',
    chat: ['人中呂布，堂中跑堂！客官，您的麵——到！', '吾之方天畫戟，今日用來挑菜單，甚是順手。', '赤兔呢？赤兔去哪了？……喔，牠在後院吃青苗種的菜。', '這桌客人說要「快」？哈哈哈，天下沒有比吾更快的跑堂！', '少掌櫃，吾能不能把「天下無雙」四個字刻在托盤上？'],
  },
  yaoguang: {
    name: '瑤光', title: '星宮謫仙', lv: 68, attr: { cook: 58, speed: 66, charm: 70, str: 62 }, salary: 200, likes: ['甜', '清'], spec: { cu: ['仙膳'], cat: ['甜品'] },
    bio: '北斗第七星「瑤光」墜落凡間化成的少女。學什麼都很快，唯獨不懂人間的規矩。第一次見到糖葫蘆的時候，盯著看了整整半個時辰。',
    chat: ['天上什麼都有，就是沒有糖葫蘆。所以我決定不回去了。', '今天有位客人對我說「謝謝」。我回了三次「不客氣」，他就跑了。', '從天上看，桃溪鎮只是一個小小的光點。原來裡面住了這麼多人。', '少掌櫃，「打烊」是什麼意思？可以不要打烊嗎？', '星星會眨眼，是因為它們在偷看人間喔。'],
  },
});
COMPANION_ORDER.push('xiefu', 'yaoguang', 'yan', 'lubu');
Object.assign(OUTING_TALK, {
  yan: ['跟緊。這種地方的妖物，我閉著眼也砍得到。', '三百年沒走夜路了……月色倒是沒變。'],
  xiefu: ['感應到：山珍菌類三株，可入鍋。', '夜視明珠：已啟。少掌櫃，請走謝夫身後。'],
  lubu: ['哈哈哈！區區小妖，吾一戟一個！', '這月色，讓吾想起了虎牢關……'],
  yaoguang: ['夜裡的人間，也好漂亮。', '那顆是天權，那顆是玉衡……我的家在那裡。'],
});
Object.assign(EX_ROLES, {
  yan:      { skill: { name: '萬劍歸宗', type: 'atk', mul: 2, converge: 3, aoe: true, qi: true, cost: 9, desc: '全體攻擊 ×2；單一敵人 ×3，劍氣必中' }, passive: '', tags: ['agile'] },
  xiefu:    { skill: { name: '蒸汽過載', type: 'atk', mul: 1.8, broken: true, cost: 6, desc: '攻擊 ×1.8，擊碎防禦' }, passive: '', tags: ['cook', 'smith'] },
  lubu:     { skill: { name: '方天畫戟', type: 'atk', mul: 2.6, cost: 12, desc: '攻擊 ×2.6，比武時再 ×1.5' }, passive: '', tags: ['strong'] },
  yaoguang: { skill: { name: '北斗落星', type: 'mag', mul: 2.5, cost: 8, desc: '術法 ×2.5' }, passive: '', tags: ['spirit', 'scholar'] },
});
Object.assign(CHAR_SKILLS, {
  yan: { school: 'fight', skills: [
    { name: '萬劍歸宗', kind: 'active', lv: 1, type: 'atk', mul: 2, converge: 3, aoe: true, qi: true, cost: 9, vfx: 'swords', desc: '全體攻擊：萬劍齊落，攻擊 ×2 打中所有敵人；只剩一個敵人時萬劍歸於一處，攻擊 ×3。劍氣必中、不會被反震、潮汐也擋不住' },
    { name: '劍心通明', kind: 'passive', rk: 'story', req: () => typeof Hearts !== 'undefined' && Hearts.f('yanDemon'), reqText: '「茶約」：在劍心崖斬斷心魔', fx: { crit: 0.2, ambush: 0.3 }, desc: '全隊會心率 +20%，幾乎不會遭到埋伏' },
    { name: '無名一劍', kind: 'active', rk: 'aff', req: SKQ.aff('yan', 80), reqText: '劍無歸好感 80', type: 'atk', mul: 3.6, sure: true, qi: true, duelMul: 1.2, cost: 12, vfx: 'oneSword', desc: '只出一劍：攻擊 ×3.6，劍客最強的一擊；劍氣必中、不會被反震、潮汐也擋不住；比武時再 ×1.2' },   // 2026-12-13：比武加成 1.3 → 1.2
  ] },
  xiefu: { school: 'biz', skills: [
    { name: '精密烹調', kind: 'passive', lv: 1, biz: { job: 'cook', attr: { cook: 12, speed: 8 } }, desc: '掌勺時廚藝 +12、身法 +8' },
    { name: '蒸汽過載', kind: 'active', rk: 'aff', req: SKQ.bond('xiefu', 2), reqText: '謝夫好感 60 的羈絆事件（心核閃爍）', type: 'atk', mul: 1.8, broken: true, cost: 6, vfx: 'steam', desc: '攻擊 ×1.8，擊碎敵人的防禦' },
    { name: '偃師手記', kind: 'passive', rk: 'event', req: () => (G.stats.discovered || 0) >= 25, reqText: () => `學會 25 道新菜（研發、菜譜都算；${Math.min(25, G.stats.discovered || 0)}/25）`, biz: { job: 'cook', attr: { cook: 4 } }, duelCook: { n: 10 }, desc: '掌勺時廚藝 +4；料理踢館掌勺評分 +10' },
  ] },
  lubu: { school: 'biz', max: 4, skills: [
    { name: '人中呂布', kind: 'passive', lv: 1, biz: { job: 'waiter', attr: { speed: 15, str: 10 } }, desc: '跑堂時身法 +15、體魄 +10' },
    { name: '方天畫戟', kind: 'active', rk: 'aff', req: SKQ.aff('lubu', 25), reqText: '呂布好感 25（願意在你面前拿起畫戟）', type: 'atk', mul: 2.6, duelMul: 1.5, cost: 12, qi: 20, vfx: 'halberd', desc: '攻擊 ×2.6；單挑天下無雙，比武時再 ×1.5' },
    { name: '天下無雙', kind: 'passive', rk: 'duel', req: SKQ.arena(4), reqText: () => `比武（戰鬥系踢館）勝 4 場（${Math.min(4, Skills.arenaWins())}/4）`, fx: { duelDmg: 1.2, duelWard: 0.9 }, desc: '比武時全隊傷害 +20%、受到的傷害 -10%' },
    { name: '轅門射戟', kind: 'active', rk: 'aff', req: SKQ.bond('lubu', 1), reqText: '呂布好感 30 的羈絆事件（講起轅門射戟的往事）', type: 'atk', mul: 4.6, sure: true, pierce: true, shatter: true, duelMul: 1.2, cost: 15, qi: 28, vfx: 'halberd', desc: '單體攻擊最強的一擊：一百五十步外一箭正中戟尖，攻擊 ×4.6、必中、無視防禦；只打一個敵人，還能射碎「鏡壁」（這回合和下回合群體攻擊也打得到）' },
  ] },
  yaoguang: { school: 'fight', skills: [
    { name: '北斗落星', kind: 'active', lv: 1, type: 'mag', mul: 2.5, cost: 8, vfx: 'stars', desc: '術法 ×2.5' },   // 2026-12-13：2.6 → 2.5
    { name: '瑤光護體', kind: 'passive', rk: 'explore', req: () => typeof Hearts !== 'undefined' && Hearts.lamps() >= 7, reqText: () => `帶瑤光走過七個地方，點亮七盞星燈（${typeof Hearts !== 'undefined' ? Math.min(7, Hearts.lamps()) : 0}/7）`, fx: { ward: { all: 0.85 } }, desc: '全隊受到的傷害 -15%' },
    { name: '星河倒懸', kind: 'active', rk: 'story', req: () => typeof Hearts !== 'undefined' && Hearts.f('yaoDuel'), reqText: '「星願」：料理對決贏過天璇', type: 'mag', mul: 1.5, aoe: true, cost: 10, vfx: 'starfall', desc: '術法 ×1.5，星河傾落所有敵人' },
  ] },
});

// 羈絆事件（好感 30／60／90）
Object.assign(BOND_EVENTS, {
  yan: [
    { lines: [['yan', '……這壺茶，是誰泡的？'], ['player', '是我。不好喝嗎？'], ['yan', '水太滾，茶葉燙傷了。'], ['yan', '……不過，這三百年來，還是第一次有人特地替我泡茶。下次水滾了以後，先等三息再沖。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '深夜，後院傳來劍劃過空氣的聲音。劍無歸在月光下練劍，每一招都慢得像是在寫字。'], ['yan', '看清楚了嗎？用劍不是要快，是要「準」。'], ['yan', '跑堂也是一樣的。步子走得太急，反而容易打翻菜盤。'], ['narr', '你跟著比劃了幾招，身體竟然變輕了不少。']], reward: { attr: ['speed', 4] } },
    { lines: [['yan', '三百年前，我有一位知己。他是個廚子，在山下擺了一個茶攤。'], ['yan', '他一直說，總有一天要開一間客棧，讓天下的劍客都有個地方歇腳。'], ['yan', '客棧他到最後也沒有開成。我封完劍冢的門出來的時候，他已經老死了。'],
    ['yan', '我不想再看見任何人老去，所以又回到劍冢，一待就是三百年。'], ['yan', '……可是這間客棧，跟他說的一模一樣。'], ['yan', '所以，我下山來了。']], reward: { rep: 120 } },
  ],
  xiefu: [
    { lines: [['xiefu', '少掌櫃。謝夫有一個問題。'], ['xiefu', '客人說「好吃」的時候，為什麼要笑？笑，不會讓食物變得更好吃。'], ['player', '因為人吃到好吃的東西，就會開心啊。'], ['xiefu', '開心……記錄中。謝夫，也想試試看。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '謝夫胸口的心核忽明忽暗地閃著，整個機關人僵在灶台前面一動也不動。'], ['lian', '它、它怎麼了？'], ['player', '……也許是太累了。我們幫它上點燈油、擦擦齒輪吧。'], ['narr', '你們手忙腳亂地幫謝夫上油、清灰。一個時辰後，心核又亮了起來。'], ['xiefu', '……機關恢復正常。多謝。心核有一點發燙，查不出原因。']], reward: { attr: ['cook', 3] } },
    { lines: [['xiefu', '主人在最後一份手記裡寫：「希望我做的偃甲，有一天能替別人煮一碗讓人想家的湯。」'], ['xiefu', '謝夫研究了三百年，終於把它熬出來了。'], ['narr', '謝夫端出一碗清湯。你喝了一口，那是你小時候叔父常常煮的那種味道。'], ['xiefu', '少掌櫃……流眼淚了？按照主人的手記，這就叫做「好吃」。']], reward: { recipe: 'homesoup', attr: ['cook', 3] } },
  ],
  lubu: [
    { lines: [['lubu', '少掌櫃！吾今日一人端了一百二十盤菜！'], ['player', '……然後摔了三十盤。'], ['lubu', '哈哈哈！勝敗乃兵家常事！明日吾端兩百盤！'], ['lian', '拜託你慢一點……']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '深夜，呂布一個人坐在屋頂上，望著北方。'], ['lubu', '……少掌櫃。吾當年，辜負了很多人。'], ['lubu', '義父、主公、兄弟……吾總是在換地方，從來沒有一個地方，讓吾想留下來。'], ['lubu', '這裡的飯，好吃。大家，也很吵。……吾，不想換地方了。'],
    ['player', '那就別換了。這裡的飯，每天都有你一份。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '一個鬧事的惡霸帶著二十個打手衝進客棧。'], ['lubu', '……在吾的客棧鬧事？'], ['narr', '呂布拿起托盤。一眨眼的工夫，二十個打手整整齊齊地躺在門外，桌上的茶一滴也沒灑。'], ['lubu', '客官，您的茶。請慢用。'], ['narr', '「雲來客棧的跑堂一個人打退了二十個人」，這件事很快就傳遍了整個縣城。']], reward: { rep: 150 } },
  ],
  yaoguang: [
    { lines: [['yaoguang', '{P}，這個叫「糖葫蘆」的東西，可以每天吃嗎？'], ['player', '吃太多會牙疼喔。'], ['yaoguang', '牙疼……星星不會牙疼。'], ['yaoguang', '那我一天吃三串就好。……四串可以嗎？']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '夜裡，瑤光坐在後院，抬頭看著北斗七星。'], ['yaoguang', '那個位置空了，你看得出來嗎？那是我的位置。'], ['yaoguang', '天上的姊姊們在叫我回去。可是……'], ['yaoguang', '我在天上只是一個光點。可是在這裡，大家都會叫我的名字。'],
    ['player', '瑤光，夜裡涼了，等一下進來喝湯。'],
    ['yaoguang', '……嗯。就是這樣叫的。我喜歡聽。'], ['narr', '她朝天上伸出手，北斗七星裡空著的那個位置就輕輕閃了一下。']], reward: { attr: ['speed', 4] } },
    { lines: [['yaoguang', '我學會做一道菜了！它叫「星落銀河」，是用糖絲拉成銀河的樣子。'], ['lian', '……這樣的擺盤，就連縣城金鼎樓的師傅看到了也要服氣！'], ['yaoguang', '因為我看過真正的銀河呀。'], ['narr', '那天晚上，好幾桌客人吃完甜品，都跑到門口去看天。']], reward: { rep: 120, recipe: 'starriver' } },
  ],
});
// 好感 100（v103 以前是 95）：瑤光可告白；劍無歸收徒、謝夫認主、呂布……想認你當義父
Object.assign(ROMANCE, {
  yaoguang: {
    ask: [['narr', '流星雨的夜晚，瑤光拉著你爬上客棧的屋頂。'], ['yaoguang', '{P}，天上的姊姊們說，只要我願意，隨時可以回去。'], ['yaoguang', '可是我想留在這裡。留在……你身邊。'], ['yaoguang', '人間的人喜歡上一個人的時候，要怎麼說呢？是這樣說嗎？……我喜歡你。']],
    yes: [['yaoguang', '……原來被人喜歡，臉會這麼燙。天上可沒有這種事。'], ['narr', '那一夜，瑤光在屋頂上一直笑，笑到流星雨都下完了。']],
    no: [['yaoguang', '……嗯，我懂了。人間的喜歡，有很多種。'], ['yaoguang', '那我就當你最好的朋友。每天晚上，我都會幫你看星星。']],
  },
  yan: { famTag: '師徒', family: [['narr', '月下，劍無歸把那柄無名斷劍放在你手裡。'], ['yan', '這三百年來，我沒有收過徒弟。'], ['yan', '你的劍法不成樣子，泡茶的手藝也很普通。可你守著這間客棧的樣子，倒跟我那位故人守著茶攤時一模一樣。……叫聲師父吧。'],
  ['player', '……師父。這樣叫可以嗎？'], ['yan', '……嗯。你記住，以後不准叫我老前輩。'], ['yan', '既然你是我的徒弟，總要會一招像樣的。你看好了，這一招叫「劍氣縱橫」。'], ['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +5，學會群體劍招「劍氣縱橫」）']],
    gift: () => { const p = G.companions.player; p.attr.str = Math.min(100, p.attr.str + 5); p.attr.speed = Math.min(100, p.attr.speed + 5); } },
  xiefu: { famTag: '家人', family: [['xiefu', '少掌櫃。謝夫有一個請求。'], ['xiefu', '主人走了之後，謝夫一直在找「下一位主人」。可是現在，謝夫不想找了。'], ['xiefu', '謝夫想要的不是主人，是……「家人」。這個詞，使用正確嗎？'], ['player', '完全正確。'], ['narr', '謝夫胸口的心核，亮成了溫暖的橙色。（謝夫廚藝 +5）']],
    gift: () => { const c = G.companions.xiefu; c.attr.cook = Math.min(100, c.attr.cook + 5); } },
  lubu: { famTag: '義父', family: [['lubu', '少掌櫃！吾想了三天三夜，決定了一件大事！'], ['player', '……什麼事？'], ['lubu', '吾，呂奉先，要拜汝為義父！'], ['player', '等等等等，你看起來比我大二十歲——'], ['lubu', '年紀不重要！這次吾發誓，絕對不會再換義父了！'], ['narr', '在全客棧的爆笑聲中，你莫名其妙多了一個比你高兩個頭的「義子」。（呂布全能力 +30、名聲 +80）']],
    gift: () => { const c = G.companions.lubu; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 80; } },
});
// 後日談
Object.assign(EPILOGUES, {
  yan: '劍無歸在後院種了一片茶樹。等哪一年新茶採得成，也許會有幾位白髮蒼蒼的劍客遠道而來，只為了喝他親手泡的一杯茶。',
  xiefu: '謝夫的「讓人想家的湯」，往後應該會成為雲來客棧的招牌。要是有人問它是誰造的，它大概會挺起胸口說：「謝夫是主人造的。這碗湯，是客棧的家人教謝夫煮的。」',
  lubu: '呂布想在門口掛一塊「人中呂布，堂中跑堂」的匾額。真的掛上去的話，桃溪鎮恐怕再也沒有人敢吃霸王餐了。',
  yaoguang: '瑤光說，以後每年七夕都要在屋頂上擺一桌甜品，請天上的姊姊們下來嚐嚐。姊姊們可能會說要帶她回去，也可能吃著吃著就忘了這回事。',
});
Object.assign(EPI_TIERS, {
  yan: { low: '劍無歸也許哪天會留下一壺茶，又回到孤峰劍冢去。等你發現的時候，茶大概還溫著，人已經不見了。', mid: '劍無歸看樣子還會在客棧住下去。每天泡茶、看雲，心情好的話，可能會指點一下夥計們的劍法。',
    family: '劍無歸把一身劍法傳給了你。再過些年，「雲來客棧的掌櫃會劍術」說不定會變成江湖上的一則傳說。到時候，他大概會在後院笑著喝茶，什麼也不說。' },
  xiefu: { low: '謝夫的心核最近暗了一點。你有點怕，哪天它做完一碗白粥，就不會再亮起來了。', mid: '謝夫往後大概還是會每天準時在卯時三刻點火，誤差不超過一息。客人們應該也會繼續說，它做的菜「精準得讓人安心」。',
    family: '謝夫開始會笑了，雖然那個表情有點僵硬。它說那個表情叫「家人」，照它的推算，往後會是它記錄過最多次的一種。' },
  lubu: { low: '說不定哪天早上，呂布會留下一句「吾去找赤兔」，就再也不回來了。', mid: '呂布往後應該還是全縣最快的跑堂。至於桌子，每個月大概還是要撞壞兩張。',
    family: '呂布逢人就說：「這是吾的義父！」照這個樣子，你往後還會有很多次恨不得找個地洞鑽進去。不過這一次，他應該是真的不會再換了。' },
  yaoguang: { low: '也許在某個流星雨的夜晚，瑤光就會回到天上。到時候，北斗七星大概又會變回七顆吧。', mid: '瑤光說不定會成為桃溪鎮最受歡迎的甜品師傅。孩子們現在就叫她「星星姊姊」，往後大概會叫得更響。',
    love: '瑤光說她不回天上了，要每天坐在櫃檯後面陪你算帳。北斗往後恐怕都只有六顆星，欽天監大概要年年上奏，年年查不出原因。' },
});

// ---------------- 傳說夥伴的入夥條件 ----------------
const LEGENDS = {
  xiefu:    { arrive: 2, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    intro: [['narr', '一大早，客棧門口站著一個渾身銅綠的「人」。它的胸口空著一個圓圓的洞。'], ['xiefu', '謝夫感應到了偃甲心核。它的位置，就在這間屋子裡面。'], ['xiefu', '謝夫想在這裡借住。房錢，謝夫會出力幹活來抵。'],
    ['player', '（它胸口那個洞的大小，剛好跟那顆心核一樣。）'], ['narr', '機關人謝夫在客棧住了下來。等它住上一兩天，晚上再去和它談談。']],
    yes: [['xiefu', '這間客棧的廚房……有三座灶台、兩層蒸籠，刀具也齊全。'], ['xiefu', '這間廚房合乎規矩。謝夫，願意在這裡掌勺。'],
    ['player', '等等，所以這幾天是你在檢查我們……'],
    ['xiefu', '是。謝夫檢查過了。只有抹布不合格，謝夫已經換掉了。'], ['narr', '你把偃甲心核放回謝夫的胸口。它亮起青色的光，抬起手，對你行了一個生硬的禮。'], ['narr', '偃甲廚師謝夫加入了！']],
    no: [['xiefu', '謝夫查驗過廚房了……灶台數量不足、菜刀鈍度超標、抹布摺角也不夠方正。'], ['xiefu', '主人說過，好廚師要待在好廚房裡。所以謝夫，要再等等。']] },
  yan:      { arrive: 3, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    // v164（作者 2026-12-20「讓劍無歸跟瑤光在劇情中補充，為何無名劍魄跟天狼被打倒後，他們會下山加入主角的陣營」）：
    //   住進來時說明為什麼下山（斷劍上的那行字是他刻的，他跟自己約好劍被帶下山就跟著下山），加入時說為什麼留下、報上名字。
    //   不提師弟、茶攤故人、劍心魔（茶約和心事才揭露）
    intro: [['narr', '一大早，一位白髮白衣的劍客走進客棧，要了一壺茶、一間上房。'], ['yan', '聽說，有人從劍冢裡帶走了我的劍。'],
    ['player', '你是說崖上那柄斷劍？劍身上刻著「劍在人在，劍歸人歸」……'],
    ['yan', '那行字是我刻的。三百年前，我把那柄劍交給劍魄看著，跟自己約好，哪天有人打得贏劍魄、把劍帶下山，我就跟著下山。'],
    ['yan', '我原本以為，不會有那一天。'],
    ['yan', '……劍我不急著要回來。我先在這裡住幾天，看看帶走它的是什麼樣的人。'],
    ['player', '那個，劍的事我可以解釋……'],
    ['yan', '劍的事不急。倒是你剛才端給鄰桌那壺茶，水溫差了三分。我的那壺，別泡老了。'], ['narr', '白髮劍客住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['yan', '這幾天，我看著你們開店、打烊，從早到晚吵吵鬧鬧的。'], ['yan', '這間客棧，配得上那柄劍。'],
    ['yan', '劍你留著吧。劍在人在，劍歸人歸，劍留在這裡，我也留下來。山上安靜了三百年，也夠了。'],
    ['yan', '我叫劍無歸。往後我喝的茶要用最好的茶葉。還有，別叫我「老前輩」。'], ['narr', '白髮劍仙劍無歸加入了！']],
    no: [['yan', '這裡的茶不錯，人也不錯，只是還少了點撐得住江湖風浪的氣勢。'], ['yan', '等你把這間店撐大些，再來請我喝茶吧。']] },
  yaoguang: { arrive: 3, need: () => G.innLevel >= 4 && G.rep >= 3000, needText: '客棧升到第四級「大客棧」、名聲 3000',
    intro: [['narr', '下雪的清晨，天還沒亮，一個穿著星光般衣裳的少女推開客棧大門，手裡緊緊握著一串糖葫蘆。'], ['yaoguang', '請問……這裡有一顆藍色的石頭嗎？那是我的。'],
    // v164：說明為什麼天狼被打倒後她才下山（見上面劍無歸那一段的註解）；不提星願會講的事（天上的規矩、姊姊、星燈）
    ['player', '藍色的石頭……妳是說摘星台上那一顆？'],
    ['yaoguang', '嗯。流星掉下來那天，我的石頭滾到了台子上。那頭天狼一直趴在石頭前面，說有了星石的光，牠就能回天上，我怎麼樣都靠近不了。'],
    ['yaoguang', '前幾天晚上，石頭的光突然往山下走了。我就一路跟著光，走到這裡來。'],
    ['yaoguang', '還有，這個紅紅的、甜甜的、會黏牙齒的東西，叫什麼名字？我剛才盯著它看了半個時辰。'],
    ['player', '那個叫糖葫蘆。石頭的事，妳先進來坐下再說，外頭雪大。'], ['narr', '那位少女住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['yaoguang', '我在天上看了好久。人間最吵、也最亮的那個光點，就是這裡。'],
    ['yaoguang', '那頭天狼守著石頭的時候，我一個人在雪地裡等了好久。是你們把它帶下山，我才找得到這裡。'],
    ['yaoguang', '星石你留著吧。只要它在這裡，我就有理由不回去。'],
    ['player', '等等，那如果我把星石還給妳……'],
    ['yaoguang', '我不收。{P}，就算你把星石還給我，我也會再把它弄丟在這裡的。'],
    ['yaoguang', '對了，我還沒說過我的名字。我叫瑤光。'], ['narr', '星宮謫仙瑤光加入了！']],
    no: [['yaoguang', '這裡很溫暖，可是……還不夠亮。'], ['yaoguang', '天上的姊姊們說，我要找到一個「全天下最亮的地方」，才能留下來。']] },
  lubu:     { arrive: 3, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '「轟」的一聲，客棧大門差點被整扇撞飛。一個頭插雉雞翎的巨漢威風凜凜地站在門口，背後還探進來一顆赤紅色的馬頭。'], ['lubu', '吾乃呂奉先！聽聞吾那桿方天畫戟落在了此處——哼，倒是有點膽量！'], ['lubu', '戟先寄在你這兒！一路趕來腹中雷鳴，先切十斤熟牛肉來，再給赤兔備兩斗上好精料！'],
    ['player', '十斤牛肉？還有，我們的大門快被你撞散架了……'],
    ['lubu', '門太小了！明天吾幫你拆了門框換扇大的，赤兔也得進來歇腳！牛肉先上！'], ['player', '馬不能進大堂啊！'], ['narr', '自稱呂布的巨漢住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['lubu', '天下名樓！好！好一個天下名樓！'], ['lubu', '吾呂奉先，只在天下第一的地方效力！從今天起，吾就是這裡的跑堂！'], ['player', '……跑堂？不是護院？'], ['lubu', '人中呂布，堂中跑堂！端盤子也要天下無雙！哈哈哈哈！'], ['narr', '「跑堂」呂布加入了！']],
    no: [['lubu', '這間店……太小了！連赤兔轉個身都嫌擠，吾呂奉先豈能委屈在此！'], ['lubu', '等這裡成了「天下名樓」、門夠寬了，吾再考慮考慮！']] },
};
const Legends = {
  schedule(id) {
    G.story.arrive = G.story.arrive || {};
    if (G.story.arrive[id] == null && !G.companions[id]) G.story.arrive[id] = G.day + LEGENDS[id].arrive;
  },
  visiting(id) { return (G.visitors || []).some(v => v.id === id); },
  // v138：照劇情住下來的傳說夥伴，住下的隔天以後才能邀請（踢館輸了上門的對手、被喚來的人不算）
  //   v184：合不來的兩位（story-11 的 Pair184）還沒談開以前，也先不能邀請
  settled(id) { if (Pair184.waiting(id)) return false; const v = (G.visitors || []).find(x => x.id === id); return !v || !!v.rival || !!v.recall || !LEGENDS[id] || !Number.isFinite(v.since) || G.day > v.since; },
  talk(id) {
    const L = LEGENDS[id];
    if (!L || G.companions[id]) return [];
    if (L.need()) {
      if (Pair184.blocked(id)) return Pair184.waitLines(id);   // v184：另一位在客棧、兩人還合不來，要等兩人談過才決定誰留下
      const Y = Pair184.yes(id) || L.yes;   // v184：剛上門就被留下來的，還沒住過幾天
      G.visitors = (G.visitors || []).filter(v => v.id !== id);
      Story.join(id);
      G.companions[id].aff = 40;
      return Y.map(l => [...l]);
    }
    return L.no.map(l => [...l]);
  },
};
// 投宿：打倒祕境頭目的隔天早上（有空房才住進來，見 hearts.js）
for (const id of Object.keys(LEGENDS)) {
  STORY_DAYS.push({ id: 'legend_' + id, cond: () => G.story.arrive && G.story.arrive[id] != null && G.day >= G.story.arrive[id] && !G.companions[id],
    // v184：另一位合不來的已經在客棧，兩人接著就起衝突，最後那句「等他住上一兩天」先不說
    lines: () => { const L = LEGENDS[id].intro.map(l => [...l]); return Pair184.meets(id) ? [...L.slice(0, -1), ...Pair184.meetLines(id)] : L; },
    now: () => { if (Pair184.meets(id)) Pair184.meet(id); G.visitors = G.visitors || []; if (!Legends.visiting(id)) G.visitors.push({ id, since: G.day }); } });
}

// ---------------- 傳說夥伴的支線 ----------------
const legendQuest = (qid, id, rumor, mapFlag, mapText, mapHint, boss, area, relic) => ({
  id: qid, kind: 'side', name: `${COMPANIONS[id].title}・${COMPANIONS[id].name}`, cast: [id], reward: '傳說夥伴',
  teaser: '', desc: MAP_RUMORS[rumor].text,
  started: () => Secrets.heard(rumor) || !!G.companions[id],
  // v184：這一輪沒有留下來（跟另一位合不來）：算有結果，下一輪可以再請（story-08 的 KEEP85_FAIL）
  result: () => G.companions[id] ? '加入' : Pair184.out(id) ? '沒有留下' : null,
  steps: [
    { text: '聽到祕境的傳聞', done: () => Secrets.heard(rumor) || !!G.companions[id] },
    { text: `取得「${mapText}」`, done: () => !!G.dungeon.flags[mapFlag] || !!G.companions[id], hint: mapHint },
    { text: `打倒「${DUNGEONS[area].floors[2].name}」的${ENEMIES[boss].name}`, done: () => Story.boss(boss) || !!G.companions[id], hint: `夜間祕境「${DUNGEONS[area].name}」第 3 層` },
    { text: `取得「${relic}」，等待有緣人上門`, done: () => Legends.visiting(id) || !!G.companions[id] || Pair184.out(id), hint: '打倒頭目的隔天早上' },
    { text: `邀請${COMPANIONS[id].name}加入`, done: () => !!G.companions[id], hint: `晚上找${COMPANIONS[id].name}交談；${LEGENDS[id].needText}` },
  ],
});
QUESTS.push(
  legendQuest('l_xiefu', 'xiefu', 'r_mech', 'mapMech', '偃師機關圖', '夜間探索・後山礦坑的「水晶石窟」', 'colossus', 'mech', '偃甲心核'),
  legendQuest('l_yan', 'yan', 'r_sword', 'mapSword', '劍冢殘圖', '白天派夥伴到「雲霧嶺」採集（名聲 2600 才能進劍冢）', 'swordsoul', 'sword', '無名斷劍'),
  legendQuest('l_yaoguang', 'yaoguang', 'r_star', 'mapStar', '星圖', '白天派夥伴到「雪頂峰」採集（名聲 3200 才能上摘星台）', 'skywolf', 'star', '瑤光星石'),
  legendQuest('l_lubu', 'lubu', 'r_lubu', 'mapHulao', '虎牢關圖', '白天派夥伴到祕境採集地「北原古道」（名聲 3800 才能進古關）', 'halberdsoul', 'hulao', '方天畫戟'),
);
QUESTS.forEach(q => { QUEST[q.id] = q; });
