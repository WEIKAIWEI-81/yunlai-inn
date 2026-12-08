// ============================================================
//  v18：結局畫廊——主結局、客棧評價、特殊結局、每位夥伴的好感度結局
//  十二月初十打烊後：主線與評價的對話照舊，接著播「特殊結局」（符合的第一個）
//  和「好感度結局」（戀人／家人優先，否則好感最高、達 90 的那一位）；符合的全部解鎖。
//  畫廊存在 localStorage（跟存檔分開，重開新遊戲也不會清掉），標題、劇情分頁、結局畫面都能打開重看。
//  （載入順序：… → abyss → warp → endings → ui → main）
// ============================================================

const END_KEY = 'yunlai_inn_endings_v1';
const END_HEART_AFF = 90;
const END_RICH = 1000000;
const END_LONELY = 5;
const NG_ONLY_MATES = ['xiefu', 'lubu', 'haire', 'mohui'];
const LEGEND_MATES = ['yan', 'yaoguang', 'xiefu', 'lubu', 'haire', 'mohui'];
const END_CATS = [
  { id: 'main', name: '主結局', sub: '三條主線的結果' },
  { id: 'rank', name: '客棧評價', sub: '叔父對這一年的評語' },
  { id: 'special', name: '特殊結局', sub: '達成特別的條件才看得到' },
  { id: 'heart', name: '好感度結局', sub: `年底時好感 ${END_HEART_AFF} 以上的夥伴，會留下屬於你們的一幕` },
];
const ZONGGUAN = () => ({ name: '御膳房總管', look: typeof EMPEROR !== 'undefined' ? EMPEROR.look : null });

