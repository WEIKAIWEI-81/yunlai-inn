// 劇情第 2 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v26quests、v27quests

;
// ===== [v26quests.js] 專屬道具、支線加長與共同支線 =====
// ============================================================
//  v26 支線：
//  ・專屬道具（SIGNATURE）：完成夥伴的專屬支線就拿到，只對本人有效，不佔裝備格，會帶到下一輪
//  ・專屬支線分難度：布衣照舊（只看好感）；英才多一步「託付」（要準備東西）；
//    豪傑多兩步（託付＋試煉）；傳說多三步（託付＋試煉＋境界——能力要練到很高，得靠多周目）
//  ・共同支線（ENSEMBLES）：兩三位以上的夥伴一起參與；其中兩條會影響主線的結果
// ============================================================
const SIG_STAT = { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健', spd: '迅捷', per: '洞察', cook: '廚藝', charm: '口才', speed: '身法', str: '體魄', art: '才藝' };
const SIG_BIZ = ['cook', 'charm', 'speed', 'str', 'art'];
// tier：2 良品（布衣）｜3 珍品（英才）｜4 稀世（豪傑）｜5 傳說；經營能力用內部刻度（畫面 ×10）
const SIGNATURE = {
  lian:     { name: '爹的字條香囊', tier: 2, icon: 'sig_charm',  cook: 5, charm: 2, lore: '許婆帶來的那張字條，她縫進香囊裡貼身帶著。缺了口的刀留在灶房，這張字條跟著她走。' },   // v159：原本是「林家主刀」，專屬道具不放兵器類的東西
  mo:       { name: '青石帳本',     tier: 2, icon: 'sig_book',   charm: 5, art: 2, lore: '一村人領到的賑糧，一筆一筆都記在上面。' },
  miao:     { name: '老桃核護符',   tier: 2, icon: 'sig_charm',  str: 4, ling: 40, lore: '埋下去的桃核發了芽，剩下的這一顆掛在脖子上。' },
  shan:     { name: '平安旗角',     tier: 2, icon: 'sig_flag',   def: 90, str: 3, lore: '鏢旗磨破的那一角，他剪下來繫在手腕上。「平安」兩個字還在。' },   // v159：原本是「平安鏢旗」
  moyu:     { name: '鷹羽髮飾',     tier: 2, icon: 'sig_tassel', per: 60, spd: 40, lore: '白狼走的那年，山上的鷹掉了三根羽毛。他用皮繩把羽毛紮起來，一直綁在頭髮上。' },   // v159：原本是「鷹羽箭囊」
  aniu:     { name: '娘縫的墊肩',   tier: 2, icon: 'sig_cloth',  str: 6, def: 40, lore: '針腳歪歪扭扭，扛再重的擔子肩膀也不疼。' },
  hongxiao: { name: '舊舞鞋',       tier: 2, icon: 'sig_shoe',   art: 6, agi: 40, lore: '鞋尖補過七次。最後一折，是穿著它跳完的。' },
  xiaoqi:   { name: '第七枚銅板',   tier: 2, icon: 'sig_coin',   art: 4, speed: 3, spd: 40, lore: '師父只刻了一半，剩下的半個「七」字是他自己補完的。' },
  qiushui:  { name: '下游的河燈',   tier: 2, icon: 'sig_lamp',   str: 4, speed: 3, lore: '每年放一盞，今年這一盞留在了船頭。' },
  laohuai:  { name: '接枝麻繩',     tier: 2, icon: 'sig_tassel', str: 5, charm: 2, lore: '綁過三百棵新苗的麻繩，他編成手繩戴著。那個繩結只有他打得出來。' },   // v159：原本是「嫁接小刀」
  qing:     { name: '山門木劍穗',   tier: 3, icon: 'sig_tassel', wu: 80, spd: 60, agi: 40, lore: '第一把木劍上解下來的，褪了色的青穗。' },
  tie:      { name: '爹的皮護腕', tier: 3, icon: 'sig_cloth',  wu: 90, def: 60, str: 3, lore: '皮面燒出好幾塊焦痕。那把送不出去的劍，爹是戴著它一把一把打的。' },   // v159：原本是「爹的鐵砧錘」
  xuan:     { name: '三清舊鈴',     tier: 3, icon: 'sig_bell',   ling: 100, per: 60, qi: 20, lore: '亂葬崗上搖了三天三夜，鈴舌都磨細了。' },
  jinling:  { name: '金鼎小糖模',   tier: 3, icon: 'sig_mold',   cook: 7, art: 4, lore: '小時候偷糖用的模子，現在印出來的是自己的招牌。' },
  shenyan:  { name: '舊捕快腰牌',   tier: 3, icon: 'sig_badge',  wu: 70, per: 70, spd: 40, lore: '案子結不了，牌子卻一直沒有交回去。' },
  ruyan:    { name: '烏木醒木',     tier: 3, icon: 'sig_block',  art: 8, charm: 4, lore: '一拍，滿堂靜。沒唱完的那一折，終於有了下文。' },
  aishan:   { name: '頭駝的銅鈴',   tier: 3, icon: 'sig_bell',   cook: 6, str: 4, lore: '駝隊走遠了，鈴留了下來。風一吹，就是第三段歌。' },
  baizhi:   { name: '師父的藥箱',   tier: 3, icon: 'sig_box',    ling: 80, per: 40, qi: 30, lore: '最底下那一格，放著一張沒配完的方子。現在配完了。' },
  sunpo:    { name: '四十年老茶餅', tier: 3, icon: 'sig_tea',    charm: 6, cook: 4, lore: '掰一角泡開，還是四十年前那一季的香。' },
  jiu:      { name: '第九尾的絨毛', tier: 4, icon: 'sig_tail',   ling: 150, agi: 80, qi: 30, lore: '五百年才長出來的那一條，她分了一縷給客棧。' },
  haire:    { name: '守燈名冊',     tier: 4, icon: 'sig_book',   art: 9, charm: 4, ling: 80, lore: '冊子上每一個名字，她都替他們點過一盞燈。' },
  mohui:    { name: '合璧古鏡',     tier: 4, icon: 'sig_mirror', charm: 9, speed: 5, ling: 60, lore: '碎掉的另一半找回來了。鏡子裡照出的，只有今天。' },
  tiangu:   { name: '起沙銅勺',     tier: 4, icon: 'sig_ladle',  cook: 9, charm: 4, speed: 3, lore: '娘傳下來的勺子，母女兩代熬紅豆，勺底薄得透光。' },
  hailao:   { name: '破浪號舵輪',   tier: 4, icon: 'sig_wheel',  wu: 130, def: 110, str: 4, lore: '空了很久的舵，總算又有人握住了。' },
  zhongwan: { name: '歲暮鐘繩',     tier: 4, icon: 'sig_tassel', ling: 150, spd: 70, qi: 40, lore: '掛那口小鐘的紅繩剪下來的一段，打成了結。敲完十二月最後一聲，就輪到新的一年了。' },   // v159：原本是「歲暮鐘杵」
  yan:      { name: '第二只茶杯',   tier: 5, icon: 'sig_cup',    wu: 200, spd: 120, per: 80, lore: '替師弟倒了三百年茶的那一只。現在每天都斟滿。' },
  yaoguang: { name: '人間七味匣',   tier: 5, icon: 'sig_box',    ling: 220, qi: 60, cook: 6, lore: '酸甜苦辣鹹鮮之外的第七種味道，她寫了一張小籤放在最裡面。' },
  xiefu:    { name: '第一千零一頁', tier: 5, icon: 'sig_book',   cook: 12, speed: 8, lore: '一千道是偃師教的。這一頁，是它自己想出來的。' },
  lubu:     { name: '赤兔鞍韉',     tier: 5, icon: 'sig_saddle', wu: 220, def: 80, speed: 8, lore: '馬肯吃草了。他把鞍擦得發亮，卻說只是順手。' },
  guqu:     { name: '第四根弦',     tier: 5, icon: 'sig_string', art: 12, charm: 6, ling: 120, lore: '斷了很久的那一根。接上之後，第一個音是為客棧彈的。' },
};
for (const id in SIGNATURE) SIGNATURE[id].id = id;

const Sig = {
  def(id) { return SIGNATURE[id] || null; },
  has(id) { return !!(typeof G !== 'undefined' && G && SIGNATURE[id] && G.companions[id] && ((G.sig && G.sig[id]) || (typeof MateQuest !== 'undefined' && MateQuest.has(id) && MateQuest.done(id)))); },
  statText(d) { return Object.keys(SIG_STAT).filter(k => d[k]).map(k => `${SIG_STAT[k]} +${SIG_BIZ.includes(k) ? d[k] * 10 : d[k]}`).concat(d.qi ? [`真氣 +${d.qi}`] : []).join('・'); },
  give(id, quiet) {
    const d = SIGNATURE[id]; if (!d) return null;
    G.sig = G.sig || {};
    if (G.sig[id]) return null;
    G.sig[id] = true;
    if (!quiet && typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'gear', icon: typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + id, 32) : '✦', title: '得到專屬道具', name: d.name, sub: `${typeof Tier !== 'undefined' ? Tier.name(d.tier) : ''}・${State.name(id)}專用`, desc: Sig.statText(d) + `<br>${d.lore}`, who: id });
    return d.name;
  },
  // 夥伴卡上的一行
  rowHTML(id) {
    const d = SIGNATURE[id]; if (!d || id === 'player') return '';
    const ic = typeof ItemIcon !== 'undefined' ? ItemIcon.img('sig:' + id, 20) : '✦';
    if (!Sig.has(id)) return `<div class="sig-row locked">${ic}<span>專屬道具：？？？<small>完成專屬支線取得</small></span></div>`;
    return `<div class="sig-row">${ic}<span><b>${U.esc(d.name)}</b>${typeof Tier !== 'undefined' ? Tier.badge(d.tier, true) : ''}<small>${Sig.statText(d)}</small></span></div>`;
  },
};

