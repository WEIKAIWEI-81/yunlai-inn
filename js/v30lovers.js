// ============================================================
//  v30：戀人名單篩選＋戀人結局「最喜歡的地方」
//  ・NOT_LOVERS：不再能成為戀人的夥伴，心意事件改成各自的情誼（結義、道友、搭檔…）
//  ・LOVE_PLACE：成為戀人的夥伴，年底結局多一幕——兩個人去了對方最喜歡的地方（祕境裡的某一層）
//    對話裡的 ['scene', 樓層, 夥伴] 會把畫面換成那一層的背景，兩個人站在裡面
//  （載入順序：… → v29rivals → v30bonds → v30lovers → …）
// ============================================================

// ---------- 一、不再能成為戀人的夥伴 ----------
const NOT_LOVERS = {
  // 每一位都有「為什麼不是戀人」的緣由：心意事件裡會說出來
  shan: { famTag: '結義',
    family: [['narr', '鐵山把一罈封了泥的老酒擱在桌上，卻沒有馬上拍開。'], ['shan', '少掌櫃，有件事得先跟你說清楚。我這條命，是老周換來的。'],
      ['shan', '黑風口那一趟，他把中箭的我推上馬，自己回頭斷後。藥送到了，人沒回來。他家裡還有嫂子，還有個剛會走路的娃。'],
      ['shan', '從那天起我就跟自己說定了：這輩子不成家。我掙的每一文錢，都是替老周養家的；我要是另外有了家，就分心了。'],
      ['shan', '所以兒女情長的事，我給不了，也不該給。可是「兄弟」這兩個字，老周走了以後，我十一年沒再對人說過。'],
      ['shan', '今晚想再說一次。喝了這罈酒，往後你的事就是我的事——不嫌棄的話，叫我一聲大哥。'], ['narr', '他倒了三碗。兩碗碰在一起，第三碗，輕輕灑在了地上。']],
    fam: [['shan', '少掌櫃，明年清明陪大哥去一趟黑風口。我想跟老周說一聲——嫂子和侄兒都好，我也有落腳的地方了，又有人叫我大哥了。']],
    epi: '鐵山沒有再走鏢。每年清明他去一趟黑風口，回來的時候總帶著一罈酒，說是「老周請掌櫃的喝的」。' },
  xuan: { famTag: '道友',
    family: [['narr', '玄塵把一張畫得歪歪扭扭的符，鄭重地放在你手心，耳朵有點紅。'], ['xuan', '先說好，這不是那種意思！'],
      ['xuan', '我入門那天在祖師爺面前立過誓：道成之前，不動凡心。立了誓的人要是反悔，一身道行就散了，連捉妖的符都畫不出來。'],
      ['xuan', '亂葬崗那三天三夜，我就是靠這身道行撐到你們來的。我不能丟，往後還要靠它護著客棧。'],
      ['xuan', '所以這張是「同道符」。師父說一輩子只能畫一張，給那個肯陪你走夜路的人。我畫壞了十七張才成，你不准笑！'],
      ['xuan', '往後捉妖我走前面，吃飯你坐我旁邊。這就叫道友。'], ['narr', '符紙在掌心微微發熱，像一盞很小的燈。']],
    fam: [['xuan', '道友，明年我想回山上一趟，跟師父說我交到朋友了，沒有破誓。……你陪我去，戒尺我們一人挨一半。']],
    epi: '玄塵後來回了一趟道觀。師父看了那張同道符，只說了一句「畫得真醜，誓倒是守得不錯」，就讓人多擺了一副碗筷。' },
  aniu: { famTag: '拜把',
    family: [['narr', '阿牛扛來兩碗比臉還大的陽春麵，放下的時候湯一滴也沒灑。他搓著手，難得有點扭捏。'], ['aniu', '少掌櫃，俺有句話要先說。俺爹走的時候只留了一句：「牛兒，你是大哥。」'],
      ['aniu', '俺底下一個弟弟、兩個妹妹。俺跟自己說好了：弟弟沒唸完書、妹妹沒風風光光嫁出去以前，俺不想自己的事。'],
      ['aniu', '大妹今年才十二。算一算，還要好多年。讓人家等那麼久，不厚道，俺做不出來。'],
      ['aniu', '所以俺不能跟誰好。可是俺娘也說過，一起吃過一百碗麵的人，就是一家人——今天這碗，剛好第一百碗。'],
      ['aniu', '俺沒讀過書，不會說好聽的。往後你的擔子，分俺一半就對了。'], ['narr', '他笑得露出一口白牙，把自己碗裡的蛋夾到了你碗裡。']],
    fam: [['aniu', '少掌櫃，俺寫信跟娘說了，俺在鎮上多了一個拜把的。娘回信只有三個字——「帶回來」。弟弟妹妹也說要看看你。']],
    epi: '阿牛每個月還是往家裡寄錢，信的最後一行從此多了一句：「拜把的也問娘好。」多年以後小妹出嫁，主桌上坐的是雲來客棧的掌櫃。' },
  xiaoqi: { famTag: '搭檔',
    family: [['narr', '陸小七把七枚銅板排成一排，難得沒有嘻皮笑臉。'], ['xiaoqi', '少掌櫃，我跟你說個祕密，你不准笑。夜市對面那個捏糖人的姑娘，你知道吧？'],
      ['xiaoqi', '我每天收攤都去買一個糖人，買了兩年，一句正經話都沒敢跟她說過。我對誰都能耍嘴皮子，就是到她面前，舌頭會打結。'],
      ['xiaoqi', '所以啊，我這顆心早就押出去了，贖不回來。'], ['xiaoqi', '可是有一樣東西，我一直沒有。師父走了，前面六個師兄師姐早就散了，「排行第七」是我說給自己聽的。'],
      ['xiaoqi', '這第七枚給你——收了，你就是我搭檔。搭檔的意思是，我在台上拋刀，你在台下不准閉眼。'], ['xiaoqi', '……還有，哪天我去跟她說話，你要站在我後面，免得我跑掉。'],
      ['narr', '那枚銅板被磨得發亮，握在手裡還是溫的。']],
    fam: [['xiaoqi', '搭檔，我跟她說上話了！就一句——「今天的糖人，捏得真好」。她笑了。明年，我要說第二句。']],
    epi: '陸小七的攤子後來搬到了糖人攤的隔壁，招牌寫著「雲來雜耍」。他花了三年，總算把話說到了第十句——第十句是提親。' },
  hailao: { famTag: '拜把',
    family: [['narr', '海老大把一罈海酒往桌上一墩，整張桌子跳了一下。可是他開口的時候，嗓門比平常小。'], ['hailao', '少掌櫃，老子艙房裡掛著七塊木牌，你見過。'],
      ['hailao', '礁門那一回，七個弟兄沒回來。老子挨家挨戶去報信，七個女人站在碼頭上，沒有一個哭出聲——她們等了一輩子船，早就知道會有這一天。'],
      ['hailao', '老子那天就發了誓：跑船的人，不許讓誰站在碼頭上等。這輩子不娶，也不讓誰把心掛在老子身上。'],
      ['hailao', '所以你們岸上人的花前月下，老子給不起。老子給得起的是這個——'],
      ['hailao', '海上的規矩，同船過了三場風暴的，就是把兄弟！你這客棧一年到頭的風浪，老子數了數，不只三場。'],
      ['hailao', '喝了這碗，破浪號上永遠有你一個鋪位。把兄弟不用等——船到哪，老子帶你到哪！'], ['narr', '他的嗓門又大了起來，震得屋樑上的灰都落了下來，眼眶卻有點紅。']],
    fam: [['hailao', '把兄弟！明年開春跟老子出一趟海，去礁門。老子要當著那七塊木牌說一聲——老子上岸了，岸上有家了。']],
    epi: '海老大每年開春都出一趟海，到礁門灑一罈酒，回來的時候船頭掛著最大的那條魚，說是「弟兄們託我帶給把兄弟的」。' },
  tiangu: { famTag: '結義',
    family: [['narr', '甜姑端來一碗紅豆沙，在你對面坐下。她難得沒有大聲說話。'], ['tiangu', '你知道我為什麼在渡口熬了十年紅豆沙嗎？'],
      ['tiangu', '我有個一起長大的人，叫阿渡，在渡口撐船。那傢伙從小嗜甜，我熬什麼他吃什麼，還嫌不夠甜，每次都要我多放一勺糖。'],
      ['tiangu', '我們說好了，等我的鋪子開張，第一碗給他。開張前一天夜裡起了大霧，他撐最後一趟船，腳一滑，就沒再上來。'],
      ['tiangu', '鋪子我還是開了。每天第一碗，多放一勺糖，擱在渡口的石階上。十年了，一天沒斷過。'],
      ['tiangu', '所以我這顆心是許過人的，收不回來，也不打算收。……可是這張方子，我想給一個活著的人。'],
      ['narr', '她把一張摺得方方正正的紅紙推到你面前。'], ['tiangu', '收了，你就是我自己人。往後誰說雲來客棧一句不是，我第一個拿勺子敲他。'],
      ['narr', '紅紙上的字歪歪扭扭，最後一行寫著：「多放一勺糖。」']],
    fam: [['tiangu', '明年渡口的鋪子我不回去了，招牌掛到你們灶房門口。只是每天第一碗，我還是會端去渡口——你陪我走一趟，他應該也想看看，我的自己人長什麼樣子。']],
    epi: '甜姑的招牌掛在了雲來客棧的灶房門口。每天天亮前，鎮上的人還是會看見她端著一碗紅豆沙往渡口走——只是從那年起，身邊多了一個提燈籠的人。' },
};