const ENDINGS = [
  // ---------- 主結局 ----------
  { id: 'true', cat: 'main', name: '客似雲來', icon: '✦', desc: '真結局。三條主線圓滿，名聲傳遍一方。',
    hint: '三條主線都完成，名聲達到 2500',
    cond: (c) => c.trueEnd,
    lines: () => [['uncle', '舊事了了，冤案平了，亡魂也安息了……這一年，你做的比我這輩子做的還多。'], ['uncle', '「客似雲來」——這塊匾，從今以後，名副其實了。'], ['narr', '那一夜，雲來客棧的燈火亮到很晚很晚。']] },
  { id: 'three', cat: 'main', name: '三願已了', icon: '◎', desc: '三件大事都辦妥了，只差名聲還沒傳開。',
    hint: '三條主線都完成，但名聲不到 2500',
    cond: (c) => c.done === 3 && !c.trueEnd,
    lines: () => [['uncle', '林家的冤屈、荒山的夜哭、青丘的封印……三件大事，你全都辦妥了。'], ['uncle', '只是客棧的名聲，還差那麼一點點。'], ['uncle', '不要緊。事情辦對了，客人自然會來。'], ['narr', '叔父拍了拍那塊舊招牌，笑得像是自己撿到了寶。']] },
  { id: 'partial', cat: 'main', name: '未竟之事', icon: '○', desc: '有些事做成了，有些事還懸著。',
    hint: '三條主線沒有全部完成',
    cond: (c) => c.done < 3,
    lines: () => [['uncle', '這一年，有些事做成了，有些事還懸著。'], ['uncle', '不打緊——客棧還在，人也都在。剩下的，咱們明年一起把它了結。'], ['narr', '窗外的雪越下越大。叔姪倆把沒做完的事寫在一張紙上，壓在了櫃檯的算盤底下。']] },
  // ---------- 客棧評價（五種） ----------
  ...(typeof INN_RANKS !== 'undefined' ? INN_RANKS : []).map(R => ({
    id: 'rank' + R.stars, cat: 'rank', name: R.name, icon: R.stars + '★', desc: `客棧評價 ${R.stars} 星。`,
    hint: Object.keys(R.req).length ? Object.entries(R.req).map(([k, n]) => Chronicle.reqText(k, n)).join('、') : '其他',
    cond: (c) => c.EV && c.EV.rank === R,
    lines: () => [['narr', `叔父把這一年的帳本從頭翻到尾，最後闔上，嘆了一口氣——${R.stars >= 3 ? '是滿意的那種。' : '是心疼的那種。'}`], ...R.lines.map(l => [...l])],
  })),
  // ---------- 特殊結局（年底只播符合的第一個；畫廊照這個順序排） ----------
  { id: 'collect', cat: 'special', name: '百味圓滿', icon: '📚', desc: '收集冊一頁不缺。',
    hint: '收集冊全部完成（二周目才辦得到）',
    cond: () => typeof Collect !== 'undefined' && Collect.done(),
    lines: () => [['narr', '臘月最後一天，你翻開那本記了一整年的收集冊。'], ['narr', '每一道菜譜、每一位夥伴、每一隻妖物、每一段故事……一頁不缺。'],
      ['uncle', '這本冊子……我年輕時也記過一本，記到一半就放棄了。'], ['uncle', '你把它記完了。{P}，這是雲來客棧最珍貴的一本帳。'],
      ['narr', '那本收集冊後來就擺在櫃檯上，翻得卷了邊。每個來住店的旅人，都會在最後一頁添上一句話。']] },
  { id: 'mirror', cat: 'special', name: '往前走', icon: '🪞', desc: '鏡中客看見了一個不回頭的掌櫃。',
    hint: '二周目：莫回在客棧、打倒千悔魘，而且這一輪一次都沒用過後悔寶物',
    cond: () => !!(G.companions.mohui && G.dungeon.bosses.qianhui && !((G.stats && G.stats.rewinds) > 0)),
    lines: () => [['narr', '臘月的最後一夜，櫃檯後那面古鏡，忽然發出淡淡的光。'], ['mohui', '少掌櫃。這一輪，你一次都沒有回頭。'],
      ['mohui', '沙漏、後悔藥、鏡子……你一樣都沒用。就算選錯了，你也只是說一句「那明天再想辦法」。'], ['mohui', '那位掌櫃到最後都沒學會的事，你一開始就會了。'],
      ['narr', '鏡面輕輕一響——不是碎裂，而是像冰面化開一樣，變成一片清澈的水光。'], ['mohui', '……從今天起，這面鏡子不照過去了。它只照明天。']] },
  { id: 'grand', cat: 'special', name: '滿堂紅', icon: '🏮', desc: '這一年來到客棧的每一個人，一個都沒少。',
    hint: '這一輪請得到的夥伴全部留在客棧，一個都沒離開',
    cond: () => Endings.allMates(),
    lines: () => [['narr', '除夕夜，雲來客棧的大堂擺滿了桌子，一張接一張，從櫃檯一路排到門口。'], ['narr', '這一年來到客棧的每一個人，一個都沒有少。'],
      ['uncle', '我走的時候，客棧冷冷清清的……這一桌一桌的，都是你請回來的家人啊。'], ['lian', '少掌櫃，菜齊了！大家都在等你說一句話呢。'],
      ['player', '……那就，開動吧！'], ['narr', '歡呼聲、碰杯聲、笑聲，一直傳到鎮子的另一頭。那是桃溪鎮有史以來，最熱鬧的一個除夕。']] },
  { id: 'emperor', cat: 'special', name: '御賜金匾', icon: '🏆', desc: '連宮裡都知道桃溪鎮有一間客棧。',
    hint: '在御膳房總管面前守住雲來客棧的招牌',
    cond: () => G.dungeon.flags.emperorDuel === 'win',
    lines: () => [['narr', '正月初一，一隊宮裡的人馬停在雲來客棧門口。'], ['narr', '為首的，正是那位在客棧栽了跟頭的御膳房總管。身後的侍從抬著一塊蓋著紅綢的匾額。'],
      [ZONGGUAN(), '聖上嚐了咱家帶回去的那道菜，說了一句——「朕的御膳房，竟不如一間鄉下客棧」。'], [ZONGGUAN(), '咳……這塊匾，是聖上親筆。'],
      ['narr', '紅綢揭開，匾上是四個金色的大字——「天下一味」。'], ['uncle', '哈哈哈……{P}，咱們雲家三代開客棧，今天總算光宗耀祖了！']] },
  { id: 'legends', cat: 'special', name: '群仙赴宴', icon: '🌠', desc: '劍光、星光，和一陣好香的酒菜味。',
    hint: '這一輪遇得到的傳說夥伴，全部請進客棧（一周目 2 位、二周目 6 位）',
    cond: () => Endings.legendIds().every(id => G.companions[id]),
    lines: (r) => [['narr', '正月十五，月圓之夜。客棧後院擺了一桌特別的酒席。'],
      ['yan', '三百年前的劍客、天上掉下來的星星……這間客棧收留的怪人，可真不少。'], ['yaoguang', '燕大哥自己也是怪人呀！'],
      ...(r && r.ng ? [['lubu', '哈哈哈！吾敬諸位一杯！今夜不醉不歸！'], ['xiefu', '偵測到：本桌的傳說等級，超出量表。'], ['haire', '……原來，岸上也有這麼亮的燈。'], ['mohui', '這一幕，鏡子會記得很久很久。']] : []),
      ['narr', '桃溪鎮的人後來說，那一夜，雲來客棧的上空有劍光、有星光，還有一陣好香好香的酒菜味。'], ['narr', '「雲來客棧，連神仙都愛來」——這句話，從此成了鎮上的俗語。']] },
  { id: 'rich', cat: 'special', name: '富甲一方', icon: '💰', desc: '庫房裡的錢箱堆得比鐵山還高。',
    hint: `年底時持有 ${END_RICH.toLocaleString()} 文以上`,
    cond: () => G.money >= END_RICH,
    lines: () => [['narr', '年底結帳，算盤打了一整夜。庫房裡的錢箱一個疊一個，堆得比人還高。'], ['uncle', '一、一百萬文？{P}，你……你沒去打劫吧？'],
      ['uncle', '咳。有錢是好事。不過記住咱們雲家的規矩——鎮上有人揭不開鍋的時候，客棧的灶，得替他們開著。'],
      ['narr', '那年冬天，雲來客棧門口每天早上都擺著一大鍋熱粥，一文錢也不收。人們說，那是全天下最貴的一鍋粥。']] },
  { id: 'lonely', cat: 'special', name: '一盞孤燈', icon: '🕯', desc: '人少，清靜。燈點著，人就會來。',
    hint: `年底時客棧裡的夥伴（不算自己）只有 ${END_LONELY} 人以下`,
    cond: () => State.joined().filter(id => id !== 'player').length <= END_LONELY,
    lines: () => [['narr', '打烊後的大堂空蕩蕩的。幾張桌子、幾把椅子，和一盞燈。'], ['uncle', '人少，清靜。……也辛苦你了。'],
      ['uncle', '叔父年輕時，也是一個人守著這間客棧。守著守著，就守出了一屋子的人。'], ['uncle', '不急。燈點著，人就會來的。'],
      ['narr', '那一夜，叔姪倆就著一盞燈，喝了一壺酒，說了很久很久的話。']] },
  { id: 'again', cat: 'special', name: '明年再來', icon: '🌱', desc: '今年的帳，就當是學費。',
    hint: '客棧評價只有一顆星，而且主線最多只完成一條',
    cond: (c) => !!(c.EV && c.EV.rank.stars <= 1 && c.done <= 1),
    lines: () => [['narr', '叔父繞著客棧走了一圈，摸了摸櫃檯，又摸了摸那塊舊招牌。'], ['uncle', '{P}，這一年，很難吧？'],
      ['uncle', '叔父第一年開客棧的時候，差點把房子都賠了進去，比你還慘。'], ['uncle', '客棧這門生意，不是一年做得成的。今年的帳，就當是學費。'], ['uncle', '來，明天一早，咱們叔姪倆一起開門。'],
      ['narr', '第二天清晨，雲來客棧的門板照常卸下。門口的雪掃得乾乾淨淨，像是一個新的開始。']] },
];

