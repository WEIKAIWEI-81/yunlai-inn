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
  { id: 'partial', cat: 'main', name: '未竟之事', icon: '○', desc: '有些事辦成了，有些事還沒有辦完。',
    hint: '三條主線沒有全部完成',
    cond: (c) => c.done < 3,
    lines: () => [['uncle', '這一年，你辦成了不少事，也有幾件還沒有辦完。'], ['uncle', '不要緊，客棧還在，人也都還在。剩下的事，我們明年接著做，叔父陪你一起把它做完。'], 
      ['narr', '窗外的雪越下越大。叔姪兩個人湊在一盞燈底下，把還沒做完的事一件一件寫在紙上。'], ['player', '叔父，後門會嘎吱響，這個也要寫嗎？'], ['uncle', '寫啊。寫下來，明年才賴不掉。'], ['narr', '寫滿了兩張，叔父拿起來吹乾，壓在櫃檯的算盤底下。']] },
  // ---------- 客棧評價（五種） ----------
  ...(typeof INN_RANKS !== 'undefined' ? INN_RANKS : []).map(R => ({
    id: 'rank' + R.stars, cat: 'rank', name: R.name, icon: R.stars + '★', desc: `客棧評價 ${R.stars} 星。`,
    hint: Object.keys(R.req).length ? Object.entries(R.req).map(([k, n]) => Chronicle.reqText(k, n)).join('、') : '其他',
    cond: (c) => c.EV && c.EV.rank === R,
    own: () => ({ inn: G.innLevel }),   // v241：重看的時候，看到的客棧也照那一年的等級
    lines: (r) => [['narr', `叔父把這一年的帳本從頭翻到尾，看完了才闔上，嘆了一口氣，${R.stars >= 3 ? '是滿意的那種。' : '是心疼的那種。'}`], ...Endings.rankOut(R, false, r && r.inn), ...R.lines.map(l => [...l]), ['narr', '那一夜，雲來客棧的燈油添了又添，大家有說不完的話。二更都敲過了，窗紙還是亮的。']],
  })),
  // ---------- 特殊結局（年底只播符合的第一個；畫廊照這個順序排） ----------
  // v128：「百味圓滿」（收集冊全部完成）跟著收集冊拿掉，全收集改看萬象之卷（萬象歸一）
  { id: 'mirror', cat: 'special', name: '往前走', icon: '🪞', desc: '鏡中客看見了一個不回頭的掌櫃。',
    hint: '二周目：莫回在客棧、打倒千悔魘，而且這一輪一次都沒用過後悔寶物',
    cond: () => !!(G.companions.mohui && G.dungeon.bosses.qianhui && !((G.stats && G.stats.rewinds) > 0)),
    lines: () => [['narr', '十二月初十的雪夜，櫃檯後面那面古鏡忽然亮了起來。光很淡，剛好照在旁邊的算盤上。'], ['mohui', '少掌櫃，這一年，你一次都沒有回頭。'],
      ['mohui', '沙漏、後悔藥、鏡子，你一樣都沒有用過。就算選錯了，你也只說一句「那明天再想辦法」。'], ['mohui', '溫掌櫃到最後都沒有學會這件事。你一開始就會了。'],
      ['player', '我也後悔過啊。只是後悔完了，隔天還是得開門做生意。'],
      ['narr', '鏡面輕輕一響。它沒有碎，聽起來像是春天河面上的冰化開了，鏡子裡只剩下一片清清亮亮的水光。'],
      ['narr', '水順著鏡框往下滴。莫回伸手去接，接了滿手。'], ['mohui', '……是溫的。鏡子裡面，以前一直是冰的。'], ['player', '帳本！先把帳本拿開，墨要糊掉了！'],
      ['mohui', '以後，我不會再把誰困在過去了。我想跟大家一起往前走。']] },
  { id: 'grand', cat: 'special', name: '滿堂紅', icon: '🏮', desc: '這一年來到客棧的每一個人，一個都沒少。',
    hint: '這一輪請得到的夥伴全部留在客棧，一個都沒離開（合不來的要先和好）',
    cond: () => Endings.allMates(),
    lines: () => [['narr', '十二月初十的雪夜，雲來客棧的大堂擺滿了桌子，一張接一張，從櫃檯一路排到門口。'], ['narr', '你從頭數到尾，又倒著數了一遍。這一年來到客棧的每一個人，一個都沒有少。'],
      ['uncle', '我走的時候，這大堂冷冷清清的，都快長出蘑菇來了。……現在這一桌一桌坐著的，都是你請回來的家人啊。'], ['lian', '少掌櫃，菜都上齊了！大家都在等你說一句呢。'],
      ['narr', '你端著杯子站起來。前面還在搶位子的、搶筷子的，全都停下來看你。'], ['player', '（本來想好了一大段話，現在一句也想不起來。）'],
      ['player', '那就開動吧！'], ['narr', '歡呼聲、碰杯聲、笑聲，一直傳到鎮子的另一頭。桃溪鎮上了年紀的人都說，沒見過哪個雪夜這麼熱鬧。']] },
  { id: 'emperor', cat: 'special', name: '御賜金匾', icon: '🏆', desc: '連宮裡都知道桃溪鎮有一間客棧。',
    hint: '在御膳房總管面前守住雲來客棧的招牌',
    cond: () => G.dungeon.flags.emperorDuel === 'win',
    lines: () => [['narr', '十二月初十的夜裡，門外忽然傳來車馬聲。一隊宮裡的人馬踩著雪停在雲來客棧門口。'], ['narr', '帶頭的，正是昨天輸給你們的御膳房總管。他不好意思看你，眼睛一直看著別的地方。身後的侍從抬著一塊匾額，上面蓋著紅綢。'],
      [ZONGGUAN(), '聖上昨天回去的路上一句話都沒有說。到了晚上才開口，說「朕的御膳房，竟然比不上一間鄉下客棧」。'], [ZONGGUAN(), '咳……這塊匾額，是聖上親筆寫的，工匠趕了一天一夜才刻好。'],
      ['narr', '紅綢揭開，匾上四個金漆大字：「天下一味」。'], ['narr', '你回頭看叔父。他張著嘴，手上的酒都灑到鞋子上了。'],
      [ZONGGUAN(), '掌櫃的，咱家昨天夜裡照著你最後那道菜做了三遍，味道就是不對。'], ['player', '那道菜急不得。你改天來我們灶房，我做一遍給你看。'], [ZONGGUAN(), '……咱家要先問過聖上。'],
      ['uncle', '哈哈哈！{P}，我們雲家一代一代守著這間客棧，今天總算是光宗耀祖了！']] },
  { id: 'legends', cat: 'special', name: '群仙赴宴', icon: '🌠', desc: '劍光、星光，和一陣好香的酒菜味。',
    hint: '劍無歸、瑤光、謝夫、呂布、海若、莫回同一年都在客棧（合不來的要先和好）',
    cond: () => Endings.legendIds().every(id => G.companions[id]),
    lines: (r) => [['narr', '十二月初十的晚上，雪停了，月亮也出來了。客棧後院擺了一桌特別的酒席。'],
      ['yan', '三百年前的劍客、天上掉下來的星星……這間客棧收留的怪人，可真不少。'], ['yaoguang', '劍大哥自己也是怪人呀！'],
      ...(r && r.ng ? [['lubu', '鐵人，再烤一串！吾那一串被瑤光拿走了！'], ['xiefu', '報告：剩兩串。呂布，已經吃了九串。'], ['haire', '燈我放在桌上了。這樣大家都夾得到菜。']] : []),   // 第一輪只有劍無歸和瑤光
      ['narr', '往後桃溪鎮的人大概會一直傳著今晚的事，說那一夜，雲來客棧的上空有劍光、有星光，還有一陣酒菜香，隔著三條街都聞得到。'], ['narr', '「雲來客棧，連神仙都愛來」，這句話恐怕很快就要變成鎮上的俗語了。']] },
  { id: 'rich', cat: 'special', name: '富甲一方', icon: '💰', desc: '庫房裡的錢箱堆得比鐵山還高。',
    hint: `年底時持有 ${END_RICH.toLocaleString()} 文以上`,
    cond: () => G.money >= END_RICH,
    lines: () => [['narr', '年底結帳，算盤打了一整夜。庫房裡的錢箱一個疊一個，堆得比人還高。'], ['uncle', '一、一百萬文？{P}，你……你沒去打劫吧？'],
      ['uncle', '咳。有錢是好事。不過我們雲家的規矩你得記住，鎮上有人沒飯吃的時候，客棧的灶就得替他們開著。'],
      ['player', '記住了。那明天一早，先在門口熬一鍋粥吧。'],
      ['narr', '等明天一早，雲來客棧門口大概就會擺起一大鍋不收錢的熱粥。'], ['narr', '我猜叔父會搶著掌勺。看到瘦的，他多舀半勺。看到帶孩子的，他再添一勺。'],
      ['narr', '隊伍應該會從石獅子旁邊一路排到街角。大家的手凍得通紅，捧到熱碗就捨不得放。'], ['narr', '往後鎮上的人喝著粥，八成會笑說，全天下就數這一鍋最貴。']] },
  { id: 'lonely', cat: 'special', name: '一盞孤燈', icon: '🕯', desc: '人少，清靜。燈點著，人就會來。',
    hint: `年底時客棧裡的夥伴（不算自己）只有 ${END_LONELY} 人以下`,
    cond: () => State.joined().filter(id => id !== 'player').length <= END_LONELY,
    lines: () => [['narr', '打烊後的大堂空蕩蕩的，只有幾張桌子、幾把椅子，和一盞燈。'], ['uncle', '人少也好，清靜。這一年也辛苦你了。'],
      ['uncle', '叔父年輕的時候，也是一個人守著這間客棧。守著守著，屋子裡就慢慢坐滿了人。'], ['uncle', '不用急。只要燈還點著，人就會來的。'], ['player', '那明天多煮兩碗飯吧，說不定真的有人來。'],
      ['narr', '那天晚上，叔姪倆就著一盞燈喝酒。一壺酒都喝光了，話還沒有說完。']] },
  { id: 'again', cat: 'special', name: '明年再來', icon: '🌱', desc: '今年的帳，就當是學費。',
    hint: '客棧評價只有一顆星，而且主線最多只完成一條',
    cond: (c) => !!(c.EV && c.EV.rank.stars <= 1 && c.done <= 1),
    lines: () => [['narr', '叔父繞著客棧走了一圈，摸了摸櫃檯，又踮起腳，摸了摸那塊舊招牌。'], ['uncle', '{P}，這一年很難吧？'],
    ['player', '嗯。比我原本想的難多了。'],
      ['uncle', '叔父頭一年自己顧這間客棧，差點把房子都賠了進去，比你還慘。'], ['uncle', '客棧這門生意，哪有一年就做起來的。今年的帳就當學費吧。'], ['uncle', '來，明天一早，我們叔姪倆一起開門。'],
      ['narr', '明天天還沒亮，叔父大概就會先把門口的雪掃乾淨。'], ['narr', '你八成會被掃帚的聲音吵醒，披上衣服跑出去，看見他已經站在門邊等你了。'],
      ['narr', '然後一個人抬一頭，把雲來客棧的門板一塊一塊卸下來。'], ['narr', '第一位客人什麼時候會來，誰也不知道。水先燒開再說吧。']] },
];