// ---------- 專屬支線：依品級加長 ----------
const MQ26 = {
  bossId(name) { for (const k in ENEMIES) if (ENEMIES[k].name === name) return k; return null; },
  beat(name) { const k = MQ26.bossId(name); return !!(k && G.dungeon && G.dungeon.bosses && G.dungeon.bosses[k]); },
  // 能力練到「終極上限」的幾成（境界）。v165：門檻要比上一輪練得到的上限高（一周目約 89%、二周目約 94%），才會真的要多周目
  ripe(id, k, f) {
    const full = typeof Caps !== 'undefined' && Caps.full ? Caps.full(id, k) : 999, c = G.companions[id]; if (!c) return false;
    const v = SIG_BIZ.includes(k) ? (c.attr[k] || 0) * 10 - Caps.up(id, k) : (State.cb(id)[k] || 0);
    return v >= full * f - 0.5;
  },
  duelWins() { try { return typeof Chronicle !== 'undefined' ? Chronicle.duelWins() : 0; } catch (e) { return 0; } },
};
const MQ26_STEPS = {
  // —— 英才：多一步「託付」 ——
  qing: [{ hint: '回山門之前，想帶一罈好酒', aff: 88, need: { item: { wine: 3 }, money: 300 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['qing', '{P}，我想回山門一趟，把那把木劍還給師父。……你放心，我還完就會回來。'],
    ['qing', '可是空著手上山太不像話了。師父嘴上天天訓我們「修劍之人要清心寡慾」，其實他每年除夕都偷偷躲在柴房裡咪一杯，以為我沒聞見。'],
    ['narr', '三罈酒用紅繩紮好了。蘇嵐在山門外站了很久，最後還是沒有進去，只把酒放在石階上，再把木劍留在酒罈旁邊。'],
    ['qing', '進去的話，師父一定會留我吃飯。我怕吃完那頓飯，就捨不得下山了。'],
    ['qing', '我把師父當年替我繫在木劍柄上的舊劍穗解了下來，想一直帶在身邊。從今以後，我就是為了雲來客棧才出劍的。']] }],
  tie: [{ hint: '後院的鍛爐該換一座大的了', aff: 88, need: { stone: 40 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['tie', '少掌櫃，借我四十塊好石頭！後院那座小爐子實在施展不開，上回打菜刀火星一濺，差點把我半邊眉毛燒禿了，該換一座大的啦！'],
    ['narr', '新爐子砌了三天。點火那晚，鐵兒從包袱裡拿出一副舊皮護腕，皮面上燒出好幾塊焦痕。'],
    ['tie', '這是我爹的護腕。打鐵最吃力的是手腕。那把劍他打了十幾年，每一把都是戴著它敲的。'],
    ['narr', '鐵兒把護腕綁在自己手上，拉緊皮帶。'],
    ['tie', '我爹這輩子，都在打一把送不出去的劍。我不要那樣。'],
    ['tie', '以後我打的東西，都要給每天見得到面的人用。像是鍋、鏟子、菜刀，還有大家的兵器。'],
    ['narr', '那一夜，後院的錘聲一直響到天亮。']] }],
  xuan: [{ hint: '亂葬崗上還有一場沒做完的法事', aff: 88, need: { item: { lingzhi: 2 }, money: 200 }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['xuan', '那三天三夜的事，我只超度了一半。剩下的那一半，是我自己心裡還放不下的。'],
    ['xuan', '我想用靈芝熬一鍋齋湯當供品，再買一些香燭和紙錢。……少掌櫃要是不怕半夜撞鬼，就陪我走一趟吧。放心，真有不長眼的湊過來，我這把劍比你腿快。'],
    ['narr', '玄塵搖起那只在亂葬崗陪{她|他}撐過三天三夜的舊鈴。荒山上的鈴聲一直響到月亮偏西。等最後一張符燒完，風忽然就停了。'],
    ['xuan', '好了。以後貧道搖這只鈴，就只替活人祈福。']] }],
  jinling: [{ hint: '想做一爐小時候沒吃夠的糖', aff: 88, need: { item: { sugar: 6, honey: 3 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['jinling', '{P}，今天晚上灶房借我用。不准問，你一問我就不做了。'],
    ['narr', '灶房裡甜得發膩。金鈴用一只舊模子，印了滿滿一案板的小糖人。'],
    ['jinling', '小時候我偷吃一塊糖，就要被打三下手心，那時候我發誓長大要拿糖當飯吃……結果今天想吃多少吃多少，才啃了兩塊，牙都要倒了。'],
    ['jinling', '剩下的就分給街上的孩子吧。模子我要留著。這一次印出來的，是雲來客棧的招牌。']] }],
  shenyan: [{ hint: '第三副碗筷，該擺上了', aff: 88, need: { item: { wine: 2 }, money: 200 }, reward: { aff: 5, attr: ['per', 20] }, lines: [
    ['shenyan', '少掌櫃，今天晚上替我留一張靠窗的桌子，桌上擺三副碗筷和兩壺酒。'],
    ['narr', '沈硯對著兩個空位坐了一夜，一個是{她|他}爹的，一個是阿墨的。{她|他}把那樁一直結不了的案子從頭說了一遍。'],
    ['shenyan', '這樁案子我不結了。一結案，他們就只剩下卷宗上的兩行字。'],
    ['shenyan', '腰牌我也不交回去了。以後我要查的，是這條街上誰欠了誰一碗麵。']] }],
  ruyan: [{ hint: '想包下一個晚上，把那一折唱完', aff: 88, need: { money: 400 }, reward: { aff: 5, attr: ['art', 2] }, lines: [
    ['ruyan', '少掌櫃，借我四百文。我想請鎮上的鑼鼓班子來，把客棧包下一個晚上。'],
    ['narr', '那一夜大堂沒有賣菜。鑼鼓一響，柳如煙先拍醒木定場，接著清了清嗓子，把當年慶雲班沒唱完的那一折，從頭唱到了尾。'],
    ['ruyan', '已經十二年了。這一折，總算是唱到最後了。'],
    ['ruyan', '這塊醒木以後就放在雲來客棧吧。因為在這裡，書是說得完的。']] }],
  aishan: [{ hint: '想替駝隊的兄弟們辦一場送別宴', aff: 88, need: { item: { lamb: 4, cumin: 4 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['aishan', '少掌櫃！駝隊明天就要往西走了。今晚我要烤一隻全羊，香得讓這幫小子走出三百里沙漠還在流口水！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人一邊吃一邊唱，唱到第三段，所有人都跟著艾山的調子走。'],
    ['aishan', '頭駝的鈴，他們留給我了。他們說這只鈴掛在哪裡，哪裡就是我的家。'],
    ['aishan', '那就掛在灶房門口吧！']] }],
  baizhi: [{ hint: '師父沒配完的那張方子', aff: 88, need: { item: { ginseng: 2, lingzhi: 2 } }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['baizhi', '師父的針包夾層裡除了那封信，還壓著半張沒寫完的殘方。這陣子我試過好多回，總覺得還缺兩味主藥。'],
    ['baizhi', '少掌櫃，我想我知道缺的是哪兩味了。陪我熬一鍋？'],
    ['narr', '兩人連著試配了七回，終於熬出一碗又清又溫的藥湯。白芷把第一碗朝著師父墳墓的方向灑在地上，第二碗自己端起來一口喝完。'],
    ['baizhi', '不苦。師父，這回一點都不苦。']] }],
  sunpo: [{ hint: '想再壓一塊新的茶餅', aff: 85, need: { item: { tea: 10 } }, reward: { aff: 5, attr: ['charm', 2] }, lines: [
    ['sunpo', '孩子，老茶餅已經掰到只剩一角了，該壓一塊新的嘍。壓之前，你先沏一壺給婆婆嚐嚐成色。'],
    ['narr', '孫婆婆壓茶的時候不說話，手卻一點都不抖。'],
    ['sunpo', '這一塊要放四十年才好喝。婆婆是喝不到了，到時候你替婆婆喝。要是敢泡淡了，婆婆可要託夢來唸你喔。'],
    ['player', '好。到時候我一定沏得濃濃的，多擺一個杯子，第一杯先倒給婆婆。'],
    ['sunpo', '那一角老的，就放在櫃檯上吧。客人聞著它的味道，會坐得比較久。']] }],
  // —— 豪傑：託付＋試煉 ——
  jiu: [
    { hint: '月圓的晚上，她想擺一桌酒', aff: 80, need: { item: { lotus: 3, wine: 3 } }, reward: { aff: 4 }, lines: [
      ['jiu', '小掌櫃，今天晚上我要請一位老朋友喝酒。酒裡要泡雪蓮，因為牠以前最愛喝這個。'],
      ['narr', '胡九娘對著狐仙古林的方向擺了兩只杯子。其中一只杯子裡的酒，一夜都沒有少。'],
      ['jiu', '五百年前，牠和我是同一窩出生的。後來牠選了那一條路，我選了這一條。']] },
    { hint: '青丘祭壇下的那一位，該去見一面了（打倒玄尾妖狐）', aff: 90, cond: () => MQ26.beat('玄尾妖狐'), reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '這天夜裡，胡九娘在屋頂坐到天亮。'],
      ['jiu', '牠倒下去的時候，叫了我的小名。已經五百年沒有人那樣叫過我了。'],
      ['narr', '她低下頭，手指輕輕摸著膝上那縷新長出來的雪白狐毛，過了好一陣子，眼裡的難過才散去。'],
      ['jiu', '第九條尾巴，是天快亮的時候長出來的。我修了五百年它都沒動靜，原來一直卡在我們兄妹這筆舊帳上。'],
      ['jiu', '喏，這縷毛分你，留著當個念想。別弄丟了，更不准拿去塞枕頭。這可是姊姊五百年的心事呢。']] }],
  haire: [
    { hint: '想替名冊上的人做一頓飯', aff: 80, need: { item: { fish: 6, shrimp: 4 } }, reward: { aff: 4 }, lines: [
      ['haire', '名冊上的人，都是我這三百年從海裡救起來的，大多已經不在了。他們上岸的時候最想吃的，都是家裡的一碗魚湯。'],
      ['narr', '你和海若煮了一大鍋魚蝦湯，一碗一碗擺在後院，對著東邊。'],
      ['haire', '湯要是涼了，我再拿去熱。等人這種事，我守燈守了三百年，很習慣了。']] },
    { hint: '客棧的名聲，要亮得讓海上都看得見（名聲 3500）', aff: 90, cond: () => G.rep >= 3500, reward: { aff: 6, attr: ['art', 3] }, lines: [
      ['haire', '{P}，今天有一位漁家的老太太來住店。她說，是循著「雲來」的名聲找來的。'],
      ['haire', '她兒子的名字在我的冊子上，是不久以前才記下來的。我把那一頁撕下來，給了她。'],
      ['haire', '他上岸的時候撞傷了頭，只說得出自己的名字，想不起家在哪裡，後來跟著往南的貨船走了。'],
      ['haire', '她把那張紙摺好收進懷裡。她說只要知道兒子還活著就夠了，她會自己去把兒子找回來。'],
      ['narr', '海若把名冊合上，放進了櫃檯的抽屜。'],
      ['haire', '以後要是有人問我燈塔在哪裡，我就叫他往桃溪走。']] }],
  mohui: [
    { hint: '鏡子的舊匣，在一個當舖裡', aff: 80, need: { money: 800 }, reward: { aff: 4 }, lines: [
      ['mohui', '掌櫃的，我想贖一樣東西。要八百文，我知道不便宜……其實原本只要六百文，我多嘴跟當舖老闆講了兩句道理，結果他一照鏡子嫌自己眼袋太重，一生氣又加了我兩百文。'],
      ['narr', '當舖的夥計捧出一只舊鏡匣。莫回接過來的時候，指尖一直在抖。'],
      ['mohui', '我來來回回走了那麼多趟，原來它一直在這麼近的地方。']] },
    { hint: '等這間客棧，成為值得停下來的地方（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['charm', 3] }, lines: [
      ['narr', '那天打烊後，莫回站在天下名樓的匾額底下，把兩半鏡子合在了一起。'],
      ['mohui', '鏡子合起來以後，就再也照不到從前和以後的事了。'],
      ['mohui', '只照得出今天。……今天也好，今天店裡挺熱鬧的。'],
      ['mohui', '夠了。我不再回頭了。']] }],
  tiangu: [
    { hint: '她要熬一鍋不賣的紅豆沙', aff: 80, need: { item: { redbean: 8, sugar: 6 } }, reward: { aff: 4 }, lines: [
      ['tiangu', '這一鍋不賣，是我要熬給自己看的。少掌櫃，你負責添柴，不准偷吃喔。要是讓我發現鍋邊少了一勺，明天的碗全都歸你洗。'],
      ['narr', '甜姑守著鍋，從黃昏攪到半夜，一下都沒有停。'],
      ['tiangu', '我娘說，紅豆要熬到「起沙」才算好，人也要熬到不會怕才行。這一鍋我熬到今天，總算敢說一句「我不怕了」。'],
      ['narr', '她舀起一勺，豆沙順著勺子慢慢滑下去，一顆完整的豆子都看不到。']] },
    { hint: '讓她看看，這間客棧贏得了多少人（料理踢館勝 6 場）', aff: 90, cond: () => MQ26.duelWins() >= 6, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['tiangu', '已經贏六場了。我當初輸給你們的時候，還以為你們只是運氣好。'],
      ['tiangu', '本來還等著看你們哪天栽跟頭，本姑娘好順勢笑你們三天三夜呢。現在我知道了，你們的灶是會越燒越旺的那一種。'],
      ['narr', '甜姑把娘傳下來的那柄銅勺，掛在了客棧的灶台上。'],
      ['tiangu', '以後，我只替雲來客棧起沙。']] }],
  hailao: [
    { hint: '破浪號要修，得花一筆錢', aff: 80, need: { stone: 60, money: 600 }, reward: { aff: 4 }, lines: [
      ['hailao', '少掌櫃，大副那老媽子又來信了，整整寫了三頁紙，頭兩頁嫌老子在岸上吃胖了，最後才說破浪號該大修，壓艙石跟工錢尾款都缺！六十塊石料加六百文，算老子跟你借的！'],
      ['player', '借你。利息就拿東海的鮮魚來抵。'],
      ['narr', '船修好的那天，海老大一個人在甲板上站到天黑。可是舵輪前面始終空著，他沒有去握。'],
      ['hailao', '大副說，舵是老子的位子。可是七個弟兄沒有回來，老子握不下去。']] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['hailao', '有三百隻了吧？老子數到一半就不數了。'],
      ['hailao', '跟你們出去打架，老子從來不用回頭看背後。這種感覺，我本來以為這輩子不會再有了。'],
      ['narr', '海老大從船廠扛回一具破浪號大修時換下來的舊舵輪，咚一聲立在了客棧後院，震得青苗剛種下的小蔥全歪向一邊。'],
      ['hailao', '這個空著的舵，現在老子自己肯握了。船在不在海上，已經不要緊了。']] }],
  zhongwan: [
    { hint: '歲末雪夜前，想泡一壺桂花茶', aff: 80, need: { item: { tea: 8, osmanthus: 4 } }, reward: { aff: 4 }, lines: [
      ['zhongwan', '天闕上沒有四季，也沒有茶。我以前老聽過路仙鶴提起「品茗」，還以為茶葉是要生嚼的呢。我替仙人報了那麼久的更，卻連他們愛喝什麼都不知道。'],
      ['narr', '你泡了一壺桂花茶。鍾晚先倒了一杯放在對面的空位上，才捧起自己那一杯，很慢很慢地喝完了。'],
      ['zhongwan', '原來桂花這麼香。對面那一杯是倒給仙人的，這是我改不掉的習慣。少掌櫃不用幫我收，等茶放涼了，我會自己倒掉。'],
      ['player', '那一杯就留著吧，不用倒掉。等明年桂花開了，我會早一點泡給妳喝，到時候一樣泡兩杯。']] },
    { hint: '等客棧蓋到雲上（客棧 6 級）', aff: 90, cond: () => G.innLevel >= 6, reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '那一夜，鍾晚提著她那口小鐘，爬上雲來仙樓的頂樓，敲了十二下。'],
      ['zhongwan', '以前在天闕報更的時候，我都敲得很輕，就怕吵醒仙人。可是那裡其實根本沒有人在聽。'],
      ['zhongwan', '所以今晚這十二下，我敲得很用力。因為樓下有人在睡覺，街上也有人在趕路，他們都聽得見我的鐘聲。'],
      ['narr', '敲完最後一下，鍾晚解下掛鐘的紅繩，剪下一截，打了一個結。'],   // v159：專屬道具改成鐘繩
      ['zhongwan', '這段鐘繩就交給少掌櫃替我收著吧。等哪天終於走到了真正的除夕，我們再一起敲最後一更，敲完以後，我想留下來看看明天。']] }],
  // —— 傳說：託付＋試煉＋境界 ——
  yan: [
    { hint: '他想請一個人喝茶，也喝酒', aff: 80, need: { item: { wine: 5, tea: 5 } }, reward: { aff: 4 }, lines: [
      ['yan', '我要五罈酒和五斤茶。……別露出那副肉痛的表情，大不了從我月俸裡扣。雖然我好像從沒領過月俸。總之，師弟愛喝茶，我愛喝酒，這是三百年前就說好的，一人請一回。'],
      ['narr', '劍無歸朝著劍冢的方向擺了一桌。酒他都喝了，可是茶一口也沒有動。'],
      ['yan', '茶是他的。他如果不來，那就放到涼。']] },
    { hint: '把兩樁舊債了結（打倒殭屍王、玄尾妖狐）', aff: 88, cond: () => MQ26.beat('殭屍王') && MQ26.beat('玄尾妖狐'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['yan', '將軍墳裡的那一位，和青丘下面的那一位，當年都接過青冥劍派的劍。'],
      ['yan', '我已經替師門把劍收回來了。……以前的恩怨就算了，讓他們好好睡吧。'],
      ['narr', '那一夜，他擦了很久的劍。']] },
    { hint: '等他的劍，重新回到當年的高度（武力練到上限的九成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yan', 'wu', 0.9), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '後院亮起一道劍光，把月亮都切成了兩半，然後月亮又慢慢合了起來。'],
      ['yan', '三百年前，我的劍就停在這裡。停在師弟替我擋下那一劍的地方。'],
      ['yan', '今晚它往前走了一寸。'],
      ['yan', '第二只茶杯，以後我每天都會倒滿。他要是看得見，就知道我現在過得很好。']] }],
  yaoguang: [
    { hint: '她想嚐一嚐人間最貴的一鍋湯', aff: 80, need: { item: { lingzhi: 3, goldcarp: 2 } }, reward: { aff: 4 }, lines: [
      ['yaoguang', '小冊子上明明寫著「酸甜苦辣鹹鮮」，可我以前一直以為「鮮」就是魚湯多撒兩把鹽而已。阿蓮笑了我半天，說真正的「鮮」，得拿頂好的料配著心意慢慢熬才嚐得出來。'],
      ['narr', '瑤光輕輕喝了一口參魚湯，捧著碗出神了很久。'],
      ['yaoguang', '……好溫潤的味道。可我心裡頭，好像還壓著另一種說不上來的感覺，比「等」還要重一些。']] },
    { hint: '讓劍冢裡的那一縷劍意安息（打倒無名劍魄）', aff: 88, cond: () => MQ26.beat('無名劍魄'), reward: { aff: 5, attr: ['ling', 30] }, lines: [
      ['yaoguang', '劍冢裡的那道劍魄，三百年來每天夜裡都會對著我的星位出一劍。'],
      ['yaoguang', '它傷不到我。它只是想問天一句「為什麼」。'],
      ['yaoguang', '我也不知道答案。我只能接住它最後一劍，跟它說可以休息了。'],
      ['narr', '瑤光抬頭看了很久的星星。其中有一顆，比以前亮了一點。']] },
    { hint: '等她的星術，照得見人間（靈力練到上限的九成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yaoguang', 'ling', 0.9), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '那一夜滿天的星都低了下來，低得像掛在客棧的屋簷上。'],
      ['yaoguang', '我終於知道，心裡壓著的那份比「等」更重的滋味是什麼了。'],
      ['yaoguang', '叫「捨不得」。'],
      ['yaoguang', '只要想到會跟這裡分開，心裡就悶悶的。那六種味道裡都沒有它。'],
      ['yaoguang', '我把它寫成一張籤，放在匣子最裡面。你不准偷看。']] }],
  xiefu: [
    { hint: '它想替自己換一副灶台', aff: 80, need: { stone: 80, money: 800 }, reward: { aff: 4 }, lines: [
      ['xiefu', '這裡的灶台，高度跟主人當年用的一樣。謝夫比主人高三寸。腰部負荷：偏高。若謝夫是血肉之軀，這二百九十七年來腰椎應已報廢四次。'],
      ['narr', '謝夫花了三天，一塊石頭一塊石頭地，把灶台墊高了三寸。'],
      ['xiefu', '這是謝夫第一次，替自己做一件東西。']] },
    { hint: '歸墟的那一位，吃掉過偃師的船（打倒玄溟巨鰲）', aff: 88, cond: () => MQ26.beat('玄溟巨鰲'), reward: { aff: 5, attr: ['cook', 2] }, lines: [
      ['xiefu', '主人最後一次出海，是為了找一種食材。那艘船被歸墟的巨鰲吞掉了，沒有回來。'],
      ['xiefu', '謝夫不恨那隻巨鰲。機關不會恨。'],
      ['narr', '可是它在灶前站了一整夜，鍋裡什麼也沒有煮。']] },
    { hint: '等它的手藝，超過造它的人（廚藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('xiefu', 'cook', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '謝夫端出一道從來沒有人見過的菜。這道菜在菜譜上找不到，在偃師的手札裡也找不到。'],
      ['xiefu', '真正的「第一千零一道」。'],
      ['xiefu', '前面一千道，是主人教的；上回那張煎焦的蛋餅，只是謝夫笨拙的起筆。這一道，是謝夫把雲來客棧一年四季的煙火味都放了進去，專程想做給你們吃的。'],
      ['xiefu', '阿蓮主廚試吃後沉默了十息，評語是「勉強合格」，但多夾了三筷子。心核溫度偏高。主人的手札裡說，這叫「高興」。']] }],
  lubu: [
    { hint: '赤兔挑嘴，他想辦一桌像樣的', aff: 80, need: { item: { beef: 6, wine: 6 } }, reward: { aff: 4 }, lines: [
      ['lubu', '少掌櫃，替吾擺一桌牛肉和好酒！赤兔那小子最近胃口刁得很，除了偷啃青苗的白菜，馬槽裡的乾草一口不碰！這可不是吾自己嘴饞，是要吃給牠看。牠見吾吃得豪邁，才能激起戰意去啃草！'],
      ['narr', '呂布對著馬廄一個人吃了半夜。赤兔低頭聞了聞草料，又把頭轉開了。'],
      ['player', '（牠不像是嫌草不好。牠大概看得出來，他心裡還有事沒放下。）'],
      ['lubu', '……哼。隨汝。']] },
    { hint: '把鏡淵裡的那個「自己」打倒（打倒千悔魘）', aff: 88, cond: () => MQ26.beat('千悔魘'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['lubu', '鏡子裡的那個東西，學吾倒是學得很像。它連吾在白門樓上回頭看的那一眼都學去了。'],
      ['lubu', '吾一戟就把它劈了。吾後悔的那些事，吾自己會記著，用不著別人來替吾記。'],
      ['narr', '那天夜裡，馬廄裡傳來嚼草的聲音。']] },
    { hint: '等他成為真正天下無雙的——跑堂（武力練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('lubu', 'wu', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '呂布一手托著八個盤子，一手牽著赤兔，從大堂這頭走到那頭，湯一滴沒灑，桌子一張沒倒。連扛著備用木板在角落待命的夥計都默默退了回去。'],
      ['lubu', '看見沒有？天下無雙！'],
      ['lubu', '……赤兔，鞍吾已經擦過了，只是順手而已。以後汝想去哪裡，就叫吾一聲。'],
      ['narr', '赤兔打了個響鼻，像是在笑。']] }],
  guqu: [
    { hint: '一根配得上那把琵琶的弦，不便宜', aff: 80, need: { money: 1500 }, reward: { aff: 4 }, lines: [
      ['guqu', '打了結的弦撐不了多久。換新弦不難，難的是找到一根配得上第九疊的弦。'],
      ['narr', '你忍痛花了一千五百文買回來的冰蠶絲，顧曲只瞥了一眼，就順手揣進了袖子。'],
      ['guqu', '……少掌櫃別這樣死盯著我的袖口，我不是要私吞。只是現在還不到換的時候。'],
      ['guqu', '新弦的音太亮，我的手指還跟不上。等我配得上它了再換。']] },
    { hint: '讓天闕的雷聲安靜下來（打倒雷閣舊主）', aff: 88, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.bellsoul), reward: { aff: 5, attr: ['art', 3] }, lines: [
      ['guqu', '天闕的雷閣舊主打了多久的雷，我的曲子就被雷聲壓住了多久。'],
      ['guqu', '現在雷聲停了，天闕安靜下來了。可是太安靜了……我反而有點不知道該彈什麼才好。'],
      ['player', '那就先不彈。這份安靜，也聽一會兒。']] },
    { hint: '等他的琴，再沒有彈不出的音（才藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('guqu', 'art', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '顧曲把打了結的舊弦換下，接上冰蠶絲。試音的那一聲，整條街的燈都晃了一下。'],
      ['guqu', '第一個音，是為這間客棧彈的。'],
      ['guqu', '你們聽不懂宮商角徵羽也沒關係。只要肯坐著聽完、別在最高音的時候「咔嚓」嗑瓜子，就算是我的知音了。']] }],
};
for (const id in MQ26_STEPS) { const q = MATE_QUESTS[id]; if (q && !q._v26) { q._v26 = true; q.steps.push(...MQ26_STEPS[id]); } }

