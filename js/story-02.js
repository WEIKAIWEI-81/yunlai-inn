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
  lian:     { name: '爹的字條香囊', tier: 2, icon: 'sig_charm',  cook: 5, charm: 2, lore: '許婆帶來的那張字條，她縫進香囊裡，一直帶在身上。缺了口的刀留在灶房，這張字條就跟著她出門。' },   // v159：原本是「林家主刀」，專屬道具不放兵器類的東西
  mo:       { name: '青石帳本',     tier: 2, icon: 'sig_book',   charm: 5, art: 2, lore: '一整個村子領的賑糧，誰領了幾斗幾升，全都一筆一筆記在上面。' },
  miao:     { name: '老桃核護符',   tier: 2, icon: 'sig_charm',  str: 4, ling: 40, lore: '她埋下去的桃核發了芽，剩下的這一顆，就掛在脖子上。' },
  shan:     { name: '平安旗角',     tier: 2, icon: 'sig_flag',   def: 90, str: 3, lore: '鏢旗磨破了一角，他把那一角剪下來，繫在手腕上。「平安」兩個字都還在。' },   // v159：原本是「平安鏢旗」
  moyu:     { name: '鷹羽髮飾',     tier: 2, icon: 'sig_tassel', per: 60, spd: 40, lore: '白狼走的那一年，山上的鷹掉了三根羽毛。他用皮繩把羽毛紮起來，一直綁在頭髮上。' },   // v159：原本是「鷹羽箭囊」
  aniu:     { name: '娘縫的墊肩',   tier: 2, icon: 'sig_cloth',  str: 6, def: 40, lore: '縫得歪歪扭扭的，可是有它墊著，扛再重的擔子，肩膀也不會痛。' },
  hongxiao: { name: '舊舞鞋',       tier: 2, icon: 'sig_shoe',   art: 6, agi: 40, lore: '鞋尖補過七次。最後的那一折舞，她就是穿著這雙鞋跳完的。' },
  xiaoqi:   { name: '第七枚銅板',   tier: 2, icon: 'sig_coin',   art: 4, speed: 3, spd: 40, lore: '師父只刻到一半，剩下的半個「七」字，是他自己補上去的。' },
  qiushui:  { name: '下游的河燈',   tier: 2, icon: 'sig_lamp',   str: 4, speed: 3, lore: '她每年都會放一盞，今年的這一盞，她留在了船頭。' },
  laohuai:  { name: '接枝麻繩',     tier: 2, icon: 'sig_tassel', str: 5, charm: 2, lore: '這條麻繩綁過三百棵新苗，他把它編成手繩戴在手上。上面的繩結，只有他打得出來。' },   // v159：原本是「嫁接小刀」
  qing:     { name: '山門木劍穗',   tier: 3, icon: 'sig_tassel', wu: 80, spd: 60, agi: 40, lore: '從第一把木劍上解下來的劍穗，青色都已經褪掉了。' },
  tie:      { name: '爹的皮護腕', tier: 3, icon: 'sig_cloth',  wu: 90, def: 60, str: 3, lore: '皮面上燒出好幾塊焦痕。爹為了那把送不出去的劍，打壞了一把又一把，每一把都是戴著它敲的。' },   // v159：原本是「爹的鐵砧錘」
  xuan:     { name: '三清舊鈴',     tier: 3, icon: 'sig_bell',   ling: 100, per: 60, qi: 20, lore: '在亂葬崗上搖了三天三夜，連鈴舌都磨細了。' },
  jinling:  { name: '金鼎小糖模',   tier: 3, icon: 'sig_mold',   cook: 7, art: 4, lore: '小時候偷糖用的模子，現在印出來的，是她自己的招牌。' },
  shenyan:  { name: '舊捕快腰牌',   tier: 3, icon: 'sig_badge',  wu: 70, per: 70, spd: 40, lore: '案子一直沒有結，這塊牌子也就一直沒有交回去。' },
  ruyan:    { name: '烏木醒木',     tier: 3, icon: 'sig_block',  art: 8, charm: 4, lore: '這塊醒木一拍，滿堂就安靜了。當年沒有唱完的那一折，現在有下文了。' },
  aishan:   { name: '頭駝的銅鈴',   tier: 3, icon: 'sig_bell',   cook: 6, str: 4, lore: '駝隊走遠了，這顆鈴留了下來。風一吹，聽起來就是第三段歌。' },
  baizhi:   { name: '師父的藥箱',   tier: 3, icon: 'sig_box',    ling: 80, per: 40, qi: 30, lore: '最底下的那一格，放著一張沒有配完的藥方。現在已經配完了。' },
  sunpo:    { name: '四十年老茶餅', tier: 3, icon: 'sig_tea',    charm: 6, cook: 4, lore: '掰下一小角來泡，聞起來還是四十年前那一季的香味。' },
  jiu:      { name: '第九尾的絨毛', tier: 4, icon: 'sig_tail',   ling: 150, agi: 80, qi: 30, lore: '五百年才長出來的那一條尾巴，她分了一縷毛給客棧。' },
  haire:    { name: '守燈名冊',     tier: 4, icon: 'sig_book',   art: 9, charm: 4, ling: 80, lore: '冊子上的每一個名字，她都替他們點過一盞燈。' },
  mohui:    { name: '合璧古鏡',     tier: 4, icon: 'sig_mirror', charm: 9, speed: 5, ling: 60, lore: '碎掉的另一半找回來了。現在鏡子裡照出來的，只有今天。' },
  tiangu:   { name: '起沙銅勺',     tier: 4, icon: 'sig_ladle',  cook: 9, charm: 4, speed: 3, lore: '娘傳下來的勺子，母女兩代都用它熬紅豆，勺底已經磨得很薄，都透光了。' },
  hailao:   { name: '破浪號舵輪',   tier: 4, icon: 'sig_wheel',  wu: 130, def: 110, str: 4, lore: '這個舵空了很久，現在又有人握住它了。' },
  zhongwan: { name: '歲暮鐘繩',     tier: 4, icon: 'sig_tassel', ling: 150, spd: 70, qi: 40, lore: '從掛小鐘的紅繩上剪下來一段，打成了結。敲完十二月的最後一聲，就輪到新的一年了。' },   // v159：原本是「歲暮鐘杵」
  yan:      { name: '第二只茶杯',   tier: 5, icon: 'sig_cup',    wu: 200, spd: 120, per: 80, lore: '替山下那位故人擺了三百年的那一只。現在每天都倒滿。' },
  yaoguang: { name: '人間七味匣',   tier: 5, icon: 'sig_box',    ling: 220, qi: 60, cook: 6, lore: '酸、甜、苦、辣、鹹、鮮各收一格，最後一格放著她寫的一張小籤。' },
  xiefu:    { name: '第一千零一頁', tier: 5, icon: 'sig_book',   cook: 12, speed: 8, lore: '前面的一千道菜都是偃師教的。這一頁，是它自己想出來的。' },
  lubu:     { name: '赤兔鞍韉',     tier: 5, icon: 'sig_saddle', wu: 220, def: 80, speed: 8, lore: '赤兔終於肯吃草了。他把馬鞍擦得發亮，嘴上卻說只是順手。' },
  guqu:     { name: '第四根弦',     tier: 5, icon: 'sig_string', art: 12, charm: 6, ling: 120, lore: '這根弦斷了很久。接上去以後，彈出來的第一個音，是為客棧彈的。' },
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
  qing: [{ hint: '回山門之前，想帶三罈好酒', aff: 88, need: { item: { wine: 3 }, money: 300 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['qing', '{P}，我想回山門一趟，把我練劍用的第一把木劍還給師父。你放心啦，還完我就回來！'],
    ['qing', '可是空著手上山也太不像話了！師父天天訓我們「修劍之人要清心寡慾」，結果每年除夕，他自己都躲在柴房裡偷喝一杯，還以為我沒有聞到。'],
    ['narr', '三罈酒用紅繩綁好了。蘇嵐在山門外站了很久，鞋面上都落了一層松針，最後還是沒有進去。{她|他}把酒放在石階上，木劍就靠在酒罈旁邊。'],
          ['narr', '山門裡頭傳來練劍的吆喝聲，一聲接一聲，幾隻鳥從松樹上飛了起來。'],
          ['qing', '是晚課。你聽，每次都慢半拍的那個，是小師弟。以前我就站在他旁邊，師父一罵就是罵我們兩個。'],
          ['qing', '我要是進去，師父一定會留我吃飯。那頓飯吃下去，我怕我就捨不得下山了。'],
          ['player', '（{她|他}的腳尖一直朝著山門，就是沒有往上走。）'],
          ['qing', '以前我老是覺得，要贏了才有臉回來這裡。結果上次輸了半招，師父還是把另外半截木劍給我了。所以不用急，我以後想回來，隨時都可以回來。'],
          ['qing', '木劍柄上的舊劍穗我解下來了，是當年師父替我繫的，這個我要帶在身邊。從今天起，我出劍就是為了雲來客棧！']] }],
  tie: [{ hint: '後院的鍛爐該換一座大的了', aff: 88, need: { stone: 40 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['tie', '少掌櫃，借我四十塊好石頭！後院那座小爐子施展不開，上回打菜刀的時候火星濺出來，我半邊眉毛差點被燒光了！該換一座大的啦！'],
    ['narr', '四十塊石頭一塊一塊砌上去，大家輪流幫忙，新爐子總算立起來了。點火以前，鐵兒從包袱裡拿出一副舊的皮護腕。皮已經硬了，上面有好幾塊被火燒焦的痕跡。'],
    ['tie', '這是我爹的護腕。打鐵的時候，手腕最吃力了。為了那把劍，他打了十幾年，打裂的每一把，都是戴著這副護腕敲的。'],
    ['narr', '鐵兒把護腕綁在自己手上，用牙齒咬住皮帶，使勁一扯，拉緊了。'],
    ['tie', '我爹這一輩子，都在打一把送不出去的劍。我不要跟他一樣。'],
    ['tie', '以後我打的東西，都要給天天見得到面的人用。鍋啊，鏟子啊，菜刀啊，還有大家的兵器！'],
    ['narr', '錘聲一下一下響起來，整間客棧都聽得見，卻沒有一個人去叫她停下來。']] }],
  xuan: [{ hint: '亂葬崗上還有一場沒做完的法事', aff: 88, need: { item: { lingzhi: 2 }, money: 200 }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['xuan', '那三天三夜，我只超度了一半。剩下的那一半，是我自己心裡還放不下的。'],
    ['xuan', '我想拿靈芝熬一鍋齋湯當供品，再買一些香燭紙錢。少掌櫃，你不怕半夜撞鬼吧？不怕的話就陪我走一趟。真有不長眼的湊過來，我這把拂塵甩得比你的腿還快。'],
    ['narr', '玄塵搖起那只舊鈴，在亂葬崗陪{她|他}撐過三天三夜的就是它。鈴聲在荒山上響了很久。等最後一張符燒成灰，風也停了。'],
    ['xuan', '好了。往後貧道再搖這只鈴，就只替活人祈福了。'], ['xuan', '……咳，少掌櫃，供品撤下來以後，應該可以吃吧？'], ['player', '可以。回去我替{妳|你}熱一熱。']] }],
  jinling: [{ hint: '想做一爐小時候沒吃夠的糖', aff: 88, need: { item: { sugar: 6, honey: 3 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['jinling', '{P}，今晚灶房借我用。不准問，你一問我就不做了。'],
    ['narr', '灶房裡甜得嗆鼻子。金鈴拿著一只舊模子，一個一個印過去，小糖人排滿了整張案板。'],
    ['jinling', '小時候偷吃一塊糖，就要被打三下手心。我那時候就發誓，長大以後要拿糖當飯吃。哼，今天想吃多少就有多少，結果才吃兩塊就膩了。'],
    ['jinling', '剩下的分給街上那些孩子，免得放著招螞蟻。模子我要留著。以後這種糖人，就是雲來客棧的招牌。']] }],
  shenyan: [{ hint: '第三副碗筷該擺上了', aff: 88, need: { item: { wine: 2 }, money: 200 }, reward: { aff: 5, attr: ['per', 20] }, lines: [
    ['shenyan', '少掌櫃，今晚替我留一張靠窗的桌子，擺三副碗筷，再放兩壺酒。'],
    ['narr', '沈硯對著兩個空位坐了很久。一個是{她|他}爹的，一個是阿墨的。{她|他}把那樁一直結不了的案子從頭說了一遍，連哪一天下過雨都沒有漏掉。'],
    ['shenyan', '這樁案子我不結了。要是結了案，他們就只剩下卷宗上的兩行字。'],
    ['shenyan', '腰牌我也不交回去了。以後我就查這條街上的事，看誰欠了誰一碗麵。']] }],
  ruyan: [{ hint: '想包下一個晚上，把那一折唱完', aff: 88, need: { money: 400 }, reward: { aff: 5, attr: ['art', 2] }, lines: [
    ['ruyan', '少掌櫃，借我四百文好不好？我想請鎮上的鑼鼓班子來，把客棧包下一個晚上，把當年那一折唱完。'],
    ['narr', '那一夜大堂不賣菜。鑼鼓一響，柳如煙醒木一拍，客人就都安靜下來。她清清嗓子，把當年慶雲班沒唱完的那一折，從頭唱到了尾。'],
    ['ruyan', '這一折，唱到最後了。師姊當年沒唱完的那一句，我今天也替她唱了。……隔了十二年，總算唱完了。'],
    ['ruyan', '這塊醒木跟著我走了好多地方，以後就放在雲來客棧啦。因為在這裡，我的書才說得完。']] }],
  aishan: [{ hint: '想替駝隊的兄弟們辦一場送別宴', aff: 88, need: { item: { lamb: 4, cumin: 4 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['aishan', '少掌櫃！領隊說大家都歇夠了，駝隊明天就往西走了。今晚我要烤一隻全羊，讓這幫小子走出三百里沙漠，還在流口水！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人滿手都是羊油，邊吃邊唱，唱到第三段的時候，全都跟著艾山的調子跑。'],
    ['aishan', '他們把頭駝的鈴留給我了。他們說，這只鈴掛在哪裡，哪裡就是我的家。'],
    ['aishan', '那就掛在灶房門口吧！']] }],
  baizhi: [{ hint: '師父沒配完的那張方子', aff: 88, need: { item: { ginseng: 2, lingzhi: 2 } }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['baizhi', '師父的針包夾層裡那半張方子，這陣子我試了好幾回，總覺得還缺兩味主藥。'],
    ['baizhi', '少掌櫃，缺的是哪兩味，我總算知道了。你陪我熬一鍋？'],
    ['narr', '你們一鍋一鍋地試，試到第七鍋，才熬出又清又溫的藥湯。第一碗，白芷朝著師父墳墓的方向灑在地上。第二碗，她自己端起來一口喝完。'],
    ['baizhi', '不苦。師父，這回一點都不苦。']] }],
  sunpo: [{ hint: '想再壓一塊新的茶餅', aff: 85, need: { item: { tea: 10 } }, reward: { aff: 5, attr: ['charm', 2] }, lines: [
    ['sunpo', '孩子，老茶餅掰得只剩一角，該壓一塊新的嘍。先別急著壓，你用這批新茶泡一壺來，給婆婆嚐嚐成色。'],
    ['narr', '孫婆婆壓茶的時候不說話。她兩隻手按在茶模上，按得又穩又用力，一點都不像七十歲的人。'],
    ['sunpo', '這一塊要放四十年才好喝。婆婆是喝不到了，到時候你替婆婆喝。要是敢泡淡了，婆婆就託夢來唸你。'],
    ['player', '好。到時候我一定泡得濃濃的，旁邊多擺一個杯子，第一杯先倒給婆婆。'],
    ['sunpo', '這話婆婆記住嘍。那一角老的，就擱在櫃檯上吧。客人聞到這個味道，就會想多坐一會兒。']] }],
  // —— 豪傑：託付＋試煉 ——
  jiu: [
    { hint: '月圓的晚上，她想擺一桌酒', aff: 80, need: { item: { lotus: 3, wine: 3 } }, reward: { aff: 4 }, lines: [
      ['jiu', '小掌櫃，今晚奴家要請哥哥喝酒。酒裡一定要泡雪蓮，牠從前最愛喝這個。'],
      ['narr', '胡九娘對著狐仙古林的方向擺了兩只杯子。她自己那一只喝完又倒，倒了又喝。另一只裡的酒倒得滿滿的，沒有人去動。'],
      ['jiu', '當年奴家把尾巴給了你們雲家的人，牠氣得好幾天不跟奴家說話。牠說，別的狐狸修一條尾巴要幾百年，哪有像奴家這樣說送就送的。'],
      ['jiu', '後來牠自己那一條怎麼也修不出來，奴家也沒回去看過牠。'], ['jiu', '等奴家終於肯回去勸牠，牠已經聽不進去了。當初要是早一點回去就好了。'], ['player', '今晚我陪妳坐著，坐到妳想上樓為止。']],
      // v220（作者 2026-12-27）：玄尾已經倒下的
      alt: [{ when: () => MQ26.beat('玄尾妖狐'), lines: [
        ['jiu', '小掌櫃，今晚奴家想給哥哥擺一杯酒。酒裡一定要泡雪蓮，牠從前最愛喝這個。'],
        ['narr', '胡九娘對著狐仙古林的方向擺了兩只杯子。她自己那一只喝完又倒，倒了又喝。另一只裡的酒倒得滿滿的，沒有人去動。'],
        ['jiu', '當年奴家把尾巴給了你們雲家的人，牠氣得好幾天不跟奴家說話。牠說，別的狐狸修一條尾巴要幾百年，哪有像奴家這樣說送就送的。'],
        ['jiu', '後來牠自己那一條怎麼也修不出來，奴家也沒回去看過牠。'], ['jiu', '等奴家終於肯回去勸牠，牠已經聽不進去了。當初要是早一點回去就好了。'], ['player', '今晚我陪妳坐著，坐到妳想上樓為止。']] }] },
    { hint: '青丘祭壇下的那一位，該去見一面了（打倒玄尾妖狐）', aff: 90, cond: () => MQ26.beat('玄尾妖狐'), reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '這天夜裡，胡九娘一個人坐在屋頂上。你爬上梯子的時候，她沒有回頭。'],
      ['jiu', '牠倒下去的時候，叫了奴家的小名。五百年了，沒有人那樣叫過。'],
      ['narr', '她把膝上那縷新長的白狐毛順過去，又逆著撥回來，來回撥了好幾遍，才抬起頭看你。'],
      ['jiu', '第九條尾巴，剛剛長出來的。以前奴家每次靜下來要修它，就會想到牠，想著想著，氣就散了。'],
      ['jiu', '喏，這縷毛分你，留著做個紀念。別弄丟了，更不准拿去塞枕頭。奴家修了五百年，就只長出這麼一點。'], ['player', '我一定收好。這樣，妳現在真的有九條尾巴了。'], ['jiu', '是呀。以後人家再喊九娘，奴家總算不用心虛了。']] }],
  haire: [
    { hint: '想替名冊上的人做一頓飯', aff: 80, need: { item: { fish: 6, shrimp: 4 } }, reward: { aff: 4 }, lines: [
      ['haire', '名冊上的人，都是我這三百年從海裡救起來的，大多已經不在了。我把他們救上來的時候，問他們想吃什麼，每個人都說，想喝一碗家裡的魚湯。'],
      ['narr', '你和海若煮了一大鍋魚蝦湯，盛成一碗一碗擺在後院，碗口冒著熱氣，對著東邊。'],
      ['haire', '湯要是涼了，我再拿去熱。燈我守了三百年，等人這種事，我已經很習慣了。'], ['player', '那我陪妳等，柴火我來添。']] },
    { hint: '客棧的名聲，要亮得讓海上都看得見（名聲 3500）', aff: 90, cond: () => G.rep >= 3500, reward: { aff: 6, attr: ['art', 3] }, lines: [
      ['haire', '{P}，今天有位漁家的老太太來住店。她說是聽著「雲來」的名聲一路找來的。'],
      ['haire', '她兒子的名字在我的冊子上，是我離開燈塔以前不久才記下來的。我把那一頁撕下來，給了她。'],
      ['haire', '他被救上來的時候撞傷了頭，只記得自己的名字，想不起家在哪裡，後來跟著往南的貨船走了。'],
      ['haire', '她把那張紙摺了又摺，收進懷裡。她說，人活著就夠了，她會自己去把兒子找回來。'],
      ['narr', '海若把名冊合上，放進了櫃檯的抽屜。'], ['haire', '名冊放在這裡就好，不用一直帶在身上了。'],
      ['haire', '以後要是有人問我燈塔在哪裡，我就叫他往桃溪走。這裡的燈整個晚上都亮著。']] }],
  mohui: [
    { hint: '鏡子的舊匣，在一個當鋪裡', aff: 80, need: { money: 800 }, reward: { aff: 4 }, lines: [
      ['mohui', '掌櫃的，我想贖一樣東西，要八百文。……本來是六百文。我多嘴，勸當鋪老闆要常常照鏡子。他照了以後嫌自己眼袋太重，又加了我兩百文。'],
      ['narr', '當鋪的夥計捧出一只舊鏡匣。莫回伸手接過來，手有點抖，接了兩次才接穩。'],
      ['mohui', '這是從前裝我的匣子。我來來回回走了那麼多趟，沒想到它就在這麼近的地方。']] },
    { hint: '等這間客棧，成為值得停下來的地方（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['charm', 3] }, lines: [
      ['narr', '那天打了烊，莫回站在天下名樓的匾額底下，把兩半鏡子缺口對缺口，合在了一起。'], ['mohui', '溫掌櫃的客棧，從前也是天下第一的名樓。我是在那裡裂開的，所以想在這裡把它合起來。'],
      ['mohui', '合起來以後，從前的事照不到了，以後的事也照不到了。'], ['player', '那現在還照得到什麼？'],
      ['mohui', '只照得出今天。……今天也好，今天店裡挺熱鬧的。'],
      ['mohui', '這樣就夠了。我不再回頭了。']] }],
  tiangu: [
    { hint: '她要熬一鍋不賣的紅豆沙', aff: 80, need: { item: { redbean: 8, sugar: 6 } }, reward: { aff: 4 }, lines: [
      ['tiangu', '這一鍋不賣，是我熬給自己看的。少掌櫃，你負責添柴，不准偷吃喔！要是鍋邊少了一勺，明天的碗全部歸你洗！'],
      ['narr', '甜姑守著那口鍋，從黃昏攪到半夜。右手痠了就換左手，勺子一次也沒有停過。'],
      ['tiangu', '我娘說過，紅豆要熬到「起沙」才算好，人也要熬到不會怕才行。她走了以後，我每次熬糖水都很怕，怕熬壞了也沒有人告訴我。……現在我不怕了。'],
      ['narr', '她舀起一勺，斜著一倒。豆沙順著勺子慢慢流下去，裡面一顆完整的豆子都找不到。'], ['tiangu', '你看，我一顆都沒有壓，全是它們自己裂開的！……這一鍋，我娘一定不會吐出來。']] },
    { hint: '讓她看看，這間客棧贏得了多少人（料理踢館勝 6 場）', aff: 90, cond: () => MQ26.duelWins() >= 6, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['tiangu', '已經贏六場了耶。我當初輸給你們的時候，還以為你們只是運氣好。'],
      ['tiangu', '本姑娘還等著看你們哪天輸一次，好笑上三天三夜呢！結果等來等去，你們家的灶越燒越旺。哼。'],
      ['narr', '甜姑把娘傳下來的那柄銅勺擦了又擦，掛在了客棧的灶台上。'],
      ['tiangu', '以後我只替雲來客棧起沙，這把勺子也不帶回渡口了。……笑什麼啦，我是說真的！']] }],
  hailao: [
    { hint: '破浪號要修，得花一筆錢', aff: 80, need: { stone: 60, money: 600 }, reward: { aff: 4 }, lines: [
      ['hailao', '少掌櫃，大副那老媽子又來信了，整整三頁紙！前兩頁都在嫌老子在岸上吃胖了，最後才說破浪號該大修了，壓艙石跟工錢的尾款都還缺！六十塊石料，六百文，算老子跟你借的！'],
      ['player', '好，借你。利息拿東海的鮮魚來抵。'],
      ['narr', '船修好的那天，海老大一個人在甲板上站到天黑。舵輪離他只有三步，他繞過去又繞回來，就是沒有伸手去握。'],
      ['hailao', '大副說，舵是老子的位子。可是七個弟兄沒有回來，這個舵，老子握不下去。']] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['hailao', '有三百隻了吧？老子數到一半就不數了。'],
      ['hailao', '跟你們出去打架，老子不用回頭看背後。我還以為，這輩子不會再有這種感覺了。'],
      ['narr', '海老大從船廠扛回一具舊舵輪，是破浪號大修的時候換下來的。舵輪咚一聲立在客棧後院，{季:青苗剛種下的小蔥全都震歪了|青苗剛種下的小蔥全都震歪了|青苗剛種下的小蔥全都震歪了|屋簷上的雪被震下來一大片}。'],
      ['hailao', '這個舵空了這麼久，現在老子肯握了。船在不在海上，都不要緊。'], ['player', '那，左滿舵？'], ['hailao', '哈哈哈！好！左滿舵！']] }],
  zhongwan: [
    { hint: '她想泡一壺桂花茶', aff: 80, need: { item: { tea: 8, osmanthus: 4 } }, reward: { aff: 4 }, lines: [
      ['zhongwan', '天闕上沒有四季，也沒有茶。以前過路的仙鶴老是說「品茗」，我還以為茶葉是放在嘴裡嚼的。我替仙人報了那麼久的更，卻連他們愛喝什麼都不知道。'],
      ['narr', '你泡了一壺桂花茶。鍾晚先倒了一杯，放在對面的空位上，才捧起自己那一杯。她喝一口就停一下，喝到杯底只剩幾朵桂花。'],
      ['zhongwan', '原來桂花這麼香。……對面那杯是倒給仙人的。我知道他們搬走了，這個習慣還是改不掉。少掌櫃不用收，等它涼了，我自己倒掉。'],
      ['player', '留著吧，不用倒。等桂花再開的時候，我早一點泡給妳喝，他們的也算進去，一樣泡兩杯。']] },
    { hint: '等客棧蓋到雲上（客棧 6 級）', aff: 90, cond: () => G.innLevel >= 6, reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '這天半夜，鍾晚提著她那口小鐘，爬上雲來仙樓的頂樓，敲了十二下。'],
      ['zhongwan', '以前在天闕報更的時候，我都敲得很輕，怕吵醒仙人。其實那裡根本沒有人在聽。'],
      ['zhongwan', '今晚這十二下，我敲得很用力。樓下有人在睡覺，街上有人在趕路，他們聽得見。'], ['player', '明天一早，一定有人來問我，昨晚是誰在敲鐘。'], ['zhongwan', '你就說，是鍾晚敲的。她是雲來客棧的更夫，就住在這裡。'],
      ['narr', '敲完最後一下，鍾晚解下掛鐘的紅繩，剪下一截，打了一個結。'],   // v159：專屬道具改成鐘繩
      ['zhongwan', '這段鐘繩，請少掌櫃替我收著。等真的走到除夕那天，我們一起敲最後一更。敲完以後，我想留下來，看看明天。']] }],
  // —— 傳說：託付＋試煉＋境界 ——
  yan: [
    { hint: '他想請一個人喝茶，也喝酒', aff: 80, need: { item: { wine: 5, tea: 5 } }, reward: { aff: 4 }, lines: [
      ['yan', '我要五罈酒和五斤茶。……別露出那副肉痛的表情，大不了從我的月俸裡扣。我好像從來沒領過月俸？那就先欠著。師弟愛喝茶，我愛喝酒，三百年前就說好的，一人請一回。'],
      ['narr', '劍無歸朝著劍冢的方向擺了一桌。五罈酒他都喝了，茶一口沒動。'],
      ['yan', '茶是他的。他不來就放到涼。']] },
    { hint: '把兩樁舊債了結（打倒殭屍王、玄尾妖狐）', aff: 88, cond: () => MQ26.beat('殭屍王') && MQ26.beat('玄尾妖狐'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['yan', '將軍墳裡的那一位，還有青丘底下的那一位，當年都跟青冥劍派交過手。'],
      ['yan', '我替師門把這兩筆帳了結了。……以前的恩怨就算了，讓他們好好睡吧。'],
      ['narr', '那一夜，他一直在擦劍，擦到燈油都燒完了。']] },
    { hint: '等他的劍，重新回到當年的高度（武力練到上限的九成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yan', 'wu', 0.9), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '後院一道劍光沖上天，月亮看起來像被切成了兩半。過了幾口氣的工夫，兩半才又合在一起。'],
      ['yan', '三百年前，我的劍就停在這裡，停在師弟替我擋下那一劍的地方。'],
      ['yan', '今晚，它終於又往前走了一寸。'],
      ['yan', '往後，第二只茶杯我每天都會倒滿。他要是看得見，就知道我過得還不錯。']] }],
  yaoguang: [
    { hint: '她想嚐一嚐人間最貴的一鍋湯', aff: 80, need: { item: { lingzhi: 3, goldcarp: 2 } }, reward: { aff: 4 }, lines: [
      ['yaoguang', '小冊子上寫著「酸甜苦辣鹹鮮」，我還以為「鮮」就是在魚湯裡多撒兩把鹽呀。阿蓮笑得扶著灶台，說真正的「鮮」要用最好的料，花心思慢慢熬，才嚐得出來。'],
      ['narr', '瑤光喝了一口參魚湯，捧著碗，半天沒有喝第二口。'],
      ['yaoguang', '好溫潤的味道。……可是我心裡還壓著另一種。我不知道它叫什麼，只知道比「等」還要重一點。']] },
    { hint: '讓劍冢裡的那一縷劍意安息（打倒無名劍魄）', aff: 88, cond: () => MQ26.beat('無名劍魄'), reward: { aff: 5, attr: ['ling', 30] }, lines: [
      ['yaoguang', '劍冢裡那道劍魄，三百年了，每天夜裡都對著我的星位出一劍。'],
      ['yaoguang', '它傷不到我的。它只是想問天一句「為什麼」。'],
      ['yaoguang', '我也不知道呀。我接住它最後一劍，跟它說可以休息了。'],
      ['narr', '瑤光仰著頭看星星，看到脖子都痠了。其中有一顆，比以前亮了一點。']] },
    { hint: '等她的星術，照得見人間（靈力練到上限的九成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yaoguang', 'ling', 0.9), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '那一夜滿天的星都低了下來，一顆一顆，就掛在客棧的屋簷上。'],
      ['yaoguang', '我知道了。壓在心裡、比「等」還重的那種滋味，是有名字的。'],
      ['yaoguang', '叫「捨不得」。'],
      ['yaoguang', '一想到會跟這裡分開，胸口就悶悶的。那六種味道裡，沒有它呀。'],
      ['yaoguang', '我把它寫成一張籤，放在匣子最裡面了。你不准偷看喔。']] }],
  xiefu: [
    { hint: '它想替自己換一副灶台', aff: 80, need: { stone: 80, money: 800 }, reward: { aff: 4 }, lines: [
      ['xiefu', '這裡的灶台，高度跟主人當年用的一樣。可是，謝夫比主人高三寸。腰部負荷：偏高。如果謝夫是血肉做的，二百九十七年下來，腰骨應該已經報廢四次。'],
      ['narr', '謝夫花了三天，用石塊把灶台墊高了三寸。從那天起，它做菜再也不用彎著腰了。'],
      ['xiefu', '這是謝夫第一次，替自己做一件東西。']] },
    { hint: '歸墟的那一位，吃掉過偃師的船（打倒玄溟巨鰲）', aff: 88, cond: () => MQ26.beat('玄溟巨鰲'), reward: { aff: 5, attr: ['cook', 2] }, lines: [
      ['xiefu', '主人最後一次出海，是去找一種食材。那艘船，被歸墟的巨鰲吞掉了。主人，沒有回來。'],
      ['xiefu', '謝夫不恨那隻巨鰲。機關不會恨。'], ['player', '那你想他嗎？'],
      ['narr', '謝夫沒有回答。它在灶前站了一整夜，灶裡沒有點火，鍋裡也什麼都沒有煮。']] },
    { hint: '等它的手藝，超過造它的人（廚藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('xiefu', 'cook', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '這天晚上，謝夫端出一道菜，大家都沒有見過。這道菜在菜譜上找不到，在偃師的手札裡也找不到。'],
      ['xiefu', '這一道，是真正的「第一千零一道」。'],
      ['xiefu', '前面一千道，是主人教的。上回那塊煎焦的蛋餅，只是練習。這一道，謝夫把雲來客棧一年四季的味道，都放進去了。是謝夫自己想做，做給你們吃的。'],
      ['xiefu', '阿蓮主廚試吃以後，安靜了十口氣的時間。評語：「勉強合格」。之後又多夾三筷子。謝夫的心核溫度，偏高。主人的手札裡說，這叫「高興」。']] }],
  lubu: [
    { hint: '赤兔挑嘴，他想辦一桌像樣的', aff: 80, need: { item: { beef: 6, wine: 6 } }, reward: { aff: 4 }, lines: [
      ['lubu', '少掌櫃，替吾擺一桌牛肉，再上好酒！赤兔最近嘴刁得很，只會偷啃青苗的白菜，馬槽裡的乾草一口都不碰！不是吾嘴饞，吾是要吃給牠看！牠看吾吃得這麼痛快，自己就會想吃草了！'],
      ['narr', '呂布對著馬廄一個人吃了半夜。赤兔低頭聞了聞草料，鼻子噴了口氣，又把頭轉開了。'],
      ['player', '（草沒有問題。牠大概看得出來，呂布心裡還有事情沒放下。）'],
      ['lubu', '……哼。隨汝。']] },
    { hint: '把鏡淵裡的那個「自己」打倒（打倒千悔魘）', aff: 88, cond: () => MQ26.beat('千悔魘'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['lubu', '鏡子裡那個東西，學吾學得還真像。連吾在白門樓上回頭看的那一眼，它都學去了。'],
      ['lubu', '吾一戟就把它劈了。吾後悔的事，吾自己記著，用不著別人替吾記！'],
      ['narr', '那天夜裡，馬廄裡傳來嚼草的聲音。赤兔終於肯吃草了。']] },
    { hint: '等他成為真正天下無雙的——跑堂（武力練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('lubu', 'wu', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '呂布一手托著八個盤子，一手牽著赤兔，從大堂這頭走到那頭，湯一滴也沒有灑，桌子一張也沒有倒。角落裡本來有個夥計扛著木板，等著修桌子，這下又把木板扛回去了。'],
      ['lubu', '看見沒有？天下無雙！'],
      ['lubu', '……赤兔，鞍吾擦過了，順手而已。往後汝想去哪裡，就叫吾一聲。'],
      ['narr', '赤兔打了個響鼻，用頭頂了他一下。']] }],
  guqu: [
    { hint: '一根配得上那把琵琶的弦，不便宜', aff: 80, need: { money: 1500 }, reward: { aff: 4 }, lines: [
      ['guqu', '打了結的弦，撐不了多久。要換新的不難，難的是找到一根配得上第九疊的弦。'],
      ['narr', '一千五百文，你一枚一枚數出去，換回一根冰蠶絲。顧曲接過去只看了一眼，就收進了袖子裡。'],
      ['guqu', '……少掌櫃，請不要這樣盯著我的袖口，我沒有要私吞。只是現在還不到換的時候。'],
      ['guqu', '新弦的聲音太亮了，我的手指還跟不上。舊的我再打一個結，還能撐一陣子。等我配得上它再換。']] },
    { hint: '讓天闕的雷聲安靜下來（打倒雷閣舊主）', aff: 88, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.bellsoul), reward: { aff: 5, attr: ['art', 3] }, lines: [
      ['guqu', '雷閣舊主在天闕打了多久的雷，我的曲子就被蓋住了多久。'],
      ['guqu', '現在雷停了。天闕這麼安靜……我倒不知道該彈什麼了。'],
      ['player', '那就先不彈。難得沒有雷聲，我陪你坐著聽一會兒。']] },
    { hint: '等他的手指什麼音都彈得出來（才藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('guqu', 'art', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '顧曲把打了結的舊弦換下，接上冰蠶絲。他試彈了一聲，整條街的燈都跟著晃了一下。'], ['guqu', '……手指總算跟得上它了。這根弦，在我袖子裡放了好久。'],
      ['guqu', '換好以後的第一個音，是為這間客棧彈的。'],
      ['guqu', '聽不懂音律沒關係。只要肯坐著聽完，不要在最高音的時候「咔嚓」嗑瓜子，就是我的知音了。'], ['player', '好，以後你一彈到最高音，我就叫大家先把瓜子放下。']] }],
};
// 接到各位的專屬支線後面。慧明、血手的支線在 story-03 才登記，那邊補完再叫一次（接過的不會重複接）
MQ26.addSteps = () => { for (const id in MQ26_STEPS) { const q = MATE_QUESTS[id]; if (q && !q._v26) { q._v26 = true; q.steps.push(...MQ26_STEPS[id]); } } };
MQ26.addSteps();