// ---------- 好感度結局：每位夥伴一幕（love＝成為戀人時多一句、fam＝成為家人時多一句） ----------
// v19：戀人結局的 love 是一段對話（少掌櫃也會開口），不是一句話
const HEART_ENDINGS = {
  lian: { name: '灶火長明',
    lines: [['narr', '打烊後的灶房只剩一盞燈。阿蓮把最後一鍋高湯熬好，盛了兩碗。'], ['lian', '少掌櫃，這一年阿蓮做了好多菜喔。可是最想做給你吃的，一直都是這一碗。'],
      ['narr', '那是一碗清湯麵，湯清得可以照出人影。'], ['lian', '爺爺說過，御廚的湯要熬給天下人喝。可是阿蓮不貪心，只要這間客棧的人都喝得到，就很夠了。'],
      ['lian', '明年、後年，還有以後的每一年，灶上的火阿蓮都替你顧著喔。']],
    love: [['narr', '阿蓮把碗推到你面前，自己卻沒有動筷子，只是低著頭搓圍裙角，搓了好久。'], ['lian', '少掌櫃……阿蓮有件事，想了一整年了。'],
      ['player', '什麼事？湯鹹了？'], ['lian', '才不是！是……以後阿蓮熬的每一碗湯，第一口都要留給你。這個規矩只給你一個人喔。'],
      ['player', '那最後一口呢？'], ['lian', '最後一口……也是你的。中間的，阿蓮陪你一起喝。'],
      ['narr', '灶膛裡的火劈啪一響，她嚇了一跳，整張臉都紅了。那天晚上，你們一人一口，把那碗麵連湯一起吃完了。']] },
  qing: { name: '劍與托盤',
    lines: [['narr', '下雪的夜裡，蘇嵐在後院練劍。練完最後一招，{她|他}把劍收回鞘裡，回頭朝你咧嘴一笑。'], ['qing', '{P}！師父來信了！他說我下山歷練的期限已經滿了，可以回青嵐山了。'],
      ['qing', '可是我算了一下，欠客棧的三百文花瓶錢，我早就用跑堂還清了。現在想賴著不走，連個藉口都沒有！'], ['qing', '不行！我自願再賒十年茶飯錢！跑堂也是在磨練心性，我還沒有磨練夠呢！'],
      ['narr', '{她|他}把一封回信塞進你手裡，上面寫著：「弟子蘇嵐，已經在桃溪鎮找到自己的劍道了。」']],
    love: [['narr', '蘇嵐把劍往肩上一扛，看看天，又看看雪，就是不敢看你，最後才清了清喉嚨。'], ['qing', '對了，{P}，還有一句話，我沒有寫進信裡。'],
      ['player', '哪一句？'], ['qing', '我的劍道……就是守著你。'],
      ['narr', '話一出口，{她|他}的耳根紅得比燈籠還亮，轉身就要跑。'], ['player', '{妳|你}剛才說要賒的那十年，要不要改成一輩子？'],
      ['qing', '……成交！不准反悔！師父可以作證——啊，師父不在。那、那就讓這場雪作證！']] },
  mo: { name: '榜上有名',
    lines: [['narr', '十二月初十的雪夜，白墨捧著兩卷紅紙來到櫃檯，先拿袖子把檯面擦了兩遍，才把紅紙攤開。'], ['mo', '掌櫃，門上那塊「客似雲來」的舊匾動不得，所以在下另外寫了一副對聯，想貼在門口。您看，這一回手穩了，一筆都沒有寫歪。'],
    ['mo', '以前那首詩，在下只敢寫在帳本的扉頁上。這一副，在下想掛在門口，給每一位客人看。'],
      ['narr', '紙上寫著兩行端端正正的大字：「進門不問來時路，上桌先喝一碗湯」。只有落款的地方還空著。'], ['mo', '在下考了三次科舉，名字從來沒有上過榜。這副對聯上……在下想留一個名字。可以嗎？'],
      ['player', '寫啊，這還用問？'], ['mo', '落第書生白墨，今年總算有一張榜，上面寫著在下的名字了。']],
    love: [['mo', '還有……落款的地方，在下留得比平常寬了一些。'], ['player', '留那麼寬做什麼？'],
      ['mo', '在下練了三百遍。可是落款只寫「白墨」兩個字的時候，怎麼寫都是歪的。'], ['narr', '白墨提起筆，手卻抖得厲害。{她|他}的筆尖懸在落款的地方，墨都快滴下來了，還是落不下去。'],
      ['mo', '這副對聯，在下要請人照著刻成木聯，在門口掛一輩子，所以落款不能寫錯。'], ['player', '那落款要寫誰的名字？'],
      ['mo', '寫『白墨』……旁邊再寫上『{P}』，代表在下跟你在此長久。'],
      ['narr', '你握住白墨拿筆的手，把「白墨」和你的名字並排寫了上去。一筆都沒有歪。']] },
  miao: { name: '老桃樹下',
    lines: [['narr', '雪落在後院的老桃樹上。青苗坐在樹根上，晃著兩條腿。'], ['miao', '吶，老桃樹說今年冬天一點都不冷。它活了三百年，還是第一次覺得不冷喔。'],
      ['miao', '因為樹下每天都有人說話、有人笑、有人偷吃桃子。偷吃的就是你啦！'], ['miao', '我決定了！明年春天，我要讓老桃樹開出鎮上最多的花！這樣客人一進門，就會聞到香香的味道！'],
      ['narr', '我想，等明年春天到了，老桃樹大概會開滿一整樹的花，花瓣落得整個院子都是，早上才掃乾淨，傍晚又是一地吧。']],
    fam: [['miao', '……家人桃明年也會結的。每一年都會。']] },
  shan: { name: '最後一趟鏢',
    lines: [['narr', '打烊後，鐵山拎著一罈老酒，在門檻上一屁股坐下，先給你倒了一碗。'], ['shan', '俺走鏢那些年，送過金子，送過藥材，也送過人。'],
      ['shan', '哪一趟都一樣。東西送到，人就散了。'], ['shan', '這一年俺哪兒也沒去。俺琢磨著，這大概是俺這輩子押過最好的一趟鏢。'],
      ['shan', '押的就是這間客棧。送到哪兒算完？……俺不想送完。乾了！']],
    love: [['narr', '碗裡的酒喝乾了。鐵山沒有再倒，拇指抹著碗沿，眼睛看著門外的雪。'], ['shan', '{P}，俺有句話，憋了好些日子了。'],
      ['player', '你說，我聽著。'], ['shan', '往後你走到哪裡，俺這趟鏢就押到哪裡。鏢銀不收，押一輩子。'],
      ['player', '那我這件鏢可貴重得很，磕不得，也碰不得。'], ['shan', '哈！俺曉得。這一趟，俺一步都不會走錯。']] },
  jiu: { name: '五百年的月亮',
    lines: [['narr', '屋頂上，胡九娘提著一壺酒，月光把她的影子拉得很長。'], ['jiu', '小掌櫃，請奴家吃麵的那個人，奴家等了二十年，今天他總算回來了。'],
      ['jiu', '可是奇怪得很……見到他的時候，奴家心裡想的，卻是等一下要跟你說什麼。'], ['jiu', '五百年了，月亮還是那個月亮。倒是底下這些燈火，一年比一年好看。'],
      ['narr', '她把酒壺遞給你，眼睛笑得彎彎的，像一隻吃飽了的狐狸。']],
    love: [['jiu', '小掌櫃，狐狸怎麼報恩，你聽過沒有？'], ['player', '以身相許？'],
      ['jiu', '呸，那是戲文裡亂編的。狐狸報恩，是賴著不走，一賴就是一輩子。'], ['narr', '她把頭靠在你肩上。一條毛茸茸的尾巴從背後繞過來，把兩個人圈在一起。'],
      ['jiu', '往後五百年，奴家就賴在你身邊了。先說好，不准嫌奴家老。'], ['player', '五百年太短了。'],
      ['jiu', '……傻子。那就再加五百年。']] },
  tie: { name: '雲紋劍',
    lines: [['narr', '天剛亮，後院叮叮噹噹的打鐵聲停了。姜鐵兒一臉煤灰，捧著一把劍衝進大堂。'], ['tie', '少掌櫃！打好了！壓箱底的好鐵，我全都用上了！我打過那麼多劍，就數這把最好！'],
      ['narr', '劍身上刻著一朵歪歪扭扭的雲。劍譜上沒有這種花紋，客棧的招牌上倒有一朵，歪得一模一樣。'], ['tie', '我爹說，好劍都要有名字。我想了三天，就叫「雲來」！'],
      ['tie', '這把可不是給你的，是給客棧的！就掛在大堂上，看以後誰還敢來鬧事！']],
    love: [['narr', '你伸手要接劍，姜鐵兒一把抓住你的手翻過來，盯著你的手指看。'], ['tie', '……那枚鐵戒指，你一直都戴著喔。'],
      ['player', '妳打的東西，我哪裡捨得拿下來。'], ['tie', '嘿嘿……劍是給客棧的。那個，那個才是給你一個人的。'],
      ['tie', '我爹說，打鐵的一輩子只給一個人打戒指。我敲了三天三夜才敲出來的，不准還我喔！'], ['player', '還妳？我還想湊一對呢。'],
      ['tie', '……那、那明天就開爐！']] },
  xuan: { name: '十卦一準',
    lines: [['narr', '十二月初十的雪夜，玄塵把燈芯撥亮，左右看了看沒有別人，才把三枚銅錢往桌上一撒。'], ['xuan', '少掌櫃，貧道替客棧起了一卦，問的是明年。大吉！上上大吉！'],
      ['player', '這次{妳|你}真的有算嗎？'], ['xuan', '有算！這次真的有算！雖然師父常常唸，說貧道的卦，十卦有九卦不準……'],
      ['xuan', '不過貧道這一年也想明白了。準不準沒有那麼重要，有人陪著貧道一起等它應驗，這一卦就沒有白算。'],
      ['narr', '前些日子師父來信，問{她|他}什麼時候搬回山上住。玄塵只回了一句：「弟子在山下修行，修得正好。」師父看了，八成會先罵一句，再把信摺好收起來。']],
    love: [['xuan', '少掌櫃……其實貧道還偷偷算過一卦。'], ['player', '又算了什麼？'],
      ['xuan', '姻緣。……十卦裡面，就那一卦準。'], ['player', '卦象怎麼說？'],
      ['xuan', '卦象說：「{妳|你}喜歡的人就在眼前，再不開口，就要錯過了。」'], ['narr', '玄塵說完，自己先忍不住，笑得趴倒在桌上，銅錢叮叮噹噹滾了一地。你彎腰去撿，三枚全是正面。']] },
  baizhi: { name: '最後一帖藥',
    lines: [['narr', '白芷把藥箱放上櫃檯，從最底層拿出一張藥方，摺得方方正正的。'], ['baizhi', '這是我今年開的最後一帖藥，開給你的。'],
      ['narr', '藥方上只寫了幾行字：「早睡。按時吃飯。累了就說。有事叫白芷。」'], ['baizhi', '我走遍了煙水，看過的病人數都數不清，從來沒有在一個地方待過這麼久。'],
      ['baizhi', '這帖藥要長年吃。我不留下來盯著，你一定會忘。']],
    love: [['narr', '白芷拉過你的手腕，三根手指搭在上面，一本正經地閉上眼睛。'], ['baizhi', '……嗯，脈象很穩。'],
      ['player', '那大夫自己的呢？'], ['baizhi', '我的？亂得很。……都怪你。'],
      ['player', '這病有得治嗎？'], ['baizhi', '能治。方子我早就開好了，就是這輩子每天都要見到你。少一天都不行。']] },
  moyu: { name: '等人回家',
    lines: [['narr', '天還沒亮，墨羽已經從山裡回來，肩上扛著一頭野鹿，靴子上的雪都結成了冰。'], ['moyu', '……以前，我只知道怎麼在山裡活下去。'],
      ['moyu', '今年我學了幾樣新的。跟人坐一桌吃飯，說「謝謝」……還有，等人回家。'],
      ['narr', '他把鹿交給灶房，在火塘邊坐下，兩隻靴子伸到火前。嘴角往上提了提，又放平了。'], ['moyu', '……明年開春，我教你射箭。站得穩就不難。']],
    love: [['narr', '墨羽從懷裡摸出一支磨得發亮的箭，在手裡轉了兩圈又放下。'], ['moyu', '……那支守心箭，你掛在床頭。我看到了。'],
      ['player', '你送的，當然要掛在最顯眼的地方。'], ['moyu', '山裡有個規矩，獵人一輩子只替一個人削這種箭。削了，就要守那個人一輩子。'],
      ['moyu', '我不太會說話。……你知道就好。'], ['narr', '他低頭往火塘裡添了一根柴。耳根是紅的，不知道是不是被火烤的。']] },
  aniu: { name: '第五碗飯',
    lines: [['narr', '碼頭收工的鐘剛敲過，阿牛就扛著一袋米衝進客棧，汗順著下巴往下滴，還咧著嘴笑。'], ['aniu', '少掌櫃！俺給客棧扛了這麼多日子的米，一袋都沒有摔破過！'],
      ['aniu', '俺娘來信，問俺在鎮上過得好不好。俺回信跟她說，俺每天都吃五碗飯！'], ['aniu', '俺想……俺想請俺娘也來吃一碗阿蓮姊的陽春麵。少掌櫃，明年過年，能不能請她來？'],
      ['narr', '我想，明年過年的時候，客棧裡大概會多一位笑起來跟阿牛一模一樣的大娘，熱騰騰的陽春麵，一口氣能吃三碗。']],
    love: [['aniu', '少、少掌櫃，俺娘信裡還寫了一句……'], ['player', '寫什麼了？'],
      ['aniu', '她說要親眼瞧瞧，讓俺吃不下飯的那個人到底長啥樣。'], ['player', '吃不下飯？你一天五碗叫吃不下？'],
      ['aniu', '剛喜歡上你的那幾天……俺只吃得下四碗。嘿嘿，少了整整一碗，這可是大事！'], ['narr', '阿牛撓著頭傻笑，從耳朵一路紅到脖子根。']] },
  sunpo: { name: '一壺老茶',
    lines: [['narr', '孫婆婆在大堂泡了一壺老茶，拿杯蓋敲敲桌子，把你和雲伯都叫了過來。'], ['sunpo', '你們叔姪兩個喲，一個小時候偷我的茶點，一個年紀輕輕就管起客棧，沒一個讓人省心。'],
      ['uncle', '孫姨，那都四十年前的事了，您怎麼還提……'], ['sunpo', '四十年前的事，婆婆到現在還記得清清楚楚。今年發生的這些事啊，婆婆也一樣忘不了嘍。'],
      ['sunpo', '來，喝茶。茶涼了就再泡一壺，婆婆還泡得動。']],
    fam: [['sunpo', '乖孫，婆婆這輩子最得意的，就是老了老了，還多了你這個親{孫子|孫女}。']] },
  jinling: { name: '只有味道',
    lines: [['narr', '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。'], ['jinling', '哼，要我回去？金鼎樓的菜光是擺盤就要三刻鐘，客人才吃一口就要跟著叫好，假得要命。'],
      ['jinling', '這裡的客人吃完，就只會說一句「再來一碗」。哼，比那些話好聽多了。'], ['narr', '她把聘書左一折右一折，折成一隻紙鶴，放在你的櫃檯上。'],
      ['jinling', '我娘留的字條說，我現在的菜「有味道了」。這個味道，是誰陪我燒焦了一鍋又一鍋才找回來的，你自己心裡清楚！……不准得意！']],
    love: [['jinling', '……喂。'], ['player', '怎麼了？'],
      ['jinling', '以後我做的每一道菜，第一口都歸你。這是命令！聽見沒有？'], ['player', '遵命，金大廚。那要是不好吃呢？'],
      ['jinling', '我做的菜怎麼可能不好吃！……就算真的不好吃，你也要說好吃。'], ['narr', '她把頭扭了過去。櫃檯上那隻紙鶴翹著一邊翅膀，翅膀上有一行小字：「給笨蛋掌櫃」。']] },
  shenyan: { name: '不結的案',
    lines: [['narr', '沈硯把一疊厚厚的卷宗放在桌上，理齊了邊，蓋上縣衙的大印。'], ['shenyan', '這一年經手的案子都在裡面。照規矩，我在桃溪鎮的差事也該結了。'],
      ['shenyan', '縣衙還是想調我回城裡。我推掉了。'], ['shenyan', '我跟大人說，全縣的辣油麵，就數桃溪鎮這一家做得最好。得有人就近看著，免得有人來吃霸王餐。'],
      ['narr', '這是你頭一回聽見沈硯笑出聲。{她|他}自己也愣了一下，低頭去收那方大印。']],
    love: [['shenyan', '還有一件事。我手上有一樁案子，還沒有結。'], ['player', '什麼案子？'],
      ['shenyan', '是一樁盜心案。那個賊天天在大堂裡走來走去，人贓並獲，可是我下不了手抓人。'], ['player', '那沈捕快打算怎麼發落？'],
      ['shenyan', '不交給縣衙。我打算自己就近看管，看一輩子。……賊人就是你。'], ['narr', '沈硯把卷宗合上，嘴角還翹著。這一次{她|他}一直看著你，沒有躲開。']] },
  ruyan: { name: '說不完的書',
    lines: [['narr', '十二月初十那晚，大家吃完團圓飯，碗筷還沒收，柳如煙一拍醒木，滿堂的夥計都安靜下來。'], ['ruyan', '今晚不說別人家的故事，就說我們雲來客棧這一年的事。'],
      ['narr', '她從春天說起。說少掌櫃第一天開門的時候有多手忙腳亂，說大家夜裡闖祕境嚇出了幾身冷汗，又說踢館那一次，灶房裡的火燒得有多旺……'],
      ['ruyan', '我到處跑了這麼多年，收集了上千個故事。最好的就是這一個，因為我自己也在裡面。'], ['ruyan', '這段書還沒說完呢。欲知後事如何，明年我們接著說。']],
    love: [['ruyan', '對了，最後一回我已經寫好了。'], ['player', '寫的是誰？'],
      ['ruyan', '寫一個說書人，和一個掌櫃。說書人到處跑，走過了很多很多地方。掌櫃呢，就一直守著一間小客棧。'], ['player', '那結局呢？'],
      ['ruyan', '嘻，你想聽啊？就四個字，「從此以後」。'], ['narr', '柳如煙把醒木放進你手裡，替你把手指合攏。'],
      ['ruyan', '後面的，我們一起寫。']] },
  aishan: { name: '有饢有茶',
    lines: [['narr', '後院架起了烤爐。艾山一邊撒孜然，一邊用家鄉話唱著歌，火星跟著往上竄。'], ['aishan', '少掌櫃，這首歌是我小時候在綠洲，我娘唱給我聽的。歌裡說，有饢有茶的地方就是家！'],
      ['aishan', '我跟著駝隊走了這麼多年，一直以為家在路的盡頭，還要走很久才會到。'], ['aishan', '結果我才走到半路，就有一間客棧，天天替我留著燈。'],
      ['narr', '那晚的羊腿烤得金黃，油滴進炭裡滋滋響，香味飄了一整條街。鄰居們端著碗來敲門，客棧又熱鬧到了半夜。']],
    love: [['aishan', '少掌櫃，下次駝隊經過的時候，我帶你去看沙漠的星星！'], ['player', '沙漠的星星，跟這裡的不一樣嗎？'],
      ['aishan', '多得多了！多到數都數不完！我娘說，數星星的時候誰陪在你旁邊，誰就是你一輩子的駝鈴。'], ['player', '駝鈴？'],
      ['aishan', '因為駝鈴走到哪裡都聽得見啊。就算迷了路，聽著鈴聲也能找回來。……等看完了星星，我們再一起回家。']] },
  yan: { name: '三百年的茶',
    lines: [['narr', '後院新栽的茶樹下，劍無歸泡了一壺茶，推到你面前。'], ['yan', '三百年前，有個人也跟你一樣，守著一個小茶攤，每天替我泡一壺茶。泡得很難喝。'],
      ['yan', '我把劍冢封起來的時候，以為那些事也可以一起封在裡面。'], ['yan', '到了你這裡，我又喝了一百多壺難喝的茶。說來奇怪，我竟然不想走了。'],
      ['yan', '這棵茶樹今年只發了幾片芽，明年就可以好好採一批新茶了。到時候由你來泡，泡壞了就劈柴去。']],
    fam: [['yan', '徒兒。……這兩個字，我三百年來第一次說出口。還行，挺順口的。']] },
  xiefu: { name: '心核的顏色',
    lines: [['narr', '三更半夜，灶房裡只剩下謝夫。它站在灶台前面，胸口的心核一閃一閃的。'], ['xiefu', '少掌櫃。謝夫在整理這一年的紀錄。'],
      ['xiefu', '做菜次數：一萬兩千三百零七次。客人說「好吃」：一萬一千九百九十次。少掌櫃笑了：無法計算。'],
      ['xiefu', '主人說，料理，是讓人「幸福」的機關。謝夫，觀察了一年。同一碗麵，有人陪著吃，笑的次數，比較多。'], ['narr', '心核亮成了橙色，跟灶裡的火是一樣的顏色。']],
    fam: [['xiefu', '「家人」，這道銘文，謝夫已刻入心核最深處。抹除方法：無。']] },
  lubu: { name: '天下無雙的跑堂',
    lines: [['narr', '十二月初十的雪夜，呂布把方天畫戟擦得雪亮，雙手托著，掛上了客棧大門。'], ['lubu', '少掌櫃！吾想了一年，總算想通了！'],
      ['lubu', '當年吾在戰場上天下無雙！可是天下這麼大，沒有一個地方能讓吾放下兵器，好好吃一頓飯。'], ['lubu', '如今吾一天要端三百盤菜，比打仗還累！可是吾從來沒有這麼痛快過！哈哈哈！'],
      ['lubu', '從今往後，這桿畫戟就掛在這裡，替客棧看門！誰敢來鬧事，先問過人中呂布！']],
    fam: [['lubu', '{義父|義母}！明年吾還要當汝的跑堂！後年也是！這輩子吾再也不換了！']] },
  yaoguang: { name: '不打烊的星星',
    lines: [['narr', '屋頂上，瑤光抱著膝蓋，仰頭望著北邊的夜空。北斗七星，第七顆的位子還空著。'], ['yaoguang', '{P}，天上的姊姊們又來問了，問我要不要回去。'],
      ['yaoguang', '我跟她們說，人間有糖葫蘆，有熱湯，客人吃完了會說「謝謝」。打了烊，大家還一起收拾桌子呢。'],
      ['yaoguang', '她們說我傻。可是我覺得，這是我做過最聰明的決定。'], ['narr', '那一夜，北邊的天空特別亮。六顆星星一顆接一顆地眨。']],
    love: [['yaoguang', '{P}……我還跟姊姊們多說了一句。'], ['player', '哪一句？'],
      ['yaoguang', '我說，人間還有你呀。……這一句最重要。'], ['narr', '北邊天上，有顆小星星閃了兩下，又趕緊暗下去。'],
      ['yaoguang', '她們說，你要是欺負我，就把你拎到天上罰站。'], ['player', '那可不得了，我得一輩子對妳好。'],
      ['yaoguang', '嗯！一言為定！來，拉勾！']] },
  haire: { name: '不熄的燈',
    lines: [['narr', '夜裡起了霧。海若跟平常一樣，在客棧門口點起那盞燈。'], ['haire', '{P}，你知道嗎？這是第一個冬天，我不用一個人守著燈。'],
      ['haire', '歸墟裡的時光跟外面流得不一樣，所以以前的事，只有我還記得。今年的事，我想記得比以前都清楚。'], ['haire', '就算明年又重來一次，我也會在燈塔上等你。等你再來帶我回家。'],
      ['narr', '霧散了。門口那盞燈照著雪地，來客棧的那條路，從頭到尾都看得清楚。']],
    love: [['haire', '{P}，有件事我想跟你約好。'], ['player', '什麼事？'],
      ['haire', '以前每一次，都是我在燈塔上等你。……這一次，換你等我好不好？'], ['haire', '我會自己走回來。看著這盞燈，一路走到你身邊。'],
      ['player', '好，那燈就由我來點。我每天晚上都點著，等妳回來。'], ['narr', '海若笑了，把手放進你的手心。以前她的手都是冰的，今天是暖的。']] },
  mohui: { name: '只照明天',
    lines: [['narr', '打烊後，莫回站在櫃檯後面那面鏡子前。桌椅、燈籠、樓梯，整間客棧都映在鏡子裡。'], ['mohui', '少掌櫃，我數過了。這一年你回頭的次數越來越少。'],
      ['mohui', '溫掌櫃倒回去九百九十九次，就為了改掉一件後悔的事。你也有後悔的事，可是你帶著它，照樣往前走。'],
      ['mohui', '我想看看明年的你是什麼樣子。還有後年的，大後年的……'], ['narr', '鏡子裡，莫回的倒影從頭到腳是完整的，第一次沒有裂痕。']],
    love: [['mohui', '少掌櫃，當鏡子的，有一件很遺憾的事。'], ['player', '是什麼？'],
      ['mohui', '鏡子照不到以後。偏偏我最想看的，是你以後的日子。'], ['player', '那明天的我，記得照好看一點。'],
      ['mohui', '不用照。明天你會站在這裡，我會在你旁邊。這件事說好了。'], ['narr', '鏡面上浮起一層薄霧。霧散了以後，鏡子裡多了兩個人影，肩靠著肩。']] },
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
  // v237：評價的話說出來以前，叔父先拉你到街對面回頭看店。R.see 是那一種評價看到的樣子（chronicle.js），圖是 img/cg/rank1～rank5；well 是守井一生，人在地窖
  // v241（作者 2026-12-31）：看到的客棧照現在的等級，不照評價。包場、踢館沒達標的，客棧蓋到最大也只拿到三星，以前會看到三級的樣子。說的話還是照評價
  rankOut(R, well, inn) {
    const lv = Math.min(5, Endings.innNow = inn || R.stars), V = INN_RANKS.find((x) => x.stars === lv) || R;
    return [['narr', well ? '叔父把你從地窖叫上來，拉著你走到街對面，才停下來回頭看這間店。' : '叔父拉著你走到街對面，才停下來回頭看這間店。'], ['narr', V.see]];
  },
  innNow: 0,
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
    if (e.cid) { f.love = G.partner === e.cid; f.fam = !!(G.family && G.family[e.cid]); f.near = Path109.call(e.cid) === '{P}'; }
    return e.own ? Object.assign(f, e.own()) : f;
  },
  // 夥伴的結局：當了戀人、知己，已經改口叫名字的人，結局裡也叫名字（Path109.MATE 第二格是 true 的一直照舊，像阿牛、謝夫）
  say(e, f) {
    const L = e.lines(f), M = e.cid && Path109.mateDef(e.cid);
    if (!M || M[1] || !(f.love || f.near)) return L;
    return L.map((l) => (l[0] === e.cid ? [l[0], String(l[1]).replace(/[少小]掌櫃/g, '{P}'), ...l.slice(2)] : l));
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
      // v238：結局有不只一份的（拾光：沙漏還在、新世界），e.own 說出這一年是哪一份。當過戀人、家人的那一年優先，重看才會是一樣的
      const lv = (x) => (x.love ? 2 : x.fam ? 1 : 0), own = e.own && (!old || lv(f) >= lv(old)) ? e.own() : null;
      const r = old || { n: 0, cy, t: Date.now() };
      r.n++; r.g = G.gender === 'f' ? 'f' : 'm'; r.name = G.playerName; r.last = cy;
      if (f.ng) r.ng = true; if (f.love) r.love = true; if (f.fam) r.fam = true; if (f.near) r.near = true;
      if (own) Object.assign(r, own);
      st.got[id] = r;
    }
    Endings.save(st);
    const special = SPECIAL_ORDER.find(id => got.includes(id) && !Endings.skipSpecial(id)) || null;
    const hid = Endings.heartOrder()[0] || null, heart = hid ? 'h_' + hid : null;
    const lines = [];
    const play = (id) => { const e = ENDING[id]; lines.push(['narr', `——　${Endings.label(e)}　——`], ...Endings.say(e, Endings.flags(e))); };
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
    return `<div class="eg-card on">${pt}<div><b>${e.cat === 'heart' ? `${COMPANIONS[e.cid].name}・${e.name}` : e.name}</b><small>${e.desc || e.hint}${tags ? `（${tags}）` : ''}</small><i>第 ${r.cy} 周目首次達成${r.n > 1 ? `・共 ${r.n} 次` : ''}</i></div><button class="btn small" data-act="endReplay" data-id="${e.id}">▶ 播放</button></div>`;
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
    UI.dialog([['narr', `——　${Endings.label(e)}　——`], ...Endings.say(e, r)], () => {
      G.gender = g0; G.playerName = n0;
      if (typeof Gender !== 'undefined') Gender.apply(G);
      Endings.open();
    });
  },
};