// ============================================================
//  共同支線：ENSEMBLES[id] = { name, cast, teaser, desc, main?, steps: [{ hint, aff, need, cond, field, lines, reward }], bonus }
//  ・夜裡找任何一位參與的夥伴閒聊就會往下走（全員都要在客棧、好感都要到）
//  ・field：{ area, text }——其中兩位（客棧三級前只能帶一位）一起夜探那個地方、打贏一場，才算數
//  ・完成後的「默契」：有兩位以上同在一隊（夜探／比武）時戰鬥能力 +6%；全員當天都有上工時各自的經營能力 +3%
// ============================================================
const ENSEMBLES = {
  e1: { name: '三口灶', cast: ['lian', 'jinling', 'aishan'], teaser: '灶房裡，三個人為了一鍋湯吵了起來。', desc: '御廚世家的刀工、酒樓少東的排場、駝隊廚子的炭火，三種脾氣擠在一間灶房裡。',
    steps: [
      { hint: '灶房裡的爭吵', aff: 45, lines: [
        ['jinling', '這湯太淡了！金鼎樓的湯，講究的是一口就讓人記住。'], ['lian', '湯做得淡，是因為要讓人喝到最後一口都不覺得膩……'], ['aishan', '你們兩個都錯啦！湯就該大塊肉、大把香料！'],
        ['narr', '三個人各自端著一鍋湯，誰也不肯讓誰。'], ['player', '那就三鍋都端上桌，讓客人自己說哪一鍋好。'], ['narr', '結果客人把三鍋湯倒在一起喝了，還說「這才對」。三個人面面相覷。']] },
      { hint: '三個人想合做一道菜', aff: 60, need: { item: { lamb: 3, tofu: 4, sugar: 3 } }, lines: [
        ['lian', '我來切。豆腐要切成細絲，才吸得飽湯汁。'], ['aishan', '羊肉交給我！先烤再燉，香氣才鎖得住！'], ['jinling', '最後的收汁由我來。……哼，別誤會，我只是不想看你們糟蹋食材。'],
        ['narr', '試了一夜，砸了七鍋。第八鍋出來的時候，三個人誰都沒說話，各自拿了一只碗。'],
        ['narr', '喝完，金鈴第一個把碗伸出去要第二碗，另外兩個人就笑了。']], reward: { rep: 40 } },
      { hint: '讓這道菜在踢館的檯面上亮相（料理踢館勝 3 場）', aff: 72, cond: () => MQ26.duelWins() >= 3 && Object.keys(G.duelResults).some(m => G.duelResults[m] === 'win' && !(typeof ARENA_MONTHS !== 'undefined' && ARENA_MONTHS.includes(+m)) && SD(+m, (G.duelDays || {})[m] || 1) > Ens.st('e1').day), lines: [
        ['narr', '料理踢館上，評審吃完這道菜、放下筷子的時候，灶房裡傳出三個人同時鬆一口氣的聲音。'], ['jinling', '我就說收汁要聽我的。'], ['aishan', '是炭火的功勞！'], ['lian', '……是三口灶一起的功勞。'],
        ['narr', '從那天起，雲來客棧的灶房多了一條規矩，湯要三個人都嚐過，才准出鍋。']], reward: { rep: 80, money: 300 } }] },
  e2: { name: '最後一趟鏢路', cast: ['shan', 'qing', 'moyu'], teaser: '有人託了一趟鏢，路要穿過荒山。', desc: '老鏢師、少年劍客、山中獵戶。一個認路，一個開路，一個斷後。',
    steps: [
      { hint: '一封寄到客棧的託鏢信', aff: 45, lines: [
        ['shan', '這封信……是俺從前的東家寫的。他說俺們十一年前最後一趟鏢，有一只箱子到現在還埋在荒山的半路上。'], ['qing', '那還等什麼？走啊！'], ['moyu', '荒山的路我熟。夜裡走山路，要聽我的。'],
        ['shan', '……俺本來想一個人去的。'], ['qing', '鐵山大哥，你這句話要罰酒。']] },
      { hint: '三個人一起走一趟荒山古墓（夜探並打贏一場）', aff: 58, field: { area: 'tomb', text: '鐵山、蘇嵐、墨羽之中的兩位同隊，到荒山古墓打贏一場' }, lines: [
        ['narr', '亂石堆下，鏢箱還在。封條上的字被雨泡得看不清了。'], ['moyu', '有東西跟著我們。三個，不，四個。'], ['qing', '我左邊兩個！'], ['shan', '後面交給俺！'],
        ['narr', '打完之後，三個人靠著鏢箱坐下來，才發現彼此的背都是汗。']], reward: { rep: 40 } },
      { hint: '把鏢送到', aff: 70, need: { money: 200 }, lines: [
        ['narr', '收鏢的是一個十一歲的小姑娘，她躲在她娘的身後往外看。箱子裡只有一雙小小的虎頭鞋。'], ['shan', '……都十一年了。東家在信上說，這雙鞋是他當年欠閨女的滿月禮。'],
        ['narr', '小姑娘把鞋子放在手掌上比了比，鞋子還沒有她的手掌大。她笑了出來，把鞋子抱在懷裡。'], ['qing', '這趟的路費我們自己出了，就當是雲來鏢局開張。'], ['moyu', '下回要是還走鏢，記得叫我。'],
        ['narr', '鐵山把那面破鏢旗重新縫好了。這一回，旗下站著三個人。']], reward: { rep: 90 } }] },
  e3: { name: '月下三盞茶', cast: ['jiu', 'sunpo', 'baizhi'], teaser: '後院的老桃樹下，夜裡多了一張茶桌。', desc: '五百歲的狐、七十歲的婆婆、二十四歲的大夫，各自在等一個人。',
    steps: [
      { hint: '夜裡的茶桌', aff: 45, lines: [
        ['sunpo', '九娘啊，妳這茶泡得太急。茶跟人一樣，要等。'], ['jiu', '婆婆，我都活了五百年了，難道還不懂得等嗎？'], ['baizhi', '我師父說過，等一個人不是什麼都不做。是要先把自己顧好，這樣等的人回來了，才認得出妳。'],
        ['narr', '三盞茶，三個人，一直坐到了深夜。']] },
      { hint: '想配一帖安神的茶方', aff: 60, need: { item: { tea: 6, lingzhi: 1, honey: 2 } }, lines: [
        ['baizhi', '婆婆夜裡睡不好，九娘夜裡不肯睡。我想配一帖安神的茶。'], ['jiu', '加一點狐仙古林的露水。別問我怎麼採的。'], ['sunpo', '再壓上放了三年的陳皮。年輕人不懂，苦過的東西才會回甘。'],
        ['narr', '那一壺茶，客棧裡的人都分到了一杯。那天晚上，大堂的燈熄得比平常早。']], reward: { rep: 40 } },
      { hint: '秋天的晴夜，三個人一起賞月（秋天）', aff: 72, cond: () => State.season() === 2 && G.weather === 'sunny', lines: [
        ['narr', '那一夜的月亮特別大。三個人並排坐在屋頂上，誰也沒有先開口。'], ['sunpo', '婆婆等的人，不會回來了。可是婆婆等到了妳們。'], ['jiu', '……哼，說得好像我會哭一樣。'], ['baizhi', '九娘姐，妳的尾巴露出來了。'],
        ['narr', '月下三盞茶，後來成了雲來客棧每年中秋的規矩。']], reward: { rep: 90 } }] },
  e4: { name: '戲台上下', cast: ['ruyan', 'hongxiao', 'xiaoqi'], teaser: '說書的、跳舞的、耍雜技的，誰該排第一個上台？', desc: '一張嘴、一雙舞鞋、一串銅板。戲台只有一個，脾氣卻有三個。',
    steps: [
      { hint: '誰壓軸', aff: 45, cond: () => G.innLevel >= 4, lines: [
        ['hongxiao', '壓軸當然是舞。客人看完舞，才捨得多給賞錢。'], ['ruyan', '壓軸應該是說書。要是沒有那句「且聽下回分解」，客人明天怎麼會再來？'], ['xiaoqi', '那、那我可以開場嗎？我接碗不會掉的！'],
        ['narr', '兩個大人同時轉過頭：「你排中間！」']] },
      { hint: '三個人要排一齣新戲，得置辦行頭', aff: 60, need: { money: 500 }, lines: [
        ['ruyan', '我說故事，紅綃跳故事裡的人，小七……小七演那隻偷桃的猴子。'], ['xiaoqi', '為什麼我是猴子！'], ['hongxiao', '因為猴子最討喜。來，把這身行頭穿上。'],
        ['narr', '排練的那幾天，後院摔破了十一只碗。陸小七說是猴子摔的。']], reward: { rep: 40 } },
      { hint: '在節慶的日子登台（任何一個節日當天）', aff: 72, cond: () => !!State.festival(), lines: [
        ['narr', '醒木一拍，紅裙一旋，一串銅板飛上了半空。'], ['narr', '台下的客人忘了夾菜。連路過的行商都擠在門口不肯走。'], ['ruyan', '欲知後事如何——'], ['hongxiao', '——明晚再來。'], ['xiaoqi', '記得帶賞錢！'],
        ['narr', '從那天起，三個人不吵誰壓軸了，改吵謝幕時誰站中間。']], reward: { rep: 100, money: 300 } }] },
  e5: { name: '一畝三分地', cast: ['miao', 'laohuai', 'aniu', 'qiushui'], teaser: '後院那塊荒了很久的角落，有人想把它種起來。', desc: '種田的、種樹的、挑擔的、打魚的。四雙手，要讓一塊死地活過來。',
    steps: [
      { hint: '後院的荒地', aff: 40, lines: [
        ['miao', '這塊地種什麼就死什麼，因為土是酸的。'], ['laohuai', '土酸不用怕。老漢接過的那些樹，根都是往酸土裡扎的。'], ['aniu', '俺去河邊挑淤泥！一天二十擔！'], ['qiushui', '我知道哪一段河的泥最肥。你跟著我的船走。'],
        ['narr', '四個人蹲在地頭，像在商量一件天大的事。']] },
      { hint: '要肥、要石、要種子', aff: 55, need: { stone: 30, item: { fish: 5, veg: 6 } }, lines: [
        ['narr', '他們用魚骨漚肥，用石頭壘田埂，河泥也翻了三遍。阿牛的肩膀磨破了一層皮。'], ['laohuai', '你慢點挑，地又不會跑。'], ['aniu', '俺不累！'], ['miao', '……你們看。'],
        ['narr', '翻開的土裡，鑽出了一條蚯蚓。四個人圍著牠看了半天。']], reward: { rep: 30 } },
      { hint: '等到第一次收成（客棧 3 級、春夏兩季）', aff: 68, cond: () => G.innLevel >= 3 && State.season() <= 1, lines: [
        ['narr', '那塊地長出來的第一批菜，比別處的都小。'], ['miao', '可是甜。'], ['qiushui', '跟河水一樣甜。'], ['laohuai', '明年，老漢要在地頭接一棵桃樹。'], ['aniu', '俺娘說，自己種的菜，吃了不生病！'],
        ['narr', '那一頓，四個人吃光了整塊地的收成。少掌櫃一片葉子都沒搶到。']], reward: { rep: 80, items: { peach: 4, veg: 10 } } }] },
  e6: { name: '絕頂之約', cast: ['yan', 'yaoguang', 'lubu'], teaser: '三個不該出現在同一間客棧的人，約了一場架。', desc: '劍仙、謫仙、戰神。他們都是天下第一，所以從來沒有人敢陪他們喝酒。',
    steps: [
      { hint: '大堂裡的三張桌子', aff: 50, lines: [
        ['lubu', '那個白頭髮的！聽說你的劍很快？'], ['yan', '比你端盤子快一點。'], ['yaoguang', '兩位如果要動手，請先把帳結了。星象說，今晚會打破十七只碗。'],
        ['narr', '三個人各佔一張桌子，整個大堂的客人都不敢大聲喝湯。'], ['player', '……要打的話，去山上打，別在店裡打。']] },
      { hint: '三個人一起去一趟孤峰劍冢（夜探並打贏一場）', aff: 65, field: { area: 'sword', text: '劍無歸、瑤光、呂布之中的兩位同隊，到孤峰劍冢打贏一場' }, lines: [
        ['narr', '那一夜沒有人看清楚發生了什麼。只知道山頂的雲被劈開了三次。'], ['lubu', '哈哈哈哈！痛快！'], ['yan', '你的戟，比傳聞裡說的還要重。'], ['yaoguang', '兩位都沒有贏。贏的是我，因為我一只碗都沒有打破。'],
        ['narr', '回客棧的路上，三個人第一次走在一起。']], reward: { rep: 100 } },
      { hint: '打完架，該喝酒了', aff: 80, need: { item: { wine: 9 } }, lines: [
        ['narr', '那天晚上，三個人喝了九罈酒。喝到第七罈，呂布開始說起赤兔的事。到了第八罈，劍無歸說出了師弟的名字。'], ['yaoguang', '我沒有醉。星星本來就會轉。'], ['lubu', '白頭髮的，下回再打！'], ['yan', '……下回，改喝茶。'],
        ['narr', '隔天，三個天下第一都沒起床。呂布的跑堂活，阿蓮一個人扛了。']], reward: { rep: 150 } }] },
  m1: { name: '守脈三人', main: 'x2', cast: ['tie', 'xuan', 'miao'], teaser: '仙脈光靠釘子是鎮不住的，還得有人守著。', desc: '主線「仙脈暴走」熔岩深淵那一段的一部分。打鐵的認得石頭，修道的認得靈氣，種田的認得土。三個人合起來，才看得懂地底下那條仙脈。',
    steps: [
      { hint: '仙脈的事，三個人各懂一部分', aff: 45, cond: () => Ens.sagaOn('x2'), lines: [
        ['tie', '後山礦坑越往有火的那一層走，石頭敲起來的聲音越不對勁，聽起來像是空的。'], ['xuan', '石頭不是空的。是它裡面仙脈的氣被抽走了。'], ['miao', '難怪……後山的桃樹，這兩年開花開得越來越晚。'],
        ['narr', '三個人把各自知道的事攤在桌上，拼出了一張誰也沒見過的圖。圖上最不對勁的地方，就是礦坑最底下的熔岩深淵。']] },
      { hint: '熔岩深淵安靜下來以後，三個人一起下一趟後山礦坑（夜探並打贏一場）', aff: 58, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.lavagolem), field: { area: 'quarry', text: '熔岩深淵安靜下來以後，姜鐵兒、玄塵、青苗之中的兩位同隊，到後山礦坑打贏一場' }, lines: [
        ['narr', '熔岩深淵裡那根刻著「地火」的石柱，在三個人面前慢慢亮了起來。'], ['xuan', '就是這裡。這根鎮脈釘的底下，是仙脈分出來的一處「脈眼」。'], ['tie', '石頭由我來墊穩，符就由你來補，至於苗丫頭妳……'], ['miao', '我把帶來的桃核埋在釘子腳下。土裡要有根，才留得住仙脈的氣。'],
        ['narr', '符補好了，石頭墊穩了，桃核也埋進了土裡。腳下傳來一聲很輕很輕的震動，像是地底下繃緊的東西終於鬆開了。']], reward: { rep: 60 } },
      { hint: '守脈要用的東西', aff: 70, need: { stone: 50, item: { lingzhi: 2, peach: 3 } }, lines: [
        ['narr', '三個人後來又去看了三次。每一次，那根釘子都比上一次亮一點。'], ['tie', '成了！這一根釘子以後不用我們再補，它自己就能站得穩了。'], ['xuan', '這麼多年來，大概沒有人像這樣守過仙脈。'], ['miao', '因為這麼多年來，沒有哪一間客棧會讓打鐵的、修道的和種田的坐在同一張桌子上吧。'],
        ['narr', '（「仙脈暴走」：熔岩深淵的脈眼以後有人守著了）']], reward: { rep: 120 } }] },
  m2: { name: '兩張帖子之間', main: 'x1', cast: ['mo', 'shenyan', 'ruyan'], teaser: '仙盟和玄冥宗各說各的道理。有三個人決定自己去查。', desc: '主線「仙魔之約」的旁支。一個會看帳，一個會查案，一個會聽人說話。兩邊都不肯說出來的那一半，要從字裡行間去找。',
    steps: [
      { hint: '帳、案、話', aff: 45, cond: () => Ens.sagaOn('x1'), lines: [
        ['mo', '在下查了仙盟二十多年前的舊帳，發現買進的靈石數目對不起來，少掉的那些靈石不知道去了哪裡。'], ['shenyan', '二十多年前，玄冥宗有十一個人在桃溪附近失蹤了。可是我翻過舊案卷，從頭到尾沒有任何人來報過案。'], ['ruyan', '南來北往的說書人，講的都是「仙魔不兩立」。可是最老的那個版本，不是這樣講的。'],
        ['narr', '三個人對看了一眼。這件事，比仙盟和玄冥宗表面上在爭的還要深。']] },
      { hint: '打聽消息要花錢', aff: 58, need: { money: 600 }, lines: [
        ['narr', '白墨抄回來一本帳，沈硯帶回來一疊口供，柳如煙記下了十七個版本的同一個故事。'], ['mo', '少掉的靈石，全都被埋進了仙脈裡。仙盟嘴上說要封住仙脈，其實在二十年之約以前，一直是用靈石在「餵」它。'], ['shenyan', '失蹤的那十一個人，是自己走進仙脈裡去的。在立約以前，玄冥宗一直是拿自己人的命去換時間。'], ['ruyan', '在最老的那個版本裡，仙和魔本來是同一個師門，不過那已經是很多代以前的事了。他們分家的那一天，就是在一間客棧裡。'],
        ['narr', '三個人都沒有說出那間客棧的名字。']], reward: { rep: 60 } },
      { hint: '把查到的事，當面告訴那兩個人（聽過兩邊的私心之後）', aff: 70, cond: () => !!(Story.f('sxXian2') && Story.f('sxMo2')) && Story.dayAfter('sxPrivDay') && !Story.f('sagaFinale'), lines: [
        ['narr', '衛清商和殷照夜第一次坐在同一張桌子的同一側，看完了桌上的三樣東西。'], ['shenyan', '我辦案只認一個道理。兩邊都沒說實話的時候，真相通常就在中間。'], ['mo', '這筆帳，在下已經替兩位細細算過了。這兩個舊法子當年都撐不過幾年，二十年前，兩邊才會不得已去找雲來子立約。'],
        ['narr', '衛清商沒有反駁。殷照夜把那疊口供翻回第一頁，又看了一遍。'],
        ['mo', '等到臘月初八二十年之約一滿，兩位手上能用的，還是只有這兩個舊辦法。'], ['ruyan', '這個故事的下文要怎麼寫，就要看臘月初八那一天了。……我會把它說成一個好故事的。'],
        ['narr', '（「仙魔之約」：太清仙盟、玄冥宗的信任各 +1）']], reward: { rep: 120 } }] },
};
for (const k in ENSEMBLES) ENSEMBLES[k].id = k;