// ============================================================
//  共同支線：ENSEMBLES[id] = { name, cast, teaser, desc, main?, steps: [{ hint, aff, need, cond, field, lines, reward }], bonus }
//  ・夜裡找任何一位參與的夥伴閒聊就會往下走（全員都要在客棧、好感都要到）
//  ・field：{ area, text }——其中兩位（客棧三級前只能帶一位）一起夜探那個地方、打贏一場，才算數
//  ・完成後的「默契」：有兩位以上同在一隊（夜探／比武）時戰鬥能力 +6%；全員當天都有上工時各自的經營能力 +3%
// ============================================================
const ENSEMBLES = {
  e1: { name: '三口灶', cast: ['lian', 'jinling', 'aishan'], teaser: '灶房裡三個人為了一鍋湯吵了起來。', desc: '御廚世家的刀工、酒樓少東的排場、駝隊廚子的炭火，三種脾氣擠在一間灶房裡。',
    steps: [
      { hint: '灶房裡的爭吵', aff: 45, lines: [
        ['jinling', '這湯太淡了！金鼎樓的湯，一口就得讓人記住。'], ['lian', '湯做得淡，是因為要讓人喝到最後一口都不、不覺得膩呀……'], ['aishan', '你們兩個都錯啦！湯就該大塊肉、大把香料！'],
        ['narr', '三個人一人端著一鍋湯，鍋沿碰著鍋沿，誰也不肯讓誰。'], ['player', '那就三鍋都端上桌，客人說哪鍋好就哪鍋。'], ['narr', '結果客人把三鍋湯倒在一塊喝了，喝完把嘴一抹：「這才對。」三個人你看我，我看你。']] },
      { hint: '三個人想合做一道菜', aff: 60, need: { item: { lamb: 3, tofu: 4, sugar: 3 } }, lines: [
        ['lian', '我來切。豆腐要切成細絲，才吸得飽湯汁。'], ['aishan', '羊肉交給我！先烤再燉，香氣才鎖得住！'], ['jinling', '最後的收汁我來。……哼，別誤會，我只是不想看你們糟蹋食材。'],
        ['narr', '三個人試了一鍋又一鍋，砸了七鍋湯。第八鍋端出來的時候，他們各自拿了一只碗，誰也顧不上說話。'],
        ['narr', '碗才剛見底，金鈴頭一個又把碗伸了出去。另外兩個人笑出聲來，她瞪了他們一眼，碗還是沒有收回來。']], reward: { rep: 40 } },
      { hint: '讓這道菜在踢館的檯面上亮相（料理踢館勝 3 場）', aff: 72, cond: () => MQ26.duelWins() >= 3 && Object.keys(G.duelResults).some(m => G.duelResults[m] === 'win' && !(typeof ARENA_MONTHS !== 'undefined' && ARENA_MONTHS.includes(+m)) && SD(+m, (G.duelDays || {})[m] || 1) > Ens.st('e1').day), lines: [
        ['narr', '料理踢館的那天，評審把這道菜吃得乾乾淨淨，放下了筷子。三個人在灶房那頭憋著氣，這時才一起鬆了一口氣。'], ['jinling', '我就說收汁要聽我的。'], ['aishan', '是炭火的功勞！'], ['lian', '……三口灶都有功勞呀。'],
        ['narr', '從那天起，雲來客棧的灶房多了一條規矩，湯要三個人都嚐過了，才准出鍋。']], reward: { rep: 80, money: 300 } }] },
  e2: { name: '最後一趟鏢路', cast: ['shan', 'qing', 'moyu'], teaser: '有人託了一趟鏢，送貨的路得穿過荒山。', desc: '老鏢師、年輕劍客和山裡的獵戶，一個認路，一個開路，一個走在最後面。',
    steps: [
      { hint: '一封寄到客棧的託鏢信', aff: 45, lines: [
        ['shan', '這信……是俺從前的東家寫的。十一年前俺們最後那趟鏢，有一只箱子，到現在還埋在荒山的半路上。'], ['qing', '那還等什麼？走啊！'], ['moyu', '……荒山我熟。夜裡走山路，要聽我的。'],
        ['shan', '……俺本來想一個人去的。'], ['qing', '鐵山大哥，就{你}這句話，罰酒！']] },
      { hint: '三個人一起走一趟荒山古墓（夜探並打贏一場）', aff: 58, field: { area: 'tomb', text: '鐵山、蘇嵐、墨羽之中的兩位同隊，到荒山古墓打贏一場' }, lines: [
        ['narr', '今天一早還沒開門，三個人又上了一趟荒山。他們扒開亂石堆，鏢箱還在，只是封條上的字已經被雨水泡糊了。'], ['moyu', '有東西跟著我們。三個，不，四個。'], ['qing', '我左邊兩個！'], ['shan', '後面交給俺！'],
        ['narr', '打完了，三個人靠著鏢箱坐下來，喘了一陣，才發覺背上全是汗，衣裳都黏在箱板上了。']], reward: { rep: 40 } },
      { hint: '把鏢送到', aff: 70, need: { money: 200 }, lines: [
        ['narr', '收鏢的是個十一歲的小姑娘，躲在她娘身後，露出半張臉。箱子撬開，裡頭只有一雙小小的虎頭鞋。'], ['shan', '……十一年了。東家信上說，這雙鞋是他當年要給閨女的滿月禮，一欠就欠到現在。'],
        ['narr', '小姑娘把鞋子放在手掌上比了比，還沒有她的手掌大。她噗哧一笑，把鞋子抱在懷裡，不肯放手了。'], ['qing', '這趟的路費我們會還給少掌櫃的！就當是雲來鏢局開張！'], ['moyu', '……下次還要走鏢的話，叫我一聲。'],
        ['narr', '鐵山把那面破鏢旗重新縫好了。這一回，旗下站著三個人。']], reward: { rep: 90 } }] },
  e3: { name: '月下三盞茶', cast: ['jiu', 'sunpo', 'baizhi'], teaser: '後院的老桃樹下，夜裡多了一張茶桌。', desc: '五百歲的狐狸、七十歲的婆婆和二十四歲的大夫，三個人各自在等一個人。',
    steps: [
      { hint: '夜裡的茶桌', aff: 45, lines: [
        ['sunpo', '九娘啊，妳這茶泡得太急。茶跟人一樣，要等。'], ['jiu', '呵，婆婆，奴家活了五百年，還不懂得等？'], ['baizhi', '我師父說過，等人也得吃飯睡覺。妳把自己等得不成人樣，那個人就算回來了，也認不出妳。'],
        ['narr', '三個人就著三盞茶，一直坐到了深夜。']] },
      { hint: '想配一帖安神的茶方', aff: 60, need: { item: { tea: 6, lingzhi: 1, honey: 2 } }, lines: [
        ['baizhi', '婆婆夜裡睡不好，九娘是不肯睡。我想配一帖安神的茶，兩個都得喝。'], ['jiu', '加一點狐仙古林的露水。別問奴家怎麼採的。'], ['sunpo', '再壓上放了三年的陳皮。年輕人別嫌苦，苦完就回甘嘍。'],
        ['narr', '那一壺茶，客棧裡人人都分到了一杯。那天晚上，大堂的燈熄得特別早，沒多久，樓上就傳來一片打呼聲。']], reward: { rep: 40 } },
      { hint: '秋天的晴夜，三個人一起賞月（秋天）', aff: 72, cond: () => State.season() === 2 && G.weather === 'sunny', lines: [
        ['narr', '那一夜的月亮特別大，連屋瓦都照白了。三個人並排坐在屋頂上，誰也沒有先開口，光顧著看月亮。'], ['sunpo', '婆婆等的那個人，不會回來嘍。倒是把妳們兩個等來了。'], ['jiu', '……哼，說得好像奴家會哭一樣。'], ['baizhi', '九娘姊，妳的尾巴露出來了。'],
        ['narr', '她們三個說好了，月下喝三盞茶，就是以後每年中秋的規矩。']], reward: { rep: 90 } }] },
  e4: { name: '戲台上下', cast: ['ruyan', 'hongxiao', 'xiaoqi'], teaser: '說書的、跳舞的、耍雜技的，誰該排第一個上台？', desc: '一個靠一張嘴，一個靠一雙舞鞋，一個靠一串銅板。戲台只有一個，三個人的脾氣卻都不小。',
    steps: [
      { hint: '誰壓軸', aff: 45, cond: () => G.innLevel >= 4, lines: [
        ['hongxiao', '壓軸當然是舞。客人看完舞，才肯掏賞錢。'], ['ruyan', '壓軸應該是說書。要是沒有那句「且聽下回分解」，客人明天怎麼會再來？'], ['xiaoqi', '那、那我可以開場嗎？我接碗不會掉的！'],
        ['narr', '兩個大人同時轉過頭：「{你}排中間！」']] },
      { hint: '三個人要排一齣新戲，得花錢準備戲服和道具', aff: 60, need: { money: 500 }, lines: [
        ['ruyan', '我說故事，紅綃跳故事裡的人，小七……小七演那隻偷桃的猴子。'], ['xiaoqi', '為什麼我是猴子！'], ['hongxiao', '猴子討喜。少囉嗦，把這身行頭穿上。'],
        ['narr', '排練的那幾天，後院摔破了十一只碗。陸小七說是猴子摔的。']], reward: { rep: 40 } },
      { hint: '在節慶的日子登台（任何一個節日當天）', aff: 72, cond: () => !!State.festival(), lines: [
        ['narr', '醒木一拍，紅裙一旋，一串銅板飛上了半空。'], ['narr', '台下有人夾著一塊肉，看得忘了往嘴裡送。路過的行商也擠在門口，貨擔都沒放下，捨不得走。'], ['ruyan', '欲知後事如何——'], ['hongxiao', '——明晚再來。'], ['xiaoqi', '記得帶賞錢！'],
        ['narr', '從那天起，三個人不吵誰壓軸了，改吵謝幕時誰站中間。']], reward: { rep: 100, money: 300 } }] },
  e5: { name: '一畝三分地', cast: ['miao', 'laohuai', 'aniu', 'qiushui'], teaser: '後院角落那塊荒地，有人想把它種起來。', desc: '種田的、種樹的、挑擔的和打魚的，四個人要一起把一塊死掉的地救活。',
    steps: [
      { hint: '後院的荒地', aff: 40, lines: [
        ['miao', '吶，這塊地種什麼死什麼，因為土是酸的啦。'], ['laohuai', '土酸，不礙事。老漢接過的那些樹，根都往酸土裡扎。'], ['aniu', '俺去河邊挑淤泥！一天二十擔！'], ['qiushui', '我知道哪段河的泥最肥。{你}跟著我的船走。'],
        ['narr', '四個人蹲在地頭，腦袋湊成一圈，拿樹枝在土上畫過來畫過去。']] },
      { hint: '種地要有肥料、石頭和種子', aff: 55, need: { stone: 30, item: { fish: 5, veg: 6 } }, lines: [
        ['narr', '魚骨做成了肥料，石頭壘成了田埂，河泥也翻了三遍。阿牛的肩膀都磨掉了一層皮。'], ['laohuai', '{你}慢點挑，地又不會跑。'], ['aniu', '俺不累！'], ['miao', '……你們看。'],
        ['narr', '翻開的土裡鑽出了一條蚯蚓。四個人圍成一圈，看著牠從這塊土拱進那塊土。'], ['miao', '有蚯蚓肯住進來，這塊地就活過來了喔！']], reward: { rep: 30 } },
      { hint: '等到第一次收成（客棧 3 級、春夏兩季）', aff: 68, cond: () => G.innLevel >= 3 && State.season() <= 1, lines: [
        ['narr', '那塊地長出來的第一批菜，比別處的都小。'], ['miao', '可是吃起來好甜喔。'], ['qiushui', '跟河水一樣甜。'], ['laohuai', '明年老漢要在地頭接一棵桃樹。'], ['aniu', '俺娘說，自己種的菜吃了不生病！'],
        ['narr', '那一頓，四個人把整塊地的收成都吃光了，你一片葉子都沒搶到。']], reward: { rep: 80, items: { peach: 4, veg: 10 } } }] },
  e6: { name: '絕頂之約', cast: ['yan', 'yaoguang', 'lubu'], teaser: '三個不該出現在同一間客棧的人，約了一場架。', desc: '劍仙、謫仙、戰神，個個天下第一，從來沒有人敢陪他們喝酒。',
    steps: [
      { hint: '大堂裡的三張桌子', aff: 50, lines: [
        ['lubu', '那個白頭髮的！聽說{你}的劍很快？'], ['yan', '比{你}端盤子快一點。'], ['yaoguang', '兩位要動手的話，先把帳結了好不好？星象說，今晚會打破十七只碗。'],
        ['narr', '三個人各佔一張桌子。滿大堂的客人喝湯，沒有一個敢出聲。'], ['player', '要打去山上打，別在店裡打。']] },
      { hint: '三個人一起去一趟孤峰劍冢（夜探並打贏一場）', aff: 65, field: { area: 'sword', text: '劍無歸、瑤光、呂布之中的兩位同隊，到孤峰劍冢打贏一場' }, lines: [
        ['narr', '從孤峰劍冢回來以後，呂布嚷著沒打過癮，三個人又自己上了一次山。那一夜打成什麼樣子，沒有人看清楚，只見山頂的雲被劈開了三次，又合上了三次。'], ['lubu', '哈哈哈哈！痛快！'], ['yan', '{你}的戟比傳聞裡的還重。'], ['yaoguang', '兩位都沒有贏喔。贏的是我，我一只碗都沒有打破。'],
        ['narr', '回客棧的路上，三個人頭一回走成了一排。']], reward: { rep: 100 } },
      { hint: '打完架，該喝酒了', aff: 80, need: { item: { wine: 9 } }, lines: [
        ['narr', '那天晚上，三個人喝了九罈酒。喝到第七罈，呂布說起了赤兔的事。喝到第八罈，劍無歸說出了師弟的名字。'], ['yaoguang', '我沒有醉。星星本來就會轉。'], ['lubu', '白頭髮的，下回再打！'], ['yan', '……下回改喝茶。'],
        ['narr', '隔天，三個天下第一都沒起床。呂布跑堂的活，只好由阿蓮一個人扛下來。']], reward: { rep: 150 } }] },
  m1: { name: '守脈三人', main: 'x2', cast: ['tie', 'xuan', 'miao'], get teaser() { return Ens.sagaOn('x2') ? '仙脈光靠釘子鎮不住，還得有人守著。' : '打鐵的、修道的、種田的，這三個人湊在一起能聊什麼？'; }, desc: '主線「仙脈暴走」熔岩深淵那一段的一部分。打鐵的懂石頭，修道的懂靈氣，種田的懂泥土。三個人合在一起，才看得懂地底下的那條仙脈。',
    steps: [
      // v202：熔岩石魔已經倒下、釘子已經插回去以後才演到的，換一種說法
      { hint: '仙脈的事三個人各懂一部分', aff: 45, cond: () => Ens.sagaOn('x2'), get lines() { const fixed = Story.boss('lavagolem'); return [
        ['tie', fixed ? '礦坑最底下的那根釘子，不是都插回去了嗎？可是我今天又去敲了一圈，那邊的石頭聲音還是不對，聽起來裡面是空的。' : '後山礦坑啊，越往有火的那一層走，石頭敲起來越不對勁，裡頭像是空的。'], ['xuan', '石頭是實心的，空掉的是裡頭的氣。仙脈的氣被抽走了。'], ['miao', '難怪喔，後山的桃樹這兩年開花開得一年比一年晚。'],
        ['narr', fixed ? '三個人把各自知道的事都攤在桌上，你一筆我一筆，拼出了一張誰也沒見過的圖。釘子雖然插回去了，可是圖上最不對勁的地方，還是礦坑最底下的熔岩深淵。' : '三個人把各自知道的事攤在桌上，你一筆我一筆，拼出了一張誰也沒見過的圖。最不對勁的地方，就在礦坑最底下的熔岩深淵。']]; } },
      { hint: '熔岩深淵安靜下來以後，三個人一起下一趟後山礦坑（夜探並打贏一場）', aff: 58, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.lavagolem), field: { area: 'quarry', text: '熔岩深淵安靜下來以後，姜鐵兒、玄塵、青苗之中的兩位同隊，到後山礦坑打贏一場' }, lines: [
        ['narr', '往下的路清乾淨以後，三個人一起走到了礦坑最底下。熔岩深淵裡，那根刻著「地火」的石柱從柱腳亮起，一路亮到了頂。'], ['xuan', '就是這裡！這根鎮脈釘底下，是仙脈分出來的一處「脈眼」。'], ['tie', '石頭由我來墊穩，符就由{你}來補，至於苗丫頭妳……'], ['miao', '我有桃核！把它埋在釘子腳下。土裡有了根，仙脈的氣就不會跑掉了。'],
        ['narr', '符補好了，石頭墊穩了，桃核也埋進了土裡。腳底下悶悶地震了一下，地底那股繃緊的勁鬆開了，石縫裡的沙子簌簌往下掉。']], reward: { rep: 60 } },
      { hint: '守脈要用的東西', aff: 70, need: { stone: 50, item: { lingzhi: 2, peach: 3 } }, lines: [
        ['narr', '三個人把東西帶了下去。那根釘子比上一次亮，不點燈也照得見彼此的臉。'], ['tie', '成了！這根釘子以後不用我們再補，它自己就能站得穩了！'], ['xuan', '這麼多年來，大概沒有人像這樣守過仙脈。'], ['miao', '那當然啦。別家客棧，誰會讓打鐵的、修道的、種田的坐同一桌呀？'],
        ['narr', '（「仙脈暴走」：熔岩深淵的脈眼以後有人守著了）']], reward: { rep: 120 } }] },
  m2: { name: '兩張帖子之間', main: 'x1', cast: ['mo', 'shenyan', 'ruyan'], get teaser() { return Ens.sagaOn('x1') ? '仙盟和玄冥宗各說各的道理，所以有三個人決定自己去查清楚。' : '看帳的、辦案的、說書的，三個人都愛追根究柢。'; }, desc: '主線「仙魔之約」的旁支。一個會看帳，一個會查案，一個會聽人說話。兩邊的人不肯說出來的事，就由他們三個人自己去找出來。',
    steps: [
      { hint: '帳、案、話', aff: 45, cond: () => Ens.sagaOn('x1'), lines: [
        ['mo', '在下查了仙盟二十多年前的舊帳。買進來的靈石，數目對不起來，少掉的那些不知道去了哪裡。'], ['shenyan', '二十多年前，玄冥宗有十一個人在桃溪附近失蹤了。舊案卷我翻遍了，從頭到尾都沒有人來報過案。'], ['ruyan', '南來北往的說書人，張口就是「仙魔不兩立」。最老的那個版本，可不是這樣講的。'],
        ['narr', '三個人對看了一眼。看來仙盟和玄冥宗除了檯面上爭的那些，底下還藏著別的事。']] },
      { hint: '打聽消息要花錢', aff: 58, need: { money: 600 }, lines: [
        ['narr', '白墨抄回來一本帳，沈硯帶回來一疊口供，柳如煙記下了十七個版本的同一個故事。'], ['mo', '少掉的靈石，全埋進了仙脈裡。仙盟嘴上說要封住仙脈，其實在二十年之約以前，一直在用靈石「餵」它。'], ['shenyan', '失蹤的那十一個人，是自己走進仙脈裡的。立約以前，玄冥宗一直是拿自己人的命去換時間。'], ['ruyan', '在最老的那個版本裡，仙和魔本來是同一個師門，不過那是好多代以前的事了。他們分家的那一天，就在一間客棧裡。'],
        ['narr', '三個人都沒有說出那間客棧的名字，不過心裡都知道，就是他們現在坐著的這一間。']], reward: { rep: 60 } },
      { hint: '把查到的事，當面告訴那兩個人（聽過兩邊的私心之後）', aff: 70, cond: () => !!(Story.f('sxXian2') && Story.f('sxMo2')) && Story.dayAfter('sxPrivDay') && !Story.f('sagaFinale'), lines: [
        ['narr', '衛清商和殷照夜頭一回坐在同一張桌子的同一側，把桌上的三樣東西，一樣一樣看完了。'], ['shenyan', '我辦案只認一個道理。兩邊都沒說實話的時候，真相通常就在中間。'], ['mo', '這筆帳在下替兩位算過了。兩個舊法子，當年都撐不過幾年。二十年前兩邊會去找雲來子立約，也是因為沒有別的辦法。'],
        ['narr', '衛清商沒有反駁。殷照夜把那疊口供翻回第一頁，又看了一遍。'],
        ['mo', '等到臘月初八二十年之約一滿，兩位手上能用的，還是只有這兩個舊法子。'], ['ruyan', '這故事的下文怎麼寫，就看臘月初八那一天了。……我會把它說成一個好故事的。'],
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
    if (rw.money) { G.money += rw.money; got.push(`${U.n(rw.money)} 文`); }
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
    const r = typeof Explore !== 'undefined' && Explore.run, party = (r && r.party) || null; if (!party) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.filter(x => party.includes(x)).length >= 2) k += 0.06;
    return k;
  },
  workK(id) {
    if (!G || !G.ens) return 1;
    let k = 1; for (const e in ENSEMBLES) if (Ens.done(e) && ENSEMBLES[e].cast.includes(id) && ENSEMBLES[e].cast.every(x => State.available(x) && G.companions[x].job && G.companions[x].job !== 'rest')) k += 0.03;
    return k;
  },
  nm(id) { return G.companions[id] ? State.name(id) : '？？'; },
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
      if (slp) { el.insertAdjacentHTML('beforeend', Mark42.star('moon')); el.title = `${State.name(id0)}現在還在睡，${Life.hh(Life.of(id0).sleep[1])} 才會醒`; return; }
      el.insertAdjacentHTML('beforeend', Mark42.star('ens')); el.title = `共同支線「${ENSEMBLES[k].name}」`;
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
});

