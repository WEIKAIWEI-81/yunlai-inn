// ============================================================
//  v109：祕境找路——每一層都要先在上一層探索、找到往下的路，才能往下走（2026-12-16）
//  ・每一層往下的路一開始都是鎖住的。在那一層按「留在此地探索」一次，就有 30% 找到往下的路；
//    同一層探了 4 次還沒找到，第 5 次一定找到（PATH109.P、PATH109.MAX）。找到的路之後每一輪都記得
//  ・還沒找到時，往下的按鈕寫「還沒找到前往下層的道路。」，要去的那一層名字是「？？？」
//  ・先後：先要找到路，再看原本的條件（v101 鑰匙、封印、等級、體力）；三周目深層還沒開（v73 的傳聞＋王房頭目）時不找路
//  ・找到時：帶出門的夥伴先說一句這一層下面長什麼樣（每位夥伴自己的說法 × 每一層的特徵，PATH109.FEAT／MATE），
//    兩位夥伴時第二位接一句，只有一位夥伴時少掌櫃接，一個人出門時是旁白＋少掌櫃；
//    下面是要鑰匙的那一層（深層、底層）而且還沒有鑰匙時，改說石門和鑰匙的那一段（PATH109.DOOR）
//  ・對話說完跳特別通知（Fanfare 的 map109）：「找到○○的地圖了，可以前往下一層樓了。」
//  ・打倒帶鑰匙的異種：除了原本那行文字，戰鬥、對話、戰利品頁都結束以後再跳特別通知（Fanfare 的 key109）
//  ・荒山古墓：殭屍王那一層不再等七月中元過後，也不用封印石門那段事件，拿到鑰匙就能進去（TOMB109）
//  ・祕境傳聞：舊的幾則補上地方的氣氛，每個祕境另外多兩三則跟環境有關的傳聞（RUMOR109，去過或打聽到那個祕境以後才會聽到，
//    不會每次都搶在菜譜傳聞前面）
//  ・存檔：G.path109 = { f: { 樓層 id: { c 第幾輪, d 那一天 } }, t: { 樓層 id: 這一層探了幾次 } }
//    舊存檔第一次讀到時：這一輪到過的樓層、打倒過的頭目那一層以前、上一輪去過的祕境的頭目那一層以前，都當成已經找到
//    年底寫進通關紀錄（Cycle.onRecord，carry.path109），新的一輪放回去（Cycle.onApply）
//  ・無頭模擬：照樣擲骰、照樣鎖，不跳對話和通知，只寫一行紀錄
//  （包 Explore.deeperState、explore、enter、Secrets.giveRumor、KEY101.give；放在 v73deep、v101key、v103tomb 後面）
// ============================================================