const Ens = {
  st(k) { G.ens = G.ens || {}; return G.ens[k] || (G.ens[k] = { n: 0, field: false, day: -1 }); },
  n(k) { return (G && G.ens && G.ens[k] && G.ens[k].n) || 0; },
  done(k) { return Ens.n(k) >= ENSEMBLES[k].steps.length; },
  sagaOn(qid) { try { const q = QUESTS.find(x => x.id === qid); return !!(q && (!q.started || q.started())); } catch (e) { return false; } },
  partyMax() { return typeof Explore !== 'undefined' && Explore.maxMates ? Math.max(1, Math.min(2, Explore.maxMates())) : 2; },
  all(k) { return ENSEMBLES[k].cast.every(id => G.companions[id]); },
  step(k) { return ENSEMBLES[k].steps[Ens.n(k)] || null; },
  needOK(s) { return typeof MateQuest === 'undefined' || MateQuest.needOK(s); },
  // 這一步的條件（不看今天聊過沒）
  stepOK(k) {
    const e = ENSEMBLES[k], s = Ens.step(k); if (!s || !Ens.all(k)) return false;
    if (s.aff != null && e.cast.some(id => G.companions[id].aff < s.aff)) return false;
    if (s.cond && !s.cond()) return false;
    if (s.field && !Ens.st(k).field) return false;
    return Ens.needOK(s);
  },
  ready(k) { return Ens.stepOK(k) && Ens.st(k).day < G.day && ENSEMBLES[k].cast.every(id => State.available(id)); },
  // 今晚找這個人聊，會觸發哪一條共同支線
  readyFor(id) { for (const k in ENSEMBLES) if (ENSEMBLES[k].cast.includes(id) && !Ens.done(k) && Ens.ready(k)) return k; return null; },
  // 夜探打贏一場：全員同隊、地點對，就記一筆
  onWin() {
    const r = Explore.run; if (!r || !G) return;
    for (const k in ENSEMBLES) {
      const s = Ens.step(k); if (!s || !s.field || Ens.done(k) || !Ens.all(k)) continue;
      // v138：上一段對話的隔天以後才算數；這一步另有條件（例如熔岩深淵先安靜下來）也要先滿足
      if (!(Ens.st(k).day < G.day) || (s.cond && !s.cond())) continue;
      if (r.areaId === s.field.area && ENSEMBLES[k].cast.filter(id => r.party.includes(id)).length >= Math.min(ENSEMBLES[k].cast.length, Ens.partyMax()) && !Ens.st(k).field) {
        Ens.st(k).field = true;
        if (typeof UI !== 'undefined' && UI.toast && typeof document !== 'undefined') { if (typeof Note42 !== 'undefined') Note42.ensTalk(ENSEMBLES[k].name); else UI.toast(`✦ 共同支線「${ENSEMBLES[k].name}」：今晚的事，回去之後找他們聊聊`, 'good'); }
      }
    }
  },
  advance(k) {
    const e = ENSEMBLES[k], s = Ens.step(k); if (!s) return null;
    const st = Ens.st(k), nd = s.need;
    if (nd) { if (nd.item) for (const i in nd.item) G.stock[i] = Math.max(0, (G.stock[i] || 0) - nd.item[i]); if (nd.stone) G.stone = Math.max(0, G.stone - nd.stone); if (nd.money) G.money = Math.max(0, G.money - nd.money); }
    const got = [], rw = s.reward || {};
    if (rw.rep) { G.rep += rw.rep; got.push(`名聲 +${rw.rep}`); }
    if (rw.money) { G.money += rw.money; got.push(`${rw.money} 文`); }
    if (rw.items) for (const i in rw.items) { G.stock[i] = (G.stock[i] || 0) + rw.items[i]; got.push(`${INGREDIENTS[i] ? INGREDIENTS[i].name : i}×${rw.items[i]}`); }
    for (const id of e.cast) Aff.add(G.companions[id], 2);
    got.push('參與的夥伴好感 +2');
    st.n++; st.field = false; st.day = G.day;
    const fin = Ens.done(k);
    if (fin) {
      G.stats.ensembles = (G.stats.ensembles || 0) + 1;
      if (k === 'm2') { const F = G.dungeon.flags; F.sxTX = (F.sxTX || 0) + 1; F.sxTM = (F.sxTM || 0) + 1; }
    }
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('✦', fin ? `共同支線「${e.name}」完成了` : `共同支線「${e.name}」有了進展`);
    return { lines: s.lines.map(l => [...l]), got, fin, need: nd && typeof MateQuest !== 'undefined' ? MateQuest.needText(s) : '' };
  },
  // v53：守脈三人（m1）不再多算一根鎮脈釘，完成時不寫「改變了主線的走向」；兩張帖子之間（m2）照舊會改十二月初八的台詞
  play(k, after) {
    const e = ENSEMBLES[k], r = Ens.advance(k); if (!r) return after && after();
    const tail = []; if (r.need) tail.push(`交出了 ${r.need}`); if (r.got.length) tail.push(r.got.join('、'));
    UI.dialog(Seen197.s(r.lines.concat([['narr', `（${tail.join('；')}）`]]), e.main ? null : 'ens:' + k), () => {
      UI.renderTop();
      if (!r.fin) { if (typeof Note42 !== 'undefined') Note42.ens(e.name, Ens.n(k), e.steps.length); else UI.toast(`✦ 共同支線「${e.name}」 ${Ens.n(k)}/${e.steps.length}`, 'good'); return after && after(); }
      const fin = () => after && after();
      const names = e.cast.map(id => State.name(id)).join('、');
      if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show({ kind: 'quest', title: '共同支線完成', name: e.name, sub: names, desc: `${names}之間有了默契：兩位以上一起出戰，戰鬥能力 +6%；全員都上工的日子，經營能力 +3%。${e.main && k !== 'm1' ? '<br>這件事也改變了主線的走向。' : ''}`, icon: '✦' }, fin);
      else { if (typeof Note42 !== 'undefined') Note42.ensDone(e.name); else UI.toast(`✦ 共同支線「${e.name}」完成！`, 'good'); fin(); }
    });
  },
  // 默契：這個人身上生效的倍率
  fightK(id) {
    if (!G || !G.ens) return 1;
    const r = typeof Explore !== 'undefined' && Explore.run, party = (r && r.party) || (typeof Arena !== 'undefined' && Arena.party) || null; if (!party) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.filter(x => party.includes(x)).length >= 2) k += 0.06;
    return k;
  },
  workK(id) {
    if (!G || !G.ens) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.every(x => G.companions[x] && G.companions[x].job && G.companions[x].job !== 'rest')) k += 0.03;
    return k;
  },
  nm(id) { return G.companions[id] ? State.name(id) : '？？'; },
  storyHTML() {
    const keys = Object.keys(ENSEMBLES).filter(k => ENSEMBLES[k].cast.some(id => G.companions[id]));
    if (!keys.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = keys.map(k => {
      const e = ENSEMBLES[k], n = Ens.n(k), tot = e.steps.length, fin = n >= tot, all = Ens.all(k);
      const pts = e.cast.map(id => G.companions[id] ? `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">` : '<span class="pt qcast ens-q">？</span>').join('');
      const who = e.cast.map(Ens.nm).join('、');
      if (!all) return `<div class="quest side mq locked"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>？？？</b><span class="q-st">人還沒到齊</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.teaser)}</div></div>`;
      const steps = e.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${tx(s.hint)}</li>`;
        if (i === n) { const nd = typeof MateQuest !== 'undefined' ? MateQuest.needText(s) : ''; return `<li><i>○</i>${tx(s.hint)}${s.aff ? `<small>每個人的好感都要 ${s.aff}</small>` : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${s.field ? `<small>${U.esc(s.field.text)}${Ens.st(k).field ? '（已完成）' : ''}</small>` : ''}${Ens.ready(k) ? '<small class="mq-go">✦ 今晚找其中一位聊聊</small>' : ''}</li>`; }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>${U.esc(e.name)}</b>${e.main ? '<span class="ens-main">主線旁支</span>' : ''}<span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : `${n}/${tot}`}</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.desc)}</div><ul class="q-steps">${steps}</ul>${fin ? '<div class="sub ens-bonus">默契：兩位以上同隊戰鬥能力 +6%，全員上工經營能力 +3%</div>' : ''}</div>`;
    }).join('');
    return `<h3>共同支線 <small>${keys.filter(Ens.done).length}/${keys.length}・要參與的夥伴都在客棧；夜裡找其中一位閒聊</small></h3>${cards}`;
  },
};

// ---------- 掛上去 ----------
(function () {
  // 專屬道具、默契的能力加成
  const e9 = Layers.below('Martial.eff999', 'v26quests', Martial);
  Layers.add('Martial.eff999', 'v26quests', function (id) {
    const o = e9.apply(this, arguments);
    if (Sig.has(id)) { const d = SIGNATURE[id]; for (const k in o) if (d[k]) o[k] += d[k]; }
    const fk = Ens.fightK(id); if (fk > 1) for (const k in o) o[k] *= fk;
    return o;
  }, Martial);
  const ea = Layers.below('State.effAttr', 'v26quests', State);
  Layers.add('State.effAttr', 'v26quests', function (id, job) {
    const a = ea.apply(this, arguments);
    if (Sig.has(id)) { const d = SIGNATURE[id]; for (const k of SIG_BIZ) if (d[k] && a[k] != null) a[k] += d[k]; }
    const wk = Ens.workK(id); if (wk > 1) for (const k in a) a[k] *= wk;
    return a;
  }, State);
  if (typeof Qi !== 'undefined') { const qm = Layers.below('Qi.max', 'v26quests', Qi); Layers.add('Qi.max', 'v26quests', function (id) { const v = qm.apply(this, arguments); return v && Sig.has(id) && SIGNATURE[id].qi ? v + SIGNATURE[id].qi : v; }, Qi); }
  // 完成專屬支線 → 給專屬道具
  const adv0 = Layers.below('MateQuest.advance', 'v26quests', MateQuest);
  Layers.add('MateQuest.advance', 'v26quests', function (id) {
    const r = adv0.apply(this, arguments);
    if (r && r.finished) { const nm = Sig.give(id); if (nm) r.got.push(`專屬道具「${nm}」`); }
    return r;
  }, MateQuest);
  // 需求文字：加上「打倒誰／境界」之類的條件（寫在 hint 裡，這裡不用動）
  // 夜探打贏：共同支線的實地步驟
  const win0 = Layers.below('Explore.win', 'v26quests', Explore);
  Layers.add('Explore.win', 'v26quests', function () { try { Ens.onWin(); } catch (e) { Dbg.err(e); } return win0.apply(this, arguments); }, Explore);
  // 主線：守脈三人完成 → 多算一枚鬆開的釘子
  if (typeof Saga !== 'undefined' && Saga.nails) { const n0 = Layers.below('Saga.nails', 'v26quests', Saga); Layers.add('Saga.nails', 'v26quests', function () { return Math.min(3, n0.apply(this, arguments) + (G && G.ens && Ens.done('m1') ? 1 : 0)); }, Saga); }
  // 周目繼承：專屬道具帶到下一輪
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (r && r.carry) { r.carry.sig = Object.keys(SIGNATURE).filter(id => Sig.has(id)); }
    }, 'v26quests.js');
    Cycle.onApply(function (g, rec) {
      if (g) { g.sig = {}; for (const id of ((rec && rec.carry && rec.carry.sig) || [])) g.sig[id] = true; }
    }, 'v26quests.js');
  }
})();

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  // 夜晚閒聊：沒有個人的特別事件時，輪到共同支線
  const nc0 = Layers.below('UI.nightChat', 'v26quests', UI);
  Layers.add('UI.nightChat', 'v26quests', function (id) {
    if (State.apOK() && G.companions[id] && !MateQuest.mark(id)) {
      const k = Ens.readyFor(id);
      if (k) {
        UI.spendAP();
        const first = !G.chattedToday[id]; G.chattedToday[id] = true; UI.addAff(id, first ? 3 : 1); UI.renderTop();
        return Ens.play(k, () => UI.renderNight());
      }
    }
    return nc0.apply(this, arguments);
  }, UI);
  // ✦ 標示
  const dc0 = Layers.below('MateQuest.decorate', 'v26quests', MateQuest);
  Layers.add('MateQuest.decorate', 'v26quests', function () {
    dc0.apply(this, arguments);
    if (typeof document === 'undefined' || !G) return;
    document.querySelectorAll('[data-act="chat"][data-id]').forEach(el => {
      if (el.querySelector('.mq-star')) return;
      const k = Ens.readyFor(el.dataset.id); if (!k) return;
      // v161：還在睡的人跟 MateQuest.decorate 一樣，等得到他醒來就掛月亮，等不到就不掛
      const id0 = el.dataset.id, slp = Game.phase === 'night' && typeof Life !== 'undefined' && Life.asleep(id0);
      if (slp && !(Life.waitMin(id0) > 0)) return;
      el.classList.add('mq-on'); el.classList.toggle('mq-wait', slp);
      if (slp) { el.insertAdjacentHTML('beforeend', '<i class="mq-star mq-moon">☾</i>'); el.title = `${State.name(id0)}現在還在睡，${Life.hh(Life.of(id0).sleep[1])} 才會醒`; return; }
      el.insertAdjacentHTML('beforeend', '<i class="mq-star ens">✦</i>'); el.title = `共同支線「${ENSEMBLES[k].name}」`;
    });
  }, MateQuest);
  // 劇情頁
  const ts0 = Layers.below('UI.tabStory', 'v26quests', UI);
  Layers.add('UI.tabStory', 'v26quests', function () {
    const h = ts0.apply(this, arguments), add = Ens.storyHTML();
    if (!add || typeof h !== 'string') return h;
    const at = h.indexOf('<h3>感情線');
    return at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add;
  }, UI);
  // 夥伴卡：專屬道具
  if (typeof MateQuest !== 'undefined' && MateQuest.btnHTML) { const b0 = Layers.below('MateQuest.btnHTML', 'v26quests', MateQuest); Layers.add('MateQuest.btnHTML', 'v26quests', function (id) { return Sig.rowHTML(id) + b0.apply(this, arguments); }, MateQuest); }
});