// ---------- 二、戀人結局：最喜歡的地方 ----------
// floor＝祕境樓層（用來畫背景）；place＝畫面上顯示的地名
const LOVE_PLACE = {
  lian: { floor: 'river', place: '桃溪河畔',
    lines: [['narr', '天還沒亮，阿蓮就拉著你到了桃溪邊。河面上浮著一層薄霧。'], ['lian', '小時候在南邊，我娘都是天亮前到河邊洗菜的。她說，這個時辰的水最甜。'],
      ['lian', '我一直想帶一個人來看。看我怎麼洗菜、怎麼挑魚……看我還沒進灶房之前的樣子。'], ['player', '那往後每天早上，我都來。'],
      ['lian', '……那你要幫我提籃子。'], ['narr', '霧散的時候，兩個人的倒影並排落在水面上，一個提籃，一個挽袖。']] },
  qing: { floor: 'j1', place: '孤峰劍冢・劍冢山道',
    lines: [['narr', '蘇嵐一口氣跑上了山道，回頭朝你招手，髮梢上都是霜。'], ['qing', '我下山那天，師父說，劍修最後都是一個人站在山頂上。'],
      ['qing', '我不信。所以我想帶你來，站在這裡，讓滿山的劍都看清楚。'], ['player', '看清楚什麼？'],
      ['qing', '看清楚我不是一個人。……走慢一點，這段路我想跟你一起走完。'], ['narr', '山道兩旁的舊劍在風裡輕輕作響，像是讓出了一條路。']] },
  mo: { floor: 'market', place: '桃溪夜市',
    lines: [['narr', '夜市收攤前，白墨在最角落的舊書攤前停下了腳步。'], ['mo', '在下落榜那三次，都是在這個攤子前站到天亮的。翻別人寫的文章，想自己錯在哪裡。'],
      ['mo', '後來才明白，沒有錯在哪裡。只是那些文章裡，沒有一個人等在下回家。'], ['player', '現在有了。'],
      ['mo', '……嗯。所以今晚不看文章了。少掌櫃，陪在下把這條街從頭走到尾吧。'], ['narr', '燈籠一盞一盞熄了，只有兩個人的影子還拖得很長。']] },
  jiu: { floor: 'f4', place: '狐仙古林・月下狐冢',
    lines: [['narr', '月亮升到最高的時候，胡九娘帶你走進了林子最深處。'], ['jiu', '這裡睡著的，都是等過人的狐。等了一輩子，等成了石頭。'],
      ['jiu', '姊姊我從前每年來一次，笑她們傻。'], ['jiu', '今年不笑了。今年是帶人來給她們看的——看，也有等得到的。'],
      ['player', '那以後每年，我都陪你來。'], ['narr', '月光下，九條尾巴的影子輕輕圈住了你的影子。']] },
  tie: { floor: 'q4', place: '後山礦坑・水晶石窟',
    lines: [['narr', '姜鐵兒舉著火把，領你鑽進了石窟。滿壁的水晶一下子全亮了起來。'], ['tie', '我被困在這底下那幾天，就是靠看這些亮光撐過來的。'],
      ['tie', '那時候想，要是能出去，一定要打一把最好的劍。現在想的不一樣了。'], ['player', '現在想什麼？'],
      ['tie', '想打一對。……一把給你，一把我自己留著。劍銘我都想好了，不告訴你。'], ['narr', '火光在水晶裡折成了千百點，像一爐永遠不會熄的炭火。']] },
  jinling: { floor: 'w1', place: '流霞仙島・霞光沙洲',
    lines: [['narr', '金鈴脫了鞋，提著裙角踩進沙洲的淺水裡，霞光把整片海染成了金紅色。'], ['jinling', '我十六歲掌勺那年就聽說，這裡的霞光照過的鹽，天下沒人用過。'],
      ['jinling', '我本來想一個人來，做出一道誰都比不上的菜。'], ['jinling', '結果一路上想的都是——這道菜，要先給誰嚐。'],
      ['player', '給我。難吃我也會說實話。'], ['jinling', '哼，不可能難吃。……但是第一口，只准你吃。'], ['narr', '浪退下去，沙上留了兩排腳印，一排深，一排淺。']] },
  shenyan: { floor: 'g1', place: '荒山古墓・墓園入口',
    lines: [['narr', '沈硯在墓園門口擺下三副碗筷，斟了兩杯酒，第三杯倒在地上。'], ['shenyan', '這案子我查了很久。每次來都是一個人，查完就走。'],
      ['shenyan', '今天不查案。今天是帶你來見他們的。'], ['shenyan', '他們從前老說我這個人，除了案卷什麼都不要。我想讓他們知道，說錯了。'],
      ['player', '那我該說什麼？'], ['shenyan', '什麼都不用說。站在我旁邊就行。'], ['narr', '風停了。墓園口的白幡，第一次沒有響。']] },
  ruyan: { floor: 'h2', place: '虎牢古關・烽火台',
    lines: [['narr', '柳如煙登上烽火台，啪地打開摺扇，腳下是千年前的古戰場。'], ['ruyan', '我說了半輩子別人的故事。英雄、美人、成王敗寇，說到哪裡哪裡就滿堂彩。'],
      ['ruyan', '可是每回說完，台下散了，我連一句屬於自己的下文都沒有。'], ['ruyan', '所以我把你帶到這裡——天下故事最多的地方。'],
      ['ruyan', '少掌櫃，往後我的故事，下文都寫你。准不准？'], ['player', '准。但結局要是好的。'], ['narr', '驚堂木在烽火台的石垛上一拍，回聲傳得很遠很遠。']] },
  aishan: { floor: 'x1', place: '摘星台・觀星古道',
    lines: [['narr', '艾山在古道邊生了一小堆火，把香料袋解下來，放在兩個人中間。'], ['aishan', '駝隊走夜路，靠的是星星。我阿娜教我認的第一顆，就是頭頂那一顆。'],
      ['aishan', '她說，走得再遠，抬頭看見它，就知道家在哪個方向。'], ['aishan', '我在這條路上看了很多次。今晚才發現，它指的不是沙海了。'],
      ['player', '指哪裡？'], ['aishan', '指你。……來，我唱那首歌的最後一段給你聽，這段只唱給家裡人。'], ['narr', '歌聲不高，順著古道一直傳到了看不見的地方。']] },
  yaoguang: { floor: 'x3', place: '摘星台',
    lines: [['narr', '瑤光站在摘星台的最高處，伸手就能碰到北斗。第七顆星的位置空著。'], ['yaoguang', '那裡原本是我。從這裡看下去，人間只有很小很小的光。'],
      ['yaoguang', '我以前不懂，為什麼那麼小的光，會讓人捨不得。'], ['yaoguang', '現在我站在這裡，看的不是天上，是山下那一盞。客棧的燈。'],
      ['player', '回去吧，湯還在灶上溫著。'], ['yaoguang', '嗯。……牽著，下山的路我還不太會走。'], ['narr', '北斗少了一顆星。山下的燈火裡，多了一盞。']] },
  baizhi: { floor: 'f1', place: '狐仙古林・林間小徑',
    lines: [['narr', '白芷蹲在小徑邊，撥開落葉，底下是一片剛冒頭的藥草。'], ['baizhi', '我師父說，大夫不能有捨不得的病人，會誤事。所以我一直走，從不在一個地方待滿一年。'],
      ['baizhi', '這片藥草是我去年種的。種的時候就在想，明年要是還在這裡，就算我輸了。'], ['player', '那你輸了。'],
      ['baizhi', '輸了。……手伸出來，把脈。嗯，跳得比我的還快，沒救了，只能留下來慢慢治。'], ['narr', '藥箱擱在一邊，第一次沒有扣上。']] },
  moyu: { floor: 'g2', place: '荒山古墓・陰森幽林',
    lines: [['narr', '墨羽在林子裡走得很輕，走到一棵老樹下才停住。樹幹上有很多道舊刻痕。'], ['moyu', '……每年長高一點，就刻一道。'],
      ['moyu', '以前只有我。還有那頭白狼。'], ['narr', '墨羽拔出小刀，在最上面刻了新的一道，又在旁邊，照著你的身高刻了一道。'],
      ['moyu', '明年再來。比比看。'], ['player', '後年也來。'], ['moyu', '……嗯。每年。'], ['narr', '林子深處傳來一聲很遠的狼嚎，像是答應了。']] },
  haire: { floor: 'gx3', place: '歸墟海眼・海眼燈塔',
    lines: [['narr', '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。'], ['haire', '我在這裡點了幾百年的燈，替每一艘船引路，卻沒有一艘是為我來的。'],
      ['haire', '每一輪我都記得你。記得你怎麼開張、怎麼手忙腳亂，然後一切重來，你又把我忘了。'], ['haire', '這一輪不一樣。這一輪，是你走到燈塔下面，喊了我的名字。'],
      ['player', '以後每一年，我都記得。'], ['haire', '那這盞燈，從今天起只為一艘船亮。……歡迎回來。'], ['narr', '燈光掃過海面，第一次照見了回家的方向。']] },
  mohui: { floor: 'jy2', place: '鏡淵・倒影城',
    lines: [['narr', '倒影城裡，每一面牆都是鏡子。莫回走在前面，鏡子裡卻沒有他的影子。'], ['mohui', '這裡照得出每個人最想回去的那一天。從前的客人，都是哭著進來的。'],
      ['mohui', '少掌櫃，你看看，你的那一面裡是什麼。'], ['narr', '你看向鏡子。鏡子裡沒有過去，只有此刻——你，和你身邊的他。'],
      ['mohui', '……原來如此。你沒有想回去的那一天。'], ['mohui', '那我也沒有了。'], ['narr', '滿城的鏡子同時亮了一下，莫回的影子，第一次出現在每一面裡。']] },
  xueshou: { floor: 'q5', place: '後山礦坑・熔岩深淵',
    lines: [['narr', '熔岩深淵的熱氣撲面而來。血手廚魔在一塊燒得發紅的石頭前蹲下，掀開上面的陶甕。'], ['xueshou', '本座的紅麴，三十年來都是用地火養的。這個地方，魔教上下沒有第二個人知道。'],
      ['xueshou', '帶你來，意思是字面上的意思：本座最要緊的東西，在這裡。'], ['player', '是說紅麴？'],
      ['narr', '那雙通紅的手停了一下。'], ['xueshou', '……本座說的是「現在在這裡的」。你自己數，這裡除了紅麴還有誰。'],
      ['player', '我。'], ['xueshou', '嗯。字面上的意思。'], ['narr', '地火映著兩個人的影子。他把陶甕的蓋子蓋回去，動作比平常輕了很多。']] },
  zhongwan: { floor: 'yq1', place: '雲海天闕・雲階千級',
    lines: [['narr', '鍾晚坐在雲階的第一級上，腰間的小銅鈴在風裡輕輕地響。腳下是整片雲海。'], ['zhongwan', '我守了那口鐘很久。每一輪的第一天我都看過，最後一天，一次也沒有。'],
      ['zhongwan', '鐘一響，就是重新開張。所以我從來不知道，一年走到底是什麼樣子。'], ['narr', '東邊的雲慢慢亮了起來。那是這一年的最後一個日出，也是下一年的第一個。'],
      ['zhongwan', '……原來是這樣的。不是結束，是接著。'], ['player', '明天也是。後天也是。'], ['zhongwan', '嗯。這一次，我想每一天都看完。和你。'], ['narr', '銅鈴響了一聲。這一次，什麼也沒有重來。']] },
  guqu: { floor: 'x2', place: '摘星台・星墜湖',
    lines: [['narr', '傍晚，顧曲抱著琵琶在湖邊坐下。四根弦，一根不少。'], ['guqu', '三百年，我每天這個時辰都彈同一首曲子，天才會黑。那是差事，不是曲子。'],
      ['guqu', '今晚沒有差事了。天自己會黑，晚霞自己會來。'], ['guqu', '所以這一首，是我頭一回只彈給一個人聽。'],
      ['narr', '第一個音落下的時候，整片湖面都映著霞光，像有人在天上點了一盞燈。'], ['player', '這首叫什麼？'], ['guqu', '還沒取名。你聽完，替我取。'], ['narr', '曲子很長。你們誰也沒有急著回去。']] },
  hongxiao: { floor: 'w3', place: '流霞仙島・雲頂瑤池',
    lines: [['narr', '瑤池的水面平得像一面鏡子。紅綃踢掉鞋子，踩了上去，水只沒到腳踝。'], ['hongxiao', '戲班散的那天，我在空台子上把那一折跳完了，台下一個人都沒有。'],
      ['hongxiao', '我跟自己說沒關係，舞是跳給自己看的。騙人的。'], ['hongxiao', '所以你給我站好，眼睛不准眨。這一折，姑奶奶只跳一次。'],
      ['narr', '紅衣在水面上轉開，像一團火落進了雲裡。跳到最後一拍，她停在你面前，喘著氣。'], ['hongxiao', '……怎麼樣？'], ['player', '再跳一次，我還看。'], ['hongxiao', '想得美。明年。'], ['narr', '水面上的漣漪一圈一圈盪開，很久才靜下來。']] },
  qiushui: { floor: 'q3', place: '後山礦坑・地底暗河',
    lines: [['narr', '秋水撐著一條小船，載你順著暗河往裡划。船頭掛著一盞漁燈。'], ['qiushui', '桃溪的水，是從這底下流出去的。'],
      ['qiushui', '我爹說，打魚的人要知道水從哪裡來。我找了很久，才找到這裡。'], ['qiushui', '這裡的水不看天色，一年到頭都是一個樣子。……我喜歡。'],
      ['player', '為什麼？'], ['qiushui', '因為不會變。像你。'], ['narr', '她把槳收起來，讓船自己漂。漁燈的光落在水上，一路跟著你們。']] },
  yan: { floor: 'j3', place: '孤峰劍冢・劍心崖',
    lines: [['narr', '劍心崖上落著雪。燕無歸在崖邊擺了一張小几，兩只茶杯，都斟滿了。'], ['yan', '三百年前，我在這裡把自己鎖進去。那時候想，這輩子不會再有人陪我喝茶了。'],
      ['yan', '「無歸」這兩個字，是那時候取的。'], ['player', '現在呢？'],
      ['yan', '現在想改，又嫌麻煩。……你叫順口了，就這樣吧。'], ['yan', '只是往後有人問我回哪裡，我會說：山下，桃溪鎮，一間客棧。'],
      ['narr', '雪落在兩只茶杯裡。這一次，兩杯都有人喝。']] },
};