// ---------- 好感度結局：每位夥伴一幕（love＝成為戀人時多一句、fam＝成為家人時多一句） ----------
// v19：戀人結局的 love 是一段對話（少掌櫃也會開口），不是一句話
const HEART_ENDINGS = {
  lian: { name: '灶火長明',
    lines: [['narr', '打烊後的灶房只剩一盞燈。阿蓮把最後一鍋高湯熬好，盛了兩碗。'], ['lian', '少掌櫃，這一年阿蓮做了好多菜，可是最想做的，一直是這一碗。'],
      ['narr', '是一碗清湯麵，湯清得照得見人影。'], ['lian', '爺爺說，御廚的湯要熬給天下人喝。阿蓮不貪心——只要熬給這間客棧的人喝，就夠了。'],
      ['lian', '明年、後年、往後的每一年，灶上的火，阿蓮都替你顧著。']],
    love: [['narr', '阿蓮把碗推到你面前，自己卻沒動筷子，只是低著頭搓著圍裙角。'], ['lian', '少掌櫃……阿蓮有件事，想了一整年了。'],
      ['player', '什麼事？湯鹹了？'], ['lian', '才不是！是……往後的每一碗湯，第一口都是你的。這是只有你才有的規矩喔。'],
      ['player', '那最後一口呢？'], ['lian', '最後一口……也是。中間的，阿蓮陪你一起喝。'],
      ['narr', '灶膛裡的火劈啪一響，像是在偷笑。']] },
  qing: { name: '劍與托盤',
    lines: [['narr', '雪夜，蘇嵐在後院練劍。劍光一停，{她|他}把劍收回鞘裡，回頭朝你咧嘴一笑。'], ['qing', '少掌櫃！師父來信了，說我歷練期滿，可以回青嵐山了。'],
      ['qing', '可是我欠客棧的錢……我算了一下，好像早就還清了耶？'], ['qing', '那我就——自願再欠一年！不，十年！跑堂也是修行，我還沒修完呢！'],
      ['narr', '{她|他}把一封回信塞進你手裡，上面寫著：「弟子蘇嵐，已在桃溪鎮找到自己的劍道。」']],
    love: [['narr', '蘇嵐把劍往肩上一扛，故作輕鬆地清了清喉嚨。'], ['qing', '對了少掌櫃，信裡還有一句，我沒寫進去。'],
      ['player', '哪一句？'], ['qing', '我的劍道……就是守著你。'],
      ['narr', '說完，{她|他}的耳根紅得比燈籠還亮，轉身就要跑。'], ['player', '欠的那十年，要不要改成一輩子？'],
      ['qing', '……成交！不准反悔！師父作證——啊，師父不在。那、那這場雪作證！']] },
  mo: { name: '榜上有名',
    lines: [['narr', '除夕前，白墨捧著一卷紙來到櫃檯，鄭重其事地攤開。'], ['mo', '掌櫃，在下重寫了客棧的招牌。這回，一筆都沒有寫歪。'],
      ['narr', '紙上是四個端端正正的大字——「客似雲來」。落款的地方，還空著。'], ['mo', '在下考了三次科舉，名字從沒上過榜。可這塊招牌底下……在下想留個名字。可以嗎？'],
      ['player', '當然可以。'], ['mo', '……落第書生白墨，今年終於有一張榜，上面寫著在下的名字了。']],
    love: [['mo', '還有……在下的名字旁邊，想再留一個位置。'], ['player', '留給誰？'],
      ['mo', '留給你的。……在下練了三百遍，只有這兩個名字並排的時候，字才不會歪。'], ['narr', '白墨提起筆，手卻抖得厲害。你接過筆，在{她|他}的名字旁邊，穩穩地寫下自己的名字。'],
      ['mo', '……這張榜，在下要裱起來，掛一輩子。'], ['player', '落款寫什麼？'],
      ['mo', '就寫——「金榜題名，洞房……」不、不對，在下什麼都沒說！']] },
  miao: { name: '老桃樹下',
    lines: [['narr', '雪落在後院的老桃樹上。青苗坐在樹根上，晃著兩條腿。'], ['miao', '吶，老桃樹說，它三百年來第一次覺得冬天不冷。'],
      ['miao', '因為樹下每天都有人說話、有人笑、有人偷吃桃子……就是你啦！'], ['miao', '我決定了！明年春天，要讓老桃樹開出鎮上最多的花，讓客人一進門就聞到香香的味道。'],
      ['narr', '那一年春天，雲來客棧的桃花開得比哪一年都盛，花瓣落了滿院，像下了一場粉色的雪。']],
    fam: [['miao', '……家人桃，明年也會結的。每一年都會。']] },
  shan: { name: '最後一趟鏢',
    lines: [['narr', '打烊後，鐵山拎著一罈老酒在門檻上坐下，也給你倒了一碗。'], ['shan', '小掌櫃，俺走了二十年鏢，送過金子、送過藥材、送過人。'],
      ['shan', '每一趟鏢，都是從一個地方送到另一個地方。走完了，就散了。'], ['shan', '可這一年，俺哪兒也沒去。……俺想了想，這大概是俺這輩子押過最好的一趟鏢。'],
      ['shan', '鏢物是這間客棧，終點——俺不想要終點。乾了！']],
    love: [['narr', '碗裡的酒喝乾了，鐵山卻沒再倒，只是盯著門外的雪。'], ['shan', '小掌櫃，俺嘴笨，有句話憋了很久。'],
      ['player', '你說，我聽著。'], ['shan', '往後你去哪，俺的鏢就押到哪。不收鏢銀，押一輩子。'],
      ['player', '那我可是很貴重的鏢物。'], ['shan', '哈！俺知道。所以這一趟，俺一步都不會走錯。']] },
  jiu: { name: '五百年的月亮',
    lines: [['narr', '屋頂上，胡九娘提著一壺酒，月光把她的影子拉得好長。'], ['jiu', '小掌櫃，我等了二十年，等那個請我吃麵的人回來。今天，他回來了。'],
      ['jiu', '奇怪的是……見到他的時候，我心裡想的，卻是待會兒要跟你說什麼。'], ['jiu', '五百年了，月亮還是那個月亮。可是人間的燈火，一年比一年好看。'],
      ['narr', '她把酒壺遞給你，眼角彎彎的，像一隻吃飽了的狐狸。']],
    love: [['jiu', '小掌櫃，你知道狐狸怎麼報恩嗎？'], ['player', '以身相許？'],
      ['jiu', '呸，那是戲文裡亂寫的。……狐狸報恩，是一輩子賴著不走。'], ['narr', '她把頭靠在你肩上，一條毛茸茸的尾巴悄悄繞過來，把你們兩個圈在一起。'],
      ['jiu', '往後的五百年，我就賴在你身邊了。你可別嫌我老。'], ['player', '五百年太短了。'],
      ['jiu', '……傻子。那就再加五百年。']] },
  tie: { name: '雲紋劍',
    lines: [['narr', '一大早，後院傳來叮叮噹噹的打鐵聲。姜鐵兒滿臉煤灰，捧著一把劍衝進大堂。'], ['tie', '少掌櫃！打好了！用我壓箱底的好鐵打的，我這輩子最好的一把劍！'],
      ['narr', '劍身上刻著一朵雲。不是什麼劍譜上的紋樣，就是客棧招牌上那朵歪歪扭扭的雲。'], ['tie', '爹說，好劍要有名字。我想了三天……就叫它「雲來」吧！'],
      ['tie', '這把劍不給你，給客棧！掛在大堂上，誰來鬧事，就讓他看看！']],
    love: [['narr', '你伸手要接劍，姜鐵兒卻一把抓住你的手，盯著你的手指看。'], ['tie', '……那枚鐵戒指，你一直戴著呢。'],
      ['player', '你打的東西，哪捨得拿下來。'], ['tie', '嘿嘿……那把劍是給客棧的，那個才是只給你一個人的。'],
      ['tie', '爹說，打鐵的人一輩子只給一個人打戒指。我一錘一錘敲了三天三夜——不准還我喔！'], ['player', '還你？我還想要一對。'],
      ['tie', '……那、那明天就開爐！']] },
  xuan: { name: '十卦一準',
    lines: [['narr', '除夕夜，玄塵神神祕祕地把三枚銅錢往桌上一撒。'], ['xuan', '少掌櫃，貧道替客棧算了明年的卦——大吉！上上大吉！'],
      ['player', '這次真的有算？'], ['xuan', '……有算！這次真的有算！雖然師父說貧道的卦十卦九不準……'],
      ['xuan', '可是貧道這一年想明白了：卦準不準不要緊，要緊的是，跟誰一起等那一卦應驗。'],
      ['narr', '那年師父來信催{她|他}回山，回信只有一句：「弟子在山下，修行正好。」']],
    love: [['xuan', '少掌櫃……其實貧道還偷偷算過一卦。'], ['player', '又算了什麼？'],
      ['xuan', '姻緣。……十卦裡面，就那一卦是準的。'], ['player', '卦象怎麼說？'],
      ['xuan', '卦象說：「良人近在眼前，再不開口，就要錯過了。」'], ['narr', '玄塵說完，自己先笑倒在桌上，銅錢叮叮噹噹滾了一地。你彎腰去撿——三枚，全是正面。']] },
  baizhi: { name: '最後一帖藥',
    lines: [['narr', '白芷把藥箱放在櫃檯上，打開最底層，拿出一張摺得整整齊齊的藥方。'], ['baizhi', '這是我今年開的最後一帖藥，開給你的。'],
      ['narr', '藥方上只寫了幾行字：「早睡。按時吃飯。累了就說。有事，叫白芷。」'], ['baizhi', '我走遍煙水，替很多人治過病，卻從沒在一個地方待過一整年。'],
      ['baizhi', '這帖藥要吃很久——所以，我得留下來盯著你吃。']],
    love: [['narr', '白芷忽然拉過你的手腕，兩指搭上脈門，一本正經地閉上眼。'], ['baizhi', '……嗯，脈象很穩。'],
      ['player', '那大夫自己的呢？'], ['baizhi', '我的倒是亂得很。……都怪你。'],
      ['player', '這病能治嗎？'], ['baizhi', '能治。藥方我開好了——一輩子，每天見你一面。少一天都不行。']] },
  moyu: { name: '等人回家',
    lines: [['narr', '天還沒亮，墨羽已經從山裡回來，肩上扛著一頭野鹿，靴子上沾滿了雪。'], ['moyu', '……以前，我只知道怎麼在山裡活下去。'],
      ['moyu', '這一年，我學會了怎麼跟人一起吃飯、怎麼說「謝謝」……還有，怎麼等人回家。'],
      ['narr', '他把鹿交給灶房，在火塘邊坐下，難得地笑了一下。'], ['moyu', '……明年開春，我教你射箭。站穩一點，就不難。']],
    love: [['narr', '墨羽從懷裡摸出一支磨得發亮的箭，在手裡轉了兩圈，又放下。'], ['moyu', '……那支守心箭，我看到你把它掛在床頭了。'],
      ['player', '你送的，當然要掛在最顯眼的地方。'], ['moyu', '山裡的規矩：獵人只給一個人刻箭。刻了，就是一輩子守著那個人。'],
      ['moyu', '我不太會說話。……嗯。這樣就好。'], ['narr', '他別過臉去。火塘的光映在他臉上，看不出是火烤紅的，還是別的。']] },
  aniu: { name: '第五碗飯',
    lines: [['narr', '碼頭收工的鐘聲響了。阿牛扛著一袋米衝進客棧，滿頭大汗地笑著。'], ['aniu', '少掌櫃！俺替客棧扛了一整年的米，一袋都沒摔過！'],
      ['aniu', '俺娘來信問俺在鎮上過得好不好。俺回她：俺每天都吃五碗飯！'], ['aniu', '俺想讓俺娘也來吃一碗阿蓮姊的陽春麵……少掌櫃，明年過年，能請她來嗎？'],
      ['narr', '第二年春節，客棧多了一位笑起來跟阿牛一模一樣的老太太，一口氣吃了三碗麵。']],
    love: [['aniu', '少掌櫃，其實俺娘信裡還寫了一句……'], ['player', '寫了什麼？'],
      ['aniu', '她說，要好好看看，讓俺吃不下飯的那個人，到底長什麼樣。'], ['player', '吃不下飯？你不是每天吃五碗嗎？'],
      ['aniu', '見到你的那幾天……只吃得下四碗。嘿嘿，對俺來說，這可是大事！'], ['narr', '阿牛撓著頭傻笑，耳朵紅得像碼頭上剛出鍋的蝦。']] },
  sunpo: { name: '一壺老茶',
    lines: [['narr', '孫婆婆在大堂泡了一壺老茶，把你和雲伯都叫了過來。'], ['sunpo', '你們叔姪倆，一個小時候偷我的茶餅，一個長大了開客棧，都是讓人操心的孩子。'],
      ['uncle', '孫婆婆，那都是四十年前的事了……'], ['sunpo', '四十年前的事，婆婆記得比昨天的還清楚。這一年的事，婆婆也會記得清清楚楚。'],
      ['sunpo', '來，喝茶。茶涼了，就再泡一壺。日子嘛，就是這樣一壺一壺過下去的。']],
    fam: [['sunpo', '乖孫，婆婆這輩子最得意的事，就是老了老了，多了你這個親{孫子|孫女}。']] },
  jinling: { name: '只有味道',
    lines: [['narr', '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。'], ['jinling', '哼，回去？金鼎樓的菜要擺盤三刻鐘，客人吃一口就要喝彩，假得要命。'],
      ['jinling', '在這裡，客人吃完只會說一句「再來一碗」。……我喜歡那一句。'], ['narr', '她把聘書折成一隻紙鶴，放在你的櫃檯上。'],
      ['jinling', '這一年，有人說我的菜「有味道了」。……是誰說的，你自己清楚。不准得意！']],
    love: [['jinling', '……喂。'], ['player', '怎麼了？'],
      ['jinling', '以後我做的每一道菜，你都要第一個吃。這是命令，不是請求！'], ['player', '遵命，金大廚。那要是不好吃呢？'],
      ['jinling', '我做的菜怎麼可能不好吃！……就算不好吃，你也要說好吃。'], ['narr', '她扭過頭去。可那隻紙鶴的翅膀上，你分明看見一行小字：「給笨蛋掌櫃」。']] },
  shenyan: { name: '不結的案',
    lines: [['narr', '沈硯把一疊厚厚的卷宗放在桌上，蓋上了縣衙的大印。'], ['shenyan', '這一年經手的案子，我全寫進卷宗了。在桃溪鎮的差事，也該結束了。'],
      ['shenyan', '縣衙要調我回城。我……推了。'], ['shenyan', '我跟大人說，桃溪鎮的辣油麵，全縣只有一家做得好，我得就近看著，免得有人吃霸王餐。'],
      ['narr', '那是沈硯第一次在你面前笑出聲來。{她|他}自己好像也嚇了一跳。']],
    love: [['shenyan', '還有一件事。……我手上還有一樁案子，沒結。'], ['player', '什麼案子？'],
      ['shenyan', '偷心案。嫌犯每天在大堂晃來晃去，證據確鑿，卻怎麼也抓不到。'], ['player', '要押我回縣衙嗎？'],
      ['shenyan', '不必。這案子，我打算就近看管，查一輩子。嫌犯就是你。'], ['narr', '沈硯把卷宗合上。嘴角那點笑意，這回{她|他}沒有藏住。']] },
  ruyan: { name: '說不完的書',
    lines: [['narr', '年夜飯後，柳如煙一拍驚堂木，滿堂的夥計都安靜了下來。'], ['ruyan', '今兒不說別人的故事——說一說，咱們雲來客棧這一年。'],
      ['narr', '她從春天說起：說少掌櫃第一天開門手忙腳亂，說夜裡闖祕境的驚險，說踢館時灶房裡的火光……'],
      ['ruyan', '我走南闖北，收集了上千個故事。可是最好的那一個，是我自己也在裡面的。'], ['ruyan', '這段書還沒完。明年，咱們接著說。']],
    love: [['ruyan', '對了，這段書的最後一回，我已經寫好了。'], ['player', '書裡寫了誰？'],
      ['ruyan', '一個說書人，和一個掌櫃。說書人走過千山萬水，掌櫃守著一間小客棧。'], ['player', '那結局呢？'],
      ['ruyan', '要不要聽？——「從此以後」。'], ['narr', '柳如煙把驚堂木輕輕放進你手裡。'],
      ['ruyan', '後面的，咱們一起寫。']] },
  aishan: { name: '有饢有茶',
    lines: [['narr', '後院架起了烤爐，艾山一邊撒孜然，一邊用家鄉話唱著歌。'], ['aishan', '少掌櫃，這首歌是我娘在駝隊裡唱給我聽的。歌詞是：有饢有茶的地方，就是家。'],
      ['aishan', '我跟著駝隊走了十年，以為家在路的盡頭。'], ['aishan', '原來，家是一間會替你留燈的客棧。'],
      ['narr', '那晚的羊腿烤得金黃，整條街都聞到了香味。鄰居們端著碗來敲門，客棧又熱鬧到了半夜。']],
    love: [['aishan', '少掌櫃，下回駝隊經過，我帶你去看沙漠的星星。'], ['player', '沙漠的星星，跟這裡的不一樣嗎？'],
      ['aishan', '多得多！多到數不完。我娘說，數星星的時候身邊有人，那個人就是你一輩子的駝鈴。'], ['player', '駝鈴？'],
      ['aishan', '走到哪都聽得見，迷了路也找得回來。……看完了星星，我們一起回家。']] },
  yan: { name: '三百年的茶',
    lines: [['narr', '後院新栽的茶樹下，燕無歸泡了一壺茶，推到你面前。'], ['yan', '三百年前，有個人也像你這樣，守著一間小客棧，每天給我泡一壺難喝的茶。'],
      ['yan', '我以為封了劍冢，就能把那些事一起封起來。'], ['yan', '……這一年，我喝了你三百多壺難喝的茶。奇怪，竟然不想走了。'],
      ['yan', '茶樹明年就能採第一批新茶。到時候你泡給我喝——泡壞了，就去劈柴。']],
    fam: [['yan', '徒兒。……這兩個字，三百年來第一次說出口。不錯，挺順的。']] },
  xiefu: { name: '心核的顏色',
    lines: [['narr', '深夜的灶房，謝夫獨自站在灶台前，胸口的心核一閃一閃。'], ['xiefu', '少掌櫃。謝夫在整理這一年的紀錄。'],
      ['xiefu', '做菜次數：一萬兩千三百零七次。客人說「好吃」：一萬一千九百九十次。少掌櫃笑了：無法計算。'],
      ['xiefu', '主人說，料理是讓人幸福的機關。謝夫現在知道了——讓人幸福的不是機關，是一起吃飯的人。'], ['narr', '心核亮起了溫暖的橙色，像灶膛裡不熄的火。']],
    fam: [['xiefu', '「家人」這筆紀錄，謝夫設定為：永久保存，不可刪除。']] },
  lubu: { name: '天下無雙的跑堂',
    lines: [['narr', '除夕夜，呂布把方天畫戟擦得雪亮，鄭重地掛在客棧大門上。'], ['lubu', '少掌櫃！吾想了一年，終於想通了一件事！'],
      ['lubu', '當年吾在戰場上天下無雙，卻沒有一個地方，能讓吾放下兵器、好好吃一頓飯。'], ['lubu', '如今吾一天端三百盤菜，比打仗還累——可是吾，從來沒這麼痛快過！'],
      ['lubu', '從今往後，這把畫戟就掛在這兒替客棧看門！誰敢鬧事，先問過人中呂布！']],
    fam: [['lubu', '義父！明年吾還要當你的跑堂！後年也是！這輩子，再也不換了！']] },
  yaoguang: { name: '不打烊的星星',
    lines: [['narr', '屋頂上，瑤光抱著膝蓋，看著北方的夜空。北斗七星的第七顆，依然空著。'], ['yaoguang', '少掌櫃，天上的姊姊們又來問我，要不要回去了。'],
      ['yaoguang', '我跟她們說，人間有糖葫蘆、有熱湯、有會說「謝謝」的客人……還有打烊後一起收拾桌子的大家。'],
      ['yaoguang', '她們說我傻。可是我覺得，這是我做過最聰明的決定。'], ['narr', '那一夜，北方的天空格外明亮，像是有六顆星星在笑著眨眼。']],
    love: [['yaoguang', '少掌櫃……其實我還跟姊姊們說了一句。'], ['player', '說了什麼？'],
      ['yaoguang', '我說，人間有你。……這是最重要的一句。'], ['narr', '北方的夜空裡，有一顆小星星忽然閃了閃，像是在偷聽。'],
      ['yaoguang', '她們說，要是你欺負我，就把你拎上天去罰站。'], ['player', '那我只好一輩子對你好了。'],
      ['yaoguang', '嗯！說好了喔，要打勾勾！']] },
  haire: { name: '不熄的燈',
    lines: [['narr', '起霧的夜晚，海若照例在客棧門口點起那盞燈。'], ['haire', '少掌櫃，你知道嗎？這是第一個不用一個人守的冬天。'],
      ['haire', '歸墟會吞掉時光，所以我總記得「上一輪」。可是這一輪的事，我想記得最清楚。'], ['haire', '就算明年又重來一次，我也會在燈塔上等你——等你再來帶我回家。'],
      ['narr', '霧散了。門口那盞燈在雪地裡，亮得像一顆小小的星星。']],
    love: [['haire', '少掌櫃，有件事我想跟你約好。'], ['player', '什麼事？'],
      ['haire', '以前的每一輪，都是我在燈塔上等你。……這一次，換你等我。'], ['haire', '我會自己走回來的。沿著這盞燈，一步一步，走回你身邊。'],
      ['player', '我會一直點著燈。'], ['narr', '海若笑了，把手放進你的手心——那是第一次，她的手不是冷的。']] },
  mohui: { name: '只照明天',
    lines: [['narr', '打烊後，莫回站在櫃檯後的那面鏡子前，鏡子裡映著整間客棧。'], ['mohui', '少掌櫃，這一年，我數過了。你回頭的次數，越來越少。'],
      ['mohui', '那位掌櫃倒回去幾百次，只為了改掉一件後悔的事。你卻一路往前走，把後悔的事，變成了明天的故事。'],
      ['mohui', '我想看看明年的你是什麼樣子。後年的，大後年的……'], ['narr', '鏡子裡，莫回的倒影第一次沒有裂痕。']],
    love: [['mohui', '少掌櫃，你知道鏡子最大的遺憾是什麼嗎？'], ['player', '是什麼？'],
      ['mohui', '鏡子只照得到過去。可我……只想照你的明天。'], ['player', '那明天的我，要照得好看一點。'],
      ['mohui', '不用照，我也知道。明天的你會站在這裡，身邊有我。……說好了。'], ['narr', '鏡面上浮起一層薄霧。霧散時，鏡子裡多了兩個並肩的倒影。']] },
};
for (const cid of Object.keys(HEART_ENDINGS)) {
  const H = HEART_ENDINGS[cid];
  ENDINGS.push({ id: 'h_' + cid, cat: 'heart', cid, name: H.name, icon: '♥', desc: '',
    hint: `${NG_ONLY_MATES.includes(cid) ? '二周目：' : ''}${(COMPANIONS[cid] || {}).name || cid}在客棧，好感 ${END_HEART_AFF} 以上迎來年底`,
    cond: () => !!(G.companions[cid] && G.companions[cid].aff >= END_HEART_AFF),
    lines: (r) => [...H.lines, ...(r && r.love && H.love ? H.love : []), ...(r && r.fam && H.fam ? H.fam : [])].map(l => [...l]) });
}
const ENDING = Object.fromEntries(ENDINGS.map(e => [e.id, e]));
const SPECIAL_ORDER = ENDINGS.filter(e => e.cat === 'special').map(e => e.id);

