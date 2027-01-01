// 用途：祕境傳聞、地圖與四位傳說夥伴入夥
// ============================================================
//  雲來客棧 — 祕境與傳說夥伴（v6）
//  隱藏地圖要先聽到傳聞才知道解鎖條件；四位傳說夥伴要走完一連串任務才會加入
//  （載入順序：… → story → skills → legends → ui → main）
// ============================================================

// ---------------- 傳聞 ----------------
// month：最早幾月會聽到｜src：從哪裡聽到（lodger 住客、market 夜市、story 劇情）
const MAP_RUMORS = {
  r_fox:   { month: 4, src: ['fire'], text: '赤焰谷的採椒人說，最近小狐狸又成群往谷裡鑽，叼了火鳳椒就往鎮北的林子跑。老人家說，那是去點石燈籠的。到了五月，林子裡那條小徑兩旁的燈籠會一盞一盞亮起來，走到盡頭就是狐仙的「青丘祭壇」。不過狐仙只放有名氣的人進去。' },   // v159：只從赤焰谷採集帶回來（Secrets.onExpedition），住客、夜市不再講
  r_cave:  { month: 3, src: ['lodger'], text: '雲霧嶺背面有座「仙人洞府」，古時候的仙人留下了很多靈藥，把洞口都長滿了。守洞的仙鶴很會挑人，名聲不夠響亮的客棧，派誰去都會被啄出來。' },
  r_isle:  { month: 3, src: ['lodger', 'market'], text: '東海外有座小島藏在霧裡，人稱「蓬萊外島」，島上的金鯉一年四季都肥。沒有舊海圖，船開過去只會在霧裡打轉。聽說有人在桃溪河邊撿過漂來的瓶子，裡面就裝著海圖。' },
  r_mech:  { month: 5, src: ['lodger', 'market'], text: '三百年前，有位專門做機關人的偃師在後山底下蓋了一座地宮。聽說他做出來的機關人，會自己炒菜。' },
  r_sword: { month: 6, src: ['lodger', 'market'], text: '雲霧嶺最深處，有一座插滿古劍的「孤峰劍冢」。傳說山上住著一位白髮劍仙，已經三百年沒有下山了。' },   // v161：多一句白髮劍仙
  r_lubu:  { month: 6, src: ['lodger', 'market'], text: '北邊的「北原古道」上，常有人看見一匹赤紅色的野馬，一眨眼就只剩一道紅影。古道盡頭是座廢棄的古關，牧馬人說關裡夜夜有人練戟。' },
  r_star:  { month: 7, src: ['lodger', 'market'], text: '前些日子有顆流星落在雪頂峰後面，雲霧散開以後，露出了一座「摘星台」。看星象的人說，從那天起，北斗斗柄最末端的那顆星就一明一暗的。' },
};

// ---------------- 隱藏地圖與解鎖條件 ----------------
const SECRETS = {
  area: {
    fox:   { rumor: 'r_fox',   conds: [{ text: '五月以後', ok: () => State.month() >= 5 }, { text: '名聲 1400', ok: () => G.rep >= 1400 }] },   // v159（作者 2026-12-20）：五月起、派人去赤焰谷採集帶回傳聞，名聲照舊要（v245：1200 → 1400）
    mech:  { rumor: 'r_mech',  conds: [{ text: '取得「偃師機關圖」（夜間探索・水晶石窟）', ok: () => !!G.dungeon.flags.mapMech }] },
    sword: { rumor: 'r_sword', conds: [{ text: '取得「劍冢殘圖」（派夥伴到雲霧嶺採集）', ok: () => !!G.dungeon.flags.mapSword }, { text: '名聲 2900', ok: () => G.rep >= 2900 }] },
    star:  { rumor: 'r_star',  conds: [{ text: '取得「星圖」（派夥伴到雪頂峰採集）', ok: () => !!G.dungeon.flags.mapStar }, { text: '名聲 3500', ok: () => G.rep >= 3500 }] },
    hulao: { rumor: 'r_lubu',  conds: [{ text: '取得「虎牢關圖」（派夥伴到北原古道採集）', ok: () => !!G.dungeon.flags.mapHulao }, { text: '名聲 4100', ok: () => G.rep >= 4100 }] },
  },
  loc: {
    cave:  { rumor: 'r_cave',  conds: [{ text: '名聲 1400', ok: () => G.rep >= 1400 }] },
    isle:  { rumor: 'r_isle',  conds: [{ text: '取得「舊海圖」（夜間探索・桃溪河畔）', ok: () => !!G.dungeon.flags.mapIsle }, { text: '名聲 1300', ok: () => G.rep >= 1300 }] },
    north: { rumor: 'r_lubu',  conds: [{ text: '六月以後', ok: () => State.month() >= 6 }, { text: '名聲 1700', ok: () => G.rep >= 1700 }] },
  },
};
// 白天外出可能帶回的地圖：{ 採集地: [{ 需要的傳聞, 旗標, 名稱, skip 已經用不到了 }] }
const LOC_MAPS = {
  mist:  [{ rumor: 'r_sword', flag: 'mapSword', name: '劍冢殘圖' }],
  snow:  [{ rumor: 'r_star',  flag: 'mapStar',  name: '星圖' }],
  north: [{ rumor: 'r_lubu',  flag: 'mapHulao', name: '虎牢關圖' }],
};