;
// ===== [v27quests.js] 專屬支線中段要辦的任務 =====
// ============================================================
//  v27 專屬支線變成真正的「任務」
//  原本很多步驟只看好感度；現在每位夥伴的支線中段都有要去辦的事：
//    hunt  帶他一起夜探，打倒指定種類的妖物 n 隻
//    area  帶他去指定的地方，打贏 n 場
//    visit 帶他一起去夜市／河畔 n 趟（那裡沒有妖物）。v218：走到那一層才算一趟，每一趟演一小段（MQ27_TRIPS）；floor 是要走到的那一層，沒寫就是第一層，每一趟不同層就寫成陣列（MQTask.floorOf）
//    work  讓他上工 n 天
//    sell  客棧賣出指定菜系／菜類的菜 n 道
//    serve 客棧招待 n 位客人
//    talk  夜裡去找另一位夥伴問一問
//  辦妥之後，夜裡再找本人聊，劇情才會往下走。進度記在 G.mqT[id] = { i: 第幾步, c: 累計 }
// ============================================================
const MQ27_TAG = { undead: '亡者', spirit: '鬼魅精怪', beast: '野獸', stone: '石怪機關', plant: '草木精', fire: '火屬' };
// MQ27_TASKS[id][第幾步（0 起算）] = { type, n, text, … }
const MQ27_TASKS = {
  lian:     { 2: { type: 'sell', cu: '家常', n: 50, text: '她想讓客人多吃吃林家的家常味，順便把刀工練回來' }, 3: { type: 'work', n: 4, text: '跟客人說了自己姓林，她老是往門口看：讓她照常上工' } },
  qing:     { 1: { type: 'hunt', n: 6, text: '回山之前想把劍練熟：帶{她|他}夜探' }, 2: { type: 'hunt', tag: 'beast', n: 5, text: '屋頂上練不出實戰的劍：帶{她|他}去對付野獸' }, 3: { type: 'work', n: 5, text: '劍試的日子快到了，{她|他}想照常跑幾天堂，把心靜下來' } },
  mo:       { 2: { type: 'serve', n: 150, text: '那本帳{她|他}一直收著，等客棧的客人多起來' }, 3: { type: 'work', n: 6, text: '消息還沒到，{她|他}只能照常上工等著' }, 4: { type: 'work', n: 3, text: '原冊對過了，公文還在路上：讓{她|他}照常上工' } },
  miao:     { 1: { type: 'visit', area: 'river', n: 2, text: '桃樹的根一路伸到河邊：帶她去桃溪河畔找找' }, 2: { type: 'talk', who: 'laohuai', text: '後院種了一輩子樹的槐伯，也許認得那棵桃樹',
    // v161（作者 2026-12-20）：夜裡找槐伯聊，真的演一場（原本只在背後打勾）
    ask: [['narr', '你跟槐伯說起青苗在老桃樹底下挖到的陶罐，還有那塊刻著「桃兒」的瓦片。'],
      ['laohuai', '桃兒？這名字老頭子沒聽過。'],
      ['laohuai', '那丫頭前幾天也跑來問過。老頭子答不上來，又不忍心跟她說不知道，只好摸摸她的頭。'],
      ['laohuai', '不過那棵桃樹，老頭子年輕的時候挑果子來鎮上賣，就已經見過了，那時候它就這麼老。樹皮上的紋路騙不了人，它比老頭子的爺爺還要老。'],
      ['laohuai', '桃樹本來是活不了這麼久的。老頭子種了一輩子的樹，活到這麼老的，就只見過這一棵。'],
      ['player', '那鎮上還有誰可能知道？'],
      ['laohuai', '鎮口有個老翁，天天在那裡曬太陽，九十多歲嘍。他家祖上一直住在鎮上，老一輩的事，都是一代一代傳下來的。你帶那丫頭去問問他吧。'],
      ['narr', '槐伯說完，轉頭看著後院那棵老桃樹。你再跟他說話，他都沒有聽見。']] }, 4: { type: 'work', n: 5, text: '她想在田裡多待幾天，等那個聲音' } },
  shan:     { 1: { type: 'hunt', n: 5, text: '鐵山心裡悶，在客棧裡坐不住：帶鐵山夜探，出去走一走' }, 4: { type: 'visit', area: 'quarry', floor: ['q1', 'q2'], n: 2, text: '話說開了，那孩子還沒走：帶鐵山去後山礦坑走走' } },
  jiu:      { 2: { type: 'sell', cat: '茶酒', n: 20, text: '樑上的東西她不急著拿，想先看看客人在這裡喝酒的樣子' }, 3: { type: 'visit', area: 'fox', floor: ['f1', 'f3'], n: 2, text: '答案在狐仙古林：帶她回去走一趟' } },   // v222：原本是打贏四場就辦妥，到了當地沒有對話
  tie:      { 2: { type: 'visit', area: 'quarry', floor: ['q2', 'q3'], n: 2, text: '她想換一批好鐵再打一次：帶她去後山礦坑' } },
  xuan:     { 1: { type: 'hunt', tag: 'undead', n: 5, text: '符要畫得端正，得先在亡者身上試過：帶{她|他}夜探' }, 3: { type: 'hunt', tag: 'spirit', n: 5, text: '那道符只對鬼魅有用：帶{她|他}去試' } },
  jinling:  { 2: { type: 'sell', cat: '點心', n: 20, text: '粥的味道找回來了，她想把點心也做出味道' }, 3: { type: 'visit', area: 'market', floor: 'market', n: 2, text: '字條上寫著鄰縣的柳橋頭，她還拿不定主意：帶她去夜市走走' } },
  shenyan:  { 2: { type: 'hunt', n: 6, text: '{她|他}想回山上把那天的路再走一次：帶{她|他}夜探' }, 3: { type: 'work', n: 5, text: '{她|他}要想一想，先照常上工幾天' } },
  ruyan:    { 1: { type: 'visit', area: 'market', floor: 'market', n: 2, text: '戲單上的班子，夜市裡也許有人記得：帶她去打聽' }, 2: { type: 'serve', n: 200, text: '師姊還是沒有消息，等客棧的客人多起來' }, 3: { type: 'work', n: 5, text: '那半句詞，她想在台前慢慢磨出來' } },
  aishan:   { 1: { type: 'sell', cu: '沙海', n: 15, text: '夾層縫得很密，他不急著拆，想先讓鎮上的人嚐嚐沙海的味道' }, 3: { type: 'visit', area: 'river', n: 2, text: '橋頭那戶人家住在河邊：帶他去一趟' } },
  baizhi:   { 2: { type: 'visit', area: 'fox', floor: ['f2', 'f1'], n: 2, text: '師父教她認的第一味藥長在古林裡：帶她去採' } },
  moyu:     { 3: { type: 'visit', area: 'tomb', floor: 'g2', n: 1, text: '安生說的樹洞在荒山的林子裡：帶他去荒山古墓的陰森幽林找' }, 4: { type: 'hunt', tag: 'beast', n: 8, text: '弓弦要用獸筋來絞，夜探的時候帶他去獵些野獸' } },
  aniu:     { 1: { type: 'work', n: 6, text: '他想替二弟湊學費，讓他在客棧好好上工' } },
  sunpo:    { 2: { type: 'sell', cat: '茶酒', n: 25, text: '等客棧的茶賣得熱鬧起來，她才肯把東西拿出來' } },
  hongxiao: { 1: { type: 'work', n: 5, text: '陪她熬夜之前，先讓她在台上把身段找回來' }, 3: { type: 'visit', area: 'market', floor: 'market', n: 1, text: '琴師老徐在夜市擺攤：帶她去桃溪村內的夜市找他' }, 4: { type: 'serve', n: 200, text: '要一個夠熱鬧的晚上，等客棧的客人多起來' } },
  xiaoqi:   { 1: { type: 'visit', area: 'market', floor: 'market', n: 3, text: '那個攤子在夜市深處：帶他去看個清楚' }, 2: { type: 'work', n: 5, text: '紙條他還不敢看，先讓他上工分分心' }, 3: { type: 'visit', area: 'market', floor: 'mk_dock', n: 1, text: '他在河裡找東西：帶他去桃溪碼頭，問問撒網的船家' } },
  qiushui:  { 2: { type: 'visit', area: 'river', n: 3, text: '哥哥的事問到了，她想再去看看下游的河：帶她去桃溪河畔' } },
  laohuai:  { 4: { type: 'work', n: 6, text: '樹要人天天看著，讓他在田裡多待幾天' } },
  xiefu:    { 2: { type: 'sell', n: 80, text: '要改寫心核裡的規矩，它得先記下八十道菜上桌時客人的表情' } },
  yaoguang: { 2: { type: 'serve', n: 200, text: '那一頁的答案在客人身上，她想多看一些人吃飯的樣子' } },
  yan:      { 2: { type: 'area', area: 'sword', n: 4, text: '那句話指的是孤峰劍冢：帶他回去一趟' } },
  lubu:     { 2: { type: 'visit', area: 'hulao', floor: ['h1', 'h2'], n: 2, text: '赤兔夜裡不安分：帶他回虎牢古關走走' } },
  haire:    { 2: { type: 'visit', area: 'guixu', floor: ['gx1', 'gx3'], n: 2, text: '名冊泡爛的頭幾頁還夾在燈塔的石縫裡：帶她回去取' } },
  mohui:    { 2: { type: 'visit', area: 'jing', floor: ['jy1', 'jy2b'], n: 2, text: '說那句話以前，{她|他}想先回鏡淵看看：帶{她|他}去' } },
  tiangu:   { 2: { type: 'sell', cat: '甜品', n: 25, text: '她想先看看，客人吃她的甜品時是什麼臉' } },
  hailao:   { 2: { type: 'visit', area: 'river', n: 3, text: '信上約在河口碰頭：帶他去桃溪河畔' } },
  zhongwan: { 2: { type: 'work', n: 10, text: '答應要陪她回天闕，得先把客棧這幾天的事忙完' } },
  guqu:     { 1: { type: 'serve', n: 300, text: '{他|他}要聽夠三百位客人的聲音' }, 2: { type: 'work', n: 6, text: '斷弦拿出來了，{他|他}想在台上再坐幾天' } },
};