// ---------- 套用 ----------
(function () {
  if (typeof ROMANCE === 'undefined' || typeof HEART_ENDINGS === 'undefined') return;

  // 1) 名單：改成各自的情誼
  for (const id in NOT_LOVERS) {
    const N = NOT_LOVERS[id]; if (!COMPANIONS[id]) continue;
    ROMANCE[id] = { famTag: N.famTag, family: N.family };
    const H = HEART_ENDINGS[id];
    if (H) { delete H.love; H.fam = N.fam; }
    if (typeof EPI_TIERS !== 'undefined') { EPI_TIERS[id] = EPI_TIERS[id] || {}; EPI_TIERS[id].family = N.epi; delete EPI_TIERS[id].love; }
  }
  if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(NOT_LOVERS, LOVE_PLACE);

  // 舊存檔：已經和名單外的人成為戀人 → 改成對應的情誼
  const Lovers30 = globalThis.Lovers30 = {
    can(id) { const R = ROMANCE[id]; return !!(R && !R.family); },
    fix() {
      if (typeof G === 'undefined' || !G) return;
      if (G.partner && NOT_LOVERS[G.partner]) { G.family = G.family || {}; G.family[G.partner] = true; G.partner = null; }
    },
    place(id) { return LOVE_PLACE[id] || null; },
  };

  // 2) 戀人結局：多一幕「最喜歡的地方」
  if (typeof ENDINGS !== 'undefined') for (const e of ENDINGS) {
    if (e.cat !== 'heart' || !LOVE_PLACE[e.cid]) continue;
    const l0 = e.lines, P = LOVE_PLACE[e.cid];
    e.lines = function (r) {
      const L = l0.apply(this, arguments);
      if (!(r && r.love)) return L;
      return [...L, ['scene', P.floor, e.cid], ['narr', `——　過了年，你們去了${P.place}　——`], ...P.lines.map(l => [...l])];
    };
  }

  // 3) 場景：對話時把整個畫面換成那一層的背景
  if (typeof document === 'undefined') return;
  const css = document.createElement('style');
  css.textContent = `
    #scene30 { position: fixed; inset: 0; z-index: 39; background: #05060c; display: none; align-items: center; justify-content: center; }
    #scene30.show { display: flex; animation: scene30in 0.9s ease both; }
    #scene30 canvas { width: 100vw; max-width: calc((100vh - 150px) * 16 / 9); height: auto; image-rendering: pixelated; image-rendering: crisp-edges; margin-bottom: 110px; box-shadow: 0 0 0 2px #c8a050, 0 0 40px rgba(0,0,0,.8); }
    #scene30 .cap { position: absolute; top: calc(10px + env(safe-area-inset-top, 0px)); left: 0; right: 0; text-align: center; color: #f4e4c0; font-size: 15px; letter-spacing: 3px; text-shadow: 0 1px 3px #000; }
    @keyframes scene30in { from { opacity: 0; } to { opacity: 1; } }
  `;
  document.head.appendChild(css);

  const Scene30 = globalThis.Scene30 = {
    el: null,
    show(floor, cid) {
      if (!floor) return Scene30.hide();
      if (!Scene30.el) { Scene30.el = document.createElement('div'); Scene30.el.id = 'scene30'; document.body.appendChild(Scene30.el); }
      const el = Scene30.el, P = LOVE_PLACE[cid];
      el.innerHTML = `<div class="cap">${P ? U.esc(P.place) : ''}</div>`;
      const c = document.createElement('canvas'); c.width = 320; c.height = 180;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      try { g.drawImage(Explore.bgFor(floor).c, 0, 0); } catch (e) { g.fillStyle = '#10142a'; g.fillRect(0, 0, 320, 180); }
      // 兩個人並肩站在畫面中央
      const put = (look, x, flip) => { try {
        const s = getCharSprite(look).idle, w = s.width, h = s.height, y = 150 - h;
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x + w / 2, 150, w * 0.42, 2.5, 0, 0, Math.PI * 2); g.fill();
        if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y);
      } catch (e) { } };
      put(LOOKS.player, 138, false);
      if (LOOKS[cid]) put(LOOKS[cid], 164, true);
      el.appendChild(c);
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    },
    hide() { if (Scene30.el) Scene30.el.classList.remove('show'); },
  };

  window.addEventListener('load', () => {
    try { Lovers30.fix(); } catch (e) { }
    if (typeof UI === 'undefined' || !UI.renderDialog) return;
    const rd0 = UI.renderDialog, dn0 = UI.dialogNext;
    UI.renderDialog = function () {
      const d = UI.dlg;
      while (d && d.lines[d.i] && d.lines[d.i][0] === 'scene') {
        Scene30.show(d.lines[d.i][1], d.lines[d.i][2]);
        if (d.i >= d.lines.length - 1) { d.lines[d.i] = ['narr', '……']; break; }   // 不會停在場景指令上
        d.i++;
      }
      return rd0.apply(this, arguments);
    };
    UI.dialogNext = function () { const out = dn0.apply(this, arguments); if (!UI.dlg) Scene30.hide(); try { Lovers30.fix(); } catch (e) { } return out; };
  });
})();