const Endings = {
  load() {
    try { const s = JSON.parse(localStorage.getItem(END_KEY) || 'null'); if (s && s.got) return s; } catch (e) { }
    return { v: 1, got: {} };
  },
  save(st) { try { localStorage.setItem(END_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } },
  got(id) { return Endings.load().got[id] || null; },
  count() { const g = Endings.load().got; return ENDINGS.filter(e => g[e.id]).length; },
  total() { return ENDINGS.length; },
  // 這一輪請得到的夥伴（一周目沒有謝夫、呂布、海若、莫回）
  mateIds() { const ng = typeof Cycle !== 'undefined' && Cycle.ng(); return Object.keys(COMPANIONS).filter(id => id !== 'player' && (ng || !NG_ONLY_MATES.includes(id))); },
  legendIds() { const ng = typeof Cycle !== 'undefined' && Cycle.ng(); return LEGEND_MATES.filter(id => COMPANIONS[id] && (ng || !NG_ONLY_MATES.includes(id))); },
  allMates() { return Endings.mateIds().every(id => G.companions[id]) && !Object.keys(G.left || {}).length; },
  // 好感度結局的順序：戀人 → 家人 → 好感高的；平手照夥伴順序
  heartOrder() {
    const ids = (typeof State !== 'undefined' ? State.joined() : Object.keys(G.companions)).filter(id => id !== 'player' && HEART_ENDINGS[id] && G.companions[id].aff >= END_HEART_AFF);
    const score = (id) => (G.partner === id ? 2000 : 0) + (G.family && G.family[id] ? 1000 : 0) + G.companions[id].aff;
    return ids.map((id, i) => [id, i]).sort((a, b) => score(b[0]) - score(a[0]) || a[1] - b[1]).map(x => x[0]);
  },
  flags(e) {
    const f = { ng: typeof Cycle !== 'undefined' && Cycle.ng() };
    if (e.cid) { f.love = G.partner === e.cid; f.fam = !!(G.family && G.family[e.cid]); }
    return f;
  },
  label(e) { return e.cat === 'heart' ? `${COMPANIONS[e.cid].name}・${e.name}` : e.cat === 'special' ? `特殊結局・${e.name}` : e.cat === 'rank' ? `客棧評價・${e.name}` : `主結局・${e.name}`; },
  // 年底結算：算出這一輪達成的結局、存進畫廊，回傳要接著播的對話
  evaluate(EV, MR, trueEnd) {
    MR = MR || Story.mainResults();
    const done = typeof Saga !== 'undefined' ? Saga.done(MR) : Object.values(MR).filter(r => r !== 'fail').length;   // v25：四條新主線
    const ctx = { EV, MR, done, trueEnd: !!trueEnd };
    const got = ENDINGS.filter(e => { try { return !!e.cond(ctx); } catch (err) { return false; } }).map(e => e.id);
    const st = Endings.load(), fresh = [], cy = typeof Cycle !== 'undefined' ? Cycle.n() : 1;
    for (const id of got) {
      const e = ENDING[id], f = Endings.flags(e), old = st.got[id];
      if (!old) fresh.push(id);
      const r = old || { n: 0, cy, t: Date.now() };
      r.n++; r.g = G.gender === 'f' ? 'f' : 'm'; r.name = G.playerName; r.last = cy;
      if (f.ng) r.ng = true; if (f.love) r.love = true; if (f.fam) r.fam = true;
      st.got[id] = r;
    }
    Endings.save(st);
    const special = SPECIAL_ORDER.find(id => got.includes(id)) || null;
    const hid = Endings.heartOrder()[0] || null, heart = hid ? 'h_' + hid : null;
    const lines = [];
    const play = (id) => { const e = ENDING[id]; lines.push(['narr', `——　${Endings.label(e)}　——`], ...e.lines(Endings.flags(e))); };
    if (special) play(special);
    if (heart) play(heart);
    return { got, fresh, special, heart, lines };
  },
  // 結局畫面上的「這一輪達成的結局」
  endHTML(END) {
    if (!END) return '';
    const chip = (id) => { const e = ENDING[id]; return `<span class="eg-chip ${e.cat}">${e.icon} ${Endings.label(e)}${END.fresh.includes(id) ? '<b>NEW</b>' : ''}</span>`; };
    return `<div class="end-gallery"><h3>這一輪達成的結局 <small>畫廊 ${Endings.count()}/${Endings.total()}</small></h3><div class="eg-chips">${END.got.map(chip).join('')}</div></div>`;
  },
  card(e, g) {
    const r = g[e.id];
    const pt = e.cid && typeof LOOKS !== 'undefined' && LOOKS[e.cid] ? `<img class="pt small" src="${portraitURL(LOOKS[e.cid], 3)}" alt="">` : `<span class="eg-icon">${e.icon}</span>`;
    if (!r) return `<div class="eg-card off">${pt}<div><b>${e.cat === 'heart' ? `${COMPANIONS[e.cid].name}・？？？` : '？？？'}</b><small>${e.hint}</small></div></div>`;
    const tags = [r.love ? '戀人' : '', r.fam ? ((typeof ROMANCE !== 'undefined' && ROMANCE[e.cid] && ROMANCE[e.cid].famTag) || '家人') : ''].filter(Boolean).join('・');
    return `<div class="eg-card on">${pt}<div><b>${e.cat === 'heart' ? `${COMPANIONS[e.cid].name}・${e.name}` : e.name}</b><small>${e.desc || e.hint}${tags ? `（${tags}）` : ''}</small><i>第 ${r.cy} 周目首次達成${r.n > 1 ? `・共 ${r.n} 次` : ''}</i></div><button class="btn small" data-act="endReplay" data-id="${e.id}">▶ 重看</button></div>`;
  },
  html() {
    const g = Endings.load().got;
    return `<h2>🎞 結局畫廊 <small>${Endings.count()}/${Endings.total()}</small></h2>
      <p class="hint">十二月初十打烊後，叔父歸來——主線、評價之外，達成特別條件會多一段「特殊結局」，好感 ${END_HEART_AFF} 以上的夥伴也會留下屬於你們的一幕（成為戀人或家人時多一句）。看過的結局會一直留在這裡，重開新遊戲也不會消失。</p>
      ${END_CATS.map(c => { const L = ENDINGS.filter(e => e.cat === c.id); return `<div class="eg-sec"><h3>${c.name} <small>${L.filter(e => g[e.id]).length}/${L.length}・${c.sub}</small></h3><div class="eg-grid">${L.map(e => Endings.card(e, g)).join('')}</div></div>`; }).join('')}`;
  },
  open() { UI.modal(Endings.html(), [{ text: '關閉' }], { wide: true, cls: 'gallery' }); },
  // 重看：用當時的名字和性別播放
  replay(id) {
    const e = ENDING[id], r = Endings.got(id);
    if (!e || !r) return;
    UI.closeModal();
    const g0 = G.gender, n0 = G.playerName;
    G.gender = r.g === 'f' ? 'f' : 'm'; G.playerName = r.name || n0;
    if (typeof Gender !== 'undefined') Gender.apply(G);
    UI.dialog([['narr', `——　${Endings.label(e)}　——`], ...e.lines(r)], () => {
      G.gender = g0; G.playerName = n0;
      if (typeof Gender !== 'undefined') Gender.apply(G);
      Endings.open();
    });
  },
};