;
// ===== [v27quests.js] 專屬支線中段要辦的任務 =====
// ============================================================
//  v27 專屬支線變成真正的「任務」
//  原本很多步驟只看好感度；現在每位夥伴的支線中段都有要去辦的事：
//    hunt  帶他一起夜探，打倒指定種類的妖物 n 隻
//    area  帶他去指定的地方，打贏 n 場
//    visit 帶他一起去夜市／河畔 n 趟（那裡沒有妖物）
//    work  讓他上工 n 天
//    sell  客棧賣出指定菜系／菜類的菜 n 道
//    serve 客棧招待 n 位客人
//    talk  夜裡去找另一位夥伴問一問
//  辦妥之後，夜裡再找本人聊，劇情才會往下走。進度記在 G.mqT[id] = { i: 第幾步, c: 累計 }
// ============================================================
const MQ27_TAG = { undead: '亡者', spirit: '鬼魅精怪', beast: '野獸', stone: '石怪機關', plant: '草木精', fire: '火屬' };
// MQ27_TASKS[id][第幾步（0 起算）] = { type, n, text, … }
const MQ27_TASKS = {
  lian:     { 2: { type: 'sell', cu: '家常', n: 50, text: '包袱她還不敢拆，說要先讓客人吃到林家的家常味' } },
  qing:     { 1: { type: 'hunt', n: 6, text: '回山之前想把劍練熟：帶{她|他}夜探' }, 2: { type: 'hunt', tag: 'beast', n: 5, text: '屋頂上練不出實戰的劍：帶{她|他}去對付野獸' }, 3: { type: 'work', n: 5, text: '劍試的日子快到了，{她|他}想照常跑幾天堂，把心靜下來' } },
  mo:       { 2: { type: 'serve', n: 150, text: '那本帳{她|他}一直收著，等客棧的客人多起來' }, 3: { type: 'work', n: 6, text: '消息還沒到，{她|他}只能照常上工等著' } },
  miao:     { 1: { type: 'visit', area: 'river', n: 2, text: '桃樹的根一路伸到河邊：帶她去桃溪河畔找找' }, 2: { type: 'talk', who: 'laohuai', text: '後院種了一輩子樹的槐伯，也許認得那棵桃樹',
    // v161（作者 2026-12-20）：夜裡找槐伯聊，真的演一場（原本只在背後打勾）
    ask: [['narr', '你跟槐伯說起青苗在老桃樹底下挖到的陶罐，還有那塊刻著「桃兒」的瓦片。'],
      ['laohuai', '桃兒……這名字老頭子沒聽過。'],
      ['laohuai', '那丫頭前幾天也跑來問。老頭子答不上來，又不忍心跟她說不知道，只好摸摸她的頭。'],
      ['laohuai', '不過那棵桃樹，老頭子年輕時挑果子來鎮上賣就看過了，那時候它就已經這麼老。樹皮上的紋路騙不了人，它比老頭子的爺爺還要老。'],
      ['laohuai', '桃樹本來活不了這麼久的。種了一輩子樹，老頭子就只見過這一棵。'],
      ['player', '那鎮上還有誰可能知道？'],
      ['laohuai', '鎮口有個天天曬太陽的老翁，九十多歲了。他家祖上一直住在鎮上，老一輩的事都是一代一代傳下來的。你帶那丫頭去問問他吧。'],
      ['narr', '槐伯說完，轉頭看著後院那棵老桃樹，看了很久。']] }, 3: { type: 'work', n: 5, text: '她想在田裡多待幾天，等那個聲音' } },
  shan:     { 1: { type: 'hunt', n: 5, text: '那少年在打聽一趟舊鏢路：帶鐵山夜探，把路重走一遍' }, 3: { type: 'area', area: 'quarry', n: 4, text: '當年出事的地方在後山：帶鐵山回去看看' } },
  jiu:      { 2: { type: 'sell', cat: '茶酒', n: 20, text: '樑上的東西她不急著拿，想先看看客人在這裡喝酒的樣子' }, 3: { type: 'area', area: 'fox', n: 4, text: '答案在狐仙古林：帶她回去走一趟' } },
  tie:      { 2: { type: 'area', area: 'quarry', n: 5, text: '她想換一批好鐵再打一次：帶她去後山礦坑' } },
  xuan:     { 1: { type: 'hunt', tag: 'undead', n: 5, text: '符要畫得端正，得先在亡者身上試過：帶{她|他}夜探' }, 3: { type: 'hunt', tag: 'spirit', n: 5, text: '那道符只對鬼魅有用：帶{她|他}去試' } },
  jinling:  { 2: { type: 'sell', cat: '點心', n: 20, text: '粥的味道找回來了，她想把點心也做出味道' }, 3: { type: 'visit', area: 'market', n: 2, text: '字條上寫著鄰縣的柳橋頭，她還拿不定主意：帶她去夜市走走' } },
  shenyan:  { 2: { type: 'hunt', n: 6, text: '{她|他}想回山上把那天的路再走一次：帶{她|他}夜探' }, 3: { type: 'work', n: 5, text: '{她|他}要想一想，先照常上工幾天' } },
  ruyan:    { 1: { type: 'visit', area: 'market', n: 2, text: '戲單上的班子，夜市裡也許有人記得：帶她去打聽' }, 2: { type: 'serve', n: 200, text: '師姊還是沒有消息，等客棧的客人多起來' }, 3: { type: 'work', n: 5, text: '那半句詞，她想在台前慢慢磨出來' } },
  aishan:   { 1: { type: 'sell', cu: '沙海', n: 15, text: '夾層縫得很密，他不急著拆，想先讓鎮上嚐嚐沙海的味道' }, 3: { type: 'visit', area: 'river', n: 2, text: '橋頭那戶人家住在河邊：帶他去一趟' } },
  baizhi:   { 2: { type: 'area', area: 'fox', n: 3, text: '師父教她認的第一味藥長在古林裡：帶她去採' } },
  moyu:     { 3: { type: 'hunt', tag: 'beast', n: 8, text: '弓弦要用獸筋來絞：帶他夜探獵獸' } },
  aniu:     { 1: { type: 'work', n: 6, text: '別讓他半夜再去碼頭，讓他在客棧好好上工' } },
  sunpo:    { 2: { type: 'sell', cat: '茶酒', n: 25, text: '等客棧的茶賣得熱鬧起來，她才肯把東西拿出來' } },
  hongxiao: { 1: { type: 'work', n: 5, text: '陪她熬夜之前，先讓她在台上把身段找回來' }, 2: { type: 'serve', n: 200, text: '要一個夠熱鬧的晚上，等客棧的客人多起來' } },
  xiaoqi:   { 1: { type: 'visit', area: 'market', n: 3, text: '那個攤子在夜市深處：帶他去看個清楚' }, 2: { type: 'work', n: 5, text: '紙條他還不敢看，先讓他上工分分心' } },
  qiushui:  { 2: { type: 'visit', area: 'river', n: 3, text: '那盞燈要在下游的河面上點：帶她去桃溪河畔' } },
  laohuai:  { 2: { type: 'work', n: 6, text: '樹要人天天看著，讓他在田裡多待幾天' } },
  xiefu:    { 2: { type: 'sell', n: 80, text: '要改寫心核裡的做法，它得先記下八十道菜出鍋時客人的表情' } },
  yaoguang: { 2: { type: 'serve', n: 200, text: '那一頁的答案在客人身上，她想多看一些人吃飯的樣子' } },
  yan:      { 2: { type: 'area', area: 'sword', n: 4, text: '那句話指的是孤峰劍冢：帶他回去一趟' } },
  lubu:     { 2: { type: 'area', area: 'hulao', n: 4, text: '赤兔夜裡不安分：帶他回虎牢古關走走' } },
  haire:    { 2: { type: 'area', area: 'guixu', n: 3, text: '名冊泡爛的頭幾頁還夾在燈塔的石縫裡：帶她回去取' } },
  mohui:    { 2: { type: 'area', area: 'jing', n: 3, text: '說那句話以前，他想先回鏡淵看看：帶他去' } },
  tiangu:   { 2: { type: 'sell', cat: '甜品', n: 25, text: '她想先看看客人吃她的甜品是什麼臉' } },
  hailao:   { 2: { type: 'visit', area: 'river', n: 3, text: '信上約在河口碰頭：帶他去桃溪河畔' } },
  zhongwan: { 2: { type: 'work', n: 10, text: '答應要陪她回天闕，得先把客棧這幾天的事忙完' } },
  guqu:     { 1: { type: 'serve', n: 300, text: '{他|他}要聽夠三百位客人的聲音' }, 2: { type: 'work', n: 6, text: '斷弦拿出來了，{他|他}想在台上再坐幾天' } },
};