const Secrets = {
  heard(rid) { return !!(G.mapRumors && G.mapRumors[rid]); },
  hear(rid) {
    if (!MAP_RUMORS[rid] || Secrets.heard(rid)) return null;
    G.mapRumors[rid] = G.day + 1;
    G.story.news = (G.story.news || 0) + 1;
    return MAP_RUMORS[rid].text;
  },
  def(kind, id) { return SECRETS[kind][id]; },
  // 這個地方現在的條件：二周目起的祕境多看客棧等級和名聲（sys-01 的 AreaMemo.AGAIN）
  conds(kind, id) { const d = Secrets.def(kind, id); return kind === 'area' ? AreaMemo.conds(id, d.conds) : d.conds; },
  // 聽過傳聞了嗎：二周目起，上一輪去過的祕境不用再聽一次
  known(kind, id) { return Secrets.heard(Secrets.def(kind, id).rumor) || (kind === 'area' && !!AreaMemo.again(id) && AreaMemo.prev(id)); },
  name(kind, id) { return kind === 'area' ? DUNGEONS[id].name : LOCATIONS.find(l => l.id === id).name; },
  check(kind, id) {
    const d = Secrets.def(kind, id);
    if (!d) return { ok: true };
    if (!Secrets.known(kind, id)) return { ok: false, hidden: true, why: '？？？' };
    // v245：這一輪已經通知過「開放了」的地方，不會再因為名聲關上（門檻調高以後舊存檔照樣進得去，包場辦砸扣了名聲也一樣）
    const opened = (G.story.mapOpen || {})[kind + ':' + id] != null;
    const miss = Secrets.conds(kind, id).find(c => !c.ok() && !(opened && /^名聲/.test(c.text)));
    return miss ? { ok: false, why: Secrets.vague(miss) } : { ok: true };
  },
  // v23：還沒達成的條件只給隱晦的說法
  vague(c) {
    if (c.short) return c.short;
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
    const heard = Secrets.known(kind, id);
    const conds = heard ? Secrets.conds(kind, id).map(c => `<li class="${c.ok() ? 'ok' : ''}">${c.ok() ? '✓ ' + c.text : '○ ' + Secrets.vague(c)}</li>`).join('') : '';
    const name = heard ? Secrets.name(kind, id) : '？？？';
    const desc = heard ? (kind === 'area' ? DUNGEONS[id].desc : LOCATIONS.find(l => l.id === id).desc) : '從沒聽說過的地方。也許哪天會有人提起它……';
    // 外出頁的地點卡：聽過傳聞的由 art-03 補上地點圖示，這裡不再放問號；沒聽過的問號放在同一個位置，字才會對齊
    const icon = kind === 'area' ? iconImg(heard ? DUNGEONS[id].icon : 'question', 32) : heard ? '' : iconImg('question', 32, 'loc38');
    const body = `<div><b>${name}</b><span class="ex-chip sec">祕境</span><small>${desc}</small>
      ${heard ? `<div class="sub">${kind === 'area' ? `共 ${floors} 層・` : ''}解鎖條件：</div><ul class="sec-conds">${conds}</ul>` : ''}</div>`;   // v217：沒聽說過的，條件全是問號，不列
    return kind === 'area' ? `<div class="spot locked secret ${heard ? '' : 'unknown'}">${icon}${body}</div>` : `<div class="loc locked secret ${heard ? '' : 'unknown'}">${icon}<div class="loc-main sec-main">${body}</div></div>`;
  },
  // v217：還沒聽說過的地方只留一張「？？？」，寫還有幾處（原本四、五張一模一樣的卡片排在一起）
  fold(L) {
    const q = (h) => / secret unknown"/.test(h), n = L.filter(q).length; if (n < 2) return L.join('');
    let one = false;
    return L.map((h) => { if (!q(h)) return h; if (one) return ''; one = true; return h.replace('<small>', `<span class="sec-n217">還有 ${n} 處</span><small>`); }).join('');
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
    const out = [];
    for (const mp of LOC_MAPS[loc.id] || []) {
      if (G.dungeon.flags[mp.flag] || !Secrets.heard(mp.rumor) || (mp.skip && mp.skip())) continue;
      if (power < loc.req && Math.random() < 0.5) continue;
      G.dungeon.flags[mp.flag] = true;
      G.story.news = (G.story.news || 0) + 1;
      out.push(`祕境線索「${mp.name}」`);
    }
    out.push(...Hide245.gather(who, loc, power));   // v245：隱藏祕境的線索（battle-12）
    return out;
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
    for (const [k, n] of [['mapMech', '偃師機關圖'], ['mapSword', '劍冢殘圖'], ['mapStar', '星圖'], ['mapHulao', '虎牢關圖'], ['mapIsle', '舊海圖'], ['mapXia', '流霞海圖'], ['mechCore', '偃甲心核'], ['swordRelic', '無名斷劍'], ['starStone', '瑤光星石'], ['halberd', '方天畫戟']]) if (f[k]) out.push(n);
    return [...out, ...Hide245.items()];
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
    // v220（作者 2026-12-27）：先提一句林子裡有一位她還沒想好要不要見，玄尾的事等古林開放那天晚上才說（m3_truth）
    const add = [say, ['player', '妳多久沒回去了？'], ['jiu', '有二十年了吧。林子裡還有一位熟人，奴家還沒想好要不要見。']];
    if (up >= 0) L.splice(up, 0, ...add); else L.push(...add);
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
      return ['偃甲巨像的齒輪一個接一個停了下來，胸口的艙門「喀」地彈開。', '裡面躺著一顆青色晶核，光還沒滅，是「偃甲心核」。', '你把它收進懷裡，隔著衣服都感覺得到它的溫度，還像心跳一樣輕輕地跳著。', '（獲得「偃甲心核」、石材 +40、名聲 +80、回春丹 ×2）']; } },
  // 孤峰劍冢
  swordwisp:  { name: '劍魂',     spr: 'wisp',   L: 68, tags: ['spirit'], atk: 1.1, pal: { o: '#0a1420', a: '#a0c8f0', c: '#f0f8ff', e: '#0a1420', w: '#ffffff' } },
  swordghost: { name: '劍客亡魂', spr: 'ghost',  L: 78, tags: ['spirit'], pal: { o: '#0a0c18', h: '#2a3048', w: '#e0e8f8', e: '#60a0ff', r: '#3a5a9a', a: '#c8d0e8', b: '#98a8c8' } },
  swordslave: { name: '劍奴',     spr: 'skeleton', L: 84, tags: ['undead'], atk: 1.1, pal: { o: '#10141a', w: '#d8e0e8', e: '#60c0ff' } },
  swordsoul:  { name: '無名劍魄', spr: 'soldier', L: 94, tags: ['spirit'], boss: true, mech: 'reflect', atk: 1.1, pal: { o: '#0a0e18', a: '#c8d8f0', b: '#8aa0c8', c: '#f0f8ff', e: '#80c0ff', y: '#e0e8f8' },
    reward: (x) => { x.flag('swordRelic', true); x.rep(100); Legends.schedule('yan'); x.potion('pill', 2);
      return ['劍魄化作千萬點白光，落回崖上那柄巨劍之中。', '巨劍「錚」的一聲斷成兩截，斷口處靜靜躺著一柄沒有名字的短劍，劍尖早就斷了。', '劍身上刻著一行小字：「劍在人在，劍歸人歸」。', '崖邊的積雪上有一行很淺的腳印，從崖頂一路往下，走進了劍冢深處。看來這個地方一直有人守著。', '（獲得「無名斷劍」、名聲 +100、回春丹 ×2）']; } },
  // 摘星台
  starfox:    { name: '星狐',     spr: 'fox',    L: 68, tags: ['spirit', 'beast'], pal: { o: '#0a0820', a: '#7a8aff', e: '#fff080', w: '#e0e8ff' } },
  jaderabbit: { name: '玉兔精',   spr: 'rat',    L: 73, tags: ['beast', 'spirit'], drop: ['osmanthus', 0.3], pal: { o: '#3a3a50', a: '#f0f0ff', b: '#c8c8e0', e: '#ff6080', w: '#ffffff' } },
  meteorgolem:{ name: '隕石傀儡', spr: 'golem',  L: 78, tags: ['stone', 'fire'], def: 1.3, pal: { o: '#100808', a: '#4a3a3a', b: '#2a2020', c: '#ff9040', e: '#ffe080' } },
  skywolf:    { name: '天狼星獸', spr: 'dog',    L: 94, tags: ['beast', 'spirit'], boss: true, mech: 'double', atk: 1.24, hp: 1.2, pal: { o: '#06061a', a: '#3a4a9a', b: '#22306a', e: '#f0f0ff', w: '#a0c0ff' },
    reward: (x) => { x.flag('starStone', true); x.rep(100); Legends.schedule('yaoguang'); x.potion('elixir', 1);
      return ['天狼星獸仰天長嘯，化作一道銀光，飛回了夜空。', '摘星台的正中央留下一顆淡藍色的石頭。湊近了看，裡面還有星星點點的光在轉。', '渾天儀上嵌著北斗七星，斗柄最末端那一顆的位置空著。凹槽的大小，跟這顆石頭差不多。', '這是「瑤光星石」。你剛把它拿起來，頭頂的北斗七星裡，有一顆暗了一下。', '（獲得「瑤光星石」、名聲 +100、九轉還魂丹 ×1）']; } },
  // 虎牢古關
  oldsoldier: { name: '古戰場亡兵', spr: 'skeleton', L: 84, tags: ['undead'], pal: { o: '#1a1408', w: '#e0d0a8', e: '#ff4020' } },
  warhorse:   { name: '赤色戰馬魂', spr: 'dog',    L: 89, tags: ['undead', 'beast'], hp: 1.2, pal: { o: '#1a0808', a: '#8a2a1a', b: '#5a1a10', e: '#ffd040', w: '#f0c0a0' } },
  banneret:   { name: '旗手亡魂', spr: 'soldier', L: 94, tags: ['undead'], def: 1.2, pal: { o: '#140a08', a: '#7a3a2a', b: '#5a2a1a', c: '#d0a040', e: '#ff4020', y: '#c8a888' } },
  halberdsoul:{ name: '畫戟戰魂', spr: 'soldier', L: 109, tags: ['spirit'], boss: true, mech: 'enrage', atk: 1.15, hp: 1.1, pal: { o: '#140404', a: '#b02a1a', b: '#7a1a10', c: '#f0c040', e: '#ff2020', y: '#ffd880' },
    reward: (x) => { x.flag('halberd', true); x.rep(120); Legends.schedule('lubu'); x.potion('elixir', 1);
      return ['戰魂舉起長戟，對著北方行了一個軍禮。殘甲一片片往下掉，還沒落到地上，就散成了紅色的霧。', '城樓上只剩一柄長戟斜插在地上，戟頭雕著月牙，戟桿上纏著褪色的紅纓。', '你使盡吃奶的力氣才把它拔起來。這東西少說有八十斤……', '（獲得「方天畫戟」、名聲 +120、九轉還魂丹 ×1）']; } },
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
  sword: { name: '孤峰劍冢', icon: 'knife', secret: true, gain: '古劍、寶物、劍譜', desc: '雲霧嶺最深處的孤峰，峰頂插滿古劍。每一柄劍，都是一位劍客留下來的。', floors: [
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
  star: { name: '摘星台', icon: 'star', secret: true, gain: '仙材、星石、稀世寶物', desc: '流星墜落以後，雪頂峰後面才露出來的古老高台。站在台上，星星近得好像伸手就摸得到。', floors: [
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
  q_mechmap: { hunt: true, floors: ['q4'], weight: 6, cond: (x) => Secrets.heard('r_mech') && !x.flag('mapMech'), make: (x) => ({
    title: '晶壁裡的銅匣', text: '一面水晶牆裡，封著一個刻滿齒輪花紋的銅匣。湊近了看，水晶是後來才長出來的，把整個匣子都包在裡面。',
    choices: [
      { text: '用力敲開水晶', fn: () => { x.flag('mapMech', true); x.stamina(-8); x.exp(30); return '你敲到虎口發麻，水晶才喀啦一聲裂開。銅匣裡是一卷畫滿機關的圖紙，正是「偃師機關圖」！圖上標著礦坑底下還有一層。（體力 -8、經驗 +30）'; } },
      { text: '讓懂行的人找機關', req: () => x.has('smith') || x.has('scholar'), reqText: '需要姜鐵兒、白墨或柳如煙同行',
        fn: () => { x.flag('mapMech', true); x.exp(40); return '「這裡有個暗扣。」夥伴伸手一按，水晶牆整片滑開。銅匣裡是一卷「偃師機關圖」，圖上標著礦坑底下還有一層！（經驗 +40）'; } },
    ] }) },
  r_bottle: { hunt: true, floors: ['river'], weight: 6, cond: (x) => Secrets.heard('r_isle') && !x.flag('mapIsle'), make: (x) => ({
    title: '漂流瓶', text: '一個封著蠟的瓷瓶順著溪水漂了過來，撞到一塊石頭，就卡在你腳邊的石縫裡。',
    choices: [
      { text: '撿起來打開', fn: () => { x.flag('mapIsle', true); return '瓶子裡是一張泛黃的「舊海圖」，上頭用硃砂圈出東海外的一座小島，旁邊寫著「蓬萊」。'; } },
    ] }) },
  // 偃師地宮
  y_blueprint: { once: true, make: (x) => ({
    title: '偃師手記', text: '牆上釘著一張發黃的手記：「吾製百具偃甲，唯此一具辨得酸甜苦辣。取名『謝夫』，願它代吾謝過這人間煙火。」',
    choices: [
      { text: '把手記抄下來', fn: () => { x.exp(30); return '「謝夫」……這個名字唸起來，好像在諧什麼音。你翻來覆去唸了幾遍都沒想出來，只好先把手記抄下來再說。（經驗 +30）'; } },
      { text: '讓白墨或柳如煙研究', req: () => x.has('scholar'), reqText: '需要白墨或柳如煙同行',
        fn: () => { x.exp(40); x.stone(10); return '「後面還有半頁，畫的是地宮的捷徑！」你們照著圖走，少繞了一大段路，還撿到一堆現成的石料。（經驗 +40、石材 +10）'; } },
    ] }) },
  y_gearlock: { once: true, make: (x) => ({
    title: '齒輪鎖', text: '一扇銅門上嵌著九個大小不一的齒輪。門縫底下漏出一線寶光。',
    choices: [
      { text: '讓姜鐵兒動手', req: () => x.has('smith'), reqText: '需要姜鐵兒同行', fn: () => { x.exp(40); return `「這種鎖我爹做過！」姜鐵兒捲起袖子，左撥一下，右推一下，九個齒輪全咬上了。門後放著 ${x.tool()}。（經驗 +40）`; } },
      { text: '硬撬（體力 -20）', req: () => x.attr('str') >= 45, reqText: '需要體魄 ≥ 450 的人同行', fn: () => { x.stamina(-20); return `撬棍都撬彎了，銅門才開了一條縫。你們側著身子擠進去，拿到了 ${x.treasure()}。（體力 -20）`; } },
      { text: '算了', fn: () => '你們記下這扇門的位置，轉身離開了。' },
    ] }) },
  boss_y3: { boss: 'colossus', cond: (x) => !x.boss('colossus'), make: bossEvent('colossus', '工坊最深處，一具三人高的銅製巨像撐著地站了起來，銅鏽一塊塊往下掉，胸口的青色晶核亮得刺眼。「……入、侵、者。」') },
  // 孤峰劍冢
  j_stele: { once: true, make: (x) => ({
    title: '劍冢碑', text: '山道盡頭立著一塊殘碑，上面的字是用劍刻出來的：「此冢唯葬劍，不葬人。劍客已遠，劍意猶存。三百年後，自有取劍人來。——燕」',
    choices: [
      { text: '對石碑拜一拜', fn: () => { x.exp(30); x.stamina(10); return '你剛直起腰，山道上就吹來一陣清風，從領口灌進衣服裡，身體一下子輕了不少。（經驗 +30、體力 +10）'; } },
      { text: '讓蘇嵐感受劍意', req: () => x.with('qing'), reqText: '需要蘇嵐同行', fn: () => { const c = x.G.companions.qing; c.attr.speed = Math.min(100, c.attr.speed + 3); x.exp(40); return '蘇嵐閉上眼，指尖順著碑上的刻痕走，走到一半猛地縮回來。「……好純粹的劍意。」（蘇嵐身法 +3、經驗 +40）'; } },
    ] }) },
  j_rain: { once: true, make: (x) => ({
    title: '劍雨', text: '坑底的劍一齊震了起來，「錚錚」作響。你們還沒退開，成百上千柄劍已經騰空而起！',
    choices: [
      { text: '全力閃避（身法 ≥ 500）', req: () => x.attr('speed') >= 50, reqText: '需要身法 ≥ 500 的人同行', fn: () => { x.exp(50); return `你們在劍雨裡左閃右躲，最後躲進坑底一個沒有劍落下來的角落，地上放著 ${x.treasure()}。（經驗 +50）`; } },
      { text: '讓鐵山擋住（金鐘罩）', req: () => x.with('shan'), reqText: '需要鐵山同行', fn: () => { x.stamina(-10); x.exp(40); return '「都躲到俺後面！」劍雨打在金光上，叮叮噹噹響成一片。等劍雨停了數一數人頭，一個都沒少，也沒有人受傷。（體力 -10、經驗 +40）'; } },
      { text: '趕快撤退（體力 -25）', fn: () => { x.stamina(-25); return '你們連滾帶爬逃出劍雨的範圍。衣服破成一條一條，手臂和腿上也被劃了好幾道口子。（體力 -25）'; } },
    ] }) },
  boss_j3: { boss: 'swordsoul', cond: (x) => !x.boss('swordsoul'), make: bossEvent('swordsoul', '崖邊的巨劍浮了起來，劍光聚成一個白衣人影。它沒有臉，該長眼睛的地方是兩道劍鋒。「……拔劍。」') },
  // 摘星台
  x_star: { once: true, make: (x) => ({
    title: '星光燈籠', text: '一盞石燈籠裡的星光熄了。燈座底下，一隻小星狐縮成一團，抖得尾巴尖都在晃。',
    choices: [
      { text: '把燈籠點亮', fn: () => { x.exp(30); x.item('osmanthus', 1); return '你用火摺子點亮燈籠。星狐蹭了蹭你的手，放下一枝月桂，一溜煙跑了。（經驗 +30、月桂 ×1）'; } },
      { text: '讓九娘跟牠說話', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { x.exp(40); return `「乖，不怕。」星狐的尾巴不抖了，叼來一件東西放在九娘腳邊：${x.treasure()}。（經驗 +40）`; } },
    ] }) },
  x_lake: { once: true, make: (x) => ({
    title: '湖中星影', text: '湖面上倒映著一個少女的身影。你回頭看，身後沒有人。再往湖裡看，她還在，還對你笑了笑。',
    choices: [
      { text: '朝她揮揮手', fn: () => { x.exp(40); x.aff(5); return '少女也抬起手，揮到一半，身影就碎成了滿湖星光。湖面上飄來很輕的一句：「……謝謝你。」（經驗 +40、同行夥伴好感 +5）'; } },
      { text: '捧一把湖水喝', fn: () => { x.stamina(30); return '湖水入口冰涼甘甜，嚥下去卻發熱，一股靈氣從喉嚨直走到腳底。（體力 +30）'; } },
      { text: '朝湖裡丟一顆石子', fn: () => { x.aff(-3); return `倒影碎成一片。等水面平了，少女已經不見了。${x.who === 'player' ? '' : `${x.name}看了你一眼：「……你這人，真不解風情。」（同行夥伴好感 -3）`}`; } },
    ] }) },
  boss_x3: { boss: 'skywolf', cond: (x) => !x.boss('skywolf'), make: bossEvent('skywolf', '渾天儀轟然停轉，夜空中的天狼星墜了下來，化作一頭渾身星光的巨狼。它擋在一顆淡藍色的石頭前，齜牙低吼。') },
  // 虎牢古關
  h_banner: { once: true, make: (x) => ({
    title: '殘破的帥旗', text: '斷牆下壓著一面殘破的帥旗。撥開碎磚，旗面上一個斗大的「呂」字還認得出來。',
    choices: [
      { text: '把帥旗插回牆上', fn: () => { x.exp(40); x.rep(20); return '帥旗一插上去，遠處列陣的亡魂全都停下了腳步，連甲片的聲音也跟著停了。（經驗 +40、名聲 +20）'; } },
      { text: '讓沈硯看看', req: () => x.with('shenyan'), reqText: '需要沈硯同行', fn: () => { x.exp(40); return `「不是普通的旗。旗桿是空的，裡面藏了東西。」沈硯擰開桿頭，抽出 ${x.treasure()}。（經驗 +40）`; } },
    ] }) },
  h_beacon: { once: true, make: (x) => ({
    title: '千年烽火', text: '烽火台上的火盆燒了一千年。盯著火焰看久了，會看見裡面有馬、有人、有刀槍，是當年的兵馬在廝殺。',
    choices: [
      { text: '往火裡添一把柴', fn: () => { x.exp(50); x.stamina(15); return '火光一亮，亡魂們全都轉過頭來。你們的手都按上了兵器，它們卻站直身子，向你們行了一個軍禮。（經驗 +50、體力 +15）'; } },
      { text: '讓玄塵超渡亡魂', req: () => x.with('xuan'), reqText: '需要玄塵同行', fn: () => { x.exp(60); x.rep(30); return '玄塵掐著手訣唸起往生咒，唸到第三遍的時候，烽火變成了金色。「一千年了，他們都想回家。」（經驗 +60、名聲 +30）'; } },
    ] }) },
  boss_h3: { boss: 'halberdsoul', cond: (x) => !x.boss('halberdsoul'), make: bossEvent('halberdsoul', '城樓上舞戟的人影停了下來。那是一具穿著殘甲的戰魂，手裡的長戟纏著紅纓，月牙刃上寒光閃閃。它轉過身，戟尖指向你們。') },
});

// ---------------- 祕境背景 ----------------
const LGX = {
  armillary(g, x, y, rad, c) {
    g.save(); g.strokeStyle = c; g.lineWidth = 1.5;
    for (const [rx, ry] of [[rad, rad * 0.35], [rad * 0.35, rad], [rad, rad]]) Hard201.run(g, () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.stroke(); });   // v201：畫成一格一格的
    g.restore(); BGX.disc(g, x, y, 4, '#f0e8a0');
  },
};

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
    bio: '頭髮和眉毛全白了，臉卻還是二十多歲青年的樣子。三百年前一劍封住孤峰劍冢，從此下落不明。非常愛喝茶，最討厭別人叫他「老前輩」。',
    chat: ['這茶的火候差了一點。……不過，還能喝。', '劍？早就不拔了。上一次認真拔劍……大概是三百年前吧。', '「老前輩」三個字，再讓我聽到一次，你就去後院劈柴。', '客棧熱鬧，挺好。劍冢太安靜了。', '你端盤子，下盤不穩。來，我教你。'],
  },
  xiefu: {
    name: '謝夫', title: '偃甲廚師', lv: 47, attr: { cook: 92, speed: 70, charm: 12, str: 60 }, salary: 20, likes: ['鮮', '香'], spec: { cu: ['仙膳'], cat: ['炒菜', '蒸燉'] },
    bio: '三百年前偃師打造的機關人，胸口的「偃甲心核」一亮，就會開始做菜。說話一板一眼，月俸只要二十文，拿去買機油。名字是主人取的，據說是個「諧音」，誰也聽不懂。',
    chat: ['今日食材新鮮度：九成二。合格。', '火候：七分。翻鍋：三次。誤差：零。', '主人說過：「料理，是讓人幸福的機關。」謝夫，還在學習。', '少掌櫃剛才的表情，已記錄。第四十七種。分類：「好吃」。', '機油……不夠了。可以用香油代替嗎？'],
  },
  lubu: {
    name: '呂布', title: '跑堂（自稱）', lv: 94, attr: { cook: 8, speed: 96, charm: 34, str: 98 }, salary: 250, likes: ['醇', '辣'], spec: { cu: ['鼎嶽'], cat: ['燒烤'] },
    bio: '自稱「呂奉先」的魁梧男子，頭上插著兩根長長的雉雞翎，說自己是從一千多年前「迷路」過來的。端盤子快到看不見影子，只是常常連客人的桌子一起端走。',
    chat: ['人中呂布，堂中跑堂！客官，您的麵——到！', '吾的方天畫戟，今日拿來挑菜單，順手得很！', '赤兔呢？赤兔去哪了？……喔，牠在後院吃青苗種的菜。', '這桌客人說要「快」？哈哈哈，天下沒有比吾更快的跑堂！', '少掌櫃，吾能不能把「天下無雙」四個字刻在托盤上？'],
  },
  yaoguang: {
    name: '瑤光', title: '星宮謫仙', lv: 68, attr: { cook: 58, speed: 66, charm: 70, str: 62 }, salary: 200, likes: ['甜', '清'], spec: { cu: ['仙膳'], cat: ['甜品'] },
    bio: '北斗第七星「瑤光」墜落凡間化成的少女。什麼都一學就會，就是人間的規矩一竅不通。第一次見到糖葫蘆的時候，盯著看了整整半個時辰。',
    chat: ['天上什麼都有，就是沒有糖葫蘆。……那我不回去了。', '今天有位客人對我說「謝謝」。我回了三次「不客氣」，他就跑了。', '從天上看下來，桃溪鎮只是一個光點，跟指甲差不多大。原來裡面住了這麼多人呀。', '{P}，「打烊」是什麼意思？可以不要打烊嗎？', '星星會眨眼，是因為它們在偷看人間喔。'],
  },
});
COMPANION_ORDER.push('xiefu', 'yaoguang', 'yan', 'lubu');
Object.assign(OUTING_TALK, {
  yan: ['跟緊。這種地方的妖物，我閉著眼也砍得到。', '我有三百年沒跟人一起走過夜路了。現在反倒走習慣了。'],
  xiefu: ['感應到：山珍菌類三株，可入鍋。', '夜視明珠：已開啟。少掌櫃，請走在謝夫身後。'],
  lubu: ['哈哈哈！區區小妖，吾一戟一個！', '這月色，讓吾想起了虎牢關……'],
  yaoguang: ['夜裡的人間也好漂亮。', '那顆是天權，那顆是玉衡……我的家在那裡。'],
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
    { lines: [['yan', '……這壺茶是誰泡的？'], ['player', '我泡的。不好喝嗎？'], ['yan', '水太滾，茶葉燙傷了。'], ['yan', '……不過這三百年來，還是第一次有人特地替我泡茶。下次水滾了，先等三口氣的工夫再沖。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '深夜，後院有劍風聲。劍無歸在月光下練劍，每一招都放得很慢，連{季:飄下來的花瓣|飄下來的葉子|落葉|屋簷上飄下來的雪}停在劍身上，都沒有滑下去。'], ['yan', '看清楚了嗎？用劍先要練「準」。快，是以後的事。'], ['yan', '跑堂也是一樣。步子走得那麼急，菜盤早晚會打翻。'], ['narr', '你跟著比劃了幾招。收劍的時候，你覺得腳步比平常輕了不少。']], reward: { attr: ['speed', 4] } },
    { lines: [['yan', '三百年前，我有一位知己。他是個廚子，在山下擺了一個茶攤。'], ['yan', '他老是說，總有一天要開一間客棧，讓天下的劍客都有個地方歇腳。'], ['yan', '客棧他到最後也沒有開成。等我封完劍冢的門出來，他已經老死了，我連最後一面都沒有見到。'],
    ['yan', '我不想再看著身邊的人老去，就又回到劍冢裡。這一待，就是三百年。'], ['yan', '……你這間客棧，跟他說的一模一樣。'], ['yan', '所以，我就留下來了。']], reward: { rep: 120 } },
  ],
  xiefu: [
    { lines: [['xiefu', '少掌櫃。謝夫有一個問題。'], ['xiefu', '客人說「好吃」的時候，為什麼要笑？笑，不會讓食物變得更好吃。'], ['player', '因為吃到好吃的東西，心裡就會開心啊。一開心，嘴巴自己會咧開。'], ['xiefu', '開心……記錄中。謝夫，也想試試看。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '謝夫僵在灶台前面，鍋裡的菜都糊了，它一動也不動，胸口的心核忽明忽暗。'], ['lian', '它、它怎麼了？'], ['player', '……是不是累壞了？來，我們幫它上點燈油，再把齒輪擦一擦。'], ['narr', '你們手忙腳亂地幫謝夫上油、清灰，擦黑了好幾條抹布。過了一個時辰，心核終於又亮了起來。'], ['xiefu', '……機關恢復正常。多謝。心核有一點發燙，查不出原因。']], reward: { attr: ['cook', 3] } },
    { lines: [['xiefu', '主人在最後一份手記裡寫：「希望我做的偃甲，有一天能替別人煮一碗讓人想家的湯。」'], ['xiefu', '謝夫，研究了三百年。這一碗，終於熬出來了。'], ['narr', '謝夫端出一碗清湯。你喝了一口，眼淚就掉了下來。小時候叔父煮給你喝的湯，就是這個味道。'], ['xiefu', '少掌櫃，流眼淚了。按照主人的手記，這就叫做「好吃」。']], reward: { recipe: 'homesoup', attr: ['cook', 3] } },
  ],
  lubu: [
    { lines: [['lubu', '少掌櫃！吾今日一人端了一百二十盤菜！'], ['player', '……然後摔了三十盤。'], ['lubu', '哈哈哈！勝敗乃兵家常事！明日吾端兩百盤！'], ['lian', '拜託{你}慢一點……']], reward: { attr: ['speed', 3] } },
    { lines: [['narr', '深夜，呂布一個人坐在屋頂上望著北方。'], ['lubu', '……少掌櫃。吾當年負過很多人，很對不起他們。'], ['lubu', '義父、主公、兄弟……吾這輩子一直在換地方，沒有一處吾想留下來。'], ['lubu', '這裡的飯很好吃，大家也很吵。……吾不想再換地方了。'],
    ['player', '那就別換了。灶房每天都會替你留一份飯，大碗的。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '一個鬧事的惡霸帶著二十個打手衝進客棧，第一腳就踹翻了一張凳子。'], ['lubu', '……在吾的客棧鬧事？'], ['narr', '呂布拿起托盤。一眨眼的工夫，二十個打手整整齊齊地躺在門外，桌上的茶一滴也沒灑。'], ['lubu', '客官，您的茶。請慢用。'], ['narr', '「雲來客棧的跑堂，一個人打退了二十個人。」那天還沒打烊，整個縣城就都在講這件事了，而且越講人數越多。']], reward: { rep: 150 } },
  ],
  yaoguang: [
    { lines: [['yaoguang', '{P}，這個叫「糖葫蘆」的東西，可以每天吃嗎？'], ['player', '吃太多會牙疼喔。'], ['yaoguang', '牙疼……星星不會牙疼。'], ['yaoguang', '那我一天吃三串就好。……四串可以嗎？']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '夜裡，瑤光坐在後院，抱著膝蓋看北斗七星。'], ['yaoguang', '勺柄最後面，那個位置空了，你看得出來嗎？那是我的位置。'], ['yaoguang', '天上的姊姊們在叫我回去。可是……'], ['yaoguang', '在天上，我就只是一個光點。在這裡，大家都會叫我的名字，一天叫好多遍。'],
    ['player', '瑤光，夜裡涼，進來喝湯。'],
    ['yaoguang', '……嗯，就是像這樣叫我。我喜歡聽。'], ['narr', '她朝天上伸出手。北斗七星裡，空著的那個位置閃了一下。']], reward: { attr: ['speed', 4] } },
    { lines: [['yaoguang', '我學會做一道菜了！叫「星落銀河」，糖絲要拉得好細好細，拉成銀河的樣子。'], ['lian', '……這樣的擺盤，縣城金鼎樓的師傅看了也要服氣呀！'], ['yaoguang', '因為我看過真正的銀河呀。'], ['narr', '那天晚上，好幾桌客人吃完甜品，都跑到門口去看天。']], reward: { rep: 120, recipe: 'starriver' } },
  ],
});
// 好感 100（v103 以前是 95）：瑤光可告白；劍無歸收徒、謝夫認主、呂布……想認你當義父
Object.assign(ROMANCE, {
  yaoguang: {
    ask: [['narr', '流星雨的夜晚，瑤光拉著你爬上客棧的屋頂。'], ['yaoguang', '{P}，天上的姊姊們說，只要我願意，隨時可以回去。'], ['yaoguang', '可是我想留在這裡。留在……你身邊。'], ['yaoguang', '還有一句話，我藏了好久。現在心願都完成了，可以說給你聽了。'], ['yaoguang', '人間的人喜歡上一個人，要怎麼說呀？……我喜歡你。這樣說對嗎？']],
    yes: [['yaoguang', '……被人喜歡，臉會這麼燙呀。天上沒有這種事。'], ['narr', '那一夜瑤光在屋頂上一直笑，笑到流星雨都下完了。']],
    no: [['yaoguang', '……嗯，我懂了。人間的喜歡有很多種。'], ['yaoguang', '那我就當你最好的朋友。每天晚上我幫你看星星，少了一顆就馬上告訴你。']],
  },
  yan: { famTag: '師徒', family: [['narr', '月下，劍無歸把那柄無名斷劍放在你手裡。'], ['yan', '三百年來，我沒收過徒弟。'], ['yan', '你的劍法不成樣子，茶也泡得普通。可是你守著這間客棧的樣子，跟我那位故人守茶攤的時候一模一樣。……叫聲師父吧。'],
  ['player', '……師父。這樣叫可以嗎？'], ['yan', '……嗯。記住，以後不准叫我老前輩。'], ['yan', '我的徒弟總要會一招像樣的。看好了，這一招叫「劍氣縱橫」。'], ['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +5，學會群體劍招「劍氣縱橫」）']],
    gift: () => { const p = G.companions.player; p.attr.str = Math.min(100, p.attr.str + 5); p.attr.speed = Math.min(100, p.attr.speed + 5); } },
  xiefu: { famTag: '家人', family: [['xiefu', '少掌櫃。謝夫有一個請求。'], ['xiefu', '主人走了以後，謝夫，一直在找「下一位主人」。可是現在，謝夫不找了。'], ['xiefu', '謝夫想要的，是……「家人」。這個詞，使用正確嗎？'], ['player', '完全正確。'], ['narr', '謝夫胸口的心核，青色的光慢慢退了下去，亮成橙色。（謝夫廚藝 +5）']],
    gift: () => { const c = G.companions.xiefu; c.attr.cook = Math.min(100, c.attr.cook + 5); } },
  lubu: { get famTag() { return Gender.is() ? '義母' : '義父'; }, family: [['lubu', '少掌櫃！吾想了三天三夜，決定了一件大事！'], ['player', '……什麼事？'], ['lubu', '吾，呂奉先，要拜汝為{義父|義母}！'], ['player', '等等等等，你看起來比我大二十歲——'], ['lubu', '年紀不重要！這次吾發誓，絕對不會再換{義父|義母}了！'], ['narr', '在全客棧的爆笑聲中，你莫名其妙多了一個比你高兩個頭的「義子」。（呂布全能力 +30、名聲 +80）']],
    gift: () => { const c = G.companions.lubu; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 80; } },
});
// 後日談
Object.assign(EPILOGUES, {
  yan: '劍無歸在後院種了一片茶樹。哪一年採得成新茶，也許會有幾位白髮蒼蒼的劍客遠道而來，把劍往桌邊一靠，就等他親手泡的那杯茶。',
  xiefu: '謝夫的「讓人想家的湯」，往後多半是雲來客棧的招牌。有人問它是誰造的，它大概會挺起胸口：「謝夫，是主人造的。這碗湯，是客棧的家人，教謝夫煮的。」',
  lubu: '呂布想在門口掛一塊「人中呂布，堂中跑堂」的匾額。要是真的掛上去，桃溪鎮大概再也沒有人敢吃霸王餐了。',
  yaoguang: '瑤光說，以後每年七夕都要在屋頂上擺一桌甜品，請天上的姊姊們下來嚐嚐。姊姊們也許會說要帶她回去，也許吃著吃著就忘了這回事。',
});
Object.assign(EPI_TIERS, {
  yan: { low: '劍無歸哪天說不定會留下一壺茶，又回孤峰劍冢去。等你發現，茶大概還溫著，人已經走遠了。', mid: '劍無歸看樣子還會在客棧住下去。泡茶、看雲，心情好的時候，可能會拿根筷子指點夥計們兩招。',
    family: '劍無歸把一身劍法傳給了你。再過些年，「雲來客棧的掌櫃會劍術」說不定會變成江湖上的一則傳說。真有人來問，他大概只管在後院喝茶，當沒聽見。' },
  xiefu: { low: '謝夫的心核最近暗了一點。說不定哪天，它做完一碗白粥，就不會再亮起來了。', mid: '謝夫往後大概還是每天卯時三刻點火，誤差不會超過一眨眼的工夫。客人們多半也照樣說，它做的菜「精準得讓人安心」。',
    family: '謝夫學會笑了，只是嘴角還有點卡。它說那個表情叫「家人」，照它推算，往後會是它記錄過最多次的一種表情。' },
  lubu: { low: '說不定哪天早上，呂布會留下一句「吾去找赤兔」，就再也不回來了。', mid: '呂布往後應該還是全縣最快的跑堂。至於桌子，每個月大概還是要撞壞兩張。',
    family: '呂布逢人就說：「這是吾的{義父|義母}！」往後你恨不得找個地洞鑽進去的日子，還多著呢。不過這一次，他應該是真的不換了。' },
  yaoguang: { low: '說不定哪個流星雨的夜晚，瑤光就回天上去了。到時候北斗大概又是七顆星。', mid: '瑤光說不定會成為桃溪鎮最搶手的甜品師傅。孩子們現在就叫她「星星姊姊」，往後大概要從街頭叫到街尾。',
    love: '瑤光說她不回天上了，要每天坐在櫃檯後面陪你算帳。北斗往後恐怕都只有六顆星，欽天監大概要年年上奏，年年查不出原因。' },
});

// ---------------- 傳說夥伴的入夥條件 ----------------
const LEGENDS = {
  xiefu:    { arrive: 2, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    intro: [['narr', '一大早，客棧門口站著一個渾身銅綠的「人」。它的胸口空著一個圓圓的洞。'], ['xiefu', '謝夫，感應到了偃甲心核。位置：這間屋子，裡面。'], ['xiefu', '謝夫想在這裡借住。房錢，謝夫會用工作來抵。'],
    ['player', '（它胸口那個洞……跟我們從地宮帶回來的那顆心核一樣大。）'], ['narr', '機關人謝夫在客棧住了下來。等它住上一兩天，晚上再去和它談談。']],
    yes: [['xiefu', '這間客棧的廚房……有三座灶台、兩層蒸籠，刀具也齊全。'], ['xiefu', '這間廚房，合乎規矩。謝夫，願意在這裡掌勺。'],
    ['player', '等等，所以這幾天，你都在檢查我們的廚房？'],
    ['xiefu', '是。謝夫檢查完畢。只有抹布不合格，謝夫，已經換掉了。'], ['narr', '你把偃甲心核放回謝夫的胸口。它亮起青色的光，抬起手，對你行了一個生硬的禮。'], ['narr', '偃甲廚師謝夫加入了！']],
    no: [['xiefu', '謝夫查驗過廚房了……灶台數量不足、菜刀鈍度超標、抹布摺角也不夠方正。'], ['xiefu', '主人說過，好廚師，要待在好廚房裡。謝夫，再等等。']] },
  yan:      { arrive: 3, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    // v164（作者 2026-12-20「讓劍無歸跟瑤光在劇情中補充，為何無名劍魄跟天狼被打倒後，他們會下山加入主角的陣營」）：
    //   住進來時說明為什麼下山（斷劍上的那行字是他刻的，他跟自己約好劍被帶下山就跟著下山），加入時說為什麼留下、報上名字。
    //   不提師弟、茶攤故人、劍心魔（茶約和心事才揭露）
    // v231（作者 2026-12-28「劍無歸來訪的劇情，再更有滄桑感跟神秘感一點」）：沒有人聽見他進門、付一枚沒人認得的舊銅錢、斷劍自己響了一聲。
    //   「夠喝一壺茶」是山下那位擺茶攤的故人，茶約才揭露。演出在 ui-06 的 YAN231，照句子開頭對，改字要一起改
    intro: [['narr', '天剛亮，溪上的霧漫到了門檻邊。你低頭點櫃檯上的燈。'],
    ['narr', '再抬起頭，門裡已經站著一個人，頭髮是白的，衣服也是白的。你沒聽見開門的聲音，也沒聽見腳步聲。'],
    ['narr', '他看起來才二十幾歲，肩上落著一層霜，進了屋子也沒有化。'],
    ['yan', '我要一壺茶，再要一間房。窗子要看得見雲霧嶺。'],
    ['narr', '他在櫃檯上放了一枚銅錢。錢面磨得快看不出字了，上面的年號，你只聽說書先生講過。'],
    ['player', '客官，這種錢……現在恐怕花不出去了。'],
    ['yan', '是嗎。我上次下山的時候，這一枚可以喝一壺茶。'],
    ['player', '你上次下山，是什麼時候？'],
    ['yan', '那時候，門口這條溪上還沒有橋。'],
    ['narr', '你收在櫃檯底下的那柄斷劍，忽然自己響了一聲，聲音很輕，拖了很久才停。他低頭看著櫃檯，等聲音停了才開口。'],
    ['yan', '……它還認得我。'],
    ['player', '這是你的劍？劍身上刻著「劍在人在，劍歸人歸」……'],
    ['yan', '那行字是我刻的。三百年前，我把劍交給劍魄看著，跟自己約好，哪天有人打得贏劍魄，把劍帶下山，我就跟著下山。'],
    ['yan', '一開始我還數日子。數到後來，連自己在等什麼都快忘了。'],
    ['yan', '崖上那柄巨劍斷掉的時候，我在劍冢裡聽見了。我不敢相信真的有這一天，坐了很久才站起來。'],
    ['player', '那這柄劍，你要拿回去嗎？'],
    ['yan', '先放你那裡。我在這裡住幾天，看看把它帶下山的是什麼樣的人。'],
    ['yan', '茶送到房裡就好。別泡太久，泡久了會苦。'],
    ['narr', '他往樓上走。那幾階老木板誰踩都會響，他踩過去，一點聲音也沒有。白髮劍客住了下來，等他住上一兩天，晚上再去和他談談。']],
    yes: [['yan', '這幾天我看你們開店、打烊，從早上吵到晚上。'], ['yan', '這間客棧配得上那柄劍。'],
    ['yan', '劍你留著。上面刻著「劍在人在，劍歸人歸」，它留在這裡，我也留在這裡。山上安靜了三百年，我也安靜夠了。'],
    ['yan', '我叫劍無歸。往後我喝的茶，要用最好的茶葉。還有，別叫我「老前輩」。'], ['narr', '白髮劍仙劍無歸加入了！']],
    no: [['yan', '茶不錯，人也不錯。店小了點，江湖上來一陣風浪，怕是撐不住。'], ['yan', '等你把店做大些，再來請我喝茶。']] },
  yaoguang: { arrive: 3, need: () => G.innLevel >= 4 && G.rep >= 3000, needText: '客棧升到第四級「大客棧」、名聲 3000',
    intro: [['narr', '下雪的清晨，天還沒亮，一個少女推開客棧大門。衣裳上星光點點，手裡緊緊握著一串糖葫蘆。'], ['yaoguang', '請問……這裡有一顆藍色的石頭嗎？那是我的。'],
    // v164：說明為什麼天狼被打倒後她才下山（見上面劍無歸那一段的註解）；不提星願會講的事（天上的規矩、姊姊、星燈）
    ['player', '藍色的石頭……妳是說摘星台上那一顆？'],
    ['yaoguang', '嗯。流星掉下來的那天，我的石頭滾到台子上去了。有一頭天狼趴在前面不肯走，說有了星石的光，牠就能回天上。我一靠近，牠就露出牙齒。'],
    ['yaoguang', '後來，石頭的光往山下走了。我就跟著它走呀走，走到這裡來了。'],
    ['yaoguang', '還有，這個紅紅的、甜甜的、會黏牙齒的東西，叫什麼名字？我剛才盯著它看了半個時辰。'],
    ['player', '那個叫糖葫蘆。石頭的事妳先進來坐下再說，外頭雪大。'], ['narr', '那位少女住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['yaoguang', '我在天上看過喔。人間最吵、最亮的那個光點，就是這裡。'],
    ['yaoguang', '天狼守著石頭的時候，我一個人在雪地裡等，肩膀上的雪都積厚了。你們把石頭帶下山，我才找得到這裡。'],
    ['yaoguang', '星石你留著吧。它在這裡，我就可以不回去了，對不對？'],
    ['player', '等等，那如果我把星石還給妳……'],
    ['yaoguang', '我不收。{P}，就算你把星石還給我，我也會再把它弄丟在這裡的。'],
    ['yaoguang', '對了，我還沒說過我的名字。我叫瑤光。'], ['narr', '星宮謫仙瑤光加入了！']],
    no: [['yaoguang', '這裡好暖和。可是……還不夠亮。'], ['yaoguang', '天上的姊姊們說，我要找到一個「全天下最亮的地方」，才能留下來。']] },
  lubu:     { arrive: 3, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '「轟」的一聲，客棧大門差點被整扇撞飛。一個頭插雉雞翎的巨漢威風凜凜地站在門口，背後還探進來一顆赤紅色的馬頭。'], ['lubu', '吾乃呂奉先！聽說吾那桿方天畫戟就在這間店裡——哼，敢收吾的戟，膽子倒是不小！'], ['lubu', '戟先寄放在汝這裡！吾一路趕來，肚子餓得像在打雷，先切十斤熟牛肉來，再給赤兔準備兩斗上好的草料！'],
    ['player', '十斤牛肉？還有，我們的大門快被你撞散架了……'],
    ['lubu', '門太小了！明天吾幫汝拆掉門框，換一扇大的，赤兔也要進來歇腳！牛肉先上！'], ['player', '馬不能進大堂啊！'], ['narr', '自稱呂布的巨漢住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['lubu', '天下名樓！好！好一個天下名樓！'], ['lubu', '吾呂奉先，只在天下第一的地方效力！從今天起，吾就是這裡的跑堂！'], ['player', '……跑堂？不是護院？'], ['lubu', '人中呂布，堂中跑堂！端盤子也要天下無雙！哈哈哈哈！'], ['narr', '「跑堂」呂布加入了！']],
    no: [['lubu', '這間店……太小了！連赤兔轉個身都嫌擠，吾呂奉先怎麼能委屈在這裡！'], ['lubu', '等這裡成了「天下名樓」、門夠寬了，吾再考慮考慮！']] },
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
  legendQuest('l_yan', 'yan', 'r_sword', 'mapSword', '劍冢殘圖', '白天派夥伴到「雲霧嶺」採集（名聲 2900 才能進劍冢）', 'swordsoul', 'sword', '無名斷劍'),
  legendQuest('l_yaoguang', 'yaoguang', 'r_star', 'mapStar', '星圖', '白天派夥伴到「雪頂峰」採集（名聲 3500 才能上摘星台）', 'skywolf', 'star', '瑤光星石'),
  legendQuest('l_lubu', 'lubu', 'r_lubu', 'mapHulao', '虎牢關圖', '白天派夥伴到祕境採集地「北原古道」（名聲 4100 才能進古關）', 'halberdsoul', 'hulao', '方天畫戟'),
);
QUESTS.forEach(q => { QUEST[q.id] = q; });