const PATH109 = {
  P: 0.3,          // 每次探索找到往下的路的機會
  MAX: 5,          // 同一層第幾次探索一定找到
  WHY: '還沒找到前往下層的道路。',
  HIDE: '？？？',
  SKIP: ['jie'],   // 碎裂迴廊（最終主線）有自己的砂牆
  // 每一層（要去的那一層）的特徵：[路, 看到、聽到的]
  FEAT: {
    // 後山礦坑
    q2: ['一條往下的舊坑道，鐵軌一路鋪進去', '裡面還停著礦車，木樑看起來不太牢。'],
    q3: ['一條通往地下河的石縫', '裡面好暗，只聽得到水在流。'],
    q4: ['一道透出紫光的岩縫', '裡面整面牆好像都在發亮。'],
    q5: ['一條越走越熱的斜坡', '底下紅通通的，熱氣一陣一陣往上冒。'],
    q6: ['熔岩退開以後露出來的一條石縫', '底下傳來一下一下的聲音，像心跳。'],
    q6b: ['一條從熔爐旁邊岔出去的岩廊', '牆上長滿紅色的晶石，摸起來是溫的。'],
    q7: ['一條通往熔爐正中的窄路', '越往裡走火聲越大，別的聲音全被蓋掉了。'],
    // 荒山古墓
    g2: ['一條穿過墓園、通往老樹林的小路', '樹枝把月光全遮住了，黑漆漆的。'],
    g3: ['一條往墓園深處去的石板路', '兩邊的墳越來越高，石塔下面有鬼火在飄。'],
    g4: ['一條通往亂葬崗的土坡路', '那邊的月亮紅得不對勁，烏鴉叫個不停。'],
    g5: ['一條往地底下去的墓道', '兩邊站著石人石馬，火把照不到盡頭。'],
    g6: ['墓道盡頭的一扇大石門', '門縫裡透出綠色的火光。'],
    g7: ['壓在棺材底下的一段石階', '底下有水聲，還有一點青色的燈光。'],
    g7b: ['一條沿著地下河往下游走的河灘', '河面越來越寬，岸邊開滿白色的蓮花。'],
    g8: ['河灘盡頭的一條棧橋', '河水靜得一點聲音都沒有。'],
    // 狐仙古林
    f2: ['一條鑽進竹林裡的小路', '白霧好濃，每根竹子都長得一樣。'],
    f3: ['一條往溪谷下去的石階', '谷底飄著一團一團藍色的火。'],
    f4: ['一條往山坡上去的小徑', '那邊的月亮大得嚇人，地上開滿白色的花。'],
    f5: ['一條通往懸崖上的石階', '上面掛滿紅繩和燈籠，鈴鐺一直在響。'],
    f6: ['祭壇後面一條雪白的小路', '路的那頭一直在下雪，雪地上全是狐狸的腳印。'],
    f6b: ['一條往雪林深處去的小路', '前面好像有一座結冰的湖，亮得像鏡子。'],
    f7: ['雪林盡頭的一片空地', '雪下得好密，地上卻一個腳印也沒有。'],
    // 偃師地宮
    y2: ['一扇會自己轉開的銅門', '門後傳來好大的齒輪聲，整座殿好像在轉。'],
    y2b: ['一條往下走的鐵梯', '底下有水聲，還有東西在咚、咚地推著。'],
    y3: ['水車後面的一條窄廊', '裡面有爐火的光，還有敲敲打打的聲音。'],
    y4: ['工坊地板底下的一個暗口', '底下全是咬在一起的齒輪，聲音像潮水。'],
    y4b: ['機巢一角的一條小通道', '那邊有花香，還有嗡嗡嗡的聲音。'],
    y5: ['所有齒輪都朝著轉的那一條路', '最裡面空出一座圓台，好像在等誰。'],
    // 孤峰劍冢
    j2: ['一條往大坑邊上去的山路', '坑裡插滿了劍，霧裡一直傳來劍鳴。'],
    j2b: ['一條往半山腰繞下去的小路', '那邊有一潭水，冷得發藍。'],
    j3: ['一條往山頂去的陡坡', '上面一整片雲海，崖邊插著一柄比人還高的劍。'],
    j4: ['劍心崖上的一道裂縫', '底下深得看不到底，斷劍浮在半空中。'],
    j4b: ['崖壁上裂開的一道山谷', '谷裡長滿竹子，竹葉尖得像劍。'],
    j5: ['一條往深淵最底下的路', '底下的斷劍全朝著上面，風一吹就嗡嗡響。'],
    // 摘星台
    x2: ['一段往下通到湖邊的台階', '湖裡的星星比天上的還多。'],
    x2b: ['一條貼著崖壁往上繞的白玉棧道', '腳下沒有地，只有一條慢慢流的銀河。'],
    x3: ['棧道盡頭往上的長階', '最上面有一座圓台，好大的渾天儀在轉。'],
    x4: ['摘星台頂上往天上延伸的石階', '一直通到天上，好像聽得到河水的聲音。'],
    x4b: ['一片沿著天河往上游的淺灘', '水只淹到腳踝，水裡有銀色的小魚在游。'],
    x5: ['天河斷掉的那一頭', '河水在那裡化成星光往下掉。'],
    // 虎牢古關
    h2: ['一條往烽火台去的坡道', '上面的火燒得好旺，把整片荒原照得通紅。'],
    h2b: ['一道通往甕城的城門洞', '裡面四面都是牆，牆頭上還架著弩。'],
    h3: ['甕城後面通往城樓的馬道', '樓上好像有人在舞戟，風聲呼呼的。'],
    h4: ['白門樓後門外的一條古道', '外面是一片古戰場，遠遠有破鼓在響。'],
    h4b: ['古陣後面的一條車轍路', '那邊有一排倉房，地窖口還封著。'],
    h5: ['通往古陣正中的路', '正中間搭著一頂帥帳，四周靜得嚇人。'],
    // 流霞仙島
    w2: ['一條往雲上桃林去的小路', '花瓣一直往下落，香得不得了。'],
    w2b: ['桃林盡頭的一段石階', '前面有一道金紅色的瀑布從雲上掉下來。'],
    w3: ['瀑布旁邊一路往上的石階', '最上面有一座白玉亭，池水映著月亮。'],
    w4: ['瑤池倒影裡的一條路', '踩著水裡的影子往上走，好像真的走得進去。'],
    w4b: ['瑤闕後面的一道花門', '裡面種滿了好大的白花，還有幾隻玉鶴。'],
    w5: ['通往正殿的白玉長廊', '殿頂開了一個圓口，霞光從那裡照下來。'],
    // 歸墟海眼
    gx2: ['一條順著倒流的海水往上的路', '頭頂上倒掛著一座宮殿，珊瑚燈一盞一盞亮著。'],
    gx2b: ['一條穿過巨大鯨骨的通道', '肋骨一根一根像拱門，骨縫裡在發光。'],
    gx3: ['鯨骨盡頭往燈塔去的石階', '海水在那裡轉成好大的漩渦。'],
    gx4: ['漩渦往下沉的那條水道', '底下的水重得像鐵，好像有一隻大眼睛在看。'],
    gx4b: ['海眼底下裂開的一道海溝', '溝底黑得連光都沉下去了。'],
    gx5: ['海溝最深處的一道裂口', '那裡的水完全不動，有東西在很遠的地方呼吸。'],
    // 鏡淵
    jy2: ['長廊盡頭的一面大鏡子', '鏡子後面是一座倒過來的小鎮。'],
    jy2b: ['倒影城盡頭的一條巷子', '巷子那頭有鑼鼓聲，好像有人在唱戲。'],
    jy3: ['戲台後面的一道裂縫', '裡面什麼都沒有，只有一面裂開的大鏡子。'],
    jy4: ['巨鏡後面的一片白光', '那邊白茫茫的，連影子都沒有。'],
    jy4b: ['一條通往白色樹林的小路', '樹是白的，果子也是白的。'],
    jy5: ['白樹林盡頭的一片空地', '白得什麼都沒有，站久了會忘記自己長什麼樣子。'],
    // 雲海天闕
    yq2: ['雲階上頭的一座樓閣', '每根柱子都纏著閃電，雷聲轟隆隆的。'],
    yq2b: ['雷閣後面的一條長廊', '裡面掛滿漏壺，滴答滴答地響。'],
    yq3: ['長廊盡頭的一座高樓', '樓裡一盞燈也沒亮，安靜得聽得到風聲。'],
  },
  // 要鑰匙的那一層：門長什麼樣
  DOOR: {
    q5: '一道被燒得發黑的石門，門縫裡一直冒出熱氣',
    q7: '一道嵌在黑岩裡的鐵門，被燒得通紅，碰都不能碰',
    g6: '一道刻滿符文的青銅大石門，門縫裡一直滲出冰冷的陰氣',
    g8: '一道掛著青燈的石閘門，把整條河都攔住了',
    f5: '一座刻著九條尾巴的石牌坊，牌坊中間像有一層看不見的牆',
    f7: '一道用冰砌成的圓門，門上結著九條尾巴形狀的霜',
    y3: '一扇巨大的機關門，上面的鎖眼有拳頭那麼大',
    y5: '一扇刻著星圖的圓形銅門，鎖孔就在星圖正中間',
    j3: '一道用斷劍交叉封起來的石關，劍刃上全是寒氣',
    j5: '一道用上千柄斷劍插成的劍牆，中間只留一個鎖孔',
    x3: '一道刻滿星宿的白玉門，門上的星星一顆也沒亮',
    x5: '一道燒得焦黑的星石門，上面滿是爪痕',
    h3: '一道包著鐵皮的城門，門閂粗得像樹幹',
    h5: '一道立著帥旗的轅門，門上掛著一把生鏽的大鎖',
    w3: '一道白玉砌成的月洞門，門上纏著會發光的水草',
    w5: '一扇金紅色的殿門，門環是兩隻鳥的樣子',
    gx3: '一道長滿藤壺的鐵柵門，門後面就是漩渦',
    gx5: '一道用鯨骨和沉鐵拼成的門，門縫裡吹出冰冷的水流',
    jy3: '一面擋住去路的裂鏡，鏡面上浮著一個鎖孔的影子',
    jy5: '一道白得幾乎看不見的門，只有鎖孔是黑的',
    yq3: '一道掛著銅鈴的樓門，門鎖刻成更漏的樣子',
  },
  FEAT0: ['一條往下的路', ''],
  DOOR0: '一道很大的石門，門上掛著鎖',
  // 每位夥伴：[稱呼, 變成知己或戀人以後還是用這個稱呼, 發現的說法, 接話, 發現石門, 接話（鑰匙）]
  // {C} 稱呼、{W} 路、{S} 看到聽到的、{D} 門
  MATE: {
    lian: ['少掌櫃', false,
      ['{C}，快來！阿蓮發現{W}！{S}', '{C}，這邊、這邊！這裡有{W}。{S}阿蓮有點怕，可是也好想看看。', '{C}，你看那裡……是{W}吧？{S}'],
      ['阿蓮跟在{C}後面就好……你走慢一點喔。', '那阿蓮先把乾糧包好，進去以後說不定要待很久。', '嗯！阿蓮也一起去。'],
      '{C}，你看，{D}……阿蓮推不動，好像要有鑰匙才打得開。',
      '阿蓮聽說，這附近氣息特別兇的妖物，身上會帶著鑰匙……我們要小心一點。'],
    qing: ['{P}', true,
      ['{C}，這邊有{W}。{S}我先走前面，你跟緊一點。', '找到了！{W}。{S}劍修的直覺果然沒錯。', '{C}，過來看，{W}。{S}……我才沒有發抖。'],
      ['走吧，我的劍已經等不及了。', '我在後面守著，有東西撲過來，我一劍就解決。', '……好，既然找到了，就沒有不下去的道理。'],
      '{C}，{D}。我用劍撬了一下，動都不動。沒有鑰匙是進不去的。',
      '我感覺得到，附近有幾隻妖物的氣息特別重。鑰匙要是在誰身上，大概就是牠們。'],
    mo: ['少掌櫃', false,
      ['{C}，在下找到{W}了。{S}在下先記下來。', '有了！{W}。{S}跟在下書上看到的不太一樣。', '{C}，請看這邊，{W}。{S}在下的腿有點軟，不過還走得動。'],
      ['在下把路線畫下來，回去的時候才不會迷路。', '書上寫的路再難走，也比不上親眼看一次。在下跟上。', '在下跟上就是了。'],
      '{C}，{D}。門上有字，在下看得懂，可是看懂了也打不開。這得要鑰匙。',
      '在下讀過一本地方志，說這種門的鑰匙常常落在附近最兇的妖物身上。……當然，書也可能寫錯。'],
    miao: ['少掌櫃', false,
      ['{C}，吶，這裡有{W}！{S}', '吶吶，草說這邊有{W}，青苗就找到了！{S}', '{C}，青苗發現{W}了！{S}可以一起去嗎？'],
      ['青苗拉著{C}的衣角走，就不會走丟了。', '吶，底下也有草嗎？青苗想問問它們。', '好！青苗不怕！……只有一點點怕。'],
      '{C}，{D}。青苗推了好久，它都不動。草說要有鑰匙才行。',
      '吶，附近的草都在說，有一隻很兇很兇的妖物，身上帶著一個亮亮的東西。'],
    shan: ['小掌櫃', false,
      ['{C}，這邊有{W}！{S}俺先下去探探。', '俺找到{W}了。{S}', '{C}快看，{W}！{S}俺走前面。'],
      ['俺走前頭，{C}跟在俺後面。', '好，俺把傢伙拿好。', '俺不怕。走吧！'],
      '{C}，{D}！俺撞了兩下，肩膀都麻了，門還是不動。要鑰匙才行。',
      '俺聽說，附近哪隻妖物最兇，鑰匙就在牠身上。打一架就是了！'],
    jiu: ['小掌櫃', false,
      ['{C}，姊姊我聞到了。{W}，{S}', '這裡有{W}。{S}{C}，跟緊姊姊。', '哎呀，{W}。{S}這種地方，姊姊我最喜歡了。'],
      ['怕什麼，有姊姊我在。', '走吧，姊姊我替{C}看著後面。', '裡面的味道不太乾淨，大家別亂碰東西。'],
      '{C}，{D}。上面下了禁制，姊姊我也破不開，得找鑰匙。',
      '這附近有幾隻妖物的氣味特別衝。鑰匙要是被叼走了，就在牠們身上。'],
    tie: ['少掌櫃', false,
      ['{C}，這邊有{W}！{S}', '找到了！{W}。{S}我爹說過，這種地方底下常常有好礦。', '{C}，來看，{W}。{S}'],
      ['走吧，我把錘子拿在手上。', '我先敲敲岩壁，聽聽看結不結實。', '好，我跟上。'],
      '{C}，{D}。這把鎖是好手藝，硬撬會弄壞，要找鑰匙。',
      '打鐵的都知道，好鎖配好鑰匙。這附近最兇的那隻妖物，說不定把鑰匙吞下去了。'],
    xuan: ['少掌櫃', false,
      ['{C}，貧道找到{W}了。{S}……貧道先唸一段咒再走。', '{C}，這裡、這裡！{W}。{S}', '貧道的符紙在抖……{C}，前面是{W}。{S}'],
      ['貧道……貧道走在{C}後面就好。', '貧道多畫幾張符，大家一人一張。', '師父說，該走的路總是要走。走吧。'],
      '{C}，{D}。貧道貼了一張開門符，它理都不理。看來要真的鑰匙。',
      '貧道算了一下，附近有一股氣特別兇。鑰匙應該就在那股氣的主人身上。'],
    jinling: ['{P}', true,
      ['{C}，這邊有{W}。{S}……我才不是想先進去。', '找到了！{W}。{S}哼，我眼睛很好吧。', '{C}，你過來看，{W}。{S}'],
      ['走就走，誰怕誰。', '鞋子會弄髒……算了，走吧。', '{C}走前面，我、我在後面幫你看著。'],
      '{C}，{D}。我帶的銀子再多，也買不開這道門。要鑰匙。',
      '家裡的鏢師說過，這種門的鑰匙，常常在附近最難纏的妖物身上。'],
    shenyan: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}地上有腳印，以前有人走過。', '找到路了。{W}。{S}我走前面。', '{C}，這邊。{W}，{S}'],
      ['我走在最後面，有動靜我會先喊。', '路線我記下了，回程不會走錯。', '好。大家把燈拿穩。'],
      '{C}，{D}。鎖是好的，沒有撬過的痕跡。只能找鑰匙。',
      '查案常常是這樣，東西不會自己跑掉，一定在某個人身上。附近氣息最重的那幾隻妖物，要多留意。'],
    ruyan: ['少掌櫃', false,
      ['{C}！這裡有{W}。{S}這段寫進書裡一定好看。', '找到了，{W}。{S}說書說到這裡，就該拍一下醒木。', '{C}你看，{W}。{S}'],
      ['走吧，下一回要開講了。', '我先記幾筆，等一下再寫。', '好，我跟緊一點，免得錯過好戲。'],
      '{C}，{D}。故事到這裡卡住了，得先找到鑰匙，下一回才講得下去。',
      '照我說書的經驗，鑰匙總是在最兇的那個傢伙手上。這附近氣息最強的妖物，要小心。'],
    aishan: ['少掌櫃', false,
      ['{C}，這裡有{W}！{S}', '找到了！{W}。{S}在沙漠裡找到水路也是這種感覺。', '{C}快來，{W}。{S}'],
      ['走吧，駝隊的人從來不怕走遠路。', '我把水袋裝滿了，走。', '好，我記住回來的方向。'],
      '{C}，{D}。駝隊遇到關卡也得有通關的牌子才過得去。這得找鑰匙。',
      '老駝夫說過，沙漠裡最兇的狼，嘴裡常叼著別人掉的東西。這附近最兇的妖物，說不定就叼著鑰匙。'],
    yan: ['{小子|丫頭}', true,
      ['{C}，這邊。{W}。{S}', '有路了。{W}。{S}', '……{W}。{S}跟上。'],
      ['走吧。', '我殿後。', '別離我太遠。'],
      '{C}，{D}。劍劈得開石頭，劈不開這種禁制。要鑰匙。',
      '附近有幾股很重的殺氣。鑰匙在誰身上，打過就知道。'],
    xiefu: ['少掌櫃', true,
      ['{C}，謝夫發現{W}。{S}', '報告。{W}。{S}謝夫建議，往下走。', '{C}，這裡有{W}。{S}謝夫判斷，可以通行。'],
      ['謝夫跟上。', '謝夫已記錄路線。', '收到。謝夫走在{C}旁邊。'],
      '{C}，{D}。謝夫試了三十七種開法，全部失敗。需要鑰匙。',
      '謝夫推算，鑰匙多半在附近氣息最強的妖物身上。謝夫建議，小心。'],
    lubu: ['少掌櫃', false,
      ['{C}！吾找到{W}了！{S}', '哈哈！{W}！{S}吾先下去！', '{C}快看，{W}！{S}這點小路難不倒吾！'],
      ['有吾在，什麼都不用怕！', '走！吾的戟早就等不及了！', '哼，就算底下有千軍萬馬，吾也照闖！'],
      '{C}，{D}！吾一戟下去，門沒事，吾的手倒是麻了！要鑰匙！',
      '吾聞得出來，附近有幾隻妖物特別兇。鑰匙一定在那種傢伙身上！'],
    yaoguang: ['{P}', true,
      ['{C}，你看，{W}。{S}', '{C}，這裡有{W}。{S}……我們一起過去好不好？', '找到了，{W}。{S}'],
      ['嗯，我跟著{C}。', '{C}，拉著我的袖子走，就不會走散了。', '好，我們走吧。'],
      '{C}，{D}。我摸了一下，好冰。它在等一把鑰匙。',
      '附近有好強的氣息……{C}，鑰匙大概在牠們身上。我們小心一點。'],
    baizhi: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}進去之前，大家先喝口水。', '找到了，{W}。{S}', '{C}，來這邊，{W}。{S}裡面的空氣要注意。'],
      ['我把藥箱揹好了，走吧。', '受了傷要馬上跟我說，不要忍。', '進去以後慢慢走，跌倒最容易傷到筋骨。'],
      '{C}，{D}。我的針開得了穴道，開不了鎖。要鑰匙。',
      '採藥的人說過，附近最兇的那幾隻妖物，身上常帶著奇怪的東西。去之前先把傷養好。'],
    moyu: ['少掌櫃', false,
      ['……{C}，這裡有{W}。{S}', '{W}。{S}……我先去看看。', '……找到了。{W}。{S}'],
      ['……我跟上。', '……我走前面。', '……嗯。'],
      '……{D}。鎖住了。要鑰匙。',
      '……附近有幾隻妖物的氣息很重。鑰匙應該在牠們身上。'],
    aniu: ['少掌櫃', true,
      ['{C}！俺找到{W}了！{S}', '{C}，這邊有{W}！{S}俺有點怕，可是俺會跟著去。', '{C}快看，{W}。{S}'],
      ['俺跟著{C}走。', '俺幫大家拿東西！', '俺……俺不怕！走吧！'],
      '{C}，{D}！俺用力推了，推不動。要鑰匙吧？',
      '村裡的獵戶說，最兇的野獸肚子裡常常有吞下去的怪東西。這附近最兇的妖物，會不會也是？'],
    sunpo: ['孩子', true,
      ['{C}，來看，{W}。{S}婆婆這把老骨頭還走得動。', '哎喲，{W}。{S}', '{C}，這邊有{W}。{S}'],
      ['走吧，婆婆慢慢跟。', '老婆子活了這把年紀，什麼路沒走過。', '你們年輕人走前面，婆婆替你們看後頭。'],
      '{C}，{D}。老婆子推不開，要鑰匙才行。',
      '婆婆以前聽人講古，說這種門的鑰匙，都被附近最兇的妖物收著。你們打的時候要當心。'],
    haire: ['{P}', true,
      ['{C}，這裡有{W}。{S}', '{C}，找到了。{W}。{S}我先看一眼。', '{W}。{S}{C}，我們走吧。'],
      ['我走在{C}旁邊。', '我會看著。走吧。', '嗯，我記得回來的路。'],
      '{C}，{D}。鎖著。這把鎖，要對的鑰匙。',
      '附近有幾隻妖物的氣息不太一樣，比別的重。鑰匙大概在那裡。'],
    mohui: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '{W}。{S}', '{C}，找到了。{W}。{S}'],
      ['走吧。', '我殿後。', '……好。'],
      '{C}，{D}。打不開，要鑰匙。',
      '附近有幾股很重的氣息。鑰匙在那裡。'],
    tiangu: ['少掌櫃', true,
      ['{C}，這邊有{W}耶！{S}', '找到了！{W}。{S}……{C}你走前面嘛。', '{C}快看，{W}。{S}'],
      ['那我帶幾塊糖，餓了可以吃。', '{C}，你走慢一點嘛。', '好嘛，我跟上。'],
      '{C}，{D}。推不開耶，好像要鑰匙。',
      '聽說附近有幾隻很兇的妖物，鑰匙會不會在牠們身上呀？……我不要靠太近喔。'],
    hailao: ['少掌櫃', false,
      ['{C}，這邊有{W}！{S}', '找到了。{W}。{S}跑船的人看路，從來不會看錯。', '{C}，過來看，{W}。{S}'],
      ['走！老子打頭陣。', '老子跑過的大浪多了，這點路算什麼。', '跟緊了，走散了老子可不等人。'],
      '{C}，{D}。老子撞了一下，門沒事，老子的肩膀倒是有事。要鑰匙。',
      '海上的規矩，寶貝都在最兇的那條魚肚子裡。這附近最兇的妖物，要當心。'],
    zhongwan: ['少掌櫃', false,
      ['{C}，這邊有{W}。{S}', '找到了。{W}。{S}我記下時辰了。', '{C}，這裡有{W}。{S}'],
      ['好，我替大家看著時辰。', '走吧，夜還長。', '我跟在後面。'],
      '{C}，{D}。門鎖著，要鑰匙。',
      '巡夜的時候我聽過，附近氣息最重的那幾隻妖物，身上常帶著什麼東西。去的時候要小心。'],
    guqu: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了。{W}。{S}裡面的回音，像一段沒彈完的曲子。', '{C}，那邊有{W}。{S}'],
      ['走吧，我把琴背好。', '我跟在後面。', '好。'],
      '{C}，{D}。沒有鑰匙，這扇門不會開。',
      '附近有幾股氣息特別重，像曲子裡最響的那幾個音。鑰匙大概在那裡。'],
    hongxiao: ['少掌櫃', false,
      ['{C}，這邊有{W}。{S}你走在前面吧。', '找到了，{W}。{S}', '{C}，看那邊，{W}。{S}'],
      ['走吧，我跟著。', '你走前面，我在後面。', '跳舞的人腳步最穩，我不會掉隊。'],
      '{C}，{D}。門鎖著，要鑰匙。',
      '附近有幾隻妖物的氣息特別兇。鑰匙要是被拿走了，大概在牠們那裡。'],
    xiaoqi: ['少掌櫃', true,
      ['{C}！這裡有{W}！{S}', '找到了！{W}。{S}小七先翻過去看看！', '{C}快看，{W}。{S}'],
      ['走吧走吧！', '小七跟著{C}。', '好，小七把繩子準備好。'],
      '{C}，{D}。小七的開鎖把戲全試過了，打不開！要真的鑰匙。',
      '小七聽說，附近最兇的妖物身上帶著亮晶晶的東西……說不定就是鑰匙！'],
    qiushui: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了。{W}。{S}', '{C}，過來看，{W}。{S}'],
      ['走吧，我跟著。', '我記下回來的方向了。', '好。'],
      '{C}，{D}。鎖住了，要鑰匙。',
      '水上的人都知道，渡口的鎖一定有人管著。這附近氣息最重的妖物，大概就是管鎖的。'],
    laohuai: ['少掌櫃', false,
      ['{C}，這裡有{W}。{S}', '找到了。{W}。{S}老頭子的眼睛還沒花。', '{C}，過來看，{W}。{S}'],
      ['走吧，老頭子慢慢跟。', '你們年輕人走前面。', '好。'],
      '{C}，{D}。老頭子推不動，要鑰匙。',
      '老頭子聽人說過，附近最兇的那幾隻妖物，身上常帶著別人的東西。要當心。'],
    huiming: ['施主', true,
      ['阿彌陀佛。{C}，這裡有{W}。{S}', '{C}，貧僧找到{W}了。{S}', '{C}請看，{W}。{S}'],
      ['阿彌陀佛，貧僧跟上。', '貧僧走在後面，替大家念一段經。', '走吧。'],
      '{C}，{D}。貧僧推不開，要鑰匙才行。',
      '阿彌陀佛。附近有幾股很重的戾氣，鑰匙恐怕就在那些妖物身上。'],
    xueshou: ['{小子|丫頭}', true,
      ['{C}，本座找到{W}了。{S}', '哼，{W}。{S}', '{C}，過來。{W}。{S}'],
      ['走吧，本座沒空等。', '哼，本座走前面。', '……嗯。'],
      '{C}，{D}。本座的刀切得開骨頭，切不開這把鎖。要鑰匙。',
      '附近有幾隻妖物的氣味特別腥。鑰匙要是在牠們肚子裡，本座替你剖出來。'],
    shiguang: ['{P}', true,
      ['{C}，這裡有{W}。{S}', '{C}，找到了，{W}。{S}', '{W}。{S}我們走吧，{C}。'],
      ['我跟著{C}。', '走吧。', '嗯。'],
      '{C}，{D}。鎖著。要鑰匙。',
      '附近有幾隻妖物的氣息特別重。鑰匙在那裡。'],
  },
  // 沒寫到的夥伴
  MATE0: ['少掌櫃', false,
    ['{C}，這裡有{W}。{S}', '找到了！{W}。{S}', '{C}快來看，{W}。{S}'],
    ['走吧，我跟上。', '好，大家小心一點。', '嗯，一起去。'],
    '{C}，{D}。門鎖著，要鑰匙才打得開。',
    '聽說附近氣息特別兇的妖物，身上會帶著鑰匙。要小心。'],
  // 少掌櫃接話、一個人出門
  PLAYER: {
    reply: ['好，大家小心，我們往下走。', '找得好！準備好了就下去。', '嗯，先記住這條路。'],
    door: '附近那些氣息特別兇的妖物，說不定有一隻身上帶著鑰匙。我們多在這附近繞繞看吧。',
    solo: ['你在附近仔細找了一圈，發現了{W}。{S}', '找到了。準備好了再往下走。'],
    soloDoor: ['你在附近仔細找了一圈，發現了{D}。門是鎖著的。', '要鑰匙啊……附近氣息特別兇的妖物，說不定有一隻帶著。'],
  },
  LOG: ['你們找到了往下的路：「{N}」。', '你們找到了往下的路，盡頭是{D}，門還鎖著。'],
};