const MQTask = {
  of(id, i) { return (MQ27_TASKS[id] || {})[i] || null; },
  cur(id) { return typeof G !== 'undefined' && G ? MQTask.of(id, MateQuest.n(id)) : null; },
  st(id) {
    G.mqT = G.mqT || {};
    const i = MateQuest.n(id);
    if (!G.mqT[id] || G.mqT[id].i !== i) G.mqT[id] = { i, c: 0 };
    return G.mqT[id];
  },
  need(t) { return t.type === 'talk' ? 1 : t.n; },
  count(id) { return G && G.mqT && G.mqT[id] && G.mqT[id].i === MateQuest.n(id) ? G.mqT[id].c : 0; },
  // v108：要去問的人（talk）還不在客棧時，不卡住：改成少掌櫃自己去鎮上打聽（台詞在 v25quests 那一步的 alt、v100hint 的替代版）
  absent(t) { return !!(t && t.type === 'talk' && typeof G !== 'undefined' && G && G.companions && !G.companions[t.who]); },
  done(id) { const t = MQTask.cur(id); return !t || MQTask.absent(t) || MQTask.count(id) >= MQTask.need(t); },
  // 任務內容（給劇情頁與一覽）
  goal(id, t) {
    const nm = (x) => (typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(x) : (COMPANIONS[x] || {}).name || x);
    const who = nm(id);
    if (t.type === 'hunt') return `帶${who}夜探，打倒${t.tag ? MQ27_TAG[t.tag] || t.tag : '妖物'} ${t.n} 隻`;
    if (t.type === 'area') return `帶${who}去「${(DUNGEONS[t.area] || {}).name || t.area}」，打贏 ${t.n} 場`;
    if (t.type === 'visit') return `帶${who}一起去「${(DUNGEONS[t.area] || {}).name || t.area}」 ${t.n} 趟`;
    if (t.type === 'work') return `讓${who}上工 ${t.n} 天`;
    if (t.type === 'sell') return `客棧賣出${t.cu ? (t.cu === '家常' ? '家常菜' : t.cu) : t.cat ? t.cat + '類的菜' : '菜餚'} ${t.n} 道`;
    if (t.type === 'serve') return `客棧招待 ${t.n} 位客人`;
    if (t.type === 'talk') return `夜裡去找${nm(t.who)}聊聊`;
    return '';
  },
  // 現在這一步能不能累計（支線已經開始、輪到這一步）
  live(id) { return !!(G && G.companions[id] && MateQuest.has(id) && !MateQuest.done(id) && MateQuest.started(id) && MQTask.cur(id)); },
  add(id, n) {
    const t = MQTask.cur(id), s = MQTask.st(id), need = MQTask.need(t);
    if (s.c >= need) return;
    s.c = Math.min(need, s.c + n);
    if (s.c >= need && typeof UI !== 'undefined' && UI.toast && typeof document !== 'undefined') { if (typeof Note42 !== 'undefined') Note42.mateTask(id, MATE_QUESTS[id] ? MATE_QUESTS[id].title : ''); else UI.toast(`✦ ${State.name(id)}的專屬支線：事情辦妥了，夜裡找${State.name(id)}聊聊`, 'good'); }
  },
  each(type, fn) { if (!G) return; for (const id in MQ27_TASKS) { if (!MQTask.live(id)) continue; const t = MQTask.cur(id); if (t.type === type || (type === 'fight' && (t.type === 'hunt' || t.type === 'area'))) fn(id, t); } },
  // 夜探打贏一場
  onWin(b) {
    const r = Explore.run; if (!r || !b) return;
    const tags = (ENEMIES[b.id] || {}).tags || [];
    MQTask.each('fight', (id, t) => {
      if (!(r.party || []).includes(id)) return;
      if (t.type === 'hunt' && (!t.tag || tags.includes(t.tag))) MQTask.add(id, 1);
      if (t.type === 'area' && r.areaId === t.area) MQTask.add(id, 1);
    });
  },
  // 出門
  onBegin(areaId, mates) {
    const L = Array.isArray(mates) ? mates : mates ? [mates] : [];
    MQTask.each('visit', (id, t) => { if (t.area === areaId && L.includes(id)) MQTask.add(id, 1); });
  },
  // 打烊
  onClose(s) {
    if (!s) return;
    MQTask.each('work', (id) => { const c = G.companions[id]; if (c.job && c.job !== 'rest' && State.available(id)) MQTask.add(id, 1); });
    MQTask.each('serve', (id) => MQTask.add(id, s.served || 0));
    MQTask.each('sell', (id, t) => {
      let n = 0;
      for (const rid in (s.dishCount || {})) { const r = RECIPE[rid]; if (r && (!t.cu || r.cuisine === t.cu) && (!t.cat || r.cat === t.cat)) n += s.dishCount[rid]; }
      if (n) MQTask.add(id, n);
    });
  },
  onChat(who) { MQTask.each('talk', (id, t) => { if (t.who === who) MQTask.add(id, 1); }); },
  // v161：找 who 聊天就能辦妥、而且有準備好對話的那一步（還沒辦妥的）
  askOf(who) { let hit = null; MQTask.each('talk', (id, t) => { if (!hit && t.who === who && t.ask && MQTask.count(id) < MQTask.need(t)) hit = { id, t }; }); return hit; },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof MateQuest === 'undefined') return;
  // 步驟的提示：後面接上任務內容與進度
  for (const id in MQ27_TASKS) {
    const q = MATE_QUESTS[id]; if (!q) continue;
    for (const i in MQ27_TASKS[id]) {
      const s = q.steps[i], t = MQ27_TASKS[id][i]; if (!s) continue;
      const base = s.hint || '';
      s.task = t;
      Object.defineProperty(s, 'hint', { configurable: true, enumerable: true, get() {
        let p = '';
        if (typeof G !== 'undefined' && G && G.companions && G.companions[id] && MateQuest.n(id) === +i) p = `（${Math.min(MQTask.count(id), MQTask.need(t))}/${MQTask.need(t)}）`;
        return `${base}——${t.text}【${MQTask.goal(id, t)}${p}】`;
      } });
    }
  }
  const ok0 = Layers.below('MateQuest.stepOK', 'v27quests', MateQuest);
  Layers.add('MateQuest.stepOK', 'v27quests', function (id) { return ok0.apply(this, arguments) && MQTask.done(id); }, MateQuest);
  // 夜探
  if (typeof Explore !== 'undefined' && Explore.win) {
    const w0 = Layers.below('Explore.win', 'v27quests', Explore);
    Layers.add('Explore.win', 'v27quests', function () { const b = Explore.run && Explore.run.battle; const out = w0.apply(this, arguments); try { MQTask.onWin(b); } catch (e) { Dbg.err(e); } return out; }, Explore);
  }
  if (typeof Explore !== 'undefined' && Explore.begin) {
    const b0 = Layers.below('Explore.begin', 'v27quests', Explore);
    Layers.add('Explore.begin', 'v27quests', function (areaId, mates) { const out = b0.apply(this, arguments); try { if (out !== false && Explore.run && Explore.run.areaId === areaId) MQTask.onBegin(areaId, Explore.run.party || mates); } catch (e) { Dbg.err(e); } return out; }, Explore);
  }
  const hook = () => {
    // 打烊
    if (typeof Game !== 'undefined' && Game.endBusiness && !Game._mq27) {
      Game._mq27 = true;
      const e0 = Layers.below('Game.endBusiness', 'v27quests', Game);
      Layers.add('Game.endBusiness', 'v27quests', function (s) { try { MQTask.onClose(s); } catch (e) { Dbg.err(e); } return e0.apply(this, arguments); }, Game);
    }
    // 夜裡閒聊
    if (typeof UI !== 'undefined' && UI.nightChat && !UI._mq27) {
      UI._mq27 = true;
      const n0 = Layers.below('UI.nightChat', 'v27quests', UI);
      Layers.add('UI.nightChat', 'v27quests', function (id) {
        try {
          // v161：要去問的人有準備好的對話（ask），這一晚的閒聊就演那一場，記進那條支線的對話紀錄
          const ask = MQTask.askOf(id);
          if (ask && State.apOK() && G.companions[id]) {
            UI.spendAP();
            const first = !G.chattedToday[id]; G.chattedToday[id] = true; UI.addAff(id, first ? 3 : 1); UI.renderTop();
            const L = ask.t.ask.map(l => l.slice());
            MQTask.add(ask.id, 1);
            if (typeof Journal !== 'undefined') Journal.add('💬', `夜裡和${State.name(id)}聊天`);
            return UI.dialog(Seen197.s(Hint100.quiet(Hint100.log('mq:' + ask.id, L)), 'ask:' + ask.id), () => UI.renderNight());
          }
          MQTask.onChat(id);
        } catch (e) { Dbg.err(e); }
        return n0.apply(this, arguments);
      }, UI);
    }
  };
  hook();
  if (typeof window !== 'undefined') Boot.onLoad(hook);
})();