// v218（作者 2026-12-27「到桃溪河畔後探索，直接觸發任務步驟解決，沒有對話是正常的嗎?」）：帶去當地的那幾步，每一趟到了都演一小段
//   鍵是「夥伴id.第幾步」，裡面一列是一趟。說話的人寫成物件的是路人：{ name, as: [客人類型, 挑哪一種樣子] }，樣子由 ui-07 的 Talk159.npc 挑
//   比 MQ27_TASKS 的 n 少寫一趟的（陸小七、海老大；v245：墨羽的樹洞、紅綃的琴師、小七的碼頭只去一趟，整列都沒寫）：最後一趟就在當地演這一步原本的劇情（MATE_QUESTS 的 lines）
const MQ27_TRIPS = (() => {
  const PORRIDGE = { name: '粥攤老闆', as: ['merchant', { g: 'm', n: null }] }, PEDDLER = { name: '賣藥的', as: ['doctor', { g: 'm' }] }, ESCORT = { name: '鏢師', as: ['escort', { g: 'm' }] };
  return {
    'miao.1': [
      [
        ['narr', '青苗脫了鞋，{季:|||撥開岸邊的雪，}兩隻腳踩進溪邊的泥裡，十根腳趾一縮一縮的。'],
        ['miao', '吶，找到了！老桃樹有一條根，伸到這裡來喝水。'],
        ['player', '那它有沒有說，夢裡那個人在挖什麼？'],
        ['miao', '它咕嚕咕嚕一直喝，都不理我。'],
        ['miao', '下次你再帶我來好不好？等它喝飽了，我再問它一次。'],
      ],
      [
        ['narr', '青苗又把腳踩進泥裡。溪水漫過她的腳背，她閉著眼睛，連腳趾都不動了。'],
        ['miao', '吶，老桃樹今天肯說話了。'],
        ['miao', '它說它的根底下有一個硬硬的東西。根繞著那個東西長，繞了好幾圈，一直沒有鬆開過。'],
        ['player', '就在這裡？我去找根棍子來挖。'],
        ['miao', '不是這裡啦！是客棧後院，老桃樹自己的腳底下。'],
        ['player', '那回去以後，我們到後院挖挖看。'],
        ['miao', '嗯！要慢慢挖喔，弄斷了根，它會痛的。'],
      ],
    ],
    // v222（作者 2026-12-28「九娘的第九條尾巴，要我帶她回古林，但到了也是自動完成沒有什麼對話」）：第一趟在林間小徑，第二趟在狐火溪谷
    'jiu.3': [
      [
        ['narr', '石燈籠一盞一盞亮了起來。兩隻小狐狸跟在胡九娘後面，盯著她的尾巴看，數到第八條就沒有了，又從頭數了一遍。'],
        ['jiu', '別數了，奴家就只有八條。'],
        ['narr', '其中一隻湊上來，用鼻子在她的裙子後面頂來頂去，好像在找還有一條藏在哪裡。'],
        ['jiu', '五百年前奴家走這條路，兩邊的狐狸連頭都不敢抬，哪有誰敢湊得這麼近。'],
        ['player', '把那條尾巴拿回來，牠們就不敢了。'],
        ['jiu', '是啊。來之前，奴家還滿想再那樣走一次的。'],
        ['narr', '小狐狸找累了，趴下來，把頭枕在她的尾巴上。她就站在原地讓牠枕著，沒有把尾巴抽走。'],
        ['jiu', '……先不想了。下次陪奴家走遠一點，到狐火溪谷去。那裡有個地方，奴家好多年沒去看過了。'],
      ],
      [
        ['narr', '胡九娘沿著溪走，走到一塊大石頭前面停下來。石頭中間凹了一塊，裡面積滿了{季:落葉|落葉|落葉|雪}。'],
        ['jiu', '奴家以前就坐在這裡修尾巴。一坐就是好幾年，連石頭都被奴家坐凹了。'],
        ['player', '坐那麼久，妳都在想什麼？'],
        ['jiu', '想成仙啊。九條尾巴修滿了就去渡劫，渡過了就是神仙。'],
        ['player', '成仙以後呢？'],
        ['jiu', '……以後？奴家倒是沒想過。'],
        ['narr', '她拿袖子把{季:落葉|落葉|落葉|雪}掃掉，坐了上去。坐沒多久又站起來，揉了揉腰。'],
        ['jiu', '又冷又硬。奴家以前到底是怎麼坐得住的？'],
        ['player', '店裡靠窗那張椅子有鋪墊子，回去坐那張吧。'],
        ['jiu', '那張本來就是奴家的。'],
        ['jiu', '等一下回到客棧，奴家想把樑上那個木匣拿下來，再看一看。'],
      ],
    ],
    // v223（作者 2026-12-28「六位十二段照抄進遊戲，海若走到燈塔，莫回走到戲台」）：這六位原本也是打贏幾場就辦妥，到了當地沒有對話
    'shan.4': [
      [
        ['narr', '鐵山一到石場就捲起袖子，把擋路的石頭一塊一塊搬到旁邊。'],
        ['player', '我們又不是來整地的。'],
        ['shan', '俺曉得。手上不拿點東西，俺心裡就慌。'],
        ['narr', '搬到第七塊的時候，他抱著石頭站住了。'],
        ['shan', '今天早上，那孩子在後院練刀。他爹走的時候他才六歲，沒有人教過他。可是起手那一下，跟老周一模一樣。'],
        ['shan', '就是腰沒有轉，全靠胳膊在使勁。再這樣練兩年，肩膀會廢掉。'],
        ['player', '那你去教他。'],
        ['shan', '他爹是替俺死的。俺哪有臉當人家的師父。'],
        ['player', '老周的刀法，現在還有誰會？'],
        ['narr', '鐵山張了張嘴。他把那塊石頭抱到路邊，彎下腰擺好，又用腳踩了踩，怕它滾下去。'],
        ['shan', '……就剩俺了。小掌櫃，灶房那根擀麵杖，明天早上借俺用用。'],
      ],
      [
        ['narr', '礦車旁邊丟著一根舊鎬柄。鐵山撿起來擺了個架勢，比到一半又收了回去。'],
        ['player', '你教他教到哪裡了？'],
        ['shan', '老周的刀法一共六招，俺已經教了五招。那小子學得快，罵兩句就改過來了。'],
        ['player', '還有一招呢？'],
        ['shan', '最後那一招，是回過頭去擋人用的。'],
        ['narr', '他把鎬柄靠回礦車邊上。鎬柄滑下來，他扶起來，又滑下來。'],
        ['shan', '黑風口那天，老周用的就是這一招。俺不想那孩子哪天也要用上它。'],
        ['player', '他要是真的碰上了，又不會這一招呢？'],
        ['narr', '坑道頂上滴下幾滴水，打在礦車上。鐵山把鎬柄又拿了起來。'],
        ['shan', '……俺教。教完再跟他說一句，打不過就跑，貨不要了也沒關係。'],
      ],
    ],
    'tie.2': [
      [
        ['narr', '姜鐵兒走沒幾步就蹲下去撿一塊鐵，貼在耳朵旁邊，拿小錘子敲一下，仔細聽聲音。'],
        ['tie', '這塊聲音悶悶的，不要。這塊也不要。'],
        ['player', '那這塊呢？'],
        ['tie', '少掌櫃，那是石頭啦！'],
        ['narr', '敲到第十幾塊的時候，錘子底下「叮」的一聲，又清又長，順著坑道一路傳進去。'],
        ['tie', '就是這種！你聽到了沒有！'],
        ['player', '聽到了。這些夠打一把劍嗎？'],
        ['tie', '還差一截。下次我們再往裡面走，暗河旁邊說不定有更好的！'],
      ],
      [
        ['narr', '暗河邊的岩壁裂了一道口子，裡面露出黑亮的鐵礦。姜鐵兒敲下一塊，聽完一聲，又敲了一聲。'],
        ['tie', '好鐵！跟我爹壓箱底的那幾塊一樣好！'],
        ['narr', '她把鐵一塊一塊往布袋裡裝，裝到第三塊的時候，忽然不裝了。'],
        ['tie', '少掌櫃，我爹打那把劍，每一次用的都是這種鐵。'],
        ['tie', '他打了十幾年，錘子也比我穩多了，結果還不是打一把、裂一把。'],
        ['player', '這樣說起來，鐵沒有問題，你們兩個的錘子也沒有問題。'],
        ['tie', '那就只剩下圖了。可是那張圖，我爹改了一百多次耶！'],
        ['player', '那張圖還在我那裡，回去我再仔細看一遍。'],
        ['tie', '好！你看圖，鐵我來揹，全部都我揹！'],
      ],
    ],
    'baizhi.2': [
      [
        ['narr', '竹林裡的霧很濃，低頭都看不見自己的鞋。白芷彎著腰往前走，一路撥開竹根旁邊的{季:草|草|草|雪}。'],
        ['player', '那味藥長什麼樣子？'],
        ['baizhi', '葉子長得跟野蘿蔔差不多。我三歲那年第一次去挖，拖了一整籃回去，結果全是野蘿蔔。'],
        ['player', '妳師父罵妳了？'],
        ['baizhi', '沒有，他拿去煮湯了。他說認錯了不要緊，先吃飽，明天再去挖。'],
        ['narr', '一路撥到竹林盡頭，她才直起腰來。兩隻手都是泥，籃子還是空的。'],
        ['baizhi', '這裡太陰暗了，它不愛長。改天再來，我們換個地方找。'],
      ],
      [
        ['narr', '剛過牌坊，白芷就停了下來。石燈籠後面的水溝邊，{季:長著一大片綠葉子|長著一大片綠葉子|長著一大片綠葉子|雪地裡露出一排枯掉的莖}，比膝蓋還高。'],
        ['player', '上次我們不是也從這裡走過嗎？'],
        ['baizhi', '走過去一趟，走回來又一趟。兩趟都沒看見。'],
        ['narr', '她蹲下來挖了一根，把土撥掉，湊到鼻子底下聞了聞。'],
        ['baizhi', '是它。師父教我認的時候，也是在水溝邊。'],
        ['player', '叫什麼名字？'],
        ['baizhi', '不告訴你。你聽了會笑。'],
        ['narr', '她一共挖了五根，拿布包好，放進藥箱。手碰到師父的針包，又縮了回來，先在衣襬上把泥擦乾淨。'],
        ['baizhi', '那天急著用師父的針，用完只拿酒擦過。回去燒壺水，我要好好洗一遍。'],
      ],
    ],
    'lubu.2': [
      [
        ['narr', '一進關，呂布就鬆開了韁繩。赤兔自己往前走，走到一片塌掉的馬廄前面，低頭去拱地上的碎石頭。'],
        ['lubu', '哈哈哈！汝還記得！少掌櫃，赤兔從前的馬槽就擺在這裡！'],
        ['narr', '赤兔拱開石頭，底下只有{季:沙|沙|沙|雪}。牠噴了口氣，{季:沙子|沙子|沙子|雪}全吹到呂布的鞋上。'],
        ['player', '牠大概在問，草料怎麼沒了。'],
        ['lubu', '……汝替吾跟牠說。吾說不出口。'],
        ['narr', '你還沒想好怎麼開口，赤兔先掉了頭，朝著東邊叫了起來。'],
        ['lubu', '到了這裡，牠還是往那邊看？怪了。再往東走還有什麼，吾也想不出來。'],
      ],
      [
        ['narr', '這次赤兔沒有去找馬廄。牠一路上了烽火台，繞過那堆火，停在最東邊的牆垛前面。'],
        ['player', '東邊的天上，是不是有一道白的？'],
        ['narr', '荒原盡頭有一道白線，比韁繩還細。赤兔對著它叫了一聲，白線亮了一下，又暗了。'],
        ['narr', '呂布的手摸上了自己的脖子。'],
        ['player', '呂布？'],
        ['lubu', '沒事。這裡風大。'],
        ['lubu', '吾還以為牠是想念這座關。……回去吧，明日靠窗那桌的客人，說好了要來。'],
        ['narr', '下烽火台的時候，他走在赤兔的東邊，用身體擋住了牠的眼睛。'],
      ],
    ],
    'haire.2': [
      [
        ['narr', '海若從一艘一艘的沉船旁邊走過去，每到一艘就彎腰往艙裡看。'],
        ['player', '妳在找什麼？'],
        ['haire', '一艘小船。船艙很小，在裡面煮湯，人要坐到外面去喝。'],
        ['narr', '這裡的船一艘比一艘大。走到最後一艘，她伸手把艙門帶上了。'],
        ['haire', '沒有。{P}，以前我也找過，每次都沒有。'],
        ['player', '沒在這裡，說不定就是沒有沉。'],
        ['narr', '海若的手還按在艙門上。遠處的燈塔掃過來一道光，照亮了她半邊袖子。'],
        ['haire', '下次你陪我走到燈塔那邊。名冊的頭幾頁，我夾在那裡。'],
      ],
      [
        ['narr', '海若沒有上塔。她繞到背風的那一面蹲下來，把手伸進一道石縫，一直伸到肩膀。'],
        ['haire', '在這裡。那時候我怕被風吹走，塞得太裡面了。'],
        ['narr', '她摸出一疊黏在一起的紙，邊角都爛了，上面結著一層白白的鹽。'],
        ['player', '先別掀，一掀就破。回去拿米湯托平了再看。'],
        ['haire', '好。'],
        ['narr', '塔頂的燈掃過來，照在那疊紙上，紙裡透出一點墨色。'],
        ['haire', '有字。'],
        ['narr', '她兩隻手把紙捧在胸前，往回走了兩步，又站住了。'],
        ['haire', '{P}，這條路我走了三百年，從來沒有跌倒過。今天，你扶著我走好不好？'],
      ],
    ],
    'mohui.2': [
      [
        ['narr', '莫回一走進長廊，兩邊的碎鏡全下起了雪。每一片裡面都有同一間客棧，門關著。'],
        ['player', '這是溫掌櫃的店？'],
        ['mohui', '嗯。都是那一天。我倒回去多少次，這裡就有多少片。'],
        ['narr', '有一片的門上多加了兩道門栓。有一片的櫃檯上，鹽罐裝到滿出來。'],
        ['player', '這些都是他試過的辦法？'],
        ['mohui', '後來辦法用完了，他還是叫我倒。'],
        ['narr', '{她|他}走得比平常快，兩隻手都收在袖子裡，一片鏡子也沒有碰。'],
        ['mohui', '對不起，今天先到這裡。下次我想去戲台那邊，那裡看得到他們的臉。'],
      ],
      [
        ['narr', '戲台上的人影散開，換成一扇門、一個櫃檯。一男一女站在門口，地上撒了一層白。'],
        ['mohui', '……是他們。'],
        ['narr', '台上的女人拉開門。莫回往前跨了一步，手已經碰到台板。'],
        ['player', '{妳|你}想攔她？'],
        ['mohui', '以前都是這樣。我每次都在看那扇門，想著怎麼讓它不要開。'],
        ['narr', '{她|他}把手收了回來，退到你旁邊站好。門開了，又關上。台上的燈暗了。'],
        ['player', '這次看到什麼了？'],
        ['mohui', '她的臉。'],
        ['mohui', '少掌櫃，有一句話，我要先跟溫掌櫃說。對不起，你排第二個。'],
      ],
    ],
    'jinling.3': [
      [
        ['narr', '金鈴走在前面，糖葫蘆、烤串、炒栗子一路買過去，全塞到你手上。'],
        ['player', '妳自己不吃？'],
        ['jinling', '本小姐在看人家的火候。你吃就好。'],
        ['narr', '前面有個賣粥的攤子，鍋蓋一掀，白煙冒了出來。金鈴一看見，馬上轉身往另一邊走。'],
        ['player', '那攤是賣粥的。'],
        ['jinling', '我看到了！我又不餓！……栗子給我一顆。'],
      ],
      [
        ['narr', '你們逛了一圈，又走到那個賣粥的攤子。這次金鈴沒有繞開，在攤子前面站住了。'],
        [PORRIDGE, '姑娘，要不要來一碗？剛煮好的。'],
        ['jinling', '我問一下。鄰縣的柳橋頭，走過去要多久？'],
        [PORRIDGE, '那不遠。天亮出門，吃午飯以前就到了。'],
        ['jinling', '……這麼近啊。'],
        ['narr', '她從口袋裡摸出一顆糖，剝開糖紙，看了看，又包了回去。'],
        ['player', '妳哪天想去，跟我說一聲就好，我准妳的假。'],
        ['jinling', '誰、誰說我要去了！我只是問一下路！'],
      ],
    ],
    'ruyan.1': [
      [
        ['narr', '柳如煙今晚走得特別慢，一聽見有外地口音的攤販，就停下來跟人家聊兩句。'],
        ['ruyan', '大叔，{你}到處做生意，有沒有聽過一個唱戲的班子，叫慶雲班？'],
        [PEDDLER, '慶雲班？十幾年沒有聽人提起過嘍。他們不是戲台塌了，人都散了嗎？'],
        ['ruyan', '是啊，都散了。我想知道他們散了以後，都去了哪裡。'],
        ['narr', '賣藥的大叔說他也不知道。柳如煙還是掏錢買了他一帖膏藥。'],
        ['player', '妳又沒有哪裡痠，買膏藥做什麼？'],
        ['ruyan', '跟人家打聽了那麼久，總不好空著手走嘛。少掌櫃，下次再陪我來，我們去問問別的攤子。'],
      ],
      [
        ['narr', '酒攤上坐著兩個歇腳的鏢師，正在講路上的笑話。柳如煙端著茶湊了過去。'],
        [ESCORT, '我們鏢局有個老大哥，走山路走到一半，會突然翻兩個跟斗。他說要是不翻，腿會生鏽。'],
        ['ruyan', '他翻完以後，是不是還要像唱戲的那樣擺一個姿勢，擺好了才肯往下走？'],
        [ESCORT, '咦，姑娘妳怎麼知道？'],
        ['narr', '柳如煙沒有回答。她從袖子裡抽出小本子，背過身去，翻到最後面，用硃筆在一個名字上畫了一個圈。'],
        ['player', '找到妳要找的人了？'],
        ['ruyan', '找到一個了。他是我們班子裡的武生，我小時候都叫他師叔。……嘻，這麼多年了，他還在翻跟斗。'],
        ['narr', '她把本子合上。裡面夾著一張紙，露出來的那一角燒得焦黑。'],
        ['ruyan', '少掌櫃的眼睛真尖，又被你看到了。這裡人多，回去以後我再拿給你看。'],
      ],
    ],
    'aishan.3': [
      [
        ['narr', '順著溪岸往上走，就看得到鎮口的三孔橋。艾山從懷裡掏出那塊桃木小牌，舉得高高的，拿牌子上刻的橋跟眼前這座比。'],
        ['aishan', '一個孔，兩個孔，三個孔！真的是同一座！'],
        ['player', '橋頭那圈矮牆，應該就是葉家了。要過去嗎？'],
        ['aishan', '等、等一下！少掌櫃，我娘的娘，你們這邊怎麼叫？'],
        ['player', '外婆。'],
        ['aishan', '外婆。外婆好，我是阿蓁的兒子……不行不行，講太快了，會嚇到老人家！今天先練習，下次再過去！'],
      ],
      [
        ['narr', '這次艾山一路走到了橋頭。院門關著，矮牆裡一盞燈都沒點。'],
        ['aishan', '外婆好！我是阿蓁的兒子，我叫艾山！……少掌櫃，我練了好幾天，這次沒有講太快吧？'],
        ['player', '剛剛好。'],
        ['narr', '他舉起手要敲門，看見自己的指甲縫裡都是孜然，又把手放下來，在褲子上擦了擦。'],
        ['player', '燈都熄了，這時候敲門會把人嚇醒。改天挑個白天再來吧。'],
        ['aishan', '對，老人家要睡覺！白天來，我先把手洗乾淨！'],
        ['narr', '他踮起腳往牆裡看。院子裡有一棵桃樹，樹枝都伸到牆外面來了。'],
      ],
    ],
    'xiaoqi.1': [
      [
        ['narr', '陸小七帶著你一路鑽到夜市最裡面。牆角只有一塊空地，地上留著兩道車輪印。'],
        ['xiaoqi', '咦？前幾天明明還擺在這裡的。'],
        ['player', '{你}到底看到了什麼？'],
        ['xiaoqi', '沒什麼啦，大概是我眼花了！少掌櫃，那邊有人在吞火，吞得比我還假。走走走，我們去看！'],
      ],
      [
        ['narr', '牆角還是空的。隔壁賣糖葫蘆的大嬸說，那個賣舊貨的到處換地方擺攤，不過他的貨還沒賣完，過幾天總會再繞回來。'],
        ['xiaoqi', '喔，這樣啊。'],
        ['narr', '他把這幾天的賞錢掏出來，從頭到尾數了一遍，數完又塞回口袋裡。'],
        ['player', '{你}想買什麼？'],
        ['xiaoqi', '沒有啊！我是在數夠不夠請你吃糖葫蘆。……不夠。少掌櫃，你請我。'],
      ],
    ],
    'qiushui.2': [
      [
        ['narr', '秋水沿著溪岸往下游走，走到河道轉彎的地方停住，蹲下來把手伸進水裡。'],
        ['qiushui', '水很涼。這幾天的天氣不會變。'],
        ['player', '那盞燈要不要點，妳想好了嗎？'],
        ['qiushui', '……還沒有。我想再看一下水。'],
      ],
      [
        ['narr', '河道轉彎的那一頭，有一艘晚歸的漁船。船頭的燈在蘆葦後面忽明忽暗，越來越近。'],
        ['qiushui', '你看那艘船。天這麼黑，根本看不到船上的人。'],
        ['qiushui', '可是看到那盞燈，就知道船在哪裡了。'],
        ['player', '那妳的船呢？晚上別人也看得到吧。'],
        ['qiushui', '看得到。不過只看得到一盞。'],
      ],
      [
        ['narr', '秋水今晚沒有往下游走。她坐在岸邊，拔了一根蘆葦，在手指上繞了兩圈。'],
        ['qiushui', '我哥那盞燈的燈芯，我都會換新的。這樣換了六年。'],
        ['qiushui', '可是一次也沒有點過。我也不知道它還會不會亮。'],
        ['player', '要不要點點看？'],
        ['narr', '她沒有馬上回答，手上那根蘆葦被她折成了兩截。'],
        ['qiushui', '……燈罩上都是灰。我回去先把它擦乾淨。'],
      ],
    ],
    'hailao.2': [
      [
        ['narr', '你們順著桃溪往下走，河面越來越寬。到了河口，一艘船都沒有停，只聽得到水聲。'],
        ['hailao', '喂——！是誰約老子來的！出來！'],
        ['narr', '蘆葦叢裡撲通兩聲，兩隻{季:青蛙|青蛙|青蛙|野鴨}跳進了水裡。'],
        ['player', '信上有沒有寫哪一天？'],
        ['hailao', '沒有！連名字都沒寫！老子船上要是有人這樣寫航海日誌，早就被罰去刷甲板了！'],
      ],
      [
        ['narr', '海老大挑了塊大石頭坐下，盯著河口外面。一艘船遠遠開過去，沒有轉進來。'],
        ['hailao', '吃水太淺，那不是破浪號。'],
        ['player', '{你}以為是破浪號？'],
        ['hailao', '放屁！老子只是隨便看看！'],
        ['narr', '他撿起一顆石子要丟，結果捏在手上，沒有丟出去。'],
        ['hailao', '……大副說要過礁門的那一趟，算算日子，早就該過了。'],
        ['hailao', '信寫得這麼不清不楚，會不會是船上出了事，不敢跟老子講？'],
        ['player', '人還沒來，先別往壞處想。我們下次再來等。'],
      ],
    ],
  };
})();