const Path109 = {
  q: [], busy: false,
  warn(e) { if (typeof console !== 'undefined') console.warn('v109path', e); },
  cyc() { return typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : ((typeof G !== 'undefined' && G && G.cycle) || 1); },
  stamp() { return { c: Path109.cyc(), d: (G && G.day) || 0 }; },
  // ---------- 存檔 ----------
  st() {
    if (typeof G === 'undefined' || !G) return { f: {}, t: {} };
    // 古墓的封印已經拿掉：舊旗標直接設好，還在看這個旗標的程式（例如電腦玩家的「破封印」）才不會一直等
    if (G.dungeon && G.dungeon.flags && !G.dungeon.flags.tombGate) G.dungeon.flags.tombGate = true;
    const P = G.path109;
    if (!P || typeof P !== 'object') { G.path109 = { f: {}, t: {} }; try { Path109.migrate(); } catch (e) { Path109.warn(e); } return G.path109; }
    if (!P.f || typeof P.f !== 'object') P.f = {};
    if (!P.t || typeof P.t !== 'object') P.t = {};
    return P;
  },
  // 舊存檔：到過的、打倒過頭目的、上一輪去過的，都當成已經找到
  migrate() {
    const P = G.path109, s = Path109.stamp();
    if (typeof Heaven !== 'undefined' && Heaven.sync) { try { Heaven.sync(); } catch (e) { } }
    const reach = (G.dungeon && G.dungeon.reach) || {}, beat = Object.assign({}, (G.dungeon && G.dungeon.bosses) || {});
    const C = (typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng() && Cycle.carry && Cycle.carry()) || {};
    for (const b of C.bosses || []) beat[b] = true;
    const prevArea = (a) => !!((G.areaPrev && G.areaPrev[a]) || (C.areas || []).includes(a));
    const bossOf = (f) => (typeof KEY101 !== 'undefined' ? KEY101.bossOf(f) : (typeof Warp !== 'undefined' ? Warp.bossOf(f) : null));
    for (const a in DUNGEONS) {
      const A = DUNGEONS[a];
      if (!A || A.town || !Array.isArray(A.floors) || PATH109.SKIP.includes(a)) continue;
      let upto = Math.min(A.floors.length, reach[a] || 0) - 1;
      A.floors.forEach((f, i) => {
        const b = bossOf(f);
        if (b && beat[b]) upto = Math.max(upto, i);
      });
      if (prevArea(a)) { const i = A.floors.findIndex((f) => !!bossOf(f)); if (i > upto) upto = i; }
      for (let i = 1; i <= upto && i < A.floors.length; i++) if (A.floors[i] && A.floors[i].id) P.f[A.floors[i].id] = s;
    }
  },
  found(f) { return !!(f && f.id && Path109.st().f[f.id]); },
  mark(f) { if (f && f.id && !Path109.found(f)) { Path109.st().f[f.id] = Path109.stamp(); return true; } return false; },
  // 這一趟要不要管：城鎮、比武、重播、最終主線都不管
  on(r) { return !!(r && !r.arena && !r.rp66 && r.area && !r.area.town && !r.area.fin && !PATH109.SKIP.includes(r.areaId)); },
  // 三周目深層還沒開（v73）：不找路，照 v73 的說法
  v73lock(r, next) {
    return typeof DEEP73 !== 'undefined' && typeof DEEP !== 'undefined' && DEEP[r.areaId] === next && !DEEP73.open(r.areaId);
  },
  next(r) { return r && r.area && r.area.floors ? r.area.floors[r.fi + 1] : null; },
  // ---------- 找路 ----------
  roll(r) {
    const f = r.area.floors[r.fi], next = Path109.next(r);
    if (!f || !next || Path109.found(next) || Path109.v73lock(r, next)) return false;
    const T = Path109.st().t, n = (T[f.id] || 0) + 1;
    if (n < PATH109.MAX && Math.random() >= PATH109.P) { T[f.id] = n; return false; }
    delete T[f.id];
    Path109.mark(next);
    let lock = null;
    try { lock = typeof KEY101 !== 'undefined' ? KEY101.blocks(r.areaId, r.fi + 1) : null; } catch (e) { lock = null; }
    const it = { kind: 'map', r, fi: r.fi, next, door: !!lock, t0: Date.now() };
    if (Explore.headless || typeof document === 'undefined') { Path109.logFind(it); return true; }
    Path109.q.push(it);
    Path109.pump();
    return true;
  },
  name(next) { return (next && next.name) || ''; },
  fill(t, o) {
    return String(t || '').replace(/\{C\}/g, o.C || '少掌櫃').replace(/\{W\}/g, o.W || '').replace(/\{S\}/g, o.S || '').replace(/\{D\}/g, o.D || '').replace(/\{N\}/g, o.N || '');
  },
  logFind(it) {
    if (it.logged) return;
    it.logged = true;
    const o = { N: Path109.name(it.next), D: PATH109.DOOR[it.next.id] || PATH109.DOOR0 };
    try { Explore.log(Path109.fill(PATH109.LOG[it.door ? 1 : 0], o), 'good'); } catch (e) { }
  },
  mateDef(id) { return PATH109.MATE[id] || PATH109.MATE0; },
  call(id) {
    const M = Path109.mateDef(id);
    const close = typeof G !== 'undefined' && G && (G.partner === id || (G.confidant && G.confidant[id]));
    if (close && !M[1] && /掌櫃/.test(M[0])) return '{P}';
    return M[0];
  },
  // 找到時的對話
  lines(it) {
    const r = it.r, next = it.next, F = PATH109.FEAT[next.id] || PATH109.FEAT0;
    const base = { W: F[0], S: F[1], D: PATH109.DOOR[next.id] || PATH109.DOOR0, N: Path109.name(next) };
    const mates = (r.mates || []).filter((id) => G.companions[id]);
    const pick = (a) => (Array.isArray(a) ? U.pick(a) : a);
    if (!mates.length) {
      const S = it.door ? PATH109.PLAYER.soloDoor : PATH109.PLAYER.solo;
      return [['narr', Path109.fill(S[0], base)], ['player', Path109.fill(S[1], base)]];
    }
    const a = U.pick(mates), b = mates.filter((x) => x !== a)[0] || null;
    const A = Path109.mateDef(a);
    const L = [[a, Path109.fill(it.door ? A[4] : pick(A[2]), Object.assign({}, base, { C: Path109.call(a) }))]];
    if (b) {
      const B = Path109.mateDef(b);
      L.push([b, Path109.fill(it.door ? B[5] : pick(B[3]), Object.assign({}, base, { C: Path109.call(b) }))]);
    } else L.push(['player', Path109.fill(it.door ? PATH109.PLAYER.door : pick(PATH109.PLAYER.reply), base)]);
    return L;
  },
  // ---------- 特別通知 ----------
  MAPIC: ['..oooooooo..', '.offfofffo..', 'offrfoffffo.', 'offfrrfoffo.', 'offffofrffo.', 'offfffoffro.', '.offofffrfo.', '..oooooooo..'],
  MAPCOL: { o: '#5a3a10', f: '#f2dfae', r: '#c8302a' },
  mapIcon(px) {
    const R = Path109.MAPIC, W = R[0].length, H = R.length, w = px || 56, h = Math.round(w * H / W);
    let s = '';
    R.forEach((row, y) => [...row].forEach((ch, x) => { if (Path109.MAPCOL[ch]) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${Path109.MAPCOL[ch]}"/>`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  },
  fanfare(it) {
    if (typeof Fanfare === 'undefined' || !Fanfare.show) return;
    if (it.kind === 'key') {
      Fanfare.show({ kind: 'key109', title: '得到鑰匙', icon: typeof KEY101 !== 'undefined' ? KEY101.icon(56) : '', name: it.name, sub: it.sub });
      return;
    }
    const n = Path109.name(it.next);
    Fanfare.show({ kind: 'map109', title: '找到新的道路', icon: Path109.mapIcon(56), name: `找到${n}的地圖了`,
      sub: it.door ? '找到往下的路了，可是門還鎖著。' : '可以前往下一層樓了。' });
  },
  // ---------- 等畫面空下來 ----------
  calm() {
    if (typeof UI !== 'undefined' && UI.dlg) return false;
    const m = typeof document !== 'undefined' && document.getElementById ? document.getElementById('modal') : null;
    if (m && m.classList && m.classList.contains('show')) return false;
    if (typeof Fanfare !== 'undefined' && Fanfare.cur) return false;
    if (typeof Fall42 !== 'undefined' && (Fall42.hold || Fall42.cur)) return false;
    if (typeof Entry87 !== 'undefined' && (Entry87.cur || Entry87.pre)) return false;
    if (typeof Win55 !== 'undefined' && Win55.cur) return false;
    if (typeof Fin79 !== 'undefined' && Fin79.cur) return false;
    return true;
  },
  idleRun(r) { return !!(r && Explore.run === r && !r.over && !r.battle && !r.encounter && !r.pendingFight && !r.wait52); },
  pump() {
    if (Path109._t) return;
    Path109._t = setTimeout(() => { Path109._t = null; Path109.step(); }, 300);
  },
  step() {
    if (Path109.busy || !Path109.q.length) return;
    const it = Path109.q[0], r = it.r, late = Date.now() - it.t0 > 180000;
    const runOK = it.kind === 'map' ? Path109.idleRun(r) && r.fi === it.fi : !(Explore.run && Explore.run.battle);
    const gone = it.kind === 'map' && (!r || Explore.run !== r || r.over || r.fi !== it.fi);
    if (!late && !gone && !(runOK && Path109.calm())) return Path109.pump();
    if (gone && !late && !Path109.calm()) return Path109.pump();
    Path109.q.shift();
    Path109.busy = true;
    const done = () => { Path109.busy = false; if (Path109.q.length) Path109.pump(); };
    try {
      if (it.kind === 'map') {
        Path109.logFind(it);
        const show = () => { Path109.fanfare(it); try { if (Explore.run === r && !r.over) Explore.render(); } catch (e) { } done(); };
        if (!gone && !late && typeof UI !== 'undefined' && UI.dialog) UI.dialog(Path109.lines(it), show);
        else show();
      } else { Path109.fanfare(it); done(); }
    } catch (e) { Path109.warn(e); done(); }
  },
};

// ---------- 荒山古墓：殭屍王那一層拿到鑰匙就能進去 ----------
const TOMB109 = {
  OLD: /陵墓石門的封印要等七月中元過後（八月起）才會鬆動。?/,
  NEW: '墳堂的石門鎖著，鑰匙在古墓裡一隻很兇的妖物身上。',
  XUAN: '墳堂前那道石門鎖得死死的。聽說鑰匙在古墓裡一隻很兇的妖物身上。',
};

// ---------- 祕境傳聞：每個祕境多幾則跟環境有關的 ----------
// area：哪一個祕境（去過或能去以後才聽得到）；after：要先聽過哪一則（三周目深層）
const RUMOR109 = {
  r109_q1: { area: 'quarry', text: '石場的老石匠說，後山礦坑以前一天挖得出三車好石頭。後來坑道裡的燈一盞一盞自己熄掉，礦工就再也不肯下去了。' },
  r109_q2: { area: 'quarry', text: '有個挑夫說，他在廢棄礦坑裡聽過礦車自己在鐵軌上滾，一路滾到地底下，滾了很久才停。' },
  r109_q3: { area: 'quarry', text: '礦坑底下有一條暗河，河邊的蘑菇會發藍光。以前的礦工下工時，都會摘一把回家當燈用。' },
  r109_g1: { area: 'tomb', text: '鎮上的人說，荒山古墓的霧一年到頭都不散。起霧的晚上，墓園那頭會傳來一陣一陣的哭聲，像是在等人回家。' },
  r109_g2: { area: 'tomb', text: '老人家說，前朝的鎮北將軍葬在荒山，陪葬的石人石馬一路排到墳堂門口。將軍死的時候，家裡寄來的信還沒拆。' },
  r109_g3: { area: 'tomb', text: '有個貨郎半夜抄近路經過亂葬崗，說那裡的月亮是紅的，烏鴉一整夜都不睡。他從此寧可多走十里路。' },
  r109_f1: { area: 'fox', text: '採桂花的姑娘說，狐仙古林的石燈籠會一盞一盞自己亮起來，跟著燈走就不會迷路。可是回頭一看，後面的燈全都熄了。' },
  r109_f2: { area: 'fox', text: '獵戶說，迷霧竹林的霧濃得化不開，每根竹子都長得一樣。他在裡面繞了一整夜，天亮才發現自己一直在原地打轉。' },
  r109_f3: { area: 'fox', text: '有人在月下狐冢看過一群狐狸圍著一座小墳坐著，像在守靈。牠們看到人也不跑，就靜靜地看著你。' },
  r109_y1: { area: 'mech', text: '修鐘的師傅說，偃師地宮的迴廊每走一步，腳下的石板就陷下去半寸。走錯一步，頭頂就會掉東西下來。' },
  r109_y2: { area: 'mech', text: '有個膽子大的少年溜進過偃師地宮，說裡面的銅人排成兩排，好像在等主人回來開飯。' },
  r109_y3: { area: 'mech', text: '地宮底下引了一條暗河，推著一座好大的水車。鎮上的人說，後山的井水半夜會輕輕晃動，就是那座水車在轉。' },
  r109_j1: { area: 'sword', text: '劍客之間流傳一句話：劍斷了，就送上孤峰。劍冢山道兩旁插的，都是主人再也拿不起來的劍。' },
  r109_j2: { area: 'sword', text: '萬劍坑的白霧裡常常傳出劍鳴。樵夫說，那是坑裡的劍在吵架，吵誰才是天下第一。' },
  r109_j3: { area: 'sword', text: '半山腰有一方洗劍池，水冷得發藍。以前上山埋劍的人，都會先在那裡把劍洗乾淨，就像替老朋友擦身子。' },
  r109_x1: { area: 'star', text: '看星象的老先生說，摘星台下的星墜湖是流星砸出來的。湖裡倒映的星星比天上還多，因為有幾顆掉下去就上不來了。' },
  r109_x2: { area: 'star', text: '雪頂峰的採藥人說，天氣好的晚上，看得到一條白玉棧道貼著崖壁往上繞，腳下流的不是水，是銀河。' },
  r109_x3: { area: 'star', text: '有人說摘星台頂上的渾天儀從來沒停過。它停下來的那一天，天上就會少一顆星。' },
  r109_h1: { area: 'hulao', text: '北原的牧馬人說，虎牢古關的烽火台上，一千年前點的火到現在還在燒。晚上遠遠看過去，整片荒原都是紅的。' },
  r109_h2: { area: 'hulao', text: '老兵說，古關的甕城當年困住了一整營的兵。牆頭上的弩到現在都還架著，一枝箭也沒射出去。' },
  r109_h3: { area: 'hulao', text: '有人在古關殘道上撿過一截斷掉的戰旗。旗子早就褪了色，可是風一吹，還是會嗚嗚地響。' },
  r109_w1: { area: 'xia', text: '跑船的人說，流霞仙島的晚霞到半夜也不散，浪花被染成桃紅色。靠岸的時候，連沙子都是暖的。' },
  r109_w2: { area: 'xia', text: '流霞仙島的蟠桃林長在雲上，花四季都不謝。聽說在林子裡睡一覺，醒來會忘記自己幾歲。' },
  r109_w3: { area: 'xia', text: '流霞仙島最高的地方有一座瑤池，池邊的仙芝會發光。漁人說，晚上從海上看過去，島頂像點了一盞燈。' },
  r109_gx1: { area: 'guixu', text: '老漁夫說，歸墟海眼外面全是被漩渦拖進去的船，一艘疊著一艘。有些船艙裡的燈，到現在都還亮著。' },
  r109_gx2: { area: 'guixu', text: '有個採珠的人說，他在海眼附近看到海水往上流，頭頂上倒掛著一座宮殿。他嚇得趕快浮上來，從此再也不去那片海。' },
  r109_gx3: { area: 'guixu', text: '海眼燈塔的燈幾百年沒熄過。沒有人知道是誰在添油。' },
  r109_jy1: { area: 'jing', text: '雲遊的僧人說，鏡淵的長廊兩邊掛滿碎鏡，每走一步，鏡子裡就多一個你。走得越久，越分不清哪一個才是自己。' },
  r109_jy2: { area: 'jing', text: '有人在鏡淵裡看過一座倒過來的小鎮，屋頂朝下，街道朝天。鎮上居然也有一家客棧，看起來好眼熟。' },
  r109_jy3: { area: 'jing', text: '鏡淵深處有一座戲台，台上的人影一遍又一遍演同一齣戲。聽過的人說，每一句台詞都像自己以前沒說出口的話。' },
  r109_yq1: { area: 'yunque', c3: true, text: '雲遊的道士說，雲海天闕的白玉階梯旁邊，每一級都有一盞燈，可是一盞也沒點。他覺得那些燈是在等人回來。' },
  r109_yq2: { area: 'yunque', c3: true, text: '天闕的雷閣裡擺著一盤沒下完的棋。聽說下棋的兩個人，一個走了，另一個還在等。' },
  r109_yq3: { area: 'yunque', c3: true, text: '有人說天闕的長廊裡掛滿漏壺，大部分早就乾了，只有幾只還在一滴一滴地滴，像是每天晚上都有人來添水。' },
  r109_dq: { area: 'quarry', c3: true, after: 'r_deep_quarry', text: '老礦工說，地心熔爐旁邊的岩廊長滿紅色的晶石，晶石裡有岩漿在慢慢流，摸起來是溫的。' },
  r109_dg: { area: 'tomb', c3: true, after: 'r_deep_tomb', text: '抬棺的腳夫說，黃泉渡口下游有一片河灘，開滿白色的蓮花。那裡照不到太陽，花卻一年到頭都開著。' },
  r109_df: { area: 'fox', c3: true, after: 'r_deep_fox', text: '獵戶說，千狐雪境裡有一座結冰的湖，冰面亮得像鏡子。每年冬天，狐狸都去那裡過冬。' },
  r109_dy: { area: 'mech', c3: true, after: 'r_deep_mech', text: '修鐘的師傅說，天樞機巢的一角種著一片花，偃師做了一窩銅蜂替他照顧。人走了幾百年，銅蜂還在釀蜜。' },
  r109_dj: { area: 'sword', c3: true, after: 'r_deep_sword', text: '斷了劍的劍客說，斷劍天淵的崖壁上長滿竹子，竹葉尖得像劍。竹筍是從斷劍旁邊長出來的。' },
  r109_dx: { area: 'star', c3: true, after: 'r_deep_star', text: '看星象的老先生說，天河斷岸的上游有一片淺灘，水裡游著銀色的小魚，跟天上的星星一樣亮。' },
  r109_dh: { area: 'hulao', c3: true, after: 'r_deep_hulao', text: '牧馬人說，萬骨古陣後面有一座糧倉，地窖裡埋著一排酒罈，泥封上寫著「凱旋再開」。到現在都沒有人開過。' },
  r109_dw: { area: 'xia', c3: true, after: 'r_deep_xia', text: '跑船的人說，九霄瑤闕的後苑種滿瓊花，一朵有碗口那麼大。苑子裡只剩幾隻玉鶴在打理。' },
  r109_dgx: { area: 'guixu', c3: true, after: 'r_deep_guixu', text: '老漁夫說，海眼之底再往下還有一道海溝，溝底的水重得連光都沉下去。岩壁上趴著黑得發亮的海參。' },
  r109_djy: { area: 'jing', c3: true, after: 'r_deep_jing', text: '雲遊的僧人說，無鏡之境裡長著一片白色的樹林，樹沒有影子，果子掉在地上也沒有聲音。' },
};
// 舊的幾則補上地方的氣氛（只換文字，條件不動）
const RUMOR109_FIX = {
  r_fox: '鎮北的林子裡，每逢月圓就有一條石燈籠小徑自己亮起來，盡頭是狐仙的「青丘祭壇」。獵戶說，那條路要到入夏才會出現，而且狐仙只放有名氣的人進去。',
  r_mech: '後山礦坑的老礦工說，水晶石窟再往裡，夜裡聽得到齒輪轉動的聲音。三百年前有位偃師在山腹裡蓋了一座地宮，他做的機關人會自己炒菜，到現在灶裡的火都還沒熄。',
  r_sword: '雲霧嶺最深處有一座孤峰，山道兩旁插滿了生鏽的古劍，人稱「孤峰劍冢」。上山砍柴的樵夫說，起大風的晚上，整座山都是劍鳴聲。聽說有人在雲霧嶺撿過一張畫著山路的殘圖。',
  r_star: '前些日子有顆流星落在雪頂峰後頭，雲霧散開以後，露出了一座「摘星台」。白玉台階一路通到天上，兩旁的石燈籠燒的是星光。山上的採藥人說，雪地裡偶爾撿得到畫著星星的舊紙。',
};
const RUMOR109_P = 0.5;   // 環境傳聞只有一半的機會排進來，免得菜譜傳聞一直聽不到

(function () {
  if (typeof Explore === 'undefined' || typeof DUNGEONS === 'undefined') return;
  const E = Explore, warn = Path109.warn;

  // ---------- 往下走：先要找到路 ----------
  const ds0 = E.deeperState;
  E.deeperState = function (r) {
    const d = ds0.apply(this, arguments);
    try {
      const rr = r || E.run;
      if (!d || !d.next || !Path109.on(rr)) return d;
      const next = Path109.next(rr);
      if (!next || Path109.found(next) || Path109.v73lock(rr, next)) return d;
      if (d.why === '夜已深，該回去了') return d;
      const nx = Object.create(next);
      Object.defineProperty(nx, 'name', { value: PATH109.HIDE, enumerable: true });
      return Object.assign({}, d, { ok: false, why: PATH109.WHY, next: nx, p109: true });
    } catch (e) { warn(e); }
    return d;
  };

  // ---------- 走進某一層：那一層的路當然已經找到（縮地符、舊存檔都一致） ----------
  const en0 = E.enter;
  E.enter = function (fi) {
    try { const r = E.run; if (Path109.on(r) && fi >= 1 && r.area.floors[fi]) Path109.mark(r.area.floors[fi]); } catch (e) { warn(e); }
    return en0.apply(this, arguments);
  };

  // ---------- 探索：每一次都有機會找到往下的路 ----------
  const ex0 = E.explore;
  E.explore = function () {
    const r = E.run, n0 = r ? r.nodes : 0, fi0 = r ? r.fi : -1;
    const out = ex0.apply(this, arguments);
    try { if (Path109.on(r) && r.nodes > n0 && r.fi === fi0 && E.run === r) Path109.roll(r); } catch (e) { warn(e); }
    return out;
  };

  // ---------- 打倒帶鑰匙的異種：特別通知 ----------
  if (typeof KEY101 !== 'undefined' && KEY101.give) {
    const kg0 = KEY101.give;
    KEY101.give = function (areaId, L, b) {
      const got = kg0.apply(this, arguments);
      try {
        if (got && !Explore.headless && typeof document !== 'undefined' && !(typeof RP66 !== 'undefined' && RP66.real)) {
          const A = DUNGEONS[areaId], f = A && A.floors && A.floors[L.fi];
          Path109.q.push({ kind: 'key', t0: Date.now(), name: `${A.name}・${KEY101.LAYER[L.layer]}的鑰匙`, sub: `通往${f && f.name ? f.name : KEY101.LAYER[L.layer]}的門可以打開了。` });
          Path109.pump();
        }
      } catch (e) { warn(e); }
      return got;
    };
  }

  // ---------- 特別通知的樣子 ----------
  if (typeof Fanfare !== 'undefined' && Fanfare.KIND) {
    Fanfare.KIND.map109 = { label: '找到新的道路', icon: '' };
    Fanfare.KIND.key109 = { label: '得到鑰匙', icon: '' };
  }

  // ---------- 帶到下一輪 ----------
  if (typeof Cycle !== 'undefined' && Cycle.onRecord && Cycle.onApply) {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      r.carry.path109 = { f: JSON.parse(JSON.stringify(Path109.st().f)) };
    }, 'v109path.js');
    Cycle.onApply(function (g, rec) {
      const p = rec && rec.carry && rec.carry.path109;
      // 舊的通關紀錄沒有這一欄：先不放，讀到時照舊存檔的方式補（看上一輪去過的祕境、打倒的頭目）
      if (p && p.f && typeof p.f === 'object') g.path109 = { f: JSON.parse(JSON.stringify(p.f)), t: {} };
      else delete g.path109;
    }, 'v109path.js');
  }

  // ---------- 荒山古墓：拿掉七月中元的封印 ----------
  try {
    const A = DUNGEONS.tomb;
    for (const f of (A && A.floors) || []) if (f && f.gate === 'tombGate') { delete f.gate; delete f.gateText; }
    if (typeof EX_EVENTS !== 'undefined' && EX_EVENTS.g_gate) EX_EVENTS.g_gate.cond = () => false;
    const q = typeof QUESTS !== 'undefined' ? QUESTS.find((x) => x && x.id === 'm2') : null;
    const st = q && (q.steps || []).find((s) => s && /殭屍王/.test(s.text || ''));
    if (st) {
      // v39bag 把 hint 換成 getter（後面接帶什麼菜），所以只換掉中元那一段，後面接的照舊
      const d = Object.getOwnPropertyDescriptor(st, 'hint');
      const base = d && d.get ? d.get : (() => (d ? d.value : ''));
      Object.defineProperty(st, 'hint', { configurable: true, enumerable: true, get() {
        const h = String(base.call(this) || '');
        return h.replace(TOMB109.OLD, TOMB109.NEW);
      } });
    }
    const H = typeof HINT100_SCENE !== 'undefined' && HINT100_SCENE['m2:4'];
    if (H && Array.isArray(H.lines)) for (const l of H.lines) if (l && /中元/.test(l[1] || '')) l[1] = TOMB109.XUAN;
  } catch (e) { warn(e); }

  // ---------- 祕境傳聞 ----------
  if (typeof MAP_RUMORS !== 'undefined') {
    for (const k in RUMOR109_FIX) if (MAP_RUMORS[k]) MAP_RUMORS[k].text = RUMOR109_FIX[k];
    for (const k in RUMOR109) if (!MAP_RUMORS[k]) MAP_RUMORS[k] = Object.assign({ month: 1, src: ['lodger', 'market'] }, RUMOR109[k]);
  }
  Path109.known = function (a) {
    if (typeof G === 'undefined' || !G) return false;
    if (((G.dungeon && G.dungeon.reach) || {})[a] > 0 || (G.areaSeen || {})[a] || (G.areaPrev || {})[a]) return true;
    try { const u = E.unlocked(a); return !!(u && u.ok); } catch (e) { return false; }
  };
  Path109.rumorOK = function (k) {
    const R = RUMOR109[k];
    if (!R || !DUNGEONS[R.area]) return false;
    if (R.c3 && !(typeof DEEP73 !== 'undefined' ? DEEP73.c3() : (typeof Heaven !== 'undefined' && Heaven.n() >= 3))) return false;
    if (R.after && !(typeof Secrets !== 'undefined' && Secrets.heard(R.after))) return false;
    return Path109.known(R.area);
  };
  if (typeof Secrets !== 'undefined' && Secrets.giveRumor) {
    const gr0 = Secrets.giveRumor;
    Secrets.giveRumor = function (src) {
      if (typeof G === 'undefined' || !G) return gr0.apply(this, arguments);
      G.mapRumors = G.mapRumors || {};
      const all = Math.random() >= RUMOR109_P;
      const tmp = Object.keys(RUMOR109).filter((k) => !G.mapRumors[k] && (all || !Path109.rumorOK(k)));
      tmp.forEach((k) => { G.mapRumors[k] = -1; });
      try { return gr0.apply(this, arguments); } finally { tmp.forEach((k) => { delete G.mapRumors[k]; }); }
    };
  }
})();
