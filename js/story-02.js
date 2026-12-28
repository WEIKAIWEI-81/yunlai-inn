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
  mo:       { name: '青石帳本',     tier: 2, icon: 'sig_book',   charm: 5, art: 2, lore: '一村人領的賑糧，幾斗幾升，一筆一筆都記在上面。' },
  miao:     { name: '老桃核護符',   tier: 2, icon: 'sig_charm',  str: 4, ling: 40, lore: '埋下去的桃核發了芽，剩下的這一顆掛在脖子上。' },
  shan:     { name: '平安旗角',     tier: 2, icon: 'sig_flag',   def: 90, str: 3, lore: '鏢旗磨破的那一角，他剪下來繫在手腕上。「平安」兩個字還在。' },   // v159：原本是「平安鏢旗」
  moyu:     { name: '鷹羽髮飾',     tier: 2, icon: 'sig_tassel', per: 60, spd: 40, lore: '白狼走的那年，山上的鷹掉了三根羽毛。他拿皮繩紮起來綁在頭髮上，再沒解下來過。' },   // v159：原本是「鷹羽箭囊」
  aniu:     { name: '娘縫的墊肩',   tier: 2, icon: 'sig_cloth',  str: 6, def: 40, lore: '針腳歪歪扭扭，扛再重的擔子肩膀也不疼。' },
  hongxiao: { name: '舊舞鞋',       tier: 2, icon: 'sig_shoe',   art: 6, agi: 40, lore: '鞋尖補過七次。最後一折是穿著它跳完的。' },
  xiaoqi:   { name: '第七枚銅板',   tier: 2, icon: 'sig_coin',   art: 4, speed: 3, spd: 40, lore: '師父只刻了一半，剩下的半個「七」字是他自己補完的。' },
  qiushui:  { name: '下游的河燈',   tier: 2, icon: 'sig_lamp',   str: 4, speed: 3, lore: '每年放一盞，今年這一盞留在了船頭。' },
  laohuai:  { name: '接枝麻繩',     tier: 2, icon: 'sig_tassel', str: 5, charm: 2, lore: '綁過三百棵新苗的麻繩，他編成手繩戴著。那個繩結只有他打得出來。' },   // v159：原本是「嫁接小刀」
  qing:     { name: '山門木劍穗',   tier: 3, icon: 'sig_tassel', wu: 80, spd: 60, agi: 40, lore: '第一把木劍上解下來的，褪了色的青穗。' },
  tie:      { name: '爹的皮護腕', tier: 3, icon: 'sig_cloth',  wu: 90, def: 60, str: 3, lore: '皮面燒出好幾塊焦痕。那把送不出去的劍，爹是戴著它一把一把打的。' },   // v159：原本是「爹的鐵砧錘」
  xuan:     { name: '三清舊鈴',     tier: 3, icon: 'sig_bell',   ling: 100, per: 60, qi: 20, lore: '亂葬崗上搖了三天三夜，鈴舌都磨細了。' },
  jinling:  { name: '金鼎小糖模',   tier: 3, icon: 'sig_mold',   cook: 7, art: 4, lore: '小時候偷糖用的模子，現在印出來的是自己的招牌。' },
  shenyan:  { name: '舊捕快腰牌',   tier: 3, icon: 'sig_badge',  wu: 70, per: 70, spd: 40, lore: '案子結不了，牌子也就沒交回去。' },
  ruyan:    { name: '烏木醒木',     tier: 3, icon: 'sig_block',  art: 8, charm: 4, lore: '一拍，滿堂靜。沒唱完的那一折有下文了。' },
  aishan:   { name: '頭駝的銅鈴',   tier: 3, icon: 'sig_bell',   cook: 6, str: 4, lore: '駝隊走遠了，鈴留了下來。風一吹，就是第三段歌。' },
  baizhi:   { name: '師父的藥箱',   tier: 3, icon: 'sig_box',    ling: 80, per: 40, qi: 30, lore: '最底下那一格，放著一張沒配完的方子。現在配完了。' },
  sunpo:    { name: '四十年老茶餅', tier: 3, icon: 'sig_tea',    charm: 6, cook: 4, lore: '掰一角泡開，還是四十年前那一季的香。' },
  jiu:      { name: '第九尾的絨毛', tier: 4, icon: 'sig_tail',   ling: 150, agi: 80, qi: 30, lore: '五百年才長出來的那一條，她分了一縷給客棧。' },
  haire:    { name: '守燈名冊',     tier: 4, icon: 'sig_book',   art: 9, charm: 4, ling: 80, lore: '冊子上的名字，她一個一個都點過燈。' },
  mohui:    { name: '合璧古鏡',     tier: 4, icon: 'sig_mirror', charm: 9, speed: 5, ling: 60, lore: '碎掉的另一半找回來了。鏡子裡照出的，只有今天。' },
  tiangu:   { name: '起沙銅勺',     tier: 4, icon: 'sig_ladle',  cook: 9, charm: 4, speed: 3, lore: '娘傳下來的勺子，母女兩代熬紅豆，勺底薄得透光。' },
  hailao:   { name: '破浪號舵輪',   tier: 4, icon: 'sig_wheel',  wu: 130, def: 110, str: 4, lore: '空了許久的舵，又有人握住了。' },
  zhongwan: { name: '歲暮鐘繩',     tier: 4, icon: 'sig_tassel', ling: 150, spd: 70, qi: 40, lore: '掛那口小鐘的紅繩剪下來的一段，打成了結。敲完十二月最後一聲，就輪到新的一年了。' },   // v159：原本是「歲暮鐘杵」
  yan:      { name: '第二只茶杯',   tier: 5, icon: 'sig_cup',    wu: 200, spd: 120, per: 80, lore: '替師弟倒了三百年茶的那一只。現在每天都斟滿。' },
  yaoguang: { name: '人間七味匣',   tier: 5, icon: 'sig_box',    ling: 220, qi: 60, cook: 6, lore: '酸甜苦辣鹹鮮之外的第七種味道，她寫了一張小籤放在最裡面。' },
  xiefu:    { name: '第一千零一頁', tier: 5, icon: 'sig_book',   cook: 12, speed: 8, lore: '一千道是偃師教的。這一頁是它自己想出來的。' },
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
    ['qing', '{P}，我想回山門一趟，把那把木劍還給師父。你放心啦，還完我就回來！'],
    ['qing', '空著手上山也太不像話了！師父天天訓我們「修劍之人要清心寡慾」，每年除夕自己躲在柴房裡咪一杯，還以為我沒聞見。'],
    ['narr', '三罈酒用紅繩紮好了。蘇嵐在山門外站到鞋面落了一層松針，到底沒有進去。酒放在石階上，木劍就靠在酒罈旁邊。'],
          ['narr', '山門裡頭傳來練劍的吆喝聲，一聲接一聲，幾隻鳥從松樹上飛了起來。'],
          ['qing', '是早課。你聽，每次都慢半拍的那個，是小師弟。以前我站在他旁邊，師父一罵就罵兩個。'],
          ['qing', '一進去師父準留我吃飯。那頓飯吃下去，我怕就捨不得下山了。'],
          ['player', '（{她|他}的腳尖朝著山門，看了很久，就是沒有往上走。）'],
          ['qing', '以前我老覺得，要贏了才有臉回來這裡。結果上次輸了半招，師父還是把另外半截木劍給我了。'],
          ['qing', '木劍柄上的舊劍穗我解下來了。當年師父替我繫的，這個我要帶在身邊。往後我出劍，就是為了雲來客棧！']] }],
  tie: [{ hint: '後院的鍛爐該換一座大的了', aff: 88, need: { stone: 40 }, reward: { aff: 5, attr: ['wu', 20] }, lines: [
    ['tie', '少掌櫃，借我四十塊好石頭！後院那座小爐子施展不開，上回打菜刀，火星一濺，我半邊眉毛差點燒禿了！該換一座大的啦！'],
    ['narr', '新爐子砌了三天。點火那晚，鐵兒從包袱裡拿出一副舊皮護腕，皮子都硬了，上面燒出好幾塊焦痕。'],
    ['tie', '這是我爹的護腕。打鐵啊，手腕最吃力。那把劍他打了十幾年，把把都是戴著它敲的。'],
    ['narr', '鐵兒把護腕綁在自己手上，牙齒咬住皮帶一扯，拉緊了。'],
    ['tie', '我爹這輩子，都在打一把送不出去的劍。我不要那樣。'],
    ['tie', '以後我打的東西，都要給天天見得到面的人用。鍋啊，鏟子啊，菜刀啊，還有大家的兵器！'],
    ['narr', '那一夜，後院的錘聲沒斷過。天亮了，爐口還紅著。']] }],
  xuan: [{ hint: '亂葬崗上還有一場沒做完的法事', aff: 88, need: { item: { lingzhi: 2 }, money: 200 }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['xuan', '那三天三夜，我只超度了一半。剩下的一半，是我自己還過不去。'],
    ['xuan', '我想拿靈芝熬一鍋齋湯當供品，再買些香燭紙錢。少掌櫃，你不怕半夜撞鬼吧？不怕就陪我走一趟。真有不長眼的湊過來，我這把拂塵甩得比你的腿還快。'],
    ['narr', '玄塵搖起那只舊鈴，當年在亂葬崗陪{她|他}撐過三天三夜的就是它。鈴聲在荒山上響到月亮偏西。最後一張符燒成灰，風停了。'],
    ['xuan', '好了。往後貧道再搖這只鈴，只替活人祈福。']] }],
  jinling: [{ hint: '想做一爐小時候沒吃夠的糖', aff: 88, need: { item: { sugar: 6, honey: 3 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['jinling', '{P}，今晚灶房借我用。不准問，一問我就不做了。'],
    ['narr', '灶房裡甜得嗆鼻子。金鈴拿一只舊模子，一個一個印過去，小糖人排滿了整張案板。'],
    ['jinling', '小時候偷吃一塊糖就要打三下手心。我那時發誓，長大了拿糖當飯吃。哼，今天倒好，想吃多少有多少，才啃兩塊，牙都要倒了。'],
    ['jinling', '剩下的分給街上那些孩子，省得放著招螞蟻。模子我要留著。這回印出來的，是雲來客棧的招牌。']] }],
  shenyan: [{ hint: '第三副碗筷該擺上了', aff: 88, need: { item: { wine: 2 }, money: 200 }, reward: { aff: 5, attr: ['per', 20] }, lines: [
    ['shenyan', '少掌櫃，今晚替我留張靠窗的桌子。三副碗筷，兩壺酒。'],
    ['narr', '沈硯對著兩個空位坐了一夜，一個是{她|他}爹的，一個是阿墨的。那樁結不了的案子，{她|他}從頭說了一遍，連哪天下雨都沒漏。'],
    ['shenyan', '這案子我不結了。一結，他們就只剩卷宗上兩行字。'],
    ['shenyan', '腰牌也不交了。往後我就查這條街上，誰欠了誰一碗麵。']] }],
  ruyan: [{ hint: '想包下一個晚上，把那一折唱完', aff: 88, need: { money: 400 }, reward: { aff: 5, attr: ['art', 2] }, lines: [
    ['ruyan', '少掌櫃，借我四百文唄？我想請鎮上的鑼鼓班子來，把客棧包下一個晚上。'],
    ['narr', '那一夜大堂不賣菜。鑼鼓一響，柳如煙醒木一拍定了場，清清嗓子，把當年慶雲班沒唱完的那一折，從頭唱到了尾。'],
    ['ruyan', '十二年了。這一折唱到最後了。'],
    ['ruyan', '醒木以後就擱在雲來客棧啦。在這兒，書說得完。']] }],
  aishan: [{ hint: '想替駝隊的兄弟們辦一場送別宴', aff: 88, need: { item: { lamb: 4, cumin: 4 } }, reward: { aff: 5, attr: ['cook', 2] }, lines: [
    ['aishan', '少掌櫃！駝隊明天就往西走了。今晚我烤一隻全羊，讓這幫小子走出三百里沙漠，還在流口水！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人滿手羊油，邊吃邊唱，唱到第三段，全都跟著艾山的調子跑。'],
    ['aishan', '頭駝的鈴，他們留給我了。說這鈴掛在哪裡，哪裡就是我的家。'],
    ['aishan', '那就掛在灶房門口吧！']] }],
  baizhi: [{ hint: '師父沒配完的那張方子', aff: 88, need: { item: { ginseng: 2, lingzhi: 2 } }, reward: { aff: 5, attr: ['ling', 20] }, lines: [
    ['baizhi', '師父的針包夾層裡，除了那封信，還壓著半張沒寫完的殘方。這陣子我試了好些回，總缺兩味主藥。'],
    ['baizhi', '少掌櫃，缺的是哪兩味，我知道了。陪我熬一鍋？'],
    ['narr', '你們連著試配了七回，才熬出一鍋又清又溫的藥湯。第一碗，白芷朝著師父墳墓的方向灑在地上。第二碗，她自己端起來一口喝完。'],
    ['baizhi', '不苦。師父，這回一點都不苦。']] }],
  sunpo: [{ hint: '想再壓一塊新的茶餅', aff: 85, need: { item: { tea: 10 } }, reward: { aff: 5, attr: ['charm', 2] }, lines: [
    ['sunpo', '孩子，老茶餅掰得只剩一角，該壓一塊新的嘍。先別急著壓，你沏一壺來給婆婆嚐嚐成色。'],
    ['narr', '孫婆婆壓茶的時候不說話。兩隻手往茶模上一按，紋絲不動。'],
    ['sunpo', '這塊要放四十年才好喝。婆婆喝不著嘍，到時候你替婆婆喝。敢泡淡了，婆婆託夢來唸你。'],
    ['player', '好。到時候我沏得濃濃的，多擺一個杯子，頭一杯先倒給婆婆。'],
    ['sunpo', '那一角老的，就擱在櫃檯上吧。客人聞著這味道，捨不得起身。']] }],
  // —— 豪傑：託付＋試煉 ——
  jiu: [
    { hint: '月圓的晚上，她想擺一桌酒', aff: 80, need: { item: { lotus: 3, wine: 3 } }, reward: { aff: 4 }, lines: [
      ['jiu', '小掌櫃，今晚奴家要請哥哥喝酒。酒裡得泡雪蓮，牠從前就好這一口。'],
      ['narr', '胡九娘對著狐仙古林的方向擺了兩只杯子。一只斟了又斟，另一只裡的酒，到天亮還是滿的。'],
      ['jiu', '當年奴家把尾巴給了你們雲家的人，牠氣得好幾天不跟奴家說話。說一條尾巴要修幾百年，哪有狐狸說送就送的。'],
      ['jiu', '後來牠自己那一條怎麼也修不出來，奴家也沒回去看過牠。']],
      // v220（作者 2026-12-27）：玄尾已經倒下的
      alt: [{ when: () => MQ26.beat('玄尾妖狐'), lines: [
        ['jiu', '小掌櫃，今晚奴家想給哥哥擺一杯酒。裡頭得泡雪蓮，牠從前就好這一口。'],
        ['narr', '胡九娘對著狐仙古林的方向擺了兩只杯子。一只斟了又斟，另一只裡的酒，到天亮還是滿的。'],
        ['jiu', '當年奴家把尾巴給了你們雲家的人，牠氣得好幾天不跟奴家說話。說一條尾巴要修幾百年，哪有狐狸說送就送的。'],
        ['jiu', '後來牠自己那一條怎麼也修不出來，奴家也沒回去看過牠。']] }] },
    { hint: '青丘祭壇下的那一位，該去見一面了（打倒玄尾妖狐）', aff: 90, cond: () => MQ26.beat('玄尾妖狐'), reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '這天夜裡，胡九娘在屋頂坐到天亮。'],
      ['jiu', '牠倒下去的時候，叫了奴家的小名。五百年了，沒人那樣叫過。'],
      ['narr', '她把膝上那縷新長的白狐毛順過去，又逆著撥回來，撥到屋瓦上的露水都乾了，才肯抬眼。'],
      ['jiu', '第九條尾巴，天快亮的時候長出來的。以前每回靜下來要修它，奴家就想到牠，想著想著氣就散了。'],
      ['jiu', '喏，這縷毛分你，留個念想。別弄丟了，更不准拿去塞枕頭。奴家五百年就攢出這麼一點。']] }],
  haire: [
    { hint: '想替名冊上的人做一頓飯', aff: 80, need: { item: { fish: 6, shrimp: 4 } }, reward: { aff: 4 }, lines: [
      ['haire', '名冊上的人，都是我這三百年從海裡救起來的，大多不在了。上了岸問他們想吃什麼，都說家裡的一碗魚湯。'],
      ['narr', '你和海若煮了一大鍋魚蝦湯，一碗一碗擺在後院，碗口冒著熱氣，對著東邊。'],
      ['haire', '湯涼了，我再拿去熱。燈我守了三百年，等人這種事做慣了。']] },
    { hint: '客棧的名聲，要亮得讓海上都看得見（名聲 3500）', aff: 90, cond: () => G.rep >= 3500, reward: { aff: 6, attr: ['art', 3] }, lines: [
      ['haire', '{P}，今天有位漁家的老太太來住店。她說是聽著「雲來」的名聲一路找來的。'],
      ['haire', '她兒子的名字在我冊子上，不久以前才記的。我把那一頁撕下來，給她了。'],
      ['haire', '他上岸的時候撞傷了頭，只說得出名字，問他家在哪裡，想不起來。後來跟著往南的貨船走了。'],
      ['haire', '她把那張紙摺了又摺，收進懷裡。她說，人活著就夠了，她自己去把兒子找回來。'],
      ['narr', '海若把名冊合上，放進了櫃檯的抽屜。'],
      ['haire', '往後有人問我燈塔在哪裡，我就叫他往桃溪走。']] }],
  mohui: [
    { hint: '鏡子的舊匣，在一個當舖裡', aff: 80, need: { money: 800 }, reward: { aff: 4 }, lines: [
      ['mohui', '掌櫃的，我想贖一樣東西，要八百文。……本來是六百文。我多嘴跟當舖老闆講了兩句道理。他一照鏡子，嫌自己眼袋太重，又加了我兩百文。'],
      ['narr', '當舖的夥計捧出一只舊鏡匣。莫回接過來，指尖碰了兩回才扶住匣角。'],
      ['mohui', '我來來回回走了那麼多趟。它就在這麼近的地方。']] },
    { hint: '等這間客棧，成為值得停下來的地方（客棧 5 級）', aff: 90, cond: () => G.innLevel >= 5, reward: { aff: 6, attr: ['charm', 3] }, lines: [
      ['narr', '那天打了烊，莫回站在天下名樓的匾額底下，把兩半鏡子缺口對缺口，合在了一起。'],
      ['mohui', '合起來以後，從前的事照不到了，以後的也照不到了。'],
      ['mohui', '只照得出今天。……今天也好，店裡挺熱鬧的。'],
      ['mohui', '夠了。我不再回頭了。']] }],
  tiangu: [
    { hint: '她要熬一鍋不賣的紅豆沙', aff: 80, need: { item: { redbean: 8, sugar: 6 } }, reward: { aff: 4 }, lines: [
      ['tiangu', '這一鍋不賣，我熬給自己看的。少掌櫃，你添柴，不准偷吃喔！鍋邊少了一勺，明天的碗全歸你洗！'],
      ['narr', '甜姑守著鍋，從黃昏攪到半夜。右手痠了換左手，勺子沒停過。'],
      ['tiangu', '我娘說，紅豆要熬到「起沙」才算好，人要熬到不會怕才行。這一鍋我熬到今天了。……我不怕了。'],
      ['narr', '她舀起一勺，斜著一倒。豆沙順著勺邊往下淌，找不出一顆整的豆子。']] },
    { hint: '讓她看看，這間客棧贏得了多少人（料理踢館勝 6 場）', aff: 90, cond: () => MQ26.duelWins() >= 6, reward: { aff: 6, attr: ['cook', 3] }, lines: [
      ['tiangu', '六場了耶。我當初輸給你們，還當你們是走運。'],
      ['tiangu', '本姑娘還等著看你們哪天栽跟頭，好笑上三天三夜呢！等來等去，你們家的灶倒是越燒越旺。哼。'],
      ['narr', '甜姑把娘傳下來的那柄銅勺擦了又擦，掛在了客棧的灶台上。'],
      ['tiangu', '以後我只替雲來客棧起沙。']] }],
  hailao: [
    { hint: '破浪號要修，得花一筆錢', aff: 80, need: { stone: 60, money: 600 }, reward: { aff: 4 }, lines: [
      ['hailao', '少掌櫃，大副那老媽子又來信了，整整三頁紙！頭兩頁嫌老子在岸上吃胖了，末了才說破浪號該大修，壓艙石跟工錢尾款都缺！六十塊石料，六百文，算老子跟你借的！'],
      ['player', '借你。利息拿東海的鮮魚來抵。'],
      ['narr', '船修好的那天，海老大一個人在甲板上站到天黑。舵輪就在三步外，他繞過去又繞回來，沒有去握。'],
      ['hailao', '大副說，舵是老子的位子。七個弟兄沒回來，老子握不下去。']] },
    { hint: '跟他並肩打過足夠多的硬仗（累計擊退 300 隻妖物）', aff: 90, cond: () => ((G.stats && G.stats.kills) || 0) >= 300, reward: { aff: 6, attr: ['wu', 30] }, lines: [
      ['hailao', '有三百隻了吧？老子數到一半就不數了。'],
      ['hailao', '跟你們出去打架，老子不用回頭看背後。我還當這輩子不會再有這種事了。'],
      ['narr', '海老大從船廠扛回一具舊舵輪，是破浪號大修時換下來的。咚一聲立在客棧後院，青苗剛種下的小蔥全震歪了。'],
      ['hailao', '這個空著的舵，老子肯握了。船在不在海上都不要緊。']] }],
  zhongwan: [
    { hint: '她想泡一壺桂花茶', aff: 80, need: { item: { tea: 8, osmanthus: 4 } }, reward: { aff: 4 }, lines: [
      ['zhongwan', '天闕上沒有四季，也沒有茶。過路的仙鶴老說「品茗」，我還以為茶葉是生嚼的。替仙人報了那麼久的更，他們愛喝什麼，我不知道。'],
      ['narr', '你泡了一壺桂花茶。鍾晚先倒了一杯放在對面的空位上，才捧起自己那一杯。喝一口停一停，喝到杯底只剩幾朵花。'],
      ['zhongwan', '原來桂花這麼香。……對面那杯是倒給仙人的。改不掉了。少掌櫃不用收，涼了我自己倒掉。'],
      ['player', '留著吧，不用倒。等桂花再開，我早一點泡給妳喝，一樣泡兩杯。']] },
    { hint: '等客棧蓋到雲上（客棧 6 級）', aff: 90, cond: () => G.innLevel >= 6, reward: { aff: 6, attr: ['ling', 30] }, lines: [
      ['narr', '那一夜，鍾晚提著她那口小鐘，爬上雲來仙樓的頂樓，敲了十二下。'],
      ['zhongwan', '以前在天闕報更，我都敲得很輕，怕吵醒仙人。其實那裡沒有人在聽。'],
      ['zhongwan', '今晚這十二下，我敲得很用力。樓下有人睡覺，街上有人趕路。他們聽得見。'],
      ['narr', '敲完最後一下，鍾晚解下掛鐘的紅繩，剪下一截，打了一個結。'],   // v159：專屬道具改成鐘繩
      ['zhongwan', '這段鐘繩少掌櫃替我收著。等走到真正的除夕，我們一起敲最後一更。敲完，我想留下來看看明天。']] }],
  // —— 傳說：託付＋試煉＋境界 ——
  yan: [
    { hint: '他想請一個人喝茶，也喝酒', aff: 80, need: { item: { wine: 5, tea: 5 } }, reward: { aff: 4 }, lines: [
      ['yan', '我要五罈酒，五斤茶。……別一臉肉痛，從我月俸裡扣。我沒領過月俸？那先欠著。師弟愛喝茶，我愛喝酒，三百年前就說好的，一人請一回。'],
      ['narr', '劍無歸朝著劍冢的方向擺了一桌。五罈酒他都喝了，茶一口沒動。'],
      ['yan', '茶是他的。他不來就放到涼。']] },
    { hint: '把兩樁舊債了結（打倒殭屍王、玄尾妖狐）', aff: 88, cond: () => MQ26.beat('殭屍王') && MQ26.beat('玄尾妖狐'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['yan', '將軍墳裡那一位，青丘底下那一位，當年都接過青冥劍派的劍。'],
      ['yan', '劍，我替師門收回來了。……以前的恩怨就算了，讓他們好好睡吧。'],
      ['narr', '那一夜，他擦劍擦到燈油見了底。']] },
    { hint: '等他的劍，重新回到當年的高度（武力練到上限的九成・需要多周目）', aff: 95, cond: () => MQ26.ripe('yan', 'wu', 0.9), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '後院一道劍光沖天而起，月亮切成了兩半。過了幾息，兩半才又合回去。'],
      ['yan', '三百年前，我的劍就停在這裡。師弟替我擋下那一劍的地方。'],
      ['yan', '今晚它往前走了一寸。'],
      ['yan', '第二只茶杯，往後我每天倒滿。他要是看得見，就知道我過得還行。']] }],
  yaoguang: [
    { hint: '她想嚐一嚐人間最貴的一鍋湯', aff: 80, need: { item: { lingzhi: 3, goldcarp: 2 } }, reward: { aff: 4 }, lines: [
      ['yaoguang', '小冊子上寫著「酸甜苦辣鹹鮮」，我還以為「鮮」就是魚湯多撒兩把鹽呀。阿蓮笑得扶著灶台，說真正的「鮮」，得拿頂好的料配著心意熬，才嚐得出來。'],
      ['narr', '瑤光喝了一口參魚湯，捧著碗不動了。碗裡的熱氣都散完了，手還沒放下來。'],
      ['yaoguang', '好溫潤的味道。……可我心裡還壓著另一種，說不上來，比「等」還要重一點。']] },
    { hint: '讓劍冢裡的那一縷劍意安息（打倒無名劍魄）', aff: 88, cond: () => MQ26.beat('無名劍魄'), reward: { aff: 5, attr: ['ling', 30] }, lines: [
      ['yaoguang', '劍冢裡那道劍魄，三百年了，每天夜裡都對著我的星位出一劍。'],
      ['yaoguang', '它傷不到我的。它就想問天一句「為什麼」。'],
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
      ['xiefu', '這裡的灶台，高度跟主人當年用的一樣。謝夫比主人高三寸。腰部負荷：偏高。若謝夫是血肉之軀，二百九十七年，腰骨應已報廢四次。'],
      ['narr', '謝夫花了三天，一塊石頭一塊石頭地，把灶台墊高了三寸。'],
      ['xiefu', '這是謝夫第一次，替自己做一件東西。']] },
    { hint: '歸墟的那一位，吃掉過偃師的船（打倒玄溟巨鰲）', aff: 88, cond: () => MQ26.beat('玄溟巨鰲'), reward: { aff: 5, attr: ['cook', 2] }, lines: [
      ['xiefu', '主人最後一次出海，去找一種食材。歸墟的巨鰲，吞掉了那艘船。沒有回來。'],
      ['xiefu', '謝夫不恨那隻巨鰲。機關不會恨。'],
      ['narr', '它在灶前站了一整夜。火生著，鍋是空的。']] },
    { hint: '等它的手藝，超過造它的人（廚藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('xiefu', 'cook', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '謝夫端出一道菜，誰也沒見過。菜譜上找不到，偃師的手札裡也找不到。'],
      ['xiefu', '真正的「第一千零一道」。'],
      ['xiefu', '前面一千道，主人教的。上回，煎焦的蛋餅，只算起筆。這一道，謝夫把雲來客棧一年四季的煙火味，都放進去了。是，做給你們吃的。'],
      ['xiefu', '阿蓮主廚試吃，沉默十息，評語「勉強合格」，後又多夾三筷子。謝夫的心核溫度，偏高。主人的手札裡說，這叫「高興」。']] }],
  lubu: [
    { hint: '赤兔挑嘴，他想辦一桌像樣的', aff: 80, need: { item: { beef: 6, wine: 6 } }, reward: { aff: 4 }, lines: [
      ['lubu', '少掌櫃，替吾擺一桌牛肉，上好酒！赤兔那小子近來嘴刁得很，光偷啃青苗的白菜，馬槽裡的乾草一口不碰！不是吾嘴饞，吾是吃給牠看！牠見吾吃得豪邁，戰意一起，自然就啃草了！'],
      ['narr', '呂布對著馬廄一個人吃了半夜。赤兔低頭聞了聞草料，鼻子噴了口氣，又把頭轉開了。'],
      ['player', '（草是好草。牠八成看得出來，他心裡還擱著事。）'],
      ['lubu', '……哼。隨汝。']] },
    { hint: '把鏡淵裡的那個「自己」打倒（打倒千悔魘）', aff: 88, cond: () => MQ26.beat('千悔魘'), reward: { aff: 5, attr: ['wu', 30] }, lines: [
      ['lubu', '鏡子裡那個東西，學吾學得倒像。連吾在白門樓上回頭看的那一眼，它都學去了。'],
      ['lubu', '吾一戟就把它劈了。吾後悔的事，吾自己記著，用不著旁人替吾記！'],
      ['narr', '那天夜裡，馬廄裡傳來嚼草的聲音。']] },
    { hint: '等他成為真正天下無雙的——跑堂（武力練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('lubu', 'wu', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '呂布一手托著八個盤子，一手牽著赤兔，從大堂這頭走到那頭，湯一滴沒灑，桌子一張沒倒。角落裡扛著備用木板待命的夥計，又把木板扛回去了。'],
      ['lubu', '看見沒有？天下無雙！'],
      ['lubu', '……赤兔，鞍吾擦過了，順手而已。往後汝想去哪裡，叫吾一聲。'],
      ['narr', '赤兔打了個響鼻，拿腦袋頂了他一下。']] }],
  guqu: [
    { hint: '一根配得上那把琵琶的弦，不便宜', aff: 80, need: { money: 1500 }, reward: { aff: 4 }, lines: [
      ['guqu', '打了結的弦，撐不了多久。換新弦不難。配得上第九疊的那一根，難找。'],
      ['narr', '一千五百文，你一枚一枚數出去，換回一根冰蠶絲。顧曲瞥了一眼，順手揣進了袖子。'],
      ['guqu', '少掌櫃別盯著我的袖口，我沒有要私吞。只是還不到換的時候。'],
      ['guqu', '新弦的音太亮，我的手指還跟不上。等我配得上它再換。']] },
    { hint: '讓天闕的雷聲安靜下來（打倒雷閣舊主）', aff: 88, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.bellsoul), reward: { aff: 5, attr: ['art', 3] }, lines: [
      ['guqu', '雷閣舊主在天闕打了多久的雷，就壓了我的曲子多久。'],
      ['guqu', '現在雷停了。天闕這麼安靜……我倒不知道該彈什麼了。'],
      ['player', '那就先不彈。沒有雷的天闕，也聽一會兒。']] },
    { hint: '等他的琴再沒有彈不出的音（才藝練到上限的九成五・需要三周目）', aff: 95, cond: () => MQ26.ripe('guqu', 'art', 0.95), reward: { aff: 8, rep: 150 }, lines: [
      ['narr', '顧曲把打了結的舊弦換下，接上冰蠶絲。試音的那一聲，整條街的燈都晃了一下。'],
      ['guqu', '第一個音是為這間客棧彈的。'],
      ['guqu', '聽不懂宮商角徵羽沒關係。肯坐著聽完，別在最高音的時候「咔嚓」嗑瓜子，就是我的知音了。']] }],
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
        ['jinling', '這湯太淡了！金鼎樓的湯，一口就得讓人記住。'], ['lian', '淡一點，才喝得到最後一口呀。不、不會膩嘛……'], ['aishan', '你們兩個都錯啦！湯就該大塊肉、大把香料！'],
        ['narr', '三個人一人端著一鍋湯，鍋沿碰著鍋沿，誰也不肯讓誰。'], ['player', '那就三鍋都端上桌，客人說哪鍋好就哪鍋。'], ['narr', '客人把三鍋湯倒在一塊喝了，喝完把嘴一抹：「這才對。」三個人你看我，我看你。']] },
      { hint: '三個人想合做一道菜', aff: 60, need: { item: { lamb: 3, tofu: 4, sugar: 3 } }, lines: [
        ['lian', '我來切。豆腐要切成細絲，才吸得飽湯汁。'], ['aishan', '羊肉交給我！先烤再燉，香氣才鎖得住！'], ['jinling', '收汁我來。哼，別誤會，我是怕你們糟蹋食材。'],
        ['narr', '試了一夜，砸了七鍋。第八鍋出來，沒人說話，三個人各自拿了一只碗。'],
        ['narr', '碗剛見底，金鈴頭一個又把碗伸了出去。另外兩個人笑出聲來。她瞪過去，碗沒收回來。']], reward: { rep: 40 } },
      { hint: '讓這道菜在踢館的檯面上亮相（料理踢館勝 3 場）', aff: 72, cond: () => MQ26.duelWins() >= 3 && Object.keys(G.duelResults).some(m => G.duelResults[m] === 'win' && !(typeof ARENA_MONTHS !== 'undefined' && ARENA_MONTHS.includes(+m)) && SD(+m, (G.duelDays || {})[m] || 1) > Ens.st('e1').day), lines: [
        ['narr', '料理踢館上，評審把這道菜吃完，放下了筷子。灶房那頭，三口憋著的氣一齊呼了出來。'], ['jinling', '我就說收汁要聽我的。'], ['aishan', '是炭火的功勞！'], ['lian', '……三口灶都有功勞呀。'],
        ['narr', '打那天起，雲來客棧的灶房多了一條規矩，湯要三個人都嚐過，才准出鍋。']], reward: { rep: 80, money: 300 } }] },
  e2: { name: '最後一趟鏢路', cast: ['shan', 'qing', 'moyu'], teaser: '有人託了一趟鏢，路要穿過荒山。', desc: '老鏢師、年輕劍客、山中獵戶。一個認路，一個開路，一個斷後。',
    steps: [
      { hint: '一封寄到客棧的託鏢信', aff: 45, lines: [
        ['shan', '這信……是俺從前的東家寫的。十一年前俺們最後那趟鏢，有一只箱子，到現在還埋在荒山的半路上。'], ['qing', '那還等什麼？走啊！'], ['moyu', '……荒山我熟。夜裡走山路，聽我的。'],
        ['shan', '……俺本來想一個人去的。'], ['qing', '鐵山大哥，就{你}這句話，罰酒！']] },
      { hint: '三個人一起走一趟荒山古墓（夜探並打贏一場）', aff: 58, field: { area: 'tomb', text: '鐵山、蘇嵐、墨羽之中的兩位同隊，到荒山古墓打贏一場' }, lines: [
        ['narr', '前一趟先把路探熟了，這回三個人一起上山。扒開亂石堆，鏢箱還在。封條上的字叫雨水泡糊了。'], ['moyu', '有東西跟著我們。三個，不，四個。'], ['qing', '我左邊兩個！'], ['shan', '後面交給俺！'],
        ['narr', '打完了，三個人靠著鏢箱坐下來，喘了一陣，才發覺背上全是汗，衣裳都黏在箱板上了。']], reward: { rep: 40 } },
      { hint: '把鏢送到', aff: 70, need: { money: 200 }, lines: [
        ['narr', '收鏢的是個十一歲的小姑娘，躲在她娘身後，露出半張臉。箱子撬開，裡頭只有一雙小小的虎頭鞋。'], ['shan', '……十一年了。東家信上說，這雙鞋是他當年欠閨女的滿月禮。'],
        ['narr', '小姑娘把鞋子擱在手掌上比了比，還沒有她的手掌大。她噗哧一笑，把鞋子抱在懷裡，不撒手了。'], ['qing', '路費我們自己出！就當是雲來鏢局開張！'], ['moyu', '……下回走鏢，叫我。'],
        ['narr', '鐵山把那面破鏢旗重新縫好了。這一回，旗下站著三個人。']], reward: { rep: 90 } }] },
  e3: { name: '月下三盞茶', cast: ['jiu', 'sunpo', 'baizhi'], teaser: '後院的老桃樹下，夜裡多了一張茶桌。', desc: '五百歲的狐、七十歲的婆婆、二十四歲的大夫，各自在等一個人。',
    steps: [
      { hint: '夜裡的茶桌', aff: 45, lines: [
        ['sunpo', '九娘啊，妳這茶泡得太急。茶跟人一樣，要等。'], ['jiu', '呵，婆婆，奴家活了五百年，還不懂得等？'], ['baizhi', '我師父說過，等人也得吃飯睡覺。把自己等得不成人樣，那個人回來了，認不出妳。'],
        ['narr', '三盞茶，三個人，一直坐到了深夜。']] },
      { hint: '想配一帖安神的茶方', aff: 60, need: { item: { tea: 6, lingzhi: 1, honey: 2 } }, lines: [
        ['baizhi', '婆婆夜裡睡不好，九娘是不肯睡。我想配一帖安神的茶，兩個都得喝。'], ['jiu', '加一點狐仙古林的露水。別問奴家怎麼採的。'], ['sunpo', '再壓上放了三年的陳皮。年輕人別嫌苦，苦完就回甘嘍。'],
        ['narr', '那一壺茶，客棧裡人人都分到了一杯。當晚大堂的燈熄得早，鼾聲也起得早。']], reward: { rep: 40 } },
      { hint: '秋天的晴夜，三個人一起賞月（秋天）', aff: 72, cond: () => State.season() === 2 && G.weather === 'sunny', lines: [
        ['narr', '那一夜的月亮特別大，屋瓦都照白了。三個人並排坐在屋頂上，誰也沒有先開口。'], ['sunpo', '婆婆等的那個人，不會回來嘍。倒是把妳們兩個等來了。'], ['jiu', '……哼，說得好像奴家會哭一樣。'], ['baizhi', '九娘姐，妳的尾巴露出來了。'],
        ['narr', '月下三盞茶，後來成了雲來客棧每年中秋的規矩。']], reward: { rep: 90 } }] },
  e4: { name: '戲台上下', cast: ['ruyan', 'hongxiao', 'xiaoqi'], teaser: '說書的、跳舞的、耍雜技的，誰該排第一個上台？', desc: '一張嘴、一雙舞鞋、一串銅板。戲台只有一個，脾氣卻有三個。',
    steps: [
      { hint: '誰壓軸', aff: 45, cond: () => G.innLevel >= 4, lines: [
        ['hongxiao', '壓軸當然是舞。客人看完舞，才肯掏賞錢。'], ['ruyan', '壓軸得是說書。少了那句「且聽下回分解」，客人明天還來嗎？'], ['xiaoqi', '那、那我可以開場嗎？我接碗不會掉的！'],
        ['narr', '兩個大人同時轉過頭：「{你}排中間！」']] },
      { hint: '三個人要排一齣新戲，得置辦行頭', aff: 60, need: { money: 500 }, lines: [
        ['ruyan', '我說故事，紅綃跳故事裡的人，小七……小七演那隻偷桃的猴子。'], ['xiaoqi', '為什麼我是猴子！'], ['hongxiao', '猴子討喜。少囉嗦，把這身行頭穿上。'],
        ['narr', '排練的那幾天，後院摔破了十一只碗。陸小七說是猴子摔的。']], reward: { rep: 40 } },
      { hint: '在節慶的日子登台（任何一個節日當天）', aff: 72, cond: () => !!State.festival(), lines: [
        ['narr', '醒木一拍，紅裙一旋，一串銅板飛上了半空。'], ['narr', '台下有人夾著一塊肉忘了往嘴裡送。路過的行商也擠在門口，貨擔都沒卸，不肯走。'], ['ruyan', '欲知後事如何——'], ['hongxiao', '——明晚再來。'], ['xiaoqi', '記得帶賞錢！'],
        ['narr', '從那天起，三個人不吵誰壓軸了，改吵謝幕時誰站中間。']], reward: { rep: 100, money: 300 } }] },
  e5: { name: '一畝三分地', cast: ['miao', 'laohuai', 'aniu', 'qiushui'], teaser: '後院角落那塊荒地，有人想把它種起來。', desc: '種田的、種樹的、挑擔的、打魚的。四雙手，要讓一塊死地活過來。',
    steps: [
      { hint: '後院的荒地', aff: 40, lines: [
        ['miao', '吶，這塊地種什麼死什麼。土是酸的啦。'], ['laohuai', '土酸，不礙事。老漢接過的那些樹，根都往酸土裡扎。'], ['aniu', '俺去河邊挑淤泥！一天二十擔！'], ['qiushui', '我知道哪段河的泥最肥。{你}跟著我的船走。'],
        ['narr', '四個人蹲在地頭，腦袋湊成一圈，拿樹枝在土上畫過來畫過去。']] },
      { hint: '要肥、要石、要種子', aff: 55, need: { stone: 30, item: { fish: 5, veg: 6 } }, lines: [
        ['narr', '魚骨漚了肥，石頭壘成田埂，河泥翻了三遍。阿牛的肩膀磨掉了一層皮。'], ['laohuai', '{你}慢點挑，地又不會跑。'], ['aniu', '俺不累！'], ['miao', '……你們看。'],
        ['narr', '翻開的土裡鑽出了一條蚯蚓。四個人圍成一圈，看著牠從這塊土拱進那塊土。']], reward: { rep: 30 } },
      { hint: '等到第一次收成（客棧 3 級、春夏兩季）', aff: 68, cond: () => G.innLevel >= 3 && State.season() <= 1, lines: [
        ['narr', '那塊地長出來的第一批菜，比別處的都小。'], ['miao', '可是甜。'], ['qiushui', '跟河水一樣甜。'], ['laohuai', '明年老漢要在地頭接一棵桃樹。'], ['aniu', '俺娘說，自己種的菜吃了不生病！'],
        ['narr', '那一頓，四個人吃光了整塊地的收成。少掌櫃一片葉子都沒搶到。']], reward: { rep: 80, items: { peach: 4, veg: 10 } } }] },
  e6: { name: '絕頂之約', cast: ['yan', 'yaoguang', 'lubu'], teaser: '三個不該出現在同一間客棧的人，約了一場架。', desc: '劍仙、謫仙、戰神，個個天下第一，從來沒有人敢陪他們喝酒。',
    steps: [
      { hint: '大堂裡的三張桌子', aff: 50, lines: [
        ['lubu', '那個白頭髮的！聽說{你}的劍很快？'], ['yan', '比{你}端盤子快一點。'], ['yaoguang', '兩位要動手的話，先把帳結了好不好？星象說，今晚會打破十七只碗。'],
        ['narr', '三個人各佔一張桌子。滿大堂的客人喝湯，沒一個敢出聲。'], ['player', '要打上山打去，別在店裡打。']] },
      { hint: '三個人一起去一趟孤峰劍冢（夜探並打贏一場）', aff: 65, field: { area: 'sword', text: '劍無歸、瑤光、呂布之中的兩位同隊，到孤峰劍冢打贏一場' }, lines: [
        ['narr', '從孤峰劍冢回來以後，呂布嚷著沒打過癮，三個人又自己上了一次山。那一夜打成什麼樣，沒人看清。只見山頂的雲被劈開了三次，又合上三次。'], ['lubu', '哈哈哈哈！痛快！'], ['yan', '{你}的戟比傳聞裡重。'], ['yaoguang', '兩位都沒有贏喔。贏的是我，我一只碗都沒有打破。'],
        ['narr', '回客棧的路上，三個人頭一回走成了一排。']], reward: { rep: 100 } },
      { hint: '打完架，該喝酒了', aff: 80, need: { item: { wine: 9 } }, lines: [
        ['narr', '那天晚上，三個人喝了九罈酒。第七罈，呂布說起了赤兔的事。第八罈，劍無歸說出了師弟的名字。'], ['yaoguang', '我沒有醉。星星本來就會轉。'], ['lubu', '白頭髮的，下回再打！'], ['yan', '……下回改喝茶。'],
        ['narr', '隔天，三個天下第一都沒起床。呂布的跑堂活，阿蓮一個人扛了。']], reward: { rep: 150 } }] },
  m1: { name: '守脈三人', main: 'x2', cast: ['tie', 'xuan', 'miao'], get teaser() { return Ens.sagaOn('x2') ? '仙脈光靠釘子鎮不住，還得有人守著。' : '打鐵的、修道的、種田的，這三個人湊在一起能聊什麼？'; }, desc: '主線「仙脈暴走」熔岩深淵那一段的一部分。打鐵的認得石頭，修道的認得靈氣，種田的認得土。三個人合起來，才看得懂地底下那條仙脈。',
    steps: [
      // v202：熔岩石魔已經倒下、釘子已經插回去以後才演到的，換一種說法
      { hint: '仙脈的事三個人各懂一部分', aff: 45, cond: () => Ens.sagaOn('x2'), get lines() { const fixed = Story.boss('lavagolem'); return [
        ['tie', fixed ? '礦坑最底下那根釘子都插回去了啊！我今天又去敲了一圈，那邊的石頭聲音還是不對，裡頭空空的。' : '後山礦坑啊，越往有火的那一層走，石頭敲起來越不對勁，裡頭空空的。'], ['xuan', '石頭是實心的。空的是裡頭的氣，仙脈的氣被抽走了。'], ['miao', '難怪喔，後山的桃樹這兩年開花，一年比一年晚。'],
        ['narr', fixed ? '三個人把各自知道的事攤在桌上，你一筆我一筆，拼出了一張誰也沒見過的圖。釘子是插回去了，圖上最不對勁的地方，還是礦坑最底下的熔岩深淵。' : '三個人把各自知道的事攤在桌上，你一筆我一筆，拼出了一張誰也沒見過的圖。最不對勁的地方，就在礦坑最底下的熔岩深淵。']]; } },
      { hint: '熔岩深淵安靜下來以後，三個人一起下一趟後山礦坑（夜探並打贏一場）', aff: 58, cond: () => !!(G.dungeon && G.dungeon.bosses && G.dungeon.bosses.lavagolem), field: { area: 'quarry', text: '熔岩深淵安靜下來以後，姜鐵兒、玄塵、青苗之中的兩位同隊，到後山礦坑打贏一場' }, lines: [
        ['narr', '往下的路清乾淨以後，三個人一起走到了礦坑最底下。熔岩深淵裡，那根刻著「地火」的石柱從柱腳亮起，一寸一寸亮到頂。'], ['xuan', '就是這裡！這根鎮脈釘底下，是仙脈分出來的一處「脈眼」。'], ['tie', '石頭我來墊，符{你}來補，苗丫頭妳嘛……'], ['miao', '我有桃核！埋在釘子腳下。土裡有根，仙脈的氣才不會跑掉。'],
        ['narr', '符補好了，石頭墊穩了，桃核也埋進了土裡。腳下悶悶地一震，地底那股繃著的勁鬆了，石縫裡的沙子簌簌往下落。']], reward: { rep: 60 } },
      { hint: '守脈要用的東西', aff: 70, need: { stone: 50, item: { lingzhi: 2, peach: 3 } }, lines: [
        ['narr', '三個人後來又下去看過。那根釘子比上一次亮，不點燈也照得見彼此的臉。'], ['tie', '成了！這根釘子以後不用我們補了，它自己站得穩！'], ['xuan', '這麼多年，怕是沒有人像這樣守過仙脈。'], ['miao', '那當然啦。別家客棧，誰會讓打鐵的、修道的、種田的坐同一桌呀？'],
        ['narr', '（「仙脈暴走」：熔岩深淵的脈眼以後有人守著了）']], reward: { rep: 120 } }] },
  m2: { name: '兩張帖子之間', main: 'x1', cast: ['mo', 'shenyan', 'ruyan'], get teaser() { return Ens.sagaOn('x1') ? '仙盟和玄冥宗各說各的道理。有三個人決定自己去查。' : '看帳的、辦案的、說書的，三個人都愛追根究柢。'; }, desc: '主線「仙魔之約」的旁支。一個會看帳，一個會查案，一個會聽人說話。兩邊都不肯說出來的那一半，要從字裡行間去找。',
    steps: [
      { hint: '帳、案、話', aff: 45, cond: () => Ens.sagaOn('x1'), lines: [
        ['mo', '在下查了仙盟二十多年前的舊帳。買進的靈石數目對不起來，少掉的那些去向不明。'], ['shenyan', '二十多年前，玄冥宗十一個人在桃溪附近失蹤。舊案卷我翻遍了，沒有人報過案。'], ['ruyan', '南來北往的說書人，張口就是「仙魔不兩立」。最老的那個版本，可不是這樣講的。'],
        ['narr', '三個人對看了一眼。仙盟和玄冥宗檯面上爭的那些，底下還壓著一層。']] },
      { hint: '打聽消息要花錢', aff: 58, need: { money: 600 }, lines: [
        ['narr', '白墨抄回來一本帳，沈硯帶回來一疊口供，柳如煙記下了十七個版本的同一個故事。'], ['mo', '少掉的靈石，全埋進了仙脈裡。仙盟嘴上說要封，二十年之約以前，卻一直拿靈石「餵」它。'], ['shenyan', '失蹤的十一個人，是自己走進仙脈裡的。立約以前，玄冥宗拿自己人的命換時間。'], ['ruyan', '最老的那個版本裡，仙和魔是一個師門出來的，好多代以前的事了。分家那天，就在一間客棧裡。'],
        ['narr', '三個人都沒有說出那間客棧的名字。']], reward: { rep: 60 } },
      { hint: '把查到的事，當面告訴那兩個人（聽過兩邊的私心之後）', aff: 70, cond: () => !!(Story.f('sxXian2') && Story.f('sxMo2')) && Story.dayAfter('sxPrivDay') && !Story.f('sagaFinale'), lines: [
        ['narr', '衛清商和殷照夜頭一回坐在同一張桌子的同一側，把桌上的三樣東西，一樣一樣看完了。'], ['shenyan', '我辦案只認一條。兩邊都沒說實話，真相就在中間。'], ['mo', '這筆帳在下替兩位算過了。兩個舊法子當年都撐不過幾年。二十年前兩邊去找雲來子立約，也是不得已。'],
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
  lian:     { 2: { type: 'sell', cu: '家常', n: 50, text: '包袱她還不敢拆，說要先讓客人吃到林家的家常味' } },
  qing:     { 1: { type: 'hunt', n: 6, text: '回山之前想把劍練熟：帶{她|他}夜探' }, 2: { type: 'hunt', tag: 'beast', n: 5, text: '屋頂上練不出實戰的劍：帶{她|他}去對付野獸' }, 3: { type: 'work', n: 5, text: '劍試的日子快到了，{她|他}想照常跑幾天堂，把心靜下來' } },
  mo:       { 2: { type: 'serve', n: 150, text: '那本帳{她|他}一直收著，等客棧的客人多起來' }, 3: { type: 'work', n: 6, text: '消息還沒到，{她|他}只能照常上工等著' } },
  miao:     { 1: { type: 'visit', area: 'river', n: 2, text: '桃樹的根一路伸到河邊：帶她去桃溪河畔找找' }, 2: { type: 'talk', who: 'laohuai', text: '後院種了一輩子樹的槐伯，也許認得那棵桃樹',
    // v161（作者 2026-12-20）：夜裡找槐伯聊，真的演一場（原本只在背後打勾）
    ask: [['narr', '你跟槐伯說起青苗在老桃樹底下挖到的陶罐，還有那塊刻著「桃兒」的瓦片。'],
      ['laohuai', '桃兒？這名字老頭子沒聽過。'],
      ['laohuai', '那丫頭前幾天也跑來問。老頭子答不上來，看她眼巴巴的，只好摸摸她的頭。'],
      ['laohuai', '那棵桃樹嘛，老頭子年輕時挑果子來鎮上賣就見過嘍，那時候它就這麼老。樹皮上的紋路騙不了人，它比老頭子的爺爺還要老。'],
      ['laohuai', '桃樹活不了這麼久的。老頭子種了一輩子樹，就見過這一棵。'],
      ['player', '那鎮上還能問誰？'],
      ['laohuai', '鎮口有個老翁，天天在那兒曬太陽，九十多歲嘍。他家祖上一直住在鎮上，老一輩的事，一代一代傳下來的。你帶那丫頭去問問他。'],
      ['narr', '槐伯說完，轉頭看著後院那棵老桃樹。你再跟他說話，他沒聽見。']] }, 3: { type: 'work', n: 5, text: '她想在田裡多待幾天，等那個聲音' } },
  shan:     { 1: { type: 'hunt', n: 5, text: '那少年在打聽一趟舊鏢路：帶鐵山夜探，把路重走一遍' }, 3: { type: 'visit', area: 'quarry', floor: ['q1', 'q2'], n: 2, text: '話說開了，那孩子還沒走：帶鐵山去後山礦坑走走' } },
  jiu:      { 2: { type: 'sell', cat: '茶酒', n: 20, text: '樑上的東西她不急著拿，想先看看客人在這裡喝酒的樣子' }, 3: { type: 'visit', area: 'fox', floor: ['f1', 'f3'], n: 2, text: '答案在狐仙古林：帶她回去走一趟' } },   // v222：原本是打贏四場就辦妥，到了當地沒有對話
  tie:      { 2: { type: 'visit', area: 'quarry', floor: ['q2', 'q3'], n: 2, text: '她想換一批好鐵再打一次：帶她去後山礦坑' } },
  xuan:     { 1: { type: 'hunt', tag: 'undead', n: 5, text: '符要畫得端正，得先在亡者身上試過：帶{她|他}夜探' }, 3: { type: 'hunt', tag: 'spirit', n: 5, text: '那道符只對鬼魅有用：帶{她|他}去試' } },
  jinling:  { 2: { type: 'sell', cat: '點心', n: 20, text: '粥的味道找回來了，她想把點心也做出味道' }, 3: { type: 'visit', area: 'market', floor: 'market', n: 2, text: '字條上寫著鄰縣的柳橋頭，她還拿不定主意：帶她去夜市走走' } },
  shenyan:  { 2: { type: 'hunt', n: 6, text: '{她|他}想回山上把那天的路再走一次：帶{她|他}夜探' }, 3: { type: 'work', n: 5, text: '{她|他}要想一想，先照常上工幾天' } },
  ruyan:    { 1: { type: 'visit', area: 'market', floor: 'market', n: 2, text: '戲單上的班子，夜市裡也許有人記得：帶她去打聽' }, 2: { type: 'serve', n: 200, text: '師姊還是沒有消息，等客棧的客人多起來' }, 3: { type: 'work', n: 5, text: '那半句詞，她想在台前慢慢磨出來' } },
  aishan:   { 1: { type: 'sell', cu: '沙海', n: 15, text: '夾層縫得很密，他不急著拆，想先讓鎮上嚐嚐沙海的味道' }, 3: { type: 'visit', area: 'river', n: 2, text: '橋頭那戶人家住在河邊：帶他去一趟' } },
  baizhi:   { 2: { type: 'visit', area: 'fox', floor: ['f2', 'f1'], n: 2, text: '師父教她認的第一味藥長在古林裡：帶她去採' } },
  moyu:     { 3: { type: 'hunt', tag: 'beast', n: 8, text: '弓弦要用獸筋來絞：帶他夜探獵獸' } },
  aniu:     { 1: { type: 'work', n: 6, text: '別讓他半夜再去碼頭，讓他在客棧好好上工' } },
  sunpo:    { 2: { type: 'sell', cat: '茶酒', n: 25, text: '等客棧的茶賣得熱鬧起來，她才肯把東西拿出來' } },
  hongxiao: { 1: { type: 'work', n: 5, text: '陪她熬夜之前，先讓她在台上把身段找回來' }, 2: { type: 'serve', n: 200, text: '要一個夠熱鬧的晚上，等客棧的客人多起來' } },
  xiaoqi:   { 1: { type: 'visit', area: 'market', floor: 'market', n: 3, text: '那個攤子在夜市深處：帶他去看個清楚' }, 2: { type: 'work', n: 5, text: '紙條他還不敢看，先讓他上工分分心' } },
  qiushui:  { 2: { type: 'visit', area: 'river', n: 3, text: '那盞燈要在下游的河面上點：帶她去桃溪河畔' } },
  laohuai:  { 2: { type: 'work', n: 6, text: '樹要人天天看著，讓他在田裡多待幾天' } },
  xiefu:    { 2: { type: 'sell', n: 80, text: '要改寫心核裡的做法，它得先記下八十道菜出鍋時客人的表情' } },
  yaoguang: { 2: { type: 'serve', n: 200, text: '那一頁的答案在客人身上，她想多看一些人吃飯的樣子' } },
  yan:      { 2: { type: 'area', area: 'sword', n: 4, text: '那句話指的是孤峰劍冢：帶他回去一趟' } },
  lubu:     { 2: { type: 'visit', area: 'hulao', floor: ['h1', 'h2'], n: 2, text: '赤兔夜裡不安分：帶他回虎牢古關走走' } },
  haire:    { 2: { type: 'visit', area: 'guixu', floor: ['gx1', 'gx3'], n: 2, text: '名冊泡爛的頭幾頁還夾在燈塔的石縫裡：帶她回去取' } },
  mohui:    { 2: { type: 'visit', area: 'jing', floor: ['jy1', 'jy2b'], n: 2, text: '說那句話以前，{她|他}想先回鏡淵看看：帶{她|他}去' } },
  tiangu:   { 2: { type: 'sell', cat: '甜品', n: 25, text: '她想先看看客人吃她的甜品是什麼臉' } },
  hailao:   { 2: { type: 'visit', area: 'river', n: 3, text: '信上約在河口碰頭：帶他去桃溪河畔' } },
  zhongwan: { 2: { type: 'work', n: 10, text: '答應要陪她回天闕，得先把客棧這幾天的事忙完' } },
  guqu:     { 1: { type: 'serve', n: 300, text: '{他|他}要聽夠三百位客人的聲音' }, 2: { type: 'work', n: 6, text: '斷弦拿出來了，{他|他}想在台上再坐幾天' } },
};

// v218（作者 2026-12-27「到桃溪河畔後探索，直接觸發任務步驟解決，沒有對話是正常的嗎?」）：帶去當地的那幾步，每一趟到了都演一小段
//   鍵是「夥伴id.第幾步」，裡面一列是一趟。說話的人寫成物件的是路人：{ name, as: [客人類型, 挑哪一種樣子] }，樣子由 ui-07 的 Talk159.npc 挑
//   比 MQ27_TASKS 的 n 少寫一趟的（陸小七、海老大）：最後一趟就在當地演這一步原本的劇情（MATE_QUESTS 的 lines）
const MQ27_TRIPS = (() => {
  const PORRIDGE = { name: '粥攤老闆', as: ['merchant', { g: 'm', n: null }] }, PEDDLER = { name: '賣藥的', as: ['doctor', { g: 'm' }] }, ESCORT = { name: '鏢師', as: ['escort', { g: 'm' }] };
  return {
    'miao.1': [
      [
        ['narr', '青苗脫了鞋，兩隻腳踩進溪邊的泥裡，十根腳趾一縮一縮的。'],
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
        ['narr', '石燈籠一盞一盞亮起來。兩隻小狐狸跟在胡九娘後面，盯著她的尾巴看，看到第八條，又從頭看了一遍。'],
        ['jiu', '別數了，就八條。'],
        ['narr', '其中一隻湊上來，用鼻子在她的裙子後面頂來頂去，好像在找還有一條藏到哪裡去了。'],
        ['jiu', '五百年前奴家走這條路，兩邊的狐狸頭都不敢抬。哪有誰敢湊得這麼近。'],
        ['player', '那條尾巴拿回來，牠們就不敢了。'],
        ['jiu', '是啊。來之前，奴家還挺想再走一次那樣的路。'],
        ['narr', '小狐狸找累了，趴下來，把頭枕在她的尾巴上。她站在原地等了一會兒，沒有把尾巴抽走。'],
        ['jiu', '……先不想了。下回陪奴家走遠一點，到狐火溪谷去。那裡有個地方，奴家好多年沒去看過了。'],
      ],
      [
        ['narr', '胡九娘沿著溪走，走到一塊大石頭前面停下來。石頭中間凹了一塊，積滿了落葉。'],
        ['jiu', '奴家以前就坐在這裡修尾巴。一坐就是好幾年，石頭都坐凹了。'],
        ['player', '坐那麼久，都在想什麼？'],
        ['jiu', '想成仙啊。九條尾巴修滿了就去渡劫，渡過了就是神仙。'],
        ['player', '成仙以後呢？'],
        ['jiu', '……以後？奴家倒是沒想過。'],
        ['narr', '她拿袖子把落葉掃掉，坐了上去。坐沒多久又站起來，揉了揉腰。'],
        ['jiu', '又冷又硬。以前到底是怎麼坐得住的？'],
        ['player', '店裡靠窗那張椅子有墊子，回去坐那張。'],
        ['jiu', '那張本來就是奴家的。'],
        ['jiu', '走吧，回客棧。奴家想把樑上那個木匣拿下來，再看一看。'],
      ],
    ],
    // v223（作者 2026-12-28「六位十二段照抄進遊戲，海若走到燈塔，莫回走到戲台」）：這六位原本也是打贏幾場就辦妥，到了當地沒有對話
    'shan.3': [
      [
        ['narr', '鐵山一到石場就捲起袖子，把擋路的石頭一塊一塊搬到旁邊。'],
        ['player', '我們又不是來整地的。'],
        ['shan', '俺曉得。手上沒東西，俺心裡慌。'],
        ['narr', '搬到第七塊，他抱著石頭站住了。'],
        ['shan', '今兒個早上，那孩子在後院練刀。他爹走的時候他才六歲，沒人教過他。起手那一下，跟老周一個樣。'],
        ['shan', '就是腰沒轉，全靠胳膊使勁。再這麼練兩年，肩膀要廢。'],
        ['player', '那你去教他。'],
        ['shan', '他爹是替俺死的。俺拿什麼臉當人家師父。'],
        ['player', '老周的刀法，現在還有誰會？'],
        ['narr', '鐵山張了張嘴。他把那塊石頭抱到路邊，彎下腰擺好，又拿腳踩了踩，怕它滾。'],
        ['shan', '……就剩俺了。小掌櫃，灶房那根擀麵杖，明兒早上借俺用用。'],
      ],
      [
        ['narr', '礦車旁邊丟著一根舊鎬柄。鐵山撿起來擺了個架勢，比到一半又收了回去。'],
        ['player', '教到哪裡了？'],
        ['shan', '老周的刀一共六招，五招都教了。那小子學得快，罵兩句就改過來。'],
        ['player', '還有一招呢？'],
        ['shan', '最後那一招，是回過頭去擋人用的。'],
        ['narr', '他把鎬柄靠回礦車邊上。鎬柄滑下來，他扶起來，又滑下來。'],
        ['shan', '黑風口那天，老周使的就是這一招。俺不想那孩子哪天也用得上。'],
        ['player', '他要是真碰上了，又不會呢？'],
        ['narr', '坑道頂上滴下幾滴水，打在礦車上。鐵山把鎬柄又拿了起來。'],
        ['shan', '教。教完再跟他說一句，打不過就跑，貨不要了。'],
      ],
    ],
    'tie.2': [
      [
        ['narr', '姜鐵兒走兩步就蹲下去撿一塊鐵，貼在耳朵旁邊，拿小錘子敲一下。'],
        ['tie', '這塊悶悶的，不要。這塊也不要。'],
        ['player', '那這塊呢？'],
        ['tie', '少掌櫃，那是石頭啦！'],
        ['narr', '敲到第十幾塊，錘子底下「叮」的一聲，順著坑道一路傳進去。'],
        ['tie', '就是這種！你聽到了沒有！'],
        ['player', '聽到了。夠打一把劍嗎？'],
        ['tie', '還差一截。下次再往裡面走，河邊說不定有更好的！'],
      ],
      [
        ['narr', '暗河邊的岩壁裂了一道口子，裡面露出黑亮的礦。姜鐵兒敲下一塊，聽完一聲，又敲了一聲。'],
        ['tie', '好鐵！跟我爹壓箱底的那幾塊一樣好！'],
        ['narr', '她把鐵往布袋裡裝，裝到第三塊，手停在袋口。'],
        ['tie', '少掌櫃，我爹打那把劍，每一次用的都是這種鐵。'],
        ['tie', '他打了十幾年，錘子比我穩多了。還不是打一把裂一把。'],
        ['player', '鐵沒有錯，錘也沒有錯。'],
        ['tie', '那就剩下圖了。可是那張圖我爹改了一百多次耶！'],
        ['player', '圖還在我那裡。回去我再看一遍。'],
        ['tie', '好！你看圖，鐵我來揹，全部都我揹！'],
      ],
    ],
    'baizhi.2': [
      [
        ['narr', '霧濃得看不見自己的鞋。白芷彎著腰往前走，一路撥開竹根旁邊的草。'],
        ['player', '那味藥長什麼樣子？'],
        ['baizhi', '葉子跟野蘿蔔差不多。我三歲頭一回去挖，拖了一整籃回去，全是野蘿蔔。'],
        ['player', '妳師父罵妳了？'],
        ['baizhi', '沒有，他拿去煮湯了。他說認錯了不要緊，先吃飽，明天再去挖。'],
        ['narr', '撥到竹林盡頭，她直起腰來。兩隻手都是泥，籃子是空的。'],
        ['baizhi', '這裡太陰，它不愛長。改天再來，我們換個地方找。'],
      ],
      [
        ['narr', '剛過牌坊，白芷就站住了。石燈籠後面的水溝邊長著一大片綠葉子，比膝蓋還高。'],
        ['player', '上次我們不是從這裡走過去的？'],
        ['baizhi', '走過去，又走回來。兩趟都沒看見。'],
        ['narr', '她蹲下來挖了一根，撥掉土，湊到鼻子底下聞。'],
        ['baizhi', '是它。師父教我認的時候，也是在水溝邊。'],
        ['player', '叫什麼名字？'],
        ['baizhi', '不告訴你。你聽了會笑。'],
        ['narr', '她一共挖了五根，拿布包好，放進藥箱。手碰到針包，又縮回來，在衣襬上擦了擦泥。'],
        ['baizhi', '師父的針，那天急著用，只拿酒擦過。回去燒壺水，我好好洗一遍。'],
      ],
    ],
    'lubu.2': [
      [
        ['narr', '一進關，呂布就把韁繩鬆了。赤兔自己往前走，走到一片塌掉的馬廄前面，低頭去拱地上的碎石頭。'],
        ['lubu', '哈哈哈！汝還記得！少掌櫃，赤兔從前的槽就擺在這裡！'],
        ['narr', '赤兔拱開石頭，底下只有沙。牠噴了口氣，沙子全吹到呂布的鞋上。'],
        ['player', '牠大概在問，草料怎麼沒了。'],
        ['lubu', '……汝替吾跟牠說。吾說不出口。'],
        ['narr', '你還沒想好怎麼開口，赤兔先掉了頭，朝著東邊叫了起來。'],
        ['lubu', '到了這裡還是往那邊看？怪了。再往東，吾也想不出有什麼。'],
      ],
      [
        ['narr', '這次赤兔沒有去找馬廄。牠一路上了烽火台，繞過那堆火，停在最東邊的牆垛前面。'],
        ['player', '東邊的天上，是不是有一道白的？'],
        ['narr', '荒原盡頭有一道白線，比韁繩還細。赤兔對著它叫了一聲，白線亮了一下，又暗了。'],
        ['narr', '呂布的手摸上了自己的脖子。'],
        ['player', '呂布？'],
        ['lubu', '無事。這裡風大。'],
        ['lubu', '吾還當牠是想念這座關。……回去吧，明日靠窗那桌，客人說好了要來。'],
        ['narr', '下烽火台的時候，他走在赤兔的東邊，拿身子擋住了牠的眼睛。'],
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
        ['haire', '下次陪我走到塔那邊。名冊的頭幾頁，我夾在那裡。'],
      ],
      [
        ['narr', '海若沒有上塔。她繞到背風的那一面蹲下來，把手伸進一道石縫，一直伸到肩膀。'],
        ['haire', '在這裡。那時候怕風吹走，塞得太裡面了。'],
        ['narr', '她摸出一疊黏在一起的紙，邊角都爛了，上面結著一層白白的鹽。'],
        ['player', '先別掀，一掀就破。回去拿米湯托平了再看。'],
        ['haire', '好。'],
        ['narr', '塔頂的燈掃過來，照在那疊紙上，紙裡透出一點墨色。'],
        ['haire', '有字。'],
        ['narr', '她兩隻手把紙捧在胸前，往回走了兩步，又站住了。'],
        ['haire', '{P}，這條路我走了三百年，沒有跌倒過。今天你扶著我走。'],
      ],
    ],
    'mohui.2': [
      [
        ['narr', '莫回一走進長廊，兩邊的碎鏡全下起了雪。每一片裡面都有同一間小客棧，門關著。'],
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
        ['narr', '前面有個賣粥的攤子，鍋蓋一掀，白煙冒了出來。金鈴腳跟一轉，往另一邊走。'],
        ['player', '那攤是賣粥的。'],
        ['jinling', '我看到了！我又不餓！……栗子給我一顆。'],
      ],
      [
        ['narr', '又走到那個賣粥的攤子。這次金鈴沒有轉彎，在攤子前面站住了。'],
        [PORRIDGE, '姑娘，來一碗？剛滾的。'],
        ['jinling', '我問一下。鄰縣的柳橋頭，走過去要多久？'],
        [PORRIDGE, '那不遠。天亮出門，吃午飯以前就到了。'],
        ['jinling', '……這麼近啊。'],
        ['narr', '她從口袋裡摸出一顆糖，剝開糖紙，看了看，又包了回去。'],
        ['player', '哪天想去，跟我說一聲，我准妳的假。'],
        ['jinling', '誰、誰說我要去了！我就是問問路！'],
      ],
    ],
    'ruyan.1': [
      [
        ['narr', '柳如煙今晚走得慢，聽見外地口音的攤販，就停下來聊兩句。'],
        ['ruyan', '大叔，{你}走南闖北的，聽過慶雲班嗎？唱戲的。'],
        [PEDDLER, '慶雲班？十幾年沒聽人提過嘍。不是台塌了，人都散了嗎？'],
        ['ruyan', '是啊，散了。我想知道他們散了以後，都去了哪裡。'],
        ['narr', '賣藥的說不曉得。柳如煙還是掏錢買了他一帖膏藥。'],
        ['player', '妳又沒有哪裡痠。'],
        ['ruyan', '跟人家打聽了半天，總不好空著手走嘛。少掌櫃，下回再陪我來問問別攤。'],
      ],
      [
        ['narr', '酒攤上坐著兩個歇腳的鏢師，正在講路上的笑話。柳如煙端著茶湊了過去。'],
        [ESCORT, '我們鏢局有個老哥，走山路走到一半會翻兩個跟斗，說不翻腿要生鏽。'],
        ['ruyan', '他翻完是不是還要亮個相，擺好了才肯往下走？'],
        [ESCORT, '咦，姑娘妳怎麼知道？'],
        ['narr', '柳如煙沒答話。她從袖子裡抽出小本子，背過身翻到最後面，拿硃筆畫了一個圈。'],
        ['player', '找到人了？'],
        ['ruyan', '找到一個。是我們班的武生，我小時候叫他師叔。……嘻，這麼多年了，他還在翻。'],
        ['narr', '她把本子合上，裡面夾的一張紙露出一角，邊上燒得焦黑。'],
        ['ruyan', '少掌櫃的眼睛真尖。這裡人多，回去我再拿給你看。'],
      ],
    ],
    'aishan.3': [
      [
        ['narr', '順著溪岸往上走，就看得到鎮口的三孔橋。艾山從懷裡掏出那塊桃木小牌，舉高了跟橋比。'],
        ['aishan', '一個孔，兩個孔，三個孔！真的是同一座！'],
        ['player', '橋頭那圈矮牆，應該就是葉家了。要過去嗎？'],
        ['aishan', '等、等一下！少掌櫃，娘的娘，你們這邊怎麼叫？'],
        ['player', '外婆。'],
        ['aishan', '外婆。外婆好，我是阿蓁的兒子……不行不行，講太快了，會嚇到老人家！今天先練習，下次再過去！'],
      ],
      [
        ['narr', '這次艾山一路走到了橋頭。院門關著，矮牆裡一盞燈都沒點。'],
        ['aishan', '外婆好！我是阿蓁的兒子，我叫艾山！……少掌櫃，我練了好幾天，這次沒有講太快吧？'],
        ['player', '剛剛好。'],
        ['narr', '他舉起手要敲門，看見自己指甲縫裡都是孜然，又放下來，在褲子上擦。'],
        ['player', '燈都熄了，這時候敲門會把人嚇醒。改天挑個白天再來吧。'],
        ['aishan', '對，老人家要睡覺！白天來，我先把手洗乾淨！'],
        ['narr', '他踮起腳往牆裡看。院子裡有一棵桃樹，枝子伸到了牆外頭。'],
      ],
    ],
    'xiaoqi.1': [
      [
        ['narr', '陸小七帶著你一路鑽到夜市最裡面。牆角只有一塊空地，地上留著兩道車輪印。'],
        ['xiaoqi', '咦？前幾天明明在這裡的。'],
        ['player', '{你}到底看到了什麼？'],
        ['xiaoqi', '沒什麼啦，八成是我眼花！少掌櫃，那邊有人在吞火，吞得比我還假。走走走，去看！'],
      ],
      [
        ['narr', '牆角還是空的。隔壁賣糖葫蘆的大嬸說，那個賣舊貨的到處換地方擺，貨沒賣完，過幾天總會繞回來。'],
        ['xiaoqi', '喔，這樣啊。'],
        ['narr', '他把這幾天的賞錢掏出來，一枚一枚數過去，數完又塞回口袋。'],
        ['player', '{你}想買什麼？'],
        ['xiaoqi', '沒有啊！我是在數夠不夠請你吃糖葫蘆。……不夠。少掌櫃，你請我。'],
      ],
    ],
    'qiushui.2': [
      [
        ['narr', '秋水沿著溪岸往下游走，走到河道轉彎的地方停住，蹲下來把手伸進水裡。'],
        ['qiushui', '水涼了。這幾天不會下雨。'],
        ['player', '那盞燈，妳想好了嗎？'],
        ['qiushui', '……還沒有。再看一下水。'],
      ],
      [
        ['narr', '河道轉彎那頭，有一艘晚歸的漁船。船頭的燈在蘆葦後面一亮一暗，越走越近。'],
        ['qiushui', '你看那艘船。這麼黑，看不到船上的人。'],
        ['qiushui', '可是看到燈，就知道船在哪裡。'],
        ['player', '那妳的船呢？晚上別人也看得到吧。'],
        ['qiushui', '看得到。只看得到一盞。'],
      ],
      [
        ['narr', '秋水今晚沒有往下游走。她坐在岸邊，拔了一根蘆葦，在手指上繞了兩圈。'],
        ['qiushui', '我哥那盞燈，燈芯我都換新的。換了六年。'],
        ['qiushui', '一次也沒點過。我也不知道它還亮不亮。'],
        ['player', '要不要點點看？'],
        ['narr', '蘆葦在她手上斷成了兩截。'],
        ['qiushui', '……燈罩上都是灰。我回去先擦一擦。'],
      ],
    ],
    'hailao.2': [
      [
        ['narr', '順著桃溪往下走，河面越來越寬。到了河口，一條船都沒有靠，只聽得到水聲。'],
        ['hailao', '喂——！是誰約老子來的！出來！'],
        ['narr', '蘆葦叢裡撲通兩聲，兩隻青蛙跳進了水裡。'],
        ['player', '信上有沒有寫哪一天？'],
        ['hailao', '沒有！連名字都沒寫！老子船上要是有人這樣寫航海日誌，早就罰去刷甲板了！'],
      ],
      [
        ['narr', '海老大挑了塊大石頭坐下，盯著河口外面。一艘船遠遠開過去，沒有轉進來。'],
        ['hailao', '吃水太淺。不是破浪號。'],
        ['player', '{你}以為是破浪號？'],
        ['hailao', '放屁！老子就是隨口看看！'],
        ['narr', '他撿起一顆石子要丟，捏在手上，沒丟出去。'],
        ['hailao', '……大副說的那趟礁門，算算日子，早就該過了。'],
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