const MQTask = {
  of(id, i) { return (MQ27_TASKS[id] || {})[i] || null; },
  cur(id) { return typeof G !== 'undefined' && G ? MQTask.of(id, MateQuest.n(id)) : null; },
  st(id) {
    G.mqT = G.mqT || {};
    const i = MateQuest.n(id);
    if (!G.mqT[id] || G.mqT[id].i !== i) G.mqT[id] = { i, c: 0, t: (MQTask.of(id, i) || {}).type };   // v222：記下是哪一種事，之後換了種類認得出舊存檔（state.js 的 migrate）
    return G.mqT[id];
  },
  need(t) { return t.type === 'talk' ? 1 : t.n; },
  count(id) { return G && G.mqT && G.mqT[id] && G.mqT[id].i === MateQuest.n(id) ? G.mqT[id].c : 0; },
  // v108：要去問的人（talk）還不在客棧時，不卡住：改成少掌櫃自己去鎮上打聽（台詞在 v25quests 那一步的 alt、v100hint 的替代版）
  absent(t) { return !!(t && t.type === 'talk' && typeof G !== 'undefined' && G && G.companions && !G.companions[t.who]); },
  done(id) { const t = MQTask.cur(id); return !t || MQTask.absent(t) || MQTask.count(id) >= MQTask.need(t); },
  // 現在這一步能不能累計（支線已經開始、輪到這一步）
  live(id) { return !!(G && G.companions[id] && MateQuest.has(id) && !MateQuest.done(id) && MateQuest.started(id) && MQTask.cur(id)); },
  // quiet：先不跳「事情辦妥了」（等當地那一段演完再由 tell 跳）
  add(id, n, quiet) {
    const t = MQTask.cur(id), s = MQTask.st(id), need = MQTask.need(t);
    if (s.c >= need) return;
    s.c = Math.min(need, s.c + n);
    if (s.c < need) return;
    if (t.type === 'visit') s.d = G.day;   // v218：哪一天辦妥的（rest）
    if (!quiet) MQTask.tell(id);
  },
  tell(id) { if (typeof document !== 'undefined') Note42.mateTask(id, MATE_QUESTS[id] ? MATE_QUESTS[id].title : ''); },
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
  // ---------- v218：帶去當地的步驟（visit） ----------
  //  ・帶著本人走到那一層才算一趟，一晚一趟（r.trip218），到了演 MQ27_TRIPS 的那一段。以前是一出門就算，到了當地沒有劇情
  //  ・最後一趟沒有另外寫台詞的（here）：在當地演這一步原本的劇情，演完這一步就過了，不用回客棧再聊
  //    以前就跑滿趟數的存檔：夜裡聊、再去一趟都會演
  //  ・其他人跑完最後一趟，隔天晚上起才能找本人聊（rest，MateQuest.gapLeft 會看）
  trips(id) { return MQ27_TRIPS[id + '.' + MateQuest.n(id)] || []; },
  // v222：這一趟要走到哪一層（floor 寫成陣列的，一趟一層）
  floorOf(id, t) { return Array.isArray(t.floor) ? t.floor[Math.min(MQTask.count(id), t.floor.length - 1)] : t.floor; },
  here(id) { const t = MQTask.cur(id); return !!t && t.type === 'visit' && MQTask.trips(id).length < t.n; },
  rest(id) { const s = G && G.mqT && G.mqT[id]; return s && s.d != null && s.d >= G.day && s.i === MateQuest.n(id) ? 1 : 0; },
  // 今晚帶他去，到了會不會演
  visitOK(id) {
    const t = MQTask.cur(id);
    if (!t || t.type !== 'visit' || !MQTask.live(id)) return false;
    if (MQTask.count(id) < MQTask.trips(id).length) return true;
    return MQTask.here(id) && MateQuest.condOK(id) && MateQuest.gapOK(id) && !MateQuest.missing(id).length;   // 原本那一場：交情、天數照專屬支線的規矩
  },
  // 隊伍裡有誰的一趟要在這一層演
  visits(r) {
    const F = r.area && r.area.floors, f = F && F[r.fi], out = [];
    if (f) MQTask.each('visit', (id, t) => {
      if (t.area === r.areaId && f.id === (MQTask.floorOf(id, t) || F[0].id) && (r.party || []).includes(id) && !(r.trip218 && r.trip218[id]) && MQTask.visitOK(id)) out.push(id);
    });
    return out;
  },
  // 走到那一層跳的事件（登記在 story-09 的 Arrive123）。兩位以上都有事的，一位演完接下一位
  arrive(r) {
    const ids = MQTask.visits(r);
    if (!ids.length) return null;
    return {
      title: MATE_QUESTS[ids[0]].title,
      now() { r.trip218 = r.trip218 || {}; for (const id of ids) { r.trip218[id] = 1; if (!Arrive123.ui()) MQTask.trip(id); } },
      after(next) { const q = ids.slice(), go = () => { const id = Explore.run === r && !r.over ? q.shift() : null; if (!id) return next(); Act159.end(); MQTask.trip(id, go); }; go(); },   // Act159.end：上一段的路人先退場
    };
  },
  // 演這一趟（沒有給 next 的是無頭測試，只算進度）
  trip(id, next) {
    const T = MQTask.trips(id), k = MQTask.count(id), q = MATE_QUESTS[id];
    if (k >= T.length) {
      if (!next) { MateQuest.advance(id); return Seg108.mark(id); }
      Explore.log(`✦ ${q.title}：${Order35.lines(MateQuest.step(id))[0][1]}`, 'event');
      Stage140.reset(); Stage140.out = true;   // 客棧裡寫好的走位（攤子、木箱、豆苗）在當地照樣演
      return MateQuest.play(id, next);
    }
    MQTask.add(id, 1, true);
    if (!next) return;
    const lines = T[k].map(([w, t]) => [w && w.as ? Talk159.npc(w.name, ...w.as) : w, t]);
    Explore.log(`✦ ${q.title}：${lines[0][1]}`, 'event');
    Explore.say(Seen197.s(Hint100.quiet(Hint100.log('mq:' + id, lines)), 'mq:' + id), () => { if (MQTask.done(id)) MQTask.tell(id); next(); });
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
  // 步驟的提示：後面接上任務內容與進度（story-03 登記慧明、血手的任務以後再叫一次，掛過的跳過）
  MQTask.addHints = () => { for (const id in MQ27_TASKS) {
    const q = MATE_QUESTS[id]; if (!q) continue;
    for (const i in MQ27_TASKS[id]) {
      const s = q.steps[i], t = MQ27_TASKS[id][i]; if (!s || s.task) continue;
      const base = s.hint || '';
      s.task = t;
      Object.defineProperty(s, 'hint', { configurable: true, enumerable: true, get() {
        let p = '';
        if (typeof G !== 'undefined' && G && G.companions && G.companions[id] && MateQuest.n(id) === +i) p = `（${Math.min(MQTask.count(id), MQTask.need(t))}/${MQTask.need(t)}）`;
        return `${base}——${t.text}【${MQTask.goal(id, t)}${p}】`;
      } });
    }
  } };
  MQTask.addHints();
  const ok0 = Layers.below('MateQuest.stepOK', 'v27quests', MateQuest);
  Layers.add('MateQuest.stepOK', 'v27quests', function (id) { return ok0.apply(this, arguments) && MQTask.done(id); }, MateQuest);
  // 夜探
  if (typeof Explore !== 'undefined' && Explore.win) {
    const w0 = Layers.below('Explore.win', 'v27quests', Explore);
    Layers.add('Explore.win', 'v27quests', function () { const b = Explore.run && Explore.run.battle; const out = w0.apply(this, arguments); try { MQTask.onWin(b); } catch (e) { Dbg.err(e); } return out; }, Explore);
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
