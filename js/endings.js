// 用途：結局清單、畫廊與好感結局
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
  { id: 'main', name: '主結局', sub: '主線的結果' },
  { id: 'rank', name: '客棧評價', sub: '叔父對這一年的評語' },
  { id: 'special', name: '特殊結局', sub: '達成特別的條件才看得到' },
  { id: 'heart', name: '好感度結局', sub: `年底時好感 ${END_HEART_AFF} 以上的夥伴，會留下屬於你們的一幕` },
];
const ZONGGUAN = () => ({ name: '御膳房總管', look: typeof EMPEROR !== 'undefined' ? EMPEROR.look : null });

const ENDINGS = [
  // ---------- 主結局 ----------
  // v52：舊版「客似雲來」「三願已了」兩段拿掉；id 留著（畫廊紀錄相容），內容與條件由 v25saga.js、v52saga.js 填上
  { id: 'true', cat: 'main', name: '客似雲來', icon: '✦', desc: '', hint: '',
    cond: (c) => c.trueEnd,
    lines: () => [] },
  { id: 'three', cat: 'main', name: '守井一生', icon: '◎', desc: '', hint: '',
    cond: () => false,
    lines: () => [] },
  { id: 'partial', cat: 'main', name: '未竟之事', icon: '○', desc: '有些事做成了，有些事還懸著。',
    hint: '三條主線沒有全部完成',
    cond: (c) => c.done < 3,
    lines: () => [['uncle', '這一年，有些事做成了，有些事還懸著。'], ['uncle', '不要緊，客棧還在，人也都還在。剩下的事，咱們明年接著做，一起把它做完。'], ['narr', '窗外的雪越下越大。叔姪倆湊著一盞燈，把沒做完的事寫在一張紙上，壓在了櫃檯的算盤底下。']] },
  // ---------- 客棧評價（五種） ----------
  ...(typeof INN_RANKS !== 'undefined' ? INN_RANKS : []).map(R => ({
    id: 'rank' + R.stars, cat: 'rank', name: R.name, icon: R.stars + '★', desc: `客棧評價 ${R.stars} 星。`,
    hint: Object.keys(R.req).length ? Object.entries(R.req).map(([k, n]) => Chronicle.reqText(k, n)).join('、') : '其他',
    cond: (c) => c.EV && c.EV.rank === R,
    lines: () => [['narr', `叔父把這一年的帳本從頭翻到尾，闔上，手掌在封皮上按了按，嘆了一口氣，${R.stars >= 3 ? '是滿意的那種。' : '是心疼的那種。'}`], ...R.lines.map(l => [...l])],
  })),
  // ---------- 特殊結局（年底只播符合的第一個；畫廊照這個順序排） ----------
  // v128：「百味圓滿」（收集冊全部完成）跟著收集冊拿掉，全收集改看萬象之卷（萬象歸一）
  { id: 'mirror', cat: 'special', name: '往前走', icon: '🪞', desc: '鏡中客看見了一個不回頭的掌櫃。',
    hint: '二周目：莫回在客棧、打倒千悔魘，而且這一輪一次都沒用過後悔寶物',
    cond: () => !!(G.companions.mohui && G.dungeon.bosses.qianhui && !((G.stats && G.stats.rewinds) > 0)),
    lines: () => [['narr', '十二月初十的雪夜，櫃檯後那面古鏡忽然亮了。光很淡，照著旁邊的算盤。'], ['mohui', '少掌櫃。這一年，你一次都沒有回頭。'],
      ['mohui', '沙漏、後悔藥、鏡子，你一樣都沒用。選錯了，你也只說一句「那明天再想辦法」。'], ['mohui', '那位掌櫃到最後都沒學會。你一開始就會了。'],
      ['player', '我也後悔過啊。後悔完了，隔天還是得開門。'],
      ['narr', '鏡面輕輕一響。沒有碎，是河冰化開的那種響，化成了一片清清的水光。'], ['mohui', '以後我不會再把誰困在過去了。我想跟大家一起，往後面的日子走。']] },
  { id: 'grand', cat: 'special', name: '滿堂紅', icon: '🏮', desc: '這一年來到客棧的每一個人，一個都沒少。',
    hint: '這一輪請得到的夥伴全部留在客棧，一個都沒離開（合不來的要先和好）',
    cond: () => Endings.allMates(),
    lines: () => [['narr', '十二月初十的雪夜，雲來客棧的大堂擺滿了桌子，一張接一張，從櫃檯一路排到門口。'], ['narr', '你從頭數到尾，又倒著數了一遍。這一年來到客棧的每一個人，一個都沒有少。'],
      ['uncle', '我走的時候，這大堂冷清得能養蘑菇。……這一桌一桌的，都是你請回來的家人啊。'], ['lian', '少掌櫃，菜齊了！大家都在等你說一句呢。'],
      ['player', '那就，開動吧！'], ['narr', '歡呼聲、碰杯聲、笑聲，一直傳到鎮子的另一頭。桃溪鎮上了年紀的人都說，沒見過哪個雪夜這麼熱鬧。']] },
  { id: 'emperor', cat: 'special', name: '御賜金匾', icon: '🏆', desc: '連宮裡都知道桃溪鎮有一間客棧。',
    hint: '在御膳房總管面前守住雲來客棧的招牌',
    cond: () => G.dungeon.flags.emperorDuel === 'win',
    lines: () => [['narr', '十二月初十的夜裡，門外忽然傳來車馬聲。一隊宮裡的人馬踩著雪停在雲來客棧門口。'], ['narr', '為首的，正是昨天在客棧栽了跟頭的御膳房總管，眼睛看著別處。身後的侍從抬著一塊匾額，上頭蓋著紅綢。'],
      [ZONGGUAN(), '聖上昨天回去的路上，一句話都沒有說。到了晚上才開口，說「朕的御膳房，竟然比不上一間鄉下客棧」。'], [ZONGGUAN(), '咳……這塊匾額，是聖上親筆寫的，工匠趕了一天一夜才刻好。'],
      ['narr', '紅綢揭開，匾上四個金漆大字：「天下一味」。'], ['uncle', '哈哈哈！{P}，咱們雲家一代一代守著這間客棧，今天總算是光宗耀祖了！']] },
  { id: 'legends', cat: 'special', name: '群仙赴宴', icon: '🌠', desc: '劍光、星光，和一陣好香的酒菜味。',
    hint: '劍無歸、瑤光、謝夫、呂布、海若、莫回同一年都在客棧（合不來的要先和好）',
    cond: () => Endings.legendIds().every(id => G.companions[id]),
    lines: (r) => [['narr', '十二月初十的雪夜，雲開月朗。客棧後院擺了一桌特別的酒席。'],
      ['yan', '三百年前的劍客、天上掉下來的星星……這間客棧收留的怪人，可真不少。'], ['yaoguang', '劍大哥自己也是怪人呀！'],
      ...(r && r.ng ? [['lubu', '哈哈哈！吾敬諸位一杯！今夜不醉不歸！'], ['xiefu', '照墨家的算尺來估，這一桌各位高手的本事，早就超過尺上的刻度了。'], ['haire', '岸上，也有這麼亮的燈。'], ['mohui', '這一幕，鏡子會記得很久很久。']] : []),
      ['narr', '往後桃溪鎮的人大概會一直傳著今晚的事，說那一夜，雲來客棧的上空有劍光、有星光，還有一陣酒菜香，隔著三條街都聞得到。'], ['narr', '「雲來客棧，連神仙都愛來」，這句話恐怕很快就要變成鎮上的俗語了。']] },
  { id: 'rich', cat: 'special', name: '富甲一方', icon: '💰', desc: '庫房裡的錢箱堆得比鐵山還高。',
    hint: `年底時持有 ${END_RICH.toLocaleString()} 文以上`,
    cond: () => G.money >= END_RICH,
    lines: () => [['narr', '年底結帳，算盤打了一整夜。庫房裡的錢箱一個疊一個，堆得比人還高。'], ['uncle', '一、一百萬文？{P}，你……你沒去打劫吧？'],
      ['uncle', '咳。有錢是好事。不過咱們雲家的規矩你得記住，鎮上有人沒飯吃的時候，客棧的灶就得替他們開著。'],
      ['player', '記住了。明天一早，先在門口熬一鍋粥吧。'],
      ['narr', '等明天一早，雲來客棧門口大概就會擺起一大鍋不收錢的熱粥。往後鎮上的人喝著粥，八成會笑說，全天下就數這一鍋最貴。']] },
  { id: 'lonely', cat: 'special', name: '一盞孤燈', icon: '🕯', desc: '人少，清靜。燈點著，人就會來。',
    hint: `年底時客棧裡的夥伴（不算自己）只有 ${END_LONELY} 人以下`,
    cond: () => State.joined().filter(id => id !== 'player').length <= END_LONELY,
    lines: () => [['narr', '打烊後的大堂空蕩蕩的。幾張桌子、幾把椅子，和一盞燈。'], ['uncle', '人少也好，清靜。這一年也辛苦你了。'],
      ['uncle', '叔父年輕時，也是一個人守著這間客棧。守著守著，屋子裡就坐滿了人。'], ['uncle', '不急。燈還點著，人就會來的。'],
      ['narr', '那一夜，叔姪倆就著一盞燈喝酒。一壺酒喝到見底，話還沒說完。']] },
  { id: 'again', cat: 'special', name: '明年再來', icon: '🌱', desc: '今年的帳，就當是學費。',
    hint: '客棧評價只有一顆星，而且主線最多只完成一條',
    cond: (c) => !!(c.EV && c.EV.rank.stars <= 1 && c.done <= 1),
    lines: () => [['narr', '叔父繞著客棧走了一圈，摸了摸櫃檯，又踮起腳，摸了摸那塊舊招牌。'], ['uncle', '{P}，這一年，很難吧？'],
    ['player', '嗯。比我原本想的難多了。'],
      ['uncle', '叔父頭一年自己顧這間客棧，差點把房子都賠了進去，比你還慘。'], ['uncle', '客棧這門生意，哪有一年就做起來的。今年的帳，就當學費吧。'], ['uncle', '來，明天一早，咱們叔姪倆一起開門。'],
      ['narr', '等明天一早，天還沒亮，叔父大概就會先把門口的雪掃乾淨，然後跟你一起，把雲來客棧的門板一塊一塊卸下來。']] },
];

// ---------- 好感度結局：每位夥伴一幕（love＝成為戀人時多一句、fam＝成為家人時多一句） ----------
// v19：戀人結局的 love 是一段對話（少掌櫃也會開口），不是一句話
const HEART_ENDINGS = {
  lian: { name: '灶火長明',
    lines: [['narr', '打烊後的灶房只剩一盞燈。阿蓮把最後一鍋高湯熬好，盛了兩碗。'], ['lian', '少掌櫃，這一年阿蓮做了好多菜喔。最想做的，一直是這一碗。'],
      ['narr', '是一碗清湯麵，湯清得照得出人影。'], ['lian', '爺爺說過，御廚的湯要熬給天下人喝。阿蓮不貪心，這間客棧的人都喝得到，就夠了。'],
      ['lian', '明年、後年，還有以後的每一年，灶上的火，阿蓮都替你顧著喔。']],
    love: [['narr', '阿蓮把碗推到你面前，自己卻沒動筷子，低著頭搓圍裙角，搓出了一道褶子。'], ['lian', '少掌櫃……阿蓮有件事，想了一整年了。'],
      ['player', '什麼事？湯鹹了？'], ['lian', '才不是！是……往後的每一碗湯，第一口都是你的。這個規矩，只給你一個人喔。'],
      ['player', '那最後一口呢？'], ['lian', '最後一口……也是。中間的，阿蓮陪你一起喝。'],
      ['narr', '灶膛裡的火劈啪一響，蹦出一顆火星。']] },
  qing: { name: '劍與托盤',
    lines: [['narr', '雪夜，蘇嵐在後院練劍。劍光一停，{她|他}還劍入鞘，回頭朝你咧嘴一笑。'], ['qing', '{P}！師父來信了！說我下山歷練的期限滿了，可以回青嵐山了。'],
      ['qing', '可是我算了算，欠客棧的三百文花瓶錢，早就用跑堂還清了。現在想賴著，連個藉口都沒有！'], ['qing', '不成！我自願再賒十年茶飯錢！跑堂也是磨心性，我還沒磨完呢！'],
      ['narr', '{她|他}把一封回信塞進你手裡，上面寫著：「弟子蘇嵐，已經在桃溪鎮找到自己的劍道了。」']],
    love: [['narr', '蘇嵐把劍往肩上一扛，看看天，看看雪，就是不看你，末了清了清喉嚨。'], ['qing', '對了{P}，還有一句話，我沒寫進信裡。'],
      ['player', '哪一句？'], ['qing', '我的劍道……就是守著你。'],
      ['narr', '話一出口，{她|他}的耳根紅得比燈籠還亮，轉身就要跑。'], ['player', '欠的那十年，要不要改成一輩子？'],
      ['qing', '……成交！不准反悔！師父作證——啊，師父不在。那、那這場雪作證！']] },
  mo: { name: '榜上有名',
    lines: [['narr', '十二月初十的雪夜，白墨捧著兩卷紅紙來到櫃檯，先拿袖子把檯面擦了兩遍，才把紅紙攤開。'], ['mo', '掌櫃，門上那塊「客似雲來」的舊匾動不得，在下便另寫了一副對聯，想貼在門口。您看，這一回手穩了，一筆都沒有寫歪。'],
    ['mo', '以前那首詩，在下只敢寫在帳本的扉頁上。把自己的字掛到門口給人看，這是頭一次。'],
      ['narr', '紙上兩行端端正正的大字：「進門不問來時路，上桌先喝一碗湯」。落款的地方還空著。'], ['mo', '在下考了三次科舉，名字從來沒有上過榜。這副對聯上……在下想留一個名字。可以嗎？'],
      ['player', '寫啊，這還用問？'], ['mo', '落第書生白墨，今年總算有一張榜，上面寫著在下的名字了。']],
    love: [['mo', '還有……落款的地方，在下留得比平常寬了一些。'], ['player', '留那麼寬做什麼？'],
      ['mo', '在下練了三百遍。落款只寫「白墨」兩個字，怎麼寫都是歪的。'], ['narr', '白墨提起筆，手卻抖得厲害。{她|他}的筆尖懸在落款的地方，墨都快滴下來了，還是落不下去。'],
      ['mo', '這副對聯，在下要請人照著刻成木聯，在門口掛一輩子。落款不能寫錯。'], ['player', '那落款要寫誰的名字？'],
      ['mo', '寫『白墨』……旁邊，再寫上『{P}』。在下想跟你，在此長久。'],
      ['narr', '你握住白墨拿筆的手，把「白墨」和你的名字並排寫了上去。一筆都沒有歪。']] },
  miao: { name: '老桃樹下',
    lines: [['narr', '雪落在後院的老桃樹上。青苗坐在樹根上，晃著兩條腿。'], ['miao', '吶，老桃樹說，今年冬天不冷。它活了三百年，第一次這樣喔。'],
      ['miao', '樹下每天都有人說話、有人笑、有人偷吃桃子。偷吃的就是你啦！'], ['miao', '我決定了！明年春天，要讓老桃樹開出鎮上最多的花！客人一進門，就會聞到香香的味道！'],
      ['narr', '等明年春天到了，雲來客棧的桃花大概會開得比往年都盛，花瓣落滿整個院子，早上掃乾淨，傍晚又是一地。']],
    fam: [['miao', '……家人桃，明年也會結的。每一年都會。']] },
  shan: { name: '最後一趟鏢',
    lines: [['narr', '打烊後，鐵山拎著一罈老酒，在門檻上一屁股坐下，先給你倒了一碗。'], ['shan', '小掌櫃，俺走鏢那些年，送過金子、送過藥材、送過人。'],
      ['shan', '哪一趟都一樣。東西送到，人就散了。'], ['shan', '這一年，俺哪兒也沒去。俺琢磨著，這大概是俺這輩子押過最好的一趟鏢。'],
      ['shan', '押的就是這間客棧。送到哪兒算完？……俺不想送完。乾了！']],
    love: [['narr', '碗裡的酒喝乾了。鐵山沒再倒，拇指抹著碗沿，眼睛盯著門外的雪。'], ['shan', '小掌櫃，俺嘴笨。有句話憋了好些日子了。'],
      ['player', '你說，我聽著。'], ['shan', '往後你走到哪兒，俺這趟鏢就押到哪兒。鏢銀不收，押一輩子。'],
      ['player', '那我這件鏢可貴重得很，磕不得，碰不得。'], ['shan', '哈！俺曉得。這一趟，俺一步都不會走錯。']] },
  jiu: { name: '五百年的月亮',
    lines: [['narr', '屋頂上，胡九娘提著一壺酒，月光底下，影子順著瓦片拖出去老長。'], ['jiu', '小掌櫃，那個請我吃麵的人，我等了二十年。今天，他回來了。'],
      ['jiu', '怪就怪在……見著他的時候，我心裡盤算的，是待會兒要跟你說什麼。'], ['jiu', '五百年了，月亮還是那個月亮。倒是底下這些燈火，一年比一年好看。'],
      ['narr', '她把酒壺遞給你，眼角一彎，自己先笑了。']],
    love: [['jiu', '小掌櫃，狐狸怎麼報恩，你聽過沒有？'], ['player', '以身相許？'],
      ['jiu', '呸，那是戲文裡瞎編的。狐狸報恩，是賴著不走，賴一輩子。'], ['narr', '她把頭靠在你肩上。一條毛茸茸的尾巴從背後繞過來，把兩個人圈在了一塊。'],
      ['jiu', '往後五百年，我就賴在你身邊了。先說好，不許嫌我老。'], ['player', '五百年太短了。'],
      ['jiu', '……傻子。那就再加五百年。']] },
  tie: { name: '雲紋劍',
    lines: [['narr', '天剛亮，後院叮叮噹噹的打鐵聲停了。姜鐵兒一臉煤灰，捧著一把劍衝進大堂。'], ['tie', '少掌櫃！打好了！壓箱底的好鐵，我全用上了！這輩子就數這把最好！'],
      ['narr', '劍身上刻著一朵歪歪扭扭的雲。劍譜上找不著這種紋樣，客棧招牌上倒有一朵，歪得一模一樣。'], ['tie', '我爹說，好劍得有名字。我想了三天，就叫「雲來」！'],
      ['tie', '這把可不是給你的，是給客棧的！就掛在大堂上，看以後誰還敢來鬧事！']],
    love: [['narr', '你伸手要接劍，姜鐵兒一把抓住你的手，翻過來，盯著你的手指看。'], ['tie', '……那枚鐵戒指，你還戴著呢。'],
      ['player', '妳打的，我哪捨得摘。'], ['tie', '嘿嘿……劍是給客棧的。那個，那個才是給你一個人的。'],
      ['tie', '我爹說，打鐵的一輩子只給一個人打戒指。我敲了三天三夜才敲出來的，不准還我喔！'], ['player', '還妳？我還想湊一對呢。'],
      ['tie', '……那、那明天就開爐！']] },
  xuan: { name: '十卦一準',
    lines: [['narr', '十二月初十的雪夜，玄塵把燈芯撥亮，左右瞧了瞧，三枚銅錢往桌上一撒。'], ['xuan', '少掌櫃，貧道替客棧起了一卦，問的是明年。大吉！上上大吉！'],
      ['player', '這回真算了？'], ['xuan', '算了！這回真算了！雖說師父老唸貧道的卦，十卦九不準……'],
      ['xuan', '不過貧道這一年也想明白了。準不準先擱一邊，有人陪著貧道等它應驗，這卦就沒白算。'],
      ['narr', '前些日子師父來信，問{她|他}過年回不回山上。玄塵只回了一句：「弟子在山下修行，修得正好。」師父看了，八成要先罵一句，再把信摺好收起來。']],
    love: [['xuan', '少掌櫃……貧道還偷偷算過一卦。'], ['player', '又算什麼了？'],
      ['xuan', '姻緣。……十卦裡頭，就那一卦準。'], ['player', '卦象怎麼說？'],
      ['xuan', '卦象說：「{妳|你}喜歡的人就在眼前，再不開口，可就錯過了。」'], ['narr', '玄塵自己先繃不住，笑得趴倒在桌上，銅錢叮叮噹噹滾了一地。你彎腰去撿，三枚全是正面。']] },
  baizhi: { name: '最後一帖藥',
    lines: [['narr', '白芷把藥箱擱上櫃檯，從最底層拿出一張藥方，摺得方方正正。'], ['baizhi', '今年最後一帖藥。開給你的。'],
      ['narr', '藥方上只寫了幾行字：「早睡。按時吃飯。累了就說。有事，叫白芷。」'], ['baizhi', '煙水我走遍了，病人看過不知多少，沒在哪個地方待過這麼久。'],
      ['baizhi', '這帖藥得長年吃。我不留下來盯著，你準會忘。']],
    love: [['narr', '白芷拉過你的手腕，兩指搭上脈門，板著臉閉上眼。'], ['baizhi', '……嗯，脈象穩。'],
      ['player', '那大夫自己的呢？'], ['baizhi', '我的？亂得很。……都怪你。'],
      ['player', '這病有得治嗎？'], ['baizhi', '能治。方子早就開好了。這輩子每天見你一面，少一天都不行。']] },
  moyu: { name: '等人回家',
    lines: [['narr', '天還沒亮，墨羽已經從山裡回來，肩上扛著一頭野鹿，靴子上的雪結成了冰碴。'], ['moyu', '……以前，我只曉得怎麼在山裡活命。'],
      ['moyu', '今年學了幾樣。跟人一桌吃飯，說「謝謝」……還有，等人回家。'],
      ['narr', '他把鹿交給灶房，在火塘邊坐下，兩隻靴子伸到火前。嘴角往上提了提，又放平了。'], ['moyu', '……明年開春，我教你射箭。站得穩，就不難。']],
    love: [['narr', '墨羽從懷裡摸出一支磨得發亮的箭，在手裡轉了兩圈，又放下。'], ['moyu', '……那支守心箭，你掛在床頭。我看到了。'],
      ['player', '你送的，當然要掛在最顯眼的地方。'], ['moyu', '山裡有規矩，獵人只替一個人刻箭。刻了，就守那個人一輩子。'],
      ['moyu', '我不太會說話。……嗯。這樣就好。'], ['narr', '他別過臉去，往火塘裡添了根柴。耳根是紅的，也不知是不是火烤的。']] },
  aniu: { name: '第五碗飯',
    lines: [['narr', '碼頭收工的鐘剛敲過，阿牛就扛著一袋米衝進客棧，汗順著下巴往下滴，還咧著嘴笑。'], ['aniu', '少掌櫃！俺給客棧扛了這麼些日子的米，一袋都沒摔過！'],
      ['aniu', '俺娘來信，問俺在鎮上過得好不好。俺回她，每天五碗飯！'], ['aniu', '俺想……俺想叫俺娘也來吃碗阿蓮姊的陽春麵。少掌櫃，明年過年，能請她來不？'],
      ['narr', '明年過年，客棧裡八成要多一位老太太，笑起來跟阿牛一模一樣，熱騰騰的陽春麵，一口氣能吃三碗。']],
    love: [['aniu', '少、少掌櫃，俺娘信裡還寫了一句……'], ['player', '寫什麼了？'],
      ['aniu', '她說，要親眼瞧瞧，讓俺吃不下飯的那個人，到底長啥樣。'], ['player', '吃不下飯？你一天五碗，叫吃不下？'],
      ['aniu', '剛喜歡上你的那幾天……俺只吃得下四碗。嘿嘿，少了整整一碗，這可是大事！'], ['narr', '阿牛撓著頭傻笑，從耳朵一路紅到脖子根。']] },
  sunpo: { name: '一壺老茶',
    lines: [['narr', '孫婆婆在大堂沏了一壺老茶，拿杯蓋敲敲桌子，把你和雲伯都叫了過來。'], ['sunpo', '你們叔姪兩個喲，一個小時候偷我的茶點，一個年紀輕輕就管起客棧，沒一個讓人省心。'],
      ['uncle', '孫婆婆，那都四十年前的事了，您還提……'], ['sunpo', '四十年前的事，婆婆記得清清楚楚。今年這些事，婆婆也忘不了嘍。'],
      ['sunpo', '來，喝茶。涼了就再沏一壺，婆婆還泡得動。']],
    fam: [['sunpo', '乖孫，婆婆這輩子最得意的，就是老了老了，還多了你這個親{孫子|孫女}。']] },
  jinling: { name: '只有味道',
    lines: [['narr', '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。'], ['jinling', '哼，要我回去？金鼎樓一道菜，光擺盤就三刻鐘，客人才動一筷子就得喝彩，假得要命。'],
      ['jinling', '這裡的客人呢，吃完就一句「再來一碗」。哼，比那些好聽多了。'], ['narr', '她把聘書左一折右一折，折成一隻紙鶴，往你的櫃檯上一擱。'],
      ['jinling', '娘留的字條說，我現在的菜「有味道了」。是誰陪我熬焦了一鍋又一鍋，你自己心裡清楚！……不准得意！']],
    love: [['jinling', '……喂。'], ['player', '怎麼了？'],
      ['jinling', '以後我做的每一道菜，第一口都歸你。這是命令！聽見沒有？'], ['player', '遵命，金大廚。那要是不好吃呢？'],
      ['jinling', '我做的菜怎麼可能不好吃！……真不好吃，你也得說好吃。'], ['narr', '她把頭扭了過去。櫃檯上那隻紙鶴翹著一邊翅膀，上頭有一行小字：「給笨蛋掌櫃」。']] },
  shenyan: { name: '不結的案',
    lines: [['narr', '沈硯把一疊卷宗擱在桌上，理齊了邊，蓋上縣衙的大印。'], ['shenyan', '這一年經手的案子，都在裡面。照規矩，我在桃溪鎮的差事也該結了。'],
      ['shenyan', '縣衙要調我回城裡。我推掉了。'], ['shenyan', '我跟大人說，全縣的辣油麵，就桃溪鎮這一家做得好。得有人就近看著，免得有人來吃霸王餐。'],
      ['narr', '你頭一回聽見沈硯笑出聲。{她|他}自己也怔了怔，低頭去收那方大印。']],
    love: [['shenyan', '還有一件。我手上有樁案子，沒結。'], ['player', '什麼案子？'],
      ['shenyan', '盜心案。賊人天天在大堂晃悠，人贓並獲，我下不了手拿人。'], ['player', '那沈捕快打算怎麼發落？'],
      ['shenyan', '不交縣衙。就近看管，看一輩子。……賊人是你。'], ['narr', '沈硯把卷宗合上，嘴角還翹著。這一次，{她|他}沒有別過臉去。']] },
  ruyan: { name: '說不完的書',
    lines: [['narr', '十二月初十那晚的團圓飯後，碗筷還沒收，柳如煙一拍醒木，滿堂的夥計都住了嘴。'], ['ruyan', '別人家的故事，今晚不說。今晚就說咱們雲來客棧，這一年。'],
      ['narr', '她從春天說起。說少掌櫃頭一天開門，怎麼個手忙腳亂；說夜裡闖祕境，驚出幾身冷汗；說踢館那回，灶房裡的火光……'],
      ['ruyan', '我東奔西跑這些年，攢下上千個故事。最好的就數這一個，我自己也在裡頭呢。'], ['ruyan', '這段書還沒完。欲知後事，明年，咱們接著說。']],
    love: [['ruyan', '對了，最後一回，我已經寫好了。'], ['player', '寫的誰？'],
      ['ruyan', '一個說書人，一個掌櫃。說書人滿天下跑，掌櫃呢，就守著一間小客棧。'], ['player', '那結局呢？'],
      ['ruyan', '嘻，想聽？「從此以後」。'], ['narr', '柳如煙把醒木放進你手裡，替你把手指合攏。'],
      ['ruyan', '後頭的，咱們一起寫。']] },
  aishan: { name: '有饢有茶',
    lines: [['narr', '後院架起了烤爐。艾山撒一把孜然，唱一句家鄉話的歌，火星子跟著往上竄。'], ['aishan', '少掌櫃，這歌是我小時候在綠洲，我娘唱給我聽的。說的是，有饢有茶的地方，就是家！'],
      ['aishan', '我跟著駝隊走了這麼多年，總以為家在路的盡頭，還得走。'], ['aishan', '哪曉得才走到半路，就有一間客棧，天天給我留著燈。'],
      ['narr', '那晚的羊腿烤得金黃，油滴進炭裡滋滋響，香味飄了一整條街。鄰居們端著碗來敲門，客棧又鬧到了半夜。']],
    love: [['aishan', '少掌櫃，下回駝隊經過，我帶你去看沙漠的星星！'], ['player', '沙漠的星星，跟這裡的不一樣？'],
      ['aishan', '多得多了！數都數不完！我娘說，數星星的時候誰在你旁邊，誰就是你一輩子的駝鈴。'], ['player', '駝鈴？'],
      ['aishan', '駝鈴嘛，走到哪裡都聽得見。迷了路，聽著鈴聲就能找回來。等看完了星星，我們一起回家。']] },
  yan: { name: '三百年的茶',
    lines: [['narr', '後院新栽的茶樹下，劍無歸泡了一壺茶，推到你面前。'], ['yan', '三百年前，有個人也跟你一樣，守著個小茶攤，每天給我泡一壺茶。難喝。'],
      ['yan', '我封了劍冢，以為那些事也一起封在裡頭了。'], ['yan', '到了你這裡，又是一百多壺難喝的。怪了，我倒不想走了。'],
      ['yan', '這棵茶樹，明年能採頭一批新茶。到時候你來泡。泡壞了，劈柴去。']],
    fam: [['yan', '徒兒。……三百年了，頭一回叫這兩個字。還行，挺順口。']] },
  xiefu: { name: '心核的顏色',
    lines: [['narr', '三更的灶房，只剩謝夫一個站在灶台前，胸口的心核一閃一閃。'], ['xiefu', '少掌櫃。謝夫在整理這一年的紀錄。'],
      ['xiefu', '做菜次數：一萬兩千三百零七次。客人說「好吃」：一萬一千九百九十次。少掌櫃笑了：無法計算。'],
      ['xiefu', '主人說，料理，是讓人「幸福」的機關。謝夫，觀察了一年。同一碗麵，有人陪著吃，笑的次數，比較多。'], ['narr', '心核亮成了橙色，跟灶膛裡的火一個顏色。']],
    fam: [['xiefu', '「家人」，這道銘文，謝夫已刻入心核最深處。抹除方法：無。']] },
  lubu: { name: '天下無雙的跑堂',
    lines: [['narr', '十二月初十的雪夜，呂布把方天畫戟擦得雪亮，雙手托著，掛上了客棧大門。'], ['lubu', '少掌櫃！吾琢磨了一年，總算琢磨通了！'],
      ['lubu', '當年吾在戰場上天下無雙！可天下這麼大，沒有一處，能讓吾放下兵器，安生吃一頓飯。'], ['lubu', '如今吾一天端三百盤菜，比打仗還累！哈哈哈！痛快！'],
      ['lubu', '從今往後，這桿畫戟就掛在這裡，替客棧看門！誰敢來鬧事，先問過人中呂布！']],
    fam: [['lubu', '義父！明年吾還要當汝的跑堂！後年也是！這輩子，吾再也不換了！']] },
  yaoguang: { name: '不打烊的星星',
    lines: [['narr', '屋頂上，瑤光抱著膝蓋，仰頭望著北邊的夜空。北斗七星，第七顆的位子還空著。'], ['yaoguang', '{P}，天上的姊姊們又來問了，問我要不要回去。'],
      ['yaoguang', '我跟她們說，人間有糖葫蘆，有熱湯，客人吃完了會說「謝謝」。打了烊，大家還一起收拾桌子呢。'],
      ['yaoguang', '她們說我傻。我覺得我可聰明了。'], ['narr', '那一夜，北邊的天格外亮。六顆星子一顆接一顆地眨。']],
    love: [['yaoguang', '{P}……我還跟姊姊們多說了一句。'], ['player', '哪一句？'],
      ['yaoguang', '我說，人間有你呀。……這句最要緊。'], ['narr', '北邊天上，有顆小星星閃了兩下，又趕緊暗下去。'],
      ['yaoguang', '她們說，你要是欺負我，就把你拎到天上罰站。'], ['player', '那可不得了，我得一輩子對妳好。'],
      ['yaoguang', '嗯！一言為定！來，拉勾！']] },
  haire: { name: '不熄的燈',
    lines: [['narr', '夜裡起了霧。海若照例在客棧門口，點起那盞燈。'], ['haire', '{P}，這是第一個冬天，不用我一個人守。'],
      ['haire', '歸墟裡的時光，跟外面流得不一樣。以前的事，只有我還記得。今年的，我想記得最清楚。'], ['haire', '就算明年又重來一次，我也會在燈塔上等你。等你再來帶我回家。'],
      ['narr', '霧散了。門口那盞燈照著雪地，照出一圈暖黃。']],
    love: [['haire', '{P}，有件事我想跟你約好。'], ['player', '什麼事？'],
      ['haire', '以前每一次，都是我在燈塔上等你。……這一次，換你等我。'], ['haire', '我會自己走回來。看著這盞燈，一步一步，走到你身邊。'],
      ['player', '燈我來點。夜夜都點著，等妳回來。'], ['narr', '海若笑了，把手放進你的手心。那隻手是暖的。這是第一次。']] },
  mohui: { name: '只照明天',
    lines: [['narr', '打烊後，莫回站在櫃檯後頭那面鏡子前。桌椅、燈籠、樓梯，整間客棧都映在裡頭。'], ['mohui', '少掌櫃，我數過了。這一年，你回頭的次數，越來越少。'],
      ['mohui', '那位掌櫃倒回去九百九十九次，就為了改掉一件後悔的事。你也有後悔的事。你帶著它，照樣往前走。'],
      ['mohui', '我想看看明年的你。後年的，大後年的……'], ['narr', '鏡子裡，莫回的倒影從頭到腳是完整的，第一次沒有裂痕。']],
    love: [['mohui', '少掌櫃，當鏡子的，有一件憾事。'], ['player', '是什麼？'],
      ['mohui', '照得到過去，照不到以後。偏偏我想看的，是你以後的日子。'], ['player', '那明天的我，記得照好看一點。'],
      ['mohui', '不用照。明天你會站在這裡，我會在你旁邊。這件事，說好了。'], ['narr', '鏡面上浮起一層薄霧。霧一散，鏡子裡多了兩個人影，肩挨著肩。']] },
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
    try { const s = JSON.parse(localStorage.getItem(END_KEY) || 'null'); if (s && s.got) return s; } catch (e) { Dbg.err(e); }
    return { v: 1, got: {} };
  },
  save(st) { try { localStorage.setItem(END_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } },
  got(id) { return Endings.load().got[id] || null; },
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
  // 「明年再來」說明天一起開門：主結局已經說客棧要關門（封脈、開脈的三種結局）時不播，畫廊照樣記下（作者 2026-12-13）
  skipSpecial(id) {
    if (id !== 'again' || typeof Saga === 'undefined' || !Saga.route) return false;
    try { const k = Saga.route().kind; return k === 'chose' || k === 'lost' || k === 'none' || k === 'wait'; } catch (e) { return false; }   // v139：沒能做出抉擇也一樣
  },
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
    const special = SPECIAL_ORDER.find(id => got.includes(id) && !Endings.skipSpecial(id)) || null;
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
